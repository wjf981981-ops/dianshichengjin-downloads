'use strict';
// V09 full fix1 SLIM probe: validates REFERENCES.json manifest (fixed SHA +
// branch + run ID per stage), workflow SHA binding, retained merged local
// logs, 834 reconciliation in REPORT. Stage evidence originals are not
// copied in this package (fat package push-files HTTP 413).
const fs=require('fs'),path=require('path');
const E=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
let pass=0,fail=0,skip=0;
const ok=(id,c)=>{if(c){pass++;console.log('PASS '+id);}else{fail++;console.log('FAIL '+id);}};
const wf=fs.readFileSync(path.join(E,'workflow-full-fix1.yml'),'utf8');
const S06F4='1c225a473fc590cc1f150503fa8092910e20044f';
const chain=['39ae26a30f3d6bb087313a45eaf610cb8fe9fc23','31fb9937ee08948ee0e90f2bbb5129774ab90d6f','12ba2edfe57534d5a2fe2863eb8ee97437488b04','3e271d76443d16a3f67d992bb1f29e77ac173530','55233f519b7eed22ce803e076ecafac9f3091214','c42851712230e36cc4036dd576d684598f6f7fa1','2f1c5fa299700676fbc578c7ef0797ee6c066688','3cde49838e6db5c7dc0587a2b4390fc23d37ef83','bec1addf6de13cb5b000ab1f59eec55e3551df4e','fab3c50fac3c90179190c9199dbd872660ec8b19','a3f1995386898acfe7ff88d5bfaa25f48d491745','da3a2e74149a0685c53dde3d9712d77819843ef4','0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7','c87429c860a3f673359c8b4793de4e4c612437ce','e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf','e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab','6c0e5466457d561a21ff7a0ec05e1e44a8c2d658','064bd2b59e790aeb51719d3546888ec38d2bfc9f'];
function wfOk(w){
  if(!w.includes('parent="$(git rev-parse HEAD^^)"'))return false;
  if(!w.includes('test "$parent" = "'+S06F4+'"'))return false;
  if(!w.includes('fixed="$(git rev-parse HEAD^)"'))return false;
  if(!w.includes('test "$fixed" = "'+S06F4+'"'))return false;
  for(const s of chain)if(!w.includes('"'+s+'"'))return false;
  if(!w.includes('fetch-depth: 21'))return false;
  if(!w.includes('ubuntu-24.04')||!w.includes('windows-2022'))return false;
  if(!w.includes('fail-fast: false'))return false;
  return true;
}
ok('F01 workflow binds S06 fix4 own SHA exact (parent+fixed)',wfOk(wf));
ok('F01-neg wrong SHA rejected',!wfOk(wf.split(S06F4).join('0000000000000000000000000000000000000000')));
for(let i=0;i<chain.length;i++)ok('F01-neg ancestor'+i+' impersonating S06fix4 rejected',!wfOk(wf.split(S06F4).join(chain[i])));
ok('F01-neg delete parent assertion rejected',!wfOk(wf.replace('test "$parent" = "'+S06F4+'"','true')));
ok('F01-neg delete fixed assertion rejected',!wfOk(wf.replace('test "$fixed" = "'+S06F4+'"','true')));
ok('F01-neg single runner rejected',!wfOk(wf.replace('windows-2022','ubuntu-24.04')));
ok('F01-neg shallow fetch rejected',!wfOk(wf.replace('fetch-depth: 21','fetch-depth: 2')));
// real same-parent sibling of S06 fix4: branch v09-s06-fix4-sibling-probe, parent=S06 fix3 39ae26a3
const SIBLING='eb8e36beb5452adb6d40f3f57ba45d965d197ed2';
ok('F01-neg real sibling rejected',/^[0-9a-f]{40}$/.test(SIBLING)&&!wfOk(wf.split(S06F4).join(SIBLING)));
// REFERENCES manifest exact values
const EXPECTED=[
 {stage:'U04',fix:'fix67',sha:'b59e00810ef498c689b4764f8aeb8b99cca0a31d',branch:'v09-u04-fix67-evidence',run:51593712131},
 {stage:'M03',fix:'fix15',sha:'3e271d76443d16a3f67d992bb1f29e77ac173530',branch:'v09-m03-fix15-evidence',run:51686634906},
 {stage:'S06',fix:'fix4',sha:S06F4,branch:'v09-s06-fix4-evidence',run:51702638894}];
function refsOk(r){
  try{
    if(r.parent!==S06F4)return false;
    if(!Array.isArray(r.stages)||r.stages.length!==3)return false;
    for(let i=0;i<3;i++){const s=r.stages[i],e=EXPECTED[i];
      if(s.stage!==e.stage||s.fix!==e.fix||s.sha!==e.sha||s.branch!==e.branch||s.audit_run_id!==e.run)return false;
      if(!/^[0-9a-f]{40}$/.test(s.sha))return false;}
    if(!r.sibling_negative||r.sibling_negative.sha!==SIBLING)return false;
    return true;
  }catch(_){return false;}
}
const refs=JSON.parse(fs.readFileSync(path.join(E,'REFERENCES.json'),'utf8'));
ok('F02 references manifest exact (SHA+branch+run per stage)',refsOk(refs));
const mut=JSON.parse(JSON.stringify(refs));mut.stages[0].sha=SIBLING;
ok('F02-neg sibling SHA in U04 reference rejected',!refsOk(mut));
const mut2=JSON.parse(JSON.stringify(refs));mut2.stages[2].audit_run_id=51686634906;
ok('F02-neg wrong run ID rejected',!refsOk(mut2));
const mut3=JSON.parse(JSON.stringify(refs));mut3.stages.pop();
ok('F02-neg missing stage rejected',!refsOk(mut3));
// slim: no copied stage originals
for(const d of ['u04','m03','s06'])ok('F03 slim no copied '+d+'/ originals',!fs.existsSync(path.join(E,d)));
// retained merged local logs with real summaries
for(const [id,f] of [['F04 merged log run1','logs/merged-local-run1.log'],['F05 merged log run2','logs/merged-local-run2.log']]){
  const t=fs.existsSync(path.join(E,f))?fs.readFileSync(path.join(E,f),'utf8'):'';
  ok(id,t.includes('SUMMARY PASS=457 FAIL=0 SKIP=0')&&t.includes('SUMMARY PASS=71 FAIL=0 SKIP=0')
    &&t.includes('SUMMARY PASS=70 FAIL=0 SKIP=0')&&t.includes('SUMMARY PASS=630 FAIL=0 SKIP=0')
    &&!t.includes('\nFAIL '));
}
const rep=fs.readFileSync(path.join(E,'REPORT.md'),'utf8');
ok('F06 report 834 strict caliber',rep.includes('74')&&rep.includes('745'));
ok('F07 report 834 historical caliber',rep.includes('749')&&rep.includes('829')===false&&rep.includes('834'));
ok('F08 report NO-GO + slim 413 note',rep.includes('NO-GO')&&rep.includes('413'));
ok('F09 hashes spec present',fs.existsSync(path.join(E,'HASHES.csv')));
console.log(`SUMMARY PASS=${pass} FAIL=${fail} SKIP=${skip}`);
process.exit(fail?1:0);
