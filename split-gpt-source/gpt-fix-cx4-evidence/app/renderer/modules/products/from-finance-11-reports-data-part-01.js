/* split-gpt products 抽取: 原 modules/finance/11-reports-data/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function __fsp4541(L){return (L.b.items||[])}
function __fsp4542(L){return (function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId)
   ||S.dishes.filter(function(x){return x.name===i.name})[0];
  var key=i.name;
  if(!L.__up.m[key])L.__up.m[key]={name:key,cat:d?d.cat:"其他",
   station:d?(d.station||"未分档口"):"未分档口",
   combo:!!(d&&d.combo),weighed:!!(d&&d.weighed)||!!i.weight,
   temp:!d||String(i.dishId||"").indexOf("tmp")===0,
   qty:0,rev:0,cost:0,weight:0};
  var x=L.__up.m[key];x.qty+=i.qty;x.rev+=i.price*i.qty;
  x.weight+=(i.weight||0)*i.qty;
  x.cost+=((d&&d.cost!=null)?d.cost:i.price*0.35)
   *(i.weight?i.weight*i.qty:i.qty)})}
function __fsc4543(L){
void(__fsp4541(L).forEach(__fsp4542(L)));
}
function __fsd4540(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc4543];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4539(L){return (function (b){return __fsd4540(L,this,arguments,b)})}
function __fsc4544(L){
L.m=({});
void((L.bills).forEach(__fsp4539(L)));
return {__r:1,v:(Object.keys(L.m).map(function(k){return L.m[k]}))}
}
function repDishAgg(bills){var L={__this:this,__args:arguments};L.bills=bills;var __hs=[__fsc4544];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
