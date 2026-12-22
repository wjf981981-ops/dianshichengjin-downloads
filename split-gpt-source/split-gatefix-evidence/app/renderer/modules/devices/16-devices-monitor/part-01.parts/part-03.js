function segRun(cfg){
 var labels=["校验品牌 / IP / 账号",
  "连接路由器管理口 "+cfg.proto+"://"+cfg.ip+":"+cfg.port,
  "登录路由器（"+cfg.brand+"接口）",
  "下发 VLAN10 店面 192.168.10.0/24 + DHCP + DNS",
  "下发 VLAN20 客人 192.168.20.0/24 + DHCP + DNS",
  "下发 VLAN30 监控 192.168.30.0/24 + DHCP + DNS",
  "下发客人隔离防火墙（客人禁访店面 / 监控）",
  "保存配置并查询验证三个 VLAN"];
 window._segJob={running:true,brand:cfg.brand,result:"",reason:"",
  steps:labels.map(function(l){return{label:l,status:"wait",detail:""}})};
 render();
 var card=document.getElementById("segCard");
 if(card)card.scrollIntoView({block:"start"});
 function setStep(i,status,detail){
  var j=window._segJob;if(!j)return;
  j.steps[i].status=status;
  if(detail!==undefined)j.steps[i].detail=detail;render()}
 function fail(i,reason){
  setStep(i,"fail",reason);
  var j=window._segJob;j.running=false;j.result="fail";j.reason=reason;
  log("一键划分网段失败",cfg.brand+" "+cfg.ip+"："+reason);
  save();render();toast("一键划分没成功，原因看进度里标红那步")}
 var base=cfg.proto+"://"+cfg.ip+":"+cfg.port;
 var dns={primary:cfg.dns1||"223.5.5.5",secondary:cfg.dns2||"223.6.6.6"};
 setStep(0,"run","");
 if(cfg.brand==="其它"){
  fail(0,"其它/家用路由器不能一键：没有多VLAN、多DHCP池、网段隔离防火墙接口，"
   +"系统发不了。按下面手动说明开访客WiFi，或换爱快/TP-LINK商用/华三企业路由再一键。");
  return}
 setStep(0,"ok",cfg.brand+" · "+cfg.ip+":"+cfg.port+" · 账号 "+cfg.user);
 setStep(1,"run","正在连路由器…");
 if(lanBlocked(base+"/")){
  fail(1,"当前是 https 页面，浏览器拦截向局域网 http 路由器发请求（混合内容），"
   +"下发不了。用本地版（http 或 file 打开本系统）再点一键；路由器若开了 https 管理，"
   +"可把协议改 https、端口改 443 再试（自签证书仍可能被浏览器拦）。或按下面手动步骤。");
  return}
 segProbe(base+"/").then(function(reachable){
  if(!reachable){
   fail(1,"连不上路由器 "+cfg.ip+":"+cfg.port
    +"：检查路由器开机、IP/端口填对、这台电脑和路由器在同一局域网，"
    +"先在浏览器打开 "+base+" 能进后台再点一键。");
   return}
  setStep(1,"ok","路由器管理口有响应");
  setStep(2,"run","正在登录…");
  if(cfg.brand==="华三H3C"){
   fail(2,"华三不能一键：没有统一的 Web 下发接口，配置要走 SSH/Console 命令行，"
    +"浏览器发不了 SSH。点下面「复制下发脚本」，粘贴到华三终端执行即完成划分，"
    +"步骤在手动说明里。");
   return}
  if(cfg.brand==="TP-LINK商用"){
   segFetch(base+"/cgi-bin/luci/;stok=/login?form=login",
    "username="+encodeURIComponent(cfg.user)
    +"&password="+encodeURIComponent(cfg.pass)).then(function(res){
    if(!res.readable){
     fail(2,res.error==="timeout"
      ?"登录请求超时，路由器没返回。检查账号密码和端口，或按下面手动步骤。"
      :"浏览器读不到路由器返回（跨域拦截）：TP商用各型号/固件接口不统一，"
       +"无法确认登录和下发结果，按失败处理，不假报成功。按下面手动步骤，"
       +"或换爱快用本地版一键。");
     return}
    if(res.text.indexOf("stok")<0){
     fail(2,"没拿到 TP 路由器登录令牌（HTTP "+res.status
      +"）：账号密码不对，或这个型号/固件的接口和常见商用版不同，不能一键。"
      +"按下面手动步骤。");
     return}
    setStep(2,"ok","已登录拿到令牌");
    setStep(3,"run","");
    fail(3,"TP商用各型号下发 VLAN/DHCP 的接口不统一，这个型号无法确认下发结果，"
     +"为不假报成功，停在这里。按下面手动步骤在后台建三个VLAN，参数都列好了。")});
   return}
  /* 爱快：/Action/login 登录，/Action/call 逐项下发 */
  segFetch(base+"/Action/login",JSON.stringify({
   username:cfg.user,passwd:md5hex(cfg.pass+"salt_11"),
   pass:btoa(cfg.pass),remember_password:""})).then(function(res){
   var j=segJsonOk(res);
   if(!res.readable){
    fail(2,res.error==="timeout"
     ?"登录请求超时，路由器没返回。检查账号密码、端口，或按下面手动步骤。"
     :"浏览器读不到路由器返回（跨域拦截）：请求可能已到路由器，但无法确认登录结果，"
      +"按失败处理，不假报成功。用本地版（http/file 打开本系统）再点一键，"
      +"或按下面手动步骤。");
    return}
   if(!j||j.err){fail(2,"登录失败："+(j?j.err:"无返回")
    +"。检查账号密码（要管理员账号），或按下面手动步骤。");return}
   setStep(2,"ok","爱快登录成功");
   function call(func,action,param){
    return segFetch(base+"/Action/call",JSON.stringify(
     {func_name:func,action:action,param:param}))}
   function segStep(idx){
    if(idx>=SEG_SCHEME.length){firewall();return}
    var s=SEG_SCHEME[idx],step=3+idx;
    setStep(step,"run","正在下发 VLAN"+s.vlan+"…");
    call("vlan","add",{vlan_id:String(s.vlan),vlan_name:s.key,
     interface:cfg.lan||"lan1",ip_addr:s.gateway,
     netmask:"255.255.255.0",comment:"点食成金一键划分"})
    .then(function(r1){
     var j1=segJsonOk(r1);
     if(!r1.readable||!j1||j1.err){
      fail(step,"VLAN"+s.vlan+" 下发没确认成功："
       +(!r1.readable?"读不到路由器返回（跨域/超时），去爱快后台 VLAN设置 核对有没有建上，别重复点"
        :j1.err+"（可能VLAN"+s.vlan+"已存在，或绑定接口 "+(cfg.lan||"lan1")
         +" 不对，去后台核对）"));
      return}
     call("dhcp_server","add",{pool_name:s.key+"_pool",
      interface:"vlan"+s.vlan,start_addr:s.seg+"."+s.dhcpStart,
      end_addr:s.seg+"."+s.dhcpEnd,gateway:s.gateway,
      dns1:dns.primary,dns2:dns.secondary,netmask:"255.255.255.0"})
     .then(function(r2){
      var j2=segJsonOk(r2);
      if(!r2.readable||!j2||j2.err){
       fail(step,"VLAN"+s.vlan+" 已建，但 DHCP池下发没确认成功："
        +(!r2.readable?"读不到路由器返回，去后台 DHCP服务端 核对"
         :j2.err+"（去后台 DHCP服务端 手动建 "+s.seg+"."+s.dhcpStart
          +"-"+s.seg+"."+s.dhcpEnd+" 池）"));
       return}
      setStep(step,"ok","VLAN"+s.vlan+" "+s.seg+".0/24 · DHCP "
       +s.seg+"."+s.dhcpStart+"-"+s.seg+"."+s.dhcpEnd
       +" · DNS "+dns.primary+" / "+dns.secondary);
      segStep(idx+1)})})}
   function firewall(){
    setStep(6,"run","正在下发隔离规则…");
    var rules=[["192.168.10.0/24","店面"],["192.168.30.0/24","监控"]];
    function one(i){
     if(i>=rules.length){verify();return}
     call("acl","add",{acl_name:"guest_deny_"+(i===0?"store":"cam"),
      action:"deny",src_addr:"192.168.20.0/24",dst_addr:rules[i][0],
      protocol:"all",comment:"客人隔离：禁访"+rules[i][1]})
     .then(function(r){
      var j=segJsonOk(r);
      if(!r.readable||!j||j.err){
       fail(6,"客人禁访"+rules[i][1]+"规则没确认成功："
        +(!r.readable?"读不到路由器返回，去后台 ACL 核对"
         :j.err+"（去后台安全设置/ACL手动加：源192.168.20.0/24 禁止访问 "
          +rules[i][0]+"）"));
       return}
      one(i+1)})}
    one(0)}
   function verify(){
    setStep(6,"ok","客人 192.168.20.0/24 禁访店面和监控");
    setStep(7,"run","正在查询验证…");
    call("vlan","show",{TYPE:"data,total"}).then(function(r){
     if(!r.readable){
      fail(7,"下发都返回成功，但验证查询读不到返回，无法确认，"
       +"按未确认处理。去爱快后台 VLAN设置 核对 10/20/30 三个VLAN都在，"
       +"在就是成功了。");
      return}
     var foundIds={},parsed=null;
     try{parsed=JSON.parse(r.text)}catch(e){}
     (function walk(node){
      if(!node||typeof node!=="object")return;
      if(Array.isArray(node)){node.forEach(walk);return}
      var vid=node.vlan_id!==undefined?node.vlan_id
       :(node.vlanId!==undefined?node.vlanId:node.vid);
      if(vid!==undefined&&vid!==null&&vid!=="")
       foundIds[String(vid)]=node;
      Object.keys(node).forEach(function(k){walk(node[k])})})(parsed);
     var missing=SEG_SCHEME.filter(function(s){
      var node=foundIds[String(s.vlan)];
      if(!node)return true;
      var ip=node.ip_addr||node.ip||node.gateway||"";
      return ip&&String(ip)!==s.gateway});
     if(!parsed||missing.length){
      fail(7,(!parsed?"验证返回解析不了，无法确认三个VLAN建好"
        :"验证没查到 VLAN "
         +missing.map(function(s){return s.vlan}).join("、")
         +"（或网关对不上）")
       +"，不能算成功，去爱快后台 VLAN设置 核对后手动补。");
      return}
     setStep(7,"ok","已查到 VLAN10 / 20 / 30，配置生效");
     var plan=netPlan();
     plan.storeVlan=10;plan.storeSubnet="192.168.10.0/24";
     plan.storeGateway="192.168.10.1";
     plan.storeDhcpStart=150;plan.storeDhcpEnd=250;
     plan.guestVlan=20;plan.guestSubnet="192.168.20.0/24";
     plan.guestGateway="192.168.20.1";
     plan.guestDhcpStart=100;plan.guestDhcpEnd=250;
     plan.guestIsolation=true;
     plan.camVlan=30;plan.camSubnet="192.168.30.0/24";
     plan.camGateway="192.168.30.1";
     plan.camDhcpStart=100;plan.camDhcpEnd=250;
     if(!Array.isArray(S.settings.netWizardDone))
      S.settings.netWizardDone=[];
     S.settings.netWizardDone[0]=true;
     var job=window._segJob;
     job.running=false;job.result="ok";
     job.reason="三个网段已下发并验证。AP上把店面SSID绑VLAN10、客人SSID绑VLAN20，"
      +"收银机/打印机/摄像头改到新网段或改自动获取IP。";
     log("一键划分网段成功",cfg.brand+" "+cfg.ip
      +" VLAN10店面192.168.10 VLAN20客人192.168.20 VLAN30监控192.168.30");
     save();render();
     toast("一键划分成功：店面10段、客人20段、监控30段")})}
   segStep(0)})})}
function segBrandChange(brand){
 routerCfg().brand=brand;save();render();
 var card=document.getElementById("segCard");
 if(card)card.scrollIntoView({block:"start"})}
function segCardHtml(){
 var cfg=routerCfg(),dns=segDns(),job=window._segJob||null;
 var brandOpts=["爱快","TP-LINK商用","华三H3C","其它"].map(function(b){
  return "<option "+(cfg.brand===b?"selected":"")+">"+b+"</option>"}).join("");
 var h='<div class="card" id="segCard" style="margin-top:18px;'
  +'border:1px solid rgba(201,168,106,.65)">'
  +'<h3>一键自动划分网段（店面 / 客人 / 监控）</h3>'
  +'<p class="muted" style="margin-top:0">填品牌/IP/账号密码，'
  +'一键下发三个网段。'
  +'失败明说原因，'
  +'并给手动步骤。密码不保存。</p>'
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>区域</th><th>VLAN</th>'
  +'<th>网段</th><th>网关</th><th>DHCP池</th><th>放什么</th></tr>'
  +SEG_SCHEME.map(function(s){
    return "<tr><td><b>"+s.name+"</b></td><td>"+s.vlan+"</td><td>"
     +s.seg+".0/24</td><td>"+s.gateway+"</td><td>."+s.dhcpStart
     +"-."+s.dhcpEnd+"</td><td>"+s.note+"</td></tr>"}).join("")
  +'</table></div>'
  +'<p class="muted">客人段禁访店面/监控。店面SSID绑VLAN10、'
  +'客人SSID绑VLAN20开访客隔离；交换口Trunk放行10/20/30。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>路由器品牌</span>'
  +'<select id="seg-brand" onchange="segBrandChange(this.value)">'
  +brandOpts+'</select></label>'
  +'<label class="f"><span>管理协议</span><select id="seg-proto">'
  +["http","https"].map(function(p){
    return "<option "+(cfg.proto===p?"selected":"")+">"+p+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>路由器 IP</span><input id="seg-ip" value="'
  +esc(cfg.ip)+'" placeholder="192.168.1.1"></label>'
  +'<label class="f"><span>管理端口</span><input id="seg-port" type="number" value="'
  +esc(cfg.port)+'"></label>'
  +'<label class="f"><span>管理员账号</span><input id="seg-user" value="'
  +esc(cfg.user)+'" placeholder="admin" autocomplete="off"></label>'
  +'<label class="f"><span>管理员密码（不保存）</span>'
  +'<input id="seg-pass" type="password" value="" placeholder="路由器管理员密码" '
  +'autocomplete="off"></label>'
  +'<label class="f"><span>绑定接口（爱快，如 lan1）</span>'
  +'<input id="seg-lan" value="'+esc(cfg.lan||"lan1")+'" placeholder="lan1"></label>'
  +'<label class="f"><span>主 DNS</span><input id="seg-dns1" value="'
  +esc(dns.primary)+'" placeholder="223.5.5.5"></label>'
  +'<label class="f"><span>备 DNS</span><input id="seg-dns2" value="'
  +esc(dns.secondary)+'" placeholder="223.6.6.6"></label></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="seg-run"'
  +(job&&job.running?" disabled":"")+">"
  +(job&&job.running?"正在下发…":"一键自动划分")+'</button>'
  +'<a class="btn big" href="'+esc(cfg.proto+"://"+cfg.ip+":"+cfg.port)
  +'" target="_blank" rel="noopener">打开路由器后台</a>'
  +'<button class="btn big" data-act="seg-copy-script">复制下发脚本 / 手动步骤</button>'
  +'</div>';
 if(job){
  var icon={wait:"⚪",run:"⏳",ok:"✅",fail:"❌"};
  h+='<h3 style="margin-top:18px">下发进度</h3>'
   +job.steps.map(function(s){
     return '<div class="row" style="padding:8px 0;'
      +'border-bottom:1px solid var(--line);align-items:flex-start">'
      +'<span class="emo">'+icon[s.status]+'</span>'
      +'<span class="grow"><b>'+esc(s.label)+'</b>'
      +(s.detail?'<br><span class="muted">'+esc(s.detail)+'</span>':"")
      +'</span></div>'}).join("");
  if(job.result==="ok")
   h+='<p style="margin-top:12px">🟢 <b>划分成功。</b>'+esc(job.reason)+'</p>';
  else if(job.result==="fail")
   h+='<p style="margin-top:12px">🔴 <b>这次没划分成功。</b>'
    +'原因在上面标 ❌ 那步，下面是手动步骤，照着在路由器后台填一样能划分。</p>'}
 h+='<details style="margin-top:14px"'
  +(job&&job.result==="fail"?" open":"")+'>'
  +'<summary style="cursor:pointer"><b>手动步骤 / 下发脚本（'
  +esc(cfg.brand)+'）</b></summary>'
  +'<label class="f" style="margin-top:10px"><span>照这个填，或复制脚本粘贴执行</span>'
  +'<textarea id="seg-script" rows="12" readonly>'
  +esc(segScript(cfg.brand))+'</textarea></label></details>'
  +'</div>';
 return h}
/* 监控模块：多画面 / 实时 / 回放 / 抓拍 / 录像 / 对讲 / 报警 */

/* ---------- 硬盘录像机对接（网络监控内，员工不显示） ---------- */
function ensureDvrs(){
 if(!Array.isArray(S.dvrs))S.dvrs=[];
 return S.dvrs}
function dvrRtspTpl(d){
 if(d.rtspTpl)return d.rtspTpl;
 if(d.brand==="海康威视")
  return "rtsp://{user}:{pass}@{ip}:{port}/Streaming/Channels/{ch}01";
 if(d.brand==="大华")
  return "rtsp://{user}:{pass}@{ip}:{port}/cam/realmonitor?channel={ch}&subtype=0";
 return "rtsp://{user}:{pass}@{ip}:{port}/ch{ch}"}
