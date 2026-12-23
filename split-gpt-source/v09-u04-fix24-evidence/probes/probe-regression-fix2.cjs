'use strict';
/* V09 U04 GPT四项整改探针(第二轮): 真实回滚链/VERIFIED不可绕过/
   稳定清单完整集合/旧场景回归。隔离临时目录, 真文件/哈希,
   Linux headless, 非 Windows 真机。 */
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
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix2-'));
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

/* 旧场景回归(适配 VERIFIED 两步提交) */
{
  const t = mk(); rec(t);
  const s = guard.readState(t.data);
  ok('R01 PREPARED+清单+摘要+备份', s.phase === 'PREPARED' && s.stable.version === '1.0.88' &&
    s.stable.files.length === 2 && /^[0-9a-f]{64}$/.test(s.stable.digest) &&
    fs.existsSync(path.join(t.backup, 'index.html')) && guard.verifyStable(t.data, t.backup).ok);
  ok('R02 升级前崩溃回稳定版', guard.checkBoot(t.data, '1.0.88').action === 'recovered-stable' &&
    guard.readState(t.data).phase === 'COMMITTED');
}
{
  const t = mk(); rec(t);
  fs.writeFileSync(path.join(t.live, 'index.html'), '<html>half');
  fs.writeFileSync(path.join(t.live, 'new-only.js'), '// only in new version');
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
  guard.checkBoot(t.data, '1.0.90');
  const v = guard.markVerified(t.data, '1.0.90', { entries: t.entries });
  ok('R09 VERIFIED绑摘要lastGood旧', guard.readState(t.data).phase === 'VERIFIED' &&
    guard.readState(t.data).pending.verifiedDigest === v.digest &&
    guard.readState(t.data).lastGood === '1.0.88');
  guard.markGood(t.data, '1.0.90', { files: v.files });
  const s = guard.readState(t.data);
  ok('R10 健康后COMMITTED+新清单一致', s.phase === 'COMMITTED' && s.lastGood === '1.0.90' &&
    s.stable.version === '1.0.90' && guard.verifyStable(t.data, t.live).ok);
}

/* GPT-2 VERIFIED 不可绕过 */
{
  const t = mk(); rec(t); upgradeFiles(t.live);
  throws('V01 PREPARED markVerified拒绝', () => guard.markVerified(t.data, '1.0.90', { entries: t.entries }), /invalid_transition/);
  throws('V02 PREPARED markGood拒绝', () => guard.markGood(t.data, '1.0.90', { entries: t.entries }), /not_verified/);
  throws('V03 markPhase跳VERIFIED拒绝', () => guard.markPhase(t.data, 'VERIFIED'), /invalid_transition/);
  throws('V04 markPhase跳COMMITTED拒绝', () => guard.markPhase(t.data, 'COMMITTED'), /invalid_transition/);
  guard.checkBoot(t.data, '1.0.90'); /* -> MIGRATING */
  ok('V05 已进MIGRATING', guard.readState(t.data).phase === 'MIGRATING');
  throws('V06 MIGRATING直达COMMITTED拒绝', () => guard.markGood(t.data, '1.0.90', { entries: t.entries }), /not_verified:MIGRATING/);
  throws('V07 无清单markVerified拒绝', () => guard.markVerified(t.data, '1.0.90'), /no_manifest/);
  throws('V08 markVerified错版本拒绝', () => guard.markVerified(t.data, '1.0.91', { entries: t.entries }), /pending_other/);
  ok('V09 拒绝后仍MIGRATING+lastGood旧', guard.readState(t.data).phase === 'MIGRATING' &&
    guard.readState(t.data).lastGood === '1.0.88');
  const v = guard.markVerified(t.data, '1.0.90', { entries: t.entries });
  const v2 = guard.markVerified(t.data, '1.0.90', { entries: t.entries });
  ok('V10 重复markVerified同摘要幂等', v2.digest === v.digest);
  fs.writeFileSync(path.join(t.live, 'main.js'), '// tampered after verify');
  throws('V11 验证后改文件markGood摘要不符拒绝',
    () => guard.markGood(t.data, '1.0.90', { entries: t.entries }), /verified_digest_mismatch/);
  throws('V12 验证后改文件重复markVerified拒绝',
    () => guard.markVerified(t.data, '1.0.90', { entries: t.entries }), /verified_digest_mismatch/);
  upgradeFiles(t.live);
  guard.markGood(t.data, '1.0.90', { files: v.files });
  ok('V13 摘要一致才COMMITTED', guard.readState(t.data).phase === 'COMMITTED');
}
{
  /* 旧版遗留无摘要 VERIFIED: markGood 拒绝, markVerified 补绑后可提交 */
  const t = mk(); rec(t); upgradeFiles(t.live);
  guard.checkBoot(t.data, '1.0.90');
  const f = path.join(t.data, 'version-health.json');
  const s = JSON.parse(fs.readFileSync(f, 'utf8'));
  s.phase = 'VERIFIED'; s.pending.phase = 'VERIFIED';
  fs.writeFileSync(f, JSON.stringify(s));
  throws('V14 无摘要VERIFIED markGood拒绝', () => guard.markGood(t.data, '1.0.90', { entries: t.entries }), /not_verified/);
  const v = guard.markVerified(t.data, '1.0.90', { entries: t.entries });
  guard.markGood(t.data, '1.0.90', { files: v.files });
  ok('V15 补绑摘要后可提交', guard.readState(t.data).phase === 'COMMITTED');
  const badDigest = mk(); rec(badDigest);
  const f2 = path.join(badDigest.data, 'version-health.json');
  const s2 = JSON.parse(fs.readFileSync(f2, 'utf8'));
  s2.pending.verifiedDigest = 'junk';
  fs.writeFileSync(f2, JSON.stringify(s2));
  ok('V16 verifiedDigest非法判损坏fail-closed',
    guard.checkBoot(badDigest.data, '1.0.90').action === 'fail-closed');
}

/* GPT-3 稳定清单完整集合(递归) */
function mkApp() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04app-'));
  const app = path.join(root, 'app');
  for (const n of guard.REQUIRED_CORE) {
    fs.mkdirSync(app, { recursive: true });
    fs.writeFileSync(path.join(app, n), 'core:' + n);
  }
  const extra = ['voice/checkout_success.mp3', 'drivers/xprinter-80-driver.exe',
    'tools/7za.exe', 'node_modules/better-sqlite3/lib/database.js',
    'node_modules/better-sqlite3/build/Release/better_sqlite3.node',
    'icon-512.png'];
  for (const n of extra) {
    fs.mkdirSync(path.dirname(path.join(app, n)), { recursive: true });
    fs.writeFileSync(path.join(app, n), 'x:' + n);
  }
  fs.writeFileSync(path.join(app, 'index.html.bak-pre-test'), 'old');
  fs.writeFileSync(path.join(app, 'main.js.tmp-1234'), 'tmp');
  return { root, app, extra };
}
{
  const { app, extra } = mkApp();
  const entries = guard.collectEntries(app);
  const names = entries.map(e => e.name);
  ok('C01 递归含子目录全部文件', extra.every(n => names.includes(n)) &&
    guard.REQUIRED_CORE.every(n => names.includes(n)),
    names.join(','));
  ok('C02 排除编辑备份/瞬时文件', !names.some(n => n.includes('.bak') || n.includes('.tmp-')));
  ok('C03 清单文件数=必需+子目录', entries.length === guard.REQUIRED_CORE.length + extra.length,
    String(entries.length));
  const hot = path.join(app, '..', 'hot-index.html');
  fs.writeFileSync(hot, 'hot index');
  const withHot = guard.collectEntries(app, { 'index.html': hot });
  ok('C04 热版界面override映射', withHot.find(e => e.name === 'index.html').path === hot &&
    withHot.length === entries.length);
  fs.rmSync(path.join(app, 'db.js'));
  throws('C05 缺必需文件收集抛错', () => guard.collectEntries(app), /missing_core_file:db\.js/);
  fs.writeFileSync(path.join(app, 'db.js'), 'core:db.js');
  try {
    fs.symlinkSync(path.join(app, 'main.js'), path.join(app, 'link.js'));
    throws('C06 符号链接收集抛错', () => guard.collectEntries(app), /invalid_app_file:link\.js/);
    fs.rmSync(path.join(app, 'link.js'));
  } catch (e) { ok('C06 符号链接收集抛错(平台不支持跳过)', true); }
  /* 完整集合备份->新版污染->恢复: 子目录独有文件也被删, .bak 不动 */
  const data = path.join(app, '..', 'userData'); fs.mkdirSync(data);
  guard.recordPending(data, '1.0.88', '1.0.90', { stableEntries: entries });
  const s = guard.readState(data);
  ok('C07 稳定清单为完整集合', s.stable.files.length === entries.length &&
    s.stable.files.some(f => f.name === 'node_modules/better-sqlite3/build/Release/better_sqlite3.node'));
  fs.writeFileSync(path.join(app, 'voice', 'new-only.mp3'), 'new');
  fs.writeFileSync(path.join(app, 'main.js'), 'new main');
  guard.checkBoot(data, '1.0.90'); guard.checkBoot(data, '1.0.90'); guard.checkBoot(data, '1.0.90');
  const backup = path.join(data, s.stable.backup);
  const rs = guard.restoreStableFiles(data, backup, app);
  ok('C08 恢复删子目录独有文件', rs.ok && rs.removed.includes('voice/new-only.mp3') &&
    fs.readFileSync(path.join(app, 'main.js'), 'utf8') === 'core:main.js');
  ok('C09 恢复不删编辑备份', fs.existsSync(path.join(app, 'index.html.bak-pre-test')));
  ok('C10 完整集合复验COMMITTED', guard.completeRollback(data, app).ok);
}
if (fs.existsSync(path.join(APP, 'index.html'))) {
  const entries = guard.collectEntries(APP);
  const names = entries.map(e => e.name);
  ok('C11 真实程序目录递归收集', entries.length > 100 &&
    names.includes('rollback-manifest.js') &&
    names.some(n => n.startsWith('voice/') && n.endsWith('.mp3')) &&
    names.some(n => n.startsWith('node_modules/')) &&
    names.some(n => n.startsWith('drivers/')),
    'count=' + entries.length);
  ok('C12 真实目录无备份文件混入', !names.some(n => /\.bak($|[-.])/.test(n)));
  console.log('INFO real app entries=' + entries.length);
}

/* GPT-1 真实回滚链: 恢复失败收集不抛错 + entries 复验 */
{
  const t = mk();
  fs.mkdirSync(path.join(t.live, 'voice'));
  fs.writeFileSync(path.join(t.live, 'voice', 'a.mp3'), 'a');
  const entries = t.entries.concat([{ name: 'voice/a.mp3', path: path.join(t.live, 'voice', 'a.mp3') }]);
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: entries });
  upgradeFiles(t.live);
  fs.rmSync(path.join(t.live, 'voice'), { recursive: true });
  fs.writeFileSync(path.join(t.live, 'voice'), 'blocking file');
  guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90');
  let rs = null; let threw = false;
  try { rs = guard.restoreStableFiles(t.data, t.backup, t.live); } catch (e) { threw = true; }
  ok('B01 恢复被阻不抛错整体报失败', !threw && rs && !rs.ok &&
    rs.error === 'restore_failed' && rs.mismatches.includes('voice/a.mp3'),
    JSON.stringify(rs));
  ok('B02 恢复失败保持ROLLBACK不误报', guard.readState(t.data).phase === 'ROLLBACK' &&
    rs.removed.includes('voice'));
  const rs2 = guard.restoreStableFiles(t.data, t.backup, t.live);
  ok('B03 续恢复幂等成功', rs2.ok && guard.completeRollback(t.data, t.live).ok);
}
{
  const t = mk(); rec(t); upgradeFiles(t.live);
  guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90');
  const bad = guard.completeRollbackEntries(t.data, t.entries);
  ok('B04 entries复验不一致fail-closed', !bad.ok && bad.action === 'fail-closed' &&
    guard.readState(t.data).phase === 'ROLLBACK');
  guard.restoreStableFiles(t.data, t.backup, t.live);
  const good = guard.completeRollbackEntries(t.data, t.entries);
  ok('B05 entries复验一致COMMITTED', good.ok && guard.readState(t.data).phase === 'COMMITTED');
}

/* GPT-1/2/3 main.js 真实接线静态核验 */
{
  const main = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
  ok('M01 清单走collectEntries递归', /rbGuard\.collectEntries\(__dirname, overrides\)/.test(main));
  ok('M02 无11核心文件旧清单', !/const core = \['index\.html'/.test(main));
  ok('M03 健康确认先markVerified后markGood',
    main.indexOf('markVerified(rbRoot()') > 0 &&
    main.indexOf('markVerified(rbRoot()') < main.indexOf('markGood(rbRoot(), cur, { files: v.files })'));
  ok('M04 rbBootCheck走真实回滚链', /return await rbExecuteRollback\(r\);/ /* fix5/6适配 async */.test(main));
  ok('M05 回滚链调restoreStableFiles', /rbGuard\.restoreStableFiles\(root, backupDir, targetDir\)/ /* fix4/6适配 targetDir */.test(main));
  ok('M06 回滚链调completeRollback复验', /rbGuard\.completeRollback\(root, targetDir\)/.test(main));
  ok('M07 已回稳定版entries复验放行', (main.match(/completeRollbackEntries\(root, entries\)/g) || []).length === 2);
  ok('M08 无恢复路径fail-closed退出', /return rbFailClosed\('新版 v'/.test(main) &&
    /app\.exit\(1\)/.test(main));
  ok('M09 三路升级检查返回值', (main.match(/if \(!rbRecordPending\(/g) || []).length === 3);
  ok('M10 无裸rbRecordPending调用', !/^\s*rbRecordPending\(/m.test(main));
}

/* 前轮保留: 无清单阻止 / 额外文件 / 严格Schema */
{
  const t = mk();
  throws('K01 无清单recordPending抛错', () => guard.recordPending(t.data, '1.0.88', '1.0.90'), /no_stable_manifest/);
  ok('K02 阻止后无pending残留', guard.readState(t.data).pending === null);
  rec(t); upgradeFiles(t.live);
  fs.writeFileSync(path.join(t.live, 'extra.js'), '// extra');
  const v = guard.verifyManifest(guard.readState(t.data).stable.files, t.live);
  ok('K03 额外文件算不一致', !v.ok && v.mismatches.includes('extra:extra.js'));
  fs.writeFileSync(path.join(t.live, 'index.html.bak-pre-x'), 'bak');
  const v2 = guard.verifyManifest(guard.readState(t.data).stable.files, t.live);
  ok('K04 编辑备份不算额外文件', !v2.mismatches.some(m => m.includes('.bak')));
  const t2 = mk();
  fs.writeFileSync(path.join(t2.data, 'version-health.json'),
    JSON.stringify({ schema: 2, phase: 'COMMITTED', lastGood: '', stable: null, pending: null, failed: ['junk'], rollback: null }));
  ok('K05 非法状态fail-closed', guard.checkBoot(t2.data, '1.0.90').action === 'fail-closed');
}

console.log(`\nV09-U04-FIX2 ${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
