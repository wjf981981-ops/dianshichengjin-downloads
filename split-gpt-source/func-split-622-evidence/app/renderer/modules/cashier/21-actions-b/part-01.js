/* split-deep2: modules/cashier/21-actions-b.js 第2-737行 (part 1/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 21-actions-b.js：动作分发B(监控~会员)（原 index.html 54548-59165 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分1：监控模块动作（原 switch 内 monitor-* 分支原样搬出） */
function __fsc1788(L){
window._monitorLayout=parseInt(L.el.getAttribute("data-v"),10)||4;
S.settings.monitorLayout=window._monitorLayout;
save();
render();
toast("宫格数量已保存："+window._monitorLayout+"画面");
return null
}
function __fsh1787(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1788];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1790(L){
L.mg=($("#monitorGrid"));
if(L.mg&&L.mg.requestFullscreen)L.mg.requestFullscreen();
   else toast("这台设备不支持全屏");
return null
}
function __fsh1789(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1790];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1792(L){
window._cameraId=L.id;
render();
return null
}
function __fsh1791(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1792];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1794(L){
ensureCameras();
window._cameraId="";
render();
toast("填摄像头品牌/IP/账号后保存");
return null
}
function __fsh1793(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1794];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1796(L){
ensureCameras();
L.mc=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
if(!L.mc){L.mc={id:uid("cam")};S.cameras.push(L.mc);window._cameraId=L.mc.id}
L.mc.name=$("#mon-name").value.trim()||$("#mon-brand").value+"摄像头";
L.mc.brand=$("#mon-brand").value;
L.mc.place=$("#mon-place").value.trim();
L.mc.ip=$("#mon-ip").value.trim();
L.mc.account=$("#mon-account").value.trim();
L.mc.serial=$("#mon-serial").value.trim();
L.mc.auth=$("#mon-auth").value;
L.mc.stream=$("#mon-stream").value.trim();
L.mc.playback=$("#mon-playback").value.trim();
log("监控对接","保存 "+L.mc.name+" "+L.mc.brand+" "+L.mc.ip+" "+L.mc.auth);
save();
render();
toast("摄像头已保存，点测试连接验证");
return null
}
function __fsh1795(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1796];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1798(L){
ensureCameras();
L.tc=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
L.tip=(($("#mon-ip")||{}).value||(L.tc?L.tc.ip:""));
L.tstream=(($("#mon-stream")||{}).value||(L.tc?L.tc.stream:""));
window._monitorTest="正在测试连接…";
render();
if(L.tstream){
    L.__up.tv=(document.createElement("video"));
    L.__up.done=(false);
    L.__up.finish=(function(ok,msg){
     if(L.__up.done)return;L.__up.done=true;
     window._monitorTest=msg;render();toast(msg)});
    L.__up.tv.onloadeddata=function(){L.__up.finish(true,"连接成功：实时画面可播放")};
    L.__up.tv.onerror=function(){L.__up.finish(false,
     "连接失败：播放地址打不开，检查授权和 HLS 地址")};
    setTimeout(function(){L.__up.finish(false,
     "连接超时：检查摄像头授权、网络和播放地址")},8000);
    L.__up.tv.muted=true;L.__up.tv.src=L.tstream;
   }else if(L.tip){
    fetch("http://"+L.tip+"/",{mode:"no-cors"})
     .then(function(){
      window._monitorTest="IP "+L.tip+" 有响应，正式播放还需平台授权的 HLS 地址";
      render();toast(window._monitorTest)})
     .catch(function(){
      window._monitorTest="IP "+L.tip+" 连不上，检查摄像头开机、网线/WiFi和 IP";
      render();toast(window._monitorTest)});
   }else{
    window._monitorTest="先填 IP 或播放地址再测试";render();
    toast(window._monitorTest)}
return null
}
function __fsh1797(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1798];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1800(L){
if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
    ||typeof BarcodeDetector==="undefined"){
    toast("这台设备不支持扫码，手填序列号绑定");return null}
navigator.mediaDevices.getUserMedia({
    video:{facingMode:"environment"}}).then(function(stream){
    var vd=document.createElement("video");
    vd.srcObject=stream;vd.muted=true;vd.play();
    var det=new BarcodeDetector({formats:["qr_code"]});
    var tries=0;
    var iv=setInterval(function(){
     tries++;
     det.detect(vd).then(function(codes){
      if(codes.length){
       clearInterval(iv);
       stream.getTracks().forEach(function(tr){tr.stop()});
       var val=codes[0].rawValue||"";
       var si=$("#mon-serial");if(si)si.value=val;
       toast("扫码绑定成功，序列号已填入，保存即可")}
      else if(tries>60){
       clearInterval(iv);
       stream.getTracks().forEach(function(tr){tr.stop()});
       toast("没扫到码，对准摄像头二维码重试")}
     }).catch(function(){});
    },500);
    toast("对准摄像头二维码扫码绑定");
   }).catch(function(){toast("没拿到摄像头权限，允许后重试")});
return null
}
function __fsh1799(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1800];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1802(L){
ensureCameras();
L.mc2=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
L.mv=(L.mc2?document.querySelector(
    '[data-cam-video="'+L.mc2.id+'"]'):null);
L.url=(L.act==="monitor-live"?(L.mc2&&L.mc2.stream):(L.mc2&&L.mc2.playback));
if(L.mv&&L.url){L.mv.src=L.url;L.mv.controls=true;L.mv.play();
    toast(L.act==="monitor-live"?"实时画面播放中":"回放播放中")}
   else toast(L.act==="monitor-live"
    ?"先完成摄像头授权并填实时画面地址":"先填回放地址");
return null
}
function __fsh1801(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1802];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1804(L){
ensureCameras();
L.mc3=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
L.mv2=(L.mc3?document.querySelector(
    '[data-cam-video="'+L.mc3.id+'"]'):null);
if(!L.mv2||!L.mv2.videoWidth){toast("实时画面出来后才能抓拍");return null}
try{
    L.__up.cv2=(document.createElement("canvas"));
    L.__up.cv2.width=L.mv2.videoWidth;L.__up.cv2.height=L.mv2.videoHeight;
    L.__up.cv2.getContext("2d").drawImage(L.mv2,0,0);
    L.__up.data2=(L.__up.cv2.toDataURL("image/jpeg",0.82));
    S.cameraSnaps.unshift({id:uid("snap"),
     name:L.mc3.name,time:localToday()+" "+nowT(),data:L.__up.data2});
    S.cameraSnaps=S.cameraSnaps.slice(0,30);
    L.__up.a2=(document.createElement("a"));
    L.__up.a2.href=L.__up.data2;L.__up.a2.download="监控抓拍-"+nowT().replace(":","")+".jpg";L.__up.a2.click();
    save();render();toast("抓拍已保存并下载");
   }catch(err){toast("抓拍失败，画面源不允许截图时请在平台里抓拍")}
return null
}
function __fsh1803(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1804];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1806(L){
ensureCameras();
L.mc4=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
L.mv3=(L.mc4?document.querySelector(
    '[data-cam-video="'+L.mc4.id+'"]'):null);
if(!L.mv3||!L.mv3.captureStream||typeof MediaRecorder==="undefined"){
    toast("实时画面出来后才能录像");return null}
try{
    L.__up.rec2=(new MediaRecorder(L.mv3.captureStream()));L.__up.chunks2=([]);
    window._monitorRecorder=L.__up.rec2;window._monitorRec=L.mc4.id;
    L.__up.rec2.ondataavailable=function(ev){
     if(ev.data.size)L.__up.chunks2.push(ev.data)};
    L.__up.rec2.onstop=function(){
     window._monitorRec="";window._monitorRecorder=null;
     var blob2=new Blob(L.__up.chunks2,{type:L.__up.rec2.mimeType||"video/webm"});
     var a3=document.createElement("a");
     a3.href=URL.createObjectURL(blob2);
     a3.download="监控录像-"+nowT().replace(":","")+".webm";a3.click();
     if(!Array.isArray(S.cameraRecords))S.cameraRecords=[];
     S.cameraRecords.unshift({id:uid("rec"),camera:L.mc4.name,
      time:localToday()+" "+nowT()});
     S.cameraRecords=S.cameraRecords.slice(0,50);
     save();render();toast("录像已保存并下载")};
    L.__up.rec2.start();render();toast("正在录像，点停止录像结束");
   }catch(err){toast("录像失败，画面源不允许录制时请用平台录像")}
return null
}
function __fsh1805(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1806];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1808(L){
if(window._monitorRecorder)window._monitorRecorder.stop();
return null
}
function __fsh1807(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1808];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1810(L){
if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    toast("这台设备不支持对讲");return null}
navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    window._intercomStream=stream;window._intercomOn=true;render();
    toast("对讲已开麦，声音送到摄像头需平台对讲授权");
   }).catch(function(){toast("没拿到麦克风权限，允许后重试")});
return null
}
function __fsh1809(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1810];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1812(L){
if(window._intercomStream)
    window._intercomStream.getTracks().forEach(function(tr){tr.stop()});
window._intercomStream=null;
window._intercomOn=false;
render();
toast("对讲已结束");
return null
}
function __fsh1811(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1812];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1814(L){
ensureCameras();
L.mc5=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
if(!Array.isArray(S.cameraAlarms))S.cameraAlarms=[];
S.cameraAlarms.unshift({id:uid("alarm"),
    camera:L.mc5?L.mc5.name:"监控",type:"手动报警",
    time:localToday()+" "+nowT()});
S.cameraAlarms=S.cameraAlarms.slice(0,100);
log("监控报警",L.mc5?L.mc5.name:"监控");
playClickSound("pay");
clickVibrate("pay");
save();
render();
toast("报警已记录");
return null
}
function __fsh1813(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1814];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1816(L){
window._monitorPage=Math.max(0,(window._monitorPage||0)
    +parseInt(L.el.getAttribute("data-d"),10));
render();
return null
}
function __fsh1815(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1816];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMonitorAct=Object.create(null);
__T_handleMonitorAct["monitor-layout"]=function(Lup,act,el,id){return __fsh1787(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-fullscreen"]=function(Lup,act,el,id){return __fsh1789(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-pick"]=function(Lup,act,el,id){return __fsh1791(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-add"]=function(Lup,act,el,id){return __fsh1793(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-save"]=function(Lup,act,el,id){return __fsh1795(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-test"]=function(Lup,act,el,id){return __fsh1797(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-scan"]=function(Lup,act,el,id){return __fsh1799(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-playback"]=function(Lup,act,el,id){return __fsh1801(Lup,this,arguments,act,el,id)};
__T_handleMonitorAct["monitor-snapshot"]=function(Lup,act,el,id){return __fsh1803(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-record"]=function(Lup,act,el,id){return __fsh1805(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-record-stop"]=function(Lup,act,el,id){return __fsh1807(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-intercom"]=function(Lup,act,el,id){return __fsh1809(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-intercom-stop"]=function(Lup,act,el,id){return __fsh1811(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-alarm"]=function(Lup,act,el,id){return __fsh1813(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-page"]=function(Lup,act,el,id){return __fsh1815(Lup,this,arguments,act,el,id)};__T_handleMonitorAct["monitor-live"]=__T_handleMonitorAct["monitor-playback"];
function handleMonitorAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleMonitorAct,L.act)?__T_handleMonitorAct[L.act]:__T_handleMonitorAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：品牌模块动作（原 switch 内 brand- 分支原样搬出） */
function __fsc1764(L){
L.has=(!!(S.settings&&S.settings.adminPassHash));
showModal('<h2>管理员登录</h2><p class="muted">'+(L.has?'输入管理员密码解锁系统品牌设置。':'首次解锁：设置管理员密码，以后改品牌要输这个密码。')+'</p>'
      +'<label class="f"><span>管理员密码</span><input id="brand-admin-pass" type="password"></label>'
      +'<div class="row"><button class="btn pri big" data-act="brand-admin-confirm">解锁</button>'
      +'<button class="btn big" data-act="close">取消</button></div>');
return null
}
function __fsh1763(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1764];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1766(L){
L.pw=(($("#brand-admin-pass")||{}).value||"");
if(L.pw.length<4){toast("密码至少4位");return null}
L.hh=(0);
for(L.ci=(0);L.ci<L.pw.length;L.ci++)L.hh=((L.hh<<5)-L.hh+L.pw.charCodeAt(L.ci))|0;
if(!S.settings)S.settings={};
if(S.settings.adminPassHash&&S.settings.adminPassHash!==L.hh){toast("管理员密码不对");return null}
S.settings.adminPassHash=L.hh;
_brandUnlocked=true;
save();
closeModal();
render();
toast("管理员已解锁");
return null
}
function __fsh1765(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1766];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1768(L){
_brandUnlocked=false;
render();
toast("已锁定");
return null
}
function __fsh1767(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1768];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1770(L){
applyBrandStyle(L.el.getAttribute("data-v"));
return null
}
function __fsh1769(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1770];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1772(L){
L._bname=($("#br-name").value.trim()||S.store.name);
S.brand=Object.assign({},S.brand||{},{name:L._bname,font:$("#br-font").value,nameSize:parseInt(($("#br-name-size")||{}).value,10)||27,nameColor:((S.brand&&S.brand.nameColor)||(($("#br-name-color")||{}).value!=="#b98a45"))?(($("#br-name-color")||{}).value||""):""});
syncBrandStoreName(L._bname);
applyBrand();
save();
render();
toast("店名和字体已保存，全界面同步");
return null
}
function __fsh1771(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1772];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1774(L){
if(!S.brand)S.brand={name:"",font:"serif"};
S.brand.nameColor="";
S.brand.nameSize=27;
S.brand.textTpl="none";
S.brand.textAnim="none";
applyBrand();
save();
render();
toast("左上角店名已恢复鎏金");
return null
}
function __fsh1773(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1774];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1776(L){
S.store.logo="";
save();
render();
toast("店标已去掉");
return null
}
function __fsh1775(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1776];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1778(L){
L._ba=(brandArchiveCreate(($("#ba-note")||{}).value||""));
brandArchiveUpgradeCheck(true);
render();
toast("已归档「"+(L._ba.brandName||"品牌")+"」定制参数 "+L._ba.customCount+" 项");
return null
}
function __fsh1777(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1778];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1780(L){
if(!brandArchiveEnsure().length){toast("先保存一份归档再检测");return null}
L._rep=(brandArchiveUpgradeCheck(true));
render();
toast(L._rep&&(L._rep.high||L._rep.mid)
    ?"检测出 "+(L._rep.high+L._rep.mid)+" 处冲突，新增参数 "+L._rep.low+" 项"
    :"无冲突，新增参数 "+(L._rep?L._rep.low:0)+" 项");
return null
}
function __fsh1779(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1780];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1782(L){
L._aa=(brandArchiveById(L.el.getAttribute("data-v")));
if(!L._aa){toast("归档不存在");return null}
if(!confirm("应用「"+(L._aa.brandName||"品牌")+"」归档？当前个性参数会被归档覆盖"))return null
brandArchiveApply(L._aa.id);
toast("已应用归档");
return null
}
function __fsh1781(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1782];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1784(L){
L._ae=(brandArchiveById(L.el.getAttribute("data-v")));
if(!L._ae){toast("归档不存在");return null}
download("定制品牌归档-"+(L._ae.brandName||"品牌")+"-"+(L._ae.appVersion||"")+".json",
    JSON.stringify({type:"dianshichengjin-brand-archive",archive:L._ae},null,2),
    "application/json");
toast("归档已导出");
return null
}
function __fsh1783(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1784];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1786(L){
L._ad=(brandArchiveById(L.el.getAttribute("data-v")));
if(!L._ad)return null
if(!confirm("删除「"+(L._ad.brandName||"品牌")+"」归档？"))return null
S.brandArchives=brandArchiveEnsure().filter(function(a){return a.id!==L._ad.id});
save();
render();
toast("归档已删除");
return null
}
function __fsh1785(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1786];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleBrandAct=Object.create(null);
__T_handleBrandAct["brand-admin-login"]=function(Lup,act,el,id){return __fsh1763(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-admin-confirm"]=function(Lup,act,el,id){return __fsh1765(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-admin-lock"]=function(Lup,act,el,id){return __fsh1767(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-style"]=function(Lup,act,el,id){return __fsh1769(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-save"]=function(Lup,act,el,id){return __fsh1771(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-name-reset"]=function(Lup,act,el,id){return __fsh1773(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-logo-clear"]=function(Lup,act,el,id){return __fsh1775(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-archive-save"]=function(Lup,act,el,id){return __fsh1777(Lup,this,arguments,act,el,id)};
__T_handleBrandAct["brand-archive-check"]=function(Lup,act,el,id){return __fsh1779(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-archive-apply"]=function(Lup,act,el,id){return __fsh1781(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-archive-export"]=function(Lup,act,el,id){return __fsh1783(Lup,this,arguments,act,el,id)};__T_handleBrandAct["brand-archive-del"]=function(Lup,act,el,id){return __fsh1785(Lup,this,arguments,act,el,id)};
function handleBrandAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleBrandAct,L.act)?__T_handleBrandAct[L.act]:__T_handleBrandAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：语音模块动作（原 switch 内 voice 分支原样搬出） */
function __fsc1722(L){
voiceOrder(L.ctx||"table");
return null
}
function __fsh1721(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1722];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1724(L){
voiceOrder("fast");
return null
}
function __fsh1723(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1724];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1726(L){
voiceStart();
return null
}
function __fsh1725(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1726];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1728(L){
voiceStop();
closeModal();
render();
return null
}
function __fsh1727(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1728];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1730(L){
L.vt=($("#voice-text"));
L.vt.value=L.el.getAttribute("data-t");
L.vh=(document.getElementById("voiceHeard"));
if(L.vh)L.vh.textContent=L.vt.value;
voiceHandleText(L.vt.value);
return null
}
function __fsh1729(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1730];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1732(L){
L.vtxt=($("#voice-text").value.trim());
if(!L.vtxt){voiceSetStatus("先说话或打字输入菜名，再点识别加入清单",false);return null}
voiceHandleText(L.vtxt);
return null
}
function __fsh1731(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1732];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1734(L){
voiceHandleText(L.el.getAttribute("data-t"));
return null
}
function __fsh1733(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1734];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1736(L){
voiceDraft=[];
voiceBlocked=[];
voiceSuggest=[];
voiceRenderDraft();
voiceSetStatus("已清空清单",!!voiceRec);
return null
}
function __fsh1735(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1736];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1738(L){
L.vdi=(parseInt(L.el.getAttribute("data-i"),10));
if(voiceDraft[L.vdi]){voiceDraft[L.vdi].qty+=parseInt(L.el.getAttribute("data-d"),10);
    if(voiceDraft[L.vdi].qty<=0)voiceDraft.splice(L.vdi,1)}
voiceRenderDraft();
return null
}
function __fsh1737(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1738];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1740(L){
voiceDraft.splice(parseInt(L.el.getAttribute("data-i"),10),1);
voiceRenderDraft();
return null
}
function __fsh1739(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1740];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1742(L){
voiceConfirm(false);
return null
}
function __fsh1741(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1742];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1744(L){
voiceConfirm(true);
return null
}
function __fsh1743(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1744];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1746(L){
L.vc9=(ensureVoiceCfg());
L.vc9.type="meadow";
L.vc9.systemVoiceURI="";
L.vc9.systemVoiceName="";
L.vc9.systemVoiceLang="";
L.vc9.lang="zh-CN";
save();
render();
speak(voicePreviewText(),true);
toast("音色："+voiceTypeName(L.vc9.type));
return null
}
function __fsh1745(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1746];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1748(L){
startVoiceRecording(L.el.getAttribute("data-prefix")||"vc");
return null
}
function __fsh1747(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1748];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1750(L){
stopVoiceRecording();
return null
}
function __fsh1749(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1750];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1752(L){
L.vr1=(voiceRecordings().filter(function(r){return r.id===L.id})[0]);
if(L.vr1){speakStop();playVoiceRecording(L.vr1,function(){toast("这条录音播放失败")})}
return null
}
function __fsh1751(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1752];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1754(L){
L.vr2=(voiceRecordings().filter(function(r){return r.id===L.id})[0]);
if(L.vr2){ensureVoiceCfg().activeRecordingId=L.vr2.id;L.vr2.enabled=true;save();
    if(document.getElementById("voicePanel"))aiServiceModal();else render();
    toast("已设为小助手音色："+L.vr2.name);speakStop();playVoiceRecording(L.vr2)}
return null
}
function __fsh1753(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1754];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1756(L){
L.vv=(ensureVoiceCfg());
L.vv.recordings=voiceRecordings().filter(function(r){return r.id!==L.id});
if(L.vv.activeRecordingId===L.id)L.vv.activeRecordingId="";
save();
if(document.getElementById("voicePanel"))aiServiceModal();else render();
toast("录音已删除");
return null
}
function __fsh1755(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1756];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1758(L){
L.vc=(ensureVoiceCfg());
L.vc.on=$("#vc-on").checked;
L.vc.type="meadow";
L.vc.volume=parseFloat($("#vc-vol").value);
L.vc.rate=parseFloat($("#vc-rate").value);
if($("#vc-pitch"))L.vc.pitch=parseFloat($("#vc-pitch").value)||1;
["pay","scan","waiter","call","reserve","stock","print"].forEach(function(k){var el2=$("#vc-ev-"+k);if(el2)L.vc.events[k]=el2.checked});
L.cc2=(voiceCallCfg());
if($("#vc-callbtn-on"))L.cc2.showBtnByMode[S.store.mode]=$("#vc-callbtn-on").checked;
if($("#vc-callqr-on"))L.cc2.on=$("#vc-callqr-on").checked;
if($("#vc-print-qr"))L.cc2.printQr=$("#vc-print-qr").checked;
if($("#vc-read-customer"))L.cc2.readCustomer=$("#vc-read-customer").checked;
if($("#vc-call-phone"))L.cc2.phone=$("#vc-call-phone").value;
if($("#vc-call-template"))L.cc2.template=$("#vc-call-template").value.trim()||L.cc2.template;
if($("#vc-table-template"))L.cc2.templateTable=$("#vc-table-template").value.trim()||L.cc2.templateTable;
save();
render();
toast("语音播报设置已保存");
return null
}
function __fsh1757(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1758];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1760(L){
L.cc3=(voiceCallCfg());
if($("#vc-read-customer"))L.cc3.readCustomer=$("#vc-read-customer").checked;
if($("#vc-call-phone"))L.cc3.phone=$("#vc-call-phone").value;
if($("#vc-call-template"))L.cc3.template=$("#vc-call-template").value.trim()||L.cc3.template;
L.sample=(callSpeakText({num:8,name:"张先生",phone:"13800008888",
    items:"回锅肉 x1、米饭 x2"})||"请8号顾客取餐");
speak(L.sample,true);
toast("试听："+L.sample);
save();
return null
}
function __fsh1759(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1760];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1762(L){
L.vc2=(ensureVoiceCfg());
L.vc2.type="meadow";
L.vc2.volume=parseFloat($("#vc-vol").value);
L.vc2.rate=parseFloat($("#vc-rate").value);
if($("#vc-pitch"))L.vc2.pitch=parseFloat($("#vc-pitch").value)||1;
speak(voicePreviewText(),true);
save();
return null
}
function __fsh1761(Lup,__this,__args,act,el,id,ctx){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __hs=[__fsc1762];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleVoiceAct=Object.create(null);
__T_handleVoiceAct["voice"]=function(Lup,act,el,id,ctx){return __fsh1721(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-fast"]=function(Lup,act,el,id,ctx){return __fsh1723(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-start"]=function(Lup,act,el,id,ctx){return __fsh1725(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-close"]=function(Lup,act,el,id,ctx){return __fsh1727(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-example"]=function(Lup,act,el,id,ctx){return __fsh1729(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-text-add"]=function(Lup,act,el,id,ctx){return __fsh1731(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-suggest"]=function(Lup,act,el,id,ctx){return __fsh1733(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-clear"]=function(Lup,act,el,id,ctx){return __fsh1735(Lup,this,arguments,act,el,id,ctx)};
__T_handleVoiceAct["voice-draft-qty"]=function(Lup,act,el,id,ctx){return __fsh1737(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-draft-del"]=function(Lup,act,el,id,ctx){return __fsh1739(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-confirm"]=function(Lup,act,el,id,ctx){return __fsh1741(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-confirm-send"]=function(Lup,act,el,id,ctx){return __fsh1743(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-type-pick"]=function(Lup,act,el,id,ctx){return __fsh1745(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-rec-start"]=function(Lup,act,el,id,ctx){return __fsh1747(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-rec-stop"]=function(Lup,act,el,id,ctx){return __fsh1749(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-rec-play"]=function(Lup,act,el,id,ctx){return __fsh1751(Lup,this,arguments,act,el,id,ctx)};
__T_handleVoiceAct["voice-rec-active"]=function(Lup,act,el,id,ctx){return __fsh1753(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-rec-del"]=function(Lup,act,el,id,ctx){return __fsh1755(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-save"]=function(Lup,act,el,id,ctx){return __fsh1757(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-call-preview"]=function(Lup,act,el,id,ctx){return __fsh1759(Lup,this,arguments,act,el,id,ctx)};__T_handleVoiceAct["voice-preview"]=function(Lup,act,el,id,ctx){return __fsh1761(Lup,this,arguments,act,el,id,ctx)};
function handleVoiceAct(act,el,id,ctx){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;var __h=Object.prototype.hasOwnProperty.call(__T_handleVoiceAct,L.act)?__T_handleVoiceAct[L.act]:__T_handleVoiceAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：打印模块动作（原 switch 内 print- 分支原样搬出） */
function __fsc1680(L){
if(!L.t)return null
L.qj=(enqueuePrint("查询单 "+tableLabel(L.t),guestTicketText(L.t,"query"),"前台",L.t.area||"",{ticketType:"query"}));
toast(L.qj&&L.qj.printerName&&L.qj.printerName!=="无打印机"?"查询单已送打印机（"+L.qj.printerName+"）":"查询单没找到本区域打印机，已进补打队列，不串打其他楼层");
return null
}
function __fsh1679(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1680];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1682(L){
if(L.t)syncPerPersonFees(L.t);
L.gtype=(L.act==="print-guest"?"guest"
    :L.act==="print-consume"?"consume":"prebill");
L.gtitle=(ticketLabel(L.gtype).split("/")[0]);
showModal("<h2>"+L.gtitle+"</h2>"
    +receiptHtml(guestTicketText(L.t,L.gtype),L.gtype)
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn teal" data-act="print-guest-do" data-v="'
    +L.gtype+'">打印'+L.gtitle+"</button></div>");
renderQrs();
return null
}
function __fsh1681(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1682];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1684(L){
L.gtype2=(L.el.getAttribute("data-v")||"prebill");
enqueuePrint(ticketLabel(L.gtype2).split("/")[0]+" "+(L.t?tableLabel(L.t):""),
    guestTicketText(L.t,L.gtype2),"前台",L.t?L.t.area:"",{ticketType:L.gtype2});
if(L.gtype2==="prebill"&&L.t){L.t.prebillAt=nowT();L.t.prebillSig=orderSig(L.t.order)}
closeModal();
render();
toast((L.t?tableLabel(L.t)+" ":"")+ticketLabel(L.gtype2).split("/")[0]
    +"已送打印机"+(L.gtype2==="prebill"?"，桌台变色提醒结账":""));
return null
}
function __fsh1683(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1684];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1686(L){
enqueuePrint("结账单重打",_printNowText||"","前台",L.t?L.t.area:"",
    {ticketType:"bill",reprint:true,keepKind:true,
     printerId:window._reprintPrinterId||undefined});
return null
}
function __fsh1685(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1686];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1688(L){
L.pj=(S.printQueue.filter(function(j){return j.id===L.id})[0]);
if(L.pj&&L.pj.status==="done"){toast("这单已打印成功，不重复打");return null}
if(L.pj){closeModal();processPrintJob(L.pj,true);render()}
return null
}
function __fsh1687(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1688];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1690(L){
L.cj=(S.printQueue.filter(function(j){return j.id===L.id})[0]);
if(L.cj){L.cj.cancelled=true;L.cj.status="cancelled"}
S.printQueue=S.printQueue.filter(function(j){return j.id!==L.id});
if(L.cj){L.__up.crec=(printRecordOf(L.cj));L.__up.crec.status="已取消";L.__up.crec.updatedAt=printRecTime()}
log("取消打印任务",L.cj?L.cj.title:L.id);
save();
render();
toast("打印任务已取消，记录已标已取消");
return null
}
function __fsh1689(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1690];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1692(L){
closeModal();
view="printers";
render();
return null
}
function __fsh1691(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1692];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1694(L){
printRecF=L.el.getAttribute("data-v")||"全部";
render();
L.prc=(document.getElementById("printRecordsCard"));
if(L.prc)L.prc.scrollIntoView({block:"start"});
return null
}
function __fsh1693(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1694];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1696(L){
ensurePrintRecords();
L.vr=(S.printRecords.filter(function(r){return r.id===L.id})[0]);
if(!L.vr)return null
showModal("<h2>"+esc(L.vr.title)+" "+printRecBadge(L.vr.status)+"</h2>"
    +'<p class="muted">'+esc(L.vr.createdAt||"")+" · "+esc(L.vr.printerName||"")
    +((L.vr.kind||L.vr.area)?" · "+esc([L.vr.kind,L.vr.area].filter(Boolean).join(" · ")):"")
    +(L.vr.retries?" · 重试 "+L.vr.retries+" 次":"")
    +(L.vr.lastError?" · "+esc(L.vr.lastError):"")+"</p>"
    +receiptHtml(L.vr.content||"（这条是旧故障回填的记录，没有保存单据内容）")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn teal big" data-act="print-rec-reprint" data-id="'+L.vr.id+'">重打这一单</button></div>',true);
return null
}
function __fsh1695(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1696];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1698(L){
ensurePrintRecords();
L.rr2=(S.printRecords.filter(function(r){return r.id===L.id})[0]);
if(!L.rr2)return null
closeModal();
L._rc=(L.rr2.content||L.rr2.title);
if(L._rc.indexOf("【补打")<0)L._rc="【补打 "+printRecTime()+"】\n"+L._rc;
L._rj2=(enqueuePrint(L.rr2.title+"（补打）",L._rc,L.rr2.kind||"前台",L.rr2.area||"",
    {printerId:L.rr2.printerId||undefined,cat:L.rr2.cat||undefined,
     ticketType:L.rr2.ticketType||undefined,copies:L.rr2.copies||1,
     drawer:L.rr2.drawer,keepKind:true,reprint:true}));
log("补打",L.rr2.title+" → "+(L._rj2?L._rj2.printerName:"")
    +(L.rr2.cat?" · 档口 "+L.rr2.cat:""));
toast("补打已送打印机（"+(L._rj2?L._rj2.printerName:"无打印机")+"）"
    +(L.rr2.cat?"，档口 "+L.rr2.cat:""));
if(view==="printers")render();
return null
}
function __fsh1697(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1698];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1700(L){
ensurePrintRecords();
S.printRecords=S.printRecords.filter(function(r){return r.id!==L.id});
save();
render();
toast("打印记录已删除");
return null
}
function __fsh1699(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1700];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1702(L){
ensurePrintRecords();
S.printRecords=S.printRecords.filter(function(r){return r.status==="失败待补打"});
save();
render();
toast("打印记录已清空，失败待补打的保留");
return null
}
function __fsh1701(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1702];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1704(L){
ensurePrintRecords();
L.csv=("时间,单据,类型,区域,打印机,状态,重试次数,故障,完成时间\n"
    +S.printRecords.map(function(r){
      return [r.createdAt,r.title,r.kind,r.area,r.printerName,r.status,
       r.retries||0,r.lastError||"",r.doneAt||""].map(function(x){
        return csvCell(x)}).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.csv,"打印记录-"+today()+".xlsx");
toast("打印记录已导出 "+S.printRecords.length+" 条");
return null
}
function __fsh1703(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1704];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1706(L){
window._pfDismiss=(S.printQueue||[]).filter(function(j){
    return j.status==="failed"||j.status==="queued"}).length;
stopPrintFaultVoice();
closeModal();
renderNav();
return null
}
function __fsh1705(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1706];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1708(L){
window._pfDismiss=(S.printQueue||[]).filter(function(j){
    return j.status==="failed"||j.status==="queued"}).length;
stopPrintFaultVoice();
renderNav();
return null
}
function __fsh1707(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1708];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1710(L){
if(!S.settings)S.settings={};
S.settings.printFaultAlert=!!($("#pf-alert-on")||{}).checked;
if(S.settings.printFaultAlert)window._pfDismiss=null;
   else stopPrintFaultVoice();
save();
render();
toast(S.settings.printFaultAlert
    ?"打印故障提示已打开":"打印故障提示已关闭");
return null
}
function __fsh1709(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1710];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1712(L){
L.pc=(ensurePrintCfg());
L.pc.agentUrl=$("#pa-url").value.trim().replace(/\/+$/,"");
L.pc.agentToken=$("#pa-token").value.trim();
log("打印通道","打印助手 "+L.pc.agentUrl);
save();
render();
toast("打印通道已保存，网口打印机走打印助手 "+L.pc.agentUrl);
return null
}
function __fsh1711(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1712];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1714(L){
L.pc2=(ensurePrintCfg());
L.pc2.agentUrl=$("#pa-url").value.trim().replace(/\/+$/,"");
L.pc2.agentToken=$("#pa-token").value.trim();
save();
L.pam=($("#pa-msg"));
if(L.pam)L.pam.textContent="正在连接打印助手…";
(function(url,token){
    var ctrl=window.AbortController?new AbortController():null;
    var timer=setTimeout(function(){if(ctrl)ctrl.abort()},4000);
    var hd={};if(token)hd["X-Print-Token"]=token;
    fetch(url+"/ping",{headers:hd,signal:ctrl?ctrl.signal:undefined})
    .then(function(r){clearTimeout(timer);
     var msg=r.ok?"打印助手已连通（"+url+"），网口打印机可以真打印"
      :"打印助手有响应但返回 HTTP "+r.status+"，检查助手版本";
     var el3=$("#pa-msg");if(el3)el3.textContent=msg;toast(msg)})
    .catch(function(){clearTimeout(timer);
     var msg="打印没成功，单子已留着，检查打印机后补打"
      +"或把打印机改成 USB直连 / Windows驱动";
     var el3=$("#pa-msg");if(el3)el3.textContent=msg;toast(msg)});
   })(L.pc2.agentUrl,L.pc2.agentToken);
return null
}
function __fsh1713(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1714];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1716(L){
printAgentTokenFetch().then(function(tok){
    if(!tok){toast("没读到令牌：令牌只在电脑版里有，网页版没有");return}
    var el=document.getElementById("ps-agent-token");if(el)el.value=tok;
    hqCopy(tok,"打印助手令牌已复制")});
return null
}
function __fsh1715(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1716];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1718(L){
window._printAgentToken="";
window._printAgentTokenAsked=0;
printAgentTokenFetch().then(function(tok){
    var el=document.getElementById("ps-agent-token");
    if(el)el.value=tok||"电脑版才有令牌（网页版没有）";
    var cp=document.getElementById("ps-agent-token-copy");
    if(cp)cp.disabled=!tok;
    toast(tok?"打印助手令牌已读取":"没读到令牌：令牌只在电脑版里有")});
return null
}
function __fsh1717(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1718];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1720(L){
L.ps9=(ensurePrintSettings());
L.ps9.defaultFront=$("#ps-default-front").value;
L.ps9.defaultKitchen=$("#ps-default-kitchen").value;
L.ps9.backupFront=$("#ps-backup-front").value;
L.ps9.backupKitchen=$("#ps-backup-kitchen").value;
L.ps9.retrySec=Math.max(5,parseInt($("#ps-retry-sec").value,10)||30);
L.ps9.maxRetries=Math.max(0,parseInt($("#ps-max-retries").value,10)||0);
L.ps9.recordKeep=Math.max(50,parseInt($("#ps-record-keep").value,10)||300);
L.ps9.printDelaySec=Math.max(0,parseInt($("#ps-delay").value,10)||0);
L.ps9.heartbeatSec=Math.max(10,parseInt($("#ps-heartbeat").value,10)||60);
L.ps9.labelW=Math.max(20,parseInt($("#ps-label-w").value,10)||40);
L.ps9.labelH=Math.max(15,parseInt($("#ps-label-h").value,10)||30);
L.ps9.autoRetry=$("#ps-auto-retry").checked;
L.ps9.failover=$("#ps-failover").checked;
L.ps9.faultVoice=$("#ps-fault-voice").checked;
L.ps9.faultModal=$("#ps-fault-modal").checked;
L.ps9.splitKitchen=$("#ps-split-kitchen").checked;
L.ps9.autoReconnect=$("#ps-auto-reconnect").checked;
L.ps9.mobilePrint=$("#ps-mobile").checked;
L.ps9.cloudPrintUrl=$("#ps-cloud-url").value.trim();
L.ps9.cloudPrintToken=$("#ps-cloud-token").value.trim();
log("打印设置","保存打印设置 重试"+L.ps9.retrySec+"秒/"+L.ps9.maxRetries+"次");
save();
render();
toast("打印设置已保存");
return null
}
function __fsh1719(Lup,__this,__args,act,el,id,t){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.t=t;var __hs=[__fsc1720];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handlePrintAct=Object.create(null);
__T_handlePrintAct["print-query"]=function(Lup,act,el,id,t){return __fsh1679(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-consume"]=function(Lup,act,el,id,t){return __fsh1681(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-guest-do"]=function(Lup,act,el,id,t){return __fsh1683(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-now"]=function(Lup,act,el,id,t){return __fsh1685(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-retry"]=function(Lup,act,el,id,t){return __fsh1687(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-cancel"]=function(Lup,act,el,id,t){return __fsh1689(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-queue-go"]=function(Lup,act,el,id,t){return __fsh1691(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-rec-filter"]=function(Lup,act,el,id,t){return __fsh1693(Lup,this,arguments,act,el,id,t)};
__T_handlePrintAct["print-rec-view"]=function(Lup,act,el,id,t){return __fsh1695(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-rec-reprint"]=function(Lup,act,el,id,t){return __fsh1697(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-rec-del"]=function(Lup,act,el,id,t){return __fsh1699(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-rec-clear"]=function(Lup,act,el,id,t){return __fsh1701(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-rec-export"]=function(Lup,act,el,id,t){return __fsh1703(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-fault-modal-close"]=function(Lup,act,el,id,t){return __fsh1705(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-alert-close"]=function(Lup,act,el,id,t){return __fsh1707(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-fault-alert-save"]=function(Lup,act,el,id,t){return __fsh1709(Lup,this,arguments,act,el,id,t)};
__T_handlePrintAct["print-agent-save"]=function(Lup,act,el,id,t){return __fsh1711(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-agent-test"]=function(Lup,act,el,id,t){return __fsh1713(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-agent-token-copy"]=function(Lup,act,el,id,t){return __fsh1715(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-agent-token-refresh"]=function(Lup,act,el,id,t){return __fsh1717(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-settings-save"]=function(Lup,act,el,id,t){return __fsh1719(Lup,this,arguments,act,el,id,t)};__T_handlePrintAct["print-bill"]=__T_handlePrintAct["print-consume"];__T_handlePrintAct["print-guest"]=__T_handlePrintAct["print-consume"];
function handlePrintAct(act,el,id,t){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.t=t;var __h=Object.prototype.hasOwnProperty.call(__T_handlePrintAct,L.act)?__T_handlePrintAct[L.act]:__T_handlePrintAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.t);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：桌码模块动作（原 switch 内 tq- 分支原样搬出） */
function __fsc1640(L){
L.tj=(document.getElementById("tqSection"));
if(L.tj)L.tj.scrollIntoView({block:"start",behavior:"smooth"});
   else{view="miniapp";render();setTimeout(function(){var tj3=document.getElementById("tqSection");if(tj3)tj3.scrollIntoView({block:"start",behavior:"smooth"})},80)}
return null
}
function __fsh1639(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1640];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1642(L){
closeModal();
if(view!=="miniapp"){view="miniapp";render()}
setTimeout(function(){var tj2=document.getElementById("tqSection");
    if(tj2)tj2.scrollIntoView({block:"start",behavior:"smooth"})},80);
return null
}
function __fsh1641(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1642];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1644(L){
tqReadInputs();
tqRerender();
toast(tableQrBase()?"桌码设置已保存":"已保存，未填点餐链接");
return null
}
function __fsh1643(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1644];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1646(L){
cloudVerifyCode=String(($("#tq-verify-code")||{}).value||"").trim();
if(typeof tqReadInputs==="function")tqReadInputs();
if(!cloudVerifyCode){cloudVerifyOk=null;cloudVerifyMsg="先填桌码";
    tqRerender();toast("先填桌码");return null}
if(!cloudToken()){cloudVerifyOk=false;cloudVerifyMsg="先云端登录再验桌码";
    tqRerender();toast("先云端登录再验桌码");return null}
cloudVerifyOk=null;
cloudVerifyMsg="正在验桌码…";
tqRerender();
cloudReq("/api/table-qr/verify",{relay:true,method:"POST",body:{code:cloudVerifyCode}})
   .then(function(d){
    if(d.ok){cloudVerifyOk=true;cloudVerifyMsg="桌码有效 ✓";tqRerender();
     toast("桌码有效")}
    else{cloudVerifyOk=false;
     cloudVerifyMsg="⚠ 假桌码报警：这张桌码不是本店的，不要用它点餐收款！";
     tqRerender();toast("⚠ 假桌码报警，不要用这张桌码点餐收款")}})
   .catch(function(){cloudVerifyOk=false;
    cloudVerifyMsg="云端连接失败，验不了桌码";tqRerender();
    toast("云端连接失败，验不了桌码")});
return null
}
function __fsh1645(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1646];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1648(L){
tqReadInputs();
S.store.tableQr.template=L.id;
tqRerender();
toast("已换成「"+tqTpl()[1]+"」模板");
return null
}
function __fsh1647(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1648];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1650(L){
tqReadInputs();
S.store.tableQr.size=L.id;
tqRerender();
return null
}
function __fsh1649(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1650];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1652(L){
tqReadInputs();
L.tqk=(L.el.getAttribute("data-k"));
S.store.tableQr[L.tqk]=!S.store.tableQr[L.tqk];
tqRerender();
return null
}
function __fsh1651(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1652];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1654(L){
tqReadInputs();
tqArea=L.el.getAttribute("data-a");
tqRerender();
return null
}
function __fsh1653(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1654];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1656(L){
tqReadInputs();
tqMaterialize();
tqPicked[L.id]=!tqPicked[L.id];
tqRerender();
return null
}
function __fsh1655(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1656];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1658(L){
tqReadInputs();
if(tqArea==="全部")tqPicked=null;
   else{tqMaterialize();S.tables.forEach(function(x){if(x.area===tqArea)tqPicked[x.id]=true})}
tqRerender();
return null
}
function __fsh1657(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1658];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1660(L){
tqReadInputs();
if(tqArea==="全部")tqPicked={};
   else{tqMaterialize();S.tables.forEach(function(x){if(x.area===tqArea)tqPicked[x.id]=false})}
tqRerender();
return null
}
function __fsh1659(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1660];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1662(L){
tqReadInputs();
L.tqSel=(tqSelected());
if(!L.tqSel.length){toast("先选要生成桌码的桌台");return null}
tqGenerated=true;
render();
L.tqSheet=(document.getElementById("tqSheet"));
if(L.tqSheet)L.tqSheet.scrollIntoView({behavior:"smooth",block:"start"});
log("批量生成桌码",L.tqSel.length+" 桌 · "+tqTpl()[1]);
save();
toast("已批量生成 "+L.tqSel.length+" 张桌码（"+tqTpl()[1]+"）"
    +(tableQrBase()?"":"，记得填扫码点餐链接再打印"));
return null
}
function __fsh1661(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1662];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1664(L){
tqReadInputs();
tqGenerated=true;
tqPrintMode=true;
render();
viewTop();
return null
}
function __fsh1663(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1664];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1666(L){
tqPrintMode=false;
render();
L.tqBack=(document.getElementById("tqSheet")||document.getElementById("tqSection"));
if(L.tqBack)L.tqBack.scrollIntoView({block:"start"});
return null
}
function __fsh1665(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1666];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1668(L){
tqReadInputs();
L.tqRows=([["桌号","区域","桌型","人数","模板","桌码链接"]]);
tqSelected().forEach(function(x){L.tqRows.push([x.name,x.area,x.type,x.seats,tqTpl()[1],tableQrUrl(x)])});
csvDownload(S.store.name+"-桌码清单.csv",L.tqRows);
toast("桌码清单已导出");
return null
}
function __fsh1667(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1668];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1670(L){
L.tmc=(S.store.tableQr);
L.tmc.memberOn=!L.tmc.memberOn;
render();
toast(L.tmc.memberOn?"会员码已启用":"会员码已关闭");
return null
}
function __fsh1669(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1670];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1672(L){
S.store.tableQr.memberTemplate=L.id;
render();
return null
}
function __fsh1671(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1672];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1674(L){
L.tms=(S.store.tableQr);
L.tms.memberTitle=(($("#tq-member-title")||{}).value||"").trim()||"扫码办会员";
L.tms.memberSize=($("#tq-member-size")||{}).value||"standard";
render();
toast("会员码设置已保存");
return null
}
function __fsh1673(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1674];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1676(L){
tqMemberDownload();
return null
}
function __fsh1675(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1676];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1678(L){
L.tmp2=(document.getElementById("tqMemberCard"));
if(L.tmp2){expandFoldAncestors(L.tmp2);L.tmp2.scrollIntoView({block:"center"});
    setTimeout(function(){window.print()},80)}
return null
}
function __fsh1677(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1678];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleTqAct=Object.create(null);
__T_handleTqAct["tq-jump"]=function(Lup,act,el,id){return __fsh1639(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-jump-close"]=function(Lup,act,el,id){return __fsh1641(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-save"]=function(Lup,act,el,id){return __fsh1643(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-verify"]=function(Lup,act,el,id){return __fsh1645(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-template"]=function(Lup,act,el,id){return __fsh1647(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-size"]=function(Lup,act,el,id){return __fsh1649(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-toggle"]=function(Lup,act,el,id){return __fsh1651(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-area"]=function(Lup,act,el,id){return __fsh1653(Lup,this,arguments,act,el,id)};
__T_handleTqAct["tq-pick"]=function(Lup,act,el,id){return __fsh1655(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-pick-all"]=function(Lup,act,el,id){return __fsh1657(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-pick-none"]=function(Lup,act,el,id){return __fsh1659(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-generate"]=function(Lup,act,el,id){return __fsh1661(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-print"]=function(Lup,act,el,id){return __fsh1663(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-print-back"]=function(Lup,act,el,id){return __fsh1665(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-export"]=function(Lup,act,el,id){return __fsh1667(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-member-toggle"]=function(Lup,act,el,id){return __fsh1669(Lup,this,arguments,act,el,id)};
__T_handleTqAct["tq-member-template"]=function(Lup,act,el,id){return __fsh1671(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-member-save"]=function(Lup,act,el,id){return __fsh1673(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-member-download"]=function(Lup,act,el,id){return __fsh1675(Lup,this,arguments,act,el,id)};__T_handleTqAct["tq-member-print"]=function(Lup,act,el,id){return __fsh1677(Lup,this,arguments,act,el,id)};
function handleTqAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleTqAct,L.act)?__T_handleTqAct[L.act]:__T_handleTqAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：快餐模块动作（原 switch 内 fast- 分支原样搬出） */
function __fsc1612(L){
L._fv=(L.el.getAttribute("data-c"));
fastCat=(fastCat===L._fv?"":L._fv);
dishLimit=48;
render();
return null
}
function __fsh1611(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1612];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1614(L){
fastQ=$("#fastSearch").value.trim();
dishLimit=48;
render();
return null
}
function __fsh1613(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1614];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1616(L){
checkoutModal(S.fastCart,"fast",fastLabel(),0);
return null
}
function __fsh1615(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1616];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1618(L){
if(!S.fastCart.length){toast("先点菜");return null}
L.fpM=(L.el.getAttribute("data-p"));
L.fpOk=((L.fpM==="微信扫码"&&S.settings.payWechat!==false)
    ||(L.fpM==="支付宝"&&S.settings.payAlipay!==false)
    ||(L.fpM==="现金"&&S.settings.payCash!==false)
    ||(L.fpM==="刷卡"&&S.settings.payCard!==false));
if(!L.fpOk){toast("这种支付方式已关闭");return null}
checkoutModal(S.fastCart,"fast",fastLabel(),0);
co.method=L.fpM;
coRecalc();
$$("#co-pays .btn").forEach(function(b){b.classList.toggle("pri",b.getAttribute("data-p")===co.method)});
toast("快捷支付："+co.method+"，确认收款出取餐号");
return null
}
function __fsh1617(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1618];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1620(L){
if(!isRetailMode()&&(S.uiLang==="ko"||S.uiLang==="ja")&&ensureHabits().prepay){toast("先付费：请先结账，不能挂单");return null}
if(!S.fastCart.length){toast("订单是空的");return null}
S.holds.unshift({id:uid("h"),label:fastLabel()+"挂单 "+(S.seq.hold++),time:nowT(),items:S.fastCart,fast:true});
S.fastCart=[];
view="holds";
render();
toast(fastLabel()+"已挂单");
return null
}
function __fsh1619(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1620];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1622(L){
S.fastCart=[];
render();
return null
}
function __fsh1621(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1622];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1624(L){
L._added=(0);
L._missing=(FAST_CATS.filter(function(c){return S.cats.indexOf(c)<0}));
L._added=L._missing.length;
S.cats=FAST_CATS.concat(S.cats.filter(function(c){return FAST_CATS.indexOf(c)<0}));
if(!Array.isArray(S.comboCats))S.comboCats=["套餐"];
if(S.comboCats.indexOf("人气套餐")<0)S.comboCats.push("人气套餐");
if(L._added&&typeof fastCat!=="undefined")
    fastCat="";
save();
render();
toast(L._added?("已套用快餐分类，新增 "+L._added+" 个，原有分类没动"):"快餐分类已经齐了");
return null
}
function __fsh1623(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1624];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1626(L){
S.fastOrderType=L.el.dataset.t;
save();
render();
return null
}
function __fsh1625(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1626];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1628(L){
showModal("<h2>整单备注</h2>"+'<label class="f"><span>备注</span><input id="fast-note-in" value="'+esc(S.fastNote||"")+'" placeholder="少冰 / 打包分开装"></label><div class="row"><button class="btn grow" data-act="close">取消</button><button class="btn pri big grow" data-act="fast-note-save">保存备注</button></div>');
return null
}
function __fsh1627(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1628];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1630(L){
S.fastNote=($("#fast-note-in")||{}).value||"";
save();
closeModal();
render();
return null
}
function __fsh1629(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1630];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1632(L){
cardQueryId="";
cardQueryMsg="";
showModal("<h2>会员查卡</h2>"+memberCardQueryHtml()
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
L._cq=($("#cardq-input"));
if(L._cq)L._cq.focus()
return null
}
function __fsh1631(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1632];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1634(L){
ensureMarketingCfg();
showModal("<h2>优惠券验券</h2>"
    +'<div class="row"><select id="tg-platform" aria-label="团购平台">'
    +(S.groupChannels||[]).filter(function(g){return g.on}).map(function(g){
      return "<option>"+esc(g.name)+"</option>"}).join("")
    +"<option>自有券</option></select>"
    +'<input id="tg-code" placeholder="券码：扫码枪扫这里或手动输" class="grow">'
    +'<input id="tg-amt" type="number" placeholder="抵扣金额" style="width:160px"></div>'
    +'<div class="row" style="margin-top:10px"><button class="btn teal big grow" data-act="verify-coupon2">验券核销</button>'
    +'<button class="btn teal big grow" data-act="coupon-scan-cam" data-ctx="marketing">扫码验券</button>'
    +'<button class="btn big grow" data-act="coupon-scan-gun" data-ctx="marketing">扫码枪验券</button></div>'
    +'<div id="tg-result" style="margin-top:10px"></div><div id="tg-scan"></div>'
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
L._tc=($("#tg-code"));
if(L._tc)L._tc.focus()
return null
}
function __fsh1633(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1634];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1636(L){
_fastCallOpen=showFastCallBtn();
render();
return null
}
function __fsh1635(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1636];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1638(L){
_fastCallOpen=false;
render();
return null
}
function __fsh1637(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1638];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleFastAct=Object.create(null);
__T_handleFastAct["fast-cat"]=function(Lup,act,el,id){return __fsh1611(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-search"]=function(Lup,act,el,id){return __fsh1613(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-checkout"]=function(Lup,act,el,id){return __fsh1615(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-pay"]=function(Lup,act,el,id){return __fsh1617(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-hold"]=function(Lup,act,el,id){return __fsh1619(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-clear"]=function(Lup,act,el,id){return __fsh1621(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-cat-seed"]=function(Lup,act,el,id){return __fsh1623(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-type"]=function(Lup,act,el,id){return __fsh1625(Lup,this,arguments,act,el,id)};
__T_handleFastAct["fast-note"]=function(Lup,act,el,id){return __fsh1627(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-note-save"]=function(Lup,act,el,id){return __fsh1629(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-quick-card"]=function(Lup,act,el,id){return __fsh1631(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-quick-coupon"]=function(Lup,act,el,id){return __fsh1633(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-call-open"]=function(Lup,act,el,id){return __fsh1635(Lup,this,arguments,act,el,id)};__T_handleFastAct["fast-call-close"]=function(Lup,act,el,id){return __fsh1637(Lup,this,arguments,act,el,id)};
function handleFastAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleFastAct,L.act)?__T_handleFastAct[L.act]:__T_handleFastAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：菜品模块动作（原 switch 内 dish- 分支原样搬出） */
/* split-gpt: handleDishAct 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
