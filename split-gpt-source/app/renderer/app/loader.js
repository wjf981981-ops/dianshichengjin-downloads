/* 启动加载器：IndexedDB预载后按序加载 js/ 主模块+补丁层（原 index.html 71655 行，runMain 改顺序加载） */
/* IndexedDB 存储层（安卓/网页版）：主数据存IDB突破localStorage~5MB上限；电脑版程序走SQLite不走这里。
   启动先预载IDB（与localStorage旧数据比rev取新，旧数据自动迁移），再执行主程序。 */
(function(){
 var testMode=false;try{testMode=sessionStorage.getItem("dscj_test_mode")==="1"}catch(e){}
 var KEY=testMode?"pcpos_test_v1":"pcpos_v1";
 var dbP=null,putQ=Promise.resolve();
 function openDb(){if(dbP)return dbP;
   if(!window.indexedDB)return Promise.reject(new Error("no idb"));
   dbP=new Promise(function(res,rej){
   var rq=indexedDB.open("dscj-store",1);
   rq.onupgradeneeded=function(){rq.result.createObjectStore("kv")};
   rq.onsuccess=function(){dbInst=rq.result;res(rq.result)};
   rq.onerror=function(){dbP=null;rej(rq.error)};
   rq.onblocked=function(){dbP=null;rej(new Error("idb blocked"))}});return dbP}
 function idbGet(k){return openDb().then(function(db){return new Promise(function(res,rej){
   var rq=db.transaction("kv","readonly").objectStore("kv").get(k);
   rq.onsuccess=function(){res(rq.result||null)};rq.onerror=function(){rej(rq.error)}})})}
 /* 三轮: 全部按key状态用Map, __proto__/constructor/toString等特殊key与普通key同等对待,
    不挂死、不污染原型; 每key独立泵并行, 慢/失败/克隆重试只挡同key, 不挡其它key */
 var dbInst=null,pendingByKey=new Map(),busyByKey=new Map(),waiters=[],seq=0;
 var outcomeBySeq=new Map(),latestSeqByKey=new Map(),lastErrByKey=new Map();
 function settleCur(cur,ok,e){
   if(!ok&&!e)e=new Error("idb put failed");
   /* 四轮: lastErr按key记最终结果, 成功只清自己key, 失败只记自己key,
      其它key成败不清除/不冒充; 克隆重试中间错不落账, 以最终结算为准 */
   if(ok)lastErrByKey.delete(cur.k);else lastErrByKey.set(cur.k,e);
   outcomeBySeq.set(cur.seq,{k:cur.k,ok:ok});
   (cur.merged||[]).forEach(function(m){outcomeBySeq.set(m.seq,{k:cur.k,ok:ok})});
   /* _idbSaveFailed 只代表主数据保存: 快照等其它key失败不置位, 成功也不清除 */
   if(cur.k===KEY)window._idbSaveFailed=!ok;
   if(ok)cur.res(true);else cur.rej(e);
   (cur.merged||[]).forEach(function(m){if(ok)m.res(true);else m.rej(e)})}
 function doPut(db,k,v){return new Promise(function(res,rej){
   var tx=db.transaction("kv","readwrite");tx.objectStore("kv").put(v,k);
   tx.oncomplete=function(){res(true)};
   tx.onerror=function(){rej(tx.error)};
   tx.onabort=function(){rej(tx.error||new Error("idb abort"))}})}
 /* flush/batchOk契约(写死, 调用方按此理解):
    flush()   = 等调用时已排入(seq<=target)的全部key保存, 按下条结算;
    flush(k)  = 只等/只结算key k的保存, 其它key慢/失败不挡、不污染;
    每key以批次内最新一笔(seq<=target; 被合并者随承接它的保存)结果为准:
      同key旧失败被新成功覆盖=true(新数据已落盘), 任一相关key最新失败=false,
      相关key无保存=true; flush不等target之后排入的保存(承接被合并者除外),
      后排成败不掩盖/不污染本批次。
    flush()与flush(undefined)等价=全部key; flush(k) k必须是非空字符串,
      显式非法key("",数字,null,对象等)立即reject, 不静默降级成flush()全等。
    lastError(k)=key k最近一次put最终失败(成功后为null); lastError()=主key;
      显式非法key抛错。 */
 function itemCovers(item,target){
   if(item.seq<=target)return true;
   return (item.merged||[]).some(function(m){return m.seq<=target})}
 function batchReady(target,onlyKey){
   var ready=true;
   busyByKey.forEach(function(item,k){
     if(onlyKey!==null&&k!==onlyKey)return;
     if(itemCovers(item,target))ready=false});
   if(!ready)return false;
   pendingByKey.forEach(function(item,k){
     if(onlyKey!==null&&k!==onlyKey)return;
     if(itemCovers(item,target))ready=false});
   return ready}
 function batchOk(target,onlyKey){var latest=new Map();
   outcomeBySeq.forEach(function(o,n){
     if(n>target)return;
     if(onlyKey!==null&&o.k!==onlyKey)return;
     var cur=latest.get(o.k);
     if(!cur||n>cur.seq)latest.set(o.k,{seq:n,ok:o.ok})});
   var ok=true;
   latest.forEach(function(v){if(!v.ok)ok=false});
   return ok}
 function pruneOutcomes(){if(waiters.length)return;
   outcomeBySeq.forEach(function(o,n){
     if(latestSeqByKey.get(o.k)!==n)outcomeBySeq.delete(n)})}
 function checkWaiters(){
   if(waiters.length){var rest=[];
     waiters.forEach(function(w){
       if(batchReady(w.target,w.onlyKey))w.res(batchOk(w.target,w.onlyKey));
       else rest.push(w)});
     waiters=rest}
   pruneOutcomes()}
 function pumpKey(k){
   if(busyByKey.has(k))return;
   var cur=pendingByKey.get(k);
   if(!cur){checkWaiters();return}
   pendingByKey.delete(k);busyByKey.set(k,cur);
   /* 写入时以当前状态为准,rev同步更新,避免旧rev配新数据 */
   if(cur.v&&cur.v.state){cur.v.rev=cur.v.state._rev||cur.v.rev;
     cur.v.writer=cur.v.state._writer||cur.v.writer}
   var pr=dbInst?doPut(dbInst,cur.k,cur.v)
     :openDb().then(function(db){dbInst=db;return doPut(db,cur.k,cur.v)});
   pr.then(function(){busyByKey.delete(k);settleCur(cur,true);pumpKey(k);checkWaiters()},
     function(e){
       /* 仅不可克隆时退回JSON字符串存; 配额/中止等真失败不重试假装 */
       var _clone=e&&(e.name==="DataCloneError"||/clone/i.test(e.message||""));
       if(_clone&&cur.v&&cur.v.state&&!cur.retried){cur.retried=true;
         try{cur.v={rev:cur.v.state._rev||cur.v.rev,writer:cur.v.state._writer||cur.v.writer,
           updatedAt:Date.now(),payload:JSON.stringify(cur.v.state)};
           busyByKey.delete(k);
           var nx=pendingByKey.get(cur.k);
           if(nx)nx.merged=(nx.merged||[]).concat(
             [{res:cur.res,rej:cur.rej,seq:cur.seq}],cur.merged||[]);
           else pendingByKey.set(cur.k,cur);
           pumpKey(k);checkWaiters();return}catch(_e){}}
       busyByKey.delete(k);
       settleCur(cur,false,e);pumpKey(k);checkWaiters()})}
 function idbPut(k,v){
   /* key契约: 非空字符串; 非法key立即拒绝, 不排队挂死 */
   if(typeof k!=="string"||!k)
     return Promise.reject(new Error("idb put: key must be a non-empty string"));
   return new Promise(function(res,rej){
   var item={k:k,v:v,res:res,rej:rej,merged:[],seq:++seq};
   latestSeqByKey.set(k,item.seq);
   /* pending按key: 只合并同key的旧保存, 不同key(main/快照)各自排队落盘, 不互相丢弃 */
   var old=pendingByKey.get(k);
   if(old)item.merged=(old.merged||[]).concat([{res:old.res,rej:old.rej,seq:old.seq}]);
   pendingByKey.set(k,item);pumpKey(k)})}
 function idbFlush(k){
   if(k!==undefined&&(typeof k!=="string"||!k))
     return Promise.reject(new Error("idb flush: key must be a non-empty string"));
   var onlyKey=(k===undefined?null:k);
   return new Promise(function(res){
   var target=seq;
   if(batchReady(target,onlyKey))return res(batchOk(target,onlyKey));
   waiters.push({target:target,onlyKey:onlyKey,res:res})})}
 function idbLastError(k){
   if(k===undefined)k=KEY;
   if(typeof k!=="string"||!k)
     throw new Error("idb lastError: key must be a non-empty string");
   return lastErrByKey.get(k)||null}
 window.dscjIdb={put:idbPut,get:idbGet,flush:idbFlush,
   lastError:idbLastError};
 var MODULES=["modules/products/from-shared-01-core-state-part-01.js", "modules/shared/01-core-state/part-01.js", "modules/shared/01-core-state/part-02.js", "modules/shared/01-core-state/part-03.js", "modules/staff/02-login-cloud-kds/part-01.js", "modules/kitchen/kds-sync.js", "modules/products/from-staff-02-login-cloud-kds-part-03.js", "modules/staff/02-login-cloud-kds/part-03.js", "modules/staff/02-login-cloud-kds/part-04.js", "modules/shared/03-topbar-search/part-01.js", "modules/products/from-shared-03-topbar-search-part-02.js", "modules/shared/03-topbar-search/part-02.js", "modules/products/from-shared-03-topbar-search-part-03.js", "modules/shared/03-topbar-search/part-03.js", "modules/shared/03-topbar-search/part-04.js", "modules/tables/04-biz-tables/part-01.js", "modules/tables/04-biz-tables/part-02.js", "modules/products/from-tables-04-biz-tables-part-03.js", "modules/tables/04-biz-tables/part-03.js", "modules/shared/05-i18n/part-01.js", "modules/shared/05-i18n/part-02.js", "modules/shared/05-i18n/part-03.js", "modules/shared/05-i18n/part-04.js", "modules/shared/05-i18n/part-05.js", "modules/shared/05-i18n/part-06.js", "modules/shared/05-i18n/part-07.js", "modules/products/from-shared-05-i18n-part-08.js", "modules/shared/05-i18n/part-08.js", "modules/products/from-cashier-06-order-checkout-part-01.js", "modules/cashier/06-order-checkout/part-01.js", "modules/products/from-cashier-06-order-checkout-part-02.js", "modules/cashier/06-order-checkout/part-02.js", "modules/cashier/06-order-checkout/part-03.js", "modules/cashier/06-order-checkout/part-04.js", "modules/products/from-print-07-params-receipt-part-01.js", "modules/print/07-params-receipt/part-01.js", "modules/print/07-params-receipt/part-02.js", "modules/cashier/08-fastfood-scan/part-01.js", "modules/cashier/08-fastfood-scan/part-02.js", "modules/cashier/08-fastfood-scan/part-03.js", "modules/finance/09-bills-license-brand/part-01.js", "modules/finance/09-bills-license-brand/part-02.js", "modules/finance/09-bills-license-brand/part-03.js", "modules/tables/10-home-reserve-delivery/part-01.js", "modules/tables/10-home-reserve-delivery/part-02.js", "modules/products/from-tables-10-home-reserve-delivery-part-03.js", "modules/tables/10-home-reserve-delivery/part-03.js", "modules/tables/10-home-reserve-delivery/part-04.js", "modules/products/from-finance-11-reports-data-part-01.js", "modules/finance/11-reports-data/part-01.js", "modules/finance/11-reports-data/part-02.js", "modules/finance/11-reports-data/part-03.js", "modules/finance/11-reports-data/part-04.js", "modules/finance/11-reports-data/part-05.js", "modules/finance/11-reports-data/part-06.js", "modules/marketing/12-marketing/part-01.js", "modules/marketing/12-marketing/part-02.js", "modules/products/from-members-13-members-part-01.js", "modules/members/13-members/part-01.js", "modules/members/13-members/part-02.js", "modules/members/13-members/part-03.js", "modules/members/13-members/part-04.js", "modules/inventory/14-stock/part-01.js", "modules/products/from-inventory-14-stock-part-02.js", "modules/inventory/14-stock/part-02.js", "modules/inventory/14-stock/part-03.js", "modules/inventory/14-stock/part-04.js", "modules/inventory/14-stock/part-05.js", "modules/inventory/14-stock/part-06.js", "modules/print/15-print-pay-tools/part-01.js", "modules/print/15-print-pay-tools/part-02.js", "modules/print/15-print-pay-tools/part-03.js", "modules/print/15-print-pay-tools/part-04.js", "modules/print/15-print-pay-tools/part-05.js", "modules/devices/16-devices-monitor/part-01.js", "modules/devices/16-devices-monitor/part-02.js", "modules/devices/16-devices-monitor/part-03.js", "modules/settings/17-store-miniapp-system/part-01.js", "modules/settings/17-store-miniapp-system/part-02.js", "modules/settings/17-store-miniapp-system/part-03.js", "modules/products/from-settings-17-store-miniapp-system-part-04.js", "modules/settings/17-store-miniapp-system/part-04.js", "modules/products/from-staff-18-group-staff-part-01.js", "modules/staff/18-group-staff/part-01.js", "modules/staff/18-group-staff/part-02.js", "modules/shared/19-actions-a/part-01.js", "modules/shared/19-actions-a/part-02.js", "modules/products/from-shared-19-actions-a-part-03.js", "modules/shared/19-actions-a/part-03.js", "modules/shared/19-actions-a/part-04.js", "modules/shared/19-actions-a/part-05.js", "modules/assistant/20-assistant-input/part-01.js", "modules/assistant/20-assistant-input/part-02.js", "modules/assistant/20-assistant-input/part-03.js", "modules/products/from-cashier-21-actions-b-part-01.js", "modules/cashier/21-actions-b/part-01.js", "modules/cashier/21-actions-b/part-02.js", "modules/cashier/21-actions-b/part-03.js", "modules/cashier/21-actions-b/part-04.js", "modules/cashier/21-actions-b/part-05.js", "modules/cashier/21-actions-b/part-06.js", "modules/cashier/21-actions-b/part-07.js", "modules/cashier/22-actions-c/part-01.js", "modules/cashier/22-actions-c/part-02.js", "modules/cashier/22-actions-c/part-03.js", "modules/cashier/22-actions-c/part-04.js", "modules/cashier/22-actions-c/part-05.js", "modules/products/from-cashier-23-actions-d-part-01.js", "modules/cashier/23-actions-d/part-01.js", "modules/cashier/23-actions-d/part-02.js", "modules/cashier/23-actions-d/part-03.js", "modules/cashier/23-actions-d/part-04.js", "modules/cashier/23-actions-d/part-05.js", "modules/collaboration/24-comm-supply/part-01.js", "modules/collaboration/24-comm-supply/part-02.js", "modules/collaboration/24-comm-supply/part-03.js", "modules/collaboration/24-comm-supply/part-04.js", "modules/supply/supply.js", "modules/staff/25-supply-security/part-02.js", "modules/staff/25-supply-security/part-03.js", "modules/staff/25-supply-security/part-04.js", "modules/products/from-shared-26-format-nop-part-01.js", "modules/shared/26-format-nop/part-01.js", "modules/shared/26-format-nop/part-02.js", "modules/shared/26-format-nop/part-03.js", "modules/members/patch-01-patch-71733.js", "modules/finance/patch-02-patch-71769.js", "modules/finance/patch-03-patch-72076.js", "modules/cashier/patch-04-patch-72205.js", "modules/cashier/patch-05-patch-73144.js", "modules/cashier/patch-06-patch-74071.js", "modules/cashier/patch-07-patch-75075.js", "modules/cashier/patch-08-patch-76056.js", "modules/cashier/patch-09-patch-77069.js", "modules/shared/patch-10-dscj-scroll-isolation-js.js", "modules/shared/patch-11-dscj-top-settings-js.js", "modules/collaboration/patch-12-dscj-multi-machine.js", "modules/shared/patch-13-dscj-gap-scroll-js.js", "modules/shared/patch-14-dscj-table-hscroll-js.js", "modules/shared/patch-15-dscj-small-screen-js.js", "modules/shared/patch-16-dscj-small-screen-sweep-js.js", "modules/cashier/patch-17-dscj-cart-sel-js.js", "modules/cashier/patch-18-dscj-cart-rail-drag-js.js", "modules/members/patch-19-patch-80222.js", "modules/cashier/patch-20-dscj-checkout-dish-dialog-js.js", "modules/payment/patch-21-dscj-checkout-mempay-js.js"];
 function runMain(){if(window.__dscjMainRan)return;window.__dscjMainRan=true;
   window.__dscjModulesLoaded=0;
   (function next(i){
     if(i===125&&window.__dscjDeferred){var dq=window.__dscjDeferred;window.__dscjDeferred=[];
       dq.forEach(function(fn){try{fn()}catch(e){(window.__dscjDeferredErrors=window.__dscjDeferredErrors||[]).push(String(e))}})}
     if(i>=MODULES.length){window.__dscjModulesDone=true;return}
     var sc=document.createElement("script");sc.src=MODULES[i];sc.async=false;
     sc.onload=function(){window.__dscjModulesLoaded++;next(i+1)};
     sc.onerror=function(){
       var d=document.createElement("div");
       d.style.cssText="position:fixed;inset:auto 12px 12px 12px;z-index:999999;background:#7a1010;color:#fff;padding:14px;border-radius:12px;font-size:16px;font-weight:700";
       d.textContent="系统文件没装全（缺 "+MODULES[i]+"），请重新安装完整版，不要继续营业。";
       document.body.appendChild(d)};
     document.body.appendChild(sc)})(0)}
 if(window.dscjDb){runMain();return}
 var done=false;function finish(pre){if(done)return;done=true;
   if(pre)window.__dscjPreload=pre;runMain()}
 setTimeout(function(){finish(null)},4000);
 var localRaw=null,localRev=-1,localIsStub=false;
 try{localRaw=localStorage.getItem(KEY);
   if(localRaw){var lp=JSON.parse(localRaw);
     if(lp&&lp.__dscjIdbStub){localIsStub=true;localRev=lp.rev||0}
     else localRev=(lp&&lp._rev)||0}}catch(e){}
 idbGet(KEY).then(function(rec){
   var idbRev=rec?(rec.rev||0):-1;
   if(rec&&(idbRev>=localRev||localIsStub)){
     /* 同步桩/版本号到IDB实际rev,防卸载时rev虚增导致下次保存冲突停存 */
     try{localStorage.setItem(KEY,JSON.stringify({__dscjIdbStub:1,rev:idbRev,writer:rec.writer||""}));
       localStorage.setItem(KEY+"_rev",JSON.stringify({rev:idbRev,writer:rec.writer||""}))}catch(e){}
     finish({key:KEY,rev:idbRev,state:rec.state||null,payload:rec.payload||null,source:"idb"});
   }else if(localRaw&&!localIsStub){
     try{var st=JSON.parse(localRaw);
       idbPut(KEY,{rev:localRev,writer:st._writer||"",updatedAt:Date.now(),state:st}).catch(function(){});
     }catch(e){}
     finish({key:KEY,rev:localRev,payload:localRaw,source:"local-migrated"});
   }else finish(null);
 }).catch(function(){finish(null)});
})();
