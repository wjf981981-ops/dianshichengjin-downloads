/* split-deep2: modules/print/15-print-pay-tools.js 第780-1514行 (part 2/5), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc104953(__fsL104952){
if(__fsL104952.job.cancelled||__fsL104952.job.status==="cancelled")return {__r:1,v:(false)};
if(_printSending[__fsL104952.job.id])return {__r:1,v:(false)};
__fsL104952.pr=(S.printers.filter(function(x){return x.id===__fsL104952.job.printerId})[0]);
__fsL104952.ps2=(ensurePrintSettings());
}
function __fsc104954(__fsL104952){
if(__fsL104952.pr&&__fsL104952.ps2.failover&&(!__fsL104952.pr.on||(__fsL104952.pr.fault&&__fsL104952.pr.fault!=="正常"))){
__fsL104952.bak2=(printerFor(__fsL104952.job.kind,__fsL104952.job.area,{cat:__fsL104952.job.cat||""}));
if(__fsL104952.bak2&&__fsL104952.bak2.id!==__fsL104952.pr.id&&__fsL104952.bak2.on&&__fsL104952.bak2.fault==="正常"){
log("打印故障自动切换",__fsL104952.job.title+" "+__fsL104952.pr.name+" → "+__fsL104952.bak2.name);
__fsL104952.job.printerId=__fsL104952.bak2.id;__fsL104952.job.printerName=(__fsL104952.bak2.code?__fsL104952.bak2.code+" ":"")+__fsL104952.bak2.name;
__fsL104952.pr=__fsL104952.bak2}}
if(!__fsL104952.pr)return {__r:1,v:(printJobFail(__fsL104952.job,null,"打印机不存在，先到打印页添加打印机",__fsL104952.alertUser))};
if(!__fsL104952.pr.on)return {__r:1,v:(printJobFail(__fsL104952.job,__fsL104952.pr,"这台打印机已断开（打印页点连接）",__fsL104952.alertUser))};
}
function __fsc104955(__fsL104952){
if(__fsL104952.pr.fault&&__fsL104952.pr.fault!=="正常")
  return {__r:1,v:(printJobFail(__fsL104952.job,__fsL104952.pr,"打印机状态："+__fsL104952.pr.fault,__fsL104952.alertUser))};
_printSending[__fsL104952.job.id]=true;
__fsL104952.job.status="sending";
__fsL104952.bytes=__fsL104952.bytes;
try{__fsL104952.bytes=escposBytes(__fsL104952.job,__fsL104952.pr)}catch(e){
  delete _printSending[__fsL104952.job.id];
  return {__r:1,v:(printJobFail(__fsL104952.job,__fsL104952.pr,(e&&e.message)||"单据生成失败",__fsL104952.alertUser))};}
__fsL104952.chainKey=(__fsL104952.pr.id||__fsL104952.job.printerName);
__fsL104952.prev=(_printChains[__fsL104952.chainKey]||Promise.resolve());
__fsL104952.run=(__fsL104952.prev.then(function(){
  if(__fsL104952.job.cancelled||__fsL104952.job.status==="cancelled"){
   delete _printSending[__fsL104952.job.id];throw {cancelled:true}}
  return sendToPrinter(__fsL104952.pr,__fsL104952.bytes,__fsL104952.job.title,__fsL104952.job.content||__fsL104952.job.title)}));
_printChains[__fsL104952.chainKey]=__fsL104952.run.then(function(){},function(){});
}
function __fsc104956(__fsL104952){
__fsL104952.run.then(function(channel){
  if(__fsL104952.job.cancelled){delete _printSending[__fsL104952.job.id];return}
  delete _printSending[__fsL104952.job.id];
  __fsL104952.job.status="done";__fsL104952.job.doneAt=nowT();__fsL104952.job.lastError="";__fsL104952.job.channel=channel;
  var srec=printRecordOf(__fsL104952.job);
  srec.status=__fsL104952.job.retries>0?"已补打成功":"成功";
  srec.retries=__fsL104952.job.retries;srec.lastError="";srec.doneAt=printRecTime();
  srec.printerName=__fsL104952.job.printerName;srec.channel=channel;
  S.printFaults.forEach(function(f){if(f.jobId===__fsL104952.job.id)f.resolved=true});
  S.printQueue=S.printQueue.filter(function(j){return j.status!=="done"})
   .concat(S.printQueue.filter(function(j){return j.status==="done"}).slice(0,10));
  log("打印成功",__fsL104952.job.title+" · "+__fsL104952.job.printerName+" · "+channel);
  save();renderNav();
  toast(/未确认/.test(channel)
   ?"已发送未确认，请看小票是否出来："+__fsL104952.job.title+"（"+channel+"）"
   :"打印成功："+__fsL104952.job.title+"（"+__fsL104952.job.printerName+" · "+channel+"）");
  if(__fsL104952.job.retries>0)announce("print","补打成功，"+__fsL104952.job.title+"已打印");
  if(view==="printers")render()})
 .catch(function(e){
  delete _printSending[__fsL104952.job.id];
  if(e&&e.cancelled)return;
  if(__fsL104952.job.cancelled)return;
  printJobFail(__fsL104952.job,__fsL104952.pr,(e&&e.message)||"打印发送失败",__fsL104952.alertUser,!!(e&&e.ambiguous))});
return {__r:1,v:(true)};
}
function processPrintJob(job,alertUser){var __fsL104952={__this:this,__args:arguments};__fsL104952.job=job;__fsL104952.alertUser=alertUser;var __hs=[__fsc104953,__fsc104954,__fsc104955,__fsc104956];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104952);if(__o&&__o.__r)return __o.v}}
function printFaultModal(job){
 showModal("<h2>打印故障</h2>"
  +'<div class="card" style="border:1px solid rgba(201,59,50,.45);background:rgba(201,59,50,.05);margin:0">'
  +'<b style="font-size:17px;color:#c93b32">'+esc(job.lastError)+"</b>"
  +'<p style="margin:10px 0 4px">'+esc(job.title)+" → "+esc(job.printerName)+"</p>"
  +'<p class="muted">单据已保留在补打队列，不会丢；接好打印机后自动重试补打（已重试 '
  +job.retries+' 次）。</p></div>'
  +'<div class="foot"><button class="btn" data-act="print-queue-go">去打印设置接打印机</button>'
  +'<button class="btn" data-act="print-fault-modal-close">关闭</button>'
  +'<button class="btn pri big" data-act="print-retry" data-id="'+job.id+'">立即重试补打</button></div>')}
function __fsc104958(__fsL104957){
__fsL104957.dueChanged=(false);
(S.waitCall||[]).forEach(function(q){
  if(q.status==="waiting"&&q.time&&!q.alerted&&q.time<=nowT()){
   q.alerted=true;__fsL104957.dueChanged=true;
   announce("call","等位时间到，请 "+q.num+" 号 "+q.name+" 入座");
   toast("等位时间到："+q.num+" 号 "+q.name+"（预约 "+q.time+"）")}});
if(__fsL104957.dueChanged){save();if(view==="call"||view==="biz")render()}
}
function __fsc104959(__fsL104957){
(S.printQueue||[]).filter(function(j){
var ps3=ensurePrintSettings();
return ps3.autoRetry&&j.status==="failed"&&!j.noAutoRetry
&&j.retries<(ps3.maxRetries||5)&&j.nextRetry&&Date.now()>=j.nextRetry})
 .forEach(function(j){processPrintJob(j,false)})
}
setInterval(function (){var __fsL104957={__this:this,__args:arguments};var __hs=[__fsc104958,__fsc104959];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104957);if(__o&&__o.__r)return __o.v}},5000);
function testPrintContent(pr){
 return S.store.name+"\n测试页\n------------------------------\n"
  +"打印机："+(pr.code?pr.code+" ":"")+pr.name+"\n"
  +"通道："+printerChannelLabel(pr)+"\n"
  +"时间："+today()+" "+nowT()+"\n"
  +"中文测试：回锅肉 x2  84.00\n"
  +"能看到这张，说明真打印已接通。\n"
  +"------------------------------\n谢谢光临，欢迎再来"}
function enqueueTestPrint(pr){
 var tj={id:uid("pj"),title:"测试页",content:testPrintContent(pr),
  kind:printerCat(pr.kind).cat,area:"",printerId:pr.id,
  printerName:(pr.code?pr.code+" ":"")+pr.name,status:"queued",retries:0,
  createdAt:nowT(),lastError:"",nextRetry:0,forceAlert:true};
 S.printQueue.unshift(tj);printRecordOf(tj);save();
 toast("正在发送测试页到 "+pr.name+"（"+printerChannelLabel(pr)+"）…");
 processPrintJob(tj,true);
 return tj}
function openCashDrawer(){
 /* T476: 钱箱权限门禁: 须结账权限 + 设备设置启用钱箱 + 允许手动开箱 */
 if(typeof permCan==="function"&&!permCan("op_checkout")){
  log("开钱箱被拦","当前职务没有结账权限");toast("当前职务没有开钱箱权限（需结账权限）");return}
 var _dw=(typeof ensureDevices==="function")?ensureDevices().drawer:null;
 if(_dw&&_dw.on===false){toast("钱箱已在设备设置里停用");return}
 if(_dw&&_dw.manual===false){log("开钱箱被拦","设备设置不允许手动开箱");toast("设备设置不允许手动开箱");return}
 var pr=printerFor("前台","");
 if(!pr){toast("没有前台打印机，钱箱接在前台打印机上");return}
 if(printerChannel(pr)==="driver"){
  toast("Windows驱动通道弹不了钱箱，把前台打印机改成 USB直连或网口打印助手");return}
 sendToPrinter(pr,[0x1B,0x70,0x00,0x19,0xFA],"开钱箱","")
 .then(function(ch){log("开钱箱",pr.name+" · "+ch);toast("钱箱已弹开（"+pr.name+"）")})
 .catch(function(e){toast("钱箱没弹开："+(e.message||e))})}
function bindPrinterUsb(pr){
 if(!(navigator.usb&&navigator.usb.requestDevice))
  return Promise.reject(new Error("此浏览器不支持 USB 绑定，用 Chrome 或本地版打开"));
 return navigator.usb.requestDevice({filters:[{}]}).then(function(dev){
  _usbDevs[pr.id]=dev;
  pr.usbVendorId=dev.vendorId;pr.usbProductId=dev.productId;
  pr.serial=dev.serialNumber||pr.serial||"";
  pr.channel="usb";pr.interface="USB";
  if(dev.productName&&!pr.model)pr.model=dev.productName;
  pr.brand="";ensurePrinterMeta(pr);
  log("绑定USB打印机",pr.name+" · "+(dev.manufacturerName||"")+" "+(dev.productName||""));
  return dev})}
function bindPrinterBt(pr){
 if(!(navigator.bluetooth&&navigator.bluetooth.requestDevice))
  return Promise.reject(new Error("此浏览器不支持蓝牙绑定，用 Chrome 或本地版打开"));
 return navigator.bluetooth.requestDevice({acceptAllDevices:true,
  optionalServices:BT_SERVICES}).then(function(dev){
  _btDevs[pr.id]=dev;
  pr.btId=dev.id;pr.btName=dev.name||"蓝牙打印机";
  pr.channel="bt";pr.interface="蓝牙";
  if(dev.name&&!pr.model)pr.model=dev.name;
  pr.brand="";ensurePrinterMeta(pr);
  log("绑定蓝牙打印机",pr.name+" · "+pr.btName);
  return dev})}
function bindPrinterSerial(pr){
 if(!(navigator.serial&&navigator.serial.requestPort))
  return Promise.reject(new Error("此浏览器不支持串口绑定，用 Chrome 或本地版打开"));
 return navigator.serial.requestPort().then(function(port){
  _serialPorts[pr.id]=port;delete _serialOpen[pr.id];
  var info=port.getInfo?port.getInfo():{};
  pr.serialVendorId=info.usbVendorId||0;
  pr.serialProductId=info.usbProductId||0;
  pr.channel="serial";pr.interface="串口";
  log("绑定串口打印机",pr.name);
  return port})}
function printChannelCardHtml(){
 var cfg=ensurePrintCfg();
 var sup=function(ok){return ok?'<span class="badge b-free">可用</span>'
  :'<span class="badge b-res">不支持</span>'};
 return '<div class="card" id="printChannelCard"><h3>真打印通道</h3>'
  +'<p class="muted">小票是真发到打印机的：USB直连、蓝牙、串口在打印机「编辑」里绑定一次；'
  +'网口打印机走本机打印助手转发到 9100；装了 Windows 驱动的选 Windows驱动。'
  +'发不出去进补打队列报错，不假装成功。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'
  +'<span>本地版直连 '+sup(!!nativePrintFn())+'</span>'
  +'<span>USB直连 '+sup(!!(navigator.usb&&navigator.usb.requestDevice))+'</span>'
  +'<span>蓝牙 '+sup(!!(navigator.bluetooth&&navigator.bluetooth.requestDevice))+'</span>'
  +'<span>串口 '+sup(!!(navigator.serial&&navigator.serial.requestPort))+'</span></div>'
  +'<div class="cols"><label class="f"><span>打印助手地址（网口打印机用）</span>'
  +'<input id="pa-url" value="'+esc(cfg.agentUrl)+'" placeholder="http://127.0.0.1:18080" aria-label="打印助手地址"></label>'
  +'<label class="f"><span>打印助手口令（助手设了才填）</span>'
  +'<input id="pa-token" type="password" value="'+esc(cfg.agentToken)+'" aria-label="打印助手口令"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="print-agent-save">保存打印通道</button>'
  +'<button class="btn" data-act="print-agent-test">测试打印助手连接</button>'
  +'<button class="btn teal" data-act="drawer-open">弹开钱箱 <small>Ctrl+K</small></button>'
  +'<span class="muted" id="pa-msg"></span></div></div>'}
function __fsp104985(__fsL104960){return ('<h3 style="margin:16px 0 8px">真打印通道</h3>'
  +'<p class="muted">当前：'+esc(printerChannelLabel(__fsL104960.pr))+'</p>'
  +'<div class="param-grid">'
  +'<label class="f"><span>通道</span><select id="pe-channel" aria-label="打印通道">'
  +PRINT_CHANNELS.map(function(x){
    return '<option value="'+x[0]+'"'+((__fsL104960.pr.channel||"auto")===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")
  +'</select></label>'
  +tf("pe-paper","纸宽",__fsL104960.pr.paper||"80","sel",[["80","80mm"],["58","58mm"]])
  +tf("pe-paper-type","纸型",__fsL104960.pr.paperType||"热敏","sel",
    [["热敏","热敏纸"],["标签","标签纸"],["针式","针式/复写"]])
  +tf("pe-baud","串口波特率",__fsL104960.pr.baud||9600,"sel",
    [9600,19200,38400,57600,115200].map(function(b){return[b,b]}))
  +tf("pe-com","串口 COM 口",__fsL104960.pr.com||"COM1","sel",
    ["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8"].map(function(c){return[c,c]}))
  +tf("pe-data-bits","数据位",__fsL104960.pr.dataBits||8,"sel",[[8,8],[7,7]])
  +tf("pe-stop-bits","停止位",__fsL104960.pr.stopBits||1,"sel",[[1,1],[2,2]])
  +tf("pe-parity","校验位",__fsL104960.pr.parity||"无","sel",
    [["无","无校验"],["奇","奇校验"],["偶","偶校验"]])
  +tf("pe-flow","流控",__fsL104960.pr.flow||"无","sel",
    [["无","无"],["硬件","硬件 RTS/CTS"],["软件","软件 XON/XOFF"]])
  +tf("pe-density","打印浓度（1-8，部分机型支持）",__fsL104960.pr.density||4,"number")
  +tf("pe-speed","打印速度（mm/s，记录用）",__fsL104960.pr.speed||"", "number")
  +tf("pe-cut-mode","切纸方式",__fsL104960.pr.cutMode||"full","sel",
    [["full","全切"],["partial","半切"],["none","不切纸"]])
  +tf("pe-beep","蜂鸣次数（留空跟单据）",__fsL104960.pr.beepTimes==null?"":__fsL104960.pr.beepTimes,"number"))}
function __fsp104986(__fsL104960){return (tf("pe-drawer-pin","钱箱引脚",__fsL104960.pr.drawerPin||0,"sel",[[0,"引脚2（常用）"],[1,"引脚5"]]))}
function __fsp104984(__fsL104960){return ((__fsp104985(__fsL104960) + __fsp104986(__fsL104960)))}
function __fsp104987(__fsL104960){return (tf("pe-cloud-id","云打印设备号",__fsL104960.pr.cloudId||""))}
function __fsp104983(__fsL104960){return ((__fsp104984(__fsL104960) + __fsp104987(__fsL104960)))}
function __fsp104988(__fsL104960){return (tf("pe-wifi-ssid","WiFi 名称（SSID）",__fsL104960.pr.wifiSsid||""))}
function __fsp104982(__fsL104960){return ((__fsp104983(__fsL104960) + __fsp104988(__fsL104960)))}
function __fsp104989(__fsL104960){return (tf("pe-bt-mac","蓝牙 MAC/名称",__fsL104960.pr.btMac||__fsL104960.pr.btName||""))}
function __fsp104981(__fsL104960){return ((__fsp104982(__fsL104960) + __fsp104989(__fsL104960)))}
function __fsp104980(__fsL104960){return ((__fsp104981(__fsL104960) + ("</div>")))}
function __fsp104979(__fsL104960){return ((__fsp104980(__fsL104960) + ('<div class="param-sec">绑定分类 / 档口（后厨分单时打到这台）</div>')))}
function __fsp104990(__fsL104960){return (__fsL104960.cats.length?multiPickHtml("pe-cat-pick","绑定分类 / 档口",__fsL104960.cats,__fsL104960.pr.cats||[],
     '<span style="display:none">'+__fsL104960.cats.map(function(c){
       return '<input type="checkbox" class="pe-cat" value="'+esc(c)+'"'
        +((__fsL104960.pr.cats||[]).indexOf(c)>=0?" checked":"")+">"}).join("")+"</span>")
    :'<span class="muted">暂无菜品分类</span>')}
function __fsp104978(__fsL104960){return ((__fsp104979(__fsL104960) + __fsp104990(__fsL104960)))}
function __fsp104977(__fsL104960){return ((__fsp104978(__fsL104960) + ('<div class="param-switches">')))}
function __fsp104976(__fsL104960){return ((__fsp104977(__fsL104960) + (tsw("pe-cut","打印后自动切纸",__fsL104960.pr.cut!==false))))}
function __fsp104975(__fsL104960){return ((__fsp104976(__fsL104960) + (tsw("pe-drawer","结账单弹钱箱",!!__fsL104960.pr.drawer))))}
function __fsp104974(__fsL104960){return ((__fsp104975(__fsL104960) + (tsw("pe-default","设为默认打印机",!!__fsL104960.pr.isDefault))))}
function __fsp104973(__fsL104960){return ((__fsp104974(__fsL104960) + (tsw("pe-backup","设为备用打印机（故障自动切）",!!__fsL104960.pr.isBackup))))}
function __fsp104972(__fsL104960){return ((__fsp104973(__fsL104960) + (tsw("pe-auto-reconnect","断线自动重连",__fsL104960.pr.autoReconnect!==false))))}
function __fsp104971(__fsL104960){return ((__fsp104972(__fsL104960) + ("</div>")))}
function __fsp104970(__fsL104960){return ((__fsp104971(__fsL104960) + ('<div class="row" style="margin-top:10px;flex-wrap:wrap">')))}
function __fsp104969(__fsL104960){return ((__fsp104970(__fsL104960) + ('<button class="btn" data-act="printer-bind-usb" data-id="')))}
function __fsp104968(__fsL104960){return ((__fsp104969(__fsL104960) + (__fsL104960.pr.id)))}
function __fsp104967(__fsL104960){return ((__fsp104968(__fsL104960) + ('">绑定USB打印机</button>')))}
function __fsp104966(__fsL104960){return ((__fsp104967(__fsL104960) + ('<button class="btn" data-act="printer-bind-bt" data-id="')))}
function __fsp104965(__fsL104960){return ((__fsp104966(__fsL104960) + (__fsL104960.pr.id)))}
function __fsp104964(__fsL104960){return ((__fsp104965(__fsL104960) + ('">绑定蓝牙打印机</button>')))}
function __fsp104963(__fsL104960){return ((__fsp104964(__fsL104960) + ('<button class="btn" data-act="printer-bind-serial" data-id="')))}
function __fsp104962(__fsL104960){return ((__fsp104963(__fsL104960) + (__fsL104960.pr.id)))}
function __fsp104961(__fsL104960){return ((__fsp104962(__fsL104960) + ('">绑定串口打印机</button>')))}
function __fsc104991(__fsL104960){
__fsL104960.cats=(S.cats||[]);
return {__r:1,v:((__fsp104961(__fsL104960) + ('<span class="muted">绑定后自动打一张测试页验证</span></div>')))};
}
function printerEditChannelHtml(pr){var __fsL104960={__this:this,__args:arguments};__fsL104960.pr=pr;var __hs=[__fsc104991];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104960);if(__o&&__o.__r)return __o.v}}
/* ---------- 真支付：聚合支付接口 / 云端代签 ----------
   结账选微信/支付宝且真支付已开通：扫客人付款码或出示收款码，
   通道确认到账才结账；退款走通道原路退。没开通时如实标注线下记账。 */
function ensurePayCfg(){
 if(!S.payCfg)S.payCfg={};
 var c=S.payCfg;
 if(c.enabled===undefined)c.enabled=false;
 if(!c.mode)c.mode="provider";
 if(c.apiUrl===undefined)c.apiUrl="";
 if(c.mchId===undefined)c.mchId="";
 if(c.secret===undefined)c.secret="";
 if(!c.signType)c.signType="md5";
 if(c.rate===undefined)c.rate="3.8";
 if(!c.timeoutSec)c.timeoutSec=120;
 if(!Array.isArray(S.payRecords))S.payRecords=[];
 return c}
function md5hexPrint(input){
 var str=unescape(encodeURIComponent(input)),bytes=[];
 for(var i=0;i<str.length;i++)bytes.push(str.charCodeAt(i)&0xFF);
 var origLen=bytes.length;bytes.push(0x80);
 while(bytes.length%64!==56)bytes.push(0);
 var bitLen=origLen*8;
 for(var i=0;i<8;i++)bytes.push(Math.floor(bitLen/Math.pow(2,8*i))&0xFF);
 var S7=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
  5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
  4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
  6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
 var K=[];for(var i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);
 var a0=0x67452301,b0=0xEFCDAB89,c0=0x98BADCFE,d0=0x10325476;
 function rol(x,n){return (x<<n)|(x>>>(32-n))}
 for(var chunk=0;chunk<bytes.length;chunk+=64){
  var M=[];for(var i=0;i<16;i++){var j=chunk+i*4;
   M[i]=bytes[j]|(bytes[j+1]<<8)|(bytes[j+2]<<16)|(bytes[j+3]<<24)}
  var A=a0,B=b0,C=c0,D=d0;
  for(var i=0;i<64;i++){var F,g;
   if(i<16){F=(B&C)|(~B&D);g=i}
   else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}
   else if(i<48){F=B^C^D;g=(3*i+5)%16}
   else{F=C^(B|~D);g=(7*i)%16}
   var tmp=D;D=C;C=B;
   B=(B+rol((A+F+K[i]+M[g])>>>0,S7[i]))>>>0;A=tmp}
  a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0}
 function hexLE(n){var s="";for(var i=0;i<4;i++){var b=(n>>>(8*i))&0xFF;
  s+=(b<16?"0":"")+b.toString(16)}return s}
 return hexLE(a0)+hexLE(b0)+hexLE(c0)+hexLE(d0)}
function isOnlinePayMethod(m){
 return m==="微信"||m==="支付宝"||m==="微信扫码"}
function payMethodCode(m){return m==="支付宝"?"alipay":"wechat"}
function payReady(){
 var c=ensurePayCfg();
 if(!c.enabled)return false;
 if(c.mode==="cloud")return !!cloudToken();
 return !!(c.apiUrl&&c.mchId)}
function payLocalSecret(c){return c&&c.secret&&c.secret!=="__DSCJ_SECRET_SAVED__"?c.secret:""}
/* 资金合规: 支付配置先校验后落账。保存/测试都先组候选配置校验,
   校验不过正式配置一个字段都不动(旧逻辑先改字段再校验 https,
   校验失败时商户号/密钥已在内存里变了, 下次任意 save 就落账;
   测试按钮更是直接改正式配置, 没保存也换了收款主体且无审计日志)。 */
function __fsc104993(__fsL104992){
if(!__fsL104992.c||typeof __fsL104992.c!=="object")return {__r:1,v:({ok:false,msg:"支付配置不对"})};
if(__fsL104992.c.rate!==""&&__fsL104992.c.rate!=null){
  __fsL104992._rate=(parseFloat(__fsL104992.c.rate));
  if(!isFinite(__fsL104992._rate)||__fsL104992._rate<0||__fsL104992._rate>100)
   return {__r:1,v:({ok:false,msg:"费率不对（千分之 0-100），改对再保存"})};}
}
function __fsc104994(__fsL104992){
if(__fsL104992.c.enabled&&__fsL104992.c.mode!=="cloud"){
  if(!__fsL104992.c.apiUrl||!/^https:\/\//i.test(__fsL104992.c.apiUrl))
   return {__r:1,v:({ok:false,msg:"支付接口必须是 https 地址，付款码不能明文发送"})};
  if(!String(__fsL104992.c.mchId||"").trim())
   return {__r:1,v:({ok:false,msg:"开通真支付要填商户号，没商户号不能开通"})};
  if(__fsL104992.c.signType!=="md5"&&__fsL104992.c.signType!=="none")
   return {__r:1,v:({ok:false,msg:"签名方式不对"})};
  if(__fsL104992.c.signType==="md5"&&!__fsL104992.c.secret)
   return {__r:1,v:({ok:false,msg:"MD5 签名要填接口密钥，没密钥收款会被拦下"})};}
}
function __fsc104995(__fsL104992){
if(__fsL104992.c.enabled&&__fsL104992.c.signType==="none"&&__fsL104992.c.mode!=="cloud")
  return {__r:1,v:({ok:true,warn:"不签名：通道响应无法验签，只适合接口自带鉴权或专线，"
   +"确认服务商就是这么对接的再开通"})};
return {__r:1,v:({ok:true})};
}
function payCfgValidate(c){var __fsL104992={__this:this,__args:arguments};__fsL104992.c=c;var __hs=[__fsc104993,__fsc104994,__fsc104995];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104992);if(__o&&__o.__r)return __o.v}}
function payCfgCandidate(typed){
 var c=Object.assign({},ensurePayCfg(),typed||{});
 if(!typed||!typed.secret)c.secret=ensurePayCfg().secret;
 return c}
function paySign(params,secretOpt){
 var c=ensurePayCfg();
 var keys=Object.keys(params).filter(function(k){
  return k!=="sign"&&params[k]!==""&&params[k]!==undefined&&params[k]!==null
 }).sort();
 var str=keys.map(function(k){return k+"="+params[k]}).join("&")
  +"&key="+(secretOpt!=null?secretOpt:payLocalSecret(c));
 return md5hex(str).toUpperCase()}
function __fsc104997(__fsL104996){
if(!__fsL104996.d||typeof __fsL104996.d!=="object")return {__r:1,v:("")};
__fsL104996.c=(__fsL104996.cfgOpt||ensurePayCfg());
__fsL104996.mch=(__fsL104996.d.mchId||__fsL104996.d.merchantId||__fsL104996.d.mch_id||"");
if(__fsL104996.mch&&__fsL104996.c.mchId&&String(__fsL104996.mch)!==String(__fsL104996.c.mchId))
  return {__r:1,v:("支付响应商户号不符（"+__fsL104996.mch+"），已拦下不落账")};
__fsL104996.cur=(__fsL104996.d.currency||__fsL104996.d.currencyCode||__fsL104996.d.feeType||"");
}
function __fsc104998(__fsL104996){
if(__fsL104996.cur&&!/^(CNY|RMB|156)$/i.test(String(__fsL104996.cur)))
  return {__r:1,v:("支付响应币种不符（"+__fsL104996.cur+"，本店只收人民币），已拦下不落账")};
if(__fsL104996.c.signType==="md5"&&payLocalSecret(__fsL104996.c)&&!__fsL104996.d.sign)
  return {__r:1,v:("支付响应缺签名，已拦下不落账，联系服务商核对（服务商确不签响应时，把签名方式改「不签名」再收款）")};
if(__fsL104996.d.sign&&__fsL104996.c.signType==="md5"&&payLocalSecret(__fsL104996.c)
   &&String(__fsL104996.d.sign).toUpperCase()!==paySign(__fsL104996.d,payLocalSecret(__fsL104996.c)))
  return {__r:1,v:("支付响应签名不对，已拦下不落账，联系服务商核对")};
return {__r:1,v:("")};
}
function payVerifyResponse(d,cfgOpt){var __fsL104996={__this:this,__args:arguments};__fsL104996.d=d;__fsL104996.cfgOpt=cfgOpt;var __hs=[__fsc104997,__fsc104998];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104996);if(__o&&__o.__r)return __o.v}}
function __fsc105000(__fsL104999){
__fsL104999.s=(String((__fsL104999.d&&(__fsL104999.d.status||__fsL104999.d.tradeStatus||__fsL104999.d.payStatus))||"").toLowerCase());
if(__fsL104999.s==="paid"||__fsL104999.s==="success"||__fsL104999.s==="1"||__fsL104999.s==="true")return {__r:1,v:("paid")};
}
function __fsc105001(__fsL104999){
if(__fsL104999.s==="failed"||__fsL104999.s==="fail"||__fsL104999.s==="closed"||__fsL104999.s==="cancelled"||__fsL104999.s==="canceled")
  return {__r:1,v:("failed")};
if(__fsL104999.s==="refunded"||__fsL104999.s==="refund")return {__r:1,v:("refunded")};
return {__r:1,v:("pending")};
}
function payStatusOf(d){var __fsL104999={__this:this,__args:arguments};__fsL104999.d=d;var __hs=[__fsc105000,__fsc105001];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104999);if(__o&&__o.__r)return __o.v}}
function __fsc105003(__fsL105002){
if(!cloudToken())return {__r:1,v:(Promise.reject(new Error("云端支付要先云端登录")))};
return {__r:1,v:(cloudReq("/api/pay"+__fsL105002.path,{method:"POST",body:__fsL105002.payload})
   .then(function(d){var _f=typeof payBizFailMsg==="function"?payBizFailMsg(d):"";
    if(_f)throw new Error(_f);
    var _v=payVerifyResponse(d,__fsL105002.c);if(_v)throw new Error(_v);
    /* 云端响应带签名必须验(旧逻辑云端分支不验, 假签名也落账);
       不带签名仍放行: 云端代签响应是否签名未定, 靠云端登录态+https */
    if(__fsL105002.c.signType==="md5"&&d&&d.sign&&!payLocalSecret(__fsL105002.c)){
     if(window.dscjPay&&dscjPay.verify)
      return dscjPay.verify(d).then(function(v){
       if(!v||!v.ok||!v.verified)
        throw new Error("支付响应签名不对，已拦下不落账，联系服务商核对");
       return d});
     throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对")}
    return d}))};
}
function __fsc105005(__fsL105002){
__fsL105002.c=(__fsL105002.cfgOpt||ensurePayCfg());
__fsL105002.payload=(Object.assign({},__fsL105002.body||{}));
if(__fsL105002.c.mode==="cloud"){var __fso105004=__fsc105003(__fsL105002);if(__fso105004&&(__fso105004.__r||__fso105004.__b||__fso105004.__c))return __fso105004;}
__fsL105002.url=(String(__fsL105002.c.apiUrl||"").replace(/\/+$/,""));
if(!__fsL105002.url)return {__r:1,v:(Promise.reject(new Error("没填支付接口地址")))};
if(!/^https:\/\//i.test(__fsL105002.url))
  return {__r:1,v:(Promise.reject(new Error("支付接口必须是 https 地址，付款码不能明文发送")))};
}
function __fsc105006(__fsL105002){
if(__fsL105002.c.signType==="md5"&&payLocalSecret(__fsL105002.c))
  __fsL105002.payload.sign=paySign(__fsL105002.payload,payLocalSecret(__fsL105002.c));
 else if(__fsL105002.c.signType==="md5"&&window.dscjPay&&dscjPay.sign){
  return {__r:1,v:(dscjPay.sign(__fsL105002.payload).then(function(r){
   if(!r||!r.ok||!r.sign)throw new Error("支付签名失败："+((r&&r.error)||"主进程未配置密钥"));
   __fsL105002.payload.sign=r.sign;return payReqSend(__fsL105002.url,__fsL105002.path,__fsL105002.payload,__fsL105002.c)}))};
 }
if(__fsL105002.c.signType==="md5")
  return {__r:1,v:(Promise.reject(new Error("支付密钥未配置或主进程签名不可用，已拦下没发通道，联系服务商核对密钥")))};
return {__r:1,v:(payReqSend(__fsL105002.url,__fsL105002.path,__fsL105002.payload,__fsL105002.c))};
}
function payReq(path,body,cfgOpt){var __fsL105002={__this:this,__args:arguments};__fsL105002.path=path;__fsL105002.body=body;__fsL105002.cfgOpt=cfgOpt;var __hs=[__fsc105005,__fsc105006];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105002);if(__o&&__o.__r)return __o.v}}
function __fsc105013(__fsL105007){
__fsL105007.d=({});
try{__fsL105007.d=__fsL105007.t?JSON.parse(__fsL105007.t):{}}catch(e){}
__fsL105007._bizFail=(typeof payBizFailMsg==="function"?payBizFailMsg(__fsL105007.d):"");
if(!__fsL105007.__up.r.ok||__fsL105007._bizFail)
    throw new Error(__fsL105007._bizFail||__fsL105007.d.message||__fsL105007.d.msg||__fsL105007.d.error||("支付接口返回 HTTP "+__fsL105007.__up.r.status));
__fsL105007._verr=(payVerifyResponse(__fsL105007.d,__fsL105007.__up.__up.c));
if(__fsL105007._verr)throw new Error(__fsL105007._verr);
}
function __fsc105014(__fsL105007){
if(__fsL105007.__up.__up.c.signType==="md5"&&!payLocalSecret(__fsL105007.__up.__up.c)&&__fsL105007.d.sign&&window.dscjPay&&dscjPay.verify)
    return {__r:1,v:(dscjPay.verify(__fsL105007.d).then(function(v){
     if(!v||!v.ok||!v.verified)throw new Error("支付响应签名不对，已拦下不落账，联系服务商核对");
     return __fsL105007.d}))};
if(__fsL105007.__up.__up.c.signType==="md5"&&!payLocalSecret(__fsL105007.__up.__up.c)&&!__fsL105007.d.sign)
    throw new Error("支付响应缺签名，已拦下不落账，联系服务商核对");
}
function __fsc105015(__fsL105007){
if(__fsL105007.__up.__up.c.signType==="md5"&&!payLocalSecret(__fsL105007.__up.__up.c)&&__fsL105007.d.sign&&!(window.dscjPay&&dscjPay.verify))
    throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对");
return {__r:1,v:(__fsL105007.d)};
}
function __fsd105012(Lup,__this,__args,t){var __fsL105007={__up:Lup,__this:__this,__args:__args};__fsL105007.t=t;var __hs=[__fsc105013,__fsc105014,__fsc105015];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105007);if(__o&&__o.__r)return __o.v}}
function __fsp105011(__fsL105007){return (function (t){return __fsd105012(__fsL105007,this,arguments,t)})}
function __fsc105016(__fsL105007){
clearTimeout(__fsL105007.__up.timer);
return {__r:1,v:((__fsL105007.r.text()).then(__fsp105011(__fsL105007)))};
}
function __fsd105010(Lup,__this,__args,r){var __fsL105007={__up:Lup,__this:__this,__args:__args};__fsL105007.r=r;var __hs=[__fsc105016];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105007);if(__o&&__o.__r)return __o.v}}
function __fsp105009(__fsL105007){return (function (r){return __fsd105010(__fsL105007,this,arguments,r)})}
function __fsp105008(__fsL105007){return ((fetch(__fsL105007.url+__fsL105007.path,{method:"POST",
  headers:{"Content-Type":"application/json"},
  signal:__fsL105007.ctrl?__fsL105007.ctrl.signal:undefined,body:JSON.stringify(__fsL105007.payload)})).then(__fsp105009(__fsL105007)))}
function __fsp105017(__fsL105007){return (function(e){clearTimeout(__fsL105007.timer);
  if(e.name==="AbortError")throw new Error("支付接口超时，检查网络后重试");
  if(e instanceof TypeError)
   throw new Error("支付接口连不上，检查接口地址和网络");
  throw e})}
function __fsc105018(__fsL105007){
__fsL105007.ctrl=(window.AbortController?new AbortController():null);
__fsL105007.timer=(setTimeout(function(){if(__fsL105007.ctrl)__fsL105007.ctrl.abort()},15000));
return {__r:1,v:(__fsp105008(__fsL105007).catch(__fsp105017(__fsL105007)))};
}
function payReqSend(url,path,payload,c){var __fsL105007={__this:this,__args:arguments};__fsL105007.url=url;__fsL105007.path=path;__fsL105007.payload=payload;__fsL105007.c=c;var __hs=[__fsc105018];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105007);if(__o&&__o.__r)return __o.v}}
function payRecordAdd(rec){
 ensurePayCfg();
 var r=Object.assign({id:uid("pay"),time:localToday()+" "+nowT(),
  bizDate:today()},rec);
 S.payRecords.unshift(r);
 /* 未完成永不截断(待支付/待查单/已支付未记账/异常待核对, 补单靠它);
    已完成主表留最新200, 更旧归档不删(审计新51) */
 var _pend=["待支付","待查单","已支付未记账","金额异常待核对","单号异常待核对","退款待确认"];
 var _keep=S.payRecords.filter(function(x){return _pend.indexOf(x.status)>=0});
 var _rest=S.payRecords.filter(function(x){return _keep.indexOf(x)<0});
 if(_rest.length>200){
  var _over=_rest.splice(200);
  if(!Array.isArray(S.payRecordsArchive))S.payRecordsArchive=[];
  var _seen={};S.payRecordsArchive.forEach(function(x){
   if(x&&x.id!=null)_seen[x.id]=1});
  _over.reverse().forEach(function(x){
   if(x&&x.id!=null&&_seen[x.id])return;
   if(x&&x.id!=null)_seen[x.id]=1;S.payRecordsArchive.push(x)})}
 S.payRecords=_keep.concat(_rest);
 save();return r}
function payRecordUpdate(outTradeNo,patch){
 ensurePayCfg();var r=payRecordsAll().filter(function(x){
  return x.outTradeNo===outTradeNo})[0];
 if(r)Object.assign(r,patch||{});save();return r}
function payResponseFen(d){
 if(!d)return null;
 var v=d.amountFen!=null?d.amountFen:d.totalFen!=null?d.totalFen
  :d.payAmountFen!=null?d.payAmountFen:null;
 if(v!=null&&isFinite(+v))return Math.round(+v);
 v=d.amount!=null?d.amount:d.totalAmount!=null?d.totalAmount
  :d.payAmount!=null?d.payAmount:null;
 if(v!=null&&isFinite(+v))return Math.round(+v*100);
 return null}
function coSetPayFrozen(on){
 var box=document.getElementById("modalBox");if(!box)return;
 box.querySelectorAll("input,select,button").forEach(function(el){
  if(el.closest&&el.closest("#co-pay-panel"))return;
  if(on){if(el.dataset.payFrozen==null)el.dataset.payFrozen=el.disabled?"1":"0";
   el.disabled=true}
  else if(el.dataset.payFrozen!=null){
   el.disabled=el.dataset.payFrozen==="1";delete el.dataset.payFrozen}})}
function coPayNoteUpdate(){
 var note=$("#co-pay-note"),btn=$("#co-confirm-btn");
 if(!note||!co)return;
 var online=isOnlinePayMethod(co.method),c=ensurePayCfg();
 if(online&&payReady()){
  note.innerHTML="微信/支付宝扫码：确认后扫客人付款码，或出示收款码，<b>付款成功才结账</b>。";
  if(btn)btn.innerHTML="发起真支付收款 <small>Enter</small>"}
 else if(online){
  note.innerHTML="微信/支付宝：确认后按<b>线下已收款</b>记账。";
  if(btn)btn.innerHTML="确认收款并打印结账单 <small>Enter</small>"}
 else{note.textContent="";
  if(btn)btn.innerHTML="确认收款并打印结账单 <small>Enter</small>"}}
function finishCheckout(){
 if(dbUnavailableBlock())return;
 if(!co||co._done||co._finishing)return;
 co._finishing=true;
 try{return finishCheckoutInner()}finally{if(co)co._finishing=false}}
function __fsc105020(__fsL105019){
if(co&&(co._payClosing||co._payCancelWanted)){
  toast("正在关单确认，确认前先别改其他支付方式结账");return {__r:1,v:undefined};}
if(co&&co._payOrder&&!co._payVerified){
  toast("已有真支付单，先查付款状态或取消支付关单确认，再结账");return {__r:1,v:undefined};}
__fsL105019.c=(coCalc());
__fsL105019._badItem=(__fsL105019.c.items.filter(function(i){return i.status!=="returned"
   &&(!(i.qty>0)||i.qty>9999||!(i.price>=0)||i.price>1000000)})[0]);
if(__fsL105019._badItem){toast("菜品数量或价格不对（"+__fsL105019._badItem.name+" ×"+__fsL105019._badItem.qty
   +"），改对再结账");return {__r:1,v:undefined};}
}
function __fsc105021(__fsL105019){
if(!(__fsL105019.c.payable>=0)||__fsL105019.c.payable>10000000){
  toast("应收金额异常（"+money(__fsL105019.c.payable)+"），超过单笔上限，核对订单再结账");return {__r:1,v:undefined};}
if(co._payVerified){finishCheckoutNow();return {__r:1,v:undefined};}
if(__fsL105019.c.comboOn&&payReady()&&__fsL105019.c.comboPays.some(function(x){
   return isOnlinePayMethod(x.method)})){
  toast("真支付已开通，组合支付里的微信/支付宝不能按线下记账。改单笔真支付，或组合里只用现金/刷卡/签单");return {__r:1,v:undefined};}
if(__fsL105019.c.comboOn||co.method==="免单"||co.method==="挂账"||co.method==="签单"){
  finishCheckoutNow();return {__r:1,v:undefined};}
}
function __fsc105022(__fsL105019){
if(isOnlinePayMethod(co.method)&&payReady()&&!co._payVerified
  &&__fsL105019.c.payable>0){startRealPay();return {__r:1,v:undefined};}
finishCheckoutNow()
}
function finishCheckoutInner(){var __fsL105019={__this:this,__args:arguments};var __hs=[__fsc105020,__fsc105021,__fsc105022];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105019);if(__o&&__o.__r)return __o.v}}
var _payPollTimer=null;
function payPanelStatus(msg,isErr){
 var el=$("#co-pay-status");
 if(el){el.innerHTML=esc(msg);
  el.style.color=isErr?"#c93b32":""}}
function startRealPay(){
 if(!co||co._payBusy||co._payOrder||co._payVerified){
  payPanelStatus("已有真支付单，先查付款状态，不要重复收款",true);return}
 coSyncOrderChange(); /* 全结：先并入结账中加的菜再冻结金额 */
 var c=coCalc();
 co._payAmount=c.payable;co._payOrder=null;
 co._payFreeze={amountFen:Math.round(c.payable*100),amount:c.payable,
  methodName:co.method,tableId:co.tableId||"",holdId:co.holdId||"",
  memberId:co.memberId||"",splitKeys:(co.splitKeys||[]).slice(),
  orderPrint:co.orderPrint,bizDate:today()};
 var panel=$("#co-pay-panel"),btn=$("#co-confirm-btn");
 if(!panel){toast("结账窗口不见了，重新点结账");return}
 if(btn)btn.disabled=true;
 panel.style.display="block";coSetPayFrozen(true);
 panel.innerHTML='<div class="card" style="margin:0;border:1px solid var(--primary)">'
  +'<div class="row"><b style="font-size:17px">真支付收款 · '+esc(co.method)+'</b>'
  +'<span class="grow"></span><b class="money" style="font-size:26px">'
  +money(c.payable)+"</b></div>"
  +'<p class="muted">扫码枪扫客人付款码（微信/支付宝都行，自动识别），或生成收款码让客人扫。付款成功自动结账。</p>'
  +'<div class="row"><input id="co-auth-code" class="grow" inputmode="numeric" '
  +'placeholder="扫客人付款码，或手动输入付款码数字" aria-label="客人付款码" '
  +'style="font-size:18px;letter-spacing:1px">'
  +'<button class="btn pri big" data-act="pay-auth-submit">扫码收款</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn big" data-act="pay-qr-create">生成收款码让客人扫</button>'
  +'<button class="btn" data-act="pay-query-now">查询付款状态</button>'
  +'<button class="btn danger" data-act="pay-panel-cancel">取消支付</button></div>'
  +'<div id="co-pay-qr" style="text-align:center;margin-top:10px"></div>'
  +'<p id="co-pay-status" style="margin-top:10px;font-weight:800">等客人付款…</p>'
  +"</div>";
 var input=$("#co-auth-code");
 if(input){input.focus();
  input.addEventListener("keydown",function(e){
   if(e.key==="Enter"){e.preventDefault();payCreate(input.value.trim())}})}}
function payStopPoll(){if(_payPollTimer){clearTimeout(_payPollTimer);
 _payPollTimer=null}}
function __fsc105024(__fsL105023){
__fsL105023.finishCancel=function finishCancel(msg){
  if(co!==__fsL105023.ctx)return;
  __fsL105023.ctx._payOrder=null;__fsL105023.ctx._payBusy=false;__fsL105023.ctx._payClosing=false;
  __fsL105023.ctx._payCancelWanted=false;__fsL105023.ctx._payFreeze=null;
  var panel=$("#co-pay-panel"),btn=$("#co-confirm-btn");
  if(panel){panel.style.display="none";panel.innerHTML=""}
  if(btn)btn.disabled=false;
  coSetPayFrozen(false);coPayNoteUpdate();toast(msg)};
}
function __fsp105025(__fsL105023){return (payReq("/query",{mchId:__fsL105023.c.mchId,currency:"CNY",
  outTradeNo:__fsL105023.order.outTradeNo,tradeNo:__fsL105023.order.tradeNo||""})
 .then(function(d){
  if(co!==__fsL105023.ctx)return null;
  if(payStatusOf(d)==="paid"){
   __fsL105023.ctx._payClosing=false;__fsL105023.ctx._payCancelWanted=false;
   payPanelStatus("客人已付款，不能取消，按已付款结账",true);
   paySuccess(d);return null}
  return payReq("/close",{mchId:__fsL105023.c.mchId,
   outTradeNo:__fsL105023.order.outTradeNo,tradeNo:__fsL105023.order.tradeNo||""})})
 .then(function(d){
  if(!d||co!==__fsL105023.ctx)return;
  var st=String((d&&(d.status||d.tradeStatus||d.state))||"")
   .toLowerCase();
  if(st&&!/^(closed|cancelled|canceled|success|failed|fail)$/.test(st))
   throw new Error("关单状态 "+st+" 未确认");
  __fsL105023.order.done=true;
  payRecordUpdate(__fsL105023.order.outTradeNo,{status:"已关单",
   note:"取消支付关单确认"});
  __fsL105023.finishCancel("已关单确认，可改现金或重新发起")}))}
function __fsp105026(__fsL105023){return (function(e){
  if(co!==__fsL105023.ctx)return;
  __fsL105023.ctx._payClosing=false;
  payPanelStatus("关单没确认："+(e.message||e)
   +"。先点查询付款状态，不要改其他支付方式结账，单号 "
   +__fsL105023.order.outTradeNo,true);
  toast("关单没确认，不要改其他支付方式结账，先查付款状态");
  payPoll(false)})}
function __fsc105027(__fsL105023){
if(!co)return {__r:1,v:undefined};
if(co._payClosing){
  payPanelStatus("正在关单确认，确认前先别改其他支付方式…",true);return {__r:1,v:undefined};}
if(co._payBusy&&!co._payOrder){
  /* 下单请求在途: 等结果回来再关单, 期间不放行改其他支付方式 */
  co._payCancelWanted=true;
  payPanelStatus("正在下单，等下单结果后关单确认，先别改其他支付方式",true);
  return {__r:1,v:undefined};}
payStopPoll();
__fsL105023.ctx=(co);__fsL105023.order=(co._payOrder);
if(!__fsL105023.order||__fsL105023.order.done){
  __fsL105023.finishCancel("已取消真支付，可改现金或重新发起");return {__r:1,v:undefined};}
__fsL105023.ctx._payClosing=true;
payPanelStatus("正在关单确认，确认前先别改其他支付方式…");
__fsL105023.c=(ensurePayCfg());
void(__fsp105025(__fsL105023).catch(__fsp105026(__fsL105023)));
}
function payPanelCancel(){var __fsL105023={__this:this,__args:arguments};var __hs=[__fsc105024,__fsc105027];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105023);if(__o&&__o.__r)return __o.v}}
function __fsp105030(__fsL105028){return (payReq("/create",{mchId:__fsL105028.c.mchId,currency:"CNY",outTradeNo:__fsL105028.outTradeNo,
  amountFen:Math.round(co._payAmount*100),method:__fsL105028.method,
  authCode:__fsL105028.authCode||"",subject:S.store.name+" "+co.label,
  storeName:S.store.name}))}
function __fsc105033(__fsL105028){
__fsL105028.__up.ctx._payBusy=false;
if(co!==__fsL105028.__up.ctx){payRecordUpdate(__fsL105028.__up.outTradeNo,{status:"待支付",
   tradeNo:__fsL105028.d.tradeNo||__fsL105028.d.transactionId||"",note:"结账窗口已切换，待恢复查单"});return {__r:1,v:undefined};}
if(__fsL105028.__up.ctx._payCancelWanted&&payStatusOf(__fsL105028.d)!=="paid"){
   __fsL105028.__up.ctx._payOrder={outTradeNo:__fsL105028.__up.outTradeNo,
    tradeNo:__fsL105028.d.tradeNo||__fsL105028.d.transactionId||"",amount:__fsL105028.__up.ctx._payAmount,
    amountFen:__fsL105028.__up.ctx._payFreeze.amountFen,method:__fsL105028.__up.method,
    methodName:__fsL105028.__up.ctx.method,deadline:Date.now()+__fsL105028.__up.c.timeoutSec*1000};
   payRecordUpdate(__fsL105028.__up.outTradeNo,{tradeNo:__fsL105028.__up.ctx._payOrder.tradeNo,
    status:"待支付"});
   payPanelCancel();return {__r:1,v:undefined};}
co._payOrder={outTradeNo:__fsL105028.__up.outTradeNo,tradeNo:__fsL105028.d.tradeNo||__fsL105028.d.transactionId||"",
   amount:__fsL105028.__up.ctx._payAmount,amountFen:__fsL105028.__up.ctx._payFreeze.amountFen,
   method:__fsL105028.__up.method,methodName:__fsL105028.__up.ctx.method,deadline:Date.now()+__fsL105028.__up.c.timeoutSec*1000};
payRecordUpdate(__fsL105028.__up.outTradeNo,{tradeNo:co._payOrder.tradeNo,status:"待支付"});
__fsL105028.qrBox=($("#co-pay-qr"));
}
function __fsc105034(__fsL105028){
if(__fsL105028.qrBox&&(__fsL105028.d.codeUrl||__fsL105028.d.qrCode)){
   __fsL105028.qrBox.innerHTML='<div data-qr="'+esc(__fsL105028.d.codeUrl||__fsL105028.d.qrCode)
    +'" data-size="220" style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
    +'<p class="muted">客人用'+(__fsL105028.__up.method==="alipay"?"支付宝":"微信")+'扫这个码付款</p>';
   renderQrs()}
  else if(__fsL105028.qrBox&&__fsL105028.d.qrImageUrl){
   __fsL105028.qrBox.innerHTML='<img src="'+esc(__fsL105028.d.qrImageUrl)+'" alt="收款二维码" style="width:220px;border-radius:12px">'}
if(payStatusOf(__fsL105028.d)==="paid"){payPoll(true);return {__r:1,v:undefined};}
payPanelStatus(__fsL105028.__up.authCode?"已提交扣款，等通道确认…":"收款码已生成，等客人付款…");
payPoll(false)
}
function __fsd105032(Lup,__this,__args,d){var __fsL105028={__up:Lup,__this:__this,__args:__args};__fsL105028.d=d;var __hs=[__fsc105033,__fsc105034];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105028);if(__o&&__o.__r)return __o.v}}
function __fsp105031(__fsL105028){return (function (d){return __fsd105032(__fsL105028,this,arguments,d)})}
function __fsp105029(__fsL105028){return (__fsp105030(__fsL105028).then(__fsp105031(__fsL105028)))}
function __fsp105037(__fsL105028){return (payReq("/query",{mchId:__fsL105028.__up.c.mchId,currency:"CNY",outTradeNo:__fsL105028.__up.outTradeNo,tradeNo:""})
  .then(function(d){
   if(payStatusOf(d)==="paid"){
    if(co===__fsL105028.__up.ctx){__fsL105028.__up.ctx._payOrder={outTradeNo:__fsL105028.__up.outTradeNo,
      tradeNo:d.tradeNo||d.transactionId||"",amount:__fsL105028.__up.ctx._payAmount,
      amountFen:__fsL105028.__up.ctx._payFreeze.amountFen,method:__fsL105028.__up.method,
      methodName:__fsL105028.__up.ctx.method,deadline:Date.now()+__fsL105028.__up.c.timeoutSec*1000};
     paySuccess(d)}
    else payRecordUpdate(__fsL105028.__up.outTradeNo,{status:"已支付未记账",
      tradeNo:d.tradeNo||d.transactionId||""});
    return}
   payRecordUpdate(__fsL105028.__up.outTradeNo,{status:"下单失败",note:__fsL105028.e.message||""});
   if(co===__fsL105028.__up.ctx&&__fsL105028.__up.ctx._payCancelWanted){__fsL105028.__up.ctx._payCancelWanted=false;
    payPanelCancel()}
   else if(co===__fsL105028.__up.ctx)payPanelStatus("下单失败且查单未付款："+(__fsL105028.e.message||__fsL105028.e)
    +"。可重试，或取消改现金。",true)}))}
function __fsp105038(__fsL105028){return (function(){
   payRecordUpdate(__fsL105028.__up.outTradeNo,{status:"待查单",note:__fsL105028.e.message||""});
   if(co===__fsL105028.__up.ctx){__fsL105028.__up.ctx._payOrder={outTradeNo:__fsL105028.__up.outTradeNo,tradeNo:"",
     amount:__fsL105028.__up.ctx._payAmount,amountFen:__fsL105028.__up.ctx._payFreeze.amountFen,
     method:__fsL105028.__up.method,methodName:__fsL105028.__up.ctx.method,
     deadline:Date.now()+__fsL105028.__up.c.timeoutSec*1000};
    if(__fsL105028.__up.ctx._payCancelWanted){__fsL105028.__up.ctx._payCancelWanted=false;
     payPanelCancel()}
    else payPanelStatus("下单结果不确定，已冻结金额。先点查询付款状态，不要重复扫码收款。",true)}})}
function __fsc105039(__fsL105028){
__fsL105028.__up.ctx._payBusy=false;
void(__fsp105037(__fsL105028).catch(__fsp105038(__fsL105028)));
}
function __fsd105036(Lup,__this,__args,e){var __fsL105028={__up:Lup,__this:__this,__args:__args};__fsL105028.e=e;var __hs=[__fsc105039];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105028);if(__o&&__o.__r)return __o.v}}
function __fsp105035(__fsL105028){return (function (e){return __fsd105036(__fsL105028,this,arguments,e)})}
function __fsc105040(__fsL105028){
if(!co||co._payBusy||co._payOrder||co._payVerified){
  payPanelStatus("已有真支付单，先查付款状态，不要重复收款",true);return {__r:1,v:undefined};}
__fsL105028.ctx=(co);
if(!__fsL105028.ctx._payFreeze||Math.round(coCalc().payable*100)!==__fsL105028.ctx._payFreeze.amountFen
  ||coOrderFingerprint(__fsL105028.ctx.order)!==__fsL105028.ctx._payFreeze.orderPrint){
  payPanelStatus("应收或订单已变化，已停止收款。取消支付后重新结账核对",true);return {__r:1,v:undefined};}
__fsL105028.c=(ensurePayCfg());
__fsL105028.method=(payMethodCode(co.method));
if(__fsL105028.authCode){
  if(/^1[0-5]\d{16}$/.test(__fsL105028.authCode))__fsL105028.method="wechat";
  else if(/^2[5-9]\d{14,22}$/.test(__fsL105028.authCode))__fsL105028.method="alipay";
  else{payPanelStatus("付款码不对：微信付款码 18 位以 10-15 开头，支付宝 25-30 开头，重新扫",true);return {__r:1,v:undefined};}
  co.method=__fsL105028.method==="alipay"?"支付宝":"微信";
  if(co._payFreeze)co._payFreeze.methodName=co.method;
  $$("#co-pays .btn").forEach(function(b){
   b.classList.toggle("pri",b.getAttribute("data-p")===co.method)})}
__fsL105028.outTradeNo=("DSCJ"+Date.now().toString(36).toUpperCase()
  +Math.random().toString(36).slice(2,8).toUpperCase());
co._payBusy=true;
co._payPendingNo=__fsL105028.outTradeNo;
}
function __fsc105041(__fsL105028){
payRecordAdd({outTradeNo:__fsL105028.outTradeNo,tradeNo:"",method:__fsL105028.method,
  amount:__fsL105028.ctx._payAmount,amountFen:__fsL105028.ctx._payFreeze.amountFen,
  status:"待支付",label:__fsL105028.ctx.label,tableId:__fsL105028.ctx.tableId||"",
  holdId:__fsL105028.ctx.holdId||"",ctx:__fsL105028.ctx.ctx});
payPanelStatus(__fsL105028.authCode?"正在扣款…":"正在生成收款码…");
void(__fsp105029(__fsL105028).catch(__fsp105035(__fsL105028)));
}
function payCreate(authCode){var __fsL105028={__this:this,__args:arguments};__fsL105028.authCode=authCode;var __hs=[__fsc105040,__fsc105041];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105028);if(__o&&__o.__r)return __o.v}}
function __fsp105044(__fsL105042){return (payReq("/query",{mchId:__fsL105042.__up.c.mchId,currency:"CNY",outTradeNo:__fsL105042.__up.order.outTradeNo,
   tradeNo:__fsL105042.__up.order.tradeNo||""})
  .then(function(d){
   if(!co||co._payOrder!==__fsL105042.__up.order||__fsL105042.__up.order.done)return;
   var st=payStatusOf(d);
   if(st==="paid"){paySuccess(d);return}
   if(st==="failed"){
    __fsL105042.__up.order.done=true;
    payRecordUpdate(__fsL105042.__up.order.outTradeNo,{tradeNo:__fsL105042.__up.order.tradeNo,
     status:"支付失败",note:d.message||d.msg||""});
    payPanelStatus("支付失败："+(d.message||d.msg||"客人取消或余额不足")
     +"。可重新扫码，或取消改现金。",true);
    co._payOrder=null;return}
   if(Date.now()>__fsL105042.__up.order.deadline){
    payPanelStatus("还没查到到账，先点「查询付款状态」核对，不要重复收款；"
     +"确认没付再取消重来。",true);return}
   _payPollTimer=setTimeout(__fsL105042.__up.query,2500)}))}
function __fsp105045(__fsL105042){return (function(e){
   if(!co||co._payOrder!==__fsL105042.__up.order||__fsL105042.__up.order.done)return;
   if(e&&/商户号不符|币种不符|签名不对/.test(e.message||"")){
    __fsL105042.__up.order.done=true;
    payRecordUpdate(__fsL105042.__up.order.outTradeNo,{status:"金额异常待核对",
     note:e.message});
    payPanelStatus(e.message+"。不要重复收款，联系服务商按单号核对 "
     +__fsL105042.__up.order.outTradeNo,true);return}
   if(Date.now()>__fsL105042.__up.order.deadline){
    payPanelStatus("查单超时，点「查询付款状态」再核对，不要重复收款。",true);
    return}
   _payPollTimer=setTimeout(__fsL105042.__up.query,3000)})}
function __fsc105046(__fsL105042){
if(!co||co._payOrder!==__fsL105042.__up.order||__fsL105042.__up.order.done)return {__r:1,v:undefined};
void(__fsp105044(__fsL105042).catch(__fsp105045(__fsL105042)));
}
function __fsd105043(Lup,__this,__args){var __fsL105042={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc105046];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105042);if(__o&&__o.__r)return __o.v}}
function __fsc105047(__fsL105042){
__fsL105042.query=function query(){return __fsd105043(__fsL105042,this,arguments)};
}
function __fsc105048(__fsL105042){
payStopPoll();
if(!co||!co._payOrder)return {__r:1,v:undefined};
__fsL105042.order=(co._payOrder);__fsL105042.c=(ensurePayCfg());
if(__fsL105042.immediate)__fsL105042.query();
 else _payPollTimer=setTimeout(__fsL105042.query,2000)
}
function payPoll(immediate){var __fsL105042={__this:this,__args:arguments};__fsL105042.immediate=immediate;var __hs=[__fsc105047,__fsc105048];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105042);if(__o&&__o.__r)return __o.v}}
function paySuccess(d){
 if(!co||!co._payOrder)return;
 var order=co._payOrder;
 var _verr2=payVerifyResponse(d);
 if(_verr2){payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:_verr2});
  payPanelStatus(_verr2+"。不要重复收款，联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 var fen=payResponseFen(d);
 if(fen==null){
  payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:"渠道响应缺金额字段，冻结金额分 "+order.amountFen});
  payPanelStatus("渠道响应没有金额，已停止自动结账，不要重复收款。联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 if(fen!==order.amountFen){
  payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:"渠道金额分 "+fen+"，冻结金额分 "+order.amountFen});
  payPanelStatus("渠道到账金额与冻结应收不一致，已停止自动结账，不要重复收款。联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 if(d.outTradeNo&&d.outTradeNo!==order.outTradeNo){
  payRecordUpdate(order.outTradeNo,{status:"单号异常待核对",
   note:"渠道单号 "+d.outTradeNo});
  payPanelStatus("渠道单号不一致，已停止自动结账，不要重复收款。",true);return}
 order.done=true;payStopPoll();
 var tradeNo=d.tradeNo||d.transactionId||order.tradeNo||"";
 co._payVerified={tradeNo:tradeNo,outTradeNo:order.outTradeNo,
  method:order.method,methodName:order.methodName||co.method,
  amount:order.amount,amountFen:order.amountFen};
 co.method=co._payVerified.methodName;
 payRecordUpdate(order.outTradeNo,{tradeNo:tradeNo,
  status:"已支付未记账"});
 log("真支付到账",co.label+" "+money(order.amount)+" "+co.method
  +(tradeNo?" 交易号 "+tradeNo:""));
 if(!$("#co-pay-panel")){
  toast("真支付已到账 "+money(order.amount)+"，结账窗口已关，重新结账确认记账");
  return}
 toast("真支付到账 "+money(order.amount)+"（"+co.method+"）");
 finishCheckoutNow()}
function __fsc105050(__fsL105049){
if(!__fsL105049.d||typeof __fsL105049.d!=="object")return {__r:1,v:("")};
if(__fsL105049.d.ok===false||__fsL105049.d.success===false)return {__r:1,v:(__fsL105049.d.message||__fsL105049.d.msg||__fsL105049.d.error||"支付接口业务失败")};
__fsL105049.code=(__fsL105049.d.code!=null?__fsL105049.d.code:(__fsL105049.d.errCode!=null?__fsL105049.d.errCode:__fsL105049.d.resultCode));
}
function __fsc105051(__fsL105049){
if(__fsL105049.code!=null&&__fsL105049.code!==""&&!(__fsL105049.code===0||__fsL105049.code==="0"||__fsL105049.code===200||__fsL105049.code==="200"
   ||/^(success|ok)$/i.test(String(__fsL105049.code))))
  return {__r:1,v:(__fsL105049.d.message||__fsL105049.d.msg||__fsL105049.d.error||("支付接口业务失败 code="+__fsL105049.code))};
}
function __fsc105052(__fsL105049){
__fsL105049.st=(String(__fsL105049.d.status||__fsL105049.d.state||__fsL105049.d.result||"").toLowerCase());
if(/^(refund_fail|refund_failed)$/.test(__fsL105049.st))
  return {__r:1,v:(__fsL105049.d.message||__fsL105049.d.msg||__fsL105049.d.error||("支付接口状态 "+__fsL105049.st))};
return {__r:1,v:("")};
}
function payBizFailMsg(d){var __fsL105049={__this:this,__args:arguments};__fsL105049.d=d;var __hs=[__fsc105050,__fsc105051,__fsc105052];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105049);if(__o&&__o.__r)return __o.v}}
/* 资金合规: 整单退款与退单同口径过退单上限, 超限主管授权。
   旧 bill-refund 入口不查 limitCheck, 退菜上限可被整单退款绕过。 */
function refundSupGate(b,amt,retry){
 if(!b||b._refundSupAuthed)return true;
 var msg=(typeof limitCheck==="function")?limitCheck("retAmt",amt,"退款"):"";
 if(!msg)return true;
 supAuthModal("退款超限",msg+"。本单退 "+money(amt),function(){
  if(typeof authLog==="function")authLog("退款超限",b.id+" 退 "+money(amt));
  b._refundSupAuthed=true;if(retry)retry()});
 return false}
