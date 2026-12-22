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
