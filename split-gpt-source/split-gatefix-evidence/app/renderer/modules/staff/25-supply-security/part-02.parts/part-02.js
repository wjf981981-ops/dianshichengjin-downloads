document.addEventListener("click",function(e){
 var el=e.target.closest("[data-sact]");if(!el)return;
 var act=el.getAttribute("data-sact"),v=el.getAttribute("data-v"),sp=spEnsure();
 function tl(o,text){o.timeline=o.timeline||[];
  o.timeline.push({t:localToday()+" "+nowT(),text:text})}
 function spGuard(obj,expect,label){
  if(obj&&obj.status===expect)return true;
  toast(label+"：当前状态「"+((obj&&obj.status)||"不存在")+"」，不能重复操作");return false}
 switch(act){
 case "tab":spTab=v;render();break;
 case "row-add":window._spRows=spReadRows();
  window._spRows.push({itemId:sp.items[0].id,qty:1});
  $("#spRows").innerHTML=spRowsHtml(el.getAttribute("data-k"));break;
 case "row-del":window._spRows=spReadRows();
  window._spRows.splice(parseInt(v,10),1);
  if(!window._spRows.length)window._spRows=[{itemId:sp.items[0].id,qty:1}];
  $("#spRows").innerHTML=spRowsHtml(el.getAttribute("data-k"));break;
 case "order-new":spModalOrder();break;
 case "order-save":{
  var rows=spReadRows();
  if(!rows.length){toast("至少填一种货品和数量");break}
  var store=$("#od-store").value;
  var o={id:uid("od"),no:"DH"+localToday().replace(/-/g,"")
    +String(sp.seq.od++).padStart(2,"0"),store:store,
   items:rows.map(function(r){return {itemId:r.itemId,qty:r.qty,got:0}}),
   status:"待确认",t:localToday()+" "+nowT(),deliverDate:$("#od-date").value,
   driver:"",vehicle:"",temp:"",signBy:"",diff:"",timeline:[]};
  tl(o,store+" 提交订货单");
  sp.orders.unshift(o);save();closeModal();spTab="orders";render();
  toast("订货单已提交，中央厨房确认后配送");break}
 case "order-confirm":{var o1=spOrderById(v);
  if(!spGuard(o1,"待确认","确认订单"))break;
  o1.status="已确认";tl(o1,"中央厨房已确认订单");save();render();toast("订单已确认");break}
 case "order-cancel":{var o2=spOrderById(v);
  if(!o2){toast("订货单不存在");break}
  /* T360 配送中异常终止: 已发车量退回中央仓并留痕; 已签收/已取消禁撤销 */
  if(["待确认","已确认","备货中","配送中"].indexOf(o2.status)<0){
   toast("取消订单：当前状态「"+o2.status+"」，不能撤销");break}
  var _wasShip=o2.status==="配送中",_back=[];
  if(_wasShip)(o2.items||[]).forEach(function(x){
   var _sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
   if(_sent>0){
    if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
     spAddAllocBatches(x.itemId,spCentralWh(spItem(x.itemId)),
      x.batchAlloc,"配送异常终止退回 "+o2.no,_sent);
    else spAddBatch(x.itemId,spCentralWh(spItem(x.itemId)),_sent,"",
     "配送异常终止退回 "+o2.no);
    _back.push(spItem(x.itemId).name+" "+_sent+spItem(x.itemId).unit)}});
  o2.status="已取消";
  tl(o2,_wasShip?"配送异常终止，货物退回中央仓"+(_back.length?"："+_back.join("、"):"")
   :"订单已取消");
  save();render();
  toast(_wasShip?"配送已终止，货物已退回中央仓":"订单已取消");break}
 case "order-pick":{var o3=spOrderById(v);
  if(!spGuard(o3,"已确认","开始备货"))break;
  o3.status="备货中";tl(o3,"中央厨房开始备货（按批次效期先进先出）");
  save();render();toast("开始备货");break}
 case "order-ship":spModalShip(spOrderById(v));break;
 case "order-ship-save":{var o4=spOrderById(v);
  if(!spGuard(o4,"备货中","发车配送"))break;
  var short=[],sentTotal=0;
  o4.items.forEach(function(x){var i=spItem(x.itemId);
   x.batchAlloc=[];
   var got=spConsume(x.itemId,spCentralWh(i),x.qty,x.batchAlloc);
   x.sent=got;sentTotal+=got;
   if(got<x.qty)short.push(i.name+" 订 "+x.qty+i.unit+" 实际发车 "+got+i.unit)});
  if(sentTotal<=0){toast("中央仓无可用库存（过期批次不发车），不能发车");break}
  o4.driver=$("#sh-driver").value;o4.vehicle=$("#sh-vehicle").value;
  var tp=$("#sh-temp");o4.temp=tp?tp.value:"";
  o4.status="配送中";
  tl(o4,"冷链车发车，司机 "+o4.driver+" "+o4.vehicle
   +(o4.temp?"，车厢温度 "+o4.temp:"")
   +(short.length?"；缺货按实际发车："+short.join("；"):""));
  save();closeModal();render();
  toast(short.length?"已按实际量发车，缺货："+short.join("；"):"已发车配送");break}
 case "order-temp":{var o5=spOrderById(v);
  showModal("<h2>记录车厢温度</h2>"
   +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>当前车厢温度</span>'
   +'<input id="tp-val" value="'+esc(o5.temp||"3.0℃")+'"></label>'
   +'<p class="muted">冷藏应保持 0~4℃，冷冻 -18℃ 以下，超温请立即检查。</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="order-temp-save" data-v="'+o5.id+'">保存温度</button></div>',true);
  break}
 case "order-temp-save":{var o6=spOrderById(v);
  if(!spGuard(o6,"配送中","记录温度"))break;
  o6.temp=$("#tp-val").value;
  tl(o6,"车厢温度记录 "+o6.temp);
  save();closeModal();render();toast("温度已记录");break}
 case "order-sign":spModalSign(spOrderById(v));break;
 case "order-sign-save":{var o7=spOrderById(v);
  if(!spGuard(o7,"配送中","门店签收"))break;
  var by=($("#sg-by").value||"").trim();
  if(!by){toast("请填签收人");break}
  var storeWh=spStoreWh(o7.store);
  if(!storeWh){toast(o7.store+" 没有门店仓，请先在多仓库存新建门店仓再签收");break}
  o7.signBy=by;
  var diffs=[],shortages=[];
  var shortAct=($("#sg-short-act")||{}).value||"pending";
  o7.items.forEach(function(x,idx){var i=spItem(x.itemId);
   var sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
   var got=parseFloat(($("#sg-got-"+idx)||{}).value);
   if(isNaN(got))got=sent;
   got=Math.max(0,Math.min(sent,got));
   x.got=got;
   if(got>0){
    if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
     spAddAllocBatches(x.itemId,storeWh,x.batchAlloc,
      "中央厨房配送 "+o7.no,got);
    else spAddBatch(x.itemId,storeWh,got,"","中央厨房配送 "+o7.no)}
   if(got<sent){
    var shortQty=Math.round((sent-got)*1000)/1000;
    var shortStatus=shortAct==="return"?"已退回中央仓"
     :shortAct==="scrap"?"已报损":"待查";
    shortages.push({itemId:x.itemId,name:i.name,unit:i.unit,
     ordered:x.qty,sent:sent,got:got,short:shortQty,
     status:shortStatus,handledAt:shortStatus==="待查"?""
      :localToday()+" "+nowT(),handledBy:shortStatus==="待查"?"":by});
    /* T362 差额必须有库存去向：退回中央仓补批次，报损记报损单，
       待查挂账在订单上可后续处理，不再悬空 */
    if(shortAct==="return"){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,spCentralWh(i),x.batchAlloc,
       "签收短收退回 "+o7.no,shortQty);
     else spAddBatch(x.itemId,spCentralWh(i),shortQty,"",
      "签收短收退回 "+o7.no)}
    else if(shortAct==="scrap"){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,"",x.batchAlloc,"",shortQty);
     sp.scraps=sp.scraps||[];
     var bp=spBestPrice(i);
     sp.scraps.unshift({id:uid("sc"),batchId:"",itemId:x.itemId,
      whId:spCentralWh(i),qty:shortQty,unit:i.unit,
      amount:Math.round(shortQty*(bp?bp.price:0)*100)/100,
      reason:"签收短收",note:o7.no+" "+o7.store+"签收短收",
      by:by,t:localToday()+" "+nowT(),prodDate:"",expDate:"",
      supBatch:"",supplierId:""})}
    diffs.push(i.name+" 发车 "+sent+i.unit+" 实收 "+got+i.unit
     +" 短收 "+shortQty+i.unit+"（"+shortStatus+"）")}
   else if(sent<x.qty)diffs.push(i.name+" 订 "+x.qty+i.unit+" 发车实收 "+got+i.unit+" 中央仓缺货 "+(Math.round((x.qty-sent)*100)/100)+i.unit)});
  o7.shortages=shortages;
  var manualDiff=($("#sg-diff").value||"").trim();
  o7.diff=[diffs.join("；"),manualDiff].filter(Boolean).join("；");
  o7.status="已签收";
  tl(o7,o7.store+" 已签收，签收人 "+by+(o7.diff?"，差异："+o7.diff:"，无差异"));
  save();closeModal();render();toast("签收完成，已入"+o7.store+"门店仓");break}
 case "order-short-return":case "order-short-scrap":{
  var osh=spOrderById(v);
  if(!osh){toast("订货单不存在");break}
  var pend=(osh.shortages||[]).filter(function(s){
   return !s.status||s.status==="待查"});
  if(!pend.length){toast("没有待查短收差额，不能重复处理");break}
  var oshBy=osh.signBy||"";
  try{oshBy=loginPersonName()||oshBy}catch(e){}
  pend.forEach(function(s){
   var si2=spItem(s.itemId);
   var _line=(osh.items||[]).filter(function(x){
    return x.itemId===s.itemId})[0];
   if(act==="order-short-return"){
    if(_line&&Array.isArray(_line.batchAlloc)&&_line.batchAlloc.length)
     spAddAllocBatches(s.itemId,spCentralWh(si2),_line.batchAlloc,
      "签收短收退回 "+osh.no,s.short);
    else spAddBatch(s.itemId,spCentralWh(si2),s.short,"",
     "签收短收退回 "+osh.no);
    s.status="已退回中央仓"}
   else{
    sp.scraps=sp.scraps||[];
    var bp2=spBestPrice(si2);
    sp.scraps.unshift({id:uid("sc"),batchId:"",itemId:s.itemId,
     whId:spCentralWh(si2),qty:s.short,unit:si2.unit,
     amount:Math.round(s.short*(bp2?bp2.price:0)*100)/100,
     reason:"签收短收",note:osh.no+" "+osh.store+"签收短收",
     by:oshBy,t:localToday()+" "+nowT(),prodDate:"",expDate:"",
     supBatch:"",supplierId:""});
    s.status="已报损"}
   s.handledAt=localToday()+" "+nowT();s.handledBy=oshBy});
  tl(osh,"短收差额已处理："+pend.map(function(s){
   return (s.name||spItem(s.itemId).name)+" "+s.short
    +(s.unit||spItem(s.itemId).unit)+" "+s.status}).join("；"));
  save();render();
  toast("短收差额已"+(act==="order-short-return"
   ?"退回中央仓":"报损")+"，三方账已对平");break}
 case "order-track":spModalTrack(spOrderById(v));break;
 case "purchase-new":spModalPurchase();break;
 case "purchase-save":{
  var rows2=spReadRows();
  if(!rows2.length){toast("至少填一种货品和数量");break}
  var supId=$("#pu-supplier").value;
  var items2=rows2.map(function(r){var i=spItem(r.itemId);
   var p=(i.prices||[]).filter(function(x){return x.supplierId===supId})[0];
   return {itemId:r.itemId,qty:r.qty,price:p?p.price:0}});
  var noPrice=items2.filter(function(x){return !x.price});
  if(noPrice.length){toast("该供应商没有「"
   +noPrice.map(function(x){return spItem(x.itemId).name}).join("、")
   +"」的报价，请换供应商或先在货品档案里加报价");break}
  var total=items2.reduce(function(n,x){return n+x.qty*x.price},0);
  sp.purchases.unshift({id:uid("pu"),
   no:"CG"+localToday().replace(/-/g,"")+String(sp.seq.pu++).padStart(2,"0"),
   supplierId:supId,items:items2,total:total,status:"待审批",
   t:localToday()+" "+nowT(),eta:$("#pu-eta").value,approver:"",
   whId:$("#pu-wh").value,billed:false});
  save();closeModal();spTab="purchase";render();
  toast("采购单已提交审批，金额 "+money(total));break}
 case "pu-approve":case "pu-reject":case "pu-order":
 case "pu-arrive":case "pu-inbound":{
  var pu=sp.purchases.filter(function(x){return x.id===v})[0];
  if(!pu)break;
  var puExpect={"pu-approve":"待审批","pu-reject":"待审批","pu-order":"已批准",
   "pu-arrive":"已下单","pu-inbound":"已到货"}[act];
  if(!spGuard(pu,puExpect,"采购操作"))break;
  if(act==="pu-approve"){pu.status="已批准";pu.approver="me";toast("采购已审批通过")}
  else if(act==="pu-reject"){pu.status="已驳回";toast("采购已驳回")}
  else if(act==="pu-order"){pu.status="已下单";
   toast("已下单给 "+spSupplier(pu.supplierId).name)}
  else if(act==="pu-arrive"){spModalArrive(pu);break}
  else{pu.status="已入库";
   pu.items.forEach(function(x){
    var q=(x.qualifiedQty===undefined||x.qualifiedQty===null)?x.qty:x.qualifiedQty;
    if(q>0)spAddBatch(x.itemId,pu.whId||spCentralWh(spItem(x.itemId)),q,
     pu.supplierId,"采购入库 "+pu.no,
     {prodDate:x.prodDate||"",expDate:x.expDate||"",supBatch:x.supBatch||"",
      unitPrice:x.acceptPrice||x.price})});
   toast("已按合格量入库，批次效期已生成")}
  save();render();break}
 case "pu-arrive-save":{
  var pu2=sp.purchases.filter(function(x){return x.id===v})[0];
  if(!spGuard(pu2,"已下单","到货验收"))break;
  var acceptBy=($("#ar-by").value||"").trim();
  if(!acceptBy){toast("请填验收人");break}
  var vals=[],bad="";
  pu2.items.forEach(function(x,idx){var i=spItem(x.itemId);
   var arr=parseFloat($("#ar-arr-"+idx).value)||0;
   var ok=parseFloat($("#ar-ok-"+idx).value)||0;
   var rej=parseFloat($("#ar-rej-"+idx).value)||0;
   var price=parseFloat($("#ar-price-"+idx).value)||0;
   if(arr<0||ok<0||rej<0)bad=i.name+" 数量不能为负";
   else if(Math.abs(ok+rej-arr)>0.001)bad=i.name+" 合格+拒收必须等于实际到货";
   else if(ok>x.qty+0.001)bad=i.name+" 合格量超过订货量 "+x.qty+i.unit;
   else if(price<=0)bad=i.name+" 请填实际单价";
   vals.push({arr:arr,ok:ok,rej:rej,price:price,
    prodDate:$("#ar-prod-"+idx).value||"",
    expDate:$("#ar-exp-"+idx).value||"",
    supBatch:($("#ar-batch-"+idx).value||"").trim()})});
  if(bad){toast(bad);break}
  pu2.items.forEach(function(x,idx){var t=vals[idx];
   x.arrivedQty=t.arr;x.qualifiedQty=t.ok;x.rejectedQty=t.rej;
   x.acceptPrice=t.price;x.price=t.price;
   x.prodDate=t.prodDate;x.expDate=t.expDate;x.supBatch=t.supBatch});
  pu2.total=Math.round(pu2.items.reduce(function(n,x){
   return n+x.qualifiedQty*x.acceptPrice},0)*100)/100;
  pu2.acceptBy=acceptBy;pu2.acceptT=localToday()+" "+nowT();
  pu2.status="已到货";
  save();closeModal();render();
  toast("验收完成，合格量入库，应付按合格量 "+money(pu2.total));break}
 case "prod-new":spModalProd();break;
 case "prod-edit":{
  var pre=sp.production.filter(function(x){return x.id===v})[0];
  if(!pre){toast("生产计划不存在");break}
  if(["计划中","生产中"].indexOf(pre.status)<0){
   toast("生产计划已"+pre.status+"，不能修改");break}
  spModalProd(pre);break}
 case "prod-cancel":{
  var prc=sp.production.filter(function(x){return x.id===v})[0];
  if(!prc){toast("生产计划不存在");break}
  if(["计划中","生产中"].indexOf(prc.status)<0){
   toast("生产计划已"+prc.status+"，不能取消");break}
  prc.status="已取消";save();render();
  toast("生产计划已取消："+prc.product+" "+prc.qty+prc.unit);break}
 case "prod-del":{
  var prd=sp.production.filter(function(x){return x.id===v})[0];
  if(!prd){toast("生产计划不存在");break}
  if(["计划中","已取消"].indexOf(prd.status)<0){
   toast("生产计划已"+prd.status+"，不能删除，先取消再删");break}
  sp.production=sp.production.filter(function(x){return x.id!==v});
  save();render();toast("生产计划已删除："+prd.product);break}
 case "prod-save":{
  var itemId=$("#pr-item").value,item=spItem(itemId);
  var qty=parseFloat($("#pr-qty").value)||0;
  if(qty<=0){toast("请填计划量");break}
  var stores2=$$('input[name="pr-store"]:checked').map(function(x){return x.value});
  if(!stores2.length){toast("请至少选择一家配送门店");break}
  var recipe=spRecipeFor(itemId);
  if(!recipe.length){toast(item.name+" 还没有配方，请先在货品档案维护配方再生产");break}
  /* T345 用料保留3位小数，0.07/包产1包扣0.07不舍入到0.1 */
  var uses=recipe.map(function(u){
   return {itemId:u.itemId,qty:Math.round(u.qty*qty*1000)/1000}});
  var prExist=v?sp.production.filter(function(x){
   return x.id===v})[0]:null;
  if(v&&!prExist){toast("生产计划不存在");break}
  if(prExist){
   if(["计划中","生产中"].indexOf(prExist.status)<0){
    toast("生产计划已"+prExist.status+"，不能修改");break}
   prExist.date=$("#pr-date").value;prExist.product=item.name;
   prExist.itemId=itemId;prExist.qty=qty;prExist.unit=item.unit;
   prExist.stores=stores2;prExist.uses=uses;
   save();closeModal();spTab="kitchen";render();
   toast("生产计划已修改："+item.name+" "+qty+item.unit);break}
  sp.production.unshift({id:uid("pr"),date:$("#pr-date").value,
   product:item.name,itemId:itemId,qty:qty,unit:item.unit,
   status:"计划中",stores:stores2,uses:uses});
  save();closeModal();spTab="kitchen";render();toast("生产计划已保存");break}
