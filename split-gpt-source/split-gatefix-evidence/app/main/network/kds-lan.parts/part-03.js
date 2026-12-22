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
