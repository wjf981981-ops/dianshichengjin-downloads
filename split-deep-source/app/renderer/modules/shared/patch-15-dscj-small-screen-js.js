/* 点食成金补丁层 patch-15-dscj-small-screen-js.js（原 index.html 79725 行，须在主脚本后按序加载） */
(function(){
 /* fixed左栏横向跟随卡片：小屏横滚/布局移位时左栏不再钉在原地盖住表格 */
 setInterval(function(){try{
  var de=document.documentElement;
  if(!de.classList.contains("rep-rail-fixed"))return;
  var card=document.querySelector('#view .card[id^="repSec-"]');
  var rail=card&&card.querySelector('.mod-layout>.cat-rail');
  if(!card||!rail)return;
  var fs=parseFloat(getComputedStyle(de).getPropertyValue("--font-scale"))||1;
  var pad=parseFloat(getComputedStyle(card).paddingLeft)||0;
  var left=(card.getBoundingClientRect().left/fs)+pad;
  var cur=parseFloat(de.style.getPropertyValue("--repRailLeft"))||0;if(Math.abs(cur-left)>0.5)de.style.setProperty("--repRailLeft",left+"px");
 }catch(e){}},300);
})();
