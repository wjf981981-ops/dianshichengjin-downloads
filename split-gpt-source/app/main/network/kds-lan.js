'use strict';
/* split-deep: 原 main.js 第3220-3732行逐字切分 (KDS 发现/登录鉴权/内存镜像/服务员校验)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { _os, app, fs, path } = ctx;
const getDb = (...a) => ctx.getDb(...a);
const lanCorsOrigin = (...a) => ctx.lanCorsOrigin(...a);
const mmRole = (...a) => ctx.mmRole(...a);
ctx.dgram = require('dgram');
ctx.kdsCrypto = require('crypto');
ctx.KDS_UDP_PORT = 17889;
ctx.KDS_HTTP_PORT = 17888;
ctx.kdsPosId = '';
ctx.kdsStoreName = '';
ctx.kdsHttpServer = null;
ctx.kdsUdpSocket = null;
ctx.kdsUdpTimer = null;
ctx.kdsHttpRetryTimer = null;
ctx.kdsUdpRetryTimer = null;
ctx.kdsLanStopping = false;
ctx.kdsLanStarted = false;
ctx.kdsLastLogAt = {};
ctx.kdsMem = { orders: [], devices: new Map(), events: [], employees: new Map() }; // 仅库不可用时兜底, 正常路径走同库表
ctx.kdsLoginFails = new Map(); // 登录限速: key -> 失败时间戳[](内存)
function kdsHashPin(pin, salt) {
  return ctx.kdsCrypto.scryptSync(String(pin), String(salt), 32).toString('hex');
}
// 登录校验走异步 scrypt(线程池并行), 不堵主进程; 集中登录不再串行排队
function kdsHashPinAsync(pin, salt) {
  return new Promise((resolve, reject) => {
    ctx.kdsCrypto.scrypt(String(pin), String(salt), 32, (e, key) => e ? reject(e) : resolve(key.toString('hex')));
  });
}
async function kdsVerifyPinAsync(pin, salt, expectedHash) {
  try {
    if (!salt || !expectedHash) return false;
    const got = Buffer.from(await kdsHashPinAsync(pin, salt), 'hex');
    const want = Buffer.from(String(expectedHash), 'hex');
    return got.length === want.length && ctx.kdsCrypto.timingSafeEqual(got, want);
  } catch (e) { return false; }
}
// 81: 挑战-应答登录(密码不上网)+令牌短期/绑设备/请求签名防重放。局域网HTTP无TLS的缓解, 非真HTTPS。
ctx.KDS_LOGIN_ITER = 6000;
/* 组B nonce 持久化: 主路径走 db.auth_nonces(nonceConsume/nonceStore/
   nonceTake), 重启后重放也拒; 库不可用(内存兜底模式)才退回内存 Map。 */
ctx.kdsChallenges = new Map(); // 兜底: nonce -> {empNo,deviceId,scope,exp}
ctx.kdsSignNonces = new Map(); // 兜底: deviceId|nonce -> exp
function kdsNonceDb() {
  try {
    const db = kdsDb();
    return db && typeof db.nonceConsume === 'function' ? db : null;
  } catch (e) { return null; }
}
function kdsTokenHash(t) { return t ? ctx.kdsCrypto.createHash('sha256').update(String(t)).digest('hex') : ''; }
function kdsTokenExpired(d) {
  if (!d || !d.approved_at) return true;
  const ttl = d.station === 'waiter' ? 12 * 3600e3 : 24 * 3600e3;
  return Date.now() - (+d.approved_at || 0) > ttl;
}
function kdsPbkdf2Async(pin, saltHex) {
  return new Promise((resolve, reject) => {
    ctx.kdsCrypto.pbkdf2(String(pin), Buffer.from(String(saltHex), 'hex'), ctx.KDS_LOGIN_ITER, 32, 'sha256',
      (e, key) => e ? reject(e) : resolve(key.toString('hex')));
  });
}
function kdsGetEmployee(empNo) {
  const db = kdsDb(); let emp = null;
  if (db) { const r = db.kdsGetEmployee(empNo); if (r && r.ok) emp = r.employee; }
  if (!emp && ctx.kdsMem.employees.has(empNo)) emp = ctx.kdsMem.employees.get(empNo);
  return emp;
}
function kdsIssueChallenge(scope, empNo, deviceId) {
  const now = Date.now();
  const emp = kdsGetEmployee(empNo);
  const nonce = ctx.kdsCrypto.randomBytes(24).toString('hex');
  const payload = { empNo, deviceId, scope, exp: now + 2 * 60e3 };
  const ndb = kdsNonceDb();
  if (ndb) {
    const r = ndb.nonceStore('kds-challenge', nonce, JSON.stringify(payload), 2 * 60e3);
    if (!r || !r.ok) kdsLog('challenge落库失败，退回内存: ' + String((r && r.error) || 'unknown'));
    else return { ok: true, nonce,
      salt: emp && emp.login_salt ? emp.login_salt
        : ctx.kdsCrypto.createHmac('sha256', ctx.kdsPinCacheKey).update('dummy|' + empNo).digest('hex').slice(0, 32),
      iterations: ctx.KDS_LOGIN_ITER };
  }
  for (const [k, v] of ctx.kdsChallenges) if (v.exp < now) ctx.kdsChallenges.delete(k);
  ctx.kdsChallenges.set(nonce, payload);
  // 无此员工/未生成验证器也回同形盐, 不漏工号是否存在
  const salt = emp && emp.login_salt ? emp.login_salt
    : ctx.kdsCrypto.createHmac('sha256', ctx.kdsPinCacheKey).update('dummy|' + empNo).digest('hex').slice(0, 32);
  return { ok: true, nonce, salt, iterations: ctx.KDS_LOGIN_ITER };
}
function kdsEncryptToken(dkHex, nonce, token) {
  const dk = Buffer.from(dkHex, 'hex'), plain = Buffer.from(String(token), 'utf8');
  const enc = Buffer.alloc(plain.length);
  for (let i = 0; i < plain.length; i++) {
    if (i % 32 === 0) var ks = ctx.kdsCrypto.createHmac('sha256', dk)
      .update('token-enc|' + nonce + '|' + (i / 32)).digest();
    enc[i] = plain[i] ^ ks[i % 32];
  }
  const encHex = enc.toString('hex');
  const tag = ctx.kdsCrypto.createHmac('sha256', dk).update('token-tag|' + nonce + '|' + encHex).digest('hex');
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
      ch = ctx.kdsChallenges.get(nonce) || null;
      ctx.kdsChallenges.delete(nonce); // 内存兜底同样一次性消费
    }
    if (ch && ch.exp >= Date.now() && ch.scope === scope && ch.empNo === empNo
        && ch.deviceId === deviceId && emp && emp.login_key) {
      dk = emp.login_key;
      const expect = ctx.kdsCrypto.createHmac('sha256', Buffer.from(dk, 'hex'))
        .update(scope + '|' + empNo + '|' + deviceId + '|' + nonce).digest('hex');
      const got = String(body.proof);
      ok = got.length === expect.length
        && ctx.kdsCrypto.timingSafeEqual(Buffer.from(got), Buffer.from(expect));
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
  for (const [key] of rateKeys) ctx.kdsLoginFails.delete(key);
  return { ok: true, emp, empNo, deviceId, dk, nonce };
}
function kdsLoginTokenFields(v, token) {
  // 挑战登录: 令牌加密下发, 嗅探到也解不开; 迁移期明文登录才回明文令牌
  return v.dk ? kdsEncryptToken(v.dk, v.nonce, token) : { token };
}
// 名册推送 PIN 缓存: emp_no -> {fp,salt,pin_hash}; fp=HMAC(进程随机钥,PIN)只在内存,
// PIN 没变直接复用旧盐/哈希, 不再每3秒全员 scrypt 重哈希堵主进程
ctx.kdsPinCache = new Map();
ctx.kdsPinCacheKey = ctx.kdsCrypto.randomBytes(32);
function kdsPinFingerprint(empNo, pin) {
  return ctx.kdsCrypto.createHmac('sha256', ctx.kdsPinCacheKey).update(empNo + '\0' + String(pin)).digest('hex');
}
function kdsLoginRateLimited(keys) {
  const now = Date.now();
  for (const [key, limit] of keys) {
    const arr = (ctx.kdsLoginFails.get(key) || []).filter(t => now - t < 5 * 60 * 1000);
    ctx.kdsLoginFails.set(key, arr);
    if (arr.length >= limit) return true;
  }
  return false;
}
function kdsLoginFail(keys) {
  const now = Date.now();
  for (const [key] of keys) {
    const arr = (ctx.kdsLoginFails.get(key) || []).filter(t => now - t < 5 * 60 * 1000);
    arr.push(now);
    ctx.kdsLoginFails.set(key, arr);
  }
  if (ctx.kdsLoginFails.size > 500) { // 防内存涨: 清过期键
    for (const [k, arr] of ctx.kdsLoginFails) if (!arr.some(t => now - t < 5 * 60 * 1000)) ctx.kdsLoginFails.delete(k);
  }
}
function kdsLog(msg) {
  const now = Date.now();
  if (ctx.kdsLastLogAt[msg] && now - ctx.kdsLastLogAt[msg] < 60000) return; // 同类日志60秒一条, 不刷屏
  ctx.kdsLastLogAt[msg] = now;
  try { console.warn('[kds-lan] ' + msg); } catch (e) {}
}
function kdsDb() {
  try {
    if (!ctx.gotSingleLock) return null;
    const db = getDb();
    return db && typeof db.kdsSetState === 'function' ? db : null;
  } catch (e) { kdsLog('数据库不可用: ' + String((e && e.message) || e)); return null; }
}
function kdsEnsureIdentity(state) {
  try {
    if (state && !Array.isArray(state)) {
      if (state.pos_id) ctx.kdsPosId = String(state.pos_id);
      if (state.store_name) ctx.kdsStoreName = String(state.store_name);
    }
    const db = kdsDb();
    if (db && (!ctx.kdsPosId || !ctx.kdsStoreName)) {
      const meta = db.kdsGetMeta();
      if (meta && meta.ok) {
        if (!ctx.kdsPosId && meta.pos_id) ctx.kdsPosId = meta.pos_id;
        if (!ctx.kdsStoreName && meta.store_name) ctx.kdsStoreName = meta.store_name;
      }
    }
    if (!ctx.kdsPosId) ctx.kdsPosId = 'pos-' + ctx.kdsCrypto.randomBytes(8).toString('hex');
    if (db) db.kdsSetMeta(ctx.kdsPosId, ctx.kdsStoreName);
  } catch (e) { kdsLog('身份初始化失败: ' + String((e && e.message) || e)); }
  if (!ctx.kdsPosId) ctx.kdsPosId = 'pos-unknown';
  return { pos_id: ctx.kdsPosId, store_name: ctx.kdsStoreName };
}
ctx.KDS_MEM_RANK = { pending: 0, new: 0, waiting: 0, queued: 0, cooking: 1, preparing: 1, making: 1, started: 1, done: 2, ready: 2, served: 3, completed: 3, cancelled: 3, canceled: 3, refunded: 3 };
function kdsMemSetOrders(state) {
  try {
    const orders = Array.isArray(state) ? state
      : (state && Array.isArray(state.orders) ? state.orders : null);
    if (!orders) return { checkedOut: 0, items: 0 };
    const next = JSON.parse(JSON.stringify(orders));
    const prevById = new Map(ctx.kdsMem.orders.map(o => [String(o.client_order_id != null ? o.client_order_id : o.id), o]));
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
            if (pi && ctx.KDS_MEM_RANK[pi.status] != null && ctx.KDS_MEM_RANK[it.status || 'pending'] != null
              && ctx.KDS_MEM_RANK[pi.status] > ctx.KDS_MEM_RANK[it.status || 'pending']) it.status = pi.status;
          }
        }
      }
      if (Array.isArray(o.items)) items += o.items.length;
    }
    const nextIds = new Set(next.map(o => String(o.client_order_id != null ? o.client_order_id : o.id)));
    const checkedOut = ctx.kdsMem.orders.filter(o => !nextIds.has(String(o.client_order_id != null ? o.client_order_id : o.id))).length;
    ctx.kdsMem.orders = next;
    return { checkedOut, items };
  } catch (e) { return { checkedOut: 0, items: 0 }; }
}
function kdsFindMemOrder(oid) {
  return ctx.kdsMem.orders.find(o => o && String(o.client_order_id != null ? o.client_order_id : o.id) === oid) || null;
}
function kdsQueueMemEvent(ev) { ctx.kdsMem.events.push(Object.assign({ ts: Date.now() }, ev)); }
function kdsDeviceStatus(deviceId) {
  const id = String(deviceId || '');
  const db = kdsDb();
  if (db) {
    const r = db.kdsGetDevice(id);
    if (r && r.ok && r.device) return r.device; // approved/rejected 以同库表为准
  }
  if (ctx.kdsMem.devices.has(id)) return ctx.kdsMem.devices.get(id);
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
  for (const d of ctx.kdsMem.devices.values()) {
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
  if (!ctx.kdsUdpSocket || ctx.kdsLanStopping) return;
  kdsEnsureIdentity();
  const payload = Buffer.from(JSON.stringify({
    type: 'dscj-pos', v: 1, pos_id: ctx.kdsPosId,
    store_name: ctx.kdsStoreName, http_port: ctx.KDS_HTTP_PORT, mm_role: (typeof mmRole === 'function' ? mmRole() : 'host')
  }), 'utf8');
  for (const addr of kdsBroadcastAddrs()) {
    try {
      ctx.kdsUdpSocket.send(payload, ctx.KDS_UDP_PORT, addr, (err) => {
        if (err) kdsLog('UDP广播失败 ' + addr + ': ' + err.message);
      });
    } catch (e) { kdsLog('UDP广播失败 ' + addr + ': ' + String((e && e.message) || e)); }
  }
}
function kdsStartUdp() {
  if (ctx.kdsUdpSocket || ctx.kdsLanStopping) return;
  try {
    const sock = ctx.dgram.createSocket({ type: 'udp4', reuseAddr: true });
    ctx.kdsUdpSocket = sock;
    sock.on('error', (err) => {
      kdsLog('UDP套接字错误: ' + String((err && err.message) || err));
      try { sock.close(); } catch (e) {}
      if (ctx.kdsUdpSocket === sock) ctx.kdsUdpSocket = null;
      if (ctx.kdsUdpTimer) { clearInterval(ctx.kdsUdpTimer); ctx.kdsUdpTimer = null; }
      if (!ctx.kdsLanStopping && !ctx.kdsUdpRetryTimer) {
        ctx.kdsUdpRetryTimer = setTimeout(() => { ctx.kdsUdpRetryTimer = null; kdsStartUdp(); }, 15000);
        if (ctx.kdsUdpRetryTimer.unref) ctx.kdsUdpRetryTimer.unref();
      }
    });
    // 发送套接字绑临时端口, 不占用 KDS 在同机监听的 17889
    sock.bind(() => {
      try { sock.setBroadcast(true); } catch (e) { kdsLog('setBroadcast失败: ' + e.message); }
      kdsSendBroadcast();
      if (ctx.kdsUdpTimer) clearInterval(ctx.kdsUdpTimer);
      ctx.kdsUdpTimer = setInterval(kdsSendBroadcast, 2000);
      if (ctx.kdsUdpTimer.unref) ctx.kdsUdpTimer.unref();
    });
  } catch (e) {
    ctx.kdsUdpSocket = null;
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
  const expect = ctx.kdsCrypto.createHmac('sha256', Buffer.from(device.token_hash, 'hex'))
    .update(req.method + '\n' + fullPath + '\n' + ts + '\n' + nonce + '\n' + raw).digest('hex');
  if (sign.length !== expect.length
      || !ctx.kdsCrypto.timingSafeEqual(Buffer.from(sign), Buffer.from(expect))) return null;
  const now = Date.now(), key = deviceId + '|' + nonce;
  const ndb = kdsNonceDb();
  if (ndb) {
    const r = ndb.nonceConsume('kds-sign', key, 600000); // 落库原子消费, 重启后重放也拒
    if (!r || !r.ok) return null;
    return device;
  }
  for (const [k, exp] of ctx.kdsSignNonces) if (exp < now) ctx.kdsSignNonces.delete(k);
  if (ctx.kdsSignNonces.has(key)) return null; // 重放(内存兜底)
  ctx.kdsSignNonces.set(key, now + 10 * 60e3);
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
  if(!ctx.dscjDevices||!ctx.dscjDevices.httpsPostJson)throw new Error('channel_unavailable');
  const payload=JSON.stringify(body);
  const sign=ctx.kdsCrypto.createHmac('sha256',String(cfg.api_key)).update(payload).digest('hex');
  const url=String(cfg.api_base).replace(/\/+$/,'')+route;
  const r=await ctx.dscjDevices.httpsPostJson(url,body,{'x-sign':sign},15000);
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
ctx.WAITER_RETURN_REASONS = ['客人不要了', '点错菜', '上错菜', '菜品质量问题', '等太久', '重复下单', '其他'];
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
Object.assign(ctx, { kdsHashPin, kdsHashPinAsync, kdsVerifyPinAsync, kdsNonceDb, kdsTokenHash, kdsTokenExpired, kdsPbkdf2Async, kdsGetEmployee, kdsIssueChallenge, kdsEncryptToken, kdsLoginVerify, kdsLoginTokenFields, kdsPinFingerprint, kdsLoginRateLimited, kdsLoginFail, kdsLog, kdsDb, kdsEnsureIdentity, kdsMemSetOrders, kdsFindMemOrder, kdsQueueMemEvent, kdsDeviceStatus, kdsDeviceByToken, kdsBroadcastAddrs, kdsSendBroadcast, kdsStartUdp, kdsHttpSend, kdsReadBody, kdsAuthDevice, payCfg, payChannelCall, payAmountFen, waiterSnap, waiterPermsFor, waiterScopeOk, waiterSanitizeItems, kdsStationOf, kdsStationScope, kdsFilterOrdersByStation });
kdsHashPin = function (...a) { return ctx.kdsHashPin(...a); };
kdsHashPinAsync = function (...a) { return ctx.kdsHashPinAsync(...a); };
kdsVerifyPinAsync = function (...a) { return ctx.kdsVerifyPinAsync(...a); };
kdsNonceDb = function (...a) { return ctx.kdsNonceDb(...a); };
kdsTokenHash = function (...a) { return ctx.kdsTokenHash(...a); };
kdsTokenExpired = function (...a) { return ctx.kdsTokenExpired(...a); };
kdsPbkdf2Async = function (...a) { return ctx.kdsPbkdf2Async(...a); };
kdsGetEmployee = function (...a) { return ctx.kdsGetEmployee(...a); };
kdsIssueChallenge = function (...a) { return ctx.kdsIssueChallenge(...a); };
kdsEncryptToken = function (...a) { return ctx.kdsEncryptToken(...a); };
kdsLoginVerify = function (...a) { return ctx.kdsLoginVerify(...a); };
kdsLoginTokenFields = function (...a) { return ctx.kdsLoginTokenFields(...a); };
kdsPinFingerprint = function (...a) { return ctx.kdsPinFingerprint(...a); };
kdsLoginRateLimited = function (...a) { return ctx.kdsLoginRateLimited(...a); };
kdsLoginFail = function (...a) { return ctx.kdsLoginFail(...a); };
kdsLog = function (...a) { return ctx.kdsLog(...a); };
kdsDb = function (...a) { return ctx.kdsDb(...a); };
kdsEnsureIdentity = function (...a) { return ctx.kdsEnsureIdentity(...a); };
kdsMemSetOrders = function (...a) { return ctx.kdsMemSetOrders(...a); };
kdsFindMemOrder = function (...a) { return ctx.kdsFindMemOrder(...a); };
kdsQueueMemEvent = function (...a) { return ctx.kdsQueueMemEvent(...a); };
kdsDeviceStatus = function (...a) { return ctx.kdsDeviceStatus(...a); };
kdsDeviceByToken = function (...a) { return ctx.kdsDeviceByToken(...a); };
kdsBroadcastAddrs = function (...a) { return ctx.kdsBroadcastAddrs(...a); };
kdsSendBroadcast = function (...a) { return ctx.kdsSendBroadcast(...a); };
kdsStartUdp = function (...a) { return ctx.kdsStartUdp(...a); };
kdsHttpSend = function (...a) { return ctx.kdsHttpSend(...a); };
kdsReadBody = function (...a) { return ctx.kdsReadBody(...a); };
kdsAuthDevice = function (...a) { return ctx.kdsAuthDevice(...a); };
payCfg = function (...a) { return ctx.payCfg(...a); };
payChannelCall = function (...a) { return ctx.payChannelCall(...a); };
payAmountFen = function (...a) { return ctx.payAmountFen(...a); };
waiterSnap = function (...a) { return ctx.waiterSnap(...a); };
waiterPermsFor = function (...a) { return ctx.waiterPermsFor(...a); };
waiterScopeOk = function (...a) { return ctx.waiterScopeOk(...a); };
waiterSanitizeItems = function (...a) { return ctx.waiterSanitizeItems(...a); };
kdsStationOf = function (...a) { return ctx.kdsStationOf(...a); };
kdsStationScope = function (...a) { return ctx.kdsStationScope(...a); };
kdsFilterOrdersByStation = function (...a) { return ctx.kdsFilterOrdersByStation(...a); };
};
