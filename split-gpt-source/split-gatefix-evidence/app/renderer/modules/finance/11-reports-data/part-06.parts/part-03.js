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
