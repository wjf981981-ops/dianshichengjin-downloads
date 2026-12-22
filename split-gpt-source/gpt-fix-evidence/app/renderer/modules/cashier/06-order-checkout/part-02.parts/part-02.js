function __fsc102142(__fsL102098){
if(__fsL102098.pcfg.packOn)__fsL102098.order.forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);
  if(d&&d.packFee>0)__fsL102098.packAuto+=d.packFee*i.qty});
co._packAuto=Math.round(__fsL102098.packAuto*100)/100;
__fsL102098.hasTablewareLine=(__fsL102098.order.some(function(i){return i.name==="餐具"&&i.status!=="returned"}));
__fsL102098.tablewareAuto=((S.settings.tableware&&__fsL102098.people&&!__fsL102098.hasTablewareLine)
  ?Math.round(__fsL102098.people*(S.settings.tablewarePrice||0)*100)/100:0);
__fsL102098.splitHtml=("");
if(__fsL102098.ccfg.allowSplit&&(__fsL102098.ctx==="table"||__fsL102098.ctx==="fast")){
  __fsL102098.splitHtml='<div class="co-detail"><label class="switch"><input type="checkbox" id="co-split-on"> 分单结账（勾选先结的菜，剩下的留在桌上/购物车）</label>'
   +'<div class="co-split-list" id="co-split-list" style="display:none">'
   +__fsL102098.order.filter(function(i){return i.status!=="returned"}).map(function(i){
      return '<label class="row" style="padding:6px 0"><input type="checkbox" class="co-split-item" value="'+esc(i.key)+'" checked style="width:22px;height:22px">'
       +'<span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+"</span>":"")
       +'</span><span class="money">'+money(i.price*i.qty)+"</span></label>"}).join("")
   +"</div></div>"}
__fsL102098.itemsHtml=('<div class="param-sec">菜品明细</div><div class="co-detail co-items" id="co-items-list">'+__fsL102098.order.map(function(i){var ret=i.status==="returned";return '<div class="row co-item-row" data-k="'+esc(i.key)+'" title="点击操作这道菜"'+(ret?' style="opacity:.55"':"")+'><span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")+(ret?' <span class="muted">已退</span>':(isGiftItem(i)?' <span class="muted">赠菜</span>':""))+(i.pack?' <span style="color:#1b7a43;font-weight:800">打包</span>':"")+(i.itemDisc?' <span class="muted">'+i.itemDisc+'折</span>':"")+'</span><span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")+'</div>');
void((showModal)(__fsp102111(__fsL102098),(true),("co-modal")));
co.method=__fsL102098.pays[0];
coPayNoteUpdate();
}
function __fsc102143(__fsL102098){
setTimeout(function(){var r=$('#co-received');if(r){r.focus();r.select()}},60);
__fsL102098.cw=($("#co-coupon-wrap"));
if(__fsL102098.cw)__fsL102098.cw.innerHTML=coCouponHtml();
coRecalc();
__fsL102098.cps=($("#co-promo"));
if(__fsL102098.cps)__fsL102098.cps.addEventListener("change",coRecalc);
[["co-off-toggle","co-off-body","优惠"],["co-invoice-toggle","co-invoice-body","发票"],["co-fee-toggle","co-fee-body","费用"]].forEach(function(pr){
  var t=document.getElementById(pr[0]);if(!t)return;
  t.addEventListener("click",function(){var bd=document.getElementById(pr[1]);
   var open=bd&&bd.style.display!=="none";if(bd)bd.style.display=open?"none":"";
   t.textContent=pr[2]+(open?" ▸":" ▾")})});
__fsL102098._ivt=(null);
if(__fsL102098._ivt)__fsL102098._ivt.addEventListener("click",function(){var b=document.getElementById("co-invoice-body");
  var open=b&&b.style.display!=="none";if(b)b.style.display=open?"none":"";
  __fsL102098._ivt.textContent=open?"发票 ▸":"发票 ▾"});
["co-disc","co-disc-amt","co-coupon-amt","co-received","co-points","co-prepaid",
  "co-service-pct","co-tax-pct","co-tableware","co-pack","co-delivery","co-tip",
  "co-other","co-aa","co-combo-a1","co-combo-a2","co-combo-a3"].forEach(function(id){
  var el=document.getElementById(id);if(el)el.addEventListener("input",function(){
    if(id==="co-received"&&co)co._receivedManual=true;coRecalc()})});
}
function __fsc102144(__fsL102098){
["co-round-mode","co-use-balance","co-split-on","co-combo-on"].forEach(function(id){
  var el=document.getElementById(id);if(el)el.addEventListener("change",function(){
   if(id==="co-split-on"){co.splitOn=el.checked;
    var sl=$("#co-split-list");if(sl)sl.style.display=el.checked?"block":"none";
    co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
     .map(function(x){return x.value})}
   if(id==="co-combo-on"){var cr=$("#co-combo-rows");
    if(cr)cr.style.display=el.checked?"block":"none"}
   coRecalc()})});
$$(".co-split-item").forEach(function(el){el.addEventListener("change",function(){
  co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
   .map(function(x){return x.value});coRecalc()})});
}
function __fsc102145(__fsL102098){
try{var __fso102137=__fsc102135(__fsL102098);if(!__fso102137)__fso102137=__fsc102136(__fsL102098);if(__fso102137&&(__fso102137.__r||__fso102137.__b||__fso102137.__c))return __fso102137;}catch(__fse102138){__fsL102098.e=__fse102138;var __fso102139=undefined(__fsL102098);if(__fso102139&&(__fso102139.__r||__fso102139.__b||__fso102139.__c))return __fso102139;}
}
function checkoutModal(order,ctx,label,deposit,tableId,holdId){var __fsL102098={__this:this,__args:arguments};__fsL102098.order=order;__fsL102098.ctx=ctx;__fsL102098.label=label;__fsL102098.deposit=deposit;__fsL102098.tableId=tableId;__fsL102098.holdId=holdId;var __hs=[__fsc102099,__fsc102140,__fsc102141,__fsc102142,__fsc102143,__fsc102144,__fsc102145];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102098);if(__o&&__o.__r)return __o.v}}
function coPromoOptions(sub){ensureMarketingCfg();
 var ctx={items:(typeof co!=="undefined"&&co?coItems():[]),table:coMarketTable(),
  member:(typeof co!=="undefined"&&co&&co.memberId)?memberById(co.memberId):null,
  deliveryFee:parseFloat((document.getElementById("co-delivery")||{}).value)||0};
 var list=S.promos.filter(function(p){return promoSaving(p,sub,ctx)>0});
 if(!list.length)return '<option value="">暂无活动</option>';
 return '<option value="">不用活动抵扣</option>'+list.map(function(p){
  return '<option value="'+p.id+'">'+esc(p.name)+"（"+esc(p.type)
   +"，减 "+money(promoSaving(p,sub,ctx))+"）</option>"}).join("")}
function __fsc102147(__fsL102146){
__fsL102146.val=function val(id){var el=document.getElementById(id);
  var v=el?parseFloat(el.value):0;return isFinite(v)?v:0};
__fsL102146.partSub=function partSub(flag){
  return __fsL102146.items.filter(function(i){
   if(i.status==="returned"||isGiftItem(i))return false;
   var d=dishById(i.dishId);return !d||d[flag]!==false})
  .reduce(function(a,i){return a+i.price*i.qty},0)};
}
function __fsc102148(__fsL102146){
__fsL102146.memberCouponReason="会员券未抵：活动与优惠券叠加未开启，本单只抵了活动。要一起抵，去营销活动→活动规则打开「活动可与优惠券叠加」，并在该活动里打开「可与优惠券叠加」";
}
function __fsc102150(__fsL102146){
__fsL102146.memberCouponReason="跨店通用未开启";
}
function __fsc102154(__fsL102146){
if(__fsL102146.__up._noStackCouponUsed&&!__fsL102146.mc1.isCard){
   if(!__fsL102146.__up.memberCouponReason)__fsL102146.__up.memberCouponReason=__fsL102146.mc1.name
    +"：本单已用不可叠加券，不能再叠加其他优惠券";
   return {__r:1,v:undefined};}
__fsL102146._ck=(__fsL102146.mc1.isCard?cardCheck(__fsL102146.mc1.card,__fsL102146.__up.items,__fsL102146.__up.sub,co.ctx)
   :couponCheck(__fsL102146.mc1,__fsL102146.__up.items,__fsL102146.__up.sub,co.ctx,__fsL102146.__up.coupon+__fsL102146.__up.promoOff+__fsL102146.__up.discAmt+__fsL102146.__up.memberCouponAmt));
}
function __fsc102155(__fsL102146){
if(__fsL102146._ck.ok&&__fsL102146.__up.amt>0){__fsL102146._a=(Math.min(__fsL102146._ck.amt,Math.max(0,__fsL102146.__up.amt)));
   __fsL102146._a=Math.round(__fsL102146._a*100)/100;
   if(__fsL102146._a>0){__fsL102146.__up.memberCouponAmt=Math.round((__fsL102146.__up.memberCouponAmt+__fsL102146._a)*100)/100;__fsL102146.__up.amt-=__fsL102146._a;
    __fsL102146.__up.memberCouponUsed.push({id:__fsL102146.mc1.id,name:__fsL102146.mc1.name,amt:__fsL102146._a,isCard:!!__fsL102146.mc1.isCard,cardId:__fsL102146.mc1.cardId||""});
    if(!__fsL102146.mc1.isCard&&(__fsL102146.mc1.stackable===false
     ||(((S.coupons||[]).filter(function(x){return x.id===__fsL102146.mc1.tplId})[0]||{})
       .stackable===false)))__fsL102146.__up._noStackCouponUsed=true}}
  else if(!__fsL102146.__up.memberCouponReason)__fsL102146.__up.memberCouponReason=__fsL102146.mc1.name+"："+__fsL102146._ck.reason
}
function __fsd102153(Lup,__this,__args,mc1){var __fsL102146={__up:Lup,__this:__this,__args:__args};__fsL102146.mc1=mc1;var __hs=[__fsc102154,__fsc102155];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102146);if(__o&&__o.__r)return __o.v}}
function __fsp102152(__fsL102146){return (function (mc1){return __fsd102153(__fsL102146,this,arguments,mc1)})}
function __fsc102156(__fsL102146){
void((__fsL102146.mcList).forEach(__fsp102152(__fsL102146)));
}
function __fsc102158(__fsL102146){
if(__fsL102146.mcList.length&&__fsL102146.crossBlocked){var __fso102151=__fsc102150(__fsL102146);if(__fso102151&&(__fso102151.__r||__fso102151.__b||__fso102151.__c))return __fso102151;}else{var __fso102157=__fsc102156(__fsL102146);if(__fso102157&&(__fso102157.__r||__fso102157.__b||__fso102157.__c))return __fso102157;}
}
function __fsc102160(__fsL102146){
__fsL102146.ccfg=(ensureCheckoutCfg());__fsL102146.pcfg=(ensurePriceCfg());
__fsL102146.items=(coItems());
__fsL102146.sub=(orderTotal(__fsL102146.items));
__fsL102146.disc=(__fsL102146.val("co-disc")||100);
__fsL102146.disc=__fsL102146.disc<1?100:Math.min(100,__fsL102146.disc);
__fsL102146.m=(memberById(co.memberId));
ensureMemberCfg();
__fsL102146.mode=(S.memberRules.priceMode||"both");
__fsL102146.memberSave=((__fsL102146.m&&__fsL102146.mode!=="level"&&!co.noMemberPrice)?memberPriceSave(__fsL102146.items,__fsL102146.m):0);
__fsL102146.discBase=(Math.max(0,__fsL102146.partSub("discountable")-__fsL102146.memberSave));
__fsL102146.noDiscBase=(Math.max(0,__fsL102146.sub-__fsL102146.memberSave-__fsL102146.discBase));
__fsL102146.amt=(__fsL102146.discBase*__fsL102146.disc/100+__fsL102146.noDiscBase);
__fsL102146.discAmt=(Math.min(Math.max(0,__fsL102146.amt),Math.max(0,__fsL102146.val("co-disc-amt"))));
__fsL102146.amt-=__fsL102146.discAmt;
__fsL102146.servicePct=(Math.min(100,Math.max(0,__fsL102146.val("co-service-pct"))));
__fsL102146.serviceFee=(Math.round(__fsL102146.partSub("serviceable")*__fsL102146.servicePct)/100);
__fsL102146.taxPct=(Math.min(100,Math.max(0,__fsL102146.val("co-tax-pct"))));
__fsL102146.taxFee=(__fsL102146.pcfg.taxIncluded?0:Math.round(__fsL102146.sub*__fsL102146.taxPct)/100);
__fsL102146.tablewareFee=(Math.max(0,__fsL102146.val("co-tableware")));__fsL102146.packFee=(Math.max(0,__fsL102146.val("co-pack")));__fsL102146.deliveryFee=(Math.max(0,__fsL102146.val("co-delivery")));__fsL102146.tipFee=(Math.max(0,__fsL102146.val("co-tip")));__fsL102146.otherFee=(Math.max(0,__fsL102146.val("co-other")));
__fsL102146.amt+=__fsL102146.serviceFee+__fsL102146.taxFee+__fsL102146.tablewareFee+__fsL102146.packFee+__fsL102146.deliveryFee+__fsL102146.tipFee+__fsL102146.otherFee;
__fsL102146.couponRaw=(Math.max(0,__fsL102146.val("co-coupon-amt")));
__fsL102146.coupon=(Math.max(0,Math.min(__fsL102146.couponRaw,__fsL102146.partSub("couponable")+__fsL102146.serviceFee,Math.max(0,__fsL102146.amt))));
__fsL102146.amt-=__fsL102146.coupon;
ensureMarketingCfg();
__fsL102146.promoSel=($("#co-promo"));
__fsL102146.promoCalc=(mktCheckoutCalc(__fsL102146.promoSel?__fsL102146.promoSel.value:"",__fsL102146.sub,__fsL102146.items,__fsL102146.coupon,
  __fsL102146.memberSave,__fsL102146.deliveryFee,Math.floor(__fsL102146.val("co-points"))));
__fsL102146.promoOff=(Math.min(__fsL102146.promoCalc.off,Math.max(0,__fsL102146.amt)));
__fsL102146.amt-=__fsL102146.promoOff;
__fsL102146.crossBlocked=(memberCrossBlocked(__fsL102146.m));
__fsL102146.mcList=(coMemberCoupons());__fsL102146.mc=(__fsL102146.mcList[0]||null);__fsL102146.memberCouponAmt=(0);__fsL102146.memberCouponReason=("");__fsL102146.memberCouponUsed=([]);
__fsL102146._promoNoStack=(__fsL102146.promoOff>0&&__fsL102146.mcList.some(function(x){return !x.isCard})
  &&__fsL102146.promoCalc.list.some(function(x){
   var _pp=S.promos.filter(function(q){return q.id===x.id})[0];
   return _pp&&(!S.mktRules.stackCoupon||!_pp.stackCoupon)}));
}
function __fsc102161(__fsL102146){
if(__fsL102146._promoNoStack){
  __fsL102146._curMk=(marketForTable(coMarketTable(),nowT()));
  __fsL102146._bothBound=(__fsL102146._curMk&&__fsL102146.promoCalc.list.some(function(x){
    return marketBindingsFor("promos",x.id).some(function(mk){
     return mk.id===__fsL102146._curMk.id})})
   &&__fsL102146.mcList.some(function(x){return marketBindingsFor("coupons",x.tplId||"").some(function(mk){
     return mk.id===__fsL102146._curMk.id})}));
  if(__fsL102146._bothBound)__fsL102146._promoNoStack=false}
__fsL102146._noStackCouponUsed=(false);
}
function __fsc102162(__fsL102146){
if(__fsL102146.mcList.length&&__fsL102146._promoNoStack){var __fso102149=__fsc102148(__fsL102146);if(__fso102149&&(__fso102149.__r||__fso102149.__b||__fso102149.__c))return __fso102149;}else{var __fso102159=__fsc102158(__fsL102146);if(__fso102159&&(__fso102159.__r||__fso102159.__b||__fso102159.__c))return __fso102159;}
window.__mpDeliveryFee=__fsL102146.deliveryFee;
__fsL102146.mpOff=(__fsL102146._noStackCouponUsed?{off:0,promo:null}
  :memberPromoOffFor(__fsL102146.m,__fsL102146.sub,__fsL102146.items,co.ctx,__fsL102146.coupon+__fsL102146.promoOff+__fsL102146.discAmt+__fsL102146.memberCouponAmt));__fsL102146.memberPromoAmt=(0);
if(__fsL102146.mpOff.off>0){__fsL102146.memberPromoAmt=Math.min(__fsL102146.mpOff.off,Math.max(0,__fsL102146.amt));
  __fsL102146.amt-=__fsL102146.memberPromoAmt}
__fsL102146.roomFee=(0);__fsL102146.minTopup=(0);__fsL102146.tableMin=(0);__fsL102146.tableTypeName=("");
}
function __fsc102163(__fsL102146){
if(co.ctx==="table"&&!co.splitOn&&__fsL102146.sub>0){
  __fsL102146._tblFee=(coTable());
  __fsL102146._tyFee=(__fsL102146._tblFee?(S.types||[]).filter(function(x){
   return x.name===__fsL102146._tblFee.type})[0]:null);
  if(__fsL102146._tyFee){__fsL102146.tableTypeName=__fsL102146._tyFee.name||"";
   __fsL102146.roomFee=Math.max(0,Math.round((parseFloat(__fsL102146._tyFee.fee)||0)*100)/100);
   __fsL102146.tableMin=Math.max(0,parseFloat(__fsL102146._tyFee.min)||0);
   if(__fsL102146.tableMin>0)__fsL102146.minTopup=Math.round(
    Math.max(0,__fsL102146.tableMin-Math.max(0,__fsL102146.amt))*100)/100;
   __fsL102146.amt=Math.round((Math.max(0,__fsL102146.amt)+__fsL102146.roomFee+__fsL102146.minTopup)*100)/100}}
__fsL102146.pointsWanted=(Math.floor(__fsL102146.val("co-points")));__fsL102146.pointsUsed=(0);__fsL102146.pointsAmt=(0);
}
function __fsc102164(__fsL102146){
if(__fsL102146.m&&!__fsL102146.crossBlocked&&__fsL102146.ccfg.allowPoints&&__fsL102146.pointsWanted>0){
  __fsL102146.maxByPct=(Math.floor(Math.max(0,__fsL102146.amt)*(__fsL102146.ccfg.pointsMaxPct||50)/100
   *(__fsL102146.ccfg.pointsPerYuan||100)));
  __fsL102146.pointsUsed=Math.min(__fsL102146.pointsWanted,__fsL102146.m.points||0,__fsL102146.maxByPct);
  __fsL102146.pointsAmt=Math.round(__fsL102146.pointsUsed/(__fsL102146.ccfg.pointsPerYuan||100)*100)/100;
  __fsL102146.amt-=__fsL102146.pointsAmt}
__fsL102146.prepaidRaw=(Math.max(0,__fsL102146.val("co-prepaid")));__fsL102146.prepaid=(0);__fsL102146.prepaidAcctId=(($("#co-prepaid-acct")||{}).value||"");__fsL102146.prepaidError=("");
}
function __fsc102165(__fsL102146){
if(__fsL102146.prepaidRaw>0){
  if(!__fsL102146.ccfg.allowPrepaid)__fsL102146.prepaidError="预付抵扣未开启，不能抵扣";
  else{__fsL102146._ppV=(prepaidValidate(
    __fsL102146.prepaidAcctId?prepaidAcctById(__fsL102146.prepaidAcctId):null,
    __fsL102146.prepaidRaw,co.memberId||""));
   if(!__fsL102146._ppV.ok)__fsL102146.prepaidError=__fsL102146._ppV.error;
   else __fsL102146.prepaid=Math.min(__fsL102146.prepaidRaw,Math.max(0,__fsL102146.amt))}}
__fsL102146.amt-=__fsL102146.prepaid;
__fsL102146.depositUsed=(Math.min(Math.max(0,co.deposit||0),Math.max(0,__fsL102146.amt)));
__fsL102146.depositUsed=Math.round(__fsL102146.depositUsed*100)/100;
__fsL102146.depositRefund=(Math.round((Math.max(0,co.deposit||0)-__fsL102146.depositUsed)*100)/100);
__fsL102146._splitRemain=(!!(co.splitOn&&co.ctx==="table"&&(co.order||[]).some(function(i){
   return i.status!=="returned"&&(co.splitKeys||[]).indexOf(i.key)<0})));
__fsL102146.depositRemain=(__fsL102146._splitRemain?__fsL102146.depositRefund:0);
if(__fsL102146._splitRemain)__fsL102146.depositRefund=0;
__fsL102146.amt-=__fsL102146.depositUsed;
__fsL102146.balUsed=(0);__fsL102146.giftUsed=(0);
}
function __fsc102166(__fsL102146){
if(__fsL102146.m&&!__fsL102146.crossBlocked&&(!__fsL102146.m.cardStatus||__fsL102146.m.cardStatus==="正常")&&($("#co-use-balance")||{}).checked){
  __fsL102146.balUsed=Math.min(Math.max(0,__fsL102146.m.balance||0),Math.max(0,__fsL102146.amt));
  if(__fsL102146.m.firstUsePct>0&&!__fsL102146.m.balanceUsedOnce)
   __fsL102146.balUsed=Math.min(__fsL102146.balUsed,Math.round(Math.max(0,__fsL102146.amt)*__fsL102146.m.firstUsePct)/100);
  /* 记录本单余额抵扣里赠送/本金各多少，退款按原比例退回 */
  __fsL102146._principal=(Math.max(0,(__fsL102146.m.balance||0)-(__fsL102146.m.giftBalance||0)));
  __fsL102146.giftUsed=__fsL102146.m.consumeOrder==="principalFirst"
   ?Math.max(0,__fsL102146.balUsed-__fsL102146._principal)
   :Math.min(__fsL102146.m.giftBalance||0,__fsL102146.balUsed);
  __fsL102146.giftUsed=Math.round(__fsL102146.giftUsed*100)/100;
  __fsL102146.amt-=__fsL102146.balUsed;co.member=__fsL102146.m}
__fsL102146.beforeRound=(Math.max(0,__fsL102146.amt));__fsL102146.roundOff=(0);
__fsL102146.rmEl=($("#co-round-mode"));__fsL102146.rm=(__fsL102146.rmEl?__fsL102146.rmEl.value:"biz");
}
function __fsc102167(__fsL102146){
if(__fsL102146.rm==="biz")__fsL102146.rm=bizSettings().roundMode;
if(__fsL102146.rm==="floorJiao")__fsL102146.amt=Math.floor(__fsL102146.amt*10)/10;
 else if(__fsL102146.rm==="roundJiao")__fsL102146.amt=Math.round(__fsL102146.amt*10)/10;
 else if(__fsL102146.rm==="floorYuan")__fsL102146.amt=Math.floor(__fsL102146.amt);
__fsL102146.amt=Math.max(0,decRound(__fsL102146.amt,2));
__fsL102146.roundOff=decRound(__fsL102146.beforeRound-__fsL102146.amt,2);
__fsL102146.isFree=(co.method==="免单");
if(__fsL102146.isFree){__fsL102146.amt=0;__fsL102146.balUsed=0;__fsL102146.giftUsed=0;__fsL102146.pointsUsed=0;__fsL102146.pointsAmt=0;
  __fsL102146.prepaid=0;__fsL102146.prepaidAcctId="";__fsL102146.prepaidError="";__fsL102146.depositUsed=0;
  __fsL102146.depositRefund=__fsL102146._splitRemain?0:Math.max(0,co.deposit||0);
  __fsL102146.depositRemain=__fsL102146._splitRemain?Math.max(0,co.deposit||0):0;
  __fsL102146.memberCouponAmt=0;__fsL102146.memberCouponUsed=[];__fsL102146.coupon=0;__fsL102146.roomFee=0;__fsL102146.minTopup=0}
__fsL102146.aaN=(Math.max(1,parseInt(__fsL102146.val("co-aa"),10)||1));
__fsL102146._aaFen=(Math.round(__fsL102146.amt*100));__fsL102146._aaBase=(__fsL102146.aaN>1?Math.floor(__fsL102146._aaFen/__fsL102146.aaN):__fsL102146._aaFen);__fsL102146._aaRem=(__fsL102146.aaN>1?__fsL102146._aaFen-__fsL102146._aaBase*__fsL102146.aaN:0);
__fsL102146.comboOn=(!!($("#co-combo-on")||{}).checked);__fsL102146.comboPays=([]);
}
function __fsc102168(__fsL102146){
if(__fsL102146.comboOn){[1,2,3].forEach(function(n){
   var mm=document.getElementById("co-combo-m"+n),aa=__fsL102146.val("co-combo-a"+n);
   if(mm&&aa>0){var _ex=__fsL102146.comboPays.filter(function(x){return x.method===mm.value})[0];
    if(_ex)_ex.amount=Math.round((_ex.amount+aa)*100)/100;
    else __fsL102146.comboPays.push({method:mm.value,amount:Math.round(aa*100)/100})}})}
return {__r:1,v:({sub:__fsL102146.sub,items:__fsL102146.items,disc:__fsL102146.disc,discAmt:__fsL102146.discAmt,discOff:Math.round(__fsL102146.discBase*(1-__fsL102146.disc/100)*100)/100,
  coupon:__fsL102146.coupon+__fsL102146.memberCouponAmt,memberCouponAmt:__fsL102146.memberCouponAmt,memberCouponReason:__fsL102146.memberCouponReason,memberCouponUsed:__fsL102146.memberCouponUsed,
  promoOff:__fsL102146.promoOff,promoId:__fsL102146.promoCalc.id,promoList:__fsL102146.promoCalc.list,
  promoName:__fsL102146.promoCalc.name,memberSave:__fsL102146.memberSave,
  memberPromoAmt:__fsL102146.memberPromoAmt,
  memberPromoId:__fsL102146.mpOff.promo?__fsL102146.mpOff.promo.id:"",
  memberPromoName:__fsL102146.mpOff.promo?__fsL102146.mpOff.promo.name:"",
  balUsed:__fsL102146.balUsed,giftUsed:__fsL102146.giftUsed,serviceFee:__fsL102146.serviceFee,servicePct:__fsL102146.servicePct,
  taxFee:__fsL102146.taxFee,taxPct:__fsL102146.taxPct,tablewareFee:__fsL102146.tablewareFee,packFee:__fsL102146.packFee,
  deliveryFee:__fsL102146.deliveryFee,tipFee:__fsL102146.tipFee,otherFee:__fsL102146.otherFee,
  roomFee:__fsL102146.roomFee,minTopup:__fsL102146.minTopup,tableMin:__fsL102146.tableMin,tableType:__fsL102146.tableTypeName,
  pointsUsed:__fsL102146.pointsUsed,pointsAmt:__fsL102146.pointsAmt,prepaid:__fsL102146.prepaid,prepaidAcctId:__fsL102146.prepaid>0?__fsL102146.prepaidAcctId:"",prepaidError:__fsL102146.prepaidError,depositUsed:__fsL102146.depositUsed,depositRefund:__fsL102146.depositRefund,depositRemain:__fsL102146.depositRemain,
  roundOff:__fsL102146.roundOff,roundMode:__fsL102146.rm,aaN:__fsL102146.aaN,
  aaEach:__fsL102146.aaN>1?(__fsL102146._aaBase+(__fsL102146._aaRem>0?1:0))/100:__fsL102146.amt,
  aaRest:__fsL102146.aaN>1?__fsL102146._aaBase/100:__fsL102146.amt,aaRemN:__fsL102146._aaRem,
  comboOn:__fsL102146.comboOn,comboPays:__fsL102146.comboPays,
  comboSum:Math.round(__fsL102146.comboPays.reduce(function(a,x){return a+x.amount},0)*100)/100,
  pointsBase:__fsL102146.partSub("pointsable"),payable:__fsL102146.amt})};
}
function coCalc(){var __fsL102146={__this:this,__args:arguments};var __hs=[__fsc102147,__fsc102160,__fsc102161,__fsc102162,__fsc102163,__fsc102164,__fsc102165,__fsc102166,__fsc102167,__fsc102168];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102146);if(__o&&__o.__r)return __o.v}}
function memberPriceSave(order,member){var s=0;
 order.forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);if(!d||d.member==null)return;
  var mp=mpDishPrice(d,member);var unit=i.weight?(d.price-mp)*i.weight:(d.price-mp);
  if(unit>0)s+=unit*i.qty});
 return Math.round(s*100)/100}
function cardCycleKey(card,at){var d=at?new Date(at):new Date();
 if(isNaN(d.getTime()))d=new Date();
 if(card.cycle==="monthly")return d.getFullYear()+"-"+(d.getMonth()+1);
 if(card.cycle==="weekly"){
  var onejan=new Date(d.getFullYear(),0,1);
  return d.getFullYear()+"-W"+Math.ceil((((d-onejan)/86400000)
   +onejan.getDay()+1)/7)}
 return ""}
function cardCycleReset(card){
 if(!card||!card.cycle||!(card.cycleUses>0))return;
 var key=cardCycleKey(card);
 if(card.cycleKey!==key){card.cycleKey=key;card.usesLeft=card.cycleUses}}
function memCardUsable(card){cardCycleReset(card);
 return card&&card.status!=="冻结"&&card.status!=="注销"
  &&card.status!=="已退款"
  &&(card.usesLeft==null||card.usesLeft>0)
  &&(!card.expireAt||localToday()<=card.expireAt)}
function __fsp102171(__fsL102169){return (__fsL102169.card.threshold||0)}
function __fsp102172(__fsL102169){return (__fsL102169.card.channels||"")}
function __fsp102173(__fsL102169){return (__fsL102169.card.weekdays||"")}
function __fsp102174(__fsL102169){return (__fsL102169.card.timeFrom||"")}
function __fsp102175(__fsL102169){return (__fsL102169.card.timeTo||"")}
function __fsp102176(__fsL102169){return (__fsL102169.card.dishId||"")}
function __fsp102177(__fsL102169){return (__fsL102169.card.dishName||"")}
function __fsp102178(__fsL102169){return (__fsL102169.card.cat||"")}
function __fsp102179(__fsL102169){return (__fsL102169.card.amount||0)}
function __fsp102180(__fsL102169){return (__fsL102169.card.discount>0&&__fsL102169.card.discount<10?"折扣券":"满减券")}
function __fsp102181(__fsL102169){return (__fsL102169.card.discount||0)}
function __fsp102182(__fsL102169){return (__fsL102169.card.maxOff||0)}
function __fsp102183(__fsL102169){return (__fsL102169.card.expireAt||"")}
function __fsp102170(__fsL102169){return (({threshold:__fsp102171(__fsL102169),channels:__fsp102172(__fsL102169),weekdays:__fsp102173(__fsL102169),timeFrom:__fsp102174(__fsL102169),timeTo:__fsp102175(__fsL102169),dishId:__fsp102176(__fsL102169),dishName:__fsp102177(__fsL102169),cat:__fsp102178(__fsL102169),amount:__fsp102179(__fsL102169),type:__fsp102180(__fsL102169),discountRate:__fsp102181(__fsL102169),maxOff:__fsp102182(__fsL102169),expireAt:__fsp102183(__fsL102169)}))}
function __fsc102184(__fsL102169){
if(!memCardUsable(__fsL102169.card))return {__r:1,v:({ok:false,amt:0,reason:"卡不可用"})};
if(__fsL102169.card.storeScope&&__fsL102169.card.storeScope!=="全部"
  &&__fsL102169.card.storeScope!==S.currentStoreId)
  return {__r:1,v:({ok:false,amt:0,reason:"仅限指定门店使用"})};
if(__fsL102169.card.dailyLimit>0&&__fsL102169.card.dailyUsed
  &&__fsL102169.card.dailyUsed.date===localToday()
  &&__fsL102169.card.dailyUsed.n>=__fsL102169.card.dailyLimit)
  return {__r:1,v:({ok:false,amt:0,reason:"今日已达限用次数"})};
return {__r:1,v:((couponCheck)(__fsp102170(__fsL102169),(__fsL102169.items),(__fsL102169.sub),(__fsL102169.ctx),(0)))};
}
function cardCheck(card,items,sub,ctx){var __fsL102169={__this:this,__args:arguments};__fsL102169.card=card;__fsL102169.items=items;__fsL102169.sub=sub;__fsL102169.ctx=ctx;var __hs=[__fsc102184];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102169);if(__o&&__o.__r)return __o.v}}
function cardRecordUse(card){
 /* 原子核销: 次数已用完/今日限用已满时拒绝, 不再扣成负数或超限 */
 if(!card)return false;
 if(card.usesLeft!=null&&card.usesLeft<=0)return false;
 if(card.dailyLimit>0&&card.dailyUsed
    &&card.dailyUsed.date===localToday()
    &&card.dailyUsed.n>=card.dailyLimit)return false;
 if(card.usesLeft!=null)card.usesLeft=Math.max(0,card.usesLeft-1);
 if(!card.dailyUsed||card.dailyUsed.date!==localToday())
  card.dailyUsed={date:localToday(),n:0};
 card.dailyUsed.n++;card._lastUseAt=Date.now();return true}
function __fsc102186(__fsL102185){
__fsL102185.line=(0);
(__fsL102185.items||[]).forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);
   if(__fsL102185.c.dishId&&i.dishId!==__fsL102185.c.dishId)return;
   if(!__fsL102185.c.dishId&&__fsL102185.c.cat&&(!d||d.cat!==__fsL102185.c.cat))return;
   __fsL102185.line+=i.price*i.qty});
if(__fsL102185.line<=0)return {__r:1,v:({ok:false,amt:0,reason:"未点"+(__fsL102185.c.dishName||__fsL102185.c.cat||"指定菜品")})};
__fsL102185.amt=__fsL102185.c.amount>0?Math.min(__fsL102185.c.amount,__fsL102185.line):__fsL102185.line;
}
function __fsc102188(__fsL102185){
if(__fsL102185.c.type==="折扣券"&&(__fsL102185.c.discountRate>0&&__fsL102185.c.discountRate<10)){
  __fsL102185.amt=Math.round(__fsL102185.sub*(1-__fsL102185.c.discountRate/10)*100)/100;
  if(__fsL102185.c.maxOff>0)__fsL102185.amt=Math.min(__fsL102185.amt,__fsL102185.c.maxOff);
 }else __fsL102185.amt=__fsL102185.c.amount||0;
}
function __fsc102190(__fsL102185){
if(!__fsL102185.c)return {__r:1,v:({ok:false,amt:0,reason:""})};
__fsL102185._mkc=(couponMarketCheck(__fsL102185.c,__fsL102185.table===undefined?coMarketTable():__fsL102185.table));
if(!__fsL102185._mkc.ok)return {__r:1,v:({ok:false,amt:0,reason:__fsL102185._mkc.reason})};
if(!grpStoreOk(__fsL102185.c))return {__r:1,v:({ok:false,amt:0,reason:"本店不可用"})};
__fsL102185._cpLvl=(__fsL102185.c.level||(((S.coupons||[]).filter(function(x){
   return x.id===__fsL102185.c.tplId})[0]||{}).level)||"");
}
function __fsc102191(__fsL102185){
if(__fsL102185._cpLvl&&__fsL102185._cpLvl!=="全部会员"&&__fsL102185._cpLvl!=="全部"){
  __fsL102185._cpMem=((typeof co!=="undefined"&&co&&co.memberId)
   ?memberById(co.memberId):null);
  if(!__fsL102185._cpMem||__fsL102185._cpMem.level!==__fsL102185._cpLvl)
   return {__r:1,v:({ok:false,amt:0,reason:"仅限"+__fsL102185._cpLvl+"会员使用"})};}
if(__fsL102185.sub<(__fsL102185.c.threshold||0))return {__r:1,v:({ok:false,amt:0,reason:"未满"+__fsL102185.c.threshold+"元"})};
__fsL102185.chName=(__fsL102185.ctx==="fast"?"自提":__fsL102185.ctx==="delivery"?"外卖":"堂食");
if(__fsL102185.c.channels&&__fsL102185.c.channels.split(",").indexOf(__fsL102185.chName)<0)
  return {__r:1,v:({ok:false,amt:0,reason:"仅限"+__fsL102185.c.channels+"使用"})};
__fsL102185.td=(localToday());
}
function __fsc102192(__fsL102185){
if(__fsL102185.c.effectiveAt&&__fsL102185.td<__fsL102185.c.effectiveAt)return {__r:1,v:({ok:false,amt:0,reason:__fsL102185.c.effectiveAt+"起可用"})};
if(__fsL102185.c.expireAt&&__fsL102185.td>__fsL102185.c.expireAt)return {__r:1,v:({ok:false,amt:0,reason:"已过期"})};
if(__fsL102185.c.weekdays){__fsL102185.wd=(String(new Date().getDay()));
  if(__fsL102185.c.weekdays.split(",").indexOf(__fsL102185.wd)<0)return {__r:1,v:({ok:false,amt:0,reason:"今天不可用"})};}
}
function __fsc102193(__fsL102185){
if(__fsL102185.c.timeFrom||__fsL102185.c.timeTo){__fsL102185.hm=(nowT().slice(0,5));
  if(!inTimeWindow(__fsL102185.hm,__fsL102185.c.timeFrom||"",__fsL102185.c.timeTo||""))
   return {__r:1,v:({ok:false,amt:0,reason:"不在可用时段 "+(__fsL102185.c.timeFrom||"")+"-"+(__fsL102185.c.timeTo||"")})};}
if(__fsL102185.c.stackable===false&&__fsL102185.otherOff>0)
  return {__r:1,v:({ok:false,amt:0,reason:"不可与其他优惠叠加"})};
__fsL102185.amt=(0);
}
function __fsc102194(__fsL102185){
if(__fsL102185.c.type==="菜品券"||__fsL102185.c.type==="兑换券"||__fsL102185.c.dishId||__fsL102185.c.cat){var __fso102187=__fsc102186(__fsL102185);if(__fso102187&&(__fso102187.__r||__fso102187.__b||__fso102187.__c))return __fso102187;}else{var __fso102189=__fsc102188(__fsL102185);if(__fso102189&&(__fso102189.__r||__fso102189.__b||__fso102189.__c))return __fso102189;}
__fsL102185.amt=Math.round(__fsL102185.amt*100)/100;
return {__r:1,v:({ok:__fsL102185.amt>0,amt:__fsL102185.amt,reason:__fsL102185.amt>0?"":"无抵扣金额"})};
}
function couponCheck(c,items,sub,ctx,otherOff,table){var __fsL102185={__this:this,__args:arguments};__fsL102185.c=c;__fsL102185.items=items;__fsL102185.sub=sub;__fsL102185.ctx=ctx;__fsL102185.otherOff=otherOff;__fsL102185.table=table;var __hs=[__fsc102190,__fsc102191,__fsc102192,__fsc102193,__fsc102194];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102185);if(__o&&__o.__r)return __o.v}}
function billReverseLeaders(){
 var out=[],seen={};
 function add(name,phone,title){
  phone=String(phone||"").replace(/[^0-9]/g,"");
  if(phone.length<11||seen[phone])return;seen[phone]=1;
  out.push({name:name||"领导",phone:phone,title:title||""})}
 try{(cxEnsure().people||[]).forEach(function(p){
  var r=personRole(p);
  if(/店长|经理|老板|总经理|主管|领导/.test((p.title||"")+" "+(r?r.name:"")))
   add(p.name,p.phone||p.mobile||p.tel,p.title||(r?r.name:""))})}catch(e){}
 var a=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 add("老板",a&&(a.phone||a.account),"老板");
 add("门店",S.store.phone,"门店");
 return out}
function billReverseAuthPhone(sel){
 var leaders=billReverseLeaders();
 if(sel){var f=leaders.filter(function(x){return x.phone===sel})[0];
  if(f)return f.phone}
 return leaders.length?leaders[0].phone:""}
function billReverseReasonModal(b){
 var reasons=["结错桌台","金额错误","支付方式错误","优惠/折扣漏用","会员漏选","菜品错误需改单","客人要求加菜","重复结账","发票问题","误操作","其他"];
 showModal("<h2>反结账原因</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · "+esc(b.label)+" · "+money(b.paid)+"。写明原因才能反结账，原因记入操作日志。</p>"
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin:10px 0">'
  +reasons.map(function(r){return '<button class="btn" data-act="bill-reverse-reason-pick" data-r="'+esc(r)+'">'+esc(r)+"</button>"}).join("")
  +"</div>"
  +'<label class="f"><span>反结账原因（必填，可手写补充）</span><textarea id="brr-reason" rows="3" placeholder="点上面常用原因，或直接写"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="bill-reverse-reason-do" data-id="'+b.id+'">确认反结账</button></div>')}
function billReverseAuthModal(b){
 var leaders=billReverseLeaders(),phone=billReverseAuthPhone(),mgr=(S.checkoutCfg||{}).managerCode||"";
 showModal("<h2>反结账授权</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · "+esc(b.label)+" · "+money(b.paid)
  +"。店长授权码或短信验证码，任一通过才能反结账。"
  +(phone?" 选领导手机号发验证码授权":" 还没绑领导手机号（人员里填店长/经理手机号）")
  +(mgr?"":" 店长授权码还没设置（结账参数里设）")+"</p>"
  +'<label class="f"><span>店长授权码</span><input id="bra-mgr" type="password" autocomplete="off"></label>'
  +(leaders.length?'<label class="f"><span>领导手机号</span><select id="bra-phone" aria-label="领导手机号">'
   +leaders.map(function(x){return '<option value="'+x.phone+'">'+esc(x.name)
    +(x.title?"（"+esc(x.title)+"）":"")+" "+esc(maskPhone(x.phone))+"</option>"}).join("")
   +"</select></label>":"")
  +'<div class="row"><input id="bra-code" class="grow" inputmode="numeric" placeholder="短信验证码" aria-label="短信验证码">'
  +'<button class="btn" data-act="bill-reverse-code" data-id="'+b.id+'">发送验证码</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="bill-reverse-auth-do" data-id="'+b.id+'">授权并反结账</button></div>')}
