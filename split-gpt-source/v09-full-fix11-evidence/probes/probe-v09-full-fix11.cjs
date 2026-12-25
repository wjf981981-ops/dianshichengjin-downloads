'use strict';
// V09 full fix11 SLIM probe: fix10-slim base + fix10 own-SHA binding (20c26e88)
// + real same-parent sibling 2977c50b negative + GPT V09-FULL-F10-01:
// wfOk checks git checkout --detach "$fixed" and HEAD assertion lines; 834 complete ID set
// (R001-R025 + T001-T809) + summary cross-validation retained (GPT passed).
// Stage originals not copied (fat packages push-files HTTP 413).
const fs=require('fs'),path=require('path');
const E=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
let pass=0,fail=0,skip=0;
const ok=(id,c)=>{if(c){pass++;console.log('PASS '+id);}else{fail++;console.log('FAIL '+id);}};
const wf=fs.readFileSync(path.join(E,'workflow-full-fix11.yml'),'utf8');
const FIX10='20c26e88e985706b1be9d74fa10055ba54eb04e4';
const FIX9='5892bb1010b29e9d4582cc15d04079e3b304904e';
const FIX8='ebf744d2b8138c28d2f85d877b6d856d5b0dd83b';
const FIX7='5210fc26722f3405c37cdb48dd2b3e5ecb854ab9';
const FIX6='865fb4fee25a09e8c8d3b330bad4ed99c545d400';
const FIX5='7997d59bd2ad45d5ca2af9fb09d9910801130805';
const FIX4='3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39';
const FIX3='38750f7a173ef8a37d9862d7e49634be3de83caf';
const FIX2='cd98b835bff23ee8090b0a9b5054e3c969c779c0';
const FIX1='e05aa94df7981d0268c32c9e385494de77f0c583';
const S06F4='1c225a473fc590cc1f150503fa8092910e20044f';
const chain=[FIX9,FIX8,FIX7,FIX6,FIX5,FIX4,FIX3,FIX2,FIX1,S06F4,'39ae26a30f3d6bb087313a45eaf610cb8fe9fc23','31fb9937ee08948ee0e90f2bbb5129774ab90d6f','12ba2edfe57534d5a2fe2863eb8ee97437488b04','3e271d76443d16a3f67d992bb1f29e77ac173530','55233f519b7eed22ce803e076ecafac9f3091214','c42851712230e36cc4036dd576d684598f6f7fa1','2f1c5fa299700676fbc578c7ef0797ee6c066688','3cde49838e6db5c7dc0587a2b4390fc23d37ef83','bec1addf6de13cb5b000ab1f59eec55e3551df4e','fab3c50fac3c90179190c9199dbd872660ec8b19','a3f1995386898acfe7ff88d5bfaa25f48d491745','da3a2e74149a0685c53dde3d9712d77819843ef4','0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7','c87429c860a3f673359c8b4793de4e4c612437ce','e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf','e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab','6c0e5466457d561a21ff7a0ec05e1e44a8c2d658','064bd2b59e790aeb51719d3546888ec38d2bfc9f'];
function wfOk(w){
  if(!w.includes('parent="$(git rev-parse HEAD^^)"'))return false;
  if(!w.includes('test "$parent" = "'+FIX10+'"'))return false;
  if(!w.includes('fixed="$(git rev-parse HEAD^)"'))return false;
  if(!w.includes('test "$fixed" = "'+FIX10+'"'))return false;
  if(!w.includes('git checkout --detach "$fixed"'))return false;
  if(!w.includes('test "$(git rev-parse HEAD)" = "$fixed"'))return false;
  for(const s of chain)if(!w.includes('"'+s+'"'))return false;
  if(!w.includes('fetch-depth: 31'))return false;
  if(!w.includes('ubuntu-24.04')||!w.includes('windows-2022'))return false;
  if(!w.includes('fail-fast: false'))return false;
  return true;
}
ok('F01 workflow binds full-fix10 own SHA exact (install parent HEAD^^ + checkout fixed HEAD^)',wfOk(wf));
ok('F01-neg wrong SHA rejected',!wfOk(wf.split(FIX10).join('0000000000000000000000000000000000000000')));
for(let i=0;i<chain.length;i++)ok('F01-neg ancestor'+i+' impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(chain[i])));
ok('F01-neg delete parent assertion rejected',!wfOk(wf.split('test "$parent" = "'+FIX10+'"').join('true')));
ok('F01-neg delete fixed assertion rejected',!wfOk(wf.split('test "$fixed" = "'+FIX10+'"').join('true')));
ok('F01-neg single runner rejected',!wfOk(wf.replace('windows-2022','ubuntu-24.04')));
ok('F01-neg shallow fetch rejected',!wfOk(wf.replace('fetch-depth: 31','fetch-depth: 2')));
ok('F01-neg delete HEAD assertion rejected (V09-FULL-F10-01)',!wfOk(wf.split('test "$(git rev-parse HEAD)" = "$fixed"').join('true')));
ok('F01-neg delete checkout command rejected (V09-FULL-F10-01)',!wfOk(wf.split('git checkout --detach "$fixed"').join('true')));
// real same-parent sibling of full-fix10: branch v09-full-fix10-sibling-probe, parent=full-fix9
const SIBLING='2977c50b9c3d11b264f90441f362a17a6d4b4205';
ok('F01-neg real sibling of full-fix10 rejected',/^[0-9a-f]{40}$/.test(SIBLING)&&!wfOk(wf.split(FIX10).join(SIBLING)));
const SIBLING9='0d76674320afdd5fb02c97727a9c81bbfeabed31';
ok('F01-neg old full-fix9 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING9)));
const SIBLING8='6f6ce24fb0669f138def468e99dff6c5156bf06f';
ok('F01-neg old full-fix8 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING8)));
const SIBLING7='79c986faedc6f4aa8572dcd6c54140a06b813a05';
ok('F01-neg old full-fix7 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING7)));
const SIBLING6='da61ce203dbe907e57ea424766da2f7a19aa51ea';
ok('F01-neg old full-fix6 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING6)));
const SIBLING5='ba2b097060d8735a8e813f3036635341ad4b8b6a';
ok('F01-neg old full-fix5 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING5)));
const SIBLING4='93966de1c121e6426b99f45b7b2bf48a54b11784';
ok('F01-neg old full-fix4 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING4)));
const SIBLING3='c329d71902aad122184615c865bbda45883cd77f';
ok('F01-neg old full-fix3 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING3)));
const SIBLING2='c0f5f5f9204745d45374d2f550f41521da8764e9';
ok('F01-neg old full-fix2 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING2)));
const SIBLING1='f95be2fb74d4478a92db20bfb07846dfd0bbefd2';
ok('F01-neg old full-fix1 sibling impersonating full-fix10 rejected',!wfOk(wf.split(FIX10).join(SIBLING1)));
const OLDSIB='eb8e36beb5452adb6d40f3f57ba45d965d197ed2';
ok('F01-neg old S06fix4 sibling impersonating rejected',!wfOk(wf.split(S06F4).join(OLDSIB)));
// REFERENCES manifest exact values
const EXPECTED=[
 {stage:'U04',fix:'fix67',sha:'b59e00810ef498c689b4764f8aeb8b99cca0a31d',branch:'v09-u04-fix67-evidence',run:51593712131},
 {stage:'M03',fix:'fix15',sha:'3e271d76443d16a3f67d992bb1f29e77ac173530',branch:'v09-m03-fix15-evidence',run:51686634906},
 {stage:'S06',fix:'fix4',sha:S06F4,branch:'v09-s06-fix4-evidence',run:51702638894}];
function refsOk(r){
  try{
    if(r.parent!==FIX10)return false;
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
ok('F02b references old S06fix4 sibling pinned',!!refs.old_sibling_negative&&refs.old_sibling_negative.sha===OLDSIB);
ok('F02c references full-fix1 sibling pinned',!!refs.fix1_sibling_negative&&refs.fix1_sibling_negative.sha===SIBLING1);
ok('F02d references full-fix2 sibling pinned',!!refs.fix2_sibling_negative&&refs.fix2_sibling_negative.sha===SIBLING2);
ok('F02e references full-fix3 sibling pinned',!!refs.fix3_sibling_negative&&refs.fix3_sibling_negative.sha===SIBLING3);
ok('F02f references full-fix4 sibling pinned',!!refs.fix4_sibling_negative&&refs.fix4_sibling_negative.sha===SIBLING4);
ok('F02g references full-fix5 sibling pinned',!!refs.fix5_sibling_negative&&refs.fix5_sibling_negative.sha===SIBLING5);
ok('F02h references full-fix6 sibling pinned',!!refs.fix6_sibling_negative&&refs.fix6_sibling_negative.sha===SIBLING6);
ok('F02i references full-fix7 sibling pinned',!!refs.fix7_sibling_negative&&refs.fix7_sibling_negative.sha===SIBLING7);
ok('F02j references full-fix8 sibling pinned',!!refs.fix8_sibling_negative&&refs.fix8_sibling_negative.sha===SIBLING8);
ok('F02k references full-fix9 sibling pinned',!!refs.fix9_sibling_negative&&refs.fix9_sibling_negative.sha===SIBLING9);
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
ok('F10a 834 slim mapping present',fs.existsSync(path.join(E,'mapping834/834-mapping-slim.csv')));
ok('F10b 834 summary present',fs.existsSync(path.join(E,'mapping834/834-mapping-summary.json')));
// ---- 834 mapping real validation (parse, not string match) ----
function parseCsv(t){
  const rows=[];let row=[],cur='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=c;}
    else if(c==='"')q=true;
    else if(c===','){row.push(cur);cur='';}
    else if(c==='\n'){row.push(cur);cur='';if(row.length>1||row[0]!=='')rows.push(row);row=[];}
    else if(c!=='\r')cur+=c;}
  if(cur!==''||row.length){row.push(cur);rows.push(row);}
  const head=rows.shift();
  return rows.map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]||''])));
}
const MISMATCH=['T548','T583','T630','T680','T681','T735'];
const EXPECTED_IDS=new Set();
for(let i=1;i<=25;i++)EXPECTED_IDS.add('R'+String(i).padStart(3,'0'));
for(let i=1;i<=809;i++)EXPECTED_IDS.add('T'+String(i).padStart(3,'0'));
function counts834(rows){
  const hist={},strict={};
  for(const r of rows){
    hist[r.historical_mapped]=(hist[r.historical_mapped]||0)+1;
    const s=r.strict_verdict.startsWith('BLOCKED')?'BLOCKED':r.strict_verdict.replace(/_item$/,'');
    strict[s]=(strict[s]||0)+1;
  }
  return {hist,strict};
}
function validate834(rows){
  if(rows.length!==834)return false;
  const ids=new Set(rows.map(r=>r.id));
  if(ids.size!==834)return false;
  for(const id of EXPECTED_IDS)if(!ids.has(id))return false;
  for(const id of ids)if(!EXPECTED_IDS.has(id))return false;
  const {hist,strict}=counts834(rows);
  const eq=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
  if(!eq(hist,{PASS:749,FAIL:5,BLOCKED:75,UNTESTED:5}))return false;
  if(!eq(strict,{PASS:74,FAIL:14,EXPECTED_REJECTION:1,BLOCKED:745}))return false;
  const mm=rows.filter(r=>r.label_evidence_mismatch.trim()!=='').map(r=>r.id).sort();
  if(JSON.stringify(mm)!==JSON.stringify([...MISMATCH].sort()))return false;
  return true;
}
const rows=parseCsv(fs.readFileSync(path.join(E,'mapping834','834-mapping-slim.csv'),'utf8'));
ok('F11 834 total=834 unique ids',rows.length===834&&new Set(rows.map(r=>r.id)).size===834);
ok('F12 834 exact classification counts both calibers',validate834(rows));
const mm=rows.filter(r=>r.label_evidence_mismatch.trim()!=='').map(r=>r.id).sort();
ok('F13 834 six label mismatches exact set',JSON.stringify(mm)===JSON.stringify([...MISMATCH].sort()));
const sum=JSON.parse(fs.readFileSync(path.join(E,'mapping834','834-mapping-summary.json'),'utf8'));
function validateSummary(rows,s){
  try{
    if(s.total!==rows.length||s.unique_ids!==new Set(rows.map(r=>r.id)).size)return false;
    const mmx=rows.filter(r=>r.label_evidence_mismatch.trim()!=='').map(r=>r.id).sort();
    if(JSON.stringify([...s.mismatch_ids].sort())!==JSON.stringify(mmx))return false;
    const {hist,strict}=counts834(rows);
    const eq=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
    if(!eq(s.historical,hist))return false;
    if(!eq(s.strict,strict))return false;
    return true;
  }catch(_){return false;}
}
ok('F14 834 summary json agrees (total/unique/mismatch)',sum.total===834&&sum.unique_ids===834&&JSON.stringify([...sum.mismatch_ids].sort())===JSON.stringify(mm));
ok('F14b 834 summary historical+strict cross-validated vs CSV',validateSummary(rows,sum));
ok('F14c 834 complete ID set R001-R025+T001-T809',rows.every(r=>EXPECTED_IDS.has(r.id))&&EXPECTED_IDS.size===834);
const clone=()=>rows.map(r=>({...r}));
let m=clone();m.pop();ok('F15-neg dropped row rejected',!validate834(m));
m=clone();m[1].id=m[0].id;ok('F16-neg duplicate id rejected',!validate834(m));
m=clone();m[m.findIndex(r=>r.strict_verdict==='PASS_item')].strict_verdict='BLOCKED_no_executable_probe';
ok('F17-neg strict reclassify rejected',!validate834(m));
m=clone();m[m.findIndex(r=>r.historical_mapped==='PASS')].historical_mapped='FAIL';
ok('F18-neg historical reclassify rejected',!validate834(m));
m=clone();m.find(r=>r.id==='T583').label_evidence_mismatch='';
ok('F19-neg cleared mismatch flag rejected',!validate834(m));
m=clone();m[0].label_evidence_mismatch='fake';
ok('F20-neg added mismatch flag rejected',!validate834(m));
m=clone();m[m.findIndex(r=>r.id==='T100')].id='X999';
ok('F21-neg pseudo ID replacing real ID rejected',!validate834(m));
m=clone();m[m.findIndex(r=>r.id==='R001')].id='R026';
ok('F22-neg out-of-range R id rejected',!validate834(m));
const sumMut=JSON.parse(JSON.stringify(sum));sumMut.historical.PASS=748;
ok('F23-neg summary historical count mutated rejected',!validateSummary(rows,sumMut));
const sumMut2=JSON.parse(JSON.stringify(sum));sumMut2.strict.BLOCKED=744;
ok('F24-neg summary strict count mutated rejected',!validateSummary(rows,sumMut2));
const sumMut3=JSON.parse(JSON.stringify(sum));sumMut3.historical.UNTESTED=6;
ok('F25-neg summary historical untested mutated rejected',!validateSummary(rows,sumMut3));
const sumMut4=JSON.parse(JSON.stringify(sum));sumMut4.strict.EXPECTED_REJECTION=2;
ok('F26-neg summary strict expected_rejection mutated rejected',!validateSummary(rows,sumMut4));
console.log(`SUMMARY PASS=${pass} FAIL=${fail} SKIP=${skip}`);
process.exit(fail?1:0);
