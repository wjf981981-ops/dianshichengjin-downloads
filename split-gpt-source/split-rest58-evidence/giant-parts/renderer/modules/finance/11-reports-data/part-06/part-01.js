/* split-deep2: modules/finance/11-reports-data.js 第3139-3950行 (part 6/6), 须按 loader 顺序加载, 函数体逐字未改 */
function vData(){
 var rangeLabel=dataRangeMode==="custom"?dataFrom+" 至 "+dataTo
  :dataRangeMode==="week"?"本周":dataRangeMode==="month"?"本月"
  :dataRangeMode==="year"?"本年":dataRange===1?"今日":dataRange===7?"近7天"
  :dataRange===30?"近30天":"全部";
 function inRange(b){
  if(dataRangeMode==="custom")return billBizDate(b)>=dataFrom&&billBizDate(b)<=dataTo;
  return billBizDate(b)>=daysAgo(dataRange-1)}
 function passF(b){
  if(dataPayF&&b.method!==dataPayF)return false;
  if(dataCtxF&&(b.ctx||"table")!==dataCtxF)return false;
  return true}
 var cur=S.bills.filter(function(b){return !b.voided&&inRange(b)&&passF(b)});
 var prev=dataRange>365&&dataRangeMode!=="custom"?[]:S.bills.filter(function(b){
  if(b.voided||!passF(b))return false;
  if(dataRangeMode==="custom"){
   var span=Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1;
   var pf=new Date(new Date(dataFrom).getTime()-span*86400000).toISOString().slice(0,10);
   return billBizDate(b)>=pf&&billBizDate(b)<dataFrom}
  return billBizDate(b)>=daysAgo(dataRange*2-1)&&billBizDate(b)<daysAgo(dataRange-1)});
 var voided=S.bills.filter(function(b){return b.voided&&inRange(b)&&passF(b)});
 function sum(list,f){return list.reduce(function(s,x){return s+f(x)},0)}
 var rev=sum(cur,function(b){return b.paid}),prevRev=sum(prev,function(b){return b.paid});
 var creditNew=sum(cur,function(b){return creditAmtOf(b)});
 var creditOwed=sum(cur,function(b){return creditOwedOf(b)});
 var creditN=cur.filter(function(b){return creditAmtOf(b)>0}).length;
 var change=prevRev?((rev-prevRev)/prevRev*100):(rev?100:0);
 var avg=cur.length?rev/cur.length:0;
 var subTotal=sum(cur,function(b){return b.subtotal||0});
 var grossTotal=sum(cur,function(b){return billGross(b)});
 var discAmt=sum(cur,function(b){
  return (b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)+(b.coupon||0)});
 var balUsed=sum(cur,function(b){return b.balUsed||0});
 var payMap={},ctxMap={},hourMap={},tableMap={},memberMap={};
 var dishMap={},catMap={},retMap={};
 var itemRev=0,itemCost=0,giftN=0,giftAmt=0,retN=0,retAmt=0,wareRev=0;
 cur.forEach(function(b){
  if(!payMap[b.method])payMap[b.method]={n:0,amt:0};
  payMap[b.method].n++;payMap[b.method].amt+=b.paid;
  var ctxName=b.ctx==="fast"?fastLabel():b.ctx==="hold"?"挂单结账":"堂食桌台";
  if(!ctxMap[ctxName])ctxMap[ctxName]={n:0,amt:0};
  ctxMap[ctxName].n++;ctxMap[ctxName].amt+=b.paid;
  var hh=(b.time||"").slice(0,2);
  if(hh){if(!hourMap[hh])hourMap[hh]={n:0,amt:0};hourMap[hh].n++;hourMap[hh].amt+=b.paid}
  if(b.ctx!=="fast"){
   if(!tableMap[b.label])tableMap[b.label]={n:0,amt:0};
   tableMap[b.label].n++;tableMap[b.label].amt+=b.paid}
  if(b.memberPhone){
   if(!memberMap[b.memberPhone])memberMap[b.memberPhone]={name:b.memberName||"会员",n:0,amt:0};
   memberMap[b.memberPhone].n++;memberMap[b.memberPhone].amt+=b.paid}
  (b.items||[]).forEach(function(i){
   if(i.status==="returned"){
    retN+=i.qty;retAmt+=i.price*i.qty;
    retMap[i.name]=(retMap[i.name]||0)+i.qty;return}
   if(isGiftItem(i)){giftN+=i.qty;giftAmt+=i.price*i.qty;return}
   if(i.tableware||i.name==="餐具"){wareRev+=i.price*i.qty;return}
   var d=dishById(i.dishId)||S.dishes.filter(function(x){return x.name===i.name})[0];
   var cost=(d&&d.cost!=null?d.cost:i.price*0.35)*(i.weight?i.weight*i.qty:i.qty);
   itemRev+=i.price*i.qty;itemCost+=cost;
   var key=d?d.name:i.name,cat=d?d.cat:"其他";
   if(!dishMap[key])dishMap[key]={name:key,cat:cat,qty:0,rev:0,cost:0};
   dishMap[key].qty+=i.qty;dishMap[key].rev+=i.price*i.qty;dishMap[key].cost+=cost;
   if(!catMap[cat])catMap[cat]={qty:0,rev:0};
   catMap[cat].qty+=i.qty;catMap[cat].rev+=i.price*i.qty})});
 var dishes=Object.keys(dishMap).map(function(k){var x=dishMap[k];
  x.margin=x.rev?((x.rev-x.cost)/x.rev*100):0;return x})
  .sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
 var cats=Object.keys(catMap).map(function(k){
  return{name:k,qty:catMap[k].qty,rev:catMap[k].rev}})
  .sort(function(a,b){return b.rev-a.rev});
 var soldNames={};dishes.forEach(function(d){soldNames[d.name]=1});
 var zeroSale=S.dishes.filter(function(d){return !soldNames[d.name]});
 var soldout=S.dishes.filter(function(d){return d.soldout});
 var margin=itemRev?((itemRev-itemCost)/itemRev*100):0;
 var memberBills=cur.filter(function(b){return b.memberPhone});
 var memberRev=sum(memberBills,function(b){return b.paid});
 var memberPhones=Object.keys(memberMap);
 var repeat=memberPhones.filter(function(p){return memberMap[p].n>=2}).length;
 var topMembers=memberPhones.map(function(p){
  return{name:memberMap[p].name,phone:p,n:memberMap[p].n,amt:memberMap[p].amt}})
  .sort(function(a,b){return b.amt-a.amt}).slice(0,8);
 var newMembers=S.members.filter(function(m){
  return m.joinedAt&&inRange({date:m.joinedAt})}).length;
 var levelMap={},sourceMap={};
 S.members.forEach(function(m){
  levelMap[m.level]=(levelMap[m.level]||0)+1;
  sourceMap[m.source||"未填来源"]=(sourceMap[m.source||"未填来源"]||0)+1});
 /* 实时桌台 */
 var busy=S.tables.filter(function(t){return t.status==="busy"});
 var reserved=S.tables.filter(function(t){return t.status==="reserved"});
 var free=S.tables.filter(function(t){return t.status==="free"});
 var inStore=sum(busy,function(t){return t.people||0});
 var seatsTotal=sum(S.tables,function(t){return t.seats||0});
 var pendingAmt=sum(busy,function(t){return t.link?0:orderTotal(t.order)});
 var todayPending={};
 resOfDay(localToday()).forEach(function(r){
  if(!todayPending[r.table])todayPending[r.table]=r});
 var holdsAmt=sum(S.holds,function(hd){return orderTotal(hd.items)});
 var queueWait=S.queue.filter(function(q){return q.status==="waiting"}).length;
 var queueCalled=S.queue.filter(function(q){return q.status==="called"}).length;
 var waitN=(S.waitCall||[]).filter(function(q){
  return q.status==="waiting"||q.status==="called"}).length;
 var resToday=resOfDay(localToday());
 var lowStock=S.inventory.filter(function(i){return i.qty<=i.warn});
 var lossItems=S.inventory.filter(function(i){return (i.loss||0)>0});
 var printFail=(S.printQueue||[]).filter(function(j){
  return j.status==="failed"||j.status==="queued"}).length;
 var now=new Date();
 var clock=String(now.getHours()).padStart(2,"0")+":"
  +String(now.getMinutes()).padStart(2,"0")+":"
  +String(now.getSeconds()).padStart(2,"0");
 var _ch={dine:{orders:0,gross:0,paid:0},fast:{orders:0,gross:0,paid:0},other:{orders:0,gross:0,paid:0}};
 cur.forEach(function(b){var k=b.ctx==="fast"?"fast":(!b.ctx||b.ctx==="table")?"dine":"other";
  _ch[k].orders++;_ch[k].gross+=billGross(b);_ch[k].paid+=b.paid});
 /* 挂账还款同口径计入支付/渠道(与现金流/dayStats实收一致,rev本体不动):
    payMap供支付情况/支付汇总卡/导出/打印报表同享,_ch供渠道表,ctx/hour/table同步 */
 var _vdRepayN=0,_vdRepayAmt=0,_vdRepayDine=0,_vdRepayFast=0;
 (S.creditPayments||[]).forEach(function(r){
  if(!inRange({bizDate:r.bizDate||r.date}))return;
  if(dataPayF&&r.method!==dataPayF)return;
  var _ob=S.bills.filter(function(x){return x.id===r.billId})[0];
  var _ctx=(_ob&&_ob.ctx)||"table";
  if(dataCtxF&&_ctx!==dataCtxF)return;
  var k=r.method||"其他";
  if(!payMap[k])payMap[k]={n:0,amt:0};payMap[k].n++;payMap[k].amt+=r.amount||0;
  var ck=_ctx==="fast"?"fast":(_ctx==="table"?"dine":"other");
  _ch[ck].paid+=r.amount||0;
  if(_ctx==="fast")_vdRepayFast+=r.amount||0;else _vdRepayDine+=r.amount||0;
  var ctxName=_ctx==="fast"?fastLabel():_ctx==="hold"?"挂单结账":"堂食桌台";
  if(!ctxMap[ctxName])ctxMap[ctxName]={n:0,amt:0};
  ctxMap[ctxName].n++;ctxMap[ctxName].amt+=r.amount||0;
  var hh=(r.time||"").slice(0,2);
  if(hh){if(!hourMap[hh])hourMap[hh]={n:0,amt:0};hourMap[hh].n++;hourMap[hh].amt+=r.amount||0}
  if(_ctx!=="fast"&&_ob&&_ob.label){
   if(!tableMap[_ob.label])tableMap[_ob.label]={n:0,amt:0};
   tableMap[_ob.label].n++;tableMap[_ob.label].amt+=r.amount||0}
  _vdRepayN++;_vdRepayAmt+=r.amount||0});
 var _payRev=rev+_vdRepayAmt,_payN=cur.length+_vdRepayN;
 window._bizReportText=bizReportText({
  date:today(),channels:_ch,
  gross:sum(cur,function(b){return billGross(b)}),
  paid:_payRev,orders:cur.length,avg:avg,
  pays:Object.keys(payMap).map(function(k){
   return{name:k,n:payMap[k].n,amt:payMap[k].amt}}),
  cashAmt:payMap["现金"]?payMap["现金"].amt:0,
  cashN:payMap["现金"]?payMap["现金"].n:0,
  voidedN:voided.length,
  voidedAmt:sum(voided,function(b){return b.voidedAmt!=null?b.voidedAmt:b.paid}),
  busy:busy.length,pendingAmt:pendingAmt,holds:S.holds.length},
  rangeLabel+" "+today());
 /* 黑金店名头 */
 var h='<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+money(_payRev)+'</div><div class="l">'+rangeLabel+"实收营业额（含挂账还款）</div></div>"
  +'<div><div class="v">'+cur.length+' 单</div><div class="l">订单 · 客单 '+money(avg)+"</div></div>"
  +'<div><div class="v">'+busy.length+" / "+S.tables.length+'</div><div class="l">营业中桌台</div></div>'
  +'<div><div class="v">'+money(pendingAmt)+'</div><div class="l">在店待结金额</div></div>'
  +'<div><div class="v">'+inStore+' 人</div><div class="l">当前在店</div></div>'
  +"</div></div>";
 h+='<div class="row" style="margin-bottom:18px"><div class="tabs" style="margin:0">'
  +[["1","今日"],["week","本周"],["7","近7天"],["month","本月"],["30","近30天"],["year","本年"],["all","全部"]].map(function(r){
    return '<button data-act="data-range" data-v="'+r[0]+'" class="'
     +(dataRangeMode===r[0]?"on":"")+'">'+r[1]+"</button>"}).join("")+"</div>"
  +'<span class="row" style="gap:6px"><input type="date" id="data-from" value="'
  +esc(dataFrom)+'" aria-label="开始日期"><span class="muted">至</span>'
  +'<input type="date" id="data-to" value="'+esc(dataTo)+'" aria-label="结束日期">'
  +'<button class="btn'+(dataRangeMode==="custom"?" pri":"")
  +'" data-act="data-custom">查询</button></span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="biz-report-range-print">打印营业报表</button>'
  +(dayCloseShow()?'<button class="btn big" data-act="daily-print">打印日结</button>'
   +'<button class="btn big" data-act="daily-report">日结</button>'
   +'<button class="btn big" data-act="handover">交班 <small>F8</small></button>':"")
  +'<button class="btn" data-act="data-refresh">刷新实时数据</button>'
  +'<button class="btn" data-act="data-report-export">导出报表 Excel</button>'
  +'<button class="btn" data-act="export-csv">导出账单 CSV</button></div>'
  +'<div class="row" style="margin-bottom:18px"><span class="muted">筛选</span>'
  +'<select id="data-pay-f" aria-label="按支付方式筛选"><option value="">全部支付方式</option>'
  +Object.keys(S.bills.reduce(function(m,b){if(b.method)m[b.method]=1;return m},{}))
    .map(function(k){return '<option value="'+esc(k)+'"'
     +(dataPayF===k?" selected":"")+">"+esc(k)+"</option>"}).join("")
  +'</select><select id="data-ctx-f" aria-label="按渠道筛选">'
  +[["","全部渠道"],["table","堂食桌台"],["fast","快餐/自提"],["hold","挂单结账"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +(dataCtxF===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select><button class="btn" data-act="data-filter">查询</button>'
  +((dataPayF||dataCtxF)?'<button class="btn" data-act="data-filter-clear">清除筛选</button>'
    +'<span class="muted">已筛选：'+esc(dataPayF||"全部支付")+" · "
    +esc(dataCtxF==="table"?"堂食桌台":dataCtxF==="fast"?"快餐/自提"
      :dataCtxF==="hold"?"挂单结账":"全部渠道")+"</span>":"")
  +"</div>";
 h+='<div class="card rep-big" style="margin-bottom:18px"><h3>堂食 / '+esc(fastLabel())+' / 合计 · '+rangeLabel+'</h3>'
  +'<table><tr><th>渠道</th><th>订单</th><th>营业额</th><th>实收</th><th>占比</th></tr>'
  +channelSplit({channels:_ch,orders:cur.length,paid:_payRev}).map(function(r){
    return '<tr><td><b>'+esc(r[0])+'</b></td><td>'+r[1].orders+' 单</td><td>'
     +money(r[0]==="合计"?grossTotal:(r[1].gross||0))+'</td><td><b>'+money(r[1].paid)+'</b></td><td>'
     +(_payRev?Math.round(r[1].paid/_payRev*1000)/10:0)+'%</td></tr>'}).join("")
  +'</table></div>';
 /* KPI */
 function kpi(label,val,sub){
  return '<div class="card rep-big"><div class="l">'+label+'</div><div class="v">'+val
   +'</div><div class="s">'+sub+"</div></div>"}
 h+='<div class="kpi">'
  +kpi(rangeLabel+"实收营业额（含挂账还款）",money(_payRev),
    "账单实收 "+money(rev)+" + 挂账还款 "+money(_vdRepayAmt)
    +"（"+_vdRepayN+" 笔，与支付汇总同口径）"
    +(prevRev?" · 较上期账单实收 <span class='"+(change>=0?"up":"down")+"'>"
      +(change>=0?"涨 ":"跌 ")+Math.abs(change).toFixed(1)+"%</span>":"")
    +" · 菜品原价 "+money(subTotal)
    +" · 挂账应收 "+money(creditOwed)+"（不计实收）")
  +kpi(rangeLabel+"订单",cur.length+" 单","客单价 "+money(avg)
    +(cur.length?" · 最高单 "+money(Math.max.apply(null,cur.map(function(b){return b.paid}))):""))
  +kpi("毛利额（原价−成本）",money(itemRev-itemCost),"综合毛利率 "+margin.toFixed(1)+"% · 成本 "+money(itemCost)+" · 原价 "+money(itemRev))
  +kpi("优惠让利",money(discAmt),"折扣+券抵扣 · 会员余额抵扣 "+money(balUsed))
  +kpi("营业中桌台",busy.length+" / "+S.tables.length,
    "上座率 "+pct(busy.length,S.tables.length)+" · 空闲 "+free.length+" 桌 · 已预订 "+reserved.length+" 桌")
  +kpi("在店待结",money(pendingAmt),"在店 "+inStore+" 人 · 座位占用 "+pct(inStore,seatsTotal)
    +(busy.length?" · 桌均 "+money(pendingAmt/Math.max(1,busy.filter(function(t){return !t.link}).length)):""))
  +kpi("会员消费",money(memberRev),"会员订单 "+memberBills.length+" 单 · 占比 "
    +pct(memberBills.length,cur.length)+" · 复购率 "
    +(memberPhones.length?(repeat/memberPhones.length*100).toFixed(0):0)+"%")
  +kpi("会员总数",S.members.length+" 人",rangeLabel+"新增 "+newMembers+" 人 · 余额合计 "
    +money(sum(S.members,function(m){return m.balance||0})))
  +kpi("今日预订待到店",resToday.length+" 单","等位等待 "+waitN+" 组 · 叫号待叫 "+queueWait
    +" 号"+(queueCalled?" · 正在叫 "+queueCalled+" 号":""))
  +kpi("挂单",S.holds.length+" 单","挂单金额 "+money(holdsAmt))
  +kpi("退单",voided.length+" 单","退单金额 "
    +money(sum(voided,function(b){return b.voidedAmt!=null?b.voidedAmt:b.paid}))+" · 退菜 "+retN+" 份 "+money(retAmt))
  +kpi("库存预警",lowStock.length+" 项","沽清 "+soldout.length+" 道菜 · 餐具收入 "+money(wareRev))
  +"</div>";
 /* 桌台 */
 h+='<div class="card rep-big"><h3>桌台 <span class="muted" style="font-weight:650"></span></h3>'
  +'<div class="res-legend">'
  +'<span><i style="background:#00a870"></i>空闲 '+free.length+' 桌</span>'
  +'<span><i style="background:#ff7a1a"></i>营业中 '+busy.length+' 桌</span>'
  +'<span><i style="background:#3182f6"></i>已预订 '+reserved.length+' 桌</span>'
  +'<span>在店 '+inStore+" 人 · 待结 "+money(pendingAmt)+"</span></div>"
  +'<div class="occ-track" role="img" aria-label="桌台上座率 '
  +pct(busy.length,S.tables.length)+'"><div class="occ-fill" style="width:'
  +(S.tables.length?busy.length/S.tables.length*100:0)+'%"></div></div>'
  +'<div class="muted" style="margin:8px 0 4px">上座率 '+pct(busy.length,S.tables.length)
  +" · 座位占用 "+inStore+" / "+seatsTotal+"（"+pct(inStore,seatsTotal)+"）</div>";
 var areas=S.areas.slice();
 S.tables.forEach(function(t){if(areas.indexOf(t.area)<0)areas.push(t.area)});
 areas.forEach(function(area){
  var list=S.tables.filter(function(t){return t.area===area});
  if(!list.length)return;
  var aBusy=list.filter(function(t){return t.status==="busy"}).length;
  h+='<div class="res-area">'+esc(area)+' <span class="muted">营业中 '+aBusy+" / "+list.length
   +" 桌</span></div><div class='res-grid'>"
   +list.map(function(t){
     var main=t.link?tableById(t.link):null,ms=linkMembers(t),r=todayPending[t.name];
     var badge=t.status==="busy"?'<span class="badge b-busy">营业中</span>'
      :t.status==="reserved"?'<span class="badge b-res">已预订</span>'
      :'<span class="badge b-free">空闲</span>';
     if(ms.length||main)badge+=' <span class="badge b-res">联台</span>';
     var detail="";
     if(main)detail="主桌 "+esc(main.name);
     else if(t.status==="busy"){
      var q=t.order.reduce(function(s,i){return s+i.qty},0);
      detail=t.people+"人 · 已点 "+q+" 份<br>"+money(orderTotal(t.order))
       +(t.openedAt?"<br>"+esc(t.openedAt)+" 开台":"")
       +(t.memberId&&memberById(t.memberId)?"<br>会员 "+esc(memberById(t.memberId).name):"")}
     else if(r)detail=esc(r.time)+" "+esc(r.name)+" "+r.people+"人";
     return '<button class="res-table st-'+t.status+'" data-act="data-table" data-id="'+t.id
      +'" aria-label="'+esc(t.name)+" "
      +(t.status==="busy"?"营业中，点开看点菜情况":t.status==="reserved"?"已预订":"空闲")+'">'
      +tableGraphic(t,t.status)+tableStatusEmoji(t.status)+"<b>"+esc(t.name)+"</b> "+badge
      +'<div class="rt-sub">'+esc(t.type)+" · "+t.seats+"人桌</div>"
      +(detail?'<div class="rt-detail">'+detail+"</div>":"")+"</button>"}).join("")
   +"</div>"});
 h+="</div>";
