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
