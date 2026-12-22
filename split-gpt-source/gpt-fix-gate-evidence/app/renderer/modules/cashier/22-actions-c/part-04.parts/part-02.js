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
