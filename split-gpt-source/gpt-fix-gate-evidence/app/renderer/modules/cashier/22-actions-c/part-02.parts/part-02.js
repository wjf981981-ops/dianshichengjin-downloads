function __fsc2827(L){
relayGenCodes().then(function(){tqGenerated=true;tqRerender()})
   .catch(function(e){toast("生成失败："+e.message)});
return null
}
function __fsh2826(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2827];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2829(L){
if(!cloudToken()){toast("先云端登录再云同步");return null}
syncNow().then(function(){toast(syncMsg||"云同步完成");tqRerender()});
return null
}
function __fsh2828(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2829];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2831(L){
termF=L.el.getAttribute("data-v")||"all";
render();
L.tfEl=(document.getElementById("terminalMonitor"));
if(L.tfEl)L.tfEl.scrollIntoView({block:"start"});
return null
}
function __fsh2830(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2831];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2833(L){
termQ=($("#term-q")||{}).value?$("#term-q").value.trim():"";
render();
L.tsEl=(document.getElementById("terminalMonitor"));
if(L.tsEl)L.tsEl.scrollIntoView({block:"start"});
return null
}
function __fsh2832(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2833];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2835(L){
termQ="";
render();
L.tcEl=(document.getElementById("terminalMonitor"));
if(L.tcEl)L.tcEl.scrollIntoView({block:"start"});
return null
}
function __fsh2834(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2835];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2837(L){
termMonitorModal();
return null
}
function __fsh2836(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2837];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2839(L){
ensureTerminals().forEach(function(x){
    if(x.status!=="offline"){x.lastSeenSec=Math.floor(Math.random()*12);
     x.lastActiveAt=nowT();x.loggedIn=true;
     if(x.battery>0&&x.battery<100&&Math.random()<0.3)x.battery--}
    else x.lastSeenSec=(x.lastSeenSec||0)+15});
render();
L.tmEl=(document.getElementById("terminalMonitor"));
if(L.tmEl)L.tmEl.scrollIntoView({block:"start"});
toast("终端在线情况已刷新");
return null
}
function __fsh2838(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2839];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2841(L){
termDetailModal(ensureTerminals().filter(function(x){return x.id===L.id})[0]);
return null
}
function __fsh2840(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2841];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2843(L){
L.tx=(ensureTerminals().filter(function(x){return x.id===L.id})[0]);
L.tt=(L.tx&&L.tx.table?S.tables.filter(function(t){return t.name===L.tx.table})[0]:null);
if(!L.tt){toast("这台终端当前没绑定桌台");return null}
view="biz";
curTable=L.tt.link||L.tt.id;
render();
viewTop();
return null
}
function __fsh2842(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2843];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2845(L){
L.rx=(ensureTerminals().filter(function(x){return x.id===L.id})[0]);
if(!L.rx)return null
log("终端提醒",L.rx.person+" "+(L.rx.status==="offline"?"提醒上线":"发提醒"));
opLog("收银台（老板）","老板",L.rx.status==="offline"?"提醒上线":"发提醒",
    L.rx.table||"—",0,"提醒 "+L.rx.person+"（"+L.rx.code+"）");
toast(L.rx.status==="offline"
     ?"已提醒 "+L.rx.person+" 上线（手机会收到提醒）"
     :"提醒已发到 "+L.rx.person+" 手机");
save();
return null
}
function __fsh2844(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2845];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2847(L){
L.gx=(ensureTerminals().filter(function(x){return x.id===L.id})[0]);
if(!L.gx)return null
if(L.gx.status!=="offline"){L.gx.status="offline";L.gx.lastSeenSec=0;
     L.gx.loggedIn=false;L.gx.lastActiveAt=nowT();
     L.gx.activity=L.gx.role==="客人扫码"?"已断开":"已下线";
     log("终端下线",L.gx.person+" "+L.gx.code);
     opLog("收银台（老板）","老板",
      L.gx.role==="客人扫码"?"断开会话":"强制下线",L.gx.table||"—",0,
      L.gx.person+"（"+L.gx.code+"）被下线");
     toast(L.gx.person+" 已"+(L.gx.role==="客人扫码"?"断开会话":"强制下线"))}
   else{L.gx.status="idle";L.gx.lastSeenSec=3;L.gx.loggedIn=true;L.gx.lastActiveAt=nowT();
     L.gx.activity=L.gx.role==="客人扫码"?"在线":"在线空闲";
     if(L.gx.loginAt==="—")L.gx.loginAt=nowT();
     log("终端上线",L.gx.person+" "+L.gx.code);
     opLog(L.gx.person,L.gx.role,"登录",L.gx.table||"—",0,
      L.gx.role==="客人扫码"?"重新扫码进入点餐":"手机重新登录点餐");
     toast(L.gx.person+" 已恢复在线")}
render();
L.tmEl2=(document.getElementById("terminalMonitor"));
if(L.tmEl2)L.tmEl2.scrollIntoView({block:"start"});
return null
}
function __fsh2846(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2847];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2849(L){
L.busy=(S.tables.filter(function(x){return x.status==="busy"})[0]||S.tables[0]);
announce("scan",L.busy.name+" 扫码下单");
toast(L.busy.name+" 扫码下单已播报");
return null
}
function __fsh2848(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2849];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2851(L){
L.busy2=(S.tables.filter(function(x){return x.status==="busy"})[0]||S.tables[0]);
announce("waiter",L.busy2.name+" 呼叫服务员");
toast(L.busy2.name+" 呼叫服务员已播报");
return null
}
function __fsh2850(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2851];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2853(L){
announce("reserve","预订客人已到店");
toast("预订到店已播报");
return null
}
function __fsh2852(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2853];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2855(L){
ensureDvrs();
L.dv=(S.dvrs.filter(function(d){return d.id===window._dvrId})[0]);
if(!L.dv){L.dv={id:uid("dvr")};S.dvrs.push(L.dv);window._dvrId=L.dv.id}
L.dv.name=$("#dvr-name").value.trim()||$("#dvr-brand").value+"录像机";
L.dv.brand=$("#dvr-brand").value;
L.dv.ip=$("#dvr-ip").value.trim();
L.dv.port=parseInt($("#dvr-port").value,10)||554;
L.dv.httpPort=parseInt($("#dvr-http").value,10)||80;
L.dv.user=$("#dvr-user").value.trim();
L._dp=($("#dvr-pass").value);
if(L._dp)L.dv.pass=L._dp;
L.dv.channels=Math.max(1,Math.min(256,
    parseInt($("#dvr-channels").value,10)||8));
L.dv.rtspTpl=$("#dvr-rtsp").value.trim();
L.dv.hlsTpl=$("#dvr-hls").value.trim();
log("硬盘录像机","保存 "+L.dv.name+" "+L.dv.brand+" "+L.dv.ip+" "+L.dv.channels+"路");
save();
render();
toast("录像机已保存，"+L.dv.channels+" 路，RTSP 已自动生成");
return null
}
function __fsh2854(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2855];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2857(L){
ensureDvrs();
L.nd=({id:uid("dvr"),name:"",brand:"海康威视",ip:"",port:554,
    httpPort:80,user:"admin",pass:"",channels:8,rtspTpl:"",hlsTpl:""});
S.dvrs.push(L.nd);
window._dvrId=L.nd.id;
window._dvrBig=0;
save();
render();
toast("已新增录像机，填 IP 账号密码保存");
return null
}
function __fsh2856(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2857];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2859(L){
window._dvrId=L.id;
window._dvrBig=0;
window._dvrTest="";
render();
return null
}
function __fsh2858(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2859];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2861(L){
ensureDvrs();
S.dvrs=S.dvrs.filter(function(d){return d.id!==L.id});
window._dvrId=S.dvrs.length?S.dvrs[0].id:null;
window._dvrBig=0;
save();
render();
toast("录像机已删除");
return null
}
function __fsh2860(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2861];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2863(L){
window._dvrGrid=L.el.getAttribute("data-v")==="all"
   ?"all":parseInt(L.el.getAttribute("data-v"),10);
window._dvrBig=0;
render();
return null
}
function __fsh2862(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2863];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2865(L){
L._ch=(parseInt(L.el.getAttribute("data-v"),10));
window._dvrBig=window._dvrBig===L._ch?0:L._ch;
render();
return null
}
function __fsh2864(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2865];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2867(L){
ensureDvrs();
L.pd=(S.dvrs.filter(function(d){return d.id===window._dvrId})[0]);
if(!L.pd||!L.pd.ip){toast("先填录像机 IP 并保存");return null}
dvrPlaybackModal(L.pd);
return null
}
function __fsh2866(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2867];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2869(L){
ensureDvrs();
L.td=(S.dvrs.filter(function(d){return d.id===window._dvrId})[0]);
if(!L.td||!L.td.ip){toast("先填录像机 IP 并保存");return null}
window._dvrTest="正在测试 "+L.td.ip+":"+(L.td.httpPort||80)+" …";
render();
(function(){
    var done=false;
    var timer=setTimeout(function(){
     if(done)return;done=true;
     window._dvrTest="未连接："+L.td.ip+" 网页端口无响应，检查录像机开机、网线、IP 是否同一网段";
     render()},4000);
    fetch("http://"+L.td.ip+":"+(L.td.httpPort||80)+"/",
     {mode:"no-cors",cache:"no-store"})
     .then(function(){if(done)return;done=true;clearTimeout(timer);
      window._dvrTest="录像机网页端口有响应，可点回放登录；RTSP 播放仍需 HLS 转码";
      render()})
     .catch(function(){if(done)return;done=true;clearTimeout(timer);
      window._dvrTest="未连接：浏览器连不上 "+L.td.ip
       +"，检查 IP/网段/录像机是否开机（https 页面连 http 设备也可能被浏览器拦截）";
      render()})})();
return null
}
function __fsh2868(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2869];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2871(L){
ensureCameras();
L.cam=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
if(!L.cam){L.cam={id:uid("cam")};S.cameras.push(L.cam);window._cameraId=L.cam.id}
L.cam.name=$("#cam-name").value.trim()||$("#cam-brand").value+"摄像头";
L.cam.brand=$("#cam-brand").value;
L.cam.place=$("#cam-place").value.trim();
L.cam.serial=$("#cam-serial").value.trim();
L.cam.ip=$("#cam-ip").value.trim();
L.cam.auth=$("#cam-auth").value;
L.cam.stream=$("#cam-stream").value.trim();
L.cam.playback=$("#cam-playback").value.trim();
log("监控摄像头","保存 "+L.cam.name+" "+L.cam.brand+" "+L.cam.auth);
save();
render();
toast(L.cam.auth==="已授权"&&L.cam.stream
    ?"摄像头已保存，实时画面已接入"
    :"摄像头已保存，正式使用需完成摄像头授权并填播放地址");
return null
}
function __fsh2870(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2871];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2873(L){
ensureCameras();
window._cameraId="";
render();
toast("填新摄像头信息后保存");
return null
}
function __fsh2872(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2873];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2875(L){
window._cameraId=L.id;
render();
return null
}
function __fsh2874(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2875];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2877(L){
ensureCameras();
S.cameras=S.cameras.filter(function(c){return c.id!==L.id});
window._cameraId=S.cameras.length?S.cameras[0].id:"";
save();
render();
toast("摄像头已删除");
return null
}
function __fsh2876(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2877];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2879(L){
ensureCameras();
L.lc=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
L.lv=($("#camVideo"));
if(L.lc&&L.lc.stream&&L.lv){L.lv.src=L.lc.stream;L.lv.play();toast("实时画面播放中")}
   else toast("先完成摄像头授权并填实时画面地址");
return null
}
function __fsh2878(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2879];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2881(L){
ensureCameras();
L.pc=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
L.pv2=($("#camVideo"));
if(L.pc&&L.pc.playback&&L.pv2){L.pv2.src=L.pc.playback;L.pv2.play();
    toast("回放 "+($("#cam-pb-date").value||"")+" "+($("#cam-pb-time").value||""))}
   else toast("先填回放地址（平台授权后返回的回放 HLS 地址）");
return null
}
function __fsh2880(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2881];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2883(L){
ensureCameras();
L.sv=($("#camVideo"));
L.sc4=(S.cameras.filter(function(c){return c.id===window._cameraId})[0]);
if(!L.sv||!L.sv.videoWidth){toast("实时画面出来后才能抓拍");return null}
try{
    L.__up.cv=(document.createElement("canvas"));
    L.__up.cv.width=L.sv.videoWidth;L.__up.cv.height=L.sv.videoHeight;
    L.__up.cv.getContext("2d").drawImage(L.sv,0,0);
    L.__up.data=(L.__up.cv.toDataURL("image/jpeg",0.82));
    S.cameraSnaps.unshift({id:uid("snap"),
     name:L.sc4?L.sc4.name:"摄像头",time:localToday()+" "+nowT(),data:L.__up.data});
    S.cameraSnaps=S.cameraSnaps.slice(0,30);
    L.__up.a=(document.createElement("a"));
    L.__up.a.href=L.__up.data;L.__up.a.download="抓拍-"+nowT().replace(":","")+".jpg";L.__up.a.click();
    log("监控抓拍",L.sc4?L.sc4.name:"摄像头");save();render();
    toast("抓拍已保存并下载");
   }catch(err){toast("抓拍失败，画面源不允许截图时请在平台里抓拍")}
return null
}
function __fsh2882(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2883];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2885(L){
S.settings.netType=L.el.getAttribute("data-v");
save();
render();
toast("本机连接已设为"+S.settings.netType);
return null
}
function __fsh2884(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2885];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2887(L){
netRun(netTargets());
return null
}
function __fsh2886(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2887];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2889(L){
L.ip=($("#ip-test-host").value.trim());
window._ipHost=L.ip;
L.parts=(L.ip.split(".").map(function(x){return parseInt(x,10)}));
L.valid=(L.parts.length===4&&L.parts.every(function(x){
    return !isNaN(x)&&x>=0&&x<=255})
    &&/^\d+\.\d+\.\d+\.\d+$/.test(L.ip));
if(!L.valid){window._ipOut="IP格式不对："+(L.ip||"（空）")
     +"\n正确格式如 192.168.1.64";render();return null}
L.kind=(L.parts[0]===10||(L.parts[0]===172&&L.parts[1]>=16&&L.parts[1]<=31)
     ||(L.parts[0]===192&&L.parts[1]===168)?"私网IP（局域网）"
     :L.parts[0]===127?"回环IP（本机）":"公网IP");
window._ipOut="正在测试 "+L.ip+" …";
render();
httpPing("http://"+L.ip+"/",4,function(times,blocked){
    window._ipOut="IP "+L.ip+"\n类型 "+L.kind
     +"\n网段 "+L.parts[0]+"."+L.parts[1]+"."+L.parts[2]+".0/24"
     +(blocked?"\n连通 浏览器拦截：https 页面测不了局域网地址，这不是设备离线。"
       +"\n在电脑 cmd 里测：ping "+L.ip
      :"\n连通 "+pingSummary(times,4)
       +(times.length?"":"\n测不通：设备可能离线或没开 http 服务，用电脑 连通测试 命令再测"))
     +"\n时间 "+localToday()+" "+nowT();
    render()});
return null
}
function __fsh2888(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2889];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2891(L){
window._ipOut="正在查询本机公网IP…";
render();
fetch("https://api.ipify.org?format=json",{cache:"no-store"})
    .then(function(r){return r.json()})
    .then(function(j){window._ipOut="本机公网IP "+(j.ip||"查不到")
      +"\n时间 "+localToday()+" "+nowT();render()})
    .catch(function(){window._ipOut="公网IP查询失败，检查外网";render()});
return null
}
function __fsh2890(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2891];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2893(L){
L.found=(ipConflictList());
window._ipFixOut=L.found.length
    ?"检测到 "+L.found.length+" 处冲突：\n"
     +L.found.map(function(c){return "· "+c.text}).join("\n")
     +"\n点「自动避开冲突」换空闲IP。"
    :"IP冲突检测完成：无冲突。";
render();
toast(L.found.length?"发现 "+L.found.length+" 处IP冲突":"无IP冲突");
return null
}
function __fsh2892(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2893];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2895(L){
L.plan3=(netPlan());L.changes=([]);
if(subnetSeg(L.plan3.storeSubnet)===subnetSeg(L.plan3.guestSubnet)
    ||String(L.plan3.storeVlan)===String(L.plan3.guestVlan)){
    L.__up.usedSegs2=({});
    allDeviceIps().forEach(function(d){L.__up.usedSegs2[segOf(d.ip)]=true});
    L.__up.sSeg=(subnetSeg(L.plan3.storeSubnet)||"192.168.1");
    L.__up.parts3=(L.__up.sSeg.split("."));
    for(L.cand3=(20);L.cand3<=250;L.cand3+=10){
     L.__up.seg3=(L.__up.parts3[0]+"."+L.__up.parts3[1]+"."+L.cand3);
     if(L.__up.seg3!==L.__up.sSeg&&!L.__up.usedSegs2[L.__up.seg3]){
      L.plan3.guestSubnet=L.__up.seg3+".0/24";L.plan3.guestGateway=L.__up.seg3+".1";break}}
    if(String(L.plan3.storeVlan)===String(L.plan3.guestVlan))
     L.plan3.guestVlan=parseInt(L.plan3.storeVlan,10)+10||20;
    L.changes.push("客人网段改为 "+L.plan3.guestSubnet
     +"，客人VLAN改为 "+L.plan3.guestVlan)}
L.guard=(0);
}
function __fsc2896(L){
while(L.guard++<50){
    L.__up.confs=(ipConflictList().filter(function(c){return c.obj}));
    L.__up.dupIps=({});
    allDeviceIps().forEach(function(d){
     (L.__up.dupIps[d.ip]=L.__up.dupIps[d.ip]||[]).push(d)});
    L.__up.target=(null);
    Object.keys(L.__up.dupIps).forEach(function(ip){
     if(!L.__up.target&&L.__up.dupIps[ip].length>1){
      var movable=L.__up.dupIps[ip].filter(function(d){return d.obj});
      if(movable.length>1||(movable.length===1
        &&L.__up.dupIps[ip].length>movable.length))L.__up.target=movable[movable.length-1]}});
    if(!L.__up.target&&L.__up.confs.length){
     L.__up.c0=(L.__up.confs[0]);
     L.__up.target=allDeviceIps().filter(function(d){return d.obj===L.__up.c0.obj})[0]}
    if(!L.__up.target)break;
    L.__up.used=({});
    allDeviceIps().forEach(function(d){L.__up.used[d.ip]=true});
    L.__up.newIp=(freeStaticIp(L.__up.used));
    if(!L.__up.newIp){L.changes.push("店面网段没有空闲固定IP了");break}
    L.changes.push(L.__up.target.name+"（"+L.__up.target.type+"）"+L.__up.target.obj.ip
     +" → "+L.__up.newIp);
    L.__up.target.obj.ip=L.__up.newIp}
L.remain=(ipConflictList());
window._ipFixOut=L.changes.length
    ?"已自动避开：\n"+L.changes.map(function(c){return "· "+c}).join("\n")
     +(L.remain.length?"\n还剩 "+L.remain.length+" 处需手动处理：\n"
       +L.remain.map(function(c){return "· "+c.text}).join("\n")
      :"\n现在无IP冲突。")
    :(L.remain.length?"没有可自动避开的，剩 "+L.remain.length+" 处：\n"
       +L.remain.map(function(c){return "· "+c.text}).join("\n")
      :"本来就无IP冲突，不用避开。");
save();
render();
toast(L.changes.length?"已自动避开 "+L.changes.length+" 处冲突":"无可自动避开的冲突");
return null
}
function __fsh2894(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2895,__fsc2896];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMonitorNetAct=Object.create(null);
__T_handleMonitorNetAct["relay-publish"]=function(Lup,act,el,id,ctx,t,e){return __fsh2824(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["relay-codes"]=function(Lup,act,el,id,ctx,t,e){return __fsh2826(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["sync-now"]=function(Lup,act,el,id,ctx,t,e){return __fsh2828(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["term-filter"]=function(Lup,act,el,id,ctx,t,e){return __fsh2830(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["term-search"]=function(Lup,act,el,id,ctx,t,e){return __fsh2832(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["term-search-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2834(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["term-monitor"]=function(Lup,act,el,id,ctx,t,e){return __fsh2836(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["term-refresh"]=function(Lup,act,el,id,ctx,t,e){return __fsh2838(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMonitorNetAct["term-detail"]=function(Lup,act,el,id,ctx,t,e){return __fsh2840(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["term-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh2842(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["term-remind"]=function(Lup,act,el,id,ctx,t,e){return __fsh2844(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["term-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2846(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["sim-scan"]=function(Lup,act,el,id,ctx,t,e){return __fsh2848(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["sim-waiter"]=function(Lup,act,el,id,ctx,t,e){return __fsh2850(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["sim-reserve"]=function(Lup,act,el,id,ctx,t,e){return __fsh2852(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["dvr-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2854(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMonitorNetAct["dvr-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2856(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["dvr-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2858(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["dvr-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh2860(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["dvr-grid"]=function(Lup,act,el,id,ctx,t,e){return __fsh2862(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["dvr-big"]=function(Lup,act,el,id,ctx,t,e){return __fsh2864(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["dvr-playback"]=function(Lup,act,el,id,ctx,t,e){return __fsh2866(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["dvr-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh2868(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["camera-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2870(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMonitorNetAct["camera-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2872(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["camera-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2874(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["camera-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh2876(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["camera-live"]=function(Lup,act,el,id,ctx,t,e){return __fsh2878(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["camera-playback"]=function(Lup,act,el,id,ctx,t,e){return __fsh2880(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["camera-snapshot"]=function(Lup,act,el,id,ctx,t,e){return __fsh2882(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["net-type"]=function(Lup,act,el,id,ctx,t,e){return __fsh2884(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["net-real-run"]=function(Lup,act,el,id,ctx,t,e){return __fsh2886(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMonitorNetAct["ip-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh2888(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["ip-public"]=function(Lup,act,el,id,ctx,t,e){return __fsh2890(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["ip-conflict-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh2892(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMonitorNetAct["ip-conflict-fix"]=function(Lup,act,el,id,ctx,t,e){return __fsh2894(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleMonitorNetAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleMonitorNetAct,L.act)?__T_handleMonitorNetAct[L.act]:__T_handleMonitorNetAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
