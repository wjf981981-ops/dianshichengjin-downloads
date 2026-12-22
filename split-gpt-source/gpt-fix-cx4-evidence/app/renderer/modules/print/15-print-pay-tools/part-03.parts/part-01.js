/* split-deep2: modules/print/15-print-pay-tools.js 第1515-2307行 (part 3/5), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc105054(__fsL105053){
__fsL105053._refundRecord=function _refundRecord(status,note){
  /* 同一退款单号只留一笔流水: 重试不重复记, 成功覆盖待确认 */
  var _ex=(typeof payRecordsAll==="function"?payRecordsAll():[])
   .filter(function(x){return x&&x.outRefundNo===__fsL105053._outRefundNo})[0];
  if(_ex){_ex.status=status;_ex.note=note;_ex.amount=-__fsL105053.amount;save();return}
  payRecordAdd({outTradeNo:__fsL105053.b.payOutTradeNo||"",tradeNo:__fsL105053.b.payTradeNo||"",
   outRefundNo:__fsL105053._outRefundNo,
   method:payMethodCode(__fsL105053.b.method),amount:-__fsL105053.amount,status:status,
   label:__fsL105053.b.label,note:note})};
}
function __fsc105055(__fsL105053){
__fsL105053._refundMismatch=function _refundMismatch(d){
  if(!d||typeof d!=="object")return "";
  var _rn=d.outRefundNo||d.refundNo||d.out_refund_no||"";
  if(_rn&&String(_rn)!==String(__fsL105053._outRefundNo))
   return "通道退款单号 "+_rn+" 与本单 "+__fsL105053._outRefundNo+" 不符";
  if(d.outTradeNo&&__fsL105053.b.payOutTradeNo
    &&String(d.outTradeNo)!==String(__fsL105053.b.payOutTradeNo))
   return "通道商户单号 "+d.outTradeNo+" 与原单不符";
  var _fen=refundResponseFen(d);
  if(_fen!=null&&_fen!==Math.round(__fsL105053.amount*100))
   return "通道退款金额 "+money(_fen/100)+" 与应退 "+money(__fsL105053.amount)+" 不符";
  return ""};
}
function __fsc105056(__fsL105053){
__fsL105053._refundOk=function _refundOk(d){
  var _mm=__fsL105053._refundMismatch(d);
  if(_mm)return __fsL105053._refundPending(d,_mm);
  __fsL105053._refundRecord("已退款",(__fsL105053.reason||"")+" 退款单号 "+__fsL105053._outRefundNo);
  log("真支付退款",__fsL105053.b.id+" "+money(__fsL105053.amount)+" "+(__fsL105053.reason||"")
   +" 退款单号 "+__fsL105053._outRefundNo);
  return d};
__fsL105053._refundPending=function _refundPending(d,why){
  __fsL105053._refundRecord("退款待确认","退款单号 "+__fsL105053._outRefundNo
   +(why?" "+why:" 通道状态 "
    +String((d&&(d.refundStatus||d.status))||"无")));
  var e=new Error(why?why+"，已停下没落账，退款单号 "+__fsL105053._outRefundNo
   :"通道退款状态未确认（"
   +String((d&&(d.refundStatus||d.status))||"无状态")
   +"），退款单号 "+__fsL105053._outRefundNo);
  e.pending=true;throw e};
}
function __fsp105057(__fsL105053){return (payReq("/refund",{mchId:__fsL105053.c.mchId,currency:"CNY",
  outTradeNo:__fsL105053.b.payOutTradeNo||"",tradeNo:__fsL105053.b.payTradeNo||"",
  outRefundNo:__fsL105053._outRefundNo,refundKey:__fsL105053._outRefundNo,
  amountFen:Math.round(__fsL105053.amount*100),reason:__fsL105053.reason||"退款"}))}
function __fsc105060(__fsL105053){
__fsL105053._fail=(payBizFailMsg(__fsL105053.d));
if(__fsL105053._fail)throw new Error(__fsL105053._fail);
if(refundChannelStatusOk(__fsL105053.d))return {__r:1,v:(__fsL105053.__up._refundOk(__fsL105053.d))};
if(/refund_fail|refund_failed/.test(
     String((__fsL105053.d&&__fsL105053.d.refundStatus)||"").toLowerCase())
    ||(payStatusOf(__fsL105053.d)==="failed"
     &&/refund_fail|refund_failed|failed|fail/.test(
      String((__fsL105053.d&&(__fsL105053.d.refundStatus||__fsL105053.d.status))||"").toLowerCase())))
   throw new Error(__fsL105053.d.message||__fsL105053.d.msg||"通道退款失败，没落账");
}
function __fsc105061(__fsL105053){
return {__r:1,v:(payReq("/query",{mchId:__fsL105053.__up.c.mchId,currency:"CNY",
   outTradeNo:__fsL105053.__up.b.payOutTradeNo||"",tradeNo:__fsL105053.__up.b.payTradeNo||"",
   outRefundNo:__fsL105053.__up._outRefundNo})
  .then(function(q){
   if(refundChannelStatusOk(q))return __fsL105053.__up._refundOk(q);
   return __fsL105053.__up._refundPending(q)})
  .catch(function(e){if(e&&e.pending)throw e;
   return __fsL105053.__up._refundPending(__fsL105053.d)}))};
}
function __fsd105059(Lup,__this,__args,d){var __fsL105053={__up:Lup,__this:__this,__args:__args};__fsL105053.d=d;var __hs=[__fsc105060,__fsc105061];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105053);if(__o&&__o.__r)return __o.v}}
function __fsp105058(__fsL105053){return (function (d){return __fsd105059(__fsL105053,this,arguments,d)})}
function __fsc105062(__fsL105053){
__fsL105053.c=(ensurePayCfg());
__fsL105053.amount=Math.round((+__fsL105053.amount||0)*100)/100;
__fsL105053._refundMax=(Math.max(0,Math.round((+__fsL105053.b.paid||0)*100)/100));
if(!(__fsL105053.amount>0)||__fsL105053.amount>__fsL105053._refundMax+0.005)
  return {__r:1,v:(Promise.reject(new Error("退款金额 "+money(__fsL105053.amount)
   +" 超过这单可退金额 "+money(__fsL105053._refundMax)+"，已拦下没发通道")))};
if(!__fsL105053.b.payTradeNo&&!__fsL105053.b.payOutTradeNo)
  return {__r:1,v:(Promise.reject(new Error("这单不是真支付，没有交易号可原路退")))};
if(!payReady())
  return {__r:1,v:(Promise.reject(new Error("真支付未开通或配置被改，先在系统设置→真支付恢复配置再退款")))};
__fsL105053._outRefundNo=(__fsL105053.refundKey||__fsL105053.b._pendingRefundKey
  ||(__fsL105053.b.id+"-R"+Math.round(__fsL105053.amount*100)));
return {__r:1,v:(__fsp105057(__fsL105053).then(__fsp105058(__fsL105053)))};
}
function refundBillReal(b,amount,reason,refundKey){var __fsL105053={__this:this,__args:arguments};__fsL105053.b=b;__fsL105053.amount=amount;__fsL105053.reason=reason;__fsL105053.refundKey=refundKey;var __hs=[__fsc105054,__fsc105055,__fsc105056,__fsc105062];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105053);if(__o&&__o.__r)return __o.v}}
/* ---------- 储值待处理补单 ----------
   在线储值发起前先落 S.rechargePending(单号/会员/金额/赠送/积分)并 flush,
   支付成功先标已支付未入账再入账; 崩溃/关窗/超时后重启扫描:
   已支付未入账直接补入, 待查单按原单号查通道, 不新单号重复收款。
   入账以 pending 状态+流水单号双重幂等。 */
function rechargePendingList(){
 if(!Array.isArray(S.rechargePending))S.rechargePending=[];
 return S.rechargePending}
function __fsc105064(__fsL105063){
if(!__fsL105063.mm2.packCounts)__fsL105063.mm2.packCounts={};
__fsL105063.mm2.packCounts[__fsL105063.pkUsed.id]=(__fsL105063.mm2.packCounts[__fsL105063.pkUsed.id]||0)+1;
__fsL105063.mm2.consumeOrder=__fsL105063.pkUsed.consumeOrder||"giftFirst";
if(__fsL105063.pkUsed.firstUsePct>0)__fsL105063.mm2.firstUsePct=__fsL105063.pkUsed.firstUsePct;
if(__fsL105063.pkUsed.giftDays>0)__fsL105063.mm2.giftExpireAt=couponDatePlus(__fsL105063.pkUsed.giftDays);
if(__fsL105063.pkUsed.balanceValidDays>0)
   __fsL105063.mm2.balanceExpireAt=couponDatePlus(__fsL105063.pkUsed.balanceValidDays);
__fsL105063.mm2.lastPackRefundRule=__fsL105063.pkUsed.refundRule||"proportional";
__fsL105063.mm2.lastPackInvoice=__fsL105063.pkUsed.invoice!==false;
}
function __fsc105065(__fsL105063){
if(__fsL105063.pkUsed.couponId){__fsL105063.pkTpl=((S.coupons||[]).filter(function(c){
     return c.id===__fsL105063.pkUsed.couponId})[0]);
   if(__fsL105063.pkTpl)for(__fsL105063.ci=(0);__fsL105063.ci<(__fsL105063.pkUsed.couponQty||1);__fsL105063.ci++){
    issueCouponTo(__fsL105063.mm2,__fsL105063.pkTpl,__fsL105063.pkUsed.name||"储值套餐");
    __fsL105063.pkTpl.stock=Math.max(0,(__fsL105063.pkTpl.stock||0)-1);
    __fsL105063.pkTpl.issued=(__fsL105063.pkTpl.issued||0)+1}}
if(__fsL105063.pkUsed.giftDishName)
   memberLedger(__fsL105063.mm2,"储值赠菜",0,0,(__fsL105063.pkUsed.name||"储值套餐")
    +" 赠"+__fsL105063.pkUsed.giftDishName);
memberLedger(__fsL105063.mm2,"储值套餐",0,0,(__fsL105063.pkUsed.name||("充"+__fsL105063.pkUsed.amt+"送"+__fsL105063.pkUsed.gift))
   +(__fsL105063.pkUsed.invoice===false?" · 不可开发票":" · 可开发票")
   +(__fsL105063.pkUsed.giftDays>0?" · 赠送额"+__fsL105063.pkUsed.giftDays+"天有效":""))
}
function __fsp105067(__fsL105063){return (S.memberPromos||[])}
function __fsc105070(__fsL105063){
mpGrantCombo(__fsL105063.pr,__fsL105063.__up.mm2,1,"储值有礼")
}
function __fsc105072(__fsL105063){
__fsL105063.__up.mm2.level=__fsL105063.pr.giftLevel;
if(__fsL105063.pr.giftLevelDays>0)
    __fsL105063.__up.mm2.levelExpireAt=couponDatePlus(__fsL105063.pr.giftLevelDays);
memberLedger(__fsL105063.__up.mm2,"充值送会员",0,0,__fsL105063.pr.name+" 送"+__fsL105063.pr.giftLevel
    +(__fsL105063.pr.giftLevelDays?" "+__fsL105063.pr.giftLevelDays+"天":""));
mpRecordUse(__fsL105063.pr,__fsL105063.__up.mm2,0,__fsL105063.__up.ramt)
}
function __fsc105074(__fsL105063){
if(__fsL105063.pr.type==="储值助力返现"&&__fsL105063.__up.rcInviter&&__fsL105063.pr.cashbackPct>0){
   __fsL105063.cb=(Math.round(__fsL105063.__up.ramt*__fsL105063.pr.cashbackPct)/100);
   [__fsL105063.__up.mm2,__fsL105063.__up.rcInviter].forEach(function(x){
    x.balance=Math.round(((x.balance||0)+__fsL105063.cb)*100)/100;
    x.giftBalance=Math.round(((x.giftBalance||0)+__fsL105063.cb)*100)/100;
    memberLedger(x,"储值助力返现",__fsL105063.cb,0,__fsL105063.pr.name)});
   mpRecordUse(__fsL105063.pr,__fsL105063.__up.mm2,__fsL105063.cb*2,__fsL105063.__up.ramt)}
  else if(__fsL105063.pr.type==="储值分销"&&__fsL105063.__up.rcInviter&&__fsL105063.pr.commissionPct>0){
   __fsL105063.cm=(Math.round(__fsL105063.__up.ramt*__fsL105063.pr.commissionPct)/100);
   __fsL105063.__up.rcInviter.balance=Math.round(((__fsL105063.__up.rcInviter.balance||0)+__fsL105063.cm)*100)/100;
   __fsL105063.__up.rcInviter.giftBalance=Math.round(((__fsL105063.__up.rcInviter.giftBalance||0)+__fsL105063.cm)*100)/100;
   memberLedger(__fsL105063.__up.rcInviter,"储值分销佣金",__fsL105063.cm,0,__fsL105063.pr.name+" · "+__fsL105063.__up.mm2.name+"储值");
   mpRecordUse(__fsL105063.pr,__fsL105063.__up.mm2,__fsL105063.cm,__fsL105063.__up.ramt)}
}
function __fsc105076(__fsL105063){
if(__fsL105063.pr.type==="充值送会员"&&__fsL105063.__up.ramt>=(__fsL105063.pr.amt||0)&&__fsL105063.pr.giftLevel){var __fso105073=__fsc105072(__fsL105063);if(__fso105073&&(__fso105073.__r||__fso105073.__b||__fso105073.__c))return __fso105073;}else{var __fso105075=__fsc105074(__fsL105063);if(__fso105075&&(__fso105075.__r||__fso105075.__b||__fso105075.__c))return __fso105075;}
}
function __fsc105078(__fsL105063){
if(!memberPromoActive(__fsL105063.pr)||!memberPromoAudienceOk(__fsL105063.pr,__fsL105063.__up.mm2)
   ||!mpLimitOk(__fsL105063.pr,__fsL105063.__up.mm2))return {__r:1,v:undefined};
}
function __fsc105079(__fsL105063){
if(__fsL105063.pr.type==="储值有礼"&&__fsL105063.__up.ramt>=(__fsL105063.pr.amt||0)){var __fso105071=__fsc105070(__fsL105063);if(__fso105071&&(__fso105071.__r||__fso105071.__b||__fso105071.__c))return __fso105071;}else{var __fso105077=__fsc105076(__fsL105063);if(__fso105077&&(__fso105077.__r||__fso105077.__b||__fso105077.__c))return __fso105077;}
}
function __fsd105069(Lup,__this,__args,pr){var __fsL105063={__up:Lup,__this:__this,__args:__args};__fsL105063.pr=pr;var __hs=[__fsc105078,__fsc105079];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105063);if(__o&&__o.__r)return __o.v}}
function __fsp105068(__fsL105063){return (function (pr){return __fsd105069(__fsL105063,this,arguments,pr)})}
function __fsc105080(__fsL105063){
if(!__fsL105063.p||__fsL105063.p.status==="已入账")return {__r:1,v:(false)};
ensureMemberCfg();
__fsL105063.mm2=(memberById(__fsL105063.p.memberId));
if(!__fsL105063.mm2){__fsL105063.p.status="会员不存在待核对";flushSave();return {__r:1,v:(false)};}
__fsL105063.outNo=(__fsL105063.p.outTradeNo||"");
__fsL105063.already=(allMemberLedger()
  .some(function(x){return x&&x.type==="储值"&&__fsL105063.outNo
   &&String(x.note||"").indexOf(__fsL105063.outNo)>=0}));
if(__fsL105063.already){__fsL105063.p.status="已入账";__fsL105063.p.appliedAt=Date.now();flushSave();return {__r:1,v:(false)};}
__fsL105063.ramt=(+__fsL105063.p.ramt||0);__fsL105063.gift=(+__fsL105063.p.gift||0);__fsL105063.rpts=(+__fsL105063.p.rpts||0);
__fsL105063._ledBefore=({});__fsL105063._couponBefore=({});
}
function __fsc105081(__fsL105063){
(S.memberLedger||[]).forEach(function(x){__fsL105063._ledBefore[x.id]=1});
(__fsL105063.mm2.coupons||[]).forEach(function(c){__fsL105063._couponBefore[c.id]=1});
__fsL105063.rp3=(__fsL105063.p.promoId?(S.memberPromos||[]).filter(function(x){
  return x.id===__fsL105063.p.promoId})[0]:null);
__fsL105063.mm2.balance=Math.round(((__fsL105063.mm2.balance||0)+__fsL105063.ramt+__fsL105063.gift)*100)/100;
__fsL105063.mm2.giftBalance=Math.round(((__fsL105063.mm2.giftBalance||0)+__fsL105063.gift)*100)/100;
__fsL105063.mm2.points=(__fsL105063.mm2.points||0)+__fsL105063.rpts;
__fsL105063._rcEntry=(memberLedger(__fsL105063.mm2,"储值",__fsL105063.ramt,__fsL105063.rpts,(__fsL105063.p.method||"")
  +(__fsL105063.p.modeSnap==="fixed"?"固定储值":"自定义储值")
  +(__fsL105063.outNo?" · 储值单 "+__fsL105063.outNo:"")
  +(__fsL105063.tradeNo?" · 真支付交易号 "+__fsL105063.tradeNo:"")
  +(__fsL105063.rpts?" · 赠送积分 "+__fsL105063.rpts:"")));
if(__fsL105063.gift)memberLedger(__fsL105063.mm2,"储值赠送",__fsL105063.gift,0,
  (__fsL105063.rp3?__fsL105063.rp3.name+" 储值赠送":"储值赠送"));
if(__fsL105063.rp3&&__fsL105063.gift>0)mpRecordUse(__fsL105063.rp3,__fsL105063.mm2,__fsL105063.gift,__fsL105063.ramt);
__fsL105063.mm2.rechargeTimes=(__fsL105063.mm2.rechargeTimes||0)+1;
__fsL105063.pkUsed=(rcPackFor(__fsL105063.ramt,__fsL105063.mm2));
}
function __fsc105082(__fsL105063){
if(__fsL105063.pkUsed&&__fsL105063.ramt>=__fsL105063.pkUsed.amt){var __fso105066=__fsc105064(__fsL105063);if(!__fso105066)__fso105066=__fsc105065(__fsL105063);if(__fso105066&&(__fso105066.__r||__fso105066.__b||__fso105066.__c))return __fso105066;}
__fsL105063._pkSnap=((__fsL105063.pkUsed&&__fsL105063.ramt>=__fsL105063.pkUsed.amt)?__fsL105063.pkUsed:null);
__fsL105063.p.packId=__fsL105063._pkSnap?__fsL105063._pkSnap.id:"";
__fsL105063.p.refundRule=__fsL105063._pkSnap?(__fsL105063._pkSnap.refundRule||"proportional"):"proportional";
if(__fsL105063._rcEntry){__fsL105063._rcEntry.pendingId=__fsL105063.p.id;__fsL105063._rcEntry.packId=__fsL105063.p.packId;
  __fsL105063._rcEntry.refundRule=__fsL105063.p.refundRule;__fsL105063._rcEntry.giftAmt=__fsL105063.gift;
  __fsL105063._rcEntry.refundedPrincipal=0;__fsL105063._rcEntry.giftClawed=0}
__fsL105063.rcInviter=(__fsL105063.p.inviterPhone?S.members.filter(function(x){
   return x.phone===__fsL105063.p.inviterPhone&&x.id!==__fsL105063.mm2.id})[0]:null);
void(__fsp105067(__fsL105063).forEach(__fsp105068(__fsL105063)));
if(__fsL105063.p.commission)__fsL105063.mm2.commissionPerson=__fsL105063.p.commission;
}
function __fsc105083(__fsL105063){
__fsL105063.p.grantLedgerIds=(S.memberLedger||[]).filter(function(x){
  return !__fsL105063._ledBefore[x.id]&&x!==__fsL105063._rcEntry}).map(function(x){return x.id});
__fsL105063.p.grantCouponIds=(__fsL105063.mm2.coupons||[]).filter(function(c){
  return !__fsL105063._couponBefore[c.id]}).map(function(c){return c.id});
if(__fsL105063._rcEntry){__fsL105063._rcEntry.grantLedgerIds=__fsL105063.p.grantLedgerIds.slice();
  __fsL105063._rcEntry.grantCouponIds=__fsL105063.p.grantCouponIds.slice()}
__fsL105063.p.status="已入账";
__fsL105063.p.tradeNo=__fsL105063.tradeNo||__fsL105063.p.tradeNo||"";
__fsL105063.p.appliedAt=Date.now();
if(__fsL105063.outNo)payRecordUpdate(__fsL105063.outNo,{status:"已支付",tradeNo:__fsL105063.p.tradeNo});
flushSave();
return {__r:1,v:(true)};
}
function rechargeApplyPending(p,tradeNo){var __fsL105063={__this:this,__args:arguments};__fsL105063.p=p;__fsL105063.tradeNo=tradeNo;var __hs=[__fsc105080,__fsc105081,__fsc105082,__fsc105083];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105063);if(__o&&__o.__r)return __o.v}}
var _rcRecoverBusy=false;
function __fsc105090(__fsL105084){
if(__fsL105084.__up.p.status==="已支付未入账"){
    if(rechargeApplyPending(__fsL105084.__up.p,__fsL105084.__up.p.tradeNo))__fsL105084.__up.__up.done++;
    return {__r:1,v:undefined};}
if(!payReady()||!__fsL105084.__up.p.outTradeNo)return {__r:1,v:undefined};
__fsL105084.c=(ensurePayCfg());
}
function __fsc105091(__fsL105084){
return {__r:1,v:(payReq("/query",{mchId:__fsL105084.c.mchId,currency:"CNY",outTradeNo:__fsL105084.__up.p.outTradeNo,
    tradeNo:__fsL105084.__up.p.tradeNo||""}).then(function(q){
    var st=payStatusOf(q);
    if(st==="paid"){
     var fen=typeof payResponseFen==="function"?payResponseFen(q):null;
     if(fen==null||fen!==Math.round((+__fsL105084.__up.p.ramt||0)*100)){
      __fsL105084.__up.p.status="金额异常待核对";__fsL105084.__up.p.note=fen==null?"渠道响应缺金额字段":"渠道金额分 "+fen;flushSave();return}
     __fsL105084.__up.p.status="已支付未入账";__fsL105084.__up.p.tradeNo=q.tradeNo||q.transactionId||"";
     payRecordUpdate(__fsL105084.__up.p.outTradeNo,{status:"已支付未入账",tradeNo:__fsL105084.__up.p.tradeNo});
     flushSave();
     if(rechargeApplyPending(__fsL105084.__up.p,__fsL105084.__up.p.tradeNo))__fsL105084.__up.__up.done++}
    else if(st==="failed"){
     __fsL105084.__up.p.status="支付失败";
     payRecordUpdate(__fsL105084.__up.p.outTradeNo,{status:"支付失败"});flushSave()}
   }).catch(function(){}))};
}
function __fsd105089(Lup,__this,__args){var __fsL105084={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc105090,__fsc105091];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105084);if(__o&&__o.__r)return __o.v}}
function __fsp105088(__fsL105084){return (function (){return __fsd105089(__fsL105084,this,arguments)})}
function __fsp105087(__fsL105084){return ((__fsL105084.__up.chain).then(__fsp105088(__fsL105084)))}
function __fsc105092(__fsL105084){
void((__fsL105084.__up.chain = __fsp105087(__fsL105084)));
}
function __fsd105086(Lup,__this,__args,p){var __fsL105084={__up:Lup,__this:__this,__args:__args};__fsL105084.p=p;var __hs=[__fsc105092];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105084);if(__o&&__o.__r)return __o.v}}
function __fsp105085(__fsL105084){return (function (p){return __fsd105086(__fsL105084,this,arguments,p)})}
function __fsc105093(__fsL105084){
if(_rcRecoverBusy||!window.S)return {__r:1,v:(Promise.resolve(0))};
__fsL105084.list=(rechargePendingList().filter(function(p){
  return p&&["待支付","待查单","已支付未入账"].indexOf(p.status)>=0}));
if(!__fsL105084.list.length)return {__r:1,v:(Promise.resolve(0))};
_rcRecoverBusy=true;
__fsL105084.done=(0);__fsL105084.chain=(Promise.resolve());
void((__fsL105084.list).forEach(__fsp105085(__fsL105084)));
return {__r:1,v:(__fsL105084.chain.then(function(){
  _rcRecoverBusy=false;
  var left=rechargePendingList().filter(function(p){
   return p&&["待支付","待查单","已支付未入账","金额异常待核对"]
    .indexOf(p.status)>=0}).length;
  if(__fsL105084.done){try{render()}catch(e){}
   toast("储值补单完成 "+__fsL105084.done+" 笔，已入会员余额")}
  else if(left)toast("有 "+left+" 笔储值待查单，先查原单号不要重复收款");
  return __fsL105084.done}).catch(function(){_rcRecoverBusy=false;return __fsL105084.done}))};
}
function rechargeRecoverPending(){var __fsL105084={__this:this,__args:arguments};var __hs=[__fsc105093];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105084);if(__o&&__o.__r)return __o.v}}
function __fsc105095(__fsL105094){
__fsL105094.errWith=function errWith(code2,msg){var e=new Error(msg);e.code=code2;
  e.outTradeNo=__fsL105094.outTradeNo;return e};
__fsL105094.paidResolve=function paidResolve(q,resolve){
  var fen=typeof payResponseFen==="function"?payResponseFen(q):null;
  if(fen==null||fen!==__fsL105094.amountFen){
   payRecordUpdate(__fsL105094.outTradeNo,{status:"金额异常待核对",
    note:fen==null?("渠道响应缺金额字段，应收分 "+__fsL105094.amountFen):("渠道金额分 "+fen+"，应收分 "+__fsL105094.amountFen)});flushSave();
   resolve({tradeNo:q.tradeNo||q.transactionId||__fsL105094.tradeNo,
    outTradeNo:__fsL105094.outTradeNo,method:__fsL105094.code,amountMismatch:true});return}
  var tn=q.tradeNo||q.transactionId||__fsL105094.tradeNo;
  /* 先落已支付未入账再让调用方入账: 两者之间崩溃, 重启可补单 */
  payRecordUpdate(__fsL105094.outTradeNo,{tradeNo:tn,
   status:__fsL105094.opts.pending?"已支付未入账":"已支付"});
  flushSave();
  resolve({tradeNo:tn,outTradeNo:__fsL105094.outTradeNo,method:__fsL105094.code})};
}
function __fsc105096(__fsL105094){
__fsL105094.queryLoop=function queryLoop(resolve,reject){
  payReq("/query",{mchId:__fsL105094.c.mchId,currency:"CNY",outTradeNo:__fsL105094.outTradeNo,tradeNo:__fsL105094.tradeNo})
  .then(function(q){
   var st=payStatusOf(q);
   if(st==="paid"){__fsL105094.paidResolve(q,resolve);return}
   if(st==="failed"){
    payRecordUpdate(__fsL105094.outTradeNo,{tradeNo:__fsL105094.tradeNo,status:"支付失败"});
    flushSave();
    reject(__fsL105094.errWith("pay_failed",q.message||q.msg||"客人取消或余额不足"));return}
   if(Date.now()>__fsL105094.deadline){
    payRecordUpdate(__fsL105094.outTradeNo,{status:"待查单"});flushSave();
    reject(__fsL105094.errWith("pay_timeout","还没查到到账，先核对客人是否已付，不要重复收款"));return}
   if(__fsL105094.onStatus)__fsL105094.onStatus("等客人付款…");
   setTimeout(function(){queryLoop(resolve,reject)},2500)})
  .catch(function(){
   if(Date.now()>__fsL105094.deadline){
    payRecordUpdate(__fsL105094.outTradeNo,{status:"待查单"});flushSave();
    reject(__fsL105094.errWith("pay_timeout","查单超时，先核对客人是否已付"));return}
   setTimeout(function(){queryLoop(resolve,reject)},3000)})};
}
function __fsp105097(__fsL105094){return (payReq("/create",{mchId:__fsL105094.c.mchId,currency:"CNY",outTradeNo:__fsL105094.outTradeNo,
  amountFen:__fsL105094.amountFen,method:__fsL105094.code,authCode:__fsL105094.authCode||"",
  subject:S.store.name+" "+__fsL105094.label,storeName:S.store.name})
 .then(function(d){
  __fsL105094.tradeNo=d.tradeNo||d.transactionId||"";
  payRecordUpdate(__fsL105094.outTradeNo,{tradeNo:__fsL105094.tradeNo,status:"待支付"});
  if(__fsL105094.onQr&&(d.codeUrl||d.qrCode||d.qrImageUrl))__fsL105094.onQr(d,__fsL105094.code);
  return new Promise(function(resolve,reject){
   if(payStatusOf(d)==="paid")__fsL105094.queryLoop(resolve,reject);
   else setTimeout(function(){__fsL105094.queryLoop(resolve,reject)},2000)})}))}
function __fsp105098(__fsL105094){return (function(e){
  /* 建单响应丢失不等于没扣款: 先按原单号查单再决定 */
  return new Promise(function(resolve,reject){
   payReq("/query",{mchId:__fsL105094.c.mchId,currency:"CNY",outTradeNo:__fsL105094.outTradeNo,tradeNo:""})
   .then(function(q){
    if(payStatusOf(q)==="paid"){__fsL105094.paidResolve(q,resolve);return}
    if(payStatusOf(q)==="failed"){
     payRecordUpdate(__fsL105094.outTradeNo,{status:"支付失败",note:e.message||""});
     flushSave();reject(__fsL105094.errWith("pay_failed",e.message||"支付失败"));return}
    payRecordUpdate(__fsL105094.outTradeNo,{status:"待查单",note:e.message||""});
    flushSave();
    reject(__fsL105094.errWith("pay_timeout","下单结果不确定，已按原单号冻结，先查单不要重复收款"))})
   .catch(function(){
    payRecordUpdate(__fsL105094.outTradeNo,{status:"待查单",note:e.message||""});
    flushSave();
    reject(__fsL105094.errWith("pay_timeout","下单结果不确定，已按原单号冻结，先查单不要重复收款"))})})})}
function __fsc105099(__fsL105094){
__fsL105094.opts=__fsL105094.opts||{};
__fsL105094.c=(ensurePayCfg());
__fsL105094.code=(payMethodCode(__fsL105094.method));
if(__fsL105094.authCode){
  if(/^1[0-5]\d{16}$/.test(__fsL105094.authCode))__fsL105094.code="wechat";
  else if(/^2[5-9]\d{14,22}$/.test(__fsL105094.authCode))__fsL105094.code="alipay";
  else return {__r:1,v:(Promise.reject(new Error("付款码不对，重新扫客人付款码")))};}
__fsL105094.outTradeNo=(__fsL105094.opts.outTradeNo||("DSCJ"+Date.now().toString(36).toUpperCase()
  +Math.random().toString(36).slice(2,8).toUpperCase()));
__fsL105094.amountFen=(Math.round(__fsL105094.amount*100));
ensurePayCfg();
if(!payRecordsAll().some(function(x){return x.outTradeNo===__fsL105094.outTradeNo}))
  payRecordAdd(Object.assign({outTradeNo:__fsL105094.outTradeNo,tradeNo:"",method:__fsL105094.code,
   amount:__fsL105094.amount,amountFen:__fsL105094.amountFen,status:"待支付",label:__fsL105094.label},
   __fsL105094.opts.pending||{}));
 else payRecordUpdate(__fsL105094.outTradeNo,{status:"待支付"});
flushSave();
if(__fsL105094.onStatus)__fsL105094.onStatus(__fsL105094.authCode?"正在扣款…":"正在生成收款码…");
__fsL105094.deadline=(Date.now()+__fsL105094.c.timeoutSec*1000);__fsL105094.tradeNo=("");
return {__r:1,v:(__fsp105097(__fsL105094).catch(__fsp105098(__fsL105094)))};
}
function payCollect(amount,method,label,authCode,onQr,onStatus,opts){var __fsL105094={__this:this,__args:arguments};__fsL105094.amount=amount;__fsL105094.method=method;__fsL105094.label=label;__fsL105094.authCode=authCode;__fsL105094.onQr=onQr;__fsL105094.onStatus=onStatus;__fsL105094.opts=opts;var __hs=[__fsc105095,__fsc105096,__fsc105099];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105094);if(__o&&__o.__r)return __o.v}}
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
function __fsc105101(__fsL105100){
__fsL105100.locKey=function locKey(r){return r.id!=null?String(r.id)
  :(r.outTradeNo||"")+"|"+(r.tradeNo||"")+"|"+(r.status||"")+"|"+payReconLocalFen(r)};
}
function __fsc105104(__fsL105100){
if(!__fsL105100.pr.outTradeNo&&!__fsL105100.pr.tradeNo){
   __fsL105100.__up.diffs.push({kind:"平台行缺单号",line:__fsL105100.pr.line,detail:"第"+__fsL105100.pr.line+"行没有商户单号也没有平台交易号，无法比对"});return {__r:1,v:undefined};}
__fsL105100.prKind=(payReconStatusKind(__fsL105100.pr.status));
__fsL105100.cands=(__fsL105100.__up.locals.filter(function(r){
   return (__fsL105100.pr.outTradeNo&&String(r.outTradeNo||"")===__fsL105100.pr.outTradeNo)
    ||(__fsL105100.pr.tradeNo&&String(r.tradeNo||"")===__fsL105100.pr.tradeNo)}));
if(!__fsL105100.cands.length){__fsL105100.__up.diffs.push({kind:"平台有本地无",outTradeNo:__fsL105100.pr.outTradeNo,
    tradeNo:__fsL105100.pr.tradeNo,amountFen:__fsL105100.pr.amountFen,
    detail:"平台单 "+(__fsL105100.pr.outTradeNo||__fsL105100.pr.tradeNo)+" 本地没有记录，查是否漏记账/别店单"});return {__r:1,v:undefined};}
__fsL105100.unused=(__fsL105100.cands.filter(function(r){return!__fsL105100.__up.seenLocal[__fsL105100.__up.locKey(r)]}));
if(!__fsL105100.unused.length){
   __fsL105100.__up.diffs.push({kind:"平台重复行",outTradeNo:__fsL105100.pr.outTradeNo,tradeNo:__fsL105100.pr.tradeNo,
    amountFen:__fsL105100.pr.amountFen,
    detail:"平台单 "+(__fsL105100.pr.outTradeNo||__fsL105100.pr.tradeNo)+" 重复出现，本地只有 "
     +__fsL105100.cands.length+" 条流水，查是否重复收款/账单重复导入"});return {__r:1,v:undefined};}
}
function __fsc105105(__fsL105100){
__fsL105100.loc=(__fsL105100.unused.filter(function(r){
    return __fsL105100.prKind&&payReconStatusKind(r.status)===__fsL105100.prKind})[0]||__fsL105100.unused[0]);
__fsL105100.__up.seenLocal[__fsL105100.__up.locKey(__fsL105100.loc)]=1;
__fsL105100.bad=(false);__fsL105100.locKind=(payReconStatusKind(__fsL105100.loc.status));
if(__fsL105100.pr.outTradeNo&&__fsL105100.loc.outTradeNo&&__fsL105100.pr.outTradeNo!==String(__fsL105100.loc.outTradeNo)){
   __fsL105100.__up.diffs.push({kind:"商户单号不一致",outTradeNo:__fsL105100.pr.outTradeNo,tradeNo:__fsL105100.pr.tradeNo,
    detail:"平台商户单号 "+__fsL105100.pr.outTradeNo+" ≠ 本地 "+__fsL105100.loc.outTradeNo});__fsL105100.bad=true}
if(__fsL105100.pr.tradeNo&&__fsL105100.loc.tradeNo&&__fsL105100.pr.tradeNo!==String(__fsL105100.loc.tradeNo)){
   __fsL105100.__up.diffs.push({kind:"平台交易号不一致",outTradeNo:__fsL105100.pr.outTradeNo,tradeNo:__fsL105100.pr.tradeNo,
    detail:"平台交易号 "+__fsL105100.pr.tradeNo+" ≠ 本地 "+__fsL105100.loc.tradeNo});__fsL105100.bad=true}
}
function __fsc105106(__fsL105100){
if(__fsL105100.prKind&&__fsL105100.locKind&&__fsL105100.prKind!==__fsL105100.locKind){
   __fsL105100.__up.diffs.push({kind:"状态不一致",outTradeNo:__fsL105100.pr.outTradeNo||__fsL105100.loc.outTradeNo,
    tradeNo:__fsL105100.pr.tradeNo||__fsL105100.loc.tradeNo,
    detail:"平台状态「"+(__fsL105100.pr.status||"")+"」≠ 本地状态「"+(__fsL105100.loc.status||"")
     +"」，单号 "+(__fsL105100.pr.outTradeNo||__fsL105100.loc.outTradeNo)+" 逐笔核对"});__fsL105100.bad=true}
}
