function __fsc105396(__fsL105394){
__fsL105394.rule=(__fsL105394.entry.refundRule||(__fsL105394.pend&&__fsL105394.pend.refundRule)
  ||__fsL105394.m.lastPackRefundRule||"proportional");
__fsL105394.cumR=(Math.round((__fsL105394.already+__fsL105394.R)*100)/100);
__fsL105394.giftTarget=(__fsL105394.rule==="keep"?0:__fsL105394.rule==="proportional"
  ?Math.round(__fsL105394.giftOrig*__fsL105394.cumR/__fsL105394.orig*100)/100
  :Math.min(__fsL105394.giftOrig,__fsL105394.cumR));
__fsL105394.giftClaw=(Math.max(0,Math.round(
  (__fsL105394.giftTarget-(+__fsL105394.entry.giftClawed||0))*100)/100));
__fsL105394.giftClaw=Math.min(__fsL105394.giftClaw,Math.max(0,+__fsL105394.m.giftBalance||0));
__fsL105394.balAfter=(Math.round(((+__fsL105394.m.balance||0)-__fsL105394.R-__fsL105394.giftClaw)*100)/100);
if(__fsL105394.balAfter<0)return {__r:1,v:({ok:false,error:"余额不足：退本金 "+money(__fsL105394.R)
  +" 赠送扣回 "+money(__fsL105394.giftClaw)+" 超当前余额 "+money(__fsL105394.m.balance)})};
__fsL105394.ratio=(__fsL105394.orig>0?__fsL105394.cumR/__fsL105394.orig:0);__fsL105394.grantBal=(0);__fsL105394.grantPts=(0);__fsL105394.grantPlan=([]);
}
function __fsc105397(__fsL105394){
(__fsL105394.entry.grantLedgerIds||[]).forEach(function(gid){
  var g=__fsL105394.all.filter(function(x){return x.id===gid})[0];
  if(!g||g.type==="储值"||g.type==="储值赠送")return;
  var amtTgt=(+g.amount||0)>0?Math.round(g.amount*__fsL105394.ratio*100)/100:0;
  var ptsTgt=(+g.points||0)>0?Math.floor(g.points*__fsL105394.ratio):0;
  var amtDelta=Math.max(0,Math.round((amtTgt-(+g._recoveredAmt||0))*100)/100);
  var ptsDelta=Math.max(0,ptsTgt-(+g._recoveredPts||0));
  if(amtDelta>0||ptsDelta>0)__fsL105394.grantPlan.push(
   {g:g,amt:amtDelta,pts:ptsDelta,amtTgt:amtTgt,ptsTgt:ptsTgt})});
__fsL105394.ptsOrig=(+__fsL105394.entry.points||0);
__fsL105394.ptsTarget=(Math.floor(__fsL105394.ptsOrig*__fsL105394.ratio));
__fsL105394.ptsClaw=(Math.max(0,__fsL105394.ptsTarget-(+__fsL105394.entry._ptsClawed||0)));
__fsL105394.m.balance=__fsL105394.balAfter;
}
function __fsc105398(__fsL105394){
__fsL105394.m.giftBalance=Math.max(0,Math.round(((+__fsL105394.m.giftBalance||0)-__fsL105394.giftClaw)*100)/100);
if(__fsL105394.m.giftBalance>__fsL105394.m.balance)__fsL105394.m.giftBalance=__fsL105394.m.balance;
__fsL105394.entry.refundedPrincipal=__fsL105394.cumR;
__fsL105394.entry.giftClawed=Math.round(((+__fsL105394.entry.giftClawed||0)+__fsL105394.giftClaw)*100)/100;
__fsL105394.entry._ptsClawed=(+__fsL105394.entry._ptsClawed||0)+__fsL105394.ptsClaw;
memberLedger(__fsL105394.m,"储值退款",-Math.round((__fsL105394.R+__fsL105394.giftClaw)*100)/100,0,
  (__fsL105394.note||"储值退款")+" · 原流水 "+__fsL105394.entry.id+" 原充 "+money(__fsL105394.orig)
  +" 累计已退 "+money(__fsL105394.cumR)
  +(__fsL105394.giftClaw>0?" 赠送扣回 "+money(__fsL105394.giftClaw):"")
  +" · "+money(__fsL105394.balAfter+__fsL105394.R+__fsL105394.giftClaw)+" → "+money(__fsL105394.balAfter));
if(__fsL105394.ptsClaw>0){
  __fsL105394.havePts=(+__fsL105394.m.points||0);__fsL105394.takePts=(Math.min(__fsL105394.havePts,__fsL105394.ptsClaw));
  __fsL105394.m.points=__fsL105394.havePts-__fsL105394.takePts;
  if(__fsL105394.ptsClaw>__fsL105394.takePts)__fsL105394.m.pointsDebt=(__fsL105394.m.pointsDebt||0)+(__fsL105394.ptsClaw-__fsL105394.takePts);
  __fsL105394.grantPts+=__fsL105394.ptsClaw;
  memberLedger(__fsL105394.m,"储值赠积分回收",0,-__fsL105394.ptsClaw,
   "原流水 "+__fsL105394.entry.id+" 退款回收赠送积分")}
}
function __fsc105399(__fsL105394){
__fsL105394.grantPlan.forEach(function(plan){
  var g=plan.g,gm=memberById(g.memberId)||__fsL105394.m;
  g._recoveredAmt=plan.amtTgt;g._recoveredPts=plan.ptsTgt;
  if(plan.amt>0){
   var takeBal=Math.min(Math.max(0,+gm.balance||0),plan.amt);
   gm.balance=Math.round(((+gm.balance||0)-takeBal)*100)/100;
   gm.giftBalance=Math.max(0,Math.min(gm.balance,
    Math.round(((+gm.giftBalance||0)-takeBal)*100)/100));
   __fsL105394.grantBal=Math.round((__fsL105394.grantBal+takeBal)*100)/100;
   memberLedger(gm,"活动奖励回收",-plan.amt,0,
    g.type+" · 原流水 "+__fsL105394.entry.id+" 退款回收"
    +(takeBal<plan.amt?"（余额已花掉，少回收 "
      +money(plan.amt-takeBal)+" 记账）":""))}
  if(plan.pts>0){
   var hp=+gm.points||0,tp=Math.min(hp,plan.pts);
   gm.points=hp-tp;
   if(plan.pts>tp)gm.pointsDebt=(gm.pointsDebt||0)+(plan.pts-tp);
   __fsL105394.grantPts+=plan.pts;
   memberLedger(gm,"活动奖励回收",0,-plan.pts,
    g.type+" · 原流水 "+__fsL105394.entry.id+" 退款回收积分")}});
__fsL105394.couponRecovered=(0);
}
function __fsc105400(__fsL105394){
if(__fsL105394.cumR>=__fsL105394.orig-0.001){
  (__fsL105394.entry.grantCouponIds||[]).forEach(function(cid){
   var c=(__fsL105394.m.coupons||[]).filter(function(x){return x.id===cid})[0];
   if(c&&!c.used){
    __fsL105394.m.coupons=__fsL105394.m.coupons.filter(function(x){return x.id!==cid});
    __fsL105394.couponRecovered++;
    memberLedger(__fsL105394.m,"赠券回收",0,0,c.name+" · 原流水 "+__fsL105394.entry.id+" 全额退款回收")}
   else if(c&&c.used)
    memberLedger(__fsL105394.m,"赠券已用",0,0,c.name+" · 原流水 "+__fsL105394.entry.id+" 已使用无法回收，记账")});
  if(__fsL105394.couponRecovered)
   __fsL105394.m.coupon=__fsL105394.m.coupons.filter(function(c){return !c.used})[0]||__fsL105394.m.coupons[0]||null}
flushSave();
return {__r:1,v:({ok:true,cash:__fsL105394.R,giftClaw:__fsL105394.giftClaw,grantBal:__fsL105394.grantBal,
  grantPts:__fsL105394.grantPts,couponRecovered:__fsL105394.couponRecovered,rule:__fsL105394.rule,
  balanceAfter:__fsL105394.m.balance,giftAfter:__fsL105394.m.giftBalance,
  remaining:Math.round((__fsL105394.orig-__fsL105394.cumR)*100)/100})};
}
function rechargeRefundByLedger(m,ledgerId,refundAmt,note){var __fsL105394={__this:this,__args:arguments};__fsL105394.m=m;__fsL105394.ledgerId=ledgerId;__fsL105394.refundAmt=refundAmt;__fsL105394.note=note;var __hs=[__fsc105395,__fsc105396,__fsc105397,__fsc105398,__fsc105399,__fsc105400];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105394);if(__o&&__o.__r)return __o.v}}
/* 储值退款预览(不落账): 与 rechargeRefundByLedger 同公式算赠送扣回,
   预览余额=实际退后余额, 商家确认前看得到多扣多少 */
function __fsc105402(__fsL105401){
__fsL105401.entry=(allMemberLedger().filter(function(x){return x.id===__fsL105401.ledgerId})[0]);
if(!__fsL105401.entry||__fsL105401.entry.type!=="储值"||__fsL105401.entry.memberId!==__fsL105401.m.id)return {__r:1,v:(null)};
__fsL105401.orig=(+__fsL105401.entry.amount||0);__fsL105401.already=(+__fsL105401.entry.refundedPrincipal||0);
__fsL105401.R=(Math.round((+__fsL105401.refundAmt||0)*100)/100);
if(__fsL105401.R<=0||__fsL105401.orig<=0)return {__r:1,v:(null)};
__fsL105401.pend=(__fsL105401.entry.pendingId?rechargePendingList().filter(function(x){
  return x.id===__fsL105401.entry.pendingId})[0]:null);
__fsL105401.giftOrig=(__fsL105401.entry.giftAmt!=null?+__fsL105401.entry.giftAmt:(__fsL105401.pend?+__fsL105401.pend.gift||0:0));
}
function __fsc105403(__fsL105401){
__fsL105401.rule=(__fsL105401.entry.refundRule||(__fsL105401.pend&&__fsL105401.pend.refundRule)
  ||__fsL105401.m.lastPackRefundRule||"proportional");
__fsL105401.cumR=(Math.round((__fsL105401.already+__fsL105401.R)*100)/100);
__fsL105401.giftTarget=(__fsL105401.rule==="keep"?0:__fsL105401.rule==="proportional"
  ?Math.round(__fsL105401.giftOrig*__fsL105401.cumR/__fsL105401.orig*100)/100:Math.min(__fsL105401.giftOrig,__fsL105401.cumR));
__fsL105401.giftClaw=(Math.min(Math.max(0,Math.round(
  (__fsL105401.giftTarget-(+__fsL105401.entry.giftClawed||0))*100)/100),
  Math.max(0,+__fsL105401.m.giftBalance||0)));
return {__r:1,v:({cash:__fsL105401.R,giftClaw:__fsL105401.giftClaw,rule:__fsL105401.rule,orig:__fsL105401.orig,
  balanceAfter:Math.round(((+__fsL105401.m.balance||0)-__fsL105401.R-__fsL105401.giftClaw)*100)/100,
  over:__fsL105401.already+__fsL105401.R>__fsL105401.orig+0.001})};
}
function rechargeRefundPreview(m,ledgerId,refundAmt){var __fsL105401={__this:this,__args:arguments};__fsL105401.m=m;__fsL105401.ledgerId=ledgerId;__fsL105401.refundAmt=refundAmt;var __hs=[__fsc105402,__fsc105403];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105401);if(__o&&__o.__r)return __o.v}}
function baRefundOptionsHtml(m){
 var rows=rechargeLedgerEntries(m).filter(function(x){
  return (+x.amount||0)-(+x.refundedPrincipal||0)>0.001});
 if(!rows.length)return '<option value="">暂无可退原充值流水</option>';
 return '<option value="">选原充值流水（退款必填）</option>'
  +rows.map(function(x){
   var left=Math.round(((+x.amount||0)-(+x.refundedPrincipal||0))*100)/100;
   return '<option value="'+x.id+'">'+x.time+" 充 "+money(x.amount)
    +(x.giftAmt?" 赠 "+money(x.giftAmt):"")
    +" 已退 "+money(x.refundedPrincipal||0)+" 可退 "+money(left)
    +"</option>"}).join("")}
function couponIssueHeadroom(tpl,m){
 if(!tpl||!tpl.on||!m)return 0;
 var mine=(m.coupons||[]).filter(function(c){return c.tplId===tpl.id}).length;
 var room=Math.min(tpl.stock||0,(tpl.perLimit||1)-mine);
 if(m.phone){
  var samePhone=0;
  S.members.forEach(function(x){if(x.phone===m.phone)
   samePhone+=(x.coupons||[]).filter(function(c){return c.tplId===tpl.id}).length});
  room=Math.min(room,(tpl.phoneLimit||tpl.perLimit||1)-samePhone)}
 return Math.max(0,room)}
function __fsc105405(__fsL105404){
ensureMemberCfg();
ensureMarketingCfg();
if(!__fsL105404.tpl||!__fsL105404.tpl.on)return {__r:1,v:(0)};
__fsL105404.done=(0);
}
function __fsc105406(__fsL105404){
__fsL105404.targets.forEach(function(m){
  if(__fsL105404.tpl.stock<=0)return;
  var mine=(m.coupons||[]).filter(function(c){return c.tplId===__fsL105404.tpl.id}).length;
  if(mine>=(__fsL105404.tpl.perLimit||1))return;
  if(m.phone){
   var samePhone=0;
   S.members.forEach(function(x){if(x.phone===m.phone)
    samePhone+=(x.coupons||[]).filter(function(c){return c.tplId===__fsL105404.tpl.id}).length});
   if(samePhone>=(__fsL105404.tpl.phoneLimit||__fsL105404.tpl.perLimit||1))return}
  issueCouponTo(m,__fsL105404.issueTpl||__fsL105404.tpl,__fsL105404.way);
  __fsL105404.tpl.stock--;__fsL105404.tpl.issued=(__fsL105404.tpl.issued||0)+1;__fsL105404.done++});
}
function __fsc105407(__fsL105404){
if(__fsL105404.done){
  if(!Array.isArray(S.couponLog))S.couponLog=[];
  S.couponLog.unshift({time:localToday()+" "+nowT(),name:__fsL105404.tpl.name,n:__fsL105404.done,way:__fsL105404.way})}
save();
return {__r:1,v:(__fsL105404.done)};
}
function couponIssueLimited(tpl,targets,way,issueTpl){var __fsL105404={__this:this,__args:arguments};__fsL105404.tpl=tpl;__fsL105404.targets=targets;__fsL105404.way=way;__fsL105404.issueTpl=issueTpl;var __hs=[__fsc105405,__fsc105406,__fsc105407];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105404);if(__o&&__o.__r)return __o.v}}
function couponDatePlus(n){var d=new Date();d.setDate(d.getDate()+(n||0));
 return fmtLocalDate(d)}
/* 结账赠送记录：赠券/赠积分/赠余额/集点/抽奖都记到账单 grants，
   反结/退单按累计比例回收，不让赠送白拿。 */
var _grantCtx=null;
function grantRecord(g){
 if(_grantCtx&&_grantCtx.bill){
  if(!Array.isArray(_grantCtx.bill.grants))_grantCtx.bill.grants=[];
  _grantCtx.bill.grants.push(g)}}
/* 活动统计快照记到账单，退款/反结按累计比例回滚 used/让利/营收/预算占用 */
function promoStatRecord(kind,p,off,revenue,usedN){
 if(!_grantCtx||!_grantCtx.bill||!p)return;
 if(!Array.isArray(_grantCtx.bill._promoStats))_grantCtx.bill._promoStats=[];
 _grantCtx.bill._promoStats.push({kind:kind,id:p.id,name:p.name||"",
  off:Math.round((off||0)*100)/100,
  revenue:Math.round((revenue||0)*100)/100,
  used:usedN==null?1:usedN})}
function __fsc105409(__fsL105408){
__fsL105408.stats=[];
(__fsL105408.b.promoList||[]).forEach(function(x){__fsL105408.stats.push({kind:"promo",id:x.id,
   off:x.off||0,revenue:__fsL105408.b.payable||0,used:1})});
if(!__fsL105408.stats.length&&__fsL105408.b.promoOff>0){
   __fsL105408._fp=((S.promos||[]).filter(function(p){return p.name===__fsL105408.b.promoName})[0]);
   if(__fsL105408._fp)__fsL105408.stats.push({kind:"promo",id:__fsL105408._fp.id,off:__fsL105408.b.promoOff,
    revenue:__fsL105408.b.payable||0,used:1})}
if(__fsL105408.b.memberPromoOff>0){
   __fsL105408._fm=((S.memberPromos||[]).filter(function(p){
    return __fsL105408.b.memberPromoId?p.id===__fsL105408.b.memberPromoId:p.name===__fsL105408.b.memberPromoName})[0]);
   if(__fsL105408._fm)__fsL105408.stats.push({kind:"mpromo",id:__fsL105408._fm.id,off:__fsL105408.b.memberPromoOff,
    revenue:__fsL105408.b.payable||0,used:1})}
__fsL105408.b._promoStats=__fsL105408.stats
}
function __fsc105413(__fsL105408){
__fsL105408.cum=function cum(total,key){var tgt=Math.round((total||0)*__fsL105408.__up.target*100)/100;
   var d=Math.round((tgt-(__fsL105408.st[key]||0))*100)/100;__fsL105408.st[key]=tgt;return d};
}
function __fsc105414(__fsL105408){
__fsL105408.p.used=Math.max(0,(__fsL105408.p.used||0)-__fsL105408.st.used);
if(__fsL105408.st.kind==="promo"
     &&__fsL105408.p.todayDate===String(__fsL105408.__up.b.date||"").slice(0,10)&&__fsL105408.p.todayUsed>0)
     __fsL105408.p.todayUsed=Math.max(0,__fsL105408.p.todayUsed-__fsL105408.st.used);
if(__fsL105408.__up.m&&__fsL105408.__up.m.promoCounts&&__fsL105408.__up.m.promoCounts[__fsL105408.p.id]>0)
     __fsL105408.__up.m.promoCounts[__fsL105408.p.id]=Math.max(0,__fsL105408.__up.m.promoCounts[__fsL105408.p.id]-__fsL105408.st.used);
}
function __fsc105415(__fsL105408){
if(__fsL105408.__up.m&&__fsL105408.st.kind==="mpromo"){
     __fsL105408._pd=(__fsL105408.__up.m.promoDaily&&__fsL105408.__up.m.promoDaily[__fsL105408.p.id]);
     if(__fsL105408._pd&&__fsL105408._pd.date===String(__fsL105408.__up.b.date||"").slice(0,10)&&__fsL105408._pd.n>0)
      __fsL105408._pd.n=Math.max(0,__fsL105408._pd.n-__fsL105408.st.used)}
}
function __fsc105417(__fsL105408){
__fsL105408.st._rbUsed=1;
if(__fsL105408.st.used){var __fso105416=__fsc105414(__fsL105408);if(!__fso105416)__fso105416=__fsc105415(__fsL105408);if(__fso105416&&(__fso105416.__r||__fso105416.__b||__fso105416.__c))return __fso105416;}
}
function __fsc105419(__fsL105408){
__fsL105408.p=((__fsL105408.st.kind==="mpromo"?(S.memberPromos||[]):(S.promos||[]))
   .filter(function(x){return x.id===__fsL105408.st.id})[0]);
if(!__fsL105408.p)return {__r:1,v:undefined};
__fsL105408.offD=(__fsL105408.cum(__fsL105408.st.off,"_rbOff"));__fsL105408.revD=(__fsL105408.cum(__fsL105408.st.revenue,"_rbRev"));
if(__fsL105408.st.kind==="mpromo")
   __fsL105408.p.offTotal=Math.max(0,Math.round(((__fsL105408.p.offTotal||0)-__fsL105408.offD)*100)/100);
  else __fsL105408.p.discountTotal=Math.max(0,
   Math.round(((__fsL105408.p.discountTotal||0)-__fsL105408.offD)*100)/100);
__fsL105408.p.revenue=Math.max(0,Math.round(((__fsL105408.p.revenue||0)-__fsL105408.revD)*100)/100);
}
function __fsc105420(__fsL105408){
if(__fsL105408.__up.target>=1&&!__fsL105408.st._rbUsed){var __fso105418=__fsc105417(__fsL105408);if(__fso105418&&(__fso105418.__r||__fso105418.__b||__fso105418.__c))return __fso105418;}
}
function __fsd105412(Lup,__this,__args,st){var __fsL105408={__up:Lup,__this:__this,__args:__args};__fsL105408.st=st;var __hs=[__fsc105413,__fsc105419,__fsc105420];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105408);if(__o&&__o.__r)return __o.v}}
function __fsp105411(__fsL105408){return (function (st){return __fsd105412(__fsL105408,this,arguments,st)})}
function __fsc105421(__fsL105408){
__fsL105408.stats=(__fsL105408.b._promoStats);
if(!Array.isArray(__fsL105408.stats)||!__fsL105408.stats.length){var __fso105410=__fsc105409(__fsL105408);if(__fso105410&&(__fso105410.__r||__fso105410.__b||__fso105410.__c))return __fso105410;}
void((__fsL105408.stats).forEach(__fsp105411(__fsL105408)));
}
function promoStatsRollback(b,target,m){var __fsL105408={__this:this,__args:arguments};__fsL105408.b=b;__fsL105408.target=target;__fsL105408.m=m;var __hs=[__fsc105421];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105408);if(__o&&__o.__r)return __o.v}}
function __fsp105423(__fsL105422){return (__fsL105422.tpl.id||"")}
function __fsp105424(__fsL105422){return (__fsL105422.tpl.type||"满减券")}
function __fsp105425(__fsL105422){return (__fsL105422.tpl.amount||0)}
function __fsp105426(__fsL105422){return (__fsL105422.tpl.threshold||0)}
function __fsp105427(__fsL105422){return (__fsL105422.tpl.discountRate||0)}
function __fsp105428(__fsL105422){return (__fsL105422.tpl.maxOff||0)}
function __fsp105429(__fsL105422){return (__fsL105422.tpl.dishId||"")}
function __fsp105430(__fsL105422){return (__fsL105422.tpl.dishName||"")}
function __fsp105431(__fsL105422){return (__fsL105422.tpl.cat||"")}
function __fsp105432(__fsL105422){return (__fsL105422.tpl.channels||"堂食,外卖,自提")}
function __fsp105433(__fsL105422){return (__fsL105422.tpl.timeFrom||"")}
function __fsp105434(__fsL105422){return (__fsL105422.tpl.timeTo||"")}
function __fsp105435(__fsL105422){return (__fsL105422.tpl.weekdays||"")}
function __fsp105436(__fsL105422){return (__fsL105422.tpl.perOrderLimit||1)}
function __fsp105437(__fsL105422){return (__fsL105422.tpl.desc||"")}
function __fsp105438(__fsL105422){return (__fsL105422.tpl.level||"全部会员")}
function __fsp105439(__fsL105422){return (__fsL105422.tpl.expireRemindDays||3)}
function __fsp105440(__fsL105422){return (__fsL105422.tpl.price||0)}
function __fsp105441(__fsL105422){return (__fsL105422.m.phone||"")}
function __fsp105442(__fsL105422){return (couponDatePlus(__fsL105422.tpl.delayDays||0))}
function __fsp105443(__fsL105422){return (couponDatePlus((__fsL105422.tpl.delayDays||0)+(__fsL105422.tpl.days||30)))}
function __fsp105444(__fsL105422){return (__fsL105422.source||"发券")}
function __fsc105445(__fsL105422){
ensureMemberCfg();
__fsL105422.c=(({id:(uid("mc")),tplId:__fsp105423(__fsL105422),name:(__fsL105422.tpl.name),type:__fsp105424(__fsL105422),amount:__fsp105425(__fsL105422),threshold:__fsp105426(__fsL105422),discountRate:__fsp105427(__fsL105422),maxOff:__fsp105428(__fsL105422),dishId:__fsp105429(__fsL105422),dishName:__fsp105430(__fsL105422),cat:__fsp105431(__fsL105422),channels:__fsp105432(__fsL105422),timeFrom:__fsp105433(__fsL105422),timeTo:__fsp105434(__fsL105422),weekdays:__fsp105435(__fsL105422),perOrderLimit:__fsp105436(__fsL105422),stackable:(__fsL105422.tpl.stackable!==false),desc:__fsp105437(__fsL105422),level:__fsp105438(__fsL105422),refundReturn:(__fsL105422.tpl.refundReturn!==false),expireRemindDays:__fsp105439(__fsL105422),transferable:(!!__fsL105422.tpl.transferable),price:__fsp105440(__fsL105422),storeIds:(Array.isArray(__fsL105422.tpl.storeIds)?__fsL105422.tpl.storeIds.slice()
   :(groupStoreIdsOf(S.currentStoreId).length
     ?groupStoreIdsOf(S.currentStoreId)
     :(S.currentStoreId?[S.currentStoreId]:[]))),used:(false),issuedAt:(today()),phone:__fsp105441(__fsL105422),effectiveAt:__fsp105442(__fsL105422),expireAt:__fsp105443(__fsL105422),source:__fsp105444(__fsL105422)}));
__fsL105422.m.coupons.unshift(__fsL105422.c);
__fsL105422.m.coupon=__fsL105422.c;
grantRecord({kind:"coupon",memberId:__fsL105422.m.id,couponId:__fsL105422.c.id,
  name:__fsL105422.c.name,amount:__fsL105422.c.amount||0});
memberLedger(__fsL105422.m,"发券",0,0,__fsL105422.c.name+"（满"+__fsL105422.c.threshold+"减"+__fsL105422.c.amount+"）· "+__fsL105422.c.source);
return {__r:1,v:(__fsL105422.c)};
}
function issueCouponTo(m,tpl,source){var __fsL105422={__this:this,__args:arguments};__fsL105422.m=m;__fsL105422.tpl=tpl;__fsL105422.source=source;var __hs=[__fsc105445];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105422);if(__o&&__o.__r)return __o.v}}
function __fsc105447(__fsL105446){
__fsL105446.stOf=function stOf(c){return c.used?"used":(c.expireAt&&c.expireAt<__fsL105446.todayS?"expired":"unused")};
__fsL105446.daysLeft=function daysLeft(c){if(!c.expireAt)return null;
  return Math.round((new Date(c.expireAt+"T12:00:00")-new Date(__fsL105446.todayS+"T12:00:00"))/86400000)};
__fsL105446.row=function row(c){
  var st=__fsL105446.stOf(c),dl=__fsL105446.daysLeft(c);
  var amt=c.discountRate?c.discountRate+"折":("减"+money(c.amount||0));
  return '<div class="row" style="align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)">'
   +'<div class="grow"><b>'+esc(c.name||"优惠券")+'</b> <span class="badge '
   +(st==="unused"?"b-free":st==="used"?"b-res":"b-busy")+'">'
   +(st==="unused"?"未用":st==="used"?"已用":"已过期")+'</span>'
   +'<div class="muted" style="margin-top:4px">'+esc(c.type||"满减券")+' · 满'+money(c.threshold||0)+amt
   +' · 领取 '+esc(String(c.issuedAt||"—").slice(0,10))
   +(c.used?' · 使用 '+esc(String(c.usedAt||"—").slice(0,16)):"")
   +' · 到期 '+esc(c.expireAt||"—")
   +(st==="unused"&&dl!=null?' · 还剩 '+dl+' 天':"")
   +(c.source?' · '+esc(c.source):"")+'</div></div>'
   +'<button class="btn danger" data-act="member-coupon-del" data-id="'+__fsL105446.m.id
   +'" data-v="'+c.id+'">删除</button></div>'};
__fsL105446.sec=function sec(title,st){
  var list=__fsL105446.m.coupons.filter(function(c){return __fsL105446.stOf(c)===st});
  return '<h3 style="margin:16px 0 4px">'+title+'（'+list.length+' 张）</h3>'
   +(list.length?list.map(__fsL105446.row).join(""):'<p class="muted">暂无</p>')};
__fsL105446.packOpts=function packOpts(sel){return '<option value="">无</option>'+__fsL105446.tpls.map(function(c){
  return '<option value="'+c.id+'"'+(sel===c.id?" selected":"")+'>'+esc(c.name)+"</option>"}).join("")};
}
function __fsc105448(__fsL105446){
__fsL105446.m=(memberById(__fsL105446.mid));
if(!__fsL105446.m)return {__r:1,v:undefined};
ensureMemberCfg();
ensureMarketingCfg();
if(!Array.isArray(__fsL105446.m.coupons))__fsL105446.m.coupons=[];
__fsL105446.m.coupons.forEach(function(c){if(!c.id)c.id=uid("mc")});
__fsL105446.todayS=(localToday());
__fsL105446.tpls=(S.coupons.filter(function(c){return c.on}));
__fsL105446.opts=(__fsL105446.tpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
  +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join(""));
__fsL105446.mx=(S.mktExtra||{});
__fsL105446.unused=(__fsL105446.m.coupons.filter(function(c){return __fsL105446.stOf(c)==="unused"}).length);
showModal("<h2>优惠券 · "+esc(__fsL105446.m.name)+"</h2>"
  +'<p class="muted" style="margin-top:0">卡号 '+esc(__fsL105446.m.cardNo||"—")+' · 共 '
  +__fsL105446.m.coupons.length+' 张 · 未用 '+__fsL105446.unused+' 张</p>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end">'
  +'<label class="f grow"><span>发券</span><select id="mc-tpl">'
  +(__fsL105446.opts||'<option value="">暂无已启用优惠券（先去营销活动启用）</option>')+'</select></label>'
  +'<label class="f" style="width:90px"><span>张数</span>'
  +'<input id="mc-qty" type="number" min="1" max="99" value="1"></label>'
  +'<button class="btn pri big" data-act="member-coupon-issue" data-id="'+__fsL105446.m.id+'">发券</button></div>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:10px">'
  +'<label class="f grow"><span>发券包</span><input id="mc-pack-name" value="'
  +esc(__fsL105446.mx.packName||"会员权益包")+'"></label>'
  +'<label class="f grow"><span>包内券1</span><select id="mc-pack1">'+__fsL105446.packOpts(__fsL105446.mx.packC1)+'</select></label>'
  +'<label class="f grow"><span>包内券2</span><select id="mc-pack2">'+__fsL105446.packOpts(__fsL105446.mx.packC2)+'</select></label>'
  +'<label class="f grow"><span>包内券3</span><select id="mc-pack3">'+__fsL105446.packOpts(__fsL105446.mx.packC3)+'</select></label>'
  +'<button class="btn pri big" data-act="member-coupon-pack" data-id="'+__fsL105446.m.id+'">发券包</button></div>'
  +__fsL105446.sec("未用","unused")+__fsL105446.sec("已用","used")+__fsL105446.sec("已过期","expired")
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)
}
function memberCouponsModal(mid){var __fsL105446={__this:this,__args:arguments};__fsL105446.mid=mid;var __hs=[__fsc105447,__fsc105448];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105446);if(__o&&__o.__r)return __o.v}}
function applicableMembers(levelName){ensureMemberCfg();
 if(!levelName||levelName==="全部会员")return S.members.slice();
 return S.members.filter(function(m){return m.level===levelName})}
/* 店面短信账户：余额条数 / 充值记录 / 发送记录（系统设置 → 短信充值） */
var SMS_PACKS=[[100,10],[500,45],[1000,80],[5000,350]];
function smsSeedRecharges(){return[
 {id:uid("sr"),time:new Date(Date.now()-864e5*3).toISOString().slice(0,10)+" 10:24",
  count:500,amount:45,pay:"微信",status:"充值成功",balanceAfter:886},
 {id:uid("sr"),time:new Date(Date.now()-864e5*26).toISOString().slice(0,10)+" 15:08",
  count:500,amount:45,pay:"支付宝",status:"充值成功",balanceAfter:500}]}
function ensureSmsAccount(){
 if(!Array.isArray(S.smsQueue))S.smsQueue=[];
 if(!S.smsAccount){S.smsAccount={balance:386,totalRecharged:1000,totalUsed:614};
  if(!Array.isArray(S.smsRecharges))S.smsRecharges=smsSeedRecharges()}
 if(!Array.isArray(S.smsRecharges))S.smsRecharges=[];
 ["balance","totalRecharged","totalUsed"].forEach(function(k){
  S.smsAccount[k]=Math.max(0,parseInt(S.smsAccount[k],10)||0)});
 return S.smsAccount}
function smsSegments(text){
 var len=String(text||"").length;
 return Math.max(1,Math.ceil(len/70))}
function smsEnqueue(entry){ensureSmsAccount();
 entry.id=entry.id||uid("sms");
 entry.segments=smsSegments(entry.text);
 var phoneOk=/^1[3-9]\d{9}$/.test(String(entry.phone||"").replace(/[\s-]/g,""));
 if(!phoneOk){entry.status="发送失败";entry.failReason="手机号不对";
  entry.billed=0}
 else if(S.smsAccount.balance>=entry.segments){
  entry.billed=0;
  entry.status="待发送（短信未接通）";entry.failReason="短信通道未接通"}
 else{entry.status="发送失败";entry.failReason="短信余额不足";
  entry.billed=0}
 entry.balanceAfter=S.smsAccount.balance;
 S.smsQueue.unshift(entry);S.smsQueue=S.smsQueue.slice(0,1000);return entry}
/* 短信验证码：6位，5分钟有效，60秒重发间隔，错5次作废。短信通道未接通时如实报，不假装已发送 */
var _smsCodes={};
function smsCodeSend(key,phone,label){
 phone=String(phone||"").replace(/[\s-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
 if(!/^1[3-9]\d{9}$/.test(phone))return{ok:false,msg:"手机号不对，先绑定11位手机号"};
 var cur=_smsCodes[key];
 if(cur&&Date.now()-cur.sentAt<60000)
  return{ok:false,msg:"验证码刚发过，"+Math.ceil((60000-(Date.now()-cur.sentAt))/1000)+"秒后再发"};
 var code=String(Math.floor(100000+Math.random()*900000));
 _smsCodes[key]={hash:passHash("smscode:"+key+":"+code),phone:phone,
  exp:Date.now()+5*60000,sentAt:Date.now(),tries:0};
 var entry=smsEnqueue({time:today()+" "+nowT(),phone:phone,name:"",
  text:"【"+S.store.name+"】"+(label||"验证码")+"："+code+"，5分钟内有效，请勿告诉他人。",
  kind:"短信验证码"});
 save();
 if(entry.status.indexOf("未接通")>=0)
  return{ok:false,pending:true,msg:"短信通道未接通，验证码发不出去。通道接通后可用；现在请用原密码/店长授权码"};
 if(entry.status.indexOf("失败")>=0)
  return{ok:false,msg:"验证码发送失败："+(entry.failReason||entry.status)};
 return{ok:true,msg:"验证码已发到 "+maskPhone(phone)+"，5分钟内有效"}}
function smsCodeCheck(key,code){
 var cur=_smsCodes[key];
 if(!cur)return{ok:false,msg:"先点发送验证码"};
 if(Date.now()>cur.exp){delete _smsCodes[key];return{ok:false,msg:"验证码已过期，重新发送"}}
 cur.tries++;
 if(cur.tries>5){delete _smsCodes[key];return{ok:false,msg:"验证码错太多次已作废，重新发送"}}
 if(!passVerify("smscode:"+key+":"+String(code||"").trim(),cur.hash))
  return{ok:false,msg:"验证码不对"};
 delete _smsCodes[key];return{ok:true}}
function smsTextMask(x){
 return /验证码/.test(x.kind||"")?"验证码短信（内容已隐藏）":(x.text||"")}
function smsCardHtml(){var a=ensureSmsAccount();
 var h='<div class="card" id="smsCard" style="border:1px solid var(--primary)"><h3>短信</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">剩余短信</div><div class="v">'+a.balance+' 条</div></div>'
  +'<div><div class="l">累计充值</div><div class="v">'+a.totalRecharged+' 条</div></div>'
  +'<div><div class="l">累计发送</div><div class="v">'+a.totalUsed+' 条</div></div>'
  +'<div><div class="l">发送记录</div><div class="v">'+S.smsQueue.length+' 条</div></div></div>'
  +'<label class="row" style="gap:8px;margin:10px 0"><input type="checkbox" data-act="sms-checkout-toggle" '+(S.settings.smsCheckout!==false?"checked":"")+'>结账后自动发消费短信给会员</label>'
  +(a.balance<100?'<p style="color:#c93b32;font-weight:700">剩余短信不足 100 条：真支付未接通，选套餐提交申请、线下付款后由总部开通加额度。</p>':"")
  +'<p class="muted">真支付未接通：选套餐提交申请，线下付款后由总部开通加额度，不会自动到账。</p>'
  +'<h3 style="margin-top:22px">申请开通短信套餐</h3>'
  +'<p class="muted">真支付未接通：点套餐只是提交申请，不加额度；线下付款后由总部开通加额度。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:12px">'
  +[[500,40],[1000,80],[3000,240],[10000,800]].map(function(pk){
     return '<button class="btn big" data-act="sms-open" data-v="'+pk[0]+'" data-price="'+pk[1]+'">'
      +pk[0]+' 条 · '+pk[1]+'<br><small>提交申请</small></button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:22px">短信发送记录（'+S.smsQueue.length+'）</h3>'
  +(S.smsQueue.length?S.smsQueue.slice(0,30).map(function(x){
     return '<div style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<b>'+esc(x.name||x.phone||"")+'</b> <span>'+esc(maskPhone(x.phone||""))+'</span> '
      +'<span class="badge b-res">'+esc(x.kind||"短信")+'</span>'
      +'<div class="muted">'+esc(x.time||"")+" · "+esc(x.status||"")+'</div>'
      +'<div style="margin-top:3px">'+esc(smsTextMask(x))+"</div></div>"}).join("")
    :'<p class="muted">暂无发送记录，会员短信和预订短信发送后记在这里。</p>')
  +"</div>";
 return h}
function smsRechargeModal(count,amount){var a=ensureSmsAccount();
 showModal("<h2>短信充值</h2>"
  +'<div class="info-grid">'
  +'<div><div class="l">充值条数</div><div class="v">'+count+' 条</div></div>'
  +'<div><div class="l">应付金额</div><div class="v">'+money(amount)+'</div></div>'
  +'<div><div class="l">当前剩余</div><div class="v">'+a.balance+' 条</div></div>'
  +'<div><div class="l">总部开通后剩余</div><div class="v">'+(a.balance+count)+' 条</div></div></div>'
  +'<p class="muted">真支付未接通：提交申请不加额度，线下付款后由总部开通。</p>'
   +'<label class="f"><span>线下付款方式</span><select id="sms-pay-method" aria-label="短信线下付款方式">'
  +'<option>微信</option><option>支付宝</option></select></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="sms-recharge-do" data-count="'+count
  +'" data-amount="'+amount+'">提交申请</button></div>')}
var _smsExtraPhones=[];
