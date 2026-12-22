'use strict';
/* V09 U04 GPT五项整改探针: 旧六崩溃点回归 + 五项负例。
   隔离临时目录, 真文件/哈希, 非 Windows 真机。 */
const fs = require('fs'); const os = require('os'); const path = require('path');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', '.dscj-build', 'app');
const guard = require(path.join(APP, 'rollback-guard.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra || ''); }
}
function throws(name, fn, re) {
  try { fn(); ok(name, false, 'no-throw'); }
  catch (e) { ok(name, re.test(String(e.message || e)), e.message); }
}
function mk() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix-'));
  const data = path.join(root, 'userData'); const live = path.join(root, 'live');
  fs.mkdirSync(data); fs.mkdirSync(live);
  fs.writeFileSync(path.join(live, 'index.html'), '<html>v1.0.88 stable</html>');
  fs.writeFileSync(path.join(live, 'main.js'), '// v1.0.88');
  const entries = ['index.html', 'main.js'].map(n => ({ name: n, path: path.join(live, n) }));
  const backup = path.join(data, 'stable-backup', '1.0.88');
  return { root, data, live, backup, entries };
}
function upgradeFiles(live) {
  fs.writeFileSync(path.join(live, 'index.html'), '<html>v1.0.90 new</html>');
  fs.writeFileSync(path.join(live, 'main.js'), '// v1.0.90');
}
function rec(t) { guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: t.entries }); }

/* 旧场景回归: 升级前崩溃 / 半成品回滚 / 迁移崩溃 / VERIFIED / 回滚中崩溃 */
{
  const t = mk(); rec(t);
  const s = guard.readState(t.data);
  ok('R01 PREPARED+清单+摘要+备份', s.phase === 'PREPARED' && s.stable.version === '1.0.88' &&
    s.stable.files.length === 2 && /^[0-9a-f]{64}$/.test(s.stable.digest) &&
    fs.existsSync(path.join(t.backup, 'index.html')) && guard.verifyStable(t.data, t.backup).ok);
  const r = guard.checkBoot(t.data, '1.0.88');
  ok('R02 升级前崩溃回稳定版', r.action === 'recovered-stable' && guard.readState(t.data).phase === 'COMMITTED');
}
{
  const t = mk(); rec(t);
  fs.writeFileSync(path.join(t.live, 'index.html'), '<html>half');
  fs.writeFileSync(path.join(t.live, 'new-only.js'), '// only in new version');
  guard.markPhase(t.data, 'MIGRATING');
  guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90');
  ok('R03 半成品第3启ROLLBACK', guard.checkBoot(t.data, '1.0.90').action === 'rollback');
  const rs = guard.restoreStableFiles(t.data, t.backup, t.live);
  ok('R04 恢复并删新版独有文件', rs.ok && rs.removed.includes('new-only.js') &&
    !fs.existsSync(path.join(t.live, 'new-only.js')));
  ok('R05 回滚完整集合复验COMMITTED', guard.completeRollback(t.data, t.live).ok &&
    guard.checkBoot(t.data, '1.0.88').action === 'ok');
}
{
  const t = mk(); rec(t); upgradeFiles(t.live);
  guard.markPhase(t.data, 'MIGRATING');
  guard.checkBoot(t.data, '1.0.90'); guard.noteCrash(t.data, '1.0.90');
  guard.checkBoot(t.data, '1.0.90'); guard.noteCrash(t.data, '1.0.90');
  ok('R06 迁移崩溃达阈值回滚', guard.checkBoot(t.data, '1.0.90').action === 'rollback');
  const r1 = guard.checkBoot(t.data, '1.0.90');
  ok('R07 回滚中崩溃续回滚幂等', r1.action === 'rollback' && r1.resume === true &&
    guard.readState(t.data).failed.filter(v => v === '1.0.90').length === 1);
  guard.restoreStableFiles(t.data, t.backup, t.live);
  ok('R08 续回滚完成', guard.completeRollback(t.data, t.live).ok);
}
{
  const t = mk(); rec(t); upgradeFiles(t.live);
  guard.markPhase(t.data, 'MIGRATING'); guard.markPhase(t.data, 'VERIFIED');
  ok('R09 VERIFIED未提交lastGood旧', guard.readState(t.data).lastGood === '1.0.88');
  guard.markGood(t.data, '1.0.90', { entries: t.entries });
  const s = guard.readState(t.data);
  ok('R10 健康后COMMITTED+新清单一致', s.phase === 'COMMITTED' && s.lastGood === '1.0.90' &&
    s.stable.version === '1.0.90' && guard.verifyStable(t.data, t.live).ok);
}

/* GPT-1 无清单/无备份阻止升级 */
{
  const t = mk();
  throws('G1a 无清单recordPending抛错', () => guard.recordPending(t.data, '1.0.88', '1.0.90'), /no_stable_manifest/);
  throws('G1b 空清单抛错', () => guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: [] }), /invalid_manifest/);
  throws('G1c 清单文件缺失抛错', () => guard.recordPending(t.data, '1.0.88', '1.0.90',
    { stableEntries: [{ name: 'x.js', path: path.join(t.live, 'nope.js') }] }), /ENOENT/);
  const files = guard.buildManifest(t.entries);
  throws('G1d 有清单无备份目录抛错', () => guard.recordPending(t.data, '1.0.88', '1.0.90',
    { stableFiles: files }), /no_stable_manifest/);
  fs.mkdirSync(path.join(t.root, 'bak'));
  throws('G1e 备份与清单不符抛错', () => guard.recordPending(t.data, '1.0.88', '1.0.90',
    { stableFiles: files, backupDir: path.join(t.root, 'bak') }), /backup_verify_failed/);
  ok('G1f 阻止后无pending残留', guard.readState(t.data).pending === null);
}

/* GPT-2 额外文件/清单完整性 */
{
  const t = mk(); rec(t); upgradeFiles(t.live);
  fs.writeFileSync(path.join(t.live, 'extra.js'), '// extra');
  const files = guard.readState(t.data).stable.files;
  const v = guard.verifyManifest(files, t.live);
  ok('G2a 额外文件算不一致', !v.ok && v.mismatches.includes('extra:extra.js'));
  ok('G2b allowExtra显式放宽仍查哈希', !guard.verifyManifest(files, t.live, { allowExtra: true }).ok);
  guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90');
  guard.restoreStableFiles(t.data, t.backup, t.live);
  fs.writeFileSync(path.join(t.live, 'sneaky.js'), '// residual');
  const c = guard.completeRollback(t.data, t.live);
  ok('G2c 独有文件残留不报回滚成功', !c.ok && c.action === 'fail-closed' &&
    c.mismatches.includes('extra:sneaky.js') && guard.readState(t.data).phase === 'ROLLBACK');
  fs.rmSync(path.join(t.live, 'sneaky.js'));
  ok('G2d 清掉残留后可完成', guard.completeRollback(t.data, t.live).ok);
  const s = JSON.parse(fs.readFileSync(path.join(t.data, 'version-health.json'), 'utf8'));
  s.stable.files[0].sha256 = '0'.repeat(64);
  fs.writeFileSync(path.join(t.data, 'version-health.json'), JSON.stringify(s));
  ok('G2e 清单被改摘要不符判损坏', guard.checkBoot(t.data, '1.0.88').action === 'fail-closed');
}

/* GPT-3 状态机/markGood */
{
  const t = mk(); rec(t);
  throws('G3a PREPARED直达COMMITTED拒绝', () => guard.markPhase(t.data, 'COMMITTED'), /invalid_transition/);
  throws('G3b PREPARED直达VERIFIED拒绝', () => guard.markPhase(t.data, 'VERIFIED'), /invalid_transition/);
  throws('G3c PREPARED markGood拒绝', () => guard.markGood(t.data, '1.0.90', { entries: t.entries }), /invalid_transition/);
  guard.checkBoot(t.data, '1.0.90');
  throws('G3d 无清单markGood拒绝', () => guard.markGood(t.data, '1.0.90'), /no_manifest/);
  ok('G3e 拒绝后lastGood未脱节', guard.readState(t.data).lastGood === '1.0.88' &&
    guard.readState(t.data).stable.version === '1.0.88');
  throws('G3f markGood错版本拒绝', () => guard.markGood(t.data, '1.0.91', { entries: t.entries }), /pending_other/);
  upgradeFiles(t.live);
  guard.markGood(t.data, '1.0.90', { entries: t.entries });
  ok('G3g MIGRATING带清单可提交', guard.readState(t.data).phase === 'COMMITTED' &&
    guard.readState(t.data).lastGood === guard.readState(t.data).stable.version);
}

/* GPT-4 严格Schema不静默丢弃 */
{
  const cases = [
    ['stable非法', { schema: 2, phase: 'COMMITTED', lastGood: '1.0.88', stable: { version: 'bad', at: 1, files: [] }, pending: null, failed: [], rollback: null }],
    ['pending非法', { schema: 2, phase: 'MIGRATING', lastGood: '1.0.88', stable: null, pending: { from: '1.0.88', to: 'x', attempts: 0, crashes: 0, at: 1, phase: 'MIGRATING' }, failed: [], rollback: null }],
    ['failed含非法', { schema: 2, phase: 'COMMITTED', lastGood: '1.0.88', stable: null, pending: null, failed: ['1.0.90', 'junk'], rollback: null }],
    ['lastGood与清单不一致', null],
    ['未知字段', { schema: 2, phase: 'COMMITTED', lastGood: '', stable: null, pending: null, failed: [], rollback: null, evil: 1 }],
    ['阶段pending不一致', { schema: 2, phase: 'PREPARED', lastGood: '1.0.88', stable: null, pending: null, failed: [], rollback: null }],
    ['旧格式failed非法', { lastGood: '1.0.88', pending: null, failed: ['junk'] }]
  ];
  cases.forEach(([name, state], i) => {
    const t = mk();
    let st = state;
    if (!st) {
      rec(t);
      st = JSON.parse(fs.readFileSync(path.join(t.data, 'version-health.json'), 'utf8'));
      st.lastGood = '1.0.99';
    }
    fs.writeFileSync(path.join(t.data, 'version-health.json'), JSON.stringify(st));
    const r = guard.checkBoot(t.data, '1.0.90');
    ok('G4-' + (i + 1) + ' ' + name + ' fail-closed', r.action === 'fail-closed' && r.reason === 'state_corrupt');
  });
  const t = mk();
  fs.writeFileSync(path.join(t.data, 'version-health.json'),
    JSON.stringify({ lastGood: '1.0.88', pending: { from: '1.0.88', to: '1.0.90', attempts: 1, crashes: 0, at: 1 }, failed: [] }));
  ok('G4-8 合法旧格式仍兼容', guard.checkBoot(t.data, '1.0.90').action === 'watch');
}

/* GPT-5 main.js接线静态核验(真实调用链, 非仅diff) */
{
  const main = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
  ok('G5a rbRecordPending传stableEntries', /recordPending\(rbRoot\(\), currentVersion\(\), to, \{ stableEntries: entries \}\)/.test(main));
  ok('G5b rbMarkGood带entries', /markGood\(rbRoot\(\), currentVersion\(\), \{ entries \}\)/.test(main));
  ok('G5c 三路升级检查返回值', (main.match(/if \(!rbRecordPending\(/g) || []).length === 3);
  ok('G5d 无裸调用残留', !/^\s*rbRecordPending\(/m.test(main));
  ok('G5e 清单含核心文件', ['index.html', 'main.js', 'rollback-guard.js', 'db.js'].every(n => main.includes("'" + n + "'")));
}

console.log(`\nV09-U04-FIX ${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
