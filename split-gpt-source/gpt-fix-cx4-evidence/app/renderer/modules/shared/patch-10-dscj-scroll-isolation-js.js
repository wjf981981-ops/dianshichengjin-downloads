/* 点食成金补丁层 patch-10-dscj-scroll-isolation-js.js（原 index.html 78225 行，须在主脚本后按序加载） */
(function(){
 /* 实测报表左栏自然位置写入变量再钉住；窗口/字号变了重新实测 */
 var key="",pending=false;
 setInterval(function(){try{
  var rail=document.querySelector('#view .card[id^="repSec-"] .mod-layout>.cat-rail');
  if(!rail||!rail.getClientRects().length)return;
  var de=document.documentElement;
  var fs=parseFloat(getComputedStyle(de).getPropertyValue("--font-scale"))||1;
  var k=innerWidth+"x"+innerHeight+"|"+fs;
  if(k!==key){key=k;pending=true;de.classList.remove("rep-rail-fixed");return}
  if(pending||!de.classList.contains("rep-rail-fixed")){
   var view=document.getElementById("view");
   var r=rail.getBoundingClientRect();
   var natTop=r.top+(view?view.scrollTop*fs:0);
   de.style.setProperty("--repRailTop",(natTop/fs)+"px");
   de.style.setProperty("--repRailLeft",(r.left/fs)+"px");
   de.classList.add("rep-rail-fixed");pending=false}
 }catch(e){}},400);
})();
