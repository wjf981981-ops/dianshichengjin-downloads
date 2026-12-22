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
function dvrHtml(){
 var role=(typeof currentRoleName==="function")?currentRoleName():"";
 if(role==="服务员"||role==="收银"||role==="收银员")return "";
 ensureDvrs();
 var cur=S.dvrs.filter(function(d){
  return d.id===window._dvrId})[0]||S.dvrs[0]||null;
 if(cur)window._dvrId=cur.id;
 var grid=window._dvrGrid||4;
 var big=window._dvrBig||0;
 var h='<div class="card" id="dvrCard" style="border:1px solid rgba(201,168,106,.65)">'
  +'<h3>硬盘录像机（海康 / 大华 / 其它）</h3>'
  +'<p class="muted" style="margin-top:0">填录像机 IP、端口、账号密码和通道数保存，'
  +'RTSP 地址自动生成可改。浏览器不能直连 RTSP 播放，实时画面走 HLS 转码地址，'
  +'回放点「回放」在系统内打开录像机网页版登录看。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>录像机名称</span><input id="dvr-name" value="'
  +esc(cur?cur.name:"")+'" placeholder="如 门店录像机"></label>'
  +'<label class="f"><span>品牌</span><select id="dvr-brand">'
  +["海康威视","大华","其它"].map(function(b){
    return "<option "+(cur&&cur.brand===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>IP 地址</span><input id="dvr-ip" value="'
  +esc(cur?cur.ip:"")+'" placeholder="192.168.1.64"></label>'
  +'<label class="f"><span>RTSP 端口</span><input id="dvr-port" type="number" value="'
  +(cur?cur.port||554:554)+'"></label>'
  +'<label class="f"><span>网页端口</span><input id="dvr-http" type="number" value="'
  +(cur?cur.httpPort||80:80)+'"></label>'
  +'<label class="f"><span>账号</span><input id="dvr-user" value="'
  +esc(cur?cur.user:"")+'" placeholder="admin"></label>'
  +'<label class="f"><span>密码</span><input id="dvr-pass" type="password" value="" placeholder="'
  +(cur&&cur.pass?"已保存，留空不改":"录像机密码")+'"></label>'
  +'<label class="f"><span>通道数</span><input id="dvr-channels" type="number" min="1" max="256" value="'
  +(cur?cur.channels||8:8)+'"></label></div>'
  +'<label class="f"><span>RTSP 地址模板（{user} {pass} {ip} {port} {ch} 自动替换）</span>'
  +'<input id="dvr-rtsp" value="'+esc(cur?dvrRtspTpl(cur):"")
  +'" placeholder="留空按品牌自动生成"></label>'
  +'<label class="f"><span>HLS 转码地址模板（可空，{ch} 为通道号，填了宫格直接播）</span>'
  +'<input id="dvr-hls" value="'+esc(cur?cur.hlsTpl||"":"")
  +'" placeholder="http://192.168.1.10:8080/live/ch{ch}.m3u8"></label>'
  +'<div class="row"><button class="btn pri big" data-act="dvr-save">保存录像机</button>'
  +'<button class="btn big" data-act="dvr-add">新增录像机</button>'
  +(cur?'<button class="btn" data-act="dvr-test">测试连接</button>'
   +'<button class="btn pri big" data-act="dvr-playback">回放（录像机网页版）</button>'
   +'<button class="btn danger" data-act="dvr-del" data-id="'+cur.id+'">删除</button>':"")
  +"</div>"
  +(S.dvrs.length?'<div class="row" style="margin-top:12px">'
   +S.dvrs.map(function(d){
     var st=dvrStatus(d);
     return '<button class="btn'+(cur&&d.id===cur.id?" pri":"")
      +'" data-act="dvr-pick" data-id="'+d.id+'">'
      +esc(d.name||d.brand)+" · "+esc(d.ip||"未填IP")+" · "
      +(d.channels||0)+" 路 · "+st[0]+"</button>"}).join("")+"</div>":"")
  +"</div>";
 if(!cur)return h;
 var st=dvrStatus(cur);
 var total=cur.channels||0;
 var showN=grid==="all"?total:Math.min(total,grid);
 var cols=grid===1||big?1:grid===4?2:grid===9?3:4;
 h+='<div class="card"><div class="row"><h3 style="margin:0" class="grow">实时宫格 · '
  +esc(cur.name||cur.brand)+"（"+total+' 路）</h3>'
  +[1,4,9,16,"all"].map(function(g){
    return '<button class="btn'+(String(grid)===String(g)?" pri":"")
     +'" data-act="dvr-grid" data-v="'+g+'">'
     +(g==="all"?"全部":g+" 宫格")+"</button>"}).join("")
  +'</div><p class="muted">连接状态：<b>'+st[0]+"</b> · "+esc(st[1])
  +(window._dvrTest?" · "+esc(window._dvrTest):"")+"</p>";
 function tile(ch,large){
  var hls=cur.hlsTpl?cur.hlsTpl.replace(/\{ch\}/g,ch):"";
  return '<button class="dvr-tile" data-act="dvr-big" data-v="'+ch
   +'" style="text-align:left;padding:0;overflow:hidden;border-radius:12px;'
   +'border:1px solid var(--line);background:#141519;color:#e8cf9e;cursor:pointer">'
   +(hls?'<video controls autoplay muted playsinline src="'+esc(hls)
      +'" style="width:100%;aspect-ratio:16/9;background:#000;display:block"></video>'
     :'<div style="aspect-ratio:16/9;display:grid;place-items:center;'
      +'text-align:center;padding:14px"><div><b style="font-size:'
      +(large?22:16)+'px">通道 '+ch+'</b><div style="color:rgba(245,241,230,.65);'
      +'font-size:12.5px;margin-top:6px">'+st[0]+" · "+esc(st[1])
      +"<br>"+esc(dvrRtsp(cur,ch,true))+"</div></div></div>")
   +'<div style="padding:8px 10px;font-size:13px">通道 '+ch
   +(large?"（点任意处返回宫格）":" · 点放大")+"</div></button>"}
 if(big&&big<=total){
  h+='<div style="display:grid;grid-template-columns:1fr;gap:12px">'
   +tile(big,true)+"</div>"}
 else{
  var tiles="";
  for(var ch=1;ch<=showN;ch++)tiles+=tile(ch,false);
  h+='<div style="display:grid;grid-template-columns:repeat('+cols
   +',1fr);gap:12px">'+tiles+"</div>"
   +(total>showN?'<p class="muted">共 '+total+" 路，当前显示前 "
     +showN+" 路，点「全部」看全部。</p>":"")}
 h+='<h3 style="margin-top:18px">各通道 RTSP 地址</h3>'
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>通道</th>'
  +'<th>RTSP 地址（密码已隐藏）</th><th>状态</th></tr>';
 for(var c2=1;c2<=total;c2++){
  h+="<tr><td>通道 "+c2+"</td><td>"+esc(dvrRtsp(cur,c2,true))
   +"</td><td>"+st[0]+"</td></tr>"}
 h+="</table></div></div>";
 return h}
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
function __fsc723(L){
ensureTerminals().forEach(function(t){L.devRows.push({
  name:t.person+"（"+(t.device||"终端")+"）",type:"点餐终端",
  ip:/^\d+\.\d+\.\d+\.\d+$/.test(t.ip||"")?t.ip:"",
  online:t.status!=="offline",place:t.area||"",
  extra:(t.role||"")+(t.network?" · "+t.network:"")})});
S.netDevices.forEach(function(d){L.devRows.push({name:d.name,type:d.type||"其他设备",
  ip:d.ip||"",online:d.status==="online"?true:
   (d.status==="offline"?false:null),place:d.place||"",extra:"",
  manualId:d.id})});
L.devOn=(L.devRows.filter(function(r){return r.online===true}).length);
L.devOff=(L.devRows.filter(function(r){return r.online===false}).length);
L.devTypes=([]);
L.devRows.forEach(function(r){
  if(L.devTypes.indexOf(r.type)<0)L.devTypes.push(r.type)});
L.devFilter=(window._netDevFilter||"全部");
L.devShown=(L.devFilter==="全部"?L.devRows
  :L.devRows.filter(function(r){return r.type===L.devFilter}));
L.h+='<div class="card" id="netDevCard" style="margin-top:18px"><h3>店面接入设备（共 '
  +L.devRows.length+' 台 · 在线 '+L.devOn+' · 离线 '+L.devOff
  +(L.devRows.length-L.devOn-L.devOff>0?" · 未测 "+(L.devRows.length-L.devOn-L.devOff):"")
  +'）</h3>'
  +'<div class="ap-sum">'+L.devTypes.map(function(t){
    var list=L.devRows.filter(function(r){return r.type===t});
    return '<span>'+esc(t)+' <b>'+list.filter(function(r){
      return r.online===true}).length+' / '+list.length+' 在线</b></span>'}).join("")
  +'</div>'
  +'<div class="row">'+["全部"].concat(L.devTypes).map(function(t){
    return '<button class="btn'+(L.devFilter===t?" pri":"")
     +'" data-act="netdev-filter" data-v="'+esc(t)+'">'+esc(t)+'</button>'}).join("")
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="netdev-check-all">一键检测全部在线</button></div>'
  +(L.devShown.length?L.devShown.map(function(r){
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<span class="emo">'+(r.online===true?"🟢":r.online===false?"🔴":"⚪")+'</span>'
      +'<b>'+esc(r.name)+'</b>'
      +'<span class="badge b-free">'+esc(r.type)+'</span>'
      +'<span>'+(r.ip?esc(r.ip):'<span class="muted">无IP</span>')+'</span>'
      +(r.place?'<span class="muted">'+esc(r.place)+'</span>':"")
      +(r.extra?'<span class="muted">'+esc(r.extra)+'</span>':"")
      +'<span class="grow"></span>'
      +'<span class="badge '+(r.online===true?"b-free":"b-off")+'">'
      +(r.online===true?"在线":r.online===false?"离线":"未测")+'</span>'
      +(r.ip?'<button class="mini" data-act="netdev-test" data-v="'
        +esc(r.ip)+'" data-name="'+esc(r.name)+'">测试</button>':"")
      +(r.manualId?'<button class="mini red" data-act="netdev-del" data-id="'
        +r.manualId+'">删除</button>':"")
      +'</div>'}).join("")
   :'<p class="muted">这个类型暂无设备。</p>')
  +'<h3 style="margin-top:20px">添加接入设备</h3><div class="cols">'
  +'<label class="f"><span>设备名称</span><input id="netdev-name" placeholder="如 收银电脑"></label>'
  +'<label class="f"><span>类型</span><select id="netdev-type">'
  +["电脑","收银机","路由器","交换机","叫号屏","电子秤","其他设备"].map(function(t){
    return "<option>"+t+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>IP地址</span><input id="netdev-ip" placeholder="192.168.1.10"></label>'
  +'<label class="f"><span>位置</span><input id="netdev-place" placeholder="收银台 / 后厨"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="netdev-add">添加设备</button></div>'
  +'<p class="muted">自动汇总 · 一键检测在线</p></div>';
L.h+=segCardHtml();
L.plan=(netPlan());
L.conflicts=(ipConflictList());
L.planField=(function(label,id,val,ph){
  return '<label class="f"><span>'+label+'</span><input id="'+id+'" value="'
   +esc(val)+'" placeholder="'+ph+'"></label>'});
}
function __fsc724(L){
L.h+='<div class="card" id="netPlanCard" style="margin-top:18px">'
  +'<h3>客人 / 店面分网段（VLAN）</h3>'
  +'<div class="cols"><div>'
  +'<b>🏪 店面网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(L.plan.storeVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(L.plan.storeSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(L.plan.storeGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+L.plan.storeDhcpStart+'-.'+L.plan.storeDhcpEnd+'</b></span>'
  +'<span>SSID <b>'+esc(L.plan.storeSsid)+'</b></span></div>'
  +'<p class="muted">收银机、打印机、摄像头、AP、服务员手机都在这个网段，固定IP用 .11-.99。</p></div>'
  +'<div><b>🧑 客人网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(L.plan.guestVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(L.plan.guestSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(L.plan.guestGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+L.plan.guestDhcpStart+'-.'+L.plan.guestDhcpEnd+'</b></span>'
  +'<span>SSID <b>'+esc(L.plan.guestSsid)+'</b></span>'
  +'<span>访客隔离 <b>'+(L.plan.guestIsolation?"开":"关")+'</b></span></div>'
  +'<p class="muted">客人手机只在这个网段上网扫码，和店面设备隔开，互相摸不到。</p></div>'
  +'<div><b>📹 监控网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(L.plan.camVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(L.plan.camSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(L.plan.camGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+L.plan.camDhcpStart+'-.'+L.plan.camDhcpEnd+'</b></span></div>'
  +'<p class="muted">摄像头、硬盘录像机在这个网段，客人摸不到。</p></div></div>'
  +'<div class="cols" style="margin-top:8px">'
  +L.planField("店面VLAN ID","plan-store-vlan",L.plan.storeVlan,"10")
  +L.planField("店面网段","plan-store-subnet",L.plan.storeSubnet,"192.168.1.0/24")
  +L.planField("店面网关","plan-store-gateway",L.plan.storeGateway,"192.168.1.1")
  +L.planField("店面SSID","plan-store-ssid",L.plan.storeSsid,"店面网络")
  +L.planField("店面DHCP池起（末段）","plan-store-dhcp-start",L.plan.storeDhcpStart,"150")
  +L.planField("店面DHCP池止（末段）","plan-store-dhcp-end",L.plan.storeDhcpEnd,"250")
  +L.planField("客人VLAN ID","plan-guest-vlan",L.plan.guestVlan,"20")
  +L.planField("客人网段","plan-guest-subnet",L.plan.guestSubnet,"192.168.20.0/24")
  +L.planField("客人网关","plan-guest-gateway",L.plan.guestGateway,"192.168.20.1")
  +L.planField("客人SSID","plan-guest-ssid",L.plan.guestSsid,"客人WiFi")
  +L.planField("客人DHCP池起（末段）","plan-guest-dhcp-start",L.plan.guestDhcpStart,"100")
  +L.planField("客人DHCP池止（末段）","plan-guest-dhcp-end",L.plan.guestDhcpEnd,"250")
  +L.planField("监控VLAN ID","plan-cam-vlan",L.plan.camVlan,"30")
  +L.planField("监控网段","plan-cam-subnet",L.plan.camSubnet,"192.168.30.0/24")
  +L.planField("监控网关","plan-cam-gateway",L.plan.camGateway,"192.168.30.1")
  +L.planField("监控DHCP池起（末段）","plan-cam-dhcp-start",L.plan.camDhcpStart,"100")
  +L.planField("监控DHCP池止（末段）","plan-cam-dhcp-end",L.plan.camDhcpEnd,"250")
  +'</div>'
  +'<label class="switch"><input type="checkbox" id="plan-guest-isolation"'
  +(L.plan.guestIsolation?" checked":"")+'> 客人访客隔离（客人之间也互相摸不到）</label>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="plan-save">保存网段规划</button>'
  +'<button class="btn big" data-act="plan-auto">一键自动规划分网段</button>'
  +'<button class="btn big" data-act="plan-copy">复制路由器配置说明</button></div>'
  +'<label class="f" style="margin-top:12px"><span>路由器 / 交换机 / AP控制器照这个填</span>'
  +'<textarea id="plan-config" rows="7" readonly>'
  +esc("店面网络：VLAN "+L.plan.storeVlan+"，网段 "+L.plan.storeSubnet
   +"，网关 "+L.plan.storeGateway+"，DHCP池 ."+L.plan.storeDhcpStart
   +"-."+L.plan.storeDhcpEnd+"，SSID「"+L.plan.storeSsid+"」绑VLAN "+L.plan.storeVlan
   +"\n客人网络：VLAN "+L.plan.guestVlan+"，网段 "+L.plan.guestSubnet
   +"，网关 "+L.plan.guestGateway+"，DHCP池 ."+L.plan.guestDhcpStart
   +"-."+L.plan.guestDhcpEnd+"，SSID「"+L.plan.guestSsid+"」绑VLAN "+L.plan.guestVlan
   +(L.plan.guestIsolation?"，开访客隔离":"")
   +"\n监控网络：VLAN "+L.plan.camVlan+"，网段 "+L.plan.camSubnet
   +"，网关 "+L.plan.camGateway+"，DHCP池 ."+L.plan.camDhcpStart
   +"-."+L.plan.camDhcpEnd
   +"\n规则：客人VLAN只能上外网，禁止访问店面VLAN和监控VLAN；店面设备固定IP用 .11-.99，避开DHCP池。")
  +'</textarea></label>'
  +'<h3 style="margin-top:20px">IP冲突检测（'+(L.conflicts.length
    ?L.conflicts.length+" 处冲突":"无冲突")+'）</h3>'
  +(L.conflicts.length?L.conflicts.map(function(c){
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="emo">⚠️</span><span>'+esc(c.text)+'</span></div>'}).join("")
   :'<p>🟢 没发现IP冲突，店面设备和客人网段分得清清楚楚。</p>')
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="ip-conflict-check">一键检测IP冲突</button>'
  +'<button class="btn big" data-act="ip-conflict-fix">自动避开冲突</button></div>'
  +(window._ipFixOut?'<div class="tool-code" style="margin-top:12px">'
    +esc(window._ipFixOut)+'</div>':"")
  +'<p class="muted">自动避开会给冲突的店面设备换店面网段空闲固定IP（.11-.99），换完记得把设备本身的IP也改成新IP；VLAN要在路由器/交换机/AP控制器里开启。</p>'
  +'</div>';
if(!Array.isArray(S.apDevices))S.apDevices=[];
L.apNum=(function(v){var n=parseFloat(v);return isNaN(n)?0:n});
L.apRate=(function(v){v=L.apNum(v);return v>0?v+' <small>Mbps</small>':"—"});
L.apRateSub=(function(v){v=L.apNum(v);
  return v>=1000?"≈ "+(v/1000).toFixed(2)+" Gbps":""});
L.apTraffic=(function(gb){gb=L.apNum(gb);
  if(gb>=1)return gb.toFixed(2)+' <small>GB</small>';
  if(gb>0)return Math.round(gb*1024)+' <small>MB</small>';return "—"});
L.apOnList=(S.apDevices.filter(function(a){return a.status==="online"}));
L.apOn=(L.apOnList.length);
L.apSum=(function(k){return L.apOnList.reduce(function(t,a){
  return t+L.apNum(a[k])},0)});
}
function __fsc725(L){
L.apLat=(L.apOnList.filter(function(a){
  return a.latency!==null&&a.latency!==undefined&&a.latency!==""}));
L.apLoss=(L.apOnList.filter(function(a){
  return a.loss!==null&&a.loss!==undefined&&a.loss!==""}));
L.apEdit=(S.apDevices.filter(function(a){
  return a.id===window._apEditId})[0]||null);
L.apVal=(function(k){return L.apEdit&&L.apEdit[k]!==undefined&&L.apEdit[k]!==null
  ?esc(L.apEdit[k]):""});
void((L.h += __fsp713(L)));
L.h+=dvrHtml();
return {__r:1,v:(L.h)}
}
function vMonitor(){var L={__this:this,__args:arguments};var __hs=[__fsc720,__fsc721,__fsc722,__fsc723,__fsc724,__fsc725];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function devPage(h,body){return h+body+"</div></div>"}
function __fsc702(L){
L.bs=(L.d.bigscreen);
L.bsTheme=({"黑金":["#141519","#f3e9d2","#e3c98f"],"深色":["#101828","#eef2f7","#7dd3fc"],
   "浅色":["#f7f4ec","#26241f","#a97c3f"],"红色":["#7c130d","#fff3e0","#ffd166"]}[L.bs.theme]
   ||["#141519","#f3e9d2","#e3c98f"]);
L.bsFont=({"小":15,"中":18,"大":22,"特大":27}[L.bs.font]||22);L.bsBody=("");
if(L.bs.content==="叫号"){
   L.cq=(S.queue.filter(function(q){return q.status==="called"}));
   L.wq2=(S.queue.filter(function(q){return q.status==="waiting"}));
   L.cnum=(L.cq.length?L.cq[L.cq.length-1].num:(L.wq2.length?L.wq2[0].num:1));
   L.bsBody='<div style="text-align:center;margin-top:10px"><div style="font-size:'+L.bsFont+'px;opacity:.75">正在叫号</div>'
    +'<div style="font-size:'+Math.round(L.bsFont*2.6)+'px;font-weight:800;color:'+L.bsTheme[2]
    +';line-height:1.15">'+L.cnum+' 号</div></div>'}
  else if(L.bs.content==="菜单"){
   L.bsBody=S.dishes.slice(0,6).map(function(x){
    return '<div style="display:flex;justify-content:space-between;gap:14px;padding:5px 0;font-size:'
     +L.bsFont+'px"><span>'+esc(x.name)+'</span><b style="color:'+L.bsTheme[2]+'">'+money(x.price)+"</b></div>"}).join("")}
  else if(L.bs.content==="等位"||L.bs.content==="排队"){
   L.wn=((S.waitCall||[]).filter(function(q){return q.status==="waiting"}).length);
   L.bsBody='<div style="text-align:center;margin-top:10px"><div style="font-size:'+L.bsFont+'px;opacity:.75">等候桌数</div>'
    +'<div style="font-size:'+Math.round(L.bsFont*2.6)+'px;font-weight:800;color:'+L.bsTheme[2]
    +';line-height:1.15">'+L.wn+' 桌</div></div>'}
  else if(L.bs.content==="营业数据"){
   L.tb2=(S.bills.filter(function(b){return billBizDate(b)===today()&&!b.voided}));
   L.bsBody='<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;font-size:'+L.bsFont
    +'px"><span>今日单数</span><b style="color:'+L.bsTheme[2]+'">'+L.tb2.length+' 单</b></div>'
    +'<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;font-size:'+L.bsFont
    +'px"><span>今日营业额</span><b style="color:'+L.bsTheme[2]+'">'
    +money(L.tb2.reduce(function(s2,b){return s2+billGross(b)},0))+"</b></div>"}
  else{
   L.bsItems=([]);
   S.tables.forEach(function(t){(t.order||[]).forEach(function(i){
    if(i.status==="sent"&&!isTablewareItem(i))L.bsItems.push([t.name,i])})});
   L.bsBody=L.bsItems.length?L.bsItems.slice(0,8).map(function(x){
    return '<div style="display:flex;justify-content:space-between;gap:14px;padding:5px 0;font-size:'
     +L.bsFont+'px"><span>'+esc(x[0])+" · "+esc(x[1].name)+" ×"+x[1].qty
     +'</span><b style="color:'+L.bsTheme[2]+'">待制作</b></div>'}).join("")
    :'<div style="text-align:center;margin-top:10px;font-size:'+L.bsFont+'px;opacity:.75">暂无待制作后厨单</div>'}
}
function __fsc703(L){
return {__r:1,v:(devPage(L.h,'<div class="cols"><div class="card"><h3>显示大屏设置</h3>'
   +devSwitch("bigscreen-on","启用显示大屏",L.bs.on)
   +devSel("bigscreen-mode","大屏类型",["后厨大屏","叫号大屏","菜单大屏"],L.bs.mode)
   +devSel("bigscreen-conn","连接方式",["HDMI","网络IP","投屏"],L.bs.conn)
   +devSel("bigscreen-res","分辨率",["1280×720","1920×1080","2560×1440","3840×2160","1080×1920"],L.bs.res)
   +devSel("bigscreen-orient","横竖屏",["横屏","竖屏"],L.bs.orient)
   +devSel("bigscreen-content","显示内容",["后厨单","叫号","菜单","等位","营业数据"],L.bs.content)
   +devSel("bigscreen-font","字体大小",["小","中","大","特大"],L.bs.font)
   +devSel("bigscreen-theme","主题",["黑金","深色","浅色","红色"],L.bs.theme)
   +'<label class="f"><span>轮播间隔（秒）</span><input id="bigscreen-interval" type="number" min="3" max="120" step="1" value="'+L.bs.interval+'"></label>'
   +devRange("bigscreen-brightness","亮度",L.bs.brightness)
   +devRange("bigscreen-volume","音量",L.bs.volume)
   +devSwitch("bigscreen-auto","自动开关机",L.bs.autoOn)
   +'<div class="grid2"><label class="f"><span>开机时间</span><input id="bigscreen-on-time" type="time" value="'+esc(L.bs.onTime)+'"></label>'
   +'<label class="f"><span>关机时间</span><input id="bigscreen-off-time" type="time" value="'+esc(L.bs.offTime)+'"></label></div>'
   +devSwitch("bigscreen-reconnect","断线重连",L.bs.reconnect)
   +devIface("bigscreen")
   +'<button class="btn pri big" data-act="dev-save" data-k="bigscreen">保存显示大屏设置</button></div>'
   +'<div class="card"><h3>大屏预览 <span class="badge '+(L.bs.on?"b-free":"b-off")+'">'+(L.bs.on?"已启用":"未启用")+"</span></h3>"
   +'<div style="background:'+L.bsTheme[0]+";color:"+L.bsTheme[1]+';border-radius:14px;padding:18px 20px;overflow:hidden;filter:brightness('
   +(0.45+L.bs.brightness/100*0.55).toFixed(2)+");"
   +(L.bs.orient==="竖屏"?"max-width:280px;margin:0 auto;aspect-ratio:9/16":"aspect-ratio:16/9;min-height:220px")+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-bottom:1px solid '
   +L.bsTheme[2]+'55;padding-bottom:8px;margin-bottom:8px"><b style="font-size:'+(L.bsFont+5)+'px">'
   +esc(S.store.name)+'</b><span style="font-size:'+Math.max(13,L.bsFont-4)+"px;color:"+L.bsTheme[2]+'">'
   +esc(L.bs.mode)+"</span></div>"+L.bsBody+"</div>"
   +'<div class="info-grid" style="margin-top:14px"><div><div class="l">连接状态</div><div class="v">'
   +(L.bs.on?"已启用":"未启用")+'</div></div><div><div class="l">连接方式</div><div class="v">'
   +esc(L.bs.conn)+(L.bs.conn==="网络IP"&&L.bs.ip?" · "+esc(L.bs.ip):"")
   +'</div></div><div><div class="l">分辨率</div><div class="v">'+esc(L.bs.res)+" · "+esc(L.bs.orient)+"</div></div></div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="bigscreen">测试显示</button></div>'
   +devResult("bigscreen")+"</div></div>"))}
}
function __fsc707(L){
L.cl=(L.d.caller);
L.cq2=(S.queue.filter(function(q){return q.status==="called"}));
L.wq3=(S.queue.filter(function(q){return q.status==="waiting"}));
L.clNum=(L.cq2.length?L.cq2[L.cq2.length-1].num:(L.wq3.length?L.wq3[0].num:1));
return {__r:1,v:(devPage(L.h,'<div class="cols"><div class="card"><h3>叫号器设置</h3>'
   +devSwitch("caller-on","启用叫号器",L.cl.on)
   +devSel("caller-conn","连接方式（接口）",["网口","USB","串口","蓝牙","WiFi","3.5mm音频"],L.cl.conn)
   +'<div class="grid2"><label class="f"><span>网口/WiFi IP</span><input id="caller-ip" value="'+esc(L.cl.ip||"")+'" placeholder="如 192.168.1.50"></label>'
   +'<label class="f"><span>端口</span><input id="caller-port" value="'+esc(L.cl.port||"9100")+'" placeholder="如 9100"></label></div>'
   +devSel("caller-com","串口号",["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8","COM9","COM10"],L.cl.com||"COM1")
   +devSel("caller-baud","波特率",["9600","19200","38400","57600","115200"],L.cl.baud||"9600")
   +'<div class="grid2"><label class="f"><span>USB设备名</span><input id="caller-usb" value="'+esc(L.cl.usbName||"")+'" placeholder="USB叫号器名称"></label>'
   +'<label class="f"><span>蓝牙设备名</span><input id="caller-bt" value="'+esc(L.cl.btName||"")+'" placeholder="蓝牙叫号器名称"></label></div>'
   +'<div class="hint">叫号机真机未测：设置可保存，测试叫号走系统语音；接真机验证后才算真连通。</div>' 
   +devRange("caller-volume","音量",L.cl.volume)
   +devSel("caller-voice","语音",["小助手"],L.cl.voice)
   +devSel("caller-rate","语速",["慢","正常","快"],L.cl.rate)
   +devSel("caller-repeat","重复次数",["1次","2次","3次"],L.cl.repeat)
   +'<h3 style="margin-top:18px">取餐号显示</h3>'
   +devSwitch("caller-show-num","显示取餐号",L.cl.showNum)
   +devSwitch("caller-show-table","显示桌号",L.cl.showTable)
   +devSwitch("caller-show-dish","显示菜品",L.cl.showDish)
   +'<div class="grid2"><label class="f"><span>叫号前缀</span><input id="caller-prefix" value="'+esc(L.cl.prefix)+'"></label>'
   +'<label class="f"><span>叫号后缀</span><input id="caller-suffix" value="'+esc(L.cl.suffix)+'"></label></div>'
   +'<h3 style="margin-top:18px">扫码叫号</h3>'
   +devSwitch("caller-scan-qr","扫制作单二维码自动叫号（读客户信息在系统设置→语音播报里设）",voiceCallCfg().on)
   +'<div class="row"><button class="btn teal big" data-act="call-scan-open">📷 扫制作单叫号</button></div>'
   +devIface("caller")
   +'<button class="btn pri big" data-act="dev-save" data-k="caller">保存叫号器设置</button></div>'
   +'<div class="card"><h3>取餐号预览 <span class="badge '+(L.cl.on&&callerVerified()?"b-free":L.cl.on?"b-busy":"b-off")+'">'+(L.cl.on&&callerVerified()?"已连接":L.cl.on?"未验证连接":"未连接")+"</span></h3>"
   +'<div class="receipt" style="max-width:none;text-align:center">'
   +(L.cl.showNum?'<div class="callnum" style="font-size:64px">'+L.clNum+" 号</div>":"")
   +(L.cl.showTable?'<div style="font-size:19px;margin-top:6px">'+esc((S.tables[0]||{}).name||"")+"</div>":"")
   +(L.cl.showDish&&S.dishes[0]?'<div style="font-size:19px;margin-top:6px">'+esc(S.dishes[0].name)+"</div>":"")
   +'<div style="font-size:22px;font-weight:700;margin-top:14px">'+esc(L.cl.prefix+L.clNum+L.cl.suffix)+"</div></div>"
   +'<div class="info-grid" style="margin-top:14px"><div><div class="l">连接状态</div><div class="v">'
   +(L.cl.on&&callerVerified()?"已连接":L.cl.on?"已保存设置· 系统语音":"未连接 · 系统语音")+'</div></div><div><div class="l">连接方式</div><div class="v">'+esc(L.cl.conn)
   +'</div></div><div><div class="l">音量</div><div class="v">'+L.cl.volume+"</div></div></div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="caller">测试叫号</button></div>'
   +devResult("caller")+"</div></div>"))}
}
function __fsc711(L){
L.d=(ensureDevices());
if(!DEV_CATS.some(function(c){return c[1].some(function(x){
   return x[0]===deviceTab})}))deviceTab="printer";
L.h=('<div class="row" style="margin-bottom:12px"><div class="sec-title" style="margin:0"><b>设备</b></div><span class="grow"></span>'+bulkBtn("device")+'</div>'
  +'<div class="mod-layout">'+catRailHtml("device",DEV_CATS,deviceTab,"dev-tab")
  +'<div class="mod-main">'+openTabsHtml("device",deviceTab,"dev-tab"));
if(deviceTab==="printer")return {__r:1,v:(devPage(L.h,
  '<div class="card"><h3>一键装驱动</h3><p class="muted">选品牌装官网驱动 · 装完测试打印</p><div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn big" data-act="driver-open" data-url="https://www.gprinter.net/tmqd/">佳博 GP</button><button class="btn big pri" data-act="driver-run" data-v="xprinter-80">芯烨80 安装驱动（内置）</button><button class="btn big pri" data-act="driver-run" data-v="xprinter-58">芯烨58 安装驱动（内置）</button><button class="btn big" data-act="driver-open" data-url="https://www.hprt.com">汉印 HPRT</button><button class="btn big" data-act="driver-open" data-url="https://www.epson.com.cn">爱普生</button><button class="btn big" data-act="driver-open" data-url="https://www.canon.com.cn">佳能</button><button class="btn big" data-act="driver-open" data-url="https://www.brother.cn">兄弟</button><button class="btn big" data-act="driver-open" data-url="https://www.deli.com.cn">得力</button><button class="btn big" data-act="driver-open" data-url="https://www.sunmi.com">商米 SUNMI</button><button class="btn big" data-act="driver-open" data-url="https://www.dingjian.com">顶尖</button><button class="btn big" data-act="driver-open" data-url="https://www.tscprinters.com">TSC</button></div><button class="btn pri big" style="width:100%;margin-top:12px;font-size:20px;padding:16px" data-act="driver-universal">万能驱动预装（不用联网）</button><p class="muted">不知道品牌就用万能驱动：下载安装后点一键检测，自动识别打印机装驱动。</p></div>'
  +'<div class="card"><h3>打印机</h3>'
  +'<p class="muted">打印设置在打印模块</p>'
  +'<button class="btn pri big" data-act="go" data-v="printers">进入打印模块</button></div>'))}
if(deviceTab==="netmon")return {__r:1,v:(devPage(L.h,
  '<div class="card"><h3>网络监控</h3>'
  +'<p class="muted">网络设备在网络监控模块</p>'
  +'<button class="btn pri big" data-act="go" data-v="monitor">进入网络监控</button></div>'))}
if(deviceTab==="scale")return {__r:1,v:(devPage(L.h,vScale()))}
if(NEW_DEV[deviceTab])return {__r:1,v:(devPage(L.h,vNewDev(deviceTab)))}
if(deviceTab==="drawer"){
  L.w=(L.d.drawer);
  return {__r:1,v:(devPage(L.h,'<div class="cols"><div class="card"><h3>钱箱设置</h3>'
   +devSwitch("drawer-on","启用钱箱",L.w.on)
   +devSel("drawer-conn","连接方式",["打印机驱动","RJ11","USB","串口"],L.w.conn)
   +devSwitch("drawer-cash","现金结账自动开箱",L.w.cash)
   +devSwitch("drawer-change","找零时开箱",L.w.change)
   +devSwitch("drawer-manual","允许手动开箱",L.w.manual)
   +devIface("drawer")
   +'<button class="btn pri big" data-act="dev-save" data-k="drawer">保存钱箱设置</button></div>'
   +'<div class="card"><h3>钱箱测试</h3><div class="row">'
   +'<button class="btn teal big" data-act="dev-test" data-k="drawer">测试开箱</button></div>'
   +devResult("drawer")+"</div></div>"))}}
if(deviceTab==="scanner"){
  L.sc=(L.d.scanner);
  return {__r:1,v:(devPage(L.h,'<div class="cols"><div class="card"><h3>扫码枪设置</h3>'
   +devSwitch("scanner-on","启用扫码枪",L.sc.on)
   +devSel("scanner-conn","连接方式",["USB","蓝牙","2.4G无线","串口"],L.sc.conn)
   +devSel("scanner-mode","工作模式",["键盘模式","串口模式"],L.sc.mode)
   +devSwitch("scanner-enter","扫码后自动回车",L.sc.enter)
   +devIface("scanner")
   +'<button class="btn pri big" data-act="dev-save" data-k="scanner">保存扫码枪设置</button></div>'
   +'<div class="card"><h3>扫码测试</h3>'
   +'<label class="f"><span>条码 / 二维码内容</span><input id="scanner-code" placeholder="扫码或输入"></label>'
   +'<div class="row"><button class="btn teal big" data-act="dev-test" data-k="scanner">测试扫码</button></div>'
   +devResult("scanner")+"</div></div>"))}}
if(deviceTab==="display"){
  L.dp=(L.d.display);
  return {__r:1,v:(devPage(L.h,'<div class="cols"><div class="card"><h3>客显设置</h3>'
   +devSwitch("display-on","启用客显",L.dp.on)
   +devSel("display-type","客显类型",["VFD客显","LED客显","LCD双屏"],L.dp.type)
   +devSel("display-conn","连接方式",["USB","串口","HDMI双屏"],L.dp.conn)
   +devSwitch("display-amt","显示应收金额",L.dp.amt)
   +devSwitch("display-change","显示找零",L.dp.change)
   +devSwitch("display-welcome-on","显示欢迎语",L.dp.welcomeOn)
   +'<label class="f"><span>欢迎语</span><input id="display-welcome" value="'+esc(L.dp.welcome)+'"></label>'
   +devIface("display")
   +'<button class="btn pri big" data-act="dev-save" data-k="display">保存客显设置</button></div>'
   +'<div class="card"><h3>客显预览</h3>'
   +'<div class="receipt" style="max-width:none;text-align:center"><div class="rc-name" style="font-size:20px">'
   +esc(L.dp.welcomeOn?L.dp.welcome:S.store.name)+'</div>'
   +'<div class="callnum" style="font-size:44px;margin-top:10px">'+(L.dp.amt?"128.00":"—")+"</div>"
   +(L.dp.change?'<div class="muted">找零 0.00</div>':"")+"</div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="display">测试显示</button></div>'
   +devResult("display")+"</div></div>"))}}
if(deviceTab==="card"){
  L.cd=(L.d.card);
  return {__r:1,v:(devPage(L.h,'<div class="cols"><div class="card"><h3>读卡器设置</h3>'
   +devSwitch("card-on","启用读卡器",L.cd.on)
   +devSel("card-type","读卡器类型",["会员卡读卡器","IC卡读卡器","ID卡读卡器","NFC读卡器"],L.cd.type)
   +devSel("card-conn","连接方式",["USB","蓝牙","串口"],L.cd.conn)
   +devSwitch("card-auto","刷卡自动查会员",L.cd.auto)
   +devIface("card")
   +'<button class="btn pri big" data-act="dev-save" data-k="card">保存读卡器设置</button></div>'
   +'<div class="card"><h3>读卡测试</h3><div class="row">'
   +'<button class="btn teal big" data-act="dev-test" data-k="card">测试读卡</button></div>'
   +devResult("card")+"</div></div>"))}}
}
function __fsc712(L){
if(deviceTab==="bigscreen"){var __fshs705=[__fsc702,__fsc703],__fso704=null;for(var __fsi706=0;__fsi706<__fshs705.length;__fsi706++){__fso704=__fshs705[__fsi706](L);if(__fso704)break}if(__fso704){if(__fso704.__r)return __fso704;}}
if(deviceTab==="caller"){var __fshs709=[__fsc707],__fso708=null;for(var __fsi710=0;__fsi710<__fshs709.length;__fsi710++){__fso708=__fshs709[__fsi710](L);if(__fso708)break}if(__fso708){if(__fso708.__r)return __fso708;}}
L.pb=(L.d.paybox);
return {__r:1,v:(devPage(L.h,'<div class="cols"><div class="card"><h3>支付盒设置</h3>'
  +devSwitch("paybox-on","启用支付盒",L.pb.on)
  +devSel("paybox-brand","支付盒品牌",["微信支付盒","支付宝蜻蜓","银联支付盒","拉卡拉","收钱吧","扫呗"],L.pb.brand)
  +devSel("paybox-conn","连接方式",["USB","蓝牙","网口","WiFi"],L.pb.conn)
  +'<label class="f"><span>设备号</span><input id="paybox-no" value="'+esc(L.pb.no)+'" placeholder="设备号"></label>'
  +devSwitch("paybox-wx","微信支付",L.pb.wx)
  +devSwitch("paybox-ali","支付宝",L.pb.ali)
  +devSwitch("paybox-union","银联云闪付",L.pb.union)
  +devIface("paybox")
   +'<button class="btn pri big" data-act="dev-save" data-k="paybox">保存支付盒设置</button></div>'
  +'<div class="card"><h3>收款测试</h3>'
  +'<label class="f"><span>测试金额（元）</span><input id="paybox-amt" type="number" min="0.01" step="0.01" value="1.00"></label>'
  +'<div class="row"><button class="btn teal big" data-act="dev-test" data-k="paybox">测试收款</button>'
  +(devTest.payboxState==="waiting"?'<button class="btn pri big" data-act="dev-test" data-k="paybox-ok">模拟支付成功</button>':"")
  +"</div>"+devResult("paybox")+"</div></div>"))}
}
function vDevices(){var L={__this:this,__args:arguments};var __hs=[__fsc711,__fsc712];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
