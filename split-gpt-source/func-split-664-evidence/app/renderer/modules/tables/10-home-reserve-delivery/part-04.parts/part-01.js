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
function __fsc493(L){
L.h+='<div class="card res-sec" id="resRisk"><h3>客户风控</h3>'
 +'<div class="row" style="margin-bottom:14px"><button class="btn pri" data-act="risk-scan">一键风控扫描</button>'
 +'<span class="badge b-black">黑名单 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="黑名单"}).length+' 位</span>'
 +'<span class="badge b-risk">关注 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="关注"}).length+' 位</span>'
 +'<span class="badge b-ok">正常 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="正常"}).length+' 位</span></div>'
 +(L.riskCusts.length?'<table><tr><th>客户</th><th>电话</th><th>信用分</th><th>爽约/取消</th><th>风控等级</th><th>归属</th><th>处置</th></tr>'
   +L.riskCusts.map(function(c){var lab=custRiskLabel(c);
    return "<tr><td><b>"+esc(c.name)+"</b></td><td>"+esc(maskPhone(c.phone))+"</td><td>"+c.credit+"</td>"
     +"<td>"+c.noShow+" / "+c.cancelCount+"</td>"
     +'<td><span class="badge '+lab[1]+'">'+lab[0]+"</span></td><td>"+esc(c.owner)+"</td>"
     +'<td><button class="mini" data-act="cust-follow" data-id="'+c.id+'">生成回访任务</button>'
     +(lab[0]==="黑名单"
       ?'<button class="mini" data-act="cust-unblack" data-id="'+c.id+'">解除黑名单</button>'
       :'<button class="mini red" data-act="cust-black" data-id="'+c.id+'">拉黑</button>')
     +"</td></tr>"}).join("")+"</table>"
  :'<p class="muted">暂无风控客户</p>')
 +'<h3 style="font-size:15px;margin-top:20px">风控记录</h3>'
 +(resScopeNamed(S.riskLogs,"cust").length?resScopeNamed(S.riskLogs,"cust").slice(0,8).map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +"<b>"+esc(x.cust)+"</b> · "+esc(x.type)+" · "+esc(x.detail)
    +'<br><span class="muted">'+esc(x.time)+" · 处置："+esc(x.action)+"</span></span></div>"}).join("")
  :'<p class="muted">暂无风控记录</p>')
 +"</div>";
L.h+='<div class="card res-sec" id="resMoney"><h3>押金签单</h3>'
 +'<div class="info-grid">'
 +'<div><div class="l">押金已收（待抵扣）</div><div class="v">'+money(L.depositHeld)+'</div></div>'
 +'<div><div class="l">押金待收</div><div class="v">'+L.depositDue.length+' 单 · '
 +money(L.depositDue.reduce(function(s,r){return s+r.deposit},0))+'</div></div>'
 +'<div><div class="l">签单待结</div><div class="v">'+L.signDue.length+' 单 · '
 +money(L.signDue.reduce(function(s,r){return s+(r.estAmount||0)},0))+'</div></div>'
 +'<div><div class="l">预点菜金额（待到店）</div><div class="v">'
 +money(L.pendingAll.reduce(function(s,r){return s+(r.preAmount||0)},0))+'</div></div></div>'
 +(L.depositDue.length?'<h3 style="font-size:15px">押金待收</h3>'
   +L.depositDue.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
      +esc(r.date)+" "+esc(r.time)+" <b>"+esc(r.name)+"</b> "+esc(r.table)+" 押金 "+money(r.deposit)
      +'</span><span class="grow"></span><button class="mini" data-act="reserve-deposit" data-id="'
      +r.id+'">确认收押金</button></div>'}).join(""):"")
 +(L.signDue.length?'<h3 style="font-size:15px;margin-top:16px">签单待结</h3>'
   +L.signDue.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
      +"<b>"+esc(r.signUnit)+"</b> · "+esc(r.name)+" · "+esc(r.date)+" "+esc(r.table)
      +" · 预估 "+money(r.estAmount)+" · 销售 "+esc(r.sales)
      +'</span><span class="grow"></span><button class="mini" data-act="sign-settle" data-id="'
      +r.id+'">标记已结清</button></div>'}).join("")
  :'<p class="muted">暂无签单待结</p>')
 +"</div>";
L.taskTypes=(["回访","确认菜单","生日布置","闲钟邀约","风控回访","签单对账","邀约订座","离职交接"]);
L.sortedTasks=(resScope(S.reserveTasks,"owner").slice().sort(function(a,b){
 return (a.done-b.done)||(a.due<b.due?-1:1)}));
L.h+='<div class="card res-sec" id="resTask"><h3>任务中心（待办 '
 +resScope(S.reserveTasks,"owner").filter(function(t){return !t.done}).length+" · 逾期 "+L.overdue.length
 +" · 已完成 "+resScope(S.reserveTasks,"owner").filter(function(t){return t.done}).length+"）</h3>"
 +(L.sortedTasks.length?L.sortedTasks.map(function(t){
   var od=!t.done&&t.due<L.todayS;
   return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>'
    +(t.done?"✓ ":"")+"<b>"+esc(t.title)+"</b>"
    +'<br><span class="muted">'+esc(t.type)+(t.cust?" · 客户 "+esc(t.cust):"")
    +" · "+esc(t.owner)+" · 截止 "+esc(t.due)+" · "+esc(t.priority)+"优先级</span>"
    +(od?' <span class="badge b-black">已逾期</span>':"")+"</span>"
    +(t.done?'<span class="badge ok">已完成</span>'
      :'<span><button class="mini" data-act="task-done" data-id="'+t.id+'">完成</button>'
       +'<button class="mini red" data-act="task-del" data-id="'+t.id+'">删除</button></span>')
    +"</div>"}).join("")
  :'<p class="muted">暂无任务</p>')
 +'<div class="grid2" style="margin-top:16px">'
 +'<label class="f"><span>任务内容</span><input id="tk-title" placeholder=""></label>'
 +'<label class="f"><span>任务类型</span><select id="tk-type">'
 +L.taskTypes.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>关联客户</span><input id="tk-cust" placeholder="客户姓名"></label>'
 +'<label class="f"><span>负责人</span><input id="tk-owner" placeholder="小王" value="'+esc(salesMgrLockedMe())+'"></label>'
 +'<label class="f"><span>截止日期</span><input id="tk-due" type="date" value="'+L.todayS+'"></label>'
 +'<label class="f"><span>优先级</span><select id="tk-priority"><option>普通</option><option>高</option><option>低</option></select></label>'
 +'</div><div class="row"><button class="btn pri" data-act="task-add">添加任务</button></div></div>';
L.bookedNames=({});
resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"&&r.date===resDate})
 .forEach(function(r){L.bookedNames[r.name]=1});
L.inviteTargets=(resScope(S.custFiles,"owner").filter(function(c){
 return (c.level==="高价值"||c.level==="重要")&&!L.bookedNames[c.name]
  &&custRiskLabel(c)[0]!=="黑名单"}).slice(0,6));
}
function __fsc494(L){
L.h+='<div class="card res-sec" id="resIdle"><h3>闲钟空档 · '+esc(resDate)+'</h3>'
 +'<div class="idle-grid">'
 +idleSlots(resDate).map(function(sl){
   return '<div class="idle-card"><b>'+sl.name+" "+sl.time+"</b>"
    +'<div class="info-grid" style="margin-top:12px">'
    +'<div><div class="l">已订桌台</div><div class="v">'+sl.booked+' 桌</div></div>'
    +'<div><div class="l">闲置包间</div><div class="v">'+sl.idleRooms.length+"/"+sl.roomsTotal+' 间</div></div>'
    +'<div><div class="l">闲置桌台</div><div class="v">'+sl.idleAll.length+' 桌</div></div></div>'
    +'<p class="muted">'+(sl.idleRooms.length
      ?"空着："+sl.idleRooms.map(function(t){return esc(t.name)}).join("、")
      :"包间已订满")+"</p>"
    +(sl.idleRooms.length
      ?'<button class="btn pri" data-act="idle-invite" data-v="'+sl.name+" "+sl.time
       +'">邀约老客</button>'
      :'<span class="badge b-ok">已订满</span>')
    +"</div>"}).join("")+"</div>"
 +'<h3 style="font-size:15px;margin-top:20px">可邀约老客</h3>'
 +(L.inviteTargets.length?L.inviteTargets.map(function(c){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span><b>'
    +esc(c.name)+"</b> · "+esc(c.level)+" · 累计 "+money(c.totalSpent)
    +" · 偏好 "+esc(c.pref||"—")+" · 归属 "+esc(c.owner)+"</span>"
    +'<span class="grow"></span><button class="mini" data-act="cust-sms" data-id="'+c.id
    +'">发邀约短信</button><button class="mini" data-act="cust-book" data-id="'+c.id
    +'">帮他订座</button></div>'}).join("")
  :'<p class="muted">暂无可邀约老客</p>')
 +"</div>";
L.ivTemplates=(["生日宴","婚宴","订婚宴","商务宴请","满月酒","寿宴","公司聚餐"]);
L.h+='<div class="card res-sec" id="resInvite"><h3>邀请函</h3>'
 +'<div class="grid2">'
 +'<label class="f"><span>受邀客人</span><input id="iv-cust" placeholder=""></label>'
 +'<label class="f"><span>宴会类型</span><select id="iv-event">'
 +L.ivTemplates.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>日期</span><input id="iv-date" type="date" value="'+resDate+'"></label>'
 +'<label class="f"><span>时间</span><input id="iv-time" type="time" value="18:30"></label>'
 +'<label class="f"><span>桌台/包间</span><select id="iv-table">'
 +S.tables.map(function(t){return "<option>"+esc(t.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>邀请人/销售</span><input id="iv-by" value="'+esc(salesMgrLockedMe()||"小王")+'"></label>'
 +'</div><div class="row"><button class="btn pri big" data-act="invite-create">生成邀请函</button></div>';
if(lastInvite){
 L.ivt=(inviteTextOf(lastInvite));
 L.h+='<div class="invite-preview" style="margin-top:18px"><div class="iv-k">邀 请 函</div>'
  +'<div class="iv-t">'+esc(L.ivt.title)+'</div><div class="iv-line"></div>'
  +'<div class="iv-b">'+esc(L.ivt.body)+"</div></div>"
  +'<label class="f" style="margin-top:14px"><span>邀请函文字（可复制发微信）</span>'
  +'<textarea id="iv-text" rows="7">'+esc(L.ivt.title+"\n"+L.ivt.body)+"</textarea></label>"
  +'<div class="row"><button class="btn pri" data-act="invite-copy">复制邀请函</button>'
  +'<button class="btn" data-act="invite-download">下载邀请函</button>'
  +'<button class="btn" data-act="invite-sms">发短信</button></div>'}
L.h+='<h3 style="font-size:15px;margin-top:20px">邀请函记录</h3>'
 +(resScope(S.inviteLogs,"by").length?resScope(S.inviteLogs,"by").slice(0,8).map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +"<b>"+esc(x.cust)+"</b> · "+esc(x.event)+" · "+esc(x.date)+" "+esc(x.time)
    +" · "+esc(x.table)+" · "+esc(x.template)+"模板</span>"
    +'<span class="grow"></span><span class="badge b-res">'+esc(x.status)+"</span></div>"}).join("")
  :'<p class="muted">暂无邀请函</p>')
 +"</div>";
L.ci=(ensureDevices().callerid);
}
function __fsc495(L){
L.h+='<div class="card res-sec" id="resCall"><h3>预订电话 · 来电显示</h3>'
 +'<div class="row" style="margin-bottom:12px">'
 +'<span class="badge '+(L.ci.on?"b-free":"b-risk")+'">'+(L.ci.on?"来电显示已启用":"来电显示未启用")+"</span>"
 +'<span class="muted">来电盒子未接通：真来电不会自动弹屏，可手动录入/模拟来电。'
 +esc(L.ci.line||"座机")+" · "+esc(L.ci.iface||"USB")+"接口 · 来电弹屏"+(L.ci.popup?"开":"关")
 +" · 自动查会员"+(L.ci.member?"开":"关")+"</span>"
 +'<span class="grow"></span><button class="btn" data-act="go" data-v="devices">设备里设置来电显示盒</button></div>'
 +'<div class="grid2">'
 +'<label class="f"><span>线路</span><select id="ci-line">'
 +["座机","手机","双线"].map(function(x){return "<option"+selA(x,L.ci.line)+">"+x+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>接口</span><select id="ci-iface">'
 +["USB","串口","网口"].map(function(x){return "<option"+selA(x,L.ci.iface)+">"+x+"</option>"}).join("")+"</select></label>"
 +"</div>"
 +'<label class="switch"><input type="checkbox" id="ci-on"'+(L.ci.on?" checked":"")+'> 启用预订电话来电显示</label>'
 +'<label class="switch"><input type="checkbox" id="ci-popup"'+(L.ci.popup?" checked":"")+'> 来电弹屏接预订</label>'
 +'<label class="switch"><input type="checkbox" id="ci-member"'+(L.ci.member?" checked":"")+'> 自动查客户/会员</label>'
 +'<label class="switch"><input type="checkbox" id="ci-record"'+(L.ci.record?" checked":"")+'> 通话录音</label>'
 +'<div class="row" style="margin:12px 0 18px"><button class="btn pri" data-act="call-iface-save">保存电话接口</button>'
 +'<button class="btn" data-act="call-simulate">模拟来电弹屏</button></div>'
 +'<div class="grid2">'
 +'<label class="f"><span>来电号码</span><input id="call-phone" placeholder="手机号"></label>'
 +'<label class="f"><span>接听员工</span><input id="call-owner" value="小王"></label>'
 +'<label class="f"><span>通话结果</span><select id="call-result"><option>已订座</option><option>咨询包间</option>'
 +'<option>未接</option><option>回访</option><option>投诉</option></select></label>'
 +'<label class="f"><span>通话备注</span><input id="call-note" placeholder=""></label>'
 +'</div><div class="row"><button class="btn pri big" data-act="call-book-input">接预订</button>'
 +'<button class="btn" data-act="call-identify">来电显示弹窗</button>'
 +'<button class="btn" data-act="call-add">保存来电记录</button></div>'
 +'<h3 style="font-size:15px;margin-top:20px">最近来电</h3>'
 +(resScope(S.callLogs,"owner").length?resScope(S.callLogs,"owner").slice(0,10).map(function(x){
   var cc=custByPhoneOrName(x.phone,x.name),lab=custRiskLabel(cc);
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +esc(x.time)+" · <b>"+esc(x.name||"陌生号码")+"</b> "+esc(maskPhone(x.phone))
    +(cc?' <span class="badge b-res">老客 · '+esc(cc.level||"普通")
      +" · 到店"+(cc.visitCount||0)+"次 · 累计"+money(cc.totalSpent||0)+"</span>"
      :' <span class="badge">新客</span>')
    +(lab[0]!=="正常"?' <span class="badge '+lab[1]+'">'+lab[0]+"</span>":"")
    +'<br><span class="muted">'+esc(x.result)+" · "+esc(x.note||"")+" · 接听 "+esc(x.owner)+"</span></span>"
    +'<span class="grow"></span>'
    +'<button class="mini" data-act="call-book" data-id="'+(cc?cc.id:"")+'" data-phone="'+esc(maskPhone(x.phone))+'">接预订</button>'
    +"</div>"}).join("")
  :'<p class="muted">暂无来电记录</p>')
 +"</div>";
L._smsA=(ensureSmsAccount());
if(!Array.isArray(S.smsTemplates)||!S.smsTemplates.length)
 S.smsTemplates=[
  {name:"预订确认",text:"{姓名}您好，您预订的{日期}{时间}{人数}人{桌台}已确认，恭候光临。"},
  {name:"到店提醒",text:"{姓名}您好，您今天{时间}预订的{桌台}已备好，路上注意安全。"},
  {name:"宴会确认",text:"{姓名}您好，{日期}的{宴会}已确认，菜单和桌数我们会提前再核对。"},
  {name:"生日邀约",text:"{姓名}您好，生日快乐！本周到店用餐有专属优惠，欢迎预订。"}];
L.h+='<div class="card res-sec" id="resSms"><h3>短信队列（'+resScopeNamed(S.smsQueue,"name").length+' 条）</h3>'
 +'<div class="kpi">'
 +'<div class="card"><div class="l">短信余额</div><div class="v">'+L._smsA.balance+' 条</div></div>'
 +'<div class="card"><div class="l">累计充值</div><div class="v">'+L._smsA.totalRecharged+' 条</div></div>'
 +'<div class="card"><div class="l">累计发送</div><div class="v">'+L._smsA.totalUsed+' 条</div></div>'
 +'<div class="card"><div class="l">待发送队列</div><div class="v">'
 +resScopeNamed(S.smsQueue,"name").filter(function(m){return /待发送/.test(m.status||"")}).length+' 条</div></div></div>'
 +'<p class="muted">真短信通道未接通：短信只进队列不真发、不扣余额，接通通道后按队列发送。</p>'
 +'<h3 style="font-size:15px;margin-top:16px">短信模板</h3>'
 +S.smsTemplates.map(function(t,i){
    return '<div class="row" style="gap:8px;align-items:center;padding:6px 0">'
     +"<b>"+esc(t.name)+'</b><input class="sms-tpl grow" data-i="'+i
     +'" value="'+esc(t.text)+'"></div>'}).join("")
 +'<div class="row"><button class="btn pri" data-act="sms-tpl-save">保存模板</button>'
 +'<button class="btn" data-act="go" data-v="system">去系统设置看短信条数</button></div>'
 +'<h3 style="font-size:15px;margin-top:18px">发送队列 / 发送记录</h3>'
 +(resScopeNamed(S.smsQueue,"name").length?'<table><tr><th>时间</th><th>收件人</th><th>内容</th><th>条数</th><th>状态</th></tr>'
   +resScopeNamed(S.smsQueue,"name").slice(0,30).map(function(m){
     return "<tr><td>"+esc(m.time)+"</td><td>"+esc(m.name||"")+" "+esc(maskPhone(m.phone))
      +"</td><td>"+esc(m.text)+"</td><td>"+(m.segments||1)+"</td><td>"
      +esc(m.status)+(m.failReason?"（"+esc(m.failReason)+"）":"")+"</td></tr>"}).join("")
   +"</table>"
  :'<p class="muted">暂无短信记录，预订确认/邀约短信会进这里的队列。</p>')
 +"</div>";
L.h+=reserveTableSettingsHtml();
}
function __fsc496(L){
L.h+='<div class="card res-sec" id="resCfg"><h3>预订设置</h3>'
 +'<div class="grid2">'
 +'<label class="f"><span>散台默认押金（元）</span><input id="rc-deposit" type="number" value="'+L.cfg.depositPerTable+'"></label>'
 +'<label class="f"><span>宴会/包间默认押金（元）</span><input id="rc-banquet-deposit" type="number" value="'+L.cfg.banquetDeposit+'"></label>'
 +'<label class="f"><span>爽约几次进黑名单</span><input id="rc-noshow" type="number" value="'+L.cfg.noShowLimit+'"></label>'
 +'<label class="f"><span>黑名单信用分</span><input id="rc-credit" type="number" value="'+L.cfg.creditMin+'"></label>'
 +'<label class="f"><span>免费取消提前小时</span><input id="rc-cancel-hours" type="number" value="'+L.cfg.cancelFreeHours+'"></label>'
 +'<label class="f"><span>销售提成率（%）</span><input id="rc-commission" type="number" step="0.1" value="'+L.cfg.commissionRate+'"></label>'
 +'</div>'
 +'<label class="switch"><input type="checkbox" id="rc-auto-sms"'+(L.cfg.autoSms?" checked":"")+'> 预订确认短信</label>'
 +'<label class="switch"><input type="checkbox" id="rc-auto-task"'+(L.cfg.autoTask?" checked":"")+'> 宴会确认菜单任务</label>'
 +'<label class="switch"><input type="checkbox" id="rc-idle-push"'+(L.cfg.idlePush?" checked":"")+'> 闲钟提醒</label>'
 +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="reserve-cfg-save">保存预订设置</button>'
 +'<button class="btn big" data-act="reserve-export">导出预订客情报表 Excel</button></div></div>';
try{
 L._box=(document.createElement("div"));L._box.innerHTML=L.h;
 L._secs=({});
 Array.prototype.forEach.call(L._box.querySelectorAll(".res-sec"),function(n){if(n.id)L._secs[n.id]=n});
 resMenuOrder().forEach(function(id){
  var n=L._secs[id];if(!n)return;L._box.appendChild(n);
  var withN=L._box.querySelector('[data-sec-with="'+id+'"]');
  if(withN)L._box.insertBefore(withN,n.nextSibling)});
 L.h=L._box.innerHTML;
}catch(e){}
return {__r:1,v:(L.h)}
}
function vReserve(){var L={__this:this,__args:arguments};var __hs=[__fsc434,__fsc489,__fsc490,__fsc491,__fsc492,__fsc493,__fsc494,__fsc495,__fsc496];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}

var waiterCart=[];var waiterName="";var waiterTable="";var waiterCat="全部";var waiterQ="";
window.dishSearchInput=function(v){dishQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});dishLimit=48;render();
 var q=$("#dishSearch");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}};
window.fastSearchInput=function(v){fastQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});dishLimit=48;render();
 var q=$("#fastSearch");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}};
window.waiterSearch=function(v){waiterQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});var n=$("#w-name");if(n)waiterName=n.value;var t=$("#w-table");if(t)waiterTable=t.value;render();var q=$("#w-q");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}};
function __fsc433(L){
if(!waiterCat)waiterCat="全部";
L.h=('<div class="row" style="margin-bottom:12px"><button class="btn" data-act="go" data-v="biz">← 返回营业</button></div>'
  +'<div class="hero hero-row"><div class="h-store">服务员点餐</div>'
  +'<div class="hero-stats"><div><div class="v gold">'
  +(navigator.onLine?"已联网":"离线")+'</div><div class="l">本机网络</div></div>'
  +'<div><div class="v">'+S.waiterSync.length+' 单</div><div class="l">今日同步订单</div></div></div></div>');
L.h+='<div class="card"><h3>服务员点餐</h3>'
  +memBarHtml("waiter",waiterMemberId)
  +'<div class="grid2">'
  +'<label class="f"><span>服务员姓名</span><input id="w-name" aria-label="服务员姓名" placeholder="" value="'+esc(waiterName)+'"></label>'
  +'<label class="f"><span>就餐人数（改人数调料同步）</span><input id="w-people" type="number" min="1" value="'+((S.tables.filter(function(t){return t.id===waiterTable})[0]||{}).people||2)+'"></label>'
  +'<label class="f"><span>桌台</span><select id="w-table" aria-label="桌台">'
  +S.tables.map(function(t){return '<option value="'+t.id+'" '+(waiterTable===t.id?"selected":"")+'>'+esc(t.name)+"（"+esc(t.area)
    +(t.status==="busy"?" · 营业中":" · 空闲")+"）</option>"}).join("")+"</select></label></div>"
  +'<div style="margin-top:12px">'+dishSearchUnitHtml("waiter",waiterQ,'<input id="w-q" class="dish-search-big" style="flex:1 1 0;min-width:0" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(waiterQ)+'" oninput="waiterSearch(this.value)">',"")+'</div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">'
  +(function(){var cs=(S.cats||[]).slice();if(cs.indexOf("全部")<0){var ai=cs.indexOf("套餐");cs.splice(ai>=0?ai+1:cs.length,0,"全部")}return cs})().map(function(c){return '<button class="btn'+(waiterCat===c?" pri":"")+'" data-act="waiter-cat" data-v="'+esc(c)+'">'+esc(c)+(waiterCat===c?" ▾":" ▸")+"</button>"}).join("")
  +'</div>'
  +'<div class="dishes" style="margin-top:14px">'
  +S.dishes.filter(function(d){return waiterQ?dishPyMatch(d,waiterQ):(waiterCat==="全部"||d.cat===waiterCat)}).map(function(d){
    var inCart=waiterCart.filter(function(i){return i.dishId===d.id})[0];
    return '<button class="dish" data-act="waiter-add" data-id="'+d.id+'"'+(d.soldout?" disabled":"")+'><b class="dish-name">'+esc(d.name)
     +'</b><span class="dish-meta">'+(dishPriceBad(d)?'<span style="color:#c93b32;font-weight:800">价格异常</span>':money(d.price))+(d.soldout?" · 已沽清":inCart?" · 已选×"+inCart.qty:"")+"</span></button>"}).join("")+"</div>"
  +'<div style="margin-top:14px">'
  +(waiterCart.length?waiterCart.map(function(i,ix){return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>'+esc(i.name)+" "+money(i.price)+'</span><span><button class="btn" data-act="waiter-dec" data-i="'+ix+'">−</button> <b>'+i.qty+'</b> <button class="btn" data-act="waiter-inc" data-i="'+ix+'">＋</button> '+money(i.price*i.qty)+"</span></div>"}).join("")
   +'<div class="row" style="justify-content:space-between;padding:10px 0"><b>合计</b><b>'+money(waiterCart.reduce(function(a,i){return a+i.price*i.qty},0))+"</b></div>"
   :'<span class="muted">已选：暂无</span>')
  +'</div><label class="f"><span>整单备注</span><input id="w-note" placeholder="少辣 / 不要香菜"></label>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn pri big" data-act="waiter-submit">同步下单</button>'
  +'<button class="btn big" data-act="waiter-clear">清空</button></div></div>';
L.h+='<div class="card"><h3>实时同步记录</h3>'
  +(S.waiterSync.length?S.waiterSync.slice(0,10).map(function(x){
    return '<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)"><span>'
     +esc(x.time)+" · "+esc(x.waiter)+" · "+esc(x.table)+" · "+esc(x.items)
     +'</span><span class="badge ok">已同步 · 本机处理 '+x.latency+' ms</span></div>'}).join("")
   :'<p class="muted">暂无同步记录</p>')+"</div>";
return {__r:1,v:(L.h)}
}
function vWaiter(){var L={__this:this,__args:arguments};var __hs=[__fsc433];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc432(L){
L.low=(S.inventory.filter(function(i){return i.qty<=i.warn}));
L.sold=(S.dishes.filter(function(d){return d.soldout}));
L.dc=({});
S.bills.filter(function(b){return !b.voided}).forEach(function(b){
  b.items.forEach(function(i){if(i.status!=="returned")L.dc[i.name]=(L.dc[i.name]||0)+i.qty})});
L.top=(Object.keys(L.dc).sort(function(a,b){return L.dc[b]-L.dc[a]})[0]);
L.tips=([]);
if(L.low.length)L.tips.push("低库存："+L.low.map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、"));
if(L.sold.length)L.tips.push("已沽清 "+L.sold.length+" 道菜（"+L.sold.map(function(d){return d.name}).join("、")+"）");
if(L.top)L.tips.push("今日热卖："+L.top);
if(S.holds.length)L.tips.push("挂单 "+S.holds.length+" 单");
L.waiting=(S.reservations.filter(function(r){return r.status==="待到店"&&r.date===localToday()}));
if(L.waiting.length)L.tips.push("预订待到店 "+L.waiting.length+" 单 · "+L.waiting[0].time+" "+L.waiting[0].name);
if(!L.tips.length)L.tips.push("暂无异常");
L.bs=(bossStatus());
L.h=('<button class="boss-banner" data-act="go" data-v="boss"><span class="bb-ic">'+icon("boss")
  +'</span><span><b>老板AI管家</b></span>'
  +'<span class="bb-chip">'+(L.bs.state==="unlocked"?"已解锁":L.bs.state==="trial"?"试用中 · 剩 "+L.bs.daysLeft+" 天"
    :L.bs.state==="free"?"免费使用":"免费试用 "+S.bossAI.trialDays+" 天")+"</span></button>");
L.h+='<div class="card"><h3>智能建议</h3>'
  +L.tips.map(function(t){return '<div style="padding:10px 0;border-bottom:1px solid var(--line);font-size:15.5px">'+esc(t)+"</div>"}).join("")
  +'<div class="row" style="margin-top:12px"><button class="btn teal" data-act="smart-speak">语音播报建议</button>'
  +''
  +'<button class="btn" data-act="go" data-v="reports">查看营业报表</button></div></div>';
return {__r:1,v:(L.h)}
}
function vSmart(){var L={__this:this,__args:arguments};var __hs=[__fsc432];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
