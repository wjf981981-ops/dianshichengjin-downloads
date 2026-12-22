/* split-gpt products 抽取: 原 modules/finance/11-reports-data/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function repDishAgg(bills){
 var m={};
 bills.forEach(function(b){(b.items||[]).forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId)
   ||S.dishes.filter(function(x){return x.name===i.name})[0];
  var key=i.name;
  if(!m[key])m[key]={name:key,cat:d?d.cat:"其他",
   station:d?(d.station||"未分档口"):"未分档口",
   combo:!!(d&&d.combo),weighed:!!(d&&d.weighed)||!!i.weight,
   temp:!d||String(i.dishId||"").indexOf("tmp")===0,
   qty:0,rev:0,cost:0,weight:0};
  var x=m[key];x.qty+=i.qty;x.rev+=i.price*i.qty;
  x.weight+=(i.weight||0)*i.qty;
  x.cost+=((d&&d.cost!=null)?d.cost:i.price*0.35)
   *(i.weight?i.weight*i.qty:i.qty)})});
 return Object.keys(m).map(function(k){return m[k]})}
