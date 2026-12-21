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
function repMoneyCol(c){return /金额|营收|实收|营业额|消费|余额|成本|毛利|利润|客单|人均|抵扣|让利|费用|押金|签单|挂账|抹零|退款|采购|损耗|收入|支出|现金|应收|储值|售价|原价|合计/.test(c)}
function repFmt(c,v){
 if(v==null||v==="")return "—";
 if(typeof v==="number"){
  if(/%|率|占比/.test(c))return v.toFixed(1)+"%";
  if(repMoneyCol(c))return money(v);
  return (Math.round(v*100)/100).toString()}
 return esc(v)}
function repRangeLabel(){
 return dataRangeMode==="custom"?dataFrom+" 至 "+dataTo
  :dataRangeMode==="week"?"本周":dataRangeMode==="month"?"本月"
  :dataRangeMode==="year"?"本年":dataRange===1?"今日":dataRange===7?"近7天"
  :dataRange===30?"近30天":"全部"}
function repInRange(date){
 if(!date)return false;
 if(dataRangeMode==="custom")return date>=dataFrom&&date<=dataTo;
 return date>=daysAgo(dataRange-1)}
function repBills(voided){
 return S.bills.filter(function(b){
  if(voided?!b.voided:b.voided)return false;
  if(!repInRange(billBizDate(b)))return false;
  if(dataPayF&&b.method!==dataPayF)return false;
  if(dataCtxF&&(b.ctx||"table")!==dataCtxF)return false;
  return true})}
function repPrevBills(){
 var span=dataRangeMode==="custom"
  ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
  :dataRange;
 var from=dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1);
 var pf=new Date(new Date(from+"T12:00:00").getTime()-span*86400000);
 return S.bills.filter(function(b){
  if(b.voided)return false;
  if(dataPayF&&b.method!==dataPayF)return false;
  if(dataCtxF&&(b.ctx||"table")!==dataCtxF)return false;
  var d=new Date(billBizDate(b)+"T12:00:00");
  return d>=pf&&d<new Date(from+"T12:00:00")})}
function repYoyBills(){
 var span=dataRangeMode==="custom"
  ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
  :dataRange;
 var from=dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1);
 var yf=new Date(from+"T12:00:00");yf.setFullYear(yf.getFullYear()-1);
 return S.bills.filter(function(b){
  if(b.voided)return false;
  if(dataPayF&&b.method!==dataPayF)return false;
  if(dataCtxF&&(b.ctx||"table")!==dataCtxF)return false;
  var d=new Date(billBizDate(b)+"T12:00:00");
  return d>=yf&&d<new Date(yf.getTime()+span*86400000)})}
function repAgg(bills,keyFn){
 var m={};
 bills.forEach(function(b){
  var k=keyFn(b)||"未记录";
  if(!m[k])m[k]={k:k,n:0,amt:0};
  m[k].n++;m[k].amt+=b.paid||0});
 return m}
function repAggRows(cur,prev,yoy,keyName){
 var cm=repAgg(cur,function(b){return b._k}),pm=repAgg(prev,function(b){return b._k}),
  ym=repAgg(yoy,function(b){return b._k});
 var total=cur.reduce(function(a,b){return a+(b.paid||0)},0);
 var rows=Object.keys(cm).map(function(k){
  var c=cm[k],p=pm[k],y=ym[k];
  return [k,c.n,c.amt,total?c.amt/total*100:0,c.n?c.amt/c.n:0,
   p?p.amt:0,p&&p.amt?(c.amt-p.amt)/p.amt*100:0,
   y?y.amt:0,y&&y.amt?(c.amt-y.amt)/y.amt*100:0]})
  .sort(function(a,b){return b[2]-a[2]});
 return {cols:[keyName,"订单数","实收","占比","客单价","上期实收","环比","去年同期","同比"],
  rows:rows,
  total:(function(){
   var pt=prev.reduce(function(a,b){return a+(b.paid||0)},0);
   var yt=yoy.reduce(function(a,b){return a+(b.paid||0)},0);
   return ["合计",cur.length,total,100,cur.length?total/cur.length:0,
    pt,pt?(total-pt)/pt*100:0,yt,yt?(total-yt)/yt*100:0]})()}}

function formatReportTables(){
 $$("#view table").forEach(function(tb){
  if(tb.getAttribute("data-no-total"))return;
  var rows=Array.prototype.slice.call(tb.querySelectorAll("tr"));
  rows.forEach(function(tr){
   var first=(tr.children[0]&&tr.children[0].textContent||"").trim();
   if(/^(合计|总计|累计)/.test(first))tr.classList.add("rep-total");
   Array.prototype.forEach.call(tr.children,function(td){
    var t=(td.textContent||"").trim();
    if(/^-?¥?[\d,]+(\.\d+)?%?$/.test(t)||/^-?\d+(\.\d+)?(元|单|人|桌|次|张|份|斤|天)$/.test(t))
     td.classList.add("num")})});
  if(tb.querySelector("tr.rep-total")||rows.length<3)return;
  var head=rows[0],cols=head?head.children.length:0;
  if(cols<2)return;
  var sums=[],has=[];
  rows.slice(1).forEach(function(tr){
   if(tr.children.length!==cols)return;
   Array.prototype.forEach.call(tr.children,function(td,i){
    var t=(td.textContent||"").trim().replace(/[¥,]/g,"");
    var m=t.match(/^-?\d+(\.\d+)?/);
    var headT=(head.children[i].textContent||"");
    if(m&&!/%|率|占比|同比|环比|平均|单价|序号/.test(headT)&&t.indexOf("%")<0){
     sums[i]=(sums[i]||0)+parseFloat(m[0]);has[i]=true}})});
  if(!has.some(Boolean))return;
  var tr=document.createElement("tr");tr.className="rep-total";
  for(var i=0;i<cols;i++){
   var td=document.createElement("td");
   td.textContent=i===0?"累计":has[i]?(Math.round(sums[i]*100)/100):"—";
   if(i>0)td.className="num";
   tr.appendChild(td)}
  tb.appendChild(tr)})}
function repThermalText(rp,paperOverride){
 var paper=paperOverride||(ensureTicketCfg("report").paper||"80"),W=paper==="58"?32:48;
 function dw(t){var n=0;String(t).split("").forEach(function(c){n+=c.charCodeAt(0)>255?2:1});return n}
 function pad(t,w,right){t=String(t);var d=w-dw(t);if(d<=0)return t;
  var sp=" ".repeat(d);return right?sp+t:t+sp}
 function center(t){var d=Math.max(0,W-dw(t));return " ".repeat(Math.floor(d/2))+t}
 function wrap(t,w){t=String(t);var out=[],cur="";
  t.split("").forEach(function(c){if(dw(cur+c)>w&&cur){out.push(cur);cur=c}else cur+=c});
  if(cur||!out.length)out.push(cur);return out}
 function fmt(v,i){return repFmt(rp.cols[i],v).replace(/<[^>]*>/g,"")}
 var lines=[center((S.store.name||"")+" · "+rp.title),
  "日期范围："+rp.range,"生成时间："+today()+" "+nowT(),"=".repeat(W)];
 var cols=rp.cols;
 if(cols.length>5||(W===32&&cols.length>4)){
  /* 列太多热敏纸放不下：逐行键值排，不挤成一团 */
  rp.rows.forEach(function(r,ri){
   lines.push((ri+1)+". "+fmt(r[0],0));
   for(var i=1;i<cols.length;i++)
    wrap(cols[i]+"："+fmt(r[i],i),W-2).forEach(function(x){lines.push("  "+x)});
   lines.push("-".repeat(W))});
  if(rp.total){lines.push("累计");
   for(var j=1;j<cols.length;j++)
    lines.push("  "+cols[j]+"："+fmt(rp.total[j],j))}}
 else{
  var need=cols.map(function(c,i){var m=dw(c);
   rp.rows.forEach(function(r){m=Math.max(m,dw(fmt(r[i],i)))});
   if(rp.total)m=Math.max(m,dw(fmt(rp.total[i],i)));return Math.max(4,m)});
  var gaps=cols.length-1,avail=W-gaps,sum=need.reduce(function(a,b){return a+b},0);
  var ws=need.slice();
  var isNum=cols.map(function(c,i){return rp.rows.some(function(r){
   return typeof r[i]==="number"})});
  while(ws.reduce(function(a,b){return a+b},0)>avail){
   var cand=ws.map(function(w,i){return [w,i]}).filter(function(x){
    return x[0]>(isNum[x[1]]?need[x[1]]:4)});
   if(!cand.length)cand=ws.map(function(w,i){return [w,i]})
    .filter(function(x){return x[0]>4});
   if(!cand.length)break;
   cand.sort(function(a,b){return b[0]-a[0]});ws[cand[0][1]]--}
  while(ws.reduce(function(a,b){return a+b},0)<avail)ws[0]++;
  function rowLine(vals){var cells=vals.map(function(v,i){return wrap(v,ws[i])});
   var h=Math.max.apply(null,cells.map(function(c){return c.length}).concat([1]));
   for(var k=0;k<h;k++)lines.push(cells.map(function(c,i){
    var num=i>0&&/^-?[\d¥,.%]+$/.test(String(vals[i]).trim());
    return pad(c[k]||"",ws[i],num)}).join(" ").replace(/\s+$/,""))}
  rowLine(cols);lines.push("-".repeat(W));
  rp.rows.forEach(function(r){rowLine(r.map(function(v,i){return fmt(v,i)}))});
  if(rp.total){lines.push("-".repeat(W));
   rowLine(rp.total.map(function(v,i){return fmt(v,i)}))}}
 lines.push("=".repeat(W),"共 "+rp.rows.length+" 行");
 return lines.join("\n")}
function repFormal(id,title,cols,rows,total,note){
 if(!window._repTables)window._repTables={};
 var sort=repSortById[id];
 var disp=rows.slice();
 if(sort)disp.sort(function(a,b){
  var x=a[sort.i],y=b[sort.i];
  if(typeof x==="number"&&typeof y==="number")return (x-y)*sort.dir;
  return String(x).localeCompare(String(y),"zh")*sort.dir});
 window._repTables[id]={title:title,range:repRangeLabel(),
  cols:cols,rows:disp,total:total||null};
 var h='<div class="rep-head"><div><b style="font-size:17px">'
  +esc(S.store.name||"")+" · "+esc(title)+'</b>'
  +'<div class="muted">日期范围：'+esc(repRangeLabel())
  +" · 生成时间："+today()+" "+nowT()+" · 共 "+rows.length+" 行</div></div>"
  +'<span class="grow"></span>'
  +(/RFM|消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员名单|会员列表/.test(title)
    ||cols.some(function(c){return /手机号|会员电话/.test(c)})
    ?'':'<button class="btn" data-act="rep-export" data-v="'+id+'">导出 Excel</button>')
  +'<button class="btn" data-act="rep-print" data-v="'+id+'">打印报表</button></div>';
 h+='<div class="rep-wrap"><table class="rep-table'+(cols.length>=10?' rep-many':cols.length>=8?' rep-mid':'')+'"'+(total===false?' data-no-total="1"':"")+'><colgroup><col style="width:54px">'+cols.map(function(){return '<col>'}).join("")+'</colgroup><tr><th>序号</th>'
  +cols.map(function(c,i){
   var _num=disp.some(function(r){return typeof r[i]==="number"})||repMoneyCol(c)||/%|率|占比|同比|环比/.test(c);
   var _ph=/电话|手机/.test(c);
   return '<th class="'+(_ph?'rep-phone':_num?'num':'')+'"><button class="rep-th" data-act="rep-sort" data-v="'+id
    +'" data-i="'+i+'" title="点列名排序">'+esc(c)
    +(sort&&sort.i===i?(sort.dir>0?" ↑":" ↓"):"")+"</button></th>"}).join("")
  +"</tr>";
 if(!disp.length)h+='<tr><td colspan="'+(cols.length+1)
  +'" class="muted" style="text-align:center;padding:18px">'
  +esc(repRangeLabel())+"暂无数据</td></tr>";
 function repTd(v,i){
  var ph=/电话|手机/.test(cols[i]);
  var num=!ph&&(typeof v==="number"||repMoneyCol(cols[i])||/%|率|占比|同比|环比/.test(cols[i]));
  return '<td'+(ph?' class="rep-phone"':num?' class="num"':"")+">"+repFmt(cols[i],v)+"</td>"}
 h+=disp.map(function(r,ri){
  return '<tr><td class="num">'+(ri+1)+"</td>"+r.map(repTd).join("")+"</tr>"}).join("");
 if(total===false||total===null)total=null;/* null=明确无累计，不自动求和 */
 else if(!total&&disp.length){
  total=cols.map(function(c,i){
   if(i===0)return "累计";
   var sum=0,has=false;
   disp.forEach(function(r){if(typeof r[i]==="number"&&!/%|率|占比|同比|环比|平均|客单|单价/.test(c)){
    sum+=r[i];has=true}});
   return has?Math.round(sum*100)/100:"—"})}
 if(total){window._repTables[id].total=total;
  h+='<tr class="rep-total"><td></td>'+total.map(repTd).join("")+"</tr>"}
 h+="</table></div>";
 if(note)h+='<p class="muted" style="margin-top:8px">'+esc(note)+"</p>";
 return h}
function repRangeTabsHtml(){
 return '<div class="row" style="margin-bottom:12px"><div class="tabs" style="margin:0">'
  +[["1","今日"],["week","本周"],["7","近7天"],["month","本月"],
    ["30","近30天"],["year","本年"],["all","全部"]].map(function(r){
    return '<button data-act="data-range" data-v="'+r[0]+'" class="'
     +(dataRangeMode===r[0]?"on":"")+'">'+r[1]+"</button>"}).join("")
  +'</div><span class="row" style="gap:6px">'
  +'<input type="date" id="data-from" value="'+esc(dataFrom)
  +'" aria-label="开始日期"><span class="muted">至</span>'
  +'<input type="date" id="data-to" value="'+esc(dataTo)
  +'" aria-label="结束日期">'
  +'<button class="btn" data-act="data-custom">查询</button></span></div>'}
var REP_GROUPS={
 member:[["入会",["会员概览","分门店对比","会员入会报表","新增会员","来源渠道","开卡排行"]],
  ["资产",["会员储值报表","储值积分流水","积分报表","优惠券报表","权益卡礼品卡","跨店券结算"]],
  ["活动",["会员活动效果","复购分析","RFM分群","标签人群"]],
  ["消费",["会员消费排行","会员画像","会员信息报表","会员交易报表"]],
  ["等级",["等级分布","升降级记录","生日会员"]],
  ["统计报表",["来源渠道吸粉表","会员卡年费记录表","会员日变动表","会员卡消费监控表","开卡充值业绩表","优惠券订单抵用表"]]],
 group:[["门店",["集团汇总","门店对比","门店排行","门店营业趋势","同比环比","区域业态汇总"]],
  ["经营",["渠道汇总","支付汇总","菜品销售汇总","分类毛利汇总","档口出品汇总"]],
  ["会员营销",["会员汇总","储值积分负债","优惠券汇总","营销活动汇总"]],
  ["供应人员",["库存汇总","采购供应链汇总","人员考勤汇总"]],
  ["其他",["预订等位汇总","外卖汇总","财务汇总","门店状态到期","统一设置覆盖","菜谱菜单覆盖","集团经营诊断"]],
  ["异常",["异常审计汇总"]]],
 staff:[["服务员",["服务员综合报表","服务员排行","服务员绩效"]],
  ["考勤交班",["考勤报表","收银绩效","交班记录"]],
  ["异常日志",["操作日志"]]],
 stock:[["库存",["库存总览","进销存汇总","低库存预警","临期批次"]],
  ["出入库",["入库明细","出库明细","领料明细","损耗报废","盘点盈亏"]],
  ["成本采购",["菜品成本毛利","原料消耗排行","供应商对账","采购汇总","月结报表"]]]};
function repGroupsFor(cat,title,subs){
 var def=REP_GROUPS[cat];
 if(!def)return [[title,subs.slice()]];
 var used={},out=def.map(function(g){
  var list=g[1].filter(function(x){return subs.indexOf(x)>=0});
  list.forEach(function(x){used[x]=1});return [g[0],list]})
  .filter(function(g){return g[1].length});
 var rest=subs.filter(function(x){return !used[x]});
 if(rest.length)out.push(["其他",rest]);
 return out.length?out:[[title,subs.slice()]]}
function repPickState(cat,title,subs,sub){
 if(!window._repPick)window._repPick={};
 if(!window._repPickData)window._repPickData={};
 window._repPickData[cat]={title:title,subs:subs.slice()};
 var groups=repGroupsFor(cat,title,subs);
 var st=window._repPick[cat];
 if(!st||!groups.some(function(g){return g[0]===st.group})){
  var cur=groups.filter(function(g){return g[1].indexOf(sub)>=0})[0]
   ||groups[0];
  st=window._repPick[cat]={group:cur[0],q:(st&&st.q)||""}}
 return {st:st,groups:groups}}
function repSubChipsHtml(cat){
 var data=window._repPickData[cat],subs=data.subs;
 var sub=repSubByCat[cat]||subs[0];
 var pk=repPickState(cat,data.title,subs,sub),st=pk.st;
 var q=(st.q||"").trim().toLowerCase();
 var favs=Array.isArray(S.repFavorites)?S.repFavorites:[];
 var groupOf=function(x){var g=pk.groups.filter(function(gr){
   return gr[1].indexOf(x)>=0})[0];return g?g[0]:""};
 var list=subs.filter(function(x){
  if(q)return x.toLowerCase().indexOf(q)>=0
   ||groupOf(x).toLowerCase().indexOf(q)>=0;
  return groupOf(x)===st.group});
 list=list.slice().sort(function(a,b){
  var fa=favs.indexOf(cat+":"+a)>=0?0:1,
      fb=favs.indexOf(cat+":"+b)>=0?0:1;
  return fa-fb||subs.indexOf(a)-subs.indexOf(b)});
 if(!list.length)return '<span class="muted">没有符合的报表</span>';
 return list.map(function(x){var on=sub===x;
   var fav=favs.indexOf(cat+":"+x)>=0;
   return '<span style="display:inline-flex;align-items:stretch">'
    +'<button data-act="rep-sub" data-cat="'+cat+'" data-v="'+esc(x)
    +'" style="padding:8px 6px 8px 14px;border-radius:999px 0 0 999px;cursor:pointer;font-size:16px;padding-top:10px;padding-bottom:10px;'
    +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")+';border-right:0;background:'+(on?"#d9b96f":"transparent")
    +';color:'+(on?"#1a1408":"inherit")+'">'+esc(x)
    +(q&&pk.groups.length>1?' <span style="opacity:.65">'+esc(groupOf(x))+"</span>":"")
    +"</button>"
    +'<button data-act="rep-fav" data-cat="'+cat+'" data-v="'+esc(x)
    +'" title="收藏到常用报表" style="padding:8px 10px 8px 2px;border-radius:0 999px 999px 0;cursor:pointer;font-size:16px;'
    +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")+';border-left:0;background:'+(on?"#d9b96f":"transparent")
    +';color:'+(fav?"#e8a13a":(on?"#1a1408":"inherit"))+'">'+(fav?"★":"☆")+"</button></span>"}).join("")}
function repPickToolsHtml(cat){
 var data=window._repPickData[cat];
 var sub=repSubByCat[cat]||data.subs[0];
 var pk=repPickState(cat,data.title,data.subs,sub),st=pk.st;
 return '<input type="search" placeholder="搜报表名" aria-label="搜报表名" value="'
  +esc(st.q||"")+'" oninput="repPickSearch(\''+escJs(cat)+'\',this.value)">'
  +(pk.groups.length>1?pk.groups.map(function(g){
    return '<button type="button" class="multi-cat'
     +(!st.q&&st.group===g[0]?" on":"")+'" data-g="'+esc(g[0])
     +'" onclick="repPickGroup(\''+escJs(cat)+'\',this.dataset.g)">'
     +esc(g[0])+"（"+g[1].length+"）</button>"}).join(""):"")}
function repPickRefresh(cat){
 var t=document.getElementById("repPickTools-"+cat);
 if(t){var q=t.querySelector("input[type=search]");
  var val=q?q.value:"",focus=document.activeElement===q;
  t.innerHTML=repPickToolsHtml(cat);
  var nq=t.querySelector("input[type=search]");
  if(nq){nq.value=val;if(focus){nq.focus();
   try{nq.setSelectionRange(val.length,val.length)}catch(e){}}}}
 var list=document.getElementById("repPickList-"+cat);
 if(list)list.innerHTML=repSubChipsHtml(cat)}
function repPickSearch(cat,v){var st=window._repPick[cat];
 if(st)st.q=v;
 var t=document.getElementById("repPickTools-"+cat);
 if(t)t.querySelectorAll(".multi-cat").forEach(function(b){
  b.classList.toggle("on",!v&&b.getAttribute("data-g")===st.group)});
 var list=document.getElementById("repPickList-"+cat);
 if(list)list.innerHTML=repSubChipsHtml(cat)}
function repPickGroup(cat,g){var st=window._repPick[cat];
 if(st){st.group=g;st.q=""}repPickRefresh(cat);toast("已切换到"+g+"分组")}
function repSectionHtml(cat,title,subs,extraTop){
 var sub=repSubByCat[cat]||subs[0];
 if(subs.indexOf(sub)<0){
  var _all=(cat==="biz"&&window._repCatsBiz)
   ?window._repCatsBiz.reduce(function(a,c){return a.concat(c[1])},[]):subs;
  if(_all.indexOf(sub)<0){console.warn("[rep] 无定义报表",cat,sub);sub=subs[0]}}
 if(!Array.isArray(S.repFavorites))S.repFavorites=[];
 var favs=S.repFavorites;
 var ordered=subs.slice().sort(function(a,b){
  var fa=favs.indexOf(cat+":"+a)>=0?0:1,fb=favs.indexOf(cat+":"+b)>=0?0:1;
  return fa-fb||subs.indexOf(a)-subs.indexOf(b)});
 var railCats=null;
 if(cat==="biz"&&window._repCatsBiz)
  railCats=window._repCatsBiz.map(function(c){
   return [c[0],c[1].map(function(x){return [x,x]})]});
 if(cat==="group"&&REP_GROUPS.group)
  railCats=REP_GROUPS.group.map(function(c){
   return [c[0],c[1].filter(function(x){
     return subs.indexOf(x)>=0}).map(function(x){return [x,x]})]})
   .filter(function(c){return c[1].length});
 var t=repBuildTable(cat,sub);
 var h=railCats?repRangeTabsHtml()
  :'<div class="card" id="repSec-'+cat+'">'
  +(cat==="stock"?"":'<h3>'+esc(title)+'</h3>')+repRangeTabsHtml();
 if(cat==="member"){
  h+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">'
   +["全部"].concat(memberLevelsSorted().map(function(l){return l.name}))
    .map(function(n){var on=(memRepLevel||"全部")===n;
     return '<button data-act="memrep-level-rep" data-id="'+esc(n)
      +'" style="padding:7px 14px;border-radius:999px;cursor:pointer;font-size:16px;'
      +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")
      +';background:'+(on?"#d9b96f":"transparent")
      +';color:'+(on?"#1a1408":"inherit")+'">'+esc(n)+"</button>"}).join("")
   +"</div>"
   +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">'
   +[["current","本店"],["all","全部门店"]]
     .concat((S.storeAccounts||[]).filter(function(x){
       return x.id!==S.currentStoreId}).map(function(x){
       return [x.id,x.storeName||x.name||x.id]}))
    .map(function(o){
     var on=((typeof memRepStore!=="undefined"&&memRepStore)||"current")===o[0];
     return '<button data-act="memrep-store-rep" data-id="'+esc(o[0])
      +'" style="padding:7px 14px;border-radius:999px;cursor:pointer;font-size:16px;'
      +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")
      +';background:'+(on?"#d9b96f":"transparent")
      +';color:'+(on?"#1a1408":"inherit")+'">'+esc(o[1])+"</button>"}).join("")
   +"</div>"}
 if(cat==="member")repPickState(cat,title,subs,sub);
 if(cat==="finance")repPickState(cat,title,subs,sub);
  if(cat!=="stock"&&cat!=="member"&&cat!=="finance"&&!railCats){repPickState(cat,title,subs,sub);
 h+='<div class="rep-pick-tools" id="repPickTools-'+cat+'">'
  +repPickToolsHtml(cat)+"</div>"
  +'<div id="repPickList-'+cat
  +'" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">'
  +repSubChipsHtml(cat)+"</div>"}
 h+=repFormal(cat+"-"+sub,sub,t.cols,t.rows,t.total,
  t.note||"");
 if(railCats)return '<div class="card" id="repSec-'+cat+'">'
  +'<div class="mod-layout">'
  +catRailHtml("rep:"+cat,railCats,sub,"rep-sub",cat==="biz"?window.__repCat:null)
  +'<div class="mod-main">'+(extraTop||"")+openTabsHtml("rep:"+cat,sub,"rep-sub")
  +h+"</div></div></div>";
 return h+"</div>"}
function repDishAgg(bills){
 var m={};
 bills.forEach(function(b){(b.items||[]).forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId)
   ||S.dishes.filter(function(x){return x.name===i.name})[0];
  var key=i.name;
  if(!m[key])m[key]={name:key,cat:d?d.cat:"其他",
   station:d?(d.station||"未分档口"):"未分档口",
   combo:!!(d&&d.combo),weighed:!!(d&&d.weighed)||!!i.weight,
   temp:!d||String(i.dishId||"").indexOf("tmp")===0,
   qty:0,rev:0,cost:0,weight:0};
  var x=m[key];x.qty+=i.qty;x.rev+=i.price*i.qty;
  x.weight+=(i.weight||0)*i.qty;
  x.cost+=((d&&d.cost!=null)?d.cost:i.price*0.35)
   *(i.weight?i.weight*i.qty:i.qty)})});
 return Object.keys(m).map(function(k){return m[k]})}
function memRepExtra(sub,ms,mbills,led,cur){
 function sum(rows,i){return rows.reduce(function(a,r){return a+(+r[i]||0)},0)}
 if(sub==="来源渠道吸粉表"){
  function srcKey(x){var k=String((x&&(x.source||x.channel))||"").trim();
   return k||"未填来源"}
  function isFan(k){return k!=="未填来源"&&!/手动添加|手动新增|手工/.test(k)}
  var m={};ms.forEach(function(x){
   var k=srcKey(x);
   if(!m[k])m[k]={n:0,fan:0,amt:0};
   m[k].n++;if(isFan(k))m[k].fan++});
  mbills.forEach(function(b){
   var mem=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
   var k=srcKey(mem);
   if(!m[k])m[k]={n:0,fan:0,amt:0};
   m[k].amt+=b.paid||0});
  var rows=Object.keys(m).map(function(k){
   return [k,m[k].n,m[k].fan,m[k].amt,m[k].n?m[k].amt/m[k].n:0]});
  return {cols:["来源渠道","会员数","吸粉会员数","会员消费金额","人均消费"],
   rows:rows,total:["累计",sum(rows,1),sum(rows,2),sum(rows,3),0],
   note:"按会员来源字段统计；没填来源标未填来源，手动添加不算吸粉。"}}
 if(sub==="会员卡年费记录表"){
  var rows=led.filter(function(x){return /年费|年卡|续卡/.test(x.type||"")})
   .map(function(x){
    var mem=S.members.filter(function(m){return m.id===x.memberId})[0];
    var _fee=Math.abs(x.amount||0);
    if(!_fee){var _fm=String(x.note||"").match(/续卡价\s*([0-9]+(?:\.[0-9]+)?)/);
     if(_fm)_fee=parseFloat(_fm[1])||0}
    return [x.time||"",mem?mem.name:(x.name||""),mem?mem.phone:(x.phone||""),x.type,
     _fee,x.note||""]});
  return {cols:["时间","会员","手机号","类型","年费金额","备注"],
   rows:rows,total:["累计","","","",sum(rows,4),""]}}
 if(sub==="会员日变动表"){
  var byDay={};
  function dayOf(d){byDay[d]=byDay[d]||{newN:0,paid:0,orders:0,bal:0,pts:0};
   return byDay[d]}
  ms.forEach(function(m){var d=String(m.joinedAt||"").slice(0,10);
   if(d&&repInRange(d))dayOf(d).newN++});
  mbills.forEach(function(b){var d=String(billBizDate(b)||b.date||"").slice(0,10);
   if(d&&repInRange(d)){var y=dayOf(d);y.paid+=b.paid||0;y.orders++}});
  led.forEach(function(x){var d=String(x.time||"").slice(0,10);
   if(d&&repInRange(d)){var y=dayOf(d);
    y.bal+=x.amount||0;y.pts+=x.points||0}});
  var rows=Object.keys(byDay).sort().map(function(d){
   var y=byDay[d];return [d,y.newN,y.orders,y.paid,y.bal,y.pts]});
  return {cols:["日期","新增会员","会员订单","会员实收金额","储值余额变动","积分变动"],
   rows:rows,total:["累计",sum(rows,1),sum(rows,2),sum(rows,3),sum(rows,4),sum(rows,5)],
   note:"会员实收按账单，储值/积分变动按会员流水，分开列不相加，避免同一笔重复计。"}}
 if(sub==="会员卡消费监控表"){
  var rows=mbills.slice().sort(function(a,b){
   return (b.paid||0)-(a.paid||0)}).map(function(b){
   var mem=S.members.filter(function(m){return m.phone===b.memberPhone})[0];
   return [b.date||"",b.id||"",mem?mem.name:"",b.memberPhone||"",
    b.method||"",b.paid||0,(b.paid||0)>=500?"大额消费":"正常"]});
  return {cols:["日期","单号","会员","手机号","支付方式","消费金额","监控"],
   rows:rows,total:["累计","","","","",sum(rows,5),
    rows.filter(function(r){return r[6]==="大额消费"}).length+" 笔大额"]}}
 if(sub==="开卡充值业绩表"){
  var m2={};
  led.filter(function(x){return /充值|开卡/.test(x.type||"")
    ||(/储值/.test(x.type||"")&&!/消费|抵扣|退款|调整/.test(x.type||"")&&(x.amount||0)>0)})
   .forEach(function(x){
    var k=x.by||x.operator||"门店";
    if(!m2[k])m2[k]={n:0,amt:0};
    m2[k].n++;m2[k].amt+=Math.abs(x.amount||0)});
  var rows=Object.keys(m2).map(function(k){
   return [k,m2[k].n,m2[k].amt]});
  return {cols:["经办人/门店","开卡充值笔数","充值业绩金额"],rows:rows,
   total:["累计",sum(rows,1),sum(rows,2)]}}
 if(sub==="优惠券订单抵用表"){
  var rows=cur.filter(function(b){
   return (+b.coupon||0)>0}).map(function(b){
   var mem=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
   return [billBizDate(b)||b.date||"",b.id||"",
    mem?mem.name:(b.memberPhone||""),
    b.couponName||"优惠券",
    +b.coupon||0,b.paid||0]});
  return {cols:["日期","单号","会员","优惠券","抵用金额","实收金额"],
   rows:rows,total:["累计","","","",sum(rows,4),sum(rows,5)]}}
 return null}
