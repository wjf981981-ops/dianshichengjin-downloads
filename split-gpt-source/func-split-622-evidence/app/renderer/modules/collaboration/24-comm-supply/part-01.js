/* split-deep2: modules/collaboration/24-comm-supply.js 第2-773行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 24-comm-supply.js：磁贴拖动/通讯中心（原 index.html 64801-67619 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分第二轮：结账退菜模块动作（原 switch 内分支原样搬出） */
function __fsc4147(L){
window._splitTo=L.id;
document.querySelectorAll('[data-act="split-to-card"]').forEach(function(x){
    var on=x.getAttribute("data-id")===L.id;
    x.classList.toggle("sel",on);x.classList.toggle("picked",on);
    var bd=x.querySelector(".tbl-picked-badge");
    if(on&&!bd){bd=document.createElement("span");bd.className="tbl-picked-badge";
     bd.textContent="✓ 已选";x.appendChild(bd)}
    if(!on&&bd)bd.remove()});
return null
}
function __fsh4146(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4147];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4149(L){
L._ro=(orderOf(L.ctx));L._ri=(L._ro.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
if(L._ri&&L._ri.status!=="new"&&L._ri.status!=="returned"&&!isGiftItem(L._ri)){
    L.__up._rAmt=(Math.round((L._ri.price||0)*(L._ri.qty||0)*100)/100);
    L.__up._rMsg=(limitCheck("retAmt",L.__up._rAmt,"退菜"));
    if(L.__up._rMsg){L.__up._rk=(L._ri.key);L.__up._rctx=(L.ctx);L.__up._rfrom=(L.el.getAttribute("data-from")==="return-list");
     supAuthModal("退菜超限",L.__up._rMsg+"。退 "+L._ri.name+" "+money(L.__up._rAmt),
      function(){authLog("退菜超限",L._ri.name+" "+money(L.__up._rAmt));doReturnDish(L.__up._rctx,L.__up._rk,L.__up._rfrom)});
     return null}}
doReturnDish(L.ctx,L.el.getAttribute("data-k"),
    L.el.getAttribute("data-from")==="return-list");
return null
}
function __fsh4148(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4149];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4151(L){
L.news=(L.t.order.filter(function(i){return i.status==="new"}));
if(!L.news.length){toast("没有待下单的菜");return null}
L.t.sendSeq=(L.t.sendSeq||0)+1;
L._st=(nowT());
L.news.forEach(function(i){i.status="sent";i.sentAt=L._st;i.sendBatch=L.t.sendSeq});
opLog(L.t.waiter||"收银台（老板）",L.t.waiter?"服务员":"老板","点菜",L.t.name,
    L.news.reduce(function(a,i){return a+i.price*i.qty},0),
    "下单到后厨 "+L.news.map(function(i){return i.name+"x"+i.qty}).join("、")+(L.t.wholeNote?" 整单备注:"+L.t.wholeNote:""));
L.pj=(printKitchenTickets(L.t,L.news));
sentViewTable=L.t.id;
save();
render();
viewTop();
if(L.pj&&L.pj.skipped&&L.pj.reason==="tableware")toast("已送单（餐具不打后厨）");
   else if(L.pj&&L.pj.skipped)toast("已送单，但后厨自动打印已关闭，未出单，请到打印记录补打");
   else toast("已送单，后厨打印中"+(L.pj&&L.pj.printerName?"（"+L.pj.printerName+"）":""));
return null
}
function __fsh4150(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4151];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4153(L){
L.utc=(ensureTicketCfg("urge"));
L._urgeSel=(cartSelKeys(L.t));
L._urgePool=((L.t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)
    &&(!L._urgeSel.length||L._urgeSel.indexOf(i.key)>=0)}));
L.urgeItems=(L._urgePool.filter(function(i){return cartSentLike(i)&&!cartServed(i)&&!i.waitCall}));
L._urgeNew=(L._urgePool.filter(function(i){return !cartSentLike(i)}).length);
L._urgeServed=(L._urgePool.filter(function(i){return cartServed(i)}).length);
L._urgeWait=(L._urgePool.filter(function(i){return cartSentLike(i)&&!cartServed(i)&&i.waitCall}).length);
L._urgeSkip=((L._urgeNew?"；待下单 "+L._urgeNew+" 道还没送厨、没催，先点送单":"")
    +(L._urgeServed?"；已上菜 "+L._urgeServed+" 道不用催、已跳过":"")
    +(L._urgeWait?"；等叫中 "+L._urgeWait+" 道没催，先叫起":""));
if(L.utc.enabled&&L.utc.autoPrint&&L.urgeItems.length)
    printStationTickets(L.t,L.urgeItems,"urge","催菜单");
}
function __fsc4154(L){
if(!L.urgeItems.length)toast("没有可催的菜"+L._urgeSkip);
   else if(!(L.utc.enabled&&L.utc.autoPrint))toast("催菜单自动打印已关闭，后厨未收到"+L._urgeSkip);
   else toast("已催 "+L.urgeItems.length+" 道，后厨打印中"+L._urgeSkip);
log("催菜",L.t.name);
save();
return null
}
function __fsh4152(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4153,__fsc4154];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4156(L){
L._rta=($("#ret-reason"));
if(L._rta)L._rta.value=L.el.getAttribute("data-r");
return null
}
function __fsh4155(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4156];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4158(L){
closeModal();
doReturnDish(L.el.getAttribute("data-ctx")||"table",
    L.el.getAttribute("data-k"),L.el.getAttribute("data-from")==="return-list","__del__");
return null
}
function __fsh4157(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4158];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4160(L){
L._rr=((($("#ret-reason")||{}).value||"").trim());
if(!L._rr){toast("先选或写退菜原因");return null}
closeModal();
doReturnDish(L.el.getAttribute("data-ctx")||"table",L.el.getAttribute("data-k"),
    L.el.getAttribute("data-from")==="return-list",L._rr);
return null
}
function __fsh4159(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4160];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4162(L){
if(!L.t){toast("先选桌台");return null}
closeModal();
doReturnAll(L.t,"__del__");
return null
}
function __fsh4161(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4162];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4164(L){
L._rr2=((($("#ret-reason")||{}).value||"").trim());
if(!L._rr2){toast("先选或写退菜原因");return null}
if(!L.t){toast("先选桌台");return null}
closeModal();
doReturnAll(L.t,L._rr2);
return null
}
function __fsh4163(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4164];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4166(L){
if(!L.t)return null
L.ris=((L.t.order||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)}));
L._retSel=(cartSelKeys(L.t));
if(L._retSel.length){L.__up._ris2=(L.ris.filter(function(i){return L._retSel.indexOf(i.key)>=0}));
    if(L.__up._ris2.length)L.ris=L.__up._ris2}
if(!L.ris.length){toast("本桌没有可退的菜");return null}
L._retGift=(L._retSel.length?cartSelItems(L.t).filter(function(i){return isGiftItem(i)}).length:0);
showModal("<h2>退菜 · "+esc(tableLabel(L.t))+"</h2>"
    +'<p class="muted">'+(L._retSel.length?'已勾选：'+cartMixText(cartSelItems(L.t))+'。':'')
    +'待下单点「删除」要确认、不打退菜单；已下单/已上菜点「退菜」要填原因、打退菜单'
    +(L._retGift?'；赠菜 '+L._retGift+' 道不能退菜套现、不在这里，先取消赠菜':'')+'</p>'
    +L.ris.map(function(i){return '<div class="row" style="padding:8px 0;border-bottom:1px solid #e5d9bd"><b class="grow">'+esc(i.name)+'</b><span class="muted">x'+i.qty+" · "+cartStateText(i)+'</span><span class="money">'+money(i.price*i.qty)+'</span><button class="btn red" data-act="return-dish" data-from="return-list" data-ctx="table" data-k="'+esc(i.key)+'">'+(i.status==="sent"?"退菜":"删除")+'</button></div>'}).join("")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
return null
}
function __fsh4165(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4166];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4168(L){
if(!L.t)return null
L._rais=((L.t.order||[]).filter(function(i){return i.status!=="new"&&i.status!=="returned"&&!isGiftItem(i)
    &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee}));
L._raAmt=(Math.round(L._rais.reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0)*100)/100);
L._raMsg=(L._raAmt>0?limitCheck("retAmt",L._raAmt,"整单退菜"):"");
}
function __fsc4169(L){
if(L._raMsg){L.__up._rat=(L.t);
    supAuthModal("整单退菜超限",L._raMsg+"。整单退 "+money(L._raAmt),
     function(){authLog("整单退菜超限",money(L._raAmt));doReturnAll(L.__up._rat)});
    return null}
doReturnAll(L.t);
return null
}
function __fsh4167(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4168,__fsc4169];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4171(L){
checkoutModal(L.t.order,"table",tableLabel(L.t),L.t.deposit,L.t.id);
return null
}
function __fsh4170(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4171];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4173(L){
L.cv=(L.el.getAttribute("data-v"));L.crec=($("#co-received"));
if(L.crec){if(L.cv==="exact"){co._receivedManual=false}
     else{co._receivedManual=true;L.crec.value=parseFloat(L.cv)||0}coRecalc()}
return null
}
function __fsh4172(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4173];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4175(L){
coRecalc();
return null
}
function __fsh4174(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4175];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4177(L){
finishCheckout();
return null
}
function __fsh4176(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4177];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4179(L){
supAuthDo();
return null
}
function __fsh4178(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4179];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4181(L){
L.bv=(S.bills.filter(function(x){
    return document.querySelector('[data-act="bill-void-all"]')
     &&x.id===document.querySelector('[data-act="bill-void-all"]').getAttribute("data-id")})[0]);
L.amtEl=(document.getElementById("voidRefundAmt"));
if(L.bv&&L.amtEl){L.__up._vc2=(billVoidRefundCalc(L.bv,billVoidSel(L.bv)));
    L.amtEl.textContent=money(L.__up._vc2.refund)
     +((L.__up._vc2.refundBal>0||L.__up._vc2.refundDeposit>0||L.__up._vc2.refundPrepaid>0)
      ?"（"+[L.__up._vc2.refundChannel>0?"原路退 "+money(L.__up._vc2.refundChannel):"",
        L.__up._vc2.refundBal>0?"退会员余额 "+money(L.__up._vc2.refundBal):"",
        L.__up._vc2.refundDeposit>0?"退押金 "+money(L.__up._vc2.refundDeposit):"",
        L.__up._vc2.refundPrepaid>0?"退预付 "+money(L.__up._vc2.refundPrepaid):""]
       .filter(Boolean).join(" · ")+"）":"")}
return null
}
function __fsh4180(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4181];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4183(L){
L.rnum=(L.el.getAttribute("data-num"));
L.rq=(S.queue.filter(function(q){return q.num==L.rnum})[0]);
L.rlinked=(callPickup(L.rnum,queueInfoOf(L.rq)));
toast(L.rlinked?"叫号器已重叫 "+L.rnum+" 号":"已语音重叫 "+L.rnum+" 号");
return null
}
function __fsh4182(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4183];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4185(L){
S.queue.forEach(function(q){if(q.num==L.el.getAttribute("data-num"))q.status="passed"});
render();
return null
}
function __fsh4184(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4185];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4187(L){
S.queue=S.queue.filter(function(q){return q.num!=L.el.getAttribute("data-num")});
render();
toast("已取餐");
return null
}
function __fsh4186(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4187];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4189(L){
L.cc8=(ensureCheckoutCfg());
L.cc8.pointsPerYuan=Math.max(1,parseInt($("#cp-points-rate").value,10)||100);
L.cc8.pointsMaxPct=Math.min(100,Math.max(0,parseInt($("#cp-points-max").value,10)||0));
L.cc8.minDiscount=Math.min(100,Math.max(0,parseInt($("#cp-min-discount").value,10)||0));
L.cc8.managerCode=$("#cp-manager").value.trim();
L.cc8.defaultCopies=Math.min(9,Math.max(1,parseInt($("#cp-copies").value,10)||1));
L.cc8.roundDefault=$("#cp-round").value;
L.cc8.allowCombo=$("#cp-combo").checked;
L.cc8.allowSplit=$("#cp-split").checked;
L.cc8.allowAA=$("#cp-aa").checked;
L.cc8.allowFree=$("#cp-free").checked;
L.cc8.allowCredit=$("#cp-credit").checked;
L.cc8.allowPoints=$("#cp-points").checked;
L.cc8.allowPrepaid=$("#cp-prepaid").checked;
L.cc8.allowInvoice=$("#cp-invoice").checked;
L.cc8.freeNeedReason=$("#cp-free-reason").checked;
L.cc8.creditNeedName=$("#cp-credit-name").checked;
L.cc8.creditLimit=Math.max(0,parseFloat(($("#cp-credit-limit")||{}).value)||0);
L.cc8.cashRequireReceived=$("#cp-cash-received").checked;
L.cc8.defaultPrint=$("#cp-print").checked;
L.cc8.defaultDrawer=$("#cp-drawer").checked;
log("结账参数","保存结账参数");
save();
render();
toast("结账参数已保存");
return null
}
function __fsh4188(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4189];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4191(L){
coJoinMemberOpen();
return null
}
function __fsh4190(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4191];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4193(L){
coJoinRestore("");
return null
}
function __fsh4192(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4193];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCheckoutAct=Object.create(null);
__T_handleCheckoutAct["split-to-card"]=function(Lup,act,el,id,ctx,t,e){return __fsh4146(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["return-dish"]=function(Lup,act,el,id,ctx,t,e){return __fsh4148(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["send-order"]=function(Lup,act,el,id,ctx,t,e){return __fsh4150(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["urge"]=function(Lup,act,el,id,ctx,t,e){return __fsh4152(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["return-reason-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh4155(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["return-new-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh4157(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["return-reason-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh4159(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["return-all-new-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh4161(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCheckoutAct["return-all-reason-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh4163(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["return-list"]=function(Lup,act,el,id,ctx,t,e){return __fsh4165(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["return-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh4167(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["checkout"]=function(Lup,act,el,id,ctx,t,e){return __fsh4170(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["co-cash"]=function(Lup,act,el,id,ctx,t,e){return __fsh4172(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["co-recalc"]=function(Lup,act,el,id,ctx,t,e){return __fsh4174(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["co-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh4176(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["sup-auth-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh4178(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCheckoutAct["void-preview"]=function(Lup,act,el,id,ctx,t,e){return __fsh4180(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["recall"]=function(Lup,act,el,id,ctx,t,e){return __fsh4182(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["pass-num"]=function(Lup,act,el,id,ctx,t,e){return __fsh4184(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["done-num"]=function(Lup,act,el,id,ctx,t,e){return __fsh4186(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["checkout-params-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4188(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["co-join-member"]=function(Lup,act,el,id,ctx,t,e){return __fsh4190(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCheckoutAct["co-join-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh4192(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleCheckoutAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCheckoutAct,L.act)?__T_handleCheckoutAct[L.act]:__T_handleCheckoutAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
function __fsf102599(__fsL102444){return __fsf102600(__fsL102444);}
function __fsf102600(__fsL102444){return __fsf102601(__fsL102444);}
function __fsf102601(__fsL102444){return __fsf102602(__fsL102444);}
function __fsc102753(__fsL102444){
handleCustSmsAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102602(__fsL102444){var __fso102754=__fsc102753(__fsL102444);if(__fso102754){if(__fso102754.__r||__fso102754.__c)return __fso102754;if(__fso102754.__b)return {__m:1}}return __fsf102603(__fsL102444);}
function __fsf102603(__fsL102444){return __fsf102604(__fsL102444);}
function __fsf102604(__fsL102444){return __fsf102605(__fsL102444);}
function __fsc102755(__fsL102444){
handleDeviceAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102605(__fsL102444){var __fso102756=__fsc102755(__fsL102444);if(__fso102756){if(__fso102756.__r||__fso102756.__c)return __fso102756;if(__fso102756.__b)return {__m:1}}return __fsf102606(__fsL102444);}
function __fsf102606(__fsL102444){return __fsf102607(__fsL102444);}
function __fsf102607(__fsL102444){return __fsf102608(__fsL102444);}
function __fsf102608(__fsL102444){return __fsf102609(__fsL102444);}
function __fsc102757(__fsL102444){
handleMiscOpsAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102609(__fsL102444){var __fso102758=__fsc102757(__fsL102444);if(__fso102758){if(__fso102758.__r||__fso102758.__c)return __fso102758;if(__fso102758.__b)return {__m:1}}return __fsf102610(__fsL102444);}
function __fsf102610(__fsL102444){return __fsf102611(__fsL102444);}
function __fsf102611(__fsL102444){return __fsf102612(__fsL102444);}
function __fsf102612(__fsL102444){return __fsf102613(__fsL102444);}
function __fsf102613(__fsL102444){return __fsf102614(__fsL102444);}
function __fsc102759(__fsL102444){
handleReportDataAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102614(__fsL102444){var __fso102760=__fsc102759(__fsL102444);if(__fso102760){if(__fso102760.__r||__fso102760.__c)return __fso102760;if(__fso102760.__b)return {__m:1}}return __fsf102615(__fsL102444);}
function __fsf102615(__fsL102444){return __fsf102616(__fsL102444);}
function __fsf102616(__fsL102444){return __fsf102617(__fsL102444);}
function __fsf102617(__fsL102444){return __fsf102618(__fsL102444);}
function __fsf102618(__fsL102444){return __fsf102619(__fsL102444);}
function __fsf102619(__fsL102444){return __fsf102620(__fsL102444);}
function __fsc102761(__fsL102444){
handleStaffOpsAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102620(__fsL102444){var __fso102762=__fsc102761(__fsL102444);if(__fso102762){if(__fso102762.__r||__fso102762.__c)return __fso102762;if(__fso102762.__b)return {__m:1}}return __fsf102621(__fsL102444);}
function __fsf102621(__fsL102444){return __fsf102622(__fsL102444);}
function __fsf102622(__fsL102444){return __fsf102623(__fsL102444);}
function __fsf102623(__fsL102444){return __fsf102624(__fsL102444);}
function __fsf102624(__fsL102444){return __fsf102625(__fsL102444);}
function __fsc102763(__fsL102444){
handleDecorUiAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102625(__fsL102444){var __fso102764=__fsc102763(__fsL102444);if(__fso102764){if(__fso102764.__r||__fso102764.__c)return __fso102764;if(__fso102764.__b)return {__m:1}}return __fsf102626(__fsL102444);}
function __fsf102626(__fsL102444){return __fsf102627(__fsL102444);}
function __fsf102627(__fsL102444){return __fsf102628(__fsL102444);}
function __fsf102628(__fsL102444){return __fsf102629(__fsL102444);}
function __fsf102629(__fsL102444){return __fsf102630(__fsL102444);}
function __fsc102765(__fsL102444){
handleTableBizAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102630(__fsL102444){var __fso102766=__fsc102765(__fsL102444);if(__fso102766){if(__fso102766.__r||__fso102766.__c)return __fso102766;if(__fso102766.__b)return {__m:1}}return __fsf102631(__fsL102444);}
function __fsf102631(__fsL102444){return __fsf102632(__fsL102444);}
function __fsf102632(__fsL102444){return __fsf102633(__fsL102444);}
function __fsc102767(__fsL102444){
handleCloudGroupAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102633(__fsL102444){var __fso102768=__fsc102767(__fsL102444);if(__fso102768){if(__fso102768.__r||__fso102768.__c)return __fso102768;if(__fso102768.__b)return {__m:1}}return __fsf102634(__fsL102444);}
function __fsf102634(__fsL102444){return __fsf102635(__fsL102444);}
function __fsf102635(__fsL102444){return __fsf102636(__fsL102444);}
function __fsf102636(__fsL102444){return __fsf102637(__fsL102444);}
function __fsf102637(__fsL102444){return __fsf102638(__fsL102444);}
function __fsc102769(__fsL102444){
handleSystemAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102638(__fsL102444){var __fso102770=__fsc102769(__fsL102444);if(__fso102770){if(__fso102770.__r||__fso102770.__c)return __fso102770;if(__fso102770.__b)return {__m:1}}return __fsf102639(__fsL102444);}
function __fsf102639(__fsL102444){return __fsf102640(__fsL102444);}
function __fsc102771(__fsL102444){
handleDishAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102640(__fsL102444){var __fso102772=__fsc102771(__fsL102444);if(__fso102772){if(__fso102772.__r||__fso102772.__c)return __fso102772;if(__fso102772.__b)return {__m:1}}return __fsf102641(__fsL102444);}
function __fsf102641(__fsL102444){return __fsf102642(__fsL102444);}
function __fsf102642(__fsL102444){return __fsf102643(__fsL102444);}
function __fsc102773(__fsL102444){
handleDlAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102643(__fsL102444){var __fso102774=__fsc102773(__fsL102444);if(__fso102774){if(__fso102774.__r||__fso102774.__c)return __fso102774;if(__fso102774.__b)return {__m:1}}return __fsf102644(__fsL102444);}
function __fsf102644(__fsL102444){return __fsf102645(__fsL102444);}
function __fsc102775(__fsL102444){
handleBrandAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102645(__fsL102444){var __fso102776=__fsc102775(__fsL102444);if(__fso102776){if(__fso102776.__r||__fso102776.__c)return __fso102776;if(__fso102776.__b)return {__m:1}}return __fsf102646(__fsL102444);}
function __fsf102646(__fsL102444){return __fsf102647(__fsL102444);}
function __fsf102647(__fsL102444){return __fsf102648(__fsL102444);}
function __fsf102648(__fsL102444){return __fsf102649(__fsL102444);}
function __fsc102777(__fsL102444){
handleCallWaitAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102649(__fsL102444){var __fso102778=__fsc102777(__fsL102444);if(__fso102778){if(__fso102778.__r||__fso102778.__c)return __fso102778;if(__fso102778.__b)return {__m:1}}return __fsf102650(__fsL102444);}
function __fsf102650(__fsL102444){return __fsf102651(__fsL102444);}
function __fsf102651(__fsL102444){return __fsf102652(__fsL102444);}
function __fsc102779(__fsL102444){
handleGrpAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102652(__fsL102444){var __fso102780=__fsc102779(__fsL102444);if(__fso102780){if(__fso102780.__r||__fso102780.__c)return __fso102780;if(__fso102780.__b)return {__m:1}}return __fsf102653(__fsL102444);}
function __fsf102653(__fsL102444){return __fsf102654(__fsL102444);}
function __fsf102654(__fsL102444){return __fsf102655(__fsL102444);}
function __fsc102781(__fsL102444){
handleTableAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102655(__fsL102444){var __fso102782=__fsc102781(__fsL102444);if(__fso102782){if(__fso102782.__r||__fso102782.__c)return __fso102782;if(__fso102782.__b)return {__m:1}}return __fsf102656(__fsL102444);}
function __fsf102656(__fsL102444){return __fsf102657(__fsL102444);}
function __fsf102657(__fsL102444){return __fsf102658(__fsL102444);}
function __fsf102658(__fsL102444){return __fsf102659(__fsL102444);}
function __fsf102659(__fsL102444){return __fsf102660(__fsL102444);}
function __fsc102783(__fsL102444){
handleMktDecorAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102660(__fsL102444){var __fso102784=__fsc102783(__fsL102444);if(__fso102784){if(__fso102784.__r||__fso102784.__c)return __fso102784;if(__fso102784.__b)return {__m:1}}return __fsf102661(__fsL102444);}
function __fsf102661(__fsL102444){return __fsf102662(__fsL102444);}
function __fsf102662(__fsL102444){return __fsf102663(__fsL102444);}
function __fsc102785(__fsL102444){
handleDecorAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102663(__fsL102444){var __fso102786=__fsc102785(__fsL102444);if(__fso102786){if(__fso102786.__r||__fso102786.__c)return __fso102786;if(__fso102786.__b)return {__m:1}}return __fsf102664(__fsL102444);}
function __fsf102664(__fsL102444){return __fsf102665(__fsL102444);}
function __fsc102787(__fsL102444){
handleDbAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102665(__fsL102444){var __fso102788=__fsc102787(__fsL102444);if(__fso102788){if(__fso102788.__r||__fso102788.__c)return __fso102788;if(__fso102788.__b)return {__m:1}}return __fsf102666(__fsL102444);}
function __fsf102666(__fsL102444){return __fsf102667(__fsL102444);}
function __fsf102667(__fsL102444){return __fsf102668(__fsL102444);}
function __fsf102668(__fsL102444){return __fsf102669(__fsL102444);}
function __fsf102669(__fsL102444){return __fsf102670(__fsL102444);}
function __fsc102789(__fsL102444){
handleThemeUiAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102670(__fsL102444){var __fso102790=__fsc102789(__fsL102444);if(__fso102790){if(__fso102790.__r||__fso102790.__c)return __fso102790;if(__fso102790.__b)return {__m:1}}return __fsf102671(__fsL102444);}
function __fsf102671(__fsL102444){return __fsf102672(__fsL102444);}
function __fsf102672(__fsL102444){return __fsf102673(__fsL102444);}
function __fsc102791(__fsL102444){
handleBakeryCcAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102673(__fsL102444){var __fso102792=__fsc102791(__fsL102444);if(__fso102792){if(__fso102792.__r||__fso102792.__c)return __fso102792;if(__fso102792.__b)return {__m:1}}return __fsf102674(__fsL102444);}
function __fsf102674(__fsL102444){return __fsf102675(__fsL102444);}
function __fsc102793(__fsL102444){
handleTqAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102675(__fsL102444){var __fso102794=__fsc102793(__fsL102444);if(__fso102794){if(__fso102794.__r||__fso102794.__c)return __fso102794;if(__fso102794.__b)return {__m:1}}return __fsf102676(__fsL102444);}
function __fsf102676(__fsL102444){return __fsf102677(__fsL102444);}
function __fsf102677(__fsL102444){return __fsf102678(__fsL102444);}
function __fsc102795(__fsL102444){
handleReserveAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102678(__fsL102444){var __fso102796=__fsc102795(__fsL102444);if(__fso102796){if(__fso102796.__r||__fso102796.__c)return __fso102796;if(__fso102796.__b)return {__m:1}}return __fsf102679(__fsL102444);}
function __fsf102679(__fsL102444){return __fsf102680(__fsL102444);}
function __fsf102680(__fsL102444){return __fsf102681(__fsL102444);}
function __fsc102797(__fsL102444){
handleCheckoutAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102681(__fsL102444){var __fso102798=__fsc102797(__fsL102444);if(__fso102798){if(__fso102798.__r||__fso102798.__c)return __fso102798;if(__fso102798.__b)return {__m:1}}return __fsf102682(__fsL102444);}
function __fsf102682(__fsL102444){return __fsf102683(__fsL102444);}
function __fsf102683(__fsL102444){return __fsf102684(__fsL102444);}
function __fsc102799(__fsL102444){
handleRcMemAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102684(__fsL102444){var __fso102800=__fsc102799(__fsL102444);if(__fso102800){if(__fso102800.__r||__fso102800.__c)return __fso102800;if(__fso102800.__b)return {__m:1}}return __fsf102685(__fsL102444);}
function __fsf102685(__fsL102444){return __fsf102686(__fsL102444);}
function __fsf102686(__fsL102444){return __fsf102687(__fsL102444);}
function __fsf102687(__fsL102444){return __fsf102688(__fsL102444);}
function __fsc102801(__fsL102444){
handleCatStockAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102688(__fsL102444){var __fso102802=__fsc102801(__fsL102444);if(__fso102802){if(__fso102802.__r||__fso102802.__c)return __fso102802;if(__fso102802.__b)return {__m:1}}return __fsf102689(__fsL102444);}
function __fsf102689(__fsL102444){return __fsf102690(__fsL102444);}
function __fsc102803(__fsL102444){
handleFastAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102690(__fsL102444){var __fso102804=__fsc102803(__fsL102444);if(__fso102804){if(__fso102804.__r||__fso102804.__c)return __fso102804;if(__fso102804.__b)return {__m:1}}return __fsf102691(__fsL102444);}
function __fsf102691(__fsL102444){return __fsf102692(__fsL102444);}
function __fsf102692(__fsL102444){return __fsf102693(__fsL102444);}
function __fsc102805(__fsL102444){
handleOrderDishAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102693(__fsL102444){var __fso102806=__fsc102805(__fsL102444);if(__fso102806){if(__fso102806.__r||__fso102806.__c)return __fso102806;if(__fso102806.__b)return {__m:1}}return __fsf102694(__fsL102444);}
function __fsf102694(__fsL102444){return __fsf102695(__fsL102444);}
function __fsf102695(__fsL102444){return __fsf102696(__fsL102444);}
function __fsc102807(__fsL102444){
handleReceiptDevAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102696(__fsL102444){var __fso102808=__fsc102807(__fsL102444);if(__fso102808){if(__fso102808.__r||__fso102808.__c)return __fso102808;if(__fso102808.__b)return {__m:1}}return __fsf102697(__fsL102444);}
function __fsf102697(__fsL102444){return __fsf102698(__fsL102444);}
function __fsc102809(__fsL102444){
handleVoiceAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx);
return {__b:1};
}
function __fsf102698(__fsL102444){var __fso102810=__fsc102809(__fsL102444);if(__fso102810){if(__fso102810.__r||__fso102810.__c)return __fso102810;if(__fso102810.__b)return {__m:1}}return __fsf102699(__fsL102444);}
function __fsf102699(__fsL102444){return __fsf102700(__fsL102444);}
function __fsf102700(__fsL102444){return __fsf102701(__fsL102444);}
function __fsc102811(__fsL102444){
handlePrintAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.t);
return {__b:1};
}
function __fsf102701(__fsL102444){var __fso102812=__fsc102811(__fsL102444);if(__fso102812){if(__fso102812.__r||__fso102812.__c)return __fso102812;if(__fso102812.__b)return {__m:1}}return __fsf102702(__fsL102444);}
function __fsf102702(__fsL102444){return __fsf102703(__fsL102444);}
function __fsc102813(__fsL102444){
handlePayAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102703(__fsL102444){var __fso102814=__fsc102813(__fsL102444);if(__fso102814){if(__fso102814.__r||__fso102814.__c)return __fso102814;if(__fso102814.__b)return {__m:1}}return __fsf102704(__fsL102444);}
function __fsf102704(__fsL102444){return __fsf102705(__fsL102444);}
function __fsf102705(__fsL102444){return __fsf102706(__fsL102444);}
function __fsf102706(__fsL102444){return __fsf102707(__fsL102444);}
function __fsc102815(__fsL102444){
handleCouponAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102707(__fsL102444){var __fso102816=__fsc102815(__fsL102444);if(__fso102816){if(__fso102816.__r||__fso102816.__c)return __fso102816;if(__fso102816.__b)return {__m:1}}return __fsf102708(__fsL102444);}
function __fsf102708(__fsL102444){return __fsf102709(__fsL102444);}
function __fsc102817(__fsL102444){
handleBillAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102709(__fsL102444){var __fso102818=__fsc102817(__fsL102444);if(__fso102818){if(__fso102818.__r||__fso102818.__c)return __fso102818;if(__fso102818.__b)return {__m:1}}return __fsf102710(__fsL102444);}
function __fsf102710(__fsL102444){return __fsf102711(__fsL102444);}
function __fsc102819(__fsL102444){
handlePromoAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102711(__fsL102444){var __fso102820=__fsc102819(__fsL102444);if(__fso102820){if(__fso102820.__r||__fso102820.__c)return __fso102820;if(__fso102820.__b)return {__m:1}}return __fsf102712(__fsL102444);}
function __fsf102712(__fsL102444){return __fsf102713(__fsL102444);}
function __fsf102713(__fsL102444){return __fsf102714(__fsL102444);}
function __fsf102714(__fsL102444){return __fsf102715(__fsL102444);}
function __fsc102821(__fsL102444){
handleCardLevelAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102715(__fsL102444){var __fso102822=__fsc102821(__fsL102444);if(__fso102822){if(__fso102822.__r||__fso102822.__c)return __fso102822;if(__fso102822.__b)return {__m:1}}return __fsf102716(__fsL102444);}
function __fsf102716(__fsL102444){return __fsf102717(__fsL102444);}
function __fsc102823(__fsL102444){
handleMpAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102717(__fsL102444){var __fso102824=__fsc102823(__fsL102444);if(__fso102824){if(__fso102824.__r||__fso102824.__c)return __fso102824;if(__fso102824.__b)return {__m:1}}return __fsf102718(__fsL102444);}
function __fsf102718(__fsL102444){return __fsf102719(__fsL102444);}
function __fsf102719(__fsL102444){return __fsf102720(__fsL102444);}
function __fsf102720(__fsL102444){return __fsf102721(__fsL102444);}
function __fsf102721(__fsL102444){return __fsf102722(__fsL102444);}
function __fsc102825(__fsL102444){
handleMemberAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102722(__fsL102444){var __fso102826=__fsc102825(__fsL102444);if(__fso102826){if(__fso102826.__r||__fso102826.__c)return __fso102826;if(__fso102826.__b)return {__m:1}}return __fsf102723(__fsL102444);}
function __fsf102723(__fsL102444){return __fsf102724(__fsL102444);}
function __fsf102724(__fsL102444){return __fsf102725(__fsL102444);}
function __fsc102827(__fsL102444){
handleStockAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102725(__fsL102444){var __fso102828=__fsc102827(__fsL102444);if(__fso102828){if(__fso102828.__r||__fso102828.__c)return __fso102828;if(__fso102828.__b)return {__m:1}}return __fsf102726(__fsL102444);}
function __fsf102726(__fsL102444){return __fsf102727(__fsL102444);}
function __fsc102829(__fsL102444){
handleCntAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102727(__fsL102444){var __fso102830=__fsc102829(__fsL102444);if(__fso102830){if(__fso102830.__r||__fso102830.__c)return __fso102830;if(__fso102830.__b)return {__m:1}}return __fsf102728(__fsL102444);}
function __fsf102728(__fsL102444){return __fsf102729(__fsL102444);}
function __fsf102729(__fsL102444){return __fsf102730(__fsL102444);}
function __fsc102831(__fsL102444){
handleStkAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102730(__fsL102444){var __fso102832=__fsc102831(__fsL102444);if(__fso102832){if(__fso102832.__r||__fso102832.__c)return __fso102832;if(__fso102832.__b)return {__m:1}}return __fsf102731(__fsL102444);}
function __fsf102731(__fsL102444){return __fsf102732(__fsL102444);}
function __fsc102833(__fsL102444){
handlePoAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102732(__fsL102444){var __fso102834=__fsc102833(__fsL102444);if(__fso102834){if(__fso102834.__r||__fso102834.__c)return __fso102834;if(__fso102834.__b)return {__m:1}}return __fsf102733(__fsL102444);}
function __fsc102835(__fsL102444){
if(__fsL102444.act.indexOf("gap-")===0){gapAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);return {__b:1};}
if(__fsL102444.act.indexOf("stk2-")===0){stk2Act(__fsL102444.act,__fsL102444.el,__fsL102444.id);return {__b:1};}
if(__fsL102444.act.indexOf("mini2-")===0){mini2Act(__fsL102444.act,__fsL102444.el,__fsL102444.id);return {__b:1};}
return {__b:1};
}
function __fsf102733(__fsL102444){var __fso102836=__fsc102835(__fsL102444);if(__fso102836){if(__fso102836.__r||__fso102836.__c)return __fso102836;if(__fso102836.__b)return {__m:1}}return __fsf102734(__fsL102444);}
function __fsf102734(__fsL102444){return __fsf102735(__fsL102444);}
function __fsc102837(__fsL102444){
handlePrinterAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102735(__fsL102444){var __fso102838=__fsc102837(__fsL102444);if(__fso102838){if(__fso102838.__r||__fso102838.__c)return __fso102838;if(__fso102838.__b)return {__m:1}}return __fsf102736(__fsL102444);}
function __fsf102736(__fsL102444){return __fsf102737(__fsL102444);}
function __fsf102737(__fsL102444){return __fsf102738(__fsL102444);}
function __fsf102738(__fsL102444){return __fsf102739(__fsL102444);}
function __fsf102739(__fsL102444){return __fsf102740(__fsL102444);}
function __fsc102839(__fsL102444){
handleToolAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102740(__fsL102444){var __fso102840=__fsc102839(__fsL102444);if(__fso102840){if(__fso102840.__r||__fso102840.__c)return __fso102840;if(__fso102840.__b)return {__m:1}}return __fsf102741(__fsL102444);}
function __fsf102741(__fsL102444){return __fsf102742(__fsL102444);}
function __fsf102742(__fsL102444){return __fsf102743(__fsL102444);}
function __fsf102743(__fsL102444){return __fsf102744(__fsL102444);}
function __fsc102841(__fsL102444){
handleMonitorNetAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsf102744(__fsL102444){var __fso102842=__fsc102841(__fsL102444);if(__fso102842){if(__fso102842.__r||__fso102842.__c)return __fso102842;if(__fso102842.__b)return {__m:1}}return __fsf102745(__fsL102444);}
function __fsf102745(__fsL102444){return __fsf102746(__fsL102444);}
function __fsc102843(__fsL102444){
handleMonitorAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102746(__fsL102444){var __fso102844=__fsc102843(__fsL102444);if(__fso102844){if(__fso102844.__r||__fso102844.__c)return __fso102844;if(__fso102844.__b)return {__m:1}}return __fsf102747(__fsL102444);}
function __fsf102747(__fsL102444){return __fsf102748(__fsL102444);}
function __fsf102748(__fsL102444){return __fsf102749(__fsL102444);}
function __fsf102749(__fsL102444){return __fsf102750(__fsL102444);}
function __fsf102750(__fsL102444){return __fsf102751(__fsL102444);}
function __fsc102845(__fsL102444){
handleResAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsf102751(__fsL102444){var __fso102846=__fsc102845(__fsL102444);if(__fso102846){if(__fso102846.__r||__fso102846.__c)return __fso102846;if(__fso102846.__b)return {__m:1}}return {__m:1};}
function __fsc102847(__fsL102444){
if(__fsL102444.act.indexOf("gap-")===0){gapAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);return {__b:1};}
if(__fsL102444.act.indexOf("stk2-")===0){stk2Act(__fsL102444.act,__fsL102444.el,__fsL102444.id);return {__b:1};}
if(__fsL102444.act.indexOf("mini2-")===0){mini2Act(__fsL102444.act,__fsL102444.el,__fsL102444.id);return {__b:1};}
return {__b:1};
}
function __fsdf102752(__fsL102444){var __fso102848=__fsc102847(__fsL102444);if(__fso102848){if(__fso102848.__r||__fso102848.__c)return __fso102848;if(__fso102848.__b)return {__m:1}}return __fsf102734(__fsL102444);}
function __fsg102446(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "sms-checkout-toggle":{__m=2}case "sms-open":{__m=2}case "douyin-save":{__m=2}case "douyin-publish":{__m=2}case "douyin-activity":{__m=2}case "wechat-save":{__m=2}case "wechat-test":{__m=2}case "wechat-push":{__m=2}case "wecom-save":{__m=2}case "sms-marketing-send":{__m=2}case "sms-phone-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102600(__fsL102444);if(__m)return {__m:1};return __fsg102447(__fsL102444);}
function __fsg102447(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "sms-phone-del":{__m=2}case "sms-tpl-save":{__m=2}case "cust-add":{__m=2}case "cust-book":{__m=2}case "cust-follow":{__m=2}case "cust-sms":{__m=2}case "cust-black":{__m=2}case "cust-unblack":{__m=2}case "cust-reclaim":{__m=2}case "sms-recharge":{__m=2}case "sms-recharge-custom":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102601(__fsL102444);if(__m)return {__m:1};return __fsg102448(__fsL102444);}
function __fsg102448(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "sms-recharge-do":{__m=2}case "rfm-seg":{__m=2}case "rfm-coupon":{__m=2}case "rfm-coupon-do":{__m=2}case "rfm-sms":{__m=2}case "rfm-sms-do":{__m=2}case "wake-save":{__m=2}case "wake-coupon":{__m=2}case "wake-sms":{__m=2}case "sms-rec-search":{__m=2}case "sms-rec-clear":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102602(__fsL102444);if(__m)return {__m:1};return __fsg102449(__fsL102444);}
function __fsc102849(__fsL102444){
handleCustSmsAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102449(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "sm-switch":{__m=2}case "sm-target-save":{__m=2}case "sm-invite":{__m=2}case "sm-follow":{__m=2}case "sm-reclaim":{__m=2}case "sm-reclaim-do":{__m=1;var __fso102850=__fsc102849(__fsL102444);if(__fso102850){if(__fso102850.__r||__fso102850.__c)return __fso102850;if(__fso102850.__b)return {__m:1}}return __fsf102603(__fsL102444)}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102603(__fsL102444);if(__m)return {__m:1};return __fsg102450(__fsL102444);}
function __fsg102450(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "soft-install":{__m=2}case "driver-run":{__m=2}case "driver-universal":{__m=2}case "driver-open":{__m=2}case "dev-tab":{__m=2}case "dev-save":{__m=2}case "dev-conn-test":{__m=2}case "dev-test":{__m=2}case "dns-save":{__m=2}case "dns-copy":{__m=2}case "dns-auto":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102604(__fsL102444);if(__m)return {__m:1};return __fsg102451(__fsL102444);}
function __fsg102451(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "ping-preset":{__m=2}case "ping-run":{__m=2}case "netdev-filter":{__m=2}case "netdev-add":{__m=2}case "netdev-del":{__m=2}case "netdev-test":{__m=2}case "netdev-check-all":{__m=2}case "ap-add":{__m=2}case "ap-edit":{__m=2}case "ap-edit-cancel":{__m=2}case "ap-del":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102605(__fsL102444);if(__m)return {__m:1};return __fsg102452(__fsL102444);}
function __fsc102851(__fsL102444){
handleDeviceAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102452(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "ap-test":{__m=2}case "ap-refresh":{__m=1;var __fso102852=__fsc102851(__fsL102444);if(__fso102852){if(__fso102852.__b)break;if(__fso102852.__r||__fso102852.__c)return __fso102852}}case "bulk-open":{__m=2}case "bulk-sel":{__m=2}case "bulk-do":{__m=2}case "clock-guard-ack":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102606(__fsL102444);if(__m)return {__m:1};return __fsg102453(__fsL102444);}
function __fsg102453(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "save-conflict-retry":{__m=2}case "save-conflict-export":{__m=2}case "save-conflict-reload":{__m=2}case "save-conflict-force":{__m=2}case "unlink":{__m=2}case "paid-clear":{__m=2}case "sent-add":{__m=2}case "invoice-channel-test":{__m=2}case "credit-repay":{__m=2}case "credit-repay-do":{__m=2}case "tp-preview":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102607(__fsL102444);if(__m)return {__m:1};return __fsg102454(__fsL102444);}
function __fsg102454(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "dayclose-settings-save":{__m=2}case "self-delivery-save":{__m=2}case "imp-refresh":{__m=2}case "imp-confirm":{__m=2}case "warehouse-add":{__m=2}case "warehouse-rename":{__m=2}case "warehouse-del":{__m=2}case "risk-scan":{__m=2}case "sign-settle":{__m=2}case "idle-invite":{__m=2}case "join-fab":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102608(__fsL102444);if(__m)return {__m:1};return __fsg102455(__fsL102444);}
function __fsg102455(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "join-again":{__m=2}case "join-submit":{__m=2}case "asset-sell":{__m=2}case "imp-tpl-save":{__m=2}case "imp-tpl-up":{__m=2}case "imp-tpl-down":{__m=2}case "cleanup-save":{__m=2}case "expiry-cfg-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102609(__fsL102444);if(__m)return {__m:1};return __fsg102456(__fsL102444);}
function __fsc102853(__fsL102444){
handleMiscOpsAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102456(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cleanup-now":{__m=1;var __fso102854=__fsc102853(__fsL102444);if(__fso102854){if(__fso102854.__b)break;if(__fso102854.__r||__fso102854.__c)return __fso102854}}case "today-reset":{__m=2}case "data-range":{__m=2}case "data-filter":{__m=2}case "data-filter-clear":{__m=2}case "data-custom":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102610(__fsL102444);if(__m)return {__m:1};return __fsg102457(__fsL102444);}
function __fsg102457(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "data-report-export":{__m=2}case "rep-cat":{__m=2}case "rep-sub":{__m=2}case "rep-jump":{__m=2}case "rep-fav":{__m=2}case "memrep-level-rep":{__m=2}case "memrep-store-rep":{__m=2}case "rep-sort":{__m=2}case "rep-export":{__m=2}case "rep-print":{__m=2}case "rep-print-paper":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102611(__fsL102444);if(__m)return {__m:1};return __fsg102458(__fsL102444);}
function __fsg102458(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "rep-print-do":{__m=2}case "data-refresh":{__m=2}case "data-table":{__m=2}case "data-table-order":{__m=2}case "data-table-open":{__m=2}case "export-csv":{__m=2}case "daily-report":{__m=2}case "daily-print":{__m=2}case "today-print-pick":{__m=2}case "today-print-do":{__m=2}case "biz-report-print":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102612(__fsL102444);if(__m)return {__m:1};return __fsg102459(__fsL102444);}
function __fsg102459(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "biz-report-range-print":{__m=2}case "daily-lock":{__m=2}case "daily-unlock":{__m=2}case "finance-extra-save":{__m=2}case "memrep-range":{__m=2}case "memrep-level":{__m=2}case "inbound-export":{__m=2}case "inbound-doc-export":{__m=2}case "ledger-export-xlsx":{__m=2}case "cost-card":{__m=2}case "count-view":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102613(__fsL102444);if(__m)return {__m:1};return __fsg102460(__fsL102444);}
function __fsg102460(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "loss-export":{__m=2}case "loss-open":{__m=2}case "ledger-filter":{__m=2}case "ledger-more":{__m=2}case "recon-export":{__m=2}case "stkrep-range":{__m=2}case "ledger-export":{__m=2}case "biz-set-save":{__m=2}case "ana-range":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102614(__fsL102444);if(__m)return {__m:1};return __fsg102461(__fsL102444);}
function __fsc102855(__fsL102444){
handleReportDataAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102461(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "today-biz-toggle":{__m=1;var __fso102856=__fsc102855(__fsL102444);if(__fso102856){if(__fso102856.__b)break;if(__fso102856.__r||__fso102856.__c)return __fso102856}}case "clock-reset":{__m=2}case "sys-brand-save":{__m=2}case "waiter-add":{__m=2}case "waiter-cat":{__m=2}case "waiter-inc":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102615(__fsL102444);if(__m)return {__m:1};return __fsg102462(__fsL102444);}
function __fsg102462(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "waiter-dec":{__m=2}case "waiter-clear":{__m=2}case "waiter-submit":{__m=2}case "copy-text":{__m=2}case "ime-save":{__m=2}case "ime-open":{__m=2}case "boss-ask":{__m=2}case "boss-ask-send":{__m=2}case "boss-voice":{__m=2}case "method-add":{__m=2}case "method-del":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102616(__fsL102444);if(__m)return {__m:1};return __fsg102463(__fsL102444);}
function __fsg102463(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "handover":{__m=2}case "handover-print-only":{__m=2}case "handover-save":{__m=2}case "handover-undo":{__m=2}case "handover-force":{__m=2}case "handover-print":{__m=2}case "review-add":{__m=2}case "review-reply":{__m=2}case "people-tab":{__m=2}case "opening-open":{__m=2}case "opening-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102617(__fsL102444);if(__m)return {__m:1};return __fsg102464(__fsL102444);}
function __fsg102464(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "calc-key":{__m=2}case "calc-clear":{__m=2}case "calc-hist":{__m=2}case "calc-hist-clear":{__m=2}case "calc-copy":{__m=2}case "store-save":{__m=2}case "op-person":{__m=2}case "op-type":{__m=2}case "price-params-save":{__m=2}case "task-add":{__m=2}case "task-done":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102618(__fsL102444);if(__m)return {__m:1};return __fsg102465(__fsL102444);}
function __fsg102465(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "task-del":{__m=2}case "sales-target-save":{__m=2}case "boss-trial":{__m=2}case "boss-pay":{__m=2}case "boss-unlock":{__m=2}case "role-add":{__m=2}case "role-del":{__m=2}case "role-use":{__m=2}case "role-preview-exit":{__m=2}case "cx-popup-read":{__m=2}case "cx-popup-later":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102619(__fsL102444);if(__m)return {__m:1};return __fsg102466(__fsL102444);}
function __fsg102466(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cx-popup-go":{__m=2}case "cx-catchup":{__m=2}case "demo-clear":{__m=2}case "demo-clear-do":{__m=2}case "formal-biz":{__m=2}case "formal-clear-do":{__m=2}case "formal-direct-do":{__m=2}case "demo-restore":{__m=2}case "demo-restore-do":{__m=2}case "full-reset":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102620(__fsL102444);if(__m)return {__m:1};return __fsg102467(__fsL102444);}
function __fsc102857(__fsL102444){
handleStaffOpsAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102467(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "full-reset-do":{__m=1;var __fso102858=__fsc102857(__fsL102444);if(__fso102858){if(__fso102858.__b)break;if(__fso102858.__r||__fso102858.__c)return __fso102858}}case "hero-reset":{__m=2}case "lp-emoji":{__m=2}case "lp-emoji-custom":{__m=2}case "lp-avatar-clear":{__m=2}case "lp-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102621(__fsL102444);if(__m)return {__m:1};return __fsg102468(__fsL102444);}
function __fsg102468(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "fab-restore":{__m=2}case "mini-jump":{__m=2}case "mini-save":{__m=2}case "mini-check":{__m=2}case "tbl-pick-open":{__m=2}case "tbl-pick-card":{__m=2}case "tbl-pick-ok":{__m=2}case "mini-icon-open":{__m=2}case "mini-icon-pick":{__m=2}case "mini-tutor-go":{__m=2}case "mini-tutor-prev":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102622(__fsL102444);if(__m)return {__m:1};return __fsg102469(__fsL102444);}
function __fsg102469(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "mini-tutor-next":{__m=2}case "custom-text-save":{__m=2}case "custom-text-reset":{__m=2}case "top-edit":{__m=2}case "top-reset":{__m=2}case "plan-save":{__m=2}case "plan-auto":{__m=2}case "plan-copy":{__m=2}case "tbl-field-up":{__m=2}case "tbl-field-down":{__m=2}case "glow-pick":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102623(__fsL102444);if(__m)return {__m:1};return __fsg102470(__fsL102444);}
function __fsg102470(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "island-mode":{__m=2}case "outfit-pick":{__m=2}case "tbl-layout":{__m=2}case "namebg-preset":{__m=2}case "namebg-reset":{__m=2}case "tbl-size-reset":{__m=2}case "tbl-font-reset":{__m=2}case "tbl-bg-mode":{__m=2}case "tbl-border-mode":{__m=2}case "tbl-bg-all":{__m=2}case "tbl-border-all":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102624(__fsL102444);if(__m)return {__m:1};return __fsg102471(__fsL102444);}
function __fsg102471(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "rp-logo-clear":{__m=2}case "rp-qr-clear":{__m=2}case "pack-add":{__m=2}case "pack-copy":{__m=2}case "pack-copy-text":{__m=2}case "pack-clear-closed":{__m=2}case "pack-edit-toggle":{__m=2}case "pack-toggle":{__m=2}case "pack-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102625(__fsL102444);if(__m)return {__m:1};return __fsg102472(__fsL102444);}
function __fsc102859(__fsL102444){
handleDecorUiAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102472(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "pack-del":{__m=1;var __fso102860=__fsc102859(__fsL102444);if(__fso102860){if(__fso102860.__b)break;if(__fso102860.__r||__fso102860.__c)return __fso102860}}case "go-back":{__m=2}case "nav":{__m=2}case "go":{__m=2}case "go-system":{__m=2}case "area":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102626(__fsL102444);if(__m)return {__m:1};return __fsg102473(__fsL102444);}
function __fsg102473(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "open-now":{__m=2}case "transfer-all":{__m=2}case "transfer-dish":{__m=2}case "transfer-dish-do":{__m=2}case "open-table":{__m=2}case "back-tables":{__m=2}case "move-table":{__m=2}case "move-to":{__m=2}case "clear-table":{__m=2}case "hold-table":{__m=2}case "hold-del":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102627(__fsL102444);if(__m)return {__m:1};return __fsg102474(__fsL102444);}
function __fsg102474(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "hold-resume":{__m=2}case "hold-checkout":{__m=2}case "go-caller":{__m=2}case "unsettled-go-biz":{__m=2}case "shift-reserve-open":{__m=2}case "shift-reserve-later":{__m=2}case "shift-reserve-save":{__m=2}case "transfer-open":{__m=2}case "transfer-save":{__m=2}case "transfer-sign":{__m=2}case "transfer-sign-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102628(__fsL102444);if(__m)return {__m:1};return __fsg102475(__fsL102444);}
function __fsg102475(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "transfer-shortage":{__m=2}case "transfer-shortage-do":{__m=2}case "transfer-undo":{__m=2}case "area-add":{__m=2}case "area-down":{__m=2}case "area-del":{__m=2}case "area-up":{__m=2}case "fd-table":{__m=2}case "fd-area":{__m=2}case "fd-freeonly":{__m=2}case "fd-sel-cancel":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102629(__fsL102444);if(__m)return {__m:1};return __fsg102476(__fsL102444);}
function __fsg102476(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "fd-book-sel":{__m=2}case "fd-walkin":{__m=2}case "fd-go":{__m=2}case "fd-new":{__m=2}case "fd-clear":{__m=2}case "fd-wait-pass":{__m=2}case "go-tq":{__m=2}case "go-people":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102630(__fsL102444);if(__m)return {__m:1};return __fsg102477(__fsL102444);}
function __fsc102861(__fsL102444){
handleTableBizAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102477(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "start-biz":{__m=1;var __fso102862=__fsc102861(__fsL102444);if(__fso102862){if(__fso102862.__b)break;if(__fso102862.__r||__fso102862.__c)return __fso102862}}case "apply-open":{__m=2}case "merchant-login":{__m=2}case "merchant-account":{__m=2}case "merchant-pass-save":{__m=2}case "merchant-logout-confirm":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102631(__fsL102444);if(__m)return {__m:1};return __fsg102478(__fsL102444);}
function __fsg102478(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "merchant-logout":{__m=2}case "apply-type":{__m=2}case "apply-submit":{__m=2}case "apply-status":{__m=2}case "cloud-login":{__m=2}case "cloud-logout":{__m=2}case "cloud-audit-load":{__m=2}case "apply-retry":{__m=2}case "apply-again":{__m=2}case "apply-del":{__m=2}case "group-tab":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102632(__fsL102444);if(__m)return {__m:1};return __fsg102479(__fsL102444);}
function __fsg102479(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "group-login":{__m=2}case "group-profile-save":{__m=2}case "group-store-add":{__m=2}case "group-store-enter":{__m=2}case "group-store-toggle":{__m=2}case "group-store-del":{__m=2}case "group-sync-save":{__m=2}case "cloud-backup-up":{__m=2}case "cloud-backup-restore":{__m=2}case "group-channel-save":{__m=2}case "cloud-lic-check":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102633(__fsL102444);if(__m)return {__m:1};return __fsg102480(__fsL102444);}
function __fsc102863(__fsL102444){
handleCloudGroupAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102480(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cloud-lic-unbind":{__m=1;var __fso102864=__fsc102863(__fsL102444);if(__fso102864){if(__fso102864.__b)break;if(__fso102864.__r||__fso102864.__c)return __fso102864}}case "maint-open":{__m=2}case "maint-verify":{__m=2}case "maint-exit":{__m=2}case "remember-clear":{__m=2}case "login-profile":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102634(__fsL102444);if(__m)return {__m:1};return __fsg102481(__fsL102444);}
function __fsg102481(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "font-size-step":{__m=2}case "app-fullscreen":{__m=2}case "app-minimize":{__m=2}case "app-quit":{__m=2}case "app-quit-confirm":{__m=2}case "app-quit-force":{__m=2}case "ver":{__m=2}case "ver-toggle":{__m=2}case "ver-close":{__m=2}case "ver-mode":{__m=2}case "mode-change-cancel":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102635(__fsL102444);if(__m)return {__m:1};return __fsg102482(__fsL102444);}
function __fsg102482(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "mode-change-confirm":{__m=2}case "lite-mode":{__m=2}case "lite-format":{__m=2}case "danger-confirm":{__m=2}case "close":{__m=2}case "service":{__m=2}case "hq-contact":{__m=2}case "hq-copy":{__m=2}case "hq-qr-clear":{__m=2}case "account-logout":{__m=2}case "lang-toggle":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102636(__fsL102444);if(__m)return {__m:1};return __fsg102483(__fsL102444);}
function __fsg102483(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "ui-lang":{__m=2}case "pw-change":{__m=2}case "seg-run":{__m=2}case "seg-confirm":{__m=2}case "seg-copy-script":{__m=2}case "ui-font-reset":{__m=2}case "upgrade-open":{__m=2}case "upgrade-check":{__m=2}case "upgrade-install-open":{__m=2}case "upgrade-install-copy":{__m=2}case "upgrade-now":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102637(__fsL102444);if(__m)return {__m:1};return __fsg102484(__fsL102444);}
function __fsg102484(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "upgrade-cancel":{__m=2}case "backup-export":{__m=2}case "backup-mail-save":{__m=2}case "backup-mail-open":{__m=2}case "backup-mail-open-do":{__m=2}case "backup-mail-close":{__m=2}case "backup-mail-close-do":{__m=2}case "backup-mail-send":{__m=2}case "lic-activate":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102638(__fsL102444);if(__m)return {__m:1};return __fsg102485(__fsL102444);}
function __fsc102865(__fsL102444){
handleSystemAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102485(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "backup-import-do":{__m=1;var __fso102866=__fsc102865(__fsL102444);if(__fso102866){if(__fso102866.__b)break;if(__fso102866.__r||__fso102866.__c)return __fso102866}}case "dish-font-open":{__m=2}case "dish-font-reset":{__m=2}case "dish-pad-step":{__m=2}case "dish-more":{__m=2}case "dish-export":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102639(__fsL102444);if(__m)return {__m:1};return __fsg102486(__fsL102444);}
function __fsg102486(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "dish-template":{__m=2}case "dish-add":{__m=2}case "dish-edit":{__m=2}case "dish-save":{__m=2}case "dish-soldout":{__m=2}case "dish-del":{__m=2}case "dish-up":{__m=2}case "dish-down":{__m=2}case "dish-hover-preset":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102640(__fsL102444);if(__m)return {__m:1};return __fsg102487(__fsL102444);}
function __fsc102867(__fsL102444){
handleDishAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102487(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "dish-hover-reset":{__m=1;var __fso102868=__fsc102867(__fsL102444);if(__fso102868){if(__fso102868.__b)break;if(__fso102868.__r||__fso102868.__c)return __fso102868}}case "dl-open":{__m=2}case "dl-bind-save":{__m=2}case "dl-unbind":{__m=2}case "dl-self-open":{__m=2}case "dl-platform-open":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102641(__fsL102444);if(__m)return {__m:1};return __fsg102488(__fsL102444);}
function __fsg102488(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "dl-tab":{__m=2}case "dl-cat":{__m=2}case "dl-range":{__m=2}case "dl-order-open":{__m=2}case "dl-cart-add":{__m=2}case "dl-cart-del":{__m=2}case "dl-order-save":{__m=2}case "dl-accept":{__m=2}case "dl-ready":{__m=2}case "dl-delivered":{__m=2}case "dl-reject":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102642(__fsL102444);if(__m)return {__m:1};return __fsg102489(__fsL102444);}
function __fsg102489(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "dl-reject-save":{__m=2}case "dl-pickup":{__m=2}case "dl-pickup-save":{__m=2}case "dl-refund":{__m=2}case "dl-refund-save":{__m=2}case "dl-print":{__m=2}case "dl-dish-toggle":{__m=2}case "dl-dish-price":{__m=2}case "dl-dish-bind":{__m=2}case "dl-printer-save":{__m=2}case "dl-bind-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102643(__fsL102444);if(__m)return {__m:1};return __fsg102490(__fsL102444);}
function __fsc102869(__fsL102444){
handleDlAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102490(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "dl-bind-del":{__m=2}case "dl-bind-auto":{__m=2}case "dl-fail-bind":{__m=2}case "dl-price-copy":{__m=2}case "dl-report-export":{__m=2}case "dl-report-print":{__m=1;var __fso102870=__fsc102869(__fsL102444);if(__fso102870){if(__fso102870.__r||__fso102870.__c)return __fso102870;if(__fso102870.__b)return {__m:1}}return __fsf102644(__fsL102444)}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102644(__fsL102444);if(__m)return {__m:1};return __fsg102491(__fsL102444);}
function __fsg102491(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "brand-admin-login":{__m=2}case "brand-admin-confirm":{__m=2}case "brand-admin-lock":{__m=2}case "brand-style":{__m=2}case "brand-save":{__m=2}case "brand-name-reset":{__m=2}case "brand-logo-clear":{__m=2}case "brand-archive-save":{__m=2}case "brand-archive-check":{__m=2}case "brand-archive-apply":{__m=2}case "brand-archive-export":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102645(__fsL102444);if(__m)return {__m:1};return __fsg102492(__fsL102444);}
function __fsc102871(__fsL102444){
handleBrandAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102492(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "brand-archive-del":{__m=1;var __fso102872=__fsc102871(__fsL102444);if(__fso102872){if(__fso102872.__b)break;if(__fso102872.__r||__fso102872.__c)return __fso102872}}case "wizard":{__m=2}case "wizard-step":{__m=2}case "wizard-done":{__m=2}case "ai-service":{__m=2}case "ai-ask":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102646(__fsL102444);if(__m)return {__m:1};return __fsg102493(__fsL102444);}
function __fsg102493(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "ai-send":{__m=2}case "assist-voice-type":{__m=2}case "assist-name-color":{__m=2}case "assist-rename-save":{__m=2}case "assist-voice-preview":{__m=2}case "assist-voice-save":{__m=2}case "ai-voice-input":{__m=2}case "assistant-guide":{__m=2}case "guide-go":{__m=2}case "call-num":{__m=2}case "call-scan-open":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102647(__fsL102444);if(__m)return {__m:1};return __fsg102494(__fsL102444);}
function __fsg102494(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "call-scan-go":{__m=2}case "call-scan-input-go":{__m=2}case "wait-open":{__m=2}case "wait-register":{__m=2}case "wait-print":{__m=2}case "wait-reprint-last":{__m=2}case "wait-reprint":{__m=2}case "wait-add":{__m=2}case "wait-call":{__m=2}case "wait-seat":{__m=2}case "wait-cancel":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102648(__fsL102444);if(__m)return {__m:1};return __fsg102495(__fsL102444);}
function __fsg102495(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "wiz-goto":{__m=2}case "wiz-prev":{__m=2}case "wiz-next":{__m=2}case "wiz-done":{__m=2}case "wiz-jump":{__m=2}case "assistant-animal":{__m=2}case "assistant-name-save":{__m=2}case "assistant-name-reset":{__m=2}case "call-identify":{__m=2}case "call-simulate":{__m=2}case "call-book":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102649(__fsL102444);if(__m)return {__m:1};return __fsg102496(__fsL102444);}
function __fsc102873(__fsL102444){
handleCallWaitAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102496(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "call-book-input":{__m=2}case "call-book-cancel":{__m=2}case "call-iface-save":{__m=2}case "call-miss":{__m=2}case "call-add":{__m=2}case "smart-speak":{__m=1;var __fso102874=__fsc102873(__fsL102444);if(__fso102874){if(__fso102874.__r||__fso102874.__c)return __fso102874;if(__fso102874.__b)return {__m:1}}return __fsf102650(__fsL102444)}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102650(__fsL102444);if(__m)return {__m:1};return __fsg102497(__fsL102444);}
function __fsg102497(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "grp-sync-stores":{__m=2}case "grp-item-stores":{__m=2}case "grp-person-add":{__m=2}case "grp-people-search":{__m=2}case "grp-person-del":{__m=2}case "grp-person-disable":{__m=2}case "grp-region-add":{__m=2}case "grp-region-del":{__m=2}case "grp-brand-add":{__m=2}case "grp-brand-del":{__m=2}case "grp-publish-create":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102651(__fsL102444);if(__m)return {__m:1};return __fsg102498(__fsL102444);}
function __fsg102498(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "grp-publish-retry":{__m=2}case "grp-publish-cancel":{__m=2}case "grp-alert-save":{__m=2}case "grp-inspect-create":{__m=2}case "grp-inspect-rectify":{__m=2}case "grp-inspect-done":{__m=2}case "grp-settle-save":{__m=2}case "grp-settle-gen":{__m=2}case "grp-settle-void":{__m=2}case "grp-settle-approve":{__m=2}case "grp-settle-pay":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102652(__fsL102444);if(__m)return {__m:1};return __fsg102499(__fsL102444);}
function __fsc102875(__fsL102444){
handleGrpAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102499(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "grp-report-export":{__m=2}case "grp-report-print":{__m=1;var __fso102876=__fsc102875(__fsL102444);if(__fso102876){if(__fso102876.__b)break;if(__fso102876.__r||__fso102876.__c)return __fso102876}}case "table-people":{__m=2}case "table-people-step":{__m=2}case "table-people-do":{__m=2}case "table":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102653(__fsL102444);if(__m)return {__m:1};return __fsg102500(__fsL102444);}
function __fsg102500(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "table-click-mode":{__m=2}case "table-enter":{__m=2}case "table-mode":{__m=2}case "table-mode-cancel":{__m=2}case "table-pick":{__m=2}case "table-pick-cancel":{__m=2}case "table-split-do":{__m=2}case "table-checkout":{__m=2}case "table-clear-do":{__m=2}case "table-mode-ok":{__m=2}case "table-wait":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102654(__fsL102444);if(__m)return {__m:1};return __fsg102501(__fsL102444);}
function __fsg102501(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "table-batch":{__m=2}case "table-add":{__m=2}case "table-create":{__m=2}case "table-edit":{__m=2}case "table-save":{__m=2}case "table-del":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102655(__fsL102444);if(__m)return {__m:1};return __fsg102502(__fsL102444);}
function __fsc102877(__fsL102444){
handleTableAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102502(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "table-del-do":{__m=1;var __fso102878=__fsc102877(__fsL102444);if(__fso102878){if(__fso102878.__b)break;if(__fso102878.__r||__fso102878.__c)return __fso102878}}case "text-tpl":{__m=2}case "text-tpl-cat":{__m=2}case "text-tt-tab":{__m=2}case "text-tt-font":{__m=2}case "text-tt-style":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102656(__fsL102444);if(__m)return {__m:1};return __fsg102503(__fsL102444);}
function __fsg102503(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "text-tt-anim":{__m=2}case "text-tpl-size-reset":{__m=2}case "fold-toggle":{__m=2}case "fold-all":{__m=2}case "fold-none":{__m=2}case "mkt-extra-save":{__m=2}case "mkt-rules-save":{__m=2}case "mkt-export":{__m=2}case "mpg-all":{__m=2}case "mpg-none":{__m=2}case "mpg-invert":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102657(__fsL102444);if(__m)return {__m:1};return __fsg102504(__fsL102444);}
function __fsg102504(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "mpg-cat-all":{__m=2}case "mpg-cat-none":{__m=2}case "mpg-search-check":{__m=2}case "mpg-dishes-save":{__m=2}case "mt-tab":{__m=2}case "mt-sub":{__m=2}case "mt-cat":{__m=2}case "mt-font":{__m=2}case "mt-align":{__m=2}case "mt-animkind":{__m=2}case "mt-anim":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102658(__fsL102444);if(__m)return {__m:1};return __fsg102505(__fsL102444);}
function __fsg102505(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "mt-phrase":{__m=2}case "mt-bold":{__m=2}case "mt-italic":{__m=2}case "mt-flower":{__m=2}case "mt-tpl":{__m=2}case "mt-fav":{__m=2}case "global-go":{__m=2}case "pre-back":{__m=2}case "pre-clear":{__m=2}case "pre-draft-clear":{__m=2}case "pre-new-res":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102659(__fsL102444);if(__m)return {__m:1};return __fsg102506(__fsL102444);}
function __fsg102506(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cal-quick":{__m=2}case "cal-day":{__m=2}case "cal-period":{__m=2}case "cal-slot":{__m=2}case "cal-new-at":{__m=2}case "cal-today":{__m=2}case "cal-prev":{__m=2}case "cal-next":{__m=2}case "scheme-add":{__m=2}case "scheme-toggle":{__m=2}case "scheme-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102660(__fsL102444);if(__m)return {__m:1};return __fsg102507(__fsL102444);}
function __fsc102879(__fsL102444){
handleMktDecorAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102507(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "scheme-del":{__m=1;var __fso102880=__fsc102879(__fsL102444);if(__fso102880){if(__fso102880.__b)break;if(__fso102880.__r||__fso102880.__c)return __fso102880}}case "decor-template":{__m=2}case "decor-tpl-fmt":{__m=2}case "decor-ftemplate":{__m=2}case "decor-slide":{__m=2}case "decor-comp-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102661(__fsL102444);if(__m)return {__m:1};return __fsg102508(__fsL102444);}
function __fsg102508(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "decor-comp-del":{__m=2}case "decor-comp-move":{__m=2}case "decor-colors-reset":{__m=2}case "decor-logo-clear":{__m=2}case "decor-save":{__m=2}case "decor-sync":{__m=2}case "decor-export":{__m=2}case "decor-page-add":{__m=2}case "decor-page-del":{__m=2}case "decor-page-copy":{__m=2}case "decor-comp-img-clear":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102662(__fsL102444);if(__m)return {__m:1};return __fsg102509(__fsL102444);}
function __fsg102509(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "decor-popup-img-clear":{__m=2}case "decor-float-img-clear":{__m=2}case "decor-bg-clear":{__m=2}case "decor-page-bg-clear":{__m=2}case "decor-tpl-copy":{__m=2}case "decor-mytemplate":{__m=2}case "decor-mytemplate-del":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102663(__fsL102444);if(__m)return {__m:1};return __fsg102510(__fsL102444);}
function __fsc102881(__fsL102444){
handleDecorAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102510(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "decor-link-copy":{__m=1;var __fso102882=__fsc102881(__fsL102444);if(__fso102882){if(__fso102882.__b)break;if(__fso102882.__r||__fso102882.__c)return __fso102882}}case "db-backup-now":{__m=2}case "db-restore-list":{__m=2}case "db-restore-do":{__m=2}case "db-open-folder":{__m=2}case "db-retention-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102664(__fsL102444);if(__m)return {__m:1};return __fsg102511(__fsL102444);}
function __fsg102511(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "db-base-save":{__m=2}case "db-base-test":{__m=2}case "db-brand-pick":{__m=2}case "db-brand-save":{__m=2}case "db-frame-build":{__m=2}case "db-json-build":{__m=2}case "db-frame-parse":{__m=2}case "db-dev-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102665(__fsL102444);if(__m)return {__m:1};return __fsg102512(__fsL102444);}
function __fsc102883(__fsL102444){
handleDbAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102512(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "db-dev-del":{__m=1;var __fso102884=__fsc102883(__fsL102444);if(__fso102884){if(__fso102884.__b)break;if(__fso102884.__r||__fso102884.__c)return __fso102884}}case "habit-prepay":{__m=2}case "habit-bell":{__m=2}case "habit-ticket-issue":{__m=2}case "habit-ticket-redeem":{__m=2}case "habit-tax":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102666(__fsL102444);if(__m)return {__m:1};return __fsg102513(__fsL102444);}
function __fsg102513(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "habit-tip":{__m=2}case "habit-split":{__m=2}case "gift":{__m=2}case "gift-list":{__m=2}case "retail-scan":{__m=2}case "retail-weigh":{__m=2}case "retail-bag":{__m=2}case "retail-heat":{__m=2}case "retail-price":{__m=2}case "retail-price-go":{__m=2}case "retail-reprint":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102667(__fsL102444);if(__m)return {__m:1};return __fsg102514(__fsL102444);}
function __fsg102514(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "verify-coupon":{__m=2}case "verify-coupon2":{__m=2}case "groupbuy-sell":{__m=2}case "theme-preset":{__m=2}case "theme-save":{__m=2}case "theme-reset":{__m=2}case "emoji-store":{__m=2}case "emoji-store-custom":{__m=2}case "emoji-module":{__m=2}case "emoji-module-custom":{__m=2}case "emoji-clear-all":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102668(__fsL102444);if(__m)return {__m:1};return __fsg102515(__fsL102444);}
function __fsg102515(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "tile-edit":{__m=2}case "tile-edit-home":{__m=2}case "tile-save":{__m=2}case "tile-reset":{__m=2}case "tile-size":{__m=2}case "tile-move":{__m=2}case "tile-icon":{__m=2}case "btile-size":{__m=2}case "btile-move":{__m=2}case "btile-icon":{__m=2}case "emoji-table-pick":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102669(__fsL102444);if(__m)return {__m:1};return __fsg102516(__fsL102444);}
function __fsg102516(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "emoji-table-save":{__m=2}case "theme-shape":{__m=2}case "theme-glass":{__m=2}case "theme-perf":{__m=2}case "theme-icon-shape":{__m=2}case "theme-suite":{__m=2}case "theme-suite-scope":{__m=2}case "theme-wallpaper":{__m=2}case "theme-bg-clear":{__m=2}case "preview-join":{__m=2}case "cardq-go":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102670(__fsL102444);if(__m)return {__m:1};return __fsg102517(__fsL102444);}
function __fsc102885(__fsL102444){
handleThemeUiAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102517(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cardq-scan":{__m=2}case "cardq-gun-go":{__m=1;var __fso102886=__fsc102885(__fsL102444);if(__fso102886){if(__fso102886.__b)break;if(__fso102886.__r||__fso102886.__c)return __fso102886}}case "bakery-cake-add":{__m=2}case "bakery-cake-next":{__m=2}case "bakery-cake-cancel":{__m=2}case "bakery-bake-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102671(__fsL102444);if(__m)return {__m:1};return __fsg102518(__fsL102444);}
function __fsg102518(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "bakery-batch-sold":{__m=2}case "bakery-batch-del":{__m=2}case "bakery-slice-weight":{__m=2}case "bakery-slice-add":{__m=2}case "bakery-cake-menu-add":{__m=2}case "supplier-add":{__m=2}case "supplier-del":{__m=2}case "cc-add-row":{__m=2}case "cc-del-row":{__m=2}case "cc-add-new":{__m=2}case "cc-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102672(__fsL102444);if(__m)return {__m:1};return __fsg102519(__fsL102444);}
function __fsg102519(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cc-clear":{__m=2}case "cc-cat":{__m=2}case "cc-filter-btn":{__m=2}case "cc-export":{__m=2}case "supplier-open":{__m=2}case "supplier-save":{__m=2}case "issue-open":{__m=2}case "issue-row-add":{__m=2}case "issue-row-del":{__m=2}case "issue-save":{__m=2}case "semi-open":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102673(__fsL102444);if(__m)return {__m:1};return __fsg102520(__fsL102444);}
function __fsc102887(__fsL102444){
handleBakeryCcAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102520(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "semi-row-add":{__m=2}case "semi-row-del":{__m=2}case "semi-save":{__m=1;var __fso102888=__fsc102887(__fsL102444);if(__fso102888){if(__fso102888.__b)break;if(__fso102888.__r||__fso102888.__c)return __fso102888}}case "tq-jump":{__m=2}case "tq-jump-close":{__m=2}case "tq-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102674(__fsL102444);if(__m)return {__m:1};return __fsg102521(__fsL102444);}
function __fsg102521(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "tq-verify":{__m=2}case "tq-template":{__m=2}case "tq-size":{__m=2}case "tq-toggle":{__m=2}case "tq-area":{__m=2}case "tq-pick":{__m=2}case "tq-pick-all":{__m=2}case "tq-pick-none":{__m=2}case "tq-generate":{__m=2}case "tq-print":{__m=2}case "tq-print-back":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102675(__fsL102444);if(__m)return {__m:1};return __fsg102522(__fsL102444);}
function __fsc102889(__fsL102444){
handleTqAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102522(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "tq-export":{__m=2}case "tq-member-toggle":{__m=2}case "tq-member-template":{__m=2}case "tq-member-save":{__m=2}case "tq-member-download":{__m=2}case "tq-member-print":{__m=1;var __fso102890=__fsc102889(__fsL102444);if(__fso102890){if(__fso102890.__r||__fso102890.__c)return __fso102890;if(__fso102890.__b)return {__m:1}}return __fsf102676(__fsL102444)}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102676(__fsL102444);if(__m)return {__m:1};return __fsg102523(__fsL102444);}
function __fsg102523(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "reserve-info":{__m=2}case "reserve-register":{__m=2}case "reserve":{__m=2}case "reserve-form-cancel":{__m=2}case "reserve-add-sms":{__m=2}case "reserve-add":{__m=2}case "reserve-trial":{__m=2}case "reserve-pay":{__m=2}case "reserve-unlock":{__m=2}case "reserve-sms":{__m=2}case "reserve-dupcheck":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102677(__fsL102444);if(__m)return {__m:1};return __fsg102524(__fsL102444);}
function __fsg102524(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "reserve-deposit":{__m=2}case "reserve-deposit-do":{__m=2}case "reserve-preorder":{__m=2}case "reserve-preorder-save":{__m=2}case "reserve-preorder-draft":{__m=2}case "reserve-invite":{__m=2}case "reserve-cfg-save":{__m=2}case "reserve-export":{__m=2}case "reserve-pick":{__m=2}case "reserve-busy-go":{__m=2}case "reserve-arrive":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102678(__fsL102444);if(__m)return {__m:1};return __fsg102525(__fsL102444);}
function __fsc102891(__fsL102444){
handleReserveAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102525(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "reserve-assign-arrive":{__m=2}case "reserve-cancel":{__m=2}case "reserve-noshow":{__m=2}case "reserve-del":{__m=1;var __fso102892=__fsc102891(__fsL102444);if(__fso102892){if(__fso102892.__b)break;if(__fso102892.__r||__fso102892.__c)return __fso102892}}case "split-to-card":{__m=2}case "return-dish":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102679(__fsL102444);if(__m)return {__m:1};return __fsg102526(__fsL102444);}
function __fsg102526(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "send-order":{__m=2}case "urge":{__m=2}case "return-reason-pick":{__m=2}case "return-new-do":{__m=2}case "return-reason-do":{__m=2}case "return-all-new-do":{__m=2}case "return-all-reason-do":{__m=2}case "return-list":{__m=2}case "return-all":{__m=2}case "checkout":{__m=2}case "co-cash":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102680(__fsL102444);if(__m)return {__m:1};return __fsg102527(__fsL102444);}
function __fsg102527(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "co-recalc":{__m=2}case "co-confirm":{__m=2}case "sup-auth-do":{__m=2}case "void-preview":{__m=2}case "recall":{__m=2}case "pass-num":{__m=2}case "done-num":{__m=2}case "checkout-params-save":{__m=2}case "co-join-member":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102681(__fsL102444);if(__m)return {__m:1};return __fsg102528(__fsL102444);}
function __fsc102893(__fsL102444){
handleCheckoutAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102528(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "co-join-cancel":{__m=1;var __fso102894=__fsc102893(__fsL102444);if(__fso102894){if(__fso102894.__b)break;if(__fso102894.__r||__fso102894.__c)return __fso102894}}case "mem-pick":{__m=2}case "mem-clear":{__m=2}case "mem-box-coupons":{__m=2}case "mem-box-points":{__m=2}case "mem-box-price":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102682(__fsL102444);if(__m)return {__m:1};return __fsg102529(__fsL102444);}
function __fsg102529(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "mem-scroll":{__m=2}case "mem-detail-tx":{__m=2}case "rc-inline-close":{__m=2}case "rc-mode":{__m=2}case "rc-tier":{__m=2}case "rc-promos-open":{__m=2}case "rc-promo-add":{__m=2}case "rc-ledger-open":{__m=2}case "rc-balance-open":{__m=2}case "rc-pick-member":{__m=2}case "banquet-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102683(__fsL102444);if(__m)return {__m:1};return __fsg102530(__fsL102444);}
function __fsg102530(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "banquet-cat":{__m=2}case "banquet-dish":{__m=2}case "banquet-qty":{__m=2}case "banquet-draft-clear":{__m=2}case "banquet-order":{__m=2}case "banquet-menu-apply":{__m=2}case "banquet-call-all":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102684(__fsL102444);if(__m)return {__m:1};return __fsg102531(__fsL102444);}
function __fsc102895(__fsL102444){
handleRcMemAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102531(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "banquet-follow-add":{__m=1;var __fso102896=__fsc102895(__fsL102444);if(__fso102896){if(__fso102896.__b)break;if(__fso102896.__r||__fso102896.__c)return __fso102896}}case "cat":{__m=2}case "cat-toggle":{__m=2}case "batch-recall":{__m=2}case "batch-release":{__m=2}case "recipe-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102685(__fsL102444);if(__m)return {__m:1};return __fsg102532(__fsL102444);}
function __fsg102532(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "recipe-del":{__m=2}case "cat-add":{__m=2}case "cat-rename":{__m=2}case "cat-up":{__m=2}case "cat-down":{__m=2}case "cat-combo":{__m=2}case "cat-add-dish":{__m=2}case "cat-del":{__m=2}case "soldout-open":{__m=2}case "soldout-toggle":{__m=2}case "soldout-qty":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102686(__fsL102444);if(__m)return {__m:1};return __fsg102533(__fsL102444);}
function __fsg102533(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "soldout-unlimited":{__m=2}case "soldout-cat":{__m=2}case "soldout-sched":{__m=2}case "soldout-cat-sched":{__m=2}case "soldout-sched-clear":{__m=2}case "sold-pick-cat":{__m=2}case "sold-pick-all":{__m=2}case "sold-pick-none":{__m=2}case "sold-pick-batch":{__m=2}case "batch-price":{__m=2}case "batch-price-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102687(__fsL102444);if(__m)return {__m:1};return __fsg102534(__fsL102444);}
function __fsg102534(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "batch-soldout":{__m=2}case "type-add":{__m=2}case "type-edit":{__m=2}case "type-save":{__m=2}case "type-del":{__m=2}case "market-add":{__m=2}case "market-del":{__m=2}case "market-save":{__m=2}case "cat-mode":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102688(__fsL102444);if(__m)return {__m:1};return __fsg102535(__fsL102444);}
function __fsc102897(__fsL102444){
handleCatStockAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102535(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cat-wander":{__m=1;var __fso102898=__fsc102897(__fsL102444);if(__fso102898){if(__fso102898.__b)break;if(__fso102898.__r||__fso102898.__c)return __fso102898}}case "fast-cat":{__m=2}case "fast-search":{__m=2}case "fast-checkout":{__m=2}case "fast-pay":{__m=2}case "fast-hold":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102689(__fsL102444);if(__m)return {__m:1};return __fsg102536(__fsL102444);}
function __fsg102536(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "fast-clear":{__m=2}case "fast-cat-seed":{__m=2}case "fast-type":{__m=2}case "fast-note":{__m=2}case "fast-note-save":{__m=2}case "fast-quick-card":{__m=2}case "fast-quick-coupon":{__m=2}case "fast-call-open":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102690(__fsL102444);if(__m)return {__m:1};return __fsg102537(__fsL102444);}
function __fsc102899(__fsL102444){
handleFastAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102537(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "fast-call-close":{__m=1;var __fso102900=__fsc102899(__fsL102444);if(__fso102900){if(__fso102900.__b)break;if(__fso102900.__r||__fso102900.__c)return __fso102900}}case "search-dish":{__m=2}case "add-dish":{__m=2}case "add-fast":{__m=2}case "add-pre":{__m=2}case "spec-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102691(__fsL102444);if(__m)return {__m:1};return __fsg102538(__fsL102444);}
function __fsg102538(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "combo-reroll":{__m=2}case "combo-add":{__m=2}case "temp-dish":{__m=2}case "temp-dish-fast":{__m=2}case "temp-row-add":{__m=2}case "temp-row-del":{__m=2}case "temp-preset-add":{__m=2}case "temp-preset-del":{__m=2}case "temp-add":{__m=2}case "cart-toggle":{__m=2}case "cart-del":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102692(__fsL102444);if(__m)return {__m:1};return __fsg102539(__fsL102444);}
function __fsg102539(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "qty":{__m=2}case "note":{__m=2}case "note-chip":{__m=2}case "taste-add":{__m=2}case "taste-del":{__m=2}case "note-save":{__m=2}case "note-clear":{__m=2}case "item-qty":{__m=2}case "item-price":{__m=2}case "item-disc":{__m=2}case "item-edit-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102693(__fsL102444);if(__m)return {__m:1};return __fsg102540(__fsL102444);}
function __fsc102901(__fsL102444){
handleOrderDishAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102540(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "item-wait":{__m=2}case "item-call":{__m=2}case "item-slow":{__m=2}case "milk-spec":{__m=2}case "temp-settings-save":{__m=1;var __fso102902=__fsc102901(__fsL102444);if(__fso102902){if(__fso102902.__b)break;if(__fso102902.__r||__fso102902.__c)return __fso102902}}case "scale-auto":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102694(__fsL102444);if(__m)return {__m:1};return __fsg102541(__fsL102444);}
function __fsg102541(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "scale-zero":{__m=2}case "weigh-add":{__m=2}case "scale-save":{__m=2}case "scale-test":{__m=2}case "scale-test-zero":{__m=2}case "drawer-open":{__m=2}case "sound-record":{__m=2}case "sound-record-stop":{__m=2}case "sound-clear-custom":{__m=2}case "sound-save":{__m=2}case "sound-test-dish":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102695(__fsL102444);if(__m)return {__m:1};return __fsg102542(__fsL102444);}
function __fsg102542(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "sound-test-pay":{__m=2}case "sound-test-click":{__m=2}case "ticket-field-up":{__m=2}case "ticket-field-down":{__m=2}case "ticket-tab":{__m=2}case "ticket-test-print":{__m=2}case "receipt-save":{__m=2}case "receipt-preview":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102696(__fsL102444);if(__m)return {__m:1};return __fsg102543(__fsL102444);}
function __fsc102903(__fsL102444){
handleReceiptDevAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102543(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "receipt-reset":{__m=1;var __fso102904=__fsc102903(__fsL102444);if(__fso102904){if(__fso102904.__b)break;if(__fso102904.__r||__fso102904.__c)return __fso102904}}case "voice":{__m=2}case "voice-fast":{__m=2}case "voice-start":{__m=2}case "voice-close":{__m=2}case "voice-example":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102697(__fsL102444);if(__m)return {__m:1};return __fsg102544(__fsL102444);}
function __fsg102544(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "voice-text-add":{__m=2}case "voice-suggest":{__m=2}case "voice-clear":{__m=2}case "voice-draft-qty":{__m=2}case "voice-draft-del":{__m=2}case "voice-confirm":{__m=2}case "voice-confirm-send":{__m=2}case "voice-type-pick":{__m=2}case "voice-rec-start":{__m=2}case "voice-rec-stop":{__m=2}case "voice-rec-play":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102698(__fsL102444);if(__m)return {__m:1};return __fsg102545(__fsL102444);}
function __fsc102905(__fsL102444){
handleVoiceAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx);
return {__b:1};
}
function __fsg102545(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "voice-rec-active":{__m=2}case "voice-rec-del":{__m=2}case "voice-save":{__m=2}case "voice-call-preview":{__m=2}case "voice-preview":{__m=1;var __fso102906=__fsc102905(__fsL102444);if(__fso102906){if(__fso102906.__b)break;if(__fso102906.__r||__fso102906.__c)return __fso102906}}case "print-query":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102699(__fsL102444);if(__m)return {__m:1};return __fsg102546(__fsL102444);}
function __fsg102546(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "print-bill":{__m=2}case "print-guest":{__m=2}case "print-consume":{__m=2}case "print-guest-do":{__m=2}case "print-now":{__m=2}case "print-retry":{__m=2}case "print-cancel":{__m=2}case "print-queue-go":{__m=2}case "print-rec-filter":{__m=2}case "print-rec-view":{__m=2}case "print-rec-reprint":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102700(__fsL102444);if(__m)return {__m:1};return __fsg102547(__fsL102444);}
function __fsg102547(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "print-rec-del":{__m=2}case "print-rec-clear":{__m=2}case "print-rec-export":{__m=2}case "print-fault-modal-close":{__m=2}case "print-alert-close":{__m=2}case "print-fault-alert-save":{__m=2}case "print-agent-save":{__m=2}case "print-agent-test":{__m=2}case "print-agent-token-copy":{__m=2}case "print-agent-token-refresh":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102701(__fsL102444);if(__m)return {__m:1};return __fsg102548(__fsL102444);}
function __fsc102907(__fsL102444){
handlePrintAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.t);
return {__b:1};
}
function __fsg102548(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "print-settings-save":{__m=1;var __fso102908=__fsc102907(__fsL102444);if(__fso102908){if(__fso102908.__b)break;if(__fso102908.__r||__fso102908.__c)return __fso102908}}case "pay-method":{__m=2}case "pay-add":{__m=2}case "pay-add-custom":{__m=2}case "pay-up":{__m=2}case "pay-down":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102702(__fsL102444);if(__m)return {__m:1};return __fsg102549(__fsL102444);}
function __fsg102549(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "pay-edit":{__m=2}case "pay-edit-save":{__m=2}case "pay-del":{__m=2}case "pay-save":{__m=2}case "pay-gateway-save":{__m=2}case "pay-recon-run":{__m=2}case "pay-gateway-test":{__m=2}case "pay-auth-submit":{__m=2}case "pay-qr-create":{__m=2}case "pay-query-now":{__m=2}case "pay-panel-cancel":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102703(__fsL102444);if(__m)return {__m:1};return __fsg102550(__fsL102444);}
function __fsc102909(__fsL102444){
handlePayAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102550(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "prepaid-acct-add":{__m=2}case "prepaid-acct-refund":{__m=2}case "prepaid-acct-refund-do":{__m=1;var __fso102910=__fsc102909(__fsL102444);if(__fso102910){if(__fso102910.__b)break;if(__fso102910.__r||__fso102910.__c)return __fso102910}}case "coupon-scan-cam":{__m=2}case "coupon-scan-gun":{__m=2}case "coupon-scan-close":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102704(__fsL102444);if(__m)return {__m:1};return __fsg102551(__fsL102444);}
function __fsg102551(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "coupon-scan-go":{__m=2}case "coupon-confirm":{__m=2}case "coupon-add":{__m=2}case "coupon-copy":{__m=2}case "coupon-copy-text":{__m=2}case "coupon-copy-cancel":{__m=2}case "coupon-edit":{__m=2}case "coupon-del":{__m=2}case "coupon-toggle":{__m=2}case "coupon-restock":{__m=2}case "coupon-issue":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102705(__fsL102444);if(__m)return {__m:1};return __fsg102552(__fsL102444);}
function __fsg102552(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "coupon-issue-level":{__m=2}case "coupon-issue-level-do":{__m=2}case "coupon-issue-target":{__m=2}case "coupon-issue-target-do":{__m=2}case "coupon-qr":{__m=2}case "coupon-poster-print":{__m=2}case "coupon-pack-issue":{__m=2}case "coupon-points-exchange":{__m=2}case "coupon-stamp-exchange":{__m=2}case "coupon-buy":{__m=2}case "coupon-grab":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102706(__fsL102444);if(__m)return {__m:1};return __fsg102553(__fsL102444);}
function __fsg102553(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "coupon-inflate":{__m=2}case "coupon-gift-blast":{__m=2}case "coupon-log-export":{__m=2}case "coupon-expire-sms":{__m=2}case "coupon-transfer":{__m=2}case "coupon-focus":{__m=2}case "coupon-import-template":{__m=2}case "coupon-import-template-xlsx":{__m=2}case "coupon-phones-template":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102707(__fsL102444);if(__m)return {__m:1};return __fsg102554(__fsL102444);}
function __fsc102911(__fsL102444){
handleCouponAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102554(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "coupon-phones-template-xlsx":{__m=1;var __fso102912=__fsc102911(__fsL102444);if(__fso102912){if(__fso102912.__b)break;if(__fso102912.__r||__fso102912.__c)return __fso102912}}case "bill-filter":{__m=2}case "bill-range":{__m=2}case "bill-more":{__m=2}case "bill-all":{__m=2}case "bill-detail":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102708(__fsL102444);if(__m)return {__m:1};return __fsg102555(__fsL102444);}
function __fsg102555(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "bill-invoice":{__m=2}case "bill-invoice-issue":{__m=2}case "bill-invoice-red":{__m=2}case "bill-reprint":{__m=2}case "bill-return-dish":{__m=2}case "bill-void":{__m=2}case "bill-void-part":{__m=2}case "bill-void-all":{__m=2}case "bill-refund":{__m=2}case "bill-reverse-code":{__m=2}case "bill-reverse-auth-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102709(__fsL102444);if(__m)return {__m:1};return __fsg102556(__fsL102444);}
function __fsc102913(__fsL102444){
handleBillAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102556(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "bill-reverse-reason-pick":{__m=2}case "bill-reverse-reason-do":{__m=2}case "bill-reverse-table-pick":{__m=2}case "bill-reverse":{__m=1;var __fso102914=__fsc102913(__fsL102444);if(__fso102914){if(__fso102914.__b)break;if(__fso102914.__r||__fso102914.__c)return __fso102914}}case "promo-focus":{__m=2}case "promo-new-reset":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102710(__fsL102444);if(__m)return {__m:1};return __fsg102557(__fsL102444);}
function __fsg102557(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "promo-add":{__m=2}case "promo-toggle":{__m=2}case "promo-del":{__m=2}case "promo-edit":{__m=2}case "promo-copy":{__m=2}case "promo-copy-text":{__m=2}case "promo-tpl":{__m=2}case "promo-tpl-fill":{__m=2}case "promo-filter-cat":{__m=2}case "promo-filter-status":{__m=2}case "promo-action":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102711(__fsL102444);if(__m)return {__m:1};return __fsg102558(__fsL102444);}
function __fsc102915(__fsL102444){
handlePromoAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102558(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "promo-action-do":{__m=2}case "promo-plan":{__m=2}case "promo-poster":{__m=2}case "promo-poster-copy":{__m=1;var __fso102916=__fsc102915(__fsL102444);if(__fso102916){if(__fso102916.__b)break;if(__fso102916.__r||__fso102916.__c)return __fso102916}}case "level-save":{__m=2}case "level-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102712(__fsL102444);if(__m)return {__m:1};return __fsg102559(__fsL102444);}
function __fsg102559(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "level-del":{__m=2}case "level-apply-all":{__m=2}case "level-apply-all-do":{__m=2}case "ba-pick-member":{__m=2}case "ba-mode":{__m=2}case "ba-quick":{__m=2}case "ba-zero":{__m=2}case "ba-reason":{__m=2}case "birthday-coupon":{__m=2}case "birthday-search":{__m=2}case "birthday-today":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102713(__fsL102444);if(__m)return {__m:1};return __fsg102560(__fsL102444);}
function __fsg102560(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "birthday-export":{__m=2}case "birthday-print":{__m=2}case "birthday-coupon-all":{__m=2}case "birthday-sms-all":{__m=2}case "invite-create":{__m=2}case "invite-copy":{__m=2}case "invite-download":{__m=2}case "invite-sms":{__m=2}case "points-rule-toggle":{__m=2}case "points-rule-save":{__m=2}case "points-gift-add":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102714(__fsL102444);if(__m)return {__m:1};return __fsg102561(__fsL102444);}
function __fsg102561(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "points-gift-del":{__m=2}case "points-expire-clean":{__m=2}case "card-use":{__m=2}case "card-toggle":{__m=2}case "card-del":{__m=2}case "card-transfer":{__m=2}case "card-transfer-do":{__m=2}case "card-refund":{__m=2}case "card-renew":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102715(__fsL102444);if(__m)return {__m:1};return __fsg102562(__fsL102444);}
function __fsc102917(__fsL102444){
handleCardLevelAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102562(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "level-downgrade-check":{__m=1;var __fso102918=__fsc102917(__fsL102444);if(__fso102918){if(__fso102918.__b)break;if(__fso102918.__r||__fso102918.__c)return __fso102918}}case "mp-focus":{__m=2}case "mp-edit":{__m=2}case "mp-edit-cancel":{__m=2}case "mp-copy":{__m=2}case "mp-copy-text":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102716(__fsL102444);if(__m)return {__m:1};return __fsg102563(__fsL102444);}
function __fsg102563(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "mp-add":{__m=2}case "mp-toggle":{__m=2}case "mp-del":{__m=2}case "mp-issue":{__m=2}case "mp-signin-do":{__m=2}case "mp-draw-do":{__m=2}case "mp-group-add":{__m=2}case "mp-group-save":{__m=2}case "mp-group-del":{__m=2}case "mp-group-dishes":{__m=2}case "mp-group-copy":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102717(__fsL102444);if(__m)return {__m:1};return __fsg102564(__fsL102444);}
function __fsc102919(__fsL102444){
handleMpAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102564(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "mp-group-preview":{__m=1;var __fso102920=__fsc102919(__fsL102444);if(__fso102920){if(__fso102920.__b)break;if(__fso102920.__r||__fso102920.__c)return __fso102920}}case "member-search":{__m=2}case "member-search-clear":{__m=2}case "member-page":{__m=2}case "member-add":{__m=2}case "member-detail":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102718(__fsL102444);if(__m)return {__m:1};return __fsg102565(__fsL102444);}
function __fsg102565(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "member-detail-save":{__m=2}case "member-blacklist":{__m=2}case "member-del":{__m=2}case "member-del-do":{__m=2}case "member-card":{__m=2}case "member-pass":{__m=2}case "member-pass-code":{__m=2}case "member-pass-do":{__m=2}case "member-card-status":{__m=2}case "member-card-bind":{__m=2}case "member-card-bind-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102719(__fsL102444);if(__m)return {__m:1};return __fsg102566(__fsL102444);}
function __fsg102566(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "member-card-manual":{__m=2}case "member-card-replace":{__m=2}case "member-card-reissue":{__m=2}case "member-recharge":{__m=2}case "member-recharge-do":{__m=2}case "member-recharge-pick":{__m=2}case "member-balance-pick":{__m=2}case "member-balance-adjust":{__m=2}case "member-balance-adjust-do":{__m=2}case "member-points":{__m=2}case "member-points-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102720(__fsL102444);if(__m)return {__m:1};return __fsg102567(__fsL102444);}
function __fsg102567(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "member-points-adjust":{__m=2}case "member-points-adjust-do":{__m=2}case "member-coupons":{__m=2}case "member-coupon-del":{__m=2}case "member-coupon-del-do":{__m=2}case "member-coupon-issue":{__m=2}case "member-coupon-pack":{__m=2}case "member-coupon-one":{__m=2}case "member-coupon-one-do":{__m=2}case "member-batch-coupon":{__m=2}case "member-batch-coupon-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102721(__fsL102444);if(__m)return {__m:1};return __fsg102568(__fsL102444);}
function __fsg102568(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "member-price-save":{__m=2}case "member-price-batch":{__m=2}case "member-sms-one":{__m=2}case "member-sms-one-do":{__m=2}case "member-sms-send":{__m=2}case "member-import-template":{__m=2}case "member-report-export":{__m=2}case "member-report-print":{__m=2}case "member-rule-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102722(__fsL102444);if(__m)return {__m:1};return __fsg102569(__fsL102444);}
function __fsc102921(__fsL102444){
handleMemberAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102569(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "member-import-template-xlsx":{__m=1;var __fso102922=__fsc102921(__fsL102444);if(__fso102922){if(__fso102922.__b)break;if(__fso102922.__r||__fso102922.__c)return __fso102922}}case "stock-filter":{__m=2}case "stock-cat":{__m=2}case "stock-cat-filter":{__m=2}case "stock-move":{__m=2}case "stock-move-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102723(__fsL102444);if(__m)return {__m:1};return __fsg102570(__fsL102444);}
function __fsg102570(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "stock-loss":{__m=2}case "stock-loss-do":{__m=2}case "stock-edit":{__m=2}case "stock-edit-do":{__m=2}case "stock-del":{__m=2}case "stock-add":{__m=2}case "stock-close-undo":{__m=2}case "stock-tab":{__m=2}case "stock-add-open":{__m=2}case "stock-batches":{__m=2}case "stock-close-do":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102724(__fsL102444);if(__m)return {__m:1};return __fsg102571(__fsL102444);}
function __fsg102571(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "stock-close-export":{__m=2}case "stock-rules-save":{__m=2}case "stock-report-export":{__m=2}case "stock-report-print":{__m=2}case "stock-export":{__m=2}case "stock-template":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102725(__fsL102444);if(__m)return {__m:1};return __fsg102572(__fsL102444);}
function __fsc102923(__fsL102444){
handleStockAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102572(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "stock-template-xlsx":{__m=1;var __fso102924=__fsc102923(__fsL102444);if(__fso102924){if(__fso102924.__b)break;if(__fso102924.__r||__fso102924.__c)return __fso102924}}case "cnt-quick":{__m=2}case "cnt-new-toggle":{__m=2}case "cnt-create":{__m=2}case "cnt-open":{__m=2}case "cnt-fill-book":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102726(__fsL102444);if(__m)return {__m:1};return __fsg102573(__fsL102444);}
function __fsg102573(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cnt-save-draft":{__m=2}case "cnt-submit":{__m=2}case "cnt-approve":{__m=2}case "cnt-back-draft":{__m=2}case "cnt-void":{__m=2}case "cnt-del":{__m=2}case "cnt-recount-toggle":{__m=2}case "cnt-recount-apply":{__m=2}case "cnt-export":{__m=2}case "cnt-print":{__m=2}case "cnt-cycle-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102727(__fsL102444);if(__m)return {__m:1};return __fsg102574(__fsL102444);}
function __fsc102925(__fsL102444){
handleCntAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102574(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "cnt-rec-search":{__m=2}case "cnt-scan":{__m=2}case "count-scan":{__m=1;var __fso102926=__fsc102925(__fsL102444);if(__fso102926){if(__fso102926.__b)break;if(__fso102926.__r||__fso102926.__c)return __fso102926}}case "stk-sbi-open":{__m=2}case "stk-sbi-draft":{__m=2}case "stk-sbi-new":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102728(__fsL102444);if(__m)return {__m:1};return __fsg102575(__fsL102444);}
function __fsg102575(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "stk-sbi-post":{__m=2}case "stk-sbi-submit":{__m=2}case "stk-sbi-edit":{__m=2}case "stk-sbi-edit-save":{__m=2}case "stk-sbi-approve":{__m=2}case "stk-sbi-reverse":{__m=2}case "stk-scan-go":{__m=2}case "stk-scan-in":{__m=2}case "stk-period-save":{__m=2}case "stk-period-close":{__m=2}case "stk-period-reopen":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102729(__fsL102444);if(__m)return {__m:1};return __fsg102576(__fsL102444);}
function __fsg102576(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "stk-dept-add":{__m=2}case "stk-dept-save":{__m=2}case "stk-dept-del":{__m=2}case "stk-cat-pick":{__m=2}case "stk-cat-add":{__m=2}case "stk-cat-rename":{__m=2}case "stk-cat-del":{__m=2}case "stk-cat-up":{__m=2}case "stk-cat-down":{__m=2}case "stk-item-enable":{__m=2}case "stk-acct-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102730(__fsL102444);if(__m)return {__m:1};return __fsg102577(__fsL102444);}
function __fsc102927(__fsL102444){
handleStkAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102577(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "stk-export-xlsx":{__m=1;var __fso102928=__fsc102927(__fsL102444);if(__fso102928){if(__fso102928.__b)break;if(__fso102928.__r||__fso102928.__c)return __fso102928}}case "po-gen":{__m=2}case "po-add":{__m=2}case "po-receive":{__m=2}case "po-del":{__m=2}case "po-edit":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102731(__fsL102444);if(__m)return {__m:1};return __fsg102578(__fsL102444);}
function __fsg102578(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "po-edit-save":{__m=2}case "po-open":{__m=2}case "po-compare-order":{__m=2}case "po-row-add":{__m=2}case "po-row-del":{__m=2}case "po-save":{__m=2}case "po-receive-open":{__m=2}case "po-receive-do":{__m=2}case "po-return-open":{__m=2}case "po-return-do":{__m=2}case "po-cancel":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102732(__fsL102444);if(__m)return {__m:1};return __fsg102579(__fsL102444);}
function __fsc102929(__fsL102444){
handlePoAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102579(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "po-pay":{__m=2}case "po-pay-do":{__m=2}case "po-refund-settle":{__m=2}case "po-approve":{__m=2}case "po-reject":{__m=1;var __fso102930=__fsc102929(__fsL102444);if(__fso102930){if(__fso102930.__r||__fso102930.__c)return __fso102930;if(__fso102930.__b)return {__m:1}}return __fsf102733(__fsL102444)}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102733(__fsL102444);if(__m)return {__m:1};return __fsg102580(__fsL102444);}
function __fsg102580(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "printer-add":{__m=2}case "printer-scan":{__m=2}case "printer-search":{__m=2}case "printer-search-usb":{__m=2}case "printer-search-bt":{__m=2}case "printer-driver":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102734(__fsL102444);if(__m)return {__m:1};return __fsg102581(__fsL102444);}
function __fsg102581(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "printer-driver-save":{__m=2}case "printer-fix":{__m=2}case "printer-assign":{__m=2}case "printer-edit":{__m=2}case "printer-edit-save":{__m=2}case "printer-edit-reset":{__m=2}case "printer-toggle":{__m=2}case "printer-del":{__m=2}case "printer-test":{__m=2}case "printer-area":{__m=2}case "printer-area-all":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102735(__fsL102444);if(__m)return {__m:1};return __fsg102582(__fsL102444);}
function __fsc102931(__fsL102444){
handlePrinterAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102582(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "printer-bind-usb":{__m=2}case "printer-bind-bt":{__m=2}case "printer-bind-serial":{__m=1;var __fso102932=__fsc102931(__fsL102444);if(__fso102932){if(__fso102932.__b)break;if(__fso102932.__r||__fso102932.__c)return __fso102932}}case "tool-open":{__m=2}case "tool-back":{__m=2}case "tool-shot":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102736(__fsL102444);if(__m)return {__m:1};return __fsg102583(__fsL102444);}
function __fsg102583(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "tool-shot-region":{__m=2}case "tool-shot-del":{__m=2}case "tool-shot-folder":{__m=2}case "tool-shot-copy":{__m=2}case "tool-remote-copy":{__m=2}case "tool-ip-pick":{__m=2}case "tool-ip-save":{__m=2}case "tool-open-url":{__m=2}case "tool-net-run":{__m=2}case "tool-net-custom":{__m=2}case "tool-net-copy":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102737(__fsL102444);if(__m)return {__m:1};return __fsg102584(__fsL102444);}
function __fsg102584(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "tool-qr-preset":{__m=2}case "tool-qr-make":{__m=2}case "tool-qr-copy":{__m=2}case "tool-qr-download":{__m=2}case "tool-bar-make":{__m=2}case "tool-bar-print":{__m=2}case "tool-bar-print-back":{__m=2}case "tool-bar-print-send":{__m=2}case "tool-bar-download":{__m=2}case "tool-note-new":{__m=2}case "tool-note-open":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102738(__fsL102444);if(__m)return {__m:1};return __fsg102585(__fsL102444);}
function __fsg102585(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "tool-note-save":{__m=2}case "tool-note-print":{__m=2}case "tool-note-print-back":{__m=2}case "tool-note-print-send":{__m=2}case "tool-note-copy":{__m=2}case "tool-note-export":{__m=2}case "tool-note-del":{__m=2}case "tool-note-del-do":{__m=2}case "tool-link-add":{__m=2}case "tool-link-copy":{__m=2}case "tool-link-del":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102739(__fsL102444);if(__m)return {__m:1};return __fsg102586(__fsL102444);}
function __fsg102586(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "tool-disk-refresh":{__m=2}case "tool-sys-copy":{__m=2}case "tool-cache-clear":{__m=2}case "tool-log-kind":{__m=2}case "tool-log-txt":{__m=2}case "tool-log-csv":{__m=2}case "tool-log-copy":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102740(__fsL102444);if(__m)return {__m:1};return __fsg102587(__fsL102444);}
function __fsc102933(__fsL102444){
handleToolAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102587(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "tool-wx-query":{__m=1;var __fso102934=__fsc102933(__fsL102444);if(__fso102934){if(__fso102934.__b)break;if(__fso102934.__r||__fso102934.__c)return __fso102934}}case "relay-publish":{__m=2}case "relay-codes":{__m=2}case "sync-now":{__m=2}case "term-filter":{__m=2}case "term-search":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102741(__fsL102444);if(__m)return {__m:1};return __fsg102588(__fsL102444);}
function __fsg102588(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "term-search-clear":{__m=2}case "term-monitor":{__m=2}case "term-refresh":{__m=2}case "term-detail":{__m=2}case "term-table":{__m=2}case "term-remind":{__m=2}case "term-toggle":{__m=2}case "sim-scan":{__m=2}case "sim-waiter":{__m=2}case "sim-reserve":{__m=2}case "dvr-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102742(__fsL102444);if(__m)return {__m:1};return __fsg102589(__fsL102444);}
function __fsg102589(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "dvr-add":{__m=2}case "dvr-pick":{__m=2}case "dvr-del":{__m=2}case "dvr-grid":{__m=2}case "dvr-big":{__m=2}case "dvr-playback":{__m=2}case "dvr-test":{__m=2}case "camera-save":{__m=2}case "camera-add":{__m=2}case "camera-pick":{__m=2}case "camera-del":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102743(__fsL102444);if(__m)return {__m:1};return __fsg102590(__fsL102444);}
function __fsg102590(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "camera-live":{__m=2}case "camera-playback":{__m=2}case "camera-snapshot":{__m=2}case "net-type":{__m=2}case "net-real-run":{__m=2}case "ip-test":{__m=2}case "ip-public":{__m=2}case "ip-conflict-check":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102744(__fsL102444);if(__m)return {__m:1};return __fsg102591(__fsL102444);}
function __fsc102935(__fsL102444){
handleMonitorNetAct(__fsL102444.act,__fsL102444.el,__fsL102444.id,__fsL102444.ctx,__fsL102444.t,__fsL102444.e);
return {__b:1};
}
function __fsg102591(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "ip-conflict-fix":{__m=1;var __fso102936=__fsc102935(__fsL102444);if(__fso102936){if(__fso102936.__b)break;if(__fso102936.__r||__fso102936.__c)return __fso102936}}case "monitor-layout":{__m=2}case "monitor-fullscreen":{__m=2}case "monitor-pick":{__m=2}case "monitor-add":{__m=2}case "monitor-save":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102745(__fsL102444);if(__m)return {__m:1};return __fsg102592(__fsL102444);}
function __fsg102592(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "monitor-test":{__m=2}case "monitor-scan":{__m=2}case "monitor-live":{__m=2}case "monitor-playback":{__m=2}case "monitor-snapshot":{__m=2}case "monitor-record":{__m=2}case "monitor-record-stop":{__m=2}case "monitor-intercom":{__m=2}case "monitor-intercom-stop":{__m=2}case "monitor-alarm":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102746(__fsL102444);if(__m)return {__m:1};return __fsg102593(__fsL102444);}
function __fsc102937(__fsL102444){
handleMonitorAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102593(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "monitor-page":{__m=1;var __fso102938=__fsc102937(__fsL102444);if(__fso102938){if(__fso102938.__b)break;if(__fso102938.__r||__fso102938.__c)return __fso102938}}case "res-tbl-bg-all":{__m=2}case "res-tbl-border-all":{__m=2}case "res-tbl-bg-mode":{__m=2}case "res-tbl-border-mode":{__m=2}case "res-tbl-layout":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102747(__fsL102444);if(__m)return {__m:1};return __fsg102594(__fsL102444);}
function __fsg102594(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "res-tbl-size-reset":{__m=2}case "res-island-mode":{__m=2}case "res-tbl-field-up":{__m=2}case "res-tbl-field-down":{__m=2}case "res-tbl-sync-custom":{__m=2}case "res-tbl-reset":{__m=2}case "res-groupby":{__m=2}case "res-check":{__m=2}case "res-guest-arrive":{__m=2}case "res-detail":{__m=2}case "res-custfile":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102748(__fsL102444);if(__m)return {__m:1};return __fsg102595(__fsL102444);}
function __fsg102595(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "res-history":{__m=2}case "res-edit-time":{__m=2}case "res-edit-time-save":{__m=2}case "res-move-table":{__m=2}case "res-move-save":{__m=2}case "res-group":{__m=2}case "res-jump":{__m=2}case "res-status":{__m=2}case "res-alldates":{__m=2}case "res-rep-range":{__m=2}case "res-rep-query":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102749(__fsL102444);if(__m)return {__m:1};return __fsg102596(__fsL102444);}
function __fsg102596(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "res-rep-reset":{__m=2}case "res-rep-export":{__m=2}case "res-rep-detail-export":{__m=2}case "res-rep-print":{__m=2}case "res-deep-dup":{__m=2}case "res-auto-assign":{__m=2}case "res-flow-gen":{__m=2}case "res-flow-next":{__m=2}case "res-idle-invite-all":{__m=2}case "res-far-task":{__m=2}case "res-reclaim2":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102750(__fsL102444);if(__m)return {__m:1};return __fsg102597(__fsL102444);}
function __fsg102597(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "res-wait-add":{__m=2}case "res-wait-del":{__m=2}case "res-wait-promote":{__m=2}case "res-reschedule":{__m=2}case "res-reschedule-do":{__m=2}case "res-deposit-refund":{__m=2}case "res-deposit-refund-do":{__m=2}case "res-contract":{__m=2}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return __fsf102751(__fsL102444);if(__m)return {__m:1};return __fsg102598(__fsL102444);}
function __fsc102939(__fsL102444){
handleResAct(__fsL102444.act,__fsL102444.el,__fsL102444.id);
return {__b:1};
}
function __fsg102598(__fsL102444){var __m=0;switch(__fsL102444.__fsdisc102445){case "res-contract-dl":{__m=1;var __fso102940=__fsc102939(__fsL102444);if(__fso102940){if(__fso102940.__b)break;if(__fso102940.__r||__fso102940.__c)return __fso102940}}}if(__m===3)return __fsdf102752(__fsL102444);if(__m===2)return null;if(__m)return {__m:1};return null;}
function __fsc102942(__fsL102444){
if(langMenuOpen&&!(__fsL102444.e.target.closest&&__fsL102444.e.target.closest("#langBar"))){
  langMenuOpen=false;renderLangBar()}
__fsL102444.el=(__fsL102444.e.target.closest("[data-act]"));
if(!__fsL102444.el){if(!__fsL102444.e.target.closest("#verPanel"))verClose();return {__r:1,v:undefined};}
if(__fsL102444.el.getAttribute("data-act")!=="ver-toggle"&&__fsL102444.el.getAttribute("data-act")!=="ver-mode"
  &&!__fsL102444.e.target.closest("#verPanel"))verClose();
__fsL102444.act=(__fsL102444.el.getAttribute("data-act"));__fsL102444.id=(__fsL102444.el.getAttribute("data-id"));__fsL102444.ctx=(__fsL102444.el.getAttribute("data-ctx"));
if(storeLocked()){
  __fsL102444.lockAllow=({"upgrade-open":1,"upgrade-check":1,"upgrade-now":1,"upgrade-cancel":1,"upgrade-install-open":1,"upgrade-install-copy":1,"service":1,"hq-contact":1,"hq-copy":1,
   "close":1,"merchant-logout-confirm":1,"merchant-logout":1,
   "maint-exit":1,"app-minimize":1,"font-size-step":1,"dish-font-open":1,"dish-font-reset":1,"app-quit":1,"fab-restore":1});
  if(!__fsL102444.lockAllow[__fsL102444.act]&&!(__fsL102444.act==="go"&&__fsL102444.el.getAttribute("data-v")==="home")){
   toast(lockedMsg());return {__r:1,v:undefined};}}
}
function __fsc102943(__fsL102444){
if(__fsL102444.act==="add-dish"||__fsL102444.act==="add-fast"||__fsL102444.act==="add-pre"){playClickSound("dish");clickVibrate("dish")}
 else if(__fsL102444.act!=="co-confirm"&&__fsL102444.act!=="sound-test-dish"
  &&__fsL102444.act!=="sound-test-pay"&&__fsL102444.act!=="sound-test-click"){
  playClickSound("click");clickVibrate("click")}
__fsL102444.t=(curTable?tableById(curTable):null);
__fsL102444._gl=((typeof grpLockBlocked==="function")?grpLockBlocked(__fsL102444.act):null);
if(__fsL102444._gl){toast("总部已锁定"+GRP_LOCK_NAME[__fsL102444._gl]+"，本店不能改；请用集团账号登录或联系总部");return {__r:1,v:undefined};}
}
function __fsc102944(__fsL102444){
__fsL102444.__fsdisc102445=(__fsL102444.act);var __fso102941=__fsg102446(__fsL102444);if(__fso102941&&(__fso102941.__r||__fso102941.__c))return __fso102941;if(!__fso102941){__fso102941=__fsdf102752(__fsL102444);if(__fso102941&&(__fso102941.__r||__fso102941.__c))return __fso102941;}
if(/-(add|save|new|batch)$/.test(__fsL102444.act)||__fsL102444.act==="promo-tpl"
  ||__fsL102444.act==="promo-plan"||__fsL102444.act==="promo-copy")flushSave();
}
document.addEventListener("click",function (e){var __fsL102444={__this:this,__args:arguments};__fsL102444.e=e;var __hs=[__fsc102942,__fsc102943,__fsc102944];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102444);if(__o&&__o.__r)return __o.v}});
/* 拖动滑杆防闪：拖动中只改单个CSS变量(rAF合并、值没变不写)，
   不跑全量applyTheme(几十个变量+body属性+背景图重设会全界面闪)；
   字号滑杆拖动中只预览、松手(change)才全界面生效一次 */
var _liveVars={},_liveRaf=0;
function themeLiveVar(k,v){if(_liveVars[k]===v&&document.documentElement.style.getPropertyValue(k)===v)return;_liveVars[k]=v;
 if(_liveRaf)return;_liveRaf=requestAnimationFrame(function(){_liveRaf=0;
  var r=document.documentElement.style;
  for(var kk in _liveVars){if(r.getPropertyValue(kk)!==_liveVars[kk])
   r.setProperty(kk,_liveVars[kk])}})}
function fontDragPreview(v){var a=document.getElementById("uiFontPreview");
 if(a)a.style.fontSize=v+"px";
 var b=document.getElementById("thFontPreview");
 if(b)b.style.fontSize=(v*1.15)+"px"}
function __fsc102946(__fsL102945){
readMiniDecor();
__fsL102945._mt=(miniTextCfg());
if(__fsL102945.e.target.id==="mt-text")__fsL102945._mt.text=__fsL102945.e.target.value;
  else if(__fsL102945.e.target.id==="mt-size")__fsL102945._mt.size=parseInt(__fsL102945.e.target.value,10)||30;
  else if(__fsL102945.e.target.id==="mt-opacity")__fsL102945._mt.opacity=parseInt(__fsL102945.e.target.value,10)||100;
  else if(__fsL102945.e.target.id==="mt-speed")__fsL102945._mt.speed=parseInt(__fsL102945.e.target.value,10)||0;
  else if(__fsL102945.e.target.id==="mt-bend")__fsL102945._mt.bend=parseInt(__fsL102945.e.target.value,10)||0;
  else if(__fsL102945.e.target.id==="mt-color")__fsL102945._mt[__fsL102945._mt.sub==="text"?"color":__fsL102945._mt.sub]=__fsL102945.e.target.value;
  else if(__fsL102945.e.target.id==="mt-on")__fsL102945._mt[__fsL102945._mt.sub+"On"]=__fsL102945.e.target.checked;
save();
__fsL102945._box=(document.getElementById("miniTextCard"));
}
function __fsc102947(__fsL102945){
if(__fsL102945._box&&__fsL102945.e.target.id!=="mt-text"){__fsL102945._tmp=(document.createElement("div"));
   __fsL102945._tmp.innerHTML=miniTextHtml();__fsL102945._box.replaceWith(__fsL102945._tmp.firstChild)}
miniPhoneRefresh()
}
function __fsc102949(__fsL102945){
__fsL102945.map=({"th-primary":"primary","th-accent":"accent","th-side":"side","th-bg":"bg",
  "th-border":"border","th-text":"text","th-muted":"muted"});
if(__fsL102945.map[__fsL102945.e.target.id]){S.theme[__fsL102945.map[__fsL102945.e.target.id]]=__fsL102945.e.target.value;S.theme.userColor20261219=1;
  themeLiveVar("--"+__fsL102945.map[__fsL102945.e.target.id],__fsL102945.e.target.value)}
if(__fsL102945.e.target.id==="weigh-kg"){__fsL102945._wamt=($("#weighAmt"));
  __fsL102945._wv2=(Math.max(0,parseFloat(__fsL102945.e.target.value)||0));
  if(__fsL102945._wamt)__fsL102945._wamt.textContent=money(scaleToJin(__fsL102945._wv2)*(parseFloat(__fsL102945._wamt.getAttribute("data-price"))||0));
  __fsL102945._wsr=($("#scaleRead"));if(__fsL102945._wsr)__fsL102945._wsr.textContent=__fsL102945._wv2.toFixed(scaleUnit()==="克"?0:2)+" "+scaleUnit()}
__fsL102945.rmap=({"th-radius":["radius","px"],"th-font":["fontsize","px"],
  "th-border-width":["borderWidth","px"],"th-btn-pad":["btnPad","px"],
  "th-bg-blur":["bgBlur","px"],"th-glass-blur":["glassBlur","px"],
  "th-glass-alpha":["glassAlpha","%"],"th-icon-scale":["iconScale","%"]});
}
function __fsc102950(__fsL102945){
if(__fsL102945.e.target.id==="dish-font-range"||__fsL102945.e.target.id==="dish-font-num"){
  if(!S.theme)S.theme={};
  S.theme.dishFont=Math.min(28,Math.max(12,parseInt(__fsL102945.e.target.value,10)||17));
  themeLiveVar("--dish-font",S.theme.dishFont+"px");
  __fsL102945._pr=(document.getElementById("dish-font-range"));__fsL102945._pn=(document.getElementById("dish-font-num"));
  if(__fsL102945._pr&&__fsL102945.e.target!==__fsL102945._pr)__fsL102945._pr.value=S.theme.dishFont;
  if(__fsL102945._pn&&__fsL102945.e.target!==__fsL102945._pn)__fsL102945._pn.value=S.theme.dishFont}
}
function __fsc102951(__fsL102945){
if(__fsL102945.e.target.id==="dish-pad-range"||__fsL102945.e.target.id==="dish-pad-num"){
  if(!S.theme)S.theme={};
  S.theme.dishPad=Math.min(32,Math.max(6,parseInt(__fsL102945.e.target.value,10)||16));
  themeLiveVar("--dish-pad",S.theme.dishPad+"px");
  __fsL102945._ppr=(document.getElementById("dish-pad-range"));__fsL102945._ppn=(document.getElementById("dish-pad-num"));
  if(__fsL102945._ppr&&__fsL102945.e.target!==__fsL102945._ppr)__fsL102945._ppr.value=S.theme.dishPad;
  if(__fsL102945._ppn&&__fsL102945.e.target!==__fsL102945._ppn)__fsL102945._ppn.value=S.theme.dishPad}
}
function __fsc102952(__fsL102945){
if(__fsL102945.rmap[__fsL102945.e.target.id]){S.theme[__fsL102945.rmap[__fsL102945.e.target.id][0]]=__fsL102945.e.target.id==="th-font"?parseFloat(__fsL102945.e.target.value):parseInt(__fsL102945.e.target.value,10);
  if(__fsL102945.e.target.id==="th-font")fontDragPreview(S.theme.fontsize);
  else{__fsL102945._lv=({"th-radius":["--radius",__fsL102945.e.target.value+"px"],
   "th-border-width":["--border-w",__fsL102945.e.target.value+"px"],
   "th-btn-pad":["--btn-pad-y",__fsL102945.e.target.value+"px"],
   "th-glass-blur":["--glass-blur",__fsL102945.e.target.value+"px"],
   "th-glass-alpha":["--glass-a",Math.max(94,parseInt(__fsL102945.e.target.value,10)||94)+"%"],
   "th-icon-scale":["--icon-scale",String((parseInt(__fsL102945.e.target.value,10)||100)/100)]}[__fsL102945.e.target.id]);
   if(__fsL102945._lv)themeLiveVar(__fsL102945._lv[0],__fsL102945._lv[1]);
   if(__fsL102945.e.target.id==="th-bg-blur"){__fsL102945._bg=(document.getElementById("bgLayer"));
    if(__fsL102945._bg)__fsL102945._bg.style.filter="blur("+(parseInt(__fsL102945.e.target.value,10)||0)+"px)"}}
  __fsL102945.rv=(document.getElementById(__fsL102945.e.target.id+"-v"));if(__fsL102945.rv)__fsL102945.rv.textContent=__fsL102945.e.target.value+__fsL102945.rmap[__fsL102945.e.target.id][1]}
}
function __fsc102953(__fsL102945){
if(__fsL102945.e.target.id==="th-bg-opacity"){S.theme.bgOpacity=parseFloat(__fsL102945.e.target.value);
  __fsL102945._bg2=(document.getElementById("bgLayer"));
  if(__fsL102945._bg2&&__fsL102945._bg2.dataset.bgKey)__fsL102945._bg2.style.opacity=Math.min(1,S.theme.bgOpacity);
  __fsL102945.ov=(document.getElementById("th-bg-opacity-v"));if(__fsL102945.ov)__fsL102945.ov.textContent=__fsL102945.e.target.value}
if(/^mt-(text|size|opacity|speed|bend|color|on)$/.test(__fsL102945.e.target.id||"")){var __fso102948=__fsc102946(__fsL102945);if(!__fso102948)__fso102948=__fsc102947(__fsL102945);if(__fso102948&&(__fso102948.__r||__fso102948.__b||__fso102948.__c))return __fso102948;}
}
function __fsc102954(__fsL102945){
if(__fsL102945.e.target.id==="ui-font-range"||__fsL102945.e.target.id==="ui-font-num"){
  if(!S.theme)S.theme={};
  S.theme.fontsize=Math.min(20,Math.max(13,parseFloat(__fsL102945.e.target.value)||16.5));
  fontDragPreview(S.theme.fontsize);
  __fsL102945._ur=(document.getElementById("ui-font-range"));__fsL102945._un=(document.getElementById("ui-font-num"));
  if(__fsL102945._ur&&__fsL102945.e.target!==__fsL102945._ur)__fsL102945._ur.value=S.theme.fontsize;
  if(__fsL102945._un&&__fsL102945.e.target!==__fsL102945._un)__fsL102945._un.value=S.theme.fontsize}
if(__fsL102945.e.target.id==="th-ui-font"){S.theme.uiFont=__fsL102945.e.target.value;applyTheme()}
if(__fsL102945.e.target.id==="th-font-style"){S.theme.fontStyle=__fsL102945.e.target.value;applyTheme()}
if(__fsL102945.e.target.id==="th-font-effect"){S.theme.fontEffect=__fsL102945.e.target.value;if(__fsL102945.e.target.value!=="none")S.theme.dynFx=true;applyTheme();save()}
}
function __fsc102955(__fsL102945){
if(__fsL102945.e.target.id==="th-emoji-effect"){S.theme.emojiEffect=__fsL102945.e.target.value;if(__fsL102945.e.target.value!=="none")S.theme.dynFx=true;applyTheme();save()}
if(__fsL102945.e.target.id==="th-font-weight"){S.theme.fontWeight=parseInt(__fsL102945.e.target.value,10);
  themeLiveVar("--font-weight",String(S.theme.fontWeight))}
if(__fsL102945.e.target.id==="th-letter-spacing"){S.theme.letterSpacing=parseFloat(__fsL102945.e.target.value);
  themeLiveVar("--letter-spacing",String(S.theme.letterSpacing)+"em")}
if(__fsL102945.e.target.id==="emoji-module")window._emojiModule=__fsL102945.e.target.value;
if(__fsL102945.e.target.id==="th-dyn-fx"){S.theme.dynFx=__fsL102945.e.target.checked;applyTheme();save()}
if(__fsL102945.e.target.id==="th-shine-fx"){S.theme.shineFx=__fsL102945.e.target.checked;if(__fsL102945.e.target.checked&&S.theme.glowStyle==="off")S.theme.glowStyle="default";applyTheme();save()}
if(/^isl-(bg1|bg2|text|dot|glow)$/.test(__fsL102945.e.target.id)){
  if(!S.theme.islandColors)S.theme.islandColors={};
  S.theme.islandColors[__fsL102945.e.target.id.slice(4)]=__fsL102945.e.target.value;
  S.theme.islandMode="custom";applyTheme();save()}
if(__fsL102945.e.target.id==="dl-plat-sel"){window._dlPlat=__fsL102945.e.target.value;render()}
}
function __fsc102956(__fsL102945){
if(__fsL102945.e.target.id==="tn-show"){topNavCfg().show=__fsL102945.e.target.checked;save();render()}
if(/^tn-(w|h|fs)$/.test(__fsL102945.e.target.id)){
  __fsL102945.tnK=({w:"w",h:"h",fs:"fs"}[__fsL102945.e.target.id.slice(3)]);
  topNavCfg()[__fsL102945.tnK]=parseInt(__fsL102945.e.target.value,10);
  __fsL102945.tnV=(document.getElementById(__fsL102945.e.target.id+"-v"));
  if(__fsL102945.tnV)__fsL102945.tnV.textContent=__fsL102945.e.target.value+"px";
  __fsL102945.tnP=(document.getElementById("tn-preview"));
  if(__fsL102945.tnP){__fsL102945.tnC=(topNavCfg());
   __fsL102945.tnP.querySelectorAll("button").forEach(function(b){
    b.style.height=__fsL102945.tnC.h+"px";b.style.fontSize=__fsL102945.tnC.fs+"px";
    b.style.width=__fsL102945.tnC.w?__fsL102945.tnC.w+"px":""})}}
if(/^tn-(fg|bg)$/.test(__fsL102945.e.target.id)){
  __fsL102945.tnC2=(topNavCfg());__fsL102945.tnC2[__fsL102945.e.target.id.slice(3)]=__fsL102945.e.target.value;
  if(topNavFixContrast(__fsL102945.tnC2)){
   toast("对比度不够，文字已自动改成"+(hexLum(__fsL102945.tnC2.bg)<0.6?"金/白字":"深字"));
   __fsL102945.tnFg=(document.getElementById("tn-fg"));if(__fsL102945.tnFg)__fsL102945.tnFg.value=__fsL102945.tnC2.fg}
  save();renderNav();
  __fsL102945.tnP2=(document.getElementById("tn-preview"));
  if(__fsL102945.tnP2)__fsL102945.tnP2.querySelectorAll("button").forEach(function(b){
   b.style.color=__fsL102945.tnC2.fg;b.style.background=__fsL102945.tnC2.bg})}
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-tn-mod")){
  __fsL102945.tnM=(__fsL102945.e.target.getAttribute("data-tn-mod"));__fsL102945.tnC3=(topNavCfg());
  if(__fsL102945.e.target.checked)__fsL102945.tnC3.hidden=__fsL102945.tnC3.hidden.filter(function(x){return x!==__fsL102945.tnM});
  else if(__fsL102945.tnC3.hidden.indexOf(__fsL102945.tnM)<0)__fsL102945.tnC3.hidden.push(__fsL102945.tnM);
  save();renderNav()}
}
function __fsc102957(__fsL102945){
if(/^hero-(bg|fg)$/.test(__fsL102945.e.target.id)){
  __fsL102945.hc2=(heroCfg());__fsL102945.hc2[__fsL102945.e.target.id.slice(5)]=__fsL102945.e.target.value;S.theme.userColor20261219=1;
  if(heroFixContrast(__fsL102945.hc2)){toast("对比度不够，文字已自动改成"
   +(hexLum(__fsL102945.hc2.bg)<0.3?"浅色":"深色"));
   __fsL102945.hFg=(document.getElementById("hero-fg"));if(__fsL102945.hFg)__fsL102945.hFg.value=__fsL102945.hc2.fg}
  save();__fsL102945.hp=(document.getElementById("heroPreview"));
  if(__fsL102945.hp){__fsL102945.hp.style.setProperty("--hero-bg",__fsL102945.hc2.bg);
   __fsL102945.hp.style.setProperty("--hero-fg",__fsL102945.hc2.fg)}}
if(/^hero-(scale|w)$/.test(__fsL102945.e.target.id)){
  __fsL102945.hc3=(heroCfg());__fsL102945.hc3[__fsL102945.e.target.id.slice(5)]=parseInt(__fsL102945.e.target.value,10);
  save();__fsL102945.hv=(document.getElementById(__fsL102945.e.target.id+"-v"));
  if(__fsL102945.hv)__fsL102945.hv.textContent=__fsL102945.e.target.value+"%";
  __fsL102945.hp2=(document.getElementById("heroPreview"));
  if(__fsL102945.hp2){__fsL102945.hp2.style.setProperty("--hero-scale",__fsL102945.hc3.scale/100);
   __fsL102945.hp2.style.width=__fsL102945.hc3.w+"%"}}
if(__fsL102945.e.target.id==="hero-show"){heroCfg().show=__fsL102945.e.target.checked;save();render()}
if(__fsL102945.e.target.id==="today-show"){todayCfg().show=__fsL102945.e.target.checked;save();render()}
}
function __fsc102958(__fsL102945){
if(/^today-(bg|fg)$/.test(__fsL102945.e.target.id)){
  __fsL102945.tc2=(todayCfg());__fsL102945.tc2[__fsL102945.e.target.id.slice(6)]=__fsL102945.e.target.value;S.theme.userColor20261219=1;
  __fsL102945._th=({bg:__fsL102945.tc2.bg,fg:__fsL102945.tc2.fg});
  if(heroFixContrast(__fsL102945._th)){__fsL102945.tc2.fg=__fsL102945._th.fg;toast("对比度不够，文字已自动改成"
   +(hexLum(__fsL102945.tc2.bg)<0.3?"浅色":"深色"));
   __fsL102945.tFg=(document.getElementById("today-fg"));if(__fsL102945.tFg)__fsL102945.tFg.value=__fsL102945.tc2.fg}
  save();__fsL102945.tp=(document.getElementById("todayPreview"));
  if(__fsL102945.tp){__fsL102945.tp.style.setProperty("--today-bg",__fsL102945.tc2.bg);
   __fsL102945.tp.style.setProperty("--today-fg",__fsL102945.tc2.fg)}}
if(/^today-(scale|w)$/.test(__fsL102945.e.target.id)){
  __fsL102945.tc3=(todayCfg());__fsL102945.tc3[__fsL102945.e.target.id.slice(6)]=parseInt(__fsL102945.e.target.value,10);
  save();__fsL102945.tv2=(document.getElementById(__fsL102945.e.target.id+"-v"));
  if(__fsL102945.tv2)__fsL102945.tv2.textContent=__fsL102945.e.target.value+(__fsL102945.e.target.id==="today-w"?"px":"%");
  __fsL102945.tp2=(document.getElementById("todayPreview"));
  if(__fsL102945.tp2)__fsL102945.tp2.style.setProperty("--today-scale",__fsL102945.tc3.scale/100)}
if(__fsL102945.e.target.id==="clock-show"){clockCfg().show=__fsL102945.e.target.checked;save();applyClockCfg()}
if(/^clock-(bg|fg)$/.test(__fsL102945.e.target.id)){
  __fsL102945.cc2=(clockCfg());__fsL102945.cc2[__fsL102945.e.target.id.slice(6)]=__fsL102945.e.target.value;
  __fsL102945._ch=({bg:__fsL102945.cc2.bg,fg:__fsL102945.cc2.fg});
  if(heroFixContrast(__fsL102945._ch)){__fsL102945.cc2.fg=__fsL102945._ch.fg;toast("对比度不够，文字已自动改成"
   +(hexLum(__fsL102945.cc2.bg)<0.3?"浅色":"深色"));
   __fsL102945.cFg=(document.getElementById("clock-fg"));if(__fsL102945.cFg)__fsL102945.cFg.value=__fsL102945.cc2.fg}
  save();applyClockCfg()}
}
function __fsc102959(__fsL102945){
if(__fsL102945.e.target.id==="clock-scale"){
  clockCfg().scale=parseInt(__fsL102945.e.target.value,10);save();
  __fsL102945.cv=(document.getElementById("clock-scale-v"));
  if(__fsL102945.cv)__fsL102945.cv.textContent=__fsL102945.e.target.value+"%";applyClockCfg()}
if(__fsL102945.e.target.id==="th-glass-btn"){S.theme.glassBtn=__fsL102945.e.target.checked;applyTheme();save()}
if(__fsL102945.e.target.id==="th-glass-icon"){S.theme.glassIcon=__fsL102945.e.target.checked;applyTheme();save()}
if(__fsL102945.e.target.id==="printRecQ"){printRecQ=__fsL102945.e.target.value.trim();
  __fsL102945.prl=(document.getElementById("printRecList"));
  if(__fsL102945.prl)__fsL102945.prl.innerHTML=printRecListHtml()}
if(__fsL102945.e.target.id==="th-table-scroll"){S.theme.tableScroll=__fsL102945.e.target.checked;save();render()}
if(/^th-island-(busy|free|reserved)$/.test(__fsL102945.e.target.id)){
  if(!S.theme.islandShow)S.theme.islandShow={};
  S.theme.islandShow[__fsL102945.e.target.id.slice(10)]=__fsL102945.e.target.checked;save();render()}
if(__fsL102945.e.target.id==="th-table-neon"){S.theme.tableNeon=__fsL102945.e.target.checked;applyTheme();save()}
if(__fsL102945.e.target.id==="th-dish-hover-on"){
  __fsL102945.dhNow=(dishHoverCfg());
  S.theme.dishHover={on:__fsL102945.e.target.checked,preset:__fsL102945.dhNow.preset,colors:__fsL102945.dhNow.colors};
  applyTheme();save()}
}
function __fsc102960(__fsL102945){
if(/^th-dish-hover-c[0-5]$/.test(__fsL102945.e.target.id)){
  __fsL102945.dhCols2=([]);
  for(__fsL102945.dhi2=(0);__fsL102945.dhi2<6;__fsL102945.dhi2++){__fsL102945.dhEl2=(document.getElementById("th-dish-hover-c"+__fsL102945.dhi2));
   if(__fsL102945.dhEl2)__fsL102945.dhCols2.push(__fsL102945.dhEl2.value)}
  S.theme.dishHover={on:true,preset:"custom",colors:__fsL102945.dhCols2};
  __fsL102945.dhOnEl=(document.getElementById("th-dish-hover-on"));
  if(__fsL102945.dhOnEl)__fsL102945.dhOnEl.checked=true;
  $$('[data-act="dish-hover-preset"]').forEach(function(b){
   b.classList.remove("pri");b.setAttribute("aria-pressed","false");
   b.innerHTML=b.innerHTML.replace(" · 已选","")});
  applyTheme();save()}
if(/^th-tblbg-(busy|prebill|reserved|paid|free)$/.test(__fsL102945.e.target.id)){
  if(!S.theme.tableBg)S.theme.tableBg={};
  __fsL102945.bgK2=(__fsL102945.e.target.id.slice(9));
  if(!S.theme.tableBg[__fsL102945.bgK2])S.theme.tableBg[__fsL102945.bgK2]={};
  S.theme.tableBg[__fsL102945.bgK2].color=__fsL102945.e.target.value;
  S.theme.tableBg[__fsL102945.bgK2].mode="solid";S.theme.userColor20261219=1;
  applyTheme();save();render()}
if(__fsL102945.e.target.id==="res-tbl-font"){reserveTableCfg().fontSize=parseInt(__fsL102945.e.target.value,10);
  themeLiveVar("--rtbl-font",reserveTableCfg().fontSize+"px");
  __fsL102945.rfv=(document.getElementById("res-tbl-font-v"));
  if(__fsL102945.rfv)__fsL102945.rfv.textContent=__fsL102945.e.target.value+"px"}
if(__fsL102945.e.target.id==="res-tbl-text"){__fsL102945.rtc2=(reserveTableCfg());
  __fsL102945.rtc2.textColor=__fsL102945.e.target.value;__fsL102945.rtc2.textAuto=false;
  __fsL102945.rta=(document.getElementById("res-tbl-text-auto"));
  if(__fsL102945.rta)__fsL102945.rta.checked=false;applyTheme();save()}
if(__fsL102945.e.target.id==="res-tbl-text-auto"){reserveTableCfg().textAuto=__fsL102945.e.target.checked;
  applyTheme();save()}
}
function __fsc102961(__fsL102945){
if(/^res-tblbg-(busy|prebill|reserved|paid|free)$/.test(__fsL102945.e.target.id)){
  __fsL102945.rbgK2=(__fsL102945.e.target.id.slice(10));
  reserveTableCfg().bg[__fsL102945.rbgK2].color=__fsL102945.e.target.value;
  reserveTableCfg().bg[__fsL102945.rbgK2].mode="solid";S.theme.userColor20261219=1;
  applyTheme();save()}
if(/^res-neon-(busy|prebill|reserved|paid|free)$/.test(__fsL102945.e.target.id)){
  reserveTableCfg().neon[__fsL102945.e.target.id.slice(9)]=__fsL102945.e.target.value;S.theme.userColor20261219=1;
  applyTheme();save()}
if(__fsL102945.e.target.id==="res-table-neon"){reserveTableCfg().neonOn=__fsL102945.e.target.checked;
  applyTheme();save()}
if(__fsL102945.e.target.id==="res-island-on"){reserveTableCfg().island.on=__fsL102945.e.target.checked;
  save();render()}
if(/^res-island-(busy|free|reserved)$/.test(__fsL102945.e.target.id)){
  reserveTableCfg().island[__fsL102945.e.target.id.slice(11)]=__fsL102945.e.target.checked;
  save();render()}
if(__fsL102945.e.target.id==="res-island-speed"){
  /* 与营业共用同一速度字段, 所有桌同速 */
  S.theme.tableScrollSpeed=parseInt(__fsL102945.e.target.value,10);
  reserveTableCfg().island.speed=S.theme.tableScrollSpeed;save();islMeasureAll();
  __fsL102945.risv=(document.getElementById("res-island-speed-v"));
  if(__fsL102945.risv)__fsL102945.risv.textContent=__fsL102945.e.target.value}
if(/^res-isl-(bg1|bg2|text|dot|glow)$/.test(__fsL102945.e.target.id)){
  __fsL102945.risl=(reserveTableCfg().island);
  __fsL102945.risl.colors[__fsL102945.e.target.id.slice(8)]=__fsL102945.e.target.value;
  __fsL102945.risl.mode="custom";save()}
if(__fsL102945.e.target.id==="res-tbl-graphic"){reserveTableCfg().showGraphic=__fsL102945.e.target.checked;
  save();render()}
if(__fsL102945.e.target.id==="res-tbl-seats"){reserveTableCfg().showSeats=__fsL102945.e.target.checked;
  save();render()}
}
function __fsc102962(__fsL102945){
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-res-tbl-field-on")){
  __fsL102945.rkOn=(__fsL102945.e.target.getAttribute("data-res-tbl-field-on"));
  reserveTableFieldsCfg().forEach(function(f){if(f.k===__fsL102945.rkOn)f.on=__fsL102945.e.target.checked});
  save();render()}
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-res-tbl-field-label")){
  __fsL102945.rkLb=(__fsL102945.e.target.getAttribute("data-res-tbl-field-label"));__fsL102945.rvLb=(__fsL102945.e.target.value.trim());
  __fsL102945.rdefLb=((RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===__fsL102945.rkLb})[0]||[])[1]);
  reserveTableFieldsCfg().forEach(function(f){if(f.k===__fsL102945.rkLb)f.label=__fsL102945.rvLb||__fsL102945.rdefLb});
  save()}
__fsL102945._rsz=(__fsL102945.e.target.getAttribute&&(__fsL102945.e.target.getAttribute("data-res-tbl-size")
  ||__fsL102945.e.target.getAttribute("data-res-tbl-size-num")));
}
function __fsc102963(__fsL102945){
if(__fsL102945._rsz){__fsL102945.rlay=(reserveTableCfg().layout);
  if(!__fsL102945.rlay.cardW)__fsL102945.rlay.cardW=220;if(!__fsL102945.rlay.cardH)__fsL102945.rlay.cardH=200;
  __fsL102945.rlim=(__fsL102945._rsz==="cardW"?[120,360]:[80,320]);
  __fsL102945.rlay[__fsL102945._rsz]=Math.max(__fsL102945.rlim[0],Math.min(__fsL102945.rlim[1],parseInt(__fsL102945.e.target.value,10)||__fsL102945.rlim[0]));
  $$("[data-res-tbl-size],[data-res-tbl-size-num]").forEach(function(x){
   var kk=x.getAttribute("data-res-tbl-size")||x.getAttribute("data-res-tbl-size-num");
   if(__fsL102945.rlay[kk])x.value=__fsL102945.rlay[kk]});
  $$(".res-tbl-size-demo").forEach(function(x){
   x.style.width=__fsL102945.rlay.cardW+"px";x.style.minHeight=__fsL102945.rlay.cardH+"px"});
  save()}
if(/^th-neon-(busy|prebill|reserved|paid|free)$/.test(__fsL102945.e.target.id)){
  if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
  S.theme.tableNeonColors[__fsL102945.e.target.id.slice(8)]=__fsL102945.e.target.value;S.theme.userColor20261219=1;applyTheme();save()}
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-tbl-field-on")){
  __fsL102945.kOn=(__fsL102945.e.target.getAttribute("data-tbl-field-on"));
  tableFieldsCfg().forEach(function(f){if(f.k===__fsL102945.kOn)f.on=__fsL102945.e.target.checked});
  save();render()}
}
function __fsc102964(__fsL102945){
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-tbl-field-label")){
  __fsL102945.kLb=(__fsL102945.e.target.getAttribute("data-tbl-field-label"));__fsL102945.vLb=(__fsL102945.e.target.value.trim());
  __fsL102945.defLb=((TABLE_FIELDS_DEF.filter(function(d){return d[0]===__fsL102945.kLb})[0]||[])[1]);
  tableFieldsCfg().forEach(function(f){if(f.k===__fsL102945.kLb)f.label=__fsL102945.vLb||__fsL102945.defLb});
  save();render()}
if(__fsL102945.e.target.id==="th-table-scroll-speed"){
  S.theme.tableScrollSpeed=parseInt(__fsL102945.e.target.value,10)}
if(__fsL102945.e.target.id==="br-font"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.font=__fsL102945.e.target.value;applyBrand()}
}
function __fsc102965(__fsL102945){
if(__fsL102945.e.target.id==="br-name-size"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameSize=parseInt(__fsL102945.e.target.value,10)||27;
  themeLiveVar("--tt-store-base",Math.max(18,Math.min(40,S.brand.nameSize))+"px");
  __fsL102945._sn=(document.getElementById("storeName"));
  if(__fsL102945._sn)__fsL102945._sn.style.fontSize=Math.max(18,Math.min(40,S.brand.nameSize))+"px";
  __fsL102945._bp=(document.getElementById("br-preview-name"));
  if(__fsL102945._bp)__fsL102945._bp.style.fontSize=Math.max(18,Math.min(40,S.brand.nameSize))+"px"}
if(__fsL102945.e.target.id==="br-name-color"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameColor=__fsL102945.e.target.value;applyBrand()}
if(__fsL102945.e.target.id==="br-tt-size"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.textTplSize=Math.max(50,Math.min(200,parseInt(__fsL102945.e.target.value,10)||100));
  themeLiveVar("--tt-scale",String(S.brand.textTplSize/100))}
if(__fsL102945.e.target.type==="range"){__fsL102945.dvv=(document.getElementById(__fsL102945.e.target.id+"-v"));
  if(__fsL102945.dvv)__fsL102945.dvv.textContent=__fsL102945.e.target.value}
}
document.addEventListener("input",function (e){var __fsL102945={__this:this,__args:arguments};__fsL102945.e=e;var __hs=[__fsc102949,__fsc102950,__fsc102951,__fsc102952,__fsc102953,__fsc102954,__fsc102955,__fsc102956,__fsc102957,__fsc102958,__fsc102959,__fsc102960,__fsc102961,__fsc102962,__fsc102963,__fsc102964,__fsc102965];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102945);if(__o&&__o.__r)return __o.v}});
/* 滑杆松手：全量应用一次并保存（拖动中只预览/单变量，见themeLiveVar） */
document.addEventListener("change",function(e){
 var id=e.target.id||"";
 if(["th-font","ui-font-range","ui-font-num","th-radius","th-border-width",
     "th-btn-pad","th-bg-blur","th-glass-blur","th-glass-alpha","th-icon-scale",
     "th-bg-opacity","th-font-weight","th-letter-spacing","dish-font-range",
     "dish-font-num","dish-pad-range","dish-pad-num","res-tbl-font",
     "th-primary","th-accent","th-side","th-bg","th-border","th-text",
     "th-muted"].indexOf(id)>=0){applyTheme();save()}
 else if(id==="br-name-size"||id==="br-tt-size"){applyBrand();save()}
 else if(/^tn-(w|h|fs)$/.test(id)){save();renderNav()}
 else if(id==="th-table-scroll-speed"){save();islMeasureAll()}
 else if(e.target.getAttribute&&(e.target.getAttribute("data-tbl-font")
   ||e.target.getAttribute("data-tbl-font-num"))){save();fitTableCards()}
});
function readImageScaled(file,maxSide,cb){
 /* T680/T681: 坏图不进库; 大图即使边长不大也重新压缩, 不让手机原图整张进库 */
 if(file&&file.size>20*1024*1024){toast("图片超过20MB，换一张小一点的");cb("");return}
 var r=new FileReader();
 r.onload=function(){var img=new Image();
  img.onload=function(){try{
   var scale=Math.min(1,maxSide/Math.max(img.width,img.height));
   if(scale>=1&&file.size<=1536*1024){cb(safeQr(r.result));return}
   var cv=document.createElement("canvas");
   cv.width=Math.max(1,Math.round(img.width*scale));
   cv.height=Math.max(1,Math.round(img.height*scale));
   cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
   var out=cv.toDataURL("image/jpeg",0.85);
   if(out.length>4*1024*1024)out=cv.toDataURL("image/jpeg",0.6);
   cb(safeQr(out))}catch(e){toast("图片处理失败，换一张试试");cb("")}};
  img.onerror=function(){toast("这张图片读不了（文件损坏或格式不对），换一张");cb("")};
  img.src=r.result};
 r.onerror=function(){toast("图片读取失败，换一张");cb("")};
 r.readAsDataURL(file)}
function __fsc102967(__fsL102966){
if(__fsL102966.e.target.id==="br-tt-size"){__fsL102966._v=(document.getElementById("br-tt-size-v"));if(__fsL102966._v)__fsL102966._v.textContent=__fsL102966.e.target.value+"%"}
if(__fsL102966.e.target.id&&__fsL102966.e.target.id.indexOf("tb-")===0)tbPreviewRefresh();
__fsL102966._nbg=(__fsL102966.e.target.getAttribute&&__fsL102966.e.target.getAttribute("data-namebg"));
if(__fsL102966._nbg){__fsL102966._nc=(nameBgCfg());__fsL102966._nc[__fsL102966._nbg]=__fsL102966.e.target.value;
  if(__fsL102966._nbg!=="text")__fsL102966._nc.preset="custom";applyNameBg();save()}
if(__fsL102966.e.target.hasAttribute&&__fsL102966.e.target.hasAttribute("data-namebg-grad")){
  nameBgCfg().grad=__fsL102966.e.target.checked;nameBgCfg().preset="custom";
  applyNameBg();save()}
}
function __fsc102968(__fsL102966){
if(__fsL102966.e.target.getAttribute&&(__fsL102966.e.target.getAttribute("data-tbl-font")||__fsL102966.e.target.getAttribute("data-tbl-font-num"))){
  if(!S.theme)S.theme={};
  S.theme.tblFont=Math.min(160,Math.max(80,parseInt(__fsL102966.e.target.value,10)||112));
  themeLiveVar("--tbl-font",String(S.theme.tblFont/100));
  $$("[data-tbl-font],[data-tbl-font-num]").forEach(function(x){if(x!==__fsL102966.e.target)x.value=S.theme.tblFont})}
__fsL102966._tsz=(__fsL102966.e.target.getAttribute&&(__fsL102966.e.target.getAttribute("data-tbl-size")
  ||__fsL102966.e.target.getAttribute("data-tbl-size-num")));
if(__fsL102966._tsz)tableCardSizeApply(__fsL102966._tsz,__fsL102966.e.target.value);
__fsL102966._lan=(__fsL102966.e.target.getAttribute&&__fsL102966.e.target.getAttribute("data-tbl-layout-num"));
}
function __fsc102969(__fsL102966){
if(__fsL102966._lan==="cols"||__fsL102966._lan==="rows"){
  if(!S.theme.tableLayout)S.theme.tableLayout={};
  S.theme.tableLayout[__fsL102966._lan]=Math.max(0,Math.min(20,parseInt(__fsL102966.e.target.value,10)||0));
  save();
  $$(".grid-tables").forEach(function(g){
   if(!g.classList.contains("tbl-size-preview"))g.style.cssText=tableGridStyle()})}
__fsL102966._rlan=(__fsL102966.e.target.getAttribute&&__fsL102966.e.target.getAttribute("data-res-tbl-layout-num"));
if(__fsL102966._rlan==="cols"||__fsL102966._rlan==="rows"){
  reserveTableCfg().layout[__fsL102966._rlan]=Math.max(0,Math.min(20,parseInt(__fsL102966.e.target.value,10)||0));
  save();
  __fsL102966._rl=(reserveTableCfg().layout);
  $$(".res-grid").forEach(function(g){g.style.cssText=tblArrangeStyle(__fsL102966._rl,158)})}
if(__fsL102966.e.target.id==="lp-name"||__fsL102966.e.target.id==="lp-size"||__fsL102966.e.target.id==="lp-color")
  lpPreviewRefresh();
}
function __fsc102970(__fsL102966){
__fsL102966.mq=(__fsL102966.e.target.getAttribute&&__fsL102966.e.target.getAttribute("data-mem-q"));
if(__fsL102966.mq){memQ[__fsL102966.mq]=__fsL102966.e.target.value;
  __fsL102966.box=(document.getElementById("memRes-"+__fsL102966.mq));
  if(__fsL102966.box){__fsL102966.box.innerHTML=memResultsHtml(__fsL102966.mq);
   __fsL102966._q=(String(__fsL102966.e.target.value||"").trim());
   __fsL102966._exact=((S.members||[]).filter(function(x){return x.phone===__fsL102966._q}));
   if(__fsL102966._q&&__fsL102966._exact.length===1){
    __fsL102966._btn=(__fsL102966.box.querySelector('[data-act="mem-pick"][data-id="'+__fsL102966._exact[0].id+'"]'));
    if(__fsL102966._btn)setTimeout(function(){__fsL102966._btn.click()},0)}}}
}
document.addEventListener("input",function (e){var __fsL102966={__this:this,__args:arguments};__fsL102966.e=e;var __hs=[__fsc102967,__fsc102968,__fsc102969,__fsc102970];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102966);if(__o&&__o.__r)return __o.v}});
