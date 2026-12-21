/* 点食成金补丁层 patch-13-dscj-gap-scroll-js.js（原 index.html 79574 行，须在主脚本后按序加载） */
(function(){
 /* 缝隙/空白滚轮不串整页：分栏容器内，只有压在能滚的那一栏上才滚那一栏；
    缝隙、背景、内容不满栏高、已滚到头时滚轮无反应，整页不跟着动。 */
 document.addEventListener("wheel",function(e){
  if(e.ctrlKey||e.metaKey)return;
  var t=e.target;
  if(!t||!t.closest)return;
  if(t.closest("input,textarea,select"))return;
  var wrap=t.closest(".orderwrap,.fast3,.mod-layout");
  if(!wrap)return;
  var dy=e.deltaY;
  if(!dy||Math.abs(e.deltaX)>Math.abs(dy))return;
  /* 从目标往上找第一个能朝该方向滚的滚动体（到分栏容器为止） */
  var el=t,can=false;
  while(el&&el!==wrap){
   if(el.scrollHeight>el.clientHeight+1){
    var oy=getComputedStyle(el).overflowY;
    if(oy==="auto"||oy==="scroll"){
     if(dy>0?el.scrollTop+el.clientHeight<el.scrollHeight-1:el.scrollTop>0){can=true;break}
    }
   }
   el=el.parentElement;
  }
  if(!can){
   /* 库存/报表等 mod-layout 右栏本身不内滚、靠整页滚的: 压在右栏内容上放行整页
      (左栏固定不动, 不会两边一起动); 只挡缝隙和左栏滚到头 */
   if(wrap.classList.contains("mod-layout")&&t.closest(".mod-main"))return;
   e.preventDefault();
  }
 },{passive:false});
 /* 分类/筛选点过才上色: 记录用户点过的项, 重渲染后仍认得 */
 window._pickedSet=window._pickedSet||{};
 function pickKey(e){return (window.view||"")+"|"+(e.getAttribute("data-act")||"")
  +"|"+(e.getAttribute("data-c")||e.getAttribute("data-a")||e.getAttribute("data-v")
  ||e.textContent.trim().slice(0,20))}
 document.addEventListener("click",function(e){
  var b=e.target&&e.target.closest?e.target.closest(
   ".cats button,.fast-cats button,.chip,button[data-act='area']"):null;
  if(b)window._pickedSet[pickKey(b)]=1;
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
   .forEach(function(b){b.classList.toggle("user-picked",!!window._pickedSet[pickKey(b)])});
 },1200);
})();
