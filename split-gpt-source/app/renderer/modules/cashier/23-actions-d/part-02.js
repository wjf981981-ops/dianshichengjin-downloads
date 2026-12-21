/* split-deep2: modules/cashier/23-actions-d.js 第633-1320行 (part 2/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：桌台营业模块动作（原 switch 内分支原样搬出） */
function handleTableBizAct(act,el,id,ctx,t,e){
 switch(act){
 case "go-back":goBack();break;
 case "nav":case "go":{var gv=el.getAttribute("data-v");
   if(gv==="custom"){gv="system";
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel.system="自定义系统"}
   if(typeof secCan==="function"&&!secCan(gv==="supply"?"group":gv)){
    toast("当前身份没有这个模块权限");break}
   view=gv;if(view==="supply"){view="group";grpTab="supply"}preOrderCtx=null;
   dishQ="";fastQ="";var _gs=$("#globalSearch");if(_gs)_gs.value="";
   if(typeof renderGlobalResults==="function")renderGlobalResults("");if(view!=="biz"){curTable=null;mergeMode="";mergeSel=[]}
   if(view==="apply")applyDoneId="";
   if(view==="tools")toolSel="";
   try{history.replaceState(null,"",view==="apply"?"#apply":location.pathname+location.search)}catch(e2){}
   render();viewTop();requestAnimationFrame(viewTop);break}
 case "go-system":closeModal();view="system";render();break;
 case "area":areaF=el.getAttribute("data-a");selTableId="";expandedTableId="";lastTableClick={id:"",at:0};render();break;
 case "open-now":{var ont=tableById(id);if(ont)openTableModal(ont);break}
 case "transfer-all":{var allOn=el.checked;
   document.querySelectorAll(".transfer-item").forEach(function(x){x.checked=allOn});
   if(allOn)document.querySelectorAll(".transfer-qty").forEach(function(q){
     q.value=q.getAttribute("max")});break}
 case "transfer-dish":transferDishModal();break;
 case "transfer-dish-do":{var srcT=tableById(id),dstT=tableById(window._splitTo);
   if(!srcT||!dstT){toast("桌台不对");break}
   var picks=[].slice.call(document.querySelectorAll(".transfer-item:checked"))
    .map(function(x){var i=+x.getAttribute("data-i");
     var qEl=document.querySelector('.transfer-qty[data-i="'+i+'"]');
     return{i:i,qty:Math.max(1,parseInt(qEl&&qEl.value,10)||1)}})
    .sort(function(a,b){return b.i-a.i});
   if(!picks.length){toast("先勾选要转走的菜");break}
   dstT.order=dstT.order||[];var movedNames=[],movedItems=[];
   picks.forEach(function(pk){var it=srcT.order[pk.i];if(!it)return;
    var q=Math.min(pk.qty,it.qty);
    var movedMoves=splitStkMovesForTransfer(it,q);
    var copy=JSON.parse(JSON.stringify(it));copy.qty=q;
    if(movedMoves)copy._stkMoves=movedMoves;else delete copy._stkMoves;
    var ex=dstT.order.filter(function(y){return y.key===copy.key&&y.status===copy.status&&isGiftItem(y)===isGiftItem(copy)})[0];
    if(ex){ex.qty+=q;mergeStkMovesInto(ex,copy._stkMoves)}
    else{if(dstT.order.some(function(y){return y.key===copy.key}))copy.key=uid("i");dstT.order.push(copy)}
    it.qty-=q;if(it.qty<=0)srcT.order.splice(pk.i,1);
    movedNames.push(copy.name+"×"+q);movedItems.push(copy)});
   if(dstT.status!=="busy"){dstT.status="busy";dstT.people=dstT.people||2;
    dstT.openAt=dstT.openAt||nowT();dstT.openedAt=dstT.openedAt||nowT()}
   srcT.prebillAt="";srcT.prebillSig="";dstT.prebillAt="";dstT.prebillSig="";
   var sentMoved=movedItems.filter(function(x){return cartSentLike(x)});
   if(sentMoved.length){
    var tcT=ensureTicketCfg("return"),colsT=tkCols(tcT);
    var tLines=tkHead(tcT,"转菜单",[["原桌："+tableLabel(srcT),"转到："+dstT.name],
     ["日期："+today(),"时间："+nowT()]],false);
    tLines.push(tkSep(tcT));
    sentMoved.forEach(function(x){
     tLines=tLines.concat(tkKV(x.name+" ×"+x.qty,money(x.price*x.qty),colsT))});
    enqueuePrint(dstT.name+" 转菜单",tLines.join("\n"),"厨房",dstT.area||"",
     {ticketType:"return"})}
   if(!(srcT.order||[]).filter(function(i){return i.status!=="returned"}).length){
    if(srcT.deposit){dstT.deposit=(dstT.deposit||0)+srcT.deposit;
     depositTransferLedger(srcT,dstT,srcT.deposit,"转菜押金转桌")}
    releaseLinks(srcT);srcT.status="free";srcT.order=[];srcT.people=0;
    srcT.deposit=0;srcT.memberId="";srcT.paidAt="";srcT.waiter="";
    srcT.openedAt="";srcT.openedAtISO="";
    if(curTable===srcT.id)curTable=dstT.id}
   log("转菜",tableLabel(srcT)+" → "+dstT.name+" "+movedNames.join("、"));
   save();closeModal();render();
   toast("已转菜到 "+dstT.name+"："+movedNames.join("、"));break}
 case "open-table":{var ot=tableById(id);
   if(ot.status==="busy"&&!pendingLink){toast(ot.name+" 已开台（"+(ot.people||0)+"人"+(ot.openedAt?"，"+ot.openedAt+"开台":"")+"），不能重复开台；改人数请用桌台「改人数」，原订单/押金/开台时间没动");break}
   var _otPpl=parseInt($("#ot-people").value,10);
   if(!(_otPpl>=1)){toast("就餐人数至少填1人，填0人不会自动变2人，也不会收餐具费；填好人数再开台");var _otp=$("#ot-people");if(_otp)_otp.focus();break}
   if(ot.status!=="busy"){ot.order=[];ot.buffetCare=[];ot.buffetSvc=[];ot.buffetPatrol=[];ot.buffetRating=""}ot.status="busy";ot.paidAt="";ot.prebillAt="";ot.prebillSig="";
   ot.people=_otPpl;ot.waiter=$("#ot-waiter").value.trim();
   var _otDepOld=Math.round((+ot.deposit||0)*100)/100;
   var _otDepMethodOld=ot.depositMethod||"现金",_otDepTradeOld=ot.depositTradeNo||"";
   ot.deposit=Math.max(0,Math.round((parseFloat($("#ot-deposit").value)||0)*100)/100);
   ot.depositMethod=($("#ot-deposit-method")||{}).value||"现金";
   ot.depositTradeNo=(($("#ot-deposit-trade")||{}).value||"").trim();
   if(ot.deposit>_otDepOld)
    depositLedgerAdd("收押金",Math.round((ot.deposit-_otDepOld)*100)/100,
     ot.depositMethod,ot.depositTradeNo,"已收",
     {tableId:ot.id,table:ot.name},"开台押金");
   else if(ot.deposit<_otDepOld)
    depositLedgerAdd("退押金",Math.round((_otDepOld-ot.deposit)*100)/100,
     _otDepMethodOld,_otDepTradeOld,"已退",
     {tableId:ot.id,table:ot.name},"开台改小押金退差额");
   ot.openedAt=nowT();ot.openedAtISO=new Date().toISOString();curTable=id;
   ot.memberId=pendingMemberId||ot.memberId||"";pendingMemberId="";
   addTableware(ot,ot.people,$("#ot-tableware")&&$("#ot-tableware").checked);
   syncPerPersonFees(ot);
   if(pendingLink&&pendingLink.main===id){
    applyLink(ot,pendingLink.members.map(tableById).filter(Boolean),true);
    log("联台开台",tableLabel(ot));pendingLink=null}
   opLog(ot.waiter||"收银台（老板）",ot.waiter?"服务员":"老板","开台",ot.name,
    ot.deposit||0,"开台 "+ot.people+" 人"+(ot.deposit?"，押金 "+money(ot.deposit):""));
   closeModal();render();toast(tableLabel(ot)+" 已开台"
    +(ot.memberId&&memberById(ot.memberId)?"，会员 "+memberById(ot.memberId).name:"")+"，点菜吧");break}
 case "back-tables":sentViewTable="";if(curTable)selTableId=curTable;expandedTableId="";curTable=null;lastTableClick={id:"",at:0};render();break;
 case "move-table":{
   var free=S.tables.filter(function(x){return x.id!==t.id&&!x.link});
   showModal("<h2>转台 / 并台</h2>"
    +'<div class="row">'+free.map(function(x){
      var _ok=x.status==="busy"||x.status==="free";
      var _lb=x.status==="busy"?"并台":x.status==="free"?"空闲"
       :x.status==="paid"?"已结账待清台":x.status==="reserved"?"已预订":x.status;
      return '<button class="btn big" data-act="move-to" data-id="'+x.id+'"'
       +(_ok?"":" disabled")+'>'+esc(x.name)+"（"+_lb+"）</button>"}).join("")
    +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true);break}
 case "move-to":{var dest=tableById(id);
   if(!dest||!t||t.status!=="busy"||t.link){toast("本桌不在营业中，不能转台/并台");break}
   if(dest===t||dest.link||dest.locked||tableCheckoutBusy(dest)||tableCheckoutBusy(t)){
    toast(dest.name+" 正在结账/已锁台/已联台，不能转入");break}
   if(dest.status==="paid"){toast(dest.name+" 已结账待清台，先清台再转台（防重复营业额）");break}
   if(dest.status==="reserved"){toast(dest.name+" 已预订，不能转入占用");break}
   if(dest.status!=="busy"&&dest.status!=="free"){toast(dest.name+" 状态不对，不能转入");break}
   var wasBusy=dest.status==="busy";
   var moveItems=JSON.parse(JSON.stringify(t.order||[]));
   var moveFrom={name:t.name};
   /* 并台两入口积分归属一致: 订单页并台/转台与选桌并台(mergeInto)一样
      记 memberOwners, 结账按各桌金额比例分配积分/累计, 不全给主会员 */
   var _moveOwners=mergeOwnersInto(dest,t);
   dest.order=dest.order.concat(t.order);repairOrderKeys(dest.order);dest.status="busy";dest.paidAt="";dest.prebillAt="";dest.prebillSig="";
   dest.deposit=(dest.deposit||0)+(t.deposit||0);
   if(t.deposit>0)depositTransferLedger(t,dest,t.deposit,wasBusy?"并台押金转桌":"转台押金转桌");
   if(!dest.memberId&&t.memberId)dest.memberId=t.memberId;
   dest.memberOwners=_moveOwners;
   if(wasBusy)dest.people=(dest.people||0)+(t.people||0);
   else{dest.people=t.people;dest.waiter=t.waiter;dest.openedAt=t.openedAt;dest.openedAtISO=t.openedAtISO||""}
   if(wasBusy)releaseLinks(t);
   else linkMembers(t).forEach(function(x){x.link=dest.id});
   log(wasBusy?"并台":"转台",t.name+" → "+dest.name);
   t.order=[];t.status="free";t.people=0;t.deposit=0;t.memberId="";t.memberOwners=[];t.paidAt="";t.prebillAt="";t.prebillSig="";curTable=dest.id;
   var mtc=ensureTicketCfg("move");
   if(mtc.enabled&&mtc.autoPrint)
    enqueuePrint((wasBusy?"合台单 ":"转台单 ")+moveFrom.name+"→"+dest.name,
     moveTicketText(moveFrom,dest,wasBusy,moveItems),
     "前台",dest.area,{auto:true,ticketType:"move"});
   closeModal();render();toast((wasBusy?"已并台到 ":"已转到 ")+dest.name);break}
 case "clear-table":
   if(t.order.filter(function(i){return i.status==="sent"}).length&&orderTotal(t.order)>0){
    toast("本桌有未结账菜品，先结账或退菜");break}
   var _clrDep=depositRefundOnClear(t,"清台退押金");
   releaseLinks(t);t.status="free";t.order=[];t.people=0;t.deposit=0;t.memberId="";t.memberOwners=[];t.paidAt="";t.prebillAt="";t.prebillSig="";t.buffetCare=[];t.buffetSvc=[];t.buffetPatrol=[];t.buffetRating="";curTable=null;render();toast("已清台"+(_clrDep?"，退押金 "+money(_clrDep):""));break;
 case "hold-table":
   if(!t.order.length){toast("订单是空的");break}
   S.holds.unshift({id:uid("h"),label:tableLabel(t)+" 挂单",time:nowT(),items:t.order,tableId:t.id,deposit:t.deposit,depositMethod:t.depositMethod||"现金",depositTradeNo:t.depositTradeNo||"",memberId:t.memberId||""});
   releaseLinks(t);t.order=[];t.status="free";t.people=0;t.deposit=0;t.memberId="";t.memberOwners=[];t.paidAt="";t.prebillAt="";t.prebillSig="";curTable=null;view="holds";render();toast("已挂单");break;
 case "hold-del":{var _hdDel=S.holds.filter(function(h){return h.id===id})[0];
   var _hdDep=_hdDel?Math.round((+_hdDel.deposit||0)*100)/100:0;
   if(_hdDep>0)depositLedgerAdd("退押金",_hdDep,_hdDel.depositMethod||"现金",
    _hdDel.depositTradeNo||"","已退",{tableId:_hdDel.tableId||"",table:_hdDel.label||""},
    "删挂单退押金");
   S.holds=S.holds.filter(function(h){return h.id!==id});render();
   toast("挂单已删"+(_hdDep>0?"，退押金 "+money(_hdDep):""));break}
 case "hold-resume":{var hd=S.holds.filter(function(h){return h.id===id})[0];
   if(!hd){render();break}
   if(hd.fast&&S.fastCart.length){toast("当前订单还没结，先挂单或清空再取单");break}
   var ht0=hd.fast?null:(tableById(hd.tableId)||S.tables.filter(function(x){return x.status==="free"})[0]);
   if(!hd.fast&&(!ht0||(ht0.status==="busy"&&(ht0.order||[]).length))){toast("原桌正在营业，先结账或换空桌再取单");break}
   S.holds=S.holds.filter(function(h){return h.id!==id});
   if(hd.fast){S.fastCart=hd.items;view="fast"}
   else{var ht=ht0;
     ht.order=hd.items;ht.status="busy";ht.people=ht.people||2;ht.deposit=Math.round(((+ht.deposit||0)+(+hd.deposit||0))*100)/100;ht.depositMethod=hd.depositMethod||ht.depositMethod||"现金";ht.depositTradeNo=hd.depositTradeNo||ht.depositTradeNo||"";ht.openedAt=ht.openedAt||nowT();ht.openedAtISO=ht.openedAtISO||new Date().toISOString();ht.memberId=hd.memberId||ht.memberId||"";
     curTable=ht.id;view="biz"}
   render();toast("已取单，继续点菜或结账");break}
 case "hold-checkout":{var hd2=S.holds.filter(function(h){return h.id===id})[0];
   if(!hd2){render();break}
   checkoutModal(hd2.items,"hold",hd2.label,hd2.deposit||0,hd2.tableId||"",hd2.id);
   if(co&&hd2.memberId){co.memberId=hd2.memberId;
    var hb=$("#memBar-co");if(hb)hb.innerHTML=memBarInner("co",co.memberId);coRecalc()}
   save();break}
 case "go-caller":_fastCallOpen=false;deviceTab="caller";view="devices";curTable=null;render();break;
 case "unsettled-go-biz":closeModal();view="biz";render();break;
 case "shift-reserve-open":{try{sessionStorage.removeItem("dscj_shift_snooze")}catch(e){}shiftReserveModalIfNeeded();break}
 case "shift-reserve-later":{try{sessionStorage.setItem("dscj_shift_snooze",today()+"|"+currentShiftLabel())}catch(e){}closeModal();render();toast("开班登记先放首页，点横幅补登记");break}
 case "shift-reserve-save":{
   var srAmt=parseFloat(($("#sr-amount")||{}).value);
   if(isNaN(srAmt))srAmt=0;
   if(srAmt<0){toast("备用金不能小于 0，填 0 或正数");break}
   if(!Array.isArray(S.shiftReserves))S.shiftReserves=[];
   S.shiftReserves=S.shiftReserves.filter(function(r){
    return !(r.date===today()&&r.shiftNo===shiftNoToday())});
   S.shiftReserves.unshift({date:today(),shiftNo:shiftNoToday(),
    amount:srAmt,by:loginPersonName()||"",at:nowT()});
   log("开班登记",currentShiftLabel()+" 备用金 "+money(srAmt));
   save();closeModal();render();
   toast("开班登记完成，备用金 "+money(srAmt)+"（不算营业额）");break}
 case "transfer-open":transferModal();break;
 case "transfer-save":{ensureStockCfg();if(stockLockedBlock())break;
   var tri=invById($("#tr-item").value);
   var trq=parseFloat($("#tr-qty").value)||0;
   var trFrom=$("#tr-from").value,trKind=$("#tr-kind").value;
   var trTo=trKind==="本店仓库"?$("#tr-to-wh").value
    :$("#tr-to-store").value.trim();
   if(!tri||trq<=0){toast("选原料并填调拨数量");break}
   if(!trTo){toast("填调入门店");break}
   if(trKind==="本店仓库"&&trFrom===trTo){
    toast("调出仓和调入仓不能是同一个");break}
   var trWhQty=trKind==="本店仓库"?invWhQty(tri,trFrom)
    :r3((tri.batches||[]).filter(function(b){return !b.quarantine
      &&(b.wh||tri.warehouse||"后厨仓")===trFrom})
      .reduce(function(n,b){return n+b.qty},0));
   if(trq>trWhQty){toast(trFrom+" 只有 "+trWhQty+tri.unit
     +"（"+invWhDist(tri)+"）");break}
   var trNo="DB"+localToday().replace(/-/g,"")
    +String(S.transfers.length+1).padStart(2,"0");
   var trAmt=0,trStatus,trAlloc=[];
   if(trKind==="本店仓库"){
    trAmt=invMoveWh(tri,trFrom,trTo,trq,{alloc:trAlloc})||0;
    trStatus="已到仓";
    stockLedgerAdd("调拨出库",tri,-trq,"调拨 "+trNo+" · "
     +trFrom+" → "+trTo,-trAmt,{wh:trFrom,batchAlloc:trAlloc});
    stockLedgerAdd("调拨入库",tri,trq,"调拨 "+trNo+" · "
     +trFrom+" → "+trTo,trAmt,{wh:trTo,batchAlloc:trAlloc})}
   else{
    trAmt=r2(invConsumeWh(tri,trFrom,trq,{alloc:trAlloc}));
    trStatus="已调出";
    stockLedgerAdd("出库",tri,-trq,"调拨 "+trNo+" · "
     +trFrom+" → "+trTo,-trAmt,{wh:trFrom,batchAlloc:trAlloc})}
   var trDoc={id:uid("tr"),no:trNo,
    time:localToday()+" "+nowT(),invId:tri.id,name:tri.name,qty:trq,
    unit:tri.unit,from:trFrom,to:trTo,kind:trKind,amt:trAmt,
    batchAlloc:trAlloc,
    note:$("#tr-note").value.trim(),status:trStatus};
   S.transfers.unshift(trDoc);
   log("调拨",trNo+" "+tri.name+" "+trq+tri.unit+" "
    +trFrom+" → "+trTo);
   save();closeModal();stockTab="transfer";render();
   toast(trKind==="本店仓库"
    ?"已调到 "+trTo+"，"+trFrom+" 扣 "+trq+tri.unit+"、"+trTo+" 加 "+trq+tri.unit
    :"调拨单 "+trNo+" 已调出，等对方签收");break}
 case "transfer-sign":{ensureStockCfg();
   var trs=S.transfers.filter(function(t){return t.id===id})[0];
   if(!trs){toast("调拨单不存在");break}
   if(trs.status!=="已调出"){
    toast(trs.no+" 已"+trs.status+"，不能重复签收");break}
   showModal("<h2>签收调拨单 · "+esc(trs.no)+"</h2>"
    +'<p class="muted">'+esc(trs.name)+" 调出 "+trs.qty+esc(trs.unit)
    +" · "+esc(trs.from)+" → "+esc(trs.to)+"</p>"
    +'<div class="mp-form">'
    +'<label class="f"><span>实收数量</span><input id="tr-recv" type="number" step="0.1" min="0" value="'
    +trs.qty+'"></label>'
    +'<label class="f"><span>签收人</span><input id="tr-signer" value="'
    +esc(loginPersonName()||"")+'"></label>'
    +'<label class="f"><span>短收差额处理（实收少于调出时）</span>'
    +'<select id="tr-short-handle"><option>待查</option>'
    +'<option>退回本店</option><option>报损</option></select></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="transfer-sign-do" data-id="'
    +trs.id+'">确认签收</button></div>',true);break}
 case "transfer-sign-do":{ensureStockCfg();
   var trs2=S.transfers.filter(function(t){return t.id===id})[0];
   if(!trs2){toast("调拨单不存在");break}
   if(trs2.status!=="已调出"){
    toast(trs2.no+" 已"+trs2.status+"，不能重复签收");break}
   trs2.receivedQty=parseFloat($("#tr-recv").value);
   if(isNaN(trs2.receivedQty)||trs2.receivedQty<0)trs2.receivedQty=trs2.qty;
   trs2.receivedQty=Math.min(trs2.receivedQty,trs2.qty);
   trs2.signer=$("#tr-signer").value.trim();
   trs2.signedAt=localToday()+" "+nowT();
   trs2.status="已签收";
   var trShort=transferShortageApply(trs2,
    ($("#tr-short-handle")||{}).value||"待查");
   log("调拨签收",trs2.no+" 实收 "+trs2.receivedQty+trs2.unit
    +" 签收人 "+trs2.signer);
   save();closeModal();render();
   toast(trs2.no+" 已签收，实收 "+trs2.receivedQty+trs2.unit
    +(trShort>0?"，短收 "+trShort+trs2.unit+" · "+trs2.shortageStatus:""));break}
 case "transfer-shortage":{ensureStockCfg();
   var trsh=S.transfers.filter(function(t){return t.id===id})[0];
   if(!trsh||trsh.shortageStatus!=="待查"){
    toast("这张调拨单没有待查短收");break}
   showModal("<h2>处理调拨短收 · "+esc(trsh.no)+"</h2>"
    +'<p class="muted">'+esc(trsh.name)+" 调出 "+trsh.qty+esc(trsh.unit)
    +" · 实收 "+trsh.receivedQty+esc(trsh.unit)
    +" · 短收 "+trsh.shortageQty+esc(trsh.unit)+"</p>"
    +'<label class="f"><span>差额处理</span><select id="tr-short-handle2">'
    +'<option>退回本店</option><option>报损</option>'
    +'<option>待查</option></select></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="transfer-shortage-do" data-id="'
    +trsh.id+'">确认处理</button></div>',true);break}
 case "transfer-shortage-do":{ensureStockCfg();
   var trsh2=S.transfers.filter(function(t){return t.id===id})[0];
   if(!trsh2||trsh2.shortageStatus!=="待查"){
    toast("短收已处理，不能重复处理");break}
   var trHandle=($("#tr-short-handle2")||{}).value||"待查";
   transferShortageApply(trsh2,trHandle);
   save();closeModal();render();
   toast(trsh2.no+" 短收 "+trsh2.shortageQty+trsh2.unit
    +" · "+trsh2.shortageStatus);break}
 case "transfer-undo":{ensureStockCfg();
   var tru=S.transfers.filter(function(t){return t.id===id})[0];
   if(!tru){toast("调拨单不存在或已撤销");break}
   if(tru.status==="已签收"){
    toast(tru.no+" 对方已签收实收 "+tru.receivedQty+tru.unit
     +"，不能撤销调拨；短收差额在调拨单上处理");break}
   if(tru.status!=="已调出"&&tru.status!=="已到仓"){
    toast(tru.no+" 当前"+tru.status+"，不能撤销");break}
   var tri2=invById(tru.invId)||invByName(tru.name);
   if(!tri2){toast("原料已删除，撤销不了，先把原料加回来");break}
   if(tru.status==="已到仓"){
    var _undoAmt=Array.isArray(tru.batchAlloc)&&tru.batchAlloc.length
     ?invUndoMoveWh(tri2,tru.batchAlloc,tru.to,tru.from)
     :invMoveWh(tri2,tru.to,tru.from,tru.qty);
    if(_undoAmt==null){
     toast(tru.to+" 里调入的 "+tru.name+" 批次已不够 "+tru.qty
      +tru.unit+"，撤销不了");break}
    stockLedgerAdd("调拨出库",tri2,-tru.qty,"撤销调拨 "+tru.no,
     -(tru.amt||0),{wh:tru.to,batchAlloc:tru.batchAlloc});
    stockLedgerAdd("调拨入库",tri2,tru.qty,"撤销调拨 "+tru.no,
     tru.amt||0,{wh:tru.from,batchAlloc:tru.batchAlloc})}
   else{
    if(Array.isArray(tru.batchAlloc)&&tru.batchAlloc.length)
     invRestoreMove(tri2,{batchAlloc:tru.batchAlloc},tru.qty);
    else invAdd(tri2,tru.qty,tri2.cost||0,tri2.expire,tru.from);
    stockLedgerAdd("入库",tri2,tru.qty,"撤销调拨 "+tru.no,
     tru.amt||0,{wh:tru.from,batchAlloc:tru.batchAlloc})}
   S.transfers=S.transfers.filter(function(t){return t.id!==id});
   log("撤销调拨",tru.no);save();render();
   toast("调拨已撤销，库存已退回 "+tru.from);break}
 case "area-add":{var an=$("#area-new").value.trim();if(!an){toast("填区域名");break}
   if(S.areas.indexOf(an)>=0){toast("已有这个区域");break}
   S.areas.push(an);render();toast("区域已添加："+an);break}
 case "area-down":{var adi=parseInt(el.getAttribute("data-i"),10);
   if(adi<S.areas.length-1){var atmp=S.areas[adi+1];S.areas[adi+1]=S.areas[adi];S.areas[adi]=atmp}render();break}
 case "area-del":{var ad=el.getAttribute("data-a");
   if(S.tables.some(function(x){return x.area===ad})){toast("这个区域还有桌台，先移走桌台");break}
   S.areas=S.areas.filter(function(a){return a!==ad});
   S.printers.forEach(function(pr){pr.areas=(pr.areas||[]).filter(function(a){return a!==ad})});
   render();break}
 case "area-up":{var ai=parseInt(el.getAttribute("data-i"),10);
   if(ai>0){var tmp=S.areas[ai-1];S.areas[ai-1]=S.areas[ai];S.areas[ai]=tmp}render();break}
 case "fd-table":{var _ftn=el.getAttribute("data-name");
   var _ft=S.tables.filter(function(x){return x.name===_ftn})[0];
   var _fr=S.reservations.filter(function(x){return x.table===_ftn
     &&x.status==="待到店"&&x.date===localToday()})[0];
   if(_fr){reservedInfoModal(_ft,_fr);break}
   if(_ft&&_ft.status!=="busy"&&!_ft.paidAt){
    window._fdSelTable=window._fdSelTable===_ftn?"":_ftn;render();
    if(window._fdSelTable)toast("已选 "+_ftn+"，点下面占座预订或散客开台");break}
   if(_ft)showModal("<h2>"+esc(_ftn)+"</h2><p class=\"muted\">"
    +(_ft.paidAt?"已结账，待清台":(_ft.people?_ft.people+"人 · ":"")
      +money(orderTotal(_ft.order||[])))+"</p>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   break}
 case "fd-area":window._fdArea=el.getAttribute("data-v");render();break;
 case "fd-freeonly":window._fdFreeOnly=!window._fdFreeOnly;render();break;
 case "fd-sel-cancel":window._fdSelTable="";render();break;
 case "fd-book-sel":{var _bs=window._fdSelTable;if(!_bs)break;
   rvDraftForm=Object.assign({},rvDraftForm||{},{table:_bs,date:localToday()});
   window._fdSelTable="";window._resGroupOpen="日常预订";window._resSel="resNew";
   view="reserve";render();toast("已选 "+_bs+"，填客人信息，再点预订");break}
 case "fd-walkin":{var _wk=window._fdSelTable;window._fdSelTable="";
   var _wt=S.tables.filter(function(x){return x.name===_wk})[0];
   if(_wt&&_wt.status!=="busy"){view="biz";render();
     var _wb=document.createElement("button");
     _wb.setAttribute("data-act","open-now");_wb.setAttribute("data-id",_wt.id);
     document.body.appendChild(_wb);_wb.click();_wb.remove()}
   else toast("这桌不能散客开台");break}
 case "fd-go":window._resGroupOpen="日常预订";window._resSel="resMap";
   view="reserve";render();viewTop();break;
 case "fd-new":window._resGroupOpen="日常预订";window._resSel="resNew";
   view="reserve";render();
   var _fdn=document.getElementById("resNew");
   if(_fdn)_fdn.scrollIntoView({block:"start"});break;
 case "fd-clear":window._fdQ="";render();break;
 case "fd-wait-pass":{var _fw=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
   if(_fw){_fw.passed=true;if(_fw.status==="called")_fw.status="waiting";
    log("等位过号",_fw.num+"号 "+_fw.name);render();
    toast(_fw.num+" 号已过号，客人回来点叫号或入座")}break}
  case "go-tq":view="store";tqPrintMode=false;curTable=null;render();
   var tqEl=document.getElementById("tqSection");
   if(tqEl)tqEl.scrollIntoView({behavior:"smooth",block:"start"});break;
 case "go-people":view="people";peopleTab="archive";curTable=null;render();break;
 case "start-biz":view="biz";curTable=null;closeModal();render();
   viewTop();toast("开始营业");break;
 }
}
/* 巨型事件分发拆分第二轮：员工运营模块动作（原 switch 内分支原样搬出） */
function handleStaffOpsAct(act,el,id,ctx,t,e){
 switch(act){
 case "clock-reset":{if(!S.theme)S.theme={};
   S.theme.clock={show:true,bg:(/^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6"),fg:"#7a5a24",scale:100};
   save();applyClockCfg();render();toast("时间已恢复默认");break}
  case "sys-brand-save":if(brandLocked()){toast("已锁定，管理员登录后才能改");break}
  ensureHqContact();
  S.sysBrand.name=$("#sys-brand-name").value.trim()||"点食成金";
  S.sysBrand.sub=$("#sys-brand-sub").value.trim()||"收银点餐系统";
  if($("#sys-brand-maint"))S.sysBrand.maint=$("#sys-brand-maint").value.trim();
  if($("#sys-brand-hq-phone"))S.sysBrand.hqPhone=$("#sys-brand-hq-phone").value.trim();
  if($("#sys-brand-hq-wechat"))S.sysBrand.hqWechat=$("#sys-brand-hq-wechat").value.trim();
  save();render();toast("系统品牌与总部联系已保存");break;
 case "waiter-add":{
   waiterName=($("#w-name")||{}).value||waiterName;
   waiterTable=($("#w-table")||{}).value||waiterTable;
   var wd=S.dishes.filter(function(d){return d.id===id})[0];if(!wd)break;
   var ex=waiterCart.filter(function(i){return i.dishId===id})[0];
   if(ex)ex.qty++;else waiterCart.push({dishId:id,name:wd.name,price:wd.price,qty:1});
   render();break}
 case "waiter-cat":waiterName=($("#w-name")||{}).value||waiterName;waiterTable=($("#w-table")||{}).value||waiterTable;waiterCat=(waiterCat===el.getAttribute("data-v")?"":el.getAttribute("data-v"));render();break;
 case "waiter-inc":{var wi=waiterCart[+el.getAttribute("data-i")];if(wi)wi.qty++;render();break}
 case "waiter-dec":{var wd2=waiterCart[+el.getAttribute("data-i")];if(wd2){wd2.qty--;if(wd2.qty<=0)waiterCart.splice(+el.getAttribute("data-i"),1)}render();break}
 case "waiter-clear":waiterCart=[];render();break;
 case "waiter-submit":{
   var wT0=Date.now();
   if(!waiterCart.length){toast("先点选菜品");break}
   var wn=($("#w-name").value||"").trim()||"服务员";
   var wt=S.tables.filter(function(t){return t.id===$("#w-table").value})[0];
   if(!wt)break;
    var _wp=parseInt((($("#w-people")||{}).value),10);
   if(wt.status!=="busy"){wt.status="busy";wt.people=_wp>0?_wp:(wt.people||2);wt.openedAt=nowT();wt.openedAtISO=new Date().toISOString();
     addTableware(wt,wt.people,S.settings.tableware);syncPerPersonFees(wt)}
    else if(_wp>0&&_wp!==wt.people)setTablePeople(wt,_wp);
   wt.waiter=wn;
   if(waiterMemberId)wt.memberId=waiterMemberId;
   waiterCart.forEach(function(i){wt.order.push({key:uid("i"),dishId:i.dishId,name:i.name,
    price:i.price,qty:i.qty,note:"服务员点餐·"+wn+(($("#w-note")||{}).value?" · "+$("#w-note").value.trim():""),status:"new"})});
   var _wNews=wt.order.filter(function(i){return i.status==="new"});
   _wNews.forEach(function(i){i.status="sent";i.sentAt=new Date().toISOString()});
   var _wPj=_wNews.length?printKitchenTickets(wt,_wNews):null;
   var lat2=Math.max(1,Date.now()-wT0);
   S.waiterSync.unshift({time:nowT(),waiter:wn,table:wt.name
    +(wt.memberId&&memberById(wt.memberId)?" · 会员"+memberById(wt.memberId).name:""),
    items:waiterCart.map(function(i){return i.name+"×"+i.qty}).join("、"),latency:lat2});
   log("服务员点餐",wn+" "+wt.name+" 本机处理"+lat2+"ms");
   var tmAmt=waiterCart.reduce(function(a,i){return a+i.price*i.qty},0);
   opLog(wn,"服务员","点菜",wt.name,tmAmt,
    "手机点菜下单 "+waiterCart.map(function(i){return i.name+"x"+i.qty}).join("、"));
   var tmX=ensureTerminals().filter(function(x){return x.person===wn})[0];
   if(!tmX){tmX={id:uid("tm"),code:"ZD-"+(S.terminals.length+1),person:wn,role:"服务员",
     account:"服务员账号 · "+wn,device:"服务员手机",os:"点餐App",area:wt.area,table:wt.name,
     status:"idle",activity:"",cartCount:0,cartAmount:0,lastSeenSec:0,loginAt:nowT(),
     loggedIn:true,lastActiveAt:nowT(),network:"店内WiFi",signal:"强",battery:80,
     ip:"192.168.1."+(40+S.terminals.length),todayOrders:0,todayAmount:0};
    S.terminals.push(tmX);
    opLog(wn,"服务员","登录","—",0,"手机登录点餐App")}
   if(tmX){tmX.status="idle";tmX.area=wt.area;tmX.table=wt.name;tmX.cartCount=0;tmX.cartAmount=0;
    tmX.lastSeenSec=0;tmX.todayOrders=(tmX.todayOrders||0)+1;
    tmX.todayAmount=(tmX.todayAmount||0)+tmAmt;
    tmX.loggedIn=true;tmX.lastActiveAt=nowT();
    tmX.activity=""+wt.name+" 下单"}
   announce("order",wt.name+" 服务员 "+wn+" 点餐已同步后厨");
   waiterCart=[];waiterMemberId="";memQ.waiter="";render();
   toast(_wPj&&_wPj.skipped&&_wPj.reason!=="tableware"
    ?"已下单到后厨，但后厨自动打印已关闭，未出单，请到打印记录补打"
    :"已下单到后厨并打后厨单 · 处理 "+lat2+"ms");break}
 case "copy-text":{var ct=el.getAttribute("data-text")||"";
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(ct).then(function(){toast("已复制："+ct)})
     .catch(function(){toast("复制失败，请手动抄："+ct)});
   else toast(ct);break}
 case "ime-save":S.settings.ime=$("#ime-default").value;
   var skm=$("#screen-kb-mode");if(skm)S.settings.screenKb=skm.value;
   save();render();toast("默认输入法已保存");break;
 case "ime-open":kbTarget=$("#ime-test");kbComp="";kbStrokes=0;
   kbMode=S.settings.ime||"pinyin";kbRender();kbTarget.focus();break;
 case "boss-ask":case "boss-ask-send":{
   var q=act==="boss-ask"?el.getAttribute("data-v")
    :($("#boss-ask-input")?$("#boss-ask-input").value.trim():"");
   if(!q){toast("先输入问题");break}
   if(!window._bossChat)window._bossChat=[];
   window._bossChat.push({me:1,text:q});
   window._bossChat.push({me:0,text:bossAnswer(q)});
   render();
   var bc=document.getElementById("bossChat");
   if(bc)bc.scrollIntoView({block:"start"});
   var bl=document.getElementById("bossChatLog");
   if(bl)bl.scrollTop=bl.scrollHeight;break}
 case "boss-voice":{
   var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){toast("当前设备不支持语音识别，请打字问");break}
   var rec=new SR();rec.lang="zh-CN";
   rec.onresult=function(ev){
    var txt=ev.results[0][0].transcript;
    var inp=$("#boss-ask-input");if(inp)inp.value=txt;
    var btn=document.querySelector('[data-act="boss-ask-send"]');
    if(btn)btn.click()};
   rec.onerror=function(){toast("语音识别失败，请打字问")};
   rec.start();toast("请说话…");break}
 case "method-add":{var o7=orderOf(ctx),it7=o7.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var mv=($("#method-new")||{}).value||"";mv=mv.trim().replace(/\s+/g,"");
   if(!mv){toast("先输入自定义做法");break}
   if(it7)applyNote(it7,"method");
   S.settings.customMethods=S.settings.customMethods||[];
   if(S.settings.customMethods.indexOf(mv)<0)S.settings.customMethods.push(mv);
   if(it7){var p7=noteParts(it7);
     if(p7.method.indexOf(mv)<0)it7.note=(it7.note?it7.note+" ":"")+mv;
     noteModal(it7,ctx,"method")}
   save();toast("已添加自定义做法："+mv);break}
 case "method-del":{var o8=orderOf(ctx),it8=o8.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var dn=el.getAttribute("data-n");
   if(it8)applyNote(it8,"method");
   S.settings.customMethods=(S.settings.customMethods||[]).filter(function(x){return x!==dn});
   if(it8){it8.note=(it8.note||"").split(/\s+/).filter(function(w){return w&&w!==dn}).join(" ");
     noteModal(it8,ctx,"method")}
   save();toast("已删除自定义做法："+dn);break}
 case "handover":handoverModal();break;
 case "handover-print-only":{
   var _st3=shiftStats(),_ex3=handoverExtra(),_ht=handoverText(_st3,_ex3);
   window._hoStash=_ex3;_printNowText=_ht;
   log("打印交班单","本班实收 "+money(_st3.paid)+"（只打印，未交班）");save();
   showModal("<h2>交班单预览</h2>"+receiptHtml(_ht)
    +'<div class="foot"><button class="btn" data-act="handover">返回交班</button>'
    +'<button class="btn teal big" data-act="print-now">打印交班单</button></div>',true);
   renderQrs();break}
 case "handover-save":{
   var _hoRes=parseFloat(($("#ho-reserve")||{}).value);
   if(_hoRes<0){toast("备用金不能小于 0，填 0 或正数");break}
   saveHandover(false,false);closeModal();render();break}
 case "handover-undo":{
   if(!isBossRole()){toast("反结班要老板权限，员工不能撤回交班");break}
   var lastHo=lastHandoverToday();
   if(!lastHo){toast("今天还没有交班记录");break}
   if(el.getAttribute("data-confirm")!=="1"){
    el.setAttribute("data-confirm","1");el.textContent="再点一次确认反结班";
    toast("反结班会撤回 "+lastHo.time+" 的交班，恢复上一班次，再点一次确认");break}
   S.handovers=S.handovers.filter(function(h){return h.id!==lastHo.id});
   if(Array.isArray(S.shiftReserves))
    S.shiftReserves=S.shiftReserves.filter(function(r){
     return !(r.date===today()&&r.shiftNo>shiftNoToday())});
   S.bills.forEach(function(b){
    if(billBizDate(b)===today()&&b.shiftNo&&b.shiftNo>shiftNoToday()){
     b.shiftNo=shiftNoToday();b.shift=currentShiftLabel()}});
   log("反结班","老板撤回 "+lastHo.time+" 交班，恢复"+currentShiftLabel());
   opLog(loginPersonName()||"老板","老板","反结班","—",0,
    "撤回 "+lastHo.time+" 交班记录，恢复"+currentShiftLabel());
   save();closeModal();view="biz";render();
   toast("已反结班，恢复"+currentShiftLabel());break}
 case "handover-force":
 case "handover-print":{
   if(el.getAttribute("data-act")==="handover-print"){
    var _hoRes2=parseFloat(($("#ho-reserve")||{}).value);
    if(_hoRes2<0){toast("备用金不能小于 0，填 0 或正数");break}
    window._hoStash=handoverExtra();
    var _st2=shiftStats(),_diff2=handoverCashDiff(_st2,window._hoStash);
    if(_diff2!==0&&!window._hoStash.diffReason){
     toast("现金差额 "+money(_diff2)+"，先选/填现金长短款原因才能交班");break}
    if(unsettledModal("handover"))break}
   if(window._handoverBusy&&Date.now()-window._handoverBusy<5000)break;
   window._handoverBusy=Date.now();
   saveHandover(true,true);autoBackupOnHandover();window._hoStash=null;
   var hml=merchantLoggedStore();
   if(hml){log("交班退出",hml.storeName+" 商户ID "+hml.merchantId);
    opLog(loginPersonName()||hml.account||"商户","商户","交班退出","—",0,"交班完成自动退出，接班人重新登录")}
   setMerchantSession(null);loginSetup=null;loginErr="";
   if(testMode){/* 审计189 等IDB落盘再重载退出测试店 */
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();break}
   closeModal();view="home";render();viewTop();
   toast("交班完成，交班单已打印，请接班人登录");break}
case "review-add":{if(!Array.isArray(S.reviews))S.reviews=[];
var rvText=$("#rv2-text").value.trim();if(!rvText){toast("填评价内容");break}
S.reviews.unshift({id:uid("rv"),platform:$("#rv2-platform").value,
 name:$("#rv2-name").value.trim()||"顾客",
 stars:Math.min(5,Math.max(1,parseInt($("#rv2-stars").value,10)||5)),
 text:rvText,reply:"",time:today()+" "+nowT()});
save();render();revealId("mktWecom");toast("评价已录入");break}
case "review-reply":{var rvr=(S.reviews||[]).filter(function(x){return x.id===id})[0];
var rvIn=$("#rv-reply-"+id);
if(!rvr||!rvIn||!rvIn.value.trim()){toast("填回复内容");break}
rvr.reply=rvIn.value.trim();save();render();revealId("mktWecom");
toast("已回复");break}
   case "people-tab":peopleTab=el.getAttribute("data-v")||"archive";render();break;
 case "opening-open":openingModal();break;
 case "opening-save":{ensureStockCfg();
   var opDate=$("#op-date").value||localToday();
   var opTotal=0,opN=0;
   S.inventory.forEach(function(i){
    var q=parseFloat(($("#op-qty-"+i.id)||{}).value);
    var c=parseFloat(($("#op-cost-"+i.id)||{}).value);
    if(isNaN(q)||q<0)q=0;
    if(isNaN(c)||c<0)c=i.cost||0;
    i.batches=q>0?[{qty:r2(q),price:c,expire:i.expire||"",
     inAt:"期初",wh:i.warehouse||"后厨仓"}]:[];
    i.qty=r2(q);i.cost=c;invSync(i);
    if(q>0){opN++;opTotal+=q*c;
     stockLedgerAdd("期初库存",i,q,"期初建账 "+opDate,r2(q*c))}});
   S.stockOpening={date:opDate,at:localToday()+" "+nowT(),
    total:r2(opTotal),items:opN,by:loginPersonName()||""};
   log("期初建账",opDate+" "+opN+" 种原料 期初值 "+money(opTotal));
   save();closeModal();render();
   toast("期初建账完成："+opN+" 种原料，期初库存值 "+money(opTotal));break}
 case "calc-key":calcPress(el.getAttribute("data-v"));break;
 case "calc-clear":calcExpr="";render();break;
 case "calc-hist":calcExpr=el.getAttribute("data-v")||"";render();break;
 case "calc-hist-clear":calcHist=[];render();toast("计算记录已清");break;
 case "calc-copy":{var cr=calcEval(calcExpr);
   if(cr==null){toast("先算出一个结果再复制");break}
   var ct2=calcFmt(cr).replace(/,/g,"");
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(ct2).then(function(){toast("结果已复制："+ct2)},
     function(){toast("复制没成功，结果是 "+ct2)});
   else toast("结果是 "+ct2);break}
 case "store-save":S.store.name=$("#sys-name").value.trim()||S.store.name;
   S.store.phone=$("#sys-phone").value.trim();S.store.address=$("#sys-addr").value.trim();
   render();toast("店面信息已保存");break;
 case "op-person":opPerson=el.getAttribute("data-v")||"全部";render();
   var opEl=document.getElementById("accountOps");
   if(opEl)opEl.scrollIntoView({block:"start"});break;
 case "op-type":opType=el.getAttribute("data-v")||"全部";render();
   var opEl2=document.getElementById("accountOps");
   if(opEl2)opEl2.scrollIntoView({block:"start"});break;
 case "price-params-save":{
   var pc8=ensurePriceCfg();
   pc8.decimals=parseInt($("#pp-decimals").value,10)||2;
   pc8.taxRate=Math.max(0,parseFloat($("#pp-tax-rate").value)||0);
   pc8.activityOn=$("#pp-activity").checked;pc8.groupOn=$("#pp-group").checked;
   pc8.specOn=$("#pp-spec").checked;
   pc8.packOn=$("#pp-pack").checked;pc8.taxIncluded=$("#pp-tax-included").checked;
   pc8.minQtyOn=$("#pp-min-qty").checked;pc8.maxQtyOn=$("#pp-max-qty").checked;
   pc8.showMemberPrice=$("#pp-show-member").checked;
   log("价格参数","保存价格参数");save();render();toast("价格参数已保存");break}
 case "task-add":{
  ensureReserveCfg();
  var tt=$("#tk-title").value.trim();if(!tt){toast("填任务内容");break}
  S.reserveTasks.unshift({id:uid("rt"),title:tt,type:$("#tk-type").value,
   cust:$("#tk-cust").value.trim(),due:$("#tk-due").value||today(),
   owner:$("#tk-owner").value.trim()||"店长",priority:$("#tk-priority").value,done:false});
  render();toast("任务已添加");break}
 case "task-done":{
  var td=S.reserveTasks.filter(function(x){return x.id===id})[0];
  if(td)td.done=true;render();toast("任务已完成");break}
 case "task-del":
  S.reserveTasks=S.reserveTasks.filter(function(x){return x.id!==id});
  render();toast("任务已删除");break;
 case "sales-target-save":{
  ensureReserveCfg();
  $$("[data-sales-target]").forEach(function(inp){
   var tg=S.salesTargets.filter(function(x){
    return x.name===inp.getAttribute("data-sales-target")})[0];
   if(tg)tg.target=parseFloat(inp.value)||0});
  render();toast("销售目标已保存");break}
 case "boss-trial":S.bossAI.trialStart=today();log("老板AI管家试用","开始 "+S.bossAI.trialDays+" 天");
   render();toast("免费试用已开通，"+S.bossAI.trialDays+" 天内全部功能可用");break;
 case "boss-pay":{var bp2=S.bossAI;
   showModal("<h2>付费解锁老板AI管家</h2>"
    +'<div class="paywall" style="padding:10px 0"><div class="pw-price">'+bp2.price
    +'<span style="font-size:16px;color:var(--muted)"> / '+esc(bp2.period)+"</span></div>"
    +(safeQr(S.store.qr)?'<img loading="lazy" src="'+esc(safeQr(S.store.qr))+'" alt="收款二维码" style="width:170px;height:170px;object-fit:contain;margin:16px auto;display:block">'
      :'<p class="muted">扫码付款</p>')
    +'</div>'
    +'<label class="f"><span>解锁码</span><input id="boss-unlock-code" placeholder="解锁码" aria-label="解锁码"></label>'
    +'<div class="foot"><button class="btn" data-act="close">稍后再说</button>'
    +'<button class="btn pri big" data-act="boss-unlock">确认解锁</button></div>');break}
 case "boss-unlock":
   if(S.bossAI.unlockCode&&$("#boss-unlock-code").value.trim()===S.bossAI.unlockCode){
    S.bossAI.unlocked=true;log("老板AI管家解锁","付费开通");
    closeModal();view="boss";render();toast("解锁成功，老板AI管家全部功能已开通")}
   else toast(S.bossAI.unlockCode?"解锁码不对":"未开通");break;
 case "role-add":{if(!canManagePeople()){toast("没有人员管理权限");break}var rn2=(($("#role-new-name")||{}).value||"").trim();
   if(!rn2){toast("填角色名");break}
   var rnNorm=rn2.replace(/[\s\u200b-\u200f\ufeff]/g,"");
   if(["集团总经理","老板","总经理","老板娘","店长"].indexOf(rnNorm)>=0
    ||roleByName(rnNorm)){toast("这个角色名不能用");break}
   rn2=rnNorm;
   if(roleByName(rn2)){toast("这个角色已存在");break}
   staffRolesEnsure().push({id:uid("role"),name:rn2,builtin:false,
    perms:rolePerms(["biz","chat"],["order"])});
   staffRolesEnsure();save();render();toast("自定义角色「"+rn2+"」已建，勾权限后绑员工");break}
 case "role-del":{if(!canManagePeople()){toast("没有人员管理权限");break}S.staffRoles=staffRolesEnsure().filter(function(r){return r.id!==id});
   save();render();toast("角色已删除");break}
 case "role-use":{if(!canManagePeople()){toast("没有人员管理权限");break}var ru=roleById(id);if(!ru)break;
   _rolePreview=ru.name;try{ipcSessionSync()}catch(e){}view="home";render();viewTop();
   toast("正在预览「"+ru.name+"」职务，没权限的模块已隐藏，点顶部条退出预览");break}
 case "role-preview-exit":rolePreviewExit();break;
 case "cx-popup-read":{var cpr=(cxEnsure().msgs["g:gall"]||[])
    .filter(function(m){return m.id===id})[0];
   if(cpr){cpr.readBy=cpr.readBy||[];
    if(cpr.readBy.indexOf("me")<0)cpr.readBy.push("me");save()}
   closeModal();render();
   setTimeout(cxGroupPopupCheck,300);break}
 case "cx-popup-later":closeModal();break;
 case "cx-popup-go":closeModal();view="chat";cxTab="chat";cxConv="g:gall";
   cxMarkRead("g:gall");render();break;
 case "cx-catchup":{var cn=cxCatchUp();render();
   toast(cn?("补收完成，"+cn+" 条集团消息未读"):"补收完成，没有未读集团消息");break}
 case "demo-clear":demoClearConfirm();break;
 case "demo-clear-do":doClearDemoData();break;
 case "formal-biz":formalBizConfirm();break;
 case "formal-clear-do":doFormalBiz(true);break;
 case "formal-direct-do":doFormalBiz(false);break;
 case "demo-restore":restoreDemoConfirm();break;
 case "demo-restore-do":doRestoreDemo();break;
 case "full-reset":fullResetConfirm();break;
 case "full-reset-do":doFullReset();break;
 }
}
