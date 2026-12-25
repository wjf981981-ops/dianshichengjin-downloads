'use strict';
// V10 fix18 slim probe. F10-FIX17-PROBE-01: diagCompleteOk
// locks the ACTUAL diag_complete() logic -- splitlines()
// per line, pos=0, line.find(field, pos), pos advances past
// each field, True only when all seven fields appear in
// order on ONE line. Semantic mutations rejected: fields
// split across two lines, adjacent fields swapped, pos
// advance deleted, global out.find(field) search.
// F10-FIX16-DIAG-01 retained: fail_full appends the full
// seven-field DIAG unless diag_complete() confirms all
// seven fields command/args/status/signal/error/stdout/
// stderr in order on one line; incomplete output
// unconditionally gets the complete DIAG. Negatives:
// untracked file name containing "DIAG command=" spoof in
// porcelain output, per-field deletion mutations of
// DIAG_FIELDS, diag_complete deleted / old lone-substring
// check restored.
// F10-FIX15-DIAG-01 retained: rerun_v10.py every subprocess
// failure branch prints the COMPLETE out untruncated (no
// last-line-only, no [:120]/[:200] slice, probe-locked);
// git failure, test-script failure and Python/Git-missing
// negatives verify the FINAL output carries all seven
// diagnostic fields.
// F10-FIX14-WIN-01 retained: every text open() explicit
// encoding='utf-8'; workflow pins Python 3.12.7 via
// actions/setup-python on BOTH runners, V10_PYTHON=python
// single interpreter entry, probe resolves V10_PYTHON
// exclusively when set and otherwise probes python3/python
// by --version; Windows UTF-8/missing-Python negatives;
// self-test still exit0 + V10 NOT CLOSED + BLOCKED.
// F10-FIX13-PROBE-01 retained: DOC_BANNED independent fixed
// canonical list exact content/count/order, negatives retained.
// Doc history only; REPORT/GPT-PACKET still NO-GO in full.
// Identity binding extended: v10-fix17 own SHA a713cb6c4cea0bdd35712f560727d82c82a8d7fa bound --
// remote refs/heads/v10-fix17-evidence fetched, tip asserted
// EXACTLY = v10-fix17 SHA, compared against parent
// (parent=HEAD^^=v10-fix17) install and fixed (fixed=HEAD^)
// after checkout, five steps exact order, fetch-depth 67,
// thirty generations (v10-fix17, v10-fix16, v10-fix15, v10-fix14, v10-fix13, v10-fix12, v10-fix11, v10-fix10,
// v10-fix9, v10-fix8, v10-fix7, v10-fix6, v10-fix5, v10-fix4, v10-fix3, v10-fix2, v10-fix1, full-fix29..full-fix17)
// fetch/tip/compare exact order, per-caret exact SHA
// install+checkout, cat-file per level; probe locks order +
// delete/wrong-gen/flip mutations, and install fixed=tip
// (wrong generation) is rejected.
// Evidence status text snapshot-worded (retained).
// Real sibling actual-rejection path retained, extended:
// 96468b80a0b92781177d190f6dc63c484b1d0b3d (sibling of v10-fix17, parent=v10-fix16),
// 5dfd1f6594ce818d28715c9a1f073bf82658a274 (sibling of v10-fix16, parent=v10-fix15),
// 075b98d1ef60e469006b3986936f60570b94f798 (sibling of v10-fix15, parent=v10-fix14),
// 4f86cfb886810d0e98e67249eb8b5250c96fa277 (sibling of v10-fix14, parent=v10-fix13),
// 7d2814b6fcfd3790f7589cddccf1723c7134b030 (sibling of v10-fix13, parent=v10-fix12),
// 9df4d098eeb904ede2c0cedeb31e94314593c117 (sibling of v10-fix12, parent=v10-fix11),
// bf0a93c1760f9020807088ee4219d3050345c9f3 (sibling of v10-fix11, parent=v10-fix10),
// e4764b07ed0e81067c3e8444b5ddec5c998dada3 (sibling of v10-fix10, parent=v10-fix9),
// 3b6523f4c2c5d37483140fa55cb3719f75e9867b (sibling of v10-fix9, parent=v10-fix8),
// 5c9fc8de (sibling of v10-fix8, parent=v10-fix7),
// c4bf0913 (sibling of v10-fix7, parent=v10-fix6),
// 66ac0c25 (sibling of v10-fix6, parent=v10-fix5),
// 9ad9e068 (sibling of v10-fix5, parent=v10-fix4),
// af35c1e3 (sibling of v10-fix4, parent=v10-fix3),
// de6f1f95 (sibling of v10-fix3, parent=v10-fix2),
// 29dfbc43 (sibling of v10-fix2), bb7790d5 (sibling of
// v10-fix1), ca1d8a6c (sibling of full-fix28): sibling branch
// fetched, tip/parent asserted EXACTLY, parent compared to
// real ancestor/tip, replacement identity actually rejected;
// probe locks exact command order and delete/wrong-SHA/
// wrong-branch/wrong-parent/flipped-rejection mutations
// (occurrence-aware); REFERENCES three-field exact for all.
// evidence_blob is THIS package file split-gpt-source/
// v10-fix18-evidence/workflow-v10-fix18.yml. 834 retained.
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const E=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
let pass=0,fail=0;
const ok=(id,c)=>{if(c){pass++;console.log('PASS '+id);}else{fail++;console.log('FAIL '+id);}};
const wf=fs.readFileSync(path.join(E,'workflow-v10-fix18.yml'),'utf8');
const refs=JSON.parse(fs.readFileSync(path.join(E,'REFERENCES.json'),'utf8'));
const sum=JSON.parse(fs.readFileSync(path.join(E,'mapping834','834-mapping-summary.json'),'utf8'));
const doc=fs.readFileSync(path.join(E,'v10','V10-REPRODUCE.md'),'utf8');
const rerunSrc=fs.readFileSync(path.join(E,'v10','rerun_v10.py'),'utf8');
const V10F17='a713cb6c4cea0bdd35712f560727d82c82a8d7fa';
const V10F16='1a27be9eb33d1048200f5f4a2545c4e03ce1b613';
const V10F15='7711eedf82f301aaf9395b937fbd5b31f562f827';
const V10F14='496f645e913787912f12b92931947cfd0b5ebe49';
const V10F13='a6b24cba2d824f6375cc3c3465156e835a795c71';
const V10F12='06b0a63b08ab007289074e822c872839d4f29a0f';
const V10F11='5a0d3523127cb735d93cf907b46b0eca47dbd2e1';
const V10F10='6ff3438dc6629f7256376057e1c25dcd1d5010f7';
const V10F9='078b84405cd073a629dc6eecea9d235d033b7320';
const V10F8='630b2365decabaadc8a2ced318a7dd38aad047d3';
const V10F7='48fe31f2d410eb432cb55419aa74fac951fe69a3';
const V10F6='a44dc02474708899983e8665491550f8ef3dd415';
const V10F5='e666392d69adb136bc24f7db5ce4e66bc6de2bd1';
const V10F4='1e9c0f83806043e54dbec3633323d577041b684c';
const V10F3='4b884cc1fa3623dfaf38d286257bfc79f7d7cf52';
const V10F2='ce846c8a78912254745455f4c21357db6b67beca';
const V10F1='897092bfefd60af79a7c30278cc3055fc62b6776';
const BB='bb7790d5302a732af900f3e4eedc635712c47089';
const CA='ca1d8a6cfba5f977813078b7619a10f802331fd4';
const SD='7d2814b6fcfd3790f7589cddccf1723c7134b030';
const SF='4f86cfb886810d0e98e67249eb8b5250c96fa277';
const GS='075b98d1ef60e469006b3986936f60570b94f798';
const HS='5dfd1f6594ce818d28715c9a1f073bf82658a274';
const NS='96468b80a0b92781177d190f6dc63c484b1d0b3d';
const DOC_BANNED_CANONICAL=['结论','状态','NO-GO','未闭合','FAIL','BLOCKED','当前阻塞','唯一阻塞','待修复','阻塞','未关闭','未解决','已通过','签字','放行','禁装','PASS','UNTESTED','EXPECTED_REJECTION','sole blocker','current blocker','status','conclusion','unclosed','pending','not closed','V10 NOT CLOSED'];
const ND='9df4d098eeb904ede2c0cedeb31e94314593c117';
const BF='bf0a93c1760f9020807088ee4219d3050345c9f3';
const ER='e4764b07ed0e81067c3e8444b5ddec5c998dada3';
const TB='3b6523f4c2c5d37483140fa55cb3719f75e9867b';
const FC='5c9fc8dea1aab4465bd061504a42625650c4fa05';
const CB='c4bf09130645c95f02ea3a3a2ebc3ba3291b3618';
const SG='66ac0c2515727eaacd36cf473a20fb9bfd4a39a0';
const NN='9ad9e068e7baaaeee08937d80379072eef370ba1';
const AF='af35c1e3b18c2d9cc500c798e4566f0cfaee6408';
const DE='de6f1f956656edc3794c7131b1dd964097ccdeeb';
const S29='29dfbc43d2565df206151c511de61e76ad547347';
const GENS=[["v10fix17", "a713cb6c4cea0bdd35712f560727d82c82a8d7fa", "v10-fix17-evidence", "evidence_tip", "parent", "fixed"], ["v10fix16", "1a27be9eb33d1048200f5f4a2545c4e03ce1b613", "v10-fix16-evidence", "evidence_tip_v10fix16", "ancestor_v10fix16", "parent"], ["v10fix15", "7711eedf82f301aaf9395b937fbd5b31f562f827", "v10-fix15-evidence", "evidence_tip_v10fix15", "ancestor_v10fix15", "ancestor_v10fix15_checkout"], ["v10fix14", "496f645e913787912f12b92931947cfd0b5ebe49", "v10-fix14-evidence", "evidence_tip_v10fix14", "ancestor_v10fix14", "ancestor_v10fix14_checkout"], ["v10fix13", "a6b24cba2d824f6375cc3c3465156e835a795c71", "v10-fix13-evidence", "evidence_tip_v10fix13", "ancestor_v10fix13", "ancestor_v10fix13_checkout"], ["v10fix12", "06b0a63b08ab007289074e822c872839d4f29a0f", "v10-fix12-evidence", "evidence_tip_v10fix12", "ancestor_v10fix12", "ancestor_v10fix12_checkout"], ["v10fix11", "5a0d3523127cb735d93cf907b46b0eca47dbd2e1", "v10-fix11-evidence", "evidence_tip_v10fix11", "ancestor_v10fix11", "ancestor_v10fix11_checkout"], ["v10fix10", "6ff3438dc6629f7256376057e1c25dcd1d5010f7", "v10-fix10-evidence", "evidence_tip_v10fix10", "ancestor_v10fix10", "ancestor_v10fix10_checkout"], ["v10fix9", "078b84405cd073a629dc6eecea9d235d033b7320", "v10-fix9-evidence", "evidence_tip_v10fix9", "ancestor_v10fix9", "ancestor_v10fix9_checkout"], ["v10fix8", "630b2365decabaadc8a2ced318a7dd38aad047d3", "v10-fix8-evidence", "evidence_tip_v10fix8", "ancestor_v10fix8", "ancestor_v10fix8_checkout"], ["v10fix7", "48fe31f2d410eb432cb55419aa74fac951fe69a3", "v10-fix7-evidence", "evidence_tip_v10fix7", "ancestor_v10fix7", "ancestor_v10fix7_checkout"], ["v10fix6", "a44dc02474708899983e8665491550f8ef3dd415", "v10-fix6-evidence", "evidence_tip_v10fix6", "ancestor_v10fix6", "ancestor_v10fix6_checkout"], ["v10fix5", "e666392d69adb136bc24f7db5ce4e66bc6de2bd1", "v10-fix5-evidence", "evidence_tip_v10fix5", "ancestor_v10fix5", "ancestor_v10fix5_checkout"], ["v10fix4", "1e9c0f83806043e54dbec3633323d577041b684c", "v10-fix4-evidence", "evidence_tip_v10fix4", "ancestor_v10fix4", "ancestor_v10fix4_checkout"], ["v10fix3", "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52", "v10-fix3-evidence", "evidence_tip_v10fix3", "ancestor_v10fix3", "ancestor_v10fix3_checkout"], ["v10fix2", "ce846c8a78912254745455f4c21357db6b67beca", "v10-fix2-evidence", "evidence_tip_v10fix2", "ancestor_v10fix2", "ancestor_v10fix2_checkout"], ["v10fix1", "897092bfefd60af79a7c30278cc3055fc62b6776", "v10-fix1-evidence", "evidence_tip_v10fix1", "ancestor_v10fix1", "ancestor_v10fix1_checkout"], ["fullfix29", "f63747581e6923d7c433d5223711ffd9bb418c5b", "v09-full-fix29-evidence", "evidence_tip29", "ancestor_fullfix29", "ancestor29_checkout"], ["fullfix28", "9ddbd113358362a40890dc050406d330579db535", "v09-full-fix28-evidence", "evidence_tip28", "ancestor_fullfix28", "ancestor28_checkout"], ["fullfix27", "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955", "v09-full-fix27-evidence", "evidence_tip27", "ancestor_fullfix27", "ancestor27_checkout"], ["fullfix26", "704607e5f48b87964f21459ac37792e26df1764f", "v09-full-fix26-evidence", "evidence_tip26", "ancestor_fullfix26", "ancestor26_checkout"], ["fullfix25", "7a3b8d7431c5105ff62596ddabc83a1915df7cad", "v09-full-fix25-evidence", "evidence_tip25", "ancestor_fullfix25", "ancestor25_checkout"], ["fullfix24", "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92", "v09-full-fix24-evidence", "evidence_tip24", "ancestor_fullfix24", "ancestor24_checkout"], ["fullfix23", "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378", "v09-full-fix23-evidence", "evidence_tip23", "ancestor_fullfix23", "ancestor23_checkout"], ["fullfix22", "cc92c4c1d8389317e1a3540537b028ec59ce52ef", "v09-full-fix22-evidence", "evidence_tip22", "ancestor_fullfix22", "ancestor22_checkout"], ["fullfix21", "1a08604c76d016962485b0b746eade2745f84e2e", "v09-full-fix21-evidence", "evidence_tip21", "ancestor_fullfix21", "ancestor21_checkout"], ["fullfix20", "33b526c139c8734a08f31f6fa8eedf1885e66dd2", "v09-full-fix20-evidence", "evidence_tip20", "ancestor_fullfix20", "ancestor20_checkout"], ["fullfix19", "028d8aac2c2246f0994e198c871942b31ae65a0b", "v09-full-fix19-evidence", "evidence_tip19", "ancestor_fullfix19", "ancestor19_checkout"], ["fullfix18", "24c9dad723420c83d36379782aaff40db21283c6", "v09-full-fix18-evidence", "evidence_tip18", "ancestor_fullfix18", "ancestor18_checkout"], ["fullfix17", "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf", "v09-full-fix17-evidence", "evidence_tip17", "ancestor_fullfix17", "ancestor17_checkout"]];
const INSTALL=[["parent", 2, "a713cb6c4cea0bdd35712f560727d82c82a8d7fa"], ["ancestor_v10fix16", 3, "1a27be9eb33d1048200f5f4a2545c4e03ce1b613"], ["ancestor_v10fix15", 4, "7711eedf82f301aaf9395b937fbd5b31f562f827"], ["ancestor_v10fix14", 5, "496f645e913787912f12b92931947cfd0b5ebe49"], ["ancestor_v10fix13", 6, "a6b24cba2d824f6375cc3c3465156e835a795c71"], ["ancestor_v10fix12", 7, "06b0a63b08ab007289074e822c872839d4f29a0f"], ["ancestor_v10fix11", 8, "5a0d3523127cb735d93cf907b46b0eca47dbd2e1"], ["ancestor_v10fix10", 9, "6ff3438dc6629f7256376057e1c25dcd1d5010f7"], ["ancestor_v10fix9", 10, "078b84405cd073a629dc6eecea9d235d033b7320"], ["ancestor_v10fix8", 11, "630b2365decabaadc8a2ced318a7dd38aad047d3"], ["ancestor_v10fix7", 12, "48fe31f2d410eb432cb55419aa74fac951fe69a3"], ["ancestor_v10fix6", 13, "a44dc02474708899983e8665491550f8ef3dd415"], ["ancestor_v10fix5", 14, "e666392d69adb136bc24f7db5ce4e66bc6de2bd1"], ["ancestor_v10fix4", 15, "1e9c0f83806043e54dbec3633323d577041b684c"], ["ancestor_v10fix3", 16, "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52"], ["ancestor_v10fix2", 17, "ce846c8a78912254745455f4c21357db6b67beca"], ["ancestor_v10fix1", 18, "897092bfefd60af79a7c30278cc3055fc62b6776"], ["ancestor_fullfix29", 19, "f63747581e6923d7c433d5223711ffd9bb418c5b"], ["ancestor_fullfix28", 20, "9ddbd113358362a40890dc050406d330579db535"], ["ancestor_fullfix27", 21, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], ["ancestor_fullfix26", 22, "704607e5f48b87964f21459ac37792e26df1764f"], ["ancestor_fullfix25", 23, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], ["ancestor_fullfix24", 24, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], ["ancestor_fullfix23", 25, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], ["ancestor_fullfix22", 26, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], ["ancestor_fullfix21", 27, "1a08604c76d016962485b0b746eade2745f84e2e"], ["ancestor_fullfix20", 28, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], ["ancestor_fullfix19", 29, "028d8aac2c2246f0994e198c871942b31ae65a0b"], ["ancestor_fullfix18", 30, "24c9dad723420c83d36379782aaff40db21283c6"], ["ancestor_fullfix17", 31, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], ["ancestor_fullfix16", 32, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], ["ancestor_fullfix15", 33, "0b75c08209b081d5df9e9502782518373389a5c0"], ["ancestor_fullfix14", 34, "4b229e1bdf99eda02516407222e8112e104c0761"], ["ancestor_fullfix13", 35, "ba6085767515af4c1cbe695560397a88cd220fe9"], ["ancestor_fullfix12", 36, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], ["ancestor_fullfix11", 37, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], ["ancestor_fullfix10", 38, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], ["ancestor_fullfix9", 39, "5892bb1010b29e9d4582cc15d04079e3b304904e"], ["ancestor_fullfix8", 40, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], ["ancestor_fullfix7", 41, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], ["ancestor_fullfix6", 42, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], ["ancestor_fullfix5", 43, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], ["ancestor_fullfix4", 44, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], ["ancestor_fullfix3", 45, "38750f7a173ef8a37d9862d7e49634be3de83caf"], ["ancestor_fullfix2", 46, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], ["ancestor_fullfix1", 47, "e05aa94df7981d0268c32c9e385494de77f0c583"], ["ancestor_s06fix4", 48, "1c225a473fc590cc1f150503fa8092910e20044f"], ["ancestor_s06fix3", 49, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], ["ancestor_s06fix2", 50, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], ["ancestor_s06fix1", 51, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], ["ancestor_fix15", 52, "3e271d76443d16a3f67d992bb1f29e77ac173530"], ["ancestor_fix14", 53, "55233f519b7eed22ce803e076ecafac9f3091214"], ["ancestor_fix13", 54, "c42851712230e36cc4036dd576d684598f6f7fa1"], ["ancestor_fix12", 55, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], ["ancestor_fix11", 56, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], ["ancestor_fix10", 57, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], ["ancestor_fix9", 58, "fab3c50fac3c90179190c9199dbd872660ec8b19"], ["ancestor_fix8", 59, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], ["ancestor_fix7", 60, "da3a2e74149a0685c53dde3d9712d77819843ef4"], ["ancestor_fix6", 61, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], ["ancestor_fix5", 62, "c87429c860a3f673359c8b4793de4e4c612437ce"], ["ancestor_fix4", 63, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], ["ancestor_fix3", 64, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], ["ancestor_fix2", 65, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], ["ancestor_fix1", 66, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CHECKOUT=[[1, "a713cb6c4cea0bdd35712f560727d82c82a8d7fa"], [2, "1a27be9eb33d1048200f5f4a2545c4e03ce1b613"], [3, "7711eedf82f301aaf9395b937fbd5b31f562f827"], [4, "496f645e913787912f12b92931947cfd0b5ebe49"], [5, "a6b24cba2d824f6375cc3c3465156e835a795c71"], [6, "06b0a63b08ab007289074e822c872839d4f29a0f"], [7, "5a0d3523127cb735d93cf907b46b0eca47dbd2e1"], [8, "6ff3438dc6629f7256376057e1c25dcd1d5010f7"], [9, "078b84405cd073a629dc6eecea9d235d033b7320"], [10, "630b2365decabaadc8a2ced318a7dd38aad047d3"], [11, "48fe31f2d410eb432cb55419aa74fac951fe69a3"], [12, "a44dc02474708899983e8665491550f8ef3dd415"], [13, "e666392d69adb136bc24f7db5ce4e66bc6de2bd1"], [14, "1e9c0f83806043e54dbec3633323d577041b684c"], [15, "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52"], [16, "ce846c8a78912254745455f4c21357db6b67beca"], [17, "897092bfefd60af79a7c30278cc3055fc62b6776"], [18, "f63747581e6923d7c433d5223711ffd9bb418c5b"], [19, "9ddbd113358362a40890dc050406d330579db535"], [20, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], [21, "704607e5f48b87964f21459ac37792e26df1764f"], [22, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], [23, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], [24, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], [25, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], [26, "1a08604c76d016962485b0b746eade2745f84e2e"], [27, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], [28, "028d8aac2c2246f0994e198c871942b31ae65a0b"], [29, "24c9dad723420c83d36379782aaff40db21283c6"], [30, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], [31, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], [32, "0b75c08209b081d5df9e9502782518373389a5c0"], [33, "4b229e1bdf99eda02516407222e8112e104c0761"], [34, "ba6085767515af4c1cbe695560397a88cd220fe9"], [35, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], [36, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], [37, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], [38, "5892bb1010b29e9d4582cc15d04079e3b304904e"], [39, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], [40, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], [41, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], [42, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], [43, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], [44, "38750f7a173ef8a37d9862d7e49634be3de83caf"], [45, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], [46, "e05aa94df7981d0268c32c9e385494de77f0c583"], [47, "1c225a473fc590cc1f150503fa8092910e20044f"], [48, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], [49, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], [50, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], [51, "3e271d76443d16a3f67d992bb1f29e77ac173530"], [52, "55233f519b7eed22ce803e076ecafac9f3091214"], [53, "c42851712230e36cc4036dd576d684598f6f7fa1"], [54, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], [55, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], [56, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], [57, "fab3c50fac3c90179190c9199dbd872660ec8b19"], [58, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], [59, "da3a2e74149a0685c53dde3d9712d77819843ef4"], [60, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], [61, "c87429c860a3f673359c8b4793de4e4c612437ce"], [62, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], [63, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], [64, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], [65, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CATFILE=[[1, "v10-fix18-evidence"], [2, "v10-fix17-evidence"], [3, "v10-fix16-evidence"], [4, "v10-fix15-evidence"], [5, "v10-fix14-evidence"], [6, "v10-fix13-evidence"], [7, "v10-fix12-evidence"], [8, "v10-fix11-evidence"], [9, "v10-fix10-evidence"], [10, "v10-fix9-evidence"], [11, "v10-fix8-evidence"], [12, "v10-fix7-evidence"], [13, "v10-fix6-evidence"], [14, "v10-fix5-evidence"], [15, "v10-fix4-evidence"], [16, "v10-fix3-evidence"], [17, "v10-fix2-evidence"], [18, "v10-fix1-evidence"], [19, "v09-full-fix29-evidence"], [20, "v09-full-fix28-evidence"], [21, "v09-full-fix27-evidence"], [22, "v09-full-fix26-evidence"], [23, "v09-full-fix25-evidence"], [24, "v09-full-fix24-evidence"], [25, "v09-full-fix23-evidence"], [26, "v09-full-fix22-evidence"], [27, "v09-full-fix21-evidence"], [28, "v09-full-fix20-evidence"], [29, "v09-full-fix19-evidence"], [30, "v09-full-fix18-evidence"], [31, "v09-full-fix17-evidence"], [32, "v09-full-fix16-evidence"], [33, "v09-full-fix15-evidence"], [34, "v09-full-fix14-evidence"], [35, "v09-full-fix13-evidence"], [36, "v09-full-fix12-evidence"], [37, "v09-full-fix11-evidence"], [38, "v09-full-fix10-evidence"], [39, "v09-full-fix9-evidence"], [40, "v09-full-fix8-evidence"], [41, "v09-full-fix7-evidence"], [42, "v09-full-fix6-evidence"], [43, "v09-full-fix5-evidence"], [44, "v09-full-fix4-evidence"], [45, "v09-full-fix3-evidence"], [46, "v09-full-fix2-evidence"], [47, "v09-full-fix1-evidence"]];
const SIBWF=[["bb7790d5", "sibling_v10fix1", "v10-fix1-sibling-probe", "bb7790d5302a732af900f3e4eedc635712c47089", "f63747581e6923d7c433d5223711ffd9bb418c5b", "ancestor_fullfix29", "evidence_tip29", "ancestor_v10fix1", "evidence_tip_v10fix1"], ["ca1d8a6c", "sibling_fullfix28", "v09-full-fix28-sibling-probe", "ca1d8a6cfba5f977813078b7619a10f802331fd4", "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955", "ancestor_fullfix27", "evidence_tip27", "ancestor_fullfix28", "evidence_tip28"], ["29dfbc43", "sibling_v10fix2", "v10-fix2-sibling-probe", "29dfbc43d2565df206151c511de61e76ad547347", "897092bfefd60af79a7c30278cc3055fc62b6776", "ancestor_v10fix1", "evidence_tip_v10fix1", "ancestor_v10fix2", "evidence_tip_v10fix2"], ["de6f1f95", "sibling_v10fix3", "v10-fix3-sibling-probe", "de6f1f956656edc3794c7131b1dd964097ccdeeb", "ce846c8a78912254745455f4c21357db6b67beca", "ancestor_v10fix2", "evidence_tip_v10fix2", "ancestor_v10fix3", "evidence_tip_v10fix3"], ["af35c1e3", "sibling_v10fix4", "v10-fix4-sibling-probe", "af35c1e3b18c2d9cc500c798e4566f0cfaee6408", "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52", "ancestor_v10fix3", "evidence_tip_v10fix3", "ancestor_v10fix4", "evidence_tip_v10fix4"], ["9ad9e068", "sibling_v10fix5", "v10-fix5-sibling-probe", "9ad9e068e7baaaeee08937d80379072eef370ba1", "1e9c0f83806043e54dbec3633323d577041b684c", "ancestor_v10fix4", "evidence_tip_v10fix4", "ancestor_v10fix5", "evidence_tip_v10fix5"], ["66ac0c25", "sibling_v10fix6", "v10-fix6-sibling-probe", "66ac0c2515727eaacd36cf473a20fb9bfd4a39a0", "e666392d69adb136bc24f7db5ce4e66bc6de2bd1", "ancestor_v10fix5", "evidence_tip_v10fix5", "ancestor_v10fix6", "evidence_tip_v10fix6"], ["c4bf0913", "sibling_v10fix7", "v10-fix7-sibling-probe", "c4bf09130645c95f02ea3a3a2ebc3ba3291b3618", "a44dc02474708899983e8665491550f8ef3dd415", "ancestor_v10fix6", "evidence_tip_v10fix6", "ancestor_v10fix7", "evidence_tip_v10fix7"], ["5c9fc8de", "sibling_v10fix8", "v10-fix8-sibling-probe", "5c9fc8dea1aab4465bd061504a42625650c4fa05", "48fe31f2d410eb432cb55419aa74fac951fe69a3", "ancestor_v10fix7", "evidence_tip_v10fix7", "ancestor_v10fix8", "evidence_tip_v10fix8"], ["3b6523f4", "sibling_v10fix9", "v10-fix9-sibling-probe", "3b6523f4c2c5d37483140fa55cb3719f75e9867b", "630b2365decabaadc8a2ced318a7dd38aad047d3", "ancestor_v10fix8", "evidence_tip_v10fix8", "ancestor_v10fix9", "evidence_tip_v10fix9"], ["e4764b07", "sibling_v10fix10", "v10-fix10-sibling-probe", "e4764b07ed0e81067c3e8444b5ddec5c998dada3", "078b84405cd073a629dc6eecea9d235d033b7320", "ancestor_v10fix9", "evidence_tip_v10fix9", "ancestor_v10fix10", "evidence_tip_v10fix10"], ["bf0a93c1", "sibling_v10fix11", "v10-fix11-sibling-probe", "bf0a93c1760f9020807088ee4219d3050345c9f3", "6ff3438dc6629f7256376057e1c25dcd1d5010f7", "ancestor_v10fix10", "evidence_tip_v10fix10", "ancestor_v10fix11", "evidence_tip_v10fix11"], ["9df4d098", "sibling_v10fix12", "v10-fix12-sibling-probe", "9df4d098eeb904ede2c0cedeb31e94314593c117", "5a0d3523127cb735d93cf907b46b0eca47dbd2e1", "ancestor_v10fix11", "evidence_tip_v10fix11", "ancestor_v10fix12", "evidence_tip_v10fix12"], ["7d2814b6", "sibling_v10fix13", "v10-fix13-sibling-probe", "7d2814b6fcfd3790f7589cddccf1723c7134b030", "06b0a63b08ab007289074e822c872839d4f29a0f", "ancestor_v10fix12", "evidence_tip_v10fix12", "ancestor_v10fix13", "evidence_tip_v10fix13"], ["4f86cfb8", "sibling_v10fix14", "v10-fix14-sibling-probe", "4f86cfb886810d0e98e67249eb8b5250c96fa277", "a6b24cba2d824f6375cc3c3465156e835a795c71", "ancestor_v10fix13", "evidence_tip_v10fix13", "ancestor_v10fix14", "evidence_tip_v10fix14"], ["075b98d1", "sibling_v10fix15", "v10-fix15-sibling-probe", "075b98d1ef60e469006b3986936f60570b94f798", "496f645e913787912f12b92931947cfd0b5ebe49", "ancestor_v10fix14", "evidence_tip_v10fix14", "ancestor_v10fix15", "evidence_tip_v10fix15"], ["5dfd1f65", "sibling_v10fix16", "v10-fix16-sibling-probe", "5dfd1f6594ce818d28715c9a1f073bf82658a274", "7711eedf82f301aaf9395b937fbd5b31f562f827", "ancestor_v10fix15", "evidence_tip_v10fix15", "ancestor_v10fix16", "evidence_tip_v10fix16"], ["96468b80", "sibling_v10fix17", "v10-fix17-sibling-probe", "96468b80a0b92781177d190f6dc63c484b1d0b3d", "1a27be9eb33d1048200f5f4a2545c4e03ce1b613", "ancestor_v10fix16", "evidence_tip_v10fix16", "parent", "evidence_tip"]];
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
  const need=['fetch-depth: 67','ubuntu-24.04','windows-2022',
    'uses: actions/setup-python@v5',"python-version: '3.12.7'",
    'V10_PYTHON: python',"PYTHONUTF8: '1'",'"$V10_PYTHON" --version',
    'sys.version_info[:3] == (3, 12, 7)',
    '"$V10_PYTHON" "$E/verify-hashes.py" "$E"',
    'name: v10-fix18-independent-rerun',
    "branches: ['audit/v10-fix18-rerun']",
    'test "$changed" = ".github/workflows/v10-fix18.yml"',
    'installed_blob="$(git rev-parse "HEAD:.github/workflows/v10-fix18.yml")"',
    'evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v10-fix18-evidence/workflow-v10-fix18.yml")"',
    'test "$installed_blob" = "$evidence_blob"',
    'git checkout --detach "$fixed"',
    '# refs/heads/v10-fix17-evidence; its tip is asserted EXACTLY =',
    '# '+BB+' (branch v10-fix1-sibling-probe,',
    '# Historical fix28 sibling '+CA,
    '# '+S29+' (branch v10-fix2-sibling-probe,',
    '# '+DE+' (branch v10-fix3-sibling-probe,',
    '# '+AF+' (branch v10-fix4-sibling-probe,',
    '# '+NN+' (branch v10-fix5-sibling-probe,',
    '# '+SG+' (branch v10-fix6-sibling-probe,',
    '# '+CB+' (branch v10-fix7-sibling-probe,',
    '# '+FC+' (branch v10-fix8-sibling-probe,',
    '# '+TB+' (branch v10-fix9-sibling-probe,',
    '# '+ER+' (branch v10-fix10-sibling-probe,',
    '# '+BF+' (branch v10-fix11-sibling-probe,',
    '# '+ND+' (branch v10-fix12-sibling-probe,',
    '# '+SD+' (branch v10-fix13-sibling-probe,',
    '# '+SF+' (branch v10-fix14-sibling-probe,',
    '# '+GS+' (branch v10-fix15-sibling-probe,',
    '# '+HS+' (branch v10-fix16-sibling-probe,',
    '# '+NS+' (branch v10-fix17-sibling-probe,'];
  for(const n of need) if(!w.includes(n)) return false;
  if(w.includes('fetch-depth: 66')) return false;
  if(w.includes('python3')) return false;
  if((w.match(/actions\/setup-python@v5/g)||[]).length!==1) return false;
  if((w.match(/python-version: '3\.12\.7'/g)||[]).length!==1) return false;
  const co=idx('git checkout --detach "$fixed"');
  if(co<0) return false;
  const firstFetch=idx('git fetch --no-tags origin "+refs/heads/v10-fix17-evidence');
  if(!(idx('# refs/heads/v10-fix17-evidence')>=0&&idx('# refs/heads/v10-fix17-evidence')<firstFetch)) return false;
  if(!(idx('# '+BB)>=0&&idx('# '+BB)<firstFetch)) return false;
  if(!(idx('# Historical fix28 sibling '+CA)>=0&&idx('# Historical fix28 sibling '+CA)<firstFetch)) return false;
  if(!(idx('# '+S29)>=0&&idx('# '+S29)<firstFetch)) return false;
  if(!(idx('# '+DE)>=0&&idx('# '+DE)<firstFetch)) return false;
  if(!(idx('# '+AF)>=0&&idx('# '+AF)<firstFetch)) return false;
  if(!(idx('# '+NN)>=0&&idx('# '+NN)<firstFetch)) return false;
  if(!(idx('# '+SG)>=0&&idx('# '+SG)<firstFetch)) return false;
  if(!(idx('# '+CB)>=0&&idx('# '+CB)<firstFetch)) return false;
  if(!(idx('# '+FC)>=0&&idx('# '+FC)<firstFetch)) return false;
  if(!(idx('# '+TB)>=0&&idx('# '+TB)<firstFetch)) return false;
  if(!(idx('# '+ER)>=0&&idx('# '+ER)<firstFetch)) return false;
  if(!(idx('# '+BF)>=0&&idx('# '+BF)<firstFetch)) return false;
  if(!(idx('# '+ND)>=0&&idx('# '+ND)<firstFetch)) return false;
  if(!(idx('# '+SD)>=0&&idx('# '+SD)<firstFetch)) return false;
  if(!(idx('# '+SF)>=0&&idx('# '+SF)<firstFetch)) return false;
  if(!(idx('# '+GS)>=0&&idx('# '+GS)<firstFetch)) return false;
  if(!(idx('# '+HS)>=0&&idx('# '+HS)<firstFetch)) return false;
  if(!(idx('# '+NS)>=0&&idx('# '+NS)<firstFetch)) return false;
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
  const iIB=idx('installed_blob="$(git rev-parse "HEAD:.github/workflows/v10-fix18.yml")"');
  const iEB=idx('evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v10-fix18-evidence/workflow-v10-fix18.yml")"');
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
  if(!w.includes('! git cat-file -e "HEAD^^:split-gpt-source/v10-fix18-evidence/REPORT.md"')) return false;
  const steps=['test "$(git rev-parse HEAD)" = "$fixed"',
    'fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+V10F17+'"',
    'test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+V10F17+'"'];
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
  for(const [caret,sha] of CHECKOUT.slice(30)){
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
  const i1=l2.findIndex(l=>l.includes('git fetch --no-tags origin "+refs/heads/v10-fix17-evidence'));
  const grp=l2.splice(i1,5);
  const i2=l2.findIndex(l=>l.includes('test "$ancestor_v10fix16" = "$evidence_tip_v10fix16"'));
  l2.splice(i2+1,0,...grp);
  neg('generation order swap v10fix17/v10fix16',l2.join('\n'));
}
// sibling actual-rejection mutations (4f86 + 7d28 + 9df4 + bf0a + e476 + 3b65 + 5c9f + c4bf + 66ac + 9ad9 + af35 + de6f + 29df + bb/ca)
// occurrence-aware: mutate inside each sibling's own block so
// shared parent-compare lines cannot mask a missing check.
function afterAnchor(s,anchor,needle,repl){
  const a=s.indexOf(anchor); if(a<0) return s;
  const i=s.indexOf(needle,a); if(i<0) return s;
  return s.slice(0,i)+repl+s.slice(i+needle.length);
}
function delAfter(s,anchor,needle){
  const a=s.indexOf(anchor); if(a<0) return s;
  const i=s.indexOf(needle,a); if(i<0) return s;
  const ls=s.lastIndexOf('\n',i)+1; let le=s.indexOf('\n',i);
  if(le<0) le=s.length; return s.slice(0,ls)+s.slice(le+1);
}
for(const s of SIBWF){
  const [label,p,br,sha,psha,pvar,ptip,r1,r2]=s;
  const lines=sibLines(s);
  const anchor=lines[0];
  const delIdx=[0,1,3,4,6,7,8,9,10];
  const delNames=['delete fetch','delete tip assign','delete tip assert','delete parent assign','delete parent assert','delete parent compare','delete parent tip compare','delete reject identity','delete reject tip'];
  delIdx.forEach((li,k)=>neg(label+' sibling '+delNames[k],
    li===0?delLine(wf,lines[0]):delAfter(wf,anchor,lines[li])));
  neg(label+' sibling wrong sha',afterAnchor(wf,anchor,lines[3],'test "$'+p+'_tip" = "'+'0'.repeat(40)+'"'));
  neg(label+' sibling wrong branch',afterAnchor(wf,anchor,'refs/heads/'+br+':','refs/heads/'+br+'-wrong:'));
  neg(label+' sibling wrong parent sha',afterAnchor(wf,anchor,lines[6],'test "$'+p+'_parent" = "'+sha+'"'));
  neg(label+' sibling wrong parent var',afterAnchor(wf,anchor,lines[7],'test "$'+p+'_parent" = "$'+r1+'"'));
  neg(label+' sibling wrong parent tip',afterAnchor(wf,anchor,lines[8],'test "$'+p+'_parent" = "$'+r2+'"'));
  neg(label+' sibling flip reject identity',afterAnchor(wf,anchor,lines[9],'test "$'+p+'_tip" = "$'+r1+'"'));
  neg(label+' sibling flip reject tip',afterAnchor(wf,anchor,lines[10],'test "$'+p+'_tip" = "$'+r2+'"'));
}
// identity replacement negatives
neg('tip sibling 96468b80',wf.replace('test "$evidence_tip" = "'+V10F17+'"','test "$evidence_tip" = "'+NS+'"'));
neg('evidence_tip_v10fix16 sibling 5dfd1f65',wf.replace('test "$evidence_tip_v10fix16" = "'+V10F16+'"','test "$evidence_tip_v10fix16" = "'+HS+'"'));
neg('ancestor_v10fix16 sibling 5dfd1f65',wf.replace('test "$ancestor_v10fix16" = "'+V10F16+'"','test "$ancestor_v10fix16" = "'+HS+'"'));
neg('evidence_tip_v10fix15 sibling 075b98d1',wf.replace('test "$evidence_tip_v10fix15" = "'+V10F15+'"','test "$evidence_tip_v10fix15" = "'+GS+'"'));
neg('ancestor_v10fix15 sibling 075b98d1',wf.replace('test "$ancestor_v10fix15" = "'+V10F15+'"','test "$ancestor_v10fix15" = "'+GS+'"'));
neg('evidence_tip_v10fix14 sibling 4f86cfb8',wf.replace('test "$evidence_tip_v10fix14" = "'+V10F14+'"','test "$evidence_tip_v10fix14" = "'+SF+'"'));
neg('ancestor_v10fix14 sibling 4f86cfb8',wf.replace('test "$ancestor_v10fix14" = "'+V10F14+'"','test "$ancestor_v10fix14" = "'+SF+'"'));
neg('evidence_tip_v10fix13 sibling 7d2814b6',wf.replace('test "$evidence_tip_v10fix13" = "'+V10F13+'"','test "$evidence_tip_v10fix13" = "'+SD+'"'));
neg('ancestor_v10fix13 sibling 7d2814b6',wf.replace('test "$ancestor_v10fix13" = "'+V10F13+'"','test "$ancestor_v10fix13" = "'+SD+'"'));
neg('ancestor_v10fix12 sibling 9df4d098',wf.replace('test "$ancestor_v10fix12" = "'+V10F12+'"','test "$ancestor_v10fix12" = "'+ND+'"'));
neg('evidence_tip_v10fix12 sibling 9df4d098',wf.replace('test "$evidence_tip_v10fix12" = "'+V10F12+'"','test "$evidence_tip_v10fix12" = "'+ND+'"'));
neg('ancestor_v10fix11 sibling bf0a93c1',wf.replace('test "$ancestor_v10fix11" = "'+V10F11+'"','test "$ancestor_v10fix11" = "'+BF+'"'));
neg('evidence_tip_v10fix11 sibling bf0a93c1',wf.replace('test "$evidence_tip_v10fix11" = "'+V10F11+'"','test "$evidence_tip_v10fix11" = "'+BF+'"'));
neg('ancestor_v10fix10 sibling e4764b07',wf.replace('test "$ancestor_v10fix10" = "'+V10F10+'"','test "$ancestor_v10fix10" = "'+ER+'"'));
neg('evidence_tip_v10fix10 sibling e4764b07',wf.replace('test "$evidence_tip_v10fix10" = "'+V10F10+'"','test "$evidence_tip_v10fix10" = "'+ER+'"'));
neg('ancestor_v10fix9 sibling 3b6523f4',wf.replace('test "$ancestor_v10fix9" = "'+V10F9+'"','test "$ancestor_v10fix9" = "'+TB+'"'));
neg('evidence_tip_v10fix9 sibling 3b6523f4',wf.replace('test "$evidence_tip_v10fix9" = "'+V10F9+'"','test "$evidence_tip_v10fix9" = "'+TB+'"'));
neg('ancestor_v10fix8 sibling 5c9fc8de',wf.replace('test "$ancestor_v10fix8" = "'+V10F8+'"','test "$ancestor_v10fix8" = "'+FC+'"'));
neg('evidence_tip_v10fix8 sibling 5c9fc8de',wf.replace('test "$evidence_tip_v10fix8" = "'+V10F8+'"','test "$evidence_tip_v10fix8" = "'+FC+'"'));
neg('parent sibling 96468b80',wf.replace('test "$parent" = "'+V10F17+'"','test "$parent" = "'+NS+'"'));
neg('ancestor_v10fix7 sibling c4bf0913',wf.replace('test "$ancestor_v10fix7" = "'+V10F7+'"','test "$ancestor_v10fix7" = "'+CB+'"'));
neg('evidence_tip_v10fix7 sibling c4bf0913',wf.replace('test "$evidence_tip_v10fix7" = "'+V10F7+'"','test "$evidence_tip_v10fix7" = "'+CB+'"'));
neg('ancestor_v10fix6 sibling 66ac0c25',wf.replace('test "$ancestor_v10fix6" = "'+V10F6+'"','test "$ancestor_v10fix6" = "'+SG+'"'));
neg('evidence_tip_v10fix6 sibling 66ac0c25',wf.replace('test "$evidence_tip_v10fix6" = "'+V10F6+'"','test "$evidence_tip_v10fix6" = "'+SG+'"'));
neg('ancestor_v10fix5 sibling 9ad9e068',wf.replace('test "$ancestor_v10fix5" = "'+V10F5+'"','test "$ancestor_v10fix5" = "'+NN+'"'));
neg('evidence_tip_v10fix5 sibling 9ad9e068',wf.replace('test "$evidence_tip_v10fix5" = "'+V10F5+'"','test "$evidence_tip_v10fix5" = "'+NN+'"'));
neg('ancestor_v10fix4 sibling af35c1e3',wf.replace('test "$ancestor_v10fix4" = "'+V10F4+'"','test "$ancestor_v10fix4" = "'+AF+'"'));
neg('evidence_tip_v10fix4 sibling af35c1e3',wf.replace('test "$evidence_tip_v10fix4" = "'+V10F4+'"','test "$evidence_tip_v10fix4" = "'+AF+'"'));
neg('ancestor_v10fix3 sibling de6f1f95',wf.replace('test "$ancestor_v10fix3" = "'+V10F3+'"','test "$ancestor_v10fix3" = "'+DE+'"'));
neg('evidence_tip_v10fix3 sibling de6f1f95',wf.replace('test "$evidence_tip_v10fix3" = "'+V10F3+'"','test "$evidence_tip_v10fix3" = "'+DE+'"'));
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
neg('wrong evidence_blob name',wf.replace('workflow-v10-fix18.yml")"','workflow-v10-fix17.yml")"'));
neg('wrong evidence_blob dir',wf.replace('HEAD^:split-gpt-source/v10-fix18-evidence/workflow-v10-fix18.yml','HEAD^:split-gpt-source/v10-fix17-evidence/workflow-v10-fix18.yml'));
neg('delete blob compare',delLine(wf,'test "$installed_blob" = "$evidence_blob"'));
neg('shallow fetch-depth 51',wf.replace('fetch-depth: 67','fetch-depth: 51'));
neg('python version unpinned',wf.replace("python-version: '3.12.7'","python-version: '3.x'"));
neg('setup-python deleted',delLine(wf,'uses: actions/setup-python@v5'));
neg('V10_PYTHON entry changed',wf.replace('V10_PYTHON: python','V10_PYTHON: python3'));
neg('hashes python3 fallback restored',wf.replace('"$V10_PYTHON" "$E/verify-hashes.py" "$E"','python3 "$E/verify-hashes.py" "$E"'));
neg('python version assert deleted',delLine(wf,'sys.version_info[:3] == (3, 12, 7)'));
neg('single runner',wf.replace('windows-2022','ubuntu-24.04'));
neg('wrong changed path',wf.replace('test "$changed" = ".github/workflows/v10-fix18.yml"','test "$changed" = ".github/workflows/v10-fix2.yml"'));
{
  const steps=['test "$(git rev-parse HEAD)" = "$fixed"','fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+V10F17+'"','test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+V10F17+'"'];
  for(let i=0;i<4;i++){
    const co=wf.indexOf('git checkout --detach');
    const head=wf.slice(0,co),tail=wf.slice(co);
    const a=tail.indexOf(steps[i]),b=tail.indexOf(steps[i+1]);
    neg('five-step swap '+(i+1),head+tail.slice(0,a)+steps[i+1]+tail.slice(a+steps[i].length,b)+steps[i]+tail.slice(b+steps[i+1].length));
  }
}
neg('ancestor caret off-by-one',wf.replace('ancestor_fullfix29="$(git rev-parse HEAD'+'^'.repeat(19)+')"','ancestor_fullfix29="$(git rev-parse HEAD'+'^'.repeat(18)+')"'));
neg('checkout caret off-by-one',wf.replace('ancestor28_checkout="$(git rev-parse HEAD'+'^'.repeat(19)+')"','ancestor28_checkout="$(git rev-parse HEAD'+'^'.repeat(18)+')"'));
neg('cat-file level off-by-one',wf.replace('HEAD'+'^'.repeat(18)+':split-gpt-source/v10-fix1-evidence/REPORT.md','HEAD'+'^'.repeat(17)+':split-gpt-source/v10-fix1-evidence/REPORT.md'));
// REFERENCES three-field
const SIBTABLE={
 sibling_negative:[NS,'v10-fix17-sibling-probe',V10F16],
 fix16_sibling_negative:[HS,'v10-fix16-sibling-probe',V10F15],
 fix15_sibling_negative:[GS,'v10-fix15-sibling-probe',V10F14],
 fix14_sibling_negative:[SF,'v10-fix14-sibling-probe',V10F13],
 fix13_sibling_negative:[SD,'v10-fix13-sibling-probe',V10F12],
 fix12_sibling_negative:[ND,'v10-fix12-sibling-probe',V10F11],
 fix11_sibling_negative:[BF,'v10-fix11-sibling-probe',V10F10],
 fix10_sibling_negative:[ER,'v10-fix10-sibling-probe',V10F9],
 fix9_sibling_negative:[TB,'v10-fix9-sibling-probe',V10F8],
 fix8_sibling_negative:[FC,'v10-fix8-sibling-probe',V10F7],
 fix7_sibling_negative:[CB,'v10-fix7-sibling-probe',V10F6],
 fix6_sibling_negative:[SG,'v10-fix6-sibling-probe',V10F5],
 fix5_sibling_negative:[NN,'v10-fix5-sibling-probe',V10F4],
 fix4_sibling_negative:[AF,'v10-fix4-sibling-probe',V10F3],
 fix3_sibling_negative:[DE,'v10-fix3-sibling-probe',V10F2],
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
  if(r.parent!==V10F17||r.parent_branch!=='v10-fix17-evidence')return false;
  if(r.parent_audit_run_id!==null)return false;
  if(!docBannedOk(r.doc_banned_canonical))return false;
  for(const k in SIBTABLE){const e=r[k];if(!e)return false;
    if(e.sha!==SIBTABLE[k][0]||e.branch!==SIBTABLE[k][1]||e.parent!==SIBTABLE[k][2])return false;}
  const v09=r.stages.find(s=>s.stage==='V09-full');
  if(!v09||v09.sha!=='f63747581e6923d7c433d5223711ffd9bb418c5b'||v09.audit_run_id!==51772054944)return false;
  const v1017=r.stages.find(s=>s.stage==='V10-fix17');
  if(!v1017||v1017.sha!==V10F17||v1017.audit_run_id!==null)return false;
  const v1016=r.stages.find(s=>s.stage==='V10-fix16');
  if(!v1016||v1016.sha!==V10F16||v1016.audit_run_id!==null)return false;
  const v1015=r.stages.find(s=>s.stage==='V10-fix15');
  if(!v1015||v1015.sha!==V10F15||v1015.audit_run_id!==null)return false;
  const v1014=r.stages.find(s=>s.stage==='V10-fix14');
  if(!v1014||v1014.sha!==V10F14||v1014.audit_run_id!==51803078860)return false;
  const v1013=r.stages.find(s=>s.stage==='V10-fix13');
  if(!v1013||v1013.sha!==V10F13||v1013.audit_run_id!==null)return false;
  const v1012=r.stages.find(s=>s.stage==='V10-fix12');
  if(!v1012||v1012.sha!==V10F12||v1012.audit_run_id!==null)return false;
  const v1011=r.stages.find(s=>s.stage==='V10-fix11');
  if(!v1011||v1011.sha!==V10F11||v1011.audit_run_id!==null)return false;
  const v1010=r.stages.find(s=>s.stage==='V10-fix10');
  if(!v1010||v1010.sha!==V10F10||v1010.audit_run_id!==null)return false;
  const v109=r.stages.find(s=>s.stage==='V10-fix9');
  if(!v109||v109.sha!==V10F9||v109.audit_run_id!==null)return false;
  const v108=r.stages.find(s=>s.stage==='V10-fix8');
  if(!v108||v108.sha!==V10F8||v108.audit_run_id!==null)return false;
  const v107=r.stages.find(s=>s.stage==='V10-fix7');
  if(!v107||v107.sha!==V10F7||v107.audit_run_id!==null)return false;
  const v106=r.stages.find(s=>s.stage==='V10-fix6');
  if(!v106||v106.sha!==V10F6||v106.audit_run_id!==null)return false;
  const v105=r.stages.find(s=>s.stage==='V10-fix5');
  if(!v105||v105.sha!==V10F5||v105.audit_run_id!==null)return false;
  const v104=r.stages.find(s=>s.stage==='V10-fix4');
  if(!v104||v104.sha!==V10F4||v104.audit_run_id!==null)return false;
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
{const m=JSON.parse(JSON.stringify(refs));m.parent=NS;ok('neg refs parent sibling 96468',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=HS;ok('neg refs parent sibling 5dfd',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=GS;ok('neg refs parent sibling 075b',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SF;ok('neg refs parent sibling 4f86',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SD;ok('neg refs parent sibling 7d28',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=ND;ok('neg refs parent sibling 9df4',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=BF;ok('neg refs parent sibling bf0a',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=ER;ok('neg refs parent sibling e476',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=TB;ok('neg refs parent sibling 3b65',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=FC;ok('neg refs parent sibling 5c9f',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=CB;ok('neg refs parent sibling c4bf',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SG;ok('neg refs parent sibling 66ac',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=NN;ok('neg refs parent sibling 9ad9',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=AF;ok('neg refs parent sibling af35',!refsOk(m));}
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
for(const needle of ['F10-FIX10-DOC-01','F10-FIX9-DOC-01','F10-FIX7-IDENTITY-01','F10-FIX7-DOC-01','F10-FIX8-IDENTITY-01','F10-FIX8-DOC-01','历史编号保留'])
  ok('doc contains '+needle,doc.includes(needle));
const DOC_BANNED=['结论','状态','NO-GO','未闭合','FAIL','BLOCKED','当前阻塞','唯一阻塞','待修复','阻塞','未关闭','未解决','已通过','签字','放行','禁装','PASS','UNTESTED','EXPECTED_REJECTION','sole blocker','current blocker','status','conclusion','unclosed','pending','not closed','V10 NOT CLOSED'];
// Independent fixed canonical spec (F10-FIX13-PROBE-01): NOT
// derived from DOC_BANNED; exact content/count/order required.
// DOC_BANNED_CANONICAL defined near top (independent fixed spec)
function docBannedOk(list){
  return Array.isArray(list)&&list.length===DOC_BANNED_CANONICAL.length
    &&list.every((w,i)=>w===DOC_BANNED_CANONICAL[i]);}
ok('DOC_BANNED exact canonical content/count/order',docBannedOk(DOC_BANNED));
ok('REFERENCES doc_banned_canonical exact canonical',docBannedOk(refs.doc_banned_canonical));
ok('DOC_BANNED canonical count '+DOC_BANNED_CANONICAL.length,DOC_BANNED.length===DOC_BANNED_CANONICAL.length);
for(let i=0;i<DOC_BANNED_CANONICAL.length;i++){
  const del=DOC_BANNED.slice();del.splice(i,1);
  ok('neg DOC_BANNED delete '+DOC_BANNED_CANONICAL[i],!docBannedOk(del));
  const sub=DOC_BANNED.slice();sub[i]='__tampered__';
  ok('neg DOC_BANNED replace '+DOC_BANNED_CANONICAL[i],!docBannedOk(sub));
}
{const m=DOC_BANNED.slice();const t=m[0];m[0]=m[1];m[1]=t;ok('neg DOC_BANNED reorder first two',!docBannedOk(m));}
{const m=DOC_BANNED.slice().reverse();ok('neg DOC_BANNED reversed order',!docBannedOk(m));}
{const m=DOC_BANNED.concat(['extra']);ok('neg DOC_BANNED added word',!docBannedOk(m));}
{const m=DOC_BANNED.slice(0,-1);ok('neg DOC_BANNED truncated',!docBannedOk(m));}
{const m=DOC_BANNED.slice();m[m.length-1]='V10 CLOSED';ok('neg DOC_BANNED tamper last word',!docBannedOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.doc_banned_canonical.splice(2,1);ok('neg refs doc_banned_canonical delete',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.doc_banned_canonical[0]='__tampered__';ok('neg refs doc_banned_canonical replace',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));const t=m.doc_banned_canonical[0];m.doc_banned_canonical[0]=m.doc_banned_canonical[1];m.doc_banned_canonical[1]=t;ok('neg refs doc_banned_canonical reorder',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));delete m.doc_banned_canonical;ok('neg refs doc_banned_canonical missing',!refsOk(m));}
function docClosed(d){
  const low=d.toLowerCase();
  return d.includes('F10-FIX10-DOC-01 已由 v10-fix11 修复关闭')
  &&d.includes('F10-FIX9-DOC-01 已由 v10-fix10 修复关闭')
  &&d.includes('F10-FIX8-IDENTITY-01 与 F10-FIX8-DOC-01 已由 v10-fix9 修复关闭')
  &&d.includes('F10-FIX7-IDENTITY-01 与 F10-FIX7-DOC-01 已由 v10-fix8 修复关闭')
  &&d.includes('历史编号保留')
  &&DOC_BANNED.every(w=>!low.includes(w.toLowerCase()));}
ok('doc history-only closed markings F10-FIX10/F9/F8/F7, no status wording',docClosed(doc));
ok('neg doc F10 closed marking removed',!docClosed(doc.replace('已由 v10-fix11 修复关闭','待修复')));
ok('neg doc F9 closed marking removed',!docClosed(doc.replace('已由 v10-fix10 修复关闭','待修复')));
ok('neg doc F8 closed record erased',!docClosed(doc.replace('已由 v10-fix9 修复关闭','待修复')));
ok('neg doc F7 closed record erased',!docClosed(doc.replace('已由 v10-fix8 修复关闭','待修复')));
ok('neg doc F10 historical IDs erased',!docClosed(doc.replace(/F10-FIX10-DOC-01/g,'F10-FIX11-DOC-01')));
ok('neg doc F9 historical IDs erased',!docClosed(doc.replace(/F10-FIX9-DOC-01/g,'F10-FIX10-DOC-01')));
ok('neg doc F8 historical IDs erased',!docClosed(doc.replace(/F10-FIX8-(IDENTITY|DOC)-01/g,'F10-FIX9-$1-01')));
ok('neg doc F7 historical IDs erased',!docClosed(doc.replace(/F10-FIX7-(IDENTITY|DOC)-01/g,'F10-FIX8-$1-01')));
for(const w of DOC_BANNED)
  ok('neg doc added status wording '+w,!docClosed(doc+'\n'+w));
ok('neg doc added current sole blocker statement',!docClosed(doc+'\n当前唯一阻塞为 F10-FIX11-DOC-01。'));
ok('neg doc added GPT sole blocker statement',!docClosed(doc+'\nGPT 唯一阻塞 F10-FIX11-DOC-01。'));
ok('neg doc added english sole blocker statement',!docClosed(doc+'\nsole blocker F10-FIX11-DOC-01.'));
ok('neg doc added english current blocker statement',!docClosed(doc+'\ncurrent blocker F10-FIX11-DOC-01.'));
ok('neg doc added conclusion NO-GO statement',!docClosed(doc+'\n结论：V10 未闭合，NO-GO 维持。'));
ok('neg doc added FAIL BLOCKED statement',!docClosed(doc+'\n生成器缺口 FAIL，三版 BLOCKED。'));
const report=fs.readFileSync(path.join(E,'REPORT.md'),'utf8');
const packet=fs.readFileSync(path.join(E,'GPT-PACKET-v10-fix18.md'),'utf8');
ok('report snapshot status wording',report.includes('打包时快照')&&report.includes('以远端回读为准'));
ok('report no stale not-uploaded claim',!report.includes('本地，未上传')&&!report.includes('本地未上传')&&!report.includes('父提交拟')&&!report.includes('父拟'));
ok('packet snapshot status wording',packet.includes('打包时快照')&&packet.includes('以远端回读为准'));
ok('packet no stale not-uploaded claim',!packet.includes('本地未上传')&&!packet.includes('本地，未上传')&&!packet.includes('父拟')&&!packet.includes('分支拟'));
ok('report retains NO-GO and unclosed in full',report.includes('NO-GO')&&report.includes('未闭合')&&report.includes('BLOCKED'));
ok('packet retains NO-GO and unclosed in full',packet.includes('NO-GO')&&packet.includes('未闭合'));
ok('report records fix14 Windows failure run 51803078860',report.includes('51803078860')&&report.includes('F10-FIX14-WIN-01')&&report.includes('PASS=737')&&report.includes('FAIL=1'));
ok('report records F10-FIX17-PROBE-01',report.includes('F10-FIX17-PROBE-01'));
ok('report records F10-FIX16-DIAG-01',report.includes('F10-FIX16-DIAG-01'));
ok('report records F10-FIX15-DIAG-01',report.includes('F10-FIX15-DIAG-01'));
ok('packet records fix14 Windows failure run 51803078860',packet.includes('51803078860')&&packet.includes('F10-FIX14-WIN-01'));
ok('packet records F10-FIX17-PROBE-01',packet.includes('F10-FIX17-PROBE-01'));
ok('packet records F10-FIX16-DIAG-01',packet.includes('F10-FIX16-DIAG-01'));
ok('packet records F10-FIX15-DIAG-01',packet.includes('F10-FIX15-DIAG-01'));
for(const needle of ['FIXED_SHA = "'+V10F17+'"','encoding="utf-8"','sys.executable','DIAG command=%r','--clone-url','--clone-dir','--expected-sha','porcelain','"clone", "--no-local"','"checkout", "--detach"','run-probes.cjs','verify-hashes.py','verify-hashes.cjs','V10 NOT CLOSED'])
  ok('rerun src contains '+needle,rerunSrc.includes(needle));
// F10-FIX14-WIN-01: interpreter resolution. V10_PYTHON (set by
// workflow, pinned Python 3.12.7 both runners) is exclusive;
// without it, probe python3/python by --version. Missing
// Python is an explicit failure with full diagnostics, never
// silently treated as PASS.
function diagOf(cmd,args,r){
  return 'DIAG command='+JSON.stringify(cmd)+' args='+JSON.stringify(args)+
    ' status='+(r?r.status:null)+' signal='+(r?r.signal:null)+
    ' error='+(r&&r.error?String(r.error.stack||r.error):null)+
    ' stdout='+JSON.stringify(r?(r.stdout||''):'')+
    ' stderr='+JSON.stringify(r?(r.stderr||''):'');
}
function resolvePython(env){
  if(env&&env.V10_PYTHON) return env.V10_PYTHON;
  for(const cand of ['python3','python']){
    const r=cp.spawnSync(cand,['--version'],{encoding:'utf8'});
    if(!r.error&&r.status===0) return cand;
  }
  return null;
}
const PYTHON=resolvePython(process.env);
function pyWith(cmd,args){
  const full=[path.join(E,'v10','rerun_v10.py')].concat(args);
  if(!cmd){
    const d=diagOf(null,full,{status:null,signal:null,
      error:new Error('no Python interpreter found (V10_PYTHON unset, python3/python probe failed)'),
      stdout:'',stderr:''});
    return {status:null,out:d,diag:d};
  }
  const r=cp.spawnSync(cmd,full,{encoding:'utf8',
    env:Object.assign({},process.env,{PYTHONUTF8:'1',PYTHONIOENCODING:'utf-8'})});
  const diag=diagOf(cmd,full,r);
  const out=(r.stdout||'')+(r.stderr||'')+(r.error?diag:'');
  return {status:r.status,signal:r.signal,error:r.error||null,out:out,diag:diag};
}
function py(args){ return pyWith(PYTHON,args); }
function pyOk(id,cond,r){
  if(!cond) console.log(r.diag);
  ok(id,cond);
}
{
  const r=py(['--self-test','--evidence-dir',E]);
  pyOk('rerun self-test exit0 + NO-GO',r.status===0&&r.out.includes('V10 NOT CLOSED')&&r.out.includes('BLOCKED'),r);
  const r2=py(['--clone-dir',E]);
  pyOk('rerun clone-dir non-git fail-closed',r2.status===1&&r2.out.includes('FAIL')&&r2.out.includes('V10 NOT CLOSED'),r2);
  const r3=py(['--clone-url','https://example.invalid/x.git']);
  pyOk('rerun clone-url requires dest exit2',r3.status===2,r3);
}
{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'v10fix18-fixture-'));
  const clone=path.join(tmp,'clone');
  const evSub='split-gpt-source/v10-fix17-evidence';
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
  const wrong=py(['--clone-dir',clone,'--expected-sha',V10F17]);
  ok('fixture wrong SHA rejected',wrong.status===1&&wrong.out.includes('!= fixed SHA'));
  fs.writeFileSync(path.join(clone,'dirty.txt'),'x');
  const dirty=py(['--clone-dir',clone,'--expected-sha',head]);
  ok('fixture dirty tree rejected',dirty.status===1&&dirty.out.includes('not clean'));
  fs.rmSync(tmp,{recursive:true,force:true});
}

// ---- F10-FIX14-WIN-01 Windows专项 ----
// (a) rerun_v10.py: every text open() explicit encoding='utf-8'
function rerunEncodingOk(src){
  const opens=[...src.matchAll(/\bopen\(/g)];
  if(opens.length<4) return false;
  for(const m of opens){
    const seg=src.slice(m.index,m.index+260);
    const enc=seg.search(/encoding=["']utf-8["']/);
    if(enc<0) return false;
    const nextOpen=seg.indexOf('open(',5);
    if(nextOpen>=0&&nextOpen<enc) return false;
  }
  return !src.includes('["python3"')&&src.includes('sys.executable');
}
ok('win rerun every text open encoding=utf-8, no python3 argv',rerunEncodingOk(rerunSrc));
{
  let k=0;
  for(const m of rerunSrc.matchAll(/\bopen\(/g)){
    const seg=rerunSrc.slice(m.index,m.index+260);
    const enc=seg.indexOf('encoding="utf-8"');
    if(enc<0) continue;
    const i=m.index+enc;
    const mut=rerunSrc.slice(0,i)+rerunSrc.slice(i+'encoding="utf-8"'.length);
    ok('neg win rerun open encoding removed #'+(++k),!rerunEncodingOk(mut));
  }
  ok('win rerun open count locked',k>=4);
  ok('neg win rerun python3 argv restored',
     !rerunEncodingOk(rerunSrc.replace('sys.executable','"python3"')));
  ok('neg win rerun encoding gbk substituted',
     !rerunEncodingOk(rerunSrc.replace('encoding="utf-8"))','encoding="gbk"))')));
}
// (b) Chinese JSON/MD/27-word UTF-8 byte exactness (strict decode)
function utf8Exact(buf,needles){
  let text;
  try{ text=new TextDecoder('utf-8',{fatal:true}).decode(buf); }
  catch(e){ return false; }
  return needles.every(n=>text.includes(n)&&buf.includes(Buffer.from(n,'utf8')));
}
{
  const refsBuf=fs.readFileSync(path.join(E,'REFERENCES.json'));
  const docBuf=fs.readFileSync(path.join(E,'v10','V10-REPRODUCE.md'));
  const summaryBuf=fs.readFileSync(path.join(E,'mapping834','834-mapping-summary.json'));
  ok('win REFERENCES.json 27-word UTF-8 exact',utf8Exact(refsBuf,DOC_BANNED_CANONICAL));
  ok('win V10-REPRODUCE.md Chinese UTF-8 exact',utf8Exact(docBuf,
    ['历史编号保留','已由 v10-fix11 修复关闭','已由 v10-fix10 修复关闭',
     '已由 v10-fix9 修复关闭','已由 v10-fix8 修复关闭']));
  ok('win 834 summary UTF-8 strict decode',utf8Exact(summaryBuf,['"BLOCKED"']));
  const corrupt=(buf,needle)=>{
    const b=Buffer.from(buf);const nb=Buffer.from(needle,'utf8');
    let i=0;while((i=b.indexOf(nb,i))>=0){b[i]=0x3f;i+=nb.length;}
    return b;};
  for(const w of DOC_BANNED_CANONICAL)
    ok('neg win REFERENCES utf8 corrupted '+w,!utf8Exact(corrupt(refsBuf,w),DOC_BANNED_CANONICAL));
  ok('neg win doc utf8 corrupted 历史编号保留',
     !utf8Exact(corrupt(docBuf,'历史编号保留'),['历史编号保留']));
  const invalid=Buffer.concat([docBuf,Buffer.from([0xff,0xfe])]);
  ok('neg win doc invalid utf8 bytes rejected',!utf8Exact(invalid,['历史编号保留']));
}
// (c) Python missing: explicit failure, full diag, never PASS
{
  const missing=pyWith(path.join(E,'no-such-python-interpreter-xyz'),['--self-test','--evidence-dir',E]);
  ok('win missing python explicit failure not PASS',
     missing.status!==0&&!!missing.error&&
     missing.diag.includes('command=')&&missing.diag.includes('args=')&&
     missing.diag.includes('status=')&&missing.diag.includes('signal=')&&
     missing.diag.includes('error=')&&missing.diag.includes('stdout=')&&
     missing.diag.includes('stderr=')&&!missing.out.includes('V10 NOT CLOSED'));
  const none=pyWith(null,['--self-test']);
  ok('win no interpreter resolved explicit failure',
     none.status===null&&none.diag.includes('no Python interpreter found'));
  ok('win V10_PYTHON exclusive resolution',
     resolvePython({V10_PYTHON:'pinned-python-entry'})==='pinned-python-entry');
  ok('win interpreter resolved for self-test',!!PYTHON);
}
// (d) probe/workflow static: no unconditional python3 anywhere
{
  const selfSrc=fs.readFileSync(__filename,'utf8');
  ok('win probe no unconditional python3 spawn',
     !selfSrc.includes('spawnSync('+"'python3'")&&selfSrc.includes('V10_PYTHON'));
  ok('win workflow no python3',!wf.includes('python3'));
}

// ---- F10-FIX15-DIAG-01 full-output diagnostics ----
// Seven fields must appear in the FINAL output of every
// subprocess failure branch; no truncation anywhere.
function diagFieldsOk(out){
  return ['DIAG command=',' args=',' status=',' signal=',
    ' error=',' stdout=',' stderr='].every(f=>out.includes(f));}
function diagFullOk(src){
  const banned=['[:120]','[:200]','[-1:]','splitlines() or',
    'tail[0]','tail ='];
  if(banned.some(b=>src.includes(b))) return false;
  const need=['def fail_full(','sys.stdout.write(out',
    'DIAG command=%r','fail_full(fail, "not a git work tree: "',
    'fail_full(fail, "HEAD %s != fixed SHA %s"',
    'fail_full(fail, "working tree not clean (porcelain)"',
    'fail_full(fail, "executed %s exit=%d"',
    '"git clone exit=%d"','"checkout fixed SHA exit=%d"'];
  return need.every(n=>src.includes(n));}
ok('diag rerun full-output branches, no truncation',diagFullOk(rerunSrc));
ok('neg diag truncation [:120] restored',!diagFullOk(rerunSrc+'\nx[:120]'));
ok('neg diag truncation [:200] restored',!diagFullOk(rerunSrc+'\nx[:200]'));
ok('neg diag last-line [-1:] restored',!diagFullOk(rerunSrc+'\nx[-1:]'));
ok('neg diag tail slice restored',!diagFullOk(rerunSrc+'\ntail[0]'));
ok('neg diag fail_full deleted',!diagFullOk(rerunSrc.replace('def fail_full(','def fail_gone(')));
ok('neg diag clone branch unhooked',!diagFullOk(rerunSrc.replace('"git clone exit=%d"','"git clone"')));
ok('neg diag checkout branch unhooked',!diagFullOk(rerunSrc.replace('"checkout fixed SHA exit=%d"','"checkout"')));
// ---- F10-FIX16-DIAG-01 seven-field completeness gate ----
// fail_full must confirm ALL seven fields (in order, one
// line) before skipping the append; anything incomplete --
// including a spoofed lone "DIAG command=" -- unconditionally
// gets the complete DIAG appended.
function diagCompleteOk(src){
  const tuple='DIAG_FIELDS = ("DIAG command=", " args=", " status=", " signal=",';
  const tuple2='" error=", " stdout=", " stderr=")';
  if(!src.includes(tuple)||!src.includes(tuple2)) return false;
  if(!src.includes('if not diag_complete(out or ""):')) return false;
  if(src.includes('if "DIAG command=" not in')) return false;
  // F10-FIX17-PROBE-01: lock the ACTUAL logic, exact lines in
  // exact order (comments may sit between def and loop):
  // splitlines per line, pos=0, line.find(field, pos), pos
  // advances past the field, True only via for-else after
  // all seven fields matched in order on ONE line.
  const body=['def diag_complete(out):',
    '    for line in (out or "").splitlines():',
    '        pos = 0',
    '        for field in DIAG_FIELDS:',
    '            i = line.find(field, pos)',
    '            if i < 0:',
    '                break',
    '            pos = i + len(field)',
    '        else:',
    '            return True',
    '    return False'];
  const lines=src.split('\n');
  const di=lines.indexOf(body[0]);
  if(di<0) return false;
  let at=di+1;
  while(at<lines.length&&lines[at].trim().startsWith('#')) at++;
  for(let k=1;k<body.length;k++){
    if(lines[at]!==body[k]) return false;
    at++;
  }
  // no global / pos-less search may substitute for the above
  if(src.includes('out.find(field')) return false;
  if(src.includes('(out or "").find(field')) return false;
  if(src.includes('line.find(field)')) return false;
  if(src.includes('pos = i\n')) return false;
  return true;}
ok('diag seven-field completeness gate exact',diagCompleteOk(rerunSrc));
for(const field of ['"DIAG command=",','" args=",','" status=",','" signal=",','" error=",','" stdout=",','" stderr=")']){
  ok('neg diag field deleted '+field,!diagCompleteOk(rerunSrc.replace(field,'')));
  ok('neg diag field tampered '+field,!diagCompleteOk(rerunSrc.replace(field,'" tampered=",') ));}
ok('neg diag_complete deleted',!diagCompleteOk(rerunSrc.replace('def diag_complete(out):','def diag_gone(out):')));
ok('neg diag old lone-substring check restored',
   !diagCompleteOk(rerunSrc.replace('if not diag_complete(out or ""):','if "DIAG command=" not in (out or ""):')));
ok('neg diag append made conditional on command only',
   !diagCompleteOk(rerunSrc.replace('for field in DIAG_FIELDS:','for field in DIAG_FIELDS[:1]:')));
// F10-FIX17-PROBE-01 semantic mutations of the actual logic
ok('neg diag fields split across two lines accepted',
   !diagCompleteOk(rerunSrc.replace('for line in (out or "").splitlines():',
     'for line in [" ".join((out or "").splitlines())]:')));
ok('neg diag splitlines removed whole-output scan',
   !diagCompleteOk(rerunSrc.replace('for line in (out or "").splitlines():',
     'for line in [(out or "")]:')));
ok('neg diag adjacent fields swapped in tuple',
   !diagCompleteOk(rerunSrc.replace('" args=", " status="','" status=", " args="')));
ok('neg diag pos advance deleted',
   !diagCompleteOk(rerunSrc.replace('            pos = i + len(field)\n','')));
ok('neg diag pos advance without len',
   !diagCompleteOk(rerunSrc.replace('pos = i + len(field)','pos = i')));
ok('neg diag pos reset inside field loop',
   !diagCompleteOk(rerunSrc.replace('i = line.find(field, pos)','pos = 0\n            i = line.find(field, pos)')));
ok('neg diag global out.find search',
   !diagCompleteOk(rerunSrc.replace('i = line.find(field, pos)','i = out.find(field, pos)')));
ok('neg diag pos-less line.find search',
   !diagCompleteOk(rerunSrc.replace('i = line.find(field, pos)','i = line.find(field)')));
ok('neg diag pos init deleted',
   !diagCompleteOk(rerunSrc.replace('        pos = 0\n','')));
ok('neg diag break on missing field deleted',
   !diagCompleteOk(rerunSrc.replace('            if i < 0:\n                break\n','')));
ok('neg diag return True unconditional',
   !diagCompleteOk(rerunSrc.replace('        else:\n            return True','        return True')));
{ // runtime semantics of the real diag_complete()
  const script='import importlib.util,sys;'+
    'spec=importlib.util.spec_from_file_location("rerun_v10",sys.argv[1]);'+
    'm=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);'+
    'one="DIAG command=x args=y status=0 signal=None error=None stdout=a stderr=b";'+
    'two="DIAG command=x args=y status=0 signal=None\\n error=None stdout=a stderr=b";'+
    'swap="DIAG command=x status=0 args=y signal=None error=None stdout=a stderr=b";'+
    'rev=" stderr=b stdout=a error=None signal=None status=0 args=y DIAG command=x";'+
    'print(m.diag_complete(one),m.diag_complete(two),'+
    'm.diag_complete(swap),m.diag_complete(rev),'+
    'm.diag_complete("DIAG command=spoof.txt"))';
  const r=cp.spawnSync(PYTHON,['-c',script,path.join(E,'v10','rerun_v10.py')],
    {encoding:'utf8',env:Object.assign({},process.env,{PYTHONUTF8:'1'})});
  ok('diag_complete runtime same-line ordered only',
     r.status===0&&(r.stdout||'').trim()==='True False False False False');
}
{
  // git failure: clone-url to a nonexistent local repo
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'v10fix18-diag-'));
  const dest=path.join(tmp,'dest');
  const bad=py(['--clone-url',path.join(tmp,'no-such-repo-xyz.git'),'--dest',dest]);
  ok('diag git clone failure exit + seven fields in final output',
     bad.status===1&&bad.out.includes('FAIL git clone exit=')&&
     diagFieldsOk(bad.out)&&bad.out.includes('no-such-repo-xyz'));
  // checkout failure: clone a real local fixture, detach bad SHA
  const src=path.join(tmp,'src'); fs.mkdirSync(src,{recursive:true});
  fs.writeFileSync(path.join(src,'f.txt'),'x');
  const g=(args)=>cp.spawnSync('git',['-C',src].concat(args),{encoding:'utf8'});
  g(['init','-q']);g(['config','user.email','probe@example.invalid']);
  g(['config','user.name','probe']);g(['add','-A']);g(['commit','-qm','fixture']);
  const dest2=path.join(tmp,'dest2');
  const co=py(['--clone-url',src,'--dest',dest2,'--expected-sha','0'.repeat(40)]);
  ok('diag checkout failure exit + seven fields in final output',
     co.status===1&&co.out.includes('FAIL checkout fixed SHA exit=')&&
     diagFieldsOk(co.out)&&co.out.includes('0'.repeat(40)));
  // git missing: PATH without git, python by absolute path
  const absPy=cp.spawnSync(PYTHON,['-c','import sys;print(sys.executable)'],
    {encoding:'utf8'}).stdout.trim();
  const emptyBin=path.join(tmp,'empty-bin'); fs.mkdirSync(emptyBin);
  const r=cp.spawnSync(absPy,[path.join(E,'v10','rerun_v10.py'),
    '--clone-dir',E],{encoding:'utf8',
    env:Object.assign({},process.env,{PATH:emptyBin,PYTHONUTF8:'1'})});
  const out=(r.stdout||'')+(r.stderr||'');
  ok('diag git missing explicit failure + seven fields in final output',
     r.status===1&&out.includes('FAIL not a git work tree')&&
     diagFieldsOk(out)&&out.includes('FileNotFoundError'));
  // test-script failure: long stdout/stderr markers must ALL
  // survive (first/middle/last, beyond any 120/200 slice)
  const clone=path.join(tmp,'clone');
  const evSub='split-gpt-source/v10-fix17-evidence';
  fs.mkdirSync(path.join(clone,evSub),{recursive:true});
  const pad='P'.repeat(300);
  fs.writeFileSync(path.join(clone,evSub,'run-probes.cjs'),
    "console.log('DIAGMARK-FIRST "+pad+"');\n"+
    "console.error('DIAGMARK-MID "+pad+"');\n"+
    "console.log('DIAGMARK-LAST');process.exit(3);\n");
  fs.writeFileSync(path.join(clone,evSub,'verify-hashes.py'),
    "print('checked=1 mismatch=0')\n");
  fs.writeFileSync(path.join(clone,evSub,'verify-hashes.cjs'),
    "console.log('checked=1 mismatch=0');\n");
  const g2=(args)=>cp.spawnSync('git',['-C',clone].concat(args),{encoding:'utf8'});
  g2(['init','-q']);g2(['config','user.email','probe@example.invalid']);
  g2(['config','user.name','probe']);g2(['add','-A']);g2(['commit','-qm','fixture']);
  const head=g2(['rev-parse','HEAD']).stdout.trim();
  const run=py(['--clone-dir',clone,'--expected-sha',head]);
  ok('diag test-script failure full output untruncated + seven fields',
     run.status===1&&run.out.includes('FAIL executed evidence probe wrapper exit=3')&&
     run.out.includes('DIAGMARK-FIRST '+pad)&&
     run.out.includes('DIAGMARK-MID '+pad)&&
     run.out.includes('DIAGMARK-LAST')&&diagFieldsOk(run.out));
  // spoof: untracked file name containing "DIAG command="
  // in porcelain output must NOT suppress the full DIAG
  const spoofClone=path.join(tmp,'spoof-clone');
  fs.mkdirSync(spoofClone,{recursive:true});
  fs.writeFileSync(path.join(spoofClone,'f.txt'),'x');
  const g3=(args)=>cp.spawnSync('git',['-C',spoofClone].concat(args),{encoding:'utf8'});
  g3(['init','-q']);g3(['config','user.email','probe@example.invalid']);
  g3(['config','user.name','probe']);g3(['add','-A']);g3(['commit','-qm','fixture']);
  const spoofHead=g3(['rev-parse','HEAD']).stdout.trim();
  fs.writeFileSync(path.join(spoofClone,'DIAG command=spoof.txt'),'x');
  const spoof=py(['--clone-dir',spoofClone,'--expected-sha',spoofHead]);
  ok('diag spoof untracked DIAG command= name still appends full DIAG',
     spoof.status===1&&spoof.out.includes('working tree not clean')&&
     spoof.out.includes('DIAG command=spoof.txt')&&
     diagFieldsOk(spoof.out)&&
     spoof.out.includes("DIAG command='git'")&&
     spoof.out.includes('status=0'));
  // Python missing: seven fields in final output (not only diag)
  const missing=pyWith(path.join(E,'no-such-python-interpreter-xyz'),
    ['--self-test','--evidence-dir',E]);
  ok('diag python missing seven fields in final output',
     missing.status!==0&&diagFieldsOk(missing.out)&&
     !missing.out.includes('V10 NOT CLOSED'));
  fs.rmSync(tmp,{recursive:true,force:true});
}
console.log('SUMMARY PASS='+pass+' FAIL='+fail+' SKIP=0');
process.exit(fail?1:0);
