/* split-gpt products 抽取: 原 modules/shared/03-topbar-search/part-03.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function __fsc105262(__fsL105257){
__fsL105257.want=(menuIsHidden(__fsL105257.__up.key,menuItemKey(__fsL105257.b))?"none":"");
if(!__fsL105257.want&&((__fsL105257.b.classList.contains("cat-sub")&&!__fsL105257.b.classList.contains("rail-merged"))
    ||__fsL105257.b.getAttribute("data-act")==="res-jump")&&window._railAcc){
    __fsL105257._rail=(__fsL105257.b.closest(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail"));
    if(__fsL105257._rail){
     __fsL105257._rails=($$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail"));
     __fsL105257._btns=(Array.prototype.slice.call(__fsL105257._rail.querySelectorAll("button")));
     for(__fsL105257._i=(__fsL105257._btns.indexOf(__fsL105257.b));__fsL105257._i>=0;__fsL105257._i--){
      __fsL105257._hb=(__fsL105257._btns[__fsL105257._i]);
      if(!((__fsL105257._hb.classList.contains("cat-sub")&&!__fsL105257._hb.classList.contains("rail-merged"))
       ||__fsL105257._hb.getAttribute("data-act")==="res-jump")){
       __fsL105257._k=((typeof view!=="undefined"?view:"")+"|"
        +Array.prototype.indexOf.call(__fsL105257._rails,__fsL105257._rail)+"|"+railFull(__fsL105257._hb.textContent));
       if(__fsL105257._k in window._railAcc&&!window._railAcc[__fsL105257._k])__fsL105257.want="none";
       break}}}}
}
function __fsc105263(__fsL105257){
if(__fsL105257.b.style.display!==__fsL105257.want)__fsL105257.b.style.display=__fsL105257.want;
menuApplyItemStyle(__fsL105257.b,__fsL105257.__up.key,menuItemKey(__fsL105257.b))
}
function __fsd105261(Lup,__this,__args,b){var __fsL105257={__up:Lup,__this:__this,__args:__args};__fsL105257.b=b;var __hs=[__fsc105262,__fsc105263];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105257);if(__o&&__o.__r)return __o.v}}
function __fsp105260(__fsL105257){return (function (b){return __fsd105261(__fsL105257,this,arguments,b)})}
function __fsc105264(__fsL105257){
if(_md.drag&&_md.drag.pool===__fsL105257.c)return {__r:1,v:undefined};
__fsL105257.key=(menuPoolKey(__fsL105257.c));
__fsL105257.c.setAttribute("data-menu-key",__fsL105257.key);
__fsL105257.items=(menuPoolItems(__fsL105257.c));
if(__fsL105257.items.length<2)return {__r:1,v:undefined};
__fsL105257.order=(__fsL105257.key==="reserve"?[]:(S.menuOrders[__fsL105257.key]||[]));
__fsL105257.byKey=({});
__fsL105257.items.forEach(function(b){__fsL105257.byKey[menuItemKey(b)]=b});
__fsL105257.sorted=([]);
__fsL105257.order.forEach(function(k){if(__fsL105257.byKey[k]){__fsL105257.sorted.push(__fsL105257.byKey[k]);delete __fsL105257.byKey[k]}});
__fsL105257.items.forEach(function(b){if(__fsL105257.byKey[menuItemKey(b)])__fsL105257.sorted.push(b)});
__fsL105257.curKids=(Array.prototype.filter.call(__fsL105257.c.children,function(x){
   return x.tagName==="BUTTON"&&!x.classList.contains("menu-sort-toggle")
    &&!x.classList.contains("menu-restore-plus")}));
__fsL105257.sameOrder=(__fsL105257.curKids.length===__fsL105257.sorted.length
   &&__fsL105257.sorted.every(function(b,i){return __fsL105257.curKids[i]===b}));
if(!__fsL105257.sameOrder)__fsL105257.sorted.forEach(function(b){__fsL105257.c.appendChild(b)});
void((__fsL105257.items).forEach(__fsp105260(__fsL105257)));
}
function __fsc105265(__fsL105257){
try{if(window._railAnchor&&Date.now()<window._railAnchor.until
   &&typeof railAnchorRefix==="function")
   requestAnimationFrame(railAnchorRefix)}catch(_e){}
__fsL105257.plusHtml=(menuRestorePlusHtml(__fsL105257.key));
__fsL105257.oldPlus=(__fsL105257.c.querySelector(":scope > .menu-restore-plus"));
if(__fsL105257.plusHtml&&!__fsL105257.oldPlus){__fsL105257.tmp=(document.createElement("span"));
   __fsL105257.tmp.innerHTML=__fsL105257.plusHtml;__fsL105257.c.appendChild(__fsL105257.tmp.firstChild)}
  else if(!__fsL105257.plusHtml&&__fsL105257.oldPlus)__fsL105257.oldPlus.remove();
__fsL105257.tog=(__fsL105257.c.querySelector(":scope > .menu-sort-toggle"));
if(__fsL105257.tog)__fsL105257.tog.remove();
__fsL105257.tog=null;
__fsL105257.sorting=(_md.sortKey===__fsL105257.key);
}
function __fsc105266(__fsL105257){
__fsL105257.items.forEach(function(b){
   b.classList.toggle("menu-sort-on",__fsL105257.sorting);
   var tools=b.querySelector(".menu-sort-tools");
   if(__fsL105257.sorting&&!tools){
    tools=document.createElement("span");tools.className="menu-sort-tools";
    tools.innerHTML='<span data-sort-pin title="置顶">↑</span>'
     +(menuCanHide()?'<span data-sort-hide title="关闭不显示">✕</span>':"");
    b.appendChild(tools)}
   if(!__fsL105257.sorting&&tools)tools.remove()})
}
function __fsd105259(Lup,__this,__args,c){var __fsL105257={__up:Lup,__this:__this,__args:__args};__fsL105257.c=c;var __hs=[__fsc105264,__fsc105265,__fsc105266];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105257);if(__o&&__o.__r)return __o.v}}
function __fsp105258(__fsL105257){return (function (c){return __fsd105259(__fsL105257,this,arguments,c)})}
function __fsc105267(__fsL105257){
if(typeof S==="undefined"||!S)return {__r:1,v:undefined};
$$(".module-grid .module-card[data-tile],.module-grid .module-card[data-v]").forEach(function(el){
  var k=jigKey("tile",el);if(!k)return;
  el.style.display=menuIsHidden("tile",k)?"none":"";
  menuApplyItemStyle(el,"tile",k)});
if(!S.menuOrders||typeof S.menuOrders!=="object")S.menuOrders={};
void((menuPoolEls()).forEach(__fsp105258(__fsL105257)));
}
function applyMenuPools(){var __fsL105257={__this:this,__args:arguments};var __hs=[__fsc105267];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105257);if(__o&&__o.__r)return __o.v}}
