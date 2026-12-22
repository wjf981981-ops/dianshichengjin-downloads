function payReq(path,body,cfgOpt){
 var c=cfgOpt||ensurePayCfg();
 var payload=Object.assign({},body||{});
 if(c.mode==="cloud"){
  if(!cloudToken())return Promise.reject(new Error("云端支付要先云端登录"));
  return cloudReq("/api/pay"+path,{method:"POST",body:payload})
   .then(function(d){var _f=typeof payBizFailMsg==="function"?payBizFailMsg(d):"";
    if(_f)throw new Error(_f);
    var _v=payVerifyResponse(d,c);if(_v)throw new Error(_v);
    /* 云端响应带签名必须验(旧逻辑云端分支不验, 假签名也落账);
       不带签名仍放行: 云端代签响应是否签名未定, 靠云端登录态+https */
    if(c.signType==="md5"&&d&&d.sign&&!payLocalSecret(c)){
     if(window.dscjPay&&dscjPay.verify)
      return dscjPay.verify(d).then(function(v){
       if(!v||!v.ok||!v.verified)
        throw new Error("支付响应签名不对，已拦下不落账，联系服务商核对");
       return d});
     throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对")}
    return d})}
 var url=String(c.apiUrl||"").replace(/\/+$/,"");
 if(!url)return Promise.reject(new Error("没填支付接口地址"));
 if(!/^https:\/\//i.test(url))
  return Promise.reject(new Error("支付接口必须是 https 地址，付款码不能明文发送"));
 if(c.signType==="md5"&&payLocalSecret(c))
  payload.sign=paySign(payload,payLocalSecret(c));
 else if(c.signType==="md5"&&window.dscjPay&&dscjPay.sign){
  return dscjPay.sign(payload).then(function(r){
   if(!r||!r.ok||!r.sign)throw new Error("支付签名失败："+((r&&r.error)||"主进程未配置密钥"));
   payload.sign=r.sign;return payReqSend(url,path,payload,c)});
 }
 if(c.signType==="md5")
  return Promise.reject(new Error("支付密钥未配置或主进程签名不可用，已拦下没发通道，联系服务商核对密钥"));
 return payReqSend(url,path,payload,c)}
function payReqSend(url,path,payload,c){
 var ctrl=window.AbortController?new AbortController():null;
 var timer=setTimeout(function(){if(ctrl)ctrl.abort()},15000);
 return fetch(url+path,{method:"POST",
  headers:{"Content-Type":"application/json"},
  signal:ctrl?ctrl.signal:undefined,body:JSON.stringify(payload)})
 .then(function(r){clearTimeout(timer);
  return r.text().then(function(t){var d={};
   try{d=t?JSON.parse(t):{}}catch(e){}
   var _bizFail=typeof payBizFailMsg==="function"?payBizFailMsg(d):"";
   if(!r.ok||_bizFail)
    throw new Error(_bizFail||d.message||d.msg||d.error||("支付接口返回 HTTP "+r.status));
   var _verr=payVerifyResponse(d,c);if(_verr)throw new Error(_verr);
   if(c.signType==="md5"&&!payLocalSecret(c)&&d.sign&&window.dscjPay&&dscjPay.verify)
    return dscjPay.verify(d).then(function(v){
     if(!v||!v.ok||!v.verified)throw new Error("支付响应签名不对，已拦下不落账，联系服务商核对");
     return d});
   if(c.signType==="md5"&&!payLocalSecret(c)&&!d.sign)
    throw new Error("支付响应缺签名，已拦下不落账，联系服务商核对");
   if(c.signType==="md5"&&!payLocalSecret(c)&&d.sign&&!(window.dscjPay&&dscjPay.verify))
    throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对");
   return d})})
 .catch(function(e){clearTimeout(timer);
  if(e.name==="AbortError")throw new Error("支付接口超时，检查网络后重试");
  if(e instanceof TypeError)
   throw new Error("支付接口连不上，检查接口地址和网络");
  throw e})}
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
function finishCheckoutInner(){
 if(co&&(co._payClosing||co._payCancelWanted)){
  toast("正在关单确认，确认前先别改其他支付方式结账");return}
 if(co&&co._payOrder&&!co._payVerified){
  toast("已有真支付单，先查付款状态或取消支付关单确认，再结账");return}
 var c=coCalc();
 var _badItem=c.items.filter(function(i){return i.status!=="returned"
   &&(!(i.qty>0)||i.qty>9999||!(i.price>=0)||i.price>1000000)})[0];
 if(_badItem){toast("菜品数量或价格不对（"+_badItem.name+" ×"+_badItem.qty
   +"），改对再结账");return}
 if(!(c.payable>=0)||c.payable>10000000){
  toast("应收金额异常（"+money(c.payable)+"），超过单笔上限，核对订单再结账");return}
 if(co._payVerified){finishCheckoutNow();return}
 if(c.comboOn&&payReady()&&c.comboPays.some(function(x){
   return isOnlinePayMethod(x.method)})){
  toast("真支付已开通，组合支付里的微信/支付宝不能按线下记账。改单笔真支付，或组合里只用现金/刷卡/签单");return}
 if(c.comboOn||co.method==="免单"||co.method==="挂账"||co.method==="签单"){
  finishCheckoutNow();return}
 if(isOnlinePayMethod(co.method)&&payReady()&&!co._payVerified
  &&c.payable>0){startRealPay();return}
 finishCheckoutNow()}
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
function payPanelCancel(){
 if(!co)return;
 if(co._payClosing){
  payPanelStatus("正在关单确认，确认前先别改其他支付方式…",true);return}
 if(co._payBusy&&!co._payOrder){
  /* 下单请求在途: 等结果回来再关单, 期间不放行改其他支付方式 */
  co._payCancelWanted=true;
  payPanelStatus("正在下单，等下单结果后关单确认，先别改其他支付方式",true);
  return}
 payStopPoll();
 var ctx=co,order=co._payOrder;
 function finishCancel(msg){
  if(co!==ctx)return;
  ctx._payOrder=null;ctx._payBusy=false;ctx._payClosing=false;
  ctx._payCancelWanted=false;ctx._payFreeze=null;
  var panel=$("#co-pay-panel"),btn=$("#co-confirm-btn");
  if(panel){panel.style.display="none";panel.innerHTML=""}
  if(btn)btn.disabled=false;
  coSetPayFrozen(false);coPayNoteUpdate();toast(msg)}
 if(!order||order.done){
  finishCancel("已取消真支付，可改现金或重新发起");return}
 ctx._payClosing=true;
 payPanelStatus("正在关单确认，确认前先别改其他支付方式…");
 var c=ensurePayCfg();
 payReq("/query",{mchId:c.mchId,currency:"CNY",
  outTradeNo:order.outTradeNo,tradeNo:order.tradeNo||""})
 .then(function(d){
  if(co!==ctx)return null;
  if(payStatusOf(d)==="paid"){
   ctx._payClosing=false;ctx._payCancelWanted=false;
   payPanelStatus("客人已付款，不能取消，按已付款结账",true);
   paySuccess(d);return null}
  return payReq("/close",{mchId:c.mchId,
   outTradeNo:order.outTradeNo,tradeNo:order.tradeNo||""})})
 .then(function(d){
  if(!d||co!==ctx)return;
  var st=String((d&&(d.status||d.tradeStatus||d.state))||"")
   .toLowerCase();
  if(st&&!/^(closed|cancelled|canceled|success|failed|fail)$/.test(st))
   throw new Error("关单状态 "+st+" 未确认");
  order.done=true;
  payRecordUpdate(order.outTradeNo,{status:"已关单",
   note:"取消支付关单确认"});
  finishCancel("已关单确认，可改现金或重新发起")})
 .catch(function(e){
  if(co!==ctx)return;
  ctx._payClosing=false;
  payPanelStatus("关单没确认："+(e.message||e)
   +"。先点查询付款状态，不要改其他支付方式结账，单号 "
   +order.outTradeNo,true);
  toast("关单没确认，不要改其他支付方式结账，先查付款状态");
  payPoll(false)})}
function payCreate(authCode){
 if(!co||co._payBusy||co._payOrder||co._payVerified){
  payPanelStatus("已有真支付单，先查付款状态，不要重复收款",true);return}
 var ctx=co;
 if(!ctx._payFreeze||Math.round(coCalc().payable*100)!==ctx._payFreeze.amountFen
  ||coOrderFingerprint(ctx.order)!==ctx._payFreeze.orderPrint){
  payPanelStatus("应收或订单已变化，已停止收款。取消支付后重新结账核对",true);return}
 var c=ensurePayCfg();
 var method=payMethodCode(co.method);
 if(authCode){
  if(/^1[0-5]\d{16}$/.test(authCode))method="wechat";
  else if(/^2[5-9]\d{14,22}$/.test(authCode))method="alipay";
  else{payPanelStatus("付款码不对：微信付款码 18 位以 10-15 开头，支付宝 25-30 开头，重新扫",true);return}
  co.method=method==="alipay"?"支付宝":"微信";
  if(co._payFreeze)co._payFreeze.methodName=co.method;
  $$("#co-pays .btn").forEach(function(b){
   b.classList.toggle("pri",b.getAttribute("data-p")===co.method)})}
 var outTradeNo="DSCJ"+Date.now().toString(36).toUpperCase()
  +Math.random().toString(36).slice(2,8).toUpperCase();
 co._payBusy=true;co._payPendingNo=outTradeNo;
 payRecordAdd({outTradeNo:outTradeNo,tradeNo:"",method:method,
  amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
  status:"待支付",label:ctx.label,tableId:ctx.tableId||"",
  holdId:ctx.holdId||"",ctx:ctx.ctx});
 payPanelStatus(authCode?"正在扣款…":"正在生成收款码…");
 payReq("/create",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,
  amountFen:Math.round(co._payAmount*100),method:method,
  authCode:authCode||"",subject:S.store.name+" "+co.label,
  storeName:S.store.name})
 .then(function(d){
  ctx._payBusy=false;
  if(co!==ctx){payRecordUpdate(outTradeNo,{status:"待支付",
   tradeNo:d.tradeNo||d.transactionId||"",note:"结账窗口已切换，待恢复查单"});return}
  if(ctx._payCancelWanted&&payStatusOf(d)!=="paid"){
   ctx._payOrder={outTradeNo:outTradeNo,
    tradeNo:d.tradeNo||d.transactionId||"",amount:ctx._payAmount,
    amountFen:ctx._payFreeze.amountFen,method:method,
    methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
   payRecordUpdate(outTradeNo,{tradeNo:ctx._payOrder.tradeNo,
    status:"待支付"});
   payPanelCancel();return}
  co._payOrder={outTradeNo:outTradeNo,tradeNo:d.tradeNo||d.transactionId||"",
   amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
   method:method,methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
  payRecordUpdate(outTradeNo,{tradeNo:co._payOrder.tradeNo,status:"待支付"});
  var qrBox=$("#co-pay-qr");
  if(qrBox&&(d.codeUrl||d.qrCode)){
   qrBox.innerHTML='<div data-qr="'+esc(d.codeUrl||d.qrCode)
    +'" data-size="220" style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
    +'<p class="muted">客人用'+(method==="alipay"?"支付宝":"微信")+'扫这个码付款</p>';
   renderQrs()}
  else if(qrBox&&d.qrImageUrl){
   qrBox.innerHTML='<img src="'+esc(d.qrImageUrl)+'" alt="收款二维码" style="width:220px;border-radius:12px">'}
  if(payStatusOf(d)==="paid"){payPoll(true);return}
  payPanelStatus(authCode?"已提交扣款，等通道确认…":"收款码已生成，等客人付款…");
  payPoll(false)})
 .catch(function(e){
  ctx._payBusy=false;
  /* 响应丢失不等于没扣款：先按商户单号查单，查不到/未付才允许重试 */
  payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,tradeNo:""})
  .then(function(d){
   if(payStatusOf(d)==="paid"){
    if(co===ctx){ctx._payOrder={outTradeNo:outTradeNo,
      tradeNo:d.tradeNo||d.transactionId||"",amount:ctx._payAmount,
      amountFen:ctx._payFreeze.amountFen,method:method,
      methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
     paySuccess(d)}
    else payRecordUpdate(outTradeNo,{status:"已支付未记账",
      tradeNo:d.tradeNo||d.transactionId||""});
    return}
   payRecordUpdate(outTradeNo,{status:"下单失败",note:e.message||""});
   if(co===ctx&&ctx._payCancelWanted){ctx._payCancelWanted=false;
    payPanelCancel()}
   else if(co===ctx)payPanelStatus("下单失败且查单未付款："+(e.message||e)
    +"。可重试，或取消改现金。",true)})
  .catch(function(){
   payRecordUpdate(outTradeNo,{status:"待查单",note:e.message||""});
   if(co===ctx){ctx._payOrder={outTradeNo:outTradeNo,tradeNo:"",
     amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
     method:method,methodName:ctx.method,
     deadline:Date.now()+c.timeoutSec*1000};
    if(ctx._payCancelWanted){ctx._payCancelWanted=false;
     payPanelCancel()}
    else payPanelStatus("下单结果不确定，已冻结金额。先点查询付款状态，不要重复扫码收款。",true)}})})}
