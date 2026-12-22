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
