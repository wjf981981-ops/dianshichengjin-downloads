/* split-deep2: modules/shared/26-format-nop.js 第1501-1647行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点击处理（捕获阶段处理 nop 动作；其余点击后收口） */
function __fsc106130(__fsL106129){
ensureStockCfg();
gapEnsure();
__fsL106129.newMode=(($("#nop-stock-mode")||{}).value||stockMode());
__fsL106129.oldMode=(stockMode());
}
function __fsc106131(__fsL106129){
if(__fsL106129.newMode!==__fsL106129.oldMode){
    __fsL106129.unbound=(drinkUnboundCount());
    __fsL106129.ccSet=(S.dishes.filter(function(d){return costCardOf(d).has}).length);
    __fsL106129.openTables=((S.tables||[]).filter(function(t){
     return t.order&&t.order.length}).length);
    __fsL106129.msg=("切换库存档位："+__fsL106129.oldMode+" → "+__fsL106129.newMode+"\n"
     +"品项 "+S.inventory.length+" 种、库存总值 "
     +money(S.inventory.reduce(function(n,i){return n+i.qty*(i.cost||0)},0))
     +"（切换不变）\n酒水未绑定 "+__fsL106129.unbound+" 道、已设成本卡 "+__fsL106129.ccSet+" 道\n"
     +"未结账桌台 "+__fsL106129.openTables+" 桌（按结账/送单那一刻档位扣，已扣行不重扣）\n"
     +(__fsL106129.newMode==="简易库存"&&__fsL106129.unbound?"未绑定酒水卖出不扣，先去酒水绑定绑好。\n":"")
     +"建议日结后切换。确认切换？");
    if(!confirm(__fsL106129.msg))return {__r:1,v:undefined};
    S.gap.stockMode=__fsL106129.newMode;
    if(!Array.isArray(S.stockModeLog))S.stockModeLog=[];
    S.stockModeLog.unshift({time:today()+" "+nowT(),from:__fsL106129.oldMode,to:__fsL106129.newMode,
     by:loginPersonName()||""});
    log("库存档位切换",__fsL106129.oldMode+" → "+__fsL106129.newMode);
    if(__fsL106129.newMode==="简易库存"
     &&["buy","transfer","count","list","set","drink-bind","report"].indexOf(stockTab)<0
     &&String(stockTab).indexOf("rep:")!==0)stockTab="list";
   }
}
function __fsc106132(__fsL106129){
__fsL106129.at=((document.querySelector("input[name='nop-deduct-at']:checked")||{}).value||"checkout");
if(__fsL106129.at==="send"&&S.stockRules.deductAt!=="send"){
    /* 现有已送单行打已处理标记，防切换瞬间全扣一遍 */
    (S.tables||[]).forEach(function(t){(t.order||[]).forEach(function(it){
     if(it.status==="sent"&&!it._stkMoves)it._stkMoves=[]})});
    (S.holds||[]).forEach(function(h){(h.items||[]).forEach(function(it){
     if(it.status==="sent"&&!it._stkMoves)it._stkMoves=[]})})}
S.stockRules.autoDeduct=$("#nop-auto").checked;
S.stockRules.deductAt=__fsL106129.at;
S.stockRules.allowNegative=$("#nop-neg").checked;
S.stockRules.autoSoldout=$("#nop-soldout").checked;
S.stockRules.warnVoice=$("#nop-voice").checked;
save();
render();
toast("自动扣库存已保存："+stockMode()+" · "
    +(__fsL106129.at==="send"?"送单扣":"结账扣"));
return {__r:1,v:undefined};
}
function __fsc106134(__fsL106129){
__fsL106129.checkedIds=($$(".drink-check").filter(function(x){return x.checked})
    .map(function(x){return x.getAttribute("data-id")}));
__fsL106129.applyRows=(function(ids,fn){
    ids.forEach(function(id){
     var row=document.querySelector('.drink-row[data-dish="'+id+'"]');
     if(row)fn(row,id)})});
if(__fsL106129.act==="drink-search"){
    window._drinkQ=($("#drink-q")||{}).value||"";render();return {__r:1,v:undefined};}
if(__fsL106129.act==="drink-batch-on"||__fsL106129.act==="drink-batch-off"){
    if(!__fsL106129.checkedIds.length){toast("先勾选菜品");return {__r:1,v:undefined};}
    __fsL106129.applyRows(__fsL106129.checkedIds,function(row){
     row.querySelector(".drink-on").checked=__fsL106129.act==="drink-batch-on"});
    toast("已"+(__fsL106129.act==="drink-batch-on"?"开扣":"关扣")+" "+__fsL106129.checkedIds.length
     +" 道，点保存绑定落盘");return {__r:1,v:undefined};}
if(__fsL106129.act==="drink-cat-on"||__fsL106129.act==="drink-cat-off"){
    __fsL106129.list=(drinkBindDishes(true).filter(function(d){return d.cat===__fsL106129.v}));
    if(!confirm(__fsL106129.v+"类共 "+__fsL106129.list.length+" 道，全部设为"
     +(__fsL106129.act==="drink-cat-on"?"扣":"不扣")+"？"))return {__r:1,v:undefined};
    __fsL106129.list.forEach(function(d){d.simpleDeduct=__fsL106129.act==="drink-cat-on"});
    save();render();
    toast(__fsL106129.v+"整批"+(__fsL106129.act==="drink-cat-on"?"开扣":"关扣")+" "+__fsL106129.list.length+" 道");
    return {__r:1,v:undefined};}
}
function __fsc106135(__fsL106129){
if(__fsL106129.act==="drink-autobind"||__fsL106129.act==="drink-batch-bind"){
    /* 先把页面当前开关/绑定读回暂存，再同名绑 */
    nopDrinkReadPage();
    __fsL106129.scope=(__fsL106129.act==="drink-batch-bind"
     ?drinkBindDishes(true).filter(function(d){
       return __fsL106129.checkedIds.indexOf(d.id)>=0})
     :drinkBindDishes(!!window._drinkShowAll));
    __fsL106129.bound=(0);__fsL106129.left=(0);
    __fsL106129.scope.forEach(function(d){
     if(!dishSimpleDeductOn(d))return;
     if(d.simpleInvId&&invById(d.simpleInvId))return;
     var same=S.inventory.filter(function(i){
      return i.name===d.name||(d.barcode&&i.barcode&&i.barcode===d.barcode)});
     if(same.length===1){d.simpleInvId=same[0].id;
      if(!d.simpleQty)d.simpleQty=1;__fsL106129.bound++}
     else __fsL106129.left++});
    save();render();
    toast("自动绑上 "+__fsL106129.bound+" 个，还剩 "+__fsL106129.left+" 个未绑定");return {__r:1,v:undefined};}
if(__fsL106129.act==="drink-save"){
    nopDrinkReadPage();save();render();
    toast("酒水绑定已保存，未绑定 "+drinkUnboundCount()+" 道");return {__r:1,v:undefined};}
}
function __fsc106137(__fsL106129){
__fsL106129.act=(__fsL106129.el.getAttribute("data-nop-act"));__fsL106129.v=(__fsL106129.el.getAttribute("data-v")||"");
if(__fsL106129.act==="custom-home-top"){
   view="home";render();
   setTimeout(function(){var ve=viewEl();if(ve)ve.scrollTop=0;
    window.scrollTo(0,0)},30);return {__r:1,v:undefined};}
if(__fsL106129.act==="stock-mode-go"||__fsL106129.act==="stock-set-go"){
   stockTab="set";render();
   setTimeout(function(){var ac=document.getElementById("stkAutoDeduct");
    if(ac)ac.scrollIntoView({block:"start"})},60);return {__r:1,v:undefined};}
if(__fsL106129.act==="drink-go"){stockTab="drink-bind";render();return {__r:1,v:undefined};}
if(__fsL106129.act==="deduct-filter"){window._deductFilter=__fsL106129.v;render();return {__r:1,v:undefined};}
}
function __fsc106138(__fsL106129){
if(__fsL106129.act==="auto-save"){var __fso106133=__fsc106130(__fsL106129);if(!__fso106133)__fso106133=__fsc106131(__fsL106129);if(!__fso106133)__fso106133=__fsc106132(__fsL106129);if(__fso106133&&(__fso106133.__r||__fso106133.__b||__fso106133.__c))return __fso106133;}
}
function __fsc106139(__fsL106129){
if(__fsL106129.act.indexOf("drink-")===0){var __fso106136=__fsc106134(__fsL106129);if(!__fso106136)__fso106136=__fsc106135(__fsL106129);if(__fso106136&&(__fso106136.__r||__fso106136.__b||__fso106136.__c))return __fso106136;}
}
function __fsc106141(__fsL106129){
__fsL106129.pg=(__fsL106129.e.target.closest&&__fsL106129.e.target.closest("[data-nop-page]"));
if(__fsL106129.pg){
  if(!window._nopSel)window._nopSel={};
  window._nopSel[view]=__fsL106129.pg.getAttribute("data-nop-page");
  window._nopKeep=view;
  window._nopExplicit=view+"|"+__fsL106129.pg.getAttribute("data-nop-page");
  setTimeout(nopPost,0);return {__r:1,v:undefined};}
__fsL106129.el=(__fsL106129.e.target.closest&&__fsL106129.e.target.closest("[data-nop-act]"));
if(__fsL106129.el){var __fso106140=__fsc106137(__fsL106129);if(!__fso106140)__fso106140=__fsc106138(__fsL106129);if(!__fso106140)__fso106140=__fsc106139(__fsL106129);if(__fso106140&&(__fso106140.__r||__fso106140.__b||__fso106140.__c))return __fso106140;}
}
function __fsc106142(__fsL106129){
if(__fsL106129.e.target.closest&&__fsL106129.e.target.closest(
  "[data-fold-cat],[data-fold-rail],[data-act='cat-toggle'],.cat-sub,.cat-btn,[data-act='stock-tab'],[data-act='res-group'],[data-act='res-jump'],[data-mini-cat]")){
  window._nopKeep=null;
  if(window._nopSel)window._nopSel[view]="__main";
  setTimeout(nopPost,30);setTimeout(nopPost,350)}
}
document.addEventListener("click",function (e){var __fsL106129={__this:this,__args:arguments};__fsL106129.e=e;var __hs=[__fsc106141,__fsc106142];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106129);if(__o&&__o.__r)return __o.v}},true);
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

