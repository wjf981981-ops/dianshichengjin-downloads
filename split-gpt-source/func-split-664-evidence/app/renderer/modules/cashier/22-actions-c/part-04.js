/* split-deep2: modules/cashier/22-actions-c.js 第1779-2465行 (part 4/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：系统维护模块动作（原 switch 内分支原样搬出） */
function __fsc3287(L){
showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">维</div>'
    +"<h2>平台维护进入</h2>"
    +'<p class="logout-sub">罗夏从总账号后台生成一次性维护票据后，在这里验票进入指定商户。'
    +'限时自动退出，每次进入记操作日志，商户端可见。没有票据进不去。</p>'
    +'<label class="f" style="text-align:left"><span>商户ID</span>'
    +'<input id="maint-mid" inputmode="numeric" placeholder="要维护的商户ID" aria-label="维护商户ID"></label>'
    +'<label class="f" style="text-align:left"><span>维护票据码</span>'
    +'<input id="maint-ticket" placeholder="总账号后台生成的一次性票据码" aria-label="维护票据码"></label>'
    +'<div class="logout-actions"><button class="btn big" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="maint-verify">验票进入维护</button></div></div>');
return null
}
function __fsh3286(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3287];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3292(L){
L.st=((L.d&&L.d.store)||{});
L.target=(S.storeAccounts.filter(function(x){
     return String(x.merchantId)===String(L.st.merchant_id||L.__up.__up.mmid)
      &&(!L.st.account||x.account===L.st.account)})[0]);
if(!L.target){toast("票据对应的商户不在本机，不能进入");return {__r:1,v:undefined}}
L.exp=(Date.parse(L.d.expires_at||"")||(Date.now()+30*60000));
L.exp=Math.min(L.exp,Date.now()+60*60000);
if(L.exp<=Date.now()){toast("维护票据已过期，请在总账号后台重新生成");return {__r:1,v:undefined}}
L.operator=(L.d.operator||"罗夏");
setMaintSession({merchantId:String(L.target.merchantId),account:L.target.account,
     operator:L.operator,enteredAt:Date.now(),expiresAt:L.exp,
     ticketId:L.d.ticket_id||""});
S.currentStoreId=L.target.id;
log("平台维护进入",L.operator+"（平台总账号）验票进入 "+L.target.storeName
     +" 商户ID "+L.target.merchantId+"，限时 "+maintMinutesLeft()+" 分钟，商户可见");
opLog(L.operator,"平台总账号","登录","—",0,
     "平台维护进入 "+L.target.storeName+" 商户ID "+L.target.merchantId+"，限时自动退出");
}
function __fsc3293(L){
cloudReq("/api/maintenance/log",{method:"POST",auth:false,
     body:{merchant_id:String(L.target.merchantId),ticket_id:L.d.ticket_id||"",
      action:"enter",device_id:cloudDeviceId()}}).catch(function(){});
closeModal();
view="home";
flushSave();
render();
viewTop();
toast("平台维护中 · "+L.target.storeName+" · 剩余 "+maintMinutesLeft()+" 分钟")
}
function __fsd3291(Lup,__this,__args,d){var L={__up:Lup,__this:__this,__args:__args};L.d=d;var __hs=[__fsc3292,__fsc3293];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp3290(L){return (function (d){return __fsd3291(L,this,arguments,d)})}
function __fsp3289(L){return ((cloudReq("/api/maintenance/verify",{method:"POST",auth:false,
    body:{merchant_id:L.mmid,ticket:L.mticket,device_id:cloudDeviceId()}})).then(__fsp3290(L)))}
function __fsp3294(L){return (function(e){toast("维护票据验证失败："+(e&&e.message?e.message:"票据无效或已过期"))})}
function __fsc3295(L){
L.mmid=(String((($("#maint-mid")||{}).value)||"").trim());L.mticket=(String((($("#maint-ticket")||{}).value)||"").trim());
if(!L.mmid||!L.mticket){toast("填商户ID和维护票据码");return null}
if(L.mmid===TEST_MERCHANT_ID){toast("测试店不用维护票据，直接用测试账号登录");return null}
toast("正在云端验票…");
void(__fsp3289(L).catch(__fsp3294(L)));
return null
}
function __fsh3288(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3295];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3297(L){
L.me=(merchantLoggedStore());
log("平台维护退出",(maintSession&&maintSession.operator||"罗夏")+" 退出维护"
    +(L.me?" · "+L.me.storeName+" 商户ID "+L.me.merchantId:""));
opLog(maintSession&&maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护退出，商户可见");
cloudReq("/api/maintenance/log",{method:"POST",auth:false,
    body:{merchant_id:maintSession?String(maintSession.merchantId):"",
     ticket_id:maintSession?maintSession.ticketId||"":"",action:"exit",
     device_id:cloudDeviceId()}}).catch(function(){});
setMaintSession(null);
setMerchantSession(null);
closeModal();
view="home";
render();
toast("已退出平台维护");
return null
}
function __fsh3296(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3297];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3299(L){
forgetRememberedLogin();
loginSetup=null;
loginErr="";
render();
toast("已清除记住的账号密码，下次需重新输入");
return null
}
function __fsh3298(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3299];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3301(L){
loginProfileModal();
return null
}
function __fsh3300(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3301];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3303(L){
if(!S.theme)S.theme={};
L._fs=(Math.min(28,Math.max(12,(parseInt(S.theme.dishFont,10)||17)+(parseInt(L.el.getAttribute("data-v"),10)||0))));
S.theme.dishFont=L._fs;
applyTheme();
save();
L._r2=(document.getElementById("dish-font-range"));L._n2=(document.getElementById("dish-font-num"));
if(L._r2)L._r2.value=L._fs;
if(L._n2)L._n2.value=L._fs;
toast("菜单卡字号 "+L._fs);
return null
}
function __fsh3302(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3303];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3305(L){
enterFullscreen(true);
return null
}
function __fsh3304(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3305];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3307(L){
window.chrome.webview.postMessage({type:"minimize",action:"minimize"});
L.minimized=true
}
function __fsc3311(L){
window.electronAPI.minimize();
L.minimized=true
}
function __fsc3315(L){
if(window.api&&window.api.minimize){window.api.minimize();L.minimized=true}
    else if(typeof window.appMinimize==="function"){window.appMinimize();L.minimized=true}
    else if(window.pywebview&&window.pywebview.api&&window.pywebview.api.minimize){
     window.pywebview.api.minimize();L.minimized=true}
    else if(window.__TAURI__&&window.__TAURI__.window&&window.__TAURI__.window.appWindow){
     window.__TAURI__.window.appWindow.minimize();L.minimized=true}
    else if(window.nw&&window.nw.Window){window.nw.Window.get().minimize();L.minimized=true}
}
function __fsc3319(L){
if(window.electronAPI&&window.electronAPI.minimize){var __fshs3313=[__fsc3311],__fso3312=null;for(var __fsi3314=0;__fsi3314<__fshs3313.length;__fsi3314++){__fso3312=__fshs3313[__fsi3314](L);if(__fso3312)break}if(__fso3312){if(__fso3312.__r)return __fso3312;}}else{var __fshs3317=[__fsc3315],__fso3316=null;for(var __fsi3318=0;__fsi3318<__fshs3317.length;__fsi3318++){__fso3316=__fshs3317[__fsi3318](L);if(__fso3316)break}if(__fso3316){if(__fso3316.__r)return __fso3316;}}
}
function __fsc3323(L){
if(window.chrome&&window.chrome.webview&&window.chrome.webview.postMessage){var __fshs3309=[__fsc3307],__fso3308=null;for(var __fsi3310=0;__fsi3310<__fshs3309.length;__fsi3310++){__fso3308=__fshs3309[__fsi3310](L);if(__fso3308)break}if(__fso3308){if(__fso3308.__r)return __fso3308;}}else{var __fshs3321=[__fsc3319],__fso3320=null;for(var __fsi3322=0;__fsi3322<__fshs3321.length;__fsi3322++){__fso3320=__fshs3321[__fsi3322](L);if(__fso3320)break}if(__fso3320){if(__fso3320.__r)return __fso3320;}}
}
function __fsc3331(L){
L.minimized=(false);
try{var __fshs3325=[__fsc3323],__fso3324=null;for(var __fsi3326=0;__fsi3326<__fshs3325.length;__fsi3326++){__fso3324=__fshs3325[__fsi3326](L);if(__fso3324)break}if(__fso3324){if(__fso3324.__r)return __fso3324;}}catch(__fse3327){L.eMin=__fse3327;var __fshs3329=[],__fso3328=null;for(var __fsi3330=0;__fsi3330<__fshs3329.length;__fsi3330++){__fso3328=__fshs3329[__fsi3330](L);if(__fso3328)break}if(__fso3328){if(__fso3328.__r)return __fso3328;}}
if(!L.minimized){
    /* 网页版没有窗口可最小化：收起悬浮小助手和引导，不挡界面，再点顶栏小助手恢复 */
    guideEnd(false);
    document.body.classList.add("fab-min");
    toast("已收起悬浮小助手，不挡界面；点顶栏「小助手」恢复")}
return null
}
function __fsh3306(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3331];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3333(L){
showQuitConfirmModal();
return null
}
function __fsh3332(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3333];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3335(L){
(async function(){
    var _quitSaved=false;
    try{_quitSaved=typeof flushSaveDone==="function"?await flushSaveDone():flushSave()}catch(e){}
    if(!_quitSaved){showSaveFailQuitModal();return}
    var quitDone=false;
    try{
     if(window.dscjWindow&&window.dscjWindow.quitConfirmed){window.dscjWindow.quitConfirmed();quitDone=true}
     else if(window.electronAPI&&window.electronAPI.quitConfirmed){window.electronAPI.quitConfirmed();quitDone=true}
     else if(window.nw&&window.nw.App){window.nw.App.quit();quitDone=true}
    }catch(eQuit){}
    if(!quitDone){closeModal();try{window.close()}catch(eClose){}
     toast("网页版请直接关闭浏览器标签页")}
   })();
return null
}
function __fsh3334(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3335];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3337(L){
L.quitDone2=(false);
try{
    if(window.dscjWindow&&window.dscjWindow.quitForce){window.dscjWindow.quitForce();L.quitDone2=true}
    else if(window.dscjWindow&&window.dscjWindow.quitConfirmed){window.dscjWindow.quitConfirmed();L.quitDone2=true}
    else if(window.electronAPI&&window.electronAPI.quitConfirmed){window.electronAPI.quitConfirmed();L.quitDone2=true}
   }catch(eQuit){}
if(!L.quitDone2){closeModal();toast("网页版请直接关闭浏览器标签页")}
return null
}
function __fsh3336(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3337];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3339(L){
L.vv=(L.el.getAttribute("data-v"));
verClose();
if(bizVersion()==="dine"&&L.vv!=="biz"){toast("快餐版未开启");return null}
view=L.vv;
curTable=null;
render();
viewTop();
return null
}
function __fsh3338(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3339];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3341(L){
L.vw=($("#verPanelWrap"));
if(L.vw.classList.contains("show"))verClose();
   else{_verFrom=L.el.getAttribute("data-from")||"login";
    $("#verPanel").innerHTML=verPanelHtml();L.vw.classList.add("show")}
return null
}
function __fsh3340(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3341];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3343(L){
verClose();
return null
}
function __fsh3342(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3343];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3345(L){
L._vf=(L.el.getAttribute("data-from")||"login");
requestVerMode(L.el.getAttribute("data-v"),
    L._vf==="settings"||L._vf==="login"||!merchantLoggedStore(),
    L._vf==="login"?"登录页":L._vf==="settings"?"系统设置":"系统内");
return null
}
function __fsh3344(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3345];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3347(L){
L._mp=(_modePending);
_modePending=null;
closeModal();
if(L._mp&&L._mp.wizardStep!=null)wizardModal(0);
toast("已取消，业态不变");
return null
}
function __fsh3346(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3347];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3349(L){
L._mc=(_modePending);
_modePending=null;
closeModal();
if(L._mc){applyVerMode(L._mc.name,L._mc.stay,L._mc.source,L._mc.goHome);
    if(L._mc.wizardStep!=null)wizardModal(L._mc.wizardStep)}
return null
}
function __fsh3348(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3349];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3351(L){
if(!S.settings)S.settings={};
S.settings.liteMode=L.el.getAttribute("data-v")==="1";
save();
view="home";
render();
toast(S.settings.liteMode?"已切超轻版":"已切标准版");
return null
}
function __fsh3350(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3351];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3353(L){
L.f=(L.el.getAttribute("data-v"));
if(S.store.modeChosen&&S.store.mode!==L.f)
       requestVerMode(L.f,true,"系统设置·超轻版业态",true);
      else{S.settings.liteFormat=L.f;applyVerMode(L.f,true,"系统设置·超轻版业态",true)}
return null
}
function __fsh3352(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3353];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3355(L){
L.pe=(window._dangerPending);
window._dangerPending=null;
closeModal();
if(L.pe){L.pe._confirmed=true;L.pe.click()}
return null
}
function __fsh3354(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3355];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3357(L){
pendingLink=null;
closeModal();
return null
}
function __fsh3356(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3357];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3359(L){
serviceModal();
return null
}
function __fsh3358(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3359];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3361(L){
hqContactModal();
return null
}
function __fsh3360(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3361];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3363(L){
L.hc=(hqContact());L.hv=(L.el.getAttribute("data-v")==="wechat"?L.hc.wechat:L.hc.phone);
if(L.hv)hqCopy(L.hv,L.el.getAttribute("data-v")==="wechat"?"微信号已复制":"电话已复制");
return null
}
function __fsh3362(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3363];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3365(L){
if(brandLocked()){toast("已锁定，管理员登录后才能改");return null}
ensureHqContact();
S.sysBrand.hqQr="";
save();
render();
toast("总部二维码已去掉");
return null
}
function __fsh3364(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3365];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3367(L){
L.lg=(currentGroup());
if(L.lg)opLog(L.lg.name,"集团账号","退出","—",0,"退出集团账号");
S.account={role:"merchant",groupId:""};
closeModal();
if(view==="group")view="home";
render();
toast("已退出集团账号");
return null
}
function __fsh3366(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3367];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3369(L){
langMenuOpen=!langMenuOpen;
renderLangBar();
return null
}
function __fsh3368(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3369];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3371(L){
langMenuOpen=false;
S.uiLang=L.el.getAttribute("data-v")||"zh";
ensureHabits().prepay=(S.uiLang==="ko"||S.uiLang==="ja");
save();
restoreUiLang();
render();
applyUiLang();
toast({zh:"已切换简体中文",tw:"已切換繁體中文",en:"Language: English",
    ja:"日本語に切り替えました",ko:"한국어로 전환했습니다"}[S.uiLang]);
return null
}
function __fsh3370(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3371];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3373(L){
L._acc=(merchantLoggedStore());
if(!L._acc){toast("先登录商户账号再改密码");return null}
L._old=($("#pw-old").value);L._new=($("#pw-new").value);L._new2=($("#pw-new2").value);
if(L._acc.passHash&&!merchantPassVerify(String(L._acc.merchantId),L._old,L._acc.passHash)){
    toast("原密码不对");return null}
if(L._new.length<6){toast("新密码至少 6 位");return null}
if(L._new!==L._new2){toast("两次新密码不一样");return null}
L._acc.passHash=merchantPassHash(String(L._acc.merchantId),L._new);
log("修改登录密码",L._acc.storeName);
save();
render();
toast("登录密码已修改，下次登录用新密码");
return null
}
function __fsh3372(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3373];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3375(L){
L.segCfg=({
    brand:$("#seg-brand").value,proto:$("#seg-proto").value,
    ip:$("#seg-ip").value.trim(),
    port:parseInt($("#seg-port").value,10)||80,
    user:$("#seg-user").value.trim(),pass:$("#seg-pass").value,
    lan:$("#seg-lan").value.trim()||"lan1",
    dns1:$("#seg-dns1").value.trim(),dns2:$("#seg-dns2").value.trim()});
if(!ipParts(L.segCfg.ip)){toast("路由器 IP 填得不对，如 192.168.1.1");return null}
if(L.segCfg.brand!=="其它"&&(!L.segCfg.user||!L.segCfg.pass)){
    toast("填路由器管理员账号和密码再一键划分");return null}
if((L.segCfg.dns1&&!ipParts(L.segCfg.dns1))
    ||(L.segCfg.dns2&&!ipParts(L.segCfg.dns2))){
    toast("DNS 填得不对，如 223.5.5.5");return null}
L.rc=(routerCfg());
L.rc.brand=L.segCfg.brand;
L.rc.proto=L.segCfg.proto;
L.rc.ip=L.segCfg.ip;
L.rc.port=L.segCfg.port;
L.rc.user=L.segCfg.user;
L.rc.lan=L.segCfg.lan;
save();
window._segPending=L.segCfg;
showModal("<h2>一键自动划分网段</h2>"
    +'<p>向 <b>'+esc(L.segCfg.brand)+" "+esc(L.segCfg.ip)+":"+L.segCfg.port
    +'</b> 下发：VLAN10 店面 192.168.10.0/24、VLAN20 客人 192.168.20.0/24、'
    +'VLAN30 监控 192.168.30.0/24，各带 DHCP/DNS，客人隔离禁访店面和监控。</p>'
    +'<p class="muted">下发后店面网段变成 192.168.10 段，收银机、打印机、摄像头'
    +'的固定 IP 要改到新网段或改自动获取；划分中可能短暂断网，避开营业高峰。'
    +'只有路由器返回成功并验证到三个 VLAN 才算成功，失败会明说原因。</p>'
    +'<div class="foot"><button class="btn big" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="seg-confirm">开始一键划分</button>'
    +"</div>");
return null
}
function __fsh3374(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3375];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3377(L){
L.pending=(window._segPending);
window._segPending=null;
closeModal();
if(L.pending)segRun(L.pending);
return null
}
function __fsh3376(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3377];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3379(L){
L.scriptEl=($("#seg-script"));
L.brandNow=($("#seg-brand")?$("#seg-brand").value:routerCfg().brand);
L.text=(segScript(L.brandNow));
if(L.scriptEl)L.scriptEl.value=L.text;
if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(L.text).then(
     function(){toast("下发脚本 / 手动步骤已复制")},
     function(){if(L.scriptEl){L.scriptEl.select()}toast("已选中，手动复制")});
   else{if(L.scriptEl)L.scriptEl.select();toast("已选中，手动复制")}
return null
}
function __fsh3378(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3379];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3381(L){
if(!S.theme)S.theme={};
S.theme.fontsize=16.5;
applyTheme();
save();
render();
toast("界面字号已恢复默认");
return null
}
function __fsh3380(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3381];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3383(L){
openUpgradeModal();
return null
}
function __fsh3382(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3383];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3385(L){
checkUpgrade(null);
return null
}
function __fsh3384(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3385];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3387(L){
L.iu=("https://dianshichengjin-downloads.pages.dev/");
if(window.dscjTools&&dscjTools.openExternal)dscjTools.openExternal(L.iu);else window.open(L.iu,"_blank");
return null
}
function __fsh3386(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3387];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3389(L){
L.ic=("https://dianshichengjin-downloads.pages.dev/");
if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(L.ic).then(function(){toast("已复制："+L.ic)},
    function(){toast(L.ic)});else toast(L.ic);
return null
}
function __fsh3388(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3389];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3391(L){
startUpgradeNow();
return null
}
function __fsh3390(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3391];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3393(L){
cancelUpgrade();
return null
}
function __fsh3392(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3393];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3395(L){
if(!(window.dscjDb&&window.dscjDb.cleanupImages)){
    toast("清理图片只在电脑版程序可用");return null}
if(!confirm("清理没用的图片？只删7天前存下、现在没被任何地方引用的图片，在用的不动。"))return null
toast("正在清理没用的图片…");
window.dscjDb.cleanupImages(7).then(function(r){
    if(r&&r.ok){toast("已清理 "+r.removed+" 张没用的图片，释放 "
      +dbFmtSize(r.bytes)+"；在用图片 "+r.referenced+" 张保留");dbInfoFill()}
    else toast(r&&r.error==="ipc_not_allowed"?"只有老板/店长能清理图片"
      :"清理失败："+((r&&r.error)||"未知原因"))})
   .catch(function(){toast("清理失败")});
return null
}
function __fsh3394(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3395];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3397(L){
L._bd=(new Date());
download(S.store.name+"-备份-不含会员-"+L._bd.getFullYear()+String(L._bd.getMonth()+1).padStart(2,"0")
    +String(L._bd.getDate()).padStart(2,"0")+"-"+String(L._bd.getHours()).padStart(2,"0")
    +String(L._bd.getMinutes()).padStart(2,"0")+".json",
    JSON.stringify(backupPayload("full"),null,2),"application/json");
toast(window._lastBackupMissingImages
    ?"备份已导出（不含会员），但有"+window._lastBackupMissingImages+"张图片本机缺失没带上，换电脑后这些图会缺"
    :"备份已导出（不含会员，含图片），换电脑时在新电脑登录页导入这个文件");
return null
}
function __fsh3396(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3397];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3399(L){
L.bm1=(ensureBackupMail());
L.bm1.email=($("#bm-email").value||"").trim();
L.bm1.freq=$("#bm-freq").value;
L.bm1.weekday=parseInt($("#bm-weekday").value,10);
L.bm1.time=$("#bm-time").value||"23:30";
L.bm1.method=$("#bm-method").value;
L.bm1.apiUrl=($("#bm-api").value||"").trim();
if(L.bm1.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(L.bm1.email)){
    toast("客户邮箱格式不对");return null}
save();
render();
toast("邮箱备份设置已保存");
return null
}
function __fsh3398(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3399];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3401(L){
showModal('<h2>管理员开通邮箱备份</h2>'
    +'<p>开通后按设定周期定时把备份文件发送到客户邮箱，会员数据不备份。</p>'
    +'<label class="f"><span>管理员姓名</span><input id="bm-admin" aria-label="管理员姓名" placeholder="管理员姓名"></label>'
    +'<label class="f"><span>客户邮箱</span><input id="bm-open-email" type="email" aria-label="客户邮箱" value="'
    +esc(ensureBackupMail().email||"")+'" placeholder="客户邮箱"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="backup-mail-open-do">确认开通</button></div>');
return null
}
function __fsh3400(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3401];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3403(L){
L.bm2=(ensureBackupMail());
L.adminName=(($("#bm-admin").value||"").trim());
L.openEmail=(($("#bm-open-email").value||"").trim());
if(!L.adminName){toast("填管理员姓名");return null}
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(L.openEmail)){
    toast("客户邮箱格式不对");return null}
L.bm2.enabled=true;
L.bm2.email=L.openEmail;
L.bm2.openedBy=L.adminName;
L.bm2.openedAt=localToday()+" "+nowT();
log("邮箱备份开通","管理员 "+L.adminName+" 开通 → "+L.openEmail);
closeModal();
save();
render();
toast("邮箱定时备份已开通");
return null
}
function __fsh3402(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3403];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3405(L){
showModal('<h2>管理员关闭邮箱备份？</h2>'
    +'<p>关闭后不再定时发送备份到客户邮箱。</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger" data-act="backup-mail-close-do">确认关闭</button></div>');
return null
}
function __fsh3404(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3405];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3407(L){
L.bm3=(ensureBackupMail());
L.bm3.enabled=false;
log("邮箱备份关闭","管理员关闭");
closeModal();
save();
render();
toast("邮箱定时备份已关闭");
return null
}
function __fsh3406(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3407];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3409(L){
sendBackupMail(true);
return null
}
function __fsh3408(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3409];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3411(L){
L._lx=(merchantLoggedStore()||currentStore());
if(!L._lx){toast("先登录商户账号");return null}
L._from=(L.el.getAttribute("data-from")||"lic-sys");
L._code=((($("#"+L._from+"-code")||{}).value||"").trim());
if(!L._code){toast("先输入授权码");return null}
L._lv=(licVerify(L._code,L._lx.merchantId));
if(!L._lv.ok){log("授权激活失败",L._lx.storeName+" "+L._lv.reason);save();
    toast(L._lv.reason);return null}
L._lx.license=L._code;
L._lx.licRequired=true;
L._lx.expire=L._lv.exp;
L._lx.autoDisabledFor="";
L._lx.remindLoggedFor="";
if(L._lx.status==="disabled"&&!L._lx.disableAt)L._lx.status="active";
log("离线授权激活",L._lx.storeName+" 商户号 "+L._lx.merchantId+" 到期 "+L._lv.exp
    +(L._lv.grace?" 宽限"+L._lv.grace+"天":""));
save();
render();
toast(licToday()>=licAddDays(L._lv.exp,1+L._lv.grace)
    ?"授权码已保存，但已过到期日，请联系服务商续费"
    :"授权激活成功 · 到期 "+L._lv.exp);
return null
}
function __fsh3410(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3411];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3415(L){
if(!L._savedOk){render();toast("导入数据未保存成功，按顶部横幅处理后再营业");return {__r:1,v:undefined}}
L._sess=(null);
try{L._sess=JSON.parse(sessionStorage.getItem("dscj_merchant_session")||"null")}catch(e){}
L._still=(L._sess&&(S.storeAccounts||[]).some(function(a){
     return String(a.merchantId)===String(L._sess.merchantId)&&a.account===L._sess.account}));
if(!L._still){try{sessionStorage.removeItem("dscj_merchant_session")}catch(e){}
     merchantSession=null;view="home"}
render();
L._rp=(window._lastImportReport||{});
}
function __fsc3416(L){
showModal('<h2>备份导入恢复报告</h2><div id="import-report" style="line-height:2">'
     +(L._still?"备份导入成功":"备份导入成功，用商户ID、账号登录（新电脑首次登录自设密码）")+"<br>"
     +'<span style="color:#c93b32;font-weight:900">会员恢复 0 人（JSON备份不支持恢复会员）</span>，本机保留 '
     +(L._rp.membersKept||0)+" 人，余额积分不动<br>"
     +"菜品 "+(L._rp.dishes||0)+" 道 · 桌台 "+(L._rp.tables||0)+" 桌 · 账单 "+(L._rp.bills||0)+" 单<br>"
     +"图片带入 "+(L._rp.imagesApplied||0)+" 张"
     +(L._rp.missingImages?"，缺 "+L._rp.missingImages+" 张":"")
     +"<br>新电脑会员为空时，请在会员模块另行导入会员。</div>"
     +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')
}
function __fsd3414(Lup,__this,__args,_savedOk){var L={__up:Lup,__this:__this,__args:__args};L._savedOk=_savedOk;var __hs=[__fsc3415,__fsc3416];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp3413(L){return (function (_savedOk){return __fsd3414(L,this,arguments,_savedOk)})}
function __fsc3417(L){
L._pd=(window._pendingImport);
if(!L._pd){closeModal();return null}
L._accts=((S.storeAccounts||[]).filter(function(a){return a.passHash&&a.passHash!=="server-verified"}));
if(L._accts.length){
    L.__up._pw=(($("#backup-import-pw")||{}).value||"");
    if(!L._accts.some(function(a){return merchantPassVerify(String(a.merchantId),L.__up._pw,a.passHash)})){
     toast("本机商户登录密码不对，已拦截导入覆盖");return null}}
   else if(!(($("#backup-import-confirm")||{}).checked)){
    toast("先勾选确认覆盖本机数据");return null}
if(backupChecksumState(L._pd)==="missing"){
    if(!(($("#backup-import-nock")||{}).checked)){
     toast("先勾选确认旧备份无校验和的风险");return null}
    L._pd._noChecksumConfirmed=true}
}
function __fsc3418(L){
if(!(($("#backup-import-nomember")||{}).checked)){
    toast("先勾选确认：JSON备份不恢复会员，恢复0人");return null}
window._pendingImport=null;
if(!applyImportedBackup(L._pd)){closeModal();
    toast(window._lastImportError==="checksum"
     ?"备份文件校验失败：文件被改过或已损坏，已拒绝导入，本机数据没动"
     :"备份文件不对，导入失败");return null}
curTable=null;
closeModal();
void((flushSaveDone()).then(__fsp3413(L)));
return null
}
function __fsh3412(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3417,__fsc3418];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleSystemAct=Object.create(null);
__T_handleSystemAct["maint-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3286(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["maint-verify"]=function(Lup,act,el,id,ctx,t,e){return __fsh3288(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["maint-exit"]=function(Lup,act,el,id,ctx,t,e){return __fsh3296(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["remember-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3298(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["login-profile"]=function(Lup,act,el,id,ctx,t,e){return __fsh3300(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["font-size-step"]=function(Lup,act,el,id,ctx,t,e){return __fsh3302(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["app-fullscreen"]=function(Lup,act,el,id,ctx,t,e){return __fsh3304(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["app-minimize"]=function(Lup,act,el,id,ctx,t,e){return __fsh3306(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleSystemAct["app-quit"]=function(Lup,act,el,id,ctx,t,e){return __fsh3332(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["app-quit-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh3334(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["app-quit-force"]=function(Lup,act,el,id,ctx,t,e){return __fsh3336(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["ver"]=function(Lup,act,el,id,ctx,t,e){return __fsh3338(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["ver-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3340(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["ver-close"]=function(Lup,act,el,id,ctx,t,e){return __fsh3342(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["ver-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh3344(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["mode-change-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3346(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleSystemAct["mode-change-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh3348(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["lite-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh3350(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["lite-format"]=function(Lup,act,el,id,ctx,t,e){return __fsh3352(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["danger-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh3354(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["close"]=function(Lup,act,el,id,ctx,t,e){return __fsh3356(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["service"]=function(Lup,act,el,id,ctx,t,e){return __fsh3358(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["hq-contact"]=function(Lup,act,el,id,ctx,t,e){return __fsh3360(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["hq-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh3362(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleSystemAct["hq-qr-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3364(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["account-logout"]=function(Lup,act,el,id,ctx,t,e){return __fsh3366(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["lang-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3368(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["ui-lang"]=function(Lup,act,el,id,ctx,t,e){return __fsh3370(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["pw-change"]=function(Lup,act,el,id,ctx,t,e){return __fsh3372(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["seg-run"]=function(Lup,act,el,id,ctx,t,e){return __fsh3374(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["seg-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh3376(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["seg-copy-script"]=function(Lup,act,el,id,ctx,t,e){return __fsh3378(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleSystemAct["ui-font-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh3380(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["upgrade-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3382(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["upgrade-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh3384(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["upgrade-install-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3386(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["upgrade-install-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh3388(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["upgrade-now"]=function(Lup,act,el,id,ctx,t,e){return __fsh3390(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["upgrade-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3392(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["db-cleanup-images"]=function(Lup,act,el,id,ctx,t,e){return __fsh3394(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleSystemAct["backup-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3396(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["backup-mail-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3398(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["backup-mail-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3400(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["backup-mail-open-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3402(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["backup-mail-close"]=function(Lup,act,el,id,ctx,t,e){return __fsh3404(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["backup-mail-close-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3406(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["backup-mail-send"]=function(Lup,act,el,id,ctx,t,e){return __fsh3408(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleSystemAct["lic-activate"]=function(Lup,act,el,id,ctx,t,e){return __fsh3410(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleSystemAct["backup-import-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3412(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleSystemAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleSystemAct,L.act)?__T_handleSystemAct[L.act]:__T_handleSystemAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：报表数据模块动作（原 switch 内分支原样搬出） */
function __fsc3170(L){
if(!S.theme)S.theme={};
S.theme.today={show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322};
S.theme.userColor20261219=1;
S.theme.beigeFix20261219v2=1;
save();
render();
toast("今日营业数据已恢复默认");
return null
}
function __fsh3169(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3170];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3172(L){
L.drm=(L.el.getAttribute("data-v"));
dataRangeMode=L.drm;
L._now=(new Date());
dataRange=L.drm==="month"?parseInt(localToday().slice(8),10)
    :L.drm==="week"?((L._now.getDay()+6)%7)+1
    :L.drm==="year"?Math.floor((L._now-new Date(L._now.getFullYear(),0,1))/86400000)+1
    :L.drm==="all"?3650:parseInt(L.drm,10)||1;
render();
toast("已按"+repRangeLabel()+"统计");
return null
}
function __fsh3171(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3172];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3174(L){
dataPayF=($("#data-pay-f")||{}).value||"";
dataCtxF=($("#data-ctx-f")||{}).value||"";
render();
toast("报表已按筛选统计");
return null
}
function __fsh3173(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3174];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3176(L){
dataPayF="";
dataCtxF="";
render();
return null
}
function __fsh3175(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3176];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3178(L){
L.df=(($("#data-from")||{}).value||"");L.dt=(($("#data-to")||{}).value||"");
if(!L.df||!L.dt){toast("先选开始和结束日期");return null}
if(L.dt<L.df){L.__up.tmp=(L.df);L.df=L.dt;L.dt=L.__up.tmp}
dataFrom=L.df;
dataTo=L.dt;
dataRangeMode="custom";
render();
toast("已按 "+L.df+" 至 "+L.dt+" 查询");
return null
}
function __fsh3177(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3178];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3180(L){
L.dr=(window._dataReport);
if(!L.dr){toast("先打开营业报表再导出");return null}
L.rrows=([["营业报表",L.dr.label],["实收营业额",Math.round(L.dr.rev*100)/100],
    ["挂账应收（不计实收）",Math.round((L.dr.creditOwed||0)*100)/100],
    ["订单",L.dr.orders],["客单价",Math.round(L.dr.avg*100)/100],
    ["日报明细","订单","实收营业额","挂账应收","客单价","优惠让利","退单"]]);
L.dr.dayRows.forEach(function(d){L.rrows.push([d.date,d.n,
    Math.round(d.rev*100)/100,Math.round((d.credit||0)*100)/100,
    Math.round((d.n?d.rev/d.n:0)*100)/100,
    Math.round(d.disc*100)/100,d.vn])});
L.rrows.push(["月报汇总","订单","营业额","客单价","退单"]);
L.dr.monthRows.forEach(function(m){L.rrows.push([m.month,m.n,
    Math.round(m.rev*100)/100,Math.round((m.n?m.rev/m.n:0)*100)/100,m.vn])});
L.rrows.push(["支付汇总","笔数","金额","退款笔数","退款金额","退单","退单金额"]);
Object.keys(L.dr.payMap).forEach(function(k){var p=L.dr.payMap[k],
    rf=L.dr.refundMap[k]||{n:0,amt:0},vd=L.dr.voidMap[k]||{n:0,amt:0};
    L.rrows.push([k,p.n,Math.round(p.amt*100)/100,rf.n,
     Math.round(rf.amt*100)/100,vd.n,Math.round(vd.amt*100)/100])});
L.rrows.push(["折扣与让利","金额"]);
L.dr.discRows.forEach(function(r){L.rrows.push([r[0],
    typeof r[1]==="number"?Math.round(r[1]*100)/100:r[1]])});
L.rrows.push(["销售排行","分类","销量","销售额","成本","毛利率%"]);
L.dr.dishes.forEach(function(d){L.rrows.push([d.name,d.cat,d.qty,
    Math.round(d.rev*100)/100,Math.round(d.cost*100)/100,d.margin.toFixed(1)])});
L.rrows.push(["分类销售","销量","销售额"]);
L.dr.cats.forEach(function(c){L.rrows.push([c.name,c.qty,
    Math.round(c.rev*100)/100])});
L.rrows.push(["退菜份数",L.dr.retN],["退菜金额",Math.round(L.dr.retAmt*100)/100],
    ["赠菜份数",L.dr.giftN],["赠菜金额",Math.round(L.dr.giftAmt*100)/100],
    ["分时营业额","订单","金额"]);
Object.keys(L.dr.hourMap).sort().forEach(function(hh){
    L.rrows.push([hh+":00",L.dr.hourMap[hh].n,
     Math.round(L.dr.hourMap[hh].amt*100)/100])});
L.rrows.push(["财务利润"],["实收营业额",Math.round(L.dr.rev*100)/100],
    ["菜品原价合计",Math.round(L.dr.itemRev*100)/100],
    ["食材成本",Math.round(L.dr.itemCost*100)/100],
    ["毛利",Math.round(L.dr.grossProfit*100)/100],
    ["库存损耗金额",Math.round(L.dr.lossAmt*100)/100],
    ["采购入库金额",Math.round(L.dr.purchaseAmt*100)/100],
    ["利润测算",Math.round(L.dr.netProfit*100)/100],
    ["员工交班","交班人","接班人","订单","实收","现金","差额"]);
L.dr.handovers.forEach(function(x){L.rrows.push([x.date+" "+(x.time||""),
    x.from||"",x.to||"",x.orders||0,x.paid||0,x.cashAmt||0,x.diff||0])});
L.rrows.push(["收银业绩","结账单数","结账金额"]);
L.dr.cashierRows.forEach(function(r){L.rrows.push([r.name,r.n,
    Math.round(r.amt*100)/100])});
L.rrows.push(["服务员业绩","订单","营业额"]);
L.dr.waiterRows.forEach(function(r){L.rrows.push([r.name,r.n,
    Math.round(r.amt*100)/100])});
L.rrows.push(["周报汇总","订单","营业额","客单价","退单"]);
}
function __fsc3181(L){
(L.dr.weekRows||[]).forEach(function(w){L.rrows.push([w.week,w.n,
    Math.round(w.rev*100)/100,Math.round((w.n?w.rev/w.n:0)*100)/100,w.vn])});
L.rrows.push(["年报汇总","订单","营业额","客单价","退单"]);
(L.dr.yearRows||[]).forEach(function(y){L.rrows.push([y.year,y.n,
    Math.round(y.rev*100)/100,Math.round((y.n?y.rev/y.n:0)*100)/100,y.vn])});
L.rrows.push(["市别报表","订单","营业额"]);
(L.dr.shiftRows||[]).forEach(function(r){L.rrows.push([r.name,r.n,
    Math.round(r.rev*100)/100])});
L.rrows.push(["渠道占比","订单","金额"]);
(L.dr.chanRows||[]).forEach(function(r){L.rrows.push([r[0],r[1],
    Math.round(r[2]*100)/100])});
L.rrows.push(["翻台率(次/桌/天)",(L.dr.turnRate||0).toFixed(2)],
    ["人均消费",Math.round((L.dr.perCapita||0)*100)/100],
    ["就餐人数",L.dr.peopleSum||0],
    ["座位利用率%",(L.dr.seatRate||0).toFixed(1)],
    ["去年同期营业额",Math.round((L.dr.yoyRev||0)*100)/100],
    ["反结账记录次数",L.dr.reverseN||0],["滞销菜品","分类","销量","销售额"]);
(L.dr.lowSale||[]).forEach(function(d){L.rrows.push([d.name,d.cat,d.qty,
    Math.round(d.rev*100)/100])});
L.rrows.push(["零销量菜品",(L.dr.zeroSale||[]).map(function(d){
     return d.name}).join("、")]);
impDownloadXlsx(L.rrows,"营业报表-"+today()+".xlsx","营业报表");
toast("营业报表已导出（"+L.dr.label+"，只含统计）");
return null
}
function __fsh3179(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3180,__fsc3181];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3183(L){
window.__repCat=L.el.getAttribute("data-v");
render();
return null
}
function __fsh3182(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3183];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3185(L){
L._rcat=(L.el.getAttribute("data-cat"));L._rv=(L.el.getAttribute("data-v"));
repSubByCat[L._rcat]=L._rv;
if(["member","finance","stock"].indexOf(L._rcat)>=0){
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel[L._rcat==="member"?"members":L._rcat]="报表"}
if(L._rcat==="biz"){L.__up._rc3=((window._repCatsBiz||[]).filter(function(c){
       return c[1].indexOf(L._rv)>=0})[0]);
    L.__up._cur3=((window._repCatsBiz||[]).filter(function(c){
       return c[0]===window.__repCat&&c[1].indexOf(L._rv)>=0})[0]);
    L.__up._pick3=(L.__up._cur3||L.__up._rc3);
    if(L.__up._pick3){window.__repCat=L.__up._pick3[0];catOpen["rep:biz"]=L.__up._pick3[0]}}
render();
toast("已切换到"+L._rv);
return null
}
function __fsh3184(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3185];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3187(L){
L._rj=(L.el.getAttribute("data-v"));
repSubByCat.biz=L._rj;
L._rc2=((window._repCatsBiz||[]).filter(function(c){
     return c[1].indexOf(L._rj)>=0})[0]);
if(L._rc2){window.__repCat=L._rc2[0];catOpen["rep:biz"]=L._rc2[0]}
render();
revealId("repSec-biz");
return null
}
function __fsh3186(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3187];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3189(L){
if(!Array.isArray(S.repFavorites))S.repFavorites=[];
L._fk=(L.el.getAttribute("data-cat")+":"+L.el.getAttribute("data-v"));
L._fi=(S.repFavorites.indexOf(L._fk));
if(L._fi>=0)S.repFavorites.splice(L._fi,1);
   else S.repFavorites.push(L._fk);
save();
render();
return null
}
function __fsh3188(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3189];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3191(L){
memRepLevel=L.id;
render();
revealId("repSec-member");
return null
}
function __fsh3190(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3191];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3193(L){
memRepStore=L.id;
render();
revealId("repSec-member");
return null
}
function __fsh3192(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3193];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3195(L){
L._rid=(L.el.getAttribute("data-v"));
L._ci=(parseInt(L.el.getAttribute("data-i"),10));
L._cur=(repSortById[L._rid]);
repSortById[L._rid]={i:L._ci,dir:(L._cur&&L._cur.i===L._ci)?-L._cur.dir:-1};
render();
toast("已按该列"+(repSortById[L._rid].dir>0?"升序":"降序")+"排序");
return null
}
function __fsh3194(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3195];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3197(L){
L._rt=((window._repTables||{})[L.el.getAttribute("data-v")]);
if(!L._rt){toast("先打开报表再导出");return null}
if(/RFM|消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员名单|会员列表/.test(L._rt.title)
    ||(L._rt.cols||[]).some(function(c){return /手机号|会员电话/.test(c)})){
    toast("含会员手机号的报表商家端不导出，只能打印");return null}
if(L._rt.title!==L.el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点导出");render();return null}
L._rows=([[S.store.name||"",L._rt.title],["日期范围",L._rt.range],
    ["生成时间",today()+" "+nowT()],["序号"].concat(L._rt.cols)]
    .concat(L._rt.rows.map(function(r,i){return [i+1].concat(r)}))
    .concat(L._rt.total?[[""].concat(L._rt.total)]:[]));
impDownloadXlsx(L._rows,L._rt.title+"-"+today()+".xlsx",L._rt.title,{titleRows:3,headerRow:3});
toast(L._rt.title+"已导出");
return null
}
function __fsh3196(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3197];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3199(L){
L._rp=((window._repTables||{})[L.el.getAttribute("data-v")]);
if(!L._rp){toast("先打开报表再打印");return null}
if(L._rp.title!==L.el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点打印");render();return null}
L._paper=(ensureTicketCfg("report").paper||"80");
showModal("<h2>打印预览 · "+esc(L._rp.title)+"</h2>"
    +'<div class="row" style="gap:8px;margin-bottom:10px">'
    +["80","58"].map(function(p){
       return '<button class="btn'+(p===L._paper?" pri":"")
        +'" data-act="rep-print-paper" data-v="'+L.el.getAttribute("data-v")
        +'" data-paper="'+p+'">'+p+"mm 热敏纸</button>"}).join("")
    +"</div>"+receiptHtml(repThermalText(L._rp,L._paper),"report")
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rep-print-do" data-v="'
    +L.el.getAttribute("data-v")+'" data-paper="'+L._paper+'">按 '+L._paper+'mm 打印</button></div>',true);
return null
}
function __fsh3198(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3199];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3201(L){
ensureTicketCfg("report").paper=L.el.getAttribute("data-paper");
save();
L._b=(document.querySelector('[data-act="rep-print"][data-v="'
     +L.el.getAttribute("data-v")+'"]'));
if(L._b)L._b.click();
return null
}
function __fsh3200(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3201];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3203(L){
L._rp2=((window._repTables||{})[L.el.getAttribute("data-v")]);
if(!L._rp2){toast("先打开报表再打印");return null}
L._pp=(L.el.getAttribute("data-paper")||"80");
ensureTicketCfg("report").paper=L._pp;
save();
closeModal();
L._job=(enqueuePrint(L._rp2.title,repThermalText(L._rp2,L._pp),"前台","",
     {ticketType:"report"}));
toast(L._job&&L._job.status==="failed"
     ?"打印失败，已进补打队列（打印机设置里可补打）"
     :"报表已按 "+L._pp+"mm 送打印："+L._rp2.title);
return null
}
function __fsh3202(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3203];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3205(L){
render();
toast("实时数据已刷新");
return null
}
function __fsh3204(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3205];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3207(L){
dataTableModal(tableById(L.id));
return null
}
function __fsh3206(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3207];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3209(L){
L.dt=(tableById(L.id));
if(!L.dt)return null
closeModal();
view="biz";
curTable=L.dt.link||L.dt.id;
render();
viewTop();
return null
}
function __fsh3208(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3209];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3211(L){
L.dt2=(tableById(L.id));
if(!L.dt2)return null
view="biz";
curTable=null;
render();
openTableModal(L.dt2);
return null
}
function __fsh3210(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3211];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp3217(L){return (L.b.seqNo||"")}
function __fsp3218(L){return (L.b.ctx||"table")}
function __fsp3219(L){return (L.b.cashier||"")}
function __fsp3220(L){return (L.b.memberName||"")}
function __fsp3221(L){return (L.b.memberCardNo||"")}
function __fsp3222(L){return (L.b.memberPhone||"")}
function __fsp3223(L){return ((L.b.items||[]).map(function(i){return i.name+"×"+i.qty}).join("；"))}
function __fsp3224(L){return (Math.round(((L.b.discAmt||0)+(L.b.coupon||0)
       +(L.b.promoOff||0)+(L.b.memberSave||0))*100)/100)}
function __fsp3225(L){return (L.b.refundAmt||0)}
function __fsp3226(L){return ((L.b.comboPays||[]).map(function(x){return x.method+x.amount}).join("；"))}
function __fsp3227(L){return (L.b.balUsed||0)}
function __fsp3228(L){return (L.b.pointsAmt||0)}
function __fsp3229(L){return (L.b.received||0)}
function __fsp3230(L){return (L.b.change||0)}
function __fsp3231(L){return (L.b.payTradeNo||L.b.payOutTradeNo||"")}
function __fsc3232(L){
return {__r:1,v:([(L.b.id),__fsp3217(L),(L.b.date),(billBizDate(L.b)),(L.b.time),(L.b.label),__fsp3218(L),(L.b.voided?"已作废":"正常"),__fsp3219(L),__fsp3220(L),__fsp3221(L),__fsp3222(L),__fsp3223(L),(L.b.subtotal!=null?L.b.subtotal:""),__fsp3224(L),(L.b.payable!=null?L.b.payable:L.b.paid),(L.b.paid),__fsp3225(L),(L.b.method),__fsp3226(L),__fsp3227(L),__fsp3228(L),(creditAmtOf(L.b)),__fsp3229(L),__fsp3230(L),__fsp3231(L)])};
}
function __fsd3216(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc3232];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp3215(L){return (function (b){return __fsd3216(L,this,arguments,b)})}
function __fsp3214(L){return ((L._expBills).map(__fsp3215(L)))}
function __fsp3213(L){return (([["单号","流水号","日期","营业日","时间","桌台","渠道","状态","收银员","会员","会员卡号","手机号","菜品明细","原价","优惠","应收","实收","退款","支付方式","组合明细","余额抵扣","积分抵扣","挂账","实收现金","找零","交易号"]]).concat(__fsp3214(L)))}
function __fsc3233(L){
L._expBills=(repBills(false).concat(repBills(true)));
void((csvDownload)(("账单导出.csv"),__fsp3213(L)));
toast("账单已导出 Excel（按当前筛选 "+L._expBills.length+" 单）");
return null
}
function __fsh3212(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3233];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3235(L){
dailyModal();
return null
}
function __fsh3234(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3235];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3237(L){
printDaily();
return null
}
function __fsh3236(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3237];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3239(L){
todayPrintPickModal();
return null
}
function __fsh3238(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3239];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3241(L){
L.sel=([].slice.call(document.querySelectorAll(".tp-item:checked"))
    .map(function(x){return x.value}));
if(!L.sel.length){toast("至少勾选一项");return null}
closeModal();
enqueuePrint("营业数据",todayPrintText(L.sel),"前台","",{ticketType:"report"});
return null
}
function __fsh3240(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3241];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3243(L){
printBizReportToday();
return null
}
function __fsh3242(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3243];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3245(L){
L.rtxt=(window._bizReportText||bizReportText(dayStats(today()),"今日 "+today()));
enqueuePrint("营业报表",L.rtxt,"前台","");
return null
}
function __fsh3244(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3245];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3247(L){
if(dayCloseOf(today())){closeModal();render();
    toast("今日已日结，一天只日结一次；要补打日结单到打印记录里重打");return null}
if(unsettledModal("daily"))return null
L.drec=(lockDayClose(false));
autoBackupOnHandover("日结自动备份");
printDaily();
closeModal();
render();
toast("日结完成，日结单已打印，实收 "+money(L.drec.snapshot.paid));
return null
}
function __fsh3246(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3247];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3249(L){
if(L.el.getAttribute("data-confirm")!=="1"){
    L.el.setAttribute("data-confirm","1");L.el.textContent="再点一次确认解锁";
    toast("解锁后当天账单可改，再点一次确认");return null}
ensureDayClose();
S.dayCloses=S.dayCloses.filter(function(x){return x.date!==today()});
S.dayLockedDates=(S.dayLockedDates||[]).filter(function(d){return d!==today()});
log("解锁日结",today());
save();
closeModal();
render();
toast("今日日结已解锁");
return null
}
function __fsh3248(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3249];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3251(L){
if(!S.financeExtra)S.financeExtra={};
L.fx2=(S.financeExtra);
if($("#split-name")){L.fx2.splitName=$("#split-name").value.trim();
 L.fx2.splitPct=parseFloat($("#split-pct").value)||0;
 L.fx2.splitCycle=$("#split-cycle").value;L.fx2.splitOn=$("#split-on").checked}
if($("#inv-taxno")){L.fx2.taxNo=$("#inv-taxno").value.trim();
 L.fx2.invTitle=$("#inv-title").value.trim();
 L.fx2.taxRate=parseFloat($("#inv-rate").value)||0;
 L.fx2.eReceipt=$("#ereceipt-on").checked;L.fx2.eInvoice=$("#einv-on").checked;
 ensureInvoiceCfg();L.__up._ch=(L.fx2.invoiceChannel);
 if($("#invch-provider")){L.__up._ch.provider=$("#invch-provider").value;
  L.__up._ch.type=$("#invch-type").value;L.__up._ch.apiUrl=$("#invch-url").value.trim();
  L.__up._ch.appKey=$("#invch-key").value.trim();
  if($("#invch-secret").value.trim())L.__up._ch.appSecret=$("#invch-secret").value.trim();
  L.__up._ch.auto=$("#invch-auto").checked}}
save();
render();
toast("已保存");
return null
}
function __fsh3250(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3251];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3253(L){
memRepRange=L.id;
render();
revealId("memberReport");
return null
}
function __fsh3252(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3253];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3255(L){
memRepLevel=L.id;
render();
revealId("memberReport");
return null
}
function __fsh3254(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3255];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3257(L){
L.rows=([["入库单号","状态","供应商","时间","原料","数量","单位","单价","金额","单据金额"]]);
(S.inboundDocs||[]).forEach(function(d){
    (d.lines||d.draftLines||[]).forEach(function(x){
     L.rows.push([d.no,d.status||"",d.supplier||"",d.postedAt||d.updatedAt||"",
      x.name,x.qty,x.unit||"",x.price||0,x.amount||0,d.total||0])})});
impDownloadXlsx(L.rows,"入库单列表.xlsx");
toast("入库单列表已导出Excel");
return null
}
function __fsh3256(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3257];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3259(L){
L._ed=((S.inboundDocs||[]).filter(function(d){
    return d.id===L.id})[0]);
if(!L._ed)return null
L.rows2=([["入库单号",L._ed.no],["状态",L._ed.status||""],
    ["供应商",L._ed.supplier||""],["时间",L._ed.postedAt||L._ed.updatedAt||""],
    ["原料","数量","单位","单价","金额"]]);
(L._ed.lines||L._ed.draftLines||[]).forEach(function(x){
    L.rows2.push([x.name,x.qty,x.unit||"",x.price||0,x.amount||0])});
L.rows2.push(["合计","","","",L._ed.total||0]);
impDownloadXlsx(L.rows2,L._ed.no+".xlsx");
toast("入库单已导出Excel");
return null
}
function __fsh3258(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3259];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3261(L){
ensureStockCfg();
L.rows3=([["单号","时间","类型","原料","数量","金额","备注"]]);
(S.stockLedger||[]).forEach(function(x){
    L.rows3.push([x.no||"",x.time||"",x.type||"",x.name||x.itemName||"",
     x.qty||0,x.amount||x.amt||0,x.note||""])});
impDownloadXlsx(L.rows3,"出入库单据.xlsx");
toast("出入库单据已导出Excel");
return null
}
function __fsh3260(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3261];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3263(L){
costCardModal(L.id);
return null
}
function __fsh3262(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3263];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3265(L){
countSheetModal(L.id);
return null
}
function __fsh3264(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3265];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3267(L){
ensureStockCfg();
L.lossRows=([["报损单号","时间","原料","数量","单位","金额","原因"]]);
S.stockLedger.filter(function(x){return x.type==="损耗"})
    .forEach(function(x){var inv=invByName(x.name);
     L.lossRows.push([x.no||"",x.time,x.name,-x.qty,x.unit||"",
      x.amt!=null?-x.amt:r2(-x.qty*(inv?inv.cost||0:0)),x.note||""])});
csvDownload("报损单-"+today()+".csv",L.lossRows);
toast("报损单已导出 "+(L.lossRows.length-1)+" 笔");
return null
}
function __fsh3266(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3267];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3269(L){
L.lossId=($("#loss-item").value);
L.lossBtn=(document.createElement("button"));
L.lossBtn.setAttribute("data-act","stock-move");
L.lossBtn.setAttribute("data-kind","loss");
L.lossBtn.setAttribute("data-id",L.lossId);
document.body.appendChild(L.lossBtn);
L.lossBtn.click();
L.lossBtn.remove();
return null
}
function __fsh3268(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3269];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3271(L){
ledgerQ=$("#led-q").value.trim();
ledgerType=$("#led-type").value;
ledgerFrom=($("#led-from")||{}).value||"";
ledgerTo=($("#led-to")||{}).value||"";
ledgerBy=($("#led-by")||{}).value||"全部";
ledgerWh=($("#led-wh")||{}).value||"全部";
ledgerN=50;
render();
return null
}
function __fsh3270(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3271];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3273(L){
ledgerN+=50;
render();
return null
}
function __fsh3272(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3273];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3275(L){
ensureStockCfg();
L.rcsv=("供应商,账期,采购单数,累计采购,已退货,已付,未付应付,待供应商退款\n"
    +supplierRecon().map(function(x){
      return[x.s.name,x.s.terms||"",x.n,x.bought,x.returned,
       x.paid,x.owe,x.refundDue||0].map(function(v){
        return csvCell(v)
       }).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.rcsv,"供应商对账单-"+today()+".xlsx");
toast("对账单已导出");
return null
}
function __fsh3274(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3277(L){
stkRepRange=L.id;
render();
revealId("stkReport2");
return null
}
function __fsh3276(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3279(L){
ensureStockCfg();
L.ledRows=(ledgerFiltered());
L.lcsv2=("单号,时间,类型,原料,数量,单位,金额,操作人,仓库,说明,结余\n"
    +L.ledRows.map(function(x){
      var invE=invById(x.invId)||invByName(x.name);
      return[x.no||"",x.time,x.type,x.name,x.qty,x.unit,
       x.amt!=null?x.amt:r2(x.qty*(invE?invE.cost||0:0)),
       x.by||"",x.wh||(invE?invE.warehouse:"")||"",x.note,x.balance]
       .map(csvCell).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.lcsv2,"出入库流水-"+today()+".xlsx");
toast("流水已导出 "+L.ledRows.length+" 条");
return null
}
function __fsh3278(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3279];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3281(L){
L._bz=(bizSettings());
L._bz.openTime=$("#bz-open").value||"09:00";
L._bz.closeTime=$("#bz-close").value||"22:00";
L._bz.serviceFeePct=Math.max(0,parseFloat($("#bz-fee").value)||0);
L._bz.roundMode=$("#bz-round").value;
L._bz.defaultPeople=Math.max(1,parseInt($("#bz-people").value,10)||2);
L._bz.defaultDeposit=Math.max(0,parseFloat($("#bz-deposit").value)||0);
L._bz.reserveRemindMin=Math.max(0,parseInt($("#bz-reserve").value,10)||0);
L._bz.autoClearTable=$("#bz-clear").checked;
L._bz.autoPrintBill=$("#bz-print").checked;
L._bz.stockWarn=$("#bz-stock").checked;
L._bz.showWaitTopBtn=$("#bz-waittop").checked;
log("营业设置","保存营业设置 服务费"+L._bz.serviceFeePct+"%");
save();
render();
toast("营业设置已保存");
return null
}
function __fsh3280(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3281];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3283(L){
anaRange=parseInt(L.el.getAttribute("data-v"),10)||7;
render();
return null
}
function __fsh3282(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3283];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3285(L){
todayBizOpen=!todayBizOpen;
L.tsAside=(document.querySelector(".today-side"));
if(L.tsAside){L.tsAside.classList.toggle("open",todayBizOpen);L.el.setAttribute("aria-expanded",todayBizOpen?"true":"false")}
return null
}
function __fsh3284(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleReportDataAct=Object.create(null);
__T_handleReportDataAct["today-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh3169(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-range"]=function(Lup,act,el,id,ctx,t,e){return __fsh3171(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-filter"]=function(Lup,act,el,id,ctx,t,e){return __fsh3173(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-filter-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3175(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh3177(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-report-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3179(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh3182(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-sub"]=function(Lup,act,el,id,ctx,t,e){return __fsh3184(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["rep-jump"]=function(Lup,act,el,id,ctx,t,e){return __fsh3186(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-fav"]=function(Lup,act,el,id,ctx,t,e){return __fsh3188(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["memrep-level-rep"]=function(Lup,act,el,id,ctx,t,e){return __fsh3190(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["memrep-store-rep"]=function(Lup,act,el,id,ctx,t,e){return __fsh3192(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-sort"]=function(Lup,act,el,id,ctx,t,e){return __fsh3194(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3196(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3198(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-print-paper"]=function(Lup,act,el,id,ctx,t,e){return __fsh3200(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["rep-print-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3202(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-refresh"]=function(Lup,act,el,id,ctx,t,e){return __fsh3204(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3206(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-table-order"]=function(Lup,act,el,id,ctx,t,e){return __fsh3208(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-table-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3210(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["export-csv"]=function(Lup,act,el,id,ctx,t,e){return __fsh3212(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["daily-report"]=function(Lup,act,el,id,ctx,t,e){return __fsh3234(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["daily-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3236(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["today-print-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh3238(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["today-print-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3240(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["biz-report-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3242(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["biz-report-range-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3244(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["daily-lock"]=function(Lup,act,el,id,ctx,t,e){return __fsh3246(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["daily-unlock"]=function(Lup,act,el,id,ctx,t,e){return __fsh3248(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["finance-extra-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3250(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["memrep-range"]=function(Lup,act,el,id,ctx,t,e){return __fsh3252(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["memrep-level"]=function(Lup,act,el,id,ctx,t,e){return __fsh3254(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["inbound-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3256(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["inbound-doc-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3258(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["ledger-export-xlsx"]=function(Lup,act,el,id,ctx,t,e){return __fsh3260(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["cost-card"]=function(Lup,act,el,id,ctx,t,e){return __fsh3262(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["count-view"]=function(Lup,act,el,id,ctx,t,e){return __fsh3264(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["loss-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3266(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["loss-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3268(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["ledger-filter"]=function(Lup,act,el,id,ctx,t,e){return __fsh3270(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["ledger-more"]=function(Lup,act,el,id,ctx,t,e){return __fsh3272(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["recon-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3274(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["stkrep-range"]=function(Lup,act,el,id,ctx,t,e){return __fsh3276(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["ledger-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3278(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["biz-set-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3280(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["ana-range"]=function(Lup,act,el,id,ctx,t,e){return __fsh3282(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["today-biz-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3284(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleReportDataAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleReportDataAct,L.act)?__T_handleReportDataAct[L.act]:__T_handleReportDataAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
