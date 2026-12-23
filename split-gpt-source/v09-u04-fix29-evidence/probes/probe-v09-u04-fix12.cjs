'use strict';
/* U04 fix12 探针: GPT fix11 复审 P0。
   finalizeVerifiedRollback 未要求 journal phase=DONE:
   STAGED/SWAPPING/FAILED 三项身份全匹配时也能写
   verified 标记并删 journal, 未回滚/已失败事务误报
   成功。fix12 阶段门禁: 有 journal 只许 DONE 终结,
   其余阶段抛 journal_phase_not_done, 不写标记、
   journal 字节原样; DONE 正常终结; 无 journal 空 ID
   Setup 路径不变。Linux headless, 非 Windows 真机。 */
const fs = require('fs'), os = require('os'), path = require('path');
const APP = process.env.DSCJ_APP ||
  path.join(__dirname, '..', '..', '.dscj-build', 'app');
const D = require(path.join(APP, 'rollback-deferred.js'));
const M = require(path.join(APP, 'rollback-manifest.js'));
let pass = 0, fail = 0;
function t(name, cond) {
  cond ? pass++ : fail++;
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
}
function tree(dir, exeBody) {
  fs.mkdirSync(path.join(dir, 'resources/app'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'Dianshichengjin.exe'), exeBody);
  fs.writeFileSync(path.join(dir, 'resources/app/main.js'), '//main');
  fs.writeFileSync(path.join(dir, 'resources/app/rollback-guard.js'), '//guard');
}
function manifestOf(dir) {
  return M.buildManifest(['Dianshichengjin.exe', 'resources/app/main.js',
    'resources/app/rollback-guard.js']
    .map(n => ({ name: n, path: path.join(dir, n) })));
}
function scenario() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f12-'));
  const root = path.join(base, 'userData');
  fs.mkdirSync(root, { recursive: true });
  const target = path.join(base, 'install'); tree(target, 'FAILED');
  const backup = path.join(root, 'stable-backup', '1.0.88');
  tree(backup, 'STABLE');
  return { base, root, target, backup, files: manifestOf(backup) };
}
function cleanup(s) {
  try { fs.rmSync(s.base, { recursive: true, force: true }); } catch (e) {}
}
function staged(s) {
  const st = D.stageDeferredRollback(s.root, s.backup, s.target,
    s.files, '1.0.88');
  if (!st.ok) throw new Error('stage ' + st.error);
  return st.journal;
}
function setPhase(s, phase) {
  const jf = D.journalFile(s.root);
  const j = JSON.parse(fs.readFileSync(jf, 'utf8'));
  j.phase = phase;
  fs.writeFileSync(jf, JSON.stringify(j));
  return fs.readFileSync(jf, 'utf8');
}
function markerOf(j) {
  return { transactionId: j.transactionId, version: '1.0.88',
    digest: j.digest };
}

/* 1 非 DONE 阶段三项全匹配也拒绝终结 */
for (const phase of ['STAGED', 'SWAPPING', 'FAILED']) {
  const s = scenario();
  const j = staged(s);
  const before = setPhase(s, phase);
  let err = '';
  try { D.finalizeVerifiedRollback(s.root, s.target, markerOf(j)); }
  catch (e) { err = e.message; }
  t('T-' + phase + ' 非DONE拒绝终结不写标记保journal',
    err === 'journal_phase_not_done:' + phase &&
    fs.readFileSync(D.journalFile(s.root), 'utf8') === before &&
    !fs.existsSync(D.verifiedMarkerFile(s.root)) &&
    fs.readFileSync(path.join(s.target, 'Dianshichengjin.exe'),
      'utf8') === 'FAILED');
  cleanup(s);
}
{
  /* 已有 stale 标记时非 DONE 拒绝不得覆盖标记 */
  const s = scenario();
  const j = staged(s);
  setPhase(s, 'SWAPPING');
  fs.writeFileSync(D.verifiedMarkerFile(s.root), 'stale-marker');
  let threw = false;
  try { D.finalizeVerifiedRollback(s.root, s.target, markerOf(j)); }
  catch (e) { threw = /journal_phase_not_done:SWAPPING/.test(e.message); }
  t('T-stale 非DONE拒绝不覆盖已有标记',
    threw &&
    fs.readFileSync(D.verifiedMarkerFile(s.root), 'utf8') ===
      'stale-marker' &&
    fs.existsSync(D.journalFile(s.root)));
  cleanup(s);
}
{
  /* 拒绝后事务推进到 DONE, 同标记终结重试成功 */
  const s = scenario();
  const j = staged(s);
  let threw = false;
  try { D.finalizeVerifiedRollback(s.root, s.target, markerOf(j)); }
  catch (e) { threw = /journal_phase_not_done:STAGED/.test(e.message); }
  setPhase(s, 'DONE');
  const fin = D.finalizeVerifiedRollback(s.root, s.target, markerOf(j));
  const marker = JSON.parse(
    fs.readFileSync(D.verifiedMarkerFile(s.root), 'utf8'));
  t('T-retry STAGED拒绝推进DONE后终结成功',
    threw && fin.ok && fin.journalCleared &&
    !fs.existsSync(D.journalFile(s.root)) &&
    marker.transactionId === j.transactionId &&
    marker.version === '1.0.88' && marker.digest === j.digest);
  cleanup(s);
}
{
  /* 真实链: stage->commit 整树交换 DONE->finalize */
  const s = scenario();
  const j = staged(s);
  const c = D.commitDeferredRollback(s.root,
    { expectedTargetDir: s.target });
  const fin = D.finalizeVerifiedRollback(s.root, s.target, markerOf(j));
  t('T-chain 真交换DONE后终结目标为稳定版',
    c.ok && c.journal.phase === 'DONE' && fin.ok &&
    fin.journalCleared &&
    fs.readFileSync(path.join(s.target, 'Dianshichengjin.exe'),
      'utf8') === 'STABLE' &&
    !fs.existsSync(D.journalFile(s.root)));
  cleanup(s);
}
{
  /* 无 journal Setup 路径不变: 空 ID 可写, 非空冒充拒绝 */
  const s = scenario();
  const fin = D.finalizeVerifiedRollback(s.root, s.target, {
    transactionId: '', version: '1.0.88', digest: '' });
  let threw = false;
  try {
    D.finalizeVerifiedRollback(s.root, s.target, {
      transactionId: 'a'.repeat(32), version: '1.0.88', digest: '' });
  } catch (e) { threw = true; }
  t('T-nojournal 无journal空ID可写非空冒充拒绝',
    fin.ok && !fin.journalCleared && threw);
  cleanup(s);
}
{
  /* DONE 但三项不一致仍拒绝(阶段门禁不放松身份核对) */
  const s = scenario();
  const j = staged(s);
  const before = setPhase(s, 'DONE');
  let threw = false;
  try {
    D.finalizeVerifiedRollback(s.root, s.target, {
      transactionId: 'f'.repeat(32), version: '1.0.88',
      digest: j.digest });
  } catch (e) {
    threw = /verified_marker_journal_mismatch/.test(e.message);
  }
  t('T-done-mismatch DONE身份不一致仍拒绝保journal',
    threw &&
    fs.readFileSync(D.journalFile(s.root), 'utf8') === before &&
    !fs.existsSync(D.verifiedMarkerFile(s.root)));
  cleanup(s);
}

console.log('TOTAL ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
