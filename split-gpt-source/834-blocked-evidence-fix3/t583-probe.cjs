'use strict';
/* T583专用probe: 外部连接BEGIN IMMEDIATE持写锁时, 子进程经真实db.js save保存。
   子进程先开库就绪, 父进程持锁后发go; 1.8s时查子进程未完成, 释放锁后应保存成功且数据可回读、无损坏。
   用法: node t583-probe.cjs [appDir]  输出JSON一行, exit0=PASS */
const fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process');
const appDir=process.argv[2]||path.join(os.homedir(),'workspace/.dscj-build/app');
/* 随包better-sqlite3为Windows原生二进制, Linux无法加载(invalid ELF); 用node:sqlite真实SQLite文件/锁语义垫片注入db.js, 保存逻辑仍是真实db.js */
const {DatabaseSync}=require('node:sqlite');
class Database{
  constructor(file,opts){this._db=new DatabaseSync(file,{readOnly:!!(opts&&opts.readonly)});}
  pragma(sql,opt){ if(/=/.test(sql)){this._db.exec('PRAGMA '+sql);return;}
    const rows=this._db.prepare('PRAGMA '+sql).all();
    if(opt&&opt.simple){const r=rows[0];return r?Object.values(r)[0]:undefined;} return rows;}
  prepare(sql){const st=this._db.prepare(sql);const norm=a=>a.map(v=>v===undefined?null:v);
    return {get:(...a)=>st.get(...norm(a)),all:(...a)=>st.all(...norm(a)),run:(...a)=>st.run(...norm(a))};}
  exec(sql){this._db.exec(sql);}
  transaction(fn){const self=this;const run=(mode)=>(...a)=>{self._db.exec(mode==='immediate'?'BEGIN IMMEDIATE':'BEGIN');
    try{const r=fn(...a);self._db.exec('COMMIT');return r;}catch(e){try{self._db.exec('ROLLBACK');}catch(_){}throw e;}};
    const f=run('deferred');f.immediate=run('immediate');return f;}
  close(){this._db.close();}
}
const {createDb}=require(path.join(appDir,'db.js'));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'t583-'));
const ready=path.join(dir,'ready'),go=path.join(dir,'go');
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
async function waitFile(p,ms){const t=Date.now();while(Date.now()-t<ms){if(fs.existsSync(p))return true;await sleep(20);}return false;}
(async()=>{
  const t0=Date.now(); let ext=null,child=null;
  try{
    const init=createDb({dataDir:dir,Database});
    const r0=init.save('t583',JSON.stringify({probe:'init'}),0,'t583-probe',true);
    if(!r0||r0.ok!==true)throw new Error('init save failed '+JSON.stringify(r0));
    const rev=r0.rev||1; init.close();
    const childCode=`const fs=require('fs'),path=require('path');
      const Database=eval(${JSON.stringify('('+ 'function(){const {DatabaseSync}=require("node:sqlite");return class Database{constructor(file,opts){this._db=new DatabaseSync(file,{readOnly:!!(opts&&opts.readonly)});}pragma(sql,opt){if(/=/.test(sql)){this._db.exec("PRAGMA "+sql);return;}const rows=this._db.prepare("PRAGMA "+sql).all();if(opt&&opt.simple){const r=rows[0];return r?Object.values(r)[0]:undefined;}return rows;}prepare(sql){const st=this._db.prepare(sql);const norm=a=>a.map(v=>v===undefined?null:v);return{get:(...a)=>st.get(...norm(a)),all:(...a)=>st.all(...norm(a)),run:(...a)=>st.run(...norm(a))};}exec(sql){this._db.exec(sql);}transaction(fn){const self=this;const run=mode=>(...a)=>{self._db.exec(mode==="immediate"?"BEGIN IMMEDIATE":"BEGIN");try{const r=fn(...a);self._db.exec("COMMIT");return r;}catch(e){try{self._db.exec("ROLLBACK");}catch(_){}throw e;}};const f=run("deferred");f.immediate=run("immediate");return f;}close(){this._db.close();}};}' +')()')});
      const {createDb}=require(${JSON.stringify(path.join(appDir,'db.js'))});
      const api=createDb({dataDir:${JSON.stringify(dir)},Database});
      fs.writeFileSync(${JSON.stringify(ready)},'1');
      const t=setInterval(()=>{if(!fs.existsSync(${JSON.stringify(go)}))return;clearInterval(t);
        const s=Date.now();
        const r=api.save('t583',JSON.stringify({probe:'locked-save',at:s}),${rev},'t583-child',false);
        console.log(JSON.stringify({saveResult:r,saveMs:Date.now()-s}));
        api.close();process.exit(r&&r.ok?0:2);},10);`;
    let out='',err='';
    child=spawn(process.execPath,['-e',childCode],{stdio:['ignore','pipe','pipe']});
    child.stdout.on('data',d=>out+=d); child.stderr.on('data',d=>err+=d);
    if(!await waitFile(ready,10000))throw new Error('child not ready '+err);
    ext=new Database(path.join(dir,'点石成金.db'));
    ext.exec('BEGIN IMMEDIATE');
    const lockAt=Date.now(); fs.writeFileSync(go,'1');
    await sleep(1800);
    const aliveAt1800=child.exitCode===null;
    ext.exec('COMMIT'); const releaseAt=Date.now(); ext.close(); ext=null;
    const exit=await new Promise(res=>child.on('exit',c=>res(c)));
    const childJson=JSON.parse(out.trim().split('\n').pop());
    const verify=createDb({dataDir:dir,Database});
    const loaded=verify.load('t583'); verify.close();
    const raw=new Database(path.join(dir,'点石成金.db'),{readonly:true});
    const qc=raw.pragma('quick_check',{simple:true}); raw.close();
    const payload=loaded&&(loaded.data||loaded.payload||loaded.state||loaded);
    const pass=aliveAt1800&&exit===0&&childJson.saveResult.ok===true&&qc==='ok'&&JSON.stringify(payload).includes('locked-save');
    console.log(JSON.stringify({id:'T583',verdict:pass?'PASS':'FAIL',aliveAt1800,holdMs:releaseAt-lockAt,childExit:exit,saveMs:childJson.saveMs,saveResult:childJson.saveResult,quickCheck:qc,loadedHasLockedSave:JSON.stringify(payload).includes('locked-save'),totalMs:Date.now()-t0,stderr:err||undefined,dbJsSha256:require('crypto').createHash('sha256').update(fs.readFileSync(path.join(appDir,'db.js'))).digest('hex')}));
    process.exit(pass?0:1);
  }catch(e){console.log(JSON.stringify({id:'T583',verdict:'FAIL',error:String(e&&e.message||e),totalMs:Date.now()-t0}));process.exit(1);}
  finally{try{if(ext)ext.exec('ROLLBACK');}catch(e){} try{if(ext)ext.close();}catch(e){} try{if(child&&child.exitCode===null)child.kill();}catch(e){} try{fs.rmSync(dir,{recursive:true,force:true});}catch(e){}}
})();
