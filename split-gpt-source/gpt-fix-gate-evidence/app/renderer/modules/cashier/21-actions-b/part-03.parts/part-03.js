function __fsc1971(L){
L._rq=(S.stk2.reqs.filter(function(r){
    return r.id===(($("#po-req-pick")||{}).value||"")})[0]);
if(L._rq)L._rq.status="已转采购";
log("新建采购",$("#po-sup2").value+" "+L.poItems.length+" 项");
save();
closeModal();
stockTab="po-hist";
render();
toast(L.needApprove?"采购金额 "+money(L.poTotal)
     +" 超过审批线，已提交审批，批准后才能到货入库"
     :"采购单已下："+L.poItems.length+" 项原料");
return null
}
function __fsh1969(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1970,__fsc1971];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1973(L){
poReceiveModal(L.id);
return null
}
function __fsh1972(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1973];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1977(L){
L.q=(parseFloat(($("#por-qty-"+L.idx)||{}).value)||0);
L.rej=(parseFloat(($("#por-rej-"+L.idx)||{}).value)||0);
L.p=(parseFloat(($("#por-price-"+L.idx)||{}).value)||0);
if(L.q<0)L.q=0;
if(L.rej<0)L.rej=0;
L.left=(r2(L.x.qty-(L.x.receivedQty||0)));
if(L.q>L.left){L.__up.__up.capNotes.push(L.x.name+" 合格 "+L.q+" 超订货剩余 "
     +Math.max(0,L.left)+"，已封顶按 "+Math.max(0,L.left)+" 入库");
     L.q=Math.max(0,L.left)}
L.rejLeft=(Math.max(0,r2(L.left-L.q)));
if(L.rej>L.rejLeft){L.__up.__up.capNotes.push(L.x.name+" 拒收 "+L.rej
     +" 超剩余 "+L.rejLeft+"，已封顶按 "+L.rejLeft+" 拒收");
     L.rej=L.rejLeft}
}
function __fsc1978(L){
if(L.rej>0){L.x.rejectedQty=r2((L.x.rejectedQty||0)+L.rej);L.__up.__up.rejN++}
if(L.q>0){
     L.inv=(invByName(L.x.name));if(!L.inv)return {__r:1,v:undefined}
     L.x.price=L.p>0?L.p:L.x.price;
     L.x.receivedQty=r2((L.x.receivedQty||0)+L.q);
     invAdd(L.inv,L.q,L.x.price,
      L.inv.shelfDays?daysFromNow(L.inv.shelfDays):L.inv.expire,L.__up.__up.porWh);
     L.inv.supplier=L.__up.__up.por2.supplier;
     stockLedgerAdd("采购入库",L.inv,L.q,L.__up.__up.por2.no+" · "+L.__up.__up.por2.supplier
      +" 单价 "+money(L.x.price)+" · 验收 "+L.__up.__up.porBy
      +(L.rej>0?" · 拒收 "+L.rej+esc(L.x.unit||""):""),
      r2(L.q*L.x.price),{by:L.__up.__up.porBy,wh:L.__up.__up.porWh});
     L.__up.__up.gotN++}
if(L.q>0||L.rej>0)L.__up.__up.accItems.push({name:L.x.name,ok:r2(L.q),rej:r2(L.rej),
     price:L.x.price||0})
}
function __fsd1976(Lup,__this,__args,x,idx){var L={__up:Lup,__this:__this,__args:__args};L.x=x;L.idx=idx;var __hs=[__fsc1977,__fsc1978];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1975(L){return (function (x,idx){return __fsd1976(L,this,arguments,x,idx)})}
function __fsc1979(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.por2=(poById(L.id));
if(!L.por2)return null
if(poInboundBlock(L.por2)){toast(poInboundBlock(L.por2));return null}
L.porBy=((($("#por-by")||{}).value||"").trim());
if(!L.porBy){toast("填验收人，谁验收填谁");return null}
L.porWh=(($("#por-wh")||{}).value||"后厨仓");
L.gotN=(0);L.rejN=(0);L.capNotes=([]);L.accItems=([]);
void((L.por2.items).forEach(__fsp1975(L)));
if(!L.gotN&&!L.rejN){toast("填合格或拒收数量");return null}
if(!Array.isArray(L.por2.acceptances))L.por2.acceptances=[];
L.por2.acceptances.unshift({at:localToday()+" "+nowT(),by:L.porBy,
    wh:L.porWh,items:L.accItems});
L.allIn=(L.por2.items.every(function(x){
    return (x.receivedQty||0)>=x.qty}));
}
function __fsc1980(L){
L.allClosed=(L.por2.items.every(function(x){
    return (x.receivedQty||0)+(x.rejectedQty||0)>=x.qty}));
L.anyIn=(L.por2.items.some(function(x){return (x.receivedQty||0)>0}));
L.porClose=(($("#por-close")||{}).checked);
L.por2.status=L.allIn?"已到货"
    :(L.porClose&&L.allClosed)?(L.anyIn?"已到货":"已拒收")
    :(L.anyIn||L.rejN)?"部分到货":"待到货";
L.por2.receivedAt=localToday()+" "+nowT();
if(!L.por2.payStatus)L.por2.payStatus="未付";
log("采购入库验收",L.por2.no+" "+L.por2.supplier+" "+L.por2.status
    +" 验收人 "+L.porBy+" 入 "+L.porWh
    +(L.rejN?" 拒收 "+L.rejN+" 项":""));
save();
closeModal();
stockTab="buy";
render();
toast("采购单 "+L.por2.no+" "+L.por2.status+"，验收人 "+L.porBy
    +(L.rejN?"，拒收 "+L.rejN+" 项不入库":"")
    +(L.capNotes.length?"；"+L.capNotes.join("；"):""));
return null
}
function __fsh1974(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1979,__fsc1980];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1982(L){
poReturnModal(L.id);
return null
}
function __fsh1981(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1982];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1986(L){
L.q=(parseFloat(($("#prt-qty-"+L.idx)||{}).value)||0);
if(L.q<=0)return {__r:1,v:undefined}
L.inv=(invByName(L.x.name));
if(!L.inv)return {__r:1,v:undefined}
L.unitPrice=(L.x.price||0);L.batchItem=(null);L.batchAt=("");
L.batchSel=(($("#prt-batch-"+L.idx)||{}).value||"");
}
function __fsc1987(L){
if(L.batchSel){
     L.bp=(L.batchSel.split(":"));L.bAcc=((L.__up.__up.prt.acceptances||[])[+L.bp[0]]);
     L.bIt=(L.bAcc&&(L.bAcc.items||[])[+L.bp[1]]);
     if(!L.bIt||L.bIt.name!==L.x.name){
      L.__up.__up.retNotes.push(L.x.name+" 批次不对，未退");return {__r:1,v:undefined}}
     L.bRemain=(poReturnBatches(L.__up.__up.prt,L.x).filter(function(b){
      return b.ai===+L.bp[0]&&b.ii===+L.bp[1]})[0]);
     L.bLeft=(L.bRemain?L.bRemain.remain:0);
     if(L.q>L.bLeft){L.__up.__up.retNotes.push(L.x.name+" 退 "+L.q+" 超该批剩余 "
      +L.bLeft+"，已封顶");L.q=L.bLeft}
     L.unitPrice=L.bIt.price||0;L.batchItem=L.bIt;L.batchAt=L.bAcc.at||""}
L.q=Math.min(L.q,L.inv.qty,L.x.receivedQty!=null?L.x.receivedQty:L.x.qty);
if(L.q<=0)return {__r:1,v:undefined}
L.q=r2(L.q);
L.retCost=(invConsume(L.inv,L.q));
}
function __fsc1988(L){
if(L.batchItem)L.batchItem.ret=r2((L.batchItem.ret||0)+L.q);
L.x.returnedQty=r2((L.x.returnedQty||0)+L.q);
L.x.receivedQty=r2((L.x.receivedQty!=null?L.x.receivedQty:L.x.qty)-L.q);
L.__up.__up.retAmt+=L.q*L.unitPrice;
L.__up.__up.retN++;
stockLedgerAdd("采购退货",L.inv,-L.q,L.__up.__up.prt.no+" · "+L.__up.__up.prt.supplier
     +(L.batchItem?" · 退 "+L.batchAt+" 批次 单价 "+money(L.unitPrice):"")
     +" · "+$("#prt-note").value,-r2(L.q*L.unitPrice),
     {costAmt:r2(L.retCost)})
}
function __fsd1985(Lup,__this,__args,x,idx){var L={__up:Lup,__this:__this,__args:__args};L.x=x;L.idx=idx;var __hs=[__fsc1986,__fsc1987,__fsc1988];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1984(L){return (function (x,idx){return __fsd1985(L,this,arguments,x,idx)})}
function __fsc1989(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.prt=(poById(L.id));
if(!L.prt)return null
L.retAmt=(0);L.retN=(0);L.retNotes=([]);
void((L.prt.items).forEach(__fsp1984(L)));
if(!L.retN){toast(L.retNotes.length?L.retNotes.join("；"):"填退货数量");return null}
L.prt.returnAmt=r2((L.prt.returnAmt||0)+L.retAmt);
L.dueAfter=(poReceivedAmount(L.prt));
L.paidBefore=(L.prt.payAmt!=null?L.prt.payAmt
    :(L.prt.payStatus==="已付"?L.dueAfter+L.retAmt:0));
if(L.prt.payAmt==null&&L.paidBefore>0)L.prt.payAmt=r2(L.paidBefore);
L.overPaid=(r2(Math.max(0,L.paidBefore-L.dueAfter)));
L.prt.refundDue=L.overPaid;
L.newRefund=(0);
if(L.overPaid>0){
    if(!Array.isArray(L.prt.supplierRefunds))L.prt.supplierRefunds=[];
    L.__up.refundedAlready=(L.prt.supplierRefunds.reduce(function(t,x){
     return t+(x.amt||0)},0));
    L.newRefund=r2(Math.max(0,L.overPaid-L.__up.refundedAlready));
    if(L.newRefund>0)L.prt.supplierRefunds.unshift({id:uid("srf"),
     at:localToday()+" "+nowT(),amt:L.newRefund,
     returnAmt:r2(L.retAmt),status:"待供应商退款/抵扣",
     by:loginPersonName()||""})}
}
function __fsc1990(L){
L.prt.payStatus=L.paidBefore>=L.dueAfter&&L.dueAfter>0?"已付"
    :L.paidBefore>0&&L.dueAfter>0?"部分已付"
    :L.dueAfter<=0&&L.paidBefore>0?"已付":"未付";
log("采购退货",L.prt.no+" 退 "+money(L.retAmt)
    +(L.newRefund>0?"，待供应商退款 "+money(L.newRefund):""));
save();
closeModal();
stockTab="buy";
render();
toast("采购退货已登记，退 "+money(L.retAmt)
    +(L.overPaid>0?"，已付超应付，待供应商退款/抵扣 "+money(L.overPaid):"")
    +(L.retNotes.length?"；"+L.retNotes.join("；"):""));
return null
}
function __fsh1983(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1989,__fsc1990];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1992(L){
L._closed=([]);L._anyIn=(false);
(L.poc.items||[]).forEach(function(x){
     if((x.receivedQty||0)>0)L._anyIn=true;
     var _left=r2(Math.max(0,(x.qty||0)-(x.receivedQty||0)
      -(x.rejectedQty||0)-(x.closedQty||0)));
     if(_left>0){x.closedQty=r2((x.closedQty||0)+_left);
      L._closed.push(x.name+" "+_left+(x.unit||""))}});
L.poc.closedAt=localToday()+" "+nowT();
L.poc.status=L._anyIn?"已到货":"已拒收";
L._dueC=(poReceivedAmount(L.poc));
}
function __fsc1993(L){
if(!(L._dueC>0)&&!((L.poc.payAmt||0)>0))L.poc.payStatus="未付";
log("关闭采购剩余",L.poc.no+" 关闭剩余 "+(L._closed.join("、")||"无")
     +"，状态 "+L.poc.status+"，应付按实收 "+money(L._dueC));
save();
render();
toast(L.poc.no+" 已关闭剩余"+(L._closed.length?"（"+L._closed.join("、")
     +"不再补送）":"")+"，"+L.poc.status+"，应付按实收 "+money(L._dueC));
return null
}
function __fsc1997(L){
L.poc=(poById(L.id));
if(!L.poc){toast("采购单不存在");return null}
if(L.poc.status==="待到货"||L.poc.status==="申请待审批"){L.poc.status="已取消";
    L.__up._crq=(poRestoreReq(L.poc));
    log("取消采购单",L.poc.no
     +(L.__up._crq?"，申购单 "+L.__up._crq.no+" 恢复待采购":""));save();render();
    toast("采购单 "+L.poc.no+" 已取消"
     +(L.__up._crq?"，申购单已恢复待采购":""));return null}
if(L.poc.status==="部分到货"){var __fshs1995=[__fsc1992,__fsc1993],__fso1994=null;for(var __fsi1996=0;__fsi1996<__fshs1995.length;__fsi1996++){__fso1994=__fshs1995[__fsi1996](L);if(__fso1994)break}if(__fso1994){if(__fso1994.__r)return __fso1994;}}
toast(L.poc.no+" 状态是「"+L.poc.status+"」，不能取消"
    +(L.poc.status==="已到货"?"；要冲账走采购退货":""));
return null
}
function __fsh1991(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1997];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1999(L){
L.pop=(poById(L.id));
if(!L.pop)return null
L.popAmt=(poReceivedAmount(L.pop));
L.popPaid=(L.pop.payAmt!=null?L.pop.payAmt
    :(L.pop.payStatus==="已付"?L.popAmt:0));
showModal("<h2>供应商付款 · "+esc(L.pop.no)+"</h2>"
    +'<p class="muted">'+esc(L.pop.supplier)+" · 应付 "+money(L.popAmt)
    +" · 已付 "+money(L.popPaid)+" · 还欠 "+money(Math.max(0,L.popAmt-L.popPaid))
    +((L.pop.refundDue||0)>0?" · 待供应商退款/抵扣 "+money(L.pop.refundDue):"")
    +"</p>"
    +((L.pop.supplierRefunds||[]).length?L.pop.supplierRefunds.map(function(x){
      return '<p class="muted">供应商退款记录 '+esc(x.at||"")+" "
       +money(x.amt||0)+" · "+esc(x.status||"")+"</p>"}).join(""):"")
    +'<label class="f"><span>这次付多少（元）</span>'
    +'<input id="pop-amt" type="number" step="0.01" min="0" value="'
    +Math.max(0,r2(L.popAmt-L.popPaid))+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +((L.pop.refundDue||0)>0?'<button class="btn" data-act="po-refund-settle" data-id="'+L.pop.id+'">供应商已退款/已抵扣</button>':"")
    +'<button class="btn pri big" data-act="po-pay-do" data-id="'+L.pop.id+'">确认付款</button></div>');
return null
}
function __fsh1998(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1999];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2001(L){
L.pop2=(poById(L.id));
if(!L.pop2){toast("采购单不存在");return null}
L.popAmt2=(poReceivedAmount(L.pop2));
if(!(L.popAmt2>0)){toast(L.pop2.no+" 还没到货或没有应付（应付 "+money(L.popAmt2)
     +"），不能付款");return null}
L.popPaid2=(L.pop2.payAmt!=null?L.pop2.payAmt
    :(L.pop2.payStatus==="已付"?L.popAmt2:0));
L.popAdd=(Math.min(Math.max(0,parseFloat(($("#pop-amt")||{}).value)||0),
    Math.max(0,L.popAmt2-L.popPaid2)));
if(!(L.popAdd>0)){toast(L.popPaid2>=L.popAmt2
     ?L.pop2.no+" 已付清，应付 "+money(L.popAmt2)+" 已付 "+money(L.popPaid2)+"，不用再付"
     :"填这次付多少（大于0）");return null}
L.pop2.payAmt=r2(L.popPaid2+L.popAdd);
L.pop2.payStatus=L.popAmt2>0&&L.pop2.payAmt>=L.popAmt2?"已付"
    :L.pop2.payAmt>0?"部分已付":"未付";
if(!Array.isArray(L.pop2.payments))L.pop2.payments=[];
if(L.popAdd>0)L.pop2.payments.unshift({at:localToday()+" "+nowT(),
    amt:r2(L.popAdd),by:loginPersonName()||""});
L.pop2.refundDue=r2(Math.max(0,L.pop2.payAmt-L.popAmt2));
log("采购付款",L.pop2.no+" 付 "+money(L.popAdd)+" "+L.pop2.payStatus);
save();
closeModal();
stockTab="buy";
render();
toast(L.pop2.no+" "+L.pop2.payStatus+"，已付 "+money(L.pop2.payAmt)
    +" / 应付 "+money(L.popAmt2));
return null
}
function __fsh2000(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2001];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2003(L){
L.prs=(poById(L.id));
if(!L.prs)return null
L.prsDue=(poReceivedAmount(L.prs));
L.prsPaid=(L.prs.payAmt!=null?L.prs.payAmt
    :(L.prs.payStatus==="已付"?L.prsDue:0));
L.prsOver=(r2(Math.max(0,L.prsPaid-L.prsDue)));
if(L.prsOver<=0){toast("没有待供应商退款");return null}
L.prs.payAmt=r2(L.prsPaid-L.prsOver);
L.prs.refundDue=0;
L.prs.payStatus=L.prsDue>0&&L.prs.payAmt>=L.prsDue?"已付":L.prs.payAmt>0&&L.prsDue>0?"部分已付":"未付";
(L.prs.supplierRefunds||[]).forEach(function(x){
    if(x.status==="待供应商退款/抵扣")x.status="已退款/已抵扣"});
if(!Array.isArray(L.prs.payments))L.prs.payments=[];
L.prs.payments.unshift({at:localToday()+" "+nowT(),amt:-L.prsOver,
    by:loginPersonName()||"",note:"供应商退款/抵扣"});
log("供应商退款",L.prs.no+" 退回/抵扣 "+money(L.prsOver));
save();
closeModal();
stockTab="buy";
render();
toast(L.prs.no+" 供应商已退款/抵扣 "+money(L.prsOver)
    +"，已付 "+money(L.prs.payAmt)+" / 应付 "+money(L.prsDue));
return null
}
function __fsh2002(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2003];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2005(L){
L.poa=(poById(L.id));
if(L.poa&&L.poa.status==="申请待审批"){L.poa.status="待到货";
    log("采购审批",L.poa.no+" 已批准");save();render();
    toast(L.poa.no+" 已批准，可以到货入库")}
return null
}
function __fsh2004(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2005];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2007(L){
L.porj=(poById(L.id));
if(L.porj&&L.porj.status==="申请待审批"){L.porj.status="已驳回";
    L.__up._rrq=(poRestoreReq(L.porj));
    log("采购审批",L.porj.no+" 已驳回"
     +(L.__up._rrq?"，申购单 "+L.__up._rrq.no+" 恢复待采购":""));save();render();
    toast(L.porj.no+" 已驳回"
     +(L.__up._rrq?"，申购单已恢复待采购，可重新转采购":""))}
return null
}
function __fsh2006(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2007];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handlePoAct=Object.create(null);
__T_handlePoAct["po-gen"]=function(Lup,act,el,id){return __fsh1946(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-add"]=function(Lup,act,el,id){return __fsh1949(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-receive"]=function(Lup,act,el,id){return __fsh1951(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-edit"]=function(Lup,act,el,id){return __fsh1953(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-edit-save"]=function(Lup,act,el,id){return __fsh1955(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-del"]=function(Lup,act,el,id){return __fsh1958(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-open"]=function(Lup,act,el,id){return __fsh1961(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-compare-order"]=function(Lup,act,el,id){return __fsh1963(Lup,this,arguments,act,el,id)};
__T_handlePoAct["po-row-add"]=function(Lup,act,el,id){return __fsh1965(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-row-del"]=function(Lup,act,el,id){return __fsh1967(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-save"]=function(Lup,act,el,id){return __fsh1969(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-receive-open"]=function(Lup,act,el,id){return __fsh1972(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-receive-do"]=function(Lup,act,el,id){return __fsh1974(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-return-open"]=function(Lup,act,el,id){return __fsh1981(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-return-do"]=function(Lup,act,el,id){return __fsh1983(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-cancel"]=function(Lup,act,el,id){return __fsh1991(Lup,this,arguments,act,el,id)};
__T_handlePoAct["po-pay"]=function(Lup,act,el,id){return __fsh1998(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-pay-do"]=function(Lup,act,el,id){return __fsh2000(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-refund-settle"]=function(Lup,act,el,id){return __fsh2002(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-approve"]=function(Lup,act,el,id){return __fsh2004(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-reject"]=function(Lup,act,el,id){return __fsh2006(Lup,this,arguments,act,el,id)};
function handlePoAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handlePoAct,L.act)?__T_handlePoAct[L.act]:__T_handlePoAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
