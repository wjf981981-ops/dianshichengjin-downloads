/* split-deep2: modules/finance/11-reports-data.js 第2-591行 (part 1/6), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 11-reports-data.js：营业数据/报表引擎/报表模块（原 index.html 27487-31426 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 营业数据：全部数据分析 + 桌台 ---------- */
var dataRange=1,dataRangeMode="1",dataFrom="",dataTo="";
var dataPayF="",dataCtxF="";
/* 日期范围/筛选按模块隔离:全局变量是当前模块槽位镜像,切模块时存/取 */
var _rangeByCtx={},_rangeCtxCur=null;
function rangeCtxKey(){return {reports:"biz",finance:"finance",data:"data",
 stock:"stock",group:"group",members:"member",people:"staff",
 reserve:"reserve",marketing:"marketing",delivery:"delivery"}[view]||"biz"}
function rangeSyncCtx(){
 var k=rangeCtxKey();
 if(_rangeCtxCur===k)return;
 if(_rangeCtxCur)_rangeByCtx[_rangeCtxCur]={days:dataRange,mode:dataRangeMode,
  from:dataFrom,to:dataTo,payF:dataPayF,ctxF:dataCtxF};
 var st=_rangeByCtx[k]||{days:1,mode:"1",from:"",to:"",payF:"",ctxF:""};
 dataRange=st.days;dataRangeMode=st.mode;dataFrom=st.from;dataTo=st.to;
 dataPayF=st.payF;dataCtxF=st.ctxF;_rangeCtxCur=k}
function pct(n,d){return d?(n/d*100).toFixed(1)+"%":"0%"}
function barRow(label,val,max,text,cls){
 return '<div class="bar-row"><span class="bl">'+esc(label)+'</span><div class="bar'+(cls?" "+cls:"")
  +'" style="width:'+(max?Math.max(3,val/max*52):3)+'%"></div><b>'+text+"</b></div>"}
function tableDur(t){
 if(!t.openedAt)return"";
 var p=t.openedAt.split(":"),now=new Date();
 var mins=now.getHours()*60+now.getMinutes()-(parseInt(p[0],10)*60+parseInt(p[1],10));
 if(mins<0)mins+=1440;
 return mins>=60?Math.floor(mins/60)+"小时"+(mins%60?mins%60+"分":""):mins+"分钟"}
function itemBadge(i){
 return i.status==="sent"?'<span class="badge b-free">已下单</span>'
  :i.status==="returned"?'<span class="badge" style="background:rgba(201,59,50,.12);color:#c93b32">已退菜</span>'
  :isGiftItem(i)?'<span class="badge b-res">赠菜</span>'
  :'<span class="badge b-busy">待下单</span>'}
function dataTableModal(t){
 if(!t)return;
 var main=t.link?tableById(t.link):null;
 var ms=linkMembers(t);
 var stBadge=t.status==="busy"?'<span class="badge b-busy">营业中</span>'
  :t.status==="reserved"?'<span class="badge b-res">已预订</span>':'<span class="badge b-free">空闲</span>';
 var pending=resOfDay(localToday()).filter(function(r){return r.table===t.name})[0];
 var upcoming=S.reservations.filter(function(r){
   return r.table===t.name&&r.status==="待到店"&&r.date>=localToday()})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})[0];
 var mem=t.memberId?memberById(t.memberId):null;
 var h="<h2>桌台详情 · "+esc(tableLabel(t))+" "+stBadge
  +(ms.length||main?' <span class="badge b-res">联台</span>':"")+"</h2>"
  +'<div class="info-grid">'
  +'<div><div class="l">区域</div><div class="v">'+esc(t.area)+"</div></div>"
  +'<div><div class="l">桌台类型</div><div class="v">'+esc(t.type)+" · "+t.seats+"人桌</div></div>"
  +'<div><div class="l">状态</div><div class="v">'
  +(t.status==="busy"?"营业中":t.status==="reserved"?"已预订":"空闲")+"</div></div>";
 if(main){
  h+='<div><div class="l">联台主桌</div><div class="v">'+esc(main.name)+"</div></div></div>"
   +"<p>这桌和主桌 <b>"+esc(main.name)+"</b> 联台，人数、点菜和结账都在主桌里。</p>"
   +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
   +'<button class="btn" data-act="data-table" data-id="'+main.id+'">主桌</button>'
   +'<button class="btn pri big" data-act="data-table-order" data-id="'+main.id+'">进入主桌点菜</button></div>';
  showModal(h,true);return}
 if(t.status==="busy"){
  var total=orderTotal(t.order);
  var qty=t.order.reduce(function(s,i){return s+i.qty},0);
  var sent=t.order.filter(function(i){return i.status==="sent"}).length;
  var fresh=t.order.filter(function(i){return i.status==="new"}).length;
  var ret=t.order.filter(function(i){return i.status==="returned"}).length;
  var gift=t.order.filter(function(i){return isGiftItem(i)}).length;
  h+='<div><div class="l">就餐人数</div><div class="v">'+t.people+" 人</div></div>"
   +'<div><div class="l">服务员</div><div class="v">'+esc(t.waiter||"—")+"</div></div>"
   +'<div><div class="l">开台时间</div><div class="v">'+esc(t.openedAt||"—")
   +(tableDur(t)?" · 已用餐 "+tableDur(t):"")+"</div></div>"
   +'<div><div class="l">押金</div><div class="v">'+(t.deposit?money(t.deposit):"未收")+"</div></div>"
   +'<div><div class="l">会员</div><div class="v">'
   +(mem?esc(mem.name)+" · "+esc(mem.level):"散客")+"</div></div>"
   +(ms.length?'<div><div class="l">联台桌</div><div class="v">'
     +ms.map(function(x){return esc(x.name)}).join("、")+"</div></div>":"")
   +"</div>";
  if(mem)h+='<p class="muted">会员 '+esc(mem.name)+" · "+esc(maskPhone(mem.phone))+" · 余额 "
   +money(mem.balance)+" · 积分 "+mem.points+"</p>";
  h+="<h3 style='margin:6px 0 10px'>点菜情况</h3>";
  if(t.order.length){
   h+="<table><tr><th>菜品</th><th>单价</th><th>数量</th><th>金额</th><th>状态</th></tr>"
    +t.order.map(function(i){
      return "<tr><td><b>"+esc(i.name)+"</b>"
       +(i.note?'<div class="muted">'+esc(i.note)+"</div>":"")
       +"</td><td>"+money(i.price)+"</td><td>× "+i.qty
       +'</td><td class="money">'+money(i.price*i.qty)+"</td><td>"+itemBadge(i)+"</td></tr>"}).join("")
    +"</table>"
    +'<div class="row" style="margin-top:14px"><span>共 '+t.order.length+" 道 · "+qty
    +" 份（已下单 "+sent+" 道 · 待下单 "+fresh+" 道"
    +(ret?" · 退菜 "+ret+" 道":"")+(gift?" · 赠菜 "+gift+" 道":"")+")</span>"
    +'<span class="grow"></span><span>人均 '
    +money(t.people?total/t.people:total)+'</span><b class="money" style="font-size:22px">'
    +money(total)+"</b></div>";
  }else h+='<p class="muted">暂无菜品</p>';
  if(pending)h+='<p class="muted">今日预订：'+esc(pending.time)+" "+esc(pending.name)
   +" "+pending.people+"人"+(pending.note?" · "+esc(pending.note):"")+"</p>";
  h+='<div class="foot"><button class="btn" data-act="close">关闭</button>'
   +'<button class="btn pri big" data-act="data-table-order" data-id="'+t.id+'">点菜 / 结账</button></div>';
 }else{
  h+="</div>";
  if(upcoming)h+='<div class="card" style="margin:0 0 14px"><h3>预订情况</h3><p>'
   +esc(upcoming.date)+" "+esc(upcoming.time)+" · <b>"+esc(upcoming.name)+"</b> "
   +upcoming.people+"人 · "+esc(maskPhone(upcoming.phone))
   +(upcoming.note?"<br><span class='muted'>"+esc(upcoming.note)+"</span>":"")+"</p></div>";
  else h+='<p class="muted">暂无预订</p>';
  h+='<div class="foot"><button class="btn" data-act="close">关闭</button>'
   +'<button class="btn" data-act="go" data-v="reserve">看预订</button>'
   +'<button class="btn pri big" data-act="data-table-open" data-id="'+t.id+'">开台点菜</button></div>';
 }
 showModal(h,true);
}


/* ---------- 正规报表表格引擎：表头店名日期范围/列名/明细/合计/占比同比环比/排序导出打印 ---------- */
var repSubByCat={biz:"综合营业日报",member:"会员概览",stock:"进销存汇总",
 finance:"利润表",staff:"服务员综合报表",reserve:"预订明细",delivery:"外卖汇总",
 marketing:"活动效果",group:"门店对比"};
var repSortById={};
function __fsc4239(L){
return {__r:1,v:(/金额|营收|实收|营业额|消费|余额|成本|毛利|利润|客单|人均|抵扣|让利|费用|押金|签单|挂账|抹零|退款|采购|损耗|收入|支出|现金|应收|储值|售价|原价|合计/.test(L.c))}
}
function repMoneyCol(c){var L={__this:this,__args:arguments};L.c=c;var __hs=[__fsc4239];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4238(L){
if(L.v==null||L.v==="")return {__r:1,v:("—")}
if(typeof L.v==="number"){
  if(/%|率|占比/.test(L.c))return {__r:1,v:(L.v.toFixed(1)+"%")}
  if(repMoneyCol(L.c))return {__r:1,v:(money(L.v))}
  return {__r:1,v:((Math.round(L.v*100)/100).toString())}}
return {__r:1,v:(esc(L.v))}
}
function repFmt(c,v){var L={__this:this,__args:arguments};L.c=c;L.v=v;var __hs=[__fsc4238];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4237(L){
return {__r:1,v:(dataRangeMode==="custom"?dataFrom+" 至 "+dataTo
  :dataRangeMode==="week"?"本周":dataRangeMode==="month"?"本月"
  :dataRangeMode==="year"?"本年":dataRange===1?"今日":dataRange===7?"近7天"
  :dataRange===30?"近30天":"全部")}
}
function repRangeLabel(){var L={__this:this,__args:arguments};var __hs=[__fsc4237];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4236(L){
if(!L.date)return {__r:1,v:(false)}
if(dataRangeMode==="custom")return {__r:1,v:(L.date>=dataFrom&&L.date<=dataTo)}
return {__r:1,v:(L.date>=daysAgo(dataRange-1))}
}
function repInRange(date){var L={__this:this,__args:arguments};L.date=date;var __hs=[__fsc4236];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4235(L){
return {__r:1,v:(S.bills.filter(function(b){
  if(L.voided?!b.voided:b.voided)return false;
  if(!repInRange(billBizDate(b)))return false;
  if(dataPayF&&b.method!==dataPayF)return false;
  if(dataCtxF&&(b.ctx||"table")!==dataCtxF)return false;
  return true}))}
}
function repBills(voided){var L={__this:this,__args:arguments};L.voided=voided;var __hs=[__fsc4235];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4234(L){
L.span=(dataRangeMode==="custom"
  ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
  :dataRange);
L.from=(dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1));
L.pf=(new Date(new Date(L.from+"T12:00:00").getTime()-L.span*86400000));
return {__r:1,v:(S.bills.filter(function(b){
  if(b.voided)return false;
  if(dataPayF&&b.method!==dataPayF)return false;
  if(dataCtxF&&(b.ctx||"table")!==dataCtxF)return false;
  var d=new Date(billBizDate(b)+"T12:00:00");
  return d>=L.pf&&d<new Date(L.from+"T12:00:00")}))}
}
function repPrevBills(){var L={__this:this,__args:arguments};var __hs=[__fsc4234];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4233(L){
L.span=(dataRangeMode==="custom"
  ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
  :dataRange);
L.from=(dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1));
L.yf=(new Date(L.from+"T12:00:00"));
L.yf.setFullYear(L.yf.getFullYear()-1);
return {__r:1,v:(S.bills.filter(function(b){
  if(b.voided)return false;
  if(dataPayF&&b.method!==dataPayF)return false;
  if(dataCtxF&&(b.ctx||"table")!==dataCtxF)return false;
  var d=new Date(billBizDate(b)+"T12:00:00");
  return d>=L.yf&&d<new Date(L.yf.getTime()+L.span*86400000)}))}
}
function repYoyBills(){var L={__this:this,__args:arguments};var __hs=[__fsc4233];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4232(L){
L.m=({});
L.bills.forEach(function(b){
  var k=L.keyFn(b)||"未记录";
  if(!L.m[k])L.m[k]={k:k,n:0,amt:0};
  L.m[k].n++;L.m[k].amt+=b.paid||0});
return {__r:1,v:(L.m)}
}
function repAgg(bills,keyFn){var L={__this:this,__args:arguments};L.bills=bills;L.keyFn=keyFn;var __hs=[__fsc4232];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4231(L){
L.cm=(repAgg(L.cur,function(b){return b._k}));L.pm=(repAgg(L.prev,function(b){return b._k}));L.ym=(repAgg(L.yoy,function(b){return b._k}));
L.total=(L.cur.reduce(function(a,b){return a+(b.paid||0)},0));
L.rows=(Object.keys(L.cm).map(function(k){
  var c=L.cm[k],p=L.pm[k],y=L.ym[k];
  return [k,c.n,c.amt,L.total?c.amt/L.total*100:0,c.n?c.amt/c.n:0,
   p?p.amt:0,p&&p.amt?(c.amt-p.amt)/p.amt*100:0,
   y?y.amt:0,y&&y.amt?(c.amt-y.amt)/y.amt*100:0]})
  .sort(function(a,b){return b[2]-a[2]}));
return {__r:1,v:({cols:[L.keyName,"订单数","实收","占比","客单价","上期实收","环比","去年同期","同比"],
  rows:L.rows,
  total:(function(){
   var pt=L.prev.reduce(function(a,b){return a+(b.paid||0)},0);
   var yt=L.yoy.reduce(function(a,b){return a+(b.paid||0)},0);
   return ["合计",L.cur.length,L.total,100,L.cur.length?L.total/L.cur.length:0,
    pt,pt?(L.total-pt)/pt*100:0,yt,yt?(L.total-yt)/yt*100:0]})()})}
}
function repAggRows(cur,prev,yoy,keyName){var L={__this:this,__args:arguments};L.cur=cur;L.prev=prev;L.yoy=yoy;L.keyName=keyName;var __hs=[__fsc4231];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}

function __fsc103673(__fsL103670){
if(__fsL103670.tb.getAttribute("data-no-total"))return {__r:1,v:undefined};
__fsL103670.rows=(Array.prototype.slice.call(__fsL103670.tb.querySelectorAll("tr")));
__fsL103670.rows.forEach(function(tr){
   var first=(tr.children[0]&&tr.children[0].textContent||"").trim();
   if(/^(合计|总计|累计)/.test(first))tr.classList.add("rep-total");
   Array.prototype.forEach.call(tr.children,function(td){
    var t=(td.textContent||"").trim();
    if(/^-?¥?[\d,]+(\.\d+)?%?$/.test(t)||/^-?\d+(\.\d+)?(元|单|人|桌|次|张|份|斤|天)$/.test(t))
     td.classList.add("num")})});
if(__fsL103670.tb.querySelector("tr.rep-total")||__fsL103670.rows.length<3)return {__r:1,v:undefined};
__fsL103670.head=(__fsL103670.rows[0]);__fsL103670.cols=(__fsL103670.head?__fsL103670.head.children.length:0);
if(__fsL103670.cols<2)return {__r:1,v:undefined};
__fsL103670.sums=([]);__fsL103670.has=([]);
}
function __fsc103674(__fsL103670){
__fsL103670.rows.slice(1).forEach(function(tr){
   if(tr.children.length!==__fsL103670.cols)return;
   Array.prototype.forEach.call(tr.children,function(td,i){
    var t=(td.textContent||"").trim().replace(/[¥,]/g,"");
    var m=t.match(/^-?\d+(\.\d+)?/);
    var headT=(__fsL103670.head.children[i].textContent||"");
    if(m&&!/%|率|占比|同比|环比|平均|单价|序号/.test(headT)&&t.indexOf("%")<0){
     __fsL103670.sums[i]=(__fsL103670.sums[i]||0)+parseFloat(m[0]);__fsL103670.has[i]=true}})});
if(!__fsL103670.has.some(Boolean))return {__r:1,v:undefined};
__fsL103670.tr=(document.createElement("tr"));
__fsL103670.tr.className="rep-total";
for(__fsL103670.i=(0);__fsL103670.i<__fsL103670.cols;__fsL103670.i++){
   __fsL103670.td=(document.createElement("td"));
   __fsL103670.td.textContent=__fsL103670.i===0?"累计":__fsL103670.has[__fsL103670.i]?(Math.round(__fsL103670.sums[__fsL103670.i]*100)/100):"—";
   if(__fsL103670.i>0)__fsL103670.td.className="num";
   __fsL103670.tr.appendChild(__fsL103670.td)}
__fsL103670.tb.appendChild(__fsL103670.tr)
}
function __fsd103672(Lup,__this,__args,tb){var __fsL103670={__up:Lup,__this:__this,__args:__args};__fsL103670.tb=tb;var __hs=[__fsc103673,__fsc103674];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103670);if(__o&&__o.__r)return __o.v}}
function __fsp103671(__fsL103670){return (function (tb){return __fsd103672(__fsL103670,this,arguments,tb)})}
function __fsc103675(__fsL103670){
void(($$("#view table")).forEach(__fsp103671(__fsL103670)));
}
function formatReportTables(){var __fsL103670={__this:this,__args:arguments};var __hs=[__fsc103675];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103670);if(__o&&__o.__r)return __o.v}}
function __fsc4220(L){
L.dw=function dw(t){var n=0;String(t).split("").forEach(function(c){n+=c.charCodeAt(0)>255?2:1});return n};
L.pad=function pad(t,w,right){t=String(t);var d=w-L.dw(t);if(d<=0)return t;
  var sp=" ".repeat(d);return right?sp+t:t+sp};
L.center=function center(t){var d=Math.max(0,L.W-L.dw(t));return " ".repeat(Math.floor(d/2))+t};
L.wrap=function wrap(t,w){t=String(t);var out=[],cur="";
  t.split("").forEach(function(c){if(L.dw(cur+c)>w&&cur){out.push(cur);cur=c}else cur+=c});
  if(cur||!out.length)out.push(cur);return out};
L.fmt=function fmt(v,i){return repFmt(L.rp.cols[i],v).replace(/<[^>]*>/g,"")};
}
function __fsc4221(L){
L.rp.rows.forEach(function(r,ri){
   L.lines.push((ri+1)+". "+L.fmt(r[0],0));
   for(L.i=(1);L.i<L.cols.length;L.i++)
    L.wrap(L.cols[L.i]+"："+L.fmt(r[L.i],L.i),L.W-2).forEach(function(x){L.lines.push("  "+x)});
   L.lines.push("-".repeat(L.W))});
if(L.rp.total){L.lines.push("累计");
   for(L.j=(1);L.j<L.cols.length;L.j++)
    L.lines.push("  "+L.cols[L.j]+"："+L.fmt(L.rp.total[L.j],L.j))}
}
function __fsc4225(L){
L.need=(L.cols.map(function(c,i){var m=L.dw(c);
   L.rp.rows.forEach(function(r){m=Math.max(m,L.dw(L.fmt(r[i],i)))});
   if(L.rp.total)m=Math.max(m,L.dw(L.fmt(L.rp.total[i],i)));return Math.max(4,m)}));
L.gaps=(L.cols.length-1);L.avail=(L.W-L.gaps);L.sum=(L.need.reduce(function(a,b){return a+b},0));
L.ws=(L.need.slice());
L.isNum=(L.cols.map(function(c,i){return L.rp.rows.some(function(r){
   return typeof r[i]==="number"})}));
while(L.ws.reduce(function(a,b){return a+b},0)>L.avail){
   L.cand=(L.ws.map(function(w,i){return [w,i]}).filter(function(x){
    return x[0]>(L.isNum[x[1]]?L.need[x[1]]:4)}));
   if(!L.cand.length)L.cand=L.ws.map(function(w,i){return [w,i]})
    .filter(function(x){return x[0]>4});
   if(!L.cand.length)break;
   L.cand.sort(function(a,b){return b[0]-a[0]});L.ws[L.cand[0][1]]--}
while(L.ws.reduce(function(a,b){return a+b},0)<L.avail)L.ws[0]++;
L.rowLine=function rowLine(vals){var cells=vals.map(function(v,i){return L.wrap(v,L.ws[i])});
   var h=Math.max.apply(null,cells.map(function(c){return c.length}).concat([1]));
   for(L.k=(0);L.k<h;L.k++)L.lines.push(cells.map(function(c,i){
    var num=i>0&&/^-?[\d¥,.%]+$/.test(String(vals[i]).trim());
    return L.pad(c[L.k]||"",L.ws[i],num)}).join(" ").replace(/\s+$/,""))};
L.rowLine(L.cols);
L.lines.push("-".repeat(L.W));
L.rp.rows.forEach(function(r){L.rowLine(r.map(function(v,i){return L.fmt(v,i)}))});
if(L.rp.total){L.lines.push("-".repeat(L.W));
   L.rowLine(L.rp.total.map(function(v,i){return L.fmt(v,i)}))}
}
function __fsc4229(L){
L.paper=(L.paperOverride||(ensureTicketCfg("report").paper||"80"));L.W=(L.paper==="58"?32:48);
L.lines=([L.center((S.store.name||"")+" · "+L.rp.title),
  "日期范围："+L.rp.range,"生成时间："+today()+" "+nowT(),"=".repeat(L.W)]);
L.cols=(L.rp.cols);
}
function __fsc4230(L){
if(L.cols.length>5||(L.W===32&&L.cols.length>4)){var __fshs4223=[__fsc4221],__fso4222=null;for(var __fsi4224=0;__fsi4224<__fshs4223.length;__fsi4224++){__fso4222=__fshs4223[__fsi4224](L);if(__fso4222)break}if(__fso4222){if(__fso4222.__r)return __fso4222;}}else{var __fshs4227=[__fsc4225],__fso4226=null;for(var __fsi4228=0;__fsi4228<__fshs4227.length;__fsi4228++){__fso4226=__fshs4227[__fsi4228](L);if(__fso4226)break}if(__fso4226){if(__fso4226.__r)return __fso4226;}}
L.lines.push("=".repeat(L.W),"共 "+L.rp.rows.length+" 行");
return {__r:1,v:(L.lines.join("\n"))}
}
function repThermalText(rp,paperOverride){var L={__this:this,__args:arguments};L.rp=rp;L.paperOverride=paperOverride;var __hs=[__fsc4220,__fsc4229,__fsc4230];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4217(L){
L.repTd=function repTd(v,i){
  var ph=/电话|手机/.test(L.cols[i]);
  var num=!ph&&(typeof v==="number"||repMoneyCol(L.cols[i])||/%|率|占比|同比|环比/.test(L.cols[i]));
  return '<td'+(ph?' class="rep-phone"':num?' class="num"':"")+">"+repFmt(L.cols[i],v)+"</td>"};
}
function __fsc4218(L){
if(!window._repTables)window._repTables={};
L.sort=(repSortById[L.id]);
L.disp=(L.rows.slice());
if(L.sort)L.disp.sort(function(a,b){
  var x=a[L.sort.i],y=b[L.sort.i];
  if(typeof x==="number"&&typeof y==="number")return (x-y)*L.sort.dir;
  return String(x).localeCompare(String(y),"zh")*L.sort.dir});
window._repTables[L.id]={title:L.title,range:repRangeLabel(),
  cols:L.cols,rows:L.disp,total:L.total||null};
L.h=('<div class="rep-head"><div><b style="font-size:17px">'
  +esc(S.store.name||"")+" · "+esc(L.title)+'</b>'
  +'<div class="muted">日期范围：'+esc(repRangeLabel())
  +" · 生成时间："+today()+" "+nowT()+" · 共 "+L.rows.length+" 行</div></div>"
  +'<span class="grow"></span>'
  +(/RFM|消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员名单|会员列表/.test(L.title)
    ||L.cols.some(function(c){return /手机号|会员电话/.test(c)})
    ?'':'<button class="btn" data-act="rep-export" data-v="'+L.id+'">导出 Excel</button>')
  +'<button class="btn" data-act="rep-print" data-v="'+L.id+'">打印报表</button></div>');
L.h+='<div class="rep-wrap"><table class="rep-table'+(L.cols.length>=10?' rep-many':L.cols.length>=8?' rep-mid':'')+'"'+(L.total===false?' data-no-total="1"':"")+'><colgroup><col style="width:54px">'+L.cols.map(function(){return '<col>'}).join("")+'</colgroup><tr><th>序号</th>'
  +L.cols.map(function(c,i){
   var _num=L.disp.some(function(r){return typeof r[i]==="number"})||repMoneyCol(c)||/%|率|占比|同比|环比/.test(c);
   var _ph=/电话|手机/.test(c);
   return '<th class="'+(_ph?'rep-phone':_num?'num':'')+'"><button class="rep-th" data-act="rep-sort" data-v="'+L.id
    +'" data-i="'+i+'" title="点列名排序">'+esc(c)
    +(L.sort&&L.sort.i===i?(L.sort.dir>0?" ↑":" ↓"):"")+"</button></th>"}).join("")
  +"</tr>";
if(!L.disp.length)L.h+='<tr><td colspan="'+(L.cols.length+1)
  +'" class="muted" style="text-align:center;padding:18px">'
  +esc(repRangeLabel())+"暂无数据</td></tr>";
L.h+=L.disp.map(function(r,ri){
  return '<tr><td class="num">'+(ri+1)+"</td>"+r.map(L.repTd).join("")+"</tr>"}).join("");
}
