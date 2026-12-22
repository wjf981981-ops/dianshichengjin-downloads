/* split-deep2: modules/cashier/22-actions-c.js 第770-1281行 (part 2/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：来电等位助手模块动作（原 switch 内分支原样搬出） */
function __fsc2898(L){
wizardModal(0);
return null
}
function __fsh2897(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2898];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2900(L){
L.wzN=($("#wz-name"));
if(L.wzN&&L.wzN.value.trim())S.store.name=L.wzN.value.trim();
L.wzM=($("#wz-mode"));L.wzNext=(parseInt(L.el.getAttribute("data-s"),10));
if(L.wzM){requestVerMode(L.wzM.value,true,"推荐设置",false,L.wzNext)}
   else wizardModal(L.wzNext);
save();
return null
}
function __fsh2899(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2900];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2902(L){
closeModal();
view="biz";
render();
toast("设置完成");
return null
}
function __fsh2901(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2902];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2904(L){
aiServiceModal();
return null
}
function __fsh2903(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2904];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2906(L){
aiSend(L.el.getAttribute("data-q"));
return null
}
function __fsh2905(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2906];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2908(L){
aiSend($("#aiInput").value);
return null
}
function __fsh2907(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2908];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2910(L){
L.av=(ensureVoiceCfg());
L.av.type=L.el.getAttribute("data-v")||"meadow";
L.av.systemVoiceURI="";
L.av.systemVoiceName="";
L.av.systemVoiceLang="";
L.av.lang="zh-CN";
save();
if(document.getElementById("voicePanel"))aiServiceModal();else render();
speak(voicePreviewText(),true);
toast("音色："+voiceTypeName(L.av.type));
return null
}
function __fsh2909(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2910];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2912(L){
if(!S.theme)S.theme={};
S.theme.assistantNameColor=L.el.getAttribute("data-v");
save();
applyCat();
L._pv=(document.getElementById("assist-name-preview"));
if(L._pv)L._pv.style.color=assistantNameColor();
toast("名字颜色已保存");
return null
}
function __fsh2911(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2912];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2914(L){
L._an=((($("#assist-name-input")||$("#av-name-input")||{}).value||"").trim());
if(!L._an){toast("先填小助手名字");return null}
if(!S.theme)S.theme={};
S.theme.assistantName=L._an.slice(0,12);
save();
render();
if(document.getElementById("voicePanel"))aiServiceModal();
toast("小助手已改名为："+assistantName());
return null
}
function __fsh2913(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2914];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2916(L){
L.av2=(ensureVoiceCfg());
if($("#av-rate"))L.av2.rate=parseFloat($("#av-rate").value)||L.av2.rate;
if($("#av-pitch"))L.av2.pitch=parseFloat($("#av-pitch").value)||1;
if($("#av-vol"))L.av2.volume=parseFloat($("#av-vol").value);
save();
speak(voicePreviewText(),true);
return null
}
function __fsh2915(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2916];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2918(L){
L.av3=(ensureVoiceCfg());
if($("#av-rate"))L.av3.rate=parseFloat($("#av-rate").value)||L.av3.rate;
if($("#av-pitch"))L.av3.pitch=parseFloat($("#av-pitch").value)||1;
if($("#av-vol"))L.av3.volume=parseFloat($("#av-vol").value);
if($("#av-on"))aiVoiceReply=$("#av-on").checked;
if(!aiVoiceReply)speakStop();
save();
aiServiceModal();
toast("声音已保存："+voiceNowText().replace(/^当前嗓音：/,"")+(aiVoiceReply?"，语音念步骤开":"，语音念步骤关"));
if(aiVoiceReply)speak(voicePreviewText(),true);
return null
}
function __fsh2917(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2918];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2920(L){
L.SR=(window.SpeechRecognition||window.webkitSpeechRecognition);
if(!L.SR){toast("不支持语音识别");return null}
L.rec=(new L.SR());
L.rec.lang="zh-CN";
L.rec.interimResults=false;
toast("请说话，正在听…");
L.rec.onresult=function(e){aiSend(e.results[0][0].transcript)};
L.rec.onerror=function(){toast("没听清，再点一次语音提问")};
try{L.rec.start()}catch(e){toast("语音识别启动失败，请打字提问")}
return null
}
function __fsh2919(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2920];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2922(L){
assistantGuideModal();
return null
}
function __fsh2921(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2922];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2924(L){
L.gv=(L.el.getAttribute("data-v"));L.ga=(L.el.getAttribute("data-anchor"));
if(L.el.getAttribute("data-step")==="report"){
    if(!S.guideDone)S.guideDone={};S.guideDone.report=true}
if(L.ga&&L.ga.indexOf("stk")===0)stockTab=stockTabOf(L.ga);
closeModal();
view=L.gv;
curTable=null;
preOrderCtx=null;
save();
render();
if(L.ga){L.__up.gaEl=(document.getElementById(L.ga));
    if(L.__up.gaEl){expandFoldAncestors(L.__up.gaEl);L.__up.gaEl.scrollIntoView({block:"start"})}}
return null
}
function __fsh2923(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2924];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2926(L){
L.num=(parseInt(L.el.getAttribute("data-num"),10));
L.cq=(S.queue.filter(function(q){return q.num===L.num})[0]);
S.queue.forEach(function(q){if(q.num===L.num){q.status="called";q.calledAt=nowT();q.calledSeq=Date.now()}});
L.linked=(callPickup(L.num,queueInfoOf(L.cq)));
render();
toast(L.linked?"叫号器已叫 "+L.num+" 号":"已语音叫 "+L.num+" 号");
return null
}
function __fsh2925(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2926];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2928(L){
callScanModal();
return null
}
function __fsh2927(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2928];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2930(L){
L.cst=(($("#callScanText")||{}).value||"");
if(!handleCallQr(L.cst,"手动输入"))
    toast("没认出制作单二维码，扫制作单上那个码");
return null
}
function __fsh2929(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2930];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2932(L){
L.cit=(($("#call-scan-input")||{}).value||"");
if(!handleCallQr(L.cit,"扫码枪"))
    toast("没认出制作单二维码，扫制作单上那个码");
return null
}
function __fsh2931(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2932];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2934(L){
waitOpenModal(true);
return null
}
function __fsh2933(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2934];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2936(L){
L.wtName=((($("#wt-name")||{}).value||"").trim()||"客人");
L.wtAhead=((S.waitCall||[]).filter(function(q){return q.status==="waiting"}).length);
L.wt=({id:uid("wc"),num:S.seq.waitCall++,name:L.wtName,
    phone:(($("#wt-phone")||{}).value||"").trim(),
    people:parseInt((($("#wt-people")||{}).value),10)||2,
    time:(($("#wt-time")||{}).value||""),note:(($("#wt-note")||{}).value||"").trim(),
    status:"waiting",createdAt:nowT(),alerted:false});
S.waitCall.push(L.wt);
log("等位取号",L.wt.num+"号 "+L.wtName+" "+L.wt.people+"人"+(L.wt.time?" 预约"+L.wt.time:""));
}
function __fsc2937(L){
if(L.act==="wait-register"){render();waitOpenModal(true);
    toast(L.wt.num+" 号已登记等位，有桌就叫号");return null}
window._waitTicket={title:"等位号码 "+L.wt.num+"号",
    content:waitTicketText(L.wt,L.wtAhead)};
enqueuePrint(window._waitTicket.title,window._waitTicket.content,
    "前台","",{ticketType:"wait"});
render();
showModal("<h2>等位号码 "+L.wt.num+" 号</h2>"
    +receiptHtml(window._waitTicket.content)
    +'<div class="foot"><button class="btn" data-act="wait-reprint-last">再打一张</button>'
    +'<button class="btn" data-act="wait-open">继续取号</button>'
    +'<button class="btn pri big" data-act="close">关闭</button></div>');
renderQrs();
return null
}
function __fsh2935(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2936,__fsc2937];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2939(L){
if(window._waitTicket)enqueuePrint(window._waitTicket.title,window._waitTicket.content,"前台","",{ticketType:"wait"});
return null
}
function __fsh2938(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2939];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2941(L){
L.wr=(S.waitCall.filter(function(x){return x.id===L.id})[0]);
if(!L.wr)return null
L.wrAhead=((S.waitCall||[]).filter(function(q){
    return q.status==="waiting"&&q.num<L.wr.num}).length);
enqueuePrint("等位号码 "+L.wr.num+"号",waitTicketText(L.wr,L.wrAhead),
    "前台","",{ticketType:"wait"});
return null
}
function __fsh2940(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2943(L){
L.wmode=(L.el.getAttribute("data-mode"));
L.wtime=(L.wmode==="time"?($("#wc-time").value||""):"");
if(L.wmode==="time"&&!L.wtime){toast("先选择等位时间，或点立即等位");return null}
L.wname=(($("#wc-name").value||"").trim()||"客人");
L.wq=({id:uid("wc"),num:S.seq.waitCall++,name:L.wname,
    phone:($("#wc-phone").value||"").trim(),
    people:parseInt($("#wc-people").value,10)||2,
    time:L.wtime,status:"waiting",createdAt:nowT(),alerted:false});
S.waitCall.push(L.wq);
log("等位取号",L.wq.num+"号 "+L.wname+" "+L.wq.people+"人 "+(L.wtime?"预约"+L.wtime:"立即等位"));
render();
L._wl=(document.getElementById("waitListCard"));
if(L._wl){L._wl.style.display="";try{L._wl.scrollIntoView({block:"start"})}catch(e){}}
toast(L.wq.num+" 号已等位"+(L.wtime?"，预约 "+L.wtime+"，到时提醒":"，有桌就叫号"));
return null
}
function __fsh2942(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2943];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2945(L){
L.wq2=(S.waitCall.filter(function(x){return x.id===L.id})[0]);
if(L.wq2){L.wq2.status="called";L.wq2.passed=false;L.wq2.alerted=true;L.wq2.calledAt=Date.now();
    announce("call","请 "+L.wq2.num+" 号 "+L.wq2.name+" 入座");
    log("等位叫号",L.wq2.num+"号 "+L.wq2.name);render();
    if(document.getElementById("waitListInModal"))waitOpenModal();
    toast("已叫 "+L.wq2.num+" 号 "+L.wq2.name)}
return null
}
function __fsh2944(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2945];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2947(L){
L.wq3=(S.waitCall.filter(function(x){return x.id===L.id})[0]);
if(L.wq3){L.wq3.status="seated";log("等位入座",L.wq3.num+"号 "+L.wq3.name);
    closeModal();view="biz";curTable=null;render();toast(L.wq3.num+" 号 "+L.wq3.name+" 已入座，选桌开台")}
return null
}
function __fsh2946(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2947];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2949(L){
L.wq4=(S.waitCall.filter(function(x){return x.id===L.id})[0]);
if(L.wq4){L.wq4.status="cancelled";render();
    if(document.getElementById("waitListInModal"))waitOpenModal();
    toast(L.wq4.num+" 号已取消等位")}
return null
}
function __fsh2948(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2949];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2951(L){
window._wizStep=parseInt(L.el.getAttribute("data-v"),10)||0;
render();
L.wizTargets=(["segCard","apCard","netStatusCard","netDevCard",
    "netPlanCard","netStatusCard"]);
revealCardById(L.wizTargets[window._wizStep]);
return null
}
function __fsh2950(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2951];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2953(L){
window._wizStep=Math.max(0,(window._wizStep||0)-1);
render();
return null
}
function __fsh2952(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2953];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2955(L){
window._wizStep=Math.min(5,(window._wizStep||0)+1);
render();
return null
}
function __fsh2954(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2955];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2957(L){
if(!Array.isArray(S.settings.netWizardDone))S.settings.netWizardDone=[];
L.wi=(window._wizStep||0);
S.settings.netWizardDone[L.wi]=!S.settings.netWizardDone[L.wi];
save();
render();
toast(S.settings.netWizardDone[L.wi]?"第 "+(L.wi+1)+" 步已完成":"已取消完成");
return null
}
function __fsh2956(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2957];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2959(L){
revealCardById(L.el.getAttribute("data-v"));
return null
}
function __fsh2958(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2959];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2961(L){
L.av=(L.el.getAttribute("data-v"));
S.theme.assistantAnimal=L.av;
applyCat();
save();
render();
toast(assistantName()+"已换成"+assistantAnimalName(L.av));
return null
}
function __fsh2960(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2961];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2963(L){
L.aSrc=(L.el.getAttribute("data-v")==="modal"?"modal":"custom");
L.aInp=($("#assistant-name-"+L.aSrc));
L.aNm=(L.act==="assistant-name-reset"?"小助手":(((L.aInp&&L.aInp.value)||"").trim().slice(0,12)));
if(!L.aNm){toast("先输入助手名字");if(L.aInp)L.aInp.focus();return null}
S.theme.assistantName=L.aNm;
applyCat();
save();
if(L.aSrc==="modal")aiServiceModal();else render();
toast("助手已改名："+L.aNm);
return null
}
function __fsh2962(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2963];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2965(L){
ensureReserveCfg();
L.ci2=(ensureDevices().callerid);
if(!L.ci2.on){toast("来电显示未启用，在预订电话接口里打开");return null}
L.cphone=(L.act==="call-simulate"?"":($("#call-phone").value.trim()));
if(L.act==="call-simulate"){
   L.__up.simCust=(S.custFiles.filter(function(c){return c.level==="高价值"})[0]||S.custFiles[0]);
   L.cphone=L.__up.simCust?L.__up.simCust.phone:"13800002222"}
if(!L.cphone){toast("先输入来电号码");return null}
announce("reserve","来电 "+L.cphone+"，请接预订");
incomingCallModal(L.cphone);
return null
}
function __fsh2964(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2965];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2967(L){
ensureReserveCfg();
L.cbPhone=(L.act==="call-book-input"?($("#call-phone")?$("#call-phone").value.trim():"")
   :(L.el.getAttribute("data-phone")||""));
L.cbCust=((L.id?S.custFiles.filter(function(x){return x.id===L.id})[0]:null)
   ||(L.cbPhone?custByPhoneOrName(L.cbPhone,""):null));
if(!L.cbPhone&&L.cbCust)L.cbPhone=L.cbCust.phone;
if(!L.cbPhone){toast("先输入来电号码");return null}
L.cbMember=((S.members||[]).filter(function(m){return m.phone===L.cbPhone})[0]);
rvDraftForm=Object.assign({},rvDraftForm||{},{name:L.cbCust?L.cbCust.name:L.cbMember?L.cbMember.name:"",
   phone:L.cbPhone,source:"电话",date:resDate,
   sales:L.cbCust?L.cbCust.owner:($("#call-owner")?$("#call-owner").value.trim()||"小王":"小王"),
   note:L.cbCust?(L.cbCust.pref||""):"",sign:L.cbCust?(L.cbCust.company||""):"",fromCall:true});
closeModal();
preOrderCtx=null;
view="reserve";
render();
L.cbEl=(document.getElementById("resNew"));
if(L.cbEl)L.cbEl.scrollIntoView({behavior:"smooth",block:"start"});
L.cbFocus=(document.getElementById(rvDraftForm.name?"rv-people":"rv-name"));
if(L.cbFocus)L.cbFocus.focus();
toast("来电 "+L.cbPhone+" 接预订：填时间人数桌台，可预点菜");
return null
}
function __fsh2966(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2967];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2969(L){
if(rvDraftForm)delete rvDraftForm.fromCall;
render();
L.ccEl=(document.getElementById("resNew"));
if(L.ccEl)L.ccEl.scrollIntoView({block:"start"});
toast("已取消来电标记");
return null
}
function __fsh2968(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2969];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2971(L){
L.ci3=(ensureDevices().callerid);
L.ci3.on=$("#ci-on").checked;
L.ci3.popup=$("#ci-popup").checked;
L.ci3.member=$("#ci-member").checked;
L.ci3.record=$("#ci-record").checked;
L.ci3.line=$("#ci-line").value;
L.ci3.iface=$("#ci-iface").value;
log("预订电话接口",(L.ci3.on?"启用":"停用")+" "+L.ci3.line+" "+L.ci3.iface+" 弹屏"+(L.ci3.popup?"开":"关"));
render();
toast("电话接口已保存："+(L.ci3.on?L.ci3.line+" · "+L.ci3.iface+" · 来电弹屏"+(L.ci3.popup?"开":"关"):"已停用"));
L.ciEl=(document.getElementById("resCall"));
if(L.ciEl)L.ciEl.scrollIntoView({block:"start"});
return null
}
function __fsh2970(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2971];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2973(L){
ensureReserveCfg();
L.cm=(L.id?S.custFiles.filter(function(x){return x.id===L.id})[0]:null);
L.cmPhone=(L.cm?L.cm.phone:(L.el.getAttribute("data-phone")||""));
L.cmName=(L.cm?L.cm.name:(L.cmPhone||"陌生号码"));
S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:L.cmPhone,
   name:L.cmName,result:"未接",note:"来电未接，已生成回拨任务",owner:L.cm?L.cm.owner:"小王"});
S.reserveTasks.unshift({id:uid("rt"),title:"回拨"+L.cmName+" "+L.cmPhone+" 确认订座需求",
   type:"回访",cust:L.cm?L.cm.name:"",due:today(),owner:L.cm?L.cm.owner:"小王",priority:"高",done:false});
closeModal();
render();
toast("已记录未接来电并生成回拨任务："+L.cmName);
return null
}
function __fsh2972(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2973];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2975(L){
ensureReserveCfg();
L.caphone=($("#call-phone").value.trim());
if(!L.caphone){toast("填来电号码");return null}
L.cacust=(custByPhoneOrName(L.caphone,""));
L.caresult=($("#call-result").value);L.caowner=($("#call-owner").value.trim()||"店长");
S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:L.caphone,
   name:L.cacust?L.cacust.name:"陌生号码",result:L.caresult,
   note:$("#call-note").value.trim(),owner:L.caowner});
if(L.caresult==="未接")
   S.reserveTasks.unshift({id:uid("rt"),title:"回拨"+(L.cacust?L.cacust.name:L.caphone)+" "+L.caphone,
    type:"回访",cust:L.cacust?L.cacust.name:"",due:today(),owner:L.caowner,priority:"高",done:false});
if(L.caresult==="投诉"){
   S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),
    cust:L.cacust?L.cacust.name:L.caphone,phone:L.caphone,type:"来电投诉",
    detail:$("#call-note").value.trim()||"客人来电投诉",action:"店长回访处理"});
   S.reserveTasks.unshift({id:uid("rt"),title:"处理"+(L.cacust?L.cacust.name:L.caphone)+"来电投诉",
    type:"风控回访",cust:L.cacust?L.cacust.name:"",due:today(),owner:"店长",priority:"高",done:false})}
render();
toast("来电记录已保存："+(L.cacust?L.cacust.name:L.caphone)+" "+L.caresult);
return null
}
function __fsh2974(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2975];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2977(L){
speak("智能中心提醒，请查看页面上的建议",true);
return null
}
function __fsh2976(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2977];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCallWaitAct=Object.create(null);
__T_handleCallWaitAct["wizard"]=function(Lup,act,el,id,ctx,t,e){return __fsh2897(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wizard-step"]=function(Lup,act,el,id,ctx,t,e){return __fsh2899(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wizard-done"]=function(Lup,act,el,id,ctx,t,e){return __fsh2901(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["ai-service"]=function(Lup,act,el,id,ctx,t,e){return __fsh2903(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["ai-ask"]=function(Lup,act,el,id,ctx,t,e){return __fsh2905(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["ai-send"]=function(Lup,act,el,id,ctx,t,e){return __fsh2907(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["assist-voice-type"]=function(Lup,act,el,id,ctx,t,e){return __fsh2909(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["assist-name-color"]=function(Lup,act,el,id,ctx,t,e){return __fsh2911(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCallWaitAct["assist-rename-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2913(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["assist-voice-preview"]=function(Lup,act,el,id,ctx,t,e){return __fsh2915(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["assist-voice-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2917(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["ai-voice-input"]=function(Lup,act,el,id,ctx,t,e){return __fsh2919(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["assistant-guide"]=function(Lup,act,el,id,ctx,t,e){return __fsh2921(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["guide-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2923(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-num"]=function(Lup,act,el,id,ctx,t,e){return __fsh2925(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-scan-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh2927(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCallWaitAct["call-scan-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2929(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-scan-input-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2931(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wait-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh2933(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wait-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh2935(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wait-reprint-last"]=function(Lup,act,el,id,ctx,t,e){return __fsh2938(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wait-reprint"]=function(Lup,act,el,id,ctx,t,e){return __fsh2940(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wait-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2942(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wait-call"]=function(Lup,act,el,id,ctx,t,e){return __fsh2944(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCallWaitAct["wait-seat"]=function(Lup,act,el,id,ctx,t,e){return __fsh2946(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wait-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh2948(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wiz-goto"]=function(Lup,act,el,id,ctx,t,e){return __fsh2950(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wiz-prev"]=function(Lup,act,el,id,ctx,t,e){return __fsh2952(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wiz-next"]=function(Lup,act,el,id,ctx,t,e){return __fsh2954(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wiz-done"]=function(Lup,act,el,id,ctx,t,e){return __fsh2956(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["wiz-jump"]=function(Lup,act,el,id,ctx,t,e){return __fsh2958(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["assistant-animal"]=function(Lup,act,el,id,ctx,t,e){return __fsh2960(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCallWaitAct["assistant-name-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2962(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-simulate"]=function(Lup,act,el,id,ctx,t,e){return __fsh2964(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-book-input"]=function(Lup,act,el,id,ctx,t,e){return __fsh2966(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-book-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh2968(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-iface-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2970(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-miss"]=function(Lup,act,el,id,ctx,t,e){return __fsh2972(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["call-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2974(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCallWaitAct["smart-speak"]=function(Lup,act,el,id,ctx,t,e){return __fsh2976(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCallWaitAct["wait-register"]=__T_handleCallWaitAct["wait-print"];__T_handleCallWaitAct["assistant-name-save"]=__T_handleCallWaitAct["assistant-name-reset"];__T_handleCallWaitAct["call-identify"]=__T_handleCallWaitAct["call-simulate"];__T_handleCallWaitAct["call-book"]=__T_handleCallWaitAct["call-book-input"];
function handleCallWaitAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCallWaitAct,L.act)?__T_handleCallWaitAct[L.act]:__T_handleCallWaitAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：监控网络模块动作（原 switch 内分支原样搬出） */
function __fsc2825(L){
relayPublishMenu().then(function(){tqRerender()})
   .catch(function(e){toast("发布失败："+e.message)});
return null
}
function __fsh2824(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2825];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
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
