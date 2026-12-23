'use strict';
/* V09 U04 GPT 三项整改探针(第三轮): rbBootCheck fail-closed /
   清单范围=安装包替换范围(安装根含 Electron 运行时) /
   verify-hashes 路径逃逸。隔离临时目录, 真文件/哈希,
   Linux headless, 非 Windows 真机。 */
const fs = require('fs'); const os = require('os'); const path = require('path');
const { execFileSync } = require('child_process');
const PINNED_PYTHON = (() => { /* fix39: never bare name (Windows cwd-first search + PATH shadow) */
  const cands = process.platform === 'win32'
    ? ['C:\\hostedtoolcache\\windows\\Python\\3.12.0\\x64\\python.exe',
       'C:\\Program Files\\Python312\\python.exe']
    : ['/usr/local/bin/python3', '/usr/bin/python3', '/bin/python3'];
  for (const c of cands) try { const r = fs.realpathSync(c);
    if (fs.statSync(r).isFile()) return r; } catch (e) {}
  return null; })();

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
const CORE = guard.REQUIRED_CORE;
function mkInstall() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix3-'));
  const inst = path.join(root, 'app-1.0.88');
  const app = path.join(inst, 'resources', 'app');
  fs.mkdirSync(path.join(inst, 'locales'), { recursive: true });
  fs.mkdirSync(app, { recursive: true });
  for (const n of CORE) fs.writeFileSync(path.join(app, n), '// ' + n + ' v1.0.88');
  fs.writeFileSync(path.join(app, 'index.html'), '<html>v1.0.88</html>');
  const runtime = guard.REQUIRED_RUNTIME.slice(); /* fix6适配: 运行时23项全必需 */
  for (const n of runtime) fs.writeFileSync(path.join(inst, n), 'runtime88:' + n);
  const data = path.join(root, 'userData'); fs.mkdirSync(data);
  return { root, inst, app, data, runtime,
    backup: path.join(data, 'stable-backup', '1.0.88') };
}

/* ---- 项2: 清单范围=安装根(含运行时), 与安装包替换范围一致 ---- */
{
  const t = mkInstall();
  ok('S01 installRootOf 定位安装根', guard.installRootOf(t.app) === t.inst);
  const entries = guard.collectInstallEntries(t.app);
  const names = entries.map(e => e.name);
  ok('S02 清单含 exe/dll/pak/locales 运行时',
    ['Dianshichengjin.exe', 'ffmpeg.dll', 'resources.pak',
     'locales/zh-CN.pak', 'resources/app/main.js',
     'resources/app/index.html'].every(n => names.includes(n)),
    names.join(','));
  ok('S03 清单文件数=安装树全部', entries.length === CORE.length + t.runtime.length,
    entries.length + ' vs ' + (CORE.length + t.runtime.length));
  guard.recordPending(t.data, '1.0.88', '1.0.90', { stableEntries: entries });
  ok('S04 稳定备份含运行时文件',
    fs.existsSync(path.join(t.backup, 'Dianshichengjin.exe')) &&
    fs.existsSync(path.join(t.backup, 'locales/zh-CN.pak')) &&
    guard.verifyStable(t.data, t.backup).ok);
  /* 新版替换整棵安装树(含运行时)后反复启动失败 -> 回滚 */
  fs.writeFileSync(path.join(t.inst, 'ffmpeg.dll'), 'runtime90:ffmpeg.dll');
  fs.writeFileSync(path.join(t.app, 'index.html'), '<html>v1.0.90</html>');
  fs.writeFileSync(path.join(t.inst, 'new-runtime.dll'), 'only in 1.0.90');
  guard.checkBoot(t.data, '1.0.90'); guard.checkBoot(t.data, '1.0.90');
  ok('S05 第3启进ROLLBACK', guard.checkBoot(t.data, '1.0.90').action === 'rollback');
  const rs = guard.restoreStableFiles(t.data, t.backup, t.inst);
  ok('S06 整树恢复: 运行时还原+新版独有 dll 删除',
    rs.ok && fs.readFileSync(path.join(t.inst, 'ffmpeg.dll'), 'utf8') === 'runtime88:ffmpeg.dll' &&
    !fs.existsSync(path.join(t.inst, 'new-runtime.dll')) &&
    rs.removed.includes('new-runtime.dll'));
  ok('S07 整树完整集合复验COMMITTED',
    guard.completeRollback(t.data, t.inst).ok &&
    guard.checkBoot(t.data, '1.0.88').action === 'ok');
  /* 运行时文件被篡改 -> 复验不通过, 不误报回滚成功 */
  fs.writeFileSync(path.join(t.inst, 'libEGL.dll'), 'tampered');
  ok('S08 运行时篡改复验拒绝', !guard.verifyStable(t.data, t.inst).ok);
}
{
  const t = mkInstall();
  fs.rmSync(path.join(t.inst, 'Dianshichengjin.exe'));
  throws('S09 缺根目录exe阻止收集(升级)', () =>
    guard.collectInstallEntries(t.app), /missing_runtime_file/);
  const t2 = mkInstall();
  fs.rmSync(path.join(t2.inst, 'resources.pak'));
  throws('S10 缺resources.pak阻止收集', () =>
    guard.collectInstallEntries(t2.app), /missing_runtime_file:resources\.pak/);
  const t3 = mkInstall();
  fs.rmSync(path.join(t3.app, 'main.js'));
  throws('S11 缺app核心文件阻止收集', () =>
    guard.collectInstallEntries(t3.app), /missing_core_file:resources\/app\/main\.js/);
}
{
  /* 真实程序目录+真实安装舞台范围对照(只读):
     slim-stage(1.0.89 Velopack 打包输入)=安装包替换范围 */
  const stage = path.join(APP, '..', 'velopack', 'slim-stage');
  if (fs.existsSync(path.join(stage, 'resources', 'app'))) {
    /* 1.0.89 舞台尚无 rollback/hot-update 等新核心文件,
       collectInstallEntries 会按缺核心抛错(预期); 范围对照
       用 walkFiles 枚举安装树: 运行时文件数与清单逻辑一致。 */
    const M = require(path.join(APP, 'rollback-manifest.js'));
    const all = M.walkFiles(stage).filter(n => !M.isExcluded(n));
    const runtimeOutside = all.filter(n => !n.startsWith('resources/app/'));
    ok('S12 真实舞台安装树含运行时文件(' + runtimeOutside.length + '个)',
      runtimeOutside.length >= 20 && all.includes('Dianshichengjin.exe') &&
      all.includes('resources.pak') && all.includes('locales/zh-CN.pak'),
      'total=' + all.length);
    console.log('INFO slim-stage tree=' + all.length +
      ' runtime=' + runtimeOutside.length +
      ' app=' + (all.length - runtimeOutside.length));
  } else console.log('SKIP S12 slim-stage 不存在');
  const cur = guard.collectEntries(APP);
  console.log('INFO current app entries=' + cur.length +
    ' (安装根范围另加运行时文件)');
}

/* ---- 项1: rbBootCheck fail-closed ---- */
{
  const t = mkInstall();
  ok('F01 当前版本非法 fail-closed',
    guard.checkBoot(t.data, '').action === 'fail-closed' &&
    guard.checkBoot(t.data, 'garbage').action === 'fail-closed' &&
    guard.checkBoot(t.data, undefined).action === 'fail-closed');
  const main = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
  const boot = main.slice(main.indexOf('function rbBootCheck'),
    main.indexOf('const DOWNLOAD_PAGE'));
  ok('F02 守卫缺失/状态目录不可用 fail-closed',
    /if \(!rbGuard \|\| !rbRoot\(\)\) \{\s*return rbFailClosed/.test(boot));
  ok('F03 检查异常 catch fail-closed(无 return false 放行)',
    /catch\(e\)\{[\s\S]*return rbFailClosed/.test(boot) &&
    !/catch\(e\)\{ return false; \}/.test(boot));
  ok('F04 未知 action fail-closed',
    boot.includes("r.action !== 'rollback'") &&
    (boot.match(/rbFailClosed/g) || []).length >= 4);
  ok('F05 仅 ok/watch/recovered-stable 放行',
    boot.includes("r.action === 'ok' || r.action === 'watch'") &&
    boot.includes("r.action === 'recovered-stable'"));
  ok('F06 rbFailClosed 退出兜底 process.exit',
    main.includes('catch(e){ process.exit(1); }'));
  ok('F07 回滚目标=安装根(旧清单除外)',
    (main.includes('const targetDir = rbInstallDir()') && main.includes('const targetDir = __dirname')) /* fix4/6适配延迟交换 */ &&
    main.includes('collectInstallEntries(__dirname, overrides)'));
}

/* ---- 项3: verify-hashes 路径逃逸 ---- */
{
  const VH = process.env.DSCJ_VERIFY_HASHES ||
    path.join(__dirname, 'verify-hashes.py');
  const crypto = require('crypto');
  function run(rows, files) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vh-'));
    for (const [rel, content] of Object.entries(files || {})) {
      const p = path.join(dir, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, content);
    }
    const sha = c => crypto.createHash('sha256').update(c).digest('hex');
    const lines = rows.map(r => r === 'SELF' ? './HASHES.csv,,0'
      : r.replace('{sha}', sha((files || {})[r.split(',')[0].slice(2)] || ''))
         .replace('{size}', String(((files || {})[r.split(',')[0].slice(2)] || '').length)));
    fs.writeFileSync(path.join(dir, 'HASHES.csv'), lines.join('\n') + '\n');
    try {
      const out = execFileSync(PINNED_PYTHON, [VH, dir], { encoding: 'utf8' });
      return { code: 0, out };
    } catch (e) { return { code: e.status, out: String(e.stdout || '') }; }
  }
  const good = run(['./a.txt,{sha},{size}', 'SELF'], { 'a.txt': 'hello' });
  ok('H01 正常清单通过', good.code === 0, good.out);
  const cases = [
    ['H02 ../ 逃逸', ['./../outside.txt,' + 'a'.repeat(64) + ',1', 'SELF'], {}],
    ['H03 反斜杠逃逸', ['.\\..\\outside.txt,' + 'a'.repeat(64) + ',1', 'SELF'], {}],
    ['H04 绝对路径', ['/etc/passwd,' + 'a'.repeat(64) + ',1', 'SELF'], {}],
    ['H05 Windows盘符', ['C:/Windows/win.ini,' + 'a'.repeat(64) + ',1', 'SELF'], {}],
    ['H06 ADS冒号', ['./a.txt:stream,' + 'a'.repeat(64) + ',1', 'SELF'], { 'a.txt': 'x' }],
    ['H07 点段别名', ['./x/./a.txt,{sha},{size}', 'SELF'], { 'x/a.txt': 'x' }],
    ['H08 空段别名', ['./x//a.txt,{sha},{size}', 'SELF'], { 'x/a.txt': 'x' }],
    ['H09 尾点别名', ['./a.txt.,{sha},{size}', 'SELF'], { 'a.txt': 'x' }],
    ['H10 大小写重复', ['./A.txt,{sha},{size}', './a.txt,{sha},{size}', 'SELF'],
      { 'A.txt': 'x', 'a.txt': 'x' }],
  ];
  for (const [name, rows, files] of cases) {
    const r = run(rows, files);
    ok(name + ' 拒绝', r.code === 1, r.out);
  }
  /* 符号链接目录逃逸: 清单指向链接内文件(内容在根外) */
  {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vh-'));
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'vh-out-'));
    fs.writeFileSync(path.join(outside, 'secret.txt'), 'secret');
    try { fs.symlinkSync(outside, path.join(dir, 'link'), 'junction'); } catch (e) { console.log('SKIP H11 符号链接目录逃逸拒绝 (symlink不可用 ' + e.code + ')'); }
    const sha = crypto.createHash('sha256').update('secret').digest('hex');
    fs.writeFileSync(path.join(dir, 'HASHES.csv'),
      './link/secret.txt,' + sha + ',6\n./HASHES.csv,,0\n');
    let code = 0, out = '';
    try { out = execFileSync(PINNED_PYTHON, [VH, dir], { encoding: 'utf8' }); }
    catch (e) { code = e.status; out = String(e.stdout || ''); }
    if (fs.existsSync(path.join(dir, 'link'))) ok('H11 符号链接目录逃逸拒绝', code === 1, out);
  }
  const extra = run(['./a.txt,{sha},{size}', 'SELF'],
    { 'a.txt': 'x', 'source/evil.js': 'y' });
  ok('H12 source/未列文件EXTRA', extra.code === 1 && extra.out.includes('EXTRA'), extra.out);
}

console.log('TOTAL pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
