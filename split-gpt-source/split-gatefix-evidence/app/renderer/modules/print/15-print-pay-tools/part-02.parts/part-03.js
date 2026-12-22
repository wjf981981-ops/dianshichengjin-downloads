function payPoll(immediate){
 payStopPoll();
 if(!co||!co._payOrder)return;
 var order=co._payOrder,c=ensurePayCfg();
 function query(){
  if(!co||co._payOrder!==order||order.done)return;
  payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:order.outTradeNo,
   tradeNo:order.tradeNo||""})
  .then(function(d){
   if(!co||co._payOrder!==order||order.done)return;
   var st=payStatusOf(d);
   if(st==="paid"){paySuccess(d);return}
   if(st==="failed"){
    order.done=true;
    payRecordUpdate(order.outTradeNo,{tradeNo:order.tradeNo,
     status:"支付失败",note:d.message||d.msg||""});
    payPanelStatus("支付失败："+(d.message||d.msg||"客人取消或余额不足")
     +"。可重新扫码，或取消改现金。",true);
    co._payOrder=null;return}
   if(Date.now()>order.deadline){
    payPanelStatus("还没查到到账，先点「查询付款状态」核对，不要重复收款；"
     +"确认没付再取消重来。",true);return}
   _payPollTimer=setTimeout(query,2500)})
  .catch(function(e){
   if(!co||co._payOrder!==order||order.done)return;
   if(e&&/商户号不符|币种不符|签名不对/.test(e.message||"")){
    order.done=true;
    payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
     note:e.message});
    payPanelStatus(e.message+"。不要重复收款，联系服务商按单号核对 "
     +order.outTradeNo,true);return}
   if(Date.now()>order.deadline){
    payPanelStatus("查单超时，点「查询付款状态」再核对，不要重复收款。",true);
    return}
   _payPollTimer=setTimeout(query,3000)})}
 if(immediate)query();
 else _payPollTimer=setTimeout(query,2000)}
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
function payBizFailMsg(d){
 if(!d||typeof d!=="object")return "";
 if(d.ok===false||d.success===false)return d.message||d.msg||d.error||"支付接口业务失败";
 var code=d.code!=null?d.code:(d.errCode!=null?d.errCode:d.resultCode);
 if(code!=null&&code!==""&&!(code===0||code==="0"||code===200||code==="200"
   ||/^(success|ok)$/i.test(String(code))))
  return d.message||d.msg||d.error||("支付接口业务失败 code="+code);
 var st=String(d.status||d.state||d.result||"").toLowerCase();
 if(/^(refund_fail|refund_failed)$/.test(st))
  return d.message||d.msg||d.error||("支付接口状态 "+st);
 return ""}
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
