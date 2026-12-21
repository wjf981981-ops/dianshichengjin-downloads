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
 /* 营收趋势 + 支付情况 */
 var trendDays=dataRange===1?7:Math.min(dataRange,30),trend=[];
 for(var ti=trendDays-1;ti>=0;ti--){
  var ds=daysAgo(ti);
  trend.push({d:ds.slice(5),rev:sum(S.bills.filter(function(b){
   return !b.voided&&billBizDate(b)===ds}),function(b){return b.paid}),
   n:S.bills.filter(function(b){return !b.voided&&billBizDate(b)===ds}).length})}
 var maxTrend=Math.max.apply(null,trend.map(function(x){return x.rev}).concat([1]));
 h+='<div class="cols"><div class="card rep-big"><h3>营收趋势 · 近'+trendDays+'天</h3><div class="trend">'
  +trend.map(function(x){
    return "<div title='"+x.d+" 实收 "+money(x.rev)+" · "+x.n+" 单'><span class='tv'>"
     +(x.rev?Math.round(x.rev):"")+"</span><div class='tb' style='height:"
     +Math.max(3,x.rev/maxTrend*100)+"%'></div><span class='tl'>"+x.d+"</span></div>"}).join("")
  +"</div><p class='muted'>"+rangeLabel+"实收营业额 <b>"+money(rev)+"</b>"
  +(prevRev?"，上期 "+money(prevRev)+"，<span class='"+(change>=0?"up":"down")+"'>"
    +(change>=0?"涨 ":"跌 ")+Math.abs(change).toFixed(1)+"%</span>":"")
  +"；订单 "+cur.length+" 单，客单价 "+money(avg)+"，毛利额 "+money(itemRev-itemCost)+"</p></div>";
 var payList=Object.keys(payMap).map(function(k){
  return{name:k,n:payMap[k].n,amt:payMap[k].amt}})
  .sort(function(a,b){return b.amt-a.amt});
 var payColors=["#a97c3f","#00a870","#3182f6","#ff7a1a","#8c6bb8","#c93b32","#5a8a72"];
 h+='<div class="card rep-big"><h3>支付情况 · '+rangeLabel+'</h3>';
 if(payList.length&&_payRev>0){
  var circ=2*Math.PI*52,off=0;
  var segs=payList.map(function(p,i){
   var len=p.amt/_payRev*circ,s='<circle cx="70" cy="70" r="52" fill="none" stroke="'
    +payColors[i%payColors.length]+'" stroke-width="22" stroke-dasharray="'
    +Math.max(0,len-2)+" "+(circ-len+2)+'" stroke-dashoffset="'+(-off)
    +'" transform="rotate(-90 70 70)"/>';
   off+=len;return s}).join("");
  h+='<div class="donut-wrap"><svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label="支付方式占比图">'
   +segs+'<text x="70" y="66" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">'
   +money(_payRev)+'</text><text x="70" y="84" text-anchor="middle" font-size="11" fill="currentColor" opacity=".55">'
   +rangeLabel+'实收</text></svg><div class="donut-legend">'
   +payList.map(function(p,i){
     return "<div><i style='background:"+payColors[i%payColors.length]+"'></i><b>"
      +esc(p.name)+"</b> "+money(p.amt)+' <span class="muted">'+pct(p.amt,_payRev)
      +" · "+p.n+" 单</span></div>"}).join("")
   +(creditNew>0?'<div><i style="background:#ff7a1a"></i><b>挂账应收</b> '
     +money(creditOwed)+' <span class="muted">不计实收 · '+creditN+" 单</span></div>":"")
   +"</div></div>";
 }else h+='<div class="muted">'+rangeLabel+'暂无账单</div>';
 h+="</div></div>";
 /* 分时 + 渠道/桌台营收 */
 var hourList=Object.keys(hourMap).sort().map(function(k){
  return{h:k,n:hourMap[k].n,amt:hourMap[k].amt}});
 var maxHour=Math.max.apply(null,hourList.map(function(x){return x.amt}).concat([1]));
 var peak=hourList.slice().sort(function(a,b){return b.n-a.n})[0];
 h+='<div class="cols"><div class="card rep-big"><h3>分时营业额 · 客流时段</h3>'
  +(hourList.length?hourList.map(function(x){
     return barRow(x.h+":00",x.amt,maxHour,money(x.amt)+" · "+x.n+" 单")}).join("")
    +'<p class="muted">高峰时段 '+(peak?peak.h+":00（"+peak.n+" 单）":"—")
    +"</p>"
    :'<div class="muted">暂无数据</div>')+"</div>";
 var ctxList=Object.keys(ctxMap).map(function(k){
  return{name:k,n:ctxMap[k].n,amt:ctxMap[k].amt}})
  .sort(function(a,b){return b.amt-a.amt});
 var maxCtx=Math.max.apply(null,ctxList.map(function(x){return x.amt}).concat([1]));
 var tableRank=Object.keys(tableMap).map(function(k){
  return{name:k,n:tableMap[k].n,amt:tableMap[k].amt}})
  .sort(function(a,b){return b.amt-a.amt}).slice(0,6);
 h+='<div class="card rep-big"><h3>渠道分析 · 桌台营收排行</h3>'
  +(ctxList.length?ctxList.map(function(x){
     return barRow(x.name,x.amt,maxCtx,money(x.amt)+" · "+pct(x.amt,_payRev)+" · "+x.n+" 单","o")}).join("")
    :'<div class="muted">暂无数据</div>')
  +(tableRank.length?"<table><tr><th>桌台</th><th>单数</th><th>营收</th><th>桌均</th></tr>"
    +tableRank.map(function(x){
      return "<tr><td><b>"+esc(x.name)+"</b></td><td>"+x.n
       +'</td><td class="money">'+money(x.amt)+"</td><td>"+money(x.amt/x.n)+"</td></tr>"}).join("")
    +"</table>":"")
  +"</div></div>";
 /* 销售排行 + 分类 */
 var maxQty=dishes.length?dishes[0].qty:1;
 h+='<div class="cols"><div class="card rep-big"><h3>销售排行 · '+rangeLabel+'菜品销量</h3>'
  +(dishes.length?"<table><tr><th>菜品</th><th>销量</th><th>营收</th><th>毛利率</th></tr>"
    +dishes.slice(0,10).map(function(d,i){
      return "<tr><td>"+(i+1)+". <b>"+esc(d.name)+"</b> <span class='muted'>"+esc(d.cat)
       +"</span></td><td>"+d.qty+" 份</td><td class='money'>"+money(d.rev)+"</td><td>"
       +d.margin.toFixed(0)+'% <span class="badge '
       +(d.margin>=70?"b-free":d.margin<50?"b-busy":"b-res")+'">'
       +(d.margin>=70?"利润菜":d.margin<50?"低毛利":"健康")+"</span></td></tr>"}).join("")
    +"</table>"
    +dishes.slice(0,5).map(function(d){
      return barRow(d.name,d.qty,maxQty,d.qty+" 份 · "+pct(d.rev,itemRev))}).join("")
    :'<div class="muted">暂无销量</div>')
  +"</div>";
 var maxCat=cats.length?cats[0].rev:1;
 h+='<div class="card rep-big"><h3>分类销售 · 滞销与退赠</h3>'
  +(cats.length?cats.map(function(c){
     return barRow(c.name,c.rev,maxCat,money(c.rev)+" · "+pct(c.rev,itemRev)+" · "+c.qty+" 份","o")}).join("")
    :'<div class="muted">暂无数据</div>')
  +'<p class="muted" style="margin-top:12px">退菜 '+retN+" 份（"+money(retAmt)+"）"
  +(Object.keys(retMap).length?" · 最多 "
    +Object.keys(retMap).sort(function(a,b){return retMap[b]-retMap[a]})
      .slice(0,3).map(function(k){return esc(k)+"×"+retMap[k]}).join("、"):"")
  +"；赠菜 "+giftN+" 份（"+money(giftAmt)+"）；餐具收入 "+money(wareRev)+"</p>"
  +'<p class="muted">已沽清 '+soldout.length+" 道"
  +(soldout.length?"："+soldout.map(function(d){return esc(d.name)}).join("、"):"")
  +"；"+rangeLabel+"零销量 "+zeroSale.length+" 道"
  +(zeroSale.length?"："+zeroSale.slice(0,8).map(function(d){return esc(d.name)}).join("、")
    +(zeroSale.length>8?" 等":""):"")+"</p>"
  +"</div></div>";
 /* 区域桌台分析 */
 h+='<div class="card rep-big"><h3>区域桌台分析 · 实时</h3>'
  +"<table><tr><th>区域</th><th>桌数</th><th>营业中</th><th>上座率</th><th>在店人数</th><th>待结金额</th></tr>"
  +areas.map(function(area){
    var list=S.tables.filter(function(t){return t.area===area});
    if(!list.length)return"";
    var ab=list.filter(function(t){return t.status==="busy"});
    return "<tr><td><b>"+esc(area)+"</b></td><td>"+list.length+"</td><td>"+ab.length
     +"（空闲 "+list.filter(function(t){return t.status==="free"}).length
     +" · 预订 "+list.filter(function(t){return t.status==="reserved"}).length
     +"）</td><td>"+pct(ab.length,list.length)
     +"</td><td>"+sum(ab,function(t){return t.people||0})
     +' 人</td><td class="money">'
     +money(sum(ab,function(t){return t.link?0:orderTotal(t.order)}))+"</td></tr>"}).join("")
  +"</table></div>";
 /* 会员分析 */
 var maxLevel=Math.max.apply(null,Object.keys(levelMap).map(function(k){return levelMap[k]}).concat([1]));
 h+='<div class="cols"><div class="card rep-big"><h3>会员分析</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">会员总数</div><div class="v">'+S.members.length+" 人</div></div>"
  +'<div><div class="l">'+rangeLabel+'新增</div><div class="v">'+newMembers+" 人</div></div>"
  +'<div><div class="l">余额合计</div><div class="v">'
  +money(sum(S.members,function(m){return m.balance||0}))+"</div></div>"
  +'<div><div class="l">积分合计</div><div class="v">'
  +sum(S.members,function(m){return m.points||0})+"</div></div>"
  +'<div><div class="l">会员订单占比</div><div class="v">'+pct(memberBills.length,cur.length)+"</div></div>"
  +'<div><div class="l">复购率</div><div class="v">'
  +(memberPhones.length?(repeat/memberPhones.length*100).toFixed(0):0)+"%</div></div></div>"
  +Object.keys(levelMap).map(function(k){
    return barRow(k,levelMap[k],maxLevel,levelMap[k]+" 人")}).join("")
  +Object.keys(sourceMap).map(function(k){
    return barRow(k,sourceMap[k],Math.max.apply(null,Object.keys(sourceMap).map(function(x){return sourceMap[x]}).concat([1])),
     sourceMap[k]+" 人","o")}).join("")
  +"</div>";
 h+='<div class="card rep-big"><h3>会员消费排行 · '+rangeLabel+'</h3>'
  +(topMembers.length?"<table><tr><th>会员</th><th>电话</th><th>单数</th><th>消费</th></tr>"
    +topMembers.map(function(m){
      return "<tr><td><b>"+esc(m.name)+"</b>"
     +(m.blacklist?' <span class="badge" style="background:#fee4e2;color:#b42318">黑名单</span>':"")
     +'<div class="muted">'+esc(memSegment(m))+" · "+esc(m.cardType||"个人卡")
     +" · "+esc(m.source||"")+"</div>"
     +(memAutoTags(m).length?'<div class="muted">'+memAutoTags(m).map(esc).join("、")+"</div>":"")
     +"</td><td class=\"rep-phone\">"+esc(m.phone||"")+"</td><td>"+m.n
       +' 单</td><td class="money">'+money(m.amt)+"</td></tr>"}).join("")+"</table>"
    :'<div class="muted">'+rangeLabel+'暂无会员消费</div>')
  +"</div></div>";
 /* 运营 + 库存 */
 var resRange=S.reservations.filter(function(r){
  return r.date>=daysAgo(dataRange-1)});
 var resDone=resRange.filter(function(r){return r.status==="已到店"}).length;
 var resCancel=resRange.filter(function(r){return r.status==="已取消"}).length;
 h+='<div class="cols"><div class="card rep-big"><h3>预订 · 等位 · 叫号 · 挂单</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">今日待到店预订</div><div class="v">'+resToday.length+" 单</div></div>"
  +'<div><div class="l">'+rangeLabel+'预订</div><div class="v">'+resRange.length
  +" 单</div></div>"
  +'<div><div class="l">已到店 / 已取消</div><div class="v">'+resDone+" / "+resCancel+"</div></div>"
  +'<div><div class="l">等位等待</div><div class="v">'+waitN+" 组</div></div>"
  +'<div><div class="l">叫号待叫</div><div class="v">'+queueWait+" 号</div></div>"
  +'<div><div class="l">挂单</div><div class="v">'+S.holds.length+" 单 · "+money(holdsAmt)+"</div></div></div>"
  +(resToday.length?resToday.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><b>'
      +esc(r.time)+"</b><span>"+esc(r.name)+" "+r.people+"人 · "+esc(r.table)
      +(r.note?" · "+esc(r.note):"")+"</span></div>"}).join("")
    :'<p class="muted">暂无待到店预订</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="go" data-v="reserve">看预订</button>'
  +'<button class="btn" data-act="go" data-v="call">等位</button>'
  +'<button class="btn" data-act="go" data-v="holds">挂单</button></div></div>';
 h+='<div class="card rep-big"><h3>库存 · 损耗 · 打印</h3>'
  +(S.inventory.length?"<table><tr><th>原料</th><th>库存</th><th>预警线</th><th>损耗</th><th>状态</th></tr>"
    +S.inventory.map(function(i){
      var low=i.qty<=i.warn;
      return "<tr><td><b>"+esc(i.name)+"</b></td><td>"+i.qty+" "+esc(i.unit)
       +"</td><td>"+i.warn+" "+esc(i.unit)+"</td><td>"+(i.loss||0)+" "+esc(i.unit)
       +'</td><td><span class="badge '+(low?"b-busy":"b-free")+'">'
       +(low?"需补货":"正常")+"</span></td></tr>"}).join("")+"</table>"
    :'<div class="muted">暂无库存</div>')
  +'<p class="muted" style="margin-top:10px">打印机 '
  +S.printers.filter(function(p){return p.on}).length+" / "+S.printers.length+" 台开启"
  +(printFail?"，<b style='color:#c93b32'>"+printFail+" 单待补打</b>":"，打印队列正常")
  +"；损耗 "+lossItems.length+" 项</p>"
  +'<div class="row"><button class="btn" data-act="go" data-v="stock">库存</button>'
  +'<button class="btn" data-act="go" data-v="printers">打印</button></div></div></div>';
 /* 异常 + 日志 */
 var warns=[];
 if(prevRev&&change<=-20)warns.push("营收下降 "+Math.abs(change).toFixed(1)+ "%");
 if(cur.length&&margin<50)warns.push("综合毛利率 "+margin.toFixed(1)+ "%");
 if(lowStock.length)warns.push("低库存："+lowStock.map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、")+"。");
 if(soldout.length)warns.push("已沽清 "+soldout.length+" 道菜："+soldout.map(function(d){return d.name}).join("、")+"。");
 if(voided.length)warns.push(rangeLabel+"退单 "+voided.length+ " 单");
 if(printFail)warns.push("打印队列 "+printFail+ " 单待补打");
 if(S.holds.length)warns.push("挂单 "+S.holds.length+" 单");
 if(!warns.length)warns.push("暂无异常");
 /* 日报 / 月报 / 支付对账 / 折扣 / 财务利润 / 员工交班业绩（真数据） */
 var fromDate=dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1);
 var dayMap={};
 cur.forEach(function(b){
  if(!dayMap[b.date])dayMap[b.date]={date:b.date,n:0,rev:0,credit:0,disc:0,vn:0,vamt:0};
  var dm=dayMap[b.date];dm.n++;dm.rev+=b.paid||0;dm.credit+=creditOwedOf(b);
  dm.disc+=(b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)+(b.coupon||0)
   +(b.promoOff||0)+(b.memberPromoOff||0)});
 voided.forEach(function(b){
  if(!dayMap[b.date])dayMap[b.date]={date:b.date,n:0,rev:0,credit:0,disc:0,vn:0,vamt:0};
  dayMap[b.date].vn++;dayMap[b.date].vamt+=b.paid||0});
 var dayRows=Object.keys(dayMap).map(function(k){return dayMap[k]})
  .sort(function(a,b){return a.date<b.date?1:-1});
 var monthMap={};
 S.bills.forEach(function(b){
  var mk=(b.date||"").slice(0,7);if(!mk)return;
  if(!monthMap[mk])monthMap[mk]={month:mk,n:0,rev:0,vn:0};
  if(b.voided)monthMap[mk].vn++;
  else{monthMap[mk].n++;monthMap[mk].rev+=b.paid||0}});
 var monthRows=Object.keys(monthMap).map(function(k){return monthMap[k]})
  .sort(function(a,b){return a.month<b.month?1:-1});
 var refundMap={};
 cur.filter(function(b){return b.refunded}).forEach(function(b){
  if(!refundMap[b.method])refundMap[b.method]={n:0,amt:0};
  refundMap[b.method].n++;refundMap[b.method].amt+=b.paid||0});
 var voidMap={};
 voided.forEach(function(b){
  if(!voidMap[b.method])voidMap[b.method]={n:0,amt:0};
  voidMap[b.method].n++;voidMap[b.method].amt+=b.paid||0});
 var refundN=cur.filter(function(b){return b.refunded}).length;
 var refundAmt=sum(cur.filter(function(b){return b.refunded}),
  function(b){return b.paid||0});
 var discRows=[
  ["整单折扣让利",sum(cur,function(b){
    return (b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)})],
  ["优惠券抵扣",sum(cur,function(b){return b.coupon||0})],
  ["活动抵扣",sum(cur,function(b){return b.promoOff||0})],
  ["会员活动抵扣",sum(cur,function(b){return b.memberPromoOff||0})],
  ["积分抵扣",sum(cur,function(b){return b.pointsAmt||0})],
  ["抹零",sum(cur,function(b){return b.roundOff||0})],
  ["会员余额抵扣",balUsed],
  ["退菜金额",retAmt],["赠菜金额",giftAmt],
  ["免单/零元单",cur.filter(function(b){return !(b.paid>0)}).length+" 单"],
  ["退单",voided.length+" 单 · "+money(sum(voided,function(b){return b.voidedAmt!=null?b.voidedAmt:(b.paid||0)}))],
  ["反结账记录",logsAll().filter(function(l){
    return l.act==="反结账"}).length+" 次"]];
 var lossAmt=0,purchaseAmt=0;
 (S.stockLedger||[]).forEach(function(x){
  var xd=String(x.time||"").slice(0,10);
  if(xd<fromDate)return;
  if(dataRangeMode==="custom"&&xd>dataTo)return;
  var inv=invByName?invByName(x.name):null;
  var amt=x.amt!=null?Math.abs(x.amt):Math.abs(x.qty||0)*(inv?inv.cost||0:0);
  if(x.type==="损耗")lossAmt+=amt;
  if(x.type==="入库"||x.type==="采购入库")purchaseAmt+=amt});
 var grossProfit=rev-itemCost;
 var netProfit=grossProfit-lossAmt;
 var cashierMap={},waiterMap={};
 cur.forEach(function(b){
  var cn=b.cashier||"未记录";
  if(!cashierMap[cn])cashierMap[cn]={name:cn,n:0,amt:0};
  cashierMap[cn].n++;cashierMap[cn].amt+=b.paid||0;
  if(b.waiter){
   if(!waiterMap[b.waiter])waiterMap[b.waiter]={name:b.waiter,n:0,amt:0};
   waiterMap[b.waiter].n++;waiterMap[b.waiter].amt+=b.paid||0}});
 var cashierRows=Object.keys(cashierMap).map(function(k){return cashierMap[k]})
  .sort(function(a,b){return b.amt-a.amt});
 var waiterRows=Object.keys(waiterMap).map(function(k){return waiterMap[k]})
  .sort(function(a,b){return b.amt-a.amt});
 var handovers=handoversAll().filter(function(x){
  return isFormalHandover(x)&&x.date>=fromDate
   &&(dataRangeMode!=="custom"||x.date<=dataTo)});
 window._dataReport={label:rangeLabel,rev:rev,creditNew:creditNew,creditOwed:creditOwed,creditN:creditN,orders:cur.length,avg:avg,
  dayRows:dayRows,monthRows:monthRows,payMap:payMap,refundMap:refundMap,
  voidMap:voidMap,discRows:discRows,dishes:dishes,cats:cats,
  itemRev:itemRev,itemCost:itemCost,lossAmt:lossAmt,purchaseAmt:purchaseAmt,
  grossProfit:grossProfit,netProfit:netProfit,cashierRows:cashierRows,
  waiterRows:waiterRows,handovers:handovers,retN:retN,retAmt:retAmt,
  giftN:giftN,giftAmt:giftAmt,hourMap:hourMap};

 /* 报表补全：周报/年报/市别/翻台率利用率/人均/渠道占比/同比/反结账/滞销 */
 var spanDays=dataRangeMode==="custom"
  ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
  :Math.min(dataRange,3650);
 function mondayOf(ds){var d=new Date(ds+"T12:00:00");
  d.setDate(d.getDate()-((d.getDay()+6)%7));return dateStr(d)}
 var weekMap={},yearMap={},shiftMap={};
 var SHIFT_DEFS=marketList().filter(function(m){return m.on})
  .map(function(m){return m.name}).concat(["其他时段"]);
 SHIFT_DEFS.forEach(function(sn){shiftMap[sn]={name:sn,n:0,rev:0}});
 var peopleSum=0,peopleBills=0,peopleRev=0,seatUse=0,seatCap=0;
 var tableSeats={};S.tables.forEach(function(t){tableSeats[t.name]=t.seats||0});
 cur.forEach(function(b){
  var wk=mondayOf(b.date);
  if(!weekMap[wk])weekMap[wk]={week:wk,n:0,rev:0,vn:0};
  weekMap[wk].n++;weekMap[wk].rev+=b.paid||0;
  var yk=(b.date||"").slice(0,4);
  if(!yearMap[yk])yearMap[yk]={year:yk,n:0,rev:0,vn:0};
  yearMap[yk].n++;yearMap[yk].rev+=b.paid||0;
  var sn2=marketNameForBill(b);
  if(shiftMap[sn2]){shiftMap[sn2].n++;shiftMap[sn2].rev+=b.paid||0}
  if(b.people>0){peopleSum+=b.people;peopleBills++;peopleRev+=b.paid||0;
   if(tableSeats[b.label]){seatUse+=b.people;seatCap+=tableSeats[b.label]}}});
 voided.forEach(function(b){
  var wk=mondayOf(b.date);
  if(!weekMap[wk])weekMap[wk]={week:wk,n:0,rev:0,vn:0};
  weekMap[wk].vn++;
  var yk=(b.date||"").slice(0,4);
  if(!yearMap[yk])yearMap[yk]={year:yk,n:0,rev:0,vn:0};
  yearMap[yk].vn++});
 var weekRows=Object.keys(weekMap).map(function(k){return weekMap[k]})
  .sort(function(a,b){return a.week<b.week?1:-1});
 var yearRows=Object.keys(yearMap).map(function(k){return yearMap[k]})
  .sort(function(a,b){return a.year<b.year?1:-1});
 var shiftRows=SHIFT_DEFS.map(function(sn){return shiftMap[sn]})
  .filter(function(r){return r.name!=="其他时段"||r.n>0});
 var dineBills=cur.filter(function(b){return (b.ctx||"table")!=="fast"});
 var fastBills=cur.filter(function(b){return b.ctx==="fast"});
 ensureDelivery();
 var dlRange=S.delivery.orders.filter(function(o){
  return inRange({date:o.date})
   &&["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0});
 var dlRev=sum(dlRange,function(o){return dlOrderTotal(o)});
 var chanRows=[["堂食",dineBills.length,
   sum(dineBills,function(b){return b.paid||0})+_vdRepayDine],
  ["快餐/自提",fastBills.length,
   sum(fastBills,function(b){return b.paid||0})+_vdRepayFast],
  ["外卖",dlRange.length,dlRev]];
 var chanTotal=chanRows.reduce(function(a,r){return a+r[2]},0);
 var tableBills=cur.filter(function(b){return (b.ctx||"table")==="table"});
 var turnRate=S.tables.length&&spanDays
  ?tableBills.length/(S.tables.length*spanDays):0;
 var perCapita=peopleSum?peopleRev/peopleSum:0;
 var seatRate=seatCap?seatUse/seatCap*100:0;
 /* 同比：去年同期同长度区间 */
 var yoyFrom=new Date(fromDate+"T12:00:00");
 yoyFrom.setFullYear(yoyFrom.getFullYear()-1);
 var yoyBills=S.bills.filter(function(b){
  if(b.voided||!passF(b))return false;
  var d=new Date(billBizDate(b)+"T12:00:00");
  return d>=yoyFrom&&d<new Date(yoyFrom.getTime()+spanDays*86400000)});
 var yoyRev=sum(yoyBills,function(b){return b.paid||0});
 var yoyChange=yoyRev?(rev-yoyRev)/yoyRev*100:null;
 var reverseLogs=logsAll().filter(function(l){
  return l.act==="反结账"});
 var lowSale=dishes.slice().sort(function(a,b){
  return a.qty-b.qty||a.rev-b.rev}).slice(0,8);
 window._dataReport.weekRows=weekRows;window._dataReport.yearRows=yearRows;
 window._dataReport.shiftRows=shiftRows;window._dataReport.chanRows=chanRows;
 window._dataReport.turnRate=turnRate;window._dataReport.perCapita=perCapita;
 window._dataReport.peopleSum=peopleSum;window._dataReport.seatRate=seatRate;
 window._dataReport.yoyRev=yoyRev;window._dataReport.reverseN=reverseLogs.length;
 window._dataReport.lowSale=lowSale;window._dataReport.zeroSale=zeroSale;
 window._bizReportText+="\n客单价 "+money(avg)
  +(peopleSum?" · 人均 "+money(perCapita)+"（"+peopleSum+" 人）":"")
  +"\n翻台率 "+turnRate.toFixed(2)+" 次/桌/天 · 座位利用率 "
  +seatRate.toFixed(1)+"%"
  +"\n渠道 "+chanRows.map(function(r){return r[0]+" "+money(r[2])
    +"（"+(chanTotal?(r[2]/chanTotal*100).toFixed(1):0)+"%）"}).join(" · ")
  +"\n市别 "+shiftRows.map(function(r){return r.name+" "+money(r.rev)
    +" "+r.n+"单"}).join(" · ")
  +(yoyRev?"\n同比 去年同期 "+money(yoyRev)+" "
    +(yoyChange>=0?"涨 ":"跌 ")+Math.abs(yoyChange).toFixed(1)+"%":"")
  +"\n反结账记录 "+reverseLogs.length+" 次";
 h+='<div class="card rep-big"><h3>经营指标 · '+rangeLabel+'</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">客单价</div><div class="v">'+money(avg)+'</div></div>'
  +'<div><div class="l">人均消费</div><div class="v">'
  +(peopleSum?money(perCapita):"—")+'</div></div>'
  +'<div><div class="l">就餐人数（已记录）</div><div class="v">'+peopleSum
  +' 人 · '+peopleBills+' 单</div></div>'
  +'<div><div class="l">翻台率</div><div class="v">'+turnRate.toFixed(2)
  +' 次/桌/天</div></div>'
  +'<div><div class="l">座位利用率</div><div class="v">'
  +(seatCap?seatRate.toFixed(1)+"%":"—")+'</div></div>'
  +'<div><div class="l">环比（较上期）</div><div class="v">'
  +(prevRev?(change>=0?"涨 ":"跌 ")+Math.abs(change).toFixed(1)+"%":"上期暂无")
  +'</div></div>'
  +'<div><div class="l">同比（去年同期）</div><div class="v">'
  +(yoyRev?(yoyChange>=0?"涨 ":"跌 ")+Math.abs(yoyChange).toFixed(1)+"%"
    :"去年同期暂无")+'</div></div>'
  +'<div><div class="l">反结账记录</div><div class="v">'+reverseLogs.length
  +' 次</div></div></div>'
  +'<p class="muted">翻台率（'+tableBills.length+" 单 ÷ "
  +S.tables.length+" 桌 ÷ "+spanDays+" 天）；"
  +'同比实收 '+money(yoyRev)+"。</p></div>";
 h+='<div class="cols"><div class="card rep-big"><h3>市别报表 · '+rangeLabel+'</h3>'
  +'<table><tr><th>市别</th><th>订单</th><th>实收营业额</th><th>占比</th><th>客单价</th></tr>'
  +shiftRows.map(function(r){
    return "<tr><td><b>"+r.name+"</b></td><td>"+r.n+' 单</td><td class="money">'
     +money(r.rev)+"</td><td>"+(rev?(r.rev/rev*100).toFixed(1):0)
     +'%</td><td class="money">'+money(r.n?r.rev/r.n:0)+"</td></tr>"}).join("")
  +'<tr><td><b>合计</b></td><td><b>'+cur.length+' 单</b></td>'
  +'<td class="money"><b>'+money(rev)+'</b></td><td><b>100%</b></td>'
  +'<td class="money"><b>'+money(avg)+"</b></td></tr></table></div>";
 h+='<div class="card rep-big"><h3>堂食 / 外卖 / 自提占比 · '+rangeLabel+'</h3>'
  +'<table><tr><th>渠道</th><th>订单</th><th>金额</th><th>占比</th></tr>'
  +chanRows.map(function(r){
    return "<tr><td><b>"+r[0]+"</b></td><td>"+r[1]+' 单</td><td class="money">'
     +money(r[2])+"</td><td>"
     +(chanTotal?(r[2]/chanTotal*100).toFixed(1):0)+"%</td></tr>"}).join("")
  +'<tr><td><b>合计</b></td><td><b>'
  +chanRows.reduce(function(a,r){return a+r[1]},0)+' 单</b></td>'
  +'<td class="money"><b>'+money(chanTotal)
  +'</b></td><td><b>100%</b></td></tr></table>'
  +'<p class="muted">外卖单金额，'
  +'与账单实收分开合计。</p></div></div>';
 h+='<div class="cols"><div class="card rep-big"><h3>周报汇总</h3>'
  +(weekRows.length?'<table><tr><th>周（周一）</th><th>订单</th><th>实收营业额</th><th>客单价</th><th>退单</th></tr>'
   +weekRows.slice(0,12).map(function(w){
     return "<tr><td><b>"+w.week+"</b></td><td>"+w.n+' 单</td><td class="money">'
      +money(w.rev)+'</td><td class="money">'+money(w.n?w.rev/w.n:0)
      +"</td><td>"+(w.vn?w.vn+" 单":"—")+"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无周报数据</p>')+"</div>";
 h+='<div class="card rep-big"><h3>年报汇总</h3>'
  +(yearRows.length?'<table><tr><th>年份</th><th>订单</th><th>实收营业额</th><th>客单价</th><th>退单</th></tr>'
   +yearRows.map(function(y){
     return "<tr><td><b>"+y.year+" 年</b></td><td>"+y.n+' 单</td><td class="money">'
      +money(y.rev)+'</td><td class="money">'+money(y.n?y.rev/y.n:0)
      +"</td><td>"+(y.vn?y.vn+" 单":"—")+"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无年报数据</p>')+"</div></div>";
 h+='<div class="card rep-big"><h3>滞销菜品 · '+rangeLabel+'</h3>'
  +(lowSale.length?'<table><tr><th>菜品</th><th>分类</th><th>销量</th><th>销售额</th></tr>'
   +lowSale.map(function(d){
     return "<tr><td><b>"+esc(d.name)+"</b></td><td>"+esc(d.cat)+"</td><td>"
      +d.qty+' 份</td><td class="money">'+money(d.rev)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">暂无销量数据</p>')
  +'<p class="muted" style="margin-top:10px">'+rangeLabel+"零销量 "
  +zeroSale.length+" 道"
  +(zeroSale.length?"："+zeroSale.slice(0,12).map(function(d){
     return esc(d.name)}).join("、")+(zeroSale.length>12?" 等":""):"")
  +"</p></div>";
 h+='<div class="card rep-big"><h3>日报明细 · '+rangeLabel+'</h3>'
  +(dayRows.length?'<table><tr><th>日期</th><th>订单</th><th>实收营业额</th><th>挂账应收</th><th>客单价</th><th>优惠让利</th><th>退单</th></tr>'
   +dayRows.slice(0,31).map(function(d){
     return "<tr><td><b>"+d.date+"</b></td><td>"+d.n+' 单</td><td class="money">'
      +money(d.rev)+'</td><td class="money">'+money(d.credit||0)
      +'</td><td class="money">'+money(d.n?d.rev/d.n:0)
      +'</td><td class="money">'+money(d.disc)+"</td><td>"
      +(d.vn?d.vn+" 单 "+money(d.vamt):"—")+"</td></tr>"}).join("")
   +'<tr><td><b>合计</b></td><td><b>'+cur.length+' 单</b></td><td class="money"><b>'
   +money(rev)+'</b></td><td class="money"><b>'+money(creditOwed)
   +'</b></td><td class="money"><b>'+money(avg)
   +'</b></td><td class="money"><b>'+money(discAmt)+"</b></td><td><b>"
   +voided.length+" 单</b></td></tr></table>"
   +(dayRows.length>31?'<p class="muted">只显示最近31天，导出报表看全部</p>':"")
   :'<p class="muted">'+rangeLabel+"暂无订单</p>")
  +'<h3 style="margin-top:22px">月报汇总</h3>'
  +(monthRows.length?'<table><tr><th>月份</th><th>订单</th><th>实收营业额</th><th>客单价</th><th>退单</th></tr>'
   +monthRows.slice(0,12).map(function(m){
     return "<tr><td><b>"+m.month+"</b></td><td>"+m.n+' 单</td><td class="money">'
      +money(m.rev)+'</td><td class="money">'+money(m.n?m.rev/m.n:0)
      +"</td><td>"+(m.vn?m.vn+" 单":"—")+"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无月报数据</p>')
  +"</div>";
 h+='<div class="cols"><div class="card rep-big"><h3>支付汇总 · '+rangeLabel+'</h3>'
  +'<p class="muted">口径：账单实收 '+money(rev)+' + 挂账还款 '+money(_vdRepayAmt)
  +'（'+_vdRepayN+' 笔）= 合计 '+money(_payRev)+'，与页头实收营业额一致；挂账新增只记应收不计实收</p>'
  +'<table><tr><th>支付方式</th><th>笔数</th><th>金额</th><th>占比</th><th>退款</th><th>退单</th></tr>'
  +Object.keys(payMap).sort(function(a,b){return payMap[b].amt-payMap[a].amt})
   .map(function(k){var p=payMap[k],rf=refundMap[k],vd=voidMap[k];
    return "<tr><td><b>"+esc(k)+"</b></td><td>"+p.n+' 笔</td><td class="money">'
     +money(p.amt)+"</td><td>"+(_payRev?(p.amt/_payRev*100).toFixed(1):0)+"%</td><td>"
     +(rf?rf.n+" 笔 "+money(rf.amt):"—")+"</td><td>"
     +(vd?vd.n+" 单 "+money(vd.amt):"—")+"</td></tr>"}).join("")
  +(creditNew>0?'<tr><td><b>挂账新增（应收，不计实收）</b></td><td>'+creditN
   +' 笔</td><td class="money">'+money(creditNew)+'</td><td>—</td><td>—</td><td>—</td></tr>':"")
  +'<tr><td><b>合计</b></td><td><b>'+_payN+' 笔</b></td><td class="money"><b>'
  +money(_payRev)+"</b></td><td><b>100%</b></td><td><b>"
  +(refundN?refundN+" 笔 "+money(refundAmt):"—")+"</b></td><td><b>"
  +voided.length+" 单 "+money(sum(voided,function(b){return b.voidedAmt!=null?b.voidedAmt:(b.paid||0)}))
  +"</b></td></tr></table></div>";
 h+='<div class="card rep-big"><h3>折扣与让利 · '+rangeLabel+'</h3>'
  +discRows.map(function(r){
    return '<div class="mp-row"><div class="mp-main"><b>'+r[0]
     +'</b></div><span class="money">'
     +(typeof r[1]==="number"?money(r[1]):r[1])+"</span></div>"}).join("")
  +"</div></div>";
 h+='<div class="cols"><div class="card rep-big"><h3>财务利润 · '+rangeLabel+'</h3>'
  +[["账单实收（利润口径，不含挂账还款）",money(rev)],["菜品原价合计",money(itemRev)],
    ["食材成本（按菜品成本）",money(itemCost)],
    ["毛利",money(grossProfit)+"（毛利率 "+(rev?(grossProfit/rev*100).toFixed(1):0)+"%）"],
    ["库存损耗金额",money(lossAmt)],
    ["采购入库金额",money(purchaseAmt)],
    ["优惠让利合计",money(discAmt)],
    ["利润测算（毛利-损耗）",money(netProfit)
     +"（净利率 "+(rev?(netProfit/rev*100).toFixed(1):0)+"%）"]]
   .map(function(r){
     return '<div class="mp-row"><div class="mp-main"><b>'+r[0]
      +'</b></div><span class="money">'+r[1]+"</span></div>"}).join("")
  +'<p class="muted">利润测算未含房租、人工、水电</p></div>';
 h+='<div class="card rep-big"><h3>员工交班与业绩 · '+rangeLabel+'</h3>'
  +'<p>交班 <b>'+handovers.length+'</b> 次 · 交班实收合计 <b>'
  +money(sum(handovers,function(x){return x.paid||0}))
  +'</b> · 现金合计 <b>'+money(sum(handovers,function(x){return x.cashAmt||0}))
  +'</b> · 现金差额合计 <b>'+money(sum(handovers,function(x){return x.diff||0}))
  +"</b></p>"
  +(handovers.length?handovers.slice(0,8).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.date)+" "+esc(x.time||"")
      +" · "+esc(x.from||"—")+" → "+esc(x.to||"—")
      +'</b><div class="muted">'+(x.orders||0)+" 单 · 现金 "+money(x.cashAmt||0)
      +" · 差额 "+money(x.diff||0)+"</div></div>"
      +'<span class="money">'+money(x.paid||0)+"</span></div>"}).join("")
   :'<p class="muted">'+rangeLabel+"暂无交班记录，点上方「交班」保存后这里就有</p>")
  +'<h3 style="margin-top:20px">收银业绩</h3>'
  +(cashierRows.length?'<table><tr><th>收银员</th><th>结账单数</th><th>结账金额</th></tr>'
   +cashierRows.map(function(r){
     return "<tr><td><b>"+esc(r.name)+"</b></td><td>"+r.n
      +' 单</td><td class="money">'+money(r.amt)+"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无结账记录</p>')
  +(waiterRows.length?'<h3 style="margin-top:20px">服务员业绩</h3>'
   +'<table><tr><th>服务员</th><th>订单</th><th>实收营业额</th></tr>'
   +waiterRows.map(function(r){
     return "<tr><td><b>"+esc(r.name)+"</b></td><td>"+r.n
      +' 单</td><td class="money">'+money(r.amt)+"</td></tr>"}).join("")+"</table>":"")
  +"</div></div>";
 h+='<div class="cols"><div class="card rep-big"><h3>异常预警</h3>'
  +warns.map(function(w){
    return '<div class="warn-item"><span class="badge b-busy">提醒</span><div>'+esc(w)+"</div></div>"}).join("")
  +"</div>";
 h+='<div class="card rep-big"><h3>最近操作日志</h3>'
  +((S.logs||[]).length?S.logs.slice(0,8).map(function(l){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><b>'
      +esc(l.act)+'</b><span class="muted">'+esc(l.detail)+"</span>"
      +'<span class="grow"></span><span class="muted">'+esc(l.t)+"</span></div>"}).join("")
    :'<div class="muted">暂无操作日志</div>')
  +"</div></div>";
 /* 最近订单 */
 var recent=cur.slice(0,15);
 h+='<div class="card rep-big"><h3>最近订单 · '+rangeLabel+'（'+cur.length+' 单）</h3>'
  +(recent.length?"<table><tr><th>单号</th><th>时间</th><th>桌台</th><th>实收</th><th>支付</th><th></th></tr>"
    +recent.map(function(b){
      return "<tr><td>"+esc(b.id)+"</td><td>"+esc(b.date.slice(5))+" "+esc(b.time)
       +"</td><td>"+esc(b.label)+'<div class="muted">'+(b.items||[]).length+" 道 · "
       +esc(b.memberName||"散客")+'</div></td><td class="money">'+money(b.paid)
       +"</td><td>"+esc(b.method)
       +'</td><td><button class="mini" data-act="bill-detail" data-id="'+b.id+'">明细</button></td></tr>'}).join("")
    +"</table>"
    :'<div class="muted">'+rangeLabel+'暂无账单</div>')
  +'<div class="row" style="margin-top:14px"><button class="btn" data-act="go" data-v="bills">查看全部账单</button>'
  +'<button class="btn" data-act="go" data-v="boss">老板AI管家</button>'
  +'<span class="grow"></span><span class="muted"><span class="live-dot"></span> 实时更新 '+clock+"</span></div></div>";
 return h;
}
