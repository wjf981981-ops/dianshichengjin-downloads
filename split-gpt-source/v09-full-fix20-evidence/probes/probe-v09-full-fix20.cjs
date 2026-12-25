'use strict';
// V09 full fix20 SLIM probe: fix19-slim base + GPT V09-FULL-F19-01
// remote refs/heads/v09-full-fix19-evidence fetched, tip asserted
// EXACTLY = full-fix19 SHA, compared against parent (parent=HEAD^^=
// full-fix19) in install context and fixed (fixed=HEAD^=full-fix19)
// after checkout; retained F18-01 fix18 tip vs ancestor_fullfix18 /
// checkout parent and F17-01 fix17 tip vs ancestor_fullfix17 /
// checkout ancestor17_checkout, generations unmixed. Sibling
// branch-name comment corrected (full-fix18 sibling 6517c0a6 is branch
// v09-full-fix18-sibling-probe). Order-checked delete-fetch /
// wrong-ref / wrong-tip / delete-compare / wrong-parent / wrong-fixed
// / misordered negatives + fix19 own-SHA binding (028d8aac) +
// delete-own-assertion negatives + real same-parent sibling 8cb7416c
// negative; ancestor per-caret-level checks + misplaced-SHA negatives
// (F11-01), order/context negatives (F14-01) and 834 complete ID set
// + summary cross-validation retained.
const fs=require('fs'),path=require('path');
const E=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
let pass=0,fail=0,skip=0;
const ok=(id,c)=>{if(c){pass++;console.log('PASS '+id);}else{fail++;console.log('FAIL '+id);}};
const wf=fs.readFileSync(path.join(E,'workflow-full-fix20.yml'),'utf8');
const FIX19='028d8aac2c2246f0994e198c871942b31ae65a0b';
const FIX18='24c9dad723420c83d36379782aaff40db21283c6';
const FIX17='87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf';
const FIX16='4bcf5a3459d7b02902093d5084f3e181fc38b6ac';
const FIX15='0b75c08209b081d5df9e9502782518373389a5c0';
const FIX14='4b229e1bdf99eda02516407222e8112e104c0761';
const FIX13='ba6085767515af4c1cbe695560397a88cd220fe9';
const FIX12='95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2';
const FIX11='ed1e6e4e8ff43738c4a6c8f76d964467c5447f57';
const FIX10='20c26e88e985706b1be9d74fa10055ba54eb04e4';
const FIX9='5892bb1010b29e9d4582cc15d04079e3b304904e';
const FIX8='ebf744d2b8138c28d2f85d877b6d856d5b0dd83b';
const FIX7='5210fc26722f3405c37cdb48dd2b3e5ecb854ab9';
const S06F4='1c225a473fc590cc1f150503fa8092910e20044f';
const chain=["24c9dad723420c83d36379782aaff40db21283c6", "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf", "4bcf5a3459d7b02902093d5084f3e181fc38b6ac", "0b75c08209b081d5df9e9502782518373389a5c0", "4b229e1bdf99eda02516407222e8112e104c0761", "ba6085767515af4c1cbe695560397a88cd220fe9", "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2", "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57", "20c26e88e985706b1be9d74fa10055ba54eb04e4", "5892bb1010b29e9d4582cc15d04079e3b304904e", "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b", "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9", "865fb4fee25a09e8c8d3b330bad4ed99c545d400", "7997d59bd2ad45d5ca2af9fb09d9910801130805", "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39", "38750f7a173ef8a37d9862d7e49634be3de83caf", "cd98b835bff23ee8090b0a9b5054e3c969c779c0", "e05aa94df7981d0268c32c9e385494de77f0c583", "1c225a473fc590cc1f150503fa8092910e20044f", "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23", "31fb9937ee08948ee0e90f2bbb5129774ab90d6f", "12ba2edfe57534d5a2fe2863eb8ee97437488b04", "3e271d76443d16a3f67d992bb1f29e77ac173530", "55233f519b7eed22ce803e076ecafac9f3091214", "c42851712230e36cc4036dd576d684598f6f7fa1", "2f1c5fa299700676fbc578c7ef0797ee6c066688", "3cde49838e6db5c7dc0587a2b4390fc23d37ef83", "bec1addf6de13cb5b000ab1f59eec55e3551df4e", "fab3c50fac3c90179190c9199dbd872660ec8b19", "a3f1995386898acfe7ff88d5bfaa25f48d491745", "da3a2e74149a0685c53dde3d9712d77819843ef4", "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7", "c87429c860a3f673359c8b4793de4e4c612437ce", "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf", "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab", "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658", "064bd2b59e790aeb51719d3546888ec38d2bfc9f"];
const INSTALL_ANC=[["ancestor_fullfix18", 3, "24c9dad723420c83d36379782aaff40db21283c6"], ["ancestor_fullfix17", 4, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], ["ancestor_fullfix16", 5, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], ["ancestor_fullfix15", 6, "0b75c08209b081d5df9e9502782518373389a5c0"], ["ancestor_fullfix14", 7, "4b229e1bdf99eda02516407222e8112e104c0761"], ["ancestor_fullfix13", 8, "ba6085767515af4c1cbe695560397a88cd220fe9"], ["ancestor_fullfix12", 9, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], ["ancestor_fullfix11", 10, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], ["ancestor_fullfix10", 11, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], ["ancestor_fullfix9", 12, "5892bb1010b29e9d4582cc15d04079e3b304904e"], ["ancestor_fullfix8", 13, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], ["ancestor_fullfix7", 14, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], ["ancestor_fullfix6", 15, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], ["ancestor_fullfix5", 16, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], ["ancestor_fullfix4", 17, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], ["ancestor_fullfix3", 18, "38750f7a173ef8a37d9862d7e49634be3de83caf"], ["ancestor_fullfix2", 19, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], ["ancestor_fullfix1", 20, "e05aa94df7981d0268c32c9e385494de77f0c583"], ["ancestor_s06fix4", 21, "1c225a473fc590cc1f150503fa8092910e20044f"], ["ancestor_s06fix3", 22, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], ["ancestor_s06fix2", 23, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], ["ancestor_s06fix1", 24, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], ["ancestor_fix15", 25, "3e271d76443d16a3f67d992bb1f29e77ac173530"], ["ancestor_fix14", 26, "55233f519b7eed22ce803e076ecafac9f3091214"], ["ancestor_fix13", 27, "c42851712230e36cc4036dd576d684598f6f7fa1"], ["ancestor_fix12", 28, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], ["ancestor_fix11", 29, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], ["ancestor_fix10", 30, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], ["ancestor_fix9", 31, "fab3c50fac3c90179190c9199dbd872660ec8b19"], ["ancestor_fix8", 32, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], ["ancestor_fix7", 33, "da3a2e74149a0685c53dde3d9712d77819843ef4"], ["ancestor_fix6", 34, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], ["ancestor_fix5", 35, "c87429c860a3f673359c8b4793de4e4c612437ce"], ["ancestor_fix4", 36, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], ["ancestor_fix3", 37, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], ["ancestor_fix2", 38, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], ["ancestor_fix1", 39, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CHECKOUT_LEVELS=[[1, "028d8aac2c2246f0994e198c871942b31ae65a0b"], [2, "24c9dad723420c83d36379782aaff40db21283c6"], [3, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], [4, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], [5, "0b75c08209b081d5df9e9502782518373389a5c0"], [6, "4b229e1bdf99eda02516407222e8112e104c0761"], [7, "ba6085767515af4c1cbe695560397a88cd220fe9"], [8, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], [9, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], [10, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], [11, "5892bb1010b29e9d4582cc15d04079e3b304904e"], [12, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], [13, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], [14, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], [15, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], [16, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], [17, "38750f7a173ef8a37d9862d7e49634be3de83caf"], [18, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], [19, "e05aa94df7981d0268c32c9e385494de77f0c583"], [20, "1c225a473fc590cc1f150503fa8092910e20044f"], [21, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], [22, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], [23, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], [24, "3e271d76443d16a3f67d992bb1f29e77ac173530"], [25, "55233f519b7eed22ce803e076ecafac9f3091214"], [26, "c42851712230e36cc4036dd576d684598f6f7fa1"], [27, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], [28, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], [29, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], [30, "fab3c50fac3c90179190c9199dbd872660ec8b19"], [31, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], [32, "da3a2e74149a0685c53dde3d9712d77819843ef4"], [33, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], [34, "c87429c860a3f673359c8b4793de4e4c612437ce"], [35, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], [36, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], [37, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], [38, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
function wfOk(w){
  const idx=(s,from)=>w.indexOf(s,from||0);
  const parentAssign='parent="$(git rev-parse HEAD^^)"';
  const parentTest='test "$parent" = "'+FIX19+'"';
  const fixedAssign='fixed="$(git rev-parse HEAD^)"';
  const fixedTest='test "$fixed" = "'+FIX19+'"';
  const checkoutCmd='git checkout --detach "$fixed"';
  const headCheck='test "$(git rev-parse HEAD)" = "$fixed"';
  const iParentAssign=idx(parentAssign);
  const iParentTest=idx(parentTest);
  const iFixedAssign=idx(fixedAssign);
  const iCheckout=idx(checkoutCmd);
  const iHeadCheck=idx(headCheck);
  const iFixedReassign=idx(fixedAssign,iCheckout);
  const iFixedTest=idx(fixedTest);
  const fetchCmd='git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence:refs/remotes/origin/v09-full-fix19-evidence"';
  const tipAssign='evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix19-evidence)"';
  const tipTest='test "$evidence_tip" = "'+FIX19+'"';
  const parentTipTest='test "$parent" = "$evidence_tip"';
  const fixedTipTest='test "$fixed" = "$evidence_tip"';
  const fetch18Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix18-evidence:refs/remotes/origin/v09-full-fix18-evidence"';
  const tip18Assign='evidence_tip18="$(git rev-parse refs/remotes/origin/v09-full-fix18-evidence)"';
  const tip18Test='test "$evidence_tip18" = "'+FIX18+'"';
  const anc18TipTest='test "$ancestor_fullfix18" = "$evidence_tip18"';
  const parentTip18Test='test "$parent" = "$evidence_tip18"';
  const fetch17Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence:refs/remotes/origin/v09-full-fix17-evidence"';
  const tip17Assign='evidence_tip17="$(git rev-parse refs/remotes/origin/v09-full-fix17-evidence)"';
  const tip17Test='test "$evidence_tip17" = "'+FIX17+'"';
  const anc17TipTest='test "$ancestor_fullfix17" = "$evidence_tip17"';
  const anc17CheckoutTipTest='test "$ancestor17_checkout" = "$evidence_tip17"';
  const iFetch=idx(fetchCmd);
  const iTipAssign=idx(tipAssign);
  const iTipTest=idx(tipTest);
  const iParentTipTest=idx(parentTipTest);
  const iFixedTipTest=idx(fixedTipTest,iCheckout);
  const iFetch18=idx(fetch18Cmd);
  const iTip18Assign=idx(tip18Assign);
  const iTip18Test=idx(tip18Test);
  const iAnc18TipTest=idx(anc18TipTest);
  const iParentTip18Test=idx(parentTip18Test,iCheckout);
  const iFetch17=idx(fetch17Cmd);
  const iTip17Assign=idx(tip17Assign);
  const iTip17Test=idx(tip17Test);
  const iAnc17TipTest=idx(anc17TipTest);
  const iAnc17CheckoutTipTest=idx(anc17CheckoutTipTest,iCheckout);
  if([iFetch,iTipAssign,iTipTest,iParentTipTest,iFixedTipTest,iFetch18,iTip18Assign,iTip18Test,iAnc18TipTest,iParentTip18Test,iFetch17,iTip17Assign,iTip17Test,iAnc17TipTest,iAnc17CheckoutTipTest].some(i=>i<0))return false;
  // V09-FULL-F19-01: remote fix19 evidence branch fetched explicitly;
  // install tip compared exactly against parent (parent=HEAD^^=
  // full-fix19), NOT install fixed (fixed=HEAD^=full-fix20), in order,
  // before checkout. After checkout, fixed=HEAD^=full-fix19 compared
  // to the same tip after the fixed exact-SHA assertion. Retained
  // F18-01: fix18 tip vs ancestor_fullfix18 (install) and parent
  // (parent=HEAD^^=full-fix18, checkout). Retained F17-01: fix17 tip
  // vs ancestor_fullfix17 (install) and ancestor17_checkout
  // (HEAD^^^, checkout); generations unmixed.
  if(!(iParentAssign<iFetch&&iFetch<iTipAssign&&iTipAssign<iTipTest&&iTipTest<iParentTipTest&&iParentTipTest<iCheckout))return false;
  if(!(iParentTipTest<iFetch18&&iFetch18<iTip18Assign&&iTip18Assign<iTip18Test&&iTip18Test<iAnc18TipTest&&iAnc18TipTest<iCheckout))return false;
  if(!(iAnc18TipTest<iFetch17&&iFetch17<iTip17Assign&&iTip17Assign<iTip17Test&&iTip17Test<iAnc17TipTest&&iAnc17TipTest<iCheckout))return false;
  if(!(iFixedReassign<iFixedTest&&iFixedTest<iFixedTipTest))return false;
  if(!(iFixedTipTest<iParentTip18Test&&iParentTip18Test<iAnc17CheckoutTipTest))return false;
  if([iParentAssign,iParentTest,iFixedAssign,iCheckout,iHeadCheck,iFixedReassign,iFixedTest].some(i=>i<0))return false;
  // order/context (V09-FULL-F14-01): parent assertion after its assignment
  // and before checkout; install fixed captured before checkout; checkout
  // before HEAD check; HEAD check before fixed reassignment; reassignment
  // before the fixed SHA assertion.
  if(!(iFixedAssign<iCheckout))return false;
  if(!(iParentAssign<iParentTest&&iParentTest<iCheckout))return false;
  if(!(iCheckout<iHeadCheck&&iHeadCheck<iFixedReassign&&iFixedReassign<iFixedTest))return false;
  // install ancestors: assignment before its assertion, both before
  // checkout, assignments and assertions each monotonic in level order.
  let lastAssign=iParentAssign,lastTest=iParentTest;
  for(const [name,carets,sha] of INSTALL_ANC){
    const ia=idx(name+'="$(git rev-parse HEAD'+'^'.repeat(carets)+')"');
    const it=idx('test "$'+name+'" = "'+sha+'"');
    if(ia<0||it<0)return false;
    if(!(ia<it&&it<iCheckout))return false;
    if(!(ia>lastAssign&&it>lastTest))return false;
    lastAssign=ia;lastTest=it;
  }
  // checkout ancestor assertions: all after checkout, level order monotonic.
  let last=iCheckout;
  for(const [carets,sha] of CHECKOUT_LEVELS){
    const it=idx('test "$(git rev-parse HEAD'+'^'.repeat(carets)+')" = "'+sha+'"');
    if(it<0||!(it>last))return false;
    last=it;
  }
  if(!w.includes('test "$parent" = "'+FIX19+'"'))return false;
  if(!w.includes('fetch-depth: 40'))return false;
  if(!w.includes('ubuntu-24.04')||!w.includes('windows-2022'))return false;
  if(!w.includes('fail-fast: false'))return false;
  return true;
}
ok('F01 workflow binds full-fix19 own SHA exact (install parent HEAD^^ + checkout fixed HEAD^)',wfOk(wf));
ok('F01-neg wrong SHA rejected',!wfOk(wf.split(FIX19).join('0000000000000000000000000000000000000000')));
for(let i=0;i<chain.length;i++)ok('F01-neg ancestor'+i+' impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(chain[i])));
ok('F01-neg delete parent own-SHA assertion rejected (V09-FULL-F13-01)',!wfOk(wf.split('test "$parent" = "'+FIX19+'"').join('true')));
ok('F01-neg delete fixed own-SHA assertion rejected (V09-FULL-F13-01)',!wfOk(wf.split('test "$fixed" = "'+FIX19+'"').join('true')));
ok('F01-neg single runner rejected',!wfOk(wf.replace('windows-2022','ubuntu-24.04')));
ok('F01-neg shallow fetch rejected',!wfOk(wf.replace('fetch-depth: 40','fetch-depth: 2')));
ok('F01-neg delete HEAD assertion rejected (V09-FULL-F10-01)',!wfOk(wf.split('test "$(git rev-parse HEAD)" = "$fixed"').join('true')));
ok('F01-neg delete checkout command rejected (V09-FULL-F10-01)',!wfOk(wf.split('git checkout --detach "$fixed"').join('true')));
// real same-parent sibling of full-fix19: branch v09-full-fix19-sibling-probe, parent=full-fix18
const SIBLING='8cb7416c2bfc031f8710f1b2e3e31639f4736a19';
const SIBLING18='6517c0a6610908f07793a88302dff95fed624abc';
ok('F01-neg old full-fix18 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING18)));
const SIBLING17='a62c6af1bfcf53b8261c882cdbc1e0d9dc9c6a32';
ok('F01-neg old full-fix17 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING17)));
const SIBLING16='bed59198a71e8fc7677f5b030a3724d4fc922bc2';
ok('F01-neg old full-fix16 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING16)));
const SIBLING15='4de7e948bef28db75809cbc6a97db4f2f7317c18';
ok('F01-neg old full-fix15 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING15)));
ok('F01-neg real sibling of full-fix19 rejected',/^[0-9a-f]{40}$/.test(SIBLING)&&!wfOk(wf.split(FIX19).join(SIBLING)));
const SIBLING14='5b2a63176558c1771079825c767f321ac1f0a076';
ok('F01-neg old full-fix14 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING14)));
const SIBLING13='1e06473dda40f681127711d48d2c3813d273ce0e';
ok('F01-neg old full-fix13 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING13)));
const SIBLING12='e42013a5e4e62042d2ee558a0f3868d40d2bd02d';
ok('F01-neg old full-fix12 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING12)));
const SIBLING11='4f976b19d6fd01736dade6ff90a9f00ff5402b85';
ok('F01-neg old full-fix11 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING11)));
const SIBLING10='2977c50b9c3d11b264f90441f362a17a6d4b4205';
ok('F01-neg old full-fix10 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING10)));
const SIBLING9='0d76674320afdd5fb02c97727a9c81bbfeabed31';
ok('F01-neg old full-fix9 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING9)));
const SIBLING8='6f6ce24fb0669f138def468e99dff6c5156bf06f';
ok('F01-neg old full-fix8 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING8)));
const SIBLING7='79c986faedc6f4aa8572dcd6c54140a06b813a05';
ok('F01-neg old full-fix7 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING7)));
const SIBLING6='da61ce203dbe907e57ea424766da2f7a19aa51ea';
ok('F01-neg old full-fix6 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING6)));
const SIBLING5='ba2b097060d8735a8e813f3036635341ad4b8b6a';
ok('F01-neg old full-fix5 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING5)));
const SIBLING4='93966de1c121e6426b99f45b7b2bf48a54b11784';
ok('F01-neg old full-fix4 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING4)));
const SIBLING3='c329d71902aad122184615c865bbda45883cd77f';
ok('F01-neg old full-fix3 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING3)));
const SIBLING2='c0f5f5f9204745d45374d2f550f41521da8764e9';
ok('F01-neg old full-fix2 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING2)));
const SIBLING1='f95be2fb74d4478a92db20bfb07846dfd0bbefd2';
ok('F01-neg old full-fix1 sibling impersonating full-fix19 rejected',!wfOk(wf.split(FIX19).join(SIBLING1)));
// V09-FULL-F11-01 misplaced-SHA negatives (per-level protection, retained)
const lvl=(n,sha)=>'test "$(git rev-parse HEAD'+'^'.repeat(n)+')" = "'+sha+'"';
ok('F01-neg checkout HEAD^^^^^^^^^^ misplaced fix9 SHA rejected (F11-01)',!wfOk(wf.split(lvl(10,FIX10)).join(lvl(10,FIX9))));
ok('F01-neg checkout adjacent levels swapped rejected (F11-01)',!wfOk(wf.split(lvl(9,FIX11)).join('@@LVL9@@').split(lvl(10,FIX10)).join(lvl(9,FIX10)).split('@@LVL9@@').join(lvl(10,FIX11))));
ok('F01-neg delete checkout level12 assertion rejected (F11-01)',!wfOk(wf.split(lvl(12,FIX8)).join('true')));
ok('F01-neg install ancestor_fullfix10 misplaced fix9 SHA rejected (F11-01)',!wfOk(wf.split('test "$ancestor_fullfix10" = "'+FIX10+'"').join('test "$ancestor_fullfix10" = "'+FIX9+'"')));
// V09-FULL-F14-01 misplaced-assertion (order/context) negatives
function moveLine(w,needle,targetNeedle,after){
  const lines=w.split('\n');
  const i=lines.findIndex(l=>l.includes(needle));
  if(i<0)return w;
  const [line]=lines.splice(i,1);
  const j=lines.findIndex(l=>l.includes(targetNeedle));
  if(j<0)return w;
  lines.splice(after?j+1:j,0,line);
  return lines.join('\n');
}
ok('F01-neg parent assertion moved after checkout rejected (F14-01)',!wfOk(moveLine(wf,'test "$parent" = "'+FIX19+'"','git checkout --detach "$fixed"',true)));
ok('F01-neg fixed assertion moved before reassignment rejected (F14-01)',!wfOk(moveLine(wf,'test "$fixed" = "'+FIX19+'"','test "$(git rev-parse HEAD)" = "$fixed"',false)));
ok('F01-neg HEAD check moved before checkout rejected (F14-01)',!wfOk(moveLine(wf,'test "$(git rev-parse HEAD)" = "$fixed"','git checkout --detach "$fixed"',false)));
ok('F01-neg checkout ancestor assertion moved before checkout rejected (F14-01)',!wfOk(moveLine(wf,lvl(8,FIX12),'git checkout --detach "$fixed"',false)));
ok('F01-neg install ancestor assertion moved before assignment rejected (F14-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix10" = "'+FIX10+'"','ancestor_fullfix10="$(git rev-parse HEAD^^^^^^^^^^^)"',false)));
ok('F01-neg delete remote fetch rejected (V09-FULL-F19-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence:refs/remotes/origin/v09-full-fix19-evidence"').join('true')));
ok('F01-neg wrong remote ref rejected (V09-FULL-F19-01)',!wfOk(wf.split('refs/heads/v09-full-fix19-evidence').join('refs/heads/v09-full-fix18-evidence')));
ok('F01-neg wrong branch tip SHA rejected (V09-FULL-F19-01)',!wfOk(wf.split('test "$evidence_tip" = "'+FIX19+'"').join('test "$evidence_tip" = "'+SIBLING+'"')));
ok('F01-neg delete parent=tip comparison rejected (V09-FULL-F19-01)',!wfOk(wf.split('test "$parent" = "$evidence_tip"').join('true')));
ok('F01-neg wrong fixed=tip in install context rejected (V09-FULL-F19-01)',!wfOk(wf.split('test "$parent" = "$evidence_tip"').join('test "$fixed" = "$evidence_tip"')));
ok('F01-neg wrong parent=tip18 for fix19 tip rejected (V09-FULL-F19-01)',!wfOk(wf.split('test "$parent" = "$evidence_tip"').join('test "$parent" = "$evidence_tip18"')));
ok('F01-neg delete checkout fixed=tip comparison rejected (V09-FULL-F19-01)',!wfOk(wf.replace('test "$fixed" = "$evidence_tip"','true')));
ok('F01-neg delete tip assignment rejected (V09-FULL-F19-01)',!wfOk(wf.split('evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix19-evidence)"').join('true')));
ok('F01-neg fetch moved after checkout rejected (V09-FULL-F19-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg parent=tip comparison moved before fetch rejected (V09-FULL-F19-01)',!wfOk(moveLine(wf,'test "$parent" = "$evidence_tip"','git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence',false)));
ok('F01-neg checkout fixed=tip moved before checkout rejected (V09-FULL-F19-01)',!wfOk(moveLine(wf,'test "$fixed" = "$evidence_tip"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix18 fetch rejected (V09-FULL-F18-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix18-evidence:refs/remotes/origin/v09-full-fix18-evidence"').join('true')));
ok('F01-neg wrong remote fix18 ref rejected (V09-FULL-F18-01)',!wfOk(wf.split('refs/heads/v09-full-fix18-evidence').join('refs/heads/v09-full-fix17-evidence')));
ok('F01-neg wrong fix18 branch tip SHA rejected (V09-FULL-F18-01)',!wfOk(wf.split('test "$evidence_tip18" = "'+FIX18+'"').join('test "$evidence_tip18" = "'+SIBLING18+'"')));
ok('F01-neg delete ancestor18=tip18 comparison rejected (V09-FULL-F18-01)',!wfOk(wf.split('test "$ancestor_fullfix18" = "$evidence_tip18"').join('true')));
ok('F01-neg wrong parent=tip18 in install context rejected (V09-FULL-F18-01)',!wfOk(wf.split('test "$ancestor_fullfix18" = "$evidence_tip18"').join('test "$parent" = "$evidence_tip18"')));
ok('F01-neg delete checkout parent=tip18 comparison rejected (V09-FULL-F18-01)',!wfOk(wf.replace('test "$parent" = "$evidence_tip18"','true')));
ok('F01-neg delete tip18 assignment rejected (V09-FULL-F18-01)',!wfOk(wf.split('evidence_tip18="$(git rev-parse refs/remotes/origin/v09-full-fix18-evidence)"').join('true')));
ok('F01-neg fix18 fetch moved after checkout rejected (V09-FULL-F18-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix18-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor18=tip18 comparison moved before fetch rejected (V09-FULL-F18-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix18" = "$evidence_tip18"','git fetch --no-tags origin "+refs/heads/v09-full-fix18-evidence',false)));
ok('F01-neg checkout parent=tip18 moved before checkout rejected (V09-FULL-F18-01)',!wfOk(moveLine(wf,'test "$parent" = "$evidence_tip18"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix17 fetch rejected (V09-FULL-F17-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence:refs/remotes/origin/v09-full-fix17-evidence"').join('true')));
ok('F01-neg wrong remote fix17 ref rejected (V09-FULL-F17-01)',!wfOk(wf.split('refs/heads/v09-full-fix17-evidence').join('refs/heads/v09-full-fix16-evidence')));
ok('F01-neg wrong fix17 branch tip SHA rejected (V09-FULL-F17-01)',!wfOk(wf.split('test "$evidence_tip17" = "'+FIX17+'"').join('test "$evidence_tip17" = "'+SIBLING17+'"')));
ok('F01-neg delete ancestor17=tip17 comparison rejected (V09-FULL-F17-01)',!wfOk(wf.split('test "$ancestor_fullfix17" = "$evidence_tip17"').join('true')));
ok('F01-neg wrong parent=tip17 in install context rejected (V09-FULL-F17-01)',!wfOk(wf.split('test "$ancestor_fullfix17" = "$evidence_tip17"').join('test "$parent" = "$evidence_tip17"')));
ok('F01-neg delete checkout ancestor17=tip17 comparison rejected (V09-FULL-F17-01)',!wfOk(wf.replace('test "$ancestor17_checkout" = "$evidence_tip17"','true')));
ok('F01-neg delete tip17 assignment rejected (V09-FULL-F17-01)',!wfOk(wf.split('evidence_tip17="$(git rev-parse refs/remotes/origin/v09-full-fix17-evidence)"').join('true')));
ok('F01-neg fix17 fetch moved after checkout rejected (V09-FULL-F17-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor17=tip17 comparison moved before fetch rejected (V09-FULL-F17-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix17" = "$evidence_tip17"','git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence',false)));
ok('F01-neg checkout ancestor17=tip17 moved before checkout rejected (V09-FULL-F17-01)',!wfOk(moveLine(wf,'test "$ancestor17_checkout" = "$evidence_tip17"','git checkout --detach "$fixed"',false)));
const OLDSIB='eb8e36beb5452adb6d40f3f57ba45d965d197ed2';
ok('F01-neg old S06fix4 sibling impersonating rejected',!wfOk(wf.split(S06F4).join(OLDSIB)));
// REFERENCES manifest exact values
const EXPECTED=[
 {stage:'U04',fix:'fix67',sha:'b59e00810ef498c689b4764f8aeb8b99cca0a31d',branch:'v09-u04-fix67-evidence',run:51593712131},
 {stage:'M03',fix:'fix15',sha:'3e271d76443d16a3f67d992bb1f29e77ac173530',branch:'v09-m03-fix15-evidence',run:51686634906},
 {stage:'S06',fix:'fix4',sha:S06F4,branch:'v09-s06-fix4-evidence',run:51702638894}];
function refsOk(r){
  try{
    if(r.parent!==FIX19)return false;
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
ok('F02l references full-fix10 sibling pinned',!!refs.fix10_sibling_negative&&refs.fix10_sibling_negative.sha===SIBLING10);
ok('F02m references full-fix11 sibling pinned',!!refs.fix11_sibling_negative&&refs.fix11_sibling_negative.sha===SIBLING11);
ok('F02n references full-fix12 sibling pinned',!!refs.fix12_sibling_negative&&refs.fix12_sibling_negative.sha===SIBLING12);
ok('F02o references full-fix13 sibling pinned',!!refs.fix13_sibling_negative&&refs.fix13_sibling_negative.sha===SIBLING13);
ok('F02p references full-fix14 sibling pinned',!!refs.fix14_sibling_negative&&refs.fix14_sibling_negative.sha===SIBLING14);
ok('F02q references full-fix15 sibling pinned',!!refs.fix15_sibling_negative&&refs.fix15_sibling_negative.sha===SIBLING15);
ok('F02r references full-fix16 sibling pinned',!!refs.fix16_sibling_negative&&refs.fix16_sibling_negative.sha===SIBLING16);
ok('F02s references full-fix17 sibling pinned',!!refs.fix17_sibling_negative&&refs.fix17_sibling_negative.sha===SIBLING17);
ok('F02t references full-fix18 sibling pinned',!!refs.fix18_sibling_negative&&refs.fix18_sibling_negative.sha===SIBLING18);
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
