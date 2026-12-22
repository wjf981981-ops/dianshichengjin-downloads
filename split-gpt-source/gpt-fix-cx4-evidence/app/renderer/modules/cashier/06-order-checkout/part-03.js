/* split-deep2: modules/cashier/06-order-checkout.js 第1589-1948行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function billReversePickTableModal(b){
 var free=(S.tables||[]).filter(function(x){
  return x.status==="free"||x.status==="paid"
   ||(x.status==="busy"&&!(x.order||[]).length)});
 showModal("<h2>反结账选桌台</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · 原桌 "+esc(b.label)
  +" 已被新单占用或不存在，选一张空桌恢复这单（不会转快餐）。</p>"
  +(free.length?'<div class="row" style="flex-wrap:wrap;gap:8px;margin:10px 0">'
   +free.map(function(x){return '<button class="btn" data-act="bill-reverse-table-pick" data-id="'
    +b.id+'" data-t="'+x.id+'">'+esc(x.name)
    +(x.status==="paid"?"（已结账待清台）":"")+"</button>"}).join("")+"</div>"
   :'<p class="muted">现在没有空桌，先清台或结账一桌再反结账。</p>')
  +'<div class="foot"><button class="btn" data-act="close">取消</button></div>')}
function __fsc102198(__fsL102195){
__fsL102195.card=((__fsL102195.__up.m.cards||[]).filter(function(x){
    return x.id===String(__fsL102195.cid).slice(5)})[0]);
if(__fsL102195.card){
    cardCycleReset(__fsL102195.card);
    /* 跨周期退款不返次数: 上周期用掉的次数已随周期重置补满,
       再++会超周期上限(月卡10次跨月退款变11次) */
    __fsL102195.billCycle=(__fsL102195.card.cycle&&__fsL102195.__up.bill.date
     ?cardCycleKey(__fsL102195.card,String(__fsL102195.__up.bill.date).slice(0,10)+"T12:00:00"):"");
    __fsL102195.crossCycle=(!!(__fsL102195.card.cycle&&__fsL102195.billCycle&&__fsL102195.billCycle!==cardCycleKey(__fsL102195.card)));
    if(__fsL102195.crossCycle){
     memberLedger(__fsL102195.__up.m,"权益卡退次数",0,0,__fsL102195.card.name+" · "+__fsL102195.__up.bill.id
      +" 跨周期退款不返次数，剩 "+__fsL102195.card.usesLeft+" 次");__fsL102195.__up.names.push(__fsL102195.card.name)}
    else{
     if(__fsL102195.card.usesLeft!=null){
      __fsL102195.cap=(__fsL102195.card.cycleUses>0?__fsL102195.card.cycleUses
       :(__fsL102195.card.totalUses>0?__fsL102195.card.totalUses:Infinity));
      __fsL102195.card.usesLeft=Math.min(__fsL102195.cap,__fsL102195.card.usesLeft+1)}
     if(__fsL102195.card.dailyUsed&&__fsL102195.card.dailyUsed.date===localToday()
      &&String(__fsL102195.__up.bill.date||"").slice(0,10)===localToday()
      &&__fsL102195.card.dailyUsed.n>0)
      __fsL102195.card.dailyUsed.n--;
     memberLedger(__fsL102195.__up.m,"权益卡退次数",0,0,__fsL102195.card.name+" · "+__fsL102195.__up.bill.id
      +" 退款退回1次，剩 "+__fsL102195.card.usesLeft+" 次");__fsL102195.__up.names.push(__fsL102195.card.name)}}
return {__r:1,v:undefined};
}
function __fsc102200(__fsL102195){
if(String(__fsL102195.cid).indexOf("card:")===0){var __fso102199=__fsc102198(__fsL102195);if(__fso102199&&(__fso102199.__r||__fso102199.__b||__fso102199.__c))return __fso102199;}
__fsL102195.c=((__fsL102195.__up.m.coupons||[]).filter(function(x){return x.id===__fsL102195.cid})[0]);
if(__fsL102195.c&&__fsL102195.c.used&&__fsL102195.c.refundReturn!==false){
    __fsL102195.c.used=false;__fsL102195.c.usedAt="";__fsL102195.c.usedStoreId="";__fsL102195.c.usedAmt=0;
    __fsL102195.c.usedBillId="";delete __fsL102195.c.dupUse;delete __fsL102195.c.dupAnomaly;
   memberLedger(__fsL102195.__up.m,"退券",0,0,__fsL102195.c.name+" · "+__fsL102195.__up.bill.id+" 退款退回");__fsL102195.__up.names.push(__fsL102195.c.name)}
}
function __fsd102197(Lup,__this,__args,cid){var __fsL102195={__up:Lup,__this:__this,__args:__args};__fsL102195.cid=cid;var __hs=[__fsc102200];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102195);if(__o&&__o.__r)return __o.v}}
function __fsp102196(__fsL102195){return (function (cid){return __fsd102197(__fsL102195,this,arguments,cid)})}
function __fsc102201(__fsL102195){
if(!__fsL102195.bill||__fsL102195.bill._couponReturned)return {__r:1,v:("")};
__fsL102195.ids=((__fsL102195.bill.memberCouponIds&&__fsL102195.bill.memberCouponIds.length)
  ?__fsL102195.bill.memberCouponIds.map(function(x){return x.id||x})
  :(__fsL102195.bill.memberCouponId?[__fsL102195.bill.memberCouponId]:[]));
if(!__fsL102195.ids.length)return {__r:1,v:("")};
__fsL102195.m=(billMemberOf(__fsL102195.bill)
  ||(S.members||[]).filter(function(x){return x.phone===__fsL102195.bill.memberPhone})[0]);
if(!__fsL102195.m)return {__r:1,v:("")};
__fsL102195.names=([]);
void((__fsL102195.ids).forEach(__fsp102196(__fsL102195)));
if(__fsL102195.names.length)__fsL102195.bill._couponReturned=true;
return {__r:1,v:(__fsL102195.names.join("、"))};
}
function couponReturnOnRefund(bill){var __fsL102195={__this:this,__args:arguments};__fsL102195.bill=bill;var __hs=[__fsc102201];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102195);if(__o&&__o.__r)return __o.v}}
function billMemberOf(b){
 if(!b)return null;
 /* 只认 memberId/卡号: 手机号会解绑重绑给别人, 按手机号回退会把旧账单串到新绑的人 */
 if(b.memberId)return memberById(b.memberId);
 return (S.members||[]).filter(function(x){
   return b.memberCardNo&&x.cardNo===b.memberCardNo})[0]||null}
function __fsp102203(__fsL102202){return (__fsL102202.items||__fsL102202.b.items||[])}
function __fsc102206(__fsL102202){
if(__fsL102202.it.status==="returned"||isGiftItem(__fsL102202.it))return {__r:1,v:undefined};
__fsL102202.dish=(dishById(__fsL102202.it.dishId)
   ||S.dishes.filter(function(d){return d.name===__fsL102202.it.name})[0]);
if(!__fsL102202.dish)return {__r:1,v:undefined};
__fsL102202._cardUpd=(__fsL102202.dish.costCard&&__fsL102202.dish.costCard.updated);
if(__fsL102202._cardUpd&&__fsL102202.__up.b.date&&String(__fsL102202._cardUpd)>String(__fsL102202.__up.b.date)){
   __fsL102202.__up.b.stockRestorePending=(__fsL102202.__up.b.stockRestorePending||"")
    +__fsL102202.it.name+" 配方"+__fsL102202._cardUpd+"已改、旧单无快照未自动回库;";
   if(typeof log==="function")log("退菜回库待核",__fsL102202.__up.b.id+" "+__fsL102202.it.name
    +" 配方已改旧单无快照,未按现配方回库");
   return {__r:1,v:undefined};}
__fsL102202.__up.b.stockRestoreEstimated=true;
__fsL102202.card=(costCardOf(__fsL102202.dish));
if(!__fsL102202.card.has)return {__r:1,v:undefined};
__fsL102202.servings=(__fsL102202.it.qty*(__fsL102202.it.weight?__fsL102202.it.weight:1));
}
function __fsc102207(__fsL102202){
__fsL102202.card.items.forEach(function(x){
   if(!x.bound||!x.inv)return;
   var dq=Math.round(ccEffQty(x)*__fsL102202.servings*1000)/1000;
   if(dq<=0)return;
   if(!Array.isArray(x.inv.batches))x.inv.batches=[];
   x.inv.batches.push({qty:dq,price:x.inv.cost||0,expire:"",
    inAt:localToday(),wh:"待检仓",quarantine:true});
   invSync(x.inv);
   __fsL102202.__up.b.stockRestorePending=(__fsL102202.__up.b.stockRestorePending||"")
    +__fsL102202.it.name+" 旧单无扣料快照估算回库进待检;";
   stockLedgerAdd("退菜回库",x.inv,dq,
    (__fsL102202.__up.label||"退款回库")+" "+__fsL102202.it.name+" x"+__fsL102202.it.qty+" · "+__fsL102202.__up.b.id
    +"（旧单无快照按当前配方估算，进待检待人工核对）",
    Math.round(dq*(x.inv.cost||0)*100)/100)})
}
function __fsd102205(Lup,__this,__args,it){var __fsL102202={__up:Lup,__this:__this,__args:__args};__fsL102202.it=it;var __hs=[__fsc102206,__fsc102207];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102202);if(__o&&__o.__r)return __o.v}}
function __fsp102204(__fsL102202){return (function (it){return __fsd102205(__fsL102202,this,arguments,it)})}
function __fsc102208(__fsL102202){
if(!__fsL102202.b||__fsL102202.b.stockDeducted===false)return {__r:1,v:undefined};
ensureStockCfg();
void(__fsp102203(__fsL102202).forEach(__fsp102204(__fsL102202)));
}
function billStockRestore(b,items,label){var __fsL102202={__this:this,__args:arguments};__fsL102202.b=b;__fsL102202.items=items;__fsL102202.label=label;var __hs=[__fsc102208];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102202);if(__o&&__o.__r)return __o.v}}
function __fsc102210(__fsL102209){
__fsL102209.cumMoney=function cumMoney(total,key){
  var tgt=Math.round((total||0)*__fsL102209._target*100)/100;
  var delta=Math.round((tgt-(__fsL102209.b[key]||0))*100)/100;
  __fsL102209.b[key]=tgt;return delta};
__fsL102209.cumInt=function cumInt(total,key){
  var tgt=__fsL102209._target>=1?(total||0):Math.floor((total||0)*__fsL102209._target);
  var delta=tgt-(__fsL102209.b[key]||0);__fsL102209.b[key]=tgt;return delta};
}
function __fsc102213(__fsL102209){
__fsL102209.am=(memberById(__fsL102209.a.memberId));__fsL102209.isLast=(__fsL102209.ai===__fsL102209.__up._alloc.length-1);
__fsL102209.aPtsTgt=(__fsL102209.__up._target>=1?(__fsL102209.a.points||0):Math.floor((__fsL102209.a.points||0)*__fsL102209.__up._target));
__fsL102209.aPts=(__fsL102209.isLast?Math.max(0,__fsL102209.__up.ptsEarnBack-__fsL102209.__up._ptsDone)
     :Math.max(0,__fsL102209.aPtsTgt-(__fsL102209.a._rbPts||0)));
__fsL102209.a._rbPts=(__fsL102209.a._rbPts||0)+__fsL102209.aPts;
__fsL102209.__up._ptsDone+=__fsL102209.aPts;
__fsL102209.aSpTgt=(Math.round((__fsL102209.a.consumeAmt||0)*__fsL102209.__up._target*100)/100);
__fsL102209.aSp=(__fsL102209.isLast?Math.round((__fsL102209.__up.spentBack-__fsL102209.__up._spentDone)*100)/100
     :Math.max(0,Math.round((__fsL102209.aSpTgt-(__fsL102209.a._rbSpent||0))*100)/100));
__fsL102209.a._rbSpent=Math.round(((__fsL102209.a._rbSpent||0)+__fsL102209.aSp)*100)/100;
__fsL102209.__up._spentDone=Math.round((__fsL102209.__up._spentDone+__fsL102209.aSp)*100)/100;
if(__fsL102209.aPts>0){__fsL102209._hv=(__fsL102209.am.points||0);__fsL102209._tk=(Math.min(__fsL102209._hv,__fsL102209.aPts));
     __fsL102209.am.points=__fsL102209._hv-__fsL102209._tk;
     if(__fsL102209.aPts>__fsL102209._tk)__fsL102209.am.pointsDebt=(__fsL102209.am.pointsDebt||0)+(__fsL102209.aPts-__fsL102209._tk);
     memberLedger(__fsL102209.am,"退款扣积分",0,-__fsL102209.aPts,(__fsL102209.__up.label||"退款")+" · "+__fsL102209.__up.b.id
      +" 并台归属回滚")}
}
function __fsc102214(__fsL102209){
if(__fsL102209.aSp>0)__fsL102209.am.totalSpent=Math.max(0,
     Math.round(((__fsL102209.am.totalSpent||0)-__fsL102209.aSp)*100)/100)
}
function __fsd102212(Lup,__this,__args,a,ai){var __fsL102209={__up:Lup,__this:__this,__args:__args};__fsL102209.a=a;__fsL102209.ai=ai;var __hs=[__fsc102213,__fsc102214];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102209);if(__o&&__o.__r)return __o.v}}
function __fsp102211(__fsL102209){return (function (a,ai){return __fsd102212(__fsL102209,this,arguments,a,ai)})}
function __fsc102215(__fsL102209){
__fsL102209._ptsDone=(0);__fsL102209._spentDone=(0);
void((__fsL102209._alloc).forEach(__fsp102211(__fsL102209)));
}
function __fsc102217(__fsL102209){
if(__fsL102209.ptsEarnBack>0){
    __fsL102209._have=(__fsL102209.m.points||0);__fsL102209._take=(Math.min(__fsL102209._have,__fsL102209.ptsEarnBack));
    __fsL102209.m.points=__fsL102209._have-__fsL102209._take;
    if(__fsL102209.ptsEarnBack>__fsL102209._take)__fsL102209.m.pointsDebt=(__fsL102209.m.pointsDebt||0)+(__fsL102209.ptsEarnBack-__fsL102209._take);
    memberLedger(__fsL102209.m,"退款扣积分",0,-__fsL102209.ptsEarnBack,(__fsL102209.label||"退款")+" · "+__fsL102209.b.id
     +(__fsL102209.ptsEarnBack>__fsL102209._take?"（积分已花掉，欠分 "+(__fsL102209.ptsEarnBack-__fsL102209._take)+" 记账）":""))}
if(__fsL102209.spentBack>0)__fsL102209.m.totalSpent=Math.max(0,
    Math.round(((__fsL102209.m.totalSpent||0)-__fsL102209.spentBack)*100)/100)
}
function __fsc102219(__fsL102209){
__fsL102209.balBack=(__fsL102209.cumMoney(__fsL102209.b.balUsed||0,"_rbBal"));
if(__fsL102209.balBack>0){
   __fsL102209.giftTgt=(Math.min(Math.round((__fsL102209.b.balUsed||0)*__fsL102209._target*100)/100,
    Math.round((__fsL102209.b.giftUsed||0)*__fsL102209._target*100)/100));
   __fsL102209.giftBack=(Math.round((__fsL102209.giftTgt-(__fsL102209.b._rbGift||0))*100)/100);
   __fsL102209.b._rbGift=__fsL102209.giftTgt;
   __fsL102209.m.balance=Math.round(((__fsL102209.m.balance||0)+__fsL102209.balBack)*100)/100;
   __fsL102209.m.giftBalance=Math.min(__fsL102209.m.balance,
    Math.round(((__fsL102209.m.giftBalance||0)+Math.max(0,__fsL102209.giftBack))*100)/100);
   memberLedger(__fsL102209.m,"退款退余额",__fsL102209.balBack,0,(__fsL102209.label||"退款")+" · "+__fsL102209.b.id
    +(__fsL102209.giftBack>0?"（赠送退 "+__fsL102209.giftBack+"、本金退 "
      +Math.round((__fsL102209.balBack-__fsL102209.giftBack)*100)/100+"）":""))}
__fsL102209.ptsUsedBack=(__fsL102209.cumInt(__fsL102209.b.pointsUsed||0,"_rbPtsUsed"));
if(__fsL102209.ptsUsedBack>0){__fsL102209.m.points=(__fsL102209.m.points||0)+__fsL102209.ptsUsedBack;
   memberLedger(__fsL102209.m,"退款退积分",0,__fsL102209.ptsUsedBack,(__fsL102209.label||"退款")+" · "+__fsL102209.b.id)}
}
function __fsc102220(__fsL102209){
__fsL102209.ptsEarnBack=(__fsL102209.cumInt(__fsL102209.b.pointsEarned||0,"_rbPtsEarn"));
__fsL102209.spentBack=(__fsL102209.cumMoney(__fsL102209.b.consumeAmt!=null?__fsL102209.b.consumeAmt:(__fsL102209.b.payable||0),"_rbSpent"));
__fsL102209._alloc=((__fsL102209.b.memberPointsAlloc||[]).filter(function(a){
   return a&&memberById(a.memberId)}));
}
function __fsc102221(__fsL102209){
if(__fsL102209._alloc.length>1){var __fso102216=__fsc102215(__fsL102209);if(__fso102216&&(__fso102216.__r||__fso102216.__b||__fso102216.__c))return __fso102216;}else{var __fso102218=__fsc102217(__fsL102209);if(__fso102218&&(__fso102218.__r||__fso102218.__b||__fso102218.__c))return __fso102218;}
}
function __fsc102222(__fsL102209){
if(__fsL102209._target>=1&&(__fsL102209.b.balUsed||0)>0&&__fsL102209.m.balanceUsedOnce){
   __fsL102209._other=((S.bills||[]).some(function(x){
    return x.id!==__fsL102209.b.id&&!x.voided&&(x.balUsed||0)>0
     &&memberOwnsBill(__fsL102209.m,x)}));
   if(!__fsL102209._other)__fsL102209.m.balanceUsedOnce=false}
}
function __fsp102224(__fsL102209){return (__fsL102209.b.grants||[])}
function __fsc102227(__fsL102209){
__fsL102209.have=(__fsL102209.gm.points||0);__fsL102209.take=(Math.min(__fsL102209.have,__fsL102209.delta));
__fsL102209.gm.points=__fsL102209.have-__fsL102209.take;
if(__fsL102209.delta>__fsL102209.take)__fsL102209.gm.pointsDebt=(__fsL102209.gm.pointsDebt||0)+(__fsL102209.delta-__fsL102209.take);
memberLedger(__fsL102209.gm,"赠积分回收",0,-__fsL102209.delta,(__fsL102209.g.name||"")+" · "+__fsL102209.__up.b.id)
}
function __fsc102229(__fsL102209){
__fsL102209.btake=(Math.min(__fsL102209.gm.balance||0,__fsL102209.delta));
__fsL102209.gm.balance=Math.round(((__fsL102209.gm.balance||0)-__fsL102209.btake)*100)/100;
__fsL102209.gm.giftBalance=Math.max(0,Math.min(__fsL102209.gm.balance,
    Math.round(((__fsL102209.gm.giftBalance||0)-__fsL102209.btake)*100)/100));
memberLedger(__fsL102209.gm,"赠余额回收",-__fsL102209.delta,0,(__fsL102209.g.name||"")+" · "+__fsL102209.__up.b.id
    +(__fsL102209.delta>__fsL102209.btake?"（余额已花掉，少回收 "+Math.round((__fsL102209.delta-__fsL102209.btake)*100)/100+" 记账）":""))
}
function __fsc102231(__fsL102209){
if(__fsL102209.g.kind==="growth"){
   __fsL102209.gm.growth=Math.max(0,(__fsL102209.gm.growth||0)-__fsL102209.delta);
   memberLedger(__fsL102209.gm,"赠成长值回收",0,0,(__fsL102209.g.name||"")+" -"+__fsL102209.delta+" · "+__fsL102209.__up.b.id)}
  else if(__fsL102209.g.kind==="stamps"){
   if(__fsL102209.gm.stamps&&__fsL102209.gm.stamps[__fsL102209.g.promoId]>0)__fsL102209.gm.stamps[__fsL102209.g.promoId]--;
   memberLedger(__fsL102209.gm,"集点回收",0,0,(__fsL102209.g.name||"")+" · "+__fsL102209.__up.b.id)}
  else if(__fsL102209.g.kind==="lottery"){
   __fsL102209.gm.lotteryChances=Math.max(0,(__fsL102209.gm.lotteryChances||0)-__fsL102209.delta);
   memberLedger(__fsL102209.gm,"抽奖机会回收",0,0,(__fsL102209.g.name||"")+" · "+__fsL102209.__up.b.id)}
}
function __fsc102233(__fsL102209){
if(__fsL102209.g.kind==="balance"){var __fso102230=__fsc102229(__fsL102209);if(__fso102230&&(__fso102230.__r||__fso102230.__b||__fso102230.__c))return __fso102230;}else{var __fso102232=__fsc102231(__fsL102209);if(__fso102232&&(__fso102232.__r||__fso102232.__b||__fso102232.__c))return __fso102232;}
}
function __fsc102235(__fsL102209){
__fsL102209.gm=(memberById(__fsL102209.g.memberId)||__fsL102209.__up.m);
if(!__fsL102209.gm)return {__r:1,v:undefined};
}
function __fsc102236(__fsL102209){
if(__fsL102209.g.kind==="coupon"){
   if(__fsL102209.__up._target<1||__fsL102209.g._rb)return {__r:1,v:undefined};__fsL102209.g._rb=1;
   __fsL102209.c=((__fsL102209.gm.coupons||[]).filter(function(x){return x.id===__fsL102209.g.couponId})[0]);
   if(__fsL102209.c&&!__fsL102209.c.used){
    __fsL102209.gm.coupons=__fsL102209.gm.coupons.filter(function(x){return x.id!==__fsL102209.g.couponId});
    if(__fsL102209.gm.coupon&&__fsL102209.gm.coupon.id===__fsL102209.g.couponId)__fsL102209.gm.coupon=__fsL102209.gm.coupons[0]||null;
    memberLedger(__fsL102209.gm,"赠券回收",0,0,__fsL102209.g.name+" · "+__fsL102209.__up.b.id+" 退单回收未用赠券")}
   else if(__fsL102209.c&&__fsL102209.c.used){
    memberLedger(__fsL102209.gm,"赠券已用",0,0,__fsL102209.g.name+" · "+__fsL102209.__up.b.id+" 赠券已使用无法回收，记账")}
   return {__r:1,v:undefined};}
__fsL102209.total=(__fsL102209.g.amount||0);
}
function __fsc102237(__fsL102209){
__fsL102209.tgt=(__fsL102209.__up._target>=1?__fsL102209.total:(__fsL102209.g.kind==="points"||__fsL102209.g.kind==="growth"
   ||__fsL102209.g.kind==="stamps"||__fsL102209.g.kind==="lottery"
   ?Math.floor(__fsL102209.total*__fsL102209.__up._target):Math.round(__fsL102209.total*__fsL102209.__up._target*100)/100));
__fsL102209.delta=(Math.round((__fsL102209.tgt-(__fsL102209.g._rb||0))*100)/100);
if(__fsL102209.delta<=0)return {__r:1,v:undefined};
__fsL102209.g._rb=__fsL102209.tgt;
}
function __fsc102238(__fsL102209){
if(__fsL102209.g.kind==="points"){var __fso102228=__fsc102227(__fsL102209);if(__fso102228&&(__fso102228.__r||__fso102228.__b||__fso102228.__c))return __fso102228;}else{var __fso102234=__fsc102233(__fsL102209);if(__fso102234&&(__fso102234.__r||__fso102234.__b||__fso102234.__c))return __fso102234;}
}
function __fsd102226(Lup,__this,__args,g){var __fsL102209={__up:Lup,__this:__this,__args:__args};__fsL102209.g=g;var __hs=[__fsc102235,__fsc102236,__fsc102237,__fsc102238];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102209);if(__o&&__o.__r)return __o.v}}
function __fsp102225(__fsL102209){return (function (g){return __fsd102226(__fsL102209,this,arguments,g)})}
function __fsc102239(__fsL102209){
__fsL102209.m=(billMemberOf(__fsL102209.b));
__fsL102209.ratio=__fsL102209.ratio==null?1:Math.max(0,Math.min(1,__fsL102209.ratio));
__fsL102209._prev=(Math.max(0,Math.min(1,__fsL102209.b._rollbackRatio||0)));
__fsL102209._target=(__fsL102209.ratio>=1?1:Math.min(1,__fsL102209._prev+__fsL102209.ratio));
if(__fsL102209._target<=__fsL102209._prev)return {__r:1,v:undefined};
__fsL102209.b._rollbackRatio=__fsL102209._target;
if(__fsL102209.m){var __fso102223=__fsc102219(__fsL102209);if(!__fso102223)__fso102223=__fsc102220(__fsL102209);if(!__fso102223)__fso102223=__fsc102221(__fsL102209);if(!__fso102223)__fso102223=__fsc102222(__fsL102209);if(__fso102223&&(__fso102223.__r||__fso102223.__b||__fso102223.__c))return __fso102223;}
void(__fsp102224(__fsL102209).forEach(__fsp102225(__fsL102209)));
promoStatsRollback(__fsL102209.b,__fsL102209._target,__fsL102209.m);
}
function __fsc102240(__fsL102209){
if(__fsL102209.m&&typeof memberLevelsSorted==="function"){
  __fsL102209.lv=(memberLevelsSorted());__fsL102209.best=(__fsL102209.lv[0]);
  __fsL102209.lv.forEach(function(l){if((__fsL102209.m.totalSpent||0)>=l.threshold)__fsL102209.best=l});
  __fsL102209.cur=(levelOf(__fsL102209.m));
  if(__fsL102209.best&&__fsL102209.cur&&__fsL102209.best.threshold<__fsL102209.cur.threshold
   &&!(__fsL102209.m.keepLevelUntil&&localToday()<=__fsL102209.m.keepLevelUntil)){
   __fsL102209.m.level=__fsL102209.best.name;__fsL102209.m.levelSince=today();
   memberLedger(__fsL102209.m,"等级降级",0,0,__fsL102209.cur.name+" → "+__fsL102209.best.name
    +"（退单后累计消费 "+money(__fsL102209.m.totalSpent||0)+"）");
   log("会员降级",__fsL102209.m.name+" "+__fsL102209.cur.name+" → "+__fsL102209.best.name+"（退单回滚）")}}
}
function billMemberRollback(b,ratio,label){var __fsL102209={__this:this,__args:arguments};__fsL102209.b=b;__fsL102209.ratio=ratio;__fsL102209.label=label;var __hs=[__fsc102210,__fsc102239,__fsc102240];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102209);if(__o&&__o.__r)return __o.v}}
function __fsc102242(__fsL102241){
__fsL102241.m=(memberById(co&&co.memberId));
if(!__fsL102241.m)return {__r:1,v:([])};
__fsL102241._seenV=({});__fsL102241.vals=($$(".co-member-coupon-check").filter(function(x){return x.checked})
  .map(function(x){return x.value}).filter(function(v){if(__fsL102241._seenV[v])return false;__fsL102241._seenV[v]=1;return true}));
__fsL102241.sel=($("#co-member-coupon"));
if(!__fsL102241.vals.length&&__fsL102241.sel&&__fsL102241.sel.value)__fsL102241.vals=[__fsL102241.sel.value];
}
function __fsc102243(__fsL102241){
return {__r:1,v:(__fsL102241.vals.map(function(v){
  if(v.indexOf("card:")===0){
   var card=(__fsL102241.m.cards||[]).filter(function(x){
    return x.id===v.slice(5)&&memCardUsable(x)})[0];
   return card?{id:v,cardId:card.id,name:card.name,card:card,
    amount:card.amount||0,discount:card.discount||0,
    threshold:card.threshold||0,isCard:true}:null}
  return (__fsL102241.m.coupons||[]).filter(function(c){
   return c.id===v&&!c.used&&couponTplOn(c)})[0]||null}).filter(Boolean))};
}
function coMemberCoupons(){var __fsL102241={__this:this,__args:arguments};var __hs=[__fsc102242,__fsc102243];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102241);if(__o&&__o.__r)return __o.v}}
function coMemberCoupon(){return coMemberCoupons()[0]||null}
function __fsc102245(__fsL102244){
__fsL102244.m=(memberById(co&&co.memberId));
if(!__fsL102244.m)return {__r:1,v:('<span class="muted">暂无优惠券</span>')};
__fsL102244._seenC=({});__fsL102244.list=((__fsL102244.m.coupons||[]).filter(function(c){if(c.used||!couponTplOn(c))return false;
   var _k=c.id||"";if(_k&&__fsL102244._seenC[_k])return false;if(_k)__fsL102244._seenC[_k]=1;return true}));
}
function __fsc102246(__fsL102244){
__fsL102244._seenCard=({});__fsL102244.cards=((__fsL102244.m.cards||[]).filter(function(card){if(!memCardUsable(card))return false;
   var _k=card.id||"";if(_k&&__fsL102244._seenCard[_k])return false;if(_k)__fsL102244._seenCard[_k]=1;return true}));
if(!__fsL102244.list.length&&!__fsL102244.cards.length)
  return {__r:1,v:('<span class="muted">'+esc(__fsL102244.m.name)+' 暂无可用优惠券/权益卡</span>')};
__fsL102244._bestId=("");__fsL102244._bestAmt=(0);
if(!S.mktExtra||S.mktExtra.bestCoupon!==false){
  __fsL102244._bi=(coItems());__fsL102244._bs=(orderTotal(__fsL102244._bi));
  __fsL102244.list.forEach(function(c){var _ck=couponCheck(c,__fsL102244._bi,__fsL102244._bs,co.ctx,0);
   if(_ck.ok&&_ck.amt>__fsL102244._bestAmt){__fsL102244._bestAmt=_ck.amt;__fsL102244._bestId=c.id}})}
}
function __fsc102247(__fsL102244){
return {__r:1,v:('<div class="muted" style="margin-bottom:6px">会员优惠券/权益卡（可多选，同时核销）</div>'
  +__fsL102244.cards.map(function(card){return '<label class="row" style="padding:6px 0">'
   +'<input type="checkbox" class="co-member-coupon-check" value="card:'+card.id+'" style="width:22px;height:22px">'
   +'<span class="grow">'+esc(card.kind||"权益卡")+" · "+esc(card.name)+"（"
   +(card.discount>0&&card.discount<10?card.discount+"折"
     :"满"+(card.threshold||0)+"减"+(card.amount||0))
   +"，剩"+(card.usesLeft==null?"不限":card.usesLeft)+"次）</span></label>"}).join("")
  +__fsL102244.list.map(function(c){var _it=coItems(),_ck=couponCheck(c,_it,orderTotal(_it),co.ctx,0);
   return '<label class="row" style="padding:6px 0">'
   +'<input type="checkbox" class="co-member-coupon-check" value="'+c.id+'"'
   +(c.id===__fsL102244._bestId?" checked":"")+' style="width:22px;height:22px">'
   +'<span class="grow">'+esc(c.type||"优惠券")+" · "+esc(c.name)
   +"（"+(c.type==="折扣券"&&c.discountRate?c.discountRate+"折"
     :c.threshold?"满"+c.threshold+"减"+c.amount:"减"+c.amount)
   +(c.expireAt?"，"+c.expireAt+"到期":"")
   +(_ck.ok?"":"，"+_ck.reason)+"）</span></label>"}).join(""))};
}
function coCouponHtml(){var __fsL102244={__this:this,__args:arguments};var __hs=[__fsc102245,__fsc102246,__fsc102247];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102244);if(__o&&__o.__r)return __o.v}}
function coCashDue(c){return c.comboOn?c.comboPays.filter(function(x){return x.method==="现金"})
   .reduce(function(a,x){return a+x.amount},0)
  :(co.method==="现金"?c.payable:0)}
function coReceivedExact(c){var cd=coCashDue(c);if(cd>0||c.comboOn)return cd;
 if(co.method==="免单"||isCreditMethod(co.method))return 0;return c.payable}
function __fsc102249(__fsL102248){
__fsL102248.feeRows=([]);__fsL102248.offRows=([]);__fsL102248.payRows=([]);
if(__fsL102248.c.serviceFee)__fsL102248.feeRows.push(["服务费 "+__fsL102248.c.servicePct+"%",__fsL102248.c.serviceFee]);
if(__fsL102248.c.taxFee)__fsL102248.feeRows.push(["税费 "+__fsL102248.c.taxPct+"%",__fsL102248.c.taxFee]);
if(__fsL102248.c.tablewareFee)__fsL102248.feeRows.push(["餐具费",__fsL102248.c.tablewareFee]);
if(__fsL102248.c.packFee)__fsL102248.feeRows.push(["打包费",__fsL102248.c.packFee]);
if(__fsL102248.c.deliveryFee)__fsL102248.feeRows.push(["配送费",__fsL102248.c.deliveryFee]);
if(__fsL102248.c.tipFee)__fsL102248.feeRows.push(["小费",__fsL102248.c.tipFee]);
if(__fsL102248.c.otherFee)__fsL102248.feeRows.push(["其他费用",__fsL102248.c.otherFee]);
if(__fsL102248.c.roomFee)__fsL102248.feeRows.push(["包间费",__fsL102248.c.roomFee]);
if(__fsL102248.c.minTopup)__fsL102248.feeRows.push(["低消补差（低消"+money(__fsL102248.c.tableMin)+"）",__fsL102248.c.minTopup]);
if(__fsL102248.c.memberSave)__fsL102248.offRows.push(["会员价省",-__fsL102248.c.memberSave]);
if(__fsL102248.c.disc<100&&__fsL102248.c.discOff)__fsL102248.offRows.push(["整单折扣 "+(__fsL102248.c.disc/10)+"折",-__fsL102248.c.discOff]);
}
function __fsc102250(__fsL102248){
if(__fsL102248.c.discAmt)__fsL102248.offRows.push(["折扣金额",-__fsL102248.c.discAmt]);
if(__fsL102248.c.coupon)__fsL102248.offRows.push(["券抵扣",-__fsL102248.c.coupon]);
if(__fsL102248.c.promoOff)__fsL102248.offRows.push(["活动抵扣",-__fsL102248.c.promoOff]);
if(__fsL102248.c.memberPromoAmt)__fsL102248.offRows.push(["会员活动「"+__fsL102248.c.memberPromoName+"」",-__fsL102248.c.memberPromoAmt]);
if(__fsL102248.c.pointsAmt)__fsL102248.offRows.push(["积分抵扣 "+__fsL102248.c.pointsUsed+"分",-__fsL102248.c.pointsAmt]);
if(__fsL102248.c.prepaid)__fsL102248.payRows.push(["预付抵扣",-__fsL102248.c.prepaid]);
if(__fsL102248.c.depositUsed)__fsL102248.payRows.push(["押金抵扣",-__fsL102248.c.depositUsed]);
if(__fsL102248.c.balUsed)__fsL102248.payRows.push(["会员余额抵扣",-__fsL102248.c.balUsed]);
if(__fsL102248.c.roundOff)__fsL102248.payRows.push(["抹零",-__fsL102248.c.roundOff]);
__fsL102248.feeTotal=(Math.round(__fsL102248.feeRows.reduce(function(a,r){return a+r[1]},0)*100)/100);
__fsL102248.offTotal=(Math.round(__fsL102248.offRows.reduce(function(a,r){return a-r[1]},0)*100)/100);
__fsL102248.rows=([["菜品合计",__fsL102248.c.sub]].concat(__fsL102248.feeRows));
if(__fsL102248.feeRows.length>1)__fsL102248.rows.push(["费用合计",__fsL102248.feeTotal,"sub"]);
__fsL102248.rows=__fsL102248.rows.concat(__fsL102248.offRows);
if(__fsL102248.offRows.length)__fsL102248.rows.push(["优惠合计",-__fsL102248.offTotal,"sub"]);
__fsL102248.rows=__fsL102248.rows.concat(__fsL102248.payRows);
__fsL102248._sum=(__fsL102248.rows.filter(function(r){return r[2]!=="sub"}).reduce(function(a,r){return a+r[1]},0));
}
function __fsc102251(__fsL102248){
if(co.method==="免单"&&__fsL102248._sum>0.004)__fsL102248.rows.push(["免单",-Math.round(__fsL102248._sum*100)/100]);
__fsL102248.det.innerHTML='<div style="font-weight:800;margin-bottom:4px">账单明细</div>'
   +__fsL102248.rows.map(function(r){
   return '<div class="row"'+(r[2]==="sub"?' style="font-weight:800"':"")+'><span>'+esc(r[0])+'</span><span class="grow"></span><span>'
    +(r[1]<0?"-":"")+money(Math.abs(r[1]))+"</span></div>"}).join("")
   +'<div class="row" style="border-top:1px solid var(--line);margin-top:6px;padding-top:8px"><b style="font-size:18px">应收</b><span class="grow"></span><b class="money" id="co-payable" style="font-size:30px">'+money(__fsL102248.c.payable)+"</b></div>"
   +(__fsL102248.c.depositRemain?'<div class="row muted"><span>押金留桌（分单剩余）</span><span class="grow"></span><span>'+money(__fsL102248.c.depositRemain)+"</span></div>":"")
   +(__fsL102248.c.depositRefund?'<div class="row muted"><span>应退押金</span><span class="grow"></span><span>'+money(__fsL102248.c.depositRefund)+"</span></div>":"")
   +(__fsL102248.c.prepaidError?'<div style="margin-top:8px;padding:8px 10px;border:1px solid #e5b4b0;background:#fdf0ef;color:#b42318;border-radius:8px;font-weight:700">'+esc(__fsL102248.c.prepaidError)+"</div>":"")
   +(__fsL102248.c.memberCouponReason?'<div id="co-stack-note" style="margin-top:8px;padding:8px 10px;border:1px solid #e5b4b0;background:#fdf0ef;color:#b42318;border-radius:8px;font-weight:700">'+esc(__fsL102248.c.memberCouponReason)+"</div>":"")
}
function __fsc102253(__fsL102248){
if(!co)return {__r:1,v:undefined};
coSyncOrderChange();
coSyncSplitClaimMode();
__fsL102248.c=(coCalc());
__fsL102248.p=($("#co-payable"));
if(__fsL102248.p)__fsL102248.p.textContent=money(__fsL102248.c.payable);
__fsL102248._recEl2=($("#co-received"));
if(co._receivedMethod!==co.method){co._receivedMethod=co.method;co._receivedManual=false}
if(__fsL102248._recEl2&&!co._receivedManual)__fsL102248._recEl2.value=coReceivedExact(__fsL102248.c).toFixed(2);
__fsL102248.rec=(parseFloat((__fsL102248._recEl2||{}).value)||0);__fsL102248._cd=(coCashDue(__fsL102248.c));
__fsL102248.ch=($("#co-change"));
if(__fsL102248.ch)__fsL102248.ch.textContent=money(__fsL102248._cd>0?Math.max(0,__fsL102248.rec-__fsL102248._cd):0);
__fsL102248.det=($("#co-detail"));
}
function __fsc102254(__fsL102248){
if(__fsL102248.det){var __fso102252=__fsc102249(__fsL102248);if(!__fso102252)__fso102252=__fsc102250(__fsL102248);if(!__fso102252)__fso102252=__fsc102251(__fsL102248);if(__fso102252&&(__fso102252.__r||__fso102252.__b||__fso102252.__c))return __fso102252;}
__fsL102248.aaNote=($("#co-aa-note"));
if(__fsL102248.aaNote)__fsL102248.aaNote.textContent=__fsL102248.c.aaN>1?(__fsL102248.c.aaRemN>0
   ?("前"+__fsL102248.c.aaRemN+"人每人 "+money(__fsL102248.c.aaEach)+"，其余每人 "+money(__fsL102248.c.aaRest)
     )
   :("每人 "+money(__fsL102248.c.aaEach))):"";
__fsL102248.comboNote=($("#co-combo-note"));
if(__fsL102248.comboNote)__fsL102248.comboNote.textContent=__fsL102248.c.comboOn
  ?("组合合计 "+money(__fsL102248.c.comboSum)+" / 应收 "+money(__fsL102248.c.payable)
    +(Math.abs(__fsL102248.c.comboSum-__fsL102248.c.payable)<0.01?" ✓ 对上了":"，还差 "+money(__fsL102248.c.payable-__fsL102248.c.comboSum))):"";
__fsL102248.note=($("#co-level-note"));__fsL102248.m=(memberById(co.memberId));
}
function __fsc102255(__fsL102248){
if(__fsL102248.note){if(!__fsL102248.m)__fsL102248.note.textContent="";
  else{__fsL102248.lv=(levelOf(__fsL102248.m));__fsL102248.dbl=(doublePointsPromo(__fsL102248.m));
   __fsL102248.dblRate=(mpPointsRate(__fsL102248.dbl));
   __fsL102248.pts=(Math.floor(__fsL102248.c.payable*__fsL102248.lv.pointsRate*__fsL102248.dblRate)
   +(__fsL102248.dbl&&__fsL102248.dbl.giftPoints>0?__fsL102248.dbl.giftPoints:0));
   __fsL102248.note.innerHTML="<b>"+esc(__fsL102248.m.level)+"会员</b> · 等级折扣 "+(__fsL102248.lv.discount/10)+"折"
    +(__fsL102248.c.memberSave?" · 会员价省 "+money(__fsL102248.c.memberSave):"")
    +(__fsL102248.c.memberCouponAmt?" · 优惠券抵 "+money(__fsL102248.c.memberCouponAmt):"")
    +(__fsL102248.c.promoOff?" · 活动「"+esc(__fsL102248.c.promoName)+"」抵 "+money(__fsL102248.c.promoOff):"")
    +(__fsL102248.c.memberPromoAmt?" · 会员活动「"+esc(__fsL102248.c.memberPromoName)+"」抵 "+money(__fsL102248.c.memberPromoAmt):"")
    +(birthdayPromoNote(__fsL102248.m)?" · "+esc(birthdayPromoNote(__fsL102248.m)):"")
    +" · 积分 <b>"+__fsL102248.pts+"</b>（"+__fsL102248.lv.pointsRate+"倍"+(__fsL102248.dbl?"，活动"+__fsL102248.dblRate+"倍":"")+"）"
    +" · 余额 "+money(__fsL102248.m.balance)+" · 积分余额 "+(__fsL102248.m.points||0)
    +(__fsL102248.m.cardStatus&&__fsL102248.m.cardStatus!=="正常"?' · <span style="color:#c93b32">会员卡'+esc(__fsL102248.m.cardStatus)+"</span>":"")}}
}
function coRecalc(){var __fsL102248={__this:this,__args:arguments};var __hs=[__fsc102253,__fsc102254,__fsc102255];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102248);if(__o&&__o.__r)return __o.v}}
function stockShortages(items){
 ensureStockCfg();
 var need={};
 (items||[]).forEach(function(it){
  if(it.status==="returned")return;
  var dish=dishById(it.dishId)
   ||S.dishes.filter(function(d){return d.name===it.name})[0];
  if(!dish)return;
  var card=costCardOf(dish);if(!card.has)return;
  var servings=it.qty*(it.weight?it.weight:1);
  card.items.forEach(function(x){
   if(!x.bound||!x.inv)return;
   var dq=Math.round(ccEffQty(x)*servings*1000)/1000;
   if(dq<=0)return;
   if(!need[x.inv.id])need[x.inv.id]={inv:x.inv,qty:0};
   need[x.inv.id].qty=r3(need[x.inv.id].qty+dq)})});
 return Object.keys(need).map(function(k){return need[k]})
  .filter(function(n){return n.qty>invAvailQty(n.inv)+0.0001})}
