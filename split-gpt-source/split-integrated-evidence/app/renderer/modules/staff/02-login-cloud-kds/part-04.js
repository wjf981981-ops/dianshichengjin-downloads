/* split-deep2: modules/staff/02-login-cloud-kds.js 第1747-1886行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
function todayCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.today)S.theme.today={};
 var c=S.theme.today;
 if(c.show===undefined)c.show=true;
 if(!/^#[0-9a-f]{6}$/i.test(c.bg||""))c.bg="#F5EFE6";
 if(!/^#[0-9a-f]{6}$/i.test(c.fg||""))c.fg="#7a5a24";
 if(c.show===undefined)c.show=true;
 c.scale=Math.min(150,Math.max(50,parseInt(c.scale,10)||100));
 c.w=Math.min(460,Math.max(220,parseInt(c.w,10)||322));
 return c}
function clockCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.clock)S.theme.clock={};
 var c=S.theme.clock;
 if(c.show===undefined)c.show=true;
 var _mainBg=/^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6";
 if(String(c.bg||"").toLowerCase()==="#141519"&&String(c.fg||"").toLowerCase()==="#f5eeda"){c.bg=_mainBg;c.fg="#7a5a24"}
 if(!/^#[0-9a-f]{6}$/i.test(c.bg||""))c.bg=_mainBg;
 if(!/^#[0-9a-f]{6}$/i.test(c.fg||""))c.fg="#7a5a24";
 c.scale=Math.min(160,Math.max(50,parseInt(c.scale,10)||100));
 return c}
function applyClockCfg(){
 var el=document.getElementById("clock");if(!el||typeof S==="undefined"||!S)return;
 var c=clockCfg();
 el.style.display=c.show?"":"none";
 el.style.setProperty("--clock-bg",c.bg);
 el.style.setProperty("--clock-fg",c.fg);
 el.style.setProperty("--clock-scale",c.scale/100)}
function tick(){var d=new Date();
 var pad=function(n){return String(n).padStart(2,"0")};
 var wk=["周日","周一","周二","周三","周四","周五","周六"][d.getDay()];
 applyClockCfg();try{applySoldoutSchedule()}catch(e){}
 $("#clock").innerHTML='<span class="ck-dot"></span><span class="ck-date">'
  +(d.getMonth()+1)+"月"+d.getDate()+"日 "+wk+'</span><span class="ck-time">'
  +pad(d.getHours())+":"+pad(d.getMinutes())+'</span><span class="ck-sec">'
  +pad(d.getSeconds())+"秒</span>";
 if(typeof _jig!=="undefined"&&_jig.mode)jigEnsureHandles();
 if(d.getTime()-_chipAt>10000){_chipAt=d.getTime();applyBrand()}
 try{printerHeartbeat(d.getTime())}catch(e){}
 try{if(typeof grpPubTick==="function")grpPubTick()}catch(e){}
 try{applyCat()}catch(e){}}
var _hbAt=0;
function printerProbe(p){
 /* T463/T466/T467 真探测: 本地版走主进程DLE EOT, 网口走打印助手/status; 无通道如实返回null */
 if(p&&p.ip&&window.dscjDevice&&window.dscjDevice.printerStatus)
  return Promise.resolve(window.dscjDevice.printerStatus(p.ip,p.port||9100))
   .catch(function(e){return{ok:false,reachable:false,error:String(e&&e.message||e)}});
 var cfg=(typeof ensurePrintCfg==="function")?ensurePrintCfg():{};
 var url=String(cfg.agentUrl||"").replace(/\/+$/,"");
 if(p&&p.ip&&url&&window.fetch){
  var headers={};if(cfg.agentToken)headers["X-Print-Token"]=cfg.agentToken;
  return fetch(url+"/status?ip="+encodeURIComponent(p.ip)+"&port="+(p.port||9100),
   {headers:headers,cache:"no-store"}).then(function(r){return r.json()})
   .catch(function(e){return{ok:false,reachable:false,error:String(e&&e.message||e)}})}
 return Promise.resolve(null)}
function printerHeartbeat(now,force){
 if(typeof S==="undefined"||!S||!Array.isArray(S.printers))return Promise.resolve([]);
 var ps=(typeof ensurePrintSettings==="function")?ensurePrintSettings():{};
 var gap=Math.max(10,ps.heartbeatSec||60)*1000;
 if(!force&&now-_hbAt<gap)return Promise.resolve([]);_hbAt=now;
 var jobs=S.printers.map(function(p){
  p.lastPatrol=new Date(now).toLocaleTimeString("zh-CN",{hour12:false});
  if(!(ps.autoReconnect&&p.autoReconnect!==false))return Promise.resolve(p);
  return printerProbe(p).then(function(st){
   if(!st){p.reconnectNote="无状态通道（USB/驱动），以打印结果为准";return p}
   if(st.ok&&st.statusKnown){
    var fault=st.fault||(st.paperOut?"缺纸":st.jam||st.error?"卡纸":st.online===false?"离线":"正常");
    var wasFault=p.fault&&p.fault!=="正常";
    p.fault=fault;p.on=fault!=="离线";
    p.reconnectNote=fault==="正常"?"已自动重连，状态正常":"状态："+fault+"，请处理后自动恢复";
    if(fault!=="正常"&&typeof toast==="function")
     toast(p.name+" 打印机"+fault+"，单据保留在补打队列，处理后自动补打");
    /* T464 恢复自动: 状态转正常即自动补打该打印机失败单 */
    if(fault==="正常"&&(wasFault||!p.on===false||true)
       &&typeof processPrintJob==="function"&&Array.isArray(S.printQueue))
     S.printQueue.filter(function(j){return j.printerId===p.id&&j.status==="failed"})
      .forEach(function(j){j.nextRetry=0;processPrintJob(j,false)});
   }else if(st.ok&&st.reachable){p.on=true;
    if(p.fault==="离线")p.fault="正常";
    p.reconnectNote="网口通，机型未回状态，以测试页为准";
    if(typeof processPrintJob==="function"&&Array.isArray(S.printQueue))
     S.printQueue.filter(function(j){return j.printerId===p.id&&j.status==="failed"})
      .forEach(function(j){j.nextRetry=0;processPrintJob(j,false)});
   }else{p.on=false;p.fault="离线";
    p.reconnectNote="自动重连探测失败："+(st.error||"连不上")+"，下轮心跳再探"}
   return p})});
 return Promise.all(jobs).then(function(r){
  try{if(typeof save==="function")save();
   if(typeof view!=="undefined"&&view==="printers"&&typeof render==="function")render()}catch(e){}
  return r})}
setInterval(tick,1000);
setInterval(function(){
 if(view==="data"&&!document.hidden&&!$("#mask").classList.contains("show"))render()},15000);
/* 自动全屏：电脑版程序打开就全屏。先走宿主桥接（WebView2/Electron/Tauri/pywebview/NW），
   再走浏览器全屏；浏览器要求用户手势时，第一次点击/按键或登录成功立刻补上。 */
function hostBridge(msg){
 try{
  if(window.chrome&&window.chrome.webview&&window.chrome.webview.postMessage){
   window.chrome.webview.postMessage(msg);return true}
  var api=window.electronAPI||window.api;
  if(api&&typeof api[msg.type]==="function"){api[msg.type](msg);return true}
  if(typeof window["app"+msg.type.charAt(0).toUpperCase()+msg.type.slice(1)]==="function"){
   window["app"+msg.type.charAt(0).toUpperCase()+msg.type.slice(1)](msg);return true}
  if(window.pywebview&&window.pywebview.api&&typeof window.pywebview.api[msg.type]==="function"){
   window.pywebview.api[msg.type](msg);return true}
  if(window.__TAURI__&&window.__TAURI__.window&&window.__TAURI__.window.appWindow){
   var aw=window.__TAURI__.window.appWindow;
   if(msg.type==="fullscreen"&&aw.setFullscreen){aw.setFullscreen(true);return true}
   if(msg.type==="minimize"&&aw.minimize){aw.minimize();return true}}
  if(window.nw&&window.nw.Window){
   var nwWin=window.nw.Window.get();
   if(msg.type==="fullscreen"&&nwWin.enterFullscreen){nwWin.enterFullscreen();return true}
   if(msg.type==="minimize"&&nwWin.minimize){nwWin.minimize();return true}}
 }catch(e){}
 return false}
function enterFullscreen(manual){
 if(document.fullscreenElement){
  if(manual&&document.exitFullscreen)document.exitFullscreen();
  return}
 if(hostBridge({type:"fullscreen",action:"fullscreen"}))return;
 var el=document.documentElement;
 var req=el.requestFullscreen||el.webkitRequestFullscreen||el.msRequestFullscreen;
 if(req){try{var r=req.call(el);if(r&&r.catch)r.catch(function(){})}catch(e){}}
 else if(manual)toast("这台设备不支持全屏")}
function autoFullscreen(){
 var hostLike=location.protocol==="file:"
  ||!!(window.chrome&&window.chrome.webview)
  ||!!window.electronAPI||!!window.__TAURI__||!!window.pywebview||!!window.nw
  ||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)
  ||/[?&]fullscreen=1/.test(location.search);
 if(hostLike)enterFullscreen(false);
 /* 浏览器不许无手势全屏：第一次点击/按键立刻自动全屏，只补一次 */
 var once=function(){
  document.removeEventListener("pointerdown",once,true);
  document.removeEventListener("keydown",once,true);
  if(!document.fullscreenElement)enterFullscreen(false)};
 document.addEventListener("pointerdown",once,true);
 document.addEventListener("keydown",once,true)}
setTimeout(autoFullscreen,60);
