'use strict';
/* Independent probe for V06-491 / V06-555 only. Does NOT use probe-ipc.cjs.
   Loads the built dist app directly:
     491: main/ipc/pay-tools.js register(ctx) with mock ipcMain/ctx,
          toggles ctx.ipcProofOk, calls dscj-pay-config-status handler.
     555: database/db.js createDb on a temp schema_version=3 DB
          (node:sqlite adapter for better-sqlite3 surface, Linux headless).
   Usage: node probe-491-555-independent.cjs [--app <distAppDir>]
   Exit 0 iff all assertions pass. */
const fs=require('fs'),os=require('os'),path=require('path');
const argv=process.argv.slice(2);
const argOf=(n,d)=>{const i=argv.indexOf(n);return i>=0?argv[i+1]:d;};
const APP=path.resolve(argOf('--app',path.join(__dirname,'..','..','gpt-fix-gate','dist','luxury','app')));
let pass=0,fail=0;const fails=[];
function ok(name,cond,extra){if(cond){pass++;console.log('PASS',name);}
  else{fail++;fails.push(name);console.log('FAIL',name,extra===undefined?'':JSON.stringify(extra).slice(0,300));}}

(async()=>{
  /* ---------- V06-491 ---------- */
  const handlers={};let proof=false;
  const SECRET='probe-secret-491-not-real';
  const ctx={
    BrowserWindow:{getAllWindows:()=>[]},
    app:{whenReady:()=>new Promise(()=>{}),on:()=>{},getPath:()=>os.tmpdir()},
    dialog:{},execFile:()=>{},fs,path,shell:{},
    ipcMain:{handle:(ch,fn)=>{handlers[ch]=fn;},on:(ch,fn)=>{handlers[ch]=fn;}},
    gotSingleLock:true,DSCJ_DB_BLOCKED:null,DSCJ_SECRET_SENTINEL:'__DSCJ_SECRET_SAVED__',
    diskFreeBytes:()=>null,diskTotalBytes:()=>null,
    getDb:()=>({load:()=>({payload:JSON.stringify({payCfg:{secret:SECRET,signType:'md5',enabled:true,mchId:'probe-mch'}})})}),
    ipcProofOk:()=>proof,
  };
  require(path.join(APP,'main','ipc','pay-tools.js'))(ctx);
  ok('491 handler registered',typeof handlers['dscj-pay-config-status']==='function');
  proof=false;
  const unauth=await handlers['dscj-pay-config-status']({});
  ok('491 unauth refused ipc_not_allowed',unauth&&unauth.ok===false&&unauth.error==='ipc_not_allowed',unauth);
  ok('491 unauth leaks no config fields',unauth&&!('configured' in unauth)&&!('enabled' in unauth)&&!('signType' in unauth)&&!('hasSecret' in unauth),unauth);
  ok('491 unauth payload has no secret',!JSON.stringify(unauth).includes(SECRET));
  const unauthSign=await handlers['dscj-pay-sign']({},{a:'1'});
  ok('491 unauth pay-sign refused',unauthSign&&unauthSign.ok===false&&unauthSign.error==='ipc_not_allowed',unauthSign);
  proof=true;
  const auth=await handlers['dscj-pay-config-status']({});
  ok('491 auth returns status',auth&&auth.ok===true&&auth.configured===true&&auth.enabled===true&&auth.signType==='md5'&&auth.hasSecret===true,auth);
  ok('491 auth payload has no secret body',!JSON.stringify(auth).includes(SECRET));
  const sign=await handlers['dscj-pay-sign']({},{a:'1',b:'2'});
  ok('491 auth pay-sign works',sign&&sign.ok===true&&/^[0-9A-F]{32}$/.test(sign.sign||''),sign);
  const verify=await handlers['dscj-pay-verify']({},{a:'1',b:'2',sign:sign&&sign.sign});
  ok('491 auth pay-verify roundtrip',verify&&verify.ok===true&&verify.verified===true,verify);
  proof=false;
  const unauth2=await handlers['dscj-pay-config-status']({});
  ok('491 proof revoked refused again',unauth2&&unauth2.ok===false&&unauth2.error==='ipc_not_allowed',unauth2);

  /* ---------- V06-555 ---------- */
  const {DatabaseSync,backup:sqliteBackup}=require('node:sqlite');
  class Database{
    constructor(file){this.db=new DatabaseSync(file);}
    pragma(sql,opt){if(/=/.test(sql)){try{this.db.exec('PRAGMA '+sql);}catch(e){}return[];}
      const rows=this.db.prepare('PRAGMA '+sql).all();
      if(opt&&opt.simple)return rows.length?Object.values(rows[0])[0]:undefined;return rows;}
    exec(sql){this.db.exec(sql);}
    prepare(sql){const st=this.db.prepare(sql);return{
      get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
      run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:Number(r.lastInsertRowid)};}};}
    transaction(fn){const run=mode=>(...a)=>{this.db.exec(mode==='immediate'?'BEGIN IMMEDIATE':'BEGIN');
      try{const r=fn(...a);this.db.exec('COMMIT');return r;}
      catch(e){try{this.db.exec('ROLLBACK');}catch(_){}throw e;}};
      const f=run('deferred');f.immediate=run('immediate');return f;}
    backup(dest){return sqliteBackup(this.db,dest);}
    close(){this.db.close();}
  }
  const {createDb}=require(path.join(APP,'database','db.js'));
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'probe555-'));
  const raw=new Database(path.join(dir,'点石成金.db'));
  raw.exec("CREATE TABLE meta(k TEXT PRIMARY KEY, v TEXT); INSERT INTO meta VALUES('schema_version','3')");
  raw.exec("CREATE TABLE kv(k TEXT PRIMARY KEY, v TEXT, updated_at INTEGER)");
  raw.close();
  const db=createDb({dataDir:dir,Database});
  ok('555 createDb refused',db&&db.ok===false,db&&{ok:db.ok,error:db.error});
  ok('555 error is schema_too_new',/schema_too_new/.test((db&&db.error)||''),db&&db.error);
  ok('555 error not masked by backup failure',!/pre_migration_backup_failed/.test((db&&db.error)||''),db&&db.error);
  const chk=new Database(path.join(dir,'点石成金.db'));
  const sv=chk.prepare("SELECT v FROM meta WHERE k='schema_version'").get();chk.close();
  ok('555 schema_version untouched (=3)',sv&&sv.v==='3',sv);
  try{db.close();}catch(e){}
  // control: fresh dir opens fine (probe harness itself is valid)
  const dir2=fs.mkdtempSync(path.join(os.tmpdir(),'probe555-ok-'));
  const db2=createDb({dataDir:dir2,Database});
  ok('555 control fresh db opens',db2&&db2.ok===true,db2&&{ok:db2.ok,error:db2.error});
  try{db2.close();}catch(e){}

  console.log('INDEPENDENT-491-555',pass+'/'+(pass+fail),fail?('FAIL '+fails.join(',')):'PASS');
  process.exit(fail?1:0);
})().catch(e=>{console.error('PROBE ERROR',e&&e.stack||e);process.exit(2);});
