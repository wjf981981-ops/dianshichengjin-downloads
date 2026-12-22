/* 点食成金补丁层 patch-13-dscj-gap-scroll-js.js（原 index.html 79574 行，须在主脚本后按序加载） */
function __fsc106144(__fsL106143){
__fsL106143.pickKey=function pickKey(e){return (window.view||"")+"|"+(e.getAttribute("data-act")||"")
  +"|"+(e.getAttribute("data-c")||e.getAttribute("data-a")||e.getAttribute("data-v")
  ||e.textContent.trim().slice(0,20))};
}
function __fsc106147(__fsL106143){
if(__fsL106143.e.ctrlKey||__fsL106143.e.metaKey)return {__r:1,v:undefined};
__fsL106143.t=(__fsL106143.e.target);
if(!__fsL106143.t||!__fsL106143.t.closest)return {__r:1,v:undefined};
if(__fsL106143.t.closest("input,textarea,select"))return {__r:1,v:undefined};
__fsL106143.wrap=(__fsL106143.t.closest(".orderwrap,.fast3,.mod-layout"));
if(!__fsL106143.wrap)return {__r:1,v:undefined};
__fsL106143.dy=(__fsL106143.e.deltaY);
if(!__fsL106143.dy||Math.abs(__fsL106143.e.deltaX)>Math.abs(__fsL106143.dy))return {__r:1,v:undefined};
__fsL106143.el=(__fsL106143.t);__fsL106143.can=(false);
}
function __fsc106148(__fsL106143){
while(__fsL106143.el&&__fsL106143.el!==__fsL106143.wrap){
   if(__fsL106143.el.scrollHeight>__fsL106143.el.clientHeight+1){
    __fsL106143.oy=(getComputedStyle(__fsL106143.el).overflowY);
    if(__fsL106143.oy==="auto"||__fsL106143.oy==="scroll"){
     if(__fsL106143.dy>0?__fsL106143.el.scrollTop+__fsL106143.el.clientHeight<__fsL106143.el.scrollHeight-1:__fsL106143.el.scrollTop>0){__fsL106143.can=true;break}
    }
   }
   __fsL106143.el=__fsL106143.el.parentElement;
  }
if(!__fsL106143.can){
   /* 库存/报表等 mod-layout 右栏本身不内滚、靠整页滚的: 压在右栏内容上放行整页
      (左栏固定不动, 不会两边一起动); 只挡缝隙和左栏滚到头 */
   if(__fsL106143.wrap.classList.contains("mod-layout")&&__fsL106143.t.closest(".mod-main"))return {__r:1,v:undefined};
   __fsL106143.e.preventDefault();
  }
}
function __fsd106146(Lup,__this,__args,e){var __fsL106143={__up:Lup,__this:__this,__args:__args};__fsL106143.e=e;var __hs=[__fsc106147,__fsc106148];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106143);if(__o&&__o.__r)return __o.v}}
function __fsp106145(__fsL106143){return (function (e){return __fsd106146(__fsL106143,this,arguments,e)})}
function __fsc106149(__fsL106143){
void((document).addEventListener(("wheel"),__fsp106145(__fsL106143),({passive:false})));
window._pickedSet=window._pickedSet||{};
document.addEventListener("click",function(e){
  var b=e.target&&e.target.closest?e.target.closest(
   ".cats button,.fast-cats button,.chip,button[data-act='area']"):null;
  if(b)window._pickedSet[__fsL106143.pickKey(b)]=1;
 },true);
setInterval(function(){
  if(document.hidden)return;
  document.querySelectorAll("#view .fold-rail,#view .cat-rail,#view .res-menu-tabs,#view .mini2-menu,#view .nop-rail,#view .miniapp-rail")
   .forEach(function(rail){
    var subs=[].slice.call(rail.querySelectorAll(".cat-sub.on"));
    if(subs.length>1){
     var mom=rail.querySelector(".fold-cat-btn.on,.cat-btn.on");
     var keep=subs.filter(function(b){
      var box=b.closest(".fold-cat-subs,.cat-subs");
      return mom&&box&&box.getAttribute("data-fold-subs")===mom.getAttribute("data-fold-cat")})[0]||subs[0];
     subs.forEach(function(b){if(b!==keep)b.classList.remove("on")})}});
  document.querySelectorAll(".cats button.on,.fast-cats button.on,.chip.on,button[data-act='area'].on")
   .forEach(function(b){b.classList.toggle("user-picked",!!window._pickedSet[__fsL106143.pickKey(b)])});
 },1200);
}
(function (){var __fsL106143={__this:this,__args:arguments};var __hs=[__fsc106144,__fsc106149];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106143);if(__o&&__o.__r)return __o.v}})();
