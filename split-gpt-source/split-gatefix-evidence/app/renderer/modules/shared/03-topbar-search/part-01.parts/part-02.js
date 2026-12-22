var APP_VERSION=(function(){
 function norm(v){v=String(v||"").trim();if(!v||v.indexOf("__")>=0)return "";
  return /^v/i.test(v)?v:"v"+v}
 var host="";
 try{host=norm(window.__APP_VERSION__)
  ||norm(new URLSearchParams(location.search).get("v"))
  ||norm((document.querySelector('meta[name="app-version"]')||{}).content)}catch(e){}
 return host||norm(BUILD_VERSION)})();
/* ---------- 升级模块 ----------
   点「升级」打开升级窗：先查最新版（只读服务器文件头几KB，不整包下载），
   有新版显示版本号，点「立即升级」带真实进度下载，下载完核对版本号对了才跳转；
   失败明说原因可重试，不拿旧版冒充新版、不盲刷。电脑版程序走电脑版程序桥接，
   等电脑版程序回应并显示电脑版程序报的进度，没回应就明说。数据在本机，升级前自动保存。 */
var _upgradeLatest="",_upgrading=false;
var upg={phase:"idle",latest:"",current:"",checkedAt:0,error:"",errKind:"",
 pct:0,loaded:0,total:0,speed:0,hostMsg:""};
try{var _upgSaved=JSON.parse(localStorage.getItem("dscj_upgrade_state")||"null");
 if(_upgSaved&&_upgSaved.latest){_upgradeLatest=_upgSaved.latest;
  upg.latest=_upgSaved.latest;upg.checkedAt=_upgSaved.checkedAt||0;
  if(verCmp(upg.latest,APP_VERSION)>0)upg.phase="available";
  else if(upg.latest===APP_VERSION)upg.phase="latest"}}catch(e){}
function verCmp(a,b){
 var pa=String(a).replace(/^v/,"").split("."),pb=String(b).replace(/^v/,"").split(".");
 for(var i=0;i<Math.max(pa.length,pb.length);i++){
  var d=(parseInt(pa[i],10)||0)-(parseInt(pb[i],10)||0);
  if(d)return d}
 return 0}
function upgSaveState(){
 try{localStorage.setItem("dscj_upgrade_state",JSON.stringify(
  {latest:upg.latest,checkedAt:upg.checkedAt}))}catch(e){}}
function isHostShell(){
 return location.protocol==="file:"
  ||!!(window.chrome&&window.chrome.webview)
  ||!!window.electronAPI||!!window.pywebview||!!window.__TAURI__||!!window.nw
  ||!!(window.api&&typeof window.api.upgrade==="function")}
function upgradeBtnState(txt,dis){
 var b=document.getElementById("upgradeBtn"),l=document.getElementById("upgradeLabel");
 if(l)l.textContent=txt;
 if(b)b.disabled=!!dis}
function refreshUpgradeBtn(){
 var d=document.getElementById("upgradeDot");
 var hasNew=upg.latest&&verCmp(upg.latest,upg.current||APP_VERSION)>0;
 if(d)d.style.display=hasNew?"":"none";
 upgradeBtnState("升级",false)}
function upgTime(ts){
 if(!ts)return "还没查过";
 var d=new Date(ts),p=function(n){return (n<10?"0":"")+n};
 return p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())}
function upgMb(n){return (n/1048576).toFixed(n>=10485760?1:2)+" MB"}
function upgradeHtml(){
 var hasNew=upg.latest&&verCmp(upg.latest,upg.current||APP_VERSION)>0;
 var h='<div class="upg-vers">'
  +'<div class="upg-ver"><span>当前版本</span><b>'+esc(upg.current||APP_VERSION)+'</b></div>'
  +'<div class="upg-ver'+(hasNew?" new":"")+'"><span>最新版本</span><b>'
  +(upg.latest?esc(upg.latest)
    :upg.phase==="checking"?"正在查…"
    :upg.phase==="error"?"没查到":"正在查…")+'</b></div></div>';
 var st="",cls="",bar="",meta="";
 if(upg.phase==="checking"){
  st="<b>正在检查新版…</b>";
  bar='<div class="upg-bar"><div class="upg-fill indet"></div></div>'}
 else if(upg.phase==="available"){
  cls=" avail";
  st="<b>发现新版 "+esc(upg.latest)+"</b>"}
 else if(upg.phase==="latest"){
  cls=" ok";
  st="<b>✓ 已是最新版</b>"}
 else if(upg.phase==="downloading"){
  st="<b>正在下载新版 "+esc(upg.latest)+"…</b>";
  bar='<div class="upg-bar"><div class="upg-fill" style="width:'
   +Math.max(2,Math.min(100,upg.pct))+'%"></div></div>';
  meta='<div class="upg-meta"><span class="upg-pct">'+Math.round(upg.pct)
   +'%</span><span>'+upgMb(upg.loaded)
   +(upg.total?" / "+upgMb(upg.total):"")+"</span>"
   +(upg.speed?'<span>'+upgMb(upg.speed)+"/秒</span>":"")+"</div>"}
 else if(upg.phase==="waitingHost"){
  st="<b>等待电脑版程序回应…</b>";
  bar='<div class="upg-bar"><div class="upg-fill indet"></div></div>'}
 else if(upg.phase==="hostProgress"){
  st="<b>电脑版程序正在升级…</b>"
   +(upg.hostMsg?"<br>"+esc(upg.hostMsg):"");
  bar='<div class="upg-bar"><div class="upg-fill" style="width:'
   +Math.max(2,Math.min(100,upg.pct))+'%"></div></div>';
  meta='<div class="upg-meta"><span class="upg-pct">'
   +Math.round(upg.pct)+"%</span></div>"}
 else if(upg.phase==="done"){
  cls=" ok";
  st="<b>✓ 下载完成，正在进入新版…</b>"}
 else if(upg.phase==="error"){
  cls=" err";
  st="<b>升级没成功</b><br>"+esc(upg.error||"检查失败，请重试。")}
 else if(isHostShell()){
  st="<b>可立即升级</b>"}
 else{
  st="<b>尚未检查</b>"}
 h+='<div class="upg-state'+cls+'">'+st+bar+meta+'</div>';
 h+='<div class="upg-actions">';
 if(upg.phase==="checking")
  h+='<button class="btn pri big grow" disabled>检查中…</button>';
 else if(upg.phase==="available")
  h+='<button class="btn pri big grow" data-act="upgrade-now">立即升级到 '
   +esc(upg.latest)+'</button>'
   +'<button class="btn big" data-act="upgrade-check">重新检查</button>';
 else if(upg.phase==="latest")
  h+='<button class="btn big grow" data-act="upgrade-check">重新检查</button>';
 else if(upg.phase==="downloading")
  h+='<button class="btn danger big grow" data-act="upgrade-cancel">取消下载</button>';
 else if(upg.phase==="waitingHost"||upg.phase==="hostProgress")
  h+='<button class="btn pri big grow" disabled>升级中…</button>';
 else if(upg.phase==="done")
  h+='<button class="btn pri big grow" disabled>正在进入新版…</button>';
 else if(upg.phase==="error")
  h+='<button class="btn pri big grow" data-act="'
   +(upg.errKind==="download"||upg.errKind==="host"
     ?"upgrade-now":"upgrade-check")+'">重试</button>';
 else if(isHostShell())
  h+='<button class="btn pri big grow" data-act="upgrade-now">立即升级</button>';
 else
  h+='<button class="btn pri big grow" data-act="upgrade-check">检查更新</button>';
 h+='<button class="btn big" data-act="close">关闭</button></div>';
 h+='<div class="upg-install"><span>在线安装网址</span><b>https://dianshichengjin-downloads.pages.dev/</b>'
  +'<div class="row"><button class="btn" data-act="upgrade-install-open">打开网址</button>'
  +'<button class="btn" data-act="upgrade-install-copy">复制网址</button></div></div>';
 return h}
function updateUpgradeUi(){
 refreshUpgradeBtn();
 if(typeof refreshLoginUpgrade==="function")try{refreshLoginUpgrade()}catch(e){}
 var box=document.getElementById("upgradeBox");
 if(box)box.innerHTML=upgradeHtml()}
function checkUpgradeHost(cb){
 if(!(window.dscjUpdate&&window.dscjUpdate.check)){if(cb)cb(null);return false}
 if(upg.phase!=="downloading")upg.phase="checking";
 updateUpgradeUi();
 window.dscjUpdate.check().then(function(r){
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
  updateUpgradeUi();if(cb)cb(upg.latest||null)
 }).catch(function(e){
  upg.checkedAt=Date.now();upg.errKind="check";
  upg.error="检查失败："+String(e&&e.message||e)+"，检查网络后重试。";
  if(upg.phase!=="downloading")upg.phase="error";
  updateUpgradeUi();if(cb)cb(null)});
 return true}
function openUpgradeModal(){
 showModal('<div class="upg-head"><div class="logout-seal" aria-hidden="true">点</div>'
  +'<div class="upg-brand">点食成金</div>'
  +'<div class="upg-title">系统升级</div></div>'
  +'<div id="upgradeBox">'+upgradeHtml()+"</div>",true,"upg-modal");
 if(upg.phase==="downloading"||upg.phase==="checking"
   ||upg.phase==="waitingHost"||upg.phase==="hostProgress")return;
 checkUpgrade(null)}
var _upgCheckCbs=null;
function checkUpgrade(cb){
 if(window.dscjUpdate&&window.dscjUpdate.check){checkUpgradeHost(cb);return}
 if(isHostShell()||!/^https?:$/.test(location.protocol)){
  upg.errKind="check";upg.checkedAt=Date.now();
  upg.error="当前版本暂时查不到新版，请用新版安装包升级。";
  if(upg.phase!=="downloading")upg.phase="error";
  updateUpgradeUi();if(cb)cb(null);return}
 if(_upgCheckCbs){if(cb)_upgCheckCbs.push(cb);return}
 _upgCheckCbs=cb?[cb]:[];
 var wasPhase=upg.phase;
 if(wasPhase!=="downloading")upg.phase="checking";
 updateUpgradeUi();
 var done=false;
 var finish=function(latest,err){
  if(done)return;done=true;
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
    upg.phase=document.getElementById("upgradeBox")?"error":wasPhase;
   if(upg.phase==="checking")upg.phase="idle"}
  updateUpgradeUi();
  cbs.forEach(function(f){try{f(latest)}catch(e){}})};
 var ctrl=null,timedOut=false;
 try{ctrl=new AbortController()}catch(e){}
 var timer=setTimeout(function(){
  timedOut=true;if(ctrl)try{ctrl.abort()}catch(e){}
  finish(null,"检查超时（15秒没回应）：网络太慢或服务器没反应，检查网络后重试。")},15000);
 var parseVer=function(t){
  var m=String(t).match(/name="app-version" content="v?([\d]+(?:\.[\d]+){1,3})"/);
  return m?"v"+m[1]:null};
 /* 只读文件头：Range 只要前8KB（版本号在文件头），服务器不支持 Range 时
    流式读到版本号就断开，不再整包1.5MB下载只为查个版本号 */
 fetch(location.pathname+"?upgrade-check="+Date.now(),
  {cache:"no-store",headers:{Range:"bytes=0-8191"},
   signal:ctrl?ctrl.signal:undefined})
 .then(function(r){
  if(!r.ok&&r.status!==206)throw new Error("http"+r.status);
  if(r.body&&r.body.getReader){
   var reader=r.body.getReader(),dec=null,buf="",read=0;
   try{dec=new TextDecoder()}catch(e){}
   var step=function(){
    return reader.read().then(function(res){
     if(res.done){
      var v=parseVer(buf);clearTimeout(timer);
      finish(v,v?null:"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。");
      return}
     read+=res.value.length;
     buf+=dec?dec.decode(res.value,{stream:true})
       :String.fromCharCode.apply(null,res.value);
     var v2=parseVer(buf);
     if(v2){clearTimeout(timer);
      try{reader.cancel()}catch(e){}
      finish(v2);return}
     if(read>262144){clearTimeout(timer);
      try{reader.cancel()}catch(e){}
      finish(null,"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。");
      return}
     return step()})};
   return step()}
  return r.text().then(function(t){
   clearTimeout(timer);
   var v=parseVer(t.slice(0,262144));
   finish(v,v?null:"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。")})})
 .catch(function(e){
  clearTimeout(timer);
  if(timedOut)return;
  finish(null,e&&/^http/.test(e.message)
   ?"服务器返回错误（"+e.message.replace("http","HTTP ")+"），稍后再试。"
   :"连不上服务器：检查网络后重试。")})}
var _upgDlCtrl=null,_upgHostTimer=null;
function upgradeFail(kind,msg){
 _upgrading=false;upg.phase="error";upg.errKind=kind;upg.error=msg;
 updateUpgradeUi();toast("升级没成功："+msg)}
function downloadLatest(attempt){
 var latest=upg.latest;
 upg.phase="downloading";upg.pct=0;upg.loaded=0;upg.total=0;upg.speed=0;
 _upgrading=true;updateUpgradeUi();
 var ctrl=null;
 try{ctrl=new AbortController()}catch(e){}
 _upgDlCtrl=ctrl;
 var started=Date.now(),lastUi=0,head="";
 var parseVer=function(t){
  var m=String(t).match(/name="app-version" content="v?([\d]+(?:\.[\d]+){1,3})"/);
  return m?"v"+m[1]:null};
 var verify=function(){
  var got=parseVer(head);
  _upgDlCtrl=null;
  if(got&&verCmp(got,latest)===0&&verCmp(got,APP_VERSION)>0){
   upg.phase="done";upg.pct=100;_upgrading=false;
   flushSave();updateUpgradeUi();
   toast("新版 "+got+" 下载完成，正在进入…");
   setTimeout(function(){
    location.replace(location.pathname+"?t="+Date.now())},700);
   return}
  if(attempt<1){downloadLatest(attempt+1);return}
  upgradeFail("download","下载到的还是 "+(got||"未知版本")+"，不是新版 "
   +latest+"，服务器缓存还没更新，稍后再点升级。")};
 fetch(location.pathname+"?upgrade-dl="+Date.now(),
  {cache:"no-store",signal:ctrl?ctrl.signal:undefined})
 .then(function(r){
  if(!r.ok)throw new Error("http"+r.status);
  upg.total=parseInt(r.headers.get("content-length"),10)||0;
  if(r.body&&r.body.getReader){
   var reader=r.body.getReader(),dec=null;
   try{dec=new TextDecoder()}catch(e){}
   var step=function(){
    return reader.read().then(function(res){
     if(res.done){upg.pct=100;updateUpgradeUi();verify();return}
     upg.loaded+=res.value.length;
     if(head.length<65536)
      head+=dec?dec.decode(res.value,{stream:true})
        :String.fromCharCode.apply(null,res.value.slice(0,8192));
     var el=(Date.now()-started)/1000;
     if(el>0.3)upg.speed=upg.loaded/el;
     if(upg.total)upg.pct=Math.min(99,upg.loaded/upg.total*100);
     else upg.pct=Math.min(95,upg.loaded/16000);
     if(Date.now()-lastUi>200){lastUi=Date.now();updateUpgradeUi()}
     return step()})};
   return step()}
  return r.text().then(function(t){
   head=t.slice(0,65536);upg.loaded=t.length;upg.pct=100;
   updateUpgradeUi();verify()})})
 .catch(function(e){
  _upgDlCtrl=null;
  if(e&&e.name==="AbortError"){
   _upgrading=false;upg.phase="available";updateUpgradeUi();
   toast("已取消下载");return}
  upgradeFail("download",e&&/^http/.test(e.message)
   ?"下载失败，服务器返回错误（"+e.message.replace("http","HTTP ")+"），重试一次。"
   :"下载中断：网络断了或太慢，检查网络后重试。")})}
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
