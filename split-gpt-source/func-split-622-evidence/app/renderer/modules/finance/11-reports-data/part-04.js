/* split-deep2: modules/finance/11-reports-data.js 第2181-2967行 (part 4/6), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc4296(L){
if(L.b.voided){
      L._src=((Array.isArray(L.b.refundPays)&&L.b.refundPays.length)?L.b.refundPays:L.b.comboPays);
      (L._src||[]).forEach(function(cp){L.__up._cfAdd(cp.method,cp.amount||0)})}
     else{
      (L.b.comboPays||[]).forEach(function(cp){L.__up._cfAdd(cp.method,cp.amount||0)});
      (L.b.refundPays||[]).forEach(function(cp){L.__up._cfAdd(cp.method,cp.amount||0)})}
}
function __fsc4300(L){
L.__up._cfAdd(L.b.method,Math.max(0,(L.b.paid||0)+L._rf
     -(L.b.method==="会员余额"?0:(L.b.balUsed||0))));
}
function __fsc4304(L){
L._rf=(L.__up._cfRefundOf(L.b));
L.__up.refundTotal+=L._rf;
}
function __fsc4305(L){
if(Array.isArray(L.b.comboPays)&&L.b.comboPays.length||Array.isArray(L.b.refundPays)&&L.b.refundPays.length&&L.b.method==="组合支付"){var __fshs4298=[__fsc4296],__fso4297=null;for(var __fsi4299=0;__fsi4299<__fshs4298.length;__fsi4299++){__fso4297=__fshs4298[__fsi4299](L);if(__fso4297)break}if(__fso4297){if(__fso4297.__r)return __fso4297;}}else{var __fshs4302=[__fsc4300],__fso4301=null;for(var __fsi4303=0;__fsi4303<__fshs4302.length;__fsi4303++){__fso4301=__fshs4302[__fsi4303](L);if(__fso4301)break}if(__fso4301){if(__fso4301.__r)return __fso4301;}}
}
function __fsd4295(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc4304,__fsc4305];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4294(L){return (function (b){return __fsd4295(L,this,arguments,b)})}
function __fsc4306(L){
L._cfRefundOf=(function(b){
    if(b.voided)return 0; /* 作废单整单排除, 不进收款也不进退款科目 */
    if((b.refundAmt||0)>0)return b.refundAmt;
    if((b.voidedAmt||0)>0)return b.voidedAmt;
    if(Array.isArray(b.refundPays)&&b.refundPays.length)
     return b.refundPays.filter(function(x){return !isCreditMethod(x.method)})
      .reduce(function(a,x){return a+(x.amount||0)},0);
    return 0});
L.cashIn=(0);L.onlineIn=(0);L.refundTotal=(0);
}
function __fsc4307(L){
L._cfAdd=(function(method,amt){
    if(!(amt>0)||isCreditMethod(method))return;
    if(method==="现金")L.cashIn+=amt;
    else if(/微信|支付宝|云闪付|刷卡/.test(method||""))L.onlineIn+=amt});
void((L.cur).forEach(__fsp4294(L)));
L._cfRepay=(0);
(S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    L._cfRepay+=r.amount||0;L._cfAdd(r.method,r.amount||0)});
L.cashIn=Math.round(L.cashIn*100)/100;
L.onlineIn=Math.round(L.onlineIn*100)/100;
L.refundTotal=Math.round(L.refundTotal*100)/100;
L.otherIn=(Math.round((L.rev+L._cfRepay+L.refundTotal-L.cashIn-L.onlineIn)*100)/100);
}
function __fsc4308(L){
L.rows=([["现金收款",L.cashIn],["线上/刷卡收款",L.onlineIn],
    ["会员余额/挂账/免单等",L.otherIn],
    ["会员储值充值",allMemberLedger().filter(function(x){
      return repInRange(String(x.time||"").slice(0,10))
       &&(x.type==="储值"||x.type==="开卡费")})
     .reduce(function(a,x){return a+(x.amount||0)},0)],
    ["采购入库支出",-L.purchAmt],["损耗金额",-L.lossAmt],
    ["退款金额",-L.refundTotal]]
    .map(function(r){return [r[0],r[1]]}));
return {__r:1,v:({cols:["现金流科目","金额"],rows:L.rows,
    total:["净现金流测算",L.rows.reduce(function(a,r){
      return a+r[1]},0)],
    note:"挂账还款已按收款方式计入现金/线上收款，与交班现金同口径；会员余额消费在「会员余额/挂账/免单等」行（充值时不计营业额、消费时计）。"})}
}
function __fsc4314(L){
L.b.comboPays.forEach(function(cp){
      if(isCreditMethod(cp.method))return; /* 挂账单列应收 */
      if(cp.method==="会员余额"&&L._balRem>0)return; /* 余额行单列防重复 */
      var k2=cp.method||"其他";
      if(!L.__up._pm[k2])L.__up._pm[k2]={n:0,amt:0};L.__up._pm[k2].n++;L.__up._pm[k2].amt+=cp.amount||0})
}
function __fsc4318(L){
if(L.b.method!=="会员余额"&&((L.b.paid||0)>0||!(L.b.balUsed>0))){
     L.k=(L.b.method||"其他");
     if(!L.__up._pm[L.k])L.__up._pm[L.k]={n:0,amt:0};L.__up._pm[L.k].n++;
     /* paid 含余额: 方式行剔余额, 余额行单列, 合计=实收不重不漏;
        组合支付 comboPays 本就是现金部分, paid 含余额同样剔 */
     L.__up._pm[L.k].amt+=Math.max(0,(L.b.paid||0)-L._balRem)}
}
function __fsc4322(L){
L._balRem=(Math.max(0,(L.b.balUsed||0)-(L.b._rbBal||0)));
}
function __fsc4323(L){
if(L.b.method==="组合支付"&&Array.isArray(L.b.comboPays)&&L.b.comboPays.length){var __fshs4316=[__fsc4314],__fso4315=null;for(var __fsi4317=0;__fsi4317<__fshs4316.length;__fsi4317++){__fso4315=__fshs4316[__fsi4317](L);if(__fso4315)break}if(__fso4315){if(__fso4315.__r)return __fso4315;}}else{var __fshs4320=[__fsc4318],__fso4319=null;for(var __fsi4321=0;__fsi4321<__fshs4320.length;__fsi4321++){__fso4319=__fshs4320[__fsi4321](L);if(__fso4319)break}if(__fso4319){if(__fso4319.__r)return __fso4319;}}
}
function __fsc4324(L){
if(L._balRem>0){if(!L.__up._pm["会员余额"])L.__up._pm["会员余额"]={n:0,amt:0};
     L.__up._pm["会员余额"].n++;L.__up._pm["会员余额"].amt+=L._balRem}
if((L.b.pointsAmt||0)>0){if(!L.__up._pm["积分抵扣"])L.__up._pm["积分抵扣"]={n:0,amt:0};
     L.__up._pm["积分抵扣"].n++;L.__up._pm["积分抵扣"].amt+=L.b.pointsAmt}
if(creditAmtOf(L.b)>0){if(!L.__up._pm["挂账新增（应收）"])L.__up._pm["挂账新增（应收）"]={n:0,amt:0};
     L.__up._pm["挂账新增（应收）"].n++;L.__up._pm["挂账新增（应收）"].amt+=creditAmtOf(L.b)}
}
function __fsd4313(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc4322,__fsc4323,__fsc4324];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4312(L){return (function (b){return __fsd4313(L,this,arguments,b)})}
function __fsp4325(L){return (S.creditPayments||[])}
function __fsc4328(L){
if(!repInRange(L.r.bizDate||L.r.date))return {__r:1,v:undefined}
if(dataPayF&&L.r.method!==dataPayF)return {__r:1,v:undefined}
if(dataCtxF){L._ob=((S.bills||[]).filter(function(x){return x.id===L.r.billId})[0]);
     if(((L._ob&&L._ob.ctx)||"table")!==dataCtxF)return {__r:1,v:undefined}}
L.k=(L.r.method||"其他");
if(!L.__up._pm[L.k])L.__up._pm[L.k]={n:0,amt:0};
L.__up._pm[L.k].n++;
L.__up._pm[L.k].amt+=L.r.amount||0;
L.__up._psRepayN++;
}
function __fsc4329(L){
L.__up._psRepayAmt+=L.r.amount||0
}
function __fsd4327(Lup,__this,__args,r){var L={__up:Lup,__this:__this,__args:__args};L.r=r;var __hs=[__fsc4328,__fsc4329];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4326(L){return (function (r){return __fsd4327(L,this,arguments,r)})}
function __fsc4330(L){
L._pm=({});
void((L.cur).forEach(__fsp4312(L)));
L._psRepayN=(0);L._psRepayAmt=(0);
void(__fsp4325(L).forEach(__fsp4326(L)));
L._st=(allMemberLedger().filter(function(x){
     return repInRange(String(x.time||"").slice(0,10))
      &&(x.type==="储值"||x.type==="开卡费")&&(x.amount||0)>0}));
if(L._st.length)L._pm["储值/开卡收取（不计营业额）"]={n:L._st.length,
    amt:L._st.reduce(function(a,x){return a+(x.amount||0)},0)};
L._rows=(Object.keys(L._pm).map(function(k){return [k,L._pm[k].n,
     Math.round(L._pm[k].amt*100)/100]}).sort(function(a,b){return b[2]-a[2]}));
return {__r:1,v:({cols:["支付方式","单数","金额"],rows:L._rows,
    total:["实收合计（含会员余额消费与挂账还款，不含积分/挂账新增/储值充值）",
     L.cur.length+L._psRepayN,Math.round((L.rev+L._psRepayAmt)*100)/100],
    note:"支付汇总（非平台对账）：真支付未接通。会员余额消费计入实收单列（充值时不计营业额）；挂账还款按还款方式计入实收，与现金流同口径；积分/挂账新增/储值充值单列，不进实收合计。"})}
}
function __fsc4334(L){
L.hov=(handoversAll().filter(function(x){
    return repInRange(x.date)}));
L.dc=((S.dayCloses||[]).filter(function(x){
    return repInRange(x.date)}));
L.hovF=(L.hov.filter(isFormalHandover));
}
function __fsc4335(L){
L.rows=(L.hov.map(function(x){return [x.date,x.time||"",
     (x.from||"")+" → "+(x.to||""),x.orders||0,x.dinePaid!=null?x.dinePaid:"",x.fastPaid!=null?x.fastPaid:"",x.paid||0,
     x.cashAmt||0,x.diff||0,isFormalHandover(x)?"交班":"只保存记录（未交班）"]})
    .concat(L.dc.map(function(x){var sn=x.snapshot||{};var ch=sn.channels||{};
     var _dd=dayCloseDiff(x.date);
     return [x.date,"","",sn.orders||0,ch.dine?ch.dine.paid:"",ch.fast?ch.fast.paid:"",
     sn.paid||0,sn.cashAmt||0,"",_dd?"日结锁定（⚠与重算差 "
      +(_dd.diffPaid>0?"+":"")+money(_dd.diffPaid)+"）"
      :(x.adjustedAt?"日结锁定（快照已同步）":"日结锁定")]})));
}
function __fsc4336(L){
return {__r:1,v:({cols:["日期","时间","交班人","订单数","堂食实收","快餐实收","合计实收","现金金额",
     "现金差额","类型"],rows:L.rows,
    total:["合计","","",L.hovF.reduce(function(a,x){
      return a+(x.orders||0)},0),L.hovF.reduce(function(a,x){
      return a+(x.dinePaid||0)},0),L.hovF.reduce(function(a,x){
      return a+(x.fastPaid||0)},0),L.hovF.reduce(function(a,x){
      return a+(x.paid||0)},0),L.hovF.reduce(function(a,x){
      return a+(x.cashAmt||0)},0),L.hovF.reduce(function(a,x){
      return a+(x.diff||0)},0),""],
    note:lockedDiffNote()+" 合计只计交班行，日结行单列防重复。"})}
}
function __fsc4340(L){
L._rf=(L.cur.filter(function(b){return b.refunded||(b.refundAmt||0)>0}));
L._retN=(0);L._retAmt=(0);
L.cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"){L._retN+=i.qty||1;L._retAmt+=(i.price||0)*(i.qty||1)}})});
L.rows=(L._rf.map(function(b){return [b.id,b.date,b.label,b.method||"",
     b.refundAmt||b.paid||0]}));
L.rows.push(["退菜合计（份数/金额，已含在退款金额内不重复计）","","",L._retN,decRound(L._retAmt,2)]);
L.rows.push(["退单（作废）单数/金额","","",L.voided.length,
     decRound(L._sum(L.voided,function(b){
       return b.voidedAmt!=null?b.voidedAmt:(b.refundAmt||b.paid||0)}),2)]);
}
function __fsc4341(L){
return {__r:1,v:({cols:["单号","日期","桌台","支付方式","退款金额"],rows:L.rows,
    total:["退款合计（不重复计退菜，作废单列）","","","",
     decRound(L._sum(L._rf,function(b){return b.refundAmt||b.paid||0}),2)],
    note:(L._rf.length?"":"期内暂无整单退款；")
     +"退菜金额已含在各单退款金额内，只作明细不加总；作废金额取退单金额单列。"})}
}
function __fsc4345(L){
L._disc=(L._sum(L.cur,function(b){
     return (b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)}));
L._giftN=(0);L._giftAmt=(0);
L.cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(isGiftItem(i)){L._giftN+=i.qty||1;L._giftAmt+=(i.price||0)*(i.qty||1)}})});
}
function __fsc4346(L){
L.rows=([["整单折扣让利",L._disc+L._sum(L.cur,function(b){return b.discAmt||0})],
    ["优惠券抵扣",L._sum(L.cur,function(b){return b.coupon||0})],
    ["活动抵扣",L._sum(L.cur,function(b){return b.promoOff||0})],
    ["会员活动抵扣",L._sum(L.cur,function(b){
      return b.memberPromoOff||b.memberPromoAmt||0})],
    ["会员价让利",L._sum(L.cur,function(b){return b.memberSave||0})],
    ["积分抵扣",L._sum(L.cur,function(b){return b.pointsAmt||0})],
    ["抹零",L._sum(L.cur,function(b){return b.roundOff||0})],
    ["赠菜（"+L._giftN+"份）",L._giftAmt],
    ["免单金额",L._sum(L.cur.filter(function(b){return /免单/.test(b.method||"")}),
      function(b){return b.subtotal||b.payable||0})]]
    .map(function(r){return [r[0],decRound(r[1],2)]}));
return {__r:1,v:({cols:["优惠科目","金额"],rows:L.rows,
    total:["优惠合计",decRound(L._sum(L.rows,function(r){return r[1]}),2)],
    note:"活动抵扣(promoOff)与会员活动分开单列，各行按分四舍五入；赠菜/免单为原价口径，未登记优惠不计。"})}
}
function __fsc4350(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
L.ds=(repDishAgg(L.cur));
L.itemRev=(L.ds.reduce(function(a,d){return a+d.rev},0));
L.itemCost=(L.ds.reduce(function(a,d){return a+d.cost},0));
L.led=((S.stockLedger||[]).filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))}));
L.lossAmt=(L.led.filter(function(x){return x.type==="损耗"})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0));
L.purchAmt=(L.led.filter(function(x){return /入库/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0));
if(L.sub==="利润表"){
   L._credNew=(L.cur.reduce(function(a,b){return a+creditAmtOf(b)},0));
   L.rows=([["菜品原价销售额",L.itemRev,L.itemRev?100:0],
    ["挂账新增（应收，不计实收）",L._credNew,L.itemRev?L._credNew/L.itemRev*100:0],
    ["会员余额消费",L.cur.reduce(function(a,b){return a+(b.balUsed||0)},0),0],
    ["食材成本",L.itemCost,L.itemRev?L.itemCost/L.itemRev*100:0],
    ["毛利（原价−成本）",L.itemRev-L.itemCost,
     L.itemRev?(L.itemRev-L.itemCost)/L.itemRev*100:0],
    ["优惠等差额（实收−原价）",L.rev-L.itemRev,L.itemRev?(L.rev-L.itemRev)/L.itemRev*100:0],
    ["实收营业额",L.rev,L.itemRev?L.rev/L.itemRev*100:0],
    ["库存损耗",L.lossAmt,L.itemRev?L.lossAmt/L.itemRev*100:0],
    ["利润测算（实收−成本−损耗）",L.rev-L.itemCost-L.lossAmt,
     L.itemRev?(L.rev-L.itemCost-L.lossAmt)/L.itemRev*100:0]]);
   return {__r:1,v:({cols:["科目","金额","占原价销售额占比"],rows:L.rows,total:false,
    note:"实收不含挂账未收；利润测算未含房租、人工、水电"})}}
}
function __fsc4351(L){
if(L.sub==="现金流量表"||L.sub==="现金流"){var __fshs4310=[__fsc4306,__fsc4307,__fsc4308],__fso4309=null;for(var __fsi4311=0;__fsi4311<__fshs4310.length;__fsi4311++){__fso4309=__fshs4310[__fsi4311](L);if(__fso4309)break}if(__fso4309){if(__fso4309.__r)return __fso4309;}}
if(L.sub==="支付对账"||L.sub==="支付汇总"){var __fshs4332=[__fsc4330],__fso4331=null;for(var __fsi4333=0;__fsi4333<__fshs4332.length;__fsi4333++){__fso4331=__fshs4332[__fsi4333](L);if(__fso4331)break}if(__fso4331){if(__fso4331.__r)return __fso4331;}}
}
function __fsc4352(L){
if(L.sub==="应收挂账"){
   creditNormalizeBills();
   L._cb=((S.bills||[]).filter(function(b){
     return !b.voided&&creditAmtOf(b)>0}));
   L.rows=(L._cb.map(function(b){var _od=creditOverdueDays(b);
     return [b.id,b.date,b.label,b.sign||"",
     b.method,creditAmtOf(b),b.creditPaid||0,creditOwedOf(b),
     creditDueOf(b)||"—",_od>0?"逾期"+_od+"天":"未逾期",
     b.creditSettled?"已结清":"未结清"]}));
   L._reps=((S.creditPayments||[]).filter(function(r){
     return repInRange(r.bizDate||r.date)}));
   return {__r:1,v:({cols:["单号","日期","桌台","签单单位","结账方式","挂账金额","已还款","未结清应收","还款日","逾期","状态"],
    rows:L.rows,total:["合计","","","","",
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0),
     L.rows.reduce(function(a,r){return a+r[7]},0),"","",""],
    note:"挂账是应收不计实收；期内还款 "+L._reps.length+" 笔 "
     +money(L._reps.reduce(function(a,r){return a+(r.amount||0)},0))
     +" 已计入还款日实收。未结清在账单详情点「挂账还款」落账。"})}}
}
function __fsc4353(L){
if(L.sub==="日结交班"){var __fshs4338=[__fsc4334,__fsc4335,__fsc4336],__fso4337=null;for(var __fsi4339=0;__fsi4339<__fshs4338.length;__fsi4339++){__fso4337=__fshs4338[__fsi4339](L);if(__fso4337)break}if(__fso4337){if(__fso4337.__r)return __fso4337;}}
L._sum=(function(list,f){return list.reduce(function(a,x){return a+f(x)},0)});
L._ops=((S.ops&&S.ops.cfg)||{});
if(L.sub==="应付账款"){
   L.rows=(supplierRecon().filter(function(r){
     return r.bought>0||r.pending>0||r.refundDue>0})
    .map(function(r){return [r.s.name,r.n,r.bought,r.paid,
     Math.max(0,r.owe),r.refundDue||0,r.pending||0]})
    .sort(function(a,b){return b[4]-a[4]}));
   return {__r:1,v:({cols:["供应商","到货单数","应付金额","已付","未付","待供应商退款","待到货单"],rows:L.rows,
    total:["合计",L._sum(L.rows,function(r){return r[1]}),
     L._sum(L.rows,function(r){return r[2]}),L._sum(L.rows,function(r){return r[3]}),
     L._sum(L.rows,function(r){return r[4]}),L._sum(L.rows,function(r){return r[5]}),
     L._sum(L.rows,function(r){return r[6]})],
    note:L.rows.length?"与库存供应商对账同源：应付=已到货实收金额，已付按采购单付款登记，未付=应付−已付（超付转待供应商退款单列）；累计未结清口径，不按筛选期截断。"
     :"暂无已到货采购应付数据。"})}}
}
function __fsc4354(L){
if(L.sub==="费用支出"){
   L._exp=(((S.stk2&&S.stk2.expenses)||[]).filter(function(x){
    return repInRange(String(x.date||x.time||"").slice(0,10))}));
   L._per=([["采购入库支出（筛选期）",decRound(L.purchAmt,2)],
    ["库存损耗（筛选期）",decRound(L.lossAmt,2)],
    ["报销登记（筛选期）",decRound(L._sum(L._exp,function(x){
      return Math.abs(x.amt||x.amount||0)}),2)]]);
   L._perSum=(decRound(L._sum(L._per,function(r){return r[1]}),2));
   L._mon=([["月房租（月度设置，不计入期间合计）",L._ops.rent||0],
    ["月人工（月度设置，不计入期间合计）",L._ops.labor||0],
    ["月食材成本（月度设置，不计入期间合计）",L._ops.food||0],
    ["月其他固定（月度设置，不计入期间合计）",L._ops.otherFixed||0]]);
   L._monSum=(decRound(L._sum(L._mon,function(r){return r[1]}),2));
   L.rows=(L._per.concat([["期间支出小计（筛选期）",L._perSum]])
    .concat(L._mon).concat([["月度固定设置小计（每月）",L._monSum]]));
   return {__r:1,v:({cols:["费用科目（期间口径）","金额"],rows:L.rows,
    total:["期间支出合计（筛选期）",L._perSum],
    note:"合计只含筛选期采购/损耗/报销；月房租/月人工/月食材/月其他是每月设置额，单列小计不与期间支出相加。未填科目为0 · 成本分析里填"})}}
}
function __fsc4355(L){
if(L.sub==="税费汇总"||L.sub==="发票汇总"){
   L._inv=(invoiceReportRecords());
   L._rate=((S.financeExtra&&S.financeExtra.taxRate!=null)?S.financeExtra.taxRate:6);
   if(L.sub==="发票汇总"){
    L.rows=(L._inv.map(function(r){return [r.billId,r.date,r.type,r.title||"",
     r.taxNo||"",r.amount||0,r.taxAmt||0,r.status||"",r.invoiceNo||"—"]}));
    return {__r:1,v:({cols:["单号","日期","类型","发票抬头","税号","开票金额","税额","状态","发票号"],rows:L.rows,
     total:["合计（净额）","","","","",L._sum(L.rows,function(r){return r[5]}),
      L._sum(L.rows,function(r){return r[6]}),"",""],
     note:L.rows.length?"一单一发票 · 红冲为负数":"期内暂无发票记录"})}}
   L._amt=(L._sum(L._inv,function(r){return r.amount||0}));
   L._tax=(L._sum(L._inv,function(r){return r.taxAmt||0}));
   return {__r:1,v:({cols:["科目","金额"],rows:[["期内实收营业额",L.rev],
    ["已开票金额",L._amt],["未开票金额",L.rev-L._amt],
    ["税率（设置）",L._rate+"%"],["已开票销项税测算",Math.round(L._tax*100)/100]],
    total:false,note:"税额为测算 · 以申报为准"})}}
}
function __fsc4356(L){
if(L.sub==="工资成本"){
   L._piece=((S.gap&&S.gap.piece)||[]);
   L.rows=([["月人工（成本三条线设置）",L._ops.labor||0],
    ["员工人数（成本三条线设置）",L._ops.staff||0],
    ["人均月人工",L._ops.staff?Math.round((L._ops.labor||0)/L._ops.staff*100)/100:0],
    ["计件薪酬登记合计",L._sum(L._piece,function(x){return (x.qty||0)*(x.rate||0)})],
    ["人工占实收占比",L.rev?(L._ops.labor||0)/L.rev*100:0]]);
   return {__r:1,v:({cols:["科目","数值"],rows:L.rows,total:false,
    note:(L._ops.labor?"":"月人工未填 · 暂无工资成本；")
     +"考勤工资见人员报表"})}}
}
function __fsc4357(L){
if(L.sub==="食材成本率"||L.sub==="毛利分析"||L.sub==="收入构成"){
   L._cm=({});
   L.ds.forEach(function(d){var k=d.cat||"其他";
    if(!L._cm[k])L._cm[k]={qty:0,rev:0,cost:0};
    L._cm[k].qty+=d.qty;L._cm[k].rev+=d.rev;L._cm[k].cost+=d.cost});
   L.rows=(Object.keys(L._cm).map(function(k){var c=L._cm[k];
     return L.sub==="收入构成"?[k,c.qty,c.rev,L.itemRev?c.rev/L.itemRev*100:0]
      :L.sub==="食材成本率"?[k,c.rev,c.cost,c.rev?c.cost/c.rev*100:0]
      :[k,c.qty,c.rev,c.cost,c.rev-c.cost,c.rev?(c.rev-c.cost)/c.rev*100:0]})
    .sort(function(a,b){return (L.sub==="食材成本率"?b[1]:b[2])-(L.sub==="食材成本率"?a[1]:a[2])}));
   if(L.sub==="收入构成")return {__r:1,v:({cols:["菜品分类","销量","销售额","收入占比"],
    rows:L.rows,total:["合计",L._sum(L.rows,function(r){return r[1]}),
     L._sum(L.rows,function(r){return r[2]}),100],
    note:L.rows.length?"":"期内暂无销售数据。"})}
   if(L.sub==="食材成本率")return {__r:1,v:({cols:["菜品分类","销售额","食材成本","食材成本率"],
    rows:L.rows,total:["合计",L.itemRev,L.itemCost,L.itemRev?L.itemCost/L.itemRev*100:0],
    note:"参考线35%–40%"})}
   return {__r:1,v:({cols:["菜品分类","销量","销售额","成本金额","毛利金额","毛利率"],
    rows:L.rows,total:["合计",L._sum(L.rows,function(r){return r[1]}),L.itemRev,L.itemCost,
     L.itemRev-L.itemCost,L.itemRev?(L.itemRev-L.itemCost)/L.itemRev*100:0],
    note:L.rows.length?"":"期内暂无销售数据。"})}}
if(L.sub==="退款汇总"){var __fshs4343=[__fsc4340,__fsc4341],__fso4342=null;for(var __fsi4344=0;__fsi4344<__fshs4343.length;__fsi4344++){__fso4342=__fshs4343[__fsi4344](L);if(__fso4342)break}if(__fso4342){if(__fso4342.__r)return __fso4342;}}
}
function __fsc4358(L){
if(L.sub==="优惠汇总"){var __fshs4348=[__fsc4345,__fsc4346],__fso4347=null;for(var __fsi4349=0;__fsi4349<__fshs4348.length;__fsi4349++){__fso4347=__fshs4348[__fsi4349](L);if(__fso4347)break}if(__fso4347){if(__fso4347.__r)return __fso4347;}}
}
function __fsc4359(L){
if(L.sub==="储值负债"){
   L._bal=(L._sum(S.members||[],function(m){return m.balance||0}));
   L._gift=(L._sum(S.members||[],function(m){return m.giftBalance||0}));
   L._pts=(L._sum(S.members||[],function(m){return m.points||0}));
   L._cpn=(L._sum(S.coupons||[],function(c){return (c.stock||0)*(c.amount||0)}));
   L._dep=(L._sum((S.reservations||[]).filter(function(r){
     return r.depositStatus==="已收"}),function(r){return r.deposit||0}));
   L.rows=([["会员储值余额（含赠送）",L._bal],["其中赠送余额",L._gift],
    ["其中本金余额",Math.max(0,L._bal-L._gift)],
    ["积分余额（分，不折现）",L._pts+" 分"],
    ["预订押金已收未抵扣",L._dep]]);
   return {__r:1,v:({cols:["负债科目","金额"],rows:L.rows,
    total:["负债合计",L._bal+L._dep],
    note:"赠送是余额子集不重复计；未发券不是负债；积分不折现。当前时点余额。"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repFinanceTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4350,__fsc4351,__fsc4352,__fsc4353,__fsc4354,__fsc4355,__fsc4356,__fsc4357,__fsc4358,__fsc4359];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4283(L){
L.ln=function ln(re){return L.logs.filter(function(l){
      return re.test(l.act+" "+l.detail)}).length};
}
function __fsc4284(L){
L.mine=(L.__up.cur.filter(function(b){return b.waiter===L.name}));
L.amt=(L.mine.reduce(function(a,b){return a+(b.paid||0)},0));
L.ppl=(L.mine.reduce(function(a,b){return a+(b.people||0)},0));
L.wineQty=(0);L.wineAmt=(0);L.ret=(0);L.gift=(0);
L.mine.forEach(function(b){(b.items||[]).forEach(function(i){
     var d=dishById(i.dishId)
      ||S.dishes.filter(function(x){return x.name===i.name})[0];
     if(d&&/酒|饮品/.test(d.cat||"")&&i.status!=="returned"){
      L.wineQty+=i.qty;L.wineAmt+=i.price*i.qty}
     if(i.status==="returned")L.ret+=i.qty;
     if(isGiftItem(i))L.gift+=i.qty})});
L.areas=({});
L.mine.forEach(function(b){
     var t=S.tables.filter(function(x){return x.name===b.label})[0];
     if(t)L.areas[t.area]=1});
L.logs=(logsAll().filter(function(l){
     return (l.detail||"").indexOf(L.name)>=0}));
L.term=(ensureTerminals().filter(function(t){
      return t.person===L.name})[0]);
}
function __fsc4285(L){
L.att=((L.__up.c2.attend||[]).filter(function(a){
      return repInRange(a.date)
       &&(L.__up.c2.people||[]).some(function(p){
         return p.id===a.personId&&p.name===L.name})}));
L.hov2=(handoversAll().filter(function(x){
      return repInRange(x.date)&&isFormalHandover(x)
       &&(x.from===L.name||x.to===L.name)}));
return {__r:1,v:([L.name,L.mine.length,L.ppl,L.amt,L.wineQty,L.wineAmt,
     L.mine.length?L.amt/L.mine.length:0,L.ppl?L.amt/L.ppl:0,
     Object.keys(L.areas).join("、")||"—",
     L.ret,L.gift,L.mine.filter(function(b){return !(b.paid>0)}).length,
     L.ln(/反结账/),L.mine.filter(function(b){return b.refunded}).length,
     L.ln(/催菜/),L.ln(/投诉/),
     L.att.length,L.hov2.length,
     L.term?(L.term.status==="offline"?"离线":"在线"):"—",
     L.amt])}
}
function __fsd4282(Lup,__this,__args,name){var L={__up:Lup,__this:__this,__args:__args};L.name=name;var __hs=[__fsc4283,__fsc4284,__fsc4285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4281(L){return (function (name){return __fsd4282(L,this,arguments,name)})}
function __fsp4280(L){return ((Object.keys(L.names)).map(__fsp4281(L)))}
function __fsc4286(L){
L.names=({});
L.cur.forEach(function(b){if(b.waiter)L.names[b.waiter]=1});
ensureTerminals().forEach(function(t){
    if(t.role!=="客人扫码")L.names[t.person]=1});
L.c2=((typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]});
L.rows=(__fsp4280(L).sort((function(a,b){return b[3]-a[3]})));
L.rows=L.rows.map(function(r,i){return [i+1].concat(r.slice(0,19))});
return {__r:1,v:({cols:["排名","服务员","开台桌数","服务人数","点单加菜金额",
     "推销酒水份数","推销酒水金额","客单价","人均","服务区域",
     "退菜份数","赠菜份数","免单数","反结账经手","退款经手",
     "催菜记录","投诉记录","考勤天数","交班次数","终端状态"],
    rows:L.rows,
    total:["合计","",L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0),"","","",
     L.rows.reduce(function(a,r){return a+r[10]},0),
     L.rows.reduce(function(a,r){return a+r[11]},0),
     L.rows.reduce(function(a,r){return a+r[12]},0),
     L.rows.reduce(function(a,r){return a+r[13]},0),
     L.rows.reduce(function(a,r){return a+r[14]},0),
     L.rows.reduce(function(a,r){return a+r[15]},0),
     L.rows.reduce(function(a,r){return a+r[16]},0),"","",""],
    note:"办会员/储值提成、预订接待带位、团购核销发票、错单漏单、好评、排班迟到请假加班、工资提成、培训考核、离职交接：系统暂无经手人记录的项目不编造，有记录后在此汇总；折扣让利见营业报表优惠科目。"})}
}
function __fsc4290(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
if(L.sub==="考勤报表"){
   L.c=((typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]});
   L.att=((L.c.attend||[]).filter(function(a){return repInRange(a.date)}));
   L.rows=((L.c.people||[]).map(function(p){
    var mine=L.att.filter(function(a){return a.personId===p.id});
    var hours=mine.reduce(function(a,x){
     if(x.in&&x.out){
      var i1=x.in.split(":"),o1=x.out.split(":");
      return a+Math.max(0,(+o1[0]*60+ +o1[1]-(+i1[0]*60+ +i1[1]))/60)}
     return a},0);
    return [p.name,p.store||"",p.title||"",mine.length,
     mine.filter(function(x){return x.out}).length,
     Math.round(hours*10)/10]}));
   return {__r:1,v:({cols:["姓名","门店","职务","打卡天数","完整打卡","工时(小时)"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+r[3]},0),L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0)]})}}
}
function __fsc4291(L){
if(L.sub==="服务员综合报表"||L.sub==="服务员排行"){var __fshs4288=[__fsc4286],__fso4287=null;for(var __fsi4289=0;__fsi4289<__fshs4288.length;__fsi4289++){__fso4287=__fshs4288[__fsi4289](L);if(__fso4287)break}if(__fso4287){if(__fso4287.__r)return __fso4287;}}
if(L.sub==="服务员绩效")return {__r:1,v:(L.aggTable(function(b){
   return b.waiter||"未记录"},"服务员"))}
if(L.sub==="收银绩效")return {__r:1,v:(L.aggTable(function(b){
   return b.cashier||"未记录"},"收银员"))}
}
function __fsc4292(L){
if(L.sub==="交班记录"){
   L.hov=(handoversAll().filter(function(x){
    return repInRange(x.date)}));
   L.hovF2=(L.hov.filter(isFormalHandover));
   return {__r:1,v:({cols:["日期","时间","交班人","接班人","订单数","实收金额",
     "现金金额","现金差额"],
    rows:L.hov.map(function(x){return [x.date,x.time||"",x.from||"",
     (x.to||"")+(isFormalHandover(x)?"":"（只保存记录，未交班）"),
     x.orders||0,x.paid||0,x.cashAmt||0,x.diff||0]}),
    total:["合计（正式交班）","","","",L.hovF2.reduce(function(a,x){
      return a+(x.orders||0)},0),L.hovF2.reduce(function(a,x){
      return a+(x.paid||0)},0),L.hovF2.reduce(function(a,x){
      return a+(x.cashAmt||0)},0),L.hovF2.reduce(function(a,x){
      return a+(x.diff||0)},0)]})}}
}
function __fsc4293(L){
if(L.sub==="操作日志")return {__r:1,v:(repBuildTable("biz","操作日志报表"))}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repStaffTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4290,__fsc4291,__fsc4292,__fsc4293];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4278(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
L._rbx=(bizRepExtra(L.sub,L.cur,L.voided,L.rev));
if(L._rbx)return {__r:1,v:(L._rbx)}
L.rs=(resScope(S.reservations,"sales").filter(function(r){return repInRange(r.date)}));
if(L.sub==="预订报表")L.sub="预订明细";
if(L.sub==="预订明细"){
   return {__r:1,v:({cols:["日期","时间","姓名","人数","桌台","状态","押金金额","备注"],
    rows:L.rs.slice().sort(function(a,b){
      return (b.date+b.time)<(a.date+a.time)?-1:1})
     .map(function(r){return [r.date,r.time,r.name,r.people,r.table,
      r.status,r.deposit||0,r.note||""]}),
    total:["合计","",L.rs.length+" 单",L.rs.reduce(function(a,r){
      return a+(r.people||0)},0),"","",L.rs.reduce(function(a,r){
      return a+(r.deposit||0)},0),""]})}}
if(L.sub==="到店率")return {__r:1,v:(repBuildTable("biz","预订到店率"))}
if(L.sub==="等位报表")return {__r:1,v:(repBuildTable("biz","等位"))}
}
function __fsc4279(L){
if(L.sub==="预点菜"){
   L.rows=([]);
   L.rs.forEach(function(r){
    (r.preItems||r.items||[]).forEach(function(i){
     L.rows.push([r.date,r.name,r.table,i.name,i.qty||1,
      (i.price||0)*(i.qty||1)])})});
   return {__r:1,v:({cols:["日期","预订人","桌台","菜品","数量","金额"],rows:L.rows,
    total:["合计","","","",L.rows.reduce(function(a,r){
      return a+(r[4]||0)},0),L.rows.reduce(function(a,r){
      return a+(r[5]||0)},0)],
    note:L.rows.length?"":"期内预订暂无预点菜记录。"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repReserveTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4278,__fsc4279];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4276(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
ensureDelivery();
L.orders=(S.delivery.orders.filter(function(o){
   return repInRange(o.date)}));
L.done=(L.orders.filter(function(o){
   return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0}));
if(L.sub==="外卖汇总"||L.sub==="平台对比"){
   L.m=({});
   L.orders.forEach(function(o){
    var k=dlPlatformName(o.platform);
    if(!L.m[k])L.m[k]={n:0,done:0,amt:0,refund:0,rej:0};
    L.m[k].n++;
    if(L.done.indexOf(o)>=0){L.m[k].done++;L.m[k].amt+=dlOrderTotal(o)}
    L.m[k].refund+=o.refundAmt||0;
    if(o.status==="已拒单")L.m[k].rej++});
   L.tot=(L.done.reduce(function(a,o){return a+dlOrderTotal(o)},0));
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.m[k].done,L.m[k].amt,L.tot?L.m[k].amt/L.tot*100:0,
     L.m[k].done?L.m[k].amt/L.m[k].done:0,L.m[k].refund,L.m[k].rej]})
    .sort(function(a,b){return b[3]-a[3]}));
   return {__r:1,v:({cols:["平台","订单数","有效单","外卖金额","占比","客单价",
     "退款金额","拒单数"],rows:L.rows,
    total:["合计",L.orders.length,L.done.length,L.tot,L.tot?100:0,
     L.done.length?L.tot/L.done.length:0,L.rows.reduce(function(a,r){
      return a+r[6]},0),L.rows.reduce(function(a,r){return a+r[7]},0)]})}}
if(L.sub==="外卖菜品"){
   L.m=({});
   L.done.forEach(function(o){(o.items||[]).forEach(function(i){
    if(!L.m[i.name])L.m[i.name]={qty:0,amt:0};
    L.m[i.name].qty+=i.qty;L.m[i.name].amt+=i.price*i.qty})});
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].qty,L.m[k].amt]}).sort(function(a,b){return b[2]-a[2]}));
   return {__r:1,v:({cols:["菜品","销量","销售额"],rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),
     L.rows.reduce(function(a,r){return a+r[2]},0)]})}}
}
function __fsc4277(L){
if(L.sub==="退款拒单"){
   L.rows=(L.orders.filter(function(o){
     return (o.refundAmt||0)>0||o.status==="已拒单"
      ||o.status==="已取消"})
    .map(function(o){return [o.no||o.id,o.date,
     dlPlatformName(o.platform),o.status,dlOrderTotal(o),
     o.refundAmt||0]}));
   return {__r:1,v:({cols:["单号","日期","平台","状态","订单金额","退款金额"],
    rows:L.rows,total:["合计","","","",L.rows.reduce(function(a,r){
      return a+r[4]},0),L.rows.reduce(function(a,r){return a+r[5]},0)]})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repDeliveryTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4276,__fsc4277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4274(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
ensureMarketingCfg();
if(L.sub==="活动效果"){
   L.rows=((S.promos||[]).map(function(p){
    return [p.name,p.type,p.channel||"",p.on?"进行中":"已停用",
     p.views||0,p.claimed||0,p.used||0,p.revenue||0,
     p.budget||0]})
    .sort(function(a,b){return b[7]-a[7]}));
   return {__r:1,v:({cols:["活动","类型","渠道","状态","曝光","领取","核销/使用",
     "带动营收","预算金额"],rows:L.rows,
    total:["合计","","","",L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0),
     L.rows.reduce(function(a,r){return a+r[7]},0),
     L.rows.reduce(function(a,r){return a+r[8]},0)]})}}
}
function __fsc4275(L){
if(L.sub==="优惠券"){
   L.rows=((S.coupons||[]).map(function(c){
    return [c.name,c.type,c.amount||c.value||0,c.issued||0,
     c.used||0,c.stock||0,
     c.issued?(c.used||0)/c.issued*100:0]}));
   return {__r:1,v:({cols:["优惠券","类型","面额金额","发放","已用","库存","核销率"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+r[3]},0),L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),0]})}}
if(L.sub==="团购核销")return {__r:1,v:(repBuildTable("biz","团购核销"))}
if(L.sub==="渠道效果"){
   L.rows=((S.groupChannels||[]).map(function(c){
    return [c.name,c.on?"已开通":"未开通",c.rate||0]}));
   return {__r:1,v:({cols:["团购渠道","状态","佣金率%"],rows:L.rows,total:null,
    note:"渠道核销明细见团购核销报表。"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repMarketingTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4274,__fsc4275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4240(L){
L.gsum=function gsum(l,f){return l.reduce(function(a,x){return a+f(x)},0)};
L.gstate=function gstate(x){return (typeof storeState==="function")?storeState(x):(x.status||"active")};
L.gstateName=function gstateName(x){var v=L.gstate(x);return v==="active"?"营业中":v==="expired"?"已到期":"已停用"};
}
function __fsc4241(L){
L._gcur=(L.tag(L.cur,function(b){return b.method}));
(S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    if(dataPayF&&r.method!==dataPayF)return;
    if(dataCtxF){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
     if(((_ob&&_ob.ctx)||"table")!==dataCtxF)return}
    L._gcur.push({paid:r.amount||0,_k:r.method||"其他"})});
L._gt=(repAggRows(L._gcur,L.tag(L.prev,function(b){return b.method}),
    L.tag(L.yoy,function(b){return b.method}),"支付方式"));
L._gt.note="挂账还款已按还款方式计入本期实收，与财务支付汇总同口径；上期/去年同期为账单口径。"+L.gnote;
return {__r:1,v:(L._gt)}
}
function __fsc4245(L){
L.mb=(L.cur.filter(function(b){return b.memberPhone}));
L.lv=({});
(S.members||[]).forEach(function(x){
    L.lv[x.level||"未分级"]=(L.lv[x.level||"未分级"]||0)+1});
}
function __fsc4246(L){
L.rows=([["集团会员总数",(S.members||[]).length],
    ["本期会员订单",L.mb.length],
    ["本期会员营收",L.gsum(L.mb,function(b){return b.paid||0})],
    ["会员营收占比",L.rev?L.gsum(L.mb,function(b){return b.paid||0})/L.rev*100:0],
    ["储值余额合计",L.gsum(S.members||[],function(x){return x.balance||0})],
    ["赠送余额合计",L.gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分合计",L.gsum(S.members||[],function(x){return x.points||0})]]
    .concat(Object.keys(L.lv).map(function(k){return ["等级 · "+k,L.lv[k]+" 人"]})));
return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}
}
function __fsc4250(L){
L.led=(allMemberLedger().filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))}));
}
function __fsc4251(L){
L.rows=([["储值余额（含赠送）",L.gsum(S.members||[],function(x){return x.balance||0})],
    ["其中赠送余额",L.gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分余额（分）",L.gsum(S.members||[],function(x){return x.points||0})],
    ["本期充值",L.gsum(L.led.filter(function(x){return x.type==="储值"||x.type==="开卡费"}),
      function(x){return x.amount||0})],
    ["本期余额抵扣",L.gsum(L.cur,function(b){return b.balUsed||0})],
    ["本期积分抵扣",L.gsum(L.cur,function(b){return b.pointsAmt||0})],
    ["本期券抵扣",L.gsum(L.cur,function(b){return b.coupon||0})]]);
return {__r:1,v:({cols:["负债/核销科目","金额"],rows:L.rows,
    total:["储值负债合计（含赠送）",L.rows[0][1]],note:"赠送是余额子集不重复计。"+L.gnote})}
}
function __fsc4255(L){
L.inv=(S.inventory||[]);
L.rows=(L.inv.map(function(x){
    return [x.name,x.cat||x.category||"",x.qty||0,x.unit||"",x.warn||0,
     (x.qty||0)*(x.cost||0),(x.qty||0)<=(x.warn||0)?"低库存":"正常"]})
    .sort(function(a,b){return b[5]-a[5]}));
return {__r:1,v:({cols:["原料","分类","现存数量","单位","预警线","库存金额","状态"],
    rows:L.rows,total:["合计",L.inv.length+" 种","","","",
     L.gsum(L.rows,function(r){return r[5]}),
     L.inv.filter(function(x){return (x.qty||0)<=(x.warn||0)}).length+" 项低库存"],
    note:L.gnote})}
}
function __fsc4259(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
L.stores=(S.storeAccounts||[]);
L.gc=((typeof grpCtx==="function")?grpCtx():{g:null,own:L.stores});
L.own=((L.gc.own&&L.gc.own.length)?L.gc.own:L.stores);
L.curStore=(L.stores.filter(function(x){return x.id===S.currentStoreId})[0]||null);
L.curName=(L.curStore?(L.curStore.storeName||L.curStore.name||"本店"):(S.store.name||"本店"));
L.gnote=("本机当前门店「"+L.curName+"」为真数据；其他门店账单不在本机，集团云端汇总未接通，不编造其他门店数字。");
L.people=(L.gsum(L.cur,function(b){return b.people||0}));
L.ds=(repDishAgg(L.cur));
L.dishRev=(L.gsum(L.ds,function(d){return d.rev}));L.dishCost=(L.gsum(L.ds,function(d){return d.cost}));
if(L.sub==="门店对比"){
   L.rows=(L.own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",x.merchantId||"",x.groupId?"集团门店":"单店",
     L.gstateName(x),x.expire||"",isCur?L.rev:"—",isCur?L.cur.length:"—",
     isCur?(L.cur.length?L.rev/L.cur.length:0):"—",isCur?L.people:"—"]}));
   return {__r:1,v:({cols:["门店","商户ID","类型","状态","到期日","本期营业额","本期订单","客单价","就餐人数"],
    rows:L.rows,total:["合计",L.own.length+" 家","","","",L.rev,L.cur.length,
     L.cur.length?L.rev/L.cur.length:0,L.people],note:L.gnote})}}
}
function __fsc4260(L){
if(L.sub==="集团汇总"){
   L.rows=([["旗下门店",L.own.length+" 家"],["营业中门店",
     L.own.filter(function(x){return L.gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",L.rev],["本店本期订单",L.cur.length],
    ["本店客单价",L.cur.length?L.rev/L.cur.length:0],["本店就餐人数",L.people],
    ["本店人均",L.people?L.rev/L.people:0],
    ["集团会员（本机）",(S.members||[]).length+" 人"],
    ["储值余额（本机）",L.gsum(S.members||[],function(m){return m.balance||0})],
    ["积分（本机）",L.gsum(S.members||[],function(m){return m.points||0})],
    ["统一菜单菜品",(S.dishes||[]).length+" 道"],
    ["库存原料",(S.inventory||[]).length+" 种"],
    ["进行中活动",(S.promos||[]).filter(function(x){return x.on}).length+" 个"]]);
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
if(L.sub==="门店排行"){
   L.rows=(L.own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",L.gstateName(x),isCur?L.cur.length:"—",
     isCur?L.rev:"—",isCur?(L.cur.length?L.rev/L.cur.length:0):"—",
     isCur?100:"—"]}).sort(function(a,b){
      return (typeof b[3]==="number"?b[3]:-1)-(typeof a[3]==="number"?a[3]:-1)}));
   L.rows=L.rows.map(function(r,i){return [i+1].concat(r)});
   return {__r:1,v:({cols:["排名","门店","状态","订单数","营业额","客单价","营收占比"],
    rows:L.rows,total:["合计",L.own.length+" 家","",L.cur.length,L.rev,
     L.cur.length?L.rev/L.cur.length:0,L.rev?100:0],note:L.gnote})}}
}
function __fsc4261(L){
if(L.sub==="门店营业趋势"){
   L.t=(L.aggTable(function(b){return billBizDate(b)},"日期"));
   L.t.rows.sort(function(a,b){return a[0]<b[0]?1:-1});
   L.t.note=L.gnote;return {__r:1,v:(L.t)}}
if(L.sub==="同比环比"){
   function met(l){var r=L.gsum(l,function(b){return b.paid||0});
    return [r,l.length,l.length?r/l.length:0,
     L.gsum(l,function(b){return b.people||0})]}
   L.cm=(met(L.cur));L.pm=(met(L.prev));L.ym=(met(L.yoy));
   L.names=(["营业额","订单数","客单价","就餐人数"]);
   L.rows=(L.names.map(function(n,i){
    return [n,L.cm[i],L.pm[i],L.pm[i]?(L.cm[i]-L.pm[i])/L.pm[i]*100:0,
     L.ym[i],L.ym[i]?(L.cm[i]-L.ym[i])/L.ym[i]*100:0]}));
   return {__r:1,v:({cols:["指标","本期","上期","环比","去年同期","同比"],
    rows:L.rows,total:null,note:L.gnote})}}
if(L.sub==="区域业态汇总"){
   L.m=({});
   L.own.forEach(function(x){
    var k=(x.city||x.area||"未填区域")+" · "+(x.mode||x.type||"未填业态");
    if(!L.m[k])L.m[k]={n:0,on:0,cur:false};
    L.m[k].n++;if(L.gstate(x)==="active")L.m[k].on++;
    if(x.id===S.currentStoreId)L.m[k].cur=true});
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.m[k].on,L.m[k].cur?L.rev:"—",L.m[k].cur?L.cur.length:"—"]}));
   return {__r:1,v:({cols:["区域 · 业态","门店数","营业中","本期营业额","本期订单"],
    rows:L.rows,total:["合计",L.own.length,
     L.own.filter(function(x){return L.gstate(x)==="active"}).length,L.rev,L.cur.length],
    note:"门店未填城市/业态时归入未填；"+L.gnote})}}
}
function __fsc4262(L){
if(L.sub==="渠道汇总")return {__r:1,v:(repBuildTable("biz","渠道占比"))}
if(L.sub==="支付汇总"){var __fshs4243=[__fsc4241],__fso4242=null;for(var __fsi4244=0;__fsi4244<__fshs4243.length;__fsi4244++){__fso4242=__fshs4243[__fsi4244](L);if(__fso4242)break}if(__fso4242){if(__fso4242.__r)return __fso4242;}}
if(L.sub==="菜品销售汇总")return {__r:1,v:(repBuildTable("biz","菜品排行"))}
if(L.sub==="分类毛利汇总")return {__r:1,v:(repBuildTable("biz","分类销售"))}
if(L.sub==="档口出品汇总")return {__r:1,v:(repBuildTable("biz","档口出品"))}
}
function __fsc4263(L){
if(L.sub==="会员汇总"){var __fshs4248=[__fsc4245,__fsc4246],__fso4247=null;for(var __fsi4249=0;__fsi4249<__fshs4248.length;__fsi4249++){__fso4247=__fshs4248[__fsi4249](L);if(__fso4247)break}if(__fso4247){if(__fso4247.__r)return __fso4247;}}
if(L.sub==="储值积分负债"){var __fshs4253=[__fsc4250,__fsc4251],__fso4252=null;for(var __fsi4254=0;__fsi4254<__fshs4253.length;__fsi4254++){__fso4252=__fshs4253[__fsi4254](L);if(__fso4252)break}if(__fso4252){if(__fso4252.__r)return __fso4252;}}
}
function __fsc4264(L){
if(L.sub==="优惠券汇总"){
   L.rows=((S.coupons||[]).map(function(x){
    return [x.name,x.type||"",x.amount||x.value||0,x.issued||0,x.used||0,
     x.stock||0,x.issued?(x.used||0)/x.issued*100:0,
     (typeof grpItemSel==="function"&&L.gc.g)?grpItemSel(L.gc,x).length+" 家":"—"]}));
   return {__r:1,v:({cols:["优惠券","类型","面额金额","发放","已用","库存","核销率","适用门店"],
    rows:L.rows,total:["合计","","",L.gsum(L.rows,function(r){return r[3]}),
     L.gsum(L.rows,function(r){return r[4]}),L.gsum(L.rows,function(r){return r[5]}),0,""],
    note:L.gnote})}}
}
function __fsc4265(L){
if(L.sub==="营销活动汇总"){
   L.rows=((S.promos||[]).map(function(x){
    return [x.name,x.type||"",x.channel||"",x.on?"进行中":"已停用",
     x.used||0,x.revenue||0,x.budget||0,
     (typeof grpItemSel==="function"&&L.gc.g)?grpItemSel(L.gc,x).length+" 家":"—"]})
    .sort(function(a,b){return b[5]-a[5]}));
   return {__r:1,v:({cols:["活动","类型","渠道","状态","核销/使用","带动营收","预算金额","适用门店"],
    rows:L.rows,total:["合计","","","",L.gsum(L.rows,function(r){return r[4]}),
     L.gsum(L.rows,function(r){return r[5]}),L.gsum(L.rows,function(r){return r[6]}),""],
    note:L.gnote})}}
}
function __fsc4266(L){
if(L.sub==="库存汇总"){var __fshs4257=[__fsc4255],__fso4256=null;for(var __fsi4258=0;__fsi4258<__fshs4257.length;__fsi4258++){__fso4256=__fshs4257[__fsi4258](L);if(__fso4256)break}if(__fso4256){if(__fso4256.__r)return __fso4256;}}
}
function __fsc4267(L){
if(L.sub==="采购供应链汇总"){
   L.po=(S.purchaseOrders||[]);
   L.so=((S.supply&&S.supply.orders)||[]);
   L.rows=([["采购单总数",L.po.length],
    ["待到货采购",L.po.filter(function(x){return x.status==="待到货"}).length],
    ["供应商数",(S.suppliers||[]).length],
    ["供应链订单",L.so.length],
    ["供应链在途",L.so.filter(function(x){
      return x.status!=="已签收"&&x.status!=="已取消"}).length],
    ["库存总值",L.gsum(S.inventory||[],function(x){
      return (x.qty||0)*(x.cost||0)})],
    ["低库存原料",(S.inventory||[]).filter(function(x){
      return (x.qty||0)<=(x.warn||0)}).length]]);
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
}
function __fsc4268(L){
if(L.sub==="人员考勤汇总"){
   L.cc=((typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]});
   L.hq=((L.gc.g?L.gc.g.name:"集团")+"总部");
   L.ppl=((L.cc.people||[]).filter(function(x){
    return x.store===L.hq||L.own.some(function(o){
      return (o.storeName||o.name)===x.store})}));
   L.att=((L.cc.attend||[]).filter(function(a){return repInRange(a.date)}));
   L.byStore=({});
   L.ppl.forEach(function(x){
    var k=x.store||"未分门店";
    if(!L.byStore[k])L.byStore[k]={n:0,admin:0,on:0,att:0};
    L.byStore[k].n++;if(x.admin)L.byStore[k].admin++;
    if(x.online)L.byStore[k].on++;
    L.byStore[k].att+=L.att.filter(function(a){
      return a.personId===x.id}).length});
   L.rows=(Object.keys(L.byStore).map(function(k){
    return [k,L.byStore[k].n,L.byStore[k].admin,L.byStore[k].on,L.byStore[k].att]}));
   return {__r:1,v:({cols:["门店/总部","人数","管理员","在线","本期打卡天数"],
    rows:L.rows,total:["合计",L.ppl.length,
     L.gsum(L.rows,function(r){return r[2]}),L.gsum(L.rows,function(r){return r[3]}),
     L.gsum(L.rows,function(r){return r[4]})],note:L.gnote})}}
}
function __fsc4269(L){
if(L.sub==="预订等位汇总"){
   L.rs=((S.reservations||[]).filter(function(r){return repInRange(r.date)}));
   L.wq=(S.waitCall||[]);
   L.rows=([["本期预订",L.rs.length],
    ["已到店",L.rs.filter(function(r){return r.status==="已到店"}).length],
    ["已取消",L.rs.filter(function(r){return r.status==="已取消"}).length],
    ["预订人数",L.gsum(L.rs,function(r){return r.people||0})],
    ["到店率",L.rs.length?L.rs.filter(function(r){
      return r.status==="已到店"}).length/L.rs.length*100:0],
    ["等位等待中",L.wq.filter(function(q){return q.status==="waiting"}).length],
    ["等位已叫号",L.wq.filter(function(q){return q.status==="called"}).length],
    ["等位已入座",L.wq.filter(function(q){return q.status==="seated"}).length]]);
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
if(L.sub==="外卖汇总")return {__r:1,v:(repBuildTable("delivery","外卖汇总"))}
}
function __fsc4270(L){
if(L.sub==="财务汇总"){
   L.led2=((S.stockLedger||[]).filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))}));
   L.loss=(L.gsum(L.led2.filter(function(x){return x.type==="损耗"}),
    function(x){return Math.abs(x.amt||0)}));
   L.rows=([["菜品原价销售额",L.dishRev],["食材成本",L.dishCost],
    ["毛利（原价−成本）",L.dishRev-L.dishCost],
    ["毛利率",L.dishRev?(L.dishRev-L.dishCost)/L.dishRev*100:0],
    ["优惠等差额（实收−原价）",L.rev-L.dishRev],["实收营业额",L.rev],
    ["库存损耗",L.loss],["利润测算（实收−成本−损耗）",L.rev-L.dishCost-L.loss],
    ["现金收款",L.gsum(L.cur.filter(function(b){return b.method==="现金"}),
      function(b){return b.paid||0})],
    ["线上/刷卡收款",L.gsum(L.cur.filter(function(b){
      return /微信|支付宝|云闪付|刷卡|组合/.test(b.method||"")}),
      function(b){return b.paid||0})],
    ["挂账应收（未结清）",L.gsum(L.cur,function(b){return creditOwedOf(b)})],
    ["挂账还款（期内）",L.gsum((S.creditPayments||[]).filter(function(r){
      return repInRange(r.bizDate||r.date)}),function(r){return r.amount||0})],
    ["退款金额",L.gsum(L.cur.filter(function(b){return b.refunded}),
      function(b){return b.paid||0})]]);
   return {__r:1,v:({cols:["科目","金额"],rows:L.rows,total:null,
    note:"利润测算未含房租人工水电；"+L.gnote})}}
if(L.sub==="异常审计汇总")return {__r:1,v:(repBuildTable("biz","异常审计"))}
}
function __fsc4271(L){
if(L.sub==="门店状态到期"){
   L.rows=(L.own.map(function(x){
    var left="—";
    if(x.expire){left=Math.round(
      (new Date(x.expire+"T12:00:00")-new Date(today()+"T12:00:00"))/86400000)}
    return [x.storeName||x.name||"",L.gstateName(x),x.expire||"",left,
     x.phone||""]}).sort(function(a,b){
      return (typeof a[3]==="number"?a[3]:99999)
       -(typeof b[3]==="number"?b[3]:99999)}));
   return {__r:1,v:({cols:["门店","状态","到期日","剩余天数","账号手机"],rows:L.rows,
    total:["合计",L.own.length+" 家","",
     L.rows.filter(function(r){return typeof r[3]==="number"&&r[3]<=30}).length
      +" 家30天内到期",""],note:L.gnote})}}
if(L.sub==="统一设置覆盖"){
   L.defs=((typeof GRP_SYNC_DEFS!=="undefined")?GRP_SYNC_DEFS:[]);
   L.rows=(L.defs.map(function(d){
    var sel=(typeof grpSyncSel==="function"&&L.gc.g)?grpSyncSel(L.gc,d[0]):[];
    return [d[1],(L.gc.sy&&L.gc.sy[d[0]])?"已开启":"未开启",
     sel.length,L.own.length,L.own.length?sel.length/L.own.length*100:0,
     L.own.filter(function(x){return sel.indexOf(x.id)>=0})
      .map(function(x){return x.storeName||x.name}).join("、")]}));
   return {__r:1,v:({cols:["统一设置","状态","已勾门店","旗下门店","覆盖率","适用门店"],
    rows:L.rows,total:null,note:L.gnote})}}
}
function __fsc4272(L){
if(L.sub==="菜谱菜单覆盖"){
   L.cats=({});(S.dishes||[]).forEach(function(d){
    L.cats[d.cat||"其他"]=(L.cats[d.cat||"其他"]||0)+1});
   L.rows=([["统一菜单菜品",(S.dishes||[]).length],
    ["菜单分类",Object.keys(L.cats).length],
    ["已沽清",(S.dishes||[]).filter(function(d){return d.soldout}).length],
    ["集团菜谱",(S.recipes||[]).length],
    ["菜谱原料项",L.gsum(S.recipes||[],function(r){
      return (r.items||[]).length})]]
    .concat(Object.keys(L.cats).map(function(k){
      return ["分类 · "+k,L.cats[k]+" 道"]})));
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
}
function __fsc4273(L){
if(L.sub==="集团经营诊断"){
   L.low=((S.inventory||[]).filter(function(x){
    return (x.qty||0)<=(x.warn||0)}));
   L.rows=([["旗下门店",L.own.length+" 家，营业中 "
      +L.own.filter(function(x){return L.gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",L.rev],["本店客单价",L.cur.length?L.rev/L.cur.length:0],
    ["本店毛利率",L.dishRev?(L.dishRev-L.dishCost)/L.dishRev*100:0],
    ["会员营收占比",L.rev?L.gsum(L.cur.filter(function(b){return b.memberPhone}),
      function(b){return b.paid||0})/L.rev*100:0],
    ["低库存预警",L.low.length+" 项"
      +(L.low.length?"："+L.low.slice(0,5).map(function(x){return x.name}).join("、"):"")],
    ["已沽清菜品",(S.dishes||[]).filter(function(d){
      return d.soldout}).length+" 道"],
    ["30天内到期门店",L.own.filter(function(x){
      return x.expire&&Math.round((new Date(x.expire+"T12:00:00")
       -new Date(today()+"T12:00:00"))/86400000)<=30}).length+" 家"],
    ["待到货采购",(S.purchaseOrders||[]).filter(function(x){
      return x.status==="待到货"}).length+" 单"]]);
   return {__r:1,v:({cols:["诊断指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repGroupTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4240,__fsc4259,__fsc4260,__fsc4261,__fsc4262,__fsc4263,__fsc4264,__fsc4265,__fsc4266,__fsc4267,__fsc4268,__fsc4269,__fsc4270,__fsc4271,__fsc4272,__fsc4273];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
