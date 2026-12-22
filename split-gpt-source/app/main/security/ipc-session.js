'use strict';
/* split-deep: 原 main.js 第26-260行逐字切分 (IPC 会话/角色校验)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BrowserWindow, app, fs, ipcMain, path } = ctx;
const getDb = (...a) => ctx.getDb(...a);
/* T034 IPC 校验: 只认本机主窗口 index.html 发来的调用(其他窗口/框架/远程页一律拒);
   敏感通道再认主进程会话角色(渲染层登录/职务预览时同步, 预览服务员等无权角色拒)。
   注: 渲染层本身是可信界面, 此层防的是未授权框架与低权限角色直调, 不是防渲染层被攻陷。 */
ctx.ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
ctx.IPC_SESSION_TTL_MS = 12 * 3600000; // S002 管理员会话最长12小时, 到期自动失效须重新验真
/* T641 角色自报加固: 管理员角色不再接受渲染层自报。商户登录时渲染层把
   商户ID/账号/密码送主进程, 主进程对库里 passHash(PBKDF2)验真后才置
   verified 并发 12 小时会话令牌(只存哈希, userData/ipc-session.json);
   职务预览降级随时可, 升回管理员须 verified 或持有效令牌(重载/重启恢复)。
   未登录脚本自报「老板」直接拒绝。登录后页面被注入仍可借已验会话,
   那是渲染层攻陷面, 不在本层承诺内。 */
function ipcClearAdminSession(deleteTokenFile) {
  ctx.ipcSession.verified = false; ctx.ipcSession.verifiedAt = 0; ctx.ipcSession.expiresAt = 0;
  if (deleteTokenFile) {
    try { const f = ipcSessionFile(); if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
  }
}
function ipcIsAdmin() {
  if (!ctx.ipcSession.verified || !ctx.IPC_ADMIN_ROLES[ctx.ipcSession.role]) return false;
  /* S002 会话过期检查: 验真超过12小时自动清管理员会话, 不无限期有效 */
  if (ctx.ipcSession.expiresAt && Date.now() > ctx.ipcSession.expiresAt) {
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
      merchantId: ctx.ipcSession.merchantId, account: ctx.ipcSession.account,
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
    ctx.ipcSession.merchantId = String(c.merchantId || '');
    ctx.ipcSession.account = String(c.account || '');
    ctx.ipcSession.expiresAt = +c.exp || 0;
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
ctx._ipcLoginFails = { n: 0, lockUntil: 0 };
function ipcSessionLogin(merchantId, account, pw) {
  const mid = String(merchantId || '').slice(0, 32);
  const acc = String(account || '').slice(0, 64);
  if (!mid || !acc || typeof pw !== 'string' || !pw || pw.length > 128)
    return { ok: false, error: 'bad_credentials' };
  if (Date.now() < ctx._ipcLoginFails.lockUntil)
    return { ok: false, error: 'locked', retryAfterSec: Math.ceil((ctx._ipcLoginFails.lockUntil - Date.now()) / 1000) };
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
    ctx._ipcLoginFails.n++;
    if (ctx._ipcLoginFails.n >= 5) { ctx._ipcLoginFails.lockUntil = Date.now() + 5 * 60000; ctx._ipcLoginFails.n = 0; }
    return { ok: false, error: 'bad_credentials' };
  }
  ctx._ipcLoginFails.n = 0;
  ctx.ipcSession.verified = true; ctx.ipcSession.verifiedAt = Date.now();
  ctx.ipcSession.expiresAt = Date.now() + ctx.IPC_SESSION_TTL_MS;
  ctx.ipcSession.merchantId = mid; ctx.ipcSession.account = acc;
  return { ok: true, token: ipcSessionTokenSave() };
}
ctx.IPC_ADMIN_ROLES = { '集团总经理': 1, '老板': 1, '店长': 1, '管理员': 1, '平台总账号': 1, '集团账号': 1 };
ctx.IPC_ADMIN_ONLY = { 'dscj-data-path-choose': 1, 'dscj-db-restore': 1, 'dscj-db-archive': 1,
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
    const appDir = norm(ctx.appDir);
    if (p === appDir + '/index.html' || p === appDir + '/renderer/index.html') return true;
    let ud = ''; try { ud = norm(app.getPath('userData')); } catch (e) {}
    // 热更新界面: userData/hot-update/<版本>/index.html, 锚定全路径
    return !!ud && new RegExp('^' + ud.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
      '/hot-update/[^/]+/index\\.html$').test(p);
  } catch (e) { return false; }
}
function ipcProofOk() {
  return !!(ctx.ipcSession.verified && ctx.ipcSession.role &&
    (!ctx.ipcSession.expiresAt || Date.now() <= ctx.ipcSession.expiresAt));
}
/* 审计189 钱箱 IPC 角色权限: 开钱箱须结账权限。主进程认三样: 已验真管理员,
   默认结账职务(店长/收银), 或渲染层同步的 op_checkout 权限标志(自定义职务;
   职务预览服务员/后厨同步为 false 即拦, 未登录 role 空且标志 false 即拦)。
   与既有模型一致: 防低权限角色/未登录直调, 不防渲染层被攻陷(见文件头注)。 */
ctx.IPC_DRAWER_ROLES = { '店长': 1, '收银': 1, '收银员': 1 };
function ipcCanDrawer() {
  if (!ipcProofOk()) return false;
  return ipcIsAdmin() || !!ctx.IPC_DRAWER_ROLES[ctx.ipcSession.role]
    || (!!ctx.ipcSession.checkout && !!ctx.ipcSession.person);
}
function ipcAllowed(channel, event) {
  if (!ipcSenderOk(event)) return false;
  /* DB004 数据目录异常阻断营业时管理员也登不进来(验真要读库), 允许本机
     主窗口走系统文件夹选择器重新指定数据目录恢复; 其余管理员通道不放行。 */
  if (channel === 'dscj-data-path-choose' && typeof ctx.DSCJ_CONFIG_ERROR !== 'undefined' && ctx.DSCJ_CONFIG_ERROR) return true;
  if (ctx.IPC_ADMIN_ONLY[channel] && !ipcIsAdmin()) return false;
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
      ctx.ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
      try { const f = ipcSessionFile(); if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {}
      return { ok: true };
    }
    /* S002 降级(职务预览/切低权限)立即清管理员验真与令牌: 升回管理员必须
       重新输密码验真, 不能借锁屏/预览前的 verified 直接恢复管理员 IPC。 */
    if (!ctx.IPC_ADMIN_ROLES[r]) {
      const tokOk = ipcSessionTokenOk(token);
      if (!ctx.ipcSession.verified && !tokOk) {
        ctx.ipcSession.role = ''; ctx.ipcSession.checkout = false; ctx.ipcSession.person = '';
        return { ok: false, error: 'session_proof_required' };
      }
      ipcClearAdminSession(!tokOk);
      ctx.ipcSession.role = r; ctx.ipcSession.checkout = !!checkout;
      ctx.ipcSession.person = String(person || '').slice(0, 64);
      return { ok: true };
    }
    if (ctx.IPC_ADMIN_ROLES[r] && !ctx.ipcSession.verified && !ipcSessionTokenOk(token)) {
      /* 管理员角色仍拒绝自报; 但结账标志/登录人照常同步(云端验真/测试店
         主进程验不了密码, 钱箱等营业权限不因此误伤), 管理员 IPC 仍不放行 */
      ctx.ipcSession.checkout = !!checkout;
      ctx.ipcSession.person = String(person || '').slice(0, 64);
      return { ok: false, error: 'session_proof_required' };
    }
    if (ctx.IPC_ADMIN_ROLES[r]) {
      ctx.ipcSession.verified = true;
      if (!ctx.ipcSession.verifiedAt) ctx.ipcSession.verifiedAt = Date.now();
      if (!ctx.ipcSession.expiresAt) ctx.ipcSession.expiresAt = Date.now() + ctx.IPC_SESSION_TTL_MS;
    }
    ctx.ipcSession.role = r;
    ctx.ipcSession.checkout = !!checkout;
    ctx.ipcSession.person = String(person || '').slice(0, 64);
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
    ctx.ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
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
Object.assign(ctx, { ipcProofOk, ipcSenderOk, ipcCanDrawer,  ipcClearAdminSession, ipcIsAdmin, ipcErr, ipcSessionFile, ipcSessionTokenSave, ipcSessionTokenOk, ipcLegacyHash, ipcVerifyStoredPw, ipcSessionLogin, ipcSenderOk, ipcCanDrawer, ipcAllowed });
ipcClearAdminSession = function (...a) { return ctx.ipcClearAdminSession(...a); };
ipcIsAdmin = function (...a) { return ctx.ipcIsAdmin(...a); };
ipcErr = function (...a) { return ctx.ipcErr(...a); };
ipcSessionFile = function (...a) { return ctx.ipcSessionFile(...a); };
ipcSessionTokenSave = function (...a) { return ctx.ipcSessionTokenSave(...a); };
ipcSessionTokenOk = function (...a) { return ctx.ipcSessionTokenOk(...a); };
ipcLegacyHash = function (...a) { return ctx.ipcLegacyHash(...a); };
ipcVerifyStoredPw = function (...a) { return ctx.ipcVerifyStoredPw(...a); };
ipcSessionLogin = function (...a) { return ctx.ipcSessionLogin(...a); };
ipcSenderOk = function (...a) { return ctx.ipcSenderOk(...a); };
ipcCanDrawer = function (...a) { return ctx.ipcCanDrawer(...a); };
ipcAllowed = function (...a) { return ctx.ipcAllowed(...a); };
};
