'use strict';
/* V03 gate v5: binds orig/split commit+file sha256, true-call probe double-run.
   Usage: node gate-v03.cjs [origDbJs] [splitDbJs]
   Defaults = repo layout. Exit 1 on any mismatch/failure. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawnSync}=require('child_process');
const EXPECT={orig_commit:'add700938906546ca8fbc7160e828f94165c739d',split_commit:'e46578316a2ebb0284f266695431d40e961e3352'};
let fail=0; const bad=m=>{fail++;console.log('FAIL '+m);};
const binding=JSON.parse(fs.readFileSync(path.join(__dirname,'BINDING.json'),'utf8'));
for(const k of Object.keys(EXPECT)){ console.log(k+'='+binding[k]+' expected='+EXPECT[k]); if(binding[k]!==EXPECT[k])bad('binding '+k); }
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ORIG=process.argv[2]||path.join(__dirname,'../../../split-deep2-source/app/database/db.js');
const SPLIT=process.argv[3]||path.join(__dirname,'../app/database/db.js');
for(const [label,dbJs,files] of [['orig',ORIG,binding.orig_files],['split',SPLIT,binding.split_files]]){
  for(const [rel,exp] of Object.entries(files)){
    const f=path.join(path.dirname(dbJs),rel);
    const got=fs.existsSync(f)?sha(f):'MISSING';
    console.log('BIND '+label+' '+rel+' '+(got===exp?'OK':'MISMATCH got='+got));
    if(got!==exp)bad(label+' '+rel);
  }
}
if(fail){console.log('RESULT FAIL fail='+fail);process.exit(1);}
// true-call probe double-run (gate itself spawns both runs, not just log check)
const outs=[];
for(let i=1;i<=2;i++){
  const r=spawnSync(process.execPath,[path.join(__dirname,'probe-mm-truecall.cjs'),ORIG,SPLIT],{encoding:'utf8',env:process.env});
  process.stdout.write(r.stdout||''); if(r.stderr)process.stderr.write(r.stderr);
  console.log('probe_run'+i+'_exit='+r.status);
  if(r.status!==0)bad('probe run'+i);
  if(!/RESULT PASS steps=34\/34/.test(r.stdout||''))bad('probe run'+i+' no PASS');
  if(!/true_call_methods=\d+ all_called_both=true/.test(r.stdout||''))bad('probe run'+i+' no true-call');
  outs.push(r.stdout||'');
}
console.log('double_run_identical='+(outs[0]===outs[1]));
if(outs[0]!==outs[1])bad('double run outputs differ');
// negative: tampered expected hash must be rejected by probe binding check
const negBinding={...binding,orig_files:{...binding.orig_files,'repositories/multi-machine.js':'0'.repeat(64)}};
const negDir=fs.mkdtempSync(path.join(process.env.MM_TMP||require('os').tmpdir(),'v03-neg-'));
fs.copyFileSync(path.join(__dirname,'probe-mm-truecall.cjs'),path.join(negDir,'probe.cjs'));
fs.writeFileSync(path.join(negDir,'BINDING.json'),JSON.stringify(negBinding));
const neg=spawnSync(process.execPath,[path.join(negDir,'probe.cjs'),ORIG,SPLIT],{encoding:'utf8',env:process.env});
console.log('negative_tampered_binding_exit='+neg.status+' rejected='+(neg.status===1));
if(neg.status!==1)bad('negative tamper not rejected');
console.log(fail===0?'RESULT PASS':'RESULT FAIL fail='+fail);
process.exit(fail?1:0);
