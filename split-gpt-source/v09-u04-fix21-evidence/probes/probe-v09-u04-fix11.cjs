'use strict';
/* U04 fix11 探针: GPT fix10 复审 P0+P1。
   P0 stageDeferredRollback 旧 journal SWAPPING/DONE/FAILED/
   损坏/目标不匹配/STAGED 不一致时不得生成新 ID 覆盖旧
   journal, 一律 existing_journal_unresolved 拒绝且旧
   journal/标记/staging 原样; 唯一例外 STAGED 全一致续跑。
   P1 复验标记写入+回读核验成功后才清 journal; 写失败/
   标记与 journal 不一致时 journal 保留可重试; main 不再
   空 catch 吞错清 journal, DONE journal 启动强制终结重试。
   Linux headless, 非 Windows 真机。 */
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
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f11-'));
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

/* 1 旧 journal 各未终结状态拒绝新 stage 且不覆盖 */
for (const phase of ['SWAPPING', 'DONE', 'FAILED']) {
  const s = scenario();
  const j = staged(s);
  const before = setPhase(s, phase);
  fs.writeFileSync(D.verifiedMarkerFile(s.root), 'stale-marker');
  const st = D.stageDeferredRollback(s.root, s.backup, s.target,
    s.files, '1.0.88');
  t('T-' + phase + ' 旧journal拒绝新stage不覆盖',
    !st.ok && st.error === 'existing_journal_unresolved' &&
    st.phase === phase && st.transactionId === j.transactionId &&
    fs.readFileSync(D.journalFile(s.root), 'utf8') === before &&
    fs.readFileSync(D.verifiedMarkerFile(s.root), 'utf8') ===
      'stale-marker' &&
    fs.readFileSync(path.join(s.target, 'Dianshichengjin.exe'),
      'utf8') === 'FAILED');
  cleanup(s);
}
{
  /* 损坏 journal(坏 JSON / 坏 transactionId / 符号链接) */
  const s = scenario();
  staged(s);
  const jf = D.journalFile(s.root);
  fs.writeFileSync(jf, '{broken');
  const st1 = D.stageDeferredRollback(s.root, s.backup, s.target,
    s.files, '1.0.88');
  t('T-corrupt 损坏journal拒绝新stage不覆盖',
    !st1.ok && st1.error === 'existing_journal_unresolved' &&
    fs.readFileSync(jf, 'utf8') === '{broken');
  cleanup(s);
}
{
  const s = scenario();
  const j = staged(s);
  const jf = D.journalFile(s.root);
  const bad = Object.assign({}, j, { transactionId: 'zz' });
  fs.writeFileSync(jf, JSON.stringify(bad));
  const before = fs.readFileSync(jf, 'utf8');
  const st = D.stageDeferredRollback(s.root, s.backup, s.target,
    s.files, '1.0.88');
  t('T-badtx 坏transactionId journal拒绝不覆盖',
    !st.ok && st.error === 'existing_journal_unresolved' &&
    fs.readFileSync(jf, 'utf8') === before);
  cleanup(s);
}
{
  /* 目标不匹配: journal 指向另一安装树, 本次 stage 目标
     不同 -> readJournal corrupt -> 拒绝且不覆盖 */
  const s = scenario();
  const j = staged(s);
  const jf = D.journalFile(s.root);
  const before = fs.readFileSync(jf, 'utf8');
  const other = path.join(s.base, 'install2'); tree(other, 'OTHER');
  const st = D.stageDeferredRollback(s.root, s.backup, other,
    s.files, '1.0.88');
  t('T-target 目标不匹配journal拒绝不覆盖',
    !st.ok && st.error === 'existing_journal_unresolved' &&
    fs.readFileSync(jf, 'utf8') === before &&
    fs.readFileSync(path.join(other, 'Dianshichengjin.exe'),
      'utf8') === 'OTHER' && j.targetDir === s.target);
  cleanup(s);
}
{
  /* STAGED 但版本/备份/摘要不一致: 拒绝, 不顶掉旧事务 */
  const s = scenario();
  const j = staged(s);
  const jf = D.journalFile(s.root);
  const before = fs.readFileSync(jf, 'utf8');
  const st1 = D.stageDeferredRollback(s.root, s.backup, s.target,
    s.files, '1.0.87');
  const backup2 = path.join(s.root, 'stable-backup', '1.0.87');
  tree(backup2, 'STABLE87');
  const files2 = manifestOf(backup2);
  const st2 = D.stageDeferredRollback(s.root, backup2, s.target,
    files2, '1.0.87');
  t('T-staged-mismatch STAGED不一致拒绝不覆盖',
    !st1.ok && st1.error === 'existing_journal_unresolved' &&
    !st2.ok && st2.error === 'existing_journal_unresolved' &&
    fs.readFileSync(jf, 'utf8') === before &&
    JSON.parse(before).transactionId === j.transactionId);
  cleanup(s);
}
{
  /* 唯一例外: STAGED 全一致续跑同 ID; 终结清 journal 后
     新 stage 才生成新 ID */
  const s = scenario();
  const j = staged(s);
  const st2 = D.stageDeferredRollback(s.root, s.backup, s.target,
    s.files, '1.0.88');
  /* fix12 适配: finalize 只许 DONE 阶段(GPT 第十二轮
     P0), 续跑后先模拟交换完成置 DONE 再终结 */
  setPhase(s, 'DONE');
  const fin = D.finalizeVerifiedRollback(s.root, s.target, {
    transactionId: j.transactionId, version: '1.0.88',
    digest: j.digest });
  const st3 = D.stageDeferredRollback(s.root, s.backup, s.target,
    s.files, '1.0.88');
  t('T-resume STAGED全一致续跑同ID终结后新事务新ID',
    st2.ok && st2.journal.transactionId === j.transactionId &&
    fin.ok && fin.journalCleared &&
    st3.ok && st3.journal.transactionId !== j.transactionId);
  cleanup(s);
}

/* 2 标记写入核验后才清 journal */
{
  const s = scenario();
  const j = staged(s);
  setPhase(s, 'DONE');
  const fin = D.finalizeVerifiedRollback(s.root, s.target, {
    transactionId: j.transactionId, version: '1.0.88',
    digest: j.digest });
  const marker = JSON.parse(
    fs.readFileSync(D.verifiedMarkerFile(s.root), 'utf8'));
  t('T-finalize 标记三项一致写入回读后清journal',
    fin.ok && fin.journalCleared &&
    !fs.existsSync(D.journalFile(s.root)) &&
    marker.transactionId === j.transactionId &&
    marker.version === '1.0.88' && marker.digest === j.digest);
  cleanup(s);
}
{
  /* 标记与 journal 任一项不一致: 抛错, journal 保留,
     标记不被写成冒充值 */
  const s = scenario();
  const j = staged(s);
  setPhase(s, 'DONE');
  let rejected = 0;
  for (const bad of [
      { transactionId: 'f'.repeat(32), version: '1.0.88', digest: j.digest },
      { transactionId: j.transactionId, version: '1.0.87', digest: j.digest },
      { transactionId: j.transactionId, version: '1.0.88', digest: '0'.repeat(64) },
      { transactionId: '', version: '1.0.88', digest: j.digest }]) {
    try { D.finalizeVerifiedRollback(s.root, s.target, bad); }
    catch (e) { rejected++; }
  }
  t('T-mismatch 标记不一致拒绝且journal保留',
    rejected === 4 && fs.existsSync(D.journalFile(s.root)) &&
    JSON.parse(fs.readFileSync(D.journalFile(s.root), 'utf8'))
      .transactionId === j.transactionId &&
    !fs.existsSync(D.verifiedMarkerFile(s.root)));
  cleanup(s);
}
{
  /* 标记写失败(标记路径被非空目录冒充, rename 必失败):
     抛错且 journal 保留; 排除故障后同事务终结重试成功 */
  const s = scenario();
  const j = staged(s);
  setPhase(s, 'DONE');
  const markerDir = D.verifiedMarkerFile(s.root);
  fs.mkdirSync(path.join(markerDir, 'sub'), { recursive: true });
  fs.writeFileSync(path.join(markerDir, 'sub', 'x'), 'x');
  let threw = false;
  try {
    D.finalizeVerifiedRollback(s.root, s.target, {
      transactionId: j.transactionId, version: '1.0.88',
      digest: j.digest });
  } catch (e) { threw = /verified_marker_write_failed/.test(e.message); }
  const kept = fs.existsSync(D.journalFile(s.root)) &&
    JSON.parse(fs.readFileSync(D.journalFile(s.root), 'utf8'))
      .phase === 'DONE';
  fs.rmSync(markerDir, { recursive: true, force: true });
  const fin = D.finalizeVerifiedRollback(s.root, s.target, {
    transactionId: j.transactionId, version: '1.0.88',
    digest: j.digest });
  t('T-writefail 标记写失败保journal排除后重试终结',
    threw && kept && fin.ok && fin.journalCleared &&
    !fs.existsSync(D.journalFile(s.root)));
  cleanup(s);
}
{
  /* 无 journal(Setup 路径): 空 ID 标记可写; 非空 ID 冒充
     事务拒绝 */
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
  /* clearJournal 删除失败抛错不假报(非空目录冒充) */
  const s = scenario();
  const jf = D.journalFile(s.root);
  fs.mkdirSync(path.join(jf, 'sub'), { recursive: true });
  fs.writeFileSync(path.join(jf, 'sub', 'x'), 'x');
  let threw = false;
  try { D.clearJournal(s.root); } catch (e) { threw = true; }
  t('T-clearfail clearJournal失败抛错', threw && fs.existsSync(jf));
  cleanup(s);
}

/* 3 main 接线静态: 不吞错清 journal + DONE 终结重试 */
{
  const main = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
  const seg = main.slice(main.indexOf('async function rbExecuteRollback'),
    main.indexOf('/* 热版失败'));
  t('T-main 标记终结失败fail-closed不吞错清journal',
    seg.includes('finalizeVerifiedRollback') &&
    seg.includes('version-rollback-marker-failed') &&
    !seg.includes('catch(e){}') &&
    !seg.includes('clearJournal'));
  t('T-boot DONE journal启动强制终结重试',
    main.includes('rbDoneJournal') &&
    main.includes('version-rollback-done-finalize') &&
    main.includes('previous: rbDoneJournal.stableVersion'));
}

console.log('TOTAL ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
