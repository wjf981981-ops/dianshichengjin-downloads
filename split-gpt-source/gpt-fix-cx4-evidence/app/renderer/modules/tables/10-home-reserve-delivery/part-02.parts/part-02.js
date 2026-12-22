function idleSlots(date){
 var slots=[["午市","11:30",11,14],["晚市","18:30",17,21],["夜宵","21:30",21,24]];
 return slots.map(function(sl){
  var booked={};
  S.reservations.filter(function(r){
   if(r.status!=="待到店"||r.date!==date)return false;
   var hh=parseInt(String(r.time).slice(0,2),10);
   return hh>=sl[2]&&hh<sl[3]}).forEach(function(r){booked[r.table]=r});
  var rooms=S.tables.filter(function(t){return t.type==="包间"||t.type==="雅间"});
  var idleRooms=rooms.filter(function(t){return !booked[t.name]});
  var idleAll=S.tables.filter(function(t){return !booked[t.name]});
  return{name:sl[0],time:sl[1],booked:Object.keys(booked).length,
   idleRooms:idleRooms,idleAll:idleAll,roomsTotal:rooms.length}})}
function inviteTextOf(iv){
 var head={"生日宴":"生日宴邀请函","婚宴":"婚宴邀请函","订婚宴":"订婚宴邀请函",
  "商务宴请":"商务宴请邀请函","满月酒":"满月酒邀请函","寿宴":"寿宴邀请函",
  "公司聚餐":"聚餐邀请函"}[iv.event]||"宴请邀请函";
 return{title:head,body:"尊敬的"+iv.cust+"：\n诚邀您莅临"+(S.store.name||"本店")+iv.event+"。\n"
  +"时间："+iv.date+" "+iv.time+"\n地点："+(S.store.name||"本店")+" "+iv.table
  +(S.store.address?"\n地址："+S.store.address:"")
  +"\n恭候光临，提前祝您用餐愉快！\n订座联系："+(iv.by||"店长")
  +(S.store.phone?" "+S.store.phone:"")}}
/* ---------- 预订报表系统：范围/筛选/汇总/对比/分组/明细/导出/打印 ---------- */
var resRep={range:"month",from:"",to:"",status:"全部",banquet:"全部",source:"全部",sales:"全部"};
function fmtD(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function addDaysStr(ds,n){var p=String(ds).split("-");
 return fmtD(new Date(parseInt(p[0],10),parseInt(p[1],10)-1,parseInt(p[2],10)+n))}
function resRepBounds(){
 var t=localToday(),y=t.slice(0,4),m=parseInt(t.slice(5,7),10);
 function monthBounds(yy,mm){var last=new Date(yy,mm,0).getDate();
  return{from:yy+"-"+String(mm).padStart(2,"0")+"-01",
   to:yy+"-"+String(mm).padStart(2,"0")+"-"+String(last).padStart(2,"0")}}
 var b;
 if(resRep.range==="today")b={from:t,to:t,label:"今日"};
 else if(resRep.range==="next7")b={from:t,to:addDaysStr(t,6),label:"未来7天"};
 else if(resRep.range==="next30")b={from:t,to:addDaysStr(t,29),label:"未来30天"};
 else if(resRep.range==="lastmonth"){b=monthBounds(m===1?parseInt(y,10)-1:parseInt(y,10),m===1?12:m-1);b.label="上月"}
 else if(resRep.range==="year")b={from:y+"-01-01",to:y+"-12-31",label:"今年"};
 else if(resRep.range==="all")b={from:"0000-01-01",to:"9999-12-31",label:"全部"};
 else if(resRep.range==="custom"&&resRep.from&&resRep.to)
  b={from:resRep.from<=resRep.to?resRep.from:resRep.to,
     to:resRep.from<=resRep.to?resRep.to:resRep.from,label:"自定义"};
 else{b=monthBounds(parseInt(y,10),m);b.label="本月"}
 return b}
function resRepFilter(list){
 return list.filter(function(r){
  return (resRep.status==="全部"||r.status===resRep.status)
   &&(resRep.banquet==="全部"||(r.banquet||"散客")===resRep.banquet)
   &&(resRep.source==="全部"||(r.source||"电话")===resRep.source)
   &&(resRep.sales==="全部"||(r.sales||"小王")===resRep.sales)})}
function resRepList(from,to){
 return resRepFilter(S.reservations.filter(function(r){return r.date>=from&&r.date<=to}))
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})}
function __fsc107608(__fsL107605){
__fsL107605.k=(__fsL107605.__up.keyFn(__fsL107605.r)||"—");
if(!__fsL107605.__up.map[__fsL107605.k])__fsL107605.__up.map[__fsL107605.k]={name:__fsL107605.k,n:0,people:0,est:0,arrived:0,pending:0,cancel:0,noshow:0,
   deposit:0,preN:0,preAmt:0,signDue:0};
__fsL107605.g=(__fsL107605.__up.map[__fsL107605.k]);
__fsL107605.g.n++;
__fsL107605.g.people+=__fsL107605.r.people||0;
if(__fsL107605.r.status==="待到店"){__fsL107605.g.pending++;__fsL107605.g.est+=__fsL107605.r.estAmount||0}
  else if(__fsL107605.r.status==="已到店"){__fsL107605.g.arrived++;__fsL107605.g.est+=__fsL107605.r.estAmount||0}
  else if(__fsL107605.r.status==="已取消")__fsL107605.g.cancel++;
  else if(__fsL107605.r.status==="爽约")__fsL107605.g.noshow++;
if(__fsL107605.r.depositStatus==="已收")__fsL107605.g.deposit+=__fsL107605.r.deposit||0;
}
function __fsc107609(__fsL107605){
if(__fsL107605.r.preOrder){__fsL107605.g.preN++;__fsL107605.g.preAmt+=__fsL107605.r.preAmount||0}
if(__fsL107605.r.signUnit&&__fsL107605.r.signStatus==="待结")__fsL107605.g.signDue+=__fsL107605.r.estAmount||0
}
function __fsd107607(Lup,__this,__args,r){var __fsL107605={__up:Lup,__this:__this,__args:__args};__fsL107605.r=r;var __hs=[__fsc107608,__fsc107609];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107605);if(__o&&__o.__r)return __o.v}}
function __fsp107606(__fsL107605){return (function (r){return __fsd107607(__fsL107605,this,arguments,r)})}
function __fsc107610(__fsL107605){
__fsL107605.map=({});
void((__fsL107605.list).forEach(__fsp107606(__fsL107605)));
return {__r:1,v:(Object.keys(__fsL107605.map).map(function(k){return __fsL107605.map[k]})
  .sort(function(a,b){return b.est-a.est||b.n-a.n}))};
}
function resRepGroup(list,keyFn){var __fsL107605={__this:this,__args:arguments};__fsL107605.list=list;__fsL107605.keyFn=keyFn;var __hs=[__fsc107610];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107605);if(__o&&__o.__r)return __o.v}}
function __fsc107614(__fsL107611){
__fsL107611.__up.st.people+=__fsL107611.r.people||0;
if(__fsL107611.r.status==="待到店"){__fsL107611.__up.st.pending++;__fsL107611.__up.st.estPending+=__fsL107611.r.estAmount||0;__fsL107611.__up.st.est+=__fsL107611.r.estAmount||0}
  else if(__fsL107611.r.status==="已到店"){__fsL107611.__up.st.arrived++;__fsL107611.__up.st.estArrived+=__fsL107611.r.estAmount||0;__fsL107611.__up.st.est+=__fsL107611.r.estAmount||0}
  else if(__fsL107611.r.status==="已取消")__fsL107611.__up.st.cancel++;
  else if(__fsL107611.r.status==="爽约")__fsL107611.__up.st.noshow++;
if(__fsL107611.r.depositStatus==="已收")__fsL107611.__up.st.depositHeld+=__fsL107611.r.deposit||0;
}
function __fsc107615(__fsL107611){
if(__fsL107611.r.depositStatus==="抵扣")__fsL107611.__up.st.depositOffset+=__fsL107611.r.deposit||0;
if(__fsL107611.r.status==="待到店"&&__fsL107611.r.deposit>0&&__fsL107611.r.depositStatus!=="已收"){
   __fsL107611.__up.st.depositDue+=__fsL107611.r.deposit;__fsL107611.__up.st.depositDueN++}
if(__fsL107611.r.signUnit&&__fsL107611.r.signStatus==="待结"){__fsL107611.__up.st.signDue+=__fsL107611.r.estAmount||0;__fsL107611.__up.st.signDueN++}
if(__fsL107611.r.preOrder){__fsL107611.__up.st.preN++;__fsL107611.__up.st.preAmt+=__fsL107611.r.preAmount||0}
if(__fsL107611.__up.roomNames[__fsL107611.r.table]){__fsL107611.__up.st.roomN++;__fsL107611.__up.st.roomPeople+=__fsL107611.r.people||0}
}
function __fsd107613(Lup,__this,__args,r){var __fsL107611={__up:Lup,__this:__this,__args:__args};__fsL107611.r=r;var __hs=[__fsc107614,__fsc107615];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107611);if(__o&&__o.__r)return __o.v}}
function __fsp107612(__fsL107611){return (function (r){return __fsd107613(__fsL107611,this,arguments,r)})}
function __fsc107616(__fsL107611){
__fsL107611.st=({n:__fsL107611.list.length,people:0,pending:0,arrived:0,cancel:0,noshow:0,
  est:0,estPending:0,estArrived:0,depositHeld:0,depositDue:0,depositDueN:0,
  depositOffset:0,signDue:0,signDueN:0,preN:0,preAmt:0,roomN:0,roomPeople:0});
__fsL107611.roomNames=({});
S.tables.forEach(function(t){
  if(t.type==="包间"||t.type==="雅间"||String(t.name).indexOf("包间")>=0)__fsL107611.roomNames[t.name]=1});
void((__fsL107611.list).forEach(__fsp107612(__fsL107611)));
__fsL107611.st.valid=__fsL107611.st.pending+__fsL107611.st.arrived;
__fsL107611.st.settled=__fsL107611.st.arrived+__fsL107611.st.cancel+__fsL107611.st.noshow;
__fsL107611.st.arriveRate=__fsL107611.st.settled?Math.round(__fsL107611.st.arrived/__fsL107611.st.settled*100):0;
__fsL107611.st.noshowRate=__fsL107611.st.settled?Math.round(__fsL107611.st.noshow/__fsL107611.st.settled*100):0;
__fsL107611.st.cancelRate=__fsL107611.st.settled?Math.round(__fsL107611.st.cancel/__fsL107611.st.settled*100):0;
__fsL107611.st.preRate=__fsL107611.st.valid?Math.round(__fsL107611.st.preN/__fsL107611.st.valid*100):0;
__fsL107611.st.avgPeople=__fsL107611.st.n?Math.round(__fsL107611.st.people/__fsL107611.st.n*10)/10:0;
__fsL107611.st.avgEst=__fsL107611.st.valid?Math.round(__fsL107611.st.est/__fsL107611.st.valid):0;
return {__r:1,v:(__fsL107611.st)};
}
function resRepStats(list){var __fsL107611={__this:this,__args:arguments};__fsL107611.list=list;var __hs=[__fsc107616];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107611);if(__o&&__o.__r)return __o.v}}
function __fsc107618(__fsL107617){
__fsL107617.slotOf=function slotOf(r){var m=marketForTable(marketTableObj(r.table),String(r.time||""));
  return m?(m.name+" "+m.start+"-"+m.end):"其他时段"};
}
function __fsc107619(__fsL107617){
ensureReserveCfg();
__fsL107617.b=(resRepBounds());__fsL107617.list=(resRepList(__fsL107617.b.from,__fsL107617.b.to));__fsL107617.st=(resRepStats(__fsL107617.list));
__fsL107617.prev=(null);__fsL107617.prevBounds=(null);
if(resRep.range!=="all"){
  __fsL107617.days=(Math.round((new Date(__fsL107617.b.to)-new Date(__fsL107617.b.from))/86400000)+1);
  __fsL107617.prevBounds={from:addDaysStr(__fsL107617.b.from,-__fsL107617.days),to:addDaysStr(__fsL107617.b.from,-1)};
  __fsL107617.prev=resRepStats(resRepList(__fsL107617.prevBounds.from,__fsL107617.prevBounds.to))}
__fsL107617.areaOf=({});
S.tables.forEach(function(t){__fsL107617.areaOf[t.name]=t.area||"—"});
__fsL107617.dishMap=({});
__fsL107617.list.forEach(function(r){
  var items=Array.isArray(r.preItems)?r.preItems:parsePreOrderText(r.preOrder);
  items.forEach(function(i){if(i.status==="returned")return;
   var nm=i.name.replace(/（[\d.]+斤）$/,"");
   if(!__fsL107617.dishMap[nm])__fsL107617.dishMap[nm]={name:nm,qty:0,amt:0,orders:{}};
   __fsL107617.dishMap[nm].qty+=i.qty;
   if(!isGiftItem(i))__fsL107617.dishMap[nm].amt+=i.price*i.qty;
   __fsL107617.dishMap[nm].orders[r.id]=1})});
__fsL107617.dishes=(Object.keys(__fsL107617.dishMap).map(function(k){var d=__fsL107617.dishMap[k];
   d.orderN=Object.keys(d.orders).length;return d})
  .sort(function(a,b2){return b2.qty-a.qty||b2.amt-a.amt}));
__fsL107617.calls=((S.callLogs||[]).filter(function(x){
   var d=String(x.time||"").slice(0,10);return d>=__fsL107617.b.from&&d<=__fsL107617.b.to}));
__fsL107617.callMap=({});
__fsL107617.calls.forEach(function(x){__fsL107617.callMap[x.result]=(__fsL107617.callMap[x.result]||0)+1});
__fsL107617.tasks=((S.reserveTasks||[]).filter(function(x){return x.due>=__fsL107617.b.from&&x.due<=__fsL107617.b.to}));
__fsL107617.todayS=(localToday());
}
function __fsc107620(__fsL107617){
return {__r:1,v:({bounds:__fsL107617.b,list:__fsL107617.list,st:__fsL107617.st,prev:__fsL107617.prev,prevBounds:__fsL107617.prevBounds,
  daily:resRepGroup(__fsL107617.list,function(r){return r.date})
   .sort(function(a,b2){return a.name<b2.name?-1:1}),
  slots:resRepGroup(__fsL107617.list,__fsL107617.slotOf),
  banquets:resRepGroup(__fsL107617.list,function(r){return r.banquet||"散客"}),
  sources:resRepGroup(__fsL107617.list,function(r){return r.source||"电话"}),
  sales:resRepGroup(__fsL107617.list,function(r){return r.sales||"小王"}),
  tables:resRepGroup(__fsL107617.list,function(r){return r.table}),
  areas:resRepGroup(__fsL107617.list,function(r){return __fsL107617.areaOf[r.table]||"—"}),
  guests:resRepGroup(__fsL107617.list,function(r){return r.name}),
  dishes:__fsL107617.dishes,calls:__fsL107617.calls,callMap:__fsL107617.callMap,
  callBooked:__fsL107617.callMap["已订座"]||0,
  tasks:__fsL107617.tasks,taskDone:__fsL107617.tasks.filter(function(x){return x.done}).length,
  taskOverdue:(S.reserveTasks||[]).filter(function(x){return !x.done&&x.due<__fsL107617.todayS}).length,
  custTotal:S.custFiles.length,
  custBlack:S.custFiles.filter(function(c){return custRiskLabel(c)[0]==="黑名单"}).length,
  custWatch:S.custFiles.filter(function(c){return custRiskLabel(c)[0]==="关注"}).length,
  custHigh:S.custFiles.filter(function(c){return c.level==="高价值"}).length,
  custBirthday:S.custFiles.filter(function(c){
   return c.anniversary&&c.anniversary.slice(0,2)===__fsL107617.todayS.slice(5,7)}).length})};
}
function resRepData(){var __fsL107617={__this:this,__args:arguments};var __hs=[__fsc107618,__fsc107619,__fsc107620];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107617);if(__o&&__o.__r)return __o.v}}
function resRepPct(cur,prev){
 if(prev==null)return"";
 if(!prev)return cur?"（上一期 0）":"";
 var p=Math.round((cur-prev)/prev*100);
 return"（较上一期 "+(p>0?"+":"")+p+"%）"}
function resRepGroupTable(title,rows,extraHead,extraFn){
 if(!rows.length)return'<div class="card"><h3>'+title+'</h3><p class="muted">暂无数据</p></div>';
 return'<div class="card"><h3>'+title+"</h3><table><tr><th>项目</th><th>单数</th><th>人数</th>"
  +"<th>预估消费</th><th>到店</th><th>待到店</th><th>取消/爽约</th>"
  +(extraHead?"<th>"+extraHead+"</th>":"")+"</tr>"
  +rows.slice(0,15).map(function(g){
    return"<tr><td><b>"+esc(g.name)+"</b></td><td>"+g.n+"</td><td>"+g.people+"</td><td>"
     +money(g.est)+"</td><td>"+g.arrived+"</td><td>"+g.pending+"</td><td>"
     +g.cancel+" / "+g.noshow+"</td>"
     +(extraFn?"<td>"+extraFn(g)+"</td>":"")+"</tr>"}).join("")
  +"</table>"+(rows.length>15?'<p class="muted">只显示前 15 项，共 '+rows.length+" 项，导出报表看全部</p>":"")
  +"</div>"}
function reserveReportHtml(){
 return '<div class="res-sec" id="resReport">'
  +'<div class="row" style="gap:8px;margin-bottom:12px">'
  +'<button class="btn" data-act="res-rep-export">导出预订报表 Excel</button>'
  +'<button class="btn" data-act="res-rep-detail-export">导出预订明细 Excel</button></div>'
  +repSectionHtml("reserve","预订报表",
   ["订金管理","客户经理统计","预订报表","预订类型报表",
    "客户统计类型","预点菜配菜表",
    "到店率","等位报表"])
  +resDeepParts().channel+"</div>"}
function resRepCsvCell(v){var t=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}
function resRepDetailCsv(list){
 return"日期,时间,客人,电话,人数,桌台,宴会,来源,销售,押金,押金状态,预点菜,预点金额,预估消费,签单单位,签单状态,状态,备注\n"
  +list.map(function(r){
    return[r.date,r.time,r.name,r.phone,r.people,r.table,r.banquet,r.source,r.sales,
     r.deposit,r.depositStatus,r.preOrder,r.preAmount,r.estAmount,r.signUnit,
     r.signStatus,r.status,r.note].map(resRepCsvCell).join(",")}).join("\n")}
function resRepSummaryCsv(d){
 var st=d.st,b=d.bounds;
 function groupCsv(title,rows){
  return"\n\n"+title+",单数,人数,预估消费,到店,待到店,取消,爽约,押金已收,预点菜单数,预点金额,签单待结\n"
   +rows.map(function(g){return[g.name,g.n,g.people,g.est,g.arrived,g.pending,
     g.cancel,g.noshow,g.deposit,g.preN,g.preAmt,g.signDue].map(resRepCsvCell).join(",")}).join("\n")}
 return"预订报表,"+b.label+","+(resRep.range==="all"?"全部日期":b.from+" 至 "+b.to)+"\n"
  +"项目,数值\n"
  +[["预订单数",st.n],["预订人数",st.people],["待到店",st.pending],["已到店",st.arrived],
    ["取消",st.cancel],["爽约",st.noshow],["到店率",st.arriveRate+"%"],
    ["爽约率",st.noshowRate+"%"],["预估消费",st.est],["待到店预估",st.estPending],
    ["已到店预估",st.estArrived],["预点菜单数",st.preN],["预点菜金额",st.preAmt],
    ["预点菜覆盖率",st.preRate+"%"],["押金已收",st.depositHeld],
    ["押金待收",st.depositDue],["押金已抵扣",st.depositOffset],
    ["签单待结",st.signDue],["包间单数",st.roomN],["平均每单预估",st.avgEst],
    ["来电数",d.calls.length],["来电已订座",d.callBooked]]
   .map(function(x){return x.map(resRepCsvCell).join(",")}).join("\n")
  +groupCsv("每日预订",d.daily)+groupCsv("时段分布",d.slots)
  +groupCsv("宴会类型",d.banquets)+groupCsv("来源渠道",d.sources)
  +groupCsv("订台销售",d.sales)+groupCsv("桌台排行",d.tables)
  +groupCsv("区域分布",d.areas)+groupCsv("客人排行",d.guests)
  +"\n\n预点菜菜品,份数,预订单数,金额\n"
  +d.dishes.map(function(x){return[x.name,x.qty,x.orderN,x.amt].map(resRepCsvCell).join(",")}).join("\n")
  +"\n\n预订明细\n"+resRepDetailCsv(d.list)}
function resRepPrintText(d){
 var st=d.st,b=d.bounds;
 function top(title,rows){return title+"\n"+(rows.slice(0,8).map(function(g){
   return g.name+" "+g.n+"单 "+g.people+"人 预估"+money(g.est)}).join("\n")||"暂无")}
 return"预订报表 "+b.label+"\n"
  +(resRep.range==="all"?"全部日期":b.from+" 至 "+b.to)+"\n------------------------------\n"
  +"预订 "+st.n+"单 "+st.people+"人 预估"+money(st.est)+"\n"
  +"待到店 "+st.pending+"单 已到店 "+st.arrived+"单 到店率"+st.arriveRate+"%\n"
  +"取消 "+st.cancel+"单 爽约 "+st.noshow+"单 爽约率"+st.noshowRate+"%\n"
  +"预点菜 "+st.preN+"单 "+money(st.preAmt)+" 覆盖率"+st.preRate+"%\n"
  +"押金已收"+money(st.depositHeld)+" 待收"+money(st.depositDue)
  +" 已抵扣"+money(st.depositOffset)+"\n"
  +"签单待结"+money(st.signDue)+" 包间"+st.roomN+"单\n"
  +"来电 "+d.calls.length+"通 已订座"+d.callBooked+"通\n"
  +"------------------------------\n"
  +top("宴会类型",d.banquets)+"\n"+top("来源渠道",d.sources)+"\n"
  +top("订台销售",d.sales)+"\n"+top("桌台排行",d.tables)+"\n"
  +"预点菜菜品\n"+(d.dishes.slice(0,8).map(function(x){
    return x.name+" x"+x.qty+" "+money(x.amt)}).join("\n")||"暂无")
  +"\n打印时间 "+today()+" "+nowT()}
/* ---------- 外卖：美团/饿了么绑定、接单、制作取餐、骑手、退款、菜品上下架、报表 ----------
   平台授权在美团/饿了么商家后台完成；未授权时平台订单不会自动同步，这里如实标注，
   可手工录单走完整流程。绑定信息只保存在本机。 */
var dlTab="待接单",dlCat="",dlRepRange="today",dlCart=[];
var DL_PLATFORMS=[["meituan","美团外卖"],["eleme","饿了么"],["jd","京东外卖"]];
var DL_STATUS=["待接单","制作中","待取餐","配送中","已送达","已拒单","已退款"];
function ensureDelivery(){
 if(!S.delivery||typeof S.delivery!=="object")S.delivery={};
 if(!S.delivery.platforms)S.delivery.platforms={};
 DL_PLATFORMS.forEach(function(p){
  if(!S.delivery.platforms[p[0]])
   S.delivery.platforms[p[0]]={bound:false,shopId:"",shopName:"",
    open:true,autoAccept:false}});
 if(!S.delivery.self)S.delivery.self={on:false};
 if(!Array.isArray(S.delivery.orders))S.delivery.orders=[];
 if(!S.delivery.seq)S.delivery.seq=1;
 return S.delivery}
function dlPlatformName(k){
 var p=DL_PLATFORMS.filter(function(x){return x[0]===k})[0];
 return p?p[1]:k}
function dlOrderTotal(o){
 var goods=o.goodsAmt!=null?o.goodsAmt
  :(o.items||[]).reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0);
 return r2(goods+(o.packFee||0)+(o.deliveryFee||0))}
function dlRangeFrom(){
 if(dlRepRange==="today")return localToday();
 if(dlRepRange==="7")return daysAgo(6);
 if(dlRepRange==="30")return daysAgo(29);
 return "0000-01-01"}
function dlReportData(){
 ensureDelivery();
 var from=dlRangeFrom();
 var orders=S.delivery.orders.filter(function(o){return o.date>=from});
 var done=orders.filter(function(o){
  return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0});
 var amt=done.reduce(function(s,o){return s+dlOrderTotal(o)},0);
 var refund=orders.reduce(function(s,o){return s+(o.refundAmt||0)},0);
 var dishMap={};
 done.forEach(function(o){(o.items||[]).forEach(function(i){
  if(!dishMap[i.name])dishMap[i.name]={name:i.name,qty:0,amt:0};
  dishMap[i.name].qty+=i.qty;dishMap[i.name].amt+=i.price*i.qty})});
 return{from:from,orders:orders,done:done,amt:amt,refund:refund,
  rejected:orders.filter(function(o){return o.status==="已拒单"}).length,
  refunded:orders.filter(function(o){return (o.refundAmt||0)>0}).length,
  avg:done.length?amt/done.length:0,
  byPlatform:DL_PLATFORMS.map(function(p){
   var po=done.filter(function(o){return o.platform===p[0]});
   return{name:p[1],n:po.length,
    amt:po.reduce(function(s,o){return s+dlOrderTotal(o)},0),
    refund:orders.filter(function(o){return o.platform===p[0]})
     .reduce(function(s,o){return s+(o.refundAmt||0)},0),
    rejected:orders.filter(function(o){
     return o.platform===p[0]&&o.status==="已拒单"}).length}}),
  top:Object.keys(dishMap).map(function(k){return dishMap[k]})
   .sort(function(a,b){return b.qty-a.qty}).slice(0,10)}}
