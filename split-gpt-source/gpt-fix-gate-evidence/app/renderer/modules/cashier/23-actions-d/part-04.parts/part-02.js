function __fsc4053(L){
if(L.nm.cardFee>0)memberLedger(L.nm,"开卡费",L.nm.cardFee,0,"扫码办会员");
L.scGift=(memApplySchemeGift(L.nm,"扫码办会员"));
mpApplyOpenGift(L.nm);
L.openGift=(S.promos&&S.promos.filter(function(p){
    return p.type==="开卡礼"&&promoActiveNow(p)})[0]);
if(L.openGift)mktIssueCoupon(L.openGift,L.nm,"开卡礼");
log("扫码办会员",L.nm.name+" "+L.jp+" "+L.nm.cardNo);
announce("reserve","新会员 "+L.nm.name+" 扫码办会员成功");
joinDone={m:L.nm,existing:false};
render();
toast(L.scGift?"办会员成功，"+L.scGift.name+"赠送已自动到账":"办会员成功");
return null
}
function __fsh4050(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4051,__fsc4052,__fsc4053];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4055(L){
ensureMemberCfg();
L.asM=(memberById(($("#as-member")||{}).value));
if(!L.asM){toast("先选会员");return null}
if(L.asM.blacklist||L.asM.cardStatus==="注销"){toast("该会员黑名单/已注销，不能售卡");return null}
L.asKind=(($("#as-kind")||{}).value||"次卡");
L.asName=((($("#as-name")||{}).value||"").trim()||L.asKind);
L.asPrice=(parseFloat(($("#as-price")||{}).value)||0);
}
function __fsc4056(L){
L.asAmt=(parseFloat(($("#as-amount")||{}).value)||0);
L.asDisc=(parseFloat(($("#as-disc")||{}).value)||0);
L.asTh=(parseFloat(($("#as-th")||{}).value)||0);
L.asUses=(parseInt(($("#as-uses")||{}).value,10)||1);
L.asValid=(parseInt(($("#as-valid")||{}).value,10)||0);
L.asPay=(($("#as-pay")||{}).value||"微信");
}
function __fsc4057(L){
if((L.asKind==="礼品卡"||L.asKind==="储值卡")&&!(L.asAmt>0)){
    toast("填礼品卡/储值卡面额（要大于 0）");return null}
if(!(L.asPrice>0)){
    L.__up._asSig=(L.asM.id+"|"+L.asKind+"|"+L.asName+"|"+L.asAmt);
    if(window._asFreeSig!==L.__up._asSig||Date.now()-(window._asFreeAt||0)>8000){
     window._asFreeSig=L.__up._asSig;window._asFreeAt=Date.now();
     toast("售价 0 元是免费发卡，确认的话 8 秒内再点一次售卖发卡");return null}
    window._asFreeSig=""}
L.asV=(function(i){return (document.getElementById(i)||{}).value||""});
L.asN=(function(i){return parseFloat(L.asV(i))||0});
L.asSellStart=(L.asV("as-sellstart"));L.asSellEnd=(L.asV("as-sellend"));
if(L.asSellStart&&localToday()<L.asSellStart){toast("还没到售卖开始日期");return null}
}
function __fsc4058(L){
if(L.asSellEnd&&localToday()>L.asSellEnd){toast("已过售卖结束日期");return null}
L.asStock=(L.asN("as-stock"));
if(!S.assetStock)S.assetStock={};
L.asStockKey=(L.asKind+"|"+L.asName);
if(L.asStock>0){
    if(S.assetStock[L.asStockKey]==null)S.assetStock[L.asStockKey]=L.asStock;
    if(S.assetStock[L.asStockKey]<=0){toast("库存不足");return null}
    S.assetStock[L.asStockKey]--}
L.asDish=(dishById(L.asV("as-dish")));
L.asExtra=({dishId:L.asV("as-dish"),dishName:L.asDish?L.asDish.name:"",
    cat:L.asV("as-cat"),channels:L.asV("as-channels"),
    storeScope:L.asV("as-store")||"全部",
    timeFrom:L.asV("as-tfrom"),timeTo:L.asV("as-tto"),weekdays:L.asV("as-wd").trim(),
    dailyLimit:L.asN("as-dailylimit"),transferable:L.asV("as-transfer")==="1",
    refundRule:L.asV("as-refund")||"proportional",stock:L.asStock,
    sellStart:L.asSellStart,sellEnd:L.asSellEnd,
    renewPrice:L.asN("as-renewprice"),remindDays:L.asN("as-reminddays"),
    color:L.asV("as-color")||"#a97c3f",
    cycle:L.asV("as-cycle"),cycleUses:L.asN("as-cycleuses")});
}
function __fsc4059(L){
if(L.asKind==="礼品卡"||L.asKind==="储值卡"){
    L.asM.balance=Math.round((L.asM.balance+L.asAmt)*100)/100;
    /* 赠送余额只计面额超出售价的部分，售价部分是本金 */
    L.asM.giftBalance=Math.round(((L.asM.giftBalance||0)
     +Math.max(0,L.asAmt-L.asPrice))*100)/100;
    memberLedger(L.asM,"礼品卡",L.asAmt,0,"售卖礼品卡 售价"+L.asPrice+" "+L.asPay)}
   else if(L.asKind==="券包"){
    for(L.ai=(0);L.ai<L.asUses;L.ai++)
     issueCouponTo(L.asM,{name:L.asName+" 满"+L.asTh+"减"+L.asAmt,
      amount:L.asAmt,threshold:L.asTh},"券包");
    memberLedger(L.asM,"券包",0,0,"售卖券包 "+L.asUses+"张 售价"+L.asPrice+" "+L.asPay)}
   else{
    L.asM.cards=L.asM.cards||[];
    L.asM.cards.push(Object.assign({id:uid("card"),kind:L.asKind,name:L.asName,
     amount:L.asAmt,threshold:L.asTh,discount:L.asDisc,
     usesLeft:L.asExtra.cycleUses>0?L.asExtra.cycleUses:L.asUses,
     totalUses:L.asUses,validDays:L.asValid,
     expireAt:L.asValid?addDaysStr(today(),L.asValid):"",status:"正常",
     price:L.asPrice,method:L.asPay,createdAt:today()},L.asExtra));
    memberLedger(L.asM,"权益卡",0,0,"售卖"+L.asKind+" "+L.asName+" 售价"+L.asPrice+" "+L.asPay)}
log("会员资产售卖",L.asM.name+" "+L.asKind+" 售价"+L.asPrice);
render();
revealId("memberAssets");
toast(L.asM.name+" 已办理"+L.asKind+"「"+L.asName+"」售价 "+money(L.asPrice));
return null
}
function __fsh4054(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4055,__fsc4056,__fsc4057,__fsc4058,__fsc4059];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4061(L){
impTplRead();
save();
render();
toast("导入模板设置已保存");
return null
}
function __fsh4060(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4061];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4063(L){
L.itt=(impTplRead());
L.ii=(L.itt.order.indexOf(L.id));L.jj=(L.act==="imp-tpl-up"?L.ii-1:L.ii+1);
if(L.ii>=0&&L.jj>=0&&L.jj<L.itt.order.length){
    L.__up.tmp=(L.itt.order[L.ii]);L.itt.order[L.ii]=L.itt.order[L.jj];L.itt.order[L.jj]=L.__up.tmp}
save();
render();
L.ie=(document.getElementById("memberImportExport"));
if(L.ie)L.ie.scrollIntoView({behavior:"smooth",block:"start"});
return null
}
function __fsh4062(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4063];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4065(L){
L.cu1=(ensureCleanup());
L.cu1.enabled=$("#cl-enabled").checked;
L.cu1.keepDays=parseInt($("#cl-days").value,10)||30;
save();
render();
toast(L.cu1.enabled?"自动清理已开，保留 "+L.cu1.keepDays+" 天":"自动清理已关");
return null
}
function __fsh4064(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4065];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4067(L){
L.ec1=(ensureExpiryCfg());
L.ec1.remind30=$("#ec-remind30").checked;
L.ec1.remind7=$("#ec-remind7").checked;
L.ec1.remind1=$("#ec-remind1").checked;
L.ec1.autoDisable=$("#ec-auto").checked;
L.ec1.graceDays=parseInt($("#ec-grace").value,10)||0;
L._ecs=(currentStore());
if(L._ecs&&(L._ecs.license||L._ecs.licRequired))L.ec1.autoDisable=true;
S.storeAccounts.forEach(function(x){x.remindLoggedFor=""});
log("到期设置","提醒"+[L.ec1.remind30?"30天":"",L.ec1.remind7?"7天":"",
     L.ec1.remind1?"1天":""].filter(Boolean).join("/")
    +" 自动停用"+(L.ec1.autoDisable?"开":"关")+" 宽限"+L.ec1.graceDays+"天");
save();
render();
toast(L.ec1.autoDisable
     ?"已保存：到期"+(L.ec1.graceDays?"宽限 "+L.ec1.graceDays+" 天后":"次日")+"自动停用"
     :"已保存：到期只提醒，不自动停用");
return null
}
function __fsh4066(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4067];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4069(L){
L.cu2=(ensureCleanup());
L.cu2.keepDays=parseInt(($("#cl-days")||{}).value,10)||L.cu2.keepDays||30;
runCleanup(true);
return null
}
function __fsh4068(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4069];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMiscOpsAct=Object.create(null);
__T_handleMiscOpsAct["bulk-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3995(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["bulk-sel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3997(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["bulk-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3999(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["clock-guard-ack"]=function(Lup,act,el,id,ctx,t,e){return __fsh4001(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["save-conflict-retry"]=function(Lup,act,el,id,ctx,t,e){return __fsh4003(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["save-conflict-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh4005(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["save-conflict-reload"]=function(Lup,act,el,id,ctx,t,e){return __fsh4007(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["save-conflict-force"]=function(Lup,act,el,id,ctx,t,e){return __fsh4009(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMiscOpsAct["unlink"]=function(Lup,act,el,id,ctx,t,e){return __fsh4011(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["paid-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh4013(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["sent-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4015(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["invoice-channel-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh4017(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["credit-repay"]=function(Lup,act,el,id,ctx,t,e){return __fsh4019(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["credit-repay-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh4021(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["tp-preview"]=function(Lup,act,el,id,ctx,t,e){return __fsh4023(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["dayclose-settings-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4025(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMiscOpsAct["self-delivery-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4027(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-refresh"]=function(Lup,act,el,id,ctx,t,e){return __fsh4029(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh4031(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["warehouse-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4033(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["warehouse-rename"]=function(Lup,act,el,id,ctx,t,e){return __fsh4035(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["warehouse-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh4038(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["risk-scan"]=function(Lup,act,el,id,ctx,t,e){return __fsh4040(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["sign-settle"]=function(Lup,act,el,id,ctx,t,e){return __fsh4042(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMiscOpsAct["idle-invite"]=function(Lup,act,el,id,ctx,t,e){return __fsh4044(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["join-fab"]=function(Lup,act,el,id,ctx,t,e){return __fsh4046(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["join-again"]=function(Lup,act,el,id,ctx,t,e){return __fsh4048(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["join-submit"]=function(Lup,act,el,id,ctx,t,e){return __fsh4050(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["asset-sell"]=function(Lup,act,el,id,ctx,t,e){return __fsh4054(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-tpl-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4060(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-tpl-down"]=function(Lup,act,el,id,ctx,t,e){return __fsh4062(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["cleanup-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4064(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMiscOpsAct["expiry-cfg-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4066(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["cleanup-now"]=function(Lup,act,el,id,ctx,t,e){return __fsh4068(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-tpl-up"]=__T_handleMiscOpsAct["imp-tpl-down"];
function handleMiscOpsAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleMiscOpsAct,L.act)?__T_handleMiscOpsAct[L.act]:__T_handleMiscOpsAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：会员卡等级模块动作（原 switch 内分支原样搬出） */
function __fsc3919(L){
ensureMemberCfg();
L.names=({});L.bad=("");
S.memberLevels.forEach(function(l){
    var nm=($("#lv-name-"+l.id)||{}).value;nm=(nm||"").trim();
    if(!nm)L.bad="等级名不能为空";else if(L.names[nm])L.bad="等级名重复："+nm;
    L.names[nm]=1});
if(L.bad){toast(L.bad);return null}
}
function __fsc3920(L){
S.memberLevels.forEach(function(l){
    var nm=$("#lv-name-"+l.id).value.trim();
    if(nm!==l.name){S.members.forEach(function(m){if(m.level===l.name)m.level=nm});
     S.memberPromos.forEach(function(p){if(p.level===l.name)p.level=nm});l.name=nm}
    l.threshold=Math.max(0,parseFloat($("#lv-th-"+l.id).value)||0);
    l.discount=Math.min(100,Math.max(10,Math.round((parseFloat($("#lv-disc-"+l.id).value)||10)*10)));
    l.pointsRate=Math.max(0,parseFloat($("#lv-rate-"+l.id).value)||0);
    l.cardFee=Math.max(0,parseFloat(($("#lv-cardfee-"+l.id)||{}).value)||0);
    l.perk=""});
S.memberRules.autoUpgrade=$("#lv-auto").checked;
S.memberRules.priceMode=$("#lv-price-mode").value;
S.memberRules.pointsExchange=Math.max(1,parseInt($("#lv-pts-ex").value,10)||100);
S.memberRules.pointsExchangeAmt=Math.max(0,parseFloat($("#lv-pts-amt").value)||0);
if($("#lv-downgrade"))S.memberRules.downgradeMode=$("#lv-downgrade").value;
}
function __fsc3921(L){
if($("#lv-valid-days"))S.memberRules.levelValidDays=
    Math.max(0,parseInt($("#lv-valid-days").value,10)||0);
if($("#lv-keep-days"))S.memberRules.keepDays=
    Math.max(0,parseInt($("#lv-keep-days").value,10)||0);
log("会员等级设置",S.memberLevels.map(function(l){return l.name}).join("/"));
render();
toast("会员等级已保存");
return null
}
function __fsh3918(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3919,__fsc3920,__fsc3921];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3923(L){
ensureMemberCfg();
L.ln=($("#nl-name").value.trim());
if(!L.ln){toast("填等级名");L.__up._nln=($("#nl-name"));if(L.__up._nln)L.__up._nln.focus();return null}
if(S.memberLevels.some(function(l){return l.name===L.ln})){toast("已有这个等级");return null}
S.memberLevels.push({id:uid("lv"),name:L.ln,
    threshold:Math.max(0,parseFloat($("#nl-th").value)||0),
    discount:Math.min(100,Math.max(10,Math.round((parseFloat($("#nl-disc").value)||10)*10))),
    pointsRate:Math.max(0,parseFloat($("#nl-rate").value)||1),
    cardFee:Math.max(0,parseFloat(($("#nl-cardfee")||{}).value)||0),
    perk:""});
render();
revealId("memberLevels");
["nl-name","nl-th","nl-disc","nl-rate","nl-cardfee"].forEach(function(i){
    var e=document.getElementById(i);if(e)e.value=""});
toast("已新增等级 "+L.ln);
return null
}
function __fsh3922(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3923];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3925(L){
ensureMemberCfg();
if(S.memberLevels.length<=1){toast("至少保留一个等级");return null}
L.dl=(S.memberLevels.filter(function(l){return l.id===L.id})[0]);
L.dn=(S.members.filter(function(m){return m.level===L.dl.name}).length);
if(L.dn){toast(L.dl.name+"还有 "+L.dn+" 位会员");return null}
S.memberLevels=S.memberLevels.filter(function(l){return l.id!==L.id});
render();
toast("已删除等级 "+L.dl.name);
return null
}
function __fsh3924(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3925];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3927(L){
showModal("<h2>按累计消费重算全部会员等级？</h2>"
    +"<p>每位会员按累计消费落到对应等级，可能升级也可能降级。手动送的等级会被覆盖。</p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="level-apply-all-do">确认重算</button></div>');
return null
}
function __fsh3926(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3927];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3929(L){
ensureMemberCfg();
L.changed=(0);
S.members.forEach(function(m){var lv=memberLevelsSorted(),best=lv[0];
    lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
    if(best.name!==m.level){memberLedger(m,"等级重算",0,0,m.level+" → "+best.name);
     m.level=best.name;L.changed++}});
closeModal();
render();
toast("等级重算完成，"+L.changed+" 位会员等级有变化");
return null
}
function __fsh3928(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3929];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3931(L){
L.bap=(memberById(L.id));
if(!L.bap)return null
baMemberId=L.id;
L.baq2=($("#ba-q"));
if(L.baq2)L.baq2.value="";
L.bal2=($("#ba-pick-list"));
if(L.bal2)L.bal2.innerHTML="";
L.bac=(document.querySelector(".modal .ba-cur"));
if(L.bac)L.bac.innerHTML='<span>'+esc(L.bap.name)+' · 当前储值余额</span><b>'
    +money(L.bap.balance)+"</b><span>"+esc(L.bap.level)+" · "+esc(maskPhone(L.bap.phone))
    +" · 卡号 "+esc(L.bap.cardNo||"")+"</span>";
$$(".modal .foot button[data-id]").forEach(function(b){
    b.setAttribute("data-id",L.id)});
L.bat=($("#ba-target"));
if(L.bat)L.bat.value=L.bap.balance;
L.barl=($("#ba-refund-ledger"));
if(L.barl)L.barl.innerHTML=baRefundOptionsHtml(L.bap);
baRefresh();
return null
}
function __fsh3930(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3931];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3933(L){
baMode=L.el.getAttribute("data-v");
L.seg=(L.el.parentNode);
if(L.seg)Array.prototype.forEach.call(L.seg.children,function(b){
    b.classList.toggle("on",b===L.el)});
$("#ba-delta-f").style.display=baMode==="delta"?"":"none";
$("#ba-target-f").style.display=baMode==="target"?"":"none";
baRefresh();
return null
}
function __fsh3932(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3933];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3935(L){
baMode="delta";
L.seg2=(document.querySelector(".ba-seg"));
if(L.seg2)Array.prototype.forEach.call(L.seg2.children,function(b,i){
    b.classList.toggle("on",i===0)});
$("#ba-delta-f").style.display="";
$("#ba-target-f").style.display="none";
$("#ba-amt").value=L.el.getAttribute("data-v");
baRefresh();
return null
}
function __fsh3934(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3935];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3937(L){
baMode="target";
L.seg3=(document.querySelector(".ba-seg"));
if(L.seg3)Array.prototype.forEach.call(L.seg3.children,function(b,i){
    b.classList.toggle("on",i===1)});
$("#ba-delta-f").style.display="none";
$("#ba-target-f").style.display="";
$("#ba-target").value=0;
baRefresh();
return null
}
function __fsh3936(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3937];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3939(L){
$("#ba-note").value=L.el.getAttribute("data-v");
return null
}
function __fsh3938(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3939];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3941(L){
L.mbc=(memberById(L.id));
if(!L.mbc)return null
L._by=(new Date().getFullYear());
if((L.mbc.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
     &&String(c.issuedAt||"").slice(0,4)===String(L._by)})){
    render();revealId("memberBirthday");
    toast(L.mbc.name+" 今年生日券已发过，不重复发");return null}
issueCouponTo(L.mbc,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");
render();
revealId("memberBirthday");
toast("已给 "+L.mbc.name+" 发生日券满100减20");
return null
}
