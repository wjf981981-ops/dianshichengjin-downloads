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
