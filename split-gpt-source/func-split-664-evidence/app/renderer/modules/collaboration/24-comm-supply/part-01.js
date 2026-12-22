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
document.addEventListener("click",function(e){
 if(langMenuOpen&&!(e.target.closest&&e.target.closest("#langBar"))){
  langMenuOpen=false;renderLangBar()}
 var el=e.target.closest("[data-act]");
 if(!el){if(!e.target.closest("#verPanel"))verClose();return}
 if(el.getAttribute("data-act")!=="ver-toggle"&&el.getAttribute("data-act")!=="ver-mode"
  &&!e.target.closest("#verPanel"))verClose();
 var act=el.getAttribute("data-act"),id=el.getAttribute("data-id"),ctx=el.getAttribute("data-ctx");
 /* 到期锁定：首页什么也点不开，只放行续费、直接升级、退出、关闭弹窗 */
 if(storeLocked()){
  var lockAllow={"upgrade-open":1,"upgrade-check":1,"upgrade-now":1,"upgrade-cancel":1,"upgrade-install-open":1,"upgrade-install-copy":1,"service":1,"hq-contact":1,"hq-copy":1,
   "close":1,"merchant-logout-confirm":1,"merchant-logout":1,
   "maint-exit":1,"app-minimize":1,"font-size-step":1,"dish-font-open":1,"dish-font-reset":1,"app-quit":1,"fab-restore":1};
  if(!lockAllow[act]&&!(act==="go"&&el.getAttribute("data-v")==="home")){
   toast(lockedMsg());return}}
 if(act==="add-dish"||act==="add-fast"||act==="add-pre"){playClickSound("dish");clickVibrate("dish")}
 else if(act!=="co-confirm"&&act!=="sound-test-dish"
  &&act!=="sound-test-pay"&&act!=="sound-test-click"){
  playClickSound("click");clickVibrate("click")}
 var t=curTable?tableById(curTable):null;
 var _gl=(typeof grpLockBlocked==="function")?grpLockBlocked(act):null;
 if(_gl){toast("总部已锁定"+GRP_LOCK_NAME[_gl]+"，本店不能改；请用集团账号登录或联系总部");return}
 switch(act){
 case "sms-checkout-toggle":case "sms-open":case "douyin-save":case "douyin-publish":case "douyin-activity":case "wechat-save":case "wechat-test":case "wechat-push":
 case "wecom-save":case "sms-marketing-send":case "sms-phone-add":case "sms-phone-del":case "sms-tpl-save":case "cust-add":case "cust-book":case "cust-follow":case "cust-sms":
 case "cust-black":case "cust-unblack":case "cust-reclaim":case "sms-recharge":case "sms-recharge-custom":case "sms-recharge-do":case "rfm-seg":case "rfm-coupon":
 case "rfm-coupon-do":case "rfm-sms":case "rfm-sms-do":case "wake-save":case "wake-coupon":case "wake-sms":case "sms-rec-search":case "sms-rec-clear":case "sm-switch":
 case "sm-target-save":case "sm-invite":case "sm-follow":case "sm-reclaim":case "sm-reclaim-do":
  handleCustSmsAct(act,el,id,ctx,t,e);break;
 case "soft-install":case "driver-run":case "driver-universal":case "driver-open":case "dev-tab":case "dev-save":case "dev-conn-test":case "dev-test":case "dns-save":
 case "dns-copy":case "dns-auto":case "ping-preset":case "ping-run":case "netdev-filter":case "netdev-add":case "netdev-del":case "netdev-test":case "netdev-check-all":
 case "ap-add":case "ap-edit":case "ap-edit-cancel":case "ap-del":case "ap-test":case "ap-refresh":
  handleDeviceAct(act,el,id,ctx,t,e);break;
 case "bulk-open":case "bulk-sel":case "bulk-do":case "clock-guard-ack":case "save-conflict-retry":case "save-conflict-export":case "save-conflict-reload":case "save-conflict-force":case "unlink":
 case "paid-clear":case "sent-add":case "invoice-channel-test":case "credit-repay":case "credit-repay-do":case "tp-preview":case "dayclose-settings-save":
 case "self-delivery-save":case "imp-refresh":case "imp-confirm":case "warehouse-add":case "warehouse-rename":case "warehouse-del":case "risk-scan":case "sign-settle":case "idle-invite":case "join-fab":case "join-again":
 case "join-submit":case "asset-sell":case "imp-tpl-save":case "imp-tpl-up":case "imp-tpl-down":case "cleanup-save":case "expiry-cfg-save":case "cleanup-now":
  handleMiscOpsAct(act,el,id,ctx,t,e);break;
 case "today-reset":case "data-range":case "data-filter":case "data-filter-clear":case "data-custom":case "data-report-export":case "rep-cat":case "rep-sub":case "rep-jump":
 case "rep-fav":case "memrep-level-rep":case "memrep-store-rep":case "rep-sort":case "rep-export":case "rep-print":case "rep-print-paper":case "rep-print-do":
 case "data-refresh":case "data-table":case "data-table-order":case "data-table-open":case "export-csv":case "daily-report":case "daily-print":case "today-print-pick":
 case "today-print-do":case "biz-report-print":case "biz-report-range-print":case "daily-lock":case "daily-unlock":case "finance-extra-save":case "memrep-range":
 case "memrep-level":case "inbound-export":case "inbound-doc-export":case "ledger-export-xlsx":case "cost-card":case "count-view":case "loss-export":case "loss-open":
 case "ledger-filter":case "ledger-more":case "recon-export":case "stkrep-range":case "ledger-export":case "biz-set-save":case "ana-range":case "today-biz-toggle":
  handleReportDataAct(act,el,id,ctx,t,e);break;
 case "clock-reset":case "sys-brand-save":case "waiter-add":case "waiter-cat":case "waiter-inc":case "waiter-dec":case "waiter-clear":case "waiter-submit":case "copy-text":
 case "ime-save":case "ime-open":case "boss-ask":case "boss-ask-send":case "boss-voice":case "method-add":case "method-del":case "handover":case "handover-print-only":
 case "handover-save":case "handover-undo":case "handover-force":case "handover-print":case "review-add":case "review-reply":case "people-tab":case "opening-open":
 case "opening-save":case "calc-key":case "calc-clear":case "calc-hist":case "calc-hist-clear":case "calc-copy":case "store-save":case "op-person":case "op-type":
 case "price-params-save":case "task-add":case "task-done":case "task-del":case "sales-target-save":case "boss-trial":case "boss-pay":case "boss-unlock":case "role-add":
 case "role-del":case "role-use":case "role-preview-exit":case "cx-popup-read":case "cx-popup-later":case "cx-popup-go":case "cx-catchup":case "demo-clear":
 case "demo-clear-do":case "formal-biz":case "formal-clear-do":case "formal-direct-do":case "demo-restore":case "demo-restore-do":case "full-reset":case "full-reset-do":
  handleStaffOpsAct(act,el,id,ctx,t,e);break;
 case "hero-reset":case "lp-emoji":case "lp-emoji-custom":case "lp-avatar-clear":case "lp-save":case "fab-restore":case "mini-jump":case "mini-save":case "mini-check":
 case "tbl-pick-open":case "tbl-pick-card":case "tbl-pick-ok":case "mini-icon-open":case "mini-icon-pick":case "mini-tutor-go":case "mini-tutor-prev":case "mini-tutor-next":
 case "custom-text-save":case "custom-text-reset":case "top-edit":case "top-reset":case "plan-save":case "plan-auto":case "plan-copy":case "tbl-field-up":
 case "tbl-field-down":case "glow-pick":case "island-mode":case "outfit-pick":case "tbl-layout":case "namebg-preset":case "namebg-reset":case "tbl-size-reset":
 case "tbl-font-reset":case "tbl-bg-mode":case "tbl-border-mode":case "tbl-bg-all":case "tbl-border-all":case "rp-logo-clear":case "rp-qr-clear":case "pack-add":
 case "pack-copy":case "pack-copy-text":case "pack-clear-closed":case "pack-edit-toggle":case "pack-toggle":case "pack-save":case "pack-del":
  handleDecorUiAct(act,el,id,ctx,t,e);break;
 case "go-back":case "nav":case "go":case "go-system":case "area":case "open-now":case "transfer-all":case "transfer-dish":case "transfer-dish-do":case "open-table":
 case "back-tables":case "move-table":case "move-to":case "clear-table":case "hold-table":case "hold-del":case "hold-resume":case "hold-checkout":case "go-caller":
 case "unsettled-go-biz":case "shift-reserve-open":case "shift-reserve-later":case "shift-reserve-save":case "transfer-open":case "transfer-save":case "transfer-sign":
 case "transfer-sign-do":case "transfer-shortage":case "transfer-shortage-do":case "transfer-undo":case "area-add":case "area-down":case "area-del":case "area-up":
 case "fd-table":case "fd-area":case "fd-freeonly":case "fd-sel-cancel":case "fd-book-sel":case "fd-walkin":case "fd-go":case "fd-new":case "fd-clear":case "fd-wait-pass":
 case "go-tq":case "go-people":case "start-biz":
  handleTableBizAct(act,el,id,ctx,t,e);break;
 case "apply-open":case "merchant-login":case "merchant-account":case "merchant-pass-save":case "merchant-logout-confirm":case "merchant-logout":case "apply-type":
 case "apply-submit":case "apply-status":case "cloud-login":case "cloud-logout":case "cloud-audit-load":case "apply-retry":case "apply-again":case "apply-del":
 case "group-tab":case "group-login":case "group-profile-save":case "group-store-add":case "group-store-enter":case "group-store-toggle":case "group-store-del":
 case "group-sync-save":case "cloud-backup-up":case "cloud-backup-restore":case "group-channel-save":case "cloud-lic-check":case "cloud-lic-unbind":
  handleCloudGroupAct(act,el,id,ctx,t,e);break;
 case "maint-open":case "maint-verify":case "maint-exit":case "remember-clear":case "login-profile":case "font-size-step":case "app-fullscreen":case "app-minimize":
 case "app-quit":case "app-quit-confirm":case "app-quit-force":case "ver":case "ver-toggle":case "ver-close":case "ver-mode":case "mode-change-cancel":
 case "mode-change-confirm":case "lite-mode":case "lite-format":case "danger-confirm":case "close":case "service":case "hq-contact":case "hq-copy":case "hq-qr-clear":
 case "account-logout":case "lang-toggle":case "ui-lang":case "pw-change":case "seg-run":case "seg-confirm":case "seg-copy-script":case "ui-font-reset":case "upgrade-open":
 case "upgrade-check":case "upgrade-install-open":case "upgrade-install-copy":case "upgrade-now":case "upgrade-cancel":case "backup-export":case "backup-mail-save":
 case "backup-mail-open":case "backup-mail-open-do":case "backup-mail-close":case "backup-mail-close-do":case "backup-mail-send":case "lic-activate":case "backup-import-do":
  handleSystemAct(act,el,id,ctx,t,e);break;
 case "dish-font-open":case "dish-font-reset":case "dish-pad-step":case "dish-more":case "dish-export":case "dish-template":case "dish-add":case "dish-edit":case "dish-save":
 case "dish-soldout":case "dish-del":case "dish-up":case "dish-down":case "dish-hover-preset":case "dish-hover-reset":
  handleDishAct(act,el,id);break;
 case "dl-open":case "dl-bind-save":case "dl-unbind":case "dl-self-open":case "dl-platform-open":case "dl-tab":case "dl-cat":case "dl-range":case "dl-order-open":
 case "dl-cart-add":case "dl-cart-del":case "dl-order-save":case "dl-accept":case "dl-ready":case "dl-delivered":case "dl-reject":case "dl-reject-save":case "dl-pickup":
 case "dl-pickup-save":case "dl-refund":case "dl-refund-save":case "dl-print":case "dl-dish-toggle":case "dl-dish-price":case "dl-dish-bind":case "dl-printer-save":
 case "dl-bind-add":case "dl-bind-del":case "dl-bind-auto":case "dl-fail-bind":case "dl-price-copy":case "dl-report-export":case "dl-report-print":
  handleDlAct(act,el,id);break;
 case "brand-admin-login":case "brand-admin-confirm":case "brand-admin-lock":case "brand-style":case "brand-save":case "brand-name-reset":case "brand-logo-clear":
 case "brand-archive-save":case "brand-archive-check":case "brand-archive-apply":case "brand-archive-export":case "brand-archive-del":
  handleBrandAct(act,el,id);break;
 case "wizard":case "wizard-step":case "wizard-done":case "ai-service":case "ai-ask":case "ai-send":case "assist-voice-type":case "assist-name-color":
 case "assist-rename-save":case "assist-voice-preview":case "assist-voice-save":case "ai-voice-input":case "assistant-guide":case "guide-go":case "call-num":
 case "call-scan-open":case "call-scan-go":case "call-scan-input-go":case "wait-open":case "wait-register":case "wait-print":case "wait-reprint-last":case "wait-reprint":
 case "wait-add":case "wait-call":case "wait-seat":case "wait-cancel":case "wiz-goto":case "wiz-prev":case "wiz-next":case "wiz-done":case "wiz-jump":case "assistant-animal":
 case "assistant-name-save":case "assistant-name-reset":case "call-identify":case "call-simulate":case "call-book":case "call-book-input":case "call-book-cancel":
 case "call-iface-save":case "call-miss":case "call-add":case "smart-speak":
  handleCallWaitAct(act,el,id,ctx,t,e);break;
 case "grp-sync-stores":case "grp-item-stores":case "grp-person-add":case "grp-people-search":case "grp-person-del":case "grp-person-disable":case "grp-region-add":case "grp-region-del":
 case "grp-brand-add":case "grp-brand-del":case "grp-publish-create":case "grp-publish-retry":case "grp-publish-cancel":case "grp-alert-save":case "grp-inspect-create":
 case "grp-inspect-rectify":case "grp-inspect-done":case "grp-settle-save":case "grp-settle-gen":case "grp-settle-void":case "grp-settle-approve":case "grp-settle-pay":
 case "grp-report-export":case "grp-report-print":
  handleGrpAct(act,el,id);break;

 case "table-people":case "table-people-step":case "table-people-do":case "table":case "table-click-mode":case "table-enter":case "table-mode":case "table-mode-cancel":
 case "table-pick":case "table-pick-cancel":case "table-split-do":case "table-checkout":case "table-clear-do":case "table-mode-ok":case "table-wait":case "table-batch":
 case "table-add":case "table-create":case "table-edit":case "table-save":case "table-del":case "table-del-do":
  handleTableAct(act,el,id,ctx,t,e);break;
 case "text-tpl":case "text-tpl-cat":case "text-tt-tab":case "text-tt-font":case "text-tt-style":case "text-tt-anim":case "text-tpl-size-reset":case "fold-toggle":
 case "fold-all":case "fold-none":case "mkt-extra-save":case "mkt-rules-save":case "mkt-export":case "mpg-all":case "mpg-none":case "mpg-invert":case "mpg-cat-all":
 case "mpg-cat-none":case "mpg-search-check":case "mpg-dishes-save":case "mt-tab":case "mt-sub":case "mt-cat":case "mt-font":case "mt-align":case "mt-animkind":case "mt-anim":
 case "mt-phrase":case "mt-bold":case "mt-italic":case "mt-flower":case "mt-tpl":case "mt-fav":case "global-go":case "pre-back":case "pre-clear":case "pre-draft-clear":
 case "pre-new-res":case "cal-quick":case "cal-day":case "cal-period":case "cal-slot":case "cal-new-at":case "cal-today":case "cal-prev":case "cal-next":case "scheme-add":case "scheme-toggle":
 case "scheme-save":case "scheme-del":
  handleMktDecorAct(act,el,id,ctx,t,e);break;
 case "decor-template":case "decor-tpl-fmt":case "decor-ftemplate":case "decor-slide":case "decor-comp-add":case "decor-comp-del":case "decor-comp-move":
 case "decor-colors-reset":case "decor-logo-clear":case "decor-save":case "decor-sync":case "decor-export":case "decor-page-add":case "decor-page-del":case "decor-page-copy":
 case "decor-comp-img-clear":case "decor-popup-img-clear":case "decor-float-img-clear":case "decor-bg-clear":case "decor-page-bg-clear":case "decor-tpl-copy":
 case "decor-mytemplate":case "decor-mytemplate-del":case "decor-link-copy":
  handleDecorAct(act,el,id);break;
 case "db-backup-now":case "db-restore-list":case "db-restore-do":case "db-open-folder":case "db-retention-save":case "db-base-save":case "db-base-test":case "db-brand-pick":
 case "db-brand-save":case "db-frame-build":case "db-json-build":case "db-frame-parse":case "db-dev-add":case "db-dev-del":
  handleDbAct(act,el,id);break;
 case "habit-prepay":case "habit-bell":case "habit-ticket-issue":case "habit-ticket-redeem":case "habit-tax":case "habit-tip":case "habit-split":case "gift":case "gift-list":
 case "retail-scan":case "retail-weigh":case "retail-bag":case "retail-heat":case "retail-price":case "retail-price-go":case "retail-reprint":case "verify-coupon":
 case "verify-coupon2":case "groupbuy-sell":case "theme-preset":case "theme-save":case "theme-reset":case "emoji-store":case "emoji-store-custom":case "emoji-module":
 case "emoji-module-custom":case "emoji-clear-all":case "tile-edit":case "tile-edit-home":case "tile-save":case "tile-reset":case "tile-size":case "tile-move":
 case "tile-icon":case "btile-size":case "btile-move":case "btile-icon":case "emoji-table-pick":case "emoji-table-save":case "theme-shape":case "theme-glass":
 case "theme-perf":case "theme-icon-shape":case "theme-suite":case "theme-suite-scope":case "theme-wallpaper":case "theme-bg-clear":case "preview-join":case "cardq-go":
 case "cardq-scan":case "cardq-gun-go":
  handleThemeUiAct(act,el,id,ctx,t,e);break;
 case "bakery-cake-add":case "bakery-cake-next":case "bakery-cake-cancel":case "bakery-bake-add":case "bakery-batch-sold":case "bakery-batch-del":case "bakery-slice-weight":
 case "bakery-slice-add":case "bakery-cake-menu-add":case "supplier-add":case "supplier-del":case "cc-add-row":case "cc-del-row":case "cc-add-new":case "cc-save":
 case "cc-clear":case "cc-cat":case "cc-filter-btn":case "cc-export":case "supplier-open":case "supplier-save":case "issue-open":case "issue-row-add":case "issue-row-del":
 case "issue-save":case "semi-open":case "semi-row-add":case "semi-row-del":case "semi-save":
  handleBakeryCcAct(act,el,id,ctx,t,e);break;
 case "tq-jump":case "tq-jump-close":case "tq-save":case "tq-verify":case "tq-template":case "tq-size":case "tq-toggle":case "tq-area":case "tq-pick":case "tq-pick-all":
 case "tq-pick-none":case "tq-generate":case "tq-print":case "tq-print-back":case "tq-export":case "tq-member-toggle":case "tq-member-template":case "tq-member-save":
 case "tq-member-download":case "tq-member-print":
  handleTqAct(act,el,id);break;
 case "reserve-info":case "reserve-register":case "reserve":case "reserve-form-cancel":case "reserve-add-sms":case "reserve-add":case "reserve-trial":case "reserve-pay":
 case "reserve-unlock":case "reserve-sms":case "reserve-dupcheck":case "reserve-deposit":case "reserve-deposit-do":case "reserve-preorder":case "reserve-preorder-save":case "reserve-preorder-draft":
 case "reserve-invite":case "reserve-cfg-save":case "reserve-export":case "reserve-pick":case "reserve-busy-go":case "reserve-arrive":case "reserve-assign-arrive":
 case "reserve-cancel":case "reserve-noshow":case "reserve-del":
  handleReserveAct(act,el,id);break;
 case "split-to-card":case "return-dish":case "send-order":case "urge":case "return-reason-pick":case "return-new-do":case "return-reason-do":case "return-all-new-do":case "return-all-reason-do":case "return-list":
 case "return-all":case "checkout":case "co-cash":case "co-recalc":case "co-confirm":case "sup-auth-do":case "void-preview":case "recall":case "pass-num":case "done-num":
 case "checkout-params-save":case "co-join-member":case "co-join-cancel":
  handleCheckoutAct(act,el,id,ctx,t,e);break;
 case "mem-pick":case "mem-clear":case "mem-box-coupons":case "mem-box-points":case "mem-box-price":case "mem-scroll":case "mem-detail-tx":case "rc-inline-close":case "rc-mode":case "rc-tier":case "rc-promos-open":case "rc-promo-add":
 case "rc-ledger-open":case "rc-balance-open":case "rc-pick-member":case "banquet-add":case "banquet-cat":case "banquet-dish":case "banquet-qty":case "banquet-draft-clear":
 case "banquet-order":case "banquet-menu-apply":case "banquet-call-all":case "banquet-follow-add":
  handleRcMemAct(act,el,id,ctx,t,e);break;
 case "cat":case "cat-toggle":case "batch-recall":case "batch-release":case "recipe-add":case "recipe-del":case "cat-add":case "cat-rename":case "cat-up":case "cat-down":case "cat-combo":
 case "cat-add-dish":case "cat-del":case "soldout-open":case "soldout-toggle":case "soldout-qty":case "soldout-unlimited":case "soldout-cat":case "soldout-sched":
 case "soldout-cat-sched":case "soldout-sched-clear":case "sold-pick-cat":case "sold-pick-all":case "sold-pick-none":case "sold-pick-batch":case "batch-price":case "batch-price-do":case "batch-soldout":case "type-add":case "type-edit":case "type-save":
 case "type-del":case "market-add":case "market-del":case "market-save":case "cat-mode":case "cat-wander":
  handleCatStockAct(act,el,id,ctx,t,e);break;
 case "fast-cat":case "fast-search":case "fast-checkout":case "fast-pay":case "fast-hold":case "fast-clear":case "fast-cat-seed":case "fast-type":case "fast-note":
 case "fast-note-save":case "fast-quick-card":case "fast-quick-coupon":case "fast-call-open":case "fast-call-close":
  handleFastAct(act,el,id);break;
 case "search-dish":case "add-dish":case "add-fast":case "add-pre":case "spec-add":case "combo-reroll":case "combo-add":case "temp-dish":case "temp-dish-fast":
 case "temp-row-add":case "temp-row-del":case "temp-preset-add":case "temp-preset-del":case "temp-add":case "cart-toggle":case "cart-del":case "qty":case "note":
 case "note-chip":case "taste-add":case "taste-del":case "note-save":case "note-clear":case "item-qty":case "item-price":case "item-disc":case "item-edit-do":case "item-wait":
 case "item-call":case "item-slow":case "milk-spec":case "temp-settings-save":
  handleOrderDishAct(act,el,id,ctx,t,e);break;
 case "scale-auto":case "scale-zero":case "weigh-add":case "scale-save":case "scale-test":case "scale-test-zero":case "drawer-open":case "sound-record":
 case "sound-record-stop":case "sound-clear-custom":case "sound-save":case "sound-test-dish":case "sound-test-pay":case "sound-test-click":case "ticket-field-up":
 case "ticket-field-down":case "ticket-tab":case "ticket-test-print":case "receipt-save":case "receipt-preview":case "receipt-reset":
  handleReceiptDevAct(act,el,id,ctx,t,e);break;
 case "voice":case "voice-fast":case "voice-start":case "voice-close":case "voice-example":case "voice-text-add":case "voice-suggest":case "voice-clear":
 case "voice-draft-qty":case "voice-draft-del":case "voice-confirm":case "voice-confirm-send":case "voice-type-pick":case "voice-rec-start":case "voice-rec-stop":
 case "voice-rec-play":case "voice-rec-active":case "voice-rec-del":case "voice-save":case "voice-call-preview":case "voice-preview":
  handleVoiceAct(act,el,id,ctx);break;
 case "print-query":case "print-bill":case "print-guest":case "print-consume":case "print-guest-do":case "print-now":case "print-retry":case "print-cancel":
 case "print-queue-go":case "print-rec-filter":case "print-rec-view":case "print-rec-reprint":case "print-rec-del":case "print-rec-clear":case "print-rec-export":
 case "print-fault-modal-close":case "print-alert-close":case "print-fault-alert-save":case "print-agent-save":case "print-agent-test":case "print-agent-token-copy":case "print-agent-token-refresh":case "print-settings-save":
  handlePrintAct(act,el,id,t);break;
 case "pay-method":case "pay-add":case "pay-add-custom":case "pay-up":case "pay-down":case "pay-edit":case "pay-edit-save":case "pay-del":case "pay-save":
 case "pay-gateway-save":case "pay-recon-run":case "pay-gateway-test":case "pay-auth-submit":case "pay-qr-create":case "pay-query-now":case "pay-panel-cancel":case "prepaid-acct-add":case "prepaid-acct-refund":case "prepaid-acct-refund-do":
  handlePayAct(act,el,id);break;
 case "coupon-scan-cam":case "coupon-scan-gun":case "coupon-scan-close":case "coupon-scan-go":case "coupon-confirm":case "coupon-add":case "coupon-copy":
 case "coupon-copy-text":case "coupon-copy-cancel":case "coupon-edit":case "coupon-del":case "coupon-toggle":case "coupon-restock":case "coupon-issue":case "coupon-issue-level":
 case "coupon-issue-level-do":case "coupon-issue-target":case "coupon-issue-target-do":case "coupon-qr":case "coupon-poster-print":case "coupon-pack-issue":
 case "coupon-points-exchange":case "coupon-stamp-exchange":case "coupon-buy":case "coupon-grab":case "coupon-inflate":case "coupon-gift-blast":case "coupon-log-export":
 case "coupon-expire-sms":case "coupon-transfer":case "coupon-focus":case "coupon-import-template":case "coupon-import-template-xlsx":case "coupon-phones-template":
 case "coupon-phones-template-xlsx":
  handleCouponAct(act,el,id);break;
 /* 账单 */
 case "bill-filter":case "bill-range":case "bill-more":case "bill-all":case "bill-detail":case "bill-invoice":case "bill-invoice-issue":case "bill-invoice-red":
 case "bill-reprint":case "bill-return-dish":case "bill-void":case "bill-void-part":case "bill-void-all":case "bill-refund":case "bill-reverse-code":
 case "bill-reverse-auth-do":case "bill-reverse-reason-pick":case "bill-reverse-reason-do":case "bill-reverse-table-pick":case "bill-reverse":
  handleBillAct(act,el,id);break;
 /* 挂单 */
 /* 叫号 */
 /* 数据 */
/* 营销活动全套 */
 case "promo-focus":case "promo-new-reset":case "promo-add":case "promo-toggle":case "promo-del":case "promo-edit":case "promo-copy":case "promo-copy-text":case "promo-tpl":
 case "promo-tpl-fill":case "promo-filter-cat":case "promo-filter-status":case "promo-action":case "promo-action-do":case "promo-plan":case "promo-poster":case "promo-poster-copy":
  handlePromoAct(act,el,id);break;


 case "level-save":case "level-add":case "level-del":case "level-apply-all":case "level-apply-all-do":case "ba-pick-member":case "ba-mode":case "ba-quick":case "ba-zero":
 case "ba-reason":case "birthday-coupon":case "birthday-search":case "birthday-today":case "birthday-export":case "birthday-print":case "birthday-coupon-all":
 case "birthday-sms-all":case "invite-create":case "invite-copy":case "invite-download":case "invite-sms":case "points-rule-toggle":case "points-rule-save":
 case "points-gift-add":case "points-gift-del":case "points-expire-clean":case "card-use":case "card-toggle":case "card-del":case "card-transfer":case "card-transfer-do":
 case "card-refund":case "card-renew":case "level-downgrade-check":
  handleCardLevelAct(act,el,id,ctx,t,e);break;
 case "mp-focus":case "mp-edit":case "mp-edit-cancel":case "mp-copy":case "mp-copy-text":case "mp-add":case "mp-toggle":case "mp-del":case "mp-issue":case "mp-signin-do":
 case "mp-draw-do":case "mp-group-add":case "mp-group-save":case "mp-group-del":case "mp-group-dishes":case "mp-group-copy":case "mp-group-preview":
  handleMpAct(act,el,id);break;
 case "member-search":case "member-search-clear":case "member-page":case "member-add":case "member-detail":case "member-detail-save":case "member-blacklist":case "member-del":
 case "member-del-do":case "member-card":case "member-pass":case "member-pass-code":case "member-pass-do":case "member-card-status":case "member-card-bind":
 case "member-card-bind-do":case "member-card-manual":case "member-card-replace":case "member-card-reissue":case "member-recharge":case "member-recharge-do":case "member-recharge-pick":
 case "member-balance-pick":case "member-balance-adjust":case "member-balance-adjust-do":case "member-points":case "member-points-do":case "member-points-adjust":
 case "member-points-adjust-do":case "member-coupons":case "member-coupon-del":case "member-coupon-del-do":case "member-coupon-issue":case "member-coupon-pack":
 case "member-coupon-one":case "member-coupon-one-do":case "member-batch-coupon":case "member-batch-coupon-do":case "member-price-save":case "member-price-batch":
 case "member-sms-one":case "member-sms-one-do":case "member-sms-send":case "member-import-template":case "member-report-export":case "member-report-print":
 case "member-rule-save":case "member-import-template-xlsx":
  handleMemberAct(act,el,id);break;

 /* 库存全套 */
 case "stock-filter":case "stock-cat":case "stock-cat-filter":case "stock-move":case "stock-move-do":case "stock-loss":case "stock-loss-do":case "stock-edit":
 case "stock-edit-do":case "stock-del":case "stock-add":case "stock-close-undo":case "stock-tab":case "stock-add-open":case "stock-batches":case "stock-close-do":
 case "stock-close-export":case "stock-rules-save":case "stock-report-export":case "stock-report-print":case "stock-export":case "stock-template":case "stock-template-xlsx":
  handleStockAct(act,el,id);break;
 case "cnt-quick":case "cnt-new-toggle":case "cnt-create":case "cnt-open":case "cnt-fill-book":case "cnt-save-draft":case "cnt-submit":case "cnt-approve":
 case "cnt-back-draft":case "cnt-void":case "cnt-del":case "cnt-recount-toggle":case "cnt-recount-apply":case "cnt-export":case "cnt-print":case "cnt-cycle-save":
 case "cnt-rec-search":case "cnt-scan":case "count-scan":
  handleCntAct(act,el,id);break;
 case "stk-sbi-open":case "stk-sbi-draft":case "stk-sbi-new":case "stk-sbi-post":case "stk-sbi-submit":case "stk-sbi-edit":case "stk-sbi-edit-save":case "stk-sbi-approve":
 case "stk-sbi-reverse":case "stk-scan-go":case "stk-scan-in":case "stk-period-save":case "stk-period-close":case "stk-period-reopen":case "stk-dept-add":case "stk-dept-save":
 case "stk-dept-del":case "stk-cat-pick":case "stk-cat-add":case "stk-cat-rename":case "stk-cat-del":case "stk-cat-up":case "stk-cat-down":case "stk-item-enable":
 case "stk-acct-save":case "stk-export-xlsx":
  handleStkAct(act,el,id);break;
 case "po-gen":case "po-add":case "po-receive":case "po-del":case "po-edit":case "po-edit-save":case "po-open":case "po-compare-order":case "po-row-add":case "po-row-del":case "po-save":case "po-receive-open":
 case "po-receive-do":case "po-return-open":case "po-return-do":case "po-cancel":case "po-pay":case "po-pay-do":case "po-refund-settle":case "po-approve":case "po-reject":
  handlePoAct(act,el,id);break;
 default:
   if(act.indexOf("gap-")===0){gapAct(act,el,id);break}
   if(act.indexOf("stk2-")===0){stk2Act(act,el,id);break}
   if(act.indexOf("mini2-")===0){mini2Act(act,el,id);break}
   break;
 case "printer-add":case "printer-scan":case "printer-search":case "printer-search-usb":case "printer-search-bt":case "printer-driver":case "printer-driver-save":
 case "printer-fix":case "printer-assign":case "printer-edit":case "printer-edit-save":case "printer-edit-reset":case "printer-toggle":case "printer-del":case "printer-test":
 case "printer-area":case "printer-area-all":case "printer-bind-usb":case "printer-bind-bt":case "printer-bind-serial":
  handlePrinterAct(act,el,id);break;
 /* 工具模块 */
 case "tool-open":case "tool-back":case "tool-shot":case "tool-shot-region":case "tool-shot-del":case "tool-shot-folder":case "tool-shot-copy":case "tool-remote-copy":
 case "tool-ip-pick":case "tool-ip-save":case "tool-open-url":case "tool-net-run":case "tool-net-custom":case "tool-net-copy":case "tool-qr-preset":case "tool-qr-make":
 case "tool-qr-copy":case "tool-qr-download":case "tool-bar-make":case "tool-bar-print":case "tool-bar-print-back":case "tool-bar-print-send":case "tool-bar-download":
 case "tool-note-new":case "tool-note-open":case "tool-note-save":case "tool-note-print":case "tool-note-print-back":case "tool-note-print-send":case "tool-note-copy":
 case "tool-note-export":case "tool-note-del":case "tool-note-del-do":case "tool-link-add":case "tool-link-copy":case "tool-link-del":case "tool-disk-refresh":
 case "tool-sys-copy":case "tool-cache-clear":case "tool-log-kind":case "tool-log-txt":case "tool-log-csv":case "tool-log-copy":case "tool-wx-query":
  handleToolAct(act,el,id);break;
 /* 工具：网络测试 / 二维码 / 条码 / 记事本 / 常用网址 / 系统信息 / 清理缓存 / 日志导出 / 天气 */
 /* 店面设置 */
 /* 桌码：小程序模块里选模板批量生成 */
 case "relay-publish":case "relay-codes":case "sync-now":case "term-filter":case "term-search":case "term-search-clear":case "term-monitor":case "term-refresh":
 case "term-detail":case "term-table":case "term-remind":case "term-toggle":case "sim-scan":case "sim-waiter":case "sim-reserve":case "dvr-save":case "dvr-add":
 case "dvr-pick":case "dvr-del":case "dvr-grid":case "dvr-big":case "dvr-playback":case "dvr-test":case "camera-save":case "camera-add":case "camera-pick":case "camera-del":
 case "camera-live":case "camera-playback":case "camera-snapshot":case "net-type":case "net-real-run":case "ip-test":case "ip-public":case "ip-conflict-check":
 case "ip-conflict-fix":
  handleMonitorNetAct(act,el,id,ctx,t,e);break;
 /* 系统设置 */
 case "monitor-layout":case "monitor-fullscreen":case "monitor-pick":case "monitor-add":case "monitor-save":case "monitor-test":case "monitor-scan":case "monitor-live":case "monitor-playback":case "monitor-snapshot":case "monitor-record":case "monitor-record-stop":case "monitor-intercom":case "monitor-intercom-stop":case "monitor-alarm":case "monitor-page":
  handleMonitorAct(act,el,id);break;
 case "res-tbl-bg-all":case "res-tbl-border-all":case "res-tbl-bg-mode":case "res-tbl-border-mode":case "res-tbl-layout":case "res-tbl-size-reset":case "res-island-mode":
 case "res-tbl-field-up":case "res-tbl-field-down":case "res-tbl-sync-custom":case "res-tbl-reset":case "res-groupby":case "res-check":case "res-guest-arrive":
 case "res-detail":case "res-custfile":case "res-history":case "res-edit-time":case "res-edit-time-save":case "res-move-table":case "res-move-save":case "res-group":
 case "res-jump":case "res-status":case "res-alldates":case "res-rep-range":case "res-rep-query":case "res-rep-reset":case "res-rep-export":case "res-rep-detail-export":
 case "res-rep-print":case "res-deep-dup":case "res-auto-assign":case "res-flow-gen":case "res-flow-next":case "res-idle-invite-all":case "res-far-task":case "res-reclaim2":
 case "res-wait-add":case "res-wait-del":case "res-wait-promote":case "res-reschedule":case "res-reschedule-do":case "res-deposit-refund":case "res-deposit-refund-do":case "res-contract":case "res-contract-dl":
  handleResAct(act,el,id);break;




 }
 /* 新建/新增/保存类操作立刻落盘，刷新不丢，不等延迟保存 */
 if(/-(add|save|new|batch)$/.test(act)||act==="promo-tpl"
  ||act==="promo-plan"||act==="promo-copy")flushSave();
});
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
document.addEventListener("input",function(e){
 var map={"th-primary":"primary","th-accent":"accent","th-side":"side","th-bg":"bg",
  "th-border":"border","th-text":"text","th-muted":"muted"};
 if(map[e.target.id]){S.theme[map[e.target.id]]=e.target.value;S.theme.userColor20261219=1;
  themeLiveVar("--"+map[e.target.id],e.target.value)}
 if(e.target.id==="weigh-kg"){var _wamt=$("#weighAmt");
  var _wv2=Math.max(0,parseFloat(e.target.value)||0);
  if(_wamt)_wamt.textContent=money(scaleToJin(_wv2)*(parseFloat(_wamt.getAttribute("data-price"))||0));
  var _wsr=$("#scaleRead");if(_wsr)_wsr.textContent=_wv2.toFixed(scaleUnit()==="克"?0:2)+" "+scaleUnit()}
 var rmap={"th-radius":["radius","px"],"th-font":["fontsize","px"],
  "th-border-width":["borderWidth","px"],"th-btn-pad":["btnPad","px"],
  "th-bg-blur":["bgBlur","px"],"th-glass-blur":["glassBlur","px"],
  "th-glass-alpha":["glassAlpha","%"],"th-icon-scale":["iconScale","%"]};
 if(e.target.id==="dish-font-range"||e.target.id==="dish-font-num"){
  if(!S.theme)S.theme={};
  S.theme.dishFont=Math.min(28,Math.max(12,parseInt(e.target.value,10)||17));
  themeLiveVar("--dish-font",S.theme.dishFont+"px");
  var _pr=document.getElementById("dish-font-range"),_pn=document.getElementById("dish-font-num");
  if(_pr&&e.target!==_pr)_pr.value=S.theme.dishFont;
  if(_pn&&e.target!==_pn)_pn.value=S.theme.dishFont}
 if(e.target.id==="dish-pad-range"||e.target.id==="dish-pad-num"){
  if(!S.theme)S.theme={};
  S.theme.dishPad=Math.min(32,Math.max(6,parseInt(e.target.value,10)||16));
  themeLiveVar("--dish-pad",S.theme.dishPad+"px");
  var _ppr=document.getElementById("dish-pad-range"),_ppn=document.getElementById("dish-pad-num");
  if(_ppr&&e.target!==_ppr)_ppr.value=S.theme.dishPad;
  if(_ppn&&e.target!==_ppn)_ppn.value=S.theme.dishPad}
 if(rmap[e.target.id]){S.theme[rmap[e.target.id][0]]=e.target.id==="th-font"?parseFloat(e.target.value):parseInt(e.target.value,10);
  if(e.target.id==="th-font")fontDragPreview(S.theme.fontsize);
  else{var _lv={"th-radius":["--radius",e.target.value+"px"],
   "th-border-width":["--border-w",e.target.value+"px"],
   "th-btn-pad":["--btn-pad-y",e.target.value+"px"],
   "th-glass-blur":["--glass-blur",e.target.value+"px"],
   "th-glass-alpha":["--glass-a",Math.max(94,parseInt(e.target.value,10)||94)+"%"],
   "th-icon-scale":["--icon-scale",String((parseInt(e.target.value,10)||100)/100)]}[e.target.id];
   if(_lv)themeLiveVar(_lv[0],_lv[1]);
   if(e.target.id==="th-bg-blur"){var _bg=document.getElementById("bgLayer");
    if(_bg)_bg.style.filter="blur("+(parseInt(e.target.value,10)||0)+"px)"}}
  var rv=document.getElementById(e.target.id+"-v");if(rv)rv.textContent=e.target.value+rmap[e.target.id][1]}
 if(e.target.id==="th-bg-opacity"){S.theme.bgOpacity=parseFloat(e.target.value);
  var _bg2=document.getElementById("bgLayer");
  if(_bg2&&_bg2.dataset.bgKey)_bg2.style.opacity=Math.min(1,S.theme.bgOpacity);
  var ov=document.getElementById("th-bg-opacity-v");if(ov)ov.textContent=e.target.value}
 if(/^mt-(text|size|opacity|speed|bend|color|on)$/.test(e.target.id||"")){
  readMiniDecor();var _mt=miniTextCfg();
  if(e.target.id==="mt-text")_mt.text=e.target.value;
  else if(e.target.id==="mt-size")_mt.size=parseInt(e.target.value,10)||30;
  else if(e.target.id==="mt-opacity")_mt.opacity=parseInt(e.target.value,10)||100;
  else if(e.target.id==="mt-speed")_mt.speed=parseInt(e.target.value,10)||0;
  else if(e.target.id==="mt-bend")_mt.bend=parseInt(e.target.value,10)||0;
  else if(e.target.id==="mt-color")_mt[_mt.sub==="text"?"color":_mt.sub]=e.target.value;
  else if(e.target.id==="mt-on")_mt[_mt.sub+"On"]=e.target.checked;
  save();
  var _box=document.getElementById("miniTextCard");
  if(_box&&e.target.id!=="mt-text"){var _tmp=document.createElement("div");
   _tmp.innerHTML=miniTextHtml();_box.replaceWith(_tmp.firstChild)}
  miniPhoneRefresh()}
 if(e.target.id==="ui-font-range"||e.target.id==="ui-font-num"){
  if(!S.theme)S.theme={};
  S.theme.fontsize=Math.min(20,Math.max(13,parseFloat(e.target.value)||16.5));
  fontDragPreview(S.theme.fontsize);
  var _ur=document.getElementById("ui-font-range"),_un=document.getElementById("ui-font-num");
  if(_ur&&e.target!==_ur)_ur.value=S.theme.fontsize;
  if(_un&&e.target!==_un)_un.value=S.theme.fontsize}
 if(e.target.id==="th-ui-font"){S.theme.uiFont=e.target.value;applyTheme()}
 if(e.target.id==="th-font-style"){S.theme.fontStyle=e.target.value;applyTheme()}
 if(e.target.id==="th-font-effect"){S.theme.fontEffect=e.target.value;if(e.target.value!=="none")S.theme.dynFx=true;applyTheme();save()}
 if(e.target.id==="th-emoji-effect"){S.theme.emojiEffect=e.target.value;if(e.target.value!=="none")S.theme.dynFx=true;applyTheme();save()}
 if(e.target.id==="th-font-weight"){S.theme.fontWeight=parseInt(e.target.value,10);
  themeLiveVar("--font-weight",String(S.theme.fontWeight))}
 if(e.target.id==="th-letter-spacing"){S.theme.letterSpacing=parseFloat(e.target.value);
  themeLiveVar("--letter-spacing",String(S.theme.letterSpacing)+"em")}
 if(e.target.id==="emoji-module")window._emojiModule=e.target.value;
 if(e.target.id==="th-dyn-fx"){S.theme.dynFx=e.target.checked;applyTheme();save()}
 if(e.target.id==="th-shine-fx"){S.theme.shineFx=e.target.checked;if(e.target.checked&&S.theme.glowStyle==="off")S.theme.glowStyle="default";applyTheme();save()}
 if(/^isl-(bg1|bg2|text|dot|glow)$/.test(e.target.id)){
  if(!S.theme.islandColors)S.theme.islandColors={};
  S.theme.islandColors[e.target.id.slice(4)]=e.target.value;
  S.theme.islandMode="custom";applyTheme();save()}
 if(e.target.id==="dl-plat-sel"){window._dlPlat=e.target.value;render()}
 if(e.target.id==="tn-show"){topNavCfg().show=e.target.checked;save();render()}
 if(/^tn-(w|h|fs)$/.test(e.target.id)){
  var tnK={w:"w",h:"h",fs:"fs"}[e.target.id.slice(3)];
  topNavCfg()[tnK]=parseInt(e.target.value,10);
  var tnV=document.getElementById(e.target.id+"-v");
  if(tnV)tnV.textContent=e.target.value+"px";
  var tnP=document.getElementById("tn-preview");
  if(tnP){var tnC=topNavCfg();
   tnP.querySelectorAll("button").forEach(function(b){
    b.style.height=tnC.h+"px";b.style.fontSize=tnC.fs+"px";
    b.style.width=tnC.w?tnC.w+"px":""})}}
 if(/^tn-(fg|bg)$/.test(e.target.id)){
  var tnC2=topNavCfg();tnC2[e.target.id.slice(3)]=e.target.value;
  if(topNavFixContrast(tnC2)){
   toast("对比度不够，文字已自动改成"+(hexLum(tnC2.bg)<0.6?"金/白字":"深字"));
   var tnFg=document.getElementById("tn-fg");if(tnFg)tnFg.value=tnC2.fg}
  save();renderNav();
  var tnP2=document.getElementById("tn-preview");
  if(tnP2)tnP2.querySelectorAll("button").forEach(function(b){
   b.style.color=tnC2.fg;b.style.background=tnC2.bg})}
 if(e.target.getAttribute&&e.target.getAttribute("data-tn-mod")){
  var tnM=e.target.getAttribute("data-tn-mod"),tnC3=topNavCfg();
  if(e.target.checked)tnC3.hidden=tnC3.hidden.filter(function(x){return x!==tnM});
  else if(tnC3.hidden.indexOf(tnM)<0)tnC3.hidden.push(tnM);
  save();renderNav()}
 if(/^hero-(bg|fg)$/.test(e.target.id)){
  var hc2=heroCfg();hc2[e.target.id.slice(5)]=e.target.value;S.theme.userColor20261219=1;
  if(heroFixContrast(hc2)){toast("对比度不够，文字已自动改成"
   +(hexLum(hc2.bg)<0.3?"浅色":"深色"));
   var hFg=document.getElementById("hero-fg");if(hFg)hFg.value=hc2.fg}
  save();var hp=document.getElementById("heroPreview");
  if(hp){hp.style.setProperty("--hero-bg",hc2.bg);
   hp.style.setProperty("--hero-fg",hc2.fg)}}
 if(/^hero-(scale|w)$/.test(e.target.id)){
  var hc3=heroCfg();hc3[e.target.id.slice(5)]=parseInt(e.target.value,10);
  save();var hv=document.getElementById(e.target.id+"-v");
  if(hv)hv.textContent=e.target.value+"%";
  var hp2=document.getElementById("heroPreview");
  if(hp2){hp2.style.setProperty("--hero-scale",hc3.scale/100);
   hp2.style.width=hc3.w+"%"}}
 if(e.target.id==="hero-show"){heroCfg().show=e.target.checked;save();render()}
 if(e.target.id==="today-show"){todayCfg().show=e.target.checked;save();render()}
 if(/^today-(bg|fg)$/.test(e.target.id)){
  var tc2=todayCfg();tc2[e.target.id.slice(6)]=e.target.value;S.theme.userColor20261219=1;
  var _th={bg:tc2.bg,fg:tc2.fg};
  if(heroFixContrast(_th)){tc2.fg=_th.fg;toast("对比度不够，文字已自动改成"
   +(hexLum(tc2.bg)<0.3?"浅色":"深色"));
   var tFg=document.getElementById("today-fg");if(tFg)tFg.value=tc2.fg}
  save();var tp=document.getElementById("todayPreview");
  if(tp){tp.style.setProperty("--today-bg",tc2.bg);
   tp.style.setProperty("--today-fg",tc2.fg)}}
 if(/^today-(scale|w)$/.test(e.target.id)){
  var tc3=todayCfg();tc3[e.target.id.slice(6)]=parseInt(e.target.value,10);
  save();var tv2=document.getElementById(e.target.id+"-v");
  if(tv2)tv2.textContent=e.target.value+(e.target.id==="today-w"?"px":"%");
  var tp2=document.getElementById("todayPreview");
  if(tp2)tp2.style.setProperty("--today-scale",tc3.scale/100)}
 if(e.target.id==="clock-show"){clockCfg().show=e.target.checked;save();applyClockCfg()}
 if(/^clock-(bg|fg)$/.test(e.target.id)){
  var cc2=clockCfg();cc2[e.target.id.slice(6)]=e.target.value;
  var _ch={bg:cc2.bg,fg:cc2.fg};
  if(heroFixContrast(_ch)){cc2.fg=_ch.fg;toast("对比度不够，文字已自动改成"
   +(hexLum(cc2.bg)<0.3?"浅色":"深色"));
   var cFg=document.getElementById("clock-fg");if(cFg)cFg.value=cc2.fg}
  save();applyClockCfg()}
 if(e.target.id==="clock-scale"){
  clockCfg().scale=parseInt(e.target.value,10);save();
  var cv=document.getElementById("clock-scale-v");
  if(cv)cv.textContent=e.target.value+"%";applyClockCfg()}
 if(e.target.id==="th-glass-btn"){S.theme.glassBtn=e.target.checked;applyTheme();save()}
 if(e.target.id==="th-glass-icon"){S.theme.glassIcon=e.target.checked;applyTheme();save()}
 if(e.target.id==="printRecQ"){printRecQ=e.target.value.trim();
  var prl=document.getElementById("printRecList");
  if(prl)prl.innerHTML=printRecListHtml()}
 if(e.target.id==="th-table-scroll"){S.theme.tableScroll=e.target.checked;save();render()}
 if(/^th-island-(busy|free|reserved)$/.test(e.target.id)){
  if(!S.theme.islandShow)S.theme.islandShow={};
  S.theme.islandShow[e.target.id.slice(10)]=e.target.checked;save();render()}
 if(e.target.id==="th-table-neon"){S.theme.tableNeon=e.target.checked;applyTheme();save()}
 if(e.target.id==="th-dish-hover-on"){
  var dhNow=dishHoverCfg();
  S.theme.dishHover={on:e.target.checked,preset:dhNow.preset,colors:dhNow.colors};
  applyTheme();save()}
 if(/^th-dish-hover-c[0-5]$/.test(e.target.id)){
  var dhCols2=[];
  for(var dhi2=0;dhi2<6;dhi2++){var dhEl2=document.getElementById("th-dish-hover-c"+dhi2);
   if(dhEl2)dhCols2.push(dhEl2.value)}
  S.theme.dishHover={on:true,preset:"custom",colors:dhCols2};
  var dhOnEl=document.getElementById("th-dish-hover-on");
  if(dhOnEl)dhOnEl.checked=true;
  $$('[data-act="dish-hover-preset"]').forEach(function(b){
   b.classList.remove("pri");b.setAttribute("aria-pressed","false");
   b.innerHTML=b.innerHTML.replace(" · 已选","")});
  applyTheme();save()}
 if(/^th-tblbg-(busy|prebill|reserved|paid|free)$/.test(e.target.id)){
  if(!S.theme.tableBg)S.theme.tableBg={};
  var bgK2=e.target.id.slice(9);
  if(!S.theme.tableBg[bgK2])S.theme.tableBg[bgK2]={};
  S.theme.tableBg[bgK2].color=e.target.value;
  S.theme.tableBg[bgK2].mode="solid";S.theme.userColor20261219=1;
  applyTheme();save();render()}
 if(e.target.id==="res-tbl-font"){reserveTableCfg().fontSize=parseInt(e.target.value,10);
  themeLiveVar("--rtbl-font",reserveTableCfg().fontSize+"px");
  var rfv=document.getElementById("res-tbl-font-v");
  if(rfv)rfv.textContent=e.target.value+"px"}
 if(e.target.id==="res-tbl-text"){var rtc2=reserveTableCfg();
  rtc2.textColor=e.target.value;rtc2.textAuto=false;
  var rta=document.getElementById("res-tbl-text-auto");
  if(rta)rta.checked=false;applyTheme();save()}
 if(e.target.id==="res-tbl-text-auto"){reserveTableCfg().textAuto=e.target.checked;
  applyTheme();save()}
 if(/^res-tblbg-(busy|prebill|reserved|paid|free)$/.test(e.target.id)){
  var rbgK2=e.target.id.slice(10);
  reserveTableCfg().bg[rbgK2].color=e.target.value;
  reserveTableCfg().bg[rbgK2].mode="solid";S.theme.userColor20261219=1;
  applyTheme();save()}
 if(/^res-neon-(busy|prebill|reserved|paid|free)$/.test(e.target.id)){
  reserveTableCfg().neon[e.target.id.slice(9)]=e.target.value;S.theme.userColor20261219=1;
  applyTheme();save()}
 if(e.target.id==="res-table-neon"){reserveTableCfg().neonOn=e.target.checked;
  applyTheme();save()}
 if(e.target.id==="res-island-on"){reserveTableCfg().island.on=e.target.checked;
  save();render()}
 if(/^res-island-(busy|free|reserved)$/.test(e.target.id)){
  reserveTableCfg().island[e.target.id.slice(11)]=e.target.checked;
  save();render()}
 if(e.target.id==="res-island-speed"){
  /* 与营业共用同一速度字段, 所有桌同速 */
  S.theme.tableScrollSpeed=parseInt(e.target.value,10);
  reserveTableCfg().island.speed=S.theme.tableScrollSpeed;save();islMeasureAll();
  var risv=document.getElementById("res-island-speed-v");
  if(risv)risv.textContent=e.target.value}
 if(/^res-isl-(bg1|bg2|text|dot|glow)$/.test(e.target.id)){
  var risl=reserveTableCfg().island;
  risl.colors[e.target.id.slice(8)]=e.target.value;
  risl.mode="custom";save()}
 if(e.target.id==="res-tbl-graphic"){reserveTableCfg().showGraphic=e.target.checked;
  save();render()}
 if(e.target.id==="res-tbl-seats"){reserveTableCfg().showSeats=e.target.checked;
  save();render()}
 if(e.target.getAttribute&&e.target.getAttribute("data-res-tbl-field-on")){
  var rkOn=e.target.getAttribute("data-res-tbl-field-on");
  reserveTableFieldsCfg().forEach(function(f){if(f.k===rkOn)f.on=e.target.checked});
  save();render()}
 if(e.target.getAttribute&&e.target.getAttribute("data-res-tbl-field-label")){
  var rkLb=e.target.getAttribute("data-res-tbl-field-label"),rvLb=e.target.value.trim();
  var rdefLb=(RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===rkLb})[0]||[])[1];
  reserveTableFieldsCfg().forEach(function(f){if(f.k===rkLb)f.label=rvLb||rdefLb});
  save()}
 var _rsz=e.target.getAttribute&&(e.target.getAttribute("data-res-tbl-size")
  ||e.target.getAttribute("data-res-tbl-size-num"));
 if(_rsz){var rlay=reserveTableCfg().layout;
  if(!rlay.cardW)rlay.cardW=220;if(!rlay.cardH)rlay.cardH=200;
  var rlim=_rsz==="cardW"?[120,360]:[80,320];
  rlay[_rsz]=Math.max(rlim[0],Math.min(rlim[1],parseInt(e.target.value,10)||rlim[0]));
  $$("[data-res-tbl-size],[data-res-tbl-size-num]").forEach(function(x){
   var kk=x.getAttribute("data-res-tbl-size")||x.getAttribute("data-res-tbl-size-num");
   if(rlay[kk])x.value=rlay[kk]});
  $$(".res-tbl-size-demo").forEach(function(x){
   x.style.width=rlay.cardW+"px";x.style.minHeight=rlay.cardH+"px"});
  save()}
 if(/^th-neon-(busy|prebill|reserved|paid|free)$/.test(e.target.id)){
  if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
  S.theme.tableNeonColors[e.target.id.slice(8)]=e.target.value;S.theme.userColor20261219=1;applyTheme();save()}
 if(e.target.getAttribute&&e.target.getAttribute("data-tbl-field-on")){
  var kOn=e.target.getAttribute("data-tbl-field-on");
  tableFieldsCfg().forEach(function(f){if(f.k===kOn)f.on=e.target.checked});
  save();render()}
 if(e.target.getAttribute&&e.target.getAttribute("data-tbl-field-label")){
  var kLb=e.target.getAttribute("data-tbl-field-label"),vLb=e.target.value.trim();
  var defLb=(TABLE_FIELDS_DEF.filter(function(d){return d[0]===kLb})[0]||[])[1];
  tableFieldsCfg().forEach(function(f){if(f.k===kLb)f.label=vLb||defLb});
  save();render()}
 if(e.target.id==="th-table-scroll-speed"){
  S.theme.tableScrollSpeed=parseInt(e.target.value,10)}
 if(e.target.id==="br-font"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.font=e.target.value;applyBrand()}
 if(e.target.id==="br-name-size"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameSize=parseInt(e.target.value,10)||27;
  themeLiveVar("--tt-store-base",Math.max(18,Math.min(40,S.brand.nameSize))+"px");
  var _sn=document.getElementById("storeName");
  if(_sn)_sn.style.fontSize=Math.max(18,Math.min(40,S.brand.nameSize))+"px";
  var _bp=document.getElementById("br-preview-name");
  if(_bp)_bp.style.fontSize=Math.max(18,Math.min(40,S.brand.nameSize))+"px"}
 if(e.target.id==="br-name-color"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameColor=e.target.value;applyBrand()}
 if(e.target.id==="br-tt-size"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.textTplSize=Math.max(50,Math.min(200,parseInt(e.target.value,10)||100));
  themeLiveVar("--tt-scale",String(S.brand.textTplSize/100))}
 if(e.target.type==="range"){var dvv=document.getElementById(e.target.id+"-v");
  if(dvv)dvv.textContent=e.target.value}
});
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
document.addEventListener("input",function(e){
 if(e.target.id==="br-tt-size"){var _v=document.getElementById("br-tt-size-v");if(_v)_v.textContent=e.target.value+"%"}
 if(e.target.id&&e.target.id.indexOf("tb-")===0)tbPreviewRefresh();
 var _nbg=e.target.getAttribute&&e.target.getAttribute("data-namebg");
 if(_nbg){var _nc=nameBgCfg();_nc[_nbg]=e.target.value;
  if(_nbg!=="text")_nc.preset="custom";applyNameBg();save()}
 if(e.target.hasAttribute&&e.target.hasAttribute("data-namebg-grad")){
  nameBgCfg().grad=e.target.checked;nameBgCfg().preset="custom";
  applyNameBg();save()}
 if(e.target.getAttribute&&(e.target.getAttribute("data-tbl-font")||e.target.getAttribute("data-tbl-font-num"))){
  if(!S.theme)S.theme={};
  S.theme.tblFont=Math.min(160,Math.max(80,parseInt(e.target.value,10)||112));
  themeLiveVar("--tbl-font",String(S.theme.tblFont/100));
  $$("[data-tbl-font],[data-tbl-font-num]").forEach(function(x){if(x!==e.target)x.value=S.theme.tblFont})}
 var _tsz=e.target.getAttribute&&(e.target.getAttribute("data-tbl-size")
  ||e.target.getAttribute("data-tbl-size-num"));
 if(_tsz)tableCardSizeApply(_tsz,e.target.value);
 /* 排列数量输入即生效：立刻保存并应用到页面上可见的桌台网格，不等失焦 */
 var _lan=e.target.getAttribute&&e.target.getAttribute("data-tbl-layout-num");
 if(_lan==="cols"||_lan==="rows"){
  if(!S.theme.tableLayout)S.theme.tableLayout={};
  S.theme.tableLayout[_lan]=Math.max(0,Math.min(20,parseInt(e.target.value,10)||0));
  save();
  $$(".grid-tables").forEach(function(g){
   if(!g.classList.contains("tbl-size-preview"))g.style.cssText=tableGridStyle()})}
 var _rlan=e.target.getAttribute&&e.target.getAttribute("data-res-tbl-layout-num");
 if(_rlan==="cols"||_rlan==="rows"){
  reserveTableCfg().layout[_rlan]=Math.max(0,Math.min(20,parseInt(e.target.value,10)||0));
  save();
  var _rl=reserveTableCfg().layout;
  $$(".res-grid").forEach(function(g){g.style.cssText=tblArrangeStyle(_rl,158)})}
 if(e.target.id==="lp-name"||e.target.id==="lp-size"||e.target.id==="lp-color")
  lpPreviewRefresh();
 var mq=e.target.getAttribute&&e.target.getAttribute("data-mem-q");
 if(mq){memQ[mq]=e.target.value;
  var box=document.getElementById("memRes-"+mq);
  if(box){box.innerHTML=memResultsHtml(mq);
   var _q=String(e.target.value||"").trim();
   var _exact=(S.members||[]).filter(function(x){return x.phone===_q});
   if(_q&&_exact.length===1){
    var _btn=box.querySelector('[data-act="mem-pick"][data-id="'+_exact[0].id+'"]');
    if(_btn)setTimeout(function(){_btn.click()},0)}}}});
