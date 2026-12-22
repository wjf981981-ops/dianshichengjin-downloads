async function __fsc101211(__fsL101140){
if (__fsL101140._scope && __fsL101140.db && __fsL101140.db.kdsGetItem) { // T412 跨档口划菜拦截
          const gi = __fsL101140.db.kdsGetItem(__fsL101140.oid, __fsL101140.iid);
          const ist = gi && gi.item ? __fsL101140.__up.kdsStationOf(gi.item) : '';
          if (ist && ist !== __fsL101140._scope)
            return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'station_not_assigned', station: ist }))};
        }
__fsL101140.done=(false);__fsL101140.duplicate=(false);
if(__fsL101140.db){var __fso101206=await __fsc101205(__fsL101140);if(__fso101206&&(__fso101206.__r||__fso101206.__b||__fso101206.__c))return __fso101206;}
__fsL101140.mo=(__fsL101140.__up.kdsFindMemOrder(__fsL101140.oid));
}
async function __fsc101212(__fsL101140){
if(__fsL101140.mo && Array.isArray(__fsL101140.mo.items)){var __fso101209=await __fsc101207(__fsL101140);if(!__fso101209)__fso101209=await __fsc101208(__fsL101140);if(__fso101209&&(__fso101209.__r||__fso101209.__b||__fso101209.__c))return __fso101209;}
if (!__fsL101140.done) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 404, { ok: false, error: 'unknown_item' }))};
if (!__fsL101140.db && !__fsL101140.duplicate) __fsL101140.__up.kdsQueueMemEvent({ type: 'item-status', client_order_id: __fsL101140.oid, client_item_id: __fsL101140.iid, status:__fsL101140.status, device_id: __fsL101140.device.device_id, emp_no: __fsL101140.device.emp_no || '' });
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, duplicate:__fsL101140.duplicate }))};
}
async function __fsc101214(__fsL101140){
__fsL101140.body=(await __fsL101140.__up.kdsReadBody(__fsL101140.req));
__fsL101140.oid=(String((__fsL101140.body && __fsL101140.body.client_order_id) || '').trim());
if (!__fsL101140.oid) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing client_order_id' }))};
__fsL101140.db=(__fsL101140.__up.kdsDb());
__fsL101140._uscope=(__fsL101140.__up.kdsStationScope(__fsL101140.device));
}
async function __fsc101215(__fsL101140){
if (__fsL101140._uscope && __fsL101140.db && __fsL101140.db.kdsGetOrders) { // T412 本档口无菜的单不许催
          const go = __fsL101140.db.kdsGetOrders();
          const ord = go && go.ok ? (go.orders || []).find(o => String(o.client_order_id) === __fsL101140.oid) : null;
          if (ord && Array.isArray(ord.items) && ord.items.length
              && !ord.items.some(it => { const s2 = __fsL101140.__up.kdsStationOf(it); return !s2 || s2 === __fsL101140._uscope; }))
            return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'station_not_assigned' }))};
        }
__fsL101140.done=(false);
}
async function __fsc101216(__fsL101140){
if (__fsL101140.db) {
          const r = __fsL101140.db.kdsUrge(__fsL101140.oid, __fsL101140.device.device_id, __fsL101140.device.emp_no || ''); // 更新表+写events表(带emp_no)
          if (r && r.ok) __fsL101140.done = true;
          else if (r && r.error === 'unknown_order') return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 404, { ok: false, error: 'unknown_order' }))};
          else __fsL101140.__up.kdsLog('urge落库失败: ' + String((r && r.error) || 'unknown'));
        }
__fsL101140.mo=(__fsL101140.__up.kdsFindMemOrder(__fsL101140.oid));
}
async function __fsc101217(__fsL101140){
if (__fsL101140.mo) {
          __fsL101140.mo.urge_count = (__fsL101140.mo.urge_count || 0) + 1; __fsL101140.mo.urged_at = Date.now(); __fsL101140.mo.urgent = true; __fsL101140.mo.urged = true;
          if (Array.isArray(__fsL101140.mo.items)) for (__fsL101140.it of __fsL101140.mo.items) {
            if (!__fsL101140.it || typeof __fsL101140.it !== 'object') continue;
            __fsL101140.it.urged = true;
            __fsL101140.it.data = Object.assign({}, (__fsL101140.it.data && typeof __fsL101140.it.data === 'object') ? __fsL101140.it.data : {}, { urged: true });
          }
          __fsL101140.done = true;
        }
if (!__fsL101140.done) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 404, { ok: false, error: 'unknown_order' }))};
if (!__fsL101140.db) __fsL101140.__up.kdsQueueMemEvent({ type: 'urge', client_order_id: __fsL101140.oid, device_id: __fsL101140.device.device_id, emp_no: __fsL101140.device.emp_no || '' });
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true }))};
}
async function __fsc101219(__fsL101140){
__fsL101140.device=(await __fsL101140.__up.kdsAuthDevice(__fsL101140.req, __fsL101140.pathname + __fsL101140.url.search));
if (!__fsL101140.device || __fsL101140.device.station === 'waiter')
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 401, { ok: false, error: 'unauthorized' }))};
if (__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/kds/logout') {
        const db = __fsL101140.__up.kdsDb();
        if (db && db.kdsRevokeDeviceToken) db.kdsRevokeDeviceToken(__fsL101140.device.device_id);
        const _m = __fsL101140.__up.ctx.kdsMem.devices.get(__fsL101140.device.device_id);
        if (_m) { _m.token = ''; _m.token_hash = ''; }
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true }))};
      }
}
async function __fsc101220(__fsL101140){
if (__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/kds/orders') {
        const db = __fsL101140.__up.kdsDb();
        let orders = null;
        if (db) {
          const r = db.kdsGetOrders(); // 从同库 kds_local_orders/items 读
          if (r && r.ok) orders = r.orders;
          else __fsL101140.__up.kdsLog('读KDS订单表失败: ' + String((r && r.error) || 'unknown'));
        }
        if (!orders) orders = __fsL101140.__up.ctx.kdsMem.orders;
        orders = __fsL101140.__up.kdsFilterOrdersByStation(orders, __fsL101140.__up.kdsStationScope(__fsL101140.device)); // T412
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, orders, pos_id: __fsL101140.__up.ctx.kdsPosId, store_name: __fsL101140.__up.ctx.kdsStoreName, ts: Date.now() }))};
      }
}
async function __fsc101221(__fsL101140){
if(__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/kds/history'){var __fso101204=await __fsc101202(__fsL101140);if(!__fso101204)__fso101204=await __fsc101203(__fsL101140);if(__fso101204&&(__fso101204.__r||__fso101204.__b||__fso101204.__c))return __fso101204;}
}
async function __fsc101222(__fsL101140){
if(__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/kds/item-status'){var __fso101213=await __fsc101210(__fsL101140);if(!__fso101213)__fso101213=await __fsc101211(__fsL101140);if(!__fso101213)__fso101213=await __fsc101212(__fsL101140);if(__fso101213&&(__fso101213.__r||__fso101213.__b||__fso101213.__c))return __fso101213;}
}
async function __fsc101223(__fsL101140){
if(__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/kds/urge'){var __fso101218=await __fsc101214(__fsL101140);if(!__fso101218)__fso101218=await __fsc101215(__fsL101140);if(!__fso101218)__fso101218=await __fsc101216(__fsL101140);if(!__fso101218)__fso101218=await __fsc101217(__fsL101140);if(__fso101218&&(__fso101218.__r||__fso101218.__b||__fso101218.__c))return __fso101218;}
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 405, { ok: false, error: 'method_not_allowed' }))};
}
async function __fsc101225(__fsL101140){
__fsL101140.res._dscjReq = __fsL101140.req;
__fsL101140.url=(new URL(__fsL101140.req.url || '/', 'http://127.0.0.1'));
__fsL101140.pathname=(__fsL101140.url.pathname.replace(/\/+$/, '') || '/');
if (__fsL101140.pathname !== '/pay/notify' && !__fsL101140.__up.lanGuardOk(__fsL101140.req))
      return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'forbidden_origin' }))};
if (__fsL101140.req.method === 'OPTIONS') return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true }))};
__fsL101140.__up.kdsEnsureIdentity();
if(__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/pay/notify'){var __fso101145=await __fsc101144(__fsL101140);if(__fso101145&&(__fso101145.__r||__fso101145.__b||__fso101145.__c))return __fso101145;}
}
async function __fsc101241(__fsL101240){
__fsL101240.__fso101198=(await __fsc101188(__fsL101240.__fsL101140));
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101189(__fsL101240.__fsL101140);
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101190(__fsL101240.__fsL101140);
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101191(__fsL101240.__fsL101140);
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101192(__fsL101240.__fsL101140);
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101193(__fsL101240.__fsL101140);
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101194(__fsL101240.__fsL101140);
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101195(__fsL101240.__fsL101140);
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101196(__fsL101240.__fsL101140);
if(!__fsL101240.__fso101198)__fsL101240.__fso101198=await __fsc101197(__fsL101240.__fsL101140);
}
async function __fsc101242(__fsL101240){
if(__fsL101240.__fso101198&&(__fsL101240.__fso101198.__r||__fsL101240.__fso101198.__b||__fsL101240.__fso101198.__c))return {__r:1,v:(__fsL101240.__fso101198)};
}
async function __fsc101244(__fsL101240){
if(__fsL101240.__fsL101140.pathname === '/waiter' || __fsL101240.__fsL101140.pathname.startsWith('/waiter/')){var __fso101243=await __fsc101241(__fsL101240);if(!__fso101243)__fso101243=await __fsc101242(__fsL101240);if(__fso101243&&(__fso101243.__r||__fso101243.__b||__fso101243.__c))return __fso101243;}
}
async function __fsc101226(__fsL101140){var __fsL101240={__this:this,__args:arguments};__fsL101240.__fsL101140=__fsL101140;var __hs=[__fsc101244];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101240);if(__o&&__o.__r)return __o.v}}
async function __fsc101227(__fsL101140){
if (__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/kds/ping') {
      return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, app: 'dianshichengjin-pos', pos_id: __fsL101140.__up.ctx.kdsPosId, store_name: __fsL101140.__up.ctx.kdsStoreName }))};
    }
if (__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/kds/pair') {
      // 兼容口: 无收银确认步骤, 不建 pending、不产生 pair-request 事件。
      // 已员工登录的设备回现有 token; 未登录一律引导走 /kds/login。
      const body = await __fsL101140.__up.kdsReadBody(__fsL101140.req);
      const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
      if (!deviceId) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing device_id' }))};
      const known = __fsL101140.__up.kdsDeviceStatus(deviceId);
      if (known && known.status === 'approved') {
        // 安全: pair不凭device_id发token, 必须员工PIN登录(/kds/login)签发
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, status: 'login_required', pos_id: __fsL101140.__up.ctx.kdsPosId, store_name: __fsL101140.__up.ctx.kdsStoreName }))};
      }
      return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, status: 'login_required', pos_id: __fsL101140.__up.ctx.kdsPosId, store_name: __fsL101140.__up.ctx.kdsStoreName }))};
    }
}
async function __fsc101228(__fsL101140){
if (__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/kds/login-challenge') {
      const body = await __fsL101140.__up.kdsReadBody(__fsL101140.req);
      const empNo = String((body && body.emp_no) || '').trim().slice(0, 64);
      const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
      if (!empNo || !deviceId) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing emp_no/device_id' }))};
      return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, __fsL101140.__up.kdsIssueChallenge('kds', empNo, deviceId)))};
    }
}
async function __fsc101229(__fsL101140){
if(__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/kds/login'){var __fso101201=await __fsc101199(__fsL101140);if(!__fso101201)__fso101201=await __fsc101200(__fsL101140);if(__fso101201&&(__fso101201.__r||__fso101201.__b||__fso101201.__c))return __fso101201;}
if (__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/kds/pair-status') {
      const deviceId = String(__fsL101140.url.searchParams.get('device_id') || '').trim().slice(0, 128);
      if (!deviceId) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing device_id' }))};
      const known = __fsL101140.__up.kdsDeviceStatus(deviceId);
      if (!known) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, status: 'unknown', pos_id: __fsL101140.__up.ctx.kdsPosId, store_name: __fsL101140.__up.ctx.kdsStoreName }))};
      const out = { ok: true, status: known.status, pos_id: __fsL101140.__up.ctx.kdsPosId, store_name: __fsL101140.__up.ctx.kdsStoreName };
      // 安全: pair-status永不返回token
      return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, out))};
    }
}
async function __fsc101230(__fsL101140){
if(__fsL101140.pathname === '/kds/orders' || __fsL101140.pathname === '/kds/history' || __fsL101140.pathname === '/kds/item-status' || __fsL101140.pathname === '/kds/urge' || __fsL101140.pathname === '/kds/logout'){var __fso101224=await __fsc101219(__fsL101140);if(!__fso101224)__fso101224=await __fsc101220(__fsL101140);if(!__fso101224)__fso101224=await __fsc101221(__fsL101140);if(!__fso101224)__fso101224=await __fsc101222(__fsL101140);if(!__fso101224)__fso101224=await __fsc101223(__fsL101140);if(__fso101224&&(__fso101224.__r||__fso101224.__b||__fso101224.__c))return __fso101224;}
}
async function __fsc101231(__fsL101140){
if (__fsL101140.pathname === '/mm' || __fsL101140.pathname.startsWith('/mm/'))
      return {__r:1,v:(__fsL101140.__up.mmHttpHandler(__fsL101140.req, __fsL101140.res, __fsL101140.pathname))};
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 404, { ok: false, error: 'not_found' }))};
}
async function __fsc101234(__fsL101140){
__fsL101140.msg=(String((__fsL101140.e && __fsL101140.e.message) || __fsL101140.e));
if (__fsL101140.msg === 'bad_json' || __fsL101140.msg === 'body_too_large') return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: __fsL101140.msg }))};
__fsL101140.__up.kdsLog('HTTP处理失败: ' + __fsL101140.msg);
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 500, { ok: false, error: 'internal' }))};
}
async function __fsc101246(__fsL101245){
__fsL101245.__fso101232=(await __fsc101225(__fsL101245.__fsL101140));
if(!__fsL101245.__fso101232)__fsL101245.__fso101232=await __fsc101226(__fsL101245.__fsL101140);
if(!__fsL101245.__fso101232)__fsL101245.__fso101232=await __fsc101227(__fsL101245.__fsL101140);
if(!__fsL101245.__fso101232)__fsL101245.__fso101232=await __fsc101228(__fsL101245.__fsL101140);
if(!__fsL101245.__fso101232)__fsL101245.__fso101232=await __fsc101229(__fsL101245.__fsL101140);
if(!__fsL101245.__fso101232)__fsL101245.__fso101232=await __fsc101230(__fsL101245.__fsL101140);
if(!__fsL101245.__fso101232)__fsL101245.__fso101232=await __fsc101231(__fsL101245.__fsL101140);
if(__fsL101245.__fso101232&&(__fsL101245.__fso101232.__r||__fsL101245.__fso101232.__b||__fsL101245.__fso101232.__c))return {__r:1,v:(__fsL101245.__fso101232)};
}
async function __fsc101249(__fsL101245){
__fsL101245.__fsL101140.e=__fsL101245.__fse101233;
__fsL101245.__fso101235=(await __fsc101234(__fsL101245.__fsL101140));
if(__fsL101245.__fso101235&&(__fsL101245.__fso101235.__r||__fsL101245.__fso101235.__b||__fsL101245.__fso101235.__c))return {__r:1,v:(__fsL101245.__fso101235)};
}
async function __fsc101251(__fsL101245){
try{var __fso101247=await __fsc101246(__fsL101245);if(__fso101247&&(__fso101247.__r||__fso101247.__b||__fso101247.__c))return __fso101247;}catch(__fse101248){__fsL101245.__fse101233=__fse101248;var __fso101250=await __fsc101249(__fsL101245);if(__fso101250&&(__fso101250.__r||__fso101250.__b||__fso101250.__c))return __fso101250;}
}
async function __fsc101236(__fsL101140){var __fsL101245={__this:this,__args:arguments};__fsL101245.__fsL101140=__fsL101140;var __hs=[__fsc101251];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101245);if(__o&&__o.__r)return __o.v}}
async function __fsd101141(Lup,__this,__args,req,res){var __fsL101140={__up:Lup,__this:__this,__args:__args};__fsL101140.req=req;__fsL101140.res=res;var __hs=[__fsc101236];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101140);if(__o&&__o.__r)return __o.v}}
function __fsc101237(__fsL101140){
__fsL101140.kdsHttpHandler=async function kdsHttpHandler(req,res){return __fsd101141(__fsL101140,this,arguments,req,res)};
__fsL101140.kdsStartHttp=function kdsStartHttp() {
  if (__fsL101140.ctx.kdsHttpServer || __fsL101140.ctx.kdsLanStopping) return;
  try {
    const server = __fsL101140.ctx.http.createServer((req, res) => { __fsL101140.kdsHttpHandler(req, res); });
    __fsL101140.ctx.kdsHttpServer = server;
    server.on('error', (err) => {
      __fsL101140.kdsLog('HTTP ' + __fsL101140.ctx.KDS_HTTP_PORT + ' 启动失败(端口占用?): ' + String((err && err.message) || err));
      if (__fsL101140.ctx.kdsHttpServer === server) __fsL101140.ctx.kdsHttpServer = null;
      if (!__fsL101140.ctx.kdsLanStopping && !__fsL101140.ctx.kdsHttpRetryTimer) {
        __fsL101140.ctx.kdsHttpRetryTimer = setTimeout(() => { __fsL101140.ctx.kdsHttpRetryTimer = null; kdsStartHttp(); }, 15000);
        if (__fsL101140.ctx.kdsHttpRetryTimer.unref) __fsL101140.ctx.kdsHttpRetryTimer.unref();
      }
    });
    server.listen(__fsL101140.ctx.KDS_HTTP_PORT, '0.0.0.0', () => {
      try { console.log('[kds-lan] HTTP listening ' + __fsL101140.ctx.KDS_HTTP_PORT + ' pos_id=' + __fsL101140.ctx.kdsPosId); } catch (e) {}
    });
  } catch (e) {
    __fsL101140.ctx.kdsHttpServer = null;
    __fsL101140.kdsLog('HTTP启动失败: ' + String((e && e.message) || e));
  }
};
}
function __fsc101238(__fsL101140){
__fsL101140.kdsStartLan=function kdsStartLan() {
  if (__fsL101140.ctx.kdsLanStarted || !__fsL101140.ctx.gotSingleLock) return;
  __fsL101140.ctx.kdsLanStarted = true;
  __fsL101140.ctx.kdsLanStopping = false;
  try { __fsL101140.kdsEnsureIdentity(); } catch (e) {}
  __fsL101140.kdsStartHttp();
  __fsL101140.kdsStartUdp();
};
}
function __fsc101239(__fsL101140){
({app:__fsL101140.app}=(__fsL101140.ctx));
__fsL101140.kdsAuthDevice=((...a) => __fsL101140.ctx.kdsAuthDevice(...a));
__fsL101140.kdsDb=((...a) => __fsL101140.ctx.kdsDb(...a));
__fsL101140.kdsDeviceStatus=((...a) => __fsL101140.ctx.kdsDeviceStatus(...a));
__fsL101140.kdsEnsureIdentity=((...a) => __fsL101140.ctx.kdsEnsureIdentity(...a));
__fsL101140.kdsFilterOrdersByStation=((...a) => __fsL101140.ctx.kdsFilterOrdersByStation(...a));
__fsL101140.kdsFindMemOrder=((...a) => __fsL101140.ctx.kdsFindMemOrder(...a));
__fsL101140.kdsHttpSend=((...a) => __fsL101140.ctx.kdsHttpSend(...a));
__fsL101140.kdsIssueChallenge=((...a) => __fsL101140.ctx.kdsIssueChallenge(...a));
__fsL101140.kdsLog=((...a) => __fsL101140.ctx.kdsLog(...a));
__fsL101140.kdsLoginTokenFields=((...a) => __fsL101140.ctx.kdsLoginTokenFields(...a));
__fsL101140.kdsLoginVerify=((...a) => __fsL101140.ctx.kdsLoginVerify(...a));
__fsL101140.kdsQueueMemEvent=((...a) => __fsL101140.ctx.kdsQueueMemEvent(...a));
__fsL101140.kdsReadBody=((...a) => __fsL101140.ctx.kdsReadBody(...a));
__fsL101140.kdsStartUdp=((...a) => __fsL101140.ctx.kdsStartUdp(...a));
__fsL101140.kdsStationOf=((...a) => __fsL101140.ctx.kdsStationOf(...a));
__fsL101140.kdsStationScope=((...a) => __fsL101140.ctx.kdsStationScope(...a));
__fsL101140.kdsTokenHash=((...a) => __fsL101140.ctx.kdsTokenHash(...a));
__fsL101140.lanGuardOk=((...a) => __fsL101140.ctx.lanGuardOk(...a));
__fsL101140.mmHttpHandler=((...a) => __fsL101140.ctx.mmHttpHandler(...a));
__fsL101140.payAmountFen=((...a) => __fsL101140.ctx.payAmountFen(...a));
__fsL101140.payCfg=((...a) => __fsL101140.ctx.payCfg(...a));
__fsL101140.payChannelCall=((...a) => __fsL101140.ctx.payChannelCall(...a));
__fsL101140.waiterPermsFor=((...a) => __fsL101140.ctx.waiterPermsFor(...a));
__fsL101140.waiterSanitizeItems=((...a) => __fsL101140.ctx.waiterSanitizeItems(...a));
__fsL101140.waiterScopeOk=((...a) => __fsL101140.ctx.waiterScopeOk(...a));
__fsL101140.waiterSnap=((...a) => __fsL101140.ctx.waiterSnap(...a));
__fsL101140.app.on('before-quit', () => {
  __fsL101140.ctx.kdsLanStopping = true;
  try { if (__fsL101140.ctx.kdsUdpTimer) clearInterval(__fsL101140.ctx.kdsUdpTimer); } catch (e) {}
  try { if (__fsL101140.ctx.kdsHttpRetryTimer) clearTimeout(__fsL101140.ctx.kdsHttpRetryTimer); } catch (e) {}
  try { if (__fsL101140.ctx.kdsUdpRetryTimer) clearTimeout(__fsL101140.ctx.kdsUdpRetryTimer); } catch (e) {}
  try { if (__fsL101140.ctx.kdsUdpSocket) __fsL101140.ctx.kdsUdpSocket.close(); } catch (e) {}
  try { if (__fsL101140.ctx.kdsHttpServer) __fsL101140.ctx.kdsHttpServer.close(); } catch (e) {}
  __fsL101140.ctx.kdsUdpSocket = null; __fsL101140.ctx.kdsHttpServer = null;
});
Object.assign(__fsL101140.ctx, { kdsHttpHandler:__fsL101140.kdsHttpHandler, kdsStartHttp:__fsL101140.kdsStartHttp, kdsStartLan:__fsL101140.kdsStartLan });
__fsL101140.kdsHttpHandler = function (...a) { return __fsL101140.ctx.kdsHttpHandler(...a); };
__fsL101140.kdsStartHttp = function (...a) { return __fsL101140.ctx.kdsStartHttp(...a); };
__fsL101140.kdsStartLan = function (...a) { return __fsL101140.ctx.kdsStartLan(...a); };
}
module.exports = function register(ctx){var __fsL101140={__this:this,__args:arguments};__fsL101140.ctx=ctx;var __hs=[__fsc101237,__fsc101238,__fsc101239];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101140);if(__o&&__o.__r)return __o.v}};
