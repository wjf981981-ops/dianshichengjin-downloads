function __fsh3157(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3158];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3160(L){
if(!Array.isArray(S.apDevices))S.apDevices=[];
L.apName=($("#ap-name").value.trim());
if(!L.apName){toast("填AP名称");return null}
L.apNumF=(function(sel){var v=$(sel).value.trim();
    return v===""?null:parseFloat(v)||0});
L.apData=({name:L.apName,brand:$("#ap-brand").value,
    place:$("#ap-place").value.trim(),ip:$("#ap-ip").value.trim(),
    band:$("#ap-band").value,channel:$("#ap-channel").value.trim(),
    rateDown:L.apNumF("#ap-rate-down")||0,rateUp:L.apNumF("#ap-rate-up")||0,
    bandwidth:L.apNumF("#ap-bandwidth")||0,
    latency:L.apNumF("#ap-latency"),loss:L.apNumF("#ap-loss"),
    clients:parseInt($("#ap-clients").value,10)||0,
    maxClients:parseInt($("#ap-max-clients").value,10)||0,
    trafficDown:L.apNumF("#ap-traffic-down")||0,
    trafficUp:L.apNumF("#ap-traffic-up")||0,
    signal:parseInt($("#ap-signal").value,10)||0,
    mac:$("#ap-mac").value.trim(),power:$("#ap-power").value,
    ssidStore:$("#ap-ssid-store").value.trim(),
    ssidGuest:$("#ap-ssid-guest").value.trim(),
    roam:$("#ap-roam").value,
    roamDb:$("#ap-roam-db").value.trim()});
L.apExisting=(S.apDevices.filter(function(a){
    return a.id===window._apEditId})[0]);
if(L.apExisting){Object.assign(L.apExisting,L.apData);
    window._apEditId=null;save();render();toast("AP网络数据已保存")}
   else{L.apData.id=uid("ap");L.apData.status="offline";L.apData.lastSeen="";
    S.apDevices.push(L.apData);save();render();
    toast("AP已添加，点刷新网络情况实测延迟丢包")}
return null
}
function __fsh3159(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3160];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3162(L){
window._apEditId=L.id;
render();
L.apCardEl=(document.getElementById("apCard"));
if(L.apCardEl)L.apCardEl.scrollIntoView({block:"start"});
toast("改完点保存AP修改");
return null
}
function __fsh3161(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3162];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3164(L){
window._apEditId=null;
render();
return null
}
function __fsh3163(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3164];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3166(L){
S.apDevices=(S.apDevices||[]).filter(function(a){return a.id!==L.id});
if(window._apEditId===L.id)window._apEditId=null;
save();
render();
toast("AP已删除");
return null
}
function __fsh3165(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3166];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3168(L){
if(!Array.isArray(S.apDevices))S.apDevices=[];
L.targets=(L.act==="ap-test"
    ?S.apDevices.filter(function(a){return a.id===L.id}):S.apDevices);
if(!L.targets.length){toast("先添加AP");return null}
toast("正在实测AP在线、延迟、丢包…");
L.pending=(L.targets.length);
L.targets.forEach(function(a){
    var finishAp=function(times){
     a.status=times.length?"online":"offline";
     a.latency=times.length?Math.round(times.reduce(
      function(t,v){return t+v},0)/times.length):null;
     a.loss=Math.round((4-times.length)/4*100);
     a.lastSeen=localToday()+" "+nowT();
     if(--L.pending<=0){save();render();
      toast("网络情况已刷新：在线 "
       +S.apDevices.filter(function(x){return x.status==="online"}).length
       +" 台，延迟丢包已实测")}};
    if(!a.ip){finishAp([]);return}
    if(lanBlocked("http://"+a.ip+"/")){
     a.status="unknown";a.latency=null;a.loss=null;
     a.lastSeen="浏览器拦截，未实测 "+localToday()+" "+nowT();
     if(--L.pending<=0){save();render();
      toast("浏览器拦截：https 页面测不了局域网 AP，没标离线。用本地版或电脑 连通测试 AP 的 IP")}
     return}
    var times=[],tries=0;
    var probe=function(){
     if(tries>=4){finishAp(times);return}
     tries++;
     var t0=Date.now(),done=false;
     var ctl=window.AbortController?new AbortController():null;
     var timer=setTimeout(function(){
      if(!done){done=true;if(ctl)ctl.abort();probe()}},1500);
     fetch("http://"+a.ip+"/?t="+t0+"_"+tries,
      {mode:"no-cors",cache:"no-store",signal:ctl?ctl.signal:undefined})
      .then(function(){if(!done){done=true;clearTimeout(timer);
        times.push(Date.now()-t0);probe()}})
      .catch(function(){if(!done){done=true;clearTimeout(timer);probe()}})};
    probe()});
return null
}
function __fsh3167(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3168];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleDeviceAct=Object.create(null);
__T_handleDeviceAct["soft-install"]=function(Lup,act,el,id,ctx,t,e){return __fsh3015(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["driver-run"]=function(Lup,act,el,id,ctx,t,e){return __fsh3017(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["driver-universal"]=function(Lup,act,el,id,ctx,t,e){return __fsh3019(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["driver-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3021(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["dev-tab"]=function(Lup,act,el,id,ctx,t,e){return __fsh3023(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["dev-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3025(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["dev-conn-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh3045(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["dev-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh3048(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDeviceAct["dns-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3139(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["dns-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh3141(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["dns-auto"]=function(Lup,act,el,id,ctx,t,e){return __fsh3143(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["ping-preset"]=function(Lup,act,el,id,ctx,t,e){return __fsh3145(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["ping-run"]=function(Lup,act,el,id,ctx,t,e){return __fsh3147(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["netdev-filter"]=function(Lup,act,el,id,ctx,t,e){return __fsh3149(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["netdev-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3151(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["netdev-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3153(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDeviceAct["netdev-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh3155(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["netdev-check-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3157(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["ap-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3159(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["ap-edit"]=function(Lup,act,el,id,ctx,t,e){return __fsh3161(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["ap-edit-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3163(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["ap-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3165(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["ap-refresh"]=function(Lup,act,el,id,ctx,t,e){return __fsh3167(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDeviceAct["ap-test"]=__T_handleDeviceAct["ap-refresh"];
function handleDeviceAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleDeviceAct,L.act)?__T_handleDeviceAct[L.act]:__T_handleDeviceAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：小票设备模块动作（原 switch 内分支原样搬出） */
function __fsc2979(L){
scaleReadReal();
return null
}
function __fsh2978(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2979];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2981(L){
scaleZeroReadback();
return null
}
function __fsh2980(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2981];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2983(L){
L.d2=(dishById(L.id));L.kg=(Math.round(scaleToJin(parseFloat($("#weigh-kg").value)||0)*100)/100);
if(dishPriceBad(L.d2)){toast(L.d2.name+" 价格异常，先在菜品设置改价");return null}
if(L.kg<=0){toast("先称重或填重量");return null}
L._maxJin=((S.settings&&+S.settings.scaleMaxJin)||600);
if(L.kg>L._maxJin){toast("称重超上限 "+L.kg+" 斤（上限 "+L._maxJin+" 斤），已拦截不入单");return null}
L.wdms=(dishMarketState(L.d2,ctxMarketTable(L.ctx)));
if(!L.wdms.ok){toast(L.d2.name+" "+L.wdms.reason);return null}
addToOrder(orderOf(L.ctx),L.d2,1,"称重 "+L.kg+"斤",L.kg,null,ctxMarketTable(L.ctx));
closeModal();
render();
return null
}
function __fsh2982(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2983];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2985(L){
S.settings.scaleBrand=$("#scale-brand").value;
S.settings.scaleConn=$("#scale-conn").value;
S.settings.scaleUnit=$("#scale-unit").value;
S.settings.scaleAuto=$("#scale-auto").checked;
S.settings.scaleStable=$("#scale-stable").checked;
S.settings.scaleTare=$("#scale-tare").checked;
L.scd=(ensureDevices().scale);L.sif=($("#scale-iface"));
if(L.sif){L.scd.iface=L.sif.value;
    ["ip","port","com","baud","bt"].forEach(function(f){
     var sfe=$("#scale-"+f);if(sfe)L.scd[f]=sfe.value.trim()})}
log("电子秤设置",S.settings.scaleBrand+" · "+S.settings.scaleConn+" · "+S.settings.scaleUnit);
render();
toast("电子秤设置已保存");
return null
}
function __fsh2984(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2985];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2987(L){
scaleReadReal();
return null
}
function __fsh2986(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2987];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2989(L){
scaleZeroReadback();
return null
}
function __fsh2988(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2989];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2991(L){
openCashDrawer();
return null
}
function __fsh2990(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2991];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2993(L){
L.rk=(L.el.getAttribute("data-k"));
if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
    ||typeof MediaRecorder==="undefined"){
    toast("这台设备不支持录音，可上传音频文件");return null}
navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    var rec=new MediaRecorder(stream),chunks=[];
    window._recorder=rec;window._recordingKind=L.rk;
    rec.ondataavailable=function(ev){if(ev.data.size)chunks.push(ev.data)};
    rec.onstop=function(){
     stream.getTracks().forEach(function(tr){tr.stop()});
     window._recordingKind="";window._recorder=null;
     var blob=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
     if(blob.size>1500000){render();toast("录得太长了，录短一点");return}
     var fr=new FileReader();
     fr.onload=function(){
      var cfg=clickSoundCfg();
      if(!cfg.custom)cfg.custom={};
      cfg.custom[L.rk]={name:"录音 "+nowT(),data:fr.result};
      save();render();toast("录音已保存为音效，试听一下");
      playClickSound(L.rk)};
     fr.readAsDataURL(blob)};
    rec.start();render();toast("正在录音，说完点停止录制");
   }).catch(function(){toast("没拿到麦克风权限，允许后重试")});
return null
}
function __fsh2992(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2993];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2995(L){
if(window._recorder)window._recorder.stop();
return null
}
function __fsh2994(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2995];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2997(L){
L.sc3=(clickSoundCfg());
if(L.sc3.custom)delete L.sc3.custom[L.el.getAttribute("data-k")];
save();
render();
toast("自定义音频已清除，恢复内置音效");
return null
}
function __fsh2996(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2997];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2999(L){
L.sc=(clickSoundCfg());
L.sc.on=$("#snd-on").checked;
L.sc.type=$("#snd-type").value;
L.sc.volume=(parseInt($("#snd-vol").value,10)||0)/100;
L.sc.vibrate=$("#snd-vibrate").checked;
L.sc.vibrateLevel=$("#snd-vibrate-level").value;
save();
render();
toast("点击音效已保存"+(L.sc.on?"":"（已关闭）"));
return null
}
function __fsh2998(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2999];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3001(L){
L.sc2=(clickSoundCfg());
L.sc2.on=true;
L.sc2.type=$("#snd-type").value;
L.sc2.volume=(parseInt($("#snd-vol").value,10)||0)/100;
L.tk2=(L.act==="sound-test-dish"?"dish"
    :L.act==="sound-test-pay"?"pay":"click");
L.sc2.vibrate=$("#snd-vibrate").checked;
L.sc2.vibrateLevel=$("#snd-vibrate-level").value;
if(L.sc2.type==="none")toast("音效种类：无，不出声");
playClickSound(L.tk2);
clickVibrate(L.tk2);
return null
}
function __fsh3000(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3001];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3003(L){
L.tcF=(ensureTicketCfg(ticketEditType));
L.tcF.fieldCfg=L.tcF.fieldCfg||{};
TICKET_FIELDS.forEach(function(x){
    var eS=document.getElementById("tkf-size-"+x[0]);
    var eT=document.getElementById("tkf-text-"+x[0]);
    var eC=document.getElementById("tk-"+x[0]);
    if(eC)L.tcF[x[0]]=!!eC.checked;
    var szF=eS?parseInt(eS.value,10)||0:0;
    var txF=eT?eT.value.trim():"";
    if(szF||txF)L.tcF.fieldCfg[x[0]]={size:szF,text:txF};
    else delete L.tcF.fieldCfg[x[0]]});
L.seqF=(ticketFieldSeq(L.tcF));
L.keyF=(L.el.getAttribute("data-v"));L.idxF=(L.seqF.indexOf(L.keyF));
L.toF=(L.act==="ticket-field-up"?L.idxF-1:L.idxF+1);
if(L.idxF>=0&&L.toF>=0&&L.toF<L.seqF.length){
    L.__up.tmpF=(L.seqF[L.idxF]);L.seqF[L.idxF]=L.seqF[L.toF];L.seqF[L.toF]=L.__up.tmpF}
L.tcF.fieldSeq=L.seqF;
save();
render();
return null
}
function __fsh3002(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3003];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3005(L){
ticketEditType=L.el.getAttribute("data-v")||"bill";
window._rcptOpen=true;
render();
L.rcEl=(document.getElementById("receiptCard"));
if(L.rcEl)L.rcEl.scrollIntoView({block:"start"});
return null
}
function __fsh3004(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3005];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3007(L){
L.tt2=(ticketEditType);
enqueuePrint(ticketLabel(L.tt2)+" 测试",ticketSampleText(L.tt2),
    ensureTicketCfg(L.tt2).printerKind==="跟随"?"前台":ensureTicketCfg(L.tt2).printerKind,
    "",{ticketType:L.tt2,forceAlert:true});
toast("测试单已送打印机："+ticketLabel(L.tt2));
return null
}
function __fsh3006(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3007];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3009(L){
L.tv=function tv(id){var e=document.getElementById(id);return e?e.value:""};
L.tn=function tn(id,def){var v=parseFloat(L.tv(id));return isNaN(v)?def:v};
L.tb=function tb(id){var e=document.getElementById(id);return !!(e&&e.checked)};
}
function __fsc3010(L){
window._rcptOpen=true;
S.store.name=$("#rp-name").value.trim()||S.store.name;
S.store.phone=$("#rp-phone").value.trim();
S.store.address=$("#rp-addr").value.trim();
S.store.slogan="";
L.tc9=(ensureTicketCfg(ticketEditType));L.rcfg=(ensureReceiptCfg());
L.tc9.paper=L.tv("tk-paper")||"80";
L.tc9.font=parseInt(L.tv("tk-font"),10)||14;
L.tc9.titleFont=parseInt(L.tv("tk-title-font"),10)||20;
L.tc9.lineHeight=Math.min(2.4,Math.max(1,L.tn("tk-line-height",1.6)));
L.tc9.marginMm=Math.min(10,Math.max(0,L.tn("tk-margin",2)));
L.tc9.align=L.tv("tk-align")||"left";
L.tc9.separator=L.tv("tk-separator")||"-";
L.tc9.lang=L.tv("tk-lang")||"zh";
L.tc9.sortItems=L.tv("tk-sort")||"order";
L.tc9.fieldOrder=L.tv("tk-field-order").trim()||L.tc9.fieldOrder;
L.tc9.titleCustom=L.tv("tk-title").trim();
L.tc9.headerText=L.tv("tk-header").trim();
L.tc9.footerText=L.tv("tk-footer").trim();
L.tc9.adText=L.tv("tk-ad").trim();
L.tc9.storeAlign=L.tv("tk-store-align")||"center";
L.tc9.titleAlign=L.tv("tk-title-align")||"center";
L.tc9.titlePos=L.tv("tk-title-pos")||"afterStore";
L.tc9.storePos=L.tc9.titlePos==="top"?"afterTitle":"top";
L.tc9.qrSize=Math.min(260,Math.max(60,L.tn("tk-qr-size",118)));
L.tc9.logoSize=Math.min(160,Math.max(24,L.tn("tk-logo-size",58)));
}
function __fsc3011(L){
L.tc9.qrPos=L.tv("tk-qr-pos")||"foot";
L.tc9.printerKind=L.tv("tk-printer-kind")||"前台";
L.tc9.copies=Math.min(9,Math.max(1,parseInt(L.tv("tk-copies"),10)||1));
L.tc9.cut=L.tv("tk-cut")||"full";
L.tc9.feedLines=Math.min(10,Math.max(0,parseInt(L.tv("tk-feed"),10)||0));
L.tc9.beepTimes=Math.min(5,Math.max(0,parseInt(L.tv("tk-beep"),10)||0));
L.tc9.delaySec=Math.max(0,parseInt(L.tv("tk-delay"),10)||0);
L.tc9.station=L.tv("tk-station").trim();
L.tc9.printerId=L.tv("tk-printer-id");
L.tc9.mergeSame=L.tv("tk-merge-mode")!=="split";
L.tc9.fieldCfg=L.tc9.fieldCfg||{};
TICKET_FIELDS.forEach(function(x){
    var sz=parseInt(L.tv("tkf-size-"+x[0]),10)||0;
    var tx=L.tv("tkf-text-"+x[0]).trim();
    if(sz||tx)L.tc9.fieldCfg[x[0]]={size:sz,text:tx};
    else delete L.tc9.fieldCfg[x[0]]});
L.tc9.fieldSeq=ticketFieldSeq(L.tc9);
L.tc9.oneDishPerPaper=L.tb("tk-one-dish");
L.tc9.moveShowItems=L.tb("tk-move-items");
["boldTitle","boldAmount","hideReturned","hideGiftPrice",
    "showStore","showLogo","showPhone","showAddr","showTail","showBillNo",
    "showSeq","showTable","showPeople","showTime","showOpenedAt","showWaiter",
    "showCashier","showMember","showPoints","showBalance","showUnitPrice",
    "showQty","showAmount","showNote","showTaste","showWeight","showDiscount",
    "showCoupon","showPromo","showServiceFee","showTax","showTableware",
    "showPackFee","showDeposit","showPaid","showChange","showPayMethod",
    "showTradeNo","showInvoice","showStation","showReprintMark",
    "showQr","showBarcode","enabled","autoPrint","drawer"].forEach(function(k){
     var idMap={boldTitle:"tk-bold-title",boldAmount:"tk-bold-amount",
      hideReturned:"tk-hide-returned",
      hideGiftPrice:"tk-hide-gift-price",autoPrint:"tk-auto"};
     L.tc9[k]=L.tb(idMap[k]||("tk-"+k))});
}
function __fsc3012(L){
if(ticketEditType==="bill"){
    L.rcfg.paper=L.tc9.paper;L.rcfg.font=L.tc9.font;L.rcfg.header=L.tc9.headerText;
    L.rcfg.footer=L.tc9.footerText||"谢谢光临，欢迎再来";
    L.rcfg.showLogo=L.tc9.showLogo;L.rcfg.showQr=L.tc9.showQr;
    L.rcfg.showPhone=L.tc9.showPhone;L.rcfg.showAddr=L.tc9.showAddr;
    L.rcfg.showTail=L.tc9.showTail;L.rcfg.logoSize=L.tc9.logoSize;
    L.rcfg.qrSize=L.tc9.qrSize;L.rcfg.lineHeight=L.tc9.lineHeight;
    L.rcfg.marginMm=L.tc9.marginMm;L.rcfg.align=L.tc9.align;L.rcfg.adText=L.tc9.adText}
if(!S.sysBrand)S.sysBrand={name:"点食成金",sub:"收银点餐系统"};
if(!brandLocked()&&$("#rp-maint"))S.sysBrand.maint=$("#rp-maint").value.trim();
if(L.act==="receipt-save"){
    log("单据编辑",ticketLabel(ticketEditType)+" · "+L.tc9.paper+"mm · "+L.tc9.font+"px · "+L.tc9.copies+"份");
    save();render();toast(ticketLabel(ticketEditType)+"参数已保存，右边预览就是打印效果")}
   else{
    showModal("<h2>"+ticketLabel(ticketEditType)+"预览</h2>"
     +receiptHtml(ticketSampleText(ticketEditType),ticketEditType)
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn teal" data-act="ticket-test-print">测试打印这张单</button></div>');renderQrs()}
return null
}
function __fsh3008(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3009,__fsc3010,__fsc3011,__fsc3012];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3014(L){
S.ticketCfg=S.ticketCfg||{};
S.ticketCfg[ticketEditType]=ticketDef(ticketEditType);
if(ticketEditType==="bill")S.receiptCfg=Object.assign({},RECEIPT_DEF);
log("单据恢复默认",ticketLabel(ticketEditType));
save();
render();
toast(ticketLabel(ticketEditType)+"已恢复默认参数");
return null
}
function __fsh3013(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3014];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleReceiptDevAct=Object.create(null);
__T_handleReceiptDevAct["scale-auto"]=function(Lup,act,el,id,ctx,t,e){return __fsh2978(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["scale-zero"]=function(Lup,act,el,id,ctx,t,e){return __fsh2980(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["weigh-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2982(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["scale-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2984(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["scale-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh2986(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["scale-test-zero"]=function(Lup,act,el,id,ctx,t,e){return __fsh2988(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["drawer-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh2990(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["sound-record"]=function(Lup,act,el,id,ctx,t,e){return __fsh2992(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReceiptDevAct["sound-record-stop"]=function(Lup,act,el,id,ctx,t,e){return __fsh2994(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["sound-clear-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh2996(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["sound-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2998(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["sound-test-click"]=function(Lup,act,el,id,ctx,t,e){return __fsh3000(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["ticket-field-down"]=function(Lup,act,el,id,ctx,t,e){return __fsh3002(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["ticket-tab"]=function(Lup,act,el,id,ctx,t,e){return __fsh3004(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["ticket-test-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3006(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["receipt-preview"]=function(Lup,act,el,id,ctx,t,e){return __fsh3008(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReceiptDevAct["receipt-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh3013(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReceiptDevAct["sound-test-dish"]=__T_handleReceiptDevAct["sound-test-click"];__T_handleReceiptDevAct["sound-test-pay"]=__T_handleReceiptDevAct["sound-test-click"];__T_handleReceiptDevAct["ticket-field-up"]=__T_handleReceiptDevAct["ticket-field-down"];__T_handleReceiptDevAct["receipt-save"]=__T_handleReceiptDevAct["receipt-preview"];
function handleReceiptDevAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleReceiptDevAct,L.act)?__T_handleReceiptDevAct[L.act]:__T_handleReceiptDevAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
