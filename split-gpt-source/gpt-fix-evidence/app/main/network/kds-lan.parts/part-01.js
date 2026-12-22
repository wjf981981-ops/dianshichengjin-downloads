'use strict';
/* split-deep: 原 main.js 第3220-3732行逐字切分 (KDS 发现/登录鉴权/内存镜像/服务员校验)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
async function __fsc101678(__fsL101676){
__fsL101676.nonce = String(__fsL101676.body.nonce);
__fsL101676.ch=(null);
__fsL101676.ndb=(__fsL101676.__up.kdsNonceDb());
if (__fsL101676.ndb) {
      const r = __fsL101676.ndb.nonceTake('kds-challenge', __fsL101676.nonce); // 一次性取走即删, 重启也防重放
      if (r && r.ok && r.payload) { try { __fsL101676.ch = JSON.parse(r.payload); } catch (e) {} }
    }
if (!__fsL101676.ch) {
      __fsL101676.ch = __fsL101676.__up.ctx.kdsChallenges.get(__fsL101676.nonce) || null;
      __fsL101676.__up.ctx.kdsChallenges.delete(__fsL101676.nonce); // 内存兜底同样一次性消费
    }
}
async function __fsc101679(__fsL101676){
if (__fsL101676.ch && __fsL101676.ch.exp >= Date.now() && __fsL101676.ch.scope === __fsL101676.scope && __fsL101676.ch.empNo === __fsL101676.empNo
        && __fsL101676.ch.deviceId === __fsL101676.deviceId && __fsL101676.emp && __fsL101676.emp.login_key) {
      __fsL101676.dk = __fsL101676.emp.login_key;
      const expect = __fsL101676.__up.ctx.kdsCrypto.createHmac('sha256', Buffer.from(__fsL101676.dk, 'hex'))
        .update(__fsL101676.scope + '|' + __fsL101676.empNo + '|' + __fsL101676.deviceId + '|' + __fsL101676.nonce).digest('hex');
      const got = String(__fsL101676.body.proof);
      __fsL101676.ok = got.length === expect.length
        && __fsL101676.__up.ctx.kdsCrypto.timingSafeEqual(Buffer.from(got), Buffer.from(expect));
    }
}
async function __fsc101681(__fsL101676){
if (__fsL101676.body && __fsL101676.body.password != null && String(__fsL101676.body.password) !== '') {
    if (__fsL101676.emp && __fsL101676.emp.login_key) return {__r:1,v:({ error: 'challenge_required', code: 400 })};
    const password = String(__fsL101676.body.password);
    __fsL101676.ok = __fsL101676.emp && __fsL101676.emp.pin_hash && __fsL101676.emp.salt ? await __fsL101676.__up.kdsVerifyPinAsync(password, __fsL101676.emp.salt, __fsL101676.emp.pin_hash)
      : (await __fsL101676.__up.kdsHashPinAsync(password, 'dscj-kds-dummy-salt'), false);
  } else return {__r:1,v:({ error: 'missing proof/password', code: 400 })};
}
async function __fsc101683(__fsL101676){
__fsL101676.empNo=(String((__fsL101676.body && __fsL101676.body.emp_no) || '').trim().slice(0, 64));
__fsL101676.deviceId=(String((__fsL101676.body && __fsL101676.body.device_id) || '').trim().slice(0, 128));
if (!__fsL101676.empNo || !__fsL101676.deviceId) return {__r:1,v:({ error: 'missing emp_no/device_id', code: 400 })};
__fsL101676.ip=(String((__fsL101676.req.socket && __fsL101676.req.socket.remoteAddress) || ''));
__fsL101676.rateKeys=([[__fsL101676.ip + '|' + __fsL101676.scope + '|' + __fsL101676.empNo, 5], [__fsL101676.ip, 20]]);
if (__fsL101676.__up.kdsLoginRateLimited(__fsL101676.rateKeys)) return {__r:1,v:({ error: 'rate_limited', code: 429 })};
__fsL101676.emp0=(__fsL101676.__up.kdsGetEmployee(__fsL101676.empNo));
__fsL101676.emp=((__fsL101676.emp0 && __fsL101676.emp0.disabled) ? null : __fsL101676.emp0);
__fsL101676.ok=(false);__fsL101676.dk=('');__fsL101676.nonce=('');
}
async function __fsc101684(__fsL101676){
if(__fsL101676.body && __fsL101676.body.proof && __fsL101676.body.nonce){var __fso101680=await __fsc101678(__fsL101676);if(!__fso101680)__fso101680=await __fsc101679(__fsL101676);if(__fso101680&&(__fso101680.__r||__fso101680.__b||__fso101680.__c))return __fso101680;}else{var __fso101682=await __fsc101681(__fsL101676);if(__fso101682&&(__fso101682.__r||__fso101682.__b||__fso101682.__c))return __fso101682;}
}
async function __fsc101685(__fsL101676){
if (!__fsL101676.ok) { __fsL101676.__up.kdsLoginFail(__fsL101676.rateKeys); return {__r:1,v:({ error: 'bad_credentials', code: 401 })}; }
__fsL101676.devSt=(__fsL101676.__up.kdsDeviceStatus(__fsL101676.deviceId));
if (__fsL101676.devSt && __fsL101676.devSt.status === 'rejected') return {__r:1,v:({ error: 'device_rejected', code: 403 })};
if (__fsL101676.devSt && __fsL101676.devSt.status === 'pending') return {__r:1,v:({ error: 'device_pending', code: 403 })};
for ([__fsL101676.key] of __fsL101676.rateKeys) __fsL101676.__up.ctx.kdsLoginFails.delete(__fsL101676.key);
return {__r:1,v:({ ok: true, emp:__fsL101676.emp, empNo:__fsL101676.empNo, deviceId:__fsL101676.deviceId, dk:__fsL101676.dk, nonce:__fsL101676.nonce })};
}
async function __fsd101677(Lup,__this,__args,scope,body,req){var __fsL101676={__up:Lup,__this:__this,__args:__args};__fsL101676.scope=scope;__fsL101676.body=body;__fsL101676.req=req;var __hs=[__fsc101683,__fsc101684,__fsc101685];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
function __fsc101687(__fsL101676){
if (__fsL101676.state && !Array.isArray(__fsL101676.state)) {
      if (__fsL101676.state.pos_id) __fsL101676.__up.ctx.kdsPosId = String(__fsL101676.state.pos_id);
      if (__fsL101676.state.store_name) __fsL101676.__up.ctx.kdsStoreName = String(__fsL101676.state.store_name);
    }
__fsL101676.db=(__fsL101676.__up.kdsDb());
}
function __fsc101688(__fsL101676){
if (__fsL101676.db && (!__fsL101676.__up.ctx.kdsPosId || !__fsL101676.__up.ctx.kdsStoreName)) {
      const meta = __fsL101676.db.kdsGetMeta();
      if (meta && meta.ok) {
        if (!__fsL101676.__up.ctx.kdsPosId && meta.pos_id) __fsL101676.__up.ctx.kdsPosId = meta.pos_id;
        if (!__fsL101676.__up.ctx.kdsStoreName && meta.store_name) __fsL101676.__up.ctx.kdsStoreName = meta.store_name;
      }
    }
if (!__fsL101676.__up.ctx.kdsPosId) __fsL101676.__up.ctx.kdsPosId = 'pos-' + __fsL101676.__up.ctx.kdsCrypto.randomBytes(8).toString('hex');
if (__fsL101676.db) __fsL101676.db.kdsSetMeta(__fsL101676.__up.ctx.kdsPosId, __fsL101676.__up.ctx.kdsStoreName);
}
function __fsc101691(__fsL101676){
__fsL101676.__up.kdsLog('身份初始化失败: ' + String((__fsL101676.e && __fsL101676.e.message) || __fsL101676.e));
}
function __fsc101693(__fsL101676){
try{var __fso101689=__fsc101687(__fsL101676);if(!__fso101689)__fso101689=__fsc101688(__fsL101676);if(__fso101689&&(__fso101689.__r||__fso101689.__b||__fso101689.__c))return __fso101689;}catch(__fse101690){__fsL101676.e=__fse101690;var __fso101692=__fsc101691(__fsL101676);if(__fso101692&&(__fso101692.__r||__fso101692.__b||__fso101692.__c))return __fso101692;}
if (!__fsL101676.__up.ctx.kdsPosId) __fsL101676.__up.ctx.kdsPosId = 'pos-unknown';
return {__r:1,v:({ pos_id: __fsL101676.__up.ctx.kdsPosId, store_name: __fsL101676.__up.ctx.kdsStoreName })};
}
function __fsd101686(Lup,__this,__args,state){var __fsL101676={__up:Lup,__this:__this,__args:__args};__fsL101676.state=state;var __hs=[__fsc101693];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
function __fsc101695(__fsL101676){
__fsL101676.o.urge_count = Math.max(__fsL101676.prev.urge_count || 0, __fsL101676.o.urge_count || 0);
if (__fsL101676.prev.urged_at && !__fsL101676.o.urged_at) __fsL101676.o.urged_at = __fsL101676.prev.urged_at;
__fsL101676.o.urgent = true;
__fsL101676.o.urged = true;
if (Array.isArray(__fsL101676.o.items)) for (__fsL101676.it of __fsL101676.o.items) {
            if (!__fsL101676.it || typeof __fsL101676.it !== 'object') continue;
            __fsL101676.it.urged = true;
            __fsL101676.it.data = Object.assign({}, (__fsL101676.it.data && typeof __fsL101676.it.data === 'object') ? __fsL101676.it.data : {}, { urged: true });
          }
}
function __fsc101697(__fsL101676){
if((__fsL101676.prev.urge_count || 0) > 0 || __fsL101676.prev.urged || __fsL101676.prev.urgent || (__fsL101676.o.urge_count || 0) > 0 || __fsL101676.o.urged || __fsL101676.o.urgent){var __fso101696=__fsc101695(__fsL101676);if(__fso101696&&(__fso101696.__r||__fso101696.__b||__fso101696.__c))return __fso101696;}
}
function __fsc101698(__fsL101676){
if (Array.isArray(__fsL101676.o.items) && Array.isArray(__fsL101676.prev.items)) {
          for (const it of __fsL101676.o.items) {
            const pi = __fsL101676.prev.items.find(x => String(x.client_item_id != null ? x.client_item_id : x.id)
              === String(it.client_item_id != null ? it.client_item_id : it.id));
            if (pi && __fsL101676.__up.ctx.KDS_MEM_RANK[pi.status] != null && __fsL101676.__up.ctx.KDS_MEM_RANK[it.status || 'pending'] != null
              && __fsL101676.__up.ctx.KDS_MEM_RANK[pi.status] > __fsL101676.__up.ctx.KDS_MEM_RANK[it.status || 'pending']) it.status = pi.status;
          }
        }
}
function __fsc101700(__fsL101676){
__fsL101676.prev=(__fsL101676.prevById.get(String(__fsL101676.o.client_order_id != null ? __fsL101676.o.client_order_id : __fsL101676.o.id)));
if(__fsL101676.prev){var __fso101699=__fsc101697(__fsL101676);if(!__fso101699)__fso101699=__fsc101698(__fsL101676);if(__fso101699&&(__fso101699.__r||__fso101699.__b||__fso101699.__c))return __fso101699;}
if (Array.isArray(__fsL101676.o.items)) __fsL101676.items += __fsL101676.o.items.length;
}
function __fsc101702(__fsL101676){
__fsL101676.orders=(Array.isArray(__fsL101676.state) ? __fsL101676.state
      : (__fsL101676.state && Array.isArray(__fsL101676.state.orders) ? __fsL101676.state.orders : null));
if (!__fsL101676.orders) return {__r:1,v:({ checkedOut: 0, items: 0 })};
__fsL101676.next=(JSON.parse(JSON.stringify(__fsL101676.orders)));
__fsL101676.prevById=(new Map(__fsL101676.__up.ctx.kdsMem.orders.map(o => [String(o.client_order_id != null ? o.client_order_id : o.id), o])));
__fsL101676.items=(0);
for(__fsL101676.o of __fsL101676.next){var __fso101701=__fsc101700(__fsL101676);if(__fso101701){if(__fso101701.__b)break;if(__fso101701.__c)continue;if(__fso101701.__r)return __fso101701}}
__fsL101676.nextIds=(new Set(__fsL101676.next.map(o => String(o.client_order_id != null ? o.client_order_id : o.id))));
__fsL101676.checkedOut=(__fsL101676.__up.ctx.kdsMem.orders.filter(o => !__fsL101676.nextIds.has(String(o.client_order_id != null ? o.client_order_id : o.id))).length);
__fsL101676.__up.ctx.kdsMem.orders = __fsL101676.next;
return {__r:1,v:({ checkedOut:__fsL101676.checkedOut, items:__fsL101676.items })};
}
function __fsc101705(__fsL101676){
return {__r:1,v:({ checkedOut: 0, items: 0 })};
}
function __fsc101707(__fsL101676){
try{var __fso101703=__fsc101702(__fsL101676);if(__fso101703&&(__fso101703.__r||__fso101703.__b||__fso101703.__c))return __fso101703;}catch(__fse101704){__fsL101676.e=__fse101704;var __fso101706=__fsc101705(__fsL101676);if(__fso101706&&(__fso101706.__r||__fso101706.__b||__fso101706.__c))return __fso101706;}
}
function __fsd101694(Lup,__this,__args,state){var __fsL101676={__up:Lup,__this:__this,__args:__args};__fsL101676.state=state;var __hs=[__fsc101707];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
function __fsc101709(__fsL101676){
for (__fsL101676.a of __fsL101676.ifs[__fsL101676.name] || []) {
        if (!__fsL101676.a || __fsL101676.a.internal || (__fsL101676.a.family !== 'IPv4' && __fsL101676.a.family !== 4)) continue;
        const ip = String(__fsL101676.a.address || '').split('.').map(Number);
        const mask = String(__fsL101676.a.netmask || '').split('.').map(Number);
        if (ip.length !== 4 || mask.length !== 4 || ip.some(isNaN) || mask.some(isNaN)) continue;
        __fsL101676.set.add(ip.map((v, i) => (v | (~mask[i] & 255)) & 255).join('.'));
      }
}
function __fsc101711(__fsL101676){
__fsL101676.ifs=(__fsL101676.__up._os.networkInterfaces() || {});
for(__fsL101676.name of Object.keys(__fsL101676.ifs)){var __fso101710=__fsc101709(__fsL101676);if(__fso101710){if(__fso101710.__b)break;if(__fso101710.__c)continue;if(__fso101710.__r)return __fso101710}}
}
function __fsc101714(__fsL101676){
__fsL101676.__up.kdsLog('读取网卡失败: ' + String((__fsL101676.e && __fsL101676.e.message) || __fsL101676.e));
}
function __fsc101716(__fsL101676){
__fsL101676.set=(new Set(['255.255.255.255']));
try{var __fso101712=__fsc101711(__fsL101676);if(__fso101712&&(__fso101712.__r||__fso101712.__b||__fso101712.__c))return __fso101712;}catch(__fse101713){__fsL101676.e=__fse101713;var __fso101715=__fsc101714(__fsL101676);if(__fso101715&&(__fso101715.__r||__fso101715.__b||__fso101715.__c))return __fso101715;}
return {__r:1,v:(Array.from(__fsL101676.set))};
}
function __fsd101708(Lup,__this,__args){var __fsL101676={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101716];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
function __fsc101718(__fsL101676){
__fsL101676.sock=(__fsL101676.__up.ctx.dgram.createSocket({ type: 'udp4', reuseAddr: true }));
__fsL101676.__up.ctx.kdsUdpSocket = __fsL101676.sock;
__fsL101676.sock.on('error', (err) => {
      __fsL101676.__up.kdsLog('UDP套接字错误: ' + String((err && err.message) || err));
      try { __fsL101676.sock.close(); } catch (e) {}
      if (__fsL101676.__up.ctx.kdsUdpSocket === __fsL101676.sock) __fsL101676.__up.ctx.kdsUdpSocket = null;
      if (__fsL101676.__up.ctx.kdsUdpTimer) { clearInterval(__fsL101676.__up.ctx.kdsUdpTimer); __fsL101676.__up.ctx.kdsUdpTimer = null; }
      if (!__fsL101676.__up.ctx.kdsLanStopping && !__fsL101676.__up.ctx.kdsUdpRetryTimer) {
        __fsL101676.__up.ctx.kdsUdpRetryTimer = setTimeout(() => { __fsL101676.__up.ctx.kdsUdpRetryTimer = null; __fsL101676.__up.kdsStartUdp(); }, 15000);
        if (__fsL101676.__up.ctx.kdsUdpRetryTimer.unref) __fsL101676.__up.ctx.kdsUdpRetryTimer.unref();
      }
    });
__fsL101676.sock.bind(() => {
      try { __fsL101676.sock.setBroadcast(true); } catch (e) { __fsL101676.__up.kdsLog('setBroadcast失败: ' + e.message); }
      __fsL101676.__up.kdsSendBroadcast();
      if (__fsL101676.__up.ctx.kdsUdpTimer) clearInterval(__fsL101676.__up.ctx.kdsUdpTimer);
      __fsL101676.__up.ctx.kdsUdpTimer = setInterval(__fsL101676.__up.kdsSendBroadcast, 2000);
      if (__fsL101676.__up.ctx.kdsUdpTimer.unref) __fsL101676.__up.ctx.kdsUdpTimer.unref();
    });
}
function __fsc101721(__fsL101676){
__fsL101676.__up.ctx.kdsUdpSocket = null;
__fsL101676.__up.kdsLog('UDP启动失败: ' + String((__fsL101676.e && __fsL101676.e.message) || __fsL101676.e));
}
function __fsc101723(__fsL101676){
if (__fsL101676.__up.ctx.kdsUdpSocket || __fsL101676.__up.ctx.kdsLanStopping) return {__r:1,v:undefined};
try{var __fso101719=__fsc101718(__fsL101676);if(__fso101719&&(__fso101719.__r||__fso101719.__b||__fso101719.__c))return __fso101719;}catch(__fse101720){__fsL101676.e=__fse101720;var __fso101722=__fsc101721(__fsL101676);if(__fso101722&&(__fso101722.__r||__fso101722.__b||__fso101722.__c))return __fso101722;}
}
function __fsd101717(Lup,__this,__args){var __fsL101676={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101723];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
async function __fsc101725(__fsL101676){
__fsL101676.h=(__fsL101676.req.headers || {});
__fsL101676.deviceId=(String(__fsL101676.h['x-device-id'] || '').trim().slice(0, 128));
__fsL101676.ts=(String(__fsL101676.h['x-ts'] || ''));__fsL101676.nonce=(String(__fsL101676.h['x-nonce'] || '').slice(0, 64));
__fsL101676.sign=(String(__fsL101676.h['x-sign'] || ''));
if (!__fsL101676.deviceId || !__fsL101676.ts || !__fsL101676.nonce || !__fsL101676.sign) return {__r:1,v:(null)};
if (Math.abs(Date.now() - (+__fsL101676.ts || 0)) > 10 * 60e3) return {__r:1,v:(null)};
__fsL101676.device=(__fsL101676.__up.kdsDeviceStatus(__fsL101676.deviceId));
}
async function __fsc101726(__fsL101676){
if (!__fsL101676.device || __fsL101676.device.status !== 'approved' || !__fsL101676.device.token_hash || __fsL101676.__up.kdsTokenExpired(__fsL101676.device)) return {__r:1,v:(null)};
__fsL101676.raw=('');
if (__fsL101676.req.method === 'POST') { await __fsL101676.__up.kdsReadBody(__fsL101676.req); __fsL101676.raw = __fsL101676.req._rawBody || ''; }
__fsL101676.expect=(__fsL101676.__up.ctx.kdsCrypto.createHmac('sha256', Buffer.from(__fsL101676.device.token_hash, 'hex'))
    .update(__fsL101676.req.method + '\n' + __fsL101676.fullPath + '\n' + __fsL101676.ts + '\n' + __fsL101676.nonce + '\n' + __fsL101676.raw).digest('hex'));
if (__fsL101676.sign.length !== __fsL101676.expect.length
      || !__fsL101676.__up.ctx.kdsCrypto.timingSafeEqual(Buffer.from(__fsL101676.sign), Buffer.from(__fsL101676.expect))) return {__r:1,v:(null)};
__fsL101676.now=(Date.now());__fsL101676.key=(__fsL101676.deviceId + '|' + __fsL101676.nonce);
__fsL101676.ndb=(__fsL101676.__up.kdsNonceDb());
if (__fsL101676.ndb) {
    const r = __fsL101676.ndb.nonceConsume('kds-sign', __fsL101676.key, 600000); // 落库原子消费, 重启后重放也拒
    if (!r || !r.ok) return {__r:1,v:(null)};
    return {__r:1,v:(__fsL101676.device)};
  }
}
async function __fsc101727(__fsL101676){
for ([__fsL101676.k,__fsL101676.exp] of __fsL101676.__up.ctx.kdsSignNonces) if (__fsL101676.exp < __fsL101676.now) __fsL101676.__up.ctx.kdsSignNonces.delete(__fsL101676.k);
if (__fsL101676.__up.ctx.kdsSignNonces.has(__fsL101676.key)) return {__r:1,v:(null)};
__fsL101676.__up.ctx.kdsSignNonces.set(__fsL101676.key, __fsL101676.now + 10 * 60e3);
return {__r:1,v:(__fsL101676.device)};
}
async function __fsd101724(Lup,__this,__args,req,fullPath){var __fsL101676={__up:Lup,__this:__this,__args:__args};__fsL101676.req=req;__fsL101676.fullPath=fullPath;var __hs=[__fsc101725,__fsc101726,__fsc101727];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
async function __fsc101729(__fsL101676){
if(__fsL101676.cfg.mock){ if(__fsL101676.route==='/pay/create')return {__r:1,v:({ok:true,status:__fsL101676.body.auth_code?'paid':'pending',amount_fen:__fsL101676.body.amount_fen,
      qr_image_url:'',code_url:'MOCK-PAY:'+__fsL101676.body.out_trade_no,trade_no:'MOCK'+Date.now()})};
    return {__r:1,v:({ok:true,status:'paid',trade_no:'MOCK'})}; }
if(!['/pay/create','/pay/query'].includes(__fsL101676.route))throw new Error('channel_bad_route');
__fsL101676.base=__fsL101676.base;
try{ __fsL101676.base=new URL(String(__fsL101676.cfg.api_base||'')); }catch(e){ throw new Error('channel_bad_api_base'); }
if(__fsL101676.base.search||__fsL101676.base.hash||__fsL101676.base.username||__fsL101676.base.password)throw new Error('channel_bad_api_base');
if(!__fsL101676.__up.ctx.dscjDevices||!__fsL101676.__up.ctx.dscjDevices.httpsPostJson)throw new Error('channel_unavailable');
__fsL101676.payload=(JSON.stringify(__fsL101676.body));
__fsL101676.sign=(__fsL101676.__up.ctx.kdsCrypto.createHmac('sha256',String(__fsL101676.cfg.api_key)).update(__fsL101676.payload).digest('hex'));
__fsL101676.url=(String(__fsL101676.cfg.api_base).replace(/\/+$/,'')+__fsL101676.route);
__fsL101676.r=(await __fsL101676.__up.ctx.dscjDevices.httpsPostJson(__fsL101676.url,__fsL101676.body,{'x-sign':__fsL101676.sign},15000));
}
async function __fsc101730(__fsL101676){
__fsL101676.d=((__fsL101676.r&&__fsL101676.r.data)||{});
if(!__fsL101676.r||__fsL101676.r.status<200||__fsL101676.r.status>=300||__fsL101676.d.ok===false)throw new Error('channel_'+(__fsL101676.d.error||(__fsL101676.r&&__fsL101676.r.status)||'bad_response'));
return {__r:1,v:(__fsL101676.d)};
}
async function __fsd101728(Lup,__this,__args,cfg,route,body){var __fsL101676={__up:Lup,__this:__this,__args:__args};__fsL101676.cfg=cfg;__fsL101676.route=route;__fsL101676.body=body;var __hs=[__fsc101729,__fsc101730];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
function __fsc101732(__fsL101676){
__fsL101676.list=((__fsL101676.snap && __fsL101676.snap.employees) || []);
__fsL101676.e=(__fsL101676.list.find(x => String(x.emp_no) === String(__fsL101676.empNo || '')));
if (__fsL101676.e && __fsL101676.e.perms) return {__r:1,v:({ name: __fsL101676.e.name || '', title: __fsL101676.e.title || __fsL101676.title || '', perms: __fsL101676.e.perms,
    limits: __fsL101676.e.limits || {}, areas: __fsL101676.e.areas || [], tables: __fsL101676.e.tables || [] })};
}
function __fsc101733(__fsL101676){
__fsL101676.t=(String(__fsL101676.title || (__fsL101676.e && __fsL101676.e.title) || ''));
__fsL101676.all=({ order: true, checkout: true, returnDish: true, discount: true, giftDish: true, freeBill: true });
if (/店长|老板|经理|主管/.test(__fsL101676.t)) return {__r:1,v:({ name: (__fsL101676.e && __fsL101676.e.name) || '', title: __fsL101676.t, perms: __fsL101676.all, limits: {}, areas: [], tables: [] })};
if (/收银/.test(__fsL101676.t)) return {__r:1,v:({ name: (__fsL101676.e && __fsL101676.e.name) || '', title: __fsL101676.t,
    perms: { order: true, checkout: true, returnDish: false, discount: true, giftDish: false, freeBill: false },
    limits: {}, areas: [], tables: [] })};
return {__r:1,v:({ name: (__fsL101676.e && __fsL101676.e.name) || '', title: __fsL101676.t,
    perms: { order: true, checkout: false, returnDish: false, discount: false, giftDish: false, freeBill: false },
    limits: {}, areas: [], tables: [] })};
}
function __fsd101731(Lup,__this,__args,empNo,snap,title){var __fsL101676={__up:Lup,__this:__this,__args:__args};__fsL101676.empNo=empNo;__fsL101676.snap=snap;__fsL101676.title=title;var __hs=[__fsc101732,__fsc101733];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
function __fsc101735(__fsL101676){
__fsL101676.d=(__fsL101676.dishes[String((__fsL101676.raw && __fsL101676.raw.dishId) || '')]);
if (!__fsL101676.d) return {__r:1,v:({ error: 'dish_not_found', dish: String((__fsL101676.raw && __fsL101676.raw.name) || '') })};
if (__fsL101676.d.soldout) return {__r:1,v:({ error: 'soldout', dish: __fsL101676.d.name })};
__fsL101676.qty=(Math.max(1, Math.min(99, Math.round(+__fsL101676.raw.qty || 1))));
__fsL101676.price=(+__fsL101676.d.price || 0);__fsL101676.name=(__fsL101676.d.name);
__fsL101676.spec=(String(__fsL101676.raw.spec || ''));
if (__fsL101676.spec) {
      const sp = { '小份': __fsL101676.d.specSmall, '中份': __fsL101676.d.specMid, '大份': __fsL101676.d.specLarge }[__fsL101676.spec];
      if (!(+sp > 0)) return {__r:1,v:({ error: 'bad_spec', dish: __fsL101676.d.name })};
      __fsL101676.price = +sp; __fsL101676.name = __fsL101676.d.name + '（' + __fsL101676.spec + '）';
    }
}
function __fsc101736(__fsL101676){
__fsL101676.items.push({ key: String(__fsL101676.raw.key || '').replace(/[^A-Za-z0-9_|:\-]/g, '').slice(0, 80) || undefined,
      dishId: __fsL101676.d.id, name:__fsL101676.name, price: Math.round(__fsL101676.price * 100) / 100, qty:__fsL101676.qty,
      cat: __fsL101676.d.cat || '', spec:__fsL101676.spec, note: String(__fsL101676.raw.note || '').slice(0, 200), waitCall: !!__fsL101676.raw.waitCall });
}
function __fsc101738(__fsL101676){
__fsL101676.dishes=({});
(__fsL101676.snap.dishes || []).forEach(d => { __fsL101676.dishes[String(d.id)] = d; });
__fsL101676.items=([]);
for(__fsL101676.raw of (Array.isArray(__fsL101676.rawItems) ? __fsL101676.rawItems : []).slice(0, 200)){var __fso101737=__fsc101735(__fsL101676);if(!__fso101737)__fso101737=__fsc101736(__fsL101676);if(__fso101737){if(__fso101737.__b)break;if(__fso101737.__c)continue;if(__fso101737.__r)return __fso101737}}
if (!__fsL101676.items.length) return {__r:1,v:({ error: 'empty_items' })};
return {__r:1,v:({ items:__fsL101676.items })};
}
function __fsd101734(Lup,__this,__args,snap,rawItems){var __fsL101676={__up:Lup,__this:__this,__args:__args};__fsL101676.snap=snap;__fsL101676.rawItems=rawItems;var __hs=[__fsc101738];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
function __fsc101740(__fsL101676){
if (!__fsL101676.o || !Array.isArray(__fsL101676.o.items)) { __fsL101676.out.push(__fsL101676.o); return {__c:1}; }
__fsL101676.items=(__fsL101676.o.items.filter(it => { const s2 = __fsL101676.__up.kdsStationOf(it); return !s2 || s2 === __fsL101676.station; }));
if (!__fsL101676.items.length) return {__c:1};
__fsL101676.copy=(Object.assign({}, __fsL101676.o, { items:__fsL101676.items }));
for (__fsL101676.k of Object.keys(__fsL101676.copy))
      if (__fsL101676.k !== 'items' && Array.isArray(__fsL101676.copy[__fsL101676.k]) && __fsL101676.copy[__fsL101676.k].length && __fsL101676.copy[__fsL101676.k][0]
          && typeof __fsL101676.copy[__fsL101676.k][0] === 'object' && ('client_item_id' in __fsL101676.copy[__fsL101676.k][0] || 'station' in __fsL101676.copy[__fsL101676.k][0]))
        __fsL101676.copy[__fsL101676.k] = __fsL101676.items;
__fsL101676.out.push(__fsL101676.copy);
}
function __fsc101742(__fsL101676){
if (!__fsL101676.station) return {__r:1,v:(__fsL101676.orders)};
__fsL101676.out=([]);
for(__fsL101676.o of __fsL101676.orders || []){var __fso101741=__fsc101740(__fsL101676);if(__fso101741){if(__fso101741.__b)break;if(__fso101741.__c)continue;if(__fso101741.__r)return __fso101741}}
return {__r:1,v:(__fsL101676.out)};
}
function __fsd101739(Lup,__this,__args,orders,station){var __fsL101676={__up:Lup,__this:__this,__args:__args};__fsL101676.orders=orders;__fsL101676.station=station;var __hs=[__fsc101742];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101676);if(__o&&__o.__r)return __o.v}}
