/* split-deep2: modules/finance/11-reports-data.js 第3139-3950行 (part 6/6), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc1(L){
L.inRange=function inRange(b){
  if(dataRangeMode==="custom")return billBizDate(b)>=dataFrom&&billBizDate(b)<=dataTo;
  return billBizDate(b)>=daysAgo(dataRange-1)};
L.passF=function passF(b){
  if(dataPayF&&b.method!==dataPayF)return false;
  if(dataCtxF&&(b.ctx||"table")!==dataCtxF)return false;
  return true};
L.sum=function sum(list,f){return list.reduce(function(s,x){return s+f(x)},0)};
L.kpi=function kpi(label,val,sub){
  return '<div class="card rep-big"><div class="l">'+label+'</div><div class="v">'+val
   +'</div><div class="s">'+sub+"</div></div>"};
L.mondayOf=function mondayOf(ds){var d=new Date(ds+"T12:00:00");
  d.setDate(d.getDate()-((d.getDay()+6)%7));return dateStr(d)};
}
function __fsc4(L){
if(!L.__up.payMap[L.b.method])L.__up.payMap[L.b.method]={n:0,amt:0};
L.__up.payMap[L.b.method].n++;
L.__up.payMap[L.b.method].amt+=L.b.paid;
L.ctxName=(L.b.ctx==="fast"?fastLabel():L.b.ctx==="hold"?"挂单结账":"堂食桌台");
if(!L.__up.ctxMap[L.ctxName])L.__up.ctxMap[L.ctxName]={n:0,amt:0};
L.__up.ctxMap[L.ctxName].n++;
L.__up.ctxMap[L.ctxName].amt+=L.b.paid;
L.hh=((L.b.time||"").slice(0,2));
if(L.hh){if(!L.__up.hourMap[L.hh])L.__up.hourMap[L.hh]={n:0,amt:0};L.__up.hourMap[L.hh].n++;L.__up.hourMap[L.hh].amt+=L.b.paid}
if(L.b.ctx!=="fast"){
   if(!L.__up.tableMap[L.b.label])L.__up.tableMap[L.b.label]={n:0,amt:0};
   L.__up.tableMap[L.b.label].n++;L.__up.tableMap[L.b.label].amt+=L.b.paid}
if(L.b.memberPhone){
   if(!L.__up.memberMap[L.b.memberPhone])L.__up.memberMap[L.b.memberPhone]={name:L.b.memberName||"会员",n:0,amt:0};
   L.__up.memberMap[L.b.memberPhone].n++;L.__up.memberMap[L.b.memberPhone].amt+=L.b.paid}
}
function __fsc5(L){
(L.b.items||[]).forEach(function(i){
   if(i.status==="returned"){
    L.__up.retN+=i.qty;L.__up.retAmt+=i.price*i.qty;
    L.__up.retMap[i.name]=(L.__up.retMap[i.name]||0)+i.qty;return}
   if(isGiftItem(i)){L.__up.giftN+=i.qty;L.__up.giftAmt+=i.price*i.qty;return}
   if(i.tableware||i.name==="餐具"){L.__up.wareRev+=i.price*i.qty;return}
   var d=dishById(i.dishId)||S.dishes.filter(function(x){return x.name===i.name})[0];
   var cost=(d&&d.cost!=null?d.cost:i.price*0.35)*(i.weight?i.weight*i.qty:i.qty);
   L.__up.itemRev+=i.price*i.qty;L.__up.itemCost+=cost;
   var key=d?d.name:i.name,cat=d?d.cat:"其他";
   if(!L.__up.dishMap[key])L.__up.dishMap[key]={name:key,cat:cat,qty:0,rev:0,cost:0};
   L.__up.dishMap[key].qty+=i.qty;L.__up.dishMap[key].rev+=i.price*i.qty;L.__up.dishMap[key].cost+=cost;
   if(!L.__up.catMap[cat])L.__up.catMap[cat]={qty:0,rev:0};
   L.__up.catMap[cat].qty+=i.qty;L.__up.catMap[cat].rev+=i.price*i.qty})
}
function __fsd3(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc4,__fsc5];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp2(L){return (function (b){return __fsd3(L,this,arguments,b)})}
function __fsp6(L){return (S.creditPayments||[])}
function __fsc9(L){
if(!L.__up.inRange({bizDate:L.r.bizDate||L.r.date}))return {__r:1,v:undefined}
if(dataPayF&&L.r.method!==dataPayF)return {__r:1,v:undefined}
L._ob=(S.bills.filter(function(x){return x.id===L.r.billId})[0]);
L._ctx=((L._ob&&L._ob.ctx)||"table");
if(dataCtxF&&L._ctx!==dataCtxF)return {__r:1,v:undefined}
L.k=(L.r.method||"其他");
if(!L.__up.payMap[L.k])L.__up.payMap[L.k]={n:0,amt:0};
L.__up.payMap[L.k].n++;
L.__up.payMap[L.k].amt+=L.r.amount||0;
L.ck=(L._ctx==="fast"?"fast":(L._ctx==="table"?"dine":"other"));
L.__up._ch[L.ck].paid+=L.r.amount||0;
}
function __fsc10(L){
if(L._ctx==="fast")L.__up._vdRepayFast+=L.r.amount||0;else L.__up._vdRepayDine+=L.r.amount||0;
L.ctxName=(L._ctx==="fast"?fastLabel():L._ctx==="hold"?"挂单结账":"堂食桌台");
if(!L.__up.ctxMap[L.ctxName])L.__up.ctxMap[L.ctxName]={n:0,amt:0};
L.__up.ctxMap[L.ctxName].n++;
L.__up.ctxMap[L.ctxName].amt+=L.r.amount||0;
L.hh=((L.r.time||"").slice(0,2));
if(L.hh){if(!L.__up.hourMap[L.hh])L.__up.hourMap[L.hh]={n:0,amt:0};L.__up.hourMap[L.hh].n++;L.__up.hourMap[L.hh].amt+=L.r.amount||0}
}
function __fsc11(L){
if(L._ctx!=="fast"&&L._ob&&L._ob.label){
   if(!L.__up.tableMap[L._ob.label])L.__up.tableMap[L._ob.label]={n:0,amt:0};
   L.__up.tableMap[L._ob.label].n++;L.__up.tableMap[L._ob.label].amt+=L.r.amount||0}
L.__up._vdRepayN++;
L.__up._vdRepayAmt+=L.r.amount||0
}
function __fsd8(Lup,__this,__args,r){var L={__up:Lup,__this:__this,__args:__args};L.r=r;var __hs=[__fsc9,__fsc10,__fsc11];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp7(L){return (function (r){return __fsd8(L,this,arguments,r)})}
function __fsc12(L){
L.rangeLabel=(dataRangeMode==="custom"?dataFrom+" 至 "+dataTo
  :dataRangeMode==="week"?"本周":dataRangeMode==="month"?"本月"
  :dataRangeMode==="year"?"本年":dataRange===1?"今日":dataRange===7?"近7天"
  :dataRange===30?"近30天":"全部");
L.cur=(S.bills.filter(function(b){return !b.voided&&L.inRange(b)&&L.passF(b)}));
L.prev=(dataRange>365&&dataRangeMode!=="custom"?[]:S.bills.filter(function(b){
  if(b.voided||!L.passF(b))return false;
  if(dataRangeMode==="custom"){
   var span=Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1;
   var pf=new Date(new Date(dataFrom).getTime()-span*86400000).toISOString().slice(0,10);
   return billBizDate(b)>=pf&&billBizDate(b)<dataFrom}
  return billBizDate(b)>=daysAgo(dataRange*2-1)&&billBizDate(b)<daysAgo(dataRange-1)}));
L.voided=(S.bills.filter(function(b){return b.voided&&L.inRange(b)&&L.passF(b)}));
L.rev=(L.sum(L.cur,function(b){return b.paid}));L.prevRev=(L.sum(L.prev,function(b){return b.paid}));
L.creditNew=(L.sum(L.cur,function(b){return creditAmtOf(b)}));
L.creditOwed=(L.sum(L.cur,function(b){return creditOwedOf(b)}));
L.creditN=(L.cur.filter(function(b){return creditAmtOf(b)>0}).length);
L.change=(L.prevRev?((L.rev-L.prevRev)/L.prevRev*100):(L.rev?100:0));
L.avg=(L.cur.length?L.rev/L.cur.length:0);
L.subTotal=(L.sum(L.cur,function(b){return b.subtotal||0}));
L.grossTotal=(L.sum(L.cur,function(b){return billGross(b)}));
}
function __fsc13(L){
L.discAmt=(L.sum(L.cur,function(b){
  return (b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)+(b.coupon||0)}));
L.balUsed=(L.sum(L.cur,function(b){return b.balUsed||0}));
L.payMap=({});L.ctxMap=({});L.hourMap=({});L.tableMap=({});L.memberMap=({});
L.dishMap=({});L.catMap=({});L.retMap=({});
L.itemRev=(0);L.itemCost=(0);L.giftN=(0);L.giftAmt=(0);L.retN=(0);L.retAmt=(0);L.wareRev=(0);
void((L.cur).forEach(__fsp2(L)));
L.dishes=(Object.keys(L.dishMap).map(function(k){var x=L.dishMap[k];
  x.margin=x.rev?((x.rev-x.cost)/x.rev*100):0;return x})
  .sort(function(a,b){return b.qty-a.qty||b.rev-a.rev}));
L.cats=(Object.keys(L.catMap).map(function(k){
  return{name:k,qty:L.catMap[k].qty,rev:L.catMap[k].rev}})
  .sort(function(a,b){return b.rev-a.rev}));
L.soldNames=({});
L.dishes.forEach(function(d){L.soldNames[d.name]=1});
L.zeroSale=(S.dishes.filter(function(d){return !L.soldNames[d.name]}));
L.soldout=(S.dishes.filter(function(d){return d.soldout}));
L.margin=(L.itemRev?((L.itemRev-L.itemCost)/L.itemRev*100):0);
L.memberBills=(L.cur.filter(function(b){return b.memberPhone}));
L.memberRev=(L.sum(L.memberBills,function(b){return b.paid}));
L.memberPhones=(Object.keys(L.memberMap));
L.repeat=(L.memberPhones.filter(function(p){return L.memberMap[p].n>=2}).length);
L.topMembers=(L.memberPhones.map(function(p){
  return{name:L.memberMap[p].name,phone:p,n:L.memberMap[p].n,amt:L.memberMap[p].amt}})
  .sort(function(a,b){return b.amt-a.amt}).slice(0,8));
L.newMembers=(S.members.filter(function(m){
  return m.joinedAt&&L.inRange({date:m.joinedAt})}).length);
L.levelMap=({});L.sourceMap=({});
S.members.forEach(function(m){
  L.levelMap[m.level]=(L.levelMap[m.level]||0)+1;
  L.sourceMap[m.source||"未填来源"]=(L.sourceMap[m.source||"未填来源"]||0)+1});
L.busy=(S.tables.filter(function(t){return t.status==="busy"}));
L.reserved=(S.tables.filter(function(t){return t.status==="reserved"}));
L.free=(S.tables.filter(function(t){return t.status==="free"}));
L.inStore=(L.sum(L.busy,function(t){return t.people||0}));
L.seatsTotal=(L.sum(S.tables,function(t){return t.seats||0}));
L.pendingAmt=(L.sum(L.busy,function(t){return t.link?0:orderTotal(t.order)}));
L.todayPending=({});
resOfDay(localToday()).forEach(function(r){
  if(!L.todayPending[r.table])L.todayPending[r.table]=r});
L.holdsAmt=(L.sum(S.holds,function(hd){return orderTotal(hd.items)}));
L.queueWait=(S.queue.filter(function(q){return q.status==="waiting"}).length);
L.queueCalled=(S.queue.filter(function(q){return q.status==="called"}).length);
}
function __fsc14(L){
L.waitN=((S.waitCall||[]).filter(function(q){
  return q.status==="waiting"||q.status==="called"}).length);
L.resToday=(resOfDay(localToday()));
L.lowStock=(S.inventory.filter(function(i){return i.qty<=i.warn}));
L.lossItems=(S.inventory.filter(function(i){return (i.loss||0)>0}));
L.printFail=((S.printQueue||[]).filter(function(j){
  return j.status==="failed"||j.status==="queued"}).length);
L.now=(new Date());
L.clock=(String(L.now.getHours()).padStart(2,"0")+":"
  +String(L.now.getMinutes()).padStart(2,"0")+":"
  +String(L.now.getSeconds()).padStart(2,"0"));
L._ch=({dine:{orders:0,gross:0,paid:0},fast:{orders:0,gross:0,paid:0},other:{orders:0,gross:0,paid:0}});
L.cur.forEach(function(b){var k=b.ctx==="fast"?"fast":(!b.ctx||b.ctx==="table")?"dine":"other";
  L._ch[k].orders++;L._ch[k].gross+=billGross(b);L._ch[k].paid+=b.paid});
L._vdRepayN=(0);L._vdRepayAmt=(0);L._vdRepayDine=(0);L._vdRepayFast=(0);
void(__fsp6(L).forEach(__fsp7(L)));
L._payRev=(L.rev+L._vdRepayAmt);L._payN=(L.cur.length+L._vdRepayN);
window._bizReportText=bizReportText({
  date:today(),channels:L._ch,
  gross:L.sum(L.cur,function(b){return billGross(b)}),
  paid:L._payRev,orders:L.cur.length,avg:L.avg,
  pays:Object.keys(L.payMap).map(function(k){
   return{name:k,n:L.payMap[k].n,amt:L.payMap[k].amt}}),
  cashAmt:L.payMap["现金"]?L.payMap["现金"].amt:0,
  cashN:L.payMap["现金"]?L.payMap["现金"].n:0,
  voidedN:L.voided.length,
  voidedAmt:L.sum(L.voided,function(b){return b.voidedAmt!=null?b.voidedAmt:b.paid}),
  busy:L.busy.length,pendingAmt:L.pendingAmt,holds:S.holds.length},
  L.rangeLabel+" "+today());
L.h=('<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+money(L._payRev)+'</div><div class="l">'+L.rangeLabel+"实收营业额（含挂账还款）</div></div>"
  +'<div><div class="v">'+L.cur.length+' 单</div><div class="l">订单 · 客单 '+money(L.avg)+"</div></div>"
  +'<div><div class="v">'+L.busy.length+" / "+S.tables.length+'</div><div class="l">营业中桌台</div></div>'
  +'<div><div class="v">'+money(L.pendingAmt)+'</div><div class="l">在店待结金额</div></div>'
  +'<div><div class="v">'+L.inStore+' 人</div><div class="l">当前在店</div></div>'
  +"</div></div>");
L.h+='<div class="row" style="margin-bottom:18px"><div class="tabs" style="margin:0">'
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
L.h+='<div class="card rep-big" style="margin-bottom:18px"><h3>堂食 / '+esc(fastLabel())+' / 合计 · '+L.rangeLabel+'</h3>'
  +'<table><tr><th>渠道</th><th>订单</th><th>营业额</th><th>实收</th><th>占比</th></tr>'
  +channelSplit({channels:L._ch,orders:L.cur.length,paid:L._payRev}).map(function(r){
    return '<tr><td><b>'+esc(r[0])+'</b></td><td>'+r[1].orders+' 单</td><td>'
     +money(r[0]==="合计"?L.grossTotal:(r[1].gross||0))+'</td><td><b>'+money(r[1].paid)+'</b></td><td>'
     +(L._payRev?Math.round(r[1].paid/L._payRev*1000)/10:0)+'%</td></tr>'}).join("")
  +'</table></div>';
}
function __fsc15(L){
L.h+='<div class="kpi">'
  +L.kpi(L.rangeLabel+"实收营业额（含挂账还款）",money(L._payRev),
    "账单实收 "+money(L.rev)+" + 挂账还款 "+money(L._vdRepayAmt)
    +"（"+L._vdRepayN+" 笔，与支付汇总同口径）"
    +(L.prevRev?" · 较上期账单实收 <span class='"+(L.change>=0?"up":"down")+"'>"
      +(L.change>=0?"涨 ":"跌 ")+Math.abs(L.change).toFixed(1)+"%</span>":"")
    +" · 菜品原价 "+money(L.subTotal)
    +" · 挂账应收 "+money(L.creditOwed)+"（不计实收）")
  +L.kpi(L.rangeLabel+"订单",L.cur.length+" 单","客单价 "+money(L.avg)
    +(L.cur.length?" · 最高单 "+money(Math.max.apply(null,L.cur.map(function(b){return b.paid}))):""))
  +L.kpi("毛利额（原价−成本）",money(L.itemRev-L.itemCost),"综合毛利率 "+L.margin.toFixed(1)+"% · 成本 "+money(L.itemCost)+" · 原价 "+money(L.itemRev))
  +L.kpi("优惠让利",money(L.discAmt),"折扣+券抵扣 · 会员余额抵扣 "+money(L.balUsed))
  +L.kpi("营业中桌台",L.busy.length+" / "+S.tables.length,
    "上座率 "+pct(L.busy.length,S.tables.length)+" · 空闲 "+L.free.length+" 桌 · 已预订 "+L.reserved.length+" 桌")
  +L.kpi("在店待结",money(L.pendingAmt),"在店 "+L.inStore+" 人 · 座位占用 "+pct(L.inStore,L.seatsTotal)
    +(L.busy.length?" · 桌均 "+money(L.pendingAmt/Math.max(1,L.busy.filter(function(t){return !t.link}).length)):""))
  +L.kpi("会员消费",money(L.memberRev),"会员订单 "+L.memberBills.length+" 单 · 占比 "
    +pct(L.memberBills.length,L.cur.length)+" · 复购率 "
    +(L.memberPhones.length?(L.repeat/L.memberPhones.length*100).toFixed(0):0)+"%")
  +L.kpi("会员总数",S.members.length+" 人",L.rangeLabel+"新增 "+L.newMembers+" 人 · 余额合计 "
    +money(L.sum(S.members,function(m){return m.balance||0})))
  +L.kpi("今日预订待到店",L.resToday.length+" 单","等位等待 "+L.waitN+" 组 · 叫号待叫 "+L.queueWait
    +" 号"+(L.queueCalled?" · 正在叫 "+L.queueCalled+" 号":""))
  +L.kpi("挂单",S.holds.length+" 单","挂单金额 "+money(L.holdsAmt))
  +L.kpi("退单",L.voided.length+" 单","退单金额 "
    +money(L.sum(L.voided,function(b){return b.voidedAmt!=null?b.voidedAmt:b.paid}))+" · 退菜 "+L.retN+" 份 "+money(L.retAmt))
  +L.kpi("库存预警",L.lowStock.length+" 项","沽清 "+L.soldout.length+" 道菜 · 餐具收入 "+money(L.wareRev))
  +"</div>";
L.h+='<div class="card rep-big"><h3>桌台 <span class="muted" style="font-weight:650"></span></h3>'
  +'<div class="res-legend">'
  +'<span><i style="background:#00a870"></i>空闲 '+L.free.length+' 桌</span>'
  +'<span><i style="background:#ff7a1a"></i>营业中 '+L.busy.length+' 桌</span>'
  +'<span><i style="background:#3182f6"></i>已预订 '+L.reserved.length+' 桌</span>'
  +'<span>在店 '+L.inStore+" 人 · 待结 "+money(L.pendingAmt)+"</span></div>"
  +'<div class="occ-track" role="img" aria-label="桌台上座率 '
  +pct(L.busy.length,S.tables.length)+'"><div class="occ-fill" style="width:'
  +(S.tables.length?L.busy.length/S.tables.length*100:0)+'%"></div></div>'
  +'<div class="muted" style="margin:8px 0 4px">上座率 '+pct(L.busy.length,S.tables.length)
  +" · 座位占用 "+L.inStore+" / "+L.seatsTotal+"（"+pct(L.inStore,L.seatsTotal)+"）</div>";
L.areas=(S.areas.slice());
S.tables.forEach(function(t){if(L.areas.indexOf(t.area)<0)L.areas.push(t.area)});
L.areas.forEach(function(area){
  var list=S.tables.filter(function(t){return t.area===area});
  if(!list.length)return;
  var aBusy=list.filter(function(t){return t.status==="busy"}).length;
  L.h+='<div class="res-area">'+esc(area)+' <span class="muted">营业中 '+aBusy+" / "+list.length
   +" 桌</span></div><div class='res-grid'>"
   +list.map(function(t){
     var main=t.link?tableById(t.link):null,ms=linkMembers(t),r=L.todayPending[t.name];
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
L.h+="</div>";
L.trendDays=(dataRange===1?7:Math.min(dataRange,30));L.trend=([]);
for(L.ti=(L.trendDays-1);L.ti>=0;L.ti--){
  L.ds=(daysAgo(L.ti));
  L.trend.push({d:L.ds.slice(5),rev:L.sum(S.bills.filter(function(b){
   return !b.voided&&billBizDate(b)===L.ds}),function(b){return b.paid}),
   n:S.bills.filter(function(b){return !b.voided&&billBizDate(b)===L.ds}).length})}
L.maxTrend=(Math.max.apply(null,L.trend.map(function(x){return x.rev}).concat([1])));
L.h+='<div class="cols"><div class="card rep-big"><h3>营收趋势 · 近'+L.trendDays+'天</h3><div class="trend">'
  +L.trend.map(function(x){
    return "<div title='"+x.d+" 实收 "+money(x.rev)+" · "+x.n+" 单'><span class='tv'>"
     +(x.rev?Math.round(x.rev):"")+"</span><div class='tb' style='height:"
     +Math.max(3,x.rev/L.maxTrend*100)+"%'></div><span class='tl'>"+x.d+"</span></div>"}).join("")
  +"</div><p class='muted'>"+L.rangeLabel+"实收营业额 <b>"+money(L.rev)+"</b>"
  +(L.prevRev?"，上期 "+money(L.prevRev)+"，<span class='"+(L.change>=0?"up":"down")+"'>"
    +(L.change>=0?"涨 ":"跌 ")+Math.abs(L.change).toFixed(1)+"%</span>":"")
  +"；订单 "+L.cur.length+" 单，客单价 "+money(L.avg)+"，毛利额 "+money(L.itemRev-L.itemCost)+"</p></div>";
L.payList=(Object.keys(L.payMap).map(function(k){
  return{name:k,n:L.payMap[k].n,amt:L.payMap[k].amt}})
  .sort(function(a,b){return b.amt-a.amt}));
}
function __fsc16(L){
L.payColors=(["#a97c3f","#00a870","#3182f6","#ff7a1a","#8c6bb8","#c93b32","#5a8a72"]);
L.h+='<div class="card rep-big"><h3>支付情况 · '+L.rangeLabel+'</h3>';
if(L.payList.length&&L._payRev>0){
  L.circ=(2*Math.PI*52);L.off=(0);
  L.segs=(L.payList.map(function(p,i){
   var len=p.amt/L._payRev*L.circ,s='<circle cx="70" cy="70" r="52" fill="none" stroke="'
    +L.payColors[i%L.payColors.length]+'" stroke-width="22" stroke-dasharray="'
    +Math.max(0,len-2)+" "+(L.circ-len+2)+'" stroke-dashoffset="'+(-L.off)
    +'" transform="rotate(-90 70 70)"/>';
   L.off+=len;return s}).join(""));
  L.h+='<div class="donut-wrap"><svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label="支付方式占比图">'
   +L.segs+'<text x="70" y="66" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">'
   +money(L._payRev)+'</text><text x="70" y="84" text-anchor="middle" font-size="11" fill="currentColor" opacity=".55">'
   +L.rangeLabel+'实收</text></svg><div class="donut-legend">'
   +L.payList.map(function(p,i){
     return "<div><i style='background:"+L.payColors[i%L.payColors.length]+"'></i><b>"
      +esc(p.name)+"</b> "+money(p.amt)+' <span class="muted">'+pct(p.amt,L._payRev)
      +" · "+p.n+" 单</span></div>"}).join("")
   +(L.creditNew>0?'<div><i style="background:#ff7a1a"></i><b>挂账应收</b> '
     +money(L.creditOwed)+' <span class="muted">不计实收 · '+L.creditN+" 单</span></div>":"")
   +"</div></div>";
 }else L.h+='<div class="muted">'+L.rangeLabel+'暂无账单</div>';
L.h+="</div></div>";
L.hourList=(Object.keys(L.hourMap).sort().map(function(k){
  return{h:k,n:L.hourMap[k].n,amt:L.hourMap[k].amt}}));
L.maxHour=(Math.max.apply(null,L.hourList.map(function(x){return x.amt}).concat([1])));
L.peak=(L.hourList.slice().sort(function(a,b){return b.n-a.n})[0]);
L.h+='<div class="cols"><div class="card rep-big"><h3>分时营业额 · 客流时段</h3>'
  +(L.hourList.length?L.hourList.map(function(x){
     return barRow(x.h+":00",x.amt,L.maxHour,money(x.amt)+" · "+x.n+" 单")}).join("")
    +'<p class="muted">高峰时段 '+(L.peak?L.peak.h+":00（"+L.peak.n+" 单）":"—")
    +"</p>"
    :'<div class="muted">暂无数据</div>')+"</div>";
L.ctxList=(Object.keys(L.ctxMap).map(function(k){
  return{name:k,n:L.ctxMap[k].n,amt:L.ctxMap[k].amt}})
  .sort(function(a,b){return b.amt-a.amt}));
L.maxCtx=(Math.max.apply(null,L.ctxList.map(function(x){return x.amt}).concat([1])));
L.tableRank=(Object.keys(L.tableMap).map(function(k){
  return{name:k,n:L.tableMap[k].n,amt:L.tableMap[k].amt}})
  .sort(function(a,b){return b.amt-a.amt}).slice(0,6));
L.h+='<div class="card rep-big"><h3>渠道分析 · 桌台营收排行</h3>'
  +(L.ctxList.length?L.ctxList.map(function(x){
     return barRow(x.name,x.amt,L.maxCtx,money(x.amt)+" · "+pct(x.amt,L._payRev)+" · "+x.n+" 单","o")}).join("")
    :'<div class="muted">暂无数据</div>')
  +(L.tableRank.length?"<table><tr><th>桌台</th><th>单数</th><th>营收</th><th>桌均</th></tr>"
    +L.tableRank.map(function(x){
      return "<tr><td><b>"+esc(x.name)+"</b></td><td>"+x.n
       +'</td><td class="money">'+money(x.amt)+"</td><td>"+money(x.amt/x.n)+"</td></tr>"}).join("")
    +"</table>":"")
  +"</div></div>";
L.maxQty=(L.dishes.length?L.dishes[0].qty:1);
L.h+='<div class="cols"><div class="card rep-big"><h3>销售排行 · '+L.rangeLabel+'菜品销量</h3>'
  +(L.dishes.length?"<table><tr><th>菜品</th><th>销量</th><th>营收</th><th>毛利率</th></tr>"
    +L.dishes.slice(0,10).map(function(d,i){
      return "<tr><td>"+(i+1)+". <b>"+esc(d.name)+"</b> <span class='muted'>"+esc(d.cat)
       +"</span></td><td>"+d.qty+" 份</td><td class='money'>"+money(d.rev)+"</td><td>"
       +d.margin.toFixed(0)+'% <span class="badge '
       +(d.margin>=70?"b-free":d.margin<50?"b-busy":"b-res")+'">'
       +(d.margin>=70?"利润菜":d.margin<50?"低毛利":"健康")+"</span></td></tr>"}).join("")
    +"</table>"
    +L.dishes.slice(0,5).map(function(d){
      return barRow(d.name,d.qty,L.maxQty,d.qty+" 份 · "+pct(d.rev,L.itemRev))}).join("")
    :'<div class="muted">暂无销量</div>')
  +"</div>";
L.maxCat=(L.cats.length?L.cats[0].rev:1);
L.h+='<div class="card rep-big"><h3>分类销售 · 滞销与退赠</h3>'
  +(L.cats.length?L.cats.map(function(c){
     return barRow(c.name,c.rev,L.maxCat,money(c.rev)+" · "+pct(c.rev,L.itemRev)+" · "+c.qty+" 份","o")}).join("")
    :'<div class="muted">暂无数据</div>')
  +'<p class="muted" style="margin-top:12px">退菜 '+L.retN+" 份（"+money(L.retAmt)+"）"
  +(Object.keys(L.retMap).length?" · 最多 "
    +Object.keys(L.retMap).sort(function(a,b){return L.retMap[b]-L.retMap[a]})
      .slice(0,3).map(function(k){return esc(k)+"×"+L.retMap[k]}).join("、"):"")
  +"；赠菜 "+L.giftN+" 份（"+money(L.giftAmt)+"）；餐具收入 "+money(L.wareRev)+"</p>"
  +'<p class="muted">已沽清 '+L.soldout.length+" 道"
  +(L.soldout.length?"："+L.soldout.map(function(d){return esc(d.name)}).join("、"):"")
  +"；"+L.rangeLabel+"零销量 "+L.zeroSale.length+" 道"
  +(L.zeroSale.length?"："+L.zeroSale.slice(0,8).map(function(d){return esc(d.name)}).join("、")
    +(L.zeroSale.length>8?" 等":""):"")+"</p>"
  +"</div></div>";
}
function __fsc17(L){
L.h+='<div class="card rep-big"><h3>区域桌台分析 · 实时</h3>'
  +"<table><tr><th>区域</th><th>桌数</th><th>营业中</th><th>上座率</th><th>在店人数</th><th>待结金额</th></tr>"
  +L.areas.map(function(area){
    var list=S.tables.filter(function(t){return t.area===area});
    if(!list.length)return"";
    var ab=list.filter(function(t){return t.status==="busy"});
    return "<tr><td><b>"+esc(area)+"</b></td><td>"+list.length+"</td><td>"+ab.length
     +"（空闲 "+list.filter(function(t){return t.status==="free"}).length
     +" · 预订 "+list.filter(function(t){return t.status==="reserved"}).length
     +"）</td><td>"+pct(ab.length,list.length)
     +"</td><td>"+L.sum(ab,function(t){return t.people||0})
     +' 人</td><td class="money">'
     +money(L.sum(ab,function(t){return t.link?0:orderTotal(t.order)}))+"</td></tr>"}).join("")
  +"</table></div>";
L.maxLevel=(Math.max.apply(null,Object.keys(L.levelMap).map(function(k){return L.levelMap[k]}).concat([1])));
L.h+='<div class="cols"><div class="card rep-big"><h3>会员分析</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">会员总数</div><div class="v">'+S.members.length+" 人</div></div>"
  +'<div><div class="l">'+L.rangeLabel+'新增</div><div class="v">'+L.newMembers+" 人</div></div>"
  +'<div><div class="l">余额合计</div><div class="v">'
  +money(L.sum(S.members,function(m){return m.balance||0}))+"</div></div>"
  +'<div><div class="l">积分合计</div><div class="v">'
  +L.sum(S.members,function(m){return m.points||0})+"</div></div>"
  +'<div><div class="l">会员订单占比</div><div class="v">'+pct(L.memberBills.length,L.cur.length)+"</div></div>"
  +'<div><div class="l">复购率</div><div class="v">'
  +(L.memberPhones.length?(L.repeat/L.memberPhones.length*100).toFixed(0):0)+"%</div></div></div>"
  +Object.keys(L.levelMap).map(function(k){
    return barRow(k,L.levelMap[k],L.maxLevel,L.levelMap[k]+" 人")}).join("")
  +Object.keys(L.sourceMap).map(function(k){
    return barRow(k,L.sourceMap[k],Math.max.apply(null,Object.keys(L.sourceMap).map(function(x){return L.sourceMap[x]}).concat([1])),
     L.sourceMap[k]+" 人","o")}).join("")
  +"</div>";
L.h+='<div class="card rep-big"><h3>会员消费排行 · '+L.rangeLabel+'</h3>'
  +(L.topMembers.length?"<table><tr><th>会员</th><th>电话</th><th>单数</th><th>消费</th></tr>"
    +L.topMembers.map(function(m){
      return "<tr><td><b>"+esc(m.name)+"</b>"
     +(m.blacklist?' <span class="badge" style="background:#fee4e2;color:#b42318">黑名单</span>':"")
     +'<div class="muted">'+esc(memSegment(m))+" · "+esc(m.cardType||"个人卡")
     +" · "+esc(m.source||"")+"</div>"
     +(memAutoTags(m).length?'<div class="muted">'+memAutoTags(m).map(esc).join("、")+"</div>":"")
     +"</td><td class=\"rep-phone\">"+esc(m.phone||"")+"</td><td>"+m.n
       +' 单</td><td class="money">'+money(m.amt)+"</td></tr>"}).join("")+"</table>"
    :'<div class="muted">'+L.rangeLabel+'暂无会员消费</div>')
  +"</div></div>";
L.resRange=(S.reservations.filter(function(r){
  return r.date>=daysAgo(dataRange-1)}));
L.resDone=(L.resRange.filter(function(r){return r.status==="已到店"}).length);
L.resCancel=(L.resRange.filter(function(r){return r.status==="已取消"}).length);
L.h+='<div class="cols"><div class="card rep-big"><h3>预订 · 等位 · 叫号 · 挂单</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">今日待到店预订</div><div class="v">'+L.resToday.length+" 单</div></div>"
  +'<div><div class="l">'+L.rangeLabel+'预订</div><div class="v">'+L.resRange.length
  +" 单</div></div>"
  +'<div><div class="l">已到店 / 已取消</div><div class="v">'+L.resDone+" / "+L.resCancel+"</div></div>"
  +'<div><div class="l">等位等待</div><div class="v">'+L.waitN+" 组</div></div>"
  +'<div><div class="l">叫号待叫</div><div class="v">'+L.queueWait+" 号</div></div>"
  +'<div><div class="l">挂单</div><div class="v">'+S.holds.length+" 单 · "+money(L.holdsAmt)+"</div></div></div>"
  +(L.resToday.length?L.resToday.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><b>'
      +esc(r.time)+"</b><span>"+esc(r.name)+" "+r.people+"人 · "+esc(r.table)
      +(r.note?" · "+esc(r.note):"")+"</span></div>"}).join("")
    :'<p class="muted">暂无待到店预订</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="go" data-v="reserve">看预订</button>'
  +'<button class="btn" data-act="go" data-v="call">等位</button>'
  +'<button class="btn" data-act="go" data-v="holds">挂单</button></div></div>';
L.h+='<div class="card rep-big"><h3>库存 · 损耗 · 打印</h3>'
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
  +(L.printFail?"，<b style='color:#c93b32'>"+L.printFail+" 单待补打</b>":"，打印队列正常")
  +"；损耗 "+L.lossItems.length+" 项</p>"
  +'<div class="row"><button class="btn" data-act="go" data-v="stock">库存</button>'
  +'<button class="btn" data-act="go" data-v="printers">打印</button></div></div></div>';
L.warns=([]);
if(L.prevRev&&L.change<=-20)L.warns.push("营收下降 "+Math.abs(L.change).toFixed(1)+ "%");
if(L.cur.length&&L.margin<50)L.warns.push("综合毛利率 "+L.margin.toFixed(1)+ "%");
}
function __fsc18(L){
if(L.lowStock.length)L.warns.push("低库存："+L.lowStock.map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、")+"。");
if(L.soldout.length)L.warns.push("已沽清 "+L.soldout.length+" 道菜："+L.soldout.map(function(d){return d.name}).join("、")+"。");
if(L.voided.length)L.warns.push(L.rangeLabel+"退单 "+L.voided.length+ " 单");
if(L.printFail)L.warns.push("打印队列 "+L.printFail+ " 单待补打");
if(S.holds.length)L.warns.push("挂单 "+S.holds.length+" 单");
if(!L.warns.length)L.warns.push("暂无异常");
L.fromDate=(dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1));
L.dayMap=({});
L.cur.forEach(function(b){
  if(!L.dayMap[b.date])L.dayMap[b.date]={date:b.date,n:0,rev:0,credit:0,disc:0,vn:0,vamt:0};
  var dm=L.dayMap[b.date];dm.n++;dm.rev+=b.paid||0;dm.credit+=creditOwedOf(b);
  dm.disc+=(b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)+(b.coupon||0)
   +(b.promoOff||0)+(b.memberPromoOff||0)});
}
function __fsc19(L){
L.voided.forEach(function(b){
  if(!L.dayMap[b.date])L.dayMap[b.date]={date:b.date,n:0,rev:0,credit:0,disc:0,vn:0,vamt:0};
  L.dayMap[b.date].vn++;L.dayMap[b.date].vamt+=b.paid||0});
L.dayRows=(Object.keys(L.dayMap).map(function(k){return L.dayMap[k]})
  .sort(function(a,b){return a.date<b.date?1:-1}));
L.monthMap=({});
S.bills.forEach(function(b){
  var mk=(b.date||"").slice(0,7);if(!mk)return;
  if(!L.monthMap[mk])L.monthMap[mk]={month:mk,n:0,rev:0,vn:0};
  if(b.voided)L.monthMap[mk].vn++;
  else{L.monthMap[mk].n++;L.monthMap[mk].rev+=b.paid||0}});
L.monthRows=(Object.keys(L.monthMap).map(function(k){return L.monthMap[k]})
  .sort(function(a,b){return a.month<b.month?1:-1}));
L.refundMap=({});
L.cur.filter(function(b){return b.refunded}).forEach(function(b){
  if(!L.refundMap[b.method])L.refundMap[b.method]={n:0,amt:0};
  L.refundMap[b.method].n++;L.refundMap[b.method].amt+=b.paid||0});
L.voidMap=({});
L.voided.forEach(function(b){
  if(!L.voidMap[b.method])L.voidMap[b.method]={n:0,amt:0};
  L.voidMap[b.method].n++;L.voidMap[b.method].amt+=b.paid||0});
L.refundN=(L.cur.filter(function(b){return b.refunded}).length);
L.refundAmt=(L.sum(L.cur.filter(function(b){return b.refunded}),
  function(b){return b.paid||0}));
}
function __fsc20(L){
L.discRows=([
  ["整单折扣让利",L.sum(L.cur,function(b){
    return (b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)})],
  ["优惠券抵扣",L.sum(L.cur,function(b){return b.coupon||0})],
  ["活动抵扣",L.sum(L.cur,function(b){return b.promoOff||0})],
  ["会员活动抵扣",L.sum(L.cur,function(b){return b.memberPromoOff||0})],
  ["积分抵扣",L.sum(L.cur,function(b){return b.pointsAmt||0})],
  ["抹零",L.sum(L.cur,function(b){return b.roundOff||0})],
  ["会员余额抵扣",L.balUsed],
  ["退菜金额",L.retAmt],["赠菜金额",L.giftAmt],
  ["免单/零元单",L.cur.filter(function(b){return !(b.paid>0)}).length+" 单"],
  ["退单",L.voided.length+" 单 · "+money(L.sum(L.voided,function(b){return b.voidedAmt!=null?b.voidedAmt:(b.paid||0)}))],
  ["反结账记录",logsAll().filter(function(l){
    return l.act==="反结账"}).length+" 次"]]);
L.lossAmt=(0);L.purchaseAmt=(0);
}
function __fsc21(L){
(S.stockLedger||[]).forEach(function(x){
  var xd=String(x.time||"").slice(0,10);
  if(xd<L.fromDate)return;
  if(dataRangeMode==="custom"&&xd>dataTo)return;
  var inv=invByName?invByName(x.name):null;
  var amt=x.amt!=null?Math.abs(x.amt):Math.abs(x.qty||0)*(inv?inv.cost||0:0);
  if(x.type==="损耗")L.lossAmt+=amt;
  if(x.type==="入库"||x.type==="采购入库")L.purchaseAmt+=amt});
L.grossProfit=(L.rev-L.itemCost);
L.netProfit=(L.grossProfit-L.lossAmt);
L.cashierMap=({});L.waiterMap=({});
}
function __fsc22(L){
L.cur.forEach(function(b){
  var cn=b.cashier||"未记录";
  if(!L.cashierMap[cn])L.cashierMap[cn]={name:cn,n:0,amt:0};
  L.cashierMap[cn].n++;L.cashierMap[cn].amt+=b.paid||0;
  if(b.waiter){
   if(!L.waiterMap[b.waiter])L.waiterMap[b.waiter]={name:b.waiter,n:0,amt:0};
   L.waiterMap[b.waiter].n++;L.waiterMap[b.waiter].amt+=b.paid||0}});
L.cashierRows=(Object.keys(L.cashierMap).map(function(k){return L.cashierMap[k]})
  .sort(function(a,b){return b.amt-a.amt}));
L.waiterRows=(Object.keys(L.waiterMap).map(function(k){return L.waiterMap[k]})
  .sort(function(a,b){return b.amt-a.amt}));
L.handovers=(handoversAll().filter(function(x){
  return isFormalHandover(x)&&x.date>=L.fromDate
   &&(dataRangeMode!=="custom"||x.date<=dataTo)}));
window._dataReport={label:L.rangeLabel,rev:L.rev,creditNew:L.creditNew,creditOwed:L.creditOwed,creditN:L.creditN,orders:L.cur.length,avg:L.avg,
  dayRows:L.dayRows,monthRows:L.monthRows,payMap:L.payMap,refundMap:L.refundMap,
  voidMap:L.voidMap,discRows:L.discRows,dishes:L.dishes,cats:L.cats,
  itemRev:L.itemRev,itemCost:L.itemCost,lossAmt:L.lossAmt,purchaseAmt:L.purchaseAmt,
  grossProfit:L.grossProfit,netProfit:L.netProfit,cashierRows:L.cashierRows,
  waiterRows:L.waiterRows,handovers:L.handovers,retN:L.retN,retAmt:L.retAmt,
  giftN:L.giftN,giftAmt:L.giftAmt,hourMap:L.hourMap};
L.spanDays=(dataRangeMode==="custom"
  ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
  :Math.min(dataRange,3650));
L.weekMap=({});L.yearMap=({});L.shiftMap=({});
L.SHIFT_DEFS=(marketList().filter(function(m){return m.on})
  .map(function(m){return m.name}).concat(["其他时段"]));
L.SHIFT_DEFS.forEach(function(sn){L.shiftMap[sn]={name:sn,n:0,rev:0}});
L.peopleSum=(0);L.peopleBills=(0);L.peopleRev=(0);L.seatUse=(0);L.seatCap=(0);
L.tableSeats=({});
S.tables.forEach(function(t){L.tableSeats[t.name]=t.seats||0});
}
function __fsc23(L){
L.cur.forEach(function(b){
  var wk=L.mondayOf(b.date);
  if(!L.weekMap[wk])L.weekMap[wk]={week:wk,n:0,rev:0,vn:0};
  L.weekMap[wk].n++;L.weekMap[wk].rev+=b.paid||0;
  var yk=(b.date||"").slice(0,4);
  if(!L.yearMap[yk])L.yearMap[yk]={year:yk,n:0,rev:0,vn:0};
  L.yearMap[yk].n++;L.yearMap[yk].rev+=b.paid||0;
  var sn2=marketNameForBill(b);
  if(L.shiftMap[sn2]){L.shiftMap[sn2].n++;L.shiftMap[sn2].rev+=b.paid||0}
  if(b.people>0){L.peopleSum+=b.people;L.peopleBills++;L.peopleRev+=b.paid||0;
   if(L.tableSeats[b.label]){L.seatUse+=b.people;L.seatCap+=L.tableSeats[b.label]}}});
}
function __fsc24(L){
L.voided.forEach(function(b){
  var wk=L.mondayOf(b.date);
  if(!L.weekMap[wk])L.weekMap[wk]={week:wk,n:0,rev:0,vn:0};
  L.weekMap[wk].vn++;
  var yk=(b.date||"").slice(0,4);
  if(!L.yearMap[yk])L.yearMap[yk]={year:yk,n:0,rev:0,vn:0};
  L.yearMap[yk].vn++});
L.weekRows=(Object.keys(L.weekMap).map(function(k){return L.weekMap[k]})
  .sort(function(a,b){return a.week<b.week?1:-1}));
L.yearRows=(Object.keys(L.yearMap).map(function(k){return L.yearMap[k]})
  .sort(function(a,b){return a.year<b.year?1:-1}));
L.shiftRows=(L.SHIFT_DEFS.map(function(sn){return L.shiftMap[sn]})
  .filter(function(r){return r.name!=="其他时段"||r.n>0}));
L.dineBills=(L.cur.filter(function(b){return (b.ctx||"table")!=="fast"}));
L.fastBills=(L.cur.filter(function(b){return b.ctx==="fast"}));
ensureDelivery();
L.dlRange=(S.delivery.orders.filter(function(o){
  return L.inRange({date:o.date})
   &&["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0}));
L.dlRev=(L.sum(L.dlRange,function(o){return dlOrderTotal(o)}));
L.chanRows=([["堂食",L.dineBills.length,
   L.sum(L.dineBills,function(b){return b.paid||0})+L._vdRepayDine],
  ["快餐/自提",L.fastBills.length,
   L.sum(L.fastBills,function(b){return b.paid||0})+L._vdRepayFast],
  ["外卖",L.dlRange.length,L.dlRev]]);
L.chanTotal=(L.chanRows.reduce(function(a,r){return a+r[2]},0));
L.tableBills=(L.cur.filter(function(b){return (b.ctx||"table")==="table"}));
L.turnRate=(S.tables.length&&L.spanDays
  ?L.tableBills.length/(S.tables.length*L.spanDays):0);
L.perCapita=(L.peopleSum?L.peopleRev/L.peopleSum:0);
L.seatRate=(L.seatCap?L.seatUse/L.seatCap*100:0);
L.yoyFrom=(new Date(L.fromDate+"T12:00:00"));
L.yoyFrom.setFullYear(L.yoyFrom.getFullYear()-1);
}
function __fsc25(L){
L.yoyBills=(S.bills.filter(function(b){
  if(b.voided||!L.passF(b))return false;
  var d=new Date(billBizDate(b)+"T12:00:00");
  return d>=L.yoyFrom&&d<new Date(L.yoyFrom.getTime()+L.spanDays*86400000)}));
L.yoyRev=(L.sum(L.yoyBills,function(b){return b.paid||0}));
L.yoyChange=(L.yoyRev?(L.rev-L.yoyRev)/L.yoyRev*100:null);
L.reverseLogs=(logsAll().filter(function(l){
  return l.act==="反结账"}));
L.lowSale=(L.dishes.slice().sort(function(a,b){
  return a.qty-b.qty||a.rev-b.rev}).slice(0,8));
window._dataReport.weekRows=L.weekRows;
window._dataReport.yearRows=L.yearRows;
window._dataReport.shiftRows=L.shiftRows;
window._dataReport.chanRows=L.chanRows;
window._dataReport.turnRate=L.turnRate;
window._dataReport.perCapita=L.perCapita;
window._dataReport.peopleSum=L.peopleSum;
window._dataReport.seatRate=L.seatRate;
window._dataReport.yoyRev=L.yoyRev;
window._dataReport.reverseN=L.reverseLogs.length;
window._dataReport.lowSale=L.lowSale;
window._dataReport.zeroSale=L.zeroSale;
window._bizReportText+="\n客单价 "+money(L.avg)
  +(L.peopleSum?" · 人均 "+money(L.perCapita)+"（"+L.peopleSum+" 人）":"")
  +"\n翻台率 "+L.turnRate.toFixed(2)+" 次/桌/天 · 座位利用率 "
  +L.seatRate.toFixed(1)+"%"
  +"\n渠道 "+L.chanRows.map(function(r){return r[0]+" "+money(r[2])
    +"（"+(L.chanTotal?(r[2]/L.chanTotal*100).toFixed(1):0)+"%）"}).join(" · ")
  +"\n市别 "+L.shiftRows.map(function(r){return r.name+" "+money(r.rev)
    +" "+r.n+"单"}).join(" · ")
  +(L.yoyRev?"\n同比 去年同期 "+money(L.yoyRev)+" "
    +(L.yoyChange>=0?"涨 ":"跌 ")+Math.abs(L.yoyChange).toFixed(1)+"%":"")
  +"\n反结账记录 "+L.reverseLogs.length+" 次";
L.h+='<div class="card rep-big"><h3>经营指标 · '+L.rangeLabel+'</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">客单价</div><div class="v">'+money(L.avg)+'</div></div>'
  +'<div><div class="l">人均消费</div><div class="v">'
  +(L.peopleSum?money(L.perCapita):"—")+'</div></div>'
  +'<div><div class="l">就餐人数（已记录）</div><div class="v">'+L.peopleSum
  +' 人 · '+L.peopleBills+' 单</div></div>'
  +'<div><div class="l">翻台率</div><div class="v">'+L.turnRate.toFixed(2)
  +' 次/桌/天</div></div>'
  +'<div><div class="l">座位利用率</div><div class="v">'
  +(L.seatCap?L.seatRate.toFixed(1)+"%":"—")+'</div></div>'
  +'<div><div class="l">环比（较上期）</div><div class="v">'
  +(L.prevRev?(L.change>=0?"涨 ":"跌 ")+Math.abs(L.change).toFixed(1)+"%":"上期暂无")
  +'</div></div>'
  +'<div><div class="l">同比（去年同期）</div><div class="v">'
  +(L.yoyRev?(L.yoyChange>=0?"涨 ":"跌 ")+Math.abs(L.yoyChange).toFixed(1)+"%"
    :"去年同期暂无")+'</div></div>'
  +'<div><div class="l">反结账记录</div><div class="v">'+L.reverseLogs.length
  +' 次</div></div></div>'
  +'<p class="muted">翻台率（'+L.tableBills.length+" 单 ÷ "
  +S.tables.length+" 桌 ÷ "+L.spanDays+" 天）；"
  +'同比实收 '+money(L.yoyRev)+"。</p></div>";
L.h+='<div class="cols"><div class="card rep-big"><h3>市别报表 · '+L.rangeLabel+'</h3>'
  +'<table><tr><th>市别</th><th>订单</th><th>实收营业额</th><th>占比</th><th>客单价</th></tr>'
  +L.shiftRows.map(function(r){
    return "<tr><td><b>"+r.name+"</b></td><td>"+r.n+' 单</td><td class="money">'
     +money(r.rev)+"</td><td>"+(L.rev?(r.rev/L.rev*100).toFixed(1):0)
     +'%</td><td class="money">'+money(r.n?r.rev/r.n:0)+"</td></tr>"}).join("")
  +'<tr><td><b>合计</b></td><td><b>'+L.cur.length+' 单</b></td>'
  +'<td class="money"><b>'+money(L.rev)+'</b></td><td><b>100%</b></td>'
  +'<td class="money"><b>'+money(L.avg)+"</b></td></tr></table></div>";
L.h+='<div class="card rep-big"><h3>堂食 / 外卖 / 自提占比 · '+L.rangeLabel+'</h3>'
  +'<table><tr><th>渠道</th><th>订单</th><th>金额</th><th>占比</th></tr>'
  +L.chanRows.map(function(r){
    return "<tr><td><b>"+r[0]+"</b></td><td>"+r[1]+' 单</td><td class="money">'
     +money(r[2])+"</td><td>"
     +(L.chanTotal?(r[2]/L.chanTotal*100).toFixed(1):0)+"%</td></tr>"}).join("")
  +'<tr><td><b>合计</b></td><td><b>'
  +L.chanRows.reduce(function(a,r){return a+r[1]},0)+' 单</b></td>'
  +'<td class="money"><b>'+money(L.chanTotal)
  +'</b></td><td><b>100%</b></td></tr></table>'
  +'<p class="muted">外卖单金额，'
  +'与账单实收分开合计。</p></div></div>';
L.h+='<div class="cols"><div class="card rep-big"><h3>周报汇总</h3>'
  +(L.weekRows.length?'<table><tr><th>周（周一）</th><th>订单</th><th>实收营业额</th><th>客单价</th><th>退单</th></tr>'
   +L.weekRows.slice(0,12).map(function(w){
     return "<tr><td><b>"+w.week+"</b></td><td>"+w.n+' 单</td><td class="money">'
      +money(w.rev)+'</td><td class="money">'+money(w.n?w.rev/w.n:0)
      +"</td><td>"+(w.vn?w.vn+" 单":"—")+"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无周报数据</p>')+"</div>";
}
function __fsc26(L){
L.h+='<div class="card rep-big"><h3>年报汇总</h3>'
  +(L.yearRows.length?'<table><tr><th>年份</th><th>订单</th><th>实收营业额</th><th>客单价</th><th>退单</th></tr>'
   +L.yearRows.map(function(y){
     return "<tr><td><b>"+y.year+" 年</b></td><td>"+y.n+' 单</td><td class="money">'
      +money(y.rev)+'</td><td class="money">'+money(y.n?y.rev/y.n:0)
      +"</td><td>"+(y.vn?y.vn+" 单":"—")+"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无年报数据</p>')+"</div></div>";
L.h+='<div class="card rep-big"><h3>滞销菜品 · '+L.rangeLabel+'</h3>'
  +(L.lowSale.length?'<table><tr><th>菜品</th><th>分类</th><th>销量</th><th>销售额</th></tr>'
   +L.lowSale.map(function(d){
     return "<tr><td><b>"+esc(d.name)+"</b></td><td>"+esc(d.cat)+"</td><td>"
      +d.qty+' 份</td><td class="money">'+money(d.rev)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">暂无销量数据</p>')
  +'<p class="muted" style="margin-top:10px">'+L.rangeLabel+"零销量 "
  +L.zeroSale.length+" 道"
  +(L.zeroSale.length?"："+L.zeroSale.slice(0,12).map(function(d){
     return esc(d.name)}).join("、")+(L.zeroSale.length>12?" 等":""):"")
  +"</p></div>";
L.h+='<div class="card rep-big"><h3>日报明细 · '+L.rangeLabel+'</h3>'
  +(L.dayRows.length?'<table><tr><th>日期</th><th>订单</th><th>实收营业额</th><th>挂账应收</th><th>客单价</th><th>优惠让利</th><th>退单</th></tr>'
   +L.dayRows.slice(0,31).map(function(d){
     return "<tr><td><b>"+d.date+"</b></td><td>"+d.n+' 单</td><td class="money">'
      +money(d.rev)+'</td><td class="money">'+money(d.credit||0)
      +'</td><td class="money">'+money(d.n?d.rev/d.n:0)
      +'</td><td class="money">'+money(d.disc)+"</td><td>"
      +(d.vn?d.vn+" 单 "+money(d.vamt):"—")+"</td></tr>"}).join("")
   +'<tr><td><b>合计</b></td><td><b>'+L.cur.length+' 单</b></td><td class="money"><b>'
   +money(L.rev)+'</b></td><td class="money"><b>'+money(L.creditOwed)
   +'</b></td><td class="money"><b>'+money(L.avg)
   +'</b></td><td class="money"><b>'+money(L.discAmt)+"</b></td><td><b>"
   +L.voided.length+" 单</b></td></tr></table>"
   +(L.dayRows.length>31?'<p class="muted">只显示最近31天，导出报表看全部</p>':"")
   :'<p class="muted">'+L.rangeLabel+"暂无订单</p>")
  +'<h3 style="margin-top:22px">月报汇总</h3>'
  +(L.monthRows.length?'<table><tr><th>月份</th><th>订单</th><th>实收营业额</th><th>客单价</th><th>退单</th></tr>'
   +L.monthRows.slice(0,12).map(function(m){
     return "<tr><td><b>"+m.month+"</b></td><td>"+m.n+' 单</td><td class="money">'
      +money(m.rev)+'</td><td class="money">'+money(m.n?m.rev/m.n:0)
      +"</td><td>"+(m.vn?m.vn+" 单":"—")+"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无月报数据</p>')
  +"</div>";
L.h+='<div class="cols"><div class="card rep-big"><h3>支付汇总 · '+L.rangeLabel+'</h3>'
  +'<p class="muted">口径：账单实收 '+money(L.rev)+' + 挂账还款 '+money(L._vdRepayAmt)
  +'（'+L._vdRepayN+' 笔）= 合计 '+money(L._payRev)+'，与页头实收营业额一致；挂账新增只记应收不计实收</p>'
  +'<table><tr><th>支付方式</th><th>笔数</th><th>金额</th><th>占比</th><th>退款</th><th>退单</th></tr>'
  +Object.keys(L.payMap).sort(function(a,b){return L.payMap[b].amt-L.payMap[a].amt})
   .map(function(k){var p=L.payMap[k],rf=L.refundMap[k],vd=L.voidMap[k];
    return "<tr><td><b>"+esc(k)+"</b></td><td>"+p.n+' 笔</td><td class="money">'
     +money(p.amt)+"</td><td>"+(L._payRev?(p.amt/L._payRev*100).toFixed(1):0)+"%</td><td>"
     +(rf?rf.n+" 笔 "+money(rf.amt):"—")+"</td><td>"
     +(vd?vd.n+" 单 "+money(vd.amt):"—")+"</td></tr>"}).join("")
  +(L.creditNew>0?'<tr><td><b>挂账新增（应收，不计实收）</b></td><td>'+L.creditN
   +' 笔</td><td class="money">'+money(L.creditNew)+'</td><td>—</td><td>—</td><td>—</td></tr>':"")
  +'<tr><td><b>合计</b></td><td><b>'+L._payN+' 笔</b></td><td class="money"><b>'
  +money(L._payRev)+"</b></td><td><b>100%</b></td><td><b>"
  +(L.refundN?L.refundN+" 笔 "+money(L.refundAmt):"—")+"</b></td><td><b>"
  +L.voided.length+" 单 "+money(L.sum(L.voided,function(b){return b.voidedAmt!=null?b.voidedAmt:(b.paid||0)}))
  +"</b></td></tr></table></div>";
L.h+='<div class="card rep-big"><h3>折扣与让利 · '+L.rangeLabel+'</h3>'
  +L.discRows.map(function(r){
    return '<div class="mp-row"><div class="mp-main"><b>'+r[0]
     +'</b></div><span class="money">'
     +(typeof r[1]==="number"?money(r[1]):r[1])+"</span></div>"}).join("")
  +"</div></div>";
L.h+='<div class="cols"><div class="card rep-big"><h3>财务利润 · '+L.rangeLabel+'</h3>'
  +[["账单实收（利润口径，不含挂账还款）",money(L.rev)],["菜品原价合计",money(L.itemRev)],
    ["食材成本（按菜品成本）",money(L.itemCost)],
    ["毛利",money(L.grossProfit)+"（毛利率 "+(L.rev?(L.grossProfit/L.rev*100).toFixed(1):0)+"%）"],
    ["库存损耗金额",money(L.lossAmt)],
    ["采购入库金额",money(L.purchaseAmt)],
    ["优惠让利合计",money(L.discAmt)],
    ["利润测算（毛利-损耗）",money(L.netProfit)
     +"（净利率 "+(L.rev?(L.netProfit/L.rev*100).toFixed(1):0)+"%）"]]
   .map(function(r){
     return '<div class="mp-row"><div class="mp-main"><b>'+r[0]
      +'</b></div><span class="money">'+r[1]+"</span></div>"}).join("")
  +'<p class="muted">利润测算未含房租、人工、水电</p></div>';
}
function __fsc27(L){
L.h+='<div class="card rep-big"><h3>员工交班与业绩 · '+L.rangeLabel+'</h3>'
  +'<p>交班 <b>'+L.handovers.length+'</b> 次 · 交班实收合计 <b>'
  +money(L.sum(L.handovers,function(x){return x.paid||0}))
  +'</b> · 现金合计 <b>'+money(L.sum(L.handovers,function(x){return x.cashAmt||0}))
  +'</b> · 现金差额合计 <b>'+money(L.sum(L.handovers,function(x){return x.diff||0}))
  +"</b></p>"
  +(L.handovers.length?L.handovers.slice(0,8).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.date)+" "+esc(x.time||"")
      +" · "+esc(x.from||"—")+" → "+esc(x.to||"—")
      +'</b><div class="muted">'+(x.orders||0)+" 单 · 现金 "+money(x.cashAmt||0)
      +" · 差额 "+money(x.diff||0)+"</div></div>"
      +'<span class="money">'+money(x.paid||0)+"</span></div>"}).join("")
   :'<p class="muted">'+L.rangeLabel+"暂无交班记录，点上方「交班」保存后这里就有</p>")
  +'<h3 style="margin-top:20px">收银业绩</h3>'
  +(L.cashierRows.length?'<table><tr><th>收银员</th><th>结账单数</th><th>结账金额</th></tr>'
   +L.cashierRows.map(function(r){
     return "<tr><td><b>"+esc(r.name)+"</b></td><td>"+r.n
      +' 单</td><td class="money">'+money(r.amt)+"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无结账记录</p>')
  +(L.waiterRows.length?'<h3 style="margin-top:20px">服务员业绩</h3>'
   +'<table><tr><th>服务员</th><th>订单</th><th>实收营业额</th></tr>'
   +L.waiterRows.map(function(r){
     return "<tr><td><b>"+esc(r.name)+"</b></td><td>"+r.n
      +' 单</td><td class="money">'+money(r.amt)+"</td></tr>"}).join("")+"</table>":"")
  +"</div></div>";
L.h+='<div class="cols"><div class="card rep-big"><h3>异常预警</h3>'
  +L.warns.map(function(w){
    return '<div class="warn-item"><span class="badge b-busy">提醒</span><div>'+esc(w)+"</div></div>"}).join("")
  +"</div>";
L.h+='<div class="card rep-big"><h3>最近操作日志</h3>'
  +((S.logs||[]).length?S.logs.slice(0,8).map(function(l){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><b>'
      +esc(l.act)+'</b><span class="muted">'+esc(l.detail)+"</span>"
      +'<span class="grow"></span><span class="muted">'+esc(l.t)+"</span></div>"}).join("")
    :'<div class="muted">暂无操作日志</div>')
  +"</div></div>";
L.recent=(L.cur.slice(0,15));
}
function __fsc28(L){
L.h+='<div class="card rep-big"><h3>最近订单 · '+L.rangeLabel+'（'+L.cur.length+' 单）</h3>'
  +(L.recent.length?"<table><tr><th>单号</th><th>时间</th><th>桌台</th><th>实收</th><th>支付</th><th></th></tr>"
    +L.recent.map(function(b){
      return "<tr><td>"+esc(b.id)+"</td><td>"+esc(b.date.slice(5))+" "+esc(b.time)
       +"</td><td>"+esc(b.label)+'<div class="muted">'+(b.items||[]).length+" 道 · "
       +esc(b.memberName||"散客")+'</div></td><td class="money">'+money(b.paid)
       +"</td><td>"+esc(b.method)
       +'</td><td><button class="mini" data-act="bill-detail" data-id="'+b.id+'">明细</button></td></tr>'}).join("")
    +"</table>"
    :'<div class="muted">'+L.rangeLabel+'暂无账单</div>')
  +'<div class="row" style="margin-top:14px"><button class="btn" data-act="go" data-v="bills">查看全部账单</button>'
  +'<button class="btn" data-act="go" data-v="boss">老板AI管家</button>'
  +'<span class="grow"></span><span class="muted"><span class="live-dot"></span> 实时更新 '+L.clock+"</span></div></div>";
return {__r:1,v:(L.h)}
}
function vData(){var L={__this:this,__args:arguments};var __hs=[__fsc1,__fsc12,__fsc13,__fsc14,__fsc15,__fsc16,__fsc17,__fsc18,__fsc19,__fsc20,__fsc21,__fsc22,__fsc23,__fsc24,__fsc25,__fsc26,__fsc27,__fsc28];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
