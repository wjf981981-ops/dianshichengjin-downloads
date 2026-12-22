function handleBillAct(act,el,id){
 switch(act){
 case "bill-filter":billF={from:$("#bf-from").value,to:$("#bf-to").value,table:$("#bf-table").value.trim(),pay:$("#bf-pay").value,shift:($("#bf-shift")||{}).value||"全部班次"};billLimit=50;billDbQuery(billF.from,billF.to);render();break;
  case "bill-range":{var _bd=parseInt(el.getAttribute("data-v"),10)||0;var _bt=new Date();var _bf=new Date(Date.now()-(_bd-1)*864e5);var _fmt=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};billF.from=_fmt(_bf);billF.to=_fmt(_bt);billF.shift="全部班次";billLimit=50;billDbQuery(billF.from,billF.to);render();break}
 case "bill-more":billLimit+=50;render();break;
 case "bill-all":billF={from:"",to:"",table:"",pay:"全部",shift:"全部班次"};billLimit=50;billDbQuery("","");render();break;
 case "bill-detail":billDetail(S.bills.filter(function(b){return b.id===id})[0]);break;
 case "bill-invoice":invoiceModal(S.bills.filter(function(b){return b.id===id})[0]);break;
 case "bill-invoice-issue":{var _ib=S.bills.filter(function(b){return b.id===id})[0];
   var _ir=invoiceIssue(_ib,{title:($("#inv-m-title")||{}).value,
    taxNo:($("#inv-m-tax")||{}).value,email:($("#inv-m-email")||{}).value});
   toast(_ir.msg);if(_ir.ok){save();closeModal();render()}break}
 case "bill-invoice-red":{var _rb=S.bills.filter(function(b){return b.id===id})[0];
   var _rr=invoiceRed(_rb,null,(($("#inv-red-reason")||{}).value||"").trim()||"手动红冲");
   toast(_rr.msg);if(_rr.ok){save();closeModal();render()}break}
 case "bill-reprint":{var _bp=S.bills.filter(function(b){return b.id===id})[0];
   if(_bp){_bp.reprintCount=(_bp.reprintCount||0)+1;_bp.reprintAt=localToday()+" "+nowT();
    log("补打账单",_bp.id+" "+_bp.label+" 第"+_bp.reprintCount+"次 "+_bp.reprintAt);save();
    var _rt="【补打 第"+_bp.reprintCount+"次 "+_bp.reprintAt+"】\n"+receiptText(_bp);
    _printNowText=_rt;
    ensurePrintRecords();
    var _orig=(S.printRecords||[]).filter(function(r){
      return r.kind==="前台"&&(r.title||"").indexOf(_bp.id)>=0})[0];
    window._reprintPrinterId=_orig?_orig.printerId:"";
    showModal("<h2>补打预览 · "+_bp.id+"</h2>"+receiptHtml(_rt)
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn teal big" data-act="print-now">打印补打单</button></div>');renderQrs()}
   break}
 case "bill-return-dish":{var b=S.bills.filter(function(x){return x.id===id})[0];
   if(!b){toast("账单不存在");break}
   if(isDayLocked(billBizDate(b))&&!isBossRole()){toast(billBizDate(b)+" 已日结锁定，退菜改账要老板权限");break}
   if(b.voided||b.refunded){toast("这单已退单，不能再退菜");break}
   var _idx=parseInt(el.getAttribute("data-idx"),10),bi=(b.items||[])[_idx];
   if(!bi){toast("这道菜不存在");break}
   if(bi.status==="returned"){toast("这道菜已经退过了，不能重复退");break}
   if(isGiftItem(bi)){toast("赠菜不能退菜退款");break}
   applyBillVoid(b,[{idx:_idx,qty:bi.qty}],function(){billDetail(b)});
   break}
 case "bill-void":billVoidModal(S.bills.filter(function(x){return x.id===id})[0]);break;
 case "bill-void-part":{var bp=S.bills.filter(function(x){return x.id===id})[0];
   if(!bp){toast("账单不存在");break}
   var sel=billVoidSel(bp);
   if(!sel.length){toast("先勾选要退的菜品");break}
   applyBillVoid(bp,sel);break}
 case "bill-void-all":{var ba=S.bills.filter(function(x){return x.id===id})[0];
   if(!ba){toast("账单不存在");break}
   applyBillVoid(ba,null);break}
 case "bill-refund":{var b3=S.bills.filter(function(x){return x.id===id})[0];
   if(!b3)break;
   if(isDayLocked(billBizDate(b3))&&!isBossRole()){toast(billBizDate(b3)+" 已日结锁定，退款改账要老板权限");break}
   if(b3.refunded||b3.voided||b3._refunding||b3._voiding){
    toast("这单已经退款/退单，不能重复退款");break}
   var _rfCalc=billVoidRefundCalc(b3,null);
   var _rfAmt=_rfCalc.refund,_rfChannel=_rfCalc.refundChannel;
   if(!refundSupGate(b3,Math.round((_rfAmt+(_rfCalc.creditCut||0))*100)/100,
     function(){var _rb=document.createElement("button");
      _rb.setAttribute("data-act","bill-refund");_rb.setAttribute("data-id",id);
      _rb.style.display="none";document.body.appendChild(_rb);_rb.click();
      if(_rb.parentNode)_rb.parentNode.removeChild(_rb)}))break;
   b3._refunding=true;
   if(!b3._pendingRefundKey)b3._pendingRefundKey=b3.id+"-R"+Date.now().toString(36)
    +Math.random().toString(36).slice(2,7);
   flushSave(); /* 幂等键先真落账, 崩溃重试同一键不重复退 */
   toast("正在真支付原路退款 "+money(_rfChannel)
    +(_rfCalc.refundBal>0?"，退会员余额 "+money(_rfCalc.refundBal):"")
    +(_rfCalc.refundDeposit>0?"，退押金 "+money(_rfCalc.refundDeposit):"")
    +"…");
   (_rfChannel>0?refundBillReal(b3,_rfChannel,"整单退款",
     b3._pendingRefundKey):Promise.resolve()).then(function(){
    b3._refunding=false;b3._refundPending=false;b3._refundSupAuthed=false;
    delete b3._pendingRefundKey;
    b3.refunded=true;b3.voided=true;couponReturnOnRefund(b3);
    b3.refundAmt=Math.round(((b3.refundAmt||0)+_rfAmt)*100)/100;
    b3.voidedAmt=Math.round(((b3.voidedAmt||0)+_rfAmt)*100)/100;
    if(!Array.isArray(b3.refundPays))b3.refundPays=[];
    if(Array.isArray(b3.comboPays)&&b3.comboPays.length&&_rfChannel>0){
     var _cs3=b3.comboPays.reduce(function(a,cp){
      return a+(cp.amount||0)},0),_cd3=0;
     b3.comboPays.forEach(function(cp,ci){
      var _a3=ci===b3.comboPays.length-1
       ?Math.round((_rfChannel-_cd3)*100)/100
       :(_cs3>0?Math.round(_rfChannel*(cp.amount||0)/_cs3*100)/100:0);
      _cd3=Math.round((_cd3+_a3)*100)/100;
      if(_a3>0)b3.refundPays.push({method:cp.method,amount:_a3})})}
    else if(_rfChannel>0)
     b3.refundPays.push({method:b3.method||"现金",amount:_rfChannel});
    if(_rfCalc.refundBal>0)
     b3.refundPays.push({method:"会员余额",amount:_rfCalc.refundBal});
    if(_rfCalc.refundDeposit>0){
     b3.refundPays.push({method:"押金",amount:_rfCalc.refundDeposit});
     b3._rbDep=Math.round(((b3._rbDep||0)
      +_rfCalc.refundDeposit)*100)/100;
     depositLedgerAdd("退押金",_rfCalc.refundDeposit,
      b3.depositMethod||"现金",b3.depositTradeNo||"","已退",
      {billId:b3.id,tableId:b3.tableId||"",table:b3.label||""},
      "整单退款退押金抵扣部分")}
    if(_rfCalc.refundPrepaid>0){
     b3.refundPays.push({method:"预付抵扣",
      amount:_rfCalc.refundPrepaid});
     b3._rbPrepaid=Math.round(((b3._rbPrepaid||0)
      +_rfCalc.refundPrepaid)*100)/100;
     var _pa3=b3.prepaidAcctId?prepaidAcctById(b3.prepaidAcctId):null;
     if(_pa3){_pa3.balance=Math.round(
       ((+_pa3.balance||0)+_rfCalc.refundPrepaid)*100)/100;
      prepaidLedgerAdd("退款退预付",_pa3,_rfCalc.refundPrepaid,
       "预付抵扣","","已退",b3.id,"整单退款退回预付款账户")}
     else b3.prepaidRestorePending=Math.round(
      ((b3.prepaidRestorePending||0)+_rfCalc.refundPrepaid)*100)/100}
    b3.paid=0;b3.subtotal=0;b3._u=Date.now();
    invoiceRed(b3,null,"整单退款红冲");
    billStockRestore(b3,null,"退款回库");billMemberRollback(b3,1,"整单退款");
    save();billDetail(b3);
    toast("已原路退款 "+money(_rfChannel)+" 到客人账户"
     +(_rfCalc.refundBal>0?"，退会员余额 "+money(_rfCalc.refundBal):""))})
    .catch(function(e){b3._refunding=false;b3._refundSupAuthed=false;
     if(e&&e.pending){b3._refundPending=true;save();
      toast("退款待确认，没退单："+(e.message||e)
       +"。稍后再点退款用同一退款单号查确认，不要现金另退")}
     else toast("退款失败："+(e.message||e))});
   break}
 case "bill-reverse-code":{
   var _selPhone=(($("#bra-phone")||{}).value)||"";
    var _rr=smsCodeSend("reverse:"+id,billReverseAuthPhone(_selPhone),"反结账授权验证码");
    if(_rr.ok||_rr.pending)log("反结账验证码发送",id+" "+maskPhone(billReverseAuthPhone(_selPhone)));
   toast(_rr.msg);break}
 case "bill-reverse-auth-do":{var bra=S.bills.filter(function(x){return x.id===id})[0];
   if(!bra)break;
   var _mgr=(($("#bra-mgr")||{}).value||"").trim();
   var _code2=(($("#bra-code")||{}).value||"").trim();
   var _mgrSet=(S.checkoutCfg||{}).managerCode||"";
   if(_code2){var _ck2=smsCodeCheck("reverse:"+id,_code2);
    if(!_ck2.ok){toast(_ck2.msg);break}}
   else if(_mgrSet){
    if(_mgr!==_mgrSet){toast("店长授权码不对，或发短信验证码授权");break}}
   else if(!isBossRole()){
    toast("还没设店长授权码，也没用验证码，不能反结账。先在结账参数设店长授权码");break}
   bra._reverseAuthed=true;
   log("反结账授权",bra.id+" "+(_code2?("短信验证码 "+maskPhone((($("#bra-phone")||{}).value)||"")):"店长授权码"));
   closeModal();
   var _rb=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb){_rb=document.createElement("button");_rb.setAttribute("data-act","bill-reverse");
    _rb.setAttribute("data-id",id);_rb.style.display="none";document.body.appendChild(_rb)}
   _rb.click();
   break}
 case "bill-reverse-reason-pick":{var _ta=$("#brr-reason");if(_ta)_ta.value=el.getAttribute("data-r");break}
 case "bill-reverse-reason-do":{var brb=S.bills.filter(function(x){return x.id===id})[0];
   if(!brb)break;
   var _reason=(($("#brr-reason")||{}).value||"").trim();
   if(!_reason){toast("先写反结账原因");break}
   brb._reverseReason=_reason;closeModal();
   var _rb2=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb2){_rb2=document.createElement("button");_rb2.setAttribute("data-act","bill-reverse");
    _rb2.setAttribute("data-id",id);_rb2.style.display="none";document.body.appendChild(_rb2)}
   _rb2.click();
   break}
 case "bill-reverse-table-pick":{var brp=S.bills.filter(function(x){return x.id===id})[0];
   if(!brp)break;
   brp._reverseTableId=el.getAttribute("data-t");closeModal();
   var _rb3=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb3){_rb3=document.createElement("button");_rb3.setAttribute("data-act","bill-reverse");
    _rb3.setAttribute("data-id",id);_rb3.style.display="none";document.body.appendChild(_rb3)}
   _rb3.click();
   break}
 case "bill-reverse":{var b3=S.bills.filter(function(x){return x.id===id})[0];
   if(!b3)break;
   if(!b3._reverseReason){billReverseReasonModal(b3);break}
   if(!b3._reverseAuthed){billReverseAuthModal(b3);break}
   if(b3.refunded||b3.voided){toast("已退款/退单账单不能反结账");break}
   if(b3.payTradeNo){toast("真支付账单不能直接反结账，先退款原路退回再处理");break}
   if(invoiceNetForBill(b3.id)>0.005){toast("这单已开票，先在账单里红冲发票再反结账");break}
   if(isDayLocked(billBizDate(b3))&&!isBossRole()){toast(billBizDate(b3)+" 已日结锁定，反结账改账要老板权限");break}
   /* 堂食单回桌台(free/paid 都可恢复), 只有快餐单回快餐购物车;
      原桌被新单占用时明确选桌, 不 silently 转快餐丢桌台关联 */
   var _isFast=b3.ctx==="fast",target=null;
   if(!_isFast){
    var _orig=(b3._reverseTableId?S.tables.filter(function(x){return x.id===b3._reverseTableId})[0]:null)
     ||(b3.tableId?S.tables.filter(function(x){return x.id===b3.tableId})[0]:null)
     ||S.tables.filter(function(x){return x.name===b3.label})[0];
    if(_orig&&(_orig.status==="free"||_orig.status==="paid"
     ||(_orig.status==="busy"&&!(_orig.order||[]).length)))target=_orig;
    else{billReversePickTableModal(b3);break}}
   else if(S.fastCart.length){toast("快餐购物车有未结订单，先处理再反结账");break}
   b3._reverseAuthed=false;delete b3._reverseTableId;
   if(target){target.status="busy";target.order=b3.items.filter(function(i){return i.status!=="returned"});
    target._reverseCount=(b3.reverseCount||0)+1;
    target.people=b3.people||2;target.memberId=b3.memberId||(billMemberOf(b3)?billMemberOf(b3).id:"");target.memberOwners=Array.isArray(b3.memberOwners)?b3.memberOwners:[];target.deposit=b3.split?(b3.depositUsed||0):(b3.deposit||0);target.openedAt=nowT();target.openedAtISO=new Date().toISOString();target.paidAt="";target.autoClearAt=0;target.prebillAt="";target.prebillSig="";curTable=target.id;view="biz"}
   else{S.fastCart=b3.items.filter(function(i){return i.status!=="returned"});S._fastReverseCount=(b3.reverseCount||0)+1;view="fast"}
   couponReturnOnRefund(b3);
   billStockRestore(b3,null,"反结账回库");billMemberRollback(b3,1,"反结账");
   (target?target.order:S.fastCart).forEach(function(i){delete i._stkMoves});
   if(b3.depositRefund>0)depositLedgerAdd("收押金",b3.depositRefund,
    b3.depositMethod||"现金",b3.depositTradeNo||"","已收",
    {billId:b3.id,tableId:target?target.id:(b3.tableId||""),table:target?target.name:(b3.label||"")},
    "反结账收回退押金");
   if(b3.depositUsed>0)depositLedgerAdd("押金转桌",b3.depositUsed,
    b3.depositMethod||"现金",b3.depositTradeNo||"","待抵扣",
    {billId:b3.id,tableId:target?target.id:(b3.tableId||""),table:target?target.name:(b3.label||"")},
    "反结账押金恢复待抵扣");
   if(target){target.depositMethod=b3.depositMethod||target.depositMethod||"现金";
    target.depositTradeNo=b3.depositTradeNo||target.depositTradeNo||""}
   S.bills.splice(S.bills.indexOf(b3),1);log("反结账",b3.id+" "+b3.label+(target&&target.name!==b3.label?" 恢复到 "+target.name:"")+" 原因："+(b3._reverseReason||""));
   render();toast(target?("已反结账，订单恢复到 "+target.name+"，可重新结账"):"已反结账，订单恢复，可重新结账");break}
 }
}
/* 巨型事件分发拆分：支付模块动作（原 switch 内 pay- 分支原样搬出） */
