document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-mact]");if(!el)return;
 var act=el.getAttribute("data-mact"),ctx=el.getAttribute("data-ctx")||"table";
 var order=moOrder(ctx),c=modeCfg();
 if(act==="call-next"){
  var w=S.queue.filter(function(q){return q.status==="waiting"})[0];
  if(!w){toast("暂无待叫号码");return}
  w.status="called";w.calledAt=nowT();w.calledSeq=Date.now();
  var linked=callPickup(w.num,queueInfoOf(w));save();render();
  toast(linked?"叫号器已叫 "+w.num+" 号":"已语音叫 "+w.num+" 号");return}
 if(act==="hotpot-base"){
  moUpsert(order,"hotpot-base",el.getAttribute("data-n"),
   parseFloat(el.getAttribute("data-p"))||0,1,"锅底");
  log("火锅锅底",el.getAttribute("data-n"));save();render();
  toast(el.getAttribute("data-n")+" 已入单");return}
 if(act==="hotpot-dip"){
  var people=Math.max(1,parseInt(($("#mo-dip-people")||{}).value,10)||1);
  var price=Math.max(0,parseFloat(($("#mo-dip-price")||{}).value)||0);
  c.dipPrice=price;
  moUpsert(order,"hotpot-dip","蘸料",price,people,"蘸料自助 · "+people+"人");
  save();render();toast("蘸料 "+people+"人 "+money(price*people)+" 已入单");return}
 if(act==="hotpot-dip-off"){
  var o2=moOrder(ctx);var idx=o2.findIndex(function(i){return i.key==="hotpot-dip"});
  if(idx>=0)o2.splice(idx,1);save();render();toast("已去掉蘸料");return}
 if(act==="bbq-add"){
  moAddItem(order,el.getAttribute("data-n"),parseFloat(el.getAttribute("data-p"))||0,
   parseInt(el.getAttribute("data-q"),10)||1,"串类");
  save();render();toast(el.getAttribute("data-n")+" ＋"+el.getAttribute("data-q")+"串");return}
 if(act==="bbq-custom"){
  var bn=(($("#mo-bbq-name")||{}).value||"").trim();
  var bp=Math.max(0,parseFloat(($("#mo-bbq-price")||{}).value)||0);
  var bq=Math.max(1,parseInt(($("#mo-bbq-qty")||{}).value,10)||1);
  if(!bn){toast("填串品名");return}
  moAddItem(order,bn,bp,bq,"串类");save();render();toast(bn+" ＋"+bq+"串");return}
 if(act==="bar-cork"){
  var cq=Math.max(1,parseInt(($("#mo-cork-qty")||{}).value,10)||1);
  var cp=Math.max(0,parseFloat(($("#mo-cork-price")||{}).value)||0);
  c.corkPrice=cp;moAddItem(order,"开瓶费",cp,cq,"自带酒开瓶");
  save();render();toast("开瓶费 "+cq+"瓶 "+money(cp*cq)+" 已入单");return}
 if(act==="bar-store"){
  var cust=(($("#mo-bar-customer")||{}).value||"").trim();
  var wine=(($("#mo-bar-wine")||{}).value||"").trim();
  var qty=Math.max(1,parseInt(($("#mo-bar-qty")||{}).value,10)||1);
  if(!cust||!wine){toast("填存酒客人和酒名");return}
  S.barStorage.unshift({id:uid("bar"),customer:cust,
   phone:(($("#mo-bar-phone")||{}).value||"").trim(),wine:wine,qty:qty,remain:qty,
   expire:(($("#mo-bar-expire")||{}).value||""),at:localToday()});
  log("存酒",cust+" "+wine+" "+qty+"瓶");save();render();
  toast(cust+" 存酒 "+wine+" "+qty+"瓶已登记");return}
 if(act==="bar-take"){
  var rec=S.barStorage.filter(function(r){return r.id===el.getAttribute("data-id")})[0];
  if(!rec||rec.remain<=0){toast("这笔存酒已取完");return}
  rec.remain--;
  moUpsert(order,"bar-take-"+rec.id,"取存酒·"+rec.wine,0,1,
   rec.customer+" 存酒取1瓶 · 还剩"+rec.remain+"瓶");
  log("取存酒",rec.customer+" "+rec.wine+" 剩"+rec.remain);save();render();
  toast(rec.wine+" 已取1瓶上桌，还剩 "+rec.remain+" 瓶");return}
 if(act==="buffet-people"){
  var t=tableById(curTable);if(!t)return;
  t.people=Math.max(1,(t.people||1)+(parseInt(el.getAttribute("data-d"),10)||0));
  syncPerPersonFees(t);save();render();toast("自助餐 "+t.people+" 人，已同步入单");return}
 if(act==="buffet-refresh"){render();return}
 if(act==="buffet-care"||act==="buffet-call"||act==="buffet-done"||act==="buffet-clear-done"
  ||act==="buffet-patrol"||act==="buffet-waitcare"||act==="buffet-rate"){
  var bt=tableById(curTable);if(!bt)return;
  if(!Array.isArray(bt.buffetCare))bt.buffetCare=[];
  if(!Array.isArray(bt.buffetSvc))bt.buffetSvc=[];
  if(!Array.isArray(bt.buffetPatrol))bt.buffetPatrol=[];
  if(!Array.isArray(S.buffetWaitCare))S.buffetWaitCare=[];
  var bn=el.getAttribute("data-n")||"";
  if(act==="buffet-care"){
   var ci=bt.buffetCare.indexOf(bn);
   if(ci>=0)bt.buffetCare.splice(ci,1);else bt.buffetCare.push(bn);
   log("自助餐入座关怀",bt.name+" "+bn+(ci>=0?" 取消":" 已备"));
   save();render();toast(bt.name+" "+bn+(ci>=0?" 已取消":" 已备好"));return}
  if(act==="buffet-call"){
   if(bt.buffetSvc.some(function(r){return !r.done&&r.name===bn})){
    toast(bt.name+"「"+bn+"」已在待办里");return}
   bt.buffetSvc.push({id:uid("bsvc"),name:bn,at:nowT(),ts:Date.now(),done:false,doneAt:""});
   log("自助餐服务呼叫",bt.name+" "+bn);
   if(typeof announce==="function")announce("waiter",bt.name+" "+bn);
   save();render();toast(bt.name+" 已呼叫："+bn);return}
  if(act==="buffet-done"){
   var rec=bt.buffetSvc.filter(function(r){return r.id===el.getAttribute("data-id")})[0];
   if(rec&&!rec.done){rec.done=true;rec.doneAt=nowT();
    log("自助餐服务完成",bt.name+" "+rec.name+" "+rec.at+"→"+rec.doneAt)}
   save();render();toast(rec?rec.name+" 已完成":"已完成");return}
  if(act==="buffet-clear-done"){
   bt.buffetSvc=bt.buffetSvc.filter(function(r){return !r.done});
   save();render();toast("已清除已完成服务");return}
  if(act==="buffet-patrol"){
   bt.buffetPatrol.push({at:nowT(),ts:Date.now()});
   log("自助餐巡台",bt.name+" 第"+bt.buffetPatrol.length+"次");
   save();render();toast(bt.name+" 已巡台 "+bt.buffetPatrol.length+" 次");return}
  if(act==="buffet-waitcare"){
   var wi=S.buffetWaitCare.indexOf(bn);
   if(wi>=0)S.buffetWaitCare.splice(wi,1);else S.buffetWaitCare.push(bn);
   log("等位区服务",bn+(wi>=0?" 关闭":" 开启"));
   save();render();toast("等位区"+bn+(wi>=0?" 已关闭":" 已开启"));return}
  if(act==="buffet-rate"){
   bt.buffetRating=bn;
   log("自助餐满意度",bt.name+" "+bn);
   if(bn==="不满意"&&!bt.buffetSvc.some(function(r){return !r.done&&r.name==="店长回访"})){
    bt.buffetSvc.push({id:uid("bsvc"),name:"店长回访",at:nowT(),ts:Date.now(),done:false,doneAt:""})}
   save();render();toast(bt.name+" 满意度："+bn+(bn==="不满意"?"，已生成店长回访待办":""));return}
  return}
 if(act==="tea-item"){milkQuickKey=el.getAttribute("data-k")||"";render();return}
 if(act==="tea-note"){
  var items=order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)&&!i.modeFee});
  var last=items.filter(function(i){return i.key===el.getAttribute("data-k")})[0]
   ||items.filter(function(i){return i.key===milkQuickKey})[0]||items[items.length-1];
  if(!last){toast("先点一杯");return}
  var g=el.getAttribute("data-g"),n=el.getAttribute("data-n");
  var single=el.getAttribute("data-single")==="1";
  var groupWords={"甜度":["全糖","七分糖","五分糖","三分糖","无糖"],
   "冰量":["正常冰","少冰","去冰","温热","热饮"],"杯型":["中杯","大杯","超大杯"],
   "温度":["热","温热","正常冰","少冰","去冰"],"糖度":["无糖","少糖","标准糖","多糖"],
   "浓度":["标准浓度","加一份浓缩","低因"],"奶类":["牛奶","燕麦奶","豆奶","去奶"]}[g]||[];
  var words=(last.note||"").split(/\s+/).filter(Boolean);
  if(single)words=words.filter(function(w){return groupWords.indexOf(w)<0});
  if(words.indexOf(n)>=0&&!single)words=words.filter(function(w){return w!==n});
  else if(words.indexOf(n)<0)words.push(n);
  last.note=words.join(" ");moTeaRecalc(last);
  if(S.store.mode==="奶茶"){S.milkSpec=S.milkSpec||{};
   if(g==="甜度")S.milkSpec.sweet=n;if(g==="冰量")S.milkSpec.ice=n}
  save();render();
  toast(last.name+" "+money(last.price)+(last.note?" · "+last.note:""));return}
 if(act==="ret-gen"){
  var d=dishById(($("#mo-ret-dish")||{}).value);
  var plu=(($("#mo-ret-plu")||{}).value||"").trim();
  var grams=parseInt(($("#mo-ret-grams")||{}).value,10)||0;
  if(!d){toast("先选称重商品");return}
  if(!/^\d{5}$/.test(plu)){toast("PLU 要填5位数字");return}
  if(grams<1||grams>99999){toast("重量克数填 1-99999");return}
  d.barcode=plu;d.weighed=true;d.weighCodeMode="weight";
  var code=moEan13("20"+plu+String(grams).padStart(5,"0"));
  save();
  var out=$("#mo-ret-code");if(out)out.textContent=code;
  var scan=$("#mo-ret-scan");if(scan)scan.value=code;
  log("称重条码",d.name+" PLU "+plu+" "+grams+"克 "+code);
  toast(d.name+" 称重条码 "+code+"，已填到扫码框");return}
 if(act==="ret-scan"){
  var code2=(($("#mo-ret-scan")||{}).value||"").trim();
  if(!code2){toast("扫或输称重条码");return}
  fastScanAdd(code2);return}
 if(act==="ret-weigh"){
  var d2=dishById(($("#mo-ret-dish")||{}).value);
  var jin=Math.round((parseFloat(($("#mo-ret-jin")||{}).value)||0)*100)/100;
  if(!d2){toast("先选称重商品");return}
  if(jin<=0){toast("填称重斤数");return}
  if(!retailGuard(d2))return;
  addToOrder(S.fastCart,d2,1,"手动称重 "+jin+"斤",jin,null,null);
  save();render();toast(d2.name+" "+jin+"斤 "+money(d2.price*jin)+" 已入单");return}
 if(act==="bakery-tail"){
  var bb=ensureBakery();
  var r=bb.reservations.filter(function(x){return x.id===el.getAttribute("data-id")})[0];
  if(!r)return;
  var tail=Math.round(Math.max(0,(r.amount||0)-(r.deposit||0))*100)/100;
  if(tail<=0){toast("这单已付清");return}
  if(r.tailInCart){toast("尾款已在收银里");return}
  S.fastCart.push({key:uid("i"),dishId:"",name:r.cake+" "+r.size+"尾款",price:tail,qty:1,
   note:"烘焙预订 "+r.customer+" 取货 "+r.pickupDate+" "+r.pickupTime+" · 订金已收 "+money(r.deposit||0),
   status:"new"});
  r.tailInCart=true;
  log("烘焙尾款入收银",r.customer+" "+r.cake+" "+money(tail));
  save();view="fast";curTable=null;render();
  toast(r.cake+"尾款 "+money(tail)+" 已入收银，结账收款");return}
});
/* ===== NOP整合层（2026-12-19）：N单独页 + O左栏短名 + P简易库存酒水绑定 =====
   原则：不回退前面；所有页面级块登记左栏子项，一次只显一页（单页内长滚合规）；
   左栏只留短名，全名/说明进 data-tip（悬停/长按由既有 tooltip 显示）+ title 兜底。 */
function stockMode(){try{return (S.gap&&S.gap.stockMode)==="简易库存"?"简易库存":"标准库存"}catch(e){return "标准库存"}}
function isSimpleStock(){return stockMode()==="简易库存"}
var STOCK_CATS_SIMPLE=[["入库",[["buy","入库"]]],["出库",[["transfer","出库"]]],
 ["盘点",[["count","盘点"]]],["库存查询",[["list","库存查询"]]],
 ["报表",[["rep:库存总览","报表"]]]];
var STK_REP_SIMPLE=["库存总览","进销存汇总","入库明细","出库明细","盘点盈亏","损耗报废",
 "低库存预警","临期批次","库存盘点表","商品进销存汇总表","操作记录"];
function drinkCat(d){return /酒水|饮料|饮品|甜品饮品/.test(String((d&&d.cat)||""))}
/* split-gpt: dishSimpleDeductOn 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: drinkBindDishes 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function drinkUnboundCount(){
 return drinkBindDishes(false).filter(function(d){
  return dishSimpleDeductOn(d)&&!(d.simpleInvId&&invById(d.simpleInvId))}).length}
function planStockMoves(items){
 ensureStockCfg();
 if(!S.stockRules.autoDeduct)return [];
 var moves=[];
 (items||[]).forEach(function(it,idx){
  if(!it||it.status==="returned")return;
  if(it._stkMoves)return; /* 已扣行不重扣（送单扣/时机切换） */
  var dish=dishById(it.dishId)
   ||S.dishes.filter(function(d){return d.name===it.name})[0];
  if(!dish)return;
  if(isSimpleStock()){
   if(!dishSimpleDeductOn(dish))return;
   var inv=dish.simpleInvId?invById(dish.simpleInvId):null;
   if(!inv)return;
   moves.push({dishId:dish.id,dishName:it.name,invId:inv.id,invName:inv.name,
    qty:r3((dish.simpleQty||1)*(it.qty||1)),gift:isGiftItem(it),
    mode:"simple",itemIdx:idx,restored:0});
  }else{
   var card=costCardOf(dish);
   if(!card.has){
    if(isRetailMode()&&!isGiftItem(it)){var rinv=retailInvOf(dish);
     if(rinv){var rq=it.weight?it.weight*it.qty:it.qty;
      var rate=unitRate(it.weight?"斤":(dish.unit||rinv.unit),rinv.unit,rinv);
      if(rate==null)rate=1;
      var rdq=r3(rq*rate);
      if(rdq>0)moves.push({dishId:dish.id,dishName:it.name,invId:rinv.id,
       invName:rinv.name,qty:rdq,gift:false,mode:"standard",itemIdx:idx,restored:0})}}
    return}
   var servings=(it.qty||1)*(it.weight?it.weight:1);
   card.items.forEach(function(x){
    if(!x.bound||!x.inv)return;
    var dq=r3(ccEffQty(x)*servings);
    if(dq<=0)return;
    moves.push({dishId:dish.id,dishName:it.name,invId:x.inv.id,
     invName:x.inv.name,qty:dq,gift:isGiftItem(it),mode:"standard",
     itemIdx:idx,restored:0})})}});
 return moves}
function execStockMoves(moves,items,ctx){
 var low=[];
 (moves||[]).forEach(function(m){
  var inv=invById(m.invId);if(!inv||!(m.qty>0))return;
  var _alloc=[];
  var amt=invConsume(inv,m.qty,false,
   {excludeExpired:true,alloc:_alloc});
  m.batchAlloc=_alloc;
  m.amt=r2(amt);
  stockLedgerAdd("售出扣减",inv,-m.qty,
   (m.mode==="simple"?"简易出库 ":"")+m.dishName+" · "+ctx
   +(m.gift?" · 赠送":""),-amt);
  if(items&&items[m.itemIdx]){
   var it=items[m.itemIdx];
   if(!Array.isArray(it._stkMoves))it._stkMoves=[];
   it._stkMoves.push({dishId:m.dishId,dishName:m.dishName,invId:m.invId,
    invName:m.invName,qty:m.qty,amt:m.amt,gift:!!m.gift,mode:m.mode,
    itemIdx:m.itemIdx,restored:0,
    batchAlloc:JSON.parse(JSON.stringify(m.batchAlloc||[]))})}
  if(inv.qty<=inv.warn)low.push(inv.name+"剩"+inv.qty+inv.unit);
  if(S.stockRules.autoSoldout&&inv.qty<=0){
   var d=dishById(m.dishId);
   if(d&&!d.soldout){d.soldout=true;d._autoSoldout=true}}});
 if(low.length&&S.stockRules.warnVoice&&bizSettings().stockWarn)
  try{announce("stock","库存预警，"+low.join("、")+"，请及时补货")}catch(e){}
 return moves}
function stockShortagesPlan(items){
 var need={};
 planStockMoves(items).forEach(function(m){
  var inv=invById(m.invId);if(!inv)return;
  if(!need[m.invId])need[m.invId]={inv:inv,qty:0};
  need[m.invId].qty=r3(need[m.invId].qty+m.qty)});
 return Object.keys(need).map(function(k){return need[k]})
  .filter(function(n){return n.qty>invAvailQty(n.inv)+0.0001})}
/* 入库后自动沽清恢复：包装 invAdd */
var _invAdd0=invAdd;
invAdd=function(i,qty,price,expire,wh){
 var r=_invAdd0(i,qty,price,expire,wh);
 try{if(i.qty>0)(S.dishes||[]).forEach(function(d){
  if(d._autoSoldout&&d.simpleInvId===i.id){d.soldout=false;d._autoSoldout=false}})}catch(e){}
 return r};
/* 送单扣扫描：已送单未扣行补扣（扫码同步进来也补）；结账扣模式不扫 */
function sendDeductScan(){
 try{
  ensureStockCfg();
  if(!S.stockRules.autoDeduct||S.stockRules.deductAt!=="send")return;
  var pools=[];
  (S.tables||[]).forEach(function(t){if(t.order&&t.order.length)
   pools.push({items:t.order,label:(t.name||t.id||"桌台")+"桌"})});
  (S.holds||[]).forEach(function(h){if(h.items&&h.items.length)
   pools.push({items:h.items,label:"挂单"})});
  var did=false;
  pools.forEach(function(p){
   var sent=p.items.filter(function(it){
    return it.status==="sent"&&!it._stkMoves});
   if(!sent.length)return;
   if(!S.stockRules.allowNegative){
    var short=stockShortagesPlan(sent);
    if(short.length){
     var nowMs=Date.now();
     if(!window._stkShortToastAt||nowMs-window._stkShortToastAt>60000){
      window._stkShortToastAt=nowMs;
      toast("库存不够，送单先不扣料："+short.map(function(n){
       return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit+"、这单要 "+n.qty+n.inv.unit
      }).join("；")+"。补入库后自动扣，或开「允许负库存」")}
     return}}
   var moves=planStockMoves(sent);
   /* plan 的 itemIdx 相对 sent；exec 挂回 sent 行即可（同一对象引用） */
   execStockMoves(moves,sent,"送单扣 "+p.label);
   sent.forEach(function(it){if(!it._stkMoves)it._stkMoves=[]});
   did=true});
  if(did)save();
 }catch(e){}}
/* 结账扣/快照：包装 finishCheckoutNow */
var _finish0=finishCheckoutNow;
finishCheckoutNow=function(){
 ensureStockCfg();
 var items=[];try{items=coItems()}catch(e){}
 var beforeBills=(S.bills||[]).length;
 var auto=!!S.stockRules.autoDeduct;
 var sendMode=S.stockRules.deductAt==="send";
 var plan=(auto&&(isSimpleStock()||sendMode))?planStockMoves(items):[];
 var existing=[];
 items.forEach(function(it){(it._stkMoves||[]).forEach(function(m){
  existing.push(JSON.parse(JSON.stringify(m)))})});
 if(auto&&!S.stockRules.allowNegative&&(isSimpleStock()||sendMode)){
  var short=stockShortagesPlan(items);
  if(short.length){toast("库存不够，结账先停一下："+short.map(function(n){
    return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit+"、这单要 "+n.qty+n.inv.unit
   }).join("；")+"。补入库再结，或去库存基础设置开「允许负库存」");return}}
 var suppress=auto&&(isSimpleStock()||sendMode);
 if(suppress)S.stockRules.autoDeduct=false;
 try{_finish0()}finally{if(suppress)S.stockRules.autoDeduct=true}
 if((S.bills||[]).length>beforeBills){
  var bill=S.bills[0];
  bill.stockMode=stockMode();
  if(auto&&(isSimpleStock()||sendMode)){
   execStockMoves(plan,items,"结账扣 "+bill.id);
   bill.stockMoves=existing.concat(plan.map(function(m){
    return {dishId:m.dishId,dishName:m.dishName,invId:m.invId,invName:m.invName,
     qty:m.qty,amt:m.amt||0,gift:!!m.gift,mode:m.mode,itemIdx:m.itemIdx,restored:0,
     batchAlloc:m.batchAlloc||[]}}));
   bill.stockDeducted=true;
  }else if(auto){
   /* 标准结账扣：原逻辑已扣，快照按计划记（恢复按快照，不按现成本卡重算） */
   var stdPlan=planStockMoves(items);
   var _recorded=Array.isArray(bill.stockMoves)?bill.stockMoves:[];
   bill.stockMoves=existing.concat(_recorded.length?_recorded
    :stdPlan.map(function(m){
    return {dishId:m.dishId,dishName:m.dishName,invId:m.invId,invName:m.invName,
     qty:m.qty,amt:0,gift:!!m.gift,mode:m.mode,itemIdx:m.itemIdx,restored:0,
     batchAlloc:m.batchAlloc||[]}}));
   bill.stockDeducted=true;
  }else{bill.stockMoves=[];bill.stockDeducted=false}
  save()}};
/* 退菜/退款/反结账恢复：优先账单快照（部分退按比例、累计不超扣） */
var _restore0=billStockRestore;
