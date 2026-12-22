'use strict';
/* V03 P0: P14/P15 six-log on-disk verification.
   P14: gate --require-git --log-dir <dir>   (separate, NO positionals)
   P15: gate --require-git --log-dir=<dir>   (equals,   NO positionals)
   Each log dir must contain exactly probe-run1.log, probe-run2.log, gate.log;
   each non-empty; content must correspond (metadata/stdout_sha256/34-34/
   true-call/GIT-LIVE 8/8/RESULT PASS); manifest path,bytes,sha256 printed.
   Usage: node split-gpt-source/vpack14/p14p15-log-verify.cjs [outRoot]
   Default outRoot = fresh temp dir. Gate located at ../vpack9/gate-v03.cjs. */
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto');
const {spawnSync}=require('child_process');
const GATE=process.env.V03_GATE_PATH?path.resolve(process.env.V03_GATE_PATH)
  :path.resolve(__dirname,'..','vpack9','gate-v03.cjs');
const REPO=path.resolve(__dirname,'..','..');
const OUT=process.argv[2]?path.resolve(process.argv[2])
  :fs.mkdtempSync(path.join(process.env.MM_TMP||os.tmpdir(),'v03-p14p15-'));
const EXPECT_STDOUT_SHA='6f3e75ef6dc20cd9f3c2a6a4a2ef3fab9f1f3f2c980387a2249e84c75241601c';
const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
let fail=0; const bad=m=>{fail++;console.log('FAIL '+m);};
console.log('p14p15_verify node='+process.version+' platform='+process.platform+'-'+process.arch);
console.log('gate_path='+GATE);
console.log('gate_repo_rel='+path.relative(REPO,GATE).split(path.sep).join('/'));
console.log('out_root='+OUT);
if(!fs.existsSync(GATE)){console.log('RESULT FAIL gate missing');process.exit(1);}
const manifest=[];
const probeStdouts={};
function checkCase(label,dirName,gateArgs){
  const dir=path.join(OUT,dirName);
  fs.rmSync(dir,{recursive:true,force:true});
  const cmd=[process.execPath,GATE,...gateArgs].join(' ');
  console.log('CASE_CMD '+label+' '+cmd+' cwd='+REPO);
  const r=spawnSync(process.execPath,[GATE,...gateArgs],{encoding:'utf8',cwd:REPO,env:process.env});
  console.log('CASE '+label+' exit='+r.status+' stdout_bytes='+Buffer.byteLength(r.stdout||'')+
    ' stdout_sha256='+sha256(Buffer.from(r.stdout||''))+' stderr_bytes='+Buffer.byteLength(r.stderr||''));
  if(r.status!==0)bad(label+' gate exit='+r.status);
  if(!/RESULT PASS/.test(r.stdout||''))bad(label+' gate stdout no RESULT PASS');
  const names=fs.existsSync(dir)?fs.readdirSync(dir).sort():[];
  console.log('CASE '+label+' logdir_files='+JSON.stringify(names));
  const expect=['gate.log','probe-run1.log','probe-run2.log'];
  if(JSON.stringify(names)!==JSON.stringify(expect))bad(label+' logdir file set '+JSON.stringify(names));
  for(const name of expect){
    const p=path.join(dir,name), rel='logs/'+dirName+'/'+name;
    if(!fs.existsSync(p)){bad(label+' missing '+name);continue;}
    const b=fs.readFileSync(p), text=b.toString('utf8');
    const entry={case:label,path:rel,bytes:b.length,sha256:sha256(b),nonempty:b.length>0};
    manifest.push(entry);
    console.log('LOGFILE case='+label+' path='+rel+' bytes='+b.length+' sha256='+entry.sha256+' nonempty='+entry.nonempty);
    if(!entry.nonempty)bad(label+' empty '+name);
    if(name.startsWith('probe-run')){
      const n=name.includes('run1')?'1':'2';
      if(!text.includes('label=probe-run'+n))bad(label+' '+name+' label mismatch');
      if(!text.includes('exit_code=0'))bad(label+' '+name+' exit_code!=0');
      if(!text.includes('stdout_sha256='+EXPECT_STDOUT_SHA))bad(label+' '+name+' stdout_sha256 mismatch');
      if(!text.includes('RESULT PASS steps=34/34'))bad(label+' '+name+' no 34/34');
      if(!text.includes('true_call_methods=14 all_called_both=true'))bad(label+' '+name+' no true-call');
      const m=text.split('--- stdout ---\n')[1];
      if(!m){bad(label+' '+name+' no stdout section');}
      else{
        const stdoutPart=m.split('--- stderr ---')[0];
        const recomputed=sha256(Buffer.from(stdoutPart));
        console.log('LOGCHECK case='+label+' file='+name+' stdout_section_bytes='+Buffer.byteLength(stdoutPart)+
          ' stdout_section_sha256='+recomputed+' matches_metadata='+(recomputed===EXPECT_STDOUT_SHA));
        if(recomputed!==EXPECT_STDOUT_SHA)bad(label+' '+name+' stdout section sha mismatch');
        (probeStdouts[label]=probeStdouts[label]||{})[name]=stdoutPart;
      }
    }else{ /* gate.log */
      const gitLive=(text.match(/GIT-LIVE .* OK/g)||[]).length;
      const neg=(text.match(/NEGATIVE .* rejected=true/g)||[]).length;
      console.log('LOGCHECK case='+label+' file=gate.log git_live_ok='+gitLive+' negative_rejected='+neg+
        ' double_identical='+text.includes('double_run_stdout_identical=true')+
        ' stdout_sha_present='+text.includes('stdout_sha256='+EXPECT_STDOUT_SHA)+
        ' result_pass='+/(^|\n)RESULT PASS(\n|$)/.test(text));
      if(gitLive!==8)bad(label+' gate.log GIT-LIVE ok='+gitLive);
      if(neg!==8)bad(label+' gate.log NEGATIVE rejected='+neg);
      if(!text.includes('double_run_stdout_identical=true'))bad(label+' gate.log not identical');
      if(!text.includes('stdout_sha256='+EXPECT_STDOUT_SHA))bad(label+' gate.log stdout sha missing');
      if(!/(^|\n)RESULT PASS(\n|$)/.test(text))bad(label+' gate.log no RESULT PASS');
      if(!text.includes('orig_repo_rel=split-deep2-source/app/database/db.js'))bad(label+' gate.log orig rel');
      if(!text.includes('split_repo_rel=split-gpt-source/app/database/db.js'))bad(label+' gate.log split rel');
    }
  }
}
checkCase('P14','p14logs',['--require-git','--log-dir',path.join(OUT,'p14logs')]);
checkCase('P15','p15logs',['--require-git','--log-dir='+path.join(OUT,'p15logs')]);
/* cross-case correspondence: probe stdout sections identical P14 vs P15 */
for(const name of ['probe-run1.log','probe-run2.log']){
  const same=probeStdouts.P14&&probeStdouts.P15&&probeStdouts.P14[name]===probeStdouts.P15[name];
  console.log('CROSSCHECK file='+name+' p14_stdout_equals_p15_stdout='+same);
  if(!same)bad('cross-case stdout differs '+name);
}
console.log('manifest_files='+manifest.length+'/6');
console.log('MANIFEST_JSON '+JSON.stringify(manifest));
console.log(fail===0?'RESULT PASS p14p15_six_logs=6/6':'RESULT FAIL fail='+fail);
process.exit(fail?1:0);
