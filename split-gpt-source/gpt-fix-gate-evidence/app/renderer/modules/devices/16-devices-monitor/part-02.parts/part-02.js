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
/* func-split: merged into earlier part */
/* func-split: merged into earlier part */
