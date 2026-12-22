/* split-deep2: modules/shared/19-actions-a.js 第1486-2187行 (part 3/5), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc4846(L){
L.h+=grpStoresHtml(L.c,L.st);
}
function __fsc4850(L){
L.h+=grpRecipeHtml(L.c,L.st);
}
function __fsc4854(L){
L.h+=grpPeopleHtml(L.c,L.st);
}
function __fsc4858(L){
if(grpTab==="menu")L.h+=grpMenuHtml(L.c,L.st);
 else if(grpTab==="members")L.h+=grpMembersHtml(L.c,L.st);
 else if(grpTab==="marketing")L.h+=grpMarketingHtml(L.c,L.st);
 else if(grpTab==="stock")L.h+=grpStockHtml(L.c,L.st);
 else if(grpTab==="report")L.h+=grpReportHtml(L.c,L.st)
  +repSectionHtml("group","集团报表",GRP_REP_SUBS);
 else if(grpTab==="supply")L.h+='<div class="sec-title"><b>供应链</b></div>'+vSupply();
 else if(grpTab==="chat")L.h+=grpChatHtml(L.c,L.st);
 else if(grpTab==="org")L.h+=grpOrgHtml(L.c,L.st);
 else if(grpTab==="publish")L.h+=grpPublishHtml(L.c,L.st);
 else if(grpTab==="inspect")L.h+=grpInspectHtml(L.c,L.st);
 else if(grpTab==="settle")L.h+=grpSettleHtml(L.c,L.st);
 else if(grpTab==="account")L.h+=grpAccountHtml(L.c,L.st);
 else L.h+=grpOverviewHtml(L.c,L.st);
}
function __fsc4862(L){
if(grpTab==="people"){var __fshs4856=[__fsc4854],__fso4855=null;for(var __fsi4857=0;__fsi4857<__fshs4856.length;__fsi4857++){__fso4855=__fshs4856[__fsi4857](L);if(__fso4855)break}if(__fso4855){if(__fso4855.__r)return __fso4855;}}else{var __fshs4860=[__fsc4858],__fso4859=null;for(var __fsi4861=0;__fsi4861<__fshs4860.length;__fsi4861++){__fso4859=__fshs4860[__fsi4861](L);if(__fso4859)break}if(__fso4859){if(__fso4859.__r)return __fso4859;}}
}
function __fsc4866(L){
if(grpTab==="recipe"){var __fshs4852=[__fsc4850],__fso4851=null;for(var __fsi4853=0;__fsi4853<__fshs4852.length;__fsi4853++){__fso4851=__fshs4852[__fsi4853](L);if(__fso4851)break}if(__fso4851){if(__fso4851.__r)return __fso4851;}}else{var __fshs4864=[__fsc4862],__fso4863=null;for(var __fsi4865=0;__fsi4865<__fshs4864.length;__fsi4865++){__fso4863=__fshs4864[__fsi4865](L);if(__fso4863)break}if(__fso4863){if(__fso4863.__r)return __fso4863;}}
}
function __fsc4870(L){
L.c=(grpCtx());
if(!L.c.logged){
  return {__r:1,v:('<div class="hero hero-row" style="margin-bottom:14px">'
   +'<div class="h-store">集团管理</div>'
   +'<div class="hero-stats">'
   +'<div><div class="v gold">'+(S.storeAccounts?S.storeAccounts.length:0)+' 家</div><div class="l">本机门店</div></div>'
   +'<div><div class="v">未登录</div><div class="l">集团账号</div></div>'
   +'</div></div>'
   +grpAccountHtml(L.c,null))}}
L.st=(grpStats());
L.name=(L.c.g?L.c.g.name:"集团管理");
L.h=('<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">集团管理 · '+esc(L.name)+"</div>"
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+L.c.own.length+' 家</div><div class="l">旗下门店</div></div>'
  +'<div><div class="v">'+money(L.st.todayRev)+'</div><div class="l">今日营收 · '
  +L.st.todayOrders+' 单</div></div>'
  +'<div><div class="v">'+L.st.members+' 人</div><div class="l">集团会员</div></div>'
  +'<div><div class="v">'+(L.c.logged?"已登录":"未登录")+'</div><div class="l">'
  +(L.c.logged?esc(L.c.g.contact||"集团账号"):"功能可看可进，改设置先登录")+"</div></div>"
  +"</div></div>");
L.h+='<div class="mod-layout">'+grpTabsHtml(L.c,L.st)+'<div class="mod-main">';
if(grpTab==="stores"){var __fshs4848=[__fsc4846],__fso4847=null;for(var __fsi4849=0;__fsi4849<__fshs4848.length;__fsi4849++){__fso4847=__fshs4848[__fsi4849](L);if(__fso4847)break}if(__fso4847){if(__fso4847.__r)return __fso4847;}}else{var __fshs4868=[__fsc4866],__fso4867=null;for(var __fsi4869=0;__fsi4869<__fshs4868.length;__fsi4869++){__fso4867=__fshs4868[__fsi4869](L);if(__fso4867)break}if(__fso4867){if(__fso4867.__r)return __fso4867;}}
return {__r:1,v:(L.h+"</div></div>")}
}
function vGroup(){var L={__this:this,__args:arguments};var __hs=[__fsc4870];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* ---------- 申请开通：客户申请集团账号 / 单独门店账号，提交后待审核 ----------
   这里只有客户申请和本机申请记录；审核开通在商家系统之外处理，
   平台总账号不进商家系统。客户集团管理账号只管自己旗下门店。 */
function applyRecords(){if(!Array.isArray(S.applications))S.applications=[];
 S.applications.forEach(function(r){
  if(r.status==="pending"&&!r.cloud)r.status="local"});
 return S.applications}
function applyTypeName(t){return {group:"集团账号",store:"单独门店账号",sub_admin:"子管理员",agent:"代理"}[t]||"单独门店账号"}
function applyStatusBadge(st){
 if(st==="local")return '<span class="badge b-risk">未提交</span>';
 if(st==="approved")return '<span class="badge b-ok">已开通</span>';
 if(st==="rejected")return '<span class="badge b-black">未通过</span>';
 return '<span class="badge b-pending">待审核</span>'}
function captureApplyDraft(){
 var ids={phone:"ap-phone",name:"ap-name",city:"ap-city",storeCount:"ap-count",
  mode:"ap-mode",contact:"ap-contact",note:"ap-note"};
 Object.keys(ids).forEach(function(k){
  var el=document.getElementById(ids[k]);if(el)applyDraft[k]=el.value})}
function __fsc4845(L){
L.recs=(applyRecords());L.d=(applyDraft||{});
L.done=(applyDoneId?L.recs.filter(function(r){return r.id===applyDoneId})[0]:null);
L.modes=(VER_MODES.map(function(m){return m[0]}).concat(["其他"]));
L.h=('<div class="hero hero-row" style="margin-bottom:14px"><div class="h-store">申请开通账号</div></div>');
if(L.done){
  L.h+='<div class="card apply-ok"><div class="apply-ok-mark">'+(L.done.cloud?"✓":"!")+'</div>'
   +'<h3 style="font-size:22px;margin:14px 0 6px">'
   +(L.done.cloud?"已提交 · 待审核":"未提交到云端")+'</h3>'
   +'<p class="muted" style="font-size:14.5px">'+applyTypeName(L.done.type)+'「'+esc(L.done.name)
   +'」申请编号 <b>'+esc(L.done.code)+'</b>。<br>'
   +(L.done.cloud
     ?'审核开通后，用手机号 <b>'+esc(maskPhone(L.done.phone))+'</b> 登录即可；状态在下方「我的申请记录」里看。'
     :'云端连接失败，这条申请只保存在本机，未提交到云端。检查网络后点「重新提交到云端」。')
   +'</p>'
   +'<div class="row" style="justify-content:center;margin-top:16px">'
   +(L.done.cloud?"":'<button class="btn pri big" data-act="apply-retry" data-id="'+L.done.id+'">重新提交到云端</button>')
   +'<button class="btn pri big" data-act="apply-again">再申请一份</button>'
   +'<button class="btn big" data-act="go" data-v="home">返回首页</button></div></div>';
 }else{
  L.h+='<div class="card"><h3>1 · 选账号类型</h3><div class="apply-types">'
   +'<button class="apply-type'+(applyType==="group"?" on":"")+'" data-act="apply-type" data-t="group" aria-pressed="'+(applyType==="group")+'">'
   +'<b>集团账号</b><span>连锁多门店 · 集团总部统一管旗下门店、菜单、会员、营销，只管自己旗下门店</span></button>'
   +'<button class="apply-type'+(applyType==="store"?" on":"")+'" data-act="apply-type" data-t="store" aria-pressed="'+(applyType==="store")+'">'
   +'<b>单独门店账号</b><span>一家店独立使用 · 收银、点餐、会员、库存、预订全套</span></button>'
   +'</div>'
   +'<h3 style="margin-top:24px">2 · 填申请资料</h3>'
   +'<div class="grid2">'
   +'<label class="f"><span>手机号 *</span><input id="ap-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="11位手机号" value="'+esc(L.d.phone||"")+'"></label>'
   +'<label class="f"><span>'+(applyType==="group"?"集团名称 *":"门店名称 *")+'</span><input id="ap-name" placeholder="'+(applyType==="group"?"如：川香餐饮集团":"如：川香小馆")+'" value="'+esc(L.d.name||"")+'"></label>'
   +'<label class="f"><span>城市 *</span><input id="ap-city" placeholder="" value="'+esc(L.d.city||"")+'"></label>'
   +'<label class="f"><span>门店数 *</span><input id="ap-count" type="number" min="1" max="999" placeholder="'+(applyType==="group"?"集团旗下门店数":"单店填 1")+'" value="'+esc(L.d.storeCount||(applyType==="store"?"1":""))+'"></label>'
   +'<label class="f"><span>业态 *</span><select id="ap-mode" aria-label="业态">'
   +L.modes.map(function(m){return '<option'+(L.d.mode===m?" selected":"")+'>'+m+'</option>'}).join("")
   +'</select></label>'
   +'<label class="f"><span>联系人 *</span><input id="ap-contact" placeholder="联系人" value="'+esc(L.d.contact||"")+'"></label>'
   +'</div>'
   +'<label class="f"><span>备注</span><textarea id="ap-note" rows="2" placeholder="备注">'+esc(L.d.note||"")+'</textarea></label>'
   +'<div class="row"><button class="btn pri big grow" data-act="apply-submit">提交申请</button>'
   +'<button class="btn big" data-act="go" data-v="home">返回首页</button></div>'
   +'<p class="muted" style="margin-top:12px"></p></div>';
 }
L.h+='<div class="card" id="applyRecords"><h3>我的申请记录（'+L.recs.length+'）</h3>'
  +'<div class="row" style="margin-bottom:12px"><input id="ap-status-phone" type="tel" class="grow" placeholder="手机号" aria-label="查申请进度手机号" value="'+esc(cloudStatusPhone)+'">'
  +'<button class="btn pri" data-act="apply-status">查申请进度</button>'
  +(cloudApplyMsg?'<span class="muted">'+esc(cloudApplyMsg)+'</span>':"")+'</div>'
  +(cloudApplyItems?cloudApplyItems.map(function(it){
     return '<div class="apply-rec"><div class="grow" style="min-width:0">'
      +'<b>申请编号 '+esc(it.id)+'</b> <span class="badge b-res">'
      +applyTypeName(it.type)+'</span>'+applyStatusBadge(it.status)
      +'<div class="muted" style="margin-top:5px">'
      +esc(it.created_at?new Date(it.created_at*1000).toLocaleString("zh-CN",{hour12:false}):"")
      +'</div></div></div>'}).join(""):"")
  +(L.recs.length?L.recs.map(function(r){
     return '<div class="apply-rec"><div class="grow" style="min-width:0">'
      +'<div class="row" style="gap:8px"><b>'+esc(r.name)+'</b>'
      +'<span class="badge b-res">'+applyTypeName(r.type)+'</span>'+applyStatusBadge(r.status)
      +(r.cloud?'<span class="badge b-ok">云端已提交</span>'
        :r.status==="local"?"":'<span class="badge b-risk">未提交到云端</span>')+'</div>'
      +'<div class="muted" style="margin-top:5px">编号 '+esc(r.code)+' · '+esc(maskPhone(r.phone))
      +' · 联系人 '+esc(r.contact)+' · '+esc(r.city)+' · '+esc(r.mode)
      +' · '+r.storeCount+' 家门店 · '+esc(r.createdAt)
      +(r.note?' · 备注：'+esc(r.note):"")+'</div></div>'
      +'<button class="mini red" data-act="apply-del" data-id="'+r.id+'">删掉</button></div>'}).join("")
    :'<div class="muted">暂无申请记录</div>')
  +'</div>';
return {__r:1,v:(L.h)}
}
function vApply(){var L={__this:this,__args:arguments};var __hs=[__fsc4845];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* ---------- 终端监控（系统设置内，老板/PC 看所有手机点菜在线情况） ---------- */
function termSeen(x){
 var sec=x.lastSeenSec||0;
 if(x.status!=="offline"&&sec<15)return "刚刚";
 if(sec<60)return sec+" 秒前";
 if(sec<3600)return Math.round(sec/60)+" 分钟前";
 return Math.round(sec/360)/10+" 小时前"}
function termStatusBadge(x){
 if(x.status==="ordering")return '<span class="badge b-busy">正在点菜</span>';
 if(x.status==="idle")return '<span class="badge b-free">在线空闲</span>';
 return '<span class="badge b-off">离线</span>'}
function termOnlineCount(){
 return ensureTerminals().filter(function(x){return x.status!=="offline"}).length}
function termMonitorBtnHtml(){
 return '<button class="btn" data-act="term-monitor">终端监控'
  +'<span class="term-badge" aria-label="在线终端数">'+termOnlineCount()+'</span></button>'}
function termMonitorModal(){
 var list=ensureTerminals();
 var online=list.filter(function(x){return x.status!=="offline"});
 var offline=list.filter(function(x){return x.status==="offline"});
 var ops=ensureAccountOps().slice(0,15);
 function termRow(x){
  var staff=x.role!=="客人扫码";
  return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:flex-start">'
   +'<span class="term-dot'+(x.status==="ordering"?"":x.status==="idle"?" idle":" off")+'"></span>'
   +'<div class="grow" style="min-width:0"><b>'+esc(x.person)+'</b> '
   +'<span class="badge b-res">'+esc(x.role)+'</span> '+termStatusBadge(x)
   +'<div class="muted" style="margin-top:3px">'+esc(x.code)+' · '+esc(x.device)
   +' · '+esc(x.os)+'<br>账号：'+(staff?"员工账号（不显示）":esc(x.account||"—"))
   +' · 区域/桌台：'+esc(x.area||"—")+(x.table?" · "+esc(x.table):"")
   +'<br>当前：'+esc(x.activity||"—")+' · 最后活跃 '+esc(x.lastActiveAt||"—")
   +'（'+termSeen(x)+'）· 登录 '+esc(x.loginAt||"—")
   +(x.cartCount?' · 购物车 '+x.cartCount+' 件 '+money(x.cartAmount):"")
   +'</div></div></div>'}
 showModal("<h2>终端监控</h2>"
  +'<p class="muted">在线 '+online.length+' 台 · 离线 '+offline.length
  +' 台 · 共 '+list.length+' 台。员工账号不显示，只看姓名、角色和设备。</p>'
  +'<h3 style="margin:14px 0 4px">在线终端</h3>'
  +(online.length?online.map(termRow).join(""):'<p class="muted">暂无在线终端</p>')
  +'<h3 style="margin:16px 0 4px">离线终端</h3>'
  +(offline.length?offline.map(termRow).join(""):'<p class="muted">暂无离线终端</p>')
  +'<h3 style="margin:16px 0 8px">最近操作记录</h3>'
  +(ops.length?'<table><tr><th>时间</th><th>人员</th><th>操作</th><th>桌台</th><th>金额</th><th>详情</th></tr>'
    +ops.map(function(o){return "<tr><td>"+esc((o.date?o.date+" ":"")+(o.time||""))+"</td><td><b>"+esc(o.person)
      +"</b> "+esc(o.role||"")+"</td><td>"+opTypeBadge(o.type)+"</td><td>"
      +esc(o.table||"—")+"</td><td>"+(o.amount?money(o.amount):"—")
      +"</td><td>"+esc(o.detail||"")+"</td></tr>"}).join("")+"</table>"
    :'<p class="muted">暂无操作记录</p>')
  +'<div class="foot"><button class="btn" data-act="term-monitor">刷新</button>'
  +'<button class="btn pri big" data-act="close">关闭</button></div>',true)}
function __fsc105966(__fsL105963){
if(termF==="online"&&__fsL105963.x.status==="offline")return {__r:1,v:(false)};
if(termF==="ordering"&&__fsL105963.x.status!=="ordering")return {__r:1,v:(false)};
if(termF==="idle"&&__fsL105963.x.status!=="idle")return {__r:1,v:(false)};
if(termF==="offline"&&__fsL105963.x.status!=="offline")return {__r:1,v:(false)};
if(termF==="notlogin"&&__fsL105963.x.loggedIn)return {__r:1,v:(false)};
if(termF==="staff"&&__fsL105963.x.role==="客人扫码")return {__r:1,v:(false)};
}
function __fsc105967(__fsL105963){
if(termF==="guest"&&__fsL105963.x.role!=="客人扫码")return {__r:1,v:(false)};
if(termQ){__fsL105963.q=(termQ.toLowerCase());
   __fsL105963.hay=((__fsL105963.x.person+" "+__fsL105963.x.role+" "+__fsL105963.x.table+" "+__fsL105963.x.area+" "+__fsL105963.x.device+" "+__fsL105963.x.code).toLowerCase());
   if(__fsL105963.hay.indexOf(__fsL105963.q)<0)return {__r:1,v:(false)};}
return {__r:1,v:(true)};
}
function __fsd105965(Lup,__this,__args,x){var __fsL105963={__up:Lup,__this:__this,__args:__args};__fsL105963.x=x;var __hs=[__fsc105966,__fsc105967];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105963);if(__o&&__o.__r)return __o.v}}
function __fsp105964(__fsL105963){return (function (x){return __fsd105965(__fsL105963,this,arguments,x)})}
function __fsc105968(__fsL105963){
__fsL105963.list=(ensureTerminals());
__fsL105963.online=(__fsL105963.list.filter(function(x){return x.status!=="offline"}));
__fsL105963.ordering=(__fsL105963.list.filter(function(x){return x.status==="ordering"}));
__fsL105963.offline=(__fsL105963.list.filter(function(x){return x.status==="offline"}));
__fsL105963.staffOn=(__fsL105963.online.filter(function(x){return x.role!=="客人扫码"}).length);
__fsL105963.guestOn=(__fsL105963.online.filter(function(x){return x.role==="客人扫码"}).length);
__fsL105963.loggedIn=(__fsL105963.list.filter(function(x){return x.loggedIn}).length);
__fsL105963.notLogged=(__fsL105963.list.filter(function(x){return !x.loggedIn}));
__fsL105963.todayOrders=(__fsL105963.list.reduce(function(a,x){return a+(x.todayOrders||0)},0));
__fsL105963.todayAmt=(__fsL105963.list.reduce(function(a,x){return a+(x.todayAmount||0)},0));
__fsL105963.alerts=([]);
__fsL105963.offline.forEach(function(x){if(x.role!=="客人扫码"&&x.cartCount>0)
  __fsL105963.alerts.push(x.person+" 离线 · "+(x.table||"")+" · 购物车 "+x.cartCount+" 件")});
__fsL105963.notLogged.forEach(function(x){if(x.role!=="客人扫码")
  __fsL105963.alerts.push(x.person+" 未登录")});
__fsL105963.online.forEach(function(x){if(x.battery>0&&x.battery<=20)
  __fsL105963.alerts.push(x.person+" 电量 "+x.battery+"%")});
__fsL105963.filters=([["all","全部 "+__fsL105963.list.length],["online","在线 "+__fsL105963.online.length],
  ["ordering","正在点菜 "+__fsL105963.ordering.length],["idle","在线空闲 "+(__fsL105963.online.length-__fsL105963.ordering.length)],
  ["offline","离线 "+__fsL105963.offline.length],["notlogin","未登录 "+__fsL105963.notLogged.length],
  ["staff","员工手机"],
  ["guest","客人扫码"]]);
__fsL105963.show=((__fsL105963.list).filter(__fsp105964(__fsL105963)));
__fsL105963.h=('<div class="card" id="terminalMonitor" style="border:1px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0" class="grow">终端监控</h3>'
  +'<span class="badge b-free"><span class="live-dot"></span> 在线 '+__fsL105963.online.length+" / "+__fsL105963.list.length+'</span>'
  +'<button class="btn pri" data-act="term-refresh">刷新在线情况</button></div>'
  +'<p class="muted" style="margin-top:10px"></p>'
  +'<div class="info-grid" style="margin-top:14px">'
  +'<div><div class="l">终端总数</div><div class="v">'+__fsL105963.list.length+' 台</div></div>'
  +'<div><div class="l">在线</div><div class="v">'+__fsL105963.online.length+' 台</div></div>'
  +'<div><div class="l">正在点菜</div><div class="v">'+__fsL105963.ordering.length+' 台</div></div>'
  +'<div><div class="l">离线</div><div class="v">'+__fsL105963.offline.length+' 台</div></div>'
  +'<div><div class="l">员工手机在线</div><div class="v">'+__fsL105963.staffOn+' 台</div></div>'
  +'<div><div class="l">客人扫码在线</div><div class="v">'+__fsL105963.guestOn+' 台</div></div>'
  +'<div><div class="l">已登录</div><div class="v">'+__fsL105963.loggedIn+' 台</div></div>'
  +'<div><div class="l">未登录</div><div class="v">'+__fsL105963.notLogged.length+' 台</div></div>'
  +'<div><div class="l">今日手机下单</div><div class="v">'+__fsL105963.todayOrders+' 单 · '+money(__fsL105963.todayAmt)+'</div></div>'
  +'</div>'
  +(__fsL105963.alerts.length?'<div class="row" style="margin-bottom:14px">'
     +__fsL105963.alerts.map(function(a){return '<span class="badge b-off">提醒：'+esc(a)+'</span>'}).join("")+'</div>':"")
  +'<div class="tabs" style="margin-bottom:12px">'
  +__fsL105963.filters.map(function(f){return '<button data-act="term-filter" data-v="'+f[0]+'" class="'
     +(termF===f[0]?"on":"")+'" aria-pressed="'+(termF===f[0])+'">'+f[1]+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin-bottom:16px">'
  +'<input id="term-q" class="grow" placeholder="姓名 / 桌号 / 区域 / 设备" aria-label="搜索终端" value="'+esc(termQ)+'">'
  +'<button class="btn" data-act="term-search">搜索</button>'
  +(termQ?'<button class="btn" data-act="term-search-clear">清除</button>':"")
  +'<span class="muted">显示 '+__fsL105963.show.length+' / '+__fsL105963.list.length+' 台</span></div>');
}
function __fsc105969(__fsL105963){
if(!__fsL105963.show.length)__fsL105963.h+='<p class="muted">暂无终端</p>';
 else __fsL105963.h+='<div class="term-grid">'+__fsL105963.show.map(function(x){
   var tb=x.table?S.tables.filter(function(t){return t.name===x.table})[0]:null;
   var dot=x.status==="ordering"?"":x.status==="idle"?" idle":" off";
   return '<div class="term-card'+(x.status==="ordering"?" ordering":x.status==="offline"?" off":"")+'">'
    +'<div class="term-head"><span class="term-dot'+dot+'"></span>'
    +'<div class="grow" style="min-width:0"><b style="font-size:16.5px">'+esc(x.person)+'</b> '
    +'<span class="badge b-res">'+esc(x.role)+'</span> '+termStatusBadge(x)+' '
    +(x.loggedIn?'<span class="badge b-ok">已登录</span>':'<span class="badge b-off">未登录</span>')
    +'<div class="muted" style="margin-top:3px">'+esc(x.code)+' · '+esc(x.device)+' · '+esc(x.os)+'</div></div></div>'
    +'<div class="term-act">当前：'+esc(x.activity||"—")+'</div>'
    +'<div class="term-meta">'
    +'<div><span>区域/桌台</span><b>'+esc(x.area||"—")+(x.table?" · "+esc(x.table):"")+'</b></div>'
    +'<div><span>购物车</span><b>'+(x.cartCount?x.cartCount+" 件 · "+money(x.cartAmount):"空")+'</b></div>'
    +'<div><span>最后活跃</span><b>'+esc(x.lastActiveAt||"—")+'（'+termSeen(x)+'）</b></div>'
    +'<div><span>登录时间</span><b>'+esc(x.loginAt||"—")+'</b></div>'
    +'<div><span>网络</span><b>'+esc(x.network||"—")+(x.signal&&x.signal!=="—"?" · 信号"+esc(x.signal):"")+'</b></div>'
    +'<div><span>IP/会话</span><b>'+esc(x.ip||"—")+'</b></div>'
    +'<div><span>今日下单</span><b>'+(x.todayOrders||0)+' 单 · '+money(x.todayAmount||0)+'</b></div>'
    +'<div><span>账号</span><b>'+(x.role==="客人扫码"?esc(x.account||"—"):"员工账号（不显示）")+'</b></div>'
    +'</div>'
    +(x.battery>0?'<div class="row" style="gap:8px;margin-bottom:14px"><span class="muted">电量</span>'
       +'<span class="term-batt'+(x.battery<=20?" low":"")+'"><i style="width:'+Math.min(100,x.battery)+'%"></i></span>'
       +'<b>'+x.battery+'%</b></div>':"")
    +'<div class="row">'
    +'<button class="btn" data-act="term-detail" data-id="'+x.id+'">查看详情</button>'
    +(tb?'<button class="btn" data-act="term-table" data-id="'+x.id+'">查看该桌</button>':"")
    +(x.role!=="客人扫码"
      ?'<button class="btn" data-act="term-remind" data-id="'+x.id+'">'
        +(x.status==="offline"?"提醒上线":"发提醒")+'</button>'
      :"")
    +'<button class="btn'+(x.status!=="offline"?" danger":"")+'" data-act="term-toggle" data-id="'+x.id+'">'
    +(x.status!=="offline"
      ?(x.role==="客人扫码"?"断开会话":"强制下线")
      :(x.role==="客人扫码"?"允许重新扫码":"允许上线"))
    +'</button></div></div>'}).join("")+'</div>';
__fsL105963.h+=accountOpsHtml();
__fsL105963.h+='</div>';
return {__r:1,v:(__fsL105963.h)};
}
function terminalHtml(){var __fsL105963={__this:this,__args:arguments};var __hs=[__fsc105968,__fsc105969];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105963);if(__o&&__o.__r)return __o.v}}
function termDetailModal(x){
 if(!x)return;
 var sync=(S.waiterSync||[]).filter(function(r){
  return r.waiter===x.person||(x.table&&String(r.table).indexOf(x.table)>=0)}).slice(0,6);
 showModal("<h2>终端详情 · "+esc(x.person)+"</h2>"
  +'<div class="row" style="margin-bottom:12px"><span class="badge b-res">'+esc(x.role)+'</span>'
  +termStatusBadge(x)+'<span class="muted">'+esc(x.code)+' · '+esc(x.device)+' · '+esc(x.os)+'</span></div>'
  +'<p><b>当前状态：</b>'+esc(x.activity||"—")+'</p>'
  +'<div class="info-grid">'
  +'<div><div class="l">区域 / 桌台</div><div class="v">'+esc(x.area||"—")+(x.table?" · "+esc(x.table):"")+'</div></div>'
  +'<div><div class="l">购物车</div><div class="v">'+(x.cartCount?x.cartCount+" 件 · "+money(x.cartAmount):"空")+'</div></div>'
  +'<div><div class="l">登录状态</div><div class="v">'+(x.loggedIn?"已登录":"未登录")+'</div></div>'
  +'<div><div class="l">最后活跃</div><div class="v">'+esc(x.lastActiveAt||"—")+'（'+termSeen(x)+'）</div></div>'
  +'<div><div class="l">登录时间</div><div class="v">'+esc(x.loginAt||"—")+'</div></div>'
  +'<div><div class="l">网络 / IP</div><div class="v">'+esc(x.network||"—")+' · '+esc(x.ip||"—")+'</div></div>'
  +'<div><div class="l">电量</div><div class="v">'+(x.battery>0?x.battery+"%":"—")+'</div></div>'
  +'<div><div class="l">今日下单</div><div class="v">'+(x.todayOrders||0)+' 单 · '+money(x.todayAmount||0)+'</div></div>'
  +'<div><div class="l">账号</div><div class="v">'+(x.role==="客人扫码"?esc(x.account||"—"):"员工账号（不显示）")+'</div></div>'
  +'</div>'
  +'<h3 style="font-size:15px">最近同步下单</h3>'
  +(sync.length?sync.map(function(r){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>'
     +esc(r.time)+" · "+esc(r.waiter)+" · "+esc(r.table)+" · "+esc(r.items)
     +'</span><span class="badge b-free">'+r.latency+' ms 已同步</span></div>'}).join("")
    :'<p class="muted">暂无下单记录</p>')
  +'<div class="foot"><button class="btn pri big" data-act="close">关闭</button></div>',true)}

/* ---------- 退出系统黑金确认窗（登录页退出软件 / 窗口关闭都走这里） ---------- */
function showQuitConfirmModal(){
 showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">点</div>'
  +"<h2>退出系统</h2>"
  +'<p class="logout-sub">确定退出点食成金吗？</p>'
  +'<p class="logout-safe">✓ 营业数据保存在本机，退出不会丢</p>'
  +'<button class="btn big" data-act="upgrade-open" style="width:100%;min-height:56px;font-size:17px;border-radius:16px;margin:0 0 12px;background:#fff;color:#b8860b;border:1.5px solid #c9a86a;font-weight:900">点我升级</button>'
  +'<div class="logout-actions"><button class="btn pri big" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="app-quit-confirm">退出系统</button></div></div>')}
window.__dscjShowQuitConfirm=showQuitConfirmModal;
/* 保存失败阻止退出: 重试/导出/仍要退出三选一, 不无声丢内存数据 */
function showSaveFailQuitModal(){
 showModal("<h2>保存失败，不能直接退出</h2>"
  +"<p>最新营业数据还没保存成功，现在退出会丢。先重试保存，或导出本窗口备份留底。</p>"
  +'<div class="foot"><button class="btn" data-act="close">取消退出</button>'
  +'<button class="btn" data-act="save-conflict-export">导出本窗口备份</button>'
  +'<button class="btn pri big" data-act="app-quit-confirm">重试保存并退出</button>'
  +'<button class="btn danger" data-act="app-quit-force">仍要退出（丢未保存数据）</button></div>',true)}
window.__dscjShowSaveFailQuit=showSaveFailQuitModal;
try{
 if(window.dscjWindow&&window.dscjWindow.onQuitRequest)
  window.dscjWindow.onQuitRequest(showQuitConfirmModal);
 else if(window.electronAPI&&window.electronAPI.onQuitRequest)
  window.electronAPI.onQuitRequest(showQuitConfirmModal);
}catch(e){}
/* ---------- 数据与备份：清除演示 / 正式营业 / 恢复演示 / 完全重置 ----------
   状态机：演示状态 →(清除)→ 已清除演示 →(正式营业)→ 已正式营业（清除/正式/恢复按钮全隐藏）
   恢复演示数据只在完全重置后的空白状态出现；完全重置是唯一能带出恢复按钮的路。
   四个危险按钮都要认证：清除/正式/恢复=当前账号+密码；完全重置=输入
   「我已经了解必须重置系统」+账号+密码。认证连续错 5 次锁定 5 分钟（持久化）。
   每次操作记独立审计（dangerAudit），清除/重置/导入备份都删不掉、改不掉。 */
function canClearDemoData(){
 var rn="";try{rn=currentRoleName()}catch(e){}
 return rn==="集团总经理"||rn==="店长"||!!(typeof currentGroup==="function"&&currentGroup())}
var DEMO_SEED_PROMOS=["工作日午市8.8折","生日赠冰粉","周末满200减40","新客立减10元","饮品第二杯半价","周三招牌菜特价","双人套餐立减30","抖音双人团购餐","外卖满35减8","评价有礼赠冰粉","老带新双方得券","节假日满300减50","1元秒杀冰粉","三人拼团8折","签到7天送凉菜","直播间专享满150减25","开卡送满50减10券","消费满100送满100减15券","集满8点送凉菜","会员日8.8折","生日当天满100减20","一键领满100减15券","储值套餐充1000送120","500积分兑满50减10券","圈人发满100减15券","每满100减15","买招牌菜赠凉菜","凉菜3件50元","学生证8.5折","老人专享8.8折","企业团餐满500减60","消费满100抽奖","签到7天送凉菜","10次卡售价399","礼品卡面额200","限时领满150减30券"];
var DEMO_SEED_COUPONS=["满100减15","新客立减10","满200减30","满300减50","生日专享券","饮品兑换券","外卖满35减8券","老客回头券","9折折扣券","包间专享券"];
var DEMO_SEED_MEMBER_PROMOS=["会员日双倍积分","充值赠送","会员生日礼","老会员回头券","金卡专享满减","积分兑换日"];
var DEMO_SEED_DISHES={d0:"招牌水煮鱼",d1:"毛血旺",d2:"辣子鸡",d3:"回锅肉",d4:"麻婆豆腐",
 d5:"鱼香肉丝",d6:"宫保鸡丁",d7:"干煸豆角",d8:"蒜蓉西兰花",d9:"清炒时蔬",d10:"凉拌黄瓜",
 d11:"夫妻肺片",d12:"口水鸡",d13:"番茄蛋汤",d14:"酸辣汤",d15:"米饭",d16:"担担面",
 d17:"手工水饺",d18:"冰粉",d19:"酸梅汤",d20:"可乐",d21:"鲜榨橙汁",
 dw:"现称活鱼（称重）",dc1:"双人套餐（固定+随机）",dc2:"四人家庭套餐"};
var DEMO_SEED_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐"];
var DEMO_SEED_AREAS=["一楼大厅","二楼包间","露台区","吧台区"];
var DEMO_SEED_TYPES=["散台","圆桌","包间","卡座","吧台","雅间"];
var DEMO_SEED_PRINTERS={"收银台打印机":"192.168.1.101","后厨热菜打印机":"192.168.1.102",
 "凉菜打印机":"192.168.1.103","标签打印机":"192.168.1.104"};
var DEMO_SEED_PEOPLE={hq1:"王总",hq2:"林财务",hq3:"高采购",
 p0_0:"李建国",p0_1:"王小梅",p0_2:"张大厨",p0_3:"刘芳",p0_4:"陈强",p0_5:"赵磊",
 p1_0:"周敏",p1_1:"吴刚",p1_2:"郑师傅",p1_3:"孙丽",p1_4:"钱进",p1_5:"冯雪",
 p2_0:"何勇",p2_1:"褚兰",p2_2:"卫东",p2_3:"蒋欣",p2_4:"沈括",p2_5:"韩梅"};
var DEMO_SEED_STORES={st1:{storeName:"川香小馆（总店）",phone:"13800002222",expire:"2027-12-31"},
 st2:{storeName:"川香小馆（二店）",phone:"13800003333",expire:"2026-12-31"},
 st3:{storeName:"老街面馆",phone:"13700004444",expire:"2027-06-30"}};
var DEMO_DEFAULT_PASSHASH="h:fc83f5dc"; /* 种子演示店出厂默认密码哈希，非真实自设密码 */
function demoArr(k){return Array.isArray(S[k])?S[k]:[]}
function isDemoMember(m){
 if(!m)return false;
 if(String(m.phone||"").indexOf("****")>=0)return true;
 return /^HY100000(0[1-9]|1[0-2])$/.test(String(m.cardNo||""))}
/* split-gpt: isSeedDish 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function isSeedTable(t){
 if(!t)return false;
 var m=/^A([1-8])$/.exec(t.name||"");
 if(m)return t.area==="一楼大厅"&&t.type===(+m[1]%3?"散台":"圆桌");
 if(/^B[1-4]包间$/.test(t.name||""))return t.area==="二楼包间"&&t.type==="包间";
 if(/^C[1-3]$/.test(t.name||""))return t.area==="露台区"&&t.type==="卡座";
 if(/^吧[1-3]$/.test(t.name||""))return t.area==="吧台区"&&t.type==="吧台";
 return false}
function isSeedPrinter(p){return !!p&&DEMO_SEED_PRINTERS[p.name]===p.ip}
function isSeedPerson(p){
 if(!p||p.id==="me")return false;
 if(DEMO_SEED_PEOPLE[p.id]&&DEMO_SEED_PEOPLE[p.id]===p.name)return true;
 return /^p\d+_\d+$/.test(p.id||"")&&/^员工\d+-\d+$/.test(p.name||"")}
function dangerLoginPersonName(){
 /* 只认登录账号自己的名字（资料名/联系人），不认集团联系人，避免把种子人员误留 */
 try{var x=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
  if(x)return (x.profile&&x.profile.name)||x.contact||x.ownerName||"";
  return ""}catch(e){return ""}}
function isSeedStoreAcct(x){
 var s=x&&DEMO_SEED_STORES[x.id];
 return !!s&&x.storeName===s.storeName
  &&(x.phone===s.phone||x.account===s.phone)}
function storeHasRealAuth(x){
 if(!x)return false;
 if(x.license||x.cloudLicense||x.licRequired||x.cloudLicRequired)return true;
 if(x.passHash&&x.passHash!==DEMO_DEFAULT_PASSHASH&&!x._defaultPass
  &&x.passHash!=="server-verified")return true;
 return false}
function isSeedGroup(g){
 return !!g&&g.id==="g1"&&g.name==="川香餐饮集团"&&g.phone==="13800002222"}
function dangerState(){
 if(S.formalBiz)return "formal";
 if(S.afterFullReset)return "reset";
 if(S._demoClearedV1)return "cleared";
 return "demo"}
function dangerStatusText(){
 return {demo:"演示状态",cleared:"已清除演示",formal:"已正式营业",
  reset:"已完全重置待恢复演示"}[dangerState()]}
function dangerAuditEnsure(){
 if(!Array.isArray(S.dangerAudit))S.dangerAudit=[];
 return S.dangerAudit}
function dangerAuditAdd(op,account,count){
 dangerAuditEnsure().unshift({t:localToday()+" "+nowT(),
  account:account||"",op:op,count:count||0});
 S.dangerAudit=S.dangerAudit.slice(0,100)}
function dangerAuthEnsure(){
 if(!S.dangerAuth||typeof S.dangerAuth!=="object")
  S.dangerAuth={fails:0,lockUntil:0};
 return S.dangerAuth}
function dangerLockLeftMs(){
 var a=dangerAuthEnsure();
 return Math.max(0,(a.lockUntil||0)-Date.now())}
function dangerLockText(){
 var ms=dangerLockLeftMs();
 if(!ms)return "";
 var s=Math.ceil(ms/1000);
 return "认证已锁定，还剩 "+Math.floor(s/60)+" 分 "+(s%60)
  +" 秒，锁定期间正确密码也不能执行。"}
function dangerIdentity(){
 var g=(typeof currentGroup==="function")?currentGroup():null;
 var ms=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 if(g&&!ms)return{kind:"group",account:g.phone||"",group:g,
  hasPass:!!g.pass,
  verify:function(pw){var ok=!!g.pass&&passVerify(pw,g.pass);if(ok&&pwNeedsUpgrade(g.pass)){g.pass=passHash(pw);save()}return ok}};
 var x=ms||((typeof currentStore==="function")?currentStore():null);
 if(!x)return null;
 return{kind:"merchant",account:x.account||"",store:x,
  hasPass:!!x.passHash&&x.passHash!=="server-verified",
  verify:function(pw){
   var ok=!!x.passHash&&x.passHash!=="server-verified"
    &&merchantPassVerify(String(x.merchantId),pw,x.passHash);
   if(ok&&pwNeedsUpgrade(x.passHash)){x.passHash=merchantPassHash(String(x.merchantId),pw);save()}
   return ok}}}
/* 认证：账号必须与当前登录账号一致，密码按现有哈希校验。
   连续错 5 次锁定 5 分钟（计数/锁定持久化，刷新绕不过）；成功一次清零。 */
function dangerVerifyAuth(account,pw){
 var left=dangerLockLeftMs();
 if(left)return{ok:false,locked:true,msg:dangerLockText()};
 var id=dangerIdentity();
 if(!id||!id.account)return{ok:false,msg:"没找到当前登录账号，先重新登录"};
 if(!id.hasPass)return{ok:false,
  msg:"当前账号还没设置登录密码，先设置登录密码再操作"};
 var acc=typeof normLoginId==="function"?normLoginId(account)
  :String(account||"").replace(/\s+/g,"");
 var a=dangerAuthEnsure();
 if(acc!==id.account||!id.verify(pw||"")){
  a.fails=(a.fails||0)+1;
  if(a.fails>=5){a.lockUntil=Date.now()+5*60000;a.fails=0;
   flushSave();
   return{ok:false,locked:true,
    msg:"账号或密码不对，已连续错 5 次，认证锁定 5 分钟"}}
  flushSave();
  return{ok:false,msg:"账号或密码不对（连续错 "+a.fails+" 次，错 5 次锁定 5 分钟）"}}
 a.fails=0;a.lockUntil=0;flushSave();
 return{ok:true,account:id.account}}
function dangerAuthFieldsHtml(){
 var id=dangerIdentity();
 var lock=dangerLockText();
 return '<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>当前账号</span><input id="dg-account" autocomplete="username" placeholder="输入当前登录账号" aria-label="当前账号"></label>'
  +'<label class="f"><span>账号密码</span><input id="dg-pass" type="password" autocomplete="current-password" placeholder="输入登录密码" aria-label="账号密码"></label></div>'
  +(id&&id.account?'<p class="muted">当前登录账号：'+esc(id.account)+'</p>':"")
  +(lock?'<p style="color:#c0392b" id="dg-lock">'+esc(lock)+'</p>':"")}
function dangerBackupHtml(){
 return '<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:12px">'
  +'<button class="btn" data-act="backup-export">先导出备份（不含会员）</button>'
  +'<label class="switch"><input type="checkbox" id="dg-backup-ok"> 我已备份或不需要备份</label></div>'}
function dangerReadAuth(){
 var acc=(($ ("#dg-account")||{}).value||"");
 var pw=(($ ("#dg-pass")||{}).value||"");
 return dangerVerifyAuth(acc,pw)}
function dangerBackupChecked(){
 return !!(($ ("#dg-backup-ok")||{}).checked)}
function dangerThemeDefault(){
 return{primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",
  border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,
  shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",
  bgOpacity:0.35,bgBlur:0,glassStyle:"frost",glassBlur:18,glassAlpha:58,
  iconShape:"round",iconScale:100,glassBtn:true,glassIcon:true,
  perfMode:"auto",shineFx:true,
  dishHover:{on:true,preset:"rainbow",
   colors:["#ff3b30","#ff9500","#ffcc00","#34c759","#00c7be","#007aff",
    "#5856d6","#af52de","#ff2d55"]}}}
function demoCustomCount(){
 var n=0,t=S.theme||{},d=dangerThemeDefault();
 ["primary","accent","side","bg","border","text","muted"].forEach(function(k){
  if(t[k]&&t[k]!==d[k])n++});
 if(S.brand&&S.brand.textTpl&&S.brand.textTpl!=="none")n++;
 if(S.brand&&S.brand.name==="川香小馆")n++;
 if(S.customLabels&&((S.customLabels.modules
   &&Object.keys(S.customLabels.modules).length)
  ||(S.customLabels.buttons
   &&Object.keys(S.customLabels.buttons).length)))n++;
 return n}
function demoSettingsCount(){
 var n=0;
 if(S.store&&S.store.name==="川香小馆")n++;
 if(S.smsAccount&&(S.smsAccount.balance||S.smsAccount.totalRecharged))n++;
 if(demoArr("applications").some(isDemoApplication))n++;
 return n}
function isDemoApplication(a){
 if(!a)return false;
 var phones=["13800002222","13800003333","13700004444"];
 var names=["川香小馆（总店）","川香小馆（二店）","老街面馆","川香餐饮集团"];
 return phones.indexOf(a.phone)>=0||names.indexOf(a.storeName)>=0
  ||names.indexOf(a.name)>=0}
function demoAuthCount(){
 var cur=(typeof currentStore==="function")?currentStore():null;
 var cg=(typeof currentGroup==="function")?currentGroup():null;
 var n=demoArr("storeAccounts").filter(function(x){
  return isSeedStoreAcct(x)&&(!cur||x.id!==cur.id)&&!storeHasRealAuth(x)}).length;
 n+=demoArr("groups").filter(function(g){
  return isSeedGroup(g)&&(!cg||g.id!==cg.id)&&!g.pass}).length;
 if(cur&&isSeedStoreAcct(cur)&&!cur.license&&!cur.cloudLicense
  &&cur.expire===DEMO_SEED_STORES[cur.id].expire)n++;
 return n}
function demoPeopleCount(){
 var keepName=dangerLoginPersonName();
 var people=(S.comm&&Array.isArray(S.comm.people))?S.comm.people:[];
 return people.filter(function(p){
  return isSeedPerson(p)&&p.name!==keepName}).length}
function demoClearStats(){
 var dl=(S.delivery&&Array.isArray(S.delivery.orders))?S.delivery.orders:[];
 var bk=(S.bakery&&Array.isArray(S.bakery.reservations))?S.bakery.reservations:[];
 var stockRec=demoArr("stockLedger").length+demoArr("purchaseOrders").length
  +demoArr("inboundDocs").length+demoArr("countSheets").length
  +demoArr("transfers").length+demoArr("issueSheets").length
  +demoArr("stockCloses").length+demoArr("semiJobs").length
  +((S.supply&&Array.isArray(S.supply.orders))?S.supply.orders.length:0);
 var logN=demoArr("logs").length+demoArr("accountOps").length
  +((S.sec&&Array.isArray(S.sec.events))?S.sec.events.length:0)
  +demoArr("couponLog").length+demoArr("couponUseLog").length
  +demoArr("couponVerifyLog").length+demoArr("groupBuyLog").length
  +demoArr("callLogs").length+demoArr("inviteLogs").length
  +demoArr("riskLogs").length+demoArr("reclaimLogs").length
  +demoArr("waiterSync").length+demoArr("reviews").length
  +demoArr("douyinQueue").length
  +((S.wechat&&Array.isArray(S.wechat.pushLog))?S.wechat.pushLog.length:0);
 var seedTpl=demoArr("promos").filter(function(x){return DEMO_SEED_PROMOS.indexOf(x.name)>=0}).length
  +demoArr("coupons").filter(function(x){return DEMO_SEED_COUPONS.indexOf(x.name)>=0}).length
  +demoArr("memberPromos").filter(function(x){return DEMO_SEED_MEMBER_PROMOS.indexOf(x.name)>=0}).length;
 return [
  ["演示菜品",demoArr("dishes").filter(isSeedDish).length],
  ["演示桌台",demoArr("tables").filter(isSeedTable).length],
  ["占用桌台（自建桌恢复空闲）",demoArr("tables").filter(function(t){
    return !isSeedTable(t)
     &&(t.status!=="free"||(t.order&&t.order.length)||t.link)}).length],
  ["演示打印机",demoArr("printers").filter(isSeedPrinter).length],
  ["演示人员",demoPeopleCount()],
  ["演示授权（集团/门店/到期）",demoAuthCount()],
  ["演示系统设置（恢复默认）",demoSettingsCount()],
  ["演示自定义设置（恢复默认黑金）",demoCustomCount()],
  ["账单",demoArr("bills").length],
  ["预订",demoArr("reservations").length+bk.length],
  ["挂单",demoArr("holds").length],
  ["排队 / 等位",demoArr("queue").length+demoArr("waitCall").length+demoArr("resWaitlist").length],
  ["演示会员",demoArr("members").filter(isDemoMember).length],
  ["会员流水",demoArr("memberLedger").length],
  ["有库存数量的原料（清零）",demoArr("inventory").filter(function(i){
    return (i.qty||0)>0||(i.loss||0)>0||(i.batches&&i.batches.length)}).length],
  ["库存流水 / 采购验收等记录",stockRec],
  ["外卖订单",dl.length],
  ["交班 / 日结 / 支付记录",demoArr("handovers").length+demoArr("dayCloses").length+demoArr("payRecords").length],
  ["打印队列 / 记录 / 故障",demoArr("printQueue").length+demoArr("printRecords").length+demoArr("printFaults").length],
  ["日志 / 操作记录",logN],
  ["种子活动 / 优惠券模板",seedTpl],
  ["短信演示充值 / 队列",demoArr("smsRecharges").length+demoArr("smsQueue").length],
  ["演示终端",demoArr("terminals").length]]}
function demoClearTotal(){
 return demoClearStats().reduce(function(n,r){return n+r[1]},0)}
/* 演示系统设置恢复默认：支付商户号/密钥、真实对接凭据、用户录音/自定义语音名、
   管理员授权码、市别绑定一律保留；种子店名清掉，用户改过的真实店名/电话/地址保留。 */
function __fsc105971(__fsL105970){
__fsL105970.seedSt=(seed());
if(S.store&&S.store.name==="川香小馆")S.store.name="";
if(S.store){
  if(S.store.joinPoints===100)S.store.joinPoints=100;
  if(S.store.tableQr&&S.store.tableQr.title==="扫码点餐"
   &&S.store.tableQr.template==="blackgold")
   S.store.tableQr=JSON.parse(JSON.stringify(__fsL105970.seedSt.store.tableQr))}
__fsL105970.keepVoice=(null);
}
function __fsc105972(__fsL105970){
if(S.settings&&S.settings.voice){
  __fsL105970.v=(S.settings.voice);
  __fsL105970.keepVoice={recordings:__fsL105970.v.recordings||[],customNames:__fsL105970.v.customNames||{},
   customCats:__fsL105970.v.customCats||{},exportKeys:__fsL105970.v.exportKeys||[],
   activeRecordingId:__fsL105970.v.activeRecordingId||"",
   systemVoiceURI:__fsL105970.v.systemVoiceURI||"",
   systemVoiceName:__fsL105970.v.systemVoiceName||"",
   systemVoiceLang:__fsL105970.v.systemVoiceLang||""}}
__fsL105970.keepSettings=({});
if(S.settings){
  ["serviceLink","serviceMeeting","serviceQr","weatherCity"].forEach(function(k){
   if(S.settings[k])__fsL105970.keepSettings[k]=S.settings[k]})}
S.settings=JSON.parse(JSON.stringify(__fsL105970.seedSt.settings));
Object.keys(__fsL105970.keepSettings).forEach(function(k){S.settings[k]=__fsL105970.keepSettings[k]});
}
function __fsc105973(__fsL105970){
if(__fsL105970.keepVoice)Object.assign(S.settings.voice,__fsL105970.keepVoice);
if(typeof bizSettings==="function"){
  S.settings.biz={openTime:"09:00",closeTime:"22:00",serviceFeePct:0,
   roundMode:"none",autoClearTable:true,autoPrintBill:true,
   defaultPeople:2,defaultDeposit:0,stockWarn:true,reserveRemindMin:120}}
if(S.priceCfg){
  __fsL105970.markets=(S.priceCfg.markets);
  S.priceCfg={decimals:2,activityOn:true,groupOn:true,specOn:true,
   marketOn:false,lunchStart:"10:30",lunchEnd:"14:00",dinnerStart:"17:00",
   dinnerEnd:"21:00",nightStart:"21:00",nightEnd:"02:00",
   packOn:true,packPer:"item",taxRate:0,taxIncluded:true,
   minQtyOn:true,maxQtyOn:true,priceOrder:"activity-market-spec-base",
   memberStack:true,roundPrice:"none",showMemberPrice:true,
   showBasePrice:true};
  if(Array.isArray(__fsL105970.markets)&&__fsL105970.markets.length)S.priceCfg.markets=__fsL105970.markets}
if(S.checkoutCfg){
  __fsL105970.mgr=(S.checkoutCfg.managerCode||"");
  S.checkoutCfg={allowCombo:true,allowSplit:true,allowAA:true,
   allowFree:true,allowCredit:true,allowPoints:true,pointsPerYuan:100,
   pointsMaxPct:50,allowPrepaid:false,allowInvoice:true,
   minDiscount:0,managerCode:__fsL105970.mgr,freeNeedReason:true,creditNeedName:true,
   creditLimit:0,cashRequireReceived:false,defaultPrint:true,
   defaultCopies:1,defaultDrawer:true,roundDefault:"biz",
   serviceFeeBase:"subtotal",
   payMethods:"微信,支付宝,现金,刷卡,签单,挂账,团购验券,会员余额,免单"}}
__fsL105970.cur=((typeof currentStore==="function")?currentStore():null);
__fsL105970.licOn=(!!(__fsL105970.cur&&(__fsL105970.cur.license||__fsL105970.cur.licRequired||__fsL105970.cur.cloudLicense
  ||__fsL105970.cur.cloudLicRequired)));
S.expiryCfg={remind30:true,remind7:true,remind1:true,
  autoDisable:true,graceDays:__fsL105970.licOn?0:(S.expiryCfg?S.expiryCfg.graceDays||0:0)};
S.cleanup={enabled:true,keepDays:30,lastRun:"",lastCount:0};
}
function __fsc105974(__fsL105970){
if(S.wechat&&!S.wechat.miniAppId&&!S.wechat.mpAppId
  &&!S.wechat.miniSecret&&!S.wechat.mpSecret)
  S.wechat={miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",
   tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]};
if(S.douyin&&!S.douyin.appId&&!S.douyin.secret&&!S.douyin.account)
  S.douyin={appId:"",secret:"",account:"",autoPublish:true,
   publishTime:"11:30",template:"{店名} 扫码点餐",autoActivity:true,
   coupon:20,leads:true};
S.smsAccount={balance:0,totalRecharged:0,totalUsed:0};
if(S.backupMail&&!S.backupMail.enabled&&!S.backupMail.email)
  S.backupMail={enabled:false,email:"",freq:"daily",time:"23:30",
   weekday:1,method:"draft",apiUrl:"",openedBy:"",openedAt:"",
   lastSent:"",lastStatus:""}
}
function resetDemoSystemSettings(){var __fsL105970={__this:this,__args:arguments};var __hs=[__fsc105971,__fsc105972,__fsc105973,__fsc105974];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105970);if(__o&&__o.__r)return __o.v}}
/* 演示自定义设置恢复默认黑金：用户上传 logo、自改品牌名保留（不在这里动）。 */
function resetDemoCustomSettings(){
 var brandName=(S.brand&&S.brand.name&&S.brand.name!=="川香小馆")
  ?S.brand.name:"";
 var maint=(S.sysBrand&&S.sysBrand.maint)||"";
 var hqPhone=S.sysBrand?S.sysBrand.hqPhone:undefined,
  hqWechat=S.sysBrand?S.sysBrand.hqWechat:undefined,
  hqQr=S.sysBrand?S.sysBrand.hqQr:undefined;
 S.brand={name:brandName,slogan:"",font:"serif",tone:"elegant",welcome:"",
  textTpl:"none",textTplSize:100,nameSize:27,nameColor:"",style:"default"};
 S.theme=dangerThemeDefault();
 S.customLabels={modules:{},buttons:{}};
 S.topLayout={order:[],sizes:{}};
 S.moduleLayout={order:[],sizes:{},iconSizes:{}};
 S.buttonLayout={order:[],sizes:{},iconSizes:{}};
 S.cardSizes={dish:{},table:{}};
 S.sysBrand={name:"点食成金",sub:"收银点餐系统",maint:maint,
  hqPhone:hqPhone,hqWechat:hqWechat,hqQr:hqQr};
 if(typeof applyTheme==="function")try{applyTheme()}catch(e){}
 if(typeof applyBrand==="function")try{applyBrand()}catch(e){}}
function cleanPrinterRefs(removedIds){
 if(!removedIds.length)return;
 function bad(id){return removedIds.indexOf(id)>=0}
 if(S.printCfg)["defaultFront","defaultKitchen","backupFront",
  "backupKitchen"].forEach(function(k){
   if(bad(S.printCfg[k]))S.printCfg[k]=""});
 if(S.ticketCfg)Object.keys(S.ticketCfg).forEach(function(k){
  var tc=S.ticketCfg[k];
  if(tc&&bad(tc.printerId))tc.printerId=""});
 if(S.delivery&&S.delivery.printer
  &&bad(S.delivery.printer.printerId))
  S.delivery.printer.printerId=""}
function __fsc105976(__fsL105975){
__fsL105975.keep=function keep(id){return __fsL105975.removedIds.indexOf(id)<0};
}
function __fsc105977(__fsL105975){
if(!S.comm||!__fsL105975.removedIds.length)return {__r:1,v:undefined};
__fsL105975.c=(S.comm);
__fsL105975.c.groups=(__fsL105975.c.groups||[]).filter(function(g){
  g.members=(g.members||[]).filter(__fsL105975.keep);
  g.admins=(g.admins||[]).filter(__fsL105975.keep);
  if(!__fsL105975.keep(g.owner))g.owner="me";
  return g.members.length>0||g.id==="gall"});
}
function __fsc105978(__fsL105975){
Object.keys(__fsL105975.c.msgs||{}).forEach(function(k){
  if(k.indexOf("p:")===0&&!__fsL105975.keep(k.slice(2))){delete __fsL105975.c.msgs[k];return}
  __fsL105975.c.msgs[k]=(__fsL105975.c.msgs[k]||[]).filter(function(m){return __fsL105975.keep(m.from)});
  __fsL105975.c.msgs[k].forEach(function(m){
   m.readBy=(m.readBy||[]).filter(__fsL105975.keep);
   m.at=(m.at||[]).filter(__fsL105975.keep)})});
__fsL105975.c.contactGroups=(__fsL105975.c.contactGroups||[]).map(function(g){
  g.members=(g.members||[]).filter(__fsL105975.keep);return g})
  .filter(function(g){return g.members.length>0});
}
function __fsc105979(__fsL105975){
__fsL105975.c.tasks=(__fsL105975.c.tasks||[]).filter(function(t){
  return __fsL105975.keep(t.from)||(t.to||[]).some(__fsL105975.keep)}).map(function(t){
  t.to=(t.to||[]).filter(__fsL105975.keep);
  t.doneBy=(t.doneBy||[]).filter(__fsL105975.keep);return t});
__fsL105975.c.attend=(__fsL105975.c.attend||[]).filter(function(a){return __fsL105975.keep(a.personId)});
__fsL105975.c.approvals=(__fsL105975.c.approvals||[]).filter(function(a){return __fsL105975.keep(a.personId)});
__fsL105975.c.shifts=(__fsL105975.c.shifts||[]).filter(function(a){return __fsL105975.keep(a.personId)})
}
function cleanCommRefs(removedIds){var __fsL105975={__this:this,__args:arguments};__fsL105975.removedIds=removedIds;var __hs=[__fsc105976,__fsc105977,__fsc105978,__fsc105979];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105975);if(__o&&__o.__r)return __o.v}}
