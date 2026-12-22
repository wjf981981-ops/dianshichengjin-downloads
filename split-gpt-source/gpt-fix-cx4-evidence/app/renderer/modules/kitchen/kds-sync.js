/* split-deep2: modules/staff/02-login-cloud-kds.js 第597-952行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsp103905(__fsL103904){return (__fsL103904.chain.then(function(){
  var since=0;try{since=+localStorage.getItem("dscj_kds_ev_cursor")||0}catch(e){}
  return cloudReq("/api/kds/pull?since="+since,{relay:true})}))}
function __fsc103908(__fsL103904){
__fsL103904.actions=([]);
(__fsL103904.d.items||[]).forEach(function(e){
   var data=e.data||{};
   if(e.type==="item.status"){
    var tableId=String(e.client_order_id||"").replace(/^tbl-/,"");
    __fsL103904.actions.push({id:e.client_event_id||("ev"+e.seq),tableId:tableId,
     itemKey:e.client_item_id,
     action:data.status==="done"||data.status==="served"?"done":
      data.status==="cooking"?"cooking":data.status==="returned"?"return":"undo"})}
   else if(e.type==="order.urge"){
    var o=data.order||{};
    __fsL103904.actions.push({id:e.client_event_id||("ev"+e.seq),
     tableId:o.tableId||String(e.client_order_id||"").replace(/^tbl-/,""),action:"urge"})}});
if(__fsL103904.actions.length)kdsApplyStatus({actions:__fsL103904.actions});
}
function __fsc103909(__fsL103904){
try{localStorage.setItem("dscj_kds_ev_cursor",String(__fsL103904.d.cursor||since))}catch(e){}
}
function __fsd103907(Lup,__this,__args,d){var __fsL103904={__up:Lup,__this:__this,__args:__args};__fsL103904.d=d;var __hs=[__fsc103908,__fsc103909];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103904);if(__o&&__o.__r)return __o.v}}
function __fsp103906(__fsL103904){return (function (d){return __fsd103907(__fsL103904,this,arguments,d)})}
function __fsc103910(__fsL103904){
__fsL103904.meta=(syncMeta());__fsL103904.sent=(__fsL103904.meta._kdsEv||{});__fsL103904.events=([]);__fsL103904.nowIds=({});
(__fsL103904.doc.tickets||[]).forEach(function(tk){
  var oid=tk.id;__fsL103904.nowIds[oid]=1;
  var ev={client_event_id:"",type:"order.submit",
   order:{client_order_id:oid,table_no:tk.tableName,tableId:tk.tableId,
    tableName:tk.tableName,people:tk.people,openedAt:tk.openedAt,source:tk.source,status:"open"},
   items:(tk.items||[]).map(function(i){return{client_item_id:i.key,station:i.station,
    name:i.name,qty:i.qty,note:i.note,cat:i.cat,dishId:i.dishId,urged:!!i.urged,
    status:i.returned?"returned":i.done?"done":i.cooking?"cooking":"pending"}})};
  var h=syncHash(JSON.stringify(ev));
  if(__fsL103904.sent[oid]!==h){ev.client_event_id="kds-"+cloudDeviceId()+"-"+oid+"-"+h;
   __fsL103904.events.push(ev);__fsL103904.sent[oid]=h}});
Object.keys(__fsL103904.sent).forEach(function(oid){
  if(!__fsL103904.nowIds[oid]){__fsL103904.events.push({client_event_id:"kds-"+cloudDeviceId()+"-"+oid+"-checkout-"+__fsL103904.sent[oid],
    type:"order.checkout",order:{client_order_id:oid,status:"checked_out"},items:[]});
   delete __fsL103904.sent[oid]}});
__fsL103904.chain=(Promise.resolve());
for(__fsL103904.ei=(0);__fsL103904.ei<__fsL103904.events.length;__fsL103904.ei+=50){(function(batch){
  __fsL103904.chain=__fsL103904.chain.then(function(){return cloudReq("/api/kds/push",
   {relay:true,method:"POST",body:{events:batch}})})})(__fsL103904.events.slice(__fsL103904.ei,__fsL103904.ei+50))}
__fsL103904.chain=__fsL103904.chain.then(function(){var m2=syncMeta();m2._kdsEv=__fsL103904.sent;syncSaveMeta(m2)});
return {__r:1,v:(__fsp103905(__fsL103904).then(__fsp103906(__fsL103904)))};
}
function kdsEventSync(doc){var __fsL103904={__this:this,__args:arguments};__fsL103904.doc=doc;var __hs=[__fsc103910];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103904);if(__o&&__o.__r)return __o.v}}
var _kdsBusy=false;
function __fsc103912(__fsL103911){
if(testMode||_kdsBusy||!cloudToken()||!window.S)return {__r:1,v:undefined};
_kdsBusy=true;
__fsL103911.doc=(buildKdsDoc());
S.kds=__fsL103911.doc;
__fsL103911.meta=(syncMeta());__fsL103911.payload=(JSON.stringify(__fsL103911.doc));__fsL103911.h=(syncHash(__fsL103911.payload));
__fsL103911.m=(__fsL103911.meta.kds||{version:0,hash:""});
__fsL103911.docs=([]);
if(__fsL103911.m.hash!==__fsL103911.h){__fsL103911.m={version:(__fsL103911.m.version||0)+1,hash:__fsL103911.h,updated_at:Math.floor(Date.now()/1000)};
  __fsL103911.docs.push({key:"kds",version:__fsL103911.m.version,updated_at:__fsL103911.m.updated_at,payload:__fsL103911.doc})}
__fsL103911.since=(0);
try{__fsL103911.since=+localStorage.getItem("dscj_sync_cursor")||0}catch(e){}
__fsL103911.chain=(__fsL103911.docs.length?cloudReq("/api/sync/push",{relay:true,method:"POST",
   body:{device_id:cloudDeviceId(),docs:__fsL103911.docs}}):Promise.resolve());
}
function __fsc103913(__fsL103911){
__fsL103911.chain.then(function(d){if(__fsL103911.docs.length){var mm=syncMeta();
   mm.kds={version:__fsL103911.docs[0].version,hash:__fsL103911.h,updated_at:__fsL103911.docs[0].updated_at};syncSaveMeta(mm)}
  return cloudReq("/api/sync/pull?since="+__fsL103911.since,{relay:true})})
 .then(function(d){(d.docs||[]).forEach(function(doc2){
   if(doc2.key==="kds_status"&&doc2.device_id!==cloudDeviceId())kdsApplyStatus(doc2.payload)});
  try{localStorage.setItem("dscj_sync_cursor",String(d.cursor||__fsL103911.since))}catch(e){}})
 .then(function(){return kdsEventSync(__fsL103911.doc)})
 .catch(function(){}).then(function(){_kdsBusy=false})
}
function kdsSync(){var __fsL103911={__this:this,__args:arguments};var __hs=[__fsc103912,__fsc103913];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103911);if(__o&&__o.__r)return __o.v}}
setInterval(function(){kdsSync()},6000);
/* ---------- KDS局域网自动发现（桌面主进程桥 window.dscjKdsLan，网页版无桥静默跳过） ----------
   员工号登录即进，无需收银主机确认：本机每3秒推订单快照；
   KDS划单/退菜/催菜经 pollEvents 回写，复用 kdsApplyStatus。
   setState/pollEvents 语义：主进程写入/读取收银同一 SQLite 库的 kds 表，KDS 与收银共用一库。 */
var _kdsLanPollBusy=false,_kdsLanSeq=0;
function kdsLanBridge(){try{var b=window.dscjKdsLan;
 return (b&&typeof b.setState==="function"&&typeof b.pollEvents==="function")?b:null}catch(e){return null}}
function __fsp103915(__fsL103914){return ((S.store&&S.store.mode)||"")}
function __fsp103917(__fsL103914){return (S.tables||[])}
function __fsp103920(__fsL103914){return (__fsL103914.t.area||"")}
function __fsp103921(__fsL103914){return (__fsL103914.t.status||"free")}
function __fsp103922(__fsL103914){return (__fsL103914.t.people||0)}
function __fsp103923(__fsL103914){return (__fsL103914.t.seats||0)}
function __fsp103924(__fsL103914){return (__fsL103914.t.waiter||"")}
function __fsp103925(__fsL103914){return (__fsL103914.t.openedAt||"")}
function __fsp103926(__fsL103914){return (__fsL103914.t.openedAtISO||"")}
function __fsp103927(__fsL103914){return (__fsL103914.t.waiterPaid||null)}
function __fsp103928(__fsL103914){return ((__fsL103914.t.order||[]).map(function(i){return{key:i.key,name:i.name,qty:i.qty,price:+i.price||0,
     note:i.note||"",status:i.gift?"gift":(i.status||"new"),waitCall:!!i.waitCall,called:!!i.called,
     urged:!!i.urged,kdsDone:!!i.kdsDone,kdsCooking:!!i.kdsCooking,
     returnReason:i.returnReason||"",fee:!!(i.tableware||i.buffet||i.buffetOver||i.tea||i.seasoning)}}))}
function __fsc103929(__fsL103914){
__fsL103914._amt=((__fsL103914.t.order||[]).reduce(function(a,i){
     return a+((i.status==="returned"||i.gift)?0:(+i.price||0)*(+i.qty||0))},0));
return {__r:1,v:(({id:(__fsL103914.t.id),name:(__fsL103914.t.name),area:__fsp103920(__fsL103914),status:__fsp103921(__fsL103914),people:__fsp103922(__fsL103914),seats:__fsp103923(__fsL103914),waiter:__fsp103924(__fsL103914),openedAt:__fsp103925(__fsL103914),openedAtISO:__fsp103926(__fsL103914),waiterPaid:__fsp103927(__fsL103914),amount:(Math.round(__fsL103914._amt*100)/100),items:__fsp103928(__fsL103914)}))};
}
function __fsd103919(Lup,__this,__args,t){var __fsL103914={__up:Lup,__this:__this,__args:__args};__fsL103914.t=t;var __hs=[__fsc103929];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103914);if(__o&&__o.__r)return __o.v}}
function __fsp103918(__fsL103914){return (function (t){return __fsd103919(__fsL103914,this,arguments,t)})}
function __fsp103916(__fsL103914){return (__fsp103917(__fsL103914).map(__fsp103918(__fsL103914)))}
function __fsp103930(__fsL103914){return ((S.cats||[]).map(function(c){return typeof c==="string"?c:(c.name||"")}).filter(Boolean))}
function __fsp103931(__fsL103914){return ((S.dishes||[]).map(function(d){return{id:d.id,name:d.name,cat:d.cat||"",price:+d.price||0,
    soldout:!!(d.soldout||d.soldOut),stock:(d.stock==null?null:+d.stock),
    specSmall:+d.specSmall||0,specMid:+d.specMid||0,specLarge:+d.specLarge||0,
    taste:d.taste||"",method:d.method||"",weighed:!!d.weighed,unit:d.unit||"",
    py:(typeof pyOf==="function"?pyOf(d.name):""),
    pyIni:(typeof pyInitials==="function"?pyInitials(d.name):"")}}))}
function __fsc103932(__fsL103914){
__fsL103914.doc=(buildKdsDoc());
__fsL103914.orders=((__fsL103914.doc.tickets||[]).map(function(tk){
   var items=(tk.items||[]).map(function(i){return{
    client_item_id:i.key,station:i.station||"热菜",name:i.name,qty:i.qty,
    status:i.returned?"returned":i.done?"done":i.cooking?"cooking":"pending",
    data:{key:i.key,dishId:i.dishId,note:i.note||"",cat:i.cat||"",sentAt:i.sentAt||"",
     urged:!!i.urged,waitCall:!!i.waitCall,called:!!i.called,tableId:tk.tableId,table_no:tk.tableName}}});
   return{client_order_id:tk.id,table_no:tk.tableName,order_no:tk.id,status:"open",
    order:{client_order_id:tk.id,table_no:tk.tableName,tableId:tk.tableId,
     tableName:tk.tableName,openedAt:tk.openedAt||"",people:tk.people||0,
     source:tk.source||"堂食",
     urged:items.some(function(i){return i.data.urged})},
    items:items}}));
__fsL103914.employees=([]);
}
function __fsc103933(__fsL103914){
try{__fsL103914._people=((typeof cxEnsure==="function"&&cxEnsure().people)||[]);
   if(typeof empNoEnsure==="function")empNoEnsure(__fsL103914._people);
   __fsL103914.employees=__fsL103914._people.map(function(p){
    if(p.kdsPin)kdsPinSetFor(p,p.kdsPin); /* 旧明文当场转验证器, 不再外送 */
    var _ver=_kdsPinVerifiers[String(p.empNo||"")]||_kdsPinVerifiers["id:"+p.id]||null;
    return{emp_no:p.empNo||"",name:p.name||"",title:p.title||"",dept:p.dept||"",
     disabled:p.disabled?1:0,
     kds_pin_set:p.kdsPinSet?1:0,
     kds_login_salt:_ver?_ver.salt:"",kds_login_key:_ver?_ver.key:""}})}catch(e){__fsL103914.employees=[]}
__fsL103914._wemp=([]);
}
function __fsc103934(__fsL103914){
try{__fsL103914._wemp=__fsL103914._people.filter(function(p){return !p.disabled}).map(function(p){var _r=(typeof personRole==="function")?personRole(p):null;
   var _lim={};function _take(src){if(!src)return;
    ["discMin","discAmt","roundAmt"].forEach(function(k){
     var v=(typeof limNum==="function")?limNum(src[k]):null;if(v!=null)_lim[k]=v})}
   _take(_r&&_r.limits);_take(p);
   var _pp=(_r&&_r.perms)||{};
   return{emp_no:p.empNo||"",name:p.name||"",title:p.title||"",
    perms:{order:!!_pp.op_order,checkout:!!_pp.op_checkout,returnDish:!!_pp.op_returnDish,
     discount:!!_pp.op_discount,giftDish:!!_pp.op_giftDish,freeBill:!!_pp.op_freeBill},
    limits:_lim,areas:Array.isArray(p.waiterAreas)?p.waiterAreas:[],
    tables:Array.isArray(p.waiterTables)?p.waiterTables:[]}})}catch(e){__fsL103914._wemp=[]}
__fsL103914._ws=(({mode:__fsp103915(__fsL103914),noteGroups:((typeof noteGroups==="function")?noteGroups():[]),employees:(__fsL103914._wemp),tables:__fsp103916(__fsL103914),cats:__fsp103930(__fsL103914),dishes:__fsp103931(__fsL103914)}));
__fsL103914.r=(__fsL103914.b.setState({store_name:(S.store&&S.store.name)||"",
   pos_id:(typeof cloudDeviceId==="function"?cloudDeviceId():"pc"),orders:__fsL103914.orders,
   employees:__fsL103914.employees,waiter_snapshot:__fsL103914._ws}));
}
function __fsc103935(__fsL103914){
if(__fsL103914.r&&typeof __fsL103914.r.catch==="function")__fsL103914.r.catch(function(){});
}
function __fsc103939(__fsL103914){
__fsL103914.b=(kdsLanBridge());
if(!__fsL103914.b||!window.S)return {__r:1,v:undefined};
}
function __fsc103940(__fsL103914){
try{var __fso103936=__fsc103932(__fsL103914);if(!__fso103936)__fso103936=__fsc103933(__fsL103914);if(!__fso103936)__fso103936=__fsc103934(__fsL103914);if(!__fso103936)__fso103936=__fsc103935(__fsL103914);if(__fso103936&&(__fso103936.__r||__fso103936.__b||__fso103936.__c))return __fso103936;}catch(__fse103937){__fsL103914.e=__fse103937;var __fso103938=undefined(__fsL103914);if(__fso103938&&(__fso103938.__r||__fso103938.__b||__fso103938.__c))return __fso103938;}
}
function kdsLanPush(){var __fsL103914={__this:this,__args:arguments};var __hs=[__fsc103939,__fsc103940];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103914);if(__o&&__o.__r)return __o.v}}
function kdsLanField(e,names){
 var srcs=[e,e&&e.data,e&&e.data&&e.data.order,e&&e.order,e&&e.data&&e.data.device,e&&e.device];
 for(var s=0;s<srcs.length;s++){var o=srcs[s];if(!o||typeof o!=="object")continue;
  for(var n=0;n<names.length;n++){var v=o[names[n]];
   if(v!==undefined&&v!==null&&v!=="")return v}}
 return ""}
function kdsLanTableId(e,itemKey){
 var tid=kdsLanField(e,["tableId","table_id"]);
 if(tid)return String(tid);
 var oid=String(kdsLanField(e,["client_order_id","clientOrderId","order_id","orderId"])||"");
 if(oid.indexOf("tbl-")===0)return oid.slice(4);
 var tno=String(kdsLanField(e,["table_no","tableNo","tableName","table_name"])||"");
 var tables=(window.S&&S.tables)||[],i;
 if(tno)for(i=0;i<tables.length;i++)if(tables[i].name===tno)return tables[i].id;
 if(itemKey)for(i=0;i<tables.length;i++)
  if((tables[i].order||[]).some(function(x){return x.key===itemKey}))return tables[i].id;
 return oid}
function __fsc103944(__fsL103941){
if((__fsL103941.__up._wt.order||[]).some(function(x){return __fsL103941.it.key&&x.key===__fsL103941.it.key}))return {__r:1,v:undefined};
__fsL103941._d=((S.dishes||[]).find(function(x){return x.id===__fsL103941.it.dishId})||{});
__fsL103941.__up._wt.order=__fsL103941.__up._wt.order||[];
}
function __fsc103945(__fsL103941){
__fsL103941.__up._wt.order.push({key:__fsL103941.it.key||("waiter-"+__fsL103941.__up.evId+"-"+Math.random().toString(36).slice(2,7)),
     dishId:__fsL103941.it.dishId||"",name:__fsL103941.it.name||__fsL103941._d.name||"",price:+__fsL103941.it.price||+__fsL103941._d.price||0,qty:+__fsL103941.it.qty||1,
     cat:__fsL103941.it.cat||__fsL103941._d.cat||"",note:[__fsL103941.it.note||"",__fsL103941.__up._onote?("整单:"+__fsL103941.__up._onote):""].filter(Boolean).join(" "),
     status:"sent",sentAt:typeof nowT==="function"?nowT():"",sendBatch:__fsL103941.__up._wt.sendSeq,
     waitCall:!!__fsL103941.it.waitCall,source:"服务员点餐"});
__fsL103941.__up._pushed.push(__fsL103941.__up._wt.order[__fsL103941.__up._wt.order.length-1])
}
function __fsd103943(Lup,__this,__args,it){var __fsL103941={__up:Lup,__this:__this,__args:__args};__fsL103941.it=it;var __hs=[__fsc103944,__fsc103945];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103941);if(__o&&__o.__r)return __o.v}}
function __fsp103942(__fsL103941){return (function (it){return __fsd103943(__fsL103941,this,arguments,it)})}
function __fsc103946(__fsL103941){
__fsL103941._items=(__fsL103941.e.items||(__fsL103941.e.data&&__fsL103941.e.data.items)||[]);
__fsL103941._ppl=(parseInt(kdsLanField(__fsL103941.e,["people"]),10)||0);
if(__fsL103941._wt.status!=="busy"){__fsL103941._wt.status="busy";__fsL103941._wt.people=__fsL103941._ppl||__fsL103941._wt.people||1;
    __fsL103941._wt.waiter=__fsL103941._wt.waiter||__fsL103941._emp;__fsL103941._wt.openedAt=typeof nowT==="function"?nowT():"";
    __fsL103941._wt.openedAtISO=new Date().toISOString();delete __fsL103941._wt.waiterPaid}
   else if(__fsL103941._ppl&&!__fsL103941._wt.people)__fsL103941._wt.people=__fsL103941._ppl;
__fsL103941._onote=(String(kdsLanField(__fsL103941.e,["order_note"])||""));
__fsL103941._wt.sendSeq=(__fsL103941._wt.sendSeq||0)+1;
__fsL103941._pushed=([]);
void((__fsL103941._items).forEach(__fsp103942(__fsL103941)));
}
function __fsc103947(__fsL103941){
if(typeof printKitchenTickets==="function"&&__fsL103941._pushed.length)
    try{printKitchenTickets(__fsL103941._wt,__fsL103941._pushed)}catch(_e){}
if(typeof opLog==="function")opLog(__fsL103941._emp,"服务员","点菜",__fsL103941._wt.name,
    __fsL103941._items.reduce(function(a,i){return a+(+i.price||0)*(+i.qty||0)},0),
    "服务员送单 "+__fsL103941._items.map(function(i){return i.name+"x"+i.qty}).join("、"));
__fsL103941._done(__fsL103941._wt.name+" 服务员送单 "+__fsL103941._items.length+" 道");
return {__r:1,v:undefined};
}
function __fsc103949(__fsL103941){
if(!__fsL103941._it||__fsL103941._it.status==="returned")return {__r:1,v:undefined};
__fsL103941._rq=(parseInt(kdsLanField(__fsL103941.e,["qty"]),10)||0);
__fsL103941._reason=(String(kdsLanField(__fsL103941.e,["reason"])||""));
__fsL103941._origQty=(__fsL103941._it.qty||1);
__fsL103941._retQty=(__fsL103941._rq>0?Math.min(__fsL103941._rq,__fsL103941._origQty):__fsL103941._origQty);
__fsL103941._printItem=(__fsL103941._it);
if(__fsL103941._retQty<__fsL103941._origQty){
    __fsL103941._rc=(Object.assign({},__fsL103941._it,{key:__fsL103941._it.key+"-ret-"+Date.now(),
     qty:__fsL103941._retQty,status:"returned",returnReason:__fsL103941._reason}));
    /* 送单扣料快照按退菜比例拆两份独立数组, 防退1回全份料/共享引用 */
    if(Array.isArray(__fsL103941._it._stkMoves)){
     __fsL103941._split=(function(m,f){var c=JSON.parse(JSON.stringify(m));
      c.qty=Math.round((m.qty||0)*f*1000)/1000;
      c.restored=Math.round((m.restored||0)*f*1000)/1000;return c});
     __fsL103941._rc._stkMoves=__fsL103941._it._stkMoves.map(function(m){return __fsL103941._split(m,__fsL103941._retQty/__fsL103941._origQty)});
     __fsL103941._it._stkMoves=__fsL103941._it._stkMoves.map(function(m){return __fsL103941._split(m,(__fsL103941._origQty-__fsL103941._retQty)/__fsL103941._origQty)})}
    __fsL103941._rc.returnedQty=__fsL103941._retQty;
    __fsL103941._it.returnedQty=Math.round(((__fsL103941._it.returnedQty||0)+__fsL103941._retQty)*1000)/1000;
    __fsL103941._it.qty-=__fsL103941._retQty;__fsL103941._wt.order.push(__fsL103941._rc);__fsL103941._printItem=__fsL103941._rc}
   else{__fsL103941._it.status="returned";__fsL103941._it.returnReason=__fsL103941._reason;
    __fsL103941._it.returnedQty=Math.round(((__fsL103941._it.returnedQty||0)+__fsL103941._retQty)*1000)/1000}
if(typeof opLog==="function")opLog(__fsL103941._emp,"服务员","退菜",__fsL103941._wt.name,
    __fsL103941._it.price*__fsL103941._retQty,"退"+__fsL103941._it.name+" x"+__fsL103941._retQty+(__fsL103941._reason?"（"+__fsL103941._reason+"）":""));
__fsL103941._rtc=((typeof ensureTicketCfg==="function")?ensureTicketCfg("return"):null);
}
function __fsc103950(__fsL103941){
if(__fsL103941._rtc&&__fsL103941._rtc.enabled&&__fsL103941._rtc.autoPrint&&typeof enqueuePrint==="function"
    &&typeof kitchenTicketText==="function")
    printStationTickets(__fsL103941._wt,[__fsL103941._printItem],"return","退菜单",
     __fsL103941._reason?"退菜原因："+__fsL103941._reason:"");
__fsL103941._done(__fsL103941._wt.name+" 退菜 "+__fsL103941._it.name+(__fsL103941._reason?"（"+__fsL103941._reason+"）":""));
return {__r:1,v:undefined};
}
function __fsc103952(__fsL103941){
__fsL103941._dest=((S.tables||[]).find(function(x){
    return x.id===String(kdsLanField(__fsL103941.e,["to_table_id"])||"")}));
if(!__fsL103941._dest||__fsL103941._dest.status!=="free"||__fsL103941._dest.link||__fsL103941._dest.locked
    ||__fsL103941._wt.status!=="busy"||__fsL103941._wt.link){if(typeof toast==="function")
     toast("换台失败：目标桌不是空闲桌（已结账待清台/已预订/已占用）");return {__r:1,v:undefined};}
__fsL103941._dest.order=(__fsL103941._dest.order||[]).concat(__fsL103941._wt.order||[]);
if(typeof repairOrderKeys==="function")repairOrderKeys(__fsL103941._dest.order);
__fsL103941._dest.status="busy";
__fsL103941._dest.people=__fsL103941._wt.people;
}
function __fsc103953(__fsL103941){
__fsL103941._dest.waiter=__fsL103941._wt.waiter||__fsL103941._emp;
__fsL103941._dest.openedAt=__fsL103941._wt.openedAt;
__fsL103941._dest.openedAtISO=__fsL103941._wt.openedAtISO||"";
__fsL103941._dest.deposit=(__fsL103941._dest.deposit||0)+(__fsL103941._wt.deposit||0);
if(__fsL103941._wt.deposit>0)depositTransferLedger(__fsL103941._wt,__fsL103941._dest,__fsL103941._wt.deposit,"服务员换台押金转桌");
if(!__fsL103941._dest.memberId&&__fsL103941._wt.memberId)__fsL103941._dest.memberId=__fsL103941._wt.memberId;
__fsL103941._dest.memberOwners=(typeof mergeOwnersInto==="function")
    ?mergeOwnersInto(__fsL103941._dest,__fsL103941._wt):(__fsL103941._wt.memberOwners||[]);
__fsL103941._wt.order=[];
__fsL103941._wt.status="free";
__fsL103941._wt.people=0;
__fsL103941._wt.deposit=0;
__fsL103941._wt.memberId="";
__fsL103941._wt.memberOwners=[];
__fsL103941._wt.waiter="";
__fsL103941._wt.openedAt="";
__fsL103941._wt.openedAtISO="";
delete __fsL103941._wt.waiterPaid;
if(typeof log==="function")log("转台",__fsL103941._wt.name+" → "+__fsL103941._dest.name+"（服务员"+__fsL103941._emp+"）");
__fsL103941._done("已换台 "+__fsL103941._wt.name+" → "+__fsL103941._dest.name);
return {__r:1,v:undefined};
}
function __fsc103955(__fsL103941){
__fsL103941._opId=(String(kdsLanField(__fsL103941.e,["op_id"])||""));
if(__fsL103941._opId){__fsL103941._seen=({});try{__fsL103941._seen=JSON.parse(localStorage.getItem("dscj_waiter_seen")||"{}")}catch(_e){}
   if(__fsL103941._seen[__fsL103941._opId])return {__r:1,v:undefined};__fsL103941._seen[__fsL103941._opId]=Date.now();
   __fsL103941._sk=(Object.keys(__fsL103941._seen));if(__fsL103941._sk.length>500)__fsL103941._sk.slice(0,__fsL103941._sk.length-500).forEach(function(k){delete __fsL103941._seen[k]});
   try{localStorage.setItem("dscj_waiter_seen",JSON.stringify(__fsL103941._seen))}catch(_e){}}
__fsL103941._wt=((S.tables||[]).find(function(x){return x.id===kdsLanTableId(__fsL103941.e,"")}));
if(!__fsL103941._wt)return {__r:1,v:undefined};
__fsL103941._emp=(String(kdsLanField(__fsL103941.e,["emp_name"])||"服务员"));
}
function __fsc103956(__fsL103941){
__fsL103941._done=(function(msg){if(typeof save==="function")save();
   if(typeof render==="function")render();
   if(msg&&typeof toast==="function")toast(msg)});
if(__fsL103941.type==="waiter-order"){var __fso103948=__fsc103946(__fsL103941);if(!__fso103948)__fso103948=__fsc103947(__fsL103941);if(__fso103948&&(__fso103948.__r||__fso103948.__b||__fso103948.__c))return __fso103948;}
}
function __fsc103957(__fsL103941){
if(__fsL103941.type==="waiter-open"){
   __fsL103941._op=(parseInt(kdsLanField(__fsL103941.e,["people"]),10)||1);
   if(__fsL103941._wt.status!=="busy"){__fsL103941._wt.status="busy";__fsL103941._wt.openedAt=typeof nowT==="function"?nowT():"";
    __fsL103941._wt.openedAtISO=new Date().toISOString();delete __fsL103941._wt.waiterPaid}
   __fsL103941._wt.people=__fsL103941._op;if(!__fsL103941._wt.waiter)__fsL103941._wt.waiter=__fsL103941._emp;
   if(typeof setTablePeople==="function")try{setTablePeople(__fsL103941._wt,__fsL103941._op)}catch(_e){}
   __fsL103941._done(__fsL103941._wt.name+" 已开台 "+__fsL103941._op+" 人（"+__fsL103941._emp+"）");return {__r:1,v:undefined};}
__fsL103941._ik=(String(kdsLanField(__fsL103941.e,["item_key"])||""));
__fsL103941._it=(__fsL103941._ik?(__fsL103941._wt.order||[]).filter(function(x){return x.key===__fsL103941._ik})[0]:null);
if(__fsL103941.type==="waiter-delete-new"){
   if(__fsL103941._it&&__fsL103941._it.status==="new"){__fsL103941._wt.order=__fsL103941._wt.order.filter(function(x){return x!==__fsL103941._it});
    __fsL103941._done(__fsL103941._wt.name+" 已删未落单 "+__fsL103941._it.name)}return {__r:1,v:undefined};}
}
function __fsc103958(__fsL103941){
if(__fsL103941.type==="waiter-return"){var __fso103951=__fsc103949(__fsL103941);if(!__fso103951)__fso103951=__fsc103950(__fsL103941);if(__fso103951&&(__fso103951.__r||__fso103951.__b||__fso103951.__c))return __fso103951;}
}
function __fsc103959(__fsL103941){
if(__fsL103941.type==="waiter-urge"){
   (__fsL103941._wt.order||[]).forEach(function(x){
    if(x.status==="sent"&&(!__fsL103941._it||x===__fsL103941._it))x.urged=true});
   __fsL103941._utc=((typeof ensureTicketCfg==="function")?ensureTicketCfg("urge"):null);
   if(__fsL103941._utc&&__fsL103941._utc.enabled&&__fsL103941._utc.autoPrint&&typeof enqueuePrint==="function"
    &&typeof kitchenTicketText==="function")
    printStationTickets(__fsL103941._wt,__fsL103941._it?[__fsL103941._it]:(__fsL103941._wt.order||[]).filter(function(x){return x.status==="sent"}),"urge","催菜单");
   __fsL103941._done(__fsL103941._wt.name+" 催菜"+(__fsL103941._it?" "+__fsL103941._it.name:"")+"（"+__fsL103941._emp+"）");return {__r:1,v:undefined};}
}
function __fsc103960(__fsL103941){
if(__fsL103941.type==="waiter-wait"||__fsL103941.type==="waiter-call"){
   __fsL103941._on=(__fsL103941.e.on!==false&&kdsLanField(__fsL103941.e,["on"])!==false);
   (__fsL103941._wt.order||[]).forEach(function(x){
    if(x.status==="returned"||(__fsL103941._it&&x!==__fsL103941._it))return;
    if(__fsL103941.type==="waiter-wait"){x.waitCall=__fsL103941._on;if(__fsL103941._on)x.called=false}
    else{x.called=true;x.waitCall=false}});
   __fsL103941._done(__fsL103941._wt.name+(__fsL103941.type==="waiter-wait"?(__fsL103941._on?" 已等叫":" 已取消等叫"):" 已叫起")
    +(__fsL103941._it?" "+__fsL103941._it.name:""));return {__r:1,v:undefined};}
}
function __fsc103961(__fsL103941){
if(__fsL103941.type==="waiter-move"){var __fso103954=__fsc103952(__fsL103941);if(!__fso103954)__fso103954=__fsc103953(__fsL103941);if(__fso103954&&(__fso103954.__r||__fso103954.__b||__fso103954.__c))return __fso103954;}
if(__fsL103941.type==="waiter-checkout-record"){
   __fsL103941._wt.waiterPaid={method:String(kdsLanField(__fsL103941.e,["method"])||"cash"),
    amount:+kdsLanField(__fsL103941.e,["amount"])||0,payable:+kdsLanField(__fsL103941.e,["payable"])||0,
    discount_pct:+kdsLanField(__fsL103941.e,["discount_pct"])||100,
    received:+kdsLanField(__fsL103941.e,["received"])||0,emp:__fsL103941._emp,at:Date.now()};
   __fsL103941._done(__fsL103941._wt.name+" 服务员"+(__fsL103941._wt.waiterPaid.method==="scan"?"扫码":"现金")+"记账 "
    +__fsL103941._wt.waiterPaid.payable.toFixed(2)
    +(__fsL103941._wt.waiterPaid.discount_pct<100?"（"+(__fsL103941._wt.waiterPaid.discount_pct/10)+"折）":"")
    +"，请在收银确认结账");return {__r:1,v:undefined};}
}
function __fsc103962(__fsL103941){
if(__fsL103941.type==="waiter-paid"){
   if(typeof toast==="function")toast(__fsL103941._wt.name+" 已收款 "
    +(((+kdsLanField(__fsL103941.e,["amount_fen"]))||0)/100).toFixed(2)+"，请在收银确认结账");
   return {__r:1,v:undefined};}
return {__r:1,v:undefined};
}
function __fsc103964(__fsL103941){
if(!__fsL103941.e||typeof __fsL103941.e!=="object")return {__r:1,v:undefined};
__fsL103941.type=(String(__fsL103941.e.type||kdsLanField(__fsL103941.e,["event","kind"])||"").toLowerCase()
  .replace(/[_.]/g,"-"));
if(__fsL103941.type==="pair-request"||__fsL103941.type==="pairrequest"||__fsL103941.type==="device-pair")return {__r:1,v:undefined};
__fsL103941.evId=(String(kdsLanField(__fsL103941.e,["client_event_id","event_id","eventId","seq","id"])||""));
if(!__fsL103941.evId)__fsL103941.evId="lan-"+Date.now()+"-"+(++_kdsLanSeq)+"-"+
  Math.random().toString(36).slice(2,8);
}
function __fsc103965(__fsL103941){
if(__fsL103941.type==="item-status"||__fsL103941.type==="itemstatus"){
  __fsL103941.st=(String(kdsLanField(__fsL103941.e,["status","action","state"])||"").toLowerCase());
  __fsL103941.action=((__fsL103941.st==="done"||__fsL103941.st==="served")?"done":__fsL103941.st==="cooking"?"cooking":
   (__fsL103941.st==="returned"||__fsL103941.st==="return")?"return":
   (__fsL103941.st==="pending"||__fsL103941.st==="undo")?"undo":"");
  if(!__fsL103941.action)return {__r:1,v:undefined};
  __fsL103941.itemKey=(String(kdsLanField(__fsL103941.e,["client_item_id","clientItemId","itemKey","item_key","key"])||""));
  kdsApplyStatus({actions:[{id:"kds-lan-"+__fsL103941.evId,
   tableId:kdsLanTableId(__fsL103941.e,__fsL103941.itemKey),itemKey:__fsL103941.itemKey,action:__fsL103941.action}]});return {__r:1,v:undefined};}
}
function __fsc103966(__fsL103941){
if(__fsL103941.type.indexOf("waiter-")===0){var __fso103963=__fsc103955(__fsL103941);if(!__fso103963)__fso103963=__fsc103956(__fsL103941);if(!__fso103963)__fso103963=__fsc103957(__fsL103941);if(!__fso103963)__fso103963=__fsc103958(__fsL103941);if(!__fso103963)__fso103963=__fsc103959(__fsL103941);if(!__fso103963)__fso103963=__fsc103960(__fsL103941);if(!__fso103963)__fso103963=__fsc103961(__fsL103941);if(!__fso103963)__fso103963=__fsc103962(__fsL103941);if(__fso103963&&(__fso103963.__r||__fso103963.__b||__fso103963.__c))return __fso103963;}
}
function __fsc103967(__fsL103941){
if(__fsL103941.type==="urge"||__fsL103941.type==="order-urge"||__fsL103941.type==="urge-order"){
  /* kdsApplyStatus 的 urge: 该桌已送厨菜品 urged=true + toast 催菜 + 保存刷新 */
  kdsApplyStatus({actions:[{id:"kds-lan-"+__fsL103941.evId,
   tableId:kdsLanTableId(__fsL103941.e,""),action:"urge"}]});return {__r:1,v:undefined};}
}
function kdsLanHandleEvent(e){var __fsL103941={__this:this,__args:arguments};__fsL103941.e=e;var __hs=[__fsc103964,__fsc103965,__fsc103966,__fsc103967];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103941);if(__o&&__o.__r)return __o.v}}
/* KDS事件两阶段: pollEvents claim 后, 处理成功 ack、失败 release,
   按 event.id 幂等(已处理重投只 ack 不重处理)。
   桥方法名待与主进程组对齐: 优先 ackEvents/releaseEvents(批量),
   兼容 ackEvent/releaseEvent/ack/release; payload [{id,claim_id}] */
function kdsLanEventId(e){
 if(!e||typeof e!=="object")return "";
 var v=e.id!=null?e.id:(e.event_id!=null?e.event_id
  :(e.client_event_id!=null?e.client_event_id
  :(e.eventId!=null?e.eventId:e.seq)));
 return v==null?"":String(v)}
function kdsLanClaimId(e){
 if(!e||typeof e!=="object")return "";
 var v=e.claim_id!=null?e.claim_id:e.claimId;
 return v==null?"":String(v)}
function kdsLanAckRelease(b,kind,refs){
 if(!refs.length)return;
 var names=kind==="ack"
  ?["ackEvents","ackEvent","ack","ackClaim"]
  :["releaseEvents","releaseEvent","release","releaseClaim"];
 for(var i=0;i<names.length;i++){
  if(typeof b[names[i]]==="function"){
   try{var r=b[names[i]](refs);
    if(r&&typeof r.catch==="function")r.catch(function(){});
   }catch(e){}
   return}}}
function __fsc103969(__fsL103968){
Promise.resolve(__fsL103968.b.pollEvents()).then(function(d){
   var list=Array.isArray(d)?d:(d&&Array.isArray(d.events))?d.events:
    (d&&Array.isArray(d.items))?d.items:[];
   var seen={};try{seen=JSON.parse(
    localStorage.getItem("dscj_kds_event_seen")||"{}")}catch(e){}
   var ackRefs=[],relRefs=[],seenChanged=false;
   list.forEach(function(e){
    var evId=kdsLanEventId(e);
    var ref={id:evId,claim_id:kdsLanClaimId(e)};
    if(evId&&seen[evId]){ackRefs.push(ref);return}
    try{kdsLanHandleEvent(e);
     if(evId){seen[evId]=Date.now();seenChanged=true}
     ackRefs.push(ref)}
    catch(err){relRefs.push(ref)}});
   if(seenChanged){
    var _ks=Object.keys(seen);
    if(_ks.length>1000)_ks.slice(0,_ks.length-1000)
     .forEach(function(k){delete seen[k]});
    try{localStorage.setItem("dscj_kds_event_seen",
     JSON.stringify(seen))}catch(e){}}
   kdsLanAckRelease(__fsL103968.b,"ack",ackRefs);
   kdsLanAckRelease(__fsL103968.b,"release",relRefs);
  }).catch(function(){}).then(function(){_kdsLanPollBusy=false});
}
function __fsc103972(__fsL103968){
_kdsLanPollBusy=false
}
function __fsc103974(__fsL103968){
__fsL103968.b=(kdsLanBridge());
if(!__fsL103968.b||_kdsLanPollBusy)return {__r:1,v:undefined};
_kdsLanPollBusy=true;
try{var __fso103970=__fsc103969(__fsL103968);if(__fso103970&&(__fso103970.__r||__fso103970.__b||__fso103970.__c))return __fso103970;}catch(__fse103971){__fsL103968.e=__fse103971;var __fso103973=__fsc103972(__fsL103968);if(__fso103973&&(__fso103973.__r||__fso103973.__b||__fso103973.__c))return __fso103973;}
}
function kdsLanPoll(){var __fsL103968={__this:this,__args:arguments};var __hs=[__fsc103974];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103968);if(__o&&__o.__r)return __o.v}}
setInterval(function(){kdsLanPush()},3000);
setInterval(function(){kdsLanPoll()},500);
var SYNC_BIG_BUCKETS={members:64,bills:128,memberLedger:128,stockLedger:64};
