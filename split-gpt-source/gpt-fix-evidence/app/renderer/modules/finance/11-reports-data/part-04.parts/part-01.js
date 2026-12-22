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
