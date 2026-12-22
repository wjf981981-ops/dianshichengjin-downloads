function __fsh3589(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3590];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3592(L){
L.o8=(orderOf(L.ctx));L.it8=(L.o8.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
L.dn=(L.el.getAttribute("data-n"));
if(L.it8)applyNote(L.it8,"method");
S.settings.customMethods=(S.settings.customMethods||[]).filter(function(x){return x!==L.dn});
if(L.it8){L.it8.note=(L.it8.note||"").split(/\s+/).filter(function(w){return w&&w!==L.dn}).join(" ");
     noteModal(L.it8,L.ctx,"method")}
save();
toast("已删除自定义做法："+L.dn);
return null
}
function __fsh3591(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3592];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3594(L){
handoverModal();
return null
}
function __fsh3593(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3594];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3596(L){
L._st3=(shiftStats());L._ex3=(handoverExtra());L._ht=(handoverText(L._st3,L._ex3));
window._hoStash=L._ex3;
_printNowText=L._ht;
log("打印交班单","本班实收 "+money(L._st3.paid)+"（只打印，未交班）");
save();
showModal("<h2>交班单预览</h2>"+receiptHtml(L._ht)
    +'<div class="foot"><button class="btn" data-act="handover">返回交班</button>'
    +'<button class="btn teal big" data-act="print-now">打印交班单</button></div>',true);
renderQrs();
return null
}
function __fsh3595(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3596];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3598(L){
L._hoRes=(parseFloat(($("#ho-reserve")||{}).value));
if(L._hoRes<0){toast("备用金不能小于 0，填 0 或正数");return null}
saveHandover(false,false);
closeModal();
render();
return null
}
function __fsh3597(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3598];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3600(L){
if(!isBossRole()){toast("反结班要老板权限，员工不能撤回交班");return null}
L.lastHo=(lastHandoverToday());
if(!L.lastHo){toast("今天还没有交班记录");return null}
if(L.el.getAttribute("data-confirm")!=="1"){
    L.el.setAttribute("data-confirm","1");L.el.textContent="再点一次确认反结班";
    toast("反结班会撤回 "+L.lastHo.time+" 的交班，恢复上一班次，再点一次确认");return null}
S.handovers=S.handovers.filter(function(h){return h.id!==L.lastHo.id});
if(Array.isArray(S.shiftReserves))
    S.shiftReserves=S.shiftReserves.filter(function(r){
     return !(r.date===today()&&r.shiftNo>shiftNoToday())});
S.bills.forEach(function(b){
    if(billBizDate(b)===today()&&b.shiftNo&&b.shiftNo>shiftNoToday()){
     b.shiftNo=shiftNoToday();b.shift=currentShiftLabel()}});
log("反结班","老板撤回 "+L.lastHo.time+" 交班，恢复"+currentShiftLabel());
opLog(loginPersonName()||"老板","老板","反结班","—",0,
    "撤回 "+L.lastHo.time+" 交班记录，恢复"+currentShiftLabel());
save();
closeModal();
view="biz";
render();
toast("已反结班，恢复"+currentShiftLabel());
return null
}
function __fsh3599(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3600];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3602(L){
if(L.el.getAttribute("data-act")==="handover-print"){
    L.__up._hoRes2=(parseFloat(($("#ho-reserve")||{}).value));
    if(L.__up._hoRes2<0){toast("备用金不能小于 0，填 0 或正数");return null}
    window._hoStash=handoverExtra();
    L.__up._st2=(shiftStats());L.__up._diff2=(handoverCashDiff(L.__up._st2,window._hoStash));
    if(L.__up._diff2!==0&&!window._hoStash.diffReason){
     toast("现金差额 "+money(L.__up._diff2)+"，先选/填现金长短款原因才能交班");return null}
    if(unsettledModal("handover"))return null}
if(window._handoverBusy&&Date.now()-window._handoverBusy<5000)return null
window._handoverBusy=Date.now();
saveHandover(true,true);
autoBackupOnHandover();
window._hoStash=null;
L.hml=(merchantLoggedStore());
if(L.hml){log("交班退出",L.hml.storeName+" 商户ID "+L.hml.merchantId);
    opLog(loginPersonName()||L.hml.account||"商户","商户","交班退出","—",0,"交班完成自动退出，接班人重新登录")}
setMerchantSession(null);
loginSetup=null;
loginErr="";
}
function __fsc3603(L){
if(testMode){/* 审计189 等IDB落盘再重载退出测试店 */
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();return null}
closeModal();
view="home";
render();
viewTop();
toast("交班完成，交班单已打印，请接班人登录");
return null
}
function __fsh3601(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3602,__fsc3603];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3605(L){
if(!Array.isArray(S.reviews))S.reviews=[];
L.rvText=($("#rv2-text").value.trim());
if(!L.rvText){toast("填评价内容");return null}
S.reviews.unshift({id:uid("rv"),platform:$("#rv2-platform").value,
 name:$("#rv2-name").value.trim()||"顾客",
 stars:Math.min(5,Math.max(1,parseInt($("#rv2-stars").value,10)||5)),
 text:L.rvText,reply:"",time:today()+" "+nowT()});
save();
render();
revealId("mktWecom");
toast("评价已录入");
return null
}
function __fsh3604(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3605];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3607(L){
L.rvr=((S.reviews||[]).filter(function(x){return x.id===L.id})[0]);
L.rvIn=($("#rv-reply-"+L.id));
if(!L.rvr||!L.rvIn||!L.rvIn.value.trim()){toast("填回复内容");return null}
L.rvr.reply=L.rvIn.value.trim();
save();
render();
revealId("mktWecom");
toast("已回复");
return null
}
function __fsh3606(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3607];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3609(L){
peopleTab=L.el.getAttribute("data-v")||"archive";
render();
return null
}
function __fsh3608(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3609];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3611(L){
openingModal();
return null
}
function __fsh3610(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3611];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3613(L){
ensureStockCfg();
L.opDate=($("#op-date").value||localToday());
L.opTotal=(0);L.opN=(0);
S.inventory.forEach(function(i){
    var q=parseFloat(($("#op-qty-"+i.id)||{}).value);
    var c=parseFloat(($("#op-cost-"+i.id)||{}).value);
    if(isNaN(q)||q<0)q=0;
    if(isNaN(c)||c<0)c=i.cost||0;
    i.batches=q>0?[{qty:r2(q),price:c,expire:i.expire||"",
     inAt:"期初",wh:i.warehouse||"后厨仓"}]:[];
    i.qty=r2(q);i.cost=c;invSync(i);
    if(q>0){L.opN++;L.opTotal+=q*c;
     stockLedgerAdd("期初库存",i,q,"期初建账 "+L.opDate,r2(q*c))}});
S.stockOpening={date:L.opDate,at:localToday()+" "+nowT(),
    total:r2(L.opTotal),items:L.opN,by:loginPersonName()||""};
log("期初建账",L.opDate+" "+L.opN+" 种原料 期初值 "+money(L.opTotal));
save();
closeModal();
render();
toast("期初建账完成："+L.opN+" 种原料，期初库存值 "+money(L.opTotal));
return null
}
function __fsh3612(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3613];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3615(L){
calcPress(L.el.getAttribute("data-v"));
return null
}
function __fsh3614(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3615];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3617(L){
calcExpr="";
render();
return null
}
function __fsh3616(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3617];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3619(L){
calcExpr=L.el.getAttribute("data-v")||"";
render();
return null
}
function __fsh3618(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3619];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3621(L){
calcHist=[];
render();
toast("计算记录已清");
return null
}
function __fsh3620(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3621];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3623(L){
L.cr=(calcEval(calcExpr));
if(L.cr==null){toast("先算出一个结果再复制");return null}
L.ct2=(calcFmt(L.cr).replace(/,/g,""));
if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(L.ct2).then(function(){toast("结果已复制："+L.ct2)},
     function(){toast("复制没成功，结果是 "+L.ct2)});
   else toast("结果是 "+L.ct2);
return null
}
function __fsh3622(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3623];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3625(L){
S.store.name=$("#sys-name").value.trim()||S.store.name;
S.store.phone=$("#sys-phone").value.trim();
S.store.address=$("#sys-addr").value.trim();
render();
toast("店面信息已保存");
return null
}
function __fsh3624(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3625];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3627(L){
opPerson=L.el.getAttribute("data-v")||"全部";
render();
L.opEl=(document.getElementById("accountOps"));
if(L.opEl)L.opEl.scrollIntoView({block:"start"});
return null
}
function __fsh3626(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3627];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3629(L){
opType=L.el.getAttribute("data-v")||"全部";
render();
L.opEl2=(document.getElementById("accountOps"));
if(L.opEl2)L.opEl2.scrollIntoView({block:"start"});
return null
}
function __fsh3628(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3629];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3631(L){
L.pc8=(ensurePriceCfg());
L.pc8.decimals=parseInt($("#pp-decimals").value,10)||2;
L.pc8.taxRate=Math.max(0,parseFloat($("#pp-tax-rate").value)||0);
L.pc8.activityOn=$("#pp-activity").checked;
L.pc8.groupOn=$("#pp-group").checked;
L.pc8.specOn=$("#pp-spec").checked;
L.pc8.packOn=$("#pp-pack").checked;
L.pc8.taxIncluded=$("#pp-tax-included").checked;
L.pc8.minQtyOn=$("#pp-min-qty").checked;
L.pc8.maxQtyOn=$("#pp-max-qty").checked;
L.pc8.showMemberPrice=$("#pp-show-member").checked;
log("价格参数","保存价格参数");
save();
render();
toast("价格参数已保存");
return null
}
function __fsh3630(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3631];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3633(L){
ensureReserveCfg();
L.tt=($("#tk-title").value.trim());
if(!L.tt){toast("填任务内容");return null}
S.reserveTasks.unshift({id:uid("rt"),title:L.tt,type:$("#tk-type").value,
   cust:$("#tk-cust").value.trim(),due:$("#tk-due").value||today(),
   owner:$("#tk-owner").value.trim()||"店长",priority:$("#tk-priority").value,done:false});
render();
toast("任务已添加");
return null
}
function __fsh3632(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3633];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3635(L){
L.td=(S.reserveTasks.filter(function(x){return x.id===L.id})[0]);
if(L.td)L.td.done=true;
render();
toast("任务已完成");
return null
}
function __fsh3634(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3635];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3637(L){
S.reserveTasks=S.reserveTasks.filter(function(x){return x.id!==L.id});
render();
toast("任务已删除");
return null
}
function __fsh3636(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3637];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3639(L){
ensureReserveCfg();
$$("[data-sales-target]").forEach(function(inp){
   var tg=S.salesTargets.filter(function(x){
    return x.name===inp.getAttribute("data-sales-target")})[0];
   if(tg)tg.target=parseFloat(inp.value)||0});
render();
toast("销售目标已保存");
return null
}
function __fsh3638(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3639];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3641(L){
S.bossAI.trialStart=today();
log("老板AI管家试用","开始 "+S.bossAI.trialDays+" 天");
render();
toast("免费试用已开通，"+S.bossAI.trialDays+" 天内全部功能可用");
return null
}
function __fsh3640(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3641];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3643(L){
L.bp2=(S.bossAI);
showModal("<h2>付费解锁老板AI管家</h2>"
    +'<div class="paywall" style="padding:10px 0"><div class="pw-price">'+L.bp2.price
    +'<span style="font-size:16px;color:var(--muted)"> / '+esc(L.bp2.period)+"</span></div>"
    +(safeQr(S.store.qr)?'<img loading="lazy" src="'+esc(safeQr(S.store.qr))+'" alt="收款二维码" style="width:170px;height:170px;object-fit:contain;margin:16px auto;display:block">'
      :'<p class="muted">扫码付款</p>')
    +'</div>'
    +'<label class="f"><span>解锁码</span><input id="boss-unlock-code" placeholder="解锁码" aria-label="解锁码"></label>'
    +'<div class="foot"><button class="btn" data-act="close">稍后再说</button>'
    +'<button class="btn pri big" data-act="boss-unlock">确认解锁</button></div>');
return null
}
function __fsh3642(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3643];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3645(L){
if(S.bossAI.unlockCode&&$("#boss-unlock-code").value.trim()===S.bossAI.unlockCode){
    S.bossAI.unlocked=true;log("老板AI管家解锁","付费开通");
    closeModal();view="boss";render();toast("解锁成功，老板AI管家全部功能已开通")}
   else toast(S.bossAI.unlockCode?"解锁码不对":"未开通");
return null
}
function __fsh3644(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3645];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3647(L){
if(!canManagePeople()){toast("没有人员管理权限");return null}
L.rn2=((($("#role-new-name")||{}).value||"").trim());
if(!L.rn2){toast("填角色名");return null}
L.rnNorm=(L.rn2.replace(/[\s\u200b-\u200f\ufeff]/g,""));
if(["集团总经理","老板","总经理","老板娘","店长"].indexOf(L.rnNorm)>=0
    ||roleByName(L.rnNorm)){toast("这个角色名不能用");return null}
L.rn2=L.rnNorm;
if(roleByName(L.rn2)){toast("这个角色已存在");return null}
staffRolesEnsure().push({id:uid("role"),name:L.rn2,builtin:false,
    perms:rolePerms(["biz","chat"],["order"])});
staffRolesEnsure();
save();
render();
toast("自定义角色「"+L.rn2+"」已建，勾权限后绑员工");
return null
}
function __fsh3646(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3647];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3649(L){
if(!canManagePeople()){toast("没有人员管理权限");return null}
S.staffRoles=staffRolesEnsure().filter(function(r){return r.id!==L.id});
save();
render();
toast("角色已删除");
return null
}
function __fsh3648(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3649];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3651(L){
if(!canManagePeople()){toast("没有人员管理权限");return null}
L.ru=(roleById(L.id));
if(!L.ru)return null
_rolePreview=L.ru.name;
try{ipcSessionSync()}catch(e){}
view="home";
render();
viewTop();
toast("正在预览「"+L.ru.name+"」职务，没权限的模块已隐藏，点顶部条退出预览");
return null
}
function __fsh3650(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3651];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3653(L){
rolePreviewExit();
return null
}
function __fsh3652(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3653];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3655(L){
L.cpr=((cxEnsure().msgs["g:gall"]||[])
    .filter(function(m){return m.id===L.id})[0]);
if(L.cpr){L.cpr.readBy=L.cpr.readBy||[];
    if(L.cpr.readBy.indexOf("me")<0)L.cpr.readBy.push("me");save()}
closeModal();
render();
setTimeout(cxGroupPopupCheck,300);
return null
}
function __fsh3654(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3655];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3657(L){
closeModal();
return null
}
function __fsh3656(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3657];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3659(L){
closeModal();
view="chat";
cxTab="chat";
cxConv="g:gall";
cxMarkRead("g:gall");
render();
return null
}
function __fsh3658(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3659];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3661(L){
L.cn=(cxCatchUp());
render();
toast(L.cn?("补收完成，"+L.cn+" 条集团消息未读"):"补收完成，没有未读集团消息");
return null
}
function __fsh3660(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3661];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3663(L){
demoClearConfirm();
return null
}
function __fsh3662(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3663];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3665(L){
doClearDemoData();
return null
}
function __fsh3664(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3665];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3667(L){
formalBizConfirm();
return null
}
function __fsh3666(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3667];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3669(L){
doFormalBiz(true);
return null
}
function __fsh3668(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3669];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3671(L){
doFormalBiz(false);
return null
}
function __fsh3670(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3671];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3673(L){
restoreDemoConfirm();
return null
}
function __fsh3672(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3673];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3675(L){
doRestoreDemo();
return null
}
function __fsh3674(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3675];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3677(L){
fullResetConfirm();
return null
}
function __fsh3676(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3677];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3679(L){
doFullReset();
return null
}
function __fsh3678(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3679];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleStaffOpsAct=Object.create(null);
__T_handleStaffOpsAct["clock-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh3562(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["sys-brand-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3564(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["waiter-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3566(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["waiter-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh3568(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["waiter-inc"]=function(Lup,act,el,id,ctx,t,e){return __fsh3570(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["waiter-dec"]=function(Lup,act,el,id,ctx,t,e){return __fsh3572(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["waiter-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3574(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["waiter-submit"]=function(Lup,act,el,id,ctx,t,e){return __fsh3576(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleStaffOpsAct["copy-text"]=function(Lup,act,el,id,ctx,t,e){return __fsh3579(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["ime-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3581(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["ime-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3583(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["boss-ask-send"]=function(Lup,act,el,id,ctx,t,e){return __fsh3585(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["boss-voice"]=function(Lup,act,el,id,ctx,t,e){return __fsh3587(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["method-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3589(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["method-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3591(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["handover"]=function(Lup,act,el,id,ctx,t,e){return __fsh3593(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleStaffOpsAct["handover-print-only"]=function(Lup,act,el,id,ctx,t,e){return __fsh3595(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["handover-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3597(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["handover-undo"]=function(Lup,act,el,id,ctx,t,e){return __fsh3599(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["handover-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3601(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["review-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3604(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["review-reply"]=function(Lup,act,el,id,ctx,t,e){return __fsh3606(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["people-tab"]=function(Lup,act,el,id,ctx,t,e){return __fsh3608(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["opening-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3610(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleStaffOpsAct["opening-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3612(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["calc-key"]=function(Lup,act,el,id,ctx,t,e){return __fsh3614(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["calc-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3616(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["calc-hist"]=function(Lup,act,el,id,ctx,t,e){return __fsh3618(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["calc-hist-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3620(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["calc-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh3622(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["store-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3624(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["op-person"]=function(Lup,act,el,id,ctx,t,e){return __fsh3626(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleStaffOpsAct["op-type"]=function(Lup,act,el,id,ctx,t,e){return __fsh3628(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["price-params-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3630(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["task-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3632(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["task-done"]=function(Lup,act,el,id,ctx,t,e){return __fsh3634(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["task-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3636(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["sales-target-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3638(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["boss-trial"]=function(Lup,act,el,id,ctx,t,e){return __fsh3640(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["boss-pay"]=function(Lup,act,el,id,ctx,t,e){return __fsh3642(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleStaffOpsAct["boss-unlock"]=function(Lup,act,el,id,ctx,t,e){return __fsh3644(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["role-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3646(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["role-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3648(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["role-use"]=function(Lup,act,el,id,ctx,t,e){return __fsh3650(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["role-preview-exit"]=function(Lup,act,el,id,ctx,t,e){return __fsh3652(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["cx-popup-read"]=function(Lup,act,el,id,ctx,t,e){return __fsh3654(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["cx-popup-later"]=function(Lup,act,el,id,ctx,t,e){return __fsh3656(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["cx-popup-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh3658(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleStaffOpsAct["cx-catchup"]=function(Lup,act,el,id,ctx,t,e){return __fsh3660(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["demo-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3662(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["demo-clear-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3664(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["formal-biz"]=function(Lup,act,el,id,ctx,t,e){return __fsh3666(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["formal-clear-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3668(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["formal-direct-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3670(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["demo-restore"]=function(Lup,act,el,id,ctx,t,e){return __fsh3672(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["demo-restore-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3674(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleStaffOpsAct["full-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh3676(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["full-reset-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3678(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleStaffOpsAct["boss-ask"]=__T_handleStaffOpsAct["boss-ask-send"];__T_handleStaffOpsAct["handover-force"]=__T_handleStaffOpsAct["handover-print"];
function handleStaffOpsAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleStaffOpsAct,L.act)?__T_handleStaffOpsAct[L.act]:__T_handleStaffOpsAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
