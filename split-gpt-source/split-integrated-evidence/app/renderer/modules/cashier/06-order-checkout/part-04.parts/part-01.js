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
