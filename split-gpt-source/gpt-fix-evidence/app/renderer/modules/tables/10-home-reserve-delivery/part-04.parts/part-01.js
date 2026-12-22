/* split-deep2: modules/tables/10-home-reserve-delivery.js 第2278-3003行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc101137(__fsL101136){
__fsL101136.mins=function mins(t){var p=String(t||"").split(":");
  return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0)};
}
function __fsc101138(__fsL101136){
__fsL101136.todayS=(localToday());__fsL101136.nowHM=(nowT());
__fsL101136.all=(resScope(S.reservations,"sales").filter(function(r){return r.date===__fsL101136.todayS}));
__fsL101136.pend=(__fsL101136.all.filter(function(r){return r.status==="待到店"})
  .sort(function(a,b){return a.time<b.time?-1:a.time>b.time?1:0}));
__fsL101136.arrived=(__fsL101136.all.filter(function(r){return r.status==="已到店"||r.status==="已核销"||r.status==="已完成"}));
__fsL101136.waitN=(waitCount());
__fsL101136.freeN=(S.tables.filter(function(t){return t.status!=="busy"&&!t.link}).length);
__fsL101136.q=(String(window._fdQ||"").trim());
__fsL101136.list=(__fsL101136.pend.filter(function(r){return !__fsL101136.q||(r.name||"").indexOf(__fsL101136.q)>=0
  ||(r.phone||"").indexOf(__fsL101136.q)>=0}));
__fsL101136.nowM=(__fsL101136.mins(__fsL101136.nowHM));
}
function __fsc101139(__fsL101136){
__fsL101136.h=('<div class="card" id="fdToday"><h3 style="font-size:22px">前台迎宾'
  +' <span class="muted" style="font-size:14px">'+esc(__fsL101136.todayS)+' '+esc(__fsL101136.nowHM)+'</span></h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center;'
  +'padding:10px 14px;border:1.5px solid #c9a86a;border-radius:14px;'
  +'background:rgba(255,255,255,.55);font-size:17px">'
  +'<span>今日待到店 <b style="font-size:22px">'+__fsL101136.pend.length+' 单</b></span>'
  +'<span>已到店 <b style="font-size:22px">'+__fsL101136.arrived.length+' 单</b></span>'
  +'<span>等位中 <b style="font-size:22px">'+__fsL101136.waitN+' 组</b></span>'
  +'<span>空闲桌 <b style="font-size:22px">'+__fsL101136.freeN+' 桌</b></span>'
  +'<span>今日任务 <b style="font-size:22px">'
  +S.reserveTasks.filter(function(t){return !t.done&&t.due<=__fsL101136.todayS}).length+'</b></span>'
  +'<span>已确认核餐 <b style="font-size:22px">'
  +__fsL101136.all.filter(function(r){return r.checkStatus==="已确认"}).length+' 单</b></span>'
  +'<span>未核餐 <b style="font-size:22px;color:#c62828">'
  +__fsL101136.pend.filter(function(r){return r.checkStatus!=="已确认"}).length+' 单</b></span>'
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
     var rs=__fsL101136.all.filter(function(r){return (typeof marketNameAt==="function"?marketNameAt(r.time):"")===mn
       ||(mn==="午市"&&r.time<"15:00")||(mn==="晚市"&&r.time>="15:00")});
     return '<span style="border:1px solid #c9a86a;border-radius:10px;padding:6px 12px">'+mn+" 预订 "
      +rs.length+"单/"+rs.reduce(function(n,r){return n+(r.people||0)},0)+"人</span>"}).join("")
  +'</div>'
  +fdBoardHtml(__fsL101136.pend)
  +'<div class="row" style="margin-top:14px;gap:10px;align-items:center">'
  +'<input id="fd-q" placeholder="搜姓名 / 电话找客人" value="'+esc(__fsL101136.q)+'" '
  +'oninput="fdSearch(this.value)" aria-label="搜姓名电话" '
  +'style="flex:1 1 220px;min-width:0;font-size:18px;padding:12px 14px">'
  +(__fsL101136.q?'<button class="btn" data-act="fd-clear">清空</button>':"")
  +'</div>'
  +'<h3 style="margin-top:18px">今日预订（'+__fsL101136.list.length+' 单）</h3>');
if(!__fsL101136.list.length)__fsL101136.h+='<p class="muted">'+(__fsL101136.q?"没找到这个客人":"今日暂无待到店预订")+'</p>';
 else __fsL101136.h+='<div style="overflow-x:auto"><table><tr><th>时间</th><th>客人</th>'
  +'<th>人数</th><th>桌台</th><th>市别</th><th>订金</th><th>预点菜</th>'
  +'<th>状态</th><th>操作</th></tr>'
  +__fsL101136.list.map(function(r){
    var diff=__fsL101136.mins(r.time)-__fsL101136.nowM;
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
if(__fsL101136.arrived.length)__fsL101136.h+='<h3 style="margin-top:18px">已到店（'+__fsL101136.arrived.length+' 单）</h3>'
  +__fsL101136.arrived.map(function(r){return '<div class="row" style="padding:7px 0;'
   +'border-bottom:1px solid var(--line)"><b>'+esc(r.time)+' '+esc(r.name)
   +'</b><span>'+esc(r.table||"")+' · '+r.people+'人</span>'
   +'<span class="badge b-free">已到店</span></div>'}).join("");
__fsL101136.h+='<h3 style="margin-top:20px">等位（'+__fsL101136.waitN+' 组）</h3>'
  +waitNowHtml()
  +'<div id="fdWaitList">'+waitListHtml()+'</div>'
  +'</div>';
return {__r:1,v:(__fsL101136.h)};
}
function frontDeskHtml(){var __fsL101136={__this:this,__args:arguments};var __hs=[__fsc101137,__fsc101138,__fsc101139];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101136);if(__o&&__o.__r)return __o.v}}
function __fsc434(L){
L.distBars=function distBars(map){
 var keys=Object.keys(map).sort(function(a,b){return map[b]-map[a]});
 var max=keys.length?map[keys[0]]:1;
 return keys.map(function(k){
  return '<div class="bar-row"><span class="bl">'+esc(k)+'</span>'
   +'<span class="bar" style="width:'+Math.max(4,Math.round(map[k]/max*180))+'px"></span>'
   +"<b>"+map[k]+" 单</b></div>"}).join("")||'<p class="muted">暂无数据</p>'};
}
function __fsp438(L){return ('<div class="card res-sec" id="resList"><h3>预订单 · '
 +(resAllDates?"全部日期":esc(resDate)+" "+esc(typeof marketNameAt==="function"?marketNameAt(nowT()):""))
 +" · "+L.listBase.filter(function(r){return r.table}).length+"桌/"
 +L.listBase.reduce(function(n,r){return n+(r.people||0)},0)+"人（"+L.listBase.length+" 单）</h3>"
 +'<div class="tabs">'
 +["全部","接单人","桌位","来源","电话","姓氏"].map(function(g){
   return '<button class="'+(L._rgb===g?"on":"")+'" data-act="res-groupby" data-v="'+g+'">'+g+"</button>"}).join("")
 +'</div><div class="tabs">'
 +["全部","待到店","已到店","已取消","爽约"].map(function(st){
   return '<button class="'+(resStatusF===st?"on":"")+'" data-act="res-status" data-v="'+st+'">'+st+"</button>"}).join("")
 +'<button class="'+(resAllDates?"on":"")+'" data-act="res-alldates">'
 +(resAllDates?"只看所选日期":"看全部日期")+"</button>"
 +'<button data-act="reserve-export">导出预订客情报表</button>'+bulkBtn("reserve")+'</div>')}
function __fsc445(L){
L._key=(function(r){return L.__up._rgb==="接单人"?(r.sales||"未分配")
     :L.__up._rgb==="桌位"?(r.table||"未指定桌台"):L.__up._rgb==="来源"?(r.source||"电话")
     :L.__up._rgb==="电话"?(r.phone||"未留电话"):L.__up._rgb==="姓氏"?(r.name||"").slice(0,1):""});
if(L.__up._rgb!=="全部")L.__up.listBase=L.__up.listBase.slice().sort(function(a,b){
     return L._key(a)<L._key(b)?-1:L._key(a)>L._key(b)?1:(a.date+a.time)<(b.date+b.time)?-1:1});
L._last=(null);
}
function __fsc446(L){
return {__r:1,v:(L.__up.listBase.map(function(r){
   var _gh="";if(L.__up._rgb!=="全部"&&L._key(r)!==L._last){L._last=L._key(r);
     var _gn=L.__up.listBase.filter(function(x){return L._key(x)===L._last}).length;
     _gh='<tr><td colspan="10" style="background:#f3e5c3;font-weight:800">'
      +esc(L.__up._rgb)+"："+esc(L._last)+"（"+_gn+" 单）</td></tr>"}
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
    +"</td></tr>"}).join(""))}
}
function __fsd444(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc445,__fsc446];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp443(L){return (function (){return __fsd444(L,this,arguments)})}
function __fsp442(L){return (__fsp443(L)())}
function __fsp441(L){return ((('<table><tr><th>客人</th><th>日期时间</th><th>桌台人数</th><th>宴会/来源</th>'
  +'<th>订台销售</th><th>押金</th><th>预点菜</th><th>预估/签单</th><th>状态</th><th>操作</th></tr>') + __fsp442(L)))}
function __fsp440(L){return ((__fsp441(L) + ("</table>")))}
function __fsp439(L){return (((L.listBase.length)?__fsp440(L):('<div class="muted">暂无预订</div>')))}
function __fsp437(L){return ((__fsp438(L) + __fsp439(L)))}
function __fsp436(L){return ((__fsp437(L) + (resDeepParts().wait)))}
function __fsp435(L){return ((__fsp436(L) + ("</div>")))}
function __fsp483(L){return ('<div class="card res-sec" id="resNew"><h3>新增预订</h3>'
 +(L.rvF.fromCall?'<div class="row" style="margin-bottom:12px"><span class="badge b-res">📞 来电接预订</span>'
   +'<b>'+esc(maskPhone(L.rvF.phone||""))+'</b>'+(L.rvF.name?'<span>'+esc(L.rvF.name)+"</span>":"")
   +'<span class="muted">填时间人数桌台，可先预点菜，再点添加预订</span>'
   +'<button class="mini" data-act="call-book-cancel">取消来电标记</button></div>':"")
 +'<div class="grid2">'
 +'<label class="f"><span>客人姓名</span><input id="rv-name" value="'+esc(L.rvF.name||"")+'" placeholder=""></label>'
 +'<label class="f"><span>联系电话（输电话查老客）</span><input id="rv-phone" value="'+esc(L.rvF.phone||"")+'" placeholder="手机号" oninput="rvPhoneLookup(this.value)"></label>'
 +'<label class="f"><span>称呼</span><select id="rv-gender">'
 +["","先生","女士"].map(function(g){return '<option value="'+g+'"'+selA(g,L.rvF.gender)+">"+(g||"请选择")+"</option>"}).join("")+"</select></label>"
 +'<div id="rv-cust-hint" style="grid-column:1/-1"></div>'
 +'<label class="f"><span>预订日期</span><input id="rv-date" type="date" value="'+esc(L.rvF.date||resDate)+'"></label>'
 +'<label class="f"><span>到店时间</span><input id="rv-time" type="time" value="'+esc(L.rvF.time||"18:30")+'"></label>'
 +'<label class="f"><span>人数</span><input id="rv-people" type="number" value="'+esc(L.rvF.people||"4")+'" min="1"></label>'
 +'<label class="f"><span>摆台桌数</span><input id="rv-tablecount" type="number" min="1" value="'+esc(L.rvF.tableCount||"1")+'"></label>'
 +'<label class="f"><span>桌台</span><select id="rv-table">'
 +S.tables.map(function(t){return "<option"+selA(t.name,L.rvF.table)+">"+esc(t.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>客户分类</span><select id="rv-custlevel">'
 +["普通","重要","高价值"].map(function(g){return "<option"+selA(g,L.rvF.custLevel)+">"+g+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>餐单类型</span><select id="rv-menutype">'
 +["普通用餐","宴会套餐","商务套餐","生日套餐","婚宴套餐","自助餐"].map(function(g){return "<option"+selA(g,L.rvF.menuType)+">"+g+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>客户单位</span><input id="rv-unit" value="'+esc(L.rvF.unit||"")+'" placeholder="请输入/选择"></label>'
 +'<label class="f"><span>部门</span><input id="rv-dept" value="'+esc(L.rvF.dept||"")+'" placeholder="请输入"></label>'
 +'<label class="f"><span>职务</span><input id="rv-title" value="'+esc(L.rvF.title||"")+'" placeholder="请输入"></label>'
 +'<label class="f"><span>宴会类型</span><select id="rv-banquet">'
 +L.banquets.map(function(b){return "<option"+selA(b,L.rvF.banquet)+">"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>来源渠道</span><select id="rv-source">'
 +L.sources.map(function(b){return "<option"+selA(b,L.rvF.source)+">"+b+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>订台销售 / 销售经理</span><select id="rv-sales">')}
function __fsp484(L){return ((function(){var _smMe=salesMgrLockedMe();
    var sms=_smMe?[_smMe]:salesManagers();
    var cur=_smMe||L.rvF.sales||sms[0]||"小王";
    if(sms.indexOf(cur)<0)sms=[cur].concat(sms);
    return sms.map(function(n){
     return '<option'+(n===cur?" selected":"")+">"+esc(n)+"</option>"}).join("")})())}
function __fsp482(L){return ((__fsp483(L) + __fsp484(L)))}
function __fsp481(L){return ((__fsp482(L) + ('</select></label>')))}
function __fsp480(L){return ((__fsp481(L) + ('<label class="f"><span>押金（元）</span><input id="rv-deposit" type="number" value="')))}
function __fsp485(L){return (esc(L.rvF.deposit||"0"))}
function __fsp479(L){return ((__fsp480(L) + __fsp485(L)))}
function __fsp478(L){return ((__fsp479(L) + ('" min="0"></label>')))}
function __fsp477(L){return ((__fsp478(L) + ('<label class="f"><span>押金状态</span><select id="rv-deposit-status">')))}
function __fsp476(L){return ((__fsp477(L) + ("<option")))}
function __fsp475(L){return ((__fsp476(L) + (selA("未收",L.rvF.depositStatus))))}
function __fsp474(L){return ((__fsp475(L) + (">未收</option><option")))}
function __fsp473(L){return ((__fsp474(L) + (selA("已收",L.rvF.depositStatus))))}
function __fsp472(L){return ((__fsp473(L) + (">已收</option></select></label>")))}
function __fsp471(L){return ((__fsp472(L) + ('<label class="f"><span>押金方式</span><select id="rv-deposit-method"><option>现金</option><option>微信</option><option>支付宝</option><option>刷卡</option></select></label>')))}
function __fsp470(L){return ((__fsp471(L) + ('<label class="f"><span>押金交易号</span><input id="rv-deposit-trade" placeholder="交易号"></label>')))}
function __fsp469(L){return ((__fsp470(L) + ('<label class="f"><span>预估消费（元）</span><input id="rv-est" type="number" value="')))}
function __fsp486(L){return (esc(L.rvF.est||""))}
function __fsp468(L){return ((__fsp469(L) + __fsp486(L)))}
function __fsp467(L){return ((__fsp468(L) + ('" placeholder=""></label>')))}
function __fsp466(L){return ((__fsp467(L) + ('<label class="f"><span>预点菜</span><input id="rv-preorder" readonly value="')))}
function __fsp465(L){return ((__fsp466(L) + (esc(preOrderText(rvDraftPre)))))}
function __fsp464(L){return ((__fsp465(L) + ('" placeholder="点下面预点菜选菜"></label>')))}
function __fsp463(L){return ((__fsp464(L) + ('<label class="f"><span>预点菜金额（元）</span><input id="rv-preamount" type="number" readonly value="')))}
function __fsp462(L){return ((__fsp463(L) + (orderTotal(rvDraftPre))))}
function __fsp461(L){return ((__fsp462(L) + ('" min="0"></label>')))}
function __fsp460(L){return ((__fsp461(L) + ('<label class="f"><span>签单单位</span><input id="rv-sign" value="')))}
function __fsp487(L){return (esc(L.rvF.sign||""))}
function __fsp459(L){return ((__fsp460(L) + __fsp487(L)))}
function __fsp458(L){return ((__fsp459(L) + ('" placeholder=""></label>')))}
function __fsp457(L){return ((__fsp458(L) + ('<label class="f"><span>备注</span><input id="rv-note" value="')))}
function __fsp488(L){return (esc(L.rvF.note||""))}
function __fsp456(L){return ((__fsp457(L) + __fsp488(L)))}
function __fsp455(L){return ((__fsp456(L) + ('" placeholder="备注"></label>')))}
function __fsp454(L){return ((__fsp455(L) + ('</div><div class="row" style="margin-top:12px">')))}
function __fsp453(L){return ((__fsp454(L) + ('<button class="btn teal big" data-act="reserve-preorder-draft">预点菜（像开台一样选菜）</button>')))}
function __fsp452(L){return ((__fsp453(L) + (rvDraftPre.length?'<span><b>已预点 '+rvDraftPre.reduce(function(n,i){return n+i.qty},0)+' 份 · '
   +money(orderTotal(rvDraftPre))+'</b> <span class="muted">'+esc(preOrderText(rvDraftPre))+'</span></span>'
   +'<button class="btn" data-act="pre-draft-clear">清空预点菜</button>':"")))}
function __fsp451(L){return ((__fsp452(L) + ('</div><div class="row" style="margin-top:12px;flex-wrap:wrap;gap:10px">')))}
function __fsp450(L){return ((__fsp451(L) + ('<button class="btn pri big" data-act="reserve-add">预订</button>')))}
function __fsp449(L){return ((__fsp450(L) + ('<button class="btn big" data-act="reserve-add-sms">预订并短信（短信未接通·入队列）</button>')))}
function __fsp448(L){return ((__fsp449(L) + ('<button class="btn big" data-act="reserve-form-cancel">取消</button>')))}
function __fsp447(L){return ((__fsp448(L) + ('<button class="btn" data-act="reserve-dupcheck">防撞单</button></div></div>')))}
function __fsc489(L){
ensureReserveCfg();
if(preOrderCtx)return {__r:1,v:(vPreOrder())}
L.rp=(S.reservePay);L.cfg=(S.reserveCfg);L.todayS=(localToday());
L.todayRes=(resScope(S.reservations,"sales").filter(function(r){return r.date===L.todayS}));
L.pendingToday=(L.todayRes.filter(function(r){return r.status==="待到店"}));
L.pendingAll=(resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"}));
L.arrivedAll=(resScope(S.reservations,"sales").filter(function(r){return r.status==="已到店"}));
L.noshowAll=(resScope(S.reservations,"sales").filter(function(r){return r.status==="爽约"}));
L.depositHeld=(L.pendingAll.reduce(function(s,r){return s+(r.depositStatus==="已收"?r.deposit:0)},0));
L.depositDue=(L.pendingAll.filter(function(r){return r.depositStatus==="未收"&&r.deposit>0}));
L.preCount=(L.pendingAll.filter(function(r){return r.preOrder}).length);
L.signDue=(resScope(S.reservations,"sales").filter(function(r){return r.signUnit&&r.signStatus==="待结"}));
L.riskCusts=(resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]!=="正常"}));
L.idleTonight=(idleSlots(L.todayS)[1]);
L.overdue=(resScope(S.reserveTasks,"owner").filter(function(t){return !t.done&&t.due<L.todayS}));
L.h=('<div class="hero res-hero hero-row"><div class="h-store">预订管理'
 +(reserveAccess()&&L.rp.enabled&&!L.rp.unlocked?' <span style="font-size:14px">试用剩 '+reserveTrialLeft()+' 天</span>':"")
 +'</div>'
 +'<div class="hero-stats">'
 +'<div><div class="v gold">'+L.pendingToday.length+' 单</div><div class="l">今日待到店</div></div>'
 +'<div><div class="v">'+L.pendingAll.length+' 单</div><div class="l">全部待到店</div></div>'
 +'<div><div class="v">'+money(L.depositHeld)+'</div><div class="l">押金已收待抵扣</div></div>'
 +'<div><div class="v">'+L.preCount+' 单</div><div class="l">已预点菜</div></div>'
 +'<div><div class="v">'+L.idleTonight.idleRooms.length+' 间</div><div class="l">今晚闲置包间</div></div>'
 +'<div><div class="v">'+L.riskCusts.length+' 位</div><div class="l">风控关注客户</div></div>'
 +'</div></div>'
+'<div class="res-sec" id="resCal">'+reserveCalendar()+"</div>"
+'<div class="res-sec" id="resMap">'+reserveTableMap()+"</div>");
L._rmo=(resMenuOrder());
L.tabs=(L._rmo.map(function(id){return RES_MENU_DEF.filter(function(t){return t[0]===id})[0]})
 .filter(function(t){return t&&!menuIsHidden("reserve",t[0])}));
L.RES_GROUPS=([["日常预订",["resMap","resCal","resNew","resList","resIdle","resConflict"]],
 ["客户管理",["resRemind","resCust","resRisk"]],
 ["押金签单",["resMoney"]],
 ["销售管理",["resSalesMgr","resSales"]],
 ["任务中心",["resTask"]],
 ["宴会管理",["resBanquetBook","resBanquetMenu","resBanquetSched","resBanquetFollow"]],
 ["通知触达",["resInvite","resCall","resSms"]],
 ["预订报表",["resReport"]],
 ["设置",["resTableCfg","resCfg"]]]);
L.h+='<div class="tabs res-menu-tabs" data-menu-pool="reserve">'
 +L.RES_GROUPS.map(function(gr){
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
 return {__r:1,v:(L.h+'<div class="card" style="padding:12px 16px"><h3 style="margin:0 0 8px;font-size:16px">收费模块'
 +' · '+esc(window._resGroupOpen||"日常预订")+'</h3>'
 +'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">'
 +'<span class="muted">'+L.rp.price+"/"+esc(L.rp.period)
 +(L.rp.trialStart?" · 试用已结束":"")+'</span><span class="grow"></span>'
 +(L.rp.trialStart?"":'<button class="btn" data-act="reserve-trial">免费试用 '+L.rp.trialDays+' 天</button>')
 +'<button class="btn pri" data-act="reserve-pay">付费解锁 '+L.rp.price+"/"+esc(L.rp.period)+"</button>"
 +"</div></div>")}}
}
function __fsc490(L){
L.weekRes=(resScope(S.reservations,"sales").filter(function(r){
 return r.date>=L.todayS&&r.date<=resDateOffset(7)&&r.status==="待到店"}));
L.srcMap=({});L.banMap=({});
resScope(S.reservations,"sales").forEach(function(r){
 if(r.status==="已取消")return;
 L.srcMap[r.source]=(L.srcMap[r.source]||0)+1;
 L.banMap[r.banquet]=(L.banMap[r.banquet]||0)+1});
L.h+=salesMgrHtml();
L.h+=banquetHtml();
L.h+=conflictHtml();
L.listBase=(resAllDates?resScope(S.reservations,"sales").slice()
 :resScope(S.reservations,"sales").filter(function(r){return r.date===resDate}));
if(resStatusF!=="全部")L.listBase=L.listBase.filter(function(r){return r.status===resStatusF});
L.listBase.sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1});
L._rgb=(window._resGroupBy||"全部");
void((L.h += __fsp435(L)));
L.h+=reserveReportHtml();
L.banquets=(["散客","生日宴","婚宴","订婚宴","商务宴请","满月酒","寿宴","公司聚餐","谢师宴","乔迁宴"]);
L.sources=(["电话","微信","小程序","美团","抖音","大众点评","销售邀约","到店","老客转介绍"]);
L.rvF=(rvDraftForm||{});
void((L.h += __fsp447(L)));
L.reminds=([]);
L.nowD=(new Date());
}
function __fsc491(L){
resScope(S.custFiles,"owner").forEach(function(c){
 if(c.anniversary){
  var parts=c.anniversary.split("-");
  var ann=new Date(L.nowD.getFullYear(),parseInt(parts[0],10)-1,parseInt(parts[1],10));
  var diff=Math.ceil((ann-L.nowD)/86400000);
  if(diff>=0&&diff<=7)L.reminds.push(""+c.name+" 纪念日/生日 "+c.anniversary+"（"+diff+"天后），归属 "+c.owner+"")}
 if(c.level==="高价值"&&c.lastVisit){
  var gap=Math.floor((L.nowD-new Date(c.lastVisit))/86400000);
  if(gap>=15)L.reminds.push("高价值客户 "+c.name+" 已 "+gap+" 天未到店（累计消费 "+money(c.totalSpent)+"），归属 "+c.owner+"")}});
L.pendingToday.forEach(function(r){
 L.reminds.push("今日预订 "+r.time+" "+r.name+" "+r.people+"人 "+r.table+"（"+r.banquet+"，销售 "+r.sales+"）"
  +(r.depositStatus==="未收"&&r.deposit>0?"，押金 "+money(r.deposit)+" 待收":"")
  +(r.preOrder?"，预点菜："+r.preOrder:""))});
L.pendingAll.filter(function(r){return r.date===resDateOffset(1)&&r.banquet!=="散客"}).forEach(function(r){
 L.reminds.push("明日宴会 "+r.time+" "+r.name+" "+r.banquet+" "+r.table+"")});
L.overdue.forEach(function(t){L.reminds.push("逾期任务："+t.title+"（"+t.owner+"，应于 "+t.due+" 完成）")});
if(L.idleTonight.idleRooms.length&&L.cfg.idlePush)
 L.reminds.push("闲钟："+L.idleTonight.idleRooms.map(function(t){return t.name}).join("、")
  +" 未订满");
L.signDue.forEach(function(r){
 L.reminds.push("签单待结："+r.signUnit+" "+r.name+" "+r.date+" 预估 "+money(r.estAmount)+"")});
L.h+='<div class="card res-sec" id="resRemind"><h3>客情提醒（'+L.reminds.length+' 条）</h3>'
 +(L.reminds.length?L.reminds.map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'+esc(x)+"</div>"}).join("")
  :'<p class="muted">暂无提醒</p>')+resDeepParts().cust+"</div>";
}
function __fsc492(L){
L.h+='<div class="card res-sec" id="resCust"><h3>客户档案（'+resScope(S.custFiles,"owner").length
 +' 位）</h3>'
 +'<table><tr><th>客户</th><th>电话/来源</th><th>等级标签</th><th>消费/到店</th><th>信用/风控</th>'
 +'<th>忌口偏好</th><th>纪念日</th><th>归属</th><th>最近到店/跟进</th><th>操作</th></tr>'
 +resScope(S.custFiles,"owner").slice().sort(function(a,b){return (b.totalSpent||0)-(a.totalSpent||0)}).map(function(c){
  var lab=custRiskLabel(c);
  return "<tr><td><b>"+esc(c.name)+"</b>"
   +(c.company?"<br><span class=\"muted\">"+esc(c.company)+(c.title?" · "+esc(c.title):"")+"</span>":"")
   +"</td><td>"+esc(maskPhone(c.phone))+"<br><span class=\"muted\">"+esc(c.source)+"</span></td>"
   +"<td>"+(c.level==="高价值"?'<span class="badge b-res">高价值</span>':esc(c.level))
   +"<br><span class=\"muted\">"+esc(c.tags||"—")+"</span></td>"
   +"<td>"+money(c.totalSpent)+"<br><span class=\"muted\">到店 "+c.visitCount+" 次</span></td>"
   +"<td>信用 "+c.credit+" 分<br><span class=\"badge "+lab[1]+"\">"+lab[0]+"</span>"
   +"<br><span class=\"muted\">爽约 "+c.noShow+" · 取消 "+c.cancelCount+"</span></td>"
   +"<td>"+esc(c.taboo||"—")+"<br><span class=\"muted\">"+esc(c.pref||"—")+"</span></td>"
   +"<td>"+esc(c.anniversary||"—")+"</td><td>"+esc(c.owner)+"</td>"
   +"<td>"+esc(c.lastVisit||"—")+(c.lastFollow?"<br><span class=\"muted\">跟进 "+esc(c.lastFollow)+"</span>":"")+"</td>"
   +'<td><button class="mini" data-act="cust-book" data-id="'+c.id+'">订座</button>'
   +'<button class="mini" data-act="cust-follow" data-id="'+c.id+'">跟进任务</button>'
   +'<button class="mini" data-act="cust-sms" data-id="'+c.id+'">发邀约短信</button>'
   +(lab[0]==="黑名单"
     ?'<button class="mini" data-act="cust-unblack" data-id="'+c.id+'">解除黑名单</button>'
     :'<button class="mini red" data-act="cust-black" data-id="'+c.id+'">拉黑</button>')
   +"</td></tr>"}).join("")+"</table>"
 +'<div class="grid2" style="margin-top:16px">'
 +'<label class="f"><span>客户姓名</span><input id="cf-name"></label>'
 +'<label class="f"><span>手机号</span><input id="cf-phone"></label>'
 +'<label class="f"><span>公司/单位</span><input id="cf-company" placeholder="签单单位"></label>'
 +'<label class="f"><span>职称</span><input id="cf-title" placeholder="职称"></label>'
 +'<label class="f"><span>等级</span><select id="cf-level"><option>普通</option><option>重要</option><option>高价值</option></select></label>'
 +'<label class="f"><span>标签</span><input id="cf-tags" placeholder="标签"></label>'
 +'<label class="f"><span>纪念日/生日</span><input id="cf-ann" placeholder="12-20"></label>'
 +'<label class="f"><span>忌口</span><input id="cf-taboo" placeholder="忌口"></label>'
 +'<label class="f"><span>偏好</span><input id="cf-pref" placeholder="备注"></label>'
 +'<label class="f"><span>归属员工</span><input id="cf-owner" placeholder="小王" value="'+esc(salesMgrLockedMe())+'"></label>'
 +'<label class="f"><span>来源</span><select id="cf-source">'
 +L.sources.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>信用分</span><input id="cf-credit" type="number" value="90" min="0" max="100"></label>'
 +'</div><div class="row"><button class="btn pri" data-act="cust-add">保存客户档案</button></div>'
 +'<h3 style="font-size:15px;margin-top:22px">客户资源回收</h3>'
 +''
 +'<div class="row"><label>离职员工 <input id="cf-leaver" placeholder="姓名"></label>'
 +'<label>回收到 <input id="cf-receiver" placeholder="职称"></label>'
 +'<button class="btn danger" data-act="cust-reclaim">回收客户资源</button></div>'
 +(resScope(S.reclaimLogs,"receiver").length?'<div style="margin-top:12px">'
   +resScope(S.reclaimLogs,"receiver").slice(0,5).map(function(x){
     return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">'
      +esc(x.time)+" · "+esc(x.leaver)+" → "+esc(x.receiver)+" · "+esc(x.detail)+"</div>"}).join("")
   +"</div>":"")
 +"</div>";
L.staff=(salesStaffList().map(salesStats)
 .filter(function(x){return !salesMgrLockedMe()||x.name===salesMgrLockedMe()})
 .sort(function(a,b){return b.bookAmt-a.bookAmt}));
L.maxBook=(Math.max.apply(null,L.staff.map(function(x){return x.bookAmt}).concat([1])));
L.h+='<div class="card res-sec" id="resSales"><h3>销售业绩 · 订台排行（提成率 '+L.cfg.commissionRate+'%）</h3>'
 +'<table><tr><th>销售</th><th>订台</th><th>待到店/已到店</th><th>订台额（预估）</th><th>到店营收</th>'
 +'<th>押金已收</th><th>爽约</th><th>名下客户</th><th>任务完成</th><th>月目标完成率</th><th>预估提成</th></tr>'
 +L.staff.map(function(x,i){
  return "<tr><td><b>"+(i===0?"👑 ":"")+esc(x.name)+"</b></td><td>"+x.total+" 单</td>"
   +"<td>"+x.pending+" / "+x.arrived+"</td>"
   +"<td>"+money(x.bookAmt)+'<div class="bar" style="width:'
   +Math.max(4,Math.round(x.bookAmt/L.maxBook*130))+'px;margin-top:6px"></div></td>'
   +"<td>"+money(x.arrivedAmt)+"</td><td>"+money(x.deposit)+"</td>"
   +"<td>"+x.noshow+" 单</td><td>"+x.custs+" 位</td>"
   +"<td>"+x.tasksDone+"/"+x.tasksAll+"</td>"
   +"<td>"+x.rate+"%<br><span class=\"muted\">目标 "+money(x.target)+"</span></td>"
   +"<td>"+money(x.commission)+"</td></tr>"}).join("")+"</table>"
 +'<div class="grid2" style="margin-top:16px">'
 +resScope(S.salesTargets,"name").map(function(x){
   return '<label class="f"><span>'+esc(x.name)+' 月订台目标（元）</span>'
    +'<input data-sales-target="'+esc(x.name)+'" type="number" value="'+x.target+'"></label>'}).join("")
 +'</div><div class="row"><button class="btn pri" data-act="sales-target-save">保存销售目标</button></div></div>';
}
