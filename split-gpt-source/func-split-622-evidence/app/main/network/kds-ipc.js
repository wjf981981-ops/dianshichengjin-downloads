'use strict';
/* split-deep: 原 main.js 第4549-4767行逐字切分 (KDS 局域网 IPC)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
async function __fsc101617(__fsL101614){
__fsL101614.row.login_salt = String(__fsL101614.e.kds_login_salt);
__fsL101614.row.login_key = String(__fsL101614.e.kds_login_key);
__fsL101614.row.salt = __fsL101614.row.login_salt;
__fsL101614.row.pin_hash = __fsL101614.__up.ctx.kdsCrypto.createHash('sha256').update(__fsL101614.row.login_key).digest('hex');
__fsL101614.__up.ctx.kdsPinCache.set(__fsL101614.empNo, { fp: __fsL101614.__up.kdsPinFingerprint(__fsL101614.empNo, __fsL101614.row.login_key),
            salt: __fsL101614.row.salt, pin_hash: __fsL101614.row.pin_hash,
            login_salt: __fsL101614.row.login_salt, login_key: __fsL101614.row.login_key });
}
async function __fsc101619(__fsL101614){
__fsL101614.__up.kdsLog('员工 ' + __fsL101614.empNo + ' PIN 不足4位已拒绝设置');
__fsL101614.__up.ctx.kdsPinCache.delete(__fsL101614.empNo);
}
async function __fsc101621(__fsL101614){
__fsL101614.fp=(__fsL101614.__up.kdsPinFingerprint(__fsL101614.empNo, __fsL101614.e.kds_pin));
__fsL101614.cached=(__fsL101614.__up.ctx.kdsPinCache.get(__fsL101614.empNo));
if (__fsL101614.cached && __fsL101614.cached.fp === __fsL101614.fp && __fsL101614.cached.login_key) { // PIN没变: 复用旧盐/哈希, 不重哈希
            __fsL101614.row.salt = __fsL101614.cached.salt; __fsL101614.row.pin_hash = __fsL101614.cached.pin_hash;
            __fsL101614.row.login_salt = __fsL101614.cached.login_salt; __fsL101614.row.login_key = __fsL101614.cached.login_key;
          } else {
            __fsL101614.row.salt = __fsL101614.cached && __fsL101614.cached.fp === __fsL101614.fp ? __fsL101614.cached.salt : __fsL101614.__up.ctx.kdsCrypto.randomBytes(16).toString('hex');
            __fsL101614.row.login_salt = __fsL101614.__up.ctx.kdsCrypto.randomBytes(16).toString('hex');
            __fsL101614.pinJobs.push(Promise.all([
              __fsL101614.cached && __fsL101614.cached.fp === __fsL101614.fp ? Promise.resolve(__fsL101614.cached.pin_hash)
                : __fsL101614.__up.kdsHashPinAsync(String(__fsL101614.e.kds_pin), __fsL101614.row.salt),
              __fsL101614.__up.kdsPbkdf2Async(String(__fsL101614.e.kds_pin), __fsL101614.row.login_salt)
            ]).then(([h, lk]) => {
              __fsL101614.row.pin_hash = h; __fsL101614.row.login_key = lk;
              __fsL101614.__up.ctx.kdsPinCache.set(__fsL101614.empNo, { fp:__fsL101614.fp, salt: __fsL101614.row.salt, pin_hash: h,
                login_salt: __fsL101614.row.login_salt, login_key: lk });
            }));
          }
}
async function __fsc101623(__fsL101614){
if (__fsL101614.e.kds_pin_set) {
          /* 已设 PIN 但本机渲染层无验证器(重启/副机): 保留库里现有验证器, 不误清 */
          const ex = __fsL101614.__up.kdsGetEmployee(__fsL101614.empNo);
          if (ex && ex.login_key) { __fsL101614.row.salt = ex.salt || ''; __fsL101614.row.pin_hash = ex.pin_hash || '';
            __fsL101614.row.login_salt = ex.login_salt || ''; __fsL101614.row.login_key = ex.login_key || ''; }
          else __fsL101614.__up.kdsLog('员工 ' + __fsL101614.empNo + ' 已设PIN但本机无验证器, 需在人员设置重设PIN');
        } else __fsL101614.__up.ctx.kdsPinCache.delete(__fsL101614.empNo);
}
async function __fsc101625(__fsL101614){
if(__fsL101614.e.kds_pin != null && String(__fsL101614.e.kds_pin) !== ''){var __fso101622=await __fsc101621(__fsL101614);if(__fso101622&&(__fso101622.__r||__fso101622.__b||__fso101622.__c))return __fso101622;}else{var __fso101624=await __fsc101623(__fsL101614);if(__fso101624&&(__fso101624.__r||__fso101624.__b||__fso101624.__c))return __fso101624;}
}
async function __fsc101627(__fsL101614){
if(__fsL101614.e.kds_pin != null && String(__fsL101614.e.kds_pin) !== '' && String(__fsL101614.e.kds_pin).length < 4){var __fso101620=await __fsc101619(__fsL101614);if(__fso101620&&(__fso101620.__r||__fso101620.__b||__fso101620.__c))return __fso101620;}else{var __fso101626=await __fsc101625(__fsL101614);if(__fso101626&&(__fso101626.__r||__fso101626.__b||__fso101626.__c))return __fso101626;}
}
async function __fsc101629(__fsL101614){
if (!__fsL101614.e || typeof __fsL101614.e !== 'object') return {__c:1};
__fsL101614.empNo=(String(__fsL101614.e.emp_no != null ? __fsL101614.e.emp_no : '').trim().slice(0, 64));
if (!__fsL101614.empNo) return {__c:1};
__fsL101614.row=({ emp_no: __fsL101614.empNo, name: String(__fsL101614.e.name || '').slice(0, 64),
          title: String(__fsL101614.e.title || '').slice(0, 64), dept: String(__fsL101614.e.dept || '').slice(0, 64),
          pin_hash: '', salt: '', login_salt: '', login_key: '', disabled: __fsL101614.e.disabled ? 1 : 0 });
}
async function __fsc101630(__fsL101614){
if(/^[0-9a-f]{32}$/.test(String(__fsL101614.e.kds_login_salt || ''))
            && /^[0-9a-f]{64}$/.test(String(__fsL101614.e.kds_login_key || ''))){var __fso101618=await __fsc101617(__fsL101614);if(__fso101618&&(__fso101618.__r||__fso101618.__b||__fso101618.__c))return __fso101618;}else{var __fso101628=await __fsc101627(__fsL101614);if(__fso101628&&(__fso101628.__r||__fso101628.__b||__fso101628.__c))return __fso101628;}
__fsL101614.roster.push(__fsL101614.row);
}
async function __fsc101632(__fsL101614){
__fsL101614.empResult = { ok: true, refused_empty: true, employees: __fsL101614.__up.ctx.kdsMem.employees.size, removed: 0 };
__fsL101614.__up.kdsLog('空员工名册推送已拒绝, 保留现有名册');
}
async function __fsc101634(__fsL101614){
if (__fsL101614.db) {
          __fsL101614.empResult = __fsL101614.db.kdsUpsertEmployees(__fsL101614.roster);
          if (!__fsL101614.empResult || !__fsL101614.empResult.ok) __fsL101614.__up.kdsLog('员工名册落库失败: ' + String((__fsL101614.empResult && __fsL101614.empResult.error) || 'unknown'));
        }
__fsL101614.seen=(new Set(__fsL101614.roster.map(x => x.emp_no)));
__fsL101614._kickMem=(new Set());
}
async function __fsc101635(__fsL101614){
for (__fsL101614.row of __fsL101614.roster) {
          const _old = __fsL101614.__up.ctx.kdsMem.employees.get(__fsL101614.row.emp_no);
          if (__fsL101614.row.disabled) __fsL101614._kickMem.add(__fsL101614.row.emp_no);
          if (_old && (_old.login_key || _old.pin_hash)
              && (String(_old.login_key || '') !== String(__fsL101614.row.login_key || '')
               || String(_old.pin_hash || '') !== String(__fsL101614.row.pin_hash || ''))) __fsL101614._kickMem.add(__fsL101614.row.emp_no);
          __fsL101614.__up.ctx.kdsMem.employees.set(__fsL101614.row.emp_no, Object.assign({}, __fsL101614.row)); // 内存镜像以本次推送为准, PIN清空不回填旧哈希
        }
}
async function __fsc101636(__fsL101614){
for (__fsL101614.empNo of Array.from(__fsL101614.__up.ctx.kdsMem.employees.keys())) {
          if (!__fsL101614.seen.has(__fsL101614.empNo)) __fsL101614.__up.ctx.kdsMem.employees.delete(__fsL101614.empNo);
        }
__fsL101614._noPin=(new Set(__fsL101614.roster.filter(x => !x.pin_hash && !x.login_key).map(x => x.emp_no)));
for (__fsL101614.d of __fsL101614.__up.ctx.kdsMem.devices.values()) {
          if (__fsL101614.d.emp_no && !__fsL101614.seen.has(__fsL101614.d.emp_no)) { __fsL101614.d.status = 'rejected'; __fsL101614.d.token = ''; __fsL101614.d.token_hash = ''; }
          else if (__fsL101614.d.emp_no && (__fsL101614._noPin.has(__fsL101614.d.emp_no) || __fsL101614._kickMem.has(__fsL101614.d.emp_no))) { __fsL101614.d.token = ''; __fsL101614.d.token_hash = ''; }
        }
if (__fsL101614.empResult && __fsL101614.empResult.revoked_tokens)
          __fsL101614.__up.kdsLog('清PIN吊销已登录设备token ' + __fsL101614.empResult.revoked_tokens + ' 台');
}
async function __fsc101638(__fsL101614){
__fsL101614.roster=([]);
__fsL101614.pinJobs=([]);
for(__fsL101614.e of __fsL101614.state.employees){var __fso101631=await __fsc101629(__fsL101614);if(!__fso101631)__fso101631=await __fsc101630(__fsL101614);if(__fso101631){if(__fso101631.__b)break;if(__fso101631.__c)continue;if(__fso101631.__r)return __fso101631}}
if (__fsL101614.pinJobs.length) await Promise.all(__fsL101614.pinJobs);
__fsL101614.seenPin=(new Set(__fsL101614.roster.map(x => x.emp_no)));
for (__fsL101614.empNo of Array.from(__fsL101614.__up.ctx.kdsPinCache.keys())) if (!__fsL101614.seenPin.has(__fsL101614.empNo)) __fsL101614.__up.ctx.kdsPinCache.delete(__fsL101614.empNo);
}
async function __fsc101639(__fsL101614){
if(!__fsL101614.roster.length){var __fso101633=await __fsc101632(__fsL101614);if(__fso101633&&(__fso101633.__r||__fso101633.__b||__fso101633.__c))return __fso101633;}else{var __fso101637=await __fsc101634(__fsL101614);if(!__fso101637)__fso101637=await __fsc101635(__fsL101614);if(!__fso101637)__fso101637=await __fsc101636(__fsL101614);if(__fso101637&&(__fso101637.__r||__fso101637.__b||__fso101637.__c))return __fso101637;}
}
async function __fsc101641(__fsL101614){
if (!__fsL101614.state || typeof __fsL101614.state !== 'object')
      return {__r:1,v:({ ok: false, error: 'bad_params' })};
__fsL101614._orders=(Array.isArray(__fsL101614.state) ? __fsL101614.state : __fsL101614.state.orders);
if (Array.isArray(__fsL101614._orders) && __fsL101614._orders.length > 2000)
      return {__r:1,v:({ ok: false, error: 'state_too_large' })};
if (Array.isArray(__fsL101614.state.employees) && __fsL101614.state.employees.length > 2000)
      return {__r:1,v:({ ok: false, error: 'state_too_large' })};
__fsL101614._bytes=(0);
try { __fsL101614._bytes = JSON.stringify(__fsL101614.state).length; } catch (e) { return {__r:1,v:({ ok: false, error: 'bad_params' })}; }
if (__fsL101614._bytes > 8 * 1024 * 1024) return {__r:1,v:({ ok: false, error: 'state_too_large' })};
__fsL101614._stack=([__fsL101614.state]);
__fsL101614._nodes=(0);
}
async function __fsc101642(__fsL101614){
while (__fsL101614._stack.length) {
      const n = __fsL101614._stack.pop();
      if (++__fsL101614._nodes > 200000) return {__r:1,v:({ ok: false, error: 'state_too_large' })};
      if (typeof n === 'string') { if (n.length > 100000) return {__r:1,v:({ ok: false, error: 'state_too_large' })}; continue; }
      if (n && typeof n === 'object')
        for (__fsL101614.k of Object.keys(n)) __fsL101614._stack.push(n[__fsL101614.k]);
    }
__fsL101614.id=(__fsL101614.__up.kdsEnsureIdentity(__fsL101614.state));
__fsL101614.memCounts=(__fsL101614.__up.kdsMemSetOrders(__fsL101614.state));
__fsL101614.db=(__fsL101614.__up.kdsDb());
__fsL101614.empResult=(null);
__fsL101614.hasEmployees=(!!(__fsL101614.state && !Array.isArray(__fsL101614.state) && Array.isArray(__fsL101614.state.employees)));
}
async function __fsc101643(__fsL101614){
if(__fsL101614.hasEmployees){var __fso101640=await __fsc101638(__fsL101614);if(!__fso101640)__fso101640=await __fsc101639(__fsL101614);if(__fso101640&&(__fso101640.__r||__fso101640.__b||__fso101640.__c))return __fso101640;}
__fsL101614.r=(null);
}
async function __fsc101644(__fsL101614){
if (__fsL101614.db) {
      const cleanState = __fsL101614.state && !Array.isArray(__fsL101614.state)
        ? Object.assign({}, __fsL101614.state, { employees: undefined }) : __fsL101614.state;
      __fsL101614.r = __fsL101614.db.kdsSetState(cleanState || {}); // upsert进同库表, 消失单标checked_out不删行
      if (!__fsL101614.r || !__fsL101614.r.ok) __fsL101614.__up.kdsLog('setState落库失败: ' + String((__fsL101614.r && __fsL101614.r.error) || 'unknown'));
    }
}
async function __fsc101645(__fsL101614){
return {__r:1,v:({ ok: (!__fsL101614.db || !!(__fsL101614.r && __fsL101614.r.ok)) && (!__fsL101614.hasEmployees || !__fsL101614.db || !!(__fsL101614.empResult && __fsL101614.empResult.ok)),
      pos_id: __fsL101614.id.pos_id, store_name: __fsL101614.id.store_name,
      http_port: __fsL101614.__up.ctx.KDS_HTTP_PORT, udp_port: __fsL101614.__up.ctx.KDS_UDP_PORT,
      orders: __fsL101614.r && __fsL101614.r.orders != null ? __fsL101614.r.orders : __fsL101614.__up.ctx.kdsMem.orders.length,
      items: __fsL101614.r && __fsL101614.r.items != null ? __fsL101614.r.items : __fsL101614.memCounts.items,
      checkedOut: __fsL101614.r && __fsL101614.r.checkedOut != null ? __fsL101614.r.checkedOut : __fsL101614.memCounts.checkedOut,
      employees: __fsL101614.empResult && __fsL101614.empResult.employees != null ? __fsL101614.empResult.employees
        : (__fsL101614.hasEmployees ? __fsL101614.__up.ctx.kdsMem.employees.size : undefined),
      db: !!__fsL101614.db, error: __fsL101614.r && !__fsL101614.r.ok ? __fsL101614.r.error
        : (__fsL101614.empResult && !__fsL101614.empResult.ok ? __fsL101614.empResult.error : undefined) })};
}
async function __fsc101648(__fsL101614){
return {__r:1,v:({ ok: false, error: String((__fsL101614.e && __fsL101614.e.message) || __fsL101614.e) })};
}
async function __fsc101650(__fsL101614){
try{var __fso101646=await __fsc101641(__fsL101614);if(!__fso101646)__fso101646=await __fsc101642(__fsL101614);if(!__fso101646)__fso101646=await __fsc101643(__fsL101614);if(!__fso101646)__fso101646=await __fsc101644(__fsL101614);if(!__fso101646)__fso101646=await __fsc101645(__fsL101614);if(__fso101646&&(__fso101646.__r||__fso101646.__b||__fso101646.__c))return __fso101646;}catch(__fse101647){__fsL101614.e=__fse101647;var __fso101649=await __fsc101648(__fsL101614);if(__fso101649&&(__fso101649.__r||__fso101649.__b||__fso101649.__c))return __fso101649;}
}
async function __fsd101616(Lup,__this,__args,event,state){var __fsL101614={__up:Lup,__this:__this,__args:__args};__fsL101614.event=event;__fsL101614.state=state;var __hs=[__fsc101650];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101614);if(__o&&__o.__r)return __o.v}}
function __fsp101615(__fsL101614){return (async (event,state)=>__fsd101616(__fsL101614,__fsL101614.__this,__fsL101614.__args,event,state))}
async function __fsc101653(__fsL101614){
__fsL101614.r=(__fsL101614.db.kdsClaimEvents(200, 30000));
if (__fsL101614.r && __fsL101614.r.ok) { __fsL101614.events = __fsL101614.r.events || []; __fsL101614.claimId = __fsL101614.r.claim_id || ''; __fsL101614.leaseMs = __fsL101614.r.lease_ms || 0; }
      else __fsL101614.__up.kdsLog('claimEvents读库失败: ' + String((__fsL101614.r && __fsL101614.r.error) || 'unknown'));
}
async function __fsc101655(__fsL101614){
if (__fsL101614.db) {
      const r = __fsL101614.db.kdsPollEvents(200);
      if (r && r.ok) __fsL101614.events = r.events || [];
      else __fsL101614.__up.kdsLog('pollEvents读库失败: ' + String((r && r.error) || 'unknown'));
    }
}
async function __fsc101657(__fsL101614){
__fsL101614.events=([]);__fsL101614.claimId=('');__fsL101614.leaseMs=(0);
__fsL101614.db=(__fsL101614.__up.kdsDb());
if(__fsL101614.db && typeof __fsL101614.db.kdsClaimEvents === 'function'){var __fso101654=await __fsc101653(__fsL101614);if(__fso101654&&(__fso101654.__r||__fso101654.__b||__fso101654.__c))return __fso101654;}else{var __fso101656=await __fsc101655(__fsL101614);if(__fso101656&&(__fso101656.__r||__fso101656.__b||__fso101656.__c))return __fso101656;}
if (__fsL101614.__up.ctx.kdsMem.events.length) __fsL101614.events = __fsL101614.events.concat(__fsL101614.__up.ctx.kdsMem.events.splice(0, __fsL101614.__up.ctx.kdsMem.events.length));
return {__r:1,v:({ ok: true, events:__fsL101614.events, claim_id: __fsL101614.claimId, lease_ms: __fsL101614.leaseMs })};
}
async function __fsc101660(__fsL101614){
return {__r:1,v:({ ok: false, error: String((__fsL101614.e && __fsL101614.e.message) || __fsL101614.e), events: [] })};
}
async function __fsc101662(__fsL101614){
try{var __fso101658=await __fsc101657(__fsL101614);if(__fso101658&&(__fso101658.__r||__fso101658.__b||__fso101658.__c))return __fso101658;}catch(__fse101659){__fsL101614.e=__fse101659;var __fso101661=await __fsc101660(__fsL101614);if(__fso101661&&(__fso101661.__r||__fso101661.__b||__fso101661.__c))return __fso101661;}
}
async function __fsd101652(Lup,__this,__args){var __fsL101614={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101662];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101614);if(__o&&__o.__r)return __o.v}}
function __fsp101651(__fsL101614){return (async ()=>__fsd101652(__fsL101614,__fsL101614.__this,__fsL101614.__args))}
async function __fsc101665(__fsL101614){
__fsL101614.id=(__fsL101614.__up.kdsEnsureIdentity());
__fsL101614.byId=(new Map());
__fsL101614.db=(__fsL101614.__up.kdsDb());
if (__fsL101614.db) {
      const r = __fsL101614.db.kdsListDevices();
      if (r && r.ok) for (__fsL101614.d of r.devices || []) __fsL101614.byId.set(__fsL101614.d.device_id, __fsL101614.d);
      else __fsL101614.__up.kdsLog('读设备表失败: ' + String((r && r.error) || 'unknown'));
    }
for (__fsL101614.d of __fsL101614.__up.ctx.kdsMem.devices.values()) if (!__fsL101614.byId.has(__fsL101614.d.device_id)) __fsL101614.byId.set(__fsL101614.d.device_id, __fsL101614.d);
}
async function __fsc101666(__fsL101614){
__fsL101614.devices=(Array.from(__fsL101614.byId.values()).map(d => ({
      device_id: d.device_id, name: d.name || d.device_name || d.device_id,
      device_name: d.device_name || d.name || d.device_id, status: d.status,
      emp_no: d.emp_no || '', station: d.station || '',
      approved_at: d.approved_at || null, updated_at: d.updated_at || d.last_seen || null,
      first_seen: d.first_seen || null, last_seen: d.last_seen || null, remote: d.remote || ''
    })));
return {__r:1,v:({ ok: true, devices:__fsL101614.devices, pos_id: __fsL101614.id.pos_id, store_name: __fsL101614.id.store_name,
      http_port: __fsL101614.__up.ctx.KDS_HTTP_PORT, udp_port: __fsL101614.__up.ctx.KDS_UDP_PORT })};
}
async function __fsc101669(__fsL101614){
return {__r:1,v:({ ok: false, error: String((__fsL101614.e && __fsL101614.e.message) || __fsL101614.e), devices: [] })};
}
async function __fsc101671(__fsL101614){
try{var __fso101667=await __fsc101665(__fsL101614);if(!__fso101667)__fso101667=await __fsc101666(__fsL101614);if(__fso101667&&(__fso101667.__r||__fso101667.__b||__fso101667.__c))return __fso101667;}catch(__fse101668){__fsL101614.e=__fse101668;var __fso101670=await __fsc101669(__fsL101614);if(__fso101670&&(__fso101670.__r||__fso101670.__b||__fso101670.__c))return __fso101670;}
}
async function __fsd101664(Lup,__this,__args){var __fsL101614={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101671];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101614);if(__o&&__o.__r)return __o.v}}
function __fsp101663(__fsL101614){return (async ()=>__fsd101664(__fsL101614,__fsL101614.__this,__fsL101614.__args))}
function __fsc101672(__fsL101614){
({app:__fsL101614.app,ipcMain:__fsL101614.ipcMain}=(__fsL101614.ctx));
__fsL101614.kdsDb=((...a) => __fsL101614.ctx.kdsDb(...a));
__fsL101614.kdsEnsureIdentity=((...a) => __fsL101614.ctx.kdsEnsureIdentity(...a));
__fsL101614.kdsGetEmployee=((...a) => __fsL101614.ctx.kdsGetEmployee(...a));
__fsL101614.kdsHashPinAsync=((...a) => __fsL101614.ctx.kdsHashPinAsync(...a));
__fsL101614.kdsLog=((...a) => __fsL101614.ctx.kdsLog(...a));
__fsL101614.kdsMemSetOrders=((...a) => __fsL101614.ctx.kdsMemSetOrders(...a));
__fsL101614.kdsPbkdf2Async=((...a) => __fsL101614.ctx.kdsPbkdf2Async(...a));
__fsL101614.kdsPinFingerprint=((...a) => __fsL101614.ctx.kdsPinFingerprint(...a));
__fsL101614.kdsStartLan=((...a) => __fsL101614.ctx.kdsStartLan(...a));
void((__fsL101614.ipcMain).handle(('dscj-kds-lan-set-state'),__fsp101615(__fsL101614)));
void((__fsL101614.ipcMain).handle(('dscj-kds-lan-poll-events'),__fsp101651(__fsL101614)));
__fsL101614.ipcMain.handle('dscj-kds-lan-ack-events', async (event, ids, claimId) => {
  const list = (Array.isArray(ids) ? ids : []).slice(0, 1000)
    .map(x => parseInt(x, 10)).filter(x => x > 0);
  const db = __fsL101614.kdsDb();
  if (!db || typeof db.kdsAckEvents !== 'function')
    return { ok: false, error: 'db_unavailable', acked: 0 };
  return db.kdsAckEvents(list, String(claimId || '').slice(0, 64));
});
__fsL101614.ipcMain.handle('dscj-kds-lan-release-events', async (event, ids, claimId) => {
  const list = (Array.isArray(ids) ? ids : []).slice(0, 1000)
    .map(x => parseInt(x, 10)).filter(x => x > 0);
  const db = __fsL101614.kdsDb();
  if (!db || typeof db.kdsReleaseEvents !== 'function')
    return { ok: false, error: 'db_unavailable', released: 0 };
  return db.kdsReleaseEvents(list, String(claimId || '').slice(0, 64));
});
}
function __fsc101673(__fsL101614){
__fsL101614.ipcMain.handle('dscj-kds-lan-approve-device', async (event, deviceId) => {
  const id = String(deviceId || '').trim().slice(0, 128);
  if (!id) return { ok: false, error: 'missing device_id' };
  const db = __fsL101614.kdsDb();
  if (!db || !db.kdsApproveDevice) return { ok: false, error: 'db_unavailable', device_id: id };
  const r = db.kdsApproveDevice(id, '', '', '', '');
  if (r && r.ok) {
    const m = __fsL101614.ctx.kdsMem.devices.get(id);
    if (m) { m.status = 'approved'; m.updated_at = Date.now(); }
    return { ok: true, device_id: id, status: 'approved' };
  }
  return { ok: false, error: (r && r.error) || 'approve_failed', device_id: id };
});
}
function __fsc101674(__fsL101614){
__fsL101614.ipcMain.handle('dscj-kds-lan-reject-device', async (event, deviceId) => {
  const id = String(deviceId || '').trim().slice(0, 128);
  if (!id) return { ok: false, error: 'missing device_id' };
  const db = __fsL101614.kdsDb();
  if (!db || !db.kdsRejectDevice) return { ok: false, error: 'db_unavailable', device_id: id };
  const r = db.kdsRejectDevice(id, '');
  if (r && r.ok) {
    const m = __fsL101614.ctx.kdsMem.devices.get(id);
    if (m) { m.status = 'rejected'; m.token = ''; m.token_hash = ''; m.updated_at = Date.now(); }
    return { ok: true, device_id: id, status: 'rejected' };
  }
  return { ok: false, error: (r && r.error) || 'reject_failed', device_id: id };
});
void((__fsL101614.ipcMain).handle(('dscj-kds-lan-list-devices'),__fsp101663(__fsL101614)));
}
function __fsc101675(__fsL101614){
if (__fsL101614.ctx.gotSingleLock) __fsL101614.app.whenReady().then(() => { try { __fsL101614.kdsStartLan(); } catch (e) { __fsL101614.kdsLog('启动失败: ' + String((e && e.message) || e)); } });
}
module.exports = function register(ctx){var __fsL101614={__this:this,__args:arguments};__fsL101614.ctx=ctx;var __hs=[__fsc101672,__fsc101673,__fsc101674,__fsc101675];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101614);if(__o&&__o.__r)return __o.v}};
