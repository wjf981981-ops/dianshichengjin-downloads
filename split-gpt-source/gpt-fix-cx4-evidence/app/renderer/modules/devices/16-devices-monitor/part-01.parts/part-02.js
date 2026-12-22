function segManualSteps(brand){
 var dns=segDns();
 var lines=SEG_SCHEME.map(function(s){
  return s.name+"：VLAN "+s.vlan+"，网段 "+s.seg+".0/24，网关 "+s.gateway
   +"，DHCP池 "+s.seg+"."+s.dhcpStart+"-"+s.seg+"."+s.dhcpEnd
   +"，DNS "+dns.primary+" / "+dns.secondary});
 if(brand==="爱快")return "爱快手动步骤：\n"
  +"1. 登录爱快后台 → 网络设置 → VLAN设置 → 添加，依次建三个VLAN（接口选接交换机/AP的lan口）：\n"
  +lines.map(function(l){return "   "+l}).join("\n")+"\n"
  +"2. 网络设置 → DHCP服务端 → 添加，三个网段各建一个地址池，网关/DNS照上面填。\n"
  +"3. 安全设置/行为管控 → ACL规则：源 192.168.20.0/24 禁止访问 192.168.10.0/24 和 192.168.30.0/24。\n"
  +"4. AP控制器里店面SSID绑VLAN10、客人SSID绑VLAN20开访客隔离；交换口Trunk放行10/20/30。\n"
  +"5. 验收：客人WiFi连上后 连通测试 不通收银机IP，就是隔离成功。";
 if(brand==="TP-LINK商用")return "TP-LINK商用手动步骤（各型号菜单名略有不同）：\n"
  +"1. 登录路由器后台 → 网络/接口设置 → VLAN（802.1Q）→ 新建三个VLAN并给每个VLAN设接口IP（网关）：\n"
  +lines.map(function(l){return "   "+l}).join("\n")+"\n"
  +"2. DHCP服务 → 地址池，三个网段各建一个池，网关/DNS照上面填。\n"
  +"3. 防火墙/访问控制：源 192.168.20.0/24 禁止访问 192.168.10.0/24 和 192.168.30.0/24。\n"
  +"4. AP的店面SSID绑VLAN10、客人SSID绑VLAN20并开访客隔离；交换机口设Trunk放行10/20/30。\n"
  +"5. 保存配置后验收：客人WiFi 连通测试 不通收银机IP，就是隔离成功。";
 if(brand==="华三H3C")return "华三手动步骤：点「复制下发脚本」，用 Console 线或 SSH 登录华三交换机/路由器，"
  +"进 system-view 后整段粘贴执行，最后 save 保存。\n"
  +"执行完在AP上把店面SSID绑VLAN10、客人SSID绑VLAN20并开访客隔离；"
  +"交换机接AP的口设Trunk放行10/20/30，接摄像头/录像机的口设Access VLAN30。\n"
  +"验收：客人WiFi 连通测试 不通收银机IP，就是隔离成功。不同型号命令细节可能不同，报错的那行按型号手册调整。";
 return "其它/家用路由器手动说明：\n"
  +"家用路由器一般不支持多VLAN、多DHCP池和网段间防火墙，做不了真正的三网段划分，"
  +"最多开「访客WiFi」把客人手机和家里设备隔开，监控和店面还是混在一起。\n"
  +"要一键划分，换爱快、TP-LINK商用或华三企业路由器（AP也要支持多SSID绑VLAN），再回来点一键。\n"
  +"目标方案：\n"+lines.map(function(l){return "   "+l}).join("\n")}
function segScript(brand){
 var dns=segDns();
 if(brand==="华三H3C"){
  var out=["system-view","dhcp enable"];
  SEG_SCHEME.forEach(function(s){
   out.push("vlan "+s.vlan," name "+s.key,
    "interface Vlan-interface"+s.vlan,
    " ip address "+s.gateway+" 255.255.255.0",
    " dhcp select server",
    "dhcp server ip-pool "+s.key,
    " network "+s.seg+".0 mask 255.255.255.0",
    " gateway-list "+s.gateway,
    " dns-list "+dns.primary+" "+dns.secondary,
    " address range "+s.seg+"."+s.dhcpStart+" "+s.seg+"."+s.dhcpEnd)});
  out.push("acl advanced 3020",
   " rule 5 deny ip source 192.168.20.0 0.0.0.255 destination 192.168.10.0 0.0.0.255",
   " rule 10 deny ip source 192.168.20.0 0.0.0.255 destination 192.168.30.0 0.0.0.255",
   " rule 100 permit ip",
   "interface Vlan-interface20",
   " packet-filter 3020 inbound",
   "quit","save");
  return out.join("\n")}
 return segManualSteps(brand)}
function segProbe(url){
 return new Promise(function(resolve){
  var ctl=window.AbortController?new AbortController():null;
  var timer=setTimeout(function(){if(ctl)ctl.abort()},5000);
  fetch(url,{mode:"no-cors",cache:"no-store",
   signal:ctl?ctl.signal:undefined})
   .then(function(){clearTimeout(timer);resolve(true)})
   .catch(function(){clearTimeout(timer);resolve(false)})})}
function segFetch(url,body){
 return new Promise(function(resolve){
  var ctl=window.AbortController?new AbortController():null;
  var timer=setTimeout(function(){if(ctl)ctl.abort()},8000);
  fetch(url,{method:"POST",cache:"no-store",credentials:"include",
   headers:{"Content-Type":"text/plain;charset=UTF-8"},body:body,
   signal:ctl?ctl.signal:undefined})
   .then(function(r){clearTimeout(timer);
    r.text().then(function(t){
     resolve({readable:true,status:r.status,text:t})},
     function(){resolve({readable:true,status:r.status,text:""})})})
   .catch(function(e){clearTimeout(timer);
    resolve({readable:false,
     error:(e&&e.name==="AbortError")?"timeout":"blocked"})})})}
function segJsonOk(res){
 if(!res.readable)return null;
 try{var j=JSON.parse(res.text);
  if(j&&(j.Result===10000||j.result===10000||j.success===true))return j;
  return{err:(j&&(j.ErrMsg||j.errmsg||j.msg))||("返回码 "
   +((j&&(j.Result!==undefined?j.Result:j.result))!==undefined
     ?(j.Result!==undefined?j.Result:j.result):res.status))}}
 catch(e){return{err:"路由器返回的不是接口数据（HTTP "+res.status
  +"），可能账号密码不对或固件接口不同"}}}
function __fsc103533(__fsL103532){
__fsL103532.setStep=function setStep(i,status,detail){
  var j=window._segJob;if(!j)return;
  j.steps[i].status=status;
  if(detail!==undefined)j.steps[i].detail=detail;render()};
__fsL103532.fail=function fail(i,reason){
  __fsL103532.setStep(i,"fail",reason);
  var j=window._segJob;j.running=false;j.result="fail";j.reason=reason;
  log("一键划分网段失败",__fsL103532.cfg.brand+" "+__fsL103532.cfg.ip+"："+reason);
  save();render();toast("一键划分没成功，原因看进度里标红那步")};
}
function __fsc103541(__fsL103532){
if(!__fsL103532.r.readable){
      __fsL103532.__up.__up.__up.__up.fail(7,"下发都返回成功，但验证查询读不到返回，无法确认，"
       +"按未确认处理。去爱快后台 VLAN设置 核对 10/20/30 三个VLAN都在，"
       +"在就是成功了。");
      return {__r:1,v:undefined};}
__fsL103532.foundIds=({});__fsL103532.parsed=(null);
try{__fsL103532.parsed=JSON.parse(__fsL103532.r.text)}catch(e){}
(function walk(node){
      if(!node||typeof node!=="object")return;
      if(Array.isArray(node)){node.forEach(walk);return}
      var vid=node.vlan_id!==undefined?node.vlan_id
       :(node.vlanId!==undefined?node.vlanId:node.vid);
      if(vid!==undefined&&vid!==null&&vid!=="")
       __fsL103532.foundIds[String(vid)]=node;
      Object.keys(node).forEach(function(k){walk(node[k])})})(__fsL103532.parsed);
}
function __fsc103542(__fsL103532){
__fsL103532.missing=(SEG_SCHEME.filter(function(s){
      var node=__fsL103532.foundIds[String(s.vlan)];
      if(!node)return true;
      var ip=node.ip_addr||node.ip||node.gateway||"";
      return ip&&String(ip)!==s.gateway}));
if(!__fsL103532.parsed||__fsL103532.missing.length){
      __fsL103532.__up.__up.__up.__up.fail(7,(!__fsL103532.parsed?"验证返回解析不了，无法确认三个VLAN建好"
        :"验证没查到 VLAN "
         +__fsL103532.missing.map(function(s){return s.vlan}).join("、")
         +"（或网关对不上）")
       +"，不能算成功，去爱快后台 VLAN设置 核对后手动补。");
      return {__r:1,v:undefined};}
__fsL103532.__up.__up.__up.__up.setStep(7,"ok","已查到 VLAN10 / 20 / 30，配置生效");
__fsL103532.plan=(netPlan());
__fsL103532.plan.storeVlan=10;
__fsL103532.plan.storeSubnet="192.168.10.0/24";
__fsL103532.plan.storeGateway="192.168.10.1";
__fsL103532.plan.storeDhcpStart=150;
__fsL103532.plan.storeDhcpEnd=250;
__fsL103532.plan.guestVlan=20;
__fsL103532.plan.guestSubnet="192.168.20.0/24";
__fsL103532.plan.guestGateway="192.168.20.1";
__fsL103532.plan.guestDhcpStart=100;
__fsL103532.plan.guestDhcpEnd=250;
__fsL103532.plan.guestIsolation=true;
__fsL103532.plan.camVlan=30;
__fsL103532.plan.camSubnet="192.168.30.0/24";
__fsL103532.plan.camGateway="192.168.30.1";
__fsL103532.plan.camDhcpStart=100;
__fsL103532.plan.camDhcpEnd=250;
if(!Array.isArray(S.settings.netWizardDone))
      S.settings.netWizardDone=[];
S.settings.netWizardDone[0]=true;
__fsL103532.job=(window._segJob);
__fsL103532.job.running=false;
__fsL103532.job.result="ok";
__fsL103532.job.reason="三个网段已下发并验证。AP上把店面SSID绑VLAN10、客人SSID绑VLAN20，"
      +"收银机/打印机/摄像头改到新网段或改自动获取IP。";
log("一键划分网段成功",__fsL103532.__up.__up.__up.__up.cfg.brand+" "+__fsL103532.__up.__up.__up.__up.cfg.ip
      +" VLAN10店面192.168.10 VLAN20客人192.168.20 VLAN30监控192.168.30");
save();
render();
toast("一键划分成功：店面10段、客人20段、监控30段")
}
function __fsd103540(Lup,__this,__args,r){var __fsL103532={__up:Lup,__this:__this,__args:__args};__fsL103532.r=r;var __hs=[__fsc103541,__fsc103542];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
function __fsp103539(__fsL103532){return (function (r){return __fsd103540(__fsL103532,this,arguments,r)})}
function __fsc103543(__fsL103532){
__fsL103532.__up.__up.__up.setStep(6,"ok","客人 192.168.20.0/24 禁访店面和监控");
__fsL103532.__up.__up.__up.setStep(7,"run","正在查询验证…");
void((__fsL103532.__up.call("vlan","show",{TYPE:"data,total"})).then(__fsp103539(__fsL103532)));
}
function __fsd103538(Lup,__this,__args){var __fsL103532={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc103543];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
function __fsc103544(__fsL103532){
__fsL103532.call=function call(func,action,param){
    return segFetch(__fsL103532.__up.__up.base+"/Action/call",JSON.stringify(
     {func_name:func,action:action,param:param}))};
__fsL103532.segStep=function segStep(idx){
    if(idx>=SEG_SCHEME.length){__fsL103532.firewall();return}
    var s=SEG_SCHEME[idx],step=3+idx;
    __fsL103532.__up.__up.setStep(step,"run","正在下发 VLAN"+s.vlan+"…");
    __fsL103532.call("vlan","add",{vlan_id:String(s.vlan),vlan_name:s.key,
     interface:__fsL103532.__up.__up.cfg.lan||"lan1",ip_addr:s.gateway,
     netmask:"255.255.255.0",comment:"点食成金一键划分"})
    .then(function(r1){
     var j1=segJsonOk(r1);
     if(!r1.readable||!j1||j1.err){
      __fsL103532.__up.__up.fail(step,"VLAN"+s.vlan+" 下发没确认成功："
       +(!r1.readable?"读不到路由器返回（跨域/超时），去爱快后台 VLAN设置 核对有没有建上，别重复点"
        :j1.err+"（可能VLAN"+s.vlan+"已存在，或绑定接口 "+(__fsL103532.__up.__up.cfg.lan||"lan1")
         +" 不对，去后台核对）"));
      return}
     __fsL103532.call("dhcp_server","add",{pool_name:s.key+"_pool",
      interface:"vlan"+s.vlan,start_addr:s.seg+"."+s.dhcpStart,
      end_addr:s.seg+"."+s.dhcpEnd,gateway:s.gateway,
      dns1:__fsL103532.__up.__up.dns.primary,dns2:__fsL103532.__up.__up.dns.secondary,netmask:"255.255.255.0"})
     .then(function(r2){
      var j2=segJsonOk(r2);
      if(!r2.readable||!j2||j2.err){
       __fsL103532.__up.__up.fail(step,"VLAN"+s.vlan+" 已建，但 DHCP池下发没确认成功："
        +(!r2.readable?"读不到路由器返回，去后台 DHCP服务端 核对"
         :j2.err+"（去后台 DHCP服务端 手动建 "+s.seg+"."+s.dhcpStart
          +"-"+s.seg+"."+s.dhcpEnd+" 池）"));
       return}
      __fsL103532.__up.__up.setStep(step,"ok","VLAN"+s.vlan+" "+s.seg+".0/24 · DHCP "
       +s.seg+"."+s.dhcpStart+"-"+s.seg+"."+s.dhcpEnd
       +" · DNS "+__fsL103532.__up.__up.dns.primary+" / "+__fsL103532.__up.__up.dns.secondary);
      segStep(idx+1)})})};
}
function __fsc103545(__fsL103532){
__fsL103532.firewall=function firewall(){
    __fsL103532.__up.__up.setStep(6,"run","正在下发隔离规则…");
    var rules=[["192.168.10.0/24","店面"],["192.168.30.0/24","监控"]];
    function one(i){
     if(i>=rules.length){__fsL103532.verify();return}
     __fsL103532.call("acl","add",{acl_name:"guest_deny_"+(i===0?"store":"cam"),
      action:"deny",src_addr:"192.168.20.0/24",dst_addr:rules[i][0],
      protocol:"all",comment:"客人隔离：禁访"+rules[i][1]})
     .then(function(r){
      var j=segJsonOk(r);
      if(!r.readable||!j||j.err){
       __fsL103532.__up.__up.fail(6,"客人禁访"+rules[i][1]+"规则没确认成功："
        +(!r.readable?"读不到路由器返回，去后台 ACL 核对"
         :j.err+"（去后台安全设置/ACL手动加：源192.168.20.0/24 禁止访问 "
          +rules[i][0]+"）"));
       return}
      one(i+1)})}
    one(0)};
__fsL103532.verify=function verify(){return __fsd103538(__fsL103532,this,arguments)};
}
function __fsc103546(__fsL103532){
__fsL103532.j=(segJsonOk(__fsL103532.res));
if(!__fsL103532.res.readable){
    __fsL103532.__up.__up.fail(2,__fsL103532.res.error==="timeout"
     ?"登录请求超时，路由器没返回。检查账号密码、端口，或按下面手动步骤。"
     :"浏览器读不到路由器返回（跨域拦截）：请求可能已到路由器，但无法确认登录结果，"
      +"按失败处理，不假报成功。用本地版（http/file 打开本系统）再点一键，"
      +"或按下面手动步骤。");
    return {__r:1,v:undefined};}
if(!__fsL103532.j||__fsL103532.j.err){__fsL103532.__up.__up.fail(2,"登录失败："+(__fsL103532.j?__fsL103532.j.err:"无返回")
    +"。检查账号密码（要管理员账号），或按下面手动步骤。");return {__r:1,v:undefined};}
__fsL103532.__up.__up.setStep(2,"ok","爱快登录成功");
__fsL103532.segStep(0)
}
function __fsd103537(Lup,__this,__args,res){var __fsL103532={__up:Lup,__this:__this,__args:__args};__fsL103532.res=res;var __hs=[__fsc103544,__fsc103545,__fsc103546];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
function __fsp103536(__fsL103532){return (function (res){return __fsd103537(__fsL103532,this,arguments,res)})}
function __fsc103547(__fsL103532){
if(!__fsL103532.reachable){
   __fsL103532.__up.fail(1,"连不上路由器 "+__fsL103532.__up.cfg.ip+":"+__fsL103532.__up.cfg.port
    +"：检查路由器开机、IP/端口填对、这台电脑和路由器在同一局域网，"
    +"先在浏览器打开 "+__fsL103532.__up.base+" 能进后台再点一键。");
   return {__r:1,v:undefined};}
__fsL103532.__up.setStep(1,"ok","路由器管理口有响应");
__fsL103532.__up.setStep(2,"run","正在登录…");
if(__fsL103532.__up.cfg.brand==="华三H3C"){
   __fsL103532.__up.fail(2,"华三不能一键：没有统一的 Web 下发接口，配置要走 SSH/Console 命令行，"
    +"浏览器发不了 SSH。点下面「复制下发脚本」，粘贴到华三终端执行即完成划分，"
    +"步骤在手动说明里。");
   return {__r:1,v:undefined};}
if(__fsL103532.__up.cfg.brand==="TP-LINK商用"){
   segFetch(__fsL103532.__up.base+"/cgi-bin/luci/;stok=/login?form=login",
    "username="+encodeURIComponent(__fsL103532.__up.cfg.user)
    +"&password="+encodeURIComponent(__fsL103532.__up.cfg.pass)).then(function(res){
    if(!res.readable){
     __fsL103532.__up.fail(2,res.error==="timeout"
      ?"登录请求超时，路由器没返回。检查账号密码和端口，或按下面手动步骤。"
      :"浏览器读不到路由器返回（跨域拦截）：TP商用各型号/固件接口不统一，"
       +"无法确认登录和下发结果，按失败处理，不假报成功。按下面手动步骤，"
       +"或换爱快用本地版一键。");
     return}
    if(res.text.indexOf("stok")<0){
     __fsL103532.__up.fail(2,"没拿到 TP 路由器登录令牌（HTTP "+res.status
      +"）：账号密码不对，或这个型号/固件的接口和常见商用版不同，不能一键。"
      +"按下面手动步骤。");
     return}
    __fsL103532.__up.setStep(2,"ok","已登录拿到令牌");
    __fsL103532.__up.setStep(3,"run","");
    __fsL103532.__up.fail(3,"TP商用各型号下发 VLAN/DHCP 的接口不统一，这个型号无法确认下发结果，"
     +"为不假报成功，停在这里。按下面手动步骤在后台建三个VLAN，参数都列好了。")});
   return {__r:1,v:undefined};}
void((segFetch(__fsL103532.__up.base+"/Action/login",JSON.stringify({
   username:__fsL103532.__up.cfg.user,passwd:md5hex(__fsL103532.__up.cfg.pass+"salt_11"),
   pass:btoa(__fsL103532.__up.cfg.pass),remember_password:""}))).then(__fsp103536(__fsL103532)));
}
function __fsd103535(Lup,__this,__args,reachable){var __fsL103532={__up:Lup,__this:__this,__args:__args};__fsL103532.reachable=reachable;var __hs=[__fsc103547];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
function __fsp103534(__fsL103532){return (function (reachable){return __fsd103535(__fsL103532,this,arguments,reachable)})}
function __fsc103548(__fsL103532){
__fsL103532.labels=(["校验品牌 / IP / 账号",
  "连接路由器管理口 "+__fsL103532.cfg.proto+"://"+__fsL103532.cfg.ip+":"+__fsL103532.cfg.port,
  "登录路由器（"+__fsL103532.cfg.brand+"接口）",
  "下发 VLAN10 店面 192.168.10.0/24 + DHCP + DNS",
  "下发 VLAN20 客人 192.168.20.0/24 + DHCP + DNS",
  "下发 VLAN30 监控 192.168.30.0/24 + DHCP + DNS",
  "下发客人隔离防火墙（客人禁访店面 / 监控）",
  "保存配置并查询验证三个 VLAN"]);
window._segJob={running:true,brand:__fsL103532.cfg.brand,result:"",reason:"",
  steps:__fsL103532.labels.map(function(l){return{label:l,status:"wait",detail:""}})};
render();
__fsL103532.card=(document.getElementById("segCard"));
if(__fsL103532.card)__fsL103532.card.scrollIntoView({block:"start"});
__fsL103532.base=(__fsL103532.cfg.proto+"://"+__fsL103532.cfg.ip+":"+__fsL103532.cfg.port);
__fsL103532.dns=({primary:__fsL103532.cfg.dns1||"223.5.5.5",secondary:__fsL103532.cfg.dns2||"223.6.6.6"});
__fsL103532.setStep(0,"run","");
if(__fsL103532.cfg.brand==="其它"){
  __fsL103532.fail(0,"其它/家用路由器不能一键：没有多VLAN、多DHCP池、网段隔离防火墙接口，"
   +"系统发不了。按下面手动说明开访客WiFi，或换爱快/TP-LINK商用/华三企业路由再一键。");
  return {__r:1,v:undefined};}
__fsL103532.setStep(0,"ok",__fsL103532.cfg.brand+" · "+__fsL103532.cfg.ip+":"+__fsL103532.cfg.port+" · 账号 "+__fsL103532.cfg.user);
__fsL103532.setStep(1,"run","正在连路由器…");
if(lanBlocked(__fsL103532.base+"/")){
  __fsL103532.fail(1,"当前是 https 页面，浏览器拦截向局域网 http 路由器发请求（混合内容），"
   +"下发不了。用本地版（http 或 file 打开本系统）再点一键；路由器若开了 https 管理，"
   +"可把协议改 https、端口改 443 再试（自签证书仍可能被浏览器拦）。或按下面手动步骤。");
  return {__r:1,v:undefined};}
void((segProbe(__fsL103532.base+"/")).then(__fsp103534(__fsL103532)));
}
function segRun(cfg){var __fsL103532={__this:this,__args:arguments};__fsL103532.cfg=cfg;var __hs=[__fsc103533,__fsc103548];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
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
