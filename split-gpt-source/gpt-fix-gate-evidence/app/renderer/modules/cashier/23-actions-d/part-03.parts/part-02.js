function __fsc3893(L){
ensureMemberCfg();
L.rsText=(($("#rfm-sms-text")||{}).value||"");
if(!L.rsText.trim()){toast("填短信内容");return null}
L.rsTargets=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}));
L.rsN=(sendMemberSms(L.rsTargets,L.rsText,"RFM圈人"));
closeModal();
render();
toast(L.rsN?"短信已进入发送队列 "+L.rsN+" / "+L.rsTargets.length+" 条（短信未接通，待发送），记录在会员短信里":"手机号不对或短信余额不足，看会员短信记录");
return null
}
function __fsh3892(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3893];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3895(L){
ensureMemberCfg();
S.memberRules.wakeDays=parseInt(($("#wk-days")||{}).value,10)||30;
S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0;
render();
toast("沉睡唤醒设置已保存");
return null
}
function __fsh3894(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3895];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3897(L){
ensureMemberCfg();
if($("#wk-days")){S.memberRules.wakeDays=parseInt($("#wk-days").value,10)||30;
    S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
    S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0}
L.wkDays=(S.memberRules.wakeDays||30);
L.wkTargets=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&memDaysSince(memBillStats(m).last||m.joinedAt)>=L.wkDays}));
if(!L.wkTargets.length){render();revealId("memberWake");
    toast("没有符合天数的沉睡会员（"+L.wkDays+" 天没来）");return null}
}
function __fsc3898(L){
L._wkName=("沉睡唤醒券 满"+(S.memberRules.wakeCouponTh||0)
     +"减"+(S.memberRules.wakeCouponAmt||0));L._wkNew=(0);L._wkSkip=(0);
L.wkTargets.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name===L._wkName})){L._wkSkip++;return}
    issueCouponTo(m,{name:L._wkName,
     amount:S.memberRules.wakeCouponAmt||0,
     threshold:S.memberRules.wakeCouponTh||0},"沉睡唤醒");L._wkNew++});
log("沉睡唤醒发券",L._wkNew+"人");
render();
revealId("memberWake");
toast("唤醒券新发 "+L._wkNew+" 人"+(L._wkSkip?"，已有未用唤醒券跳过 "+L._wkSkip+" 人":""));
return null
}
function __fsh3896(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3897,__fsc3898];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3900(L){
ensureMemberCfg();
if($("#wk-days")){S.memberRules.wakeDays=parseInt($("#wk-days").value,10)||30;
    S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
    S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0}
L.wsDays=(S.memberRules.wakeDays||30);
L.wsTargets=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&memDaysSince(memBillStats(m).last||m.joinedAt)>=L.wsDays}));
L.wsText=("{姓名}，{店名}想您了：唤醒券满"+(S.memberRules.wakeCouponTh||0)
    +"减"+(S.memberRules.wakeCouponAmt||0)+"已到账，回来尝尝新菜。");
}
function __fsc3901(L){
if(!L.wsTargets.length){render();revealId("memberWake");
    toast("没有符合天数的沉睡会员（"+L.wsDays+" 天没来）");return null}
L.wsN=(sendMemberSms(L.wsTargets,L.wsText,"沉睡唤醒"));
render();
revealId("memberWake");
toast(L.wsN?"唤醒短信已进入发送队列 "+L.wsN+" / "+L.wsTargets.length+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");
return null
}
function __fsh3899(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3900,__fsc3901];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3903(L){
smsRecQ=($("#sms-rec-q")||{}).value||"";
smsRecType=($("#sms-rec-type")||{}).value||"全部类型";
smsRecStatus=($("#sms-rec-status")||{}).value||"全部状态";
render();
L.sre=(document.getElementById("memberSms"));
if(L.sre)L.sre.scrollIntoView({behavior:"smooth",block:"start"});
return null
}
function __fsh3902(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3903];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3905(L){
smsRecQ="";
smsRecType="全部类型";
smsRecStatus="全部状态";
render();
return null
}
function __fsh3904(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3905];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3907(L){
salesMgrSel=($("#sm-sel")||{}).value||"";
render();
L.sme=(document.getElementById("resSalesMgr"));
if(L.sme)L.sme.scrollIntoView({block:"start"});
return null
}
function __fsh3906(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3907];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3909(L){
ensureReserveCfg();
L.smMe=(salesMgrCurrent());
L.smT=(parseFloat(($("#sm-target")||{}).value)||0);
L.smRow=(S.salesTargets.filter(function(x){return x.name===L.smMe})[0]);
if(L.smRow)L.smRow.target=L.smT;
   else S.salesTargets.push({name:L.smMe,target:L.smT});
log("销售经理目标",L.smMe+" 月目标 "+L.smT);
save();
render();
toast(L.smMe+" 月目标已保存 "+money(L.smT)+"，业绩完成率已刷新");
return null
}
function __fsh3908(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3909];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3911(L){
ensureReserveCfg();
L.siMe=(salesMgrCurrent());
L.siCust=(S.custFiles.filter(function(c){
    return c.owner===L.siMe&&custRiskLabel(c)[0]!=="黑名单"}));
L.siCust.forEach(function(c){
    smsEnqueue({time:today()+" "+nowT(),phone:c.phone,name:c.name,
     text:c.name+"您好，我是"+S.store.name+"销售经理"+L.siMe
      +"，为您留了包间优惠，欢迎订座，偏好已按"+(c.pref||"您的习惯")+"安排。",
     kind:"销售邀约"});
    S.inviteLogs.unshift({id:uid("iv"),cust:c.name,event:"销售邀约",
     date:today(),time:nowT(),table:"",template:"邀约",status:"已发送",by:L.siMe});
    c.lastFollow=today()});
log("销售邀约",L.siMe+" 邀约名下客户 "+L.siCust.length+" 位");
save();
render();
toast("已邀约名下 "+L.siCust.length+" 位客户，短信进发送记录");
return null
}
function __fsh3910(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3911];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3913(L){
ensureReserveCfg();
L.sfMe=(salesMgrCurrent());L.sfN=(0);
S.custFiles.filter(function(c){return c.owner===L.sfMe}).forEach(function(c){
    var gap=c.lastVisit?Math.floor((new Date()-new Date(c.lastVisit))/86400000):99;
    if(gap>=7||c.anniversary){
     S.reserveTasks.unshift({id:uid("rt"),
      title:"回访"+c.name+(c.anniversary?"（纪念日"+c.anniversary+"）":"（"+gap+"天未到店）"),
      type:"回访",cust:c.name,due:today(),owner:L.sfMe,priority:"普通",done:false});
     L.sfN++}});
save();
render();
toast("已生成 "+L.sfN+" 条回访任务");
return null
}
function __fsh3912(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3913];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3915(L){
ensureReserveCfg();
L.srMe=(salesMgrCurrent());
L.others=(salesManagers().filter(function(n){return n!==L.srMe}));
showModal("<h2>离职回收 · "+esc(L.srMe)+"</h2>"
    +'<p class="muted">名下客户、待到店预订、未完成任务转给接收销售经理。</p>'
    +'<label class="f"><span>接收人</span><select id="sm-receiver">'
    +L.others.map(function(n){return "<option>"+esc(n)+"</option>"}).join("")
    +'</select></label><div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="sm-reclaim-do">确认回收转出</button></div>');
return null
}
function __fsh3914(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3915];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3917(L){
ensureReserveCfg();
L.srdMe=(salesMgrCurrent());L.srdTo=(($("#sm-receiver")||{}).value||"");
if(!L.srdTo){toast("选接收人");return null}
L.srdC=(0);L.srdR=(0);L.srdT=(0);
S.custFiles.forEach(function(c){if(c.owner===L.srdMe){c.owner=L.srdTo;L.srdC++}});
S.reservations.forEach(function(r){
    if(r.sales===L.srdMe&&r.status==="待到店"){r.sales=L.srdTo;L.srdR++}});
S.reserveTasks.forEach(function(t){
    if(t.owner===L.srdMe&&!t.done){t.owner=L.srdTo;L.srdT++}});
S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),
    leaver:L.srdMe,receiver:L.srdTo,count:L.srdC,
    detail:"客户"+L.srdC+"位 · 待到店预订"+L.srdR+"单 · 任务"+L.srdT+"条"});
log("销售离职回收",L.srdMe+" → "+L.srdTo+" 客户"+L.srdC);
salesMgrSel=L.srdTo;
closeModal();
save();
render();
toast("已回收转出：客户"+L.srdC+"位、预订"+L.srdR+"单、任务"+L.srdT+"条 → "+L.srdTo);
return null
}
function __fsh3916(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3917];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCustSmsAct=Object.create(null);
__T_handleCustSmsAct["sms-checkout-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3840(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3842(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["douyin-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3844(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["douyin-publish"]=function(Lup,act,el,id,ctx,t,e){return __fsh3846(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["douyin-activity"]=function(Lup,act,el,id,ctx,t,e){return __fsh3848(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wechat-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3850(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wechat-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh3852(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wechat-push"]=function(Lup,act,el,id,ctx,t,e){return __fsh3854(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCustSmsAct["wecom-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3856(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-marketing-send"]=function(Lup,act,el,id,ctx,t,e){return __fsh3858(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-phone-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3860(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-phone-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3862(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-tpl-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3864(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3866(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-book"]=function(Lup,act,el,id,ctx,t,e){return __fsh3868(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-follow"]=function(Lup,act,el,id,ctx,t,e){return __fsh3870(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCustSmsAct["cust-sms"]=function(Lup,act,el,id,ctx,t,e){return __fsh3872(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-unblack"]=function(Lup,act,el,id,ctx,t,e){return __fsh3874(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-reclaim"]=function(Lup,act,el,id,ctx,t,e){return __fsh3876(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-recharge"]=function(Lup,act,el,id,ctx,t,e){return __fsh3878(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-recharge-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh3880(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-recharge-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3882(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["rfm-seg"]=function(Lup,act,el,id,ctx,t,e){return __fsh3884(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["rfm-coupon"]=function(Lup,act,el,id,ctx,t,e){return __fsh3886(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCustSmsAct["rfm-coupon-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3888(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["rfm-sms"]=function(Lup,act,el,id,ctx,t,e){return __fsh3890(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["rfm-sms-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3892(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wake-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3894(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wake-coupon"]=function(Lup,act,el,id,ctx,t,e){return __fsh3896(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wake-sms"]=function(Lup,act,el,id,ctx,t,e){return __fsh3899(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-rec-search"]=function(Lup,act,el,id,ctx,t,e){return __fsh3902(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-rec-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3904(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCustSmsAct["sm-switch"]=function(Lup,act,el,id,ctx,t,e){return __fsh3906(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-target-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3908(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-invite"]=function(Lup,act,el,id,ctx,t,e){return __fsh3910(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-follow"]=function(Lup,act,el,id,ctx,t,e){return __fsh3912(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-reclaim"]=function(Lup,act,el,id,ctx,t,e){return __fsh3914(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-reclaim-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3916(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-black"]=__T_handleCustSmsAct["cust-unblack"];
function handleCustSmsAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCustSmsAct,L.act)?__T_handleCustSmsAct[L.act]:__T_handleCustSmsAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：云端集团商户模块动作（原 switch 内分支原样搬出） */
function __fsc3781(L){
L.at=(L.el.getAttribute("data-t"));
if(L.at)applyType=L.at;
applyDoneId="";
view="apply";
curTable=null;
mergeMode="";
mergeSel=[];
try{history.replaceState(null,"","#apply")}catch(e2){}
render();
viewTop();
return null
}
function __fsh3780(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3781];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3783(L){
merchantLogin();
return null
}
function __fsh3782(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3783];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3785(L){
L.mx=(merchantLoggedStore());
if(!L.mx){render();return null}
showModal("<h2>商户账号</h2>"
    +'<div class="info-grid">'
    +'<div><span>门店</span><b>'+esc(L.mx.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(L.mx.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(L.mx.account)+'</b></div>'
    +'<div><span>到期</span><b>'+(isTestStore(L.mx)?"永不过期":esc(L.mx.expire||"—"))+'</b></div></div>'
    +(testMode?'<p class="muted">测试店演示数据，和真实门店完全隔离。</p>':"")
    +(maintActive()?'<p class="muted">平台维护中 · '+esc(maintSession.operator||"罗夏")
      +' · 剩余 '+maintMinutesLeft()+' 分钟 · 已记操作日志</p>':"")
    +'<div class="row" style="margin-top:14px"><span>登录人</span>'
    +'<span class="lp-preview" style="margin:0;padding:8px 14px">'
    +loginChipInner(loginProfile()||{},loginPersonName())+'</span>'
    +(window._mustChangePass?"":'<button class="btn" data-act="login-profile">设置名字 / 头像 / 表情</button>')+'</div>'
    +'<h3 style="margin:18px 0 10px">修改登录密码</h3>'
    +'<label class="f"><span>当前密码</span><input id="mp-old" type="password" autocomplete="current-password"></label>'
    +'<label class="f"><span>新密码（至少 6 位）</span><input id="mp-new" type="password" autocomplete="new-password"></label>'
    +'<label class="f"><span>再输一次新密码</span><input id="mp-new2" type="password" autocomplete="new-password"></label>'
    +'<div class="foot"><span class="grow"></span>'
    +(window._mustChangePass?'<span class="muted">先改默认密码，改完自动关闭</span>'
      :'<button class="btn" data-act="close">关闭</button>')
    +'<button class="btn pri big" data-act="merchant-pass-save">保存新密码</button></div>');
return null
}
function __fsh3784(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3785];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3787(L){
if(testMode){toast("测试账号密码固定，不能改");return null}
if(maintActive()){toast("平台维护中不能改商户密码");return null}
L.mp=(merchantLoggedStore());
if(!L.mp){closeModal();render();return null}
L.oldPw=($("#mp-old").value);L.newPw=($("#mp-new").value);L.newPw2=($("#mp-new2").value);
if(!merchantPassVerify(String(L.mp.merchantId),L.oldPw,L.mp.passHash)){
    toast("当前密码不对");$("#mp-old").focus();return null}
if(L.newPw.length<6){toast("新密码至少 6 位");$("#mp-new").focus();return null}
if(L.newPw!==L.newPw2){toast("两次新密码不一样");$("#mp-new2").focus();return null}
if(L.newPw===L.oldPw||merchantPassVerify(String(L.mp.merchantId),L.newPw,"h:fc83f5dc")){toast("新密码不能用默认密码");return null}
L.mp.passHash=merchantPassHash(String(L.mp.merchantId),L.newPw);
L.mp.passChanged=1;
delete L.mp._defaultPass;
window._mustChangePass=0;
log("商户改密码",L.mp.storeName+" 商户ID "+L.mp.merchantId);
flushSave();
closeModal();
toast("登录密码已修改，下次登录用新密码");
return null
}
function __fsh3786(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3787];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3789(L){
L.mc=(merchantLoggedStore());
if(!L.mc){render();return null}
showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">点</div>'
    +"<h2>退出系统？</h2>"
    +'<p class="logout-sub">'+((rememberedFill()||{}).pw
     ?"退出后回到商户登录页，账号密码已填好，点「登录」就能进来。"
     :"退出后回到商户登录页，输入商户ID、账号和密码就能进来。")+'</p>'
    +'<div class="logout-info"><div><span>门店</span><b>'+esc(L.mc.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(L.mc.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(L.mc.account)+'</b></div></div>'
    +'<p class="logout-safe">✓ 营业数据保存在本机，退出不会丢</p>'
    +'<button class="btn big" data-act="upgrade-open" style="width:100%;min-height:56px;font-size:17px;border-radius:16px;margin:0 0 12px;background:#fff;color:#b8860b;border:1.5px solid #c9a86a;font-weight:900">点我升级</button>'
    +'<div class="logout-actions"><button class="btn pri big" data-act="close">继续营业</button>'
    +'<button class="btn danger big" data-act="merchant-logout">确认退出</button></div></div>');
return null
}
function __fsh3788(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3789];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3791(L){
_rolePreview=null;
L.ml=(merchantLoggedStore());
if(maintActive()){
    log("平台维护退出",(maintSession.operator||"罗夏")+" 退出维护"
     +(L.ml?" · "+L.ml.storeName+" 商户ID "+L.ml.merchantId:""));
    opLog(maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护退出，商户可见");
    setMaintSession(null);setMerchantSession(null);loginSetup=null;loginErr="";
    closeModal();view="home";render();viewTop();
    toast("已退出平台维护");return null}
if(L.ml){log(testMode?"测试账号退出":"商户退出",L.ml.storeName+" 商户ID "+L.ml.merchantId);
    opLog(loginPersonName()||L.ml.account||"商户",testMode?"测试账号":"商户","退出","—",0,
     testMode?"测试账号退出测试店":"商户退出登录")}
setMerchantSession(null);
loginSetup=null;
loginErr="";
if(testMode){
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();return null}
closeModal();
view="home";
render();
viewTop();
toast("已退出系统");
return null
}
function __fsh3790(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3791];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3793(L){
captureApplyDraft();
applyType=L.el.getAttribute("data-t");
render();
return null
}
function __fsh3792(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3793];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3795(L){
if(applySubmitting){toast("正在提交到云端…");return null}
captureApplyDraft();
L.ad=(applyDraft);
L.aphone=(String(L.ad.phone||"").replace(/\D/g,""));
if(!/^1\d{10}$/.test(L.aphone)){toast("请填正确的 手机号");
    L.__up.apf=($("#ap-phone"));if(L.__up.apf)L.__up.apf.focus();return null}
if(!String(L.ad.name||"").trim()){toast(applyType==="group"?"请填集团名称":"请填门店名称");return null}
if(!String(L.ad.city||"").trim()){toast("请填城市");return null}
L.acnt=(parseInt(L.ad.storeCount,10));
if(!L.acnt||L.acnt<1){toast("请填门店数");return null}
if(!String(L.ad.contact||"").trim()){toast("请填联系人");return null}
}
function __fsc3796(L){
L.adup=(applyRecords().filter(function(r){
    return (r.status==="pending"||r.status==="local")
    &&r.phone===L.aphone&&r.type===applyType&&r.name===L.ad.name.trim()})[0]);
if(L.adup&&L.adup.cloud){applyDoneId=L.adup.id;render();viewTop();
    toast("这条申请已经提交过了，正在待审核");return null}
L.arec=(L.adup||{id:uid("ap"),
    code:"SQ"+localToday().slice(5).replace("-","")+String(Math.floor(1000+Math.random()*9000)),
    type:applyType,phone:L.aphone,name:L.ad.name.trim(),city:L.ad.city.trim(),
    storeCount:L.acnt,mode:L.ad.mode||"中餐",contact:L.ad.contact.trim(),
    note:String(L.ad.note||"").trim(),status:"local",cloud:false,
    createdAt:localToday()+" "+nowT()});
if(!L.adup)applyRecords().unshift(L.arec);
   else{L.arec.city=L.ad.city.trim();L.arec.storeCount=L.acnt;
    L.arec.mode=L.ad.mode||"中餐";L.arec.contact=L.ad.contact.trim();
    L.arec.note=String(L.ad.note||"").trim()}
log("申请开通",applyTypeName(L.arec.type)+" "+L.arec.name+" "+L.arec.phone);
flushSave();
applySubmitting=true;
toast("正在提交到云端…");
}
