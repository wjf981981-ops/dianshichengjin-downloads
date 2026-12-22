'use strict';
/* split-deep: 原 main.js 第4286-4548行逐字切分 (多机配置/发现/同步 HTTP)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
async function __fsc101758(__fsL101756){
__fsL101756.excl=(__fsL101756.db.MM_EXCLUDE || { sec: 1, printers: 1, printCfg: 1, theme: 1 });
for (__fsL101756.k of Object.keys(__fsL101756.obj))
          if (__fsL101756.excl[__fsL101756.k] || (__fsL101756.db.MM_ALLOW && !__fsL101756.db.MM_ALLOW[__fsL101756.k])) delete __fsL101756.obj[__fsL101756.k];
__fsL101756.SECRET=({ kdsPin: 1, passHash: 1, pass: 1, pinHash: 1, miniSecret: 1,
          mpSecret: 1, mpToken: 1, secret: 1, appSecret: 1, apiKey: 1, api_key: 1,
          unlockCode: 1, managerCode: 1, credential: 1, password: 1 });
__fsL101756.scrub=((n, d) => { if (!n || typeof n !== 'object' || d > 12) return;
          if (Array.isArray(n)) { n.forEach(x => __fsL101756.scrub(x, d + 1)); return; }
          for (__fsL101756.k of Object.keys(n)) {
            if (__fsL101756.SECRET[__fsL101756.k] || /Secret$/.test(__fsL101756.k)) delete n[__fsL101756.k]; // T450 passHash/密钥不同步
            else __fsL101756.scrub(n[__fsL101756.k], d + 1);
          } });
__fsL101756.scrub(__fsL101756.obj, 0);
__fsL101756.payload = JSON.stringify(__fsL101756.obj);
}
async function __fsc101760(__fsL101756){
__fsL101756.obj=(JSON.parse(__fsL101756.payload));
if(__fsL101756.obj && typeof __fsL101756.obj === 'object' && !Array.isArray(__fsL101756.obj)){var __fso101759=await __fsc101758(__fsL101756);if(__fso101759&&(__fso101759.__r||__fso101759.__b||__fso101759.__c))return __fso101759;}
}
async function __fsc101763(__fsL101756){
return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 500, { ok: false, error: 'snapshot_filter_failed' }))};
}
async function __fsc101765(__fsL101756){
__fsL101756.l=(__fsL101756.db.load(__fsL101756.key));
if (!__fsL101756.l || !__fsL101756.l.ok) return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 500, { ok: false, error: 'load_failed' }))};
__fsL101756.hh=(__fsL101756.db.mmHashes(__fsL101756.key));
__fsL101756.payload=(__fsL101756.l.payload);
try{var __fso101761=await __fsc101760(__fsL101756);if(__fso101761&&(__fso101761.__r||__fso101761.__b||__fso101761.__c))return __fso101761;}catch(__fse101762){__fsL101756.e=__fse101762;var __fso101764=await __fsc101763(__fsL101756);if(__fso101764&&(__fso101764.__r||__fso101764.__b||__fso101764.__c))return __fso101764;}
return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, { ok: true, rev: __fsL101756.hh.rev, hashes: __fsL101756.hh.hashes,
      payload:__fsL101756.payload, at: Date.now() }))};
}
async function __fsc101767(__fsL101756){
__fsL101756.db=(__fsL101756.__up.kdsDb());
if (__fsL101756.__up.mmRole() !== 'host') return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 403, { ok: false, error: 'not_host' }))};
if (!__fsL101756.db || !__fsL101756.db.mmApply) return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 503, { ok: false, error: 'db_unavailable' }))};
__fsL101756.ip=(String((__fsL101756.req.socket && __fsL101756.req.socket.remoteAddress) || '').replace('::ffff:', ''));
if (__fsL101756.req.method === 'GET' && __fsL101756.pathname === '/mm/ping') {
    __fsL101756.__up.kdsEnsureIdentity();
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, { ok: true, service: 'dscj-multi-machine',
      store_name: __fsL101756.__up.ctx.kdsStoreName, pos_id: __fsL101756.__up.ctx.kdsPosId, http_port: __fsL101756.__up.ctx.KDS_HTTP_PORT }))};
  }
}
async function __fsc101768(__fsL101756){
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/pair') {
    const body = await __fsL101756.__up.mmReadBody(__fsL101756.req);
    const r = __fsL101756.db.mmPair(body.code, body.deviceId, body.name, __fsL101756.ip,
      { storeKey: __fsL101756.__up.dbKeyOk(body.storeKey || body.key) || 'pcpos_v1', role: body.role }); // T443/T446
    if (!r.ok) return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res,
      r.error === 'locked' ? 429 : r.error === 'pairing_disabled' ? 403 : 401,
      { ok: false, error: r.error || 'bad_code', retryAfterSec: r.retryAfterSec || 0 }))};
    __fsL101756.__up.kdsEnsureIdentity();
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, { ok: true, deviceId: r.deviceId, token: r.token,
      tokenExpiresAt: r.tokenExpiresAt || 0, storeKey: r.storeKey, role: r.role,
      store_name: __fsL101756.__up.ctx.kdsStoreName, pos_id: __fsL101756.__up.ctx.kdsPosId }))};
  }
__fsL101756.h=(String((__fsL101756.req.headers && __fsL101756.req.headers.authorization) || ''));
__fsL101756.m=(/^Bearer\s+(.+)$/i.exec(__fsL101756.h));
__fsL101756.devIdHdr=(String((__fsL101756.req.headers && __fsL101756.req.headers['x-device-id']) || '').slice(0, 64));
__fsL101756.dev=(__fsL101756.m ? __fsL101756.db.mmAuth(__fsL101756.m[1].trim(), __fsL101756.ip, __fsL101756.devIdHdr) : null);
}
async function __fsc101769(__fsL101756){
if (!__fsL101756.dev) return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 401, { ok: false, error: 'unauthorized' }))};
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/rotate') // T673 副机 token 轮换
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, __fsL101756.db.mmRotateToken ? __fsL101756.db.mmRotateToken(__fsL101756.m[1].trim(), __fsL101756.ip, __fsL101756.devIdHdr) : { ok: false, error: 'unsupported' }))};
if (__fsL101756.req.method === 'GET' && __fsL101756.pathname === '/mm/events') {
    const sseHeaders = { 'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'Vary': 'Origin' };
    const sseAcao = __fsL101756.__up.lanCorsOrigin(__fsL101756.req); if (sseAcao) sseHeaders['Access-Control-Allow-Origin'] = sseAcao;
    __fsL101756.res.writeHead(200, sseHeaders);
    __fsL101756.res.write('data: ' + JSON.stringify({ type: 'hello', at: Date.now() }) + '\n\n');
    const entry = { res:__fsL101756.res, deviceId: __fsL101756.dev.id };
    __fsL101756.__up.ctx.mmSseClients.add(entry);
    const hb = setInterval(() => { // T427: 撤销/过期后心跳即断开, 不再收广播
      try {
        if (__fsL101756.db.mmDeviceValid && !__fsL101756.db.mmDeviceValid(__fsL101756.dev.id)) {
          clearInterval(hb); __fsL101756.__up.ctx.mmSseClients.delete(entry);
          try { __fsL101756.res.end(); } catch (e) {}
          return;
        }
        __fsL101756.res.write(': hb\n\n');
      } catch (e) {}
    }, 15000);
    if (hb.unref) hb.unref();
    __fsL101756.req.on('close', () => { clearInterval(hb); __fsL101756.__up.ctx.mmSseClients.delete(entry); });
    return {__r:1,v:undefined};
  }
__fsL101756.body=(__fsL101756.req.method === 'POST' ? await __fsL101756.__up.mmReadBody(__fsL101756.req) : {});
}
async function __fsc101770(__fsL101756){
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/cross-member/query')
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, __fsL101756.db.mmCrossMemberQuery ? __fsL101756.db.mmCrossMemberQuery(__fsL101756.body.query || __fsL101756.body.phone || __fsL101756.body.cardNo) : { ok: false, error: 'unsupported' }))};
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/cross-member/redeem') {
    if (__fsL101756.dev.role !== 'boss')
      return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 403, { ok: false, error: 'boss_role_required' }))};
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, __fsL101756.db.mmCrossMemberRedeem ? __fsL101756.db.mmCrossMemberRedeem(Object.assign({}, __fsL101756.body, { fromStoreKey: __fsL101756.dev.storeKey })) : { ok: false, error: 'unsupported' }))};
  }
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/cross-inventory/summary')
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, __fsL101756.db.mmCrossInventorySummary ? __fsL101756.db.mmCrossInventorySummary() : { ok: false, error: 'unsupported' }))};
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/cross-inventory/transfer') {
    if (__fsL101756.dev.role !== 'boss')
      return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 403, { ok: false, error: 'boss_role_required' }))};
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, __fsL101756.db.mmCrossInventoryTransfer ? __fsL101756.db.mmCrossInventoryTransfer(__fsL101756.body) : { ok: false, error: 'unsupported' }))};
  }
__fsL101756.key=(__fsL101756.__up.dbKeyOk(__fsL101756.body.key));
}
async function __fsc101771(__fsL101756){
if (!__fsL101756.key) return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 403, { ok: false, error: 'db_key_not_allowed' }))};
if (__fsL101756.dev.storeKey && __fsL101756.dev.storeKey !== __fsL101756.key) // T443 token绑store_key, 跨库读写拒绝
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 403, { ok: false, error: 'store_key_mismatch' }))};
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/hashes')
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, __fsL101756.db.mmHashes(__fsL101756.key)))};
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/fields')
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, __fsL101756.db.mmGetFields(__fsL101756.key, __fsL101756.body.fields)))};
}
async function __fsc101772(__fsL101756){
if (__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/push') {
    const r = __fsL101756.db.mmApply(__fsL101756.key, 'mm:' + __fsL101756.dev.id, __fsL101756.body.fields || {}, __fsL101756.body.batchId || '', __fsL101756.dev); // T446 角色校验
    if (r.ok && !r.duplicateBatch && r.applied && r.applied.length)
      __fsL101756.__up.mmBroadcast({ type: 'changed', from: __fsL101756.dev.id, fields: r.applied, rev: r.rev, at: Date.now() });
    return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 200, r))};
  }
}
async function __fsc101773(__fsL101756){
if(__fsL101756.req.method === 'POST' && __fsL101756.pathname === '/mm/snapshot'){var __fso101766=await __fsc101765(__fsL101756);if(__fso101766&&(__fso101766.__r||__fso101766.__b||__fso101766.__c))return __fso101766;}
return {__r:1,v:(__fsL101756.__up.kdsHttpSend(__fsL101756.res, 404, { ok: false, error: 'not_found' }))};
}
async function __fsd101757(Lup,__this,__args,req,res,pathname){var __fsL101756={__up:Lup,__this:__this,__args:__args};__fsL101756.req=req;__fsL101756.res=res;__fsL101756.pathname=pathname;var __hs=[__fsc101767,__fsc101768,__fsc101769,__fsc101770,__fsc101771,__fsc101772,__fsc101773];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101756);if(__o&&__o.__r)return __o.v}}
function __fsc101774(__fsL101756){
__fsL101756.mmCfgFile=function mmCfgFile() { try { return __fsL101756.path.join(__fsL101756.app.getPath('userData'), 'multi-machine.json'); } catch (e) { return null; } };
__fsL101756.mmCfg=function mmCfg() {
  try { const f = __fsL101756.mmCfgFile(); const c = JSON.parse(__fsL101756.fs.readFileSync(f, 'utf8'));
    if (c && typeof c === 'object') return c; } catch (e) {}
  return {};
};
__fsL101756.mmCfgSave=function mmCfgSave(patch) {
  const c = Object.assign({}, __fsL101756.mmCfg(), patch || {});
  if (!c.deviceId) c.deviceId = 'mm-' + __fsL101756.ctx.kdsCrypto.randomBytes(6).toString('hex');
  if (!c.role) c.role = 'host';
  try { const f = __fsL101756.mmCfgFile(); __fsL101756.fs.mkdirSync(__fsL101756.path.dirname(f), { recursive: true });
    __fsL101756.fs.writeFileSync(f, JSON.stringify(c), 'utf8'); } catch (e) {}
  return c;
};
__fsL101756.mmRole=function mmRole() { return __fsL101756.mmCfg().role === 'client' ? 'client' : 'host'; };
}
function __fsc101775(__fsL101756){
__fsL101756.mmLocalIps=function mmLocalIps() {
  const out = [];
  try { const ifs = __fsL101756._os.networkInterfaces() || {};
    for (__fsL101756.name of Object.keys(ifs)) for (__fsL101756.a of ifs[__fsL101756.name] || []) {
      if (__fsL101756.a && !__fsL101756.a.internal && (__fsL101756.a.family === 'IPv4' || __fsL101756.a.family === 4)) out.push(__fsL101756.a.address);
    } } catch (e) {}
  return out;
};
}
function __fsc101776(__fsL101756){
__fsL101756.mmReadBody=function mmReadBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c;
      if (data.length > 64 * 1024 * 1024) { reject(new Error('body_too_large')); try { req.destroy(); } catch (e) {} } });
    req.on('end', () => { if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch (e) { reject(new Error('bad_json')); } });
    req.on('error', reject);
  });
};
}
function __fsc101777(__fsL101756){
__fsL101756.mmStartDiscovery=function mmStartDiscovery() {
  if (__fsL101756.ctx.mmUdpListen) return;
  try {
    const sock = __fsL101756.ctx.dgram.createSocket({ type: 'udp4', reuseAddr: true });
    __fsL101756.ctx.mmUdpListen = sock;
    sock.on('error', () => { try { sock.close(); } catch (e) {} if (__fsL101756.ctx.mmUdpListen === sock) __fsL101756.ctx.mmUdpListen = null; });
    sock.on('message', (buf, rinfo) => {
      try { const j = JSON.parse(buf.toString('utf8'));
        if (j && j.type === 'dscj-pos' && j.mm_role !== 'client') {
          __fsL101756.ctx.mmDiscovered.set(rinfo.address, { ip: rinfo.address,
            store_name: String(j.store_name || ''), pos_id: String(j.pos_id || ''),
            http_port: j.http_port || __fsL101756.ctx.KDS_HTTP_PORT, at: Date.now() });
        } } catch (e) {}
    });
    sock.bind(__fsL101756.ctx.KDS_UDP_PORT, () => { try { sock.setBroadcast(true); } catch (e) {} });
  } catch (e) { __fsL101756.ctx.mmUdpListen = null; }
};
__fsL101756.mmHttpHandler=async function mmHttpHandler(req,res,pathname){return __fsd101757(__fsL101756,this,arguments,req,res,pathname)};
}
function __fsc101778(__fsL101756){
__fsL101756.mmBroadcast=function mmBroadcast(msg) {
  const line = 'data: ' + JSON.stringify(msg) + '\n\n';
  for (__fsL101756.c of Array.from(__fsL101756.ctx.mmSseClients)) {
    try { __fsL101756.c.res.write(line); } catch (e) { __fsL101756.ctx.mmSseClients.delete(__fsL101756.c); }
  }
  try { const win = __fsL101756.BrowserWindow.getAllWindows()[0];
    if (win && !win.isDestroyed()) win.webContents.send('dscj-mm-changed', msg);
  } catch (e) {}
};
}
async function __fsc101781(__fsL101756){
__fsL101756.c=(__fsL101756.__up.mmCfgSave({}));
if (!__fsL101756.__up.ipcIsAdmin())
    return {__r:1,v:({ ok: true, role: __fsL101756.c.role || 'host', hostAddr: __fsL101756.c.hostAddr || '',
      deviceId: __fsL101756.c.deviceId || '', startView: __fsL101756.c.startView || '',
      pairCode: '', devices: [], localIps: [], httpPort: __fsL101756.__up.ctx.KDS_HTTP_PORT,
      pairingEnabled: false })};
__fsL101756.db=(__fsL101756.__up.kdsDb());
__fsL101756.host=(__fsL101756.db && __fsL101756.db.mmEnsureConfig ? __fsL101756.db.mmEnsureConfig() : { pairCode: '', devices: [] });
}
async function __fsc101782(__fsL101756){
return {__r:1,v:({ ok: true, role: __fsL101756.c.role || 'host', hostAddr: __fsL101756.c.hostAddr || '',
    token: __fsL101756.c.token || '', deviceId: __fsL101756.c.deviceId || '',
    deviceName: __fsL101756.c.deviceName || '', tokenExpiresAt: __fsL101756.c.tokenExpiresAt || 0,
    startView: __fsL101756.c.startView || '', pairCode: __fsL101756.host.pairCode || '',
    pairingEnabled: !!__fsL101756.host.pairingEnabled,
    devices: __fsL101756.host.devices || [], localIps: __fsL101756.__up.mmLocalIps(), httpPort: __fsL101756.__up.ctx.KDS_HTTP_PORT })};
}
async function __fsd101780(Lup,__this,__args){var __fsL101756={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101781,__fsc101782];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101756);if(__o&&__o.__r)return __o.v}}
function __fsp101779(__fsL101756){return (async ()=>__fsd101780(__fsL101756,__fsL101756.__this,__fsL101756.__args))}
async function __fsc101785(__fsL101756){
if (!__fsL101756.patch || typeof __fsL101756.patch !== 'object' || Array.isArray(__fsL101756.patch))
    return {__r:1,v:({ ok: false, error: 'bad_params' })};
__fsL101756.allow=({});
for (__fsL101756.k of ['role', 'hostAddr', 'token', 'deviceName', 'startView'])
    if (__fsL101756.patch[__fsL101756.k] !== undefined) __fsL101756.allow[__fsL101756.k] = String(__fsL101756.patch[__fsL101756.k] || '').slice(0, __fsL101756.k === 'token' ? 128 : 200);
if (__fsL101756.allow.role && !['host', 'client'].includes(__fsL101756.allow.role))
    return {__r:1,v:({ ok: false, error: 'bad_params' })};
if (__fsL101756.patch.tokenExpiresAt !== undefined)
    __fsL101756.allow.tokenExpiresAt = Math.max(0, Math.min(4102444800000, +__fsL101756.patch.tokenExpiresAt || 0));
__fsL101756.c=(__fsL101756.__up.mmCfgSave(__fsL101756.allow));
__fsL101756.pairingEnabled=__fsL101756.pairingEnabled;
}
async function __fsc101786(__fsL101756){
if (__fsL101756.patch.pairingEnabled !== undefined) {
    const db = __fsL101756.__up.kdsDb();
    const r = db && db.mmSetPairing ? db.mmSetPairing(!!__fsL101756.patch.pairingEnabled)
      : { ok: false, error: 'db_unavailable' };
    if (!r.ok) return {__r:1,v:(r)};
    __fsL101756.pairingEnabled = r.pairingEnabled;
  }
return {__r:1,v:({ ok: true, role: __fsL101756.c.role, hostAddr: __fsL101756.c.hostAddr || '', deviceId: __fsL101756.c.deviceId,
    pairingEnabled:__fsL101756.pairingEnabled })};
}
async function __fsd101784(Lup,__this,__args,event,patch){var __fsL101756={__up:Lup,__this:__this,__args:__args};__fsL101756.event=event;__fsL101756.patch=patch;var __hs=[__fsc101785,__fsc101786];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101756);if(__o&&__o.__r)return __o.v}}
function __fsp101783(__fsL101756){return (async (event,patch)=>__fsd101784(__fsL101756,__fsL101756.__this,__fsL101756.__args,event,patch))}
function __fsc101787(__fsL101756){
({BrowserWindow:__fsL101756.BrowserWindow,_os:__fsL101756._os,app:__fsL101756.app,fs:__fsL101756.fs,ipcMain:__fsL101756.ipcMain,path:__fsL101756.path}=(__fsL101756.ctx));
__fsL101756.dbKeyOk=((...a) => __fsL101756.ctx.dbKeyOk(...a));
__fsL101756.ipcIsAdmin=((...a) => __fsL101756.ctx.ipcIsAdmin(...a));
__fsL101756.kdsDb=((...a) => __fsL101756.ctx.kdsDb(...a));
__fsL101756.kdsEnsureIdentity=((...a) => __fsL101756.ctx.kdsEnsureIdentity(...a));
__fsL101756.kdsHttpSend=((...a) => __fsL101756.ctx.kdsHttpSend(...a));
__fsL101756.lanCorsOrigin=((...a) => __fsL101756.ctx.lanCorsOrigin(...a));
__fsL101756.ctx.mmDiscovered = new Map();
__fsL101756.ctx.mmUdpListen = null;
__fsL101756.ctx.mmSseClients = new Set();
__fsL101756.ipcMain.handle('dscj-mm-notify', async (event, fields) => {
  // 主机界面本地保存后通知: 推给所有副机
  __fsL101756.mmBroadcast({ type: 'changed', from: 'host', fields: Array.isArray(fields) ? fields.slice(0, 300) : [], at: Date.now() });
  return { ok: true };
});
void((__fsL101756.ipcMain).handle(('dscj-mm-config-get'),__fsp101779(__fsL101756)));
void((__fsL101756.ipcMain).handle(('dscj-mm-config-set'),__fsp101783(__fsL101756)));
__fsL101756.ipcMain.handle('dscj-mm-discover', async () => {
  __fsL101756.mmStartDiscovery();
  const now = Date.now();
  const list = Array.from(__fsL101756.ctx.mmDiscovered.values())
    .filter(d => now - d.at < 15000 && __fsL101756.mmLocalIps().indexOf(d.ip) < 0);
  return { ok: true, hosts: list };
});
__fsL101756.ipcMain.handle('dscj-mm-revoke', async (event, deviceId) => {
  const db = __fsL101756.kdsDb();
  const r = db && db.mmRevoke ? db.mmRevoke(deviceId) : { ok: false, error: 'db_unavailable' };
  // T427: 立即关掉该副机已建立的 SSE 连接, 撤销后不再收广播
  for (__fsL101756.c of Array.from(__fsL101756.ctx.mmSseClients)) {
    if (String(__fsL101756.c.deviceId) === String(deviceId || '')) {
      __fsL101756.ctx.mmSseClients.delete(__fsL101756.c);
      try { __fsL101756.c.res.end(); } catch (e) {}
    }
  }
  return r;
});
__fsL101756.ipcMain.handle('dscj-mm-hashes', async (event, key) => {
  const k = __fsL101756.dbKeyOk(key); if (!k) return { ok: false, error: 'db_key_not_allowed', hashes: {} };
  const db = __fsL101756.kdsDb();
  return db && db.mmHashes ? db.mmHashes(k) : { ok: false, hashes: {} };
});
}
function __fsc101788(__fsL101756){
__fsL101756.ipcMain.handle('dscj-mm-fields', async (event, key, fields) => {
  const k = __fsL101756.dbKeyOk(key); if (!k) return { ok: false, error: 'db_key_not_allowed', fields: {}, hashes: {} };
  if (!Array.isArray(fields) || fields.length > 300 ||
      fields.some(f => typeof f !== 'string' || f.length > 64))
    return { ok: false, error: 'bad_params', fields: {}, hashes: {} };
  const db = __fsL101756.kdsDb();
  return db && db.mmGetFields ? db.mmGetFields(k, fields) : { ok: false, fields: {}, hashes: {} };
});
if (__fsL101756.ctx.gotSingleLock) __fsL101756.app.whenReady().then(() => { try { __fsL101756.mmStartDiscovery(); } catch (e) {} });
Object.assign(__fsL101756.ctx, { mmCfgFile:__fsL101756.mmCfgFile, mmCfg:__fsL101756.mmCfg, mmCfgSave:__fsL101756.mmCfgSave, mmRole:__fsL101756.mmRole, mmLocalIps:__fsL101756.mmLocalIps, mmReadBody:__fsL101756.mmReadBody, mmStartDiscovery:__fsL101756.mmStartDiscovery, mmHttpHandler:__fsL101756.mmHttpHandler, mmBroadcast:__fsL101756.mmBroadcast });
__fsL101756.mmCfgFile = function (...a) { return __fsL101756.ctx.mmCfgFile(...a); };
__fsL101756.mmCfg = function (...a) { return __fsL101756.ctx.mmCfg(...a); };
__fsL101756.mmCfgSave = function (...a) { return __fsL101756.ctx.mmCfgSave(...a); };
__fsL101756.mmRole = function (...a) { return __fsL101756.ctx.mmRole(...a); };
__fsL101756.mmLocalIps = function (...a) { return __fsL101756.ctx.mmLocalIps(...a); };
__fsL101756.mmReadBody = function (...a) { return __fsL101756.ctx.mmReadBody(...a); };
__fsL101756.mmStartDiscovery = function (...a) { return __fsL101756.ctx.mmStartDiscovery(...a); };
__fsL101756.mmHttpHandler = function (...a) { return __fsL101756.ctx.mmHttpHandler(...a); };
__fsL101756.mmBroadcast = function (...a) { return __fsL101756.ctx.mmBroadcast(...a); };
}
module.exports = function register(ctx){var __fsL101756={__this:this,__args:arguments};__fsL101756.ctx=ctx;var __hs=[__fsc101774,__fsc101775,__fsc101776,__fsc101777,__fsc101778,__fsc101787,__fsc101788];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101756);if(__o&&__o.__r)return __o.v}};
