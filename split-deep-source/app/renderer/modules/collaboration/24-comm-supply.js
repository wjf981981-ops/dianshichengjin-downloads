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
document.addEventListener("change",function(e){
 if(e.target.id&&e.target.id.indexOf("tb-")===0)tbPreviewRefresh();
 var ga=e.target.getAttribute&&e.target.getAttribute.bind(e.target);
 var tblLayoutNum=ga&&ga("data-tbl-layout-num");
 if(tblLayoutNum==="cols"||tblLayoutNum==="rows"){
  if(!S.theme.tableLayout)S.theme.tableLayout={};
  S.theme.tableLayout[tblLayoutNum]=Math.max(0,Math.min(20,
   parseInt(e.target.value,10)||0));
  save();render();toast("桌台卡排列已保存");return}
 var resTblLayoutNum=ga&&ga("data-res-tbl-layout-num");
 if(resTblLayoutNum==="cols"||resTblLayoutNum==="rows"){
  reserveTableCfg().layout[resTblLayoutNum]=Math.max(0,Math.min(20,
   parseInt(e.target.value,10)||0));
  save();render();toast("预订桌台卡排列已保存");return}

 var gMeta=ga&&ga("data-grp-meta");
 if(gMeta){if(!currentGroup()){toast("先登录集团账号");render();return}
  var mx=(S.storeAccounts||[]).filter(function(x){return x.id===ga("data-id")})[0];if(!mx)return;
  var mm=grpMeta(mx);mm[gMeta]=gMeta==="area"?(+e.target.value||0):e.target.value;
  if(gMeta==="control"){
   if(mm.control==="强管控")mm.locks={menu:true,price:true,member:true,activity:true,cashier:true,stock:true};
   else if(mm.control==="弱管控")mm.locks={menu:false,price:true,member:false,activity:false,cashier:false,stock:false};
   else mm.locks={menu:true,price:true,member:true,activity:false,cashier:false,stock:false}}
  log("集团组织",mx.storeName+" "+gMeta+" → "+mm[gMeta]);save();render();
  toast(mx.storeName+" 已更新");return}
 var gLock=ga&&ga("data-grp-lock");
 if(gLock){if(!currentGroup()){toast("先登录集团账号");render();return}
  var lx=(S.storeAccounts||[]).filter(function(x){return x.id===ga("data-id")})[0];if(!lx)return;
  grpMeta(lx).locks[gLock]=e.target.checked;save();render();
  toast(lx.storeName+" 锁定已更新");return}
 var gToggle=ga&&ga("data-grp-sync-toggle");
 if(gToggle){var gt0=currentGroup();
  if(!gt0){toast("先登录集团账号");render();return}
  if(!gt0.sync)gt0.sync={};gt0.sync[gToggle]=e.target.checked;
  log("集团统一设置",grpSyncLabel(gToggle)+(e.target.checked?"开启":"关闭")
   +" · 适用 "+grpSyncSel(grpCtx(),gToggle).length+" 家门店");
  save();render();
  toast(grpSyncLabel(gToggle)+(e.target.checked?"已开启":"已关闭"));return}
 var gStore=ga&&ga("data-grp-sync-store");
 if(gStore){var gs1=currentGroup();
  if(!gs1){toast("先登录集团账号");render();return}
  if(!gs1.syncStores)gs1.syncStores={};
  var cur1=grpSyncSel(grpCtx(),gStore);
  if(e.target.checked){if(cur1.indexOf(e.target.value)<0)cur1.push(e.target.value)}
  else cur1=cur1.filter(function(x){return x!==e.target.value});
  gs1.syncStores[gStore]=cur1;
  log("集团统一设置勾选门店",grpSyncLabel(gStore)+" 已勾选 "+cur1.length+" 家");
  save();render();
  toast(grpSyncLabel(gStore)+"适用门店已勾选 "+cur1.length+" 家");return}
 var gItem=ga&&ga("data-grp-item-store");
 if(gItem){var gi1=currentGroup();
  if(!gi1){toast("先登录集团账号");render();return}
  var it1=grpItemByKind(gItem,ga("data-id"));if(!it1)return;
  var cur2=grpItemSel(grpCtx(),it1);
  if(e.target.checked){if(cur2.indexOf(e.target.value)<0)cur2.push(e.target.value)}
  else cur2=cur2.filter(function(x){return x!==e.target.value});
  it1.storeIds=cur2;
  log("统一活动勾选门店",grpItemLabel(gItem,it1)+" 已勾选 "+cur2.length+" 家");
  save();render();
  toast(grpItemLabel(gItem,it1)+"适用门店已勾选 "+cur2.length+" 家");return}
 var rpEl=e.target.getAttribute&&e.target.getAttribute("data-role-perm");
 if(rpEl){if(!canManagePeople()){toast("没有人员管理权限");render();return}var rr=roleById(rpEl);
  if(rr){rr.perms[e.target.getAttribute("data-k")]=e.target.checked;
   staffRolesEnsure();save();
   toast(rr.name+" 权限已更新")}return}
 var gRole=ga&&ga("data-grp-person-role");
 if(gRole){if(!canManagePeople()){toast("没有人员管理权限");render();return}var pp2=cxEnsure().people.filter(function(x){return x.id===gRole})[0];
  if(pp2){pp2.roleId=e.target.value;save();render();
   var br=roleById(pp2.roleId);
   toast(pp2.name+" 已绑角色「"+(br?br.name:"按职位")+"」")}return}
 var gAdmin=ga&&ga("data-grp-person-admin");
 if(gAdmin){var ga0=currentGroup();
  if(!ga0){toast("先登录集团账号");render();return}
  var pp0=cxEnsure().people.filter(function(x){return x.id===gAdmin})[0];
  if(pp0&&pp0.id!=="me"){pp0.admin=e.target.checked;
   log("集团人员设置",pp0.name+(pp0.admin?" 设为管理员":" 取消管理员"));
   save();render();
   toast(pp0.name+(pp0.admin?"已设为管理员":"已取消管理员"))}return}
 var rLim=ga&&ga("data-role-limit");
 if(rLim){if(!canManagePeople()){toast("没有人员管理权限");render();return}
  var rr2=roleById(rLim);
  if(rr2){rr2.limits=rr2.limits||{};var lk=e.target.getAttribute("data-k");
   var lv=limNum(e.target.value);
   if(lv==null)delete rr2.limits[lk];
   else if(lk==="discMin"&&(lv<1||lv>100)){toast("最低折扣填1-100，如80=最低8折");render();return}
   else if(lv<0){toast("上限不能为负");render();return}
   else rr2.limits[lk]=lv;
   save();toast(rr2.name+" 折扣·抹零权限已更新")}return}
 var gPass=ga&&ga("data-grp-person-pass");
 if(gPass){if(!canManagePeople()){toast("没有人员管理权限");render();return}
  var ppw=cxEnsure().people.filter(function(x){return x.id===gPass})[0];
  var newPw=e.target.value||"";
  if(ppw&&newPw){if(newPw.length<6){toast("登录密码至少6位");render();return}
   ppw.passHash=personPassHash(ppw.id,newPw);
   log("集团人员设置",ppw.name+" 登录密码已重设");
   save();render();toast(ppw.name+" 登录密码已设好")}return}
 var gTable=ga&&ga("data-grp-person-table");
 if(gTable){if(!canManagePeople()){toast("没有人员管理权限");render();return}
  var ppT=cxEnsure().people.filter(function(x){return x.id===gTable})[0];
  if(ppT&&!currentGroup()&&ppT.store&&ppT.store!==
   ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
   toast("只能管本店人员");render();return}
  if(ppT){var curT=Array.isArray(ppT.waiterTables)?ppT.waiterTables.slice():[];
   if(e.target.checked){if(curT.indexOf(e.target.value)<0)curT.push(e.target.value)}
   else curT=curT.filter(function(x){return x!==e.target.value});
   ppT.waiterTables=curT;
   log("集团人员设置",ppT.name+" 负责桌台 → "+(curT.join("、")||"不限"));
   save();render();toast(ppT.name+" 负责桌台："+(curT.join("、")||"不限（空=不限）"))}return}
 var gField=ga&&ga("data-grp-person-field");
 if(gField){if(!canManagePeople()){toast("没有人员管理权限");render();return}
  var pp1=cxEnsure().people.filter(function(x){return x.id===ga("data-id")})[0];
  if(pp1&&!currentGroup()&&pp1.store&&pp1.store!==
   ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
   toast("只能管本店人员");render();return}
  if(pp1){
   if(["discMin","discAmt","roundAmt"].indexOf(gField)>=0){
    var nv=limNum(e.target.value);
    if(nv==null)delete pp1[gField];
    else if(gField==="discMin"&&(nv<1||nv>100)){toast("最低折扣填1-100，如80=最低8折");render();return}
    else if(nv<0){toast("上限不能为负");render();return}
    else pp1[gField]=nv}
   else if(gField==="empNo"){
    var en=e.target.value.trim();
    if(!en){toast("工号不能为空");render();return}
    if(cxEnsure().people.some(function(x){return x.id!==pp1.id&&String(x.empNo)===en})){
     toast("工号 "+en+" 已有人在用，换一个工号");render();return}
    pp1.empNo=en}
   else if(gField==="phone"){
    var ph=e.target.value.trim();
    if(ph&&!/^[0-9+\- ]{7,20}$/.test(ph)){toast("手机号不对，填7-20位号码");render();return}
    if(ph&&cxEnsure().people.some(function(x){return x.id!==pp1.id&&x.phone===ph})){
     toast("这个手机号已经有人员在用，换一个号码");render();return}
    pp1.phone=ph}
   else if(gField==="kdsPin"){
    var _pinV=e.target.value.trim();
    if(_pinV==="清空")kdsPinSetFor(pp1,"");
    else if(_pinV&&!kdsPinSetFor(pp1,_pinV)){toast("KDS划单密码至少4位，没保存");render();return}
    else{render();return}}
   else if(gField==="waiterAreasText"){
    pp1.waiterAreas=e.target.value.split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean)}
   else if(gField==="waiterTablesText"){
    pp1.waiterTables=e.target.value.split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean)}
   else pp1[gField]=e.target.value.trim();
   log("集团人员设置",pp1.name+" "+gField+" → "+(gField==="kdsPin"?(pp1.kdsPinSet?"已设":"已清空"):gField==="waiterAreasText"?(pp1.waiterAreas.join("、")||"全店"):gField==="waiterTablesText"?((pp1.waiterTables||[]).join("、")||"不限"):pp1[gField]==null?"不限":pp1[gField]));
   save();render();toast(pp1.name+" 已更新")}return}
 if(e.target.getAttribute&&e.target.getAttribute("data-member-level")){
  var mlm=memberById(e.target.getAttribute("data-member-level"));
  if(mlm){memberLedger(mlm,"等级调整",0,0,mlm.level+" → "+e.target.value);
   mlm.level=e.target.value;save();toast(mlm.name+" 已改为"+mlm.level);render()}}
 if(e.target.id==="co-member-coupon"||(e.target.classList&&e.target.classList.contains("co-member-coupon-check")))coRecalc();
 if(e.target.id==="tool-ip-printer"){ipSelId=e.target.value;render()}
 var ifm=e.target.id&&e.target.id.match(/^([a-z]+)-iface$/);
 if(ifm&&DEV_IFACES[ifm[1]]){var snap=snapForm();
  ensureDevices()[ifm[1]].iface=e.target.value;save();render();restoreForm(snap)}
 if(e.target.id==="qr-type"){var qt=$("#qr-text");if(qt)qrGen.text=qt.value;
  qrGen.type=e.target.value;qrGen.done="";render()}
 if(e.target.id==="bar-copies"||e.target.id==="bar-size"){
  barReadInputs();if(barPrintMode)render()}
 if(e.target.id==="bar-type"){var bc=$("#bar-code");if(bc)barGen.code=bc.value;
  barGen.type=e.target.value;barGen.done="";
  if(barGen.type==="code39"&&/^\d{12,13}$/.test(barGen.code))barGen.code="SKU-001";
  if(barGen.type==="ean13"&&!/^\d+$/.test(barGen.code))barGen.code="690123456789";
  render()}
 if(e.target.id==="sms-tpl"){var tplMap={
   "活动通知":"{姓名} {店名} 会员活动：双倍积分、充500送50",
   "生日祝福":"{姓名} {店名} 生日券已到账，报手机号使用",
   "储值提醒":"{姓名} {店名} 储值余额{余额}，充500送50",
   "积分提醒":"{姓名} {店名} 积分{积分}，报手机号使用",
   "自定义":""};
  var stx=$("#sms-text");if(stx&&tplMap[e.target.value]!=null)stx.value=tplMap[e.target.value]}
 if(e.target.id==="stk2-sale-file"&&e.target.files[0]){
  var _sf=e.target.files[0];
  var _done=function(text){
   var ta=document.getElementById("s2-sale-text");
   if(ta)ta.value=text;toast("销售文件已读入，点导入并扣减")};
  if(/\.xlsx$/i.test(_sf.name)&&window.XLSX){
   _sf.arrayBuffer().then(function(buf){
    var wb=XLSX.read(buf,{type:"array"});
    var ws=wb.Sheets[wb.SheetNames[0]];
    var rows=XLSX.utils.sheet_to_csv(ws);_done(rows)})}
  else _sf.text().then(_done);
  e.target.value="";return}
 if(e.target.id==="stk2-mall-img-file"&&e.target.files[0]){
  var _mf=e.target.files[0];
  if(_mf.size>1024*1024){toast("图片超过1024KB");e.target.value="";return}
  var _mr=new FileReader();
  _mr.onload=function(){window._stk2MallImg=_mr.result;
   var pv=document.getElementById("s2-mall-img-prev");
   if(pv)pv.innerHTML='<img src="'+_mr.result+'" style="max-width:260px;border-radius:10px">'};
  _mr.readAsDataURL(_mf);e.target.value="";return}
 if(e.target.id==="mini2-bg-file"&&e.target.files[0]){
  var _bf=e.target.files[0];
  if(_bf.size>1024*1024){toast("背景图超过1024KB");e.target.value="";return}
  if(!/image\/(jpeg|png)/.test(_bf.type)){toast("背景图要jpg/png");e.target.value="";return}
  var _br=new FileReader();
  _br.onload=function(){window._mini2Bg=_br.result;
   mini2Ensure();var t=S.mini2.cfg.transfer||(S.mini2.cfg.transfer={});
   t.bgImg=_br.result;save();render();
   var c=document.getElementById("mini2Card");
   if(c)c.scrollIntoView({block:"start"})};
  _br.readAsDataURL(_bf);e.target.value="";return}
 if((e.target.id==="mini2-img-file"||e.target.id==="mini2-logo-file")&&e.target.files[0]){
  var _imf=e.target.files[0],_isLogo=e.target.id==="mini2-logo-file";
  if(_imf.size>1024*1024){toast("图片超过1024KB");e.target.value="";return}
  var _imr=new FileReader();
  _imr.onload=function(){
   if(_isLogo){window._mini2Logo=_imr.result;
    mini2Ensure().decor.logo=_imr.result;save();render()}
   else{window._mini2Img=_imr.result;toast("图片已选，点保存设置")}};
  _imr.readAsDataURL(_imf);e.target.value="";return}
 if((e.target.id==="member-import-file"||e.target.id==="dish-import-file"
   ||e.target.id==="stock-import-file"||e.target.id==="stock-import-file2"||e.target.id==="member-coupon-file"
   ||e.target.id==="coupon-phones-file")&&e.target.files[0]){
  if(e.target.id==="coupon-phones-file"){
   var _ct=document.getElementById("cimp-tpl");
   window._couponImpTplId=_ct?_ct.value:"";
   if(!window._couponImpTplId){toast("先选已有优惠券");e.target.value="";return}}
  impReadFile(e.target.files[0],
   e.target.id==="member-import-file"?"member"
   :e.target.id==="dish-import-file"?"dish"
   :e.target.id==="member-coupon-file"?"memberCoupon"
   :e.target.id==="coupon-phones-file"?"couponPhones":"stock");
  e.target.value=""}
 if(e.target.id==="w-table"){
  waiterTable=e.target.value;
  waiterName=($("#w-name")||{}).value||waiterName;
  var wt2=tableById(waiterTable);
  waiterMemberId=wt2?(wt2.memberId||""):"";memQ.waiter="";render()}
 if(e.target.getAttribute&&e.target.getAttribute("data-printer-fault")){
  var fp=S.printers.filter(function(x){return x.id===e.target.getAttribute("data-printer-fault")})[0];
  if(fp){fp.fault=e.target.value;fp.on=fp.fault!=="离线";
   log("打印机状态",fp.name+" → "+fp.fault);
   if(fp.fault==="正常"){
    var waiting=S.printQueue.filter(function(j){return j.status==="failed"&&j.printerId===fp.id});
    waiting.forEach(function(j){processPrintJob(j,false)});
    toast(fp.name+" 已恢复"+(waiting.length?"，自动补打 "+waiting.length+" 单":""))}
   else{announce("print","打印故障，"+fp.name+fp.fault+"，请及时处理");
    toast(fp.name+"："+fp.fault)}
   render()}}
 var sndUp=e.target.getAttribute&&e.target.getAttribute("data-sound-upload");
 if(sndUp&&e.target.files[0]){
  var sf=e.target.files[0];
  if(sf.size>1500000){toast("音频太大了，选 1.5MB 以内的");return}
  var sr=new FileReader();
  sr.onload=function(){
   var cfg=clickSoundCfg();
   if(!cfg.custom)cfg.custom={};
   cfg.custom[sndUp]={name:sf.name,data:sr.result};
   save();render();
   toast("音频已上传保存，点试听听一下");
   playClickSound(sndUp)};
  sr.readAsDataURL(sf)}
 if(e.target.id==="lp-avatar"&&e.target.files[0]){
  readImageScaled(e.target.files[0],256,function(v){
   var pr=loginProfile();if(!pr)return;
   pr.avatar=v;lpPreviewRefresh();renderLoginChip();save();
   toast("头像已设置")})}
 if(["lp-font","lp-fx","lp-color","lp-size"].indexOf(e.target.id)>=0)
  lpPreviewRefresh();
 if(e.target.id==="th-bgimg"&&e.target.files[0]){
  readImageScaled(e.target.files[0],1280,function(v){S.theme.bgImage=v;S.theme.wallpaper="";applyTheme();render();toast("背景图片已设置并保存")})}
 if(e.target.id==="ba-import"&&e.target.files[0]){
  var _baf=e.target.files[0],_bar=new FileReader();
  _bar.onload=function(){try{
    var _obj=JSON.parse(String(_bar.result||""));
    var _arch=_obj&&_obj.archive?_obj.archive:_obj;
    if(!_arch||!_arch.params)throw new Error("bad");
    _arch.id=uid("ba");_arch.params=baSanitize(_arch.params);
    _arch.hash=baHash(baStable(_arch.params));
    brandArchiveEnsure().unshift(_arch); /* 归档不限份数 */
    save();render();toast("归档已导入："+(_arch.brandName||"品牌"));
   }catch(_e){toast("导入失败：不是定制品牌归档文件")}};
  _bar.readAsText(_baf)}
 if(e.target.id==="sys-brand-hq-qr"&&e.target.files[0]){
  if(brandLocked()){toast("已锁定，管理员登录后才能改");return}
  readImageScaled(e.target.files[0],730,function(v){
   if(!safeQr(v)){toast("这张图读不了，换 PNG/JPG 二维码图再试");return}
   ensureHqContact();S.sysBrand.hqQr=v;save();render();
   toast("总部二维码已更新，请用微信扫一遍确认能加好友")})}
 if(e.target.id==="brand-logo"&&e.target.files[0]){
  readImageScaled(e.target.files[0],512,function(v){
   S.store.logo=v;save();render();toast("店标已设置")})}
 if((e.target.id==="rp-logo"||e.target.id==="rp-qr")&&e.target.files[0]){
  var isLogo=e.target.id==="rp-logo";
  readImageScaled(e.target.files[0],512,function(v){
   if(isLogo)S.store.logo=v;else S.store.qr=v;
   render();toast(isLogo?"Logo 已设置":"二维码已设置")})}
 if(e.target.id==="de-img"&&e.target.files[0]){
  readImageScaled(e.target.files[0],640,function(v){window._deImg=v;
   var pv2=document.getElementById("de-img-preview");
   if(pv2){pv2.src=v;pv2.style.display=""}toast("菜品图片已选")})}
 if(e.target.classList&&e.target.classList.contains("tp-r-img-file")
  &&e.target.files[0]){
  var tpRowEl=e.target.closest(".tp-row");
  readImageScaled(e.target.files[0],640,function(v){
   if(!tpRowEl)return;
   tpRowEl.querySelector(".tp-r-img").value=v;
   tpRowEl.querySelector(".tp-r-img-url").value="";
   var tpPv=tpRowEl.querySelector(".tp-r-preview");
   if(tpPv){tpPv.src=v;tpPv.style.display=""}
   toast("预设临时菜图片已选")})}
 if(e.target.id==="td-img"&&e.target.files[0]){
  readImageScaled(e.target.files[0],640,function(v){window._tdImg=v;
   var pv=document.getElementById("td-img-preview");
   if(pv){pv.src=v;pv.style.display=""}toast("临时菜图片已选")})}
 if(e.target.id==="md-logo"&&e.target.files[0]){
  readImageScaled(e.target.files[0],512,function(v){
   readMiniDecor();ensureMiniDecor().logo=v;save();render();
   scheduleMiniAutoPublish();toast("小程序 店标 已上传，自动发布中")})}
 if(e.target.id==="md-bg"&&e.target.files[0]){
  readImageScaled(e.target.files[0],900,function(v){
   readMiniDecor();ensureMiniDecor().bgImg=v;save();render();
   decorStay();scheduleMiniAutoPublish();
   toast("首页背景图已上传，自动发布中")})}
 if(e.target.id==="md-page-bg"&&e.target.files[0]){
  readImageScaled(e.target.files[0],900,function(v){
   readMiniDecor();var pg=decorCurPage(ensureMiniDecor());
   if(pg)pg.bgImg=v;save();render();decorStay();
   scheduleMiniAutoPublish();toast("当前页背景图已上传，自动发布中")})}
 if(e.target.id==="md-popup-img"&&e.target.files[0]){
  readImageScaled(e.target.files[0],900,function(v){
   readMiniDecor();var d=ensureMiniDecor();
   d.style=decorStyleNorm(d.style);d.style.popup.img=v;
   d.style.popup.on=true;window._miniPopupHide=false;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("弹窗图片已上传，自动发布中")})}
 if((e.target.id==="md-float-img"||e.target.id==="md-float-img2")&&e.target.files[0]){
  readImageScaled(e.target.files[0],600,function(v){
   readMiniDecor();var d=ensureMiniDecor();
   d.style=decorStyleNorm(d.style);d.style.floatBtn.img=v;
   d.style.floatBtn.on=true;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("悬浮按钮图片已上传，自动发布中")})}
 if(e.target.id==="md-comp-img"&&e.target.files[0]){
  readImageScaled(e.target.files[0],800,function(v){
   readMiniDecor();var c=decorSelComp();if(c)c.img=v;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("组件图片已上传，自动发布中")})}
 if(e.target.id==="pay-recon-file"&&e.target.files[0]){
  var _prf=new FileReader();
  _prf.onload=function(){var _r=payReconcileCsv(String(_prf.result||""));
   if(!_r.ok){toast("对账没跑成："+_r.error);return}
   render();toast("平台对账完成：账单 "+_r.total+" 笔，对上 "+_r.matched
    +" 笔，差异 "+_r.diffCount+" 笔"+(_r.diffCount?"，看差异清单":""))};
  _prf.readAsText(e.target.files[0]);e.target.value=""}
 if(e.target.id==="decor-import-file"&&e.target.files[0]){
  var _fr=new FileReader();
  _fr.onload=function(){try{
    var cfg=JSON.parse(_fr.result);
    var src=cfg.decor||cfg;
    if(!src||typeof src!=="object")throw new Error("bad");
    readMiniDecor();var d=ensureMiniDecor();
    ["theme","layout","homeStyle","orderStyle","templateId","bannerTitle",
     "bannerSub","notice","tags","showMember","showPromo","hideEmptyCats"]
     .forEach(function(k){if(src[k]!=null)d[k]=src[k]});
    if(src.colors)d.colors=src.colors;
    if(src.style)d.style=decorStyleNorm(src.style);
    if(Array.isArray(src.components))d.components=decorCompNorm(src.components);
    if(Array.isArray(src.pages))d.pages=decorPagesNorm(src.pages);
    if(src.bgImg!=null)d.bgImg=src.bgImg;
    if(Array.isArray(src.carousel)&&src.carousel.length)d.carousel=src.carousel;
    window._decorPageId=null;window._miniPhonePage="home";
    save();render();decorStay();scheduleMiniAutoPublish();
    toast("装修配置已导入套用，自动发布中")}
   catch(err){toast("配置文件不对，导入失败")}};
  _fr.readAsText(e.target.files[0]);e.target.value=""}
 if(e.target.id==="decor-qr-file"&&e.target.files[0]){
  var _qf=e.target.files[0];
  if(typeof BarcodeDetector==="undefined"){
   toast("这台电脑不支持识别二维码图片，粘贴链接识别");e.target.value=""}
  else createImageBitmap(_qf).then(function(bmp){
   return new BarcodeDetector({formats:["qr_code"]}).detect(bmp)})
  .then(function(codes){
   var txt=codes&&codes[0]&&codes[0].rawValue||"";
   if(/^https?:\/\//i.test(txt))decorCopyFromLink(txt.trim());
   else toast("二维码里不是链接，识别不了版式")})
  .catch(function(){toast("二维码识别失败，换清晰图片或粘贴链接")});
  e.target.value=""}
 if(e.target.id==="bk-slice-price"||e.target.id==="bk-slice-weight")
  bakerySliceTotal();
 if(e.target.id==="md-theme"){readMiniDecor();
  ensureMiniDecor().theme=e.target.value;save();render()}
 if((e.target.id==="backup-file"||e.target.id==="backup-file-login")&&e.target.files[0]){
  if(e.target.files[0].size>200*1024*1024){toast("备份文件超过200MB，已拦截导入");e.target.value="";return}
  var r2=new FileReader();r2.onload=function(){try{
    var parsed=JSON.parse(r2.result);
    var data=parsed&&parsed.data&&parsed.backupType?parsed.data:parsed;
    if(!data||!data.store||!Array.isArray(data.tables)||!Array.isArray(data.dishes))
     throw new Error("bad backup");
    window._pendingImport=parsed;
    var _needPw=(S.storeAccounts||[]).some(function(a){return a.passHash&&a.passHash!=="server-verified"});
    var _ckSt=backupChecksumState(parsed);
    if(_ckSt==="bad"){toast("备份文件校验失败：文件被改过或已损坏，已拒绝导入，本机数据没动");return}
    var _imgN=parsed.images?Object.keys(parsed.images).length:0;
    showModal("<h2>导入备份恢复全部信息？</h2>"
     +"<p>备份里的店：<b>"+esc(data.store.name||"未命名")+"</b></p>"
     +'<div style="padding:4px 0 4px 18px;line-height:1.9">'
     +"菜品 "+data.dishes.length+" 道 · 桌台 "+data.tables.length+" 桌 · 账单 "+(data.bills||[]).length+" 单<br>"
     +"门店账号 "+(data.storeAccounts||[]).length+" 个（商户ID、账号恢复，密码不进备份）<br>"
     +'<span id="backup-no-member-warn" style="color:#c93b32;font-weight:900">会员不支持恢复：JSON备份不含会员名单、手机号、余额、积分和储值流水，导入恢复 0 人；这台电脑现有会员 '+(S.members||[]).length+' 人原样保留，余额积分不动。新电脑导入后会员为空，必须另行导入会员。</span><br>'
     +"图片：备份带 "+_imgN+" 张"+(parsed.missingImages?"，导出时已有 "+parsed.missingImages+" 张缺失没带上，导入后这些图会缺":"")+"<br>"
     +(_ckSt==="ok"?"文件校验：完整性校验通过":"文件校验：这是旧备份，没有校验和，无法确认没被改过")+"</div>"
     +'<p class="muted">确认后覆盖这台电脑现在的其他信息（会员除外）。新电脑导入后会员为空，要在会员模块另行导入。备份不含登录密码，导入后沿用本机现有账号密码；新电脑首次导入后首次登录自设密码。再到打印和设备里逐个测试打印机、电子秤、扫码枪。</p>'
     +'<label class="switch"><input type="checkbox" id="backup-import-nomember"> 我知道这份JSON备份不恢复会员（恢复0人），本机会员保留、新电脑需另行导入会员</label>'
     +(_ckSt==="missing"?'<label class="switch"><input type="checkbox" id="backup-import-nock"> 我知道这份旧备份没法校验完整性，仍要导入</label>':"")
     +(_needPw?'<label class="f"><span>验证本机商户登录密码（防未授权覆盖）</span><input id="backup-import-pw" type="password" placeholder="输入本机商户登录密码" autocomplete="current-password"></label>'
      :'<label class="switch"><input type="checkbox" id="backup-import-confirm"> 我确认用这份备份覆盖本机数据</label>')
     +'<div class="foot"><button class="btn" data-act="close">取消</button>'
     +'<button class="btn pri big" data-act="backup-import-do">确认导入恢复</button></div>')}
   catch(err){toast("备份文件不对，导入失败，选导出过的备份文件")}};
  r2.readAsText(e.target.files[0]);e.target.value=""}
 if(e.target.id==="weigh-kg"){var amt=$("#weighAmt");
  var _wv=Math.max(0,parseFloat(e.target.value)||0);
  if(amt)amt.textContent=money(scaleToJin(_wv)*(parseFloat(amt.getAttribute("data-price"))||0));
  var _sr=$("#scaleRead");if(_sr)_sr.textContent=_wv.toFixed(scaleUnit()==="克"?0:2)+" "+scaleUnit()}
});
var DANGER_ACTS={"bill-void":"退单","bill-reverse":"反结账","bill-refund":"原路退款",
 "clear-table":"清台","fast-clear":"清空快餐购物车","hold-del":"删除挂单",
 "coupon-del":"删除优惠券","promo-del":"删除活动","printer-del":"删除打印机",
 "dish-del":"删除菜品","cat-del":"删除分类","area-del":"删除区域","type-del":"删除桌台类型",
 "role-del":"删除角色"};
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
 var act=el.getAttribute("data-act");
 if(!DANGER_ACTS[act]||el._confirmed)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 window._dangerPending=el;
 showModal("<h2>确认"+DANGER_ACTS[act]+"？</h2>"
  +'<div class="foot"><button class="btn big" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="danger-confirm">确认'+DANGER_ACTS[act]+"</button></div>")},true);
document.addEventListener("keydown",function(e){
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==="Escape"){closeModal();verClose();kbHide();return}
 var typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
 var modalOpen=$("#mask")&&$("#mask").classList.contains("show");
 if(e.key==="/"&&!typing&&!(view==="tools"&&toolSel==="calc")){e.preventDefault();var s=$("#dishSearch");if(s)s.focus();return}
 if(e.ctrlKey&&e.key==="Enter"&&curTable&&!typing&&!modalOpen&&!e.repeat){var b=$('[data-act="send-order"]');if(b)b.click();return}
 if(view==="tools"&&toolSel==="calc"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  var ck={"*":"×","/":"÷","-":"−","+":"+","%":"%",".":".","Enter":"=","=":"=","Backspace":"⌫"}[e.key];
  if(/^[0-9]$/.test(e.key))ck=e.key;
  if(ck){e.preventDefault();calcPress(ck);return}}
 /* 小键盘：结账输实收算找零；点菜 +加菜 -减菜 *数量 Enter确认 /搜索 */
 var npCode=e.code||"",npDigit=/^Numpad[0-9]$/.test(npCode)?npCode.slice(6):null;
 var npKey=npDigit!==null?npDigit:{"NumpadAdd":"+","NumpadSubtract":"-","NumpadMultiply":"*","NumpadDivide":"/","NumpadDecimal":".","NumpadEnter":"Enter"}[npCode];
 if(npKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  var coRec=document.getElementById("co-received");
  if(modalOpen&&coRec){
   if(npKey==="Enter"){e.preventDefault();var cb2=document.getElementById("co-confirm-btn");if(cb2)cb2.click();return}
   if(/^[0-9.]$/.test(npKey)){
    e.preventDefault();coRec.focus();
     if(!(npKey==="."&&coRec.value.indexOf(".")>=0))
      coRec.value=((coRec.value==="0"||(typeof co!=="undefined"&&co&&!co._receivedManual))&&npKey!=="."?"":coRec.value)+npKey;
    coRec.dispatchEvent(new Event("input",{bubbles:true}));return}
   if(npKey==="+"||npKey==="-"){
    e.preventDefault();var cur=parseFloat(coRec.value)||0;
    coRec.value=Math.max(0,cur+(npKey==="+"?100:-100));
    coRec.dispatchEvent(new Event("input",{bubbles:true}));return}}
  if(!typing&&!modalOpen){
   if(npKey==="/"){e.preventDefault();var ds=$("#dishSearch");if(ds){ds.focus();ds.select()}return}
   var qtyBtns=$$('[data-act="qty"]');
   var lastPlus=qtyBtns.filter(function(b){return b.getAttribute("data-d")==="1"}).pop();
   var lastMinus=qtyBtns.filter(function(b){return b.getAttribute("data-d")==="-1"}).pop();
   if(/^[0-9]$/.test(npKey)){window._npBuf=((window._npBuf||"")+npKey).slice(-3);
    toast("数量 "+window._npBuf+"，按 * 设为最后一道菜数量，Enter 送单");return}
   if(npKey==="+"&&lastPlus){e.preventDefault();window._npBuf="";lastPlus.click();return}
   if(npKey==="-"&&lastMinus){e.preventDefault();window._npBuf="";lastMinus.click();return}
   if(npKey==="*"&&lastPlus){e.preventDefault();
    var want=parseInt(window._npBuf||"0",10);window._npBuf="";
    if(want>0){var curQ=parseInt(lastPlus.parentElement.querySelector("b").textContent,10)||1;
     var diff=want-curQ,btn=diff>0?lastPlus:lastMinus;
     for(var qi=0;qi<Math.abs(diff)&&qi<99;qi++)btn.click();
     toast("最后一道菜数量已设为 "+want)}return}
   if(npKey==="Enter"){var sb=$('[data-act="send-order"]');
    if(sb){e.preventDefault();window._npBuf="";sb.click();return}}}}
 /* 快捷键同行全套：F1帮助 F2桌台 F3点餐 F4结账 F5等位 F6预订 F7会员 F8交班 F9计算器 F10锁屏 */
 if(/^F([1-9]|10)$/.test(e.key)&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  e.preventDefault();if(e.repeat||modalOpen)return;
  if(storeLocked()){toast(lockedMsg());return}
  if(e.key==="F1"){
   showModal("<h2>快捷键帮助</h2><div style=\"line-height:2;font-size:15px;max-height:62vh;overflow:auto\">"
    +"<b>功能键</b><br>F1 帮助 · F2 桌台 · F3 点餐 · F4 结账 · F5 等位 · F6 预订 · F7 会员 · F8 交班 · F9 计算器 · F10 锁屏<br>"
    +"<b>营业点菜</b><br>Ctrl+O 开台 · Ctrl+Shift+T 转台 · Ctrl+Shift+M 合台 · Ctrl+S 挂单 · Ctrl+N 临时菜<br>"
    +"Ctrl+R 退菜 · Ctrl+G 赠菜 · Ctrl+U 催菜 · Ctrl+J 叫起 · Ctrl+Shift+H 缓上<br>"
    +"Ctrl+Q 改数量 · Ctrl+Shift+J 改价 · Ctrl+Shift+D 单品折扣 · Ctrl+P 打印预结单 · Ctrl+Shift+S 沽清<br>"
    +"<b>结账</b><br>1现金 2微信 3支付宝 4刷卡 5会员余额 6挂账 7免单 · Enter确认收款 · Esc关闭 · 小键盘输实收<br>"
    +"Ctrl+D 整单折扣 · Ctrl+0 抹零 · Ctrl+Shift+F 服务费 · Ctrl+Shift+I 发票 · Ctrl+Shift+V 验券 · Ctrl+K 开钱箱<br>"
    +"<b>账单会员报表</b><br>Ctrl+B 查账单 · Ctrl+Shift+P 补打 · Ctrl+Shift+R 退单 · Ctrl+Shift+X 退单 · Ctrl+Shift+Z 反结账<br>"
    +"Ctrl+Shift+C 储值 · Ctrl+Shift+A 开卡 · Ctrl+E 报表导出<br>"
    +"<b>小键盘点菜</b><br>数字输数量 · *设数量 · +加菜 · -减菜 · Enter送单 · /搜菜 · Ctrl+Enter下单到后厨</div>"
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>',true);
   return}
  if(e.key==="F2"){view="biz";curTable=null;render();return}
  if(e.key==="F3"){
   view="biz";render();
   if(!curTable)toast("先选一张桌台点餐");return}
  if(e.key==="F4"){
   var cob=$('[data-act="checkout"]')||$('[data-act="fast-checkout"]');
   if(cob)cob.click();else toast("先选桌台点菜，再按 F4 结账");return}
  if(e.key==="F8"){handoverModal();return}
  if(e.key==="F9"){view="tools";toolSel="calc";curTable=null;render();return}
  if(e.key==="F10"){
   if(typeof secEnsure==="function"&&secEnsure().pinHash)secLockScreen();
   else toast("先在安全防护里设置锁屏密码，再按 F10 锁屏");return}
  var fmap={F5:"call",F6:"reserve",F7:"members"};
  if(fmap[e.key]){
   if(bizVersion()==="dine"&&fmap[e.key]==="call"){toast("快餐版未开启");return}
   view=fmap[e.key];curTable=null;render();return}}
 /* Ctrl组合全场景 */
 if(e.ctrlKey&&!e.altKey&&!e.metaKey&&(/^[a-z0-9]$/i.test(e.key))){
  var ck=e.key.toLowerCase(),sh=e.shiftKey;
  var known=sh?/^[tmhdfvirxczaspj]$/.test(ck):/^[nrgpsoubkqje0d]$/.test(ck);
  if(known){
   e.preventDefault();if(e.repeat)return;
   if(storeLocked()){toast(lockedMsg());return}
   var inCo=modalOpen&&document.getElementById("co-received");
   var clickAct=function(act,last){var bs=$$('[data-act="'+act+'"]');
    if(!bs.length&&["return-dish","gift","item-call","item-slow","item-qty","item-price","item-disc"].indexOf(act)>=0){
     var cartNames=$$('[data-act="cart-toggle"]');
     if(cartNames.length){(last?cartNames[cartNames.length-1]:cartNames[0]).click();
      bs=$$('[data-act="'+act+'"]')}}
    if(!bs.length)return false;(last?bs[bs.length-1]:bs[0]).click();return true};
   var focusCo=function(id,msg){
    if(inCo){var el=document.getElementById(id);
     if(el){el.focus();if(el.select)el.select();return true}
     toast(msg);return true}
    if(modalOpen)return false;
    var cob2=$('[data-act="checkout"]')||$('[data-act="fast-checkout"]');
    if(cob2){cob2.click();setTimeout(function(){
      var el2=document.getElementById(id);
      if(el2){el2.focus();if(el2.select)el2.select()}else toast(msg)},120);
     return true}
    toast("先选桌台点菜开结账，再用这个快捷键");return true};
   if(!sh&&ck==="n"){if(modalOpen)return;
    if(!clickAct("temp-dish")&&!clickAct("temp-dish-fast"))
     toast("点菜界面按 Ctrl+N 加临时菜");return}
   if(!sh&&(ck==="r"||ck==="g")){if(modalOpen)return;
    if(!clickAct(ck==="r"?"return-dish":"gift",true))
     toast(ck==="r"?"订单里没有可退的菜":"订单里没有可赠的菜");return}
   if(!sh&&ck==="p"){if(modalOpen)return;
    if(!clickAct("print-bill"))toast("点菜界面按 Ctrl+P 打印预结单");return}
   if(!sh&&ck==="s"){if(modalOpen)return;
    if(!clickAct("hold-table")&&!clickAct("fast-hold"))
     toast("点菜界面按 Ctrl+S 挂单");return}
   if(!sh&&ck==="o"){if(modalOpen)return;
    view="biz";curTable=null;render();
    var free=S.tables.filter(function(x){return x.status==="free"})[0];
    if(free){var card=$('[data-act="table"][data-id="'+free.id+'"]');
     if(card)card.click();else toast("点一张空闲桌开台")}
    else toast("没有空闲桌台");return}
   if(sh&&(ck==="t"||ck==="m")){if(modalOpen)return;
    if(!clickAct("move-table"))
     toast("先进入营业桌点菜，再按 Ctrl+Shift+"+(ck==="t"?"T 转台":"M 合台（选营业桌并台）"));
    return}
   if(!sh&&ck==="u"){if(modalOpen)return;
    if(!clickAct("urge"))toast("点菜界面按 Ctrl+U 催菜");return}
   if(!sh&&ck==="j"){if(modalOpen)return;
    if(!clickAct("item-call",true))toast("订单里没有可叫起的菜");return}
   if(sh&&ck==="h"){if(modalOpen)return;
    if(!clickAct("item-slow",true))toast("订单里没有可缓上的菜");return}
   if(!sh&&ck==="q"){if(modalOpen)return;
    if(!clickAct("item-qty",true))toast("订单里没有菜可改数量");return}
   if(sh&&ck==="j"){if(modalOpen)return;
    if(!clickAct("item-price",true))toast("订单里没有菜可改价");return}
   if(sh&&ck==="d"){if(modalOpen)return;
    if(!clickAct("item-disc",true))toast("订单里没有菜可单品折扣");return}
   if(!sh&&ck==="d"){focusCo("co-disc","结账界面填折扣（%）");return}
   if(!sh&&ck==="0"){
    if(inCo){var rm=document.getElementById("co-round-mode");
     if(rm){var modes=["biz","none","floorYuan","floorJiao","roundJiao"];
      rm.value=modes[(modes.indexOf(rm.value)+1)%modes.length];
      rm.dispatchEvent(new Event("change",{bubbles:true}));
      toast("抹零方式："+rm.options[rm.selectedIndex].text)}return}
    focusCo("co-round-mode","结账界面选抹零方式");return}
   if(sh&&ck==="f"){focusCo("co-service-pct","结账界面填服务费（%）");return}
   if(sh&&ck==="i"){
    if(inCo){var iv=document.getElementById("co-invoice-on");
     if(iv){iv.checked=!iv.checked;
      iv.dispatchEvent(new Event("change",{bubbles:true}));
      if(iv.checked){var it2=document.getElementById("co-invoice-title");
       if(it2)it2.focus()}
      toast(iv.checked?"已开具发票，填抬头":"已取消发票")}
     else toast("发票未开启，在结账参数里打开");return}
    focusCo("co-invoice-title","结账界面开发票");return}
   if(sh&&ck==="v"){
    if(inCo){var cp=document.getElementById("co-coupon");
     if(cp&&cp.value.trim())clickAct("verify-coupon");
     else if(cp){cp.focus();toast("输入券码后再按 Ctrl+Shift+V 验券")}
     else toast("结账界面验券");return}
    if(modalOpen)return;
    if(!clickAct("verify-coupon2"))toast("结账界面按 Ctrl+Shift+V 验券");return}
   if(!sh&&ck==="k"){
    if(clickAct("drawer-open"))return;
    if(typeof openCashDrawer==="function"){openCashDrawer();return}
    toast("钱箱未接通，在设备设置里配置");return}
   if(!sh&&ck==="b"){if(modalOpen)return;
    view="bills";curTable=null;render();return}
   if(sh&&ck==="p"){if(modalOpen)return;
    if(clickAct("print-retry")||clickAct("bill-reprint"))return;
    view="printers";curTable=null;render();
    toast("打印记录里点补打");return}
   if(sh&&(ck==="r"||ck==="x"||ck==="z")){if(modalOpen)return;
    var act2=ck==="z"?"bill-reverse":"bill-void";
    if(clickAct(act2))return;
    view="bills";curTable=null;render();
    toast(ck==="z"?"账单里点反结账":"账单里点退单");return}
   if(sh&&ck==="c"){if(modalOpen)return;
    if(clickAct("member-recharge"))return;
    view="members";curTable=null;render();
    toast("会员列表里点储值");return}
   if(sh&&ck==="a"){if(modalOpen)return;
    var mbn=document.getElementById("mb-name");
    if(!mbn){view="members";curTable=null;render();
     mbn=document.getElementById("mb-name")}
    if(mbn){mbn.scrollIntoView({block:"center"});mbn.focus();
     toast("填姓名手机号开卡")}
    else toast("会员页开卡");return}
   if(sh&&ck==="s"){if(modalOpen)return;
    if(clickAct("batch-soldout"))return;
    view="store";curTable=null;render();
    toast("菜品设置里批量沽清/恢复");return}
   if(!sh&&ck==="e"){if(modalOpen)return;
    if(clickAct("rep-export")||clickAct("export-csv"))return;
    view="reports";curTable=null;render();
    toast("报表里点导出 CSV");return}
  }}
 /* 结账界面：主键盘1现金2微信3支付宝4刷卡5会员余额6挂账7免单，Enter确认，Esc关闭(上)，小键盘输实收 */
 if(modalOpen&&document.getElementById("co-received")){
  var ae=document.activeElement;
  var inOther=ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&ae.id!=="co-received";
  if(e.key==="Enter"&&!inOther&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();var ccb=document.getElementById("co-confirm-btn");
   if(ccb)ccb.click();return}
  var dm=/^Digit([1-7])$/.exec(e.code||"");
  if(dm&&!inOther&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   e.preventDefault();
   var payMap={"1":"现金","2":"微信","3":"支付宝","4":"刷卡","6":"挂账","7":"免单"};
   if(dm[1]==="5"){
    var ub=document.getElementById("co-use-balance");
    if(ub){ub.checked=!ub.checked;
     ub.dispatchEvent(new Event("change",{bubbles:true}));
     toast(ub.checked?"已用会员余额抵扣":"已取消会员余额抵扣")}
    return}
   var pb=$$('#co-pays [data-act="pay-method"]').filter(function(b){
     return b.getAttribute("data-p")===payMap[dm[1]]})[0];
   if(pb)pb.click();else toast(payMap[dm[1]]+"未开启，在结账参数里打开");
   return}}
});
/* 帧率检测：跑不动自动降特效，保最低配置不卡顿 */
setTimeout(function(){
 if(document.hidden||!window.requestAnimationFrame)return;
 var frames=0,start=performance.now();
 function probeFps(now){
  frames++;
  if(now-start<1200){requestAnimationFrame(probeFps);return}
  if(frames<30&&S.theme.perfMode!=="full"){
   window._fpsLow=true;applyTheme();
   log("流畅模式","检测到帧率低，已自动关动态毛玻璃降特效");save()}}
 requestAnimationFrame(probeFps)},1800);
window.addEventListener("hashchange",function(){
 if(location.hash==="#join"){view="join";render()}
 else if(location.hash==="#apply"&&view!=="apply"){view="apply";applyDoneId="";render()}});
/* 磁贴拖动移动组合排列：模块磁贴 + 快捷按键磁贴 */
var _dragTile=null,_dragBtn=false;
function dragCard(e){return e.target.closest&&e.target.closest("[data-tile],[data-btile],[data-decor-comp]")}
document.addEventListener("dragstart",function(e){
 if(storeLocked()){e.preventDefault();return}
 var card=dragCard(e);
 if(!card)return;
 _dragBtn=card.hasAttribute("data-btile");
 _dragTile=card.hasAttribute("data-decor-comp")
  ?"decor:"+card.getAttribute("data-decor-comp")
  :_dragBtn?card.getAttribute("data-btile"):card.getAttribute("data-tile");
 card.classList.add("dragging");
 try{e.dataTransfer.effectAllowed="move";
  e.dataTransfer.setData("text/plain",_dragTile)}catch(err){}});
document.addEventListener("dragover",function(e){
 if(!_dragTile)return;
 var card=dragCard(e);
 if(!card)return;
 if(String(_dragTile).indexOf("decor:")===0){
  if(!card.hasAttribute("data-decor-comp"))return}
 else if(card.hasAttribute("data-btile")!==_dragBtn
  ||card.hasAttribute("data-decor-comp"))return;
 e.preventDefault();
  $$("[data-tile],[data-btile],[data-decor-comp]").forEach(function(c){
  var k=c.hasAttribute("data-decor-comp")?"decor:"+c.getAttribute("data-decor-comp")
   :c.hasAttribute("data-btile")?c.getAttribute("data-btile"):c.getAttribute("data-tile");
  c.classList.toggle("drag-over",c===card&&k!==_dragTile)});
 if(String(_dragTile).indexOf("decor:")===0&&view==="miniapp"){
  var _ord=decorCurComps(ensureMiniDecor()).slice();
  var _from=_ord.findIndex(function(c){return c.id===String(_dragTile).slice(6)});
  var _to=_ord.findIndex(function(c){return c.id===card.getAttribute("data-decor-comp")});
  if(_from>=0&&_to>=0&&_from!==_to){
   var _mv2=_ord.splice(_from,1)[0];_ord.splice(_to,0,_mv2);
   window._miniLiveComps=_ord;miniPhoneRefresh()}}});
document.addEventListener("drop",function(e){
 if(!_dragTile)return;
 var card=dragCard(e);
 if(!card)return;
 if(String(_dragTile).indexOf("decor:")===0){
  if(!card.hasAttribute("data-decor-comp"))return;
  e.preventDefault();
  readMiniDecor();
  var dord=decorCurComps(ensureMiniDecor());
  var dfrom=dord.findIndex(function(c){return c.id===String(_dragTile).slice(6)});
  var dto=dord.findIndex(function(c){return c.id===card.getAttribute("data-decor-comp")});
  if(dfrom>=0&&dto>=0&&dfrom!==dto){
   var _mv3=dord.splice(dfrom,1)[0];dord.splice(dto,0,_mv3);save();
   scheduleMiniAutoPublish()}
  window._miniLiveComps=null;_dragTile=null;render();return}
 if(card.hasAttribute("data-btile")!==_dragBtn
  ||card.hasAttribute("data-decor-comp"))return;
 e.preventDefault();
 var target=_dragBtn?card.getAttribute("data-btile"):card.getAttribute("data-tile");
 var layout=_dragBtn?S.buttonLayout:S.moduleLayout;
 if(target!==_dragTile&&layout){
  var ord=layout.order;
  var from=ord.indexOf(_dragTile),to=ord.indexOf(target);
  if(from>=0&&to>=0){ord.splice(from,1);ord.splice(to,0,_dragTile);save()}}
 _dragTile=null;render()});
document.addEventListener("dragend",function(){
 _dragTile=null;window._miniLiveComps=null;
 if(view==="miniapp")miniPhoneRefresh();
 $$("[data-tile],[data-btile],[data-decor-comp]").forEach(function(c){
  c.classList.remove("dragging","drag-over")})});
/* 自动日结定时检查 + 桌台计时动态刷新（动态关了不刷，省电） */
ensureDayClose();
setInterval(checkAutoDayClose,30000);
setInterval(checkBackupMailSchedule,60000);
setTimeout(checkBackupMailSchedule,5000);
setInterval(checkCleanupSchedule,3600000);
setTimeout(checkCleanupSchedule,6000);
setTimeout(checkAutoDayClose,1500);
setInterval(function(){
 if(S.theme.dynFx===false||document.hidden)return;
 if(view!=="biz"||curTable)return;
 $$(".tbl-time[data-opened]").forEach(function(el){
  el.textContent="已用 "+elapsedText(el.getAttribute("data-opened"))})},30000);
/* 预订到提醒时段（提前 2 小时）自动刷新桌台：空闲桌亮起预订提醒，不用手动刷新；
   已开台的桌不带预订灵动岛，来人了就取消 */
var _reserveDueSig=null;
setInterval(function(){
 if(document.hidden)return;
 var sig=resOfDay(localToday()).filter(reserveDue)
  .map(function(r){return r.id}).join(",");
 if(_reserveDueSig===null){_reserveDueSig=sig;return}
 if(sig===_reserveDueSig)return;
 if($("#mask").classList.contains("show"))return;
 _reserveDueSig=sig;
 if(view==="biz"&&!curTable)render()},30000);
/* ================= 通讯中心：连锁店群聊私聊 / 头衔资料 / 分组建群 / 管理员 /
   集团消息 / 任务 / 已读未读 / @人 / 公告置顶 / 文件 / 考勤 / 审批 / 排班 /
   紧急呼叫 / 语音视频通话 ================= */
var cxTab="chat",cxConv="",cxQ="",cxMemMedia={},cxCall=null,cxRec=null;
var CX_COLORS=["#a97c3f","#8a5a2b","#5b7553","#3f5f7a","#7a4a63","#9a4a2f","#4a6b6b","#6b5b95"];
function cxStores(){return (S.storeAccounts||[]).map(function(x){return x.storeName})}
function cxSeedPeople(){
 var gname=(S.groups&&S.groups[0]&&S.groups[0].name)||"餐饮集团";
 var people=[{id:"me",name:"罗夏",nick:"罗夏",store:gname+"总部",dept:"集团总部",title:"集团总经理",
   phone:"",sign:"集团大小事，群里说。",avatar:"",color:"#141519",online:true,admin:true}];
 var roles=[["店长","门店管理"],["前厅主管","前厅"],["后厨主管","后厨"],["收银员","前厅"],["服务员","前厅"],["厨师","后厨"]];
 var names=[["李建国","王小梅","张大厨","刘芳","陈强","赵磊"],["周敏","吴刚","郑师傅","孙丽","钱进","冯雪"],["何勇","褚兰","卫东","蒋欣","沈括","韩梅"]];
 var signs=["把服务做到客人心里","出品稳定是底线","有事直接@我","今日事今日毕","微笑服务每一天","后厨卫生第一"];
 cxStores().forEach(function(st,si){
  roles.forEach(function(r,ri){
   people.push({id:"p"+si+"_"+ri,name:(names[si]&&names[si][ri])||("员工"+(si+1)+"-"+(ri+1)),
    nick:"",store:st,dept:r[1],title:r[0],phone:"13"+(si+8)+"0000"+(1000+si*100+ri*7),
    sign:signs[ri],avatar:"",color:CX_COLORS[(si*3+ri)%CX_COLORS.length],
    online:ri<4,admin:ri===0})})});
 people.push({id:"hq1",name:"王总",nick:"王总",store:gname+"总部",dept:"集团总部",title:"运营总监",
  phone:"13800002222",sign:"盯数据，抓执行。",avatar:"",color:"#8a5a2b",online:true,admin:true});
 people.push({id:"hq2",name:"林财务",nick:"小林",store:gname+"总部",dept:"财务部",title:"财务主管",
  phone:"13900005555",sign:"对账找我，月底别拖。",avatar:"",color:"#3f5f7a",online:true,admin:false});
 people.push({id:"hq3",name:"高采购",nick:"老高",store:gname+"总部",dept:"供应链部",title:"采购经理",
  phone:"13700006666",sign:"中央厨房配送我负责。",avatar:"",color:"#5b7553",online:false,admin:false});
 return people}
function cxEnsure(){
 if(S.comm&&S.comm.people&&S.comm.people.length){cxSyncGroups();return S.comm}
 if(S._demoClearedV1||S.afterFullReset||S.formalBiz){
  var _ln="罗夏";try{_ln=loginPersonName()||_ln}catch(e){}
  S.comm={people:[{id:"me",name:_ln,nick:_ln,store:"",dept:"",
    title:currentRoleName(),phone:"",sign:"",avatar:"",color:"#141519",
    online:true,admin:true}],
   groups:[{id:"gall",name:"集团全员群",kind:"all",members:["me"],
    owner:"me",admins:[],notice:"",pinned:""}],
   msgs:{},contactGroups:[],tasks:[],attend:[],approvals:[],shifts:[]};
  return S.comm}
 var people=cxSeedPeople(),all=people.map(function(p){return p.id});
 var stores=cxStores();
 var groups=[{id:"gall",name:"集团全员群",kind:"all",members:all.slice(),owner:"me",admins:["hq1"],
   notice:"集团消息在此发布，各店店长收到后回复已读。",pinned:""}];
 stores.forEach(function(st,si){
  groups.push({id:"gst"+si,name:st+"工作群",kind:"store",
   members:people.filter(function(p){return p.store===st||p.id==="me"}).map(function(p){return p.id}),
   owner:"p"+si+"_0",admins:["me"],notice:"交接班、订货、客诉都在群里留痕。",pinned:""})});
 groups.push({id:"gmgr",name:"店长群",kind:"group",
  members:["me","hq1","hq2"].concat(stores.map(function(s,si){return "p"+si+"_0"})),
  owner:"me",admins:["hq1"],notice:"每日营业数据 22:30 前报到群里。",pinned:""});
 groups.push({id:"gchef",name:"后厨交流群",kind:"group",
  members:["me","hq3"].concat(stores.reduce(function(a,s,si){return a.concat(["p"+si+"_2","p"+si+"_5"])},[])),
  owner:"hq3",admins:["me"],notice:"新菜试做、出品标准、损耗控制。",pinned:""});
 var t0=localToday();
 var msgs={};
 msgs["g:gall"]=[
  {id:uid("m"),from:"hq1",kind:"notice",title:"集团通知",text:"本周五 15:00 集团经营会，各店店长带上周营业数据和下周排班参加，地点总部会议室。收到请回复。",
   t:t0+" 09:02",readBy:all.slice(0,9),at:[]},
  {id:uid("m"),from:"p0_0",kind:"text",text:"总店收到，周五准时到。",t:t0+" 09:05",readBy:["me","hq1"],at:[]},
  {id:uid("m"),from:"p1_0",kind:"text",text:"二店收到，排班表今晚发群里。",t:t0+" 09:07",readBy:["hq1"],at:[]}];
 msgs["g:gmgr"]=[
  {id:uid("m"),from:"hq2",kind:"text",text:"@罗夏 本月各店对账单已发到财务对账里，麻烦确认一下供应商付款排期。",
   t:t0+" 10:12",readBy:["hq1"],at:["me"]},
  {id:uid("m"),from:"p0_0",kind:"text",text:"总店昨日营业额已报，挂账两单今天结清。",t:t0+" 10:20",readBy:[],at:[]}];
 if(stores.length)msgs["p:p0_0"]=[
  {id:uid("m"),from:"p0_0",kind:"text",text:"罗总，今天中午包间全满，晚上还有两桌预订，人手够用。",t:t0+" 11:30",readBy:[],at:[]}];
 msgs["p:hq3"]=[
  {id:uid("m"),from:"hq3",kind:"text",text:"中央厨房明天的配送单排好了，冷链车 6:30 发车，先总店后二店。",t:t0+" 08:40",readBy:["me"],at:[]}];
 S.comm={people:people,groups:groups,msgs:msgs,
  contactGroups:[{id:"cg1",name:"店长组",members:stores.map(function(s,si){return "p"+si+"_0"})},
   {id:"cg2",name:"后厨组",members:stores.reduce(function(a,s,si){return a.concat(["p"+si+"_2","p"+si+"_5"])},[])},
   {id:"cg3",name:"财务与采购",members:["hq2","hq3"]}],
  tasks:[
   {id:uid("tk"),title:"各店上报本周库存盘点",desc:"盘点表拍照发到店长群，损耗超 3% 的单独说明原因。",
    from:"me",to:stores.map(function(s,si){return "p"+si+"_0"}),due:t0+" 22:00",status:"待完成",doneBy:[],t:t0+" 09:10"},
   {id:uid("tk"),title:"二店空调检修",desc:"大厅 2 号空调制冷弱，联系维修并把报价发群里审批。",
    from:"hq1",to:stores.length>1?["p1_0"]:["hq1"],due:t0+" 18:00",status:"待完成",doneBy:[],t:t0+" 09:30"},
   {id:uid("tk"),title:"新菜试吃反馈汇总",desc:"汇总各店对新菜的试吃意见，周五经营会汇报。",
    from:"me",to:["hq1"],due:t0+" 20:00",status:"已完成",doneBy:["hq1"],t:t0+" 08:00"}],
  attend:people.filter(function(p){return p.online&&p.id!=="me"}).slice(0,10).map(function(p,i){
   return {id:uid("at"),personId:p.id,date:t0,in:"0"+(8+(i%2))+":"+(i%2?"32":"05"),out:"",store:p.store}}),
  approvals:[
   {id:uid("ap"),personId:stores.length?"p0_4":"hq2",type:"请假",from:t0,to:t0,days:1,reason:"家里有事，请假一天，已和同事换班。",
    status:"待审批",approver:"",reply:"",t:t0+" 08:15"},
   {id:uid("ap"),personId:stores.length>1?"p1_1":"hq3",type:"加班",from:t0,to:t0,days:0,reason:"周末客流大，申请加班 3 小时。",
    status:"待审批",approver:"",reply:"",t:t0+" 09:44"},
   {id:uid("ap"),personId:stores.length?"p0_3":"hq2",type:"调班",from:t0,to:t0,days:0,reason:"和同事调换晚班。",
    status:"已通过",approver:"me",reply:"同意，注意交接。",t:t0+" 07:50"}],
  shifts:[]};
 stores.forEach(function(st,si){
  [["p"+si+"_0","早班 09:00-17:00"],["p"+si+"_1","晚班 15:00-23:00"],
   ["p"+si+"_2","早班 08:00-16:00"],["p"+si+"_3","晚班 16:00-23:30"],
   ["p"+si+"_4","中班 11:00-20:00"],["p"+si+"_5","早班 08:30-16:30"]].forEach(function(x){
   S.comm.shifts.push({id:uid("sh"),date:t0,store:st,personId:x[0],shift:x[1]})})});
 save();return S.comm}
function cxMe(){var c=cxEnsure();return c.people.filter(function(p){return p.id==="me"})[0]||c.people[0]}
function cxPerson(id){return cxEnsure().people.filter(function(p){return p.id===id})[0]||{id:id,name:"已离职",store:"",title:"",color:"#999",online:false}}
function cxGroup(id){return cxEnsure().groups.filter(function(g){return g.id===id})[0]}
function cxAva(p,cls){p=typeof p==="string"?cxPerson(p):p;
 return '<span class="cx-ava '+(cls||"")+'" style="background:'+(/^#[0-9a-f]{3,8}$/i.test(p.color||"")?p.color:"#a97c3f")+'">'
  +(cxSafeUrl(p.avatar,"img")?'<img src="'+esc(cxSafeUrl(p.avatar,"img"))+'" alt="">':esc((p.name||"?").slice(0,1)))
  +(cls==="lg"?"":'<span class="'+(p.online?"cx-on":"cx-off")+'"></span>')+"</span>"}
function cxTag(p){return '<span class="cx-title-tag">'+esc(p.store||"")+(p.title?" · "+esc(p.title):"")+"</span>"
 +(p.admin?' <span class="cx-title-tag admin">管理员</span>':"")}
function cxConvList(){
 var c=cxEnsure(),list=[];
 c.groups.forEach(function(g){list.push({id:"g:"+g.id,name:g.name,group:g})});
 c.people.forEach(function(p){if(p.id!=="me"&&(c.msgs["p:"+p.id]||[]).length)
  list.push({id:"p:"+p.id,name:p.name,person:p})});
 list.forEach(function(x){var ms=c.msgs[x.id]||[];x.last=ms[ms.length-1];
  x.unread=ms.filter(function(m){return m.from!=="me"&&(m.readBy||[]).indexOf("me")<0}).length;
  x.atMe=ms.some(function(m){return (m.at||[]).indexOf("me")>=0&&(m.readBy||[]).indexOf("me")<0})});
 list.sort(function(a,b){return String(b.last?b.last.t:"").localeCompare(String(a.last?a.last.t:""))});
 return list}
function cxUnreadTotal(){return cxConvList().reduce(function(n,x){return n+x.unread},0)}
function cxLastText(m){if(!m)return "暂无消息";
 if(m.kind==="img")return "[图片]";if(m.kind==="video")return "[视频]";
 if(m.kind==="file")return "[文件] "+(m.name||"");if(m.kind==="voice")return "[语音] "+(m.dur||0)+"秒";
 if(m.kind==="notice")return "[集团消息] "+(m.title||"");
 if(m.kind==="urgent")return "[紧急通知] "+(m.title||"");
 if(m.kind==="task")return "[任务] "+(m.title||"");
 return m.text||""}
function cxMarkRead(conv){var c=cxEnsure();
 (c.msgs[conv]||[]).forEach(function(m){if(m.from!=="me"){m.readBy=m.readBy||[];
  if(m.readBy.indexOf("me")<0)m.readBy.push("me")}});
 save()}
/*auditD-cx*/function cxSafeUrl(u,kind){u=String(u==null?"":u).trim();
 if(["img","video","voice","file"].indexOf(kind)<0)return "";
 if(!u||/[\u0000-\u0020\u007f"'<>\\]/.test(u))return "";
 if(/^https?:\/\/[^\s"'<>]+$/i.test(u))return u;
 if(/^blob:[^\s"'<>]+$/i.test(u))return u;
 if(kind==="img")return /^data:image\/(png|jpe?g|gif|webp|bmp);base64,[A-Za-z0-9+/=]+$/i.test(u)?u:"";
 if(kind==="video")return /^data:video\/[a-z0-9.+-]+(;[^,]*)?;base64,[A-Za-z0-9+/=]+$/i.test(u)?u:"";
 if(kind==="voice")return /^data:audio\/[a-z0-9.+-]+(;[^,]*)?;base64,[A-Za-z0-9+/=]+$/i.test(u)?u:"";
 if(kind==="file"){if(/^data:(text\/html|image\/svg\+xml|application\/xhtml|text\/javascript|application\/javascript)/i.test(u))return "";
  return /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+)?(;[^,]*)?,/i.test(u)?u:""}
 return ""}
function cxPushMsg(conv,msg){var c=cxEnsure();
 msg.id=msg.id||uid("m");msg.t=localToday()+" "+nowT();msg.readBy=msg.readBy||[];msg.at=msg.at||[];
 if(msg.url!==undefined)msg.url=cxSafeUrl(msg.url,msg.kind);
 if(!c.msgs[conv])c.msgs[conv]=[];
 c.msgs[conv].push(msg);save();return msg}
function cxSimulate(conv,msg){
 return; /* 通讯未接通：不伪造已读和自动回复 */}
function cxRefreshMsgs(){var box=$("#cxMsgs");if(!box)return;
 box.innerHTML=cxMsgsHtml(cxConv);box.scrollTop=box.scrollHeight;
 var hd=$("#cxConvList");if(hd)hd.innerHTML=cxConvListHtml()}
function cxTabsHtml(){
 var un=cxUnreadTotal(),c=cxEnsure();
 var pendAp=c.approvals.filter(function(a){return a.status==="待审批"}).length;
 var myTasks=c.tasks.filter(function(t){return t.status==="待完成"
  &&t.to.indexOf("me")>=0&&t.doneBy.indexOf("me")<0}).length;
 var tabs=[["chat","消息",un],["support","在线客服",0],["contacts","联系人",0],["group","集团通讯",0],
  ["tasks","任务",myTasks],["attend","考勤打卡",0],["approve","审批",pendAp],
  ["shift","排班",0],["me","我的资料",0]];
 return '<div class="cx-tabs">'+tabs.map(function(t){
  return '<button class="'+(cxTab===t[0]?"on":"")+'" data-cact="tab" data-v="'+t[0]+'">'
   +t[1]+(t[2]?'<span class="cx-dot">'+t[2]+"</span>":"")+"</button>"}).join("")+"</div>"}
/* 通讯中心：员工自动进本店群+集团群；集团消息弹窗/红点/未读已读/补收 */
function cxSyncGroups(){
 var c=S.comm;if(!c||!c.people)return;
 var changed=false;
 var gall=c.groups.filter(function(g){return g.id==="gall"})[0];
 if(!gall){gall={id:"gall",name:"集团全员群",kind:"all",members:[],
   owner:"me",admins:[],notice:"集团消息在此发布，各店收到后回复已读。",pinned:""};
  c.groups.unshift(gall);changed=true}
 c.people.forEach(function(p){
  if(gall.members.indexOf(p.id)<0){gall.members.push(p.id);changed=true}
  if(p.store&&p.id!=="me"){
   var sg=c.groups.filter(function(g){
    return g.kind==="store"&&g.name===p.store+"工作群"})[0];
   if(!sg){sg={id:uid("g"),name:p.store+"工作群",kind:"store",
     members:["me"],owner:p.id,admins:["me"],
     notice:"交接班、订货、客诉都在群里留痕。",pinned:""};
    c.groups.push(sg);changed=true}
   if(sg.members.indexOf(p.id)<0){sg.members.push(p.id);changed=true}}});
 if(changed)save();
 return c}
function cxGroupUnread(){
 var c=cxEnsure();
 return (c.msgs["g:gall"]||[]).filter(function(m){
  return (m.kind==="notice"||m.kind==="urgent")&&m.from!=="me"
   &&(m.readBy||[]).indexOf("me")<0})}
var cxPopupShown={};
function cxGroupPopupCheck(){
 var un=cxGroupUnread().filter(function(m){return !cxPopupShown[m.id]});
 if(!un.length)return;
 var m=un[un.length-1];
 cxPopupShown[m.id]=1;
 showModal("<h2>"+(m.kind==="urgent"?"紧急通知":"集团消息")+" · "+esc(m.title||"")+"</h2>"
  +'<p class="muted">'+esc(cxPerson(m.from).name)+" · "+esc(m.t)
  +" · 还有 "+un.length+" 条未读集团消息</p>"
  +'<div style="white-space:pre-wrap;line-height:1.7;font-size:16px">'+esc(m.text||"")+"</div>"
  +'<div class="foot"><button class="btn" data-act="cx-popup-later">稍后再看</button>'
  +'<button class="btn pri big" data-act="cx-popup-read" data-id="'+esc(m.id)+'">已读</button>'
  +'<button class="btn teal big" data-act="cx-popup-go">去通讯中心</button></div>',true)}
function cxCatchUp(){
 /* 补收：离线期间的集团消息重新拉取，未读的弹窗提醒 */
 cxSyncGroups();
 var un=cxGroupUnread();
 cxPopupShown={};
 if(un.length)cxGroupPopupCheck();
 return un.length}
function vChat(){cxEnsure();cxSyncGroups();
 var h='<div class="card" style="border:2px solid #d9930d;margin-bottom:12px">'
  +'<b>未连接</b>'
  +'<span class="muted"> 本机消息 · 通话未接通</span></div>'
  +cxTabsHtml();
 if(cxTab==="support")h+=cxSupportHtml();
 else if(cxTab==="chat")h+=cxChatHtml();
 else if(cxTab==="contacts")h+=cxContactsHtml();
 else if(cxTab==="group")h+=cxGroupAdminHtml();
 else if(cxTab==="tasks")h+=cxTasksHtml();
 else if(cxTab==="attend")h+=cxAttendHtml();
 else if(cxTab==="approve")h+=cxApproveHtml();
 else if(cxTab==="shift")h+=cxShiftHtml();
 else h+=cxProfileHtml();
 return h}
/* 在线客服：商家从通讯中心发起，走云中继真通讯，后台客服接待回复；未云端登录时只存本机。 */
var _supportCursor=0,_supportPulling=false;
function cxSupportPull(){ if(_supportPulling||!cloudToken())return; _supportPulling=true;
 cloudReq("/api/support/messages?since="+_supportCursor,{relay:true}).then(function(d){
  var dsk=cxSupportEnsure(),changed=false;
  (d.messages||[]).forEach(function(m){ _supportCursor=Math.max(_supportCursor,m.seq||0);
   if(m.from==="agent"&&!dsk.msgs.some(function(x){return x.seq===m.seq})){
    dsk.msgs.push({from:"agent",name:m.name||"点食成金客服",text:m.text,t:"",seq:m.seq});changed=true}});
  if(changed){save();render()}
 }).catch(function(){}).then(function(){_supportPulling=false})}
function cxSupportEnsure(){ if(!S.supportDesk)S.supportDesk={msgs:[{from:"agent",name:"点食成金客服",text:"您好，有什么可以帮您？打印机、结账、会员、库存问题都可以问。",t:""}]}; return S.supportDesk; }
function cxSupportHtml(){ var d=cxSupportEnsure();
 var h='<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 6px">在线客服</h3>'
  +'<p class="muted" style="margin:0 0 12px">'+(cloudToken()?"已接通云中继":"未云端登录 · 本机消息")+'</p>'
  +'<div style="min-height:240px;max-height:460px;overflow:auto;border:1px solid var(--line,#ddd);border-radius:12px;padding:12px">'
  +d.msgs.map(function(m){ var mine=m.from==="merchant";
    return '<div style="margin:8px 0;text-align:'+(mine?"right":"left")+'"><span style="display:inline-block;max-width:78%;padding:8px 12px;border-radius:12px;background:'+(mine?"#d9b96f;color:#1a1405":"rgba(127,127,127,.15)")+'"><small>'+esc(m.name)+(m.t?" "+esc(m.t):"")+'</small><br>'+esc(m.text)+'</span></div>';}).join("")
  +'</div>'
  +'<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px">'
  +["打印机打不出单","结账怎么退单","会员储值怎么弄","想开移动端"].map(function(q){
     return '<button class="btn" data-cact="support-quick" data-v="'+q+'">'+q+'</button>';}).join("")
  +'</div>'
  +'<div class="row" style="margin-top:10px;gap:8px"><button class="btn pri" data-act="go" data-v="remote">远程维护</button></div>'
  +'<div class="row" style="margin-top:10px;gap:8px"><input id="cxSupportInput" class="cx-search" style="flex:1" placeholder="输入要问客服的问题">'
  +'<button class="btn pri" data-cact="support-send">发送</button></div></div>';
 return h}
function cxSupportSend(text){ text=(text||"").trim(); if(!text){toast("先输入问题");return}
 var d=cxSupportEnsure(), now=new Date();
 var t=("0"+now.getHours()).slice(-2)+":"+("0"+now.getMinutes()).slice(-2);
 d.msgs.push({from:"merchant",name:(S.store&&S.store.name)||"商家",text:text,t:t});
 save(); render();
 if(!cloudToken()){toast("未云端登录，消息只存本机");return}
 cloudReq("/api/support/messages",{relay:true,method:"POST",body:{text:text,name:(S.store&&S.store.name)||"商家"}})
  .then(function(){toast("已发到总部客服");cxSupportPull()})
  .catch(function(e){toast("发送失败："+String(e&&e.message||e))}); }
function cxConvListHtml(){
 var list=cxConvList();
 if(cxQ)list=list.filter(function(x){return x.name.indexOf(cxQ)>=0
  ||(x.person&&(x.person.title+x.person.store).indexOf(cxQ)>=0)});
 if(!list.length)return '<div class="cx-empty">没有找到会话</div>';
 return list.map(function(x){
  var ava=x.group?'<span class="cx-ava" style="background:var(--ink)">群</span>':cxAva(x.person);
  var sub=x.group?x.group.members.length+" 人 · "+cxLastText(x.last)
   :x.person.store+" · "+x.person.title;
  return '<button class="cx-conv'+(cxConv===x.id?" on":"")+'" data-cact="conv" data-v="'+esc(x.id)+'">'
   +ava+'<span class="cx-cmain"><b>'+esc(x.name)
   +(x.atMe?' <span class="cx-st bad">有人@我</span>':"")+'</b>'
   +'<span class="cx-last">'+esc(sub)+"</span></span>"
   +'<span><span class="cx-time">'+esc(x.last?x.last.t.slice(5):"")+"</span>"
   +(x.unread?'<br><span class="cx-dot">'+x.unread+"</span>":"")+"</span></button>"}).join("")}
function cxChatHtml(){
 if(!cxConv||(cxConv.indexOf("g:")===0&&!cxGroup(cxConv.slice(2))))cxConv="g:gall";
 var h='<div class="cx-wrap"><div class="cx-panel" style="padding:12px">'
  +'<input class="cx-search" id="cxQ" placeholder="搜会话 / 联系人 / 职务" value="'+esc(cxQ)+'">'
  +'<div class="row" style="margin-bottom:8px;flex-wrap:wrap">'
  +'<button class="btn pri" data-cact="new-group">＋ 建群</button>'
  +'<button class="btn" data-cact="broadcast">发布集团消息</button></div>'
  +'<div class="cx-list" id="cxConvList" style="padding:0">'+cxConvListHtml()+"</div></div>";
 h+='<div class="cx-panel cx-chat">'+cxChatPaneHtml()+"</div></div>";
 return h}
function cxConvTitle(){
 if(cxConv.indexOf("g:")===0){var g=cxGroup(cxConv.slice(2));
  return g?{name:g.name,sub:g.members.length+" 人",group:g}:{name:"群聊",sub:""}}
 var p=cxPerson(cxConv.slice(2));
 return {name:p.name,sub:p.store+" · "+p.title+(p.online?" · 在线":" · 离线"),person:p}}
function cxChatPaneHtml(){
 var info=cxConvTitle(),c=cxEnsure(),g=info.group;
 var h='<div class="cx-chat-head">'
  +(g?'<span class="cx-ava" style="background:var(--ink)">群</span>':cxAva(info.person))
  +'<span class="grow"><b>'+esc(info.name)+'</b><br><span class="muted">'+esc(info.sub)+"</span></span>"
  +'<button class="btn" disabled title="未接通">语音通话·未接通</button>'
  +'<button class="btn" disabled title="未接通">视频通话·未接通</button>'
  +'<button class="btn cx-sos" disabled title="未接通">紧急呼叫·未接通</button>'
  +(g?'<button class="btn" data-cact="group-set">群设置</button>'
     :'<button class="btn" data-cact="person-card" data-v="'+esc(info.person.id)+'">资料</button>')
  +"</div>";
 if(g&&g.notice)h+='<div class="cx-pinbar"><b>群公告</b><span class="grow">'+esc(g.notice)+"</span>"
  +'<button class="mini" data-cact="group-set">置顶公告</button></div>';
 if(g&&g.pinned){var pm=(c.msgs[cxConv]||[]).filter(function(m){return m.id===g.pinned})[0];
  if(pm)h+='<div class="cx-pinbar"><b>置顶消息</b><span class="grow">'+esc(cxLastText(pm))+"</span>"
   +'<button class="mini" data-cact="unpin">取消置顶</button></div>'}
 h+='<div class="cx-msgs" id="cxMsgs">'+cxMsgsHtml(cxConv)+"</div>";
 h+='<div class="cx-composer"><div class="cx-tools">'
  +'<label class="btn">图片<input type="file" id="cxFileImg" accept="image/*" style="display:none"></label>'
  +'<label class="btn">视频<input type="file" id="cxFileVideo" accept="video/*" style="display:none"></label>'
  +'<label class="btn">文件<input type="file" id="cxFileDoc" style="display:none"></label>'
  +'<button class="btn" id="cxVoiceBtn" data-cact="voice-msg">点此说话发语音</button>'
  +'<button class="btn" data-cact="speech-text">语音转文字</button>'
  +(g?'<button class="btn" data-cact="at-picker">@人</button>':"")
  +'<button class="btn" data-cact="task-new">发任务</button>'
  +(g&&g.kind==="all"?'<button class="btn" data-cact="broadcast">集团消息</button>':"")
  +'</div><div class="cx-inputrow">'
  +'<textarea id="cxInput" placeholder="打字说话，Enter 发送，Shift+Enter 换行"></textarea>'
  +'<button class="btn pri big" data-cact="send">发送</button></div></div>';
 return h}
function cxMsgBody(m){
 var url=cxSafeUrl(m.url||cxMemMedia[m.id]||"",m.kind);
 if((m.kind==="img"||m.kind==="video"||m.kind==="file")&&!url)
  return '<div class="cx-bubble"><span class="muted">附件不可用（已拦截不安全链接）</span></div>';
 if(m.kind==="img")return '<div class="cx-bubble"><img class="cx-img" src="'+esc(url)+'" alt="图片消息" data-cact="img-view" data-v="'+esc(m.id)+'">'
  +(m.text?'<div style="margin-top:6px">'+esc(m.text)+"</div>":"")+"</div>";
 if(m.kind==="video")return '<div class="cx-bubble"><video src="'+esc(url)+'" controls playsinline></video>'
  +(m.text?'<div style="margin-top:6px">'+esc(m.text)+"</div>":"")+"</div>";
 if(m.kind==="file"){var ext=(m.name||"").split(".").pop().toUpperCase().slice(0,4)||"文件";
  return '<div class="cx-bubble"><a class="cx-file" href="'+esc(url)+'" download="'+esc(m.name||"文件")+'">'
   +'<span class="cx-fic">'+esc(ext)+'</span><span><b>'+esc(m.name||"文件")+"</b><br>"
   +'<span class="muted">'+esc(m.size||"")+" · 点此下载</span></span></a></div>"}
 if(m.kind==="voice")return '<div class="cx-bubble"><button class="btn" data-cact="voice-play" data-v="'+esc(m.id)
  +'">▶ 语音 '+(m.dur||0)+' 秒</button></div>';
 if(m.kind==="notice"||m.kind==="urgent")
  return '<div class="cx-notice'+(m.kind==="urgent"?" cx-urgent":"")+'"><h4>'
   +(m.kind==="urgent"?"紧急通知":"集团消息")+" · "+esc(m.title||"")+"</h4>"
   +'<div style="white-space:pre-wrap;line-height:1.65">'+esc(m.text||"")+"</div></div>";
 if(m.kind==="task")return '<div class="cx-notice"><h4>任务 · '+esc(m.title||"")+"</h4>"
  +'<div style="white-space:pre-wrap;line-height:1.65">'+esc(m.text||"")+"</div>"
  +(m.due?'<div class="muted" style="margin-top:5px">截止：'+esc(m.due)+"</div>":"")+"</div>";
 var txt=esc(m.text||"").replace(/@([^\s@]+)/g,'<span class="cx-at">@$1</span>');
 return '<div class="cx-bubble">'+txt+"</div>"}
function cxMsgsHtml(conv){
 var c=cxEnsure(),ms=c.msgs[conv]||[];
 if(!ms.length)return '<div class="cx-empty">还没有消息，打个招呼吧</div>';
 var g=conv.indexOf("g:")===0?cxGroup(conv.slice(2)):null;
 var total=g?Math.max(1,g.members.length-1):1;
 return ms.map(function(m){
  if(m.kind==="sys")return '<div class="cx-sys">'+esc(m.text)+"</div>";
  var p=cxPerson(m.from),mine=m.from==="me";
  var readN=(m.readBy||[]).filter(function(id){return id!==m.from}).length;
  var readHtml=mine?'<button class="cx-read" data-cact="read-detail" data-v="'+esc(m.id)+'">'
    +(readN>=total?"全部已读":"已读 "+readN+"/"+total+" · 未读 "+Math.max(0,total-readN))+"</button>"
   :'<span class="cx-read">'+esc(m.t.slice(5))+"</span>";
  var roleTag="";
  if(g){if(g.owner===m.from)roleTag=' <span class="cx-title-tag owner">群主</span>';
   else if((g.admins||[]).indexOf(m.from)>=0)roleTag=' <span class="cx-title-tag admin">群管理员</span>'}
  return '<div class="cx-msg'+(mine?" me":"")+'">'
   +'<button data-cact="person-card" data-v="'+esc(p.id)+'" style="border:0;background:none;padding:0;cursor:pointer">'
   +cxAva(p,"sm")+"</button>"
   +'<div class="cx-mcol"><div class="cx-who"><b>'+esc(p.name)+"</b>"
   +'<span class="cx-title-tag">'+esc(p.store||"")+(p.title?" · "+esc(p.title):"")+"</span>"
   +roleTag+'<span>'+esc(m.t.slice(5))+"</span>"
   +(g?'<button class="mini" data-cact="pin-msg" data-v="'+esc(m.id)+'">置顶</button>':"")
   +"</div>"+cxMsgBody(m)+readHtml+"</div></div>"}).join("")}
function cxPersonCard(p){
 return '<div class="cx-panel cx-person">'+cxAva(p)
  +'<div class="cx-pmain"><b>'+esc(p.name)+"</b>"+(p.nick&&p.nick!==p.name?' <span class="muted">('+esc(p.nick)+")</span>":"")
  +'<div style="margin-top:5px">'+cxTag(p)+"</div>"
  +(p.sign?'<div class="cx-sign">'+esc(p.sign)+"</div>":"")
  +'<div class="cx-sign">'+(p.online?"在线":"离线")+(p.phone?" · "+esc(maskPhone(p.phone)):"")+"</div>"
  +'<div class="cx-pbtns">'
  +(p.id==="me"?'<button class="btn pri" data-cact="tab" data-v="me">编辑我的资料</button>'
   :'<button class="btn pri" data-cact="chat-with" data-v="'+esc(p.id)+'">私聊</button>'
    +'<button class="btn" disabled title="未接通">语音·未接通</button>'
    +'<button class="btn" disabled title="未接通">视频·未接通</button>'
    +'<button class="btn cx-sos" disabled title="未接通">紧急呼叫·未接通</button>')
  +'<button class="btn" data-cact="person-edit" data-v="'+esc(p.id)+'">改头衔资料</button>'
  +"</div></div></div>"}
function cxContactsHtml(){
 var c=cxEnsure();
 var h='<div class="row" style="margin-bottom:6px;flex-wrap:wrap">'
  +'<input id="cxQ2" placeholder="搜姓名 / 门店 / 职务" value="'+esc(cxQ)+'" style="flex:1;min-width:200px">'
  +'<button class="btn pri" data-cact="person-add">＋ 添加成员</button>'
  +'<button class="btn" data-cact="cgroup-new">＋ 新建分组</button>'
  +'<button class="btn" data-cact="new-group">＋ 建群</button></div>';
 var q=cxQ;
 function match(p){return !q||(p.name+p.store+p.title+p.dept).indexOf(q)>=0}
 c.contactGroups.forEach(function(cg){
  var ps=cg.members.map(cxPerson).filter(match);
  h+='<div class="cx-group-h"><b>分组 · '+esc(cg.name)+'</b><span class="muted">'+cg.members.length+' 人</span>'
   +'<span class="grow"></span><button class="btn" data-cact="cgroup-chat" data-v="'+esc(cg.id)+'">群聊这个分组</button>'
   +'<button class="btn" data-cact="cgroup-edit" data-v="'+esc(cg.id)+'">管理分组</button></div>'
   +'<div class="cx-people">'+ps.map(cxPersonCard).join("")+"</div>"});
 var stores=[];c.people.forEach(function(p){if(stores.indexOf(p.store)<0)stores.push(p.store)});
 stores.forEach(function(st){
  var ps=c.people.filter(function(p){return p.store===st&&match(p)});
  if(!ps.length)return;
  h+='<div class="cx-group-h"><b>'+esc(st)+'</b><span class="muted">'+ps.length+' 人 · 在线 '
   +ps.filter(function(p){return p.online}).length+"</span></div>"
   +'<div class="cx-people">'+ps.map(cxPersonCard).join("")+"</div>"});
 return h}
function cxGroupAdminHtml(){
 var c=cxEnsure();
 var h='<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">连锁门店</div><div class="v">'+cxStores().length+'</div><div class="s">未连接</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">通讯成员</div><div class="v">'+c.people.length+'</div><div class="s">在线 '+c.people.filter(function(p){return p.online}).length+' 人</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">群聊</div><div class="v">'+c.groups.length+'</div><div class="s">含集团全员群</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">未读消息</div><div class="v">'+cxUnreadTotal()+'</div><div class="s">含@我的消息</div></div></div>';
 h+='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-cact="broadcast">发布集团消息</button>'
  +'<button class="btn big" data-cact="task-new">发布集团任务</button>'
  +'<button class="btn big" data-act="cx-catchup">补收集团消息</button>'
  +'<button class="btn big" data-cact="new-group">建群</button>'
  +'<button class="btn big cx-sos" disabled title="未接通">紧急呼叫全员·未接通</button></div>';
 h+='<div class="cx-panel" style="padding:16px;margin-bottom:14px"><h3 style="margin:0 0 10px">全部群聊与管理员</h3>'
  +'<div class="cx-scroll"><table class="cx-table"><tr><th>群名</th><th>人数</th><th>群主</th><th>群管理员</th><th>群公告</th><th>操作</th></tr>'
  +c.groups.map(function(g){
   return "<tr><td><b>"+esc(g.name)+"</b></td><td>"+g.members.length+"</td><td>"
    +esc(cxPerson(g.owner).name)+"</td><td>"
    +((g.admins||[]).map(function(id){return esc(cxPerson(id).name)}).join("、")||"—")
    +'</td><td class="muted">'+esc(g.notice||"—")+'</td><td><span class="row" style="flex-wrap:wrap">'
    +'<button class="btn" data-cact="conv-go" data-v="g:'+esc(g.id)+'">进群</button>'
    +'<button class="btn" data-cact="group-set-id" data-v="'+esc(g.id)+'">设置管理员</button>'
    +"</span></td></tr>"}).join("")+"</table></div></div>";
 h+='<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 6px">通讯管理员</h3>'
  +'<p class="muted" style="margin:0 0 10px">点名字切换管理员</p>'
  +'<div class="row" style="flex-wrap:wrap">'+c.people.map(function(p){
   return '<button class="btn'+(p.admin?" pri":"")+'" data-cact="toggle-admin" data-v="'+esc(p.id)+'">'
    +esc(p.name)+" · "+esc(p.title)+(p.admin?"（管理员）":"")+"</button>"}).join("")+"</div></div>";
 return h}
function cxTasksHtml(){
 var c=cxEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-cact="task-new">＋ 发布任务</button>'
  +'<span class="muted"></span></div>';
 if(!c.tasks.length)return h+'<div class="cx-panel cx-empty">暂无任务</div>';
 return h+'<div class="cx-people" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))">'
  +c.tasks.map(function(t){
   var done=t.doneBy.length,total=t.to.length;
   return '<div class="cx-panel" style="padding:16px"><div class="row"><b style="font-size:16px" class="grow">'
    +esc(t.title)+'</b><span class="cx-st '+(t.status==="已完成"?"done":"wait")+'">'+t.status+"</span></div>"
    +'<p class="muted" style="margin:8px 0">'+esc(t.desc||"")+"</p>"
    +'<div class="muted">发布：'+esc(cxPerson(t.from).name)+" · 截止："+esc(t.due||"—")+"</div>"
    +'<div class="muted" style="margin-top:4px">执行：'
    +t.to.map(function(id){return esc(cxPerson(id).name)
      +(t.doneBy.indexOf(id)>=0?" ✓":"")}).join("、")
    +"（"+done+"/"+total+" 已完成）</div>"
    +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
    +(t.to.indexOf("me")>=0&&t.doneBy.indexOf("me")<0
      ?'<button class="btn pri" data-cact="task-done" data-v="'+esc(t.id)+'">我完成了</button>':"")
    +'<button class="btn" data-cact="task-remind" data-v="'+esc(t.id)+'">催办提醒</button>'
    +'<button class="btn" data-cact="task-del" data-v="'+esc(t.id)+'">删除</button>'
    +"</div></div>"}).join("")+"</div>"}
function cxAttendHtml(){
 var c=cxEnsure(),t0=localToday();
 var mine=c.attend.filter(function(a){return a.personId==="me"&&a.date===t0})[0];
 var todayList=c.attend.filter(function(a){return a.date===t0});
 var h='<div class="cx-wrap" style="grid-template-columns:340px 1fr">'
  +'<div class="cx-panel cx-clock"><div class="muted">'+t0+" · "+esc(cxMe().store)+'</div>'
  +'<div class="cx-now" id="cxClockNow">'+nowT()+'</div>'
  +'<div style="margin:8px 0 16px">'+cxAva(cxMe())+" <b>"+esc(cxMe().name)+"</b> "
  +'<span class="cx-title-tag">'+esc(cxMe().title)+"</span></div>"
  +(mine&&mine.in&&!mine.out
    ?'<div class="muted" style="margin-bottom:12px">上班打卡 '+mine.in+'</div>'
     +'<button class="btn pri big" data-cact="clock-out">下班打卡</button>'
    :mine&&mine.out
     ?'<div class="muted">今日已打卡：上班 '+mine.in+" · 下班 "+mine.out+"</div>"
     :'<button class="btn pri big" data-cact="clock-in">上班打卡</button>')
  +'<p class="muted" style="margin-top:14px">打卡记录同步到集团考勤，店长可查看本店全员。</p></div>';
 h+='<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 10px">今日考勤（'+todayList.length+' 人已打卡）</h3>'
  +'<div class="cx-scroll"><table class="cx-table"><tr><th>姓名</th><th>门店 · 职务</th><th>上班</th><th>下班</th><th>状态</th></tr>'
  +c.people.map(function(p){
   var a=todayList.filter(function(x){return x.personId===p.id})[0];
   return "<tr><td><b>"+esc(p.name)+'</b></td><td class="muted">'+esc(p.store)+" · "+esc(p.title)
    +"</td><td>"+(a?a.in:"—")+"</td><td>"+(a&&a.out?a.out:"—")+"</td><td>"
    +(a?(a.out?'<span class="cx-st done">已下班</span>':'<span class="cx-st doing">工作中</span>')
       :'<span class="cx-st grey">未打卡</span>')+"</td></tr>"}).join("")
  +"</table></div></div></div>";
 return h}
function cxApproveHtml(){
 var c=cxEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-cact="approve-new">＋ 提交申请（请假/加班/调班/报销）</button>'
  +'<span class="muted">提交后自动通知管理员审批，结果回消息。</span></div>';
 if(!c.approvals.length)return h+'<div class="cx-panel cx-empty">暂无审批单</div>';
 return h+'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>申请人</th><th>类型</th><th>时间</th><th>事由</th><th>状态</th><th>审批</th></tr>'
  +c.approvals.map(function(a){var p=cxPerson(a.personId);
   return "<tr><td><b>"+esc(p.name)+'</b><br><span class="muted">'+esc(p.store)+" · "+esc(p.title)+"</span></td>"
    +'<td><span class="cx-st doing">'+esc(a.type)+"</span></td>"
    +"<td>"+esc(a.from)+(a.to&&a.to!==a.from?" 至 "+esc(a.to):"")
    +(a.days?"<br>"+a.days+" 天":"")+"</td>"
    +'<td style="max-width:300px">'+esc(a.reason)
    +(a.reply?'<br><span class="muted">批复：'+esc(a.reply)+"</span>":"")+"</td>"
    +"<td>"+(a.status==="待审批"?'<span class="cx-st wait">待审批</span>'
      :a.status==="已通过"?'<span class="cx-st done">已通过</span>'
      :'<span class="cx-st bad">已拒绝</span>')+"</td>"
    +"<td>"+(a.status==="待审批"
      ?'<span class="row" style="flex-wrap:wrap"><button class="btn pri" data-cact="approve-yes" data-v="'+esc(a.id)+'">通过</button>'
       +'<button class="btn" data-cact="approve-no" data-v="'+esc(a.id)+'">拒绝</button></span>'
      :'<span class="muted">'+esc(cxPerson(a.approver).name)+"</span>")+"</td></tr>"}).join("")
  +"</table></div></div>"}
function cxShiftHtml(){
 var c=cxEnsure(),t0=localToday();
 var dates=[];for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()+i);
  dates.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"))}
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-cact="shift-add">＋ 排班</button>'
  +'<button class="btn big" data-cact="shift-publish">发布排班通知到全员群</button>'
  +'<span class="muted">发布后全员通知</span></div>';
 dates.forEach(function(dt){
  var list=c.shifts.filter(function(s){return s.date===dt});
  h+='<div class="cx-group-h"><b>'+dt+(dt===t0?"（今天）":"")+'</b><span class="muted">'+list.length+' 班</span></div>';
  if(!list.length){h+='<div class="cx-panel cx-empty" style="padding:16px">未排班</div>';return}
  h+='<div class="cx-shift-grid">'+cxStores().map(function(st){
   var ss=list.filter(function(s){return s.store===st});
   if(!ss.length)return "";
   return '<div class="cx-panel" style="padding:14px"><b>'+esc(st)+"</b>"
    +ss.map(function(s){var p=cxPerson(s.personId);
     return '<div class="row" style="margin-top:9px">'+cxAva(p,"sm")
      +'<span class="grow"><b>'+esc(p.name)+'</b> <span class="muted">'+esc(p.title)+"</span><br>"
      +'<span class="cx-st doing">'+esc(s.shift)+"</span></span>"
      +'<button class="mini" data-cact="shift-del" data-v="'+esc(s.id)+'">删</button></div>'}).join("")
    +"</div>"}).join("")+"</div>"});
 return h}
function cxProfileHtml(){
 var me=cxMe();
 return '<div class="cx-panel" style="padding:20px;max-width:760px">'
  +'<div class="row" style="align-items:center;gap:16px;margin-bottom:16px">'
  +cxAva(me,"lg")+'<span><b style="font-size:22px">'+esc(me.name)+"</b><br>"+cxTag(me)
  +'<br><span class="muted">'+esc(me.sign||"")+"</span></span></div>"
  +'<div class="cx-form">'
  +'<label class="f"><span>姓名</span><input id="pf-name" value="'+esc(me.name)+'"></label>'
  +'<label class="f"><span>昵称</span><input id="pf-nick" value="'+esc(me.nick||"")+'"></label>'
  +'<label class="f"><span>头衔 · 门店/部门</span><input id="pf-store" value="'+esc(me.store||"")+'"></label>'
  +'<label class="f"><span>头衔 · 职务</span><input id="pf-title" value="'+esc(me.title||"")+'"></label>'
  +'<label class="f"><span>部门</span><input id="pf-dept" value="'+esc(me.dept||"")+'"></label>'
  +'<label class="f"><span>电话</span><input id="pf-phone" value="'+esc(me.phone||"")+'"></label>'
  +'<label class="f"><span>个性签名（形象资料）</span><input id="pf-sign" value="'+esc(me.sign||"")+'"></label>'
  +'<label class="f"><span>头像底色</span><input type="color" id="pf-color" value="'+esc(me.color||"#a97c3f")+'" style="height:46px;padding:4px"></label>'
  +'</div><div class="row" style="margin-top:16px;flex-wrap:wrap">'
  +'<label class="btn">上传头像图片<input type="file" id="pf-avatar" accept="image/*" style="display:none"></label>'
  +'<button class="btn" data-cact="avatar-clear">清除头像用姓名首字</button>'
  +'<span class="grow"></span><button class="btn pri big" data-cact="profile-save">保存资料</button>'
  +"</div></div>"}
/* ---------- 通讯中心弹窗 ---------- */
function cxPeopleChecks(sel,name){
 var c=cxEnsure();
 var people=c.people.filter(function(p){return p.id!=="me"});
 return multiPickHtml("cx-"+name,"选择成员",
  people.map(function(p){return [p.id,p.name+" · "+p.store+" · "+p.title,p.store||"成员"]}),
  sel||[],'<span style="display:none">'+people.map(function(p){
   return '<input type="checkbox" name="'+name+'" value="'+esc(p.id)+'"'
    +((sel||[]).indexOf(p.id)>=0?" checked":"")+">"}).join("")+"</span>")}
function cxChecked(name){return $$('input[name="'+name+'"]:checked').map(function(x){return x.value})}
function cxModalNewGroup(){
 showModal("<h2>建群</h2>"
  +'<div class="cx-form"><label class="f"><span>群名称</span><input id="ng-name" placeholder="如：新品推广群"></label>'
  +'<label class="f"><span>群公告（置顶）</span><input id="ng-notice" placeholder="群里要遵守的事"></label></div>'
  +'<p class="muted" style="margin:12px 0 6px">选择群成员（可跨店）</p>'+cxPeopleChecks([],"ng-mem")
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="new-group-save">建群并进入</button></div>',true)}

/* ---------- 紧急呼叫：选个人 / 选群 / 呼叫整个集团 + 营业界面提示 ---------- */
var cxSosMode="person",cxSosTarget="",cxSosText="";
function cxSosAlerts(){var c=cxEnsure();
 if(!Array.isArray(c.sosAlerts))c.sosAlerts=[];
 return c.sosAlerts}
function cxSosBannerHtml(){
 try{
  var list=cxSosAlerts().filter(function(a){return !a.dismissed});
  if(!list.length)return "";
  return list.slice(0,3).map(function(a){
   var st=a.ackedBy&&a.ackedBy.length
    ?"本机记录 · 未接通，对方未确认"
    :"本机记录 · 未接通，对方未收到";
   return '<div class="sos-banner" role="alert"><span class="sos-badge">紧急呼叫</span>'
    +'<span class="grow"><b>'+esc(a.targetName)+'</b> '
    +'<span class="sos-txt">'+esc(a.text)+'</span><br>'
    +'<span class="muted">'+esc(a.t)+' 发出 · '+st+'</span></span>'
    +'<button class="btn cx-sos" data-cact="sos-goto" data-v="'+esc(a.conv)+'">去通讯中心看</button>'
    +'<button class="btn" data-cact="sos-again" data-v="'+esc(a.id)+'">再次呼叫</button>'
    +'<button class="btn" data-cact="sos-dismiss" data-v="'+esc(a.id)+'">知道了</button></div>'}).join("")
 }catch(e){return ""}}
var _sosPopped={};
function cxSosPopupCheck(){
 try{
  if(view!=="biz"&&view!=="fast")return;
  var mask=document.getElementById("mask");
  if(mask&&mask.classList.contains("show"))return;
  var a=cxSosAlerts().filter(function(x){return !x.dismissed&&!_sosPopped[x.id]})[0];
  if(!a)return;
  _sosPopped[a.id]=1;
  var st=a.ackedBy&&a.ackedBy.length
   ?"本机记录 · 未接通，对方未确认"
   :"本机记录 · 未接通，对方未收到";
  showModal('<div class="sos-pop" role="alertdialog" aria-label="紧急呼叫">'
   +'<span class="sos-badge">紧急呼叫</span> <b>'+esc(a.targetName)+'</b>'
   +'<span class="sos-txt">'+esc(a.text)+'</span>'
   +'<div class="muted">'+esc(a.t)+' 发出 · '+st+'</div></div>'
   +'<div class="foot"><button class="btn" data-cact="sos-dismiss" data-v="'+esc(a.id)+'">知道了</button>'
   +'<button class="btn" data-cact="sos-again" data-v="'+esc(a.id)+'">再次呼叫</button>'
   +'<button class="btn cx-sos big" data-cact="sos-goto" data-v="'+esc(a.conv)+'">去通讯中心看</button></div>');
 }catch(e){}}
function cxRecordSos(mode,target,targetName,conv,text,at){
 var a={id:uid("sos"),mode:mode,target:target,targetName:targetName,conv:conv,
  text:text,t:nowT(),ackedBy:[],dismissed:false};
 cxSosAlerts().unshift(a);
 cxSosAlerts().splice(20);
 save();/*auditD-comm: 不伪造对方已确认*/
 toast("紧急呼叫已记录在本机（通讯未接通，对方未收到）");
 return a}
function cxModalSos(mode){
 var c=cxEnsure();
 if(mode)cxSosMode=mode;
 if(cxSosMode==="all")cxSosTarget="gall";
 var modes=[["person","呼叫个人"],["group","呼叫群"],["all","呼叫整个集团"]];
 var body="";
 if(cxSosMode==="person"){
  body='<input id="sosQ" placeholder="搜姓名 / 门店 / 职务" style="width:100%;margin-bottom:8px">'
   +'<div style="max-height:320px;overflow:auto" id="sosList">'
   +c.people.filter(function(p){return p.id!=="me"}).map(function(p){
     return '<button class="cx-conv sos-pick sos-row'+(cxSosTarget===p.id?" on":"")
      +'" data-cact="sos-pick" data-v="'+esc(p.id)+'" data-name="'+esc(p.name+p.store+p.title)+'">'
      +cxAva(p)+'<span class="cx-cmain"><b>'+esc(p.name)
      +(p.online?' <span class="cx-st ok">在线</span>':' <span class="cx-st">离线</span>')
      +'</b><span class="cx-last">'+esc(p.store)+" · "+esc(p.title)+"</span></span>"
      +(cxSosTarget===p.id?'<span class="cx-st bad">已选</span>':"")+"</button>"}).join("")
   +"</div>"}
 else if(cxSosMode==="group"){
  body='<div style="max-height:320px;overflow:auto" id="sosList">'
   +c.groups.filter(function(g){return g.kind!=="all"}).map(function(g){
     return '<button class="cx-conv sos-pick'+(cxSosTarget===g.id?" on":"")
      +'" data-cact="sos-pick" data-v="'+esc(g.id)+'">'
      +'<span class="cx-ava" style="background:var(--ink)">群</span>'
      +'<span class="cx-cmain"><b>'+esc(g.name)+'</b><span class="cx-last">'
      +g.members.length+" 人 · 群主 "+esc(cxPerson(g.owner).name)+"</span></span>"
      +(cxSosTarget===g.id?'<span class="cx-st bad">已选</span>':"")+"</button>"}).join("")
   +"</div>"}
 else{
  var stores=cxStores();
  body='<div class="cx-notice cx-urgent"><h4>呼叫整个集团</h4>'
   +'<div>集团全员 '+(c.people.length-1)+' 人，含 '+stores.length+' 家门店：'
   +esc(stores.join("、"))+'。通讯未接通，只在本机记录，不会发到对方。</div></div>'}
 showModal("<h2>紧急呼叫·未接通</h2>"
  +'<div class="sos-modes">'+modes.map(function(m){
    return '<button class="'+(cxSosMode===m[0]?"on":"")+'" data-cact="sos-mode" data-v="'+m[0]+'">'+m[1]+"</button>"}).join("")+"</div>"
  +body
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px;margin-top:12px"><span>呼叫内容</span>'
  +'<textarea id="sos-text" rows="2" placeholder="如：后厨着火了，马上到大厅集合！">'+esc(cxSosText)+"</textarea></label>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn cx-sos big" data-cact="sos-send">记录紧急呼叫（未接通）</button></div>',true);
 var q=$("#sosQ");
 if(q)q.addEventListener("input",function(){
  var v=q.value.trim();
  document.querySelectorAll(".sos-row").forEach(function(r){
   r.style.display=!v||r.getAttribute("data-name").indexOf(v)>=0?"":"none"})})}
function cxSendSos(mode,target,text){
 var c=cxEnsure(),conv,at,targetName,callTarget;
 text=(text||"").trim();
 if(mode==="person"){
  var p=cxPerson(target);if(!target||p.name==="已离职"){toast("先选要呼叫的人");return false}
  conv="p:"+target;at=[target];targetName="紧急呼叫 "+p.name;callTarget=target;
  if(!text)text="紧急呼叫 "+p.name+"，请立即接听并回复！"}
 else if(mode==="group"){
  var g=cxGroup(target);if(!g){toast("先选要呼叫的群");return false}
  conv="g:"+target;at=g.members.filter(function(id){return id!=="me"});
  targetName="紧急呼叫「"+g.name+"」"+g.members.length+"人";callTarget=target;
  if(!text)text="紧急呼叫「"+g.name+"」全体成员，请立即接听并回复！"}
 else{
  var gall=cxGroup("gall");conv="g:gall";callTarget="gall";
  at=c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id});
  targetName="紧急呼叫整个集团 "+at.length+"人";
  if(!text)text="紧急呼叫整个集团，所有门店立即接听并回复！"}
 var m=cxPushMsg(conv,{from:"me",kind:"urgent",title:"紧急呼叫",text:text,at:at});
 if(mode==="all"){var gg=cxGroup("gall");if(gg)gg.pinned=m.id;save()}
 cxRecordSos(mode,target,targetName,conv,text,at);
 cxConv=conv;
 try{speak(targetName+"。"+text,true)}catch(e){}
 cxSimulate(conv,m);
 cxStartCall(callTarget,"voice",true);
 return true}
function cxModalBroadcast(urgent){
 showModal("<h2>"+(urgent?"紧急通知":"发布集团消息")+"</h2>"
  +'<p class="muted">发到集团全员群，所有连锁店都能看到，可看已读未读。</p>'
  +'<div class="cx-form"><label class="f"><span>标题</span><input id="bc-title" placeholder="如：五一营业安排"></label>'
  +'<label class="f"><span>类型</span><select id="bc-kind"><option value="notice">集团消息</option>'
  +'<option value="urgent"'+(urgent?" selected":"")+'>紧急通知</option></select></label></div>'
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px;margin-top:12px"><span>内容</span>'
  +'<textarea id="bc-text" rows="4" placeholder="写清楚时间、门店、要做的事"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="broadcast-send">发布到全员群</button></div>',true)}
function cxModalTask(){
 showModal("<h2>发布任务</h2>"
  +'<div class="cx-form"><label class="f"><span>任务标题</span><input id="tk-title" placeholder="如：盘点上报"></label>'
  +'<label class="f"><span>截止时间</span><input id="tk-due" type="datetime-local"></label>'
  +'<label class="f"><span>派给</span><select id="tk-scope"><option value="pick">勾选成员</option>'
  +'<option value="managers">各店店长</option><option value="all">全员</option></select></label></div>'
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px;margin-top:12px"><span>任务说明</span>'
  +'<textarea id="tk-desc" rows="3"></textarea></label>'
  +'<p class="muted" style="margin:12px 0 6px">勾选执行人（派给勾选成员时生效）</p>'
  +cxPeopleChecks([],"tk-mem")
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="task-save">发布任务</button></div>',true)}
function cxModalGroupSet(gid){
 var g=cxGroup(gid);if(!g)return;
 showModal("<h2>群设置 · "+esc(g.name)+"</h2>"
  +'<div class="cx-form"><label class="f"><span>群名称</span><input id="gs-name" value="'+esc(g.name)+'"></label>'
  +'<label class="f"><span>群公告（置顶显示）</span><input id="gs-notice" value="'+esc(g.notice||"")+'"></label></div>'
  +'<h3 style="margin:16px 0 6px">群成员与管理员</h3>'
  +'<p class="muted" style="margin:0 0 8px">群主：'+esc(cxPerson(g.owner).name)
  +'。点「设管理员/取消」切换群管理员，管理员可改公告、管成员。</p>'
  +'<div style="max-height:320px;overflow:auto;border:1px solid var(--border);border-radius:14px;padding:6px">'
  +g.members.map(function(id){var p=cxPerson(id);var isAdmin=(g.admins||[]).indexOf(id)>=0;
   return '<div class="cx-check">'+cxAva(p,"sm")
    +'<span class="grow"><b>'+esc(p.name)+'</b> <span class="muted">'+esc(p.store)+" · "+esc(p.title)+"</span> "
    +(g.owner===id?'<span class="cx-title-tag owner">群主</span>'
      :isAdmin?'<span class="cx-title-tag admin">群管理员</span>':"")+"</span>"
    +(g.owner!==id?'<button class="btn" data-cact="gs-admin" data-v="'+esc(g.id)+'" data-p="'+id+'">'
      +(isAdmin?"取消管理员":"设管理员")+"</button>"
      +'<button class="btn" data-cact="gs-kick" data-v="'+esc(g.id)+'" data-p="'+id+'">移出</button>':"")
    +"</div>"}).join("")+"</div>"
  +'<h3 style="margin:16px 0 6px">拉人进群</h3>'
  +cxPeopleChecks(g.members,"gs-mem")
  +'<div class="foot"><button class="btn danger" data-cact="gs-dissolve" data-v="'+esc(g.id)+'">解散群</button>'
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="gs-save" data-v="'+esc(g.id)+'">保存群设置</button></div>',true)}
function cxModalPerson(p,isNew){
 var stores=cxStores();
 showModal("<h2>"+(isNew?"添加成员":"成员资料 · "+esc(p.name))+"</h2>"
  +'<div class="row" style="gap:14px;margin-bottom:14px">'+cxAva(p,"lg")
  +'<span>'+cxTag(p)+'<br><span class="muted">'+esc(p.sign||"")+"</span></span></div>"
  +'<div class="cx-form">'
  +'<label class="f"><span>姓名</span><input id="pe-name" aria-label="打印机名" value="'+esc(p.name||"")+'"></label>'
  +'<label class="f"><span>昵称</span><input id="pe-nick" value="'+esc(p.nick||"")+'"></label>'
  +'<label class="f"><span>头衔 · 所在门店</span><input id="pe-store" list="pe-stores" value="'+esc(p.store||"")+'">'
  +'<datalist id="pe-stores">'+stores.map(function(s){return '<option value="'+esc(s)+'">'}).join("")+"</datalist></label>"
  +'<label class="f"><span>头衔 · 职务</span><input id="pe-title" list="pe-titles" value="'+esc(p.title||"")+'">'
  +'<datalist id="pe-titles">'+["店长","前厅主管","后厨主管","收银员","服务员","厨师","运营总监","财务主管","采购经理","配送员"]
    .map(function(s){return '<option value="'+s+'">'}).join("")+"</datalist></label>"
  +'<label class="f"><span>部门</span><input id="pe-dept" value="'+esc(p.dept||"")+'"></label>'
  +'<label class="f"><span>手机号（登录号码）</span><input id="pe-phone" type="tel" value="'+esc(p.phone||"")+'"></label>'
  +'<label class="f"><span>联系方式（微信/备用电话）</span><input id="pe-contact" value="'+esc(p.contact||"")+'"></label>'
  +'<label class="f"><span>登录密码</span><input id="pe-pass" type="password" autocomplete="new-password" placeholder="'+(p.passHash?"已设，输新密码改，空=不改":"至少6位")+'"></label>'
  +'<label class="f"><span>最低折扣%（80=最低8折，空=按角色）</span><input id="pe-discmin" type="number" min="1" max="100" value="'+(p.discMin!=null?p.discMin:"")+'"></label>'
  +'<label class="f"><span>折扣金额上限/单（空=按角色）</span><input id="pe-discamt" type="number" min="0" step="0.01" value="'+(p.discAmt!=null?p.discAmt:"")+'"></label>'
  +'<label class="f"><span>抹零上限/单（0=不许抹零，空=按角色）</span><input id="pe-roundamt" type="number" min="0" step="0.01" value="'+(p.roundAmt!=null?p.roundAmt:"")+'"></label>'
  +'<label class="f"><span>个性签名</span><input id="pe-sign" value="'+esc(p.sign||"")+'"></label>'
  +'<label class="f"><span>头像底色</span><input type="color" id="pe-color" value="'+esc(p.color||"#a97c3f")+'" style="height:46px;padding:4px"></label>'
  +'</div><div class="row" style="margin-top:14px;flex-wrap:wrap">'
  +'<label class="btn">上传头像<input type="file" id="pe-avatar" accept="image/*" style="display:none"></label>'
  +'<label class="cx-check"><input type="checkbox" id="pe-admin"'+(p.admin?" checked":"")+"> 通讯管理员</label>"
  +'<label class="cx-check"><input type="checkbox" id="pe-online"'+(p.online?" checked":"")+"> 在线</label>"
  +'</div><div class="foot">'
  +(!isNew&&p.id!=="me"?'<button class="btn danger" data-cact="person-del" data-v="'+esc(p.id)+'">删除成员</button>':"")
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="person-save" data-v="'+(isNew?"":p.id)+'">保存</button></div>',true);
 var av=$("#pe-avatar");
 if(av)av.addEventListener("change",function(){cxReadImage(av,function(url){
  window._cxTmpAvatar=url;toast("头像已选，保存后生效")})})}
function cxModalApproveNew(){
 showModal("<h2>提交申请</h2>"
  +'<div class="cx-form"><label class="f"><span>类型</span><select id="ap-type">'
  +"<option>请假</option><option>加班</option><option>调班</option><option>报销</option></select></label>"
  +'<label class="f"><span>开始日期</span><input type="date" id="ap-from" value="'+localToday()+'"></label>'
  +'<label class="f"><span>结束日期</span><input type="date" id="ap-to" value="'+localToday()+'"></label>'
  +'<label class="f"><span>天数</span><input type="number" id="ap-days" value="1" min="0" step="0.5"></label></div>'
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px;margin-top:12px"><span>事由</span>'
  +'<textarea id="ap-reason" rows="3" placeholder="写清楚原因和交接安排"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="approve-save">提交审批</button></div>',true)}
function cxModalShiftAdd(){
 showModal("<h2>排班</h2>"
  +'<div class="cx-form"><label class="f"><span>日期</span><input type="date" id="sh-date" value="'+localToday()+'"></label>'
  +'<label class="f"><span>门店</span><select id="sh-store">'
  +cxStores().map(function(s){return "<option>"+esc(s)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>班次</span><select id="sh-shift">'
  +["早班 08:00-16:00","早班 09:00-17:00","中班 11:00-20:00","晚班 15:00-23:00","晚班 16:00-23:30","全天班 09:00-21:00","休息"]
   .map(function(s){return "<option>"+s+"</option>"}).join("")+"</select></label></div>"
  +'<p class="muted" style="margin:12px 0 6px">选择员工（可多选）</p>'+cxPeopleChecks([],"sh-mem")
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="shift-save">保存排班</button></div>',true)}
function cxModalCGroup(cg){
 showModal("<h2>"+(cg?"管理分组 · "+esc(cg.name):"新建分组")+"</h2>"
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>分组名称</span>'
  +'<input id="cg-name" value="'+esc(cg?cg.name:"")+'" placeholder="如：店长组 / 后厨组 / 配送组"></label>'
  +'<p class="muted" style="margin:12px 0 6px">分组成员</p>'+cxPeopleChecks(cg?cg.members:[],"cg-mem")
  +'<div class="foot">'
  +(cg?'<button class="btn danger" data-cact="cgroup-del" data-v="'+esc(cg.id)+'">删除分组</button>':"")
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="cgroup-save" data-v="'+(cg?cg.id:"")+'">保存分组</button></div>',true)}
function cxModalAt(){
 var g=cxGroup(cxConv.slice(2));if(!g)return;
 showModal("<h2>@人</h2><p class=\"muted\">点选要提醒的人，会插入到输入框，对方看到「有人@我」。</p>"
  +'<div style="max-height:340px;overflow:auto">'
  +'<button class="cx-conv" data-cact="at-pick" data-v="所有人"><span class="cx-ava" style="background:#c93b32">全</span>'
  +'<span class="cx-cmain"><b>所有人</b><span class="cx-last">提醒全群</span></span></button>'
  +g.members.filter(function(id){return id!=="me"}).map(function(id){var p=cxPerson(id);
   return '<button class="cx-conv" data-cact="at-pick" data-v="'+esc(p.name)+'" data-p="'+id+'">'
    +cxAva(p)+'<span class="cx-cmain"><b>'+esc(p.name)+'</b><span class="cx-last">'
    +esc(p.store)+" · "+esc(p.title)+"</span></span></button>"}).join("")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>',true)}
function cxModalReadDetail(mid){
 var c=cxEnsure(),ms=c.msgs[cxConv]||[];
 var m=ms.filter(function(x){return x.id===mid})[0];if(!m)return;
 var g=cxConv.indexOf("g:")===0?cxGroup(cxConv.slice(2)):null;
 var members=g?g.members.filter(function(id){return id!==m.from}):[cxConv.slice(2)];
 var read=members.filter(function(id){return (m.readBy||[]).indexOf(id)>=0});
 var unread=members.filter(function(id){return (m.readBy||[]).indexOf(id)<0});
 function rows(ids){return ids.length?ids.map(function(id){var p=cxPerson(id);
   return '<div class="cx-check">'+cxAva(p,"sm")+'<span class="grow"><b>'+esc(p.name)
    +'</b> <span class="muted">'+esc(p.store)+" · "+esc(p.title)+"</span></span></div>"}).join("")
  :'<div class="cx-empty" style="padding:14px">无</div>'}
 showModal("<h2>已读未读</h2>"
  +'<div class="cx-bubble" style="margin-bottom:12px">'+esc(cxLastText(m))+"</div>"
  +"<h3>已读 "+read.length+" 人</h3>"+rows(read)
  +"<h3 style=\"margin-top:14px\">未读 "+unread.length+" 人</h3>"+rows(unread)
  +(unread.length?'<div class="foot"><button class="btn pri" data-cact="read-remind">提醒未读的人</button>'
    +'<button class="btn" data-act="close">关闭</button></div>'
   :'<div class="foot"><button class="btn" data-act="close">关闭</button></div>'),true)}
/* ---------- 通话：语音 / 视频 / 紧急呼叫 ---------- */
function cxCallIcon(k){
 if(k==="video")return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5 21 7v10l-5-3.5"/></svg>';
 if(k==="mic")return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
 if(k==="hang")return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12.5a9 9 0 0 1 14 0l-2.2 2.6a12 12 0 0 0-9.6 0z"/><path d="M4 16.5c2.4 2.6 5.2 4 8 4s5.6-1.4 8-4"/></svg>';
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9.5a3.6 3.6 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/></svg>'}

/* 语音/视频通话选人：群里选成员，单独对话里选人（可加人多人通话） */
var cxCallPickKind="voice",cxCallPickSel={};
function cxCallPickList(){
 var c=cxEnsure(),info=cxConvTitle(),first=[],rest=[];
 if(info.group){
  first=info.group.members.filter(function(id){return id!=="me"}).map(cxPerson);
  var inG={};info.group.members.forEach(function(id){inG[id]=1});
  rest=c.people.filter(function(p){return p.id!=="me"&&!inG[p.id]});
  return {firstLabel:"本群成员（"+esc(info.group.name)+"）",first:first,
   restLabel:"其他联系人",rest:rest,group:info.group}}
 var cur=info.person;
 rest=c.people.filter(function(p){return p.id!=="me"&&(!cur||p.id!==cur.id)});
 return {firstLabel:"当前对话",first:cur?[cur]:[],restLabel:"再加人（多人通话）",rest:rest,group:null}}
function cxModalCallPick(kind){
 if(kind)cxCallPickKind=kind;
 var L=cxCallPickList();
 var selN=Object.keys(cxCallPickSel).filter(function(k){return cxCallPickSel[k]}).length;
 function row(p){
  var on=!!cxCallPickSel[p.id];
  return '<button class="cx-conv sos-pick call-row'+(on?" on":"")
   +'" data-cact="call-pick-toggle" data-v="'+esc(p.id)+'" data-name="'+esc(p.name+p.store+p.title)+'">'
   +cxAva(p)+'<span class="cx-cmain"><b>'+esc(p.name)
   +(p.online?' <span class="cx-st ok">在线</span>':' <span class="cx-st">离线</span>')
   +'</b><span class="cx-last">'+esc(p.store)+" · "+esc(p.title)+"</span></span>"
   +'<span class="cx-st'+(on?" bad":"")+'">'+(on?"已选":"选他")+"</span></button>"}
 showModal("<h2>"+(cxCallPickKind==="video"?"视频通话":"语音通话")+" · 选择通话的人（未接通）</h2>"
  +'<p class="muted" style="margin:0 0 10px">'
  +(L.group?"在群里点选要通话的成员，可多选；不选人也可以直接全群通话。"
           :"单独对话里点选要通话的人，可再加人一起多人通话。")+"</p>"
  +'<input id="callQ" placeholder="搜姓名 / 门店 / 职务" style="width:100%;margin-bottom:8px">'
  +(L.group?'<div class="row" style="margin-bottom:8px"><button class="btn" data-cact="call-pick-all">全选本群成员</button>'
    +'<button class="btn" data-cact="call-pick-clear">清空选择</button>'
    +'<span class="muted">已选 '+selN+" 人</span></div>"
   :'<div class="row" style="margin-bottom:8px"><button class="btn" data-cact="call-pick-clear">清空选择</button>'
    +'<span class="muted">已选 '+selN+" 人</span></div>")
  +'<div style="max-height:360px;overflow:auto">'
  +'<div class="cx-group-h"><b>'+L.firstLabel+"</b></div>"+L.first.map(row).join("")
  +(L.rest.length?'<div class="cx-group-h"><b>'+L.restLabel+"</b></div>"+L.rest.map(row).join(""):"")
  +"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +(L.group?'<button class="btn" data-cact="call-pick-group">全群'+(cxCallPickKind==="video"?"视频":"语音")+"通话</button>":"")
  +'<button class="btn pri big" data-cact="call-pick-start">模拟'
  +(cxCallPickKind==="video"?"视频":"语音")+"通话（未接通）"+(selN?"（"+selN+"人）":"")+"</button></div>",true);
 var q=$("#callQ");
 if(q)q.addEventListener("input",function(){
  var v=q.value.trim();
  document.querySelectorAll(".call-row").forEach(function(r){
   r.style.display=!v||r.getAttribute("data-name").indexOf(v)>=0?"":"none"})})}
function cxStartPickedCall(){
 var ids=Object.keys(cxCallPickSel).filter(function(k){return cxCallPickSel[k]});
 if(!ids.length){toast("先点选要通话的人");return}
 var kind=cxCallPickKind;cxCallPickSel={};
 if(ids.length===1){cxStartCall(ids[0],kind,false);return}
 var names=ids.map(function(id){return cxPerson(id).name});
 cxStartCall("multi",kind,false,{
  name:names.slice(0,2).join("、")+(names.length>2?" 等"+names.length+"人":""),
  sub:names.join("、"),conv:cxConv,members:ids})}
function cxStartCall(target,kind,urgent,opts){
 cxEndCall(true);opts=opts||{};
 var isGroup=!!cxGroup(target);
 var name=opts.name||(isGroup?cxGroup(target).name:cxPerson(target).name);
 var sub=opts.sub||(isGroup?cxGroup(target).members.length+" 人群通话"
  :cxPerson(target).store+" · "+cxPerson(target).title);
 cxCall={target:target,kind:kind,urgent:!!urgent,sec:0,connected:false,muted:false,speaker:true,cam:kind==="video",stream:null,timer:null,conv:opts.conv||"",members:opts.members||[]};
 showModal('<div class="cx-call">'
  +(urgent?'<div class="cx-st bad" style="font-size:14px;padding:6px 16px">紧急呼叫</div>':"")
  +(kind==="video"?'<div style="margin-top:10px"><video class="self" id="cxCallVideo" autoplay playsinline muted></video>'
     +'<div class="muted" id="cxCallCamNote">正在打开摄像头…</div></div>'
    :cxAva(isGroup||target==="multi"?{name:target==="multi"?"多":"群",color:"#141519"}:cxPerson(target),"lg"))
  +'<div class="cx-cname">'+esc(name)+'</div><div class="muted">'+esc(sub)+"</div>"
  +'<div class="cx-cstat" id="cxCallStat">'+(urgent?"模拟紧急呼叫（通讯未接通）":"模拟呼叫（通讯未接通）")+"</div>"
  +'<div class="cx-call-btns">'
  +'<button id="cxBtnMute" data-cact="call-mute">'+cxCallIcon("mic")+"静音</button>"
  +'<button id="cxBtnSpeaker" class="on" data-cact="call-speaker">'+cxCallIcon("spk")+"扬声器</button>"
  +(kind==="video"?'<button id="cxBtnCam" class="on" data-cact="call-cam">'+cxCallIcon("video")+"摄像头</button>":"")
  +'<button class="hang" data-cact="call-hang">'+cxCallIcon("hang")+"挂断</button>"
  +"</div></div>",true);
 if(kind==="video"&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
  navigator.mediaDevices.getUserMedia({video:true,audio:true}).then(function(st){
   if(!cxCall){st.getTracks().forEach(function(t){t.stop()});return}
   cxCall.stream=st;var v=$("#cxCallVideo");if(v)v.srcObject=st;
   var n=$("#cxCallCamNote");if(n)n.textContent="我的画面（模拟通话，未接通）";
  }).catch(function(){var n=$("#cxCallCamNote");
   if(n)n.textContent="摄像头未授权（模拟通话，未接通）"})}
 else if(kind==="video"){var n2=$("#cxCallCamNote");
  if(n2)n2.textContent="当前设备不支持摄像头（模拟通话，未接通）"}
 setTimeout(function(){if(!cxCall)return;cxCall.connected=true;
  var s=$("#cxCallStat");if(s)s.textContent="模拟通话中（通讯未接通）00:00";
  cxCall.timer=setInterval(function(){if(!cxCall)return;cxCall.sec++;
   var s2=$("#cxCallStat");if(s2)s2.textContent="模拟通话中（通讯未接通）"
    +String(Math.floor(cxCall.sec/60)).padStart(2,"0")+":"
    +String(cxCall.sec%60).padStart(2,"0")},1000)},urgent?900:1600)}
function cxEndCall(silent){
 if(cxCall){if(cxCall.timer)clearInterval(cxCall.timer);
  if(cxCall.stream)cxCall.stream.getTracks().forEach(function(t){t.stop()});
  var dur=cxCall.sec,kind=cxCall.kind,target=cxCall.target,urgent=cxCall.urgent,callConv=cxCall.conv;
  cxCall=null;
  if(!silent){closeModal();
   var conv=callConv||(cxGroup(target)?"g:"+target:"p:"+target);
   cxPushMsg(conv,{from:"me",kind:"sys",
    text:(urgent?"紧急呼叫（模拟·未接通）":kind==="video"?"视频通话（模拟·未接通）":"语音通话（模拟·未接通）")
     +(dur?" · 通话时长 "+Math.floor(dur/60)+"分"+(dur%60)+"秒":" · 已取消")});
   if(view==="chat"&&cxTab==="chat")render();
   toast("模拟通话结束（通讯未接通）")}}
 else if(!silent)closeModal()}
/* ---------- 文件 / 图片 / 语音 ---------- */
function cxReadImage(input,cb){
 var f=input.files&&input.files[0];if(!f)return;
 var r=new FileReader();r.onload=function(){
  var img=new Image();img.onload=function(){
   var max=900,sc=Math.min(1,max/Math.max(img.width,img.height));
   var cv=document.createElement("canvas");
   cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);
   cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
   cb(cv.toDataURL("image/jpeg",0.82))};
  img.onerror=function(){cb(r.result)};img.src=r.result};
 r.readAsDataURL(f)}
function cxSendFile(file,kind){
 if(!file)return;
 var size=file.size>1048576?(file.size/1048576).toFixed(1)+" MB":Math.max(1,Math.round(file.size/1024))+" KB";
 function done(url,store){
  var m=cxPushMsg(cxConv,{from:"me",kind:kind,url:store?url:"",name:file.name,size:size,text:""});
  if(!store)cxMemMedia[m.id]=cxSafeUrl(url,kind);
  render();cxScrollMsgs();cxSimulate(cxConv,m);
  toast((kind==="img"?"图片":kind==="video"?"视频":"文件")+"已保存在本机（通讯未接通，未发到对方）")}
 if(kind==="img"){cxReadImage({files:[file]},function(url){done(url,true)});return}
 var r=new FileReader();r.onload=function(){done(r.result,file.size<2500000)};
 r.readAsDataURL(file)}
function cxScrollMsgs(){setTimeout(function(){var b=$("#cxMsgs");
 if(b)b.scrollTop=b.scrollHeight},30)}
function cxBindChatInputs(){
 var fi=$("#cxFileImg"),fv=$("#cxFileVideo"),fd=$("#cxFileDoc"),inp=$("#cxInput");
 if(fi)fi.addEventListener("change",function(){cxSendFile(fi.files[0],"img")});
 if(fv)fv.addEventListener("change",function(){cxSendFile(fv.files[0],"video")});
 if(fd)fd.addEventListener("change",function(){cxSendFile(fd.files[0],"file")});
 if(inp){inp.addEventListener("keydown",function(e){
   if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();cxSendText()}})}
 var q=$("#cxQ");if(q)q.addEventListener("input",function(){cxQ=q.value;
  var l=$("#cxConvList");if(l)l.innerHTML=cxConvListHtml()});
 var q2=$("#cxQ2");if(q2)q2.addEventListener("input",function(){cxQ=q2.value;
  var pos=q2.selectionStart;render();var nq=$("#cxQ2");
  if(nq){nq.focus();try{nq.setSelectionRange(pos,pos)}catch(e){}}});
 var pa=$("#pf-avatar");if(pa)pa.addEventListener("change",function(){
  cxReadImage(pa,function(url){cxMe().avatar=url;save();render();toast("头像已更新")})});
 var sq=$("#spQ");if(sq)sq.addEventListener("input",function(){spQ=sq.value;
  var pos2=sq.selectionStart;render();var ns=$("#spQ");
  if(ns){ns.focus();try{ns.setSelectionRange(pos2,pos2)}catch(e){}}});
 cxScrollMsgs()}
setInterval(function(){var el=$("#cxClockNow");
 if(el)el.textContent=nowT()},1000);
function cxSendText(){
 var inp=$("#cxInput");if(!inp)return;
 var text=inp.value.trim();if(!text){toast("先打字再发送");return}
 var at=[];
 var g=cxConv.indexOf("g:")===0?cxGroup(cxConv.slice(2)):null;
 if(g){g.members.forEach(function(id){var p=cxPerson(id);
   if(text.indexOf("@"+p.name)>=0)at.push(id)});
  if(text.indexOf("@所有人")>=0)at=g.members.filter(function(id){return id!=="me"})}
 var m=cxPushMsg(cxConv,{from:"me",kind:"text",text:text,at:at});
 inp.value="";render();cxScrollMsgs();cxSimulate(cxConv,m)}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-cact]");if(!el)return;
 var act=el.getAttribute("data-cact"),v=el.getAttribute("data-v"),c=cxEnsure();
 switch(act){
 case "tab":cxTab=v;render();break;
 case "conv":case "conv-go":cxConv=v;cxTab="chat";cxMarkRead(v);render();break;
 case "chat-with":closeModal();cxConv="p:"+v;cxTab="chat";cxMarkRead(cxConv);
  if(view!=="chat")view="chat";render();break;
 case "send":cxSendText();break;  case "support-send":cxSupportSend(($("#cxSupportInput")||{}).value);break;  case "support-quick":cxSupportSend(v);break;
 case "new-group":cxModalNewGroup();break;
 case "new-group-save":{
  var name=($("#ng-name").value||"").trim();
  var mem=cxChecked("ng-mem");
  if(!name){toast("请填群名称");break}
  if(!mem.length){toast("至少选一位群成员");break}
  var g={id:uid("g"),name:name,kind:"group",members:["me"].concat(mem),owner:"me",
   admins:[],notice:($("#ng-notice").value||"").trim(),pinned:""};
  c.groups.push(g);
  cxPushMsg("g:"+g.id,{from:"me",kind:"sys",text:"群聊已创建，"+g.members.length+" 人"});
  save();closeModal();cxConv="g:"+g.id;cxTab="chat";render();toast("群已建好");break}
 case "broadcast":cxModalBroadcast(false);break;
 case "broadcast-send":{
  var title=($("#bc-title").value||"").trim(),text=($("#bc-text").value||"").trim();
  var kind=$("#bc-kind").value;
  if(!title||!text){toast("标题和内容都要填");break}
  var m=cxPushMsg("g:gall",{from:"me",kind:kind,title:title,text:text,
   at:kind==="urgent"?c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id}):[]});
  var gall=cxGroup("gall");if(gall)gall.pinned=m.id;
  if(kind==="urgent")cxRecordSos("all","gall","紧急通知整个集团","g:gall",title+"："+text,
   c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id}));
  save();closeModal();cxConv="g:gall";cxTab="chat";render();cxScrollMsgs();
  cxSimulate("g:gall",m);toast(kind==="urgent"?"紧急通知已记录在本机（通讯未接通，未发到各店）":"集团消息已记录在本机（通讯未接通）");break}
 case "sos":cxSosText="";cxModalSos(v||"person");break;
 case "sos-mode":{var tx=$("#sos-text");if(tx)cxSosText=tx.value;
   cxSosMode=v;if(v!=="all")cxSosTarget="";cxModalSos();break}
 case "sos-pick":{var tx2=$("#sos-text");if(tx2)cxSosText=tx2.value;
   cxSosTarget=v;cxModalSos();break}
 case "sos-send":{var tx3=$("#sos-text");
   if(cxSendSos(cxSosMode,cxSosTarget,tx3?tx3.value:""))cxSosText="";break}
 case "sos-goto":{closeModal();cxConv=v;cxTab="chat";view="chat";cxMarkRead(v);render();break}
 case "sos-dismiss":{var al=cxSosAlerts().filter(function(x){return x.id===v})[0];
   if(al){al.dismissed=true;save()}closeModal();render();break}
 case "sos-again":{var al2=cxSosAlerts().filter(function(x){return x.id===v})[0];
   if(al2)cxSendSos(al2.mode,al2.target,al2.text);break}
 case "sos-conv":{
  var isG=cxConv.indexOf("g:")===0;
  cxSendSos(isG?(cxConv==="g:gall"?"all":"group"):"person",cxConv.slice(2),"");break}
 case "sos-person":cxSendSos("person",v,"");break;
 case "call":cxStartCall(cxConv.slice(2),v,false);break;
 case "call-pick":{cxCallPickSel={};
   var _info=cxConvTitle();
   if(!_info.group&&_info.person)cxCallPickSel[_info.person.id]=true;
   cxModalCallPick(v);break}
 case "call-pick-toggle":cxCallPickSel[v]=!cxCallPickSel[v];cxModalCallPick();break;
 case "call-pick-all":{var _g=cxConvTitle().group;
   if(_g)_g.members.forEach(function(id){if(id!=="me")cxCallPickSel[id]=true});
   cxModalCallPick();break}
 case "call-pick-clear":cxCallPickSel={};cxModalCallPick();break;
 case "call-pick-group":cxStartCall(cxConv.slice(2),cxCallPickKind,false);break;
 case "call-pick-start":cxStartPickedCall();break;
 case "call-person":cxStartCall(v,el.getAttribute("data-k")||"voice",false);break;
 case "call-hang":cxEndCall(false);break;
 case "call-mute":if(cxCall){cxCall.muted=!cxCall.muted;
   if(cxCall.stream)cxCall.stream.getAudioTracks().forEach(function(t){t.enabled=!cxCall.muted});
   el.classList.toggle("on",cxCall.muted);
   toast(cxCall.muted?"已静音":"已取消静音")}break;
 case "call-speaker":if(cxCall){cxCall.speaker=!cxCall.speaker;
   el.classList.toggle("on",cxCall.speaker);
   toast(cxCall.speaker?"扬声器开":"听筒模式")}break;
 case "call-cam":if(cxCall){cxCall.cam=!cxCall.cam;
   if(cxCall.stream)cxCall.stream.getVideoTracks().forEach(function(t){t.enabled=cxCall.cam});
   el.classList.toggle("on",cxCall.cam);
   toast(cxCall.cam?"摄像头开":"摄像头关")}break;
 case "group-set":cxModalGroupSet(cxConv.slice(2));break;
 case "group-set-id":cxModalGroupSet(v);break;
 case "gs-admin":{var g2=cxGroup(v),pid=el.getAttribute("data-p");
  g2.admins=g2.admins||[];var i2=g2.admins.indexOf(pid);
  if(i2>=0)g2.admins.splice(i2,1);else g2.admins.push(pid);
  save();cxModalGroupSet(v);
  toast(i2>=0?"已取消群管理员":"已设为群管理员");break}
 case "gs-kick":{var g3=cxGroup(v),pid3=el.getAttribute("data-p");
  g3.members=g3.members.filter(function(id){return id!==pid3});
  g3.admins=(g3.admins||[]).filter(function(id){return id!==pid3});
  cxPushMsg("g:"+v,{from:"me",kind:"sys",text:cxPerson(pid3).name+" 已被移出群聊"});
  save();cxModalGroupSet(v);toast("已移出");break}
 case "gs-save":{var g4=cxGroup(v);
  g4.name=($("#gs-name").value||g4.name).trim()||g4.name;
  g4.notice=($("#gs-notice").value||"").trim();
  var add=cxChecked("gs-mem").filter(function(id){return g4.members.indexOf(id)<0});
  add.forEach(function(id){g4.members.push(id)});
  if(add.length)cxPushMsg("g:"+v,{from:"me",kind:"sys",
   text:add.map(function(id){return cxPerson(id).name}).join("、")+" 加入群聊"});
  save();closeModal();render();toast("群设置已保存");break}
 case "gs-dissolve":{
  if(v==="gall"){toast("集团全员群不能解散");break}
  c.groups=c.groups.filter(function(g){return g.id!==v});
  delete c.msgs["g:"+v];save();closeModal();
  if(cxConv==="g:"+v)cxConv="g:gall";
  render();toast("群已解散");break}
 case "pin-msg":{var g5=cxGroup(cxConv.slice(2));
  if(g5){g5.pinned=v;save();render();toast("已置顶这条消息")}break}
 case "unpin":{var g6=cxGroup(cxConv.slice(2));
  if(g6){g6.pinned="";save();render();toast("已取消置顶")}break}
 case "at-picker":cxModalAt();break;
 case "at-pick":{closeModal();var inp=$("#cxInput");
  if(inp){inp.value+="@"+v+" ";inp.focus()}break}
 case "read-detail":cxModalReadDetail(v);break;
 case "read-remind":{closeModal();
  var m2=cxPushMsg(cxConv,{from:"me",kind:"text",text:"提醒：上面的消息还没看的请尽快看并回复。"});
  render();cxScrollMsgs();cxSimulate(cxConv,m2);toast("已提醒");break}
 case "img-view":{var ms=c.msgs[cxConv]||[];
  var mm2=ms.filter(function(x){return x.id===v})[0];
  var _iu=mm2?cxSafeUrl(mm2.url||cxMemMedia[mm2.id]||"","img"):"";
  if(_iu)showModal('<img src="'+esc(_iu)+'" style="max-width:100%;border-radius:14px" alt="图片">'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);break}
 case "voice-msg":{
  if(cxRec){cxRec.stop();break}
  if(!navigator.mediaDevices||!window.MediaRecorder){
   toast("当前设备不支持录音，请用语音转文字");break}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
   var chunks=[],start=Date.now();
   cxRec=new MediaRecorder(st);
   cxRec.ondataavailable=function(ev){chunks.push(ev.data)};
   cxRec.onstop=function(){st.getTracks().forEach(function(t){t.stop()});
    var dur=Math.max(1,Math.round((Date.now()-start)/1000));
    var blob=new Blob(chunks,{type:cxRec.mimeType||"audio/webm"});
    var r=new FileReader();r.onload=function(){
     var m3=cxPushMsg(cxConv,{from:"me",kind:"voice",
      url:blob.size<2000000?r.result:"",dur:dur});
     if(blob.size>=2000000)cxMemMedia[m3.id]=cxSafeUrl(r.result,"voice");
     cxRec=null;render();cxScrollMsgs();cxSimulate(cxConv,m3);toast("语音已保存在本机（通讯未接通，未发到对方）")};
    r.readAsDataURL(blob)};
   cxRec.start();el.innerHTML='<span class="cx-rec">● 录音中，点此结束发送</span>';
  }).catch(function(){toast("麦克风未授权，无法录语音")});
  break}
 case "voice-play":{var ms2=c.msgs[cxConv]||[];
  var mv=ms2.filter(function(x){return x.id===v})[0];
  var _vu=mv?cxSafeUrl(mv.url||cxMemMedia[mv.id]||"","voice"):"";
  if(_vu){var au=new Audio(_vu);
   (au.play()||Promise.resolve()).catch(function(){toast("语音播放失败")})}break}
 case "speech-text":{
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast("当前浏览器不支持语音转文字，请打字");break}
  var rec=new SR();rec.lang="zh-CN";rec.interimResults=false;
  toast("请说话…");
  rec.onresult=function(ev){var inp2=$("#cxInput");
   if(inp2)inp2.value+=ev.results[0][0].transcript};
  rec.onerror=function(){toast("没听清，请再说一次")};
  rec.start();break}
 case "task-new":cxModalTask();break;
 case "task-save":{
  var title2=($("#tk-title").value||"").trim();
  if(!title2){toast("请填任务标题");break}
  var scope=$("#tk-scope").value,to=[];
  if(scope==="all")to=c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id});
  else if(scope==="managers")to=c.people.filter(function(p){return p.title==="店长"}).map(function(p){return p.id});
  else to=cxChecked("tk-mem");
  if(!to.length){toast("请选择执行人");break}
  var due=($("#tk-due").value||"").replace("T"," ");
  var task={id:uid("tk"),title:title2,desc:($("#tk-desc").value||"").trim(),
   from:"me",to:to,due:due,status:"待完成",doneBy:[],t:localToday()+" "+nowT()};
  c.tasks.unshift(task);
  var tm=cxPushMsg("g:gall",{from:"me",kind:"task",title:title2,
   text:task.desc||title2,due:due,at:to});
  save();closeModal();cxTab="tasks";render();cxSimulate("g:gall",tm);
  toast("任务已发布");break}
 case "task-done":{var t3=c.tasks.filter(function(x){return x.id===v})[0];
  if(t3&&t3.doneBy.indexOf("me")<0){t3.doneBy.push("me");
   if(t3.doneBy.length>=t3.to.length)t3.status="已完成";
   cxPushMsg("g:gall",{from:"me",kind:"sys",text:"任务「"+t3.title+"」我已完成"});
   save();render();toast("已回执完成")}break}
 case "task-remind":{var t4=c.tasks.filter(function(x){return x.id===v})[0];
  if(t4){var rm=cxPushMsg("g:gall",{from:"me",kind:"text",
    text:"催办：任务「"+t4.title+"」还没完成的请尽快处理，截止 "+(t4.due||"尽快")+"。",
    at:t4.to.filter(function(id){return t4.doneBy.indexOf(id)<0})});
   save();toast("已催办");cxSimulate("g:gall",rm)}break}
 case "task-del":c.tasks=c.tasks.filter(function(x){return x.id!==v});
  save();render();toast("任务已删除");break;
 case "toggle-admin":{var p2=cxPerson(v);
  if(p2.id==="me"){toast("自己的管理员不能取消");break}
  p2.admin=!p2.admin;save();render();
  toast(p2.admin?"已设为通讯管理员":"已取消管理员");break}
 case "person-add":window._cxTmpAvatar="";
  cxModalPerson({name:"",store:cxStores()[0]||"",title:"服务员",color:"#a97c3f",online:true},true);break;
 case "person-edit":window._cxTmpAvatar="";cxModalPerson(cxPerson(v),false);break;
 case "person-card":{var p3=cxPerson(v);
  showModal("<h2>成员资料</h2>"
   +'<div class="row" style="gap:16px;align-items:center">'+cxAva(p3,"lg")
   +'<span><b style="font-size:21px">'+esc(p3.name)+"</b>"
   +(p3.nick&&p3.nick!==p3.name?' <span class="muted">'+esc(p3.nick)+"</span>":"")
   +"<br>"+cxTag(p3)+'<br><span class="muted">'+esc(p3.sign||"")+"</span>"
   +'<br><span class="muted">'+(p3.online?"在线":"离线")
   +(p3.phone?" · "+esc(maskPhone(p3.phone)):"")+"</span></span></div>"
   +'<div class="foot" style="flex-wrap:wrap">'
   +(p3.id!=="me"?'<button class="btn pri" data-cact="chat-with" data-v="'+esc(p3.id)+'">私聊</button>'
     +'<button class="btn" disabled title="未接通">语音通话·未接通</button>'
     +'<button class="btn" disabled title="未接通">视频通话·未接通</button>'
     +'<button class="btn cx-sos" disabled title="未接通">紧急呼叫·未接通</button>':"")
   +'<button class="btn" data-cact="person-edit" data-v="'+esc(p3.id)+'">改头衔资料</button>'
   +'<button class="btn" data-act="close">关闭</button></div>',true);break}
 case "person-save":{
  var name3=($("#pe-name").value||"").trim();
  if(!name3){toast("请填姓名");break}
  var p4=v?cxPerson(v):{id:uid("p"),avatar:""};
  p4.name=name3;p4.nick=($("#pe-nick").value||"").trim();
  p4.store=($("#pe-store").value||"").trim();
  p4.title=($("#pe-title").value||"").trim();
  p4.dept=($("#pe-dept").value||"").trim();
  p4.phone=($("#pe-phone").value||"").trim();
  if(p4.phone&&!/^[0-9+\- ]{7,20}$/.test(p4.phone)){toast("手机号不对，填7-20位号码");break}
  if(p4.phone&&c.people.some(function(x){return x.id!==p4.id&&x.phone===p4.phone})){
   toast("这个手机号已经有人员在用，换一个号码");break}
  p4.contact=(($("#pe-contact")||{}).value||"").trim();
  var pePass=(($("#pe-pass")||{}).value||"");
  if(pePass&&pePass.length<6){toast("登录密码至少6位");break}
  if(pePass)p4.passHash=personPassHash(p4.id,pePass);
  [["discMin","#pe-discmin"],["discAmt","#pe-discamt"],["roundAmt","#pe-roundamt"]]
   .forEach(function(f){var v2=limNum(($(f[1])||{}).value);
    if(v2==null)delete p4[f[0]];else p4[f[0]]=v2});
  if(p4.discMin!=null&&(p4.discMin<1||p4.discMin>100)){toast("最低折扣填1-100，如80=最低8折");break}
  if((p4.discAmt!=null&&p4.discAmt<0)||(p4.roundAmt!=null&&p4.roundAmt<0)){toast("折扣/抹零上限不能为负");break}
  p4.sign=($("#pe-sign").value||"").trim();
  p4.color=$("#pe-color").value;p4.admin=$("#pe-admin").checked;
  p4.online=$("#pe-online").checked;
  if(window._cxTmpAvatar)p4.avatar=window._cxTmpAvatar;
  if(!v){c.people.push(p4);
   var gall2=cxGroup("gall");
   if(gall2&&gall2.members.indexOf(p4.id)<0)gall2.members.push(p4.id)}
  save();closeModal();render();toast("成员资料已保存");break}
 case "person-del":{
  c.people=c.people.filter(function(p){return p.id!==v});
  c.groups.forEach(function(g){g.members=g.members.filter(function(id){return id!==v});
   g.admins=(g.admins||[]).filter(function(id){return id!==v})});
  c.contactGroups.forEach(function(cg){
   cg.members=cg.members.filter(function(id){return id!==v})});
  save();closeModal();render();toast("成员已删除");break}
 case "cgroup-new":cxModalCGroup(null);break;
 case "cgroup-edit":cxModalCGroup(c.contactGroups.filter(function(x){return x.id===v})[0]);break;
 case "cgroup-save":{
  var cgName=($("#cg-name").value||"").trim();
  if(!cgName){toast("请填分组名称");break}
  var cgMem=cxChecked("cg-mem");
  if(v){var cg=c.contactGroups.filter(function(x){return x.id===v})[0];
   cg.name=cgName;cg.members=cgMem}
  else c.contactGroups.push({id:uid("cg"),name:cgName,members:cgMem});
  save();closeModal();render();toast("分组已保存");break}
 case "cgroup-del":
  c.contactGroups=c.contactGroups.filter(function(x){return x.id!==v});
  save();closeModal();render();toast("分组已删除");break;
 case "cgroup-chat":{var cg2=c.contactGroups.filter(function(x){return x.id===v})[0];
  if(!cg2||!cg2.members.length){toast("分组里还没有人");break}
  var exist=c.groups.filter(function(g){return g.name===cg2.name+"群"})[0];
  if(!exist){exist={id:uid("g"),name:cg2.name+"群",kind:"group",
    members:["me"].concat(cg2.members),owner:"me",admins:[],notice:"",pinned:""};
   c.groups.push(exist);save()}
  cxConv="g:"+exist.id;cxTab="chat";render();break}
 case "clock-in":{
  c.attend.push({id:uid("at"),personId:"me",date:localToday(),in:nowT(),out:"",store:cxMe().store});
  cxPushMsg("g:gall",{from:"me",kind:"sys",
   text:cxMe().name+" 上班打卡 "+nowT()});
  save();render();toast("上班打卡成功 "+nowT());break}
 case "clock-out":{
  var a2=c.attend.filter(function(x){return x.personId==="me"&&x.date===localToday()})[0];
  if(a2)a2.out=nowT();save();render();toast("下班打卡成功 "+nowT());break}
 case "approve-new":cxModalApproveNew();break;
 case "approve-save":{
  var reason=($("#ap-reason").value||"").trim();
  if(!reason){toast("请填事由");break}
  var ap={id:uid("ap"),personId:"me",type:$("#ap-type").value,
   from:$("#ap-from").value,to:$("#ap-to").value,
   days:parseFloat($("#ap-days").value)||0,reason:reason,
   status:"待审批",approver:"",reply:"",t:localToday()+" "+nowT()};
  c.approvals.unshift(ap);
  cxPushMsg("g:gmgr",{from:"me",kind:"text",
   text:"提交"+ap.type+"申请："+ap.from+" 至 "+ap.to+"，"+reason+"。请管理员审批。",
   at:c.people.filter(function(p){return p.admin&&p.id!=="me"}).map(function(p){return p.id})});
  save();closeModal();render();toast("申请已提交，等待审批");break}
 case "approve-yes":case "approve-no":{
  var ap2=c.approvals.filter(function(x){return x.id===v})[0];
  if(ap2){ap2.status=act==="approve-yes"?"已通过":"已拒绝";ap2.approver="me";
   ap2.reply=act==="approve-yes"?"同意，注意交接。":"暂不同意，请调整后重新申请。";
   if(ap2.personId!=="me")cxPushMsg("p:"+ap2.personId,{from:"me",kind:"text",
    text:"你的"+ap2.type+"申请"+ap2.status+"。"+ap2.reply});
   save();render();toast("已"+ap2.status)}break}
 case "shift-add":cxModalShiftAdd();break;
 case "shift-save":{
  var mem2=cxChecked("sh-mem");
  if(!mem2.length){toast("请选择员工");break}
  var dt=$("#sh-date").value,st=$("#sh-store").value,sh=$("#sh-shift").value;
  mem2.forEach(function(id){
   c.shifts=c.shifts.filter(function(s){
    return !(s.date===dt&&s.personId===id)});
   c.shifts.push({id:uid("sh"),date:dt,store:st,personId:id,shift:sh})});
  save();closeModal();render();toast("排班已保存");break}
 case "shift-del":c.shifts=c.shifts.filter(function(s){return s.id!==v});
  save();render();toast("已删除该班次");break;
 case "shift-publish":{
  var t0=localToday();
  var lines=cxStores().map(function(st){
   var ss=c.shifts.filter(function(s){return s.date===t0&&s.store===st});
   return st+"："+(ss.length?ss.map(function(s){
    return cxPerson(s.personId).name+" "+s.shift}).join("；"):"未排班")}).join("\n");
  var sm=cxPushMsg("g:gall",{from:"me",kind:"notice",title:"今日排班通知 "+t0,
   text:lines,at:c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id})});
  save();cxConv="g:gall";cxTab="chat";render();cxScrollMsgs();
  cxSimulate("g:gall",sm);toast("排班通知已发布到全员群");break}
 case "profile-save":{var me=cxMe();
  me.name=($("#pf-name").value||me.name).trim()||me.name;
  me.nick=($("#pf-nick").value||"").trim();
  me.store=($("#pf-store").value||"").trim();
  me.title=($("#pf-title").value||"").trim();
  me.dept=($("#pf-dept").value||"").trim();
  me.phone=($("#pf-phone").value||"").trim();
  me.sign=($("#pf-sign").value||"").trim();
  me.color=$("#pf-color").value;
  save();render();toast("资料已保存");break}
 case "avatar-clear":cxMe().avatar="";save();render();toast("已清除头像");break;
 }});

