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
function __fsc106330(__fsL106329){
if(__fsL106329.p&&__fsL106329.p.ip&&window.dscjDevice&&window.dscjDevice.printerStatus)
  return {__r:1,v:(Promise.resolve(window.dscjDevice.printerStatus(__fsL106329.p.ip,__fsL106329.p.port||9100))
   .catch(function(e){return{ok:false,reachable:false,error:String(e&&e.message||e)}}))};
__fsL106329.cfg=((typeof ensurePrintCfg==="function")?ensurePrintCfg():{});
__fsL106329.url=(String(__fsL106329.cfg.agentUrl||"").replace(/\/+$/,""));
}
function __fsc106331(__fsL106329){
if(__fsL106329.p&&__fsL106329.p.ip&&__fsL106329.url&&window.fetch){
  __fsL106329.headers=({});if(__fsL106329.cfg.agentToken)__fsL106329.headers["X-Print-Token"]=__fsL106329.cfg.agentToken;
  return {__r:1,v:(fetch(__fsL106329.url+"/status?ip="+encodeURIComponent(__fsL106329.p.ip)+"&port="+(__fsL106329.p.port||9100),
   {headers:__fsL106329.headers,cache:"no-store"}).then(function(r){return r.json()})
   .catch(function(e){return{ok:false,reachable:false,error:String(e&&e.message||e)}}))};}
return {__r:1,v:(Promise.resolve(null))};
}
function printerProbe(p){var __fsL106329={__this:this,__args:arguments};__fsL106329.p=p;var __hs=[__fsc106330,__fsc106331];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106329);if(__o&&__o.__r)return __o.v}}
function __fsc106337(__fsL106332){
__fsL106332.fault=(__fsL106332.st.fault||(__fsL106332.st.paperOut?"缺纸":__fsL106332.st.jam||__fsL106332.st.error?"卡纸":__fsL106332.st.online===false?"离线":"正常"));
__fsL106332.wasFault=(__fsL106332.__up.p.fault&&__fsL106332.__up.p.fault!=="正常");
__fsL106332.__up.p.fault=__fsL106332.fault;
__fsL106332.__up.p.on=__fsL106332.fault!=="离线";
__fsL106332.__up.p.reconnectNote=__fsL106332.fault==="正常"?"已自动重连，状态正常":"状态："+__fsL106332.fault+"，请处理后自动恢复";
if(__fsL106332.fault!=="正常"&&typeof toast==="function")
     toast(__fsL106332.__up.p.name+" 打印机"+__fsL106332.fault+"，单据保留在补打队列，处理后自动补打");
if(__fsL106332.fault==="正常"&&(__fsL106332.wasFault||!__fsL106332.__up.p.on===false||true)
       &&typeof processPrintJob==="function"&&Array.isArray(S.printQueue))
     S.printQueue.filter(function(j){return j.printerId===__fsL106332.__up.p.id&&j.status==="failed"})
      .forEach(function(j){j.nextRetry=0;processPrintJob(j,false)});
}
function __fsc106339(__fsL106332){
if(__fsL106332.st.ok&&__fsL106332.st.reachable){__fsL106332.__up.p.on=true;
    if(__fsL106332.__up.p.fault==="离线")__fsL106332.__up.p.fault="正常";
    __fsL106332.__up.p.reconnectNote="网口通，机型未回状态，以测试页为准";
    if(typeof processPrintJob==="function"&&Array.isArray(S.printQueue))
     S.printQueue.filter(function(j){return j.printerId===__fsL106332.__up.p.id&&j.status==="failed"})
      .forEach(function(j){j.nextRetry=0;processPrintJob(j,false)});
   }else{__fsL106332.__up.p.on=false;__fsL106332.__up.p.fault="离线";
    __fsL106332.__up.p.reconnectNote="自动重连探测失败："+(__fsL106332.st.error||"连不上")+"，下轮心跳再探"}
}
function __fsc106341(__fsL106332){
if(!__fsL106332.st){__fsL106332.__up.p.reconnectNote="无状态通道（USB/驱动），以打印结果为准";return {__r:1,v:(__fsL106332.__up.p)};}
if(__fsL106332.st.ok&&__fsL106332.st.statusKnown){var __fso106338=__fsc106337(__fsL106332);if(__fso106338&&(__fso106338.__r||__fso106338.__b||__fso106338.__c))return __fso106338;}else{var __fso106340=__fsc106339(__fsL106332);if(__fso106340&&(__fso106340.__r||__fso106340.__b||__fso106340.__c))return __fso106340;}
return {__r:1,v:(__fsL106332.__up.p)};
}
function __fsd106336(Lup,__this,__args,st){var __fsL106332={__up:Lup,__this:__this,__args:__args};__fsL106332.st=st;var __hs=[__fsc106341];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106332);if(__o&&__o.__r)return __o.v}}
function __fsp106335(__fsL106332){return (function (st){return __fsd106336(__fsL106332,this,arguments,st)})}
function __fsc106342(__fsL106332){
__fsL106332.p.lastPatrol=new Date(__fsL106332.__up.now).toLocaleTimeString("zh-CN",{hour12:false});
if(!(__fsL106332.__up.ps.autoReconnect&&__fsL106332.p.autoReconnect!==false))return {__r:1,v:(Promise.resolve(__fsL106332.p))};
return {__r:1,v:((printerProbe(__fsL106332.p)).then(__fsp106335(__fsL106332)))};
}
function __fsd106334(Lup,__this,__args,p){var __fsL106332={__up:Lup,__this:__this,__args:__args};__fsL106332.p=p;var __hs=[__fsc106342];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106332);if(__o&&__o.__r)return __o.v}}
function __fsp106333(__fsL106332){return (function (p){return __fsd106334(__fsL106332,this,arguments,p)})}
function __fsc106343(__fsL106332){
if(typeof S==="undefined"||!S||!Array.isArray(S.printers))return {__r:1,v:(Promise.resolve([]))};
__fsL106332.ps=((typeof ensurePrintSettings==="function")?ensurePrintSettings():{});
__fsL106332.gap=(Math.max(10,__fsL106332.ps.heartbeatSec||60)*1000);
if(!__fsL106332.force&&__fsL106332.now-_hbAt<__fsL106332.gap)return {__r:1,v:(Promise.resolve([]))};
_hbAt=__fsL106332.now;
__fsL106332.jobs=((S.printers).map(__fsp106333(__fsL106332)));
return {__r:1,v:(Promise.all(__fsL106332.jobs).then(function(r){
  try{if(typeof save==="function")save();
   if(typeof view!=="undefined"&&view==="printers"&&typeof render==="function")render()}catch(e){}
  return r}))};
}
function printerHeartbeat(now,force){var __fsL106332={__this:this,__args:arguments};__fsL106332.now=now;__fsL106332.force=force;var __hs=[__fsc106343];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106332);if(__o&&__o.__r)return __o.v}}
setInterval(tick,1000);
setInterval(function(){
 if(view==="data"&&!document.hidden&&!$("#mask").classList.contains("show"))render()},15000);
/* 自动全屏：电脑版程序打开就全屏。先走宿主桥接（WebView2/Electron/Tauri/pywebview/NW），
   再走浏览器全屏；浏览器要求用户手势时，第一次点击/按键或登录成功立刻补上。 */
function __fsc106345(__fsL106344){
if(window.chrome&&window.chrome.webview&&window.chrome.webview.postMessage){
   window.chrome.webview.postMessage(__fsL106344.msg);return {__r:1,v:(true)};}
__fsL106344.api=(window.electronAPI||window.api);
if(__fsL106344.api&&typeof __fsL106344.api[__fsL106344.msg.type]==="function"){__fsL106344.api[__fsL106344.msg.type](__fsL106344.msg);return {__r:1,v:(true)};}
if(typeof window["app"+__fsL106344.msg.type.charAt(0).toUpperCase()+__fsL106344.msg.type.slice(1)]==="function"){
   window["app"+__fsL106344.msg.type.charAt(0).toUpperCase()+__fsL106344.msg.type.slice(1)](__fsL106344.msg);return {__r:1,v:(true)};}
if(window.pywebview&&window.pywebview.api&&typeof window.pywebview.api[__fsL106344.msg.type]==="function"){
   window.pywebview.api[__fsL106344.msg.type](__fsL106344.msg);return {__r:1,v:(true)};}
}
function __fsc106346(__fsL106344){
if(window.__TAURI__&&window.__TAURI__.window&&window.__TAURI__.window.appWindow){
   __fsL106344.aw=(window.__TAURI__.window.appWindow);
   if(__fsL106344.msg.type==="fullscreen"&&__fsL106344.aw.setFullscreen){__fsL106344.aw.setFullscreen(true);return {__r:1,v:(true)};}
   if(__fsL106344.msg.type==="minimize"&&__fsL106344.aw.minimize){__fsL106344.aw.minimize();return {__r:1,v:(true)};}}
}
function __fsc106347(__fsL106344){
if(window.nw&&window.nw.Window){
   __fsL106344.nwWin=(window.nw.Window.get());
   if(__fsL106344.msg.type==="fullscreen"&&__fsL106344.nwWin.enterFullscreen){__fsL106344.nwWin.enterFullscreen();return {__r:1,v:(true)};}
   if(__fsL106344.msg.type==="minimize"&&__fsL106344.nwWin.minimize){__fsL106344.nwWin.minimize();return {__r:1,v:(true)};}}
}
function __fsc106351(__fsL106344){
try{var __fso106348=__fsc106345(__fsL106344);if(!__fso106348)__fso106348=__fsc106346(__fsL106344);if(!__fso106348)__fso106348=__fsc106347(__fsL106344);if(__fso106348&&(__fso106348.__r||__fso106348.__b||__fso106348.__c))return __fso106348;}catch(__fse106349){__fsL106344.e=__fse106349;var __fso106350=undefined(__fsL106344);if(__fso106350&&(__fso106350.__r||__fso106350.__b||__fso106350.__c))return __fso106350;}
return {__r:1,v:(false)};
}
function hostBridge(msg){var __fsL106344={__this:this,__args:arguments};__fsL106344.msg=msg;var __hs=[__fsc106351];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106344);if(__o&&__o.__r)return __o.v}}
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
