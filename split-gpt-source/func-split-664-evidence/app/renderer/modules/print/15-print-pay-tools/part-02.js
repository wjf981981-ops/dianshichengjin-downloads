/* split-deep2: modules/print/15-print-pay-tools.js 第780-1514行 (part 2/5), 须按 loader 顺序加载, 函数体逐字未改 */
function processPrintJob(job,alertUser){
if(job.cancelled||job.status==="cancelled")return false;
if(_printSending[job.id])return false;
var pr=S.printers.filter(function(x){return x.id===job.printerId})[0];
var ps2=ensurePrintSettings();
if(pr&&ps2.failover&&(!pr.on||(pr.fault&&pr.fault!=="正常"))){
var bak2=printerFor(job.kind,job.area,{cat:job.cat||""});
if(bak2&&bak2.id!==pr.id&&bak2.on&&bak2.fault==="正常"){
log("打印故障自动切换",job.title+" "+pr.name+" → "+bak2.name);
job.printerId=bak2.id;job.printerName=(bak2.code?bak2.code+" ":"")+bak2.name;
pr=bak2}}
 if(!pr)return printJobFail(job,null,"打印机不存在，先到打印页添加打印机",alertUser);
 if(!pr.on)return printJobFail(job,pr,"这台打印机已断开（打印页点连接）",alertUser);
 if(pr.fault&&pr.fault!=="正常")
  return printJobFail(job,pr,"打印机状态："+pr.fault,alertUser);
 _printSending[job.id]=true;job.status="sending";
 var bytes;
 try{bytes=escposBytes(job,pr)}catch(e){
  delete _printSending[job.id];
  return printJobFail(job,pr,(e&&e.message)||"单据生成失败",alertUser)}
 /* 同一打印机串行发送: 多份/多单并发会交错字节、乱序、USB/蓝牙分片串单 */
 var chainKey=pr.id||job.printerName;
 var prev=_printChains[chainKey]||Promise.resolve();
 var run=prev.then(function(){
  if(job.cancelled||job.status==="cancelled"){
   delete _printSending[job.id];throw {cancelled:true}}
  return sendToPrinter(pr,bytes,job.title,job.content||job.title)});
 _printChains[chainKey]=run.then(function(){},function(){});
 run.then(function(channel){
  if(job.cancelled){delete _printSending[job.id];return}
  delete _printSending[job.id];
  job.status="done";job.doneAt=nowT();job.lastError="";job.channel=channel;
  var srec=printRecordOf(job);
  srec.status=job.retries>0?"已补打成功":"成功";
  srec.retries=job.retries;srec.lastError="";srec.doneAt=printRecTime();
  srec.printerName=job.printerName;srec.channel=channel;
  S.printFaults.forEach(function(f){if(f.jobId===job.id)f.resolved=true});
  S.printQueue=S.printQueue.filter(function(j){return j.status!=="done"})
   .concat(S.printQueue.filter(function(j){return j.status==="done"}).slice(0,10));
  log("打印成功",job.title+" · "+job.printerName+" · "+channel);
  save();renderNav();
  toast(/未确认/.test(channel)
   ?"已发送未确认，请看小票是否出来："+job.title+"（"+channel+"）"
   :"打印成功："+job.title+"（"+job.printerName+" · "+channel+"）");
  if(job.retries>0)announce("print","补打成功，"+job.title+"已打印");
  if(view==="printers")render()})
 .catch(function(e){
  delete _printSending[job.id];
  if(e&&e.cancelled)return;
  if(job.cancelled)return;
  printJobFail(job,pr,(e&&e.message)||"打印发送失败",alertUser,!!(e&&e.ambiguous))});
 return true}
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
setInterval(function(){
 var dueChanged=false;
 (S.waitCall||[]).forEach(function(q){
  if(q.status==="waiting"&&q.time&&!q.alerted&&q.time<=nowT()){
   q.alerted=true;dueChanged=true;
   announce("call","等位时间到，请 "+q.num+" 号 "+q.name+" 入座");
   toast("等位时间到："+q.num+" 号 "+q.name+"（预约 "+q.time+"）")}});
 if(dueChanged){save();if(view==="call"||view==="biz")render()}
 (S.printQueue||[]).filter(function(j){
var ps3=ensurePrintSettings();
return ps3.autoRetry&&j.status==="failed"&&!j.noAutoRetry
&&j.retries<(ps3.maxRetries||5)&&j.nextRetry&&Date.now()>=j.nextRetry})
 .forEach(function(j){processPrintJob(j,false)})},5000);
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
function printerEditChannelHtml(pr){
 var cats=S.cats||[];
 return '<h3 style="margin:16px 0 8px">真打印通道</h3>'
  +'<p class="muted">当前：'+esc(printerChannelLabel(pr))+'</p>'
  +'<div class="param-grid">'
  +'<label class="f"><span>通道</span><select id="pe-channel" aria-label="打印通道">'
  +PRINT_CHANNELS.map(function(x){
    return '<option value="'+x[0]+'"'+((pr.channel||"auto")===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")
  +'</select></label>'
  +tf("pe-paper","纸宽",pr.paper||"80","sel",[["80","80mm"],["58","58mm"]])
  +tf("pe-paper-type","纸型",pr.paperType||"热敏","sel",
    [["热敏","热敏纸"],["标签","标签纸"],["针式","针式/复写"]])
  +tf("pe-baud","串口波特率",pr.baud||9600,"sel",
    [9600,19200,38400,57600,115200].map(function(b){return[b,b]}))
  +tf("pe-com","串口 COM 口",pr.com||"COM1","sel",
    ["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8"].map(function(c){return[c,c]}))
  +tf("pe-data-bits","数据位",pr.dataBits||8,"sel",[[8,8],[7,7]])
  +tf("pe-stop-bits","停止位",pr.stopBits||1,"sel",[[1,1],[2,2]])
  +tf("pe-parity","校验位",pr.parity||"无","sel",
    [["无","无校验"],["奇","奇校验"],["偶","偶校验"]])
  +tf("pe-flow","流控",pr.flow||"无","sel",
    [["无","无"],["硬件","硬件 RTS/CTS"],["软件","软件 XON/XOFF"]])
  +tf("pe-density","打印浓度（1-8，部分机型支持）",pr.density||4,"number")
  +tf("pe-speed","打印速度（mm/s，记录用）",pr.speed||"", "number")
  +tf("pe-cut-mode","切纸方式",pr.cutMode||"full","sel",
    [["full","全切"],["partial","半切"],["none","不切纸"]])
  +tf("pe-beep","蜂鸣次数（留空跟单据）",pr.beepTimes==null?"":pr.beepTimes,"number")
  +tf("pe-drawer-pin","钱箱引脚",pr.drawerPin||0,"sel",[[0,"引脚2（常用）"],[1,"引脚5"]])
  +tf("pe-cloud-id","云打印设备号",pr.cloudId||"")
  +tf("pe-wifi-ssid","WiFi 名称（SSID）",pr.wifiSsid||"")
  +tf("pe-bt-mac","蓝牙 MAC/名称",pr.btMac||pr.btName||"")
  +"</div>"
  +'<div class="param-sec">绑定分类 / 档口（后厨分单时打到这台）</div>'
  +(cats.length?multiPickHtml("pe-cat-pick","绑定分类 / 档口",cats,pr.cats||[],
     '<span style="display:none">'+cats.map(function(c){
       return '<input type="checkbox" class="pe-cat" value="'+esc(c)+'"'
        +((pr.cats||[]).indexOf(c)>=0?" checked":"")+">"}).join("")+"</span>")
    :'<span class="muted">暂无菜品分类</span>')
  +'<div class="param-switches">'
  +tsw("pe-cut","打印后自动切纸",pr.cut!==false)
  +tsw("pe-drawer","结账单弹钱箱",!!pr.drawer)
  +tsw("pe-default","设为默认打印机",!!pr.isDefault)
  +tsw("pe-backup","设为备用打印机（故障自动切）",!!pr.isBackup)
  +tsw("pe-auto-reconnect","断线自动重连",pr.autoReconnect!==false)
  +"</div>"
  +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
  +'<button class="btn" data-act="printer-bind-usb" data-id="'+pr.id+'">绑定USB打印机</button>'
  +'<button class="btn" data-act="printer-bind-bt" data-id="'+pr.id+'">绑定蓝牙打印机</button>'
  +'<button class="btn" data-act="printer-bind-serial" data-id="'+pr.id+'">绑定串口打印机</button>'
  +'<span class="muted">绑定后自动打一张测试页验证</span></div>'}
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
function payCfgValidate(c){
 if(!c||typeof c!=="object")return{ok:false,msg:"支付配置不对"};
 if(c.rate!==""&&c.rate!=null){
  var _rate=parseFloat(c.rate);
  if(!isFinite(_rate)||_rate<0||_rate>100)
   return{ok:false,msg:"费率不对（千分之 0-100），改对再保存"}}
 if(c.enabled&&c.mode!=="cloud"){
  if(!c.apiUrl||!/^https:\/\//i.test(c.apiUrl))
   return{ok:false,msg:"支付接口必须是 https 地址，付款码不能明文发送"};
  if(!String(c.mchId||"").trim())
   return{ok:false,msg:"开通真支付要填商户号，没商户号不能开通"};
  if(c.signType!=="md5"&&c.signType!=="none")
   return{ok:false,msg:"签名方式不对"};
  if(c.signType==="md5"&&!c.secret)
   return{ok:false,msg:"MD5 签名要填接口密钥，没密钥收款会被拦下"}}
 if(c.enabled&&c.signType==="none"&&c.mode!=="cloud")
  return{ok:true,warn:"不签名：通道响应无法验签，只适合接口自带鉴权或专线，"
   +"确认服务商就是这么对接的再开通"};
 return{ok:true}}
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
function payVerifyResponse(d,cfgOpt){
 if(!d||typeof d!=="object")return "";
 var c=cfgOpt||ensurePayCfg();
 var mch=d.mchId||d.merchantId||d.mch_id||"";
 if(mch&&c.mchId&&String(mch)!==String(c.mchId))
  return "支付响应商户号不符（"+mch+"），已拦下不落账";
 var cur=d.currency||d.currencyCode||d.feeType||"";
 if(cur&&!/^(CNY|RMB|156)$/i.test(String(cur)))
  return "支付响应币种不符（"+cur+"，本店只收人民币），已拦下不落账";
 if(c.signType==="md5"&&payLocalSecret(c)&&!d.sign)
  return "支付响应缺签名，已拦下不落账，联系服务商核对（服务商确不签响应时，把签名方式改「不签名」再收款）";
 if(d.sign&&c.signType==="md5"&&payLocalSecret(c)
   &&String(d.sign).toUpperCase()!==paySign(d,payLocalSecret(c)))
  return "支付响应签名不对，已拦下不落账，联系服务商核对";
 return ""}
function payStatusOf(d){
 var s=String((d&&(d.status||d.tradeStatus||d.payStatus))||"").toLowerCase();
 if(s==="paid"||s==="success"||s==="1"||s==="true")return "paid";
 if(s==="failed"||s==="fail"||s==="closed"||s==="cancelled"||s==="canceled")
  return "failed";
 if(s==="refunded"||s==="refund")return "refunded";
 return "pending"}
function payReq(path,body,cfgOpt){
 var c=cfgOpt||ensurePayCfg();
 var payload=Object.assign({},body||{});
 if(c.mode==="cloud"){
  if(!cloudToken())return Promise.reject(new Error("云端支付要先云端登录"));
  return cloudReq("/api/pay"+path,{method:"POST",body:payload})
   .then(function(d){var _f=typeof payBizFailMsg==="function"?payBizFailMsg(d):"";
    if(_f)throw new Error(_f);
    var _v=payVerifyResponse(d,c);if(_v)throw new Error(_v);
    /* 云端响应带签名必须验(旧逻辑云端分支不验, 假签名也落账);
       不带签名仍放行: 云端代签响应是否签名未定, 靠云端登录态+https */
    if(c.signType==="md5"&&d&&d.sign&&!payLocalSecret(c)){
     if(window.dscjPay&&dscjPay.verify)
      return dscjPay.verify(d).then(function(v){
       if(!v||!v.ok||!v.verified)
        throw new Error("支付响应签名不对，已拦下不落账，联系服务商核对");
       return d});
     throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对")}
    return d})}
 var url=String(c.apiUrl||"").replace(/\/+$/,"");
 if(!url)return Promise.reject(new Error("没填支付接口地址"));
 if(!/^https:\/\//i.test(url))
  return Promise.reject(new Error("支付接口必须是 https 地址，付款码不能明文发送"));
 if(c.signType==="md5"&&payLocalSecret(c))
  payload.sign=paySign(payload,payLocalSecret(c));
 else if(c.signType==="md5"&&window.dscjPay&&dscjPay.sign){
  return dscjPay.sign(payload).then(function(r){
   if(!r||!r.ok||!r.sign)throw new Error("支付签名失败："+((r&&r.error)||"主进程未配置密钥"));
   payload.sign=r.sign;return payReqSend(url,path,payload,c)});
 }
 if(c.signType==="md5")
  return Promise.reject(new Error("支付密钥未配置或主进程签名不可用，已拦下没发通道，联系服务商核对密钥"));
 return payReqSend(url,path,payload,c)}
function payReqSend(url,path,payload,c){
 var ctrl=window.AbortController?new AbortController():null;
 var timer=setTimeout(function(){if(ctrl)ctrl.abort()},15000);
 return fetch(url+path,{method:"POST",
  headers:{"Content-Type":"application/json"},
  signal:ctrl?ctrl.signal:undefined,body:JSON.stringify(payload)})
 .then(function(r){clearTimeout(timer);
  return r.text().then(function(t){var d={};
   try{d=t?JSON.parse(t):{}}catch(e){}
   var _bizFail=typeof payBizFailMsg==="function"?payBizFailMsg(d):"";
   if(!r.ok||_bizFail)
    throw new Error(_bizFail||d.message||d.msg||d.error||("支付接口返回 HTTP "+r.status));
   var _verr=payVerifyResponse(d,c);if(_verr)throw new Error(_verr);
   if(c.signType==="md5"&&!payLocalSecret(c)&&d.sign&&window.dscjPay&&dscjPay.verify)
    return dscjPay.verify(d).then(function(v){
     if(!v||!v.ok||!v.verified)throw new Error("支付响应签名不对，已拦下不落账，联系服务商核对");
     return d});
   if(c.signType==="md5"&&!payLocalSecret(c)&&!d.sign)
    throw new Error("支付响应缺签名，已拦下不落账，联系服务商核对");
   if(c.signType==="md5"&&!payLocalSecret(c)&&d.sign&&!(window.dscjPay&&dscjPay.verify))
    throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对");
   return d})})
 .catch(function(e){clearTimeout(timer);
  if(e.name==="AbortError")throw new Error("支付接口超时，检查网络后重试");
  if(e instanceof TypeError)
   throw new Error("支付接口连不上，检查接口地址和网络");
  throw e})}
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
function finishCheckoutInner(){
 if(co&&(co._payClosing||co._payCancelWanted)){
  toast("正在关单确认，确认前先别改其他支付方式结账");return}
 if(co&&co._payOrder&&!co._payVerified){
  toast("已有真支付单，先查付款状态或取消支付关单确认，再结账");return}
 var c=coCalc();
 var _badItem=c.items.filter(function(i){return i.status!=="returned"
   &&(!(i.qty>0)||i.qty>9999||!(i.price>=0)||i.price>1000000)})[0];
 if(_badItem){toast("菜品数量或价格不对（"+_badItem.name+" ×"+_badItem.qty
   +"），改对再结账");return}
 if(!(c.payable>=0)||c.payable>10000000){
  toast("应收金额异常（"+money(c.payable)+"），超过单笔上限，核对订单再结账");return}
 if(co._payVerified){finishCheckoutNow();return}
 if(c.comboOn&&payReady()&&c.comboPays.some(function(x){
   return isOnlinePayMethod(x.method)})){
  toast("真支付已开通，组合支付里的微信/支付宝不能按线下记账。改单笔真支付，或组合里只用现金/刷卡/签单");return}
 if(c.comboOn||co.method==="免单"||co.method==="挂账"||co.method==="签单"){
  finishCheckoutNow();return}
 if(isOnlinePayMethod(co.method)&&payReady()&&!co._payVerified
  &&c.payable>0){startRealPay();return}
 finishCheckoutNow()}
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
function payPanelCancel(){
 if(!co)return;
 if(co._payClosing){
  payPanelStatus("正在关单确认，确认前先别改其他支付方式…",true);return}
 if(co._payBusy&&!co._payOrder){
  /* 下单请求在途: 等结果回来再关单, 期间不放行改其他支付方式 */
  co._payCancelWanted=true;
  payPanelStatus("正在下单，等下单结果后关单确认，先别改其他支付方式",true);
  return}
 payStopPoll();
 var ctx=co,order=co._payOrder;
 function finishCancel(msg){
  if(co!==ctx)return;
  ctx._payOrder=null;ctx._payBusy=false;ctx._payClosing=false;
  ctx._payCancelWanted=false;ctx._payFreeze=null;
  var panel=$("#co-pay-panel"),btn=$("#co-confirm-btn");
  if(panel){panel.style.display="none";panel.innerHTML=""}
  if(btn)btn.disabled=false;
  coSetPayFrozen(false);coPayNoteUpdate();toast(msg)}
 if(!order||order.done){
  finishCancel("已取消真支付，可改现金或重新发起");return}
 ctx._payClosing=true;
 payPanelStatus("正在关单确认，确认前先别改其他支付方式…");
 var c=ensurePayCfg();
 payReq("/query",{mchId:c.mchId,currency:"CNY",
  outTradeNo:order.outTradeNo,tradeNo:order.tradeNo||""})
 .then(function(d){
  if(co!==ctx)return null;
  if(payStatusOf(d)==="paid"){
   ctx._payClosing=false;ctx._payCancelWanted=false;
   payPanelStatus("客人已付款，不能取消，按已付款结账",true);
   paySuccess(d);return null}
  return payReq("/close",{mchId:c.mchId,
   outTradeNo:order.outTradeNo,tradeNo:order.tradeNo||""})})
 .then(function(d){
  if(!d||co!==ctx)return;
  var st=String((d&&(d.status||d.tradeStatus||d.state))||"")
   .toLowerCase();
  if(st&&!/^(closed|cancelled|canceled|success|failed|fail)$/.test(st))
   throw new Error("关单状态 "+st+" 未确认");
  order.done=true;
  payRecordUpdate(order.outTradeNo,{status:"已关单",
   note:"取消支付关单确认"});
  finishCancel("已关单确认，可改现金或重新发起")})
 .catch(function(e){
  if(co!==ctx)return;
  ctx._payClosing=false;
  payPanelStatus("关单没确认："+(e.message||e)
   +"。先点查询付款状态，不要改其他支付方式结账，单号 "
   +order.outTradeNo,true);
  toast("关单没确认，不要改其他支付方式结账，先查付款状态");
  payPoll(false)})}
function payCreate(authCode){
 if(!co||co._payBusy||co._payOrder||co._payVerified){
  payPanelStatus("已有真支付单，先查付款状态，不要重复收款",true);return}
 var ctx=co;
 if(!ctx._payFreeze||Math.round(coCalc().payable*100)!==ctx._payFreeze.amountFen
  ||coOrderFingerprint(ctx.order)!==ctx._payFreeze.orderPrint){
  payPanelStatus("应收或订单已变化，已停止收款。取消支付后重新结账核对",true);return}
 var c=ensurePayCfg();
 var method=payMethodCode(co.method);
 if(authCode){
  if(/^1[0-5]\d{16}$/.test(authCode))method="wechat";
  else if(/^2[5-9]\d{14,22}$/.test(authCode))method="alipay";
  else{payPanelStatus("付款码不对：微信付款码 18 位以 10-15 开头，支付宝 25-30 开头，重新扫",true);return}
  co.method=method==="alipay"?"支付宝":"微信";
  if(co._payFreeze)co._payFreeze.methodName=co.method;
  $$("#co-pays .btn").forEach(function(b){
   b.classList.toggle("pri",b.getAttribute("data-p")===co.method)})}
 var outTradeNo="DSCJ"+Date.now().toString(36).toUpperCase()
  +Math.random().toString(36).slice(2,8).toUpperCase();
 co._payBusy=true;co._payPendingNo=outTradeNo;
 payRecordAdd({outTradeNo:outTradeNo,tradeNo:"",method:method,
  amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
  status:"待支付",label:ctx.label,tableId:ctx.tableId||"",
  holdId:ctx.holdId||"",ctx:ctx.ctx});
 payPanelStatus(authCode?"正在扣款…":"正在生成收款码…");
 payReq("/create",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,
  amountFen:Math.round(co._payAmount*100),method:method,
  authCode:authCode||"",subject:S.store.name+" "+co.label,
  storeName:S.store.name})
 .then(function(d){
  ctx._payBusy=false;
  if(co!==ctx){payRecordUpdate(outTradeNo,{status:"待支付",
   tradeNo:d.tradeNo||d.transactionId||"",note:"结账窗口已切换，待恢复查单"});return}
  if(ctx._payCancelWanted&&payStatusOf(d)!=="paid"){
   ctx._payOrder={outTradeNo:outTradeNo,
    tradeNo:d.tradeNo||d.transactionId||"",amount:ctx._payAmount,
    amountFen:ctx._payFreeze.amountFen,method:method,
    methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
   payRecordUpdate(outTradeNo,{tradeNo:ctx._payOrder.tradeNo,
    status:"待支付"});
   payPanelCancel();return}
  co._payOrder={outTradeNo:outTradeNo,tradeNo:d.tradeNo||d.transactionId||"",
   amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
   method:method,methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
  payRecordUpdate(outTradeNo,{tradeNo:co._payOrder.tradeNo,status:"待支付"});
  var qrBox=$("#co-pay-qr");
  if(qrBox&&(d.codeUrl||d.qrCode)){
   qrBox.innerHTML='<div data-qr="'+esc(d.codeUrl||d.qrCode)
    +'" data-size="220" style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
    +'<p class="muted">客人用'+(method==="alipay"?"支付宝":"微信")+'扫这个码付款</p>';
   renderQrs()}
  else if(qrBox&&d.qrImageUrl){
   qrBox.innerHTML='<img src="'+esc(d.qrImageUrl)+'" alt="收款二维码" style="width:220px;border-radius:12px">'}
  if(payStatusOf(d)==="paid"){payPoll(true);return}
  payPanelStatus(authCode?"已提交扣款，等通道确认…":"收款码已生成，等客人付款…");
  payPoll(false)})
 .catch(function(e){
  ctx._payBusy=false;
  /* 响应丢失不等于没扣款：先按商户单号查单，查不到/未付才允许重试 */
  payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,tradeNo:""})
  .then(function(d){
   if(payStatusOf(d)==="paid"){
    if(co===ctx){ctx._payOrder={outTradeNo:outTradeNo,
      tradeNo:d.tradeNo||d.transactionId||"",amount:ctx._payAmount,
      amountFen:ctx._payFreeze.amountFen,method:method,
      methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
     paySuccess(d)}
    else payRecordUpdate(outTradeNo,{status:"已支付未记账",
      tradeNo:d.tradeNo||d.transactionId||""});
    return}
   payRecordUpdate(outTradeNo,{status:"下单失败",note:e.message||""});
   if(co===ctx&&ctx._payCancelWanted){ctx._payCancelWanted=false;
    payPanelCancel()}
   else if(co===ctx)payPanelStatus("下单失败且查单未付款："+(e.message||e)
    +"。可重试，或取消改现金。",true)})
  .catch(function(){
   payRecordUpdate(outTradeNo,{status:"待查单",note:e.message||""});
   if(co===ctx){ctx._payOrder={outTradeNo:outTradeNo,tradeNo:"",
     amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
     method:method,methodName:ctx.method,
     deadline:Date.now()+c.timeoutSec*1000};
    if(ctx._payCancelWanted){ctx._payCancelWanted=false;
     payPanelCancel()}
    else payPanelStatus("下单结果不确定，已冻结金额。先点查询付款状态，不要重复扫码收款。",true)}})})}
function payPoll(immediate){
 payStopPoll();
 if(!co||!co._payOrder)return;
 var order=co._payOrder,c=ensurePayCfg();
 function query(){
  if(!co||co._payOrder!==order||order.done)return;
  payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:order.outTradeNo,
   tradeNo:order.tradeNo||""})
  .then(function(d){
   if(!co||co._payOrder!==order||order.done)return;
   var st=payStatusOf(d);
   if(st==="paid"){paySuccess(d);return}
   if(st==="failed"){
    order.done=true;
    payRecordUpdate(order.outTradeNo,{tradeNo:order.tradeNo,
     status:"支付失败",note:d.message||d.msg||""});
    payPanelStatus("支付失败："+(d.message||d.msg||"客人取消或余额不足")
     +"。可重新扫码，或取消改现金。",true);
    co._payOrder=null;return}
   if(Date.now()>order.deadline){
    payPanelStatus("还没查到到账，先点「查询付款状态」核对，不要重复收款；"
     +"确认没付再取消重来。",true);return}
   _payPollTimer=setTimeout(query,2500)})
  .catch(function(e){
   if(!co||co._payOrder!==order||order.done)return;
   if(e&&/商户号不符|币种不符|签名不对/.test(e.message||"")){
    order.done=true;
    payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
     note:e.message});
    payPanelStatus(e.message+"。不要重复收款，联系服务商按单号核对 "
     +order.outTradeNo,true);return}
   if(Date.now()>order.deadline){
    payPanelStatus("查单超时，点「查询付款状态」再核对，不要重复收款。",true);
    return}
   _payPollTimer=setTimeout(query,3000)})}
 if(immediate)query();
 else _payPollTimer=setTimeout(query,2000)}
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
function payBizFailMsg(d){
 if(!d||typeof d!=="object")return "";
 if(d.ok===false||d.success===false)return d.message||d.msg||d.error||"支付接口业务失败";
 var code=d.code!=null?d.code:(d.errCode!=null?d.errCode:d.resultCode);
 if(code!=null&&code!==""&&!(code===0||code==="0"||code===200||code==="200"
   ||/^(success|ok)$/i.test(String(code))))
  return d.message||d.msg||d.error||("支付接口业务失败 code="+code);
 var st=String(d.status||d.state||d.result||"").toLowerCase();
 if(/^(refund_fail|refund_failed)$/.test(st))
  return d.message||d.msg||d.error||("支付接口状态 "+st);
 return ""}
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
