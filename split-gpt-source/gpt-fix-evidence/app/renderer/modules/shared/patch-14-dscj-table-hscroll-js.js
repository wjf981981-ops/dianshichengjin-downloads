/* 点食成金补丁层 patch-14-dscj-table-hscroll-js.js（原 index.html 79642 行，须在主脚本后按序加载） */
/* 宽表粘性底部横向滚动条：表格比容器宽才出现，金色滑块可拖/点轨道跳转，与表格双向同步；窄表不出现 */
function __fsc106151(__fsL106150){
__fsL106150.isWide=function isWide(el){return el&&el.isConnected&&el.clientWidth>0&&el.scrollWidth>el.clientWidth+4};
__fsL106150.cleanup=function cleanup(){
 document.querySelectorAll(".tbl-hscroll-bar").forEach(function(bar){
  var src=bar._src;
  if(!src||!src.isConnected||!__fsL106150.isWide(src)){if(src){src.classList.remove("tbl-hscroll-src");src._hscrollBar=null}bar.remove()}
 });
};
__fsL106150.paint=function paint(src){
 var bar=src._hscrollBar;if(!bar||!bar.isConnected)return;
 bar.style.width=src.clientWidth+"px";bar.style.maxWidth="100%";
 var thumb=bar.firstChild,bw=bar.clientWidth,max=src.scrollWidth-src.clientWidth;
 if(bw<=0||max<=0)return;
 var tw=Math.max(64,Math.round(bw*src.clientWidth/src.scrollWidth));
 thumb.style.width=tw+"px";
 thumb.style.left=Math.round((bw-tw)*(src.scrollLeft/max))+"px";
};
}
function __fsc106152(__fsL106150){
__fsL106150.enhance=function enhance(src){
 if(src._hscrollBar&&src._hscrollBar.isConnected){__fsL106150.paint(src);return}
 var bar=document.createElement("div");bar.className="tbl-hscroll-bar";
 var thumb=document.createElement("div");thumb.className="tbl-hscroll-thumb";
 bar.appendChild(thumb);bar._src=src;src._hscrollBar=bar;
 src.classList.add("tbl-hscroll-src");
 if(src.nextSibling)src.parentNode.insertBefore(bar,src.nextSibling);else src.parentNode.appendChild(bar);
 src.addEventListener("scroll",function(){__fsL106150.paint(src)},{passive:true});
 thumb.addEventListener("pointerdown",function(e){
  e.preventDefault();e.stopPropagation();
  var bw=bar.clientWidth,tw=thumb.offsetWidth,max=src.scrollWidth-src.clientWidth;
  var startX=e.clientX,startLeft=src.scrollLeft;
  thumb.setPointerCapture(e.pointerId);
  function mv(ev){var dx=ev.clientX-startX;src.scrollLeft=startLeft+dx*(max/Math.max(1,bw-tw));__fsL106150.paint(src)}
  function up(){thumb.removeEventListener("pointermove",mv);thumb.removeEventListener("pointerup",up);thumb.removeEventListener("pointercancel",up)}
  thumb.addEventListener("pointermove",mv);thumb.addEventListener("pointerup",up);thumb.addEventListener("pointercancel",up);
 });
 bar.addEventListener("pointerdown",function(e){
  if(e.target===thumb)return;
  var r=bar.getBoundingClientRect(),tw=thumb.offsetWidth,max=src.scrollWidth-src.clientWidth;
  var ratio=(e.clientX-r.left-tw/2)/Math.max(1,r.width-tw);
  src.scrollLeft=Math.max(0,Math.min(max,ratio*max));__fsL106150.paint(src);
 });
 __fsL106150.paint(src);
};
__fsL106150.scan=function scan(){
 __fsL106150.cleanup();
 document.querySelectorAll(__fsL106150.SEL).forEach(function(el){
  if(el.closest(".tbl-hscroll-bar"))return;
  if(__fsL106150.isWide(el))__fsL106150.enhance(el);
 });
};
__fsL106150.schedule=function schedule(){clearTimeout(__fsL106150.timer);__fsL106150.timer=setTimeout(__fsL106150.scan,250)};
}
function __fsc106153(__fsL106150){
"use strict";
__fsL106150.SEL=("table,.rep-wrap,.rep-big,.mem-scroll,.cx-scroll");
__fsL106150.timer=(0);
new MutationObserver(function(muts){
 for(__fsL106150.i=(0);__fsL106150.i<muts.length;__fsL106150.i++){
  var t=muts[__fsL106150.i].target;
  if(t&&t.nodeType===1&&t.classList&&t.classList.contains("tbl-hscroll-bar"))continue;
  __fsL106150.schedule();return;
 }
}).observe(document.body,{childList:true,subtree:true});
window.addEventListener("resize",__fsL106150.schedule);
setTimeout(__fsL106150.scan,400);
setTimeout(__fsL106150.scan,1500);
window.__tblHscrollScan=__fsL106150.scan;
}
(function (){var __fsL106150={__this:this,__args:arguments};var __hs=[__fsc106151,__fsc106152,__fsc106153];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106150);if(__o&&__o.__r)return __o.v}})();
