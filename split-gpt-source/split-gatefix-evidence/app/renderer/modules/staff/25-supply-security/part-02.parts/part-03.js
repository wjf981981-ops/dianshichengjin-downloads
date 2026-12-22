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
