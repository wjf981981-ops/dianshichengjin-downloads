function gbkBytes(str){var m=gbkMap(),out=[];
 for(var i=0;i<str.length;i++){var ch=str.charAt(i),c=str.charCodeAt(i);
  if(c<0x80)out.push(c);
  else if(ch==="¥"||ch==="￥")out.push(0xA3,0xA4);
  else if(ch==="€")out.push(0x80);
  else if(m[ch])out.push(m[ch][0],m[ch][1]);
  else out.push(0x3F)}
 return out}
function charW(ch){if(ch==="¥"||ch==="￥")return 2;
 return ch.charCodeAt(0)>0xFF?2:1}
function wrapLine(line,cols){var out=[],cur="",w=0;
 for(var i=0;i<line.length;i++){var ch=line.charAt(i),cw=charW(ch);
  if(w+cw>cols&&cur){out.push(cur);cur="";w=0}
  cur+=ch;w+=cw}
 out.push(cur);return out}
function escposQr(out,data,qrSize){var d=gbkBytes(data);
 out.push(0x1D,0x28,0x6B,0x04,0x00,0x31,0x41,0x32,0x00);
 out.push(0x1D,0x28,0x6B,0x03,0x00,0x31,0x43,Math.min(12,Math.max(3,Math.round((qrSize||118)/20))));
 out.push(0x1D,0x28,0x6B,0x03,0x00,0x31,0x45,0x31);
 var len=d.length+3;
 out.push(0x1D,0x28,0x6B,len&0xFF,(len>>8)&0xFF,0x31,0x50,0x30);
 d.forEach(function(b){out.push(b)});
 out.push(0x1D,0x28,0x6B,0x03,0x00,0x31,0x51,0x30,0x0A)}
function __fsc104935(__fsL104932){
__fsL104932.line=(__fsL104932.raw.replace(/[\x00-\x08\x0B-\x1F\x7F]/g,"").replace(/\s+$/,""));
__fsL104932._bcm=(__fsL104932.line.trim().match(/^条码[:：]\s*([A-Za-z0-9\-]{4,32})$/));
if(__fsL104932._bcm){
   __fsL104932._bc=(__fsL104932._bcm[1]);
   __fsL104932.__up.out.push(0x1B,0x61,0x01,0x1D,0x48,0x02,0x1D,0x77,0x02,0x1D,0x68,0x50);
   if(/^\d{12,13}$/.test(__fsL104932._bc)){
    __fsL104932._ean=(__fsL104932._bc.slice(0,12));
    __fsL104932.__up.out.push(0x1D,0x6B,0x43,12);
    for(__fsL104932._bi=(0);__fsL104932._bi<12;__fsL104932._bi++)__fsL104932.__up.out.push(__fsL104932._ean.charCodeAt(__fsL104932._bi));
   }else{
    __fsL104932._c128=("{B"+__fsL104932._bc);
    __fsL104932.__up.out.push(0x1D,0x6B,0x49,__fsL104932._c128.length);
    for(__fsL104932._bj=(0);__fsL104932._bj<__fsL104932._c128.length;__fsL104932._bj++)__fsL104932.__up.out.push(__fsL104932._c128.charCodeAt(__fsL104932._bj)&0x7F);
   }
   __fsL104932.__up.out.push(0x0A,0x1B,0x61,0x00);return {__r:1,v:undefined};}
__fsL104932.qr=(null);
if(__fsL104932.line.indexOf("DSCJ1|CALL|")===0)__fsL104932.qr=__fsL104932.line.trim();
  else{__fsL104932.um=(__fsL104932.line.match(/https?:\/\/\S+/));
   if(__fsL104932.um&&(__fsL104932.line.indexOf("扫码")>=0||__fsL104932.line.trim()===__fsL104932.um[0]))__fsL104932.qr=__fsL104932.um[0]}
if(__fsL104932.qr){
   __fsL104932.label=(__fsL104932.line.replace(/https?:\/\/\S+/,"").replace(/[:：]\s*$/,"").trim());
   if(__fsL104932.label&&__fsL104932.label.indexOf("DSCJ1")<0){
    __fsL104932.__up.out.push(0x1B,0x61,0x01);
    gbkBytes(__fsL104932.label).forEach(function(b){__fsL104932.__up.out.push(b)});__fsL104932.__up.out.push(0x0A)}
   __fsL104932.__up.out.push(0x1B,0x61,0x01);escposQr(__fsL104932.__up.out,__fsL104932.qr,__fsL104932.__up.tc.qrSize);
   __fsL104932.__up.out.push(0x1B,0x61,0x00);return {__r:1,v:undefined};}
if(/^-{6,}$/.test(__fsL104932.line.trim())){
   gbkBytes(new Array(__fsL104932.__up.cols+1).join("-")).forEach(function(b){__fsL104932.__up.out.push(b)});
   __fsL104932.__up.out.push(0x0A);return {__r:1,v:undefined};}
__fsL104932.fSize=(ticketLineFontSize(__fsL104932.line,__fsL104932.__up.tc));
__fsL104932.fMag=(__fsL104932.fSize>=28?0x22:__fsL104932.fSize>=20?0x11:__fsL104932.fSize>=16?0x01:0);
}
function __fsc104936(__fsL104932){
__fsL104932.isHead=(__fsL104932.idx===0&&__fsL104932.line.trim()&&__fsL104932.line.length<=18);
__fsL104932.isBold=(__fsL104932.__up.tc.boldAmount&&/^(实付金额|应收金额|实收|合计|原价合计|优惠后菜品金额|应付合计|取餐号|等位号码|找零|今日实收|现金差额)/.test(__fsL104932.line.trim()));
if(__fsL104932.__up.tc.align==="center")__fsL104932.__up.out.push(0x1B,0x61,0x01);
if(__fsL104932.isHead)__fsL104932.__up.out.push(0x1B,0x61,0x01,0x1B,0x45,0x01,0x1D,0x21,0x11);
  else if(__fsL104932.isBold)__fsL104932.__up.out.push(0x1B,0x45,0x01);
if(__fsL104932.fMag&&!__fsL104932.isHead)__fsL104932.__up.out.push(0x1D,0x21,__fsL104932.fMag);
wrapLine(__fsL104932.line,(__fsL104932.isHead||__fsL104932.fMag>=0x11)?Math.floor(__fsL104932.__up.cols/2):__fsL104932.__up.cols).forEach(function(seg){
   gbkBytes(seg).forEach(function(b){__fsL104932.__up.out.push(b)});__fsL104932.__up.out.push(0x0A)});
if(__fsL104932.fMag&&!__fsL104932.isHead)__fsL104932.__up.out.push(0x1D,0x21,0x00);
}
function __fsc104937(__fsL104932){
if(__fsL104932.isHead)__fsL104932.__up.out.push(0x1D,0x21,0x00,0x1B,0x45,0x00,0x1B,0x61,0x00);
  else if(__fsL104932.isBold)__fsL104932.__up.out.push(0x1B,0x45,0x00)
}
function __fsd104934(Lup,__this,__args,raw,idx){var __fsL104932={__up:Lup,__this:__this,__args:__args};__fsL104932.raw=raw;__fsL104932.idx=idx;var __hs=[__fsc104935,__fsc104936,__fsc104937];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104932);if(__o&&__o.__r)return __o.v}}
function __fsp104933(__fsL104932){return (function (raw,idx){return __fsd104934(__fsL104932,this,arguments,raw,idx)})}
function __fsc104938(__fsL104932){
__fsL104932.tc=(ensureTicketCfg(__fsL104932.job.ticketType||classifyTicket(__fsL104932.job.title,__fsL104932.job.kind)));
__fsL104932.paper=((__fsL104932.pr&&__fsL104932.pr.paper)||__fsL104932.tc.paper||ensureReceiptCfg().paper||"80");
__fsL104932.cols=(__fsL104932.paper==="58"?32:48);
__fsL104932.out=([0x1B,0x40,0x1C,0x26,0x1B,0x74,0x00]);
__fsL104932.ls=(Math.round(24*(__fsL104932.tc.lineHeight||1.6)/1.6));
__fsL104932.out.push(0x1B,0x33,Math.min(80,Math.max(16,__fsL104932.ls)));
__fsL104932.marginDots=(Math.round((__fsL104932.tc.marginMm||0)*8));
__fsL104932.out.push(0x1D,0x4C,__fsL104932.marginDots&0xFF,(__fsL104932.marginDots>>8)&0xFF);
if(__fsL104932.pr&&__fsL104932.pr.density)__fsL104932.out.push(0x1D,0x28,0x4B,0x02,0x00,0x31,0x44,
Math.min(8,Math.max(1,parseInt(__fsL104932.pr.density,10)||4)));
__fsL104932.lines=(String(__fsL104932.job.content||__fsL104932.job.title||"")
  .replace(/[\x00-\x08\x0B-\x1F\x7F]/g,"").split("\n"));
void((__fsL104932.lines).forEach(__fsp104933(__fsL104932)));
__fsL104932.feed=(Math.min(10,Math.max(0,__fsL104932.tc.feedLines==null?3:__fsL104932.tc.feedLines)));
}
function __fsc104939(__fsL104932){
for(__fsL104932.fi=(0);__fsL104932.fi<__fsL104932.feed;__fsL104932.fi++)__fsL104932.out.push(0x0A);
__fsL104932.beeps=(Math.min(5,Math.max(0,parseInt(__fsL104932.tc.beepTimes,10)||0)));
if(__fsL104932.pr&&__fsL104932.pr.beepTimes!=null&&__fsL104932.pr.beepTimes!=="")__fsL104932.beeps=Math.min(5,Math.max(0,parseInt(__fsL104932.pr.beepTimes,10)||0));
if(__fsL104932.beeps)__fsL104932.out.push(0x1B,0x42,__fsL104932.beeps,0x02);
__fsL104932.wantDrawer=(__fsL104932.job.drawer!=null?__fsL104932.job.drawer:__fsL104932.tc.drawer);
}
function __fsc104940(__fsL104932){
if(__fsL104932.pr&&__fsL104932.pr.drawer&&__fsL104932.wantDrawer&&(__fsL104932.job.kind==="前台"||/结账单/.test(__fsL104932.job.title||"")))
__fsL104932.out.push(0x1B,0x70,(__fsL104932.pr.drawerPin||0),0x19,0xFA);
__fsL104932.cutMode=((__fsL104932.pr&&__fsL104932.pr.cutMode)||__fsL104932.tc.cut||"full");
}
function __fsc104941(__fsL104932){
if(__fsL104932.cutMode!=="none"&&(!__fsL104932.pr||__fsL104932.pr.cut!==false))
__fsL104932.out.push(0x1D,0x56,__fsL104932.cutMode==="partial"?0x01:0x42,0x00);
__fsL104932.out.push(0x1B,0x32);
return {__r:1,v:(__fsL104932.out)};
}
function escposBytes(job,pr){var __fsL104932={__this:this,__args:arguments};__fsL104932.job=job;__fsL104932.pr=pr;var __hs=[__fsc104938,__fsc104939,__fsc104940,__fsc104941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104932);if(__o&&__o.__r)return __o.v}}
function bytesToB64(bytes){var s="";
 for(var i=0;i<bytes.length;i+=8192)
  s+=String.fromCharCode.apply(null,bytes.slice(i,i+8192));
 return btoa(s)}
function nativePrintFn(){
 if(window.PCPosNative&&typeof window.PCPosNative.printRaw==="function")
  return function(p){return window.PCPosNative.printRaw(p)};
 if(window.electronAPI&&typeof window.electronAPI.printRaw==="function")
  return function(p){return window.electronAPI.printRaw(p)};
 if(window.api&&typeof window.api.printRaw==="function")
  return function(p){return window.api.printRaw(p)};
 return null}
function printerChannel(pr){
 if(!pr)return "agent";
 if(pr.channel&&pr.channel!=="auto")return pr.channel;
 if(nativePrintFn())return "native";
 var iface=pr.interface||(pr.ip?"网口":"USB");
 if(iface==="USB")return "usb";
 if(iface==="蓝牙")return "bt";
 if(iface==="串口")return "serial";
 return "agent"}
var PRINT_CHANNELS=[["auto","自动识别"],["native","本地版直连"],
["usb","USB直连"],["bt","蓝牙"],["serial","串口"],
["agent","网口·打印助手"],["driver","Windows驱动"],["cloud","云打印"]];
function printerChannelLabel(pr){
 var ch=printerChannel(pr);
 var name=(PRINT_CHANNELS.filter(function(x){return x[0]===ch})[0]||[])[1]||ch;
 var bound=ch==="usb"?(pr.usbVendorId?"已绑定":"未绑定")
  :ch==="bt"?(pr.btName||(pr.btId?"已绑定":"未绑定"))
  :ch==="serial"?(pr.serialVendorId?"已绑定":"未绑定")
  :ch==="agent"?((pr.ip||"")+" "+ensurePrintCfg().agentUrl)
  :"";
 return name+(bound?" · "+bound:"")}
function __fsc104943(__fsL104942){
__fsL104942.fn=(nativePrintFn());
if(!__fsL104942.fn)return {__r:1,v:(Promise.reject(new Error(
  "本地版没有提供打印桥接 printRaw，换 USB直连/网口打印助手/Windows驱动通道")))};
__fsL104942.r=__fsL104942.r;
try{__fsL104942.r=__fsL104942.fn({title:__fsL104942.title,text:__fsL104942.text,dataBase64:bytesToB64(__fsL104942.bytes),
  printer:{name:__fsL104942.pr.name,ip:__fsL104942.pr.ip||"",port:__fsL104942.pr.port||9100,
   interface:__fsL104942.pr.interface||"",kind:__fsL104942.pr.kind||""}})}
 catch(e){return {__r:1,v:(Promise.reject(new Error("本地版打印失败："+(e.message||e))))};}
}
function __fsc104944(__fsL104942){
return {__r:1,v:(Promise.resolve(__fsL104942.r).then(function(v){
  if(v===false||(v&&v.ok===false))throw new Error("本地版打印失败："
   +((v&&(v.error||v.message))||"检查打印机开机和连接"));
  var label="本地版直连";
  if(v&&v.confirmed===false)label+="·已发送未确认";
  if(v&&v.drawerBlocked)label+="·钱箱未开(无权限)";
  return label}))};
}
function sendNative(pr,bytes,title,text){var __fsL104942={__this:this,__args:arguments};__fsL104942.pr=pr;__fsL104942.bytes=bytes;__fsL104942.title=title;__fsL104942.text=text;var __hs=[__fsc104943,__fsc104944];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104942);if(__o&&__o.__r)return __o.v}}
function usbFind(pr){
 if(_usbDevs[pr.id])return Promise.resolve(_usbDevs[pr.id]);
 if(!(navigator.usb&&navigator.usb.getDevices))
  return Promise.reject(new Error("此浏览器不支持 USB 直连，用 Chrome 或本地版打开"));
 return navigator.usb.getDevices().then(function(list){
  var dev=list.filter(function(d){
   return (!pr.usbVendorId||d.vendorId===pr.usbVendorId)
    &&(!pr.usbProductId||d.productId===pr.usbProductId)
    &&(!pr.serial||!d.serialNumber||d.serialNumber===pr.serial)})[0];
  if(!dev)throw new Error("USB 打印机未绑定或没插好：到打印页点这台「编辑 → 绑定USB打印机」选一次，以后自动连");
  _usbDevs[pr.id]=dev;return dev})}
function sendUsb(pr,bytes){
 return usbFind(pr).then(function(dev){
  var chain=dev.opened?Promise.resolve():dev.open();
  return chain.then(function(){
   if(dev.configuration===null)return dev.selectConfiguration(1);
  }).then(function(){
   var iface=null,alt=null,ep=null;
   dev.configuration.interfaces.forEach(function(it){
    it.alternates.forEach(function(al){
     al.endpoints.forEach(function(e){
      if(e.direction==="out"&&e.type==="bulk"&&!ep){iface=it;alt=al;ep=e}})})});
   if(!ep)throw new Error("这台 USB 设备没有打印输出口，确认绑定的是热敏打印机");
   var claim=iface.claimed?Promise.resolve()
    :dev.claimInterface(iface.interfaceNumber);
   return claim.then(function(){
    if(alt.alternateSetting)
     return dev.selectAlternateInterface(iface.interfaceNumber,alt.alternateSetting);
   }).then(function(){
    var u8=new Uint8Array(bytes),off=0;
    function next(){if(off>=u8.length)return Promise.resolve();
     var part=u8.slice(off,off+16384);off+=part.length;
     return dev.transferOut(ep.endpointNumber,part).then(function(r){
      if(r.status!=="ok")throw new Error("USB 发送状态 "+r.status);
      return next()})}
    return next()})});
 }).then(function(){return "USB直连"})
 .catch(function(e){delete _usbDevs[pr.id];
  throw new Error(e.message&&/未绑定|不支持|输出口/.test(e.message)
   ?e.message:"USB 打印失败："+(e.message||e)+"（检查开机、USB线、纸）")})}
var BT_SERVICES=[0x18F0,0xFF00,0xFFE0,0x180A];
function btFind(pr){
 if(_btDevs[pr.id])return Promise.resolve(_btDevs[pr.id]);
 if(!(navigator.bluetooth&&navigator.bluetooth.getDevices))
  return Promise.reject(new Error("蓝牙打印机未绑定：到打印页点这台「编辑 → 绑定蓝牙打印机」选一次"));
 return navigator.bluetooth.getDevices().then(function(list){
  var dev=list.filter(function(d){return pr.btId&&d.id===pr.btId})[0]
   ||list.filter(function(d){return pr.btName&&d.name===pr.btName})[0];
  if(!dev)throw new Error("蓝牙打印机未绑定或不在附近：到打印页点这台「编辑 → 绑定蓝牙打印机」重新选");
  _btDevs[pr.id]=dev;return dev})}
function sendBt(pr,bytes){
 return btFind(pr).then(function(dev){
  return dev.gatt.connect().then(function(server){
   var idx=0;
   function trySvc(){
    if(idx>=BT_SERVICES.length)
     throw new Error("这台蓝牙设备没有打印服务，确认是蓝牙热敏打印机");
    return server.getPrimaryService(BT_SERVICES[idx++])
     .then(function(svc){return svc.getCharacteristics()})
     .then(function(chars){
      var ch=chars.filter(function(c){
       return c.properties&&(c.properties.write
        ||c.properties.writeWithoutResponse)})[0];
      if(!ch)return trySvc();
      var u8=new Uint8Array(bytes),off=0;
      function next(){if(off>=u8.length)return Promise.resolve();
       var part=u8.slice(off,off+100);off+=part.length;
       var w=ch.properties.write&&ch.writeValueWithResponse
        ?ch.writeValueWithResponse(part):ch.writeValue(part);
       return w.then(function(){
        return new Promise(function(r){setTimeout(r,12)}).then(next)})}
      return next()})
     .catch(function(e){
      if(e.message&&/没有打印服务/.test(e.message))throw e;
      return trySvc()})}
   return trySvc()});
 }).then(function(){return "蓝牙"})
 .catch(function(e){throw new Error(e.message&&/未绑定|没有打印服务/.test(e.message)
  ?e.message:"蓝牙打印失败："+(e.message||e)+"（检查开机、蓝牙、距离）")})}
function serialFind(pr){
 if(_serialPorts[pr.id])return Promise.resolve(_serialPorts[pr.id]);
 if(!(navigator.serial&&navigator.serial.getPorts))
  return Promise.reject(new Error("此浏览器不支持串口打印，用 Chrome 或本地版打开"));
 return navigator.serial.getPorts().then(function(list){
  var port=list.filter(function(p){var info=p.getInfo?p.getInfo():{};
   return (!pr.serialVendorId||info.usbVendorId===pr.serialVendorId)
    &&(!pr.serialProductId||info.usbProductId===pr.serialProductId)})[0];
  if(!port)throw new Error("串口打印机未绑定：到打印页点这台「编辑 → 绑定串口打印机」选一次");
  _serialPorts[pr.id]=port;return port})}
function sendSerial(pr,bytes){
 return serialFind(pr).then(function(port){
  var open=_serialOpen[pr.id]?Promise.resolve()
   :port.open({baudRate:pr.baud||9600}).then(function(){_serialOpen[pr.id]=true});
  return open.then(function(){
   var writer=port.writable.getWriter();
   return writer.write(new Uint8Array(bytes)).then(function(){
    writer.releaseLock()})});
 }).then(function(){return "串口"})
 .catch(function(e){delete _serialOpen[pr.id];
  throw new Error(e.message&&/未绑定|不支持/.test(e.message)
   ?e.message:"串口打印失败："+(e.message||e)+"（检查串口线和波特率）")})}
function __fsc104946(__fsL104945){
__fsL104945.cfg=(ensurePrintCfg());
__fsL104945.url=(String(__fsL104945.cfg.agentUrl||"").replace(/\/+$/,""));
if(!__fsL104945.url)return {__r:1,v:(Promise.reject(new Error(
  "没填打印助手地址：到打印页「真打印通道」填本机打印助手地址")))};
if(!__fsL104945.pr.ip)return {__r:1,v:(Promise.reject(new Error(
  "这台打印机没填 IP，网口打印要先填打印机 IP")))};
__fsL104945.ctrl=(window.AbortController?new AbortController():null);
__fsL104945.timer=(setTimeout(function(){if(__fsL104945.ctrl)__fsL104945.ctrl.abort()},4000));
__fsL104945.headers=({"Content-Type":"application/json"});
if(__fsL104945.cfg.agentToken)__fsL104945.headers["X-Print-Token"]=__fsL104945.cfg.agentToken;
}
function __fsc104947(__fsL104945){
return {__r:1,v:(fetch(__fsL104945.url+"/print",{method:"POST",headers:__fsL104945.headers,
  signal:__fsL104945.ctrl?__fsL104945.ctrl.signal:undefined,
  body:JSON.stringify({ip:__fsL104945.pr.ip,port:__fsL104945.pr.port||9100,title:__fsL104945.title,
   printerName:__fsL104945.pr.name,dataBase64:bytesToB64(__fsL104945.bytes),text:__fsL104945.text})})
 .then(function(r){clearTimeout(__fsL104945.timer);
  return r.text().then(function(t){var d={};
   try{d=t?JSON.parse(t):{}}catch(e){}
   if(!r.ok||d.ok===false)
    throw new Error("打印助手返回失败："+(d.error||d.message||("HTTP "+r.status))
     +"（检查打印机 "+__fsL104945.pr.ip+":"+(__fsL104945.pr.port||9100)+" 开机、网线、纸）");
   var label="网口·打印助手";
   if(d.confirmed===false)label+="·已发送未确认";
   if(d.drawerBlocked)label+="·钱箱未开(无权限)";
   return label})})
 .catch(function(e){clearTimeout(__fsL104945.timer);
  if(e.message&&/打印助手返回失败/.test(e.message))throw e;
  /* 超时/断连时助手可能已出单: 标 ambiguous 禁自动重试防重复出单 */
  var err=new Error("打印助手没回结果，可能已出单，先看打印机有没有这张单，"
   +"没有再手动补打（检查打印机后补打）");
  err.ambiguous=true;throw err}))};
}
function sendAgent(pr,bytes,title,text){var __fsL104945={__this:this,__args:arguments};__fsL104945.pr=pr;__fsL104945.bytes=bytes;__fsL104945.title=title;__fsL104945.text=text;var __hs=[__fsc104946,__fsc104947];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104945);if(__o&&__o.__r)return __o.v}}
function sendDriver(pr,bytes,title,text){
 if(window.electronAPI&&typeof window.electronAPI.printDriver==="function"){
  return window.electronAPI.printDriver({title:title,text:text,
   printer:{name:pr.name,paper:pr.paper||"80"}}).then(function(v){
   if(v&&v.ok===false)throw new Error("Windows驱动打印失败："+(v.error||"检查打印机和驱动"));
   return "Windows驱动"+(v&&v.confirmed===false?"·已发送未确认":"")})}
 return new Promise(function(resolve,reject){
  var paper=(pr&&pr.paper)||ensureReceiptCfg().paper||"80";
  var ifr=document.createElement("iframe");
  ifr.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  var body=String(text||title||"").split("\n").filter(function(l){
   return l.indexOf("DSCJ1|CALL|")!==0}).join("\n");
  ifr.srcdoc="<!doctype html><html><head><meta charset=utf-8><style>"
   +"@page{size:"+(paper==="58"?"58mm":"80mm")+" auto;margin:0}"
   +"body{margin:0;padding:2mm;font-family:monospace;font-size:12px;"
   +"line-height:1.5;white-space:pre-wrap;word-break:break-all}"
   +"</style></head><body>"+esc(body)+"<script>/*ios-pwa-guide*/(function(){try{var ua=navigator.userAgent;if(!/iphone|ipad/i.test(ua))return;if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)return;if(localStorage.getItem('iosPwaGuideOff')==='1')return;var d=document.createElement('div');d.id='iosPwaGuide';d.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99999;background:#141519;color:#f5efe6;border:1px solid #c9a86a;border-radius:14px;padding:12px 44px 12px 14px;font-size:14px;line-height:1.5;box-shadow:0 10px 30px rgba(0,0,0,.35)';d.innerHTML='点 Safari 分享按钮，再点「添加到主屏幕」，即可全屏使用。<button aria-label=\"关闭\" style=\"position:absolute;right:8px;top:8px;width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:#e8cf93;font-size:18px\">×</button>';d.querySelector('button').onclick=function(){localStorage.setItem('iosPwaGuideOff','1');d.remove()};document.body.appendChild(d)}catch(e){}})();<\/script></body></html>";
  ifr.onload=function(){
   try{ifr.contentWindow.focus();ifr.contentWindow.print();
    resolve("Windows驱动·已发送未确认")}
   catch(e){reject(new Error("Windows 打印窗口没打开，用本地版或 Chrome 打开再试"))}
   setTimeout(function(){ifr.remove()},60000)};
  document.body.appendChild(ifr)})}
function sendCloudPrint(pr,bytes,title,text){
var cfg=ensurePrintSettings(),url=(cfg.cloudPrintUrl||"").trim();
if(!url)return Promise.reject(new Error(
"云打印接口还没填：到打印页「打印设置」填云打印接口地址和这台的云设备号"));
if(!pr.cloudId)return Promise.reject(new Error(
"这台打印机没填云设备号：点「编辑」填云打印设备号"));
var headers={"Content-Type":"application/json"};
if(cfg.cloudPrintToken)headers["X-Print-Token"]=cfg.cloudPrintToken;
var ctrl=window.AbortController?new AbortController():null;
var timer=setTimeout(function(){if(ctrl)ctrl.abort()},8000);
return fetch(url,{method:"POST",headers:headers,signal:ctrl?ctrl.signal:undefined,
body:JSON.stringify({deviceId:pr.cloudId,title:title,text:text,
dataBase64:bytesToB64(bytes),printerName:pr.name})})
.then(function(r){return r.text().then(function(t){
var d={};try{d=t?JSON.parse(t):{}}catch(e){}
if(!r.ok||d.ok===false)throw new Error("云打印返回失败："
+(d.error||d.message||("HTTP "+r.status)));
return "云打印"})})
.then(function(v){clearTimeout(timer);return v})
.catch(function(e){clearTimeout(timer);
if(e.message&&/云打印返回失败/.test(e.message))throw e;
var err=new Error("云打印没回结果，可能已出单，先看打印机有没有这张单，没有再手动补打");
err.ambiguous=true;throw err})}
function sendToPrinter(pr,bytes,title,text){
 var ch=printerChannel(pr);
 if(ch==="native")return sendNative(pr,bytes,title,text);
 if(ch==="usb")return sendUsb(pr,bytes);
 if(ch==="bt")return sendBt(pr,bytes);
 if(ch==="serial")return sendSerial(pr,bytes);
 if(ch==="driver")return sendDriver(pr,bytes,title,text);
if(ch==="cloud")return sendCloudPrint(pr,bytes,title,text);
 return sendAgent(pr,bytes,title,text)}
function __fsc104949(__fsL104948){
__fsL104948.opts=__fsL104948.opts||{};
__fsL104948.title=retailText(__fsL104948.title);
__fsL104948.content=retailText(__fsL104948.content||"");
__fsL104948.type=(__fsL104948.opts.ticketType||classifyTicket(__fsL104948.title,__fsL104948.kind));
__fsL104948.tc=(ensureTicketCfg(__fsL104948.type));__fsL104948.ps=(ensurePrintSettings());
if(__fsL104948.opts.auto&&(!__fsL104948.tc.enabled||!__fsL104948.tc.autoPrint)){
return {__r:1,v:({skipped:true,printerName:"未打印（"+ticketLabel(__fsL104948.type)+"自动打印已关）",
title:__fsL104948.title,ticketType:__fsL104948.type})};}
__fsL104948.useKind=(__fsL104948.tc.printerKind&&__fsL104948.tc.printerKind!=="跟随"&&!__fsL104948.opts.keepKind
?__fsL104948.tc.printerKind:(__fsL104948.kind||"前台"));
}
function __fsc104950(__fsL104948){
__fsL104948.pr=(__fsL104948.opts.printerId
?(S.printers.filter(function(x){return x.id===__fsL104948.opts.printerId})[0]
  ||printerFor(__fsL104948.useKind,__fsL104948.area,__fsL104948.opts))
:(__fsL104948.tc.printerId?S.printers.filter(function(x){
  return x.id===__fsL104948.tc.printerId&&(!__fsL104948.area||!(x.areas||[]).length||(x.areas||[]).indexOf(__fsL104948.area)>=0)})[0]:null)
||printerFor(__fsL104948.useKind,__fsL104948.area,__fsL104948.opts));
__fsL104948.copies=(Math.min(9,Math.max(1,parseInt(
__fsL104948.opts.copies!=null?__fsL104948.opts.copies:__fsL104948.tc.copies,10)||1)));
__fsL104948.finalContent=(applyTicketText(__fsL104948.title,__fsL104948.content,__fsL104948.type,__fsL104948.opts));
__fsL104948.first=(null);
}
function __fsc104951(__fsL104948){
for(__fsL104948.ci=(0);__fsL104948.ci<__fsL104948.copies;__fsL104948.ci++){
__fsL104948.job=({id:uid("pj"),title:__fsL104948.title+(__fsL104948.copies>1?"（第"+(__fsL104948.ci+1)+"/"+__fsL104948.copies+"份）":""),
content:__fsL104948.finalContent,kind:__fsL104948.useKind,area:__fsL104948.area||"",
ticketType:__fsL104948.type,cat:__fsL104948.opts.cat||"",drawer:__fsL104948.opts.drawer,copies:__fsL104948.copies,copyIndex:__fsL104948.ci+1,
printerId:__fsL104948.pr?__fsL104948.pr.id:"",printerName:__fsL104948.pr?((__fsL104948.pr.code?__fsL104948.pr.code+" ":"")+__fsL104948.pr.name):"无打印机",
status:"queued",retries:0,createdAt:nowT(),lastError:"",nextRetry:0,
forceAlert:__fsL104948.opts.forceAlert,reprint:!!__fsL104948.opts.reprint});
S.printQueue.unshift(__fsL104948.job);printRecordOf(__fsL104948.job);
if(!__fsL104948.first)__fsL104948.first=__fsL104948.job;
(function(j){
var delay=((__fsL104948.ps.printDelaySec||0)+(__fsL104948.tc.delaySec||0))*1000;
if(delay>0)setTimeout(function(){processPrintJob(j,true)},delay);
else processPrintJob(j,true)})(__fsL104948.job)}
save();
return {__r:1,v:(__fsL104948.first)};
}
function enqueuePrint(title,content,kind,area,opts){var __fsL104948={__this:this,__args:arguments};__fsL104948.title=title;__fsL104948.content=content;__fsL104948.kind=kind;__fsL104948.area=area;__fsL104948.opts=opts;var __hs=[__fsc104949,__fsc104950,__fsc104951];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104948);if(__o&&__o.__r)return __o.v}}
function printJobFail(job,pr,msg,alertUser,ambiguous){
 job.status="failed";job.retries++;job.lastError=msg;
 if(ambiguous)job.noAutoRetry=true;
 /* 补打队列封顶：离线一周失败单无限堆积会撑爆存档，只留最近200个待补打 */
 if(S.printQueue.length>220){var _keep=0;
  S.printQueue=S.printQueue.filter(function(j){
   if(j.status==="done")return false;
   return ++_keep<=200})}
 job.nextRetry=Date.now()+(ensurePrintSettings().retrySec||30)*1000;
 var frec=printRecordOf(job);
 frec.status="失败待补打";frec.retries=job.retries;frec.lastError=msg;
 frec.printerName=job.printerName;frec.updatedAt=printRecTime();
 S.printFaults.unshift({id:uid("pf"),t:new Date().toLocaleString("zh-CN",{hour12:false}),
  printer:job.printerName,type:msg,jobId:job.id,title:job.title,resolved:false});
 S.printFaults=S.printFaults.slice(0,100);
 log("打印故障",job.title+" · "+job.printerName+" · "+msg);
 if(ensurePrintSettings().faultVoice)
announce("print","打印故障，"+job.printerName+"，单据已保留在补打队列，请检查打印机");
 save();renderNav();
 var key=pr?pr.id:job.printerName;
 if(alertUser&&ensurePrintSettings().faultModal&&(job.forceAlert||!_printFaultShown[key])){
  _printFaultShown[key]=true;printFaultModal(job)}
 else if(job.retries>=(ensurePrintSettings().maxRetries||5))
toast("打印仍失败："+job.title+"，已停止自动重试，到打印页补打");
 else toast("打印失败已进补打队列："+job.title+"（"+msg+"）");
 if(view==="printers")render();
 return false}
var _printChains={};
