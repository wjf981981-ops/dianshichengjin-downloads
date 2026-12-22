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
