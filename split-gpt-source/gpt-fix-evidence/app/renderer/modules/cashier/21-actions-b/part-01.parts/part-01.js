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
