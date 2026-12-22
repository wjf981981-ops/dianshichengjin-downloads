/* 点食成金补丁层 patch-16-dscj-small-screen-sweep-js.js（原 index.html 79771 行，须在主脚本后按序加载） */
(function(){
 /* fixed左栏横向/纵向跟随#view实测位置（同报表修复）：布局移位/滚动条出现时左栏不钉原地盖主区；只在变化时写 */
 setInterval(function(){try{
  var de=document.documentElement,v=document.getElementById("view");if(!v)return;
  var fs=parseFloat(getComputedStyle(de).getPropertyValue("--font-scale"))||1;
  var r=v.getBoundingClientRect(),cs=getComputedStyle(v);
  var left=(r.left+(parseFloat(cs.paddingLeft)||0))/fs;
  var top=(r.top+(parseFloat(cs.paddingTop)||0))/fs;
  var cl=parseFloat(de.style.getPropertyValue("--railLeft"))||0;
  var ct=parseFloat(de.style.getPropertyValue("--railTop"))||0;
  if(Math.abs(cl-left)>0.5)de.style.setProperty("--railLeft",left+"px");
  if(Math.abs(ct-top)>0.5)de.style.setProperty("--railTop",top+"px");
 }catch(e){}},300);
})();
