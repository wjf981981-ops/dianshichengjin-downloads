/* 点食成金补丁层 patch-14-dscj-table-hscroll-js.js（原 index.html 79642 行，须在主脚本后按序加载） */
/* 宽表粘性底部横向滚动条：表格比容器宽才出现，金色滑块可拖/点轨道跳转，与表格双向同步；窄表不出现 */
(function(){
"use strict";
var SEL="table,.rep-wrap,.rep-big,.mem-scroll,.cx-scroll";
var timer=0;
function isWide(el){return el&&el.isConnected&&el.clientWidth>0&&el.scrollWidth>el.clientWidth+4}
function cleanup(){
 document.querySelectorAll(".tbl-hscroll-bar").forEach(function(bar){
  var src=bar._src;
  if(!src||!src.isConnected||!isWide(src)){if(src){src.classList.remove("tbl-hscroll-src");src._hscrollBar=null}bar.remove()}
 });
}
function paint(src){
 var bar=src._hscrollBar;if(!bar||!bar.isConnected)return;
 bar.style.width=src.clientWidth+"px";bar.style.maxWidth="100%";
 var thumb=bar.firstChild,bw=bar.clientWidth,max=src.scrollWidth-src.clientWidth;
 if(bw<=0||max<=0)return;
 var tw=Math.max(64,Math.round(bw*src.clientWidth/src.scrollWidth));
 thumb.style.width=tw+"px";
 thumb.style.left=Math.round((bw-tw)*(src.scrollLeft/max))+"px";
}
function enhance(src){
 if(src._hscrollBar&&src._hscrollBar.isConnected){paint(src);return}
 var bar=document.createElement("div");bar.className="tbl-hscroll-bar";
 var thumb=document.createElement("div");thumb.className="tbl-hscroll-thumb";
 bar.appendChild(thumb);bar._src=src;src._hscrollBar=bar;
 src.classList.add("tbl-hscroll-src");
 if(src.nextSibling)src.parentNode.insertBefore(bar,src.nextSibling);else src.parentNode.appendChild(bar);
 src.addEventListener("scroll",function(){paint(src)},{passive:true});
 thumb.addEventListener("pointerdown",function(e){
  e.preventDefault();e.stopPropagation();
  var bw=bar.clientWidth,tw=thumb.offsetWidth,max=src.scrollWidth-src.clientWidth;
  var startX=e.clientX,startLeft=src.scrollLeft;
  thumb.setPointerCapture(e.pointerId);
  function mv(ev){var dx=ev.clientX-startX;src.scrollLeft=startLeft+dx*(max/Math.max(1,bw-tw));paint(src)}
  function up(){thumb.removeEventListener("pointermove",mv);thumb.removeEventListener("pointerup",up);thumb.removeEventListener("pointercancel",up)}
  thumb.addEventListener("pointermove",mv);thumb.addEventListener("pointerup",up);thumb.addEventListener("pointercancel",up);
 });
 bar.addEventListener("pointerdown",function(e){
  if(e.target===thumb)return;
  var r=bar.getBoundingClientRect(),tw=thumb.offsetWidth,max=src.scrollWidth-src.clientWidth;
  var ratio=(e.clientX-r.left-tw/2)/Math.max(1,r.width-tw);
  src.scrollLeft=Math.max(0,Math.min(max,ratio*max));paint(src);
 });
 paint(src);
}
function scan(){
 cleanup();
 document.querySelectorAll(SEL).forEach(function(el){
  if(el.closest(".tbl-hscroll-bar"))return;
  if(isWide(el))enhance(el);
 });
}
function schedule(){clearTimeout(timer);timer=setTimeout(scan,250)}
new MutationObserver(function(muts){
 for(var i=0;i<muts.length;i++){
  var t=muts[i].target;
  if(t&&t.nodeType===1&&t.classList&&t.classList.contains("tbl-hscroll-bar"))continue;
  schedule();return;
 }
}).observe(document.body,{childList:true,subtree:true});
window.addEventListener("resize",schedule);
setTimeout(scan,400);setTimeout(scan,1500);
window.__tblHscrollScan=scan;
})();
