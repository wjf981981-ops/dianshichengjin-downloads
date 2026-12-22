/* split-deep2: modules/staff/02-login-cloud-kds.js 第597-952行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function kdsEventSync(doc){
 /* 事件通道: 每桌一单 client_order_id=tbl-桌id, 菜 client_item_id=菜key;
    内容变化才推, event_id 带内容哈希重试幂等; 桌清掉推 order.checkout */
 var meta=syncMeta(),sent=meta._kdsEv||{},events=[],nowIds={};
 (doc.tickets||[]).forEach(function(tk){
  var oid=tk.id;nowIds[oid]=1;
  var ev={client_event_id:"",type:"order.submit",
   order:{client_order_id:oid,table_no:tk.tableName,tableId:tk.tableId,
    tableName:tk.tableName,people:tk.people,openedAt:tk.openedAt,source:tk.source,status:"open"},
   items:(tk.items||[]).map(function(i){return{client_item_id:i.key,station:i.station,
    name:i.name,qty:i.qty,note:i.note,cat:i.cat,dishId:i.dishId,urged:!!i.urged,
    status:i.returned?"returned":i.done?"done":i.cooking?"cooking":"pending"}})};
  var h=syncHash(JSON.stringify(ev));
  if(sent[oid]!==h){ev.client_event_id="kds-"+cloudDeviceId()+"-"+oid+"-"+h;
   events.push(ev);sent[oid]=h}});
 Object.keys(sent).forEach(function(oid){
  if(!nowIds[oid]){events.push({client_event_id:"kds-"+cloudDeviceId()+"-"+oid+"-checkout-"+sent[oid],
    type:"order.checkout",order:{client_order_id:oid,status:"checked_out"},items:[]});
   delete sent[oid]}});
 var chain=Promise.resolve();
 for(var ei=0;ei<events.length;ei+=50){(function(batch){
  chain=chain.then(function(){return cloudReq("/api/kds/push",
   {relay:true,method:"POST",body:{events:batch}})})})(events.slice(ei,ei+50))}
 chain=chain.then(function(){var m2=syncMeta();m2._kdsEv=sent;syncSaveMeta(m2)});
 return chain.then(function(){
  var since=0;try{since=+localStorage.getItem("dscj_kds_ev_cursor")||0}catch(e){}
  return cloudReq("/api/kds/pull?since="+since,{relay:true})})
 .then(function(d){
  var actions=[];
  (d.items||[]).forEach(function(e){
   var data=e.data||{};
   if(e.type==="item.status"){
    var tableId=String(e.client_order_id||"").replace(/^tbl-/,"");
    actions.push({id:e.client_event_id||("ev"+e.seq),tableId:tableId,
     itemKey:e.client_item_id,
     action:data.status==="done"||data.status==="served"?"done":
      data.status==="cooking"?"cooking":data.status==="returned"?"return":"undo"})}
   else if(e.type==="order.urge"){
    var o=data.order||{};
    actions.push({id:e.client_event_id||("ev"+e.seq),
     tableId:o.tableId||String(e.client_order_id||"").replace(/^tbl-/,""),action:"urge"})}});
  if(actions.length)kdsApplyStatus({actions:actions});
  try{localStorage.setItem("dscj_kds_ev_cursor",String(d.cursor||since))}catch(e){}})}
var _kdsBusy=false;
function kdsSync(){
 if(testMode||_kdsBusy||!cloudToken()||!window.S)return;
 _kdsBusy=true;
 var doc=buildKdsDoc();S.kds=doc;
 var meta=syncMeta(),payload=JSON.stringify(doc),h=syncHash(payload);
 var m=meta.kds||{version:0,hash:""};var docs=[];
 if(m.hash!==h){m={version:(m.version||0)+1,hash:h,updated_at:Math.floor(Date.now()/1000)};
  docs.push({key:"kds",version:m.version,updated_at:m.updated_at,payload:doc})}
 var since=0;try{since=+localStorage.getItem("dscj_sync_cursor")||0}catch(e){}
 var chain=docs.length?cloudReq("/api/sync/push",{relay:true,method:"POST",
   body:{device_id:cloudDeviceId(),docs:docs}}):Promise.resolve();
 chain.then(function(d){if(docs.length){var mm=syncMeta();
   mm.kds={version:docs[0].version,hash:h,updated_at:docs[0].updated_at};syncSaveMeta(mm)}
  return cloudReq("/api/sync/pull?since="+since,{relay:true})})
 .then(function(d){(d.docs||[]).forEach(function(doc2){
   if(doc2.key==="kds_status"&&doc2.device_id!==cloudDeviceId())kdsApplyStatus(doc2.payload)});
  try{localStorage.setItem("dscj_sync_cursor",String(d.cursor||since))}catch(e){}})
 .then(function(){return kdsEventSync(doc)})
 .catch(function(){}).then(function(){_kdsBusy=false})}
setInterval(function(){kdsSync()},6000);
/* ---------- KDS局域网自动发现（桌面主进程桥 window.dscjKdsLan，网页版无桥静默跳过） ----------
   员工号登录即进，无需收银主机确认：本机每3秒推订单快照；
   KDS划单/退菜/催菜经 pollEvents 回写，复用 kdsApplyStatus。
   setState/pollEvents 语义：主进程写入/读取收银同一 SQLite 库的 kds 表，KDS 与收银共用一库。 */
var _kdsLanPollBusy=false,_kdsLanSeq=0;
function kdsLanBridge(){try{var b=window.dscjKdsLan;
 return (b&&typeof b.setState==="function"&&typeof b.pollEvents==="function")?b:null}catch(e){return null}}
function kdsLanPush(){
 var b=kdsLanBridge();if(!b||!window.S)return;
 try{
  var doc=buildKdsDoc();
  var orders=(doc.tickets||[]).map(function(tk){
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
    items:items}});
  var employees=[];
  try{var _people=(typeof cxEnsure==="function"&&cxEnsure().people)||[];
   if(typeof empNoEnsure==="function")empNoEnsure(_people);
   employees=_people.map(function(p){
    if(p.kdsPin)kdsPinSetFor(p,p.kdsPin); /* 旧明文当场转验证器, 不再外送 */
    var _ver=_kdsPinVerifiers[String(p.empNo||"")]||_kdsPinVerifiers["id:"+p.id]||null;
    return{emp_no:p.empNo||"",name:p.name||"",title:p.title||"",dept:p.dept||"",
     disabled:p.disabled?1:0,
     kds_pin_set:p.kdsPinSet?1:0,
     kds_login_salt:_ver?_ver.salt:"",kds_login_key:_ver?_ver.key:""}})}catch(e){employees=[]}
  var _wemp=[];
  try{_wemp=_people.filter(function(p){return !p.disabled}).map(function(p){var _r=(typeof personRole==="function")?personRole(p):null;
   var _lim={};function _take(src){if(!src)return;
    ["discMin","discAmt","roundAmt"].forEach(function(k){
     var v=(typeof limNum==="function")?limNum(src[k]):null;if(v!=null)_lim[k]=v})}
   _take(_r&&_r.limits);_take(p);
   var _pp=(_r&&_r.perms)||{};
   return{emp_no:p.empNo||"",name:p.name||"",title:p.title||"",
    perms:{order:!!_pp.op_order,checkout:!!_pp.op_checkout,returnDish:!!_pp.op_returnDish,
     discount:!!_pp.op_discount,giftDish:!!_pp.op_giftDish,freeBill:!!_pp.op_freeBill},
    limits:_lim,areas:Array.isArray(p.waiterAreas)?p.waiterAreas:[],
    tables:Array.isArray(p.waiterTables)?p.waiterTables:[]}})}catch(e){_wemp=[]}
  var _ws={mode:(S.store&&S.store.mode)||"",
   noteGroups:(typeof noteGroups==="function")?noteGroups():[],
   employees:_wemp,
   tables:(S.tables||[]).map(function(t){var _amt=(t.order||[]).reduce(function(a,i){
     return a+((i.status==="returned"||i.gift)?0:(+i.price||0)*(+i.qty||0))},0);
   return{id:t.id,name:t.name,area:t.area||"",status:t.status||"free",people:t.people||0,
    seats:t.seats||0,waiter:t.waiter||"",openedAt:t.openedAt||"",openedAtISO:t.openedAtISO||"",
    waiterPaid:t.waiterPaid||null,amount:Math.round(_amt*100)/100,
    items:(t.order||[]).map(function(i){return{key:i.key,name:i.name,qty:i.qty,price:+i.price||0,
     note:i.note||"",status:i.gift?"gift":(i.status||"new"),waitCall:!!i.waitCall,called:!!i.called,
     urged:!!i.urged,kdsDone:!!i.kdsDone,kdsCooking:!!i.kdsCooking,
     returnReason:i.returnReason||"",fee:!!(i.tableware||i.buffet||i.buffetOver||i.tea||i.seasoning)}})}}),
   cats:(S.cats||[]).map(function(c){return typeof c==="string"?c:(c.name||"")}).filter(Boolean),
   dishes:(S.dishes||[]).map(function(d){return{id:d.id,name:d.name,cat:d.cat||"",price:+d.price||0,
    soldout:!!(d.soldout||d.soldOut),stock:(d.stock==null?null:+d.stock),
    specSmall:+d.specSmall||0,specMid:+d.specMid||0,specLarge:+d.specLarge||0,
    taste:d.taste||"",method:d.method||"",weighed:!!d.weighed,unit:d.unit||"",
    py:(typeof pyOf==="function"?pyOf(d.name):""),
    pyIni:(typeof pyInitials==="function"?pyInitials(d.name):"")}})};
  var r=b.setState({store_name:(S.store&&S.store.name)||"",
   pos_id:(typeof cloudDeviceId==="function"?cloudDeviceId():"pc"),orders:orders,
   employees:employees,waiter_snapshot:_ws});
  if(r&&typeof r.catch==="function")r.catch(function(){});
 }catch(e){}}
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
function kdsLanHandleEvent(e){
 if(!e||typeof e!=="object")return;
 var type=String(e.type||kdsLanField(e,["event","kind"])||"").toLowerCase()
  .replace(/[_.]/g,"-");
 if(type==="pair-request"||type==="pairrequest"||type==="device-pair")return;
 var evId=String(kdsLanField(e,["client_event_id","event_id","eventId","seq","id"])||"");
 if(!evId)evId="lan-"+Date.now()+"-"+(++_kdsLanSeq)+"-"+
  Math.random().toString(36).slice(2,8);
 if(type==="item-status"||type==="itemstatus"){
  var st=String(kdsLanField(e,["status","action","state"])||"").toLowerCase();
  var action=(st==="done"||st==="served")?"done":st==="cooking"?"cooking":
   (st==="returned"||st==="return")?"return":
   (st==="pending"||st==="undo")?"undo":"";
  if(!action)return;
  var itemKey=String(kdsLanField(e,["client_item_id","clientItemId","itemKey","item_key","key"])||"");
  kdsApplyStatus({actions:[{id:"kds-lan-"+evId,
   tableId:kdsLanTableId(e,itemKey),itemKey:itemKey,action:action}]});return}
 if(type.indexOf("waiter-")===0){
  var _opId=String(kdsLanField(e,["op_id"])||"");
  if(_opId){var _seen={};try{_seen=JSON.parse(localStorage.getItem("dscj_waiter_seen")||"{}")}catch(_e){}
   if(_seen[_opId])return;_seen[_opId]=Date.now();
   var _sk=Object.keys(_seen);if(_sk.length>500)_sk.slice(0,_sk.length-500).forEach(function(k){delete _seen[k]});
   try{localStorage.setItem("dscj_waiter_seen",JSON.stringify(_seen))}catch(_e){}}
  var _wt=(S.tables||[]).find(function(x){return x.id===kdsLanTableId(e,"")});
  if(!_wt)return;
  var _emp=String(kdsLanField(e,["emp_name"])||"服务员");
  var _done=function(msg){if(typeof save==="function")save();
   if(typeof render==="function")render();
   if(msg&&typeof toast==="function")toast(msg)};
  if(type==="waiter-order"){
   var _items=(e.items||(e.data&&e.data.items)||[]);
   var _ppl=parseInt(kdsLanField(e,["people"]),10)||0;
   if(_wt.status!=="busy"){_wt.status="busy";_wt.people=_ppl||_wt.people||1;
    _wt.waiter=_wt.waiter||_emp;_wt.openedAt=typeof nowT==="function"?nowT():"";
    _wt.openedAtISO=new Date().toISOString();delete _wt.waiterPaid}
   else if(_ppl&&!_wt.people)_wt.people=_ppl;
   var _onote=String(kdsLanField(e,["order_note"])||"");
   _wt.sendSeq=(_wt.sendSeq||0)+1;
   var _pushed=[];
   _items.forEach(function(it){
    if((_wt.order||[]).some(function(x){return it.key&&x.key===it.key}))return;
    var _d=(S.dishes||[]).find(function(x){return x.id===it.dishId})||{};
    _wt.order=_wt.order||[];
    _wt.order.push({key:it.key||("waiter-"+evId+"-"+Math.random().toString(36).slice(2,7)),
     dishId:it.dishId||"",name:it.name||_d.name||"",price:+it.price||+_d.price||0,qty:+it.qty||1,
     cat:it.cat||_d.cat||"",note:[it.note||"",_onote?("整单:"+_onote):""].filter(Boolean).join(" "),
     status:"sent",sentAt:typeof nowT==="function"?nowT():"",sendBatch:_wt.sendSeq,
     waitCall:!!it.waitCall,source:"服务员点餐"});
    _pushed.push(_wt.order[_wt.order.length-1])});
   if(typeof printKitchenTickets==="function"&&_pushed.length)
    try{printKitchenTickets(_wt,_pushed)}catch(_e){}
   if(typeof opLog==="function")opLog(_emp,"服务员","点菜",_wt.name,
    _items.reduce(function(a,i){return a+(+i.price||0)*(+i.qty||0)},0),
    "服务员送单 "+_items.map(function(i){return i.name+"x"+i.qty}).join("、"));
   _done(_wt.name+" 服务员送单 "+_items.length+" 道");return}
  if(type==="waiter-open"){
   var _op=parseInt(kdsLanField(e,["people"]),10)||1;
   if(_wt.status!=="busy"){_wt.status="busy";_wt.openedAt=typeof nowT==="function"?nowT():"";
    _wt.openedAtISO=new Date().toISOString();delete _wt.waiterPaid}
   _wt.people=_op;if(!_wt.waiter)_wt.waiter=_emp;
   if(typeof setTablePeople==="function")try{setTablePeople(_wt,_op)}catch(_e){}
   _done(_wt.name+" 已开台 "+_op+" 人（"+_emp+"）");return}
  var _ik=String(kdsLanField(e,["item_key"])||"");
  var _it=_ik?(_wt.order||[]).filter(function(x){return x.key===_ik})[0]:null;
  if(type==="waiter-delete-new"){
   if(_it&&_it.status==="new"){_wt.order=_wt.order.filter(function(x){return x!==_it});
    _done(_wt.name+" 已删未落单 "+_it.name)}return}
  if(type==="waiter-return"){
   if(!_it||_it.status==="returned")return;
   var _rq=parseInt(kdsLanField(e,["qty"]),10)||0;
   var _reason=String(kdsLanField(e,["reason"])||"");
   var _origQty=_it.qty||1;
   var _retQty=_rq>0?Math.min(_rq,_origQty):_origQty;
   var _printItem=_it;
   if(_retQty<_origQty){
    var _rc=Object.assign({},_it,{key:_it.key+"-ret-"+Date.now(),
     qty:_retQty,status:"returned",returnReason:_reason});
    /* 送单扣料快照按退菜比例拆两份独立数组, 防退1回全份料/共享引用 */
    if(Array.isArray(_it._stkMoves)){
     var _split=function(m,f){var c=JSON.parse(JSON.stringify(m));
      c.qty=Math.round((m.qty||0)*f*1000)/1000;
      c.restored=Math.round((m.restored||0)*f*1000)/1000;return c};
     _rc._stkMoves=_it._stkMoves.map(function(m){return _split(m,_retQty/_origQty)});
     _it._stkMoves=_it._stkMoves.map(function(m){return _split(m,(_origQty-_retQty)/_origQty)})}
    _rc.returnedQty=_retQty;
    _it.returnedQty=Math.round(((_it.returnedQty||0)+_retQty)*1000)/1000;
    _it.qty-=_retQty;_wt.order.push(_rc);_printItem=_rc}
   else{_it.status="returned";_it.returnReason=_reason;
    _it.returnedQty=Math.round(((_it.returnedQty||0)+_retQty)*1000)/1000}
   if(typeof opLog==="function")opLog(_emp,"服务员","退菜",_wt.name,
    _it.price*_retQty,"退"+_it.name+" x"+_retQty+(_reason?"（"+_reason+"）":""));
   var _rtc=(typeof ensureTicketCfg==="function")?ensureTicketCfg("return"):null;
   if(_rtc&&_rtc.enabled&&_rtc.autoPrint&&typeof enqueuePrint==="function"
    &&typeof kitchenTicketText==="function")
    printStationTickets(_wt,[_printItem],"return","退菜单",
     _reason?"退菜原因："+_reason:"");
   _done(_wt.name+" 退菜 "+_it.name+(_reason?"（"+_reason+"）":""));return}
  if(type==="waiter-urge"){
   (_wt.order||[]).forEach(function(x){
    if(x.status==="sent"&&(!_it||x===_it))x.urged=true});
   var _utc=(typeof ensureTicketCfg==="function")?ensureTicketCfg("urge"):null;
   if(_utc&&_utc.enabled&&_utc.autoPrint&&typeof enqueuePrint==="function"
    &&typeof kitchenTicketText==="function")
    printStationTickets(_wt,_it?[_it]:(_wt.order||[]).filter(function(x){return x.status==="sent"}),"urge","催菜单");
   _done(_wt.name+" 催菜"+(_it?" "+_it.name:"")+"（"+_emp+"）");return}
  if(type==="waiter-wait"||type==="waiter-call"){
   var _on=e.on!==false&&kdsLanField(e,["on"])!==false;
   (_wt.order||[]).forEach(function(x){
    if(x.status==="returned"||(_it&&x!==_it))return;
    if(type==="waiter-wait"){x.waitCall=_on;if(_on)x.called=false}
    else{x.called=true;x.waitCall=false}});
   _done(_wt.name+(type==="waiter-wait"?(_on?" 已等叫":" 已取消等叫"):" 已叫起")
    +(_it?" "+_it.name:""));return}
  if(type==="waiter-move"){
   var _dest=(S.tables||[]).find(function(x){
    return x.id===String(kdsLanField(e,["to_table_id"])||"")});
   if(!_dest||_dest.status!=="free"||_dest.link||_dest.locked
    ||_wt.status!=="busy"||_wt.link){if(typeof toast==="function")
     toast("换台失败：目标桌不是空闲桌（已结账待清台/已预订/已占用）");return}
   _dest.order=(_dest.order||[]).concat(_wt.order||[]);
   if(typeof repairOrderKeys==="function")repairOrderKeys(_dest.order);
   _dest.status="busy";_dest.people=_wt.people;_dest.waiter=_wt.waiter||_emp;
   _dest.openedAt=_wt.openedAt;_dest.openedAtISO=_wt.openedAtISO||"";
   _dest.deposit=(_dest.deposit||0)+(_wt.deposit||0);
   if(_wt.deposit>0)depositTransferLedger(_wt,_dest,_wt.deposit,"服务员换台押金转桌");
   if(!_dest.memberId&&_wt.memberId)_dest.memberId=_wt.memberId;
   _dest.memberOwners=(typeof mergeOwnersInto==="function")
    ?mergeOwnersInto(_dest,_wt):(_wt.memberOwners||[]);
   _wt.order=[];_wt.status="free";_wt.people=0;_wt.deposit=0;_wt.memberId="";_wt.memberOwners=[];
   _wt.waiter="";_wt.openedAt="";_wt.openedAtISO="";delete _wt.waiterPaid;
   if(typeof log==="function")log("转台",_wt.name+" → "+_dest.name+"（服务员"+_emp+"）");
   _done("已换台 "+_wt.name+" → "+_dest.name);return}
  if(type==="waiter-checkout-record"){
   _wt.waiterPaid={method:String(kdsLanField(e,["method"])||"cash"),
    amount:+kdsLanField(e,["amount"])||0,payable:+kdsLanField(e,["payable"])||0,
    discount_pct:+kdsLanField(e,["discount_pct"])||100,
    received:+kdsLanField(e,["received"])||0,emp:_emp,at:Date.now()};
   _done(_wt.name+" 服务员"+(_wt.waiterPaid.method==="scan"?"扫码":"现金")+"记账 "
    +_wt.waiterPaid.payable.toFixed(2)
    +(_wt.waiterPaid.discount_pct<100?"（"+(_wt.waiterPaid.discount_pct/10)+"折）":"")
    +"，请在收银确认结账");return}
  if(type==="waiter-paid"){
   if(typeof toast==="function")toast(_wt.name+" 已收款 "
    +(((+kdsLanField(e,["amount_fen"]))||0)/100).toFixed(2)+"，请在收银确认结账");
   return}
  return}
 if(type==="urge"||type==="order-urge"||type==="urge-order"){
  /* kdsApplyStatus 的 urge: 该桌已送厨菜品 urged=true + toast 催菜 + 保存刷新 */
  kdsApplyStatus({actions:[{id:"kds-lan-"+evId,
   tableId:kdsLanTableId(e,""),action:"urge"}]});return}}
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
function kdsLanPoll(){
 var b=kdsLanBridge();if(!b||_kdsLanPollBusy)return;
 _kdsLanPollBusy=true;
 try{
  Promise.resolve(b.pollEvents()).then(function(d){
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
   kdsLanAckRelease(b,"ack",ackRefs);
   kdsLanAckRelease(b,"release",relRefs);
  }).catch(function(){}).then(function(){_kdsLanPollBusy=false});
 }catch(e){_kdsLanPollBusy=false}}
setInterval(function(){kdsLanPush()},3000);
setInterval(function(){kdsLanPoll()},500);
var SYNC_BIG_BUCKETS={members:64,bills:128,memberLedger:128,stockLedger:64};
