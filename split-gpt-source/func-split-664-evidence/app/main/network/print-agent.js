'use strict';
/* split-deep: 原 main.js 第2952-3117行逐字切分 (局域网打印代理)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { _os, app, fs, ipcMain, path } = ctx;
const currentVersion = (...a) => ctx.currentVersion(...a);
const doPrintRaw = (...a) => ctx.doPrintRaw(...a);
const windowsPrinters = (...a) => ctx.windowsPrinters(...a);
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
ctx.printAgentServer = null;
ctx.printAgentTokenCache = '';
ctx.PRINT_TOKEN_TTL_MS = 30 * 86400000; // S004 打印令牌缩短为30天过期自动轮换(原180天)
ctx.printAgentTokenExpiresAt = 0;
function printAgentToken(rotate) {
  if (ctx.printAgentTokenCache && !rotate && Date.now() < ctx.printAgentTokenExpiresAt) return ctx.printAgentTokenCache;
  let token = '', createdAt = 0;
  const f = path.join(app.getPath('userData'), 'print-agent.json');
  try {
    if (fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f, 'utf8'));
      token = String(j.token || ''); createdAt = +j.createdAt || 0; }
  } catch (e) {}
  if (rotate || (token && createdAt && Date.now() - createdAt > ctx.PRINT_TOKEN_TTL_MS)) token = '';
  if (token && !createdAt) { createdAt = Date.now(); // 旧令牌补记创建时间, 30天后轮换
    try { fs.writeFileSync(f, JSON.stringify({ token, createdAt }), { mode: 0o600 }); } catch (e) {} }
  if (!token) {
    token = require('crypto').randomBytes(24).toString('hex');
    try {
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, JSON.stringify({ token, createdAt: Date.now() }), { mode: 0o600 });
    } catch (e) {}
  }
  ctx.printAgentTokenCache = token;
  ctx.printAgentTokenExpiresAt = (createdAt && !rotate ? createdAt : Date.now()) + ctx.PRINT_TOKEN_TTL_MS;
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
ctx._printAuthFails = new Map(); // ip -> [ts]
function printAgentRateLimited(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || '');
  const now = Date.now();
  const arr = (ctx._printAuthFails.get(ip) || []).filter(t => now - t < 5 * 60000);
  ctx._printAuthFails.set(ip, arr);
  return arr.length >= 20;
}
function printAgentAuthFail(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || '');
  const arr = ctx._printAuthFails.get(ip) || [];
  arr.push(Date.now());
  ctx._printAuthFails.set(ip, arr);
  if (ctx._printAuthFails.size > 500) ctx._printAuthFails.clear();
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
  if (ctx.printAgentServer) return;
  printAgentToken(); // 启动即确保令牌已生成并持久化
  const server = ctx.http.createServer((req, res) => {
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
      if (req.url === '/drawer' && ctx.DSCJ_DB_BLOCKED)
        return send(503, { ok: false, blocked: true, error: ctx.DSCJ_DB_BLOCKED });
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
  server.on('error', () => { ctx.printAgentServer = null; });
  server.listen(18080, '0.0.0.0', () => { ctx.printAgentServer = server; });
}
try { ipcMain.handle('dscj-print-agent-token', async () => ({ ok: true, token: printAgentToken(), expiresAt: ctx.printAgentTokenExpiresAt })); } catch (e) {}
try { ipcMain.handle('dscj-print-agent-token-rotate', async () => ({ ok: true, token: printAgentToken(true), expiresAt: ctx.printAgentTokenExpiresAt })); } catch (e) {} // T673 手动轮换(老板角色)
if (ctx.gotSingleLock) app.whenReady().then(() => { try { startPrintAgent(); } catch (e) {} });

Object.assign(ctx, { lanHostOk, lanOriginOk, lanGuardOk, lanCorsOrigin, printAgentToken, printAgentTokenOk, printAgentSubnetOk, printAgentRateLimited, printAgentAuthFail, printAgentAuthOk, startPrintAgent });
lanHostOk = function (...a) { return ctx.lanHostOk(...a); };
lanOriginOk = function (...a) { return ctx.lanOriginOk(...a); };
lanGuardOk = function (...a) { return ctx.lanGuardOk(...a); };
lanCorsOrigin = function (...a) { return ctx.lanCorsOrigin(...a); };
printAgentToken = function (...a) { return ctx.printAgentToken(...a); };
printAgentTokenOk = function (...a) { return ctx.printAgentTokenOk(...a); };
printAgentSubnetOk = function (...a) { return ctx.printAgentSubnetOk(...a); };
printAgentRateLimited = function (...a) { return ctx.printAgentRateLimited(...a); };
printAgentAuthFail = function (...a) { return ctx.printAgentAuthFail(...a); };
printAgentAuthOk = function (...a) { return ctx.printAgentAuthOk(...a); };
startPrintAgent = function (...a) { return ctx.startPrintAgent(...a); };
};
