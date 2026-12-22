/* split-deep2: modules/collaboration/24-comm-supply.js 第2-773行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 24-comm-supply.js：磁贴拖动/通讯中心（原 index.html 64801-67619 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分第二轮：结账退菜模块动作（原 switch 内分支原样搬出） */
function handleCheckoutAct(act,el,id,ctx,t,e){
 switch(act){
 case "split-to-card":{window._splitTo=id;
   document.querySelectorAll('[data-act="split-to-card"]').forEach(function(x){
    var on=x.getAttribute("data-id")===id;
    x.classList.toggle("sel",on);x.classList.toggle("picked",on);
    var bd=x.querySelector(".tbl-picked-badge");
    if(on&&!bd){bd=document.createElement("span");bd.className="tbl-picked-badge";
     bd.textContent="✓ 已选";x.appendChild(bd)}
    if(!on&&bd)bd.remove()});break}
 case "return-dish":{var _ro=orderOf(ctx),_ri=_ro.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(_ri&&_ri.status!=="new"&&_ri.status!=="returned"&&!isGiftItem(_ri)){
    var _rAmt=Math.round((_ri.price||0)*(_ri.qty||0)*100)/100;
    var _rMsg=limitCheck("retAmt",_rAmt,"退菜");
    if(_rMsg){var _rk=_ri.key,_rctx=ctx,_rfrom=el.getAttribute("data-from")==="return-list";
     supAuthModal("退菜超限",_rMsg+"。退 "+_ri.name+" "+money(_rAmt),
      function(){authLog("退菜超限",_ri.name+" "+money(_rAmt));doReturnDish(_rctx,_rk,_rfrom)});
     break}}
   doReturnDish(ctx,el.getAttribute("data-k"),
    el.getAttribute("data-from")==="return-list");break}
 case "send-order":{var news=t.order.filter(function(i){return i.status==="new"});
   if(!news.length){toast("没有待下单的菜");break}
   t.sendSeq=(t.sendSeq||0)+1;var _st=nowT();
   news.forEach(function(i){i.status="sent";i.sentAt=_st;i.sendBatch=t.sendSeq});
   opLog(t.waiter||"收银台（老板）",t.waiter?"服务员":"老板","点菜",t.name,
    news.reduce(function(a,i){return a+i.price*i.qty},0),
    "下单到后厨 "+news.map(function(i){return i.name+"x"+i.qty}).join("、")+(t.wholeNote?" 整单备注:"+t.wholeNote:""));
   var pj=printKitchenTickets(t,news);
   sentViewTable=t.id;save();render();viewTop();
   if(pj&&pj.skipped&&pj.reason==="tableware")toast("已送单（餐具不打后厨）");
   else if(pj&&pj.skipped)toast("已送单，但后厨自动打印已关闭，未出单，请到打印记录补打");
   else toast("已送单，后厨打印中"+(pj&&pj.printerName?"（"+pj.printerName+"）":""));break}
 case "urge":{var utc=ensureTicketCfg("urge");
   var _urgeSel=cartSelKeys(t);
   var _urgePool=(t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)
    &&(!_urgeSel.length||_urgeSel.indexOf(i.key)>=0)});
   var urgeItems=_urgePool.filter(function(i){return cartSentLike(i)&&!cartServed(i)&&!i.waitCall});
   var _urgeNew=_urgePool.filter(function(i){return !cartSentLike(i)}).length;
   var _urgeServed=_urgePool.filter(function(i){return cartServed(i)}).length;
   var _urgeWait=_urgePool.filter(function(i){return cartSentLike(i)&&!cartServed(i)&&i.waitCall}).length;
   var _urgeSkip=(_urgeNew?"；待下单 "+_urgeNew+" 道还没送厨、没催，先点送单":"")
    +(_urgeServed?"；已上菜 "+_urgeServed+" 道不用催、已跳过":"")
    +(_urgeWait?"；等叫中 "+_urgeWait+" 道没催，先叫起":"");
   if(utc.enabled&&utc.autoPrint&&urgeItems.length)
    printStationTickets(t,urgeItems,"urge","催菜单");
   if(!urgeItems.length)toast("没有可催的菜"+_urgeSkip);
   else if(!(utc.enabled&&utc.autoPrint))toast("催菜单自动打印已关闭，后厨未收到"+_urgeSkip);
   else toast("已催 "+urgeItems.length+" 道，后厨打印中"+_urgeSkip);
   log("催菜",t.name);save();break}
 case "return-reason-pick":{var _rta=$("#ret-reason");if(_rta)_rta.value=el.getAttribute("data-r");break}
 case "return-new-do":{closeModal();doReturnDish(el.getAttribute("data-ctx")||"table",
    el.getAttribute("data-k"),el.getAttribute("data-from")==="return-list","__del__");break}
 case "return-reason-do":{var _rr=(($("#ret-reason")||{}).value||"").trim();
   if(!_rr){toast("先选或写退菜原因");break}
   closeModal();doReturnDish(el.getAttribute("data-ctx")||"table",el.getAttribute("data-k"),
    el.getAttribute("data-from")==="return-list",_rr);break}
 case "return-all-new-do":{if(!t){toast("先选桌台");break}closeModal();doReturnAll(t,"__del__");break}
 case "return-all-reason-do":{var _rr2=(($("#ret-reason")||{}).value||"").trim();
   if(!_rr2){toast("先选或写退菜原因");break}
   if(!t){toast("先选桌台");break}closeModal();doReturnAll(t,_rr2);break}
 case "return-list":{if(!t)break;var ris=(t.order||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)});
   var _retSel=cartSelKeys(t);
   if(_retSel.length){var _ris2=ris.filter(function(i){return _retSel.indexOf(i.key)>=0});
    if(_ris2.length)ris=_ris2}
   if(!ris.length){toast("本桌没有可退的菜");break}
   var _retGift=_retSel.length?cartSelItems(t).filter(function(i){return isGiftItem(i)}).length:0;
   showModal("<h2>退菜 · "+esc(tableLabel(t))+"</h2>"
    +'<p class="muted">'+(_retSel.length?'已勾选：'+cartMixText(cartSelItems(t))+'。':'')
    +'待下单点「删除」要确认、不打退菜单；已下单/已上菜点「退菜」要填原因、打退菜单'
    +(_retGift?'；赠菜 '+_retGift+' 道不能退菜套现、不在这里，先取消赠菜':'')+'</p>'
    +ris.map(function(i){return '<div class="row" style="padding:8px 0;border-bottom:1px solid #e5d9bd"><b class="grow">'+esc(i.name)+'</b><span class="muted">x'+i.qty+" · "+cartStateText(i)+'</span><span class="money">'+money(i.price*i.qty)+'</span><button class="btn red" data-act="return-dish" data-from="return-list" data-ctx="table" data-k="'+esc(i.key)+'">'+(i.status==="sent"?"退菜":"删除")+'</button></div>'}).join("")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   break}
 case "return-all":{if(!t)break;
   var _rais=(t.order||[]).filter(function(i){return i.status!=="new"&&i.status!=="returned"&&!isGiftItem(i)
    &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee});
   var _raAmt=Math.round(_rais.reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0)*100)/100;
   var _raMsg=_raAmt>0?limitCheck("retAmt",_raAmt,"整单退菜"):"";
   if(_raMsg){var _rat=t;
    supAuthModal("整单退菜超限",_raMsg+"。整单退 "+money(_raAmt),
     function(){authLog("整单退菜超限",money(_raAmt));doReturnAll(_rat)});
    break}
   doReturnAll(t);break}
 case "checkout":checkoutModal(t.order,"table",tableLabel(t),t.deposit,t.id);break;
 case "co-cash":{var cv=el.getAttribute("data-v"),crec=$("#co-received");
    if(crec){if(cv==="exact"){co._receivedManual=false}
     else{co._receivedManual=true;crec.value=parseFloat(cv)||0}coRecalc()}break}
 case "co-recalc":coRecalc();break;
 case "co-confirm":finishCheckout();break;
 case "sup-auth-do":supAuthDo();break;
 case "void-preview":{var bv=S.bills.filter(function(x){
    return document.querySelector('[data-act="bill-void-all"]')
     &&x.id===document.querySelector('[data-act="bill-void-all"]').getAttribute("data-id")})[0];
   var amtEl=document.getElementById("voidRefundAmt");
   if(bv&&amtEl){var _vc2=billVoidRefundCalc(bv,billVoidSel(bv));
    amtEl.textContent=money(_vc2.refund)
     +((_vc2.refundBal>0||_vc2.refundDeposit>0||_vc2.refundPrepaid>0)
      ?"（"+[_vc2.refundChannel>0?"原路退 "+money(_vc2.refundChannel):"",
        _vc2.refundBal>0?"退会员余额 "+money(_vc2.refundBal):"",
        _vc2.refundDeposit>0?"退押金 "+money(_vc2.refundDeposit):"",
        _vc2.refundPrepaid>0?"退预付 "+money(_vc2.refundPrepaid):""]
       .filter(Boolean).join(" · ")+"）":"")}
   break}
 case "recall":{var rnum=el.getAttribute("data-num");
   var rq=S.queue.filter(function(q){return q.num==rnum})[0];
   var rlinked=callPickup(rnum,queueInfoOf(rq));
   toast(rlinked?"叫号器已重叫 "+rnum+" 号":"已语音重叫 "+rnum+" 号");break}
 case "pass-num":S.queue.forEach(function(q){if(q.num==el.getAttribute("data-num"))q.status="passed"});render();break;
 case "done-num":S.queue=S.queue.filter(function(q){return q.num!=el.getAttribute("data-num")});render();toast("已取餐");break;
 case "checkout-params-save":{
   var cc8=ensureCheckoutCfg();
   cc8.pointsPerYuan=Math.max(1,parseInt($("#cp-points-rate").value,10)||100);
   cc8.pointsMaxPct=Math.min(100,Math.max(0,parseInt($("#cp-points-max").value,10)||0));
   cc8.minDiscount=Math.min(100,Math.max(0,parseInt($("#cp-min-discount").value,10)||0));
   cc8.managerCode=$("#cp-manager").value.trim();
   cc8.defaultCopies=Math.min(9,Math.max(1,parseInt($("#cp-copies").value,10)||1));
   cc8.roundDefault=$("#cp-round").value;
   cc8.allowCombo=$("#cp-combo").checked;cc8.allowSplit=$("#cp-split").checked;
   cc8.allowAA=$("#cp-aa").checked;cc8.allowFree=$("#cp-free").checked;
   cc8.allowCredit=$("#cp-credit").checked;cc8.allowPoints=$("#cp-points").checked;
   cc8.allowPrepaid=$("#cp-prepaid").checked;cc8.allowInvoice=$("#cp-invoice").checked;
   cc8.freeNeedReason=$("#cp-free-reason").checked;
   cc8.creditNeedName=$("#cp-credit-name").checked;
   cc8.creditLimit=Math.max(0,parseFloat(($("#cp-credit-limit")||{}).value)||0);
   cc8.cashRequireReceived=$("#cp-cash-received").checked;
   cc8.defaultPrint=$("#cp-print").checked;cc8.defaultDrawer=$("#cp-drawer").checked;
   log("结账参数","保存结账参数");save();render();toast("结账参数已保存");break}
 case "co-join-member":coJoinMemberOpen();break;
 case "co-join-cancel":coJoinRestore("");break;
 }
}
