/* 点食成金补丁层 patch-17-dscj-cart-sel-js.js（原 index.html 79844 行，须在主脚本后按序加载） */
(function(){
 /* 重渲染后全选框半选状态（indeterminate 只能 JS 设） */
 new MutationObserver(function(){
  var all=document.getElementById("cartSelAll");
  if(all&&all.getAttribute("data-partial")==="1"&&!all.indeterminate)all.indeterminate=true;
 }).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
})();
