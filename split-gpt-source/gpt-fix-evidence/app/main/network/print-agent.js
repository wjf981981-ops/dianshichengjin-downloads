'use strict';
/* split-deep: 原 main.js 第2952-3117行逐字切分 (局域网打印代理)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101791(__fsL101789){
if (__fsL101789.__up.ctx.printAgentTokenCache && !__fsL101789.rotate && Date.now() < __fsL101789.__up.ctx.printAgentTokenExpiresAt) return {__r:1,v:(__fsL101789.__up.ctx.printAgentTokenCache)};
__fsL101789.token=('');__fsL101789.createdAt=(0);
__fsL101789.f=(__fsL101789.__up.path.join(__fsL101789.__up.app.getPath('userData'), 'print-agent.json'));
try {
    if (__fsL101789.__up.fs.existsSync(__fsL101789.f)) { const j = JSON.parse(__fsL101789.__up.fs.readFileSync(__fsL101789.f, 'utf8'));
      __fsL101789.token = String(j.token || ''); __fsL101789.createdAt = +j.createdAt || 0; }
  } catch (e) {}
if (__fsL101789.rotate || (__fsL101789.token && __fsL101789.createdAt && Date.now() - __fsL101789.createdAt > __fsL101789.__up.ctx.PRINT_TOKEN_TTL_MS)) __fsL101789.token = '';
}
function __fsc101792(__fsL101789){
if (__fsL101789.token && !__fsL101789.createdAt) { __fsL101789.createdAt = Date.now(); // 旧令牌补记创建时间, 30天后轮换
    try { __fsL101789.__up.fs.writeFileSync(__fsL101789.f, JSON.stringify({ token:__fsL101789.token, createdAt:__fsL101789.createdAt }), { mode: 0o600 }); } catch (e) {} }
if (!__fsL101789.token) {
    __fsL101789.token = require('crypto').randomBytes(24).toString('hex');
    try {
      __fsL101789.__up.fs.mkdirSync(__fsL101789.__up.path.dirname(__fsL101789.f), { recursive: true });
      __fsL101789.__up.fs.writeFileSync(__fsL101789.f, JSON.stringify({ token:__fsL101789.token, createdAt: Date.now() }), { mode: 0o600 });
    } catch (e) {}
  }
__fsL101789.__up.ctx.printAgentTokenCache = __fsL101789.token;
__fsL101789.__up.ctx.printAgentTokenExpiresAt = (__fsL101789.createdAt && !__fsL101789.rotate ? __fsL101789.createdAt : Date.now()) + __fsL101789.__up.ctx.PRINT_TOKEN_TTL_MS;
return {__r:1,v:(__fsL101789.token)};
}
function __fsd101790(Lup,__this,__args,rotate){var __fsL101789={__up:Lup,__this:__this,__args:__args};__fsL101789.rotate=rotate;var __hs=[__fsc101791,__fsc101792];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101789);if(__o&&__o.__r)return __o.v}}
function __fsc101794(__fsL101789){
__fsL101789.token=(__fsL101789.__up.printAgentToken());
__fsL101789.given=(String((__fsL101789.req.headers && __fsL101789.req.headers['x-print-token']) || ''));
if (__fsL101789.given && __fsL101789.token) {
    const a = Buffer.from(__fsL101789.given), b = Buffer.from(__fsL101789.token);
    if (a.length === b.length && require('crypto').timingSafeEqual(a, b)) return {__r:1,v:(true)};
    // 令牌不对: 局域网来源在下面本机判定处被拒; 本机来源仍免验(见下)
  }
__fsL101789.origin=(String((__fsL101789.req.headers && __fsL101789.req.headers.origin) || ''));
if (__fsL101789.origin && __fsL101789.origin !== 'null' && !/^file:/i.test(__fsL101789.origin)) return {__r:1,v:(false)};
}
function __fsc101795(__fsL101789){
__fsL101789.ip=(String((__fsL101789.req.socket && __fsL101789.req.socket.remoteAddress) || '').replace(/^::ffff:/, ''));
if (__fsL101789.ip === '127.0.0.1' || __fsL101789.ip === '::1') return {__r:1,v:(true)};
try {
    const ifs = __fsL101789.__up._os.networkInterfaces() || {};
    for (__fsL101789.name of Object.keys(ifs))
      for (__fsL101789.a of ifs[__fsL101789.name] || [])
        if (__fsL101789.a && __fsL101789.a.address === __fsL101789.ip) return {__r:1,v:(true)};
  } catch (e) {}
return {__r:1,v:(false)};
}
function __fsd101793(Lup,__this,__args,req){var __fsL101789={__up:Lup,__this:__this,__args:__args};__fsL101789.req=req;var __hs=[__fsc101794,__fsc101795];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101789);if(__o&&__o.__r)return __o.v}}
function __fsc101799(__fsL101789){
if (__fsL101789.__up.__up.printAgentRateLimited(__fsL101789.req))
        return {__r:1,v:(__fsL101789.send(429, { ok: false, error: '令牌错误次数太多，5分钟后再试' }))};
if (!__fsL101789.__up.__up.printAgentSubnetOk(__fsL101789.req)) {
        __fsL101789.__up.__up.printAgentAuthFail(__fsL101789.req);
        return {__r:1,v:(__fsL101789.send(403, { ok: false, error: '只允许局域网内设备借打印' }))};
      }
__fsL101789.authOk=(__fsL101789.req.url === '/drawer' ? __fsL101789.__up.__up.printAgentTokenOk(__fsL101789.req) : __fsL101789.__up.__up.printAgentAuthOk(__fsL101789.req));
if (!__fsL101789.authOk) {
        __fsL101789.__up.__up.printAgentAuthFail(__fsL101789.req);
        return {__r:1,v:(__fsL101789.send(401, { ok: false, error: __fsL101789.req.url === '/drawer'
          ? '开钱箱必须带打印助手令牌（在收银机打印设置里查看）' : '打印助手令牌不对' }))};
      }
if (__fsL101789.req.url === '/drawer' && __fsL101789.__up.__up.ctx.DSCJ_DB_BLOCKED)
        return {__r:1,v:(__fsL101789.send(503, { ok: false, blocked: true, error: __fsL101789.__up.__up.ctx.DSCJ_DB_BLOCKED }))};
__fsL101789.data=('');
__fsL101789.req.on('data', (c) => { __fsL101789.data += c; if (__fsL101789.data.length > 6 * 1024 * 1024) __fsL101789.req.destroy(); });
__fsL101789.req.on('end', async () => {
        try {
          const body = JSON.parse(__fsL101789.data || '{}');
          const payload = __fsL101789.req.url === '/drawer'
            ? { printer: { ip: body.ip, port: body.port, name: body.printerName },
                dataBase64: Buffer.from([0x1B, 0x70, 0x00, 0x19, 0xFA]).toString('base64'), title: '开钱箱' }
            : { title: body.title, text: body.text, dataBase64: body.dataBase64,
                printer: { ip: body.ip, port: body.port, name: body.printerName } };
          /* 打印助手 HTTP 已验 X-Print-Token/本机来源(见 printAgentAuthOk), 含 /drawer 在内按令牌授权 */
          const r = await __fsL101789.__up.__up.doPrintRaw(payload, { drawerAuthorized: true });
          __fsL101789.send(200, { ok: true, channel: r.channel, sent: r.sent,
            printed: r.printed, confirmed: r.confirmed, delivery: r.delivery,
            drawerBlocked: r.drawerBlocked });
        } catch (e) { __fsL101789.send(500, { ok: false, error: String(e && e.message || e) }); }
      });
return {__r:1,v:undefined};
}
function __fsc101801(__fsL101789){
__fsL101789.send=((code, obj) => {
      const body = JSON.stringify(obj);
      const headers = { 'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Headers': 'Content-Type,X-Print-Token',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Vary': 'Origin' };
      const acao = __fsL101789.__up.__up.lanCorsOrigin(__fsL101789.req); if (acao) headers['Access-Control-Allow-Origin'] = acao;
      __fsL101789.res.writeHead(code, headers);
      __fsL101789.res.end(body);
    });
if (!__fsL101789.__up.__up.lanGuardOk(__fsL101789.req)) return {__r:1,v:(__fsL101789.send(403, { ok: false, error: 'forbidden_origin' }))};
if (__fsL101789.req.method === 'OPTIONS') return {__r:1,v:(__fsL101789.send(200, { ok: true }))};
if (__fsL101789.req.method === 'GET' && __fsL101789.req.url === '/health')
      return {__r:1,v:(__fsL101789.send(200, { ok: true, app: '点食成金打印助手', version: __fsL101789.__up.__up.currentVersion() }))};
if (__fsL101789.req.method === 'GET' && __fsL101789.req.url === '/printers') {
      if (!__fsL101789.__up.__up.printAgentAuthOk(__fsL101789.req))
        return {__r:1,v:(__fsL101789.send(401, { ok: false, error: '打印助手令牌不对' }))};
      __fsL101789.__up.__up.windowsPrinters().then(list => __fsL101789.send(200, { ok: true,
        printers: list.map(p => ({ name: p.name, isDefault: !!p.isDefault })) }))
        .catch(e => __fsL101789.send(500, { ok: false, error: String(e && e.message || e) }));
      return {__r:1,v:undefined};
    }
}
function __fsc101802(__fsL101789){
if(__fsL101789.req.method === 'POST' && (__fsL101789.req.url === '/print' || __fsL101789.req.url === '/drawer')){var __fso101800=__fsc101799(__fsL101789);if(__fso101800&&(__fso101800.__r||__fso101800.__b||__fso101800.__c))return __fso101800;}
__fsL101789.send(404, { ok: false, error: 'not found' });
}
function __fsd101798(Lup,__this,__args,req,res){var __fsL101789={__up:Lup,__this:__this,__args:__args};__fsL101789.req=req;__fsL101789.res=res;var __hs=[__fsc101801,__fsc101802];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101789);if(__o&&__o.__r)return __o.v}}
function __fsp101797(__fsL101789){return ((req,res)=>__fsd101798(__fsL101789,__fsL101789.__this,__fsL101789.__args,req,res))}
function __fsc101803(__fsL101789){
if (__fsL101789.__up.ctx.printAgentServer) return {__r:1,v:undefined};
__fsL101789.__up.printAgentToken();
__fsL101789.server=((__fsL101789.__up.ctx.http).createServer(__fsp101797(__fsL101789)));
__fsL101789.server.on('error', () => { __fsL101789.__up.ctx.printAgentServer = null; });
__fsL101789.server.listen(18080, '0.0.0.0', () => { __fsL101789.__up.ctx.printAgentServer = __fsL101789.server; });
}
function __fsd101796(Lup,__this,__args){var __fsL101789={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101803];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101789);if(__o&&__o.__r)return __o.v}}
function __fsc101804(__fsL101789){
__fsL101789.lanHostOk=function lanHostOk(req) {
  const host = String((req.headers && req.headers.host) || '').trim();
  const name = host.replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
  return name === 'localhost' || /^\d{1,3}(\.\d{1,3}){3}$/.test(name) || /^[0-9a-fA-F:]+$/.test(name);
};
}
function __fsc101805(__fsL101789){
__fsL101789.lanOriginOk=function lanOriginOk(req) {
  const origin = String((req.headers && req.headers.origin) || '').trim();
  if (!origin || origin === 'null' || /^file:/i.test(origin)) return true;
  try {
    const u = new URL(origin);
    return (u.protocol === 'http:' || u.protocol === 'https:') &&
      u.host === String((req.headers && req.headers.host) || '').trim();
  } catch (e) { return false; }
};
__fsL101789.lanGuardOk=function lanGuardOk(req) { return __fsL101789.lanHostOk(req) && __fsL101789.lanOriginOk(req); };
}
function __fsc101806(__fsL101789){
__fsL101789.lanCorsOrigin=function lanCorsOrigin(req) {
  const origin = req && String((req.headers && req.headers.origin) || '').trim();
  if (!origin) return '';
  if (origin === 'null' || /^file:/i.test(origin)) return 'null';
  return __fsL101789.lanOriginOk(req) ? origin : '';
};
__fsL101789.printAgentToken=function printAgentToken(rotate){return __fsd101790(__fsL101789,this,arguments,rotate)};
__fsL101789.printAgentTokenOk=function printAgentTokenOk(req) {
  const token = __fsL101789.printAgentToken();
  const given = String((req.headers && req.headers['x-print-token']) || '');
  if (!given || !token) return false;
  const a = Buffer.from(given), b = Buffer.from(token);
  return a.length === b.length && require('crypto').timingSafeEqual(a, b);
};
}
function __fsc101807(__fsL101789){
__fsL101789.printAgentSubnetOk=function printAgentSubnetOk(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || '').replace(/^::ffff:/, '');
  return ip === '127.0.0.1' || ip === '::1' ||
    /^10\./.test(ip) || /^192\.168\./.test(ip) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) || /^169\.254\./.test(ip);
};
__fsL101789.printAgentRateLimited=function printAgentRateLimited(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || '');
  const now = Date.now();
  const arr = (__fsL101789.ctx._printAuthFails.get(ip) || []).filter(t => now - t < 5 * 60000);
  __fsL101789.ctx._printAuthFails.set(ip, arr);
  return arr.length >= 20;
};
}
function __fsc101808(__fsL101789){
__fsL101789.printAgentAuthFail=function printAgentAuthFail(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || '');
  const arr = __fsL101789.ctx._printAuthFails.get(ip) || [];
  arr.push(Date.now());
  __fsL101789.ctx._printAuthFails.set(ip, arr);
  if (__fsL101789.ctx._printAuthFails.size > 500) __fsL101789.ctx._printAuthFails.clear();
};
__fsL101789.printAgentAuthOk=function printAgentAuthOk(req){return __fsd101793(__fsL101789,this,arguments,req)};
__fsL101789.startPrintAgent=function startPrintAgent(){return __fsd101796(__fsL101789,this,arguments)};
}
function __fsc101809(__fsL101789){
({_os:__fsL101789._os,app:__fsL101789.app,fs:__fsL101789.fs,ipcMain:__fsL101789.ipcMain,path:__fsL101789.path}=(__fsL101789.ctx));
__fsL101789.currentVersion=((...a) => __fsL101789.ctx.currentVersion(...a));
__fsL101789.doPrintRaw=((...a) => __fsL101789.ctx.doPrintRaw(...a));
__fsL101789.windowsPrinters=((...a) => __fsL101789.ctx.windowsPrinters(...a));
__fsL101789.ctx.printAgentServer = null;
__fsL101789.ctx.printAgentTokenCache = '';
__fsL101789.ctx.PRINT_TOKEN_TTL_MS = 30 * 86400000;
__fsL101789.ctx.printAgentTokenExpiresAt = 0;
__fsL101789.ctx._printAuthFails = new Map();
try { __fsL101789.ipcMain.handle('dscj-print-agent-token', async () => ({ ok: true, token: __fsL101789.printAgentToken(), expiresAt: __fsL101789.ctx.printAgentTokenExpiresAt })); } catch (e) {}
try { __fsL101789.ipcMain.handle('dscj-print-agent-token-rotate', async () => ({ ok: true, token: __fsL101789.printAgentToken(true), expiresAt: __fsL101789.ctx.printAgentTokenExpiresAt })); } catch (e) {}
if (__fsL101789.ctx.gotSingleLock) __fsL101789.app.whenReady().then(() => { try { __fsL101789.startPrintAgent(); } catch (e) {} });
Object.assign(__fsL101789.ctx, { lanHostOk:__fsL101789.lanHostOk, lanOriginOk:__fsL101789.lanOriginOk, lanGuardOk:__fsL101789.lanGuardOk, lanCorsOrigin:__fsL101789.lanCorsOrigin, printAgentToken:__fsL101789.printAgentToken, printAgentTokenOk:__fsL101789.printAgentTokenOk, printAgentSubnetOk:__fsL101789.printAgentSubnetOk, printAgentRateLimited:__fsL101789.printAgentRateLimited, printAgentAuthFail:__fsL101789.printAgentAuthFail, printAgentAuthOk:__fsL101789.printAgentAuthOk, startPrintAgent:__fsL101789.startPrintAgent });
__fsL101789.lanHostOk = function (...a) { return __fsL101789.ctx.lanHostOk(...a); };
__fsL101789.lanOriginOk = function (...a) { return __fsL101789.ctx.lanOriginOk(...a); };
__fsL101789.lanGuardOk = function (...a) { return __fsL101789.ctx.lanGuardOk(...a); };
__fsL101789.lanCorsOrigin = function (...a) { return __fsL101789.ctx.lanCorsOrigin(...a); };
__fsL101789.printAgentToken = function (...a) { return __fsL101789.ctx.printAgentToken(...a); };
__fsL101789.printAgentTokenOk = function (...a) { return __fsL101789.ctx.printAgentTokenOk(...a); };
__fsL101789.printAgentSubnetOk = function (...a) { return __fsL101789.ctx.printAgentSubnetOk(...a); };
__fsL101789.printAgentRateLimited = function (...a) { return __fsL101789.ctx.printAgentRateLimited(...a); };
__fsL101789.printAgentAuthFail = function (...a) { return __fsL101789.ctx.printAgentAuthFail(...a); };
__fsL101789.printAgentAuthOk = function (...a) { return __fsL101789.ctx.printAgentAuthOk(...a); };
__fsL101789.startPrintAgent = function (...a) { return __fsL101789.ctx.startPrintAgent(...a); };
}
module.exports = function register(ctx){var __fsL101789={__this:this,__args:arguments};__fsL101789.ctx=ctx;var __hs=[__fsc101804,__fsc101805,__fsc101806,__fsc101807,__fsc101808,__fsc101809];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101789);if(__o&&__o.__r)return __o.v}};
