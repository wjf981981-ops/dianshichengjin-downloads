/* split-deep2: modules/staff/25-supply-security.js 第762-1308行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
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
 case "prod-start":case "prod-done":case "prod-deliver":{
  var pr=sp.production.filter(function(x){return x.id===v})[0];
  if(!pr)break;
  var prExpect={"prod-start":"计划中","prod-done":"生产中",
   "prod-deliver":"已完成"}[act];
  if(!spGuard(pr,prExpect,"生产操作"))break;
  if(act==="prod-start"){pr.status="生产中";toast("开始生产 "+pr.product)}
  else if(act==="prod-done"){
   if(!pr.stores||!pr.stores.length){
    toast("未选择配送门店，不能完成入库，先点修改选门店");
    save();render();break}
   if(!pr.uses||!pr.uses.length){
    toast(pr.product+" 没有配方，不能完成生产，请先维护配方");save();render();break}
   var shorts=spProdShortages(pr);
   if(shorts.length){
    toast("原料不足，不能完成入库："+shorts.map(function(s){
     return s.name+" 需 "+s.need+s.unit+"，中央仓只有 "+s.have+s.unit}).join("；"))}
   else{
    var consumedOk=true;
    (pr.uses||[]).forEach(function(u){
     var gotU=spConsume(u.itemId,spCentralWh(spItem(u.itemId)),u.qty);
     if(gotU+1e-9<u.qty)consumedOk=false});
    if(!consumedOk){toast("原料扣减不足，未生成成品，请核对中央仓库存")}
    else{
     spAddBatch(pr.itemId,spCentralWh(spItem(pr.itemId)),pr.qty,"","中央厨房生产",
      {prodDate:pr.date||localToday()});
     pr.status="已完成";toast(pr.product+" 已完成入库，原料已扣减")}}}
  else{
   var noWh=(pr.stores||[]).filter(function(st){return !spStoreWh(st)});
   if(!pr.stores||!pr.stores.length){toast("未选择配送门店，不能配送")}
   else if(noWh.length){toast(noWh.join("、")+" 没有门店仓，请先新建门店仓再配送")}
   else if(spStock(pr.itemId,spCentralWh(spItem(pr.itemId)))+1e-9<pr.qty){
    toast("中央仓成品不足，不能配送：需 "+pr.qty+pr.unit
     +"，只有 "+spStock(pr.itemId,spCentralWh(spItem(pr.itemId)))+pr.unit)}
   else{
    var allocs=spAllocQty(pr.qty,pr.stores.length),sent=0,_dAllocs=[];
    pr.stores.forEach(function(st,idx){
     var _ba=[];
     var got=spConsume(pr.itemId,spCentralWh(spItem(pr.itemId)),allocs[idx],_ba);
     _dAllocs.push({store:st,qty:allocs[idx],got:got,batchAlloc:_ba});
     if(got>0){spAddAllocBatches(pr.itemId,spStoreWh(st),_ba,
      "中央厨房配送",got);sent+=got}});
    sent=Math.round(sent*100)/100;
    pr.status="已配送";pr.deliveredQty=sent;
    pr.deliverAllocs=_dAllocs;
    toast("已配送各店共 "+sent+pr.unit)}}
  save();render();break}
 case "transfer-new":spModalTransfer();break;
 case "transfer-save":{
  var rows3=spReadRows();
  if(!rows3.length){toast("至少填一种货品和数量");break}
  if($("#tr-from").value===$("#tr-to").value){toast("调出和调入不能是同一个仓");break}
  sp.transfers.unshift({id:uid("tr"),
   no:"DB"+localToday().replace(/-/g,"")+String(sp.seq.tr++).padStart(2,"0"),
   fromWh:$("#tr-from").value,toWh:$("#tr-to").value,
   items:rows3,status:"待确认",t:localToday()+" "+nowT()});
  save();closeModal();spTab="transfer";render();toast("调拨单已提交");break}
 case "tr-cancel":{var trc=sp.transfers.filter(function(x){return x.id===v})[0];
  if(!trc){toast("调拨单不存在");break}
  /* T360 待确认直接取消(未动库存); 已调出撤销=调出量退回原仓; 已签收禁撤销 */
  if(trc.status==="待确认"){trc.status="已取消";save();render();
   toast("调拨单 "+trc.no+" 已取消");break}
  if(trc.status==="已调出"){
   var _tb=[];
   (trc.items||[]).forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,trc.fromWh,x.batchAlloc,
       "撤销调拨退回 "+trc.no,x.got);
     else spAddBatch(x.itemId,trc.fromWh,x.got,"","撤销调拨退回 "+trc.no);
     _tb.push(spItem(x.itemId).name+" "+x.got+spItem(x.itemId).unit)}});
   trc.status="已取消";save();render();
   toast("调拨已撤销"+(_tb.length?"，已退回 "+_tb.join("、"):""));break}
  toast("调拨单状态是「"+trc.status+"」，不能撤销");break}
 case "tr-out":case "tr-in":{
  var tr=sp.transfers.filter(function(x){return x.id===v})[0];
  if(!tr)break;
  if(!spGuard(tr,act==="tr-out"?"待确认":"已调出","调拨操作"))break;
  if(act==="tr-out"){
   var short2=[];
   tr.items.forEach(function(x){
    x.batchAlloc=[];
    var got=spConsume(x.itemId,tr.fromWh,x.qty,x.batchAlloc);
    x.got=got;if(got<x.qty)short2.push(spItem(x.itemId).name+" 只够 "+got)});
   tr.status="已调出";save();render();
   toast(short2.length?"已调出，缺货："+short2.join("；"):"已调出，等待签收")}
  else{
   tr.items.forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,tr.toWh,x.batchAlloc,"调拨 "+tr.no,x.got);
     else spAddBatch(x.itemId,tr.toWh,x.got,"","调拨 "+tr.no)}});
   tr.status="已签收";save();render();toast("调拨签收入库完成")}
  break}
 case "item-new":spModalItem();break;
 case "item-save":{
  var nm=($("#it-name").value||"").trim();
  if(!nm){toast("请填货品名称");break}
  var recipeText=(($("#it-recipe")||{}).value||"").trim(),recipeArr=[],recipeBad="";
  if(recipeText)recipeText.split(/[,，;；]/).forEach(function(part){
   if(!part.trim())return;
   var kv=part.split(/[:：]/),rn=(kv[0]||"").trim(),rq=parseFloat(kv[1])||0;
   var ri=sp.items.filter(function(x){return x.name===rn||x.id===rn})[0];
   if(!ri||rq<=0)recipeBad="配方「"+part.trim()+"」不对，格式如 干辣椒:1.5";
   else recipeArr.push({itemId:ri.id,qty:rq})});
  if(recipeBad){toast(recipeBad);break}
  if($("#it-semi").value==="1"&&!recipeArr.length){
   toast("半成品必须填配方（每单位用量），如 干辣椒:1.5,菜籽油:0.3");break}
  sp.items.push({id:uid("i"),name:nm,spec:$("#it-spec").value,recipe:recipeArr,
   unit:$("#it-unit").value||"件",cat:$("#it-cat").value,
   cold:$("#it-cold").value,shelfDays:parseInt($("#it-shelf").value,10)||30,
   warn:parseFloat($("#it-warn").value)||0,
   prices:[{supplierId:$("#it-supplier").value,
    price:parseFloat($("#it-price").value)||0}],
   semi:$("#it-semi").value==="1"});
  save();closeModal();render();toast("货品已保存");break}
 case "wh-new":spModalWh();break;
 case "wh-save":{
  var wn=($("#wh-name").value||"").trim();
  if(!wn){toast("请填仓库名称");break}
  var centralUse=($("#wh-central")||{}).value||"";
  if(centralUse)sp.warehouses.forEach(function(w){
   if(w.centralUse===centralUse)w.centralUse=""});
  sp.warehouses.push({id:uid("wh"),name:wn,kind:$("#wh-kind").value,
   store:$("#wh-store").value,centralUse:centralUse});
  save();closeModal();render();toast("仓库已建好");break}
 case "batch-scrap":{
  var bb=sp.batches.filter(function(b){return b.id===v})[0];
  if(!bb){toast("批次不存在");break}
  var bi=spItem(bb.itemId),operator="";
  try{operator=loginPersonName()||currentRoleName()}catch(e){}
  showModal("<h2>批次报损 · "+esc(bi.name)+"</h2>"
   +'<p class="muted">'+esc(spWh(bb.whId).name)+" · 现存 "+bb.qty+esc(bi.unit)
   +" · 生产 "+esc(bb.prodDate)+" · 到期 "+esc(bb.expDate)
   +(bb.supBatch?" · 供应商批次 "+esc(bb.supBatch):"")+"</p>"
   +'<div class="cx-form"><label class="f"><span>报损数量</span>'
   +'<input type="number" id="sc-qty" value="'+bb.qty+'" min="0" max="'+bb.qty+'" step="any"></label>'
   +'<label class="f"><span>报损原因</span><select id="sc-reason">'
   +"<option>过期</option><option>变质</option><option>破损</option><option>其他</option></select></label>"
   +'<label class="f"><span>说明</span><input id="sc-note" placeholder="报损说明"></label>'
   +'<label class="f"><span>操作人</span><input id="sc-by" value="'+esc(operator)+'"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="batch-scrap-save" data-v="'+bb.id+'">确认报损</button></div>',true);
  break}
 case "batch-scrap-save":{
  var bb2=sp.batches.filter(function(b){return b.id===v})[0];
  if(!bb2){toast("批次不存在，不能重复报损");break}
  var sq=parseFloat($("#sc-qty").value)||0;
  var sby=($("#sc-by").value||"").trim();
  if(sq<=0||sq>bb2.qty+0.001){toast("报损数量须大于0且不超过现存 "+bb2.qty);break}
  if(!sby){toast("请填操作人");break}
  var si=spItem(bb2.itemId);
  var up=bb2.unitPrice||0;
  if(!up){var pp=(si.prices||[]).filter(function(x){
    return x.supplierId===bb2.supplierId})[0]||spBestPrice(si);up=pp?pp.price:0}
  sp.scraps=sp.scraps||[];
  sp.scraps.unshift({id:uid("sc"),batchId:bb2.id,itemId:bb2.itemId,whId:bb2.whId,
   qty:sq,unit:si.unit,amount:Math.round(sq*up*100)/100,
   reason:$("#sc-reason").value,note:($("#sc-note").value||"").trim(),
   by:sby,t:localToday()+" "+nowT(),
   prodDate:bb2.prodDate,expDate:bb2.expDate,supBatch:bb2.supBatch||"",
   supplierId:bb2.supplierId||""});
  bb2.qty=Math.round((bb2.qty-sq)*100)/100;
  if(bb2.qty<=0)sp.batches=sp.batches.filter(function(b){return b.id!==v});
  save();closeModal();render();toast("报损已记录 "+sq+si.unit);break}
 case "supplier-new":spModalSupplier(null);break;
 case "supplier-edit":spModalSupplier(spSupplier(v));break;
 case "supplier-save":{
  var sn=($("#su-name").value||"").trim();
  if(!sn){toast("请填供应商名称");break}
  var su=v?spSupplier(v):{id:uid("sup"),qualStatus:"待审核"};
  su.name=sn;su.contact=$("#su-contact").value;su.phone=$("#su-phone").value;
  su.cat=$("#su-cat").value;su.license=$("#su-license").value;
  su.foodLic=$("#su-foodlic").value;su.licExpire=$("#su-expire").value;
  su.terms=parseInt($("#su-terms").value,10)||30;
  su.score={ontime:parseInt($("#su-ontime").value,10)||0,
   quality:parseInt($("#su-quality").value,10)||0,
   price:parseInt($("#su-price").value,10)||0,
   service:parseInt($("#su-service").value,10)||0};
  if(!v)sp.suppliers.push(su);
  save();closeModal();render();toast("供应商已保存");break}
 case "supplier-qual":{var su2=spSupplier(v);
  if(!su2.license||!su2.foodLic){toast("营业执照和食品经营许可证都要齐全才能审核通过");break}
  if(su2.licExpire<localToday()){toast("证照已过期，请先更新证照到期日");break}
  su2.qualStatus="已审核";save();render();toast("资质审核通过，可以采购");break}
 case "supplier-bill":spTab="finance";render();break;
 case "bill-gen":{
  var unbilled=sp.purchases.filter(function(p){
   return p.status==="已入库"&&!p.billed});
  if(!unbilled.length){toast("没有未对账的已入库采购单");break}
  var bySup={};
  unbilled.forEach(function(p){p.billed=true;
   if(!bySup[p.supplierId])bySup[p.supplierId]={amount:0,ids:[]};
   bySup[p.supplierId].amount+=p.total;bySup[p.supplierId].ids.push(p.id)});
  Object.keys(bySup).forEach(function(sid){
   sp.bills.unshift({id:uid("bl"),supplierId:sid,
    period:localToday().slice(0,7),amount:bySup[sid].amount,paid:0,
    invoice:"未开票",status:"待对账",t:localToday(),
    purchaseIds:bySup[sid].ids})});
  save();render();toast("对账单已生成，请确认对账");break}
 case "bill-confirm":case "bill-invoice":case "bill-pay":{
  var bl=sp.bills.filter(function(x){return x.id===v})[0];
  if(!bl)break;
  if(act==="bill-confirm"&&!spGuard(bl,"待对账","确认对账"))break;
  if(act==="bill-invoice"&&bl.invoice!=="未开票"){
   toast("发票已登记，不能重复登记");break}
  if(act==="bill-pay"&&(bl.status==="待对账"||bl.amount<=bl.paid)){
   toast("当前状态「"+bl.status+"」，不能付款");break}
  if(act==="bill-confirm"){bl.status="已对账";save();render();toast("对账已确认")}
  else if(act==="bill-invoice"){bl.invoice="已开票";save();render();toast("发票已登记")}
  else{
   showModal("<h2>付款 · "+esc(spSupplier(bl.supplierId).name)+"</h2>"
    +'<p class="muted">应付 '+money(bl.amount)+" · 已付 "+money(bl.paid)
    +" · 未付 "+money(bl.amount-bl.paid)+"</p>"
    +'<div class="cx-form"><label class="f"><span>付款金额</span>'
    +'<input type="number" id="pay-amt" value="'+(bl.amount-bl.paid)+'" min="0" step="any"></label>'
    +'<label class="f"><span>付款方式</span><select id="pay-method">'
    +"<option>银行转账</option><option>微信</option><option>支付宝</option><option>现金</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-sact="bill-pay-save" data-v="'+bl.id+'">确认付款</button></div>',true)}
  break}
 case "bill-pay-save":{
  var bl2=sp.bills.filter(function(x){return x.id===v})[0];
  if(!bl2||bl2.status==="待对账"||bl2.amount<=bl2.paid){
   toast("当前状态「"+((bl2&&bl2.status)||"不存在")+"」，不能重复付款");break}
  var amt=parseFloat($("#pay-amt").value)||0;
  if(amt<=0){toast("请填付款金额");break}
  if(amt>bl2.amount-bl2.paid+0.005){
   toast("付款金额超过未付 "+money(bl2.amount-bl2.paid)+"，请核对");break}
  bl2.paid+=amt;
  if(bl2.paid>=bl2.amount)bl2.status="已付款";
  sp.payments.unshift({id:uid("pay"),supplierId:bl2.supplierId,
   amount:amt,t:localToday()+" "+nowT(),method:$("#pay-method").value});
  save();closeModal();render();toast("付款已登记 "+money(amt));break}
 }});

/* ================= 防攻击：登录锁定 / 权限校验 / 数据加密 / 备份恢复 / 异常拦截 ================= */
var secTab="check",secLocked=false,secIdleTimer=null,secSensTimes=[],secSensBlockUntil=0;
var SEC_ROLES=["集团总经理","店长","收银","服务员"];
var SEC_MODULES=[["biz","营业"],["fast","快餐"],["bills","账单"],["reports","报表"],
 ["marketing","营销"],["members","会员"],["stock","库存"],["reserve","预订"],
 ["chat","通讯中心"],["group","集团管理（含供应链）"],
 ["store","店面设置"],["miniapp","小程序"],["system","系统设置"],["custom","自定义"],["tools","工具"],
 ["printers","打印"],["devices","设备"],["monitor","网络监控"],
 ["call","等位"],["delivery","外卖"],["finance","财务"],["security","安全防护"],
 ["holds","挂单"],["people","人员"],["boss","老板AI管家"],["smart","智能中心"],
 ["waiter","服务员5G点餐"],["service","客服"],["bakery","烘焙"],["data","数据"]];
