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
function couponReturnOnRefund(bill){
 if(!bill||bill._couponReturned)return "";
 var ids=(bill.memberCouponIds&&bill.memberCouponIds.length)
  ?bill.memberCouponIds.map(function(x){return x.id||x})
  :(bill.memberCouponId?[bill.memberCouponId]:[]);
 if(!ids.length)return "";
 var m=billMemberOf(bill)
  ||(S.members||[]).filter(function(x){return x.phone===bill.memberPhone})[0];
 if(!m)return "";
 var names=[];
 ids.forEach(function(cid){
  if(String(cid).indexOf("card:")===0){
   var card=(m.cards||[]).filter(function(x){
    return x.id===String(cid).slice(5)})[0];
   if(card){
    cardCycleReset(card);
    /* 跨周期退款不返次数: 上周期用掉的次数已随周期重置补满,
       再++会超周期上限(月卡10次跨月退款变11次) */
    var billCycle=card.cycle&&bill.date
     ?cardCycleKey(card,String(bill.date).slice(0,10)+"T12:00:00"):"";
    var crossCycle=!!(card.cycle&&billCycle&&billCycle!==cardCycleKey(card));
    if(crossCycle){
     memberLedger(m,"权益卡退次数",0,0,card.name+" · "+bill.id
      +" 跨周期退款不返次数，剩 "+card.usesLeft+" 次");names.push(card.name)}
    else{
     if(card.usesLeft!=null){
      var cap=card.cycleUses>0?card.cycleUses
       :(card.totalUses>0?card.totalUses:Infinity);
      card.usesLeft=Math.min(cap,card.usesLeft+1)}
     if(card.dailyUsed&&card.dailyUsed.date===localToday()
      &&String(bill.date||"").slice(0,10)===localToday()
      &&card.dailyUsed.n>0)
      card.dailyUsed.n--;
     memberLedger(m,"权益卡退次数",0,0,card.name+" · "+bill.id
      +" 退款退回1次，剩 "+card.usesLeft+" 次");names.push(card.name)}}
   return}
  var c=(m.coupons||[]).filter(function(x){return x.id===cid})[0];
   if(c&&c.used&&c.refundReturn!==false){
    c.used=false;c.usedAt="";c.usedStoreId="";c.usedAmt=0;
    c.usedBillId="";delete c.dupUse;delete c.dupAnomaly;
   memberLedger(m,"退券",0,0,c.name+" · "+bill.id+" 退款退回");names.push(c.name)}});
 if(names.length)bill._couponReturned=true;
 return names.join("、")}
function billMemberOf(b){
 if(!b)return null;
 /* 只认 memberId/卡号: 手机号会解绑重绑给别人, 按手机号回退会把旧账单串到新绑的人 */
 if(b.memberId)return memberById(b.memberId);
 return (S.members||[]).filter(function(x){
   return b.memberCardNo&&x.cardNo===b.memberCardNo})[0]||null}
function billStockRestore(b,items,label){
 if(!b||b.stockDeducted===false)return;
 ensureStockCfg();
 (items||b.items||[]).forEach(function(it){
  if(it.status==="returned"||isGiftItem(it))return;
  var dish=dishById(it.dishId)
   ||S.dishes.filter(function(d){return d.name===it.name})[0];
  if(!dish)return;
  /* 旧账单无扣料快照: 只能按当前配方估算。配方在结账后改过(updated>账单日)
     就不能按现配方回库(料/量都可能不对), 标记待人工盘点核对。 */
  var _cardUpd=dish.costCard&&dish.costCard.updated;
  if(_cardUpd&&b.date&&String(_cardUpd)>String(b.date)){
   b.stockRestorePending=(b.stockRestorePending||"")
    +it.name+" 配方"+_cardUpd+"已改、旧单无快照未自动回库;";
   if(typeof log==="function")log("退菜回库待核",b.id+" "+it.name
    +" 配方已改旧单无快照,未按现配方回库");
   return}
  b.stockRestoreEstimated=true;
  var card=costCardOf(dish);if(!card.has)return;
  var servings=it.qty*(it.weight?it.weight:1);
  card.items.forEach(function(x){
   if(!x.bound||!x.inv)return;
   var dq=Math.round(ccEffQty(x)*servings*1000)/1000;
   if(dq<=0)return;
   if(!Array.isArray(x.inv.batches))x.inv.batches=[];
   x.inv.batches.push({qty:dq,price:x.inv.cost||0,expire:"",
    inAt:localToday(),wh:"待检仓",quarantine:true});
   invSync(x.inv);
   b.stockRestorePending=(b.stockRestorePending||"")
    +it.name+" 旧单无扣料快照估算回库进待检;";
   stockLedgerAdd("退菜回库",x.inv,dq,
    (label||"退款回库")+" "+it.name+" x"+it.qty+" · "+b.id
    +"（旧单无快照按当前配方估算，进待检待人工核对）",
    Math.round(dq*(x.inv.cost||0)*100)/100)})})}
function billMemberRollback(b,ratio,label){
 var m=billMemberOf(b);
 ratio=ratio==null?1:Math.max(0,Math.min(1,ratio));
 var _prev=Math.max(0,Math.min(1,b._rollbackRatio||0));
 var _target=ratio>=1?1:Math.min(1,_prev+ratio);
 if(_target<=_prev)return;
 b._rollbackRatio=_target;
 /* 累计目标-已回：分多次退不逐次 floor/四舍五入丢分丢钱 */
 function cumMoney(total,key){
  var tgt=Math.round((total||0)*_target*100)/100;
  var delta=Math.round((tgt-(b[key]||0))*100)/100;
  b[key]=tgt;return delta}
 function cumInt(total,key){
  var tgt=_target>=1?(total||0):Math.floor((total||0)*_target);
  var delta=tgt-(b[key]||0);b[key]=tgt;return delta}
 if(m){
  var balBack=cumMoney(b.balUsed||0,"_rbBal");
  if(balBack>0){
   var giftTgt=Math.min(Math.round((b.balUsed||0)*_target*100)/100,
    Math.round((b.giftUsed||0)*_target*100)/100);
   var giftBack=Math.round((giftTgt-(b._rbGift||0))*100)/100;
   b._rbGift=giftTgt;
   m.balance=Math.round(((m.balance||0)+balBack)*100)/100;
   m.giftBalance=Math.min(m.balance,
    Math.round(((m.giftBalance||0)+Math.max(0,giftBack))*100)/100);
   memberLedger(m,"退款退余额",balBack,0,(label||"退款")+" · "+b.id
    +(giftBack>0?"（赠送退 "+giftBack+"、本金退 "
      +Math.round((balBack-giftBack)*100)/100+"）":""))}
  var ptsUsedBack=cumInt(b.pointsUsed||0,"_rbPtsUsed");
  if(ptsUsedBack>0){m.points=(m.points||0)+ptsUsedBack;
   memberLedger(m,"退款退积分",0,ptsUsedBack,(label||"退款")+" · "+b.id)}
  var ptsEarnBack=cumInt(b.pointsEarned||0,"_rbPtsEarn");
  var spentBack=cumMoney(b.consumeAmt!=null?b.consumeAmt:(b.payable||0),"_rbSpent");
  /* 并台双会员: 积分/累计按 memberPointsAlloc 各自累计比例回滚,
     不全扣主会员(退1/3应甲90->60乙45->30, 不是甲45乙45) */
  var _alloc=(b.memberPointsAlloc||[]).filter(function(a){
   return a&&memberById(a.memberId)});
  if(_alloc.length>1){
   var _ptsDone=0,_spentDone=0;
   _alloc.forEach(function(a,ai){
    var am=memberById(a.memberId),isLast=ai===_alloc.length-1;
    var aPtsTgt=_target>=1?(a.points||0):Math.floor((a.points||0)*_target);
    var aPts=isLast?Math.max(0,ptsEarnBack-_ptsDone)
     :Math.max(0,aPtsTgt-(a._rbPts||0));
    a._rbPts=(a._rbPts||0)+aPts;_ptsDone+=aPts;
    var aSpTgt=Math.round((a.consumeAmt||0)*_target*100)/100;
    var aSp=isLast?Math.round((spentBack-_spentDone)*100)/100
     :Math.max(0,Math.round((aSpTgt-(a._rbSpent||0))*100)/100);
    a._rbSpent=Math.round(((a._rbSpent||0)+aSp)*100)/100;
    _spentDone=Math.round((_spentDone+aSp)*100)/100;
    if(aPts>0){var _hv=am.points||0,_tk=Math.min(_hv,aPts);
     am.points=_hv-_tk;
     if(aPts>_tk)am.pointsDebt=(am.pointsDebt||0)+(aPts-_tk);
     memberLedger(am,"退款扣积分",0,-aPts,(label||"退款")+" · "+b.id
      +" 并台归属回滚")}
    if(aSp>0)am.totalSpent=Math.max(0,
     Math.round(((am.totalSpent||0)-aSp)*100)/100)});
  }else{
   if(ptsEarnBack>0){
    var _have=m.points||0,_take=Math.min(_have,ptsEarnBack);
    m.points=_have-_take;
    if(ptsEarnBack>_take)m.pointsDebt=(m.pointsDebt||0)+(ptsEarnBack-_take);
    memberLedger(m,"退款扣积分",0,-ptsEarnBack,(label||"退款")+" · "+b.id
     +(ptsEarnBack>_take?"（积分已花掉，欠分 "+(ptsEarnBack-_take)+" 记账）":""))}
   if(spentBack>0)m.totalSpent=Math.max(0,
    Math.round(((m.totalSpent||0)-spentBack)*100)/100)}
  if(_target>=1&&(b.balUsed||0)>0&&m.balanceUsedOnce){
   var _other=(S.bills||[]).some(function(x){
    return x.id!==b.id&&!x.voided&&(x.balUsed||0)>0
     &&memberOwnsBill(m,x)});
   if(!_other)m.balanceUsedOnce=false}}
 /* 结账赠送回收：券整单退才收（已用记账），积分/余额/成长按累计比例 */
 (b.grants||[]).forEach(function(g){
  var gm=memberById(g.memberId)||m;if(!gm)return;
  if(g.kind==="coupon"){
   if(_target<1||g._rb)return;g._rb=1;
   var c=(gm.coupons||[]).filter(function(x){return x.id===g.couponId})[0];
   if(c&&!c.used){
    gm.coupons=gm.coupons.filter(function(x){return x.id!==g.couponId});
    if(gm.coupon&&gm.coupon.id===g.couponId)gm.coupon=gm.coupons[0]||null;
    memberLedger(gm,"赠券回收",0,0,g.name+" · "+b.id+" 退单回收未用赠券")}
   else if(c&&c.used){
    memberLedger(gm,"赠券已用",0,0,g.name+" · "+b.id+" 赠券已使用无法回收，记账")}
   return}
  var total=g.amount||0;
  var tgt=_target>=1?total:(g.kind==="points"||g.kind==="growth"
   ||g.kind==="stamps"||g.kind==="lottery"
   ?Math.floor(total*_target):Math.round(total*_target*100)/100);
  var delta=Math.round((tgt-(g._rb||0))*100)/100;
  if(delta<=0)return;g._rb=tgt;
  if(g.kind==="points"){
   var have=gm.points||0,take=Math.min(have,delta);
   gm.points=have-take;
   if(delta>take)gm.pointsDebt=(gm.pointsDebt||0)+(delta-take);
   memberLedger(gm,"赠积分回收",0,-delta,(g.name||"")+" · "+b.id)}
  else if(g.kind==="balance"){
   var btake=Math.min(gm.balance||0,delta);
   gm.balance=Math.round(((gm.balance||0)-btake)*100)/100;
   gm.giftBalance=Math.max(0,Math.min(gm.balance,
    Math.round(((gm.giftBalance||0)-btake)*100)/100));
   memberLedger(gm,"赠余额回收",-delta,0,(g.name||"")+" · "+b.id
    +(delta>btake?"（余额已花掉，少回收 "+Math.round((delta-btake)*100)/100+" 记账）":""))}
  else if(g.kind==="growth"){
   gm.growth=Math.max(0,(gm.growth||0)-delta);
   memberLedger(gm,"赠成长值回收",0,0,(g.name||"")+" -"+delta+" · "+b.id)}
  else if(g.kind==="stamps"){
   if(gm.stamps&&gm.stamps[g.promoId]>0)gm.stamps[g.promoId]--;
   memberLedger(gm,"集点回收",0,0,(g.name||"")+" · "+b.id)}
  else if(g.kind==="lottery"){
   gm.lotteryChances=Math.max(0,(gm.lotteryChances||0)-delta);
   memberLedger(gm,"抽奖机会回收",0,0,(g.name||"")+" · "+b.id)}});
 promoStatsRollback(b,_target,m);
 /* 等级按累计消费重算可降（保级期内不降） */
 if(m&&typeof memberLevelsSorted==="function"){
  var lv=memberLevelsSorted(),best=lv[0];
  lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
  var cur=levelOf(m);
  if(best&&cur&&best.threshold<cur.threshold
   &&!(m.keepLevelUntil&&localToday()<=m.keepLevelUntil)){
   m.level=best.name;m.levelSince=today();
   memberLedger(m,"等级降级",0,0,cur.name+" → "+best.name
    +"（退单后累计消费 "+money(m.totalSpent||0)+"）");
   log("会员降级",m.name+" "+cur.name+" → "+best.name+"（退单回滚）")}}}
function coMemberCoupons(){var m=memberById(co&&co.memberId);if(!m)return[];
 var _seenV={},vals=$$(".co-member-coupon-check").filter(function(x){return x.checked})
  .map(function(x){return x.value}).filter(function(v){if(_seenV[v])return false;_seenV[v]=1;return true});
 var sel=$("#co-member-coupon");
 if(!vals.length&&sel&&sel.value)vals=[sel.value];
 return vals.map(function(v){
  if(v.indexOf("card:")===0){
   var card=(m.cards||[]).filter(function(x){
    return x.id===v.slice(5)&&memCardUsable(x)})[0];
   return card?{id:v,cardId:card.id,name:card.name,card:card,
    amount:card.amount||0,discount:card.discount||0,
    threshold:card.threshold||0,isCard:true}:null}
  return (m.coupons||[]).filter(function(c){
   return c.id===v&&!c.used&&couponTplOn(c)})[0]||null}).filter(Boolean)}
function coMemberCoupon(){return coMemberCoupons()[0]||null}
function coCouponHtml(){var m=memberById(co&&co.memberId);
 if(!m)return '<span class="muted">暂无优惠券</span>';
 var _seenC={},list=(m.coupons||[]).filter(function(c){if(c.used||!couponTplOn(c))return false;
   var _k=c.id||"";if(_k&&_seenC[_k])return false;if(_k)_seenC[_k]=1;return true});
 var _seenCard={},cards=(m.cards||[]).filter(function(card){if(!memCardUsable(card))return false;
   var _k=card.id||"";if(_k&&_seenCard[_k])return false;if(_k)_seenCard[_k]=1;return true});
 if(!list.length&&!cards.length)
  return '<span class="muted">'+esc(m.name)+' 暂无可用优惠券/权益卡</span>';
 var _bestId="",_bestAmt=0;
 if(!S.mktExtra||S.mktExtra.bestCoupon!==false){
  var _bi=coItems(),_bs=orderTotal(_bi);
  list.forEach(function(c){var _ck=couponCheck(c,_bi,_bs,co.ctx,0);
   if(_ck.ok&&_ck.amt>_bestAmt){_bestAmt=_ck.amt;_bestId=c.id}})}
 return '<div class="muted" style="margin-bottom:6px">会员优惠券/权益卡（可多选，同时核销）</div>'
  +cards.map(function(card){return '<label class="row" style="padding:6px 0">'
   +'<input type="checkbox" class="co-member-coupon-check" value="card:'+card.id+'" style="width:22px;height:22px">'
   +'<span class="grow">'+esc(card.kind||"权益卡")+" · "+esc(card.name)+"（"
   +(card.discount>0&&card.discount<10?card.discount+"折"
     :"满"+(card.threshold||0)+"减"+(card.amount||0))
   +"，剩"+(card.usesLeft==null?"不限":card.usesLeft)+"次）</span></label>"}).join("")
  +list.map(function(c){var _it=coItems(),_ck=couponCheck(c,_it,orderTotal(_it),co.ctx,0);
   return '<label class="row" style="padding:6px 0">'
   +'<input type="checkbox" class="co-member-coupon-check" value="'+c.id+'"'
   +(c.id===_bestId?" checked":"")+' style="width:22px;height:22px">'
   +'<span class="grow">'+esc(c.type||"优惠券")+" · "+esc(c.name)
   +"（"+(c.type==="折扣券"&&c.discountRate?c.discountRate+"折"
     :c.threshold?"满"+c.threshold+"减"+c.amount:"减"+c.amount)
   +(c.expireAt?"，"+c.expireAt+"到期":"")
   +(_ck.ok?"":"，"+_ck.reason)+"）</span></label>"}).join("")}
function coCashDue(c){return c.comboOn?c.comboPays.filter(function(x){return x.method==="现金"})
   .reduce(function(a,x){return a+x.amount},0)
  :(co.method==="现金"?c.payable:0)}
function coReceivedExact(c){var cd=coCashDue(c);if(cd>0||c.comboOn)return cd;
 if(co.method==="免单"||isCreditMethod(co.method))return 0;return c.payable}
function coRecalc(){if(!co)return;coSyncOrderChange();coSyncSplitClaimMode();var c=coCalc();
 var p=$("#co-payable");if(p)p.textContent=money(c.payable);
 /* 实收默认=刚好(现金=现金应收/组合=现金部分/非现金=应收/挂账免单=0),不再显示0误导;
    手填后保持手填值,优惠改应收只改找零;切支付方式重置为刚好 */
 var _recEl2=$("#co-received");
 if(co._receivedMethod!==co.method){co._receivedMethod=co.method;co._receivedManual=false}
 if(_recEl2&&!co._receivedManual)_recEl2.value=coReceivedExact(c).toFixed(2);
 var rec=parseFloat((_recEl2||{}).value)||0,_cd=coCashDue(c);
 var ch=$("#co-change");if(ch)ch.textContent=money(_cd>0?Math.max(0,rec-_cd):0);
 var det=$("#co-detail");
 if(det){
  var feeRows=[],offRows=[],payRows=[];
  if(c.serviceFee)feeRows.push(["服务费 "+c.servicePct+"%",c.serviceFee]);
  if(c.taxFee)feeRows.push(["税费 "+c.taxPct+"%",c.taxFee]);
  if(c.tablewareFee)feeRows.push(["餐具费",c.tablewareFee]);
  if(c.packFee)feeRows.push(["打包费",c.packFee]);
  if(c.deliveryFee)feeRows.push(["配送费",c.deliveryFee]);
  if(c.tipFee)feeRows.push(["小费",c.tipFee]);
  if(c.otherFee)feeRows.push(["其他费用",c.otherFee]);
  if(c.roomFee)feeRows.push(["包间费",c.roomFee]);
  if(c.minTopup)feeRows.push(["低消补差（低消"+money(c.tableMin)+"）",c.minTopup]);
  if(c.memberSave)offRows.push(["会员价省",-c.memberSave]);
  if(c.disc<100&&c.discOff)offRows.push(["整单折扣 "+(c.disc/10)+"折",-c.discOff]);
  if(c.discAmt)offRows.push(["折扣金额",-c.discAmt]);
  if(c.coupon)offRows.push(["券抵扣",-c.coupon]);
  if(c.promoOff)offRows.push(["活动抵扣",-c.promoOff]);
  if(c.memberPromoAmt)offRows.push(["会员活动「"+c.memberPromoName+"」",-c.memberPromoAmt]);
  if(c.pointsAmt)offRows.push(["积分抵扣 "+c.pointsUsed+"分",-c.pointsAmt]);
  if(c.prepaid)payRows.push(["预付抵扣",-c.prepaid]);
  if(c.depositUsed)payRows.push(["押金抵扣",-c.depositUsed]);
  if(c.balUsed)payRows.push(["会员余额抵扣",-c.balUsed]);
  if(c.roundOff)payRows.push(["抹零",-c.roundOff]);
  var feeTotal=Math.round(feeRows.reduce(function(a,r){return a+r[1]},0)*100)/100;
  var offTotal=Math.round(offRows.reduce(function(a,r){return a-r[1]},0)*100)/100;
  var rows=[["菜品合计",c.sub]].concat(feeRows);
  if(feeRows.length>1)rows.push(["费用合计",feeTotal,"sub"]);
  rows=rows.concat(offRows);
  if(offRows.length)rows.push(["优惠合计",-offTotal,"sub"]);
  rows=rows.concat(payRows);
  var _sum=rows.filter(function(r){return r[2]!=="sub"}).reduce(function(a,r){return a+r[1]},0);
  if(co.method==="免单"&&_sum>0.004)rows.push(["免单",-Math.round(_sum*100)/100]);
  det.innerHTML='<div style="font-weight:800;margin-bottom:4px">账单明细</div>'
   +rows.map(function(r){
   return '<div class="row"'+(r[2]==="sub"?' style="font-weight:800"':"")+'><span>'+esc(r[0])+'</span><span class="grow"></span><span>'
    +(r[1]<0?"-":"")+money(Math.abs(r[1]))+"</span></div>"}).join("")
   +'<div class="row" style="border-top:1px solid var(--line);margin-top:6px;padding-top:8px"><b style="font-size:18px">应收</b><span class="grow"></span><b class="money" id="co-payable" style="font-size:30px">'+money(c.payable)+"</b></div>"
   +(c.depositRemain?'<div class="row muted"><span>押金留桌（分单剩余）</span><span class="grow"></span><span>'+money(c.depositRemain)+"</span></div>":"")
   +(c.depositRefund?'<div class="row muted"><span>应退押金</span><span class="grow"></span><span>'+money(c.depositRefund)+"</span></div>":"")
   +(c.prepaidError?'<div style="margin-top:8px;padding:8px 10px;border:1px solid #e5b4b0;background:#fdf0ef;color:#b42318;border-radius:8px;font-weight:700">'+esc(c.prepaidError)+"</div>":"")
   +(c.memberCouponReason?'<div id="co-stack-note" style="margin-top:8px;padding:8px 10px;border:1px solid #e5b4b0;background:#fdf0ef;color:#b42318;border-radius:8px;font-weight:700">'+esc(c.memberCouponReason)+"</div>":"")}
 var aaNote=$("#co-aa-note");
 if(aaNote)aaNote.textContent=c.aaN>1?(c.aaRemN>0
   ?("前"+c.aaRemN+"人每人 "+money(c.aaEach)+"，其余每人 "+money(c.aaRest)
     )
   :("每人 "+money(c.aaEach))):"";
 var comboNote=$("#co-combo-note");
 if(comboNote)comboNote.textContent=c.comboOn
  ?("组合合计 "+money(c.comboSum)+" / 应收 "+money(c.payable)
    +(Math.abs(c.comboSum-c.payable)<0.01?" ✓ 对上了":"，还差 "+money(c.payable-c.comboSum))):"";
 var note=$("#co-level-note"),m=memberById(co.memberId);
 if(note){if(!m)note.textContent="";
  else{var lv=levelOf(m),dbl=doublePointsPromo(m);
   var dblRate=mpPointsRate(dbl);
   var pts=Math.floor(c.payable*lv.pointsRate*dblRate)
   +(dbl&&dbl.giftPoints>0?dbl.giftPoints:0);
   note.innerHTML="<b>"+esc(m.level)+"会员</b> · 等级折扣 "+(lv.discount/10)+"折"
    +(c.memberSave?" · 会员价省 "+money(c.memberSave):"")
    +(c.memberCouponAmt?" · 优惠券抵 "+money(c.memberCouponAmt):"")
    +(c.promoOff?" · 活动「"+esc(c.promoName)+"」抵 "+money(c.promoOff):"")
    +(c.memberPromoAmt?" · 会员活动「"+esc(c.memberPromoName)+"」抵 "+money(c.memberPromoAmt):"")
    +(birthdayPromoNote(m)?" · "+esc(birthdayPromoNote(m)):"")
    +" · 积分 <b>"+pts+"</b>（"+lv.pointsRate+"倍"+(dbl?"，活动"+dblRate+"倍":"")+"）"
    +" · 余额 "+money(m.balance)+" · 积分余额 "+(m.points||0)
    +(m.cardStatus&&m.cardStatus!=="正常"?' · <span style="color:#c93b32">会员卡'+esc(m.cardStatus)+"</span>":"")}}}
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
