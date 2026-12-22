function __fsc105656(__fsL105654){
if(upg.phase==="checking"){
  __fsL105654.st="<b>正在检查新版…</b>";
  __fsL105654.bar='<div class="upg-bar"><div class="upg-fill indet"></div></div>'}
 else if(upg.phase==="available"){
  __fsL105654.cls=" avail";
  __fsL105654.st="<b>发现新版 "+esc(upg.latest)+"</b>"}
 else if(upg.phase==="latest"){
  __fsL105654.cls=" ok";
  __fsL105654.st="<b>✓ 已是最新版</b>"}
 else if(upg.phase==="downloading"){
  __fsL105654.st="<b>正在下载新版 "+esc(upg.latest)+"…</b>";
  __fsL105654.bar='<div class="upg-bar"><div class="upg-fill" style="width:'
   +Math.max(2,Math.min(100,upg.pct))+'%"></div></div>';
  __fsL105654.meta='<div class="upg-meta"><span class="upg-pct">'+Math.round(upg.pct)
   +'%</span><span>'+upgMb(upg.loaded)
   +(upg.total?" / "+upgMb(upg.total):"")+"</span>"
   +(upg.speed?'<span>'+upgMb(upg.speed)+"/秒</span>":"")+"</div>"}
 else if(upg.phase==="waitingHost"){
  __fsL105654.st="<b>等待电脑版程序回应…</b>";
  __fsL105654.bar='<div class="upg-bar"><div class="upg-fill indet"></div></div>'}
 else if(upg.phase==="hostProgress"){
  __fsL105654.st="<b>电脑版程序正在升级…</b>"
   +(upg.hostMsg?"<br>"+esc(upg.hostMsg):"");
  __fsL105654.bar='<div class="upg-bar"><div class="upg-fill" style="width:'
   +Math.max(2,Math.min(100,upg.pct))+'%"></div></div>';
  __fsL105654.meta='<div class="upg-meta"><span class="upg-pct">'
   +Math.round(upg.pct)+"%</span></div>"}
 else if(upg.phase==="done"){
  __fsL105654.cls=" ok";
  __fsL105654.st="<b>✓ 下载完成，正在进入新版…</b>"}
 else if(upg.phase==="error"){
  __fsL105654.cls=" err";
  __fsL105654.st="<b>升级没成功</b><br>"+esc(upg.error||"检查失败，请重试。")}
 else if(isHostShell()){
  __fsL105654.st="<b>可立即升级</b>"}
 else{
  __fsL105654.st="<b>尚未检查</b>"}
__fsL105654.h+='<div class="upg-state'+__fsL105654.cls+'">'+__fsL105654.st+__fsL105654.bar+__fsL105654.meta+'</div>';
__fsL105654.h+='<div class="upg-actions">';
}
function __fsc105657(__fsL105654){
if(upg.phase==="checking")
  __fsL105654.h+='<button class="btn pri big grow" disabled>检查中…</button>';
 else if(upg.phase==="available")
  __fsL105654.h+='<button class="btn pri big grow" data-act="upgrade-now">立即升级到 '
   +esc(upg.latest)+'</button>'
   +'<button class="btn big" data-act="upgrade-check">重新检查</button>';
 else if(upg.phase==="latest")
  __fsL105654.h+='<button class="btn big grow" data-act="upgrade-check">重新检查</button>';
 else if(upg.phase==="downloading")
  __fsL105654.h+='<button class="btn danger big grow" data-act="upgrade-cancel">取消下载</button>';
 else if(upg.phase==="waitingHost"||upg.phase==="hostProgress")
  __fsL105654.h+='<button class="btn pri big grow" disabled>升级中…</button>';
 else if(upg.phase==="done")
  __fsL105654.h+='<button class="btn pri big grow" disabled>正在进入新版…</button>';
 else if(upg.phase==="error")
  __fsL105654.h+='<button class="btn pri big grow" data-act="'
   +(upg.errKind==="download"||upg.errKind==="host"
     ?"upgrade-now":"upgrade-check")+'">重试</button>';
 else if(isHostShell())
  __fsL105654.h+='<button class="btn pri big grow" data-act="upgrade-now">立即升级</button>';
 else
  __fsL105654.h+='<button class="btn pri big grow" data-act="upgrade-check">检查更新</button>';
__fsL105654.h+='<button class="btn big" data-act="close">关闭</button></div>';
__fsL105654.h+='<div class="upg-install"><span>在线安装网址</span><b>https://dianshichengjin-downloads.pages.dev/</b>'
  +'<div class="row"><button class="btn" data-act="upgrade-install-open">打开网址</button>'
  +'<button class="btn" data-act="upgrade-install-copy">复制网址</button></div></div>';
return {__r:1,v:(__fsL105654.h)};
}
function upgradeHtml(){var __fsL105654={__this:this,__args:arguments};var __hs=[__fsc105655,__fsc105656,__fsc105657];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105654);if(__o&&__o.__r)return __o.v}}
function updateUpgradeUi(){
 refreshUpgradeBtn();
 if(typeof refreshLoginUpgrade==="function")try{refreshLoginUpgrade()}catch(e){}
 var box=document.getElementById("upgradeBox");
 if(box)box.innerHTML=upgradeHtml()}
function __fsp105659(__fsL105658){return (window.dscjUpdate.check().then(function(r){
  upg.checkedAt=Date.now();
  if(r&&r.current)upg.current=/^v/.test(r.current)?r.current:"v"+r.current;
  if(r&&r.latest&&!r.error){
   upg.latest=/^v/.test(r.latest)?r.latest:"v"+r.latest;
   _upgradeLatest=upg.latest;upg.error="";upg.errKind="";
   if(upg.phase!=="downloading")
    upg.phase=verCmp(upg.latest,upg.current||APP_VERSION)>0?"available":"latest";
   upgSaveState()}
  else{
   upg.error=(r&&r.error)||"没连上升级服务器，检查网络后重试。";
   upg.errKind="check";
   if(upg.phase!=="downloading")upg.phase="error"}
  updateUpgradeUi();if(__fsL105658.cb)__fsL105658.cb(upg.latest||null)
 }))}
function __fsp105660(__fsL105658){return (function(e){
  upg.checkedAt=Date.now();upg.errKind="check";
  upg.error="检查失败："+String(e&&e.message||e)+"，检查网络后重试。";
  if(upg.phase!=="downloading")upg.phase="error";
  updateUpgradeUi();if(__fsL105658.cb)__fsL105658.cb(null)})}
function __fsc105661(__fsL105658){
if(!(window.dscjUpdate&&window.dscjUpdate.check)){if(__fsL105658.cb)__fsL105658.cb(null);return {__r:1,v:(false)};}
if(upg.phase!=="downloading")upg.phase="checking";
updateUpgradeUi();
void(__fsp105659(__fsL105658).catch(__fsp105660(__fsL105658)));
return {__r:1,v:(true)};
}
function checkUpgradeHost(cb){var __fsL105658={__this:this,__args:arguments};__fsL105658.cb=cb;var __hs=[__fsc105661];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105658);if(__o&&__o.__r)return __o.v}}
function openUpgradeModal(){
 showModal('<div class="upg-head"><div class="logout-seal" aria-hidden="true">点</div>'
  +'<div class="upg-brand">点食成金</div>'
  +'<div class="upg-title">系统升级</div></div>'
  +'<div id="upgradeBox">'+upgradeHtml()+"</div>",true,"upg-modal");
 if(upg.phase==="downloading"||upg.phase==="checking"
   ||upg.phase==="waitingHost"||upg.phase==="hostProgress")return;
 checkUpgrade(null)}
var _upgCheckCbs=null;
function __fsp105663(__fsL105662){return (fetch(location.pathname+"?upgrade-check="+Date.now(),
  {cache:"no-store",headers:{Range:"bytes=0-8191"},
   signal:__fsL105662.ctrl?__fsL105662.ctrl.signal:undefined})
 .then(function(r){
  if(!r.ok&&r.status!==206)throw new Error("http"+r.status);
  if(r.body&&r.body.getReader){
   var reader=r.body.getReader(),dec=null,buf="",read=0;
   try{dec=new TextDecoder()}catch(e){}
   var step=function(){
    return reader.read().then(function(res){
     if(res.done){
      var v=__fsL105662.parseVer(buf);clearTimeout(__fsL105662.timer);
      __fsL105662.finish(v,v?null:"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。");
      return}
     read+=res.value.length;
     buf+=dec?dec.decode(res.value,{stream:true})
       :String.fromCharCode.apply(null,res.value);
     var v2=__fsL105662.parseVer(buf);
     if(v2){clearTimeout(__fsL105662.timer);
      try{reader.cancel()}catch(e){}
      __fsL105662.finish(v2);return}
     if(read>262144){clearTimeout(__fsL105662.timer);
      try{reader.cancel()}catch(e){}
      __fsL105662.finish(null,"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。");
      return}
     return step()})};
   return step()}
  return r.text().then(function(t){
   clearTimeout(__fsL105662.timer);
   var v=__fsL105662.parseVer(t.slice(0,262144));
   __fsL105662.finish(v,v?null:"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。")})}))}
function __fsp105664(__fsL105662){return (function(e){
  clearTimeout(__fsL105662.timer);
  if(__fsL105662.timedOut)return;
  __fsL105662.finish(null,e&&/^http/.test(e.message)
   ?"服务器返回错误（"+e.message.replace("http","HTTP ")+"），稍后再试。"
   :"连不上服务器：检查网络后重试。")})}
function __fsc105665(__fsL105662){
if(window.dscjUpdate&&window.dscjUpdate.check){checkUpgradeHost(__fsL105662.cb);return {__r:1,v:undefined};}
if(isHostShell()||!/^https?:$/.test(location.protocol)){
  upg.errKind="check";upg.checkedAt=Date.now();
  upg.error="当前版本暂时查不到新版，请用新版安装包升级。";
  if(upg.phase!=="downloading")upg.phase="error";
  updateUpgradeUi();if(__fsL105662.cb)__fsL105662.cb(null);return {__r:1,v:undefined};}
if(_upgCheckCbs){if(__fsL105662.cb)_upgCheckCbs.push(__fsL105662.cb);return {__r:1,v:undefined};}
_upgCheckCbs=__fsL105662.cb?[__fsL105662.cb]:[];
__fsL105662.wasPhase=(upg.phase);
if(__fsL105662.wasPhase!=="downloading")upg.phase="checking";
updateUpgradeUi();
__fsL105662.done=(false);
}
function __fsc105666(__fsL105662){
__fsL105662.finish=(function(latest,err){
  if(__fsL105662.done)return;__fsL105662.done=true;
  var cbs=_upgCheckCbs;_upgCheckCbs=null;
  upg.checkedAt=Date.now();
  if(latest){
   upg.latest=latest;_upgradeLatest=latest;upg.error="";upg.errKind="";
   if(upg.phase!=="downloading")
    upg.phase=verCmp(latest,APP_VERSION)>0?"available":"latest";
   upgSaveState()}
  else{
   upg.error=err||"检查失败，请重试。";upg.errKind="check";
   if(upg.phase!=="downloading")
    upg.phase=document.getElementById("upgradeBox")?"error":__fsL105662.wasPhase;
   if(upg.phase==="checking")upg.phase="idle"}
  updateUpgradeUi();
  cbs.forEach(function(f){try{f(latest)}catch(e){}})});
__fsL105662.ctrl=(null);__fsL105662.timedOut=(false);
try{__fsL105662.ctrl=new AbortController()}catch(e){}
__fsL105662.timer=(setTimeout(function(){
  __fsL105662.timedOut=true;if(__fsL105662.ctrl)try{__fsL105662.ctrl.abort()}catch(e){}
  __fsL105662.finish(null,"检查超时（15秒没回应）：网络太慢或服务器没反应，检查网络后重试。")},15000));
__fsL105662.parseVer=(function(t){
  var m=String(t).match(/name="app-version" content="v?([\d]+(?:\.[\d]+){1,3})"/);
  return m?"v"+m[1]:null});
void(__fsp105663(__fsL105662).catch(__fsp105664(__fsL105662)));
}
function checkUpgrade(cb){var __fsL105662={__this:this,__args:arguments};__fsL105662.cb=cb;var __hs=[__fsc105665,__fsc105666];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105662);if(__o&&__o.__r)return __o.v}}
var _upgDlCtrl=null,_upgHostTimer=null;
function upgradeFail(kind,msg){
 _upgrading=false;upg.phase="error";upg.errKind=kind;upg.error=msg;
 updateUpgradeUi();toast("升级没成功："+msg)}
function __fsp105668(__fsL105667){return (fetch(location.pathname+"?upgrade-dl="+Date.now(),
  {cache:"no-store",signal:__fsL105667.ctrl?__fsL105667.ctrl.signal:undefined})
 .then(function(r){
  if(!r.ok)throw new Error("http"+r.status);
  upg.total=parseInt(r.headers.get("content-length"),10)||0;
  if(r.body&&r.body.getReader){
   var reader=r.body.getReader(),dec=null;
   try{dec=new TextDecoder()}catch(e){}
   var step=function(){
    return reader.read().then(function(res){
     if(res.done){upg.pct=100;updateUpgradeUi();__fsL105667.verify();return}
     upg.loaded+=res.value.length;
     if(__fsL105667.head.length<65536)
      __fsL105667.head+=dec?dec.decode(res.value,{stream:true})
        :String.fromCharCode.apply(null,res.value.slice(0,8192));
     var el=(Date.now()-__fsL105667.started)/1000;
     if(el>0.3)upg.speed=upg.loaded/el;
     if(upg.total)upg.pct=Math.min(99,upg.loaded/upg.total*100);
     else upg.pct=Math.min(95,upg.loaded/16000);
     if(Date.now()-__fsL105667.lastUi>200){__fsL105667.lastUi=Date.now();updateUpgradeUi()}
     return step()})};
   return step()}
  return r.text().then(function(t){
   __fsL105667.head=t.slice(0,65536);upg.loaded=t.length;upg.pct=100;
   updateUpgradeUi();__fsL105667.verify()})}))}
function __fsp105669(__fsL105667){return (function(e){
  _upgDlCtrl=null;
  if(e&&e.name==="AbortError"){
   _upgrading=false;upg.phase="available";updateUpgradeUi();
   toast("已取消下载");return}
  upgradeFail("download",e&&/^http/.test(e.message)
   ?"下载失败，服务器返回错误（"+e.message.replace("http","HTTP ")+"），重试一次。"
   :"下载中断：网络断了或太慢，检查网络后重试。")})}
function __fsc105670(__fsL105667){
__fsL105667.latest=(upg.latest);
upg.phase="downloading";
upg.pct=0;
upg.loaded=0;
upg.total=0;
upg.speed=0;
_upgrading=true;
updateUpgradeUi();
__fsL105667.ctrl=(null);
try{__fsL105667.ctrl=new AbortController()}catch(e){}
_upgDlCtrl=__fsL105667.ctrl;
__fsL105667.started=(Date.now());__fsL105667.lastUi=(0);__fsL105667.head=("");
__fsL105667.parseVer=(function(t){
  var m=String(t).match(/name="app-version" content="v?([\d]+(?:\.[\d]+){1,3})"/);
  return m?"v"+m[1]:null});
__fsL105667.verify=(function(){
  var got=__fsL105667.parseVer(__fsL105667.head);
  _upgDlCtrl=null;
  if(got&&verCmp(got,__fsL105667.latest)===0&&verCmp(got,APP_VERSION)>0){
   upg.phase="done";upg.pct=100;_upgrading=false;
   flushSave();updateUpgradeUi();
   toast("新版 "+got+" 下载完成，正在进入…");
   setTimeout(function(){
    location.replace(location.pathname+"?t="+Date.now())},700);
   return}
  if(__fsL105667.attempt<1){downloadLatest(__fsL105667.attempt+1);return}
  upgradeFail("download","下载到的还是 "+(got||"未知版本")+"，不是新版 "
   +__fsL105667.latest+"，服务器缓存还没更新，稍后再点升级。")});
void(__fsp105668(__fsL105667).catch(__fsp105669(__fsL105667)));
}
function downloadLatest(attempt){var __fsL105667={__this:this,__args:arguments};__fsL105667.attempt=attempt;var __hs=[__fsc105670];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105667);if(__o&&__o.__r)return __o.v}}
function startUpgradeNow(){
 if(upg.phase==="downloading"||upg.phase==="waitingHost"
   ||upg.phase==="hostProgress"){toast("正在升级，别重复点");return}
 flushSave();
 if(isHostShell()){
  var sent=false;
  try{sent=hostBridge({type:"upgrade",action:"upgrade",
   version:APP_VERSION,latest:upg.latest||""})}catch(e){}
  if(!sent){
   upgradeFail("host","这个电脑版程序没接升级（通知发不出去）："
    +"请装新版安装包，或打开在线版升级。");return}
  _upgrading=true;upg.phase="waitingHost";upg.pct=0;upg.hostMsg="";
  updateUpgradeUi();
  clearTimeout(_upgHostTimer);
  _upgHostTimer=setTimeout(function(){
   if(upg.phase==="waitingHost")
    upgradeFail("host","电脑版程序12秒没回应：这个程序可能没接升级，"
     +"重试一次；一直这样就装新版安装包。")},12000);
  return}
 if(!upg.latest||verCmp(upg.latest,APP_VERSION)<=0){
  checkUpgrade(function(latest){
   if(latest&&verCmp(latest,APP_VERSION)>0)downloadLatest(0)});return}
 downloadLatest(0)}
function cancelUpgrade(){
 if(_upgDlCtrl)try{_upgDlCtrl.abort()}catch(e){}}
/* 电脑版程序进度回调：电脑版程序下载/安装时调用，升级窗实时显示 */
window.__upgradeAck=function(){
 if(upg.phase!=="waitingHost")return;
 clearTimeout(_upgHostTimer);
 upg.phase="hostProgress";upg.hostMsg="电脑版程序已收到，正在下载新版…";
 updateUpgradeUi()};
window.__upgradeProgress=function(pct,msg){
 if(upg.phase!=="waitingHost"&&upg.phase!=="hostProgress")return;
 clearTimeout(_upgHostTimer);
 upg.phase="hostProgress";
 upg.pct=Math.max(0,Math.min(100,parseFloat(pct)||0));
 if(msg)upg.hostMsg=String(msg);
 updateUpgradeUi()};
window.__upgradeDone=function(){
 if(upg.phase!=="waitingHost"&&upg.phase!=="hostProgress")return;
 clearTimeout(_upgHostTimer);
 _upgrading=false;upg.phase="done";upg.pct=100;
 updateUpgradeUi();
 toast("升级完成，正在进入新版…");
 /* 审计189 等IDB落盘再重载进新版 */
 (async function(){try{await flushSaveDone()}catch(e){}
  setTimeout(function(){location.reload()},300)})()};
window.__upgradeError=function(msg){
 if(upg.phase!=="waitingHost"&&upg.phase!=="hostProgress")return;
 clearTimeout(_upgHostTimer);
 upgradeFail("host","电脑版程序升级失败："+(msg||"程序没说原因")+"，重试一次。")};
window.addEventListener("message",function(e){
 var d=e&&e.data;
 if(!d||typeof d!=="object")return;
 if(d.type==="upgrade-ack")window.__upgradeAck();
 else if(d.type==="upgrade-progress")
  window.__upgradeProgress(d.percent,d.message);
 else if(d.type==="upgrade-done")window.__upgradeDone();
 else if(d.type==="upgrade-error")window.__upgradeError(d.message)});
try{if(window.chrome&&window.chrome.webview
  &&window.chrome.webview.addEventListener)
 window.chrome.webview.addEventListener("message",function(e){
  var d=e&&e.data;
  if(typeof d==="string"){try{d=JSON.parse(d)}catch(err){return}}
  if(!d||typeof d!=="object")return;
  if(d.type==="upgrade-ack")window.__upgradeAck();
  else if(d.type==="upgrade-progress")
   window.__upgradeProgress(d.percent,d.message);
  else if(d.type==="upgrade-done")window.__upgradeDone();
  else if(d.type==="upgrade-error")window.__upgradeError(d.message)})}catch(e){}
/* 自动检查：打开2.5秒后查一次，之后每30分钟查一次，
   切回窗口时距上次超过30分钟也查；只亮红点和按钮，不打扰营业 */
setTimeout(function(){checkUpgrade(null)},2500);
setInterval(function(){
 if(!document.hidden)checkUpgrade(null)},30*60*1000);
document.addEventListener("visibilitychange",function(){
 if(!document.hidden&&Date.now()-upg.checkedAt>30*60*1000)
  checkUpgrade(null)});
function doUpgrade(){openUpgradeModal()}
function runUpgradeCheck(){openUpgradeModal()}

/* 发光特效 36 种：[id,名称,模式,亮色,主光色]，自定义系统点选立即生效 */
var GLOW_STYLES=[
 ["gold-flow","金白流光","flow","#fff6dd","#ffd76a"],["champagne","香槟金呼吸","breathe","#ffe9b8","#c9a86a"],
 ["rose-gold","玫瑰金流光","flow","#ffd9c9","#f2a18c"],["ruby","红宝石霓虹","neon","#ffb3ab","#ff2d55"],
 ["flame-red","烈焰红","flame","#ffd76a","#ff3b1f"],["orange-fire","橙火跳动","flame","#ffe3a3","#ff7a1a"],
 ["amber","琥珀呼吸","breathe","#ffe1a8","#e08a1e"],["lemon","柠檬电光","electric","#fff9b0","#f5d90a"],
 ["lime","青柠星闪","sparkle","#e6ffb0","#8ee63a"],["jade-glow","翡翠呼吸","breathe","#b8ffd9","#00c853"],
 ["mint","薄荷流光","flow","#d9fff2","#2fe0b0"],["teal-neon","青绿霓虹","neon","#a8fff4","#00c2a8"],
 ["cyan-electric","青电闪烁","electric","#b8f6ff","#00d4ff"],["ice-blue","冰蓝冰晶","ice","#e3f6ff","#6ec6ff"],
 ["sky-flow","天蓝流光","flow","#d6ecff","#4da3ff"],["sapphire","蓝宝石霓虹","neon","#b8d4ff","#2f6bff"],
 ["violet","紫罗兰呼吸","breathe","#e3d0ff","#8b5cf6"],["purple-neon","紫电霓虹","neon","#e8c8ff","#b45cff"],
 ["pink-dream","粉紫梦幻","aurora","#ffd6f2","#ff6ec7"],["sakura","樱花粉流光","flow","#ffe3ef","#ff8fb8"],
 ["peach","蜜桃星闪","sparkle","#ffe8d6","#ffb37a"],["coral","珊瑚呼吸","breathe","#ffd9d0","#ff7a66"],
 ["rainbow-1","彩虹流光","rainbow","#ffd76a","#ff5a8a"],["rainbow-2","七彩星闪","sparkle","#a8fff4","#b45cff"],
 ["aurora-green","极光绿","aurora","#b8ffd9","#00e0a4"],["aurora-purple","极光紫","aurora","#d6c8ff","#7a5cff"],
 ["galaxy","星河蓝紫","sparkle","#c8d8ff","#6a7aff"],["star-gold","星光金闪","sparkle","#fff3b0","#ffc93a"],
 ["silver-ice","银白冰晶","ice","#ffffff","#b8c4d4"],["pearl","珍珠呼吸","breathe","#fff8ea","#d8c8a8"],
 ["gold-outline","描金边光","outline","#ffe9b8","#c9a86a"],["cyan-outline","描青边光","outline","#b8f6ff","#00b8d9"],
 ["pink-outline","描粉边光","outline","#ffd6f2","#ff4da6"],["green-outline","描绿边光","outline","#b8ffd9","#00a870"],
 ["douyin","抖音青红","electric","#25f4ee","#fe2c55"],["sunset","落日熔金","flame","#ffd76a","#ff6a3a"]];
function glowStyleById(id){return GLOW_STYLES.filter(function(g){return g[0]===id})[0]||null}
/* 灵动岛颜色模式：[id,名称,配色]，custom 用商家自选五色 */
var ISLAND_MODES=[
 ["none","无",{bg1:"#3a3a40",bg2:"#26262b",text:"#f5f1e6",dot:"#9a958a",glow:"transparent",border:"rgba(255,255,255,.14)"}],
 ["classic","经典黑金",{bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",glow:"#c9a86a",border:"rgba(255,255,255,.18)"}],
 ["status","跟随状态",{bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#ff5a1f",glow:"#ff5a1f",border:"rgba(255,255,255,.18)"}],
 ["white","白色简约",{bg1:"#ffffff",bg2:"#e8ecf1",text:"#191b20",dot:"#00a870",glow:"#a8b8cc",border:"rgba(20,21,25,.16)"}],
 ["rainbow","霓虹彩虹",{bg1:"#ff5a1f",bg2:"#b45cff",text:"#ffffff",dot:"#ffffff",glow:"#ff6ec7",border:"rgba(255,255,255,.35)"}],
 ["aurora","极光渐变",{bg1:"#0f3d3e",bg2:"#4da3ff",text:"#ffffff",dot:"#7affdd",glow:"#00c2a8",border:"rgba(255,255,255,.3)"}],
 ["flame","火焰橙红",{bg1:"#7a1a05",bg2:"#2b0800",text:"#ffe8d6",dot:"#ffd76a",glow:"#ff6a1f",border:"rgba(255,160,90,.5)"}],
 ["ice","冰蓝",{bg1:"#123a5c",bg2:"#06182b",text:"#e3f6ff",dot:"#a8e6ff",glow:"#4db8ff",border:"rgba(168,230,255,.45)"}],
 ["pink","粉紫梦幻",{bg1:"#5c1a4d",bg2:"#24081f",text:"#ffe3f4",dot:"#ff9ad9",glow:"#ff4da6",border:"rgba(255,154,217,.45)"}],
 ["jade","翡翠绿",{bg1:"#0a3d28",bg2:"#041a10",text:"#d9fff0",dot:"#5cffb0",glow:"#00c853",border:"rgba(92,255,176,.4)"}],
 ["gold","鎏金",{bg1:"#4d3a10",bg2:"#1a1204",text:"#fff3d6",dot:"#ffd76a",glow:"#e8b93a",border:"rgba(255,215,106,.55)"}],
 ["custom","自定义颜色",null]];
function islandCustomColors(){return Object.assign(
 {bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",glow:"#c9a86a",
  border:"rgba(255,255,255,.18)"},S.theme.islandColors||{})}
function islandColors(){var mode=S.theme.islandMode||"classic";
 if(mode==="custom")return islandCustomColors();
 var m=ISLAND_MODES.filter(function(x){return x[0]===mode})[0];
 return (m&&m[2])||ISLAND_MODES[0][2]}
/* 桌台小动物：就是动物，全身小动物；打扮是可选配饰，默认不戴 */
var ANIMAL_OUTFITS=[["none","无",""],["hat","礼帽","🎩"],["bow","蝴蝶结","🎀"],
 ["glasses","墨镜","🕶️"],["crown","皇冠","👑"],["scarf","围巾","🧣"],
 ["flower","花朵","🌸"],["cap","棒球帽","🧢"],["party","派对彩带","🎊"],
 ["tie","领带","👔"],["star","星星发夹","⭐"],["bell","铃铛","🔔"],
 ["gem","宝石","💎"]];
function animalOutfitById(id){return ANIMAL_OUTFITS.filter(function(x){return x[0]===id})[0]||ANIMAL_OUTFITS[0]}
function animalOutfitId(){return (S.theme&&S.theme.animalOutfit)||"none"}
function animalOutfitEmoji(){return animalOutfitById(animalOutfitId())[2]}
/* 表情图标统一一套：店名/模块/桌台动态表情共用，含动物和非动物（火/星/食物/酒/钱等） */
var EMOJI_ICON_PICK=["🔥","⭐","❤️","🍜","🍲","🥘","🌶️","🍺","🧋","☕","🎉","💰","👑","🐼","🐱","🐶","🐰","🦊","🐯","🦁","🍀","✨","🍗","🥟","🍣","🎂"];
var TABLE_EMOJI_NON_ANIMAL=["🔥","⭐","❤️","🍜","🍲","🥘","🌶️","🍺","🧋","☕","🎉","💰","👑","🍀","✨","🍗","🥟","🍣","🎂"];
function dressedAnimalHtml(e,cls,outfitId){var o=animalOutfitById(outfitId||animalOutfitId());
 if(TABLE_EMOJI_NON_ANIMAL.indexOf(e)>=0)o=ANIMAL_OUTFITS[0]; /* 非动物表情不戴动物配饰 */
 return '<span class="emo-wrap '+(cls||"")+'"><span class="emo">'+esc(e)+'</span>'
  +(o[2]?'<span class="emo-outfit of-'+o[0]+'" aria-hidden="true">'+o[2]+'</span>':"")+'</span>'}
/* 小助手：默认叫小助手，名字可在自定义系统或点开助手后改，存 S.theme.assistantName */
function assistantName(){var n=((S.theme&&S.theme.assistantName)||"").trim();
 if(!n||n==="AI管家")return "小助手";return n.slice(0,12)}
var ASSIST_NAME_COLORS=[["#d9b96f","金色"],["#ffffff","白色"],["#ff8fb3","粉色"],
 ["#7dd3fc","天蓝"],["#6ee7a0","绿色"],["#ffb86b","橙色"]];
function assistantNameColor(){var c=S.theme&&S.theme.assistantNameColor;
 return ASSIST_NAME_COLORS.some(function(x){return x[0]===c})?c:"#d9b96f"}
function assistantNameSize(){var n=parseInt(S.theme&&S.theme.assistantNameSize,10);
 return isFinite(n)?Math.max(13,Math.min(24,n)):16}
function assistantNameStyle(){return "color:"+assistantNameColor()
 +";font-size:"+assistantNameSize()+"px;font-weight:800"}
function assistantNameStyleHtml(){
 return '<div class="row" style="gap:8px;align-items:center;margin:8px 0">'
  +'<span class="muted">名字颜色</span>'
  +ASSIST_NAME_COLORS.map(function(c){
    return '<button data-act="assist-name-color" data-v="'+c[0]+'" title="'+c[1]
     +'" aria-label="名字颜色'+c[1]+'" style="width:34px;height:34px;border-radius:50%;cursor:pointer;'
     +'background:'+c[0]+';border:3px solid '
     +(assistantNameColor()===c[0]?"#fff":"rgba(255,255,255,.25)")+'"></button>'}).join("")
  +'<label class="f" style="margin:0"><span>名字字号 <b id="assist-name-size-val">'
  +assistantNameSize()+'</b></span>'
  +'<input type="range" min="13" max="24" step="1" value="'+assistantNameSize()
  +'" aria-label="名字字号" oninput="assistNameSizePreview(this.value)"'
  +' onchange="assistNameSizeSave(this.value)"></label>'
  +'<span id="assist-name-preview" style="background:#141519;padding:6px 14px;border-radius:999px;'
  +assistantNameStyle()+'">'+esc(assistantName())+'</span></div>'}
window.assistNameSizePreview=function(v){
 var el=document.getElementById("assist-name-preview");
 if(el)el.style.fontSize=v+"px";
 var val=document.getElementById("assist-name-size-val");if(val)val.textContent=v};
