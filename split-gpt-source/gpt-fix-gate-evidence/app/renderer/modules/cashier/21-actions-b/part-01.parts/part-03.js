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
