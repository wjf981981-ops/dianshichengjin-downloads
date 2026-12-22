/* split-deep2: modules/tables/10-home-reserve-delivery.js 第2278-3003行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
function frontDeskHtml(){
 var todayS=localToday(),nowHM=nowT();
 var all=resScope(S.reservations,"sales").filter(function(r){return r.date===todayS});
 var pend=all.filter(function(r){return r.status==="待到店"})
  .sort(function(a,b){return a.time<b.time?-1:a.time>b.time?1:0});
 var arrived=all.filter(function(r){return r.status==="已到店"||r.status==="已核销"||r.status==="已完成"});
 var waitN=waitCount();
 var freeN=S.tables.filter(function(t){return t.status!=="busy"&&!t.link}).length;
 var q=String(window._fdQ||"").trim();
 var list=pend.filter(function(r){return !q||(r.name||"").indexOf(q)>=0
  ||(r.phone||"").indexOf(q)>=0});
 function mins(t){var p=String(t||"").split(":");
  return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0)}
 var nowM=mins(nowHM);
 var h='<div class="card" id="fdToday"><h3 style="font-size:22px">前台迎宾'
  +' <span class="muted" style="font-size:14px">'+esc(todayS)+' '+esc(nowHM)+'</span></h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center;'
  +'padding:10px 14px;border:1.5px solid #c9a86a;border-radius:14px;'
  +'background:rgba(255,255,255,.55);font-size:17px">'
  +'<span>今日待到店 <b style="font-size:22px">'+pend.length+' 单</b></span>'
  +'<span>已到店 <b style="font-size:22px">'+arrived.length+' 单</b></span>'
  +'<span>等位中 <b style="font-size:22px">'+waitN+' 组</b></span>'
  +'<span>空闲桌 <b style="font-size:22px">'+freeN+' 桌</b></span>'
  +'<span>今日任务 <b style="font-size:22px">'
  +S.reserveTasks.filter(function(t){return !t.done&&t.due<=todayS}).length+'</b></span>'
  +'<span>已确认核餐 <b style="font-size:22px">'
  +all.filter(function(r){return r.checkStatus==="已确认"}).length+' 单</b></span>'
  +'<span>未核餐 <b style="font-size:22px;color:#c62828">'
  +pend.filter(function(r){return r.checkStatus!=="已确认"}).length+' 单</b></span>'
  +'<span class="grow" style="flex:1 1 0;min-width:0"></span>'
  +'<button class="btn pri big" data-act="fd-new">＋ 新增预定</button>'
  +'<button class="btn big" data-act="wait-open">等位取号</button></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px;font-size:15px">'
  +[0,1,2].map(function(d){var ds=resDateOffset(d);
     var rs=resScope(S.reservations,"sales").filter(function(r){return r.date===ds&&r.status!=="已取消"});
     var wd=["周日","周一","周二","周三","周四","周五","周六"][new Date(ds+"T12:00:00").getDay()];
     return '<span style="border:1px solid #c9a86a;border-radius:10px;padding:6px 12px">'
      +(d===0?"今":d===1?"明":"后")+" "+ds.slice(5)+" "+wd+" 预订 "
      +rs.length+"单/"+rs.filter(function(r){return r.table}).length+"桌/"
      +rs.reduce(function(n,r){return n+(r.people||0)},0)+"人 · 宴会 "
      +rs.filter(function(r){return r.banquet&&r.banquet!=="散客"}).length+"单</span>"}).join("")
  +["午市","晚市"].map(function(mn){
     var rs=all.filter(function(r){return (typeof marketNameAt==="function"?marketNameAt(r.time):"")===mn
       ||(mn==="午市"&&r.time<"15:00")||(mn==="晚市"&&r.time>="15:00")});
     return '<span style="border:1px solid #c9a86a;border-radius:10px;padding:6px 12px">'+mn+" 预订 "
      +rs.length+"单/"+rs.reduce(function(n,r){return n+(r.people||0)},0)+"人</span>"}).join("")
  +'</div>'
  +fdBoardHtml(pend)
  +'<div class="row" style="margin-top:14px;gap:10px;align-items:center">'
  +'<input id="fd-q" placeholder="搜姓名 / 电话找客人" value="'+esc(q)+'" '
  +'oninput="fdSearch(this.value)" aria-label="搜姓名电话" '
  +'style="flex:1 1 220px;min-width:0;font-size:18px;padding:12px 14px">'
  +(q?'<button class="btn" data-act="fd-clear">清空</button>':"")
  +'</div>'
  +'<h3 style="margin-top:18px">今日预订（'+list.length+' 单）</h3>';
 if(!list.length)h+='<p class="muted">'+(q?"没找到这个客人":"今日暂无待到店预订")+'</p>';
 else h+='<div style="overflow-x:auto"><table><tr><th>时间</th><th>客人</th>'
  +'<th>人数</th><th>桌台</th><th>市别</th><th>订金</th><th>预点菜</th>'
  +'<th>状态</th><th>操作</th></tr>'
  +list.map(function(r){
    var diff=mins(r.time)-nowM;
    var mark=diff<0?'<span class="badge b-busy">已过时 '+(-diff)+' 分钟</span>'
     :diff<=30?'<span class="badge b-res">快到了 · '+diff+' 分钟</span>':"";
    return '<tr'+(diff<0?' style="background:rgba(198,40,40,.08)"':"")+'>'
     +'<td><b style="font-size:20px">'+esc(r.time)+'</b>'+(mark?"<br>"+mark:"")+'</td>'
     +'<td><b style="font-size:18px">'+esc(r.name)+'</b><br><span class="muted">'
     +esc(r.phone?maskPhone(r.phone):"未留电话")+(r.note?" · "+esc(r.note):"")+'</span></td>'
     +'<td>'+r.people+'人</td>'
     +'<td>'+(r.table?esc(r.table):'<b style="color:#c62828">未指定桌台</b>')+'</td>'
     +'<td>'+esc(typeof marketNameAt==="function"?marketNameAt(r.time):"")+'</td>'
     +'<td>'+(r.deposit?money(r.deposit)+" "+esc(r.depositStatus):"未收")+'</td>'
     +'<td>'+(r.preOrder?'<span class="badge b-ok">已预点菜</span><br>'
       +esc(r.preOrder):"—")+'</td>'
     +'<td><span class="badge b-res">'+esc(r.guestArrived?"客已到":r.status)+'</span><br>'
     +resCheckBadge(r)+'</td>'
     +'<td>'+(r.checkStatus!=="已确认"
        ?'<button class="btn big" data-act="res-check" data-id="'+r.id+'">核餐</button> ':"")
     +(!r.guestArrived
        ?'<button class="btn big" data-act="res-guest-arrive" data-id="'+r.id+'">客到</button> ':"")
     +'<button class="btn big" data-act="res-detail" data-id="'+r.id+'">详情</button> '
     +'<button class="btn pri big" data-act="reserve-arrive" data-id="'
     +r.id+'">到店开台</button></td></tr>'}).join("")
  +'</table></div>';
 if(arrived.length)h+='<h3 style="margin-top:18px">已到店（'+arrived.length+' 单）</h3>'
  +arrived.map(function(r){return '<div class="row" style="padding:7px 0;'
   +'border-bottom:1px solid var(--line)"><b>'+esc(r.time)+' '+esc(r.name)
   +'</b><span>'+esc(r.table||"")+' · '+r.people+'人</span>'
   +'<span class="badge b-free">已到店</span></div>'}).join("");
 h+='<h3 style="margin-top:20px">等位（'+waitN+' 组）</h3>'
  +waitNowHtml()
  +'<div id="fdWaitList">'+waitListHtml()+'</div>'
  +'</div>';
 return h}
function vReserve(){
ensureReserveCfg();
if(preOrderCtx)return vPreOrder();
var rp=S.reservePay,cfg=S.reserveCfg,todayS=localToday();
var todayRes=resScope(S.reservations,"sales").filter(function(r){return r.date===todayS});
var pendingToday=todayRes.filter(function(r){return r.status==="待到店"});
var pendingAll=resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"});
var arrivedAll=resScope(S.reservations,"sales").filter(function(r){return r.status==="已到店"});
var noshowAll=resScope(S.reservations,"sales").filter(function(r){return r.status==="爽约"});
var depositHeld=pendingAll.reduce(function(s,r){return s+(r.depositStatus==="已收"?r.deposit:0)},0);
var depositDue=pendingAll.filter(function(r){return r.depositStatus==="未收"&&r.deposit>0});
var preCount=pendingAll.filter(function(r){return r.preOrder}).length;
var signDue=resScope(S.reservations,"sales").filter(function(r){return r.signUnit&&r.signStatus==="待结"});
var riskCusts=resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]!=="正常"});
var idleTonight=idleSlots(todayS)[1];
var overdue=resScope(S.reserveTasks,"owner").filter(function(t){return !t.done&&t.due<todayS});
var h='<div class="hero res-hero hero-row"><div class="h-store">预订管理'
 +(reserveAccess()&&rp.enabled&&!rp.unlocked?' <span style="font-size:14px">试用剩 '+reserveTrialLeft()+' 天</span>':"")
 +'</div>'
 +'<div class="hero-stats">'
 +'<div><div class="v gold">'+pendingToday.length+' 单</div><div class="l">今日待到店</div></div>'
 +'<div><div class="v">'+pendingAll.length+' 单</div><div class="l">全部待到店</div></div>'
 +'<div><div class="v">'+money(depositHeld)+'</div><div class="l">押金已收待抵扣</div></div>'
 +'<div><div class="v">'+preCount+' 单</div><div class="l">已预点菜</div></div>'
 +'<div><div class="v">'+idleTonight.idleRooms.length+' 间</div><div class="l">今晚闲置包间</div></div>'
 +'<div><div class="v">'+riskCusts.length+' 位</div><div class="l">风控关注客户</div></div>'
 +'</div></div>'
+'<div class="res-sec" id="resCal">'+reserveCalendar()+"</div>"
+'<div class="res-sec" id="resMap">'+reserveTableMap()+"</div>";/* 前台迎宾=原桌台情况版式，迎宾功能补进本页 */

var _rmo=resMenuOrder();
var tabs=_rmo.map(function(id){return RES_MENU_DEF.filter(function(t){return t[0]===id})[0]})
 .filter(function(t){return t&&!menuIsHidden("reserve",t[0])});
var RES_GROUPS=[["日常预订",["resMap","resCal","resNew","resList","resIdle","resConflict"]],
 ["客户管理",["resRemind","resCust","resRisk"]],
 ["押金签单",["resMoney"]],
 ["销售管理",["resSalesMgr","resSales"]],
 ["任务中心",["resTask"]],
 ["宴会管理",["resBanquetBook","resBanquetMenu","resBanquetSched","resBanquetFollow"]],
 ["通知触达",["resInvite","resCall","resSms"]],
 ["预订报表",["resReport"]],
 ["设置",["resTableCfg","resCfg"]]];
h+='<div class="tabs res-menu-tabs" data-menu-pool="reserve">'
 +RES_GROUPS.map(function(gr){
   var g=gr[0];
   var subs=gr[1].map(function(id){
     return RES_MENU_DEF.filter(function(x){return x[0]===id})[0]})
    .filter(function(x){return x&&!menuIsHidden("reserve",x[0])});
   if(!subs.length)return "";
   var open=(window._resGroupOpen===undefined?"日常预订":window._resGroupOpen)===g;
   return '<button data-act="res-group" data-v="'+g+'" class="'
    +(open?"on":"")+'"'+railAttrs(g)+">"+railLabel(g)+"</button>"
    +(subs.length>1?subs.map(function(x){
      return '<button data-act="res-jump" data-v="'+x[0]
       +'" data-menu-id="'+x[0]+'"'+railAttrs(x[1])+">"
       +railLabel(x[1])+"</button>"}).join(""):"")}).join("")
 +menuRestorePlusHtml("reserve")+"</div>";
if(!reserveAccess()){
 return h+'<div class="card" style="padding:12px 16px"><h3 style="margin:0 0 8px;font-size:16px">收费模块'
 +' · '+esc(window._resGroupOpen||"日常预订")+'</h3>'
 +'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">'
 +'<span class="muted">'+rp.price+"/"+esc(rp.period)
 +(rp.trialStart?" · 试用已结束":"")+'</span><span class="grow"></span>'
 +(rp.trialStart?"":'<button class="btn" data-act="reserve-trial">免费试用 '+rp.trialDays+' 天</button>')
 +'<button class="btn pri" data-act="reserve-pay">付费解锁 '+rp.price+"/"+esc(rp.period)+"</button>"
 +"</div></div>"}
/* 总览 */
var weekRes=resScope(S.reservations,"sales").filter(function(r){
 return r.date>=todayS&&r.date<=resDateOffset(7)&&r.status==="待到店"});
var srcMap={},banMap={};
resScope(S.reservations,"sales").forEach(function(r){
 if(r.status==="已取消")return;
 srcMap[r.source]=(srcMap[r.source]||0)+1;
 banMap[r.banquet]=(banMap[r.banquet]||0)+1});
function distBars(map){
 var keys=Object.keys(map).sort(function(a,b){return map[b]-map[a]});
 var max=keys.length?map[keys[0]]:1;
 return keys.map(function(k){
  return '<div class="bar-row"><span class="bl">'+esc(k)+'</span>'
   +'<span class="bar" style="width:'+Math.max(4,Math.round(map[k]/max*180))+'px"></span>'
   +"<b>"+map[k]+" 单</b></div>"}).join("")||'<p class="muted">暂无数据</p>'}
h+=salesMgrHtml();
h+=banquetHtml();h+=conflictHtml();

/* 预订列表 */
var listBase=resAllDates?resScope(S.reservations,"sales").slice()
 :resScope(S.reservations,"sales").filter(function(r){return r.date===resDate});
if(resStatusF!=="全部")listBase=listBase.filter(function(r){return r.status===resStatusF});
listBase.sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1});
var _rgb=window._resGroupBy||"全部";
h+='<div class="card res-sec" id="resList"><h3>预订单 · '
 +(resAllDates?"全部日期":esc(resDate)+" "+esc(typeof marketNameAt==="function"?marketNameAt(nowT()):""))
 +" · "+listBase.filter(function(r){return r.table}).length+"桌/"
 +listBase.reduce(function(n,r){return n+(r.people||0)},0)+"人（"+listBase.length+" 单）</h3>"
 +'<div class="tabs">'
 +["全部","接单人","桌位","来源","电话","姓氏"].map(function(g){
   return '<button class="'+(_rgb===g?"on":"")+'" data-act="res-groupby" data-v="'+g+'">'+g+"</button>"}).join("")
 +'</div><div class="tabs">'
 +["全部","待到店","已到店","已取消","爽约"].map(function(st){
   return '<button class="'+(resStatusF===st?"on":"")+'" data-act="res-status" data-v="'+st+'">'+st+"</button>"}).join("")
 +'<button class="'+(resAllDates?"on":"")+'" data-act="res-alldates">'
 +(resAllDates?"只看所选日期":"看全部日期")+"</button>"
 +'<button data-act="reserve-export">导出预订客情报表</button>'+bulkBtn("reserve")+'</div>'
 +(listBase.length?'<table><tr><th>客人</th><th>日期时间</th><th>桌台人数</th><th>宴会/来源</th>'
  +'<th>订台销售</th><th>押金</th><th>预点菜</th><th>预估/签单</th><th>状态</th><th>操作</th></tr>'
  +(function(){var _key=function(r){return _rgb==="接单人"?(r.sales||"未分配")
     :_rgb==="桌位"?(r.table||"未指定桌台"):_rgb==="来源"?(r.source||"电话")
     :_rgb==="电话"?(r.phone||"未留电话"):_rgb==="姓氏"?(r.name||"").slice(0,1):""};
   if(_rgb!=="全部")listBase=listBase.slice().sort(function(a,b){
     return _key(a)<_key(b)?-1:_key(a)>_key(b)?1:(a.date+a.time)<(b.date+b.time)?-1:1});
   var _last=null;
   return listBase.map(function(r){
   var _gh="";if(_rgb!=="全部"&&_key(r)!==_last){_last=_key(r);
     var _gn=listBase.filter(function(x){return _key(x)===_last}).length;
     _gh='<tr><td colspan="10" style="background:#f3e5c3;font-weight:800">'
      +esc(_rgb)+"："+esc(_last)+"（"+_gn+" 单）</td></tr>"}
   return _gh+"<tr><td><b>"+esc(r.name)+"</b> "+esc(r.gender||"")+resStar(r)+resRiskBadge(r)
    +"<br><span style=\"color:#c62828\">"+esc(custTagLabel(resCustOf(r),r))+"</span>"+"<br><span class=\"muted\">"
    +esc(r.phone||"未留电话")+(r.note?" · "+esc(r.note):"")+"</span></td>"
    +"<td>"+esc(r.date)+"<br>"+esc(r.time)+"</td>"
    +"<td>"+(r.table?esc(r.table):'<b style="color:#c62828">未指定桌台</b>')+"<br>"+r.people+"人</td>"
    +"<td>"+esc(r.banquet)+"<br><span class=\"muted\">"+esc(r.source)+"</span></td>"
    +"<td>"+esc(r.sales)+"</td>"
    +"<td>"+(r.deposit?money(r.deposit):"未收")
    +'<br><span class="badge '+(r.depositStatus==="已收"?"b-ok":r.depositStatus==="抵扣"?"b-res":"b-risk")
    +'">'+esc(r.depositStatus)+"</span></td>"
    +"<td>"+(r.preOrder?esc(r.preOrder)+"<br>":"")+"<b>订单金额 "+money(r.preAmount||r.estAmount||0)+"</b></td>"
    +"<td>"+money(r.estAmount)
    +(r.signUnit?"<br><span class=\"muted\">签单 "+esc(r.signUnit)+" · "+esc(r.signStatus)+"</span>":"")
    +"</td>"
    +'<td><span class="badge '+(r.status==="待到店"?"b-res":r.status==="已到店"?"b-free"
      :r.status==="爽约"?"b-black":"b-risk")+'">'+esc(r.guestArrived&&r.status==="待到店"?"客已到":r.status)+"</span><br>"
    +resCheckBadge(r)+"</td>"
    +"<td>"
    +(r.status==="待到店"
      ?(r.checkStatus!=="已确认"?'<button class="mini" data-act="res-check" data-id="'+r.id+'">核餐</button>':"")
       +(!r.guestArrived?'<button class="mini" data-act="res-guest-arrive" data-id="'+r.id+'">客到</button>':"")
       +'<button class="mini" data-act="res-detail" data-id="'+r.id+'">订单详情</button>'
       +'<button class="mini" data-act="reserve-arrive" data-id="'+r.id+'">到店核销</button>'
       +'<button class="mini" data-act="reserve-preorder" data-id="'+r.id+'">预点菜</button>'
       +(r.depositStatus!=="已收"
         ?'<button class="mini" data-act="reserve-deposit" data-id="'+r.id+'">收押金</button>':"")
       +'<button class="mini" data-act="reserve-invite" data-id="'+r.id+'">邀请函</button>'
       +'<button class="mini" data-act="reserve-sms" data-id="'+r.id+'">发短信（未接通·入队列）</button>'
       +'<button class="mini red" data-act="reserve-noshow" data-id="'+r.id+'">爽约</button>'
       +'<button class="mini red" data-act="reserve-cancel" data-id="'+r.id+'">未到店撤销</button>'
      :r.status==="已取消"||r.status==="爽约"
       ?'<button class="mini red" data-act="reserve-del" data-id="'+r.id+'">删除</button>':"")
    +"</td></tr>"}).join("")})()+"</table>"
  :'<div class="muted">暂无预订</div>')+resDeepParts().wait
 +"</div>";
h+=reserveReportHtml();
