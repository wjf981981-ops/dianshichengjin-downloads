/* split-deep2: modules/finance/11-reports-data.js 第592-1447行 (part 2/6), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsp101055(__fsL101050){return (__fsL101050.b.date||"")}
function __fsp101056(__fsL101050){return (__fsL101050.b.id||"")}
function __fsp101057(__fsL101050){return (__fsL101050.b.label||__fsL101050.b.table||__fsL101050.b.tableName||"")}
function __fsp101058(__fsL101050){return (__fsL101050.b.method||"")}
function __fsp101059(__fsL101050){return (__fsL101050.b.paid||0)}
function __fsp101060(__fsL101050){return ((__fsL101050.b.discAmt||0)+(__fsL101050.b.coupon||0)+(__fsL101050.b.promoOff||0)+(__fsL101050.b.memberPromoOff||0)+(__fsL101050.b.memberSave||0)+(__fsL101050.b.pointsAmt||0)+(__fsL101050.b.roundOff||0))}
function __fsp101054(__fsL101050){return ([__fsp101055(__fsL101050),__fsp101056(__fsL101050),__fsp101057(__fsL101050),__fsp101058(__fsL101050),__fsp101059(__fsL101050),__fsp101060(__fsL101050),(__fsL101050.b.voided?"已反结算":"正常")])}
function __fsc101061(__fsL101050){
return {__r:1,v:(__fsp101054(__fsL101050).concat((__fsL101050.__up.extra?__fsL101050.__up.extra(__fsL101050.b):[])))};
}
function __fsd101053(Lup,__this,__args,b){var __fsL101050={__up:Lup,__this:__this,__args:__args};__fsL101050.b=b;var __hs=[__fsc101061];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101050);if(__o&&__o.__r)return __o.v}}
function __fsp101052(__fsL101050){return (function (b){return __fsd101053(__fsL101050,this,arguments,b)})}
function __fsc101062(__fsL101050){
return {__r:1,v:((__fsL101050.list).map(__fsp101052(__fsL101050)))};
}
function __fsd101051(Lup,__this,__args,list,extra){var __fsL101050={__up:Lup,__this:__this,__args:__args};__fsL101050.list=list;__fsL101050.extra=extra;var __hs=[__fsc101062];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101050);if(__o&&__o.__r)return __o.v}}
function __fsc101063(__fsL101050){
__fsL101050.sum=function sum(rows,i){return rows.reduce(function(a,r){return a+(+r[i]||0)},0)};
__fsL101050.itemsOf=function itemsOf(list,st){var out=[];
  list.forEach(function(b){(b.items||[]).forEach(function(i){
   if(!st||i.status===st)out.push({b:b,i:i})})});return out};
__fsL101050.agg=function agg(pairs,keyFn,cols){
  var m={};pairs.forEach(function(p){var k=keyFn(p)||"其他";
   if(!m[k])m[k]={n:0,q:0,amt:0};m[k].n++;m[k].q+=p.i.qty||0;
   m[k].amt+=(p.i.price||0)*(p.i.qty||0)});
  var rows=Object.keys(m).map(function(k){
   return [k,m[k].n,m[k].q,m[k].amt]})
   .sort(function(a,b){return b[3]-a[3]});
  return {cols:cols,rows:rows,
   total:["累计",__fsL101050.sum(rows,1),__fsL101050.sum(rows,2),__fsL101050.sum(rows,3)]}};
__fsL101050.billRows=function billRows(list,extra){return __fsd101051(__fsL101050,this,arguments,list,extra)};
__fsL101050.billTable=function billTable(list){var rows=__fsL101050.billRows(list);
  return {cols:__fsL101050.billCols,rows:rows,
   total:["累计","","","",__fsL101050.sum(rows,4),__fsL101050.sum(rows,5),rows.length+" 单"]}};
}
function __fsc101066(__fsL101050){
__fsL101050.k=(__fsL101050.__up.sub==="厅面销售汇总表"?(__fsL101050.b.tableArea||__fsL101050.b.area||"厅面")
    :__fsL101050.__up.sub==="桌标日营业汇总"?((__fsL101050.b.date||"")+" "+(__fsL101050.b.label||__fsL101050.b.table||""))
    :(__fsL101050.b.label||__fsL101050.b.table||"散客"));
if(!__fsL101050.__up.m4[__fsL101050.k])__fsL101050.__up.m4[__fsL101050.k]={n:0,amt:0,cost:0};
__fsL101050.__up.m4[__fsL101050.k].n++;
__fsL101050.__up.m4[__fsL101050.k].amt+=__fsL101050.b.paid||0;
}
function __fsc101067(__fsL101050){
(__fsL101050.b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    var d=dishById(i.dishId)
     ||S.dishes.filter(function(x){return x.name===i.name})[0];
    __fsL101050.__up.m4[__fsL101050.k].cost+=((d&&d.cost!=null)?d.cost:(i.price||0)*0.35)
     *(i.qty||0)})
}
function __fsd101065(Lup,__this,__args,b){var __fsL101050={__up:Lup,__this:__this,__args:__args};__fsL101050.b=b;var __hs=[__fsc101066,__fsc101067];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101050);if(__o&&__o.__r)return __o.v}}
function __fsp101064(__fsL101050){return (function (b){return __fsd101065(__fsL101050,this,arguments,b)})}
function __fsc101068(__fsL101050){
__fsL101050.m4=({});
void((__fsL101050.cur).forEach(__fsp101064(__fsL101050)));
__fsL101050.rows5=(Object.keys(__fsL101050.m4).map(function(k){
   return [k,__fsL101050.m4[k].n,__fsL101050.m4[k].amt,__fsL101050.m4[k].cost,
    __fsL101050.m4[k].amt-__fsL101050.m4[k].cost,
    __fsL101050.m4[k].amt?(__fsL101050.m4[k].amt-__fsL101050.m4[k].cost)/__fsL101050.m4[k].amt*100:0]})
   .sort(function(a,b){return b[2]-a[2]}));
return {__r:1,v:({cols:[__fsL101050.sub==="厅面销售汇总表"?"厅面/区域"
     :__fsL101050.sub==="桌标日营业汇总"?"日期 桌标":"桌台",
    "订单数","消费金额","成本","毛利","毛利率%"],rows:__fsL101050.rows5,
   total:["累计",__fsL101050.sum(__fsL101050.rows5,1),__fsL101050.sum(__fsL101050.rows5,2),__fsL101050.sum(__fsL101050.rows5,3),
    __fsL101050.sum(__fsL101050.rows5,4),0]})};
}
function __fsc101070(__fsL101050){
__fsL101050.res=(resScope(S.reservations||[],"sales").slice());
}
function __fsc101071(__fsL101050){
if(__fsL101050.sub==="订金管理"){
   __fsL101050.rows9=(__fsL101050.res.map(function(r){
    return [r.date||"",r.name||"",r.phone||"",r.table||"",
     r.people||0,r.deposit||r.depositAmt||0,
     (r.depositStatus||"未收")+" · "+(r.status||"")]}));
   __fsL101050._held=(__fsL101050.res.filter(function(r){return r.depositStatus==="已收"})
    .reduce(function(a,r){return a+(r.deposit||r.depositAmt||0)},0));
   return {__r:1,v:({cols:["预订日期","客户","电话","桌台","人数",
     "订金金额","订金状态 · 预订状态"],rows:__fsL101050.rows9,
    total:["已收未抵扣订金（负债）","","","",__fsL101050.sum(__fsL101050.rows9,4),__fsL101050._held,
     __fsL101050.rows9.length+" 单"],
    note:"订金是负债不计营业额/实收；到店抵扣结账时才计入当日实收（订金抵扣单列），退订金冲负债。"})};}
}
function __fsc101072(__fsL101050){
if(__fsL101050.sub==="预点菜配菜表"){
   __fsL101050.rows10=([]);
   __fsL101050.res.forEach(function(r){(r.preItems||[]).forEach(function(i){
    __fsL101050.rows10.push([r.date||"",r.table||"",r.name||"",i.name,
     i.qty||0,(i.price||0)*(i.qty||0)])})});
   return {__r:1,v:({cols:["预订日期","桌台","客户","预点菜品","数量",
     "金额"],rows:__fsL101050.rows10,
    total:["累计","","","",__fsL101050.sum(__fsL101050.rows10,4),__fsL101050.sum(__fsL101050.rows10,5)]})};}
}
function __fsc101073(__fsL101050){
__fsL101050.keyFn=(__fsL101050.sub==="客户经理统计"
    ?function(r){return r.sales||"未分客户经理"}
    :__fsL101050.sub==="客户统计类型"
    ?function(r){return r.custType||r.type||"普通客户"}
    :/预订类型/.test(__fsL101050.sub)
    ?function(r){return r.resType||r.type||"电话预订"}
    :function(r){return r.status||"待到店"});
__fsL101050.m6=({});
__fsL101050.res.forEach(function(r){var k=__fsL101050.keyFn(r);
   if(!__fsL101050.m6[k])__fsL101050.m6[k]={n:0,ppl:0,dep:0};
   __fsL101050.m6[k].n++;__fsL101050.m6[k].ppl+=r.people||0;
   __fsL101050.m6[k].dep+=r.deposit||r.depositAmt||0});
__fsL101050.rows11=(Object.keys(__fsL101050.m6).map(function(k){
   return [k,__fsL101050.m6[k].n,__fsL101050.m6[k].ppl,__fsL101050.m6[k].dep]}));
return {__r:1,v:({cols:[__fsL101050.sub==="客户经理统计"?"客户经理"
     :__fsL101050.sub==="客户统计类型"?"客户类型"
     :/预订类型/.test(__fsL101050.sub)?"预订类型":"预订状态",
    "预订单数","人数","订金金额"],rows:__fsL101050.rows11,
   total:["累计",__fsL101050.sum(__fsL101050.rows11,1),__fsL101050.sum(__fsL101050.rows11,2),__fsL101050.sum(__fsL101050.rows11,3)]})};
}
function __fsc101075(__fsL101050){
__fsL101050.billCols=(["日期","单号","桌台","支付方式","实收金额","优惠金额","状态"]);
if(__fsL101050.sub==="营业审计表")return {__r:1,v:(__fsL101050.billTable(__fsL101050.cur.concat(__fsL101050.voided)))};
if(__fsL101050.sub==="营业明细查询"||__fsL101050.sub==="支付明细表")return {__r:1,v:(__fsL101050.billTable(__fsL101050.cur))};
if(__fsL101050.sub==="反结算明细表")return {__r:1,v:(__fsL101050.billTable(__fsL101050.voided))};
}
function __fsc101076(__fsL101050){
if(__fsL101050.sub==="班次审计表"){
  __fsL101050.m=({});__fsL101050.cur.forEach(function(b){
   var k=marketNameForBill(b)||"其他班次";
   if(!__fsL101050.m[k])__fsL101050.m[k]={n:0,amt:0,disc:0};
   __fsL101050.m[k].n++;__fsL101050.m[k].amt+=b.paid||0;
   __fsL101050.m[k].disc+=(b.discAmt||0)+(b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.memberSave||0)+(b.pointsAmt||0)+(b.roundOff||0)});
  __fsL101050.rows=(Object.keys(__fsL101050.m).map(function(k){
   return [k,__fsL101050.m[k].n,__fsL101050.m[k].amt,__fsL101050.m[k].disc]}));
  return {__r:1,v:({cols:["班次/市别","订单数","实收金额","优惠金额"],rows:__fsL101050.rows,
   total:["累计",__fsL101050.sum(__fsL101050.rows,1),__fsL101050.sum(__fsL101050.rows,2),__fsL101050.sum(__fsL101050.rows,3)]})};}
}
function __fsc101077(__fsL101050){
if(__fsL101050.sub==="反结算表"){
  __fsL101050.m2=({});__fsL101050.voided.forEach(function(b){var k=b.date||"";
   if(!__fsL101050.m2[k])__fsL101050.m2[k]={n:0,amt:0};__fsL101050.m2[k].n++;__fsL101050.m2[k].amt+=(b.voidedAmt!=null?b.voidedAmt:(b.refundAmt||b.paid||0))});
  __fsL101050.rows2=(Object.keys(__fsL101050.m2).sort().map(function(k){
   return [k,__fsL101050.m2[k].n,__fsL101050.m2[k].amt]}));
  return {__r:1,v:({cols:["日期","反结算单数","反结算金额"],rows:__fsL101050.rows2,
   total:["累计",__fsL101050.sum(__fsL101050.rows2,1),__fsL101050.sum(__fsL101050.rows2,2)]})};}
if(__fsL101050.sub==="退菜分析表")
  return {__r:1,v:(__fsL101050.agg(__fsL101050.itemsOf(__fsL101050.cur,"returned"),function(p){return p.i.name},
   ["退菜品项","退菜次数","退菜数量","退菜金额"]))};
}
function __fsc101078(__fsL101050){
if(__fsL101050.sub==="退菜明细表"||__fsL101050.sub==="赠送明细表"){
  __fsL101050.st=(__fsL101050.sub==="退菜明细表"?"returned":"gift");
  __fsL101050.rows3=(__fsL101050.itemsOf(__fsL101050.cur,__fsL101050.st).map(function(p){
   return [p.b.date||"",p.b.id||"",p.b.label||p.b.table||"",p.i.name,
    p.i.qty||0,p.i.price||0,(p.i.price||0)*(p.i.qty||0)]}));
  return {__r:1,v:({cols:["日期","单号","桌台","品项","数量","单价","金额"],
   rows:__fsL101050.rows3,total:["累计","","","",__fsL101050.sum(__fsL101050.rows3,4),"",__fsL101050.sum(__fsL101050.rows3,6)]})};}
}
function __fsc101079(__fsL101050){
if(__fsL101050.sub==="日营业分析表"||__fsL101050.sub==="门店月度分析表"
  ||__fsL101050.sub==="菜品销售趋势"){
  __fsL101050.m3=({});__fsL101050.cur.forEach(function(b){
   var k=__fsL101050.sub==="门店月度分析表"?String(b.date||"").slice(0,7)
    :(b.date||"");
   if(!__fsL101050.m3[k])__fsL101050.m3[k]={n:0,amt:0,ppl:0,q:0};
   __fsL101050.m3[k].n++;__fsL101050.m3[k].amt+=b.paid||0;__fsL101050.m3[k].ppl+=b.people||0;
   (b.items||[]).forEach(function(i){
    if(i.status!=="returned")__fsL101050.m3[k].q+=i.qty||0})});
  __fsL101050.rows4=(Object.keys(__fsL101050.m3).sort().map(function(k){
   return [k,__fsL101050.m3[k].n,__fsL101050.m3[k].q,__fsL101050.m3[k].amt,
    __fsL101050.m3[k].n?__fsL101050.m3[k].amt/__fsL101050.m3[k].n:0,__fsL101050.m3[k].ppl]}));
  return {__r:1,v:({cols:[__fsL101050.sub==="门店月度分析表"?"月份":"日期","订单数",
    "品项数量","营业额","客单价","就餐人数"],rows:__fsL101050.rows4,
   total:["累计",__fsL101050.sum(__fsL101050.rows4,1),__fsL101050.sum(__fsL101050.rows4,2),__fsL101050.sum(__fsL101050.rows4,3),0,
    __fsL101050.sum(__fsL101050.rows4,5)]})};}
}
function __fsc101080(__fsL101050){
if(__fsL101050.sub==="桌台消费毛利分析表"||__fsL101050.sub==="厅面销售汇总表"
  ||__fsL101050.sub==="桌标日营业汇总"){var __fso101069=__fsc101068(__fsL101050);if(__fso101069&&(__fso101069.__r||__fso101069.__b||__fso101069.__c))return __fso101069;}
}
function __fsc101081(__fsL101050){
if(__fsL101050.sub==="优惠情况汇总表"||__fsL101050.sub==="验券汇总表"){
  __fsL101050.m5=({});__fsL101050.cur.forEach(function(b){
   var parts=[["优惠减免",(b.discAmt||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.memberSave||0)+(b.pointsAmt||0)],
    ["优惠券抵用",b.coupon||0],
    ["会员券抵用",b.memberCouponAmt||0],
    ["抹零",b.roundOff||0]];
   parts.forEach(function(p){if(p[1]){
    if(!__fsL101050.m5[p[0]])__fsL101050.m5[p[0]]={n:0,amt:0};
    __fsL101050.m5[p[0]].n++;__fsL101050.m5[p[0]].amt+=p[1]}})});
  __fsL101050.rows6=(Object.keys(__fsL101050.m5).map(function(k){
   return [k,__fsL101050.m5[k].n,__fsL101050.m5[k].amt]}));
  return {__r:1,v:({cols:["优惠/验券类型","单数","金额"],rows:__fsL101050.rows6,
   total:["累计",__fsL101050.sum(__fsL101050.rows6,1),__fsL101050.sum(__fsL101050.rows6,2)]})};}
}
function __fsc101082(__fsL101050){
if(__fsL101050.sub==="沽清汇总表"){
  __fsL101050.rows7=(S.dishes.filter(function(d){return d.soldout})
   .map(function(d){return [d.name,d.cat||"",d.price||0,"已沽清"]}));
  return {__r:1,v:({cols:["品项","分类","售价","状态"],rows:__fsL101050.rows7,
   total:["累计","","",__fsL101050.rows7.length+" 道已沽清"]})};}
if(__fsL101050.sub==="第三方配送单表"||__fsL101050.sub==="外卖明细表"){
  __fsL101050.dl=(__fsL101050.cur.filter(function(b){
   return /外卖|配送|美团|饿了么/.test(
    (b.channel||"")+(b.source||"")+(b.method||"")
    +(b.label||b.table||""))}));
  return {__r:1,v:(__fsL101050.billTable(__fsL101050.dl))};}
}
function __fsc101083(__fsL101050){
if(__fsL101050.sub==="外卖品项销售表"){
  __fsL101050.dl2=(__fsL101050.cur.filter(function(b){
   return /外卖|配送|美团|饿了么/.test(
    (b.channel||"")+(b.source||"")+(b.method||"")
    +(b.label||b.table||""))}));
  return {__r:1,v:(__fsL101050.agg(__fsL101050.itemsOf(__fsL101050.dl2).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return p.i.name},
   ["外卖品项","出现单数","销售数量","销售金额"]))};}
}
function __fsc101084(__fsL101050){
if(__fsL101050.sub==="单品折扣表"){
  __fsL101050.rows8=(__fsL101050.itemsOf(__fsL101050.cur).filter(function(p){
   return p.i.discount||p.i.discountAmt
    ||(p.i.origPrice&&p.i.origPrice>p.i.price)}).map(function(p){
   var orig=p.i.origPrice||p.i.price;
   return [p.b.date||"",p.b.id||"",p.i.name,p.i.qty||0,orig,
    p.i.price||0,(orig-(p.i.price||0))*(p.i.qty||0)]}));
  return {__r:1,v:({cols:["日期","单号","品项","数量","原价","折后价",
    "折扣金额"],rows:__fsL101050.rows8,
   total:["累计","","",__fsL101050.sum(__fsL101050.rows8,3),"","",__fsL101050.sum(__fsL101050.rows8,6)]})};}
}
function __fsc101085(__fsL101050){
if(__fsL101050.sub==="品项类型销售排行"||__fsL101050.sub==="统计类型销售排行")
  return {__r:1,v:(__fsL101050.agg(__fsL101050.itemsOf(__fsL101050.cur).filter(function(p){
    return p.i.status!=="returned"&&!isGiftItem(p.i)}),
   function(p){var d=dishById(p.i.dishId)
     ||S.dishes.filter(function(x){return x.name===p.i.name})[0];
    return d?d.cat:"其他"},
   ["品项类型","出现单数","销售数量","销售金额"]))};
if(__fsL101050.sub==="品项销售排行")
  return {__r:1,v:(__fsL101050.agg(__fsL101050.itemsOf(__fsL101050.cur).filter(function(p){
    return p.i.status!=="returned"&&!isGiftItem(p.i)}),
   function(p){return p.i.name},
   ["品项","出现单数","销售数量","销售金额"]))};
if(__fsL101050.sub==="套餐销售排行")
  return {__r:1,v:(__fsL101050.agg(__fsL101050.itemsOf(__fsL101050.cur).filter(function(p){
    if(p.i.status==="returned")return false;
    var d=dishById(p.i.dishId)
     ||S.dishes.filter(function(x){return x.name===p.i.name})[0];
    return d&&d.combo}),
   function(p){return p.i.name},
   ["套餐","出现单数","销售数量","销售金额"]))};
}
function __fsc101086(__fsL101050){
if(__fsL101050.sub==="品项做法表"||__fsL101050.sub==="做法销售表")
  return {__r:1,v:(__fsL101050.agg(__fsL101050.itemsOf(__fsL101050.cur).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return (p.i.method||p.i.taste||p.i.note||"标准做法")
     +" · "+p.i.name},
   ["做法 · 品项","出现单数","销售数量","销售金额"]))};
if(__fsL101050.sub==="品项规格排行")
  return {__r:1,v:(__fsL101050.agg(__fsL101050.itemsOf(__fsL101050.cur).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return p.i.name+" · "
     +(p.i.spec||p.i.size||"标准规格")},
   ["品项 · 规格","出现单数","销售数量","销售金额"]))};
}
function __fsc101087(__fsL101050){
if(/订金|预订|客户经理|客户统计|预点菜/.test(__fsL101050.sub)){var __fso101074=__fsc101070(__fsL101050);if(!__fso101074)__fso101074=__fsc101071(__fsL101050);if(!__fso101074)__fso101074=__fsc101072(__fsL101050);if(!__fso101074)__fso101074=__fsc101073(__fsL101050);if(__fso101074&&(__fso101074.__r||__fso101074.__b||__fso101074.__c))return __fso101074;}
}
function __fsc101088(__fsL101050){
if(__fsL101050.sub==="运营基础数据"||__fsL101050.sub==="营业基础数据"){
  __fsL101050.mini=(__fsL101050.cur.filter(function(b){
   return /小程序|扫码|微信/.test(
    (b.channel||"")+(b.source||"")+(b.method||""))}));
  __fsL101050.rows12=([["小程序/扫码订单",__fsL101050.mini.length,
    __fsL101050.mini.reduce(function(a,b){return a+(b.paid||0)},0)],
   ["全部订单",__fsL101050.cur.length,__fsL101050.rev],
   ["会员订单",__fsL101050.cur.filter(function(b){return b.memberPhone}).length,
    __fsL101050.cur.filter(function(b){return b.memberPhone})
     .reduce(function(a,b){return a+(b.paid||0)},0)]]);
  return {__r:1,v:({cols:["指标","单数","金额"],rows:__fsL101050.rows12,
   total:["累计",__fsL101050.sum(__fsL101050.rows12,1),__fsL101050.sum(__fsL101050.rows12,2)]})};}
if(__fsL101050.sub==="经营诊断表"){
  __fsL101050.rows13=([["营业额",__fsL101050.cur.length,__fsL101050.rev],
   ["客单价",__fsL101050.cur.length,__fsL101050.cur.length?__fsL101050.rev/__fsL101050.cur.length:0],
   ["优惠金额",__fsL101050.cur.filter(function(b){
     return b.discountAmt||b.couponAmt}).length,
    __fsL101050.cur.reduce(function(a,b){
     return a+(b.discountAmt||0)+(b.couponAmt||0)},0)],
   ["反结算",__fsL101050.voided.length,
    __fsL101050.voided.reduce(function(a,b){return a+(b.voidedAmt!=null?b.voidedAmt:(b.paid||0))},0)]]);
  return {__r:1,v:({cols:["诊断指标","单数","金额"],rows:__fsL101050.rows13,
   total:["累计",__fsL101050.sum(__fsL101050.rows13,1),__fsL101050.sum(__fsL101050.rows13,2)]})};}
return {__r:1,v:(null)};
}
function bizRepExtra(sub,cur,voided,rev){var __fsL101050={__this:this,__args:arguments};__fsL101050.sub=sub;__fsL101050.cur=cur;__fsL101050.voided=voided;__fsL101050.rev=rev;var __hs=[__fsc101063,__fsc101075,__fsc101076,__fsc101077,__fsc101078,__fsc101079,__fsc101080,__fsc101081,__fsc101082,__fsc101083,__fsc101084,__fsc101085,__fsc101086,__fsc101087,__fsc101088];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101050);if(__o&&__o.__r)return __o.v}}
/* repBuildTable 拆分（2026-12-21）：九个分类子函数，块体原样搬移，R 为上下文 {cur,voided,prev,yoy,rev,tag,aggTable} */
function __fsp237(L){return (L.cur.filter(function(b){
     return (b.coupon||0)>0||(b.balUsed||0)>0||(b.pointsAmt||0)>0}))}
function __fsp238(L){return (function(b){return [b.date+" "+b.time,b.memberName||"散客",
     b.memberPhone||"","账单核销 "+b.id,
     (b.coupon||0)+(b.balUsed||0)+(b.pointsAmt||0),
     b.pointsUsed||0,"券"+money(b.coupon||0)+" 余额"
      +money(b.balUsed||0)+" 积分"+money(b.pointsAmt||0)]})}
function __fsc239(L){
L.led=(allMemberLedger().filter(function(x){
     return repInRange(String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.name||"",x.phone||"",
     x.type,x.amount||0,x.points||0,x.note||""]}));
L.cb=(__fsp237(L).map(__fsp238(L)));
L.rows=(L.led.concat(L.cb).sort(function(a,b){
     return String(b[0])<String(a[0])?-1:1}).slice(0,200));
return {__r:1,v:({cols:["时间","会员","手机号","类型","金额","积分","备注"],
    rows:L.rows,total:["合计","","","",L.rows.reduce(function(a,r){
      return a+(r[4]||0)},0),L.rows.reduce(function(a,r){
      return a+(r[5]||0)},0),""],
    note:"含会员储值积分流水与账单券/余额/积分核销，最多200条。"})}
}
function __fsc243(L){
L._depRows=((S.depositLedger||[]).filter(function(x){
     return repInRange(x.bizDate||String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.kind,x.table||x.name||"",x.amount||0,
     x.method||"",x.status||"",x.note||""]}));
}
function __fsc244(L){
L._ppRows=((S.prepaidLedger||[]).filter(function(x){
     return repInRange(x.bizDate||String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.kind,x.name||"",x.amount||0,
     x.method||"",x.status||"",x.note||""]}));
L.rows=(L._depRows.concat(L._ppRows).sort(function(a,b){
     return String(b[0])<String(a[0])?-1:1}));
L.busyRows=(S.tables.filter(function(t){return (t.deposit||0)>0&&t.status==="busy"})
    .map(function(t){return ["","押金在桌",t.name,t.deposit,
     t.depositMethod||"现金","待抵扣","未结账"]}));
}
function __fsc245(L){
L._net=(L.rows.reduce(function(a,r){
     return a+((r[1]==="收押金"||r[1]==="收预付")?r[3]
      :(r[1]==="退押金"||r[1]==="退预付")?-r[3]:0)},0));
L.rows=L.rows.concat(L.busyRows);
return {__r:1,v:({cols:["时间","类型","桌台/客人","押金/预付金额","方式","状态","备注"],
    rows:L.rows,total:["收退净额","","",Math.round(L._net*100)/100,"","",""],
    note:"押金/预付真实流水(收/退/抵扣/转桌); 合计为收减退净额, 抵扣转桌不流动现金; 末尾押金在桌为未结桌台押金。"})}
}
function __fsc251(L){
if(L.b.refunded)L.__up.rows.push([L.b.id,L.b.date,L.b.label,"已退款",
     L.b.paid||0,L.b.method,L.b.cashier||""]);
if(!(L.b.paid>0))L.__up.rows.push([L.b.id,L.b.date,L.b.label,"免单/零元单",
     L.b.paid||0,L.b.method,L.b.cashier||""]);
if(L.b.discount!=null&&L.b.discount<70)L.__up.rows.push([L.b.id,L.b.date,
     L.b.label,"低折扣 "+L.b.discount+"%",L.b.paid||0,L.b.method,
     L.b.cashier||""]);
}
function __fsc252(L){
if(Math.abs(L.b.roundOff||0)>=5)L.__up.rows.push([L.b.id,L.b.date,L.b.label,
     "抹零较大 "+money(L.b.roundOff),L.b.paid||0,L.b.method,
     L.b.cashier||""]);
if((L.b.items||[]).some(function(i){
      return i.status==="returned"}))
     L.__up.rows.push([L.b.id,L.b.date,L.b.label,"含退菜",L.b.paid||0,L.b.method,
      L.b.cashier||""])
}
function __fsd250(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc251,__fsc252];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp249(L){return (function (b){return __fsd250(L,this,arguments,b)})}
function __fsc253(L){
L.rows=([]);
L.voided.forEach(function(b){L.rows.push([b.id,b.date,b.label,
     "退单",b.paid||0,b.method,b.cashier||""])});
void((L.cur).forEach(__fsp249(L)));
L.rows.sort(function(a,b){return String(b[1])<String(a[1])?-1:1});
return {__r:1,v:({cols:["单号","日期","桌台","异常类型","金额","支付方式","收银员"],
    rows:L.rows,total:["合计","","",L.rows.length+" 条",
     L.rows.reduce(function(a,r){return a+(r[4]||0)},0),"",""],
    note:"退单、退款、免单、低折扣、大额抹零、含退菜账单。"})}
}
function __fsp257(L){return (["翻台率",S.tables.length&&L.span?(L.cur.filter(function(b){return (b.ctx||"table")==="table"}).length/(S.tables.length*L.span)).toFixed(2)+" 次/桌/天":"—","堂食单数÷桌数÷天数"])}
function __fsp258(L){return (["找零合计",money(L.cashBills.reduce(function(a,b){return a+(b.change||0)},0)),"现金单 "+L.cashBills.length+" 单"])}
function __fsp259(L){return (["长短款（交班差额）",money(L.hov.reduce(function(a,x){return a+(x.diff||0)},0)),"交班 "+L.hov.length+" 次"])}
function __fsp260(L){return (["现金盘点",money(L.cashBills.reduce(function(a,b){return a+(b.paid||0)},0)),"期内现金实收，交班现金 "+money(L.hov.reduce(function(a,x){return a+(x.cashAmt||0)},0))])}
function __fsp261(L){return (["渠道来源","堂食 "+L.cur.filter(function(b){return (b.ctx||"table")==="table"}).length+" 单 · 快餐/自提 "+L.cur.filter(function(b){return b.ctx==="fast"}).length+" 单 · 挂单 "+L.cur.filter(function(b){return b.ctx==="hold"}).length+" 单","外卖见外卖模块报表"])}
function __fsp262(L){return (["评价/投诉/异常","投诉记录 "+L.logN(/投诉/)+" 次 · 异常拦截 "+((S.sec&&S.sec.events)||[]).length+" 次","评价见各平台商家后台"])}
function __fsp263(L){return (["开台桌数",L.cur.filter(function(b){return (b.ctx||"table")==="table"}).length+" 桌次","堂食结账单数"])}
function __fsp264(L){return (["座位利用率",L.people&&L.seats?(L.people/(L.seats*L.span)*100).toFixed(1)+"%":"—","就餐人数÷座位数÷天数（粗算）"])}
function __fsp265(L){return (["退单原因",L.voided.length+" 单 · "+money(L.voided.reduce(function(a,b){return a+(b.voidedAmt!=null?b.voidedAmt:(b.paid||0))},0)),"退单合计，原因见账单明细"])}
function __fsp266(L){return (["券核销",money(L.cur.reduce(function(a,b){return a+(b.coupon||0)},0)),"优惠券抵扣合计"])}
function __fsp267(L){return (["储值/积分","余额抵扣 "+money(L.cur.reduce(function(a,b){return a+(b.balUsed||0)},0))+" · 积分抵扣 "+money(L.cur.reduce(function(a,b){return a+(b.pointsAmt||0)},0)),"会员流水见会员模块"])}
function __fsp268(L){return (["税费",money(L.cur.reduce(function(a,b){return a+(b.taxFee||0)},0)),"账单税费合计"])}
function __fsc269(L){
L.busy=(S.tables.filter(function(t){return t.status==="busy"}));
L.span=(dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :Math.min(dataRange,3650));
L.people=(L.cur.reduce(function(a,b){return a+(b.people||0)},0));
L.seats=(S.tables.reduce(function(a,t){return a+(t.seats||0)},0));
L.durations=(L.cur.filter(function(b){return b.openedAt&&b.time})
    .map(function(b){
     var o=b.openedAt.split(":"),c=b.time.split(":");
     var d=(+c[0]*60+ +c[1])-(+o[0]*60+ +o[1]);
     return d>0&&d<720?d:0}).filter(Boolean));
L.avgDur=(L.durations.length
    ?L.durations.reduce(function(a,x){return a+x},0)/L.durations.length:0);
L.waitAll=(S.waitCall||[]);
L.waitLost=(L.waitAll.filter(function(q){
     return q.status==="cancelled"}).length);
L.logs=(logsAll());
L.logN=function logN(re){return L.logs.filter(function(l){
     return re.test(l.act+" "+l.detail)}).length};
L.itemsQty=(0);L.dishQty=(0);
L.cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    L.itemsQty+=i.qty;
    if(i.name!=="餐具"&&!/米饭|饮品|可乐|茶/.test(i.name))L.dishQty+=i.qty})});
L.memberBills=(L.cur.filter(function(b){return b.memberPhone}));
L.newCust=(L.memberBills.filter(function(b){
    var m=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
    return m&&m.joinedAt&&repInRange(m.joinedAt)}).length);
L.cashBills=(L.cur.filter(function(b){return b.method==="现金"}));
}
function __fsc270(L){
L.hov=(handoversAll().filter(function(x){
    return repInRange(x.date)&&isFormalHandover(x)}));
L.roomBills=(L.cur.filter(function(b){
    var t=S.tables.filter(function(x){return x.name===b.label})[0];
    return t&&(t.min>0||/包间/.test(t.type||""))}));
L.roomLow=(L.roomBills.filter(function(b){
    var t=S.tables.filter(function(x){return x.name===b.label})[0];
    return t&&t.min>0&&(b.paid||0)<t.min}).length);
L.weighed=(repDishAgg(L.cur).filter(function(d){return d.weighed}));
L.rows=([(["开台率",S.tables.length?(L.busy.length/S.tables.length*100).toFixed(1)+"%":"—","营业中 "+L.busy.length+" / "+S.tables.length+" 桌"]),__fsp257(L),(["平均用餐时长",L.durations.length?Math.round(L.avgDur)+" 分钟":"暂无记录","按开台到结账时间，"+L.durations.length+" 单有记录"]),(["等位流失",L.waitLost+" 组","等位取消数；等待中 "+L.waitAll.filter(function(q){return q.status==="waiting"}).length+" 组"]),(["催菜次数",L.logN(/催菜/)+" 次","操作日志记录"]),(["加菜记录",L.logN(/加菜/)+" 次","操作日志记录"]),(["并台/联台/转台",L.logN(/并台|联台|转台/)+" 次","操作日志记录"]),(["预结单",L.logN(/预结/)+" 次","操作日志记录"]),(["未结账单",L.busy.filter(function(t){return !t.link}).length+" 桌 · "+money(L.busy.reduce(function(a,t){return a+(t.link?0:orderTotal(t.order))},0)),"含挂单 "+S.holds.length+" 单"]),__fsp258(L),__fsp259(L),__fsp260(L),__fsp261(L),(["新老客","会员单 "+L.memberBills.length+" 单 · 新会员消费 "+L.newCust+" 单 · 散客 "+(L.cur.length-L.memberBills.length)+" 单","按会员开卡日期在期内判断新客"]),__fsp262(L),(["就餐人数",L.people+" 人","记录了人数的账单合计"]),__fsp263(L),(["连带率",L.cur.length?(L.itemsQty/L.cur.length).toFixed(2)+" 份/单":"—","菜品份数÷订单数"]),(["坪效",S.store.area?money(L.rev/L.span/S.store.area)+"/㎡/天":"未填门店面积","店面设置填面积后自动算"]),__fsp264(L),(["出餐时长","暂无记录","后厨出品打点后统计"]),__fsp265(L),__fsp266(L),__fsp267(L),__fsp268(L),(["包间低消","包间单 "+L.roomBills.length+" 单 · 未达低消 "+L.roomLow+" 单","按桌台低消设置判断"]),(["酒水寄存",L.logN(/寄存/)+" 次记录","操作日志记录"]),(["称重损耗","称重菜 "+L.weighed.length+" 种 · 重量 "+L.weighed.reduce(function(a,d){return a+d.weight},0).toFixed(1)+" 斤","库存损耗见库存模块"]),(["节假日/天气","—","按日期范围对照节假日与天气工具查看"])]);
return {__r:1,v:({cols:["指标","数值","说明"],rows:L.rows,total:null,
    note:""})}
}
function __fsc274(L){
L.gl=((S.groupBuyLog||[]).filter(function(x){
    return repInRange(String(x.time||x.date||"").slice(0,10))}));
}
function __fsc275(L){
L.rows=(L.gl.map(function(x){return [String(x.time||x.date||""),
     x.platform||x.channel||"",x.name||x.title||"",x.code||"",
     x.qty||1,x.amount||x.amt||0,x.status||"已核销"]}));
}
function __fsc276(L){
L.gb=(L.cur.filter(function(b){
    return /团购/.test(b.method||"")||/团购/.test(b.promoName||"")}));
if(!L.rows.length)L.rows=L.gb.map(function(b){return [b.date+" "+b.time,
     b.method,b.promoName||"团购",b.id,1,b.paid||0,"已核销结账"]});
return {__r:1,v:({cols:["时间","平台/方式","团购项目","券码/单号","数量","核销金额","状态"],
    rows:L.rows,total:["合计","","","",L.rows.reduce(function(a,r){
      return a+(r[4]||0)},0),L.rows.reduce(function(a,r){
      return a+(r[5]||0)},0),""]})}
}
