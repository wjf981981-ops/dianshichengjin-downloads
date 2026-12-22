function handlePoAct(act,el,id){
 switch(act){
 case "po-gen":{ensureStockCfg();
   /* 自动订货建议：按近14天日均用量算建议量，扣掉已下单未到货的量，
      已有在途单覆盖的原料不再重复下单 */
   var pendingQty={};
   S.purchaseOrders.forEach(function(p){
    if(p.status!=="待到货"&&p.status!=="部分到货"
     &&p.status!=="申请待审批")return;
    (p.items||[]).forEach(function(x){
     var left=Math.max(0,x.qty-(x.receivedQty||0));
     pendingQty[x.name]=(pendingQty[x.name]||0)+left})});
   var lowItems=S.inventory.filter(function(i){
    return i.qty<=i.warn&&invSuggest(i)>(pendingQty[i.name]||0)});
   if(!lowItems.length){
    toast(S.inventory.some(function(i){return i.qty<=i.warn})
     ?"低库存原料已有在途采购单覆盖，不用重复下单"
     :"没有低库存原料，不用补货");break}
   var bySup={};
   lowItems.forEach(function(i){var sup=i.supplier||"未设置供应商";
    if(!bySup[sup])bySup[sup]=[];
    bySup[sup].push({name:i.name,
     qty:Math.max(1,invSuggest(i)-(pendingQty[i.name]||0)),
     unit:i.unit,price:i.cost||0})});
   var poN=0;
   var poNeedApprove=0;
   Object.keys(bySup).forEach(function(sup){
    var genAmt=bySup[sup].reduce(function(t,x){return t+x.qty*x.price},0);
    var genApprove=S.stockRules.approveAmt>0&&genAmt>S.stockRules.approveAmt;
    if(genApprove)poNeedApprove++;
    S.purchaseOrders.unshift({id:uid("po"),
     no:"CG"+localToday().replace(/-/g,"")+String(S.purchaseOrders.length+1).padStart(2,"0"),
     supplier:sup,status:genApprove?"申请待审批":"待到货",payStatus:"未付",createdAt:localToday()+" "+nowT(),items:bySup[sup]});poN++});
   log("生成补货单",lowItems.length+" 项原料 "+poN+" 张单");
   save();stockTab="buy";render();toast("已按供应商生成 "+poN+" 张补货单，共 "+lowItems.length+" 项原料"
    +(poNeedApprove?"，其中 "+poNeedApprove+" 张超审批线待批准":""));break}
 case "po-add":{ensureStockCfg();
   var poi=S.inventory.filter(function(i){return i.id===$("#po-item").value})[0];
   var poq=parseFloat($("#po-qty").value)||0;
   if(!poi||poq<=0){toast("选原料并填采购数量");break}
   S.purchaseOrders.unshift({id:uid("po"),
    no:"CG"+localToday().replace(/-/g,"")+String(S.purchaseOrders.length+1).padStart(2,"0"),
    supplier:$("#po-sup").value,status:"待到货",createdAt:localToday()+" "+nowT(),
    items:[{name:poi.name,qty:poq,unit:poi.unit,price:poi.cost||0}]});
   render();toast("采购单已下："+poi.name+" "+poq+poi.unit);break}
 case "po-receive":{ensureStockCfg();
   var por=S.purchaseOrders.filter(function(p){return p.id===id})[0];
   if(!por||por.status!=="待到货")break;
   por.items.forEach(function(x){
    var inv=S.inventory.filter(function(i){return i.name===x.name})[0];
    if(inv&&x.qty>0){invAdd(inv,x.qty,Math.max(0,x.price||0),inv.expire);
     stockLedgerAdd("采购入库",inv,x.qty,por.no+" · "+por.supplier,
      r2(x.qty*Math.max(0,x.price||0)))}});
   por.status="已到货";por.receivedAt=localToday()+" "+nowT();
   log("采购到货入库",por.no+" "+por.supplier);
   render();toast("采购单 "+por.no+" 已到货入库，库存已更新");break}
 case "po-edit":{ensureStockCfg();var poe=poById(id);if(!poe)break;
   if(["待到货","申请待审批"].indexOf(poe.status)<0){
    toast("采购单 "+poe.no+" 已"+poe.status+"，不能改量改价；到货后走退货");break}
   poModal({editId:poe.id,items:poe.items,supplier:poe.supplier,
    arrive:poe.arriveDate,docName:poe.docName});break}
 case "po-edit-save":{ensureStockCfg();var poes=poById(id);if(!poes)break;
   if(["待到货","申请待审批"].indexOf(poes.status)<0){
    toast("采购单 "+poes.no+" 已"+poes.status+"，不能修改");break}
   var poeItems=[];
   $$("#poRows .po-item").forEach(function(row){
    var nm=row.querySelector(".po-name").value.replace(/（剩.*）$/,"");
    var q=parseFloat(row.querySelector(".po-qty").value)||0;
    var p=parseFloat(row.querySelector(".po-price").value)||0;
    var inv=invByName(nm);
    if(inv&&q>0)poeItems.push({name:nm,qty:q,unit:inv.unit,price:p})});
   if(!poeItems.length){toast("填采购数量");break}
   poes.items=poeItems;poes.supplier=$("#po-sup2").value;
   poes.docName=($("#po-docname")||{}).value||poes.docName||"采购单";
   poes.arriveDate=($("#po-arrive")||{}).value||poes.arriveDate||"";
   var poeTotal=poeItems.reduce(function(t,x){
    return t+x.qty*x.price},0);
   poes.status=S.stockRules.approveAmt>0
    &&poeTotal>S.stockRules.approveAmt?"申请待审批":"待到货";
   log("修改采购单",poes.no+" "+poes.supplier+" "+money(poeTotal));
   save();closeModal();stockTab="buy";render();
   toast("采购单 "+poes.no+" 已修改，金额 "+money(poeTotal)
    +(poes.status==="申请待审批"?"，超审批线待批准":""));break}
 case "po-del":{var _delpo=poById(id);if(!_delpo)break;
   /* T329 已到货/已付款单是应付对账单据，删单库存流水还在账就断 */
   var _poProtected=["已到货","部分到货"].indexOf(_delpo.status)>=0
    ||(_delpo.payAmt||0)>0
    ||["已付","部分已付"].indexOf(_delpo.payStatus)>=0
    ||(_delpo.acceptances||[]).length>0
    ||(_delpo.payments||[]).length>0
    ||(_delpo.items||[]).some(function(x){
      return (x.receivedQty||0)>0});
   if(_poProtected){
    toast("采购单 "+_delpo.no+" 已到货/已付款，不能删除；"
     +"要冲账走采购退货，付款走供应商退款");break}
   if(["申请待审批","待到货","已驳回","已取消"]
     .indexOf(_delpo.status)>=0)poRestoreReq(_delpo);
   S.purchaseOrders=S.purchaseOrders.filter(function(p){return p.id!==id});
   save();render();toast("采购单已删除");break}
 case "po-open":poModal();break;
 case "po-compare-order":poModal({name:el.getAttribute("data-name"),
   supplier:el.getAttribute("data-supplier"),
   price:parseFloat(el.getAttribute("data-price"))||0});break;
 case "po-row-add":
   $("#poRows").insertAdjacentHTML("beforeend",poRowHtml({}));
   poRefresh();break;
 case "po-row-del":{var prow=el.closest(".po-item");
   if(prow)prow.remove();
   if(!$$("#poRows .po-item").length)
    $("#poRows").insertAdjacentHTML("beforeend",poRowHtml({}));
   poRefresh();break}
 case "po-save":{ensureStockCfg();
   var poItems=[];
   $$("#poRows .po-item").forEach(function(row){
    var nm=row.querySelector(".po-name").value.replace(/（剩.*）$/,"");
    var q=parseFloat(row.querySelector(".po-qty").value)||0;
    var p=parseFloat(row.querySelector(".po-price").value)||0;
    var inv=invByName(nm);
    if(inv&&q>0)poItems.push({name:nm,qty:q,unit:inv.unit,price:p})});
   if(!poItems.length){toast("填采购数量");break}
   var poTotal=poItems.reduce(function(t,x){
    return t+x.qty*x.price},0);
   var needApprove=S.stockRules.approveAmt>0
    &&poTotal>S.stockRules.approveAmt;
   S.purchaseOrders.unshift({id:uid("po"),
    no:"CG"+localToday().replace(/-/g,"")
     +String(S.purchaseOrders.length+1).padStart(2,"0"),
    supplier:$("#po-sup2").value,
    docName:($("#po-docname")||{}).value||"采购单",
    arriveDate:($("#po-arrive")||{}).value||"",
    reqId:($("#po-req-pick")||{}).value||"",
    status:needApprove?"申请待审批":"待到货",payStatus:"未付",
    createdAt:localToday()+" "+nowT(),items:poItems});
   stk2Ensure();var _rq=S.stk2.reqs.filter(function(r){
    return r.id===(($("#po-req-pick")||{}).value||"")})[0];
   if(_rq)_rq.status="已转采购";
   log("新建采购",$("#po-sup2").value+" "+poItems.length+" 项");
   save();closeModal();stockTab="po-hist";render();
   toast(needApprove?"采购金额 "+money(poTotal)
     +" 超过审批线，已提交审批，批准后才能到货入库"
     :"采购单已下："+poItems.length+" 项原料");break}
 case "po-receive-open":poReceiveModal(id);break;
 case "po-receive-do":{ensureStockCfg();if(stockLockedBlock())break;
   var por2=poById(id);if(!por2)break;
   if(poInboundBlock(por2)){toast(poInboundBlock(por2));break}
   var porBy=(($("#por-by")||{}).value||"").trim();
   if(!porBy){toast("填验收人，谁验收填谁");break}
   var porWh=($("#por-wh")||{}).value||"后厨仓";
   var gotN=0,rejN=0,capNotes=[],accItems=[];
   por2.items.forEach(function(x,idx){
    var q=parseFloat(($("#por-qty-"+idx)||{}).value)||0;
    var rej=parseFloat(($("#por-rej-"+idx)||{}).value)||0;
    var p=parseFloat(($("#por-price-"+idx)||{}).value)||0;
    if(q<0)q=0;if(rej<0)rej=0;
    var left=r2(x.qty-(x.receivedQty||0));
    if(q>left){capNotes.push(x.name+" 合格 "+q+" 超订货剩余 "
     +Math.max(0,left)+"，已封顶按 "+Math.max(0,left)+" 入库");
     q=Math.max(0,left)}
    var rejLeft=Math.max(0,r2(left-q));
    if(rej>rejLeft){capNotes.push(x.name+" 拒收 "+rej
     +" 超剩余 "+rejLeft+"，已封顶按 "+rejLeft+" 拒收");
     rej=rejLeft}
    if(rej>0){x.rejectedQty=r2((x.rejectedQty||0)+rej);rejN++}
    if(q>0){
     var inv=invByName(x.name);if(!inv)return;
     x.price=p>0?p:x.price;
     x.receivedQty=r2((x.receivedQty||0)+q);
     invAdd(inv,q,x.price,
      inv.shelfDays?daysFromNow(inv.shelfDays):inv.expire,porWh);
     inv.supplier=por2.supplier;
     stockLedgerAdd("采购入库",inv,q,por2.no+" · "+por2.supplier
      +" 单价 "+money(x.price)+" · 验收 "+porBy
      +(rej>0?" · 拒收 "+rej+esc(x.unit||""):""),
      r2(q*x.price),{by:porBy,wh:porWh});
     gotN++}
    if(q>0||rej>0)accItems.push({name:x.name,ok:r2(q),rej:r2(rej),
     price:x.price||0})});
   if(!gotN&&!rejN){toast("填合格或拒收数量");break}
   if(!Array.isArray(por2.acceptances))por2.acceptances=[];
   por2.acceptances.unshift({at:localToday()+" "+nowT(),by:porBy,
    wh:porWh,items:accItems});
   var allIn=por2.items.every(function(x){
    return (x.receivedQty||0)>=x.qty});
   var allClosed=por2.items.every(function(x){
    return (x.receivedQty||0)+(x.rejectedQty||0)>=x.qty});
   var anyIn=por2.items.some(function(x){return (x.receivedQty||0)>0});
   /* 拒收默认等补送：合格没收满保持部分到货可继续验收；
      勾了不再补送才关闭剩余（有入库=已到货、全拒收=已拒收） */
   var porClose=($("#por-close")||{}).checked;
   por2.status=allIn?"已到货"
    :(porClose&&allClosed)?(anyIn?"已到货":"已拒收")
    :(anyIn||rejN)?"部分到货":"待到货";
   por2.receivedAt=localToday()+" "+nowT();
   if(!por2.payStatus)por2.payStatus="未付";
   log("采购入库验收",por2.no+" "+por2.supplier+" "+por2.status
    +" 验收人 "+porBy+" 入 "+porWh
    +(rejN?" 拒收 "+rejN+" 项":""));
   save();closeModal();stockTab="buy";render();
   toast("采购单 "+por2.no+" "+por2.status+"，验收人 "+porBy
    +(rejN?"，拒收 "+rejN+" 项不入库":"")
    +(capNotes.length?"；"+capNotes.join("；"):""));break}
 case "po-return-open":poReturnModal(id);break;
 case "po-return-do":{ensureStockCfg();if(stockLockedBlock())break;
   var prt=poById(id);if(!prt)break;
   var retAmt=0,retN=0,retNotes=[];
   prt.items.forEach(function(x,idx){
    var q=parseFloat(($("#prt-qty-"+idx)||{}).value)||0;
    if(q<=0)return;
    var inv=invByName(x.name);if(!inv)return;
    /* 选了验收批次按该批原价冲应付，退量不超过该批剩余 */
    var unitPrice=x.price||0,batchItem=null,batchAt="";
    var batchSel=($("#prt-batch-"+idx)||{}).value||"";
    if(batchSel){
     var bp=batchSel.split(":"),bAcc=(prt.acceptances||[])[+bp[0]];
     var bIt=bAcc&&(bAcc.items||[])[+bp[1]];
     if(!bIt||bIt.name!==x.name){
      retNotes.push(x.name+" 批次不对，未退");return}
     var bRemain=poReturnBatches(prt,x).filter(function(b){
      return b.ai===+bp[0]&&b.ii===+bp[1]})[0];
     var bLeft=bRemain?bRemain.remain:0;
     if(q>bLeft){retNotes.push(x.name+" 退 "+q+" 超该批剩余 "
      +bLeft+"，已封顶");q=bLeft}
     unitPrice=bIt.price||0;batchItem=bIt;batchAt=bAcc.at||""}
    q=Math.min(q,inv.qty,x.receivedQty!=null?x.receivedQty:x.qty);
    if(q<=0)return;
    q=r2(q);
    var retCost=invConsume(inv,q);
    if(batchItem)batchItem.ret=r2((batchItem.ret||0)+q);
    x.returnedQty=r2((x.returnedQty||0)+q);
    x.receivedQty=r2((x.receivedQty!=null?x.receivedQty:x.qty)-q);
    retAmt+=q*unitPrice;retN++;
    stockLedgerAdd("采购退货",inv,-q,prt.no+" · "+prt.supplier
     +(batchItem?" · 退 "+batchAt+" 批次 单价 "+money(unitPrice):"")
     +" · "+$("#prt-note").value,-r2(q*unitPrice),
     {costAmt:r2(retCost)})});
   if(!retN){toast(retNotes.length?retNotes.join("；"):"填退货数量");break}
   prt.returnAmt=r2((prt.returnAmt||0)+retAmt);
   /* 已付款超过退货后应付：生成供应商退款/抵扣记录，对账平 */
   var dueAfter=poReceivedAmount(prt);
   var paidBefore=prt.payAmt!=null?prt.payAmt
    :(prt.payStatus==="已付"?dueAfter+retAmt:0);
   if(prt.payAmt==null&&paidBefore>0)prt.payAmt=r2(paidBefore);
   var overPaid=r2(Math.max(0,paidBefore-dueAfter));
   prt.refundDue=overPaid;
   var newRefund=0;
   if(overPaid>0){
    if(!Array.isArray(prt.supplierRefunds))prt.supplierRefunds=[];
    var refundedAlready=prt.supplierRefunds.reduce(function(t,x){
     return t+(x.amt||0)},0);
    newRefund=r2(Math.max(0,overPaid-refundedAlready));
    if(newRefund>0)prt.supplierRefunds.unshift({id:uid("srf"),
     at:localToday()+" "+nowT(),amt:newRefund,
     returnAmt:r2(retAmt),status:"待供应商退款/抵扣",
     by:loginPersonName()||""})}
   prt.payStatus=paidBefore>=dueAfter&&dueAfter>0?"已付"
    :paidBefore>0&&dueAfter>0?"部分已付"
    :dueAfter<=0&&paidBefore>0?"已付":"未付";
   log("采购退货",prt.no+" 退 "+money(retAmt)
    +(newRefund>0?"，待供应商退款 "+money(newRefund):""));
   save();closeModal();stockTab="buy";render();
   toast("采购退货已登记，退 "+money(retAmt)
    +(overPaid>0?"，已付超应付，待供应商退款/抵扣 "+money(overPaid):"")
    +(retNotes.length?"；"+retNotes.join("；"):""));break}
 case "po-cancel":{var poc=poById(id);
   if(!poc){toast("采购单不存在");break}
   if(poc.status==="待到货"||poc.status==="申请待审批"){poc.status="已取消";
    var _crq=poRestoreReq(poc);
    log("取消采购单",poc.no
     +(_crq?"，申购单 "+_crq.no+" 恢复待采购":""));save();render();
    toast("采购单 "+poc.no+" 已取消"
     +(_crq?"，申购单已恢复待采购":""));break}
   /* T310 部分到货: 关闭剩余(剩余记closedQty不记拒收, 已入库/应付不变) */
   if(poc.status==="部分到货"){
    var _closed=[],_anyIn=false;
    (poc.items||[]).forEach(function(x){
     if((x.receivedQty||0)>0)_anyIn=true;
     var _left=r2(Math.max(0,(x.qty||0)-(x.receivedQty||0)
      -(x.rejectedQty||0)-(x.closedQty||0)));
     if(_left>0){x.closedQty=r2((x.closedQty||0)+_left);
      _closed.push(x.name+" "+_left+(x.unit||""))}});
    poc.closedAt=localToday()+" "+nowT();
    poc.status=_anyIn?"已到货":"已拒收";
    var _dueC=poReceivedAmount(poc);
    if(!(_dueC>0)&&!((poc.payAmt||0)>0))poc.payStatus="未付";
    log("关闭采购剩余",poc.no+" 关闭剩余 "+(_closed.join("、")||"无")
     +"，状态 "+poc.status+"，应付按实收 "+money(_dueC));
    save();render();
    toast(poc.no+" 已关闭剩余"+(_closed.length?"（"+_closed.join("、")
     +"不再补送）":"")+"，"+poc.status+"，应付按实收 "+money(_dueC));break}
   toast(poc.no+" 状态是「"+poc.status+"」，不能取消"
    +(poc.status==="已到货"?"；要冲账走采购退货":""));break}
 case "po-pay":{var pop=poById(id);if(!pop)break;
   var popAmt=poReceivedAmount(pop);
   var popPaid=pop.payAmt!=null?pop.payAmt
    :(pop.payStatus==="已付"?popAmt:0);
   showModal("<h2>供应商付款 · "+esc(pop.no)+"</h2>"
    +'<p class="muted">'+esc(pop.supplier)+" · 应付 "+money(popAmt)
    +" · 已付 "+money(popPaid)+" · 还欠 "+money(Math.max(0,popAmt-popPaid))
    +((pop.refundDue||0)>0?" · 待供应商退款/抵扣 "+money(pop.refundDue):"")
    +"</p>"
    +((pop.supplierRefunds||[]).length?pop.supplierRefunds.map(function(x){
      return '<p class="muted">供应商退款记录 '+esc(x.at||"")+" "
       +money(x.amt||0)+" · "+esc(x.status||"")+"</p>"}).join(""):"")
    +'<label class="f"><span>这次付多少（元）</span>'
    +'<input id="pop-amt" type="number" step="0.01" min="0" value="'
    +Math.max(0,r2(popAmt-popPaid))+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +((pop.refundDue||0)>0?'<button class="btn" data-act="po-refund-settle" data-id="'+pop.id+'">供应商已退款/已抵扣</button>':"")
    +'<button class="btn pri big" data-act="po-pay-do" data-id="'+pop.id+'">确认付款</button></div>');
   break}
 case "po-pay-do":{var pop2=poById(id);if(!pop2){toast("采购单不存在");break}
   var popAmt2=poReceivedAmount(pop2);
   /* T319 零应付(未到货/全拒收/已退完)付款是假成功: 拦截不改payStatus */
   if(!(popAmt2>0)){toast(pop2.no+" 还没到货或没有应付（应付 "+money(popAmt2)
     +"），不能付款");break}
   var popPaid2=pop2.payAmt!=null?pop2.payAmt
    :(pop2.payStatus==="已付"?popAmt2:0);
   var popAdd=Math.min(Math.max(0,parseFloat(($("#pop-amt")||{}).value)||0),
    Math.max(0,popAmt2-popPaid2));
   if(!(popAdd>0)){toast(popPaid2>=popAmt2
     ?pop2.no+" 已付清，应付 "+money(popAmt2)+" 已付 "+money(popPaid2)+"，不用再付"
     :"填这次付多少（大于0）");break}
   pop2.payAmt=r2(popPaid2+popAdd);
   pop2.payStatus=popAmt2>0&&pop2.payAmt>=popAmt2?"已付"
    :pop2.payAmt>0?"部分已付":"未付";
   if(!Array.isArray(pop2.payments))pop2.payments=[];
   if(popAdd>0)pop2.payments.unshift({at:localToday()+" "+nowT(),
    amt:r2(popAdd),by:loginPersonName()||""});
   pop2.refundDue=r2(Math.max(0,pop2.payAmt-popAmt2));
   log("采购付款",pop2.no+" 付 "+money(popAdd)+" "+pop2.payStatus);
   save();closeModal();stockTab="buy";render();
   toast(pop2.no+" "+pop2.payStatus+"，已付 "+money(pop2.payAmt)
    +" / 应付 "+money(popAmt2));break}
