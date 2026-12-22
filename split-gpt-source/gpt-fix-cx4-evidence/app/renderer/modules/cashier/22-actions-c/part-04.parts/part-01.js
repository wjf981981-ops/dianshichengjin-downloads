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
