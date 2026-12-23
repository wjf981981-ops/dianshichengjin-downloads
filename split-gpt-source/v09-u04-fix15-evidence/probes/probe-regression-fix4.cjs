'use strict';
/* V09 U04 GPT 新阻塞探针(第四轮): exe/dll 占用整树一致性 /
   安装范围对照 / Windows 路径语义。隔离临时目录真文件,
   Linux headless, 占用以注入 rename 失败模拟, 非真机。 */
const fs = require('fs'); const os = require('os'); const path = require('path');
const { execFileSync } = require('child_process');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', '.dscj-build', 'app');
const guard = require(path.join(APP, 'rollback-guard.js'));
const M = require(path.join(APP, 'rollback-manifest.js'));
const D = require(path.join(APP, 'rollback-deferred.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra || ''); }
}
const CORE = guard.REQUIRED_CORE;
function mkInstall(layout) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix4-'));
  const inst = path.join(root, layout === 'velopack' ? 'current' : 'Dianshichengjin');
  const app = path.join(inst, 'resources', 'app');
  fs.mkdirSync(path.join(inst, 'locales'), { recursive: true });
  fs.mkdirSync(app, { recursive: true });
  for (const n of CORE) fs.writeFileSync(path.join(app, n), '// ' + n + ' v88');
  fs.writeFileSync(path.join(app, 'index.html'), '<html>v88</html>');
  const runtime = guard.REQUIRED_RUNTIME.slice(); /* fix6适配: 运行时23项全必需 */
  for (const n of runtime) fs.writeFileSync(path.join(inst, n), 'runtime88:' + n);
  if (layout === 'velopack') {
    fs.writeFileSync(path.join(root, 'Update.exe'), 'velopack-update');
    fs.mkdirSync(path.join(root, 'packages'));
  }
  if (layout === 'nsis') fs.writeFileSync(path.join(inst, '卸载.exe'), 'uninstaller');
  const data = path.join(root, 'userData'); fs.mkdirSync(data);
  return { root, inst, app, data, runtime,
    backup: path.join(data, 'stable-backup', '1.0.88') };
}
function toV90(t) {
  fs.writeFileSync(path.join(t.inst, 'ffmpeg.dll'), 'runtime90:ffmpeg.dll');
  fs.writeFileSync(path.join(t.inst, 'Dianshichengjin.exe'), 'runtime90:exe');
  fs.writeFileSync(path.join(t.app, 'index.html'), '<html>v90</html>');
  fs.writeFileSync(path.join(t.inst, 'new-only.dll'), 'only90');
}

/* 项1: 占用整树一致性 */
{
  const t = mkInstall('velopack');
  const entries = guard.collectInstallEntries(t.app);
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: entries });
  toV90(t);
  const st = guard.readState(t.data);
  const staged = D.stageDeferredRollback(t.data, t.backup, t.inst, st.stable.files, '1.0.88') /* fix10适配: stage须带stableVersion */;
  ok('D01 stage成功且目标树未被碰(仍v90整树)',
    staged.ok && fs.readFileSync(path.join(t.inst, 'ffmpeg.dll'), 'utf8') === 'runtime90:ffmpeg.dll' &&
    fs.existsSync(path.join(t.inst, 'new-only.dll')));
  ok('D02 staging完整集合复验通过',
    guard.verifyStable(t.data, staged.journal.stagingDir).ok);
  /* 模拟 exe/dll 占用: 整目录 rename 失败 */
  const busy = () => { const e = new Error('EBUSY'); e.code = 'EBUSY'; throw e; };
  const c1 = D.commitDeferredRollback(t.data, { renameSync: busy, expectedTargetDir: t.inst }) /* fix8适配: 目标身份绑定 */;
  ok('D03 占用时commit失败且目标树原样无混合',
    !c1.ok && c1.error === 'target_busy' &&
    fs.readFileSync(path.join(t.inst, 'Dianshichengjin.exe'), 'utf8') === 'runtime90:exe' &&
    fs.readFileSync(path.join(t.app, 'index.html'), 'utf8') === '<html>v90</html>' &&
    D.readJournal(t.data, t.inst).journal.phase === 'STAGED');
  const c2 = D.commitDeferredRollback(t.data, { expectedTargetDir: t.inst });
  ok('D04 释放后整树交换成功(运行时+界面全回v88,独有dll消失)',
    c2.ok && fs.readFileSync(path.join(t.inst, 'ffmpeg.dll'), 'utf8') === 'runtime88:ffmpeg.dll' &&
    fs.readFileSync(path.join(t.app, 'index.html'), 'utf8') === '<html>v88</html>' &&
    !fs.existsSync(path.join(t.inst, 'new-only.dll')) &&
    !fs.existsSync(c2.journal.failedDir));
  ok('D05 交换后completeRollback复验COMMITTED',
    guard.completeRollback(t.data, t.inst).ok);
  D.clearJournal(t.data);
  ok('D06 journal清理后recover=none',
    D.recoverDeferredRollback(t.data, { expectedTargetDir: t.inst }).action === 'none');
}
{
  /* 交换中途崩溃: 目标已移走 staging未就位 -> recover续完 */
  const t = mkInstall('velopack');
  guard.recordPending(t.data, '1.0.88', '1.0.90',
    { stableEntries: guard.collectInstallEntries(t.app) });
  toV90(t);
  const st = guard.readState(t.data);
  const staged = D.stageDeferredRollback(t.data, t.backup, t.inst, st.stable.files, '1.0.88') /* fix10适配: stage须带stableVersion */;
  const j = staged.journal;
  j.phase = 'SWAPPING';
  fs.writeFileSync(path.join(t.data, 'rollback-deferred.json'), JSON.stringify(j));
  fs.renameSync(t.inst, j.failedDir); /* 崩溃点 */
  const rec = D.recoverDeferredRollback(t.data, { expectedTargetDir: t.inst });
  ok('D07 交换中途崩溃recover续完且整树v88',
    rec.ok && rec.action === 'done' &&
    fs.readFileSync(path.join(t.inst, 'ffmpeg.dll'), 'utf8') === 'runtime88:ffmpeg.dll' &&
    guard.completeRollback(t.data, t.inst).ok);
}
{
  /* staging被篡改 -> stage复验拒绝, 目标不动; journal损坏fail-closed */
  const t = mkInstall('velopack');
  guard.recordPending(t.data, '1.0.88', '1.0.90',
    { stableEntries: guard.collectInstallEntries(t.app) });
  fs.writeFileSync(path.join(t.backup, 'ffmpeg.dll'), 'tampered-backup');
  const st = guard.readState(t.data);
  const staged = D.stageDeferredRollback(t.data, t.backup, t.inst, st.stable.files, '1.0.88') /* fix10适配: stage须带stableVersion */;
  ok('D08 备份篡改stage拒绝', !staged.ok && staged.error === 'backup_verify_failed');
  fs.writeFileSync(path.join(t.data, 'rollback-deferred.json'), '{bad');
  const rec = D.recoverDeferredRollback(t.data, { expectedTargetDir: t.inst });
  ok('D09 journal损坏fail-closed', !rec.ok && rec.action === 'fail-closed');
}
{
  /* helper 真跑: 等假pid退出后交换(无exe重启) */
  const t = mkInstall('velopack');
  guard.recordPending(t.data, '1.0.88', '1.0.90',
    { stableEntries: guard.collectInstallEntries(t.app) });
  toV90(t);
  const st = guard.readState(t.data);
  D.stageDeferredRollback(t.data, t.backup, t.inst, st.stable.files, '1.0.88') /* fix10适配: stage须带stableVersion */;
  const helperDir = path.join(t.data, 'rollback-helper');
  fs.mkdirSync(helperDir);
  for (const n of ['rollback-helper.js', 'rollback-deferred.js', 'rollback-manifest.js']) {
    fs.copyFileSync(path.join(APP, n), path.join(helperDir, n));
  }
  /* fix8适配: helper 必须带真实 exe 路径推导 expectedTarget;
     合成 exe 非可执行, relaunch 复验失败退出5如实, 交换本身
     DONE+整树v88; verified 成功路径由 fix8 探针真跑覆盖。 */
  const hr = require('child_process').spawnSync(process.execPath,
    [path.join(helperDir, 'rollback-helper.js'), t.data, '999999',
     path.join(t.inst, 'Dianshichengjin.exe')],
    { stdio: 'pipe', env: Object.assign({}, process.env,
      { DSCJ_RB_VERIFY_MS: '500', DSCJ_RB_RETRY_MS: '50' }) });
  ok('D10 helper外部进程整树交换成功(relaunch未复验退出5)',
    hr.status === 5 &&
    fs.readFileSync(path.join(t.inst, 'ffmpeg.dll'), 'utf8') === 'runtime88:ffmpeg.dll' &&
    D.readJournal(t.data, t.inst).journal.phase === 'DONE');
}

/* 项2: 安装范围对照 */
{
  const t = mkInstall('velopack');
  const info = guard.installScopeInfo(t.app);
  ok('S01 Velopack布局登记树外Update.exe/packages',
    info.layout === 'velopack-current' && info.root === t.inst &&
    info.outside.includes('Update.exe') && info.outside.includes('packages/'));
  const names = guard.collectInstallEntries(t.app).map(e => e.name);
  ok('S02 清单=树内全部且不含树外Update.exe',
    names.includes('Dianshichengjin.exe') &&
    names.includes('resources/app/rollback-deferred.js') &&
    names.includes('resources/app/rollback-helper.js') &&
    !names.some(n => n.includes('Update.exe')));
  const t2 = mkInstall('nsis');
  const info2 = guard.installScopeInfo(t2.app);
  const names2 = guard.collectInstallEntries(t2.app).map(e => e.name);
  ok('S03 NSIS布局卸载.exe在树内进清单',
    info2.layout === 'nsis-installed' && names2.includes('卸载.exe'));
  const mainSrc = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
  ok('S04 main真实链走延迟交换+helper+ELECTRON_RUN_AS_NODE',
    mainSrc.includes('stageDeferredRollback') &&
    mainSrc.includes('rollback-helper.js') &&
    mainSrc.includes('ELECTRON_RUN_AS_NODE') &&
    mainSrc.includes('recoverDeferredRollback'));
}

/* 项3: Windows 路径语义 */
{
  const bad = ['CON', 'con.txt', 'PRN', 'aux.js', 'NUL', 'COM1', 'lpt9.dll',
    'a:b', 'a\\b', 'name.', 'name ', 'a//b', './a', 'a/../b', '/abs',
    'C:/x', 'a'.repeat(256), 'é.js' /* 非NFC */];
  ok('W01 validName拒绝Windows非法名(' + bad.length + '例)',
    bad.every(n => !M.validName(n)),
    bad.filter(n => M.validName(n)).join(','));
  ok('W02 validName接受正常名',
    ['main.js', 'locales/zh-CN.pak', '卸载.exe', 'resources/app/index.html']
      .every(n => M.validName(n)));
  const dup = [{ name: 'Main.js', sha256: 'a'.repeat(64), size: 1 },
    { name: 'main.js', sha256: 'b'.repeat(64), size: 1 }];
  ok('W03 清单大小写重复拒绝', !M.validManifest(dup));
  const t = mkInstall('velopack');
  let threw = '';
  if (process.platform === 'win32') {
    /* NTFS 通常不能并存大小写不同的目录项; 注入 readdir 别名,
       让 collector 在路径可解析时命中重复项防线。 */
    const originalReadDir = fs.readdirSync;
    fs.readdirSync = function (dir, ...args) {
      const names = originalReadDir.call(fs, dir, ...args);
      return path.resolve(dir) === path.resolve(t.app) ? names.concat('MAIN.js') : names;
    };
    try { guard.collectInstallEntries(t.app); } catch (e) { threw = e.message; }
    finally { fs.readdirSync = originalReadDir; }
  } else {
    /* Linux 大小写敏感: 创建真实 MAIN.js, 避免重复检测前 lstat ENOENT。 */
    fs.writeFileSync(path.join(t.app, 'MAIN.js'), 'dup');
    try { guard.collectInstallEntries(t.app); } catch (e) { threw = e.message; }
  }
  ok('W04 收集时大小写重复文件抛错阻止升级',
    /windows_duplicate_path/.test(threw), threw);
  /* 项4: Windows fsync 句柄语义。模拟只读文件句柄 fsync 被拒绝,
     覆盖备份、恢复和 stage 三条生产路径。 */
  {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-fsync-'));
    const root = path.join(base, 'userData'), srcDir = path.join(base, 'src');
    const target = path.join(base, 'install');
    fs.mkdirSync(srcDir, { recursive: true }); fs.mkdirSync(target, { recursive: true });
    const src = path.join(srcDir, 'main.js');
    fs.writeFileSync(src, 'stable'); fs.writeFileSync(path.join(target, 'main.js'), 'updated');
    const modes = new Map();
    const originalOpen = fs.openSync, originalFsync = fs.fsyncSync, originalClose = fs.closeSync;
    fs.openSync = function (file, flags, ...args) {
      const fd = originalOpen.call(fs, file, flags, ...args); modes.set(fd, flags); return fd;
    };
    fs.fsyncSync = function (fd) {
      if (modes.get(fd) === 'r') { const e = new Error('simulated_windows_readonly_fsync'); e.code = 'EBADF'; throw e; }
      return originalFsync.call(fs, fd);
    };
    fs.closeSync = function (fd) { try { return originalClose.call(fs, fd); } finally { modes.delete(fd); } };
    let backupOk = false, restoreOk = false, stageOk = false, error = '', installRoot = null;
    try {
      const b = guard.prepareStableBackup(root, '1.0.1', [{ name: 'main.js', path: src }]);
      backupOk = fs.existsSync(path.join(b.dir, 'main.js'));
      guard.recordPending(root, '1.0.1', '1.0.2',
        { stableFiles: b.files, backupDir: b.dir, backupRel: b.rel });
      const restored = guard.restoreStableFiles(root, b.dir, target);
      restoreOk = restored.ok && fs.readFileSync(path.join(target, 'main.js'), 'utf8') === 'stable';
      const install = mkInstall('velopack');
      installRoot = install.root;
      guard.recordPending(install.data, '1.0.88', '1.0.90',
        { stableEntries: guard.collectInstallEntries(install.app) });
      const state = guard.readState(install.data);
      const staged = D.stageDeferredRollback(install.data, install.backup,
        install.inst, state.stable.files, '1.0.88');
      stageOk = staged.ok;
      if (!stageOk) error = 'stage:' + (staged.error || JSON.stringify(staged));
    } catch (e) { error = e.message; }
    finally { fs.openSync = originalOpen; fs.fsyncSync = originalFsync; fs.closeSync = originalClose; }
    ok('F01 prepareStableBackup 在只读fsync被拒时仍成功', backupOk, error);
    ok('F02 restoreStableFiles 在只读fsync被拒时仍成功', restoreOk, error);
    ok('F03 stageDeferredRollback 在只读fsync被拒时仍成功', stageOk, error);
    if (installRoot) fs.rmSync(installRoot, { recursive: true, force: true });
    fs.rmSync(base, { recursive: true, force: true });
  }
  /* verify-hashes Windows 语义负例 */
  const vh = process.env.DSCJ_VERIFY_HASHES ||
    path.join(__dirname, 'verify-hashes.py');
  function vhCase(mutate) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'vh-'));
    fs.writeFileSync(path.join(d, 'a.txt'), 'x');
    const crypto = require('crypto');
    const sha = crypto.createHash('sha256').update('x').digest('hex');
    let rows = ['./a.txt,' + sha + ',1', './HASHES.csv,,0'];
    rows = mutate(rows, sha, d);
    fs.writeFileSync(path.join(d, 'HASHES.csv'), rows.join('\n') + '\n');
    try { execFileSync(process.env.DSCJ_PYTHON || 'python3', [vh, d], { stdio: 'pipe' }); return 0; }
    catch (e) { return e.status; }
  }
  ok('W05 verify-hashes正常通过', vhCase(r => r) === 0);
  ok('W06 verify-hashes拒绝CON保留名',
    vhCase((r, sha) => ['./CON.txt,' + sha + ',1', './HASHES.csv,,0']) === 1);
  ok('W07 verify-hashes拒绝大小写重复行',
    vhCase((r, sha) => ['./a.txt,' + sha + ',1', './A.txt,' + sha + ',1',
      './HASHES.csv,,0']) === 1);
  ok('W08 verify-hashes拒绝反斜杠逃逸',
    vhCase((r, sha) => ['.\\..\\evil.txt,' + sha + ',1', './HASHES.csv,,0']) === 1);
}
console.log('TOTAL ' + pass + '/' + (pass + fail) + (fail ? ' FAIL' : ' PASS'));
process.exit(fail ? 1 : 0);
