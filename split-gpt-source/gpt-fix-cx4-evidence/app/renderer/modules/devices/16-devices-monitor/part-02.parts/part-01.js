/* split-deep2: modules/devices/16-devices-monitor.js 第797-1595行 (part 2/3), 须按 loader 顺序加载, 函数体逐字未改 */
function dvrRtsp(d,ch,mask){
 return dvrRtspTpl(d)
  .replace("{user}",encodeURIComponent(d.user||"admin"))
  .replace("{pass}",mask?"••••••":encodeURIComponent(d.pass||""))
  .replace("{ip}",d.ip||"")
  .replace("{port}",d.port||554)
  .replace(/\{ch\}/g,ch)}
function dvrStatus(d){
 if(!d.ip)return ["未连接","还没填录像机 IP"];
 if(!d.user)return ["未连接","还没填账号"];
 if(d.hlsTpl)return ["可播放","已填 HLS 转码地址，宫格里直接播"];
 return ["未连接","浏览器不能直连 RTSP，需用录像机网页版看，或填 HLS 转码地址"]}
function __fsc101420(__fsL101419){
__fsL101419.tile=function tile(ch,large){
  var hls=__fsL101419.cur.hlsTpl?__fsL101419.cur.hlsTpl.replace(/\{ch\}/g,ch):"";
  return '<button class="dvr-tile" data-act="dvr-big" data-v="'+ch
   +'" style="text-align:left;padding:0;overflow:hidden;border-radius:12px;'
   +'border:1px solid var(--line);background:#141519;color:#e8cf9e;cursor:pointer">'
   +(hls?'<video controls autoplay muted playsinline src="'+esc(hls)
      +'" style="width:100%;aspect-ratio:16/9;background:#000;display:block"></video>'
     :'<div style="aspect-ratio:16/9;display:grid;place-items:center;'
      +'text-align:center;padding:14px"><div><b style="font-size:'
      +(large?22:16)+'px">通道 '+ch+'</b><div style="color:rgba(245,241,230,.65);'
      +'font-size:12.5px;margin-top:6px">'+__fsL101419.st[0]+" · "+esc(__fsL101419.st[1])
      +"<br>"+esc(dvrRtsp(__fsL101419.cur,ch,true))+"</div></div></div>")
   +'<div style="padding:8px 10px;font-size:13px">通道 '+ch
   +(large?"（点任意处返回宫格）":" · 点放大")+"</div></button>"};
}
function __fsc101421(__fsL101419){
__fsL101419.role=((typeof currentRoleName==="function")?currentRoleName():"");
if(__fsL101419.role==="服务员"||__fsL101419.role==="收银"||__fsL101419.role==="收银员")return {__r:1,v:("")};
ensureDvrs();
__fsL101419.cur=(S.dvrs.filter(function(d){
  return d.id===window._dvrId})[0]||S.dvrs[0]||null);
if(__fsL101419.cur)window._dvrId=__fsL101419.cur.id;
__fsL101419.grid=(window._dvrGrid||4);
__fsL101419.big=(window._dvrBig||0);
}
function __fsc101422(__fsL101419){
__fsL101419.h=('<div class="card" id="dvrCard" style="border:1px solid rgba(201,168,106,.65)">'
  +'<h3>硬盘录像机（海康 / 大华 / 其它）</h3>'
  +'<p class="muted" style="margin-top:0">填录像机 IP、端口、账号密码和通道数保存，'
  +'RTSP 地址自动生成可改。浏览器不能直连 RTSP 播放，实时画面走 HLS 转码地址，'
  +'回放点「回放」在系统内打开录像机网页版登录看。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>录像机名称</span><input id="dvr-name" value="'
  +esc(__fsL101419.cur?__fsL101419.cur.name:"")+'" placeholder="如 门店录像机"></label>'
  +'<label class="f"><span>品牌</span><select id="dvr-brand">'
  +["海康威视","大华","其它"].map(function(b){
    return "<option "+(__fsL101419.cur&&__fsL101419.cur.brand===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>IP 地址</span><input id="dvr-ip" value="'
  +esc(__fsL101419.cur?__fsL101419.cur.ip:"")+'" placeholder="192.168.1.64"></label>'
  +'<label class="f"><span>RTSP 端口</span><input id="dvr-port" type="number" value="'
  +(__fsL101419.cur?__fsL101419.cur.port||554:554)+'"></label>'
  +'<label class="f"><span>网页端口</span><input id="dvr-http" type="number" value="'
  +(__fsL101419.cur?__fsL101419.cur.httpPort||80:80)+'"></label>'
  +'<label class="f"><span>账号</span><input id="dvr-user" value="'
  +esc(__fsL101419.cur?__fsL101419.cur.user:"")+'" placeholder="admin"></label>'
  +'<label class="f"><span>密码</span><input id="dvr-pass" type="password" value="" placeholder="'
  +(__fsL101419.cur&&__fsL101419.cur.pass?"已保存，留空不改":"录像机密码")+'"></label>'
  +'<label class="f"><span>通道数</span><input id="dvr-channels" type="number" min="1" max="256" value="'
  +(__fsL101419.cur?__fsL101419.cur.channels||8:8)+'"></label></div>'
  +'<label class="f"><span>RTSP 地址模板（{user} {pass} {ip} {port} {ch} 自动替换）</span>'
  +'<input id="dvr-rtsp" value="'+esc(__fsL101419.cur?dvrRtspTpl(__fsL101419.cur):"")
  +'" placeholder="留空按品牌自动生成"></label>'
  +'<label class="f"><span>HLS 转码地址模板（可空，{ch} 为通道号，填了宫格直接播）</span>'
  +'<input id="dvr-hls" value="'+esc(__fsL101419.cur?__fsL101419.cur.hlsTpl||"":"")
  +'" placeholder="http://192.168.1.10:8080/live/ch{ch}.m3u8"></label>'
  +'<div class="row"><button class="btn pri big" data-act="dvr-save">保存录像机</button>'
  +'<button class="btn big" data-act="dvr-add">新增录像机</button>'
  +(__fsL101419.cur?'<button class="btn" data-act="dvr-test">测试连接</button>'
   +'<button class="btn pri big" data-act="dvr-playback">回放（录像机网页版）</button>'
   +'<button class="btn danger" data-act="dvr-del" data-id="'+__fsL101419.cur.id+'">删除</button>':"")
  +"</div>"
  +(S.dvrs.length?'<div class="row" style="margin-top:12px">'
   +S.dvrs.map(function(d){
     var st=dvrStatus(d);
     return '<button class="btn'+(__fsL101419.cur&&d.id===__fsL101419.cur.id?" pri":"")
      +'" data-act="dvr-pick" data-id="'+d.id+'">'
      +esc(d.name||d.brand)+" · "+esc(d.ip||"未填IP")+" · "
      +(d.channels||0)+" 路 · "+st[0]+"</button>"}).join("")+"</div>":"")
  +"</div>");
if(!__fsL101419.cur)return {__r:1,v:(__fsL101419.h)};
__fsL101419.st=(dvrStatus(__fsL101419.cur));
__fsL101419.total=(__fsL101419.cur.channels||0);
__fsL101419.showN=(__fsL101419.grid==="all"?__fsL101419.total:Math.min(__fsL101419.total,__fsL101419.grid));
}
function __fsc101423(__fsL101419){
__fsL101419.cols=(__fsL101419.grid===1||__fsL101419.big?1:__fsL101419.grid===4?2:__fsL101419.grid===9?3:4);
__fsL101419.h+='<div class="card"><div class="row"><h3 style="margin:0" class="grow">实时宫格 · '
  +esc(__fsL101419.cur.name||__fsL101419.cur.brand)+"（"+__fsL101419.total+' 路）</h3>'
  +[1,4,9,16,"all"].map(function(g){
    return '<button class="btn'+(String(__fsL101419.grid)===String(g)?" pri":"")
     +'" data-act="dvr-grid" data-v="'+g+'">'
     +(g==="all"?"全部":g+" 宫格")+"</button>"}).join("")
  +'</div><p class="muted">连接状态：<b>'+__fsL101419.st[0]+"</b> · "+esc(__fsL101419.st[1])
  +(window._dvrTest?" · "+esc(window._dvrTest):"")+"</p>";
if(__fsL101419.big&&__fsL101419.big<=__fsL101419.total){
  __fsL101419.h+='<div style="display:grid;grid-template-columns:1fr;gap:12px">'
   +__fsL101419.tile(__fsL101419.big,true)+"</div>"}
 else{
  __fsL101419.tiles=("");
  for(__fsL101419.ch=(1);__fsL101419.ch<=__fsL101419.showN;__fsL101419.ch++)__fsL101419.tiles+=__fsL101419.tile(__fsL101419.ch,false);
  __fsL101419.h+='<div style="display:grid;grid-template-columns:repeat('+__fsL101419.cols
   +',1fr);gap:12px">'+__fsL101419.tiles+"</div>"
   +(__fsL101419.total>__fsL101419.showN?'<p class="muted">共 '+__fsL101419.total+" 路，当前显示前 "
     +__fsL101419.showN+" 路，点「全部」看全部。</p>":"")}
__fsL101419.h+='<h3 style="margin-top:18px">各通道 RTSP 地址</h3>'
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>通道</th>'
  +'<th>RTSP 地址（密码已隐藏）</th><th>状态</th></tr>';
for(__fsL101419.c2=(1);__fsL101419.c2<=__fsL101419.total;__fsL101419.c2++){
  __fsL101419.h+="<tr><td>通道 "+__fsL101419.c2+"</td><td>"+esc(dvrRtsp(__fsL101419.cur,__fsL101419.c2,true))
   +"</td><td>"+__fsL101419.st[0]+"</td></tr>"}
__fsL101419.h+="</table></div></div>";
return {__r:1,v:(__fsL101419.h)};
}
function dvrHtml(){var __fsL101419={__this:this,__args:arguments};var __hs=[__fsc101420,__fsc101421,__fsc101422,__fsc101423];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101419);if(__o&&__o.__r)return __o.v}}
function dvrPlaybackModal(d){
 var url="http://"+(d.ip||"")+":"+(d.httpPort||80)+"/";
 showModal("<h2>录像回放 · "+esc(d.name||d.brand)+"</h2>"
  +'<p class="muted">录像机网页版：'+esc(url)
  +'，在下面登录录像机账号后选通道和时间回放。'
  +'如果下面空白，是录像机不允许内嵌打开，点「在浏览器打开」。</p>'
  +'<iframe src="'+esc(url)+'" style="width:100%;height:62vh;border:1px solid var(--line);border-radius:12px;background:#fff" title="录像机网页版"></iframe>'
  +'<div class="foot"><a class="btn big" href="'+esc(url)
  +'" target="_blank" rel="noopener">在浏览器打开</a>'
  +'<button class="btn pri big" data-act="close">关闭</button></div>',true)}

function revealCardById(id){var t=document.getElementById(id);if(!t)return false;
 if(t._foldCat){if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=t._foldCat}
 if(t._foldKey){if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=t._foldKey}
 $$(".card.fold-card").forEach(function(c){
  var _ct=(c.querySelector("h3")||{}).textContent||"";
  c.style.display=c===t?"":"none";
  if(c===t)setFold(c,true)});
 Array.prototype.forEach.call(document.querySelectorAll(".fold-rail .fold-cat-btn"),
  function(b){b.classList.toggle("on",
   !!t._foldCat&&b.getAttribute("data-fold-cat")===t._foldCat)});
 Array.prototype.forEach.call(
  document.querySelectorAll(".fold-rail .cat-sub[data-fold-rail]"),
  function(b){b.classList.toggle("on",
   !!t._foldKey&&b.getAttribute("data-fold-rail")===t._foldKey)});
 var v=viewEl();if(v)v.scrollTop=0;
 t.scrollIntoView({block:"start"});return true}
function __fsp718(L){return ('<div class="card" id="apCard" style="margin-top:18px"><h3>AP网络情况（'
  +S.apDevices.length+' 台 · 在线 '+L.apOn+' · 离线 '
  +(S.apDevices.length-L.apOn)+'）</h3>'
  +'<div class="ap-sum">'
  +'<span>总下行速率（手填） <b>'+L.apSum("rateDown")+' Mbps</b></span>'
  +'<span>总上行速率（手填） <b>'+L.apSum("rateUp")+' Mbps</b></span>'
  +'<span>总带宽（手填） <b>'+L.apSum("bandwidth")+' Mbps</b></span>'
  +'<span>平均延迟（实测） <b>'+(L.apLat.length?Math.round(L.apLat.reduce(
     function(t,a){return t+L.apNum(a.latency)},0)/L.apLat.length)+" ms":"还没实测")+'</b></span>'
  +'<span>平均丢包（实测） <b>'+(L.apLoss.length?(L.apLoss.reduce(
     function(t,a){return t+L.apNum(a.loss)},0)/L.apLoss.length).toFixed(1)+"%":"还没实测")+'</b></span>'
  +'<span>带机数（手填） <b>'+L.apSum("clients")+' 台</b></span>'
  +'<span>总带机量（手填） <b>'+L.apSum("clients")+' / '+L.apSum("maxClients")+' 台'
  +(L.apSum("maxClients")>0?"（负载 "
    +Math.round(L.apSum("clients")/L.apSum("maxClients")*100)+"%）":"")+'</b></span>'
  +'<span>今日总流量（手填） <b>'+(L.apSum("trafficDown")+L.apSum("trafficUp")).toFixed(2)
  +' GB</b></span></div>'
  +'<div class="cols">'
  +'<label class="f"><span>AP名称</span><input id="ap-name" value="'+L.apVal("name")
  +'" placeholder="如 大厅AP"></label>'
  +'<label class="f"><span>品牌</span><select id="ap-brand">'
  +["TP-LINK","华为","H3C","锐捷","小米","其他"].map(function(b){
    return "<option "+(L.apEdit&&L.apEdit.brand===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>位置</span><input id="ap-place" value="'+L.apVal("place")
  +'" placeholder="大厅 / 包间 / 后厨"></label>'
  +'<label class="f"><span>IP地址</span><input id="ap-ip" value="'+L.apVal("ip")
  +'" placeholder="192.168.1.2"></label>'
  +'<label class="f"><span>频段</span><select id="ap-band">'
  +["双频","5G","2.4G"].map(function(b){
    return "<option "+(L.apEdit&&L.apEdit.band===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>信道</span><input id="ap-channel" value="'+L.apVal("channel")
  +'" placeholder="如 36 / 149"></label>'
  +'<label class="f"><span>下行速率（Mbps，手填）</span><input id="ap-rate-down" type="number" min="0" value="'
  +L.apVal("rateDown")+'" placeholder="866"></label>'
  +'<label class="f"><span>上行速率（Mbps，手填）</span><input id="ap-rate-up" type="number" min="0" value="'
  +L.apVal("rateUp")+'" placeholder="866"></label>'
  +'<label class="f"><span>带宽（Mbps，手填）</span><input id="ap-bandwidth" type="number" min="0" value="'
  +L.apVal("bandwidth")+'" placeholder="1000"></label>'
  +'<label class="f"><span>延迟（ms，实测）</span><input id="ap-latency" type="number" min="0" value="'
  +L.apVal("latency")+'" placeholder="点刷新实测"></label>'
  +'<label class="f"><span>丢包率（%，实测）</span><input id="ap-loss" type="number" min="0" max="100" value="'
  +L.apVal("loss")+'" placeholder="点刷新实测"></label>'
  +'<label class="f"><span>带机数（手填）</span><input id="ap-clients" type="number" min="0" value="'
  +L.apVal("clients")+'" placeholder="0"></label>'
  +'<label class="f"><span>带机量上限（台，手填）</span><input id="ap-max-clients" type="number" min="0" value="'
  +L.apVal("maxClients")+'" placeholder="如 64 / 128 / 256"></label>'
  +'<label class="f"><span>今日下行流量（GB，手填）</span><input id="ap-traffic-down" type="number" min="0" step="0.01" value="'
  +L.apVal("trafficDown")+'" placeholder="12.50"></label>'
  +'<label class="f"><span>今日上行流量（GB，手填）</span><input id="ap-traffic-up" type="number" min="0" step="0.01" value="'
  +L.apVal("trafficUp")+'" placeholder="3.20"></label>'
  +'<label class="f"><span>信号强度（%，手填）</span><input id="ap-signal" type="number" min="0" max="100" value="'
  +L.apVal("signal")+'" placeholder="85"></label>'
  +'<label class="f"><span>MAC地址</span><input id="ap-mac" value="'+L.apVal("mac")
  +'" placeholder="如 AA:BB:CC:DD:EE:FF"></label>'
  +'<label class="f"><span>发射功率</span><select id="ap-power">'
  +["自动","高","中","低"].map(function(p){
    return "<option "+(L.apEdit&&L.apEdit.power===p?"selected":"")+">"+p+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>店面SSID（绑店面网段VLAN10）</span><input id="ap-ssid-store" value="'
  +L.apVal("ssidStore")+'" placeholder="如 店面网络"></label>'
  +'<label class="f"><span>客人SSID（绑客人网段VLAN20）</span><input id="ap-ssid-guest" value="'
  +L.apVal("ssidGuest")+'" placeholder="如 客人WiFi"></label>'
  +'<label class="f"><span>漫游设置</span><select id="ap-roam">'
  +["开启漫游","关闭漫游"].map(function(p){
    return "<option "+(L.apEdit&&L.apEdit.roam===p?"selected":"")+">"+p+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>漫游切换信号阈值（dBm）</span><input id="ap-roam-db" type="number" value="'
  +L.apVal("roamDb")+'" placeholder="-70"></label></div>'
  +'<p class="muted">SSID绑定：店面SSID绑店面网段（VLAN10）、客人SSID绑客人网段（VLAN20）并开访客隔离，在AP控制器里照此设置；漫游开启后手机在AP之间自动切换不断线，阈值一般 -70dBm。</p>'
  +'<div class="row"><button class="btn pri big" data-act="ap-add">'
  +(L.apEdit?"保存AP修改":"添加AP")+'</button>'
  +(L.apEdit?'<button class="btn big" data-act="ap-edit-cancel">取消编辑</button>':"")
  +'<button class="btn big" data-act="ap-refresh">刷新网络情况</button></div>')}
function __fsp719(L){return (S.apDevices.length?S.apDevices.map(function(a){
     var sig=Math.max(0,Math.min(100,a.signal||0));
     var bars=sig>=75?"▂▄▆█":sig>=50?"▂▄▆":sig>=25?"▂▄":"▂";
     var on=a.status==="online";
     var bw=L.apNum(a.bandwidth),rd=L.apNum(a.rateDown);
     var usePct=bw>0?Math.min(100,Math.round(rd/bw*100)):0;
     var maxC=L.apNum(a.maxClients),cli=L.apNum(a.clients);
     var loadPct=maxC>0?Math.round(cli/maxC*100):0;
     var tile=function(k,v,sub,bad){
      return '<div class="ap-metric"><div class="k">'+k+'</div>'
       +'<div class="v'+(bad?" ap-bad":"")+'">'+v+'</div>'
       +(sub?'<div class="s">'+sub+'</div>':"")+'</div>'};
     return '<div class="ap-item"><div class="row">'
      +'<span class="emo">'+(on?"🟢":a.status==="unknown"?"⚪":"🔴")+'</span>'
      +'<b>'+esc(a.name)+'</b><span class="muted">'+esc(a.brand||"")
      +(a.place?" · "+esc(a.place):"")+(a.ip?" · "+esc(a.ip):"")
      +(a.band?" · "+esc(a.band):"")+(a.channel?" · 信道"+esc(a.channel):"")
      +(a.mac?" · MAC "+esc(a.mac):"")+(a.power?" · 功率"+esc(a.power):"")
      +(a.ssidStore?" · 店面SSID "+esc(a.ssidStore):"")
      +(a.ssidGuest?" · 客人SSID "+esc(a.ssidGuest):"")
      +(a.roam?" · "+esc(a.roam)+(a.roamDb?" "+esc(a.roamDb)+"dBm":""):"")
      +'</span>'
      +'<span class="badge '+(on?"b-free":"b-off")+'">'
      +(on?"在线（实测）":a.status==="unknown"?"未测":"离线（实测）")+'</span>'
      +'<span>信号（手填） '+bars+' '+sig+'%</span>'
      +(a.lastSeen?'<span class="muted">'+esc(a.lastSeen)+'</span>':"")
      +'<span class="grow"></span>'
      +'<button class="mini" data-act="ap-test" data-id="'+a.id+'">测试</button>'
      +'<button class="mini" data-act="ap-edit" data-id="'+a.id+'">编辑</button>'
      +'<button class="mini red" data-act="ap-del" data-id="'+a.id+'">删除</button></div>'
      +'<div class="ap-net">'
      +tile("下行速率",on?L.apRate(a.rateDown):"—",L.apRateSub(a.rateDown))
      +tile("上行速率",on?L.apRate(a.rateUp):"—",L.apRateSub(a.rateUp))
      +tile("带宽",L.apRate(a.bandwidth),
        bw>0?"下行占用 "+usePct+"%":"")
      +tile("延迟",on&&a.latency!==null&&a.latency!==undefined&&a.latency!==""
        ?L.apNum(a.latency)+' <small>ms</small>':"—","",
        on&&L.apNum(a.latency)>100)
      +tile("丢包率",a.loss!==null&&a.loss!==undefined&&a.loss!==""
        ?L.apNum(a.loss)+' <small>%</small>':"—","",L.apNum(a.loss)>5)
      +tile("带机量",on?cli+(maxC>0?" / "+maxC:"")+' <small>台</small>':"—",
        maxC>0?"负载 "+loadPct+"%"+(loadPct>100?" · 已超上限":
          loadPct>=80?" · 接近上限":" · 还能带 "+(maxC-cli)+" 台"):"填带机量上限看负载",
        maxC>0&&loadPct>=90)
      +tile("今日下行流量",L.apTraffic(a.trafficDown),"")
      +tile("今日上行流量",L.apTraffic(a.trafficUp),
        "今日共 "+(L.apNum(a.trafficDown)+L.apNum(a.trafficUp)).toFixed(2)+" GB")
      +'</div>'
      +(bw>0?'<div class="muted" style="margin-top:9px;font-size:12.5px">带宽占用 '
        +usePct+'%</div><div class="ap-bar"><i style="width:'+usePct+'%"></i></div>':"")
      +(maxC>0?'<div class="muted" style="margin-top:9px;font-size:12.5px">带机负载 '
        +cli+" / "+maxC+" 台 · "+loadPct+'%</div>'
        +'<div class="ap-bar"><i style="width:'+Math.min(100,loadPct)+'%'
        +(loadPct>=90?";background:#c0392b":"")+'"></i></div>':"")
      +'</div>'}).join("")
   :'<p class="muted">暂无AP，上面添加后这里看每个AP的速率、带宽、延迟、丢包、在线设备和流量。</p>')}
function __fsp717(L){return ((__fsp718(L) + __fsp719(L)))}
function __fsp716(L){return ((__fsp717(L) + ('<p class="muted">在线、延迟、丢包点「刷新网络情况 / 测试」按 IP 实测；')))}
function __fsp715(L){return ((__fsp716(L) + ('速率、带宽、带机数、流量、信号是手填（AP 控制器未对接，不冒充实测）。')))}
function __fsp714(L){return ((__fsp715(L) + (location.protocol==="https:"
    ?"当前 https 页面被浏览器拦截，测不了局域网 AP，不会把 AP 标成离线；用本地版测或电脑 连通测试 AP 的 IP。"
    :"")))}
function __fsp713(L){return ((__fsp714(L) + ('</p></div>')))}
function __fsc720(L){
ensureCameras();
L.h=('<div class="sec-title"><b>网络监控</b></div>'
  +'<div class="tile-bar" style="margin-bottom:14px">'
  +[["netWizardCard","设置向导"],["netStatusCard","网络状况·DNS·Ping"],
    ["netDevCard","接入设备"],["segCard","一键划分网段"],
    ["netPlanCard","VLAN·IP冲突"],["apCard","AP速率带机量"],
    ["dvrCard","摄像头/录像机"]]
   .map(function(x){return '<button class="btn big" data-act="wiz-jump" data-v="'
    +x[0]+'">'+x[1]+'</button>'}).join("")
  +'<button class="btn big" data-act="term-monitor">终端监控</button></div>');
L.wizSteps=([
  ["一键划分网段","填企业路由器品牌（爱快/TP-LINK商用/华三/其它）、IP、账号密码，点一键自动划分：VLAN10店面192.168.10、VLAN20客人192.168.20、VLAN30监控192.168.30，DHCP、DNS、客人隔离防火墙一起下发；不支持或下发失败会明说原因并给手动步骤。AP的店面/客人SSID还要绑对应VLAN。","segCard","去一键划分网段"],
  ["AP与WiFi","每个AP添加进来，店面SSID绑店面VLAN、客人SSID绑客人VLAN并开访客隔离；填速率、带宽、带机量上限，下面每个AP的网络情况都能看到。","apCard","去添加AP"],
  ["自动设置DNS","点一键自动设置，测速选最快的DNS并保存；复制设置命令到电脑管理员终端执行，或把主/备DNS填到路由器DHCP里。","netStatusCard","去设置DNS"],
  ["接入设备","AP、打印机、点餐终端等设备自动汇总成店面接入设备列表，类型/IP/在线一目了然；其他设备手动添加，点一键检测全部在线。","netDevCard","去看接入设备"],
  ["IP冲突检测","点一键检测IP冲突，重复IP、店面设备跑到客人网段、固定IP落在DHCP池都会列出来；点自动避开，系统换空闲IP避开冲突。","netPlanCard","去检测IP冲突"],
  ["验收测试","一键连通测试网关和百度看延迟丢包，一键测试每个设备IP通不通，刷新AP网络情况看速率带宽延迟丢包带机负载，全绿就是通了。","netStatusCard","去一键连通测试验收"]]);
if(!Array.isArray(S.settings.netWizardDone))S.settings.netWizardDone=[];
L.wizStep=(Math.min(window._wizStep||0,L.wizSteps.length-1));
if(L.wizStep<0)L.wizStep=0;
window._wizStep=L.wizStep;
L.wizDoneCount=(L.wizSteps.filter(function(_,i){
  return S.settings.netWizardDone[i]}).length);
L.h+='<div class="card" id="netWizardCard" style="margin-bottom:18px"><h3>网络监控设置向导（已完成 '
  +L.wizDoneCount+' / '+L.wizSteps.length+'）</h3>'
  +'<div class="row" style="margin-bottom:12px">'+L.wizSteps.map(function(s,i){
    return '<button class="btn'+(i===L.wizStep?" pri":"")
     +'" data-act="wiz-goto" data-v="'+i+'">'
     +(S.settings.netWizardDone[i]?"✓ ":"")+(i+1)+". "+s[0]+'</button>'}).join("")
  +'</div>'
  +'<b style="font-size:17px">第 '+(L.wizStep+1)+' 步：'+L.wizSteps[L.wizStep][0]+'</b>'
  +'<p style="margin:8px 0 14px">'+L.wizSteps[L.wizStep][1]+'</p>'
  +'<div class="row">'
  +(L.wizStep>0?'<button class="btn big" data-act="wiz-prev">上一步</button>':"")
  +'<button class="btn big" data-act="wiz-jump" data-v="'
  +L.wizSteps[L.wizStep][2]+'">'+L.wizSteps[L.wizStep][3]+'</button>'
  +'<button class="btn'+(S.settings.netWizardDone[L.wizStep]?"":" pri")
  +' big" data-act="wiz-done">'
  +(S.settings.netWizardDone[L.wizStep]?"✓ 已完成（点取消）":"这步完成了")+'</button>'
  +(L.wizStep<L.wizSteps.length-1
   ?'<button class="btn big" data-act="wiz-next">下一步</button>'
   :'<span class="muted">最后一步，验收全绿就设置完了。</span>')
  +'</div></div>';
if(!Array.isArray(S.apDevices))S.apDevices=[];
L.nc=(navigator.connection||{});
L.connTypeMap=({ethernet:"有线",wifi:"无线",cellular:"移动网络",
  wimax:"无线",bluetooth:"蓝牙"});
L.connType=(L.connTypeMap[L.nc.type]||S.settings.netType||"未知");
L.netApOn=(S.apDevices.filter(function(a){return a.status==="online"}));
L.netApLat=(L.netApOn.filter(function(a){
  return a.latency!==null&&a.latency!==undefined&&a.latency!==""}));
L.wiredCams=(S.cameras.filter(function(c){return c.ip}).length);
L.wiredPrinters=((S.printers||[]).filter(function(p){return p.ip}).length);
L.wiredAll=(S.cameras.filter(function(c){return c.ip})
  .concat((S.printers||[]).filter(function(p){return p.ip})));
L.wiredOn=(L.wiredAll.filter(function(d){return d.netStatus==="online"}).length);
L.wiredTested=(L.wiredAll.filter(function(d){
  return d.netStatus==="online"||d.netStatus==="offline"}).length);
L.dns=(curDns());
L.netTile=(function(k,v,sub){
  return '<div class="ap-metric"><div class="k">'+k+'</div>'
   +'<div class="v">'+v+'</div>'
   +(sub?'<div class="s">'+sub+'</div>':"")+'</div>'});
}
function __fsc721(L){
L.h+='<div class="card" id="netStatusCard" style="margin-top:18px"><h3>网络状况（实测）</h3>'
  +'<div class="ap-net">'
  +L.netTile("本机状态",navigator.onLine?"🟢 已联网":"🔴 离线",
    L.nc.effectiveType?"网络类型 "+esc(L.nc.effectiveType)+"（浏览器提供）":"")
  +L.netTile("连接方式",L.nc.type?esc(L.connType):"未提供",
    L.nc.type?"浏览器检测":"未检测")
  +L.netTile("下行速度",L.nc.downlink?L.nc.downlink+' <small>Mbps</small>':"未提供","浏览器估算")
  +L.netTile("网络延迟",L.nc.rtt!=null?L.nc.rtt+' <small>ms</small>':"未提供","浏览器估算")
  +L.netTile("无线AP（实测在线）",L.netApOn.length+" / "+S.apDevices.length+' <small>台</small>',
    S.apDevices.length?"带机数手填合计 "
     +L.netApOn.reduce(function(t,a){return t+(a.clients||0)},0)+" 台":"还没添加AP")
  +L.netTile("AP平均延迟（实测）",L.netApLat.length?Math.round(L.netApLat.reduce(
     function(t,a){return t+(parseFloat(a.latency)||0)},0)/L.netApLat.length)
     +' <small>ms</small>':"还没实测","点下面「刷新网络情况」实测")
  +L.netTile("有线设备（实测在线）",L.wiredOn+" / "+(L.wiredCams+L.wiredPrinters)+' <small>台</small>',
    "摄像头 "+L.wiredCams+" 路 · 打印机 "+L.wiredPrinters+" 台"
    +(L.wiredTested<L.wiredAll.length?" · 还有 "+(L.wiredAll.length-L.wiredTested)+" 台没测":""))
  +L.netTile("DNS设置值",esc(L.dns.name.replace("自动获取（DHCP）","自动获取")),
    (L.dns.primary?esc(L.dns.primary)
     +(L.dns.secondary?" / "+esc(L.dns.secondary):""):"路由器自动分配")
    +" · 系统实际以电脑设置为准")
  +'</div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="net-real-run"'
  +(typeof netBusy!=="undefined"&&netBusy?" disabled":"")+">"
  +(typeof netBusy!=="undefined"&&netBusy?"正在实测…":"实测外网（延迟/丢包/DNS/公网IP）")
  +'</button>'
  +(typeof netTestedAt!=="undefined"&&netTestedAt
    ?'<span class="muted">上次实测 '+esc(netTestedAt)
     +(netPublicIp?" · 公网IP "+esc(netPublicIp):"")+'</span>':"")
  +'</div>'
  +(typeof netResults!=="undefined"&&netResults
    ?'<div style="margin-top:6px">'+netResultsHtml()+'</div>':"")
  +(location.protocol==="https:"
    ?'<p class="muted">局域网设备IP：https页面未接通</p>':"")
  +'<h3 style="margin-top:22px">自动设置DNS</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>DNS服务</span><select id="dns-preset">'
  +DNS_PRESETS.map(function(p){
    return "<option "+(L.dns.name===p[0]?"selected":"")+">"+p[0]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>主DNS</span><input id="dns-primary" value="'
  +esc(L.dns.primary)+'" placeholder="223.5.5.5"></label>'
  +'<label class="f"><span>备DNS</span><input id="dns-secondary" value="'
  +esc(L.dns.secondary)+'" placeholder="223.6.6.6"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="dns-auto">一键自动设置（测速选最快）</button>'
  +'<button class="btn big" data-act="dns-save">保存DNS</button>'
  +'<button class="btn big" data-act="dns-copy">复制电脑设置命令</button></div>'
  +(Array.isArray(S.settings.dnsResults)&&S.settings.dnsResults.length
   ?'<div style="margin-top:10px">'+S.settings.dnsResults.map(function(r){
      return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">'
       +'<b>'+esc(r.name)+'</b><span class="muted">'+esc(r.primary)+'</span>'
       +'<span class="grow"></span><span>'
       +(r.ms!=null?r.ms+" ms":"测不通")+'</span></div>'}).join("")+'</div>':"")
  +'<label class="f" style="margin-top:12px"><span>电脑设置命令（管理员终端执行，或把主/备DNS填到路由器）</span>'
  +'<textarea id="dns-cmd" rows="4" readonly>'+esc(dnsCmd())+'</textarea></label>'
  +'<h3 style="margin-top:22px">一键连通测试</h3>'
  +'<div class="row"><input id="ping-host" class="grow" value="'
  +esc(window._pingHost||"192.168.1.1")
  +'" placeholder="IP或网址，如 192.168.1.1 / www.baidu.com" aria-label="ping目标">'
  +'<button class="btn pri big" data-act="ping-run">一键Ping</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +[["网关","192.168.1.1"],["阿里DNS","223.5.5.5"],["腾讯DNS","119.29.29.29"],
    ["百度","www.baidu.com"]].map(function(p){
    return '<button class="btn" data-act="ping-preset" data-v="'+p[1]+'">'
     +p[0]+" "+p[1]+"</button>"}).join("")+'</div>'
  +(window._pingOut?'<div class="tool-code" style="margin-top:12px">'
    +esc(window._pingOut)+'</div>':"")
  +'<h3 style="margin-top:22px">一键测试IP地址</h3>'
  +'<div class="row"><input id="ip-test-host" class="grow" value="'
  +esc(window._ipHost||"")+'" placeholder="要测试的IP，如 192.168.1.64" aria-label="要测试的IP">'
  +'<button class="btn pri big" data-act="ip-test">一键测试IP</button>'
  +'<button class="btn big" data-act="ip-public">查询本机公网IP</button></div>'
  +(window._ipOut?'<div class="tool-code" style="margin-top:12px">'
    +esc(window._ipOut)+'</div>':"")
  +'<p class="muted">实测延迟丢包 · 测不通复制命令在电脑测</p>'
  +'</div>';
if(!Array.isArray(S.netDevices))S.netDevices=[];
L.devRows=([]);
}
function __fsc722(L){
S.apDevices.forEach(function(a){L.devRows.push({name:a.name,type:"无线AP",
  ip:a.ip||"",online:a.status==="online"?true:a.status==="offline"?false:null,
  place:a.place||"",
  extra:"带机 "+(a.clients||0)+(a.maxClients?"/"+a.maxClients:"")+" 台"})});
S.cameras.forEach(function(c){L.devRows.push({name:c.name||c.brand,
  type:"监控摄像头",ip:c.ip||"",
  online:c.netStatus==="online"?true:c.netStatus==="offline"?false:null,
  place:c.place||"",extra:c.brand||""})});
(S.printers||[]).forEach(function(p){L.devRows.push({name:p.name,type:"打印机",
  ip:p.ip||"",  online:p.netStatus==="online"?true:p.netStatus==="offline"?false:null,
  place:"",extra:(p.kind||"")+(p.port?" · 端口"+p.port:"")})});
}
