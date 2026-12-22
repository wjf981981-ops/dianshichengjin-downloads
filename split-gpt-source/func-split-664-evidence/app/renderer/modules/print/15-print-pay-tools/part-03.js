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
function payReconParseCsv(text){
 var lines=String(text||"").replace(/^\uFEFF/,"").split(/\r?\n/)
  .filter(function(x){return x.trim()});
 if(!lines.length)return{rows:[],error:"账单内容是空的"};
 var delim=lines[0].indexOf("\t")>=0?"\t":lines[0].indexOf(";")>=0&&lines[0].indexOf(",")<0?";":",";
 var head=payReconSplitLine(lines[0],delim).map(function(h){
  return h.replace(/^"|"$/g,"").trim()});
 var alias={outTradeNo:["outTradeNo","out_trade_no","商户订单号","商户单号","订单号","outtradeno"],
  tradeNo:["tradeNo","trade_no","transactionId","transaction_id","平台交易号","交易号","微信订单号","支付宝交易号","tradeno"],
  amountFen:["amountFen","amount_fen","金额分","amountfen"],
  amount:["amount","金额","交易金额","实收金额","totalAmount","total_amount","订单金额"],
  status:["status","状态","交易状态","支付状态"]};
 var col={};
 Object.keys(alias).forEach(function(k){
  col[k]=head.findIndex(function(h){
   return alias[k].some(function(a){return a.toLowerCase()===h.toLowerCase()})})});
 var hasHead=col.outTradeNo>=0||col.tradeNo>=0||col.amount>=0||col.amountFen>=0;
 if(!hasHead)col={outTradeNo:0,tradeNo:1,amount:2,status:3,amountFen:-1};
 var rows=[];
 lines.slice(hasHead?1:0).forEach(function(line,li){
  var f=payReconSplitLine(line,delim);
  var get=function(k){return col[k]>=0?(f[col[k]]||""):""};
  var fen=null;
  if(get("amountFen")!==""&&isFinite(+get("amountFen")))fen=Math.round(+get("amountFen"));
  else if(get("amount")!==""&&isFinite(parseFloat(String(get("amount")).replace(/[¥,元\s]/g,""))))
   fen=Math.round(parseFloat(String(get("amount")).replace(/[¥,元\s]/g,""))*100);
  rows.push({line:li+(hasHead?2:1),outTradeNo:get("outTradeNo"),
   tradeNo:get("tradeNo"),amountFen:fen,status:get("status")})});
 return{rows:rows,error:""}}
function payReconLocalFen(r){
 if(r.amountFen!=null&&isFinite(+r.amountFen))return Math.round(+r.amountFen);
 return Math.round((+r.amount||0)*100)}
function payReconStatusKind(s){
 s=String(s||"").toLowerCase();
 if(/退款|refunded|refund/.test(s))return"refund";
 if(/失败|关闭|取消|fail|closed|cancel/.test(s))return"failed";
 if(/已支付|支付成功|已到账|paid|success/.test(s))return"paid";
 if(/待支付|待查单|pending|processing/.test(s))return"pending";
 return""}
function payReconcileCsv(text){
 if(typeof payAdminOk==="function"&&!payAdminOk())
  return{ok:false,error:"平台对账仅老板/店长可做"};
 var parsed=payReconParseCsv(text);
 if(parsed.error)return{ok:false,error:parsed.error};
 var locals=payRecordsAll().slice();
 /* 同一商户单号可有多条流水(收款+退款), 逐条匹配不能按单号覆盖;
    旧逻辑 byOut 覆盖+金额取绝对值+不看状态: 平台已退款/失败/重复行
    金额相同全算对上, 对账形同虚设。 */
 var diffs=[],matched=0,seenLocal={};
 function locKey(r){return r.id!=null?String(r.id)
  :(r.outTradeNo||"")+"|"+(r.tradeNo||"")+"|"+(r.status||"")+"|"+payReconLocalFen(r)}
 parsed.rows.forEach(function(pr){
  if(!pr.outTradeNo&&!pr.tradeNo){
   diffs.push({kind:"平台行缺单号",line:pr.line,detail:"第"+pr.line+"行没有商户单号也没有平台交易号，无法比对"});return}
  var prKind=payReconStatusKind(pr.status);
  var cands=locals.filter(function(r){
   return (pr.outTradeNo&&String(r.outTradeNo||"")===pr.outTradeNo)
    ||(pr.tradeNo&&String(r.tradeNo||"")===pr.tradeNo)});
  if(!cands.length){diffs.push({kind:"平台有本地无",outTradeNo:pr.outTradeNo,
    tradeNo:pr.tradeNo,amountFen:pr.amountFen,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 本地没有记录，查是否漏记账/别店单"});return}
  var unused=cands.filter(function(r){return!seenLocal[locKey(r)]});
  if(!unused.length){
   diffs.push({kind:"平台重复行",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    amountFen:pr.amountFen,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 重复出现，本地只有 "
     +cands.length+" 条流水，查是否重复收款/账单重复导入"});return}
  var loc=unused.filter(function(r){
    return prKind&&payReconStatusKind(r.status)===prKind})[0]||unused[0];
  seenLocal[locKey(loc)]=1;
  var bad=false,locKind=payReconStatusKind(loc.status);
  if(pr.outTradeNo&&loc.outTradeNo&&pr.outTradeNo!==String(loc.outTradeNo)){
   diffs.push({kind:"商户单号不一致",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台商户单号 "+pr.outTradeNo+" ≠ 本地 "+loc.outTradeNo});bad=true}
  if(pr.tradeNo&&loc.tradeNo&&pr.tradeNo!==String(loc.tradeNo)){
   diffs.push({kind:"平台交易号不一致",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台交易号 "+pr.tradeNo+" ≠ 本地 "+loc.tradeNo});bad=true}
  if(prKind&&locKind&&prKind!==locKind){
   diffs.push({kind:"状态不一致",outTradeNo:pr.outTradeNo||loc.outTradeNo,
    tradeNo:pr.tradeNo||loc.tradeNo,
    detail:"平台状态「"+(pr.status||"")+"」≠ 本地状态「"+(loc.status||"")
     +"」，单号 "+(pr.outTradeNo||loc.outTradeNo)+" 逐笔核对"});bad=true}
  if(pr.amountFen==null){
   diffs.push({kind:"平台行缺金额",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 没有金额，无法核金额"});bad=true}
  else{
   var lf=payReconLocalFen(loc);
   /* 退款行平台金额可正可负, 两边都是退款才比绝对值; 其余带符号比 */
   var amtOk=(prKind==="refund"&&locKind==="refund")
    ?Math.abs(pr.amountFen)===Math.abs(lf):pr.amountFen===lf;
   if(!amtOk){
    diffs.push({kind:"金额不一致",outTradeNo:pr.outTradeNo||loc.outTradeNo,
     tradeNo:pr.tradeNo||loc.tradeNo,amountFen:pr.amountFen,localFen:lf,
     detail:"平台 "+money(pr.amountFen/100)+" 元 ≠ 本地 "+money(lf/100)
      +" 元（差 "+money((pr.amountFen-lf)/100)+" 元）"});bad=true}}
  if(!bad)matched++});
 locals.forEach(function(r){
  if(seenLocal[locKey(r)])return;
  if(["已支付","已退款","已支付未记账"].indexOf(r.status)<0)return;
  diffs.push({kind:"本地有平台无",outTradeNo:r.outTradeNo||"",tradeNo:r.tradeNo||"",
   localFen:payReconLocalFen(r),
   detail:"本地单 "+(r.outTradeNo||r.tradeNo)+"（"+r.status+" "+money(payReconLocalFen(r)/100)
    +" 元）平台账单里没有，查账单日期范围/是否未到账"})});
 var res={ok:true,at:localToday()+" "+nowT(),total:parsed.rows.length,
  matched:matched,diffCount:diffs.length,diffs:diffs.slice(0,500)};
 S.payReconLast={at:res.at,total:res.total,matched:matched,
  diffCount:diffs.length,diffs:diffs.slice(0,200)};
 log("平台对账","导入平台账单 "+res.total+" 笔，对上 "+matched+" 笔，差异 "+diffs.length+" 笔");
 save();return res}
function payReconHtml(){
 var r=S.payReconLast;if(!r)return "";
 return '<div id="payReconBox" style="margin-top:10px;border:1.5px solid '
  +(r.diffCount?"#c93b32":"#00a870")+';border-radius:12px;padding:10px 14px">'
  +'<b>上次对账 '+esc(r.at)+'：平台账单 '+r.total+' 笔，对上 '+r.matched
  +' 笔，差异 '+r.diffCount+' 笔</b>'
  +(r.diffs&&r.diffs.length?r.diffs.map(function(d){
    return '<div style="padding:4px 0;border-top:1px solid var(--line)"><span class="badge b-busy">'
     +esc(d.kind)+'</span> '+esc(d.detail||"")+'</div>'}).join("")
   :'<div class="muted">没有差异，平台与本地逐笔对上。</div>')
  +(r.diffCount>(r.diffs||[]).length?'<div class="muted">差异太多，只列前 '
    +(r.diffs||[]).length+' 笔，共 '+r.diffCount+' 笔</div>':"")
  +'</div>'}
function payAdminOk(){try{var r=currentRoleName();
 return r==="集团总经理"||r==="老板"||r==="店长"}catch(e){return false}}/*auditD-pay*/
function payGatewayCardHtml(){
 var c=ensurePayCfg();
 var ready=payReady();
 if(!payAdminOk())return '<div class="card" id="payGatewayCard"><h3>真支付（微信 / 支付宝）</h3>'
  +'<p class="muted">当前状态：<b>'+(ready?"已开通":"未开通")+'</b> · 支付设置仅老板/店长可查看修改</p></div>';
 return '<div class="card" id="payGatewayCard"><h3>真支付（微信 / 支付宝）</h3>'
  +'<p class="muted">开通后结账扫客人付款码或出示收款码，通道确认到账才结账，'
  +'退款原路退回。费率按服务商给的填（千分之几），只做记录。'
  +(ready?'当前状态：<b style="color:#00a870">已开通</b>'
    :'当前状态：<b>未开通</b>，结账微信/支付宝按线下已收款记账')+"</p>"
  +'<label class="switch"><input type="checkbox" id="pg-enabled"'
  +(c.enabled?" checked":"")+'> 开通真支付</label>'
  +'<div class="cols"><label class="f"><span>通道</span>'
  +'<select id="pg-mode" aria-label="支付通道">'
  +'<option value="provider"'+(c.mode==="provider"?" selected":"")+'>聚合支付服务商接口</option>'
  +'<option value="cloud"'+(c.mode==="cloud"?" selected":"")+'>点食成金云端代签（云端开通商户）</option>'
  +'</select></label>'
  +'<label class="f"><span>服务商接口地址</span><input id="pg-url" value="'
  +esc(c.apiUrl)+'" placeholder="https://服务商接口域名" aria-label="支付接口地址"></label>'
  +'<label class="f"><span>商户号</span><input id="pg-mch" value="'
  +esc(c.mchId)+'" placeholder="服务商给的商户号" aria-label="支付商户号"></label>'
  +'<label class="f"><span>接口密钥</span><input id="pg-secret" type="password" value="" '
  +'placeholder="'+(c.secret?"已保存，不回显；要改才填新的":"服务商给的密钥")
  +'" aria-label="支付接口密钥" autocomplete="off"></label>'
  +'<label class="f"><span>签名方式</span><select id="pg-sign" aria-label="支付签名方式">'
  +'<option value="md5"'+(c.signType==="md5"?" selected":"")+'>MD5（参数排序+key， 大写）</option>'
  +'<option value="none"'+(c.signType==="none"?" selected":"")+'>不签名（接口自带鉴权）</option>'
  +'</select></label>'
  +'<label class="f"><span>费率（千分之）</span><input id="pg-rate" type="number" step="0.1" min="0" value="'
  +esc(c.rate)+'" aria-label="支付费率"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="pay-gateway-save">保存真支付设置</button>'
  +'<button class="btn" data-act="pay-gateway-test">测试接口连接</button>'
  +'<span class="muted" id="pg-msg"></span></div>'
  +'<p class="muted" style="margin-top:10px">接口约定（给服务商/云端对接）：'
  +'POST 接口地址/create 下单（mchId、outTradeNo、amountFen 分、method wechat/alipay、'
  +'authCode 付款码可空、subject、sign），返回 tradeNo、codeUrl 收款码、status；'
  +'POST /query 查单返回 status=paid/pending/failed；POST /refund 退款；POST /close 关单。'
  +'云端代签模式由云端保管微信/支付宝商户证书签名，本机不存证书，要先云端登录。</p>'
  +(S.payRecords.length
   ?'<h3 style="margin-top:16px">真支付记录</h3>'
    +S.payRecords.slice(0,8).map(function(r){
      return '<div class="row" style="padding:7px 0;border-top:1px solid var(--line)">'
       +'<span class="badge '+(r.status==="已支付"?"b-free"
         :r.status==="已退款"?"b-res":"b-busy")+'">'+esc(r.status)+"</span>"
       +'<span class="grow">'+esc(r.label||"")+" · "
       +(r.method==="alipay"?"支付宝":"微信")+" · "+esc(r.time)
       +(r.tradeNo?'<br><span class="muted">交易号 '+esc(r.tradeNo)+"</span>":"")
       +'</span><b class="money">'+money(r.amount)+"</b></div>"}).join("")
   :'<p class="muted" style="margin-top:10px">暂无真支付记录，开通后每笔到账/退款都记在这里。</p>')
  +'<h3 style="margin-top:16px">平台账单对账</h3>'
  +'<p class="muted">真平台自动下载账单还没接通（要真通道开通后对接）；现在从服务商/微信/支付宝商户后台下载账单 CSV 导入这里，'
  +'按商户单号/平台交易号和金额与本地真支付记录逐笔比对，差异逐条列出。CSV 要有表头：商户订单号,平台交易号,金额,状态（金额单位元；也认 amountFen 分）。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px"><label class="btn pri">导入平台账单 CSV'
  +'<input type="file" id="pay-recon-file" accept=".csv,.tsv,.txt" style="display:none"></label>'
  +'<button class="btn" data-act="pay-recon-run">用下面粘贴的内容对账</button></div>'
  +'<label class="f" style="margin-top:8px"><span>或粘贴平台账单 CSV 内容</span>'
  +'<textarea id="pay-recon-text" rows="4" placeholder="商户订单号,平台交易号,金额,状态"></textarea></label>'
  +payReconHtml()
  +"</div>"}

/* ---------- 工具模块：计算器/截图/向日葵远程/输入法/解压/IP修改/浏览器/音乐/微信/驱动 ----------
   网页里能真做的（计算器、截图、改打印机IP记录）直接做；
   本地 exe（向日葵/搜狗/7-Zip/Chrome/酷狗/微信/驱动）网页不能直接启动，给官方打开/下载入口，不假装已启动。 */
var toolSel="",calcExpr="",calcHist=[],ipSelId="",shotUrl="",remotePass="";
var netBusy=false,netResults=null,qrGen={type:"text",text:"",size:320,label:"",done:""},
 barGen={type:"ean13",code:"690123456789",label:"",done:"",copies:12,size:50},
 barPrintMode=false,notePrintMode=false,
 noteSelId="",logKind="all",wxBusy=false,wxData=null,wxErr="",cacheInfo=null,
 diskInfo=null,diskBusy=false,diskErr=false;
function toolCopy(txt,msg){
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(txt).then(function(){toast(msg||"已复制")},
   function(){toast("复制没成功，手动选文字复制")});
 else toast("复制失败")}
function toolDownloadUrl(url,name){
 var a=document.createElement("a");a.href=url;a.download=name;
 document.body.appendChild(a);a.click();a.remove()}
var TOOLS=[
 ["receipt","单据","结账单/预结单/后厨单等每张单据，字段大小内容排序",""],
 ["calc","计算器","加减乘除、百分比，带历史记录",""],
 ["shot","截图","截当前页面，保存成图片",""],
 ["remote","远程协助","向日葵远程，填识别码给客服","向日葵"],
 ["ime","输入法","搜狗 / 微软拼音 / 系统触摸输入法",""],
 ["zip","解压软件","7-Zip 解 zip / rar / 7z",""],
 ["ip","IP修改","改打印机 IP、网关，同步打印设置",""],
 ["chrome","Google浏览器","Chrome 下载入口、打开网址",""],
 ["music","音乐","连接酷狗音乐听歌","酷狗"],
 ["wechat","微信","微信电脑版下载、扫码登录",""],
 ["driver","驱动","打印机驱动按品牌下载安装",""],
 ["net","网络测试","测外网通不通、延迟多少，附 连通测试 命令",""],
 ["qrgen","二维码生成","网址 / WiFi / 电话生成二维码下载",""],
 ["barcode","条码生成","EAN-13 / Code39 条码生成打印下载",""],
 ["note","记事本","交接班、采购清单，随手记随手存",""],
 ["links","常用网址","商家后台一键打开，可自己加",""],
 ["sysinfo","系统信息","本系统存储剩余容量、浏览器、屏幕、网络一览",""],
 ["cache","清理缓存","清浏览器缓存，不动营业数据",""],
 ["logexp","日志导出","操作日志、账号记录导出文件",""],
 ["weather","天气","查城市实时天气和未来7天",""],
 ["softcenter","软件中心","酷狗/搜狗/向日葵/微信/浏览器/解压/Office 一键安装",""],
 ["dianbao","点菜宝","各品牌点菜宝对接、基站设置",""]];
function toolLink(url,label,pri){
 return '<a class="btn'+(pri?" pri":"")+'" href="'+esc(safeLink(url)||"#")+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>'}
function __fsc4382(L){
if(toolSel==="barcode"&&barPrintMode)return {__r:1,v:(barcodePrintHtml())}
if(toolSel==="note"&&notePrintMode)return {__r:1,v:(notePrintHtml())}
L.cur=(TOOLS.filter(function(t){return t[0]===toolSel})[0]);
if(L.cur){
  return {__r:1,v:('<div class="sec-title"><b>工具 · '+L.cur[1]+'</b></div>'
   +'<div class="row" style="margin-bottom:14px">'
   +'<button class="btn big" data-act="tool-back">← 返回工具列表</button></div>'
   +'<div class="card" id="toolDetail">'+toolDetailHtml()+'</div>')}}
return {__r:1,v:('<div class="sec-title"><b>工具</b></div>'
  +'<div class="tool-grid">'+TOOLS.map(function(t){
    return '<button class="tool-card" data-act="tool-open" data-v="'+t[0]
     +'"><span class="tag">'+t[3]+'</span>'
     +'<div class="mic">'+icon(t[0])+'</div><b>'+t[1]+'</b></button>'}).join("")
  +'</div>')}
}
function vTools(){var L={__this:this,__args:arguments};var __hs=[__fsc4382];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* ----- 计算器：自己写解析，不用 eval ----- */
function calcEval(src){
 var s=String(src||"").replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/\s/g,"");
 if(!s)return null;
 var i=0;
 function peek(){return s.charAt(i)}
 function parseExpr(){var v=parseTerm();
  while(peek()==="+"||peek()==="-"){var op=s.charAt(i++);var r=parseTerm();
   if(v==null||r==null)return null;v=op==="+"?v+r:v-r}
  return v}
 function parseTerm(){var v=parseFactor();
  while(peek()==="*"||peek()==="/"){var op=s.charAt(i++);var r=parseFactor();
   if(v==null||r==null)return null;
   if(op==="/"){if(r===0)return null;v=v/r}else v=v*r}
  return v}
 function parseFactor(){
  if(peek()==="-"){i++;var n=parseFactor();return n==null?null:-n}
  if(peek()==="+"){i++;return parseFactor()}
  var v;
  if(peek()==="("){i++;v=parseExpr();if(peek()!==")")return null;i++}
  else{var m=s.slice(i).match(/^\d*\.?\d+/);if(!m)return null;i+=m[0].length;v=parseFloat(m[0])}
  while(peek()==="%"){i++;v=v/100}
  return v}
 var out=parseExpr();
 if(out==null||i!==s.length||!isFinite(out))return null;
 return out}
function calcFmt(n){
 if(n==null||!isFinite(n))return "—";
 var r=Math.round(n*1e10)/1e10;
 if(Math.abs(r)>=1e15||(r!==0&&Math.abs(r)<1e-9))return String(r);
 return r.toLocaleString("zh-CN",{maximumFractionDigits:10})}
function calcHtml(){
 var res=calcEval(calcExpr);
 var keys=["C","⌫","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","±","0",".","="];
 return '<h3>计算器</h3><div class="calc-wrap"><div>'
  +'<div class="calc-box"><div class="calc-screen">'
  +'<div class="calc-expr">'+esc(calcExpr||"0")+'</div>'
  +'<div class="calc-res">'+(calcExpr?calcFmt(res):"0")+'</div></div>'
  +'<div class="calc-keys">'+keys.map(function(k){
     var cls=k==="="?" eq":("C⌫%÷×−+±".indexOf(k)>=0?" op":"");
     return '<button class="calc-key'+cls+'" data-act="calc-key" data-v="'+k+'" aria-label="计算器 '+k+'">'+k+'</button>'}).join("")
  +'</div></div>'
  +'<div class="row" style="margin-top:14px"><button class="btn pri" data-act="calc-copy">复制结果</button>'
  +'<button class="btn" data-act="calc-clear">清空</button></div></div>'
  +'<div><h3 style="margin-bottom:8px">计算记录</h3>'
  +(calcHist.length?'<div class="calc-hist">'+calcHist.map(function(x){
      return '<div><span class="grow">'+esc(x.expr)+' = <b>'+esc(x.res)+'</b></span>'
       +'<button class="mini" data-act="calc-hist" data-v="'+esc(x.res.replace(/,/g,""))+'">用这个数</button></div>'}).join("")
     +'</div><div class="row" style="margin-top:12px"><button class="btn" data-act="calc-hist-clear">清记录</button></div>'
    :'<p class="muted">暂无记录</p>')
  +'<p class="muted" style="margin-top:14px"></p>'
  +'</div></div>'}
function calcPress(k){
 if(k==="C"){calcExpr=""}
 else if(k==="⌫"){calcExpr=calcExpr.slice(0,-1)}
 else if(k==="="){var r=calcEval(calcExpr);
  if(r==null){toast("这个式子算不出来，检查一下");return}
  calcHist.unshift({expr:calcExpr,res:calcFmt(r)});calcHist=calcHist.slice(0,30);
  calcExpr=String(Math.round(r*1e10)/1e10)}
 else if(k==="±"){
  var m=calcExpr.match(/(\d*\.?\d+%?)$/);
  if(m){var before=calcExpr.slice(0,calcExpr.length-m[0].length);
   calcExpr=before.endsWith("(-")&&calcExpr.endsWith(")")
    ?before.slice(0,-2)+m[0].slice(0,-1)
    :before+"(-"+m[0]+")"}
  else if(!calcExpr)calcExpr="(-"}
 else if("÷×−+%".indexOf(k)>=0){
  if(!calcExpr&&k!=="−")return;
  if(/[÷×−+%]$/.test(calcExpr))calcExpr=calcExpr.slice(0,-1);
  calcExpr+=k}
 else if(k==="."){
  var seg=calcExpr.split(/[÷×−+()%]/).pop();
  if(seg.indexOf(".")>=0)return;
  calcExpr+=(seg===""?"0.":".")}
 else{ /* 数字 */
  if(calcExpr==="0")calcExpr=k;else calcExpr+=k}
 render()}
/* ----- 截图：全屏/区域框选，保存后列表可删 -----
   电脑版存「图片/点食成金截图」文件夹（主进程），网页版存本机列表并下载一份。 */
var shotListCache=null,shotListDir="",shotListLoading=false;
function shotName(){
 var d=new Date(),pad=function(n){return (n<10?"0":"")+n};
 return "点食成金截图-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())
  +"-"+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())
  +"-"+Math.floor(Math.random()*900+100)+".png"}
function shotWebList(){
 try{var a=JSON.parse(localStorage.getItem("dscj-shots")||"[]");return Array.isArray(a)?a:[]}
 catch(e){return[]}}
function shotWebSaveList(a){
 try{localStorage.setItem("dscj-shots",JSON.stringify(a.slice(0,12)));return true}
 catch(e){return false}}
function shotRefreshList(){
 if(shotListLoading)return;shotListLoading=true;
 var done=function(items,dir){shotListLoading=false;shotListCache=items;shotListDir=dir||"";
  if(view==="tools"&&toolSel==="shot")render()};
 if(window.dscjTools&&dscjTools.shotList){
  dscjTools.shotList().then(function(r){
   done(r&&r.ok?(r.items||[]):[],r&&r.dir||"")}).catch(function(){done([],"")});
 }else done(shotWebList(),"本机浏览器（下载的图片在下载文件夹）")}
function shotHtml(){
 if(shotListCache===null&&!shotListLoading)setTimeout(shotRefreshList,0);
 var items=shotListCache||[];
 return '<h3>截图</h3>'
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="tool-shot">全屏截图</button>'
  +'<button class="btn big" data-act="tool-shot-region">区域截图</button>'
  +(shotUrl?'<button class="btn" data-act="tool-shot-copy">复制截图</button>':"")
  +((window.dscjTools&&dscjTools.shotOpenFolder)
    ?'<button class="btn" data-act="tool-shot-folder">打开截图文件夹</button>':"")
  +'</div>'
  +(shotListDir?'<p class="muted" style="margin-top:10px">保存位置：'+esc(shotListDir)+'</p>':"")
  +(shotUrl?'<div class="shot-preview"><img src="'+shotUrl+'" alt="刚截的页面截图预览"></div>':"")
  +'<h3 style="margin-top:18px">我的截图'+(items.length?"（"+items.length+" 张）":"")+'</h3>'
  +(items.length
   ?'<div class="shot-list">'+items.map(function(it){
      return '<div class="shot-item">'
       +(it.dataUrl?'<img src="'+it.dataUrl+'" alt="'+esc(it.name)+'">':"")
       +'<div class="shot-meta"><b>'+esc(it.name)+'</b>'
       +(it.size?'<span class="muted">'+Math.max(1,Math.round(it.size/1024))+" KB</span>":"")
       +'</div><div class="row">'
       +(it.dataUrl?'<a class="btn" href="'+it.dataUrl+'" download="'+esc(it.name)+'">保存一份</a>':"")
       +'<button class="btn danger" data-act="tool-shot-del" data-v="'+esc(it.name)+'">删除</button>'
       +'</div></div>'}).join("")+'</div>'
   :'<p class="muted">暂无截图</p>')
}
function shotSave(canvas){
 shotUrl=canvas.toDataURL("image/png");
 var name=shotName();
 if(window.dscjTools&&dscjTools.shotSave){
  dscjTools.shotSave(shotUrl,name).then(function(r){
   if(r&&r.ok){shotListCache=null;render();toast("截图已保存："+r.path)}
   else{toolDownloadUrl(shotUrl,name);render();toast("截图已下载保存")}
  }).catch(function(){toolDownloadUrl(shotUrl,name);render();toast("截图已下载保存")});
  return}
 var a=shotWebList();
 a.unshift({name:name,size:Math.round(shotUrl.length*3/4),mtime:Date.now(),dataUrl:shotUrl});
 if(!shotWebSaveList(a)){a=a.slice(0,4);shotWebSaveList(a)}
 shotListCache=null;
 toolDownloadUrl(shotUrl,name);
 render();toast("截图已保存，列表里可删除")}
function shotDelete(name){
 if(window.dscjTools&&dscjTools.shotDelete){
  dscjTools.shotDelete(name).then(function(r){
   shotListCache=null;
   if(shotUrl&&shotListCache===null)shotUrl="";
   render();toast(r&&r.ok?"截图已删除":"删除没成功")})
  .catch(function(){toast("删除没成功")});
  return}
 var a=shotWebList().filter(function(it){return it.name!==name});
 shotWebSaveList(a);shotListCache=null;shotUrl="";
 render();toast("截图已删除")}
/* 区域框选：在刚截的全屏图上拖框，确定后裁剪保存 */
function shotRegionPick(fullCanvas){
 var url=fullCanvas.toDataURL("image/png");
 var ov=document.createElement("div");ov.id="shotRegionOv";
 ov.style.cssText="position:fixed;inset:0;z-index:99999;background:#111;cursor:crosshair;touch-action:none";
 ov.innerHTML='<img alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none">'
  +'<div id="shotRegionBox" style="position:absolute;border:2px solid #e3c98f;background:rgba(227,201,143,.18);display:none;pointer-events:none"></div>'
  +'<div style="position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:rgba(20,18,12,.92);padding:10px 14px;border-radius:14px">'
  +'<span style="color:#fff3cf;font-size:16px">拖动框选要截的区域</span>'
  +'<button class="btn pri" id="shotRegionOk" disabled>确定截图</button>'
  +'<button class="btn" id="shotRegionCancel">取消</button></div>';
 ov.querySelector("img").src=url;
 document.body.appendChild(ov);
 var box=ov.querySelector("#shotRegionBox"),ok=ov.querySelector("#shotRegionOk");
 var start=null,rect=null;
 function pos(e){var t=e.touches&&e.touches[0]?e.touches[0]:e;return{x:t.clientX,y:t.clientY}}
 function down(e){if(e.target.tagName==="BUTTON")return;start=pos(e);rect=null;
  box.style.display="block";ok.disabled=true;e.preventDefault()}
 function move(e){if(!start)return;var p=pos(e);
  rect={x:Math.min(start.x,p.x),y:Math.min(start.y,p.y),
   w:Math.abs(p.x-start.x),h:Math.abs(p.y-start.y)};
  box.style.left=rect.x+"px";box.style.top=rect.y+"px";
  box.style.width=rect.w+"px";box.style.height=rect.h+"px";e.preventDefault()}
 function up(){if(rect&&rect.w>8&&rect.h>8)ok.disabled=false;start=null}
 ov.addEventListener("mousedown",down);ov.addEventListener("mousemove",move);
 ov.addEventListener("mouseup",up);
 ov.addEventListener("touchstart",down,{passive:false});
 ov.addEventListener("touchmove",move,{passive:false});
 ov.addEventListener("touchend",up);
 ov.querySelector("#shotRegionCancel").onclick=function(){ov.remove();toast("已取消区域截图")};
 ok.onclick=function(){
  if(!rect)return;
  var sx=fullCanvas.width/window.innerWidth,sy=fullCanvas.height/window.innerHeight;
  var cv=document.createElement("canvas");
  cv.width=Math.max(1,Math.round(rect.w*sx));cv.height=Math.max(1,Math.round(rect.h*sy));
  cv.getContext("2d").drawImage(fullCanvas,
   rect.x*sx,rect.y*sy,rect.w*sx,rect.h*sy,0,0,cv.width,cv.height);
  ov.remove();shotSave(cv)}}
function shotFallback(region){
 try{
  var w=Math.min(document.documentElement.scrollWidth,2560);
  var hgt=Math.min(document.documentElement.scrollHeight,4000);
  var clone=document.documentElement.cloneNode(true);
  clone.setAttribute("xmlns","http://www.w3.org/1999/xhtml");
  /* 去掉外链图片/脚本，避免画布被污染导致截图失败 */
  clone.querySelectorAll("img,script,link,iframe,video,canvas").forEach(function(n){n.remove()});
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+hgt+'">'
   +'<foreignObject width="100%" height="100%">'
   +new XMLSerializer().serializeToString(clone)+'</foreignObject></svg>';
  var img=new Image();
  img.onload=function(){
   var cv=document.createElement("canvas");cv.width=w;cv.height=hgt;
   var cx=cv.getContext("2d");cx.fillStyle="#e7e2d5";cx.fillRect(0,0,w,hgt);
   try{cx.drawImage(img,0,0);if(region)shotRegionPick(cv);else shotSave(cv)}
   catch(e){toast("这个浏览器不让网页截图，按 Win+Shift+S 截屏")}
   URL.revokeObjectURL(img.src)};
  img.onerror=function(){toast("截图没成功，按 Win+Shift+S 截屏")};
  img.src=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
 }catch(e){toast("截图没成功，按 Win+Shift+S 截屏")}}
var shotToken=0;
function toolShot(region){
 var my=++shotToken,done=false;
 toast(region?"正在准备区域截图":"正在截图");
 var deliver=function(cv){if(region)shotRegionPick(cv);else shotSave(cv)};
 if(window.dscjTools&&dscjTools.capture){dscjTools.capture().then(function(r){
   if(done)return;done=true;
   if(r&&r.ok&&r.dataUrl){var img=new Image();img.onload=function(){
     var cv=document.createElement("canvas");cv.width=img.width;cv.height=img.height;
     cv.getContext("2d").drawImage(img,0,0);deliver(cv)};
     img.onerror=function(){shotFallback(region)};img.src=r.dataUrl}
   else shotFallback(region)}).catch(function(){if(!done){done=true;shotFallback(region)}});return}
 setTimeout(function(){if(!done&&my===shotToken){done=true;shotFallback(region)}},15000);
 if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia){
  navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"browser"},audio:false})
  .then(function(stream){
   if(done){stream.getTracks().forEach(function(t){t.stop()});return}
   done=true;
   var v=document.createElement("video");v.muted=true;v.srcObject=stream;
   v.onloadedmetadata=function(){v.play().then(function(){
    setTimeout(function(){
     var scale=Math.min(1,2560/v.videoWidth);
     var cv=document.createElement("canvas");
     cv.width=Math.round(v.videoWidth*scale);cv.height=Math.round(v.videoHeight*scale);
     cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height);
     stream.getTracks().forEach(function(t){t.stop()});
     deliver(cv)},350)}).catch(function(){
      stream.getTracks().forEach(function(t){t.stop()});shotFallback(region)})};
  }).catch(function(){if(!done){done=true;shotFallback(region)}});
 }else if(!done){done=true;shotFallback(region)}}
