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
