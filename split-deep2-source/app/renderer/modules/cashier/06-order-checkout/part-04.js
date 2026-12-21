/* split-deep2: modules/cashier/06-order-checkout.js 第1949-2548行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
function finishCheckoutNow(){
 if(!co||co._done){return}
 /* 多机同桌重复结账防重: 本机已有同 checkoutKey 未作废账单(另一台已结并同步到)直接拦 */
 if(co.checkoutKey&&!co.splitOn&&(S.bills||[]).some(function(b){
   return b&&!b.voided&&!b.split&&b.checkoutKey===co.checkoutKey})){
  co._done=true;closeModal();render();
  toast("这桌已经结过账了（另一台终端已结），不要重复结账");return}
 if(co._lockConflict&&!co.splitOn){
  toast("这桌正在另一台终端结账，已拦下防重复记账。确认对方没结再重开结账");return}
 if(co.splitOn){coSyncSplitClaimMode();var _sg=coSplitGate();
  if(_sg){toast(_sg);coClaimSplitItems();return}}
 if(co.splitOn){
  co.splitKeys=splitItemKeysOf(co.splitKeys||[]);
  var _splitDup=(S.bills||[]).filter(function(b){
   if(!b||b.voided||!b.split)return false;
   var bKeys=Array.isArray(b.splitItemKeys)&&b.splitItemKeys.length
    ?b.splitItemKeys:splitItemKeysOf(b.items||[]);
   if(!splitKeysOverlap(bKeys,co.splitKeys))return false;
   /* 同桌同开台或同菜key即同菜: key全局唯一, 重叠必是重复分单 */
   return true})[0];
  if(_splitDup){
   toast("所选菜已分单结过账（账单 "+_splitDup.id
    +"），同菜不能重复分单结账，刷新核对桌台");return}}
 if(co._memberLockConflict){var _mc0=coCalc();
  if((_mc0.balUsed||0)>0||(_mc0.pointsUsed||0)>0||(_mc0.memberCouponAmt||0)>0){
   toast("这位会员正在另一台终端结账用余额/积分/券，已拦下防重复抵扣。等对方结完再结，或取消余额抵扣改其他支付");return}}
 clockGuardCheck(); /* T749 结账前刷新单调营业日, 调表回溯在此拦下归属 */
 if(isDayLocked(today())){toast("今日已日结锁定，不能再结账，先在日结里解锁");return}
 coSyncOrderChange(); /* 全结：结账中加的菜一并结，不锁单 */
 if(co.ctx==="table"){var _bt2=coTable();
  if(!_bt2||_bt2.order!==co.order){
   toast("桌台订单已变化，关掉结账重新打开，避免串桌结账");return}}
 if(co.ctx==="fast"&&S.fastCart!==co.order){
  toast("快餐购物车已变化，关掉结账重新打开核对");return}
 if(co.ctx==="hold"&&co.holdId&&!(S.holds||[]).some(function(h){
   return h.id===co.holdId&&h.items===co.order})){
  toast("挂单已变化，关掉结账重新打开核对");return}
 if(co._payVerified){var _pc=coCalc();
  if(Math.round(_pc.payable*100)!==co._payVerified.amountFen
   ||co.method!==co._payVerified.methodName||_pc.comboOn){
   toast("真支付已收 "+money(co._payVerified.amount)+"，当前应收 "+money(_pc.payable)
    +" 不一致，已停止落账。不要改金额重复收款，先原路退款或联系服务商核对交易号 "
    +(co._payVerified.tradeNo||co._payVerified.outTradeNo));return}}
 ensureStockCfg();
 if(S.stockRules.autoDeduct&&!S.stockRules.allowNegative){
  var _short=stockShortages(coItems());
  if(_short.length){
   toast("库存不够，结账先停一下："+_short.map(function(n){
     return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit
      +"、这单要 "+n.qty+n.inv.unit}).join("；")
    +"。补入库再结，或去库存设置开「允许负库存」");
   return}}
 var _coMem=memberById(co&&co.memberId);
 if(_coMem&&_coMem.blacklist&&(S.memberRules||{}).blacklistBlock!==false){
  toast(_coMem.name+" 在黑名单里，不能结账，先在会员模块处理");return}
 if(_coMem&&_coMem.cardStatus==="注销"){
  toast(_coMem.name+" 会员卡已注销，不能用会员权益结账");return}
 if(_coMem&&(_coMem.cardStatus==="挂失"||_coMem.cardStatus==="冻结")){
  toast(_coMem.name+" 会员卡已"+_coMem.cardStatus+"，不能用会员权益结账，先解除挂失/解冻");return}
 var c=coCalc(),ccfg=ensureCheckoutCfg();
 if(c.prepaidError){toast(c.prepaidError);return}
 if(c.prepaid>0){var _ppFin=prepaidValidate(
   prepaidAcctById(c.prepaidAcctId),c.prepaid,co.memberId||"");
  if(!_ppFin.ok){toast(_ppFin.error);return}}
 if((($("#co-invoice-on")||{}).checked)){
  var _invTitle=(($("#co-invoice-title")||{}).value||"").trim()||"个人";
  var _invTax=(($("#co-invoice-tax")||{}).value||"").trim().toUpperCase();
  if(_invTitle!=="个人"&&!/^[0-9A-Z]{15,20}$/.test(_invTax)){
   toast("单位开票要填15-20位税号");return}}
 if(!c.items.filter(function(i){return i.status!=="returned"}).length){toast("订单为空，不能结账");return}
 if(co.splitOn&&!c.items.length){toast("分单结账先勾选要结的菜");return}
 if((co.method==="签单"||co.method==="挂账")&&ccfg.creditNeedName
  &&!($("#co-sign").value||"").trim()){toast(co.method+"要填签单/挂账人/单位");return}
 if((co.method==="签单"||co.method==="挂账"||c.comboPays.some(function(x){
    return x.method==="签单"||x.method==="挂账"}))&&(ccfg.creditLimit||0)>0){
  var _sign=(($("#co-sign")||{}).value||"").trim();
  creditNormalizeBills();
  var _owed=(S.bills||[]).filter(function(b){return !b.voided&&b.sign===_sign})
   .reduce(function(a,b){return a+creditOwedOf(b)},0);
  var _add=c.comboOn?c.comboPays.filter(function(x){
    return x.method==="签单"||x.method==="挂账"})
    .reduce(function(a,x){return a+x.amount},0):c.payable;
  if(_owed+_add>ccfg.creditLimit){
   toast("挂账超信用额度："+_sign+" 已欠 "+money(_owed)+"，本次 "+money(_add)
    +"，额度 "+money(ccfg.creditLimit)+"。先结清旧账再挂");return}}
 if(co.method==="免单"&&typeof permCan==="function"&&!permCan("op_freeBill")){
  toast("当前职务没有免单权限，请店长在人员角色里勾选");return}
 {var _memDisc2=(co.memberId&&memberById(co.memberId))?levelOf(memberById(co.memberId)).discount:0;
  var _manualDisc=(_memDisc2&&c.disc>=_memDisc2)?100:c.disc;
  var _hasManualDisc=_manualDisc<100||(c.discAmt||0)>0
   ||((c.coupon||0)>0&&!(c.memberCouponUsed&&c.memberCouponUsed.length));
  if(_hasManualDisc&&typeof permCan==="function"&&!permCan("op_discount")
   &&!mgrCodeOk(mgrCodeFromInputs())){
   toast("当前职务「"+currentRoleName()+"」没有整单折扣权限，请店长输授权码或在人员角色里勾选折扣");return}
  if((c.roundOff||0)>0&&typeof permCan==="function"&&!permCan("op_round")
   &&!mgrCodeOk(mgrCodeFromInputs())){
   toast("当前职务「"+currentRoleName()+"」没有抹零权限，请店长输授权码或在人员角色里勾选抹零");return}
  if(co.method==="免单"){var _fMsg=limitCheck("freeAmt",c.payable,"免单");
   if(_fMsg){toast(_fMsg+"，请店长输授权码");return}}
  var _giftTot=orderGiftTotal(c.items);
  if(_giftTot>0){var _gcMsg=limitCheck("giftAmt",_giftTot,"赠菜");
   if(_gcMsg){toast(_gcMsg+"，请店长输授权码");return}}}
 if(co.method==="免单"&&ccfg.freeNeedReason
  &&!((($("#co-free-reason")||{}).value)||"").trim()){toast("免单要填免单原因");return}
 if(ccfg.minDiscount&&c.disc<ccfg.minDiscount&&ccfg.managerCode){
  var mgr=((($("#co-manager-code")||{}).value)||"").trim();
  if(mgr!==ccfg.managerCode){toast("折扣低于最低 "+(ccfg.minDiscount/10)+"折，要店长授权码");return}}
 {var _memDisc=(co.memberId&&memberById(co.memberId))?levelOf(memberById(co.memberId)).discount:0;
  var _discTotal=Math.round((Math.max(0,c.sub-c.memberSave)*(100-c.disc)/100+(c.discAmt||0)+(c.coupon||0)+(c.prepaid||0))*100)/100;
  var _limMsg=discRoundCheck(c.disc,_discTotal,c.roundOff||0,_memDisc);
  if(_limMsg){toast(_limMsg);return}}
 if(c.comboOn&&c.comboPays.some(function(x){
   return ["免单","团购验券","抖音团购","美团团购","会员余额","储值卡","代金券"]
    .indexOf(x.method)>=0})){
  toast("组合支付不能放免单/团购验券/会员余额：免单走整单免单，团购先验券抵扣，会员余额勾余额抵扣");return}
 if(c.comboOn&&c.comboPays.some(function(x){
   return payNamesOn().indexOf(x.method)<0})){
  toast("组合支付里有已关闭的支付方式，换一种再确认");return}
 {var _manualCoupon=Math.round(((c.coupon||0)-(c.memberCouponAmt||0))*100)/100;
  if(_manualCoupon>0.001){
   var _pc2=co._pendingCoupon;
   if(!_pc2||!_pc2.code){
    toast("券/团购抵扣要先扫码或输券码验券，不能手填金额直接抵");return}
   if(_manualCoupon>(_pc2.amount||0)+0.01){
    toast("抵扣金额超过验券金额 "+money(_pc2.amount||0)+"，不能改大，重新验券");return}
   if(_pc2.memberCoupon&&(c.memberCouponUsed||[]).some(function(u){
     return u.id===_pc2.memberCoupon.id})){
    toast("这张会员券已在会员券抵扣里用了，不能再抵一次");return}}}
 if(c.comboOn&&c.comboPays.some(function(x){
   return x.method==="签单"||x.method==="挂账"})
  &&ccfg.creditNeedName&&!(($("#co-sign")||{}).value||"").trim()){
  toast("组合支付含签单/挂账，要填签单/挂账人/单位");return}
 if(c.comboOn&&Math.abs(c.comboSum-c.payable)>=0.01){
  toast("组合支付合计 "+money(c.comboSum)+" 不等于应收 "+money(c.payable)+"，改对再确认");return}
 var _recEl=$("#co-received");
 if(_recEl&&_recEl.dataset&&_recEl.dataset.numInvalid){
  toast("实收金额不对，先改对再确认");return}
 var received=parseFloat((_recEl||{}).value)||0;
 if(!isFinite(received)||received<0||received>10000000){
  toast("实收金额不对");return}
 received=Math.round(received*100)/100;
 var cashDue=coCashDue(c);
 if(_recEl&&cashDue>0&&received<cashDue){
  if(received>0){toast("现金实收不够现金应收 "+money(cashDue)+"，先收够再确认");return}
  if(ccfg.cashRequireReceived){
   toast("现金应收 "+money(cashDue)+"，实收还没填，先填实收金额再确认");return}
  received=cashDue}
 if(cashDue<=0)received=coReceivedExact(c);
 var printOn=($("#co-print-on")||{}).checked!==false;
 var printCopies=Math.min(9,Math.max(1,parseInt(($("#co-print-copies")||{}).value,10)||1));
 var drawerOn=($("#co-drawer-on")||{}).checked!==false;
 var splitRemaining=co.splitOn?co.order.filter(function(i){
  return co.splitKeys.indexOf(i.key)<0&&i.status!=="returned"}):[];
 var tbl0=coTable();
 var _openHM=/T/.test(String(co.openedAt||""))?String(co.openedAt).slice(11,16):String(co.openedAt||nowT()).slice(0,5);var mkBill=marketForTable(tbl0,_openHM||nowT());
 var bill={id:newBillId(),_u:Date.now(),ts:Date.now(),tz:clockGuardTz(),
  tzOffset:-new Date().getTimezoneOffset(),
  date:(localToday()>today()?localToday():today()),bizDate:today(),time:nowT(),label:co.label,ctx:co.ctx,
  tableId:tbl0?tbl0.id:"",tableArea:tbl0?(tbl0.area||""):"",
  checkoutKey:co.splitOn?splitCheckoutKey(
    co.checkoutKey||((co.ctx||"")+"|"+(co.tableId||co.holdId||co.label||"")
     +"|"+(co.openedAt||"")),c.items):(co.checkoutKey||""),
  splitItemKeys:co.splitOn?splitItemKeysOf(c.items):[],
  marketId:mkBill?mkBill.id:"",marketName:mkBill?mkBill.name:"其他时段",
  items:JSON.parse(JSON.stringify(c.items)),subtotal:c.sub,discount:c.disc,coupon:c.coupon,
  discAmt:c.discAmt||0,memberSave:c.memberSave||0,
  promoName:c.promoName||"",promoOff:c.promoOff||0,
  promoId:c.promoId||"",promoList:(c.promoList||[]).map(function(x){
   return{id:x.id,off:x.off}}),
  memberPromoName:c.memberPromoName||"",memberPromoOff:c.memberPromoAmt||0,
  memberPromoId:c.memberPromoId||"",
  roomFee:c.roomFee||0,minTopup:c.minTopup||0,tableMin:c.tableMin||0,
  tableType:c.tableType||"",
  deposit:co.deposit||0,depositRemain:c.depositRemain||0,
  memberOwners:tbl0?tableMemberOwners(tbl0):[],
  balUsed:c.balUsed,giftUsed:c.giftUsed||0,serviceFee:c.serviceFee||0,
  taxFee:c.taxFee||0,tablewareFee:c.tablewareFee||0,packFee:c.packFee||0,
  deliveryFee:c.deliveryFee||0,tipFee:c.tipFee||0,otherFee:c.otherFee||0,
  pointsUsed:c.pointsUsed||0,pointsAmt:c.pointsAmt||0,prepaid:c.prepaid||0,
  prepaidAcctId:c.prepaidAcctId||"",
  prepaidAcctName:c.prepaidAcctId&&prepaidAcctById(c.prepaidAcctId)
   ?prepaidAcctById(c.prepaidAcctId).name:"",
  depositMethod:(tbl0&&tbl0.depositMethod)||"现金",
  depositTradeNo:(tbl0&&tbl0.depositTradeNo)||"",
  roundOff:c.roundOff||0,payable:c.payable,payableTotal:Math.round((c.payable+(c.depositUsed||0)+(c.balUsed||0))*100)/100,
  creditAmt:Math.round((c.comboOn?c.comboPays.filter(function(x){
     return isCreditMethod(x.method)}).reduce(function(a,x){return a+(x.amount||0)},0)
    :(isCreditMethod(co.method)?c.payable:0))*100)/100,
  creditPaid:0,creditSettled:false,_depInPaid:1,_balInPaid:1,
  /* paid=实收/营业额口径: 含押金抵扣+会员余额消费(充值不计、消费计),
     不含挂账应收; 现金口径在交班 pays 里把余额部分剔出单列 */
  paid:Math.round((c.payable+(c.depositUsed||0)+(c.balUsed||0)
   -(c.comboOn?c.comboPays.filter(function(x){
     return isCreditMethod(x.method)}).reduce(function(a,x){return a+(x.amount||0)},0)
    :(isCreditMethod(co.method)?c.payable:0)))*100)/100,
  method:c.comboOn?"组合支付":((c.balUsed||0)>0&&!(c.payable>0.005)
   &&!isCreditMethod(co.method)?"会员余额":co.method),comboPays:c.comboPays||[],
  received:received,change:cashDue>0?Math.max(0,Math.round((received-cashDue)*100)/100):0,depositUsed:c.depositUsed||0,depositRefund:c.depositRefund||0,
  aaN:c.aaN||1,aaEach:c.aaEach||c.payable,aaRest:c.aaRest||c.aaEach||c.payable,aaRemN:c.aaRemN||0,split:!!co.splitOn,
  people:co.people||0,waiter:co.waiter||"",openedAt:co.openedAt||"",cashier:loginPersonName()||"",
  shift:currentShiftLabel(),shiftNo:shiftNoToday(),
  seqNo:newBillSeqNo(),
  freeReason:(($("#co-free-reason")||{}).value||"").trim(),
  note:(($("#co-note")||{}).value||"").trim(),
  invoice:{on:!!($("#co-invoice-on")||{}).checked,
   title:(($("#co-invoice-title")||{}).value||"").trim()||"个人",
   taxNo:(($("#co-invoice-tax")||{}).value||"").trim(),
   email:(($("#co-invoice-email")||{}).value||"").trim()},
  sign:($("#co-sign").value||"").trim(),
  payTradeNo:co._payVerified?co._payVerified.tradeNo:"",
  payOutTradeNo:co._payVerified?co._payVerified.outTradeNo:"",
  payChannel:co._payVerified?"真支付":"线下",
  memberCouponId:(c.memberCouponUsed&&c.memberCouponUsed[0])?c.memberCouponUsed[0].id:"",memberCouponIds:c.memberCouponUsed||[],
  memberCouponAmt:c.memberCouponAmt||0,storeId:S.currentStoreId||"",
  memberCouponUsedStoreId:c.memberCouponAmt?(S.currentStoreId||""):"",
  memberId:co.memberId||"",stockDeducted:!!(S.stockRules&&S.stockRules.autoDeduct),
  memberPhone:memberById(co.memberId)?memberById(co.memberId).phone:"",
  memberName:memberById(co.memberId)?memberById(co.memberId).name:"",
  memberCardNo:memberById(co.memberId)?(memberById(co.memberId).cardNo||""):"",
  reverseCount:(tbl0&&tbl0._reverseCount)||(co.ctx==="fast"?(S._fastReverseCount||0):0)||0,
  voided:false};
 if(tbl0)tbl0._reverseCount=0;if(co.ctx==="fast")S._fastReverseCount=0;
 co._done=true;
 S.bills.unshift(bill);
 if(bill.prepaid>0&&bill.prepaidAcctId){
  var _ppUse=prepaidAcctById(bill.prepaidAcctId);
  if(_ppUse){_ppUse.balance=Math.round(
    Math.max(0,(+_ppUse.balance||0)-bill.prepaid)*100)/100;
   prepaidLedgerAdd("预付核销",_ppUse,bill.prepaid,
    _ppUse.method||"",_ppUse.tradeNo||"","已核销",bill.id,
    "结账抵扣 "+bill.label)}}
 if(bill.depositUsed>0)
  depositLedgerAdd("押金抵扣",bill.depositUsed,bill.depositMethod,
   bill.depositTradeNo,"已抵扣",
   {billId:bill.id,tableId:bill.tableId,name:bill.memberName||"",
    table:bill.label},"结账押金抵扣");
 if(bill.depositRefund>0)
  depositLedgerAdd("退押金",bill.depositRefund,bill.depositMethod,
   bill.depositTradeNo,"已退",
   {billId:bill.id,tableId:bill.tableId,name:bill.memberName||"",
    table:bill.label},"结账退剩余押金");
 billF={from:today(),to:today(),table:"",pay:"全部",shift:"全部班次"};billLimit=50;
 if(bill.invoice&&bill.invoice.on)invoiceIssue(bill,{});
 if(co._payVerified)payRecordUpdate(co._payVerified.outTradeNo,
  {status:"已支付已记账",billId:bill.id});
 if(co._pendingCoupon){var _pc=co._pendingCoupon;co._pendingCoupon=null;
  try{couponRedeem(_pc,"checkout")}catch(e){}}log("结账",bill.id+" "+bill.label+" "+money(bill.paid)+" "+bill.method);
 var coWaiter=co.waiter||"";
 opLog(coWaiter||"收银台（老板）",coWaiter?"服务员":"老板","结账",
  co.ctx==="table"?bill.label:(co.ctx==="fast"?fastLabel():"挂单"),bill.paid,
  bill.method+"结账 · "+bill.id+(bill.discount<100?" · 折扣"+bill.discount+"%":""));
 ensureMarketingCfg();ensureStockCfg();
 bill.grants=[];_grantCtx={bill:bill};
 mktAfterCheckout(bill,c);
 if(S.stockRules.autoDeduct){var lowAfter=[];
  bill.items.forEach(function(it,itIdx){if(it.status==="returned")return;
   if(it._stkMoves&&it._stkMoves.length)return; /* 已送单扣不重扣 */
   var dish=dishById(it.dishId)
    ||S.dishes.filter(function(d){return d.name===it.name})[0];
   if(!dish)return;
   var card=costCardOf(dish);
   if(!card.has){if(isRetailMode()){var rinv=retailInvOf(dish);
     if(rinv){var rq=it.weight?it.weight*it.qty:it.qty;
      var rate=unitRate(it.weight?"斤":(dish.unit||rinv.unit),rinv.unit,rinv);
      if(rate==null)rate=1;
      var rdq=Math.round(rq*rate*1000)/1000;
      if(rdq>0){var _rAlloc=[];
       var ramt=invConsume(rinv,rdq,false,
        {excludeExpired:true,alloc:_rAlloc});
       if(!Array.isArray(bill.stockMoves))bill.stockMoves=[];
       bill.stockMoves.push({dishId:dish.id,dishName:it.name,
        invId:rinv.id,invName:rinv.name,qty:rdq,amt:Math.round(ramt*100)/100,
        gift:false,mode:"standard",itemIdx:itIdx,restored:0,
        batchAlloc:_rAlloc});
       stockLedgerAdd("售出扣减",rinv,-rdq,it.name+" x"+it.qty+" · "+bill.id,-ramt);
       if(rinv.qty<=rinv.warn)lowAfter.push(rinv.name+"剩"+rinv.qty+rinv.unit);
       if(S.stockRules.autoSoldout&&rinv.qty<=0)dish.soldout=true}}}
    return}
   var servings=it.qty*(it.weight?it.weight:1);
   card.items.forEach(function(x){
    if(!x.bound||!x.inv)return;
    var dq=Math.round(ccEffQty(x)*servings*1000)/1000;
    if(dq<=0)return;
    var _sAlloc=[];
    var amt=invConsume(x.inv,dq,false,
     {excludeExpired:true,alloc:_sAlloc});
    if(!Array.isArray(bill.stockMoves))bill.stockMoves=[];
    bill.stockMoves.push({dishId:dish.id,dishName:it.name,
     invId:x.inv.id,invName:x.inv.name,qty:dq,
     amt:Math.round(amt*100)/100,gift:isGiftItem(it),mode:"standard",
     itemIdx:itIdx,restored:0,batchAlloc:_sAlloc});
    stockLedgerAdd("售出扣减",x.inv,-dq,
     it.name+" x"+it.qty+" · "+bill.id,-amt);
    if(x.inv.qty<=x.inv.warn)
     lowAfter.push(x.inv.name+"剩"+x.inv.qty+x.inv.unit);
    if(S.stockRules.autoSoldout&&x.inv.qty<=0)dish.soldout=true})});
  if(lowAfter.length&&S.stockRules.warnVoice&&bizSettings().stockWarn)
   announce("stock","库存预警，"+lowAfter.join("、")+"，请及时补货")}
 var coMem=memberById(co.memberId);
 if(coMem){ensureMemberCfg();
  (c.memberCouponUsed||[]).forEach(function(mu){
   var mcUsed=mu.isCard?{id:mu.id,cardId:mu.cardId,name:mu.name,isCard:true}
    :(coMem.coupons||[]).filter(function(x){return x.id===mu.id})[0];
   if(!mcUsed)return;
    if(mcUsed.isCard){
     var usedCard=(coMem.cards||[]).filter(function(x){return x.id===mcUsed.cardId})[0];
     if(usedCard&&cardRecordUse(usedCard))
      memberLedger(coMem,"权益卡核销",-mu.amt,0,
       mcUsed.name+" · "+bill.id+" · 剩"+usedCard.usesLeft+"次");
     else{bill.cardOverUse=true;
      bill.couponAnomaly="权益卡次数不足仍抵扣（"+mcUsed.name+"），请核对";
      memberLedger(coMem,"权益卡核销异常",-mu.amt,0,
       mcUsed.name+" · "+bill.id+" 次数不足/已达限用，账单已标记异常")}}
    else if(mcUsed.used&&mcUsed.usedBillId&&mcUsed.usedBillId!==bill.id){
     /* 选券后另一台已核销同一张券: 本单抵扣已发生, 标记异常不覆盖首单记录 */
     bill.couponDup=true;
     bill.couponAnomaly="同一优惠券重复核销（券 "+mcUsed.id+"，首单 "+mcUsed.usedBillId+"），请核对";
     memberLedger(coMem,"用券异常",-mu.amt,0,
      mcUsed.name+" · "+bill.id+" 重复核销，首单 "+mcUsed.usedBillId)}
    else{mcUsed.used=true;mcUsed.usedAt=today();
     mcUsed.usedStoreId=S.currentStoreId||"";
     mcUsed.usedAmt=mu.amt;mcUsed.usedBillId=bill.id;
    if(!Array.isArray(S.couponUseLog))S.couponUseLog=[];
    S.couponUseLog.unshift({time:today()+" "+nowT(),name:mcUsed.name,
     type:mcUsed.type||"优惠券",member:coMem.name,phone:coMem.phone||"",
     amount:mu.amt,billId:bill.id,source:mcUsed.source||"",
     usedStoreId:S.currentStoreId||"",homeStoreId:coMem.storeId||""});
    S.couponUseLog=S.couponUseLog.slice(0,2000);
    var _tpl=S.coupons.filter(function(x){return x.id===mcUsed.tplId})[0];
    if(_tpl)_tpl.used=(_tpl.used||0)+1;
    memberLedger(coMem,"用券",-mu.amt,0,mcUsed.name+" · "+bill.id)}});
  if(c.balUsed){var principal=Math.max(0,coMem.balance-(coMem.giftBalance||0));
   if(coMem.consumeOrder==="principalFirst"){
    var fromGift=Math.max(0,c.balUsed-principal);
    coMem.giftBalance=Math.max(0,(coMem.giftBalance||0)-fromGift)}
   else coMem.giftBalance=Math.max(0,(coMem.giftBalance||0)-c.balUsed);
   coMem.balance-=c.balUsed;coMem.balanceUsedOnce=true;
   memberLedger(coMem,"储值消费",-c.balUsed,0,"结账抵扣 · "+bill.id)}
  if(c.pointsUsed){coMem.points=Math.max(0,(coMem.points||0)-c.pointsUsed);
   memberLedger(coMem,"积分抵扣",0,-c.pointsUsed,"结账抵扣 "+money(c.pointsAmt)+" · "+bill.id)}
  if(c.memberPromoAmt){
   memberLedger(coMem,"会员活动",0,0,
    "「"+c.memberPromoName+"」结账抵扣 "+money(c.memberPromoAmt)+" · "+bill.id);
   var usedMp=S.memberPromos.filter(function(p){return p.id===c.memberPromoId})[0];
   if(usedMp){mpRecordUse(usedMp,coMem,c.memberPromoAmt,c.payable);
    if(usedMp.giftPoints>0){coMem.points=(coMem.points||0)+usedMp.giftPoints;
     grantRecord({kind:"points",memberId:coMem.id,
      amount:usedMp.giftPoints,name:usedMp.name});
     memberLedger(coMem,"活动赠积分",0,usedMp.giftPoints,
      "「"+usedMp.name+"」· "+bill.id)}
    if(usedMp.type==="拉新有礼"&&usedMp.inviterGift>0&&coMem.invitedByPhone){
     var inviter=S.members.filter(function(x){
       return x.phone===coMem.invitedByPhone&&x.id!==coMem.id})[0];
     if(inviter){issueCouponTo(inviter,{name:usedMp.name+"邀请奖励",
       amount:usedMp.inviterGift,threshold:0},"拉新有礼");
      log("拉新有礼","邀请人 "+inviter.name+" 得 "+usedMp.inviterGift+" 券")}}}
   log("会员活动",coMem.name+" 「"+c.memberPromoName+"」抵 "+money(c.memberPromoAmt)+" · "+bill.id)}
  var bNote=birthdayPromoNote(coMem);
  if(bNote&&!c.memberPromoAmt)
   memberLedger(coMem,"生日礼",0,0,bNote+" · "+bill.id);
  var lv=levelOf(coMem),dbl=doublePointsPromo(coMem);
  var dblRate=mpPointsRate(dbl);
  var _consumeAmt=Math.round((c.payable+(c.balUsed||0)+(c.pointsAmt||0))*100)/100;
  bill.consumeAmt=_consumeAmt;
  var pts=Math.floor(_consumeAmt*lv.pointsRate*dblRate);
  bill.pointsEarned=pts;
  /* 并台多会员: 积分/累计消费按各桌归属金额比例分配, 主会员拿余数对齐总额 */
  var _owners=(bill.memberOwners||[]).filter(function(o){
    return memberById(o.memberId)});
  var _ptsPrimary=pts,_consumePrimary=_consumeAmt;
  if(_owners.length>1&&_owners.some(function(o){return o.memberId===coMem.id})){
   var _ownTotal=_owners.reduce(function(a,o){return a+(+o.amt||0)},0);
   bill.memberPointsAlloc=[];
   _owners.forEach(function(o){
    if(o.memberId===coMem.id)return;
    var _share=_ownTotal>0?(+o.amt||0)/_ownTotal:1/_owners.length;
    var _amtShare=Math.round(_consumeAmt*_share*100)/100;
    var _ptsShare=Math.floor(pts*_share);
    _amtShare=Math.min(_amtShare,Math.max(0,_consumePrimary));
    _ptsShare=Math.min(_ptsShare,Math.max(0,_ptsPrimary));
    _consumePrimary=Math.round((_consumePrimary-_amtShare)*100)/100;
    _ptsPrimary-=_ptsShare;
    var _om=memberById(o.memberId);
    _om.points=(_om.points||0)+_ptsShare;
    _om.totalSpent=Math.round(((_om.totalSpent||0)+_amtShare)*100)/100;
    _om.lastVisit=today();
    memberLedger(_om,"并台消费积分",0,_ptsShare,
     bill.id+" 并台归属 "+(o.tableName||"")+" 累计消费+"+money(_amtShare));
    var _upO=applyAutoLevel(_om);
    if(_upO)memberLedger(_om,"升级",0,0,"升级为"+_upO);
    bill.memberPointsAlloc.push({memberId:o.memberId,tableName:o.tableName||"",
     consumeAmt:_amtShare,points:_ptsShare})});
   bill.memberPointsAlloc.unshift({memberId:coMem.id,tableName:"",
    consumeAmt:_consumePrimary,points:_ptsPrimary})}
  coMem.points+=_ptsPrimary;bill.memberBalance=coMem.balance;bill.memberPoints=coMem.points;
  coMem.totalSpent=Math.round(((coMem.totalSpent||0)+_consumePrimary)*100)/100;
  coMem.lastVisit=today();
  memberLedger(coMem,"消费积分",0,_ptsPrimary,
   bill.id+" "+coMem.level+" "+lv.pointsRate+"倍"+(dbl?" 活动"+dblRate+"倍":"")
   +(c.memberSave?" 会员价省"+money(c.memberSave):""));
  var upTo=applyAutoLevel(coMem);
  if(upTo)memberLedger(coMem,"升级",0,0,"升级为"+upTo);
  mpCheckoutGrants(coMem,c.sub,c.payable,co.ctx);
  _grantCtx=null;
  log("会员消费",coMem.name+" "+coMem.phone+" 积分+"+_ptsPrimary+(upTo?" 升级"+upTo:""))}
 _grantCtx=null;
 var checkoutArea="";
 if(co.ctx==="table"){var t=coTable();
  if(t){checkoutArea=co.area||t.area||"";
   if(splitRemaining.length){
    var _paidKeys={};c.items.forEach(function(i){_paidKeys[i.key]=1});
    t.order=t.order.filter(function(i){return !_paidKeys[i.key]});
    /* 只扣本次实际抵扣的押金, 剩余留桌供后续结账抵扣 */
    t.deposit=Math.round(Math.max(0,(+t.deposit||co.deposit||0)-(c.depositUsed||0))*100)/100;
    t.prebillAt="";t.prebillSig="";
    curTable=t.id;view="biz";
    toast("分单结账成功，还剩 "+splitRemaining.length+" 道菜留在 "+t.name
     +(t.deposit?"，押金抵扣 "+money(c.depositUsed||0)+"，剩余押金 "+money(t.deposit)+" 留桌":""))}
   else{
    resCompleteForTable(t,bill.paid);
    [t].concat(linkMembers(t)).forEach(function(x){x.paidAt=nowT();x.prebillAt="";x.prebillSig=""});
    releaseLinks(t);
    if(bizSettings().autoClearTable&&!(+bizSettings().autoClearDelayMin>0)){t.status="free";t.order=[];t.people=0;t.deposit=0;t.openedAt="";t.openedAtISO="";t.memberId="";t.memberOwners=[];t.autoClearAt=0}
    else{t.status="paid";t.autoClearAt=(bizSettings().autoClearTable&&+bizSettings().autoClearDelayMin>0)?Date.now()+bizSettings().autoClearDelayMin*60000:0}
    curTable=null;view="biz"}}}
  else if(co.ctx==="fast"){S.fastCart=splitRemaining;
   var qn=S.seq.queue++;
   S.queue.push({num:qn,label:fastLabel()+(isRetailMode()?"取货":bizModeName()==="奶茶"?"取茶":bizModeName()==="咖啡"?"取咖":"取餐"),
    time:nowT(),status:"waiting",billId:bill.id,
    name:bill.memberName||"",phone:bill.memberPhone||"",
    items:bill.items.filter(function(i){return i.status!=="returned"})
     .map(function(i){return i.name+" x"+i.qty}).join("、")});
  bill.queueNum=qn;view="fast"}
 else if(co.ctx==="hold"){if(co.holdId)S.holds=S.holds.filter(function(h){return h.id!==co.holdId});view="holds"}
 coReleaseCheckoutClaims();
 closeModal();render();flushSave();
 playClickSound("pay");clickVibrate("pay");
 if(bill.creditAmt>0&&bill.paid<=0)
  announce("pay","挂账成功，应收 "+bill.creditAmt.toFixed(2)+" 元");
 else announce("pay","收款到账 "+bill.paid.toFixed(2)+" 元，"+bill.method+"支付");
 /* 结账确认后直接自动打印结账单到前台打印机（按桌台区域绑定），不再弹小票预览让收银员选打印/关闭 */
 var pj=(bizSettings().autoPrintBill&&printOn)
  ?enqueuePrint("结账单 "+bill.id,receiptText(bill),"前台",checkoutArea,
    {auto:true,copies:printCopies,drawer:drawerOn}):null;
 if(co.ctx==="fast"&&voiceCallCfg().printQr){
  var mkInfo={num:bill.queueNum,billId:bill.id,name:bill.memberName||"",
   phone:bill.memberPhone||"",
   items:bill.items.filter(function(i){return i.status!=="returned"})
    .map(function(i){return i.name+" x"+i.qty+(i.note?"（"+i.note+"）":"")}).join("\n")};
  enqueuePrint("制作单 "+bill.queueNum+"号",
   "制作单\n取餐号："+bill.queueNum+" 号\n"+nowT()
   +(mkInfo.name?"\n客户："+mkInfo.name+(mkInfo.phone?" "+mkInfo.phone:""):"")
   +"\n------------------------------\n"+mkInfo.items
   +"\n------------------------------\n"+callQrPayload(mkInfo)
   +"\n扫二维码自动叫号","厨房","")}
 var _smsEntry=checkoutSms(bill);
  var doneMsg=co.ctx==="fast"?("收款成功，取餐号 "+bill.queueNum+" 号")
  :(bill.creditAmt>0?("结账成功，实收 "+money(bill.paid)+"，挂账应收 "
    +money(bill.creditAmt)+"（"+(bill.sign||bill.method)+"）")
   :("结账成功 "+money(bill.paid)+"（"+bill.method+"）"));
 if(splitRemaining.length&&co.ctx==="table")doneMsg="分单结账成功 "+money(bill.paid);
 if(bill.depositRefund>0)doneMsg+="，应退押金 "+money(bill.depositRefund);
 if(bill.change>0)doneMsg+="，找零 "+money(bill.change);
 if(_smsEntry)doneMsg+=_smsEntry.status==="发送成功"?"，消费短信已发送":"，消费短信"+_smsEntry.status;
  toast(!pj?doneMsg+"，结账单未打印（打印开关已关）"
  :pj.skipped?doneMsg+"，结账单未打印（单据设置已关自动打印）"
  :doneMsg+"，结账单已送打印机（"+pj.printerName+"），打印结果看提示");
}
function memberJoinUrl(){
 var link=((S.store.orderLink||"").trim()||(S.store.memberLink||"").trim());
 if(link)return link.split("#")[0]+"#join";
 var acc=(S.storeAccounts||[]).filter(function(x){return x.id===S.currentStoreId})[0];
 return "JOIN:"+(acc&&acc.merchantId?acc.merchantId:S.store.name)}
/* 扫码抽奖营销：商家设置奖品文案视频定位并发布云端，不单独生成桌贴码；
   客人扫已有桌码进点餐页，页内抽奖入口领文案自愿发布，确认后抽奖领券码，记录同步回本机，
   手机号是会员的自动发券进卡包，非会员凭券码结账核销。 */
function lotteryCfg(){if(!S.store.lottery)S.store.lottery={enabled:true,title:"扫码抽奖",
 copies:"这家店太好吃了，推荐大家来尝尝！\n打卡这家宝藏小店，味道绝了！",
 video_url:"",location:"",douyin_account:"",
 prizes:[{name:"满100减15券",threshold:100,amount:15,weight:60,stock:200,days:30},
 {name:"满200减40券",threshold:200,amount:40,weight:30,stock:50,days:30},
 {name:"免单券",threshold:0,amount:100,weight:2,stock:3,days:15},
 {name:"满50减5券",threshold:50,amount:5,weight:100,stock:500,days:30}]};
 return S.store.lottery}
function lotteryHtml(){var L=lotteryCfg(),recs=S.lotteryRecords||[];
 var h='<div class="card" id="mktLottery" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
 +'<div class="row"><h3 style="margin:0;font-size:19px">扫码抽奖 · 领券</h3>'
 +'<label class="row" style="gap:6px"><input type="checkbox" id="lot-on" '+(L.enabled?"checked":"")+'>开启</label>'
 +'<span class="grow"></span><span class="muted">已抽 '+recs.length+' 人</span></div>'
 +'<div class="grid2" style="margin-top:12px">'
 +'<label class="f"><span>活动标题</span><input id="lot-title" value="'+esc(L.title)+'"></label>'
 +'<label class="f"><span>宣传账号</span><input id="lot-dy" value="'+esc(L.douyin_account||"")+'" placeholder="@店名"></label>'
 +'<label class="f"><span>门店定位</span><input id="lot-loc" value="'+esc(L.location||"")+'" placeholder="店名 + 地址"></label>'
 +'<label class="f"><span>视频素材链接</span><input id="lot-video" value="'+esc(L.video_url||"")+'" placeholder="mp4 直链或视频页链接"></label></div>'
 +'<label class="f"><span>宣传文案（一行一条，客人随机领一条）</span><textarea id="lot-copies" rows="3">'+esc(L.copies||"")+'</textarea></label>'
 +'<h4 style="margin:14px 0 8px">奖品</h4>'
 +(L.prizes||[]).map(function(p,i){
   return '<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">'
   +'<input id="lot-pn-'+i+'" value="'+esc(p.name)+'" style="flex:2;min-width:140px" aria-label="奖品名">'
   +'<label>满<input id="lot-pt-'+i+'" type="number" value="'+(p.threshold||0)+'" style="width:76px"></label>'
   +'<label>减<input id="lot-pa-'+i+'" type="number" value="'+(p.amount||0)+'" style="width:76px"></label>'
   +'<label>权重<input id="lot-pw-'+i+'" type="number" value="'+(p.weight||1)+'" style="width:70px"></label>'
   +'<label>库存<input id="lot-ps-'+i+'" type="number" value="'+(p.stock==null?"":p.stock)+'" placeholder="不限" style="width:80px"></label>'
   +'<label>有效天<input id="lot-pd-'+i+'" type="number" value="'+(p.days||30)+'" style="width:70px"></label></div>'}).join("")
 +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
 +'<button class="btn pri big" data-lottery-act="publish">保存并发布</button>'
 +'<button class="btn big" data-lottery-act="sync">同步抽奖记录</button>'
 +'</div>'
 +'<p class="muted">扫点餐码进抽奖</p>'
 +'<div class="row" style="margin-top:14px"><input id="lot-redeem" placeholder="券码核销" style="max-width:220px">'
 +'<button class="btn" data-lottery-act="redeem">核销</button></div>'
 +(recs.length?'<table class="tbl" style="margin-top:12px"><thead><tr><th>手机号</th><th>奖品</th><th>券码</th><th>状态</th><th>日期</th></tr></thead><tbody>'
   +recs.slice(0,20).map(function(r){return '<tr><td>'+esc(maskPhone(r.phone))+'</td><td>'+esc(r.prize_name)
     +'</td><td>'+esc(r.coupon_code)+'</td><td>'+(r.status==="used"?"已核销":"未使用")
     +(r.issuedLocal?" · 已发会员卡包":"")+'</td><td>'+esc(r.day||"")+'</td></tr>'}).join("")
   +'</tbody></table>':"")
 +'</div>';
 return h}
function lotteryCollect(){var L=lotteryCfg();
 L.enabled=$("#lot-on").checked;L.title=$("#lot-title").value.trim()||"扫码抽奖";
 L.douyin_account=$("#lot-dy").value.trim();L.location=$("#lot-loc").value.trim();
 L.video_url=$("#lot-video").value.trim();L.copies=$("#lot-copies").value;
 L.prizes=(L.prizes||[]).map(function(p,i){var sv=$("#lot-ps-"+i).value;
  return{name:$("#lot-pn-"+i).value.trim()||p.name,
   threshold:parseFloat($("#lot-pt-"+i).value)||0,amount:parseFloat($("#lot-pa-"+i).value)||0,
   weight:parseFloat($("#lot-pw-"+i).value)||0,stock:sv===""?null:parseInt(sv,10),
   days:parseInt($("#lot-pd-"+i).value,10)||30}}).filter(function(p){return p.weight>0});
 return L}
function lotteryPublish(){var L=lotteryCollect();save();
 if(!cloudToken()){toast("先云端登录再发布扫码抽奖");return}
 cloudReq("/api/lottery/campaign",{relay:true,method:"POST",body:{
  enabled:L.enabled,title:L.title,store_name:S.store.name,copies:L.copies,
  video_url:L.video_url,location:L.location,douyin_account:L.douyin_account,prizes:L.prizes}})
 .then(function(){delete S.store.lotteryCode;save();render();revealId("mktLottery");
  toast("扫码抽奖已发布，客人扫桌码在点餐页抽奖")})
 .catch(function(e){toast("发布失败："+e.message)})}
function lotterySync(){if(!cloudToken()){toast("先云端登录再同步");return}
 cloudReq("/api/lottery/records",{relay:true}).then(function(d){
  var old={};(S.lotteryRecords||[]).forEach(function(r){old[r.coupon_code]=r});
  var issued=0;
  S.lotteryRecords=(d.records||[]).map(function(r){
   var prev=old[r.coupon_code];r.issuedLocal=!!(prev&&prev.issuedLocal);
   if(!r.issuedLocal&&r.status==="unused"){
    var m=(S.members||[]).filter(function(x){return x.phone===r.phone})[0];
    if(m&&typeof issueCouponTo==="function"){
     issueCouponTo(m,{name:r.prize_name,amount:r.amount,threshold:r.threshold,days:r.days},"扫码抽奖");
     r.issuedLocal=true;issued++}}
   return r});
  save();render();revealId("mktLottery");
  toast("抽奖记录 "+S.lotteryRecords.length+" 条"+(issued?"，已发会员卡包 "+issued+" 张":""))})
 .catch(function(e){toast("同步失败："+e.message)})}
function lotteryRedeem(){var code=($("#lot-redeem").value||"").trim().toUpperCase();
 if(!code){toast("填券码");return}
 if(!cloudToken()){toast("先云端登录再核销");return}
 cloudReq("/api/lottery/redeem",{relay:true,method:"POST",body:{coupon_code:code}})
 .then(function(d){toast("已核销："+d.record.prize_name+" "+d.record.phone);lotterySync()})
 .catch(function(e){toast("核销失败："+e.message)})}
document.addEventListener("click",function(e){
 var b=e.target.closest?e.target.closest("[data-lottery-act]"):null;if(!b)return;
 e.stopPropagation();var act=b.getAttribute("data-lottery-act");
 if(act==="publish")lotteryPublish();
 else if(act==="sync")lotterySync();
 else if(act==="redeem")lotteryRedeem();
},true);
/* 扫码抽奖已并入「小程序」模块，营销页不再重复放 */

function renderQrs(){
 $$("[data-qr]:not([data-done])").forEach(function(el){
  if(el.getAttribute("data-done"))return;
  var text=el.getAttribute("data-qr");if(!text)return;
  var size=parseInt(el.getAttribute("data-size"),10)||176;
  try{if(window.QRCode){new QRCode(el,{text:text,width:size,height:size,
    colorDark:el.getAttribute("data-dark")||"#000000",colorLight:"#ffffff",
    correctLevel:QRCode.CorrectLevel.M});el.setAttribute("data-done","1")}
   else el.innerHTML='<div class="muted" style="word-break:break-all">'+esc(text)+"</div>"}
  catch(e){try{new QRCode(el,{text:text,width:size,height:size,
     colorDark:el.getAttribute("data-dark")||"#000000",colorLight:"#ffffff",
     correctLevel:QRCode.CorrectLevel.L});el.setAttribute("data-done","1")}
   catch(e2){el.innerHTML='<div class="muted" style="word-break:break-all">'+esc(text)+"</div>"}}})}
/* 单据编辑：纸宽/字号/页眉页脚/显示开关，恢复默认一键还原格式 */
var RECEIPT_DEF={paper:"80",font:14,header:"",footer:"谢谢光临，欢迎再来",
 showLogo:true,showQr:true,showPhone:true,showAddr:true,showTail:true,
 logoSize:58,qrSize:118,lineHeight:1.6,marginMm:2,align:"left",adText:""};
function receiptTailLines(){
 var cfg=ensureReceiptCfg();if(cfg.showTail===false)return[];
 var st=S.store,sb=S.sysBrand||{name:"点食成金",sub:"收银点餐系统"};
 var hc=hqContact();
 var maint=hc.maint
  ||(hc.phone?"维护电话 "+hc.phone+(hc.wechat?" / 微信 "+hc.wechat:""):"")
  ||(S.settings&&S.settings.serviceMeeting?"微信会议 "+S.settings.serviceMeeting:"");
 var lines=[st.name];
 if(st.phone)lines.push("电话 "+st.phone);
 lines.push((sb.name||"点食成金")+(sb.sub||"收银点餐系统"));
 lines.push("系统维护："+(maint||"联系系统内客服"));
 return lines}
function ensureReceiptCfg(){
 if(!S.receiptCfg)S.receiptCfg=Object.assign({},RECEIPT_DEF);
 Object.keys(RECEIPT_DEF).forEach(function(k){
  if(S.receiptCfg[k]===undefined)S.receiptCfg[k]=RECEIPT_DEF[k]});
 return S.receiptCfg}

