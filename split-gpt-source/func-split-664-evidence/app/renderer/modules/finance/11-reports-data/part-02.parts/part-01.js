/* split-deep2: modules/finance/11-reports-data.js 第592-1447行 (part 2/6), 须按 loader 顺序加载, 函数体逐字未改 */
function bizRepExtra(sub,cur,voided,rev){
 function sum(rows,i){return rows.reduce(function(a,r){return a+(+r[i]||0)},0)}
 function itemsOf(list,st){var out=[];
  list.forEach(function(b){(b.items||[]).forEach(function(i){
   if(!st||i.status===st)out.push({b:b,i:i})})});return out}
 function agg(pairs,keyFn,cols){
  var m={};pairs.forEach(function(p){var k=keyFn(p)||"其他";
   if(!m[k])m[k]={n:0,q:0,amt:0};m[k].n++;m[k].q+=p.i.qty||0;
   m[k].amt+=(p.i.price||0)*(p.i.qty||0)});
  var rows=Object.keys(m).map(function(k){
   return [k,m[k].n,m[k].q,m[k].amt]})
   .sort(function(a,b){return b[3]-a[3]});
  return {cols:cols,rows:rows,
   total:["累计",sum(rows,1),sum(rows,2),sum(rows,3)]}}
 function billRows(list,extra){return list.map(function(b){
  return [b.date||"",b.id||"",b.label||b.table||b.tableName||"",
   b.method||"",b.paid||0,(b.discAmt||0)+(b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.memberSave||0)+(b.pointsAmt||0)+(b.roundOff||0),
   b.voided?"已反结算":"正常"].concat(extra?extra(b):[])})}
 var billCols=["日期","单号","桌台","支付方式","实收金额","优惠金额","状态"];
 function billTable(list){var rows=billRows(list);
  return {cols:billCols,rows:rows,
   total:["累计","","","",sum(rows,4),sum(rows,5),rows.length+" 单"]}}
 if(sub==="营业审计表")return billTable(cur.concat(voided));
 if(sub==="营业明细查询"||sub==="支付明细表")return billTable(cur);
 if(sub==="反结算明细表")return billTable(voided);
 if(sub==="班次审计表"){
  var m={};cur.forEach(function(b){
   var k=marketNameForBill(b)||"其他班次";
   if(!m[k])m[k]={n:0,amt:0,disc:0};
   m[k].n++;m[k].amt+=b.paid||0;
   m[k].disc+=(b.discAmt||0)+(b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.memberSave||0)+(b.pointsAmt||0)+(b.roundOff||0)});
  var rows=Object.keys(m).map(function(k){
   return [k,m[k].n,m[k].amt,m[k].disc]});
  return {cols:["班次/市别","订单数","实收金额","优惠金额"],rows:rows,
   total:["累计",sum(rows,1),sum(rows,2),sum(rows,3)]}}
 if(sub==="反结算表"){
  var m2={};voided.forEach(function(b){var k=b.date||"";
   if(!m2[k])m2[k]={n:0,amt:0};m2[k].n++;m2[k].amt+=(b.voidedAmt!=null?b.voidedAmt:(b.refundAmt||b.paid||0))});
  var rows2=Object.keys(m2).sort().map(function(k){
   return [k,m2[k].n,m2[k].amt]});
  return {cols:["日期","反结算单数","反结算金额"],rows:rows2,
   total:["累计",sum(rows2,1),sum(rows2,2)]}}
 if(sub==="退菜分析表")
  return agg(itemsOf(cur,"returned"),function(p){return p.i.name},
   ["退菜品项","退菜次数","退菜数量","退菜金额"]);
 if(sub==="退菜明细表"||sub==="赠送明细表"){
  var st=sub==="退菜明细表"?"returned":"gift";
  var rows3=itemsOf(cur,st).map(function(p){
   return [p.b.date||"",p.b.id||"",p.b.label||p.b.table||"",p.i.name,
    p.i.qty||0,p.i.price||0,(p.i.price||0)*(p.i.qty||0)]});
  return {cols:["日期","单号","桌台","品项","数量","单价","金额"],
   rows:rows3,total:["累计","","","",sum(rows3,4),"",sum(rows3,6)]}}
 if(sub==="日营业分析表"||sub==="门店月度分析表"
  ||sub==="菜品销售趋势"){
  var m3={};cur.forEach(function(b){
   var k=sub==="门店月度分析表"?String(b.date||"").slice(0,7)
    :(b.date||"");
   if(!m3[k])m3[k]={n:0,amt:0,ppl:0,q:0};
   m3[k].n++;m3[k].amt+=b.paid||0;m3[k].ppl+=b.people||0;
   (b.items||[]).forEach(function(i){
    if(i.status!=="returned")m3[k].q+=i.qty||0})});
  var rows4=Object.keys(m3).sort().map(function(k){
   return [k,m3[k].n,m3[k].q,m3[k].amt,
    m3[k].n?m3[k].amt/m3[k].n:0,m3[k].ppl]});
  return {cols:[sub==="门店月度分析表"?"月份":"日期","订单数",
    "品项数量","营业额","客单价","就餐人数"],rows:rows4,
   total:["累计",sum(rows4,1),sum(rows4,2),sum(rows4,3),0,
    sum(rows4,5)]}}
 if(sub==="桌台消费毛利分析表"||sub==="厅面销售汇总表"
  ||sub==="桌标日营业汇总"){
  var m4={};cur.forEach(function(b){
   var k=sub==="厅面销售汇总表"?(b.tableArea||b.area||"厅面")
    :sub==="桌标日营业汇总"?((b.date||"")+" "+(b.label||b.table||""))
    :(b.label||b.table||"散客");
   if(!m4[k])m4[k]={n:0,amt:0,cost:0};
   m4[k].n++;m4[k].amt+=b.paid||0;
   (b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    var d=dishById(i.dishId)
     ||S.dishes.filter(function(x){return x.name===i.name})[0];
    m4[k].cost+=((d&&d.cost!=null)?d.cost:(i.price||0)*0.35)
     *(i.qty||0)})});
  var rows5=Object.keys(m4).map(function(k){
   return [k,m4[k].n,m4[k].amt,m4[k].cost,
    m4[k].amt-m4[k].cost,
    m4[k].amt?(m4[k].amt-m4[k].cost)/m4[k].amt*100:0]})
   .sort(function(a,b){return b[2]-a[2]});
  return {cols:[sub==="厅面销售汇总表"?"厅面/区域"
     :sub==="桌标日营业汇总"?"日期 桌标":"桌台",
    "订单数","消费金额","成本","毛利","毛利率%"],rows:rows5,
   total:["累计",sum(rows5,1),sum(rows5,2),sum(rows5,3),
    sum(rows5,4),0]}}
 if(sub==="优惠情况汇总表"||sub==="验券汇总表"){
  var m5={};cur.forEach(function(b){
   var parts=[["优惠减免",(b.discAmt||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.memberSave||0)+(b.pointsAmt||0)],
    ["优惠券抵用",b.coupon||0],
    ["会员券抵用",b.memberCouponAmt||0],
    ["抹零",b.roundOff||0]];
   parts.forEach(function(p){if(p[1]){
    if(!m5[p[0]])m5[p[0]]={n:0,amt:0};
    m5[p[0]].n++;m5[p[0]].amt+=p[1]}})});
  var rows6=Object.keys(m5).map(function(k){
   return [k,m5[k].n,m5[k].amt]});
  return {cols:["优惠/验券类型","单数","金额"],rows:rows6,
   total:["累计",sum(rows6,1),sum(rows6,2)]}}
 if(sub==="沽清汇总表"){
  var rows7=S.dishes.filter(function(d){return d.soldout})
   .map(function(d){return [d.name,d.cat||"",d.price||0,"已沽清"]});
  return {cols:["品项","分类","售价","状态"],rows:rows7,
   total:["累计","","",rows7.length+" 道已沽清"]}}
 if(sub==="第三方配送单表"||sub==="外卖明细表"){
  var dl=cur.filter(function(b){
   return /外卖|配送|美团|饿了么/.test(
    (b.channel||"")+(b.source||"")+(b.method||"")
    +(b.label||b.table||""))});
  return billTable(dl)}
 if(sub==="外卖品项销售表"){
  var dl2=cur.filter(function(b){
   return /外卖|配送|美团|饿了么/.test(
    (b.channel||"")+(b.source||"")+(b.method||"")
    +(b.label||b.table||""))});
  return agg(itemsOf(dl2).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return p.i.name},
   ["外卖品项","出现单数","销售数量","销售金额"])}
 if(sub==="单品折扣表"){
  var rows8=itemsOf(cur).filter(function(p){
   return p.i.discount||p.i.discountAmt
    ||(p.i.origPrice&&p.i.origPrice>p.i.price)}).map(function(p){
   var orig=p.i.origPrice||p.i.price;
   return [p.b.date||"",p.b.id||"",p.i.name,p.i.qty||0,orig,
    p.i.price||0,(orig-(p.i.price||0))*(p.i.qty||0)]});
  return {cols:["日期","单号","品项","数量","原价","折后价",
    "折扣金额"],rows:rows8,
   total:["累计","","",sum(rows8,3),"","",sum(rows8,6)]}}
 if(sub==="品项类型销售排行"||sub==="统计类型销售排行")
  return agg(itemsOf(cur).filter(function(p){
    return p.i.status!=="returned"&&!isGiftItem(p.i)}),
   function(p){var d=dishById(p.i.dishId)
     ||S.dishes.filter(function(x){return x.name===p.i.name})[0];
    return d?d.cat:"其他"},
   ["品项类型","出现单数","销售数量","销售金额"]);
 if(sub==="品项销售排行")
  return agg(itemsOf(cur).filter(function(p){
    return p.i.status!=="returned"&&!isGiftItem(p.i)}),
   function(p){return p.i.name},
   ["品项","出现单数","销售数量","销售金额"]);
 if(sub==="套餐销售排行")
  return agg(itemsOf(cur).filter(function(p){
    if(p.i.status==="returned")return false;
    var d=dishById(p.i.dishId)
     ||S.dishes.filter(function(x){return x.name===p.i.name})[0];
    return d&&d.combo}),
   function(p){return p.i.name},
   ["套餐","出现单数","销售数量","销售金额"]);
 if(sub==="品项做法表"||sub==="做法销售表")
  return agg(itemsOf(cur).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return (p.i.method||p.i.taste||p.i.note||"标准做法")
     +" · "+p.i.name},
   ["做法 · 品项","出现单数","销售数量","销售金额"]);
 if(sub==="品项规格排行")
  return agg(itemsOf(cur).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return p.i.name+" · "
     +(p.i.spec||p.i.size||"标准规格")},
   ["品项 · 规格","出现单数","销售数量","销售金额"]);
 if(/订金|预订|客户经理|客户统计|预点菜/.test(sub)){
  var res=resScope(S.reservations||[],"sales").slice();
  if(sub==="订金管理"){
   var rows9=res.map(function(r){
    return [r.date||"",r.name||"",r.phone||"",r.table||"",
     r.people||0,r.deposit||r.depositAmt||0,
     (r.depositStatus||"未收")+" · "+(r.status||"")]});
   var _held=res.filter(function(r){return r.depositStatus==="已收"})
    .reduce(function(a,r){return a+(r.deposit||r.depositAmt||0)},0);
   return {cols:["预订日期","客户","电话","桌台","人数",
     "订金金额","订金状态 · 预订状态"],rows:rows9,
    total:["已收未抵扣订金（负债）","","","",sum(rows9,4),_held,
     rows9.length+" 单"],
    note:"订金是负债不计营业额/实收；到店抵扣结账时才计入当日实收（订金抵扣单列），退订金冲负债。"}}
  if(sub==="预点菜配菜表"){
   var rows10=[];
   res.forEach(function(r){(r.preItems||[]).forEach(function(i){
    rows10.push([r.date||"",r.table||"",r.name||"",i.name,
     i.qty||0,(i.price||0)*(i.qty||0)])})});
   return {cols:["预订日期","桌台","客户","预点菜品","数量",
     "金额"],rows:rows10,
    total:["累计","","","",sum(rows10,4),sum(rows10,5)]}}
  var keyFn=sub==="客户经理统计"
    ?function(r){return r.sales||"未分客户经理"}
    :sub==="客户统计类型"
    ?function(r){return r.custType||r.type||"普通客户"}
    :/预订类型/.test(sub)
    ?function(r){return r.resType||r.type||"电话预订"}
    :function(r){return r.status||"待到店"};
  var m6={};res.forEach(function(r){var k=keyFn(r);
   if(!m6[k])m6[k]={n:0,ppl:0,dep:0};
   m6[k].n++;m6[k].ppl+=r.people||0;
   m6[k].dep+=r.deposit||r.depositAmt||0});
  var rows11=Object.keys(m6).map(function(k){
   return [k,m6[k].n,m6[k].ppl,m6[k].dep]});
  return {cols:[sub==="客户经理统计"?"客户经理"
     :sub==="客户统计类型"?"客户类型"
     :/预订类型/.test(sub)?"预订类型":"预订状态",
    "预订单数","人数","订金金额"],rows:rows11,
   total:["累计",sum(rows11,1),sum(rows11,2),sum(rows11,3)]}}
 if(sub==="运营基础数据"||sub==="营业基础数据"){
  var mini=cur.filter(function(b){
   return /小程序|扫码|微信/.test(
    (b.channel||"")+(b.source||"")+(b.method||""))});
  var rows12=[["小程序/扫码订单",mini.length,
    mini.reduce(function(a,b){return a+(b.paid||0)},0)],
   ["全部订单",cur.length,rev],
   ["会员订单",cur.filter(function(b){return b.memberPhone}).length,
    cur.filter(function(b){return b.memberPhone})
     .reduce(function(a,b){return a+(b.paid||0)},0)]];
  return {cols:["指标","单数","金额"],rows:rows12,
   total:["累计",sum(rows12,1),sum(rows12,2)]}}
 if(sub==="经营诊断表"){
  var rows13=[["营业额",cur.length,rev],
   ["客单价",cur.length,cur.length?rev/cur.length:0],
   ["优惠金额",cur.filter(function(b){
     return b.discountAmt||b.couponAmt}).length,
    cur.reduce(function(a,b){
     return a+(b.discountAmt||0)+(b.couponAmt||0)},0)],
   ["反结算",voided.length,
    voided.reduce(function(a,b){return a+(b.voidedAmt!=null?b.voidedAmt:(b.paid||0))},0)]];
  return {cols:["诊断指标","单数","金额"],rows:rows13,
   total:["累计",sum(rows13,1),sum(rows13,2)]}}
 return null}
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
function __fsc315(L){
if(L.sub==="ABC菜单工程"||L.sub==="常点菜"||L.sub==="菜单汰换"){
   L.dsx=(repDishAgg(L.cur));
   L.totX=(L.dsx.reduce(function(a,d){return a+d.rev},0));
   if(L.sub==="常点菜"){
    L.hot=(L.dsx.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev}).slice(0,20));
    return {__r:1,v:({cols:["排名","菜品","分类","销量","销售额","占比"],
     rows:L.hot.map(function(d,i){return [i+1,d.name,d.cat,d.qty,d.rev,L.totX?d.rev/L.totX*100:0]}),
     total:["合计","","",L.hot.reduce(function(a,d){return a+d.qty},0),
      L.hot.reduce(function(a,d){return a+d.rev},0),
      L.totX?L.hot.reduce(function(a,d){return a+d.rev},0)/L.totX*100:0],
     note:"按所选日期范围销量前20。"})}}
   if(L.sub==="ABC菜单工程"){
    L.abc=(L.dsx.slice().sort(function(a,b){return b.rev-a.rev}));L.accX=(0);
    return {__r:1,v:({cols:["菜品","分类","销量","销售额","占比","累计占比","ABC","毛利率","建议"],
     rows:L.abc.map(function(d){var beforeX=L.totX?L.accX/L.totX*100:100;L.accX+=d.rev;
      var cum=L.totX?L.accX/L.totX*100:0;
      var lv=beforeX<70?"A":beforeX<90?"B":"C";
      return [d.name,d.cat,d.qty,d.rev,L.totX?d.rev/L.totX*100:0,cum,lv,
       d.rev?(d.rev-d.cost)/d.rev*100:0,
       lv==="A"?"主推":lv==="B"?"保留":"观察/汰换"]}),
     total:["合计","",L.abc.reduce(function(a,d){return a+d.qty},0),L.totX,L.totX?100:0,"","","",""],
     note:"按销售额累计占比分级：累计前70%为A、70%–90%为B、其余为C。"})}}
   L.soldX=({});L.dsx.forEach(function(d){L.soldX[d.name]=d});
   L.allX=((S.dishes||[]).map(function(d){
     return L.soldX[d.name]||{name:d.name,cat:d.cat||"其他",qty:0,rev:0,cost:0}}));
   L.dsx.forEach(function(d){if(!L.allX.some(function(x){return x.name===d.name}))L.allX.push(d)});
   L.allX.sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
   L.thirdX=(Math.max(1,Math.ceil(L.allX.length/3)));
   return {__r:1,v:({cols:["菜品","分类","销量","销售额","毛利率","建议"],
    rows:L.allX.map(function(d,i){
     return [d.name,d.cat,d.qty,d.rev,d.rev?(d.rev-d.cost)/d.rev*100:0,
      !d.qty?"零销量·考虑淘汰/改配方":
      i<L.thirdX?"引流/主推":
      i>=L.allX.length-L.thirdX?"考虑淘汰/改配方":"保留"]}),
    total:["合计","",L.allX.reduce(function(a,d){return a+d.qty},0),L.totX,"",""],
    note:"按所选日期范围销量排行，含零销量菜品；查近30天请选近30天。"})}}
}
function __fsc316(L){
if(L.sub==="菜品排行"||L.sub==="分类销售"||L.sub==="滞销菜品"){
   L.ds=(repDishAgg(L.cur));
   if(L.sub==="分类销售"){
    L.m=({});L.ds.forEach(function(d){
     if(!L.m[d.cat])L.m[d.cat]={qty:0,rev:0,cost:0};
     L.m[d.cat].qty+=d.qty;L.m[d.cat].rev+=d.rev;L.m[d.cat].cost+=d.cost});
    L.tot=(L.ds.reduce(function(a,d){return a+d.rev},0));
    L.rows=(Object.keys(L.m).map(function(k){
     return [k,L.m[k].qty,L.m[k].rev,L.tot?L.m[k].rev/L.tot*100:0,L.m[k].cost,
      L.m[k].rev?(L.m[k].rev-L.m[k].cost)/L.m[k].rev*100:0]})
     .sort(function(a,b){return b[2]-a[2]}));
    return {__r:1,v:({cols:["分类","销量","销售额","占比","成本金额","毛利率"],
     rows:L.rows,total:["合计",L.rows.reduce(function(a,r){
       return a+r[1]},0),L.tot,L.tot?100:0,L.rows.reduce(function(a,r){
       return a+r[4]},0),L.tot?(L.tot-L.rows.reduce(function(a,r){return a+r[4]},0))/L.tot*100:0]})}}
   L.soldNames=({});L.ds.forEach(function(d){L.soldNames[d.name]=1});
   L.list=(L.sub==="滞销菜品"
    ?L.ds.slice().sort(function(a,b){return a.qty-b.qty||a.rev-b.rev})
    :L.ds.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev}));
   L.tot2=(L.ds.reduce(function(a,d){return a+d.rev},0));
   L.rows=(L.list.map(function(d,i){
    return [i+1,d.name,d.cat,d.qty,d.rev,L.tot2?d.rev/L.tot2*100:0,
     d.cost,d.rev?(d.rev-d.cost)/d.rev*100:0]}));
   return {__r:1,v:({cols:["排名","菜品","分类","销量","销售额","占比","成本金额","毛利率"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+r[3]},0),L.tot2,L.tot2?100:0,L.rows.reduce(function(a,r){
      return a+r[6]},0),L.tot2?(L.tot2-L.rows.reduce(function(a,r){return a+r[6]},0))/L.tot2*100:0],
    note:L.sub==="滞销菜品"?"零销量 "
     +S.dishes.filter(function(d){return !L.soldNames[d.name]}).length
     +" 道："+S.dishes.filter(function(d){return !L.soldNames[d.name]})
      .slice(0,12).map(function(d){return d.name}).join("、"):""})}}
if(L.sub==="渠道占比"){
   ensureDelivery();
   L.dl=(S.delivery.orders.filter(function(o){
    return repInRange(o.date)
     &&["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0}));
   L.dine=(L.cur.filter(function(b){return (b.ctx||"table")!=="fast"}));
   L.fast=(L.cur.filter(function(b){return b.ctx==="fast"}));
   L.rows=([["堂食",L.dine.length,L.dine.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["快餐/自提",L.fast.length,L.fast.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["外卖",L.dl.length,L.dl.reduce(function(a,o){
      return a+dlOrderTotal(o)},0)]]);
   L.tot=(L.rows.reduce(function(a,r){return a+r[2]},0));
   L.rows=L.rows.map(function(r){
    return [r[0],r[1],r[2],L.tot?r[2]/L.tot*100:0,r[1]?r[2]/r[1]:0]});
   return {__r:1,v:({cols:["渠道","订单数","金额","占比","客单价"],rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),L.tot,L.tot?100:0,(function(){var n=L.rows.reduce(function(a,r){return a+r[1]},0);return n?L.tot/n:0})()],
    note:"外卖与账单分开合计"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repBizTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc295,__fsc296,__fsc297,__fsc298,__fsc299,__fsc300,__fsc301,__fsc302,__fsc303,__fsc304,__fsc305,__fsc306,__fsc307,__fsc308,__fsc309,__fsc310,__fsc311,__fsc312,__fsc313,__fsc314,__fsc315,__fsc316];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
