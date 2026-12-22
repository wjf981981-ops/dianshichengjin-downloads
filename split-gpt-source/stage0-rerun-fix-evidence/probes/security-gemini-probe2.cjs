'use strict';
const fs=require('fs'),path=require('path');
const APP=path.join(process.env.HOME,'workspace/.dscj-build/app');
const {DatabaseSync,backup:sqliteBackup}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f)}
 pragma(sql,opt){if(/=/.test(sql)){try{this.db.exec('PRAGMA '+sql)}catch(e){}return[]}
  const r=this.db.prepare('PRAGMA '+sql).all();
  return opt&&opt.simple?(r.length?Object.values(r[0])[0]:undefined):r}
 exec(s){this.db.exec(s)}
 prepare(sql){const st=this.db.prepare(sql);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:Number(r.lastInsertRowid)}}}}
 transaction(fn){const run=m=>(...a)=>{this.db.exec(m==='immediate'?'BEGIN IMMEDIATE':'BEGIN');
   try{const r=fn(...a);this.db.exec('COMMIT');return r}catch(e){try{this.db.exec('ROLLBACK')}catch(_){}throw e}};
  const f=run('deferred');f.immediate=run('immediate');return f}
 backup(d){return sqliteBackup(this.db,d)} close(){this.db.close()}}
const {createDb}=require(path.join(APP,'db.js'));
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',n,x===undefined?'':JSON.stringify(x))};
(async()=>{
 const dir=fs.mkdtempSync(path.join(__dirname,'data-'));
 const db=createDb({dataDir:dir,Database}); ok('db open',db.ok,db.error);
 const bills=[],members=[];
 for(let i=0;i<100000;i++){bills.push({id:'b'+i,ts:1700000000000+i,total:100,paid:100,items:[{name:'菜',qty:1,price:100}]});
  members.push({id:'m'+i,name:'会员'+i,phone:'138'+(10000000+i),balance:100,points:10});}
 let S={store:{name:'x'},bills,members,payCfg:{secret:'TOPSECRET123'},
  storeAccounts:[{merchantId:'100001',account:'a',passHash:'h:abc'}],tables:[{id:'t1',name:'A1'}]};
 let t=Date.now(),r=db.save('pcpos_v1',JSON.stringify(S),0,'w',true);
 ok('full save 100k+100k',r.ok,r.error);console.log(' full ms',Date.now()-t,'rev',r.rev);
 // incremental: only tables changed
 for(let k=0;k<3;k++){S.tables[0].name='A'+(2+k);t=Date.now();
  r=db.saveFields('pcpos_v1',{tables:JSON.stringify(S.tables),_rev:JSON.stringify(r.rev+1)},r.rev,'w');
  console.log(' inc tables ms',Date.now()-t);ok('inc save '+(k+1),r.ok&&r.incremental,r.error);}
 // incremental bill edit
 S.bills[99999].total=999;t=Date.now();
 r=db.saveFields('pcpos_v1',{bills:JSON.stringify(S.bills)},r.rev,'w');
 console.log(' inc bills(100k) ms',Date.now()-t);ok('inc bills',r.ok,r.error);
 let l=db.load('pcpos_v1');let obj=JSON.parse(l.payload);
 ok('load tables persisted',obj.tables[0].name==='A4',obj.tables);
 ok('load bills truncated cache',obj._bigData&&obj._bigData.totals.bills===100000,obj._bigData);
 let bs=db.bigStats('pcpos_v1');ok('bigStats',bs.bills===100000&&bs.members===100000,bs);
 // conflict
 let rc=db.saveFields('pcpos_v1',{tables:'[]'},1,'w');ok('inc conflict CAS',rc.conflict===true,rc);
 // backup encryption
 t=Date.now();let b=await db.backupNow(true);console.log(' backup ms',Date.now()-t);
 ok('backup ok',b.ok,b.error);
 let head=fs.readFileSync(b.file).subarray(0,8).toString();
 ok('backup encrypted header',head==='DSCJENC1',head);
 ok('backup no plaintext secret',!fs.readFileSync(b.file).includes('TOPSECRET123'));
 ok('key file exists',fs.existsSync(path.join(dir,'.dscj-backup-key')));
 // mutate then restore encrypted
 S.tables[0].name='ZZZ';r=db.saveFields('pcpos_v1',{tables:JSON.stringify(S.tables)},r.rev,'w');
 let rr=await db.restoreBackup(path.basename(b.file));
 ok('restore encrypted',rr.ok,rr.error);
 l=db.load('pcpos_v1');obj=JSON.parse(l.payload);
 ok('restored tables A4',obj.tables[0].name==='A4',obj.tables);
 // tamper encrypted backup rejected
 let raw=fs.readFileSync(b.file);raw[raw.length-1]^=1;fs.writeFileSync(b.file,raw);
 let rt=await db.restoreBackup(path.basename(b.file));
 ok('tampered backup rejected',!rt.ok,rt.error);
 db.close();
 // redact first-load: extract functions from main.js
 const main=fs.readFileSync(path.join(APP,'main.js'),'utf8');
 const seg=main.slice(main.indexOf('const DSCJ_SECRET_SENTINEL'),main.indexOf('function redactBigRows'));
 let ipcSession={role:''};const ipcIsAdmin=()=>false;
 const redact=eval(seg+';redactStatePayload');
 let payload=JSON.stringify({payCfg:{secret:'TOPSECRET123',mchId:'m1'},
  storeAccounts:[{merchantId:'1',passHash:'h:abc'}],wechat:{miniSecret:'WXSECRET'},bossAI:{key:'AIKEY'}});
 let out=redact(payload);
 ok('first-load pay secret redacted',!out.includes('TOPSECRET123'));
 ok('first-load wx secret redacted',!out.includes('WXSECRET'));
 ok('first-load ai key redacted',!out.includes('AIKEY'));
 // 登录走主进程验真, 首载 passHash 也哨兵化(旧预期"首载保留"已过时, 2026-12-22 修)
 ok('first-load passHash redacted',!out.includes('h:abc')&&out.includes('__DSCJ_SECRET_SAVED__'));
 ipcSession={role:'收银'};out=redact(payload);
 ok('staff passHash redacted',!out.includes('h:abc'));
 console.log(`\n${pass} pass / ${fail} fail`);
 fs.rmSync(dir,{recursive:true,force:true});
 process.exit(fail?1:0);
})();
