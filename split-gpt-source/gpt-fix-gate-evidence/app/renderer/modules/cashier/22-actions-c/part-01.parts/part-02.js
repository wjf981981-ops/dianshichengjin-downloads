function __fsc2791(L){
S.theme.nameBg={};
save();
applyNameBg();
render();
toast("用户名字背景已恢复默认");
return null
}
function __fsh2790(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2791];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2793(L){
if(!S.theme.tableLayout)S.theme.tableLayout={};
delete S.theme.tableLayout.cardW;
delete S.theme.tableLayout.cardH;
save();
render();
toast("桌台卡已恢复自动大小");
return null
}
function __fsh2792(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2793];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2795(L){
if(!S.theme)S.theme={};
S.theme.tblFont=112;
applyTheme();
save();
render();
toast("桌台卡字大小已恢复默认");
return null
}
function __fsh2794(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2795];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2797(L){
L.bgK=(L.el.getAttribute("data-k"));L.bgV=(L.el.getAttribute("data-v"));
if(!S.theme.tableBg)S.theme.tableBg={};
if(!S.theme.tableBg[L.bgK])S.theme.tableBg[L.bgK]={};
S.theme.tableBg[L.bgK].mode=L.bgV;
applyTheme();
save();
render();
toast("桌台卡背景已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[L.bgK]||L.bgK)
    +" · "+({rainbow:"彩虹",solid:"单色",none:"无"}[L.bgV]||L.bgV));
return null
}
function __fsh2796(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2797];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2799(L){
L.bdK=(L.el.getAttribute("data-k"));L.bdV=(L.el.getAttribute("data-v"));
if(!S.theme.tableBorder)S.theme.tableBorder={};
S.theme.tableBorder[L.bdK]=L.bdV;
applyTheme();
save();
render();
toast("桌台边框已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[L.bdK]||L.bdK)
    +" · "+({rainbow:"彩虹边",solid:"颜色边",none:"无边"}[L.bdV]||L.bdV));
return null
}
function __fsh2798(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2799];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2801(L){
L.bgAllV=(L.el.getAttribute("data-v"));
if(!S.theme.tableBg)S.theme.tableBg={};
["free","busy","prebill","reserved","paid"].forEach(function(k){
    if(!S.theme.tableBg[k])S.theme.tableBg[k]={};
    S.theme.tableBg[k].mode=L.bgAllV});
applyTheme();
save();
render();
toast(L.bgAllV==="rainbow"?"桌台卡背景已全部彩虹":"桌台卡背景已全部单色");
return null
}
function __fsh2800(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2801];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2803(L){
L.bdAllV=(L.el.getAttribute("data-v"));
if(!S.theme.tableBorder)S.theme.tableBorder={};
["free","busy","prebill","reserved","paid"].forEach(function(k){
    S.theme.tableBorder[k]=L.bdAllV});
applyTheme();
save();
render();
toast(L.bdAllV==="rainbow"?"桌台边框已全部彩虹边":"桌台边框已全部颜色边");
return null
}
function __fsh2802(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2803];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2805(L){
S.store.logo="";
render();
toast("店标已去掉");
return null
}
function __fsh2804(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2805];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2807(L){
S.store.qr="";
render();
toast("已改回自动生成办会员二维码");
return null
}
function __fsh2806(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2807];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2809(L){
ensureMemberCfg();
L._npk=({id:uid("pk"),name:"新建储值套餐",tag:"新建",amt:500,gift:30,points:500,on:false});
S.rechargePacks.push(L._npk);
render();
flushSave();
revealId("pack-"+L._npk.id);
toast("已新建储值套餐（未启用），改名填好保存后再打开启用开关");
return null
}
function __fsh2808(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2809];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2811(L){
ensureMemberCfg();
if(copyLockHit("pack:"+L.id))return null
L.pkc=(S.rechargePacks.filter(function(x){return x.id===L.id})[0]);
if(!L.pkc)return null
L.pkd=(JSON.parse(JSON.stringify(L.pkc)));
L.pkd.id=uid("pk");
L.pkd.on=false;
L.pkd.name=cloneCopyName(S.rechargePacks,L.pkc.name,
   "充"+(L.pkc.amt||0)+"送"+(L.pkc.gift||0));
S.rechargePacks.splice(S.rechargePacks.indexOf(L.pkc)+1,0,L.pkd);
log("复制储值套餐",L.pkd.name);
render();
flushSave();
revealId("pack-"+L.pkd.id);
L.pn2=(document.getElementById("pk-name-"+L.pkd.id));
if(L.pn2)setTimeout(function(){L.pn2.focus();L.pn2.select()},350);
toast("已复制套餐（已关闭）：改名、时间、门店后点保存，再打开启用开关");
return null
}
function __fsh2810(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2811];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2813(L){
ensureMemberCfg();
L.pkt2=(S.rechargePacks.filter(function(x){return x.id===L.id})[0]);
if(!L.pkt2)return null
copyTextAll(packCopyText(L.pkt2),"套餐内容已复制");
return null
}
function __fsh2812(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2813];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2815(L){
ensureMemberCfg();
L._closed=(S.rechargePacks.filter(function(x){return !x.on}));
if(!L._closed.length){toast("没有已关闭的储值套餐");return null}
if(!confirm("批量清除 "+L._closed.length+" 个已关闭储值套餐？\n"
   +L._closed.map(function(x){return x.name||("充"+x.amt+"送"+x.gift)}).join("、")))return null
S.rechargePacks=S.rechargePacks.filter(function(x){return x.on});
log("批量清已关闭储值套餐",L._closed.length+"个");
render();
flushSave();
revealId("memberPacks");
toast("已清除 "+L._closed.length+" 个已关闭储值套餐");
return null
}
function __fsh2814(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2815];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2817(L){
window._packEdit=window._packEdit===L.id?"":L.id;
render();
revealId("pack-"+L.id);
return null
}
function __fsh2816(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2817];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2819(L){
ensureMemberCfg();
L.pkt=(S.rechargePacks.filter(function(x){return x.id===L.id})[0]);
if(L.pkt){L.pkt.on=!L.pkt.on;render();
    toast("储值套餐充"+L.pkt.amt+"送"+L.pkt.gift+(L.pkt.on?" 已启用":" 已关闭"))}
return null
}
function __fsh2818(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2819];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2821(L){
ensureMemberCfg();
L.pks=(S.rechargePacks.filter(function(x){return x.id===L.id})[0]);
if(L.pks){L.__up.pv=(function(k){var e=document.getElementById("pk-"+k+"-"+L.id);
      return e?e.value:""});
    L.__up.pn=(function(k){return parseFloat(L.__up.pv(k))||0});
    L.__up._pkAmt=(L.__up.pn("amt"));L.__up._pkGift=(L.__up.pn("gift"));L.__up._pkPts=(parseInt(L.__up.pv("points"),10)||0);
    if(!(L.__up._pkAmt>0)||L.__up._pkAmt>100000){toast("储值额要大于0、最多100000，先改对再保存");return null}
    if(L.__up._pkGift<0||L.__up._pkGift>100000){toast("赠送额不能是负数、最多100000，先改对再保存");return null}
    if(L.__up._pkPts<0||L.__up._pkPts>1000000){toast("赠积分不能是负数、最多1000000，先改对再保存");return null}
    L.pks.name=L.__up.pv("name").trim();L.pks.amt=L.__up._pkAmt;L.pks.gift=L.__up._pkGift;
    L.pks.points=L.__up._pkPts;
    L.pks.giftMode=L.__up.pv("giftmode");L.pks.giftRatio=L.__up.pn("giftratio");
    L.pks.pointsMode=L.__up.pv("pointsmode");L.pks.pointsRatio=L.__up.pn("pointsratio");
    L.pks.giftDays=L.__up.pn("giftdays");L.pks.balanceValidDays=L.__up.pn("baldays");
    L.pks.level=L.__up.pv("level");L.pks.storeScope=L.__up.pv("store");
    L.pks.storeUniversal=L.__up.pv("universal")!=="0";
    L.pks.couponId=L.__up.pv("coupon");L.pks.couponQty=Math.max(1,L.__up.pn("couponqty")||1);
    L.__up.pkDish=(dishById(L.__up.pv("dish")));
    L.pks.giftDishId=L.__up.pv("dish");L.pks.giftDishName=L.__up.pkDish?L.__up.pkDish.name:"";
    L.pks.perLimit=L.__up.pn("perlimit");L.pks.maxRechargeTimes=L.__up.pn("maxtimes");
    L.pks.firstRechargeOnly=L.__up.pv("firstonly")==="1";
    L.pks.start=L.__up.pv("start");L.pks.end=L.__up.pv("end");
    L.pks.showCycle=L.__up.pv("showcycle");
    L.pks.showDay=L.__up.pv("showday")===""?null:parseInt(L.__up.pv("showday"),10);
    L.pks.refundRule=L.__up.pv("refundrule");L.pks.consumeOrder=L.__up.pv("order");
    L.pks.invoice=L.__up.pv("invoice")!=="0";
    L.pks.multipleRule=Math.min(5,Math.max(0,L.__up.pn("multiple")));
    L.pks.firstUsePct=L.__up.pn("firstusepct");
    L.pks.autoMatchDown=L.__up.pv("automatch")!=="0";
    L.pks.tag=L.__up.pv("tag").trim();L.pks.sort=L.__up.pn("sort");
    render();flushSave();toast("储值套餐已保存")}
return null
}
function __fsh2820(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2821];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2823(L){
ensureMemberCfg();
S.rechargePacks=S.rechargePacks.filter(function(x){return x.id!==L.id});
render();
toast("套餐已删除");
return null
}
function __fsh2822(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2823];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleDecorUiAct=Object.create(null);
__T_handleDecorUiAct["hero-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2728(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["lp-emoji"]=function(Lup,act,el,id,ctx,t,e){return __fsh2730(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["lp-emoji-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh2732(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["lp-avatar-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2734(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["lp-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2736(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["fab-restore"]=function(Lup,act,el,id,ctx,t,e){return __fsh2738(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-jump"]=function(Lup,act,el,id,ctx,t,e){return __fsh2740(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2742(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["mini-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh2744(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-pick-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh2746(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-pick-card"]=function(Lup,act,el,id,ctx,t,e){return __fsh2748(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-pick-ok"]=function(Lup,act,el,id,ctx,t,e){return __fsh2750(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-icon-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh2752(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-icon-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2754(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-tutor-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2756(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-tutor-prev"]=function(Lup,act,el,id,ctx,t,e){return __fsh2758(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["mini-tutor-next"]=function(Lup,act,el,id,ctx,t,e){return __fsh2760(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["custom-text-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2762(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["custom-text-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2764(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["top-edit"]=function(Lup,act,el,id,ctx,t,e){return __fsh2766(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["top-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2768(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["plan-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2770(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["plan-auto"]=function(Lup,act,el,id,ctx,t,e){return __fsh2773(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["plan-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh2776(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["tbl-field-down"]=function(Lup,act,el,id,ctx,t,e){return __fsh2778(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["glow-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2780(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["island-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh2782(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["outfit-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2784(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-layout"]=function(Lup,act,el,id,ctx,t,e){return __fsh2786(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["namebg-preset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2788(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["namebg-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2790(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-size-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2792(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["tbl-font-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2794(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-bg-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh2796(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-border-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh2798(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-bg-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh2800(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-border-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh2802(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["rp-logo-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2804(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["rp-qr-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2806(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2808(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["pack-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh2810(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-copy-text"]=function(Lup,act,el,id,ctx,t,e){return __fsh2812(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-clear-closed"]=function(Lup,act,el,id,ctx,t,e){return __fsh2814(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-edit-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2816(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2818(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2820(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh2822(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-field-up"]=__T_handleDecorUiAct["tbl-field-down"];
function handleDecorUiAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleDecorUiAct,L.act)?__T_handleDecorUiAct[L.act]:__T_handleDecorUiAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：主题界面模块动作（原 switch 内分支原样搬出） */
function __fsc2627(L){
L.hb1=(ensureHabits());
L.hb1.prepay=!L.hb1.prepay;
save();
render();
toast(L.hb1.prepay?"先付费已开：先结账再出餐":"已改后付费");
return null
}
function __fsh2626(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2627];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2629(L){
L.hb2=(ensureHabits());
L.hb2.bellCount++;
L.hb2.lastBell=nowT();
try{L.__up.AC=(window.AudioContext||window.webkitAudioContext);
    if(L.__up.AC){L.ctx=(new L.__up.AC());L.__up.o=(L.ctx.createOscillator());L.__up.g=(L.ctx.createGain());
     L.__up.o.frequency.value=1568;L.__up.o.connect(L.__up.g);L.__up.g.connect(L.ctx.destination);
     L.__up.g.gain.setValueAtTime(0.25,L.ctx.currentTime);
     L.__up.g.gain.exponentialRampToValueAtTime(0.001,L.ctx.currentTime+0.9);
     L.__up.o.start();L.__up.o.stop(L.ctx.currentTime+0.9)}}catch(e){}
log("服务铃","呼叫服务员 第 "+L.hb2.bellCount+" 次");
save();
render();
toast("🔔 服务铃：服务员马上到");
return null
}
function __fsh2628(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2629];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2631(L){
L.hb3=(ensureHabits());
if(!S.fastCart.length){toast("订单是空的，先选餐再发行餐券");return null}
L.tAmt=(orderTotal(S.fastCart));
L.tCode=("食券-"+String(L.hb3.tickets.length+1).padStart(3,"0"));
L.hb3.tickets.unshift({id:uid("tk"),code:L.tCode,amount:L.tAmt,
    status:"未使用",time:nowT(),
    items:S.fastCart.map(function(i){return i.name+"×"+i.qty}).join("、")});
S.fastCart=[];
log("餐券",L.tCode+" "+money(L.tAmt));
save();
render();
toast("餐券 "+L.tCode+" 已发行 "+money(L.tAmt));
return null
}
function __fsh2630(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2631];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2633(L){
L.tk=(ensureHabits().tickets.filter(function(t){return t.id===L.id})[0]);
if(L.tk){L.tk.status="已核销";log("餐券核销",L.tk.code+" "+money(L.tk.amount));
    save();render();toast(L.tk.code+" 已核销，出餐")}
return null
}
function __fsh2632(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2633];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2635(L){
L.hb4=(ensureHabits());
L.rateEl=(document.getElementById("habit-tax-rate"));
L.hb4.taxRate=parseFloat(L.rateEl?L.rateEl.value:L.hb4.taxRate)||0;
S.fastCart=S.fastCart.filter(function(i){
    return i.name.indexOf("税费")!==0});
L.taxAmt=(Math.round(habitBaseTotal()*L.hb4.taxRate)/100);
if(L.taxAmt>0)S.fastCart.push({key:uid("i"),dishId:"",
    name:"税费 Tax "+L.hb4.taxRate+"%",price:L.taxAmt,qty:1,note:"",status:"new"});
save();
render();
toast("税费 "+money(L.taxAmt)+" 已加入");
return null
}
function __fsh2634(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2635];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2637(L){
L.hb5=(ensureHabits());
L.hb5.tipPct=parseInt(L.el.getAttribute("data-v"),10)||18;
S.fastCart=S.fastCart.filter(function(i){
    return i.name.indexOf("小费")!==0});
L.tipAmt=(Math.round(habitBaseTotal()*L.hb5.tipPct)/100);
if(L.tipAmt>0)S.fastCart.push({key:uid("i"),dishId:"",
    name:"小费 Tip "+L.hb5.tipPct+"%",price:L.tipAmt,qty:1,note:"",status:"new"});
save();
render();
toast("小费 "+L.hb5.tipPct+"% "+money(L.tipAmt)+" 已加入");
return null
}
function __fsh2636(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2637];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2639(L){
ensureHabits().splitN=parseInt(L.el.getAttribute("data-v"),10)||2;
save();
render();
return null
}
function __fsh2638(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2639];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2641(L){
L._go=(orderOf(L.ctx));L._gi=(L._go.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
if(L._gi&&!isGiftItem(L._gi)){
    L.__up._gAmt=(Math.round((orderGiftTotal(L._go)+(L._gi.price||0)*(L._gi.qty||0))*100)/100);
    L.__up._gMsg=(limitCheck("giftAmt",L.__up._gAmt,"赠菜"));
    if(L.__up._gMsg){L.__up._gk=(L._gi.key);L.__up._gctx=(L.ctx);
     supAuthModal("赠菜超限",L.__up._gMsg+"。本单赠菜合计 "+money(L.__up._gAmt),
      function(){authLog("赠菜超限","本单赠菜合计 "+money(L.__up._gAmt));doGiftDish(L.__up._gctx,L.__up._gk)});
     return null}}
doGiftDish(L.ctx,L.el.getAttribute("data-k"));
if(L.el.getAttribute("data-from")==="gift-list"){
    L.__up._glb=(document.querySelector('[data-act="gift-list"]'));if(L.__up._glb)L.__up._glb.click()}
return null
}
function __fsh2640(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2641];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2643(L){
if(!L.t)return null
L.gis=((L.t.order||[]).filter(function(i){return i.status!=="returned"
    &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee}));
L._giftSel=(cartSelKeys(L.t));
if(L._giftSel.length){L.__up._gis2=(L.gis.filter(function(i){return L._giftSel.indexOf(i.key)>=0}));
    if(L.__up._gis2.length)L.gis=L.__up._gis2}
if(!L.gis.length){toast("本桌没有可赠的菜");return null}
showModal("<h2>赠菜 · "+esc(tableLabel(L.t))+"</h2>"
    +'<p class="muted">'+(L._giftSel.length?'已勾选：'+cartMixText(L.gis)+'。':'')
    +'待下单、已下单、已上菜都能赠菜，已下单赠菜后厨照做、账单不收费；已退菜不在这里</p>'
    +L.gis.map(function(i){return '<div class="row" style="padding:8px 0;border-bottom:1px solid #e5d9bd"><b class="grow">'+esc(i.name)+'</b><span class="muted">x'+i.qty+" · "+cartStateText(i)+'</span><span class="money">'+money(i.price*i.qty)+'</span><button class="btn" data-act="gift" data-from="gift-list" data-ctx="table" data-k="'+esc(i.key)+'">'+(isGiftItem(i)?"取消赠菜":"赠菜")+'</button></div>'}).join("")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
return null
}
function __fsh2642(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2643];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2645(L){
L._rs=($("#fastSearch"));
if(L._rs){L._rs.focus();L._rs.select()}
toast("扫码枪扫商品条码，或输条码回车");
return null
}
function __fsh2644(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2645];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2647(L){
L._rw=($("#mo-ret-grams"));
if(L._rw){L._rw.focus();L._rw.select();L._rw.scrollIntoView({block:"center"})}else toast("先选称重商品");
return null
}
function __fsh2646(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2647];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2649(L){
L._bp=(modeCfg().bagPrice==null?0.5:+modeCfg().bagPrice);
moAddItem(S.fastCart,"购物袋",L._bp,1,"购物袋");
save();
render();
toast("购物袋 "+money(L._bp)+" 已加入");
return null
}
function __fsh2648(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2649];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2651(L){
L._hi=(S.fastCart.filter(function(i){return i.status!=="returned"&&i.name!=="购物袋"}).slice(-1)[0]);
if(!L._hi){toast("先扫一件要加热的商品");return null}
if((L._hi.note||"").indexOf("加热")<0)L._hi.note=((L._hi.note||"")+" 加热").trim();
save();
render();
toast(L._hi.name+" 已标记加热");
return null
}
function __fsh2650(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2651];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2653(L){
showModal("<h2>查价</h2>"
   +'<div class="row"><input id="retail-price-q" class="grow" placeholder="扫条码或输商品名">'
   +'<button class="btn pri big" data-act="retail-price-go">查价</button></div>'
   +'<div id="retail-price-r" style="margin-top:12px"></div>'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
L._rp=($("#retail-price-q"));
if(L._rp)L._rp.focus()
return null
}
function __fsh2652(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2653];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2655(L){
L._q=((($("#retail-price-q")||{}).value||"").trim());
L._d=(S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===L._q})[0]
    ||S.dishes.filter(function(x){return x.name.indexOf(L._q)>=0})[0]);
L._r=($("#retail-price-r"));
if(L._r)L._r.innerHTML=L._d?'<div class="info-grid"><div><span>商品</span><b>'+esc(L._d.name)+'</b></div>'
    +'<div><span>零售价</span><b>'+money(L._d.price)+'</b></div>'
    +'<div><span>会员价</span><b>'+((L._d.member||L._d.memberPrice)?money(L._d.member||L._d.memberPrice):"—")+'</b></div>'
    +'<div><span>条码</span><b>'+esc(L._d.barcode||"未绑")+'</b></div></div>'
    :'<p class="muted">没找到这个商品</p>';
return null
}
function __fsh2654(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2655];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2657(L){
L._lb=((S.bills||[])[0]);
if(L._lb)receiptModal(L._lb);else toast("还没有已结账小票");
return null
}
function __fsh2656(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2657];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2659(L){
couponVerifyFromInput("checkout","手动输入");
return null
}
