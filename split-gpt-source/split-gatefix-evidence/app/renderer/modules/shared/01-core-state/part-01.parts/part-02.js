function memberOwnsLedger(m,x){
 if(!m||!x)return false;
 if(x.memberId)return x.memberId===m.id;
 if(!x.phone||x.phone!==m.phone)return false;
 var d=String(x.time||"").slice(0,10),j=String(m.joinedAt||"").slice(0,10);
 return !j||!d||d>=j}
function memberOwnsBill(m,b){
 if(!m||!b)return false;
 if(b.memberId)return b.memberId===m.id;
 if(!b.memberPhone||b.memberPhone!==m.phone)return false;
 var d=String(b.date||"").slice(0,10),j=String(m.joinedAt||"").slice(0,10);
 return !j||!d||d>=j}
/* 会员累计消费以账单为准（种子 totalSpent 与账单脱节，不再拿来显示） */
function memberSpentBills(m){
 if(!m)return 0;
 return Math.round((S.bills||[]).filter(function(b){
  return memberOwnsBill(m,b)&&!b.voided})
  .reduce(function(a,b){return a+(b.paid||0)},0)*100)/100}
function memberDeleteBlock(m){
 if(!m)return "会员不存在";
 var owed=(S.bills||[]).filter(function(b){return memberOwnsBill(m,b)&&!b.voided})
  .reduce(function(a,b){return a+(typeof creditOwedOf==="function"?creditOwedOf(b):0)},0);
 if((+m.balance||0)>0.005)return "余额 "+money(m.balance)+" 未清，先退余额再删除";
 if((+m.pointsDebt||0)>0)return "欠积分 "+m.pointsDebt+" 未清，不能删除";
 if(owed>0.005)return "挂账欠款 "+money(owed)+" 未还清，不能删除";
 return ""}
/* 储值套餐退款: 退现金本金 R, 赠送余额按套餐规则扣回。
   余额总扣减 = R + 赠送扣回, 流水记总扣减, 账实一致;
   只减 R 并把 giftBalance 清零会把赠送变成本金继续花。 */
function rechargeRefundCalc(m,refundAmt){
 var balance=+m.balance||0,gift=Math.min(balance,Math.max(0,+m.giftBalance||0));
 var principal=Math.round((balance-gift)*100)/100;
 var R=Math.max(0,Math.round((+refundAmt||0)*100)/100);
 var rule=m.lastPackRefundRule||"proportional",claw=0;
 if(rule==="deduct")claw=Math.min(gift,R);
 else if(rule==="proportional"&&principal>0)
  claw=Math.round(gift*Math.min(1,R/principal)*100)/100;
 claw=Math.min(gift,Math.round(claw*100)/100);
 return{cash:R,giftClaw:claw,principalBefore:principal,
  balanceAfter:Math.round((balance-R-claw)*100)/100,
  giftAfter:Math.round((gift-claw)*100)/100,rule:rule}}
/* 兑券前先算可发张数(库存/每人限领/同手机号限领三者最小),
   不够整单不发, 不出现发1张扣0分免费得券 */
/* 储值退款按原笔核销: 必须选原充值流水, 按原笔套餐规则扣赠送,
   累计已退本金不得超原笔本金, 活动奖励(赠余额/赠积分/赠券/返现佣金)
   按累计退款比例关联回收。多次充值不套最近套餐规则。 */
function rechargeLedgerEntries(m){
 return allMemberLedger()
  .filter(function(x){return x&&x.type==="储值"&&x.memberId===m.id
   &&(+x.amount||0)>0})}
function rechargeRefundByLedger(m,ledgerId,refundAmt,note){
 ensureMemberCfg();
 var all=allMemberLedger();
 var entry=all.filter(function(x){return x.id===ledgerId})[0];
 if(!entry||entry.type!=="储值"||entry.memberId!==m.id)
  return{ok:false,error:"先选原充值流水再退款"};
 var orig=+entry.amount||0;
 var already=+entry.refundedPrincipal||0;
 var R=Math.round((+refundAmt||0)*100)/100;
 if(R<=0)return{ok:false,error:"填退款本金"};
 if(already+R>orig+0.001)
  return{ok:false,error:"累计退款超原笔本金：原充 "+money(orig)
   +" 已退 "+money(already)+" 最多再退 "+money(Math.max(0,orig-already))};
 var pend=entry.pendingId?rechargePendingList().filter(function(p){
  return p.id===entry.pendingId})[0]:null;
 var giftOrig=entry.giftAmt!=null?+entry.giftAmt:(pend?+pend.gift||0:0);
 /* 套餐没明确选「扣回赠送额」时默认按比例扣回: 退100/原充500赠50
    只扣赠送10, 不能把剩余赠送23.86全扣(多扣13.86) */
 var rule=entry.refundRule||(pend&&pend.refundRule)
  ||m.lastPackRefundRule||"proportional";
 var cumR=Math.round((already+R)*100)/100;
 var giftTarget=rule==="keep"?0:rule==="proportional"
  ?Math.round(giftOrig*cumR/orig*100)/100
  :Math.min(giftOrig,cumR);
 var giftClaw=Math.max(0,Math.round(
  (giftTarget-(+entry.giftClawed||0))*100)/100);
 giftClaw=Math.min(giftClaw,Math.max(0,+m.giftBalance||0));
 var balAfter=Math.round(((+m.balance||0)-R-giftClaw)*100)/100;
 if(balAfter<0)return{ok:false,error:"余额不足：退本金 "+money(R)
  +" 赠送扣回 "+money(giftClaw)+" 超当前余额 "+money(m.balance)};
 /* 先算活动奖励回收(不落账), 确认余额够再执行 */
 var ratio=orig>0?cumR/orig:0,grantBal=0,grantPts=0,grantPlan=[];
 (entry.grantLedgerIds||[]).forEach(function(gid){
  var g=all.filter(function(x){return x.id===gid})[0];
  if(!g||g.type==="储值"||g.type==="储值赠送")return;
  var amtTgt=(+g.amount||0)>0?Math.round(g.amount*ratio*100)/100:0;
  var ptsTgt=(+g.points||0)>0?Math.floor(g.points*ratio):0;
  var amtDelta=Math.max(0,Math.round((amtTgt-(+g._recoveredAmt||0))*100)/100);
  var ptsDelta=Math.max(0,ptsTgt-(+g._recoveredPts||0));
  if(amtDelta>0||ptsDelta>0)grantPlan.push(
   {g:g,amt:amtDelta,pts:ptsDelta,amtTgt:amtTgt,ptsTgt:ptsTgt})});
 /* 原笔赠送积分按比例回收 */
 var ptsOrig=+entry.points||0;
 var ptsTarget=Math.floor(ptsOrig*ratio);
 var ptsClaw=Math.max(0,ptsTarget-(+entry._ptsClawed||0));
 /* 执行 */
 m.balance=balAfter;
 m.giftBalance=Math.max(0,Math.round(((+m.giftBalance||0)-giftClaw)*100)/100);
 if(m.giftBalance>m.balance)m.giftBalance=m.balance;
 entry.refundedPrincipal=cumR;
 entry.giftClawed=Math.round(((+entry.giftClawed||0)+giftClaw)*100)/100;
 entry._ptsClawed=(+entry._ptsClawed||0)+ptsClaw;
 memberLedger(m,"储值退款",-Math.round((R+giftClaw)*100)/100,0,
  (note||"储值退款")+" · 原流水 "+entry.id+" 原充 "+money(orig)
  +" 累计已退 "+money(cumR)
  +(giftClaw>0?" 赠送扣回 "+money(giftClaw):"")
  +" · "+money(balAfter+R+giftClaw)+" → "+money(balAfter));
 if(ptsClaw>0){
  var havePts=+m.points||0,takePts=Math.min(havePts,ptsClaw);
  m.points=havePts-takePts;
  if(ptsClaw>takePts)m.pointsDebt=(m.pointsDebt||0)+(ptsClaw-takePts);
  grantPts+=ptsClaw;
  memberLedger(m,"储值赠积分回收",0,-ptsClaw,
   "原流水 "+entry.id+" 退款回收赠送积分")}
 grantPlan.forEach(function(plan){
  var g=plan.g,gm=memberById(g.memberId)||m;
  g._recoveredAmt=plan.amtTgt;g._recoveredPts=plan.ptsTgt;
  if(plan.amt>0){
   var takeBal=Math.min(Math.max(0,+gm.balance||0),plan.amt);
   gm.balance=Math.round(((+gm.balance||0)-takeBal)*100)/100;
   gm.giftBalance=Math.max(0,Math.min(gm.balance,
    Math.round(((+gm.giftBalance||0)-takeBal)*100)/100));
   grantBal=Math.round((grantBal+takeBal)*100)/100;
   memberLedger(gm,"活动奖励回收",-plan.amt,0,
    g.type+" · 原流水 "+entry.id+" 退款回收"
    +(takeBal<plan.amt?"（余额已花掉，少回收 "
      +money(plan.amt-takeBal)+" 记账）":""))}
  if(plan.pts>0){
   var hp=+gm.points||0,tp=Math.min(hp,plan.pts);
   gm.points=hp-tp;
   if(plan.pts>tp)gm.pointsDebt=(gm.pointsDebt||0)+(plan.pts-tp);
   grantPts+=plan.pts;
   memberLedger(gm,"活动奖励回收",0,-plan.pts,
    g.type+" · 原流水 "+entry.id+" 退款回收积分")}});
 var couponRecovered=0;
 if(cumR>=orig-0.001){
  (entry.grantCouponIds||[]).forEach(function(cid){
   var c=(m.coupons||[]).filter(function(x){return x.id===cid})[0];
   if(c&&!c.used){
    m.coupons=m.coupons.filter(function(x){return x.id!==cid});
    couponRecovered++;
    memberLedger(m,"赠券回收",0,0,c.name+" · 原流水 "+entry.id+" 全额退款回收")}
   else if(c&&c.used)
    memberLedger(m,"赠券已用",0,0,c.name+" · 原流水 "+entry.id+" 已使用无法回收，记账")});
  if(couponRecovered)
   m.coupon=m.coupons.filter(function(c){return !c.used})[0]||m.coupons[0]||null}
 flushSave();
 return{ok:true,cash:R,giftClaw:giftClaw,grantBal:grantBal,
  grantPts:grantPts,couponRecovered:couponRecovered,rule:rule,
  balanceAfter:m.balance,giftAfter:m.giftBalance,
  remaining:Math.round((orig-cumR)*100)/100}}
/* 储值退款预览(不落账): 与 rechargeRefundByLedger 同公式算赠送扣回,
   预览余额=实际退后余额, 商家确认前看得到多扣多少 */
function rechargeRefundPreview(m,ledgerId,refundAmt){
 var entry=allMemberLedger().filter(function(x){return x.id===ledgerId})[0];
 if(!entry||entry.type!=="储值"||entry.memberId!==m.id)return null;
 var orig=+entry.amount||0,already=+entry.refundedPrincipal||0;
 var R=Math.round((+refundAmt||0)*100)/100;
 if(R<=0||orig<=0)return null;
 var pend=entry.pendingId?rechargePendingList().filter(function(x){
  return x.id===entry.pendingId})[0]:null;
 var giftOrig=entry.giftAmt!=null?+entry.giftAmt:(pend?+pend.gift||0:0);
 var rule=entry.refundRule||(pend&&pend.refundRule)
  ||m.lastPackRefundRule||"proportional";
 var cumR=Math.round((already+R)*100)/100;
 var giftTarget=rule==="keep"?0:rule==="proportional"
  ?Math.round(giftOrig*cumR/orig*100)/100:Math.min(giftOrig,cumR);
 var giftClaw=Math.min(Math.max(0,Math.round(
  (giftTarget-(+entry.giftClawed||0))*100)/100),
  Math.max(0,+m.giftBalance||0));
 return{cash:R,giftClaw:giftClaw,rule:rule,orig:orig,
  balanceAfter:Math.round(((+m.balance||0)-R-giftClaw)*100)/100,
  over:already+R>orig+0.001}}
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
function couponIssueLimited(tpl,targets,way,issueTpl){
 ensureMemberCfg();ensureMarketingCfg();
 if(!tpl||!tpl.on)return 0;
 var done=0;
 targets.forEach(function(m){
  if(tpl.stock<=0)return;
  var mine=(m.coupons||[]).filter(function(c){return c.tplId===tpl.id}).length;
  if(mine>=(tpl.perLimit||1))return;
  if(m.phone){
   var samePhone=0;
   S.members.forEach(function(x){if(x.phone===m.phone)
    samePhone+=(x.coupons||[]).filter(function(c){return c.tplId===tpl.id}).length});
   if(samePhone>=(tpl.phoneLimit||tpl.perLimit||1))return}
  issueCouponTo(m,issueTpl||tpl,way);
  tpl.stock--;tpl.issued=(tpl.issued||0)+1;done++});
 if(done){
  if(!Array.isArray(S.couponLog))S.couponLog=[];
  S.couponLog.unshift({time:localToday()+" "+nowT(),name:tpl.name,n:done,way:way})}
 save();return done}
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
function promoStatsRollback(b,target,m){
 var stats=b._promoStats;
 if(!Array.isArray(stats)||!stats.length){
  stats=[];
  (b.promoList||[]).forEach(function(x){stats.push({kind:"promo",id:x.id,
   off:x.off||0,revenue:b.payable||0,used:1})});
  if(!stats.length&&b.promoOff>0){
   var _fp=(S.promos||[]).filter(function(p){return p.name===b.promoName})[0];
   if(_fp)stats.push({kind:"promo",id:_fp.id,off:b.promoOff,
    revenue:b.payable||0,used:1})}
  if(b.memberPromoOff>0){
   var _fm=(S.memberPromos||[]).filter(function(p){
    return b.memberPromoId?p.id===b.memberPromoId:p.name===b.memberPromoName})[0];
   if(_fm)stats.push({kind:"mpromo",id:_fm.id,off:b.memberPromoOff,
    revenue:b.payable||0,used:1})}
  b._promoStats=stats}
 stats.forEach(function(st){
  var p=(st.kind==="mpromo"?(S.memberPromos||[]):(S.promos||[]))
   .filter(function(x){return x.id===st.id})[0];
  if(!p)return;
  function cum(total,key){var tgt=Math.round((total||0)*target*100)/100;
   var d=Math.round((tgt-(st[key]||0))*100)/100;st[key]=tgt;return d}
  var offD=cum(st.off,"_rbOff"),revD=cum(st.revenue,"_rbRev");
  if(st.kind==="mpromo")
   p.offTotal=Math.max(0,Math.round(((p.offTotal||0)-offD)*100)/100);
  else p.discountTotal=Math.max(0,
   Math.round(((p.discountTotal||0)-offD)*100)/100);
  p.revenue=Math.max(0,Math.round(((p.revenue||0)-revD)*100)/100);
  if(target>=1&&!st._rbUsed){st._rbUsed=1;
   if(st.used){p.used=Math.max(0,(p.used||0)-st.used);
    if(st.kind==="promo"
     &&p.todayDate===String(b.date||"").slice(0,10)&&p.todayUsed>0)
     p.todayUsed=Math.max(0,p.todayUsed-st.used);
    if(m&&m.promoCounts&&m.promoCounts[p.id]>0)
     m.promoCounts[p.id]=Math.max(0,m.promoCounts[p.id]-st.used);
    if(m&&st.kind==="mpromo"){
     var _pd=m.promoDaily&&m.promoDaily[p.id];
     if(_pd&&_pd.date===String(b.date||"").slice(0,10)&&_pd.n>0)
      _pd.n=Math.max(0,_pd.n-st.used)}}}})}
function issueCouponTo(m,tpl,source){ensureMemberCfg();
 var c={id:uid("mc"),tplId:tpl.id||"",name:tpl.name,type:tpl.type||"满减券",
  amount:tpl.amount||0,threshold:tpl.threshold||0,discountRate:tpl.discountRate||0,
  maxOff:tpl.maxOff||0,dishId:tpl.dishId||"",dishName:tpl.dishName||"",cat:tpl.cat||"",
  channels:tpl.channels||"堂食,外卖,自提",timeFrom:tpl.timeFrom||"",timeTo:tpl.timeTo||"",
  weekdays:tpl.weekdays||"",perOrderLimit:tpl.perOrderLimit||1,
    stackable:tpl.stackable!==false,desc:tpl.desc||"",level:tpl.level||"全部会员",
  refundReturn:tpl.refundReturn!==false,expireRemindDays:tpl.expireRemindDays||3,
  transferable:!!tpl.transferable,price:tpl.price||0,
  storeIds:Array.isArray(tpl.storeIds)?tpl.storeIds.slice()
   :(groupStoreIdsOf(S.currentStoreId).length
     ?groupStoreIdsOf(S.currentStoreId)
     :(S.currentStoreId?[S.currentStoreId]:[])),
  used:false,issuedAt:today(),phone:m.phone||"",
  effectiveAt:couponDatePlus(tpl.delayDays||0),
  expireAt:couponDatePlus((tpl.delayDays||0)+(tpl.days||30)),
  source:source||"发券"};
 m.coupons.unshift(c);m.coupon=c;
 grantRecord({kind:"coupon",memberId:m.id,couponId:c.id,
  name:c.name,amount:c.amount||0});
 memberLedger(m,"发券",0,0,c.name+"（满"+c.threshold+"减"+c.amount+"）· "+c.source);
 return c}
