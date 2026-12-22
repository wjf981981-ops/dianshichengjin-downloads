const fs=require('fs'),os=require('os'),path=require('path');
const {createDb}=require(process.env.DSCJ_DB_PATH||require('path').join(__dirname,'../source-snapshot/db.js'));
const { DatabaseSync, backup: sqliteBackup } = require('node:sqlite');
class Database {
  constructor(file) { this.db = new DatabaseSync(file); }
  pragma(sql, opt) {
    if (/=/.test(sql)) { try { this.db.exec('PRAGMA ' + sql); } catch (e) {} return []; }
    const rows = this.db.prepare('PRAGMA ' + sql).all();
    if (opt && opt.simple) return rows.length ? Object.values(rows[0])[0] : undefined;
    return rows;
  }
  exec(sql) { this.db.exec(sql); }
  prepare(sql) { const st = this.db.prepare(sql); return {
    get: (...a) => st.get(...a), all: (...a) => st.all(...a),
    run: (...a) => { const r = st.run(...a);
      return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) }; } }; }
  transaction(fn) {
    const run = mode => (...a) => { this.db.exec(mode === 'immediate' ? 'BEGIN IMMEDIATE' : 'BEGIN');
      try { const r = fn(...a); this.db.exec('COMMIT'); return r; }
      catch (e) { try { this.db.exec('ROLLBACK'); } catch (_) {} throw e; } };
    const f = run('deferred'); f.immediate = run('immediate'); return f;
  }
  backup(dest) { return sqliteBackup(this.db, dest); }
  close() { this.db.close(); }
}

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-'));
const db=createDb({dataDir:dir,Database});console.log('db keys',db.ok,Object.keys(db).slice(0,20),db.error||'')
const bills=[];for(let i=0;i<100000;i++)bills.push({id:'b'+i,ts:1700000000000+i,total:100,paid:100,items:[{name:'菜',qty:1,price:100}]});
const members=[];for(let i=0;i<100000;i++)members.push({id:'m'+i,name:'会员'+i,phone:'138'+String(10000000+i),balance:100,points:10});
let S={store:{name:'x'},bills,members,payCfg:{secret:'TOPSECRET123'},storeAccounts:[{merchantId:'100001',account:'a',passHash:'h:x'}]};
let t=Date.now();let payload=JSON.stringify(S);console.log('stringify ms',Date.now()-t,'MB',(payload.length/1048576).toFixed(1));
t=Date.now();let r=db.save('pcpos_v1',payload,0,'w',true);console.log('save1',Date.now()-t,r.ok,r.error||'');
for(let k=0;k<3;k++){S.bills[99999].total=101+k;S._rev=r.rev;t=Date.now();payload=JSON.stringify(S);let ts=Date.now()-t;t=Date.now();r=db.save('pcpos_v1',payload,r.rev,'w',false);console.log('save inc stringify',ts,'db.save',Date.now()-t,r.ok,r.error||'');}
t=Date.now();let l=db.load('pcpos_v1');console.log('load',Date.now()-t,l.ok,'secret in payload',l.payload.includes('TOPSECRET123'));
(async()=>{t=Date.now();let b=await db.backupNow(true);console.log('backup',Date.now()-t,b.ok,b.file);let head=fs.readFileSync(b.file).subarray(0,16).toString();console.log('backup head',JSON.stringify(head));console.log('dir',dir);db.close();})();
