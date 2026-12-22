function __fsc2428(L){
if(L.__up.__up._rfCalc.refundDeposit>0){
     L.__up.__up.b3.refundPays.push({method:"押金",amount:L.__up.__up._rfCalc.refundDeposit});
     L.__up.__up.b3._rbDep=Math.round(((L.__up.__up.b3._rbDep||0)
      +L.__up.__up._rfCalc.refundDeposit)*100)/100;
     depositLedgerAdd("退押金",L.__up.__up._rfCalc.refundDeposit,
      L.__up.__up.b3.depositMethod||"现金",L.__up.__up.b3.depositTradeNo||"","已退",
      {billId:L.__up.__up.b3.id,tableId:L.__up.__up.b3.tableId||"",table:L.__up.__up.b3.label||""},
      "整单退款退押金抵扣部分")}
if(L.__up.__up._rfCalc.refundPrepaid>0){
     L.__up.__up.b3.refundPays.push({method:"预付抵扣",
      amount:L.__up.__up._rfCalc.refundPrepaid});
     L.__up.__up.b3._rbPrepaid=Math.round(((L.__up.__up.b3._rbPrepaid||0)
      +L.__up.__up._rfCalc.refundPrepaid)*100)/100;
     L._pa3=(L.__up.__up.b3.prepaidAcctId?prepaidAcctById(L.__up.__up.b3.prepaidAcctId):null);
     if(L._pa3){L._pa3.balance=Math.round(
       ((+L._pa3.balance||0)+L.__up.__up._rfCalc.refundPrepaid)*100)/100;
      prepaidLedgerAdd("退款退预付",L._pa3,L.__up.__up._rfCalc.refundPrepaid,
       "预付抵扣","","已退",L.__up.__up.b3.id,"整单退款退回预付款账户")}
     else L.__up.__up.b3.prepaidRestorePending=Math.round(
      ((L.__up.__up.b3.prepaidRestorePending||0)+L.__up.__up._rfCalc.refundPrepaid)*100)/100}
L.__up.__up.b3.paid=0;
L.__up.__up.b3.subtotal=0;
L.__up.__up.b3._u=Date.now();
invoiceRed(L.__up.__up.b3,null,"整单退款红冲");
billStockRestore(L.__up.__up.b3,null,"退款回库");
billMemberRollback(L.__up.__up.b3,1,"整单退款");
save();
billDetail(L.__up.__up.b3);
toast("已原路退款 "+money(L.__up.__up._rfChannel)+" 到客人账户"
     +(L.__up.__up._rfCalc.refundBal>0?"，退会员余额 "+money(L.__up.__up._rfCalc.refundBal):""))
}
function __fsd2426(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc2427,__fsc2428];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp2425(L){return (function (){return __fsd2426(L,this,arguments)})}
function __fsp2424(L){return ((L._rfChannel>0?refundBillReal(L.b3,L._rfChannel,"整单退款",
     L.b3._pendingRefundKey):Promise.resolve()).then(__fsp2425(L)))}
function __fsp2429(L){return (function(e){L.b3._refunding=false;L.b3._refundSupAuthed=false;
     if(e&&e.pending){L.b3._refundPending=true;save();
      toast("退款待确认，没退单："+(e.message||e)
       +"。稍后再点退款用同一退款单号查确认，不要现金另退")}
     else toast("退款失败："+(e.message||e))})}
function __fsc2430(L){
L.b3=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.b3)return null
if(isDayLocked(billBizDate(L.b3))&&!isBossRole()){toast(billBizDate(L.b3)+" 已日结锁定，退款改账要老板权限");return null}
if(L.b3.refunded||L.b3.voided||L.b3._refunding||L.b3._voiding){
    toast("这单已经退款/退单，不能重复退款");return null}
L._rfCalc=(billVoidRefundCalc(L.b3,null));
L._rfAmt=(L._rfCalc.refund);L._rfChannel=(L._rfCalc.refundChannel);
if(!refundSupGate(L.b3,Math.round((L._rfAmt+(L._rfCalc.creditCut||0))*100)/100,
     function(){var _rb=document.createElement("button");
      _rb.setAttribute("data-act","bill-refund");_rb.setAttribute("data-id",L.id);
      _rb.style.display="none";document.body.appendChild(_rb);_rb.click();
      if(_rb.parentNode)_rb.parentNode.removeChild(_rb)}))return null
L.b3._refunding=true;
if(!L.b3._pendingRefundKey)L.b3._pendingRefundKey=L.b3.id+"-R"+Date.now().toString(36)
    +Math.random().toString(36).slice(2,7);
flushSave();
toast("正在真支付原路退款 "+money(L._rfChannel)
    +(L._rfCalc.refundBal>0?"，退会员余额 "+money(L._rfCalc.refundBal):"")
    +(L._rfCalc.refundDeposit>0?"，退押金 "+money(L._rfCalc.refundDeposit):"")
    +"…");
void(__fsp2424(L).catch(__fsp2429(L)));
return null
}
function __fsh2423(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2430];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2432(L){
L._selPhone=((($("#bra-phone")||{}).value)||"");
L._rr=(smsCodeSend("reverse:"+L.id,billReverseAuthPhone(L._selPhone),"反结账授权验证码"));
if(L._rr.ok||L._rr.pending)log("反结账验证码发送",L.id+" "+maskPhone(billReverseAuthPhone(L._selPhone)));
toast(L._rr.msg);
return null
}
function __fsh2431(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2432];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2434(L){
L.bra=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.bra)return null
L._mgr=((($("#bra-mgr")||{}).value||"").trim());
L._code2=((($("#bra-code")||{}).value||"").trim());
L._mgrSet=((S.checkoutCfg||{}).managerCode||"");
if(L._code2){L.__up._ck2=(smsCodeCheck("reverse:"+L.id,L._code2));
    if(!L.__up._ck2.ok){toast(L.__up._ck2.msg);return null}}
   else if(L._mgrSet){
    if(L._mgr!==L._mgrSet){toast("店长授权码不对，或发短信验证码授权");return null}}
   else if(!isBossRole()){
    toast("还没设店长授权码，也没用验证码，不能反结账。先在结账参数设店长授权码");return null}
L.bra._reverseAuthed=true;
}
function __fsc2435(L){
log("反结账授权",L.bra.id+" "+(L._code2?("短信验证码 "+maskPhone((($("#bra-phone")||{}).value)||"")):"店长授权码"));
closeModal();
L._rb=(document.querySelector('[data-act="bill-reverse"][data-id="'+L.id+'"]'));
if(!L._rb){L._rb=document.createElement("button");L._rb.setAttribute("data-act","bill-reverse");
    L._rb.setAttribute("data-id",L.id);L._rb.style.display="none";document.body.appendChild(L._rb)}
L._rb.click();
return null
}
function __fsh2433(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2434,__fsc2435];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2437(L){
L._ta=($("#brr-reason"));
if(L._ta)L._ta.value=L.el.getAttribute("data-r");
return null
}
function __fsh2436(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2437];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2439(L){
L.brb=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.brb)return null
L._reason=((($("#brr-reason")||{}).value||"").trim());
if(!L._reason){toast("先写反结账原因");return null}
L.brb._reverseReason=L._reason;
closeModal();
L._rb2=(document.querySelector('[data-act="bill-reverse"][data-id="'+L.id+'"]'));
if(!L._rb2){L._rb2=document.createElement("button");L._rb2.setAttribute("data-act","bill-reverse");
    L._rb2.setAttribute("data-id",L.id);L._rb2.style.display="none";document.body.appendChild(L._rb2)}
L._rb2.click();
return null
}
function __fsh2438(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2439];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2441(L){
L.brp=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.brp)return null
L.brp._reverseTableId=L.el.getAttribute("data-t");
closeModal();
L._rb3=(document.querySelector('[data-act="bill-reverse"][data-id="'+L.id+'"]'));
if(!L._rb3){L._rb3=document.createElement("button");L._rb3.setAttribute("data-act","bill-reverse");
    L._rb3.setAttribute("data-id",L.id);L._rb3.style.display="none";document.body.appendChild(L._rb3)}
L._rb3.click();
return null
}
function __fsh2440(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2441];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2443(L){
L.b3=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.b3)return null
if(!L.b3._reverseReason){billReverseReasonModal(L.b3);return null}
if(!L.b3._reverseAuthed){billReverseAuthModal(L.b3);return null}
if(L.b3.refunded||L.b3.voided){toast("已退款/退单账单不能反结账");return null}
if(L.b3.payTradeNo){toast("真支付账单不能直接反结账，先退款原路退回再处理");return null}
if(invoiceNetForBill(L.b3.id)>0.005){toast("这单已开票，先在账单里红冲发票再反结账");return null}
if(isDayLocked(billBizDate(L.b3))&&!isBossRole()){toast(billBizDate(L.b3)+" 已日结锁定，反结账改账要老板权限");return null}
L._isFast=(L.b3.ctx==="fast");L.target=(null);
}
function __fsc2444(L){
if(!L._isFast){
    L.__up._orig=((L.b3._reverseTableId?S.tables.filter(function(x){return x.id===L.b3._reverseTableId})[0]:null)
     ||(L.b3.tableId?S.tables.filter(function(x){return x.id===L.b3.tableId})[0]:null)
     ||S.tables.filter(function(x){return x.name===L.b3.label})[0]);
    if(L.__up._orig&&(L.__up._orig.status==="free"||L.__up._orig.status==="paid"
     ||(L.__up._orig.status==="busy"&&!(L.__up._orig.order||[]).length)))L.target=L.__up._orig;
    else{billReversePickTableModal(L.b3);return null}}
   else if(S.fastCart.length){toast("快餐购物车有未结订单，先处理再反结账");return null}
L.b3._reverseAuthed=false;
delete L.b3._reverseTableId;
}
function __fsc2445(L){
if(L.target){L.target.status="busy";L.target.order=L.b3.items.filter(function(i){return i.status!=="returned"});
    L.target._reverseCount=(L.b3.reverseCount||0)+1;
    L.target.people=L.b3.people||2;L.target.memberId=L.b3.memberId||(billMemberOf(L.b3)?billMemberOf(L.b3).id:"");L.target.memberOwners=Array.isArray(L.b3.memberOwners)?L.b3.memberOwners:[];L.target.deposit=L.b3.split?(L.b3.depositUsed||0):(L.b3.deposit||0);L.target.openedAt=nowT();L.target.openedAtISO=new Date().toISOString();L.target.paidAt="";L.target.autoClearAt=0;L.target.prebillAt="";L.target.prebillSig="";curTable=L.target.id;view="biz"}
   else{S.fastCart=L.b3.items.filter(function(i){return i.status!=="returned"});S._fastReverseCount=(L.b3.reverseCount||0)+1;view="fast"}
couponReturnOnRefund(L.b3);
billStockRestore(L.b3,null,"反结账回库");
billMemberRollback(L.b3,1,"反结账");
(L.target?L.target.order:S.fastCart).forEach(function(i){delete i._stkMoves});
if(L.b3.depositRefund>0)depositLedgerAdd("收押金",L.b3.depositRefund,
    L.b3.depositMethod||"现金",L.b3.depositTradeNo||"","已收",
    {billId:L.b3.id,tableId:L.target?L.target.id:(L.b3.tableId||""),table:L.target?L.target.name:(L.b3.label||"")},
    "反结账收回退押金");
}
function __fsc2446(L){
if(L.b3.depositUsed>0)depositLedgerAdd("押金转桌",L.b3.depositUsed,
    L.b3.depositMethod||"现金",L.b3.depositTradeNo||"","待抵扣",
    {billId:L.b3.id,tableId:L.target?L.target.id:(L.b3.tableId||""),table:L.target?L.target.name:(L.b3.label||"")},
    "反结账押金恢复待抵扣");
if(L.target){L.target.depositMethod=L.b3.depositMethod||L.target.depositMethod||"现金";
    L.target.depositTradeNo=L.b3.depositTradeNo||L.target.depositTradeNo||""}
S.bills.splice(S.bills.indexOf(L.b3),1);
log("反结账",L.b3.id+" "+L.b3.label+(L.target&&L.target.name!==L.b3.label?" 恢复到 "+L.target.name:"")+" 原因："+(L.b3._reverseReason||""));
render();
toast(L.target?("已反结账，订单恢复到 "+L.target.name+"，可重新结账"):"已反结账，订单恢复，可重新结账");
return null
}
function __fsh2442(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2443,__fsc2444,__fsc2445,__fsc2446];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleBillAct=Object.create(null);
__T_handleBillAct["bill-filter"]=function(Lup,act,el,id){return __fsh2397(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-range"]=function(Lup,act,el,id){return __fsh2399(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-more"]=function(Lup,act,el,id){return __fsh2401(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-all"]=function(Lup,act,el,id){return __fsh2403(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-detail"]=function(Lup,act,el,id){return __fsh2405(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-invoice"]=function(Lup,act,el,id){return __fsh2407(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-invoice-issue"]=function(Lup,act,el,id){return __fsh2409(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-invoice-red"]=function(Lup,act,el,id){return __fsh2411(Lup,this,arguments,act,el,id)};
__T_handleBillAct["bill-reprint"]=function(Lup,act,el,id){return __fsh2413(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-return-dish"]=function(Lup,act,el,id){return __fsh2415(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-void"]=function(Lup,act,el,id){return __fsh2417(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-void-part"]=function(Lup,act,el,id){return __fsh2419(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-void-all"]=function(Lup,act,el,id){return __fsh2421(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-refund"]=function(Lup,act,el,id){return __fsh2423(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse-code"]=function(Lup,act,el,id){return __fsh2431(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse-auth-do"]=function(Lup,act,el,id){return __fsh2433(Lup,this,arguments,act,el,id)};
__T_handleBillAct["bill-reverse-reason-pick"]=function(Lup,act,el,id){return __fsh2436(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse-reason-do"]=function(Lup,act,el,id){return __fsh2438(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse-table-pick"]=function(Lup,act,el,id){return __fsh2440(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse"]=function(Lup,act,el,id){return __fsh2442(Lup,this,arguments,act,el,id)};
function handleBillAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleBillAct,L.act)?__T_handleBillAct[L.act]:__T_handleBillAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：支付模块动作（原 switch 内 pay- 分支原样搬出） */
function __fsc2361(L){
co.method=L.el.getAttribute("data-p");
$$("#co-pays .btn").forEach(function(b){b.classList.toggle("pri",b===L.el)});
coPayNoteUpdate();
coRecalc();
return null
}
function __fsh2360(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2361];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2363(L){
L.pn=(L.el.getAttribute("data-name"));
if(payListEnsure().some(function(x){return x.name===L.pn})){toast("已有「"+L.pn+"」，在上面启用就行");return null}
S.settings.payList.push({name:L.pn,on:true});
payListSyncFlags();
save();
render();
toast("已新增支付方式："+L.pn+"，结账页能选了");
return null
}
function __fsh2362(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2363];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2365(L){
L.cn=((($("#pay-custom-name")||{}).value||"").trim());
if(!L.cn){toast("先填支付方式名称");return null}
if(payListEnsure().some(function(x){return x.name===L.cn})){toast("已有「"+L.cn+"」");return null}
S.settings.payList.push({name:L.cn,on:true});
payListSyncFlags();
save();
render();
toast("已新增支付方式："+L.cn+"，结账页能选了");
return null
}
function __fsh2364(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2365];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2367(L){
L.pi=(parseInt(L.el.getAttribute("data-i"),10));L.pj=(L.act==="pay-up"?L.pi-1:L.pi+1);L.L9=(payListEnsure());
if(L.pj<0||L.pj>=L.L9.length)return null
L.tmp9=(L.L9[L.pi]);
L.L9[L.pi]=L.L9[L.pj];
L.L9[L.pj]=L.tmp9;
save();
render();
return null
}
function __fsh2366(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2367];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2369(L){
L.ei=(parseInt(L.el.getAttribute("data-i"),10));L.ex=(payListEnsure()[L.ei]);
if(!L.ex)return null
showModal('<h2>编辑支付方式</h2><label class="f"><span>名称</span>'
    +'<input id="pay-edit-name" value="'+esc(L.ex.name)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn red" data-act="pay-del" data-i="'+L.ei+'">删除</button>'
    +'<button class="btn pri big" data-act="pay-edit-save" data-i="'+L.ei+'">保存</button></div>');
return null
}
function __fsh2368(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2369];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2371(L){
L.si=(parseInt(L.el.getAttribute("data-i"),10));L.sn=((($("#pay-edit-name")||{}).value||"").trim());L.sx=(payListEnsure()[L.si]);
if(!L.sx||!L.sn){toast("名称不能为空");return null}
if(payListEnsure().some(function(x,j){return j!==L.si&&x.name===L.sn})){toast("已有「"+L.sn+"」");return null}
L.sx.name=L.sn;
payListSyncFlags();
save();
closeModal();
render();
toast("支付方式已改名为："+L.sn);
return null
}
function __fsh2370(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2371];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2373(L){
L.di=(parseInt(L.el.getAttribute("data-i"),10));L.dx=(payListEnsure()[L.di]);
if(!L.dx)return null
S.settings.payList.splice(L.di,1);
payListSyncFlags();
save();
closeModal();
render();
toast("已删除支付方式："+L.dx.name);
return null
}
function __fsh2372(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2373];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2375(L){
payListSyncFlags();
S.settings.tableware=$("#sys-tableware").checked;
S.settings.tablewarePrice=parseFloat($("#sys-tableware-price").value)||0;
render();
toast("支付设置已保存"+(S.settings.tableware?"，餐具 "+money(S.settings.tablewarePrice)+"/人":""));
return null
}
function __fsh2374(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2375];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2377(L){
if(!payAdminOk()){toast("支付设置仅老板/店长可改");return null}
L.pg=(ensurePayCfg());
L._pgCand=(payCfgCandidate({enabled:$("#pg-enabled").checked,
    mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value,
    rate:$("#pg-rate").value.trim()||"3.8"}));
L._pgVal=(payCfgValidate(L._pgCand));
if(!L._pgVal.ok){toast(L._pgVal.msg+"，正式配置没改");return null}
L._pgOld=((L.pg.enabled?"开通":"关闭")+" "+L.pg.mode+" 商户号 "
    +(L.pg.mchId||"未填")+" 接口 "+(L.pg.apiUrl||"未填")+" 签名 "+L.pg.signType);
L.pg.enabled=L._pgCand.enabled;
L.pg.mode=L._pgCand.mode;
L.pg.apiUrl=L._pgCand.apiUrl;
L.pg.mchId=L._pgCand.mchId;
L.pg.secret=L._pgCand.secret;
L.pg.signType=L._pgCand.signType;
L.pg.rate=L._pgCand.rate;
log("真支付设置",L._pgOld+" → "+(L.pg.enabled?"开通":"关闭")+" "+L.pg.mode
    +" 商户号 "+(L.pg.mchId||"未填")+" 接口 "+(L.pg.apiUrl||"未填")
    +" 签名 "+L.pg.signType+($("#pg-secret").value.trim()?" 密钥已更新":"")
    +(L._pgVal.warn?"（"+L._pgVal.warn+"）":""));
save();
render();
toast(L.pg.enabled?(payReady()?"真支付已开通，结账扫付款码到账才结账"
     :"真支付还没配全："+(L.pg.mode==="cloud"?"云端模式要先云端登录":"填接口地址和商户号"))
    :"真支付已关闭，微信/支付宝按线下已收款记账");
return null
}
function __fsh2376(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2377];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2379(L){
L._prt=((($("#pay-recon-text")||{}).value||"").trim());
if(!L._prt){toast("先导入平台账单 CSV，或把账单内容粘贴到框里再对账");return null}
L._prr=(payReconcileCsv(L._prt));
if(!L._prr.ok){toast("对账没跑成："+L._prr.error);return null}
render();
toast("平台对账完成：账单 "+L._prr.total+" 笔，对上 "+L._prr.matched
    +" 笔，差异 "+L._prr.diffCount+" 笔"+(L._prr.diffCount?"，看下方差异清单":""));
return null
}
function __fsh2378(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2379];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2381(L){
if(!payAdminOk()){toast("支付设置仅老板/店长可改");return null}
L.pgm=($("#pg-msg"));
L.pg2=(payCfgCandidate({enabled:true,mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value}));
L._pgVal2=(payCfgValidate(L.pg2));
if(!L._pgVal2.ok){if(L.pgm)L.pgm.textContent=L._pgVal2.msg;toast(L._pgVal2.msg);return null}
if(L.pgm)L.pgm.textContent="正在测试接口…";
payReq("/query",{mchId:L.pg2.mchId,outTradeNo:"TEST"+Date.now(),tradeNo:""},L.pg2)
   .then(function(d){var msg="接口能连通，返回 status="+(d.status||d.tradeStatus||"（无）")
      +"。保存设置并打开开通后即可真收款。";
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)})
   .catch(function(e){var msg="接口测试没通："+(e.message||e);
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)});
return null
}
function __fsh2380(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2381];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2383(L){
L.ac=($("#co-auth-code"));
payCreate(L.ac?L.ac.value.trim():"");
return null
}
function __fsh2382(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2383];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2385(L){
payCreate("");
return null
}
function __fsh2384(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2385];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2387(L){
if(co&&co._payOrder){co._payOrder.deadline=Date.now()+60000;
    payPanelStatus("正在查询付款状态…");payPoll(true)}
   else payPanelStatus("还没下单，先扫客人付款码或生成收款码",true);
return null
}
function __fsh2386(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2387];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2389(L){
L.ppName=((($("#pp-name")||{}).value||"").trim());
L.ppPhone=((($("#pp-phone")||{}).value||"").trim());
L.ppAmt=(Math.round((parseFloat(($("#pp-amount")||{}).value)||0)*100)/100);
L.ppMethod=(($("#pp-method")||{}).value||"现金");
L.ppTrade=((($("#pp-trade")||{}).value||"").trim());
if(!L.ppName){toast("填客户姓名");return null}
if(!(L.ppAmt>0)){toast("填预付金额");return null}
}
function __fsc2390(L){
L.ppAcct=(prepaidAccounts().filter(function(a){
    return L.ppPhone&&a.phone===L.ppPhone&&(!a.status||a.status==="正常")})[0]);
if(!L.ppAcct){L.ppAcct={id:uid("ppa"),name:L.ppName,phone:L.ppPhone,
     balance:0,status:"正常",memberId:"",createdAt:today()+" "+nowT()};
    prepaidAccounts().unshift(L.ppAcct)}
L.ppAcct.name=L.ppName;
L.ppAcct.method=L.ppMethod;
L.ppAcct.tradeNo=L.ppTrade;
L.ppAcct.balance=Math.round(((+L.ppAcct.balance||0)+L.ppAmt)*100)/100;
prepaidLedgerAdd("收预付",L.ppAcct,L.ppAmt,L.ppMethod,L.ppTrade,"已收","",
    "预付款收款");
log("收预付款",L.ppName+" "+money(L.ppAmt)+" "+L.ppMethod);
save();
render();
toast(L.ppName+" 预付款已收 "+money(L.ppAmt)+"，余额 "+money(L.ppAcct.balance));
return null
}
function __fsh2388(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2389,__fsc2390];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2392(L){
L.prAcct=(prepaidAcctById(L.id));
if(!L.prAcct)return null
showModal("<h2>退预付 · "+esc(L.prAcct.name)+"</h2>"
    +'<p class="muted">余额 '+money(L.prAcct.balance||0)
    +(L.prAcct.method?" · 原收款 "+esc(L.prAcct.method):"")
    +(L.prAcct.tradeNo?" · 交易号 "+esc(L.prAcct.tradeNo):"")+"</p>"
    +'<label class="f"><span>退款金额（元）</span>'
    +'<input id="pp-refund-amt" type="number" min="0" step="0.01" value="'
    +(L.prAcct.balance||0)+'"></label>'
    +'<label class="f"><span>退款方式</span><select id="pp-refund-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(L.prAcct.method||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="pp-refund-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="prepaid-acct-refund-do" data-id="'
    +esc(L.prAcct.id)+'">确认退预付</button></div>');
return null
}
function __fsh2391(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2392];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2394(L){
L.prA=(prepaidAcctById(L.id));
if(!L.prA)return null
L.prAmt=(Math.round((parseFloat(($("#pp-refund-amt")||{}).value)||0)*100)/100);
L.prMethod=(($("#pp-refund-method")||{}).value||"现金");
L.prTrade=((($("#pp-refund-trade")||{}).value||"").trim());
if(!(L.prAmt>0)){toast("填退款金额");return null}
if(L.prAmt>(+L.prA.balance||0)+0.005){
    toast("退款超过预付余额 "+money(L.prA.balance||0));return null}
L.prA.balance=Math.round(((+L.prA.balance||0)-L.prAmt)*100)/100;
prepaidLedgerAdd("退预付",L.prA,L.prAmt,L.prMethod,L.prTrade,"已退","",
    "预付款退款");
log("退预付款",L.prA.name+" "+money(L.prAmt)+" "+L.prMethod);
save();
closeModal();
render();
toast(L.prA.name+" 已退预付 "+money(L.prAmt)
    +"（"+L.prMethod+"），余额 "+money(L.prA.balance));
return null
}
function __fsh2393(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2394];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2396(L){
payPanelCancel();
return null
}
function __fsh2395(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2396];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handlePayAct=Object.create(null);
__T_handlePayAct["pay-method"]=function(Lup,act,el,id){return __fsh2360(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-add"]=function(Lup,act,el,id){return __fsh2362(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-add-custom"]=function(Lup,act,el,id){return __fsh2364(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-down"]=function(Lup,act,el,id){return __fsh2366(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-edit"]=function(Lup,act,el,id){return __fsh2368(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-edit-save"]=function(Lup,act,el,id){return __fsh2370(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-del"]=function(Lup,act,el,id){return __fsh2372(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-save"]=function(Lup,act,el,id){return __fsh2374(Lup,this,arguments,act,el,id)};
__T_handlePayAct["pay-gateway-save"]=function(Lup,act,el,id){return __fsh2376(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-recon-run"]=function(Lup,act,el,id){return __fsh2378(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-gateway-test"]=function(Lup,act,el,id){return __fsh2380(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-auth-submit"]=function(Lup,act,el,id){return __fsh2382(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-qr-create"]=function(Lup,act,el,id){return __fsh2384(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-query-now"]=function(Lup,act,el,id){return __fsh2386(Lup,this,arguments,act,el,id)};__T_handlePayAct["prepaid-acct-add"]=function(Lup,act,el,id){return __fsh2388(Lup,this,arguments,act,el,id)};__T_handlePayAct["prepaid-acct-refund"]=function(Lup,act,el,id){return __fsh2391(Lup,this,arguments,act,el,id)};
__T_handlePayAct["prepaid-acct-refund-do"]=function(Lup,act,el,id){return __fsh2393(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-panel-cancel"]=function(Lup,act,el,id){return __fsh2395(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-up"]=__T_handlePayAct["pay-down"];
function handlePayAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handlePayAct,L.act)?__T_handlePayAct[L.act]:__T_handlePayAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
