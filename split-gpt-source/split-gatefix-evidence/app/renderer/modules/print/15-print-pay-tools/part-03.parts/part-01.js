/* split-deep2: modules/print/15-print-pay-tools.js 第1515-2307行 (part 3/5), 须按 loader 顺序加载, 函数体逐字未改 */
function refundBillReal(b,amount,reason,refundKey){
 var c=ensurePayCfg();
 amount=Math.round((+amount||0)*100)/100;
 var _refundMax=Math.max(0,Math.round((+b.paid||0)*100)/100);
 if(!(amount>0)||amount>_refundMax+0.005)
  return Promise.reject(new Error("退款金额 "+money(amount)
   +" 超过这单可退金额 "+money(_refundMax)+"，已拦下没发通道"));
 if(!b.payTradeNo&&!b.payOutTradeNo)
  return Promise.reject(new Error("这单不是真支付，没有交易号可原路退"));
 if(!payReady())
  return Promise.reject(new Error("真支付未开通或配置被改，先在系统设置→真支付恢复配置再退款"));
 var _outRefundNo=refundKey||b._pendingRefundKey
  ||(b.id+"-R"+Math.round(amount*100));
 function _refundRecord(status,note){
  /* 同一退款单号只留一笔流水: 重试不重复记, 成功覆盖待确认 */
  var _ex=(typeof payRecordsAll==="function"?payRecordsAll():[])
   .filter(function(x){return x&&x.outRefundNo===_outRefundNo})[0];
  if(_ex){_ex.status=status;_ex.note=note;_ex.amount=-amount;save();return}
  payRecordAdd({outTradeNo:b.payOutTradeNo||"",tradeNo:b.payTradeNo||"",
   outRefundNo:_outRefundNo,
   method:payMethodCode(b.method),amount:-amount,status:status,
   label:b.label,note:note})}
 function _refundMismatch(d){
  if(!d||typeof d!=="object")return "";
  var _rn=d.outRefundNo||d.refundNo||d.out_refund_no||"";
  if(_rn&&String(_rn)!==String(_outRefundNo))
   return "通道退款单号 "+_rn+" 与本单 "+_outRefundNo+" 不符";
  if(d.outTradeNo&&b.payOutTradeNo
    &&String(d.outTradeNo)!==String(b.payOutTradeNo))
   return "通道商户单号 "+d.outTradeNo+" 与原单不符";
  var _fen=refundResponseFen(d);
  if(_fen!=null&&_fen!==Math.round(amount*100))
   return "通道退款金额 "+money(_fen/100)+" 与应退 "+money(amount)+" 不符";
  return ""}
 function _refundOk(d){
  var _mm=_refundMismatch(d);
  if(_mm)return _refundPending(d,_mm);
  _refundRecord("已退款",(reason||"")+" 退款单号 "+_outRefundNo);
  log("真支付退款",b.id+" "+money(amount)+" "+(reason||"")
   +" 退款单号 "+_outRefundNo);
  return d}
 function _refundPending(d,why){
  _refundRecord("退款待确认","退款单号 "+_outRefundNo
   +(why?" "+why:" 通道状态 "
    +String((d&&(d.refundStatus||d.status))||"无")));
  var e=new Error(why?why+"，已停下没落账，退款单号 "+_outRefundNo
   :"通道退款状态未确认（"
   +String((d&&(d.refundStatus||d.status))||"无状态")
   +"），退款单号 "+_outRefundNo);
  e.pending=true;throw e}
 return payReq("/refund",{mchId:c.mchId,currency:"CNY",
  outTradeNo:b.payOutTradeNo||"",tradeNo:b.payTradeNo||"",
  outRefundNo:_outRefundNo,refundKey:_outRefundNo,
  amountFen:Math.round(amount*100),reason:reason||"退款"})
 .then(function(d){
  var _fail=payBizFailMsg(d);
  if(_fail)throw new Error(_fail); /* 业务失败不能当退款成功落账 */
  if(refundChannelStatusOk(d))return _refundOk(d);
  if(/refund_fail|refund_failed/.test(
     String((d&&d.refundStatus)||"").toLowerCase())
    ||(payStatusOf(d)==="failed"
     &&/refund_fail|refund_failed|failed|fail/.test(
      String((d&&(d.refundStatus||d.status))||"").toLowerCase())))
   throw new Error(d.message||d.msg||"通道退款失败，没落账");
  /* pending/paid/无状态不算退款成功: 查一次单, 查到明确退款成功才落账 */
  return payReq("/query",{mchId:c.mchId,currency:"CNY",
   outTradeNo:b.payOutTradeNo||"",tradeNo:b.payTradeNo||"",
   outRefundNo:_outRefundNo})
  .then(function(q){
   if(refundChannelStatusOk(q))return _refundOk(q);
   return _refundPending(q)})
  .catch(function(e){if(e&&e.pending)throw e;
   return _refundPending(d)})})}
/* ---------- 储值待处理补单 ----------
   在线储值发起前先落 S.rechargePending(单号/会员/金额/赠送/积分)并 flush,
   支付成功先标已支付未入账再入账; 崩溃/关窗/超时后重启扫描:
   已支付未入账直接补入, 待查单按原单号查通道, 不新单号重复收款。
   入账以 pending 状态+流水单号双重幂等。 */
function rechargePendingList(){
 if(!Array.isArray(S.rechargePending))S.rechargePending=[];
 return S.rechargePending}
function rechargeApplyPending(p,tradeNo){
 if(!p||p.status==="已入账")return false;
 ensureMemberCfg();
 var mm2=memberById(p.memberId);
 if(!mm2){p.status="会员不存在待核对";flushSave();return false}
 var outNo=p.outTradeNo||"";
 var already=allMemberLedger()
  .some(function(x){return x&&x.type==="储值"&&outNo
   &&String(x.note||"").indexOf(outNo)>=0});
 if(already){p.status="已入账";p.appliedAt=Date.now();flushSave();return false}
 var ramt=+p.ramt||0,gift=+p.gift||0,rpts=+p.rpts||0;
 var _ledBefore={},_couponBefore={};
 (S.memberLedger||[]).forEach(function(x){_ledBefore[x.id]=1});
 (mm2.coupons||[]).forEach(function(c){_couponBefore[c.id]=1});
 var rp3=p.promoId?(S.memberPromos||[]).filter(function(x){
  return x.id===p.promoId})[0]:null;
 mm2.balance=Math.round(((mm2.balance||0)+ramt+gift)*100)/100;
 mm2.giftBalance=Math.round(((mm2.giftBalance||0)+gift)*100)/100;
 mm2.points=(mm2.points||0)+rpts;
 var _rcEntry=memberLedger(mm2,"储值",ramt,rpts,(p.method||"")
  +(p.modeSnap==="fixed"?"固定储值":"自定义储值")
  +(outNo?" · 储值单 "+outNo:"")
  +(tradeNo?" · 真支付交易号 "+tradeNo:"")
  +(rpts?" · 赠送积分 "+rpts:""));
 if(gift)memberLedger(mm2,"储值赠送",gift,0,
  (rp3?rp3.name+" 储值赠送":"储值赠送"));
 if(rp3&&gift>0)mpRecordUse(rp3,mm2,gift,ramt);
 mm2.rechargeTimes=(mm2.rechargeTimes||0)+1;
 var pkUsed=rcPackFor(ramt,mm2);
 if(pkUsed&&ramt>=pkUsed.amt){
  if(!mm2.packCounts)mm2.packCounts={};
  mm2.packCounts[pkUsed.id]=(mm2.packCounts[pkUsed.id]||0)+1;
  mm2.consumeOrder=pkUsed.consumeOrder||"giftFirst";
  if(pkUsed.firstUsePct>0)mm2.firstUsePct=pkUsed.firstUsePct;
  if(pkUsed.giftDays>0)mm2.giftExpireAt=couponDatePlus(pkUsed.giftDays);
  if(pkUsed.balanceValidDays>0)
   mm2.balanceExpireAt=couponDatePlus(pkUsed.balanceValidDays);
  mm2.lastPackRefundRule=pkUsed.refundRule||"proportional";
  mm2.lastPackInvoice=pkUsed.invoice!==false;
  if(pkUsed.couponId){var pkTpl=(S.coupons||[]).filter(function(c){
     return c.id===pkUsed.couponId})[0];
   if(pkTpl)for(var ci=0;ci<(pkUsed.couponQty||1);ci++){
    issueCouponTo(mm2,pkTpl,pkUsed.name||"储值套餐");
    pkTpl.stock=Math.max(0,(pkTpl.stock||0)-1);
    pkTpl.issued=(pkTpl.issued||0)+1}}
  if(pkUsed.giftDishName)
   memberLedger(mm2,"储值赠菜",0,0,(pkUsed.name||"储值套餐")
    +" 赠"+pkUsed.giftDishName);
  memberLedger(mm2,"储值套餐",0,0,(pkUsed.name||("充"+pkUsed.amt+"送"+pkUsed.gift))
   +(pkUsed.invoice===false?" · 不可开发票":" · 可开发票")
   +(pkUsed.giftDays>0?" · 赠送额"+pkUsed.giftDays+"天有效":""))}
 /* 原笔快照: 退款按这笔的套餐规则/赠送核销, 不套最近套餐 */
 var _pkSnap=(pkUsed&&ramt>=pkUsed.amt)?pkUsed:null;
 p.packId=_pkSnap?_pkSnap.id:"";
 p.refundRule=_pkSnap?(_pkSnap.refundRule||"proportional"):"proportional";
 if(_rcEntry){_rcEntry.pendingId=p.id;_rcEntry.packId=p.packId;
  _rcEntry.refundRule=p.refundRule;_rcEntry.giftAmt=gift;
  _rcEntry.refundedPrincipal=0;_rcEntry.giftClawed=0}
 var rcInviter=p.inviterPhone?S.members.filter(function(x){
   return x.phone===p.inviterPhone&&x.id!==mm2.id})[0]:null;
 (S.memberPromos||[]).forEach(function(pr){
  if(!memberPromoActive(pr)||!memberPromoAudienceOk(pr,mm2)
   ||!mpLimitOk(pr,mm2))return;
  if(pr.type==="储值有礼"&&ramt>=(pr.amt||0)){
   mpGrantCombo(pr,mm2,1,"储值有礼")}
  else if(pr.type==="充值送会员"&&ramt>=(pr.amt||0)&&pr.giftLevel){
   mm2.level=pr.giftLevel;
   if(pr.giftLevelDays>0)
    mm2.levelExpireAt=couponDatePlus(pr.giftLevelDays);
   memberLedger(mm2,"充值送会员",0,0,pr.name+" 送"+pr.giftLevel
    +(pr.giftLevelDays?" "+pr.giftLevelDays+"天":""));
   mpRecordUse(pr,mm2,0,ramt)}
  else if(pr.type==="储值助力返现"&&rcInviter&&pr.cashbackPct>0){
   var cb=Math.round(ramt*pr.cashbackPct)/100;
   [mm2,rcInviter].forEach(function(x){
    x.balance=Math.round(((x.balance||0)+cb)*100)/100;
    x.giftBalance=Math.round(((x.giftBalance||0)+cb)*100)/100;
    memberLedger(x,"储值助力返现",cb,0,pr.name)});
   mpRecordUse(pr,mm2,cb*2,ramt)}
  else if(pr.type==="储值分销"&&rcInviter&&pr.commissionPct>0){
   var cm=Math.round(ramt*pr.commissionPct)/100;
   rcInviter.balance=Math.round(((rcInviter.balance||0)+cm)*100)/100;
   rcInviter.giftBalance=Math.round(((rcInviter.giftBalance||0)+cm)*100)/100;
   memberLedger(rcInviter,"储值分销佣金",cm,0,pr.name+" · "+mm2.name+"储值");
   mpRecordUse(pr,mm2,cm,ramt)}});
 if(p.commission)mm2.commissionPerson=p.commission;
 /* 活动奖励逐笔关联: 本笔产生的新流水/新券记到 pending 与原流水,
    退款时按比例回收, 不留奖励白拿 */
 p.grantLedgerIds=(S.memberLedger||[]).filter(function(x){
  return !_ledBefore[x.id]&&x!==_rcEntry}).map(function(x){return x.id});
 p.grantCouponIds=(mm2.coupons||[]).filter(function(c){
  return !_couponBefore[c.id]}).map(function(c){return c.id});
 if(_rcEntry){_rcEntry.grantLedgerIds=p.grantLedgerIds.slice();
  _rcEntry.grantCouponIds=p.grantCouponIds.slice()}
 p.status="已入账";p.tradeNo=tradeNo||p.tradeNo||"";
 p.appliedAt=Date.now();
 if(outNo)payRecordUpdate(outNo,{status:"已支付",tradeNo:p.tradeNo});
 flushSave();
 return true}
var _rcRecoverBusy=false;
function rechargeRecoverPending(){
 if(_rcRecoverBusy||!window.S)return Promise.resolve(0);
 var list=rechargePendingList().filter(function(p){
  return p&&["待支付","待查单","已支付未入账"].indexOf(p.status)>=0});
 if(!list.length)return Promise.resolve(0);
 _rcRecoverBusy=true;
 var done=0,chain=Promise.resolve();
 list.forEach(function(p){
  chain=chain.then(function(){
   if(p.status==="已支付未入账"){
    if(rechargeApplyPending(p,p.tradeNo))done++;
    return}
   if(!payReady()||!p.outTradeNo)return;
   var c=ensurePayCfg();
   return payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:p.outTradeNo,
    tradeNo:p.tradeNo||""}).then(function(q){
    var st=payStatusOf(q);
    if(st==="paid"){
     var fen=typeof payResponseFen==="function"?payResponseFen(q):null;
     if(fen==null||fen!==Math.round((+p.ramt||0)*100)){
      p.status="金额异常待核对";p.note=fen==null?"渠道响应缺金额字段":"渠道金额分 "+fen;flushSave();return}
     p.status="已支付未入账";p.tradeNo=q.tradeNo||q.transactionId||"";
     payRecordUpdate(p.outTradeNo,{status:"已支付未入账",tradeNo:p.tradeNo});
     flushSave();
     if(rechargeApplyPending(p,p.tradeNo))done++}
    else if(st==="failed"){
     p.status="支付失败";
     payRecordUpdate(p.outTradeNo,{status:"支付失败"});flushSave()}
   }).catch(function(){})})});
 return chain.then(function(){
  _rcRecoverBusy=false;
  var left=rechargePendingList().filter(function(p){
   return p&&["待支付","待查单","已支付未入账","金额异常待核对"]
    .indexOf(p.status)>=0}).length;
  if(done){try{render()}catch(e){}
   toast("储值补单完成 "+done+" 笔，已入会员余额")}
  else if(left)toast("有 "+left+" 笔储值待查单，先查原单号不要重复收款");
  return done}).catch(function(){_rcRecoverBusy=false;return done})}
function payCollect(amount,method,label,authCode,onQr,onStatus,opts){
 opts=opts||{};
 var c=ensurePayCfg();
 var code=payMethodCode(method);
 if(authCode){
  if(/^1[0-5]\d{16}$/.test(authCode))code="wechat";
  else if(/^2[5-9]\d{14,22}$/.test(authCode))code="alipay";
  else return Promise.reject(new Error("付款码不对，重新扫客人付款码"))}
 /* 单号由调用方预生成并先落待处理记录: 崩溃/超时重试复用同一单号查单,
    不生成新单号让客人付两次 */
 var outTradeNo=opts.outTradeNo||("DSCJ"+Date.now().toString(36).toUpperCase()
  +Math.random().toString(36).slice(2,8).toUpperCase());
 var amountFen=Math.round(amount*100);
 ensurePayCfg();
 if(!payRecordsAll().some(function(x){return x.outTradeNo===outTradeNo}))
  payRecordAdd(Object.assign({outTradeNo:outTradeNo,tradeNo:"",method:code,
   amount:amount,amountFen:amountFen,status:"待支付",label:label},
   opts.pending||{}));
 else payRecordUpdate(outTradeNo,{status:"待支付"});
 flushSave();
 if(onStatus)onStatus(authCode?"正在扣款…":"正在生成收款码…");
 var deadline=Date.now()+c.timeoutSec*1000,tradeNo="";
 function errWith(code2,msg){var e=new Error(msg);e.code=code2;
  e.outTradeNo=outTradeNo;return e}
 function paidResolve(q,resolve){
  var fen=typeof payResponseFen==="function"?payResponseFen(q):null;
  if(fen==null||fen!==amountFen){
   payRecordUpdate(outTradeNo,{status:"金额异常待核对",
    note:fen==null?("渠道响应缺金额字段，应收分 "+amountFen):("渠道金额分 "+fen+"，应收分 "+amountFen)});flushSave();
   resolve({tradeNo:q.tradeNo||q.transactionId||tradeNo,
    outTradeNo:outTradeNo,method:code,amountMismatch:true});return}
  var tn=q.tradeNo||q.transactionId||tradeNo;
  /* 先落已支付未入账再让调用方入账: 两者之间崩溃, 重启可补单 */
  payRecordUpdate(outTradeNo,{tradeNo:tn,
   status:opts.pending?"已支付未入账":"已支付"});
  flushSave();
  resolve({tradeNo:tn,outTradeNo:outTradeNo,method:code})}
 function queryLoop(resolve,reject){
  payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,tradeNo:tradeNo})
  .then(function(q){
   var st=payStatusOf(q);
   if(st==="paid"){paidResolve(q,resolve);return}
   if(st==="failed"){
    payRecordUpdate(outTradeNo,{tradeNo:tradeNo,status:"支付失败"});
    flushSave();
    reject(errWith("pay_failed",q.message||q.msg||"客人取消或余额不足"));return}
   if(Date.now()>deadline){
    payRecordUpdate(outTradeNo,{status:"待查单"});flushSave();
    reject(errWith("pay_timeout","还没查到到账，先核对客人是否已付，不要重复收款"));return}
   if(onStatus)onStatus("等客人付款…");
   setTimeout(function(){queryLoop(resolve,reject)},2500)})
  .catch(function(){
   if(Date.now()>deadline){
    payRecordUpdate(outTradeNo,{status:"待查单"});flushSave();
    reject(errWith("pay_timeout","查单超时，先核对客人是否已付"));return}
   setTimeout(function(){queryLoop(resolve,reject)},3000)})}
 return payReq("/create",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,
  amountFen:amountFen,method:code,authCode:authCode||"",
  subject:S.store.name+" "+label,storeName:S.store.name})
 .then(function(d){
  tradeNo=d.tradeNo||d.transactionId||"";
  payRecordUpdate(outTradeNo,{tradeNo:tradeNo,status:"待支付"});
  if(onQr&&(d.codeUrl||d.qrCode||d.qrImageUrl))onQr(d,code);
  return new Promise(function(resolve,reject){
   if(payStatusOf(d)==="paid")queryLoop(resolve,reject);
   else setTimeout(function(){queryLoop(resolve,reject)},2000)})})
 .catch(function(e){
  /* 建单响应丢失不等于没扣款: 先按原单号查单再决定 */
  return new Promise(function(resolve,reject){
   payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,tradeNo:""})
   .then(function(q){
    if(payStatusOf(q)==="paid"){paidResolve(q,resolve);return}
    if(payStatusOf(q)==="failed"){
     payRecordUpdate(outTradeNo,{status:"支付失败",note:e.message||""});
     flushSave();reject(errWith("pay_failed",e.message||"支付失败"));return}
    payRecordUpdate(outTradeNo,{status:"待查单",note:e.message||""});
    flushSave();
    reject(errWith("pay_timeout","下单结果不确定，已按原单号冻结，先查单不要重复收款"))})
   .catch(function(){
    payRecordUpdate(outTradeNo,{status:"待查单",note:e.message||""});
    flushSave();
    reject(errWith("pay_timeout","下单结果不确定，已按原单号冻结，先查单不要重复收款"))})})})}
/* T181 平台对账: 真平台自动下载未接通(无真通道), 先做平台账单 CSV 导入与本地
   payRecords 按商户单号/平台交易号+金额(分)逐笔比对, 差异清单列出, 不静默 */
function payReconSplitLine(line,delim){
 var out=[],cur="",q=false;
 for(var i=0;i<line.length;i++){var ch=line[i];
  if(q){if(ch==='"'){if(line[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
  else if(ch==='"')q=true;
  else if(ch===delim){out.push(cur.trim());cur=""}
  else cur+=ch}
 out.push(cur.trim());return out}
