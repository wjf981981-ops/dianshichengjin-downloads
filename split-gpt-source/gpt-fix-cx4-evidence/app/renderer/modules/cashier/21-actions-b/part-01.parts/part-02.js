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
