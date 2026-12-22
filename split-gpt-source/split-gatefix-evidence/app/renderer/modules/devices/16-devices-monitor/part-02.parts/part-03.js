 h+='<div class="card" id="apCard" style="margin-top:18px"><h3>AP网络情况（'
  +S.apDevices.length+' 台 · 在线 '+apOn+' · 离线 '
  +(S.apDevices.length-apOn)+'）</h3>'
  +'<div class="ap-sum">'
  +'<span>总下行速率（手填） <b>'+apSum("rateDown")+' Mbps</b></span>'
  +'<span>总上行速率（手填） <b>'+apSum("rateUp")+' Mbps</b></span>'
  +'<span>总带宽（手填） <b>'+apSum("bandwidth")+' Mbps</b></span>'
  +'<span>平均延迟（实测） <b>'+(apLat.length?Math.round(apLat.reduce(
     function(t,a){return t+apNum(a.latency)},0)/apLat.length)+" ms":"还没实测")+'</b></span>'
  +'<span>平均丢包（实测） <b>'+(apLoss.length?(apLoss.reduce(
     function(t,a){return t+apNum(a.loss)},0)/apLoss.length).toFixed(1)+"%":"还没实测")+'</b></span>'
  +'<span>带机数（手填） <b>'+apSum("clients")+' 台</b></span>'
  +'<span>总带机量（手填） <b>'+apSum("clients")+' / '+apSum("maxClients")+' 台'
  +(apSum("maxClients")>0?"（负载 "
    +Math.round(apSum("clients")/apSum("maxClients")*100)+"%）":"")+'</b></span>'
  +'<span>今日总流量（手填） <b>'+(apSum("trafficDown")+apSum("trafficUp")).toFixed(2)
  +' GB</b></span></div>'
  +'<div class="cols">'
  +'<label class="f"><span>AP名称</span><input id="ap-name" value="'+apVal("name")
  +'" placeholder="如 大厅AP"></label>'
  +'<label class="f"><span>品牌</span><select id="ap-brand">'
  +["TP-LINK","华为","H3C","锐捷","小米","其他"].map(function(b){
    return "<option "+(apEdit&&apEdit.brand===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>位置</span><input id="ap-place" value="'+apVal("place")
  +'" placeholder="大厅 / 包间 / 后厨"></label>'
  +'<label class="f"><span>IP地址</span><input id="ap-ip" value="'+apVal("ip")
  +'" placeholder="192.168.1.2"></label>'
  +'<label class="f"><span>频段</span><select id="ap-band">'
  +["双频","5G","2.4G"].map(function(b){
    return "<option "+(apEdit&&apEdit.band===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>信道</span><input id="ap-channel" value="'+apVal("channel")
  +'" placeholder="如 36 / 149"></label>'
  +'<label class="f"><span>下行速率（Mbps，手填）</span><input id="ap-rate-down" type="number" min="0" value="'
  +apVal("rateDown")+'" placeholder="866"></label>'
  +'<label class="f"><span>上行速率（Mbps，手填）</span><input id="ap-rate-up" type="number" min="0" value="'
  +apVal("rateUp")+'" placeholder="866"></label>'
  +'<label class="f"><span>带宽（Mbps，手填）</span><input id="ap-bandwidth" type="number" min="0" value="'
  +apVal("bandwidth")+'" placeholder="1000"></label>'
  +'<label class="f"><span>延迟（ms，实测）</span><input id="ap-latency" type="number" min="0" value="'
  +apVal("latency")+'" placeholder="点刷新实测"></label>'
  +'<label class="f"><span>丢包率（%，实测）</span><input id="ap-loss" type="number" min="0" max="100" value="'
  +apVal("loss")+'" placeholder="点刷新实测"></label>'
  +'<label class="f"><span>带机数（手填）</span><input id="ap-clients" type="number" min="0" value="'
  +apVal("clients")+'" placeholder="0"></label>'
  +'<label class="f"><span>带机量上限（台，手填）</span><input id="ap-max-clients" type="number" min="0" value="'
  +apVal("maxClients")+'" placeholder="如 64 / 128 / 256"></label>'
  +'<label class="f"><span>今日下行流量（GB，手填）</span><input id="ap-traffic-down" type="number" min="0" step="0.01" value="'
  +apVal("trafficDown")+'" placeholder="12.50"></label>'
  +'<label class="f"><span>今日上行流量（GB，手填）</span><input id="ap-traffic-up" type="number" min="0" step="0.01" value="'
  +apVal("trafficUp")+'" placeholder="3.20"></label>'
  +'<label class="f"><span>信号强度（%，手填）</span><input id="ap-signal" type="number" min="0" max="100" value="'
  +apVal("signal")+'" placeholder="85"></label>'
  +'<label class="f"><span>MAC地址</span><input id="ap-mac" value="'+apVal("mac")
  +'" placeholder="如 AA:BB:CC:DD:EE:FF"></label>'
  +'<label class="f"><span>发射功率</span><select id="ap-power">'
  +["自动","高","中","低"].map(function(p){
    return "<option "+(apEdit&&apEdit.power===p?"selected":"")+">"+p+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>店面SSID（绑店面网段VLAN10）</span><input id="ap-ssid-store" value="'
  +apVal("ssidStore")+'" placeholder="如 店面网络"></label>'
  +'<label class="f"><span>客人SSID（绑客人网段VLAN20）</span><input id="ap-ssid-guest" value="'
  +apVal("ssidGuest")+'" placeholder="如 客人WiFi"></label>'
  +'<label class="f"><span>漫游设置</span><select id="ap-roam">'
  +["开启漫游","关闭漫游"].map(function(p){
    return "<option "+(apEdit&&apEdit.roam===p?"selected":"")+">"+p+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>漫游切换信号阈值（dBm）</span><input id="ap-roam-db" type="number" value="'
  +apVal("roamDb")+'" placeholder="-70"></label></div>'
  +'<p class="muted">SSID绑定：店面SSID绑店面网段（VLAN10）、客人SSID绑客人网段（VLAN20）并开访客隔离，在AP控制器里照此设置；漫游开启后手机在AP之间自动切换不断线，阈值一般 -70dBm。</p>'
  +'<div class="row"><button class="btn pri big" data-act="ap-add">'
  +(apEdit?"保存AP修改":"添加AP")+'</button>'
  +(apEdit?'<button class="btn big" data-act="ap-edit-cancel">取消编辑</button>':"")
  +'<button class="btn big" data-act="ap-refresh">刷新网络情况</button></div>'
  +(S.apDevices.length?S.apDevices.map(function(a){
     var sig=Math.max(0,Math.min(100,a.signal||0));
     var bars=sig>=75?"▂▄▆█":sig>=50?"▂▄▆":sig>=25?"▂▄":"▂";
     var on=a.status==="online";
     var bw=apNum(a.bandwidth),rd=apNum(a.rateDown);
     var usePct=bw>0?Math.min(100,Math.round(rd/bw*100)):0;
     var maxC=apNum(a.maxClients),cli=apNum(a.clients);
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
      +tile("下行速率",on?apRate(a.rateDown):"—",apRateSub(a.rateDown))
      +tile("上行速率",on?apRate(a.rateUp):"—",apRateSub(a.rateUp))
      +tile("带宽",apRate(a.bandwidth),
        bw>0?"下行占用 "+usePct+"%":"")
      +tile("延迟",on&&a.latency!==null&&a.latency!==undefined&&a.latency!==""
        ?apNum(a.latency)+' <small>ms</small>':"—","",
        on&&apNum(a.latency)>100)
      +tile("丢包率",a.loss!==null&&a.loss!==undefined&&a.loss!==""
        ?apNum(a.loss)+' <small>%</small>':"—","",apNum(a.loss)>5)
      +tile("带机量",on?cli+(maxC>0?" / "+maxC:"")+' <small>台</small>':"—",
        maxC>0?"负载 "+loadPct+"%"+(loadPct>100?" · 已超上限":
          loadPct>=80?" · 接近上限":" · 还能带 "+(maxC-cli)+" 台"):"填带机量上限看负载",
        maxC>0&&loadPct>=90)
      +tile("今日下行流量",apTraffic(a.trafficDown),"")
      +tile("今日上行流量",apTraffic(a.trafficUp),
        "今日共 "+(apNum(a.trafficDown)+apNum(a.trafficUp)).toFixed(2)+" GB")
      +'</div>'
      +(bw>0?'<div class="muted" style="margin-top:9px;font-size:12.5px">带宽占用 '
        +usePct+'%</div><div class="ap-bar"><i style="width:'+usePct+'%"></i></div>':"")
      +(maxC>0?'<div class="muted" style="margin-top:9px;font-size:12.5px">带机负载 '
        +cli+" / "+maxC+" 台 · "+loadPct+'%</div>'
        +'<div class="ap-bar"><i style="width:'+Math.min(100,loadPct)+'%'
        +(loadPct>=90?";background:#c0392b":"")+'"></i></div>':"")
      +'</div>'}).join("")
   :'<p class="muted">暂无AP，上面添加后这里看每个AP的速率、带宽、延迟、丢包、在线设备和流量。</p>')
  +'<p class="muted">在线、延迟、丢包点「刷新网络情况 / 测试」按 IP 实测；'
  +'速率、带宽、带机数、流量、信号是手填（AP 控制器未对接，不冒充实测）。'
  +(location.protocol==="https:"
    ?"当前 https 页面被浏览器拦截，测不了局域网 AP，不会把 AP 标成离线；用本地版测或电脑 连通测试 AP 的 IP。"
    :"")+'</p></div>';
 h+=dvrHtml();
 return h}
function devPage(h,body){return h+body+"</div></div>"}
function vDevices(){
 var d=ensureDevices();
 if(!DEV_CATS.some(function(c){return c[1].some(function(x){
   return x[0]===deviceTab})}))deviceTab="printer";
 var h='<div class="row" style="margin-bottom:12px"><div class="sec-title" style="margin:0"><b>设备</b></div><span class="grow"></span>'+bulkBtn("device")+'</div>'
  +'<div class="mod-layout">'+catRailHtml("device",DEV_CATS,deviceTab,"dev-tab")
  +'<div class="mod-main">'+openTabsHtml("device",deviceTab,"dev-tab");
 if(deviceTab==="printer")return devPage(h,
  '<div class="card"><h3>一键装驱动</h3><p class="muted">选品牌装官网驱动 · 装完测试打印</p><div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn big" data-act="driver-open" data-url="https://www.gprinter.net/tmqd/">佳博 GP</button><button class="btn big pri" data-act="driver-run" data-v="xprinter-80">芯烨80 安装驱动（内置）</button><button class="btn big pri" data-act="driver-run" data-v="xprinter-58">芯烨58 安装驱动（内置）</button><button class="btn big" data-act="driver-open" data-url="https://www.hprt.com">汉印 HPRT</button><button class="btn big" data-act="driver-open" data-url="https://www.epson.com.cn">爱普生</button><button class="btn big" data-act="driver-open" data-url="https://www.canon.com.cn">佳能</button><button class="btn big" data-act="driver-open" data-url="https://www.brother.cn">兄弟</button><button class="btn big" data-act="driver-open" data-url="https://www.deli.com.cn">得力</button><button class="btn big" data-act="driver-open" data-url="https://www.sunmi.com">商米 SUNMI</button><button class="btn big" data-act="driver-open" data-url="https://www.dingjian.com">顶尖</button><button class="btn big" data-act="driver-open" data-url="https://www.tscprinters.com">TSC</button></div><button class="btn pri big" style="width:100%;margin-top:12px;font-size:20px;padding:16px" data-act="driver-universal">万能驱动预装（不用联网）</button><p class="muted">不知道品牌就用万能驱动：下载安装后点一键检测，自动识别打印机装驱动。</p></div>'
  +'<div class="card"><h3>打印机</h3>'
  +'<p class="muted">打印设置在打印模块</p>'
  +'<button class="btn pri big" data-act="go" data-v="printers">进入打印模块</button></div>');
 if(deviceTab==="netmon")return devPage(h,
  '<div class="card"><h3>网络监控</h3>'
  +'<p class="muted">网络设备在网络监控模块</p>'
  +'<button class="btn pri big" data-act="go" data-v="monitor">进入网络监控</button></div>');
 if(deviceTab==="scale")return devPage(h,vScale());
 if(NEW_DEV[deviceTab])return devPage(h,vNewDev(deviceTab));
 if(deviceTab==="drawer"){
  var w=d.drawer;
  return devPage(h,'<div class="cols"><div class="card"><h3>钱箱设置</h3>'
   +devSwitch("drawer-on","启用钱箱",w.on)
   +devSel("drawer-conn","连接方式",["打印机驱动","RJ11","USB","串口"],w.conn)
   +devSwitch("drawer-cash","现金结账自动开箱",w.cash)
   +devSwitch("drawer-change","找零时开箱",w.change)
   +devSwitch("drawer-manual","允许手动开箱",w.manual)
   +devIface("drawer")
   +'<button class="btn pri big" data-act="dev-save" data-k="drawer">保存钱箱设置</button></div>'
   +'<div class="card"><h3>钱箱测试</h3><div class="row">'
   +'<button class="btn teal big" data-act="dev-test" data-k="drawer">测试开箱</button></div>'
   +devResult("drawer")+"</div></div>")}
 if(deviceTab==="scanner"){
  var sc=d.scanner;
  return devPage(h,'<div class="cols"><div class="card"><h3>扫码枪设置</h3>'
   +devSwitch("scanner-on","启用扫码枪",sc.on)
   +devSel("scanner-conn","连接方式",["USB","蓝牙","2.4G无线","串口"],sc.conn)
   +devSel("scanner-mode","工作模式",["键盘模式","串口模式"],sc.mode)
   +devSwitch("scanner-enter","扫码后自动回车",sc.enter)
   +devIface("scanner")
   +'<button class="btn pri big" data-act="dev-save" data-k="scanner">保存扫码枪设置</button></div>'
   +'<div class="card"><h3>扫码测试</h3>'
   +'<label class="f"><span>条码 / 二维码内容</span><input id="scanner-code" placeholder="扫码或输入"></label>'
   +'<div class="row"><button class="btn teal big" data-act="dev-test" data-k="scanner">测试扫码</button></div>'
   +devResult("scanner")+"</div></div>")}
 if(deviceTab==="display"){
  var dp=d.display;
  return devPage(h,'<div class="cols"><div class="card"><h3>客显设置</h3>'
   +devSwitch("display-on","启用客显",dp.on)
   +devSel("display-type","客显类型",["VFD客显","LED客显","LCD双屏"],dp.type)
   +devSel("display-conn","连接方式",["USB","串口","HDMI双屏"],dp.conn)
   +devSwitch("display-amt","显示应收金额",dp.amt)
   +devSwitch("display-change","显示找零",dp.change)
   +devSwitch("display-welcome-on","显示欢迎语",dp.welcomeOn)
   +'<label class="f"><span>欢迎语</span><input id="display-welcome" value="'+esc(dp.welcome)+'"></label>'
   +devIface("display")
   +'<button class="btn pri big" data-act="dev-save" data-k="display">保存客显设置</button></div>'
   +'<div class="card"><h3>客显预览</h3>'
   +'<div class="receipt" style="max-width:none;text-align:center"><div class="rc-name" style="font-size:20px">'
   +esc(dp.welcomeOn?dp.welcome:S.store.name)+'</div>'
   +'<div class="callnum" style="font-size:44px;margin-top:10px">'+(dp.amt?"128.00":"—")+"</div>"
   +(dp.change?'<div class="muted">找零 0.00</div>':"")+"</div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="display">测试显示</button></div>'
   +devResult("display")+"</div></div>")}
 if(deviceTab==="card"){
  var cd=d.card;
  return devPage(h,'<div class="cols"><div class="card"><h3>读卡器设置</h3>'
   +devSwitch("card-on","启用读卡器",cd.on)
   +devSel("card-type","读卡器类型",["会员卡读卡器","IC卡读卡器","ID卡读卡器","NFC读卡器"],cd.type)
   +devSel("card-conn","连接方式",["USB","蓝牙","串口"],cd.conn)
   +devSwitch("card-auto","刷卡自动查会员",cd.auto)
   +devIface("card")
   +'<button class="btn pri big" data-act="dev-save" data-k="card">保存读卡器设置</button></div>'
   +'<div class="card"><h3>读卡测试</h3><div class="row">'
   +'<button class="btn teal big" data-act="dev-test" data-k="card">测试读卡</button></div>'
   +devResult("card")+"</div></div>")}
 if(deviceTab==="bigscreen"){
  var bs=d.bigscreen;
  var bsTheme={"黑金":["#141519","#f3e9d2","#e3c98f"],"深色":["#101828","#eef2f7","#7dd3fc"],
   "浅色":["#f7f4ec","#26241f","#a97c3f"],"红色":["#7c130d","#fff3e0","#ffd166"]}[bs.theme]
   ||["#141519","#f3e9d2","#e3c98f"];
  var bsFont={"小":15,"中":18,"大":22,"特大":27}[bs.font]||22,bsBody="";
  if(bs.content==="叫号"){
   var cq=S.queue.filter(function(q){return q.status==="called"});
   var wq2=S.queue.filter(function(q){return q.status==="waiting"});
   var cnum=cq.length?cq[cq.length-1].num:(wq2.length?wq2[0].num:1);
   bsBody='<div style="text-align:center;margin-top:10px"><div style="font-size:'+bsFont+'px;opacity:.75">正在叫号</div>'
    +'<div style="font-size:'+Math.round(bsFont*2.6)+'px;font-weight:800;color:'+bsTheme[2]
    +';line-height:1.15">'+cnum+' 号</div></div>'}
  else if(bs.content==="菜单"){
   bsBody=S.dishes.slice(0,6).map(function(x){
    return '<div style="display:flex;justify-content:space-between;gap:14px;padding:5px 0;font-size:'
     +bsFont+'px"><span>'+esc(x.name)+'</span><b style="color:'+bsTheme[2]+'">'+money(x.price)+"</b></div>"}).join("")}
  else if(bs.content==="等位"||bs.content==="排队"){
   var wn=(S.waitCall||[]).filter(function(q){return q.status==="waiting"}).length;
   bsBody='<div style="text-align:center;margin-top:10px"><div style="font-size:'+bsFont+'px;opacity:.75">等候桌数</div>'
    +'<div style="font-size:'+Math.round(bsFont*2.6)+'px;font-weight:800;color:'+bsTheme[2]
    +';line-height:1.15">'+wn+' 桌</div></div>'}
  else if(bs.content==="营业数据"){
   var tb2=S.bills.filter(function(b){return billBizDate(b)===today()&&!b.voided});
   bsBody='<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;font-size:'+bsFont
    +'px"><span>今日单数</span><b style="color:'+bsTheme[2]+'">'+tb2.length+' 单</b></div>'
    +'<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;font-size:'+bsFont
    +'px"><span>今日营业额</span><b style="color:'+bsTheme[2]+'">'
    +money(tb2.reduce(function(s2,b){return s2+billGross(b)},0))+"</b></div>"}
  else{
   var bsItems=[];
   S.tables.forEach(function(t){(t.order||[]).forEach(function(i){
    if(i.status==="sent"&&!isTablewareItem(i))bsItems.push([t.name,i])})});
   bsBody=bsItems.length?bsItems.slice(0,8).map(function(x){
    return '<div style="display:flex;justify-content:space-between;gap:14px;padding:5px 0;font-size:'
     +bsFont+'px"><span>'+esc(x[0])+" · "+esc(x[1].name)+" ×"+x[1].qty
     +'</span><b style="color:'+bsTheme[2]+'">待制作</b></div>'}).join("")
    :'<div style="text-align:center;margin-top:10px;font-size:'+bsFont+'px;opacity:.75">暂无待制作后厨单</div>'}
  return devPage(h,'<div class="cols"><div class="card"><h3>显示大屏设置</h3>'
   +devSwitch("bigscreen-on","启用显示大屏",bs.on)
   +devSel("bigscreen-mode","大屏类型",["后厨大屏","叫号大屏","菜单大屏"],bs.mode)
   +devSel("bigscreen-conn","连接方式",["HDMI","网络IP","投屏"],bs.conn)
   +devSel("bigscreen-res","分辨率",["1280×720","1920×1080","2560×1440","3840×2160","1080×1920"],bs.res)
   +devSel("bigscreen-orient","横竖屏",["横屏","竖屏"],bs.orient)
   +devSel("bigscreen-content","显示内容",["后厨单","叫号","菜单","等位","营业数据"],bs.content)
   +devSel("bigscreen-font","字体大小",["小","中","大","特大"],bs.font)
   +devSel("bigscreen-theme","主题",["黑金","深色","浅色","红色"],bs.theme)
   +'<label class="f"><span>轮播间隔（秒）</span><input id="bigscreen-interval" type="number" min="3" max="120" step="1" value="'+bs.interval+'"></label>'
   +devRange("bigscreen-brightness","亮度",bs.brightness)
   +devRange("bigscreen-volume","音量",bs.volume)
   +devSwitch("bigscreen-auto","自动开关机",bs.autoOn)
   +'<div class="grid2"><label class="f"><span>开机时间</span><input id="bigscreen-on-time" type="time" value="'+esc(bs.onTime)+'"></label>'
   +'<label class="f"><span>关机时间</span><input id="bigscreen-off-time" type="time" value="'+esc(bs.offTime)+'"></label></div>'
   +devSwitch("bigscreen-reconnect","断线重连",bs.reconnect)
   +devIface("bigscreen")
   +'<button class="btn pri big" data-act="dev-save" data-k="bigscreen">保存显示大屏设置</button></div>'
   +'<div class="card"><h3>大屏预览 <span class="badge '+(bs.on?"b-free":"b-off")+'">'+(bs.on?"已启用":"未启用")+"</span></h3>"
   +'<div style="background:'+bsTheme[0]+";color:"+bsTheme[1]+';border-radius:14px;padding:18px 20px;overflow:hidden;filter:brightness('
   +(0.45+bs.brightness/100*0.55).toFixed(2)+");"
   +(bs.orient==="竖屏"?"max-width:280px;margin:0 auto;aspect-ratio:9/16":"aspect-ratio:16/9;min-height:220px")+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-bottom:1px solid '
   +bsTheme[2]+'55;padding-bottom:8px;margin-bottom:8px"><b style="font-size:'+(bsFont+5)+'px">'
   +esc(S.store.name)+'</b><span style="font-size:'+Math.max(13,bsFont-4)+"px;color:"+bsTheme[2]+'">'
   +esc(bs.mode)+"</span></div>"+bsBody+"</div>"
   +'<div class="info-grid" style="margin-top:14px"><div><div class="l">连接状态</div><div class="v">'
   +(bs.on?"已启用":"未启用")+'</div></div><div><div class="l">连接方式</div><div class="v">'
   +esc(bs.conn)+(bs.conn==="网络IP"&&bs.ip?" · "+esc(bs.ip):"")
   +'</div></div><div><div class="l">分辨率</div><div class="v">'+esc(bs.res)+" · "+esc(bs.orient)+"</div></div></div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="bigscreen">测试显示</button></div>'
   +devResult("bigscreen")+"</div></div>")}
 if(deviceTab==="caller"){
  var cl=d.caller;
  var cq2=S.queue.filter(function(q){return q.status==="called"});
  var wq3=S.queue.filter(function(q){return q.status==="waiting"});
  var clNum=cq2.length?cq2[cq2.length-1].num:(wq3.length?wq3[0].num:1);
  return devPage(h,'<div class="cols"><div class="card"><h3>叫号器设置</h3>'
   +devSwitch("caller-on","启用叫号器",cl.on)
   +devSel("caller-conn","连接方式（接口）",["网口","USB","串口","蓝牙","WiFi","3.5mm音频"],cl.conn)
   +'<div class="grid2"><label class="f"><span>网口/WiFi IP</span><input id="caller-ip" value="'+esc(cl.ip||"")+'" placeholder="如 192.168.1.50"></label>'
   +'<label class="f"><span>端口</span><input id="caller-port" value="'+esc(cl.port||"9100")+'" placeholder="如 9100"></label></div>'
   +devSel("caller-com","串口号",["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8","COM9","COM10"],cl.com||"COM1")
   +devSel("caller-baud","波特率",["9600","19200","38400","57600","115200"],cl.baud||"9600")
   +'<div class="grid2"><label class="f"><span>USB设备名</span><input id="caller-usb" value="'+esc(cl.usbName||"")+'" placeholder="USB叫号器名称"></label>'
   +'<label class="f"><span>蓝牙设备名</span><input id="caller-bt" value="'+esc(cl.btName||"")+'" placeholder="蓝牙叫号器名称"></label></div>'
   +'<div class="hint">叫号机真机未测：设置可保存，测试叫号走系统语音；接真机验证后才算真连通。</div>' 
   +devRange("caller-volume","音量",cl.volume)
   +devSel("caller-voice","语音",["小助手"],cl.voice)
   +devSel("caller-rate","语速",["慢","正常","快"],cl.rate)
   +devSel("caller-repeat","重复次数",["1次","2次","3次"],cl.repeat)
   +'<h3 style="margin-top:18px">取餐号显示</h3>'
   +devSwitch("caller-show-num","显示取餐号",cl.showNum)
   +devSwitch("caller-show-table","显示桌号",cl.showTable)
   +devSwitch("caller-show-dish","显示菜品",cl.showDish)
   +'<div class="grid2"><label class="f"><span>叫号前缀</span><input id="caller-prefix" value="'+esc(cl.prefix)+'"></label>'
   +'<label class="f"><span>叫号后缀</span><input id="caller-suffix" value="'+esc(cl.suffix)+'"></label></div>'
   +'<h3 style="margin-top:18px">扫码叫号</h3>'
   +devSwitch("caller-scan-qr","扫制作单二维码自动叫号（读客户信息在系统设置→语音播报里设）",voiceCallCfg().on)
   +'<div class="row"><button class="btn teal big" data-act="call-scan-open">📷 扫制作单叫号</button></div>'
   +devIface("caller")
   +'<button class="btn pri big" data-act="dev-save" data-k="caller">保存叫号器设置</button></div>'
   +'<div class="card"><h3>取餐号预览 <span class="badge '+(cl.on&&callerVerified()?"b-free":cl.on?"b-busy":"b-off")+'">'+(cl.on&&callerVerified()?"已连接":cl.on?"未验证连接":"未连接")+"</span></h3>"
   +'<div class="receipt" style="max-width:none;text-align:center">'
   +(cl.showNum?'<div class="callnum" style="font-size:64px">'+clNum+" 号</div>":"")
   +(cl.showTable?'<div style="font-size:19px;margin-top:6px">'+esc((S.tables[0]||{}).name||"")+"</div>":"")
   +(cl.showDish&&S.dishes[0]?'<div style="font-size:19px;margin-top:6px">'+esc(S.dishes[0].name)+"</div>":"")
   +'<div style="font-size:22px;font-weight:700;margin-top:14px">'+esc(cl.prefix+clNum+cl.suffix)+"</div></div>"
   +'<div class="info-grid" style="margin-top:14px"><div><div class="l">连接状态</div><div class="v">'
   +(cl.on&&callerVerified()?"已连接":cl.on?"已保存设置· 系统语音":"未连接 · 系统语音")+'</div></div><div><div class="l">连接方式</div><div class="v">'+esc(cl.conn)
   +'</div></div><div><div class="l">音量</div><div class="v">'+cl.volume+"</div></div></div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="caller">测试叫号</button></div>'
   +devResult("caller")+"</div></div>")}
 var pb=d.paybox;
 return devPage(h,'<div class="cols"><div class="card"><h3>支付盒设置</h3>'
  +devSwitch("paybox-on","启用支付盒",pb.on)
  +devSel("paybox-brand","支付盒品牌",["微信支付盒","支付宝蜻蜓","银联支付盒","拉卡拉","收钱吧","扫呗"],pb.brand)
  +devSel("paybox-conn","连接方式",["USB","蓝牙","网口","WiFi"],pb.conn)
  +'<label class="f"><span>设备号</span><input id="paybox-no" value="'+esc(pb.no)+'" placeholder="设备号"></label>'
  +devSwitch("paybox-wx","微信支付",pb.wx)
  +devSwitch("paybox-ali","支付宝",pb.ali)
  +devSwitch("paybox-union","银联云闪付",pb.union)
  +devIface("paybox")
   +'<button class="btn pri big" data-act="dev-save" data-k="paybox">保存支付盒设置</button></div>'
  +'<div class="card"><h3>收款测试</h3>'
  +'<label class="f"><span>测试金额（元）</span><input id="paybox-amt" type="number" min="0.01" step="0.01" value="1.00"></label>'
  +'<div class="row"><button class="btn teal big" data-act="dev-test" data-k="paybox">测试收款</button>'
  +(devTest.payboxState==="waiting"?'<button class="btn pri big" data-act="dev-test" data-k="paybox-ok">模拟支付成功</button>':"")
  +"</div>"+devResult("paybox")+"</div></div>")}
