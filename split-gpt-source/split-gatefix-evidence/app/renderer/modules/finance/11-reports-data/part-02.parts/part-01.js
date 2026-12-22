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
function repBizTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var _bx=bizRepExtra(sub,cur,voided,rev);if(_bx)return _bx;


  if(sub==="营业时段汇总"){
   var shifts=marketList().filter(function(m){return m.on})
    .map(function(m){return m.name}).concat(["其他时段"]);
   function shiftOf(b){return marketNameForBill(b)}
   var rows=shifts.map(function(sn){
    var list=cur.filter(function(b){return shiftOf(b)===sn});
    var amt=list.reduce(function(a,b){return a+(b.paid||0)},0);
    var ppl=list.reduce(function(a,b){return a+(b.people||0)},0);
    return [sn,list.length,amt,rev?amt/rev*100:0,
     list.length?amt/list.length:0,ppl,ppl?amt/ppl:0]});
   return {cols:["市别","订单数","营业额","占比","客单价","就餐人数","人均"],
    rows:rows,total:["合计",cur.length,rev,rev?100:0,
     cur.length?rev/cur.length:0,rows.reduce(function(a,r){
      return a+r[5]},0),(function(){var pp=rows.reduce(function(a,r){return a+r[5]},0);return pp?rev/pp:0})()]}}
  if(sub==="单品时段"||sub==="桌台时段"){
   var shifts2=marketList().filter(function(m){return m.on})
    .map(function(m){return m.name}).concat(["其他时段"]);
   function shiftOf2(b){return marketNameForBill(b)}
   var m={};
   cur.forEach(function(b){
    var sn=shiftOf2(b);
    if(sub==="桌台时段"){
     var k=b.label;
     if(!m[k])m[k]={};if(!m[k][sn])m[k][sn]={n:0,amt:0};
     m[k][sn].n++;m[k][sn].amt+=b.paid||0}
    else (b.items||[]).forEach(function(i){
     if(i.status==="returned"||isGiftItem(i))return;
     if(!m[i.name])m[i.name]={};
     if(!m[i.name][sn])m[i.name][sn]={n:0,amt:0};
     m[i.name][sn].n+=i.qty;m[i.name][sn].amt+=i.price*i.qty})});
   var rows=Object.keys(m).map(function(k){
    var cells=shifts2.map(function(sn){
     var x=m[k][sn];return x?x.n+" / "+money(x.amt):"—"});
    var tn=shifts2.reduce(function(a,sn){
     return a+(m[k][sn]?m[k][sn].n:0)},0);
    var ta=shifts2.reduce(function(a,sn){
     return a+(m[k][sn]?m[k][sn].amt:0)},0);
    return [k].concat(cells).concat([tn,ta])})
    .sort(function(a,b){return b[b.length-1]-a[a.length-1]});
   return {cols:[sub==="桌台时段"?"桌台":"单品"].concat(shifts2)
     .concat([sub==="桌台时段"?"总单数":"总销量","总金额"]),
    rows:rows,total:["合计"].concat(shifts2.map(function(){return ""}))
     .concat([rows.reduce(function(a,r){return a+r[r.length-2]},0),
      rows.reduce(function(a,r){return a+r[r.length-1]},0)]),
    note:"每格为数量 / 金额。"}}
