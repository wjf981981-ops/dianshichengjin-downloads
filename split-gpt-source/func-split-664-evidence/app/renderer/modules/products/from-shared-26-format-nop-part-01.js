/* split-gpt products 抽取: 原 modules/shared/26-format-nop/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function dishSimpleDeductOn(d){
 if(!d)return false;
 if(d.simpleDeduct===true)return true;
 if(d.simpleDeduct===false)return false;
 return drinkCat(d)}
function drinkBindDishes(showAll){
 return (S.dishes||[]).filter(function(d){
  return showAll||drinkCat(d)||d.simpleDeduct===true||d.simpleInvId})}
