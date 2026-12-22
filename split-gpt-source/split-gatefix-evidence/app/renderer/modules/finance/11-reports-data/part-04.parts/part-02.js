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
