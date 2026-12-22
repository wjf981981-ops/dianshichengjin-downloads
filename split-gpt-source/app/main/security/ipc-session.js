'use strict';
/* split-deep: 原 main.js 第26-260行逐字切分 (IPC 会话/角色校验)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101832(__fsL101830){
if (!__fsL101830.token || typeof __fsL101830.token !== 'string' || __fsL101830.token.length > 128) return {__r:1,v:(false)};
__fsL101830.f=(__fsL101830.__up.ipcSessionFile());
if (!__fsL101830.f || !__fsL101830.__up.fs.existsSync(__fsL101830.f)) return {__r:1,v:(false)};
__fsL101830.c=(JSON.parse(__fsL101830.__up.fs.readFileSync(__fsL101830.f, 'utf8')));
if (!__fsL101830.c || !__fsL101830.c.hash || Date.now() > (+__fsL101830.c.exp || 0)) return {__r:1,v:(false)};
__fsL101830.crypto=(require('crypto'));
__fsL101830.h=(__fsL101830.crypto.createHash('sha256').update(__fsL101830.token).digest('hex'));
if (__fsL101830.h.length !== String(__fsL101830.c.hash).length ||
        !__fsL101830.crypto.timingSafeEqual(Buffer.from(__fsL101830.h), Buffer.from(String(__fsL101830.c.hash)))) return {__r:1,v:(false)};
__fsL101830.__up.ctx.ipcSession.merchantId = String(__fsL101830.c.merchantId || '');
}
function __fsc101833(__fsL101830){
__fsL101830.__up.ctx.ipcSession.account = String(__fsL101830.c.account || '');
__fsL101830.__up.ctx.ipcSession.expiresAt = +__fsL101830.c.exp || 0;
return {__r:1,v:(true)};
}
function __fsc101836(__fsL101830){
return {__r:1,v:(false)};
}
function __fsc101838(__fsL101830){
try{var __fso101834=__fsc101832(__fsL101830);if(!__fso101834)__fso101834=__fsc101833(__fsL101830);if(__fso101834&&(__fso101834.__r||__fso101834.__b||__fso101834.__c))return __fso101834;}catch(__fse101835){__fsL101830.e=__fse101835;var __fso101837=__fsc101836(__fsL101830);if(__fso101837&&(__fso101837.__r||__fso101837.__b||__fso101837.__c))return __fso101837;}
}
function __fsd101831(Lup,__this,__args,token){var __fsL101830={__up:Lup,__this:__this,__args:__args};__fsL101830.token=token;var __hs=[__fsc101838];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101830);if(__o&&__o.__r)return __o.v}}
function __fsc101840(__fsL101830){
__fsL101830.db=(__fsL101830.__up.getDb());
if (__fsL101830.db) for (__fsL101830.key of ['pcpos_v1', 'pcpos_test_v1']) {
      const l = __fsL101830.db.load(__fsL101830.key);
      if (!l || !l.ok || !l.payload) continue;
      let obj = null; try { obj = JSON.parse(l.payload); } catch (e) {}
      const x = obj && Array.isArray(obj.storeAccounts) && obj.storeAccounts.filter(a =>
        a && String(a.merchantId) === __fsL101830.mid && a.account === __fsL101830.acc)[0];
      if (x && __fsL101830.__up.ipcVerifyStoredPw('pos-merchant:' + __fsL101830.mid, __fsL101830.pw, x.passHash)) { __fsL101830.ok = true; break; }
    }
}
function __fsc101844(__fsL101830){
__fsL101830.mid=(String(__fsL101830.merchantId || '').slice(0, 32));
__fsL101830.acc=(String(__fsL101830.account || '').slice(0, 64));
if (!__fsL101830.mid || !__fsL101830.acc || typeof __fsL101830.pw !== 'string' || !__fsL101830.pw || __fsL101830.pw.length > 128)
    return {__r:1,v:({ ok: false, error: 'bad_credentials' })};
if (Date.now() < __fsL101830.__up.ctx._ipcLoginFails.lockUntil)
    return {__r:1,v:({ ok: false, error: 'locked', retryAfterSec: Math.ceil((__fsL101830.__up.ctx._ipcLoginFails.lockUntil - Date.now()) / 1000) })};
__fsL101830.ok=(false);
}
function __fsc101845(__fsL101830){
try{var __fso101841=__fsc101840(__fsL101830);if(__fso101841&&(__fso101841.__r||__fso101841.__b||__fso101841.__c))return __fso101841;}catch(__fse101842){__fsL101830.e=__fse101842;var __fso101843=undefined(__fsL101830);if(__fso101843&&(__fso101843.__r||__fso101843.__b||__fso101843.__c))return __fso101843;}
if (!__fsL101830.ok) {
    __fsL101830.__up.ctx._ipcLoginFails.n++;
    if (__fsL101830.__up.ctx._ipcLoginFails.n >= 5) { __fsL101830.__up.ctx._ipcLoginFails.lockUntil = Date.now() + 5 * 60000; __fsL101830.__up.ctx._ipcLoginFails.n = 0; }
    return {__r:1,v:({ ok: false, error: 'bad_credentials' })};
  }
__fsL101830.__up.ctx._ipcLoginFails.n = 0;
__fsL101830.__up.ctx.ipcSession.verified = true;
__fsL101830.__up.ctx.ipcSession.verifiedAt = Date.now();
__fsL101830.__up.ctx.ipcSession.expiresAt = Date.now() + __fsL101830.__up.ctx.IPC_SESSION_TTL_MS;
__fsL101830.__up.ctx.ipcSession.merchantId = __fsL101830.mid;
__fsL101830.__up.ctx.ipcSession.account = __fsL101830.acc;
return {__r:1,v:({ ok: true, token: __fsL101830.__up.ipcSessionTokenSave() })};
}
function __fsd101839(Lup,__this,__args,merchantId,account,pw){var __fsL101830={__up:Lup,__this:__this,__args:__args};__fsL101830.merchantId=merchantId;__fsL101830.account=account;__fsL101830.pw=pw;var __hs=[__fsc101844,__fsc101845];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101830);if(__o&&__o.__r)return __o.v}}
function __fsc101846(__fsL101830){
__fsL101830.ipcClearAdminSession=function ipcClearAdminSession(deleteTokenFile) {
  __fsL101830.ctx.ipcSession.verified = false; __fsL101830.ctx.ipcSession.verifiedAt = 0; __fsL101830.ctx.ipcSession.expiresAt = 0;
  if (deleteTokenFile) {
    try { const f = __fsL101830.ipcSessionFile(); if (f && __fsL101830.fs.existsSync(f)) __fsL101830.fs.unlinkSync(f); } catch (e) {}
  }
};
__fsL101830.ipcIsAdmin=function ipcIsAdmin() {
  if (!__fsL101830.ctx.ipcSession.verified || !__fsL101830.ctx.IPC_ADMIN_ROLES[__fsL101830.ctx.ipcSession.role]) return false;
  /* S002 会话过期检查: 验真超过12小时自动清管理员会话, 不无限期有效 */
  if (__fsL101830.ctx.ipcSession.expiresAt && Date.now() > __fsL101830.ctx.ipcSession.expiresAt) {
    __fsL101830.ipcClearAdminSession(true);
    return false;
  }
  return true;
};
__fsL101830.ipcErr=function ipcErr(e) {
  let t = String((e && e.message) || e || 'error');
  t = t.replace(/[A-Za-z]:\\[^\s'"]+/g, '<path>')
    .replace(/\/(?:home|Users|var|tmp|opt|etc)\/[^\s'"]+/g, '<path>')
    .replace(/(token|secret|password|passwd|api[_-]?key)\s*[:=]\s*\S+/gi, '$1=***')
    .replace(/\b[0-9a-f]{48,}\b/gi, '***');
  return t.slice(0, 200);
};
__fsL101830.ipcSessionFile=function ipcSessionFile() {
  try { return __fsL101830.path.join(__fsL101830.app.getPath('userData'), 'ipc-session.json'); } catch (e) { return null; }
};
}
function __fsc101847(__fsL101830){
__fsL101830.ipcSessionTokenSave=function ipcSessionTokenSave() {
  try {
    const crypto = require('crypto');
    const token = crypto.randomBytes(24).toString('hex');
    const f = __fsL101830.ipcSessionFile(); if (!f) return '';
    __fsL101830.fs.mkdirSync(__fsL101830.path.dirname(f), { recursive: true });
    __fsL101830.fs.writeFileSync(f, JSON.stringify({
      hash: crypto.createHash('sha256').update(token).digest('hex'),
      merchantId: __fsL101830.ctx.ipcSession.merchantId, account: __fsL101830.ctx.ipcSession.account,
      exp: Date.now() + 12 * 3600000 }), { mode: 0o600 });
    return token;
  } catch (e) { return ''; }
};
__fsL101830.ipcSessionTokenOk=function ipcSessionTokenOk(token){return __fsd101831(__fsL101830,this,arguments,token)};
__fsL101830.ipcLegacyHash=function ipcLegacyHash(scope, pw) {
  let h = 5381; const t = scope + ':' + pw;
  for (__fsL101830.i=(0); __fsL101830.i < t.length; __fsL101830.i++) h = (((h << 5) + h) + t.charCodeAt(__fsL101830.i)) >>> 0;
  return 'h:' + h.toString(16);
};
__fsL101830.ipcVerifyStoredPw=function ipcVerifyStoredPw(scope, pw, stored) {
  stored = String(stored || '');
  if (!stored || stored === 'server-verified') return false;
  const m = /^(p2w?)\$(\d+)\$([0-9a-f]+)\$([0-9a-f]+)$/.exec(stored);
  if (m) {
    const iter = Math.max(1, Math.min(600000, parseInt(m[2], 10) || 0));
    const input = m[1] === 'p2w' ? scope + ':' + __fsL101830.ipcLegacyHash(scope, pw) : scope + ':' + pw;
    try {
      const got = require('crypto').pbkdf2Sync(input, Buffer.from(m[3], 'hex'), iter, 32, 'sha256').toString('hex');
      return got.length === m[4].length &&
        require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(m[4]));
    } catch (e) { return false; }
  }
  if (stored.indexOf('h:') === 0) return __fsL101830.ipcLegacyHash(scope, pw) === stored;
  return false;
};
__fsL101830.ipcSessionLogin=function ipcSessionLogin(merchantId,account,pw){return __fsd101839(__fsL101830,this,arguments,merchantId,account,pw)};
}
function __ipcNormPath(x){return String(x||'').replace(/\\/g,'/').toLowerCase()}
function __ipcHotPathOk(L,p){
  let ud='';try{ud=__ipcNormPath(L.app.getPath('userData'))}catch(e){}
  return !!ud&&new RegExp('^'+ud.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+
    '/hot-update/[^/]+/index\.html$').test(p);
}
function __ipcSenderPathOk(L,event){
  try{
    if(!event||!event.sender||!event.senderFrame)return false;
    if(event.senderFrame.parent)return false; // V06: only main frame
    const wins=L.BrowserWindow.getAllWindows();
    if(!wins.some(w=>w&&!w.isDestroyed()&&w.webContents===event.sender))return false;
    const u=new URL(String(event.senderFrame.url||''));
    if(u.protocol!=='file:')return false;
    let p=decodeURIComponent(u.pathname||'');
    if(/^\/[A-Za-z]:\//.test(p))p=p.slice(1);
    p=__ipcNormPath(p);
    const appDir=__ipcNormPath(L.ctx.appDir);
    if(p===appDir+'/index.html'||p===appDir+'/renderer/index.html')return true;
    return __ipcHotPathOk(L,p);
  }catch(e){return false}
}
function __fsc101848(__fsL101830){
__fsL101830.ipcSenderOk=function ipcSenderOk(event){return __ipcSenderPathOk(__fsL101830,event)};
__fsL101830.ipcProofOk=function ipcProofOk() {
  const s = __fsL101830.ctx.ipcSession || {};
  return !!(s.verified && s.role && (!s.expiresAt || Date.now() <= s.expiresAt));
};
}
function __fsc101849(__fsL101830){
__fsL101830.ipcCanDrawer=function ipcCanDrawer() {
  if (!__fsL101830.ipcProofOk()) return false; // V06: self-reported role/checkout not enough
  return __fsL101830.ipcIsAdmin() || !!__fsL101830.ctx.IPC_DRAWER_ROLES[__fsL101830.ctx.ipcSession.role]
    || (!!__fsL101830.ctx.ipcSession.checkout && !!__fsL101830.ctx.ipcSession.person);
};
__fsL101830.ipcAllowed=function ipcAllowed(channel, event) {
  if (!__fsL101830.ipcSenderOk(event)) return false;
  /* DB004 数据目录异常阻断营业时管理员也登不进来(验真要读库), 允许本机
     主窗口走系统文件夹选择器重新指定数据目录恢复; 其余管理员通道不放行。 */
  if (channel === 'dscj-data-path-choose' && typeof __fsL101830.ctx.DSCJ_CONFIG_ERROR !== 'undefined' && __fsL101830.ctx.DSCJ_CONFIG_ERROR) return true;
  if (__fsL101830.ctx.IPC_ADMIN_ONLY[channel] && !__fsL101830.ipcIsAdmin()) return false;
  if (channel === 'dscj-print-drawer' && !__fsL101830.ipcCanDrawer()) return false;
  return true;
};
}
async function __fsc101852(__fsL101830){
if (!__fsL101830.__up.ipcSenderOk(__fsL101830.event)) return {__r:1,v:({ ok: false, error: 'ipc_not_allowed' })};
__fsL101830.r=(String(__fsL101830.role || '').slice(0, 32));
if (!__fsL101830.r) { // 退出登录/锁屏同步: 清会话与令牌文件(S002)
      __fsL101830.__up.ctx.ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
      try { const f = __fsL101830.__up.ipcSessionFile(); if (f && __fsL101830.__up.fs.existsSync(f)) __fsL101830.__up.fs.unlinkSync(f); } catch (e) {}
      return {__r:1,v:({ ok: true })};
    }
if (!__fsL101830.__up.ctx.IPC_ADMIN_ROLES[__fsL101830.r]) {
      const tokOk = __fsL101830.__up.ipcSessionTokenOk(__fsL101830.token);
      if (!__fsL101830.__up.ctx.ipcSession.verified && !tokOk) {
        __fsL101830.__up.ctx.ipcSession.role = ''; __fsL101830.__up.ctx.ipcSession.checkout = false; __fsL101830.__up.ctx.ipcSession.person = '';
        return {__r:1,v:({ ok: false, error: 'session_proof_required' })};
      }
      __fsL101830.__up.ipcClearAdminSession(!tokOk);
      __fsL101830.__up.ctx.ipcSession.role = __fsL101830.r; __fsL101830.__up.ctx.ipcSession.checkout = !!__fsL101830.checkout;
      __fsL101830.__up.ctx.ipcSession.person = String(__fsL101830.person || '').slice(0, 64);
      return {__r:1,v:({ ok: true })};
    }
if (__fsL101830.__up.ctx.IPC_ADMIN_ROLES[__fsL101830.r] && !__fsL101830.__up.ctx.ipcSession.verified && !__fsL101830.__up.ipcSessionTokenOk(__fsL101830.token)) {
      /* 管理员角色仍拒绝自报; 但结账标志/登录人照常同步(云端验真/测试店
         主进程验不了密码, 钱箱等营业权限不因此误伤), 管理员 IPC 仍不放行 */
      __fsL101830.__up.ctx.ipcSession.checkout = !!__fsL101830.checkout;
      __fsL101830.__up.ctx.ipcSession.person = String(__fsL101830.person || '').slice(0, 64);
      return {__r:1,v:({ ok: false, error: 'session_proof_required' })};
    }
}
async function __fsc101853(__fsL101830){
if (__fsL101830.__up.ctx.IPC_ADMIN_ROLES[__fsL101830.r]) {
      __fsL101830.__up.ctx.ipcSession.verified = true;
      if (!__fsL101830.__up.ctx.ipcSession.verifiedAt) __fsL101830.__up.ctx.ipcSession.verifiedAt = Date.now();
      if (!__fsL101830.__up.ctx.ipcSession.expiresAt) __fsL101830.__up.ctx.ipcSession.expiresAt = Date.now() + __fsL101830.__up.ctx.IPC_SESSION_TTL_MS;
    }
__fsL101830.__up.ctx.ipcSession.role = __fsL101830.r;
__fsL101830.__up.ctx.ipcSession.checkout = !!__fsL101830.checkout;
__fsL101830.__up.ctx.ipcSession.person = String(__fsL101830.person || '').slice(0, 64);
return {__r:1,v:({ ok: true })};
}
async function __fsd101851(Lup,__this,__args,event,role,person,token,checkout){var __fsL101830={__up:Lup,__this:__this,__args:__args};__fsL101830.event=event;__fsL101830.role=role;__fsL101830.person=person;__fsL101830.token=token;__fsL101830.checkout=checkout;var __hs=[__fsc101852,__fsc101853];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101830);if(__o&&__o.__r)return __o.v}}
function __fsp101850(__fsL101830){return (async (event,role,person,token,checkout)=>__fsd101851(__fsL101830,__fsL101830.__this,__fsL101830.__args,event,role,person,token,checkout))}
function __fsc101854(__fsL101830){
({BrowserWindow:__fsL101830.BrowserWindow,app:__fsL101830.app,fs:__fsL101830.fs,ipcMain:__fsL101830.ipcMain,path:__fsL101830.path}=(__fsL101830.ctx));
__fsL101830.getDb=((...a) => __fsL101830.ctx.getDb(...a));
__fsL101830.ctx.ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
__fsL101830.ctx.IPC_SESSION_TTL_MS = 12 * 3600000;
__fsL101830.ctx._ipcLoginFails = { n: 0, lockUntil: 0 };
__fsL101830.ctx.IPC_ADMIN_ROLES = { '集团总经理': 1, '老板': 1, '店长': 1, '管理员': 1, '平台总账号': 1, '集团账号': 1 };
__fsL101830.ctx.IPC_ADMIN_ONLY = { 'dscj-data-path-choose': 1, 'dscj-db-restore': 1, 'dscj-db-archive': 1,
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
__fsL101830.ctx.IPC_DRAWER_ROLES = { '店长': 1, '收银': 1, '收银员': 1 };
__fsL101830._handle=(__fsL101830.ipcMain.handle.bind(__fsL101830.ipcMain));__fsL101830._on=(__fsL101830.ipcMain.on.bind(__fsL101830.ipcMain));
__fsL101830.ipcMain.handle = (channel, fn) => __fsL101830._handle(channel, async (event, ...args) => {
    if (!__fsL101830.ipcAllowed(channel, event)) return { ok: false, error: 'ipc_not_allowed' };
    return fn(event, ...args);
  });
__fsL101830.ipcMain.on = (channel, fn) => __fsL101830._on(channel, (event, ...args) => {
    if (!__fsL101830.ipcAllowed(channel, event)) { try { event.returnValue = { ok: false, error: 'ipc_not_allowed' }; } catch (e) {} return; }
    return fn(event, ...args);
  });
void((__fsL101830._handle)(('dscj-session-set'),__fsp101850(__fsL101830)));
__fsL101830._handle('dscj-session-login', async (event, merchantId, account, pw) => {
    if (!__fsL101830.ipcSenderOk(event)) return { ok: false, error: 'ipc_not_allowed' };
    return __fsL101830.ipcSessionLogin(merchantId, account, pw);
  });
__fsL101830._handle('dscj-session-lock', async (event) => {
    if (!__fsL101830.ipcSenderOk(event)) return { ok: false, error: 'ipc_not_allowed' };
    __fsL101830.ctx.ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
    try { const f = __fsL101830.ipcSessionFile(); if (f && __fsL101830.fs.existsSync(f)) __fsL101830.fs.unlinkSync(f); } catch (e) {}
    return { ok: true, locked: true };
  });
}
function __fsc101855(__fsL101830){
__fsL101830._on('dscj-pbkdf2', (event, pwd, saltHex, iter) => {
    try {
      if (!__fsL101830.ipcSenderOk(event)) { event.returnValue = ''; return; }
      const n = parseInt(iter, 10);
      if (typeof pwd !== 'string' || pwd.length > 512 ||
          !/^[0-9a-f]{16,64}$/i.test(String(saltHex || '')) ||
          !Number.isInteger(n) || n < 1000 || n > 600000) { event.returnValue = ''; return; }
      event.returnValue = require('crypto')
        .pbkdf2Sync(pwd, Buffer.from(String(saltHex), 'hex'), n, 32, 'sha256').toString('hex');
    } catch (e) { try { event.returnValue = ''; } catch (_) {} }
  });
Object.assign(__fsL101830.ctx, { ipcClearAdminSession:__fsL101830.ipcClearAdminSession, ipcIsAdmin:__fsL101830.ipcIsAdmin, ipcErr:__fsL101830.ipcErr, ipcSessionFile:__fsL101830.ipcSessionFile, ipcSessionTokenSave:__fsL101830.ipcSessionTokenSave, ipcSessionTokenOk:__fsL101830.ipcSessionTokenOk, ipcLegacyHash:__fsL101830.ipcLegacyHash, ipcVerifyStoredPw:__fsL101830.ipcVerifyStoredPw, ipcSessionLogin:__fsL101830.ipcSessionLogin, ipcSenderOk:__fsL101830.ipcSenderOk, ipcProofOk:__fsL101830.ipcProofOk, ipcCanDrawer:__fsL101830.ipcCanDrawer, ipcAllowed:__fsL101830.ipcAllowed });
__fsL101830.ipcClearAdminSession = function (...a) { return __fsL101830.ctx.ipcClearAdminSession(...a); };
__fsL101830.ipcIsAdmin = function (...a) { return __fsL101830.ctx.ipcIsAdmin(...a); };
__fsL101830.ipcErr = function (...a) { return __fsL101830.ctx.ipcErr(...a); };
__fsL101830.ipcSessionFile = function (...a) { return __fsL101830.ctx.ipcSessionFile(...a); };
__fsL101830.ipcSessionTokenSave = function (...a) { return __fsL101830.ctx.ipcSessionTokenSave(...a); };
__fsL101830.ipcSessionTokenOk = function (...a) { return __fsL101830.ctx.ipcSessionTokenOk(...a); };
__fsL101830.ipcLegacyHash = function (...a) { return __fsL101830.ctx.ipcLegacyHash(...a); };
__fsL101830.ipcVerifyStoredPw = function (...a) { return __fsL101830.ctx.ipcVerifyStoredPw(...a); };
__fsL101830.ipcSessionLogin = function (...a) { return __fsL101830.ctx.ipcSessionLogin(...a); };
__fsL101830.ipcSenderOk = function (...a) { return __fsL101830.ctx.ipcSenderOk(...a); };
__fsL101830.ipcCanDrawer = function (...a) { return __fsL101830.ctx.ipcCanDrawer(...a); };
__fsL101830.ipcAllowed = function (...a) { return __fsL101830.ctx.ipcAllowed(...a); };
}
module.exports = function register(ctx){var __fsL101830={__this:this,__args:arguments};__fsL101830.ctx=ctx;var __hs=[__fsc101846,__fsc101847,__fsc101848,__fsc101849,__fsc101854,__fsc101855];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101830);if(__o&&__o.__r)return __o.v}};
