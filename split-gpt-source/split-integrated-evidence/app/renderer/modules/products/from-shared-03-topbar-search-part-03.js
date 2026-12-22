/* split-gpt products 抽取: 原 modules/shared/03-topbar-search/part-03.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function applyMenuPools(){
 if(typeof S==="undefined"||!S)return;
 $$(".module-grid .module-card[data-tile],.module-grid .module-card[data-v]").forEach(function(el){
  var k=jigKey("tile",el);if(!k)return;
  el.style.display=menuIsHidden("tile",k)?"none":"";
  menuApplyItemStyle(el,"tile",k)});
 if(!S.menuOrders||typeof S.menuOrders!=="object")S.menuOrders={};
 menuPoolEls().forEach(function(c){
  if(_md.drag&&_md.drag.pool===c)return;
  var key=menuPoolKey(c);c.setAttribute("data-menu-key",key);
  var items=menuPoolItems(c);if(items.length<2)return;
  var order=key==="reserve"?[]:(S.menuOrders[key]||[]);/*预订菜单顺序已在vReserve排好,这里再排会把子项顶到最前*/
  var byKey={};items.forEach(function(b){byKey[menuItemKey(b)]=b});
  var sorted=[];
  order.forEach(function(k){if(byKey[k]){sorted.push(byKey[k]);delete byKey[k]}});
  items.forEach(function(b){if(byKey[menuItemKey(b)])sorted.push(b)});
  /* 只在顺序真变了才动节点:反复appendChild会让按下到松开之间的点击丢失(导航点不动) */
  var curKids=Array.prototype.filter.call(c.children,function(x){
   return x.tagName==="BUTTON"&&!x.classList.contains("menu-sort-toggle")
    &&!x.classList.contains("menu-restore-plus")});
  var sameOrder=curKids.length===sorted.length
   &&sorted.every(function(b,i){return curKids[i]===b});
  if(!sameOrder)sorted.forEach(function(b){c.appendChild(b)});
  items.forEach(function(b){
   var want=menuIsHidden(key,menuItemKey(b))?"none":"";
   /* 收起组的子项不许被菜单池重新显示（多组可同时展开） */
   if(!want&&((b.classList.contains("cat-sub")&&!b.classList.contains("rail-merged"))
    ||b.getAttribute("data-act")==="res-jump")&&window._railAcc){
    var _rail=b.closest(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
    if(_rail){
     var _rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
     var _btns=Array.prototype.slice.call(_rail.querySelectorAll("button"));
     for(var _i=_btns.indexOf(b);_i>=0;_i--){
      var _hb=_btns[_i];
      if(!((_hb.classList.contains("cat-sub")&&!_hb.classList.contains("rail-merged"))
       ||_hb.getAttribute("data-act")==="res-jump")){
       var _k=(typeof view!=="undefined"?view:"")+"|"
        +Array.prototype.indexOf.call(_rails,_rail)+"|"+railFull(_hb.textContent);
       if(_k in window._railAcc&&!window._railAcc[_k])want="none";
       break}}}}
   if(b.style.display!==want)b.style.display=want;
   menuApplyItemStyle(b,key,menuItemKey(b))});
  /* 菜单池迟到改结构后把点中按钮锚回原位 */
  try{if(window._railAnchor&&Date.now()<window._railAnchor.until
   &&typeof railAnchorRefix==="function")
   requestAnimationFrame(railAnchorRefix)}catch(_e){}
  var plusHtml=menuRestorePlusHtml(key);
  var oldPlus=c.querySelector(":scope > .menu-restore-plus");
  if(plusHtml&&!oldPlus){var tmp=document.createElement("span");
   tmp.innerHTML=plusHtml;c.appendChild(tmp.firstChild)}
  else if(!plusHtml&&oldPlus)oldPlus.remove();
  var tog=c.querySelector(":scope > .menu-sort-toggle");
  if(tog)tog.remove();tog=null;
  var sorting=_md.sortKey===key;
  items.forEach(function(b){
   b.classList.toggle("menu-sort-on",sorting);
   var tools=b.querySelector(".menu-sort-tools");
   if(sorting&&!tools){
    tools=document.createElement("span");tools.className="menu-sort-tools";
    tools.innerHTML='<span data-sort-pin title="置顶">↑</span>'
     +(menuCanHide()?'<span data-sort-hide title="关闭不显示">✕</span>':"");
    b.appendChild(tools)}
   if(!sorting&&tools)tools.remove()})})}
