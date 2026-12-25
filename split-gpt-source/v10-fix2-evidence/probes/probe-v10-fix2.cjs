'use strict';
// V10 fix2 slim probe. GPT four blockers:
// F10-IDENTITY-01: v10-fix1 own identity bound explicitly: remote
// refs/heads/v10-fix1-evidence fetched, tip asserted EXACTLY =
// v10-fix1 SHA, compared against parent (parent=HEAD^^=v10-fix1)
// in install context (NOT install fixed=HEAD^=v10-fix2) and fixed
// (fixed=HEAD^=v10-fix1) after checkout, HEAD^ exact asserted;
// real same-parent sibling bb7790d5302a732af900f3e4eedc635712c47089
// (branch v10-fix1-sibling-probe, parent=full-fix29) negatives +
// REFERENCES three-field exact.
// F10-PROBE-02: every generation (v10-fix1, full-fix29..full-fix17)
// fetch/tip-assign/tip-assert/install-compare exact order gate,
// generations in exact sequence, checkout compares in exact order,
// ancestor assign before its fetch group, per-caret exact SHA
// install+checkout, cat-file per level; delete/wrong-generation
// negatives per generation (reference: full-fix29 probe thickening).
// F10-SIBLING-03: historical fix28 sibling
// ca1d8a6cfba5f977813078b7619a10f802331fd4 workflow negatives
// (tip/parent/install-compare/checkout-compare mutations rejected)
// + REFERENCES fix28_sibling_negative three-field exact.
// F10-REPRO-04: true clean-clone rerun entry checks: fixed SHA,
// porcelain clean, input/dependency checks, runnable tests really
// executed (fixture clone), gaps FAIL/BLOCKED nonzero exit.
// evidence_blob is THIS package file split-gpt-source/
// v10-fix2-evidence/workflow-v10-fix2.yml. 834 retained.
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const E=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
let pass=0,fail=0;
const ok=(id,c)=>{if(c){pass++;console.log('PASS '+id);}else{fail++;console.log('FAIL '+id);}};
const wf=fs.readFileSync(path.join(E,'workflow-v10-fix2.yml'),'utf8');
const refs=JSON.parse(fs.readFileSync(path.join(E,'REFERENCES.json'),'utf8'));
const sum=JSON.parse(fs.readFileSync(path.join(E,'mapping834','834-mapping-summary.json'),'utf8'));
const doc=fs.readFileSync(path.join(E,'v10','V10-REPRODUCE.md'),'utf8');
const rerunSrc=fs.readFileSync(path.join(E,'v10','rerun_v10.py'),'utf8');
const V10F1='897092bfefd60af79a7c30278cc3055fc62b6776';
const SIB='bb7790d5302a732af900f3e4eedc635712c47089';
const CA='ca1d8a6cfba5f977813078b7619a10f802331fd4';
const GENS=[["v10fix1", "897092bfefd60af79a7c30278cc3055fc62b6776", "v10-fix1-evidence", "evidence_tip", "parent", "fixed"], ["fullfix29", "f63747581e6923d7c433d5223711ffd9bb418c5b", "v09-full-fix29-evidence", "evidence_tip29", "ancestor_fullfix29", "parent"], ["fullfix28", "9ddbd113358362a40890dc050406d330579db535", "v09-full-fix28-evidence", "evidence_tip28", "ancestor_fullfix28", "ancestor28_checkout"], ["fullfix27", "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955", "v09-full-fix27-evidence", "evidence_tip27", "ancestor_fullfix27", "ancestor27_checkout"], ["fullfix26", "704607e5f48b87964f21459ac37792e26df1764f", "v09-full-fix26-evidence", "evidence_tip26", "ancestor_fullfix26", "ancestor26_checkout"], ["fullfix25", "7a3b8d7431c5105ff62596ddabc83a1915df7cad", "v09-full-fix25-evidence", "evidence_tip25", "ancestor_fullfix25", "ancestor25_checkout"], ["fullfix24", "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92", "v09-full-fix24-evidence", "evidence_tip24", "ancestor_fullfix24", "ancestor24_checkout"], ["fullfix23", "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378", "v09-full-fix23-evidence", "evidence_tip23", "ancestor_fullfix23", "ancestor23_checkout"], ["fullfix22", "cc92c4c1d8389317e1a3540537b028ec59ce52ef", "v09-full-fix22-evidence", "evidence_tip22", "ancestor_fullfix22", "ancestor22_checkout"], ["fullfix21", "1a08604c76d016962485b0b746eade2745f84e2e", "v09-full-fix21-evidence", "evidence_tip21", "ancestor_fullfix21", "ancestor21_checkout"], ["fullfix20", "33b526c139c8734a08f31f6fa8eedf1885e66dd2", "v09-full-fix20-evidence", "evidence_tip20", "ancestor_fullfix20", "ancestor20_checkout"], ["fullfix19", "028d8aac2c2246f0994e198c871942b31ae65a0b", "v09-full-fix19-evidence", "evidence_tip19", "ancestor_fullfix19", "ancestor19_checkout"], ["fullfix18", "24c9dad723420c83d36379782aaff40db21283c6", "v09-full-fix18-evidence", "evidence_tip18", "ancestor_fullfix18", "ancestor18_checkout"], ["fullfix17", "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf", "v09-full-fix17-evidence", "evidence_tip17", "ancestor_fullfix17", "ancestor17_checkout"]];
const INSTALL=[["parent", 2, "897092bfefd60af79a7c30278cc3055fc62b6776"], ["ancestor_fullfix29", 3, "f63747581e6923d7c433d5223711ffd9bb418c5b"], ["ancestor_fullfix28", 4, "9ddbd113358362a40890dc050406d330579db535"], ["ancestor_fullfix27", 5, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], ["ancestor_fullfix26", 6, "704607e5f48b87964f21459ac37792e26df1764f"], ["ancestor_fullfix25", 7, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], ["ancestor_fullfix24", 8, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], ["ancestor_fullfix23", 9, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], ["ancestor_fullfix22", 10, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], ["ancestor_fullfix21", 11, "1a08604c76d016962485b0b746eade2745f84e2e"], ["ancestor_fullfix20", 12, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], ["ancestor_fullfix19", 13, "028d8aac2c2246f0994e198c871942b31ae65a0b"], ["ancestor_fullfix18", 14, "24c9dad723420c83d36379782aaff40db21283c6"], ["ancestor_fullfix17", 15, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], ["ancestor_fullfix16", 16, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], ["ancestor_fullfix15", 17, "0b75c08209b081d5df9e9502782518373389a5c0"], ["ancestor_fullfix14", 18, "4b229e1bdf99eda02516407222e8112e104c0761"], ["ancestor_fullfix13", 19, "ba6085767515af4c1cbe695560397a88cd220fe9"], ["ancestor_fullfix12", 20, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], ["ancestor_fullfix11", 21, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], ["ancestor_fullfix10", 22, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], ["ancestor_fullfix9", 23, "5892bb1010b29e9d4582cc15d04079e3b304904e"], ["ancestor_fullfix8", 24, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], ["ancestor_fullfix7", 25, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], ["ancestor_fullfix6", 26, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], ["ancestor_fullfix5", 27, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], ["ancestor_fullfix4", 28, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], ["ancestor_fullfix3", 29, "38750f7a173ef8a37d9862d7e49634be3de83caf"], ["ancestor_fullfix2", 30, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], ["ancestor_fullfix1", 31, "e05aa94df7981d0268c32c9e385494de77f0c583"], ["ancestor_s06fix4", 32, "1c225a473fc590cc1f150503fa8092910e20044f"], ["ancestor_s06fix3", 33, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], ["ancestor_s06fix2", 34, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], ["ancestor_s06fix1", 35, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], ["ancestor_fix15", 36, "3e271d76443d16a3f67d992bb1f29e77ac173530"], ["ancestor_fix14", 37, "55233f519b7eed22ce803e076ecafac9f3091214"], ["ancestor_fix13", 38, "c42851712230e36cc4036dd576d684598f6f7fa1"], ["ancestor_fix12", 39, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], ["ancestor_fix11", 40, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], ["ancestor_fix10", 41, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], ["ancestor_fix9", 42, "fab3c50fac3c90179190c9199dbd872660ec8b19"], ["ancestor_fix8", 43, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], ["ancestor_fix7", 44, "da3a2e74149a0685c53dde3d9712d77819843ef4"], ["ancestor_fix6", 45, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], ["ancestor_fix5", 46, "c87429c860a3f673359c8b4793de4e4c612437ce"], ["ancestor_fix4", 47, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], ["ancestor_fix3", 48, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], ["ancestor_fix2", 49, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], ["ancestor_fix1", 50, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CHECKOUT=[[1, "897092bfefd60af79a7c30278cc3055fc62b6776"], [2, "f63747581e6923d7c433d5223711ffd9bb418c5b"], [3, "9ddbd113358362a40890dc050406d330579db535"], [4, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], [5, "704607e5f48b87964f21459ac37792e26df1764f"], [6, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], [7, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], [8, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], [9, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], [10, "1a08604c76d016962485b0b746eade2745f84e2e"], [11, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], [12, "028d8aac2c2246f0994e198c871942b31ae65a0b"], [13, "24c9dad723420c83d36379782aaff40db21283c6"], [14, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], [15, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], [16, "0b75c08209b081d5df9e9502782518373389a5c0"], [17, "4b229e1bdf99eda02516407222e8112e104c0761"], [18, "ba6085767515af4c1cbe695560397a88cd220fe9"], [19, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], [20, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], [21, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], [22, "5892bb1010b29e9d4582cc15d04079e3b304904e"], [23, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], [24, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], [25, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], [26, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], [27, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], [28, "38750f7a173ef8a37d9862d7e49634be3de83caf"], [29, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], [30, "e05aa94df7981d0268c32c9e385494de77f0c583"], [31, "1c225a473fc590cc1f150503fa8092910e20044f"], [32, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], [33, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], [34, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], [35, "3e271d76443d16a3f67d992bb1f29e77ac173530"], [36, "55233f519b7eed22ce803e076ecafac9f3091214"], [37, "c42851712230e36cc4036dd576d684598f6f7fa1"], [38, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], [39, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], [40, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], [41, "fab3c50fac3c90179190c9199dbd872660ec8b19"], [42, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], [43, "da3a2e74149a0685c53dde3d9712d77819843ef4"], [44, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], [45, "c87429c860a3f673359c8b4793de4e4c612437ce"], [46, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], [47, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], [48, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], [49, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CATFILE=[[1, "v10-fix2-evidence"], [2, "v10-fix1-evidence"], [3, "v09-full-fix29-evidence"], [4, "v09-full-fix28-evidence"], [5, "v09-full-fix27-evidence"], [6, "v09-full-fix26-evidence"], [7, "v09-full-fix25-evidence"], [8, "v09-full-fix24-evidence"], [9, "v09-full-fix23-evidence"], [10, "v09-full-fix22-evidence"], [11, "v09-full-fix21-evidence"], [12, "v09-full-fix20-evidence"], [13, "v09-full-fix19-evidence"], [14, "v09-full-fix18-evidence"], [15, "v09-full-fix17-evidence"], [16, "v09-full-fix16-evidence"], [17, "v09-full-fix15-evidence"], [18, "v09-full-fix14-evidence"], [19, "v09-full-fix13-evidence"], [20, "v09-full-fix12-evidence"], [21, "v09-full-fix11-evidence"], [22, "v09-full-fix10-evidence"], [23, "v09-full-fix9-evidence"], [24, "v09-full-fix8-evidence"], [25, "v09-full-fix7-evidence"], [26, "v09-full-fix6-evidence"], [27, "v09-full-fix5-evidence"], [28, "v09-full-fix4-evidence"], [29, "v09-full-fix3-evidence"], [30, "v09-full-fix2-evidence"], [31, "v09-full-fix1-evidence"]];

function wfOk(w){
  const idx=(s,from)=>w.indexOf(s,from||0);
  const need=['fetch-depth: 51','ubuntu-24.04','windows-2022',
    'name: v10-fix2-independent-rerun',
    "branches: ['audit/v10-fix2-rerun']",
    'test "$changed" = ".github/workflows/v10-fix2.yml"',
    'installed_blob="$(git rev-parse "HEAD:.github/workflows/v10-fix2.yml")"',
    'evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v10-fix2-evidence/workflow-v10-fix2.yml")"',
    'test "$installed_blob" = "$evidence_blob"',
    'git checkout --detach "$fixed"',
    '# refs/heads/v10-fix1-evidence; its tip is asserted EXACTLY =',
    '# '+SIB+' (branch v10-fix1-sibling-probe,',
    '# Historical fix28 sibling '+CA];
  for(const n of need) if(!w.includes(n)) return false;
  if(w.includes('fetch-depth: 50')) return false;
  const co=idx('git checkout --detach "$fixed"');
  if(co<0) return false;
  // comments before first fetch
  const firstFetch=idx('git fetch --no-tags origin "+refs/heads/v10-fix1-evidence');
  if(!(idx('# refs/heads/v10-fix1-evidence')>=0&&idx('# refs/heads/v10-fix1-evidence')<firstFetch)) return false;
  if(!(idx('# '+SIB)>=0&&idx('# '+SIB)<firstFetch)) return false;
  // install fixed/parent assigns before first fetch
  if(!(idx('fixed="$(git rev-parse HEAD^)"')>=0&&idx('fixed="$(git rev-parse HEAD^)"')<firstFetch)) return false;
  if(!(idx('parent="$(git rev-parse HEAD^^)"')>=0&&idx('parent="$(git rev-parse HEAD^^)"')<firstFetch)) return false;
  // F10-PROBE-02: per-generation exact order, generations in sequence
  let prevInstallCompare=-1;
  for(let g=0;g<GENS.length;g++){
    const [label,sha,ev,tip,install,checkout]=GENS[g];
    const fetch='git fetch --no-tags origin "+refs/heads/'+ev+':refs/remotes/origin/'+ev+'"';
    const tipAssign=tip+'="$(git rev-parse refs/remotes/origin/'+ev+')"';
    const tipTest='test "$'+tip+'" = "'+sha+'"';
    const installCompare='test "$'+install+'" = "$'+tip+'"';
    const iF=idx(fetch),iA=idx(tipAssign),iT=idx(tipTest),iC=idx(installCompare);
    if([iF,iA,iT,iC].some(i=>i<0)) return false;
    if(!(prevInstallCompare<iF&&iF<iA&&iA<iT&&iT<iC&&iC<co)) return false;
    // ancestor/install var assigned before its fetch group
    const assign=install+'="$(git rev-parse HEAD';
    const iAssign=idx(assign);
    if(iAssign<0||!(iAssign<iF)) return false;
    prevInstallCompare=iC;
  }
  // blob order before checkout, after last generation group
  const iIB=idx('installed_blob="$(git rev-parse "HEAD:.github/workflows/v10-fix2.yml")"');
  const iEB=idx('evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v10-fix2-evidence/workflow-v10-fix2.yml")"');
  const iBE=idx('test "$installed_blob" = "$evidence_blob"');
  if(!(prevInstallCompare<iIB&&iIB<iEB&&iEB<iBE&&iBE<co)) return false;
  // install per-caret exact assign+assert
  for(const [v,caret,sha] of INSTALL){
    if(!w.includes(v+'="$(git rev-parse HEAD'+'^'.repeat(caret)+')"')) return false;
    const t='test "$'+v+'" = "'+sha+'"';
    const i=idx(t);
    if(i<0||!(i<co)) return false;
  }
  // cat-file per level before checkout
  for(const [caret,ev] of CATFILE){
    const s='git cat-file -e "HEAD'+'^'.repeat(caret)+':split-gpt-source/'+ev+'/REPORT.md"';
    const i=idx(s);
    if(i<0||!(i<co)) return false;
  }
  if(!w.includes('! git cat-file -e "HEAD^^:split-gpt-source/v10-fix2-evidence/REPORT.md"')) return false;
  // five post-checkout steps exact order
  const steps=['test "$(git rev-parse HEAD)" = "$fixed"',
    'fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+V10F1+'"',
    'test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+V10F1+'"'];
  let pos=co;
  for(const st of steps){const p=w.indexOf(st,pos);if(p<0)return false;pos=p+st.length;}
  // checkout generation compares exact order after five steps
  for(let g=1;g<GENS.length;g++){
    const [label,sha,ev,tip,install,checkout]=GENS[g];
    const caret=g+1;
    const assign=checkout+'="$(git rev-parse HEAD'+'^'.repeat(caret)+')"';
    const exact='test "$'+checkout+'" = "'+sha+'"';
    const cmp='test "$'+checkout+'" = "$'+tip+'"';
    const headExact='test "$(git rev-parse HEAD'+'^'.repeat(caret)+')" = "'+sha+'"';
    for(const s of [assign,exact,cmp,headExact]){
      const p=w.indexOf(s,pos); if(p<0) return false; pos=p+s.length;
    }
  }
  // checkout per-caret exact for remaining levels
  for(const [caret,sha] of CHECKOUT.slice(14)){
    const s='test "$(git rev-parse HEAD'+'^'.repeat(caret)+')" = "'+sha+'"';
    const p=w.indexOf(s,pos); if(p<0) return false; pos=p+s.length;
  }
  return true;
}
ok('workflow positive',wfOk(wf));
function neg(name,mut){ok('neg '+name,mut!==wf&&!wfOk(mut));}
function delLine(s,needle){
  const i=s.indexOf(needle); if(i<0) return s;
  const ls=s.lastIndexOf('\n',i)+1; let le=s.indexOf('\n',i);
  if(le<0) le=s.length; return s.slice(0,ls)+s.slice(le+1);
}
// per-generation delete / wrong-generation negatives (F10-PROBE-02)
for(let g=0;g<GENS.length;g++){
  const [label,sha,ev,tip,install,checkout]=GENS[g];
  const next=GENS[(g+1)%GENS.length];
  neg(label+' delete fetch',delLine(wf,'git fetch --no-tags origin "+refs/heads/'+ev));
  neg(label+' delete tip assign',delLine(wf,tip+'="$(git rev-parse refs/remotes/origin/'+ev+')"'));
  neg(label+' delete tip assert',delLine(wf,'test "$'+tip+'" = "'+sha+'"'));
  neg(label+' delete install compare',delLine(wf,'test "$'+install+'" = "$'+tip+'"'));
  neg(label+' wrong-gen tip sha',wf.replace('test "$'+tip+'" = "'+sha+'"','test "$'+tip+'" = "'+next[1]+'"'));
  neg(label+' wrong-gen fetch branch',wf.replace('refs/heads/'+ev+':','refs/heads/'+next[2]+':'));
  neg(label+' wrong-gen install compare',wf.replace('test "$'+install+'" = "$'+tip+'"','test "$'+next[4]+'" = "$'+tip+'"'));
  if(g>=1){
    neg(label+' delete checkout compare',delLine(wf,'test "$'+checkout+'" = "$'+tip+'"'));
    neg(label+' wrong-gen checkout compare',wf.replace('test "$'+checkout+'" = "$'+tip+'"','test "$'+checkout+'" = "$'+next[3]+'"'));
  }
}
// generation order swap: move fix29 fetch group before v10fix1 group
{
  const lines=wf.split('\n');
  const grab=(needle)=>{const i=lines.findIndex(l=>l.includes(needle));return lines.splice(i,5);};
  // operate on copy: extract v10fix1 group (5 lines) and reinsert after fix29 group
  const l2=wf.split('\n');
  const i1=l2.findIndex(l=>l.includes('git fetch --no-tags origin "+refs/heads/v10-fix1-evidence'));
  const grp=l2.splice(i1,5);
  const i2=l2.findIndex(l=>l.includes('test "$ancestor_fullfix29" = "$evidence_tip29"'));
  l2.splice(i2+1,0,...grp);
  neg('generation order swap v10fix1/fix29',l2.join('\n'));
}
// identity / sibling negatives
neg('tip sibling bb7790',wf.replace('test "$evidence_tip" = "'+V10F1+'"','test "$evidence_tip" = "'+SIB+'"'));
neg('parent sibling bb7790',wf.replace('test "$parent" = "'+V10F1+'"','test "$parent" = "'+SIB+'"'));
neg('install fixed=tip wrong generation',wf.replace('test "$parent" = "$evidence_tip"','test "$fixed" = "$evidence_tip"'));
neg('delete fixed=tip checkout',delLine(wf,'test "$fixed" = "$evidence_tip"'));
neg('delete HEAD check',delLine(wf,'test "$(git rev-parse HEAD)" = "$fixed"'));
neg('delete checkout',delLine(wf,'git checkout --detach "$fixed"'));
// F10-SIBLING-03: ca1d8a6 workflow negatives
neg('ca tip identity',wf.replace('test "$evidence_tip" = "'+V10F1+'"','test "$evidence_tip" = "'+CA+'"'));
neg('ca parent identity',wf.replace('test "$parent" = "'+V10F1+'"','test "$parent" = "'+CA+'"'));
neg('ca fix28 tip identity',wf.replace('test "$evidence_tip28" = "9ddbd113358362a40890dc050406d330579db535"','test "$evidence_tip28" = "'+CA+'"'));
neg('ca ancestor_fullfix28 identity',wf.replace('test "$ancestor_fullfix28" = "9ddbd113358362a40890dc050406d330579db535"','test "$ancestor_fullfix28" = "'+CA+'"'));
neg('ca checkout ancestor28 identity',wf.replace('test "$ancestor28_checkout" = "9ddbd113358362a40890dc050406d330579db535"','test "$ancestor28_checkout" = "'+CA+'"'));
neg('ca sibling comment branch wrong',wf.replace('# Historical fix28 sibling '+CA,'# Historical fix28 sibling mutated'));
// blob / runner / depth
neg('wrong evidence_blob name',wf.replace('workflow-v10-fix2.yml")"','workflow-v10-fix1.yml")"'));
neg('wrong evidence_blob dir',wf.replace('HEAD^:split-gpt-source/v10-fix2-evidence/workflow-v10-fix2.yml','HEAD^:split-gpt-source/v10-fix1-evidence/workflow-v10-fix2.yml'));
neg('delete blob compare',delLine(wf,'test "$installed_blob" = "$evidence_blob"'));
neg('shallow fetch-depth 50',wf.replace('fetch-depth: 51','fetch-depth: 50'));
neg('single runner',wf.replace('windows-2022','ubuntu-24.04'));
neg('wrong changed path',wf.replace('test "$changed" = ".github/workflows/v10-fix2.yml"','test "$changed" = ".github/workflows/v10-fix1.yml"'));
// five-step adjacent swaps
{
  const steps=['test "$(git rev-parse HEAD)" = "$fixed"','fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+V10F1+'"','test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+V10F1+'"'];
  for(let i=0;i<4;i++){
    const co=wf.indexOf('git checkout --detach');
    const head=wf.slice(0,co),tail=wf.slice(co);
    const a=tail.indexOf(steps[i]),b=tail.indexOf(steps[i+1]);
    neg('five-step swap '+(i+1),head+tail.slice(0,a)+steps[i+1]+tail.slice(a+steps[i].length,b)+steps[i]+tail.slice(b+steps[i+1].length));
  }
}
// ancestor caret misalignment spot negatives
neg('ancestor caret off-by-one',wf.replace('ancestor_fullfix29="$(git rev-parse HEAD^^^)"','ancestor_fullfix29="$(git rev-parse HEAD^^)"'));
neg('checkout caret off-by-one',wf.replace('ancestor28_checkout="$(git rev-parse HEAD^^^)"','ancestor28_checkout="$(git rev-parse HEAD^^)"'));
neg('cat-file level off-by-one',wf.replace('HEAD^^:split-gpt-source/v10-fix1-evidence/REPORT.md','HEAD^:split-gpt-source/v10-fix1-evidence/REPORT.md'));
// REFERENCES three-field (incl. F10-SIBLING-03 fix28 sibling)
const SIBTABLE={
 sibling_negative:[SIB,'v10-fix1-sibling-probe','f63747581e6923d7c433d5223711ffd9bb418c5b'],
 fix28_sibling_negative:[CA,'v09-full-fix28-sibling-probe','6d998b9a0d2ab8b87cef7091cfa618f5dcba6955'],
 fix27_sibling_negative:['b9eaeab9e0a0dc62e6135a5b33a4bce44c8cbeb3','v09-full-fix27-sibling-probe','704607e5f48b87964f21459ac37792e26df1764f'],
 fix26_sibling_negative:['569f1763dc69cd5e4995629df1e1321e70aae6cd','v09-full-fix26-sibling-probe','7a3b8d7431c5105ff62596ddabc83a1915df7cad'],
 fix25_sibling_negative:['ec1540403fe1f6b27fecbdc4b8ad52388902eef6','v09-full-fix25-sibling-probe','39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92'],
 fix24_sibling_negative:['1e80485f66e3c676c26f1403babd051a0c9402c3','v09-full-fix24-sibling-probe','eb1dd7830e5ce3f0db748f9952f00ae3e25ca378'],
 old_sibling_negative:['eb8e36beb5452adb6d40f3f57ba45d965d197ed2','v09-s06-fix4-sibling-probe','39ae26a30f3d6bb087313a45eaf610cb8fe9fc23'],
};
function refsOk(r){
  if(r.parent!==V10F1||r.parent_branch!=='v10-fix1-evidence')return false;
  for(const k in SIBTABLE){const e=r[k];if(!e)return false;
    if(e.sha!==SIBTABLE[k][0]||e.branch!==SIBTABLE[k][1]||e.parent!==SIBTABLE[k][2])return false;}
  const v09=r.stages.find(s=>s.stage==='V09-full');
  if(!v09||v09.sha!=='f63747581e6923d7c433d5223711ffd9bb418c5b'||v09.audit_run_id!==51772054944)return false;
  const v10=r.stages.find(s=>s.stage==='V10-fix1');
  if(!v10||v10.sha!==V10F1||v10.audit_run_id!==null)return false;
  return true;
}
ok('references positive',refsOk(refs));
for(const k of Object.keys(SIBTABLE)){
  for(const field of ['sha','branch','parent']){
    const m=JSON.parse(JSON.stringify(refs));m[k][field]='mutated';
    ok('neg refs '+k+' '+field,!refsOk(m));
  }
  const m=JSON.parse(JSON.stringify(refs));delete m[k].branch;
  ok('neg refs '+k+' missing branch',!refsOk(m));
}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIB;ok('neg refs parent sibling',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=CA;ok('neg refs parent ca',!refsOk(m));}
// 834 retained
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
{const m=JSON.parse(JSON.stringify(sum));m.label_mismatches=[];ok('neg 834 mismatches erased',!sumOk(m));}
// V10 doc gaps honest + F10-REPRO-04 entry documented
for(const needle of ['NO-GO','split-deep/app','split-deep2/app','audit-fail-fix','build-gpt.cjs','package.json','acorn','playwright-core','BLOCKED','1.0.89','clean-clone','rerun_v10.py','--clone-url','--clone-dir','porcelain',V10F1,'bb7790d5','ca1d8a6c'])
  ok('doc contains '+needle,doc.includes(needle));
ok('doc does not claim V10 pass',!doc.includes('V10 已通过')&&doc.includes('V10 未闭合'));
// rerun source gates (F10-REPRO-04)
for(const needle of ['FIXED_SHA = "'+V10F1+'"','--clone-url','--clone-dir','--expected-sha','porcelain','"clone", "--no-local"','"checkout", "--detach"','run-probes.cjs','verify-hashes.py','verify-hashes.cjs','V10 NOT CLOSED'])
  ok('rerun src contains '+needle,rerunSrc.includes(needle));
function py(args){
  const r=cp.spawnSync('python3',[path.join(E,'v10','rerun_v10.py')].concat(args),{encoding:'utf8'});
  return {status:r.status,out:(r.stdout||'')+(r.stderr||'')};
}
{
  const r=py(['--self-test','--evidence-dir',E]);
  ok('rerun self-test exit0 + NO-GO',r.status===0&&r.out.includes('V10 NOT CLOSED')&&r.out.includes('BLOCKED'));
  const r2=py(['--clone-dir',E]);
  ok('rerun clone-dir non-git fail-closed',r2.status===1&&r2.out.includes('FAIL')&&r2.out.includes('V10 NOT CLOSED'));
  const r3=py(['--clone-url','https://example.invalid/x.git']);
  ok('rerun clone-url requires dest exit2',r3.status===2);
}
// fixture clean clone: fixed SHA + clean + runnable tests executed,
// gaps still nonzero; dirty and wrong-SHA rejected
{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'v10fix2-fixture-'));
  const clone=path.join(tmp,'clone');
  const evSub='split-gpt-source/v10-fix1-evidence';
  fs.mkdirSync(path.join(clone,evSub),{recursive:true});
  fs.writeFileSync(path.join(clone,evSub,'run-probes.cjs'),
    "console.log('SUMMARY PASS=1 FAIL=0 SKIP=0');\n");
  fs.writeFileSync(path.join(clone,evSub,'verify-hashes.py'),
    "print('checked=1 mismatch=0')\n");
  fs.writeFileSync(path.join(clone,evSub,'verify-hashes.cjs'),
    "console.log('checked=1 mismatch=0');\n");
  const g=(args)=>cp.spawnSync('git',['-C',clone].concat(args),{encoding:'utf8'});
  g(['init','-q']);g(['config','user.email','probe@example.invalid']);
  g(['config','user.name','probe']);g(['add','-A']);g(['commit','-qm','fixture']);
  const head=g(['rev-parse','HEAD']).stdout.trim();
  const clean=py(['--clone-dir',clone,'--expected-sha',head]);
  ok('fixture clean clone HEAD+porcelain pass',clean.out.includes('PASS HEAD exact fixed SHA')&&clean.out.includes('PASS clean working tree'));
  ok('fixture runnable tests executed',clean.out.includes('PASS executed evidence probe wrapper exit=0')&&clean.out.includes('PASS executed hashes verify python exit=0')&&clean.out.includes('PASS executed hashes verify node exit=0'));
  ok('fixture gaps nonzero exit',clean.status===1&&clean.out.includes('FAIL missing in clean clone split-deep/app')&&clean.out.includes('BLOCKED 834 BLOCKED 745'));
  const wrong=py(['--clone-dir',clone,'--expected-sha',V10F1]);
  ok('fixture wrong SHA rejected',wrong.status===1&&wrong.out.includes('!= fixed SHA'));
  fs.writeFileSync(path.join(clone,'dirty.txt'),'x');
  const dirty=py(['--clone-dir',clone,'--expected-sha',head]);
  ok('fixture dirty tree rejected',dirty.status===1&&dirty.out.includes('not clean'));
  fs.rmSync(tmp,{recursive:true,force:true});
}
console.log('SUMMARY PASS='+pass+' FAIL='+fail+' SKIP=0');
process.exit(fail?1:0);
