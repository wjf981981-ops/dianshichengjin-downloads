'use strict';
/* V07 negative: DB/backup destructive inputs must fail closed, data intact */
const fs=require('fs'),os=require('os'),path=require('path');
const APP=process.argv[2];
const {DatabaseSync,backup:sqliteBackup}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f);}
 pragma(sql,opt){if(/=/.test(sql)){try{this.db.exec('PRAGMA '+sql);}catch(e){}return[];}
  const r=this.db.prepare('PRAGMA '+sql).all();
  if(opt&&opt.simple)return r.length?Object.values(r[0])[0]:undefined;return r;}
 exec(s){this.db.exec(s);}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:Number(r.lastInsertRowid)};}};}
 transaction(fn){const run=m=>(...a)=>{this.db.exec(m==='immediate'?'BEGIN IMMEDIATE':'BEGIN');
   try{const r=fn(...a);this.db.exec('COMMIT');return r;}
   catch(e){try{this.db.exec('ROLLBACK');}catch(_){}throw e;}};
  const f=run('deferred');f.immediate=run('immediate');return f;}
 backup(d){return sqliteBackup(this.db,d);} close(){this.db.close();}}
const {createDb}=require(path.join(APP,'db.js'));
let pass=0,fail=0;
function ok(n,c,x){if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n,JSON.stringify(x));}}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'v07neg-'));
 const db=createDb({dataDir:dir,Database});
 ok('createDb ok',db.ok===true,db);
 let r=db.save('pcpos_v1',JSON.stringify({members:[{id:'m1',balance:100}]}),0,'neg',true);
 ok('seed save ok',r.ok===true,r);
 const rev=r.rev;
 r=db.save('pcpos_v1','{bad json',rev,'neg',true);
 ok('save malformed JSON rejected or not applied',!r.ok||JSON.parse(db.load('pcpos_v1').payload).members[0].balance===100,r);
 r=db.save('pcpos_v1',JSON.stringify({members:[{id:'m1',balance:999}]}),0,'neg',false);
 ok('stale rev save does not overwrite',JSON.parse(db.load('pcpos_v1').payload).members[0].balance===100,r);
 let x=await db.restoreBackup('../../etc/passwd');
 ok('restore path traversal rejected',!x.ok,x);
 x=await db.restoreBackup('点石成金备份-1999-01-01.db');
 ok('restore missing backup rejected',!x.ok,x);
 const bkDir=path.join(dir,'备份');fs.mkdirSync(bkDir,{recursive:true});
 fs.writeFileSync(path.join(bkDir,'点石成金备份-2026-12-22.db'),Buffer.from('not a sqlite file at all........'));
 x=await db.restoreBackup('点石成金备份-2026-12-22.db');
 ok('restore corrupt backup rejected',!x.ok,x);
 ok('data intact after corrupt restore',JSON.parse(db.load('pcpos_v1').payload).members[0].balance===100);
 const bk=await db.backupNow(true);
 ok('backupNow ok',bk.ok===true,bk);
 db.close();
 const db2=createDb({dataDir:dir,Database});
 ok('reopen data intact',JSON.parse(db2.load('pcpos_v1').payload).members[0].balance===100);
 db2.close();
 console.log(`TOTAL pass=${pass} fail=${fail}`);
 process.exit(fail?1:0);
})().catch(e=>{console.error('NEG ERROR',e);process.exit(2);});
