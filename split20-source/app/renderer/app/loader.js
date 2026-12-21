/* 启动加载器：IndexedDB预载后按序加载 js/ 主模块+补丁层（原 index.html 71655 行，runMain 改顺序加载） */
/* IndexedDB 存储层（安卓/网页版）：主数据存IDB突破localStorage~5MB上限；电脑版程序走SQLite不走这里。
   启动先预载IDB（与localStorage旧数据比rev取新，旧数据自动迁移），再执行主程序。 */
(function(){
 var testMode=false;try{testMode=sessionStorage.getItem("dscj_test_mode")==="1"}catch(e){}
 var KEY=testMode?"pcpos_test_v1":"pcpos_v1";
 var dbP=null,putQ=Promise.resolve(),lastErr=null;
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
 var dbInst=null,busy=false,pendingByKey={},pendingOrder=[],waiters=[],seq=0,curBusy=null;
 var outcomeBySeq={},latestSeqByKey={};
 function settleCur(cur,ok,e){
   outcomeBySeq[cur.seq]={k:cur.k,ok:ok};
   (cur.merged||[]).forEach(function(m){outcomeBySeq[m.seq]={k:cur.k,ok:ok}});
   /* _idbSaveFailed 只代表主数据保存: 快照等其它key失败不置位, 成功也不清除 */
   if(cur.k===KEY)window._idbSaveFailed=!ok;
   if(ok)cur.res(true);else cur.rej(e);
   (cur.merged||[]).forEach(function(m){if(ok)m.res(true);else m.rej(e)})}
 function doPut(db,k,v){return new Promise(function(res,rej){
   var tx=db.transaction("kv","readwrite");tx.objectStore("kv").put(v,k);
   tx.oncomplete=function(){lastErr=null;res(true)};
   tx.onerror=function(){lastErr=tx.error;rej(tx.error)};
   tx.onabort=function(){lastErr=tx.error;rej(tx.error||new Error("idb abort"))}})}
 /* flush批次边界: flush 只结算调用时已排入(seq<=target)的保存,
    后排保存的成败不掩盖/不污染本批次, 也不让flush等后排慢保存;
    被合并者随承接它的保存结算(承接者seq>target也等) */
 function itemCovers(item,target){
   if(item.seq<=target)return true;
   return (item.merged||[]).some(function(m){return m.seq<=target})}
 function batchReady(target){
   if(curBusy&&itemCovers(curBusy,target))return false;
   for(var k in pendingByKey)if(itemCovers(pendingByKey[k],target))return false;
   return true}
 function batchOk(target){var latest={};
   for(var s in outcomeBySeq){var n=+s;if(n>target)continue;var o=outcomeBySeq[s];
     if(!latest[o.k]||n>latest[o.k].seq)latest[o.k]={seq:n,ok:o.ok}}
   for(var k in latest)if(!latest[k].ok)return false;
   return true}
 function pruneOutcomes(){if(waiters.length)return;
   for(var s in outcomeBySeq){var o=outcomeBySeq[s];
     if(latestSeqByKey[o.k]!==+s)delete outcomeBySeq[s]}}
 function checkWaiters(){
   if(waiters.length){var rest=[];
     waiters.forEach(function(w){
       if(batchReady(w.target))w.res(batchOk(w.target));else rest.push(w)});
     waiters=rest}
   pruneOutcomes()}
 function pump(){if(busy)return;
   var k=null;
   while(pendingOrder.length){k=pendingOrder.shift();if(pendingByKey[k])break;k=null}
   if(!k){checkWaiters();return}
   busy=true;var cur=pendingByKey[k];delete pendingByKey[k];curBusy=cur;
   /* 写入时以当前状态为准,rev同步更新,避免旧rev配新数据 */
   if(cur.v&&cur.v.state){cur.v.rev=cur.v.state._rev||cur.v.rev;
     cur.v.writer=cur.v.state._writer||cur.v.writer}
   var pr=dbInst?doPut(dbInst,cur.k,cur.v)
     :openDb().then(function(db){dbInst=db;return doPut(db,cur.k,cur.v)});
   pr.then(function(){busy=false;curBusy=null;settleCur(cur,true);pump();checkWaiters()},
     function(e){
       /* 仅不可克隆时退回JSON字符串存; 配额/中止等真失败不重试假装 */
       var _clone=e&&(e.name==="DataCloneError"||/clone/i.test(e.message||""));
       if(_clone&&cur.v&&cur.v.state&&!cur.retried){cur.retried=true;
         try{cur.v={rev:cur.v.state._rev||cur.v.rev,writer:cur.v.state._writer||cur.v.writer,
           updatedAt:Date.now(),payload:JSON.stringify(cur.v.state)};
           busy=false;curBusy=null;
           var nx=pendingByKey[cur.k];
           if(nx)nx.merged=(nx.merged||[]).concat(
             [{res:cur.res,rej:cur.rej,seq:cur.seq}],cur.merged||[]);
           else{pendingByKey[cur.k]=cur;pendingOrder.unshift(cur.k)}
           pump();checkWaiters();return}catch(_e){}}
       busy=false;curBusy=null;lastErr=e;
       settleCur(cur,false,e);pump();checkWaiters()})}
 function idbPut(k,v){return new Promise(function(res,rej){
   var item={k:k,v:v,res:res,rej:rej,merged:[],seq:++seq};
   latestSeqByKey[k]=item.seq;
   /* pending按key: 只合并同key的旧保存, 不同key(main/快照)各自排队落盘, 不互相丢弃 */
   var old=pendingByKey[k];
   if(old)item.merged=(old.merged||[]).concat([{res:old.res,rej:old.rej,seq:old.seq}]);
   else pendingOrder.push(k);
   pendingByKey[k]=item;pump()})}
 function idbFlush(){return new Promise(function(res){
   var target=seq;
   if(batchReady(target))return res(batchOk(target));
   waiters.push({target:target,res:res})})}
 window.dscjIdb={put:idbPut,get:idbGet,flush:idbFlush,
   lastError:function(){return lastErr}};
 var MODULES=["modules/shared/01-core-state.js", "modules/staff/02-login-cloud-kds.js", "modules/shared/03-topbar-search.js", "modules/tables/04-biz-tables.js", "modules/shared/05-i18n.js", "modules/cashier/06-order-checkout.js", "modules/print/07-params-receipt.js", "modules/cashier/08-fastfood-scan.js", "modules/finance/09-bills-license-brand.js", "modules/tables/10-home-reserve-delivery.js", "modules/finance/11-reports-data.js", "modules/marketing/12-marketing.js", "modules/members/13-members.js", "modules/inventory/14-stock.js", "modules/print/15-print-pay-tools.js", "modules/devices/16-devices-monitor.js", "modules/settings/17-store-miniapp-system.js", "modules/staff/18-group-staff.js", "modules/shared/19-actions-a.js", "modules/assistant/20-assistant-input.js", "modules/cashier/21-actions-b.js", "modules/cashier/22-actions-c.js", "modules/cashier/23-actions-d.js", "modules/collaboration/24-comm-supply.js", "modules/staff/25-supply-security.js", "modules/shared/26-format-nop.js", "modules/members/patch-01-patch-71733.js", "modules/finance/patch-02-patch-71769.js", "modules/finance/patch-03-patch-72076.js", "modules/cashier/patch-04-patch-72205.js", "modules/cashier/patch-05-patch-73144.js", "modules/cashier/patch-06-patch-74071.js", "modules/cashier/patch-07-patch-75075.js", "modules/cashier/patch-08-patch-76056.js", "modules/cashier/patch-09-patch-77069.js", "modules/shared/patch-10-dscj-scroll-isolation-js.js", "modules/shared/patch-11-dscj-top-settings-js.js", "modules/collaboration/patch-12-dscj-multi-machine.js", "modules/shared/patch-13-dscj-gap-scroll-js.js", "modules/shared/patch-14-dscj-table-hscroll-js.js", "modules/shared/patch-15-dscj-small-screen-js.js", "modules/shared/patch-16-dscj-small-screen-sweep-js.js", "modules/cashier/patch-17-dscj-cart-sel-js.js", "modules/cashier/patch-18-dscj-cart-rail-drag-js.js", "modules/members/patch-19-patch-80222.js", "modules/cashier/patch-20-dscj-checkout-dish-dialog-js.js", "modules/payment/patch-21-dscj-checkout-mempay-js.js"];
 function runMain(){if(window.__dscjMainRan)return;window.__dscjMainRan=true;
   window.__dscjModulesLoaded=0;
   (function next(i){
     if(i===26&&window.__dscjDeferred){var dq=window.__dscjDeferred;window.__dscjDeferred=[];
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
