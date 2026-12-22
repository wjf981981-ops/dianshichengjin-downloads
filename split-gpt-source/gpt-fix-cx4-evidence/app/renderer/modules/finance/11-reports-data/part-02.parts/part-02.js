function __fsc280(L){
L.rows=(L.cur.filter(function(b){
     return (b.serviceFee||0)>0||(b.tablewareFee||0)>0
      ||(b.items||[]).some(function(i){
        return i.tableware||i.name==="餐具"})})
    .map(function(b){
     var ware=(b.tablewareFee||0)+(b.items||[])
      .filter(function(i){return i.tableware||i.name==="餐具"})
      .reduce(function(a,i){return a+i.price*i.qty},0);
     return [b.id,b.date,b.label,b.people||0,b.serviceFee||0,ware,
      (b.serviceFee||0)+ware]}));
}
function __fsc281(L){
return {__r:1,v:({cols:["单号","日期","桌台","人数","服务费","餐具费","费用合计"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+(r[3]||0)},0),L.rows.reduce(function(a,r){
      return a+(r[4]||0)},0),L.rows.reduce(function(a,r){
      return a+(r[5]||0)},0),L.rows.reduce(function(a,r){
      return a+(r[6]||0)},0)]})}
}
function __fsc285(L){
L.rows=(S.tables.filter(function(t){
     return t.status==="busy"&&!t.link})
    .map(function(t){return [t.name,t.area,t.people||0,t.openedAt||"",
     (t.order||[]).length,orderTotal(t.order),t.deposit||0,t.waiter||""]}));
L.holds=(S.holds.map(function(hd,hi){return [hd.label||("挂单 "+(hi+1)+(hd.time?" "+hd.time:"")),
     hd.fast?"快餐":"堂食",0,hd.time||"", (hd.items||[]).length,
     orderTotal(hd.items||[]),hd.deposit||0,""]}));
L.rows=L.rows.concat(L.holds);
}
function __fsc286(L){
return {__r:1,v:({cols:["桌台/挂单","区域","人数","开台时间","菜品数","待结金额","押金金额","服务员"],
    rows:L.rows,total:["合计","",L.rows.reduce(function(a,r){
      return a+(r[2]||0)},0),"","",L.rows.reduce(function(a,r){
      return a+(r[5]||0)},0),L.rows.reduce(function(a,r){
      return a+(r[6]||0)},0),""]})}
}
function __fsc290(L){
L._ret=(0);L._retAmt=(0);L._gift=(0);L._giftAmt=(0);
L.cur.concat(L.voided).forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"){L._ret+=i.qty;L._retAmt+=i.price*i.qty}
    if(isGiftItem(i)){L._gift+=i.qty;L._giftAmt+=i.price*i.qty}})});
L._disc=(L.cur.reduce(function(a,b){return a+(b.discountAmt||0)
     +(b.couponAmt||0)+(b.promoAmt||0)+(b.pointsAmt||0)+(b.roundAmt||0)},0));
L._free=(L.cur.filter(function(b){return b.method==="免单"}));
L._logN=(function(re){return logsAll().filter(function(l){
     return re.test((l.act||"")+(l.detail||""))}).length});
}
function __fsc291(L){
L._rows=([["退菜",L._ret+" 份",L._retAmt,"账单菜品状态"],
    ["赠菜",L._gift+" 份",L._giftAmt,"账单菜品状态"],
    ["折扣/券/活动/积分/抹零让利",L.cur.length+" 单",L._disc,"结账让利合计"],
    ["免单",L._free.length+" 单",L._free.reduce(function(a,b){
      return a+(b.payable||b.total||0)},0),"免单账单"],
    ["退单",L.voided.length+" 单",L.voided.reduce(function(a,b){
      return a+(b.paid||0)},0),"已作废账单"],
    ["反结账",L._logN(/反结账/)+" 次",0,"操作日志"],
    ["改价",L._logN(/改价/)+" 次",0,"操作日志"],
    ["真支付退款",L.cur.filter(function(b){return b.refunded}).length+" 单",
     L.cur.filter(function(b){return b.refunded}).reduce(function(a,b){
      return a+(b.paid||0)},0),"原路退款账单"]]);
return {__r:1,v:({cols:["异常项目","数量","金额","口径"],rows:L._rows,
    total:["合计","",L._rows.reduce(function(a,r){return a+(r[2]||0)},0),""],
    note:"防跑冒滴漏：退菜、赠菜、让利、免单、退单、反结账、改价、退款集中看，金额为账单口径。"})}
}
function __fsc295(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
L._bx=(bizRepExtra(L.sub,L.cur,L.voided,L.rev));
if(L._bx)return {__r:1,v:(L._bx)}
if(L.sub==="营业时段汇总"){
   L.shifts=(marketList().filter(function(m){return m.on})
    .map(function(m){return m.name}).concat(["其他时段"]));
   function shiftOf(b){return marketNameForBill(b)}
   L.rows=(L.shifts.map(function(sn){
    var list=L.cur.filter(function(b){return shiftOf(b)===sn});
    var amt=list.reduce(function(a,b){return a+(b.paid||0)},0);
    var ppl=list.reduce(function(a,b){return a+(b.people||0)},0);
    return [sn,list.length,amt,L.rev?amt/L.rev*100:0,
     list.length?amt/list.length:0,ppl,ppl?amt/ppl:0]}));
   return {__r:1,v:({cols:["市别","订单数","营业额","占比","客单价","就餐人数","人均"],
    rows:L.rows,total:["合计",L.cur.length,L.rev,L.rev?100:0,
     L.cur.length?L.rev/L.cur.length:0,L.rows.reduce(function(a,r){
      return a+r[5]},0),(function(){var pp=L.rows.reduce(function(a,r){return a+r[5]},0);return pp?L.rev/pp:0})()]})}}
}
function __fsc296(L){
if(L.sub==="单品时段"||L.sub==="桌台时段"){
   L.shifts2=(marketList().filter(function(m){return m.on})
    .map(function(m){return m.name}).concat(["其他时段"]));
   function shiftOf2(b){return marketNameForBill(b)}
   L.m=({});
   L.cur.forEach(function(b){
    var sn=shiftOf2(b);
    if(L.sub==="桌台时段"){
     var k=b.label;
     if(!L.m[k])L.m[k]={};if(!L.m[k][sn])L.m[k][sn]={n:0,amt:0};
     L.m[k][sn].n++;L.m[k][sn].amt+=b.paid||0}
    else (b.items||[]).forEach(function(i){
     if(i.status==="returned"||isGiftItem(i))return;
     if(!L.m[i.name])L.m[i.name]={};
     if(!L.m[i.name][sn])L.m[i.name][sn]={n:0,amt:0};
     L.m[i.name][sn].n+=i.qty;L.m[i.name][sn].amt+=i.price*i.qty})});
   L.rows=(Object.keys(L.m).map(function(k){
    var cells=L.shifts2.map(function(sn){
     var x=L.m[k][sn];return x?x.n+" / "+money(x.amt):"—"});
    var tn=L.shifts2.reduce(function(a,sn){
     return a+(L.m[k][sn]?L.m[k][sn].n:0)},0);
    var ta=L.shifts2.reduce(function(a,sn){
     return a+(L.m[k][sn]?L.m[k][sn].amt:0)},0);
    return [k].concat(cells).concat([tn,ta])})
    .sort(function(a,b){return b[b.length-1]-a[a.length-1]}));
   return {__r:1,v:({cols:[L.sub==="桌台时段"?"桌台":"单品"].concat(L.shifts2)
     .concat([L.sub==="桌台时段"?"总单数":"总销量","总金额"]),
    rows:L.rows,total:["合计"].concat(L.shifts2.map(function(){return ""}))
     .concat([L.rows.reduce(function(a,r){return a+r[r.length-2]},0),
      L.rows.reduce(function(a,r){return a+r[r.length-1]},0)]),
    note:"每格为数量 / 金额。"})}}
}
function __fsc297(L){
if(L.sub==="支付渠道手续费"){
   L.rate=((S.payCfg&&S.payCfg.rate)||0);
   L.t=(L.aggTable(function(b){return b.method},"支付渠道"));
   L.t.cols=["支付渠道","笔数","金额","占比","客单价","费率","手续费金额"];
   L.t.rows=L.t.rows.map(function(r){
    var isOnline=/微信|支付宝|云闪付|刷卡|组合/.test(r[0]);
    var rr=isOnline?L.rate:0;
    return [r[0],r[1],r[2],r[3],r[4],rr?rr+"‰":"0",
     r[2]*(rr/1000)]});
   L.t.total=["合计",L.cur.length,L.rev,100,L.cur.length?L.rev/L.cur.length:0,"",
    L.t.rows.reduce(function(a,r){return a+r[6]},0)];
   L.t.note="费率取支付设置当前费率（千分之"+L.rate+"），现金等线下方式不计手续费。";
   return {__r:1,v:(L.t)}}
if(L.sub==="储值券积分核销明细"){var __fshs241=[__fsc239],__fso240=null;for(var __fsi242=0;__fsi242<__fshs241.length;__fsi242++){__fso240=__fshs241[__fsi242](L);if(__fso240)break}if(__fso240){if(__fso240.__r)return __fso240;}}
}
function __fsc298(L){
if(L.sub==="预付押金流水"){var __fshs247=[__fsc243,__fsc244,__fsc245],__fso246=null;for(var __fsi248=0;__fsi248<__fshs247.length;__fsi248++){__fso246=__fshs247[__fsi248](L);if(__fso246)break}if(__fso246){if(__fso246.__r)return __fso246;}}
if(L.sub==="开票税额"){
   L.inv=(invoiceReportRecords());
   L.rows=(L.inv.map(function(r){return [r.billId,r.date,r.type,r.amount||0,
     r.taxAmt||0,r.taxRate||0,r.title||"",r.taxNo||"",r.status||""]}));
   return {__r:1,v:({cols:["单号","日期","类型","开票金额","税额","税率%","发票抬头","税号","状态"],
    rows:L.rows,total:["合计（净额）","","",L.rows.reduce(function(a,r){
      return a+r[3]},0),L.rows.reduce(function(a,r){return a+r[4]},0),
     0,"","",""],
    note:"按发票记录含税金额和设置税率倒算，红冲为负数；实际以税务申报为准。"})}}
}
function __fsc299(L){
if(L.sub==="异常账单"){var __fshs255=[__fsc253],__fso254=null;for(var __fsi256=0;__fsi256<__fshs255.length;__fsi256++){__fso254=__fshs255[__fsi256](L);if(__fso254)break}if(__fso254){if(__fso254.__r)return __fso254;}}
if(L.sub==="营业综合指标"){var __fshs272=[__fsc269,__fsc270],__fso271=null;for(var __fsi273=0;__fsi273<__fshs272.length;__fsi273++){__fso271=__fshs272[__fsi273](L);if(__fso271)break}if(__fso271){if(__fso271.__r)return __fso271;}}
}
function __fsc300(L){
if(L.sub==="当前营业数据"){
   L.busy=(S.tables.filter(function(t){return t.status==="busy"}));
   L.rows=([["今日营业额",S.bills.filter(function(b){
      return !b.voided&&billBizDate(b)===today()})
     .reduce(function(a,b){return a+billGross(b)},0)],
    ["今日订单",S.bills.filter(function(b){
      return !b.voided&&billBizDate(b)===today()}).length],
    ["营业中桌台",L.busy.length],["空闲桌台",
     S.tables.filter(function(t){return t.status==="free"}).length],
    ["已预订桌台",S.tables.filter(function(t){
      return t.status==="reserved"}).length],
    ["在店人数",L.busy.reduce(function(a,t){return a+(t.people||0)},0)],
    ["在店待结金额",L.busy.reduce(function(a,t){
      return a+(t.link?0:orderTotal(t.order))},0)],
    ["挂单",S.holds.length],["等位",
     (S.waitCall||[]).filter(function(q){
      return q.status==="waiting"||q.status==="called"}).length]]);
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,
    note:"实时数据，刷新页面更新。"})}}
}
function __fsc301(L){
if(L.sub==="账单查询"||L.sub==="收银明细"){
   L.rows=(L.cur.slice().sort(function(a,b){
     return (b.date+b.time)<(a.date+a.time)?-1:1}).slice(0,200)
    .map(function(b){return [b.id,b.date,b.time,b.label,
     b.ctx==="fast"?"快餐/自提":b.ctx==="hold"?"挂单":"堂食",
     b.people||0,(b.items||[]).length,b.subtotal||0,b.paid||0,
     b.method,b.cashier||"",b.waiter||"",b.memberName||"散客"]}));
   return {__r:1,v:({cols:["单号","日期","时间","桌台/渠道","类型","人数","菜品数",
     "原价金额","实收金额","支付方式","收银员","服务员","会员"],
    rows:L.rows,total:["合计","","","","",L.cur.reduce(function(a,b){
      return a+(b.people||0)},0),"",
     L.cur.reduce(function(a,b){return a+(b.subtotal||0)},0),L.rev,"","","",""],
    note:"最多200单"})}}
}
function __fsc302(L){
if(L.sub==="收银汇总")return {__r:1,v:(L.aggTable(function(b){return b.cashier||"未记录"},"收银员"))}
if(L.sub==="综合营业日报"||L.sub==="日报"){
   L.t=(L.aggTable(function(b){return billBizDate(b)},"日期"));
   /* 已锁日全退后重算为0也要留行, 与日结快照(已同步)三处对账 */
   (S.dayCloses||[]).forEach(function(x){
    if(repInRange(x.date)&&!L.t.rows.some(function(r){return r[0]===x.date}))
     L.t.rows.push([x.date,0,0,0,0,0,0,0,0])});
   L.t.rows.sort(function(a,b){return a[0]<b[0]?1:-1});
   L.t.note=lockedDiffNote();return {__r:1,v:(L.t)}}
if(L.sub==="周报"){
   return {__r:1,v:(L.aggTable(function(b){var d=new Date(billBizDate(b)+"T12:00:00");
    d.setDate(d.getDate()-((d.getDay()+6)%7));
    return dateStr(d)+" 当周"},"周（周一）"))}}
if(L.sub==="月报"){L._mt=(L.aggTable(function(b){
    return billBizDate(b).slice(0,7)},"月份"));
   (S.dayCloses||[]).forEach(function(x){var _m=x.date.slice(0,7);
    if(repInRange(x.date)&&!L._mt.rows.some(function(r){return r[0]===_m}))
     L._mt.rows.push([_m,0,0,0,0,0,0,0,0])});
   L._mt.note=lockedDiffNote();return {__r:1,v:(L._mt)}}
}
function __fsc303(L){
if(L.sub==="年报")return {__r:1,v:(L.aggTable(function(b){return billBizDate(b).slice(0,4)+"年"},"年份"))}
if(L.sub==="时段报表")return {__r:1,v:(L.aggTable(function(b){
   return (b.time||"").slice(0,2)+":00"},"时段"))}
if(L.sub==="市别报表")return {__r:1,v:(L.aggTable(function(b){
   return marketNameForBill(b)},"市别"))}
}
function __fsc304(L){
if(L.sub==="营收科目"){
   L.itemsRev=(0);L.ware=(0);
   L.cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    if(i.tableware||i.name==="餐具")L.ware+=i.price*i.qty;
    else L.itemsRev+=i.price*i.qty})});
   L.rows=([["菜品收入",L.itemsRev],["餐具费收入",L.ware],
    ["服务费",L.cur.reduce(function(a,b){return a+(b.serviceFee||0)},0)],
    ["打包费",L.cur.reduce(function(a,b){return a+(b.packFee||0)},0)],
    ["配送费",L.cur.reduce(function(a,b){return a+(b.deliveryFee||0)},0)],
    ["税费",L.cur.reduce(function(a,b){return a+(b.taxFee||0)},0)],
    ["其他费用",L.cur.reduce(function(a,b){return a+(b.otherFee||0)},0)],
    ["小费",L.cur.reduce(function(a,b){return a+(b.tipFee||0)},0)]]
    .map(function(r){return [r[0],r[1],L.rev?r[1]/L.rev*100:0]}));
   return {__r:1,v:({cols:["营收科目","金额","占实收占比"],rows:L.rows,
    total:["实收合计",L.rev,100]})}}
}
function __fsc305(L){
if(L.sub==="结账科目")return {__r:1,v:(L.aggTable(function(b){return b.method},"结账方式"))}
if(L.sub==="优惠科目"){
   L.rows=([["整单折扣",L.cur.reduce(function(a,b){
      return a+(b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)},0)],
    ["优惠券抵扣",L.cur.reduce(function(a,b){return a+(b.coupon||0)},0)],
    ["活动抵扣",L.cur.reduce(function(a,b){return a+(b.promoOff||0)},0)],
    ["会员活动抵扣",L.cur.reduce(function(a,b){
      return a+(b.memberPromoOff||0)},0)],
    ["积分抵扣",L.cur.reduce(function(a,b){return a+(b.pointsAmt||0)},0)],
    ["会员价让利",L.cur.reduce(function(a,b){return a+(b.memberSave||0)},0)],
    ["抹零",L.cur.reduce(function(a,b){return a+(b.roundOff||0)},0)],
    ["赠菜",L.cur.reduce(function(a,b){return a+(b.items||[])
      .filter(function(i){return isGiftItem(i)})
      .reduce(function(x,i){return x+i.price*i.qty},0)},0)],
    ["退菜",L.cur.reduce(function(a,b){return a+(b.items||[])
      .filter(function(i){return i.status==="returned"})
      .reduce(function(x,i){return x+i.price*i.qty},0)},0)],
    ["免单/零元单金额",0]]
    .map(function(r){return [r[0],r[1],L.rev?r[1]/L.rev*100:0]}));
   return {__r:1,v:({cols:["优惠科目","让利金额","占实收占比"],rows:L.rows,
    total:["让利合计",L.rows.reduce(function(a,r){return a+r[1]},0),L.rev?L.rows.reduce(function(a,r){return a+r[1]},0)/L.rev*100:0],
    note:"免单/零元单 "+L.cur.filter(function(b){return !(b.paid>0)}).length
     +" 单；反结账记录 "+logsAll().filter(function(l){
      return l.act==="反结账"}).length+" 次。"})}}
}
function __fsc306(L){
if(L.sub==="会员卡营收"){
   L.mb=(L.cur.filter(function(b){return b.memberPhone}));
   L.t=(repAggRows(L.tag(L.mb,function(b){return b.method}),
    L.tag(L.prev.filter(function(b){return b.memberPhone}),
     function(b){return b.method}),
    L.tag(L.yoy.filter(function(b){return b.memberPhone}),
     function(b){return b.method}),"支付方式"));
   L.t.note="会员订单 "+L.mb.length+" 单，占全部订单 "
    +(L.cur.length?(L.mb.length/L.cur.length*100).toFixed(1):0)
    +"%，会员余额抵扣 "+money(L.cur.reduce(function(a,b){
     return a+(b.balUsed||0)},0))+"。";
   return {__r:1,v:(L.t)}}
if(L.sub==="团购核销"){var __fshs278=[__fsc274,__fsc275,__fsc276],__fso277=null;for(var __fsi279=0;__fsi279<__fshs278.length;__fsi279++){__fso277=__fshs278[__fsi279](L);if(__fso277)break}if(__fso277){if(__fso277.__r)return __fso277;}}
}
function __fsc307(L){
if(L.sub==="发票"){
   L.inv=(invoiceReportRecords());
   L._net=(L.inv.reduce(function(a,r){return a+(r.amount||0)},0));
   return {__r:1,v:({cols:["单号","日期","类型","开票金额","税额","发票抬头","税号","状态","发票号"],
    rows:L.inv.map(function(r){return [r.billId,r.date,r.type,r.amount||0,
     r.taxAmt||0,r.title||"",r.taxNo||"",r.status||"",r.invoiceNo||"—"]}),
    total:["合计（净额）","","",L._net,
     L.inv.reduce(function(a,r){return a+(r.taxAmt||0)},0),"","","",""],
    note:"一单一发票，红冲为负数；共 "+L.inv.length+" 条记录，净额 "+money(L._net)+"。"})}}
}
function __fsc308(L){
if(L.sub==="押金签单挂账"){
   L.rows=(L.cur.filter(function(b){
     return (b.deposit||0)>0||b.sign||/签单|挂账/.test(b.method||"")})
    .map(function(b){return [b.id,b.date,b.label,b.deposit||0,
     b.sign||"",b.method,b.paid||0]}));
   L.busyDep=(S.tables.filter(function(t){return (t.deposit||0)>0})
    .map(function(t){return ["未结押金","",t.name,t.deposit,"","",""]}));
   L.rows=L.rows.concat(L.busyDep);
   return {__r:1,v:({cols:["单号","日期","桌台","押金金额","签单单位","结账方式","实收金额"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+(r[3]||0)},0),"","",L.rows.reduce(function(a,r){
      return a+(typeof r[6]==="number"?r[6]:0)},0)]})}}
}
function __fsc309(L){
if(L.sub==="抹零"){
   L.rb=(L.cur.filter(function(b){return (b.roundOff||0)!==0}));
   return {__r:1,v:({cols:["单号","日期","桌台","原价金额","抹零金额","实收金额","收银员"],
    rows:L.rb.map(function(b){return [b.id,b.date,b.label,b.subtotal||0,
     b.roundOff||0,b.paid||0,b.cashier||""]}),
    total:["合计","","",L.rb.reduce(function(a,b){
      return a+(b.subtotal||0)},0),L.rb.reduce(function(a,b){
      return a+(b.roundOff||0)},0),L.rb.reduce(function(a,b){
      return a+(b.paid||0)},0),""]})}}
}
function __fsc310(L){
if(L.sub==="服务费餐具费"){var __fshs283=[__fsc280,__fsc281],__fso282=null;for(var __fsi284=0;__fsi284<__fshs283.length;__fsi284++){__fso282=__fshs283[__fsi284](L);if(__fso282)break}if(__fso282){if(__fso282.__r)return __fso282;}}
if(L.sub==="未结账单"){var __fshs288=[__fsc285,__fsc286],__fso287=null;for(var __fsi289=0;__fsi289<__fshs288.length;__fsi289++){__fso287=__fshs288[__fsi289](L);if(__fso287)break}if(__fso287){if(__fso287.__r)return __fso287;}}
}
function __fsc311(L){
if(L.sub==="取消单"){
   return {__r:1,v:({cols:["单号","日期","时间","桌台","取消金额","支付方式","会员"],
    rows:L.voided.map(function(b){return [b.id,b.date,b.time,b.label,
     b.paid||0,b.method,b.memberName||"散客"]}),
    total:["合计","","","",L.voided.reduce(function(a,b){
      return a+(b.paid||0)},0),"",""],
    note:"退单共 "+L.voided.length+" 单。"})}}
if(L.sub==="异常审计"){var __fshs293=[__fsc290,__fsc291],__fso292=null;for(var __fsi294=0;__fsi294<__fshs293.length;__fsi294++){__fso292=__fshs293[__fsi294](L);if(__fso292)break}if(__fso292){if(__fso292.__r)return __fso292;}}
if(L.sub==="操作日志报表"){
   L.logs=(logsAll());
   return {__r:1,v:({cols:["时间","操作","详情"],
    rows:L.logs.map(function(l){return [l.t,l.act,l.detail]}),
    total:null,note:"全部操作日志（含归档），含反结账、退单、改价等。"})}}
if(L.sub==="桌台区域"){
   L.areaOf=({});S.tables.forEach(function(t){L.areaOf[t.name]=t.area});
   return {__r:1,v:(L.aggTable(function(b){
    return L.areaOf[b.label]||(b.ctx==="fast"?"快餐/自提":"其他")},"区域"))}}
}
function __fsc312(L){
if(L.sub==="桌台翻台"){
   L.span=(dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :Math.min(dataRange,3650));
   L.tm=(repAgg(L.tag(L.cur.filter(function(b){
     return (b.ctx||"table")==="table"}),function(b){return b.label}),
    function(b){return b._k}));
   L.rows=(S.tables.map(function(t){
    var x=L.tm[t.name]||{n:0,amt:0};
    var mine=L.cur.filter(function(b){return b.label===t.name
     &&(b.ctx||"table")==="table"});
    var ppl=mine.reduce(function(a,b){return a+(b.people||0)},0);
    var gross=decRound(mine.reduce(function(a,b){
      return a+billGross(b)},0),2);
    return [t.name,t.area,t.seats||0,x.n,gross,decRound(x.amt,2),
     L.span?x.n/L.span:0,ppl,x.n?decRound(x.amt/x.n,2):0]})
    .sort(function(a,b){return b[3]-a[3]}));
   return {__r:1,v:({cols:["桌台","区域","座位数","订单数","营业额（原价）","实收",
     "翻台率(次/天)","就餐人数","桌均实收"],rows:L.rows,
    total:["合计","",S.tables.reduce(function(a,t){
      return a+(t.seats||0)},0),L.rows.reduce(function(a,r){
      return a+r[3]},0),decRound(L.rows.reduce(function(a,r){
      return a+r[4]},0),2),decRound(L.rows.reduce(function(a,r){
      return a+r[5]},0),2),
     S.tables.length&&L.span?L.rows.reduce(function(a,r){
      return a+r[3]},0)/(S.tables.length*L.span):0,
     L.rows.reduce(function(a,r){return a+r[7]},0),0],
    note:"营业额=账单原价（菜品+费用），实收=实际收款，两列分开不混口径。"})}}
if(L.sub==="档口出品"){
   L.ds=(repDishAgg(L.cur));L.m=({});
   L.ds.forEach(function(d){
    if(!L.m[d.station])L.m[d.station]={n:0,qty:0,rev:0};
    L.m[d.station].n++;L.m[d.station].qty+=d.qty;L.m[d.station].rev+=d.rev});
   L.tot=(L.ds.reduce(function(a,d){return a+d.rev},0));
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.m[k].qty,L.m[k].rev,L.tot?L.m[k].rev/L.tot*100:0]})
    .sort(function(a,b){return b[3]-a[3]}));
   return {__r:1,v:({cols:["档口","菜品种数","出品份数","销售额","占比"],rows:L.rows,
    total:["合计","",L.rows.reduce(function(a,r){return a+r[2]},0),
     L.tot,100]})}}
}
function __fsc313(L){
if(L.sub==="口味做法"){
   L.m=({});
   L.cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    var note=(i.note||"").trim()||"无备注";
    note.split(/[，,、;；\/]/).forEach(function(part){
     part=part.trim();if(!part)return;
     if(!L.m[part])L.m[part]={n:0,qty:0,rev:0};
     L.m[part].n++;L.m[part].qty+=i.qty;L.m[part].rev+=i.price*i.qty})})});
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.m[k].qty,L.m[k].rev]})
    .sort(function(a,b){return b[2]-a[2]}));
   return {__r:1,v:({cols:["口味/做法备注","出现单次","份数","关联销售额"],rows:L.rows,
    total:null})}}
if(L.sub==="套餐"||L.sub==="称重"||L.sub==="临时菜"){
   L.ds=(repDishAgg(L.cur).filter(function(d){
    return L.sub==="套餐"?d.combo:L.sub==="称重"?d.weighed:d.temp}));
   L.rows=(L.ds.map(function(d){
    return [d.name,d.cat,d.qty,L.sub==="称重"?d.weight:d.rev,
     d.rev,d.cost,d.rev? (d.rev-d.cost)/d.rev*100:0]})
    .sort(function(a,b){return b[4]-a[4]}));
   return {__r:1,v:({cols:["菜品","分类","销量",L.sub==="称重"?"重量(斤)":"销售额",
     "销售额","成本金额","毛利率"],rows:L.rows,
    total:["合计","",L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+(typeof r[3]==="number"?r[3]:0)},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),0]})}}
if(L.sub==="沽清"){
   L.ds=(repDishAgg(L.cur));L.sold=({});
   L.ds.forEach(function(d){L.sold[d.name]=d});
   L.rows=(S.dishes.filter(function(d){return d.soldout})
    .map(function(d){var x=L.sold[d.name];
     return [d.name,d.cat,d.price,x?x.qty:0,x?x.rev:0,"已沽清"]}));
   return {__r:1,v:({cols:["菜品","分类","售价","期内销量","期内销售额","状态"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+r[3]},0),L.rows.reduce(function(a,r){return a+r[4]},0),""]})}}
}
function __fsc314(L){
if(L.sub==="等位"){
   L.wq=(S.waitCall||[]);
   return {__r:1,v:({cols:["号码","姓名","人数","预约时间","状态","取号时间"],
    rows:L.wq.map(function(q){return [q.num,q.name,q.people,q.time||"立即",
     q.status==="waiting"?"等待中":q.status==="called"?"已叫号"
      :q.status==="seated"?"已入座":"已取消",q.createdAt||""]}),
    total:["合计","",L.wq.reduce(function(a,q){return a+(q.people||0)},0),
     "","",""],
    note:"等待中 "+L.wq.filter(function(q){
      return q.status==="waiting"}).length+" 组，已叫号 "
     +L.wq.filter(function(q){return q.status==="called"}).length+" 组。"})}}
if(L.sub==="预订到店率"){
   L.rs=(resScope(S.reservations,"sales").filter(function(r){return repInRange(r.date)}));
   L.m=({});
   L.rs.forEach(function(r){
    var k=r.date;if(!L.m[k])L.m[k]={n:0,done:0,cancel:0,people:0};
    L.m[k].n++;L.m[k].people+=r.people||0;
    if(r.status==="已到店")L.m[k].done++;
    if(r.status==="已取消")L.m[k].cancel++});
   L.rows=(Object.keys(L.m).sort().reverse().map(function(k){
    var x=L.m[k];return [k,x.n,x.done,x.cancel,x.people,
     x.n?x.done/x.n*100:0]}));
   L.tn=(L.rs.length);L.td=(L.rs.filter(function(r){
     return r.status==="已到店"}).length);
   return {__r:1,v:({cols:["日期","预订数","已到店","已取消","预订人数","到店率"],
    rows:L.rows,total:["合计",L.tn,L.td,L.rs.filter(function(r){
      return r.status==="已取消"}).length,
     L.rs.reduce(function(a,r){return a+(r.people||0)},0),
     L.tn?L.td/L.tn*100:0]})}}
}
