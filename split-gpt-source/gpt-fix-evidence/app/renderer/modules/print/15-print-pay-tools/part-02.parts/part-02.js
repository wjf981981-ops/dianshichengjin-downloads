function __fsc105015(__fsL105007){
if(__fsL105007.__up.__up.c.signType==="md5"&&!payLocalSecret(__fsL105007.__up.__up.c)&&__fsL105007.d.sign&&!(window.dscjPay&&dscjPay.verify))
    throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对");
return {__r:1,v:(__fsL105007.d)};
}
function __fsd105012(Lup,__this,__args,t){var __fsL105007={__up:Lup,__this:__this,__args:__args};__fsL105007.t=t;var __hs=[__fsc105013,__fsc105014,__fsc105015];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105007);if(__o&&__o.__r)return __o.v}}
function __fsp105011(__fsL105007){return (function (t){return __fsd105012(__fsL105007,this,arguments,t)})}
function __fsc105016(__fsL105007){
clearTimeout(__fsL105007.__up.timer);
return {__r:1,v:((__fsL105007.r.text()).then(__fsp105011(__fsL105007)))};
}
function __fsd105010(Lup,__this,__args,r){var __fsL105007={__up:Lup,__this:__this,__args:__args};__fsL105007.r=r;var __hs=[__fsc105016];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105007);if(__o&&__o.__r)return __o.v}}
function __fsp105009(__fsL105007){return (function (r){return __fsd105010(__fsL105007,this,arguments,r)})}
function __fsp105008(__fsL105007){return ((fetch(__fsL105007.url+__fsL105007.path,{method:"POST",
  headers:{"Content-Type":"application/json"},
  signal:__fsL105007.ctrl?__fsL105007.ctrl.signal:undefined,body:JSON.stringify(__fsL105007.payload)})).then(__fsp105009(__fsL105007)))}
function __fsp105017(__fsL105007){return (function(e){clearTimeout(__fsL105007.timer);
  if(e.name==="AbortError")throw new Error("支付接口超时，检查网络后重试");
  if(e instanceof TypeError)
   throw new Error("支付接口连不上，检查接口地址和网络");
  throw e})}
function __fsc105018(__fsL105007){
__fsL105007.ctrl=(window.AbortController?new AbortController():null);
__fsL105007.timer=(setTimeout(function(){if(__fsL105007.ctrl)__fsL105007.ctrl.abort()},15000));
return {__r:1,v:(__fsp105008(__fsL105007).catch(__fsp105017(__fsL105007)))};
}
function payReqSend(url,path,payload,c){var __fsL105007={__this:this,__args:arguments};__fsL105007.url=url;__fsL105007.path=path;__fsL105007.payload=payload;__fsL105007.c=c;var __hs=[__fsc105018];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105007);if(__o&&__o.__r)return __o.v}}
function payRecordAdd(rec){
 ensurePayCfg();
 var r=Object.assign({id:uid("pay"),time:localToday()+" "+nowT(),
  bizDate:today()},rec);
 S.payRecords.unshift(r);
 /* 未完成永不截断(待支付/待查单/已支付未记账/异常待核对, 补单靠它);
    已完成主表留最新200, 更旧归档不删(审计新51) */
 var _pend=["待支付","待查单","已支付未记账","金额异常待核对","单号异常待核对","退款待确认"];
 var _keep=S.payRecords.filter(function(x){return _pend.indexOf(x.status)>=0});
 var _rest=S.payRecords.filter(function(x){return _keep.indexOf(x)<0});
 if(_rest.length>200){
  var _over=_rest.splice(200);
  if(!Array.isArray(S.payRecordsArchive))S.payRecordsArchive=[];
  var _seen={};S.payRecordsArchive.forEach(function(x){
   if(x&&x.id!=null)_seen[x.id]=1});
  _over.reverse().forEach(function(x){
   if(x&&x.id!=null&&_seen[x.id])return;
   if(x&&x.id!=null)_seen[x.id]=1;S.payRecordsArchive.push(x)})}
 S.payRecords=_keep.concat(_rest);
 save();return r}
function payRecordUpdate(outTradeNo,patch){
 ensurePayCfg();var r=payRecordsAll().filter(function(x){
  return x.outTradeNo===outTradeNo})[0];
 if(r)Object.assign(r,patch||{});save();return r}
function payResponseFen(d){
 if(!d)return null;
 var v=d.amountFen!=null?d.amountFen:d.totalFen!=null?d.totalFen
  :d.payAmountFen!=null?d.payAmountFen:null;
 if(v!=null&&isFinite(+v))return Math.round(+v);
 v=d.amount!=null?d.amount:d.totalAmount!=null?d.totalAmount
  :d.payAmount!=null?d.payAmount:null;
 if(v!=null&&isFinite(+v))return Math.round(+v*100);
 return null}
function coSetPayFrozen(on){
 var box=document.getElementById("modalBox");if(!box)return;
 box.querySelectorAll("input,select,button").forEach(function(el){
  if(el.closest&&el.closest("#co-pay-panel"))return;
  if(on){if(el.dataset.payFrozen==null)el.dataset.payFrozen=el.disabled?"1":"0";
   el.disabled=true}
  else if(el.dataset.payFrozen!=null){
   el.disabled=el.dataset.payFrozen==="1";delete el.dataset.payFrozen}})}
function coPayNoteUpdate(){
 var note=$("#co-pay-note"),btn=$("#co-confirm-btn");
 if(!note||!co)return;
 var online=isOnlinePayMethod(co.method),c=ensurePayCfg();
 if(online&&payReady()){
  note.innerHTML="微信/支付宝扫码：确认后扫客人付款码，或出示收款码，<b>付款成功才结账</b>。";
  if(btn)btn.innerHTML="发起真支付收款 <small>Enter</small>"}
 else if(online){
  note.innerHTML="微信/支付宝：确认后按<b>线下已收款</b>记账。";
  if(btn)btn.innerHTML="确认收款并打印结账单 <small>Enter</small>"}
 else{note.textContent="";
  if(btn)btn.innerHTML="确认收款并打印结账单 <small>Enter</small>"}}
function finishCheckout(){
 if(dbUnavailableBlock())return;
 if(!co||co._done||co._finishing)return;
 co._finishing=true;
 try{return finishCheckoutInner()}finally{if(co)co._finishing=false}}
function __fsc105020(__fsL105019){
if(co&&(co._payClosing||co._payCancelWanted)){
  toast("正在关单确认，确认前先别改其他支付方式结账");return {__r:1,v:undefined};}
if(co&&co._payOrder&&!co._payVerified){
  toast("已有真支付单，先查付款状态或取消支付关单确认，再结账");return {__r:1,v:undefined};}
__fsL105019.c=(coCalc());
__fsL105019._badItem=(__fsL105019.c.items.filter(function(i){return i.status!=="returned"
   &&(!(i.qty>0)||i.qty>9999||!(i.price>=0)||i.price>1000000)})[0]);
if(__fsL105019._badItem){toast("菜品数量或价格不对（"+__fsL105019._badItem.name+" ×"+__fsL105019._badItem.qty
   +"），改对再结账");return {__r:1,v:undefined};}
}
function __fsc105021(__fsL105019){
if(!(__fsL105019.c.payable>=0)||__fsL105019.c.payable>10000000){
  toast("应收金额异常（"+money(__fsL105019.c.payable)+"），超过单笔上限，核对订单再结账");return {__r:1,v:undefined};}
if(co._payVerified){finishCheckoutNow();return {__r:1,v:undefined};}
if(__fsL105019.c.comboOn&&payReady()&&__fsL105019.c.comboPays.some(function(x){
   return isOnlinePayMethod(x.method)})){
  toast("真支付已开通，组合支付里的微信/支付宝不能按线下记账。改单笔真支付，或组合里只用现金/刷卡/签单");return {__r:1,v:undefined};}
if(__fsL105019.c.comboOn||co.method==="免单"||co.method==="挂账"||co.method==="签单"){
  finishCheckoutNow();return {__r:1,v:undefined};}
}
function __fsc105022(__fsL105019){
if(isOnlinePayMethod(co.method)&&payReady()&&!co._payVerified
  &&__fsL105019.c.payable>0){startRealPay();return {__r:1,v:undefined};}
finishCheckoutNow()
}
function finishCheckoutInner(){var __fsL105019={__this:this,__args:arguments};var __hs=[__fsc105020,__fsc105021,__fsc105022];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105019);if(__o&&__o.__r)return __o.v}}
var _payPollTimer=null;
function payPanelStatus(msg,isErr){
 var el=$("#co-pay-status");
 if(el){el.innerHTML=esc(msg);
  el.style.color=isErr?"#c93b32":""}}
function startRealPay(){
 if(!co||co._payBusy||co._payOrder||co._payVerified){
  payPanelStatus("已有真支付单，先查付款状态，不要重复收款",true);return}
 coSyncOrderChange(); /* 全结：先并入结账中加的菜再冻结金额 */
 var c=coCalc();
 co._payAmount=c.payable;co._payOrder=null;
 co._payFreeze={amountFen:Math.round(c.payable*100),amount:c.payable,
  methodName:co.method,tableId:co.tableId||"",holdId:co.holdId||"",
  memberId:co.memberId||"",splitKeys:(co.splitKeys||[]).slice(),
  orderPrint:co.orderPrint,bizDate:today()};
 var panel=$("#co-pay-panel"),btn=$("#co-confirm-btn");
 if(!panel){toast("结账窗口不见了，重新点结账");return}
 if(btn)btn.disabled=true;
 panel.style.display="block";coSetPayFrozen(true);
 panel.innerHTML='<div class="card" style="margin:0;border:1px solid var(--primary)">'
  +'<div class="row"><b style="font-size:17px">真支付收款 · '+esc(co.method)+'</b>'
  +'<span class="grow"></span><b class="money" style="font-size:26px">'
  +money(c.payable)+"</b></div>"
  +'<p class="muted">扫码枪扫客人付款码（微信/支付宝都行，自动识别），或生成收款码让客人扫。付款成功自动结账。</p>'
  +'<div class="row"><input id="co-auth-code" class="grow" inputmode="numeric" '
  +'placeholder="扫客人付款码，或手动输入付款码数字" aria-label="客人付款码" '
  +'style="font-size:18px;letter-spacing:1px">'
  +'<button class="btn pri big" data-act="pay-auth-submit">扫码收款</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn big" data-act="pay-qr-create">生成收款码让客人扫</button>'
  +'<button class="btn" data-act="pay-query-now">查询付款状态</button>'
  +'<button class="btn danger" data-act="pay-panel-cancel">取消支付</button></div>'
  +'<div id="co-pay-qr" style="text-align:center;margin-top:10px"></div>'
  +'<p id="co-pay-status" style="margin-top:10px;font-weight:800">等客人付款…</p>'
  +"</div>";
 var input=$("#co-auth-code");
 if(input){input.focus();
  input.addEventListener("keydown",function(e){
   if(e.key==="Enter"){e.preventDefault();payCreate(input.value.trim())}})}}
function payStopPoll(){if(_payPollTimer){clearTimeout(_payPollTimer);
 _payPollTimer=null}}
function __fsc105024(__fsL105023){
__fsL105023.finishCancel=function finishCancel(msg){
  if(co!==__fsL105023.ctx)return;
  __fsL105023.ctx._payOrder=null;__fsL105023.ctx._payBusy=false;__fsL105023.ctx._payClosing=false;
  __fsL105023.ctx._payCancelWanted=false;__fsL105023.ctx._payFreeze=null;
  var panel=$("#co-pay-panel"),btn=$("#co-confirm-btn");
  if(panel){panel.style.display="none";panel.innerHTML=""}
  if(btn)btn.disabled=false;
  coSetPayFrozen(false);coPayNoteUpdate();toast(msg)};
}
function __fsp105025(__fsL105023){return (payReq("/query",{mchId:__fsL105023.c.mchId,currency:"CNY",
  outTradeNo:__fsL105023.order.outTradeNo,tradeNo:__fsL105023.order.tradeNo||""})
 .then(function(d){
  if(co!==__fsL105023.ctx)return null;
  if(payStatusOf(d)==="paid"){
   __fsL105023.ctx._payClosing=false;__fsL105023.ctx._payCancelWanted=false;
   payPanelStatus("客人已付款，不能取消，按已付款结账",true);
   paySuccess(d);return null}
  return payReq("/close",{mchId:__fsL105023.c.mchId,
   outTradeNo:__fsL105023.order.outTradeNo,tradeNo:__fsL105023.order.tradeNo||""})})
 .then(function(d){
  if(!d||co!==__fsL105023.ctx)return;
  var st=String((d&&(d.status||d.tradeStatus||d.state))||"")
   .toLowerCase();
  if(st&&!/^(closed|cancelled|canceled|success|failed|fail)$/.test(st))
   throw new Error("关单状态 "+st+" 未确认");
  __fsL105023.order.done=true;
  payRecordUpdate(__fsL105023.order.outTradeNo,{status:"已关单",
   note:"取消支付关单确认"});
  __fsL105023.finishCancel("已关单确认，可改现金或重新发起")}))}
function __fsp105026(__fsL105023){return (function(e){
  if(co!==__fsL105023.ctx)return;
  __fsL105023.ctx._payClosing=false;
  payPanelStatus("关单没确认："+(e.message||e)
   +"。先点查询付款状态，不要改其他支付方式结账，单号 "
   +__fsL105023.order.outTradeNo,true);
  toast("关单没确认，不要改其他支付方式结账，先查付款状态");
  payPoll(false)})}
function __fsc105027(__fsL105023){
if(!co)return {__r:1,v:undefined};
if(co._payClosing){
  payPanelStatus("正在关单确认，确认前先别改其他支付方式…",true);return {__r:1,v:undefined};}
if(co._payBusy&&!co._payOrder){
  /* 下单请求在途: 等结果回来再关单, 期间不放行改其他支付方式 */
  co._payCancelWanted=true;
  payPanelStatus("正在下单，等下单结果后关单确认，先别改其他支付方式",true);
  return {__r:1,v:undefined};}
payStopPoll();
__fsL105023.ctx=(co);__fsL105023.order=(co._payOrder);
if(!__fsL105023.order||__fsL105023.order.done){
  __fsL105023.finishCancel("已取消真支付，可改现金或重新发起");return {__r:1,v:undefined};}
__fsL105023.ctx._payClosing=true;
payPanelStatus("正在关单确认，确认前先别改其他支付方式…");
__fsL105023.c=(ensurePayCfg());
void(__fsp105025(__fsL105023).catch(__fsp105026(__fsL105023)));
}
function payPanelCancel(){var __fsL105023={__this:this,__args:arguments};var __hs=[__fsc105024,__fsc105027];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105023);if(__o&&__o.__r)return __o.v}}
function __fsp105030(__fsL105028){return (payReq("/create",{mchId:__fsL105028.c.mchId,currency:"CNY",outTradeNo:__fsL105028.outTradeNo,
  amountFen:Math.round(co._payAmount*100),method:__fsL105028.method,
  authCode:__fsL105028.authCode||"",subject:S.store.name+" "+co.label,
  storeName:S.store.name}))}
function __fsc105033(__fsL105028){
__fsL105028.__up.ctx._payBusy=false;
if(co!==__fsL105028.__up.ctx){payRecordUpdate(__fsL105028.__up.outTradeNo,{status:"待支付",
   tradeNo:__fsL105028.d.tradeNo||__fsL105028.d.transactionId||"",note:"结账窗口已切换，待恢复查单"});return {__r:1,v:undefined};}
if(__fsL105028.__up.ctx._payCancelWanted&&payStatusOf(__fsL105028.d)!=="paid"){
   __fsL105028.__up.ctx._payOrder={outTradeNo:__fsL105028.__up.outTradeNo,
    tradeNo:__fsL105028.d.tradeNo||__fsL105028.d.transactionId||"",amount:__fsL105028.__up.ctx._payAmount,
    amountFen:__fsL105028.__up.ctx._payFreeze.amountFen,method:__fsL105028.__up.method,
    methodName:__fsL105028.__up.ctx.method,deadline:Date.now()+__fsL105028.__up.c.timeoutSec*1000};
   payRecordUpdate(__fsL105028.__up.outTradeNo,{tradeNo:__fsL105028.__up.ctx._payOrder.tradeNo,
    status:"待支付"});
   payPanelCancel();return {__r:1,v:undefined};}
co._payOrder={outTradeNo:__fsL105028.__up.outTradeNo,tradeNo:__fsL105028.d.tradeNo||__fsL105028.d.transactionId||"",
   amount:__fsL105028.__up.ctx._payAmount,amountFen:__fsL105028.__up.ctx._payFreeze.amountFen,
   method:__fsL105028.__up.method,methodName:__fsL105028.__up.ctx.method,deadline:Date.now()+__fsL105028.__up.c.timeoutSec*1000};
payRecordUpdate(__fsL105028.__up.outTradeNo,{tradeNo:co._payOrder.tradeNo,status:"待支付"});
__fsL105028.qrBox=($("#co-pay-qr"));
}
function __fsc105034(__fsL105028){
if(__fsL105028.qrBox&&(__fsL105028.d.codeUrl||__fsL105028.d.qrCode)){
   __fsL105028.qrBox.innerHTML='<div data-qr="'+esc(__fsL105028.d.codeUrl||__fsL105028.d.qrCode)
    +'" data-size="220" style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
    +'<p class="muted">客人用'+(__fsL105028.__up.method==="alipay"?"支付宝":"微信")+'扫这个码付款</p>';
   renderQrs()}
  else if(__fsL105028.qrBox&&__fsL105028.d.qrImageUrl){
   __fsL105028.qrBox.innerHTML='<img src="'+esc(__fsL105028.d.qrImageUrl)+'" alt="收款二维码" style="width:220px;border-radius:12px">'}
if(payStatusOf(__fsL105028.d)==="paid"){payPoll(true);return {__r:1,v:undefined};}
payPanelStatus(__fsL105028.__up.authCode?"已提交扣款，等通道确认…":"收款码已生成，等客人付款…");
payPoll(false)
}
function __fsd105032(Lup,__this,__args,d){var __fsL105028={__up:Lup,__this:__this,__args:__args};__fsL105028.d=d;var __hs=[__fsc105033,__fsc105034];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105028);if(__o&&__o.__r)return __o.v}}
function __fsp105031(__fsL105028){return (function (d){return __fsd105032(__fsL105028,this,arguments,d)})}
function __fsp105029(__fsL105028){return (__fsp105030(__fsL105028).then(__fsp105031(__fsL105028)))}
function __fsp105037(__fsL105028){return (payReq("/query",{mchId:__fsL105028.__up.c.mchId,currency:"CNY",outTradeNo:__fsL105028.__up.outTradeNo,tradeNo:""})
  .then(function(d){
   if(payStatusOf(d)==="paid"){
    if(co===__fsL105028.__up.ctx){__fsL105028.__up.ctx._payOrder={outTradeNo:__fsL105028.__up.outTradeNo,
      tradeNo:d.tradeNo||d.transactionId||"",amount:__fsL105028.__up.ctx._payAmount,
      amountFen:__fsL105028.__up.ctx._payFreeze.amountFen,method:__fsL105028.__up.method,
      methodName:__fsL105028.__up.ctx.method,deadline:Date.now()+__fsL105028.__up.c.timeoutSec*1000};
     paySuccess(d)}
    else payRecordUpdate(__fsL105028.__up.outTradeNo,{status:"已支付未记账",
      tradeNo:d.tradeNo||d.transactionId||""});
    return}
   payRecordUpdate(__fsL105028.__up.outTradeNo,{status:"下单失败",note:__fsL105028.e.message||""});
   if(co===__fsL105028.__up.ctx&&__fsL105028.__up.ctx._payCancelWanted){__fsL105028.__up.ctx._payCancelWanted=false;
    payPanelCancel()}
   else if(co===__fsL105028.__up.ctx)payPanelStatus("下单失败且查单未付款："+(__fsL105028.e.message||__fsL105028.e)
    +"。可重试，或取消改现金。",true)}))}
function __fsp105038(__fsL105028){return (function(){
   payRecordUpdate(__fsL105028.__up.outTradeNo,{status:"待查单",note:__fsL105028.e.message||""});
   if(co===__fsL105028.__up.ctx){__fsL105028.__up.ctx._payOrder={outTradeNo:__fsL105028.__up.outTradeNo,tradeNo:"",
     amount:__fsL105028.__up.ctx._payAmount,amountFen:__fsL105028.__up.ctx._payFreeze.amountFen,
     method:__fsL105028.__up.method,methodName:__fsL105028.__up.ctx.method,
     deadline:Date.now()+__fsL105028.__up.c.timeoutSec*1000};
    if(__fsL105028.__up.ctx._payCancelWanted){__fsL105028.__up.ctx._payCancelWanted=false;
     payPanelCancel()}
    else payPanelStatus("下单结果不确定，已冻结金额。先点查询付款状态，不要重复扫码收款。",true)}})}
function __fsc105039(__fsL105028){
__fsL105028.__up.ctx._payBusy=false;
void(__fsp105037(__fsL105028).catch(__fsp105038(__fsL105028)));
}
function __fsd105036(Lup,__this,__args,e){var __fsL105028={__up:Lup,__this:__this,__args:__args};__fsL105028.e=e;var __hs=[__fsc105039];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105028);if(__o&&__o.__r)return __o.v}}
function __fsp105035(__fsL105028){return (function (e){return __fsd105036(__fsL105028,this,arguments,e)})}
function __fsc105040(__fsL105028){
if(!co||co._payBusy||co._payOrder||co._payVerified){
  payPanelStatus("已有真支付单，先查付款状态，不要重复收款",true);return {__r:1,v:undefined};}
__fsL105028.ctx=(co);
if(!__fsL105028.ctx._payFreeze||Math.round(coCalc().payable*100)!==__fsL105028.ctx._payFreeze.amountFen
  ||coOrderFingerprint(__fsL105028.ctx.order)!==__fsL105028.ctx._payFreeze.orderPrint){
  payPanelStatus("应收或订单已变化，已停止收款。取消支付后重新结账核对",true);return {__r:1,v:undefined};}
__fsL105028.c=(ensurePayCfg());
__fsL105028.method=(payMethodCode(co.method));
if(__fsL105028.authCode){
  if(/^1[0-5]\d{16}$/.test(__fsL105028.authCode))__fsL105028.method="wechat";
  else if(/^2[5-9]\d{14,22}$/.test(__fsL105028.authCode))__fsL105028.method="alipay";
  else{payPanelStatus("付款码不对：微信付款码 18 位以 10-15 开头，支付宝 25-30 开头，重新扫",true);return {__r:1,v:undefined};}
  co.method=__fsL105028.method==="alipay"?"支付宝":"微信";
  if(co._payFreeze)co._payFreeze.methodName=co.method;
  $$("#co-pays .btn").forEach(function(b){
   b.classList.toggle("pri",b.getAttribute("data-p")===co.method)})}
__fsL105028.outTradeNo=("DSCJ"+Date.now().toString(36).toUpperCase()
  +Math.random().toString(36).slice(2,8).toUpperCase());
co._payBusy=true;
co._payPendingNo=__fsL105028.outTradeNo;
}
function __fsc105041(__fsL105028){
payRecordAdd({outTradeNo:__fsL105028.outTradeNo,tradeNo:"",method:__fsL105028.method,
  amount:__fsL105028.ctx._payAmount,amountFen:__fsL105028.ctx._payFreeze.amountFen,
  status:"待支付",label:__fsL105028.ctx.label,tableId:__fsL105028.ctx.tableId||"",
  holdId:__fsL105028.ctx.holdId||"",ctx:__fsL105028.ctx.ctx});
payPanelStatus(__fsL105028.authCode?"正在扣款…":"正在生成收款码…");
void(__fsp105029(__fsL105028).catch(__fsp105035(__fsL105028)));
}
function payCreate(authCode){var __fsL105028={__this:this,__args:arguments};__fsL105028.authCode=authCode;var __hs=[__fsc105040,__fsc105041];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105028);if(__o&&__o.__r)return __o.v}}
function __fsp105044(__fsL105042){return (payReq("/query",{mchId:__fsL105042.__up.c.mchId,currency:"CNY",outTradeNo:__fsL105042.__up.order.outTradeNo,
   tradeNo:__fsL105042.__up.order.tradeNo||""})
  .then(function(d){
   if(!co||co._payOrder!==__fsL105042.__up.order||__fsL105042.__up.order.done)return;
   var st=payStatusOf(d);
   if(st==="paid"){paySuccess(d);return}
   if(st==="failed"){
    __fsL105042.__up.order.done=true;
    payRecordUpdate(__fsL105042.__up.order.outTradeNo,{tradeNo:__fsL105042.__up.order.tradeNo,
     status:"支付失败",note:d.message||d.msg||""});
    payPanelStatus("支付失败："+(d.message||d.msg||"客人取消或余额不足")
     +"。可重新扫码，或取消改现金。",true);
    co._payOrder=null;return}
   if(Date.now()>__fsL105042.__up.order.deadline){
    payPanelStatus("还没查到到账，先点「查询付款状态」核对，不要重复收款；"
     +"确认没付再取消重来。",true);return}
   _payPollTimer=setTimeout(__fsL105042.__up.query,2500)}))}
function __fsp105045(__fsL105042){return (function(e){
   if(!co||co._payOrder!==__fsL105042.__up.order||__fsL105042.__up.order.done)return;
   if(e&&/商户号不符|币种不符|签名不对/.test(e.message||"")){
    __fsL105042.__up.order.done=true;
    payRecordUpdate(__fsL105042.__up.order.outTradeNo,{status:"金额异常待核对",
     note:e.message});
    payPanelStatus(e.message+"。不要重复收款，联系服务商按单号核对 "
     +__fsL105042.__up.order.outTradeNo,true);return}
   if(Date.now()>__fsL105042.__up.order.deadline){
    payPanelStatus("查单超时，点「查询付款状态」再核对，不要重复收款。",true);
    return}
   _payPollTimer=setTimeout(__fsL105042.__up.query,3000)})}
function __fsc105046(__fsL105042){
if(!co||co._payOrder!==__fsL105042.__up.order||__fsL105042.__up.order.done)return {__r:1,v:undefined};
void(__fsp105044(__fsL105042).catch(__fsp105045(__fsL105042)));
}
function __fsd105043(Lup,__this,__args){var __fsL105042={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc105046];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105042);if(__o&&__o.__r)return __o.v}}
function __fsc105047(__fsL105042){
__fsL105042.query=function query(){return __fsd105043(__fsL105042,this,arguments)};
}
function __fsc105048(__fsL105042){
payStopPoll();
if(!co||!co._payOrder)return {__r:1,v:undefined};
__fsL105042.order=(co._payOrder);__fsL105042.c=(ensurePayCfg());
if(__fsL105042.immediate)__fsL105042.query();
 else _payPollTimer=setTimeout(__fsL105042.query,2000)
}
function payPoll(immediate){var __fsL105042={__this:this,__args:arguments};__fsL105042.immediate=immediate;var __hs=[__fsc105047,__fsc105048];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105042);if(__o&&__o.__r)return __o.v}}
function paySuccess(d){
 if(!co||!co._payOrder)return;
 var order=co._payOrder;
 var _verr2=payVerifyResponse(d);
 if(_verr2){payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:_verr2});
  payPanelStatus(_verr2+"。不要重复收款，联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 var fen=payResponseFen(d);
 if(fen==null){
  payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:"渠道响应缺金额字段，冻结金额分 "+order.amountFen});
  payPanelStatus("渠道响应没有金额，已停止自动结账，不要重复收款。联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 if(fen!==order.amountFen){
  payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:"渠道金额分 "+fen+"，冻结金额分 "+order.amountFen});
  payPanelStatus("渠道到账金额与冻结应收不一致，已停止自动结账，不要重复收款。联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 if(d.outTradeNo&&d.outTradeNo!==order.outTradeNo){
  payRecordUpdate(order.outTradeNo,{status:"单号异常待核对",
   note:"渠道单号 "+d.outTradeNo});
  payPanelStatus("渠道单号不一致，已停止自动结账，不要重复收款。",true);return}
 order.done=true;payStopPoll();
 var tradeNo=d.tradeNo||d.transactionId||order.tradeNo||"";
 co._payVerified={tradeNo:tradeNo,outTradeNo:order.outTradeNo,
  method:order.method,methodName:order.methodName||co.method,
  amount:order.amount,amountFen:order.amountFen};
 co.method=co._payVerified.methodName;
 payRecordUpdate(order.outTradeNo,{tradeNo:tradeNo,
  status:"已支付未记账"});
 log("真支付到账",co.label+" "+money(order.amount)+" "+co.method
  +(tradeNo?" 交易号 "+tradeNo:""));
 if(!$("#co-pay-panel")){
  toast("真支付已到账 "+money(order.amount)+"，结账窗口已关，重新结账确认记账");
  return}
 toast("真支付到账 "+money(order.amount)+"（"+co.method+"）");
 finishCheckoutNow()}
function __fsc105050(__fsL105049){
if(!__fsL105049.d||typeof __fsL105049.d!=="object")return {__r:1,v:("")};
if(__fsL105049.d.ok===false||__fsL105049.d.success===false)return {__r:1,v:(__fsL105049.d.message||__fsL105049.d.msg||__fsL105049.d.error||"支付接口业务失败")};
__fsL105049.code=(__fsL105049.d.code!=null?__fsL105049.d.code:(__fsL105049.d.errCode!=null?__fsL105049.d.errCode:__fsL105049.d.resultCode));
}
function __fsc105051(__fsL105049){
if(__fsL105049.code!=null&&__fsL105049.code!==""&&!(__fsL105049.code===0||__fsL105049.code==="0"||__fsL105049.code===200||__fsL105049.code==="200"
   ||/^(success|ok)$/i.test(String(__fsL105049.code))))
  return {__r:1,v:(__fsL105049.d.message||__fsL105049.d.msg||__fsL105049.d.error||("支付接口业务失败 code="+__fsL105049.code))};
}
function __fsc105052(__fsL105049){
__fsL105049.st=(String(__fsL105049.d.status||__fsL105049.d.state||__fsL105049.d.result||"").toLowerCase());
if(/^(refund_fail|refund_failed)$/.test(__fsL105049.st))
  return {__r:1,v:(__fsL105049.d.message||__fsL105049.d.msg||__fsL105049.d.error||("支付接口状态 "+__fsL105049.st))};
return {__r:1,v:("")};
}
function payBizFailMsg(d){var __fsL105049={__this:this,__args:arguments};__fsL105049.d=d;var __hs=[__fsc105050,__fsc105051,__fsc105052];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105049);if(__o&&__o.__r)return __o.v}}
/* 资金合规: 整单退款与退单同口径过退单上限, 超限主管授权。
   旧 bill-refund 入口不查 limitCheck, 退菜上限可被整单退款绕过。 */
function refundSupGate(b,amt,retry){
 if(!b||b._refundSupAuthed)return true;
 var msg=(typeof limitCheck==="function")?limitCheck("retAmt",amt,"退款"):"";
 if(!msg)return true;
 supAuthModal("退款超限",msg+"。本单退 "+money(amt),function(){
  if(typeof authLog==="function")authLog("退款超限",b.id+" 退 "+money(amt));
  b._refundSupAuthed=true;if(retry)retry()});
 return false}
