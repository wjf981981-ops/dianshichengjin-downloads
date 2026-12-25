'use strict';
// V09 full fix29 SLIM probe: fix28-slim base + GPT F28-PROBE-01
// wfOk() explicitly constrains the five post-checkout steps in exact
// order: HEAD check -> fixed reassignment (fixed=HEAD^) -> fixed
// exact-SHA assertion -> fixed=tip comparison -> HEAD^ exact
// assertion, with four adjacent-swap displacement negatives.
// full-fix28 own identity bound explicitly (pattern): remote
// refs/heads/v09-full-fix28-evidence fetched, tip asserted EXACTLY =
// full-fix28 SHA, compared against parent (parent=HEAD^^=full-fix28)
// in install context (NOT install fixed=HEAD^=full-fix29) and fixed
// (fixed=HEAD^=full-fix28) after checkout, HEAD^ exact asserted;
// probe positive check plus wrong-tip/wrong-SHA/delete-compare
// negatives. Retained fix27 identity: fix27 tip vs
// ancestor_fullfix27 / checkout parent, fix26 tip vs
// ancestor_fullfix26 / checkout ancestor26_checkout, fix25..fix17
// likewise, twelve generations unmixed. evidence_blob path
// is THIS package file split-gpt-source/v09-full-fix29-evidence/
// workflow-full-fix29.yml (F24-01 retained). Real same-parent
// sibling of full-fix28 ca1d8a6cfba5f977813078b7619a10f802331fd4
// (branch v09-full-fix28-sibling-probe, parent=full-fix27) negative
// + REFERENCES three-field exact. Retained V09-FULL-F20-03 /
// F27-REF-01 historical sibling three-field checks (including
// fix27_sibling_negative), F25-DOC-01 workflow
// top-comment branch-name checks and F26-DOC-01 probe comment
// self-checks. Order-checked negatives + fix28 own-SHA binding +
// ancestor per-caret checks (F11-01), order/context negatives
// (F14-01), 834 validation retained.
const fs=require('fs'),path=require('path');
const E=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
let pass=0,fail=0,skip=0;
const ok=(id,c)=>{if(c){pass++;console.log('PASS '+id);}else{fail++;console.log('FAIL '+id);}};
const wf=fs.readFileSync(path.join(E,'workflow-full-fix29.yml'),'utf8');
const FIX28='9ddbd113358362a40890dc050406d330579db535';
const FIX27='6d998b9a0d2ab8b87cef7091cfa618f5dcba6955';
const FIX26='704607e5f48b87964f21459ac37792e26df1764f';
const FIX25='7a3b8d7431c5105ff62596ddabc83a1915df7cad';
const FIX24='39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92';
const FIX23='eb1dd7830e5ce3f0db748f9952f00ae3e25ca378';
const FIX22='cc92c4c1d8389317e1a3540537b028ec59ce52ef';
const FIX21='1a08604c76d016962485b0b746eade2745f84e2e';
const FIX20='33b526c139c8734a08f31f6fa8eedf1885e66dd2';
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
const chain=["6d998b9a0d2ab8b87cef7091cfa618f5dcba6955", "704607e5f48b87964f21459ac37792e26df1764f", "7a3b8d7431c5105ff62596ddabc83a1915df7cad", "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92", "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378", "cc92c4c1d8389317e1a3540537b028ec59ce52ef", "1a08604c76d016962485b0b746eade2745f84e2e", "33b526c139c8734a08f31f6fa8eedf1885e66dd2", "028d8aac2c2246f0994e198c871942b31ae65a0b", "24c9dad723420c83d36379782aaff40db21283c6", "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf", "4bcf5a3459d7b02902093d5084f3e181fc38b6ac", "0b75c08209b081d5df9e9502782518373389a5c0", "4b229e1bdf99eda02516407222e8112e104c0761", "ba6085767515af4c1cbe695560397a88cd220fe9", "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2", "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57", "20c26e88e985706b1be9d74fa10055ba54eb04e4", "5892bb1010b29e9d4582cc15d04079e3b304904e", "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b", "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9", "865fb4fee25a09e8c8d3b330bad4ed99c545d400", "7997d59bd2ad45d5ca2af9fb09d9910801130805", "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39", "38750f7a173ef8a37d9862d7e49634be3de83caf", "cd98b835bff23ee8090b0a9b5054e3c969c779c0", "e05aa94df7981d0268c32c9e385494de77f0c583", "1c225a473fc590cc1f150503fa8092910e20044f", "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23", "31fb9937ee08948ee0e90f2bbb5129774ab90d6f", "12ba2edfe57534d5a2fe2863eb8ee97437488b04", "3e271d76443d16a3f67d992bb1f29e77ac173530", "55233f519b7eed22ce803e076ecafac9f3091214", "c42851712230e36cc4036dd576d684598f6f7fa1", "2f1c5fa299700676fbc578c7ef0797ee6c066688", "3cde49838e6db5c7dc0587a2b4390fc23d37ef83", "bec1addf6de13cb5b000ab1f59eec55e3551df4e", "fab3c50fac3c90179190c9199dbd872660ec8b19", "a3f1995386898acfe7ff88d5bfaa25f48d491745", "da3a2e74149a0685c53dde3d9712d77819843ef4", "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7", "c87429c860a3f673359c8b4793de4e4c612437ce", "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf", "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab", "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658", "064bd2b59e790aeb51719d3546888ec38d2bfc9f"];
const INSTALL_ANC=[["ancestor_fullfix27", 3, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], ["ancestor_fullfix26", 4, "704607e5f48b87964f21459ac37792e26df1764f"], ["ancestor_fullfix25", 5, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], ["ancestor_fullfix24", 6, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], ["ancestor_fullfix23", 7, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], ["ancestor_fullfix22", 8, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], ["ancestor_fullfix21", 9, "1a08604c76d016962485b0b746eade2745f84e2e"], ["ancestor_fullfix20", 10, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], ["ancestor_fullfix19", 11, "028d8aac2c2246f0994e198c871942b31ae65a0b"], ["ancestor_fullfix18", 12, "24c9dad723420c83d36379782aaff40db21283c6"], ["ancestor_fullfix17", 13, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], ["ancestor_fullfix16", 14, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], ["ancestor_fullfix15", 15, "0b75c08209b081d5df9e9502782518373389a5c0"], ["ancestor_fullfix14", 16, "4b229e1bdf99eda02516407222e8112e104c0761"], ["ancestor_fullfix13", 17, "ba6085767515af4c1cbe695560397a88cd220fe9"], ["ancestor_fullfix12", 18, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], ["ancestor_fullfix11", 19, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], ["ancestor_fullfix10", 20, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], ["ancestor_fullfix9", 21, "5892bb1010b29e9d4582cc15d04079e3b304904e"], ["ancestor_fullfix8", 22, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], ["ancestor_fullfix7", 23, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], ["ancestor_fullfix6", 24, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], ["ancestor_fullfix5", 25, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], ["ancestor_fullfix4", 26, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], ["ancestor_fullfix3", 27, "38750f7a173ef8a37d9862d7e49634be3de83caf"], ["ancestor_fullfix2", 28, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], ["ancestor_fullfix1", 29, "e05aa94df7981d0268c32c9e385494de77f0c583"], ["ancestor_s06fix4", 30, "1c225a473fc590cc1f150503fa8092910e20044f"], ["ancestor_s06fix3", 31, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], ["ancestor_s06fix2", 32, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], ["ancestor_s06fix1", 33, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], ["ancestor_fix15", 34, "3e271d76443d16a3f67d992bb1f29e77ac173530"], ["ancestor_fix14", 35, "55233f519b7eed22ce803e076ecafac9f3091214"], ["ancestor_fix13", 36, "c42851712230e36cc4036dd576d684598f6f7fa1"], ["ancestor_fix12", 37, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], ["ancestor_fix11", 38, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], ["ancestor_fix10", 39, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], ["ancestor_fix9", 40, "fab3c50fac3c90179190c9199dbd872660ec8b19"], ["ancestor_fix8", 41, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], ["ancestor_fix7", 42, "da3a2e74149a0685c53dde3d9712d77819843ef4"], ["ancestor_fix6", 43, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], ["ancestor_fix5", 44, "c87429c860a3f673359c8b4793de4e4c612437ce"], ["ancestor_fix4", 45, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], ["ancestor_fix3", 46, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], ["ancestor_fix2", 47, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], ["ancestor_fix1", 48, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CHECKOUT_LEVELS=[[1, "9ddbd113358362a40890dc050406d330579db535"], [2, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], [3, "704607e5f48b87964f21459ac37792e26df1764f"], [4, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], [5, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], [6, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], [7, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], [8, "1a08604c76d016962485b0b746eade2745f84e2e"], [9, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], [10, "028d8aac2c2246f0994e198c871942b31ae65a0b"], [11, "24c9dad723420c83d36379782aaff40db21283c6"], [12, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], [13, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], [14, "0b75c08209b081d5df9e9502782518373389a5c0"], [15, "4b229e1bdf99eda02516407222e8112e104c0761"], [16, "ba6085767515af4c1cbe695560397a88cd220fe9"], [17, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], [18, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], [19, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], [20, "5892bb1010b29e9d4582cc15d04079e3b304904e"], [21, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], [22, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], [23, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], [24, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], [25, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], [26, "38750f7a173ef8a37d9862d7e49634be3de83caf"], [27, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], [28, "e05aa94df7981d0268c32c9e385494de77f0c583"], [29, "1c225a473fc590cc1f150503fa8092910e20044f"], [30, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], [31, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], [32, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], [33, "3e271d76443d16a3f67d992bb1f29e77ac173530"], [34, "55233f519b7eed22ce803e076ecafac9f3091214"], [35, "c42851712230e36cc4036dd576d684598f6f7fa1"], [36, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], [37, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], [38, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], [39, "fab3c50fac3c90179190c9199dbd872660ec8b19"], [40, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], [41, "da3a2e74149a0685c53dde3d9712d77819843ef4"], [42, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], [43, "c87429c860a3f673359c8b4793de4e4c612437ce"], [44, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], [45, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], [46, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], [47, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
function wfOk(w){
  const idx=(s,from)=>w.indexOf(s,from||0);
  const parentAssign='parent="$(git rev-parse HEAD^^)"';
  const parentTest='test "$parent" = "'+FIX28+'"';
  const fixedAssign='fixed="$(git rev-parse HEAD^)"';
  const fixedTest='test "$fixed" = "'+FIX28+'"';
  const checkoutCmd='git checkout --detach "$fixed"';
  const headCheck='test "$(git rev-parse HEAD)" = "$fixed"';
  const iParentAssign=idx(parentAssign);
  const iParentTest=idx(parentTest);
  const iFixedAssign=idx(fixedAssign);
  const iCheckout=idx(checkoutCmd);
  const iHeadCheck=idx(headCheck);
  const iFixedReassign=idx(fixedAssign,iCheckout);
  const iFixedTest=idx(fixedTest);
  const fetchCmd='git fetch --no-tags origin "+refs/heads/v09-full-fix28-evidence:refs/remotes/origin/v09-full-fix28-evidence"';
  const tipAssign='evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix28-evidence)"';
  const tipTest='test "$evidence_tip" = "'+FIX28+'"';
  const installTipTest='test "$parent" = "$evidence_tip"';
  const checkoutTipTest='test "$fixed" = "$evidence_tip"';
  const fetch27Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix27-evidence:refs/remotes/origin/v09-full-fix27-evidence"';
  const tip27Assign='evidence_tip27="$(git rev-parse refs/remotes/origin/v09-full-fix27-evidence)"';
  const tip27Test='test "$evidence_tip27" = "'+FIX27+'"';
  const install27TipTest='test "$ancestor_fullfix27" = "$evidence_tip27"';
  const checkout27TipTest='test "$parent" = "$evidence_tip27"';
  const fetch26Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix26-evidence:refs/remotes/origin/v09-full-fix26-evidence"';
  const tip26Assign='evidence_tip26="$(git rev-parse refs/remotes/origin/v09-full-fix26-evidence)"';
  const tip26Test='test "$evidence_tip26" = "'+FIX26+'"';
  const install26TipTest='test "$ancestor_fullfix26" = "$evidence_tip26"';
  const checkout26TipTest='test "$ancestor26_checkout" = "$evidence_tip26"';
  const fetch25Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix25-evidence:refs/remotes/origin/v09-full-fix25-evidence"';
  const tip25Assign='evidence_tip25="$(git rev-parse refs/remotes/origin/v09-full-fix25-evidence)"';
  const tip25Test='test "$evidence_tip25" = "'+FIX25+'"';
  const install25TipTest='test "$ancestor_fullfix25" = "$evidence_tip25"';
  const checkout25TipTest='test "$ancestor25_checkout" = "$evidence_tip25"';
  const commentFetchBranch='# refs/heads/v09-full-fix28-evidence; its tip is asserted EXACTLY =';
  const commentSiblingBranch='# ca1d8a6cfba5f977813078b7619a10f802331fd4 (branch v09-full-fix28-sibling-probe,';
  const fetch24Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix24-evidence:refs/remotes/origin/v09-full-fix24-evidence"';
  const tip24Assign='evidence_tip24="$(git rev-parse refs/remotes/origin/v09-full-fix24-evidence)"';
  const tip24Test='test "$evidence_tip24" = "'+FIX24+'"';
  const install24TipTest='test "$ancestor_fullfix24" = "$evidence_tip24"';
  const checkout24TipTest='test "$ancestor24_checkout" = "$evidence_tip24"';
  const fetch23Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix23-evidence:refs/remotes/origin/v09-full-fix23-evidence"';
  const tip23Assign='evidence_tip23="$(git rev-parse refs/remotes/origin/v09-full-fix23-evidence)"';
  const tip23Test='test "$evidence_tip23" = "'+FIX23+'"';
  const install23TipTest='test "$ancestor_fullfix23" = "$evidence_tip23"';
  const checkout23TipTest='test "$ancestor23_checkout" = "$evidence_tip23"';
  const fetch22Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix22-evidence:refs/remotes/origin/v09-full-fix22-evidence"';
  const tip22Assign='evidence_tip22="$(git rev-parse refs/remotes/origin/v09-full-fix22-evidence)"';
  const tip22Test='test "$evidence_tip22" = "'+FIX22+'"';
  const install22TipTest='test "$ancestor_fullfix22" = "$evidence_tip22"';
  const checkout22TipTest='test "$ancestor22_checkout" = "$evidence_tip22"';
  const fetch21Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix21-evidence:refs/remotes/origin/v09-full-fix21-evidence"';
  const tip21Assign='evidence_tip21="$(git rev-parse refs/remotes/origin/v09-full-fix21-evidence)"';
  const tip21Test='test "$evidence_tip21" = "'+FIX21+'"';
  const install21TipTest='test "$ancestor_fullfix21" = "$evidence_tip21"';
  const checkout21TipTest='test "$ancestor21_checkout" = "$evidence_tip21"';
  const fetch20Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix20-evidence:refs/remotes/origin/v09-full-fix20-evidence"';
  const tip20Assign='evidence_tip20="$(git rev-parse refs/remotes/origin/v09-full-fix20-evidence)"';
  const tip20Test='test "$evidence_tip20" = "'+FIX20+'"';
  const install20TipTest='test "$ancestor_fullfix20" = "$evidence_tip20"';
  const checkout20TipTest='test "$ancestor20_checkout" = "$evidence_tip20"';
  const fetch19Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence:refs/remotes/origin/v09-full-fix19-evidence"';
  const tip19Assign='evidence_tip19="$(git rev-parse refs/remotes/origin/v09-full-fix19-evidence)"';
  const tip19Test='test "$evidence_tip19" = "'+FIX19+'"';
  const install19TipTest='test "$ancestor_fullfix19" = "$evidence_tip19"';
  const checkout19TipTest='test "$ancestor19_checkout" = "$evidence_tip19"';
  const fetch18Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix18-evidence:refs/remotes/origin/v09-full-fix18-evidence"';
  const tip18Assign='evidence_tip18="$(git rev-parse refs/remotes/origin/v09-full-fix18-evidence)"';
  const tip18Test='test "$evidence_tip18" = "'+FIX18+'"';
  const install18TipTest='test "$ancestor_fullfix18" = "$evidence_tip18"';
  const checkout18TipTest='test "$ancestor18_checkout" = "$evidence_tip18"';
  const fetch17Cmd='git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence:refs/remotes/origin/v09-full-fix17-evidence"';
  const tip17Assign='evidence_tip17="$(git rev-parse refs/remotes/origin/v09-full-fix17-evidence)"';
  const tip17Test='test "$evidence_tip17" = "'+FIX17+'"';
  const install17TipTest='test "$ancestor_fullfix17" = "$evidence_tip17"';
  const checkout17TipTest='test "$ancestor17_checkout" = "$evidence_tip17"';
  const installedBlobAssign='installed_blob="$(git rev-parse "HEAD:.github/workflows/v09-full-fix29.yml")"';
  const evidenceBlobAssign='evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v09-full-fix29-evidence/workflow-full-fix29.yml")"';
  const blobEqTest='test "$installed_blob" = "$evidence_blob"';
  const iFetch=idx(fetchCmd);
  const iTipAssign=idx(tipAssign);
  const iTipTest=idx(tipTest);
  const iInstallTipTest=idx(installTipTest);
  const iCheckoutTipTest=idx(checkoutTipTest,iCheckout);
  const iFetch27=idx(fetch27Cmd);
  const iTip27Assign=idx(tip27Assign);
  const iTip27Test=idx(tip27Test);
  const iInstall27TipTest=idx(install27TipTest);
  const iCheckout27TipTest=idx(checkout27TipTest,iCheckout);
  const iHeadCaretTest=idx('test "$(git rev-parse HEAD^)" = "'+FIX28+'"');
  const iFetch26=idx(fetch26Cmd);
  const iTip26Assign=idx(tip26Assign);
  const iTip26Test=idx(tip26Test);
  const iInstall26TipTest=idx(install26TipTest);
  const iCheckout26TipTest=idx(checkout26TipTest,iCheckout);
  const iFetch25=idx(fetch25Cmd);
  const iTip25Assign=idx(tip25Assign);
  const iTip25Test=idx(tip25Test);
  const iInstall25TipTest=idx(install25TipTest);
  const iCheckout25TipTest=idx(checkout25TipTest,iCheckout);
  const iCommentFetch=idx(commentFetchBranch);
  const iCommentSibling=idx(commentSiblingBranch);
  const iFetch24=idx(fetch24Cmd);
  const iTip24Assign=idx(tip24Assign);
  const iTip24Test=idx(tip24Test);
  const iInstall24TipTest=idx(install24TipTest);
  const iCheckout24TipTest=idx(checkout24TipTest,iCheckout);
  const iFetch23=idx(fetch23Cmd);
  const iTip23Assign=idx(tip23Assign);
  const iTip23Test=idx(tip23Test);
  const iInstall23TipTest=idx(install23TipTest);
  const iCheckout23TipTest=idx(checkout23TipTest,iCheckout);
  const iInstalledBlob=idx(installedBlobAssign);
  const iEvidenceBlob=idx(evidenceBlobAssign);
  const iBlobEq=idx(blobEqTest);
  const iFetch22=idx(fetch22Cmd);
  const iTip22Assign=idx(tip22Assign);
  const iTip22Test=idx(tip22Test);
  const iInstall22TipTest=idx(install22TipTest);
  const iCheckout22TipTest=idx(checkout22TipTest,iCheckout);
  const iFetch21=idx(fetch21Cmd);
  const iTip21Assign=idx(tip21Assign);
  const iTip21Test=idx(tip21Test);
  const iInstall21TipTest=idx(install21TipTest);
  const iCheckout21TipTest=idx(checkout21TipTest,iCheckout);
  const iFetch20=idx(fetch20Cmd);
  const iTip20Assign=idx(tip20Assign);
  const iTip20Test=idx(tip20Test);
  const iInstall20TipTest=idx(install20TipTest);
  const iCheckout20TipTest=idx(checkout20TipTest,iCheckout);
  const iFetch19=idx(fetch19Cmd);
  const iTip19Assign=idx(tip19Assign);
  const iTip19Test=idx(tip19Test);
  const iInstall19TipTest=idx(install19TipTest);
  const iCheckout19TipTest=idx(checkout19TipTest,iCheckout);
  const iFetch18=idx(fetch18Cmd);
  const iTip18Assign=idx(tip18Assign);
  const iTip18Test=idx(tip18Test);
  const iInstall18TipTest=idx(install18TipTest);
  const iCheckout18TipTest=idx(checkout18TipTest,iCheckout);
  const iFetch17=idx(fetch17Cmd);
  const iTip17Assign=idx(tip17Assign);
  const iTip17Test=idx(tip17Test);
  const iInstall17TipTest=idx(install17TipTest);
  const iCheckout17TipTest=idx(checkout17TipTest,iCheckout);
  if([iFetch,iTipAssign,iTipTest,iInstallTipTest,iCheckoutTipTest,iFetch27,iTip27Assign,iTip27Test,iInstall27TipTest,iCheckout27TipTest,iHeadCaretTest,iFetch26,iTip26Assign,iTip26Test,iInstall26TipTest,iCheckout26TipTest,iFetch25,iTip25Assign,iTip25Test,iInstall25TipTest,iCheckout25TipTest,iCommentFetch,iCommentSibling,iFetch24,iTip24Assign,iTip24Test,iInstall24TipTest,iCheckout24TipTest,iFetch23,iTip23Assign,iTip23Test,iInstall23TipTest,iCheckout23TipTest,iInstalledBlob,iEvidenceBlob,iBlobEq,iFetch22,iTip22Assign,iTip22Test,iInstall22TipTest,iCheckout22TipTest,iFetch21,iTip21Assign,iTip21Test,iInstall21TipTest,iCheckout21TipTest,iFetch20,iTip20Assign,iTip20Test,iInstall20TipTest,iCheckout20TipTest,iFetch19,iTip19Assign,iTip19Test,iInstall19TipTest,iCheckout19TipTest,iFetch18,iTip18Assign,iTip18Test,iInstall18TipTest,iCheckout18TipTest,iFetch17,iTip17Assign,iTip17Test,iInstall17TipTest,iCheckout17TipTest].some(i=>i<0))return false;
  // F28 identity (pattern): remote fix28 evidence branch fetched
  // explicitly; install tip compared exactly against parent
  // (parent=HEAD^^=full-fix28), NOT install fixed
  // (fixed=HEAD^=full-fix29), in order, before checkout. After
  // checkout, fixed=HEAD^=full-fix28 compared to the same tip.
  // Retained fix27 identity: fix27 tip vs ancestor_fullfix27
  // (install) and parent (parent=HEAD^^=full-fix27, checkout).
  // Retained fix26 identity: fix26 tip vs ancestor_fullfix26
  // (install) and ancestor26_checkout (HEAD^^^, checkout).
  // Retained fix25 identity: fix25 tip vs ancestor_fullfix25
  // (install) and ancestor25_checkout (HEAD^^^^, checkout).
  // Retained F24-01: fix24 tip vs ancestor_fullfix24 (install) and
  // ancestor24_checkout (HEAD^^^^^, checkout).
  // Retained F23-01: fix23 tip vs ancestor_fullfix23 (install) and
  // ancestor23_checkout (HEAD^^^^^^, checkout).
  // Retained F22-01..F17-01 likewise vs ancestor_fullfix22..17
  // (install) and ancestor22_checkout..ancestor17_checkout
  // (checkout); generations unmixed.
  // V09-FULL-F24-01: installed_blob (HEAD:.github/workflows/
  // v09-full-fix29.yml) and evidence_blob (HEAD^:split-gpt-source/
  // v09-full-fix29-evidence/workflow-full-fix29.yml) assignments and
  // blob-equality test exact, in order, all before checkout.
  // F28-PROBE-01: five post-checkout steps in exact order: HEAD
  // check -> fixed reassignment -> fixed exact-SHA assertion ->
  // fixed=tip comparison -> HEAD^ exact assertion.
  if(!(iParentAssign<iFetch&&iFetch<iTipAssign&&iTipAssign<iTipTest&&iTipTest<iInstallTipTest&&iInstallTipTest<iCheckout))return false;
  if(!(iInstallTipTest<iFetch27&&iFetch27<iTip27Assign&&iTip27Assign<iTip27Test&&iTip27Test<iInstall27TipTest&&iInstall27TipTest<iCheckout))return false;
  if(!(iInstall27TipTest<iFetch26&&iFetch26<iTip26Assign&&iTip26Assign<iTip26Test&&iTip26Test<iInstall26TipTest&&iInstall26TipTest<iCheckout))return false;
  if(!(iInstall26TipTest<iFetch25&&iFetch25<iTip25Assign&&iTip25Assign<iTip25Test&&iTip25Test<iInstall25TipTest&&iInstall25TipTest<iCheckout))return false;
  if(!(iInstall25TipTest<iFetch24&&iFetch24<iTip24Assign&&iTip24Assign<iTip24Test&&iTip24Test<iInstall24TipTest&&iInstall24TipTest<iCheckout))return false;
  if(!(iCommentFetch>=0&&iCommentFetch<iFetch&&iCommentSibling>=0&&iCommentSibling<iFetch))return false;
  if(!(iInstall24TipTest<iFetch23&&iFetch23<iTip23Assign&&iTip23Assign<iTip23Test&&iTip23Test<iInstall23TipTest&&iInstall23TipTest<iCheckout))return false;
  if(!(iInstall23TipTest<iFetch22&&iFetch22<iTip22Assign&&iTip22Assign<iTip22Test&&iTip22Test<iInstall22TipTest&&iInstall22TipTest<iCheckout))return false;
  if(!(iInstall22TipTest<iFetch21&&iFetch21<iTip21Assign&&iTip21Assign<iTip21Test&&iTip21Test<iInstall21TipTest&&iInstall21TipTest<iCheckout))return false;
  if(!(iInstall21TipTest<iFetch20&&iFetch20<iTip20Assign&&iTip20Assign<iTip20Test&&iTip20Test<iInstall20TipTest&&iInstall20TipTest<iCheckout))return false;
  if(!(iInstall20TipTest<iFetch19&&iFetch19<iTip19Assign&&iTip19Assign<iTip19Test&&iTip19Test<iInstall19TipTest&&iInstall19TipTest<iCheckout))return false;
  if(!(iInstall19TipTest<iFetch18&&iFetch18<iTip18Assign&&iTip18Assign<iTip18Test&&iTip18Test<iInstall18TipTest&&iInstall18TipTest<iCheckout))return false;
  if(!(iInstall18TipTest<iFetch17&&iFetch17<iTip17Assign&&iTip17Assign<iTip17Test&&iTip17Test<iInstall17TipTest&&iInstall17TipTest<iCheckout))return false;
  if(!(iCheckout<iHeadCheck&&iHeadCheck<iFixedReassign&&iFixedReassign<iFixedTest&&iFixedTest<iCheckoutTipTest&&iCheckoutTipTest<iHeadCaretTest))return false; // F28-PROBE-01 five-step order
  if(!(iCheckoutTipTest<iCheckout27TipTest&&iCheckout27TipTest<iCheckout26TipTest&&iCheckout26TipTest<iCheckout25TipTest&&iCheckout25TipTest<iCheckout24TipTest&&iCheckout24TipTest<iCheckout23TipTest&&iCheckout23TipTest<iCheckout22TipTest&&iCheckout22TipTest<iCheckout21TipTest&&iCheckout21TipTest<iCheckout20TipTest&&iCheckout20TipTest<iCheckout19TipTest&&iCheckout19TipTest<iCheckout18TipTest&&iCheckout18TipTest<iCheckout17TipTest))return false;
  if(!(iInstalledBlob<iEvidenceBlob&&iEvidenceBlob<iBlobEq&&iBlobEq<iCheckout))return false;
  // install ancestor variables for fetched generations must be assigned
  // before their fetch/compare group executes (not merely before checkout)
  for(const [n,iF] of [[27,iFetch27],[26,iFetch26],[25,iFetch25],[24,iFetch24],[23,iFetch23],[22,iFetch22],[21,iFetch21],[20,iFetch20],[19,iFetch19],[18,iFetch18],[17,iFetch17]]){
    const ia=idx('ancestor_fullfix'+n+'="$(git rev-parse HEAD');
    if(ia<0||!(ia<iF))return false;
  }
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
  if(!w.includes('test "$parent" = "'+FIX28+'"'))return false;
  if(!w.includes('fetch-depth: 49'))return false;
  if(!w.includes('ubuntu-24.04')||!w.includes('windows-2022'))return false;
  if(!w.includes('fail-fast: false'))return false;
  return true;
}
ok('F01 workflow binds full-fix28 own SHA exact (install parent HEAD^^ + checkout fixed HEAD^, F28-PROBE-01 five-step order)',wfOk(wf));
ok('F01-neg wrong SHA rejected',!wfOk(wf.split(FIX28).join('0000000000000000000000000000000000000000')));
for(let i=0;i<chain.length;i++)ok('F01-neg ancestor'+i+' impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(chain[i])));
ok('F01-neg delete parent own-SHA assertion rejected (V09-FULL-F13-01)',!wfOk(wf.split('test "$parent" = "'+FIX28+'"').join('true')));
ok('F01-neg delete fixed own-SHA assertion rejected (V09-FULL-F13-01)',!wfOk(wf.split('test "$fixed" = "'+FIX28+'"').join('true')));
ok('F01-neg single runner rejected',!wfOk(wf.replace('windows-2022','ubuntu-24.04')));
ok('F01-neg shallow fetch rejected',!wfOk(wf.replace('fetch-depth: 49','fetch-depth: 2')));
ok('F01-neg delete HEAD assertion rejected (V09-FULL-F10-01)',!wfOk(wf.split('test "$(git rev-parse HEAD)" = "$fixed"').join('true')));
ok('F01-neg delete checkout command rejected (V09-FULL-F10-01)',!wfOk(wf.split('git checkout --detach "$fixed"').join('true')));
// real same-parent sibling of full-fix28: branch v09-full-fix28-sibling-probe, parent=full-fix27
const SIBLING='ca1d8a6cfba5f977813078b7619a10f802331fd4';
const SIBLING27='b9eaeab9e0a0dc62e6135a5b33a4bce44c8cbeb3';
ok('F01-neg old full-fix27 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING27)));
const SIBLING26='569f1763dc69cd5e4995629df1e1321e70aae6cd';
ok('F01-neg old full-fix26 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING26)));
const SIBLING25='ec1540403fe1f6b27fecbdc4b8ad52388902eef6';
ok('F01-neg old full-fix25 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING25)));
const SIBLING24='1e80485f66e3c676c26f1403babd051a0c9402c3';
ok('F01-neg old full-fix24 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING24)));
const SIBLING23='3bb16583a312a9dbbf82087906251386bd937561';
ok('F01-neg old full-fix23 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING23)));
const SIBLING22='c066012f0697861fc478ff6118e25e738e665110';
ok('F01-neg old full-fix22 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING22)));
const SIBLING21='45849b5151e7e4451e8ad234991a63b92de51ab9';
ok('F01-neg old full-fix21 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING21)));
const SIBLING20='831eb26147dc5e9e6d526fa27e135752e1085474';
ok('F01-neg old full-fix20 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING20)));
const SIBLING19='8cb7416c2bfc031f8710f1b2e3e31639f4736a19';
ok('F01-neg old full-fix19 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING19)));
const SIBLING18='6517c0a6610908f07793a88302dff95fed624abc';
ok('F01-neg old full-fix18 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING18)));
const SIBLING17='a62c6af1bfcf53b8261c882cdbc1e0d9dc9c6a32';
ok('F01-neg old full-fix17 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING17)));
const SIBLING16='bed59198a71e8fc7677f5b030a3724d4fc922bc2';
ok('F01-neg old full-fix16 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING16)));
const SIBLING15='4de7e948bef28db75809cbc6a97db4f2f7317c18';
ok('F01-neg real sibling of full-fix28 rejected (V09-FULL-F28-02)',/^[0-9a-f]{40}$/.test(SIBLING)&&!wfOk(wf.split(FIX28).join(SIBLING)));
ok('F01-neg old full-fix15 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING15)));
const SIBLING14='5b2a63176558c1771079825c767f321ac1f0a076';
ok('F01-neg old full-fix14 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING14)));
const SIBLING13='1e06473dda40f681127711d48d2c3813d273ce0e';
ok('F01-neg old full-fix13 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING13)));
const SIBLING12='e42013a5e4e62042d2ee558a0f3868d40d2bd02d';
ok('F01-neg old full-fix12 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING12)));
const SIBLING11='4f976b19d6fd01736dade6ff90a9f00ff5402b85';
ok('F01-neg old full-fix11 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING11)));
const SIBLING10='2977c50b9c3d11b264f90441f362a17a6d4b4205';
ok('F01-neg old full-fix10 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING10)));
const SIBLING9='0d76674320afdd5fb02c97727a9c81bbfeabed31';
ok('F01-neg old full-fix9 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING9)));
const SIBLING8='6f6ce24fb0669f138def468e99dff6c5156bf06f';
ok('F01-neg old full-fix8 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING8)));
const SIBLING7='79c986faedc6f4aa8572dcd6c54140a06b813a05';
ok('F01-neg old full-fix7 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING7)));
const SIBLING6='da61ce203dbe907e57ea424766da2f7a19aa51ea';
ok('F01-neg old full-fix6 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING6)));
const SIBLING5='ba2b097060d8735a8e813f3036635341ad4b8b6a';
ok('F01-neg old full-fix5 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING5)));
const SIBLING4='93966de1c121e6426b99f45b7b2bf48a54b11784';
ok('F01-neg old full-fix4 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING4)));
const SIBLING3='c329d71902aad122184615c865bbda45883cd77f';
ok('F01-neg old full-fix3 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING3)));
const SIBLING2='c0f5f5f9204745d45374d2f550f41521da8764e9';
ok('F01-neg old full-fix2 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING2)));
const SIBLING1='f95be2fb74d4478a92db20bfb07846dfd0bbefd2';
ok('F01-neg old full-fix1 sibling impersonating full-fix28 rejected',!wfOk(wf.split(FIX28).join(SIBLING1)));
// V09-FULL-F11-01 misplaced-SHA negatives (per-level protection, retained)
const lvl=(n,sha)=>'test "$(git rev-parse HEAD'+'^'.repeat(n)+')" = "'+sha+'"';
ok('F01-neg checkout level19 misplaced fix9 SHA rejected (F11-01)',!wfOk(wf.split(lvl(19,FIX10)).join(lvl(18,FIX9))));
ok('F01-neg checkout adjacent levels swapped rejected (F11-01)',!wfOk(wf.split(lvl(18,FIX11)).join('@@LVL17@@').split(lvl(19,FIX10)).join(lvl(18,FIX10)).split('@@LVL17@@').join(lvl(18,FIX11))));
ok('F01-neg delete checkout level21 assertion rejected (F11-01)',!wfOk(wf.split(lvl(21,FIX8)).join('true')));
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
ok('F01-neg parent assertion moved after checkout rejected (F14-01)',!wfOk(moveLine(wf,'test "$parent" = "'+FIX28+'"','git checkout --detach "$fixed"',true)));
ok('F01-neg fixed assertion moved before reassignment rejected (F14-01)',!wfOk(moveLine(wf,'test "$fixed" = "'+FIX28+'"','test "$(git rev-parse HEAD)" = "$fixed"',false)));
ok('F01-neg HEAD check moved before checkout rejected (F14-01)',!wfOk(moveLine(wf,'test "$(git rev-parse HEAD)" = "$fixed"','git checkout --detach "$fixed"',false)));
ok('F01-neg checkout ancestor assertion moved before checkout rejected (F14-01)',!wfOk(moveLine(wf,lvl(17,FIX12),'git checkout --detach "$fixed"',false)));
ok('F01-neg install ancestor assertion moved before assignment rejected (F14-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix10" = "'+FIX10+'"','ancestor_fullfix10="$(git rev-parse HEAD^^^^^^^^^^^^^^^^^^^^)"',false)));
ok('F01-neg ancestor_fullfix17 assignment moved after fetch17 rejected',!wfOk(moveLine(wf,'ancestor_fullfix17="$(git rev-parse HEAD^^^^^^^^^^^^^)"','test "$ancestor_fullfix17" = "$evidence_tip17"',true)));
// F28-PROBE-01 five-step displacement negatives (adjacent swaps)
const STEP1='          test "$(git rev-parse HEAD)" = "$fixed"';
const STEP2='          fixed="$(git rev-parse HEAD^)"';
const STEP3='          test "$fixed" = "'+FIX28+'"';
const STEP4='          test "$fixed" = "$evidence_tip"';
const STEP5='          test "$(git rev-parse HEAD^)" = "'+FIX28+'"';
ok('F01-neg HEAD check swapped after fixed reassignment rejected (F28-PROBE-01)',!wfOk(wf.replace(STEP1+'\n'+STEP2,STEP2+'\n'+STEP1)));
ok('F01-neg fixed reassignment swapped after fixed exact-SHA assertion rejected (F28-PROBE-01)',!wfOk(wf.replace(STEP2+'\n'+STEP3,STEP3+'\n'+STEP2)));
ok('F01-neg fixed exact-SHA assertion swapped after fixed=tip rejected (F28-PROBE-01)',!wfOk(wf.replace(STEP3+'\n'+STEP4,STEP4+'\n'+STEP3)));
ok('F01-neg fixed=tip swapped after HEAD^ exact assertion rejected (F28-PROBE-01)',!wfOk(wf.replace(STEP4+'\n'+STEP5,STEP5+'\n'+STEP4)));
ok('F01-neg delete remote fetch rejected (fix28 identity)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix28-evidence:refs/remotes/origin/v09-full-fix28-evidence"').join('true')));
ok('F01-neg wrong remote ref rejected (fix28 identity)',!wfOk(wf.split('refs/heads/v09-full-fix28-evidence').join('refs/heads/v09-full-fix27-evidence')));
ok('F01-neg wrong branch tip SHA rejected (fix28 identity)',!wfOk(wf.split('test "$evidence_tip" = "'+FIX28+'"').join('test "$evidence_tip" = "'+SIBLING+'"')));
ok('F01-neg delete parent=tip comparison rejected (fix28 identity)',!wfOk(wf.split('test "$parent" = "$evidence_tip"').join('true')));
ok('F01-neg wrong fixed=tip in install context rejected (fix28 identity)',!wfOk(wf.split('test "$parent" = "$evidence_tip"').join('test "$fixed" = "$evidence_tip"')));
ok('F01-neg wrong parent=tip26 for fix27 tip rejected (fix28 identity)',!wfOk(wf.split('test "$parent" = "$evidence_tip"').join('test "$parent" = "$evidence_tip27"')));
ok('F01-neg delete checkout fixed=tip comparison rejected (fix28 identity)',!wfOk(wf.replace('test "$fixed" = "$evidence_tip"','true')));
ok('F01-neg delete tip assignment rejected (fix28 identity)',!wfOk(wf.split('evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix28-evidence)"').join('true')));
ok('F01-neg fetch moved after checkout rejected (fix28 identity)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix28-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg parent=tip comparison moved before fetch rejected (fix28 identity)',!wfOk(moveLine(wf,'test "$parent" = "$evidence_tip"','git fetch --no-tags origin "+refs/heads/v09-full-fix28-evidence',false)));
ok('F01-neg checkout fixed=tip moved before checkout rejected (fix28 identity)',!wfOk(moveLine(wf,'test "$fixed" = "$evidence_tip"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix27 fetch rejected (fix27 identity)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix27-evidence:refs/remotes/origin/v09-full-fix27-evidence"').join('true')));
ok('F01-neg wrong remote fix27 ref rejected (fix27 identity)',!wfOk(wf.split('refs/heads/v09-full-fix27-evidence').join('refs/heads/v09-full-fix26-evidence')));
ok('F01-neg wrong fix27 branch tip SHA rejected (fix27 identity)',!wfOk(wf.split('test "$evidence_tip27" = "'+FIX27+'"').join('test "$evidence_tip27" = "'+SIBLING27+'"')));
ok('F01-neg delete ancestor_fullfix27=tip27 comparison rejected (fix27 identity)',!wfOk(wf.split('test "$ancestor_fullfix27" = "$evidence_tip27"').join('true')));
ok('F01-neg wrong parent=tip27 in install context rejected (fix27 identity)',!wfOk(wf.split('test "$ancestor_fullfix27" = "$evidence_tip27"').join('test "$parent" = "$evidence_tip27"')));
ok('F01-neg delete checkout parent=tip27 comparison rejected (fix27 identity)',!wfOk(wf.replace('test "$parent" = "$evidence_tip27"','true')));
ok('F01-neg delete tip27 assignment rejected (fix27 identity)',!wfOk(wf.split('evidence_tip27="$(git rev-parse refs/remotes/origin/v09-full-fix27-evidence)"').join('true')));
ok('F01-neg fix27 fetch moved after checkout rejected (fix27 identity)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix27-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix27=tip27 comparison moved before fetch rejected (fix27 identity)',!wfOk(moveLine(wf,'test "$ancestor_fullfix27" = "$evidence_tip27"','git fetch --no-tags origin "+refs/heads/v09-full-fix27-evidence',false)));
ok('F01-neg checkout parent=tip27 moved before checkout rejected (fix27 identity)',!wfOk(moveLine(wf,'test "$parent" = "$evidence_tip27"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix26 fetch rejected (fix26 identity)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix26-evidence:refs/remotes/origin/v09-full-fix26-evidence"').join('true')));
ok('F01-neg wrong remote fix26 ref rejected (fix26 identity)',!wfOk(wf.split('refs/heads/v09-full-fix26-evidence').join('refs/heads/v09-full-fix25-evidence')));
ok('F01-neg wrong fix26 branch tip SHA rejected (fix26 identity)',!wfOk(wf.split('test "$evidence_tip26" = "'+FIX26+'"').join('test "$evidence_tip26" = "'+SIBLING26+'"')));
ok('F01-neg delete ancestor_fullfix26=tip26 comparison rejected (fix26 identity)',!wfOk(wf.split('test "$ancestor_fullfix26" = "$evidence_tip26"').join('true')));
ok('F01-neg wrong parent=tip26 in install context rejected (fix26 identity)',!wfOk(wf.split('test "$ancestor_fullfix26" = "$evidence_tip26"').join('test "$parent" = "$evidence_tip26"')));
ok('F01-neg delete checkout ancestor26_checkout=tip26 comparison rejected (fix26 identity)',!wfOk(wf.replace('test "$ancestor26_checkout" = "$evidence_tip26"','true')));
ok('F01-neg delete tip26 assignment rejected (fix26 identity)',!wfOk(wf.split('evidence_tip26="$(git rev-parse refs/remotes/origin/v09-full-fix26-evidence)"').join('true')));
ok('F01-neg fix26 fetch moved after checkout rejected (fix26 identity)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix26-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix26=tip26 comparison moved before fetch rejected (fix26 identity)',!wfOk(moveLine(wf,'test "$ancestor_fullfix26" = "$evidence_tip26"','git fetch --no-tags origin "+refs/heads/v09-full-fix26-evidence',false)));
ok('F01-neg checkout ancestor26_checkout=tip26 moved before checkout rejected (fix26 identity)',!wfOk(moveLine(wf,'test "$ancestor26_checkout" = "$evidence_tip26"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix25 fetch rejected (V09-FULL-F25-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix25-evidence:refs/remotes/origin/v09-full-fix25-evidence"').join('true')));
ok('F01-neg wrong remote fix25 ref rejected (V09-FULL-F25-01)',!wfOk(wf.split('refs/heads/v09-full-fix25-evidence').join('refs/heads/v09-full-fix24-evidence')));
ok('F01-neg wrong fix25 branch tip SHA rejected (V09-FULL-F25-01)',!wfOk(wf.split('test "$evidence_tip25" = "'+FIX25+'"').join('test "$evidence_tip25" = "'+SIBLING25+'"')));
ok('F01-neg delete ancestor_fullfix25=tip25 comparison rejected (V09-FULL-F25-01)',!wfOk(wf.split('test "$ancestor_fullfix25" = "$evidence_tip25"').join('true')));
ok('F01-neg wrong parent=tip25 in install context rejected (V09-FULL-F25-01)',!wfOk(wf.split('test "$ancestor_fullfix25" = "$evidence_tip25"').join('test "$parent" = "$evidence_tip25"')));
ok('F01-neg delete checkout ancestor25_checkout=tip25 comparison rejected (V09-FULL-F25-01)',!wfOk(wf.replace('test "$ancestor25_checkout" = "$evidence_tip25"','true')));
ok('F01-neg delete tip25 assignment rejected (V09-FULL-F25-01)',!wfOk(wf.split('evidence_tip25="$(git rev-parse refs/remotes/origin/v09-full-fix25-evidence)"').join('true')));
ok('F01-neg fix25 fetch moved after checkout rejected (V09-FULL-F25-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix25-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix25=tip25 comparison moved before fetch rejected (V09-FULL-F25-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix25" = "$evidence_tip25"','git fetch --no-tags origin "+refs/heads/v09-full-fix25-evidence',false)));
ok('F01-neg checkout ancestor25_checkout=tip25 moved before checkout rejected (V09-FULL-F25-01)',!wfOk(moveLine(wf,'test "$ancestor25_checkout" = "$evidence_tip25"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix24 fetch rejected (V09-FULL-F24-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix24-evidence:refs/remotes/origin/v09-full-fix24-evidence"').join('true')));
ok('F01-neg wrong remote fix24 ref rejected (V09-FULL-F24-01)',!wfOk(wf.split('refs/heads/v09-full-fix24-evidence').join('refs/heads/v09-full-fix23-evidence')));
ok('F01-neg wrong fix24 branch tip SHA rejected (V09-FULL-F24-01)',!wfOk(wf.split('test "$evidence_tip24" = "'+FIX24+'"').join('test "$evidence_tip24" = "'+SIBLING24+'"')));
ok('F01-neg delete ancestor_fullfix24=tip24 comparison rejected (V09-FULL-F24-01)',!wfOk(wf.split('test "$ancestor_fullfix24" = "$evidence_tip24"').join('true')));
ok('F01-neg wrong parent=tip24 in install context rejected (V09-FULL-F24-01)',!wfOk(wf.split('test "$ancestor_fullfix24" = "$evidence_tip24"').join('test "$parent" = "$evidence_tip24"')));
ok('F01-neg delete checkout ancestor24_checkout=tip24 comparison rejected (V09-FULL-F24-01)',!wfOk(wf.replace('test "$ancestor24_checkout" = "$evidence_tip24"','true')));
ok('F01-neg delete tip24 assignment rejected (V09-FULL-F24-01)',!wfOk(wf.split('evidence_tip24="$(git rev-parse refs/remotes/origin/v09-full-fix24-evidence)"').join('true')));
ok('F01-neg fix24 fetch moved after checkout rejected (V09-FULL-F24-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix24-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix24=tip24 comparison moved before fetch rejected (V09-FULL-F24-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix24" = "$evidence_tip24"','git fetch --no-tags origin "+refs/heads/v09-full-fix24-evidence',false)));
ok('F01-neg checkout ancestor24_checkout=tip24 moved before checkout rejected (V09-FULL-F24-01)',!wfOk(moveLine(wf,'test "$ancestor24_checkout" = "$evidence_tip24"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix23 fetch rejected (V09-FULL-F23-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix23-evidence:refs/remotes/origin/v09-full-fix23-evidence"').join('true')));
ok('F01-neg wrong remote fix23 ref rejected (V09-FULL-F23-01)',!wfOk(wf.split('refs/heads/v09-full-fix23-evidence').join('refs/heads/v09-full-fix22-evidence')));
ok('F01-neg wrong fix23 branch tip SHA rejected (V09-FULL-F23-01)',!wfOk(wf.split('test "$evidence_tip23" = "'+FIX23+'"').join('test "$evidence_tip23" = "'+SIBLING23+'"')));
ok('F01-neg delete ancestor_fullfix23=tip23 comparison rejected (V09-FULL-F23-01)',!wfOk(wf.split('test "$ancestor_fullfix23" = "$evidence_tip23"').join('true')));
ok('F01-neg wrong parent=tip23 in install context rejected (V09-FULL-F23-01)',!wfOk(wf.split('test "$ancestor_fullfix23" = "$evidence_tip23"').join('test "$parent" = "$evidence_tip23"')));
ok('F01-neg delete checkout ancestor23_checkout=tip23 comparison rejected (V09-FULL-F23-01)',!wfOk(wf.replace('test "$ancestor23_checkout" = "$evidence_tip23"','true')));
ok('F01-neg delete tip23 assignment rejected (V09-FULL-F23-01)',!wfOk(wf.split('evidence_tip23="$(git rev-parse refs/remotes/origin/v09-full-fix23-evidence)"').join('true')));
ok('F01-neg fix23 fetch moved after checkout rejected (V09-FULL-F23-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix23-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix23=tip23 comparison moved before fetch rejected (V09-FULL-F23-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix23" = "$evidence_tip23"','git fetch --no-tags origin "+refs/heads/v09-full-fix23-evidence',false)));
ok('F01-neg checkout ancestor23_checkout=tip23 moved before checkout rejected (V09-FULL-F23-01)',!wfOk(moveLine(wf,'test "$ancestor23_checkout" = "$evidence_tip23"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix22 fetch rejected (V09-FULL-F22-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix22-evidence:refs/remotes/origin/v09-full-fix22-evidence"').join('true')));
ok('F01-neg wrong remote fix22 ref rejected (V09-FULL-F22-01)',!wfOk(wf.split('refs/heads/v09-full-fix22-evidence').join('refs/heads/v09-full-fix21-evidence')));
ok('F01-neg wrong fix22 branch tip SHA rejected (V09-FULL-F22-01)',!wfOk(wf.split('test "$evidence_tip22" = "'+FIX22+'"').join('test "$evidence_tip22" = "'+SIBLING22+'"')));
ok('F01-neg delete ancestor_fullfix22=tip22 comparison rejected (V09-FULL-F22-01)',!wfOk(wf.split('test "$ancestor_fullfix22" = "$evidence_tip22"').join('true')));
ok('F01-neg wrong parent=tip22 in install context rejected (V09-FULL-F22-01)',!wfOk(wf.split('test "$ancestor_fullfix22" = "$evidence_tip22"').join('test "$parent" = "$evidence_tip22"')));
ok('F01-neg delete checkout ancestor22_checkout=tip22 comparison rejected (V09-FULL-F22-01)',!wfOk(wf.replace('test "$ancestor22_checkout" = "$evidence_tip22"','true')));
ok('F01-neg delete tip22 assignment rejected (V09-FULL-F22-01)',!wfOk(wf.split('evidence_tip22="$(git rev-parse refs/remotes/origin/v09-full-fix22-evidence)"').join('true')));
ok('F01-neg fix22 fetch moved after checkout rejected (V09-FULL-F22-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix22-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix22=tip22 comparison moved before fetch rejected (V09-FULL-F22-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix22" = "$evidence_tip22"','git fetch --no-tags origin "+refs/heads/v09-full-fix22-evidence',false)));
ok('F01-neg checkout ancestor22_checkout=tip22 moved before checkout rejected (V09-FULL-F22-01)',!wfOk(moveLine(wf,'test "$ancestor22_checkout" = "$evidence_tip22"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix21 fetch rejected (V09-FULL-F21-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix21-evidence:refs/remotes/origin/v09-full-fix21-evidence"').join('true')));
ok('F01-neg wrong remote fix21 ref rejected (V09-FULL-F21-01)',!wfOk(wf.split('refs/heads/v09-full-fix21-evidence').join('refs/heads/v09-full-fix20-evidence')));
ok('F01-neg wrong fix21 branch tip SHA rejected (V09-FULL-F21-01)',!wfOk(wf.split('test "$evidence_tip21" = "'+FIX21+'"').join('test "$evidence_tip21" = "'+SIBLING21+'"')));
ok('F01-neg delete ancestor_fullfix21=tip21 comparison rejected (V09-FULL-F21-01)',!wfOk(wf.split('test "$ancestor_fullfix21" = "$evidence_tip21"').join('true')));
ok('F01-neg wrong parent=tip21 in install context rejected (V09-FULL-F21-01)',!wfOk(wf.split('test "$ancestor_fullfix21" = "$evidence_tip21"').join('test "$parent" = "$evidence_tip21"')));
ok('F01-neg delete checkout ancestor21_checkout=tip21 comparison rejected (V09-FULL-F21-01)',!wfOk(wf.replace('test "$ancestor21_checkout" = "$evidence_tip21"','true')));
ok('F01-neg delete tip21 assignment rejected (V09-FULL-F21-01)',!wfOk(wf.split('evidence_tip21="$(git rev-parse refs/remotes/origin/v09-full-fix21-evidence)"').join('true')));
ok('F01-neg fix21 fetch moved after checkout rejected (V09-FULL-F21-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix21-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix21=tip21 comparison moved before fetch rejected (V09-FULL-F21-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix21" = "$evidence_tip21"','git fetch --no-tags origin "+refs/heads/v09-full-fix21-evidence',false)));
ok('F01-neg checkout ancestor21_checkout=tip21 moved before checkout rejected (V09-FULL-F21-01)',!wfOk(moveLine(wf,'test "$ancestor21_checkout" = "$evidence_tip21"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix20 fetch rejected (V09-FULL-F20-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix20-evidence:refs/remotes/origin/v09-full-fix20-evidence"').join('true')));
ok('F01-neg wrong remote fix20 ref rejected (V09-FULL-F20-01)',!wfOk(wf.split('refs/heads/v09-full-fix20-evidence').join('refs/heads/v09-full-fix19-evidence')));
ok('F01-neg wrong fix20 branch tip SHA rejected (V09-FULL-F20-01)',!wfOk(wf.split('test "$evidence_tip20" = "'+FIX20+'"').join('test "$evidence_tip20" = "'+SIBLING20+'"')));
ok('F01-neg delete ancestor_fullfix20=tip20 comparison rejected (V09-FULL-F20-01)',!wfOk(wf.split('test "$ancestor_fullfix20" = "$evidence_tip20"').join('true')));
ok('F01-neg wrong parent=tip20 in install context rejected (V09-FULL-F20-01)',!wfOk(wf.split('test "$ancestor_fullfix20" = "$evidence_tip20"').join('test "$parent" = "$evidence_tip20"')));
ok('F01-neg delete checkout ancestor20_checkout=tip20 comparison rejected (V09-FULL-F20-01)',!wfOk(wf.replace('test "$ancestor20_checkout" = "$evidence_tip20"','true')));
ok('F01-neg delete tip20 assignment rejected (V09-FULL-F20-01)',!wfOk(wf.split('evidence_tip20="$(git rev-parse refs/remotes/origin/v09-full-fix20-evidence)"').join('true')));
ok('F01-neg fix20 fetch moved after checkout rejected (V09-FULL-F20-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix20-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix20=tip20 comparison moved before fetch rejected (V09-FULL-F20-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix20" = "$evidence_tip20"','git fetch --no-tags origin "+refs/heads/v09-full-fix20-evidence',false)));
ok('F01-neg checkout ancestor20_checkout=tip20 moved before checkout rejected (V09-FULL-F20-01)',!wfOk(moveLine(wf,'test "$ancestor20_checkout" = "$evidence_tip20"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix19 fetch rejected (V09-FULL-F19-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence:refs/remotes/origin/v09-full-fix19-evidence"').join('true')));
ok('F01-neg wrong remote fix19 ref rejected (V09-FULL-F19-01)',!wfOk(wf.split('refs/heads/v09-full-fix19-evidence').join('refs/heads/v09-full-fix18-evidence')));
ok('F01-neg wrong fix19 branch tip SHA rejected (V09-FULL-F19-01)',!wfOk(wf.split('test "$evidence_tip19" = "'+FIX19+'"').join('test "$evidence_tip19" = "'+SIBLING19+'"')));
ok('F01-neg delete ancestor_fullfix19=tip19 comparison rejected (V09-FULL-F19-01)',!wfOk(wf.split('test "$ancestor_fullfix19" = "$evidence_tip19"').join('true')));
ok('F01-neg wrong parent=tip19 in install context rejected (V09-FULL-F19-01)',!wfOk(wf.split('test "$ancestor_fullfix19" = "$evidence_tip19"').join('test "$parent" = "$evidence_tip19"')));
ok('F01-neg delete checkout ancestor19_checkout=tip19 comparison rejected (V09-FULL-F19-01)',!wfOk(wf.replace('test "$ancestor19_checkout" = "$evidence_tip19"','true')));
ok('F01-neg delete tip19 assignment rejected (V09-FULL-F19-01)',!wfOk(wf.split('evidence_tip19="$(git rev-parse refs/remotes/origin/v09-full-fix19-evidence)"').join('true')));
ok('F01-neg fix19 fetch moved after checkout rejected (V09-FULL-F19-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix19=tip19 comparison moved before fetch rejected (V09-FULL-F19-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix19" = "$evidence_tip19"','git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence',false)));
ok('F01-neg checkout ancestor19_checkout=tip19 moved before checkout rejected (V09-FULL-F19-01)',!wfOk(moveLine(wf,'test "$ancestor19_checkout" = "$evidence_tip19"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix18 fetch rejected (V09-FULL-F18-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix18-evidence:refs/remotes/origin/v09-full-fix18-evidence"').join('true')));
ok('F01-neg wrong remote fix18 ref rejected (V09-FULL-F18-01)',!wfOk(wf.split('refs/heads/v09-full-fix18-evidence').join('refs/heads/v09-full-fix17-evidence')));
ok('F01-neg wrong fix18 branch tip SHA rejected (V09-FULL-F18-01)',!wfOk(wf.split('test "$evidence_tip18" = "'+FIX18+'"').join('test "$evidence_tip18" = "'+SIBLING18+'"')));
ok('F01-neg delete ancestor_fullfix18=tip18 comparison rejected (V09-FULL-F18-01)',!wfOk(wf.split('test "$ancestor_fullfix18" = "$evidence_tip18"').join('true')));
ok('F01-neg wrong parent=tip18 in install context rejected (V09-FULL-F18-01)',!wfOk(wf.split('test "$ancestor_fullfix18" = "$evidence_tip18"').join('test "$parent" = "$evidence_tip18"')));
ok('F01-neg delete checkout ancestor18_checkout=tip18 comparison rejected (V09-FULL-F18-01)',!wfOk(wf.replace('test "$ancestor18_checkout" = "$evidence_tip18"','true')));
ok('F01-neg delete tip18 assignment rejected (V09-FULL-F18-01)',!wfOk(wf.split('evidence_tip18="$(git rev-parse refs/remotes/origin/v09-full-fix18-evidence)"').join('true')));
ok('F01-neg fix18 fetch moved after checkout rejected (V09-FULL-F18-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix18-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix18=tip18 comparison moved before fetch rejected (V09-FULL-F18-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix18" = "$evidence_tip18"','git fetch --no-tags origin "+refs/heads/v09-full-fix18-evidence',false)));
ok('F01-neg checkout ancestor18_checkout=tip18 moved before checkout rejected (V09-FULL-F18-01)',!wfOk(moveLine(wf,'test "$ancestor18_checkout" = "$evidence_tip18"','git checkout --detach "$fixed"',false)));
ok('F01-neg delete remote fix17 fetch rejected (V09-FULL-F17-01)',!wfOk(wf.split('git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence:refs/remotes/origin/v09-full-fix17-evidence"').join('true')));
ok('F01-neg wrong remote fix17 ref rejected (V09-FULL-F17-01)',!wfOk(wf.split('refs/heads/v09-full-fix17-evidence').join('refs/heads/v09-full-fix16-evidence')));
ok('F01-neg wrong fix17 branch tip SHA rejected (V09-FULL-F17-01)',!wfOk(wf.split('test "$evidence_tip17" = "'+FIX17+'"').join('test "$evidence_tip17" = "'+SIBLING17+'"')));
ok('F01-neg delete ancestor_fullfix17=tip17 comparison rejected (V09-FULL-F17-01)',!wfOk(wf.split('test "$ancestor_fullfix17" = "$evidence_tip17"').join('true')));
ok('F01-neg wrong parent=tip17 in install context rejected (V09-FULL-F17-01)',!wfOk(wf.split('test "$ancestor_fullfix17" = "$evidence_tip17"').join('test "$parent" = "$evidence_tip17"')));
ok('F01-neg delete checkout ancestor17_checkout=tip17 comparison rejected (V09-FULL-F17-01)',!wfOk(wf.replace('test "$ancestor17_checkout" = "$evidence_tip17"','true')));
ok('F01-neg delete tip17 assignment rejected (V09-FULL-F17-01)',!wfOk(wf.split('evidence_tip17="$(git rev-parse refs/remotes/origin/v09-full-fix17-evidence)"').join('true')));
ok('F01-neg fix17 fetch moved after checkout rejected (V09-FULL-F17-01)',!wfOk(moveLine(wf,'git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence','git checkout --detach "$fixed"',true)));
ok('F01-neg ancestor_fullfix17=tip17 comparison moved before fetch rejected (V09-FULL-F17-01)',!wfOk(moveLine(wf,'test "$ancestor_fullfix17" = "$evidence_tip17"','git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence',false)));
ok('F01-neg checkout ancestor17_checkout=tip17 moved before checkout rejected (V09-FULL-F17-01)',!wfOk(moveLine(wf,'test "$ancestor17_checkout" = "$evidence_tip17"','git checkout --detach "$fixed"',false)));
ok('F01-neg wrong evidence workflow filename fix28 rejected (V09-FULL-F24-01)',!wfOk(wf.split('split-gpt-source/v09-full-fix29-evidence/workflow-full-fix29.yml').join('split-gpt-source/v09-full-fix29-evidence/workflow-full-fix28.yml')));
ok('F01-neg wrong evidence workflow filename fix27 rejected (V09-FULL-F24-01)',!wfOk(wf.split('split-gpt-source/v09-full-fix29-evidence/workflow-full-fix29.yml').join('split-gpt-source/v09-full-fix29-evidence/workflow-full-fix27.yml')));
ok('F01-neg delete blob equality check rejected (V09-FULL-F24-01)',!wfOk(wf.split('test "$installed_blob" = "$evidence_blob"').join('true')));
ok('F01-neg delete evidence_blob assignment rejected (V09-FULL-F24-01)',!wfOk(wf.split('evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v09-full-fix29-evidence/workflow-full-fix29.yml")"').join('true')));
ok('F01-neg delete installed_blob assignment rejected (V09-FULL-F24-01)',!wfOk(wf.split('installed_blob="$(git rev-parse "HEAD:.github/workflows/v09-full-fix29.yml")"').join('true')));
ok('F01-neg wrong installed workflow filename rejected (V09-FULL-F24-01)',!wfOk(wf.split('HEAD:.github/workflows/v09-full-fix29.yml').join('HEAD:.github/workflows/v09-full-fix27.yml')));
ok('F01-neg blob equality moved after checkout rejected (V09-FULL-F24-01)',!wfOk(moveLine(wf,'test "$installed_blob" = "$evidence_blob"','git checkout --detach "$fixed"',true)));
ok('F01-neg wrong comment fetch branch fix29 rejected (F25-DOC-01)',!wfOk(wf.split('# refs/heads/v09-full-fix28-evidence; its tip is asserted EXACTLY =').join('# refs/heads/v09-full-fix29-evidence; its tip is asserted EXACTLY =')));
ok('F01-neg wrong comment fetch branch fix27 rejected (F25-DOC-01)',!wfOk(wf.split('# refs/heads/v09-full-fix28-evidence; its tip is asserted EXACTLY =').join('# refs/heads/v09-full-fix27-evidence; its tip is asserted EXACTLY =')));
ok('F01-neg wrong comment sibling branch fix29 rejected (F25-DOC-01)',!wfOk(wf.split('# ca1d8a6cfba5f977813078b7619a10f802331fd4 (branch v09-full-fix28-sibling-probe,').join('# ca1d8a6cfba5f977813078b7619a10f802331fd4 (branch v09-full-fix29-sibling-probe,')));
ok('F01-neg wrong comment sibling branch fix27 rejected (F25-DOC-01)',!wfOk(wf.split('# ca1d8a6cfba5f977813078b7619a10f802331fd4 (branch v09-full-fix28-sibling-probe,').join('# ca1d8a6cfba5f977813078b7619a10f802331fd4 (branch v09-full-fix27-sibling-probe,')));
ok('F01-neg delete comment fetch branch line rejected (F25-DOC-01)',!wfOk(wf.split('# refs/heads/v09-full-fix28-evidence; its tip is asserted EXACTLY =').join('# its tip is asserted EXACTLY =')));
ok('F01-neg delete comment sibling branch rejected (F25-DOC-01)',!wfOk(wf.split('# ca1d8a6cfba5f977813078b7619a10f802331fd4 (branch v09-full-fix28-sibling-probe,').join('# ca1d8a6cfba5f977813078b7619a10f802331fd4 (')));
// F26-DOC-01: probe self-checks its own F23-01/F24-01 comment
// descriptions (comment lines only, so the constants below cannot
// satisfy the check by themselves) plus wrong-variable/wrong-path
// negatives.
const DOC_F23='  // Retained F23-01: fix23 tip vs ancestor_fullfix23 (install) and';
const DOC_F23B='  // ancestor23_checkout (HEAD^^^^^^, checkout).';
const DOC_F24='  // v09-full-fix29-evidence/workflow-full-fix29.yml) assignments and';
function docOk(s){
  const comments=s.split('\n').filter(l=>l.trim().startsWith('//')).join('\n');
  return comments.includes(DOC_F23)&&comments.includes(DOC_F23B)&&comments.includes(DOC_F24);
}
const selfSrc=fs.readFileSync(__filename,'utf8');
ok('F01 probe F23-01/F24-01 comment descriptions exact (F26-DOC-01)',docOk(selfSrc));
ok('F01-neg wrong F23-01 ancestor variable in probe comment rejected (F26-DOC-01)',!docOk(selfSrc.split(DOC_F23).join(DOC_F23.replace('ancestor_fullfix23','ancestor_fullfix'+'22'))));
ok('F01-neg wrong F23-01 checkout variable in probe comment rejected (F26-DOC-01)',!docOk(selfSrc.split(DOC_F23B).join(DOC_F23B.replace('ancestor23_checkout','ancestor'+'22_checkout'))));
ok('F01-neg wrong F24-01 evidence path in probe comment rejected (F26-DOC-01)',!docOk(selfSrc.split(DOC_F24).join(DOC_F24.replace('v09-full-fix29-evidence','v09-full-fix'+'28-evidence'))));
ok('F01-neg deleted F23-01 probe comment rejected (F26-DOC-01)',!docOk(selfSrc.split(DOC_F23).join('  // Retained F23-01')));
ok('F01-neg deleted F24-01 probe comment rejected (F26-DOC-01)',!docOk(selfSrc.split(DOC_F24).join('  // assignments and')));
const OLDSIB='eb8e36beb5452adb6d40f3f57ba45d965d197ed2';
ok('F01-neg old S06fix4 sibling impersonating rejected',!wfOk(wf.split(S06F4).join(OLDSIB)));
// REFERENCES manifest exact values
const EXPECTED=[
 {stage:'U04',fix:'fix67',sha:'b59e00810ef498c689b4764f8aeb8b99cca0a31d',branch:'v09-u04-fix67-evidence',run:51593712131},
 {stage:'M03',fix:'fix15',sha:'3e271d76443d16a3f67d992bb1f29e77ac173530',branch:'v09-m03-fix15-evidence',run:51686634906},
 {stage:'S06',fix:'fix4',sha:S06F4,branch:'v09-s06-fix4-evidence',run:51702638894}];
const SIBLING_TABLE=[["old_sibling_negative", "eb8e36beb5452adb6d40f3f57ba45d965d197ed2", "v09-s06-fix4-sibling-probe", "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], ["fix1_sibling_negative", "f95be2fb74d4478a92db20bfb07846dfd0bbefd2", "v09-full-fix1-sibling-probe", "1c225a473fc590cc1f150503fa8092910e20044f"], ["fix2_sibling_negative", "c0f5f5f9204745d45374d2f550f41521da8764e9", "v09-full-fix2-sibling-probe", "e05aa94df7981d0268c32c9e385494de77f0c583"], ["fix3_sibling_negative", "c329d71902aad122184615c865bbda45883cd77f", "v09-full-fix3-sibling-probe", "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], ["fix4_sibling_negative", "93966de1c121e6426b99f45b7b2bf48a54b11784", "v09-full-fix4-sibling-probe", "38750f7a173ef8a37d9862d7e49634be3de83caf"], ["fix5_sibling_negative", "ba2b097060d8735a8e813f3036635341ad4b8b6a", "v09-full-fix5-sibling-probe", "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], ["fix6_sibling_negative", "da61ce203dbe907e57ea424766da2f7a19aa51ea", "v09-full-fix6-sibling-probe", "7997d59bd2ad45d5ca2af9fb09d9910801130805"], ["fix7_sibling_negative", "79c986faedc6f4aa8572dcd6c54140a06b813a05", "v09-full-fix7-sibling-probe", "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], ["fix8_sibling_negative", "6f6ce24fb0669f138def468e99dff6c5156bf06f", "v09-full-fix8-sibling-probe", "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], ["fix9_sibling_negative", "0d76674320afdd5fb02c97727a9c81bbfeabed31", "v09-full-fix9-sibling-probe", "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], ["fix10_sibling_negative", "2977c50b9c3d11b264f90441f362a17a6d4b4205", "v09-full-fix10-sibling-probe", "5892bb1010b29e9d4582cc15d04079e3b304904e"], ["fix11_sibling_negative", "4f976b19d6fd01736dade6ff90a9f00ff5402b85", "v09-full-fix11-sibling-probe", "20c26e88e985706b1be9d74fa10055ba54eb04e4"], ["fix12_sibling_negative", "e42013a5e4e62042d2ee558a0f3868d40d2bd02d", "v09-full-fix12-sibling-probe", "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], ["fix13_sibling_negative", "1e06473dda40f681127711d48d2c3813d273ce0e", "v09-full-fix13-sibling-probe", "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], ["fix14_sibling_negative", "5b2a63176558c1771079825c767f321ac1f0a076", "v09-full-fix14-sibling-probe", "ba6085767515af4c1cbe695560397a88cd220fe9"], ["fix15_sibling_negative", "4de7e948bef28db75809cbc6a97db4f2f7317c18", "v09-full-fix15-sibling-probe", "4b229e1bdf99eda02516407222e8112e104c0761"], ["fix16_sibling_negative", "bed59198a71e8fc7677f5b030a3724d4fc922bc2", "v09-full-fix16-sibling-probe", "0b75c08209b081d5df9e9502782518373389a5c0"], ["fix17_sibling_negative", "a62c6af1bfcf53b8261c882cdbc1e0d9dc9c6a32", "v09-full-fix17-sibling-probe", "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], ["fix18_sibling_negative", "6517c0a6610908f07793a88302dff95fed624abc", "v09-full-fix18-sibling-probe", "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], ["fix19_sibling_negative", "8cb7416c2bfc031f8710f1b2e3e31639f4736a19", "v09-full-fix19-sibling-probe", "24c9dad723420c83d36379782aaff40db21283c6"], ["fix20_sibling_negative", "831eb26147dc5e9e6d526fa27e135752e1085474", "v09-full-fix20-sibling-probe", "028d8aac2c2246f0994e198c871942b31ae65a0b"], ["fix21_sibling_negative", "45849b5151e7e4451e8ad234991a63b92de51ab9", "v09-full-fix21-sibling-probe", "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], ["fix22_sibling_negative", "c066012f0697861fc478ff6118e25e738e665110", "v09-full-fix22-sibling-probe", "1a08604c76d016962485b0b746eade2745f84e2e"], ["fix23_sibling_negative", "3bb16583a312a9dbbf82087906251386bd937561", "v09-full-fix23-sibling-probe", "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], ["fix24_sibling_negative", "1e80485f66e3c676c26f1403babd051a0c9402c3", "v09-full-fix24-sibling-probe", "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], ["fix25_sibling_negative", "ec1540403fe1f6b27fecbdc4b8ad52388902eef6", "v09-full-fix25-sibling-probe", "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], ["fix26_sibling_negative", "569f1763dc69cd5e4995629df1e1321e70aae6cd", "v09-full-fix26-sibling-probe", "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], ["fix27_sibling_negative", "b9eaeab9e0a0dc62e6135a5b33a4bce44c8cbeb3", "v09-full-fix27-sibling-probe", "704607e5f48b87964f21459ac37792e26df1764f"]];
function siblingEntryOk(v,sha,branch,parent){
  return !!v&&v.sha===sha&&v.branch===branch&&v.parent===parent;
}
function refsOk(r){
  try{
    if(r.parent!==FIX28)return false;
    if(!Array.isArray(r.stages)||r.stages.length!==3)return false;
    for(let i=0;i<3;i++){const s=r.stages[i],e=EXPECTED[i];
      if(s.stage!==e.stage||s.fix!==e.fix||s.sha!==e.sha||s.branch!==e.branch||s.audit_run_id!==e.run)return false;
      if(!/^[0-9a-f]{40}$/.test(s.sha))return false;}
    // fix28 sibling + retained V09-FULL-F20-03/F27-REF-01: sibling_negative sha/branch/parent three-field exact
    if(!siblingEntryOk(r.sibling_negative,SIBLING,'v09-full-fix28-sibling-probe',FIX27))return false;
    // historical sibling entries likewise three-field exact
    for(const [key,sha,branch,parent] of SIBLING_TABLE){
      if(!siblingEntryOk(r[key],sha,branch,parent))return false;
    }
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
ok('F02u references full-fix19 sibling pinned',!!refs.fix19_sibling_negative&&refs.fix19_sibling_negative.sha===SIBLING19);
ok('F02v references full-fix20 sibling pinned',!!refs.fix20_sibling_negative&&refs.fix20_sibling_negative.sha===SIBLING20);
ok('F02w references full-fix21 sibling pinned',!!refs.fix21_sibling_negative&&refs.fix21_sibling_negative.sha===SIBLING21);
ok('F02x references full-fix22 sibling pinned',!!refs.fix22_sibling_negative&&refs.fix22_sibling_negative.sha===SIBLING22);
ok('F02y references full-fix23 sibling pinned',!!refs.fix23_sibling_negative&&refs.fix23_sibling_negative.sha===SIBLING23);
ok('F02z references full-fix24 sibling pinned',!!refs.fix24_sibling_negative&&refs.fix24_sibling_negative.sha===SIBLING24);
ok('F02aa references full-fix25 sibling pinned',!!refs.fix25_sibling_negative&&refs.fix25_sibling_negative.sha===SIBLING25);
ok('F02ab references full-fix26 sibling pinned',!!refs.fix26_sibling_negative&&refs.fix26_sibling_negative.sha===SIBLING26);
ok('F02ac references full-fix27 sibling pinned',!!refs.fix27_sibling_negative&&refs.fix27_sibling_negative.sha===SIBLING27);
const mut=JSON.parse(JSON.stringify(refs));mut.stages[0].sha=SIBLING;
ok('F02-neg sibling SHA in U04 reference rejected',!refsOk(mut));
const mut2=JSON.parse(JSON.stringify(refs));mut2.stages[2].audit_run_id=51686634906;
ok('F02-neg wrong run ID rejected',!refsOk(mut2));
const mut3=JSON.parse(JSON.stringify(refs));mut3.stages.pop();
ok('F02-neg missing stage rejected',!refsOk(mut3));
// fix28 sibling metadata three-field mutate negatives (F20-03/F27-REF-01 retained for historical)
const mut4=JSON.parse(JSON.stringify(refs));mut4.sibling_negative.branch='v09-full-fix27-sibling-probe';
ok('F02-neg sibling_negative wrong branch rejected (V09-FULL-F28-02)',!refsOk(mut4));
const mut5=JSON.parse(JSON.stringify(refs));mut5.sibling_negative.parent=FIX28;
ok('F02-neg sibling_negative wrong parent rejected (V09-FULL-F28-02)',!refsOk(mut5));
const mut6=JSON.parse(JSON.stringify(refs));mut6.sibling_negative.sha=SIBLING27;
ok('F02-neg sibling_negative wrong sha rejected (V09-FULL-F28-02)',!refsOk(mut6));
const mut7=JSON.parse(JSON.stringify(refs));mut7.fix20_sibling_negative.branch='v09-full-fix21-sibling-probe';
ok('F02-neg historical sibling wrong branch rejected (V09-FULL-F20-03)',!refsOk(mut7));
const mut8=JSON.parse(JSON.stringify(refs));mut8.fix1_sibling_negative.parent=FIX19;
ok('F02-neg historical sibling wrong parent rejected (V09-FULL-F20-03)',!refsOk(mut8));
const mut9=JSON.parse(JSON.stringify(refs));mut9.fix21_sibling_negative.sha=SIBLING;
ok('F02-neg historical sibling wrong sha rejected (V09-FULL-F20-03)',!refsOk(mut9));
const mut10=JSON.parse(JSON.stringify(refs));delete mut10.old_sibling_negative;
ok('F02-neg missing historical sibling entry rejected (V09-FULL-F20-03)',!refsOk(mut10));
const mut11=JSON.parse(JSON.stringify(refs));delete mut11.sibling_negative.branch;
ok('F02-neg sibling_negative missing branch rejected (V09-FULL-F28-02)',!refsOk(mut11));
// F27-REF-01: fix25_sibling_negative three-field mutate negatives
const mut12=JSON.parse(JSON.stringify(refs));mut12.fix25_sibling_negative.branch='v09-full-fix26-sibling-probe';
ok('F02-neg fix25 sibling wrong branch rejected (F27-REF-01)',!refsOk(mut12));
const mut13=JSON.parse(JSON.stringify(refs));mut13.fix25_sibling_negative.parent=FIX25;
ok('F02-neg fix25 sibling wrong parent rejected (F27-REF-01)',!refsOk(mut13));
const mut14=JSON.parse(JSON.stringify(refs));mut14.fix25_sibling_negative.sha=SIBLING26;
ok('F02-neg fix25 sibling wrong sha rejected (F27-REF-01)',!refsOk(mut14));
const mut15=JSON.parse(JSON.stringify(refs));delete mut15.fix25_sibling_negative;
ok('F02-neg fix25 sibling entry missing rejected (F27-REF-01)',!refsOk(mut15));
const mut16=JSON.parse(JSON.stringify(refs));mut16.fix26_sibling_negative.branch='v09-full-fix27-sibling-probe';
ok('F02-neg fix26 sibling wrong branch rejected (F27-REF-01)',!refsOk(mut16));
const mut17=JSON.parse(JSON.stringify(refs));mut17.fix26_sibling_negative.parent=FIX26;
ok('F02-neg fix26 sibling wrong parent rejected (F27-REF-01)',!refsOk(mut17));
const mut18=JSON.parse(JSON.stringify(refs));mut18.fix26_sibling_negative.sha=SIBLING;
ok('F02-neg fix26 sibling wrong sha rejected (F27-REF-01)',!refsOk(mut18));
const mut19=JSON.parse(JSON.stringify(refs));mut19.fix27_sibling_negative.branch='v09-full-fix28-sibling-probe';
ok('F02-neg fix27 sibling wrong branch rejected (F27-REF-01)',!refsOk(mut19));
const mut20=JSON.parse(JSON.stringify(refs));mut20.fix27_sibling_negative.parent=FIX27;
ok('F02-neg fix27 sibling wrong parent rejected (F27-REF-01)',!refsOk(mut20));
const mut21=JSON.parse(JSON.stringify(refs));mut21.fix27_sibling_negative.sha=SIBLING;
ok('F02-neg fix27 sibling wrong sha rejected (F27-REF-01)',!refsOk(mut21));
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
