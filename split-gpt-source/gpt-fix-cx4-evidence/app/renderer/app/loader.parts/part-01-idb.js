/* 启动加载器：IndexedDB预载后按序加载 js/ 主模块+补丁层（原 index.html 71655 行，runMain 改顺序加载） */
/* IndexedDB 存储层（安卓/网页版）：主数据存IDB突破localStorage~5MB上限；电脑版程序走SQLite不走这里。
   启动先预载IDB（与localStorage旧数据比rev取新，旧数据自动迁移），再执行主程序。 */
function __fsc101428(__fsL101424){
__fsL101424._clone=(__fsL101424.e&&(__fsL101424.e.name==="DataCloneError"||/clone/i.test(__fsL101424.e.message||"")));
}
function __fsc101429(__fsL101424){
if(__fsL101424._clone&&__fsL101424.__up.cur.v&&__fsL101424.__up.cur.v.state&&!__fsL101424.__up.cur.retried){__fsL101424.__up.cur.retried=true;
         try{__fsL101424.__up.cur.v={rev:__fsL101424.__up.cur.v.state._rev||__fsL101424.__up.cur.v.rev,writer:__fsL101424.__up.cur.v.state._writer||__fsL101424.__up.cur.v.writer,
           updatedAt:Date.now(),payload:JSON.stringify(__fsL101424.__up.cur.v.state)};
           __fsL101424.__up.__up.busyByKey.delete(__fsL101424.__up.k);
           __fsL101424.nx=(__fsL101424.__up.__up.pendingByKey.get(__fsL101424.__up.cur.k));
           if(__fsL101424.nx)__fsL101424.nx.merged=(__fsL101424.nx.merged||[]).concat(
             [{res:__fsL101424.__up.cur.res,rej:__fsL101424.__up.cur.rej,seq:__fsL101424.__up.cur.seq}],__fsL101424.__up.cur.merged||[]);
           else __fsL101424.__up.__up.pendingByKey.set(__fsL101424.__up.cur.k,__fsL101424.__up.cur);
           __fsL101424.__up.__up.pumpKey(__fsL101424.__up.k);__fsL101424.__up.__up.checkWaiters();return {__r:1,v:undefined};}catch(_e){}}
__fsL101424.__up.__up.busyByKey.delete(__fsL101424.__up.k);
__fsL101424.__up.__up.settleCur(__fsL101424.__up.cur,false,__fsL101424.e);
__fsL101424.__up.__up.pumpKey(__fsL101424.__up.k);
__fsL101424.__up.__up.checkWaiters()
}
function __fsd101427(Lup,__this,__args,e){var __fsL101424={__up:Lup,__this:__this,__args:__args};__fsL101424.e=e;var __hs=[__fsc101428,__fsc101429];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101424);if(__o&&__o.__r)return __o.v}}
function __fsp101426(__fsL101424){return (function (e){return __fsd101427(__fsL101424,this,arguments,e)})}
function __fsc101430(__fsL101424){
if(__fsL101424.__up.busyByKey.has(__fsL101424.k))return {__r:1,v:undefined};
__fsL101424.cur=(__fsL101424.__up.pendingByKey.get(__fsL101424.k));
if(!__fsL101424.cur){__fsL101424.__up.checkWaiters();return {__r:1,v:undefined};}
__fsL101424.__up.pendingByKey.delete(__fsL101424.k);
__fsL101424.__up.busyByKey.set(__fsL101424.k,__fsL101424.cur);
if(__fsL101424.cur.v&&__fsL101424.cur.v.state){__fsL101424.cur.v.rev=__fsL101424.cur.v.state._rev||__fsL101424.cur.v.rev;
     __fsL101424.cur.v.writer=__fsL101424.cur.v.state._writer||__fsL101424.cur.v.writer}
__fsL101424.pr=(__fsL101424.__up.dbInst?__fsL101424.__up.doPut(__fsL101424.__up.dbInst,__fsL101424.cur.k,__fsL101424.cur.v)
     :__fsL101424.__up.openDb().then(function(db){__fsL101424.__up.dbInst=db;return __fsL101424.__up.doPut(db,__fsL101424.cur.k,__fsL101424.cur.v)}));
void((__fsL101424.pr).then((function(){__fsL101424.__up.busyByKey.delete(__fsL101424.k);__fsL101424.__up.settleCur(__fsL101424.cur,true);__fsL101424.__up.pumpKey(__fsL101424.k);__fsL101424.__up.checkWaiters()}),__fsp101426(__fsL101424)));
}
function __fsd101425(Lup,__this,__args,k){var __fsL101424={__up:Lup,__this:__this,__args:__args};__fsL101424.k=k;var __hs=[__fsc101430];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101424);if(__o&&__o.__r)return __o.v}}
function __fsc101431(__fsL101424){
__fsL101424.openDb=function openDb(){if(__fsL101424.dbP)return __fsL101424.dbP;
   if(!window.indexedDB)return Promise.reject(new Error("no idb"));
   __fsL101424.dbP=new Promise(function(res,rej){
   var rq=indexedDB.open("dscj-store",1);
   rq.onupgradeneeded=function(){rq.result.createObjectStore("kv")};
   rq.onsuccess=function(){__fsL101424.dbInst=rq.result;res(rq.result)};
   rq.onerror=function(){__fsL101424.dbP=null;rej(rq.error)};
   rq.onblocked=function(){__fsL101424.dbP=null;rej(new Error("idb blocked"))}});return __fsL101424.dbP};
__fsL101424.idbGet=function idbGet(k){return __fsL101424.openDb().then(function(db){return new Promise(function(res,rej){
   var rq=db.transaction("kv","readonly").objectStore("kv").get(k);
   rq.onsuccess=function(){res(rq.result||null)};rq.onerror=function(){rej(rq.error)}})})};
__fsL101424.settleCur=function settleCur(cur,ok,e){
   if(!ok&&!e)e=new Error("idb put failed");
   /* 四轮: lastErr按key记最终结果, 成功只清自己key, 失败只记自己key,
      其它key成败不清除/不冒充; 克隆重试中间错不落账, 以最终结算为准 */
   if(ok)__fsL101424.lastErrByKey.delete(cur.k);else __fsL101424.lastErrByKey.set(cur.k,e);
   __fsL101424.outcomeBySeq.set(cur.seq,{k:cur.k,ok:ok});
   (cur.merged||[]).forEach(function(m){__fsL101424.outcomeBySeq.set(m.seq,{k:cur.k,ok:ok})});
   /* _idbSaveFailed 只代表主数据保存: 快照等其它key失败不置位, 成功也不清除 */
   if(cur.k===__fsL101424.KEY)window._idbSaveFailed=!ok;
   if(ok)cur.res(true);else cur.rej(e);
   (cur.merged||[]).forEach(function(m){if(ok)m.res(true);else m.rej(e)})};
__fsL101424.doPut=function doPut(db,k,v){return new Promise(function(res,rej){
   var tx=db.transaction("kv","readwrite");tx.objectStore("kv").put(v,k);
   tx.oncomplete=function(){res(true)};
   tx.onerror=function(){rej(tx.error)};
   tx.onabort=function(){rej(tx.error||new Error("idb abort"))}})};
}
function __fsc101432(__fsL101424){
__fsL101424.itemCovers=function itemCovers(item,target){
   if(item.seq<=target)return true;
   return (item.merged||[]).some(function(m){return m.seq<=target})};
__fsL101424.batchReady=function batchReady(target,onlyKey){
   var ready=true;
   __fsL101424.busyByKey.forEach(function(item,k){
     if(onlyKey!==null&&k!==onlyKey)return;
     if(__fsL101424.itemCovers(item,target))ready=false});
   if(!ready)return false;
   __fsL101424.pendingByKey.forEach(function(item,k){
     if(onlyKey!==null&&k!==onlyKey)return;
     if(__fsL101424.itemCovers(item,target))ready=false});
   return ready};
}
function __fsc101433(__fsL101424){
__fsL101424.batchOk=function batchOk(target,onlyKey){var latest=new Map();
   __fsL101424.outcomeBySeq.forEach(function(o,n){
     if(n>target)return;
     if(onlyKey!==null&&o.k!==onlyKey)return;
     var cur=latest.get(o.k);
     if(!cur||n>cur.seq)latest.set(o.k,{seq:n,ok:o.ok})});
   var ok=true;
   latest.forEach(function(v){if(!v.ok)ok=false});
   return ok};
__fsL101424.pruneOutcomes=function pruneOutcomes(){if(__fsL101424.waiters.length)return;
   __fsL101424.outcomeBySeq.forEach(function(o,n){
     if(__fsL101424.latestSeqByKey.get(o.k)!==n)__fsL101424.outcomeBySeq.delete(n)})};
__fsL101424.checkWaiters=function checkWaiters(){
   if(__fsL101424.waiters.length){var rest=[];
     __fsL101424.waiters.forEach(function(w){
       if(__fsL101424.batchReady(w.target,w.onlyKey))w.res(__fsL101424.batchOk(w.target,w.onlyKey));
       else rest.push(w)});
     __fsL101424.waiters=rest}
   __fsL101424.pruneOutcomes()};
__fsL101424.pumpKey=function pumpKey(k){return __fsd101425(__fsL101424,this,arguments,k)};
}
function __fsc101434(__fsL101424){
__fsL101424.idbPut=function idbPut(k,v){
   /* key契约: 非空字符串; 非法key立即拒绝, 不排队挂死 */
   if(typeof k!=="string"||!k)
     return Promise.reject(new Error("idb put: key must be a non-empty string"));
   return new Promise(function(res,rej){
   var item={k:k,v:v,res:res,rej:rej,merged:[],seq:++__fsL101424.seq};
   __fsL101424.latestSeqByKey.set(k,item.seq);
   /* pending按key: 只合并同key的旧保存, 不同key(main/快照)各自排队落盘, 不互相丢弃 */
   var old=__fsL101424.pendingByKey.get(k);
   if(old)item.merged=(old.merged||[]).concat([{res:old.res,rej:old.rej,seq:old.seq}]);
   __fsL101424.pendingByKey.set(k,item);__fsL101424.pumpKey(k)})};
__fsL101424.idbFlush=function idbFlush(k){
   if(k!==undefined&&(typeof k!=="string"||!k))
     return Promise.reject(new Error("idb flush: key must be a non-empty string"));
   var onlyKey=(k===undefined?null:k);
   return new Promise(function(res){
   var target=__fsL101424.seq;
   if(__fsL101424.batchReady(target,onlyKey))return res(__fsL101424.batchOk(target,onlyKey));
   __fsL101424.waiters.push({target:target,onlyKey:onlyKey,res:res})})};
__fsL101424.idbLastError=function idbLastError(k){
   if(k===undefined)k=__fsL101424.KEY;
   if(typeof k!=="string"||!k)
     throw new Error("idb lastError: key must be a non-empty string");
   return __fsL101424.lastErrByKey.get(k)||null};
}
function __fsc101435(__fsL101424){
__fsL101424.runMain=function runMain(){if(window.__dscjMainRan)return;window.__dscjMainRan=true;
   window.__dscjModulesLoaded=0;
   (function next(i){
     if(i===125&&window.__dscjDeferred){var dq=window.__dscjDeferred;window.__dscjDeferred=[];
       dq.forEach(function(fn){try{fn()}catch(e){(window.__dscjDeferredErrors=window.__dscjDeferredErrors||[]).push(String(e))}})}
     if(i>=__fsL101424.MODULES.length){window.__dscjModulesDone=true;return}
     var sc=document.createElement("script");sc.src=__fsL101424.MODULES[i];sc.async=false;
     sc.onload=function(){window.__dscjModulesLoaded++;next(i+1)};
     sc.onerror=function(){
       var d=document.createElement("div");
       d.style.cssText="position:fixed;inset:auto 12px 12px 12px;z-index:999999;background:#7a1010;color:#fff;padding:14px;border-radius:12px;font-size:16px;font-weight:700";
       d.textContent="系统文件没装全（缺 "+__fsL101424.MODULES[i]+"），请重新安装完整版，不要继续营业。";
       document.body.appendChild(d)};
     document.body.appendChild(sc)})(0)};
__fsL101424.finish=function finish(pre){if(__fsL101424.done)return;__fsL101424.done=true;
   if(pre)window.__dscjPreload=pre;__fsL101424.runMain()};
}
function __fsc101439(__fsL101424){
try{localStorage.setItem(__fsL101424.__up.KEY,JSON.stringify({__dscjIdbStub:1,rev:__fsL101424.idbRev,writer:__fsL101424.rec.writer||""}));
       localStorage.setItem(__fsL101424.__up.KEY+"_rev",JSON.stringify({rev:__fsL101424.idbRev,writer:__fsL101424.rec.writer||""}))}catch(e){}
__fsL101424.__up.finish({key:__fsL101424.__up.KEY,rev:__fsL101424.idbRev,state:__fsL101424.rec.state||null,payload:__fsL101424.rec.payload||null,source:"idb"});
}
function __fsc101441(__fsL101424){
if(__fsL101424.__up.localRaw&&!__fsL101424.__up.localIsStub){
     try{__fsL101424.st=(JSON.parse(__fsL101424.__up.localRaw));
       __fsL101424.__up.idbPut(__fsL101424.__up.KEY,{rev:__fsL101424.__up.localRev,writer:__fsL101424.st._writer||"",updatedAt:Date.now(),state:__fsL101424.st}).catch(function(){});
     }catch(e){}
     __fsL101424.__up.finish({key:__fsL101424.__up.KEY,rev:__fsL101424.__up.localRev,payload:__fsL101424.__up.localRaw,source:"local-migrated"});
   }else __fsL101424.__up.finish(null);
}
function __fsc101443(__fsL101424){
__fsL101424.idbRev=(__fsL101424.rec?(__fsL101424.rec.rev||0):-1);
if(__fsL101424.rec&&(__fsL101424.idbRev>=__fsL101424.__up.localRev||__fsL101424.__up.localIsStub)){var __fso101440=__fsc101439(__fsL101424);if(__fso101440&&(__fso101440.__r||__fso101440.__b||__fso101440.__c))return __fso101440;}else{var __fso101442=__fsc101441(__fsL101424);if(__fso101442&&(__fso101442.__r||__fso101442.__b||__fso101442.__c))return __fso101442;}
}
function __fsd101438(Lup,__this,__args,rec){var __fsL101424={__up:Lup,__this:__this,__args:__args};__fsL101424.rec=rec;var __hs=[__fsc101443];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101424);if(__o&&__o.__r)return __o.v}}
function __fsp101437(__fsL101424){return (function (rec){return __fsd101438(__fsL101424,this,arguments,rec)})}
function __fsp101436(__fsL101424){return ((__fsL101424.idbGet(__fsL101424.KEY)).then(__fsp101437(__fsL101424)))}
function __fsc101444(__fsL101424){
__fsL101424.testMode=(false);
try{__fsL101424.testMode=sessionStorage.getItem("dscj_test_mode")==="1"}catch(e){}
__fsL101424.KEY=(__fsL101424.testMode?"pcpos_test_v1":"pcpos_v1");
__fsL101424.dbP=(null);__fsL101424.putQ=(Promise.resolve());
__fsL101424.dbInst=(null);__fsL101424.pendingByKey=(new Map());__fsL101424.busyByKey=(new Map());__fsL101424.waiters=([]);__fsL101424.seq=(0);
__fsL101424.outcomeBySeq=(new Map());__fsL101424.latestSeqByKey=(new Map());__fsL101424.lastErrByKey=(new Map());
window.dscjIdb={put:__fsL101424.idbPut,get:__fsL101424.idbGet,flush:__fsL101424.idbFlush,
   lastError:__fsL101424.idbLastError};
__fsL101424.MODULES=(["modules/products/from-shared-01-core-state-part-01.js", "modules/shared/01-core-state/part-01.js", "modules/shared/01-core-state/part-02.js", "modules/shared/01-core-state/part-03.js", "modules/staff/02-login-cloud-kds/part-01.js", "modules/kitchen/kds-sync.js", "modules/products/from-staff-02-login-cloud-kds-part-03.js", "modules/staff/02-login-cloud-kds/part-03.js", "modules/staff/02-login-cloud-kds/part-04.js", "modules/shared/03-topbar-search/part-01.js", "modules/products/from-shared-03-topbar-search-part-02.js", "modules/shared/03-topbar-search/part-02.js", "modules/products/from-shared-03-topbar-search-part-03.js", "modules/shared/03-topbar-search/part-03.js", "modules/shared/03-topbar-search/part-04.js", "modules/tables/04-biz-tables/part-01.js", "modules/tables/04-biz-tables/part-02.js", "modules/products/from-tables-04-biz-tables-part-03.js", "modules/tables/04-biz-tables/part-03.js", "modules/shared/05-i18n/part-01.js", "modules/shared/05-i18n/part-02.js", "modules/shared/05-i18n/part-03.js", "modules/shared/05-i18n/part-04.js", "modules/shared/05-i18n/part-05.js", "modules/shared/05-i18n/part-06.js", "modules/shared/05-i18n/part-07.js", "modules/products/from-shared-05-i18n-part-08.js", "modules/shared/05-i18n/part-08.js", "modules/products/from-cashier-06-order-checkout-part-01.js", "modules/cashier/06-order-checkout/part-01.js", "modules/products/from-cashier-06-order-checkout-part-02.js", "modules/cashier/06-order-checkout/part-02.js", "modules/cashier/06-order-checkout/part-03.js", "modules/cashier/06-order-checkout/part-04.js", "modules/products/from-print-07-params-receipt-part-01.js", "modules/print/07-params-receipt/part-01.js", "modules/print/07-params-receipt/part-02.js", "modules/cashier/08-fastfood-scan/part-01.js", "modules/cashier/08-fastfood-scan/part-02.js", "modules/cashier/08-fastfood-scan/part-03.js", "modules/finance/09-bills-license-brand/part-01.js", "modules/finance/09-bills-license-brand/part-02.js", "modules/finance/09-bills-license-brand/part-03.js", "modules/tables/10-home-reserve-delivery/part-01.js", "modules/tables/10-home-reserve-delivery/part-02.js", "modules/products/from-tables-10-home-reserve-delivery-part-03.js", "modules/tables/10-home-reserve-delivery/part-03.js", "modules/tables/10-home-reserve-delivery/part-04.js", "modules/products/from-finance-11-reports-data-part-01.js", "modules/finance/11-reports-data/part-01.js", "modules/finance/11-reports-data/part-02.js", "modules/finance/11-reports-data/part-03.js", "modules/finance/11-reports-data/part-04.js", "modules/finance/11-reports-data/part-05.js", "modules/finance/11-reports-data/part-06.js", "modules/marketing/12-marketing/part-01.js", "modules/marketing/12-marketing/part-02.js", "modules/products/from-members-13-members-part-01.js", "modules/members/13-members/part-01.js", "modules/members/13-members/part-02.js", "modules/members/13-members/part-03.js", "modules/members/13-members/part-04.js", "modules/inventory/14-stock/part-01.js", "modules/products/from-inventory-14-stock-part-02.js", "modules/inventory/14-stock/part-02.js", "modules/inventory/14-stock/part-03.js", "modules/inventory/14-stock/part-04.js", "modules/inventory/14-stock/part-05.js", "modules/inventory/14-stock/part-06.js", "modules/print/15-print-pay-tools/part-01.js", "modules/print/15-print-pay-tools/part-02.js", "modules/print/15-print-pay-tools/part-03.js", "modules/print/15-print-pay-tools/part-04.js", "modules/print/15-print-pay-tools/part-05.js", "modules/devices/16-devices-monitor/part-01.js", "modules/devices/16-devices-monitor/part-02.js", "modules/devices/16-devices-monitor/part-03.js", "modules/settings/17-store-miniapp-system/part-01.js", "modules/settings/17-store-miniapp-system/part-02.js", "modules/settings/17-store-miniapp-system/part-03.js", "modules/products/from-settings-17-store-miniapp-system-part-04.js", "modules/settings/17-store-miniapp-system/part-04.js", "modules/products/from-staff-18-group-staff-part-01.js", "modules/staff/18-group-staff/part-01.js", "modules/staff/18-group-staff/part-02.js", "modules/shared/19-actions-a/part-01.js", "modules/shared/19-actions-a/part-02.js", "modules/products/from-shared-19-actions-a-part-03.js", "modules/shared/19-actions-a/part-03.js", "modules/shared/19-actions-a/part-04.js", "modules/shared/19-actions-a/part-05.js", "modules/assistant/20-assistant-input/part-01.js", "modules/assistant/20-assistant-input/part-02.js", "modules/assistant/20-assistant-input/part-03.js", "modules/products/from-cashier-21-actions-b-part-01.js", "modules/cashier/21-actions-b/part-01.js", "modules/cashier/21-actions-b/part-02.js", "modules/cashier/21-actions-b/part-03.js", "modules/cashier/21-actions-b/part-04.js", "modules/cashier/21-actions-b/part-05.js", "modules/cashier/21-actions-b/part-06.js", "modules/cashier/21-actions-b/part-07.js", "modules/cashier/22-actions-c/part-01.js", "modules/cashier/22-actions-c/part-02.js", "modules/cashier/22-actions-c/part-03.js", "modules/cashier/22-actions-c/part-04.js", "modules/cashier/22-actions-c/part-05.js", "modules/products/from-cashier-23-actions-d-part-01.js", "modules/cashier/23-actions-d/part-01.js", "modules/cashier/23-actions-d/part-02.js", "modules/cashier/23-actions-d/part-03.js", "modules/cashier/23-actions-d/part-04.js", "modules/cashier/23-actions-d/part-05.js", "modules/collaboration/24-comm-supply/part-01.js", "modules/collaboration/24-comm-supply/part-02.js", "modules/collaboration/24-comm-supply/part-03.js", "modules/collaboration/24-comm-supply/part-04.js", "modules/supply/supply.js", "modules/staff/25-supply-security/part-02.js", "modules/staff/25-supply-security/part-03.js", "modules/staff/25-supply-security/part-04.js", "modules/products/from-shared-26-format-nop-part-01.js", "modules/shared/26-format-nop/part-01.js", "modules/shared/26-format-nop/part-02.js", "modules/shared/26-format-nop/part-03.js", "modules/members/patch-01-patch-71733.js", "modules/finance/patch-02-patch-71769.js", "modules/finance/patch-03-patch-72076.js", "modules/cashier/patch-04-patch-72205.js", "modules/cashier/patch-05-patch-73144.js", "modules/cashier/patch-06-patch-74071.js", "modules/cashier/patch-07-patch-75075.js", "modules/cashier/patch-08-patch-76056.js", "modules/cashier/patch-09-patch-77069.js", "modules/shared/patch-10-dscj-scroll-isolation-js.js", "modules/shared/patch-11-dscj-top-settings-js.js", "modules/collaboration/patch-12-dscj-multi-machine.js", "modules/shared/patch-13-dscj-gap-scroll-js.js", "modules/shared/patch-14-dscj-table-hscroll-js.js", "modules/shared/patch-15-dscj-small-screen-js.js", "modules/shared/patch-16-dscj-small-screen-sweep-js.js", "modules/cashier/patch-17-dscj-cart-sel-js.js", "modules/cashier/patch-18-dscj-cart-rail-drag-js.js", "modules/members/patch-19-patch-80222.js", "modules/cashier/patch-20-dscj-checkout-dish-dialog-js.js", "modules/payment/patch-21-dscj-checkout-mempay-js.js"]);
if(window.dscjDb){__fsL101424.runMain();return {__r:1,v:undefined};}
__fsL101424.done=(false);
setTimeout(function(){__fsL101424.finish(null)},4000);
__fsL101424.localRaw=(null);__fsL101424.localRev=(-1);__fsL101424.localIsStub=(false);
try{__fsL101424.localRaw=localStorage.getItem(__fsL101424.KEY);
   if(__fsL101424.localRaw){__fsL101424.lp=(JSON.parse(__fsL101424.localRaw));
     if(__fsL101424.lp&&__fsL101424.lp.__dscjIdbStub){__fsL101424.localIsStub=true;__fsL101424.localRev=__fsL101424.lp.rev||0}
     else __fsL101424.localRev=(__fsL101424.lp&&__fsL101424.lp._rev)||0}}catch(e){}
void(__fsp101436(__fsL101424).catch((function(){__fsL101424.finish(null)})));
}
(function (){var __fsL101424={__this:this,__args:arguments};var __hs=[__fsc101431,__fsc101432,__fsc101433,__fsc101434,__fsc101435,__fsc101444];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101424);if(__o&&__o.__r)return __o.v}})();
