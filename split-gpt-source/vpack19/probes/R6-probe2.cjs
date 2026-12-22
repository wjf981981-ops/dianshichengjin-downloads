'use strict';
/* R6 补充: 恢复逐表kv差异定位 / ulimit真磁盘满迁移 / >512MB payload拒绝 */
const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const {DatabaseSync}=require('node:sqlite');
class Database{
  constructor(f){this.db=new DatabaseSync(f);}
  pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s);}catch(e){}return;}
    const r=this.db.prepare('PRAGMA '+s).all();
    if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]];} return r;}
  exec(s){return this.db.exec(s);}
  prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
    run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes)};}};}
  transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
    try{const r=fn(...a);self.db.exec('COMMIT');return r;}
    catch(e){try{self.db.exec('ROLLBACK');}catch(_){}throw e;}};run.immediate=run;return run;}
  async backup(d){this.db.exec("VACUUM INTO '"+String(d).replace(/'/g,"''")+"'");}
  close(){try{this.db.close();}catch(e){}}
}
const {createDb}=require(path.join(APP,'db.js'));
const mk=()=>fs.mkdtempSync(path.join(os.tmpdir(),'r6b-'));
(async()=>{
  const dir=mk();let r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'店C'},members:[{id:'m1',balance:1}]}),0,'w',false);
  const bk=await r.backupNow(true);r.close();
  const dir2=mk();fs.mkdirSync(path.join(dir2,'备份'),{recursive:true});
  const name=path.basename(bk.file);
  fs.copyFileSync(bk.file,path.join(dir2,'备份',name));
  fs.copyFileSync(bk.file+'.sha256',path.join(dir2,'备份',name+'.sha256'));
  const kvBefore=new Database(bk.file).prepare('SELECT k,v FROM kv ORDER BY k').all();
  r=createDb({dataDir:dir2,Database});const store=JSON.parse(r.load('pcpos_v1').payload).store.name;r.close();
  const kvAfter=new Database(path.join(dir2,'点石成金.db')).prepare('SELECT k,v FROM kv ORDER BY k').all();
  console.log('KV_DIFF',JSON.stringify({store,kvBefore:kvBefore.map(x=>x.k),kvAfter:kvAfter.map(x=>x.k),
    changed:kvAfter.filter(a=>{const b=kvBefore.find(x=>x.k===a.k);return !b||b.v!==a.v;}).map(x=>x.k)}));
  // ulimit -f 真限文件大小跑 copyDirSync(main.js原文)
  const src=mk(),dst=mk();
  fs.writeFileSync(path.join(src,'big.db'),Buffer.alloc(4*1024*1024,9));
  fs.writeFileSync(path.join(src,'small.json'),'{}');
  const child=`const fs=require('fs'),path=require('path');
    const mainSrc=fs.readFileSync(${JSON.stringify(path.join(APP,'main.js'))},'utf8');
    const seg=mainSrc.slice(mainSrc.indexOf('function copyDirSync'),mainSrc.indexOf('// ---- 在线升级器'));
    const cds=eval(seg+';copyDirSync');
    try{const st=cds(${JSON.stringify(src)},${JSON.stringify(dst)});
      console.log(JSON.stringify({files:st.files,failed:st.failed.map(f=>path.basename(f.path)+':'+f.error.slice(0,70))}));}
    catch(e){console.log(JSON.stringify({threw:e.message}));}`;
  const out=cp.spawnSync('bash',['-c','ulimit -f 512; exec node -e "$1"','bash',child],{encoding:'utf8',timeout:60000});
  console.log('ULIMIT_COPY',JSON.stringify({status:out.status,signal:out.signal,stdout:(out.stdout||'').trim(),
    stderr:(out.stderr||'').slice(0,200),
    targetFiles:fs.readdirSync(dst).map(n=>n+':'+fs.statSync(path.join(dst,n)).size),
    sourceBigSize:fs.statSync(path.join(src,'big.db')).size}));
  // >512MB payload: 子进程分配513MB字符串, save应在parse前拒绝
  const child2=`const fs=require('fs'),os=require('os'),path=require('path');
    const {DatabaseSync}=require('node:sqlite');
    class Database{constructor(f){this.db=new DatabaseSync(f);}
    pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}const r=this.db.prepare('PRAGMA '+s).all();
    return o&&o.simple?r[0][Object.keys(r[0])[0]]:r}exec(s){return this.db.exec(s)}
    prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
    run:(...a)=>({changes:Number(st.run(...a).changes)})}}
    transaction(fn){const s=this;const r=(...a)=>{s.db.exec('BEGIN IMMEDIATE');try{const x=fn(...a);s.db.exec('COMMIT');return x}
    catch(e){try{s.db.exec('ROLLBACK')}catch(_){}throw e}};r.immediate=r;return r}
    async backup(d){this.db.exec("VACUUM INTO '"+d+"'")}close(){try{this.db.close()}catch(e){}}}
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'r6big-'));
    const {createDb}=require(${JSON.stringify(path.join(APP,'db.js'))});
    const r=createDb({dataDir:dir,Database});
    r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'原店'}}),0,'w',false);
    const payload='x'.repeat(400*1024*1024);
    const t0=Date.now();const s=r.save('pcpos_v1',payload,1,'w',false);
    const after=JSON.parse(r.load('pcpos_v1').payload).store.name;
    console.log(JSON.stringify({len:payload.length,ok:s.ok,error:s.error,ms:Date.now()-t0,storeAfter:after,
      rssMB:Math.round(process.memoryUsage().rss/1048576)}));`;
  const out2=cp.spawnSync(process.execPath,['-e',child2],{encoding:'utf8',timeout:120000,maxBuffer:1048576});
  console.log('HUGE512',JSON.stringify({status:out2.status,stdout:(out2.stdout||'').trim(),stderr:(out2.stderr||'').slice(0,200)}));
})();
