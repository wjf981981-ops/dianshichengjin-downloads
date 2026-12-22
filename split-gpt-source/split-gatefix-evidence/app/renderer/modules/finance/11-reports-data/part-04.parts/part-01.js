/* split-deep2: modules/finance/11-reports-data.js 第2181-2967行 (part 4/6), 须按 loader 顺序加载, 函数体逐字未改 */
function repFinanceTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var ds=repDishAgg(cur);
  var itemRev=ds.reduce(function(a,d){return a+d.rev},0);
  var itemCost=ds.reduce(function(a,d){return a+d.cost},0);
  var led=(S.stockLedger||[]).filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))});
  var lossAmt=led.filter(function(x){return x.type==="损耗"})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  var purchAmt=led.filter(function(x){return /入库/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  if(sub==="利润表"){
   var _credNew=cur.reduce(function(a,b){return a+creditAmtOf(b)},0);
   var rows=[["菜品原价销售额",itemRev,itemRev?100:0],
    ["挂账新增（应收，不计实收）",_credNew,itemRev?_credNew/itemRev*100:0],
    ["会员余额消费",cur.reduce(function(a,b){return a+(b.balUsed||0)},0),0],
    ["食材成本",itemCost,itemRev?itemCost/itemRev*100:0],
    ["毛利（原价−成本）",itemRev-itemCost,
     itemRev?(itemRev-itemCost)/itemRev*100:0],
    ["优惠等差额（实收−原价）",rev-itemRev,itemRev?(rev-itemRev)/itemRev*100:0],
    ["实收营业额",rev,itemRev?rev/itemRev*100:0],
    ["库存损耗",lossAmt,itemRev?lossAmt/itemRev*100:0],
    ["利润测算（实收−成本−损耗）",rev-itemCost-lossAmt,
     itemRev?(rev-itemCost-lossAmt)/itemRev*100:0]];
   return {cols:["科目","金额","占原价销售额占比"],rows:rows,total:false,
    note:"实收不含挂账未收；利润测算未含房租、人工、水电"}}
  if(sub==="现金流量表"||sub==="现金流"){
   /* 收款按退款前毛额分类、退款单列扣减, 净额=实收不重复扣:
      部分退 comboPays 已缩减为净额+refundPays=毛额; 整单退 comboPays
      可能已清或保留净额, 毛额以 refundPays 为准。组合支付按 comboPays
      拆现金/线上(同交班口径), 挂账分项是应收不计收款。 */
   var _cfRefundOf=function(b){
    if(b.voided)return 0; /* 作废单整单排除, 不进收款也不进退款科目 */
    if((b.refundAmt||0)>0)return b.refundAmt;
    if((b.voidedAmt||0)>0)return b.voidedAmt;
    if(Array.isArray(b.refundPays)&&b.refundPays.length)
     return b.refundPays.filter(function(x){return !isCreditMethod(x.method)})
      .reduce(function(a,x){return a+(x.amount||0)},0);
    return 0};
   var cashIn=0,onlineIn=0,refundTotal=0;
   var _cfAdd=function(method,amt){
    if(!(amt>0)||isCreditMethod(method))return;
    if(method==="现金")cashIn+=amt;
    else if(/微信|支付宝|云闪付|刷卡/.test(method||""))onlineIn+=amt};
   cur.forEach(function(b){
    var _rf=_cfRefundOf(b);refundTotal+=_rf;
    if(Array.isArray(b.comboPays)&&b.comboPays.length||Array.isArray(b.refundPays)&&b.refundPays.length&&b.method==="组合支付"){
     if(b.voided){
      var _src=(Array.isArray(b.refundPays)&&b.refundPays.length)?b.refundPays:b.comboPays;
      (_src||[]).forEach(function(cp){_cfAdd(cp.method,cp.amount||0)})}
     else{
      (b.comboPays||[]).forEach(function(cp){_cfAdd(cp.method,cp.amount||0)});
      (b.refundPays||[]).forEach(function(cp){_cfAdd(cp.method,cp.amount||0)})}}
    else _cfAdd(b.method,Math.max(0,(b.paid||0)+_rf
     -(b.method==="会员余额"?0:(b.balUsed||0))));});
   /* 挂账还款是真收款: 按还款方式进现金/线上收款(与交班现金同口径),
      实收基数也要含还款, 否则 otherIn 反扣、净现金流漏还款额 */
   var _cfRepay=0;
   (S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    _cfRepay+=r.amount||0;_cfAdd(r.method,r.amount||0)});
   cashIn=Math.round(cashIn*100)/100;onlineIn=Math.round(onlineIn*100)/100;
   refundTotal=Math.round(refundTotal*100)/100;
   var otherIn=Math.round((rev+_cfRepay+refundTotal-cashIn-onlineIn)*100)/100;
   var rows=[["现金收款",cashIn],["线上/刷卡收款",onlineIn],
    ["会员余额/挂账/免单等",otherIn],
    ["会员储值充值",allMemberLedger().filter(function(x){
      return repInRange(String(x.time||"").slice(0,10))
       &&(x.type==="储值"||x.type==="开卡费")})
     .reduce(function(a,x){return a+(x.amount||0)},0)],
    ["采购入库支出",-purchAmt],["损耗金额",-lossAmt],
    ["退款金额",-refundTotal]]
    .map(function(r){return [r[0],r[1]]});
   return {cols:["现金流科目","金额"],rows:rows,
    total:["净现金流测算",rows.reduce(function(a,r){
      return a+r[1]},0)],
    note:"挂账还款已按收款方式计入现金/线上收款，与交班现金同口径；会员余额消费在「会员余额/挂账/免单等」行（充值时不计营业额、消费时计）。"}}
  if(sub==="支付对账"||sub==="支付汇总"){
   var _pm={};cur.forEach(function(b){
    var _balRem=Math.max(0,(b.balUsed||0)-(b._rbBal||0));
    if(b.method==="组合支付"&&Array.isArray(b.comboPays)&&b.comboPays.length){
     b.comboPays.forEach(function(cp){
      if(isCreditMethod(cp.method))return; /* 挂账单列应收 */
      if(cp.method==="会员余额"&&_balRem>0)return; /* 余额行单列防重复 */
      var k2=cp.method||"其他";
      if(!_pm[k2])_pm[k2]={n:0,amt:0};_pm[k2].n++;_pm[k2].amt+=cp.amount||0})}
    else if(b.method!=="会员余额"&&((b.paid||0)>0||!(b.balUsed>0))){
     var k=b.method||"其他";
     if(!_pm[k])_pm[k]={n:0,amt:0};_pm[k].n++;
     /* paid 含余额: 方式行剔余额, 余额行单列, 合计=实收不重不漏;
        组合支付 comboPays 本就是现金部分, paid 含余额同样剔 */
     _pm[k].amt+=Math.max(0,(b.paid||0)-_balRem)}
    if(_balRem>0){if(!_pm["会员余额"])_pm["会员余额"]={n:0,amt:0};
     _pm["会员余额"].n++;_pm["会员余额"].amt+=_balRem}
    if((b.pointsAmt||0)>0){if(!_pm["积分抵扣"])_pm["积分抵扣"]={n:0,amt:0};
     _pm["积分抵扣"].n++;_pm["积分抵扣"].amt+=b.pointsAmt}
    if(creditAmtOf(b)>0){if(!_pm["挂账新增（应收）"])_pm["挂账新增（应收）"]={n:0,amt:0};
     _pm["挂账新增（应收）"].n++;_pm["挂账新增（应收）"].amt+=creditAmtOf(b)}});
   /* 挂账还款是真收款:按还款方式计入支付汇总(与现金流/dayStats实收同口径) */
   var _psRepayN=0,_psRepayAmt=0;
   (S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    if(dataPayF&&r.method!==dataPayF)return;
    if(dataCtxF){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
     if(((_ob&&_ob.ctx)||"table")!==dataCtxF)return}
    var k=r.method||"其他";
    if(!_pm[k])_pm[k]={n:0,amt:0};_pm[k].n++;_pm[k].amt+=r.amount||0;
    _psRepayN++;_psRepayAmt+=r.amount||0});
   var _st=allMemberLedger().filter(function(x){
     return repInRange(String(x.time||"").slice(0,10))
      &&(x.type==="储值"||x.type==="开卡费")&&(x.amount||0)>0});
   if(_st.length)_pm["储值/开卡收取（不计营业额）"]={n:_st.length,
    amt:_st.reduce(function(a,x){return a+(x.amount||0)},0)};
   var _rows=Object.keys(_pm).map(function(k){return [k,_pm[k].n,
     Math.round(_pm[k].amt*100)/100]}).sort(function(a,b){return b[2]-a[2]});
   return {cols:["支付方式","单数","金额"],rows:_rows,
    total:["实收合计（含会员余额消费与挂账还款，不含积分/挂账新增/储值充值）",
     cur.length+_psRepayN,Math.round((rev+_psRepayAmt)*100)/100],
    note:"支付汇总（非平台对账）：真支付未接通。会员余额消费计入实收单列（充值时不计营业额）；挂账还款按还款方式计入实收，与现金流同口径；积分/挂账新增/储值充值单列，不进实收合计。"}}
  if(sub==="应收挂账"){
   creditNormalizeBills();
   var _cb=(S.bills||[]).filter(function(b){
     return !b.voided&&creditAmtOf(b)>0});
   var rows=_cb.map(function(b){var _od=creditOverdueDays(b);
     return [b.id,b.date,b.label,b.sign||"",
     b.method,creditAmtOf(b),b.creditPaid||0,creditOwedOf(b),
     creditDueOf(b)||"—",_od>0?"逾期"+_od+"天":"未逾期",
     b.creditSettled?"已结清":"未结清"]});
   var _reps=(S.creditPayments||[]).filter(function(r){
     return repInRange(r.bizDate||r.date)});
   return {cols:["单号","日期","桌台","签单单位","结账方式","挂账金额","已还款","未结清应收","还款日","逾期","状态"],
    rows:rows,total:["合计","","","","",
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0),"","",""],
    note:"挂账是应收不计实收；期内还款 "+_reps.length+" 笔 "
     +money(_reps.reduce(function(a,r){return a+(r.amount||0)},0))
     +" 已计入还款日实收。未结清在账单详情点「挂账还款」落账。"}}
  if(sub==="日结交班"){
   var hov=handoversAll().filter(function(x){
    return repInRange(x.date)});
   var dc=(S.dayCloses||[]).filter(function(x){
    return repInRange(x.date)});
   var hovF=hov.filter(isFormalHandover);
   var rows=hov.map(function(x){return [x.date,x.time||"",
     (x.from||"")+" → "+(x.to||""),x.orders||0,x.dinePaid!=null?x.dinePaid:"",x.fastPaid!=null?x.fastPaid:"",x.paid||0,
     x.cashAmt||0,x.diff||0,isFormalHandover(x)?"交班":"只保存记录（未交班）"]})
    .concat(dc.map(function(x){var sn=x.snapshot||{};var ch=sn.channels||{};
     var _dd=dayCloseDiff(x.date);
     return [x.date,"","",sn.orders||0,ch.dine?ch.dine.paid:"",ch.fast?ch.fast.paid:"",
     sn.paid||0,sn.cashAmt||0,"",_dd?"日结锁定（⚠与重算差 "
      +(_dd.diffPaid>0?"+":"")+money(_dd.diffPaid)+"）"
      :(x.adjustedAt?"日结锁定（快照已同步）":"日结锁定")]}));
   return {cols:["日期","时间","交班人","订单数","堂食实收","快餐实收","合计实收","现金金额",
     "现金差额","类型"],rows:rows,
    total:["合计","","",hovF.reduce(function(a,x){
      return a+(x.orders||0)},0),hovF.reduce(function(a,x){
      return a+(x.dinePaid||0)},0),hovF.reduce(function(a,x){
      return a+(x.fastPaid||0)},0),hovF.reduce(function(a,x){
      return a+(x.paid||0)},0),hovF.reduce(function(a,x){
      return a+(x.cashAmt||0)},0),hovF.reduce(function(a,x){
      return a+(x.diff||0)},0),""],
    note:lockedDiffNote()+" 合计只计交班行，日结行单列防重复。"}}

  var _sum=function(list,f){return list.reduce(function(a,x){return a+f(x)},0)};
  var _ops=(S.ops&&S.ops.cfg)||{};
  if(sub==="应付账款"){
   var rows=supplierRecon().filter(function(r){
     return r.bought>0||r.pending>0||r.refundDue>0})
    .map(function(r){return [r.s.name,r.n,r.bought,r.paid,
     Math.max(0,r.owe),r.refundDue||0,r.pending||0]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["供应商","到货单数","应付金额","已付","未付","待供应商退款","待到货单"],rows:rows,
    total:["合计",_sum(rows,function(r){return r[1]}),
     _sum(rows,function(r){return r[2]}),_sum(rows,function(r){return r[3]}),
     _sum(rows,function(r){return r[4]}),_sum(rows,function(r){return r[5]}),
     _sum(rows,function(r){return r[6]})],
    note:rows.length?"与库存供应商对账同源：应付=已到货实收金额，已付按采购单付款登记，未付=应付−已付（超付转待供应商退款单列）；累计未结清口径，不按筛选期截断。"
     :"暂无已到货采购应付数据。"}}
  if(sub==="费用支出"){
   var _exp=((S.stk2&&S.stk2.expenses)||[]).filter(function(x){
    return repInRange(String(x.date||x.time||"").slice(0,10))});
   var _per=[["采购入库支出（筛选期）",decRound(purchAmt,2)],
    ["库存损耗（筛选期）",decRound(lossAmt,2)],
    ["报销登记（筛选期）",decRound(_sum(_exp,function(x){
      return Math.abs(x.amt||x.amount||0)}),2)]];
   var _perSum=decRound(_sum(_per,function(r){return r[1]}),2);
   var _mon=[["月房租（月度设置，不计入期间合计）",_ops.rent||0],
    ["月人工（月度设置，不计入期间合计）",_ops.labor||0],
    ["月食材成本（月度设置，不计入期间合计）",_ops.food||0],
    ["月其他固定（月度设置，不计入期间合计）",_ops.otherFixed||0]];
   var _monSum=decRound(_sum(_mon,function(r){return r[1]}),2);
   var rows=_per.concat([["期间支出小计（筛选期）",_perSum]])
    .concat(_mon).concat([["月度固定设置小计（每月）",_monSum]]);
   return {cols:["费用科目（期间口径）","金额"],rows:rows,
    total:["期间支出合计（筛选期）",_perSum],
    note:"合计只含筛选期采购/损耗/报销；月房租/月人工/月食材/月其他是每月设置额，单列小计不与期间支出相加。未填科目为0 · 成本分析里填"}}
  if(sub==="税费汇总"||sub==="发票汇总"){
   var _inv=invoiceReportRecords();
   var _rate=(S.financeExtra&&S.financeExtra.taxRate!=null)?S.financeExtra.taxRate:6;
   if(sub==="发票汇总"){
    var rows=_inv.map(function(r){return [r.billId,r.date,r.type,r.title||"",
     r.taxNo||"",r.amount||0,r.taxAmt||0,r.status||"",r.invoiceNo||"—"]});
    return {cols:["单号","日期","类型","发票抬头","税号","开票金额","税额","状态","发票号"],rows:rows,
     total:["合计（净额）","","","","",_sum(rows,function(r){return r[5]}),
      _sum(rows,function(r){return r[6]}),"",""],
     note:rows.length?"一单一发票 · 红冲为负数":"期内暂无发票记录"}}
   var _amt=_sum(_inv,function(r){return r.amount||0});
   var _tax=_sum(_inv,function(r){return r.taxAmt||0});
   return {cols:["科目","金额"],rows:[["期内实收营业额",rev],
    ["已开票金额",_amt],["未开票金额",rev-_amt],
    ["税率（设置）",_rate+"%"],["已开票销项税测算",Math.round(_tax*100)/100]],
    total:false,note:"税额为测算 · 以申报为准"}}
  if(sub==="工资成本"){
   var _piece=((S.gap&&S.gap.piece)||[]);
   var rows=[["月人工（成本三条线设置）",_ops.labor||0],
    ["员工人数（成本三条线设置）",_ops.staff||0],
    ["人均月人工",_ops.staff?Math.round((_ops.labor||0)/_ops.staff*100)/100:0],
    ["计件薪酬登记合计",_sum(_piece,function(x){return (x.qty||0)*(x.rate||0)})],
    ["人工占实收占比",rev?(_ops.labor||0)/rev*100:0]];
   return {cols:["科目","数值"],rows:rows,total:false,
    note:(_ops.labor?"":"月人工未填 · 暂无工资成本；")
     +"考勤工资见人员报表"}}
  if(sub==="食材成本率"||sub==="毛利分析"||sub==="收入构成"){
   var _cm={};
   ds.forEach(function(d){var k=d.cat||"其他";
    if(!_cm[k])_cm[k]={qty:0,rev:0,cost:0};
    _cm[k].qty+=d.qty;_cm[k].rev+=d.rev;_cm[k].cost+=d.cost});
   var rows=Object.keys(_cm).map(function(k){var c=_cm[k];
     return sub==="收入构成"?[k,c.qty,c.rev,itemRev?c.rev/itemRev*100:0]
      :sub==="食材成本率"?[k,c.rev,c.cost,c.rev?c.cost/c.rev*100:0]
      :[k,c.qty,c.rev,c.cost,c.rev-c.cost,c.rev?(c.rev-c.cost)/c.rev*100:0]})
    .sort(function(a,b){return (sub==="食材成本率"?b[1]:b[2])-(sub==="食材成本率"?a[1]:a[2])});
   if(sub==="收入构成")return {cols:["菜品分类","销量","销售额","收入占比"],
    rows:rows,total:["合计",_sum(rows,function(r){return r[1]}),
     _sum(rows,function(r){return r[2]}),100],
    note:rows.length?"":"期内暂无销售数据。"};
   if(sub==="食材成本率")return {cols:["菜品分类","销售额","食材成本","食材成本率"],
    rows:rows,total:["合计",itemRev,itemCost,itemRev?itemCost/itemRev*100:0],
    note:"参考线35%–40%"};
   return {cols:["菜品分类","销量","销售额","成本金额","毛利金额","毛利率"],
    rows:rows,total:["合计",_sum(rows,function(r){return r[1]}),itemRev,itemCost,
     itemRev-itemCost,itemRev?(itemRev-itemCost)/itemRev*100:0],
    note:rows.length?"":"期内暂无销售数据。"}}
  if(sub==="退款汇总"){
   var _rf=cur.filter(function(b){return b.refunded||(b.refundAmt||0)>0});
   var _retN=0,_retAmt=0;
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"){_retN+=i.qty||1;_retAmt+=(i.price||0)*(i.qty||1)}})});
   var rows=_rf.map(function(b){return [b.id,b.date,b.label,b.method||"",
     b.refundAmt||b.paid||0]});
   rows.push(["退菜合计（份数/金额，已含在退款金额内不重复计）","","",_retN,decRound(_retAmt,2)]);
   rows.push(["退单（作废）单数/金额","","",voided.length,
     decRound(_sum(voided,function(b){
       return b.voidedAmt!=null?b.voidedAmt:(b.refundAmt||b.paid||0)}),2)]);
   return {cols:["单号","日期","桌台","支付方式","退款金额"],rows:rows,
    total:["退款合计（不重复计退菜，作废单列）","","","",
     decRound(_sum(_rf,function(b){return b.refundAmt||b.paid||0}),2)],
    note:(_rf.length?"":"期内暂无整单退款；")
     +"退菜金额已含在各单退款金额内，只作明细不加总；作废金额取退单金额单列。"}}
  if(sub==="优惠汇总"){
   var _disc=_sum(cur,function(b){
     return (b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)});
   var _giftN=0,_giftAmt=0;
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(isGiftItem(i)){_giftN+=i.qty||1;_giftAmt+=(i.price||0)*(i.qty||1)}})});
   var rows=[["整单折扣让利",_disc+_sum(cur,function(b){return b.discAmt||0})],
    ["优惠券抵扣",_sum(cur,function(b){return b.coupon||0})],
    ["活动抵扣",_sum(cur,function(b){return b.promoOff||0})],
    ["会员活动抵扣",_sum(cur,function(b){
      return b.memberPromoOff||b.memberPromoAmt||0})],
    ["会员价让利",_sum(cur,function(b){return b.memberSave||0})],
    ["积分抵扣",_sum(cur,function(b){return b.pointsAmt||0})],
    ["抹零",_sum(cur,function(b){return b.roundOff||0})],
    ["赠菜（"+_giftN+"份）",_giftAmt],
    ["免单金额",_sum(cur.filter(function(b){return /免单/.test(b.method||"")}),
      function(b){return b.subtotal||b.payable||0})]]
    .map(function(r){return [r[0],decRound(r[1],2)]});
   return {cols:["优惠科目","金额"],rows:rows,
    total:["优惠合计",decRound(_sum(rows,function(r){return r[1]}),2)],
    note:"活动抵扣(promoOff)与会员活动分开单列，各行按分四舍五入；赠菜/免单为原价口径，未登记优惠不计。"}}
  if(sub==="储值负债"){
   var _bal=_sum(S.members||[],function(m){return m.balance||0});
   var _gift=_sum(S.members||[],function(m){return m.giftBalance||0});
   var _pts=_sum(S.members||[],function(m){return m.points||0});
   var _cpn=_sum(S.coupons||[],function(c){return (c.stock||0)*(c.amount||0)});
   var _dep=_sum((S.reservations||[]).filter(function(r){
     return r.depositStatus==="已收"}),function(r){return r.deposit||0});
   var rows=[["会员储值余额（含赠送）",_bal],["其中赠送余额",_gift],
    ["其中本金余额",Math.max(0,_bal-_gift)],
    ["积分余额（分，不折现）",_pts+" 分"],
    ["预订押金已收未抵扣",_dep]];
   return {cols:["负债科目","金额"],rows:rows,
    total:["负债合计",_bal+_dep],
    note:"赠送是余额子集不重复计；未发券不是负债；积分不折现。当前时点余额。"}}
 return {cols:["项目","数值"],rows:[],total:null}
}
