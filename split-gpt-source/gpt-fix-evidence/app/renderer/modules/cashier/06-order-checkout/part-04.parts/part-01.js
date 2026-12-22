/* split-deep2: modules/cashier/06-order-checkout.js 第1949-2548行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsp101311(__fsL101310){return (__fsL101310.tbl0?(__fsL101310.tbl0.area||""):"")}
function __fsp101312(__fsL101310){return (co.splitOn?splitCheckoutKey(
    co.checkoutKey||((co.ctx||"")+"|"+(co.tableId||co.holdId||co.label||"")
     +"|"+(co.openedAt||"")),__fsL101310.c.items):(co.checkoutKey||""))}
function __fsp101313(__fsL101310){return (__fsL101310.c.discAmt||0)}
function __fsp101314(__fsL101310){return (__fsL101310.c.memberSave||0)}
function __fsp101315(__fsL101310){return (__fsL101310.c.promoName||"")}
function __fsp101316(__fsL101310){return (__fsL101310.c.promoOff||0)}
function __fsp101317(__fsL101310){return (__fsL101310.c.promoId||"")}
function __fsp101318(__fsL101310){return ((__fsL101310.c.promoList||[]).map(function(x){
   return{id:x.id,off:x.off}}))}
function __fsp101319(__fsL101310){return (__fsL101310.c.memberPromoName||"")}
function __fsp101320(__fsL101310){return (__fsL101310.c.memberPromoAmt||0)}
function __fsp101321(__fsL101310){return (__fsL101310.c.memberPromoId||"")}
function __fsp101322(__fsL101310){return (__fsL101310.c.roomFee||0)}
function __fsp101323(__fsL101310){return (__fsL101310.c.minTopup||0)}
function __fsp101324(__fsL101310){return (__fsL101310.c.tableMin||0)}
function __fsp101325(__fsL101310){return (__fsL101310.c.tableType||"")}
function __fsp101326(__fsL101310){return (co.deposit||0)}
function __fsp101327(__fsL101310){return (__fsL101310.c.depositRemain||0)}
function __fsp101328(__fsL101310){return (__fsL101310.c.giftUsed||0)}
function __fsp101329(__fsL101310){return (__fsL101310.c.serviceFee||0)}
function __fsp101330(__fsL101310){return (__fsL101310.c.taxFee||0)}
function __fsp101331(__fsL101310){return (__fsL101310.c.tablewareFee||0)}
function __fsp101332(__fsL101310){return (__fsL101310.c.packFee||0)}
function __fsp101333(__fsL101310){return (__fsL101310.c.deliveryFee||0)}
function __fsp101334(__fsL101310){return (__fsL101310.c.tipFee||0)}
function __fsp101335(__fsL101310){return (__fsL101310.c.otherFee||0)}
function __fsp101336(__fsL101310){return (__fsL101310.c.pointsUsed||0)}
function __fsp101337(__fsL101310){return (__fsL101310.c.pointsAmt||0)}
function __fsp101338(__fsL101310){return (__fsL101310.c.prepaid||0)}
function __fsp101339(__fsL101310){return (__fsL101310.c.prepaidAcctId||"")}
function __fsp101340(__fsL101310){return (__fsL101310.c.prepaidAcctId&&prepaidAcctById(__fsL101310.c.prepaidAcctId)
   ?prepaidAcctById(__fsL101310.c.prepaidAcctId).name:"")}
function __fsp101341(__fsL101310){return ((__fsL101310.tbl0&&__fsL101310.tbl0.depositMethod)||"现金")}
function __fsp101342(__fsL101310){return ((__fsL101310.tbl0&&__fsL101310.tbl0.depositTradeNo)||"")}
function __fsp101343(__fsL101310){return (__fsL101310.c.roundOff||0)}
function __fsp101344(__fsL101310){return (Math.round((__fsL101310.c.payable+(__fsL101310.c.depositUsed||0)+(__fsL101310.c.balUsed||0))*100)/100)}
function __fsp101345(__fsL101310){return (Math.round((__fsL101310.c.comboOn?__fsL101310.c.comboPays.filter(function(x){
     return isCreditMethod(x.method)}).reduce(function(a,x){return a+(x.amount||0)},0)
    :(isCreditMethod(co.method)?__fsL101310.c.payable:0))*100)/100)}
function __fsp101346(__fsL101310){return (Math.round((__fsL101310.c.payable+(__fsL101310.c.depositUsed||0)+(__fsL101310.c.balUsed||0)
   -(__fsL101310.c.comboOn?__fsL101310.c.comboPays.filter(function(x){
     return isCreditMethod(x.method)}).reduce(function(a,x){return a+(x.amount||0)},0)
    :(isCreditMethod(co.method)?__fsL101310.c.payable:0)))*100)/100)}
function __fsp101347(__fsL101310){return (__fsL101310.c.comboOn?"组合支付":((__fsL101310.c.balUsed||0)>0&&!(__fsL101310.c.payable>0.005)
   &&!isCreditMethod(co.method)?"会员余额":co.method))}
function __fsp101348(__fsL101310){return (__fsL101310.c.comboPays||[])}
function __fsp101349(__fsL101310){return (__fsL101310.c.depositUsed||0)}
function __fsp101350(__fsL101310){return (__fsL101310.c.depositRefund||0)}
function __fsp101351(__fsL101310){return (__fsL101310.c.aaN||1)}
function __fsp101352(__fsL101310){return (__fsL101310.c.aaEach||__fsL101310.c.payable)}
function __fsp101353(__fsL101310){return (__fsL101310.c.aaRest||__fsL101310.c.aaEach||__fsL101310.c.payable)}
function __fsp101354(__fsL101310){return (__fsL101310.c.aaRemN||0)}
function __fsp101355(__fsL101310){return (co.people||0)}
function __fsp101356(__fsL101310){return (co.waiter||"")}
function __fsp101357(__fsL101310){return (co.openedAt||"")}
function __fsp101358(__fsL101310){return (loginPersonName()||"")}
function __fsp101359(__fsL101310){return ((($("#co-free-reason")||{}).value||"").trim())}
function __fsp101360(__fsL101310){return ((($("#co-note")||{}).value||"").trim())}
function __fsp101361(__fsL101310){return ({on:!!($("#co-invoice-on")||{}).checked,
   title:(($("#co-invoice-title")||{}).value||"").trim()||"个人",
   taxNo:(($("#co-invoice-tax")||{}).value||"").trim(),
   email:(($("#co-invoice-email")||{}).value||"").trim()})}
function __fsp101362(__fsL101310){return (($("#co-sign").value||"").trim())}
function __fsp101363(__fsL101310){return ((__fsL101310.c.memberCouponUsed&&__fsL101310.c.memberCouponUsed[0])?__fsL101310.c.memberCouponUsed[0].id:"")}
function __fsp101364(__fsL101310){return (__fsL101310.c.memberCouponUsed||[])}
function __fsp101365(__fsL101310){return (__fsL101310.c.memberCouponAmt||0)}
function __fsp101366(__fsL101310){return (S.currentStoreId||"")}
function __fsp101367(__fsL101310){return (__fsL101310.c.memberCouponAmt?(S.currentStoreId||""):"")}
function __fsp101368(__fsL101310){return (co.memberId||"")}
function __fsp101369(__fsL101310){return (!!(S.stockRules&&S.stockRules.autoDeduct))}
function __fsp101370(__fsL101310){return (memberById(co.memberId)?(memberById(co.memberId).cardNo||""):"")}
function __fsp101371(__fsL101310){return ((__fsL101310.tbl0&&__fsL101310.tbl0._reverseCount)||(co.ctx==="fast"?(S._fastReverseCount||0):0)||0)}
function __fsc101374(__fsL101310){
if(__fsL101310.it.status==="returned")return {__r:1,v:undefined};
if(__fsL101310.it._stkMoves&&__fsL101310.it._stkMoves.length)return {__r:1,v:undefined};
__fsL101310.dish=(dishById(__fsL101310.it.dishId)
    ||S.dishes.filter(function(d){return d.name===__fsL101310.it.name})[0]);
if(!__fsL101310.dish)return {__r:1,v:undefined};
__fsL101310.card=(costCardOf(__fsL101310.dish));
}
function __fsc101375(__fsL101310){
if(!__fsL101310.card.has){if(isRetailMode()){__fsL101310.rinv=(retailInvOf(__fsL101310.dish));
     if(__fsL101310.rinv){__fsL101310.rq=(__fsL101310.it.weight?__fsL101310.it.weight*__fsL101310.it.qty:__fsL101310.it.qty);
      __fsL101310.rate=(unitRate(__fsL101310.it.weight?"斤":(__fsL101310.dish.unit||__fsL101310.rinv.unit),__fsL101310.rinv.unit,__fsL101310.rinv));
      if(__fsL101310.rate==null)__fsL101310.rate=1;
      __fsL101310.rdq=(Math.round(__fsL101310.rq*__fsL101310.rate*1000)/1000);
      if(__fsL101310.rdq>0){__fsL101310._rAlloc=([]);
       __fsL101310.ramt=(invConsume(__fsL101310.rinv,__fsL101310.rdq,false,
        {excludeExpired:true,alloc:__fsL101310._rAlloc}));
       if(!Array.isArray(__fsL101310.__up.bill.stockMoves))__fsL101310.__up.bill.stockMoves=[];
       __fsL101310.__up.bill.stockMoves.push({dishId:__fsL101310.dish.id,dishName:__fsL101310.it.name,
        invId:__fsL101310.rinv.id,invName:__fsL101310.rinv.name,qty:__fsL101310.rdq,amt:Math.round(__fsL101310.ramt*100)/100,
        gift:false,mode:"standard",itemIdx:__fsL101310.itIdx,restored:0,
        batchAlloc:__fsL101310._rAlloc});
       stockLedgerAdd("售出扣减",__fsL101310.rinv,-__fsL101310.rdq,__fsL101310.it.name+" x"+__fsL101310.it.qty+" · "+__fsL101310.__up.bill.id,-__fsL101310.ramt);
       if(__fsL101310.rinv.qty<=__fsL101310.rinv.warn)__fsL101310.__up.lowAfter.push(__fsL101310.rinv.name+"剩"+__fsL101310.rinv.qty+__fsL101310.rinv.unit);
       if(S.stockRules.autoSoldout&&__fsL101310.rinv.qty<=0)__fsL101310.dish.soldout=true}}}
    return {__r:1,v:undefined};}
__fsL101310.servings=(__fsL101310.it.qty*(__fsL101310.it.weight?__fsL101310.it.weight:1));
}
function __fsc101376(__fsL101310){
__fsL101310.card.items.forEach(function(x){
    if(!x.bound||!x.inv)return;
    var dq=Math.round(ccEffQty(x)*__fsL101310.servings*1000)/1000;
    if(dq<=0)return;
    var _sAlloc=[];
    var amt=invConsume(x.inv,dq,false,
     {excludeExpired:true,alloc:_sAlloc});
    if(!Array.isArray(__fsL101310.__up.bill.stockMoves))__fsL101310.__up.bill.stockMoves=[];
    __fsL101310.__up.bill.stockMoves.push({dishId:__fsL101310.dish.id,dishName:__fsL101310.it.name,
     invId:x.inv.id,invName:x.inv.name,qty:dq,
     amt:Math.round(amt*100)/100,gift:isGiftItem(__fsL101310.it),mode:"standard",
     itemIdx:__fsL101310.itIdx,restored:0,batchAlloc:_sAlloc});
    stockLedgerAdd("售出扣减",x.inv,-dq,
     __fsL101310.it.name+" x"+__fsL101310.it.qty+" · "+__fsL101310.__up.bill.id,-amt);
    if(x.inv.qty<=x.inv.warn)
     __fsL101310.__up.lowAfter.push(x.inv.name+"剩"+x.inv.qty+x.inv.unit);
    if(S.stockRules.autoSoldout&&x.inv.qty<=0)__fsL101310.dish.soldout=true})
}
function __fsd101373(Lup,__this,__args,it,itIdx){var __fsL101310={__up:Lup,__this:__this,__args:__args};__fsL101310.it=it;__fsL101310.itIdx=itIdx;var __hs=[__fsc101374,__fsc101375,__fsc101376];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101310);if(__o&&__o.__r)return __o.v}}
function __fsp101372(__fsL101310){return (function (it,itIdx){return __fsd101373(__fsL101310,this,arguments,it,itIdx)})}
function __fsc101377(__fsL101310){
__fsL101310.lowAfter=([]);
void((__fsL101310.bill.items).forEach(__fsp101372(__fsL101310)));
if(__fsL101310.lowAfter.length&&S.stockRules.warnVoice&&bizSettings().stockWarn)
   announce("stock","库存预警，"+__fsL101310.lowAfter.join("、")+"，请及时补货")
}
function __fsp101379(__fsL101310){return (__fsL101310.c.memberCouponUsed||[])}
function __fsc101382(__fsL101310){
__fsL101310.usedCard=((__fsL101310.__up.coMem.cards||[]).filter(function(x){return x.id===__fsL101310.mcUsed.cardId})[0]);
if(__fsL101310.usedCard&&cardRecordUse(__fsL101310.usedCard))
      memberLedger(__fsL101310.__up.coMem,"权益卡核销",-__fsL101310.mu.amt,0,
       __fsL101310.mcUsed.name+" · "+__fsL101310.__up.bill.id+" · 剩"+__fsL101310.usedCard.usesLeft+"次");
     else{__fsL101310.__up.bill.cardOverUse=true;
      __fsL101310.__up.bill.couponAnomaly="权益卡次数不足仍抵扣（"+__fsL101310.mcUsed.name+"），请核对";
      memberLedger(__fsL101310.__up.coMem,"权益卡核销异常",-__fsL101310.mu.amt,0,
       __fsL101310.mcUsed.name+" · "+__fsL101310.__up.bill.id+" 次数不足/已达限用，账单已标记异常")}
}
function __fsc101384(__fsL101310){
if(__fsL101310.mcUsed.used&&__fsL101310.mcUsed.usedBillId&&__fsL101310.mcUsed.usedBillId!==__fsL101310.__up.bill.id){
     /* 选券后另一台已核销同一张券: 本单抵扣已发生, 标记异常不覆盖首单记录 */
     __fsL101310.__up.bill.couponDup=true;
     __fsL101310.__up.bill.couponAnomaly="同一优惠券重复核销（券 "+__fsL101310.mcUsed.id+"，首单 "+__fsL101310.mcUsed.usedBillId+"），请核对";
     memberLedger(__fsL101310.__up.coMem,"用券异常",-__fsL101310.mu.amt,0,
      __fsL101310.mcUsed.name+" · "+__fsL101310.__up.bill.id+" 重复核销，首单 "+__fsL101310.mcUsed.usedBillId)}
    else{__fsL101310.mcUsed.used=true;__fsL101310.mcUsed.usedAt=today();
     __fsL101310.mcUsed.usedStoreId=S.currentStoreId||"";
     __fsL101310.mcUsed.usedAmt=__fsL101310.mu.amt;__fsL101310.mcUsed.usedBillId=__fsL101310.__up.bill.id;
    if(!Array.isArray(S.couponUseLog))S.couponUseLog=[];
    S.couponUseLog.unshift({time:today()+" "+nowT(),name:__fsL101310.mcUsed.name,
     type:__fsL101310.mcUsed.type||"优惠券",member:__fsL101310.__up.coMem.name,phone:__fsL101310.__up.coMem.phone||"",
     amount:__fsL101310.mu.amt,billId:__fsL101310.__up.bill.id,source:__fsL101310.mcUsed.source||"",
     usedStoreId:S.currentStoreId||"",homeStoreId:__fsL101310.__up.coMem.storeId||""});
    S.couponUseLog=S.couponUseLog.slice(0,2000);
    __fsL101310._tpl=(S.coupons.filter(function(x){return x.id===__fsL101310.mcUsed.tplId})[0]);
    if(__fsL101310._tpl)__fsL101310._tpl.used=(__fsL101310._tpl.used||0)+1;
    memberLedger(__fsL101310.__up.coMem,"用券",-__fsL101310.mu.amt,0,__fsL101310.mcUsed.name+" · "+__fsL101310.__up.bill.id)}
}
function __fsc101386(__fsL101310){
__fsL101310.mcUsed=(__fsL101310.mu.isCard?{id:__fsL101310.mu.id,cardId:__fsL101310.mu.cardId,name:__fsL101310.mu.name,isCard:true}
    :(__fsL101310.__up.coMem.coupons||[]).filter(function(x){return x.id===__fsL101310.mu.id})[0]);
if(!__fsL101310.mcUsed)return {__r:1,v:undefined};
if(__fsL101310.mcUsed.isCard){var __fso101383=__fsc101382(__fsL101310);if(__fso101383&&(__fso101383.__r||__fso101383.__b||__fso101383.__c))return __fso101383;}else{var __fso101385=__fsc101384(__fsL101310);if(__fso101385&&(__fso101385.__r||__fso101385.__b||__fso101385.__c))return __fso101385;}
}
function __fsd101381(Lup,__this,__args,mu){var __fsL101310={__up:Lup,__this:__this,__args:__args};__fsL101310.mu=mu;var __hs=[__fsc101386];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101310);if(__o&&__o.__r)return __o.v}}
function __fsp101380(__fsL101310){return (function (mu){return __fsd101381(__fsL101310,this,arguments,mu)})}
function __fsc101387(__fsL101310){
ensureMemberCfg();
void(__fsp101379(__fsL101310).forEach(__fsp101380(__fsL101310)));
if(__fsL101310.c.balUsed){__fsL101310.principal=(Math.max(0,__fsL101310.coMem.balance-(__fsL101310.coMem.giftBalance||0)));
   if(__fsL101310.coMem.consumeOrder==="principalFirst"){
    __fsL101310.fromGift=(Math.max(0,__fsL101310.c.balUsed-__fsL101310.principal));
    __fsL101310.coMem.giftBalance=Math.max(0,(__fsL101310.coMem.giftBalance||0)-__fsL101310.fromGift)}
   else __fsL101310.coMem.giftBalance=Math.max(0,(__fsL101310.coMem.giftBalance||0)-__fsL101310.c.balUsed);
   __fsL101310.coMem.balance-=__fsL101310.c.balUsed;__fsL101310.coMem.balanceUsedOnce=true;
   memberLedger(__fsL101310.coMem,"储值消费",-__fsL101310.c.balUsed,0,"结账抵扣 · "+__fsL101310.bill.id)}
if(__fsL101310.c.pointsUsed){__fsL101310.coMem.points=Math.max(0,(__fsL101310.coMem.points||0)-__fsL101310.c.pointsUsed);
   memberLedger(__fsL101310.coMem,"积分抵扣",0,-__fsL101310.c.pointsUsed,"结账抵扣 "+money(__fsL101310.c.pointsAmt)+" · "+__fsL101310.bill.id)}
}
function __fsc101388(__fsL101310){
if(__fsL101310.c.memberPromoAmt){
   memberLedger(__fsL101310.coMem,"会员活动",0,0,
    "「"+__fsL101310.c.memberPromoName+"」结账抵扣 "+money(__fsL101310.c.memberPromoAmt)+" · "+__fsL101310.bill.id);
   __fsL101310.usedMp=(S.memberPromos.filter(function(p){return p.id===__fsL101310.c.memberPromoId})[0]);
   if(__fsL101310.usedMp){mpRecordUse(__fsL101310.usedMp,__fsL101310.coMem,__fsL101310.c.memberPromoAmt,__fsL101310.c.payable);
    if(__fsL101310.usedMp.giftPoints>0){__fsL101310.coMem.points=(__fsL101310.coMem.points||0)+__fsL101310.usedMp.giftPoints;
     grantRecord({kind:"points",memberId:__fsL101310.coMem.id,
      amount:__fsL101310.usedMp.giftPoints,name:__fsL101310.usedMp.name});
     memberLedger(__fsL101310.coMem,"活动赠积分",0,__fsL101310.usedMp.giftPoints,
      "「"+__fsL101310.usedMp.name+"」· "+__fsL101310.bill.id)}
    if(__fsL101310.usedMp.type==="拉新有礼"&&__fsL101310.usedMp.inviterGift>0&&__fsL101310.coMem.invitedByPhone){
     __fsL101310.inviter=(S.members.filter(function(x){
       return x.phone===__fsL101310.coMem.invitedByPhone&&x.id!==__fsL101310.coMem.id})[0]);
     if(__fsL101310.inviter){issueCouponTo(__fsL101310.inviter,{name:__fsL101310.usedMp.name+"邀请奖励",
       amount:__fsL101310.usedMp.inviterGift,threshold:0},"拉新有礼");
      log("拉新有礼","邀请人 "+__fsL101310.inviter.name+" 得 "+__fsL101310.usedMp.inviterGift+" 券")}}}
   log("会员活动",__fsL101310.coMem.name+" 「"+__fsL101310.c.memberPromoName+"」抵 "+money(__fsL101310.c.memberPromoAmt)+" · "+__fsL101310.bill.id)}
__fsL101310.bNote=(birthdayPromoNote(__fsL101310.coMem));
if(__fsL101310.bNote&&!__fsL101310.c.memberPromoAmt)
   memberLedger(__fsL101310.coMem,"生日礼",0,0,__fsL101310.bNote+" · "+__fsL101310.bill.id);
__fsL101310.lv=(levelOf(__fsL101310.coMem));__fsL101310.dbl=(doublePointsPromo(__fsL101310.coMem));
__fsL101310.dblRate=(mpPointsRate(__fsL101310.dbl));
}
function __fsc101389(__fsL101310){
__fsL101310._consumeAmt=(Math.round((__fsL101310.c.payable+(__fsL101310.c.balUsed||0)+(__fsL101310.c.pointsAmt||0))*100)/100);
__fsL101310.bill.consumeAmt=__fsL101310._consumeAmt;
__fsL101310.pts=(Math.floor(__fsL101310._consumeAmt*__fsL101310.lv.pointsRate*__fsL101310.dblRate));
__fsL101310.bill.pointsEarned=__fsL101310.pts;
__fsL101310._owners=((__fsL101310.bill.memberOwners||[]).filter(function(o){
    return memberById(o.memberId)}));
__fsL101310._ptsPrimary=(__fsL101310.pts);__fsL101310._consumePrimary=(__fsL101310._consumeAmt);
}
function __fsc101390(__fsL101310){
if(__fsL101310._owners.length>1&&__fsL101310._owners.some(function(o){return o.memberId===__fsL101310.coMem.id})){
   __fsL101310._ownTotal=(__fsL101310._owners.reduce(function(a,o){return a+(+o.amt||0)},0));
   __fsL101310.bill.memberPointsAlloc=[];
   __fsL101310._owners.forEach(function(o){
    if(o.memberId===__fsL101310.coMem.id)return;
    var _share=__fsL101310._ownTotal>0?(+o.amt||0)/__fsL101310._ownTotal:1/__fsL101310._owners.length;
    var _amtShare=Math.round(__fsL101310._consumeAmt*_share*100)/100;
    var _ptsShare=Math.floor(__fsL101310.pts*_share);
    _amtShare=Math.min(_amtShare,Math.max(0,__fsL101310._consumePrimary));
    _ptsShare=Math.min(_ptsShare,Math.max(0,__fsL101310._ptsPrimary));
    __fsL101310._consumePrimary=Math.round((__fsL101310._consumePrimary-_amtShare)*100)/100;
    __fsL101310._ptsPrimary-=_ptsShare;
    var _om=memberById(o.memberId);
    _om.points=(_om.points||0)+_ptsShare;
    _om.totalSpent=Math.round(((_om.totalSpent||0)+_amtShare)*100)/100;
    _om.lastVisit=today();
    memberLedger(_om,"并台消费积分",0,_ptsShare,
     __fsL101310.bill.id+" 并台归属 "+(o.tableName||"")+" 累计消费+"+money(_amtShare));
    var _upO=applyAutoLevel(_om);
    if(_upO)memberLedger(_om,"升级",0,0,"升级为"+_upO);
    __fsL101310.bill.memberPointsAlloc.push({memberId:o.memberId,tableName:o.tableName||"",
     consumeAmt:_amtShare,points:_ptsShare})});
   __fsL101310.bill.memberPointsAlloc.unshift({memberId:__fsL101310.coMem.id,tableName:"",
    consumeAmt:__fsL101310._consumePrimary,points:__fsL101310._ptsPrimary})}
__fsL101310.coMem.points+=__fsL101310._ptsPrimary;
__fsL101310.bill.memberBalance=__fsL101310.coMem.balance;
__fsL101310.bill.memberPoints=__fsL101310.coMem.points;
__fsL101310.coMem.totalSpent=Math.round(((__fsL101310.coMem.totalSpent||0)+__fsL101310._consumePrimary)*100)/100;
__fsL101310.coMem.lastVisit=today();
memberLedger(__fsL101310.coMem,"消费积分",0,__fsL101310._ptsPrimary,
   __fsL101310.bill.id+" "+__fsL101310.coMem.level+" "+__fsL101310.lv.pointsRate+"倍"+(__fsL101310.dbl?" 活动"+__fsL101310.dblRate+"倍":"")
   +(__fsL101310.c.memberSave?" 会员价省"+money(__fsL101310.c.memberSave):""));
__fsL101310.upTo=(applyAutoLevel(__fsL101310.coMem));
if(__fsL101310.upTo)memberLedger(__fsL101310.coMem,"升级",0,0,"升级为"+__fsL101310.upTo);
mpCheckoutGrants(__fsL101310.coMem,__fsL101310.c.sub,__fsL101310.c.payable,co.ctx);
_grantCtx=null;
log("会员消费",__fsL101310.coMem.name+" "+__fsL101310.coMem.phone+" 积分+"+__fsL101310._ptsPrimary+(__fsL101310.upTo?" 升级"+__fsL101310.upTo:""))
}
function __fsc101392(__fsL101310){
__fsL101310.t=(coTable());
if(__fsL101310.t){__fsL101310.checkoutArea=co.area||__fsL101310.t.area||"";
   if(__fsL101310.splitRemaining.length){
    __fsL101310._paidKeys=({});__fsL101310.c.items.forEach(function(i){__fsL101310._paidKeys[i.key]=1});
    __fsL101310.t.order=__fsL101310.t.order.filter(function(i){return !__fsL101310._paidKeys[i.key]});
    /* 只扣本次实际抵扣的押金, 剩余留桌供后续结账抵扣 */
    __fsL101310.t.deposit=Math.round(Math.max(0,(+__fsL101310.t.deposit||co.deposit||0)-(__fsL101310.c.depositUsed||0))*100)/100;
    __fsL101310.t.prebillAt="";__fsL101310.t.prebillSig="";
    curTable=__fsL101310.t.id;view="biz";
    toast("分单结账成功，还剩 "+__fsL101310.splitRemaining.length+" 道菜留在 "+__fsL101310.t.name
     +(__fsL101310.t.deposit?"，押金抵扣 "+money(__fsL101310.c.depositUsed||0)+"，剩余押金 "+money(__fsL101310.t.deposit)+" 留桌":""))}
   else{
    resCompleteForTable(__fsL101310.t,__fsL101310.bill.paid);
    [__fsL101310.t].concat(linkMembers(__fsL101310.t)).forEach(function(x){x.paidAt=nowT();x.prebillAt="";x.prebillSig=""});
    releaseLinks(__fsL101310.t);
    if(bizSettings().autoClearTable&&!(+bizSettings().autoClearDelayMin>0)){__fsL101310.t.status="free";__fsL101310.t.order=[];__fsL101310.t.people=0;__fsL101310.t.deposit=0;__fsL101310.t.openedAt="";__fsL101310.t.openedAtISO="";__fsL101310.t.memberId="";__fsL101310.t.memberOwners=[];__fsL101310.t.autoClearAt=0}
    else{__fsL101310.t.status="paid";__fsL101310.t.autoClearAt=(bizSettings().autoClearTable&&+bizSettings().autoClearDelayMin>0)?Date.now()+bizSettings().autoClearDelayMin*60000:0}
    curTable=null;view="biz"}}
}
function __fsc101394(__fsL101310){
if(co.ctx==="fast"){S.fastCart=__fsL101310.splitRemaining;
   __fsL101310.qn=(S.seq.queue++);
   S.queue.push({num:__fsL101310.qn,label:fastLabel()+(isRetailMode()?"取货":bizModeName()==="奶茶"?"取茶":bizModeName()==="咖啡"?"取咖":"取餐"),
    time:nowT(),status:"waiting",billId:__fsL101310.bill.id,
    name:__fsL101310.bill.memberName||"",phone:__fsL101310.bill.memberPhone||"",
    items:__fsL101310.bill.items.filter(function(i){return i.status!=="returned"})
     .map(function(i){return i.name+" x"+i.qty}).join("、")});
  __fsL101310.bill.queueNum=__fsL101310.qn;view="fast"}
 else if(co.ctx==="hold"){if(co.holdId)S.holds=S.holds.filter(function(h){return h.id!==co.holdId});view="holds"}
}
function __fsc101396(__fsL101310){
if(!co||co._done){return {__r:1,v:undefined};}
if(co.checkoutKey&&!co.splitOn&&(S.bills||[]).some(function(b){
   return b&&!b.voided&&!b.split&&b.checkoutKey===co.checkoutKey})){
  co._done=true;closeModal();render();
  toast("这桌已经结过账了（另一台终端已结），不要重复结账");return {__r:1,v:undefined};}
if(co._lockConflict&&!co.splitOn){
  toast("这桌正在另一台终端结账，已拦下防重复记账。确认对方没结再重开结账");return {__r:1,v:undefined};}
}
function __fsc101397(__fsL101310){
if(co.splitOn){coSyncSplitClaimMode();__fsL101310._sg=(coSplitGate());
  if(__fsL101310._sg){toast(__fsL101310._sg);coClaimSplitItems();return {__r:1,v:undefined};}}
if(co.splitOn){
  co.splitKeys=splitItemKeysOf(co.splitKeys||[]);
  __fsL101310._splitDup=((S.bills||[]).filter(function(b){
   if(!b||b.voided||!b.split)return false;
   var bKeys=Array.isArray(b.splitItemKeys)&&b.splitItemKeys.length
    ?b.splitItemKeys:splitItemKeysOf(b.items||[]);
   if(!splitKeysOverlap(bKeys,co.splitKeys))return false;
   /* 同桌同开台或同菜key即同菜: key全局唯一, 重叠必是重复分单 */
   return true})[0]);
  if(__fsL101310._splitDup){
   toast("所选菜已分单结过账（账单 "+__fsL101310._splitDup.id
    +"），同菜不能重复分单结账，刷新核对桌台");return {__r:1,v:undefined};}}
}
function __fsc101398(__fsL101310){
if(co._memberLockConflict){__fsL101310._mc0=(coCalc());
  if((__fsL101310._mc0.balUsed||0)>0||(__fsL101310._mc0.pointsUsed||0)>0||(__fsL101310._mc0.memberCouponAmt||0)>0){
   toast("这位会员正在另一台终端结账用余额/积分/券，已拦下防重复抵扣。等对方结完再结，或取消余额抵扣改其他支付");return {__r:1,v:undefined};}}
clockGuardCheck();
if(isDayLocked(today())){toast("今日已日结锁定，不能再结账，先在日结里解锁");return {__r:1,v:undefined};}
coSyncOrderChange();
if(co.ctx==="table"){__fsL101310._bt2=(coTable());
  if(!__fsL101310._bt2||__fsL101310._bt2.order!==co.order){
   toast("桌台订单已变化，关掉结账重新打开，避免串桌结账");return {__r:1,v:undefined};}}
}
function __fsc101399(__fsL101310){
if(co.ctx==="fast"&&S.fastCart!==co.order){
  toast("快餐购物车已变化，关掉结账重新打开核对");return {__r:1,v:undefined};}
if(co.ctx==="hold"&&co.holdId&&!(S.holds||[]).some(function(h){
   return h.id===co.holdId&&h.items===co.order})){
  toast("挂单已变化，关掉结账重新打开核对");return {__r:1,v:undefined};}
if(co._payVerified){__fsL101310._pc=(coCalc());
  if(Math.round(__fsL101310._pc.payable*100)!==co._payVerified.amountFen
   ||co.method!==co._payVerified.methodName||__fsL101310._pc.comboOn){
   toast("真支付已收 "+money(co._payVerified.amount)+"，当前应收 "+money(__fsL101310._pc.payable)
    +" 不一致，已停止落账。不要改金额重复收款，先原路退款或联系服务商核对交易号 "
    +(co._payVerified.tradeNo||co._payVerified.outTradeNo));return {__r:1,v:undefined};}}
ensureStockCfg();
}
function __fsc101400(__fsL101310){
if(S.stockRules.autoDeduct&&!S.stockRules.allowNegative){
  __fsL101310._short=(stockShortages(coItems()));
  if(__fsL101310._short.length){
   toast("库存不够，结账先停一下："+__fsL101310._short.map(function(n){
     return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit
      +"、这单要 "+n.qty+n.inv.unit}).join("；")
    +"。补入库再结，或去库存设置开「允许负库存」");
   return {__r:1,v:undefined};}}
__fsL101310._coMem=(memberById(co&&co.memberId));
if(__fsL101310._coMem&&__fsL101310._coMem.blacklist&&(S.memberRules||{}).blacklistBlock!==false){
  toast(__fsL101310._coMem.name+" 在黑名单里，不能结账，先在会员模块处理");return {__r:1,v:undefined};}
if(__fsL101310._coMem&&__fsL101310._coMem.cardStatus==="注销"){
  toast(__fsL101310._coMem.name+" 会员卡已注销，不能用会员权益结账");return {__r:1,v:undefined};}
}
function __fsc101401(__fsL101310){
if(__fsL101310._coMem&&(__fsL101310._coMem.cardStatus==="挂失"||__fsL101310._coMem.cardStatus==="冻结")){
  toast(__fsL101310._coMem.name+" 会员卡已"+__fsL101310._coMem.cardStatus+"，不能用会员权益结账，先解除挂失/解冻");return {__r:1,v:undefined};}
__fsL101310.c=(coCalc());__fsL101310.ccfg=(ensureCheckoutCfg());
if(__fsL101310.c.prepaidError){toast(__fsL101310.c.prepaidError);return {__r:1,v:undefined};}
if(__fsL101310.c.prepaid>0){__fsL101310._ppFin=(prepaidValidate(
   prepaidAcctById(__fsL101310.c.prepaidAcctId),__fsL101310.c.prepaid,co.memberId||""));
  if(!__fsL101310._ppFin.ok){toast(__fsL101310._ppFin.error);return {__r:1,v:undefined};}}
}
function __fsc101402(__fsL101310){
if((($("#co-invoice-on")||{}).checked)){
  __fsL101310._invTitle=((($("#co-invoice-title")||{}).value||"").trim()||"个人");
  __fsL101310._invTax=((($("#co-invoice-tax")||{}).value||"").trim().toUpperCase());
  if(__fsL101310._invTitle!=="个人"&&!/^[0-9A-Z]{15,20}$/.test(__fsL101310._invTax)){
   toast("单位开票要填15-20位税号");return {__r:1,v:undefined};}}
if(!__fsL101310.c.items.filter(function(i){return i.status!=="returned"}).length){toast("订单为空，不能结账");return {__r:1,v:undefined};}
if(co.splitOn&&!__fsL101310.c.items.length){toast("分单结账先勾选要结的菜");return {__r:1,v:undefined};}
}
function __fsc101403(__fsL101310){
if((co.method==="签单"||co.method==="挂账")&&__fsL101310.ccfg.creditNeedName
  &&!($("#co-sign").value||"").trim()){toast(co.method+"要填签单/挂账人/单位");return {__r:1,v:undefined};}
}
function __fsc101404(__fsL101310){
if((co.method==="签单"||co.method==="挂账"||__fsL101310.c.comboPays.some(function(x){
    return x.method==="签单"||x.method==="挂账"}))&&(__fsL101310.ccfg.creditLimit||0)>0){
  __fsL101310._sign=((($("#co-sign")||{}).value||"").trim());
  creditNormalizeBills();
  __fsL101310._owed=((S.bills||[]).filter(function(b){return !b.voided&&b.sign===__fsL101310._sign})
   .reduce(function(a,b){return a+creditOwedOf(b)},0));
  __fsL101310._add=(__fsL101310.c.comboOn?__fsL101310.c.comboPays.filter(function(x){
    return x.method==="签单"||x.method==="挂账"})
    .reduce(function(a,x){return a+x.amount},0):__fsL101310.c.payable);
  if(__fsL101310._owed+__fsL101310._add>__fsL101310.ccfg.creditLimit){
   toast("挂账超信用额度："+__fsL101310._sign+" 已欠 "+money(__fsL101310._owed)+"，本次 "+money(__fsL101310._add)
    +"，额度 "+money(__fsL101310.ccfg.creditLimit)+"。先结清旧账再挂");return {__r:1,v:undefined};}}
}
function __fsc101405(__fsL101310){
if(co.method==="免单"&&typeof permCan==="function"&&!permCan("op_freeBill")){
  toast("当前职务没有免单权限，请店长在人员角色里勾选");return {__r:1,v:undefined};}
__fsL101310._memDisc2=((co.memberId&&memberById(co.memberId))?levelOf(memberById(co.memberId)).discount:0);
__fsL101310._manualDisc=((__fsL101310._memDisc2&&__fsL101310.c.disc>=__fsL101310._memDisc2)?100:__fsL101310.c.disc);
__fsL101310._hasManualDisc=(__fsL101310._manualDisc<100||(__fsL101310.c.discAmt||0)>0
   ||((__fsL101310.c.coupon||0)>0&&!(__fsL101310.c.memberCouponUsed&&__fsL101310.c.memberCouponUsed.length)));
}
function __fsc101406(__fsL101310){
if(__fsL101310._hasManualDisc&&typeof permCan==="function"&&!permCan("op_discount")
   &&!mgrCodeOk(mgrCodeFromInputs())){
   toast("当前职务「"+currentRoleName()+"」没有整单折扣权限，请店长输授权码或在人员角色里勾选折扣");return {__r:1,v:undefined};}
if((__fsL101310.c.roundOff||0)>0&&typeof permCan==="function"&&!permCan("op_round")
   &&!mgrCodeOk(mgrCodeFromInputs())){
   toast("当前职务「"+currentRoleName()+"」没有抹零权限，请店长输授权码或在人员角色里勾选抹零");return {__r:1,v:undefined};}
if(co.method==="免单"){__fsL101310._fMsg=(limitCheck("freeAmt",__fsL101310.c.payable,"免单"));
   if(__fsL101310._fMsg){toast(__fsL101310._fMsg+"，请店长输授权码");return {__r:1,v:undefined};}}
__fsL101310._giftTot=(orderGiftTotal(__fsL101310.c.items));
}
function __fsc101407(__fsL101310){
if(__fsL101310._giftTot>0){__fsL101310._gcMsg=(limitCheck("giftAmt",__fsL101310._giftTot,"赠菜"));
   if(__fsL101310._gcMsg){toast(__fsL101310._gcMsg+"，请店长输授权码");return {__r:1,v:undefined};}}
if(co.method==="免单"&&__fsL101310.ccfg.freeNeedReason
  &&!((($("#co-free-reason")||{}).value)||"").trim()){toast("免单要填免单原因");return {__r:1,v:undefined};}
}
function __fsc101408(__fsL101310){
if(__fsL101310.ccfg.minDiscount&&__fsL101310.c.disc<__fsL101310.ccfg.minDiscount&&__fsL101310.ccfg.managerCode){
  __fsL101310.mgr=(((($("#co-manager-code")||{}).value)||"").trim());
  if(__fsL101310.mgr!==__fsL101310.ccfg.managerCode){toast("折扣低于最低 "+(__fsL101310.ccfg.minDiscount/10)+"折，要店长授权码");return {__r:1,v:undefined};}}
__fsL101310._memDisc=((co.memberId&&memberById(co.memberId))?levelOf(memberById(co.memberId)).discount:0);
__fsL101310._discTotal=(Math.round((Math.max(0,__fsL101310.c.sub-__fsL101310.c.memberSave)*(100-__fsL101310.c.disc)/100+(__fsL101310.c.discAmt||0)+(__fsL101310.c.coupon||0)+(__fsL101310.c.prepaid||0))*100)/100);
__fsL101310._limMsg=(discRoundCheck(__fsL101310.c.disc,__fsL101310._discTotal,__fsL101310.c.roundOff||0,__fsL101310._memDisc));
if(__fsL101310._limMsg){toast(__fsL101310._limMsg);return {__r:1,v:undefined};}
}
function __fsc101409(__fsL101310){
if(__fsL101310.c.comboOn&&__fsL101310.c.comboPays.some(function(x){
   return ["免单","团购验券","抖音团购","美团团购","会员余额","储值卡","代金券"]
    .indexOf(x.method)>=0})){
  toast("组合支付不能放免单/团购验券/会员余额：免单走整单免单，团购先验券抵扣，会员余额勾余额抵扣");return {__r:1,v:undefined};}
if(__fsL101310.c.comboOn&&__fsL101310.c.comboPays.some(function(x){
   return payNamesOn().indexOf(x.method)<0})){
  toast("组合支付里有已关闭的支付方式，换一种再确认");return {__r:1,v:undefined};}
__fsL101310._manualCoupon=(Math.round(((__fsL101310.c.coupon||0)-(__fsL101310.c.memberCouponAmt||0))*100)/100);
}
function __fsc101410(__fsL101310){
if(__fsL101310._manualCoupon>0.001){
   __fsL101310._pc2=(co._pendingCoupon);
   if(!__fsL101310._pc2||!__fsL101310._pc2.code){
    toast("券/团购抵扣要先扫码或输券码验券，不能手填金额直接抵");return {__r:1,v:undefined};}
   if(__fsL101310._manualCoupon>(__fsL101310._pc2.amount||0)+0.01){
    toast("抵扣金额超过验券金额 "+money(__fsL101310._pc2.amount||0)+"，不能改大，重新验券");return {__r:1,v:undefined};}
   if(__fsL101310._pc2.memberCoupon&&(__fsL101310.c.memberCouponUsed||[]).some(function(u){
     return u.id===__fsL101310._pc2.memberCoupon.id})){
    toast("这张会员券已在会员券抵扣里用了，不能再抵一次");return {__r:1,v:undefined};}}
}
