'use strict';
/* split-deep: 原 main.js 第4286-4548行逐字切分 (多机配置/发现/同步 HTTP)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BrowserWindow, _os, app, fs, ipcMain, path } = ctx;
const dbKeyOk = (...a) => ctx.dbKeyOk(...a);
const ipcIsAdmin = (...a) => ctx.ipcIsAdmin(...a);
const kdsDb = (...a) => ctx.kdsDb(...a);
const kdsEnsureIdentity = (...a) => ctx.kdsEnsureIdentity(...a);
const kdsHttpSend = (...a) => ctx.kdsHttpSend(...a);
const lanCorsOrigin = (...a) => ctx.lanCorsOrigin(...a);
function mmCfgFile() { try { return path.join(app.getPath('userData'), 'multi-machine.json'); } catch (e) { return null; } }
function mmCfg() {
  try { const f = mmCfgFile(); const c = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (c && typeof c === 'object') return c; } catch (e) {}
  return {};
}
function mmCfgSave(patch) {
  const c = Object.assign({}, mmCfg(), patch || {});
  if (!c.deviceId) c.deviceId = 'mm-' + ctx.kdsCrypto.randomBytes(6).toString('hex');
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
ctx.mmDiscovered = new Map(); // ip -> {ip,store_name,pos_id,at}
ctx.mmUdpListen = null;
function mmStartDiscovery() {
  if (ctx.mmUdpListen) return;
  try {
    const sock = ctx.dgram.createSocket({ type: 'udp4', reuseAddr: true });
    ctx.mmUdpListen = sock;
    sock.on('error', () => { try { sock.close(); } catch (e) {} if (ctx.mmUdpListen === sock) ctx.mmUdpListen = null; });
    sock.on('message', (buf, rinfo) => {
      try { const j = JSON.parse(buf.toString('utf8'));
        if (j && j.type === 'dscj-pos' && j.mm_role !== 'client') {
          ctx.mmDiscovered.set(rinfo.address, { ip: rinfo.address,
            store_name: String(j.store_name || ''), pos_id: String(j.pos_id || ''),
            http_port: j.http_port || ctx.KDS_HTTP_PORT, at: Date.now() });
        } } catch (e) {}
    });
    sock.bind(ctx.KDS_UDP_PORT, () => { try { sock.setBroadcast(true); } catch (e) {} });
  } catch (e) { ctx.mmUdpListen = null; }
}
async function mmHttpHandler(req, res, pathname) {
  const db = kdsDb();
  if (mmRole() !== 'host') return kdsHttpSend(res, 403, { ok: false, error: 'not_host' });
  if (!db || !db.mmApply) return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
  const ip = String((req.socket && req.socket.remoteAddress) || '').replace('::ffff:', '');
  if (req.method === 'GET' && pathname === '/mm/ping') {
    kdsEnsureIdentity();
    return kdsHttpSend(res, 200, { ok: true, service: 'dscj-multi-machine',
      store_name: ctx.kdsStoreName, pos_id: ctx.kdsPosId, http_port: ctx.KDS_HTTP_PORT });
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
      store_name: ctx.kdsStoreName, pos_id: ctx.kdsPosId });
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
    ctx.mmSseClients.add(entry);
    const hb = setInterval(() => { // T427: 撤销/过期后心跳即断开, 不再收广播
      try {
        if (db.mmDeviceValid && !db.mmDeviceValid(dev.id)) {
          clearInterval(hb); ctx.mmSseClients.delete(entry);
          try { res.end(); } catch (e) {}
          return;
        }
        res.write(': hb\n\n');
      } catch (e) {}
    }, 15000);
    if (hb.unref) hb.unref();
    req.on('close', () => { clearInterval(hb); ctx.mmSseClients.delete(entry); });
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
ctx.mmSseClients = new Set(); // {res, deviceId}
function mmBroadcast(msg) {
  const line = 'data: ' + JSON.stringify(msg) + '\n\n';
  for (const c of Array.from(ctx.mmSseClients)) {
    try { c.res.write(line); } catch (e) { ctx.mmSseClients.delete(c); }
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
      pairCode: '', devices: [], localIps: [], httpPort: ctx.KDS_HTTP_PORT,
      pairingEnabled: false };
  const db = kdsDb();
  const host = db && db.mmEnsureConfig ? db.mmEnsureConfig() : { pairCode: '', devices: [] };
  return { ok: true, role: c.role || 'host', hostAddr: c.hostAddr || '',
    token: c.token || '', deviceId: c.deviceId || '',
    deviceName: c.deviceName || '', tokenExpiresAt: c.tokenExpiresAt || 0,
    startView: c.startView || '', pairCode: host.pairCode || '',
    pairingEnabled: !!host.pairingEnabled,
    devices: host.devices || [], localIps: mmLocalIps(), httpPort: ctx.KDS_HTTP_PORT };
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
  const list = Array.from(ctx.mmDiscovered.values())
    .filter(d => now - d.at < 15000 && mmLocalIps().indexOf(d.ip) < 0);
  return { ok: true, hosts: list };
});
ipcMain.handle('dscj-mm-revoke', async (event, deviceId) => {
  const db = kdsDb();
  const r = db && db.mmRevoke ? db.mmRevoke(deviceId) : { ok: false, error: 'db_unavailable' };
  // T427: 立即关掉该副机已建立的 SSE 连接, 撤销后不再收广播
  for (const c of Array.from(ctx.mmSseClients)) {
    if (String(c.deviceId) === String(deviceId || '')) {
      ctx.mmSseClients.delete(c);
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
if (ctx.gotSingleLock) app.whenReady().then(() => { try { mmStartDiscovery(); } catch (e) {} });
Object.assign(ctx, { mmCfgFile, mmCfg, mmCfgSave, mmRole, mmLocalIps, mmReadBody, mmStartDiscovery, mmHttpHandler, mmBroadcast });
mmCfgFile = function (...a) { return ctx.mmCfgFile(...a); };
mmCfg = function (...a) { return ctx.mmCfg(...a); };
mmCfgSave = function (...a) { return ctx.mmCfgSave(...a); };
mmRole = function (...a) { return ctx.mmRole(...a); };
mmLocalIps = function (...a) { return ctx.mmLocalIps(...a); };
mmReadBody = function (...a) { return ctx.mmReadBody(...a); };
mmStartDiscovery = function (...a) { return ctx.mmStartDiscovery(...a); };
mmHttpHandler = function (...a) { return ctx.mmHttpHandler(...a); };
mmBroadcast = function (...a) { return ctx.mmBroadcast(...a); };
};
