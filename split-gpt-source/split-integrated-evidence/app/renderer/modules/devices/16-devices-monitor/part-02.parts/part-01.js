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
function vMonitor(){
 ensureCameras();
 var h='<div class="sec-title"><b>网络监控</b></div>'
  +'<div class="tile-bar" style="margin-bottom:14px">'
  +[["netWizardCard","设置向导"],["netStatusCard","网络状况·DNS·Ping"],
    ["netDevCard","接入设备"],["segCard","一键划分网段"],
    ["netPlanCard","VLAN·IP冲突"],["apCard","AP速率带机量"],
    ["dvrCard","摄像头/录像机"]]
   .map(function(x){return '<button class="btn big" data-act="wiz-jump" data-v="'
    +x[0]+'">'+x[1]+'</button>'}).join("")
  +'<button class="btn big" data-act="term-monitor">终端监控</button></div>';
 /* 设置向导：全部步骤都在模块里面 */
 var wizSteps=[
  ["一键划分网段","填企业路由器品牌（爱快/TP-LINK商用/华三/其它）、IP、账号密码，点一键自动划分：VLAN10店面192.168.10、VLAN20客人192.168.20、VLAN30监控192.168.30，DHCP、DNS、客人隔离防火墙一起下发；不支持或下发失败会明说原因并给手动步骤。AP的店面/客人SSID还要绑对应VLAN。","segCard","去一键划分网段"],
  ["AP与WiFi","每个AP添加进来，店面SSID绑店面VLAN、客人SSID绑客人VLAN并开访客隔离；填速率、带宽、带机量上限，下面每个AP的网络情况都能看到。","apCard","去添加AP"],
  ["自动设置DNS","点一键自动设置，测速选最快的DNS并保存；复制设置命令到电脑管理员终端执行，或把主/备DNS填到路由器DHCP里。","netStatusCard","去设置DNS"],
  ["接入设备","AP、打印机、点餐终端等设备自动汇总成店面接入设备列表，类型/IP/在线一目了然；其他设备手动添加，点一键检测全部在线。","netDevCard","去看接入设备"],
  ["IP冲突检测","点一键检测IP冲突，重复IP、店面设备跑到客人网段、固定IP落在DHCP池都会列出来；点自动避开，系统换空闲IP避开冲突。","netPlanCard","去检测IP冲突"],
  ["验收测试","一键连通测试网关和百度看延迟丢包，一键测试每个设备IP通不通，刷新AP网络情况看速率带宽延迟丢包带机负载，全绿就是通了。","netStatusCard","去一键连通测试验收"]];
 if(!Array.isArray(S.settings.netWizardDone))S.settings.netWizardDone=[];
 var wizStep=Math.min(window._wizStep||0,wizSteps.length-1);
 if(wizStep<0)wizStep=0;window._wizStep=wizStep;
 var wizDoneCount=wizSteps.filter(function(_,i){
  return S.settings.netWizardDone[i]}).length;
 h+='<div class="card" id="netWizardCard" style="margin-bottom:18px"><h3>网络监控设置向导（已完成 '
  +wizDoneCount+' / '+wizSteps.length+'）</h3>'
  +'<div class="row" style="margin-bottom:12px">'+wizSteps.map(function(s,i){
    return '<button class="btn'+(i===wizStep?" pri":"")
     +'" data-act="wiz-goto" data-v="'+i+'">'
     +(S.settings.netWizardDone[i]?"✓ ":"")+(i+1)+". "+s[0]+'</button>'}).join("")
  +'</div>'
  +'<b style="font-size:17px">第 '+(wizStep+1)+' 步：'+wizSteps[wizStep][0]+'</b>'
  +'<p style="margin:8px 0 14px">'+wizSteps[wizStep][1]+'</p>'
  +'<div class="row">'
  +(wizStep>0?'<button class="btn big" data-act="wiz-prev">上一步</button>':"")
  +'<button class="btn big" data-act="wiz-jump" data-v="'
  +wizSteps[wizStep][2]+'">'+wizSteps[wizStep][3]+'</button>'
  +'<button class="btn'+(S.settings.netWizardDone[wizStep]?"":" pri")
  +' big" data-act="wiz-done">'
  +(S.settings.netWizardDone[wizStep]?"✓ 已完成（点取消）":"这步完成了")+'</button>'
  +(wizStep<wizSteps.length-1
   ?'<button class="btn big" data-act="wiz-next">下一步</button>'
   :'<span class="muted">最后一步，验收全绿就设置完了。</span>')
  +'</div></div>';
 /* 网络状况：DNS 自动设置 / 无线有线 / 延迟 / 一键连通测试 / 一键测IP */
 if(!Array.isArray(S.apDevices))S.apDevices=[];
 var nc=navigator.connection||{};
 var connTypeMap={ethernet:"有线",wifi:"无线",cellular:"移动网络",
  wimax:"无线",bluetooth:"蓝牙"};
 var connType=connTypeMap[nc.type]||S.settings.netType||"未知";
 var netApOn=S.apDevices.filter(function(a){return a.status==="online"});
 var netApLat=netApOn.filter(function(a){
  return a.latency!==null&&a.latency!==undefined&&a.latency!==""});
 var wiredCams=S.cameras.filter(function(c){return c.ip}).length;
 var wiredPrinters=(S.printers||[]).filter(function(p){return p.ip}).length;
 var wiredAll=S.cameras.filter(function(c){return c.ip})
  .concat((S.printers||[]).filter(function(p){return p.ip}));
 var wiredOn=wiredAll.filter(function(d){return d.netStatus==="online"}).length;
 var wiredTested=wiredAll.filter(function(d){
  return d.netStatus==="online"||d.netStatus==="offline"}).length;
 var dns=curDns();
 var netTile=function(k,v,sub){
  return '<div class="ap-metric"><div class="k">'+k+'</div>'
   +'<div class="v">'+v+'</div>'
   +(sub?'<div class="s">'+sub+'</div>':"")+'</div>'};
 h+='<div class="card" id="netStatusCard" style="margin-top:18px"><h3>网络状况（实测）</h3>'
  +'<div class="ap-net">'
  +netTile("本机状态",navigator.onLine?"🟢 已联网":"🔴 离线",
    nc.effectiveType?"网络类型 "+esc(nc.effectiveType)+"（浏览器提供）":"")
  +netTile("连接方式",nc.type?esc(connType):"未提供",
    nc.type?"浏览器检测":"未检测")
  +netTile("下行速度",nc.downlink?nc.downlink+' <small>Mbps</small>':"未提供","浏览器估算")
  +netTile("网络延迟",nc.rtt!=null?nc.rtt+' <small>ms</small>':"未提供","浏览器估算")
  +netTile("无线AP（实测在线）",netApOn.length+" / "+S.apDevices.length+' <small>台</small>',
    S.apDevices.length?"带机数手填合计 "
     +netApOn.reduce(function(t,a){return t+(a.clients||0)},0)+" 台":"还没添加AP")
  +netTile("AP平均延迟（实测）",netApLat.length?Math.round(netApLat.reduce(
     function(t,a){return t+(parseFloat(a.latency)||0)},0)/netApLat.length)
     +' <small>ms</small>':"还没实测","点下面「刷新网络情况」实测")
  +netTile("有线设备（实测在线）",wiredOn+" / "+(wiredCams+wiredPrinters)+' <small>台</small>',
    "摄像头 "+wiredCams+" 路 · 打印机 "+wiredPrinters+" 台"
    +(wiredTested<wiredAll.length?" · 还有 "+(wiredAll.length-wiredTested)+" 台没测":""))
  +netTile("DNS设置值",esc(dns.name.replace("自动获取（DHCP）","自动获取")),
    (dns.primary?esc(dns.primary)
     +(dns.secondary?" / "+esc(dns.secondary):""):"路由器自动分配")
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
    return "<option "+(dns.name===p[0]?"selected":"")+">"+p[0]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>主DNS</span><input id="dns-primary" value="'
  +esc(dns.primary)+'" placeholder="223.5.5.5"></label>'
  +'<label class="f"><span>备DNS</span><input id="dns-secondary" value="'
  +esc(dns.secondary)+'" placeholder="223.6.6.6"></label></div>'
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
