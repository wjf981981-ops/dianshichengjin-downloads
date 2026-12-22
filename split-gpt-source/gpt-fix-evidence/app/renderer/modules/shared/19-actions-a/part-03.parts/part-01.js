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
