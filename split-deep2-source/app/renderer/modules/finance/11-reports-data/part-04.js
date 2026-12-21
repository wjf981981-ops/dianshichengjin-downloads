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
function repStaffTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  if(sub==="考勤报表"){
   var c=(typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]};
   var att=(c.attend||[]).filter(function(a){return repInRange(a.date)});
   var rows=(c.people||[]).map(function(p){
    var mine=att.filter(function(a){return a.personId===p.id});
    var hours=mine.reduce(function(a,x){
     if(x.in&&x.out){
      var i1=x.in.split(":"),o1=x.out.split(":");
      return a+Math.max(0,(+o1[0]*60+ +o1[1]-(+i1[0]*60+ +i1[1]))/60)}
     return a},0);
    return [p.name,p.store||"",p.title||"",mine.length,
     mine.filter(function(x){return x.out}).length,
     Math.round(hours*10)/10]});
   return {cols:["姓名","门店","职务","打卡天数","完整打卡","工时(小时)"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+r[3]},0),rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0)]}}

  if(sub==="服务员综合报表"||sub==="服务员排行"){
   var names={};
   cur.forEach(function(b){if(b.waiter)names[b.waiter]=1});
   ensureTerminals().forEach(function(t){
    if(t.role!=="客人扫码")names[t.person]=1});
   var c2=(typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]};
   var rows=Object.keys(names).map(function(name){
    var mine=cur.filter(function(b){return b.waiter===name});
    var amt=mine.reduce(function(a,b){return a+(b.paid||0)},0);
    var ppl=mine.reduce(function(a,b){return a+(b.people||0)},0);
    var wineQty=0,wineAmt=0,ret=0,gift=0;
    mine.forEach(function(b){(b.items||[]).forEach(function(i){
     var d=dishById(i.dishId)
      ||S.dishes.filter(function(x){return x.name===i.name})[0];
     if(d&&/酒|饮品/.test(d.cat||"")&&i.status!=="returned"){
      wineQty+=i.qty;wineAmt+=i.price*i.qty}
     if(i.status==="returned")ret+=i.qty;
     if(isGiftItem(i))gift+=i.qty})});
    var areas={};mine.forEach(function(b){
     var t=S.tables.filter(function(x){return x.name===b.label})[0];
     if(t)areas[t.area]=1});
    var logs=logsAll().filter(function(l){
     return (l.detail||"").indexOf(name)>=0});
    function ln(re){return logs.filter(function(l){
      return re.test(l.act+" "+l.detail)}).length}
    var term=ensureTerminals().filter(function(t){
      return t.person===name})[0];
    var att=(c2.attend||[]).filter(function(a){
      return repInRange(a.date)
       &&(c2.people||[]).some(function(p){
         return p.id===a.personId&&p.name===name})});
    var hov2=handoversAll().filter(function(x){
      return repInRange(x.date)&&isFormalHandover(x)
       &&(x.from===name||x.to===name)});
    return [name,mine.length,ppl,amt,wineQty,wineAmt,
     mine.length?amt/mine.length:0,ppl?amt/ppl:0,
     Object.keys(areas).join("、")||"—",
     ret,gift,mine.filter(function(b){return !(b.paid>0)}).length,
     ln(/反结账/),mine.filter(function(b){return b.refunded}).length,
     ln(/催菜/),ln(/投诉/),
     att.length,hov2.length,
     term?(term.status==="offline"?"离线":"在线"):"—",
     amt]})
    .sort(function(a,b){return b[3]-a[3]});
   rows=rows.map(function(r,i){return [i+1].concat(r.slice(0,19))});
   return {cols:["排名","服务员","开台桌数","服务人数","点单加菜金额",
     "推销酒水份数","推销酒水金额","客单价","人均","服务区域",
     "退菜份数","赠菜份数","免单数","反结账经手","退款经手",
     "催菜记录","投诉记录","考勤天数","交班次数","终端状态"],
    rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0),"","","",
     rows.reduce(function(a,r){return a+r[10]},0),
     rows.reduce(function(a,r){return a+r[11]},0),
     rows.reduce(function(a,r){return a+r[12]},0),
     rows.reduce(function(a,r){return a+r[13]},0),
     rows.reduce(function(a,r){return a+r[14]},0),
     rows.reduce(function(a,r){return a+r[15]},0),
     rows.reduce(function(a,r){return a+r[16]},0),"","",""],
    note:"办会员/储值提成、预订接待带位、团购核销发票、错单漏单、好评、排班迟到请假加班、工资提成、培训考核、离职交接：系统暂无经手人记录的项目不编造，有记录后在此汇总；折扣让利见营业报表优惠科目。"}}
  if(sub==="服务员绩效")return aggTable(function(b){
   return b.waiter||"未记录"},"服务员");
  if(sub==="收银绩效")return aggTable(function(b){
   return b.cashier||"未记录"},"收银员");
  if(sub==="交班记录"){
   var hov=handoversAll().filter(function(x){
    return repInRange(x.date)});
   var hovF2=hov.filter(isFormalHandover);
   return {cols:["日期","时间","交班人","接班人","订单数","实收金额",
     "现金金额","现金差额"],
    rows:hov.map(function(x){return [x.date,x.time||"",x.from||"",
     (x.to||"")+(isFormalHandover(x)?"":"（只保存记录，未交班）"),
     x.orders||0,x.paid||0,x.cashAmt||0,x.diff||0]}),
    total:["合计（正式交班）","","","",hovF2.reduce(function(a,x){
      return a+(x.orders||0)},0),hovF2.reduce(function(a,x){
      return a+(x.paid||0)},0),hovF2.reduce(function(a,x){
      return a+(x.cashAmt||0)},0),hovF2.reduce(function(a,x){
      return a+(x.diff||0)},0)]}}
  if(sub==="操作日志")return repBuildTable("biz","操作日志报表");
 return {cols:["项目","数值"],rows:[],total:null}
}
function repReserveTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var _rbx=bizRepExtra(sub,cur,voided,rev);if(_rbx)return _rbx;
  var rs=resScope(S.reservations,"sales").filter(function(r){return repInRange(r.date)});
  if(sub==="预订报表")sub="预订明细";
  if(sub==="预订明细"){
   return {cols:["日期","时间","姓名","人数","桌台","状态","押金金额","备注"],
    rows:rs.slice().sort(function(a,b){
      return (b.date+b.time)<(a.date+a.time)?-1:1})
     .map(function(r){return [r.date,r.time,r.name,r.people,r.table,
      r.status,r.deposit||0,r.note||""]}),
    total:["合计","",rs.length+" 单",rs.reduce(function(a,r){
      return a+(r.people||0)},0),"","",rs.reduce(function(a,r){
      return a+(r.deposit||0)},0),""]}}
  if(sub==="到店率")return repBuildTable("biz","预订到店率");
  if(sub==="等位报表")return repBuildTable("biz","等位");
  if(sub==="预点菜"){
   var rows=[];
   rs.forEach(function(r){
    (r.preItems||r.items||[]).forEach(function(i){
     rows.push([r.date,r.name,r.table,i.name,i.qty||1,
      (i.price||0)*(i.qty||1)])})});
   return {cols:["日期","预订人","桌台","菜品","数量","金额"],rows:rows,
    total:["合计","","","",rows.reduce(function(a,r){
      return a+(r[4]||0)},0),rows.reduce(function(a,r){
      return a+(r[5]||0)},0)],
    note:rows.length?"":"期内预订暂无预点菜记录。"}}
 return {cols:["项目","数值"],rows:[],total:null}
}
function repDeliveryTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  ensureDelivery();
  var orders=S.delivery.orders.filter(function(o){
   return repInRange(o.date)});
  var done=orders.filter(function(o){
   return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0});
  if(sub==="外卖汇总"||sub==="平台对比"){
   var m={};
   orders.forEach(function(o){
    var k=dlPlatformName(o.platform);
    if(!m[k])m[k]={n:0,done:0,amt:0,refund:0,rej:0};
    m[k].n++;
    if(done.indexOf(o)>=0){m[k].done++;m[k].amt+=dlOrderTotal(o)}
    m[k].refund+=o.refundAmt||0;
    if(o.status==="已拒单")m[k].rej++});
   var tot=done.reduce(function(a,o){return a+dlOrderTotal(o)},0);
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].done,m[k].amt,tot?m[k].amt/tot*100:0,
     m[k].done?m[k].amt/m[k].done:0,m[k].refund,m[k].rej]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["平台","订单数","有效单","外卖金额","占比","客单价",
     "退款金额","拒单数"],rows:rows,
    total:["合计",orders.length,done.length,tot,tot?100:0,
     done.length?tot/done.length:0,rows.reduce(function(a,r){
      return a+r[6]},0),rows.reduce(function(a,r){return a+r[7]},0)]}}
  if(sub==="外卖菜品"){
   var m={};
   done.forEach(function(o){(o.items||[]).forEach(function(i){
    if(!m[i.name])m[i.name]={qty:0,amt:0};
    m[i.name].qty+=i.qty;m[i.name].amt+=i.price*i.qty})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].qty,m[k].amt]}).sort(function(a,b){return b[2]-a[2]});
   return {cols:["菜品","销量","销售额"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0)]}}
  if(sub==="退款拒单"){
   var rows=orders.filter(function(o){
     return (o.refundAmt||0)>0||o.status==="已拒单"
      ||o.status==="已取消"})
    .map(function(o){return [o.no||o.id,o.date,
     dlPlatformName(o.platform),o.status,dlOrderTotal(o),
     o.refundAmt||0]});
   return {cols:["单号","日期","平台","状态","订单金额","退款金额"],
    rows:rows,total:["合计","","","",rows.reduce(function(a,r){
      return a+r[4]},0),rows.reduce(function(a,r){return a+r[5]},0)]}}
 return {cols:["项目","数值"],rows:[],total:null}
}
function repMarketingTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  ensureMarketingCfg();
  if(sub==="活动效果"){
   var rows=(S.promos||[]).map(function(p){
    return [p.name,p.type,p.channel||"",p.on?"进行中":"已停用",
     p.views||0,p.claimed||0,p.used||0,p.revenue||0,
     p.budget||0]})
    .sort(function(a,b){return b[7]-a[7]});
   return {cols:["活动","类型","渠道","状态","曝光","领取","核销/使用",
     "带动营收","预算金额"],rows:rows,
    total:["合计","","","",rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0),
     rows.reduce(function(a,r){return a+r[8]},0)]}}
  if(sub==="优惠券"){
   var rows=(S.coupons||[]).map(function(c){
    return [c.name,c.type,c.amount||c.value||0,c.issued||0,
     c.used||0,c.stock||0,
     c.issued?(c.used||0)/c.issued*100:0]});
   return {cols:["优惠券","类型","面额金额","发放","已用","库存","核销率"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+r[3]},0),rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),0]}}
  if(sub==="团购核销")return repBuildTable("biz","团购核销");
  if(sub==="渠道效果"){
   var rows=(S.groupChannels||[]).map(function(c){
    return [c.name,c.on?"已开通":"未开通",c.rate||0]});
   return {cols:["团购渠道","状态","佣金率%"],rows:rows,total:null,
    note:"渠道核销明细见团购核销报表。"}}
 return {cols:["项目","数值"],rows:[],total:null}
}
function repGroupTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var stores=S.storeAccounts||[];
  var gc=(typeof grpCtx==="function")?grpCtx():{g:null,own:stores};
  var own=(gc.own&&gc.own.length)?gc.own:stores;
  var curStore=stores.filter(function(x){return x.id===S.currentStoreId})[0]||null;
  var curName=curStore?(curStore.storeName||curStore.name||"本店"):(S.store.name||"本店");
  var gnote="本机当前门店「"+curName+"」为真数据；其他门店账单不在本机，集团云端汇总未接通，不编造其他门店数字。";
  function gsum(l,f){return l.reduce(function(a,x){return a+f(x)},0)}
  function gstate(x){return (typeof storeState==="function")?storeState(x):(x.status||"active")}
  function gstateName(x){var v=gstate(x);return v==="active"?"营业中":v==="expired"?"已到期":"已停用"}
  var people=gsum(cur,function(b){return b.people||0});
  var ds=repDishAgg(cur);
  var dishRev=gsum(ds,function(d){return d.rev}),dishCost=gsum(ds,function(d){return d.cost});
  if(sub==="门店对比"){
   var rows=own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",x.merchantId||"",x.groupId?"集团门店":"单店",
     gstateName(x),x.expire||"",isCur?rev:"—",isCur?cur.length:"—",
     isCur?(cur.length?rev/cur.length:0):"—",isCur?people:"—"]});
   return {cols:["门店","商户ID","类型","状态","到期日","本期营业额","本期订单","客单价","就餐人数"],
    rows:rows,total:["合计",own.length+" 家","","","",rev,cur.length,
     cur.length?rev/cur.length:0,people],note:gnote}}
  if(sub==="集团汇总"){
   var rows=[["旗下门店",own.length+" 家"],["营业中门店",
     own.filter(function(x){return gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",rev],["本店本期订单",cur.length],
    ["本店客单价",cur.length?rev/cur.length:0],["本店就餐人数",people],
    ["本店人均",people?rev/people:0],
    ["集团会员（本机）",(S.members||[]).length+" 人"],
    ["储值余额（本机）",gsum(S.members||[],function(m){return m.balance||0})],
    ["积分（本机）",gsum(S.members||[],function(m){return m.points||0})],
    ["统一菜单菜品",(S.dishes||[]).length+" 道"],
    ["库存原料",(S.inventory||[]).length+" 种"],
    ["进行中活动",(S.promos||[]).filter(function(x){return x.on}).length+" 个"]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="门店排行"){
   var rows=own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",gstateName(x),isCur?cur.length:"—",
     isCur?rev:"—",isCur?(cur.length?rev/cur.length:0):"—",
     isCur?100:"—"]}).sort(function(a,b){
      return (typeof b[3]==="number"?b[3]:-1)-(typeof a[3]==="number"?a[3]:-1)});
   rows=rows.map(function(r,i){return [i+1].concat(r)});
   return {cols:["排名","门店","状态","订单数","营业额","客单价","营收占比"],
    rows:rows,total:["合计",own.length+" 家","",cur.length,rev,
     cur.length?rev/cur.length:0,rev?100:0],note:gnote}}
  if(sub==="门店营业趋势"){
   var t=aggTable(function(b){return billBizDate(b)},"日期");
   t.rows.sort(function(a,b){return a[0]<b[0]?1:-1});
   t.note=gnote;return t}
  if(sub==="同比环比"){
   function met(l){var r=gsum(l,function(b){return b.paid||0});
    return [r,l.length,l.length?r/l.length:0,
     gsum(l,function(b){return b.people||0})]}
   var cm=met(cur),pm=met(prev),ym=met(yoy);
   var names=["营业额","订单数","客单价","就餐人数"];
   var rows=names.map(function(n,i){
    return [n,cm[i],pm[i],pm[i]?(cm[i]-pm[i])/pm[i]*100:0,
     ym[i],ym[i]?(cm[i]-ym[i])/ym[i]*100:0]});
   return {cols:["指标","本期","上期","环比","去年同期","同比"],
    rows:rows,total:null,note:gnote}}
  if(sub==="区域业态汇总"){
   var m={};
   own.forEach(function(x){
    var k=(x.city||x.area||"未填区域")+" · "+(x.mode||x.type||"未填业态");
    if(!m[k])m[k]={n:0,on:0,cur:false};
    m[k].n++;if(gstate(x)==="active")m[k].on++;
    if(x.id===S.currentStoreId)m[k].cur=true});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].on,m[k].cur?rev:"—",m[k].cur?cur.length:"—"]});
   return {cols:["区域 · 业态","门店数","营业中","本期营业额","本期订单"],
    rows:rows,total:["合计",own.length,
     own.filter(function(x){return gstate(x)==="active"}).length,rev,cur.length],
    note:"门店未填城市/业态时归入未填；"+gnote}}
  if(sub==="渠道汇总")return repBuildTable("biz","渠道占比");
  if(sub==="支付汇总"){
   /* 同财务支付汇总口径:挂账还款按还款方式计入本期(伪账单),上期/同比仍账单口径 */
   var _gcur=tag(cur,function(b){return b.method});
   (S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    if(dataPayF&&r.method!==dataPayF)return;
    if(dataCtxF){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
     if(((_ob&&_ob.ctx)||"table")!==dataCtxF)return}
    _gcur.push({paid:r.amount||0,_k:r.method||"其他"})});
   var _gt=repAggRows(_gcur,tag(prev,function(b){return b.method}),
    tag(yoy,function(b){return b.method}),"支付方式");
   _gt.note="挂账还款已按还款方式计入本期实收，与财务支付汇总同口径；上期/去年同期为账单口径。"+gnote;
   return _gt}
  if(sub==="菜品销售汇总")return repBuildTable("biz","菜品排行");
  if(sub==="分类毛利汇总")return repBuildTable("biz","分类销售");
  if(sub==="档口出品汇总")return repBuildTable("biz","档口出品");
  if(sub==="会员汇总"){
   var mb=cur.filter(function(b){return b.memberPhone});
   var lv={};(S.members||[]).forEach(function(x){
    lv[x.level||"未分级"]=(lv[x.level||"未分级"]||0)+1});
   var rows=[["集团会员总数",(S.members||[]).length],
    ["本期会员订单",mb.length],
    ["本期会员营收",gsum(mb,function(b){return b.paid||0})],
    ["会员营收占比",rev?gsum(mb,function(b){return b.paid||0})/rev*100:0],
    ["储值余额合计",gsum(S.members||[],function(x){return x.balance||0})],
    ["赠送余额合计",gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分合计",gsum(S.members||[],function(x){return x.points||0})]]
    .concat(Object.keys(lv).map(function(k){return ["等级 · "+k,lv[k]+" 人"]}));
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="储值积分负债"){
   var led=allMemberLedger().filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))});
   var rows=[["储值余额（含赠送）",gsum(S.members||[],function(x){return x.balance||0})],
    ["其中赠送余额",gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分余额（分）",gsum(S.members||[],function(x){return x.points||0})],
    ["本期充值",gsum(led.filter(function(x){return x.type==="储值"||x.type==="开卡费"}),
      function(x){return x.amount||0})],
    ["本期余额抵扣",gsum(cur,function(b){return b.balUsed||0})],
    ["本期积分抵扣",gsum(cur,function(b){return b.pointsAmt||0})],
    ["本期券抵扣",gsum(cur,function(b){return b.coupon||0})]];
   return {cols:["负债/核销科目","金额"],rows:rows,
    total:["储值负债合计（含赠送）",rows[0][1]],note:"赠送是余额子集不重复计。"+gnote}}
  if(sub==="优惠券汇总"){
   var rows=(S.coupons||[]).map(function(x){
    return [x.name,x.type||"",x.amount||x.value||0,x.issued||0,x.used||0,
     x.stock||0,x.issued?(x.used||0)/x.issued*100:0,
     (typeof grpItemSel==="function"&&gc.g)?grpItemSel(gc,x).length+" 家":"—"]});
   return {cols:["优惠券","类型","面额金额","发放","已用","库存","核销率","适用门店"],
    rows:rows,total:["合计","","",gsum(rows,function(r){return r[3]}),
     gsum(rows,function(r){return r[4]}),gsum(rows,function(r){return r[5]}),0,""],
    note:gnote}}
  if(sub==="营销活动汇总"){
   var rows=(S.promos||[]).map(function(x){
    return [x.name,x.type||"",x.channel||"",x.on?"进行中":"已停用",
     x.used||0,x.revenue||0,x.budget||0,
     (typeof grpItemSel==="function"&&gc.g)?grpItemSel(gc,x).length+" 家":"—"]})
    .sort(function(a,b){return b[5]-a[5]});
   return {cols:["活动","类型","渠道","状态","核销/使用","带动营收","预算金额","适用门店"],
    rows:rows,total:["合计","","","",gsum(rows,function(r){return r[4]}),
     gsum(rows,function(r){return r[5]}),gsum(rows,function(r){return r[6]}),""],
    note:gnote}}
  if(sub==="库存汇总"){
   var inv=S.inventory||[];
   var rows=inv.map(function(x){
    return [x.name,x.cat||x.category||"",x.qty||0,x.unit||"",x.warn||0,
     (x.qty||0)*(x.cost||0),(x.qty||0)<=(x.warn||0)?"低库存":"正常"]})
    .sort(function(a,b){return b[5]-a[5]});
   return {cols:["原料","分类","现存数量","单位","预警线","库存金额","状态"],
    rows:rows,total:["合计",inv.length+" 种","","","",
     gsum(rows,function(r){return r[5]}),
     inv.filter(function(x){return (x.qty||0)<=(x.warn||0)}).length+" 项低库存"],
    note:gnote}}
  if(sub==="采购供应链汇总"){
   var po=S.purchaseOrders||[];
   var so=(S.supply&&S.supply.orders)||[];
   var rows=[["采购单总数",po.length],
    ["待到货采购",po.filter(function(x){return x.status==="待到货"}).length],
    ["供应商数",(S.suppliers||[]).length],
    ["供应链订单",so.length],
    ["供应链在途",so.filter(function(x){
      return x.status!=="已签收"&&x.status!=="已取消"}).length],
    ["库存总值",gsum(S.inventory||[],function(x){
      return (x.qty||0)*(x.cost||0)})],
    ["低库存原料",(S.inventory||[]).filter(function(x){
      return (x.qty||0)<=(x.warn||0)}).length]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="人员考勤汇总"){
   var cc=(typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]};
   var hq=(gc.g?gc.g.name:"集团")+"总部";
   var ppl=(cc.people||[]).filter(function(x){
    return x.store===hq||own.some(function(o){
      return (o.storeName||o.name)===x.store})});
   var att=(cc.attend||[]).filter(function(a){return repInRange(a.date)});
   var byStore={};
   ppl.forEach(function(x){
    var k=x.store||"未分门店";
    if(!byStore[k])byStore[k]={n:0,admin:0,on:0,att:0};
    byStore[k].n++;if(x.admin)byStore[k].admin++;
    if(x.online)byStore[k].on++;
    byStore[k].att+=att.filter(function(a){
      return a.personId===x.id}).length});
   var rows=Object.keys(byStore).map(function(k){
    return [k,byStore[k].n,byStore[k].admin,byStore[k].on,byStore[k].att]});
   return {cols:["门店/总部","人数","管理员","在线","本期打卡天数"],
    rows:rows,total:["合计",ppl.length,
     gsum(rows,function(r){return r[2]}),gsum(rows,function(r){return r[3]}),
     gsum(rows,function(r){return r[4]})],note:gnote}}
  if(sub==="预订等位汇总"){
   var rs=(S.reservations||[]).filter(function(r){return repInRange(r.date)});
   var wq=S.waitCall||[];
   var rows=[["本期预订",rs.length],
    ["已到店",rs.filter(function(r){return r.status==="已到店"}).length],
    ["已取消",rs.filter(function(r){return r.status==="已取消"}).length],
    ["预订人数",gsum(rs,function(r){return r.people||0})],
    ["到店率",rs.length?rs.filter(function(r){
      return r.status==="已到店"}).length/rs.length*100:0],
    ["等位等待中",wq.filter(function(q){return q.status==="waiting"}).length],
    ["等位已叫号",wq.filter(function(q){return q.status==="called"}).length],
    ["等位已入座",wq.filter(function(q){return q.status==="seated"}).length]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="外卖汇总")return repBuildTable("delivery","外卖汇总");
  if(sub==="财务汇总"){
   var led2=(S.stockLedger||[]).filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))});
   var loss=gsum(led2.filter(function(x){return x.type==="损耗"}),
    function(x){return Math.abs(x.amt||0)});
   var rows=[["菜品原价销售额",dishRev],["食材成本",dishCost],
    ["毛利（原价−成本）",dishRev-dishCost],
    ["毛利率",dishRev?(dishRev-dishCost)/dishRev*100:0],
    ["优惠等差额（实收−原价）",rev-dishRev],["实收营业额",rev],
    ["库存损耗",loss],["利润测算（实收−成本−损耗）",rev-dishCost-loss],
    ["现金收款",gsum(cur.filter(function(b){return b.method==="现金"}),
      function(b){return b.paid||0})],
    ["线上/刷卡收款",gsum(cur.filter(function(b){
      return /微信|支付宝|云闪付|刷卡|组合/.test(b.method||"")}),
      function(b){return b.paid||0})],
    ["挂账应收（未结清）",gsum(cur,function(b){return creditOwedOf(b)})],
    ["挂账还款（期内）",gsum((S.creditPayments||[]).filter(function(r){
      return repInRange(r.bizDate||r.date)}),function(r){return r.amount||0})],
    ["退款金额",gsum(cur.filter(function(b){return b.refunded}),
      function(b){return b.paid||0})]];
   return {cols:["科目","金额"],rows:rows,total:null,
    note:"利润测算未含房租人工水电；"+gnote}}
  if(sub==="异常审计汇总")return repBuildTable("biz","异常审计");
  if(sub==="门店状态到期"){
   var rows=own.map(function(x){
    var left="—";
    if(x.expire){left=Math.round(
      (new Date(x.expire+"T12:00:00")-new Date(today()+"T12:00:00"))/86400000)}
    return [x.storeName||x.name||"",gstateName(x),x.expire||"",left,
     x.phone||""]}).sort(function(a,b){
      return (typeof a[3]==="number"?a[3]:99999)
       -(typeof b[3]==="number"?b[3]:99999)});
   return {cols:["门店","状态","到期日","剩余天数","账号手机"],rows:rows,
    total:["合计",own.length+" 家","",
     rows.filter(function(r){return typeof r[3]==="number"&&r[3]<=30}).length
      +" 家30天内到期",""],note:gnote}}
  if(sub==="统一设置覆盖"){
   var defs=(typeof GRP_SYNC_DEFS!=="undefined")?GRP_SYNC_DEFS:[];
   var rows=defs.map(function(d){
    var sel=(typeof grpSyncSel==="function"&&gc.g)?grpSyncSel(gc,d[0]):[];
    return [d[1],(gc.sy&&gc.sy[d[0]])?"已开启":"未开启",
     sel.length,own.length,own.length?sel.length/own.length*100:0,
     own.filter(function(x){return sel.indexOf(x.id)>=0})
      .map(function(x){return x.storeName||x.name}).join("、")]});
   return {cols:["统一设置","状态","已勾门店","旗下门店","覆盖率","适用门店"],
    rows:rows,total:null,note:gnote}}
  if(sub==="菜谱菜单覆盖"){
   var cats={};(S.dishes||[]).forEach(function(d){
    cats[d.cat||"其他"]=(cats[d.cat||"其他"]||0)+1});
   var rows=[["统一菜单菜品",(S.dishes||[]).length],
    ["菜单分类",Object.keys(cats).length],
    ["已沽清",(S.dishes||[]).filter(function(d){return d.soldout}).length],
    ["集团菜谱",(S.recipes||[]).length],
    ["菜谱原料项",gsum(S.recipes||[],function(r){
      return (r.items||[]).length})]]
    .concat(Object.keys(cats).map(function(k){
      return ["分类 · "+k,cats[k]+" 道"]}));
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="集团经营诊断"){
   var low=(S.inventory||[]).filter(function(x){
    return (x.qty||0)<=(x.warn||0)});
   var rows=[["旗下门店",own.length+" 家，营业中 "
      +own.filter(function(x){return gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",rev],["本店客单价",cur.length?rev/cur.length:0],
    ["本店毛利率",dishRev?(dishRev-dishCost)/dishRev*100:0],
    ["会员营收占比",rev?gsum(cur.filter(function(b){return b.memberPhone}),
      function(b){return b.paid||0})/rev*100:0],
    ["低库存预警",low.length+" 项"
      +(low.length?"："+low.slice(0,5).map(function(x){return x.name}).join("、"):"")],
    ["已沽清菜品",(S.dishes||[]).filter(function(d){
      return d.soldout}).length+" 道"],
    ["30天内到期门店",own.filter(function(x){
      return x.expire&&Math.round((new Date(x.expire+"T12:00:00")
       -new Date(today()+"T12:00:00"))/86400000)<=30}).length+" 家"],
    ["待到货采购",(S.purchaseOrders||[]).filter(function(x){
      return x.status==="待到货"}).length+" 单"]];
   return {cols:["诊断指标","数值"],rows:rows,total:null,note:gnote}}
 return {cols:["项目","数值"],rows:[],total:null}
}
