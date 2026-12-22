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
