function ensurePrintRecords(){
 if(!Array.isArray(S.printRecords))S.printRecords=[];
 if(S.printRecords.length)return S.printRecords;
 var seen={};
 (S.printQueue||[]).forEach(function(j){
  seen[j.id]=1;
  S.printRecords.push({id:uid("pr"),jobId:j.id,title:j.title||"打印单据",
   content:j.content||"",kind:j.kind||"",area:j.area||"",
   cat:j.cat||"",ticketType:j.ticketType||"",copies:j.copies||1,
   drawer:j.drawer,printerId:j.printerId||"",printerName:j.printerName||"",
   status:j.status==="done"?"成功":"失败待补打",
   retries:j.retries||0,lastError:j.lastError||"",
   createdAt:j.createdAt||"",doneAt:j.doneAt||""})});
 (S.printFaults||[]).forEach(function(f){
  if(f.jobId&&seen[f.jobId])return;
  if(f.jobId)seen[f.jobId]=1;
  S.printRecords.push({id:uid("pr"),jobId:f.jobId||"",title:f.title||"打印单据",
   content:"",kind:"",area:"",printerId:"",printerName:f.printer||"",
   status:f.resolved?"已补打成功":"失败待补打",
   retries:0,lastError:f.type||"",createdAt:f.t||"",doneAt:""})});
 return S.printRecords}
function printRecordOf(job){
 ensurePrintRecords();
 var rec=S.printRecords.filter(function(r){return r.jobId===job.id})[0];
 if(!rec){
  var pr=S.printers.filter(function(x){return x.id===job.printerId})[0];
  rec={id:uid("pr"),jobId:job.id,title:job.title||"打印单据",
   content:job.content||"",kind:job.kind||(pr?printerCat(pr.kind).cat:""),
   area:job.area||"",cat:job.cat||"",ticketType:job.ticketType||"",
   copies:job.copies||1,drawer:job.drawer,printerId:job.printerId||"",
   printerName:job.printerName||"",status:"待打印",
   retries:job.retries||0,lastError:"",createdAt:printRecTime(),doneAt:""};
  S.printRecords.unshift(rec);
  S.printRecords=S.printRecords.slice(0,ensurePrintSettings().recordKeep||300)}
 return rec}
/* ---------- 真打印：ESC/POS 字节真发到打印机 ----------
   通道：本地版桥接 printRaw / USB直连(WebUSB) / 蓝牙(WebBluetooth) /
   串口(Web Serial) / 网口打印助手(本机HTTP转发9100) / Windows驱动。
   发不出去就进补打队列如实报错，绝不假装打印成功。 */
function ensurePrintCfg(){
 if(!S.printCfg)S.printCfg={};
 var c=S.printCfg;
 if(c.agentUrl===undefined)c.agentUrl="http://127.0.0.1:18080";
 if(c.agentToken===undefined)c.agentToken="";
 return c}
var _usbDevs={},_btDevs={},_serialPorts={},_serialOpen={},
 _printSending={},_printFaultShown={};
var _gbkMap=null;
function gbkMap(){if(_gbkMap)return _gbkMap;_gbkMap={};
 try{var dec=new TextDecoder("gbk");
  for(var lead=0x81;lead<=0xFE;lead++){var bytes=[];
   for(var t=0x40;t<=0xFE;t++){if(t===0x7F)continue;bytes.push(lead,t,0x7C)}
   var s=dec.decode(new Uint8Array(bytes)).split("|"),idx=0;
   for(var t2=0x40;t2<=0xFE;t2++){if(t2===0x7F)continue;var ch=s[idx++];
    if(ch&&ch.length===1&&ch!=="\uFFFD"&&!_gbkMap[ch])_gbkMap[ch]=[lead,t2]}}}
 catch(e){}
 return _gbkMap}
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
function escposBytes(job,pr){
var tc=ensureTicketCfg(job.ticketType||classifyTicket(job.title,job.kind));
var paper=(pr&&pr.paper)||tc.paper||ensureReceiptCfg().paper||"80";
var cols=paper==="58"?32:48;
var out=[0x1B,0x40,0x1C,0x26,0x1B,0x74,0x00];
/* 行距 / 左边距 / 浓度（部分机型支持，不支持的自动忽略） */
var ls=Math.round(24*(tc.lineHeight||1.6)/1.6);
out.push(0x1B,0x33,Math.min(80,Math.max(16,ls)));
var marginDots=Math.round((tc.marginMm||0)*8);
out.push(0x1D,0x4C,marginDots&0xFF,(marginDots>>8)&0xFF);
if(pr&&pr.density)out.push(0x1D,0x28,0x4B,0x02,0x00,0x31,0x44,
Math.min(8,Math.max(1,parseInt(pr.density,10)||4)));
 /* T469 内容控制符过滤: ESC/GS/DLE等指令字节一律剥掉, 防内容注入打印机指令(开钱箱/切纸) */
 var lines=String(job.content||job.title||"")
  .replace(/[\x00-\x08\x0B-\x1F\x7F]/g,"").split("\n");
 lines.forEach(function(raw,idx){
  var line=raw.replace(/[\x00-\x08\x0B-\x1F\x7F]/g,"").replace(/\s+$/,"");
  /* T472: 条码行发真 ESC/POS 条码指令(GS k), 不是只有文字: 12/13位数字走EAN-13,
     其余走CODE128({B); GS H=2条码下印号码, GS w模块宽2, GS h高80 */
  var _bcm=line.trim().match(/^条码[:：]\s*([A-Za-z0-9\-]{4,32})$/);
  if(_bcm){
   var _bc=_bcm[1];
   out.push(0x1B,0x61,0x01,0x1D,0x48,0x02,0x1D,0x77,0x02,0x1D,0x68,0x50);
   if(/^\d{12,13}$/.test(_bc)){
    var _ean=_bc.slice(0,12);
    out.push(0x1D,0x6B,0x43,12);
    for(var _bi=0;_bi<12;_bi++)out.push(_ean.charCodeAt(_bi));
   }else{
    var _c128="{B"+_bc;
    out.push(0x1D,0x6B,0x49,_c128.length);
    for(var _bj=0;_bj<_c128.length;_bj++)out.push(_c128.charCodeAt(_bj)&0x7F);
   }
   out.push(0x0A,0x1B,0x61,0x00);return}
  var qr=null;
  if(line.indexOf("DSCJ1|CALL|")===0)qr=line.trim();
  else{var um=line.match(/https?:\/\/\S+/);
   if(um&&(line.indexOf("扫码")>=0||line.trim()===um[0]))qr=um[0]}
  if(qr){
   var label=line.replace(/https?:\/\/\S+/,"").replace(/[:：]\s*$/,"").trim();
   if(label&&label.indexOf("DSCJ1")<0){
    out.push(0x1B,0x61,0x01);
    gbkBytes(label).forEach(function(b){out.push(b)});out.push(0x0A)}
   out.push(0x1B,0x61,0x01);escposQr(out,qr,tc.qrSize);
   out.push(0x1B,0x61,0x00);return}
  if(/^-{6,}$/.test(line.trim())){
   gbkBytes(new Array(cols+1).join("-")).forEach(function(b){out.push(b)});
   out.push(0x0A);return}
  var fSize=ticketLineFontSize(line,tc);
  var fMag=fSize>=28?0x22:fSize>=20?0x11:fSize>=16?0x01:0;
  var isHead=idx===0&&line.trim()&&line.length<=18;
var isBold=tc.boldAmount&&/^(实付金额|应收金额|实收|合计|原价合计|优惠后菜品金额|应付合计|取餐号|等位号码|找零|今日实收|现金差额)/.test(line.trim());
if(tc.align==="center")out.push(0x1B,0x61,0x01);
  if(isHead)out.push(0x1B,0x61,0x01,0x1B,0x45,0x01,0x1D,0x21,0x11);
  else if(isBold)out.push(0x1B,0x45,0x01);
  if(fMag&&!isHead)out.push(0x1D,0x21,fMag);
  wrapLine(line,(isHead||fMag>=0x11)?Math.floor(cols/2):cols).forEach(function(seg){
   gbkBytes(seg).forEach(function(b){out.push(b)});out.push(0x0A)});
  if(fMag&&!isHead)out.push(0x1D,0x21,0x00);
  if(isHead)out.push(0x1D,0x21,0x00,0x1B,0x45,0x00,0x1B,0x61,0x00);
  else if(isBold)out.push(0x1B,0x45,0x00)});
 var feed=Math.min(10,Math.max(0,tc.feedLines==null?3:tc.feedLines));
for(var fi=0;fi<feed;fi++)out.push(0x0A);
var beeps=Math.min(5,Math.max(0,parseInt(tc.beepTimes,10)||0));
if(pr&&pr.beepTimes!=null&&pr.beepTimes!=="")beeps=Math.min(5,Math.max(0,parseInt(pr.beepTimes,10)||0));
if(beeps)out.push(0x1B,0x42,beeps,0x02);
var wantDrawer=job.drawer!=null?job.drawer:tc.drawer;
if(pr&&pr.drawer&&wantDrawer&&(job.kind==="前台"||/结账单/.test(job.title||"")))
out.push(0x1B,0x70,(pr.drawerPin||0),0x19,0xFA);
var cutMode=(pr&&pr.cutMode)||tc.cut||"full";
if(cutMode!=="none"&&(!pr||pr.cut!==false))
out.push(0x1D,0x56,cutMode==="partial"?0x01:0x42,0x00);
out.push(0x1B,0x32);
return out}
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
function sendNative(pr,bytes,title,text){
 var fn=nativePrintFn();
 if(!fn)return Promise.reject(new Error(
  "本地版没有提供打印桥接 printRaw，换 USB直连/网口打印助手/Windows驱动通道"));
 var r;
 try{r=fn({title:title,text:text,dataBase64:bytesToB64(bytes),
  printer:{name:pr.name,ip:pr.ip||"",port:pr.port||9100,
   interface:pr.interface||"",kind:pr.kind||""}})}
 catch(e){return Promise.reject(new Error("本地版打印失败："+(e.message||e)))}
 return Promise.resolve(r).then(function(v){
  if(v===false||(v&&v.ok===false))throw new Error("本地版打印失败："
   +((v&&(v.error||v.message))||"检查打印机开机和连接"));
  var label="本地版直连";
  if(v&&v.confirmed===false)label+="·已发送未确认";
  if(v&&v.drawerBlocked)label+="·钱箱未开(无权限)";
  return label})}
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
function sendAgent(pr,bytes,title,text){
 var cfg=ensurePrintCfg();
 var url=String(cfg.agentUrl||"").replace(/\/+$/,"");
 if(!url)return Promise.reject(new Error(
  "没填打印助手地址：到打印页「真打印通道」填本机打印助手地址"));
 if(!pr.ip)return Promise.reject(new Error(
  "这台打印机没填 IP，网口打印要先填打印机 IP"));
 var ctrl=window.AbortController?new AbortController():null;
 var timer=setTimeout(function(){if(ctrl)ctrl.abort()},4000);
 var headers={"Content-Type":"application/json"};
 if(cfg.agentToken)headers["X-Print-Token"]=cfg.agentToken;
 return fetch(url+"/print",{method:"POST",headers:headers,
  signal:ctrl?ctrl.signal:undefined,
  body:JSON.stringify({ip:pr.ip,port:pr.port||9100,title:title,
   printerName:pr.name,dataBase64:bytesToB64(bytes),text:text})})
 .then(function(r){clearTimeout(timer);
  return r.text().then(function(t){var d={};
   try{d=t?JSON.parse(t):{}}catch(e){}
   if(!r.ok||d.ok===false)
    throw new Error("打印助手返回失败："+(d.error||d.message||("HTTP "+r.status))
     +"（检查打印机 "+pr.ip+":"+(pr.port||9100)+" 开机、网线、纸）");
   var label="网口·打印助手";
   if(d.confirmed===false)label+="·已发送未确认";
   if(d.drawerBlocked)label+="·钱箱未开(无权限)";
   return label})})
 .catch(function(e){clearTimeout(timer);
  if(e.message&&/打印助手返回失败/.test(e.message))throw e;
  /* 超时/断连时助手可能已出单: 标 ambiguous 禁自动重试防重复出单 */
  var err=new Error("打印助手没回结果，可能已出单，先看打印机有没有这张单，"
   +"没有再手动补打（检查打印机后补打）");
  err.ambiguous=true;throw err})}
