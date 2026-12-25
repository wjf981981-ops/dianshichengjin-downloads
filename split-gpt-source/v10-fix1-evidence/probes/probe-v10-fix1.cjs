'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const E=process.argv[2]||path.join(__dirname,'..');
let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;console.log('PASS '+name);}else{fail++;console.log('FAIL '+name);}}
const wf=fs.readFileSync(path.join(E,'workflow-v10-fix1.yml'),'utf8');
const refs=JSON.parse(fs.readFileSync(path.join(E,'REFERENCES.json'),'utf8'));
const sum=JSON.parse(fs.readFileSync(path.join(E,'mapping834','834-mapping-summary.json'),'utf8'));
const doc=fs.readFileSync(path.join(E,'v10','V10-REPRODUCE.md'),'utf8');
const FIX29='f63747581e6923d7c433d5223711ffd9bb418c5b';
const SIB='ca1d8a6cfba5f977813078b7619a10f802331fd4';
function idx(s,sub){return s.indexOf(sub);}
function wfOk(s){
  const need=[
    'fetch-depth: 50','ubuntu-24.04','windows-2022',
    'refs/heads/v09-full-fix29-evidence',
    'evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix29-evidence)"',
    'test "$evidence_tip" = "'+FIX29+'"',
    'test "$parent" = "$evidence_tip"',
    'test "$parent" = "'+FIX29+'"',
    'evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v10-fix1-evidence/workflow-v10-fix1.yml")"',
    'test "$installed_blob" = "$evidence_blob"',
    'test "$changed" = ".github/workflows/v10-fix1.yml"',
    'git checkout --detach "$fixed"',
  ];
  for(const n of need) if(!s.includes(n)) return false;
  // fetch fix29 five-step order before checkout
  const fetch=idx(s,'git fetch --no-tags origin "+refs/heads/v09-full-fix29-evidence');
  const tipA=idx(s,'evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix29-evidence)"');
  const tipT=idx(s,'test "$evidence_tip" = "'+FIX29+'"');
  const parT=idx(s,'test "$parent" = "$evidence_tip"');
  const co=idx(s,'git checkout --detach "$fixed"');
  if(!(fetch>=0&&fetch<tipA&&tipA<tipT&&tipT<parT&&parT<co)) return false;
  // retained generations fix28..fix17 fetch+tip+compare before checkout
  for(let n=28;n>=17;n--){
    const f=idx(s,'refs/heads/v09-full-fix'+n+'-evidence');
    const t=idx(s,'test "$evidence_tip'+n+'" = "');
    if(!(f>=0&&f<co&&t>f&&t<co)) return false;
  }
  // five post-checkout steps exact order
  const steps=[
    'test "$(git rev-parse HEAD)" = "$fixed"',
    'fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+FIX29+'"',
    'test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+FIX29+'"',
  ];
  let pos=co;
  for(const st of steps){const p=s.indexOf(st,pos);if(p<0)return false;pos=p+st.length;}
  // ancestor exact assertions present (spot full chain ends)
  for(const sha of ['9ddbd113358362a40890dc050406d330579db535','6d998b9a0d2ab8b87cef7091cfa618f5dcba6955','e05aa94df7981d0268c32c9e385494de77f0c583','1c225a473fc590cc1f150503fa8092910e20044f','3e271d76443d16a3f67d992bb1f29e77ac173530','064bd2b59e790aeb51719d3546888ec38d2bfc9f'])
    if(!s.includes('"'+sha+'"')) return false;
  if(s.includes('fetch-depth: 49')) return false;
  return true;
}
ok('workflow positive',wfOk(wf));
// negatives: each mutation must be rejected
function neg(name,mut){ok('neg '+name,!wfOk(mut));}
neg('delete fetch fix29',wf.replace(/.*git fetch.*v09-full-fix29-evidence.*\n/,''));
neg('wrong tip sibling',wf.replace('test "$evidence_tip" = "'+FIX29+'"','test "$evidence_tip" = "'+SIB+'"'));
neg('delete parent=tip',wf.replace('test "$parent" = "$evidence_tip"\n',''));
neg('install fixed=tip wrong generation',wf.replace('test "$parent" = "$evidence_tip"','test "$fixed" = "$evidence_tip"'));
neg('wrong evidence_blob name',wf.replace('workflow-v10-fix1.yml")"','workflow-v10-fix0.yml")"'));
neg('delete blob compare',wf.replace('test "$installed_blob" = "$evidence_blob"\n',''));
neg('shallow fetch-depth 49',wf.replace('fetch-depth: 50','fetch-depth: 49'));
neg('single runner',wf.replace('windows-2022','ubuntu-24.04'));
neg('delete checkout',wf.replace('git checkout --detach "$fixed"\n',''));
neg('wrong parent sha sibling',wf.replace('test "$parent" = "'+FIX29+'"','test "$parent" = "'+SIB+'"'));
// adjacent swaps of five steps
const steps=[
 'test "$(git rev-parse HEAD)" = "$fixed"',
 'fixed="$(git rev-parse HEAD^)"',
 'test "$fixed" = "'+FIX29+'"',
 'test "$fixed" = "$evidence_tip"',
 'test "$(git rev-parse HEAD^)" = "'+FIX29+'"'];
for(let i=0;i<4;i++){
  // swap first occurrences after checkout by placeholder
  const co=wf.indexOf('git checkout --detach');
  const head=wf.slice(0,co),tail=wf.slice(co);
  const a=tail.indexOf(steps[i]),b=tail.indexOf(steps[i+1]);
  const mut=head+tail.slice(0,a)+steps[i+1]+tail.slice(a+steps[i].length,b)+steps[i]+tail.slice(b+steps[i+1].length);
  neg('five-step swap '+(i+1),mut);
}
// REFERENCES sibling three-field
const SIBTABLE={
 sibling_negative:[SIB,'v09-full-fix28-sibling-probe','6d998b9a0d2ab8b87cef7091cfa618f5dcba6955'],
 fix27_sibling_negative:['b9eaeab9e0a0dc62e6135a5b33a4bce44c8cbeb3','v09-full-fix27-sibling-probe','704607e5f48b87964f21459ac37792e26df1764f'],
 fix26_sibling_negative:['569f1763dc69cd5e4995629df1e1321e70aae6cd','v09-full-fix26-sibling-probe','7a3b8d7431c5105ff62596ddabc83a1915df7cad'],
 fix25_sibling_negative:['ec1540403fe1f6b27fecbdc4b8ad52388902eef6','v09-full-fix25-sibling-probe','39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92'],
 fix24_sibling_negative:['1e80485f66e3c676c26f1403babd051a0c9402c3','v09-full-fix24-sibling-probe','eb1dd7830e5ce3f0db748f9952f00ae3e25ca378'],
 old_sibling_negative:['eb8e36beb5452adb6d40f3f57ba45d965d197ed2','v09-s06-fix4-sibling-probe','39ae26a30f3d6bb087313a45eaf610cb8fe9fc23'],
};
function refsOk(r){
  if(r.parent!==FIX29||r.parent_branch!=='v09-full-fix29-evidence')return false;
  for(const k in SIBTABLE){const e=r[k];if(!e)return false;
    if(e.sha!==SIBTABLE[k][0]||e.branch!==SIBTABLE[k][1]||e.parent!==SIBTABLE[k][2])return false;}
  const v09=r.stages.find(s=>s.stage==='V09-full');
  if(!v09||v09.sha!==FIX29||v09.audit_run_id!==51772054944)return false;
  return true;
}
ok('references positive',refsOk(refs));
for(const field of ['sha','branch','parent']){
  const m=JSON.parse(JSON.stringify(refs));m.sibling_negative[field]='mutated';
  ok('neg refs sibling '+field,!refsOk(m));
}
{const m=JSON.parse(JSON.stringify(refs));delete m.sibling_negative.branch;ok('neg refs sibling missing branch',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIB;ok('neg refs parent sibling',!refsOk(m));}
// 834
function sumOk(s){
  const ids=new Set();
  for(let i=1;i<=25;i++)ids.add('R'+String(i).padStart(3,'0'));
  for(let i=1;i<=809;i++)ids.add('T'+String(i).padStart(3,'0'));
  return ids.size===834&&s.total===834&&s.unique_ids===834
    &&s.strict.PASS===74&&s.strict.FAIL===14&&s.strict.EXPECTED_REJECTION===1&&s.strict.BLOCKED===745
    &&Object.values(s.strict).reduce((a,b)=>a+b,0)===834
    &&s.historical.PASS===749&&s.historical.FAIL===5&&s.historical.BLOCKED===75&&s.historical.UNTESTED===5
    &&Object.values(s.historical).reduce((a,b)=>a+b,0)===834
    &&JSON.stringify(s.label_mismatches)===JSON.stringify(['T548','T583','T630','T680','T681','T735']);
}
ok('834 summary positive',sumOk(sum));
{const m=JSON.parse(JSON.stringify(sum));m.strict.BLOCKED=0;m.strict.PASS=819;ok('neg 834 blocked erased',!sumOk(m));}
{const m=JSON.parse(JSON.stringify(sum));m.historical.PASS=834;ok('neg 834 historical inflated',!sumOk(m));}
// V10 doc gaps honest
for(const needle of ['NO-GO','split-deep/app','split-deep2/app','audit-fail-fix','build-gpt.cjs','package.json','acorn','playwright-core','BLOCKED','1.0.89','clean-clone','rerun_v10.py'])
  ok('doc contains '+needle,doc.includes(needle));
ok('doc does not claim V10 pass',!doc.includes('V10 已通过')&&doc.includes('V10 未闭合'));
// rerun self-test (our authored script, read-only)
try{
  const out=cp.execFileSync('python3',[path.join(E,'v10','rerun_v10.py'),'--self-test','--evidence-dir',E],{encoding:'utf8'});
  ok('rerun self-test exit0 + NO-GO',out.includes('V10 NOT CLOSED')&&out.includes('BLOCKED'));
}catch(e){ok('rerun self-test exit0 + NO-GO',false);}
// rerun clone-dir fail-closed on empty dir
try{
  cp.execFileSync('python3',[path.join(E,'v10','rerun_v10.py'),'--clone-dir',E],{encoding:'utf8'});
  ok('rerun clone-dir fail-closed',false);
}catch(e){ok('rerun clone-dir fail-closed',e.status===1&&String(e.stdout).includes('FAIL missing'));}
console.log('SUMMARY PASS='+pass+' FAIL='+fail+' SKIP=0');
process.exit(fail?1:0);
