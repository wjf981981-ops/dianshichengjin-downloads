function __fsc101743(__fsL101676){
__fsL101676.kdsHashPin=function kdsHashPin(pin, salt) {
  return __fsL101676.ctx.kdsCrypto.scryptSync(String(pin), String(salt), 32).toString('hex');
};
__fsL101676.kdsHashPinAsync=function kdsHashPinAsync(pin, salt) {
  return new Promise((resolve, reject) => {
    __fsL101676.ctx.kdsCrypto.scrypt(String(pin), String(salt), 32, (e, key) => e ? reject(e) : resolve(key.toString('hex')));
  });
};
__fsL101676.kdsVerifyPinAsync=async function kdsVerifyPinAsync(pin, salt, expectedHash) {
  try {
    if (!salt || !expectedHash) return false;
    const got = Buffer.from(await __fsL101676.kdsHashPinAsync(pin, salt), 'hex');
    const want = Buffer.from(String(expectedHash), 'hex');
    return got.length === want.length && __fsL101676.ctx.kdsCrypto.timingSafeEqual(got, want);
  } catch (e) { return false; }
};
__fsL101676.kdsNonceDb=function kdsNonceDb() {
  try {
    const db = __fsL101676.kdsDb();
    return db && typeof db.nonceConsume === 'function' ? db : null;
  } catch (e) { return null; }
};
__fsL101676.kdsTokenHash=function kdsTokenHash(t) { return t ? __fsL101676.ctx.kdsCrypto.createHash('sha256').update(String(t)).digest('hex') : ''; };
__fsL101676.kdsTokenExpired=function kdsTokenExpired(d) {
  if (!d || !d.approved_at) return true;
  const ttl = d.station === 'waiter' ? 12 * 3600e3 : 24 * 3600e3;
  return Date.now() - (+d.approved_at || 0) > ttl;
};
__fsL101676.kdsPbkdf2Async=function kdsPbkdf2Async(pin, saltHex) {
  return new Promise((resolve, reject) => {
    __fsL101676.ctx.kdsCrypto.pbkdf2(String(pin), Buffer.from(String(saltHex), 'hex'), __fsL101676.ctx.KDS_LOGIN_ITER, 32, 'sha256',
      (e, key) => e ? reject(e) : resolve(key.toString('hex')));
  });
};
}
function __fsc101744(__fsL101676){
__fsL101676.kdsGetEmployee=function kdsGetEmployee(empNo) {
  const db = __fsL101676.kdsDb(); let emp = null;
  if (db) { const r = db.kdsGetEmployee(empNo); if (r && r.ok) emp = r.employee; }
  if (!emp && __fsL101676.ctx.kdsMem.employees.has(empNo)) emp = __fsL101676.ctx.kdsMem.employees.get(empNo);
  return emp;
};
}
function __fsc101745(__fsL101676){
__fsL101676.kdsIssueChallenge=function kdsIssueChallenge(scope, empNo, deviceId) {
  const now = Date.now();
  const emp = __fsL101676.kdsGetEmployee(empNo);
  const nonce = __fsL101676.ctx.kdsCrypto.randomBytes(24).toString('hex');
  const payload = { empNo, deviceId, scope, exp: now + 2 * 60e3 };
  const ndb = __fsL101676.kdsNonceDb();
  if (ndb) {
    const r = ndb.nonceStore('kds-challenge', nonce, JSON.stringify(payload), 2 * 60e3);
    if (!r || !r.ok) __fsL101676.kdsLog('challenge落库失败，退回内存: ' + String((r && r.error) || 'unknown'));
    else return { ok: true, nonce,
      salt: emp && emp.login_salt ? emp.login_salt
        : __fsL101676.ctx.kdsCrypto.createHmac('sha256', __fsL101676.ctx.kdsPinCacheKey).update('dummy|' + empNo).digest('hex').slice(0, 32),
      iterations: __fsL101676.ctx.KDS_LOGIN_ITER };
  }
  for ([__fsL101676.k,__fsL101676.v] of __fsL101676.ctx.kdsChallenges) if (__fsL101676.v.exp < now) __fsL101676.ctx.kdsChallenges.delete(__fsL101676.k);
  __fsL101676.ctx.kdsChallenges.set(nonce, payload);
  // 无此员工/未生成验证器也回同形盐, 不漏工号是否存在
  const salt = emp && emp.login_salt ? emp.login_salt
    : __fsL101676.ctx.kdsCrypto.createHmac('sha256', __fsL101676.ctx.kdsPinCacheKey).update('dummy|' + empNo).digest('hex').slice(0, 32);
  return { ok: true, nonce, salt, iterations: __fsL101676.ctx.KDS_LOGIN_ITER };
};
__fsL101676.kdsEncryptToken=function kdsEncryptToken(dkHex, nonce, token) {
  const dk = Buffer.from(dkHex, 'hex'), plain = Buffer.from(String(token), 'utf8');
  const enc = Buffer.alloc(plain.length);
  for (__fsL101676.i=(0); __fsL101676.i < plain.length; __fsL101676.i++) {
    if (__fsL101676.i % 32 === 0) var ks = __fsL101676.ctx.kdsCrypto.createHmac('sha256', dk)
      .update('token-enc|' + nonce + '|' + (__fsL101676.i / 32)).digest();
    enc[__fsL101676.i] = plain[__fsL101676.i] ^ ks[__fsL101676.i % 32];
  }
  const encHex = enc.toString('hex');
  const tag = __fsL101676.ctx.kdsCrypto.createHmac('sha256', dk).update('token-tag|' + nonce + '|' + encHex).digest('hex');
  return { token_enc: encHex, token_tag: tag };
};
__fsL101676.kdsLoginVerify=async function kdsLoginVerify(scope,body,req){return __fsd101677(__fsL101676,this,arguments,scope,body,req)};
__fsL101676.kdsLoginTokenFields=function kdsLoginTokenFields(v, token) {
  // 挑战登录: 令牌加密下发, 嗅探到也解不开; 迁移期明文登录才回明文令牌
  return v.dk ? __fsL101676.kdsEncryptToken(v.dk, v.nonce, token) : { token };
};
__fsL101676.kdsPinFingerprint=function kdsPinFingerprint(empNo, pin) {
  return __fsL101676.ctx.kdsCrypto.createHmac('sha256', __fsL101676.ctx.kdsPinCacheKey).update(empNo + '\0' + String(pin)).digest('hex');
};
}
function __fsc101746(__fsL101676){
__fsL101676.kdsLoginRateLimited=function kdsLoginRateLimited(keys) {
  const now = Date.now();
  for ([__fsL101676.key,__fsL101676.limit] of keys) {
    const arr = (__fsL101676.ctx.kdsLoginFails.get(__fsL101676.key) || []).filter(t => now - t < 5 * 60 * 1000);
    __fsL101676.ctx.kdsLoginFails.set(__fsL101676.key, arr);
    if (arr.length >= __fsL101676.limit) return true;
  }
  return false;
};
__fsL101676.kdsLoginFail=function kdsLoginFail(keys) {
  const now = Date.now();
  for ([__fsL101676.key] of keys) {
    const arr = (__fsL101676.ctx.kdsLoginFails.get(__fsL101676.key) || []).filter(t => now - t < 5 * 60 * 1000);
    arr.push(now);
    __fsL101676.ctx.kdsLoginFails.set(__fsL101676.key, arr);
  }
  if (__fsL101676.ctx.kdsLoginFails.size > 500) { // 防内存涨: 清过期键
    for ([__fsL101676.k,__fsL101676.arr] of __fsL101676.ctx.kdsLoginFails) if (!__fsL101676.arr.some(t => now - t < 5 * 60 * 1000)) __fsL101676.ctx.kdsLoginFails.delete(__fsL101676.k);
  }
};
__fsL101676.kdsLog=function kdsLog(msg) {
  const now = Date.now();
  if (__fsL101676.ctx.kdsLastLogAt[msg] && now - __fsL101676.ctx.kdsLastLogAt[msg] < 60000) return; // 同类日志60秒一条, 不刷屏
  __fsL101676.ctx.kdsLastLogAt[msg] = now;
  try { console.warn('[kds-lan] ' + msg); } catch (e) {}
};
}
function __fsc101747(__fsL101676){
__fsL101676.kdsDb=function kdsDb() {
  try {
    if (!__fsL101676.ctx.gotSingleLock) return null;
    const db = __fsL101676.getDb();
    return db && typeof db.kdsSetState === 'function' ? db : null;
  } catch (e) { __fsL101676.kdsLog('数据库不可用: ' + String((e && e.message) || e)); return null; }
};
__fsL101676.kdsEnsureIdentity=function kdsEnsureIdentity(state){return __fsd101686(__fsL101676,this,arguments,state)};
__fsL101676.kdsMemSetOrders=function kdsMemSetOrders(state){return __fsd101694(__fsL101676,this,arguments,state)};
__fsL101676.kdsFindMemOrder=function kdsFindMemOrder(oid) {
  return __fsL101676.ctx.kdsMem.orders.find(o => o && String(o.client_order_id != null ? o.client_order_id : o.id) === oid) || null;
};
__fsL101676.kdsQueueMemEvent=function kdsQueueMemEvent(ev) { __fsL101676.ctx.kdsMem.events.push(Object.assign({ ts: Date.now() }, ev)); };
}
function __fsc101748(__fsL101676){
__fsL101676.kdsDeviceStatus=function kdsDeviceStatus(deviceId) {
  const id = String(deviceId || '');
  const db = __fsL101676.kdsDb();
  if (db) {
    const r = db.kdsGetDevice(id);
    if (r && r.ok && r.device) return r.device; // approved/rejected 以同库表为准
  }
  if (__fsL101676.ctx.kdsMem.devices.has(id)) return __fsL101676.ctx.kdsMem.devices.get(id);
  return null;
};
}
function __fsc101749(__fsL101676){
__fsL101676.kdsDeviceByToken=function kdsDeviceByToken(token) {
  if (!token) return null;
  const db = __fsL101676.kdsDb();
  if (db) {
    const r = db.kdsDeviceByToken(token);
    if (r && r.ok && r.device) return __fsL101676.kdsTokenExpired(r.device) ? null : r.device;
  }
  const hash = __fsL101676.kdsTokenHash(token);
  for (__fsL101676.d of __fsL101676.ctx.kdsMem.devices.values()) {
    if (__fsL101676.d.status === 'approved' && __fsL101676.d.token_hash && __fsL101676.d.token_hash === hash)
      return __fsL101676.kdsTokenExpired(__fsL101676.d) ? null : __fsL101676.d;
  }
  return null;
};
__fsL101676.kdsBroadcastAddrs=function kdsBroadcastAddrs(){return __fsd101708(__fsL101676,this,arguments)};
}
function __fsc101750(__fsL101676){
__fsL101676.kdsSendBroadcast=function kdsSendBroadcast() {
  if (!__fsL101676.ctx.kdsUdpSocket || __fsL101676.ctx.kdsLanStopping) return;
  __fsL101676.kdsEnsureIdentity();
  const payload = Buffer.from(JSON.stringify({
    type: 'dscj-pos', v: 1, pos_id: __fsL101676.ctx.kdsPosId,
    store_name: __fsL101676.ctx.kdsStoreName, http_port: __fsL101676.ctx.KDS_HTTP_PORT, mm_role: (typeof __fsL101676.mmRole === 'function' ? __fsL101676.mmRole() : 'host')
  }), 'utf8');
  for (const addr of __fsL101676.kdsBroadcastAddrs()) {
    try {
      __fsL101676.ctx.kdsUdpSocket.send(payload, __fsL101676.ctx.KDS_UDP_PORT, addr, (err) => {
        if (err) __fsL101676.kdsLog('UDP广播失败 ' + addr + ': ' + err.message);
      });
    } catch (e) { __fsL101676.kdsLog('UDP广播失败 ' + addr + ': ' + String((e && e.message) || e)); }
  }
};
__fsL101676.kdsStartUdp=function kdsStartUdp(){return __fsd101717(__fsL101676,this,arguments)};
__fsL101676.kdsHttpSend=function kdsHttpSend(res, code, obj) {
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
    const acao = __fsL101676.lanCorsOrigin(res._dscjReq); // T658 不再 *, 只回显同源/file/null
    if (acao) headers['Access-Control-Allow-Origin'] = acao;
    res.writeHead(code, headers);
    res.end(body);
  } catch (e) {}
};
}
function __fsc101751(__fsL101676){
__fsL101676.kdsReadBody=function kdsReadBody(req) {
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
};
__fsL101676.kdsAuthDevice=async function kdsAuthDevice(req,fullPath){return __fsd101724(__fsL101676,this,arguments,req,fullPath)};
__fsL101676.payCfg=function payCfg(){ try { const f=__fsL101676.path.join(__fsL101676.app.getPath('userData'),'pay-channel.json');
  const c=JSON.parse(__fsL101676.fs.readFileSync(f,'utf8'));
  if(c&&c.api_base&&c.merchant_id&&c.api_key)return c; } catch(e){}
  if(process.env.DSCJ_PAY_MOCK==='1')return {provider:'mock',mock:true,merchant_id:'mock',api_key:'mock'};
  return null; };
__fsL101676.payChannelCall=async function payChannelCall(cfg,route,body){return __fsd101728(__fsL101676,this,arguments,cfg,route,body)};
}
function __fsc101752(__fsL101676){
__fsL101676.payAmountFen=function payAmountFen(d){ if(!d)return null;
  let v=d.amount_fen!=null?d.amount_fen:d.amountFen!=null?d.amountFen
    :d.totalFen!=null?d.totalFen:d.payAmountFen!=null?d.payAmountFen:null;
  if(v!=null&&isFinite(+v))return Math.round(+v);
  v=d.amount!=null?d.amount:d.totalAmount!=null?d.totalAmount
    :d.payAmount!=null?d.payAmount:null;
  if(v!=null&&isFinite(+v))return Math.round(+v*100);
  return null; };
__fsL101676.waiterSnap=function waiterSnap(db) {
  const r = db && db.waiterGetSnapshot ? db.waiterGetSnapshot() : null;
  return { snap: (r && r.snapshot) || {}, updated_at: (r && r.updated_at) || 0 };
};
__fsL101676.waiterPermsFor=function waiterPermsFor(empNo,snap,title){return __fsd101731(__fsL101676,this,arguments,empNo,snap,title)};
}
function __fsc101753(__fsL101676){
__fsL101676.waiterScopeOk=function waiterScopeOk(info, table) {
  /* 96: AND 口径——指定桌台非空只许这些桌, 负责区域非空只许区内,
     两者都设须同时满足(旧 OR 口径设了桌台仍能操作全区/设了区域仍能操作区外指定桌);
     都空=全店可操作 */
  const areas = (info && info.areas) || [], tables = (info && info.tables) || [];
  if (tables.length && !tables.map(String).includes(String(table && table.id))) return false;
  if (areas.length && !areas.map(String).includes(String((table && table.area) || ''))) return false;
  return true;
};
__fsL101676.waiterSanitizeItems=function waiterSanitizeItems(snap,rawItems){return __fsd101734(__fsL101676,this,arguments,snap,rawItems)};
}
function __fsc101754(__fsL101676){
__fsL101676.kdsStationOf=function kdsStationOf(it) {
  return String((it && (it.station || (it.data && it.data.station))) || '');
};
__fsL101676.kdsStationScope=function kdsStationScope(device) {
  const st = String((device && device.station) || '').trim();
  return (!st || st === '全部' || st === 'all' || st === 'waiter') ? '' : st;
};
__fsL101676.kdsFilterOrdersByStation=function kdsFilterOrdersByStation(orders,station){return __fsd101739(__fsL101676,this,arguments,orders,station)};
}
function __fsc101755(__fsL101676){
({_os:__fsL101676._os,app:__fsL101676.app,fs:__fsL101676.fs,path:__fsL101676.path}=(__fsL101676.ctx));
__fsL101676.getDb=((...a) => __fsL101676.ctx.getDb(...a));
__fsL101676.lanCorsOrigin=((...a) => __fsL101676.ctx.lanCorsOrigin(...a));
__fsL101676.mmRole=((...a) => __fsL101676.ctx.mmRole(...a));
__fsL101676.ctx.dgram = require('dgram');
__fsL101676.ctx.kdsCrypto = require('crypto');
__fsL101676.ctx.KDS_UDP_PORT = 17889;
__fsL101676.ctx.KDS_HTTP_PORT = 17888;
__fsL101676.ctx.kdsPosId = '';
__fsL101676.ctx.kdsStoreName = '';
__fsL101676.ctx.kdsHttpServer = null;
__fsL101676.ctx.kdsUdpSocket = null;
__fsL101676.ctx.kdsUdpTimer = null;
__fsL101676.ctx.kdsHttpRetryTimer = null;
__fsL101676.ctx.kdsUdpRetryTimer = null;
__fsL101676.ctx.kdsLanStopping = false;
__fsL101676.ctx.kdsLanStarted = false;
__fsL101676.ctx.kdsLastLogAt = {};
__fsL101676.ctx.kdsMem = { orders: [], devices: new Map(), events: [], employees: new Map() };
__fsL101676.ctx.kdsLoginFails = new Map();
__fsL101676.ctx.KDS_LOGIN_ITER = 6000;
__fsL101676.ctx.kdsChallenges = new Map();
__fsL101676.ctx.kdsSignNonces = new Map();
__fsL101676.ctx.kdsPinCache = new Map();
__fsL101676.ctx.kdsPinCacheKey = __fsL101676.ctx.kdsCrypto.randomBytes(32);
__fsL101676.ctx.KDS_MEM_RANK = { pending: 0, new: 0, waiting: 0, queued: 0, cooking: 1, preparing: 1, making: 1, started: 1, done: 2, ready: 2, served: 3, completed: 3, cancelled: 3, canceled: 3, refunded: 3 };
__fsL101676.ctx.WAITER_RETURN_REASONS = ['客人不要了', '点错菜', '上错菜', '菜品质量问题', '等太久', '重复下单', '其他'];
Object.assign(__fsL101676.ctx, { kdsHashPin:__fsL101676.kdsHashPin, kdsHashPinAsync:__fsL101676.kdsHashPinAsync, kdsVerifyPinAsync:__fsL101676.kdsVerifyPinAsync, kdsNonceDb:__fsL101676.kdsNonceDb, kdsTokenHash:__fsL101676.kdsTokenHash, kdsTokenExpired:__fsL101676.kdsTokenExpired, kdsPbkdf2Async:__fsL101676.kdsPbkdf2Async, kdsGetEmployee:__fsL101676.kdsGetEmployee, kdsIssueChallenge:__fsL101676.kdsIssueChallenge, kdsEncryptToken:__fsL101676.kdsEncryptToken, kdsLoginVerify:__fsL101676.kdsLoginVerify, kdsLoginTokenFields:__fsL101676.kdsLoginTokenFields, kdsPinFingerprint:__fsL101676.kdsPinFingerprint, kdsLoginRateLimited:__fsL101676.kdsLoginRateLimited, kdsLoginFail:__fsL101676.kdsLoginFail, kdsLog:__fsL101676.kdsLog, kdsDb:__fsL101676.kdsDb, kdsEnsureIdentity:__fsL101676.kdsEnsureIdentity, kdsMemSetOrders:__fsL101676.kdsMemSetOrders, kdsFindMemOrder:__fsL101676.kdsFindMemOrder, kdsQueueMemEvent:__fsL101676.kdsQueueMemEvent, kdsDeviceStatus:__fsL101676.kdsDeviceStatus, kdsDeviceByToken:__fsL101676.kdsDeviceByToken, kdsBroadcastAddrs:__fsL101676.kdsBroadcastAddrs, kdsSendBroadcast:__fsL101676.kdsSendBroadcast, kdsStartUdp:__fsL101676.kdsStartUdp, kdsHttpSend:__fsL101676.kdsHttpSend, kdsReadBody:__fsL101676.kdsReadBody, kdsAuthDevice:__fsL101676.kdsAuthDevice, payCfg:__fsL101676.payCfg, payChannelCall:__fsL101676.payChannelCall, payAmountFen:__fsL101676.payAmountFen, waiterSnap:__fsL101676.waiterSnap, waiterPermsFor:__fsL101676.waiterPermsFor, waiterScopeOk:__fsL101676.waiterScopeOk, waiterSanitizeItems:__fsL101676.waiterSanitizeItems, kdsStationOf:__fsL101676.kdsStationOf, kdsStationScope:__fsL101676.kdsStationScope, kdsFilterOrdersByStation:__fsL101676.kdsFilterOrdersByStation });
__fsL101676.kdsHashPin = function (...a) { return __fsL101676.ctx.kdsHashPin(...a); };
__fsL101676.kdsHashPinAsync = function (...a) { return __fsL101676.ctx.kdsHashPinAsync(...a); };
__fsL101676.kdsVerifyPinAsync = function (...a) { return __fsL101676.ctx.kdsVerifyPinAsync(...a); };
__fsL101676.kdsNonceDb = function (...a) { return __fsL101676.ctx.kdsNonceDb(...a); };
__fsL101676.kdsTokenHash = function (...a) { return __fsL101676.ctx.kdsTokenHash(...a); };
__fsL101676.kdsTokenExpired = function (...a) { return __fsL101676.ctx.kdsTokenExpired(...a); };
__fsL101676.kdsPbkdf2Async = function (...a) { return __fsL101676.ctx.kdsPbkdf2Async(...a); };
__fsL101676.kdsGetEmployee = function (...a) { return __fsL101676.ctx.kdsGetEmployee(...a); };
__fsL101676.kdsIssueChallenge = function (...a) { return __fsL101676.ctx.kdsIssueChallenge(...a); };
__fsL101676.kdsEncryptToken = function (...a) { return __fsL101676.ctx.kdsEncryptToken(...a); };
__fsL101676.kdsLoginVerify = function (...a) { return __fsL101676.ctx.kdsLoginVerify(...a); };
__fsL101676.kdsLoginTokenFields = function (...a) { return __fsL101676.ctx.kdsLoginTokenFields(...a); };
__fsL101676.kdsPinFingerprint = function (...a) { return __fsL101676.ctx.kdsPinFingerprint(...a); };
__fsL101676.kdsLoginRateLimited = function (...a) { return __fsL101676.ctx.kdsLoginRateLimited(...a); };
__fsL101676.kdsLoginFail = function (...a) { return __fsL101676.ctx.kdsLoginFail(...a); };
__fsL101676.kdsLog = function (...a) { return __fsL101676.ctx.kdsLog(...a); };
__fsL101676.kdsDb = function (...a) { return __fsL101676.ctx.kdsDb(...a); };
__fsL101676.kdsEnsureIdentity = function (...a) { return __fsL101676.ctx.kdsEnsureIdentity(...a); };
__fsL101676.kdsMemSetOrders = function (...a) { return __fsL101676.ctx.kdsMemSetOrders(...a); };
__fsL101676.kdsFindMemOrder = function (...a) { return __fsL101676.ctx.kdsFindMemOrder(...a); };
__fsL101676.kdsQueueMemEvent = function (...a) { return __fsL101676.ctx.kdsQueueMemEvent(...a); };
__fsL101676.kdsDeviceStatus = function (...a) { return __fsL101676.ctx.kdsDeviceStatus(...a); };
__fsL101676.kdsDeviceByToken = function (...a) { return __fsL101676.ctx.kdsDeviceByToken(...a); };
__fsL101676.kdsBroadcastAddrs = function (...a) { return __fsL101676.ctx.kdsBroadcastAddrs(...a); };
__fsL101676.kdsSendBroadcast = function (...a) { return __fsL101676.ctx.kdsSendBroadcast(...a); };
__fsL101676.kdsStartUdp = function (...a) { return __fsL101676.ctx.kdsStartUdp(...a); };
__fsL101676.kdsHttpSend = function (...a) { return __fsL101676.ctx.kdsHttpSend(...a); };
__fsL101676.kdsReadBody = function (...a) { return __fsL101676.ctx.kdsReadBody(...a); };
__fsL101676.kdsAuthDevice = function (...a) { return __fsL101676.ctx.kdsAuthDevice(...a); };
__fsL101676.payCfg = function (...a) { return __fsL101676.ctx.payCfg(...a); };
__fsL101676.payChannelCall = function (...a) { return __fsL101676.ctx.payChannelCall(...a); };
__fsL101676.payAmountFen = function (...a) { return __fsL101676.ctx.payAmountFen(...a); };
__fsL101676.waiterSnap = function (...a) { return __fsL101676.ctx.waiterSnap(...a); };
__fsL101676.waiterPermsFor = function (...a) { return __fsL101676.ctx.waiterPermsFor(...a); };
__fsL101676.waiterScopeOk = function (...a) { return __fsL101676.ctx.waiterScopeOk(...a); };
__fsL101676.waiterSanitizeItems = function (...a) { return __fsL101676.ctx.waiterSanitizeItems(...a); };
__fsL101676.kdsStationOf = function (...a) { return __fsL101676.ctx.kdsStationOf(...a); };
__fsL101676.kdsStationScope = function (...a) { return __fsL101676.ctx.kdsStationScope(...a); };
__fsL101676.kdsFilterOrdersByStation = function (...a) { return __fsL101676.ctx.kdsFilterOrdersByStation(...a); };
}
module.exports = function register(ctx){var __fsL101676={__this:this,__args:arguments};__fsL101676.ctx=ctx;var __hs=[__fsc101743,__fsc101744,__fsc101745,__fsc101746,__fsc101747,__fsc101748,__fsc101749,__fsc101750,__fsc101751,__fsc101752,__fsc101753,__fsc101754,__fsc101755];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}};
