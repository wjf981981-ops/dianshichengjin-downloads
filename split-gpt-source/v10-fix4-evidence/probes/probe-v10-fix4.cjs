'use strict';
// V10 fix4 slim probe. GPT blocker F10-FIX3-IDENTITY-01:
// v10-fix3 own SHA 4b884cc1fa3623dfaf38d286257bfc79f7d7cf52 bound --
// remote refs/heads/v10-fix3-evidence fetched, tip asserted
// EXACTLY = v10-fix3 SHA, compared against parent
// (parent=HEAD^^=v10-fix3) install and fixed (fixed=HEAD^)
// after checkout, five steps exact order, fetch-depth 53,
// sixteen generations (v10-fix3, v10-fix2, v10-fix1,
// full-fix29..full-fix17) fetch/tip/compare exact order,
// per-caret exact SHA install+checkout, cat-file per level;
// probe locks order + delete/wrong-gen/flip mutations, and
// install fixed=tip (wrong generation) is rejected.
// Real sibling actual-rejection path retained, extended:
// de6f1f956656edc3794c7131b1dd964097ccdeeb (sibling of v10-fix3, parent=v10-fix2),
// 29dfbc43 (sibling of v10-fix2), bb7790d5 (sibling of
// v10-fix1), ca1d8a6c (sibling of full-fix28): sibling branch
// fetched, tip/parent asserted EXACTLY, parent compared to
// real ancestor/tip, replacement identity actually rejected
// (tip != real identity, tip != evidence tip); probe locks
// exact command order and delete/wrong-SHA/wrong-branch/
// wrong-parent/flipped-rejection mutations; REFERENCES
// three-field exact for all.
// evidence_blob is THIS package file split-gpt-source/
// v10-fix4-evidence/workflow-v10-fix4.yml. 834 retained.
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const E=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
let pass=0,fail=0;
const ok=(id,c)=>{if(c){pass++;console.log('PASS '+id);}else{fail++;console.log('FAIL '+id);}};
const wf=fs.readFileSync(path.join(E,'workflow-v10-fix4.yml'),'utf8');
const refs=JSON.parse(fs.readFileSync(path.join(E,'REFERENCES.json'),'utf8'));
const sum=JSON.parse(fs.readFileSync(path.join(E,'mapping834','834-mapping-summary.json'),'utf8'));
const doc=fs.readFileSync(path.join(E,'v10','V10-REPRODUCE.md'),'utf8');
const rerunSrc=fs.readFileSync(path.join(E,'v10','rerun_v10.py'),'utf8');
const V10F3='4b884cc1fa3623dfaf38d286257bfc79f7d7cf52';
const V10F2='ce846c8a78912254745455f4c21357db6b67beca';
const V10F1='897092bfefd60af79a7c30278cc3055fc62b6776';
const BB='bb7790d5302a732af900f3e4eedc635712c47089';
const CA='ca1d8a6cfba5f977813078b7619a10f802331fd4';
const DE='de6f1f956656edc3794c7131b1dd964097ccdeeb';
const S29='29dfbc43d2565df206151c511de61e76ad547347';
const GENS=[["v10fix3", "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52", "v10-fix3-evidence", "evidence_tip", "parent", "fixed"], ["v10fix2", "ce846c8a78912254745455f4c21357db6b67beca", "v10-fix2-evidence", "evidence_tip_v10fix2", "ancestor_v10fix2", "parent"], ["v10fix1", "897092bfefd60af79a7c30278cc3055fc62b6776", "v10-fix1-evidence", "evidence_tip_v10fix1", "ancestor_v10fix1", "ancestor_v10fix1_checkout"], ["fullfix29", "f63747581e6923d7c433d5223711ffd9bb418c5b", "v09-full-fix29-evidence", "evidence_tip29", "ancestor_fullfix29", "ancestor29_checkout"], ["fullfix28", "9ddbd113358362a40890dc050406d330579db535", "v09-full-fix28-evidence", "evidence_tip28", "ancestor_fullfix28", "ancestor28_checkout"], ["fullfix27", "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955", "v09-full-fix27-evidence", "evidence_tip27", "ancestor_fullfix27", "ancestor27_checkout"], ["fullfix26", "704607e5f48b87964f21459ac37792e26df1764f", "v09-full-fix26-evidence", "evidence_tip26", "ancestor_fullfix26", "ancestor26_checkout"], ["fullfix25", "7a3b8d7431c5105ff62596ddabc83a1915df7cad", "v09-full-fix25-evidence", "evidence_tip25", "ancestor_fullfix25", "ancestor25_checkout"], ["fullfix24", "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92", "v09-full-fix24-evidence", "evidence_tip24", "ancestor_fullfix24", "ancestor24_checkout"], ["fullfix23", "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378", "v09-full-fix23-evidence", "evidence_tip23", "ancestor_fullfix23", "ancestor23_checkout"], ["fullfix22", "cc92c4c1d8389317e1a3540537b028ec59ce52ef", "v09-full-fix22-evidence", "evidence_tip22", "ancestor_fullfix22", "ancestor22_checkout"], ["fullfix21", "1a08604c76d016962485b0b746eade2745f84e2e", "v09-full-fix21-evidence", "evidence_tip21", "ancestor_fullfix21", "ancestor21_checkout"], ["fullfix20", "33b526c139c8734a08f31f6fa8eedf1885e66dd2", "v09-full-fix20-evidence", "evidence_tip20", "ancestor_fullfix20", "ancestor20_checkout"], ["fullfix19", "028d8aac2c2246f0994e198c871942b31ae65a0b", "v09-full-fix19-evidence", "evidence_tip19", "ancestor_fullfix19", "ancestor19_checkout"], ["fullfix18", "24c9dad723420c83d36379782aaff40db21283c6", "v09-full-fix18-evidence", "evidence_tip18", "ancestor_fullfix18", "ancestor18_checkout"], ["fullfix17", "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf", "v09-full-fix17-evidence", "evidence_tip17", "ancestor_fullfix17", "ancestor17_checkout"]];
const INSTALL=[["parent", 2, "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52"], ["ancestor_v10fix2", 3, "ce846c8a78912254745455f4c21357db6b67beca"], ["ancestor_v10fix1", 4, "897092bfefd60af79a7c30278cc3055fc62b6776"], ["ancestor_fullfix29", 5, "f63747581e6923d7c433d5223711ffd9bb418c5b"], ["ancestor_fullfix28", 6, "9ddbd113358362a40890dc050406d330579db535"], ["ancestor_fullfix27", 7, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], ["ancestor_fullfix26", 8, "704607e5f48b87964f21459ac37792e26df1764f"], ["ancestor_fullfix25", 9, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], ["ancestor_fullfix24", 10, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], ["ancestor_fullfix23", 11, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], ["ancestor_fullfix22", 12, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], ["ancestor_fullfix21", 13, "1a08604c76d016962485b0b746eade2745f84e2e"], ["ancestor_fullfix20", 14, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], ["ancestor_fullfix19", 15, "028d8aac2c2246f0994e198c871942b31ae65a0b"], ["ancestor_fullfix18", 16, "24c9dad723420c83d36379782aaff40db21283c6"], ["ancestor_fullfix17", 17, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], ["ancestor_fullfix16", 18, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], ["ancestor_fullfix15", 19, "0b75c08209b081d5df9e9502782518373389a5c0"], ["ancestor_fullfix14", 20, "4b229e1bdf99eda02516407222e8112e104c0761"], ["ancestor_fullfix13", 21, "ba6085767515af4c1cbe695560397a88cd220fe9"], ["ancestor_fullfix12", 22, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], ["ancestor_fullfix11", 23, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], ["ancestor_fullfix10", 24, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], ["ancestor_fullfix9", 25, "5892bb1010b29e9d4582cc15d04079e3b304904e"], ["ancestor_fullfix8", 26, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], ["ancestor_fullfix7", 27, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], ["ancestor_fullfix6", 28, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], ["ancestor_fullfix5", 29, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], ["ancestor_fullfix4", 30, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], ["ancestor_fullfix3", 31, "38750f7a173ef8a37d9862d7e49634be3de83caf"], ["ancestor_fullfix2", 32, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], ["ancestor_fullfix1", 33, "e05aa94df7981d0268c32c9e385494de77f0c583"], ["ancestor_s06fix4", 34, "1c225a473fc590cc1f150503fa8092910e20044f"], ["ancestor_s06fix3", 35, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], ["ancestor_s06fix2", 36, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], ["ancestor_s06fix1", 37, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], ["ancestor_fix15", 38, "3e271d76443d16a3f67d992bb1f29e77ac173530"], ["ancestor_fix14", 39, "55233f519b7eed22ce803e076ecafac9f3091214"], ["ancestor_fix13", 40, "c42851712230e36cc4036dd576d684598f6f7fa1"], ["ancestor_fix12", 41, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], ["ancestor_fix11", 42, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], ["ancestor_fix10", 43, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], ["ancestor_fix9", 44, "fab3c50fac3c90179190c9199dbd872660ec8b19"], ["ancestor_fix8", 45, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], ["ancestor_fix7", 46, "da3a2e74149a0685c53dde3d9712d77819843ef4"], ["ancestor_fix6", 47, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], ["ancestor_fix5", 48, "c87429c860a3f673359c8b4793de4e4c612437ce"], ["ancestor_fix4", 49, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], ["ancestor_fix3", 50, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], ["ancestor_fix2", 51, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], ["ancestor_fix1", 52, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CHECKOUT=[[1, "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52"], [2, "ce846c8a78912254745455f4c21357db6b67beca"], [3, "897092bfefd60af79a7c30278cc3055fc62b6776"], [4, "f63747581e6923d7c433d5223711ffd9bb418c5b"], [5, "9ddbd113358362a40890dc050406d330579db535"], [6, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], [7, "704607e5f48b87964f21459ac37792e26df1764f"], [8, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], [9, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], [10, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], [11, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], [12, "1a08604c76d016962485b0b746eade2745f84e2e"], [13, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], [14, "028d8aac2c2246f0994e198c871942b31ae65a0b"], [15, "24c9dad723420c83d36379782aaff40db21283c6"], [16, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], [17, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], [18, "0b75c08209b081d5df9e9502782518373389a5c0"], [19, "4b229e1bdf99eda02516407222e8112e104c0761"], [20, "ba6085767515af4c1cbe695560397a88cd220fe9"], [21, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], [22, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], [23, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], [24, "5892bb1010b29e9d4582cc15d04079e3b304904e"], [25, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], [26, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], [27, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], [28, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], [29, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], [30, "38750f7a173ef8a37d9862d7e49634be3de83caf"], [31, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], [32, "e05aa94df7981d0268c32c9e385494de77f0c583"], [33, "1c225a473fc590cc1f150503fa8092910e20044f"], [34, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], [35, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], [36, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], [37, "3e271d76443d16a3f67d992bb1f29e77ac173530"], [38, "55233f519b7eed22ce803e076ecafac9f3091214"], [39, "c42851712230e36cc4036dd576d684598f6f7fa1"], [40, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], [41, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], [42, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], [43, "fab3c50fac3c90179190c9199dbd872660ec8b19"], [44, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], [45, "da3a2e74149a0685c53dde3d9712d77819843ef4"], [46, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], [47, "c87429c860a3f673359c8b4793de4e4c612437ce"], [48, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], [49, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], [50, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], [51, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CATFILE=[[1, "v10-fix4-evidence"], [2, "v10-fix3-evidence"], [3, "v10-fix2-evidence"], [4, "v10-fix1-evidence"], [5, "v09-full-fix29-evidence"], [6, "v09-full-fix28-evidence"], [7, "v09-full-fix27-evidence"], [8, "v09-full-fix26-evidence"], [9, "v09-full-fix25-evidence"], [10, "v09-full-fix24-evidence"], [11, "v09-full-fix23-evidence"], [12, "v09-full-fix22-evidence"], [13, "v09-full-fix21-evidence"], [14, "v09-full-fix20-evidence"], [15, "v09-full-fix19-evidence"], [16, "v09-full-fix18-evidence"], [17, "v09-full-fix17-evidence"], [18, "v09-full-fix16-evidence"], [19, "v09-full-fix15-evidence"], [20, "v09-full-fix14-evidence"], [21, "v09-full-fix13-evidence"], [22, "v09-full-fix12-evidence"], [23, "v09-full-fix11-evidence"], [24, "v09-full-fix10-evidence"], [25, "v09-full-fix9-evidence"], [26, "v09-full-fix8-evidence"], [27, "v09-full-fix7-evidence"], [28, "v09-full-fix6-evidence"], [29, "v09-full-fix5-evidence"], [30, "v09-full-fix4-evidence"], [31, "v09-full-fix3-evidence"], [32, "v09-full-fix2-evidence"], [33, "v09-full-fix1-evidence"]];
const SIBWF=[["bb7790d5", "sibling_v10fix1", "v10-fix1-sibling-probe", "bb7790d5302a732af900f3e4eedc635712c47089", "f63747581e6923d7c433d5223711ffd9bb418c5b", "ancestor_fullfix29", "evidence_tip29", "ancestor_v10fix1", "evidence_tip_v10fix1"], ["ca1d8a6c", "sibling_fullfix28", "v09-full-fix28-sibling-probe", "ca1d8a6cfba5f977813078b7619a10f802331fd4", "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955", "ancestor_fullfix27", "evidence_tip27", "ancestor_fullfix28", "evidence_tip28"], ["29dfbc43", "sibling_v10fix2", "v10-fix2-sibling-probe", "29dfbc43d2565df206151c511de61e76ad547347", "897092bfefd60af79a7c30278cc3055fc62b6776", "ancestor_v10fix1", "evidence_tip_v10fix1", "ancestor_v10fix2", "evidence_tip_v10fix2"], ["de6f1f95", "sibling_v10fix3", "v10-fix3-sibling-probe", "de6f1f956656edc3794c7131b1dd964097ccdeeb", "ce846c8a78912254745455f4c21357db6b67beca", "ancestor_v10fix2", "evidence_tip_v10fix2", "parent", "evidence_tip"]];
function sibLines(s){
  const [label,p,br,sha,psha,pvar,ptip,r1,r2]=s;
  return [
   'git fetch --no-tags origin "+refs/heads/'+br+':refs/remotes/origin/'+br+'"',
   p+'_tip="$(git rev-parse refs/remotes/origin/'+br+')"',
   'echo "'+p+'_tip=$'+p+'_tip"',
   'test "$'+p+'_tip" = "'+sha+'"',
   p+'_parent="$(git rev-parse "$'+p+'_tip^")"',
   'echo "'+p+'_parent=$'+p+'_parent"',
   'test "$'+p+'_parent" = "'+psha+'"',
   'test "$'+p+'_parent" = "$'+pvar+'"',
   'test "$'+p+'_parent" = "$'+ptip+'"',
   'test "$'+p+'_tip" != "$'+r1+'"',
   'test "$'+p+'_tip" != "$'+r2+'"'];
}
function wfOk(w){
  const idx=(s,from)=>w.indexOf(s,from||0);
  const need=['fetch-depth: 53','ubuntu-24.04','windows-2022',
    'name: v10-fix4-independent-rerun',
    "branches: ['audit/v10-fix4-rerun']",
    'test "$changed" = ".github/workflows/v10-fix4.yml"',
    'installed_blob="$(git rev-parse "HEAD:.github/workflows/v10-fix4.yml")"',
    'evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v10-fix4-evidence/workflow-v10-fix4.yml")"',
    'test "$installed_blob" = "$evidence_blob"',
    'git checkout --detach "$fixed"',
    '# refs/heads/v10-fix3-evidence; its tip is asserted EXACTLY =',
    '# '+BB+' (branch v10-fix1-sibling-probe,',
    '# Historical fix28 sibling '+CA,
    '# '+S29+' (branch v10-fix2-sibling-probe,',
    '# '+DE+' (branch v10-fix3-sibling-probe,'];
  for(const n of need) if(!w.includes(n)) return false;
  if(w.includes('fetch-depth: 52')) return false;
  const co=idx('git checkout --detach "$fixed"');
  if(co<0) return false;
  const firstFetch=idx('git fetch --no-tags origin "+refs/heads/v10-fix3-evidence');
  if(!(idx('# refs/heads/v10-fix3-evidence')>=0&&idx('# refs/heads/v10-fix3-evidence')<firstFetch)) return false;
  if(!(idx('# '+BB)>=0&&idx('# '+BB)<firstFetch)) return false;
  if(!(idx('# Historical fix28 sibling '+CA)>=0&&idx('# Historical fix28 sibling '+CA)<firstFetch)) return false;
  if(!(idx('# '+S29)>=0&&idx('# '+S29)<firstFetch)) return false;
  if(!(idx('# '+DE)>=0&&idx('# '+DE)<firstFetch)) return false;
  if(!(idx('fixed="$(git rev-parse HEAD^)"')>=0&&idx('fixed="$(git rev-parse HEAD^)"')<firstFetch)) return false;
  if(!(idx('parent="$(git rev-parse HEAD^^)"')>=0&&idx('parent="$(git rev-parse HEAD^^)"')<firstFetch)) return false;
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
    const assign=install+'="$(git rev-parse HEAD';
    const iAssign=idx(assign);
    if(iAssign<0||!(iAssign<iF)) return false;
    prevInstallCompare=iC;
  }
  // sibling actual-rejection blocks: exact command order, after
  // generation groups, before blob, all before checkout
  let spos=prevInstallCompare;
  for(const s of SIBWF){
    for(const line of sibLines(s)){
      const p=w.indexOf(line,spos);
      if(p<0||!(p<co)) return false;
      spos=p+line.length;
    }
  }
  const iIB=idx('installed_blob="$(git rev-parse "HEAD:.github/workflows/v10-fix4.yml")"');
  const iEB=idx('evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v10-fix4-evidence/workflow-v10-fix4.yml")"');
  const iBE=idx('test "$installed_blob" = "$evidence_blob"');
  if(!(spos<iIB&&iIB<iEB&&iEB<iBE&&iBE<co)) return false;
  for(const [v,caret,sha] of INSTALL){
    if(!w.includes(v+'="$(git rev-parse HEAD'+'^'.repeat(caret)+')"')) return false;
    const t='test "$'+v+'" = "'+sha+'"';
    const i=idx(t);
    if(i<0||!(i<co)) return false;
  }
  for(const [caret,ev] of CATFILE){
    const s='git cat-file -e "HEAD'+'^'.repeat(caret)+':split-gpt-source/'+ev+'/REPORT.md"';
    const i=idx(s);
    if(i<0||!(i<co)) return false;
  }
  if(!w.includes('! git cat-file -e "HEAD^^:split-gpt-source/v10-fix4-evidence/REPORT.md"')) return false;
  const steps=['test "$(git rev-parse HEAD)" = "$fixed"',
    'fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+V10F3+'"',
    'test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+V10F3+'"'];
  let pos=co;
  for(const st of steps){const p=w.indexOf(st,pos);if(p<0)return false;pos=p+st.length;}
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
  for(const [caret,sha] of CHECKOUT.slice(16)){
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
{
  const l2=wf.split('\n');
  const i1=l2.findIndex(l=>l.includes('git fetch --no-tags origin "+refs/heads/v10-fix3-evidence'));
  const grp=l2.splice(i1,5);
  const i2=l2.findIndex(l=>l.includes('test "$ancestor_v10fix2" = "$evidence_tip_v10fix2"'));
  l2.splice(i2+1,0,...grp);
  neg('generation order swap v10fix3/v10fix2',l2.join('\n'));
}
// sibling actual-rejection mutations (de6f + 29df + bb/ca)
for(const s of SIBWF){
  const [label,p,br,sha,psha,pvar,ptip,r1,r2]=s;
  const lines=sibLines(s);
  const delIdx=[0,1,3,4,6,7,9,10];
  const delNames=['delete fetch','delete tip assign','delete tip assert','delete parent assign','delete parent assert','delete parent compare','delete reject identity','delete reject tip'];
  delIdx.forEach((li,k)=>neg(label+' sibling '+delNames[k],delLine(wf,lines[li])));
  neg(label+' sibling wrong sha',wf.replace(lines[3],'test "$'+p+'_tip" = "'+'0'.repeat(40)+'"'));
  neg(label+' sibling wrong branch',wf.replace('refs/heads/'+br+':','refs/heads/'+br+'-wrong:'));
  neg(label+' sibling wrong parent sha',wf.replace(lines[6],'test "$'+p+'_parent" = "'+sha+'"'));
  neg(label+' sibling wrong parent var',wf.replace(lines[7],'test "$'+p+'_parent" = "$'+r1+'"'));
  neg(label+' sibling wrong parent tip',wf.replace(lines[8],'test "$'+p+'_parent" = "$evidence_tip"'));
  neg(label+' sibling flip reject identity',wf.replace(lines[9],'test "$'+p+'_tip" = "$'+r1+'"'));
  neg(label+' sibling flip reject tip',wf.replace(lines[10],'test "$'+p+'_tip" = "$'+r2+'"'));
}
// identity replacement negatives
neg('tip sibling de6f1f95',wf.replace('test "$evidence_tip" = "'+V10F3+'"','test "$evidence_tip" = "'+DE+'"'));
neg('parent sibling de6f1f95',wf.replace('test "$parent" = "'+V10F3+'"','test "$parent" = "'+DE+'"'));
neg('ancestor_v10fix2 sibling 29dfbc43',wf.replace('test "$ancestor_v10fix2" = "'+V10F2+'"','test "$ancestor_v10fix2" = "'+S29+'"'));
neg('evidence_tip_v10fix2 sibling 29dfbc43',wf.replace('test "$evidence_tip_v10fix2" = "'+V10F2+'"','test "$evidence_tip_v10fix2" = "'+S29+'"'));
neg('ancestor_v10fix1 sibling bb7790',wf.replace('test "$ancestor_v10fix1" = "'+V10F1+'"','test "$ancestor_v10fix1" = "'+BB+'"'));
neg('evidence_tip_v10fix1 sibling bb7790',wf.replace('test "$evidence_tip_v10fix1" = "'+V10F1+'"','test "$evidence_tip_v10fix1" = "'+BB+'"'));
neg('ancestor_fullfix28 sibling ca1d8a6',wf.replace('test "$ancestor_fullfix28" = "'+'9ddbd113358362a40890dc050406d330579db535'+'"','test "$ancestor_fullfix28" = "'+CA+'"'));
neg('evidence_tip28 sibling ca1d8a6',wf.replace('test "$evidence_tip28" = "'+'9ddbd113358362a40890dc050406d330579db535'+'"','test "$evidence_tip28" = "'+CA+'"'));
neg('install fixed=tip wrong generation',wf.replace('test "$parent" = "$evidence_tip"','test "$fixed" = "$evidence_tip"'));
neg('delete fixed=tip checkout',delLine(wf,'test "$fixed" = "$evidence_tip"'));
neg('delete HEAD check',delLine(wf,'test "$(git rev-parse HEAD)" = "$fixed"'));
neg('delete checkout',delLine(wf,'git checkout --detach "$fixed"'));
neg('wrong evidence_blob name',wf.replace('workflow-v10-fix4.yml")"','workflow-v10-fix3.yml")"'));
neg('wrong evidence_blob dir',wf.replace('HEAD^:split-gpt-source/v10-fix4-evidence/workflow-v10-fix4.yml','HEAD^:split-gpt-source/v10-fix3-evidence/workflow-v10-fix4.yml'));
neg('delete blob compare',delLine(wf,'test "$installed_blob" = "$evidence_blob"'));
neg('shallow fetch-depth 51',wf.replace('fetch-depth: 53','fetch-depth: 51'));
neg('single runner',wf.replace('windows-2022','ubuntu-24.04'));
neg('wrong changed path',wf.replace('test "$changed" = ".github/workflows/v10-fix4.yml"','test "$changed" = ".github/workflows/v10-fix2.yml"'));
{
  const steps=['test "$(git rev-parse HEAD)" = "$fixed"','fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+V10F3+'"','test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+V10F3+'"'];
  for(let i=0;i<4;i++){
    const co=wf.indexOf('git checkout --detach');
    const head=wf.slice(0,co),tail=wf.slice(co);
    const a=tail.indexOf(steps[i]),b=tail.indexOf(steps[i+1]);
    neg('five-step swap '+(i+1),head+tail.slice(0,a)+steps[i+1]+tail.slice(a+steps[i].length,b)+steps[i]+tail.slice(b+steps[i+1].length));
  }
}
neg('ancestor caret off-by-one',wf.replace('ancestor_fullfix29="$(git rev-parse HEAD^^^^^)"','ancestor_fullfix29="$(git rev-parse HEAD^^^^)"'));
neg('checkout caret off-by-one',wf.replace('ancestor28_checkout="$(git rev-parse HEAD^^^^^)"','ancestor28_checkout="$(git rev-parse HEAD^^^^)"'));
neg('cat-file level off-by-one',wf.replace('HEAD^^^^:split-gpt-source/v10-fix1-evidence/REPORT.md','HEAD^^^:split-gpt-source/v10-fix1-evidence/REPORT.md'));
// REFERENCES three-field
const SIBTABLE={
 sibling_negative:[DE,'v10-fix3-sibling-probe',V10F2],
 fix2_sibling_negative:[S29,'v10-fix2-sibling-probe',V10F1],
 fix1_sibling_negative:[BB,'v10-fix1-sibling-probe','f63747581e6923d7c433d5223711ffd9bb418c5b'],
 fix28_sibling_negative:[CA,'v09-full-fix28-sibling-probe','6d998b9a0d2ab8b87cef7091cfa618f5dcba6955'],
 fix27_sibling_negative:['b9eaeab9e0a0dc62e6135a5b33a4bce44c8cbeb3','v09-full-fix27-sibling-probe','704607e5f48b87964f21459ac37792e26df1764f'],
 fix26_sibling_negative:['569f1763dc69cd5e4995629df1e1321e70aae6cd','v09-full-fix26-sibling-probe','7a3b8d7431c5105ff62596ddabc83a1915df7cad'],
 fix25_sibling_negative:['ec1540403fe1f6b27fecbdc4b8ad52388902eef6','v09-full-fix25-sibling-probe','39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92'],
 fix24_sibling_negative:['1e80485f66e3c676c26f1403babd051a0c9402c3','v09-full-fix24-sibling-probe','eb1dd7830e5ce3f0db748f9952f00ae3e25ca378'],
 old_sibling_negative:['eb8e36beb5452adb6d40f3f57ba45d965d197ed2','v09-s06-fix4-sibling-probe','39ae26a30f3d6bb087313a45eaf610cb8fe9fc23'],
};
function refsOk(r){
  if(r.parent!==V10F3||r.parent_branch!=='v10-fix3-evidence')return false;
  for(const k in SIBTABLE){const e=r[k];if(!e)return false;
    if(e.sha!==SIBTABLE[k][0]||e.branch!==SIBTABLE[k][1]||e.parent!==SIBTABLE[k][2])return false;}
  const v09=r.stages.find(s=>s.stage==='V09-full');
  if(!v09||v09.sha!=='f63747581e6923d7c433d5223711ffd9bb418c5b'||v09.audit_run_id!==51772054944)return false;
  const v103=r.stages.find(s=>s.stage==='V10-fix3');
  if(!v103||v103.sha!==V10F3||v103.audit_run_id!==null)return false;
  const v10=r.stages.find(s=>s.stage==='V10-fix2');
  if(!v10||v10.sha!==V10F2||v10.audit_run_id!==null)return false;
  const v101=r.stages.find(s=>s.stage==='V10-fix1');
  if(!v101||v101.sha!==V10F1||v101.audit_run_id!==null)return false;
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
{const m=JSON.parse(JSON.stringify(refs));m.parent=DE;ok('neg refs parent sibling de6f',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=S29;ok('neg refs parent sibling 29df',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=BB;ok('neg refs parent bb',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=CA;ok('neg refs parent ca',!refsOk(m));}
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
for(const needle of ['NO-GO','split-deep/app','split-deep2/app','audit-fail-fix','build-gpt.cjs','package.json','acorn','playwright-core','BLOCKED','1.0.89','clean-clone','rerun_v10.py','--clone-url','--clone-dir','porcelain',V10F3,V10F2,V10F1,'bb7790d5','ca1d8a6c','29dfbc43','de6f1f95'])
  ok('doc contains '+needle,doc.includes(needle));
ok('doc does not claim V10 pass',!doc.includes('V10 已通过')&&doc.includes('V10 未闭合'));
for(const needle of ['FIXED_SHA = "'+V10F3+'"','--clone-url','--clone-dir','--expected-sha','porcelain','"clone", "--no-local"','"checkout", "--detach"','run-probes.cjs','verify-hashes.py','verify-hashes.cjs','V10 NOT CLOSED'])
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
{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'v10fix4-fixture-'));
  const clone=path.join(tmp,'clone');
  const evSub='split-gpt-source/v10-fix3-evidence';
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
  const wrong=py(['--clone-dir',clone,'--expected-sha',V10F3]);
  ok('fixture wrong SHA rejected',wrong.status===1&&wrong.out.includes('!= fixed SHA'));
  fs.writeFileSync(path.join(clone,'dirty.txt'),'x');
  const dirty=py(['--clone-dir',clone,'--expected-sha',head]);
  ok('fixture dirty tree rejected',dirty.status===1&&dirty.out.includes('not clean'));
  fs.rmSync(tmp,{recursive:true,force:true});
}
console.log('SUMMARY PASS='+pass+' FAIL='+fail+' SKIP=0');
process.exit(fail?1:0);
