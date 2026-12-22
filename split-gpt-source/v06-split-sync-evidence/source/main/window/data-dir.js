'use strict';
/* split-deep: 原 main.js 第261-484行逐字切分 (磁盘/数据目录/崩溃日志/自启/记住登录)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101897(__fsL101895){
__fsL101895.pf=(__fsL101895.__up.dataPathPointerFile());
if (__fsL101895.pf && __fsL101895.__up.fs.existsSync(__fsL101895.pf)) {
      let cfg = null;
      try { cfg = JSON.parse(__fsL101895.__up.fs.readFileSync(__fsL101895.pf, 'utf8')); }
      catch (e) { __fsL101895.__up.ctx.DSCJ_CONFIG_ERROR = '数据路径配置文件损坏（' + __fsL101895.pf + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账，请联系维护处理或重新选择数据文件夹。'; }
      if (cfg && cfg.dataDir) {
        try { __fsL101895.__up.fs.mkdirSync(cfg.dataDir, { recursive: true }); return {__r:1,v:(cfg.dataDir)}; }
        catch (e) { __fsL101895.__up.ctx.DSCJ_CONFIG_ERROR = '配置的数据目录打不开（' + cfg.dataDir + '：' + String((e && e.message) || e) + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账。'; }
      } else if (cfg && !__fsL101895.__up.ctx.DSCJ_CONFIG_ERROR) {
        __fsL101895.__up.ctx.DSCJ_CONFIG_ERROR = '数据路径配置文件里没有数据目录（' + __fsL101895.pf + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账。';
      }
    }
}
function __fsc101900(__fsL101895){
if (!__fsL101895.__up.ctx.DSCJ_CONFIG_ERROR) __fsL101895.__up.ctx.DSCJ_CONFIG_ERROR = '数据路径配置读取失败：' + String((__fsL101895.e && __fsL101895.e.message) || __fsL101895.e);
}
function __fsc101902(__fsL101895){
try{var __fso101898=__fsc101897(__fsL101895);if(__fso101898&&(__fso101898.__r||__fso101898.__b||__fso101898.__c))return __fso101898;}catch(__fse101899){__fsL101895.e=__fse101899;var __fso101901=__fsc101900(__fsL101895);if(__fso101901&&(__fso101901.__r||__fso101901.__b||__fso101901.__c))return __fso101901;}
__fsL101895.drive=(__fsL101895.__up.pickDataDrive());
if (__fsL101895.drive) {
    const dir = __fsL101895.__up.path.join(__fsL101895.drive, '点石成金数据');
    try { __fsL101895.__up.fs.mkdirSync(dir, { recursive: true }); return {__r:1,v:(dir)}; } catch (e) {}
  }
return {__r:1,v:(null)};
}
function __fsd101896(Lup,__this,__args){var __fsL101895={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101902];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101895);if(__o&&__o.__r)return __o.v}}
function __fsc101903(__fsL101895){
__fsL101895.diskMapWin32=function diskMapWin32() {
  if (__fsL101895.ctx._diskMapCache.map && Date.now() - __fsL101895.ctx._diskMapCache.at < 30000) return __fsL101895.ctx._diskMapCache.map;
  const map = {};
  const parse = (txt) => {
    for (__fsL101895.line of String(txt || '').split(/\r?\n/)) {
      const m = /([A-Za-z]:)[,\s]+(\d+)[,\s]+(\d+)/.exec(__fsL101895.line.trim());
      if (m) map[m[1].toUpperCase()] = { free: +m[2], total: +m[3] };
    }
  };
  try {
    parse(__fsL101895.execFileSync('wmic.exe',
      ['logicaldisk', 'get', 'DeviceID,FreeSpace,Size', '/format:csv'],
      { windowsHide: true, timeout: 15000, encoding: 'utf8' }));
  } catch (e) { /* wmic 不可用再试 PowerShell */ }
  if (!Object.keys(map).length) {
    try {
      parse(__fsL101895.execFileSync('powershell.exe',
        ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command',
         "Get-CimInstance Win32_LogicalDisk | ForEach-Object { \"$($_.DeviceID),$($_.FreeSpace),$($_.Size)\" }"],
        { windowsHide: true, timeout: 20000, encoding: 'utf8' }));
    } catch (e) {}
  }
  __fsL101895.ctx._diskMapCache = { at: Date.now(), map };
  return map;
};
}
function __fsc101904(__fsL101895){
__fsL101895.diskFreeBytes=function diskFreeBytes(p) {
  try {
    if (typeof __fsL101895.fs.statfsSync === 'function') {
      const st = __fsL101895.fs.statfsSync(p);
      return st.bavail * st.bsize;
    }
  } catch (e) { /* 落到下面兼容方式, 不直接判失败 */ }
  if (process.platform === 'win32') {
    const m = /^([A-Za-z]:)/.exec(String(p || ''));
    if (m) {
      const info = __fsL101895.diskMapWin32()[m[1].toUpperCase()];
      if (info && isFinite(info.free)) return info.free;
    }
  }
  return null; // 检测不到: 调用方必须按不放行处理
};
}
function __fsc101905(__fsL101895){
__fsL101895.diskTotalBytes=function diskTotalBytes(p) {
  try {
    if (typeof __fsL101895.fs.statfsSync === 'function') {
      const st = __fsL101895.fs.statfsSync(p);
      return st.blocks * st.bsize;
    }
  } catch (e) {}
  if (process.platform === 'win32') {
    const m = /^([A-Za-z]:)/.exec(String(p || ''));
    if (m) {
      const info = __fsL101895.diskMapWin32()[m[1].toUpperCase()];
      if (info && isFinite(info.total)) return info.total;
    }
  }
  return null;
};
__fsL101895.migrationSpaceOk=function migrationSpaceOk(freeBytes, neededBytes) {
  if (freeBytes == null || !isFinite(freeBytes)) return false;
  return freeBytes >= neededBytes + Math.max(10 * 1024 * 1024, neededBytes * 0.02);
};
}
function __fsc101906(__fsL101895){
__fsL101895.pickDataDrive=function pickDataDrive() {
  const sys = (process.env.SystemDrive || 'C:').toUpperCase();
  const drives = [];
  for (__fsL101895.i=(67); __fsL101895.i <= 90; __fsL101895.i++) { // C-Z
    const d = String.fromCharCode(__fsL101895.i) + ':\\';
    try {
      if (!__fsL101895.fs.existsSync(d)) continue;
      const free = __fsL101895.diskFreeBytes(d) || 0; // W015 兼容检测, 检测不到按0参与排序不误判充足
      drives.push({ d, free, isSys: d.toUpperCase().startsWith(sys) });
    } catch (e) {}
  }
  const nonSys = drives.filter(x => !x.isSys);
  const dDrive = nonSys.find(x => x.d.toUpperCase().startsWith('D:'));
  if (dDrive) return dDrive.d;
  if (nonSys.length) return nonSys.sort((a, b) => b.free - a.free)[0].d;
  return null;
};
__fsL101895.dataPathPointerFile=function dataPathPointerFile() {
  try { return __fsL101895.path.join(__fsL101895.app.getPath('appData'), 'Dianshichengjin', 'data-path.json'); }
  catch (e) { return null; }
};
__fsL101895.resolveDataDir=function resolveDataDir(){return __fsd101896(__fsL101895,this,arguments)};
__fsL101895.crashLogFile=function crashLogFile() {
  try { return __fsL101895.path.join(__fsL101895.app.getPath('userData'), '崩溃日志.log'); } catch (e) { return null; }
};
}
function __fsc101907(__fsL101895){
__fsL101895.writeCrashLog=function writeCrashLog(kind, err) {
  try {
    const f = __fsL101895.crashLogFile(); if (!f) return;
    __fsL101895.fs.mkdirSync(__fsL101895.path.dirname(f), { recursive: true });
    try { if (__fsL101895.fs.statSync(f).size > 1024 * 1024) __fsL101895.fs.renameSync(f, f + '.old'); } catch (e) {}
    let detail = err && err.stack ? String(err.stack) : String((err && err.message) || err || '');
    // T735 日志脱敏+截断: 售后要看日志, 不能把 token/手机号写进去, 单条不无限涨
    detail = detail.replace(/1[3-9]\d{9}/g, m => m.slice(0, 3) + '****' + m.slice(7))
      .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi, '$1***')
      .replace(/\b[0-9a-f]{40,}\b/gi, '***')
      .slice(0, 8192);
    __fsL101895.fs.appendFileSync(f, '[' + new Date().toISOString() + '] ' + kind + ' ' + detail + '\n', 'utf8');
  } catch (e) {}
};
__fsL101895.fatalCrashExit=function fatalCrashExit(kind, err) {
  if (__fsL101895.ctx._fatalExiting) return;
  __fsL101895.ctx._fatalExiting = true;
  __fsL101895.writeCrashLog(kind, err);
  try { if (__fsL101895.ctx.dscjDb) __fsL101895.ctx.dscjDb.close(); } catch (e) {} // dscjDb 未初始化(TDZ)时抛错被吞
  try { __fsL101895.app.exit(1); } catch (e) { process.exit(1); }
};
}
function __fsc101908(__fsL101895){
__fsL101895.autoStartFile=function autoStartFile() { try { return __fsL101895.path.join(__fsL101895.app.getPath('userData'), 'auto-start.json'); } catch (e) { return null; } };
__fsL101895.autoStartCfg=function autoStartCfg() {
  try { const c = JSON.parse(__fsL101895.fs.readFileSync(__fsL101895.autoStartFile(), 'utf8'));
    return { enabled: !!(c && c.enabled) }; } catch (e) { return { enabled: false }; }
};
__fsL101895.applyAutoStart=function applyAutoStart(enabled) {
  try {
    if (__fsL101895.app.setLoginItemSettings)
      __fsL101895.app.setLoginItemSettings({ openAtLogin: !!enabled, path: process.execPath, args: [] });
    return true;
  } catch (e) { __fsL101895.writeCrashLog('autostart-apply-failed', e); return false; }
};
__fsL101895.rememberFile=function rememberFile() { try { return __fsL101895.path.join(__fsL101895.app.getPath('userData'), 'remember-login.enc'); } catch (e) { return null; } };
__fsL101895.safeStorageOk=function safeStorageOk() {
  try { const ss = require('electron').safeStorage;
    return !!(ss && ss.isEncryptionAvailable && ss.isEncryptionAvailable()); } catch (e) { return false; }
};
}
function __fsc101909(__fsL101895){
({app:__fsL101895.app,execFileSync:__fsL101895.execFileSync,fs:__fsL101895.fs,ipcMain:__fsL101895.ipcMain,path:__fsL101895.path}=(__fsL101895.ctx));
__fsL101895.ctx._diskMapCache = { at: 0, map: null };
__fsL101895.ctx.DSCJ_CONFIG_ERROR = '';
__fsL101895.ctx.DSCJ_DATA_DIR = __fsL101895.resolveDataDir();
if (__fsL101895.ctx.DSCJ_DATA_DIR) { try { __fsL101895.app.setPath('userData', __fsL101895.ctx.DSCJ_DATA_DIR); } catch (e) {} }
__fsL101895.ctx.DSCJ_LAST_EXIT_ABNORMAL = false;
__fsL101895.ctx._fatalExiting = false;
process.on('uncaughtException', (err) => { __fsL101895.fatalCrashExit('uncaughtException', err); });
process.on('unhandledRejection', (err) => { __fsL101895.writeCrashLog('unhandledRejection', err); });
try { __fsL101895.app.on('child-process-gone', (event, details) => {
  __fsL101895.writeCrashLog('child-process-gone', new Error(JSON.stringify(details || {})));
}); } catch (e) {}
try {
  const _runMark = __fsL101895.path.join(__fsL101895.app.getPath('userData'), '.dscj-running');
  if (__fsL101895.fs.existsSync(_runMark)) {
    __fsL101895.ctx.DSCJ_LAST_EXIT_ABNORMAL = true;
    __fsL101895.writeCrashLog('last-exit-abnormal', new Error('上次异常关闭（崩溃或断电），本次启动自动恢复数据库，不自动重复结账/支付'));
  }
  __fsL101895.fs.mkdirSync(__fsL101895.path.dirname(_runMark), { recursive: true });
  __fsL101895.fs.writeFileSync(_runMark, String(process.pid), 'utf8');
  __fsL101895.app.on('before-quit', () => { try { __fsL101895.fs.unlinkSync(_runMark); } catch (e) {} });
} catch (e) {}
if (__fsL101895.app.whenReady) __fsL101895.app.whenReady().then(() => { __fsL101895.applyAutoStart(__fsL101895.autoStartCfg().enabled); });
__fsL101895.ipcMain.handle('dscj-autostart-get', async () => ({ ok: true, enabled: __fsL101895.autoStartCfg().enabled,
  lastExitAbnormal: __fsL101895.ctx.DSCJ_LAST_EXIT_ABNORMAL }));
__fsL101895.ipcMain.handle('dscj-autostart-set', async (event, enabled) => {
  const en = !!enabled;
  try { const f = __fsL101895.autoStartFile(); __fsL101895.fs.mkdirSync(__fsL101895.path.dirname(f), { recursive: true });
    __fsL101895.fs.writeFileSync(f, JSON.stringify({ enabled: en }), 'utf8'); } catch (e) {
    return { ok: false, error: String((e && e.message) || e) }; }
  return { ok: __fsL101895.applyAutoStart(en), enabled: en };
});
}
function __fsc101910(__fsL101895){
__fsL101895.ipcMain.handle('dscj-remember-set', async (event, data) => {
  if (!__fsL101895.safeStorageOk()) return { ok: false, error: 'safe_storage_unavailable' };
  try {
    const ss = require('electron').safeStorage;
    const plain = JSON.stringify({ merchantId: String((data && data.merchantId) || ''),
      account: String((data && data.account) || ''), pw: String((data && data.pw) || '') });
    const f = __fsL101895.rememberFile(); __fsL101895.fs.mkdirSync(__fsL101895.path.dirname(f), { recursive: true });
    __fsL101895.fs.writeFileSync(f, ss.encryptString(plain), { mode: 0o600 });
    return { ok: true };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
}
function __fsc101911(__fsL101895){
__fsL101895.ipcMain.handle('dscj-remember-get', async () => {
  if (!__fsL101895.safeStorageOk()) return { ok: false, error: 'safe_storage_unavailable' };
  try {
    const f = __fsL101895.rememberFile();
    if (!f || !__fsL101895.fs.existsSync(f)) return { ok: true, data: null };
    const ss = require('electron').safeStorage;
    const d = JSON.parse(ss.decryptString(__fsL101895.fs.readFileSync(f)));
    if (!(__fsL101895.ctx.ipcProofOk && __fsL101895.ctx.ipcProofOk())) d.pw = ''; // V06: unauthenticated, no password
    return { ok: true, data: d };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
__fsL101895.ipcMain.handle('dscj-remember-clear', async () => {
  try { const f = __fsL101895.rememberFile(); if (f && __fsL101895.fs.existsSync(f)) __fsL101895.fs.unlinkSync(f); } catch (e) {}
  return { ok: true };
});
Object.assign(__fsL101895.ctx, { diskMapWin32:__fsL101895.diskMapWin32, diskFreeBytes:__fsL101895.diskFreeBytes, diskTotalBytes:__fsL101895.diskTotalBytes, migrationSpaceOk:__fsL101895.migrationSpaceOk, pickDataDrive:__fsL101895.pickDataDrive, dataPathPointerFile:__fsL101895.dataPathPointerFile, resolveDataDir:__fsL101895.resolveDataDir, crashLogFile:__fsL101895.crashLogFile, writeCrashLog:__fsL101895.writeCrashLog, fatalCrashExit:__fsL101895.fatalCrashExit, autoStartFile:__fsL101895.autoStartFile, autoStartCfg:__fsL101895.autoStartCfg, applyAutoStart:__fsL101895.applyAutoStart, rememberFile:__fsL101895.rememberFile, safeStorageOk:__fsL101895.safeStorageOk });
__fsL101895.diskMapWin32 = function (...a) { return __fsL101895.ctx.diskMapWin32(...a); };
__fsL101895.diskFreeBytes = function (...a) { return __fsL101895.ctx.diskFreeBytes(...a); };
__fsL101895.diskTotalBytes = function (...a) { return __fsL101895.ctx.diskTotalBytes(...a); };
__fsL101895.migrationSpaceOk = function (...a) { return __fsL101895.ctx.migrationSpaceOk(...a); };
__fsL101895.pickDataDrive = function (...a) { return __fsL101895.ctx.pickDataDrive(...a); };
__fsL101895.dataPathPointerFile = function (...a) { return __fsL101895.ctx.dataPathPointerFile(...a); };
__fsL101895.resolveDataDir = function (...a) { return __fsL101895.ctx.resolveDataDir(...a); };
__fsL101895.crashLogFile = function (...a) { return __fsL101895.ctx.crashLogFile(...a); };
__fsL101895.writeCrashLog = function (...a) { return __fsL101895.ctx.writeCrashLog(...a); };
__fsL101895.fatalCrashExit = function (...a) { return __fsL101895.ctx.fatalCrashExit(...a); };
__fsL101895.autoStartFile = function (...a) { return __fsL101895.ctx.autoStartFile(...a); };
__fsL101895.autoStartCfg = function (...a) { return __fsL101895.ctx.autoStartCfg(...a); };
__fsL101895.applyAutoStart = function (...a) { return __fsL101895.ctx.applyAutoStart(...a); };
__fsL101895.rememberFile = function (...a) { return __fsL101895.ctx.rememberFile(...a); };
__fsL101895.safeStorageOk = function (...a) { return __fsL101895.ctx.safeStorageOk(...a); };
}
module.exports = function register(ctx){var __fsL101895={__this:this,__args:arguments};__fsL101895.ctx=ctx;var __hs=[__fsc101903,__fsc101904,__fsc101905,__fsc101906,__fsc101907,__fsc101908,__fsc101909,__fsc101910,__fsc101911];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101895);if(__o&&__o.__r)return __o.v}};
