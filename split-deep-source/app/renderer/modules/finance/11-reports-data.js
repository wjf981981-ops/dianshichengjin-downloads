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
function bizRepExtra(sub,cur,voided,rev){
 function sum(rows,i){return rows.reduce(function(a,r){return a+(+r[i]||0)},0)}
 function itemsOf(list,st){var out=[];
  list.forEach(function(b){(b.items||[]).forEach(function(i){
   if(!st||i.status===st)out.push({b:b,i:i})})});return out}
 function agg(pairs,keyFn,cols){
  var m={};pairs.forEach(function(p){var k=keyFn(p)||"其他";
   if(!m[k])m[k]={n:0,q:0,amt:0};m[k].n++;m[k].q+=p.i.qty||0;
   m[k].amt+=(p.i.price||0)*(p.i.qty||0)});
  var rows=Object.keys(m).map(function(k){
   return [k,m[k].n,m[k].q,m[k].amt]})
   .sort(function(a,b){return b[3]-a[3]});
  return {cols:cols,rows:rows,
   total:["累计",sum(rows,1),sum(rows,2),sum(rows,3)]}}
 function billRows(list,extra){return list.map(function(b){
  return [b.date||"",b.id||"",b.label||b.table||b.tableName||"",
   b.method||"",b.paid||0,(b.discAmt||0)+(b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.memberSave||0)+(b.pointsAmt||0)+(b.roundOff||0),
   b.voided?"已反结算":"正常"].concat(extra?extra(b):[])})}
 var billCols=["日期","单号","桌台","支付方式","实收金额","优惠金额","状态"];
 function billTable(list){var rows=billRows(list);
  return {cols:billCols,rows:rows,
   total:["累计","","","",sum(rows,4),sum(rows,5),rows.length+" 单"]}}
 if(sub==="营业审计表")return billTable(cur.concat(voided));
 if(sub==="营业明细查询"||sub==="支付明细表")return billTable(cur);
 if(sub==="反结算明细表")return billTable(voided);
 if(sub==="班次审计表"){
  var m={};cur.forEach(function(b){
   var k=marketNameForBill(b)||"其他班次";
   if(!m[k])m[k]={n:0,amt:0,disc:0};
   m[k].n++;m[k].amt+=b.paid||0;
   m[k].disc+=(b.discAmt||0)+(b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.memberSave||0)+(b.pointsAmt||0)+(b.roundOff||0)});
  var rows=Object.keys(m).map(function(k){
   return [k,m[k].n,m[k].amt,m[k].disc]});
  return {cols:["班次/市别","订单数","实收金额","优惠金额"],rows:rows,
   total:["累计",sum(rows,1),sum(rows,2),sum(rows,3)]}}
 if(sub==="反结算表"){
  var m2={};voided.forEach(function(b){var k=b.date||"";
   if(!m2[k])m2[k]={n:0,amt:0};m2[k].n++;m2[k].amt+=(b.voidedAmt!=null?b.voidedAmt:(b.refundAmt||b.paid||0))});
  var rows2=Object.keys(m2).sort().map(function(k){
   return [k,m2[k].n,m2[k].amt]});
  return {cols:["日期","反结算单数","反结算金额"],rows:rows2,
   total:["累计",sum(rows2,1),sum(rows2,2)]}}
 if(sub==="退菜分析表")
  return agg(itemsOf(cur,"returned"),function(p){return p.i.name},
   ["退菜品项","退菜次数","退菜数量","退菜金额"]);
 if(sub==="退菜明细表"||sub==="赠送明细表"){
  var st=sub==="退菜明细表"?"returned":"gift";
  var rows3=itemsOf(cur,st).map(function(p){
   return [p.b.date||"",p.b.id||"",p.b.label||p.b.table||"",p.i.name,
    p.i.qty||0,p.i.price||0,(p.i.price||0)*(p.i.qty||0)]});
  return {cols:["日期","单号","桌台","品项","数量","单价","金额"],
   rows:rows3,total:["累计","","","",sum(rows3,4),"",sum(rows3,6)]}}
 if(sub==="日营业分析表"||sub==="门店月度分析表"
  ||sub==="菜品销售趋势"){
  var m3={};cur.forEach(function(b){
   var k=sub==="门店月度分析表"?String(b.date||"").slice(0,7)
    :(b.date||"");
   if(!m3[k])m3[k]={n:0,amt:0,ppl:0,q:0};
   m3[k].n++;m3[k].amt+=b.paid||0;m3[k].ppl+=b.people||0;
   (b.items||[]).forEach(function(i){
    if(i.status!=="returned")m3[k].q+=i.qty||0})});
  var rows4=Object.keys(m3).sort().map(function(k){
   return [k,m3[k].n,m3[k].q,m3[k].amt,
    m3[k].n?m3[k].amt/m3[k].n:0,m3[k].ppl]});
  return {cols:[sub==="门店月度分析表"?"月份":"日期","订单数",
    "品项数量","营业额","客单价","就餐人数"],rows:rows4,
   total:["累计",sum(rows4,1),sum(rows4,2),sum(rows4,3),0,
    sum(rows4,5)]}}
 if(sub==="桌台消费毛利分析表"||sub==="厅面销售汇总表"
  ||sub==="桌标日营业汇总"){
  var m4={};cur.forEach(function(b){
   var k=sub==="厅面销售汇总表"?(b.tableArea||b.area||"厅面")
    :sub==="桌标日营业汇总"?((b.date||"")+" "+(b.label||b.table||""))
    :(b.label||b.table||"散客");
   if(!m4[k])m4[k]={n:0,amt:0,cost:0};
   m4[k].n++;m4[k].amt+=b.paid||0;
   (b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    var d=dishById(i.dishId)
     ||S.dishes.filter(function(x){return x.name===i.name})[0];
    m4[k].cost+=((d&&d.cost!=null)?d.cost:(i.price||0)*0.35)
     *(i.qty||0)})});
  var rows5=Object.keys(m4).map(function(k){
   return [k,m4[k].n,m4[k].amt,m4[k].cost,
    m4[k].amt-m4[k].cost,
    m4[k].amt?(m4[k].amt-m4[k].cost)/m4[k].amt*100:0]})
   .sort(function(a,b){return b[2]-a[2]});
  return {cols:[sub==="厅面销售汇总表"?"厅面/区域"
     :sub==="桌标日营业汇总"?"日期 桌标":"桌台",
    "订单数","消费金额","成本","毛利","毛利率%"],rows:rows5,
   total:["累计",sum(rows5,1),sum(rows5,2),sum(rows5,3),
    sum(rows5,4),0]}}
 if(sub==="优惠情况汇总表"||sub==="验券汇总表"){
  var m5={};cur.forEach(function(b){
   var parts=[["优惠减免",(b.discAmt||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.memberSave||0)+(b.pointsAmt||0)],
    ["优惠券抵用",b.coupon||0],
    ["会员券抵用",b.memberCouponAmt||0],
    ["抹零",b.roundOff||0]];
   parts.forEach(function(p){if(p[1]){
    if(!m5[p[0]])m5[p[0]]={n:0,amt:0};
    m5[p[0]].n++;m5[p[0]].amt+=p[1]}})});
  var rows6=Object.keys(m5).map(function(k){
   return [k,m5[k].n,m5[k].amt]});
  return {cols:["优惠/验券类型","单数","金额"],rows:rows6,
   total:["累计",sum(rows6,1),sum(rows6,2)]}}
 if(sub==="沽清汇总表"){
  var rows7=S.dishes.filter(function(d){return d.soldout})
   .map(function(d){return [d.name,d.cat||"",d.price||0,"已沽清"]});
  return {cols:["品项","分类","售价","状态"],rows:rows7,
   total:["累计","","",rows7.length+" 道已沽清"]}}
 if(sub==="第三方配送单表"||sub==="外卖明细表"){
  var dl=cur.filter(function(b){
   return /外卖|配送|美团|饿了么/.test(
    (b.channel||"")+(b.source||"")+(b.method||"")
    +(b.label||b.table||""))});
  return billTable(dl)}
 if(sub==="外卖品项销售表"){
  var dl2=cur.filter(function(b){
   return /外卖|配送|美团|饿了么/.test(
    (b.channel||"")+(b.source||"")+(b.method||"")
    +(b.label||b.table||""))});
  return agg(itemsOf(dl2).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return p.i.name},
   ["外卖品项","出现单数","销售数量","销售金额"])}
 if(sub==="单品折扣表"){
  var rows8=itemsOf(cur).filter(function(p){
   return p.i.discount||p.i.discountAmt
    ||(p.i.origPrice&&p.i.origPrice>p.i.price)}).map(function(p){
   var orig=p.i.origPrice||p.i.price;
   return [p.b.date||"",p.b.id||"",p.i.name,p.i.qty||0,orig,
    p.i.price||0,(orig-(p.i.price||0))*(p.i.qty||0)]});
  return {cols:["日期","单号","品项","数量","原价","折后价",
    "折扣金额"],rows:rows8,
   total:["累计","","",sum(rows8,3),"","",sum(rows8,6)]}}
 if(sub==="品项类型销售排行"||sub==="统计类型销售排行")
  return agg(itemsOf(cur).filter(function(p){
    return p.i.status!=="returned"&&!isGiftItem(p.i)}),
   function(p){var d=dishById(p.i.dishId)
     ||S.dishes.filter(function(x){return x.name===p.i.name})[0];
    return d?d.cat:"其他"},
   ["品项类型","出现单数","销售数量","销售金额"]);
 if(sub==="品项销售排行")
  return agg(itemsOf(cur).filter(function(p){
    return p.i.status!=="returned"&&!isGiftItem(p.i)}),
   function(p){return p.i.name},
   ["品项","出现单数","销售数量","销售金额"]);
 if(sub==="套餐销售排行")
  return agg(itemsOf(cur).filter(function(p){
    if(p.i.status==="returned")return false;
    var d=dishById(p.i.dishId)
     ||S.dishes.filter(function(x){return x.name===p.i.name})[0];
    return d&&d.combo}),
   function(p){return p.i.name},
   ["套餐","出现单数","销售数量","销售金额"]);
 if(sub==="品项做法表"||sub==="做法销售表")
  return agg(itemsOf(cur).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return (p.i.method||p.i.taste||p.i.note||"标准做法")
     +" · "+p.i.name},
   ["做法 · 品项","出现单数","销售数量","销售金额"]);
 if(sub==="品项规格排行")
  return agg(itemsOf(cur).filter(function(p){
    return p.i.status!=="returned"}),
   function(p){return p.i.name+" · "
     +(p.i.spec||p.i.size||"标准规格")},
   ["品项 · 规格","出现单数","销售数量","销售金额"]);
 if(/订金|预订|客户经理|客户统计|预点菜/.test(sub)){
  var res=resScope(S.reservations||[],"sales").slice();
  if(sub==="订金管理"){
   var rows9=res.map(function(r){
    return [r.date||"",r.name||"",r.phone||"",r.table||"",
     r.people||0,r.deposit||r.depositAmt||0,
     (r.depositStatus||"未收")+" · "+(r.status||"")]});
   var _held=res.filter(function(r){return r.depositStatus==="已收"})
    .reduce(function(a,r){return a+(r.deposit||r.depositAmt||0)},0);
   return {cols:["预订日期","客户","电话","桌台","人数",
     "订金金额","订金状态 · 预订状态"],rows:rows9,
    total:["已收未抵扣订金（负债）","","","",sum(rows9,4),_held,
     rows9.length+" 单"],
    note:"订金是负债不计营业额/实收；到店抵扣结账时才计入当日实收（订金抵扣单列），退订金冲负债。"}}
  if(sub==="预点菜配菜表"){
   var rows10=[];
   res.forEach(function(r){(r.preItems||[]).forEach(function(i){
    rows10.push([r.date||"",r.table||"",r.name||"",i.name,
     i.qty||0,(i.price||0)*(i.qty||0)])})});
   return {cols:["预订日期","桌台","客户","预点菜品","数量",
     "金额"],rows:rows10,
    total:["累计","","","",sum(rows10,4),sum(rows10,5)]}}
  var keyFn=sub==="客户经理统计"
    ?function(r){return r.sales||"未分客户经理"}
    :sub==="客户统计类型"
    ?function(r){return r.custType||r.type||"普通客户"}
    :/预订类型/.test(sub)
    ?function(r){return r.resType||r.type||"电话预订"}
    :function(r){return r.status||"待到店"};
  var m6={};res.forEach(function(r){var k=keyFn(r);
   if(!m6[k])m6[k]={n:0,ppl:0,dep:0};
   m6[k].n++;m6[k].ppl+=r.people||0;
   m6[k].dep+=r.deposit||r.depositAmt||0});
  var rows11=Object.keys(m6).map(function(k){
   return [k,m6[k].n,m6[k].ppl,m6[k].dep]});
  return {cols:[sub==="客户经理统计"?"客户经理"
     :sub==="客户统计类型"?"客户类型"
     :/预订类型/.test(sub)?"预订类型":"预订状态",
    "预订单数","人数","订金金额"],rows:rows11,
   total:["累计",sum(rows11,1),sum(rows11,2),sum(rows11,3)]}}
 if(sub==="运营基础数据"||sub==="营业基础数据"){
  var mini=cur.filter(function(b){
   return /小程序|扫码|微信/.test(
    (b.channel||"")+(b.source||"")+(b.method||""))});
  var rows12=[["小程序/扫码订单",mini.length,
    mini.reduce(function(a,b){return a+(b.paid||0)},0)],
   ["全部订单",cur.length,rev],
   ["会员订单",cur.filter(function(b){return b.memberPhone}).length,
    cur.filter(function(b){return b.memberPhone})
     .reduce(function(a,b){return a+(b.paid||0)},0)]];
  return {cols:["指标","单数","金额"],rows:rows12,
   total:["累计",sum(rows12,1),sum(rows12,2)]}}
 if(sub==="经营诊断表"){
  var rows13=[["营业额",cur.length,rev],
   ["客单价",cur.length,cur.length?rev/cur.length:0],
   ["优惠金额",cur.filter(function(b){
     return b.discountAmt||b.couponAmt}).length,
    cur.reduce(function(a,b){
     return a+(b.discountAmt||0)+(b.couponAmt||0)},0)],
   ["反结算",voided.length,
    voided.reduce(function(a,b){return a+(b.voidedAmt!=null?b.voidedAmt:(b.paid||0))},0)]];
  return {cols:["诊断指标","单数","金额"],rows:rows13,
   total:["累计",sum(rows13,1),sum(rows13,2)]}}
 return null}
/* repBuildTable 拆分（2026-12-21）：九个分类子函数，块体原样搬移，R 为上下文 {cur,voided,prev,yoy,rev,tag,aggTable} */
function repBizTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var _bx=bizRepExtra(sub,cur,voided,rev);if(_bx)return _bx;


  if(sub==="营业时段汇总"){
   var shifts=marketList().filter(function(m){return m.on})
    .map(function(m){return m.name}).concat(["其他时段"]);
   function shiftOf(b){return marketNameForBill(b)}
   var rows=shifts.map(function(sn){
    var list=cur.filter(function(b){return shiftOf(b)===sn});
    var amt=list.reduce(function(a,b){return a+(b.paid||0)},0);
    var ppl=list.reduce(function(a,b){return a+(b.people||0)},0);
    return [sn,list.length,amt,rev?amt/rev*100:0,
     list.length?amt/list.length:0,ppl,ppl?amt/ppl:0]});
   return {cols:["市别","订单数","营业额","占比","客单价","就餐人数","人均"],
    rows:rows,total:["合计",cur.length,rev,rev?100:0,
     cur.length?rev/cur.length:0,rows.reduce(function(a,r){
      return a+r[5]},0),(function(){var pp=rows.reduce(function(a,r){return a+r[5]},0);return pp?rev/pp:0})()]}}
  if(sub==="单品时段"||sub==="桌台时段"){
   var shifts2=marketList().filter(function(m){return m.on})
    .map(function(m){return m.name}).concat(["其他时段"]);
   function shiftOf2(b){return marketNameForBill(b)}
   var m={};
   cur.forEach(function(b){
    var sn=shiftOf2(b);
    if(sub==="桌台时段"){
     var k=b.label;
     if(!m[k])m[k]={};if(!m[k][sn])m[k][sn]={n:0,amt:0};
     m[k][sn].n++;m[k][sn].amt+=b.paid||0}
    else (b.items||[]).forEach(function(i){
     if(i.status==="returned"||isGiftItem(i))return;
     if(!m[i.name])m[i.name]={};
     if(!m[i.name][sn])m[i.name][sn]={n:0,amt:0};
     m[i.name][sn].n+=i.qty;m[i.name][sn].amt+=i.price*i.qty})});
   var rows=Object.keys(m).map(function(k){
    var cells=shifts2.map(function(sn){
     var x=m[k][sn];return x?x.n+" / "+money(x.amt):"—"});
    var tn=shifts2.reduce(function(a,sn){
     return a+(m[k][sn]?m[k][sn].n:0)},0);
    var ta=shifts2.reduce(function(a,sn){
     return a+(m[k][sn]?m[k][sn].amt:0)},0);
    return [k].concat(cells).concat([tn,ta])})
    .sort(function(a,b){return b[b.length-1]-a[a.length-1]});
   return {cols:[sub==="桌台时段"?"桌台":"单品"].concat(shifts2)
     .concat([sub==="桌台时段"?"总单数":"总销量","总金额"]),
    rows:rows,total:["合计"].concat(shifts2.map(function(){return ""}))
     .concat([rows.reduce(function(a,r){return a+r[r.length-2]},0),
      rows.reduce(function(a,r){return a+r[r.length-1]},0)]),
    note:"每格为数量 / 金额。"}}
  if(sub==="支付渠道手续费"){
   var rate=(S.payCfg&&S.payCfg.rate)||0;
   var t=aggTable(function(b){return b.method},"支付渠道");
   t.cols=["支付渠道","笔数","金额","占比","客单价","费率","手续费金额"];
   t.rows=t.rows.map(function(r){
    var isOnline=/微信|支付宝|云闪付|刷卡|组合/.test(r[0]);
    var rr=isOnline?rate:0;
    return [r[0],r[1],r[2],r[3],r[4],rr?rr+"‰":"0",
     r[2]*(rr/1000)]});
   t.total=["合计",cur.length,rev,100,cur.length?rev/cur.length:0,"",
    t.rows.reduce(function(a,r){return a+r[6]},0)];
   t.note="费率取支付设置当前费率（千分之"+rate+"），现金等线下方式不计手续费。";
   return t}
  if(sub==="储值券积分核销明细"){
   var led=allMemberLedger().filter(function(x){
     return repInRange(String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.name||"",x.phone||"",
     x.type,x.amount||0,x.points||0,x.note||""]});
   var cb=cur.filter(function(b){
     return (b.coupon||0)>0||(b.balUsed||0)>0||(b.pointsAmt||0)>0})
    .map(function(b){return [b.date+" "+b.time,b.memberName||"散客",
     b.memberPhone||"","账单核销 "+b.id,
     (b.coupon||0)+(b.balUsed||0)+(b.pointsAmt||0),
     b.pointsUsed||0,"券"+money(b.coupon||0)+" 余额"
      +money(b.balUsed||0)+" 积分"+money(b.pointsAmt||0)]});
   var rows=led.concat(cb).sort(function(a,b){
     return String(b[0])<String(a[0])?-1:1}).slice(0,200);
   return {cols:["时间","会员","手机号","类型","金额","积分","备注"],
    rows:rows,total:["合计","","","",rows.reduce(function(a,r){
      return a+(r[4]||0)},0),rows.reduce(function(a,r){
      return a+(r[5]||0)},0),""],
    note:"含会员储值积分流水与账单券/余额/积分核销，最多200条。"}}
  if(sub==="预付押金流水"){
   var _depRows=(S.depositLedger||[]).filter(function(x){
     return repInRange(x.bizDate||String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.kind,x.table||x.name||"",x.amount||0,
     x.method||"",x.status||"",x.note||""]});
   var _ppRows=(S.prepaidLedger||[]).filter(function(x){
     return repInRange(x.bizDate||String(x.time||"").slice(0,10))})
    .map(function(x){return [x.time,x.kind,x.name||"",x.amount||0,
     x.method||"",x.status||"",x.note||""]});
   var rows=_depRows.concat(_ppRows).sort(function(a,b){
     return String(b[0])<String(a[0])?-1:1});
   var busyRows=S.tables.filter(function(t){return (t.deposit||0)>0&&t.status==="busy"})
    .map(function(t){return ["","押金在桌",t.name,t.deposit,
     t.depositMethod||"现金","待抵扣","未结账"]});
   var _net=rows.reduce(function(a,r){
     return a+((r[1]==="收押金"||r[1]==="收预付")?r[3]
      :(r[1]==="退押金"||r[1]==="退预付")?-r[3]:0)},0);
   rows=rows.concat(busyRows);
   return {cols:["时间","类型","桌台/客人","押金/预付金额","方式","状态","备注"],
    rows:rows,total:["收退净额","","",Math.round(_net*100)/100,"","",""],
    note:"押金/预付真实流水(收/退/抵扣/转桌); 合计为收减退净额, 抵扣转桌不流动现金; 末尾押金在桌为未结桌台押金。"}}
  if(sub==="开票税额"){
   var inv=invoiceReportRecords();
   var rows=inv.map(function(r){return [r.billId,r.date,r.type,r.amount||0,
     r.taxAmt||0,r.taxRate||0,r.title||"",r.taxNo||"",r.status||""]});
   return {cols:["单号","日期","类型","开票金额","税额","税率%","发票抬头","税号","状态"],
    rows:rows,total:["合计（净额）","","",rows.reduce(function(a,r){
      return a+r[3]},0),rows.reduce(function(a,r){return a+r[4]},0),
     0,"","",""],
    note:"按发票记录含税金额和设置税率倒算，红冲为负数；实际以税务申报为准。"}}
  if(sub==="异常账单"){
   var rows=[];
   voided.forEach(function(b){rows.push([b.id,b.date,b.label,
     "退单",b.paid||0,b.method,b.cashier||""])});
   cur.forEach(function(b){
    if(b.refunded)rows.push([b.id,b.date,b.label,"已退款",
     b.paid||0,b.method,b.cashier||""]);
    if(!(b.paid>0))rows.push([b.id,b.date,b.label,"免单/零元单",
     b.paid||0,b.method,b.cashier||""]);
    if(b.discount!=null&&b.discount<70)rows.push([b.id,b.date,
     b.label,"低折扣 "+b.discount+"%",b.paid||0,b.method,
     b.cashier||""]);
    if(Math.abs(b.roundOff||0)>=5)rows.push([b.id,b.date,b.label,
     "抹零较大 "+money(b.roundOff),b.paid||0,b.method,
     b.cashier||""]);
    if((b.items||[]).some(function(i){
      return i.status==="returned"}))
     rows.push([b.id,b.date,b.label,"含退菜",b.paid||0,b.method,
      b.cashier||""])});
   rows.sort(function(a,b){return String(b[1])<String(a[1])?-1:1});
   return {cols:["单号","日期","桌台","异常类型","金额","支付方式","收银员"],
    rows:rows,total:["合计","","",rows.length+" 条",
     rows.reduce(function(a,r){return a+(r[4]||0)},0),"",""],
    note:"退单、退款、免单、低折扣、大额抹零、含退菜账单。"}}
  if(sub==="营业综合指标"){
   var busy=S.tables.filter(function(t){return t.status==="busy"});
   var span=dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :Math.min(dataRange,3650);
   var people=cur.reduce(function(a,b){return a+(b.people||0)},0);
   var seats=S.tables.reduce(function(a,t){return a+(t.seats||0)},0);
   var durations=cur.filter(function(b){return b.openedAt&&b.time})
    .map(function(b){
     var o=b.openedAt.split(":"),c=b.time.split(":");
     var d=(+c[0]*60+ +c[1])-(+o[0]*60+ +o[1]);
     return d>0&&d<720?d:0}).filter(Boolean);
   var avgDur=durations.length
    ?durations.reduce(function(a,x){return a+x},0)/durations.length:0;
   var waitAll=(S.waitCall||[]);
   var waitLost=waitAll.filter(function(q){
     return q.status==="cancelled"}).length;
   var logs=logsAll();
   function logN(re){return logs.filter(function(l){
     return re.test(l.act+" "+l.detail)}).length}
   var itemsQty=0,dishQty=0;
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    itemsQty+=i.qty;
    if(i.name!=="餐具"&&!/米饭|饮品|可乐|茶/.test(i.name))dishQty+=i.qty})});
   var memberBills=cur.filter(function(b){return b.memberPhone});
   var newCust=memberBills.filter(function(b){
    var m=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
    return m&&m.joinedAt&&repInRange(m.joinedAt)}).length;
   var cashBills=cur.filter(function(b){return b.method==="现金"});
   var hov=handoversAll().filter(function(x){
    return repInRange(x.date)&&isFormalHandover(x)});
   var roomBills=cur.filter(function(b){
    var t=S.tables.filter(function(x){return x.name===b.label})[0];
    return t&&(t.min>0||/包间/.test(t.type||""))});
   var roomLow=roomBills.filter(function(b){
    var t=S.tables.filter(function(x){return x.name===b.label})[0];
    return t&&t.min>0&&(b.paid||0)<t.min}).length;
   var weighed=repDishAgg(cur).filter(function(d){return d.weighed});
   var rows=[
    ["开台率",S.tables.length?(busy.length/S.tables.length*100).toFixed(1)+"%":"—","营业中 "+busy.length+" / "+S.tables.length+" 桌"],
    ["翻台率",S.tables.length&&span?(cur.filter(function(b){return (b.ctx||"table")==="table"}).length/(S.tables.length*span)).toFixed(2)+" 次/桌/天":"—","堂食单数÷桌数÷天数"],
    ["平均用餐时长",durations.length?Math.round(avgDur)+" 分钟":"暂无记录","按开台到结账时间，"+durations.length+" 单有记录"],
    ["等位流失",waitLost+" 组","等位取消数；等待中 "+waitAll.filter(function(q){return q.status==="waiting"}).length+" 组"],
    ["催菜次数",logN(/催菜/)+" 次","操作日志记录"],
    ["加菜记录",logN(/加菜/)+" 次","操作日志记录"],
    ["并台/联台/转台",logN(/并台|联台|转台/)+" 次","操作日志记录"],
    ["预结单",logN(/预结/)+" 次","操作日志记录"],
    ["未结账单",busy.filter(function(t){return !t.link}).length+" 桌 · "+money(busy.reduce(function(a,t){return a+(t.link?0:orderTotal(t.order))},0)),"含挂单 "+S.holds.length+" 单"],
    ["找零合计",money(cashBills.reduce(function(a,b){return a+(b.change||0)},0)),"现金单 "+cashBills.length+" 单"],
    ["长短款（交班差额）",money(hov.reduce(function(a,x){return a+(x.diff||0)},0)),"交班 "+hov.length+" 次"],
    ["现金盘点",money(cashBills.reduce(function(a,b){return a+(b.paid||0)},0)),"期内现金实收，交班现金 "+money(hov.reduce(function(a,x){return a+(x.cashAmt||0)},0))],
    ["渠道来源","堂食 "+cur.filter(function(b){return (b.ctx||"table")==="table"}).length+" 单 · 快餐/自提 "+cur.filter(function(b){return b.ctx==="fast"}).length+" 单 · 挂单 "+cur.filter(function(b){return b.ctx==="hold"}).length+" 单","外卖见外卖模块报表"],
    ["新老客","会员单 "+memberBills.length+" 单 · 新会员消费 "+newCust+" 单 · 散客 "+(cur.length-memberBills.length)+" 单","按会员开卡日期在期内判断新客"],
    ["评价/投诉/异常","投诉记录 "+logN(/投诉/)+" 次 · 异常拦截 "+((S.sec&&S.sec.events)||[]).length+" 次","评价见各平台商家后台"],
    ["就餐人数",people+" 人","记录了人数的账单合计"],
    ["开台桌数",cur.filter(function(b){return (b.ctx||"table")==="table"}).length+" 桌次","堂食结账单数"],
    ["连带率",cur.length?(itemsQty/cur.length).toFixed(2)+" 份/单":"—","菜品份数÷订单数"],
    ["坪效",S.store.area?money(rev/span/S.store.area)+"/㎡/天":"未填门店面积","店面设置填面积后自动算"],
    ["座位利用率",people&&seats?(people/(seats*span)*100).toFixed(1)+"%":"—","就餐人数÷座位数÷天数（粗算）"],
    ["出餐时长","暂无记录","后厨出品打点后统计"],
    ["退单原因",voided.length+" 单 · "+money(voided.reduce(function(a,b){return a+(b.voidedAmt!=null?b.voidedAmt:(b.paid||0))},0)),"退单合计，原因见账单明细"],
    ["券核销",money(cur.reduce(function(a,b){return a+(b.coupon||0)},0)),"优惠券抵扣合计"],
    ["储值/积分","余额抵扣 "+money(cur.reduce(function(a,b){return a+(b.balUsed||0)},0))+" · 积分抵扣 "+money(cur.reduce(function(a,b){return a+(b.pointsAmt||0)},0)),"会员流水见会员模块"],
    ["税费",money(cur.reduce(function(a,b){return a+(b.taxFee||0)},0)),"账单税费合计"],
    ["包间低消","包间单 "+roomBills.length+" 单 · 未达低消 "+roomLow+" 单","按桌台低消设置判断"],
    ["酒水寄存",logN(/寄存/)+" 次记录","操作日志记录"],
    ["称重损耗","称重菜 "+weighed.length+" 种 · 重量 "+weighed.reduce(function(a,d){return a+d.weight},0).toFixed(1)+" 斤","库存损耗见库存模块"],
    ["节假日/天气","—","按日期范围对照节假日与天气工具查看"]];
   return {cols:["指标","数值","说明"],rows:rows,total:null,
    note:""}}
  if(sub==="当前营业数据"){
   var busy=S.tables.filter(function(t){return t.status==="busy"});
   var rows=[["今日营业额",S.bills.filter(function(b){
      return !b.voided&&billBizDate(b)===today()})
     .reduce(function(a,b){return a+billGross(b)},0)],
    ["今日订单",S.bills.filter(function(b){
      return !b.voided&&billBizDate(b)===today()}).length],
    ["营业中桌台",busy.length],["空闲桌台",
     S.tables.filter(function(t){return t.status==="free"}).length],
    ["已预订桌台",S.tables.filter(function(t){
      return t.status==="reserved"}).length],
    ["在店人数",busy.reduce(function(a,t){return a+(t.people||0)},0)],
    ["在店待结金额",busy.reduce(function(a,t){
      return a+(t.link?0:orderTotal(t.order))},0)],
    ["挂单",S.holds.length],["等位",
     (S.waitCall||[]).filter(function(q){
      return q.status==="waiting"||q.status==="called"}).length]];
   return {cols:["指标","数值"],rows:rows,total:null,
    note:"实时数据，刷新页面更新。"}}
  if(sub==="账单查询"||sub==="收银明细"){
   var rows=cur.slice().sort(function(a,b){
     return (b.date+b.time)<(a.date+a.time)?-1:1}).slice(0,200)
    .map(function(b){return [b.id,b.date,b.time,b.label,
     b.ctx==="fast"?"快餐/自提":b.ctx==="hold"?"挂单":"堂食",
     b.people||0,(b.items||[]).length,b.subtotal||0,b.paid||0,
     b.method,b.cashier||"",b.waiter||"",b.memberName||"散客"]});
   return {cols:["单号","日期","时间","桌台/渠道","类型","人数","菜品数",
     "原价金额","实收金额","支付方式","收银员","服务员","会员"],
    rows:rows,total:["合计","","","","",cur.reduce(function(a,b){
      return a+(b.people||0)},0),"",
     cur.reduce(function(a,b){return a+(b.subtotal||0)},0),rev,"","","",""],
    note:"最多200单"}}
  if(sub==="收银汇总")return aggTable(function(b){return b.cashier||"未记录"},"收银员");
  if(sub==="综合营业日报"||sub==="日报"){
   var t=aggTable(function(b){return billBizDate(b)},"日期");
   /* 已锁日全退后重算为0也要留行, 与日结快照(已同步)三处对账 */
   (S.dayCloses||[]).forEach(function(x){
    if(repInRange(x.date)&&!t.rows.some(function(r){return r[0]===x.date}))
     t.rows.push([x.date,0,0,0,0,0,0,0,0])});
   t.rows.sort(function(a,b){return a[0]<b[0]?1:-1});
   t.note=lockedDiffNote();return t}
  if(sub==="周报"){
   return aggTable(function(b){var d=new Date(billBizDate(b)+"T12:00:00");
    d.setDate(d.getDate()-((d.getDay()+6)%7));
    return dateStr(d)+" 当周"},"周（周一）")}
  if(sub==="月报"){var _mt=aggTable(function(b){
    return billBizDate(b).slice(0,7)},"月份");
   (S.dayCloses||[]).forEach(function(x){var _m=x.date.slice(0,7);
    if(repInRange(x.date)&&!_mt.rows.some(function(r){return r[0]===_m}))
     _mt.rows.push([_m,0,0,0,0,0,0,0,0])});
   _mt.note=lockedDiffNote();return _mt}
  if(sub==="年报")return aggTable(function(b){return billBizDate(b).slice(0,4)+"年"},"年份");
  if(sub==="时段报表")return aggTable(function(b){
   return (b.time||"").slice(0,2)+":00"},"时段");
  if(sub==="市别报表")return aggTable(function(b){
   return marketNameForBill(b)},"市别");
  if(sub==="营收科目"){
   var itemsRev=0,ware=0;
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    if(i.tableware||i.name==="餐具")ware+=i.price*i.qty;
    else itemsRev+=i.price*i.qty})});
   var rows=[["菜品收入",itemsRev],["餐具费收入",ware],
    ["服务费",cur.reduce(function(a,b){return a+(b.serviceFee||0)},0)],
    ["打包费",cur.reduce(function(a,b){return a+(b.packFee||0)},0)],
    ["配送费",cur.reduce(function(a,b){return a+(b.deliveryFee||0)},0)],
    ["税费",cur.reduce(function(a,b){return a+(b.taxFee||0)},0)],
    ["其他费用",cur.reduce(function(a,b){return a+(b.otherFee||0)},0)],
    ["小费",cur.reduce(function(a,b){return a+(b.tipFee||0)},0)]]
    .map(function(r){return [r[0],r[1],rev?r[1]/rev*100:0]});
   return {cols:["营收科目","金额","占实收占比"],rows:rows,
    total:["实收合计",rev,100]}}
  if(sub==="结账科目")return aggTable(function(b){return b.method},"结账方式");
  if(sub==="优惠科目"){
   var rows=[["整单折扣",cur.reduce(function(a,b){
      return a+(b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)},0)],
    ["优惠券抵扣",cur.reduce(function(a,b){return a+(b.coupon||0)},0)],
    ["活动抵扣",cur.reduce(function(a,b){return a+(b.promoOff||0)},0)],
    ["会员活动抵扣",cur.reduce(function(a,b){
      return a+(b.memberPromoOff||0)},0)],
    ["积分抵扣",cur.reduce(function(a,b){return a+(b.pointsAmt||0)},0)],
    ["会员价让利",cur.reduce(function(a,b){return a+(b.memberSave||0)},0)],
    ["抹零",cur.reduce(function(a,b){return a+(b.roundOff||0)},0)],
    ["赠菜",cur.reduce(function(a,b){return a+(b.items||[])
      .filter(function(i){return isGiftItem(i)})
      .reduce(function(x,i){return x+i.price*i.qty},0)},0)],
    ["退菜",cur.reduce(function(a,b){return a+(b.items||[])
      .filter(function(i){return i.status==="returned"})
      .reduce(function(x,i){return x+i.price*i.qty},0)},0)],
    ["免单/零元单金额",0]]
    .map(function(r){return [r[0],r[1],rev?r[1]/rev*100:0]});
   return {cols:["优惠科目","让利金额","占实收占比"],rows:rows,
    total:["让利合计",rows.reduce(function(a,r){return a+r[1]},0),rev?rows.reduce(function(a,r){return a+r[1]},0)/rev*100:0],
    note:"免单/零元单 "+cur.filter(function(b){return !(b.paid>0)}).length
     +" 单；反结账记录 "+logsAll().filter(function(l){
      return l.act==="反结账"}).length+" 次。"}}
  if(sub==="会员卡营收"){
   var mb=cur.filter(function(b){return b.memberPhone});
   var t=repAggRows(tag(mb,function(b){return b.method}),
    tag(prev.filter(function(b){return b.memberPhone}),
     function(b){return b.method}),
    tag(yoy.filter(function(b){return b.memberPhone}),
     function(b){return b.method}),"支付方式");
   t.note="会员订单 "+mb.length+" 单，占全部订单 "
    +(cur.length?(mb.length/cur.length*100).toFixed(1):0)
    +"%，会员余额抵扣 "+money(cur.reduce(function(a,b){
     return a+(b.balUsed||0)},0))+"。";
   return t}
  if(sub==="团购核销"){
   var gl=(S.groupBuyLog||[]).filter(function(x){
    return repInRange(String(x.time||x.date||"").slice(0,10))});
   var rows=gl.map(function(x){return [String(x.time||x.date||""),
     x.platform||x.channel||"",x.name||x.title||"",x.code||"",
     x.qty||1,x.amount||x.amt||0,x.status||"已核销"]});
   var gb=cur.filter(function(b){
    return /团购/.test(b.method||"")||/团购/.test(b.promoName||"")});
   if(!rows.length)rows=gb.map(function(b){return [b.date+" "+b.time,
     b.method,b.promoName||"团购",b.id,1,b.paid||0,"已核销结账"]});
   return {cols:["时间","平台/方式","团购项目","券码/单号","数量","核销金额","状态"],
    rows:rows,total:["合计","","","",rows.reduce(function(a,r){
      return a+(r[4]||0)},0),rows.reduce(function(a,r){
      return a+(r[5]||0)},0),""]}}
  if(sub==="发票"){
   var inv=invoiceReportRecords();
   var _net=inv.reduce(function(a,r){return a+(r.amount||0)},0);
   return {cols:["单号","日期","类型","开票金额","税额","发票抬头","税号","状态","发票号"],
    rows:inv.map(function(r){return [r.billId,r.date,r.type,r.amount||0,
     r.taxAmt||0,r.title||"",r.taxNo||"",r.status||"",r.invoiceNo||"—"]}),
    total:["合计（净额）","","",_net,
     inv.reduce(function(a,r){return a+(r.taxAmt||0)},0),"","","",""],
    note:"一单一发票，红冲为负数；共 "+inv.length+" 条记录，净额 "+money(_net)+"。"}}
  if(sub==="押金签单挂账"){
   var rows=cur.filter(function(b){
     return (b.deposit||0)>0||b.sign||/签单|挂账/.test(b.method||"")})
    .map(function(b){return [b.id,b.date,b.label,b.deposit||0,
     b.sign||"",b.method,b.paid||0]});
   var busyDep=S.tables.filter(function(t){return (t.deposit||0)>0})
    .map(function(t){return ["未结押金","",t.name,t.deposit,"","",""]});
   rows=rows.concat(busyDep);
   return {cols:["单号","日期","桌台","押金金额","签单单位","结账方式","实收金额"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+(r[3]||0)},0),"","",rows.reduce(function(a,r){
      return a+(typeof r[6]==="number"?r[6]:0)},0)]}}
  if(sub==="抹零"){
   var rb=cur.filter(function(b){return (b.roundOff||0)!==0});
   return {cols:["单号","日期","桌台","原价金额","抹零金额","实收金额","收银员"],
    rows:rb.map(function(b){return [b.id,b.date,b.label,b.subtotal||0,
     b.roundOff||0,b.paid||0,b.cashier||""]}),
    total:["合计","","",rb.reduce(function(a,b){
      return a+(b.subtotal||0)},0),rb.reduce(function(a,b){
      return a+(b.roundOff||0)},0),rb.reduce(function(a,b){
      return a+(b.paid||0)},0),""]}}
  if(sub==="服务费餐具费"){
   var rows=cur.filter(function(b){
     return (b.serviceFee||0)>0||(b.tablewareFee||0)>0
      ||(b.items||[]).some(function(i){
        return i.tableware||i.name==="餐具"})})
    .map(function(b){
     var ware=(b.tablewareFee||0)+(b.items||[])
      .filter(function(i){return i.tableware||i.name==="餐具"})
      .reduce(function(a,i){return a+i.price*i.qty},0);
     return [b.id,b.date,b.label,b.people||0,b.serviceFee||0,ware,
      (b.serviceFee||0)+ware]});
   return {cols:["单号","日期","桌台","人数","服务费","餐具费","费用合计"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+(r[3]||0)},0),rows.reduce(function(a,r){
      return a+(r[4]||0)},0),rows.reduce(function(a,r){
      return a+(r[5]||0)},0),rows.reduce(function(a,r){
      return a+(r[6]||0)},0)]}}
  if(sub==="未结账单"){
   var rows=S.tables.filter(function(t){
     return t.status==="busy"&&!t.link})
    .map(function(t){return [t.name,t.area,t.people||0,t.openedAt||"",
     (t.order||[]).length,orderTotal(t.order),t.deposit||0,t.waiter||""]});
   var holds=S.holds.map(function(hd,hi){return [hd.label||("挂单 "+(hi+1)+(hd.time?" "+hd.time:"")),
     hd.fast?"快餐":"堂食",0,hd.time||"", (hd.items||[]).length,
     orderTotal(hd.items||[]),hd.deposit||0,""]});
   rows=rows.concat(holds);
   return {cols:["桌台/挂单","区域","人数","开台时间","菜品数","待结金额","押金金额","服务员"],
    rows:rows,total:["合计","",rows.reduce(function(a,r){
      return a+(r[2]||0)},0),"","",rows.reduce(function(a,r){
      return a+(r[5]||0)},0),rows.reduce(function(a,r){
      return a+(r[6]||0)},0),""]}}
  if(sub==="取消单"){
   return {cols:["单号","日期","时间","桌台","取消金额","支付方式","会员"],
    rows:voided.map(function(b){return [b.id,b.date,b.time,b.label,
     b.paid||0,b.method,b.memberName||"散客"]}),
    total:["合计","","","",voided.reduce(function(a,b){
      return a+(b.paid||0)},0),"",""],
    note:"退单共 "+voided.length+" 单。"}}
  if(sub==="异常审计"){
   var _ret=0,_retAmt=0,_gift=0,_giftAmt=0;
   cur.concat(voided).forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"){_ret+=i.qty;_retAmt+=i.price*i.qty}
    if(isGiftItem(i)){_gift+=i.qty;_giftAmt+=i.price*i.qty}})});
   var _disc=cur.reduce(function(a,b){return a+(b.discountAmt||0)
     +(b.couponAmt||0)+(b.promoAmt||0)+(b.pointsAmt||0)+(b.roundAmt||0)},0);
   var _free=cur.filter(function(b){return b.method==="免单"});
   var _logN=function(re){return logsAll().filter(function(l){
     return re.test((l.act||"")+(l.detail||""))}).length};
   var _rows=[["退菜",_ret+" 份",_retAmt,"账单菜品状态"],
    ["赠菜",_gift+" 份",_giftAmt,"账单菜品状态"],
    ["折扣/券/活动/积分/抹零让利",cur.length+" 单",_disc,"结账让利合计"],
    ["免单",_free.length+" 单",_free.reduce(function(a,b){
      return a+(b.payable||b.total||0)},0),"免单账单"],
    ["退单",voided.length+" 单",voided.reduce(function(a,b){
      return a+(b.paid||0)},0),"已作废账单"],
    ["反结账",_logN(/反结账/)+" 次",0,"操作日志"],
    ["改价",_logN(/改价/)+" 次",0,"操作日志"],
    ["真支付退款",cur.filter(function(b){return b.refunded}).length+" 单",
     cur.filter(function(b){return b.refunded}).reduce(function(a,b){
      return a+(b.paid||0)},0),"原路退款账单"]];
   return {cols:["异常项目","数量","金额","口径"],rows:_rows,
    total:["合计","",_rows.reduce(function(a,r){return a+(r[2]||0)},0),""],
    note:"防跑冒滴漏：退菜、赠菜、让利、免单、退单、反结账、改价、退款集中看，金额为账单口径。"}}
  if(sub==="操作日志报表"){
   var logs=logsAll();
   return {cols:["时间","操作","详情"],
    rows:logs.map(function(l){return [l.t,l.act,l.detail]}),
    total:null,note:"全部操作日志（含归档），含反结账、退单、改价等。"}}
  if(sub==="桌台区域"){
   var areaOf={};S.tables.forEach(function(t){areaOf[t.name]=t.area});
   return aggTable(function(b){
    return areaOf[b.label]||(b.ctx==="fast"?"快餐/自提":"其他")},"区域")}
  if(sub==="桌台翻台"){
   var span=dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :Math.min(dataRange,3650);
   var tm=repAgg(tag(cur.filter(function(b){
     return (b.ctx||"table")==="table"}),function(b){return b.label}),
    function(b){return b._k});
   var rows=S.tables.map(function(t){
    var x=tm[t.name]||{n:0,amt:0};
    var mine=cur.filter(function(b){return b.label===t.name
     &&(b.ctx||"table")==="table"});
    var ppl=mine.reduce(function(a,b){return a+(b.people||0)},0);
    var gross=decRound(mine.reduce(function(a,b){
      return a+billGross(b)},0),2);
    return [t.name,t.area,t.seats||0,x.n,gross,decRound(x.amt,2),
     span?x.n/span:0,ppl,x.n?decRound(x.amt/x.n,2):0]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["桌台","区域","座位数","订单数","营业额（原价）","实收",
     "翻台率(次/天)","就餐人数","桌均实收"],rows:rows,
    total:["合计","",S.tables.reduce(function(a,t){
      return a+(t.seats||0)},0),rows.reduce(function(a,r){
      return a+r[3]},0),decRound(rows.reduce(function(a,r){
      return a+r[4]},0),2),decRound(rows.reduce(function(a,r){
      return a+r[5]},0),2),
     S.tables.length&&span?rows.reduce(function(a,r){
      return a+r[3]},0)/(S.tables.length*span):0,
     rows.reduce(function(a,r){return a+r[7]},0),0],
    note:"营业额=账单原价（菜品+费用），实收=实际收款，两列分开不混口径。"}}
  if(sub==="档口出品"){
   var ds=repDishAgg(cur),m={};
   ds.forEach(function(d){
    if(!m[d.station])m[d.station]={n:0,qty:0,rev:0};
    m[d.station].n++;m[d.station].qty+=d.qty;m[d.station].rev+=d.rev});
   var tot=ds.reduce(function(a,d){return a+d.rev},0);
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].qty,m[k].rev,tot?m[k].rev/tot*100:0]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["档口","菜品种数","出品份数","销售额","占比"],rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     tot,100]}}
  if(sub==="口味做法"){
   var m={};
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    var note=(i.note||"").trim()||"无备注";
    note.split(/[，,、;；\/]/).forEach(function(part){
     part=part.trim();if(!part)return;
     if(!m[part])m[part]={n:0,qty:0,rev:0};
     m[part].n++;m[part].qty+=i.qty;m[part].rev+=i.price*i.qty})})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].qty,m[k].rev]})
    .sort(function(a,b){return b[2]-a[2]});
   return {cols:["口味/做法备注","出现单次","份数","关联销售额"],rows:rows,
    total:null}}
  if(sub==="套餐"||sub==="称重"||sub==="临时菜"){
   var ds=repDishAgg(cur).filter(function(d){
    return sub==="套餐"?d.combo:sub==="称重"?d.weighed:d.temp});
   var rows=ds.map(function(d){
    return [d.name,d.cat,d.qty,sub==="称重"?d.weight:d.rev,
     d.rev,d.cost,d.rev? (d.rev-d.cost)/d.rev*100:0]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["菜品","分类","销量",sub==="称重"?"重量(斤)":"销售额",
     "销售额","成本金额","毛利率"],rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+(typeof r[3]==="number"?r[3]:0)},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),0]}}
  if(sub==="沽清"){
   var ds=repDishAgg(cur),sold={};
   ds.forEach(function(d){sold[d.name]=d});
   var rows=S.dishes.filter(function(d){return d.soldout})
    .map(function(d){var x=sold[d.name];
     return [d.name,d.cat,d.price,x?x.qty:0,x?x.rev:0,"已沽清"]});
   return {cols:["菜品","分类","售价","期内销量","期内销售额","状态"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+r[3]},0),rows.reduce(function(a,r){return a+r[4]},0),""]}}
  if(sub==="等位"){
   var wq=(S.waitCall||[]);
   return {cols:["号码","姓名","人数","预约时间","状态","取号时间"],
    rows:wq.map(function(q){return [q.num,q.name,q.people,q.time||"立即",
     q.status==="waiting"?"等待中":q.status==="called"?"已叫号"
      :q.status==="seated"?"已入座":"已取消",q.createdAt||""]}),
    total:["合计","",wq.reduce(function(a,q){return a+(q.people||0)},0),
     "","",""],
    note:"等待中 "+wq.filter(function(q){
      return q.status==="waiting"}).length+" 组，已叫号 "
     +wq.filter(function(q){return q.status==="called"}).length+" 组。"}}
  if(sub==="预订到店率"){
   var rs=resScope(S.reservations,"sales").filter(function(r){return repInRange(r.date)});
   var m={};
   rs.forEach(function(r){
    var k=r.date;if(!m[k])m[k]={n:0,done:0,cancel:0,people:0};
    m[k].n++;m[k].people+=r.people||0;
    if(r.status==="已到店")m[k].done++;
    if(r.status==="已取消")m[k].cancel++});
   var rows=Object.keys(m).sort().reverse().map(function(k){
    var x=m[k];return [k,x.n,x.done,x.cancel,x.people,
     x.n?x.done/x.n*100:0]});
   var tn=rs.length,td=rs.filter(function(r){
     return r.status==="已到店"}).length;
   return {cols:["日期","预订数","已到店","已取消","预订人数","到店率"],
    rows:rows,total:["合计",tn,td,rs.filter(function(r){
      return r.status==="已取消"}).length,
     rs.reduce(function(a,r){return a+(r.people||0)},0),
     tn?td/tn*100:0]}}
  if(sub==="ABC菜单工程"||sub==="常点菜"||sub==="菜单汰换"){
   var dsx=repDishAgg(cur);
   var totX=dsx.reduce(function(a,d){return a+d.rev},0);
   if(sub==="常点菜"){
    var hot=dsx.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev}).slice(0,20);
    return {cols:["排名","菜品","分类","销量","销售额","占比"],
     rows:hot.map(function(d,i){return [i+1,d.name,d.cat,d.qty,d.rev,totX?d.rev/totX*100:0]}),
     total:["合计","","",hot.reduce(function(a,d){return a+d.qty},0),
      hot.reduce(function(a,d){return a+d.rev},0),
      totX?hot.reduce(function(a,d){return a+d.rev},0)/totX*100:0],
     note:"按所选日期范围销量前20。"}}
   if(sub==="ABC菜单工程"){
    var abc=dsx.slice().sort(function(a,b){return b.rev-a.rev}),accX=0;
    return {cols:["菜品","分类","销量","销售额","占比","累计占比","ABC","毛利率","建议"],
     rows:abc.map(function(d){var beforeX=totX?accX/totX*100:100;accX+=d.rev;
      var cum=totX?accX/totX*100:0;
      var lv=beforeX<70?"A":beforeX<90?"B":"C";
      return [d.name,d.cat,d.qty,d.rev,totX?d.rev/totX*100:0,cum,lv,
       d.rev?(d.rev-d.cost)/d.rev*100:0,
       lv==="A"?"主推":lv==="B"?"保留":"观察/汰换"]}),
     total:["合计","",abc.reduce(function(a,d){return a+d.qty},0),totX,totX?100:0,"","","",""],
     note:"按销售额累计占比分级：累计前70%为A、70%–90%为B、其余为C。"}}
   var soldX={};dsx.forEach(function(d){soldX[d.name]=d});
   var allX=(S.dishes||[]).map(function(d){
     return soldX[d.name]||{name:d.name,cat:d.cat||"其他",qty:0,rev:0,cost:0}});
   dsx.forEach(function(d){if(!allX.some(function(x){return x.name===d.name}))allX.push(d)});
   allX.sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
   var thirdX=Math.max(1,Math.ceil(allX.length/3));
   return {cols:["菜品","分类","销量","销售额","毛利率","建议"],
    rows:allX.map(function(d,i){
     return [d.name,d.cat,d.qty,d.rev,d.rev?(d.rev-d.cost)/d.rev*100:0,
      !d.qty?"零销量·考虑淘汰/改配方":
      i<thirdX?"引流/主推":
      i>=allX.length-thirdX?"考虑淘汰/改配方":"保留"]}),
    total:["合计","",allX.reduce(function(a,d){return a+d.qty},0),totX,"",""],
    note:"按所选日期范围销量排行，含零销量菜品；查近30天请选近30天。"}}
  if(sub==="菜品排行"||sub==="分类销售"||sub==="滞销菜品"){
   var ds=repDishAgg(cur);
   if(sub==="分类销售"){
    var m={};ds.forEach(function(d){
     if(!m[d.cat])m[d.cat]={qty:0,rev:0,cost:0};
     m[d.cat].qty+=d.qty;m[d.cat].rev+=d.rev;m[d.cat].cost+=d.cost});
    var tot=ds.reduce(function(a,d){return a+d.rev},0);
    var rows=Object.keys(m).map(function(k){
     return [k,m[k].qty,m[k].rev,tot?m[k].rev/tot*100:0,m[k].cost,
      m[k].rev?(m[k].rev-m[k].cost)/m[k].rev*100:0]})
     .sort(function(a,b){return b[2]-a[2]});
    return {cols:["分类","销量","销售额","占比","成本金额","毛利率"],
     rows:rows,total:["合计",rows.reduce(function(a,r){
       return a+r[1]},0),tot,tot?100:0,rows.reduce(function(a,r){
       return a+r[4]},0),tot?(tot-rows.reduce(function(a,r){return a+r[4]},0))/tot*100:0]}}
   var soldNames={};ds.forEach(function(d){soldNames[d.name]=1});
   var list=sub==="滞销菜品"
    ?ds.slice().sort(function(a,b){return a.qty-b.qty||a.rev-b.rev})
    :ds.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
   var tot2=ds.reduce(function(a,d){return a+d.rev},0);
   var rows=list.map(function(d,i){
    return [i+1,d.name,d.cat,d.qty,d.rev,tot2?d.rev/tot2*100:0,
     d.cost,d.rev?(d.rev-d.cost)/d.rev*100:0]});
   return {cols:["排名","菜品","分类","销量","销售额","占比","成本金额","毛利率"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+r[3]},0),tot2,tot2?100:0,rows.reduce(function(a,r){
      return a+r[6]},0),tot2?(tot2-rows.reduce(function(a,r){return a+r[6]},0))/tot2*100:0],
    note:sub==="滞销菜品"?"零销量 "
     +S.dishes.filter(function(d){return !soldNames[d.name]}).length
     +" 道："+S.dishes.filter(function(d){return !soldNames[d.name]})
      .slice(0,12).map(function(d){return d.name}).join("、"):""}}
  if(sub==="渠道占比"){
   ensureDelivery();
   var dl=S.delivery.orders.filter(function(o){
    return repInRange(o.date)
     &&["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0});
   var dine=cur.filter(function(b){return (b.ctx||"table")!=="fast"});
   var fast=cur.filter(function(b){return b.ctx==="fast"});
   var rows=[["堂食",dine.length,dine.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["快餐/自提",fast.length,fast.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["外卖",dl.length,dl.reduce(function(a,o){
      return a+dlOrderTotal(o)},0)]];
   var tot=rows.reduce(function(a,r){return a+r[2]},0);
   rows=rows.map(function(r){
    return [r[0],r[1],r[2],tot?r[2]/tot*100:0,r[1]?r[2]/r[1]:0]});
   return {cols:["渠道","订单数","金额","占比","客单价"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),tot,tot?100:0,(function(){var n=rows.reduce(function(a,r){return a+r[1]},0);return n?tot/n:0})()],
    note:"外卖与账单分开合计"}}
 return {cols:["项目","数值"],rows:[],total:null}
}
function repMemberTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  ensureMemberCfg();
  if(["来源渠道吸粉表","会员卡年费记录表","会员日变动表","会员卡消费监控表","开卡充值业绩表","优惠券订单抵用表"].indexOf(sub)>=0){
   var _ms=S.members;
   var _mb=cur.filter(function(b){return b.memberPhone});
   var _led=allMemberLedger().filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))});
   return memRepExtra(sub,_ms,_mb,_led,cur)}
  var lvF=memRepLevel||"全部";
  var storeF=(typeof memRepStore!=="undefined"&&memRepStore)||"current";
  var stores=S.storeAccounts||[];
  var curStore=stores.filter(function(x){return x.id===S.currentStoreId})[0]||null;
  function storeName(id){var x=stores.filter(function(a){return a.id===id})[0];
   return x?(x.storeName||x.name||id):(id||"本店")}
  function inStoreM(x){
   if(storeF==="all")return true;
   if(storeF==="current")return !x||!x.storeId||x.storeId===S.currentStoreId;
   return x&&x.storeId===storeF}
  var byPhone={},byId={};
  S.members.forEach(function(x){byPhone[x.phone]=x;byId[x.id]=x});
  function inLvM(x){return lvF==="全部"||(x&&x.level===lvF)}
  function passM(x){return inLvM(x)&&inStoreM(x)}
  var ms=S.members.filter(passM);
  var mbills=cur.filter(function(b){return b.memberPhone
   &&(lvF==="全部"&&storeF==="all"||passM(byPhone[b.memberPhone]))});
  var mAmt=mbills.reduce(function(a,b){return a+(b.paid||0)},0);
  var led=allMemberLedger().filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))
    &&(lvF==="全部"&&storeF==="all"||passM(byId[x.memberId]||byPhone[x.phone]))});
  function ledOf(types){return led.filter(function(x){
   return types.indexOf(x.type)>=0})}
  function sumAmt(list){return list.reduce(function(a,x){
   return a+(x.amount||0)},0)}
  function sumPts(list){return list.reduce(function(a,x){
   return a+(x.points||0)},0)}
  var lastBill={},billCnt={},billAmtAll={};
  S.bills.forEach(function(b){
   if(!b.memberPhone||b.voided)return;
   if(!lastBill[b.memberPhone]||b.date>lastBill[b.memberPhone])
    lastBill[b.memberPhone]=b.date;
   billCnt[b.memberPhone]=(billCnt[b.memberPhone]||0)+1;
   billAmtAll[b.memberPhone]=(billAmtAll[b.memberPhone]||0)+(b.paid||0)});
  function lastOf(m){var l=m.lastVisit||"";
   if(lastBill[m.phone]&&lastBill[m.phone]>l)l=lastBill[m.phone];return l}
  function daysSince(ds){if(!ds)return 9999;
   return Math.floor((new Date(localToday()+"T00:00:00")
    -new Date(ds+"T00:00:00"))/86400000)}
  var wake=(S.memberRules&&S.memberRules.wakeDays)||30;
  var balTotal=ms.reduce(function(a,m){return a+(m.balance||0)},0);
  var giftBal=ms.reduce(function(a,m){return a+(m.giftBalance||0)},0);
  var ptsTotal=ms.reduce(function(a,m){return a+(m.points||0)},0);
  var newMs=ms.filter(function(m){
   return m.joinedAt&&repInRange(m.joinedAt)});
  var spendPhones={};
  mbills.forEach(function(b){spendPhones[b.memberPhone]=1});
  var activeN=Object.keys(spendPhones).length;
  if(sub==="会员概览"){
   var sleepN=ms.filter(function(m){
    return daysSince(lastOf(m)||m.joinedAt)>=wake}).length;
   var lostN=ms.filter(function(m){
    return daysSince(lastOf(m)||m.joinedAt)>=90}).length;
   var neverN=ms.filter(function(m){return !billCnt[m.phone]}).length;
   var tableBills=cur.filter(function(b){
    return (b.ctx||"table")==="table"});
   var memTable=mbills.filter(function(b){
    return (b.ctx||"table")==="table"});
   var unusedC=ms.reduce(function(a,m){
    return a+(m.coupons||[]).filter(function(c){return !c.used}).length},0);
   var cardLeft=ms.reduce(function(a,m){
    return a+(m.cards||[]).reduce(function(s,c){
     return s+(c.usesLeft||0)},0)},0);
   var potential=(S.reservations||[]).filter(function(r){
    return r.phone&&!byPhone[r.phone]}).length;
   var rows=[
    ["会员总数",ms.length+" 人"],
    ["期内新增会员",newMs.length+" 人"],
    ["期内活跃会员",activeN+" 人"],
    ["活跃占比",ms.length?(activeN/ms.length*100).toFixed(1)+"%":"—"],
    ["沉睡会员（"+wake+"天未到店）",sleepN+" 人"],
    ["流失预警（90天未到店）",lostN+" 人"],
    ["从未消费会员",neverN+" 人"],
    ["潜在顾客（预订未入会）",potential+" 人"],
    ["会员订单数",mbills.length+" 单"],
    ["会员订单占比",cur.length?(mbills.length/cur.length*100).toFixed(1)+"%":"—"],
    ["会员开台数",memTable.length+" 台"],
    ["会员开台占比",tableBills.length?(memTable.length/tableBills.length*100).toFixed(1)+"%":"—"],
    ["会员实收",money(mAmt)],
    ["会员消费占比",rev?(mAmt/rev*100).toFixed(1)+"%":"—"],
    ["会员客单价",mbills.length?money(mAmt/mbills.length):"—"],
    ["储值余额合计",money(balTotal)],
    ["其中赠送余额",money(giftBal)],
    ["其中本金余额",money(balTotal-giftBal)],
    ["积分合计",ptsTotal+" 分"],
    ["未用优惠券",unusedC+" 张"],
    ["权益卡剩余次数",cardLeft+" 次"]];
   return {cols:["指标","数值"],rows:rows,total:null,
    note:(storeF==="all"?"全部门店为本机已同步会员数据，其他门店实时数据需云端同步。"
      :storeF==="current"?"本店："+(curStore?(curStore.storeName||curStore.name||""):"")
      :"门店："+storeName(storeF)+"（本机已同步数据）")}}
  if(sub==="分门店对比"){
   var rows=stores.map(function(x){
    var sm=S.members.filter(function(m){
     return (m.storeId||S.currentStoreId)===x.id&&inLvM(m)});
    var sNew=sm.filter(function(m){
     return m.joinedAt&&repInRange(m.joinedAt)}).length;
    var sPhones={};sm.forEach(function(m){sPhones[m.phone]=1});
    var sBills=cur.filter(function(b){
     return b.memberPhone&&sPhones[b.memberPhone]});
    var sAmt=sBills.reduce(function(a,b){return a+(b.paid||0)},0);
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",x.groupId?"集团门店":"单店",
     isCur?"本店":"",sm.length,sNew,
     sm.reduce(function(a,m){return a+(m.balance||0)},0),
     sm.reduce(function(a,m){return a+(m.points||0)},0),
     sBills.length,sAmt,
     isCur?"本店真数据":(sm.length?"本机已同步会员":"需云端同步")]});
   if(!rows.length)rows=[[curStore?(curStore.storeName||"本店"):"本店",
    "单店","本店",ms.length,newMs.length,balTotal,ptsTotal,
    mbills.length,mAmt,"本店真数据"]];
   return {cols:["门店","类型","","会员数","期内新增","储值余额",
     "积分合计","会员订单","会员实收","数据"],
    rows:rows,
    total:["合计","","",rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0),
     rows.reduce(function(a,r){return a+r[8]},0),""],
    note:"其他门店未同步 · 需云端同步"}}
  if(sub==="会员入会报表"){
   var span=dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :dataRange;
   var weekly=span>62;
   function bucket(ds){
    if(!weekly)return ds;
    var d=new Date(ds+"T00:00:00");
    d.setDate(d.getDate()-((d.getDay()+6)%7));
    return fmtLocalDate(d)}
   var startDs=dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1);
   if(span>3650)startDs=newMs.length
    ?newMs.map(function(m){return m.joinedAt}).sort()[0]:localToday();
   var before=ms.filter(function(m){
    return m.joinedAt&&m.joinedAt<startDs}).length;
   var cnt={};
   newMs.forEach(function(m){
    var k=bucket(m.joinedAt);cnt[k]=(cnt[k]||0)+1});
   var keys=[],d0=new Date(bucket(startDs)+"T00:00:00"),
    d1=new Date(localToday()+"T00:00:00"),guard=0;
   while(d0<=d1&&guard<400){keys.push(fmtLocalDate(d0));
    d0.setDate(d0.getDate()+(weekly?7:1));guard++}
   var run=before;
   var rows=keys.map(function(k){run+=cnt[k]||0;
    return [(weekly?k+" 当周":k),cnt[k]||0,run]});
   return {cols:[weekly?"周（周一起）":"日期","新增会员","累计会员"],
    rows:rows,
    total:["合计",newMs.length,before+newMs.length],
    note:"无开卡日期不计入"}}
  if(sub==="新增会员"){
   var rows=newMs.slice().sort(function(a,b){
    return a.joinedAt<b.joinedAt?1:-1}).map(function(x){
    return [x.name,x.phone,x.level,x.joinedAt,x.source||"未填来源",
     storeName(x.storeId||S.currentStoreId),x.balance||0,x.points||0]});
   return {cols:["姓名","手机号","等级","开卡日期","来源","门店",
     "储值余额","积分"],rows:rows,
    total:["合计",rows.length+" 人","","","","",
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0)]}}
  if(sub==="来源渠道"){
   var m={};
   ms.forEach(function(x){
    var k=x.source||"未填来源";
    if(!m[k])m[k]={n:0,newN:0,spent:0,bal:0,amt:0};
    m[k].n++;m[k].spent+=x.totalSpent||0;m[k].bal+=x.balance||0;
    if(x.joinedAt&&repInRange(x.joinedAt))m[k].newN++});
   mbills.forEach(function(b){
    var mem=byPhone[b.memberPhone];
    var k=mem?(mem.source||"未填来源"):"未记录";
    if(!m[k])m[k]={n:0,newN:0,spent:0,bal:0,amt:0};
    m[k].amt+=b.paid||0});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,ms.length?m[k].n/ms.length*100:0,m[k].newN,
     m[k].spent,m[k].bal,m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]});
   return {cols:["来源渠道","会员数","占比","期内新增","累计消费",
     "储值余额","期内会员实收"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),100,
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0)]}}
  if(sub==="开卡排行"){
   var rows=stores.map(function(x){
    var sm=S.members.filter(function(m){
     return (m.storeId||S.currentStoreId)===x.id&&inLvM(m)});
    var sNew=sm.filter(function(m){
     return m.joinedAt&&repInRange(m.joinedAt)}).length;
    return [x.storeName||x.name||"",sNew,sm.length,
     x.id===S.currentStoreId?"本店真数据":"本机已同步"]})
    .sort(function(a,b){return b[1]-a[1]});
   if(!rows.length)rows=[["本店",newMs.length,ms.length,"本店真数据"]];
   rows=rows.map(function(r,i){return [i+1].concat(r)});
   return {cols:["排名","门店","期内开卡","累计会员","数据"],
    rows:rows,
    total:["","合计",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),""],
    note:"其他门店未同步 · 需云端同步"}}
  if(sub==="会员消费排行"){
   var m={};
   mbills.forEach(function(b){
    if(!m[b.memberPhone])m[b.memberPhone]={name:b.memberName||"会员",
     n:0,amt:0,last:""};
    m[b.memberPhone].n++;m[b.memberPhone].amt+=b.paid||0;
    if(b.date>m[b.memberPhone].last)m[b.memberPhone].last=b.date});
   var rows=Object.keys(m).map(function(p){
    var mem=byPhone[p];
    return [m[p].name,p,mem?mem.level:"",m[p].n,m[p].amt,
     m[p].n?m[p].amt/m[p].n:0,mem?mem.balance||0:0,
     mem?mem.points||0:0,m[p].last]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["会员","手机号","等级","订单数","消费金额","客单价",
     "储值余额","积分","最近消费"],rows:rows,
    total:["合计","","",rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[3]},0)
      ?rows.reduce(function(a,r){return a+r[4]},0)
       /rows.reduce(function(a,r){return a+r[3]},0):0,"","",""]}}
  if(sub==="会员画像"){
   var dishTop={};
   S.bills.forEach(function(b){
    if(!b.memberPhone||b.voided)return;
    if(!dishTop[b.memberPhone])dishTop[b.memberPhone]={};
    (b.items||[]).forEach(function(i){
     if(i.status==="returned")return;
     dishTop[b.memberPhone][i.name]
      =(dishTop[b.memberPhone][i.name]||0)+(i.qty||1)})});
   var inCnt={};
   mbills.forEach(function(b){
    inCnt[b.memberPhone]=(inCnt[b.memberPhone]||0)+1});
   var rows=ms.slice().sort(function(a,b){
    return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,200)
    .map(function(m){
     var dm=dishTop[m.phone]||{};
     var top=Object.keys(dm).sort(function(a,b){
      return dm[b]-dm[a]})[0]||"";
     var n=billCnt[m.phone]||0;
     return [m.name,m.phone,m.level,m.source||"未填来源",n,
      inCnt[m.phone]||0,m.totalSpent||billAmtAll[m.phone]||0,
      n?(billAmtAll[m.phone]||0)/n:0,m.balance||0,m.points||0,
      top,storeName(m.storeId||S.currentStoreId),lastOf(m)||"",
      (typeof memSegment==="function"?memSegment(m):"")]});
   return {cols:["会员","手机号","等级","来源渠道","消费次数",
     "期内次数","累计消费","客单价","储值余额","积分","常吃菜",
     "常去门店","最近消费","分群"],rows:rows,total:null,
    note:"按累计消费排序，最多显示200人；常去门店为会员归属门店。"}}
  if(sub==="会员信息报表"){
   var rows=ms.slice().sort(function(a,b){
    return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,500)
    .map(function(m){
     return [m.name,m.phone,m.level,m.cardNo||"",m.cardStatus||"正常",
      m.source||"未填来源",storeName(m.storeId||S.currentStoreId),
      m.joinedAt||"",String(m.birthday||"").slice(-5),
      m.balance||0,m.giftBalance||0,m.points||0,m.totalSpent||0,
      lastOf(m)||"",(m.tags||[]).join("、")]});
   return {cols:["姓名","手机号","等级","会员卡号","卡状态","来源",
     "门店","开卡日期","生日","储值余额","赠送余额","积分",
     "累计消费","最近消费","标签"],rows:rows,
    total:["合计",ms.length+" 人","","","","","","","",
     balTotal,giftBal,ptsTotal,
     ms.reduce(function(a,m){return a+(m.totalSpent||0)},0),"",""],
    note:ms.length>500?"最多显示500人，合计为全部筛选会员。":null}}
  if(sub==="会员交易报表"){
   var sorted=mbills.slice().sort(function(a,b){
    return (b.date+b.time)<(a.date+a.time)?-1:1});
   var ctxName={table:"堂食",fast:"快餐/自提",hold:"挂单"};
   var rows=sorted.slice(0,500).map(function(b){
    var mem=byPhone[b.memberPhone];
    return [b.date,b.time||"",b.id,b.memberName||"",b.memberPhone,
     mem?mem.level:"",b.paid||0,b.method||"",
     ctxName[b.ctx||"table"]||b.ctx||"堂食",
     (b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.discAmt||0),
     b.balUsed||0,b.pointsAmt||0]});
   return {cols:["日期","时间","账单号","会员","手机号","等级",
     "消费金额","支付方式","渠道","优惠抵扣","储值抵扣","积分抵扣"],
    rows:rows,
    total:["合计","","",mbills.length+" 单","","",mAmt,"","",
     mbills.reduce(function(a,b){return a+(b.coupon||0)+(b.promoOff||0)
      +(b.memberPromoOff||0)+(b.discAmt||0)},0),
     mbills.reduce(function(a,b){return a+(b.balUsed||0)},0),
     mbills.reduce(function(a,b){return a+(b.pointsAmt||0)},0)],
    note:mbills.length>500?"最多显示500单，合计为筛选范围全部会员交易。":null}}
  if(sub==="复购分析"){
   var m={},dates={};
   mbills.forEach(function(b){
    m[b.memberPhone]=(m[b.memberPhone]||0)+1;
    if(!dates[b.memberPhone])dates[b.memberPhone]=[];
    if(dates[b.memberPhone].indexOf(b.date)<0)
     dates[b.memberPhone].push(b.date)});
   var phones=Object.keys(m);
   var buckets=[["消费1次",1,1],["消费2次",2,2],["消费3-5次",3,5],
    ["消费6次以上",6,9999]];
   var amtOf={};
   mbills.forEach(function(b){
    amtOf[b.memberPhone]=(amtOf[b.memberPhone]||0)+(b.paid||0)});
   var rows=buckets.map(function(bk){
    var ps=phones.filter(function(p){
     return m[p]>=bk[1]&&m[p]<=bk[2]});
    return [bk[0],ps.length,phones.length?ps.length/phones.length*100:0,
     ps.reduce(function(a,p){return a+(amtOf[p]||0)},0)]});
   var gaps=[];
   phones.forEach(function(p){
    var ds=dates[p].slice().sort();
    for(var i=1;i<ds.length;i++)
     gaps.push(Math.floor((new Date(ds[i]+"T00:00:00")
      -new Date(ds[i-1]+"T00:00:00"))/86400000))});
   var repeatN=phones.filter(function(p){return m[p]>=2}).length;
   return {cols:["复购分层","会员数","占比","消费金额"],rows:rows,
    total:["合计",phones.length,100,mAmt],
    note:"复购率 "+(phones.length?(repeatN/phones.length*100).toFixed(1):0)
     +"% · 人均消费 "+(phones.length?(mbills.length/phones.length).toFixed(1):0)
     +" 次 · 平均到店间隔 "
     +(gaps.length?(gaps.reduce(function(a,g){return a+g},0)/gaps.length).toFixed(1):"—")
     +" 天"}}
  if(sub==="会员储值报表"){
   function row(label,types,sign){
    var l=ledOf(types);
    return [label,l.length,sign*sumAmt(l)]}
   var rows=[
    row("充值",["储值"],1),
    row("充值赠送",["储值赠送"],1),
    row("其他赠送余额",["入会赠送","活动赠余额","开卡礼余额","储值返现"],1),
    row("储值消费",["储值消费"],-1),
    row("储值调整净额",["储值调整"],1),
    row("权益卡退款到余额",["权益卡退款"],1),
    ["期末余额合计",ms.filter(function(m){
      return (m.balance||0)>0}).length,balTotal],
    ["其中赠送余额","",giftBal],
    ["其中本金余额","",balTotal-giftBal]];
   return {cols:["项目","笔数/人数","金额"],rows:rows,total:null,
    note:"本金/赠送分开统计"}}
  if(sub==="积分报表"){
   var inL=led.filter(function(x){return (x.points||0)>0});
   var outL=led.filter(function(x){return (x.points||0)<0});
   function prow(label,types){
    var l=ledOf(types);return [label,l.length,Math.abs(sumPts(l))]}
   var known=["消费积分","活动赠积分","活动积分","开卡礼积分",
    "入会积分","积分兑换","积分兑券","集点兑券","积分抵扣",
    "积分过期","积分调整"];
   var otherOut=outL.filter(function(x){
    return known.indexOf(x.type)<0});
   var rows=[
    ["发放积分合计",inL.length,sumPts(inL)],
    prow("消费得积分",["消费积分"]),
    prow("活动/开卡/入会赠积分",
     ["活动赠积分","活动积分","开卡礼积分","入会积分"]),
    ["消耗积分合计",outL.length,-sumPts(outL)],
    prow("积分兑换",["积分兑换"]),
    prow("积分兑券",["积分兑券","集点兑券"]),
    prow("积分抵扣",["积分抵扣"]),
    prow("积分过期",["积分过期"]),
    ["其他消耗",otherOut.length,-sumPts(otherOut)],
    ["净增积分","",sumPts(inL)+sumPts(outL)],
    ["积分结余合计",ms.filter(function(m){
      return (m.points||0)>0}).length,ptsTotal]];
   return {cols:["项目","笔数/人数","积分"],rows:rows,total:null,
    note:"结余为当前积分合计。"}}
  if(sub==="等级分布"){
   var m={};
   S.members.filter(inStoreM).forEach(function(x){
    if(!m[x.level])m[x.level]={n:0,bal:0,pts:0,spent:0};
    m[x.level].n++;m[x.level].bal+=x.balance||0;
    m[x.level].pts+=x.points||0;m[x.level].spent+=x.totalSpent||0});
   var tot=S.members.filter(inStoreM).length;
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,tot?m[k].n/tot*100:0,m[k].bal,m[k].pts,m[k].spent]});
   return {cols:["会员等级","人数","占比","储值余额","积分合计","累计消费"],
    rows:rows,total:["合计",tot,100,
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0)]}}
  if(sub==="升降级记录"){
   var l=ledOf(["升级","等级降级","等级重算","等级调整"]);
   var rows=l.slice(0,500).map(function(x){
    return [x.time,x.name||"",x.phone||"",x.type,x.note||""]});
   return {cols:["时间","会员","手机号","类型","变化"],rows:rows,
    total:["合计",l.length+" 条","","",""],
    note:l.length>500?"最多显示500条。":null}}
  if(sub==="优惠券报表"){
   var m={};
   (S.coupons||[]).forEach(function(c){
    var k=c.type||"满减券";
    if(!m[k])m[k]={issued:0,used:0,expired:0,unused:0,amt:0}});
   ms.forEach(function(mem){
    (mem.coupons||[]).forEach(function(c){
     var k=c.type||"满减券";
     if(!m[k])m[k]={issued:0,used:0,expired:0,unused:0,amt:0};
     if(c.issuedAt&&repInRange(String(c.issuedAt).slice(0,10)))
      m[k].issued++;
     if(c.used&&c.usedAt
      &&repInRange(String(c.usedAt).slice(0,10))){
      m[k].used++;m[k].amt+=c.amount||0}
     if(!c.used&&c.expireAt&&c.expireAt<localToday())m[k].expired++;
     else if(!c.used)m[k].unused++})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].issued,m[k].used,
     m[k].issued?m[k].used/m[k].issued*100:0,
     m[k].expired,m[k].unused,m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]});
   return {cols:["券类型","期内发放","期内核销","核销率",
     "过期未用","未用可用","核销抵扣金额"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[1]},0)
      ?rows.reduce(function(a,r){return a+r[2]},0)
       /rows.reduce(function(a,r){return a+r[1]},0)*100:0,
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0)]}}
  if(sub==="会员活动效果"){
   var rows=(S.memberPromos||[]).map(function(p){
    var people=ms.filter(function(m){
     return ((m.promoCounts||{})[p.id]||0)>0}).length;
    return [p.name,p.type,p.level||"全部会员",p.on?"已启用":"已关闭",
     p.used||0,people,p.offTotal||0,p.revenue||0]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["活动","类型","适用等级","状态","参与次数",
     "参与会员","抵扣/赠送金额","带动营收"],rows:rows,
    total:["合计","","","",rows.reduce(function(a,r){return a+r[4]},0),
     "",rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0)],
    note:"活动累计数"}}
  if(sub==="权益卡礼品卡"){
   var m={};
   ms.forEach(function(mem){
    (mem.cards||[]).forEach(function(c){
     var k=c.kind||"权益卡";
     if(!m[k])m[k]={n:0,sold:0,soldAmt:0,left:0,usedN:0,
      expired:0,soon:0,off:0};
     m[k].n++;m[k].left+=c.usesLeft||0;
     if(c.totalUses)m[k].usedN+=Math.max(0,c.totalUses-(c.usesLeft||0));
     var bought=c.boughtAt||c.createdAt||"";
     if(bought&&repInRange(String(bought).slice(0,10))){
      m[k].sold++;m[k].soldAmt+=c.price||0}
     if(c.expireAt&&c.expireAt<localToday()&&(c.usesLeft||0)>0)
      m[k].expired++;
     else if(c.expireAt&&daysSince(c.expireAt)>=-30
      &&(c.usesLeft||0)>0)m[k].soon++;
     if(c.status==="冻结"||c.status==="已退款"||c.status==="注销")
      m[k].off++})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].sold,m[k].soldAmt,m[k].usedN,m[k].left,
     m[k].soon,m[k].expired,m[k].off]})
    .sort(function(a,b){return b[1]-a[1]});
   return {cols:["卡种","持卡数","期内售卡","售卡金额","已用次数",
     "剩余次数","30天内到期","已过期未用","冻结/退款/注销"],
    rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0),
     rows.reduce(function(a,r){return a+r[8]},0)]}}
  if(sub==="跨店券结算"){
   var m={};
   (S.members||[]).forEach(function(mem){
    if(lvF!=="全部"&&mem.level!==lvF)return;
    var home=mem.storeId||S.currentStoreId;
    (mem.coupons||[]).forEach(function(c){
     if(!c.used||!c.usedAt
      ||!repInRange(String(c.usedAt).slice(0,10)))return;
     var usedStore=c.usedStoreId||home;
     if(storeF!=="all"&&storeF!=="current"
      &&home!==storeF&&usedStore!==storeF)return;
     var k=home+"|"+usedStore;
     if(!m[k])m[k]={home:home,usedStore:usedStore,n:0,amt:0,
      cross:0,crossAmt:0};
     var amt=c.usedAmt!=null?c.usedAmt:(c.amount||0);
     m[k].n++;m[k].amt+=amt;
     if(usedStore!==home){
      m[k].cross++;m[k].crossAmt+=amt}})});
   var rows=Object.keys(m).sort().map(function(k){
    var x=m[k];
    return [storeName(x.home),storeName(x.usedStore),x.n,x.amt,
     x.cross,x.crossAmt,
     x.cross?"跨店核销，待门店间结算":"本店券本店核销"]});
   var cardLed=ledOf(["权益卡核销"]);
   return {cols:["发券门店（会员归属）","核销门店","核销张数",
     "核销抵扣金额","其中跨店张数","跨店抵扣金额","结算"],rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),""],
    note:""
     +"期内权益卡核销 "+cardLed.length+" 次，抵扣 "
     +money(Math.abs(sumAmt(cardLed)))
     +" · 门店间结算需云端对账"}}
  if(sub==="RFM分群"){
   var segs=(typeof MEM_SEGMENTS!=="undefined")?MEM_SEGMENTS
    :["重要价值","重要保持","重要发展","一般会员","新客","沉睡会员","流失预警"];
   var amtByPhone={};
   mbills.forEach(function(b){
    amtByPhone[b.memberPhone]=(amtByPhone[b.memberPhone]||0)+(b.paid||0)});
   var rows=segs.map(function(sg){
    var sm=ms.filter(function(m){
     return typeof memSegment==="function"&&memSegment(m)===sg});
    var ds=sm.map(function(m){
     return daysSince(lastOf(m)||m.joinedAt)})
     .filter(function(d){return d<9999});
    return [sg,sm.length,ms.length?sm.length/ms.length*100:0,
     sm.reduce(function(a,m){return a+(m.totalSpent||0)},0),
     sm.reduce(function(a,m){return a+(amtByPhone[m.phone]||0)},0),
     sm.reduce(function(a,m){return a+(m.balance||0)},0),
     ds.length?Math.round(ds.reduce(function(a,d){
      return a+Math.min(d,365)},0)/ds.length):0]});
   return {cols:["分群","人数","占比","累计消费","期内消费",
     "储值余额","平均未到店天数"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),100,
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),""]}}
  if(sub==="标签人群"){
   var m={};
   var amtByPhone2={};
   mbills.forEach(function(b){
    amtByPhone2[b.memberPhone]=(amtByPhone2[b.memberPhone]||0)+(b.paid||0)});
   ms.forEach(function(mem){
    var tags=(typeof memAutoTags==="function")?memAutoTags(mem):(mem.tags||[]);
    tags.forEach(function(t){
     if(!m[t])m[t]={n:0,spent:0,bal:0,amt:0};
     m[t].n++;m[t].spent+=mem.totalSpent||0;
     m[t].bal+=mem.balance||0;m[t].amt+=amtByPhone2[mem.phone]||0})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,ms.length?m[k].n/ms.length*100:0,
     m[k].spent,m[k].bal,m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]});
   return {cols:["标签","人数","占比","累计消费","储值余额",
     "期内消费"],rows:rows,total:null,
    note:"一人多标签 · 不可相加"}}
  if(sub==="生日会员"){
   var mm=localToday().slice(5,7);
   var rows=ms.filter(function(m){
    return String(m.birthday||"").slice(5,7)===mm
     ||String(m.birthday||"").slice(0,2)===mm})
    .sort(function(a,b){
     return String(a.birthday).slice(-5)<String(b.birthday).slice(-5)?-1:1})
    .map(function(m){
     return [m.name,m.phone,m.level,String(m.birthday||"").slice(-5),
      m.balance||0,m.points||0,lastOf(m)||""]});
   return {cols:["会员","手机号","等级","生日","储值余额","积分",
     "最近消费"],rows:rows,
    total:["合计",rows.length+" 人","","",
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),""],
    note:"本月生日会员。"}}
  if(sub==="储值积分流水"){
   var rows=led.slice(0,200).map(function(x){
    return [x.time,x.name||"",x.phone||"",x.type,x.amount||0,
     x.points||0,x.balanceAfter==null?"":x.balanceAfter,x.note||""]});
   return {cols:["时间","会员","手机号","类型","金额","积分变动",
     "余额","备注"],rows:rows,
    total:["合计","","","",sumAmt(led),sumPts(led),"",""],
    note:"最多200条"}}
  return {cols:["项目","数值"],rows:[],total:null}
 return {cols:["项目","数值"],rows:[],total:null}
}
function repStockTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var led=(S.stockLedger||[]).filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))});
  if(sub==="进销存汇总"||sub==="采购入库"||sub==="出库损耗"){
   var m={};
   led.forEach(function(x){
    if(sub==="采购入库"&&!/入库/.test(x.type||""))return;
    if(sub==="出库损耗"&&!/出库|损耗|领用/.test(x.type||""))return;
    var k=x.name||"未命名";
    if(!m[k])m[k]={inn:0,out:0,loss:0,amt:0};
    var q=x.qty||0;
    if(/损耗|报废/.test(x.type||"")&&q<0)m[k].loss+=-q;
    else if(q>0)m[k].inn+=q;
    else if(q<0)m[k].out+=-q;
    m[k].amt+=Math.abs(x.amt||0)});
   var rows=Object.keys(m).map(function(k){
    var inv=S.inventory.filter(function(i){return i.name===k})[0];
    return [k,inv?inv.cat:"",inv?inv.unit:"",m[k].inn,m[k].out,
     m[k].loss,inv?inv.qty:0,inv?inv.cost||0:0,
     inv?(inv.qty||0)*(inv.cost||0):0,m[k].amt]})
    .sort(function(a,b){return b[9]-a[9]});
   return {cols:["原料","分类","单位","入库数量","出库数量","损耗数量",
     "当前库存","成本价","库存金额","流水金额"],rows:rows,
    total:["合计","","",rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),"","",
     rows.reduce(function(a,r){return a+r[8]},0),
     rows.reduce(function(a,r){return a+r[9]},0)]}}

  if(sub==="库存总览")sub="原料库存";
  if(sub==="入库明细"||sub==="出库明细"||sub==="领料明细"||sub==="损耗报废"){
   var re=sub==="入库明细"?/入库/:sub==="领料明细"?/领料|领用/
    :sub==="损耗报废"?/损耗|报废/:/出库|领料|领用|损耗/;
   var rows=led.filter(function(x){return re.test(x.type||"")})
    .map(function(x){return [x.time||"",x.type||"",x.name||"",
     Math.abs(x.qty||0),x.unit||"",Math.abs(x.amt||0),x.warehouse||"",
     x.by||x.operator||"",x.note||""]});
   return {cols:["时间","类型","原料","数量","单位","金额","仓库","经办人","备注"],
    rows:rows,total:["累计","","",rows.reduce(function(a,r){return a+r[3]},0),
     "",rows.reduce(function(a,r){return a+r[5]},0),"","",""]}}
  if(sub==="盘点盈亏"){
   var rows=led.filter(function(x){return /盘点|盘盈|盘亏/.test(x.type||"")})
    .map(function(x){return [x.time||"",x.name||"",x.qty||0,
     Math.abs(x.amt||0),x.type||"",x.note||""]});
   return {cols:["时间","原料","盈亏数量","盈亏金额","类型","备注"],rows:rows,
    total:["累计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),"",""],
    note:rows.length?"":"本期暂无盘点流水，做一次盘点后这里显示盈亏。"}}
  if(sub==="原料消耗排行"){
   var m2={};
   led.filter(function(x){return /出库|领料|领用|消耗/.test(x.type||"")})
    .forEach(function(x){var k=x.name||"未命名";
     if(!m2[k])m2[k]={qty:0,amt:0};
     m2[k].qty+=Math.abs(x.qty||0);m2[k].amt+=Math.abs(x.amt||0)});
   var rows=Object.keys(m2).map(function(k){
     var inv=S.inventory.filter(function(i){return i.name===k})[0];
     return [k,inv?inv.cat||"":"",inv?inv.unit||"":"",m2[k].qty,m2[k].amt]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["原料","分类","单位","消耗数量","消耗金额"],rows:rows,
    total:["累计","","",rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0)]}}
  if(sub==="低库存预警"){
   var rows=S.inventory.filter(function(i){return (i.qty||0)<=(i.warn||0)})
    .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
     i.warn||0,Math.max(0,(i.warn||0)*2-(i.qty||0)),i.supplier||""]})
    .sort(function(a,b){return a[3]-b[3]});
   return {cols:["原料","分类","单位","当前库存","安全库存","建议补货","供应商"],
    rows:rows,total:["累计","","","",rows.length+" 项需补货","",""]}}
  if(sub==="临期批次"){
   var rows=S.inventory.filter(function(i){
     return typeof stockExpireDays==="function"
      &&stockExpireDays(i)<=(S.stockRules?S.stockRules.expireDays:7)})
    .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
     i.expire||"",typeof stockExpireDays==="function"?stockExpireDays(i):"",
     (i.qty||0)*(i.cost||0)]})
    .sort(function(a,b){return a[5]-b[5]});
   return {cols:["原料","分类","单位","库存数量","效期","剩余天数","库存金额"],
    rows:rows,total:["累计","","",rows.reduce(function(a,r){return a+r[3]},0),
     "","",rows.reduce(function(a,r){return a+r[6]},0)]}}
  if(sub==="供应商对账"||sub==="采购汇总"){
   var pos=(S.purchaseOrders||[]).filter(function(x){
    return repInRange(String(x.createdAt||x.date||x.time||"").slice(0,10))});
   if(sub==="采购汇总"){
    var rows=pos.map(function(x){return [String(x.createdAt||x.date||x.time||"").slice(0,10),x.no||x.id||"",
      x.supplier||"",x.status||"",x.payStatus||"",
      typeof poReceivedAmount==="function"?poReceivedAmount(x):(x.amount||0)]});
    return {cols:["日期","采购单号","供应商","状态","付款状态","采购金额"],
     rows:rows,total:["累计","","","","",rows.reduce(function(a,r){
       return a+r[5]},0)]}}
   var m3={};
   pos.forEach(function(x){var k=x.supplier||"未记录供应商";
    if(!m3[k])m3[k]={n:0,amt:0,paid:0};
    m3[k].n++;var a=typeof poReceivedAmount==="function"
     ?poReceivedAmount(x):(x.amount||0);
    m3[k].amt+=a;m3[k].paid+=x.payAmt!=null?x.payAmt
     :(x.payStatus==="已付"?a:0)});
   var rows=Object.keys(m3).map(function(k){
     return [k,m3[k].n,m3[k].amt,m3[k].paid,m3[k].amt-m3[k].paid]})
    .sort(function(a,b){return b[2]-a[2]});
   return {cols:["供应商","采购单数","采购金额","已付金额","未付金额"],rows:rows,
    total:["累计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0)]}}
  if(sub==="月结报表"){
   var mc=(S.stockCloses||S.monthCloses||S.stockMonthCloses||[]);
   var rows=mc.map(function(x){return [x.period||x.month||x.date||"",
     x.status||"已月结",x.inAmt||0,x.outAmt||0,x.lossAmt||0,
     x.closing!=null?x.closing:(x.endVal||0)]});
   if(!rows.length){
    var inA=led.filter(function(x){return /入库/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
    var outA=led.filter(function(x){return /出库|领料/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
    var lossA=led.filter(function(x){return /损耗/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
    var endV=S.inventory.reduce(function(a,i){
     return a+(i.qty||0)*(i.cost||0)},0);
    rows=[[repRangeLabel(),"本期测算（未月结锁定）",inA,outA,lossA,endV]]}
   return {cols:["月份/期间","状态","入库金额","出库金额","损耗金额","期末库存金额"],
    rows:rows,total:["累计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0)]}}
  if(sub==="原料库存"){
   var rows=S.inventory.map(function(i){
    return [i.name,i.cat||"",i.unit||"",i.warehouse||"",i.qty||0,
     i.warn||0,i.cost||0,(i.qty||0)*(i.cost||0),i.supplier||"",
     i.expire||"",(i.qty||0)<=(i.warn||0)?"需补货":"正常"]})
    .sort(function(a,b){return b[7]-a[7]});
   return {cols:["原料","分类","单位","仓库","库存数量","安全库存",
     "成本价","库存金额","供应商","批次效期","状态"],rows:rows,
    total:["合计","","","","","","",rows.reduce(function(a,r){
      return a+r[7]},0),"","",""]}}
  if(sub==="菜品成本毛利"){
   var ds=repDishAgg(cur);
   var rows=ds.map(function(d){
    return [d.name,d.cat,d.qty,d.rev,d.cost,d.rev-d.cost,
     d.rev?(d.rev-d.cost)/d.rev*100:0]})
    .sort(function(a,b){return b[5]-a[5]});
   return {cols:["菜品","分类","销量","销售额","成本金额","毛利金额","毛利率"],
    rows:rows,total:["合计","",rows.reduce(function(a,r){
      return a+r[2]},0),rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),0]}}
  if(sub==="供应商采购"){
   var m={};
   led.filter(function(x){return /入库/.test(x.type||"")})
    .forEach(function(x){
     var inv=S.inventory.filter(function(i){return i.name===x.name})[0];
     var k=(inv&&inv.supplier)||x.supplier||"未记录供应商";
     if(!m[k])m[k]={n:0,qty:0,amt:0};
     m[k].n++;m[k].qty+=Math.abs(x.qty||0);
     m[k].amt+=Math.abs(x.amt||0)});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].qty,m[k].amt]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["供应商","入库单次","入库数量","采购金额"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0)]}}
  return stkRepExtra(sub,led,cur);
 return {cols:["项目","数值"],rows:[],total:null}
}
function repFinanceTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var ds=repDishAgg(cur);
  var itemRev=ds.reduce(function(a,d){return a+d.rev},0);
  var itemCost=ds.reduce(function(a,d){return a+d.cost},0);
  var led=(S.stockLedger||[]).filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))});
  var lossAmt=led.filter(function(x){return x.type==="损耗"})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  var purchAmt=led.filter(function(x){return /入库/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  if(sub==="利润表"){
   var _credNew=cur.reduce(function(a,b){return a+creditAmtOf(b)},0);
   var rows=[["菜品原价销售额",itemRev,itemRev?100:0],
    ["挂账新增（应收，不计实收）",_credNew,itemRev?_credNew/itemRev*100:0],
    ["会员余额消费",cur.reduce(function(a,b){return a+(b.balUsed||0)},0),0],
    ["食材成本",itemCost,itemRev?itemCost/itemRev*100:0],
    ["毛利（原价−成本）",itemRev-itemCost,
     itemRev?(itemRev-itemCost)/itemRev*100:0],
    ["优惠等差额（实收−原价）",rev-itemRev,itemRev?(rev-itemRev)/itemRev*100:0],
    ["实收营业额",rev,itemRev?rev/itemRev*100:0],
    ["库存损耗",lossAmt,itemRev?lossAmt/itemRev*100:0],
    ["利润测算（实收−成本−损耗）",rev-itemCost-lossAmt,
     itemRev?(rev-itemCost-lossAmt)/itemRev*100:0]];
   return {cols:["科目","金额","占原价销售额占比"],rows:rows,total:false,
    note:"实收不含挂账未收；利润测算未含房租、人工、水电"}}
  if(sub==="现金流量表"||sub==="现金流"){
   /* 收款按退款前毛额分类、退款单列扣减, 净额=实收不重复扣:
      部分退 comboPays 已缩减为净额+refundPays=毛额; 整单退 comboPays
      可能已清或保留净额, 毛额以 refundPays 为准。组合支付按 comboPays
      拆现金/线上(同交班口径), 挂账分项是应收不计收款。 */
   var _cfRefundOf=function(b){
    if(b.voided)return 0; /* 作废单整单排除, 不进收款也不进退款科目 */
    if((b.refundAmt||0)>0)return b.refundAmt;
    if((b.voidedAmt||0)>0)return b.voidedAmt;
    if(Array.isArray(b.refundPays)&&b.refundPays.length)
     return b.refundPays.filter(function(x){return !isCreditMethod(x.method)})
      .reduce(function(a,x){return a+(x.amount||0)},0);
    return 0};
   var cashIn=0,onlineIn=0,refundTotal=0;
   var _cfAdd=function(method,amt){
    if(!(amt>0)||isCreditMethod(method))return;
    if(method==="现金")cashIn+=amt;
    else if(/微信|支付宝|云闪付|刷卡/.test(method||""))onlineIn+=amt};
   cur.forEach(function(b){
    var _rf=_cfRefundOf(b);refundTotal+=_rf;
    if(Array.isArray(b.comboPays)&&b.comboPays.length||Array.isArray(b.refundPays)&&b.refundPays.length&&b.method==="组合支付"){
     if(b.voided){
      var _src=(Array.isArray(b.refundPays)&&b.refundPays.length)?b.refundPays:b.comboPays;
      (_src||[]).forEach(function(cp){_cfAdd(cp.method,cp.amount||0)})}
     else{
      (b.comboPays||[]).forEach(function(cp){_cfAdd(cp.method,cp.amount||0)});
      (b.refundPays||[]).forEach(function(cp){_cfAdd(cp.method,cp.amount||0)})}}
    else _cfAdd(b.method,Math.max(0,(b.paid||0)+_rf
     -(b.method==="会员余额"?0:(b.balUsed||0))));});
   /* 挂账还款是真收款: 按还款方式进现金/线上收款(与交班现金同口径),
      实收基数也要含还款, 否则 otherIn 反扣、净现金流漏还款额 */
   var _cfRepay=0;
   (S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    _cfRepay+=r.amount||0;_cfAdd(r.method,r.amount||0)});
   cashIn=Math.round(cashIn*100)/100;onlineIn=Math.round(onlineIn*100)/100;
   refundTotal=Math.round(refundTotal*100)/100;
   var otherIn=Math.round((rev+_cfRepay+refundTotal-cashIn-onlineIn)*100)/100;
   var rows=[["现金收款",cashIn],["线上/刷卡收款",onlineIn],
    ["会员余额/挂账/免单等",otherIn],
    ["会员储值充值",allMemberLedger().filter(function(x){
      return repInRange(String(x.time||"").slice(0,10))
       &&(x.type==="储值"||x.type==="开卡费")})
     .reduce(function(a,x){return a+(x.amount||0)},0)],
    ["采购入库支出",-purchAmt],["损耗金额",-lossAmt],
    ["退款金额",-refundTotal]]
    .map(function(r){return [r[0],r[1]]});
   return {cols:["现金流科目","金额"],rows:rows,
    total:["净现金流测算",rows.reduce(function(a,r){
      return a+r[1]},0)],
    note:"挂账还款已按收款方式计入现金/线上收款，与交班现金同口径；会员余额消费在「会员余额/挂账/免单等」行（充值时不计营业额、消费时计）。"}}
  if(sub==="支付对账"||sub==="支付汇总"){
   var _pm={};cur.forEach(function(b){
    var _balRem=Math.max(0,(b.balUsed||0)-(b._rbBal||0));
    if(b.method==="组合支付"&&Array.isArray(b.comboPays)&&b.comboPays.length){
     b.comboPays.forEach(function(cp){
      if(isCreditMethod(cp.method))return; /* 挂账单列应收 */
      if(cp.method==="会员余额"&&_balRem>0)return; /* 余额行单列防重复 */
      var k2=cp.method||"其他";
      if(!_pm[k2])_pm[k2]={n:0,amt:0};_pm[k2].n++;_pm[k2].amt+=cp.amount||0})}
    else if(b.method!=="会员余额"&&((b.paid||0)>0||!(b.balUsed>0))){
     var k=b.method||"其他";
     if(!_pm[k])_pm[k]={n:0,amt:0};_pm[k].n++;
     /* paid 含余额: 方式行剔余额, 余额行单列, 合计=实收不重不漏;
        组合支付 comboPays 本就是现金部分, paid 含余额同样剔 */
     _pm[k].amt+=Math.max(0,(b.paid||0)-_balRem)}
    if(_balRem>0){if(!_pm["会员余额"])_pm["会员余额"]={n:0,amt:0};
     _pm["会员余额"].n++;_pm["会员余额"].amt+=_balRem}
    if((b.pointsAmt||0)>0){if(!_pm["积分抵扣"])_pm["积分抵扣"]={n:0,amt:0};
     _pm["积分抵扣"].n++;_pm["积分抵扣"].amt+=b.pointsAmt}
    if(creditAmtOf(b)>0){if(!_pm["挂账新增（应收）"])_pm["挂账新增（应收）"]={n:0,amt:0};
     _pm["挂账新增（应收）"].n++;_pm["挂账新增（应收）"].amt+=creditAmtOf(b)}});
   /* 挂账还款是真收款:按还款方式计入支付汇总(与现金流/dayStats实收同口径) */
   var _psRepayN=0,_psRepayAmt=0;
   (S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    if(dataPayF&&r.method!==dataPayF)return;
    if(dataCtxF){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
     if(((_ob&&_ob.ctx)||"table")!==dataCtxF)return}
    var k=r.method||"其他";
    if(!_pm[k])_pm[k]={n:0,amt:0};_pm[k].n++;_pm[k].amt+=r.amount||0;
    _psRepayN++;_psRepayAmt+=r.amount||0});
   var _st=allMemberLedger().filter(function(x){
     return repInRange(String(x.time||"").slice(0,10))
      &&(x.type==="储值"||x.type==="开卡费")&&(x.amount||0)>0});
   if(_st.length)_pm["储值/开卡收取（不计营业额）"]={n:_st.length,
    amt:_st.reduce(function(a,x){return a+(x.amount||0)},0)};
   var _rows=Object.keys(_pm).map(function(k){return [k,_pm[k].n,
     Math.round(_pm[k].amt*100)/100]}).sort(function(a,b){return b[2]-a[2]});
   return {cols:["支付方式","单数","金额"],rows:_rows,
    total:["实收合计（含会员余额消费与挂账还款，不含积分/挂账新增/储值充值）",
     cur.length+_psRepayN,Math.round((rev+_psRepayAmt)*100)/100],
    note:"支付汇总（非平台对账）：真支付未接通。会员余额消费计入实收单列（充值时不计营业额）；挂账还款按还款方式计入实收，与现金流同口径；积分/挂账新增/储值充值单列，不进实收合计。"}}
  if(sub==="应收挂账"){
   creditNormalizeBills();
   var _cb=(S.bills||[]).filter(function(b){
     return !b.voided&&creditAmtOf(b)>0});
   var rows=_cb.map(function(b){var _od=creditOverdueDays(b);
     return [b.id,b.date,b.label,b.sign||"",
     b.method,creditAmtOf(b),b.creditPaid||0,creditOwedOf(b),
     creditDueOf(b)||"—",_od>0?"逾期"+_od+"天":"未逾期",
     b.creditSettled?"已结清":"未结清"]});
   var _reps=(S.creditPayments||[]).filter(function(r){
     return repInRange(r.bizDate||r.date)});
   return {cols:["单号","日期","桌台","签单单位","结账方式","挂账金额","已还款","未结清应收","还款日","逾期","状态"],
    rows:rows,total:["合计","","","","",
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0),"","",""],
    note:"挂账是应收不计实收；期内还款 "+_reps.length+" 笔 "
     +money(_reps.reduce(function(a,r){return a+(r.amount||0)},0))
     +" 已计入还款日实收。未结清在账单详情点「挂账还款」落账。"}}
  if(sub==="日结交班"){
   var hov=handoversAll().filter(function(x){
    return repInRange(x.date)});
   var dc=(S.dayCloses||[]).filter(function(x){
    return repInRange(x.date)});
   var hovF=hov.filter(isFormalHandover);
   var rows=hov.map(function(x){return [x.date,x.time||"",
     (x.from||"")+" → "+(x.to||""),x.orders||0,x.dinePaid!=null?x.dinePaid:"",x.fastPaid!=null?x.fastPaid:"",x.paid||0,
     x.cashAmt||0,x.diff||0,isFormalHandover(x)?"交班":"只保存记录（未交班）"]})
    .concat(dc.map(function(x){var sn=x.snapshot||{};var ch=sn.channels||{};
     var _dd=dayCloseDiff(x.date);
     return [x.date,"","",sn.orders||0,ch.dine?ch.dine.paid:"",ch.fast?ch.fast.paid:"",
     sn.paid||0,sn.cashAmt||0,"",_dd?"日结锁定（⚠与重算差 "
      +(_dd.diffPaid>0?"+":"")+money(_dd.diffPaid)+"）"
      :(x.adjustedAt?"日结锁定（快照已同步）":"日结锁定")]}));
   return {cols:["日期","时间","交班人","订单数","堂食实收","快餐实收","合计实收","现金金额",
     "现金差额","类型"],rows:rows,
    total:["合计","","",hovF.reduce(function(a,x){
      return a+(x.orders||0)},0),hovF.reduce(function(a,x){
      return a+(x.dinePaid||0)},0),hovF.reduce(function(a,x){
      return a+(x.fastPaid||0)},0),hovF.reduce(function(a,x){
      return a+(x.paid||0)},0),hovF.reduce(function(a,x){
      return a+(x.cashAmt||0)},0),hovF.reduce(function(a,x){
      return a+(x.diff||0)},0),""],
    note:lockedDiffNote()+" 合计只计交班行，日结行单列防重复。"}}

  var _sum=function(list,f){return list.reduce(function(a,x){return a+f(x)},0)};
  var _ops=(S.ops&&S.ops.cfg)||{};
  if(sub==="应付账款"){
   var rows=supplierRecon().filter(function(r){
     return r.bought>0||r.pending>0||r.refundDue>0})
    .map(function(r){return [r.s.name,r.n,r.bought,r.paid,
     Math.max(0,r.owe),r.refundDue||0,r.pending||0]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["供应商","到货单数","应付金额","已付","未付","待供应商退款","待到货单"],rows:rows,
    total:["合计",_sum(rows,function(r){return r[1]}),
     _sum(rows,function(r){return r[2]}),_sum(rows,function(r){return r[3]}),
     _sum(rows,function(r){return r[4]}),_sum(rows,function(r){return r[5]}),
     _sum(rows,function(r){return r[6]})],
    note:rows.length?"与库存供应商对账同源：应付=已到货实收金额，已付按采购单付款登记，未付=应付−已付（超付转待供应商退款单列）；累计未结清口径，不按筛选期截断。"
     :"暂无已到货采购应付数据。"}}
  if(sub==="费用支出"){
   var _exp=((S.stk2&&S.stk2.expenses)||[]).filter(function(x){
    return repInRange(String(x.date||x.time||"").slice(0,10))});
   var _per=[["采购入库支出（筛选期）",decRound(purchAmt,2)],
    ["库存损耗（筛选期）",decRound(lossAmt,2)],
    ["报销登记（筛选期）",decRound(_sum(_exp,function(x){
      return Math.abs(x.amt||x.amount||0)}),2)]];
   var _perSum=decRound(_sum(_per,function(r){return r[1]}),2);
   var _mon=[["月房租（月度设置，不计入期间合计）",_ops.rent||0],
    ["月人工（月度设置，不计入期间合计）",_ops.labor||0],
    ["月食材成本（月度设置，不计入期间合计）",_ops.food||0],
    ["月其他固定（月度设置，不计入期间合计）",_ops.otherFixed||0]];
   var _monSum=decRound(_sum(_mon,function(r){return r[1]}),2);
   var rows=_per.concat([["期间支出小计（筛选期）",_perSum]])
    .concat(_mon).concat([["月度固定设置小计（每月）",_monSum]]);
   return {cols:["费用科目（期间口径）","金额"],rows:rows,
    total:["期间支出合计（筛选期）",_perSum],
    note:"合计只含筛选期采购/损耗/报销；月房租/月人工/月食材/月其他是每月设置额，单列小计不与期间支出相加。未填科目为0 · 成本分析里填"}}
  if(sub==="税费汇总"||sub==="发票汇总"){
   var _inv=invoiceReportRecords();
   var _rate=(S.financeExtra&&S.financeExtra.taxRate!=null)?S.financeExtra.taxRate:6;
   if(sub==="发票汇总"){
    var rows=_inv.map(function(r){return [r.billId,r.date,r.type,r.title||"",
     r.taxNo||"",r.amount||0,r.taxAmt||0,r.status||"",r.invoiceNo||"—"]});
    return {cols:["单号","日期","类型","发票抬头","税号","开票金额","税额","状态","发票号"],rows:rows,
     total:["合计（净额）","","","","",_sum(rows,function(r){return r[5]}),
      _sum(rows,function(r){return r[6]}),"",""],
     note:rows.length?"一单一发票 · 红冲为负数":"期内暂无发票记录"}}
   var _amt=_sum(_inv,function(r){return r.amount||0});
   var _tax=_sum(_inv,function(r){return r.taxAmt||0});
   return {cols:["科目","金额"],rows:[["期内实收营业额",rev],
    ["已开票金额",_amt],["未开票金额",rev-_amt],
    ["税率（设置）",_rate+"%"],["已开票销项税测算",Math.round(_tax*100)/100]],
    total:false,note:"税额为测算 · 以申报为准"}}
  if(sub==="工资成本"){
   var _piece=((S.gap&&S.gap.piece)||[]);
   var rows=[["月人工（成本三条线设置）",_ops.labor||0],
    ["员工人数（成本三条线设置）",_ops.staff||0],
    ["人均月人工",_ops.staff?Math.round((_ops.labor||0)/_ops.staff*100)/100:0],
    ["计件薪酬登记合计",_sum(_piece,function(x){return (x.qty||0)*(x.rate||0)})],
    ["人工占实收占比",rev?(_ops.labor||0)/rev*100:0]];
   return {cols:["科目","数值"],rows:rows,total:false,
    note:(_ops.labor?"":"月人工未填 · 暂无工资成本；")
     +"考勤工资见人员报表"}}
  if(sub==="食材成本率"||sub==="毛利分析"||sub==="收入构成"){
   var _cm={};
   ds.forEach(function(d){var k=d.cat||"其他";
    if(!_cm[k])_cm[k]={qty:0,rev:0,cost:0};
    _cm[k].qty+=d.qty;_cm[k].rev+=d.rev;_cm[k].cost+=d.cost});
   var rows=Object.keys(_cm).map(function(k){var c=_cm[k];
     return sub==="收入构成"?[k,c.qty,c.rev,itemRev?c.rev/itemRev*100:0]
      :sub==="食材成本率"?[k,c.rev,c.cost,c.rev?c.cost/c.rev*100:0]
      :[k,c.qty,c.rev,c.cost,c.rev-c.cost,c.rev?(c.rev-c.cost)/c.rev*100:0]})
    .sort(function(a,b){return (sub==="食材成本率"?b[1]:b[2])-(sub==="食材成本率"?a[1]:a[2])});
   if(sub==="收入构成")return {cols:["菜品分类","销量","销售额","收入占比"],
    rows:rows,total:["合计",_sum(rows,function(r){return r[1]}),
     _sum(rows,function(r){return r[2]}),100],
    note:rows.length?"":"期内暂无销售数据。"};
   if(sub==="食材成本率")return {cols:["菜品分类","销售额","食材成本","食材成本率"],
    rows:rows,total:["合计",itemRev,itemCost,itemRev?itemCost/itemRev*100:0],
    note:"参考线35%–40%"};
   return {cols:["菜品分类","销量","销售额","成本金额","毛利金额","毛利率"],
    rows:rows,total:["合计",_sum(rows,function(r){return r[1]}),itemRev,itemCost,
     itemRev-itemCost,itemRev?(itemRev-itemCost)/itemRev*100:0],
    note:rows.length?"":"期内暂无销售数据。"}}
  if(sub==="退款汇总"){
   var _rf=cur.filter(function(b){return b.refunded||(b.refundAmt||0)>0});
   var _retN=0,_retAmt=0;
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"){_retN+=i.qty||1;_retAmt+=(i.price||0)*(i.qty||1)}})});
   var rows=_rf.map(function(b){return [b.id,b.date,b.label,b.method||"",
     b.refundAmt||b.paid||0]});
   rows.push(["退菜合计（份数/金额，已含在退款金额内不重复计）","","",_retN,decRound(_retAmt,2)]);
   rows.push(["退单（作废）单数/金额","","",voided.length,
     decRound(_sum(voided,function(b){
       return b.voidedAmt!=null?b.voidedAmt:(b.refundAmt||b.paid||0)}),2)]);
   return {cols:["单号","日期","桌台","支付方式","退款金额"],rows:rows,
    total:["退款合计（不重复计退菜，作废单列）","","","",
     decRound(_sum(_rf,function(b){return b.refundAmt||b.paid||0}),2)],
    note:(_rf.length?"":"期内暂无整单退款；")
     +"退菜金额已含在各单退款金额内，只作明细不加总；作废金额取退单金额单列。"}}
  if(sub==="优惠汇总"){
   var _disc=_sum(cur,function(b){
     return (b.subtotal||0)*(1-(b.discount==null?100:b.discount)/100)});
   var _giftN=0,_giftAmt=0;
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(isGiftItem(i)){_giftN+=i.qty||1;_giftAmt+=(i.price||0)*(i.qty||1)}})});
   var rows=[["整单折扣让利",_disc+_sum(cur,function(b){return b.discAmt||0})],
    ["优惠券抵扣",_sum(cur,function(b){return b.coupon||0})],
    ["活动抵扣",_sum(cur,function(b){return b.promoOff||0})],
    ["会员活动抵扣",_sum(cur,function(b){
      return b.memberPromoOff||b.memberPromoAmt||0})],
    ["会员价让利",_sum(cur,function(b){return b.memberSave||0})],
    ["积分抵扣",_sum(cur,function(b){return b.pointsAmt||0})],
    ["抹零",_sum(cur,function(b){return b.roundOff||0})],
    ["赠菜（"+_giftN+"份）",_giftAmt],
    ["免单金额",_sum(cur.filter(function(b){return /免单/.test(b.method||"")}),
      function(b){return b.subtotal||b.payable||0})]]
    .map(function(r){return [r[0],decRound(r[1],2)]});
   return {cols:["优惠科目","金额"],rows:rows,
    total:["优惠合计",decRound(_sum(rows,function(r){return r[1]}),2)],
    note:"活动抵扣(promoOff)与会员活动分开单列，各行按分四舍五入；赠菜/免单为原价口径，未登记优惠不计。"}}
  if(sub==="储值负债"){
   var _bal=_sum(S.members||[],function(m){return m.balance||0});
   var _gift=_sum(S.members||[],function(m){return m.giftBalance||0});
   var _pts=_sum(S.members||[],function(m){return m.points||0});
   var _cpn=_sum(S.coupons||[],function(c){return (c.stock||0)*(c.amount||0)});
   var _dep=_sum((S.reservations||[]).filter(function(r){
     return r.depositStatus==="已收"}),function(r){return r.deposit||0});
   var rows=[["会员储值余额（含赠送）",_bal],["其中赠送余额",_gift],
    ["其中本金余额",Math.max(0,_bal-_gift)],
    ["积分余额（分，不折现）",_pts+" 分"],
    ["预订押金已收未抵扣",_dep]];
   return {cols:["负债科目","金额"],rows:rows,
    total:["负债合计",_bal+_dep],
    note:"赠送是余额子集不重复计；未发券不是负债；积分不折现。当前时点余额。"}}
 return {cols:["项目","数值"],rows:[],total:null}
}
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
function repGroupTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var stores=S.storeAccounts||[];
  var gc=(typeof grpCtx==="function")?grpCtx():{g:null,own:stores};
  var own=(gc.own&&gc.own.length)?gc.own:stores;
  var curStore=stores.filter(function(x){return x.id===S.currentStoreId})[0]||null;
  var curName=curStore?(curStore.storeName||curStore.name||"本店"):(S.store.name||"本店");
  var gnote="本机当前门店「"+curName+"」为真数据；其他门店账单不在本机，集团云端汇总未接通，不编造其他门店数字。";
  function gsum(l,f){return l.reduce(function(a,x){return a+f(x)},0)}
  function gstate(x){return (typeof storeState==="function")?storeState(x):(x.status||"active")}
  function gstateName(x){var v=gstate(x);return v==="active"?"营业中":v==="expired"?"已到期":"已停用"}
  var people=gsum(cur,function(b){return b.people||0});
  var ds=repDishAgg(cur);
  var dishRev=gsum(ds,function(d){return d.rev}),dishCost=gsum(ds,function(d){return d.cost});
  if(sub==="门店对比"){
   var rows=own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",x.merchantId||"",x.groupId?"集团门店":"单店",
     gstateName(x),x.expire||"",isCur?rev:"—",isCur?cur.length:"—",
     isCur?(cur.length?rev/cur.length:0):"—",isCur?people:"—"]});
   return {cols:["门店","商户ID","类型","状态","到期日","本期营业额","本期订单","客单价","就餐人数"],
    rows:rows,total:["合计",own.length+" 家","","","",rev,cur.length,
     cur.length?rev/cur.length:0,people],note:gnote}}
  if(sub==="集团汇总"){
   var rows=[["旗下门店",own.length+" 家"],["营业中门店",
     own.filter(function(x){return gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",rev],["本店本期订单",cur.length],
    ["本店客单价",cur.length?rev/cur.length:0],["本店就餐人数",people],
    ["本店人均",people?rev/people:0],
    ["集团会员（本机）",(S.members||[]).length+" 人"],
    ["储值余额（本机）",gsum(S.members||[],function(m){return m.balance||0})],
    ["积分（本机）",gsum(S.members||[],function(m){return m.points||0})],
    ["统一菜单菜品",(S.dishes||[]).length+" 道"],
    ["库存原料",(S.inventory||[]).length+" 种"],
    ["进行中活动",(S.promos||[]).filter(function(x){return x.on}).length+" 个"]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="门店排行"){
   var rows=own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",gstateName(x),isCur?cur.length:"—",
     isCur?rev:"—",isCur?(cur.length?rev/cur.length:0):"—",
     isCur?100:"—"]}).sort(function(a,b){
      return (typeof b[3]==="number"?b[3]:-1)-(typeof a[3]==="number"?a[3]:-1)});
   rows=rows.map(function(r,i){return [i+1].concat(r)});
   return {cols:["排名","门店","状态","订单数","营业额","客单价","营收占比"],
    rows:rows,total:["合计",own.length+" 家","",cur.length,rev,
     cur.length?rev/cur.length:0,rev?100:0],note:gnote}}
  if(sub==="门店营业趋势"){
   var t=aggTable(function(b){return billBizDate(b)},"日期");
   t.rows.sort(function(a,b){return a[0]<b[0]?1:-1});
   t.note=gnote;return t}
  if(sub==="同比环比"){
   function met(l){var r=gsum(l,function(b){return b.paid||0});
    return [r,l.length,l.length?r/l.length:0,
     gsum(l,function(b){return b.people||0})]}
   var cm=met(cur),pm=met(prev),ym=met(yoy);
   var names=["营业额","订单数","客单价","就餐人数"];
   var rows=names.map(function(n,i){
    return [n,cm[i],pm[i],pm[i]?(cm[i]-pm[i])/pm[i]*100:0,
     ym[i],ym[i]?(cm[i]-ym[i])/ym[i]*100:0]});
   return {cols:["指标","本期","上期","环比","去年同期","同比"],
    rows:rows,total:null,note:gnote}}
  if(sub==="区域业态汇总"){
   var m={};
   own.forEach(function(x){
    var k=(x.city||x.area||"未填区域")+" · "+(x.mode||x.type||"未填业态");
    if(!m[k])m[k]={n:0,on:0,cur:false};
    m[k].n++;if(gstate(x)==="active")m[k].on++;
    if(x.id===S.currentStoreId)m[k].cur=true});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].on,m[k].cur?rev:"—",m[k].cur?cur.length:"—"]});
   return {cols:["区域 · 业态","门店数","营业中","本期营业额","本期订单"],
    rows:rows,total:["合计",own.length,
     own.filter(function(x){return gstate(x)==="active"}).length,rev,cur.length],
    note:"门店未填城市/业态时归入未填；"+gnote}}
  if(sub==="渠道汇总")return repBuildTable("biz","渠道占比");
  if(sub==="支付汇总"){
   /* 同财务支付汇总口径:挂账还款按还款方式计入本期(伪账单),上期/同比仍账单口径 */
   var _gcur=tag(cur,function(b){return b.method});
   (S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    if(dataPayF&&r.method!==dataPayF)return;
    if(dataCtxF){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
     if(((_ob&&_ob.ctx)||"table")!==dataCtxF)return}
    _gcur.push({paid:r.amount||0,_k:r.method||"其他"})});
   var _gt=repAggRows(_gcur,tag(prev,function(b){return b.method}),
    tag(yoy,function(b){return b.method}),"支付方式");
   _gt.note="挂账还款已按还款方式计入本期实收，与财务支付汇总同口径；上期/去年同期为账单口径。"+gnote;
   return _gt}
  if(sub==="菜品销售汇总")return repBuildTable("biz","菜品排行");
  if(sub==="分类毛利汇总")return repBuildTable("biz","分类销售");
  if(sub==="档口出品汇总")return repBuildTable("biz","档口出品");
  if(sub==="会员汇总"){
   var mb=cur.filter(function(b){return b.memberPhone});
   var lv={};(S.members||[]).forEach(function(x){
    lv[x.level||"未分级"]=(lv[x.level||"未分级"]||0)+1});
   var rows=[["集团会员总数",(S.members||[]).length],
    ["本期会员订单",mb.length],
    ["本期会员营收",gsum(mb,function(b){return b.paid||0})],
    ["会员营收占比",rev?gsum(mb,function(b){return b.paid||0})/rev*100:0],
    ["储值余额合计",gsum(S.members||[],function(x){return x.balance||0})],
    ["赠送余额合计",gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分合计",gsum(S.members||[],function(x){return x.points||0})]]
    .concat(Object.keys(lv).map(function(k){return ["等级 · "+k,lv[k]+" 人"]}));
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="储值积分负债"){
   var led=allMemberLedger().filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))});
   var rows=[["储值余额（含赠送）",gsum(S.members||[],function(x){return x.balance||0})],
    ["其中赠送余额",gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分余额（分）",gsum(S.members||[],function(x){return x.points||0})],
    ["本期充值",gsum(led.filter(function(x){return x.type==="储值"||x.type==="开卡费"}),
      function(x){return x.amount||0})],
    ["本期余额抵扣",gsum(cur,function(b){return b.balUsed||0})],
    ["本期积分抵扣",gsum(cur,function(b){return b.pointsAmt||0})],
    ["本期券抵扣",gsum(cur,function(b){return b.coupon||0})]];
   return {cols:["负债/核销科目","金额"],rows:rows,
    total:["储值负债合计（含赠送）",rows[0][1]],note:"赠送是余额子集不重复计。"+gnote}}
  if(sub==="优惠券汇总"){
   var rows=(S.coupons||[]).map(function(x){
    return [x.name,x.type||"",x.amount||x.value||0,x.issued||0,x.used||0,
     x.stock||0,x.issued?(x.used||0)/x.issued*100:0,
     (typeof grpItemSel==="function"&&gc.g)?grpItemSel(gc,x).length+" 家":"—"]});
   return {cols:["优惠券","类型","面额金额","发放","已用","库存","核销率","适用门店"],
    rows:rows,total:["合计","","",gsum(rows,function(r){return r[3]}),
     gsum(rows,function(r){return r[4]}),gsum(rows,function(r){return r[5]}),0,""],
    note:gnote}}
  if(sub==="营销活动汇总"){
   var rows=(S.promos||[]).map(function(x){
    return [x.name,x.type||"",x.channel||"",x.on?"进行中":"已停用",
     x.used||0,x.revenue||0,x.budget||0,
     (typeof grpItemSel==="function"&&gc.g)?grpItemSel(gc,x).length+" 家":"—"]})
    .sort(function(a,b){return b[5]-a[5]});
   return {cols:["活动","类型","渠道","状态","核销/使用","带动营收","预算金额","适用门店"],
    rows:rows,total:["合计","","","",gsum(rows,function(r){return r[4]}),
     gsum(rows,function(r){return r[5]}),gsum(rows,function(r){return r[6]}),""],
    note:gnote}}
  if(sub==="库存汇总"){
   var inv=S.inventory||[];
   var rows=inv.map(function(x){
    return [x.name,x.cat||x.category||"",x.qty||0,x.unit||"",x.warn||0,
     (x.qty||0)*(x.cost||0),(x.qty||0)<=(x.warn||0)?"低库存":"正常"]})
    .sort(function(a,b){return b[5]-a[5]});
   return {cols:["原料","分类","现存数量","单位","预警线","库存金额","状态"],
    rows:rows,total:["合计",inv.length+" 种","","","",
     gsum(rows,function(r){return r[5]}),
     inv.filter(function(x){return (x.qty||0)<=(x.warn||0)}).length+" 项低库存"],
    note:gnote}}
  if(sub==="采购供应链汇总"){
   var po=S.purchaseOrders||[];
   var so=(S.supply&&S.supply.orders)||[];
   var rows=[["采购单总数",po.length],
    ["待到货采购",po.filter(function(x){return x.status==="待到货"}).length],
    ["供应商数",(S.suppliers||[]).length],
    ["供应链订单",so.length],
    ["供应链在途",so.filter(function(x){
      return x.status!=="已签收"&&x.status!=="已取消"}).length],
    ["库存总值",gsum(S.inventory||[],function(x){
      return (x.qty||0)*(x.cost||0)})],
    ["低库存原料",(S.inventory||[]).filter(function(x){
      return (x.qty||0)<=(x.warn||0)}).length]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="人员考勤汇总"){
   var cc=(typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]};
   var hq=(gc.g?gc.g.name:"集团")+"总部";
   var ppl=(cc.people||[]).filter(function(x){
    return x.store===hq||own.some(function(o){
      return (o.storeName||o.name)===x.store})});
   var att=(cc.attend||[]).filter(function(a){return repInRange(a.date)});
   var byStore={};
   ppl.forEach(function(x){
    var k=x.store||"未分门店";
    if(!byStore[k])byStore[k]={n:0,admin:0,on:0,att:0};
    byStore[k].n++;if(x.admin)byStore[k].admin++;
    if(x.online)byStore[k].on++;
    byStore[k].att+=att.filter(function(a){
      return a.personId===x.id}).length});
   var rows=Object.keys(byStore).map(function(k){
    return [k,byStore[k].n,byStore[k].admin,byStore[k].on,byStore[k].att]});
   return {cols:["门店/总部","人数","管理员","在线","本期打卡天数"],
    rows:rows,total:["合计",ppl.length,
     gsum(rows,function(r){return r[2]}),gsum(rows,function(r){return r[3]}),
     gsum(rows,function(r){return r[4]})],note:gnote}}
  if(sub==="预订等位汇总"){
   var rs=(S.reservations||[]).filter(function(r){return repInRange(r.date)});
   var wq=S.waitCall||[];
   var rows=[["本期预订",rs.length],
    ["已到店",rs.filter(function(r){return r.status==="已到店"}).length],
    ["已取消",rs.filter(function(r){return r.status==="已取消"}).length],
    ["预订人数",gsum(rs,function(r){return r.people||0})],
    ["到店率",rs.length?rs.filter(function(r){
      return r.status==="已到店"}).length/rs.length*100:0],
    ["等位等待中",wq.filter(function(q){return q.status==="waiting"}).length],
    ["等位已叫号",wq.filter(function(q){return q.status==="called"}).length],
    ["等位已入座",wq.filter(function(q){return q.status==="seated"}).length]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="外卖汇总")return repBuildTable("delivery","外卖汇总");
  if(sub==="财务汇总"){
   var led2=(S.stockLedger||[]).filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))});
   var loss=gsum(led2.filter(function(x){return x.type==="损耗"}),
    function(x){return Math.abs(x.amt||0)});
   var rows=[["菜品原价销售额",dishRev],["食材成本",dishCost],
    ["毛利（原价−成本）",dishRev-dishCost],
    ["毛利率",dishRev?(dishRev-dishCost)/dishRev*100:0],
    ["优惠等差额（实收−原价）",rev-dishRev],["实收营业额",rev],
    ["库存损耗",loss],["利润测算（实收−成本−损耗）",rev-dishCost-loss],
    ["现金收款",gsum(cur.filter(function(b){return b.method==="现金"}),
      function(b){return b.paid||0})],
    ["线上/刷卡收款",gsum(cur.filter(function(b){
      return /微信|支付宝|云闪付|刷卡|组合/.test(b.method||"")}),
      function(b){return b.paid||0})],
    ["挂账应收（未结清）",gsum(cur,function(b){return creditOwedOf(b)})],
    ["挂账还款（期内）",gsum((S.creditPayments||[]).filter(function(r){
      return repInRange(r.bizDate||r.date)}),function(r){return r.amount||0})],
    ["退款金额",gsum(cur.filter(function(b){return b.refunded}),
      function(b){return b.paid||0})]];
   return {cols:["科目","金额"],rows:rows,total:null,
    note:"利润测算未含房租人工水电；"+gnote}}
  if(sub==="异常审计汇总")return repBuildTable("biz","异常审计");
  if(sub==="门店状态到期"){
   var rows=own.map(function(x){
    var left="—";
    if(x.expire){left=Math.round(
      (new Date(x.expire+"T12:00:00")-new Date(today()+"T12:00:00"))/86400000)}
    return [x.storeName||x.name||"",gstateName(x),x.expire||"",left,
     x.phone||""]}).sort(function(a,b){
      return (typeof a[3]==="number"?a[3]:99999)
       -(typeof b[3]==="number"?b[3]:99999)});
   return {cols:["门店","状态","到期日","剩余天数","账号手机"],rows:rows,
    total:["合计",own.length+" 家","",
     rows.filter(function(r){return typeof r[3]==="number"&&r[3]<=30}).length
      +" 家30天内到期",""],note:gnote}}
  if(sub==="统一设置覆盖"){
   var defs=(typeof GRP_SYNC_DEFS!=="undefined")?GRP_SYNC_DEFS:[];
   var rows=defs.map(function(d){
    var sel=(typeof grpSyncSel==="function"&&gc.g)?grpSyncSel(gc,d[0]):[];
    return [d[1],(gc.sy&&gc.sy[d[0]])?"已开启":"未开启",
     sel.length,own.length,own.length?sel.length/own.length*100:0,
     own.filter(function(x){return sel.indexOf(x.id)>=0})
      .map(function(x){return x.storeName||x.name}).join("、")]});
   return {cols:["统一设置","状态","已勾门店","旗下门店","覆盖率","适用门店"],
    rows:rows,total:null,note:gnote}}
  if(sub==="菜谱菜单覆盖"){
   var cats={};(S.dishes||[]).forEach(function(d){
    cats[d.cat||"其他"]=(cats[d.cat||"其他"]||0)+1});
   var rows=[["统一菜单菜品",(S.dishes||[]).length],
    ["菜单分类",Object.keys(cats).length],
    ["已沽清",(S.dishes||[]).filter(function(d){return d.soldout}).length],
    ["集团菜谱",(S.recipes||[]).length],
    ["菜谱原料项",gsum(S.recipes||[],function(r){
      return (r.items||[]).length})]]
    .concat(Object.keys(cats).map(function(k){
      return ["分类 · "+k,cats[k]+" 道"]}));
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="集团经营诊断"){
   var low=(S.inventory||[]).filter(function(x){
    return (x.qty||0)<=(x.warn||0)});
   var rows=[["旗下门店",own.length+" 家，营业中 "
      +own.filter(function(x){return gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",rev],["本店客单价",cur.length?rev/cur.length:0],
    ["本店毛利率",dishRev?(dishRev-dishCost)/dishRev*100:0],
    ["会员营收占比",rev?gsum(cur.filter(function(b){return b.memberPhone}),
      function(b){return b.paid||0})/rev*100:0],
    ["低库存预警",low.length+" 项"
      +(low.length?"："+low.slice(0,5).map(function(x){return x.name}).join("、"):"")],
    ["已沽清菜品",(S.dishes||[]).filter(function(d){
      return d.soldout}).length+" 道"],
    ["30天内到期门店",own.filter(function(x){
      return x.expire&&Math.round((new Date(x.expire+"T12:00:00")
       -new Date(today()+"T12:00:00"))/86400000)<=30}).length+" 家"],
    ["待到货采购",(S.purchaseOrders||[]).filter(function(x){
      return x.status==="待到货"}).length+" 单"]];
   return {cols:["诊断指标","数值"],rows:rows,total:null,note:gnote}}
 return {cols:["项目","数值"],rows:[],total:null}
}
function repBuildTable(cat,sub){
 creditNormalizeBills();
 var cur=repBills(false),voided=repBills(true);
 var prev=repPrevBills(),yoy=repYoyBills();
 var rev=cur.reduce(function(a,b){return a+(b.paid||0)},0);
 function tag(list,fn){return list.map(function(b){
  var c=Object.assign({},b);c._k=fn(b);return c})}
 function aggTable(fn,keyName){
  return repAggRows(tag(cur,fn),tag(prev,fn),tag(yoy,fn),keyName)}
 var R={cur:cur,voided:voided,prev:prev,yoy:yoy,rev:rev,tag:tag,aggTable:aggTable};
 if(cat==="biz")return repBizTable(sub,R);
 if(cat==="member")return repMemberTable(sub,R);
 if(cat==="stock")return repStockTable(sub,R);
 if(cat==="finance")return repFinanceTable(sub,R);
 if(cat==="staff")return repStaffTable(sub,R);
 if(cat==="reserve")return repReserveTable(sub,R);
 if(cat==="delivery")return repDeliveryTable(sub,R);
 if(cat==="marketing")return repMarketingTable(sub,R);
 if(cat==="group")return repGroupTable(sub,R);
 return {cols:["项目","数值"],rows:[],total:null}
}
var REP_BIZ_SUBS=["综合营业日报","营业综合指标","当前营业数据","账单查询","收银明细",
 "收银汇总","日报","周报","月报","年报","时段报表","市别报表",
 "渠道占比","桌台翻台","桌台区域","菜品排行","分类销售","滞销菜品","ABC菜单工程","常点菜","菜单汰换",
 "营收科目","结账科目","优惠科目","会员卡营收","团购核销","发票",
 "押金签单挂账","抹零","服务费餐具费","未结账单","取消单",
 "操作日志报表","档口出品","口味做法","套餐","称重","临时菜","沽清",
 "等位","预订到店率","营业时段汇总","单品时段","桌台时段",
 "支付渠道手续费","储值券积分核销明细","预付押金流水","开票税额","异常账单"];

/* ---------- 报表模块：只放营业类报表（员工不显示） ---------- */
function vReports(){
 var t0=today();
 var tb=S.bills.filter(function(b){return !b.voided&&billBizDate(b)===t0});
 var tRev=tb.reduce(function(a,b){return a+(b.paid||0)},0);
 var tCredit=tb.reduce(function(a,b){return a+creditOwedOf(b)},0);
 var h='<div class="card rep-hero-compact" style="margin:0 0 8px;padding:12px 16px">'
  +'<div class="row" style="gap:28px;flex-wrap:wrap;align-items:center">'
  +'<b style="font-size:17px">报表 · 营业类</b>'
  +'<span>今日实收营业额 <b style="font-size:18px">'+money(tRev)+'</b></span>'
  +'<span>今日订单 <b style="font-size:18px">'+tb.length+' 单</b></span>'
  +'<span>今日客单价 <b style="font-size:18px">'+(tb.length?money(tRev/tb.length):"—")+'</b></span>'
  +'<span>今日挂账应收（不计实收） <b style="font-size:18px">'+money(tCredit)+'</b></span>'
  +'</div></div>';
 var _yd=S.bills.filter(function(b){return !b.voided
   &&billBizDate(b)===daysAgo(1)});
 var _ydRev=_yd.reduce(function(a,b){return a+(b.paid||0)},0);
 var _retN=0,_giftN=0;
 tb.forEach(function(b){(b.items||[]).forEach(function(i){
  if(i.status==="returned")_retN+=i.qty||0;
  if(isGiftItem(i))_giftN+=i.qty||0})});
 var _voidN=S.bills.filter(function(b){return b.voided
   &&billBizDate(b)===t0}).length;
 h+='<div class="row" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;align-items:center">'
  +'<span class="badge">环比昨日 '+(_ydRev
    ?Math.round((tRev-_ydRev)/_ydRev*100)+"%":"—")+'</span>'
  +'<button class="btn" data-act="rep-jump" data-v="退菜明细表">退菜 '+_retN+'</button>'
  +'<button class="btn" data-act="rep-jump" data-v="赠送明细表">赠菜 '+_giftN+'</button>'
  +'<button class="btn" data-act="rep-jump" data-v="反结算表">反结算 '+_voidN+'</button>'
  +'<span class="muted">筛选</span>'
  +'<select id="data-pay-f" aria-label="按支付方式筛选" onchange="dataPayF=this.value;render()"><option value="">全部支付方式</option>'
  +Object.keys(S.bills.reduce(function(m,b){if(b.method)m[b.method]=1;return m},{}))
    .map(function(k){return '<option value="'+esc(k)+'"'
     +(dataPayF===k?" selected":"")+">"+esc(k)+"</option>"}).join("")
  +'</select><select id="data-ctx-f" aria-label="按渠道筛选" onchange="dataCtxF=this.value;render()">'
  +[["","全部渠道"],["table","堂食桌台"],["fast","快餐/自提"],["hold","挂单结账"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +(dataCtxF===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select><button class="btn" data-act="data-filter">查询</button>'
  +((dataPayF||dataCtxF)?'<button class="btn" data-act="data-filter-clear">清除筛选</button>':"")
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="go" data-v="data">营业数据总览</button></div>';
 var _favs=(S.repFavorites||[]).filter(function(x){
   return x.indexOf("biz:")===0}).map(function(x){return x.slice(4)}).filter(function(x){return ["日报","运营基础数据","支付明细表","统计类型销售排行","做法销售表","菜品销售趋势","预订类型统计表"].indexOf(x)<0});
 var REP_CATS=[["常用菜单",_favs.length?_favs
     :["营业审计表","日营业分析表","品项销售排行"]],
   ["营业汇总",["综合营业日报","营业综合指标","当前营业数据","周报","月报","年报","时段报表","市别报表","渠道占比","营业时段汇总","营业基础数据"]],
   ["经营分析报表",["日营业分析表","桌台消费毛利分析表","厅面销售汇总表","沽清汇总表","第三方配送单表","外卖明细表","外卖品项销售表","桌标日营业汇总","门店月度分析表"]],
   ["数据分析平台",["经营诊断表"]],
   ["基础营业报表",["营业审计表","班次审计表","营业明细查询","退菜分析表","退菜明细表","反结算表","反结算明细表","赠送明细表"]],
   ["品项分析报表",["品项类型销售排行","品项销售排行","套餐销售排行","品项做法表","品项规格排行"]],
   ["预订报表",["客户经理统计","预订报表","预订类型报表","客户统计类型","预点菜配菜表"]],
   ["订金管理报表",["订金管理","押金签单挂账","预付押金流水"]],
   ["收银账单",["账单查询","收银明细","收银汇总","营收科目","结账科目","未结账单","会员卡营收","服务费餐具费","抹零"]],
   ["财务报表",["发票","开票税额","支付渠道手续费"]],
   ["菜品销售",["菜品排行","分类销售","滞销菜品","ABC菜单工程","常点菜","菜单汰换","档口出品","口味做法","套餐","单品时段"]],
   ["桌台等位",["桌台翻台","桌台区域","桌台时段","等位","预订到店率"]],
   ["优惠核销",["优惠科目","优惠情况汇总表","单品折扣表","验券汇总表","团购核销","储值券积分核销明细"]],
   ["异常",["取消单","异常账单","异常审计"]],
   ["日志",["操作日志报表"]]];
 window._repCatsBiz=REP_CATS;
 var rc=window.__repCat||"常用菜单";
 var _rcOk=REP_CATS.filter(function(c){return c[0]===rc
   &&c[1].indexOf(repSubByCat.biz)>=0})[0];
 if(!_rcOk){var _rcBySub=REP_CATS.filter(function(c){
     return c[1].indexOf(repSubByCat.biz)>=0})[0];
   if(_rcBySub)rc=window.__repCat=_rcBySub[0]}
 var rsubs=(REP_CATS.filter(function(c){return c[0]===rc})[0]||REP_CATS[0])[1];
 var _tb=S.bills.filter(function(b){return !b.voided});
 var _rev=_tb.reduce(function(a,b){return a+(b.paid||0)},0);
 var _dishMap={};_tb.forEach(function(b){(b.items||[]).forEach(function(i){
  _dishMap[i.name]=(_dishMap[i.name]||0)+i.qty})});
 var _top=Object.keys(_dishMap).sort(function(a,b){return _dishMap[b]-_dishMap[a]})[0]||"—";
 var _hourMap={};_tb.forEach(function(b){var hh=String(b.time||"").slice(0,2);
  _hourMap[hh]=(_hourMap[hh]||0)+(b.paid||0)});
 var _peak=Object.keys(_hourMap).sort(function(a,b){return _hourMap[b]-_hourMap[a]})[0]||"—";
 var _memRev=_tb.filter(function(b){return b.memberPhone})
  .reduce(function(a,b){return a+(b.paid||0)},0);
 var _diag="";if(rc==="数据分析平台")_diag='<div class="card" id="repDiag"><h3>经营诊断</h3><div class="kpi">'
  +'<div class="card"><div class="l">累计营业额</div><div class="v">'+money(_rev)+"</div></div>"
  +'<div class="card"><div class="l">客单价</div><div class="v">'+(_tb.length?money(_rev/_tb.length):"—")+"</div></div>"
  +'<div class="card"><div class="l">销冠菜品</div><div class="v">'+esc(_top)+"</div></div>"
  +'<div class="card"><div class="l">高峰时段</div><div class="v">'+esc(_peak)+":00</div></div>"
  +'<div class="card"><div class="l">会员消费占比</div><div class="v">'
  +(_rev?Math.round(_memRev/_rev*100):0)+"%</div></div>"
  +'<div class="card"><div class="l">券抵扣合计</div><div class="v">'
  +money(_tb.reduce(function(a,b){return a+(b.memberCouponAmt||0)},0))+"</div></div>"
  +"</div></div>";
 h+=repSectionHtml("biz",rc,rsubs,_diag);
 return h;
}
function vFinance(){
 if(!S.financeExtra)S.financeExtra={};
 var fx=S.financeExtra;
 return '<div class="finance-full"><div class="card" id="finSplit"><div class="row"><h3 style="margin:0">分账设置</h3>'
  +'<span class="badge b-gray">支付通道未接通</span></div>'
  +'<div class="mp-form" style="margin-top:12px">'
  +'<label class="f"><span>分账接收方</span><input id="split-name" value="'+esc(fx.splitName||"")+'"></label>'
  +'<label class="f"><span>分账比例（%）</span><input id="split-pct" type="number" value="'+(fx.splitPct||0)+'"></label>'
  +'<label class="f"><span>结算周期</span><select id="split-cycle">'
  +["T+1","T+7","月结"].map(function(x){return "<option"+(fx.splitCycle===x?" selected":"")+">"+x+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="gap:16px;margin-top:10px">'
  +'<label class="switch"><input type="checkbox" id="split-on"'+(fx.splitOn?" checked":"")+'> 开启分账</label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="finance-extra-save">保存分账</button></div></div>'
  +'<div class="card" id="finEReceipt"><h3>电子小票 · 扫码开发票</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>开票税号</span><input id="inv-taxno" value="'+esc(fx.taxNo||"")+'"></label>'
  +'<label class="f"><span>发票抬头</span><input id="inv-title" value="'+esc(fx.invTitle||"")+'"></label>'
  +'<label class="f"><span>税率（%）</span><input id="inv-rate" type="number" value="'+(fx.taxRate==null?6:fx.taxRate)+'"></label>'
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="ereceipt-on"'+(fx.eReceipt?" checked":"")+'> 电子小票</label>'
  +'<label class="switch"><input type="checkbox" id="einv-on"'+(fx.eInvoice?" checked":"")+'> 扫码开发票</label>'
  +'<span class="badge b-gray">'+(invoiceChannelReady()?"通道已配置待联调":"税务通道未接通")+'</span></div>'
  +(function(){var ch=ensureInvoiceCfg().invoiceChannel;
    var _recs=S.invoiceRecords||[];
    var _net=_recs.reduce(function(a,r){return a+(r.amount||0)},0);
    return '<div class="mp-form" style="margin-top:12px">'
    +'<label class="f"><span>电子发票服务商</span><select id="invch-provider">'
    +[["","未接通"],["乐企","乐企"],["航信","航信"],["百望","百望"],["诺诺","诺诺"],["自定义","自定义"]]
      .map(function(x){return '<option value="'+x[0]+'"'+(ch.provider===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>发票类型</span><select id="invch-type">'
    +["数电普通发票","数电专用发票","增值税普通发票","增值税专用发票"]
      .map(function(x){return "<option"+(ch.type===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>接口地址</span><input id="invch-url" value="'+esc(ch.apiUrl||"")+'" placeholder="服务商接口地址"></label>'
    +'<label class="f"><span>AppKey</span><input id="invch-key" value="'+esc(ch.appKey||"")+'"></label>'
    +'<label class="f"><span>接口密钥</span><input id="invch-secret" type="password" value="" placeholder="'
    +(ch.appSecret?"已保存，不回显；要改才填新的":"服务商给的密钥")+'"></label></div>'
    +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
    +'<label class="switch"><input type="checkbox" id="invch-auto"'+(ch.auto?" checked":"")+'> 结账勾选后自动登记开票</label>'
    +'<span class="muted">发票记录 '+_recs.length+' 条 · 已开票净额 '+money(_net)+' · 一单一发票，红冲在账单里</span></div>'})()
  +'<div class="row" style="margin-top:12px;gap:10px"><button class="btn pri" data-act="finance-extra-save">保存</button>'
  +'<button class="btn" data-act="invoice-channel-test">测试通道</button></div></div>'
  +repSectionHtml("finance","财务报表",
  ["利润表","现金流量表","支付汇总","应收挂账","应付账款","费用支出",
   "税费汇总","发票汇总","工资成本","食材成本率","毛利分析","日结交班",
   "退款汇总","优惠汇总","储值负债","收入构成"])+"</div>";
}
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
