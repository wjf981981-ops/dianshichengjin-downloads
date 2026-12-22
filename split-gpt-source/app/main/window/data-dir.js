'use strict';
/* split-deep: 原 main.js 第261-484行逐字切分 (磁盘/数据目录/崩溃日志/自启/记住登录)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { app, execFileSync, fs, ipcMain, path } = ctx;
ctx._diskMapCache = { at: 0, map: null };
function diskMapWin32() {
  if (ctx._diskMapCache.map && Date.now() - ctx._diskMapCache.at < 30000) return ctx._diskMapCache.map;
  const map = {};
  const parse = (txt) => {
    for (const line of String(txt || '').split(/\r?\n/)) {
      const m = /([A-Za-z]:)[,\s]+(\d+)[,\s]+(\d+)/.exec(line.trim());
      if (m) map[m[1].toUpperCase()] = { free: +m[2], total: +m[3] };
    }
  };
  try {
    parse(execFileSync('wmic.exe',
      ['logicaldisk', 'get', 'DeviceID,FreeSpace,Size', '/format:csv'],
      { windowsHide: true, timeout: 15000, encoding: 'utf8' }));
  } catch (e) { /* wmic 不可用再试 PowerShell */ }
  if (!Object.keys(map).length) {
    try {
      parse(execFileSync('powershell.exe',
        ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command',
         "Get-CimInstance Win32_LogicalDisk | ForEach-Object { \"$($_.DeviceID),$($_.FreeSpace),$($_.Size)\" }"],
        { windowsHide: true, timeout: 20000, encoding: 'utf8' }));
    } catch (e) {}
  }
  ctx._diskMapCache = { at: Date.now(), map };
  return map;
}
function diskFreeBytes(p) {
  try {
    if (typeof fs.statfsSync === 'function') {
      const st = fs.statfsSync(p);
      return st.bavail * st.bsize;
    }
  } catch (e) { /* 落到下面兼容方式, 不直接判失败 */ }
  if (process.platform === 'win32') {
    const m = /^([A-Za-z]:)/.exec(String(p || ''));
    if (m) {
      const info = diskMapWin32()[m[1].toUpperCase()];
      if (info && isFinite(info.free)) return info.free;
    }
  }
  return null; // 检测不到: 调用方必须按不放行处理
}
function diskTotalBytes(p) {
  try {
    if (typeof fs.statfsSync === 'function') {
      const st = fs.statfsSync(p);
      return st.blocks * st.bsize;
    }
  } catch (e) {}
  if (process.platform === 'win32') {
    const m = /^([A-Za-z]:)/.exec(String(p || ''));
    if (m) {
      const info = diskMapWin32()[m[1].toUpperCase()];
      if (info && isFinite(info.total)) return info.total;
    }
  }
  return null;
}
/* W007 空间预检: 检测不到(null)或不足一律不放行, 不再 spaceOk=true 盲目复制 */
function migrationSpaceOk(freeBytes, neededBytes) {
  if (freeBytes == null || !isFinite(freeBytes)) return false;
  return freeBytes >= neededBytes + Math.max(10 * 1024 * 1024, neededBytes * 0.02);
}
// DSCJ_DISK_END

// ---- 数据路径: 默认非系统盘 (D盘优先, 无D选最大盘) \点石成金数据, 可改 ----
function pickDataDrive() {
  const sys = (process.env.SystemDrive || 'C:').toUpperCase();
  const drives = [];
  for (let i = 67; i <= 90; i++) { // C-Z
    const d = String.fromCharCode(i) + ':\\';
    try {
      if (!fs.existsSync(d)) continue;
      const free = diskFreeBytes(d) || 0; // W015 兼容检测, 检测不到按0参与排序不误判充足
      drives.push({ d, free, isSys: d.toUpperCase().startsWith(sys) });
    } catch (e) {}
  }
  const nonSys = drives.filter(x => !x.isSys);
  const dDrive = nonSys.find(x => x.d.toUpperCase().startsWith('D:'));
  if (dDrive) return dDrive.d;
  if (nonSys.length) return nonSys.sort((a, b) => b.free - a.free)[0].d;
  return null;
}
function dataPathPointerFile() {
  try { return path.join(app.getPath('appData'), 'Dianshichengjin', 'data-path.json'); }
  catch (e) { return null; }
}
ctx.DSCJ_CONFIG_ERROR = ''; // T014: 配置坏了要强提示, 不能静默换目录打开空数据
function resolveDataDir() {
  try {
    const pf = dataPathPointerFile();
    if (pf && fs.existsSync(pf)) {
      let cfg = null;
      try { cfg = JSON.parse(fs.readFileSync(pf, 'utf8')); }
      catch (e) { ctx.DSCJ_CONFIG_ERROR = '数据路径配置文件损坏（' + pf + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账，请联系维护处理或重新选择数据文件夹。'; }
      if (cfg && cfg.dataDir) {
        try { fs.mkdirSync(cfg.dataDir, { recursive: true }); return cfg.dataDir; }
        catch (e) { ctx.DSCJ_CONFIG_ERROR = '配置的数据目录打不开（' + cfg.dataDir + '：' + String((e && e.message) || e) + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账。'; }
      } else if (cfg && !ctx.DSCJ_CONFIG_ERROR) {
        ctx.DSCJ_CONFIG_ERROR = '数据路径配置文件里没有数据目录（' + pf + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账。';
      }
    }
  } catch (e) { if (!ctx.DSCJ_CONFIG_ERROR) ctx.DSCJ_CONFIG_ERROR = '数据路径配置读取失败：' + String((e && e.message) || e); }
  const drive = pickDataDrive();
  if (drive) {
    const dir = path.join(drive, '点石成金数据');
    try { fs.mkdirSync(dir, { recursive: true }); return dir; } catch (e) {}
  }
  return null; // 只有系统盘时用默认 userData
}
ctx.DSCJ_DATA_DIR = resolveDataDir();
if (ctx.DSCJ_DATA_DIR) { try { app.setPath('userData', ctx.DSCJ_DATA_DIR); } catch (e) {} }

/* T735 崩溃日志: 主进程未捕获异常/未处理拒绝落 数据目录/崩溃日志.log(超1MB轮转),
   售后可查; 只记不吞掉原有提示。T809 异常退出标记: 启动写 running 标记,
   正常退出删除; 下次启动发现标记=上次异常关闭(崩溃/断电), 记日志并可查询。 */
ctx.DSCJ_LAST_EXIT_ABNORMAL = false;
function crashLogFile() {
  try { return path.join(app.getPath('userData'), '崩溃日志.log'); } catch (e) { return null; }
}
function writeCrashLog(kind, err) {
  try {
    const f = crashLogFile(); if (!f) return;
    fs.mkdirSync(path.dirname(f), { recursive: true });
    try { if (fs.statSync(f).size > 1024 * 1024) fs.renameSync(f, f + '.old'); } catch (e) {}
    let detail = err && err.stack ? String(err.stack) : String((err && err.message) || err || '');
    // T735 日志脱敏+截断: 售后要看日志, 不能把 token/手机号写进去, 单条不无限涨
    detail = detail.replace(/1[3-9]\d{9}/g, m => m.slice(0, 3) + '****' + m.slice(7))
      .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi, '$1***')
      .replace(/\b[0-9a-f]{40,}\b/gi, '***')
      .slice(0, 8192);
    fs.appendFileSync(f, '[' + new Date().toISOString() + '] ' + kind + ' ' + detail + '\n', 'utf8');
  } catch (e) {}
}
/* T735 异常策略: 主进程未捕获异常=进程状态已不可信, 只记日志继续营业
   可能把半截账/半截同步写进库。记日志->关库->安全退出(不走 app.quit,
   before-quit 会删 running 标记; 保留标记让下次启动识别异常关闭,
   且不自动重复结账/支付)。重复异常只退一次。
   unhandledRejection 多为网络/IPC 可恢复拒绝, 只记日志不杀收银台。 */
ctx._fatalExiting = false;
function fatalCrashExit(kind, err) {
  if (ctx._fatalExiting) return;
  ctx._fatalExiting = true;
  writeCrashLog(kind, err);
  try { if (ctx.dscjDb) ctx.dscjDb.close(); } catch (e) {} // dscjDb 未初始化(TDZ)时抛错被吞
  try { app.exit(1); } catch (e) { process.exit(1); }
}
process.on('uncaughtException', (err) => { fatalCrashExit('uncaughtException', err); });
process.on('unhandledRejection', (err) => { writeCrashLog('unhandledRejection', err); });
/* T735 同类: GPU/工具等子进程崩溃也记日志, 售后能查 */
try { app.on('child-process-gone', (event, details) => {
  writeCrashLog('child-process-gone', new Error(JSON.stringify(details || {})));
}); } catch (e) {}
try {
  const _runMark = path.join(app.getPath('userData'), '.dscj-running');
  if (fs.existsSync(_runMark)) {
    ctx.DSCJ_LAST_EXIT_ABNORMAL = true;
    writeCrashLog('last-exit-abnormal', new Error('上次异常关闭（崩溃或断电），本次启动自动恢复数据库，不自动重复结账/支付'));
  }
  fs.mkdirSync(path.dirname(_runMark), { recursive: true });
  fs.writeFileSync(_runMark, String(process.pid), 'utf8');
  app.on('before-quit', () => { try { fs.unlinkSync(_runMark); } catch (e) {} });
} catch (e) {}

/* T809 开机自启动配置(默认关, 商家在设置里开): 配置存 userData/auto-start.json,
   启动时按配置同步系统登录项; IPC 供设置页开关(改动需老板角色, 见 IPC_ADMIN_ONLY)。 */
function autoStartFile() { try { return path.join(app.getPath('userData'), 'auto-start.json'); } catch (e) { return null; } }
function autoStartCfg() {
  try { const c = JSON.parse(fs.readFileSync(autoStartFile(), 'utf8'));
    return { enabled: !!(c && c.enabled) }; } catch (e) { return { enabled: false }; }
}
function applyAutoStart(enabled) {
  try {
    if (app.setLoginItemSettings)
      app.setLoginItemSettings({ openAtLogin: !!enabled, path: process.execPath, args: [] });
    return true;
  } catch (e) { writeCrashLog('autostart-apply-failed', e); return false; }
}
if (app.whenReady) app.whenReady().then(() => { applyAutoStart(autoStartCfg().enabled); });
ipcMain.handle('dscj-autostart-get', async () => ({ ok: true, enabled: autoStartCfg().enabled,
  lastExitAbnormal: ctx.DSCJ_LAST_EXIT_ABNORMAL }));
ipcMain.handle('dscj-autostart-set', async (event, enabled) => {
  const en = !!enabled;
  try { const f = autoStartFile(); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify({ enabled: en }), 'utf8'); } catch (e) {
    return { ok: false, error: String((e && e.message) || e) }; }
  return { ok: applyAutoStart(en), enabled: en };
});

/* T672 记住密码安全存储(主进程侧): 用 Electron safeStorage(Windows DPAPI)
   加密落 userData/remember-login.enc, 不可用时拒绝保存, 绝不退回明文/XOR。
   设置页/登录页改走此 IPC 并默认不勾选记住(渲染层接线见 fixD 报告)。 */
function rememberFile() { try { return path.join(app.getPath('userData'), 'remember-login.enc'); } catch (e) { return null; } }
function safeStorageOk() {
  try { const ss = require('electron').safeStorage;
    return !!(ss && ss.isEncryptionAvailable && ss.isEncryptionAvailable()); } catch (e) { return false; }
}
ipcMain.handle('dscj-remember-set', async (event, data) => {
  if (!safeStorageOk()) return { ok: false, error: 'safe_storage_unavailable' };
  try {
    const ss = require('electron').safeStorage;
    const plain = JSON.stringify({ merchantId: String((data && data.merchantId) || ''),
      account: String((data && data.account) || ''), pw: String((data && data.pw) || '') });
    const f = rememberFile(); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, ss.encryptString(plain), { mode: 0o600 });
    return { ok: true };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.handle('dscj-remember-get', async () => {
  if (!safeStorageOk()) return { ok: false, error: 'safe_storage_unavailable' };
  try {
    const f = rememberFile();
    if (!f || !fs.existsSync(f)) return { ok: true, data: null };
    const ss = require('electron').safeStorage;
    const d = JSON.parse(ss.decryptString(fs.readFileSync(f)));
    if (!(ctx.ipcProofOk && ctx.ipcProofOk())) d.pw = '';
    return { ok: true, data: d };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.handle('dscj-remember-clear', async () => {
  try { const f = rememberFile(); if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
  return { ok: true };
});

// ---- SQLite 本地数据库: 数据目录/点石成金.db, 每日备份保留30天, 图片外置 ----
// 加载失败(原生模块不兼容等)返回 null, 页面自动退回 localStorage, 不白屏
Object.assign(ctx, { diskMapWin32, diskFreeBytes, diskTotalBytes, migrationSpaceOk, pickDataDrive, dataPathPointerFile, resolveDataDir, crashLogFile, writeCrashLog, fatalCrashExit, autoStartFile, autoStartCfg, applyAutoStart, rememberFile, safeStorageOk });
diskMapWin32 = function (...a) { return ctx.diskMapWin32(...a); };
diskFreeBytes = function (...a) { return ctx.diskFreeBytes(...a); };
diskTotalBytes = function (...a) { return ctx.diskTotalBytes(...a); };
migrationSpaceOk = function (...a) { return ctx.migrationSpaceOk(...a); };
pickDataDrive = function (...a) { return ctx.pickDataDrive(...a); };
dataPathPointerFile = function (...a) { return ctx.dataPathPointerFile(...a); };
resolveDataDir = function (...a) { return ctx.resolveDataDir(...a); };
crashLogFile = function (...a) { return ctx.crashLogFile(...a); };
writeCrashLog = function (...a) { return ctx.writeCrashLog(...a); };
fatalCrashExit = function (...a) { return ctx.fatalCrashExit(...a); };
autoStartFile = function (...a) { return ctx.autoStartFile(...a); };
autoStartCfg = function (...a) { return ctx.autoStartCfg(...a); };
applyAutoStart = function (...a) { return ctx.applyAutoStart(...a); };
rememberFile = function (...a) { return ctx.rememberFile(...a); };
safeStorageOk = function (...a) { return ctx.safeStorageOk(...a); };
};
