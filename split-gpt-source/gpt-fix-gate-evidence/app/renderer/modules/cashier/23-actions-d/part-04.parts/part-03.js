function __fsh3940(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3943(L){
L._bd=(($("#bday-date")||{}).value);
if(!L._bd){toast("先选生日日期");return null}
window._bdayDate=L._bd;
render();
revealId("memberBirthday");
toast(L._bd+" 生日会员 "+birthdayMembersOn(L._bd).length+" 人");
return null
}
function __fsh3942(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3943];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3945(L){
window._bdayDate=localToday();
render();
revealId("memberBirthday");
return null
}
function __fsh3944(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3945];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3947(L){
L._qd=(birthdayQueryDate());L._bl=(birthdayMembersOn(L._qd));
if(!L._bl.length){toast(L._qd+" 没有生日会员，不导出空表");return null}
csvDownload("生日会员-"+L._qd+".csv",[["姓名","等级","手机号","卡号","生日","余额","积分"]]
    .concat(L._bl.map(function(m){return[m.name,m.level,m.phone,m.cardNo||"",
     String(m.birthday||"").slice(-5),m.balance,m.points]})));
toast("生日会员已导出 "+L._bl.length+" 人");
return null
}
function __fsh3946(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3947];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3949(L){
L._qd2=(birthdayQueryDate());L._bl2=(birthdayMembersOn(L._qd2));
if(!L._bl2.length){toast(L._qd2+" 没有生日会员，不打印空单");return null}
enqueuePrint("生日会员","生日会员 "+L._qd2+" 共"+L._bl2.length+"人\n"
    +L._bl2.map(function(m){return m.name+" "+m.level+" "+m.phone
     +" 生日"+String(m.birthday||"").slice(-5)}).join("\n"),
    "前台","",{ticketType:"report"});
toast("生日会员已送打印 "+L._bl2.length+" 人");
return null
}
function __fsh3948(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3949];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3951(L){
ensureMemberCfg();
L.bsoon=(birthdayMembersOn(birthdayQueryDate()));
if(!L.bsoon.length){toast(birthdayQueryDate()+" 没有生日会员");return null}
L._by2=(String(new Date().getFullYear()));L._bNew=(0);L._bSkip=(0);
L.bsoon.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
      &&String(c.issuedAt||"").slice(0,4)===L._by2})){L._bSkip++;return}
    issueCouponTo(m,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");L._bNew++});
render();
revealId("memberBirthday");
toast("生日券新发 "+L._bNew+" 人"+(L._bSkip?"，已发过跳过 "+L._bSkip+" 人":""));
return null
}
function __fsh3950(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3951];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3953(L){
ensureMemberCfg();
L.bsoon2=(birthdayMembersOn(birthdayQueryDate()));
if(!L.bsoon2.length){toast(birthdayQueryDate()+" 没有生日会员");return null}
L.bs=(sendMemberSms(L.bsoon2,
    "{姓名} {店名} 生日券已到账，报手机号使用","生日祝福"));
render();
revealId("memberBirthday");
toast(L.bs?"生日短信已进入发送队列 "+L.bs+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");
return null
}
function __fsh3952(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3953];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3955(L){
ensureReserveCfg();
L.ivCust=($("#iv-cust").value.trim());
if(!L.ivCust){toast("填受邀客人");return null}
lastInvite={cust:L.ivCust,event:$("#iv-event").value,date:$("#iv-date").value||resDate,
   time:$("#iv-time").value||"18:30",table:$("#iv-table").value,
   by:$("#iv-by").value.trim()||"店长"};
S.inviteLogs.unshift({id:uid("iv"),cust:L.ivCust,event:lastInvite.event,
   date:lastInvite.date,time:lastInvite.time,table:lastInvite.table,
   template:lastInvite.event,status:"已生成",by:lastInvite.by});
render();
toast(L.ivCust+" "+lastInvite.event+"邀请函已生成");
return null
}
function __fsh3954(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3955];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3957(L){
L.ivTx=($("#iv-text"));
if(!L.ivTx)return null
L.ivTx.select();
if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(L.ivTx.value).then(function(){toast("邀请函文字已复制，可粘贴发微信")},
    function(){toast("已选中邀请函文字，长按复制")});
  else toast("已选中邀请函文字，长按复制");
return null
}
function __fsh3956(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3957];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3959(L){
if(!lastInvite)return null
L.ivt2=(inviteTextOf(lastInvite));
download(lastInvite.cust+"-"+lastInvite.event+"邀请函.txt",
   L.ivt2.title+"\n\n"+L.ivt2.body,"text/plain;charset=utf-8");
toast("邀请函已下载");
return null
}
function __fsh3958(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3959];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3961(L){
if(!lastInvite)return null
L.ivc=(custByPhoneOrName("",lastInvite.cust));
smsEnqueue({time:today()+" "+nowT(),
   phone:L.ivc?L.ivc.phone:"未留电话",name:lastInvite.cust,
   text:lastInvite.cust+"您好，诚邀您参加 "+lastInvite.date+" "+lastInvite.time
    +" "+lastInvite.event+"（"+lastInvite.table+"），邀请函已生成，恭候光临。",
   kind:"邀请函",status:"已加入发送队列"});
L.lastLog=(S.inviteLogs[0]);
if(L.lastLog)L.lastLog.status="已发送";
render();
toast("邀请函短信已加入队列");
return null
}
function __fsh3960(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3961];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3963(L){
window._ptsRuleOpen=!window._ptsRuleOpen;
render();
revealId("memberPacks");
return null
}
function __fsh3962(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3963];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3965(L){
ensureMemberCfg();
S.memberRules.pointsValidDays=parseInt(($("#mr-points-days")||{}).value,10)||0;
S.memberRules.pointsWarnDays=parseInt(($("#mr-points-warn")||{}).value,10)||0;
S.memberRules.ptsExMin=Math.max(0,parseInt(($("#mr-pts-min")||{}).value,10)||0);
S.memberRules.ptsExDailyTimes=Math.max(0,parseInt(($("#mr-pts-dtimes")||{}).value,10)||0);
S.memberRules.ptsExDailyPoints=Math.max(0,parseInt(($("#mr-pts-dpoints")||{}).value,10)||0);
S.memberRules.ptsDishPerYuan=Math.max(1,parseInt(($("#mr-pts-dishrate")||{}).value,10)||10);
}
function __fsc3966(L){
S.memberRules.ptsExBalance=!!($("#mr-pts-balance")||{}).checked;
S.memberRules.ptsExCoupon=!!($("#mr-pts-coupon")||{}).checked;
S.memberRules.ptsExDish=!!($("#mr-pts-dish")||{}).checked;
S.memberRules.ptsExGift=!!($("#mr-pts-gift")||{}).checked;
}
function __fsc3967(L){
(S.pointsGifts||[]).forEach(function(g){
    var gv=function(k){return ($("#pg-"+k+"-"+g.id)||{}).value};
    g.on=!!($("#pg-on-"+g.id)||{}).checked;
    g.name=(gv("name")||g.name).trim()||g.name;
    g.points=Math.max(1,parseInt(gv("points"),10)||g.points||1);
    g.cash=Math.max(0,parseFloat(gv("cash"))||0);
    g.stock=Math.max(0,parseInt(gv("stock"),10)||0);
    g.perLimit=Math.max(0,parseInt(gv("limit"),10)||0)});
render();
flushSave();
toast("积分规则已保存");
return null
}
function __fsh3964(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3965,__fsc3966,__fsc3967];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3969(L){
ensureMemberCfg();
S.pointsGifts.push({id:uid("pg"),name:"新礼品",points:200,cash:0,stock:10,perLimit:1,on:true});
render();
revealId("memberPacks");
toast("礼品已新建，填好点保存积分规则");
return null
}
function __fsh3968(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3969];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3971(L){
ensureMemberCfg();
S.pointsGifts=S.pointsGifts.filter(function(g){return g.id!==L.id});
render();
revealId("memberPacks");
toast("礼品已删除");
return null
}
function __fsh3970(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3971];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3973(L){
ensureMemberCfg();
memPointsExpireCheck(true);
revealId("memberPacks");
return null
}
function __fsh3972(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3973];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3975(L){
if(!memCardUsable(L.cuC)){
      toast(L.cuC.status==="冻结"?"这张卡已冻结，不能核销"
       :L.cuC.status==="注销"?"这张卡已注销，不能核销"
       :L.cuC.status==="已退款"?"这张卡已退款，不能核销"
       :(L.cuC.expireAt&&localToday()>L.cuC.expireAt)?"这张卡已过期，不能核销"
       :"这张卡次数已用完");render();return null}
if(L.cuC.storeScope&&L.cuC.storeScope!=="全部"
        &&L.cuC.storeScope!==S.currentStoreId){
      toast("这张卡仅限指定门店使用，本店不能核销");render();return null}
if(L.cuC.dailyLimit>0&&L.cuC.dailyUsed
      &&L.cuC.dailyUsed.date===localToday()&&L.cuC.dailyUsed.n>=L.cuC.dailyLimit){
      toast("今日已达限用次数");render();return null}
if(cardRecordUse(L.cuC)){
      memberLedger(L.cuM,"权益卡核销",0,0,(L.cuC.kind||"")+" "+L.cuC.name+" 核销 剩余"+L.cuC.usesLeft);
      toast(L.cuM.name+" 已核销一次，剩余 "+L.cuC.usesLeft+" 次")}
     else toast("这张卡次数已用完")
}
function __fsc3979(L){
ensureMemberCfg();
L.cuM=(memberById(L.id));L.cuC=(L.cuM&&(L.cuM.cards||[]).filter(function(c){
    return c.id===L.el.getAttribute("data-card")})[0]);
if(L.cuM&&L.cuC){var __fshs3977=[__fsc3975],__fso3976=null;for(var __fsi3978=0;__fsi3978<__fshs3977.length;__fsi3978++){__fso3976=__fshs3977[__fsi3978](L);if(__fso3976)break}if(__fso3976){if(__fso3976.__r)return __fso3976;}}
render();
return null
}
function __fsh3974(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3979];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3981(L){
ensureMemberCfg();
L.ctM=(memberById(L.id));L.ctC=(L.ctM&&(L.ctM.cards||[]).filter(function(c){
    return c.id===L.el.getAttribute("data-card")})[0]);
if(L.ctC)L.ctC.status=L.ctC.status==="冻结"?"正常":"冻结";
render();
toast("卡状态已更新");
return null
}
function __fsh3980(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3981];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3983(L){
ensureMemberCfg();
L.cdM=(memberById(L.id));
if(L.cdM)L.cdM.cards=(L.cdM.cards||[]).filter(function(c){
    return c.id!==L.el.getAttribute("data-card")});
render();
toast("卡已退卡删除");
return null
}
function __fsh3982(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3983];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3985(L){
ensureMemberCfg();
L.tfM=(memberById(L.id));L.tfC=(L.tfM&&(L.tfM.cards||[]).filter(function(c){
     return c.id===L.el.getAttribute("data-card")})[0]);
if(!L.tfC)return null
if(!L.tfC.transferable){toast("这张卡不可转赠");return null}
showModal("<h2>转赠 "+esc(L.tfC.name)+"</h2>"
    +'<label class="f"><span>转给会员</span><select id="card-tf-member">'
    +S.members.filter(function(m){return m.id!==L.tfM.id}).map(function(m){
      return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))
       +"</option>"}).join("")+"</select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="card-transfer-do" data-id="'+L.tfM.id
    +'" data-card="'+L.tfC.id+'">确认转赠</button></div>');
return null
}
function __fsh3984(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3985];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3987(L){
ensureMemberCfg();
L.tdM=(memberById(L.id));L.tdTo=(memberById(($("#card-tf-member")||{}).value));
L.tdC=(L.tdM&&(L.tdM.cards||[]).filter(function(c){
     return c.id===L.el.getAttribute("data-card")})[0]);
if(L.tdM&&L.tdTo&&L.tdC&&L.tdC.transferable){
    L.tdM.cards=L.tdM.cards.filter(function(c){return c.id!==L.tdC.id});
    L.tdTo.cards=L.tdTo.cards||[];L.tdTo.cards.push(L.tdC);
    memberLedger(L.tdM,"权益卡转赠",0,0,L.tdC.name+" 转给 "+L.tdTo.name);
    memberLedger(L.tdTo,"权益卡转入",0,0,L.tdC.name+" 来自 "+L.tdM.name);
    closeModal();render();flushSave();
    toast("已转赠给 "+L.tdTo.name)}
return null
}
function __fsh3986(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3987];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3989(L){
ensureMemberCfg();
L.rfM=(memberById(L.id));L.rfC=(L.rfM&&(L.rfM.cards||[]).filter(function(c){
     return c.id===L.el.getAttribute("data-card")})[0]);
if(!L.rfM||!L.rfC)return null
if(L.rfC.status==="已退款"){toast("这张卡已退款，不能重复退款");return null}
if(L.rfC.status==="注销"){toast("这张卡已注销，不能退款");return null}
if(L.rfC.refundRule==="none"){toast("这张卡不可退款");return null}
L.rfAmt=(0);
}
function __fsc3990(L){
if(L.rfC.refundRule==="full"){
    if((L.rfC.usesLeft||0)<(L.rfC.totalUses||L.rfC.usesLeft||0)){
     toast("已使用过，不能全额退");return null}
    L.rfAmt=L.rfC.price||0}
   else L.rfAmt=(L.rfC.totalUses>0)
    ?Math.round((L.rfC.price||0)*(L.rfC.usesLeft||0)/L.rfC.totalUses*100)/100
    :(L.rfC.price||0);
if(!(L.rfAmt>0)){toast("这张卡剩余可退金额为0，不能退款");return null}
L.rfC.status="已退款";
L.rfC.usesLeft=0;
L.rfM.balance=Math.round((L.rfM.balance+L.rfAmt)*100)/100;
memberLedger(L.rfM,"权益卡退款",L.rfAmt,0,L.rfC.name+" 退到余额");
render();
flushSave();
toast("已退款 "+L.rfAmt+" 到余额");
return null
}
function __fsh3988(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3989,__fsc3990];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3992(L){
ensureMemberCfg();
L.rnM=(memberById(L.id));L.rnC=(L.rnM&&(L.rnM.cards||[]).filter(function(c){
     return c.id===L.el.getAttribute("data-card")})[0]);
if(!L.rnM||!L.rnC)return null
L.rnPrice=(L.rnC.renewPrice>0?L.rnC.renewPrice:(L.rnC.price||0));
L.rnC.expireAt=addDaysStr(L.rnC.expireAt&&L.rnC.expireAt>today()
     ?L.rnC.expireAt:today(),L.rnC.validDays||180);
L.rnC.usesLeft=(L.rnC.usesLeft||0)+(L.rnC.totalUses||0);
if(L.rnC.status==="已退款")L.rnC.status="正常";
memberLedger(L.rnM,"权益卡续卡",0,0,L.rnC.name+" 续卡价 "+L.rnPrice
    +" 有效期至 "+L.rnC.expireAt);
render();
flushSave();
toast("续卡成功，有效期至 "+L.rnC.expireAt);
return null
}
function __fsh3991(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3992];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3994(L){
ensureMemberCfg();
L.lvChanged=(0);
S.members.forEach(function(m){
    var before=m.level;applyAutoLevel(m);
    if(m.level!==before)L.lvChanged++});
render();
revealId("memberLevels");
L._lvWhy=("（降级方式："+({keep:"保级",expire:"到期降级"}[S.memberRules.downgradeMode]||"按累计消费")
    +"，自动升级"+(S.memberRules.autoUpgrade===false?"关":"开")+"）");
toast(L.lvChanged?("升降级检查完成，"+L.lvChanged+" 位会员等级变动")
    :"升降级检查完成，等级无变动"+L._lvWhy);
return null
}
function __fsh3993(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3994];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCardLevelAct=Object.create(null);
__T_handleCardLevelAct["level-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3918(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3922(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3924(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-apply-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3926(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-apply-all-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3928(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["ba-pick-member"]=function(Lup,act,el,id,ctx,t,e){return __fsh3930(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["ba-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh3932(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["ba-quick"]=function(Lup,act,el,id,ctx,t,e){return __fsh3934(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCardLevelAct["ba-zero"]=function(Lup,act,el,id,ctx,t,e){return __fsh3936(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["ba-reason"]=function(Lup,act,el,id,ctx,t,e){return __fsh3938(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-coupon"]=function(Lup,act,el,id,ctx,t,e){return __fsh3940(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-search"]=function(Lup,act,el,id,ctx,t,e){return __fsh3942(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-today"]=function(Lup,act,el,id,ctx,t,e){return __fsh3944(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3946(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3948(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-coupon-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3950(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCardLevelAct["birthday-sms-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3952(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["invite-create"]=function(Lup,act,el,id,ctx,t,e){return __fsh3954(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["invite-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh3956(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["invite-download"]=function(Lup,act,el,id,ctx,t,e){return __fsh3958(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["invite-sms"]=function(Lup,act,el,id,ctx,t,e){return __fsh3960(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["points-rule-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3962(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["points-rule-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3964(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["points-gift-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3968(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCardLevelAct["points-gift-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3970(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["points-expire-clean"]=function(Lup,act,el,id,ctx,t,e){return __fsh3972(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-use"]=function(Lup,act,el,id,ctx,t,e){return __fsh3974(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3980(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3982(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-transfer"]=function(Lup,act,el,id,ctx,t,e){return __fsh3984(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-transfer-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3986(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-refund"]=function(Lup,act,el,id,ctx,t,e){return __fsh3988(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCardLevelAct["card-renew"]=function(Lup,act,el,id,ctx,t,e){return __fsh3991(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-downgrade-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh3993(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleCardLevelAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCardLevelAct,L.act)?__T_handleCardLevelAct[L.act]:__T_handleCardLevelAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
