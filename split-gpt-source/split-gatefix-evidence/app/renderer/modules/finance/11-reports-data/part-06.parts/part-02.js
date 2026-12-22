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

