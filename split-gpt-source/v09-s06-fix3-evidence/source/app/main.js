const { app, BrowserWindow, Menu, ipcMain, shell, dialog, protocol, net: electronNet, session: electronSession } = require('electron');
// 任务栏/快捷方式图标归组: 与 Velopack 快捷方式同一 AppUserModelId, 不设会显示 Electron 默认图标
try { if (process.platform === 'win32') app.setAppUserModelId('com.luoxia.dianshichengjin'); } catch (e) {}
// 图片外置引用协议 dscj-img://<hash>.<ext> -> 数据目录/图片/
try { protocol.registerSchemesAsPrivileged([{ scheme: 'dscj-img', privileges: { standard: true, secure: true, supportFetchAPI: true } }]); } catch (e) { try { console.error('[dscj] registerSchemesAsPrivileged failed', e); } catch (_) {} }
const fs = require('fs');
const _os = require('os');
// Win7/低内存极致流畅：老显卡硬加速最容易卡死/黑屏，关GPU进程省一整个进程内存；
// 只对Win7(6.1)或总内存<=4GB生效，正常机器一点不动。
try {
  const _rel = _os.release() || '';
  const _isWin7 = process.platform === 'win32' && /^6\.1\./.test(_rel);
  const _lowMem = _os.totalmem() <= 4.5 * 1024 * 1024 * 1024;
  if (_isWin7 || _lowMem) {
    app.disableHardwareAcceleration();
    app.commandLine.appendSwitch('disable-gpu-compositing');
    app.commandLine.appendSwitch('disable-smooth-scrolling');
    app.commandLine.appendSwitch('renderer-process-limit', '1');
    app.commandLine.appendSwitch('disable-features', 'Translate,MediaRouter,OptimizationHints');
    app.commandLine.appendSwitch('js-flags', '--max-old-space-size=512');
  }
} catch (e) {}
const { spawn, execFile, execFileSync } = require('child_process');
const https = require('https');
const path = require('path');
/* T034 IPC 校验: 只认本机主窗口 index.html 发来的调用(其他窗口/框架/远程页一律拒);
   敏感通道再认主进程会话角色(渲染层登录/职务预览时同步, 预览服务员等无权角色拒)。
   注: 渲染层本身是可信界面, 此层防的是未授权框架与低权限角色直调, 不是防渲染层被攻陷。 */
let ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
const IPC_SESSION_TTL_MS = 12 * 3600000; // S002 管理员会话最长12小时, 到期自动失效须重新验真
/* T641 角色自报加固: 管理员角色不再接受渲染层自报。商户登录时渲染层把
   商户ID/账号/密码送主进程, 主进程对库里 passHash(PBKDF2)验真后才置
   verified 并发 12 小时会话令牌(只存哈希, userData/ipc-session.json);
   职务预览降级随时可, 升回管理员须 verified 或持有效令牌(重载/重启恢复)。
   未登录脚本自报「老板」直接拒绝。登录后页面被注入仍可借已验会话,
   那是渲染层攻陷面, 不在本层承诺内。 */
function ipcClearAdminSession(deleteTokenFile) {
  ipcSession.verified = false; ipcSession.verifiedAt = 0; ipcSession.expiresAt = 0;
  if (deleteTokenFile) {
    try { const f = ipcSessionFile(); if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
  }
}
function ipcIsAdmin() {
  if (!ipcSession.verified || !IPC_ADMIN_ROLES[ipcSession.role]) return false;
  /* S002 会话过期检查: 验真超过12小时自动清管理员会话, 不无限期有效 */
  if (ipcSession.expiresAt && Date.now() > ipcSession.expiresAt) {
    ipcClearAdminSession(true);
    return false;
  }
  return true;
}
/* T665/T661 错误回包脱敏: 绝对路径/令牌/密码类串不回渲染层 */
function ipcErr(e) {
  let t = String((e && e.message) || e || 'error');
  t = t.replace(/[A-Za-z]:\\[^\s'"]+/g, '<path>')
    .replace(/\/(?:home|Users|var|tmp|opt|etc)\/[^\s'"]+/g, '<path>')
    .replace(/(token|secret|password|passwd|api[_-]?key)\s*[:=]\s*\S+/gi, '$1=***')
    .replace(/\b[0-9a-f]{48,}\b/gi, '***');
  return t.slice(0, 200);
}
function ipcSessionFile() {
  try { return path.join(app.getPath('userData'), 'ipc-session.json'); } catch (e) { return null; }
}
function ipcSessionTokenSave() {
  try {
    const crypto = require('crypto');
    const token = crypto.randomBytes(24).toString('hex');
    const f = ipcSessionFile(); if (!f) return '';
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify({
      hash: crypto.createHash('sha256').update(token).digest('hex'),
      merchantId: ipcSession.merchantId, account: ipcSession.account,
      exp: Date.now() + 12 * 3600000 }), { mode: 0o600 });
    return token;
  } catch (e) { return ''; }
}
function ipcSessionTokenOk(token) {
  try {
    if (!token || typeof token !== 'string' || token.length > 128) return false;
    const f = ipcSessionFile(); if (!f || !fs.existsSync(f)) return false;
    const c = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!c || !c.hash || Date.now() > (+c.exp || 0)) return false;
    const crypto = require('crypto');
    const h = crypto.createHash('sha256').update(token).digest('hex');
    if (h.length !== String(c.hash).length ||
        !crypto.timingSafeEqual(Buffer.from(h), Buffer.from(String(c.hash)))) return false;
    ipcSession.merchantId = String(c.merchantId || '');
    ipcSession.account = String(c.account || '');
    ipcSession.expiresAt = +c.exp || 0;
    return true;
  } catch (e) { return false; }
}
function ipcLegacyHash(scope, pw) {
  let h = 5381; const t = scope + ':' + pw;
  for (let i = 0; i < t.length; i++) h = (((h << 5) + h) + t.charCodeAt(i)) >>> 0;
  return 'h:' + h.toString(16);
}
function ipcVerifyStoredPw(scope, pw, stored) {
  stored = String(stored || '');
  if (!stored || stored === 'server-verified') return false;
  const m = /^(p2w?)\$(\d+)\$([0-9a-f]+)\$([0-9a-f]+)$/.exec(stored);
  if (m) {
    const iter = Math.max(1, Math.min(600000, parseInt(m[2], 10) || 0));
    const input = m[1] === 'p2w' ? scope + ':' + ipcLegacyHash(scope, pw) : scope + ':' + pw;
    try {
      const got = require('crypto').pbkdf2Sync(input, Buffer.from(m[3], 'hex'), iter, 32, 'sha256').toString('hex');
      return got.length === m[4].length &&
        require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(m[4]));
    } catch (e) { return false; }
  }
  if (stored.indexOf('h:') === 0) return ipcLegacyHash(scope, pw) === stored;
  return false;
}
const _ipcLoginFails = { n: 0, lockUntil: 0 };
function ipcSessionLogin(merchantId, account, pw) {
  const mid = String(merchantId || '').slice(0, 32);
  const acc = String(account || '').slice(0, 64);
  if (!mid || !acc || typeof pw !== 'string' || !pw || pw.length > 128)
    return { ok: false, error: 'bad_credentials' };
  if (Date.now() < _ipcLoginFails.lockUntil)
    return { ok: false, error: 'locked', retryAfterSec: Math.ceil((_ipcLoginFails.lockUntil - Date.now()) / 1000) };
  let ok = false;
  try {
    const db = getDb();
    if (db) for (const key of ['pcpos_v1', 'pcpos_test_v1']) {
      const l = db.load(key);
      if (!l || !l.ok || !l.payload) continue;
      let obj = null; try { obj = JSON.parse(l.payload); } catch (e) {}
      const x = obj && Array.isArray(obj.storeAccounts) && obj.storeAccounts.filter(a =>
        a && String(a.merchantId) === mid && a.account === acc)[0];
      if (x && ipcVerifyStoredPw('pos-merchant:' + mid, pw, x.passHash)) { ok = true; break; }
    }
  } catch (e) {}
  if (!ok) {
    _ipcLoginFails.n++;
    if (_ipcLoginFails.n >= 5) { _ipcLoginFails.lockUntil = Date.now() + 5 * 60000; _ipcLoginFails.n = 0; }
    return { ok: false, error: 'bad_credentials' };
  }
  _ipcLoginFails.n = 0;
  ipcSession.verified = true; ipcSession.verifiedAt = Date.now();
  ipcSession.expiresAt = Date.now() + IPC_SESSION_TTL_MS;
  ipcSession.merchantId = mid; ipcSession.account = acc;
  return { ok: true, token: ipcSessionTokenSave() };
}
const IPC_ADMIN_ROLES = { '集团总经理': 1, '老板': 1, '店长': 1, '管理员': 1, '平台总账号': 1, '集团账号': 1 };
const IPC_ADMIN_ONLY = { 'dscj-data-path-choose': 1, 'dscj-db-restore': 1, 'dscj-db-archive': 1,
  'dscj-db-shard-restore': 1, 'dscj-db-retention': 1, 'dscj-tool': 1, 'dscj-tool-open': 1,
  'dscj-soft-install': 1, 'dscj-driver-run': 1, 'dscj-drivers-install': 1, 'dscj-capture-all': 1,
  'dscj-share-source': 1, 'dscj-control-start': 1, 'dscj-control-send': 1, 'dscj-control-stop': 1,
  'dscj-mm-config-set': 1, 'dscj-mm-revoke': 1, 'dscj-kds-lan-approve-device': 1,
  'dscj-kds-lan-reject-device': 1, 'dscj-print-agent-token': 1, 'dscj-print-agent-token-rotate': 1,
  'dscj-autostart-set': 1, 'dscj-shot-delete': 1, 'dscj-db-cleanup-images': 1,
  'dscj-db-big-del-member': 1, 'dscj-db-backup': 1, 'dscj-db-shard-backup': 1,
  'dscj-db-open-folder': 1, 'dscj-shot-open-folder': 1, 'dscj-update-apply': 1,
  'dscj-update-auto-set': 1,
  /* T641/T664/T661: 截屏/截图存取/绝对路径/系统信息/工具状态/设备清单同属管理员面,
     未登录与低权限角色一律拒(此前 dscj-capture 不在名单, 未登录可整屏截图) */
  'dscj-capture': 1, 'dscj-shot-save': 1, 'dscj-shot-list': 1, 'dscj-data-path': 1,
  'dscj-sysinfo': 1, 'dscj-tool-status': 1, 'dscj-kds-lan-list-devices': 1,
  'dscj-mm-discover': 1, 'dscj-self-check': 1 };
function ipcSenderOk(event) {
  try {
    if (!event || !event.sender || !event.senderFrame) return false;
    if (event.senderFrame.parent) return false; // 只认主框架, 子框架一律拒
    const wins = BrowserWindow.getAllWindows();
    if (!wins.some(w => w && !w.isDestroyed() && w.webContents === event.sender)) return false;
    const u = new URL(String(event.senderFrame.url || ''));
    if (u.protocol !== 'file:') return false;
    let p = decodeURIComponent(u.pathname || '');
    if (/^\/[A-Za-z]:\//.test(p)) p = p.slice(1);
    p = p.replace(/\\/g, '/').toLowerCase();
    const norm = x => String(x || '').replace(/\\/g, '/').toLowerCase();
    const appDir = norm(__dirname);
    if (p === appDir + '/index.html' || p === appDir + '/renderer/index.html') return true;
    let ud = ''; try { ud = norm(app.getPath('userData')); } catch (e) {}
    // 热更新界面: userData/hot-update/<版本>/index.html, 锚定全路径
    return !!ud && new RegExp('^' + ud.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
      '/hot-update/[^/]+/index\\.html$').test(p);
  } catch (e) { return false; }
}
function ipcProofOk() {
  return !!(ipcSession.verified && ipcSession.role &&
    (!ipcSession.expiresAt || Date.now() <= ipcSession.expiresAt));
}
/* 审计189 钱箱 IPC 角色权限: 开钱箱须结账权限。主进程认三样: 已验真管理员,
   默认结账职务(店长/收银), 或渲染层同步的 op_checkout 权限标志(自定义职务;
   职务预览服务员/后厨同步为 false 即拦, 未登录 role 空且标志 false 即拦)。
   与既有模型一致: 防低权限角色/未登录直调, 不防渲染层被攻陷(见文件头注)。 */
const IPC_DRAWER_ROLES = { '店长': 1, '收银': 1, '收银员': 1 };
function ipcCanDrawer() {
  if (!ipcProofOk()) return false; // 自报角色/结账标志不算数, 须主进程验真会话
  return ipcIsAdmin() || !!IPC_DRAWER_ROLES[ipcSession.role]
    || (!!ipcSession.checkout && !!ipcSession.person);
}
function ipcAllowed(channel, event) {
  if (!ipcSenderOk(event)) return false;
  /* DB004 数据目录异常阻断营业时管理员也登不进来(验真要读库), 允许本机
     主窗口走系统文件夹选择器重新指定数据目录恢复; 其余管理员通道不放行。 */
  if (channel === 'dscj-data-path-choose' && typeof DSCJ_CONFIG_ERROR !== 'undefined' && DSCJ_CONFIG_ERROR) return true;
  if (IPC_ADMIN_ONLY[channel] && !ipcIsAdmin()) return false;
  if (channel === 'dscj-print-drawer' && !ipcCanDrawer()) return false;
  return true;
}
{
  const _handle = ipcMain.handle.bind(ipcMain), _on = ipcMain.on.bind(ipcMain);
  ipcMain.handle = (channel, fn) => _handle(channel, async (event, ...args) => {
    if (!ipcAllowed(channel, event)) return { ok: false, error: 'ipc_not_allowed' };
    return fn(event, ...args);
  });
  ipcMain.on = (channel, fn) => _on(channel, (event, ...args) => {
    if (!ipcAllowed(channel, event)) { try { event.returnValue = { ok: false, error: 'ipc_not_allowed' }; } catch (e) {} return; }
    return fn(event, ...args);
  });
  _handle('dscj-session-set', async (event, role, person, token, checkout) => {
    if (!ipcSenderOk(event)) return { ok: false, error: 'ipc_not_allowed' };
    const r = String(role || '').slice(0, 32);
    if (!r) { // 退出登录/锁屏同步: 清会话与令牌文件(S002)
      ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
      try { const f = ipcSessionFile(); if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
      return { ok: true };
    }
    /* S002 降级(职务预览/切低权限)立即清管理员验真与令牌: 升回管理员必须
       重新输密码验真, 不能借锁屏/预览前的 verified 直接恢复管理员 IPC。 */
    if (!IPC_ADMIN_ROLES[r]) {
      const tokOk = ipcSessionTokenOk(token);
      if (!ipcSession.verified && !tokOk) {
        // 未验真自报收银/服务员+结账标志: 不接受, 钱箱/支付不放行
        ipcSession.role = ''; ipcSession.checkout = false; ipcSession.person = '';
        return { ok: false, error: 'session_proof_required' };
      }
      // 已验真降级预览: 清验真(钱箱/支付/管理员全拦), 持令牌可升回管理员
      ipcClearAdminSession(!tokOk);
      ipcSession.role = r; ipcSession.checkout = !!checkout;
      ipcSession.person = String(person || '').slice(0, 64);
      return { ok: true };
    }
    if (IPC_ADMIN_ROLES[r] && !ipcSession.verified && !ipcSessionTokenOk(token)) {
      /* 管理员角色仍拒绝自报; 但结账标志/登录人照常同步(云端验真/测试店
         主进程验不了密码, 钱箱等营业权限不因此误伤), 管理员 IPC 仍不放行 */
      ipcSession.checkout = !!checkout;
      ipcSession.person = String(person || '').slice(0, 64);
      return { ok: false, error: 'session_proof_required' };
    }
    if (IPC_ADMIN_ROLES[r]) {
      ipcSession.verified = true;
      if (!ipcSession.verifiedAt) ipcSession.verifiedAt = Date.now();
      if (!ipcSession.expiresAt) ipcSession.expiresAt = Date.now() + IPC_SESSION_TTL_MS;
    }
    ipcSession.role = r;
    ipcSession.checkout = !!checkout;
    ipcSession.person = String(person || '').slice(0, 64);
    return { ok: true };
  });
  _handle('dscj-session-login', async (event, merchantId, account, pw) => {
    if (!ipcSenderOk(event)) return { ok: false, error: 'ipc_not_allowed' };
    return ipcSessionLogin(merchantId, account, pw);
  });
  /* S002 自动/手动锁屏同步: 渲染层 secLockScreen 调 dscjSession.lock(),
     主进程立即清管理员会话+令牌+结账标志; 解锁后须重新验真才恢复管理员。 */
  _handle('dscj-session-lock', async (event) => {
    if (!ipcSenderOk(event)) return { ok: false, error: 'ipc_not_allowed' };
    ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
    try { const f = ipcSessionFile(); if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
    return { ok: true, locked: true };
  });
  /* T666 密码哈希走主进程 Node crypto(同步桥): 纯 JS PBKDF2 提升迭代会卡登录,
     主进程算 12 万迭代约百毫秒级。参数严格限长, 只回哈希十六进制。 */
  _on('dscj-pbkdf2', (event, pwd, saltHex, iter) => {
    try {
      if (!ipcSenderOk(event)) { event.returnValue = ''; return; }
      const n = parseInt(iter, 10);
      if (typeof pwd !== 'string' || pwd.length > 512 ||
          !/^[0-9a-f]{16,64}$/i.test(String(saltHex || '')) ||
          !Number.isInteger(n) || n < 1000 || n > 600000) { event.returnValue = ''; return; }
      event.returnValue = require('crypto')
        .pbkdf2Sync(pwd, Buffer.from(String(saltHex), 'hex'), n, 32, 'sha256').toString('hex');
    } catch (e) { try { event.returnValue = ''; } catch (_) {} }
  });
}




/* W015 fs.statfsSync 是 Node18+ API, Electron22(Node16)/Win7 没有。
   兼容顺序: statfsSync -> wmic logicaldisk(Win7/10 自带) -> PowerShell
   Get-CimInstance(Win11 wmic 已移除时兜底, 该机 statfs 本就可用)。
   全部失败返回 null 表示"检测不到", 调用方不得当作空间充足放行(W007)。 */
// DSCJ_DISK_START
let _diskMapCache = { at: 0, map: null };
function diskMapWin32() {
  if (_diskMapCache.map && Date.now() - _diskMapCache.at < 30000) return _diskMapCache.map;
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
  _diskMapCache = { at: Date.now(), map };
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
let DSCJ_CONFIG_ERROR = ''; // T014: 配置坏了要强提示, 不能静默换目录打开空数据
function resolveDataDir() {
  try {
    const pf = dataPathPointerFile();
    if (pf && fs.existsSync(pf)) {
      let cfg = null;
      try { cfg = JSON.parse(fs.readFileSync(pf, 'utf8')); }
      catch (e) { DSCJ_CONFIG_ERROR = '数据路径配置文件损坏（' + pf + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账，请联系维护处理或重新选择数据文件夹。'; }
      if (cfg && cfg.dataDir) {
        try { fs.mkdirSync(cfg.dataDir, { recursive: true }); return cfg.dataDir; }
        catch (e) { DSCJ_CONFIG_ERROR = '配置的数据目录打不开（' + cfg.dataDir + '：' + String((e && e.message) || e) + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账。'; }
      } else if (cfg && !DSCJ_CONFIG_ERROR) {
        DSCJ_CONFIG_ERROR = '数据路径配置文件里没有数据目录（' + pf + '），已临时改用默认数据目录，原数据可能不在这里。先别营业记账。';
      }
    }
  } catch (e) { if (!DSCJ_CONFIG_ERROR) DSCJ_CONFIG_ERROR = '数据路径配置读取失败：' + String((e && e.message) || e); }
  const drive = pickDataDrive();
  if (drive) {
    const dir = path.join(drive, '点石成金数据');
    try { fs.mkdirSync(dir, { recursive: true }); return dir; } catch (e) {}
  }
  return null; // 只有系统盘时用默认 userData
}
const DSCJ_DATA_DIR = resolveDataDir();
if (DSCJ_DATA_DIR) { try { app.setPath('userData', DSCJ_DATA_DIR); } catch (e) {} }

/* T735 崩溃日志: 主进程未捕获异常/未处理拒绝落 数据目录/崩溃日志.log(超1MB轮转),
   售后可查; 只记不吞掉原有提示。T809 异常退出标记: 启动写 running 标记,
   正常退出删除; 下次启动发现标记=上次异常关闭(崩溃/断电), 记日志并可查询。 */
let DSCJ_LAST_EXIT_ABNORMAL = false;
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
let _fatalExiting = false;
function fatalCrashExit(kind, err) {
  if (_fatalExiting) return;
  _fatalExiting = true;
  writeCrashLog(kind, err);
  try { rbNoteCrash(); } catch(e){} // V09 S06
  try { if (dscjDb) dscjDb.close(); } catch (e) {} // dscjDb 未初始化(TDZ)时抛错被吞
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
    DSCJ_LAST_EXIT_ABNORMAL = true;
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
  lastExitAbnormal: DSCJ_LAST_EXIT_ABNORMAL }));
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
    if (!ipcProofOk()) d.pw = ''; // 未登录只回商户/账号, 明文密码不下发渲染层
    return { ok: true, data: d };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.handle('dscj-remember-clear', async () => {
  try { const f = rememberFile(); if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
  return { ok: true };
});

// ---- SQLite 本地数据库: 数据目录/点石成金.db, 每日备份保留30天, 图片外置 ----
// 加载失败(原生模块不兼容等)返回 null, 页面自动退回 localStorage, 不白屏
let dscjDb = null, dscjDbTried = false, dscjDbError = '';
/* DB003 主进程阻断标志: SQLite 打不开/损坏无备份/数据目录异常时置位,
   db-save 拒绝、开钱箱与支付请求拒绝、界面横幅明示先别营业;
   不许渲染层退回 localStorage 继续记账把账记到另一份数据里。 */
let DSCJ_DB_BLOCKED = '';
function dbBlockedReason() { return DSCJ_DB_BLOCKED || ''; }
/* DB005 迁移前备份(主进程侧调用顺序): 程序版本变化后首次打开库之前,
   先 checkpoint 再把主库拷到 备份/恢复前-<ts>.db 并写 sha256 sidecar
   (db.js 恢复清单认这个命名), 备份失败就不打开/不迁移。保留最近3份。 */
function preMigrationBackup(Database, dataDir) {
  const marker = path.join(dataDir, '.dscj-app-version');
  let seen = '';
  try { seen = fs.readFileSync(marker, 'utf8').trim(); } catch (e) {}
  const ver = (() => { try { return app.getVersion(); } catch (e) { return ''; } })();
  const dbFile = path.join(dataDir, '点石成金.db');
  if (!ver || seen === ver || !fs.existsSync(dbFile) || !fs.statSync(dbFile).size) return;
  const backupDir = path.join(dataDir, '备份');
  fs.mkdirSync(backupDir, { recursive: true });
  let _mts = Date.now(), dest = '';
  do { dest = path.join(backupDir, '恢复前-' + _mts + '.db'); _mts++; }
  while (fs.existsSync(dest));
  try {
    /* VACUUM INTO 一致快照(含 WAL 数据), 不再拷主库+wal 明文——
       wal 副本恢复流程根本不用, 只留明文账目泄漏面。快照随后同整库备份
       一样 AES-256-GCM 加密(DSCJENC1)再写校验和, 任一步失败抛错中止打开。 */
    const raw = new Database(dbFile);
    try { raw.exec("VACUUM INTO '" + dest.replace(/'/g, "''") + "'"); }
    finally { try { raw.close(); } catch (e) {} }
    const crypto = require('crypto');
    const readKey = f => {
      try {
        const hex = fs.readFileSync(f, 'utf8').trim();
        return /^[0-9a-fA-F]{64}$/.test(hex) ? Buffer.from(hex, 'hex') : null;
      } catch (e) { return null; }
    };
    let key = readKey(path.join(dataDir, '.dscj-backup-key')) ||
      readKey(path.join(backupDir, '身份文件-最新', '.dscj-backup-key'));
    if (!key) {
      key = crypto.randomBytes(32);
      fs.writeFileSync(path.join(dataDir, '.dscj-backup-key'),
        key.toString('hex'), { mode: 0o600 });
    }
    const plain = fs.readFileSync(dest);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
    const encTmp = dest + '.enc-tmp-' + process.pid + '-' + Date.now();
    fs.writeFileSync(encTmp, Buffer.concat(
      [Buffer.from('DSCJENC1'), iv, cipher.getAuthTag(), enc]), { mode: 0o600 });
    fs.renameSync(encTmp, dest);
    const hash = crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex');
    fs.writeFileSync(dest + '.sha256.tmp', hash + '  ' + path.basename(dest) + '\n', 'utf8');
    fs.renameSync(dest + '.sha256.tmp', dest + '.sha256');
  } catch (e) {
    try { fs.unlinkSync(dest); } catch (_) {}
    try { fs.unlinkSync(dest + '.sha256'); } catch (_) {}
    throw new Error('pre_migration_backup_failed:' + String((e && e.message) || e));
  }
  try {
    const olds = fs.readdirSync(backupDir)
      .filter(n => /^恢复前-\d+\.db$/.test(n)).sort().reverse();
    for (const n of olds.slice(12)) // 只留最近12份, 不误删刚做的恢复前安全备份
      for (const suf of ['', '.sha256', '-wal', '-shm'])
        try { fs.unlinkSync(path.join(backupDir, n + suf)); } catch (e) {}
  } catch (e) {}
}
function markAppVersionSeen(dataDir) {
  try { fs.writeFileSync(path.join(dataDir, '.dscj-app-version'),
    String(app.getVersion() || ''), 'utf8'); } catch (e) {}
}
function getDb() {
  if (dscjDb || dscjDbTried) return dscjDb;
  dscjDbTried = true;
  /* DB004 数据目录配置异常: 不静默改用默认目录打开另一份(空)库营业,
     直接阻断并明示; 恢复走「数据」按钮重新选择数据文件夹。 */
  if (DSCJ_CONFIG_ERROR) {
    dscjDbError = DSCJ_CONFIG_ERROR;
    DSCJ_DB_BLOCKED = '数据目录异常，已禁止营业记账：' + DSCJ_CONFIG_ERROR;
    writeCrashLog('db-blocked-config', new Error(DSCJ_DB_BLOCKED));
    return null;
  }
  try {
    const Database = require('better-sqlite3');
    const { createDb } = require('./db.js');
    preMigrationBackup(Database, app.getPath('userData')); // DB005 先备份后打开/迁移
    const r = createDb({ dataDir: app.getPath('userData'), Database });
    if (!r.ok) {
      dscjDbError = r.error || 'db open failed';
      DSCJ_DB_BLOCKED = '数据库打不开，已禁止营业记账：' + dscjDbError;
      writeCrashLog('db-blocked-open', new Error(DSCJ_DB_BLOCKED));
      return null;
    }
    dscjDb = r;
    markAppVersionSeen(app.getPath('userData'));
    try {
      const inf = dscjDb.info();
      if (inf && inf.corruptBlock)
        DSCJ_DB_BLOCKED = '数据库损坏且无可用备份，已禁止营业记账，请先恢复备份或导入备份文件';
    } catch (e) {}
    // 每日备份: 启动时补当天, 之后每小时检查跨天
    try { dscjDb.backupNow(false); } catch (e) {}
    setInterval(() => { try { if (dscjDb) dscjDb.backupNow(false); } catch (e) {} }, 3600000);
  } catch (e) {
    dscjDbError = String((e && e.message) || e); dscjDb = null;
    DSCJ_DB_BLOCKED = '数据库不可用，已禁止营业记账：' + dscjDbError;
    writeCrashLog('db-blocked-exception', e);
  }
  return dscjDb;
}
app.whenReady().then(() => {
  /* W004 protocol.handle/net.fetch 是 Electron25+ API, 经典版 Electron22
     没有, 旧代码 try/catch 吞掉后 dscj-img 图片全裂且无日志。
     新壳走 handle, 旧壳走 registerFileProtocol 兼容实现, 都没有则记
     崩溃日志+控制台明示降级, 不吞错。 */
  const imgNameOf = (url) => {
    try {
      return decodeURIComponent(new URL(url).pathname.replace(/^\/+/, ''))
        || decodeURIComponent(new URL(url).hostname);
    } catch (e) { return ''; }
  };
  const imgFileOf = (url) => {
    const db = getDb();
    return db && db.imageFile(imgNameOf(url));
  };
  try {
    if (typeof protocol.handle === 'function' && electronNet && typeof electronNet.fetch === 'function') {
      protocol.handle('dscj-img', (request) => {
        try {
          const file = imgFileOf(request.url);
          if (!file) return new Response('not found', { status: 404 });
          return electronNet.fetch('file:///' + file.replace(/\\/g, '/'));
        } catch (e) {
          writeCrashLog('dscj-img-handle-failed', e);
          return new Response('error', { status: 500 });
        }
      });
    } else if (typeof protocol.registerFileProtocol === 'function') {
      protocol.registerFileProtocol('dscj-img', (request, callback) => {
        try {
          const file = imgFileOf(request.url);
          if (!file) return callback({ error: -6 }); // net::ERR_FILE_NOT_FOUND
          callback({ path: file });
        } catch (e) {
          writeCrashLog('dscj-img-file-protocol-failed', e);
          callback({ error: -2 }); // net::ERR_FAILED
        }
      });
    } else {
      const err = new Error('dscj-img 协议不可用: 本机 Electron 既无 protocol.handle 也无 registerFileProtocol, 商品图片将无法显示');
      console.error('[dscj] ' + err.message);
      writeCrashLog('dscj-img-protocol-unavailable', err);
    }
  } catch (e) {
    console.error('[dscj] dscj-img 协议注册失败', e);
    writeCrashLog('dscj-img-protocol-register-failed', e);
  }
});
let allowQuit = false; // 程序主动退出(升级重启等)放行窗口关闭拦截
app.on('before-quit', () => {
  allowQuit = true;
  try { if (autoTimer) clearInterval(autoTimer); } catch (e) {}
  try { Object.values(deviceConns).forEach(c => { try { c.close(); } catch (e) {} }); } catch (e) {}
  try { if (toolsAgent && toolsAgent.shutdown) toolsAgent.shutdown(); } catch (e) {}
  try { if (printAgentServer) printAgentServer.close(); } catch (e) {}
  try { if (dscjDb) dscjDb.close(); } catch (e) {}
});
/* 数据目录迁移复制(92/T624/T625/T626):
   - 预检 planMigration: 目标已有不同文件=冲突, 一律不静默覆盖(内容相同才跳过);
     剩余空间 statfs 预检, 不够不开始; 符号链接跟随复制目标内容(断链/特殊文件记失败不静默跳);
   - 复制后全部文件验 SHA256(不只 .db/.json, 图片等同样验内容不只比大小);
   - 任一失败回滚本次新建文件/目录, 目标不留半套副本, 源数据不动。 */
function hashFileSync(file) {
  const crypto = require('crypto');
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(file, 'r');
  try {
    const buf = Buffer.alloc(1024 * 1024);
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n));
  } finally { fs.closeSync(fd); }
  return h.digest('hex');
}
function planMigration(src, dst) {
  const plan = { entries: [], conflicts: [], failed: [], skipped: 0, skippedNames: [],
    identical: 0, links: 0, totalBytes: 0, freeBytes: null, neededBytes: 0, spaceOk: true };
  const seenRealDirs = new Set();
  function walk(sDir, dDir) {
    let ents;
    try { ents = fs.readdirSync(sDir, { withFileTypes: true }); }
    catch (e) { plan.failed.push({ path: sDir, error: String(e && e.message || e) }); return; }
    for (const ent of ents) {
      if (/lock|Singleton/i.test(ent.name)) { plan.skipped++; plan.skippedNames.push(ent.name); continue; }
      const a = path.join(sDir, ent.name), b = path.join(dDir, ent.name);
      let lst;
      try { lst = fs.lstatSync(a); } catch (e) { plan.failed.push({ path: a, error: String(e && e.message || e) }); continue; }
      let st = lst, isLink = false;
      if (lst.isSymbolicLink()) {
        isLink = true; plan.links++;
        try { st = fs.statSync(a); }
        catch (e) { plan.failed.push({ path: a, error: '符号链接目标不存在，未迁移：' + String(e && e.message || e) }); continue; }
      }
      if (st.isDirectory()) {
        let real = a;
        try { real = fs.realpathSync(a); } catch (e) {}
        if (seenRealDirs.has(real)) { plan.failed.push({ path: a, error: '目录符号链接成环，未迁移' }); continue; }
        seenRealDirs.add(real);
        let dl = null;
        try { dl = fs.lstatSync(b); } catch (e) {}
        if (dl && !dl.isDirectory()) { plan.conflicts.push({ path: b, src: a, error: '目标已有同名文件挡住目录，未覆盖' }); continue; }
        walk(a, b);
        seenRealDirs.delete(real);
      } else if (st.isFile()) {
        let dl = null;
        try { dl = fs.lstatSync(b); } catch (e) {}
        if (dl) {
          if (dl.isSymbolicLink() || !dl.isFile()) {
            plan.conflicts.push({ path: b, src: a, error: '目标已有同名链接/特殊文件，未覆盖' }); continue;
          }
          try {
            if (dl.size === st.size && hashFileSync(a) === hashFileSync(b)) { plan.identical++; continue; }
          } catch (e) { plan.failed.push({ path: b, error: '目标文件校验失败：' + String(e && e.message || e) }); continue; }
          plan.conflicts.push({ path: b, src: a, error: '目标已有不同内容文件，未覆盖' });
          continue;
        }
        plan.entries.push({ src: a, dst: b, size: st.size, link: isLink });
        plan.totalBytes += st.size;
      } else {
        plan.failed.push({ path: a, error: '特殊文件(非普通文件/目录)，未迁移' });
      }
    }
  }
  walk(src, dst);
  plan.neededBytes = plan.totalBytes;
  try {
    let probe = dst;
    while (!fs.existsSync(probe) && path.dirname(probe) !== probe) probe = path.dirname(probe);
    plan.freeBytes = diskFreeBytes(probe); // W015 statfs/wmic/PowerShell 兼容
    plan.spaceOk = migrationSpaceOk(plan.freeBytes, plan.neededBytes); // W007 检测不到不放行
    if (plan.freeBytes == null) plan.spaceError = '无法检测目标磁盘剩余空间';
  } catch (e) { plan.freeBytes = null; plan.spaceOk = false; plan.spaceError = String((e && e.message) || e); }
  return plan;
}
function copyDirSync(src, dst, stats) {
  stats = stats || { files: 0, bytes: 0, skipped: 0, failed: [], verified: 0 };
  const plan = planMigration(src, dst);
  stats.skipped += plan.skipped;
  stats.skippedNames = plan.skippedNames;
  stats.conflicts = plan.conflicts;
  stats.identical = plan.identical;
  stats.links = plan.links;
  stats.totalBytes = plan.totalBytes;
  stats.freeBytes = plan.freeBytes;
  stats.neededBytes = plan.neededBytes;
  stats.spaceOk = plan.spaceOk;
  stats.cleaned = 0;
  if (plan.conflicts.length) { // T624 目标已有数据: 一个文件都不动
    for (const c of plan.conflicts) stats.failed.push({ path: c.path, error: c.error });
    return stats;
  }
  if (plan.failed.length) { for (const f of plan.failed) stats.failed.push(f); return stats; }
  if (!plan.spaceOk) { // T625/W007 空间不足或检测不到都不开始, 不盲目复制
    stats.failed.push({ path: dst, error: plan.freeBytes == null
      ? '无法检测目标磁盘剩余空间（' + (plan.spaceError || '检测失败') + '），已取消迁移，数据还在原目录。请确认目标盘可读后重试'
      : '目标剩余空间不足：需要约' + Math.ceil(plan.neededBytes / 1048576) +
        'MB，剩余约' + Math.floor(plan.freeBytes / 1048576) + 'MB，已取消迁移' });
    return stats;
  }
  const copied = [], createdDirs = [];
  function ensureDir(dir) {
    const missing = [];
    let d = dir;
    while (!fs.existsSync(d)) { missing.push(d); const up = path.dirname(d); if (up === d) break; d = up; }
    if (missing.length) { fs.mkdirSync(dir, { recursive: true }); createdDirs.push(...missing); }
  }
  try {
    ensureDir(dst);
    for (const e of plan.entries) {
      ensureDir(path.dirname(e.dst));
      const tmp = e.dst + '.迁移中';
      try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (_) {}
      fs.copyFileSync(e.src, tmp);
      if (hashFileSync(e.src) !== hashFileSync(tmp)) {
        try { fs.unlinkSync(tmp); } catch (_) {}
        throw new Error('哈希不一致：' + e.src);
      }
      fs.renameSync(tmp, e.dst);
      copied.push(e.dst);
      stats.files++; stats.bytes += e.size; stats.verified++;
    }
  } catch (err) {
    stats.failed.push({ path: src, error: String(err && err.message || err) });
    /* T625 失败回滚: 删本次新建文件与空目录, 目标不留半套; 预先存在的相同文件不动 */
    for (const f of copied) { try { fs.unlinkSync(f); stats.cleaned++; } catch (_) {} }
    for (const d of createdDirs.sort((x, y) => y.length - x.length)) {
      try { fs.rmdirSync(d); } catch (_) {}
    }
  }
  return stats;
}
function normDir(p) {
  let s = path.resolve(String(p || ''));
  if (process.platform === 'win32') s = s.toLowerCase();
  return s.replace(/[\\/]+$/, '');
}
function dirContains(parent, child) {
  const a = normDir(parent), b = normDir(child);
  return b === a || b.startsWith(a + path.sep);
}

// ---- 在线升级器 (Velopack, 双镜像: Cloudflare主镜像 + Gitee备镜像, 自动切换) ----
const UPDATE_URLS = [
  'https://dianshichengjin-downloads.pages.dev/updates/pc/',
  'https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/pc/'
];
const UPDATE_URL = UPDATE_URLS[0];
let activeUpdateUrl = UPDATE_URL;
let velopack = null, updateManager = null, pendingUpdate = null, lastCheck = null;
let downloadedUpdate = null, downloadedUrl = null, downloadingUpdate = false, autoTimer = null, lastDownloadError = '';
let downloadPromise = null, autoCycleRunning = false;
let checkPromise = null, applyPromise = null, applyingUpdate = false, lastRestartError = '';
// 手动升级: 进软件只检查并提示新版(红点+提示), 不自动下载、不空闲自动升级; 点「升级」才下载安装重启.
function autoCfgFile(){ try { return path.join(app.getPath('userData'), 'auto-update.json'); } catch(e){ return null; } }
// 一次升级到位(连升): Velopack增量一版一跳, 跨多版要点多次。重启前写连升标记(目标版+步数),
// 新版启动后自动检查, 还没到最新就接着下载升级, 直到最新才清标记, 全程不用再点。
function chainFile(){ try { return path.join(app.getPath('userData'), 'upgrade-chain.json'); } catch(e){ return null; } }
function readChain(){ try { const f=chainFile(); if(f && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f,'utf8')); } catch(e){} return null; }
function writeChain(c){ try { const f=chainFile(); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f, JSON.stringify(c),'utf8'); } catch(e){} }
function clearChain(){ try { const f=chainFile(); if(f && fs.existsSync(f)) fs.unlinkSync(f); } catch(e){} }
function markChainBeforeRestart(){
  const target = (lastCheck && lastCheck.latest)
    || (downloadedUpdate && downloadedUpdate.TargetFullRelease && downloadedUpdate.TargetFullRelease.Version) || '';
  const prev = readChain();
  writeChain({ target, steps: ((prev && prev.steps) || 0) + 1, ts: Date.now() });
}
function autoEnabled(){ try { const f=autoCfgFile(); if(f && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f,'utf8')).auto !== false; } catch(e){} return true; }
function setAutoEnabled(on){ try { const f=autoCfgFile(); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f, JSON.stringify({auto:!!on}),'utf8'); } catch(e){} return !!on; }
const IDLE_MS = 5*60*1000;
try {
  velopack = require('velopack');
  velopack.VelopackApp.build().run();
} catch (e) { velopack = null; }
/* 热更新(界面文件直跳, 不走增量链): 经典版 velopack 被禁=null 时热更新一并禁用, 不串升豪华界面 */
let hot = null, hotState = null, pendingHot = null, hotFailedVersion = '';
try { hot = require('./hot-update.js'); } catch (e) { hot = null; }
let setupFb = null;
try { setupFb = require('./setup-fallback.js'); } catch (e) { setupFb = null; }
function hotRoot(){ try { return path.join(app.getPath('userData'), 'hot-update'); } catch(e){ return null; } }
function baseVersion(){
  try { const um = getUpdateManager(); if (um) return um.getCurrentVersion(); } catch (e) {}
  return app.getVersion();
}
function initHotState(){
  if (!hot || !velopack || hotState) return hotState;
  try { hotState = hot.loadHotState(hotRoot(), baseVersion()); } catch (e) { hotState = null; }
  return hotState;
}
// 单实例: 重复打开只唤醒已开的窗口, 防止两个进程同时下载升级包互相占用文件(os error 32)
const gotSingleLock = app.requestSingleInstanceLock();
if (!gotSingleLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); reapplyFullScreen(win); }
  });
}
function getUpdateManager(url) {
  if (!velopack) return null;
  const u = url || activeUpdateUrl;
  if (!updateManager || updateManager.__dscjUrl !== u) {
    updateManager = new velopack.UpdateManager(u);
    updateManager.__dscjUrl = u;
  }
  return updateManager;
}
function currentVersion() {
  const base = baseVersion();
  const hs = initHotState();
  return (hs && cmpVer(hs.version, base) > 0) ? hs.version : base;
}
/* V09 U04/S06 版本健康守卫: 升级前记 pending, 新版主脚本真跑且
   完整集合验证(VERIFIED)后才 markGood 提交; 未健康反复启动/崩溃
   达阈值进真实回滚链: 热版回上一热版并复验/稳定备份整目录恢复
   并复验/缓存上一版 Setup 覆盖, 都失败则 fail-closed 阻止启动
   混合版本, 不进崩溃-升级死循环。 */
let rbGuard = null;
try { rbGuard = require('./rollback-guard.js'); } catch (e) { rbGuard = null; }
let rbDeferred = null;
try { rbDeferred = require('./rollback-deferred.js'); } catch (e) { rbDeferred = null; }
let rbSetup = null;
try { rbSetup = require('./rollback-setup.js'); } catch (e) { rbSetup = null; }
function rbRoot(){ try { return app.getPath('userData'); } catch(e){ return null; } }
/* V09 U04 稳定版完整清单: 安装根递归枚举全部文件(Electron
   运行时 exe/dll/pak/locales + resources/app 界面/主进程/图标/
   语音/驱动/tools/node_modules), 与安装包升级替换范围一致,
   不是只挑核心文件; 热版界面内容取热版目录。缺必需文件/
   符号链接返回 null 阻止升级。 */
function rbInstallDir(){
  return rbGuard ? rbGuard.installRootOf(__dirname) : __dirname;
}
/* 旧版遗留清单名相对 app 目录(无 resources/app/ 前缀):
   回滚目标/复验仍按旧范围走, 不把旧备份错恢复到安装根。 */
function rbLegacyScope(){
  try {
    const st = rbGuard.readState(rbRoot());
    return !!(st.stable && st.stable.files.length &&
      !st.stable.files.some(f => f.name === 'resources/app/main.js'));
  } catch(e){ return false; }
}
function rbStableEntries(){
  try {
    if (!rbGuard) return null;
    const hs = initHotState();
    const overrides = {};
    if (hs && hs.version === currentVersion()) {
      if (hs.indexPath) overrides['index.html'] = hs.indexPath;
      if (hs.waiterPath) overrides['waiter.html'] = hs.waiterPath;
    }
    return rbGuard.collectInstallEntries(__dirname, overrides);
  } catch(e){ return null; }
}
/* 回滚复验用 entries: 与稳定清单同范围(旧清单按 app 范围,
   新清单按安装根范围), 否则完整集合比对必然不一致。 */
function rbVerifyEntries(){
  try {
    if (!rbGuard) return null;
    const hs = initHotState();
    const overrides = {};
    if (hs && hs.version === currentVersion()) {
      if (hs.indexPath) overrides['index.html'] = hs.indexPath;
      if (hs.waiterPath) overrides['waiter.html'] = hs.waiterPath;
    }
    return rbLegacyScope() ? rbGuard.collectEntries(__dirname, overrides)
      : rbGuard.collectInstallEntries(__dirname, overrides);
  } catch(e){ return null; }
}
/* 升级前必须落稳定清单+备份并复验; 失败返回 false, 调用方
   必须中止本次升级(不许无回滚锚点就替换版本)。 */
function rbRecordPending(to){
  try {
    if (!rbGuard || !rbRoot()) return false;
    const entries = rbStableEntries();
    if (!entries) return false;
    rbGuard.recordPending(rbRoot(), currentVersion(), to, { stableEntries: entries });
    return true;
  } catch(e){
    try { writeCrashLog('version-record-pending-failed', e); } catch(_){}
    return false;
  }
}
/* 健康确认两步: 先 markVerified 绑定完整清单摘要(MIGRATING->
   VERIFIED), 再 markGood 提交; 跳过验证直接提交会被守卫拒绝。
   已是稳定版且无 pending 时锚点已在, 不重复全目录哈希。 */
function rbMarkGood(){
  try {
    if (!rbGuard || !rbRoot()) return;
    const cur = currentVersion();
    const st = rbGuard.readState(rbRoot());
    if (!st.pending && st.phase === 'COMMITTED' && st.stable &&
        st.stable.version === cur && st.lastGood === cur) {
      rbScheduleCrashLoopClear(); return;
    }
    const entries = rbStableEntries();
    if (!entries) return;
    if (st.pending && st.pending.to === cur) {
      const v = rbGuard.markVerified(rbRoot(), cur, { entries });
      rbGuard.markGood(rbRoot(), cur, { files: v.files });
    } else {
      rbGuard.markGood(rbRoot(), cur, { entries });
    }
    rbScheduleCrashLoopClear();
  } catch(e){
    try { writeCrashLog('version-mark-good-failed', e); } catch(_){}
  }
}
function rbNoteCrash(){
  try { rbMonitor().cancelHealthy(); } catch(e){}
  try { if (rbGuard && rbRoot()) rbGuard.noteCrash(rbRoot(), currentVersion()); } catch(e){}
}
/* V09 S06 fix2: 崩溃循环监控。健康运行持续满10分钟才清计数
   (刚加载就清会让"加载后崩溃"每轮清零); 渲染/致命崩溃取消
   计时, reload 后重新安排满10分钟; 计时结束复位
   _rbHealthyTimer 可再安排。渲染崩溃达阈值由监控器立即调用
   rbBootCheck 自动回退判定, 不只计数弹框等手动。 */
let _rbHealthyTimer = null;
let _rbMonitorInst = null;
function rbMonitor(){
  if (!_rbMonitorInst) {
    _rbMonitorInst = rbGuard.createCrashLoopMonitor({
      healthyMs: 10 * 60 * 1000,
      max: rbGuard.CRASH_LOOP_MAX,
      onTimer: t => { _rbHealthyTimer = t; },
      noteCrash: () => { if (rbRoot()) rbGuard.noteCrash(rbRoot(), currentVersion()); },
      crashCount: () => {
        if (!rbRoot()) return 0;
        const loop = rbGuard.readCrashLoop(rbRoot());
        if (!loop || loop.version !== currentVersion()) return 0;
        const now = Date.now();
        return loop.crashes.filter(t => now - t <= rbGuard.CRASH_LOOP_WINDOW_MS).length;
      },
      clearCrashLoop: () => { if (rbRoot()) rbGuard.clearCrashLoop(rbRoot(), currentVersion()); },
      checkRollback: () => rbBootCheck(false)
    });
  }
  return _rbMonitorInst;
}
function rbScheduleCrashLoopClear(){
  try { if (rbGuard) rbMonitor().scheduleHealthy(); } catch(e){}
}
/* 手动回退按钮先检查锚点: 无有效上一锚点/备份不显示回退。 */
function rbRollbackTarget(){
  try {
    if (rbGuard && rbRoot()) return rbGuard.rollbackTarget(rbRoot(), currentVersion());
  } catch(e){}
  return { ok: false, reason: 'no_rollback_target', previous: '' };
}
function rbFailClosed(message){
  try { dialog.showMessageBoxSync({ type:'error', title:'软件异常', message }); } catch(e){}
  try { app.exit(1); } catch(e){ process.exit(1); }
  return true;
}
/* 真实回滚链。返回 true=已处理(退出/重启/阻止启动),
   false=已回稳定版且完整集合复验通过, 可正常启动。 */
async function rbExecuteRollback(r){
  const root = rbRoot();
  const cur = currentVersion();
  /* 已回到稳定版(Setup 覆盖/上次恢复后重启): 先完整集合复验,
     一致才 completeRollback 放行, 不一致 fail-closed。 */
  if (r.previous && cur === r.previous) {
    const entries = rbVerifyEntries();
    const done = entries && rbGuard.completeRollbackEntries(root, entries);
    if (done && done.ok) {
      /* 稳定版复验标记(GPT U04 第八/十/十一轮): helper 等
         此标记(transactionId+版本+清单摘要三项全一致)才
         报回滚成功, 不以存活秒数判定。transactionId 只从
         合法 journal 读(版本须与 previous 一致); 无
         journal 写空 ID 覆盖 stale 标记, helper 不接受
         空 ID。标记写入+回读核验成功后才清 journal:
         写失败绝不吞错清 journal(旧实现空 catch 后清
         journal, 恢复证据丢失), journal 保留、fail-closed,
         下次启动 DONE 终结流程重试。 */
      try {
        if (!rbDeferred) throw new Error('rollback-deferred missing');
        const stv = rbGuard.readState(root);
        let transactionId = '';
        let digest = stv.stable
          ? rbGuard.manifestDigest(stv.stable.files) : '';
        const jr = rbDeferred.readJournal(root, rbInstallDir());
        if (!jr.ok) throw new Error('journal_unresolved:' + jr.error);
        if (jr.journal) {
          if (jr.journal.stableVersion !== r.previous) {
            throw new Error('journal_version_mismatch');
          }
          if (digest !== jr.journal.digest) {
            throw new Error('journal_digest_mismatch');
          }
          transactionId = jr.journal.transactionId;
        }
        rbDeferred.finalizeVerifiedRollback(root, rbInstallDir(),
          { transactionId, version: r.previous, digest,
            at: Date.now() });
      } catch(e){
        writeCrashLog('version-rollback-marker-failed', e);
        return rbFailClosed('版本回退复验标记写入失败，已保留恢复记录并阻止启动（数据保存在本机）。请联系售后处理。');
      }
      if (rbSetup) rbSetup.clearSetupAttempt(root);
      writeCrashLog('version-rollback-verified', new Error('已回退稳定版 v' + r.previous + '，完整集合复验通过'));
      return false;
    }
    writeCrashLog('version-rollback-verify-failed', new Error('回退后完整集合复验不通过: ' + ((done && done.mismatches) || []).join(',')));
    return rbFailClosed('版本回退后文件校验不通过，已阻止启动以防数据不一致（数据保存在本机）。请联系售后处理。');
  }
  /* 热版失败: 回上一热版后按 entries 完整集合复验再重启。 */
  const hs = initHotState();
  if (hs && hs.version === r.failed && hot) {
    try {
      hot.rollbackHot(hotRoot(), r.failed); hotState = null;
      const entries = rbVerifyEntries();
      const done = entries && rbGuard.completeRollbackEntries(root, entries);
      if (!done || !done.ok) {
        writeCrashLog('version-rollback-verify-failed', new Error('热版回退后完整集合复验不通过: ' + ((done && done.mismatches) || []).join(',')));
        return rbFailClosed('版本回退后文件校验不通过，已阻止启动以防数据不一致（数据保存在本机）。请联系售后处理。');
      }
      app.relaunch(); app.exit(0); return true;
    } catch(e){
      writeCrashLog('version-hot-rollback-failed', e);
    }
  }
  /* 基础版失败: 安装根范围走延迟整树交换(GPT U04 第四轮):
     exe/dll 被本进程占用不能原地覆盖, 先 stage 到同级目录
     复验(不碰目标树), 外部 helper 等本进程退出后整目录
     rename 交换+复验+重启稳定版; stage/spawn 失败目标树
     原样, 落 Setup 兜底/fail-closed, 不留混合树。 */
  const st = rbGuard.readState(root);
  if (st.stable && st.stable.backup && !rbLegacyScope()) {
    const backupDir = path.join(root, st.stable.backup);
    const targetDir = rbInstallDir();
    const staged = rbDeferred && rbDeferred.stageDeferredRollback(
      root, backupDir, targetDir, st.stable.files, st.stable.version);
    if (staged && staged.ok) {
      try {
        /* helper 自锁整改(GPT U04 第六轮): 不用 process.execPath
           (安装树 exe, helper 加载它就锁住待交换的树)。把稳定
           备份里已复验的运行时 23 项复制到 userData, 用复制
           出的 exe 跑 helper; 复制逐项核清单哈希, 任一不符
           不启动 helper。spawn 后等 ready 握手+异步错误监听:
           helper 没真起来主进程不退出, 落 Setup/fail-closed。 */
        const helperDir = path.join(root, 'rollback-helper');
        fs.rmSync(helperDir, { recursive: true, force: true });
        fs.mkdirSync(path.join(helperDir, 'runtime', 'locales'),
          { recursive: true });
        for (const n of ['rollback-helper.js', 'rollback-deferred.js',
            'rollback-manifest.js']) {
          fs.copyFileSync(path.join(__dirname, n), path.join(helperDir, n));
        }
        const wantHash = new Map(st.stable.files.map(f => [f.name, f.sha256]));
        for (const n of rbGuard.REQUIRED_RUNTIME) {
          const src = path.join(backupDir, n);
          const dst = path.join(helperDir, 'runtime', n);
          const lst = fs.lstatSync(src);
          if (!lst.isFile() || lst.isSymbolicLink()) {
            throw new Error('helper_runtime_invalid:' + n);
          }
          fs.copyFileSync(src, dst);
          if (rbGuard.sha256(fs.readFileSync(dst)) !== wantHash.get(n)) {
            throw new Error('helper_runtime_hash_mismatch:' + n);
          }
        }
        const runtimeExe = path.join(helperDir, 'runtime',
          'Dianshichengjin.exe');
        const readyFile = path.join(helperDir, 'ready.json');
        const exe = path.join(targetDir, 'Dianshichengjin.exe');
        const child = spawn(runtimeExe,
          [path.join(helperDir, 'rollback-helper.js'), root,
           String(process.pid), exe, readyFile],
          { detached: true, stdio: 'ignore', cwd: helperDir,
            env: Object.assign({}, process.env, { ELECTRON_RUN_AS_NODE: '1' }) });
        const helperReady = await new Promise(resolve => {
          let settled = false;
          const done = v => { if (!settled) { settled = true; resolve(v); } };
          child.on('error', e => done({ ok: false, error: 'spawn:' + e.message }));
          child.on('exit', code => done({ ok: false, error: 'exit:' + code }));
          const t0 = Date.now();
          (function poll() {
            try {
              const ready = JSON.parse(fs.readFileSync(readyFile, 'utf8'));
              if (ready.pid === child.pid) return done({ ok: true });
            } catch(e){}
            if (Date.now() - t0 > 15000) {
              try { child.kill(); } catch(e){}
              return done({ ok: false, error: 'ready_timeout' });
            }
            setTimeout(poll, 100);
          })();
        });
        if (!helperReady.ok) {
          throw new Error('helper_not_ready:' + helperReady.error);
        }
        child.unref();
        try { dialog.showMessageBoxSync({ type:'warning', title:'软件回退',
          message:'新版 v' + r.failed + ' 反复启动失败，正在自动恢复上一版 v' + r.previous + '（数据保留）。' }); } catch(e){}
        app.exit(0); return true;
      } catch(e){ writeCrashLog('version-deferred-spawn-failed', e); }
    } else {
      writeCrashLog('version-deferred-stage-failed',
        new Error('延迟回滚 staging 失败: ' + ((staged && staged.error) || 'no-deferred')));
    }
  }
  /* 旧版遗留 app 范围清单: 程序目录内逐文件恢复+复验。 */
  if (st.stable && st.stable.backup && rbLegacyScope()) {
    const backupDir = path.join(root, st.stable.backup);
    const targetDir = __dirname;
    const rs = rbGuard.restoreStableFiles(root, backupDir, targetDir);
    if (rs.ok) {
      const done = rbGuard.completeRollback(root, targetDir);
      if (done.ok) {
        try { dialog.showMessageBoxSync({ type:'warning', title:'软件回退',
          message:'新版 v' + r.failed + ' 反复启动失败，已自动恢复上一版 v' + r.previous + '（数据保留）。' }); } catch(e){}
        app.relaunch(); app.exit(0); return true;
      }
      writeCrashLog('version-rollback-verify-failed', new Error('恢复后完整集合复验不通过: ' + (done.mismatches || []).join(',')));
    } else {
      writeCrashLog('version-restore-failed', new Error('稳定备份恢复失败(' + rs.error + '): ' + (rs.mismatches || []).join(',')));
    }
  }
  /* 恢复失败/无备份: 缓存上一版 Setup 覆盖安装兜底(GPT U04
     第五轮): 先核 sidecar 身份/大小/sha256/PE 头, 再 await
     openPath 查启动结果; 校验或启动任一失败 fail-closed,
     绝不未核就打开任意 exe、失败还报已打开。装完重启走
     上面 cur===previous 复验放行。 */
  const setup = rbSetup ? rbSetup.verifyPreviousSetup(root, r.previous)
    : { ok: false, error: 'rollback-setup missing' };
  const attempt = rbSetup ? rbSetup.readSetupAttempt(root) : null;
  if (setup.ok && attempt && attempt.previous === r.previous &&
      attempt.attempts >= 2) {
    writeCrashLog('version-setup-attempts-exhausted',
      new Error('上一版 Setup 已尝试 ' + attempt.attempts + ' 次仍未装上，不再循环打开'));
  } else if (setup.ok) {
    rbSetup.noteSetupAttempt(root, r.previous);
    const launched = await rbSetup.launchSetup(p => shell.openPath(p), setup.path);
    if (launched.ok) {
      try { dialog.showMessageBoxSync({ type:'warning', title:'软件回退',
        message:'新版 v' + r.failed + ' 反复启动失败，已打开上一版 v' + r.previous + ' 安装包覆盖安装（数据保留）。' }); } catch(e){}
      app.exit(0); return true;
    }
    writeCrashLog('version-setup-launch-failed', new Error('上一版 Setup 启动失败: ' + launched.error));
  } else {
    writeCrashLog('version-setup-verify-failed', new Error('缓存上一版 Setup 校验不通过: ' + setup.error));
  }
  /* 无任何恢复路径: fail-closed, 绝不启动失败/混合版本。 */
  return rbFailClosed('新版 v' + r.failed + ' 反复启动失败且自动恢复未成功，已阻止启动以防数据不一致（数据保存在本机）。请联系售后回退上一版 v' + (r.previous || '') + '。');
}
/* 启动版本检查 fail-closed(GPT U04 第三轮): 守卫模块缺失、
   状态目录不可用、检查/回滚链任何异常, 一律阻止启动,
   绝不 fail-open 放行未验证/混合版本。返回 true=已阻止/
   已处理回滚, false=确认可正常启动。 */
async function rbBootCheck(force){
  try {
    if (!rbGuard || !rbRoot()) {
      return rbFailClosed('版本校验组件缺失，已阻止启动以防数据不一致（数据保存在本机）。请联系售后重新安装。');
    }
    /* 延迟整树交换中途崩溃恢复: SWAPPING 续完/换回, 判定
       不了 fail-closed; DONE 留给下面 cur===previous 复验。 */
    if (!rbDeferred) {
      /* 延迟交换模块缺失但 journal 在: 交换状态判定不了,
         fail-closed, 不许跳过恢复放行混合树。 */
      try {
        if (fs.existsSync(path.join(rbRoot(), 'rollback-deferred.json')))
          return rbFailClosed('版本回退组件缺失，已阻止启动以防数据不一致（数据保存在本机）。请联系售后重新安装。');
      } catch(e){
        return rbFailClosed('版本校验异常，已阻止启动以防数据不一致（数据保存在本机）。请联系售后处理。');
      }
    }
    let rbStagedJournal = null;
    let rbDoneJournal = null;
    if (rbDeferred) {
      /* expectedTargetDir 由自身 __dirname 推导真实安装根,
         journal 指向别处一律 corrupt fail-closed, journal
         不能自己决定可被 rename/删除的目录。 */
      const rec = rbDeferred.recoverDeferredRollback(rbRoot(),
        { expectedTargetDir: rbInstallDir() });
      if (!rec.ok) {
        return rbFailClosed('版本回退交换未完成，已阻止启动以防数据不一致（数据保存在本机）。请联系售后处理。');
      }
      if (rec.action === 'staged') rbStagedJournal = rec.journal;
      if (rec.action === 'done') rbDoneJournal = rec.journal;
    }
    if (rbDoneJournal) {
      /* DONE journal 未终结(GPT U04 第十一轮): 交换已完成
         但复验标记可能上次写失败被保留。强制走稳定版
         完整集合复验+标记终结重试, 不等守卫状态(守卫
         可能已 COMMITTED), 终结成功才清 journal 放行;
         当前版本与稳定版不符时 rbExecuteRollback 落
         Setup 兜底/fail-closed, journal 不被新 stage 覆盖。 */
      writeCrashLog('version-rollback-done-finalize',
        new Error('检出 DONE 延迟回滚事务未终结, 强制复验终结 v' +
          rbDoneJournal.stableVersion));
      return await rbExecuteRollback(
        { failed: currentVersion(),
          previous: rbDoneJournal.stableVersion });
    }
    if (rbStagedJournal) {
      /* helper ready 后异常退出/重试耗尽留下的 STAGED 事务:
         回滚已判定, 本次启动强制续跑回滚链, 不等崩溃计数,
         不留无人处理事务。 */
      const stj = rbGuard.readState(rbRoot());
      const prev = (stj.stable && stj.stable.version) ||
        rbStagedJournal.stableVersion || '';
      writeCrashLog('version-rollback-staged-resume',
        new Error('检出未完成延迟回滚事务, 强制续跑回退 v' + prev));
      return await rbExecuteRollback(
        { failed: currentVersion(), previous: prev });
    }
    const r = force ? rbGuard.forceRollback(rbRoot(), currentVersion())
      : rbGuard.checkBoot(rbRoot(), currentVersion());
    if (!r || typeof r.action !== 'string') {
      return rbFailClosed('版本校验结果异常，已阻止启动以防数据不一致（数据保存在本机）。请联系售后处理。');
    }
    if (r.action === 'fail-closed') { // V09 U04 状态损坏禁止启动不一致版本
      try { writeCrashLog('version-fail-closed', new Error('版本健康状态损坏(' + (r.reason || '') + ')，已阻止启动，请联系售后')); } catch(e){}
      return rbFailClosed('版本状态损坏，已阻止启动以防数据不一致（数据保存在本机）。请联系售后处理。');
    }
    if (r.action === 'recovered-stable') {
      try { writeCrashLog('version-recovered-stable', new Error('升级 v' + (r.interrupted || '') + ' 在替换前中断，继续使用稳定版')); } catch(e){}
      return false;
    }
    if (r.action === 'ok' || r.action === 'watch') return false;
    if (r.action === 'no-rollback-target') {
      /* S06 fix2: 无可回退版本, 保持 COMMITTED 照常启动,
         不进回滚事务、不 fail-closed。 */
      try { writeCrashLog('version-no-rollback-target', new Error('手动回退无有效上一锚点/备份，保持当前版')); } catch(e){}
      return false;
    }
    if (r.action !== 'rollback') {
      return rbFailClosed('版本校验结果异常，已阻止启动以防数据不一致（数据保存在本机）。请联系售后处理。');
    }
    try { writeCrashLog('version-rollback', new Error('新版 v' + r.failed + ' 未确认健康反复启动，自动回退上一版 v' + (r.previous || '?'))); } catch(e){}
    return await rbExecuteRollback(r);
  } catch(e){
    try { writeCrashLog('version-boot-check-failed', e); } catch(_){}
    return rbFailClosed('版本校验异常，已阻止启动以防数据不一致（数据保存在本机）。请联系售后处理。');
  }
}
const DOWNLOAD_PAGE = 'https://dianshichengjin-downloads.pages.dev/';
function cmpVer(a, b) {
  const pa = String(a).split('.').map(x => parseInt(x, 10) || 0), pb = String(b).split('.').map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) { if ((pa[i]||0) !== (pb[i]||0)) return (pa[i]||0) - (pb[i]||0); }
  return 0;
}
function withTimeout(promise, ms, label) {
  return Promise.race([promise, new Promise((_, rej) =>
    setTimeout(() => rej(new Error((label || '操作') + '超时，请检查网络后重试')), ms))]);
}
// ---- 页面升级桥接回调: 电脑版程序进度实时回页面升级窗 (__upgradeAck/Progress/Done/Error) ----
function callPageUpgrade(win, fn, args) {
  if (!win || win.isDestroyed()) return;
  const js = '(() => { try { const f = window[' + JSON.stringify(fn) + '];'
    + ' if (typeof f === "function") f.apply(null, ' + JSON.stringify(args || []) + '); } catch (e) {} })()';
  try { win.webContents.executeJavaScript(js).catch(() => {}); } catch (e) {}
}
function notifyUpgradeStatus(win, st) {
  if (win && !win.isDestroyed()) {
    try { win.webContents.send('dscj-update-status', st); } catch (e) {}
  }
  if (!st || !st.state) return;
  if (st.state === 'available') {
    // 只提示: 不进升级进度、不下载, 等商家手动点「升级」
  } else if (st.state === 'downloading') {
    callPageUpgrade(win, '__upgradeProgress',
      [Math.max(0, Math.min(100, Math.round(st.percent || 0))), st.message || '正在下载新版…']);
  } else if (st.state === 'downloaded') {
    callPageUpgrade(win, '__upgradeProgress', [95, '下载完成，正在保存数据并准备重启…']);
  } else if (st.state === 'restarting') {
    callPageUpgrade(win, '__upgradeProgress', [100, st.message || '下载完成，正在重启升级…']);
    callPageUpgrade(win, '__upgradeDone', []);
  } else if (st.state === 'latest') {
    callPageUpgrade(win, '__upgradeError', [st.message || ('已是最新版 v' + (st.current || ''))]);
  } else if (st.state === 'error') {
    callPageUpgrade(win, '__upgradeError', [st.message || '升级失败，请重试']);
  } else if (st.state === 'waiting-idle' || st.state === 'busy') {
    callPageUpgrade(win, '__upgradeProgress', [95, st.message || '有新版，点「升级」手动安装']);
  }
}
async function checkForUpdate() {
  if (checkPromise) return checkPromise;
  checkPromise = checkForUpdateOnce().finally(() => { checkPromise = null; });
  return checkPromise;
}
async function checkForUpdateOnce() {
  const cur = currentVersion();
  // 双镜像都查清单, 取版本号最高的源 (同版本优先Cloudflare主镜像, 主镜像失败自动用Gitee备镜像)
  let best = null, lastErr = null;
  for (const url of UPDATE_URLS) {
    try {
      const res = await fetch(url + 'releases.win.json',
        { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const vers = (data.Assets || []).map(a => a.Version).sort(cmpVer);
      const latest = vers[vers.length - 1] || cur;
      const deltas = new Set((data.Assets || []).filter(a => a.Type === 'Delta').map(a => a.Version));
      const assetFile = {}; for (const a of (data.Assets || [])) assetFile[a.Version + ':' + a.Type] = a.FileName;
      // 增量链: 当前版之后每一版都必须有Delta, 缺一版(如作废的1.0.73)链就断
      let chainOk = true;
      // 按补丁号逐个查: 清单里缺版(如作废1.0.73)不在vers里, 只查vers会漏检
      const cp = String(cur).split('.').map(x => parseInt(x, 10) || 0);
      const lp = String(latest).split('.').map(x => parseInt(x, 10) || 0);
      if (cp[0] === lp[0] && cp[1] === lp[1]) {
        for (let n = cp[2] + 1; n <= lp[2]; n++) if (!deltas.has(cp[0] + '.' + cp[1] + '.' + n)) chainOk = false;
      } else if (cmpVer(latest, cur) > 0) chainOk = false;
      /* 镜像可下载校验: 清单在不算数, 目标资产真能下才选这个镜像; 资产缺失(如全量nupkg双镜像404)标记断链走热/全量兜底 */
      let assetOk = true;
      if (cmpVer(latest, cur) > 0 && setupFb) {
        const need = assetFile[latest + ':' + (chainOk ? 'Delta' : 'Full')];
        assetOk = need ? await setupFb.probeAsset(url + need) : false;
        if (!assetOk) chainOk = false;
      }
      const cand = { url, latest, chainOk, assetOk };
      if (!best || cmpVer(latest, best.latest) > 0
        || (cmpVer(latest, best.latest) === 0 && cand.assetOk && !best.assetOk)) best = cand;
    } catch (e) { lastErr = e; }
  }
  if (!best && hot && velopack) {
    /* 增量清单双镜像都挂时, 热更新清单还能救 */
    try {
      const hb = await hot.fetchHotManifest(UPDATE_URLS.map(u => u + 'hot/'), baseVersion(), cur);
      if (hb && hb.manifest.version !== hotFailedVersion) { pendingHot = hb;
        lastCheck = { current: cur, latest: hb.manifest.version, hasUpdate: true, needsFull: false, hot: true, source: hb.url };
        return lastCheck; }
    } catch (e) {}
  }
  if (!best) {
    lastCheck = { current: cur, latest: cur, hasUpdate: false,
      error: '没连上升级服务器（' + String(lastErr && lastErr.message || lastErr || '无网络') + '），检查网络后重试' };
    return lastCheck;
  }
  activeUpdateUrl = best.url;
  const hasUpdate = cmpVer(best.latest, cur) > 0;
  const needsFull = hasUpdate && !best.chainOk;
  // 已下载的旧目标版过期(期间又出了新版)必须作废, 不能装旧的
  if (downloadedUpdate && downloadedUpdate.TargetFullRelease
      && cmpVer(downloadedUpdate.TargetFullRelease.Version, best.latest) !== 0) downloadedUpdate = null;
  if (pendingUpdate && pendingUpdate.TargetFullRelease
      && cmpVer(pendingUpdate.TargetFullRelease.Version, best.latest) !== 0) pendingUpdate = null;
  if (hasUpdate && !downloadPromise && !applyingUpdate) {
    // 用选定源的 Velopack 管理器拿可下载的更新对象; 下载/应用中绝不覆盖pendingUpdate
    try {
      const um = getUpdateManager(best.url);
      if (um) {
        const info = await withTimeout(um.checkForUpdatesAsync(), 20000, '检查更新');
        if (info && info.TargetFullRelease) pendingUpdate = info;
      }
    } catch (e) { /* 清单已确认有新版, 下载时再报错重试 */ }
  } else if (!hasUpdate && !downloadPromise && !applyingUpdate) {
    pendingUpdate = null;
  }
  /* 热更新优先于断链: 有更高热版就直跳; 全量版更高且增量链通才走 Velopack, 链断先热更新再全量兜底 */
  pendingHot = null;
  let hotBest = null;
  if (hot && velopack) {
    try { hotBest = await hot.fetchHotManifest(UPDATE_URLS.map(u => u + 'hot/'), baseVersion(), cur); } catch (e) {}
  }
  if (hotBest && hotBest.manifest.version !== hotFailedVersion && (!hasUpdate || needsFull || cmpVer(hotBest.manifest.version, best.latest) >= 0)) {
    pendingHot = hotBest;
    lastCheck = { current: cur, latest: hotBest.manifest.version, hasUpdate: true, needsFull: false, hot: true, source: hotBest.url };
    return lastCheck;
  }
  lastCheck = { current: cur, latest: best.latest, hasUpdate, needsFull, source: best.url };
  return lastCheck;
}
// 忙碌判定: 点菜/结账弹窗、未送单购物车、输入中、5分钟内有操作 => 忙, 不升级不重启
async function rendererBusy(win) {
  if (!win || win.isDestroyed()) return { busy:true, reason:'no-window', idleMs:0 };
  try {
    return await win.webContents.executeJavaScript(`(() => {
      const now = Date.now();
      if (!window.__dscjLastAct) { window.__dscjLastAct = now;
        ['click','touchstart','keydown','wheel','input'].forEach(ev => document.addEventListener(ev, () => { window.__dscjLastAct = Date.now(); }, true));
      }
      const idleMs = now - window.__dscjLastAct;
      const vis = el => { if(!el) return false; const r=el.getBoundingClientRect(); const st=getComputedStyle(el);
        return r.width>0 && r.height>0 && st.display!=='none' && st.visibility!=='hidden'; };
      let modal=false, checkout=false;
      document.querySelectorAll('[class*=modal],[class*=Modal],[class*=dialog],[class*=Dialog],[role=dialog]').forEach(el=>{
        if(vis(el)){ const tx=el.textContent||'';
          if(/在线升级/.test(tx) && !/结账|支付|收款/.test(tx)) return; // 升级弹窗本身不算忙
          modal=true; if(/结账|支付|收款|checkout/i.test(tx)) checkout=true; }});
      let cartBusy=false;
      try { for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); let v=null;
        try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){}
        if(v && typeof v==='object'){
          if(Array.isArray(v.fastCart) && v.fastCart.length) cartBusy=true;
          if(Array.isArray(v.cart) && v.cart.length) cartBusy=true;
          if(Array.isArray(v.tables)) v.tables.forEach(t=>{ if(t && Array.isArray(t.order) && t.order.some(o=>o && (o.status==='new'||o.status==='pending'))) cartBusy=true; });
        } } } catch(e){}
      const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName||'');
      // 登录页直接升: 还没登录营业, 不等5分钟空闲; 正在输密码/弹窗时仍不打扰
      const loginPage = vis(document.querySelector('.login-wrap')) || vis(document.getElementById('loginUpgradeBtn'));
      const busy = checkout || modal || typing || (!loginPage && (cartBusy || idleMs < ${5*60*1000}));
      return { busy, checkout, modal, cartBusy, typing:!!typing, loginPage:!!loginPage, idleMs };
    })()`);
  } catch(e) { return { busy:true, reason:String(e&&e.message||e), idleMs:0 }; }
}
// 升级前先保存: flushSave + localStorage 全量备份到数据目录, 写成功才允许重启
async function saveDataBeforeUpgrade(win) {
  try {
    const dump = await win.webContents.executeJavaScript(`(async () => {
      let saved = true;
      /* 审计189: 等 IndexedDB 异步落盘完成再备份/重启, 不只看同步返回值 */
      try { saved = typeof flushSaveDone === 'function' ? await flushSaveDone()
        : (typeof flushSave === 'function' ? flushSave() : true); } catch(e){ saved = false; }
      const out = {}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); out[k]=localStorage.getItem(k); }
      return JSON.stringify({ saved, ls: out });
    })()`);
    const parsed = JSON.parse(dump || '{}');
    if (parsed.saved === false) return false; // 保存冲突/失败不升级, 不丢未落盘数据
    const dir = app.getPath('userData'); fs.mkdirSync(dir,{recursive:true});
    const f = path.join(dir, '升级前数据备份.json');
    fs.writeFileSync(f, JSON.stringify(parsed.ls || {}), 'utf8');
    if (!(fs.existsSync(f) && fs.statSync(f).size > 0)) return false;
    // 真备份: 数据库本体+图片刷新到当天备份并校验文件在, 失败取消升级
    const db = gotSingleLock ? getDb() : null;
    if (db && db.backupNow) {
      const bk = await db.backupNow(true);
      if (!bk || !bk.ok || !bk.file || !fs.existsSync(bk.file)) return false;
    }
    return true;
  } catch(e) { return false; }
}
function downloadPending(win) {
  const send = (st) => notifyUpgradeStatus(win, st);
  if (downloadedUpdate) return Promise.resolve(true);
  // 自动下载和手动点击共用同一次下载, 绝不并发写同一个升级包文件 (os error 32 文件被占用)
  if (downloadPromise) return downloadPromise;
  if (!getUpdateManager() || !pendingUpdate) return Promise.resolve(false);
  downloadingUpdate = true;
  downloadPromise = (async () => {
    let lastErr = null;
    // 双镜像: 先当前源(默认Cloudflare主镜像), 下载失败自动切另一镜像(Gitee备镜像)重试
    const mirrors = [activeUpdateUrl].concat(UPDATE_URLS.filter(u => u !== activeUpdateUrl));
    for (const mirror of mirrors) {
      let um = getUpdateManager(mirror);
      if (!um) continue;
      if (mirror !== activeUpdateUrl) {
        // 切备镜像前用备镜像重新拿更新对象
        try {
          const info = await withTimeout(um.checkForUpdatesAsync(), 20000, '检查更新');
          if (info && info.TargetFullRelease) { pendingUpdate = info; activeUpdateUrl = mirror; }
          else { if (!lastErr) lastErr = new Error('备镜像暂无新版'); continue; }
        } catch(e) { lastErr = e; continue; }
        send({ state:'downloading', percent:0, message:'主镜像下载失败，已切换备镜像重试…' });
      }
      for (let attempt = 1; attempt <= 8; attempt++) {
        const target = pendingUpdate;
        try {
          send({ state:'downloading', percent:0, latest:target.TargetFullRelease.Version, auto:true });
          // 不用Promise超时截断下载: 底层Velopack无法取消, 超时后另起下载会并发写同一文件(os error 32)
          await um.downloadUpdateAsync(target,
            (perc) => send({ state:'downloading', percent:perc, auto:true }));
          downloadedUpdate = target; downloadedUrl = mirror;
          send({ state:'downloaded', latest:target.TargetFullRelease.Version });
          return true;
        } catch(e) {
          lastErr = e;
          // 文件被占用(os error 32)/临时IO错误: 等占用释放后自动重试, 不直接报失败
          if (attempt < 8 && /os error 32|IO error|EBUSY|EPERM/i.test(String(e&&e.message||e))) {
            const waitMs = [3000,5000,8000,13000,21000,34000,55000][attempt-1] || 55000;
            send({ state:'downloading', percent:0, message:'升级包文件被占用（杀毒扫描或旧进程未退），等待后自动重试…' });
            await new Promise(r => setTimeout(r, waitMs));
            continue;
          }
          // 网络类失败先在本镜像重试(国内连Cloudflare偶发断), 3次不行再切下一镜像
          if (attempt < 3) {
            send({ state:'downloading', percent:0, message:'下载中断，正在重试…' });
            await new Promise(r => setTimeout(r, attempt * 4000));
            try {
              const info = await withTimeout(um.checkForUpdatesAsync(), 20000, '检查更新');
              if (info && info.TargetFullRelease) pendingUpdate = info;
            } catch(e2) { lastErr = e2; }
            continue;
          }
          break; // 本镜像失败, 切下一镜像
        }
      }
    }
    lastDownloadError = String(lastErr&&lastErr.message||lastErr);
    send({ state:'error', message:'下载更新失败：' + lastDownloadError });
    return false;
  })();
  downloadPromise.finally(() => { downloadingUpdate = false; downloadPromise = null; });
  return downloadPromise;
}
async function restartApplyUpdate(win, message) {
  if (applyingUpdate || !downloadedUpdate) return false;
  applyingUpdate = true;
  const send = (st) => notifyUpgradeStatus(win, st);
  try {
    if (!(await saveDataBeforeUpgrade(win))) {
      lastRestartError = 'save';
      send({ state:'error', message:'数据保存失败，已取消升级' });
      applyingUpdate = false;
      return false;
    }
    /* V09 U04: 稳定清单+备份落盘复验不过, 阻止升级 */
    if (!rbRecordPending(downloadedUpdate.TargetFullRelease && downloadedUpdate.TargetFullRelease.Version)) {
      lastRestartError = 'stable-backup';
      send({ state:'error', message:'稳定版备份失败，已取消升级' });
      applyingUpdate = false;
      return false;
    }
    send({ state:'restarting', percent:100, message:message || '下载完成，正在重启升级…' });
    clearChain(); // 手动升级不写连升标记, 重启后不自动接着升
    getUpdateManager(downloadedUrl || undefined).waitExitThenApplyUpdate(downloadedUpdate, true, true);
    setTimeout(() => app.quit(), 300);
    return true;
  } catch(e) {
    lastRestartError = String(e&&e.message||e);
    applyingUpdate = false;
    send({ state:'error', message:lastRestartError });
    return false;
  }
}
async function tryIdleApply(win) {
  // 手动升级规矩(老公定): 空闲不自动升级/重启, 只提示; 返回false表示未接管
  return false;
}
let lastNotifiedLatest = '';
async function autoUpdateCycle(win) {
  // 进软件只检查+提示: 有新版亮红点弹一次提示, 不下载不升级; 手动点「升级」才走 applyUpdate
  if (autoCycleRunning || !autoEnabled()) return;
  autoCycleRunning = true;
  try {
  const r = await checkForUpdate();
  if (!win || win.isDestroyed() || r.error) return;
  if (r.hasUpdate && !(rbGuard && rbRoot() && rbGuard.isFailed(rbRoot(), r.latest))) { // V09 失败版不自动提示
    if (lastNotifiedLatest !== r.latest) {
      lastNotifiedLatest = r.latest;
      win.webContents.send('dscj-update-status',
        { state:'available', latest:r.latest, current:r.current });
    }
  } else {
    lastNotifiedLatest = '';
  }
  } finally { autoCycleRunning = false; }
}
// 连升续跑: 上一版升级重启后自动检查, 还没到最新就接着升; 到最新/过期/步数超限清标记。
// 返回 true 表示已接管(正在连升或等忙完), 本轮不再走普通自动升级。
let chainRunning = false;
async function continueChainUpgrade(win) {
  // 手动升级规矩: 不连升自动续跑。旧连升标记只清掉并走普通检查提示, 不下载不重启。
  const chain = readChain();
  if (!chain) return false;
  clearChain();
  await autoUpdateCycle(win);
  return true;
}
async function fullFallback(send, message, win) {
  /* 全量兜底真闭环: 先应用内分片下载Setup(逐片+整包sha256校验, 断点恢复), 校验过才打开安装包;
     setup.json未部署/下载失败才落回下载页。经典版(velopack=null)不自动下豪华Setup, 只开下载页。 */
  if (setupFb && velopack && win) {
    try {
      if (!(await saveDataBeforeUpgrade(win))) {
        const m = '数据保存失败，已取消本次升级';
        send({ state:'error', message:m });
        return { ok:false, message:m };
      }
      const found = await setupFb.fetchSetupManifest(UPDATE_URLS.map(u => u + 'setup.json'));
      if (found && cmpVer(found.manifest.version, currentVersion()) > 0) {
        send({ state:'downloading', percent:0, latest:found.manifest.version, message:'正在下载新版安装包…' });
        const dest = path.join(app.getPath('userData'), 'setup-download');
        const r = await setupFb.downloadSetup(found.manifest, dest, null,
          (perc) => send({ state:'downloading', percent:perc, message:'正在下载新版安装包…' }));
        if (r.ok) {
          /* V09 U04: 稳定清单+备份不过, 不打开安装包 */
          if (!rbRecordPending(r.version)) {
            const m = '稳定版备份失败，已取消本次升级';
            send({ state:'error', message:m });
            return { ok:false, message:m };
          }
          send({ state:'restarting', percent:100, message:'安装包已下载并校验完成，正在打开安装…' });
          const err = await shell.openPath(r.path);
          if (!err) return { ok:true, setup:true, version:r.version, path:r.path };
        }
      }
    } catch (e) { /* 落回下载页 */ }
  }
  const m = message || '在线升级没成功，已打开下载页，请下载新版安装包覆盖安装（数据保留）';
  try { shell.openExternal(DOWNLOAD_PAGE); } catch (e) {}
  send({ state:'error', message:m });
  return { ok:false, needsFull:true, fallback:true, message:m };
}
async function applyUpdate(win) {
  if (applyPromise) return applyPromise;
  applyPromise = applyUpdateOnce(win).finally(() => { applyPromise = null; });
  return applyPromise;
}
async function applyUpdateOnce(win) {
  const send = (st) => notifyUpgradeStatus(win, st);
  try {
    if (!pendingHot) await checkForUpdate();
    if (pendingHot && hot && velopack) {
      const target = pendingHot; pendingHot = null;
      // 先保存备份再切换热版: 崩溃/断电也不能在没备份时用上新界面
      if (!(await saveDataBeforeUpgrade(win))) {
        send({ state:'error', message:'数据保存失败，已取消升级' });
        return { ok:false, message:'数据保存失败，已取消升级' };
      }
      send({ state:'downloading', percent:0, latest:target.manifest.version, message:'正在下载新版…' });
      const mirrors = [target.url].concat(UPDATE_URLS.map(u => u + 'hot/').filter(u => u !== target.url));
      const r = await hot.downloadHot(mirrors, target.manifest, hotRoot(), null,
        (perc) => send({ state:'downloading', percent:perc }), baseVersion(), currentVersion());
      if (r.ok) {
        if (!(await saveDataBeforeUpgrade(win))) {
          try { hot.rollbackHot(hotRoot(), r.version); hotState = null; } catch(e){}
          send({ state:'error', message:'数据保存失败，已取消升级' });
          return { ok:false, message:'数据保存失败，已取消升级' };
        }
        /* V09 U04: 稳定清单+备份不过, 回退热版切换并取消升级 */
        if (!rbRecordPending(r.version)) {
          try { hot.rollbackHot(hotRoot(), r.version); hotState = null; } catch(e){}
          send({ state:'error', message:'稳定版备份失败，已取消升级' });
          return { ok:false, message:'稳定版备份失败，已取消升级' };
        }
        send({ state:'restarting', percent:100, message:'下载完成，正在重启升级…' });
        setTimeout(() => { try { app.relaunch(); } catch(e){} app.quit(); }, 300);
        return { ok:true, hot:true, version:r.version };
      }
      /* 热更新失败闭环: 记住失败版不再重选同版, 落回 Velopack 增量, 再失败全量下载页兜底 */
      hotFailedVersion = target.manifest.version;
      send({ state:'downloading', percent:0, message:'热更新下载失败，改走安装包升级…' });
      lastCheck = null; pendingUpdate = null;
    }
    if (!pendingUpdate || (lastCheck && lastCheck.needsFull)) {
      const r = await checkForUpdate();
      if (r.error) { send({ state:'error', message:r.error }); return { ok:false, message:r.error }; }
      if (!r.hasUpdate) { const m = '已是最新版 v' + r.current;
        send({ state:'latest', current:r.current, message:m }); return { ok:false, latest:true, message:m }; }
      if (r.needsFull) return await fullFallback(send, '当前版本太旧，在线增量升级升不了，已打开下载页，请下载新版安装包覆盖安装（数据保留）', win);
    }
    const um = getUpdateManager();
    if (!um || !pendingUpdate) return await fullFallback(send, !um
      ? '当前是便携/未安装版，不能在线升级，已打开下载页，请下载新版安装包覆盖安装（数据保留）'
      : '在线升级没拿到更新包，已打开下载页，请下载新版安装包覆盖安装（数据保留）', win);
    // 手动升级直接升: 商家点了才下载, 先保存数据再重启
    if (!(await downloadPending(win))) {
      return await fullFallback(send, '增量下载失败（' + (lastDownloadError || '网络异常') + '），已打开下载页，请下载新版安装包覆盖安装（数据保留）', win);
    }
    if (!(await restartApplyUpdate(win))) {
      if (applyingUpdate) return { ok:false, message:'升级已在进行' };
      if (lastRestartError === 'save') return { ok:false, message:'数据保存失败，已取消本次升级' };
      return await fullFallback(send, '增量安装失败（' + (lastRestartError || '未知') + '），已打开下载页，请下载新版安装包覆盖安装（数据保留）', win);
    }
    return { ok:true };
  } catch(e) {
    send({ state:'error', message:String(e&&e.message||e) });
    return { ok:false, error:String(e&&e.message||e) };
  }
}
function injectUpdateButton(win) {
  const ver = currentVersion();
  const js = `(() => {
    if (document.getElementById('dscj-update-wrap')) return;
    const wrap = document.createElement('div');
    wrap.id = 'dscj-update-wrap';
    wrap.style.cssText = 'position:fixed;top:8px;right:8px;z-index:2147483647;display:flex;align-items:center;gap:8px;';
    const v = document.createElement('span');
    v.id = 'dscj-version-label';
    v.textContent = 'v${ver}';
    v.style.cssText = 'color:#e8c766;font-size:13px;font-weight:700;text-shadow:0 1px 4px rgba(0,0,0,.8);';
    const btn = document.createElement('button');
    btn.id = 'dscj-update-btn'; btn.type = 'button';
    btn.innerHTML = '\\u5347\\u7ea7<span id="dscj-update-dot" style="display:none;position:absolute;top:-4px;right:-4px;width:11px;height:11px;border-radius:50%;background:#ff2d2d;border:2px solid #0b0b0d;"></span>';
    btn.style.cssText = 'position:relative;height:30px;padding:0 16px;border-radius:8px;border:1px solid rgba(212,175,55,.9);background:linear-gradient(180deg,#f0d47a,#c9a227);color:#111;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.45);';
    const toast = document.createElement('div');
    toast.id = 'dscj-update-toast';
    toast.style.cssText = 'display:none;position:fixed;top:46px;right:118px;z-index:2147483647;background:rgba(11,11,13,.94);color:#f5e7bd;border:1px solid rgba(212,175,55,.75);border-radius:10px;padding:10px 14px;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.5);';
    const show = (t, ms) => { toast.textContent = t; toast.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(() => toast.style.display = 'none', ms || 6000); };
    let hasUpdate = false, busy = false;
    const setDot = (on) => { const d = document.getElementById('dscj-update-dot'); if (d) d.style.display = on ? 'block' : 'none'; };
    if (window.dscjUpdate && window.dscjUpdate.onStatus) window.dscjUpdate.onStatus((st) => {
      if (st.state === 'available') { hasUpdate = true; setDot(true); show('\\u6709\\u65b0\\u7248 v' + st.latest + '\\uff0c\\u70b9\\u51fb\\u5347\\u7ea7'); }
      else if (st.state === 'downloading') show('\\u6b63\\u5728\\u4e0b\\u8f7d\\u66f4\\u65b0 ' + Math.round(st.percent || 0) + '%');
      else if (st.state === 'downloaded') { hasUpdate = true; setDot(true); show('\\u66f4\\u65b0\\u5df2\\u4e0b\\u8f7d\\uff0c\\u70b9\\u51fb\\u5347\\u7ea7\\u91cd\\u542f\\u5b89\\u88c5'); }
      else if (st.state === 'restarting') show(st.message || '\\u4e0b\\u8f7d\\u5b8c\\u6210\\uff0c\\u6b63\\u5728\\u91cd\\u542f\\u5347\\u7ea7\\u2026', 15000);
      else if (st.state === 'busy' || st.state === 'waiting-idle') show(st.message || '\\u6709\\u65b0\\u7248\\uff0c\\u70b9\\u51fb\\u5347\\u7ea7\\u624b\\u52a8\\u5b89\\u88c5', 8000);
      else if (st.state === 'latest') { hasUpdate = false; setDot(false); show(st.message || ('\\u5df2\\u662f\\u6700\\u65b0\\u7248 v' + (st.current || ''))); }
      else if (st.state === 'error') show(st.message || '\\u5347\\u7ea7\\u5931\\u8d25\\uff0c\\u8bf7\\u91cd\\u8bd5', 10000);
    });
    btn.addEventListener('click', async (e) => {
      e.preventDefault(); e.stopPropagation();
      if (!window.dscjUpdate) { show('\\u5347\\u7ea7\\u529f\\u80fd\\u6ca1\\u52a0\\u8f7d\\uff0c\\u8bf7\\u91cd\\u542f\\u8f6f\\u4ef6\\u540e\\u518d\\u70b9', 8000); return; }
      if (busy) { show('\\u6b63\\u5728\\u5904\\u7406\\u5347\\u7ea7\\uff0c\\u7a0d\\u7b49\\u2026'); return; }
      busy = true;
      const race = (pr, ms) => Promise.race([pr, new Promise((_, rej) =>
        setTimeout(() => rej(new Error('\\u8d85\\u65f6')), ms))]);
      try {
        show('\\u6b63\\u5728\\u68c0\\u67e5\\u66f4\\u65b0\\u2026', 65000);
        const r = await race(window.dscjUpdate.check(), 60000);
        if (r && r.error) { show(r.error, 10000); busy = false; return; }
        if (!r || !r.hasUpdate) { hasUpdate = false; setDot(false);
          show('\\u5df2\\u662f\\u6700\\u65b0\\u7248 v' + (r ? r.current : '')); busy = false; return; }
        hasUpdate = true; setDot(true);
        show('\\u6709\\u65b0\\u7248 v' + r.latest + '\\uff0c\\u6b63\\u5728\\u4e0b\\u8f7d\\u2026', 600000);
        const a = await race(window.dscjUpdate.apply(), 10 * 60 * 1000);
        if (a && !a.ok) show(a.message || '\\u5347\\u7ea7\\u6ca1\\u6210\\u529f\\uff0c\\u8bf7\\u91cd\\u8bd5', 10000);
      } catch (err) { show('\\u5347\\u7ea7\\u8d85\\u65f6/\\u5931\\u8d25\\uff0c\\u68c0\\u67e5\\u7f51\\u7edc\\u540e\\u518d\\u70b9\\u5347\\u7ea7', 10000); }
      busy = false;
    });
    const dbtn = document.createElement('button');
    dbtn.id = 'dscj-data-btn'; dbtn.type = 'button'; dbtn.textContent = '\u6570\u636e';
    dbtn.title = '\u6570\u636e\u8def\u5f84';
    dbtn.style.cssText = 'height:30px;padding:0 12px;border-radius:8px;border:1px solid rgba(212,175,55,.75);background:rgba(11,11,13,.88);color:#e8c766;font-size:13px;font-weight:700;cursor:pointer;';
    dbtn.addEventListener('click', async (e) => { e.preventDefault(); e.stopPropagation();
      if (!window.dscjUpdate || !window.dscjUpdate.dataPath) return;
      const cur = await window.dscjUpdate.dataPath();
      if (confirm('\u6570\u636e\u8def\u5f84\uff1a' + cur + '\n\u8981\u66f4\u6539\u6570\u636e\u8def\u5f84\u5417\uff1f\u6539\u540e\u81ea\u52a8\u8fc1\u79fb\u5e76\u91cd\u542f')) {
        const r = await window.dscjUpdate.chooseDataPath();
        if (r && !r.ok && !r.canceled) show('\u66f4\u6539\u5931\u8d25\uff1a' + (r.error || ''));
      }
    });
    const abtn = document.createElement('button');
    abtn.id='dscj-auto-btn'; abtn.type='button';
    abtn.style.cssText='height:30px;padding:0 10px;border-radius:8px;border:1px solid rgba(212,175,55,.75);background:rgba(11,11,13,.88);color:#e8c766;font-size:13px;font-weight:700;cursor:pointer;';
    const paintAuto=(on)=>{ abtn.textContent='\u81ea\u52a8\u5347\u7ea7'+(on?'\u5f00':'\u5173'); };
    paintAuto(true);
    if(window.dscjUpdate && window.dscjUpdate.getAuto) window.dscjUpdate.getAuto().then(paintAuto).catch(()=>{});
    abtn.addEventListener('click', async(e)=>{ e.preventDefault(); e.stopPropagation();
      if(!window.dscjUpdate || !window.dscjUpdate.setAuto) return;
      const cur = await window.dscjUpdate.getAuto(); const on = await window.dscjUpdate.setAuto(!cur); paintAuto(on);
      show(on?'\u81ea\u52a8\u5347\u7ea7\u5df2\u5f00':'\u81ea\u52a8\u5347\u7ea7\u5df2\u5173'); });
    wrap.appendChild(v); wrap.appendChild(abtn); wrap.appendChild(dbtn); // 升级按钮已去掉, 自动升级照常
    document.body.appendChild(wrap); document.body.appendChild(toast);
  })();`;
  win.webContents.executeJavaScript(js).catch(() => {});
}


// ---- 安装后自检: 内存/磁盘/网络/打印机, 低配流畅模式, 检测报告 ----
const os = require('os');
async function runSelfCheck() {
  const report = { time: new Date().toISOString(), version: currentVersion(), items: [] };
  const totalMem = os.totalmem(), freeMem = os.freemem();
  const memGB = totalMem / 1073741824;
  report.items.push({ name: '系统内存', value: memGB.toFixed(1) + 'GB (空闲' + (freeMem/1073741824).toFixed(1) + 'GB)', ok: memGB >= 3.5 });
  let diskFreeGB = null, dataDir = '';
  try { dataDir = app.getPath('userData'); const fb = diskFreeBytes(dataDir);
    diskFreeGB = fb == null ? null : fb / 1073741824; } catch (e) {}
  report.dataDir = dataDir;
  report.items.push({ name: '数据磁盘',
    value: diskFreeGB == null ? dataDir + ' 空闲空间无法检测（请人工确认磁盘剩余）'
      : dataDir + ' 空闲' + diskFreeGB.toFixed(1) + 'GB',
    ok: diskFreeGB != null && diskFreeGB >= 2 });
  let netOk = false, netMs = -1;
  try { const t0 = Date.now(); const r = await fetch(UPDATE_URL + 'releases.win.json', { cache: 'no-store' }); netMs = Date.now() - t0; netOk = r.ok; } catch (e) {}
  report.items.push({ name: '网络', value: netOk ? ('正常 ' + netMs + 'ms') : '无网络/更新源不可达', ok: netOk });
  let printers = [];
  try { const wins = BrowserWindow.getAllWindows(); if (wins.length) printers = await wins[0].webContents.getPrintersAsync(); } catch (e) {}
  report.items.push({ name: '打印机', value: printers.length ? printers.map(x => x.name).join('、') : '未检测到打印机', ok: printers.length > 0 });
  report.items.push({ name: '局域网防火墙', value: DSCJ_FIREWALL.msg,
    ok: DSCJ_FIREWALL.checked ? DSCJ_FIREWALL.ok : false });
  report.lowSpec = memGB < 6 || diskFreeGB == null || diskFreeGB < 10 || (os.cpus() || []).length <= 2;
  report.smoothMode = report.lowSpec;
  report.ok = report.items.every(i => i.ok);
  try { fs.writeFileSync(path.join(app.getPath('userData'), '检测报告.json'), JSON.stringify(report, null, 2), 'utf8'); } catch (e) {}
  return report;
}
function injectSelfCheck(win, report) {
  const smooth = report.smoothMode ? 'true' : 'false';
  const lines = report.items.map(i => (i.ok ? '✓ ' : '✗ ') + i.name + '：' + i.value).join('\\n');
  const js = `(() => {
    ${'/* smooth mode */'}
    if (${smooth}) { const st = document.createElement('style'); st.id='dscj-smooth'; st.textContent='*{animation:none!important;transition:none!important;backdrop-filter:none!important;}'; document.head.appendChild(st); }
    if (document.getElementById('dscj-check-btn')) return;
    const btn = document.createElement('button');
    btn.id='dscj-check-btn'; btn.type='button'; btn.textContent='\\u68c0\\u6d4b';
    btn.title='\\u7cfb\\u7edf\\u68c0\\u6d4b\\u62a5\\u544a';
    btn.style.cssText='height:30px;padding:0 12px;border-radius:8px;border:1px solid rgba(212,175,55,.75);background:rgba(11,11,13,.88);color:#e8c766;font-size:13px;font-weight:700;cursor:pointer;';
    btn.addEventListener('click', async (e) => { e.preventDefault(); e.stopPropagation();
      if (window.dscjUpdate && window.dscjUpdate.selfCheck) { const r = await window.dscjUpdate.selfCheck();
        alert('\\u68c0\\u6d4b\\u62a5\\u544a v' + r.version + '\\n' + r.items.map(i => (i.ok?'\\u2713 ':'\\u2717 ') + i.name + '\\uff1a' + i.value).join('\\n') + '\\n' + (r.smoothMode ? '\\u5df2\\u5f00\\u542f\\u6d41\\u7545\\u6a21\\u5f0f' : '\\u914d\\u7f6e\\u826f\\u597d')); }
    });
    const wrap = document.getElementById('dscj-update-wrap'); if (wrap) wrap.insertBefore(btn, wrap.children[1] || null);
  })();`;
  win.webContents.executeJavaScript(js).catch(() => {});
  // 首次运行弹窗报告
  try {
    const flag = path.join(app.getPath('userData'), '.selfcheck-done');
    if (!fs.existsSync(flag)) {
      fs.writeFileSync(flag, report.time, 'utf8');
      dialog.showMessageBox(win, { type: report.ok ? 'info' : 'warning', title: '点食成金检测报告',
        message: '安装检测' + (report.ok ? '通过' : '完成（有项目需注意）'),
        detail: lines + '\n' + (report.smoothMode ? '已自动开启流畅模式' : '配置良好') });
    }
  } catch (e) {}
}

// 全屏意愿: 默认全屏; 只有用户主动 F11/Esc/页面切换才改, 最小化不算退出全屏
// Windows 下全屏窗最小化再从任务栏恢复会掉出全屏, 恢复/显示时按意愿补回
function setWantFullScreen(win, on) {
  if (!win || win.isDestroyed()) return;
  win.__dscjWantFullScreen = !!on;
  if (win.isFullScreen() !== !!on) win.setFullScreen(!!on);
}
function reapplyFullScreen(win) {
  if (!win || win.isDestroyed() || win.__dscjWantFullScreen !== true) return;
  // 恢复动画期间立刻 setFullScreen 可能被系统吞掉, 延迟重试几次
  [0, 80, 250, 600].forEach((ms) => setTimeout(() => {
    try {
      if (!win.isDestroyed() && !win.isMinimized() && win.isVisible()
        && win.__dscjWantFullScreen === true && !win.isFullScreen()) {
        win.setFullScreen(true);
      }
    } catch (e) {}
  }, ms));
}

/* DB003 数据库阻断横幅: 主进程注入, 渲染层退回 localStorage 也能看见
   已禁止营业, 不让商家在另一份数据里继续记账。 */
function injectDbBlockBanner(win) {
  try {
    const db = gotSingleLock ? getDb() : null;
    let migWarn = '';
    try {
      const inf = db && db.info();
      if (inf && inf.migrationWarnings)
        migWarn = '数据库迁移有数值异常需要核对：' +
          String(JSON.stringify(inf.migrationWarnings)).slice(0, 300);
    } catch (e) {}
    if (db && !DSCJ_DB_BLOCKED && !migWarn) return;
    const msg = DSCJ_DB_BLOCKED
      || (db ? migWarn : ('数据库不可用，已禁止营业记账：' + (dscjDbError || '未知错误')));
    const js = '(() => { if (document.getElementById("dscj-db-block")) return;'
      + ' const d = document.createElement("div"); d.id = "dscj-db-block";'
      + ' d.textContent = ' + JSON.stringify('⚠ ' + msg + (DSCJ_DB_BLOCKED || !db
          ? '。先别营业记账，请联系维护或在「数据」里重新选择数据文件夹。'
          : '。请联系维护核对后再继续。')) + ';'
      + ' d.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:2147483647;background:#7a1010;color:#fff;'
      + 'font-size:16px;font-weight:800;line-height:1.5;padding:12px 16px;text-align:center;";'
      + ' document.body.appendChild(d); })()';
    win.webContents.executeJavaScript(js).catch(() => {});
  } catch (e) {}
}
/* S007 CSP: 给 http/https 响应注入内容安全策略(object/base 禁用,
   脚本只许本地+内联——主界面是单文件内联脚本, 无 unsafe-inline 会白屏;
   file:// 文档不走响应头, 此层主要约束远程页/接口响应, 待实机确认)。 */
let _cspInstalled = false;
function installCspHeaders() {
  if (_cspInstalled || !electronSession || !electronSession.defaultSession) return;
  _cspInstalled = true;
  const csp = "default-src 'self' file: data: blob: dscj-img:; "
    + "script-src 'self' 'unsafe-inline' file:; "
    + "style-src 'unsafe-inline' file: data:; "
    + "img-src file: data: blob: https: http: dscj-img:; "
    + "connect-src https: http: ws: wss: file:; "
    + "font-src file: data:; media-src file: data: blob: https: http:; "
    + "frame-src file: data: blob: https: http:; "
    + "object-src 'none'; base-uri 'none'";
  try {
    electronSession.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      if (/^https?:/i.test(details.url || '')) {
        const headers = Object.assign({}, details.responseHeaders);
        headers['Content-Security-Policy'] = [csp];
        return callback({ responseHeaders: headers });
      }
      callback({ responseHeaders: details.responseHeaders });
    });
  } catch (e) { writeCrashLog('csp-install-failed', e); }
}
if (app.whenReady) app.whenReady().then(() => { installCspHeaders(); ensureFirewallRules(); });
/* NET001 防火墙: 局域网端口(KDS/多机17888、打印助手18080、工具助手
   18081、KDS发现UDP17889)自动尝试添加入站规则(仅专用/域网络);
   无管理员权限添加失败时记录结果, 自检报告明示手动放行, 不假装已通。 */
let DSCJ_FIREWALL = { checked: false, ok: false, msg: '未检测' };
function ensureFirewallRules() {
  if (process.platform !== 'win32') {
    DSCJ_FIREWALL = { checked: true, ok: true, msg: '非Windows，无需防火墙规则' };
    return;
  }
  const ruleName = '点食成金局域网';
  execFile('netsh.exe',
    ['advfirewall', 'firewall', 'show', 'rule', 'name=' + ruleName],
    { windowsHide: true, timeout: 15000 }, (e, so) => {
      if (!e && so && so.indexOf(ruleName) >= 0) {
        DSCJ_FIREWALL = { checked: true, ok: true, msg: '防火墙规则已存在（局域网端口已放行）' };
        return;
      }
      const add = (args, done) => execFile('netsh.exe', args,
        { windowsHide: true, timeout: 15000 }, (err) => done(!err));
      add(['advfirewall', 'firewall', 'add', 'rule', 'name=' + ruleName,
        'dir=in', 'action=allow', 'protocol=TCP',
        'localport=17888,18080,18081', 'profile=private,domain',
        'program=' + process.execPath], (okTcp) => {
        add(['advfirewall', 'firewall', 'add', 'rule', 'name=' + ruleName + 'UDP',
          'dir=in', 'action=allow', 'protocol=UDP', 'localport=17889',
          'profile=private,domain', 'program=' + process.execPath], (okUdp) => {
          DSCJ_FIREWALL = { checked: true, ok: okTcp && okUdp,
            msg: okTcp && okUdp
              ? '已自动添加防火墙规则，局域网端口17888/18080/18081/17889已放行'
              : '防火墙规则自动添加失败（多半是没管理员权限）：副机/KDS/手机连不上时，请右键以管理员身份运行一次点食成金，或在Windows防火墙里手动放行端口17888、18080、18081、17889' };
          if (!DSCJ_FIREWALL.ok) writeCrashLog('firewall-rule-failed', new Error(DSCJ_FIREWALL.msg));
        });
      });
    });
}
function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: '#0b0b0d',
    icon: path.join(__dirname, 'icon.ico'),
    title: '点食成金收银点餐系统 电脑版程序',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      /* S006 生产包关闭 DevTools(开发包保留方便调试), 沙箱渲染进程 */
      devTools: !app.isPackaged,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
      backgroundThrottling: false,
      v8CacheOptions: 'code',
      preload: path.join(__dirname, 'preload.js')
    }
  });
  Menu.setApplicationMenu(null);
  /* S006 导航守卫: 主窗口只许停在本地 index.html, 外链走系统浏览器,
     新窗口一律拒绝(防页面被注入后跳走/开钓鱼窗)。 */
  /* T735 异常策略: 渲染进程崩溃记日志+自动 reload 恢复(已结账数据在
     数据库/IndexedDB, reload 不丢; 只记日志=白屏等死)。5分钟内最多
     自动恢复3次防崩溃-重载死循环, 超限弹框让商家选重新打开/退出。
     clean-exit 是正常退出不误 reload。 */
  const _renderGoneAt = [];
  win.webContents.on('render-process-gone', async (event, details) => {
    writeCrashLog('render-process-gone', new Error(JSON.stringify(details || {})));
    const reason = details && details.reason;
    if (reason === 'clean-exit' || win.isDestroyed()) return;
    const now = Date.now();
    while (_renderGoneAt.length && now - _renderGoneAt[0] > 5 * 60 * 1000) _renderGoneAt.shift();
    _renderGoneAt.push(now);
    /* V09 S06 fix2: 每次渲染崩溃取消健康计时并计数; 达阈值
       监控器立即调用 rbBootCheck 自动回退判定, 不只计数弹框
       等手动。判定已回退/阻止(blocked)不再 reload/弹框。 */
    let crashRes = { count: 0, checked: false, blocked: false };
    try { crashRes = await rbMonitor().noteRenderCrash(); }
    catch (e) { fatalCrashExit('render-process-gone-loop', e); return; }
    if (crashRes.blocked || win.isDestroyed()) return;
    if (_renderGoneAt.length <= 3 && !crashRes.checked) {
      setTimeout(() => { try { if (!win.isDestroyed()) win.webContents.reload(); } catch (e) {} },
        800 * _renderGoneAt.length);
      return;
    }
    try {
      /* 手动回退按钮先检查锚点: 无有效上一锚点/备份不显示
         「回退上一版」, 明确无可回退版本。 */
      const target = rbRollbackTarget();
      const buttons = target.ok
        ? ['重新打开', '回退上一版', '退出软件']
        : ['重新打开', '退出软件'];
      const r = dialog.showMessageBoxSync(win, {
        type: 'error', title: '软件异常',
        message: '页面反复崩溃，已停止自动恢复。已结账数据保存在本机数据库，请重新打开；仍崩溃请联系售后并提供崩溃日志。' +
          (target.ok ? '' : '当前没有可回退的上一版本。'),
        buttons, defaultId: 0, cancelId: buttons.length - 1
      });
      if (r === 0) {
        /* 选重新打开也先走自动回退判定, 不绕过回退直接 reload */
        const chk = await rbMonitor().checkBeforeReopen();
        if (chk.blocked || win.isDestroyed()) return;
        _renderGoneAt.length = 0;
        if (!win.isDestroyed()) win.webContents.reload();
      }
      else if (target.ok && r === 1) {
        if (!rbRollbackTarget().ok) {
          try { dialog.showMessageBoxSync(win, { type: 'warning', title: '软件回退',
            message: '当前没有可回退的上一版本，已保持当前版。' }); } catch (e) {}
          if (!win.isDestroyed()) win.webContents.reload();
          return;
        }
        rbBootCheck(true).then(blocked => {
          if (!blocked) { allowQuit = true; app.quit(); }
        }).catch(() => { allowQuit = true; app.exit(1); });
      }
      else { allowQuit = true; app.quit(); }
    } catch (e) { fatalCrashExit('render-process-gone-loop', e); }
  });
  /* T735 同类: 窗口无响应记日志+弹框(继续等待/重新打开页面), 同一
      episode 只弹一次, responsive 后复位。 */
  let _unresponsiveShown = false;
  win.on('unresponsive', () => {
    writeCrashLog('window-unresponsive', new Error('主窗口无响应'));
    if (_unresponsiveShown || win.isDestroyed()) return;
    _unresponsiveShown = true;
    try {
      const r = dialog.showMessageBoxSync(win, {
        type: 'warning', title: '软件无响应',
        message: '软件暂时没反应，可能是正在处理大批数据。先继续等待；长时间不动再重新打开页面（未保存的输入可能丢失，已结账数据在数据库里）。',
        buttons: ['继续等待', '重新打开页面'], defaultId: 0, cancelId: 0
      });
      if (r === 1 && !win.isDestroyed()) win.webContents.reload();
    } catch (e) {} finally { _unresponsiveShown = false; }
  });
  win.on('responsive', () => { _unresponsiveShown = false; });
  win.webContents.on('will-navigate', (event, url) => {
    if (!/^file:/i.test(String(url || ''))) {
      event.preventDefault();
      if (/^https?:\/\//i.test(String(url || ''))) shell.openExternal(url).catch(() => {});
    }
  });
  if (win.webContents.setWindowOpenHandler) {
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:\/\//i.test(String(url || ''))) shell.openExternal(url).catch(() => {});
      return { action: 'deny' };
    });
  }
  win.__dscjWantFullScreen = true;
  win.setFullScreen(true);
  // 最小化回来恢复全屏 (任务栏点回/Alt+Tab/二次启动唤醒都走 restore/show)
  win.on('restore', () => reapplyFullScreen(win));
  win.on('show', () => reapplyFullScreen(win));
  win.on('focus', () => { if (!win.isMinimized()) reapplyFullScreen(win); });
  win.webContents.on('did-finish-load', () => { try { let _gn=0; const _gchk=()=>{ win.webContents.executeJavaScript('!!window.__dscjMainRan').then(ok=>{ if(ok) rbMarkGood(); else if(++_gn<10&&!win.isDestroyed()) setTimeout(_gchk,1000); }).catch(()=>{}); }; setTimeout(_gchk,600); } catch(e){} try { const _h = initHotState(); if (_h && hot && !_h.good) { let _n = 0;
    const _chk = () => { win.webContents.executeJavaScript('!!window.__dscjMainRan').then(ok => {
      if (ok) { hot.markHotGood(hotRoot(), _h.version); _h.good = true; }
      else if (++_n < 10 && !win.isDestroyed()) setTimeout(_chk, 1000); }).catch(() => {}); };
    setTimeout(_chk, 500); } } catch(e){} injectUpdateButton(win); injectDbBlockBanner(win); setTimeout(async () => {
    // 打开软件只查新版并提示, 不自动下载/升级; 之后每30分钟查一次, 有新版才提示
    runSelfCheck().then(r => injectSelfCheck(win, r)).catch(() => {});
    if (!(await continueChainUpgrade(win))) await autoUpdateCycle(win);
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = setInterval(() => { autoUpdateCycle(win); }, 30*60*1000); }, 3000); });
  win.webContents.on('dom-ready', () => { injectUpdateButton(win); });
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    /* S006 生产包拦 DevTools 快捷键(F12/Ctrl+Shift+I/J/C) */
    if (app.isPackaged && (input.key === 'F12' ||
        ((input.control || input.meta) && input.shift &&
         ['I', 'J', 'C'].includes(String(input.key || '').toUpperCase())))) {
      event.preventDefault();
      return;
    }
    if (input.key === 'F11') {
      setWantFullScreen(win, !win.isFullScreen());
      event.preventDefault();
    } else if (input.key === 'Escape' && win.isFullScreen()) {
      setWantFullScreen(win, false);
      event.preventDefault();
    }
  });
  // 窗口关闭(Alt+F4/任务栏关闭)走软件内黑金确认窗,不用原生白窗
  win.on('close', (event) => {
    if (allowQuit) return;
    event.preventDefault();
    requestQuitConfirm(win);
  });
  const _hs = initHotState();
  win.loadFile(_hs ? _hs.indexPath : path.join(__dirname, 'index.html'));
  return win;
}

ipcMain.on('dscj-window-minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  // 记下最小化前是否全屏, 回来时照原样恢复 (主动退过全屏的不强拉回)
  win.__dscjWantFullScreen = win.isFullScreen();
  win.minimize();
});
// 退出确认:通知渲染层弹软件内黑金确认窗;渲染层未就绪时直接退出兜底,不能关不掉
async function doQuit(win, force) {
  if (!force && win && !win.isDestroyed()) {
    let saved = true;
    try {
      saved = await Promise.race([
        win.webContents.executeJavaScript(
          /* 审计189: 退出等 IndexedDB flush 真完成(executeJavaScript 等 Promise) */
          "(async () => { try { return typeof flushSaveDone === 'function' ? await flushSaveDone() : (typeof flushSave === 'function' ? flushSave() : true); } catch(e){ return false; } })()"),
        new Promise((resolve) => setTimeout(() => resolve('timeout'), 5000))
      ]);
    } catch (e) { saved = false; }
    if (saved === false) {
      // 保存失败阻止退出: 弹软件内说明窗(重试/导出/仍要退出), 不无声丢数据
      allowQuit = false;
      try {
        await win.webContents.executeJavaScript(
          "(() => { if (typeof window.__dscjShowSaveFailQuit === 'function') window.__dscjShowSaveFailQuit(); })()");
      } catch (e) {}
      return false;
    }
    if (saved === 'timeout') {
      const r = dialog.showMessageBoxSync(win, {
        type: 'warning', title: '保存未确认',
        message: '数据保存还没确认完成，现在退出可能丢最新营业数据。',
        buttons: ['取消退出', '仍要退出'], defaultId: 0, cancelId: 0
      });
      if (r !== 1) { allowQuit = false; return false; }
    }
  }
  allowQuit = true;
  app.quit();
  return true;
}
async function requestQuitConfirm(win) {
  if (!win || win.isDestroyed()) { allowQuit = true; app.quit(); return; }
  try {
    const ready = await Promise.race([
      win.webContents.executeJavaScript(
        "typeof window.__dscjShowQuitConfirm === 'function'"),
      new Promise((resolve) => setTimeout(() => resolve(false), 1500))
    ]);
    if (ready) { win.webContents.send('dscj-quit-request'); return; }
  } catch (e) {}
  doQuit(win);
}
ipcMain.on('dscj-window-quit', (event) => {
  requestQuitConfirm(BrowserWindow.fromWebContents(event.sender));
});
ipcMain.on('dscj-quit-confirmed', (event) => {
  doQuit(BrowserWindow.fromWebContents(event.sender));
});
ipcMain.on('dscj-quit-force', (event) => {
  doQuit(BrowserWindow.fromWebContents(event.sender), true);
});
ipcMain.on('dscj-window-toggle-fullscreen', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) setWantFullScreen(win, !win.isFullScreen());
});
ipcMain.on('dscj-window-fullscreen', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) setWantFullScreen(win, true);
});
// 页面「立即升级」走 hostBridge({type:'upgrade'}) -> electronAPI.upgrade -> 这里:
// 先回 __upgradeAck (页面12秒超时内), 再检查/下载/保存/重启, 进度经 notifyUpgradeStatus 回调页面
ipcMain.on('dscj-upgrade-bridge', async (event, msg) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  callPageUpgrade(win, '__upgradeAck', []);
  try {
    const r = await applyUpdate(win);
    if (r && r.ok) {
      callPageUpgrade(win, '__upgradeProgress', [100, '下载完成，正在重启升级…']);
      callPageUpgrade(win, '__upgradeDone', []);
    } else if (r && r.latest) {
      callPageUpgrade(win, '__upgradeError', [r.message || '已是最新版']);
    } else if (r && !r.ok) {
      callPageUpgrade(win, '__upgradeError', [r.message || r.error || '升级失败，请重试']);
    }
  } catch (e) {
    callPageUpgrade(win, '__upgradeError', [String(e && e.message || e)]);
  }
});

if (gotSingleLock) {
  app.whenReady().then(async () => {
    if (await rbBootCheck()) return; // V09 U04/S06
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('dscj-update-check', async () => checkForUpdate());
ipcMain.handle('dscj-update-apply', async (event) => applyUpdate(BrowserWindow.fromWebContents(event.sender)));
ipcMain.handle('dscj-update-auto-get', async () => autoEnabled());
ipcMain.handle('dscj-update-auto-set', async (event, on) => { const v=setAutoEnabled(on);
  if (v) autoUpdateCycle(BrowserWindow.fromWebContents(event.sender)); return v; });

ipcMain.handle('dscj-data-path', async () => app.getPath('userData'));
ipcMain.handle('dscj-data-path-choose', async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const r = await dialog.showOpenDialog(win, { title: '选择数据文件夹', properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths.length) return { ok: false, canceled: true };
  const srcDir = app.getPath('userData');
  const target = path.join(r.filePaths[0], '点石成金数据');
  // 93: 目标与源相同/目标在源内/源在目标内一律拦截, 防递归复制把数据复制进自己
  if (dirContains(srcDir, target) || dirContains(target, srcDir))
    return { ok: false, error: '目标文件夹不能是当前数据目录或它的子目录，请选其他位置' };
  /* T624/T625 迁移预检(关库前): 目标已有不同数据不覆盖、空间不够不开始、断链先明示 */
  const plan = planMigration(srcDir, target);
  if (plan.conflicts.length)
    return { ok: false, dataDir: srcDir, conflicts: plan.conflicts,
      error: '目标文件夹已有 ' + plan.conflicts.length + ' 个不同内容的文件，已取消迁移、没有覆盖任何文件。请选一个空文件夹。示例：' +
        plan.conflicts.slice(0, 3).map(c => c.path).join('；') };
  if (plan.failed.length)
    return { ok: false, dataDir: srcDir, failed: plan.failed,
      error: '迁移预检发现 ' + plan.failed.length + ' 个文件无法迁移，已取消。示例：' +
        plan.failed.slice(0, 3).map(f => f.path + '（' + f.error + '）').join('；') };
  if (!plan.spaceOk) {
    return { ok: false, dataDir: srcDir,
      error: plan.freeBytes == null
        ? '无法检测目标磁盘剩余空间，已取消迁移，数据还在原目录。请确认目标盘可读后重试'
        : '目标剩余空间不足：迁移需要约' + Math.ceil(plan.neededBytes / 1048576) +
          'MB，剩余约' + Math.floor(plan.freeBytes / 1048576) + 'MB，已取消迁移，数据还在原目录' };
  }
  let dbClosed = false;
  try {
    if (dscjDb) {
      const bk = await dscjDb.backupNow(true);
      if (!bk || !bk.ok) return { ok: false,
        error: '迁移前备份失败，已取消迁移：' + String((bk && bk.error) || 'unknown') };
      dscjDb.close(); dscjDb = null; dbClosed = true;
    }
    fs.mkdirSync(target, { recursive: true });
    const stats = copyDirSync(srcDir, target);
    if (stats.failed.length) { // 92: 有文件没复制/校验不过, 不切换不重启, 重开原库继续用
      dscjDbTried = false; getDb();
      return { ok: false, dataDir: srcDir, stats,
        error: '迁移复制有 ' + stats.failed.length + ' 个文件失败，已取消切换并清理半套副本，数据还在原目录。失败示例：' +
          stats.failed.slice(0, 3).map(f => f.path + '（' + f.error + '）').join('；') };
    }
    const pf = dataPathPointerFile();
    fs.mkdirSync(path.dirname(pf), { recursive: true });
    fs.writeFileSync(pf, JSON.stringify({ dataDir: target }), 'utf8');
    setTimeout(() => { app.relaunch(); app.quit(); }, 300);
    return { ok: true, dataDir: target, stats };
  } catch (e) {
    if (dbClosed) { dscjDbTried = false; try { getDb(); } catch (_) {} }
    return { ok: false, error: '迁移失败，已取消切换：' + String(e && e.message || e) };
  }
});

ipcMain.handle('dscj-self-check', async () => runSelfCheck());

// 数据库桥: load/save 同步(页面启动即读、结账立即落盘, 保持原 localStorage 语义)
// 89-90附带: 主进程数据库 key 白名单, 渲染层/副机传任意 key 一律拒绝,
// 只认正式库与测试库两个 store_key, 防串库读写/删会员/归档。
const DB_KEY_ALLOW = { pcpos_v1: 1, pcpos_test_v1: 1 };
function dbKeyOk(key) {
  const k = String(key == null || key === '' ? 'pcpos_v1' : key);
  return DB_KEY_ALLOW[k] ? k : null;
}
const DB_KEY_ERR = { ok: false, error: 'db_key_not_allowed' };
/* T639 字段级权限: 非管理员(未登录/服务员等预览角色)经 IPC save 写库时,
   敏感顶层字段一律以库里现值为准(改了也不落), 白名单外自造字段直接丢弃,
   其余营业字段照常保存不打断结账。管理员(已验真)全量放行。
   例外: 全新库首次落 storeAccounts(种子/首设密码)与已有账号空 passHash
   时的首设密码, 否则商家永远登不进来; 已有密码的账号低权限改不了哈希。 */
const DB_SAVE_SENSITIVE = { sec: 1, staffRoles: 1, dangerAuth: 1, bossAI: 1,
  reservePay: 1, payCfg: 1, groups: 1, account: 1, admin: 1, subAdmins: 1,
  smsAccount: 1, wechat: 1, mini2: 1, miniapp: 1, backupMail: 1, expiryCfg: 1,
  licClock: 1, formalBiz: 1, formalBizAt: 1, afterFullReset: 1,
  currentUser: 1, loginUser: 1, currentStoreId: 1 };
const DB_SAVE_EXTRA_ALLOW = { _rev: 1, _writer: 1, _updatedAt: 1, _bigData: 1,
  _schemaVersion: 1, payReconLast: 1, billsArchive: 1, _importedBackupFps: 1 };
/* S001/S003/S006 脱敏哨兵: 非管理员 load 时密钥/密码哈希换成哨兵值下发,
   save 时主进程按库里现值还原, 哨兵绝不落库、也不把真密钥冲掉。 */
const DSCJ_SECRET_SENTINEL = '__DSCJ_SECRET_SAVED__';
const DSCJ_SECRET_KEYS = { passHash: 1, pass: 1, pinHash: 1, kdsPin: 1,
  secret: 1, appSecret: 1, miniSecret: 1, mpSecret: 1, mpToken: 1,
  apiKey: 1, api_key: 1, accessKeySecret: 1, privateKey: 1, mchKey: 1,
  unlockCode: 1, managerCode: 1, credential: 1, password: 1, token: 1 };
function isSecretKey(k) {
  return !!DSCJ_SECRET_KEYS[k] || /Secret$/.test(k) || /secret$/i.test(k);
}
function scrubSecrets(node, depth, mode, keepAuth) {
  // mode='sentinel' 非空密钥换哨兵; mode='delete' 直接删键(big行)
  if (!node || typeof node !== 'object' || depth > 14) return;
  if (Array.isArray(node)) { node.forEach(x => scrubSecrets(x, depth + 1, mode, keepAuth)); return; }
  for (const k of Object.keys(node)) {
    if (keepAuth && (k === 'passHash' || k === 'pass' || k === 'pinHash')) continue;
    if (isSecretKey(k)) {
      if (mode === 'delete') delete node[k];
      else if (typeof node[k] === 'string' && node[k]) node[k] = DSCJ_SECRET_SENTINEL;
      else if (node[k] && typeof node[k] === 'object') node[k] = DSCJ_SECRET_SENTINEL;
    } else scrubSecrets(node[k], depth + 1, mode, keepAuth);
  }
}
/* db-load 脱敏: 支付/平台/AI 密钥对所有角色(含已验真管理员)只给哨兵,
   明文永不进渲染层——签名走主进程 dscjPay, 设置页只显示「已保存」,
   保存时哨兵按库现值还原, 管理员填新密钥照常覆盖。
   登录哈希(passHash/pass/pinHash)首载与管理员保留: 登录/改密/导入校验
   目前在渲染层比对, 全脱敏会登不进来; 已登录非管理员连哈希一起脱敏。
   哈希全脱敏待校验全走主进程后再做(残余风险见审计报告)。 */
function redactStatePayload(payload) {
  let obj = null;
  try { obj = JSON.parse(payload); } catch (e) { return payload; }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return payload;
  scrubSecrets(obj, 0, 'sentinel', ipcIsAdmin()); // 密钥+登录哈希全哨兵, 仅已验真管理员保留; 登录走主进程验真
  if (obj.bossAI && typeof obj.bossAI === 'object' && obj.bossAI.key)
    obj.bossAI.key = DSCJ_SECRET_SENTINEL;
  return JSON.stringify(obj);
}
function redactBigRows(rows) {
  if (!Array.isArray(rows)) return rows; // big 行密钥键对所有角色删键, 管理员也不下发
  rows.forEach(r => scrubSecrets(r, 0, 'delete'));
  return rows;
}
/* save 时哨兵还原: 入包哨兵一律换回库里现值(数组按 id 对齐防重排串位),
   库里没有则清空, 哨兵本身绝不落库。管理员/非管理员都走。 */
function restoreSentinels(node, cur, depth) {
  if (!node || typeof node !== 'object' || depth > 14) return;
  if (Array.isArray(node)) {
    const curArr = Array.isArray(cur) ? cur : [];
    const byId = {};
    curArr.forEach(x => { if (x && typeof x === 'object' && x.id != null) byId[String(x.id)] = x; });
    node.forEach((x, i) => {
      const c = (x && typeof x === 'object' && x.id != null && byId[String(x.id)]) || curArr[i];
      restoreSentinels(x, c, depth + 1);
    });
    return;
  }
  const curObj = cur && typeof cur === 'object' && !Array.isArray(cur) ? cur : {};
  for (const k of Object.keys(node)) {
    if (node[k] === DSCJ_SECRET_SENTINEL) node[k] = curObj[k] !== undefined ? curObj[k] : '';
    else restoreSentinels(node[k], curObj[k], depth + 1);
  }
}
// DSCJ_GUARD_START
function dbSaveGuard(db, key, payload) {
  /* 管理员且无哨兵: 原样放行不解析大包; 有哨兵必须先还原再落库 */
  if (ipcIsAdmin() && payload.indexOf(DSCJ_SECRET_SENTINEL) < 0)
    return { payload, stripped: [] };
  let obj = null;
  try { obj = JSON.parse(payload); } catch (e) { return { payload, stripped: [] }; }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { payload, stripped: [] };
  let cur = {};
  try { const l = db.load(key); if (l && l.payload) cur = JSON.parse(l.payload) || {}; } catch (e) {}
  restoreSentinels(obj, cur, 0);
  if (ipcIsAdmin()) return { payload: JSON.stringify(obj), stripped: [] };
  const allow = Object.assign({}, db.MM_ALLOW || {}, db.MM_EXCLUDE || {}, DB_SAVE_EXTRA_ALLOW);
  const stripped = [];
  for (const f of Object.keys(obj)) {
    if (!allow[f] && !DB_SAVE_SENSITIVE[f] && f !== 'storeAccounts') {
      delete obj[f]; stripped.push(f); continue;
    }
    if (DB_SAVE_SENSITIVE[f]) {
      if (cur[f] !== undefined) obj[f] = cur[f]; else delete obj[f];
      stripped.push(f);
    }
  }
  /* storeAccounts: 已有账号只许空密码首设, 其余以库里为准 */
  if (Array.isArray(obj.storeAccounts)) {
    const curAccts = Array.isArray(cur.storeAccounts) ? cur.storeAccounts : [];
    const anyPass = curAccts.some(a => a && a.passHash);
    if (curAccts.length && anyPass) {
      obj.storeAccounts = obj.storeAccounts.map(a => {
        const c = curAccts.filter(x => x && a &&
          String(x.merchantId) === String(a.merchantId) && x.account === a.account)[0];
        if (!c) { stripped.push('storeAccounts:new'); return null; }
        if (!c.passHash && a.passHash) { // 首设密码: 只带哈希与标记, 其余字段用库里的
          return Object.assign({}, c, { passHash: a.passHash, passChanged: a.passChanged || 1 });
        }
        if (JSON.stringify(a) !== JSON.stringify(c)) stripped.push('storeAccounts');
        return c;
      }).filter(Boolean);
      // 库里有、来包里没有的账号不许被低权限删掉
      for (const c of curAccts)
        if (!obj.storeAccounts.some(a => String(a.merchantId) === String(c.merchantId) && a.account === c.account))
          obj.storeAccounts.push(c);
    }
  } else if (cur.storeAccounts !== undefined) obj.storeAccounts = cur.storeAccounts;
  /* 嵌套密码哈希保真: employees/comm.people 的 passHash 低权限改不了 */
  const preserveHash = (list, curList) => {
    if (!Array.isArray(list) || !Array.isArray(curList)) return;
    for (const x of list) {
      if (!x || typeof x !== 'object') continue;
      const c = curList.filter(y => y && String(y.id) === String(x.id))[0];
      if (c && c.passHash !== undefined && x.passHash !== c.passHash) {
        x.passHash = c.passHash; stripped.push('passHash');
      }
      if (x.kdsPin !== undefined) delete x.kdsPin;
    }
  };
  preserveHash(obj.employees, cur.employees);
  if (obj.comm && cur.comm) preserveHash(obj.comm.people, cur.comm.people);
  /* S003 人员权限逐字段保护: 低权限不能改员工/通讯录人员的职务、权限、
     部门、停用状态, 不能删人, 新增人员不带权限(全新库首设除外)。 */
  const PERSON_PROTECT = ['role', 'permissions', 'perms', 'job', 'position',
    'title', 'dept', 'isAdmin', 'disabled', 'storeId'];
  const guardPeople = (list, curList, label) => {
    if (!Array.isArray(curList) || !curList.length) return list;
    if (!Array.isArray(list)) { stripped.push(label + ':restore'); return curList; }
    const curById = {};
    curList.forEach(x => { if (x && x.id != null) curById[String(x.id)] = x; });
    const seen = {};
    for (const x of list) {
      if (!x || typeof x !== 'object' || x.id == null) continue;
      seen[String(x.id)] = 1;
      const c = curById[String(x.id)];
      if (c) {
        for (const f of PERSON_PROTECT)
          if (c[f] !== undefined && JSON.stringify(x[f]) !== JSON.stringify(c[f])) {
            x[f] = c[f]; stripped.push(label + '.' + f);
          }
      } else {
        // 低权限新增人员: 剥权限与管理员标记, 职务清空待管理员设置
        if (x.permissions !== undefined) { delete x.permissions; stripped.push(label + '.permissions:new'); }
        if (x.perms !== undefined) { delete x.perms; stripped.push(label + '.perms:new'); }
        if (x.isAdmin) { delete x.isAdmin; stripped.push(label + '.isAdmin:new'); }
        if (x.role) { x.role = ''; stripped.push(label + '.role:new'); }
      }
    }
    for (const c of curList)
      if (c && c.id != null && !seen[String(c.id)]) { list.push(c); stripped.push(label + ':undeleted'); }
    return list;
  };
  obj.employees = guardPeople(obj.employees, cur.employees, 'employees');
  if (obj.comm && cur.comm)
    obj.comm.people = guardPeople(obj.comm.people, cur.comm.people, 'comm.people');
  /* S003 历史数据保护: 昨及以前的账单/支付/会员流水/交班/日结月结记录
     低权限不可改不可删(改了还原、删了补回); 当天新单与当天修改照常营业。
     会员/库存只防删(余额积分库存量结账要改, 照常)。 */
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const tsOf = (r) => {
    if (!r || typeof r !== 'object') return 0;
    for (const f of ['ts', 'time', 'createdAt', 'at', 'date', 'day']) {
      const v = r[f];
      if (v == null || v === '') continue;
      if (typeof v === 'number' && v > 0) return v < 1e12 ? v * 1000 : v;
      const t = Date.parse(String(v));
      if (isFinite(t)) return t;
    }
    return 0;
  };
  const guardHistory = (field) => {
    const curList = cur[field];
    if (!Array.isArray(curList) || !curList.length) return;
    if (!Array.isArray(obj[field])) { obj[field] = curList; stripped.push(field + ':restore'); return; }
    const inById = {};
    obj[field].forEach((x, i) => { if (x && x.id != null) inById[String(x.id)] = i; });
    for (const c of curList) {
      if (!c || c.id == null) continue;
      const t = tsOf(c);
      if (!t || t >= todayStart.getTime()) continue; // 当天记录可改
      const i = inById[String(c.id)];
      if (i === undefined) { obj[field].push(c); stripped.push(field + ':undeleted'); }
      else if (JSON.stringify(obj[field][i]) !== JSON.stringify(c)) {
        obj[field][i] = c; stripped.push(field + ':history-restored');
      }
    }
  };
  ['bills', 'payRecords', 'creditPayments', 'memberLedger', 'handovers',
   'dayCloses', 'monthCloses', 'stockLedger', 'couponLog'].forEach(guardHistory);
  const guardNoDelete = (field) => {
    const curList = cur[field];
    if (!Array.isArray(curList) || !curList.length) return;
    if (!Array.isArray(obj[field])) { obj[field] = curList; stripped.push(field + ':restore'); return; }
    const seen = {};
    obj[field].forEach(x => { if (x && x.id != null) seen[String(x.id)] = 1; });
    for (const c of curList)
      if (c && c.id != null && !seen[String(c.id)]) { obj[field].push(c); stripped.push(field + ':undeleted'); }
  };
  ['members', 'inventory', 'stockItems'].forEach(guardNoDelete);
  return { payload: JSON.stringify(obj), stripped };
}
// DSCJ_GUARD_END
ipcMain.on('dscj-db-load', (event, key) => {
  try {
    const k = dbKeyOk(key);
    if (!k) { event.returnValue = DB_KEY_ERR; return; }
    const db = gotSingleLock ? getDb() : null;
    if (!db) {
      event.returnValue = { ok: false, blocked: true,
        error: DSCJ_DB_BLOCKED || dscjDbError || 'db unavailable' };
      return;
    }
    const r = db.load(k);
    if (r && r.payload) r.payload = redactStatePayload(r.payload); // S001 按角色脱敏
    if (DSCJ_DB_BLOCKED) { r.blocked = true; r.blockReason = DSCJ_DB_BLOCKED; }
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.on('dscj-db-save', (event, key, payload, expectedRev, writer, force) => {
  try {
    const k = dbKeyOk(key);
    if (!k) { event.returnValue = DB_KEY_ERR; return; }
    /* T638 类型校验: payload 必须字符串, expectedRev 必须数字, writer 限长 */
    if (typeof payload !== 'string' || payload.length > 256 * 1024 * 1024 ||
        (expectedRev != null && (typeof expectedRev !== 'number' || !Number.isFinite(expectedRev))) ||
        (writer != null && typeof writer !== 'string')) {
      event.returnValue = { ok: false, error: 'bad_params' }; return;
    }
    const db = gotSingleLock ? getDb() : null;
    if (!db) { event.returnValue = { ok: false, blocked: true,
      error: ipcErr(DSCJ_DB_BLOCKED || dscjDbError || 'db unavailable') }; return; }
    /* S003 force 强制覆盖只许已验真管理员; 低权限 force 降级为普通 CAS 保存。
       DB003 阻断期只许管理员 force 恢复导入, 其余保存一律拒绝。 */
    const effForce = !!force && ipcIsAdmin();
    if (DSCJ_DB_BLOCKED && !effForce) {
      event.returnValue = { ok: false, blocked: true, error: DSCJ_DB_BLOCKED };
      return;
    }
    const g = dbSaveGuard(db, k, payload);
    if (force && !effForce) g.stripped.push('force');
    const r = db.save(k, g.payload, expectedRev, String(writer || '').slice(0, 64), effForce);
    if (r && r.ok && effForce && DSCJ_DB_BLOCKED) DSCJ_DB_BLOCKED = ''; // 管理员恢复导入成功解除阻断
    if (r && g.stripped.length) r.strippedFields = g.stripped;
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: ipcErr(e) }; }
});
ipcMain.on('dscj-db-save-fields', (event, key, fieldJsons, expectedRev, writer) => {
  try {
    const k = dbKeyOk(key);
    if (!k) { event.returnValue = DB_KEY_ERR; return; }
    if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons) ||
        (expectedRev != null && (typeof expectedRev !== 'number' || !Number.isFinite(expectedRev)))) {
      event.returnValue = { ok: false, error: 'bad_params' }; return;
    }
    const db = gotSingleLock ? getDb() : null;
    if (!db || !db.saveFields) { event.returnValue = { ok: false, blocked: true,
      error: ipcErr(DSCJ_DB_BLOCKED || dscjDbError || 'db unavailable') }; return; }
    if (DSCJ_DB_BLOCKED) { event.returnValue = { ok: false, blocked: true, error: DSCJ_DB_BLOCKED }; return; }
    /* 字段级守卫: 非管理员敏感字段丢弃(库里现值不动); 哨兵按单字段还原,
       不整库 parse。storeAccounts 低权限不走增量, 丢弃。 */
    const out = {}, stripped = [];
    for (const f of Object.keys(fieldJsons)) {
      if (typeof fieldJsons[f] !== 'string') { stripped.push(f); continue; }
      if (!ipcIsAdmin() && (DB_SAVE_SENSITIVE[f] || f === 'storeAccounts')) { stripped.push(f); continue; }
      let v = fieldJsons[f];
      if (v.indexOf(DSCJ_SECRET_SENTINEL) >= 0) {
        let cur = null;
        try { const cj = db.getField ? db.getField(k, f) : null; if (cj) cur = JSON.parse(cj); } catch (e) {}
        let obj = null;
        try { obj = JSON.parse(v); } catch (e) { stripped.push(f); continue; }
        if (obj && typeof obj === 'object') restoreSentinels(obj, cur, 0);
        else if (obj === DSCJ_SECRET_SENTINEL) obj = cur;
        v = JSON.stringify(obj);
      }
      out[f] = v;
    }
    if (!Object.keys(out).length) { event.returnValue = { ok: false, error: 'no_fields', strippedFields: stripped }; return; }
    const r = db.saveFields(k, out, expectedRev, String(writer || '').slice(0, 64));
    if (r && stripped.length) r.strippedFields = stripped;
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: ipcErr(e) }; }
});
ipcMain.on('dscj-db-save-rows', (event, key, fieldJsons, rows, expectedRev, writer) => {
  try {
    const k = dbKeyOk(key);
    if (!k) { event.returnValue = DB_KEY_ERR; return; }
    if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons) ||
        !rows || typeof rows !== 'object' || Array.isArray(rows) ||
        (expectedRev != null && (typeof expectedRev !== 'number' || !Number.isFinite(expectedRev)))) {
      event.returnValue = { ok: false, error: 'bad_params' }; return;
    }
    const db = gotSingleLock ? getDb() : null;
    if (!db || !db.saveRows) { event.returnValue = { ok: false, blocked: true,
      error: ipcErr(DSCJ_DB_BLOCKED || dscjDbError || 'db unavailable') }; return; }
    if (DSCJ_DB_BLOCKED) { event.returnValue = { ok: false, blocked: true, error: DSCJ_DB_BLOCKED }; return; }
    /* 与 save-fields 同守卫: 非管理员敏感字段丢弃, 哨兵单字段还原;
       行数据含哨兵(密钥不该进账单/会员行)直接拒绝, 渲染层回退整存。 */
    const out = {}, stripped = [];
    for (const f of Object.keys(fieldJsons)) {
      if (typeof fieldJsons[f] !== 'string') { stripped.push(f); continue; }
      if (!ipcIsAdmin() && (DB_SAVE_SENSITIVE[f] || f === 'storeAccounts')) { stripped.push(f); continue; }
      let v = fieldJsons[f];
      if (v.indexOf(DSCJ_SECRET_SENTINEL) >= 0) {
        let cur = null;
        try { const cj = db.getField ? db.getField(k, f) : null; if (cj) cur = JSON.parse(cj); } catch (e) {}
        let obj = null;
        try { obj = JSON.parse(v); } catch (e) { stripped.push(f); continue; }
        if (obj && typeof obj === 'object') restoreSentinels(obj, cur, 0);
        else if (obj === DSCJ_SECRET_SENTINEL) obj = cur;
        v = JSON.stringify(obj);
      }
      out[f] = v;
    }
    for (const f of Object.keys(rows)) {
      const d = rows[f];
      if (d && Array.isArray(d.upsert) &&
          d.upsert.some(j => typeof j === 'string' && j.indexOf(DSCJ_SECRET_SENTINEL) >= 0)) {
        event.returnValue = { ok: false, error: 'sentinel_in_rows' }; return;
      }
    }
    const r = db.saveRows(k, out, rows, expectedRev, String(writer || '').slice(0, 64));
    if (r && stripped.length) r.strippedFields = stripped;
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: ipcErr(e) }; }
});
ipcMain.handle('dscj-db-info', async () => {
  const db = gotSingleLock ? getDb() : null;
  if (db) { const r = db.info(); if (DSCJ_CONFIG_ERROR) r.configError = DSCJ_CONFIG_ERROR; r.lastExitAbnormal = DSCJ_LAST_EXIT_ABNORMAL;
    /* 组B: info().migrationWarnings/preMigrationBackup 透传界面显示
       (迁移数值异常要让商家/维护看见, 低权限也保留警告文本但脱路径) */
    if (r.migrationWarnings && !ipcIsAdmin())
      r.migrationWarnings = ipcErr(JSON.stringify(r.migrationWarnings)).slice(0, 500);
    if (DSCJ_DB_BLOCKED) { r.blocked = true; r.blockReason = DSCJ_DB_BLOCKED; }
    /* T661/T679: 低权限不给绝对路径/备份清单, 只给计数与图片缺失提示 */
    if (!ipcIsAdmin()) {
      delete r.dbPath; delete r.imgDir; delete r.backupDir; delete r.backups;
      delete r.backupImages; delete r.recoveredFromCorrupt; delete r.recoveredFromBackup;
      delete r.preMigrationBackup;
      if (r.configError) r.configError = ipcErr(r.configError);
    }
    return r; }
  const err = DSCJ_DB_BLOCKED || dscjDbError || 'db unavailable';
  const kind = /readonly|read-only|EACCES|EPERM|permission/i.test(err) ? 'readonly'
    : /ENOSPC|no space|disk.*full|disk I\/O/i.test(err) ? 'diskfull'
    : /locked|busy/i.test(err) ? 'locked' : 'unavailable';
  return { ok: false, blocked: true, error: ipcErr(err), kind, configError: ipcIsAdmin() ? (DSCJ_CONFIG_ERROR || '') : ipcErr(DSCJ_CONFIG_ERROR || '') };
});
ipcMain.handle('dscj-db-backup', async (event, keepDays) => {
  const db = gotSingleLock ? getDb() : null;
  return db ? db.backupNow(true, keepDays) : { ok: false, error: dscjDbError || 'db unavailable' };
});
ipcMain.handle('dscj-db-restore', async (event, name) => {
  const db = gotSingleLock ? getDb() : null;
  if (!db || !db.restoreBackup) return { ok: false, error: dscjDbError || 'db unavailable' };
  return db.restoreBackup(String(name || ''));
});
ipcMain.on('dscj-db-image-data', (event, name) => {
  try {
    const db = gotSingleLock ? getDb() : null;
    event.returnValue = db && db.imageData ? db.imageData(String(name || '')) : null;
  } catch (e) { event.returnValue = null; }
});
ipcMain.handle('dscj-db-open-folder', async () => {
  try {
    const dir = app.getPath('userData');
    fs.mkdirSync(dir, { recursive: true });
    const err = await shell.openPath(dir);
    return err ? { ok: false, error: err } : { ok: true, dir };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.on('dscj-db-big-search', (event, key, q, limit) => {
  try { const k = dbKeyOk(key); if (!k) { event.returnValue = { ok: false, rows: [], error: 'db_key_not_allowed' }; return; }
    const db = gotSingleLock ? getDb() : null;
    const r = db && db.bigSearch ? db.bigSearch(k, q, limit) : { ok: false, rows: [] };
    if (r && r.rows) r.rows = redactBigRows(r.rows); // S001 非管理员行级脱敏
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, rows: [], error: String((e && e.message) || e) }; }
});
ipcMain.on('dscj-db-big-del-member', (event, key, id) => {
  try { const k = dbKeyOk(key); if (!k) { event.returnValue = DB_KEY_ERR; return; }
    const db = gotSingleLock ? getDb() : null;
    event.returnValue = db && db.bigDeleteMember ? db.bigDeleteMember(k, id) : { ok: false };
  } catch (e) { event.returnValue = { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.handle('dscj-db-big-page', async (event, key, kind, opts) => {
  const k = dbKeyOk(key); if (!k) return DB_KEY_ERR;
  /* T638: kind 白名单 + opts 类型校验, 内部错误原文不回渲染层 */
  if (!['bills', 'members', 'ledger'].includes(kind) ||
      (opts != null && (typeof opts !== 'object' || Array.isArray(opts))))
    return { ok: false, error: 'bad_params', rows: [], total: 0 };
  const o = {};
  for (const f of ['limit', 'offset', 'fromTs', 'toTs', 'beforeTs']) {
    if (opts && opts[f] != null) {
      if (typeof opts[f] !== 'number' || !Number.isFinite(opts[f]))
        return { ok: false, error: 'bad_params', rows: [], total: 0 };
      o[f] = opts[f];
    }
  }
  for (const f of ['memberId', 'memberPhone', 'level'])
    if (opts && opts[f] != null) o[f] = String(opts[f]).slice(0, 64);
  if (opts && opts.archive != null) o.archive = !!opts.archive;
  const db = gotSingleLock ? getDb() : null;
  const r = db && db.bigPage ? db.bigPage(k, kind, o) : { ok: false, rows: [], total: 0 };
  if (r && !r.ok && r.error) r.error = ipcErr(r.error);
  if (r && r.rows) r.rows = redactBigRows(r.rows); // S001 非管理员行级脱敏
  return r;
});
ipcMain.handle('dscj-db-big-stats', async (event, key) => {
  const k = dbKeyOk(key); if (!k) return DB_KEY_ERR;
  const db = gotSingleLock ? getDb() : null;
  return db && db.bigStats ? db.bigStats(k) : { ok: false };
});
ipcMain.handle('dscj-db-archive', async (event, key, cutoff) => {
  const k = dbKeyOk(key); if (!k) return DB_KEY_ERR;
  const db = gotSingleLock ? getDb() : null;
  return db && db.archiveOld ? db.archiveOld(k, cutoff) : { ok: false };
});
ipcMain.handle('dscj-db-shard-backup', async (event, key) => {
  const k = dbKeyOk(key); if (!k) return DB_KEY_ERR;
  const db = gotSingleLock ? getDb() : null;
  return db && db.shardBackup ? db.shardBackup(k) : { ok: false };
});
ipcMain.handle('dscj-db-shard-restore', async (event, key) => {
  const k = dbKeyOk(key); if (!k) return DB_KEY_ERR;
  const db = gotSingleLock ? getDb() : null;
  return db && db.shardRestore ? db.shardRestore(k) : { ok: false };
});
ipcMain.handle('dscj-db-retention', async (event, days) => {
  const db = gotSingleLock ? getDb() : null;
  if (!db) return { ok: false, error: dscjDbError || 'db unavailable' };
  const d = Math.max(1, Math.min(365, parseInt(days, 10) || 30));
  return { ok: true, days: d, removed: db.pruneBackups(d) };
});
ipcMain.handle('dscj-db-cleanup-images', async (event, graceDays) => {
  const d = getDb(); if (!d || !d.cleanupOrphanImages) return { ok: false, error: 'db_unavailable' };
  return d.cleanupOrphanImages(Math.max(0, Math.min(365, +graceDays || 0)));
});
/* S001 支付签名主进程化: secret 只在主进程读库使用, 不下发渲染层。
   渲染层改走 dscjPay.sign/verify 后, 非管理员 load 脱敏不再影响收款;
   签名算法与渲染层 paySign 一致(md5: 键排序 k=v&...&key=secret 大写)。 */
function paySecretFromDb() {
  const db = gotSingleLock ? getDb() : null;
  if (!db) return null;
  for (const key of ['pcpos_v1', 'pcpos_test_v1']) {
    try {
      const l = db.load(key);
      if (!l || !l.payload) continue;
      const obj = JSON.parse(l.payload);
      const c = obj && obj.payCfg;
      if (c && c.secret && c.secret !== DSCJ_SECRET_SENTINEL)
        return { secret: String(c.secret), signType: c.signType || 'md5',
          enabled: !!c.enabled, mchId: String(c.mchId || '') };
    } catch (e) {}
  }
  return null;
}
function paySignMain(params, secret) {
  const keys = Object.keys(params || {}).filter(k =>
    k !== 'sign' && params[k] !== '' && params[k] !== undefined && params[k] !== null).sort();
  const str = keys.map(k => k + '=' + params[k]).join('&') + '&key=' + secret;
  return require('crypto').createHash('md5').update(str, 'utf8').digest('hex').toUpperCase();
}
function payParamsOk(params) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) return false;
  const keys = Object.keys(params);
  if (keys.length > 64) return false;
  return keys.every(k => k.length <= 64 &&
    ['string', 'number'].includes(typeof params[k]) && String(params[k]).length <= 2048);
}
ipcMain.handle('dscj-pay-sign', async (event, params) => {
  if (!payParamsOk(params)) return { ok: false, error: 'bad_params' };
  if (DSCJ_DB_BLOCKED) return { ok: false, blocked: true, error: DSCJ_DB_BLOCKED };
  const cfg = paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (cfg.signType !== 'md5') return { ok: false, error: 'sign_type_not_md5' };
  if (!ipcProofOk()) return { ok: false, error: 'ipc_not_allowed' };
  return { ok: true, sign: paySignMain(params, cfg.secret) };
});
ipcMain.handle('dscj-pay-verify', async (event, params) => {
  if (!payParamsOk(params)) return { ok: false, error: 'bad_params' };
  const cfg = paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (!ipcProofOk()) return { ok: false, error: 'ipc_not_allowed' };
  if (cfg.signType !== 'md5' || !params.sign) return { ok: true, verified: false, reason: 'no_sign' };
  const expect = paySignMain(params, cfg.secret);
  const got = String(params.sign).toUpperCase();
  const verified = got.length === expect.length &&
    require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(expect));
  return { ok: true, verified };
});
ipcMain.handle('dscj-pay-config-status', async () => {
  if (!ipcProofOk()) return { ok: false, error: 'ipc_not_allowed' }; // V06-491: 配置状态不向未验真会话披露
  const cfg = paySecretFromDb();
  return { ok: true, configured: !!cfg, enabled: !!(cfg && cfg.enabled),
    signType: cfg ? cfg.signType : '', hasSecret: !!cfg };
});


// ---- 本地工具助手: 9个工具真启动/下载/改IP/点菜宝监听, 白名单见 tools-agent.js ----
const { createToolsAgent } = require('./tools-agent');
const toolsAgent = createToolsAgent({ app, shell, dialog, BrowserWindow,
  getWindow: () => BrowserWindow.getAllWindows()[0] || null,
  onDianbaoOrder: (rec) => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win && !win.isDestroyed()) {
      try { win.webContents.send('dscj-dianbao-order', rec); } catch (e) {}
      const js = '(() => { try { if (typeof window.__dianbaoOrder === "function")'
        + ' window.__dianbaoOrder(' + JSON.stringify(rec) + '); } catch (e) {} })()';
      win.webContents.executeJavaScript(js).catch(() => {});
    }
  } });
ipcMain.handle('dscj-tool', async (event, action, params) => toolsAgent.dispatch(action, params));
ipcMain.handle('dscj-tool-status', async () => toolsAgent.status());
// 旧接口兼容: browser/ime/zip-*/sunlogin/kugou 转新助手
ipcMain.handle('dscj-tool-open', async (event, name, arg) => {
  if (name === 'browser') return toolsAgent.dispatch('launch', { app: 'chrome', arg });
  if (name === 'ime') return toolsAgent.dispatch('ime', { action: 'weasel' });
  if (name === 'zip-extract') return toolsAgent.dispatch('zip', { action: 'extract' });
  if (name === 'zip-list') return toolsAgent.dispatch('zip', { action: 'list' });
  if (name === 'sunlogin' || name === 'kugou' || name === 'wechat' || name === 'chrome')
    return toolsAgent.dispatch('launch', { app: name, arg });
  return { ok: false, msg: '未知工具' };
});
if (gotSingleLock) app.whenReady().then(() => { try { toolsAgent.startHttp(18081); } catch (e) {} });

// ---- 系统信息真实值: CPU型号/内存/各盘容量 (主进程读, 不用浏览器估算) ----
ipcMain.handle('dscj-sysinfo', async () => {
  const osm = require('os');
  const cpus = osm.cpus() || [];
  const drives = [];
  for (let i = 67; i <= 90; i++) {
    const d = String.fromCharCode(i) + ':\\';
    try {
      if (!fs.existsSync(d)) continue;
      const fb = diskFreeBytes(d), tb = diskTotalBytes(d); // W015 兼容
      drives.push({ drive: d,
        totalGB: tb == null ? null : +(tb / 1073741824).toFixed(1),
        freeGB: fb == null ? null : +(fb / 1073741824).toFixed(1) });
    } catch (e) {}
  }
  return {
    cpuModel: cpus[0] ? cpus[0].model.trim() : '',
    cpuThreads: cpus.length,
    cpuMHz: cpus[0] ? cpus[0].speed : 0,
    memTotalGB: +(osm.totalmem() / 1073741824).toFixed(1),
    memFreeGB: +(osm.freemem() / 1073741824).toFixed(1),
    osRelease: osm.type() + ' ' + osm.release(),
    arch: osm.arch(), hostname: osm.hostname(),
    uptimeH: +(osm.uptime() / 3600).toFixed(1),
    drives
  };
});


// ---- 机器指纹（云授权绑定）：硬件标识只在本机哈希，原始序列号不出主进程 ----
// Windows: 注册表 MachineGuid + 主板序列号 + BIOS序列号；取不到的项跳过，
// 占位序列号（To be filled/OEM等）过滤；硬件项不足2个时补本机安装ID（弱指纹，如实标注）。
let _machineFpCache=null;
function _fpClean(v){v=String(v||'').trim();
 if(!v||v.length<4)return '';
 if(/to be filled|default string|oem|none|null|unknown|0123456789|system serial/i.test(v))return '';
 return v}
async function machineFingerprint(){
 if(_machineFpCache)return _machineFpCache;
 const crypto=require('crypto'),osm=require('os');
 const parts=[];let source='hardware';
 if(process.platform==='win32'){
  /* 经典版真Win7只有PS2.0无Get-CimInstance, Get-WmiObject兜底, 指纹不因系统旧而变 */
  const ps=[
   "try{(Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Cryptography').MachineGuid}catch{''}",
   "try{if(Get-Command Get-CimInstance -ErrorAction SilentlyContinue){(Get-CimInstance Win32_BaseBoard).SerialNumber}else{(Get-WmiObject Win32_BaseBoard).SerialNumber}}catch{''}",
   "try{if(Get-Command Get-CimInstance -ErrorAction SilentlyContinue){(Get-CimInstance Win32_BIOS).SerialNumber}else{(Get-WmiObject Win32_BIOS).SerialNumber}}catch{''}",
   "try{if(Get-Command Get-CimInstance -ErrorAction SilentlyContinue){(Get-CimInstance Win32_ComputerSystemProduct).UUID}else{(Get-WmiObject Win32_ComputerSystemProduct).UUID}}catch{''}"
  ].map(c=>'"'+c.replace(/"/g,'`"')+'"').join(';');
  const out=await new Promise(res=>execFile('powershell.exe',
   ['-NoProfile','-ExecutionPolicy','Bypass','-Command',ps],
   {windowsHide:true,timeout:20000},(e,so)=>res(so||'')));
  String(out).split(/\r?\n/).forEach(line=>{const v=_fpClean(line);if(v)parts.push(v)});
 }
 if(parts.length<2){
  source='install';
  try{
   const f=path.join(app.getPath('userData'),'machine-id.txt');
   let mid='';try{mid=fs.readFileSync(f,'utf8').trim()}catch(e){}
   if(!mid){mid=crypto.randomUUID();fs.writeFileSync(f,mid)}
   parts.push(mid);
  }catch(e){parts.push(osm.hostname()+'|'+osm.platform()+'|'+osm.arch())}
 }
 const fingerprint=crypto.createHash('sha256')
  .update('dscj-machine-v1|'+parts.join('|')).digest('hex');
 _machineFpCache={fingerprint,short:fingerprint.slice(0,8).toUpperCase(),
  source,deviceName:osm.hostname(),platform:process.platform};
 return _machineFpCache;
}
ipcMain.handle('dscj-machine-fingerprint', async () => {
 try{return await machineFingerprint()}
 catch(e){return{fingerprint:'',short:'',source:'error',error:String(e&&e.message||e)}}
});

// ---- 安装包完整性校验(89-90附带): 已知包钉 SHA256, 官网最新包验 Authenticode 签名+发布者,
// 校验不过绝不启动。非 Windows 无签名校验手段时拒绝运行下载的 exe(本系统目标 Windows)。 ----
function sha256FileSync(file) {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
function verifyAuthenticode(file, publishers) {
  return new Promise((resolve) => {
    if (process.platform !== 'win32')
      return resolve({ ok: false, msg: '当前系统无法校验安装包数字签名，已拒绝运行下载的安装包' });
    const ps = "$s=Get-AuthenticodeSignature -LiteralPath $env:DSCJ_EXE;" +
      "Write-Output $s.Status;" +
      "if($s.SignerCertificate){Write-Output $s.SignerCertificate.Subject}";
    execFile('powershell.exe', ['-NoProfile', '-Command', ps],
      { windowsHide: true, timeout: 60000,
        env: Object.assign({}, process.env, { DSCJ_EXE: file }) },
      (e, so) => {
        const lines = String(so || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
        const status = lines[0] || '', subject = lines[1] || '';
        if (e || status !== 'Valid')
          return resolve({ ok: false, msg: '安装包数字签名校验不通过（' + (status || '无签名') + '），已拒绝运行，防下载被篡改' });
        if (publishers && publishers.length &&
            !publishers.some(p => subject.toLowerCase().includes(String(p).toLowerCase())))
          return resolve({ ok: false, msg: '安装包签名发布者不对（' + subject + '），已拒绝运行' });
        resolve({ ok: true, signer: subject });
      });
  });
}
async function verifyInstaller(file, opts) {
  opts = opts || {};
  try {
    if (opts.sha256) {
      const got = sha256FileSync(file);
      if (got !== String(opts.sha256).toLowerCase())
        return { ok: false, msg: '安装包哈希校验不通过，已拒绝运行（文件可能损坏或被篡改）' };
      return { ok: true, sha256: got };
    }
    return verifyAuthenticode(file, opts.publishers);
  } catch (e) { return { ok: false, msg: '安装包校验失败：' + String(e && e.message || e) }; }
}
// ---- 离线万能打印机驱动包: Windows内置驱动一键预装(Generic/Text, IPP, XPS), 不用下载 ----
ipcMain.handle('dscj-soft-install', async (event, key) => {
  const fs2 = require('fs'); const path2 = require('path');
  const { spawn } = require('child_process');
  const local = { '7zip': { file: '7-Zip安装包.exe',
    sha256: '9b697f65ecc2d9b0152f5ee96d72dde522a7827690349d9307935dacf40f42ec' } };
  const remote = {
    wechat: { url: 'https://dldir1.qq.com/weixin/Windows/WeChatSetup.exe',
      hosts: ['qq.com'], publishers: ['Tencent'] },
    chrome: { url: 'https://dl.google.com/chrome/install/latest/chrome_installer.exe',
      hosts: ['google.com'], publishers: ['Google'] },
    wps: { url: 'https://official-package.wpscdn.cn/wps/download/WPS_Setup.exe',
      hosts: ['wpscdn.cn', 'wps.cn', 'kingsoft.com'], publishers: ['Kingsoft', 'WPS'] }
  };
  key = String(key || '');
  if (Object.prototype.hasOwnProperty.call(local, key)) {
    const cand = [path2.join(__dirname, 'drivers', 'soft', local[key].file),
      path2.join(process.resourcesPath || '', 'app', 'drivers', 'soft', local[key].file)];
    const exe = cand.find(c => { try { return fs2.existsSync(c); } catch (e) { return false; } });
    if (!exe) return { ok: false, msg: '内置安装包不在包里' };
    const v = await verifyInstaller(exe, { sha256: local[key].sha256 });
    if (!v.ok) return v;
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- exe为白名单固定文件且已验SHA256,shell:false
    try { spawn(exe, [], { detached: true, stdio: 'ignore' , shell: false}).unref(); } catch (e) { return { ok: false, msg: e.message }; }
    return { ok: true, msg: '安装包哈希校验通过，已打开安装包，按提示装完即可' };
  }
  if (!Object.prototype.hasOwnProperty.call(remote, key)) return { ok: false, msg: '未知软件' };
  const https = require('https');
  const dest = path2.join(app.getPath('temp'), 'dscj-soft-' + key + '.exe');
  const hostOk = (u) => {
    try { const x = new URL(u);
      return x.protocol === 'https:' && remote[key].hosts.some(h =>
        x.hostname === h || x.hostname.endsWith('.' + h)); }
    catch (e) { return false; }
  };
  const download = (url, hops) => new Promise((resolve, reject) => {
    if (hops > 5) return reject(new Error('跳转太多'));
    if (!hostOk(url)) return reject(new Error('下载地址不在官方域名白名单，已拒绝'));
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        let next; try { next = new URL(res.headers.location, url).toString(); }
        catch (e) { return reject(new Error('下载跳转地址不对')); }
        return resolve(download(next, hops + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('官网下载失败 ' + res.statusCode)); }
      const out = fs2.createWriteStream(dest);
      res.pipe(out); out.on('finish', () => out.close(() => resolve(dest)));
      out.on('error', reject);
    }).on('error', reject);
  });
  try {
    await download(remote[key].url, 0);
    const v = await verifyInstaller(dest, { publishers: remote[key].publishers });
    if (!v.ok) { try { fs2.unlinkSync(dest); } catch (e) {} return v; }
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- dest为白名单官网下载且已验签名发布者,shell:false
    spawn(dest, [], { detached: true, stdio: 'ignore' , shell: false}).unref();
    return { ok: true, msg: '官网安装包下载完，数字签名校验通过（' + (v.signer || '') + '），已自动打开安装' };
  } catch (e) { return { ok: false, msg: '下载失败：' + e.message + '，检查网络再试' }; }
});
ipcMain.handle('dscj-capture', async () => {
  try {
    const { desktopCapturer, screen } = require('electron');
    const d = screen.getPrimaryDisplay();
    const sources = await desktopCapturer.getSources({ types: ['screen'],
      thumbnailSize: { width: Math.round(d.size.width * d.scaleFactor), height: Math.round(d.size.height * d.scaleFactor) } });
    if (!sources.length) return { ok: false, msg: '没拿到屏幕' };
    return { ok: true, dataUrl: sources[0].thumbnail.toDataURL() };
  } catch (e) { return { ok: false, msg: String(e && e.message || e) }; }
});

// ---- 截图管理：保存到图片/点食成金截图，可列表/删除/打开文件夹 ----
function shotDir() {
  const path2 = require('path');
  let base = '';
  try { base = app.getPath('pictures'); } catch (e) { base = app.getPath('userData'); }
  return path2.join(base, '点食成金截图');
}
function shotSafeName(name) {
  const path2 = require('path');
  const base = path2.basename(String(name || ''));
  return /^点食成金截图-[\w-]+\.png$/.test(base) ? base : '';
}
ipcMain.handle('dscj-shot-save', async (e, dataUrl, name) => {
  try {
    const fs2 = require('fs'); const path2 = require('path');
    const safe = shotSafeName(name);
    if (!safe) return { ok: false, msg: '文件名不对' };
    /* T640 上限 8MB + PNG 魔数 + base64 严格校验, 超限明确拒绝不落盘 */
    if (typeof dataUrl !== 'string' || dataUrl.length > 11 * 1024 * 1024)
      return { ok: false, msg: '截图太大了，已拒绝保存' };
    const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!m) return { ok: false, msg: '图片数据不对' };
    const buf = Buffer.from(m[1], 'base64');
    if (!buf.length || buf.length > 8 * 1024 * 1024)
      return { ok: false, msg: '截图太大了，已拒绝保存' };
    if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47))
      return { ok: false, msg: '图片数据不对（不是PNG）' };
    const dir = shotDir();
    fs2.mkdirSync(dir, { recursive: true });
    const file = path2.join(dir, safe);
    fs2.writeFileSync(file, buf);
    return { ok: true, name: safe, path: file, dir };
  } catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});
ipcMain.handle('dscj-shot-list', async () => {
  try {
    const fs2 = require('fs'); const path2 = require('path');
    const dir = shotDir();
    if (!fs2.existsSync(dir)) return { ok: true, dir, items: [] };
    const items = fs2.readdirSync(dir)
      .filter(n => shotSafeName(n))
      .map(n => {
        const st = fs2.statSync(path2.join(dir, n));
        let thumb = '';
        try {
          if (st.size <= 8 * 1024 * 1024)
            thumb = 'data:image/png;base64,' + fs2.readFileSync(path2.join(dir, n)).toString('base64');
        } catch (err) {}
        return { name: n, size: st.size, mtime: st.mtimeMs, dataUrl: thumb };
      })
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, 60);
    return { ok: true, dir, items };
  } catch (err) { return { ok: false, msg: String(err && err.message || err), items: [] }; }
});
ipcMain.handle('dscj-shot-delete', async (e, name) => {
  try {
    const fs2 = require('fs'); const path2 = require('path');
    const safe = shotSafeName(name);
    if (!safe) return { ok: false, msg: '文件名不对' };
    const file = path2.join(shotDir(), safe);
    if (fs2.existsSync(file)) fs2.unlinkSync(file);
    return { ok: true, name: safe };
  } catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});
ipcMain.handle('dscj-shot-open-folder', async () => {
  try {
    const fs2 = require('fs');
    const dir = shotDir();
    fs2.mkdirSync(dir, { recursive: true });
    const err = await shell.openPath(dir);
    return err ? { ok: false, msg: err, dir } : { ok: true, dir };
  } catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});

// ---- G 远程维护：多屏整桌面截图 + 显示媒体 handler + SendInput 控制 + 紧急热键 ----
let _shareSourceId = '';
ipcMain.handle('dscj-capture-all', async () => {
  try {
    const { desktopCapturer, screen } = require('electron');
    const ds = screen.getAllDisplays(), prim = screen.getPrimaryDisplay();
    const maxW = Math.max(...ds.map(d => Math.round(d.size.width * d.scaleFactor)), 1600);
    const maxH = Math.max(...ds.map(d => Math.round(d.size.height * d.scaleFactor)), 900);
    const sources = await desktopCapturer.getSources({ types: ['screen'],
      thumbnailSize: { width: Math.min(maxW, 2560), height: Math.min(maxH, 1440) } });
    if (!sources.length) return { ok: false, msg: '没拿到屏幕' };
    return { ok: true, displays: ds.map((d, i) => {
      const src = sources.find(s => String(s.display_id) === String(d.id)) || sources[i] || sources[0];
      return { id: String(d.id), primary: d.id === prim.id, bounds: d.bounds,
        scaleFactor: d.scaleFactor, sourceId: src ? src.id : '',
        dataUrl: src ? src.thumbnail.toDataURL() : '' };
    }) };
  } catch (e) { return { ok: false, msg: String(e && e.message || e) }; }
});
ipcMain.handle('dscj-share-source', async (e, id) => {
  if (typeof id !== 'string' || id.length > 128) return { ok: false, error: 'bad_params' };
  _shareSourceId = id; return true;
});
try {
  const { session, desktopCapturer } = require('electron');
  if (session.defaultSession.setDisplayMediaRequestHandler) {
    session.defaultSession.setDisplayMediaRequestHandler((req, cb) => {
      desktopCapturer.getSources({ types: ['screen'] }).then(s => {
        const pick = s.find(x => x.id === _shareSourceId) || s[0];
        cb(pick ? { video: pick } : {});
      }).catch(() => cb({}));
    });
  }
} catch (e) { /* 老 Electron 无此 API，渲染层走截图流 */ }
try {
  const { globalShortcut } = require('electron');
  app.whenReady().then(() => {
    try {
      globalShortcut.register('Control+Alt+End', () => {
        BrowserWindow.getAllWindows().forEach(w => {
          try { w.webContents.send('dscj-remote-emergency'); } catch (e) {}
        });
      });
    } catch (e) {}
  });
  app.on('will-quit', () => { try { globalShortcut.unregisterAll(); } catch (e) {} });
} catch (e) {}
// 控制注入：常驻 PowerShell + Win32 SendInput，stdin 逐行 JSON；会话结束即杀。
// 普通权限控不了管理员窗口/UAC（系统保护，不绕过、不提权、不装服务）。
const CTL_PS = `
$off = if ([IntPtr]::Size -eq 8) { 8 } else { 4 }
$code = @"
using System;using System.Runtime.InteropServices;
public class DscjIn{
 [StructLayout(LayoutKind.Sequential)] public struct MOUSE{public int dx,dy;public uint data,flags,time;public IntPtr extra;}
 [StructLayout(LayoutKind.Sequential)] public struct KEY{public ushort vk,scan;public uint flags,time;public IntPtr extra;}
 [StructLayout(LayoutKind.Explicit)] public struct INPUT{[FieldOffset(0)]public uint type;[FieldOffset($off)]public MOUSE m;[FieldOffset($off)]public KEY k;}
 [DllImport("user32.dll")] public static extern uint SendInput(uint n,INPUT[] p,int size);
 [DllImport("user32.dll")] public static extern int GetSystemMetrics(int i);
 public static void Mouse(double x,double y,uint flags,int data){
  int vx=GetSystemMetrics(76),vy=GetSystemMetrics(77),vw=GetSystemMetrics(78),vh=GetSystemMetrics(79);
  var inp=new INPUT[1];inp[0].type=0;
  inp[0].m.dx=(int)((x-vx)*65535.0/Math.Max(1,vw-1));
  inp[0].m.dy=(int)((y-vy)*65535.0/Math.Max(1,vh-1));
  inp[0].m.data=(uint)data;inp[0].m.flags=flags|0x8000|0x4000;
  SendInput(1,inp,Marshal.SizeOf(typeof(INPUT)));}
 public static void Key(ushort vk,bool up){var inp=new INPUT[1];inp[0].type=1;inp[0].k.vk=vk;
  inp[0].k.flags=up?2u:0u;SendInput(1,inp,Marshal.SizeOf(typeof(INPUT)));}
 public static void Uni(char c,bool up){var inp=new INPUT[1];inp[0].type=1;inp[0].k.scan=(ushort)c;
  inp[0].k.flags=4u|(up?2u:0u);SendInput(1,inp,Marshal.SizeOf(typeof(INPUT)));}
}
"@
Add-Type -TypeDefinition $code
# 经典版真Win7只有PS2.0无ConvertFrom-Json(PS3+), 用.NET自带JavaScriptSerializer兜底
$jsonSer=$null
if(-not (Get-Command ConvertFrom-Json -ErrorAction SilentlyContinue)){
 Add-Type -AssemblyName System.Web.Extensions
 $jsonSer=New-Object System.Web.Script.Serialization.JavaScriptSerializer}
function ParseJson($line){if($jsonSer){return $jsonSer.DeserializeObject($line)};return $line|ConvertFrom-Json}
function ClickBtn($x,$y,$down,$up){[DscjIn]::Mouse($x,$y,0x0001,0);[DscjIn]::Mouse($x,$y,$down,0);[DscjIn]::Mouse($x,$y,$up,0)}
while($true){$line=[Console]::In.ReadLine();if($null -eq $line){break}
 try{$c=ParseJson $line}catch{continue}
 switch([string]$c.type){
  'move'{[DscjIn]::Mouse([double]$c.px,[double]$c.py,0x0001,0)}
  'click'{ClickBtn ([double]$c.px) ([double]$c.py) 0x0002 0x0004}
  'dblclick'{ClickBtn ([double]$c.px) ([double]$c.py) 0x0002 0x0004;Start-Sleep -Milliseconds 60;ClickBtn ([double]$c.px) ([double]$c.py) 0x0002 0x0004}
  'rclick'{ClickBtn ([double]$c.px) ([double]$c.py) 0x0008 0x0010}
  'mclick'{ClickBtn ([double]$c.px) ([double]$c.py) 0x0020 0x0040}
  'wheel'{[DscjIn]::Mouse([double]$c.px,[double]$c.py,0x0001,0);[DscjIn]::Mouse([double]$c.px,[double]$c.py,0x0800,[int]([double]$c.dy*120))}
  'key'{foreach($m in @($c.mods)){if($m){[DscjIn]::Key([ushort]$m,$false)}}
        [DscjIn]::Key([ushort]$c.vk,$false);[DscjIn]::Key([ushort]$c.vk,$true)
        $rm=@($c.mods);[array]::Reverse($rm);foreach($m in $rm){if($m){[DscjIn]::Key([ushort]$m,$true)}}}
  'text'{foreach($ch in ([string]$c.text).ToCharArray()){[DscjIn]::Uni($ch,$false);[DscjIn]::Uni($ch,$true)}}
 }}`;
let _ctlProc = null;
ipcMain.handle('dscj-control-start', async () => {
  if (process.platform !== 'win32') return { ok: false, msg: '此设备不支持控制' };
  if (_ctlProc) return { ok: true };
  const { spawn } = require('child_process');
  _ctlProc = spawn('powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', CTL_PS],
    { windowsHide: true, shell: false });
  _ctlProc.on('exit', () => { _ctlProc = null; });
  _ctlProc.on('error', () => { _ctlProc = null; });
  return { ok: true };
});
ipcMain.handle('dscj-control-send', async (e, cmd) => {
  if (!_ctlProc || !_ctlProc.stdin.writable) return { ok: false, msg: 'control_not_started' };
  cmd = cmd || {};
  const types = ['move', 'click', 'dblclick', 'rclick', 'mclick', 'wheel', 'key', 'text'];
  if (!types.includes(cmd.type)) return { ok: false, msg: 'bad_type' };
  const clean = { type: cmd.type,
    px: Math.max(-20000, Math.min(20000, Number(cmd.px) || 0)),
    py: Math.max(-20000, Math.min(20000, Number(cmd.py) || 0)),
    dy: Math.max(-10, Math.min(10, Number(cmd.dy) || 0)) };
  if (cmd.type === 'key') {
    clean.vk = Math.max(1, Math.min(255, parseInt(cmd.vk, 10) || 0));
    clean.mods = (Array.isArray(cmd.mods) ? cmd.mods : []).slice(0, 3)
      .map(m => Math.max(1, Math.min(255, parseInt(m, 10) || 0))).filter(Boolean);
    if (!clean.vk) return { ok: false, msg: 'bad_key' };
  }
  if (cmd.type === 'text') {
    clean.text = String(cmd.text || '').slice(0, 500);
    if (!clean.text) return { ok: false, msg: 'empty_text' };
  }
  try { _ctlProc.stdin.write(JSON.stringify(clean) + '\n'); } catch (err) {
    return { ok: false, msg: String(err && err.message || err) };
  }
  return { ok: true };
});
ipcMain.handle('dscj-control-stop', async () => {
  try { if (_ctlProc) _ctlProc.kill(); } catch (e) {}
  _ctlProc = null;
  return { ok: true };
});
// 驱动包不进升级增量/安装包, 单独下载: Cloudflare主镜像 + Gitee备镜像, 下载到本机缓存再装
const DRIVER_MIRRORS = [
  'https://dianshichengjin-downloads.pages.dev/updates/drivers/',
  'https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/drivers/'
];
ipcMain.handle('dscj-driver-run', async (event, file) => {
  // 驱动包钉 SHA256: 本地/镜像下载都必须与随包原文件一致才运行, 镜像被篡改也装不上
  const allow = {
    'xprinter-80': { name: '芯烨80系列驱动.exe',
      sha256: '14172a96c50f908bf337ad14d7a4f4b3c5b2760354b0dbcbbc8e77658d807c7d' },
    'xprinter-58': { name: '芯烨58系列驱动.exe',
      sha256: 'af61d597f1f5b52d8f2458246db5e72740f5ea94429c569690d95d4498dda444' }
  };
  const _fk=String(file || '');
  const spec = Object.prototype.hasOwnProperty.call(allow,_fk) ? allow[_fk] : null;
  if (!spec) return { ok: false, msg: '未知驱动' };
  const name = spec.name;
  const fs2 = require('fs'); const path2 = require('path');
  const { spawn } = require('child_process');
  const runExe = (exe) => {
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- exe为驱动白名单且已验SHA256,shell:false
    try { spawn(exe, [], { detached: true, stdio: 'ignore' , shell: false}).unref(); return true; }
    catch (e) { return false; }
  };
  // 老版本地已有驱动包直接装, 不重复下载
  const candidates = [path2.join(__dirname, 'drivers', name),
    path2.join(process.resourcesPath || '', 'app', 'drivers', name),
    path2.join(app.getPath('userData'), 'drivers', name)];
  const local = candidates.find(c => { try { return fs2.existsSync(c) && fs2.statSync(c).size > 1024*1024; } catch (e) { return false; } });
  if (local) {
    const v = await verifyInstaller(local, { sha256: spec.sha256 });
    if (v.ok) return runExe(local)
      ? { ok: true, msg: '驱动包哈希校验通过，已打开安装包，按提示装完再插打印机' }
      : { ok: false, msg: '启动安装包失败' };
    // 本地包哈希不对(损坏/被换): 不运行, 落到下面重新下载并再校验
  }
  // 单独下载: 主镜像失败自动切备镜像
  const destDir = path2.join(app.getPath('userData'), 'drivers');
  try { fs2.mkdirSync(destDir, { recursive: true }); } catch (e) {}
  const dest = path2.join(destDir, name);
  let lastErr = null;
  for (const base of DRIVER_MIRRORS) {
    try {
      const res = await fetch(base + encodeURIComponent(name),
        { cache: 'no-store', signal: AbortSignal.timeout(120000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1024*1024) throw new Error('驱动包不完整');
      fs2.writeFileSync(dest, buf);
      const v = await verifyInstaller(dest, { sha256: spec.sha256 });
      if (!v.ok) { try { fs2.unlinkSync(dest); } catch (e) {} throw new Error(v.msg); }
      return runExe(dest)
        ? { ok: true, msg: '驱动包下载完，哈希校验通过，已打开安装包，按提示装完再插打印机' }
        : { ok: false, msg: '驱动包已下载，启动安装包失败' };
    } catch (e) { lastErr = e; }
  }
  return { ok: false, msg: '驱动包下载失败：' + String(lastErr && lastErr.message || lastErr) + '，检查网络再试，或用官网链接下载' };
});
ipcMain.handle('dscj-drivers-install', async () => {
  /* W011/W017 Add-PrinterDriver/Get-PrinterDriver 是 Win8+/Server2012+
     PrintManagement 模块, Win7 没有, 旧代码在 Win7 上静默失败还报
     "以管理员运行再试"误导。Win7 改走 rundll32 printui.dll 经典入口
     预装 Generic / Text Only, 用注册表核实装没装上; 仍失败明确标注
     不支持自动预装并给手动步骤, 不假装成功。 */
  const isWin7 = process.platform === 'win32' && /^6\.1\./.test(_os.release() || '');
  const runPs = (script, timeout) => new Promise((res) => execFile('powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script],
    { windowsHide: true, timeout: timeout || 120000 },
    (e, so, se) => res({ e, so: so || '', se: se || '' })));
  if (isWin7) {
    const listDrivers = async () => {
      const out = await runPs(
        "Get-ChildItem 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Print\\Environments\\Windows x64\\Drivers\\Version-3' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty PSChildName",
        30000);
      return out.so.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    };
    let names = await listDrivers();
    if (!names.includes('Generic / Text Only')) {
      await new Promise((res) => execFile('rundll32.exe',
        ['printui.dll,PrintUIEntry', '/ia', '/m', 'Generic / Text Only',
         '/h', 'x64', '/v', 'Type 3 - User Mode',
         '/f', (process.env.SystemRoot || 'C:\\Windows') + '\\inf\\ntprint.inf'],
        { windowsHide: true, timeout: 120000 }, () => res()));
      names = await listDrivers();
    }
    const ok = names.includes('Generic / Text Only');
    return { ok, installed: ok ? ['Generic / Text Only'] : [], all: names,
      unsupported: !ok, win7: true,
      msg: ok ? '万能驱动已预装：Generic / Text Only。热敏小票选它即可打'
        : 'Win7 不支持自动预装驱动（系统没有 PrintManagement），刚才用经典方式也没装上。请手动：控制面板→设备和打印机→添加打印机→添加本地打印机→厂商选 Generic、型号选 Generic / Text Only，装完回来选它打印' };
  }
  const ps = [
    "$ErrorActionPreference='SilentlyContinue'",
    "if (Get-Command Add-PrinterDriver -ErrorAction SilentlyContinue) { @('Generic / Text Only','Microsoft IPP Class Driver','Microsoft XPS Document Writer','Microsoft Print To PDF') | ForEach-Object { Add-PrinterDriver -Name $_ } }",
    "if (Get-Command Get-PrinterDriver -ErrorAction SilentlyContinue) { Get-PrinterDriver | Select-Object -ExpandProperty Name }"
  ].join('; ');
  const out = await runPs(ps);
  const names = out.so.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const want = ['Generic / Text Only', 'Microsoft IPP Class Driver'];
  const ok = want.filter(w => names.includes(w));
  return { ok: ok.length > 0, installed: ok, all: names,
    msg: ok.length ? ('万能驱动已预装：' + ok.join('、') + '。热敏小票选 Generic / Text Only 即可打') :
      '预装失败：这台电脑可能没有 PrintManagement 模块或权限不足。请右键以管理员身份运行点食成金再试，或手动添加打印机选 Generic / Text Only' };
});

// ---- 真打印桥接: 网口9100 ESC/POS / Windows驱动Raw / 钱箱 / 打印助手HTTP ----
const net = require('net');
const http = require('http');
function printPayloadBuf(payload) {
  const b64 = payload && payload.dataBase64;
  if (!b64 || typeof b64 !== 'string') throw new Error('打印数据为空');
  if (b64.length > 4 * 1024 * 1024) throw new Error('打印数据太大');
  const buf = Buffer.from(b64, 'base64');
  if (!buf.length) throw new Error('打印数据为空');
  return buf;
}
/* P004 网口打印无回执协议: 数据写完只证明"已发送", 不证明"已打印"。
   返回 sent/confirmed 区分, 1.5秒等不到连接正常关闭也只报已发送未确认,
   不再假报打印成功; 写失败/连接失败才 reject。 */
function tcpPrint(ip, port, buf) {
  return new Promise((resolve, reject) => {
    const sock = new net.Socket();
    let done = false, written = false;
    const fail = (e) => { if (!done) { done = true; try { sock.destroy(); } catch (_) {}
      reject(new Error('网口打印机连不上 ' + ip + ':' + port + '（' + (e && e.message || e) + '），检查打印机开机、网线、IP')); } };
    const sent = (confirmed) => { if (!done) { done = true;
      resolve({ sent: true, printed: false, confirmed: !!confirmed, bytes: buf.length,
        delivery: confirmed ? '已发送，打印机已正常断开（无打印完成回执）'
          : '已发送，未收到打印机确认，请看小票是否出来' }); } };
    sock.setTimeout(8000, () => written ? sent(false) : fail(new Error('连接超时')));
    sock.on('error', (e) => written ? sent(false) : fail(e));
    sock.connect(port, ip, () => {
      sock.write(buf, (err) => {
        if (err) return fail(err);
        written = true;
        sock.end(() => sent(true));
        setTimeout(() => { try { sock.destroy(); } catch (_) {} sent(false); }, 1500);
      });
    });
  });
}
async function windowsPrinters() {
  try {
    const wins = BrowserWindow.getAllWindows();
    if (wins.length) return await wins[0].webContents.getPrintersAsync();
  } catch (e) {}
  return [];
}
// Windows 驱动 Raw 直发 (winspool WritePrinter), 热敏机选 Generic/Text Only 驱动也能出 ESC/POS
function rawSpoolPrint(printerName, buf, title) {
  return new Promise((resolve, reject) => {
    const uniq = Date.now() + '-' + Math.random().toString(36).slice(2, 10);
    const tmp = path.join(app.getPath('temp'), 'dscj-print-' + uniq + '.bin');
    const ps1 = path.join(app.getPath('temp'), 'dscj-rawprint-' + uniq + '.ps1');
    try { fs.writeFileSync(tmp, buf); } catch (e) { return reject(e); }
    const esc = (s) => String(s || '').replace(/'/g, "''");
    const script = [
      "$ErrorActionPreference='Stop'",
      "Add-Type -TypeDefinition @'",
      'using System;using System.Runtime.InteropServices;',
      'public class DscjRaw {',
      ' [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)] public struct DOCINFO { [MarshalAs(UnmanagedType.LPWStr)] public string pDocName; [MarshalAs(UnmanagedType.LPWStr)] public string pOutputFile; [MarshalAs(UnmanagedType.LPWStr)] public string pDataType; }',
      ' [DllImport("winspool.Drv",CharSet=CharSet.Unicode,SetLastError=true)] public static extern bool OpenPrinter(string n,out IntPtr h,IntPtr d);',
      ' [DllImport("winspool.Drv",CharSet=CharSet.Unicode,SetLastError=true)] public static extern bool StartDocPrinter(IntPtr h,int lvl,ref DOCINFO di);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool StartPagePrinter(IntPtr h);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool WritePrinter(IntPtr h,byte[] buf,int count,out int written);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool EndPagePrinter(IntPtr h);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool EndDocPrinter(IntPtr h);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool ClosePrinter(IntPtr h);',
      ' public static string Send(string printer,string file,string title){ IntPtr h; if(!OpenPrinter(printer,out h,IntPtr.Zero)) return "OpenPrinter失败 "+Marshal.GetLastWin32Error();',
      '  try{ DOCINFO di=new DOCINFO(); di.pDocName=title; di.pDataType="RAW"; if(!StartDocPrinter(h,1,ref di)) return "StartDoc失败 "+Marshal.GetLastWin32Error();',
      '   string err=null;',
      '   try{ if(!StartPagePrinter(h)) err="StartPage失败 "+Marshal.GetLastWin32Error();',
      '    else { byte[] b=System.IO.File.ReadAllBytes(file); int w;',
      '     if(!WritePrinter(h,b,b.Length,out w)) err="WritePrinter失败 "+Marshal.GetLastWin32Error();',
      '     else if(w!=b.Length) err="WritePrinter字节不全 已写"+w+"/"+b.Length;',
      '     if(!EndPagePrinter(h) && err==null) err="EndPage失败 "+Marshal.GetLastWin32Error(); } }',
      '   finally { if(!EndDocPrinter(h) && err==null) err="EndDoc失败 "+Marshal.GetLastWin32Error(); }',
      '   return err==null ? "OK" : err; } finally { ClosePrinter(h); } }',
      '}',
      "'@",
      "$r=[DscjRaw]::Send('" + esc(printerName) + "','" + esc(tmp) + "','" + esc(title || '点食成金') + "')",
      "Write-Output $r"
    ].join('\r\n');
    try { fs.writeFileSync(ps1, script, 'utf8'); } catch (e) { return reject(e); }
    execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1],
      { windowsHide: true, timeout: 30000 }, (e, so, se) => {
        try { fs.unlinkSync(tmp); fs.unlinkSync(ps1); } catch (_) {}
        const out = String(so || '').trim();
        if (!e && out === 'OK') return resolve(true);
        /* P001 30秒超时被杀也要明确 reject 报超时, 不挂起不假成功 */
        const why = e && e.killed ? '打印超时（30秒无响应，打印机可能卡纸/离线）'
          : (out || se || (e && e.message) || '未知');
        reject(new Error('Windows驱动打印失败：' + why +
          '，检查打印机 "' + printerName + '" 开机和驱动'));
      });
  });
}
/* T671 打印目标校验: 只许局域网/回环 IPv4 字面量(主机名一律拒, 防借收银机
   打内网其他服务/DNS 重绑定), 端口只许打印机常用口 515/631/9000-9199
   (9100 为主), 路由器/NAS 管理口等任意端口发字节一律拒。 */
function validPrintTarget(ip, port) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(ip || '').trim());
  if (!m) return false;
  const o = m.slice(1).map(Number);
  if (o.some(x => x > 255)) return false;
  const priv = o[0] === 10 || o[0] === 127 || (o[0] === 172 && o[1] >= 16 && o[1] <= 31) ||
    (o[0] === 192 && o[1] === 168) || (o[0] === 169 && o[1] === 254);
  if (!priv) return false;
  const pt = parseInt(port, 10);
  return Number.isInteger(pt) && (pt === 515 || pt === 631 || (pt >= 9000 && pt <= 9199));
}
/* 审计189 同类横扫: 打印字节里夹带 ESC p 开钱箱指令与钱箱 IPC 同门禁。
   无结账权限时只剥掉开箱指令、小票照打并回报 drawerBlocked, 不整单失败。 */
function stripDrawerKick(buf) {
  const out = []; let stripped = false;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 0x1B && buf[i + 1] === 0x70 && i + 5 <= buf.length) {
      stripped = true; i += 4; continue;
    }
    out.push(buf[i]);
  }
  return { buf: Buffer.from(out), stripped };
}
async function doPrintRaw(payload, opts) {
  let buf = printPayloadBuf(payload);
  let drawerBlocked = false;
  if (!(opts && opts.drawerAuthorized) && !ipcCanDrawer()) {
    const r = stripDrawerKick(buf);
    if (r.stripped) { buf = r.buf; drawerBlocked = true; }
    if (!buf.length) throw new Error('当前职务没有开钱箱权限（需结账权限）');
  }
  const pr = (payload && payload.printer) || {};
  const ip = String(pr.ip || payload.ip || '').trim();
  const port = parseInt(pr.port || payload.port || 9100, 10) || 9100;
  if (ip) {
    if (!validPrintTarget(ip, port)) throw new Error('打印机IP不合法：只填局域网打印机IP（如192.168.1.100）和端口9100');
    const sent = await tcpPrint(ip, port, buf);
    return { ok: true, channel: '网口' + port, drawerBlocked,
      sent: sent.sent, printed: false, confirmed: sent.confirmed, delivery: sent.delivery };
  }
  const printers = await windowsPrinters();
  const want = String(pr.name || payload.printerName || '').trim();
  /* 指定了打印机就必须打到那台: 找不到明示失败进补打, 不悄悄打默认机串单 */
  let hit = want ? (printers.find(p => p.name === want) ||
    printers.find(p => p.name && p.name.indexOf(want) >= 0)) : null;
  if (want && !hit) throw new Error('找不到打印机 "' + want + '"，检查它开机、驱动和名称，先别打到别的打印机');
  if (!hit) hit = printers.find(p => p.isDefault) || printers[0];
  if (!hit) throw new Error('没填打印机IP，这台电脑也没装Windows打印机，先装驱动或填网口IP');
  await rawSpoolPrint(hit.name, buf, payload && payload.title);
  return { ok: true, channel: 'Windows驱动Raw', printer: hit.name, drawerBlocked,
    sent: true, printed: false, confirmed: true,
    delivery: '已提交Windows打印队列（无纸张完成回执）' };
}
// Windows 驱动静默打印文本 (非Raw, 走驱动排版)
function doPrintDriver(payload) {
  return new Promise((resolve, reject) => {
    const pr = (payload && payload.printer) || {};
    const text = String((payload && (payload.text || payload.title)) || '')
      .replace(/\x1bp[\s\S]{0,3}/g, ''); // 驱动文本通道同样不带开钱箱指令
    const paper = String(pr.paper || '80');
    const win = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: false, contextIsolation: true, devTools: false, sandbox: true } });
    const html = '<!doctype html><html><head><meta charset="utf-8"><style>@page{size:' +
      (paper === '58' ? '58mm' : '80mm') + ' auto;margin:0}body{margin:0;padding:2mm;' +
      'font-family:monospace;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-all}</style></head><body>' +
      text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</body></html>';
    /* P001 30秒超时必须 reject: 旧代码只关窗不结算 Promise, 调用方
       永远等不到结果(界面转圈/重复点打印)。did-fail-load 同样 reject。 */
    let settled = false;
    const finish = (fn, val) => {
      if (settled) return; settled = true;
      clearTimeout(timer);
      try { win.close(); } catch (e) {}
      fn(val);
    };
    const timer = setTimeout(() => finish(reject,
      new Error('Windows驱动打印超时（30秒无响应），检查打印机开机、卡纸和驱动')), 30000);
    win.webContents.on('did-fail-load', (e, code, desc) =>
      finish(reject, new Error('Windows驱动打印页加载失败：' + (desc || code))));
    /* T735 同类: 打印隐藏窗渲染崩溃立即 reject, 不干等30秒超时 */
    win.webContents.on('render-process-gone', (e, details) =>
      finish(reject, new Error('Windows驱动打印页崩溃：' + ((details && details.reason) || '未知') + '，重试或检查打印机驱动')));
    win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    win.webContents.on('did-finish-load', () => {
      win.webContents.print({ silent: true, printBackground: false,
        deviceName: String(pr.name || '') || undefined,
        margins: { marginType: 'none' } }, (success, reason) => {
        if (success) finish(resolve, { ok: true, channel: 'Windows驱动',
          sent: true, printed: false, confirmed: true,
          delivery: '已提交Windows打印队列（无纸张完成回执）' });
        else finish(reject, new Error('Windows驱动打印失败：' + (reason || '检查打印机和驱动')));
      });
    });
  });
}
ipcMain.handle('dscj-print-raw', async (event, payload) => doPrintRaw(payload));
ipcMain.handle('dscj-print-driver', async (event, payload) => doPrintDriver(payload));
ipcMain.handle('dscj-print-list', async () => {
  const list = await windowsPrinters();
  return list.map(p => ({ name: p.name, displayName: p.displayName || p.name,
    isDefault: !!p.isDefault, status: p.status }));
});
ipcMain.handle('dscj-print-drawer', async (event, payload) => {
  if (DSCJ_DB_BLOCKED) throw new Error(DSCJ_DB_BLOCKED + '，不开钱箱'); // DB003
  /* 角色门禁在 ipcAllowed(审计189: 须结账权限), 这里标记已授权不剥指令 */
  const p = Object.assign({}, payload || {},
    { dataBase64: Buffer.from([0x1B, 0x70, 0x00, 0x19, 0xFA]).toString('base64'), title: '开钱箱' });
  return doPrintRaw(p, { drawerAuthorized: true });
});
ipcMain.handle('dscj-print-test', async (event, payload) => {
  const pr = (payload && payload.printer) || {};
  const ip = String(pr.ip || (payload && payload.ip) || '').trim();
  const port = parseInt(pr.port || (payload && payload.port) || 9100, 10) || 9100;
  if (ip) {
    if (!validPrintTarget(ip, port)) throw new Error('打印机IP不合法：只填局域网打印机IP（如192.168.1.100）和端口9100');
    await new Promise((resolve, reject) => {
      const sock = new net.Socket();
      sock.setTimeout(4000, () => { sock.destroy(); reject(new Error('连不上 ' + ip + ':' + port)); });
      sock.on('error', (e) => reject(new Error('连不上 ' + ip + ':' + port + '（' + e.message + '）')));
      sock.connect(port, ip, () => { sock.end(); resolve(true); });
    });
    return { ok: true, channel: '网口' + port };
  }
  const list = await windowsPrinters();
  const want = String(pr.name || '').trim();
  const hit = list.find(p => p.name === want) || list.find(p => p.isDefault) || list[0];
  if (!hit) throw new Error('没填IP，也没检测到Windows打印机');
  return { ok: true, channel: 'Windows驱动', printer: hit.name };
});

// 打印助手 HTTP 服务: 手机/网页版填 http://收银电脑IP:18080 借PC出单 (POST /print)
// 安全: 令牌为空时自动生成随机令牌并持久化(print-agent.json), 局域网请求
// (/print /drawer /printers)必须带 X-Print-Token 验对才放行; 本机来源
// (回环/本机网卡IP, 渲染层默认 127.0.0.1:18080 且口令为空)免验, 现有本机
// 打印不中断; 但带外站 Origin 的请求(浏览器网页借本机开钱箱)不免验。
// 手机/副机借打印需在「打印助手口令」填此令牌(IPC dscj-print-agent-token 可取)。
/* T658/T659 局域网服务跨站防护: Host 必须是 IP 字面量/localhost(域名=DNS
   重绑定一律拒); Origin 存在时只认同源(http://本机IP:端口)、file://、null
   (副机 Electron file 页面), 外站 Origin 直接 403, 恶意网站不能借浏览器
   试 PIN/配对码/探活。CORS 不再 *: 只回显被放行的 Origin。明文局域网
   本身经商家确认接受(T657/669/799 不改 TLS), 靠令牌+签名+本防护兜底。 */
function lanHostOk(req) {
  const host = String((req.headers && req.headers.host) || '').trim();
  const name = host.replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
  return name === 'localhost' || /^\d{1,3}(\.\d{1,3}){3}$/.test(name) || /^[0-9a-fA-F:]+$/.test(name);
}
function lanOriginOk(req) {
  const origin = String((req.headers && req.headers.origin) || '').trim();
  if (!origin || origin === 'null' || /^file:/i.test(origin)) return true;
  try {
    const u = new URL(origin);
    return (u.protocol === 'http:' || u.protocol === 'https:') &&
      u.host === String((req.headers && req.headers.host) || '').trim();
  } catch (e) { return false; }
}
function lanGuardOk(req) { return lanHostOk(req) && lanOriginOk(req); }
function lanCorsOrigin(req) {
  const origin = req && String((req.headers && req.headers.origin) || '').trim();
  if (!origin) return '';
  if (origin === 'null' || /^file:/i.test(origin)) return 'null';
  return lanOriginOk(req) ? origin : '';
}
let printAgentServer = null;
let printAgentTokenCache = '';
const PRINT_TOKEN_TTL_MS = 30 * 86400000; // S004 打印令牌缩短为30天过期自动轮换(原180天)
let printAgentTokenExpiresAt = 0;
function printAgentToken(rotate) {
  if (printAgentTokenCache && !rotate && Date.now() < printAgentTokenExpiresAt) return printAgentTokenCache;
  let token = '', createdAt = 0;
  const f = path.join(app.getPath('userData'), 'print-agent.json');
  try {
    if (fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f, 'utf8'));
      token = String(j.token || ''); createdAt = +j.createdAt || 0; }
  } catch (e) {}
  if (rotate || (token && createdAt && Date.now() - createdAt > PRINT_TOKEN_TTL_MS)) token = '';
  if (token && !createdAt) { createdAt = Date.now(); // 旧令牌补记创建时间, 30天后轮换
    try { fs.writeFileSync(f, JSON.stringify({ token, createdAt }), { mode: 0o600 }); } catch (e) {} }
  if (!token) {
    token = require('crypto').randomBytes(24).toString('hex');
    try {
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, JSON.stringify({ token, createdAt: Date.now() }), { mode: 0o600 });
    } catch (e) {}
  }
  printAgentTokenCache = token;
  printAgentTokenExpiresAt = (createdAt && !rotate ? createdAt : Date.now()) + PRINT_TOKEN_TTL_MS;
  return token;
}
/* S004 开钱箱更高权限: /drawer 必须带对 X-Print-Token, 本机免验不适用于
   开钱箱; 令牌只认局域网/回环来源网段, 公网来源带对令牌也拒。 */
function printAgentTokenOk(req) {
  const token = printAgentToken();
  const given = String((req.headers && req.headers['x-print-token']) || '');
  if (!given || !token) return false;
  const a = Buffer.from(given), b = Buffer.from(token);
  return a.length === b.length && require('crypto').timingSafeEqual(a, b);
}
function printAgentSubnetOk(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || '').replace(/^::ffff:/, '');
  return ip === '127.0.0.1' || ip === '::1' ||
    /^10\./.test(ip) || /^192\.168\./.test(ip) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) || /^169\.254\./.test(ip);
}
const _printAuthFails = new Map(); // ip -> [ts]
function printAgentRateLimited(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || '');
  const now = Date.now();
  const arr = (_printAuthFails.get(ip) || []).filter(t => now - t < 5 * 60000);
  _printAuthFails.set(ip, arr);
  return arr.length >= 20;
}
function printAgentAuthFail(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || '');
  const arr = _printAuthFails.get(ip) || [];
  arr.push(Date.now());
  _printAuthFails.set(ip, arr);
  if (_printAuthFails.size > 500) _printAuthFails.clear();
}
function printAgentAuthOk(req) {
  const token = printAgentToken();
  const given = String((req.headers && req.headers['x-print-token']) || '');
  if (given && token) {
    const a = Buffer.from(given), b = Buffer.from(token);
    if (a.length === b.length && require('crypto').timingSafeEqual(a, b)) return true;
    // 令牌不对: 局域网来源在下面本机判定处被拒; 本机来源仍免验(见下)
  }
  const origin = String((req.headers && req.headers.origin) || '');
  if (origin && origin !== 'null' && !/^file:/i.test(origin)) return false;
  const ip = String((req.socket && req.socket.remoteAddress) || '').replace(/^::ffff:/, '');
  if (ip === '127.0.0.1' || ip === '::1') return true;
  try {
    const ifs = _os.networkInterfaces() || {};
    for (const name of Object.keys(ifs))
      for (const a of ifs[name] || [])
        if (a && a.address === ip) return true;
  } catch (e) {}
  return false;
}
function startPrintAgent() {
  if (printAgentServer) return;
  printAgentToken(); // 启动即确保令牌已生成并持久化
  const server = http.createServer((req, res) => {
    const send = (code, obj) => {
      const body = JSON.stringify(obj);
      const headers = { 'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Headers': 'Content-Type,X-Print-Token',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Vary': 'Origin' };
      const acao = lanCorsOrigin(req); if (acao) headers['Access-Control-Allow-Origin'] = acao;
      res.writeHead(code, headers);
      res.end(body);
    };
    if (!lanGuardOk(req)) return send(403, { ok: false, error: 'forbidden_origin' }); // T658/T659
    if (req.method === 'OPTIONS') return send(200, { ok: true });
    if (req.method === 'GET' && req.url === '/health')
      return send(200, { ok: true, app: '点食成金打印助手', version: currentVersion() });
    if (req.method === 'GET' && req.url === '/printers') {
      if (!printAgentAuthOk(req))
        return send(401, { ok: false, error: '打印助手令牌不对' });
      windowsPrinters().then(list => send(200, { ok: true,
        printers: list.map(p => ({ name: p.name, isDefault: !!p.isDefault })) }))
        .catch(e => send(500, { ok: false, error: String(e && e.message || e) }));
      return;
    }
    if (req.method === 'POST' && (req.url === '/print' || req.url === '/drawer')) {
      if (printAgentRateLimited(req))
        return send(429, { ok: false, error: '令牌错误次数太多，5分钟后再试' });
      if (!printAgentSubnetOk(req)) {
        printAgentAuthFail(req);
        return send(403, { ok: false, error: '只允许局域网内设备借打印' });
      }
      /* S004 /drawer 必须带令牌(本机免验只给 /print); DB003 阻断期不开钱箱 */
      const authOk = req.url === '/drawer' ? printAgentTokenOk(req) : printAgentAuthOk(req);
      if (!authOk) {
        printAgentAuthFail(req);
        return send(401, { ok: false, error: req.url === '/drawer'
          ? '开钱箱必须带打印助手令牌（在收银机打印设置里查看）' : '打印助手令牌不对' });
      }
      if (req.url === '/drawer' && DSCJ_DB_BLOCKED)
        return send(503, { ok: false, blocked: true, error: DSCJ_DB_BLOCKED });
      let data = '';
      req.on('data', (c) => { data += c; if (data.length > 6 * 1024 * 1024) req.destroy(); });
      req.on('end', async () => {
        try {
          const body = JSON.parse(data || '{}');
          const payload = req.url === '/drawer'
            ? { printer: { ip: body.ip, port: body.port, name: body.printerName },
                dataBase64: Buffer.from([0x1B, 0x70, 0x00, 0x19, 0xFA]).toString('base64'), title: '开钱箱' }
            : { title: body.title, text: body.text, dataBase64: body.dataBase64,
                printer: { ip: body.ip, port: body.port, name: body.printerName } };
          /* 打印助手 HTTP 已验 X-Print-Token/本机来源(见 printAgentAuthOk), 含 /drawer 在内按令牌授权 */
          const r = await doPrintRaw(payload, { drawerAuthorized: true });
          send(200, { ok: true, channel: r.channel, sent: r.sent,
            printed: r.printed, confirmed: r.confirmed, delivery: r.delivery,
            drawerBlocked: r.drawerBlocked });
        } catch (e) { send(500, { ok: false, error: String(e && e.message || e) }); }
      });
      return;
    }
    send(404, { ok: false, error: 'not found' });
  });
  server.on('error', () => { printAgentServer = null; });
  server.listen(18080, '0.0.0.0', () => { printAgentServer = server; });
}
try { ipcMain.handle('dscj-print-agent-token', async () => ({ ok: true, token: printAgentToken(), expiresAt: printAgentTokenExpiresAt })); } catch (e) {}
try { ipcMain.handle('dscj-print-agent-token-rotate', async () => ({ ok: true, token: printAgentToken(true), expiresAt: printAgentTokenExpiresAt })); } catch (e) {} // T673 手动轮换(老板角色)
if (gotSingleLock) app.whenReady().then(() => { try { startPrintAgent(); } catch (e) {} });

// ---- 设备接口层: 串口/网口电子秤·扫码枪, 打印机状态, 支付/大模型HTTPS代理 ----
let dscjDevices = null;
try { dscjDevices = require('./devices.js'); } catch (e) { dscjDevices = null; }
const deviceConns = {}; // kind -> conn
function deviceSend(kind, payload) {
  BrowserWindow.getAllWindows().forEach(w => {
    try { w.webContents.send('dscj-device-data', Object.assign({ kind }, payload)); } catch (e) {}
  });
}
if (gotSingleLock && dscjDevices) {
  ipcMain.handle('dscj-serial-list', async () => dscjDevices.serialList());
  ipcMain.handle('dscj-device-connect', async (event, kind, cfg) => {
    kind = kind === 'scanner' ? 'scanner' : 'scale';
    if (cfg != null && (typeof cfg !== 'object' || Array.isArray(cfg)))
      return { ok: false, error: 'bad_params' };
    cfg = cfg || {};
    cfg = { ip: cfg.ip ? String(cfg.ip).slice(0, 45) : '',
      port: cfg.port, com: cfg.com ? String(cfg.com).slice(0, 16) : '',
      baud: cfg.baud };
    if (deviceConns[kind]) { try { deviceConns[kind].close(); } catch (e) {} delete deviceConns[kind]; }
    return new Promise((resolve) => {
      let settled = false;
      const onLine = (line, meta) => {
        if (meta && meta.opened) {
          if (!settled) { settled = true; resolve({ ok: true, kind }); }
          deviceSend(kind, { opened: true }); return;
        }
        if (kind === 'scale') {
          const w = dscjDevices.parseWeight(line);
          if (w) deviceSend(kind, { weight: w });
        } else {
          const code = dscjDevices.parseScan(line);
          if (code) deviceSend(kind, { code });
        }
      };
      const onError = (e) => {
        if (!settled) { settled = true; resolve({ ok: false, error: String(e && e.message || e) }); }
        deviceSend(kind, { error: String(e && e.message || e) });
      };
      try {
        deviceConns[kind] = cfg.ip
          ? dscjDevices.openTcp(cfg, onLine, onError)
          : dscjDevices.openSerial(cfg, onLine, onError);
      } catch (e) { onError(e); }
      setTimeout(() => { if (!settled) { settled = true; resolve({ ok: false, error: '设备连接超时，检查线缆/电源/COM口' }); } }, 9000);
    });
  });
  ipcMain.handle('dscj-device-disconnect', async (event, kind) => {
    if (deviceConns[kind]) { try { deviceConns[kind].close(); } catch (e) {} delete deviceConns[kind]; }
    return { ok: true };
  });
  ipcMain.handle('dscj-device-command', async (event, kind, cmd) => {
    // 命令白名单: 只放行归零/去皮/读数, 未知命令一律拒绝不透传设备
    const map = { zero: 'Z', tare: 'T', read: 'R' };
    if (!Object.prototype.hasOwnProperty.call(map, cmd))
      return { ok: false, error: '未知设备命令，已拒绝' };
    const c = deviceConns[kind === 'scanner' ? 'scanner' : 'scale'];
    if (!c) return { ok: false, error: '设备未连接' };
    return { ok: c.write(map[cmd]) };
  });
  ipcMain.handle('dscj-printer-status', async (event, ip, port) => {
    if (typeof ip !== 'string' || ip.length > 45 ||
        (port != null && typeof port !== 'number'))
      return { ok: false, error: 'bad_params' };
    return dscjDevices.printerStatus(ip, port);
  });
  ipcMain.handle('dscj-pay-request', async (event, url, body) => {
    if (DSCJ_DB_BLOCKED) return { ok: false, blocked: true, error: DSCJ_DB_BLOCKED }; // DB003
    if (typeof url !== 'string' || url.length > 2048 ||
        (body != null && (typeof body !== 'object' || Array.isArray(body))))
      return { ok: false, error: 'bad_params' };
    try { return { ok: true, data: await dscjDevices.payRequest(url, body) }; }
    catch (e) { return { ok: false, error: ipcErr(e) }; }
  });
  ipcMain.handle('dscj-llm-chat', async (event, cfg, messages) => {
    /* T638/T640: cfg/messages 结构与大小先验, 不原样转发任意结构 */
    if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg) ||
        !Array.isArray(messages) || !messages.length || messages.length > 50)
      return { ok: false, error: 'bad_params' };
    let total = 0;
    for (const msg of messages) {
      if (!msg || typeof msg !== 'object' ||
          !['system', 'user', 'assistant'].includes(msg.role) ||
          typeof msg.content !== 'string' || msg.content.length > 8000)
        return { ok: false, error: 'bad_params' };
      total += msg.content.length;
    }
    if (total > 60000) return { ok: false, error: 'messages_too_large' };
    try { return await dscjDevices.llmChat(
      { provider: String(cfg.provider || '').slice(0, 32),
        model: String(cfg.model || '').slice(0, 100),
        key: String(cfg.key || '').slice(0, 200) },
      messages.map(m => ({ role: m.role, content: m.content }))); }
    catch (e) { return { ok: false, error: ipcErr(e) }; }
  });
}

// ---- KDS 局域网自动发现: 收银与 KDS 同一数据库(点石成金.db 的 kds_local_* 表) ----
// KDS 开屏即用: UDP 17889 每2秒广播收银地址, KDS 连 HTTP 17888,
// 员工账号登录即发 token 直接进(无收银确认步骤, pair 仅兼容不产生事件)。
// 局域网 HTTP 只是通道: 订单/菜品/事件/设备/员工全读写同一 SQLite 库
// (db.js 的 kds* 方法)。端口占用/无网卡/库不可用只记日志(内存兜底), 不崩溃。
const dgram = require('dgram');
const kdsCrypto = require('crypto');
const KDS_UDP_PORT = 17889;
const KDS_HTTP_PORT = 17888;
let kdsPosId = '';
let kdsStoreName = '';
let kdsHttpServer = null;
let kdsUdpSocket = null;
let kdsUdpTimer = null;
let kdsHttpRetryTimer = null;
let kdsUdpRetryTimer = null;
let kdsLanStopping = false;
let kdsLanStarted = false;
let kdsLastLogAt = {};
const kdsMem = { orders: [], devices: new Map(), events: [], employees: new Map() }; // 仅库不可用时兜底, 正常路径走同库表
const kdsLoginFails = new Map(); // 登录限速: key -> 失败时间戳[](内存)
function kdsHashPin(pin, salt) {
  return kdsCrypto.scryptSync(String(pin), String(salt), 32).toString('hex');
}
// 登录校验走异步 scrypt(线程池并行), 不堵主进程; 集中登录不再串行排队
function kdsHashPinAsync(pin, salt) {
  return new Promise((resolve, reject) => {
    kdsCrypto.scrypt(String(pin), String(salt), 32, (e, key) => e ? reject(e) : resolve(key.toString('hex')));
  });
}
async function kdsVerifyPinAsync(pin, salt, expectedHash) {
  try {
    if (!salt || !expectedHash) return false;
    const got = Buffer.from(await kdsHashPinAsync(pin, salt), 'hex');
    const want = Buffer.from(String(expectedHash), 'hex');
    return got.length === want.length && kdsCrypto.timingSafeEqual(got, want);
  } catch (e) { return false; }
}
// 81: 挑战-应答登录(密码不上网)+令牌短期/绑设备/请求签名防重放。局域网HTTP无TLS的缓解, 非真HTTPS。
const KDS_LOGIN_ITER = 6000;
/* 组B nonce 持久化: 主路径走 db.auth_nonces(nonceConsume/nonceStore/
   nonceTake), 重启后重放也拒; 库不可用(内存兜底模式)才退回内存 Map。 */
const kdsChallenges = new Map(); // 兜底: nonce -> {empNo,deviceId,scope,exp}
const kdsSignNonces = new Map(); // 兜底: deviceId|nonce -> exp
function kdsNonceDb() {
  try {
    const db = kdsDb();
    return db && typeof db.nonceConsume === 'function' ? db : null;
  } catch (e) { return null; }
}
function kdsTokenHash(t) { return t ? kdsCrypto.createHash('sha256').update(String(t)).digest('hex') : ''; }
function kdsTokenExpired(d) {
  if (!d || !d.approved_at) return true;
  const ttl = d.station === 'waiter' ? 12 * 3600e3 : 24 * 3600e3;
  return Date.now() - (+d.approved_at || 0) > ttl;
}
function kdsPbkdf2Async(pin, saltHex) {
  return new Promise((resolve, reject) => {
    kdsCrypto.pbkdf2(String(pin), Buffer.from(String(saltHex), 'hex'), KDS_LOGIN_ITER, 32, 'sha256',
      (e, key) => e ? reject(e) : resolve(key.toString('hex')));
  });
}
function kdsGetEmployee(empNo) {
  const db = kdsDb(); let emp = null;
  if (db) { const r = db.kdsGetEmployee(empNo); if (r && r.ok) emp = r.employee; }
  if (!emp && kdsMem.employees.has(empNo)) emp = kdsMem.employees.get(empNo);
  return emp;
}
function kdsIssueChallenge(scope, empNo, deviceId) {
  const now = Date.now();
  const emp = kdsGetEmployee(empNo);
  const nonce = kdsCrypto.randomBytes(24).toString('hex');
  const payload = { empNo, deviceId, scope, exp: now + 2 * 60e3 };
  const ndb = kdsNonceDb();
  if (ndb) {
    const r = ndb.nonceStore('kds-challenge', nonce, JSON.stringify(payload), 2 * 60e3);
    if (!r || !r.ok) kdsLog('challenge落库失败，退回内存: ' + String((r && r.error) || 'unknown'));
    else return { ok: true, nonce,
      salt: emp && emp.login_salt ? emp.login_salt
        : kdsCrypto.createHmac('sha256', kdsPinCacheKey).update('dummy|' + empNo).digest('hex').slice(0, 32),
      iterations: KDS_LOGIN_ITER };
  }
  for (const [k, v] of kdsChallenges) if (v.exp < now) kdsChallenges.delete(k);
  kdsChallenges.set(nonce, payload);
  // 无此员工/未生成验证器也回同形盐, 不漏工号是否存在
  const salt = emp && emp.login_salt ? emp.login_salt
    : kdsCrypto.createHmac('sha256', kdsPinCacheKey).update('dummy|' + empNo).digest('hex').slice(0, 32);
  return { ok: true, nonce, salt, iterations: KDS_LOGIN_ITER };
}
function kdsEncryptToken(dkHex, nonce, token) {
  const dk = Buffer.from(dkHex, 'hex'), plain = Buffer.from(String(token), 'utf8');
  const enc = Buffer.alloc(plain.length);
  for (let i = 0; i < plain.length; i++) {
    if (i % 32 === 0) var ks = kdsCrypto.createHmac('sha256', dk)
      .update('token-enc|' + nonce + '|' + (i / 32)).digest();
    enc[i] = plain[i] ^ ks[i % 32];
  }
  const encHex = enc.toString('hex');
  const tag = kdsCrypto.createHmac('sha256', dk).update('token-tag|' + nonce + '|' + encHex).digest('hex');
  return { token_enc: encHex, token_tag: tag };
}
// 登录校验: 挑战proof优先; 明文password仅迁移期(该员工尚无login_key, 名册推送后自动关闭)
async function kdsLoginVerify(scope, body, req) {
  const empNo = String((body && body.emp_no) || '').trim().slice(0, 64);
  const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
  if (!empNo || !deviceId) return { error: 'missing emp_no/device_id', code: 400 };
  const ip = String((req.socket && req.socket.remoteAddress) || '');
  const rateKeys = [[ip + '|' + scope + '|' + empNo, 5], [ip, 20]];
  if (kdsLoginRateLimited(rateKeys)) return { error: 'rate_limited', code: 429 };
  const emp0 = kdsGetEmployee(empNo);
  const emp = (emp0 && emp0.disabled) ? null : emp0; // T029 停用员工不能登录, 不漏停用状态
  let ok = false, dk = '', nonce = '';
  if (body && body.proof && body.nonce) {
    nonce = String(body.nonce);
    let ch = null;
    const ndb = kdsNonceDb();
    if (ndb) {
      const r = ndb.nonceTake('kds-challenge', nonce); // 一次性取走即删, 重启也防重放
      if (r && r.ok && r.payload) { try { ch = JSON.parse(r.payload); } catch (e) {} }
    }
    if (!ch) {
      ch = kdsChallenges.get(nonce) || null;
      kdsChallenges.delete(nonce); // 内存兜底同样一次性消费
    }
    if (ch && ch.exp >= Date.now() && ch.scope === scope && ch.empNo === empNo
        && ch.deviceId === deviceId && emp && emp.login_key) {
      dk = emp.login_key;
      const expect = kdsCrypto.createHmac('sha256', Buffer.from(dk, 'hex'))
        .update(scope + '|' + empNo + '|' + deviceId + '|' + nonce).digest('hex');
      const got = String(body.proof);
      ok = got.length === expect.length
        && kdsCrypto.timingSafeEqual(Buffer.from(got), Buffer.from(expect));
    }
  } else if (body && body.password != null && String(body.password) !== '') {
    if (emp && emp.login_key) return { error: 'challenge_required', code: 400 };
    const password = String(body.password);
    ok = emp && emp.pin_hash && emp.salt ? await kdsVerifyPinAsync(password, emp.salt, emp.pin_hash)
      : (await kdsHashPinAsync(password, 'dscj-kds-dummy-salt'), false);
  } else return { error: 'missing proof/password', code: 400 };
  if (!ok) { kdsLoginFail(rateKeys); return { error: 'bad_credentials', code: 401 }; }
  const devSt = kdsDeviceStatus(deviceId);
  if (devSt && devSt.status === 'rejected') return { error: 'device_rejected', code: 403 };
  if (devSt && devSt.status === 'pending') return { error: 'device_pending', code: 403 };
  for (const [key] of rateKeys) kdsLoginFails.delete(key);
  return { ok: true, emp, empNo, deviceId, dk, nonce };
}
function kdsLoginTokenFields(v, token) {
  // 挑战登录: 令牌加密下发, 嗅探到也解不开; 迁移期明文登录才回明文令牌
  return v.dk ? kdsEncryptToken(v.dk, v.nonce, token) : { token };
}
// 名册推送 PIN 缓存: emp_no -> {fp,salt,pin_hash}; fp=HMAC(进程随机钥,PIN)只在内存,
// PIN 没变直接复用旧盐/哈希, 不再每3秒全员 scrypt 重哈希堵主进程
const kdsPinCache = new Map();
const kdsPinCacheKey = kdsCrypto.randomBytes(32);
function kdsPinFingerprint(empNo, pin) {
  return kdsCrypto.createHmac('sha256', kdsPinCacheKey).update(empNo + '\0' + String(pin)).digest('hex');
}
function kdsLoginRateLimited(keys) {
  const now = Date.now();
  for (const [key, limit] of keys) {
    const arr = (kdsLoginFails.get(key) || []).filter(t => now - t < 5 * 60 * 1000);
    kdsLoginFails.set(key, arr);
    if (arr.length >= limit) return true;
  }
  return false;
}
function kdsLoginFail(keys) {
  const now = Date.now();
  for (const [key] of keys) {
    const arr = (kdsLoginFails.get(key) || []).filter(t => now - t < 5 * 60 * 1000);
    arr.push(now);
    kdsLoginFails.set(key, arr);
  }
  if (kdsLoginFails.size > 500) { // 防内存涨: 清过期键
    for (const [k, arr] of kdsLoginFails) if (!arr.some(t => now - t < 5 * 60 * 1000)) kdsLoginFails.delete(k);
  }
}
function kdsLog(msg) {
  const now = Date.now();
  if (kdsLastLogAt[msg] && now - kdsLastLogAt[msg] < 60000) return; // 同类日志60秒一条, 不刷屏
  kdsLastLogAt[msg] = now;
  try { console.warn('[kds-lan] ' + msg); } catch (e) {}
}
function kdsDb() {
  try {
    if (!gotSingleLock) return null;
    const db = getDb();
    return db && typeof db.kdsSetState === 'function' ? db : null;
  } catch (e) { kdsLog('数据库不可用: ' + String((e && e.message) || e)); return null; }
}
function kdsEnsureIdentity(state) {
  try {
    if (state && !Array.isArray(state)) {
      if (state.pos_id) kdsPosId = String(state.pos_id);
      if (state.store_name) kdsStoreName = String(state.store_name);
    }
    const db = kdsDb();
    if (db && (!kdsPosId || !kdsStoreName)) {
      const meta = db.kdsGetMeta();
      if (meta && meta.ok) {
        if (!kdsPosId && meta.pos_id) kdsPosId = meta.pos_id;
        if (!kdsStoreName && meta.store_name) kdsStoreName = meta.store_name;
      }
    }
    if (!kdsPosId) kdsPosId = 'pos-' + kdsCrypto.randomBytes(8).toString('hex');
    if (db) db.kdsSetMeta(kdsPosId, kdsStoreName);
  } catch (e) { kdsLog('身份初始化失败: ' + String((e && e.message) || e)); }
  if (!kdsPosId) kdsPosId = 'pos-unknown';
  return { pos_id: kdsPosId, store_name: kdsStoreName };
}
const KDS_MEM_RANK = { pending: 0, new: 0, waiting: 0, queued: 0, cooking: 1, preparing: 1, making: 1, started: 1, done: 2, ready: 2, served: 3, completed: 3, cancelled: 3, canceled: 3, refunded: 3 };
function kdsMemSetOrders(state) {
  try {
    const orders = Array.isArray(state) ? state
      : (state && Array.isArray(state.orders) ? state.orders : null);
    if (!orders) return { checkedOut: 0, items: 0 };
    const next = JSON.parse(JSON.stringify(orders));
    const prevById = new Map(kdsMem.orders.map(o => [String(o.client_order_id != null ? o.client_order_id : o.id), o]));
    let items = 0;
    for (const o of next) {
      const prev = prevById.get(String(o.client_order_id != null ? o.client_order_id : o.id));
      if (prev) { // 内存兜底同样不让旧快照回退 KDS 已推进状态/催单数
        if ((prev.urge_count || 0) > 0 || prev.urged || prev.urgent || (o.urge_count || 0) > 0 || o.urged || o.urgent) {
          o.urge_count = Math.max(prev.urge_count || 0, o.urge_count || 0);
          if (prev.urged_at && !o.urged_at) o.urged_at = prev.urged_at;
          o.urgent = true; o.urged = true; // KDS页只认菜品data.urged, 重推不冲掉
          if (Array.isArray(o.items)) for (const it of o.items) {
            if (!it || typeof it !== 'object') continue;
            it.urged = true;
            it.data = Object.assign({}, (it.data && typeof it.data === 'object') ? it.data : {}, { urged: true });
          }
        }
        if (Array.isArray(o.items) && Array.isArray(prev.items)) {
          for (const it of o.items) {
            const pi = prev.items.find(x => String(x.client_item_id != null ? x.client_item_id : x.id)
              === String(it.client_item_id != null ? it.client_item_id : it.id));
            if (pi && KDS_MEM_RANK[pi.status] != null && KDS_MEM_RANK[it.status || 'pending'] != null
              && KDS_MEM_RANK[pi.status] > KDS_MEM_RANK[it.status || 'pending']) it.status = pi.status;
          }
        }
      }
      if (Array.isArray(o.items)) items += o.items.length;
    }
    const nextIds = new Set(next.map(o => String(o.client_order_id != null ? o.client_order_id : o.id)));
    const checkedOut = kdsMem.orders.filter(o => !nextIds.has(String(o.client_order_id != null ? o.client_order_id : o.id))).length;
    kdsMem.orders = next;
    return { checkedOut, items };
  } catch (e) { return { checkedOut: 0, items: 0 }; }
}
function kdsFindMemOrder(oid) {
  return kdsMem.orders.find(o => o && String(o.client_order_id != null ? o.client_order_id : o.id) === oid) || null;
}
function kdsQueueMemEvent(ev) { kdsMem.events.push(Object.assign({ ts: Date.now() }, ev)); }
function kdsDeviceStatus(deviceId) {
  const id = String(deviceId || '');
  const db = kdsDb();
  if (db) {
    const r = db.kdsGetDevice(id);
    if (r && r.ok && r.device) return r.device; // approved/rejected 以同库表为准
  }
  if (kdsMem.devices.has(id)) return kdsMem.devices.get(id);
  return null;
}
function kdsDeviceByToken(token) {
  if (!token) return null;
  const db = kdsDb();
  if (db) {
    const r = db.kdsDeviceByToken(token);
    if (r && r.ok && r.device) return kdsTokenExpired(r.device) ? null : r.device;
  }
  const hash = kdsTokenHash(token);
  for (const d of kdsMem.devices.values()) {
    if (d.status === 'approved' && d.token_hash && d.token_hash === hash)
      return kdsTokenExpired(d) ? null : d;
  }
  return null;
}
function kdsBroadcastAddrs() {
  const set = new Set(['255.255.255.255']);
  try {
    const ifs = _os.networkInterfaces() || {};
    for (const name of Object.keys(ifs)) {
      for (const a of ifs[name] || []) {
        if (!a || a.internal || (a.family !== 'IPv4' && a.family !== 4)) continue;
        const ip = String(a.address || '').split('.').map(Number);
        const mask = String(a.netmask || '').split('.').map(Number);
        if (ip.length !== 4 || mask.length !== 4 || ip.some(isNaN) || mask.some(isNaN)) continue;
        set.add(ip.map((v, i) => (v | (~mask[i] & 255)) & 255).join('.'));
      }
    }
  } catch (e) { kdsLog('读取网卡失败: ' + String((e && e.message) || e)); }
  return Array.from(set);
}
function kdsSendBroadcast() {
  if (!kdsUdpSocket || kdsLanStopping) return;
  kdsEnsureIdentity();
  const payload = Buffer.from(JSON.stringify({
    type: 'dscj-pos', v: 1, pos_id: kdsPosId,
    store_name: kdsStoreName, http_port: KDS_HTTP_PORT, mm_role: (typeof mmRole === 'function' ? mmRole() : 'host')
  }), 'utf8');
  for (const addr of kdsBroadcastAddrs()) {
    try {
      kdsUdpSocket.send(payload, KDS_UDP_PORT, addr, (err) => {
        if (err) kdsLog('UDP广播失败 ' + addr + ': ' + err.message);
      });
    } catch (e) { kdsLog('UDP广播失败 ' + addr + ': ' + String((e && e.message) || e)); }
  }
}
function kdsStartUdp() {
  if (kdsUdpSocket || kdsLanStopping) return;
  try {
    const sock = dgram.createSocket({ type: 'udp4', reuseAddr: true });
    kdsUdpSocket = sock;
    sock.on('error', (err) => {
      kdsLog('UDP套接字错误: ' + String((err && err.message) || err));
      try { sock.close(); } catch (e) {}
      if (kdsUdpSocket === sock) kdsUdpSocket = null;
      if (kdsUdpTimer) { clearInterval(kdsUdpTimer); kdsUdpTimer = null; }
      if (!kdsLanStopping && !kdsUdpRetryTimer) {
        kdsUdpRetryTimer = setTimeout(() => { kdsUdpRetryTimer = null; kdsStartUdp(); }, 15000);
        if (kdsUdpRetryTimer.unref) kdsUdpRetryTimer.unref();
      }
    });
    // 发送套接字绑临时端口, 不占用 KDS 在同机监听的 17889
    sock.bind(() => {
      try { sock.setBroadcast(true); } catch (e) { kdsLog('setBroadcast失败: ' + e.message); }
      kdsSendBroadcast();
      if (kdsUdpTimer) clearInterval(kdsUdpTimer);
      kdsUdpTimer = setInterval(kdsSendBroadcast, 2000);
      if (kdsUdpTimer.unref) kdsUdpTimer.unref();
    });
  } catch (e) {
    kdsUdpSocket = null;
    kdsLog('UDP启动失败: ' + String((e && e.message) || e));
  }
}
function kdsHttpSend(res, code, obj) {
  try {
    const body = JSON.stringify(obj);
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Device-Id, X-Ts, X-Nonce, X-Sign',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Max-Age': '86400',
      'Cache-Control': 'no-store',
      'Vary': 'Origin'
    };
    const acao = lanCorsOrigin(res._dscjReq); // T658 不再 *, 只回显同源/file/null
    if (acao) headers['Access-Control-Allow-Origin'] = acao;
    res.writeHead(code, headers);
    res.end(body);
  } catch (e) {}
}
function kdsReadBody(req) {
  if (req._bodyCache !== undefined) return Promise.resolve(req._bodyCache);
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 1024 * 1024) { reject(new Error('body_too_large')); try { req.destroy(); } catch (e) {} }
    });
    req.on('end', () => {
      req._rawBody = data;
      if (!data) { req._bodyCache = {}; return resolve({}); }
      try { req._bodyCache = JSON.parse(data); resolve(req._bodyCache); }
      catch (e) { reject(new Error('bad_json')); }
    });
    req.on('error', reject);
  });
}
// 81: 请求签名鉴权(令牌不上网): HMAC(sha256(token), method\npath\nts\nnonce\nbody), nonce防重放+设备绑定+过期
async function kdsAuthDevice(req, fullPath) {
  const h = req.headers || {};
  const deviceId = String(h['x-device-id'] || '').trim().slice(0, 128);
  const ts = String(h['x-ts'] || ''), nonce = String(h['x-nonce'] || '').slice(0, 64);
  const sign = String(h['x-sign'] || '');
  if (!deviceId || !ts || !nonce || !sign) return null;
  if (Math.abs(Date.now() - (+ts || 0)) > 10 * 60e3) return null;
  const device = kdsDeviceStatus(deviceId);
  if (!device || device.status !== 'approved' || !device.token_hash || kdsTokenExpired(device)) return null;
  let raw = '';
  if (req.method === 'POST') { await kdsReadBody(req); raw = req._rawBody || ''; }
  const expect = kdsCrypto.createHmac('sha256', Buffer.from(device.token_hash, 'hex'))
    .update(req.method + '\n' + fullPath + '\n' + ts + '\n' + nonce + '\n' + raw).digest('hex');
  if (sign.length !== expect.length
      || !kdsCrypto.timingSafeEqual(Buffer.from(sign), Buffer.from(expect))) return null;
  const now = Date.now(), key = deviceId + '|' + nonce;
  const ndb = kdsNonceDb();
  if (ndb) {
    const r = ndb.nonceConsume('kds-sign', key, 600000); // 落库原子消费, 重启后重放也拒
    if (!r || !r.ok) return null;
    return device;
  }
  for (const [k, exp] of kdsSignNonces) if (exp < now) kdsSignNonces.delete(k);
  if (kdsSignNonces.has(key)) return null; // 重放(内存兜底)
  kdsSignNonces.set(key, now + 10 * 60e3);
  return device;
}

// ---- 聚合支付(服务员结账): 配置只放收银机本地 userData/pay-channel.json, 商家/服务员界面不显示商户号密钥 ----
// 配置示例: {"provider":"聚合通道名","api_base":"https://通道域名","merchant_id":"商家商户号","api_key":"密钥","notify_url":"https://公网回调地址/pay/notify"}
// 通道接口约定(按所选通道文档对接时在此适配): POST {api_base}/pay/create {merchant_id,out_trade_no,amount_fen,subject,notify_url,auth_code?} -> {ok,qr_image_url?,code_url?,trade_no?,status?}
//                                             POST {api_base}/pay/query  {merchant_id,out_trade_no} -> {ok,status:"paid|pending|closed",trade_no?}
// 签名: HMAC-SHA256(api_key, JSON.stringify(body)) 放 x-sign 头; 回调同法验签。无配置一律 pay_not_configured, 不假装收款。
function payCfg(){ try { const f=path.join(app.getPath('userData'),'pay-channel.json');
  const c=JSON.parse(fs.readFileSync(f,'utf8'));
  if(c&&c.api_base&&c.merchant_id&&c.api_key)return c; } catch(e){}
  if(process.env.DSCJ_PAY_MOCK==='1')return {provider:'mock',mock:true,merchant_id:'mock',api_key:'mock'};
  return null; }
async function payChannelCall(cfg,route,body){
  if(cfg.mock){ if(route==='/pay/create')return {ok:true,status:body.auth_code?'paid':'pending',amount_fen:body.amount_fen,
      qr_image_url:'',code_url:'MOCK-PAY:'+body.out_trade_no,trade_no:'MOCK'+Date.now()};
    return {ok:true,status:'paid',trade_no:'MOCK'}; }
  /* 审计189 SSRF: 不再用原生 fetch 直连配置地址(可填内网 http、跟随重定向
     把签名请求带去内网)。复用 devices.httpsPostJson: 只许 https 公网地址,
     DNS 全量校验+钉 IP 防重绑定, 端口白名单, 3xx 拒绝不跟随。 */
  if(!['/pay/create','/pay/query'].includes(route))throw new Error('channel_bad_route');
  let base;
  try{ base=new URL(String(cfg.api_base||'')); }catch(e){ throw new Error('channel_bad_api_base'); }
  if(base.search||base.hash||base.username||base.password)throw new Error('channel_bad_api_base');
  if(!dscjDevices||!dscjDevices.httpsPostJson)throw new Error('channel_unavailable');
  const payload=JSON.stringify(body);
  const sign=kdsCrypto.createHmac('sha256',String(cfg.api_key)).update(payload).digest('hex');
  const url=String(cfg.api_base).replace(/\/+$/,'')+route;
  const r=await dscjDevices.httpsPostJson(url,body,{'x-sign':sign},15000);
  const d=(r&&r.data)||{};
  if(!r||r.status<200||r.status>=300||d.ok===false)throw new Error('channel_'+(d.error||(r&&r.status)||'bad_response'));
  return d; }
// 通道回报金额(分): 认 amount_fen/amountFen/totalFen/payAmountFen(分) 与 amount/totalAmount/payAmount(元);
// 未回报返回 null(同主收银口径: 回报了必须与订单一致, 没回报不凭空拒绝真通道)
function payAmountFen(d){ if(!d)return null;
  let v=d.amount_fen!=null?d.amount_fen:d.amountFen!=null?d.amountFen
    :d.totalFen!=null?d.totalFen:d.payAmountFen!=null?d.payAmountFen:null;
  if(v!=null&&isFinite(+v))return Math.round(+v);
  v=d.amount!=null?d.amount:d.totalAmount!=null?d.totalAmount
    :d.payAmount!=null?d.payAmount:null;
  if(v!=null&&isFinite(+v))return Math.round(+v*100);
  return null; }

// ---- 服务员端权限/校验: 权限以收银快照里的人员角色为准(快照每3秒由收银推), 快照缺失时按职位默认(同人员模块角色默认) ----
function waiterSnap(db) {
  const r = db && db.waiterGetSnapshot ? db.waiterGetSnapshot() : null;
  return { snap: (r && r.snapshot) || {}, updated_at: (r && r.updated_at) || 0 };
}
function waiterPermsFor(empNo, snap, title) {
  const list = (snap && snap.employees) || [];
  const e = list.find(x => String(x.emp_no) === String(empNo || ''));
  if (e && e.perms) return { name: e.name || '', title: e.title || title || '', perms: e.perms,
    limits: e.limits || {}, areas: e.areas || [], tables: e.tables || [] };
  const t = String(title || (e && e.title) || '');
  const all = { order: true, checkout: true, returnDish: true, discount: true, giftDish: true, freeBill: true };
  if (/店长|老板|经理|主管/.test(t)) return { name: (e && e.name) || '', title: t, perms: all, limits: {}, areas: [], tables: [] };
  if (/收银/.test(t)) return { name: (e && e.name) || '', title: t,
    perms: { order: true, checkout: true, returnDish: false, discount: true, giftDish: false, freeBill: false },
    limits: {}, areas: [], tables: [] };
  return { name: (e && e.name) || '', title: t,
    perms: { order: true, checkout: false, returnDish: false, discount: false, giftDish: false, freeBill: false },
    limits: {}, areas: [], tables: [] };
}
function waiterScopeOk(info, table) {
  /* 96: AND 口径——指定桌台非空只许这些桌, 负责区域非空只许区内,
     两者都设须同时满足(旧 OR 口径设了桌台仍能操作全区/设了区域仍能操作区外指定桌);
     都空=全店可操作 */
  const areas = (info && info.areas) || [], tables = (info && info.tables) || [];
  if (tables.length && !tables.map(String).includes(String(table && table.id))) return false;
  if (areas.length && !areas.map(String).includes(String((table && table.area) || ''))) return false;
  return true;
}
const WAITER_RETURN_REASONS = ['客人不要了', '点错菜', '上错菜', '菜品质量问题', '等太久', '重复下单', '其他'];
// 校验并净化一单菜: 价格/菜名/沽清一律按收银快照, 不信手机传的价格
function waiterSanitizeItems(snap, rawItems) {
  const dishes = {}; (snap.dishes || []).forEach(d => { dishes[String(d.id)] = d; });
  const items = [];
  for (const raw of (Array.isArray(rawItems) ? rawItems : []).slice(0, 200)) {
    const d = dishes[String((raw && raw.dishId) || '')];
    if (!d) return { error: 'dish_not_found', dish: String((raw && raw.name) || '') };
    if (d.soldout) return { error: 'soldout', dish: d.name };
    const qty = Math.max(1, Math.min(99, Math.round(+raw.qty || 1)));
    let price = +d.price || 0, name = d.name;
    const spec = String(raw.spec || '');
    if (spec) {
      const sp = { '小份': d.specSmall, '中份': d.specMid, '大份': d.specLarge }[spec];
      if (!(+sp > 0)) return { error: 'bad_spec', dish: d.name };
      price = +sp; name = d.name + '（' + spec + '）';
    }
    items.push({ key: String(raw.key || '').replace(/[^A-Za-z0-9_|:\-]/g, '').slice(0, 80) || undefined,
      dishId: d.id, name, price: Math.round(price * 100) / 100, qty,
      cat: d.cat || '', spec, note: String(raw.note || '').slice(0, 200), waitCall: !!raw.waitCall });
  }
  if (!items.length) return { error: 'empty_items' };
  return { items };
}

/* T412: 档口服务端过滤。device.station 为档口名(热菜/凉菜/吧台等)时只下发本档口菜,
   未分档口(station 空)菜各屏可见(旧单不消失); station 空/全部=全单(旧客户端兼容) */
function kdsStationOf(it) {
  return String((it && (it.station || (it.data && it.data.station))) || '');
}
function kdsStationScope(device) {
  const st = String((device && device.station) || '').trim();
  return (!st || st === '全部' || st === 'all' || st === 'waiter') ? '' : st;
}
function kdsFilterOrdersByStation(orders, station) {
  if (!station) return orders;
  const out = [];
  for (const o of orders || []) {
    if (!o || !Array.isArray(o.items)) { out.push(o); continue; }
    const items = o.items.filter(it => { const s2 = kdsStationOf(it); return !s2 || s2 === station; });
    if (!items.length) continue;
    const copy = Object.assign({}, o, { items });
    for (const k of Object.keys(copy))
      if (k !== 'items' && Array.isArray(copy[k]) && copy[k].length && copy[k][0]
          && typeof copy[k][0] === 'object' && ('client_item_id' in copy[k][0] || 'station' in copy[k][0]))
        copy[k] = items;
    out.push(copy);
  }
  return out;
}
async function kdsHttpHandler(req, res) {
  try {
    res._dscjReq = req;
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    /* T658/T659: 跨站/重绑定防护; /pay/notify 是支付通道公网回调(域名 Host)
       靠 HMAC 签名验, 不走局域网 Host/Origin 规则。 */
    if (pathname !== '/pay/notify' && !lanGuardOk(req))
      return kdsHttpSend(res, 403, { ok: false, error: 'forbidden_origin' });
    if (req.method === 'OPTIONS') return kdsHttpSend(res, 200, { ok: true });
    kdsEnsureIdentity();

    if (req.method === 'POST' && pathname === '/pay/notify') {
      const cfg = payCfg();
      if (!cfg || cfg.mock) return kdsHttpSend(res, 503, { ok: false, error: 'pay_not_configured' });
      const body = await kdsReadBody(req);
      const sign = String(req.headers['x-sign'] || '');
      const expect = kdsCrypto.createHmac('sha256', String(cfg.api_key)).update(JSON.stringify(body)).digest('hex');
      if (!sign || sign.length !== expect.length ||
          !kdsCrypto.timingSafeEqual(Buffer.from(sign), Buffer.from(expect)))
        return kdsHttpSend(res, 401, { ok: false, error: 'bad_sign' });
      const db2 = kdsDb();
      if (body.status === 'paid') {
        if (!db2 || !db2.waiterPayMarkPaid)
          return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
        const mr = db2.waiterPayMarkPaid(String(body.out_trade_no || ''),
          String(body.trade_no || ''), payAmountFen(body));
        if (!mr || !mr.ok) { // 孤儿回调/金额不一致: 不确认收款, 回非200让通道重试, 异常已落事件
          kdsLog('支付回调未确认: ' + String((mr && mr.error) || 'unknown') + ' ' + String(body.out_trade_no || ''));
          return kdsHttpSend(res, mr && mr.error === 'order_not_found' ? 404 : 409,
            { ok: false, error: (mr && mr.error) || 'mark_paid_failed' });
        }
      }
      return kdsHttpSend(res, 200, { ok: true });
    }
    // ---- 服务员点餐网页版(iOS免费PWA): 同一局域网服务, 员工工号登录, 连收银同一数据库 ----
    if (pathname === '/waiter' || pathname.startsWith('/waiter/')) {
      const fsW = require('fs'); const pathW = require('path');
      const sendFile = (file, type) => { try { const _hs2 = (file === 'waiter.html') ? initHotState() : null;
        const buf = fsW.readFileSync(_hs2 && _hs2.waiterPath ? _hs2.waiterPath : pathW.join(__dirname, file));
        res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }); res.end(buf); }
        catch (e) { kdsHttpSend(res, 404, { ok: false, error: 'not_found' }); } };
      if (req.method === 'GET' && (pathname === '/waiter' || pathname === '/waiter/index.html')) return sendFile('waiter.html', 'text/html; charset=utf-8');
      if (req.method === 'GET' && pathname === '/waiter/manifest.webmanifest') {
        res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'no-cache' });
        return res.end(JSON.stringify({ name: '服务员点餐', short_name: '服务员点餐', start_url: '/waiter', scope: '/waiter',
          display: 'standalone', orientation: 'portrait', lang: 'zh-CN', background_color: '#141519', theme_color: '#141519',
          icons: [{ src: '/waiter/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
                  { src: '/waiter/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] })); }
      const iconM = /^\/waiter\/(icon-(?:180|192|512)\.png)$/.exec(pathname);
      if (req.method === 'GET' && iconM) return sendFile(iconM[1], 'image/png');
      if (req.method === 'GET' && pathname === '/waiter/sw.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
        return res.end("var C='waiter-v2';self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['/waiter'])}).then(function(){return self.skipWaiting()}))});"
          + "self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});"
          + "self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;"
          + "e.respondWith(fetch(e.request).catch(function(){return caches.match('/waiter')}))});");
      }
      if (req.method === 'POST' && pathname === '/waiter/login-challenge') {
        const body = await kdsReadBody(req);
        const empNo = String((body && body.emp_no) || '').trim().slice(0, 64);
        const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
        if (!empNo || !deviceId) return kdsHttpSend(res, 400, { ok: false, error: 'missing emp_no/device_id' });
        return kdsHttpSend(res, 200, kdsIssueChallenge('waiter', empNo, deviceId));
      }
      if (req.method === 'POST' && pathname === '/waiter/login') {
        const body = await kdsReadBody(req);
        const v = await kdsLoginVerify('waiter', body, req);
        if (!v.ok) return kdsHttpSend(res, v.code, { ok: false, error: v.error });
        const db = kdsDb();
        const token = kdsCrypto.randomBytes(32).toString('hex');
        if (db) db.kdsApproveDevice(v.deviceId, '服务员手机', token, v.empNo, 'waiter');
        kdsMem.devices.set(v.deviceId, { device_id: v.deviceId, name: '服务员手机',
          token_hash: kdsTokenHash(token), status: 'approved',
          emp_no: v.empNo, station: 'waiter', approved_at: Date.now(), updated_at: Date.now() });
        const _wi = waiterPermsFor(v.empNo, waiterSnap(db).snap, v.emp.title);
        return kdsHttpSend(res, 200, Object.assign({ ok: true, store_name: kdsStoreName,
          employee: { emp_no: v.emp.emp_no, name: v.emp.name || _wi.name, title: v.emp.title || _wi.title,
            perms: _wi.perms, limits: _wi.limits, areas: _wi.areas, tables: _wi.tables } },
          kdsLoginTokenFields(v, token)));
      }
      const device = await kdsAuthDevice(req, pathname + url.search);
      if (!device || device.station !== 'waiter')
        return kdsHttpSend(res, 401, { ok: false, error: 'unauthorized' });
      const db = kdsDb();
      if (req.method === 'POST' && pathname === '/waiter/logout') {
        // T365: 服务端注销本设备 token, 旧 token 立即失效(复制走的也一样)
        if (db && db.kdsRevokeDeviceToken) db.kdsRevokeDeviceToken(device.device_id);
        const _m = kdsMem.devices.get(device.device_id);
        if (_m) { _m.token = ''; _m.token_hash = ''; }
        return kdsHttpSend(res, 200, { ok: true });
      }
      if (req.method === 'GET' && pathname === '/waiter/menu') {
        const { snap, updated_at } = waiterSnap(db);
        const info = waiterPermsFor(device.emp_no, snap, '');
        return kdsHttpSend(res, 200, { ok: true, store_name: kdsStoreName, snapshot_at: updated_at,
          mode: snap.mode || '',
          tables: (snap.tables || []).filter(t => waiterScopeOk(info, t)), /* 103: 只读负责区域桌台 */
          cats: snap.cats || [],
          dishes: snap.dishes || [], noteGroups: snap.noteGroups || [],
          channel: { lan: true, cloud: false },
          me: { emp_no: device.emp_no || '', name: info.name, title: info.title,
            perms: info.perms, limits: info.limits, areas: info.areas, tables: info.tables } });
      }
      if (req.method === 'GET' && pathname === '/waiter/op-status') {
        const ids = String(url.searchParams.get('ids') || '').split(',').filter(Boolean);
        if (!db || !db.waiterOpStatus) return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
        return kdsHttpSend(res, 200, db.waiterOpStatus(ids, device.emp_no || '')); /* 103: 只查本人单 */
      }
      if (req.method === 'POST' && pathname === '/waiter/op') {
        const body = await kdsReadBody(req);
        if (!db || !db.waiterOpAdd) return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
        const type = String((body && body.type) || '');
        const opId = String((body && body.op_id) || '').replace(/[^A-Za-z0-9_\-]/g, '').slice(0, 80);
        if (!opId) return kdsHttpSend(res, 400, { ok: false, error: 'missing op_id' });
        const { snap } = waiterSnap(db);
        const info = waiterPermsFor(device.emp_no, snap, '');
        const table = (snap.tables || []).find(t => String(t.id) === String((body && body.table_id) || ''));
        if (!table) return kdsHttpSend(res, 400, { ok: false, error: 'table_not_found' });
        if (!waiterScopeOk(info, table)) return kdsHttpSend(res, 403, { ok: false, error: 'area_not_assigned' });
        const _needMap = { order: 'order', open: 'order', 'delete-new': 'order', urge: 'order',
          wait: 'order', call: 'order', move: 'order', return: 'returnDish', 'checkout-record': 'checkout' };
        const need = Object.prototype.hasOwnProperty.call(_needMap,type) ? _needMap[type] : null;
        if (!need) return kdsHttpSend(res, 400, { ok: false, error: 'bad_type' });
        if (!info.perms[need]) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: need });
        const base = { op_id: opId, type, table_id: table.id, table_name: table.name,
          emp_no: device.emp_no || '', emp_name: info.name || '', device_id: device.device_id };
        if (type === 'order') {
          const chk = waiterSanitizeItems(snap, body.items);
          if (chk.error) return kdsHttpSend(res, 409, { ok: false, error: chk.error, dish: chk.dish || '' });
          const r = db.waiterAddOrder({ client_order_id: opId, table_id: table.id, table_name: table.name,
            items: chk.items, people: Math.max(0, Math.min(999, parseInt(body.people, 10) || 0)),
            order_note: String(body.order_note || '').slice(0, 200),
            emp_no: base.emp_no, emp_name: base.emp_name, device_id: device.device_id });
          return kdsHttpSend(res, r.ok ? 200 : 500, r);
        }
        let payload = {};
        if (type === 'open') payload = { people: Math.max(1, Math.min(999, parseInt(body.people, 10) || 1)) };
        else if (type === 'return') {
          const reason = String(body.reason || '').slice(0, 60);
          if (!body.item_key) return kdsHttpSend(res, 400, { ok: false, error: 'missing item_key' });
          if (!reason) return kdsHttpSend(res, 400, { ok: false, error: 'missing reason', reasons: WAITER_RETURN_REASONS });
          payload = { item_key: String(body.item_key).slice(0, 80), reason,
            qty: Math.max(0, Math.min(99, Math.round(+body.qty || 0))) };
        } else if (type === 'delete-new' || type === 'urge' || type === 'wait' || type === 'call') {
          payload = { item_key: String(body.item_key || '').slice(0, 80), on: body.on !== false };
          if (type === 'delete-new' && !payload.item_key)
            return kdsHttpSend(res, 400, { ok: false, error: 'missing item_key' });
        } else if (type === 'move') {
          const dest = (snap.tables || []).find(t => String(t.id) === String(body.to_table_id || ''));
          if (!dest) return kdsHttpSend(res, 400, { ok: false, error: 'dest_not_found' });
          if (String(dest.id) === String(table.id) || dest.status === 'busy')
            return kdsHttpSend(res, 409, { ok: false, error: 'dest_busy', dish: dest.name });
          if (!waiterScopeOk(info, dest)) return kdsHttpSend(res, 403, { ok: false, error: 'area_not_assigned' });
          payload = { to_table_id: dest.id, to_table_name: dest.name };
        } else if (type === 'checkout-record') {
          const method = body.method === 'scan' ? 'scan' : 'cash';
          const amount = Math.round((+table.amount || 0) * 100) / 100;
          if (!(amount > 0)) return kdsHttpSend(res, 400, { ok: false, error: 'amount_zero' });
          let discPct = Math.round(+body.discount_pct || 100);
          if (discPct < 1 || discPct > 100) discPct = 100;
          const discAmt = Math.round(amount * (100 - discPct)) / 100;
          if (discPct < 100) {
            if (!info.perms.discount) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: 'discount' });
            const lim = info.limits || {};
            if (lim.discMin != null && discPct < +lim.discMin)
              return kdsHttpSend(res, 403, { ok: false, error: 'discount_over_limit', limit: +lim.discMin });
            if (lim.discAmt != null && discAmt > +lim.discAmt + 0.001)
              return kdsHttpSend(res, 403, { ok: false, error: 'discount_amt_over_limit', limit: +lim.discAmt });
          }
          const payable = Math.round((amount - discAmt) * 100) / 100;
          const received = method === 'cash'
            ? Math.round((+body.received || 0) * 100) / 100 : payable;
          if (method === 'cash' && !(received >= payable - 0.001))
            return kdsHttpSend(res, 400, { ok: false, error: 'cash_insufficient', payable, received });
          if (table.waiterPaid) return kdsHttpSend(res, 409, { ok: false, error: 'already_recorded' }); // T388
          payload = { method, amount, discount_pct: discPct, discount_amt: discAmt, payable, received,
            opened_at: String(table.openedAt || '') };
        }
        const r = db.waiterOpAdd(Object.assign({}, base, { payload }));
        return kdsHttpSend(res, r.ok ? 200 : (r.error === 'already_recorded' ? 409 : 500), r);
      }
      if (req.method === 'POST' && pathname === '/waiter/order') {
        const body = await kdsReadBody(req);
        if (!body || !body.table_id || !Array.isArray(body.items) || !body.items.length)
          return kdsHttpSend(res, 400, { ok: false, error: 'missing table_id/items' });
        if (!db || !db.waiterAddOrder) return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
        const { snap } = waiterSnap(db);
        const info = waiterPermsFor(device.emp_no, snap, '');
        if (!info.perms.order) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: 'order' });
        const table = (snap.tables || []).find(t => String(t.id) === String(body.table_id));
        if (!table) return kdsHttpSend(res, 400, { ok: false, error: 'table_not_found' });
        if (!waiterScopeOk(info, table)) return kdsHttpSend(res, 403, { ok: false, error: 'area_not_assigned' });
        const chk = waiterSanitizeItems(snap, body.items);
        if (chk.error) return kdsHttpSend(res, 409, { ok: false, error: chk.error, dish: chk.dish || '' });
        const r = db.waiterAddOrder({ client_order_id: String(body.client_order_id || ('waiter-' + Date.now())),
          table_id: table.id, table_name: table.name, items: chk.items,
          people: Math.max(0, Math.min(999, parseInt(body.people, 10) || 0)),
          order_note: String(body.order_note || '').slice(0, 200),
          emp_no: device.emp_no || '', emp_name: info.name || '', device_id: device.device_id });
        return kdsHttpSend(res, r.ok ? 200 : 500, r);
      }

      if (req.method === 'POST' && pathname === '/waiter/pay/create') {
        const body = await kdsReadBody(req);
        const _pinfo = waiterPermsFor(device.emp_no, waiterSnap(db).snap, '');
        if (!_pinfo.perms.checkout) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: 'checkout' });
        const cfg = payCfg();
        if (!cfg) return kdsHttpSend(res, 503, { ok: false, error: 'pay_not_configured' });
        const snap = ((db && db.waiterGetSnapshot && db.waiterGetSnapshot().snapshot) || {});
        const tbl = (snap.tables || []).find(t => String(t.id) === String(body.table_id || ''));
        if (!tbl) return kdsHttpSend(res, 400, { ok: false, error: 'table_not_found' });
        if (!waiterScopeOk(_pinfo, tbl)) return kdsHttpSend(res, 403, { ok: false, error: 'area_not_assigned' });
        /* 95: 支付通道按折后收款, 折扣权限/上限与 checkout-record 同口径 */
        const _amtYuan = Math.round((+tbl.amount || 0) * 100) / 100;
        let _discPct = Math.round(+body.discount_pct || 100);
        if (_discPct < 1 || _discPct > 100) _discPct = 100;
        const _discAmt = Math.round(_amtYuan * (100 - _discPct)) / 100;
        if (_discPct < 100) {
          if (!_pinfo.perms.discount) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: 'discount' });
          const _lim = _pinfo.limits || {};
          if (_lim.discMin != null && _discPct < +_lim.discMin)
            return kdsHttpSend(res, 403, { ok: false, error: 'discount_over_limit', limit: +_lim.discMin });
          if (_lim.discAmt != null && _discAmt > +_lim.discAmt + 0.001)
            return kdsHttpSend(res, 403, { ok: false, error: 'discount_amt_over_limit', limit: +_lim.discAmt });
        }
        const amountFen = Math.round(_amtYuan * _discPct);
        if (amountFen <= 0) return kdsHttpSend(res, 400, { ok: false, error: 'amount_zero' });
        /* T379 本桌已记账(waiterPaid)不许再建支付单重复收款, 待收银确认结账 */
        if (tbl.waiterPaid)
          return kdsHttpSend(res, 409, { ok: false, error: 'already_paid',
            amount_fen: amountFen, table_name: tbl.name, status: 'paid' });
        /* 97: 幂等键定单号, 连点/重试同键只建一笔待支付单;
           无键/异键/异服务员同桌已有 pending 时库层复用该单(见 db waiterPayCreate) */
        const _idem = String(body.idem_key || '').slice(0, 120);
        let outNo = _idem
          ? 'DSCJW' + kdsCrypto.createHash('sha256')
              .update(device.emp_no + '|' + _idem).digest('hex')
              .slice(0, 24).toUpperCase()
          : 'DSCJ' + Date.now().toString(36).toUpperCase()
            + kdsCrypto.randomBytes(4).toString('hex').toUpperCase();
        // 先落支付记录再调通道: 落库失败/无库一律中止, 绝不先付后记
        if (!db || !db.waiterPayCreate)
          return kdsHttpSend(res, 503, { ok: false, error: 'pay_record_failed' });
        const rec0 = db.waiterPayCreate({ out_trade_no: outNo, table_id: tbl.id,
          table_name: tbl.name, amount_fen: amountFen, channel: cfg.provider || '',
          emp_no: device.emp_no || '',
          json: { device_id: device.device_id || '', discount_pct: _discPct,
            amount_yuan: _amtYuan, idem_key: _idem,
            opened_at: String(tbl.openedAtISO || tbl.openedAt || '') } });
        /* T379 同桌同开台周期已付同额: 库层拦截, 不调通道、不新建 pending */
        if (rec0 && rec0.error === 'already_paid')
          return kdsHttpSend(res, 409, { ok: false, error: 'already_paid',
            out_trade_no: rec0.out_trade_no || '', amount_fen: rec0.amount_fen,
            table_name: tbl.name, status: 'paid' });
        if (!rec0 || !rec0.ok)
          return kdsHttpSend(res, 500, { ok: false, error: 'pay_record_failed', out_trade_no: outNo });
        /* 97: 复用了同桌已有 pending 单时以其单号为准调通道出码(同额);
           金额不一致=桌上已有另一笔待支付, 拒绝第二笔, 不调通道、不新建 */
        if (rec0.out_trade_no) outNo = String(rec0.out_trade_no);
        if (rec0.amount_fen !== amountFen)
          return kdsHttpSend(res, 409, { ok: false,
            error: rec0.reused_pending ? 'pay_pending_exists' : 'pay_amount_changed',
            out_trade_no: outNo, amount_fen: rec0.amount_fen, status: rec0.status || 'pending' });
        if (rec0.duplicate && rec0.status === 'paid')
          return kdsHttpSend(res, 200, { ok: true, duplicate: true,
            out_trade_no: outNo, amount_fen: amountFen, discount_pct: _discPct,
            table_name: tbl.name, status: 'paid' });
        try {
          const d = await payChannelCall(cfg, '/pay/create', { merchant_id: cfg.merchant_id,
            out_trade_no: outNo, amount_fen: amountFen,
            subject: (kdsStoreName || '点食成金') + ' ' + tbl.name,
            notify_url: cfg.notify_url || '', auth_code: String(body.auth_code || '') || undefined });
          if (d.status === 'paid') {
            const mr = db.waiterPayMarkPaid(outNo, d.trade_no || '', payAmountFen(d));
            if (!mr || !mr.ok) return kdsHttpSend(res, 409, { ok: false,
              error: (mr && mr.error) || 'mark_paid_failed', out_trade_no: outNo,
              amount_fen: amountFen, status: 'pending' });
          }
          return kdsHttpSend(res, 200, { ok: true, duplicate: !!rec0.duplicate,
            reused_pending: !!rec0.reused_pending,
            out_trade_no: outNo, amount_fen: amountFen, discount_pct: _discPct,
            table_name: tbl.name, status: d.status || 'pending',
            qr_image_url: d.qr_image_url || '', code_url: d.code_url || '', mock: !!cfg.mock });
        } catch (e) { return kdsHttpSend(res, 502, { ok: false, error: String((e && e.message) || e), out_trade_no: outNo }); }
      }
      if (req.method === 'GET' && pathname === '/waiter/pay/query') {
        const outNo = String(url.searchParams.get('out_trade_no') || '');
        const rec = db && db.waiterPayGet ? db.waiterPayGet(outNo).order : null;
        if (!rec) return kdsHttpSend(res, 404, { ok: false, error: 'order_not_found' });
        const _qinfo = waiterPermsFor(device.emp_no, waiterSnap(db).snap, '');
        const _qtbl = ((waiterSnap(db).snap.tables) || [])
          .find(t => String(t.id) === String(rec.table_id));
        // 82+97: 支付单归属校验: 本人+同设备, 或有结账权且负责该桌者
        // (97 同桌 pending 跨服务员复用后, 复用者必须能轮询该单; 无结账权/不负责该桌仍拒)
        let _recDev = '';
        try { _recDev = String((JSON.parse(rec.json || '{}') || {}).device_id || ''); } catch (e) {}
        const _owner = !!rec.emp_no && String(rec.emp_no) === String(device.emp_no || '')
          && (!_recDev || _recDev === String(device.device_id || ''));
        const _tableScoped = _qinfo.perms.checkout
          && waiterScopeOk(_qinfo, _qtbl || { id: rec.table_id, area: '' });
        if (!_owner && !_tableScoped)
          return kdsHttpSend(res, 403, { ok: false, error: 'not_your_order' });
        if (rec.status === 'paid') return kdsHttpSend(res, 200, { ok: true, status: 'paid', amount_fen: rec.amount_fen });
        const cfg = payCfg();
        if (!cfg) return kdsHttpSend(res, 503, { ok: false, error: 'pay_not_configured' });
        try {
          const d = await payChannelCall(cfg, '/pay/query', { merchant_id: cfg.merchant_id, out_trade_no: outNo });
          if (d.status === 'paid') {
            const mr = db.waiterPayMarkPaid(outNo, d.trade_no || '', payAmountFen(d));
            if (!mr || !mr.ok) return kdsHttpSend(res, 409, { ok: false,
              error: (mr && mr.error) || 'mark_paid_failed', status: 'pending', amount_fen: rec.amount_fen });
          }
          return kdsHttpSend(res, 200, { ok: true, status: d.status || 'pending', amount_fen: rec.amount_fen });
        } catch (e) { return kdsHttpSend(res, 502, { ok: false, error: String((e && e.message) || e) }); }
      }
      return kdsHttpSend(res, 404, { ok: false, error: 'not_found' });
    }
    if (req.method === 'GET' && pathname === '/kds/ping') {
      return kdsHttpSend(res, 200, { ok: true, app: 'dianshichengjin-pos', pos_id: kdsPosId, store_name: kdsStoreName });
    }
    if (req.method === 'POST' && pathname === '/kds/pair') {
      // 兼容口: 无收银确认步骤, 不建 pending、不产生 pair-request 事件。
      // 已员工登录的设备回现有 token; 未登录一律引导走 /kds/login。
      const body = await kdsReadBody(req);
      const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
      if (!deviceId) return kdsHttpSend(res, 400, { ok: false, error: 'missing device_id' });
      const known = kdsDeviceStatus(deviceId);
      if (known && known.status === 'approved') {
        // 安全: pair不凭device_id发token, 必须员工PIN登录(/kds/login)签发
        return kdsHttpSend(res, 200, { ok: true, status: 'login_required', pos_id: kdsPosId, store_name: kdsStoreName });
      }
      return kdsHttpSend(res, 200, { ok: true, status: 'login_required', pos_id: kdsPosId, store_name: kdsStoreName });
    }
    if (req.method === 'POST' && pathname === '/kds/login-challenge') {
      const body = await kdsReadBody(req);
      const empNo = String((body && body.emp_no) || '').trim().slice(0, 64);
      const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
      if (!empNo || !deviceId) return kdsHttpSend(res, 400, { ok: false, error: 'missing emp_no/device_id' });
      return kdsHttpSend(res, 200, kdsIssueChallenge('kds', empNo, deviceId));
    }
    if (req.method === 'POST' && pathname === '/kds/login') {
      // KDS 主走员工登录(权限只划单: token 仅 orders/item-status/urge); pair 保留兼容
      const body = await kdsReadBody(req);
      const station = String((body && body.station) || '').trim().slice(0, 64);
      const deviceName = String((body && (body.device_name || body.name)) || '').trim().slice(0, 128);
      const v = await kdsLoginVerify('kds', body, req);
      if (!v.ok) return kdsHttpSend(res, v.code, { ok: false, error: v.error });
      const db = kdsDb();
      const token = kdsCrypto.randomBytes(32).toString('hex');
      let saved = false;
      if (db) {
        const r = db.kdsApproveDevice(v.deviceId, deviceName || v.deviceId, token, v.empNo, station);
        if (r && r.ok) saved = true;
        else kdsLog('登录设备落库失败: ' + String((r && r.error) || 'unknown'));
      }
      kdsMem.devices.set(v.deviceId, { device_id: v.deviceId, name: deviceName || v.deviceId,
        device_name: deviceName || v.deviceId, token_hash: kdsTokenHash(token),
        status: 'approved', emp_no: v.empNo, station, approved_at: Date.now(), updated_at: Date.now() });
      return kdsHttpSend(res, 200, Object.assign({ ok: true,
        employee: { emp_no: v.emp.emp_no, name: v.emp.name || '' },
        station, store_name: kdsStoreName, pos_id: kdsPosId, db: saved },
        kdsLoginTokenFields(v, token)));
    }
    if (req.method === 'GET' && pathname === '/kds/pair-status') {
      const deviceId = String(url.searchParams.get('device_id') || '').trim().slice(0, 128);
      if (!deviceId) return kdsHttpSend(res, 400, { ok: false, error: 'missing device_id' });
      const known = kdsDeviceStatus(deviceId);
      if (!known) return kdsHttpSend(res, 200, { ok: true, status: 'unknown', pos_id: kdsPosId, store_name: kdsStoreName });
      const out = { ok: true, status: known.status, pos_id: kdsPosId, store_name: kdsStoreName };
      // 安全: pair-status永不返回token
      return kdsHttpSend(res, 200, out);
    }
    if (pathname === '/kds/orders' || pathname === '/kds/history' || pathname === '/kds/item-status' || pathname === '/kds/urge' || pathname === '/kds/logout') {
      const device = await kdsAuthDevice(req, pathname + url.search);
      if (!device || device.station === 'waiter')
        return kdsHttpSend(res, 401, { ok: false, error: 'unauthorized' });
      if (req.method === 'POST' && pathname === '/kds/logout') {
        const db = kdsDb();
        if (db && db.kdsRevokeDeviceToken) db.kdsRevokeDeviceToken(device.device_id);
        const _m = kdsMem.devices.get(device.device_id);
        if (_m) { _m.token = ''; _m.token_hash = ''; }
        return kdsHttpSend(res, 200, { ok: true });
      }
      if (req.method === 'GET' && pathname === '/kds/orders') {
        const db = kdsDb();
        let orders = null;
        if (db) {
          const r = db.kdsGetOrders(); // 从同库 kds_local_orders/items 读
          if (r && r.ok) orders = r.orders;
          else kdsLog('读KDS订单表失败: ' + String((r && r.error) || 'unknown'));
        }
        if (!orders) orders = kdsMem.orders;
        orders = kdsFilterOrdersByStation(orders, kdsStationScope(device)); // T412
        return kdsHttpSend(res, 200, { ok: true, orders, pos_id: kdsPosId, store_name: kdsStoreName, ts: Date.now() });
      }
      if (req.method === 'GET' && pathname === '/kds/history') {
        /* T415 历史查询(只读已结单): 鉴权同 orders, 按档口过滤, 分页+since时间窗 */
        const db = kdsDb();
        const limit = Math.max(1, Math.min(200, parseInt(url.searchParams.get('limit'), 10) || 50));
        const offset = Math.max(0, parseInt(url.searchParams.get('offset'), 10) || 0);
        const since = Math.max(0, parseInt(url.searchParams.get('since'), 10) || 0);
        let orders = [], total = 0;
        if (db && db.kdsGetHistory) {
          const r = db.kdsGetHistory({ limit, offset, since, station: kdsStationScope(device) });
          if (r && r.ok) { orders = r.orders; total = r.total; }
          else kdsLog('读KDS历史失败: ' + String((r && r.error) || 'unknown'));
        } else {
          const all = (kdsMem.orders || []).filter(o => o && o.status === 'checked_out'
            && (!since || (o.checked_out_at || 0) >= since));
          total = all.length; orders = all.slice(offset, offset + limit);
        }
        orders = kdsFilterOrdersByStation(orders, kdsStationScope(device));
        return kdsHttpSend(res, 200, { ok: true, orders, total, limit, offset,
          pos_id: kdsPosId, store_name: kdsStoreName, ts: Date.now() });
      }
      if (req.method === 'POST' && pathname === '/kds/item-status') {
        const body = await kdsReadBody(req);
        const oid = String((body && body.client_order_id) || '').trim();
        const iid = String((body && body.client_item_id) || '').trim();
        const status = String((body && body.status) || '').trim().slice(0, 64);
        if (!oid || !iid || !status) return kdsHttpSend(res, 400, { ok: false, error: 'missing client_order_id/client_item_id/status' });
        if (!['pending','cooking','done','served','returned'].includes(status))
          return kdsHttpSend(res, 400, { ok: false, error: 'bad_status' }); // 80 状态白名单
        const db = kdsDb();
        const _scope = kdsStationScope(device);
        if (_scope && db && db.kdsGetItem) { // T412 跨档口划菜拦截
          const gi = db.kdsGetItem(oid, iid);
          const ist = gi && gi.item ? kdsStationOf(gi.item) : '';
          if (ist && ist !== _scope)
            return kdsHttpSend(res, 403, { ok: false, error: 'station_not_assigned', station: ist });
        }
        let done = false, duplicate = false;
        if (db) {
          const r = db.kdsItemStatus(oid, iid, status, device.device_id, device.emp_no || ''); // T407幂等/T408 rank守卫在库层
          if (r && r.ok) { done = true; duplicate = !!r.duplicate; }
          else if (r && r.error === 'bad_status') return kdsHttpSend(res, 400, { ok: false, error: 'bad_status' });
          else if (r && r.error === 'unknown_item') return kdsHttpSend(res, 404, { ok: false, error: 'unknown_item' });
          else if (r && r.error === 'status_regression')
            return kdsHttpSend(res, 409, { ok: false, error: 'status_regression', status: r.status || '' });
          else kdsLog('item-status落库失败: ' + String((r && r.error) || 'unknown'));
        }
        const mo = kdsFindMemOrder(oid); // 内存镜像同步, 库恢复/兜底时一致
        if (mo && Array.isArray(mo.items)) {
          const mi = mo.items.find(x => x && String(x.client_item_id != null ? x.client_item_id : x.id) === iid);
          if (mi) {
            const ist2 = kdsStationOf(mi);
            if (_scope && ist2 && ist2 !== _scope && !db)
              return kdsHttpSend(res, 403, { ok: false, error: 'station_not_assigned', station: ist2 });
            if (!db) { // 无库兜底同守卫: 同状态幂等/不回退
              const RANK = { pending: 0, cooking: 1, done: 2, served: 3 };
              const cur = String(mi.status || 'pending');
              if (cur === status) { duplicate = true; done = true; }
              else if (status === 'returned' ? cur === 'served'
                  : cur === 'returned' ? status === 'served'
                  : (RANK[status] != null && RANK[cur] != null && RANK[status] < RANK[cur]))
                return kdsHttpSend(res, 409, { ok: false, error: 'status_regression', status: cur });
              else { mi.status = status; done = true; }
            } else if (done) mi.status = status;
          }
        }
        if (!done) return kdsHttpSend(res, 404, { ok: false, error: 'unknown_item' });
        if (!db && !duplicate) kdsQueueMemEvent({ type: 'item-status', client_order_id: oid, client_item_id: iid, status, device_id: device.device_id, emp_no: device.emp_no || '' });
        return kdsHttpSend(res, 200, { ok: true, duplicate });
      }
      if (req.method === 'POST' && pathname === '/kds/urge') {
        const body = await kdsReadBody(req);
        const oid = String((body && body.client_order_id) || '').trim();
        if (!oid) return kdsHttpSend(res, 400, { ok: false, error: 'missing client_order_id' });
        const db = kdsDb();
        const _uscope = kdsStationScope(device);
        if (_uscope && db && db.kdsGetOrders) { // T412 本档口无菜的单不许催
          const go = db.kdsGetOrders();
          const ord = go && go.ok ? (go.orders || []).find(o => String(o.client_order_id) === oid) : null;
          if (ord && Array.isArray(ord.items) && ord.items.length
              && !ord.items.some(it => { const s2 = kdsStationOf(it); return !s2 || s2 === _uscope; }))
            return kdsHttpSend(res, 403, { ok: false, error: 'station_not_assigned' });
        }
        let done = false;
        if (db) {
          const r = db.kdsUrge(oid, device.device_id, device.emp_no || ''); // 更新表+写events表(带emp_no)
          if (r && r.ok) done = true;
          else if (r && r.error === 'unknown_order') return kdsHttpSend(res, 404, { ok: false, error: 'unknown_order' });
          else kdsLog('urge落库失败: ' + String((r && r.error) || 'unknown'));
        }
        const mo = kdsFindMemOrder(oid);
        if (mo) {
          mo.urge_count = (mo.urge_count || 0) + 1; mo.urged_at = Date.now(); mo.urgent = true; mo.urged = true;
          if (Array.isArray(mo.items)) for (const it of mo.items) {
            if (!it || typeof it !== 'object') continue;
            it.urged = true;
            it.data = Object.assign({}, (it.data && typeof it.data === 'object') ? it.data : {}, { urged: true });
          }
          done = true;
        }
        if (!done) return kdsHttpSend(res, 404, { ok: false, error: 'unknown_order' });
        if (!db) kdsQueueMemEvent({ type: 'urge', client_order_id: oid, device_id: device.device_id, emp_no: device.emp_no || '' });
        return kdsHttpSend(res, 200, { ok: true });
      }
      return kdsHttpSend(res, 405, { ok: false, error: 'method_not_allowed' });
    }
    if (pathname === '/mm' || pathname.startsWith('/mm/'))
      return mmHttpHandler(req, res, pathname);
    return kdsHttpSend(res, 404, { ok: false, error: 'not_found' });
  } catch (e) {
    const msg = String((e && e.message) || e);
    if (msg === 'bad_json' || msg === 'body_too_large') return kdsHttpSend(res, 400, { ok: false, error: msg });
    kdsLog('HTTP处理失败: ' + msg);
    return kdsHttpSend(res, 500, { ok: false, error: 'internal' });
  }
}
function kdsStartHttp() {
  if (kdsHttpServer || kdsLanStopping) return;
  try {
    const server = http.createServer((req, res) => { kdsHttpHandler(req, res); });
    kdsHttpServer = server;
    server.on('error', (err) => {
      kdsLog('HTTP ' + KDS_HTTP_PORT + ' 启动失败(端口占用?): ' + String((err && err.message) || err));
      if (kdsHttpServer === server) kdsHttpServer = null;
      if (!kdsLanStopping && !kdsHttpRetryTimer) {
        kdsHttpRetryTimer = setTimeout(() => { kdsHttpRetryTimer = null; kdsStartHttp(); }, 15000);
        if (kdsHttpRetryTimer.unref) kdsHttpRetryTimer.unref();
      }
    });
    server.listen(KDS_HTTP_PORT, '0.0.0.0', () => {
      try { console.log('[kds-lan] HTTP listening ' + KDS_HTTP_PORT + ' pos_id=' + kdsPosId); } catch (e) {}
    });
  } catch (e) {
    kdsHttpServer = null;
    kdsLog('HTTP启动失败: ' + String((e && e.message) || e));
  }
}
function kdsStartLan() {
  if (kdsLanStarted || !gotSingleLock) return;
  kdsLanStarted = true;
  kdsLanStopping = false;
  try { kdsEnsureIdentity(); } catch (e) {}
  kdsStartHttp();
  kdsStartUdp();
}
app.on('before-quit', () => {
  kdsLanStopping = true;
  try { if (kdsUdpTimer) clearInterval(kdsUdpTimer); } catch (e) {}
  try { if (kdsHttpRetryTimer) clearTimeout(kdsHttpRetryTimer); } catch (e) {}
  try { if (kdsUdpRetryTimer) clearTimeout(kdsUdpRetryTimer); } catch (e) {}
  try { if (kdsUdpSocket) kdsUdpSocket.close(); } catch (e) {}
  try { if (kdsHttpServer) kdsHttpServer.close(); } catch (e) {}
  kdsUdpSocket = null; kdsHttpServer = null;
});
// ---- 多机: 主机/副机(完整系统, 登录账号决定权限) ----
// 主机数据权威(同一 SQLite), 副机经局域网 HTTP 17888 /mm/* 读写主机,
// 字段级 CAS 同步(db.js mm* 方法)。副机填连接码验证通过直接连,
// 不需主机确认; 主机设置里看已连副机、可断开。本机角色/主机地址/
// token 存 userData/multi-machine.json, 不进商家数据、不随备份导出。
function mmCfgFile() { try { return path.join(app.getPath('userData'), 'multi-machine.json'); } catch (e) { return null; } }
function mmCfg() {
  try { const f = mmCfgFile(); const c = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (c && typeof c === 'object') return c; } catch (e) {}
  return {};
}
function mmCfgSave(patch) {
  const c = Object.assign({}, mmCfg(), patch || {});
  if (!c.deviceId) c.deviceId = 'mm-' + kdsCrypto.randomBytes(6).toString('hex');
  if (!c.role) c.role = 'host';
  try { const f = mmCfgFile(); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(c), 'utf8'); } catch (e) {}
  return c;
}
function mmRole() { return mmCfg().role === 'client' ? 'client' : 'host'; }
function mmLocalIps() {
  const out = [];
  try { const ifs = _os.networkInterfaces() || {};
    for (const name of Object.keys(ifs)) for (const a of ifs[name] || []) {
      if (a && !a.internal && (a.family === 'IPv4' || a.family === 4)) out.push(a.address);
    } } catch (e) {}
  return out;
}
function mmReadBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c;
      if (data.length > 64 * 1024 * 1024) { reject(new Error('body_too_large')); try { req.destroy(); } catch (e) {} } });
    req.on('end', () => { if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch (e) { reject(new Error('bad_json')); } });
    req.on('error', reject);
  });
}
// 副机自动发现: 监听 UDP 17889 主机广播(复用 KDS 发现通道)
const mmDiscovered = new Map(); // ip -> {ip,store_name,pos_id,at}
let mmUdpListen = null;
function mmStartDiscovery() {
  if (mmUdpListen) return;
  try {
    const sock = dgram.createSocket({ type: 'udp4', reuseAddr: true });
    mmUdpListen = sock;
    sock.on('error', () => { try { sock.close(); } catch (e) {} if (mmUdpListen === sock) mmUdpListen = null; });
    sock.on('message', (buf, rinfo) => {
      try { const j = JSON.parse(buf.toString('utf8'));
        if (j && j.type === 'dscj-pos' && j.mm_role !== 'client') {
          mmDiscovered.set(rinfo.address, { ip: rinfo.address,
            store_name: String(j.store_name || ''), pos_id: String(j.pos_id || ''),
            http_port: j.http_port || KDS_HTTP_PORT, at: Date.now() });
        } } catch (e) {}
    });
    sock.bind(KDS_UDP_PORT, () => { try { sock.setBroadcast(true); } catch (e) {} });
  } catch (e) { mmUdpListen = null; }
}
async function mmHttpHandler(req, res, pathname) {
  const db = kdsDb();
  if (mmRole() !== 'host') return kdsHttpSend(res, 403, { ok: false, error: 'not_host' });
  if (!db || !db.mmApply) return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
  const ip = String((req.socket && req.socket.remoteAddress) || '').replace('::ffff:', '');
  if (req.method === 'GET' && pathname === '/mm/ping') {
    kdsEnsureIdentity();
    return kdsHttpSend(res, 200, { ok: true, service: 'dscj-multi-machine',
      store_name: kdsStoreName, pos_id: kdsPosId, http_port: KDS_HTTP_PORT });
  }
  if (req.method === 'POST' && pathname === '/mm/pair') {
    const body = await mmReadBody(req);
    const r = db.mmPair(body.code, body.deviceId, body.name, ip,
      { storeKey: dbKeyOk(body.storeKey || body.key) || 'pcpos_v1', role: body.role }); // T443/T446
    if (!r.ok) return kdsHttpSend(res,
      r.error === 'locked' ? 429 : r.error === 'pairing_disabled' ? 403 : 401,
      { ok: false, error: r.error || 'bad_code', retryAfterSec: r.retryAfterSec || 0 });
    kdsEnsureIdentity();
    return kdsHttpSend(res, 200, { ok: true, deviceId: r.deviceId, token: r.token,
      tokenExpiresAt: r.tokenExpiresAt || 0, storeKey: r.storeKey, role: r.role,
      store_name: kdsStoreName, pos_id: kdsPosId });
  }
  const h = String((req.headers && req.headers.authorization) || '');
  const m = /^Bearer\s+(.+)$/i.exec(h);
  /* T650: token 绑配对网段+设备ID(X-Device-Id), 换网段/换设备重放拒绝 */
  const devIdHdr = String((req.headers && req.headers['x-device-id']) || '').slice(0, 64);
  const dev = m ? db.mmAuth(m[1].trim(), ip, devIdHdr) : null;
  if (!dev) return kdsHttpSend(res, 401, { ok: false, error: 'unauthorized' });
  if (req.method === 'POST' && pathname === '/mm/rotate') // T673 副机 token 轮换
    return kdsHttpSend(res, 200, db.mmRotateToken ? db.mmRotateToken(m[1].trim(), ip, devIdHdr) : { ok: false, error: 'unsupported' });
  if (req.method === 'GET' && pathname === '/mm/events') {
    const sseHeaders = { 'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'Vary': 'Origin' };
    const sseAcao = lanCorsOrigin(req); if (sseAcao) sseHeaders['Access-Control-Allow-Origin'] = sseAcao;
    res.writeHead(200, sseHeaders);
    res.write('data: ' + JSON.stringify({ type: 'hello', at: Date.now() }) + '\n\n');
    const entry = { res, deviceId: dev.id };
    mmSseClients.add(entry);
    const hb = setInterval(() => { // T427: 撤销/过期后心跳即断开, 不再收广播
      try {
        if (db.mmDeviceValid && !db.mmDeviceValid(dev.id)) {
          clearInterval(hb); mmSseClients.delete(entry);
          try { res.end(); } catch (e) {}
          return;
        }
        res.write(': hb\n\n');
      } catch (e) {}
    }, 15000);
    if (hb.unref) hb.unref();
    req.on('close', () => { clearInterval(hb); mmSseClients.delete(entry); });
    return;
  }
  const body = req.method === 'POST' ? await mmReadBody(req) : {};
  /* 审计189 记录(已接受风险, 不改 TLS): 副机 Bearer 令牌走局域网明文 HTTP,
     老板已确认接受局域网明文。现有兜底: 令牌只存哈希、绑配对网段+设备ID、
     90天过期轮换、可撤销, Host/Origin 跨站防护。残余风险: 同网段嗅探到
     令牌可冒充该副机(带其设备ID)直至过期/撤销。 */
  /* T444/T445 跨店接口: 集团内会员查询/核销、库存汇总/调拨(显式接口, 非原始跨库读写)。
     审计189: 核销(扣余额/积分/券)与调拨(跨库动库存)是跨店写操作, 只许
     boss 角色副机, staff 副机一律 403; 查询/汇总为只读, 已配对副机可查。 */
  if (req.method === 'POST' && pathname === '/mm/cross-member/query')
    return kdsHttpSend(res, 200, db.mmCrossMemberQuery ? db.mmCrossMemberQuery(body.query || body.phone || body.cardNo) : { ok: false, error: 'unsupported' });
  if (req.method === 'POST' && pathname === '/mm/cross-member/redeem') {
    if (dev.role !== 'boss')
      return kdsHttpSend(res, 403, { ok: false, error: 'boss_role_required' });
    return kdsHttpSend(res, 200, db.mmCrossMemberRedeem ? db.mmCrossMemberRedeem(Object.assign({}, body, { fromStoreKey: dev.storeKey })) : { ok: false, error: 'unsupported' });
  }
  if (req.method === 'POST' && pathname === '/mm/cross-inventory/summary')
    return kdsHttpSend(res, 200, db.mmCrossInventorySummary ? db.mmCrossInventorySummary() : { ok: false, error: 'unsupported' });
  if (req.method === 'POST' && pathname === '/mm/cross-inventory/transfer') {
    if (dev.role !== 'boss')
      return kdsHttpSend(res, 403, { ok: false, error: 'boss_role_required' });
    return kdsHttpSend(res, 200, db.mmCrossInventoryTransfer ? db.mmCrossInventoryTransfer(body) : { ok: false, error: 'unsupported' });
  }
  const key = dbKeyOk(body.key);
  if (!key) return kdsHttpSend(res, 403, { ok: false, error: 'db_key_not_allowed' });
  if (dev.storeKey && dev.storeKey !== key) // T443 token绑store_key, 跨库读写拒绝
    return kdsHttpSend(res, 403, { ok: false, error: 'store_key_mismatch' });
  if (req.method === 'POST' && pathname === '/mm/hashes')
    return kdsHttpSend(res, 200, db.mmHashes(key));
  if (req.method === 'POST' && pathname === '/mm/fields')
    return kdsHttpSend(res, 200, db.mmGetFields(key, body.fields));
  if (req.method === 'POST' && pathname === '/mm/push') {
    const r = db.mmApply(key, 'mm:' + dev.id, body.fields || {}, body.batchId || '', dev); // T446 角色校验
    if (r.ok && !r.duplicateBatch && r.applied && r.applied.length)
      mmBroadcast({ type: 'changed', from: dev.id, fields: r.applied, rev: r.rev, at: Date.now() });
    return kdsHttpSend(res, 200, r);
  }
  if (req.method === 'POST' && pathname === '/mm/snapshot') {
    const l = db.load(key);
    if (!l || !l.ok) return kdsHttpSend(res, 500, { ok: false, error: 'load_failed' });
    const hh = db.mmHashes(key);
    /* 102: 快照服务端过滤排除字段(sec/printers/printCfg/theme/归档等), 与 fields/hashes 同口径;
       另剥 kdsPin 明文(99), 副机 token 拉不到本机凭据 */
    let payload = l.payload;
    try {
      const obj = JSON.parse(payload);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        const excl = db.MM_EXCLUDE || { sec: 1, printers: 1, printCfg: 1, theme: 1 };
        for (const k of Object.keys(obj))
          if (excl[k] || (db.MM_ALLOW && !db.MM_ALLOW[k])) delete obj[k]; // T446 白名单
        const SECRET = { kdsPin: 1, passHash: 1, pass: 1, pinHash: 1, miniSecret: 1,
          mpSecret: 1, mpToken: 1, secret: 1, appSecret: 1, apiKey: 1, api_key: 1,
          unlockCode: 1, managerCode: 1, credential: 1, password: 1 };
        const scrub = (n, d) => { if (!n || typeof n !== 'object' || d > 12) return;
          if (Array.isArray(n)) { n.forEach(x => scrub(x, d + 1)); return; }
          for (const k of Object.keys(n)) {
            if (SECRET[k] || /Secret$/.test(k)) delete n[k]; // T450 passHash/密钥不同步
            else scrub(n[k], d + 1);
          } };
        scrub(obj, 0);
        payload = JSON.stringify(obj);
      }
    } catch (e) { return kdsHttpSend(res, 500, { ok: false, error: 'snapshot_filter_failed' }); }
    return kdsHttpSend(res, 200, { ok: true, rev: hh.rev, hashes: hh.hashes,
      payload, at: Date.now() });
  }
  return kdsHttpSend(res, 404, { ok: false, error: 'not_found' });
}
// 多机瞬间联动: SSE 长连接推送。任一台数据一变, 主机立刻推给所有副机
// 和主机界面, 对方当场拉取刷新(目标1秒内); 定时轮询只做断线兜底。
const mmSseClients = new Set(); // {res, deviceId}
function mmBroadcast(msg) {
  const line = 'data: ' + JSON.stringify(msg) + '\n\n';
  for (const c of Array.from(mmSseClients)) {
    try { c.res.write(line); } catch (e) { mmSseClients.delete(c); }
  }
  try { const win = BrowserWindow.getAllWindows()[0];
    if (win && !win.isDestroyed()) win.webContents.send('dscj-mm-changed', msg);
  } catch (e) {}
}
ipcMain.handle('dscj-mm-notify', async (event, fields) => {
  // 主机界面本地保存后通知: 推给所有副机
  mmBroadcast({ type: 'changed', from: 'host', fields: Array.isArray(fields) ? fields.slice(0, 300) : [], at: Date.now() });
  return { ok: true };
});
ipcMain.handle('dscj-mm-config-get', async () => {
  const c = mmCfgSave({});
  /* T641/T670: 未登录/低权限只回角色与主机地址, 配对码明文/副机令牌/
     已连设备/本机IP 只给已验真管理员; 配对默认关闭, 管理员开启才生成码 */
  if (!ipcIsAdmin())
    return { ok: true, role: c.role || 'host', hostAddr: c.hostAddr || '',
      deviceId: c.deviceId || '', startView: c.startView || '',
      pairCode: '', devices: [], localIps: [], httpPort: KDS_HTTP_PORT,
      pairingEnabled: false };
  const db = kdsDb();
  const host = db && db.mmEnsureConfig ? db.mmEnsureConfig() : { pairCode: '', devices: [] };
  return { ok: true, role: c.role || 'host', hostAddr: c.hostAddr || '',
    token: c.token || '', deviceId: c.deviceId || '',
    deviceName: c.deviceName || '', tokenExpiresAt: c.tokenExpiresAt || 0,
    startView: c.startView || '', pairCode: host.pairCode || '',
    pairingEnabled: !!host.pairingEnabled,
    devices: host.devices || [], localIps: mmLocalIps(), httpPort: KDS_HTTP_PORT };
});
ipcMain.handle('dscj-mm-config-set', async (event, patch) => {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch))
    return { ok: false, error: 'bad_params' };
  const allow = {};
  for (const k of ['role', 'hostAddr', 'token', 'deviceName', 'startView'])
    if (patch[k] !== undefined) allow[k] = String(patch[k] || '').slice(0, k === 'token' ? 128 : 200);
  if (allow.role && !['host', 'client'].includes(allow.role))
    return { ok: false, error: 'bad_params' };
  if (patch.tokenExpiresAt !== undefined)
    allow.tokenExpiresAt = Math.max(0, Math.min(4102444800000, +patch.tokenExpiresAt || 0));
  const c = mmCfgSave(allow);
  /* T670 配对开关: 只有管理员(本通道已在管理员名单)能开/关主机配对 */
  let pairingEnabled;
  if (patch.pairingEnabled !== undefined) {
    const db = kdsDb();
    const r = db && db.mmSetPairing ? db.mmSetPairing(!!patch.pairingEnabled)
      : { ok: false, error: 'db_unavailable' };
    if (!r.ok) return r;
    pairingEnabled = r.pairingEnabled;
  }
  return { ok: true, role: c.role, hostAddr: c.hostAddr || '', deviceId: c.deviceId,
    pairingEnabled };
});
ipcMain.handle('dscj-mm-discover', async () => {
  mmStartDiscovery();
  const now = Date.now();
  const list = Array.from(mmDiscovered.values())
    .filter(d => now - d.at < 15000 && mmLocalIps().indexOf(d.ip) < 0);
  return { ok: true, hosts: list };
});
ipcMain.handle('dscj-mm-revoke', async (event, deviceId) => {
  const db = kdsDb();
  const r = db && db.mmRevoke ? db.mmRevoke(deviceId) : { ok: false, error: 'db_unavailable' };
  // T427: 立即关掉该副机已建立的 SSE 连接, 撤销后不再收广播
  for (const c of Array.from(mmSseClients)) {
    if (String(c.deviceId) === String(deviceId || '')) {
      mmSseClients.delete(c);
      try { c.res.end(); } catch (e) {}
    }
  }
  return r;
});
ipcMain.handle('dscj-mm-hashes', async (event, key) => {
  const k = dbKeyOk(key); if (!k) return { ok: false, error: 'db_key_not_allowed', hashes: {} };
  const db = kdsDb();
  return db && db.mmHashes ? db.mmHashes(k) : { ok: false, hashes: {} };
});
ipcMain.handle('dscj-mm-fields', async (event, key, fields) => {
  const k = dbKeyOk(key); if (!k) return { ok: false, error: 'db_key_not_allowed', fields: {}, hashes: {} };
  if (!Array.isArray(fields) || fields.length > 300 ||
      fields.some(f => typeof f !== 'string' || f.length > 64))
    return { ok: false, error: 'bad_params', fields: {}, hashes: {} };
  const db = kdsDb();
  return db && db.mmGetFields ? db.mmGetFields(k, fields) : { ok: false, fields: {}, hashes: {} };
});
if (gotSingleLock) app.whenReady().then(() => { try { mmStartDiscovery(); } catch (e) {} });
ipcMain.handle('dscj-kds-lan-set-state', async (event, state) => {
  try {
    /* T640: 状态总字节/订单数/单字符串上限, 超限拒绝不进内存与库 */
    if (!state || typeof state !== 'object')
      return { ok: false, error: 'bad_params' };
    const _orders = Array.isArray(state) ? state : state.orders;
    if (Array.isArray(_orders) && _orders.length > 2000)
      return { ok: false, error: 'state_too_large' };
    if (Array.isArray(state.employees) && state.employees.length > 2000)
      return { ok: false, error: 'state_too_large' };
    let _bytes = 0;
    try { _bytes = JSON.stringify(state).length; } catch (e) { return { ok: false, error: 'bad_params' }; }
    if (_bytes > 8 * 1024 * 1024) return { ok: false, error: 'state_too_large' };
    const _stack = [state]; let _nodes = 0;
    while (_stack.length) {
      const n = _stack.pop();
      if (++_nodes > 200000) return { ok: false, error: 'state_too_large' };
      if (typeof n === 'string') { if (n.length > 100000) return { ok: false, error: 'state_too_large' }; continue; }
      if (n && typeof n === 'object')
        for (const k of Object.keys(n)) _stack.push(n[k]);
    }
    const id = kdsEnsureIdentity(state);
    const memCounts = kdsMemSetOrders(state);
    const db = kdsDb();
    // 员工名册: kds_pin 在主进程立即加盐哈希, 明文不落库/不回传/不进内存镜像
    let empResult = null;
    const hasEmployees = !!(state && !Array.isArray(state) && Array.isArray(state.employees));
    if (hasEmployees) {
      const roster = [];
      const pinJobs = []; // PIN变了才哈希, 且异步并行不堵主进程
      for (const e of state.employees) {
        if (!e || typeof e !== 'object') continue;
        const empNo = String(e.emp_no != null ? e.emp_no : '').trim().slice(0, 64);
        if (!empNo) continue;
        const row = { emp_no: empNo, name: String(e.name || '').slice(0, 64),
          title: String(e.title || '').slice(0, 64), dept: String(e.dept || '').slice(0, 64),
          pin_hash: '', salt: '', login_salt: '', login_key: '', disabled: e.disabled ? 1 : 0 };
        if (/^[0-9a-f]{32}$/.test(String(e.kds_login_salt || ''))
            && /^[0-9a-f]{64}$/.test(String(e.kds_login_key || ''))) {
          /* 99: 渲染层只送 PBKDF2 验证器, PIN 明文不进主进程落库路径 */
          row.login_salt = String(e.kds_login_salt);
          row.login_key = String(e.kds_login_key);
          row.salt = row.login_salt;
          row.pin_hash = kdsCrypto.createHash('sha256').update(row.login_key).digest('hex');
          kdsPinCache.set(empNo, { fp: kdsPinFingerprint(empNo, row.login_key),
            salt: row.salt, pin_hash: row.pin_hash,
            login_salt: row.login_salt, login_key: row.login_key });
        } else if (e.kds_pin != null && String(e.kds_pin) !== '' && String(e.kds_pin).length < 4) {
          kdsLog('员工 ' + empNo + ' PIN 不足4位已拒绝设置'); kdsPinCache.delete(empNo); // T041 PIN 至少4位
        } else if (e.kds_pin != null && String(e.kds_pin) !== '') {
          const fp = kdsPinFingerprint(empNo, e.kds_pin);
          const cached = kdsPinCache.get(empNo);
          if (cached && cached.fp === fp && cached.login_key) { // PIN没变: 复用旧盐/哈希, 不重哈希
            row.salt = cached.salt; row.pin_hash = cached.pin_hash;
            row.login_salt = cached.login_salt; row.login_key = cached.login_key;
          } else {
            row.salt = cached && cached.fp === fp ? cached.salt : kdsCrypto.randomBytes(16).toString('hex');
            row.login_salt = kdsCrypto.randomBytes(16).toString('hex');
            pinJobs.push(Promise.all([
              cached && cached.fp === fp ? Promise.resolve(cached.pin_hash)
                : kdsHashPinAsync(String(e.kds_pin), row.salt),
              kdsPbkdf2Async(String(e.kds_pin), row.login_salt)
            ]).then(([h, lk]) => {
              row.pin_hash = h; row.login_key = lk;
              kdsPinCache.set(empNo, { fp, salt: row.salt, pin_hash: h,
                login_salt: row.login_salt, login_key: lk });
            }));
          }
        } else if (e.kds_pin_set) {
          /* 已设 PIN 但本机渲染层无验证器(重启/副机): 保留库里现有验证器, 不误清 */
          const ex = kdsGetEmployee(empNo);
          if (ex && ex.login_key) { row.salt = ex.salt || ''; row.pin_hash = ex.pin_hash || '';
            row.login_salt = ex.login_salt || ''; row.login_key = ex.login_key || ''; }
          else kdsLog('员工 ' + empNo + ' 已设PIN但本机无验证器, 需在人员设置重设PIN');
        } else kdsPinCache.delete(empNo); // 无pin=已清空/未设: pin_hash/salt留空, 库层真清旧哈希
        roster.push(row);
      }
      if (pinJobs.length) await Promise.all(pinJobs);
      { const seenPin = new Set(roster.map(x => x.emp_no));
        for (const empNo of Array.from(kdsPinCache.keys())) if (!seenPin.has(empNo)) kdsPinCache.delete(empNo); }
      if (!roster.length) { // 空名册拒绝同步: 不清库、不踢设备(人员模块异常/未加载完不能全员下线)
        empResult = { ok: true, refused_empty: true, employees: kdsMem.employees.size, removed: 0 };
        kdsLog('空员工名册推送已拒绝, 保留现有名册');
      } else {
        if (db) {
          empResult = db.kdsUpsertEmployees(roster);
          if (!empResult || !empResult.ok) kdsLog('员工名册落库失败: ' + String((empResult && empResult.error) || 'unknown'));
        }
        const seen = new Set(roster.map(x => x.emp_no));
        const _kickMem = new Set(); // T041改PIN/T029停用: 内存镜像同步踢 token
        for (const row of roster) {
          const _old = kdsMem.employees.get(row.emp_no);
          if (row.disabled) _kickMem.add(row.emp_no);
          if (_old && (_old.login_key || _old.pin_hash)
              && (String(_old.login_key || '') !== String(row.login_key || '')
               || String(_old.pin_hash || '') !== String(row.pin_hash || ''))) _kickMem.add(row.emp_no);
          kdsMem.employees.set(row.emp_no, Object.assign({}, row)); // 内存镜像以本次推送为准, PIN清空不回填旧哈希
        }
        for (const empNo of Array.from(kdsMem.employees.keys())) {
          if (!seen.has(empNo)) kdsMem.employees.delete(empNo);
        }
        /* 清 PIN 踢已登录(内存镜像同库口径): 无 PIN 员工只清 token, 重设 PIN 可重新登录;
           离职员工(不在名册)仍 rejected 全撤销 */
        const _noPin = new Set(roster.filter(x => !x.pin_hash && !x.login_key).map(x => x.emp_no));
        for (const d of kdsMem.devices.values()) {
          if (d.emp_no && !seen.has(d.emp_no)) { d.status = 'rejected'; d.token = ''; d.token_hash = ''; }
          else if (d.emp_no && (_noPin.has(d.emp_no) || _kickMem.has(d.emp_no))) { d.token = ''; d.token_hash = ''; }
        }
        if (empResult && empResult.revoked_tokens)
          kdsLog('清PIN吊销已登录设备token ' + empResult.revoked_tokens + ' 台');
      }
    }
    let r = null;
    if (db) {
      const cleanState = state && !Array.isArray(state)
        ? Object.assign({}, state, { employees: undefined }) : state;
      r = db.kdsSetState(cleanState || {}); // upsert进同库表, 消失单标checked_out不删行
      if (!r || !r.ok) kdsLog('setState落库失败: ' + String((r && r.error) || 'unknown'));
    }
    return { ok: (!db || !!(r && r.ok)) && (!hasEmployees || !db || !!(empResult && empResult.ok)),
      pos_id: id.pos_id, store_name: id.store_name,
      http_port: KDS_HTTP_PORT, udp_port: KDS_UDP_PORT,
      orders: r && r.orders != null ? r.orders : kdsMem.orders.length,
      items: r && r.items != null ? r.items : memCounts.items,
      checkedOut: r && r.checkedOut != null ? r.checkedOut : memCounts.checkedOut,
      employees: empResult && empResult.employees != null ? empResult.employees
        : (hasEmployees ? kdsMem.employees.size : undefined),
      db: !!db, error: r && !r.ok ? r.error
        : (empResult && !empResult.ok ? empResult.error : undefined) };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
/* 组B KDS 两阶段投递: poll 改 claim(租约认领不标已读), 回传 claim_id;
   渲染层逐条处理成功后 ack(ids,claim_id), 失败 release 立即重投,
   崩溃未 ack 租约(30秒)过期自动重投(at-least-once, 处理须按 id 幂等)。
   内存兜底事件无认领概念, 直接交付并清空。 */
ipcMain.handle('dscj-kds-lan-poll-events', async () => {
  try {
    let events = [], claimId = '', leaseMs = 0;
    const db = kdsDb();
    if (db && typeof db.kdsClaimEvents === 'function') {
      const r = db.kdsClaimEvents(200, 30000);
      if (r && r.ok) { events = r.events || []; claimId = r.claim_id || ''; leaseMs = r.lease_ms || 0; }
      else kdsLog('claimEvents读库失败: ' + String((r && r.error) || 'unknown'));
    } else if (db) {
      const r = db.kdsPollEvents(200);
      if (r && r.ok) events = r.events || [];
      else kdsLog('pollEvents读库失败: ' + String((r && r.error) || 'unknown'));
    }
    if (kdsMem.events.length) events = events.concat(kdsMem.events.splice(0, kdsMem.events.length));
    return { ok: true, events, claim_id: claimId, lease_ms: leaseMs };
  } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
});
ipcMain.handle('dscj-kds-lan-ack-events', async (event, ids, claimId) => {
  const list = (Array.isArray(ids) ? ids : []).slice(0, 1000)
    .map(x => parseInt(x, 10)).filter(x => x > 0);
  const db = kdsDb();
  if (!db || typeof db.kdsAckEvents !== 'function')
    return { ok: false, error: 'db_unavailable', acked: 0 };
  return db.kdsAckEvents(list, String(claimId || '').slice(0, 64));
});
ipcMain.handle('dscj-kds-lan-release-events', async (event, ids, claimId) => {
  const list = (Array.isArray(ids) ? ids : []).slice(0, 1000)
    .map(x => parseInt(x, 10)).filter(x => x > 0);
  const db = kdsDb();
  if (!db || typeof db.kdsReleaseEvents !== 'function')
    return { ok: false, error: 'db_unavailable', released: 0 };
  return db.kdsReleaseEvents(list, String(claimId || '').slice(0, 64));
});
// 设备审核真接库: approve 只批准已存在设备(不存在如实失败, 设备重新PIN登录拿token);
// reject 落库 rejected 并清 token, 被拒设备重新PIN登录也会被拦(见两处 login 的 device_rejected)
ipcMain.handle('dscj-kds-lan-approve-device', async (event, deviceId) => {
  const id = String(deviceId || '').trim().slice(0, 128);
  if (!id) return { ok: false, error: 'missing device_id' };
  const db = kdsDb();
  if (!db || !db.kdsApproveDevice) return { ok: false, error: 'db_unavailable', device_id: id };
  const r = db.kdsApproveDevice(id, '', '', '', '');
  if (r && r.ok) {
    const m = kdsMem.devices.get(id);
    if (m) { m.status = 'approved'; m.updated_at = Date.now(); }
    return { ok: true, device_id: id, status: 'approved' };
  }
  return { ok: false, error: (r && r.error) || 'approve_failed', device_id: id };
});
ipcMain.handle('dscj-kds-lan-reject-device', async (event, deviceId) => {
  const id = String(deviceId || '').trim().slice(0, 128);
  if (!id) return { ok: false, error: 'missing device_id' };
  const db = kdsDb();
  if (!db || !db.kdsRejectDevice) return { ok: false, error: 'db_unavailable', device_id: id };
  const r = db.kdsRejectDevice(id, '');
  if (r && r.ok) {
    const m = kdsMem.devices.get(id);
    if (m) { m.status = 'rejected'; m.token = ''; m.token_hash = ''; m.updated_at = Date.now(); }
    return { ok: true, device_id: id, status: 'rejected' };
  }
  return { ok: false, error: (r && r.error) || 'reject_failed', device_id: id };
});
ipcMain.handle('dscj-kds-lan-list-devices', async () => {
  try {
    const id = kdsEnsureIdentity();
    const byId = new Map();
    const db = kdsDb();
    if (db) {
      const r = db.kdsListDevices();
      if (r && r.ok) for (const d of r.devices || []) byId.set(d.device_id, d);
      else kdsLog('读设备表失败: ' + String((r && r.error) || 'unknown'));
    }
    for (const d of kdsMem.devices.values()) if (!byId.has(d.device_id)) byId.set(d.device_id, d);
    const devices = Array.from(byId.values()).map(d => ({
      device_id: d.device_id, name: d.name || d.device_name || d.device_id,
      device_name: d.device_name || d.name || d.device_id, status: d.status,
      emp_no: d.emp_no || '', station: d.station || '',
      approved_at: d.approved_at || null, updated_at: d.updated_at || d.last_seen || null,
      first_seen: d.first_seen || null, last_seen: d.last_seen || null, remote: d.remote || ''
    })); // 不回渲染层token, token只经登录接口给KDS本机
    return { ok: true, devices, pos_id: id.pos_id, store_name: id.store_name,
      http_port: KDS_HTTP_PORT, udp_port: KDS_UDP_PORT };
  } catch (e) { return { ok: false, error: String((e && e.message) || e), devices: [] }; }
});
if (gotSingleLock) app.whenReady().then(() => { try { kdsStartLan(); } catch (e) { kdsLog('启动失败: ' + String((e && e.message) || e)); } });
