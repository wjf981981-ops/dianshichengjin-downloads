/* split-deep2: modules/shared/26-format-nop.js 第1501-1647行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点击处理（捕获阶段处理 nop 动作；其余点击后收口） */
document.addEventListener("click",function(e){
 var pg=e.target.closest&&e.target.closest("[data-nop-page]");
 if(pg){
  if(!window._nopSel)window._nopSel={};
  window._nopSel[view]=pg.getAttribute("data-nop-page");
  window._nopKeep=view;
  window._nopExplicit=view+"|"+pg.getAttribute("data-nop-page");
  setTimeout(nopPost,0);return}
 var el=e.target.closest&&e.target.closest("[data-nop-act]");
 if(el){
  var act=el.getAttribute("data-nop-act"),v=el.getAttribute("data-v")||"";
  if(act==="custom-home-top"){
   view="home";render();
   setTimeout(function(){var ve=viewEl();if(ve)ve.scrollTop=0;
    window.scrollTo(0,0)},30);return}
  if(act==="stock-mode-go"||act==="stock-set-go"){
   stockTab="set";render();
   setTimeout(function(){var ac=document.getElementById("stkAutoDeduct");
    if(ac)ac.scrollIntoView({block:"start"})},60);return}
  if(act==="drink-go"){stockTab="drink-bind";render();return}
  if(act==="deduct-filter"){window._deductFilter=v;render();return}
  if(act==="auto-save"){
   ensureStockCfg();gapEnsure();
   var newMode=($("#nop-stock-mode")||{}).value||stockMode();
   var oldMode=stockMode();
   if(newMode!==oldMode){
    var unbound=drinkUnboundCount();
    var ccSet=S.dishes.filter(function(d){return costCardOf(d).has}).length;
    var openTables=(S.tables||[]).filter(function(t){
     return t.order&&t.order.length}).length;
    var msg="切换库存档位："+oldMode+" → "+newMode+"\n"
     +"品项 "+S.inventory.length+" 种、库存总值 "
     +money(S.inventory.reduce(function(n,i){return n+i.qty*(i.cost||0)},0))
     +"（切换不变）\n酒水未绑定 "+unbound+" 道、已设成本卡 "+ccSet+" 道\n"
     +"未结账桌台 "+openTables+" 桌（按结账/送单那一刻档位扣，已扣行不重扣）\n"
     +(newMode==="简易库存"&&unbound?"未绑定酒水卖出不扣，先去酒水绑定绑好。\n":"")
     +"建议日结后切换。确认切换？";
    if(!confirm(msg))return;
    S.gap.stockMode=newMode;
    if(!Array.isArray(S.stockModeLog))S.stockModeLog=[];
    S.stockModeLog.unshift({time:today()+" "+nowT(),from:oldMode,to:newMode,
     by:loginPersonName()||""});
    log("库存档位切换",oldMode+" → "+newMode);
    if(newMode==="简易库存"
     &&["buy","transfer","count","list","set","drink-bind","report"].indexOf(stockTab)<0
     &&String(stockTab).indexOf("rep:")!==0)stockTab="list";
   }
   var at=(document.querySelector("input[name='nop-deduct-at']:checked")||{}).value||"checkout";
   if(at==="send"&&S.stockRules.deductAt!=="send"){
    /* 现有已送单行打已处理标记，防切换瞬间全扣一遍 */
    (S.tables||[]).forEach(function(t){(t.order||[]).forEach(function(it){
     if(it.status==="sent"&&!it._stkMoves)it._stkMoves=[]})});
    (S.holds||[]).forEach(function(h){(h.items||[]).forEach(function(it){
     if(it.status==="sent"&&!it._stkMoves)it._stkMoves=[]})})}
   S.stockRules.autoDeduct=$("#nop-auto").checked;
   S.stockRules.deductAt=at;
   S.stockRules.allowNegative=$("#nop-neg").checked;
   S.stockRules.autoSoldout=$("#nop-soldout").checked;
   S.stockRules.warnVoice=$("#nop-voice").checked;
   save();render();
   toast("自动扣库存已保存："+stockMode()+" · "
    +(at==="send"?"送单扣":"结账扣"));return}
  if(act.indexOf("drink-")===0){
   var checkedIds=$$(".drink-check").filter(function(x){return x.checked})
    .map(function(x){return x.getAttribute("data-id")});
   var applyRows=function(ids,fn){
    ids.forEach(function(id){
     var row=document.querySelector('.drink-row[data-dish="'+id+'"]');
     if(row)fn(row,id)})};
   if(act==="drink-search"){
    window._drinkQ=($("#drink-q")||{}).value||"";render();return}
   if(act==="drink-batch-on"||act==="drink-batch-off"){
    if(!checkedIds.length){toast("先勾选菜品");return}
    applyRows(checkedIds,function(row){
     row.querySelector(".drink-on").checked=act==="drink-batch-on"});
    toast("已"+(act==="drink-batch-on"?"开扣":"关扣")+" "+checkedIds.length
     +" 道，点保存绑定落盘");return}
   if(act==="drink-cat-on"||act==="drink-cat-off"){
    var list=drinkBindDishes(true).filter(function(d){return d.cat===v});
    if(!confirm(v+"类共 "+list.length+" 道，全部设为"
     +(act==="drink-cat-on"?"扣":"不扣")+"？"))return;
    list.forEach(function(d){d.simpleDeduct=act==="drink-cat-on"});
    save();render();
    toast(v+"整批"+(act==="drink-cat-on"?"开扣":"关扣")+" "+list.length+" 道");
    return}
   if(act==="drink-autobind"||act==="drink-batch-bind"){
    /* 先把页面当前开关/绑定读回暂存，再同名绑 */
    nopDrinkReadPage();
    var scope=act==="drink-batch-bind"
     ?drinkBindDishes(true).filter(function(d){
       return checkedIds.indexOf(d.id)>=0})
     :drinkBindDishes(!!window._drinkShowAll);
    var bound=0,left=0;
    scope.forEach(function(d){
     if(!dishSimpleDeductOn(d))return;
     if(d.simpleInvId&&invById(d.simpleInvId))return;
     var same=S.inventory.filter(function(i){
      return i.name===d.name||(d.barcode&&i.barcode&&i.barcode===d.barcode)});
     if(same.length===1){d.simpleInvId=same[0].id;
      if(!d.simpleQty)d.simpleQty=1;bound++}
     else left++});
    save();render();
    toast("自动绑上 "+bound+" 个，还剩 "+left+" 个未绑定");return}
   if(act==="drink-save"){
    nopDrinkReadPage();save();render();
    toast("酒水绑定已保存，未绑定 "+drinkUnboundCount()+" 道");return}
  }
 }
 /* fold/cat/页签点击后回到 main 单页并收口 */
 if(e.target.closest&&e.target.closest(
  "[data-fold-cat],[data-fold-rail],[data-act='cat-toggle'],.cat-sub,.cat-btn,[data-act='stock-tab'],[data-act='res-group'],[data-act='res-jump'],[data-mini-cat]")){
  window._nopKeep=null;
  if(window._nopSel)window._nopSel[view]="__main";
  setTimeout(nopPost,30);setTimeout(nopPost,350)}
},true);
document.addEventListener("change",function(e){
 if(e.target.id==="drink-showall"){
  window._drinkShowAll=e.target.checked;nopDrinkReadPage();render()}
 if(e.target.id==="drink-checkall"){
  $$(".drink-check").forEach(function(x){x.checked=e.target.checked})}
 if(e.target.classList&&e.target.classList.contains("drink-on")){
  var row=e.target.closest(".drink-row");
  if(row){var on=e.target.checked;
   row.classList.toggle("drink-off",!on);
   row.querySelector(".drink-inv").disabled=!on;
   row.querySelector(".drink-qty-in").disabled=!on}}
},true);
function nopDrinkReadPage(){
 $$(".drink-row").forEach(function(row){
  var d=dishById(row.getAttribute("data-dish"));if(!d)return;
  d.simpleDeduct=row.querySelector(".drink-on").checked;
  d.simpleInvId=row.querySelector(".drink-inv").value||"";
  d.simpleQty=Math.max(0.01,parseFloat(row.querySelector(".drink-qty-in").value)||1)})}
/* render 包装：送单扣扫描在渲染前，收口在渲染后 */
var _nopRender=render;
render=function(){
 try{sendDeductScan()}catch(e){}
 /* 简易隐藏页守卫 */
 try{
  if(view==="stock"&&isSimpleStock()
   &&["buy","transfer","count","list","set","drink-bind","report"].indexOf(stockTab)<0
   &&String(stockTab).indexOf("rep:")!==0)stockTab="list";
  if(view==="stock"&&stockTab==="inv-auto-out")stockTab="set";
 }catch(e){}
 _nopRender();
 nopPost();
};

