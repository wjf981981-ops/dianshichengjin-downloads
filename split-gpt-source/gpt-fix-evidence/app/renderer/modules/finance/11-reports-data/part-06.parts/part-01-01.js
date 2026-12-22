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
