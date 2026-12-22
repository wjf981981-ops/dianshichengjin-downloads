 /* 店面接入设备：总数 / 列表 / 类型 / IP / 在线 */
 if(!Array.isArray(S.netDevices))S.netDevices=[];
 var devRows=[];
 S.apDevices.forEach(function(a){devRows.push({name:a.name,type:"无线AP",
  ip:a.ip||"",online:a.status==="online"?true:a.status==="offline"?false:null,
  place:a.place||"",
  extra:"带机 "+(a.clients||0)+(a.maxClients?"/"+a.maxClients:"")+" 台"})});
 S.cameras.forEach(function(c){devRows.push({name:c.name||c.brand,
  type:"监控摄像头",ip:c.ip||"",
  online:c.netStatus==="online"?true:c.netStatus==="offline"?false:null,
  place:c.place||"",extra:c.brand||""})});
 (S.printers||[]).forEach(function(p){devRows.push({name:p.name,type:"打印机",
  ip:p.ip||"",  online:p.netStatus==="online"?true:p.netStatus==="offline"?false:null,
  place:"",extra:(p.kind||"")+(p.port?" · 端口"+p.port:"")})});
 ensureTerminals().forEach(function(t){devRows.push({
  name:t.person+"（"+(t.device||"终端")+"）",type:"点餐终端",
  ip:/^\d+\.\d+\.\d+\.\d+$/.test(t.ip||"")?t.ip:"",
  online:t.status!=="offline",place:t.area||"",
  extra:(t.role||"")+(t.network?" · "+t.network:"")})});
 S.netDevices.forEach(function(d){devRows.push({name:d.name,type:d.type||"其他设备",
  ip:d.ip||"",online:d.status==="online"?true:
   (d.status==="offline"?false:null),place:d.place||"",extra:"",
  manualId:d.id})});
 var devOn=devRows.filter(function(r){return r.online===true}).length;
 var devOff=devRows.filter(function(r){return r.online===false}).length;
 var devTypes=[];
 devRows.forEach(function(r){
  if(devTypes.indexOf(r.type)<0)devTypes.push(r.type)});
 var devFilter=window._netDevFilter||"全部";
 var devShown=devFilter==="全部"?devRows
  :devRows.filter(function(r){return r.type===devFilter});
 h+='<div class="card" id="netDevCard" style="margin-top:18px"><h3>店面接入设备（共 '
  +devRows.length+' 台 · 在线 '+devOn+' · 离线 '+devOff
  +(devRows.length-devOn-devOff>0?" · 未测 "+(devRows.length-devOn-devOff):"")
  +'）</h3>'
  +'<div class="ap-sum">'+devTypes.map(function(t){
    var list=devRows.filter(function(r){return r.type===t});
    return '<span>'+esc(t)+' <b>'+list.filter(function(r){
      return r.online===true}).length+' / '+list.length+' 在线</b></span>'}).join("")
  +'</div>'
  +'<div class="row">'+["全部"].concat(devTypes).map(function(t){
    return '<button class="btn'+(devFilter===t?" pri":"")
     +'" data-act="netdev-filter" data-v="'+esc(t)+'">'+esc(t)+'</button>'}).join("")
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="netdev-check-all">一键检测全部在线</button></div>'
  +(devShown.length?devShown.map(function(r){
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
 /* 一键自动划分网段（店面/客人/监控，真下发到企业路由器） */
 h+=segCardHtml();
 /* 客人 / 店面分网段 VLAN + IP冲突检测自动避开 */
 var plan=netPlan();
 var conflicts=ipConflictList();
 var planField=function(label,id,val,ph){
  return '<label class="f"><span>'+label+'</span><input id="'+id+'" value="'
   +esc(val)+'" placeholder="'+ph+'"></label>'};
 h+='<div class="card" id="netPlanCard" style="margin-top:18px">'
  +'<h3>客人 / 店面分网段（VLAN）</h3>'
  +'<div class="cols"><div>'
  +'<b>🏪 店面网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(plan.storeVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(plan.storeSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(plan.storeGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+plan.storeDhcpStart+'-.'+plan.storeDhcpEnd+'</b></span>'
  +'<span>SSID <b>'+esc(plan.storeSsid)+'</b></span></div>'
  +'<p class="muted">收银机、打印机、摄像头、AP、服务员手机都在这个网段，固定IP用 .11-.99。</p></div>'
  +'<div><b>🧑 客人网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(plan.guestVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(plan.guestSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(plan.guestGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+plan.guestDhcpStart+'-.'+plan.guestDhcpEnd+'</b></span>'
  +'<span>SSID <b>'+esc(plan.guestSsid)+'</b></span>'
  +'<span>访客隔离 <b>'+(plan.guestIsolation?"开":"关")+'</b></span></div>'
  +'<p class="muted">客人手机只在这个网段上网扫码，和店面设备隔开，互相摸不到。</p></div>'
  +'<div><b>📹 监控网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(plan.camVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(plan.camSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(plan.camGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+plan.camDhcpStart+'-.'+plan.camDhcpEnd+'</b></span></div>'
  +'<p class="muted">摄像头、硬盘录像机在这个网段，客人摸不到。</p></div></div>'
  +'<div class="cols" style="margin-top:8px">'
  +planField("店面VLAN ID","plan-store-vlan",plan.storeVlan,"10")
  +planField("店面网段","plan-store-subnet",plan.storeSubnet,"192.168.1.0/24")
  +planField("店面网关","plan-store-gateway",plan.storeGateway,"192.168.1.1")
  +planField("店面SSID","plan-store-ssid",plan.storeSsid,"店面网络")
  +planField("店面DHCP池起（末段）","plan-store-dhcp-start",plan.storeDhcpStart,"150")
  +planField("店面DHCP池止（末段）","plan-store-dhcp-end",plan.storeDhcpEnd,"250")
  +planField("客人VLAN ID","plan-guest-vlan",plan.guestVlan,"20")
  +planField("客人网段","plan-guest-subnet",plan.guestSubnet,"192.168.20.0/24")
  +planField("客人网关","plan-guest-gateway",plan.guestGateway,"192.168.20.1")
  +planField("客人SSID","plan-guest-ssid",plan.guestSsid,"客人WiFi")
  +planField("客人DHCP池起（末段）","plan-guest-dhcp-start",plan.guestDhcpStart,"100")
  +planField("客人DHCP池止（末段）","plan-guest-dhcp-end",plan.guestDhcpEnd,"250")
  +planField("监控VLAN ID","plan-cam-vlan",plan.camVlan,"30")
  +planField("监控网段","plan-cam-subnet",plan.camSubnet,"192.168.30.0/24")
  +planField("监控网关","plan-cam-gateway",plan.camGateway,"192.168.30.1")
  +planField("监控DHCP池起（末段）","plan-cam-dhcp-start",plan.camDhcpStart,"100")
  +planField("监控DHCP池止（末段）","plan-cam-dhcp-end",plan.camDhcpEnd,"250")
  +'</div>'
  +'<label class="switch"><input type="checkbox" id="plan-guest-isolation"'
  +(plan.guestIsolation?" checked":"")+'> 客人访客隔离（客人之间也互相摸不到）</label>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="plan-save">保存网段规划</button>'
  +'<button class="btn big" data-act="plan-auto">一键自动规划分网段</button>'
  +'<button class="btn big" data-act="plan-copy">复制路由器配置说明</button></div>'
  +'<label class="f" style="margin-top:12px"><span>路由器 / 交换机 / AP控制器照这个填</span>'
  +'<textarea id="plan-config" rows="7" readonly>'
  +esc("店面网络：VLAN "+plan.storeVlan+"，网段 "+plan.storeSubnet
   +"，网关 "+plan.storeGateway+"，DHCP池 ."+plan.storeDhcpStart
   +"-."+plan.storeDhcpEnd+"，SSID「"+plan.storeSsid+"」绑VLAN "+plan.storeVlan
   +"\n客人网络：VLAN "+plan.guestVlan+"，网段 "+plan.guestSubnet
   +"，网关 "+plan.guestGateway+"，DHCP池 ."+plan.guestDhcpStart
   +"-."+plan.guestDhcpEnd+"，SSID「"+plan.guestSsid+"」绑VLAN "+plan.guestVlan
   +(plan.guestIsolation?"，开访客隔离":"")
   +"\n监控网络：VLAN "+plan.camVlan+"，网段 "+plan.camSubnet
   +"，网关 "+plan.camGateway+"，DHCP池 ."+plan.camDhcpStart
   +"-."+plan.camDhcpEnd
   +"\n规则：客人VLAN只能上外网，禁止访问店面VLAN和监控VLAN；店面设备固定IP用 .11-.99，避开DHCP池。")
  +'</textarea></label>'
  +'<h3 style="margin-top:20px">IP冲突检测（'+(conflicts.length
    ?conflicts.length+" 处冲突":"无冲突")+'）</h3>'
  +(conflicts.length?conflicts.map(function(c){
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
 /* AP 网络情况：速率 / 带宽 / 延迟 / 丢包 / 在线设备 / 流量 */
 if(!Array.isArray(S.apDevices))S.apDevices=[];
 var apNum=function(v){var n=parseFloat(v);return isNaN(n)?0:n};
 var apRate=function(v){v=apNum(v);return v>0?v+' <small>Mbps</small>':"—"};
 var apRateSub=function(v){v=apNum(v);
  return v>=1000?"≈ "+(v/1000).toFixed(2)+" Gbps":""};
 var apTraffic=function(gb){gb=apNum(gb);
  if(gb>=1)return gb.toFixed(2)+' <small>GB</small>';
  if(gb>0)return Math.round(gb*1024)+' <small>MB</small>';return "—"};
 var apOnList=S.apDevices.filter(function(a){return a.status==="online"});
 var apOn=apOnList.length;
 var apSum=function(k){return apOnList.reduce(function(t,a){
  return t+apNum(a[k])},0)};
 var apLat=apOnList.filter(function(a){
  return a.latency!==null&&a.latency!==undefined&&a.latency!==""});
 var apLoss=apOnList.filter(function(a){
  return a.loss!==null&&a.loss!==undefined&&a.loss!==""});
 var apEdit=S.apDevices.filter(function(a){
  return a.id===window._apEditId})[0]||null;
 var apVal=function(k){return apEdit&&apEdit[k]!==undefined&&apEdit[k]!==null
  ?esc(apEdit[k]):""};
