'use strict';
/* T583专用probe fix4: 外部连接BEGIN IMMEDIATE持写锁时, 子进程经固定db.js(t583-db.js, 与业务db.js逐字节同哈希) save保存。
   两口径: current=当前源码busy_timeout=1000+busyRetry(约3.5s上限, T012改);
           original5000=原证据口径busy_timeout=5000, 由垫片拦截pragma改写1000->5000模拟, 不改业务源码。
   适配器: 随包better-sqlite3为Windows PE原生二进制, Linux加载invalid ELF不可用(如实记录nativeAttempt);
           以node:sqlite真实SQLite文件/锁语义垫片注入, 保存逻辑仍是固定db.js。非Windows/Electron真机证明。
   用法: node t583-probe.cjs [--busy-timeout=1000|5000]  输出JSON一行, exit0=PASS */
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{spawn}=require('child_process');
const arg=(process.argv.find(a=>a.startsWith('--busy-timeout='))||'').split('=')[1];
const busyTimeout=arg?parseInt(arg,10):1000;
if(![1000,5000].includes(busyTimeout)){console.log(JSON.stringify({id:'T583',verdict:'FAIL',error:'busy-timeout must 1000 or 5000'}));process.exit(1);}
const dbJsPath=path.join(__dirname,'t583-db.js');
const dbJsSha256=crypto.createHash('sha256').update(fs.readFileSync(dbJsPath)).digest('hex');
let nativeAttempt='not-tried';
try{const D=require(path.join(os.homedir(),'workspace/.dscj-build/app/node_modules/better-sqlite3'));const t=new D(':memory:');t.close();nativeAttempt='loaded';}
catch(e){nativeAttempt='FAIL '+(e.code||'')+' '+String(e.message||e).slice(0,200);}
/* 垫片源码(父子共用): busyTimeout!=1000时拦截pragma busy_timeout改写, 并记录实际应用值 */
const shimSrc=`function(BUSY){const {DatabaseSync}=require("node:sqlite");const applied=[];
return {applied,Database:class Database{
constructor(file,opts){this._db=new DatabaseSync(file,{readOnly:!!(opts&&opts.readonly)});}
pragma(sql,opt){const m=/^busy_timeout\\s*=\\s*(\\d+)$/.exec(sql.trim());
 if(m){const v=BUSY;applied.push(v);this._db.exec("PRAGMA busy_timeout = "+v);return;}
 if(/=/.test(sql)){this._db.exec("PRAGMA "+sql);return;}
 const rows=this._db.prepare("PRAGMA "+sql).all();
 if(opt&&opt.simple){const r=rows[0];return r?Object.values(r)[0]:undefined;}return rows;}
prepare(sql){const st=this._db.prepare(sql);const norm=a=>a.map(v=>v===undefined?null:v);
 return{get:(...a)=>st.get(...norm(a)),all:(...a)=>st.all(...norm(a)),run:(...a)=>st.run(...norm(a))};}
exec(sql){this._db.exec(sql);}
transaction(fn){const self=this;const run=mode=>(...a)=>{self._db.exec(mode==="immediate"?"BEGIN IMMEDIATE":"BEGIN");
 try{const r=fn(...a);self._db.exec("COMMIT");return r;}catch(e){try{self._db.exec("ROLLBACK");}catch(_){}throw e;}};
 const f=run("deferred");f.immediate=run("immediate");return f;}
close(){this._db.close();}}};}`;
const shim=eval('('+shimSrc+')')(busyTimeout);
const Database=shim.Database;
const {createDb}=require(dbJsPath);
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
    const childCode=`const fs=require('fs');
      const shim=eval(${JSON.stringify('('+shimSrc+')')})(${busyTimeout});
      const {createDb}=require(${JSON.stringify(dbJsPath)});
      const api=createDb({dataDir:${JSON.stringify(dir)},Database:shim.Database});
      fs.writeFileSync(${JSON.stringify(ready)},'1');
      const t=setInterval(()=>{if(!fs.existsSync(${JSON.stringify(go)}))return;clearInterval(t);
        const s=Date.now();
        const r=api.save('t583',JSON.stringify({probe:'locked-save',at:s}),${rev},'t583-child',false);
        console.log(JSON.stringify({saveResult:r,saveMs:Date.now()-s,appliedBusyTimeouts:shim.applied}));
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
    const appliedOk=childJson.appliedBusyTimeouts.length>0&&childJson.appliedBusyTimeouts.every(v=>v===busyTimeout);
    const pass=aliveAt1800&&exit===0&&childJson.saveResult.ok===true&&qc==='ok'&&JSON.stringify(payload).includes('locked-save')&&appliedOk;
    console.log(JSON.stringify({id:'T583',verdict:pass?'PASS':'FAIL',busyTimeout,caliber:busyTimeout===5000?'original5000':'current1000',appliedBusyTimeouts:childJson.appliedBusyTimeouts,aliveAt1800,holdMs:releaseAt-lockAt,childExit:exit,saveMs:childJson.saveMs,saveResult:childJson.saveResult,quickCheck:qc,loadedHasLockedSave:JSON.stringify(payload).includes('locked-save'),totalMs:Date.now()-t0,stderr:err||undefined,dbJs:'t583-db.js',dbJsSha256,adapter:'node:sqlite shim (better-sqlite3 Windows PE, Linux invalid ELF)',nativeAttempt}));
    process.exit(pass?0:1);
  }catch(e){console.log(JSON.stringify({id:'T583',verdict:'FAIL',busyTimeout,error:String(e&&e.message||e),totalMs:Date.now()-t0,dbJsSha256,nativeAttempt}));process.exit(1);}
  finally{try{if(ext)ext.exec('ROLLBACK');}catch(e){} try{if(ext)ext.close();}catch(e){} try{if(child&&child.exitCode===null)child.kill();}catch(e){} try{fs.rmSync(dir,{recursive:true,force:true});}catch(e){}}
})();
