/* split-gpt products 抽取: 原 modules/inventory/14-stock/part-02.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function refreshDishCosts(){
 S.dishes.forEach(function(d){
  var card=costCardOf(d);
  if(card.has)d.cost=costCardCalc(d,card).total})}
