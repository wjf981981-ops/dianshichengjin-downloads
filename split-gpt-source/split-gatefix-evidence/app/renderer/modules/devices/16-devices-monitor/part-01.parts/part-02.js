function ipConflictList(){
 var plan=netPlan(),list=allDeviceIps(),out=[];
 var storeSeg=subnetSeg(plan.storeSubnet),guestSeg=subnetSeg(plan.guestSubnet);
 if(storeSeg&&storeSeg===guestSeg)
  out.push({kind:"subnet",text:"客人网段和店面网段重了（都是 "
   +storeSeg+".0/24），客人能摸到店面设备"});
 if(String(plan.storeVlan)===String(plan.guestVlan))
  out.push({kind:"vlan",text:"客人VLAN和店面VLAN用了同一个ID（"
   +plan.storeVlan+"），分不开"});
 var byIp={};
 list.forEach(function(d){(byIp[d.ip]=byIp[d.ip]||[]).push(d)});
 Object.keys(byIp).forEach(function(ip){
  if(byIp[ip].length>1)out.push({kind:"dup",ip:ip,
   text:"IP冲突 "+ip+"："+byIp[ip].map(function(d){
    return d.name+"（"+d.type+"）"}).join("、")+" 共用一个IP"})});
 list.forEach(function(d){
  var p=ipParts(d.ip);
  if(guestSeg&&segOf(d.ip)===guestSeg)
   out.push({kind:"guest-seg",ip:d.ip,obj:d.obj,
    text:d.name+"（"+d.type+"）在客人网段 "+d.ip+"，店面设备应放店面网段"});
  else if(storeSeg&&segOf(d.ip)===storeSeg&&d.obj
    &&p[3]>=plan.storeDhcpStart&&p[3]<=plan.storeDhcpEnd)
   out.push({kind:"dhcp-pool",ip:d.ip,obj:d.obj,
    text:d.name+"（"+d.type+"）固定IP "+d.ip+" 落在DHCP池（."
     +plan.storeDhcpStart+"-."+plan.storeDhcpEnd+"）里，容易被自动分配撞上"});
  if(d.ip===plan.storeGateway||d.ip===plan.guestGateway)
   out.push({kind:"gateway",ip:d.ip,obj:d.obj,
    text:d.name+"（"+d.type+"）用了网关IP "+d.ip})});
 return out}
function freeStaticIp(used){
 var plan=netPlan(),seg=subnetSeg(plan.storeSubnet)||"192.168.1";
 for(var i=11;i<=99;i++){var ip=seg+"."+i;
  if(!used[ip]&&ip!==plan.storeGateway)return ip}
 for(var j=2;j<=254;j++){var ip2=seg+"."+j;
  if(!used[ip2]&&ip2!==plan.storeGateway
   &&!(j>=plan.storeDhcpStart&&j<=plan.storeDhcpEnd))return ip2}
 return null}
/* ---------- 一键自动划分网段：真向企业路由器下发 ----------
   方案固定：VLAN10 店面 192.168.10.0/24、VLAN20 客人 192.168.20.0/24、
   VLAN30 监控 192.168.30.0/24，各带 DHCP/DNS，客人隔离防火墙禁访店面/监控。
   爱快走其 Web 接口（/Action/login + /Action/call）逐项下发；
   TP-LINK商用各型号/固件接口不统一、华三要 SSH 命令行、其它/家用没有
   多VLAN接口，这三种明确提示不能一键并给手动步骤/脚本。
   只有路由器返回可读的成功结果、且查询验证到三个 VLAN 才算成功；
   跨域读不到返回、https 拦截局域网 http、连不上、账号密码错，都按失败
   显示真实原因，绝不假报成功。路由器密码只放内存，不存进数据。 */
var SEG_SCHEME=[
 {key:"store",name:"店面",vlan:10,seg:"192.168.10",gateway:"192.168.10.1",
  dhcpStart:150,dhcpEnd:250,note:"收银机、打印机、服务员手机、AP管理"},
 {key:"guest",name:"客人",vlan:20,seg:"192.168.20",gateway:"192.168.20.1",
  dhcpStart:100,dhcpEnd:250,note:"客人手机扫码上网，和店面/监控隔离"},
 {key:"cam",name:"监控",vlan:30,seg:"192.168.30",gateway:"192.168.30.1",
  dhcpStart:100,dhcpEnd:250,note:"摄像头、硬盘录像机"}];
function routerCfg(){
 if(!S.settings.routerCfg)S.settings.routerCfg=
  {brand:"爱快",proto:"http",ip:"192.168.1.1",port:80,user:"admin",lan:"lan1"};
 return S.settings.routerCfg}
function segDns(){
 var d=curDns();
 return{primary:d.primary||"223.5.5.5",secondary:d.secondary||"223.6.6.6"}}
function md5hex(str){
 function rl(v,s){return (v<<s)|(v>>>(32-s))}
 var SH=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
  5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
  4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
  6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
 var K=[],i;
 for(i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);
 var utf=unescape(encodeURIComponent(String(str))),bytes=[];
 for(i=0;i<utf.length;i++)bytes.push(utf.charCodeAt(i)&255);
 var bitLen=bytes.length*8;
 bytes.push(128);
 while(bytes.length%64!==56)bytes.push(0);
 for(i=0;i<4;i++)bytes.push((bitLen>>>(8*i))&255);
 for(i=0;i<4;i++)bytes.push(0);
 var a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
 for(var off=0;off<bytes.length;off+=64){
  var M=[];
  for(i=0;i<16;i++)M[i]=(bytes[off+i*4]|(bytes[off+i*4+1]<<8)
   |(bytes[off+i*4+2]<<16)|(bytes[off+i*4+3]<<24))>>>0;
  var A=a0,B=b0,C=c0,D=d0;
  for(i=0;i<64;i++){
   var F,g;
   if(i<16){F=(B&C)|(~B&D);g=i}
   else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}
   else if(i<48){F=B^C^D;g=(3*i+5)%16}
   else{F=C^(B|~D);g=(7*i)%16}
   F=(F+A+K[i]+M[g])>>>0;
   A=D;D=C;C=B;B=(B+rl(F,SH[i]))>>>0}
  a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0}
 function hexLE(v){var s="";
  for(var j=0;j<4;j++){var b=(v>>>(8*j))&255;
   s+=(b<16?"0":"")+b.toString(16)}return s}
 return hexLE(a0)+hexLE(b0)+hexLE(c0)+hexLE(d0)}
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
