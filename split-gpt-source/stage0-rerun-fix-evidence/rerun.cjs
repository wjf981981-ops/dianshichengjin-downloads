
// Stage0 probes rerun: originals unmodified, fake HOME mounts source-snapshot.
const fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process');
const PKG=__dirname, SNAP=path.join(PKG,'source-snapshot'), PROBES=path.join(PKG,'probes');
const LOGS=path.join(PKG,'rerun-logs'); fs.mkdirSync(LOGS,{recursive:true});
const fake=fs.mkdtempSync(path.join(os.tmpdir(),'stage0-home-'));
const appDir=path.join(fake,'workspace/.dscj-build/app'); fs.mkdirSync(appDir,{recursive:true});
for(const f of fs.readdirSync(SNAP)) if(!f.includes('.part')) fs.copyFileSync(path.join(SNAP,f),path.join(appDir,f));
if(!fs.existsSync(path.join(appDir,'index.html'))){const ps=fs.readdirSync(SNAP).filter(f=>f.startsWith('index.html.part')).sort();
  fs.writeFileSync(path.join(appDir,'index.html'),Buffer.concat(ps.map(p=>fs.readFileSync(path.join(SNAP,p)))));}
const _h=require('crypto').createHash('sha256').update(fs.readFileSync(path.join(appDir,'index.html'))).digest('hex');
if(_h!=='1cc9b2f3dd7b11178fecf8bfdd14112a3e05994c1b54116841a7e633548d83c8'){console.error('index snapshot sha mismatch',_h);process.exit(2);}
const coDir=path.join(fake,'workspace/proactivity/checkout-actual0/shots'); fs.mkdirSync(coDir,{recursive:true});
fs.copyFileSync(path.join(PROBES,'finance-checkout-actual0.mjs'),path.join(fake,'workspace/proactivity/checkout-actual0/probe.mjs'));
const faDir=path.join(fake,'workspace/proactivity/final-accept-20261219'); fs.mkdirSync(faDir,{recursive:true});
fs.copyFileSync(path.join(PROBES,'checkout-run.mjs'),path.join(faDir,'run.mjs'));
const cacheSrc=process.env.CHROMIUM_CACHE||path.join(os.homedir(),'.cache/ms-playwright');
let chromium=false;
if(fs.existsSync(cacheSrc)){fs.mkdirSync(path.join(fake,'.cache'),{recursive:true});
  try{fs.symlinkSync(cacheSrc,path.join(fake,'.cache/ms-playwright'));chromium=true;}catch(e){}}
const env={...process.env,HOME:fake,TAG:'stage0rerun',DSCJ_DB_PATH:path.join(appDir,'db.js')};
const idx=path.join(appDir,'index.html'),main=path.join(appDir,'main.js');
const jobs=[
 ['finance-fund-compliance',['node',path.join(PROBES,'finance-fund-compliance.cjs'),idx]],
 ['finance-deposit-flow',['node',path.join(PROBES,'finance-deposit-flow.cjs'),idx]],
 ['finance-transfer-batch',['node',path.join(PROBES,'finance-transfer-batch.cjs')]],
 ['finance-pay-refund',['node',path.join(PROBES,'finance-pay-refund.cjs'),idx]],
 ['security-admin-secret',['node',path.join(PROBES,'security-admin-secret.cjs'),main,idx]],
 ['security-gemini-preload',['node',path.join(PROBES,'security-gemini-preload.cjs')]],
 ['security-backup-restore',['node',path.join(PROBES,'security-backup-restore.cjs')]],
 ['security-audit189',['node',path.join(PROBES,'security-audit189.cjs')]],
 ['security-gemini-probe2',['node',path.join(PROBES,'security-gemini-probe2.cjs')]],
 ['security-gemini-probe-obs',['node',path.join(PROBES,'security-gemini-probe-obs.js')]],
];
if(chromium) jobs.push(['finance-checkout-actual0',['node',path.join(fake,'workspace/proactivity/checkout-actual0/probe.mjs')]]);
const results=[]; let bad=0;
for(const [name,cmd] of jobs){
  const r=spawnSync(cmd[0],cmd.slice(1),{env,encoding:'utf8',timeout:600000,maxBuffer:64*1024*1024,cwd:fake});
  const out=(r.stdout||'')+(r.stderr||'');
  fs.writeFileSync(path.join(LOGS,name+'.log'),out);
  const tail=out.trim().split('\n').slice(-3).join(' | ');
  console.log(name,'exit='+r.status,tail.slice(0,200));
  results.push({probe:name,exit:r.status,tail:tail.slice(0,300)});
  if(r.status!==0) bad++;
}
if(!chromium){console.log('finance-checkout-actual0 BLOCKED no chromium');results.push({probe:'finance-checkout-actual0',exit:'BLOCKED'});}
{ // IPC fixture: build clone layout from sibling gate evidence app (in repo at fixed SHA)
  let clone=process.env.CLONE;
  if(!clone){let gateApp=path.join(PKG,'../gpt-fix-gate-evidence/dist/luxury/app'); if(!fs.existsSync(path.join(gateApp,'main/app.js'))){const b=spawnSync('node',['build.cjs'],{cwd:path.join(PKG,'../gpt-fix-gate-evidence'),encoding:'utf8',timeout:600000}); fs.writeFileSync(path.join(LOGS,'ipc-fixture-build.log'),(b.stdout||'')+(b.stderr||''));}
    if(fs.existsSync(path.join(gateApp,'main/app.js'))){clone=fs.mkdtempSync(path.join(os.tmpdir(),'stage0-ipc-clone-'));
      fs.mkdirSync(path.join(clone,'split-gpt-source'),{recursive:true});
      fs.cpSync(gateApp,path.join(clone,'split-gpt-source/app'),{recursive:true});
      const overlay=['main/security/ipc-session.js','main/window/data-dir.js','main/ipc/db-ipc.js','main/ipc/pay-tools.js','database/schema/schema-open.js','database/db.js','renderer/modules/staff/02-login-cloud-kds/part-01.js'];
      for(const f of overlay){const srcF=path.join(PKG,'../app',f); if(fs.existsSync(srcF)){fs.mkdirSync(path.dirname(path.join(clone,'split-gpt-source/app',f)),{recursive:true}); fs.copyFileSync(srcF,path.join(clone,'split-gpt-source/app',f));} else console.log('ipc overlay missing',f);}
      console.log('ipc fixture built',clone);}}
  if(clone){const r=spawnSync('node',[path.join(PROBES,'ipc-v06.cjs'),'--clone',clone,'--out',path.join(LOGS,'ipc-results.json')],{env,encoding:'utf8',timeout:900000,maxBuffer:64*1024*1024});
    const out=(r.stdout||'')+(r.stderr||''); fs.writeFileSync(path.join(LOGS,'ipc-v06.log'),out);
    const m=out.match(/TALLY \{.PASS.:(\d+),.FAIL.:(\d+),.BLOCKED.:(\d+)\} total=563/)||out.match(/(\d+) PASS \/ (\d+) FAIL \/ (\d+) BLOCKED/);
    console.log('ipc-v06 tally',m?m[0]:'PARSE-FAIL');
    results.push({probe:'ipc-v06',exit:r.status,tally:m?m[0]:null,fixture:clone});
    if(!m||+m[2]>0) bad++;
  }else{console.log('ipc-v06 BLOCKED no fixture');results.push({probe:'ipc-v06',exit:'BLOCKED'});bad++;}
}
fs.writeFileSync(path.join(LOGS,'summary.json'),JSON.stringify({fakeHome:fake,chromium,results},null,2));
console.log(bad?('RERUN FAIL bad='+bad):'RERUN PASS');
process.exit(bad?1:0);
