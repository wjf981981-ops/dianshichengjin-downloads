'use strict';
/* V09 U04 故障注入: 六个崩溃点 + fail-closed + 清单复验。
   隔离临时目录, 真文件替换/恢复/哈希, 非 Windows 真机。 */
const fs = require('fs'); const os = require('os'); const path = require('path');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', '.dscj-build', 'app');
const guard = require(path.join(APP, 'rollback-guard.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra || ''); }
}
function mk() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04-'));
  const data = path.join(root, 'userData'); const live = path.join(root, 'live');
  const backup = path.join(root, 'stable-backup');
  fs.mkdirSync(data); fs.mkdirSync(live); fs.mkdirSync(backup);
  for (const d of [live, backup]) {
    fs.writeFileSync(path.join(d, 'index.html'), '<html>v1.0.88 stable</html>');
    fs.writeFileSync(path.join(d, 'main.js'), '// v1.0.88');
  }
  const entries = ['index.html', 'main.js'].map(n => ({ name: n, path: path.join(backup, n) }));
  return { root, data, live, backup, entries };
}
function upgradeFiles(live) {
  fs.writeFileSync(path.join(live, 'index.html'), '<html>v1.0.90 new</html>');
  fs.writeFileSync(path.join(live, 'main.js'), '// v1.0.90');
}

/* 1 升级前崩溃: PREPARED 后仍启动稳定版 -> recovered-stable */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  let s = guard.readState(t.data);
  ok('U04-01 PREPARED+stable清单', s.phase === 'PREPARED' && s.stable.version === '1.0.88' && s.stable.files.length === 2 && /^[0-9a-f]{64}$/.test(s.stable.files[0].sha256));
  const r = guard.checkBoot(t.data, '1.0.88');
  ok('U04-02 升级前崩溃回稳定版', r.action === 'recovered-stable' && r.interrupted === '1.0.90' && guard.readState(t.data).phase === 'COMMITTED');
  ok('U04-03 稳定文件未动', guard.verifyStable(t.data, t.live).ok === true);
}
/* 2 文件替换中崩溃: 半成品新版反复启动 -> ROLLBACK -> 恢复复验 */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  fs.writeFileSync(path.join(t.live, 'index.html'), '<html>half-replaced'); // main.js 仍旧
  guard.markPhase(t.data, 'MIGRATING');
  ok('U04-04 半成品第1启watch', guard.checkBoot(t.data, '1.0.90').action === 'watch');
  ok('U04-05 半成品第2启watch', guard.checkBoot(t.data, '1.0.90').action === 'watch');
  const r = guard.checkBoot(t.data, '1.0.90');
  ok('U04-06 第3启进ROLLBACK', r.action === 'rollback' && r.failed === '1.0.90' && r.previous === '1.0.88' && guard.readState(t.data).phase === 'ROLLBACK');
  ok('U04-07 失败版拉黑', guard.isFailed(t.data, '1.0.90') === true);
  const rs = guard.restoreStableFiles(t.data, t.backup, t.live);
  ok('U04-08 恢复稳定文件', rs.ok === true && rs.version === '1.0.88');
  const c = guard.completeRollback(t.data, t.live);
  ok('U04-09 回滚复验COMMITTED', c.ok === true && guard.readState(t.data).phase === 'COMMITTED' && guard.readState(t.data).lastGood === '1.0.88');
  ok('U04-10 回滚后重启ok', guard.checkBoot(t.data, '1.0.88').action === 'ok');
}
/* 3 数据迁移中崩溃: noteCrash 加速, 未达阈值不误回滚 */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  upgradeFiles(t.live); guard.markPhase(t.data, 'MIGRATING');
  guard.checkBoot(t.data, '1.0.90'); guard.noteCrash(t.data, '1.0.90');
  const s = guard.readState(t.data);
  ok('U04-11 迁移崩溃计数', s.pending.crashes === 1 && s.phase === 'MIGRATING');
  guard.checkBoot(t.data, '1.0.90'); guard.noteCrash(t.data, '1.0.90');
  ok('U04-12 崩溃达阈值回滚', guard.checkBoot(t.data, '1.0.90').action === 'rollback');
}
/* 4 VERIFIED 后 COMMITTED 前崩溃: 仍未提交, 健康确认才提交 */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  upgradeFiles(t.live);
  guard.markPhase(t.data, 'MIGRATING'); guard.markPhase(t.data, 'VERIFIED');
  ok('U04-13 VERIFIED未提交', guard.readState(t.data).phase === 'VERIFIED' && guard.readState(t.data).lastGood === '1.0.88');
  const entries = ['index.html', 'main.js'].map(n => ({ name: n, path: path.join(t.live, n) }));
  guard.markGood(t.data, '1.0.90', { entries });
  const s = guard.readState(t.data);
  ok('U04-14 健康后COMMITTED+新清单', s.phase === 'COMMITTED' && s.lastGood === '1.0.90' && s.stable.version === '1.0.90' && guard.verifyStable(t.data, t.live).ok);
}
/* 5 回滚中再次崩溃: ROLLBACK 未完成重启继续回滚(幂等) */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  upgradeFiles(t.live);
  guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90');
  ok('U04-15 进回滚', guard.checkBoot(t.data, '1.0.90').action === 'rollback');
  const r1 = guard.checkBoot(t.data, '1.0.90'); // 回滚中崩溃后重启
  ok('U04-16 回滚中崩溃续回滚', r1.action === 'rollback' && r1.resume === true);
  const r2 = guard.checkBoot(t.data, '1.0.90');
  ok('U04-17 回滚幂等', r2.action === 'rollback' && guard.readState(t.data).failed.filter(v => v === '1.0.90').length === 1);
  guard.restoreStableFiles(t.data, t.backup, t.live);
  ok('U04-18 续回滚完成', guard.completeRollback(t.data, t.live).ok === true);
}
/* 6 回滚复验失败 fail-closed: 篡改目标文件 */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  upgradeFiles(t.live);
  guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90');
  guard.restoreStableFiles(t.data, t.backup, t.live);
  fs.writeFileSync(path.join(t.live, 'main.js'), '// tampered');
  const c = guard.completeRollback(t.data, t.live);
  ok('U04-19 复验不符fail-closed', c.ok === false && c.action === 'fail-closed' && c.mismatches.includes('main.js') && guard.readState(t.data).phase === 'ROLLBACK');
}
/* 7 备份损坏: 恢复前复验拒绝, 不动目标 */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  upgradeFiles(t.live);
  fs.writeFileSync(path.join(t.backup, 'index.html'), 'corrupt-backup');
  const rs = guard.restoreStableFiles(t.data, t.backup, t.live);
  ok('U04-20 备份损坏拒绝恢复', rs.ok === false && rs.error === 'backup_verify_failed');
  ok('U04-21 目标未被半恢复', fs.readFileSync(path.join(t.live, 'index.html'), 'utf8').includes('v1.0.90'));
}
/* 8 状态文件损坏 fail-closed, 不静默清空 */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  fs.writeFileSync(path.join(t.data, 'version-health.json'), '{broken json');
  const r = guard.checkBoot(t.data, '1.0.90');
  ok('U04-22 状态损坏fail-closed', r.action === 'fail-closed' && r.reason === 'state_corrupt');
  ok('U04-23 损坏状态未被覆盖', fs.readFileSync(path.join(t.data, 'version-health.json'), 'utf8') === '{broken json');
}
/* 9 非法状态跳转拒绝; 旧格式状态兼容 */
{
  const t = mk();
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries });
  guard.markPhase(t.data, 'MIGRATING');
  let threw = false; try { guard.markPhase(t.data, 'PREPARED'); } catch (e) { threw = /invalid_transition/.test(e.message); }
  ok('U04-24 非法跳转拒绝', threw);
  const t2 = mk();
  fs.writeFileSync(path.join(t2.data, 'version-health.json'),
    JSON.stringify({ lastGood: '1.0.88', pending: { from: '1.0.88', to: '1.0.90', attempts: 1, crashes: 0, at: 1 }, failed: [] }));
  ok('U04-25 旧状态兼容watch', guard.checkBoot(t2.data, '1.0.90').action === 'watch');
}
console.log(`\nV09-U04 ${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
