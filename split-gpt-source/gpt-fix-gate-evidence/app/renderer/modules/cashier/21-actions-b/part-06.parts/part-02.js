function __fsc2462(L){
L.mpData=({name:L.mpn,type:L.mpType,level:$("#mp-level").value,
    start:$("#mp-start").value,end:$("#mp-end").value,
    weekdays:($("#mp-wd")||{}).value?$("#mp-wd").value.trim():"",
    tag:($("#mp-tag")||{}).value?$("#mp-tag").value.trim():"",
    rfm:($("#mp-rfm")||{}).value||"",
    amt:L.mpAmt,gift:L.mpGift,desc:($("#mp-desc").value||"").trim(),
    discountRate:L.mpDisc,maxOff:L.mpNum("mp-maxoff"),
    dishId:L.mpVal("mp-dish"),dishName:L.mpDish?L.mpDish.name:"",
    cat:L.mpVal("mp-dishcat"),channels:L.mpVal("mp-channels"),
    timeFrom:L.mpVal("mp-tfrom"),timeTo:L.mpVal("mp-tto"),
    perLimit:L.mpNum("mp-perlimit"),dailyLimit:L.mpNum("mp-dailylimit"),
    quota:L.mpNum("mp-quota"),budget:L.mpNum("mp-budget"),
    stackable:L.mpVal("mp-stack")!=="0",
    pointsRate:L.mpNum("mp-ptsrate"),giftPoints:L.mpNum("mp-giftpts"),
    couponId:L.mpCouponId,couponName:L.mpCoupon?L.mpCoupon.name:"",
    couponQty:Math.max(1,L.mpNum("mp-couponqty")||1),tiers:L.mpTiers,
    birthdayBefore:L.mpNum("mp-bbefore"),birthdayAfter:L.mpNum("mp-bafter"),
    giftDishId:L.mpVal("mp-giftdish"),giftDishName:L.mpGiftDish?L.mpGiftDish.name:"",
    wakeDays:L.mpNum("mp-wakedays"),inviterGift:L.mpNum("mp-inviter"),
    inviteeGift:L.mpNum("mp-invitee"),openBalance:L.mpNum("mp-openbal"),
    cycleType:L.mpVal("mp-cycle"),
    cycleDay:L.mpVal("mp-cycleday")===""?null:parseInt(L.mpVal("mp-cycleday"),10),
    condType:L.mpVal("mp-cond")||"single",condCount:L.mpNum("mp-condcount"),
    giftBalance:L.mpNum("mp-giftbal"),giftGrowth:L.mpNum("mp-giftgrowth"),
    birthdayRange:L.mpVal("mp-brange")||"day",
    birthdayAwardAhead:L.mpNum("mp-baward"),signDays:L.mpNum("mp-signdays"),
    giftPriceMode:L.mpVal("mp-giftmode")||"low",
    nQty:L.mpNum("mp-nqty"),nPrice:L.mpNum("mp-nprice"),
    swapPrice:L.mpNum("mp-swapprice"),rechargeMultiple:L.mpNum("mp-rcmult"),
    storeScope:L.mpVal("mp-store")||"全部",balanceMin:L.mpNum("mp-balmin"),
    rewardScope:L.mpVal("mp-rewardscope"),cardType:L.mpVal("mp-cardtype")||"全部",
    segName:L.mpVal("mp-seg").trim(),packGapDays:L.mpNum("mp-packgap"),
    prizes:L.mpVal("mp-prizes").trim(),
    giftLevel:L.mpVal("mp-giftlevel"),giftLevelDays:L.mpNum("mp-giftleveldays"),
    cashbackPct:L.mpNum("mp-cashback"),commissionPct:L.mpNum("mp-commission")});
L.mpData.on=!$("#mp-on")||$("#mp-on").checked;
L.mpOld=(S.memberPromos.filter(function(p){return p.id===mpEditId})[0]);
}
function __fsc2463(L){
if(L.mpOld&&L.mpOld.storeIds)L.mpData.storeIds=L.mpOld.storeIds.slice();
   else if(!L.mpOld&&mpDraft&&mpDraft.storeIds)L.mpData.storeIds=mpDraft.storeIds.slice();
if(!L.mpOld&&S.memberPromos.some(function(p){return p.name===L.mpn})){
    toast("已有同名会员活动，换个名字再保存");$("#mp-name").focus();return null}
if(L.mpOld){Object.assign(L.mpOld,L.mpData);
    log("会员活动","编辑 "+L.mpn);mpEditId="";mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已保存"+(L.mpData.on?"并启用":"（已关闭）")+"："+L.mpn)}
   else{S.memberPromos.unshift(Object.assign({id:uid("mp"),used:0,offTotal:0,revenue:0},L.mpData));
    log("会员活动","新建 "+L.mpn);mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已新建"+(L.mpData.on?"并启用":"（已关闭）")+"："+L.mpn)}
return null
}
function __fsh2457(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2458,__fsc2459,__fsc2460,__fsc2461,__fsc2462,__fsc2463];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2465(L){
ensureMemberCfg();
L.mp=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
L.mp.on=!L.mp.on;
L.mpInModal=(!!document.getElementById("rcp-name"));
render();
flushSave();
if(L.mpInModal){L.__up.mpb3=(document.createElement("button"));
    L.__up.mpb3.setAttribute("data-act","rc-promos-open");L.__up.mpb3.style.display="none";
    document.body.appendChild(L.__up.mpb3);L.__up.mpb3.click();L.__up.mpb3.remove()}
   else revealId("memberPromos");
toast(L.mp.name+(L.mp.on?" 已启用":" 已停用"));
return null
}
function __fsh2464(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2465];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2467(L){
ensureMemberCfg();
L.mpd=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
S.memberPromos=S.memberPromos.filter(function(p){return p.id!==L.id});
if(mpEditId===L.id)mpEditId="";
render();
flushSave();
revealId("memberPromos");
toast("已删除会员活动 "+(L.mpd?L.mpd.name:""));
return null
}
function __fsh2466(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2467];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2471(L){
if(!mpLimitOk(L.__up.__up.mpi,L.m))return {__r:1,v:undefined}
L.qty=(Math.max(1,L.__up.__up.mpi.couponQty||1));L.tpl=(null);
if(L.__up.__up.mpi.couponId)L.tpl=(S.coupons||[]).filter(function(c){
       return c.id===L.__up.__up.mpi.couponId})[0];
}
function __fsc2472(L){
if(L.tpl)for(L.i=(0);L.i<L.qty;L.i++){
       L.c=(issueCouponTo(L.m,L.tpl,"会员活动"));
       if(L.__up.__up.mpi.packGapDays>0&&L.i>0)
        L.c.expireAt=couponDatePlus((L.tpl.days||30)+L.__up.__up.mpi.packGapDays*L.i);
       L.tpl.stock=Math.max(0,(L.tpl.stock||0)-1);L.tpl.issued=(L.tpl.issued||0)+1}
     else if(L.__up.__up.mpi.gift>0)for(L.j=(0);L.j<L.qty;L.j++){
       L.c2=(issueCouponTo(L.m,{name:L.__up.__up.mpi.name,amount:L.__up.__up.mpi.gift,
        threshold:L.__up.__up.mpi.amt||0},"会员活动"));
       if(L.__up.__up.mpi.packGapDays>0&&L.j>0)
        L.c2.expireAt=couponDatePlus(30+L.__up.__up.mpi.packGapDays*L.j)}
}
function __fsc2473(L){
if(L.__up.__up.mpi.type==="开卡礼"){
      if(L.__up.__up.mpi.giftPoints>0){L.m.points=(L.m.points||0)+L.__up.__up.mpi.giftPoints;
       memberLedger(L.m,"开卡礼积分",0,L.__up.__up.mpi.giftPoints,L.__up.__up.mpi.name)}
      if(L.__up.__up.mpi.openBalance>0){L.m.balance+=L.__up.__up.mpi.openBalance;
       L.m.giftBalance=(L.m.giftBalance||0)+L.__up.__up.mpi.openBalance;
       memberLedger(L.m,"开卡礼余额",L.__up.__up.mpi.openBalance,0,L.__up.__up.mpi.name)}}
mpRecordUse(L.__up.__up.mpi,L.m,L.__up.__up.mpi.openBalance||0,0);
L.__up.__up.sentN++
}
function __fsd2470(Lup,__this,__args,m){var L={__up:Lup,__this:__this,__args:__args};L.m=m;var __hs=[__fsc2471,__fsc2472,__fsc2473];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp2469(L){return (function (m){return __fsd2470(L,this,arguments,m)})}
function __fsc2474(L){
if(!L.mpi.gift&&!L.mpi.couponId&&!L.mpi.giftPoints&&!L.mpi.openBalance){
     toast("未填抵扣金额");return null}
L.sentN=(0);
void((L.targets).forEach(__fsp2469(L)));
render();
flushSave();
revealId("memberPromos");
toast("已给 "+L.sentN+" 位"+L.mpi.level+"发券，结账选会员即可抵扣")
}
function __fsc2478(L){
L.sent=(sendMemberSms(L.targets,
     "{姓名} {店名}「"+L.mpi.name+"」："+(L.mpi.desc||"报手机号"),L.mpi.name));
render();
toast(L.sent?"活动短信已进入发送队列 "+L.sent+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录")
}
function __fsc2482(L){
ensureMemberCfg();
ensureMarketingCfg();
L.mpi=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
if(!L.mpi.on){toast("活动已关闭，先启用再发");return null}
if(L.mpi.type==="签到有礼"||L.mpi.type==="抽奖活动"){
    showModal("<h2>"+esc(L.mpi.name)+"</h2>"
     +'<label class="f"><span>会员</span><select id="mp-act-member">'
     +S.members.map(function(m){return '<option value="'+m.id+'">'
       +esc(m.name)+" "+esc(maskPhone(m.phone||""))+"</option>"}).join("")
     +"</select></label>"
     +(L.mpi.type==="抽奖活动"
       ?'<label class="f"><span>本次消费金额</span><input id="mp-draw-amt" type="number" min="0"></label>'
       :"")
     +'<div class="foot"><button class="btn" data-act="close">取消</button>'
     +'<button class="btn pri big" data-act="'
     +(L.mpi.type==="签到有礼"?"mp-signin-do":"mp-draw-do")
     +'" data-id="'+L.mpi.id+'">'
     +(L.mpi.type==="签到有礼"?"签到":"大转盘抽奖")+"</button></div>");
    return null}
L.targets=(S.members.filter(function(m){
    return memberPromoAudienceOk(L.mpi,m)&&!m.blacklist&&m.cardStatus!=="注销"
     &&(L.mpi.type!=="沉睡唤醒"
      ||memDaysSince(memBillStats(m).last||m.joinedAt)>=(L.mpi.wakeDays||S.memberRules.wakeDays||30))}));
if(!L.targets.length){toast("这个等级还没有会员");return null}
}
function __fsc2483(L){
if(["发券活动","券包","开卡礼","沉睡唤醒","圈人发券","评价有礼"].indexOf(L.mpi.type)>=0){var __fshs2476=[__fsc2474],__fso2475=null;for(var __fsi2477=0;__fsi2477<__fshs2476.length;__fsi2477++){__fso2475=__fshs2476[__fsi2477](L);if(__fso2475)break}if(__fso2475){if(__fso2475.__r)return __fso2475;}}else{var __fshs2480=[__fsc2478],__fso2479=null;for(var __fsi2481=0;__fsi2481<__fshs2480.length;__fsi2481++){__fso2479=__fshs2480[__fsi2481](L);if(__fso2479)break}if(__fso2479){if(__fso2479.__r)return __fso2479;}}
return null
}
function __fsh2468(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2482,__fsc2483];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2485(L){
ensureMemberCfg();
ensureMarketingCfg();
L.sp=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
L.sm=(memberById(($("#mp-act-member")||{}).value));
if(!L.sp||!L.sm)return null
L.sr=(mpSignin(L.sp,L.sm));
closeModal();
render();
flushSave();
revealId("memberPromos");
toast(L.sr.ok?L.sm.name+" 签到成功，连续 "+L.sr.streak+" 天"
     +(L.sr.granted?"，奖励已到账":""):L.sr.msg);
return null
}
function __fsh2484(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2485];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2487(L){
ensureMemberCfg();
ensureMarketingCfg();
L.dp=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
L.dm=(memberById(($("#mp-act-member")||{}).value));
L.damt=(parseFloat(($("#mp-draw-amt")||{}).value)||0);
if(!L.dp||!L.dm)return null
if(L.dp.amt>0&&L.damt<L.dp.amt){toast("消费满 "+L.dp.amt+" 才能抽奖");return null}
if(!mpLimitOk(L.dp,L.dm)){toast("已达活动限次/名额/预算");return null}
L.prizes=((L.dp.prizes||"").split(/[,，、]/).map(function(x){
     return x.trim()}).filter(Boolean).slice(0,8));
if(!L.prizes.length){toast("先在活动设置里填抽奖奖项");return null}
L.prize=(L.prizes[Math.floor(Math.random()*L.prizes.length)]);
issueCouponTo(L.dm,{name:L.dp.name+"·"+L.prize,amount:L.dp.gift||0,threshold:0},
    "抽奖活动");
mpRecordUse(L.dp,L.dm,0,L.damt);
closeModal();
render();
flushSave();
revealId("memberPromos");
toast(L.dm.name+" 抽中："+L.prize);
return null
}
function __fsh2486(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2487];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2489(L){
L.gn=(($("#mpg-new-name").value||"").trim());
L.gr=(parseFloat($("#mpg-new-rate").value)||0);
if(!L.gn){toast("填分组名字");return null}
if(!(L.gr>0&&L.gr<10)){toast("折扣填 0 到 10 之间，如 8");return null}
if(mpGroups().some(function(g){return g.name===L.gn})){toast("已有同名分组");return null}
L.ng=({id:uid("mpg"),name:L.gn,rate:L.gr,dishIds:S.dishes.map(function(d){return d.id})});
window._mpEditGroup=L.ng.id;
mpGroups().push(L.ng);
window._mpPreviewGroup=L.ng.id;
log("会员价分组","新建 "+L.gn+" "+L.gr+"折");
save();
render();
revealId("memberPrice");
toast("已新建分组："+L.gn+" "+L.gr+"折");
return null
}
function __fsh2488(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2489];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2491(L){
L.gg=(mpGroups().filter(function(g){return g.id===L.id})[0]);
if(!L.gg)return null
L.gn2=(($("#mpg-name-"+L.id).value||"").trim());L.gr2=(parseFloat($("#mpg-rate-"+L.id).value)||0);
if(!L.gn2){toast("填分组名字");return null}
if(!(L.gr2>0&&L.gr2<10)){toast("折扣填 0 到 10 之间，如 8");return null}
L.gg.name=L.gn2;
L.gg.rate=L.gr2;
window._mpPreviewGroup=L.id;
log("会员价分组","改 "+L.gn2+" "+L.gr2+"折");
save();
render();
revealId("memberPrice");
toast("分组已保存："+L.gn2+" "+L.gr2+"折");
return null
}
function __fsh2490(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2491];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2493(L){
L.gd=(mpGroups().filter(function(g){return g.id===L.id})[0]);
if(!L.gd)return null
L.cnt=(S.members.filter(function(m){return m.mpGroupId===L.id}).length);
if(!confirm("删除分组「"+L.gd.name+"」？"+(L.cnt?L.cnt+" 个会员将改为不分组，结账用逐道会员价。":"")))return null
S.memberRules.priceGroups=mpGroups().filter(function(g){return g.id!==L.id});
S.members.forEach(function(m){if(m.mpGroupId===L.id)m.mpGroupId=""});
if(window._mpPreviewGroup===L.id)window._mpPreviewGroup="";
log("会员价分组","删除 "+L.gd.name);
save();
render();
revealId("memberPrice");
toast("分组已删除："+L.gd.name);
return null
}
function __fsh2492(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2493];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2495(L){
window._mpEditGroup=L.id;
window._mpPreviewGroup=L.id;
render();
revealId("memberPrice");
return null
}
function __fsh2494(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2495];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2497(L){
L.gc=(mpGroups().filter(function(g){return g.id===L.id})[0]);
if(!L.gc)return null
L.cn=(L.gc.name+"副本");L.ci=(2);
while(mpGroups().some(function(g){return g.name===L.cn})){L.cn=L.gc.name+"副本"+L.ci;L.ci++}
L.nc=({id:uid("mpg"),name:L.cn,rate:L.gc.rate,
    dishIds:Array.isArray(L.gc.dishIds)?L.gc.dishIds.slice():S.dishes.map(function(d){return d.id})});
mpGroups().push(L.nc);
window._mpEditGroup=L.nc.id;
window._mpPreviewGroup=L.nc.id;
log("会员价分组","复制 "+L.gc.name+" → "+L.cn);
save();
render();
revealId("memberPrice");
toast("已复制分组："+L.cn+"，改名字折扣勾选再保存");
return null
}
function __fsh2496(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2497];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2499(L){
window._mpPreviewGroup=L.id;
render();
revealId("memberPrice");
return null
}
function __fsh2498(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2499];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMpAct=Object.create(null);
__T_handleMpAct["mp-focus"]=function(Lup,act,el,id){return __fsh2447(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-edit"]=function(Lup,act,el,id){return __fsh2449(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-edit-cancel"]=function(Lup,act,el,id){return __fsh2451(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-copy"]=function(Lup,act,el,id){return __fsh2453(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-copy-text"]=function(Lup,act,el,id){return __fsh2455(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-add"]=function(Lup,act,el,id){return __fsh2457(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-toggle"]=function(Lup,act,el,id){return __fsh2464(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-del"]=function(Lup,act,el,id){return __fsh2466(Lup,this,arguments,act,el,id)};
__T_handleMpAct["mp-issue"]=function(Lup,act,el,id){return __fsh2468(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-signin-do"]=function(Lup,act,el,id){return __fsh2484(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-draw-do"]=function(Lup,act,el,id){return __fsh2486(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-add"]=function(Lup,act,el,id){return __fsh2488(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-save"]=function(Lup,act,el,id){return __fsh2490(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-del"]=function(Lup,act,el,id){return __fsh2492(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-dishes"]=function(Lup,act,el,id){return __fsh2494(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-copy"]=function(Lup,act,el,id){return __fsh2496(Lup,this,arguments,act,el,id)};
__T_handleMpAct["mp-group-preview"]=function(Lup,act,el,id){return __fsh2498(Lup,this,arguments,act,el,id)};
function handleMpAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleMpAct,L.act)?__T_handleMpAct[L.act]:__T_handleMpAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：账单模块动作（原 switch 内 bill- 分支原样搬出） */
function __fsc2398(L){
billF={from:$("#bf-from").value,to:$("#bf-to").value,table:$("#bf-table").value.trim(),pay:$("#bf-pay").value,shift:($("#bf-shift")||{}).value||"全部班次"};
billLimit=50;
billDbQuery(billF.from,billF.to);
render();
return null
}
function __fsh2397(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2398];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2400(L){
L._bd=(parseInt(L.el.getAttribute("data-v"),10)||0);
L._bt=(new Date());
L._bf=(new Date(Date.now()-(L._bd-1)*864e5));
L._fmt=(function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")});
billF.from=L._fmt(L._bf);
billF.to=L._fmt(L._bt);
billF.shift="全部班次";
billLimit=50;
billDbQuery(billF.from,billF.to);
render();
return null
}
function __fsh2399(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2400];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2402(L){
billLimit+=50;
render();
return null
}
function __fsh2401(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2402];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2404(L){
billF={from:"",to:"",table:"",pay:"全部",shift:"全部班次"};
billLimit=50;
billDbQuery("","");
render();
return null
}
function __fsh2403(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2404];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2406(L){
billDetail(S.bills.filter(function(b){return b.id===L.id})[0]);
return null
}
function __fsh2405(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2406];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2408(L){
invoiceModal(S.bills.filter(function(b){return b.id===L.id})[0]);
return null
}
function __fsh2407(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2408];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2410(L){
L._ib=(S.bills.filter(function(b){return b.id===L.id})[0]);
L._ir=(invoiceIssue(L._ib,{title:($("#inv-m-title")||{}).value,
    taxNo:($("#inv-m-tax")||{}).value,email:($("#inv-m-email")||{}).value}));
toast(L._ir.msg);
if(L._ir.ok){save();closeModal();render()}
return null
}
function __fsh2409(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2410];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2412(L){
L._rb=(S.bills.filter(function(b){return b.id===L.id})[0]);
L._rr=(invoiceRed(L._rb,null,(($("#inv-red-reason")||{}).value||"").trim()||"手动红冲"));
toast(L._rr.msg);
if(L._rr.ok){save();closeModal();render()}
return null
}
function __fsh2411(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2412];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2414(L){
L._bp=(S.bills.filter(function(b){return b.id===L.id})[0]);
if(L._bp){L._bp.reprintCount=(L._bp.reprintCount||0)+1;L._bp.reprintAt=localToday()+" "+nowT();
    log("补打账单",L._bp.id+" "+L._bp.label+" 第"+L._bp.reprintCount+"次 "+L._bp.reprintAt);save();
    L.__up._rt=("【补打 第"+L._bp.reprintCount+"次 "+L._bp.reprintAt+"】\n"+receiptText(L._bp));
    _printNowText=L.__up._rt;
    ensurePrintRecords();
    L.__up._orig=((S.printRecords||[]).filter(function(r){
      return r.kind==="前台"&&(r.title||"").indexOf(L._bp.id)>=0})[0]);
    window._reprintPrinterId=L.__up._orig?L.__up._orig.printerId:"";
    showModal("<h2>补打预览 · "+L._bp.id+"</h2>"+receiptHtml(L.__up._rt)
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn teal big" data-act="print-now">打印补打单</button></div>');renderQrs()}
return null
}
function __fsh2413(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2414];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2416(L){
L.b=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.b){toast("账单不存在");return null}
if(isDayLocked(billBizDate(L.b))&&!isBossRole()){toast(billBizDate(L.b)+" 已日结锁定，退菜改账要老板权限");return null}
if(L.b.voided||L.b.refunded){toast("这单已退单，不能再退菜");return null}
L._idx=(parseInt(L.el.getAttribute("data-idx"),10));L.bi=((L.b.items||[])[L._idx]);
if(!L.bi){toast("这道菜不存在");return null}
if(L.bi.status==="returned"){toast("这道菜已经退过了，不能重复退");return null}
if(isGiftItem(L.bi)){toast("赠菜不能退菜退款");return null}
applyBillVoid(L.b,[{idx:L._idx,qty:L.bi.qty}],function(){billDetail(L.b)});
return null
}
function __fsh2415(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2416];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2418(L){
billVoidModal(S.bills.filter(function(x){return x.id===L.id})[0]);
return null
}
function __fsh2417(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2418];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2420(L){
L.bp=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.bp){toast("账单不存在");return null}
L.sel=(billVoidSel(L.bp));
if(!L.sel.length){toast("先勾选要退的菜品");return null}
applyBillVoid(L.bp,L.sel);
return null
}
function __fsh2419(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2420];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2422(L){
L.ba=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.ba){toast("账单不存在");return null}
applyBillVoid(L.ba,null);
return null
}
function __fsh2421(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2422];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2427(L){
L.__up.__up.b3._refunding=false;
L.__up.__up.b3._refundPending=false;
L.__up.__up.b3._refundSupAuthed=false;
delete L.__up.__up.b3._pendingRefundKey;
L.__up.__up.b3.refunded=true;
L.__up.__up.b3.voided=true;
couponReturnOnRefund(L.__up.__up.b3);
L.__up.__up.b3.refundAmt=Math.round(((L.__up.__up.b3.refundAmt||0)+L.__up.__up._rfAmt)*100)/100;
L.__up.__up.b3.voidedAmt=Math.round(((L.__up.__up.b3.voidedAmt||0)+L.__up.__up._rfAmt)*100)/100;
if(!Array.isArray(L.__up.__up.b3.refundPays))L.__up.__up.b3.refundPays=[];
if(Array.isArray(L.__up.__up.b3.comboPays)&&L.__up.__up.b3.comboPays.length&&L.__up.__up._rfChannel>0){
     L._cs3=(L.__up.__up.b3.comboPays.reduce(function(a,cp){
      return a+(cp.amount||0)},0));L._cd3=(0);
     L.__up.__up.b3.comboPays.forEach(function(cp,ci){
      var _a3=ci===L.__up.__up.b3.comboPays.length-1
       ?Math.round((L.__up.__up._rfChannel-L._cd3)*100)/100
       :(L._cs3>0?Math.round(L.__up.__up._rfChannel*(cp.amount||0)/L._cs3*100)/100:0);
      L._cd3=Math.round((L._cd3+_a3)*100)/100;
      if(_a3>0)L.__up.__up.b3.refundPays.push({method:cp.method,amount:_a3})})}
    else if(L.__up.__up._rfChannel>0)
     L.__up.__up.b3.refundPays.push({method:L.__up.__up.b3.method||"现金",amount:L.__up.__up._rfChannel});
if(L.__up.__up._rfCalc.refundBal>0)
     L.__up.__up.b3.refundPays.push({method:"会员余额",amount:L.__up.__up._rfCalc.refundBal});
}
