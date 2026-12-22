/* split-gpt products 抽取: 原 modules/members/13-members/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function mpDishPrice(d,m){var g=mpGroupOf(m);if(g&&g.rate>0&&g.rate<10&&(!Array.isArray(g.dishIds)||g.dishIds.indexOf(d.id)>=0))return Math.round(d.price*g.rate*10)/100;return d.member}
function mpgDishFilter(){var q=((document.getElementById("mpg-search")||{}).value||"").trim();
 document.querySelectorAll("#mpg-dish-list label[data-mpg-name]").forEach(function(l){
  l.style.display=(!q||l.getAttribute("data-mpg-name").indexOf(q)>=0)?"flex":"none"})}
