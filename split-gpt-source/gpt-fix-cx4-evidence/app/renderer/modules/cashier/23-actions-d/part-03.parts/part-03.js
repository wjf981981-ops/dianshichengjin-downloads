function __fsc3797(L){
cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:L.arec.type,phone:L.arec.phone,name:L.arec.name,city:L.arec.city,
    store_count:L.arec.storeCount,business_type:L.arec.mode,contact:L.arec.contact}})
   .then(function(d){applySubmitting=false;L.arec.cloud=true;
    if(d.id)L.arec.code=d.id;L.arec.status=d.status||"pending";
    applyDoneId=L.arec.id;applyDraft={};flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+L.arec.code)})
   .catch(function(){applySubmitting=false;L.arec.cloud=false;L.arec.status="local";
    applyDoneId=L.arec.id;flushSave();render();viewTop();
    toast("云端连接失败，未提交到云端，已保存在本机")});
return null
}
function __fsh3794(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3795,__fsc3796,__fsc3797];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3799(L){
L.sph=(String(($("#ap-status-phone")||{}).value||"").replace(/\D/g,""));
cloudStatusPhone=L.sph;
if(!/^1\d{10}$/.test(L.sph)){toast("请填正确的 手机号");return null}
cloudApplyMsg="正在查…";
cloudApplyItems=null;
render();
cloudReq("/api/applications/status?phone="+encodeURIComponent(L.sph),{auth:false})
   .then(function(d){cloudApplyItems=d.items||[];
    cloudApplyMsg=cloudApplyItems.length?"":"云端没有这个手机号的申请";render()})
   .catch(function(){var local=applyRecords().filter(function(r){
     return r.phone===L.sph});
    cloudApplyItems=null;
    cloudApplyMsg=local.length
     ?"云端连接失败；本机有 "+local.length+" 条该手机号申请（见下方记录，未提交的点重新提交）"
     :"云端连接失败，本机也没有这个手机号的申请";
    render();toast(cloudApplyMsg)});
return null
}
function __fsh3798(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3799];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp3801(L){return (L._clTry().catch(function(err){
    if(err&&err.message==="bad_credentials")throw err;
    L._clSet("网络慢，正在自动重试一次…","#8a6d2f");
    return L._clTry()})
   .then(function(d){L._clDone();
    try{localStorage.setItem("dscj_cloud_token",d.token||"");
     localStorage.setItem("dscj_cloud_account",JSON.stringify(d.account||{}))}catch(e){}
    if(d.server_time&&typeof licClockSyncServer==="function")licClockSyncServer(d.server_time*1000);
    cloudAudit("登录",L.cph+" 云端登录");
    if(typeof cloudLicCheck==="function")setTimeout(function(){cloudLicCheck(null,false)},300);
    log("云端账号登录",L.cph);render();
    toast("云端登录成功 · "+cloudRoleName(d.account&&d.account.role))}))}
function __fsp3802(L){return (function(err){L._clDone();
    L._clSet(err&&err.message==="bad_credentials"?"手机号或密码不对"
     :err&&err.message==="timeout"?"云端连接超时（已自动重试一次），网络太慢，请稍后再试"
     :"云端连接失败，请检查网络","#c0392b")})}
function __fsc3803(L){
L.cph=(String(($("#cloud-login-phone")||{}).value||"").trim());L.cpw=(($("#cloud-login-pass")||{}).value||"");
L._clCard=(L.el.closest?L.el.closest(".card"):null);L._clMsg=(L._clCard?L._clCard.querySelector(".cloud-login-msg"):null);
L._clSet=(function(txt,color){if(L._clMsg){L._clMsg.textContent=txt;L._clMsg.style.color=color||""}toast(txt)});
if(!/^1\d{10}$/.test(L.cph)){L._clSet("请填正确的手机号","#c0392b");return null}
if(!L.cpw){L._clSet("请填密码","#c0392b");return null}
if(L.el.disabled)return null
L.el.disabled=true;
L.el.textContent="登录中…";
L._clSet("正在云端登录…","#8a6d2f");
L._clDone=(function(){L.el.disabled=false;L.el.textContent="云端登录"});
L._clTry=(function(){
    var req=cloudReq("/api/login",{method:"POST",auth:false,
     body:{phone:L.cph,password:L.cpw,device_id:cloudDeviceId()}});
    var timer=new Promise(function(_,rej){
     setTimeout(function(){rej(new Error("timeout"))},30000)});
    return Promise.race([req,timer])});
void(__fsp3801(L).catch(__fsp3802(L)));
return null
}
function __fsh3800(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3803];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3805(L){
cloudReq("/api/logout",{method:"POST"})
   .then(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("已退出云端账号")})
   .catch(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("云端连接失败，本机已退出云端账号")});
return null
}
function __fsh3804(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3805];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3807(L){
if(!cloudToken()){cloudAuditMsg="先云端登录";render();toast("先云端登录");return null}
cloudAuditMsg="正在拉云端日志…";
render();
L.ca=(cloudAccount());
cloudReq("/api/audit"+(L.ca&&L.ca.store_id
    ?"?store_id="+encodeURIComponent(L.ca.store_id):""))
   .then(function(d){cloudAuditItems=d.items||[];
    cloudAuditMsg="云端日志 "+cloudAuditItems.length+" 条";render()})
   .catch(function(err){cloudAuditItems=null;
    cloudAuditMsg=err&&err.message==="forbidden"?"无权查看云端日志"
     :"云端连接失败，拉不到云端日志";render();toast(cloudAuditMsg)});
return null
}
function __fsh3806(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3807];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3809(L){
L.rr=(applyRecords().filter(function(r){
    return r.id===L.id})[0]);
if(!L.rr||applySubmitting)return null
applySubmitting=true;
toast("正在重新提交到云端…");
cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:L.rr.type,phone:L.rr.phone,name:L.rr.name,city:L.rr.city,
    store_count:L.rr.storeCount,business_type:L.rr.mode,contact:L.rr.contact}})
   .then(function(d){applySubmitting=false;L.rr.cloud=true;
    L.rr.status=d.status||"pending";if(d.id)L.rr.code=d.id;
    applyDoneId=L.rr.id;flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+L.rr.code)})
   .catch(function(){applySubmitting=false;L.rr.cloud=false;L.rr.status="local";
    flushSave();render();
    toast("云端连接失败，仍未提交，检查网络后再点重新提交")});
return null
}
function __fsh3808(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3809];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3811(L){
applyDoneId="";
render();
viewTop();
return null
}
function __fsh3810(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3811];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3813(L){
S.applications=applyRecords().filter(function(r){return r.id!==L.id});
if(applyDoneId===L.id)applyDoneId="";
flushSave();
render();
toast("申请记录已删掉");
return null
}
function __fsh3812(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3813];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3815(L){
L._gv=(L.el.getAttribute("data-v")||"overview");
if(L._gv.indexOf("rep:")===0){grpTab="report";repSubByCat.group=L._gv.slice(4)}
   else grpTab=L._gv;
render();
viewTop();
return null
}
function __fsh3814(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3815];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3817(L){
L.gp=($("#grp-login-phone").value.trim());L.gw=($("#grp-login-pass").value);
L.gg=(S.groups.filter(function(x){return x.phone===L.gp})[0]);
if(!L.gg){toast("没找到这个集团账号，核对手机号");return null}
if(typeof secLoginLocked==="function"&&secLoginLocked(L.gp)){
    toast("账号已锁定，请 "+Math.ceil((secLoginLocked(L.gp).lockUntil-Date.now())/60000)+" 分钟后再试");return null}
if(L.gg.status!=="active"){toast("集团账号已停用，联系服务商恢复");return null}
if(!L.gg.pass){
    if(L.gw.length<6){toast("首次登录请自设密码，至少 6 位");return null}
    L.gg.pass=passHash(L.gw);log("集团账号设密码",L.gg.name)}
   else if(!passVerify(L.gw,L.gg.pass)){if(typeof secLoginFail==="function")secLoginFail(L.gp);else toast("集团账号密码不对");return null}
   else if(pwNeedsUpgrade(L.gg.pass))L.gg.pass=passHash(L.gw);
if(typeof secLoginOk==="function")secLoginOk(L.gp);
S.account={role:"group",groupId:L.gg.id};
L.own0=(groupStores(L.gg));
if(L.own0.length&&!L.own0.some(function(x){return x.id===S.currentStoreId}))
    S.currentStoreId=L.own0[0].id;
log("集团账号登录",L.gg.name);
opLog(L.gg.name,"集团账号","登录","—",0,"集团账号登录，旗下 "+L.own0.length+" 家门店");
render();
toast("已登录集团「"+L.gg.name+"」，旗下 "+L.own0.length+" 家门店");
return null
}
function __fsh3816(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3817];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3819(L){
L.g1=(currentGroup());
if(!L.g1){toast("先登录集团账号");return null}
L.npw=($("#grp-pass-edit").value);
if(L.npw&&L.npw.length<6){toast("新密码至少 6 位");return null}
L.g1.contact=$("#grp-contact-edit").value.trim();
if(L.npw)L.g1.pass=passHash(L.npw)
log("集团资料",L.g1.name);
render();
toast("集团资料已保存");
return null
}
function __fsh3818(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3819];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3821(L){
L.g2=(currentGroup());
if(!L.g2){toast("先登录集团账号");return null}
L.nsn=($("#grp-new-store").value.trim());
if(!L.nsn){toast("填新门店名称");return null}
L._nsp0=($("#grp-new-phone").value.trim());
if(groupStores(L.g2).some(function(x){return x.storeName===L.nsn})){toast("已有同名门店");return null}
if(L._nsp0&&!/^1\d{10}$/.test(L._nsp0)){toast("门店手机号填 11 位");return null}
if(L._nsp0&&S.storeAccounts.some(function(x){return x.phone===L._nsp0})){toast("这个手机号已有门店账号");return null}
L.nsid=(uid("st"));
L.nsPhone=($("#grp-new-phone").value.trim());L.nsMid=(nextMerchantId());
S.storeAccounts.push({id:L.nsid,storeName:L.nsn,type:"集团门店",groupId:L.g2.id,
    phone:L.nsPhone,merchantId:L.nsMid,account:L.nsPhone,passHash:"",
    status:"active",disabledModules:[],
    disableAt:"",expire:"",licRequired:true,cloudLicRequired:true,openedAt:today()});
if(L.g2.syncStores)Object.keys(L.g2.syncStores).forEach(function(k){
    if(Array.isArray(L.g2.syncStores[k])&&L.g2.syncStores[k].indexOf(L.nsid)<0)
     L.g2.syncStores[k].push(L.nsid)});
log("集团添加门店",L.g2.name+" · "+L.nsn);
save();
render();
toast("已添加旗下门店："+L.nsn+"，商户ID "+L.nsMid+"，账号 "+(L.nsPhone||"待填")
    +"，首次登录自设密码，云端登录后绑定云授权");
return null
}
function __fsh3820(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3821];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3823(L){
L.g3=(currentGroup());
if(!L.g3){toast("先登录集团账号");return null}
L.es=(groupStores(L.g3).filter(function(x){return x.id===L.id})[0]);
if(!L.es){toast("这不是本集团旗下门店");return null}
S.currentStoreId=L.es.id;
view="home";
render();
viewTop();
toast("已切换到旗下门店："+L.es.storeName);
return null
}
function __fsh3822(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3823];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3825(L){
L.g4=(currentGroup());
if(!L.g4){toast("先登录集团账号");return null}
L.ts=(groupStores(L.g4).filter(function(x){return x.id===L.id})[0]);
if(!L.ts){toast("这不是本集团旗下门店");return null}
if(L.ts.status==="active"){closeStoreAcct(L.ts);
    if(S.currentStoreId===L.ts.id){L.__up._alt=(groupStores(L.g4).filter(function(x){return x.id!==L.ts.id&&x.status==="active"})[0]);
     if(L.__up._alt)S.currentStoreId=L.__up._alt.id}}
   else openStoreAcct(L.ts);
render();
toast(L.ts.storeName+(L.ts.status==="active"?" 已启用":" 已停用"));
return null
}
function __fsh3824(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3825];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3827(L){
L.g5=(currentGroup());
if(!L.g5){toast("先登录集团账号");return null}
L.ds2=(groupStores(L.g5).filter(function(x){return x.id===L.id})[0]);
if(!L.ds2){toast("这不是本集团旗下门店");return null}
L.ds2.groupId="";
L.ds2.type="单店";
if(L.g5.syncStores)Object.keys(L.g5.syncStores).forEach(function(k){
    if(Array.isArray(L.g5.syncStores[k]))
     L.g5.syncStores[k]=L.g5.syncStores[k].filter(function(x){return x!==L.id})});
["promo","coupon","mpromo","recipe"].forEach(function(kind){
    grpItemList(kind).forEach(function(it){
     if(Array.isArray(it.storeIds))
      it.storeIds=it.storeIds.filter(function(x){return x!==L.id})})});
log("门店移出集团",L.g5.name+" · "+L.ds2.storeName);
render();
toast(L.ds2.storeName+" 已移出集团");
return null
}
function __fsh3826(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3827];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3829(L){
L.g6=(currentGroup());
if(!L.g6){toast("先登录集团账号");return null}
if(!L.g6.sync)L.g6.sync={};
if(!L.g6.syncStores)L.g6.syncStores={};
GRP_SYNC_DEFS.forEach(function(o){
    var tg=document.querySelector('[data-grp-sync-toggle="'+o[0]+'"]');
    if(tg)L.g6.sync[o[0]]=tg.checked;
    var boxes=document.querySelectorAll('[data-grp-sync-store="'+o[0]+'"]');
    if(boxes.length)L.g6.syncStores[o[0]]=[].filter.call(boxes,function(b){return b.checked})
     .map(function(b){return b.value})});
L.gsum=(GRP_SYNC_DEFS.map(function(o){
    return o[1].split("（")[0]+" "+(L.g6.sync[o[0]]?grpSyncSel(grpCtx(),o[0]).length+"家":"关")}).join("、"));
log("集团统一设置",L.g6.name+" "+L.gsum);
save();
render();
toast("集团统一设置已保存（云同步未接通）："+L.gsum);
return null
}
function __fsh3828(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3829];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3831(L){
if(!cloudToken()){toast("先云端登录再云备份");return null}
toast("正在云备份…");
cloudReq("/api/backup",{relay:true,method:"POST",body:{name:"手动云备份",device_id:cloudDeviceId(),
    payload:JSON.stringify(backupPayload("cloud"))}})
   .then(function(d){toast("云备份完成（"+Math.round((d.size||0)/1024)+"KB，不含会员）")})
   .catch(function(e){toast("云备份失败："+String(e&&e.message||e))});
return null
}
function __fsh3830(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3831];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3833(L){
if(!cloudToken()){toast("先云端登录再云恢复");return null}
if(!confirm("用云端最新备份恢复？当前数据会被覆盖。\n注意：备份不含会员，会员恢复0人，本机会员原样保留；新电脑会员为空需另行导入。"))return null
toast("正在拉取云备份…");
cloudReq("/api/backup",{relay:true}).then(function(d){
    var list=d.backups||[];if(!list.length)throw new Error("云端还没有备份");
    return cloudReq("/api/backup/"+list[0].id,{relay:true})})
   .then(function(d){var parsed=JSON.parse(d.payload);
    if(backupChecksumState(parsed)==="missing"){
     if(!confirm("这份云备份是旧版导出的，没有完整性校验和，无法确认没被改过。仍要恢复？")){
      toast("已取消云恢复");return}
     parsed._noChecksumConfirmed=true}
    if(applyImportedBackup(parsed)){
     flushSaveDone().then(function(_ok){render();
      toast(_ok?"云恢复完成":"云恢复数据未保存成功，按顶部横幅处理后再营业")})}
    else toast(window._lastImportError==="checksum"
     ?"云备份校验失败：文件被改过或已损坏，已拒绝恢复，本机数据没动"
     :"云备份格式不对，未恢复")})
   .catch(function(e){toast("云恢复失败："+String(e&&e.message||e))});
return null
}
function __fsh3832(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3833];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3835(L){
ensureMarketingCfg();
S.groupChannels.forEach(function(g,i){
g.on=$("#gc-on-"+i).checked;g.rate=parseFloat($("#gc-rate-"+i).value)||0});
log("团购平台设置",S.groupChannels.filter(function(g){return g.on}).map(function(g){return g.name}).join("/"));
render();
toast("团购平台设置已保存");
return null
}
function __fsh3834(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3835];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3837(L){
cloudLicCheck(null,true);
return null
}
function __fsh3836(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3837];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3839(L){
cloudLicUnbindSelf(null);
return null
}
function __fsh3838(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3839];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCloudGroupAct=Object.create(null);
__T_handleCloudGroupAct["apply-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3780(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-login"]=function(Lup,act,el,id,ctx,t,e){return __fsh3782(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-account"]=function(Lup,act,el,id,ctx,t,e){return __fsh3784(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-pass-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3786(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-logout-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh3788(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-logout"]=function(Lup,act,el,id,ctx,t,e){return __fsh3790(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-type"]=function(Lup,act,el,id,ctx,t,e){return __fsh3792(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-submit"]=function(Lup,act,el,id,ctx,t,e){return __fsh3794(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCloudGroupAct["apply-status"]=function(Lup,act,el,id,ctx,t,e){return __fsh3798(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-login"]=function(Lup,act,el,id,ctx,t,e){return __fsh3800(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-logout"]=function(Lup,act,el,id,ctx,t,e){return __fsh3804(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-audit-load"]=function(Lup,act,el,id,ctx,t,e){return __fsh3806(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-retry"]=function(Lup,act,el,id,ctx,t,e){return __fsh3808(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-again"]=function(Lup,act,el,id,ctx,t,e){return __fsh3810(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3812(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-tab"]=function(Lup,act,el,id,ctx,t,e){return __fsh3814(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCloudGroupAct["group-login"]=function(Lup,act,el,id,ctx,t,e){return __fsh3816(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-profile-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3818(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-store-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3820(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-store-enter"]=function(Lup,act,el,id,ctx,t,e){return __fsh3822(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-store-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3824(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-store-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3826(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-sync-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3828(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-backup-up"]=function(Lup,act,el,id,ctx,t,e){return __fsh3830(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCloudGroupAct["cloud-backup-restore"]=function(Lup,act,el,id,ctx,t,e){return __fsh3832(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-channel-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3834(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-lic-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh3836(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-lic-unbind"]=function(Lup,act,el,id,ctx,t,e){return __fsh3838(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleCloudGroupAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCloudGroupAct,L.act)?__T_handleCloudGroupAct[L.act]:__T_handleCloudGroupAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
