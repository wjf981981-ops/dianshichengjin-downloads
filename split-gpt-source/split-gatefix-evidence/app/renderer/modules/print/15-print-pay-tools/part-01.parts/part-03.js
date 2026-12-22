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
function enqueuePrint(title,content,kind,area,opts){
opts=opts||{};
title=retailText(title);content=retailText(content||"");
var type=opts.ticketType||classifyTicket(title,kind);
var tc=ensureTicketCfg(type),ps=ensurePrintSettings();
if(opts.auto&&(!tc.enabled||!tc.autoPrint)){
return{skipped:true,printerName:"未打印（"+ticketLabel(type)+"自动打印已关）",
title:title,ticketType:type}}
var useKind=tc.printerKind&&tc.printerKind!=="跟随"&&!opts.keepKind
?tc.printerKind:(kind||"前台");
var pr=opts.printerId
?(S.printers.filter(function(x){return x.id===opts.printerId})[0]
  ||printerFor(useKind,area,opts))
:(tc.printerId?S.printers.filter(function(x){
  return x.id===tc.printerId&&(!area||!(x.areas||[]).length||(x.areas||[]).indexOf(area)>=0)})[0]:null)
||printerFor(useKind,area,opts);
var copies=Math.min(9,Math.max(1,parseInt(
opts.copies!=null?opts.copies:tc.copies,10)||1));
var finalContent=applyTicketText(title,content,type,opts);
var first=null;
for(var ci=0;ci<copies;ci++){
var job={id:uid("pj"),title:title+(copies>1?"（第"+(ci+1)+"/"+copies+"份）":""),
content:finalContent,kind:useKind,area:area||"",
ticketType:type,cat:opts.cat||"",drawer:opts.drawer,copies:copies,copyIndex:ci+1,
printerId:pr?pr.id:"",printerName:pr?((pr.code?pr.code+" ":"")+pr.name):"无打印机",
status:"queued",retries:0,createdAt:nowT(),lastError:"",nextRetry:0,
forceAlert:opts.forceAlert,reprint:!!opts.reprint};
S.printQueue.unshift(job);printRecordOf(job);
if(!first)first=job;
(function(j){
var delay=((ps.printDelaySec||0)+(tc.delaySec||0))*1000;
if(delay>0)setTimeout(function(){processPrintJob(j,true)},delay);
else processPrintJob(j,true)})(job)}
save();
return first}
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
