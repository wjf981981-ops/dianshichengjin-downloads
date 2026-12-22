'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const APP=process.env.DSCJ_APP||'/home/hatch/workspace/.dscj-build/app';
const guard=require(path.join(APP,'rollback-guard.js'));
let pass=0,fail=0; const t=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n); c?pass++:fail++;};
const root=fs.mkdtempSync(path.join(require('os').tmpdir(),'v09-'));
// U04
guard.recordPending(root,'1.0.89','1.0.90');
t('U04 pending recorded',guard.readState(root).pending.to==='1.0.90');
t('U04 boot1 watch',guard.checkBoot(root,'1.0.90').action==='watch');
t('U04 boot2 watch',guard.checkBoot(root,'1.0.90').action==='watch');
const r=guard.checkBoot(root,'1.0.90');
t('U04 boot3 rollback to prev',r.action==='rollback'&&r.failed==='1.0.90'&&r.previous==='1.0.89');
t('U04 failed blacklisted',guard.isFailed(root,'1.0.90'));
t('U04 rollback-request written',fs.existsSync(path.join(root,'rollback-request.json')));
// healthy path
guard.recordPending(root,'1.0.89','1.0.91'); guard.checkBoot(root,'1.0.91'); guard.markGood(root,'1.0.91');
t('U04 markGood clears pending',guard.readState(root).lastGood==='1.0.91'&&!guard.readState(root).pending);
t('U04 good boot ok',guard.checkBoot(root,'1.0.91').action==='ok');
// S06 crash
guard.recordPending(root,'1.0.91','1.0.92'); guard.checkBoot(root,'1.0.92');
guard.noteCrash(root,'1.0.92'); guard.noteCrash(root,'1.0.92');
t('S06 crashes counted',guard.readState(root).pending.crashes===2);
const fr=guard.forceRollback(root,'1.0.92');
t('S06 force rollback prev',fr.action==='rollback'&&fr.previous==='1.0.91'&&guard.isFailed(root,'1.0.92'));
// previous setup finder
const sd=path.join(root,'setup-download','1.0.91'); fs.mkdirSync(sd,{recursive:true});
fs.writeFileSync(path.join(sd,'Setup.exe'),Buffer.alloc(2*1024*1024));
t('U04 findPreviousSetup',!!guard.findPreviousSetup(root,'1.0.91'));
t('U04 no setup for other ver',guard.findPreviousSetup(root,'1.0.88')===null);
// corrupt state fail-safe
fs.writeFileSync(path.join(root,'version-health.json'),'{{{');
t('guard corrupt state safe',guard.readState(root).lastGood==='');
// M03 real db.js
const {DatabaseSync,backup:sqliteBackup}=require('node:sqlite');
class Database{constructor(f,o){this.db=new DatabaseSync(f,o&&o.readonly?{readOnly:true}:{});}
 pragma(sql,opt){if(/=/.test(sql)){try{this.db.exec('PRAGMA '+sql)}catch(e){}return[];}
  const rows=this.db.prepare('PRAGMA '+sql).all();
  return opt&&opt.simple?(rows.length?Object.values(rows[0])[0]:undefined):rows;}
 exec(sql){this.db.exec(sql)}
 prepare(sql){const st=this.db.prepare(sql);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:Number(r.lastInsertRowid)}}}}
 transaction(fn){const run=m=>(...a)=>{this.db.exec(m==='immediate'?'BEGIN IMMEDIATE':'BEGIN');
  try{const r=fn(...a);this.db.exec('COMMIT');return r}catch(e){try{this.db.exec('ROLLBACK')}catch(_){}throw e}};
  const f=run('deferred');f.immediate=run('immediate');return f}
 backup(dest){return sqliteBackup(this.db,dest)} close(){this.db.close()}}
const {createDb}=require(path.join(APP,'db.js'));
function seed(dir,withTrigger){
  fs.mkdirSync(dir,{recursive:true});
  const d=new Database(path.join(dir,'点石成金.db'));
  d.exec("CREATE TABLE meta(k TEXT PRIMARY KEY,v TEXT);INSERT INTO meta VALUES('schema_version','1');");
  if(withTrigger) d.exec("CREATE TABLE waiter_snapshot(id INTEGER PRIMARY KEY,json TEXT,updated_at INTEGER);INSERT INTO waiter_snapshot VALUES(2,'{}',0);");
  d.close();
}
function metaVal(dir,k){const d=new Database(path.join(dir,'点石成金.db'),{readonly:true});
  try{const r=d.prepare('SELECT v FROM meta WHERE k=?').get(k);return r?r.v:null;}finally{d.close();}}
// failure: migration abort -> schema stays 1
const d1=path.join(root,'m03fail'); seed(d1,true);
let res; try{res=createDb({dataDir:d1,Database});}catch(e){res={ok:false,error:String(e.message)};}
console.log('M03 fail-open result',JSON.stringify(res&&{ok:res.ok,error:res.error}));
t('M03 migrate fail schema stays 1',metaVal(d1,'schema_version')==='1');
t('M03 migrate fail constraint_v unset',metaVal(d1,'constraint_v')===null);
// remove trigger, retry succeeds -> schema 2
{const d=new Database(path.join(d1,'点石成金.db'));d.exec('DELETE FROM waiter_snapshot WHERE id=2');d.close();}
const res2=createDb({dataDir:d1,Database});
t('M03 retry ok',res2.ok===true); if(res2.close)res2.close();
t('M03 retry schema=2 constraint=1',metaVal(d1,'schema_version')==='2'&&metaVal(d1,'constraint_v')==='1');
// fresh ok
const d2=path.join(root,'fresh'); const res3=createDb({dataDir:d2,Database});
t('M03 fresh ok schema2',res3.ok===true&&metaVal(d2,'schema_version')==='2'); if(res3.close)res3.close();
console.log(`TOTAL pass=${pass} fail=${fail}`);
process.exit(fail?1:0);
