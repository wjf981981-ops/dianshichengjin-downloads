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
  if(sub==="支付渠道手续费"){
   var rate=(S.payCfg&&S.payCfg.rate)||0;
   var t=aggTable(function(b){return b.method},"支付渠道");
   t.cols=["支付渠道","笔数","金额","占比","客单价","费率","手续费金额"];
   t.rows=t.rows.map(function(r){
    var isOnline=/微信|支付宝|云闪付|刷卡|组合/.test(r[0]);
    var rr=isOnline?rate:0;
    return [r[0],r[1],r[2],r[3],r[4],rr?rr+"‰":"0",
     r[2]*(rr/1000)]});
   t.total=["合计",cur.length,rev,100,cur.length?rev/cur.length:0,"",
    t.rows.reduce(function(a,r){return a+r[6]},0)];
   t.note="费率取支付设置当前费率（千分之"+rate+"），现金等线下方式不计手续费。";
   return t}
  if(sub==="储值券积分核销明细"){
   var led=allMemberLedger().filter(function(x){
     return repInRange(String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.name||"",x.phone||"",
     x.type,x.amount||0,x.points||0,x.note||""]});
   var cb=cur.filter(function(b){
     return (b.coupon||0)>0||(b.balUsed||0)>0||(b.pointsAmt||0)>0})
    .map(function(b){return [b.date+" "+b.time,b.memberName||"散客",
     b.memberPhone||"","账单核销 "+b.id,
     (b.coupon||0)+(b.balUsed||0)+(b.pointsAmt||0),
     b.pointsUsed||0,"券"+money(b.coupon||0)+" 余额"
      +money(b.balUsed||0)+" 积分"+money(b.pointsAmt||0)]});
   var rows=led.concat(cb).sort(function(a,b){
     return String(b[0])<String(a[0])?-1:1}).slice(0,200);
   return {cols:["时间","会员","手机号","类型","金额","积分","备注"],
    rows:rows,total:["合计","","","",rows.reduce(function(a,r){
      return a+(r[4]||0)},0),rows.reduce(function(a,r){
      return a+(r[5]||0)},0),""],
    note:"含会员储值积分流水与账单券/余额/积分核销，最多200条。"}}
  if(sub==="预付押金流水"){
   var _depRows=(S.depositLedger||[]).filter(function(x){
     return repInRange(x.bizDate||String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.kind,x.table||x.name||"",x.amount||0,
     x.method||"",x.status||"",x.note||""]});
   var _ppRows=(S.prepaidLedger||[]).filter(function(x){
     return repInRange(x.bizDate||String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.kind,x.name||"",x.amount||0,
     x.method||"",x.status||"",x.note||""]});
   var rows=_depRows.concat(_ppRows).sort(function(a,b){
     return String(b[0])<String(a[0])?-1:1});
   var busyRows=S.tables.filter(function(t){return (t.deposit||0)>0&&t.status==="busy"})
    .map(function(t){return ["","押金在桌",t.name,t.deposit,
     t.depositMethod||"现金","待抵扣","未结账"]});
   var _net=rows.reduce(function(a,r){
     return a+((r[1]==="收押金"||r[1]==="收预付")?r[3]
      :(r[1]==="退押金"||r[1]==="退预付")?-r[3]:0)},0);
   rows=rows.concat(busyRows);
   return {cols:["时间","类型","桌台/客人","押金/预付金额","方式","状态","备注"],
    rows:rows,total:["收退净额","","",Math.round(_net*100)/100,"","",""],
    note:"押金/预付真实流水(收/退/抵扣/转桌); 合计为收减退净额, 抵扣转桌不流动现金; 末尾押金在桌为未结桌台押金。"}}
  if(sub==="开票税额"){
   var inv=invoiceReportRecords();
   var rows=inv.map(function(r){return [r.billId,r.date,r.type,r.amount||0,
     r.taxAmt||0,r.taxRate||0,r.title||"",r.taxNo||"",r.status||""]});
   return {cols:["单号","日期","类型","开票金额","税额","税率%","发票抬头","税号","状态"],
    rows:rows,total:["合计（净额）","","",rows.reduce(function(a,r){
      return a+r[3]},0),rows.reduce(function(a,r){return a+r[4]},0),
     0,"","",""],
    note:"按发票记录含税金额和设置税率倒算，红冲为负数；实际以税务申报为准。"}}
  if(sub==="异常账单"){
   var rows=[];
   voided.forEach(function(b){rows.push([b.id,b.date,b.label,
     "退单",b.paid||0,b.method,b.cashier||""])});
   cur.forEach(function(b){
    if(b.refunded)rows.push([b.id,b.date,b.label,"已退款",
     b.paid||0,b.method,b.cashier||""]);
    if(!(b.paid>0))rows.push([b.id,b.date,b.label,"免单/零元单",
     b.paid||0,b.method,b.cashier||""]);
    if(b.discount!=null&&b.discount<70)rows.push([b.id,b.date,
     b.label,"低折扣 "+b.discount+"%",b.paid||0,b.method,
     b.cashier||""]);
    if(Math.abs(b.roundOff||0)>=5)rows.push([b.id,b.date,b.label,
     "抹零较大 "+money(b.roundOff),b.paid||0,b.method,
     b.cashier||""]);
    if((b.items||[]).some(function(i){
      return i.status==="returned"}))
     rows.push([b.id,b.date,b.label,"含退菜",b.paid||0,b.method,
      b.cashier||""])});
   rows.sort(function(a,b){return String(b[1])<String(a[1])?-1:1});
   return {cols:["单号","日期","桌台","异常类型","金额","支付方式","收银员"],
    rows:rows,total:["合计","","",rows.length+" 条",
     rows.reduce(function(a,r){return a+(r[4]||0)},0),"",""],
    note:"退单、退款、免单、低折扣、大额抹零、含退菜账单。"}}
  if(sub==="营业综合指标"){
   var busy=S.tables.filter(function(t){return t.status==="busy"});
   var span=dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :Math.min(dataRange,3650);
   var people=cur.reduce(function(a,b){return a+(b.people||0)},0);
   var seats=S.tables.reduce(function(a,t){return a+(t.seats||0)},0);
   var durations=cur.filter(function(b){return b.openedAt&&b.time})
    .map(function(b){
     var o=b.openedAt.split(":"),c=b.time.split(":");
     var d=(+c[0]*60+ +c[1])-(+o[0]*60+ +o[1]);
     return d>0&&d<720?d:0}).filter(Boolean);
   var avgDur=durations.length
    ?durations.reduce(function(a,x){return a+x},0)/durations.length:0;
   var waitAll=(S.waitCall||[]);
   var waitLost=waitAll.filter(function(q){
     return q.status==="cancelled"}).length;
   var logs=logsAll();
   function logN(re){return logs.filter(function(l){
     return re.test(l.act+" "+l.detail)}).length}
   var itemsQty=0,dishQty=0;
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    itemsQty+=i.qty;
    if(i.name!=="餐具"&&!/米饭|饮品|可乐|茶/.test(i.name))dishQty+=i.qty})});
   var memberBills=cur.filter(function(b){return b.memberPhone});
   var newCust=memberBills.filter(function(b){
    var m=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
    return m&&m.joinedAt&&repInRange(m.joinedAt)}).length;
   var cashBills=cur.filter(function(b){return b.method==="现金"});
   var hov=handoversAll().filter(function(x){
    return repInRange(x.date)&&isFormalHandover(x)});
   var roomBills=cur.filter(function(b){
    var t=S.tables.filter(function(x){return x.name===b.label})[0];
    return t&&(t.min>0||/包间/.test(t.type||""))});
   var roomLow=roomBills.filter(function(b){
    var t=S.tables.filter(function(x){return x.name===b.label})[0];
    return t&&t.min>0&&(b.paid||0)<t.min}).length;
   var weighed=repDishAgg(cur).filter(function(d){return d.weighed});
   var rows=[
    ["开台率",S.tables.length?(busy.length/S.tables.length*100).toFixed(1)+"%":"—","营业中 "+busy.length+" / "+S.tables.length+" 桌"],
    ["翻台率",S.tables.length&&span?(cur.filter(function(b){return (b.ctx||"table")==="table"}).length/(S.tables.length*span)).toFixed(2)+" 次/桌/天":"—","堂食单数÷桌数÷天数"],
    ["平均用餐时长",durations.length?Math.round(avgDur)+" 分钟":"暂无记录","按开台到结账时间，"+durations.length+" 单有记录"],
    ["等位流失",waitLost+" 组","等位取消数；等待中 "+waitAll.filter(function(q){return q.status==="waiting"}).length+" 组"],
    ["催菜次数",logN(/催菜/)+" 次","操作日志记录"],
    ["加菜记录",logN(/加菜/)+" 次","操作日志记录"],
    ["并台/联台/转台",logN(/并台|联台|转台/)+" 次","操作日志记录"],
    ["预结单",logN(/预结/)+" 次","操作日志记录"],
    ["未结账单",busy.filter(function(t){return !t.link}).length+" 桌 · "+money(busy.reduce(function(a,t){return a+(t.link?0:orderTotal(t.order))},0)),"含挂单 "+S.holds.length+" 单"],
    ["找零合计",money(cashBills.reduce(function(a,b){return a+(b.change||0)},0)),"现金单 "+cashBills.length+" 单"],
    ["长短款（交班差额）",money(hov.reduce(function(a,x){return a+(x.diff||0)},0)),"交班 "+hov.length+" 次"],
    ["现金盘点",money(cashBills.reduce(function(a,b){return a+(b.paid||0)},0)),"期内现金实收，交班现金 "+money(hov.reduce(function(a,x){return a+(x.cashAmt||0)},0))],
    ["渠道来源","堂食 "+cur.filter(function(b){return (b.ctx||"table")==="table"}).length+" 单 · 快餐/自提 "+cur.filter(function(b){return b.ctx==="fast"}).length+" 单 · 挂单 "+cur.filter(function(b){return b.ctx==="hold"}).length+" 单","外卖见外卖模块报表"],
    ["新老客","会员单 "+memberBills.length+" 单 · 新会员消费 "+newCust+" 单 · 散客 "+(cur.length-memberBills.length)+" 单","按会员开卡日期在期内判断新客"],
    ["评价/投诉/异常","投诉记录 "+logN(/投诉/)+" 次 · 异常拦截 "+((S.sec&&S.sec.events)||[]).length+" 次","评价见各平台商家后台"],
    ["就餐人数",people+" 人","记录了人数的账单合计"],
    ["开台桌数",cur.filter(function(b){return (b.ctx||"table")==="table"}).length+" 桌次","堂食结账单数"],
    ["连带率",cur.length?(itemsQty/cur.length).toFixed(2)+" 份/单":"—","菜品份数÷订单数"],
    ["坪效",S.store.area?money(rev/span/S.store.area)+"/㎡/天":"未填门店面积","店面设置填面积后自动算"],
    ["座位利用率",people&&seats?(people/(seats*span)*100).toFixed(1)+"%":"—","就餐人数÷座位数÷天数（粗算）"],
    ["出餐时长","暂无记录","后厨出品打点后统计"],
    ["退单原因",voided.length+" 单 · "+money(voided.reduce(function(a,b){return a+(b.voidedAmt!=null?b.voidedAmt:(b.paid||0))},0)),"退单合计，原因见账单明细"],
    ["券核销",money(cur.reduce(function(a,b){return a+(b.coupon||0)},0)),"优惠券抵扣合计"],
    ["储值/积分","余额抵扣 "+money(cur.reduce(function(a,b){return a+(b.balUsed||0)},0))+" · 积分抵扣 "+money(cur.reduce(function(a,b){return a+(b.pointsAmt||0)},0)),"会员流水见会员模块"],
    ["税费",money(cur.reduce(function(a,b){return a+(b.taxFee||0)},0)),"账单税费合计"],
    ["包间低消","包间单 "+roomBills.length+" 单 · 未达低消 "+roomLow+" 单","按桌台低消设置判断"],
    ["酒水寄存",logN(/寄存/)+" 次记录","操作日志记录"],
    ["称重损耗","称重菜 "+weighed.length+" 种 · 重量 "+weighed.reduce(function(a,d){return a+d.weight},0).toFixed(1)+" 斤","库存损耗见库存模块"],
    ["节假日/天气","—","按日期范围对照节假日与天气工具查看"]];
   return {cols:["指标","数值","说明"],rows:rows,total:null,
    note:""}}
  if(sub==="当前营业数据"){
   var busy=S.tables.filter(function(t){return t.status==="busy"});
   var rows=[["今日营业额",S.bills.filter(function(b){
      return !b.voided&&billBizDate(b)===today()})
     .reduce(function(a,b){return a+billGross(b)},0)],
    ["今日订单",S.bills.filter(function(b){
      return !b.voided&&billBizDate(b)===today()}).length],
    ["营业中桌台",busy.length],["空闲桌台",
     S.tables.filter(function(t){return t.status==="free"}).length],
    ["已预订桌台",S.tables.filter(function(t){
      return t.status==="reserved"}).length],
    ["在店人数",busy.reduce(function(a,t){return a+(t.people||0)},0)],
    ["在店待结金额",busy.reduce(function(a,t){
      return a+(t.link?0:orderTotal(t.order))},0)],
    ["挂单",S.holds.length],["等位",
     (S.waitCall||[]).filter(function(q){
      return q.status==="waiting"||q.status==="called"}).length]];
   return {cols:["指标","数值"],rows:rows,total:null,
    note:"实时数据，刷新页面更新。"}}
  if(sub==="账单查询"||sub==="收银明细"){
   var rows=cur.slice().sort(function(a,b){
     return (b.date+b.time)<(a.date+a.time)?-1:1}).slice(0,200)
    .map(function(b){return [b.id,b.date,b.time,b.label,
     b.ctx==="fast"?"快餐/自提":b.ctx==="hold"?"挂单":"堂食",
     b.people||0,(b.items||[]).length,b.subtotal||0,b.paid||0,
     b.method,b.cashier||"",b.waiter||"",b.memberName||"散客"]});
   return {cols:["单号","日期","时间","桌台/渠道","类型","人数","菜品数",
     "原价金额","实收金额","支付方式","收银员","服务员","会员"],
    rows:rows,total:["合计","","","","",cur.reduce(function(a,b){
      return a+(b.people||0)},0),"",
     cur.reduce(function(a,b){return a+(b.subtotal||0)},0),rev,"","","",""],
    note:"最多200单"}}
  if(sub==="收银汇总")return aggTable(function(b){return b.cashier||"未记录"},"收银员");
  if(sub==="综合营业日报"||sub==="日报"){
   var t=aggTable(function(b){return billBizDate(b)},"日期");
   /* 已锁日全退后重算为0也要留行, 与日结快照(已同步)三处对账 */
   (S.dayCloses||[]).forEach(function(x){
    if(repInRange(x.date)&&!t.rows.some(function(r){return r[0]===x.date}))
     t.rows.push([x.date,0,0,0,0,0,0,0,0])});
   t.rows.sort(function(a,b){return a[0]<b[0]?1:-1});
   t.note=lockedDiffNote();return t}
  if(sub==="周报"){
   return aggTable(function(b){var d=new Date(billBizDate(b)+"T12:00:00");
    d.setDate(d.getDate()-((d.getDay()+6)%7));
    return dateStr(d)+" 当周"},"周（周一）")}
  if(sub==="月报"){var _mt=aggTable(function(b){
    return billBizDate(b).slice(0,7)},"月份");
   (S.dayCloses||[]).forEach(function(x){var _m=x.date.slice(0,7);
    if(repInRange(x.date)&&!_mt.rows.some(function(r){return r[0]===_m}))
     _mt.rows.push([_m,0,0,0,0,0,0,0,0])});
   _mt.note=lockedDiffNote();return _mt}
  if(sub==="年报")return aggTable(function(b){return billBizDate(b).slice(0,4)+"年"},"年份");
  if(sub==="时段报表")return aggTable(function(b){
   return (b.time||"").slice(0,2)+":00"},"时段");
  if(sub==="市别报表")return aggTable(function(b){
   return marketNameForBill(b)},"市别");
  if(sub==="营收科目"){
   var itemsRev=0,ware=0;
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    if(i.tableware||i.name==="餐具")ware+=i.price*i.qty;
    else itemsRev+=i.price*i.qty})});
   var rows=[["菜品收入",itemsRev],["餐具费收入",ware],
    ["服务费",cur.reduce(function(a,b){return a+(b.serviceFee||0)},0)],
    ["打包费",cur.reduce(function(a,b){return a+(b.packFee||0)},0)],
    ["配送费",cur.reduce(function(a,b){return a+(b.deliveryFee||0)},0)],
    ["税费",cur.reduce(function(a,b){return a+(b.taxFee||0)},0)],
    ["其他费用",cur.reduce(function(a,b){return a+(b.otherFee||0)},0)],
    ["小费",cur.reduce(function(a,b){return a+(b.tipFee||0)},0)]]
    .map(function(r){return [r[0],r[1],rev?r[1]/rev*100:0]});
   return {cols:["营收科目","金额","占实收占比"],rows:rows,
    total:["实收合计",rev,100]}}
  if(sub==="结账科目")return aggTable(function(b){return b.method},"结账方式");
  if(sub==="优惠科目"){
   var rows=[["整单折扣",cur.reduce(function(a,b){
      return a+(b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)},0)],
    ["优惠券抵扣",cur.reduce(function(a,b){return a+(b.coupon||0)},0)],
    ["活动抵扣",cur.reduce(function(a,b){return a+(b.promoOff||0)},0)],
    ["会员活动抵扣",cur.reduce(function(a,b){
      return a+(b.memberPromoOff||0)},0)],
    ["积分抵扣",cur.reduce(function(a,b){return a+(b.pointsAmt||0)},0)],
    ["会员价让利",cur.reduce(function(a,b){return a+(b.memberSave||0)},0)],
    ["抹零",cur.reduce(function(a,b){return a+(b.roundOff||0)},0)],
    ["赠菜",cur.reduce(function(a,b){return a+(b.items||[])
      .filter(function(i){return isGiftItem(i)})
      .reduce(function(x,i){return x+i.price*i.qty},0)},0)],
    ["退菜",cur.reduce(function(a,b){return a+(b.items||[])
      .filter(function(i){return i.status==="returned"})
      .reduce(function(x,i){return x+i.price*i.qty},0)},0)],
    ["免单/零元单金额",0]]
    .map(function(r){return [r[0],r[1],rev?r[1]/rev*100:0]});
   return {cols:["优惠科目","让利金额","占实收占比"],rows:rows,
    total:["让利合计",rows.reduce(function(a,r){return a+r[1]},0),rev?rows.reduce(function(a,r){return a+r[1]},0)/rev*100:0],
    note:"免单/零元单 "+cur.filter(function(b){return !(b.paid>0)}).length
     +" 单；反结账记录 "+logsAll().filter(function(l){
      return l.act==="反结账"}).length+" 次。"}}
  if(sub==="会员卡营收"){
   var mb=cur.filter(function(b){return b.memberPhone});
   var t=repAggRows(tag(mb,function(b){return b.method}),
    tag(prev.filter(function(b){return b.memberPhone}),
     function(b){return b.method}),
    tag(yoy.filter(function(b){return b.memberPhone}),
     function(b){return b.method}),"支付方式");
   t.note="会员订单 "+mb.length+" 单，占全部订单 "
    +(cur.length?(mb.length/cur.length*100).toFixed(1):0)
    +"%，会员余额抵扣 "+money(cur.reduce(function(a,b){
     return a+(b.balUsed||0)},0))+"。";
   return t}
  if(sub==="团购核销"){
   var gl=(S.groupBuyLog||[]).filter(function(x){
    return repInRange(String(x.time||x.date||"").slice(0,10))});
   var rows=gl.map(function(x){return [String(x.time||x.date||""),
     x.platform||x.channel||"",x.name||x.title||"",x.code||"",
     x.qty||1,x.amount||x.amt||0,x.status||"已核销"]});
   var gb=cur.filter(function(b){
    return /团购/.test(b.method||"")||/团购/.test(b.promoName||"")});
   if(!rows.length)rows=gb.map(function(b){return [b.date+" "+b.time,
     b.method,b.promoName||"团购",b.id,1,b.paid||0,"已核销结账"]});
   return {cols:["时间","平台/方式","团购项目","券码/单号","数量","核销金额","状态"],
    rows:rows,total:["合计","","","",rows.reduce(function(a,r){
      return a+(r[4]||0)},0),rows.reduce(function(a,r){
      return a+(r[5]||0)},0),""]}}
  if(sub==="发票"){
   var inv=invoiceReportRecords();
   var _net=inv.reduce(function(a,r){return a+(r.amount||0)},0);
   return {cols:["单号","日期","类型","开票金额","税额","发票抬头","税号","状态","发票号"],
    rows:inv.map(function(r){return [r.billId,r.date,r.type,r.amount||0,
     r.taxAmt||0,r.title||"",r.taxNo||"",r.status||"",r.invoiceNo||"—"]}),
    total:["合计（净额）","","",_net,
     inv.reduce(function(a,r){return a+(r.taxAmt||0)},0),"","","",""],
    note:"一单一发票，红冲为负数；共 "+inv.length+" 条记录，净额 "+money(_net)+"。"}}
  if(sub==="押金签单挂账"){
   var rows=cur.filter(function(b){
     return (b.deposit||0)>0||b.sign||/签单|挂账/.test(b.method||"")})
    .map(function(b){return [b.id,b.date,b.label,b.deposit||0,
     b.sign||"",b.method,b.paid||0]});
   var busyDep=S.tables.filter(function(t){return (t.deposit||0)>0})
    .map(function(t){return ["未结押金","",t.name,t.deposit,"","",""]});
   rows=rows.concat(busyDep);
   return {cols:["单号","日期","桌台","押金金额","签单单位","结账方式","实收金额"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+(r[3]||0)},0),"","",rows.reduce(function(a,r){
      return a+(typeof r[6]==="number"?r[6]:0)},0)]}}
  if(sub==="抹零"){
   var rb=cur.filter(function(b){return (b.roundOff||0)!==0});
   return {cols:["单号","日期","桌台","原价金额","抹零金额","实收金额","收银员"],
    rows:rb.map(function(b){return [b.id,b.date,b.label,b.subtotal||0,
     b.roundOff||0,b.paid||0,b.cashier||""]}),
    total:["合计","","",rb.reduce(function(a,b){
      return a+(b.subtotal||0)},0),rb.reduce(function(a,b){
      return a+(b.roundOff||0)},0),rb.reduce(function(a,b){
      return a+(b.paid||0)},0),""]}}
  if(sub==="服务费餐具费"){
   var rows=cur.filter(function(b){
     return (b.serviceFee||0)>0||(b.tablewareFee||0)>0
      ||(b.items||[]).some(function(i){
        return i.tableware||i.name==="餐具"})})
    .map(function(b){
     var ware=(b.tablewareFee||0)+(b.items||[])
      .filter(function(i){return i.tableware||i.name==="餐具"})
      .reduce(function(a,i){return a+i.price*i.qty},0);
     return [b.id,b.date,b.label,b.people||0,b.serviceFee||0,ware,
      (b.serviceFee||0)+ware]});
   return {cols:["单号","日期","桌台","人数","服务费","餐具费","费用合计"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+(r[3]||0)},0),rows.reduce(function(a,r){
      return a+(r[4]||0)},0),rows.reduce(function(a,r){
      return a+(r[5]||0)},0),rows.reduce(function(a,r){
      return a+(r[6]||0)},0)]}}
  if(sub==="未结账单"){
   var rows=S.tables.filter(function(t){
     return t.status==="busy"&&!t.link})
    .map(function(t){return [t.name,t.area,t.people||0,t.openedAt||"",
     (t.order||[]).length,orderTotal(t.order),t.deposit||0,t.waiter||""]});
   var holds=S.holds.map(function(hd,hi){return [hd.label||("挂单 "+(hi+1)+(hd.time?" "+hd.time:"")),
     hd.fast?"快餐":"堂食",0,hd.time||"", (hd.items||[]).length,
     orderTotal(hd.items||[]),hd.deposit||0,""]});
   rows=rows.concat(holds);
   return {cols:["桌台/挂单","区域","人数","开台时间","菜品数","待结金额","押金金额","服务员"],
    rows:rows,total:["合计","",rows.reduce(function(a,r){
      return a+(r[2]||0)},0),"","",rows.reduce(function(a,r){
      return a+(r[5]||0)},0),rows.reduce(function(a,r){
      return a+(r[6]||0)},0),""]}}
  if(sub==="取消单"){
   return {cols:["单号","日期","时间","桌台","取消金额","支付方式","会员"],
    rows:voided.map(function(b){return [b.id,b.date,b.time,b.label,
     b.paid||0,b.method,b.memberName||"散客"]}),
    total:["合计","","","",voided.reduce(function(a,b){
      return a+(b.paid||0)},0),"",""],
    note:"退单共 "+voided.length+" 单。"}}
  if(sub==="异常审计"){
   var _ret=0,_retAmt=0,_gift=0,_giftAmt=0;
   cur.concat(voided).forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"){_ret+=i.qty;_retAmt+=i.price*i.qty}
    if(isGiftItem(i)){_gift+=i.qty;_giftAmt+=i.price*i.qty}})});
   var _disc=cur.reduce(function(a,b){return a+(b.discountAmt||0)
     +(b.couponAmt||0)+(b.promoAmt||0)+(b.pointsAmt||0)+(b.roundAmt||0)},0);
   var _free=cur.filter(function(b){return b.method==="免单"});
   var _logN=function(re){return logsAll().filter(function(l){
     return re.test((l.act||"")+(l.detail||""))}).length};
   var _rows=[["退菜",_ret+" 份",_retAmt,"账单菜品状态"],
    ["赠菜",_gift+" 份",_giftAmt,"账单菜品状态"],
    ["折扣/券/活动/积分/抹零让利",cur.length+" 单",_disc,"结账让利合计"],
    ["免单",_free.length+" 单",_free.reduce(function(a,b){
      return a+(b.payable||b.total||0)},0),"免单账单"],
    ["退单",voided.length+" 单",voided.reduce(function(a,b){
      return a+(b.paid||0)},0),"已作废账单"],
    ["反结账",_logN(/反结账/)+" 次",0,"操作日志"],
    ["改价",_logN(/改价/)+" 次",0,"操作日志"],
    ["真支付退款",cur.filter(function(b){return b.refunded}).length+" 单",
     cur.filter(function(b){return b.refunded}).reduce(function(a,b){
      return a+(b.paid||0)},0),"原路退款账单"]];
   return {cols:["异常项目","数量","金额","口径"],rows:_rows,
    total:["合计","",_rows.reduce(function(a,r){return a+(r[2]||0)},0),""],
    note:"防跑冒滴漏：退菜、赠菜、让利、免单、退单、反结账、改价、退款集中看，金额为账单口径。"}}
  if(sub==="操作日志报表"){
   var logs=logsAll();
   return {cols:["时间","操作","详情"],
    rows:logs.map(function(l){return [l.t,l.act,l.detail]}),
    total:null,note:"全部操作日志（含归档），含反结账、退单、改价等。"}}
  if(sub==="桌台区域"){
   var areaOf={};S.tables.forEach(function(t){areaOf[t.name]=t.area});
   return aggTable(function(b){
    return areaOf[b.label]||(b.ctx==="fast"?"快餐/自提":"其他")},"区域")}
  if(sub==="桌台翻台"){
   var span=dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :Math.min(dataRange,3650);
   var tm=repAgg(tag(cur.filter(function(b){
     return (b.ctx||"table")==="table"}),function(b){return b.label}),
    function(b){return b._k});
   var rows=S.tables.map(function(t){
    var x=tm[t.name]||{n:0,amt:0};
    var mine=cur.filter(function(b){return b.label===t.name
     &&(b.ctx||"table")==="table"});
    var ppl=mine.reduce(function(a,b){return a+(b.people||0)},0);
    var gross=decRound(mine.reduce(function(a,b){
      return a+billGross(b)},0),2);
    return [t.name,t.area,t.seats||0,x.n,gross,decRound(x.amt,2),
     span?x.n/span:0,ppl,x.n?decRound(x.amt/x.n,2):0]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["桌台","区域","座位数","订单数","营业额（原价）","实收",
     "翻台率(次/天)","就餐人数","桌均实收"],rows:rows,
    total:["合计","",S.tables.reduce(function(a,t){
      return a+(t.seats||0)},0),rows.reduce(function(a,r){
      return a+r[3]},0),decRound(rows.reduce(function(a,r){
      return a+r[4]},0),2),decRound(rows.reduce(function(a,r){
      return a+r[5]},0),2),
     S.tables.length&&span?rows.reduce(function(a,r){
      return a+r[3]},0)/(S.tables.length*span):0,
     rows.reduce(function(a,r){return a+r[7]},0),0],
    note:"营业额=账单原价（菜品+费用），实收=实际收款，两列分开不混口径。"}}
  if(sub==="档口出品"){
   var ds=repDishAgg(cur),m={};
   ds.forEach(function(d){
    if(!m[d.station])m[d.station]={n:0,qty:0,rev:0};
    m[d.station].n++;m[d.station].qty+=d.qty;m[d.station].rev+=d.rev});
   var tot=ds.reduce(function(a,d){return a+d.rev},0);
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].qty,m[k].rev,tot?m[k].rev/tot*100:0]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["档口","菜品种数","出品份数","销售额","占比"],rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     tot,100]}}
  if(sub==="口味做法"){
   var m={};
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    var note=(i.note||"").trim()||"无备注";
    note.split(/[，,、;；\/]/).forEach(function(part){
     part=part.trim();if(!part)return;
     if(!m[part])m[part]={n:0,qty:0,rev:0};
     m[part].n++;m[part].qty+=i.qty;m[part].rev+=i.price*i.qty})})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].qty,m[k].rev]})
    .sort(function(a,b){return b[2]-a[2]});
   return {cols:["口味/做法备注","出现单次","份数","关联销售额"],rows:rows,
    total:null}}
  if(sub==="套餐"||sub==="称重"||sub==="临时菜"){
   var ds=repDishAgg(cur).filter(function(d){
    return sub==="套餐"?d.combo:sub==="称重"?d.weighed:d.temp});
   var rows=ds.map(function(d){
    return [d.name,d.cat,d.qty,sub==="称重"?d.weight:d.rev,
     d.rev,d.cost,d.rev? (d.rev-d.cost)/d.rev*100:0]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["菜品","分类","销量",sub==="称重"?"重量(斤)":"销售额",
     "销售额","成本金额","毛利率"],rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+(typeof r[3]==="number"?r[3]:0)},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),0]}}
  if(sub==="沽清"){
   var ds=repDishAgg(cur),sold={};
   ds.forEach(function(d){sold[d.name]=d});
   var rows=S.dishes.filter(function(d){return d.soldout})
    .map(function(d){var x=sold[d.name];
     return [d.name,d.cat,d.price,x?x.qty:0,x?x.rev:0,"已沽清"]});
   return {cols:["菜品","分类","售价","期内销量","期内销售额","状态"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+r[3]},0),rows.reduce(function(a,r){return a+r[4]},0),""]}}
  if(sub==="等位"){
   var wq=(S.waitCall||[]);
   return {cols:["号码","姓名","人数","预约时间","状态","取号时间"],
    rows:wq.map(function(q){return [q.num,q.name,q.people,q.time||"立即",
     q.status==="waiting"?"等待中":q.status==="called"?"已叫号"
      :q.status==="seated"?"已入座":"已取消",q.createdAt||""]}),
    total:["合计","",wq.reduce(function(a,q){return a+(q.people||0)},0),
     "","",""],
    note:"等待中 "+wq.filter(function(q){
      return q.status==="waiting"}).length+" 组，已叫号 "
     +wq.filter(function(q){return q.status==="called"}).length+" 组。"}}
  if(sub==="预订到店率"){
   var rs=resScope(S.reservations,"sales").filter(function(r){return repInRange(r.date)});
   var m={};
   rs.forEach(function(r){
    var k=r.date;if(!m[k])m[k]={n:0,done:0,cancel:0,people:0};
    m[k].n++;m[k].people+=r.people||0;
    if(r.status==="已到店")m[k].done++;
    if(r.status==="已取消")m[k].cancel++});
   var rows=Object.keys(m).sort().reverse().map(function(k){
    var x=m[k];return [k,x.n,x.done,x.cancel,x.people,
     x.n?x.done/x.n*100:0]});
   var tn=rs.length,td=rs.filter(function(r){
     return r.status==="已到店"}).length;
   return {cols:["日期","预订数","已到店","已取消","预订人数","到店率"],
    rows:rows,total:["合计",tn,td,rs.filter(function(r){
      return r.status==="已取消"}).length,
     rs.reduce(function(a,r){return a+(r.people||0)},0),
     tn?td/tn*100:0]}}
  if(sub==="ABC菜单工程"||sub==="常点菜"||sub==="菜单汰换"){
   var dsx=repDishAgg(cur);
   var totX=dsx.reduce(function(a,d){return a+d.rev},0);
   if(sub==="常点菜"){
    var hot=dsx.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev}).slice(0,20);
    return {cols:["排名","菜品","分类","销量","销售额","占比"],
     rows:hot.map(function(d,i){return [i+1,d.name,d.cat,d.qty,d.rev,totX?d.rev/totX*100:0]}),
     total:["合计","","",hot.reduce(function(a,d){return a+d.qty},0),
      hot.reduce(function(a,d){return a+d.rev},0),
      totX?hot.reduce(function(a,d){return a+d.rev},0)/totX*100:0],
     note:"按所选日期范围销量前20。"}}
   if(sub==="ABC菜单工程"){
    var abc=dsx.slice().sort(function(a,b){return b.rev-a.rev}),accX=0;
    return {cols:["菜品","分类","销量","销售额","占比","累计占比","ABC","毛利率","建议"],
     rows:abc.map(function(d){var beforeX=totX?accX/totX*100:100;accX+=d.rev;
      var cum=totX?accX/totX*100:0;
      var lv=beforeX<70?"A":beforeX<90?"B":"C";
      return [d.name,d.cat,d.qty,d.rev,totX?d.rev/totX*100:0,cum,lv,
       d.rev?(d.rev-d.cost)/d.rev*100:0,
       lv==="A"?"主推":lv==="B"?"保留":"观察/汰换"]}),
     total:["合计","",abc.reduce(function(a,d){return a+d.qty},0),totX,totX?100:0,"","","",""],
     note:"按销售额累计占比分级：累计前70%为A、70%–90%为B、其余为C。"}}
   var soldX={};dsx.forEach(function(d){soldX[d.name]=d});
   var allX=(S.dishes||[]).map(function(d){
     return soldX[d.name]||{name:d.name,cat:d.cat||"其他",qty:0,rev:0,cost:0}});
   dsx.forEach(function(d){if(!allX.some(function(x){return x.name===d.name}))allX.push(d)});
   allX.sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
   var thirdX=Math.max(1,Math.ceil(allX.length/3));
   return {cols:["菜品","分类","销量","销售额","毛利率","建议"],
    rows:allX.map(function(d,i){
     return [d.name,d.cat,d.qty,d.rev,d.rev?(d.rev-d.cost)/d.rev*100:0,
      !d.qty?"零销量·考虑淘汰/改配方":
      i<thirdX?"引流/主推":
      i>=allX.length-thirdX?"考虑淘汰/改配方":"保留"]}),
    total:["合计","",allX.reduce(function(a,d){return a+d.qty},0),totX,"",""],
    note:"按所选日期范围销量排行，含零销量菜品；查近30天请选近30天。"}}
  if(sub==="菜品排行"||sub==="分类销售"||sub==="滞销菜品"){
   var ds=repDishAgg(cur);
   if(sub==="分类销售"){
    var m={};ds.forEach(function(d){
     if(!m[d.cat])m[d.cat]={qty:0,rev:0,cost:0};
     m[d.cat].qty+=d.qty;m[d.cat].rev+=d.rev;m[d.cat].cost+=d.cost});
    var tot=ds.reduce(function(a,d){return a+d.rev},0);
    var rows=Object.keys(m).map(function(k){
     return [k,m[k].qty,m[k].rev,tot?m[k].rev/tot*100:0,m[k].cost,
      m[k].rev?(m[k].rev-m[k].cost)/m[k].rev*100:0]})
     .sort(function(a,b){return b[2]-a[2]});
    return {cols:["分类","销量","销售额","占比","成本金额","毛利率"],
     rows:rows,total:["合计",rows.reduce(function(a,r){
       return a+r[1]},0),tot,tot?100:0,rows.reduce(function(a,r){
       return a+r[4]},0),tot?(tot-rows.reduce(function(a,r){return a+r[4]},0))/tot*100:0]}}
   var soldNames={};ds.forEach(function(d){soldNames[d.name]=1});
   var list=sub==="滞销菜品"
    ?ds.slice().sort(function(a,b){return a.qty-b.qty||a.rev-b.rev})
    :ds.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
   var tot2=ds.reduce(function(a,d){return a+d.rev},0);
   var rows=list.map(function(d,i){
    return [i+1,d.name,d.cat,d.qty,d.rev,tot2?d.rev/tot2*100:0,
     d.cost,d.rev?(d.rev-d.cost)/d.rev*100:0]});
   return {cols:["排名","菜品","分类","销量","销售额","占比","成本金额","毛利率"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+r[3]},0),tot2,tot2?100:0,rows.reduce(function(a,r){
      return a+r[6]},0),tot2?(tot2-rows.reduce(function(a,r){return a+r[6]},0))/tot2*100:0],
    note:sub==="滞销菜品"?"零销量 "
     +S.dishes.filter(function(d){return !soldNames[d.name]}).length
     +" 道："+S.dishes.filter(function(d){return !soldNames[d.name]})
      .slice(0,12).map(function(d){return d.name}).join("、"):""}}
  if(sub==="渠道占比"){
   ensureDelivery();
   var dl=S.delivery.orders.filter(function(o){
    return repInRange(o.date)
     &&["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0});
   var dine=cur.filter(function(b){return (b.ctx||"table")!=="fast"});
   var fast=cur.filter(function(b){return b.ctx==="fast"});
   var rows=[["堂食",dine.length,dine.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["快餐/自提",fast.length,fast.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["外卖",dl.length,dl.reduce(function(a,o){
      return a+dlOrderTotal(o)},0)]];
   var tot=rows.reduce(function(a,r){return a+r[2]},0);
   rows=rows.map(function(r){
    return [r[0],r[1],r[2],tot?r[2]/tot*100:0,r[1]?r[2]/r[1]:0]});
   return {cols:["渠道","订单数","金额","占比","客单价"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),tot,tot?100:0,(function(){var n=rows.reduce(function(a,r){return a+r[1]},0);return n?tot/n:0})()],
    note:"外卖与账单分开合计"}}
 return {cols:["项目","数值"],rows:[],total:null}
}
