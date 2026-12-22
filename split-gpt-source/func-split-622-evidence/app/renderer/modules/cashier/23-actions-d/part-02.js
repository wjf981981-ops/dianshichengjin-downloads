/* split-deep2: modules/cashier/23-actions-d.js 第633-1320行 (part 2/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：桌台营业模块动作（原 switch 内分支原样搬出） */
function __fsc3681(L){
goBack();
return null
}
function __fsh3680(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3681];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3683(L){
L.gv=(L.el.getAttribute("data-v"));
if(L.gv==="custom"){L.gv="system";
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel.system="自定义系统"}
if(typeof secCan==="function"&&!secCan(L.gv==="supply"?"group":L.gv)){
    toast("当前身份没有这个模块权限");return null}
view=L.gv;
if(view==="supply"){view="group";grpTab="supply"}
preOrderCtx=null;
dishQ="";
fastQ="";
L._gs=($("#globalSearch"));
if(L._gs)L._gs.value="";
if(typeof renderGlobalResults==="function")renderGlobalResults("");
if(view!=="biz"){curTable=null;mergeMode="";mergeSel=[]}
if(view==="apply")applyDoneId="";
if(view==="tools")toolSel="";
try{history.replaceState(null,"",view==="apply"?"#apply":location.pathname+location.search)}catch(e2){}
render();
viewTop();
requestAnimationFrame(viewTop);
return null
}
function __fsh3682(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3683];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3685(L){
closeModal();
view="system";
render();
return null
}
function __fsh3684(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3685];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3687(L){
areaF=L.el.getAttribute("data-a");
selTableId="";
expandedTableId="";
lastTableClick={id:"",at:0};
render();
return null
}
function __fsh3686(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3687];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3689(L){
L.ont=(tableById(L.id));
if(L.ont)openTableModal(L.ont);
return null
}
function __fsh3688(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3689];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3691(L){
L.allOn=(L.el.checked);
document.querySelectorAll(".transfer-item").forEach(function(x){x.checked=L.allOn});
if(L.allOn)document.querySelectorAll(".transfer-qty").forEach(function(q){
     q.value=q.getAttribute("max")});
return null
}
function __fsh3690(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3691];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3693(L){
transferDishModal();
return null
}
function __fsh3692(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3693];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3695(L){
L.srcT=(tableById(L.id));L.dstT=(tableById(window._splitTo));
if(!L.srcT||!L.dstT){toast("桌台不对");return null}
L.picks=([].slice.call(document.querySelectorAll(".transfer-item:checked"))
    .map(function(x){var i=+x.getAttribute("data-i");
     var qEl=document.querySelector('.transfer-qty[data-i="'+i+'"]');
     return{i:i,qty:Math.max(1,parseInt(qEl&&qEl.value,10)||1)}})
    .sort(function(a,b){return b.i-a.i}));
if(!L.picks.length){toast("先勾选要转走的菜");return null}
L.dstT.order=L.dstT.order||[];
L.movedNames=([]);L.movedItems=([]);
}
function __fsc3696(L){
L.picks.forEach(function(pk){var it=L.srcT.order[pk.i];if(!it)return;
    var q=Math.min(pk.qty,it.qty);
    var movedMoves=splitStkMovesForTransfer(it,q);
    var copy=JSON.parse(JSON.stringify(it));copy.qty=q;
    if(movedMoves)copy._stkMoves=movedMoves;else delete copy._stkMoves;
    var ex=L.dstT.order.filter(function(y){return y.key===copy.key&&y.status===copy.status&&isGiftItem(y)===isGiftItem(copy)})[0];
    if(ex){ex.qty+=q;mergeStkMovesInto(ex,copy._stkMoves)}
    else{if(L.dstT.order.some(function(y){return y.key===copy.key}))copy.key=uid("i");L.dstT.order.push(copy)}
    it.qty-=q;if(it.qty<=0)L.srcT.order.splice(pk.i,1);
    L.movedNames.push(copy.name+"×"+q);L.movedItems.push(copy)});
if(L.dstT.status!=="busy"){L.dstT.status="busy";L.dstT.people=L.dstT.people||2;
    L.dstT.openAt=L.dstT.openAt||nowT();L.dstT.openedAt=L.dstT.openedAt||nowT()}
L.srcT.prebillAt="";
L.srcT.prebillSig="";
L.dstT.prebillAt="";
L.dstT.prebillSig="";
L.sentMoved=(L.movedItems.filter(function(x){return cartSentLike(x)}));
}
function __fsc3697(L){
if(L.sentMoved.length){
    L.__up.tcT=(ensureTicketCfg("return"));L.__up.colsT=(tkCols(L.__up.tcT));
    L.__up.tLines=(tkHead(L.__up.tcT,"转菜单",[["原桌："+tableLabel(L.srcT),"转到："+L.dstT.name],
     ["日期："+today(),"时间："+nowT()]],false));
    L.__up.tLines.push(tkSep(L.__up.tcT));
    L.sentMoved.forEach(function(x){
     L.__up.tLines=L.__up.tLines.concat(tkKV(x.name+" ×"+x.qty,money(x.price*x.qty),L.__up.colsT))});
    enqueuePrint(L.dstT.name+" 转菜单",L.__up.tLines.join("\n"),"厨房",L.dstT.area||"",
     {ticketType:"return"})}
if(!(L.srcT.order||[]).filter(function(i){return i.status!=="returned"}).length){
    if(L.srcT.deposit){L.dstT.deposit=(L.dstT.deposit||0)+L.srcT.deposit;
     depositTransferLedger(L.srcT,L.dstT,L.srcT.deposit,"转菜押金转桌")}
    releaseLinks(L.srcT);L.srcT.status="free";L.srcT.order=[];L.srcT.people=0;
    L.srcT.deposit=0;L.srcT.memberId="";L.srcT.paidAt="";L.srcT.waiter="";
    L.srcT.openedAt="";L.srcT.openedAtISO="";
    if(curTable===L.srcT.id)curTable=L.dstT.id}
log("转菜",tableLabel(L.srcT)+" → "+L.dstT.name+" "+L.movedNames.join("、"));
save();
closeModal();
render();
toast("已转菜到 "+L.dstT.name+"："+L.movedNames.join("、"));
return null
}
function __fsh3694(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3695,__fsc3696,__fsc3697];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3699(L){
L.ot=(tableById(L.id));
if(L.ot.status==="busy"&&!pendingLink){toast(L.ot.name+" 已开台（"+(L.ot.people||0)+"人"+(L.ot.openedAt?"，"+L.ot.openedAt+"开台":"")+"），不能重复开台；改人数请用桌台「改人数」，原订单/押金/开台时间没动");return null}
L._otPpl=(parseInt($("#ot-people").value,10));
if(!(L._otPpl>=1)){toast("就餐人数至少填1人，填0人不会自动变2人，也不会收餐具费；填好人数再开台");L.__up._otp=($("#ot-people"));if(L.__up._otp)L.__up._otp.focus();return null}
if(L.ot.status!=="busy"){L.ot.order=[];L.ot.buffetCare=[];L.ot.buffetSvc=[];L.ot.buffetPatrol=[];L.ot.buffetRating=""}
L.ot.status="busy";
L.ot.paidAt="";
L.ot.prebillAt="";
L.ot.prebillSig="";
L.ot.people=L._otPpl;
L.ot.waiter=$("#ot-waiter").value.trim();
L._otDepOld=(Math.round((+L.ot.deposit||0)*100)/100);
L._otDepMethodOld=(L.ot.depositMethod||"现金");L._otDepTradeOld=(L.ot.depositTradeNo||"");
L.ot.deposit=Math.max(0,Math.round((parseFloat($("#ot-deposit").value)||0)*100)/100);
L.ot.depositMethod=($("#ot-deposit-method")||{}).value||"现金";
}
function __fsc3700(L){
L.ot.depositTradeNo=(($("#ot-deposit-trade")||{}).value||"").trim();
if(L.ot.deposit>L._otDepOld)
    depositLedgerAdd("收押金",Math.round((L.ot.deposit-L._otDepOld)*100)/100,
     L.ot.depositMethod,L.ot.depositTradeNo,"已收",
     {tableId:L.ot.id,table:L.ot.name},"开台押金");
   else if(L.ot.deposit<L._otDepOld)
    depositLedgerAdd("退押金",Math.round((L._otDepOld-L.ot.deposit)*100)/100,
     L._otDepMethodOld,L._otDepTradeOld,"已退",
     {tableId:L.ot.id,table:L.ot.name},"开台改小押金退差额");
L.ot.openedAt=nowT();
L.ot.openedAtISO=new Date().toISOString();
curTable=L.id;
L.ot.memberId=pendingMemberId||L.ot.memberId||"";
pendingMemberId="";
addTableware(L.ot,L.ot.people,$("#ot-tableware")&&$("#ot-tableware").checked);
syncPerPersonFees(L.ot);
if(pendingLink&&pendingLink.main===L.id){
    applyLink(L.ot,pendingLink.members.map(tableById).filter(Boolean),true);
    log("联台开台",tableLabel(L.ot));pendingLink=null}
opLog(L.ot.waiter||"收银台（老板）",L.ot.waiter?"服务员":"老板","开台",L.ot.name,
    L.ot.deposit||0,"开台 "+L.ot.people+" 人"+(L.ot.deposit?"，押金 "+money(L.ot.deposit):""));
closeModal();
render();
toast(tableLabel(L.ot)+" 已开台"
    +(L.ot.memberId&&memberById(L.ot.memberId)?"，会员 "+memberById(L.ot.memberId).name:"")+"，点菜吧");
return null
}
function __fsh3698(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3699,__fsc3700];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3702(L){
sentViewTable="";
if(curTable)selTableId=curTable;
expandedTableId="";
curTable=null;
lastTableClick={id:"",at:0};
render();
return null
}
function __fsh3701(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3702];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3704(L){
L.free=(S.tables.filter(function(x){return x.id!==L.t.id&&!x.link}));
showModal("<h2>转台 / 并台</h2>"
    +'<div class="row">'+L.free.map(function(x){
      var _ok=x.status==="busy"||x.status==="free";
      var _lb=x.status==="busy"?"并台":x.status==="free"?"空闲"
       :x.status==="paid"?"已结账待清台":x.status==="reserved"?"已预订":x.status;
      return '<button class="btn big" data-act="move-to" data-id="'+x.id+'"'
       +(_ok?"":" disabled")+'>'+esc(x.name)+"（"+_lb+"）</button>"}).join("")
    +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true);
return null
}
function __fsh3703(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3704];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3706(L){
L.dest=(tableById(L.id));
if(!L.dest||!L.t||L.t.status!=="busy"||L.t.link){toast("本桌不在营业中，不能转台/并台");return null}
if(L.dest===L.t||L.dest.link||L.dest.locked||tableCheckoutBusy(L.dest)||tableCheckoutBusy(L.t)){
    toast(L.dest.name+" 正在结账/已锁台/已联台，不能转入");return null}
if(L.dest.status==="paid"){toast(L.dest.name+" 已结账待清台，先清台再转台（防重复营业额）");return null}
if(L.dest.status==="reserved"){toast(L.dest.name+" 已预订，不能转入占用");return null}
}
function __fsc3707(L){
if(L.dest.status!=="busy"&&L.dest.status!=="free"){toast(L.dest.name+" 状态不对，不能转入");return null}
L.wasBusy=(L.dest.status==="busy");
L.moveItems=(JSON.parse(JSON.stringify(L.t.order||[])));
L.moveFrom=({name:L.t.name});
L._moveOwners=(mergeOwnersInto(L.dest,L.t));
L.dest.order=L.dest.order.concat(L.t.order);
repairOrderKeys(L.dest.order);
L.dest.status="busy";
L.dest.paidAt="";
L.dest.prebillAt="";
L.dest.prebillSig="";
L.dest.deposit=(L.dest.deposit||0)+(L.t.deposit||0);
if(L.t.deposit>0)depositTransferLedger(L.t,L.dest,L.t.deposit,L.wasBusy?"并台押金转桌":"转台押金转桌");
if(!L.dest.memberId&&L.t.memberId)L.dest.memberId=L.t.memberId;
L.dest.memberOwners=L._moveOwners;
if(L.wasBusy)L.dest.people=(L.dest.people||0)+(L.t.people||0);
   else{L.dest.people=L.t.people;L.dest.waiter=L.t.waiter;L.dest.openedAt=L.t.openedAt;L.dest.openedAtISO=L.t.openedAtISO||""}
}
function __fsc3708(L){
if(L.wasBusy)releaseLinks(L.t);
   else linkMembers(L.t).forEach(function(x){x.link=L.dest.id});
log(L.wasBusy?"并台":"转台",L.t.name+" → "+L.dest.name);
L.t.order=[];
L.t.status="free";
L.t.people=0;
L.t.deposit=0;
L.t.memberId="";
L.t.memberOwners=[];
L.t.paidAt="";
L.t.prebillAt="";
L.t.prebillSig="";
curTable=L.dest.id;
L.mtc=(ensureTicketCfg("move"));
if(L.mtc.enabled&&L.mtc.autoPrint)
    enqueuePrint((L.wasBusy?"合台单 ":"转台单 ")+L.moveFrom.name+"→"+L.dest.name,
     moveTicketText(L.moveFrom,L.dest,L.wasBusy,L.moveItems),
     "前台",L.dest.area,{auto:true,ticketType:"move"});
closeModal();
render();
toast((L.wasBusy?"已并台到 ":"已转到 ")+L.dest.name);
return null
}
function __fsh3705(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3706,__fsc3707,__fsc3708];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3710(L){
if(L.t.order.filter(function(i){return i.status==="sent"}).length&&orderTotal(L.t.order)>0){
    toast("本桌有未结账菜品，先结账或退菜");return null}
L._clrDep=(depositRefundOnClear(L.t,"清台退押金"));
releaseLinks(L.t);
L.t.status="free";
L.t.order=[];
L.t.people=0;
L.t.deposit=0;
L.t.memberId="";
L.t.memberOwners=[];
L.t.paidAt="";
L.t.prebillAt="";
L.t.prebillSig="";
L.t.buffetCare=[];
L.t.buffetSvc=[];
L.t.buffetPatrol=[];
L.t.buffetRating="";
curTable=null;
render();
toast("已清台"+(L._clrDep?"，退押金 "+money(L._clrDep):""));
return null
}
function __fsh3709(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3710];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3712(L){
if(!L.t.order.length){toast("订单是空的");return null}
S.holds.unshift({id:uid("h"),label:tableLabel(L.t)+" 挂单",time:nowT(),items:L.t.order,tableId:L.t.id,deposit:L.t.deposit,depositMethod:L.t.depositMethod||"现金",depositTradeNo:L.t.depositTradeNo||"",memberId:L.t.memberId||""});
releaseLinks(L.t);
L.t.order=[];
L.t.status="free";
L.t.people=0;
L.t.deposit=0;
L.t.memberId="";
L.t.memberOwners=[];
L.t.paidAt="";
L.t.prebillAt="";
L.t.prebillSig="";
curTable=null;
view="holds";
render();
toast("已挂单");
return null
}
function __fsh3711(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3712];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3714(L){
L._hdDel=(S.holds.filter(function(h){return h.id===L.id})[0]);
L._hdDep=(L._hdDel?Math.round((+L._hdDel.deposit||0)*100)/100:0);
if(L._hdDep>0)depositLedgerAdd("退押金",L._hdDep,L._hdDel.depositMethod||"现金",
    L._hdDel.depositTradeNo||"","已退",{tableId:L._hdDel.tableId||"",table:L._hdDel.label||""},
    "删挂单退押金");
S.holds=S.holds.filter(function(h){return h.id!==L.id});
render();
toast("挂单已删"+(L._hdDep>0?"，退押金 "+money(L._hdDep):""));
return null
}
function __fsh3713(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3714];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3716(L){
L.hd=(S.holds.filter(function(h){return h.id===L.id})[0]);
if(!L.hd){render();return null}
if(L.hd.fast&&S.fastCart.length){toast("当前订单还没结，先挂单或清空再取单");return null}
L.ht0=(L.hd.fast?null:(tableById(L.hd.tableId)||S.tables.filter(function(x){return x.status==="free"})[0]));
if(!L.hd.fast&&(!L.ht0||(L.ht0.status==="busy"&&(L.ht0.order||[]).length))){toast("原桌正在营业，先结账或换空桌再取单");return null}
S.holds=S.holds.filter(function(h){return h.id!==L.id});
}
function __fsc3717(L){
if(L.hd.fast){S.fastCart=L.hd.items;view="fast"}
   else{L.__up.ht=(L.ht0);
     L.__up.ht.order=L.hd.items;L.__up.ht.status="busy";L.__up.ht.people=L.__up.ht.people||2;L.__up.ht.deposit=Math.round(((+L.__up.ht.deposit||0)+(+L.hd.deposit||0))*100)/100;L.__up.ht.depositMethod=L.hd.depositMethod||L.__up.ht.depositMethod||"现金";L.__up.ht.depositTradeNo=L.hd.depositTradeNo||L.__up.ht.depositTradeNo||"";L.__up.ht.openedAt=L.__up.ht.openedAt||nowT();L.__up.ht.openedAtISO=L.__up.ht.openedAtISO||new Date().toISOString();L.__up.ht.memberId=L.hd.memberId||L.__up.ht.memberId||"";
     curTable=L.__up.ht.id;view="biz"}
render();
toast("已取单，继续点菜或结账");
return null
}
function __fsh3715(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3716,__fsc3717];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3719(L){
L.hd2=(S.holds.filter(function(h){return h.id===L.id})[0]);
if(!L.hd2){render();return null}
checkoutModal(L.hd2.items,"hold",L.hd2.label,L.hd2.deposit||0,L.hd2.tableId||"",L.hd2.id);
if(co&&L.hd2.memberId){co.memberId=L.hd2.memberId;
    L.__up.hb=($("#memBar-co"));if(L.__up.hb)L.__up.hb.innerHTML=memBarInner("co",co.memberId);coRecalc()}
save();
return null
}
function __fsh3718(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3719];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3721(L){
_fastCallOpen=false;
deviceTab="caller";
view="devices";
curTable=null;
render();
return null
}
function __fsh3720(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3721];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3723(L){
closeModal();
view="biz";
render();
return null
}
function __fsh3722(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3723];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3725(L){
try{sessionStorage.removeItem("dscj_shift_snooze")}catch(e){}
shiftReserveModalIfNeeded();
return null
}
function __fsh3724(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3725];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3727(L){
try{sessionStorage.setItem("dscj_shift_snooze",today()+"|"+currentShiftLabel())}catch(e){}
closeModal();
render();
toast("开班登记先放首页，点横幅补登记");
return null
}
function __fsh3726(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3727];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3729(L){
L.srAmt=(parseFloat(($("#sr-amount")||{}).value));
if(isNaN(L.srAmt))L.srAmt=0;
if(L.srAmt<0){toast("备用金不能小于 0，填 0 或正数");return null}
if(!Array.isArray(S.shiftReserves))S.shiftReserves=[];
S.shiftReserves=S.shiftReserves.filter(function(r){
    return !(r.date===today()&&r.shiftNo===shiftNoToday())});
S.shiftReserves.unshift({date:today(),shiftNo:shiftNoToday(),
    amount:L.srAmt,by:loginPersonName()||"",at:nowT()});
log("开班登记",currentShiftLabel()+" 备用金 "+money(L.srAmt));
save();
closeModal();
render();
toast("开班登记完成，备用金 "+money(L.srAmt)+"（不算营业额）");
return null
}
function __fsh3728(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3729];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3731(L){
transferModal();
return null
}
function __fsh3730(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3731];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3733(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.tri=(invById($("#tr-item").value));
L.trq=(parseFloat($("#tr-qty").value)||0);
L.trFrom=($("#tr-from").value);L.trKind=($("#tr-kind").value);
L.trTo=(L.trKind==="本店仓库"?$("#tr-to-wh").value
    :$("#tr-to-store").value.trim());
if(!L.tri||L.trq<=0){toast("选原料并填调拨数量");return null}
if(!L.trTo){toast("填调入门店");return null}
if(L.trKind==="本店仓库"&&L.trFrom===L.trTo){
    toast("调出仓和调入仓不能是同一个");return null}
L.trWhQty=(L.trKind==="本店仓库"?invWhQty(L.tri,L.trFrom)
    :r3((L.tri.batches||[]).filter(function(b){return !b.quarantine
      &&(b.wh||L.tri.warehouse||"后厨仓")===L.trFrom})
      .reduce(function(n,b){return n+b.qty},0)));
if(L.trq>L.trWhQty){toast(L.trFrom+" 只有 "+L.trWhQty+L.tri.unit
     +"（"+invWhDist(L.tri)+"）");return null}
L.trNo=("DB"+localToday().replace(/-/g,"")
    +String(S.transfers.length+1).padStart(2,"0"));
L.trAmt=(0);L.trStatus=L.trStatus;L.trAlloc=([]);
}
function __fsc3734(L){
if(L.trKind==="本店仓库"){
    L.trAmt=invMoveWh(L.tri,L.trFrom,L.trTo,L.trq,{alloc:L.trAlloc})||0;
    L.trStatus="已到仓";
    stockLedgerAdd("调拨出库",L.tri,-L.trq,"调拨 "+L.trNo+" · "
     +L.trFrom+" → "+L.trTo,-L.trAmt,{wh:L.trFrom,batchAlloc:L.trAlloc});
    stockLedgerAdd("调拨入库",L.tri,L.trq,"调拨 "+L.trNo+" · "
     +L.trFrom+" → "+L.trTo,L.trAmt,{wh:L.trTo,batchAlloc:L.trAlloc})}
   else{
    L.trAmt=r2(invConsumeWh(L.tri,L.trFrom,L.trq,{alloc:L.trAlloc}));
    L.trStatus="已调出";
    stockLedgerAdd("出库",L.tri,-L.trq,"调拨 "+L.trNo+" · "
     +L.trFrom+" → "+L.trTo,-L.trAmt,{wh:L.trFrom,batchAlloc:L.trAlloc})}
L.trDoc=({id:uid("tr"),no:L.trNo,
    time:localToday()+" "+nowT(),invId:L.tri.id,name:L.tri.name,qty:L.trq,
    unit:L.tri.unit,from:L.trFrom,to:L.trTo,kind:L.trKind,amt:L.trAmt,
    batchAlloc:L.trAlloc,
    note:$("#tr-note").value.trim(),status:L.trStatus});
S.transfers.unshift(L.trDoc);
log("调拨",L.trNo+" "+L.tri.name+" "+L.trq+L.tri.unit+" "
    +L.trFrom+" → "+L.trTo);
save();
closeModal();
stockTab="transfer";
render();
toast(L.trKind==="本店仓库"
    ?"已调到 "+L.trTo+"，"+L.trFrom+" 扣 "+L.trq+L.tri.unit+"、"+L.trTo+" 加 "+L.trq+L.tri.unit
    :"调拨单 "+L.trNo+" 已调出，等对方签收");
return null
}
function __fsh3732(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3733,__fsc3734];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3736(L){
ensureStockCfg();
L.trs=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.trs){toast("调拨单不存在");return null}
if(L.trs.status!=="已调出"){
    toast(L.trs.no+" 已"+L.trs.status+"，不能重复签收");return null}
showModal("<h2>签收调拨单 · "+esc(L.trs.no)+"</h2>"
    +'<p class="muted">'+esc(L.trs.name)+" 调出 "+L.trs.qty+esc(L.trs.unit)
    +" · "+esc(L.trs.from)+" → "+esc(L.trs.to)+"</p>"
    +'<div class="mp-form">'
    +'<label class="f"><span>实收数量</span><input id="tr-recv" type="number" step="0.1" min="0" value="'
    +L.trs.qty+'"></label>'
    +'<label class="f"><span>签收人</span><input id="tr-signer" value="'
    +esc(loginPersonName()||"")+'"></label>'
    +'<label class="f"><span>短收差额处理（实收少于调出时）</span>'
    +'<select id="tr-short-handle"><option>待查</option>'
    +'<option>退回本店</option><option>报损</option></select></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="transfer-sign-do" data-id="'
    +L.trs.id+'">确认签收</button></div>',true);
return null
}
function __fsh3735(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3736];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3738(L){
ensureStockCfg();
L.trs2=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.trs2){toast("调拨单不存在");return null}
if(L.trs2.status!=="已调出"){
    toast(L.trs2.no+" 已"+L.trs2.status+"，不能重复签收");return null}
L.trs2.receivedQty=parseFloat($("#tr-recv").value);
if(isNaN(L.trs2.receivedQty)||L.trs2.receivedQty<0)L.trs2.receivedQty=L.trs2.qty;
L.trs2.receivedQty=Math.min(L.trs2.receivedQty,L.trs2.qty);
L.trs2.signer=$("#tr-signer").value.trim();
L.trs2.signedAt=localToday()+" "+nowT();
L.trs2.status="已签收";
L.trShort=(transferShortageApply(L.trs2,
    ($("#tr-short-handle")||{}).value||"待查"));
log("调拨签收",L.trs2.no+" 实收 "+L.trs2.receivedQty+L.trs2.unit
    +" 签收人 "+L.trs2.signer);
save();
closeModal();
render();
toast(L.trs2.no+" 已签收，实收 "+L.trs2.receivedQty+L.trs2.unit
    +(L.trShort>0?"，短收 "+L.trShort+L.trs2.unit+" · "+L.trs2.shortageStatus:""));
return null
}
function __fsh3737(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3738];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3740(L){
ensureStockCfg();
L.trsh=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.trsh||L.trsh.shortageStatus!=="待查"){
    toast("这张调拨单没有待查短收");return null}
showModal("<h2>处理调拨短收 · "+esc(L.trsh.no)+"</h2>"
    +'<p class="muted">'+esc(L.trsh.name)+" 调出 "+L.trsh.qty+esc(L.trsh.unit)
    +" · 实收 "+L.trsh.receivedQty+esc(L.trsh.unit)
    +" · 短收 "+L.trsh.shortageQty+esc(L.trsh.unit)+"</p>"
    +'<label class="f"><span>差额处理</span><select id="tr-short-handle2">'
    +'<option>退回本店</option><option>报损</option>'
    +'<option>待查</option></select></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="transfer-shortage-do" data-id="'
    +L.trsh.id+'">确认处理</button></div>',true);
return null
}
function __fsh3739(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3740];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3742(L){
ensureStockCfg();
L.trsh2=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.trsh2||L.trsh2.shortageStatus!=="待查"){
    toast("短收已处理，不能重复处理");return null}
L.trHandle=(($("#tr-short-handle2")||{}).value||"待查");
transferShortageApply(L.trsh2,L.trHandle);
save();
closeModal();
render();
toast(L.trsh2.no+" 短收 "+L.trsh2.shortageQty+L.trsh2.unit
    +" · "+L.trsh2.shortageStatus);
return null
}
function __fsh3741(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3742];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3744(L){
ensureStockCfg();
L.tru=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.tru){toast("调拨单不存在或已撤销");return null}
if(L.tru.status==="已签收"){
    toast(L.tru.no+" 对方已签收实收 "+L.tru.receivedQty+L.tru.unit
     +"，不能撤销调拨；短收差额在调拨单上处理");return null}
if(L.tru.status!=="已调出"&&L.tru.status!=="已到仓"){
    toast(L.tru.no+" 当前"+L.tru.status+"，不能撤销");return null}
L.tri2=(invById(L.tru.invId)||invByName(L.tru.name));
if(!L.tri2){toast("原料已删除，撤销不了，先把原料加回来");return null}
}
function __fsc3745(L){
if(L.tru.status==="已到仓"){
    L.__up._undoAmt=(Array.isArray(L.tru.batchAlloc)&&L.tru.batchAlloc.length
     ?invUndoMoveWh(L.tri2,L.tru.batchAlloc,L.tru.to,L.tru.from)
     :invMoveWh(L.tri2,L.tru.to,L.tru.from,L.tru.qty));
    if(L.__up._undoAmt==null){
     toast(L.tru.to+" 里调入的 "+L.tru.name+" 批次已不够 "+L.tru.qty
      +L.tru.unit+"，撤销不了");return null}
    stockLedgerAdd("调拨出库",L.tri2,-L.tru.qty,"撤销调拨 "+L.tru.no,
     -(L.tru.amt||0),{wh:L.tru.to,batchAlloc:L.tru.batchAlloc});
    stockLedgerAdd("调拨入库",L.tri2,L.tru.qty,"撤销调拨 "+L.tru.no,
     L.tru.amt||0,{wh:L.tru.from,batchAlloc:L.tru.batchAlloc})}
   else{
    if(Array.isArray(L.tru.batchAlloc)&&L.tru.batchAlloc.length)
     invRestoreMove(L.tri2,{batchAlloc:L.tru.batchAlloc},L.tru.qty);
    else invAdd(L.tri2,L.tru.qty,L.tri2.cost||0,L.tri2.expire,L.tru.from);
    stockLedgerAdd("入库",L.tri2,L.tru.qty,"撤销调拨 "+L.tru.no,
     L.tru.amt||0,{wh:L.tru.from,batchAlloc:L.tru.batchAlloc})}
S.transfers=S.transfers.filter(function(t){return t.id!==L.id});
log("撤销调拨",L.tru.no);
save();
render();
toast("调拨已撤销，库存已退回 "+L.tru.from);
return null
}
function __fsh3743(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3744,__fsc3745];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3747(L){
L.an=($("#area-new").value.trim());
if(!L.an){toast("填区域名");return null}
if(S.areas.indexOf(L.an)>=0){toast("已有这个区域");return null}
S.areas.push(L.an);
render();
toast("区域已添加："+L.an);
return null
}
function __fsh3746(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3747];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3749(L){
L.adi=(parseInt(L.el.getAttribute("data-i"),10));
if(L.adi<S.areas.length-1){L.__up.atmp=(S.areas[L.adi+1]);S.areas[L.adi+1]=S.areas[L.adi];S.areas[L.adi]=L.__up.atmp}
render();
return null
}
function __fsh3748(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3749];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3751(L){
L.ad=(L.el.getAttribute("data-a"));
if(S.tables.some(function(x){return x.area===L.ad})){toast("这个区域还有桌台，先移走桌台");return null}
S.areas=S.areas.filter(function(a){return a!==L.ad});
S.printers.forEach(function(pr){pr.areas=(pr.areas||[]).filter(function(a){return a!==L.ad})});
render();
return null
}
function __fsh3750(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3751];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3753(L){
L.ai=(parseInt(L.el.getAttribute("data-i"),10));
if(L.ai>0){L.__up.tmp=(S.areas[L.ai-1]);S.areas[L.ai-1]=S.areas[L.ai];S.areas[L.ai]=L.__up.tmp}
render();
return null
}
function __fsh3752(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3753];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3755(L){
L._ftn=(L.el.getAttribute("data-name"));
L._ft=(S.tables.filter(function(x){return x.name===L._ftn})[0]);
L._fr=(S.reservations.filter(function(x){return x.table===L._ftn
     &&x.status==="待到店"&&x.date===localToday()})[0]);
if(L._fr){reservedInfoModal(L._ft,L._fr);return null}
if(L._ft&&L._ft.status!=="busy"&&!L._ft.paidAt){
    window._fdSelTable=window._fdSelTable===L._ftn?"":L._ftn;render();
    if(window._fdSelTable)toast("已选 "+L._ftn+"，点下面占座预订或散客开台");return null}
if(L._ft)showModal("<h2>"+esc(L._ftn)+"</h2><p class=\"muted\">"
    +(L._ft.paidAt?"已结账，待清台":(L._ft.people?L._ft.people+"人 · ":"")
      +money(orderTotal(L._ft.order||[])))+"</p>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
return null
}
function __fsh3754(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3755];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3757(L){
window._fdArea=L.el.getAttribute("data-v");
render();
return null
}
function __fsh3756(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3757];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3759(L){
window._fdFreeOnly=!window._fdFreeOnly;
render();
return null
}
function __fsh3758(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3759];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3761(L){
window._fdSelTable="";
render();
return null
}
function __fsh3760(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3761];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3763(L){
L._bs=(window._fdSelTable);
if(!L._bs)return null
rvDraftForm=Object.assign({},rvDraftForm||{},{table:L._bs,date:localToday()});
window._fdSelTable="";
window._resGroupOpen="日常预订";
window._resSel="resNew";
view="reserve";
render();
toast("已选 "+L._bs+"，填客人信息，再点预订");
return null
}
function __fsh3762(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3763];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3765(L){
L._wk=(window._fdSelTable);
window._fdSelTable="";
L._wt=(S.tables.filter(function(x){return x.name===L._wk})[0]);
if(L._wt&&L._wt.status!=="busy"){view="biz";render();
     L.__up._wb=(document.createElement("button"));
     L.__up._wb.setAttribute("data-act","open-now");L.__up._wb.setAttribute("data-id",L._wt.id);
     document.body.appendChild(L.__up._wb);L.__up._wb.click();L.__up._wb.remove()}
   else toast("这桌不能散客开台");
return null
}
function __fsh3764(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3765];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3767(L){
window._resGroupOpen="日常预订";
window._resSel="resMap";
view="reserve";
render();
viewTop();
return null
}
function __fsh3766(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3767];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3769(L){
window._resGroupOpen="日常预订";
window._resSel="resNew";
view="reserve";
render();
L._fdn=(document.getElementById("resNew"));
if(L._fdn)L._fdn.scrollIntoView({block:"start"});
return null
}
function __fsh3768(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3769];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3771(L){
window._fdQ="";
render();
return null
}
function __fsh3770(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3771];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3773(L){
L._fw=((S.waitCall||[]).filter(function(x){return x.id===L.id})[0]);
if(L._fw){L._fw.passed=true;if(L._fw.status==="called")L._fw.status="waiting";
    log("等位过号",L._fw.num+"号 "+L._fw.name);render();
    toast(L._fw.num+" 号已过号，客人回来点叫号或入座")}
return null
}
function __fsh3772(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3773];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3775(L){
view="store";
tqPrintMode=false;
curTable=null;
render();
L.tqEl=(document.getElementById("tqSection"));
if(L.tqEl)L.tqEl.scrollIntoView({behavior:"smooth",block:"start"});
return null
}
function __fsh3774(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3775];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3777(L){
view="people";
peopleTab="archive";
curTable=null;
render();
return null
}
function __fsh3776(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3777];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3779(L){
view="biz";
curTable=null;
closeModal();
render();
viewTop();
toast("开始营业");
return null
}
function __fsh3778(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3779];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleTableBizAct=Object.create(null);
__T_handleTableBizAct["go-back"]=function(Lup,act,el,id,ctx,t,e){return __fsh3680(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go"]=function(Lup,act,el,id,ctx,t,e){return __fsh3682(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go-system"]=function(Lup,act,el,id,ctx,t,e){return __fsh3684(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["area"]=function(Lup,act,el,id,ctx,t,e){return __fsh3686(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["open-now"]=function(Lup,act,el,id,ctx,t,e){return __fsh3688(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3690(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-dish"]=function(Lup,act,el,id,ctx,t,e){return __fsh3692(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-dish-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3694(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["open-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3698(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["back-tables"]=function(Lup,act,el,id,ctx,t,e){return __fsh3701(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["move-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3703(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["move-to"]=function(Lup,act,el,id,ctx,t,e){return __fsh3705(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["clear-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3709(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["hold-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3711(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["hold-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3713(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["hold-resume"]=function(Lup,act,el,id,ctx,t,e){return __fsh3715(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["hold-checkout"]=function(Lup,act,el,id,ctx,t,e){return __fsh3718(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go-caller"]=function(Lup,act,el,id,ctx,t,e){return __fsh3720(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["unsettled-go-biz"]=function(Lup,act,el,id,ctx,t,e){return __fsh3722(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["shift-reserve-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3724(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["shift-reserve-later"]=function(Lup,act,el,id,ctx,t,e){return __fsh3726(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["shift-reserve-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3728(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3730(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3732(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["transfer-sign"]=function(Lup,act,el,id,ctx,t,e){return __fsh3735(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-sign-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3737(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-shortage"]=function(Lup,act,el,id,ctx,t,e){return __fsh3739(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-shortage-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3741(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-undo"]=function(Lup,act,el,id,ctx,t,e){return __fsh3743(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["area-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3746(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["area-down"]=function(Lup,act,el,id,ctx,t,e){return __fsh3748(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["area-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3750(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["area-up"]=function(Lup,act,el,id,ctx,t,e){return __fsh3752(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3754(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-area"]=function(Lup,act,el,id,ctx,t,e){return __fsh3756(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-freeonly"]=function(Lup,act,el,id,ctx,t,e){return __fsh3758(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-sel-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3760(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-book-sel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3762(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-walkin"]=function(Lup,act,el,id,ctx,t,e){return __fsh3764(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh3766(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["fd-new"]=function(Lup,act,el,id,ctx,t,e){return __fsh3768(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3770(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-wait-pass"]=function(Lup,act,el,id,ctx,t,e){return __fsh3772(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go-tq"]=function(Lup,act,el,id,ctx,t,e){return __fsh3774(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go-people"]=function(Lup,act,el,id,ctx,t,e){return __fsh3776(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["start-biz"]=function(Lup,act,el,id,ctx,t,e){return __fsh3778(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["nav"]=__T_handleTableBizAct["go"];
function handleTableBizAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleTableBizAct,L.act)?__T_handleTableBizAct[L.act]:__T_handleTableBizAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：员工运营模块动作（原 switch 内分支原样搬出） */
function __fsc3563(L){
if(!S.theme)S.theme={};
S.theme.clock={show:true,bg:(/^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6"),fg:"#7a5a24",scale:100};
save();
applyClockCfg();
render();
toast("时间已恢复默认");
return null
}
function __fsh3562(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3563];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3565(L){
if(brandLocked()){toast("已锁定，管理员登录后才能改");return null}
ensureHqContact();
S.sysBrand.name=$("#sys-brand-name").value.trim()||"点食成金";
S.sysBrand.sub=$("#sys-brand-sub").value.trim()||"收银点餐系统";
if($("#sys-brand-maint"))S.sysBrand.maint=$("#sys-brand-maint").value.trim();
if($("#sys-brand-hq-phone"))S.sysBrand.hqPhone=$("#sys-brand-hq-phone").value.trim();
if($("#sys-brand-hq-wechat"))S.sysBrand.hqWechat=$("#sys-brand-hq-wechat").value.trim();
save();
render();
toast("系统品牌与总部联系已保存");
return null
}
function __fsh3564(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3565];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3567(L){
waiterName=($("#w-name")||{}).value||waiterName;
waiterTable=($("#w-table")||{}).value||waiterTable;
L.wd=(S.dishes.filter(function(d){return d.id===L.id})[0]);
if(!L.wd)return null
L.ex=(waiterCart.filter(function(i){return i.dishId===L.id})[0]);
if(L.ex)L.ex.qty++;else waiterCart.push({dishId:L.id,name:L.wd.name,price:L.wd.price,qty:1});
render();
return null
}
function __fsh3566(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3567];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3569(L){
waiterName=($("#w-name")||{}).value||waiterName;
waiterTable=($("#w-table")||{}).value||waiterTable;
waiterCat=(waiterCat===L.el.getAttribute("data-v")?"":L.el.getAttribute("data-v"));
render();
return null
}
function __fsh3568(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3569];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3571(L){
L.wi=(waiterCart[+L.el.getAttribute("data-i")]);
if(L.wi)L.wi.qty++;
render();
return null
}
function __fsh3570(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3571];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3573(L){
L.wd2=(waiterCart[+L.el.getAttribute("data-i")]);
if(L.wd2){L.wd2.qty--;if(L.wd2.qty<=0)waiterCart.splice(+L.el.getAttribute("data-i"),1)}
render();
return null
}
function __fsh3572(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3573];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3575(L){
waiterCart=[];
render();
return null
}
function __fsh3574(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3575];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3577(L){
L.wT0=(Date.now());
if(!waiterCart.length){toast("先点选菜品");return null}
L.wn=(($("#w-name").value||"").trim()||"服务员");
L.wt=(S.tables.filter(function(t){return t.id===$("#w-table").value})[0]);
if(!L.wt)return null
L._wp=(parseInt((($("#w-people")||{}).value),10));
if(L.wt.status!=="busy"){L.wt.status="busy";L.wt.people=L._wp>0?L._wp:(L.wt.people||2);L.wt.openedAt=nowT();L.wt.openedAtISO=new Date().toISOString();
     addTableware(L.wt,L.wt.people,S.settings.tableware);syncPerPersonFees(L.wt)}
    else if(L._wp>0&&L._wp!==L.wt.people)setTablePeople(L.wt,L._wp);
L.wt.waiter=L.wn;
if(waiterMemberId)L.wt.memberId=waiterMemberId;
waiterCart.forEach(function(i){L.wt.order.push({key:uid("i"),dishId:i.dishId,name:i.name,
    price:i.price,qty:i.qty,note:"服务员点餐·"+L.wn+(($("#w-note")||{}).value?" · "+$("#w-note").value.trim():""),status:"new"})});
L._wNews=(L.wt.order.filter(function(i){return i.status==="new"}));
L._wNews.forEach(function(i){i.status="sent";i.sentAt=new Date().toISOString()});
L._wPj=(L._wNews.length?printKitchenTickets(L.wt,L._wNews):null);
L.lat2=(Math.max(1,Date.now()-L.wT0));
S.waiterSync.unshift({time:nowT(),waiter:L.wn,table:L.wt.name
    +(L.wt.memberId&&memberById(L.wt.memberId)?" · 会员"+memberById(L.wt.memberId).name:""),
    items:waiterCart.map(function(i){return i.name+"×"+i.qty}).join("、"),latency:L.lat2});
log("服务员点餐",L.wn+" "+L.wt.name+" 本机处理"+L.lat2+"ms");
L.tmAmt=(waiterCart.reduce(function(a,i){return a+i.price*i.qty},0));
opLog(L.wn,"服务员","点菜",L.wt.name,L.tmAmt,
    "手机点菜下单 "+waiterCart.map(function(i){return i.name+"x"+i.qty}).join("、"));
L.tmX=(ensureTerminals().filter(function(x){return x.person===L.wn})[0]);
}
function __fsc3578(L){
if(!L.tmX){L.tmX={id:uid("tm"),code:"ZD-"+(S.terminals.length+1),person:L.wn,role:"服务员",
     account:"服务员账号 · "+L.wn,device:"服务员手机",os:"点餐App",area:L.wt.area,table:L.wt.name,
     status:"idle",activity:"",cartCount:0,cartAmount:0,lastSeenSec:0,loginAt:nowT(),
     loggedIn:true,lastActiveAt:nowT(),network:"店内WiFi",signal:"强",battery:80,
     ip:"192.168.1."+(40+S.terminals.length),todayOrders:0,todayAmount:0};
    S.terminals.push(L.tmX);
    opLog(L.wn,"服务员","登录","—",0,"手机登录点餐App")}
if(L.tmX){L.tmX.status="idle";L.tmX.area=L.wt.area;L.tmX.table=L.wt.name;L.tmX.cartCount=0;L.tmX.cartAmount=0;
    L.tmX.lastSeenSec=0;L.tmX.todayOrders=(L.tmX.todayOrders||0)+1;
    L.tmX.todayAmount=(L.tmX.todayAmount||0)+L.tmAmt;
    L.tmX.loggedIn=true;L.tmX.lastActiveAt=nowT();
    L.tmX.activity=""+L.wt.name+" 下单"}
announce("order",L.wt.name+" 服务员 "+L.wn+" 点餐已同步后厨");
waiterCart=[];
waiterMemberId="";
memQ.waiter="";
render();
toast(L._wPj&&L._wPj.skipped&&L._wPj.reason!=="tableware"
    ?"已下单到后厨，但后厨自动打印已关闭，未出单，请到打印记录补打"
    :"已下单到后厨并打后厨单 · 处理 "+L.lat2+"ms");
return null
}
function __fsh3576(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3577,__fsc3578];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3580(L){
L.ct=(L.el.getAttribute("data-text")||"");
if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(L.ct).then(function(){toast("已复制："+L.ct)})
     .catch(function(){toast("复制失败，请手动抄："+L.ct)});
   else toast(L.ct);
return null
}
function __fsh3579(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3580];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3582(L){
S.settings.ime=$("#ime-default").value;
L.skm=($("#screen-kb-mode"));
if(L.skm)S.settings.screenKb=L.skm.value;
save();
render();
toast("默认输入法已保存");
return null
}
function __fsh3581(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3582];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3584(L){
kbTarget=$("#ime-test");
kbComp="";
kbStrokes=0;
kbMode=S.settings.ime||"pinyin";
kbRender();
kbTarget.focus();
return null
}
function __fsh3583(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3584];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3586(L){
L.q=(L.act==="boss-ask"?L.el.getAttribute("data-v")
    :($("#boss-ask-input")?$("#boss-ask-input").value.trim():""));
if(!L.q){toast("先输入问题");return null}
if(!window._bossChat)window._bossChat=[];
window._bossChat.push({me:1,text:L.q});
window._bossChat.push({me:0,text:bossAnswer(L.q)});
render();
L.bc=(document.getElementById("bossChat"));
if(L.bc)L.bc.scrollIntoView({block:"start"});
L.bl=(document.getElementById("bossChatLog"));
if(L.bl)L.bl.scrollTop=L.bl.scrollHeight;
return null
}
function __fsh3585(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3586];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3588(L){
L.SR=(window.SpeechRecognition||window.webkitSpeechRecognition);
if(!L.SR){toast("当前设备不支持语音识别，请打字问");return null}
L.rec=(new L.SR());
L.rec.lang="zh-CN";
L.rec.onresult=function(ev){
    var txt=ev.results[0][0].transcript;
    var inp=$("#boss-ask-input");if(inp)inp.value=txt;
    var btn=document.querySelector('[data-act="boss-ask-send"]');
    if(btn)btn.click()};
L.rec.onerror=function(){toast("语音识别失败，请打字问")};
L.rec.start();
toast("请说话…");
return null
}
function __fsh3587(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3588];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3590(L){
L.o7=(orderOf(L.ctx));L.it7=(L.o7.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
L.mv=(($("#method-new")||{}).value||"");
L.mv=L.mv.trim().replace(/\s+/g,"");
if(!L.mv){toast("先输入自定义做法");return null}
if(L.it7)applyNote(L.it7,"method");
S.settings.customMethods=S.settings.customMethods||[];
if(S.settings.customMethods.indexOf(L.mv)<0)S.settings.customMethods.push(L.mv);
if(L.it7){L.__up.p7=(noteParts(L.it7));
     if(L.__up.p7.method.indexOf(L.mv)<0)L.it7.note=(L.it7.note?L.it7.note+" ":"")+L.mv;
     noteModal(L.it7,L.ctx,"method")}
save();
toast("已添加自定义做法："+L.mv);
return null
}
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
