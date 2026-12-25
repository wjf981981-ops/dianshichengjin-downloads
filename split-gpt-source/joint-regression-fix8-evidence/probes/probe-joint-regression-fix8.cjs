// Joint regression fix8 slim probe (NO-GO). Parent joint-
// regression-fix7 4a6d3a87828a2c3833d334c7b1d0bb60db8aa915 bound exactly
// (JR-AUDIT-IDENTITY-01, before/after checkout). Five
// baselines exact: U04 b59e0081 run51593712131, M03 3e271d76
// run51686634906, S06 1c225a47 run51702638894, V09-full
// f6374758 run51772054944, V10 d0e790b1 run51806849372.
// JR-01..JR-05 synthetic paths truly run with negatives:
// unregistered-file rejection, schema_version=1 validation +
// decimal-safe amount-to-fen (JR-02), rollback-target
// validation + healthy strict boolean (JR-03), explicit
// simulation with amount boundaries, independent fixed
// expected SHA-256 (no tautology); synthetic does NOT
// substitute real materials / real-device / Authenticode.
// V01-V08/TS excluded; blockers retained.
// Identity: fetch refs/heads/joint-regression-fix7-evidence,
// tip asserted EXACTLY, parent=tip + parent exact install,
// fixed=tip checkout five steps, fetch-depth 76,
// thirty-nine generations. JR-AUDIT explicit segment:
// checkout evidence_tip, HEAD=tip, HEAD^=e4d0 independent,
// sibling e3d4f6a4 rejected, checkout back to candidate.
// Real sibling e3d4f6a4078a526a182988c2de0b7ccd172e35e1
// (sibling of joint-regression-fix7, parent=joint-regression-fix6)
// actual-rejection path + REFERENCES three fields; c1ceb8e3, 427d1183, 2b171533, 92265df8, f912f6c7, 70c81de4, c6a68d84,
// 35ee8d25 and all prior siblings retained.
// F10-FIX17/16/15/14/13 retained; doc history only;
// REPORT/GPT-PACKET still NO-GO in full.
// evidence_blob is THIS package file split-gpt-source/
// joint-regression-fix8-evidence/workflow-joint-regression-fix8.yml.
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const E=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..');
let pass=0,fail=0;
const ok=(id,c)=>{if(c){pass++;console.log('PASS '+id);}else{fail++;console.log('FAIL '+id);}};
const wf=fs.readFileSync(path.join(E,'workflow-joint-regression-fix8.yml'),'utf8');
const refs=JSON.parse(fs.readFileSync(path.join(E,'REFERENCES.json'),'utf8'));
const sum=JSON.parse(fs.readFileSync(path.join(E,'mapping834','834-mapping-summary.json'),'utf8'));
const doc=fs.readFileSync(path.join(E,'v10','V10-REPRODUCE.md'),'utf8');
const rerunSrc=fs.readFileSync(path.join(E,'v10','rerun_v10.py'),'utf8');
const JF7='4a6d3a87828a2c3833d334c7b1d0bb60db8aa915';
const JF6='e4d0c159754bd4293ea608daa5857317135ce895';
const JF5='36880af91a974aad6bfdd676b0497ccc64be12ed';
const JF4='abfccb0eca96be9ff9152c567d9dec821db86be9';
const JF3='08f5957104d6393c15f67a4901dcf72b9971ccc7';
const JF2='791d0140d44ca7d111b5958445fa2f3f8fdca169';
const JF1='ce36ff6f99ce3c4e06224ea6e5db098e8db88fa0';
const JOINT='2bd40e171794bf820f6dc409d1bb2bd6ced31c3c';
const SIBE3='e3d4f6a4078a526a182988c2de0b7ccd172e35e1';
const SIBC1='c1ceb8e3dbfc1d1f0a7049c0713b75ef1701b839';
const SIB42='427d1183cc8ca66831d8593044256220b54d39f2';
const SIB2B='2b1715332d4a127162095831cc6a2e1a4f36e9cb';
const SIB92='92265df8de99ea18e7b9a4403595d008b8938956';
const SIBF9='f912f6c717f8a8dbba1790bb6063ce15462e3c6a';
const SIB70='70c81de4e400b0231a5daeab98abf37fa0db0ac3';
const C6A='c6a68d8439dcbbb9b5bf6c1d9482d5491b76bfa9';
const V10F18='d0e790b118dc4a4060f5023b9232cc098f08422c';
const JR35='35ee8d2567429d1756e04cf7424ef497fbacfffa';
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
const GENS=[["jointfix7", "4a6d3a87828a2c3833d334c7b1d0bb60db8aa915", "joint-regression-fix7-evidence", "evidence_tip", "parent", "fixed"], ["jointfix6", "e4d0c159754bd4293ea608daa5857317135ce895", "joint-regression-fix6-evidence", "evidence_tip_jointfix6", "ancestor_jointfix6", "parent"], ["jointfix5", "36880af91a974aad6bfdd676b0497ccc64be12ed", "joint-regression-fix5-evidence", "evidence_tip_jointfix5", "ancestor_jointfix5", "ancestor_jointfix5_checkout"], ["jointfix4", "abfccb0eca96be9ff9152c567d9dec821db86be9", "joint-regression-fix4-evidence", "evidence_tip_jointfix4", "ancestor_jointfix4", "ancestor_jointfix4_checkout"], ["jointfix3", "08f5957104d6393c15f67a4901dcf72b9971ccc7", "joint-regression-fix3-evidence", "evidence_tip_jointfix3", "ancestor_jointfix3", "ancestor_jointfix3_checkout"], ["jointfix2", "791d0140d44ca7d111b5958445fa2f3f8fdca169", "joint-regression-fix2-evidence", "evidence_tip_jointfix2", "ancestor_jointfix2", "ancestor_jointfix2_checkout"], ["jointfix1", "ce36ff6f99ce3c4e06224ea6e5db098e8db88fa0", "joint-regression-fix1-evidence", "evidence_tip_jointfix1", "ancestor_jointfix1", "ancestor_jointfix1_checkout"], ["joint", "2bd40e171794bf820f6dc409d1bb2bd6ced31c3c", "joint-regression-evidence", "evidence_tip_joint", "ancestor_joint", "ancestor_joint_checkout"], ["v10fix18", "d0e790b118dc4a4060f5023b9232cc098f08422c", "v10-fix18-evidence", "evidence_tip_v10fix18", "ancestor_v10fix18", "ancestor_v10fix18_checkout"], ["v10fix17", "a713cb6c4cea0bdd35712f560727d82c82a8d7fa", "v10-fix17-evidence", "evidence_tip_v10fix17", "ancestor_v10fix17", "ancestor_v10fix17_checkout"], ["v10fix16", "1a27be9eb33d1048200f5f4a2545c4e03ce1b613", "v10-fix16-evidence", "evidence_tip_v10fix16", "ancestor_v10fix16", "ancestor_v10fix16_checkout"], ["v10fix15", "7711eedf82f301aaf9395b937fbd5b31f562f827", "v10-fix15-evidence", "evidence_tip_v10fix15", "ancestor_v10fix15", "ancestor_v10fix15_checkout"], ["v10fix14", "496f645e913787912f12b92931947cfd0b5ebe49", "v10-fix14-evidence", "evidence_tip_v10fix14", "ancestor_v10fix14", "ancestor_v10fix14_checkout"], ["v10fix13", "a6b24cba2d824f6375cc3c3465156e835a795c71", "v10-fix13-evidence", "evidence_tip_v10fix13", "ancestor_v10fix13", "ancestor_v10fix13_checkout"], ["v10fix12", "06b0a63b08ab007289074e822c872839d4f29a0f", "v10-fix12-evidence", "evidence_tip_v10fix12", "ancestor_v10fix12", "ancestor_v10fix12_checkout"], ["v10fix11", "5a0d3523127cb735d93cf907b46b0eca47dbd2e1", "v10-fix11-evidence", "evidence_tip_v10fix11", "ancestor_v10fix11", "ancestor_v10fix11_checkout"], ["v10fix10", "6ff3438dc6629f7256376057e1c25dcd1d5010f7", "v10-fix10-evidence", "evidence_tip_v10fix10", "ancestor_v10fix10", "ancestor_v10fix10_checkout"], ["v10fix9", "078b84405cd073a629dc6eecea9d235d033b7320", "v10-fix9-evidence", "evidence_tip_v10fix9", "ancestor_v10fix9", "ancestor_v10fix9_checkout"], ["v10fix8", "630b2365decabaadc8a2ced318a7dd38aad047d3", "v10-fix8-evidence", "evidence_tip_v10fix8", "ancestor_v10fix8", "ancestor_v10fix8_checkout"], ["v10fix7", "48fe31f2d410eb432cb55419aa74fac951fe69a3", "v10-fix7-evidence", "evidence_tip_v10fix7", "ancestor_v10fix7", "ancestor_v10fix7_checkout"], ["v10fix6", "a44dc02474708899983e8665491550f8ef3dd415", "v10-fix6-evidence", "evidence_tip_v10fix6", "ancestor_v10fix6", "ancestor_v10fix6_checkout"], ["v10fix5", "e666392d69adb136bc24f7db5ce4e66bc6de2bd1", "v10-fix5-evidence", "evidence_tip_v10fix5", "ancestor_v10fix5", "ancestor_v10fix5_checkout"], ["v10fix4", "1e9c0f83806043e54dbec3633323d577041b684c", "v10-fix4-evidence", "evidence_tip_v10fix4", "ancestor_v10fix4", "ancestor_v10fix4_checkout"], ["v10fix3", "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52", "v10-fix3-evidence", "evidence_tip_v10fix3", "ancestor_v10fix3", "ancestor_v10fix3_checkout"], ["v10fix2", "ce846c8a78912254745455f4c21357db6b67beca", "v10-fix2-evidence", "evidence_tip_v10fix2", "ancestor_v10fix2", "ancestor_v10fix2_checkout"], ["v10fix1", "897092bfefd60af79a7c30278cc3055fc62b6776", "v10-fix1-evidence", "evidence_tip_v10fix1", "ancestor_v10fix1", "ancestor_v10fix1_checkout"], ["fullfix29", "f63747581e6923d7c433d5223711ffd9bb418c5b", "v09-full-fix29-evidence", "evidence_tip29", "ancestor_fullfix29", "ancestor29_checkout"], ["fullfix28", "9ddbd113358362a40890dc050406d330579db535", "v09-full-fix28-evidence", "evidence_tip28", "ancestor_fullfix28", "ancestor28_checkout"], ["fullfix27", "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955", "v09-full-fix27-evidence", "evidence_tip27", "ancestor_fullfix27", "ancestor27_checkout"], ["fullfix26", "704607e5f48b87964f21459ac37792e26df1764f", "v09-full-fix26-evidence", "evidence_tip26", "ancestor_fullfix26", "ancestor26_checkout"], ["fullfix25", "7a3b8d7431c5105ff62596ddabc83a1915df7cad", "v09-full-fix25-evidence", "evidence_tip25", "ancestor_fullfix25", "ancestor25_checkout"], ["fullfix24", "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92", "v09-full-fix24-evidence", "evidence_tip24", "ancestor_fullfix24", "ancestor24_checkout"], ["fullfix23", "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378", "v09-full-fix23-evidence", "evidence_tip23", "ancestor_fullfix23", "ancestor23_checkout"], ["fullfix22", "cc92c4c1d8389317e1a3540537b028ec59ce52ef", "v09-full-fix22-evidence", "evidence_tip22", "ancestor_fullfix22", "ancestor22_checkout"], ["fullfix21", "1a08604c76d016962485b0b746eade2745f84e2e", "v09-full-fix21-evidence", "evidence_tip21", "ancestor_fullfix21", "ancestor21_checkout"], ["fullfix20", "33b526c139c8734a08f31f6fa8eedf1885e66dd2", "v09-full-fix20-evidence", "evidence_tip20", "ancestor_fullfix20", "ancestor20_checkout"], ["fullfix19", "028d8aac2c2246f0994e198c871942b31ae65a0b", "v09-full-fix19-evidence", "evidence_tip19", "ancestor_fullfix19", "ancestor19_checkout"], ["fullfix18", "24c9dad723420c83d36379782aaff40db21283c6", "v09-full-fix18-evidence", "evidence_tip18", "ancestor_fullfix18", "ancestor18_checkout"], ["fullfix17", "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf", "v09-full-fix17-evidence", "evidence_tip17", "ancestor_fullfix17", "ancestor17_checkout"]];
const INSTALL=[["parent", 2, "4a6d3a87828a2c3833d334c7b1d0bb60db8aa915"], ["ancestor_jointfix6", 3, "e4d0c159754bd4293ea608daa5857317135ce895"], ["ancestor_jointfix5", 4, "36880af91a974aad6bfdd676b0497ccc64be12ed"], ["ancestor_jointfix4", 5, "abfccb0eca96be9ff9152c567d9dec821db86be9"], ["ancestor_jointfix3", 6, "08f5957104d6393c15f67a4901dcf72b9971ccc7"], ["ancestor_jointfix2", 7, "791d0140d44ca7d111b5958445fa2f3f8fdca169"], ["ancestor_jointfix1", 8, "ce36ff6f99ce3c4e06224ea6e5db098e8db88fa0"], ["ancestor_joint", 9, "2bd40e171794bf820f6dc409d1bb2bd6ced31c3c"], ["ancestor_v10fix18", 10, "d0e790b118dc4a4060f5023b9232cc098f08422c"], ["ancestor_v10fix17", 11, "a713cb6c4cea0bdd35712f560727d82c82a8d7fa"], ["ancestor_v10fix16", 12, "1a27be9eb33d1048200f5f4a2545c4e03ce1b613"], ["ancestor_v10fix15", 13, "7711eedf82f301aaf9395b937fbd5b31f562f827"], ["ancestor_v10fix14", 14, "496f645e913787912f12b92931947cfd0b5ebe49"], ["ancestor_v10fix13", 15, "a6b24cba2d824f6375cc3c3465156e835a795c71"], ["ancestor_v10fix12", 16, "06b0a63b08ab007289074e822c872839d4f29a0f"], ["ancestor_v10fix11", 17, "5a0d3523127cb735d93cf907b46b0eca47dbd2e1"], ["ancestor_v10fix10", 18, "6ff3438dc6629f7256376057e1c25dcd1d5010f7"], ["ancestor_v10fix9", 19, "078b84405cd073a629dc6eecea9d235d033b7320"], ["ancestor_v10fix8", 20, "630b2365decabaadc8a2ced318a7dd38aad047d3"], ["ancestor_v10fix7", 21, "48fe31f2d410eb432cb55419aa74fac951fe69a3"], ["ancestor_v10fix6", 22, "a44dc02474708899983e8665491550f8ef3dd415"], ["ancestor_v10fix5", 23, "e666392d69adb136bc24f7db5ce4e66bc6de2bd1"], ["ancestor_v10fix4", 24, "1e9c0f83806043e54dbec3633323d577041b684c"], ["ancestor_v10fix3", 25, "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52"], ["ancestor_v10fix2", 26, "ce846c8a78912254745455f4c21357db6b67beca"], ["ancestor_v10fix1", 27, "897092bfefd60af79a7c30278cc3055fc62b6776"], ["ancestor_fullfix29", 28, "f63747581e6923d7c433d5223711ffd9bb418c5b"], ["ancestor_fullfix28", 29, "9ddbd113358362a40890dc050406d330579db535"], ["ancestor_fullfix27", 30, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], ["ancestor_fullfix26", 31, "704607e5f48b87964f21459ac37792e26df1764f"], ["ancestor_fullfix25", 32, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], ["ancestor_fullfix24", 33, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], ["ancestor_fullfix23", 34, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], ["ancestor_fullfix22", 35, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], ["ancestor_fullfix21", 36, "1a08604c76d016962485b0b746eade2745f84e2e"], ["ancestor_fullfix20", 37, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], ["ancestor_fullfix19", 38, "028d8aac2c2246f0994e198c871942b31ae65a0b"], ["ancestor_fullfix18", 39, "24c9dad723420c83d36379782aaff40db21283c6"], ["ancestor_fullfix17", 40, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], ["ancestor_fullfix16", 41, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], ["ancestor_fullfix15", 42, "0b75c08209b081d5df9e9502782518373389a5c0"], ["ancestor_fullfix14", 43, "4b229e1bdf99eda02516407222e8112e104c0761"], ["ancestor_fullfix13", 44, "ba6085767515af4c1cbe695560397a88cd220fe9"], ["ancestor_fullfix12", 45, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], ["ancestor_fullfix11", 46, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], ["ancestor_fullfix10", 47, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], ["ancestor_fullfix9", 48, "5892bb1010b29e9d4582cc15d04079e3b304904e"], ["ancestor_fullfix8", 49, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], ["ancestor_fullfix7", 50, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], ["ancestor_fullfix6", 51, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], ["ancestor_fullfix5", 52, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], ["ancestor_fullfix4", 53, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], ["ancestor_fullfix3", 54, "38750f7a173ef8a37d9862d7e49634be3de83caf"], ["ancestor_fullfix2", 55, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], ["ancestor_fullfix1", 56, "e05aa94df7981d0268c32c9e385494de77f0c583"], ["ancestor_s06fix4", 57, "1c225a473fc590cc1f150503fa8092910e20044f"], ["ancestor_s06fix3", 58, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], ["ancestor_s06fix2", 59, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], ["ancestor_s06fix1", 60, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], ["ancestor_fix15", 61, "3e271d76443d16a3f67d992bb1f29e77ac173530"], ["ancestor_fix14", 62, "55233f519b7eed22ce803e076ecafac9f3091214"], ["ancestor_fix13", 63, "c42851712230e36cc4036dd576d684598f6f7fa1"], ["ancestor_fix12", 64, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], ["ancestor_fix11", 65, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], ["ancestor_fix10", 66, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], ["ancestor_fix9", 67, "fab3c50fac3c90179190c9199dbd872660ec8b19"], ["ancestor_fix8", 68, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], ["ancestor_fix7", 69, "da3a2e74149a0685c53dde3d9712d77819843ef4"], ["ancestor_fix6", 70, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], ["ancestor_fix5", 71, "c87429c860a3f673359c8b4793de4e4c612437ce"], ["ancestor_fix4", 72, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], ["ancestor_fix3", 73, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], ["ancestor_fix2", 74, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], ["ancestor_fix1", 75, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CHECKOUT=[[1, "4a6d3a87828a2c3833d334c7b1d0bb60db8aa915"], [2, "e4d0c159754bd4293ea608daa5857317135ce895"], [3, "36880af91a974aad6bfdd676b0497ccc64be12ed"], [4, "abfccb0eca96be9ff9152c567d9dec821db86be9"], [5, "08f5957104d6393c15f67a4901dcf72b9971ccc7"], [6, "791d0140d44ca7d111b5958445fa2f3f8fdca169"], [7, "ce36ff6f99ce3c4e06224ea6e5db098e8db88fa0"], [8, "2bd40e171794bf820f6dc409d1bb2bd6ced31c3c"], [9, "d0e790b118dc4a4060f5023b9232cc098f08422c"], [10, "a713cb6c4cea0bdd35712f560727d82c82a8d7fa"], [11, "1a27be9eb33d1048200f5f4a2545c4e03ce1b613"], [12, "7711eedf82f301aaf9395b937fbd5b31f562f827"], [13, "496f645e913787912f12b92931947cfd0b5ebe49"], [14, "a6b24cba2d824f6375cc3c3465156e835a795c71"], [15, "06b0a63b08ab007289074e822c872839d4f29a0f"], [16, "5a0d3523127cb735d93cf907b46b0eca47dbd2e1"], [17, "6ff3438dc6629f7256376057e1c25dcd1d5010f7"], [18, "078b84405cd073a629dc6eecea9d235d033b7320"], [19, "630b2365decabaadc8a2ced318a7dd38aad047d3"], [20, "48fe31f2d410eb432cb55419aa74fac951fe69a3"], [21, "a44dc02474708899983e8665491550f8ef3dd415"], [22, "e666392d69adb136bc24f7db5ce4e66bc6de2bd1"], [23, "1e9c0f83806043e54dbec3633323d577041b684c"], [24, "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52"], [25, "ce846c8a78912254745455f4c21357db6b67beca"], [26, "897092bfefd60af79a7c30278cc3055fc62b6776"], [27, "f63747581e6923d7c433d5223711ffd9bb418c5b"], [28, "9ddbd113358362a40890dc050406d330579db535"], [29, "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955"], [30, "704607e5f48b87964f21459ac37792e26df1764f"], [31, "7a3b8d7431c5105ff62596ddabc83a1915df7cad"], [32, "39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92"], [33, "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"], [34, "cc92c4c1d8389317e1a3540537b028ec59ce52ef"], [35, "1a08604c76d016962485b0b746eade2745f84e2e"], [36, "33b526c139c8734a08f31f6fa8eedf1885e66dd2"], [37, "028d8aac2c2246f0994e198c871942b31ae65a0b"], [38, "24c9dad723420c83d36379782aaff40db21283c6"], [39, "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"], [40, "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"], [41, "0b75c08209b081d5df9e9502782518373389a5c0"], [42, "4b229e1bdf99eda02516407222e8112e104c0761"], [43, "ba6085767515af4c1cbe695560397a88cd220fe9"], [44, "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"], [45, "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"], [46, "20c26e88e985706b1be9d74fa10055ba54eb04e4"], [47, "5892bb1010b29e9d4582cc15d04079e3b304904e"], [48, "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"], [49, "5210fc26722f3405c37cdb48dd2b3e5ecb854ab9"], [50, "865fb4fee25a09e8c8d3b330bad4ed99c545d400"], [51, "7997d59bd2ad45d5ca2af9fb09d9910801130805"], [52, "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"], [53, "38750f7a173ef8a37d9862d7e49634be3de83caf"], [54, "cd98b835bff23ee8090b0a9b5054e3c969c779c0"], [55, "e05aa94df7981d0268c32c9e385494de77f0c583"], [56, "1c225a473fc590cc1f150503fa8092910e20044f"], [57, "39ae26a30f3d6bb087313a45eaf610cb8fe9fc23"], [58, "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"], [59, "12ba2edfe57534d5a2fe2863eb8ee97437488b04"], [60, "3e271d76443d16a3f67d992bb1f29e77ac173530"], [61, "55233f519b7eed22ce803e076ecafac9f3091214"], [62, "c42851712230e36cc4036dd576d684598f6f7fa1"], [63, "2f1c5fa299700676fbc578c7ef0797ee6c066688"], [64, "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"], [65, "bec1addf6de13cb5b000ab1f59eec55e3551df4e"], [66, "fab3c50fac3c90179190c9199dbd872660ec8b19"], [67, "a3f1995386898acfe7ff88d5bfaa25f48d491745"], [68, "da3a2e74149a0685c53dde3d9712d77819843ef4"], [69, "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"], [70, "c87429c860a3f673359c8b4793de4e4c612437ce"], [71, "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"], [72, "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"], [73, "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"], [74, "064bd2b59e790aeb51719d3546888ec38d2bfc9f"]];
const CATFILE=[[1, "joint-regression-fix8-evidence"], [2, "joint-regression-fix7-evidence"], [3, "joint-regression-fix6-evidence"], [4, "joint-regression-fix5-evidence"], [5, "joint-regression-fix4-evidence"], [6, "joint-regression-fix3-evidence"], [7, "joint-regression-fix2-evidence"], [8, "joint-regression-fix1-evidence"], [9, "joint-regression-evidence"], [10, "v10-fix18-evidence"], [10, "v10-fix18-evidence"], [11, "v10-fix17-evidence"], [12, "v10-fix16-evidence"], [13, "v10-fix15-evidence"], [14, "v10-fix14-evidence"], [15, "v10-fix13-evidence"], [16, "v10-fix12-evidence"], [17, "v10-fix11-evidence"], [18, "v10-fix10-evidence"], [19, "v10-fix9-evidence"], [20, "v10-fix8-evidence"], [21, "v10-fix7-evidence"], [22, "v10-fix6-evidence"], [23, "v10-fix5-evidence"], [24, "v10-fix4-evidence"], [25, "v10-fix3-evidence"], [26, "v10-fix2-evidence"], [27, "v10-fix1-evidence"], [28, "v09-full-fix29-evidence"], [29, "v09-full-fix28-evidence"], [30, "v09-full-fix27-evidence"], [31, "v09-full-fix26-evidence"], [32, "v09-full-fix25-evidence"], [33, "v09-full-fix24-evidence"], [34, "v09-full-fix23-evidence"], [35, "v09-full-fix22-evidence"], [36, "v09-full-fix21-evidence"], [37, "v09-full-fix20-evidence"], [38, "v09-full-fix19-evidence"], [39, "v09-full-fix18-evidence"], [40, "v09-full-fix17-evidence"], [41, "v09-full-fix16-evidence"], [42, "v09-full-fix15-evidence"], [43, "v09-full-fix14-evidence"], [44, "v09-full-fix13-evidence"], [45, "v09-full-fix12-evidence"], [46, "v09-full-fix11-evidence"], [47, "v09-full-fix10-evidence"], [48, "v09-full-fix9-evidence"], [49, "v09-full-fix8-evidence"], [50, "v09-full-fix7-evidence"], [51, "v09-full-fix6-evidence"], [52, "v09-full-fix5-evidence"], [53, "v09-full-fix4-evidence"], [54, "v09-full-fix3-evidence"], [55, "v09-full-fix2-evidence"], [56, "v09-full-fix1-evidence"]];
const SIBWF=[["bb7790d5", "sibling_v10fix1", "v10-fix1-sibling-probe", "bb7790d5302a732af900f3e4eedc635712c47089", "f63747581e6923d7c433d5223711ffd9bb418c5b", "ancestor_fullfix29", "evidence_tip29", "ancestor_v10fix1", "evidence_tip_v10fix1"], ["ca1d8a6c", "sibling_fullfix28", "v09-full-fix28-sibling-probe", "ca1d8a6cfba5f977813078b7619a10f802331fd4", "6d998b9a0d2ab8b87cef7091cfa618f5dcba6955", "ancestor_fullfix27", "evidence_tip27", "ancestor_fullfix28", "evidence_tip28"], ["29dfbc43", "sibling_v10fix2", "v10-fix2-sibling-probe", "29dfbc43d2565df206151c511de61e76ad547347", "897092bfefd60af79a7c30278cc3055fc62b6776", "ancestor_v10fix1", "evidence_tip_v10fix1", "ancestor_v10fix2", "evidence_tip_v10fix2"], ["de6f1f95", "sibling_v10fix3", "v10-fix3-sibling-probe", "de6f1f956656edc3794c7131b1dd964097ccdeeb", "ce846c8a78912254745455f4c21357db6b67beca", "ancestor_v10fix2", "evidence_tip_v10fix2", "ancestor_v10fix3", "evidence_tip_v10fix3"], ["af35c1e3", "sibling_v10fix4", "v10-fix4-sibling-probe", "af35c1e3b18c2d9cc500c798e4566f0cfaee6408", "4b884cc1fa3623dfaf38d286257bfc79f7d7cf52", "ancestor_v10fix3", "evidence_tip_v10fix3", "ancestor_v10fix4", "evidence_tip_v10fix4"], ["9ad9e068", "sibling_v10fix5", "v10-fix5-sibling-probe", "9ad9e068e7baaaeee08937d80379072eef370ba1", "1e9c0f83806043e54dbec3633323d577041b684c", "ancestor_v10fix4", "evidence_tip_v10fix4", "ancestor_v10fix5", "evidence_tip_v10fix5"], ["66ac0c25", "sibling_v10fix6", "v10-fix6-sibling-probe", "66ac0c2515727eaacd36cf473a20fb9bfd4a39a0", "e666392d69adb136bc24f7db5ce4e66bc6de2bd1", "ancestor_v10fix5", "evidence_tip_v10fix5", "ancestor_v10fix6", "evidence_tip_v10fix6"], ["c4bf0913", "sibling_v10fix7", "v10-fix7-sibling-probe", "c4bf09130645c95f02ea3a3a2ebc3ba3291b3618", "a44dc02474708899983e8665491550f8ef3dd415", "ancestor_v10fix6", "evidence_tip_v10fix6", "ancestor_v10fix7", "evidence_tip_v10fix7"], ["5c9fc8de", "sibling_v10fix8", "v10-fix8-sibling-probe", "5c9fc8dea1aab4465bd061504a42625650c4fa05", "48fe31f2d410eb432cb55419aa74fac951fe69a3", "ancestor_v10fix7", "evidence_tip_v10fix7", "ancestor_v10fix8", "evidence_tip_v10fix8"], ["3b6523f4", "sibling_v10fix9", "v10-fix9-sibling-probe", "3b6523f4c2c5d37483140fa55cb3719f75e9867b", "630b2365decabaadc8a2ced318a7dd38aad047d3", "ancestor_v10fix8", "evidence_tip_v10fix8", "ancestor_v10fix9", "evidence_tip_v10fix9"], ["e4764b07", "sibling_v10fix10", "v10-fix10-sibling-probe", "e4764b07ed0e81067c3e8444b5ddec5c998dada3", "078b84405cd073a629dc6eecea9d235d033b7320", "ancestor_v10fix9", "evidence_tip_v10fix9", "ancestor_v10fix10", "evidence_tip_v10fix10"], ["bf0a93c1", "sibling_v10fix11", "v10-fix11-sibling-probe", "bf0a93c1760f9020807088ee4219d3050345c9f3", "6ff3438dc6629f7256376057e1c25dcd1d5010f7", "ancestor_v10fix10", "evidence_tip_v10fix10", "ancestor_v10fix11", "evidence_tip_v10fix11"], ["9df4d098", "sibling_v10fix12", "v10-fix12-sibling-probe", "9df4d098eeb904ede2c0cedeb31e94314593c117", "5a0d3523127cb735d93cf907b46b0eca47dbd2e1", "ancestor_v10fix11", "evidence_tip_v10fix11", "ancestor_v10fix12", "evidence_tip_v10fix12"], ["7d2814b6", "sibling_v10fix13", "v10-fix13-sibling-probe", "7d2814b6fcfd3790f7589cddccf1723c7134b030", "06b0a63b08ab007289074e822c872839d4f29a0f", "ancestor_v10fix12", "evidence_tip_v10fix12", "ancestor_v10fix13", "evidence_tip_v10fix13"], ["4f86cfb8", "sibling_v10fix14", "v10-fix14-sibling-probe", "4f86cfb886810d0e98e67249eb8b5250c96fa277", "a6b24cba2d824f6375cc3c3465156e835a795c71", "ancestor_v10fix13", "evidence_tip_v10fix13", "ancestor_v10fix14", "evidence_tip_v10fix14"], ["075b98d1", "sibling_v10fix15", "v10-fix15-sibling-probe", "075b98d1ef60e469006b3986936f60570b94f798", "496f645e913787912f12b92931947cfd0b5ebe49", "ancestor_v10fix14", "evidence_tip_v10fix14", "ancestor_v10fix15", "evidence_tip_v10fix15"], ["5dfd1f65", "sibling_v10fix16", "v10-fix16-sibling-probe", "5dfd1f6594ce818d28715c9a1f073bf82658a274", "7711eedf82f301aaf9395b937fbd5b31f562f827", "ancestor_v10fix15", "evidence_tip_v10fix15", "ancestor_v10fix16", "evidence_tip_v10fix16"], ["96468b80", "sibling_v10fix17", "v10-fix17-sibling-probe", "96468b80a0b92781177d190f6dc63c484b1d0b3d", "1a27be9eb33d1048200f5f4a2545c4e03ce1b613", "ancestor_v10fix16", "evidence_tip_v10fix16", "ancestor_v10fix17", "evidence_tip_v10fix17"], ["35ee8d25", "sibling_v10fix18", "v10-fix18-sibling-probe", "35ee8d2567429d1756e04cf7424ef497fbacfffa", "a713cb6c4cea0bdd35712f560727d82c82a8d7fa", "ancestor_v10fix17", "evidence_tip_v10fix17", "ancestor_v10fix18", "evidence_tip_v10fix18"], ["c6a68d84", "sibling_joint", "joint-regression-sibling-probe", "c6a68d8439dcbbb9b5bf6c1d9482d5491b76bfa9", "d0e790b118dc4a4060f5023b9232cc098f08422c", "ancestor_v10fix18", "evidence_tip_v10fix18", "ancestor_joint", "evidence_tip_joint"], ["70c81de4", "sibling_jointfix1", "joint-regression-fix1-sibling-probe", "70c81de4e400b0231a5daeab98abf37fa0db0ac3", "2bd40e171794bf820f6dc409d1bb2bd6ced31c3c", "ancestor_joint", "evidence_tip_joint", "ancestor_jointfix1", "evidence_tip_jointfix1"], ["f912f6c7", "sibling_jointfix2", "joint-regression-fix2-sibling-probe", "f912f6c717f8a8dbba1790bb6063ce15462e3c6a", "ce36ff6f99ce3c4e06224ea6e5db098e8db88fa0", "ancestor_jointfix1", "evidence_tip_jointfix1", "ancestor_jointfix2", "evidence_tip_jointfix2"], ["92265df8", "sibling_jointfix3", "joint-regression-fix3-sibling-probe", "92265df8de99ea18e7b9a4403595d008b8938956", "791d0140d44ca7d111b5958445fa2f3f8fdca169", "ancestor_jointfix2", "evidence_tip_jointfix2", "ancestor_jointfix3", "evidence_tip_jointfix3"], ["2b171533", "sibling_jointfix4", "joint-regression-fix4-sibling-probe", "2b1715332d4a127162095831cc6a2e1a4f36e9cb", "08f5957104d6393c15f67a4901dcf72b9971ccc7", "ancestor_jointfix3", "evidence_tip_jointfix3", "ancestor_jointfix4", "evidence_tip_jointfix4"], ["427d1183", "sibling_jointfix5", "joint-regression-fix5-sibling-probe", "427d1183cc8ca66831d8593044256220b54d39f2", "abfccb0eca96be9ff9152c567d9dec821db86be9", "ancestor_jointfix4", "evidence_tip_jointfix4", "ancestor_jointfix5", "evidence_tip_jointfix5"], ["c1ceb8e3", "sibling_jointfix6", "joint-regression-fix6-sibling-probe", "c1ceb8e3dbfc1d1f0a7049c0713b75ef1701b839", "36880af91a974aad6bfdd676b0497ccc64be12ed", "ancestor_jointfix5", "evidence_tip_jointfix5", "ancestor_jointfix6", "evidence_tip_jointfix6"], ["e3d4f6a4", "sibling", "joint-regression-fix7-sibling-probe", "e3d4f6a4078a526a182988c2de0b7ccd172e35e1", "e4d0c159754bd4293ea608daa5857317135ce895", "ancestor_jointfix6", "evidence_tip_jointfix6", "parent", "evidence_tip"]];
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
  const need=['fetch-depth: 76','ubuntu-24.04','windows-2022',
    'uses: actions/setup-python@v5',"python-version: '3.12.7'",
    'V10_PYTHON: python',"PYTHONUTF8: '1'",'"$V10_PYTHON" --version',
    'sys.version_info[:3] == (3, 12, 7)',
    '"$V10_PYTHON" "$E/verify-hashes.py" "$E"',
    'name: joint-regression-fix8-independent-rerun',
    "branches: ['audit/joint-regression-fix8-rerun']",
    'test "$changed" = ".github/workflows/joint-regression-fix8.yml"',
    'installed_blob="$(git rev-parse "HEAD:.github/workflows/joint-regression-fix8.yml")"',
    'evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/joint-regression-fix8-evidence/workflow-joint-regression-fix8.yml")"',
    'test "$installed_blob" = "$evidence_blob"',
    'git checkout --detach "$fixed"',
    '# refs/heads/joint-regression-fix7-evidence; its tip is asserted',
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
    '# '+NS+' (branch v10-fix17-sibling-probe,',
    '# '+JR35+' (branch v10-fix18-sibling-probe,',
    '# '+C6A+' (branch joint-regression-sibling-probe,',
    '# '+SIB70+' (branch joint-regression-fix1-sibling-probe,',
    '# '+SIBF9+' (branch joint-regression-fix2-sibling-probe,',
    '# '+SIB92+' (branch joint-regression-fix3-sibling-probe,',
    '# '+SIB2B+' (branch joint-regression-fix4-sibling-probe,',
    '# '+SIB42+' (branch joint-regression-fix5-sibling-probe,',
    '# '+SIBC1+' (branch joint-regression-fix6-sibling-probe,',
    '# '+SIBE3+' (branch joint-regression-fix7-sibling-probe,',
    'parents="$(git rev-list --parents -n 1 HEAD)"',
    'test "$(printf \'%s\' "$parents" | wc -w)" -eq 2'];
  for(const n of need) if(!w.includes(n)) return false;
  if(w.includes('fetch-depth: 75')) return false;
  if(w.includes('$ancestor_jointfix1s')) return false;
  if(idx('parents="$(git rev-list --parents -n 1 HEAD)"')>idx('test "$(printf \'%s\' "$parents" | wc -w)" -eq 2')) return false;
  if(w.includes('python3')) return false;
  if((w.match(/actions\/setup-python@v5/g)||[]).length!==1) return false;
  if((w.match(/python-version: '3\.12\.7'/g)||[]).length!==1) return false;
  const co=idx('git checkout --detach "$fixed"');
  if(co<0) return false;
  const firstFetch=idx('git fetch --no-tags origin "+refs/heads/joint-regression-fix7-evidence');
  if(!(idx('# refs/heads/joint-regression-fix7-evidence')>=0&&idx('# refs/heads/joint-regression-fix7-evidence')<firstFetch)) return false;
  if(!(idx('# '+SIBE3)>=0&&idx('# '+SIBE3)<firstFetch)) return false;
  if(!(idx('# '+SIB70)>=0&&idx('# '+SIB70)<firstFetch)) return false;
  if(!(idx('# '+C6A)>=0&&idx('# '+C6A)<firstFetch)) return false;
  if(!(idx('# '+JR35)>=0&&idx('# '+JR35)<firstFetch)) return false;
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
  {const iPT=idx('test "$parent" = "$evidence_tip"');
   const iPE=idx('test "$parent" = "'+JF7+'"');
   const iJF=idx('git fetch --no-tags origin "+refs/heads/joint-regression-fix6-evidence');
   if(!(iPT>=0&&iPT<iPE&&iPE<iJF&&iPE<co)) return false;}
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
  const iIB=idx('installed_blob="$(git rev-parse "HEAD:.github/workflows/joint-regression-fix8.yml")"');
  const iEB=idx('evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/joint-regression-fix8-evidence/workflow-joint-regression-fix8.yml")"');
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
  if(!w.includes('! git cat-file -e "HEAD^^:split-gpt-source/joint-regression-fix8-evidence/REPORT.md"')) return false;
  const steps=['test "$(git rev-parse HEAD)" = "$fixed"',
    'fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+JF7+'"',
    'test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+JF7+'"'];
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
  for(const [caret,sha] of CHECKOUT.slice(GENS.length)){
    const s='test "$(git rev-parse HEAD'+'^'.repeat(caret)+')" = "'+sha+'"';
    const p=w.indexOf(s,pos); if(p<0) return false; pos=p+s.length;
  }
  const auditSteps=['candidate="$fixed"',
    'git checkout --detach "$evidence_tip"',
    'test "$(git rev-parse HEAD)" = "$evidence_tip"',
    'test "$(git rev-parse HEAD)" = "'+JF7+'"',
    'test "$(git rev-parse HEAD^)" = "'+JF6+'"',
    'test "$sibling_tip" != "$(git rev-parse HEAD)"',
    'git checkout --detach "$candidate"',
    'test "$(git rev-parse HEAD)" = "$candidate"',
    'test "$(git rev-parse HEAD^)" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+JF7+'"'];
  {let ap=w.indexOf(auditSteps[0]);
   if(ap<0||!(ap<co)) return false;
   for(let i=1;i<auditSteps.length;i++){
     const p=w.indexOf(auditSteps[i],i===1?pos:ap);
     if(p<0) return false; ap=p+auditSteps[i].length;}}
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
  const i1=l2.findIndex(l=>l.includes('git fetch --no-tags origin "+refs/heads/joint-regression-fix7-evidence'));
  const grp=l2.splice(i1,6);
  const i2=l2.findIndex(l=>l.includes('test "$ancestor_jointfix6" = "$evidence_tip_jointfix6"'));
  l2.splice(i2+1,0,...grp);
  neg('generation order swap jointfix7/jointfix6',l2.join('\n'));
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
neg('tip sibling e3d4f6a4 JR-AUDIT substitute',wf.replace('test "$evidence_tip" = "'+JF7+'"','test "$evidence_tip" = "'+SIBE3+'"'));
neg('tip wrong sha JR-AUDIT',wf.replace('test "$evidence_tip" = "'+JF7+'"','test "$evidence_tip" = "'+'0'.repeat(40)+'"'));
neg('evidence_tip_joint sibling c6a68d84',wf.replace('test "$evidence_tip_joint" = "'+JOINT+'"','test "$evidence_tip_joint" = "'+C6A+'"'));
neg('ancestor_joint sibling c6a68d84',wf.replace('test "$ancestor_joint" = "'+JOINT+'"','test "$ancestor_joint" = "'+C6A+'"'));
neg('wrong branch joint-regression-fix2-evidence impersonates fix3',wf.replace('git fetch --no-tags origin "+refs/heads/joint-regression-fix3-evidence:','git fetch --no-tags origin "+refs/heads/joint-regression-fix2-evidence:'));
neg('wrong branch joint-regression-fix6-evidence impersonates fix6',wf.replace('git fetch --no-tags origin "+refs/heads/joint-regression-fix7-evidence:','git fetch --no-tags origin "+refs/heads/joint-regression-fix6-evidence:'));
neg('wrong branch joint-regression-fix5-evidence impersonates fix6',wf.replace('git fetch --no-tags origin "+refs/heads/joint-regression-fix6-evidence:','git fetch --no-tags origin "+refs/heads/joint-regression-fix5-evidence:'));
neg('delete parent exact JR-AUDIT',delAfter(wf,'test "$parent" = "$evidence_tip"','test "$parent" = "'+JF7+'"'));
neg('flip parent exact JR-AUDIT',wf.replace('test "$parent" = "'+JF7+'"','test "$parent" != "'+JF7+'"'));
neg('parent exact sibling e3d4f6a4 substitute',wf.replace('test "$parent" = "'+JF7+'"','test "$parent" = "'+SIBE3+'"'));
neg('evidence_tip_v10fix18 sibling 35ee8d25',wf.replace('test "$evidence_tip_v10fix18" = "'+V10F18+'"','test "$evidence_tip_v10fix18" = "'+JR35+'"'));
neg('ancestor_v10fix18 sibling 35ee8d25',wf.replace('test "$ancestor_v10fix18" = "'+V10F18+'"','test "$ancestor_v10fix18" = "'+JR35+'"'));
neg('evidence_tip_v10fix17 sibling 96468b80',wf.replace('test "$evidence_tip_v10fix17" = "'+V10F17+'"','test "$evidence_tip_v10fix17" = "'+NS+'"'));
neg('ancestor_v10fix17 sibling 96468b80',wf.replace('test "$ancestor_v10fix17" = "'+V10F17+'"','test "$ancestor_v10fix17" = "'+NS+'"'));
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
neg('parent sibling e3d4f6a4 JR-AUDIT substitute',wf.replace('test "$parent" = "'+JF7+'"','test "$parent" = "'+SIBE3+'"'));
neg('parent wrong parent jointfix6 JR-AUDIT',wf.replace('test "$parent" = "'+JF7+'"','test "$parent" = "'+JF6+'"'));
neg('checkout fixed sibling e3d4f6a4 JR-AUDIT',wf.replace('test "$fixed" = "'+JF7+'"','test "$fixed" = "'+SIBE3+'"'));
neg('checkout HEAD^ sibling e3d4f6a4 JR-AUDIT',wf.replace('test "$(git rev-parse HEAD^)" = "'+JF7+'"','test "$(git rev-parse HEAD^)" = "'+SIBE3+'"'));
neg('checkout fixed wrong parent JR-AUDIT',wf.replace('test "$fixed" = "'+JF7+'"','test "$fixed" = "'+JF6+'"'));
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
neg('wrong evidence_blob name',wf.replace('workflow-joint-regression-fix8.yml")"','workflow-joint-regression-fix1.yml")"'));
neg('wrong evidence_blob dir',wf.replace('HEAD^:split-gpt-source/joint-regression-fix8-evidence/workflow-joint-regression-fix8.yml','HEAD^:split-gpt-source/joint-regression-fix6-evidence/workflow-joint-regression-fix8.yml'));
neg('delete blob compare',delLine(wf,'test "$installed_blob" = "$evidence_blob"'));
neg('shallow fetch-depth 51',wf.replace('fetch-depth: 76','fetch-depth: 51'));
neg('shallow fetch-depth 75',wf.replace('fetch-depth: 76','fetch-depth: 75'));
neg('python version unpinned',wf.replace("python-version: '3.12.7'","python-version: '3.x'"));
neg('setup-python deleted',delLine(wf,'uses: actions/setup-python@v5'));
neg('V10_PYTHON entry changed',wf.replace('V10_PYTHON: python','V10_PYTHON: python3'));
neg('hashes python3 fallback restored',wf.replace('"$V10_PYTHON" "$E/verify-hashes.py" "$E"','python3 "$E/verify-hashes.py" "$E"'));
neg('python version assert deleted',delLine(wf,'sys.version_info[:3] == (3, 12, 7)'));
neg('single runner',wf.replace('windows-2022','ubuntu-24.04'));
neg('wrong changed path',wf.replace('test "$changed" = ".github/workflows/joint-regression-fix8.yml"','test "$changed" = ".github/workflows/joint-regression-fix6.yml"'));
{
  const steps=['test "$(git rev-parse HEAD)" = "$fixed"','fixed="$(git rev-parse HEAD^)"',
    'test "$fixed" = "'+JF7+'"','test "$fixed" = "$evidence_tip"',
    'test "$(git rev-parse HEAD^)" = "'+JF7+'"'];
  for(let i=0;i<4;i++){
    const co=wf.indexOf('git checkout --detach');
    const head=wf.slice(0,co),tail=wf.slice(co);
    const a=tail.indexOf(steps[i]),b=tail.indexOf(steps[i+1]);
    neg('five-step swap '+(i+1),head+tail.slice(0,a)+steps[i+1]+tail.slice(a+steps[i].length,b)+steps[i]+tail.slice(b+steps[i+1].length));
  }
}
{const a='test "$parent" = "$evidence_tip"',b='test "$parent" = "'+JF7+'"';
 const i=wf.indexOf(a),j=wf.indexOf(b);
 neg('parent tip/exact order swap',wf.slice(0,i)+b+wf.slice(i+a.length,j)+a+wf.slice(j+b.length));}
neg('audit delete candidate save',delLine(wf,'candidate="$fixed"'));
neg('audit delete checkout tip',delLine(wf,'git checkout --detach "$evidence_tip"'));
neg('audit delete HEAD=tip',delLine(wf,'test "$(git rev-parse HEAD)" = "$evidence_tip"'));
neg('audit HEAD sibling e3d4f6a4 substitute',wf.replace('test "$(git rev-parse HEAD)" = "'+JF7+'"','test "$(git rev-parse HEAD)" = "'+SIBE3+'"'));
neg('audit delete HEAD^=e4d0 independent',delAfter(wf,'git checkout --detach "$evidence_tip"','test "$(git rev-parse HEAD^)" = "'+JF6+'"'));
neg('audit HEAD^ wrong parent jointfix5',afterAnchor(wf,'git checkout --detach "$evidence_tip"','test "$(git rev-parse HEAD^)" = "'+JF6+'"','test "$(git rev-parse HEAD^)" = "'+JF5+'"'));
neg('audit flip sibling reject HEAD',wf.replace('test "$sibling_tip" != "$(git rev-parse HEAD)"','test "$sibling_tip" = "$(git rev-parse HEAD)"'));
neg('audit delete checkout back candidate',(()=>{const n='git checkout --detach "$candidate"';const i=wf.lastIndexOf(n);const ls=wf.lastIndexOf('\n',i)+1;let le=wf.indexOf('\n',i);return wf.slice(0,ls)+wf.slice(le+1);})());
neg('audit delete HEAD=candidate',(()=>{const n='test "$(git rev-parse HEAD)" = "$candidate"';const i=wf.lastIndexOf(n);const ls=wf.lastIndexOf('\n',i)+1;let le=wf.indexOf('\n',i);return wf.slice(0,ls)+wf.slice(le+1);})());
neg('audit delete HEAD^=tip return',(()=>{const n='test "$(git rev-parse HEAD^)" = "$evidence_tip"';const i=wf.lastIndexOf(n);const ls=wf.lastIndexOf('\n',i)+1;let le=wf.indexOf('\n',i);return wf.slice(0,ls)+wf.slice(le+1);})());
neg('ancestor caret off-by-one',wf.replace('ancestor_fullfix29="$(git rev-parse HEAD'+'^'.repeat(28)+')"','ancestor_fullfix29="$(git rev-parse HEAD'+'^'.repeat(27)+')"'));
neg('parents var renamed undefined ancestor_jointfix1s',wf.replace('"$parents"','"$ancestor_jointfix1s"'));
neg('parents assign deleted',delLine(wf,'parents="$(git rev-list --parents -n 1 HEAD)"'));
neg('parents word-count test deleted',delLine(wf,'test "$(printf \'%s\' "$parents" | wc -w)" -eq 2'));
neg('parents word-count flipped',wf.replace('"$parents" | wc -w)" -eq 2','"$parents" | wc -w)" -eq 3'));
neg('checkout caret off-by-one',wf.replace('ancestor28_checkout="$(git rev-parse HEAD'+'^'.repeat(28)+')"','ancestor28_checkout="$(git rev-parse HEAD'+'^'.repeat(27)+')"'));
neg('cat-file level off-by-one',wf.replace('HEAD'+'^'.repeat(27)+':split-gpt-source/v10-fix1-evidence/REPORT.md','HEAD'+'^'.repeat(26)+':split-gpt-source/v10-fix1-evidence/REPORT.md'));
// REFERENCES three-field
const SIBTABLE={
 sibling_negative:[SIBE3,'joint-regression-fix7-sibling-probe',JF6],
 jointfix6_sibling_negative:[SIBC1,'joint-regression-fix6-sibling-probe',JF5],
 jointfix5_sibling_negative:[SIB42,'joint-regression-fix5-sibling-probe',JF4],
 jointfix4_sibling_negative:[SIB2B,'joint-regression-fix4-sibling-probe',JF3],
 jointfix3_sibling_negative:[SIB92,'joint-regression-fix3-sibling-probe',JF2],
 jointfix2_sibling_negative:[SIBF9,'joint-regression-fix2-sibling-probe',JF1],
 jointfix1_sibling_negative:[SIB70,'joint-regression-fix1-sibling-probe',JOINT],
 joint_sibling_negative:[C6A,'joint-regression-sibling-probe',V10F18],
 fix18_sibling_negative:[JR35,'v10-fix18-sibling-probe',V10F17],
 fix17_sibling_negative:[NS,'v10-fix17-sibling-probe',V10F16],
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

const JR_BASELINES=[['U04','b59e00810ef498c689b4764f8aeb8b99cca0a31d',51593712131],['M03','3e271d76443d16a3f67d992bb1f29e77ac173530',51686634906],['S06','1c225a473fc590cc1f150503fa8092910e20044f',51702638894],['V09-full','f63747581e6923d7c433d5223711ffd9bb418c5b',51772054944],['V10','d0e790b118dc4a4060f5023b9232cc098f08422c',51806849372]];
const JR_EXCLUDED=['V01','V02','V03','V04','V05','V06','V07','V08','TS'];
// JR-05 independent fixed expected SHA-256 of canonical
// serialization (keys sorted, separators ,/:, baseline order
// U04/M03/S06/V09-full/V10). NOT derived from REFERENCES.
const JR05_EXPECTED_SHA256='62b79567f82e47e9dde3b7ecf5d6f36ac9768171382cb1e7c50489a314a702da';
function jr05Canonical(baselines){
  return JSON.stringify(baselines.map(b=>({audit_run_id:b.audit_run_id,sha:b.sha,stage:b.stage})));}
function jr05Hash(baselines){
  return require('crypto').createHash('sha256').update(jr05Canonical(baselines),'utf8').digest('hex');}
function jointRefsOk(r){
  const jr=r.joint_regression; if(!jr)return false;
  if(!Array.isArray(jr.baselines)||jr.baselines.length!==5)return false;
  for(let i=0;i<5;i++){const b=jr.baselines[i];
    if(b.stage!==JR_BASELINES[i][0]||b.sha!==JR_BASELINES[i][1]||b.audit_run_id!==JR_BASELINES[i][2])return false;}
  if(!Array.isArray(jr.cases)||jr.cases.length!==5)return false;
  for(let i=0;i<5;i++) if(!jr.cases[i].startsWith('JR-0'+(i+1)))return false;
  if(!String(jr.synthetic_note||'').includes('does NOT substitute'))return false;
  if(!Array.isArray(jr.excluded)||jr.excluded.length!==9)return false;
  for(let i=0;i<9;i++) if(jr.excluded[i].scope!==JR_EXCLUDED[i])return false;
  if(jr.evidence_sha256!==JR05_EXPECTED_SHA256)return false;
  if(jr05Hash(jr.baselines)!==JR05_EXPECTED_SHA256)return false;
  const bl=(jr.blockers_retained||[]).join(' ');
  for(const n of ['834 BLOCKED 745','real 1.0.69 materials','unsigned','real-device','21:41']) if(!bl.includes(n))return false;
  return true;
}
function refsOk(r){
  if(r.parent!==JF7||r.parent_branch!=='joint-regression-fix7-evidence')return false;
  if(r.parent_audit_run_id!==null)return false;
  if(!docBannedOk(r.doc_banned_canonical))return false;
  for(const k in SIBTABLE){const e=r[k];if(!e)return false;
    if(e.sha!==SIBTABLE[k][0]||e.branch!==SIBTABLE[k][1]||e.parent!==SIBTABLE[k][2])return false;}
  const v09=r.stages.find(s=>s.stage==='V09-full');
  if(!v09||v09.sha!=='f63747581e6923d7c433d5223711ffd9bb418c5b'||v09.audit_run_id!==51772054944)return false;
  const jointStage=r.stages.find(s=>s.stage==='JointRegression');
  if(!jointStage||jointStage.sha!==JOINT||jointStage.audit_run_id!==null)return false;
  const jf1Stage=r.stages.find(s=>s.stage==='JointRegressionFix1');
  if(!jf1Stage||jf1Stage.sha!==JF1||jf1Stage.audit_run_id!==null)return false;
  const jf2Stage=r.stages.find(s=>s.stage==='JointRegressionFix2');
  if(!jf2Stage||jf2Stage.sha!==JF2||jf2Stage.audit_run_id!==null)return false;
  const jf3Stage=r.stages.find(s=>s.stage==='JointRegressionFix3');
  if(!jf3Stage||jf3Stage.sha!==JF3||jf3Stage.audit_run_id!==null)return false;
  const jf4Stage=r.stages.find(s=>s.stage==='JointRegressionFix4');
  if(!jf4Stage||jf4Stage.sha!==JF4||jf4Stage.audit_run_id!==null)return false;
  const jf5Stage=r.stages.find(s=>s.stage==='JointRegressionFix5');
  if(!jf5Stage||jf5Stage.sha!==JF5||jf5Stage.audit_run_id!==null)return false;
  const jf6Stage=r.stages.find(s=>s.stage==='JointRegressionFix6');
  if(!jf6Stage||jf6Stage.sha!==JF6||jf6Stage.audit_run_id!==null)return false;
  const jf7Stage=r.stages.find(s=>s.stage==='JointRegressionFix7');
  if(!jf7Stage||jf7Stage.sha!==JF7||jf7Stage.audit_run_id!==null)return false;
  const v1018=r.stages.find(s=>s.stage==='V10-fix18');
  if(!v1018||v1018.sha!==V10F18||v1018.audit_run_id!==51806849372)return false;
  if(!jointRefsOk(r))return false;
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
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIBE3;ok('neg refs parent sibling 427d',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIBC1;ok('neg refs parent sibling 2b17',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIB42;ok('neg refs parent sibling 2b17',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIB2B;ok('neg refs parent sibling 2b17',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIB92;ok('neg refs parent sibling 92265',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIBF9;ok('neg refs parent sibling f912',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=SIB70;ok('neg refs parent sibling 70c81',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=JF6;ok('neg refs parent wrong parent jointfix6',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=C6A;ok('neg refs parent sibling c6a68',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=JR35;ok('neg refs parent sibling 35ee',!refsOk(m));}
{const m=JSON.parse(JSON.stringify(refs));m.parent=V10F18;ok('neg refs parent wrong parent v10fix18',!refsOk(m));}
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
const packet=fs.readFileSync(path.join(E,'GPT-PACKET-joint-regression-fix8.md'),'utf8');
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
for(const n of ['JR-01','JR-02','JR-03','JR-04','JR-05','51593712131','51686634906','51702638894','51772054944','51806849372','合成不替代真材料','V01-V08','TS','21:41','unsigned','真机']){
  ok('report joint contains '+n,report.includes(n));
  ok('packet joint contains '+n,packet.includes(n));}
for(const b of JR_BASELINES){ok('report baseline sha '+b[0],report.includes(b[1]));ok('packet baseline sha '+b[0],packet.includes(b[1]));}
for(const n of ['JR-AUDIT-IDENTITY-01',JF7,JF6,JF5,JF4,SIBE3,SIBC1,SIB42,SIB2B,SIB92,SIBF9,SIB70,C6A,'fetch-depth 76','90071992547409.9','0.30000000000000001']){
  ok('report fix8 contains '+n,report.includes(n));
  ok('packet fix8 contains '+n,packet.includes(n));}
for(const needle of ['FIXED_SHA = "'+JF7+'"','encoding="utf-8"','sys.executable','DIAG command=%r','--clone-url','--clone-dir','--expected-sha','porcelain','"clone", "--no-local"','"checkout", "--detach"','run-probes.cjs','verify-hashes.py','verify-hashes.cjs','V10 NOT CLOSED'])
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
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'joint-fixture-'));
  const clone=path.join(tmp,'clone');
  const evSub='split-gpt-source/joint-regression-fix7-evidence';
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
  const wrong=py(['--clone-dir',clone,'--expected-sha',JF6]);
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
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'jointfix8-diag-'));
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
  const evSub='split-gpt-source/joint-regression-fix7-evidence';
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

// ---- Joint regression JR-01..JR-05 synthetic true-run ----
// Synthetic only: does NOT substitute real materials,
// real-device, Authenticode or merchant data evidence.
{
  const crypto=require('crypto');
  const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'joint-jr-'));
  try{
    // JR-01 install integrity: manifest verify; tamper/missing/
    // UNREGISTERED extra files all rejected (exact set equality)
    const inst=path.join(tmp,'install');fs.mkdirSync(path.join(inst,'app'),{recursive:true});
    const files={'app/main.js':'main-v2','app/db.js':'db-v2','version.txt':'2.0.0'};
    const manifest={};
    for(const k in files){fs.writeFileSync(path.join(inst,k),files[k]);manifest[k]=sha256(files[k]);}
    const walk=(dir,base,out)=>{
      for(const e of fs.readdirSync(dir,{withFileTypes:true})){
        const rel=base?base+'/'+e.name:e.name;
        if(e.isDirectory()) walk(path.join(dir,e.name),rel,out);
        else out.push(rel);}
      return out;};
    const verifyInstall=(dir,man)=>{
      let actual;
      try{ actual=walk(dir,'',[]).sort(); }catch(e){ return false; }
      const registered=Object.keys(man).sort();
      if(JSON.stringify(actual)!==JSON.stringify(registered)) return false;
      return registered.every(k=>sha256(fs.readFileSync(path.join(dir,k)))===man[k]);};
    ok('JR-01 synthetic install integrity verify',verifyInstall(inst,manifest));
    fs.writeFileSync(path.join(inst,'app/main.js'),'tampered');
    ok('neg JR-01 tampered file rejected',!verifyInstall(inst,manifest));
    fs.writeFileSync(path.join(inst,'app/main.js'),files['app/main.js']);
    fs.rmSync(path.join(inst,'version.txt'));
    ok('neg JR-01 missing file rejected',!verifyInstall(inst,manifest));
    fs.writeFileSync(path.join(inst,'version.txt'),files['version.txt']);
    fs.writeFileSync(path.join(inst,'evil.js'),'unregistered');
    ok('neg JR-01 unregistered extra file rejected',!verifyInstall(inst,manifest));
    fs.rmSync(path.join(inst,'evil.js'));
    fs.writeFileSync(path.join(inst,'app/extra.dll'),'unregistered');
    ok('neg JR-01 unregistered nested file rejected',!verifyInstall(inst,manifest));
    fs.rmSync(path.join(inst,'app/extra.dll'));
    fs.mkdirSync(path.join(inst,'app/sub'),{recursive:true});
    fs.writeFileSync(path.join(inst,'app/sub/deep.txt'),'unregistered');
    ok('neg JR-01 unregistered deep file rejected',!verifyInstall(inst,manifest));
    fs.rmSync(path.join(inst,'app/sub'),{recursive:true,force:true});
    ok('JR-01 restored install verifies again',verifyInstall(inst,manifest));
    // JR-02 data migration: schema_version must be exactly 1;
    // unknown version / illegal types / amount boundaries all
    // rejected with original data unchanged; constraint first,
    // version raised only on success (yuan -> fen).
    // JR-02 amount input is a STRICT decimal STRING (original
    // lexical text), parsed exactly with BigInt. Number
    // amounts are rejected outright: String(Number) is NOT
    // the original decimal text -- JSON.parse of
    // 0.30000000000000001 already equals 0.3, so precision
    // lost before amountFen can never be recovered by BigInt
    // or toFixed. Raw JSON entry migrateRawJson scans the
    // original text and rejects bare-number amount tokens
    // (0.30000000000000001 / 1.23000000000000001) unchanged.
    const amountFen=amount=>{
      if(typeof amount!=='string') return null;
      const m=/^(0|[1-9]\d*)(?:\.(\d{1,2}))?$/.exec(amount);
      if(!m) return null;
      const fen=BigInt(m[1])*100n+BigInt((m[2]||'').padEnd(2,'0')||'0');
      if(fen>BigInt(Number.MAX_SAFE_INTEGER)) return null;
      return Number(fen);};
    const migrate=db=>{
      const fail=()=>({ok:false,error:'migration_failed',db});
      if(!db||typeof db!=='object'||Array.isArray(db)) return fail();
      if(db.schema_version!==1) return fail();
      if(!Array.isArray(db.rows)) return fail();
      const ids=new Set();const fens=[];
      for(const row of db.rows){
        if(!row||typeof row!=='object'||Array.isArray(row)) return fail();
        if(!Number.isSafeInteger(row.id)) return fail();
        if(ids.has(row.id)) return fail();
        ids.add(row.id);
        const fen=amountFen(row.amount);
        if(fen===null) return fail();
        fens.push(fen);}
      return {ok:true,db:{schema_version:2,
        rows:db.rows.map((r,i)=>({id:r.id,amount_fen:fens[i]}))}};};
    const migrateRawJson=text=>{
      const fail=()=>({ok:false,error:'migration_failed',raw:text});
      if(typeof text!=='string') return fail();
      const tokens=[...text.matchAll(/"amount"\s*:\s*("(?:[^"\\]|\\.)*"|[^,}\]\s]+)/g)];
      if(tokens.length===0) return fail();
      for(const t of tokens) if(!t[1].startsWith('"')) return fail();
      let db; try{ db=JSON.parse(text); }catch(e){ return fail(); }
      const r=migrate(db);
      return r.ok?r:fail();};
    const good={schema_version:1,rows:[{id:1,amount:'12.50'},{id:2,amount:'0'}]};
    const goodSnap=JSON.stringify(good);
    const mig=migrate(good);
    ok('JR-02 synthetic migration v1->v2 amounts fen',mig.ok&&mig.db.schema_version===2&&mig.db.rows[0].amount_fen===1250&&mig.db.rows[1].amount_fen===0);
    ok('JR-02 original data unchanged on success',JSON.stringify(good)===goodSnap&&good.schema_version===1);
    const bad={schema_version:1,rows:[{id:1,amount:'1'},{id:1,amount:'2'}]};
    const badSnap=JSON.stringify(bad);
    const badRes=migrate(bad);
    ok('neg JR-02 duplicate id migration_failed version unchanged',!badRes.ok&&badRes.error==='migration_failed'&&badRes.db.schema_version===1);
    ok('JR-02 original data unchanged on failure',JSON.stringify(bad)===badSnap);
    const negRes=migrate({schema_version:1,rows:[{id:3,amount:'-1'}]});
    ok('neg JR-02 negative amount rejected',!negRes.ok&&negRes.db.schema_version===1);
    ok('neg JR-02 negative cent rejected',!migrate({schema_version:1,rows:[{id:3,amount:'-0.01'}]}).ok);
    for(const v of [0,2,3,'1',null,undefined,1.5,NaN]){
      const d={schema_version:v,rows:[{id:1,amount:'1'}]};
      const snap=JSON.stringify(d);
      const r=migrate(d);
      ok('neg JR-02 unknown schema_version '+String(v)+' rejected unchanged',
         !r.ok&&r.error==='migration_failed'&&JSON.stringify(d)===snap);}
    for(const amt of [12.5,0,0.3,null,undefined,NaN,Infinity,-Infinity,true,{},[]]){
      const d={schema_version:1,rows:[{id:1,amount:amt}]};
      const snap=JSON.stringify(d);const r=migrate(d);
      ok('neg JR-02 Number/illegal amount type '+String(amt)+' rejected unchanged',
         !r.ok&&r.error==='migration_failed'&&d.schema_version===1&&JSON.stringify(d)===snap);}
    for(const amt of ['',' 12.5','12.5 ','+12.5','.5','12.','01.50','1e3','1,000.00','abc','12.345','0.001','1.005','2.675','0.30000000000000001','1.23000000000000001']){
      const d={schema_version:1,rows:[{id:1,amount:amt}]};
      const snap=JSON.stringify(d);const r=migrate(d);
      ok('neg JR-02 non-strict decimal string '+JSON.stringify(amt)+' rejected unchanged',
         !r.ok&&r.error==='migration_failed'&&r.db.schema_version===1&&JSON.stringify(d)===snap);}
    for(const idv of ['1',1.5,null,NaN,Infinity,{}]){
      ok('neg JR-02 illegal id type '+String(idv)+' rejected',
         !migrate({schema_version:1,rows:[{id:idv,amount:'1'}]}).ok);}
    ok('neg JR-02 rows not array rejected',!migrate({schema_version:1,rows:{}}).ok);
    ok('neg JR-02 null db rejected',!migrate(null).ok);
    ok('JR-02 amount boundary 0.01 -> 1 fen',
       migrate({schema_version:1,rows:[{id:1,amount:'0.01'}]}).db.rows[0].amount_fen===1);
    ok('JR-02 amount boundary 0.1 -> 10 fen',
       migrate({schema_version:1,rows:[{id:1,amount:'0.1'}]}).db.rows[0].amount_fen===10);
    ok('JR-02 amount boundary large exact fen',
       migrate({schema_version:1,rows:[{id:1,amount:'999999999.99'}]}).db.rows[0].amount_fen===99999999999);
    ok('JR-02 max safe fen string exact',
       migrate({schema_version:1,rows:[{id:1,amount:'90071992547409.91'}]}).db.rows[0].amount_fen===9007199254740991);
    ok('neg JR-02 amount overflow beyond safe fen rejected',
       !migrate({schema_version:1,rows:[{id:1,amount:'90071992547409.92'}]}).ok);
    ok('neg JR-02 huge amount string rejected',
       !migrate({schema_version:1,rows:[{id:1,amount:'100000000000000000000'}]}).ok);
    ok('JR-02 decimal 0.29 -> 29 fen exact',
       migrate({schema_version:1,rows:[{id:1,amount:'0.29'}]}).db.rows[0].amount_fen===29);
    ok('JR-02 amountFen source has no toFixed/String(Number) recovery',
       !amountFen.toString().includes('toFixed')&&
       !amountFen.toString().includes('String('));
    for(const raw of ['{"schema_version":1,"rows":[{"id":1,"amount":0.30000000000000001}]}',
                      '{"schema_version":1,"rows":[{"id":1,"amount":1.23000000000000001}]}',
                      '{"schema_version":1,"rows":[{"id":1,"amount":0.3}]}',
                      '{"schema_version":1,"rows":[{"id":1,"amount":12.50}]}',
                      '{"schema_version":1,"rows":[{"id":1,"amount":"0.30000000000000001"}]}']){
      const r=migrateRawJson(raw);
      ok('neg JR-02 raw JSON lexical amount rejected unchanged '+raw.slice(38,70),
         !r.ok&&r.error==='migration_failed'&&r.raw===raw);}
    ok('JR-02 raw JSON strict string amount accepted',
       migrateRawJson('{"schema_version":1,"rows":[{"id":1,"amount":"0.30"}]}').db.rows[0].amount_fen===30);
    ok('neg JR-02 raw JSON malformed rejected unchanged',
       !migrateRawJson('{"schema_version":1,').ok);
    ok('neg JR-02 raw JSON non-string rejected',!migrateRawJson(null).ok);
    const retry=migrate({schema_version:1,rows:[{id:1,amount:'1'},{id:2,amount:'2'}]});
    ok('JR-02 retry after fix succeeds',retry.ok&&retry.db.schema_version===2);
    // JR-03 interruption recovery: crash-loop fallback only to a
    // present, intact, startable previous version; missing /
    // corrupt / unstartable rollback target -> manual_rollback
    const guard=(state,versions)=>{
      if(!state||typeof state!=='object'||Array.isArray(state))
        return {action:'manual_rollback'};
      if(typeof state.crashes!=='number'||!Number.isFinite(state.crashes)||
         state.crashes<0) return {action:'manual_rollback'};
      if(typeof state.current!=='string'||!state.current)
        return {action:'manual_rollback'};
      if(typeof state.healthy!=='boolean') return {action:'manual_rollback'};
      if(state.healthy) return {action:'stay',version:state.current};
      if(state.crashes>=3){
        const prev=state.previous;
        if(typeof prev!=='string'||!prev||prev===state.current)
          return {action:'manual_rollback'};
        if(!versions||typeof versions!=='object'||!(prev in versions))
          return {action:'manual_rollback'};
        const target=versions[prev];
        if(!target||typeof target!=='object'||target.startable!==true)
          return {action:'manual_rollback'};
        return {action:'fallback',version:prev};}
      return {action:'retry',version:state.current};};
    const versions={'1.0':{startable:true},'2.0':{startable:true}};
    ok('JR-03 crash loop falls back to previous',guard({current:'2.0',previous:'1.0',crashes:3,healthy:false},versions).action==='fallback');
    ok('neg JR-03 two crashes no fallback yet',guard({current:'2.0',previous:'1.0',crashes:2,healthy:false},versions).action==='retry');
    ok('JR-03 healthy marker stays current',guard({current:'2.0',previous:'1.0',crashes:5,healthy:true},versions).action==='stay');
    ok('neg JR-03 corrupt marker manual rollback',guard(null,versions).action==='manual_rollback'&&guard({crashes:'x'},versions).action==='manual_rollback');
    ok('neg JR-03 missing rollback target manual',guard({current:'2.0',crashes:3,healthy:false},versions).action==='manual_rollback');
    ok('neg JR-03 null rollback target manual',guard({current:'2.0',previous:null,crashes:3,healthy:false},versions).action==='manual_rollback');
    ok('neg JR-03 empty rollback target manual',guard({current:'2.0',previous:'',crashes:3,healthy:false},versions).action==='manual_rollback');
    ok('neg JR-03 corrupt rollback target type manual',guard({current:'2.0',previous:1.0,crashes:3,healthy:false},versions).action==='manual_rollback');
    ok('neg JR-03 rollback target not installed manual',guard({current:'2.0',previous:'0.9',crashes:3,healthy:false},versions).action==='manual_rollback');
    ok('neg JR-03 rollback target unstartable manual',guard({current:'2.0',previous:'1.0',crashes:3,healthy:false},{'1.0':{startable:false}}).action==='manual_rollback');
    ok('neg JR-03 rollback target corrupt record manual',guard({current:'2.0',previous:'1.0',crashes:3,healthy:false},{'1.0':'corrupt'}).action==='manual_rollback');
    ok('neg JR-03 rollback target same as current manual',guard({current:'2.0',previous:'2.0',crashes:3,healthy:false},versions).action==='manual_rollback');
    ok('neg JR-03 no version registry manual',guard({current:'2.0',previous:'1.0',crashes:3,healthy:false},null).action==='manual_rollback');
    ok('neg JR-03 corrupt current manual',guard({current:null,previous:'1.0',crashes:3,healthy:false},versions).action==='manual_rollback');
    for(const h of ['false','true',0,1,null,{},[],undefined]){
      ok('neg JR-03 non-boolean healthy '+String(h)+' manual rollback',
         guard({current:'2.0',previous:'1.0',crashes:3,healthy:h},versions).action==='manual_rollback');}
    ok('neg JR-03 healthy string false never stays',
       guard({current:'2.0',previous:'1.0',crashes:0,healthy:'false'},versions).action==='manual_rollback');
    ok('neg JR-03 healthy 0 never fallback',
       guard({current:'2.0',previous:'1.0',crashes:3,healthy:0},versions).action!=='fallback');
    // JR-04 module integration: EXPLICIT SIMULATION ONLY.
    // order -> migrate -> checkout chain; normal / negative
    // discount / illegal quantity / amount boundaries checked.
    const pipeline=(order,db)=>{
      const fail=error=>({ok:false,error,simulated:true,
        simulation_note:'synthetic simulation only; not real checkout'});
      if(!order||typeof order!=='object'||!db||db.schema_version!==2)
        return fail('module_chain_broken');
      if(!Array.isArray(order.items)||order.items.length===0)
        return fail('module_chain_broken');
      let total=0;
      for(const i of order.items){
        if(!i||typeof i!=='object') return fail('illegal_item');
        if(!Number.isSafeInteger(i.qty)||i.qty<=0) return fail('illegal_quantity');
        if(!Number.isSafeInteger(i.price_fen)||i.price_fen<0)
          return fail('illegal_amount');
        total+=i.price_fen*i.qty;
        if(!Number.isSafeInteger(total)) return fail('amount_overflow');}
      const saving=order.member_saving_fen===undefined?0:order.member_saving_fen;
      if(!Number.isSafeInteger(saving)||saving<0)
        return fail('illegal_discount');
      const member=Math.min(saving,total);
      return {ok:true,simulated:true,
        simulation_note:'synthetic simulation only; not real checkout',
        total_fen:total,payable_fen:total-member};};
    const chain=pipeline({items:[{price_fen:1500,qty:2},{price_fen:500,qty:1}],member_saving_fen:99999},mig.db);
    ok('JR-04 simulated module chain total + member cap',chain.ok&&chain.total_fen===3500&&chain.payable_fen===0);
    ok('JR-04 explicit simulation labelling',chain.simulated===true&&chain.simulation_note.includes('synthetic simulation only'));
    const normal=pipeline({items:[{price_fen:1000,qty:1}],member_saving_fen:200},mig.db);
    ok('JR-04 simulated normal discount payable',normal.ok&&normal.total_fen===1000&&normal.payable_fen===800);
    ok('JR-04 simulated zero discount boundary',
       pipeline({items:[{price_fen:1000,qty:1}],member_saving_fen:0},mig.db).payable_fen===1000);
    ok('JR-04 simulated discount equals total boundary',
       pipeline({items:[{price_fen:1000,qty:1}],member_saving_fen:1000},mig.db).payable_fen===0);
    ok('JR-04 simulated zero price boundary',
       pipeline({items:[{price_fen:0,qty:3}]},mig.db).payable_fen===0);
    ok('neg JR-04 negative discount rejected',
       !pipeline({items:[{price_fen:1000,qty:1}],member_saving_fen:-1},mig.db).ok);
    ok('neg JR-04 fractional discount rejected',
       !pipeline({items:[{price_fen:1000,qty:1}],member_saving_fen:1.5},mig.db).ok);
    for(const q of [0,-1,1.5,'2',null,NaN,Infinity]){
      ok('neg JR-04 illegal quantity '+String(q)+' rejected',
         !pipeline({items:[{price_fen:1000,qty:q}]},mig.db).ok);}
    for(const pr of [-1,1.5,'1000',null,NaN,Infinity]){
      ok('neg JR-04 illegal price '+String(pr)+' rejected',
         !pipeline({items:[{price_fen:pr,qty:1}]},mig.db).ok);}
    ok('neg JR-04 amount overflow rejected',
       !pipeline({items:[{price_fen:Number.MAX_SAFE_INTEGER,qty:2}]},mig.db).ok);
    ok('neg JR-04 empty items rejected',!pipeline({items:[]},mig.db).ok);
    ok('neg JR-04 unmigrated db breaks chain',!pipeline({items:[{price_fen:1,qty:1}]},good).ok);
    ok('neg JR-04 missing order module breaks chain',!pipeline(null,mig.db).ok);
    // JR-05 evidence reproduction: canonical serialization vs
    // INDEPENDENT fixed expected SHA-256 (JR05_EXPECTED_SHA256,
    // hardcoded above, not derived from REFERENCES at runtime)
    ok('JR-05 canonical hash equals fixed expected SHA-256',
       jr05Hash(refs.joint_regression.baselines)===JR05_EXPECTED_SHA256&&jointRefsOk(refs));
    ok('JR-05 REFERENCES evidence_sha256 equals fixed expected',
       refs.joint_regression.evidence_sha256===JR05_EXPECTED_SHA256);
    {const m=JSON.parse(JSON.stringify(refs));
     m.joint_regression.baselines[0].stage='U04-tampered';
     ok('neg JR-05 stage replacement rejected',!jointRefsOk(m)&&jr05Hash(m.joint_regression.baselines)!==JR05_EXPECTED_SHA256);}
    {const m=JSON.parse(JSON.stringify(refs));
     const t=m.joint_regression.baselines[0];
     m.joint_regression.baselines[0]=m.joint_regression.baselines[1];
     m.joint_regression.baselines[1]=t;
     ok('neg JR-05 baseline order swap rejected',!jointRefsOk(m)&&jr05Hash(m.joint_regression.baselines)!==JR05_EXPECTED_SHA256);}
    {const m=JSON.parse(JSON.stringify(refs));
     m.joint_regression.baselines=m.joint_regression.baselines.slice(0,4);
     ok('neg JR-05 baseline omitted rejected',!jointRefsOk(m));}
    {const m=JSON.parse(JSON.stringify(refs));
     m.joint_regression.baselines.push({stage:'EXTRA',sha:'0'.repeat(40),audit_run_id:1});
     ok('neg JR-05 baseline added rejected',!jointRefsOk(m));}
    {const m=JSON.parse(JSON.stringify(refs));
     m.joint_regression.evidence_sha256='0'.repeat(64);
     ok('neg JR-05 expected hash field tamper rejected',!jointRefsOk(m));}
    {const m=JSON.parse(JSON.stringify(refs));m.joint_regression.baselines[4].audit_run_id=1;
     ok('neg JR-05 baseline run tamper rejected',!jointRefsOk(m)&&jr05Hash(m.joint_regression.baselines)!==JR05_EXPECTED_SHA256);}
    {const m=JSON.parse(JSON.stringify(refs));m.joint_regression.baselines[0].sha=C6A;
     ok('neg JR-05 baseline sha sibling rejected',!jointRefsOk(m));}
    {const m=JSON.parse(JSON.stringify(refs));m.joint_regression.excluded=m.joint_regression.excluded.slice(0,8);
     ok('neg JR-05 excluded record dropped rejected',!jointRefsOk(m));}
    {const m=JSON.parse(JSON.stringify(refs));m.joint_regression.synthetic_note='synthetic is enough';
     ok('neg JR-05 synthetic-substitute claim rejected',!jointRefsOk(m));}
    for(let i=0;i<5;i++){
      const m=JSON.parse(JSON.stringify(refs));m.joint_regression.baselines[i].sha='0'.repeat(40);
      ok('neg refs baseline sha tamper '+JR_BASELINES[i][0],!refsOk(m));
      const m2=JSON.parse(JSON.stringify(refs));m2.joint_regression.baselines[i].audit_run_id=999;
      ok('neg refs baseline run tamper '+JR_BASELINES[i][0],!refsOk(m2));}
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}

console.log('SUMMARY PASS='+pass+' FAIL='+fail+' SKIP=0');
process.exit(fail?1:0);
