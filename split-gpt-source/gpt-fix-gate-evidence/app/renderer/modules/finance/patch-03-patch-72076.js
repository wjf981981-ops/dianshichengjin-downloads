/* 点食成金补丁层 patch-03-patch-72076.js（原 index.html 72076 行，须在主脚本后按序加载） */
/* 全系统检查修复层：KPI金额溢出缩字不断行；空类头隐藏；附加重复子项去重 */
function __fsc103721(__fsL103715){
if(__fsL103715.b.style.display==="none")return {__r:1,v:undefined};
__fsL103715.full=(__fsL103715.b.getAttribute("data-full")||(__fsL103715.b.textContent||"").trim());
__fsL103715.cat=(__fsL103715.__up.MOVE[__fsL103715.full]);
if(!__fsL103715.cat)return {__r:1,v:undefined};
__fsL103715.box=(__fsL103715.__up.rail.querySelector('[data-fold-subs="'+__fsL103715.cat+'"]'));
if(!__fsL103715.box){__fsL103715.heads=(__fsL103715.__up.rail.querySelectorAll(".cat-btn,.fold-cat-btn"));
    for(__fsL103715.i=(0);__fsL103715.i<__fsL103715.heads.length;__fsL103715.i++){
     __fsL103715.ht=((__fsL103715.heads[__fsL103715.i].getAttribute("data-full")||__fsL103715.heads[__fsL103715.i].textContent||"")
      .replace(/[▾▸]/g,"").trim());
     if(__fsL103715.ht===__fsL103715.cat&&__fsL103715.heads[__fsL103715.i].nextElementSibling
      &&__fsL103715.heads[__fsL103715.i].nextElementSibling.classList.contains("cat-subs"))
      __fsL103715.box=__fsL103715.heads[__fsL103715.i].nextElementSibling}}
}
function __fsc103722(__fsL103715){
if(__fsL103715.box&&!__fsL103715.box.contains(__fsL103715.b))__fsL103715.box.appendChild(__fsL103715.b)
}
function __fsd103720(Lup,__this,__args,b){var __fsL103715={__up:Lup,__this:__this,__args:__args};__fsL103715.b=b;var __hs=[__fsc103721,__fsc103722];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103715);if(__o&&__o.__r)return __o.v}}
function __fsp103719(__fsL103715){return (function (b){return __fsd103720(__fsL103715,this,arguments,b)})}
function __fsc103723(__fsL103715){
__fsL103715.rail.querySelectorAll(".fold-cat-btn,.cat-btn").forEach(function(b){
   var cat=b.getAttribute("data-fold-cat")||"";
   if(!cat)return;
   var box=__fsL103715.rail.querySelector('[data-fold-subs="'+cat+'"]');
   var subs=box?box.querySelectorAll("button").length:0;
   var label=(b.textContent||"").replace(/[▾▸]/g,"").trim();
   if(subs===0&&label===cat){b.style.display="none";if(box)box.style.display="none"}});
__fsL103715.categorized=({});
__fsL103715.rail.querySelectorAll(".cat-sub").forEach(function(b){
   if(b.closest("[data-nop-box]"))return;
   var full=b.getAttribute("data-full")||(b.textContent||"").trim();
   __fsL103715.categorized[full]=1});
__fsL103715.rail.querySelectorAll("[data-nop-box] .cat-sub").forEach(function(b){
   var full=b.getAttribute("data-full")||(b.textContent||"").trim();
   if(__fsL103715.categorized[full])b.style.display="none"});
__fsL103715.MOVE=({"缴款":"资金往来","账龄·负债":"资金往来","账龄负债":"资金往来",
   "财务凭证导出":"资金往来","成本三条线":"成本分析",
   "推广员裂变":"推广触达","暗号口令":"活动管理","营销方案":"活动管理",
   "购物卡·礼品包":"等级权益","购物卡":"等级权益","储值方案推荐":"日常办理",
   "茶位·调料·时价·自助餐":"营业规则","茶位":"营业规则","证件到期":"营业规则",
   "业态一键模式":"营业规则","区域可售·做法沽清":"菜品设置","区域可售":"菜品设置",
   "固价菜":"菜品设置","套餐子品更换":"菜品设置","品项推锁":"菜品设置",
   "开台必点·餐标":"点餐设置","开台必点":"点餐设置",
   "质检·食品安全":"库存管理","质检":"库存管理","冷柜·腌制台账":"库存管理",
   "冷柜":"库存管理","备货备餐":"库存管理","生鲜分级·溯源":"库存管理",
   "生鲜分级":"库存管理","碰一碰·牌号":"收银设备","碰一碰":"收银设备",
   "电子价签":"收银设备","原因字典":"系统维护","零头处理":"支付设置",
   "数据库":"数据安全","巡店":"门店管理","督导整改":"门店管理",
   "选址测算":"门店管理","多商户美食城":"门店管理",
   "评价统一回复":"客服入口","客诉处理":"客诉处理"});
void((__fsL103715.rail.querySelectorAll("[data-nop-box] .cat-sub")).forEach(__fsp103719(__fsL103715)));
}
function __fsc103724(__fsL103715){
document.querySelectorAll("#view .cat-sub[data-fold-rail]").forEach(function(b){
   var k=b.getAttribute("data-fold-rail")||"",want="";
   if(k.indexOf("||dlPlat-self|")>=0)want="自营外卖概览";
   else if(k.indexOf("||dlSelf|")>=0)want="自营外卖设置";
   if(!want)return;
   var lab=b.querySelector(".rail-label");
   if(lab){if(lab.textContent!==want)lab.textContent=want}
   else if(b.textContent.trim()!==want)b.textContent=want});
}
function __fsc103725(__fsL103715){
__fsL103715.rail.querySelectorAll(".cat-subs,.fold-cat-subs").forEach(function(box){
   var seen={};
   box.querySelectorAll(":scope > button").forEach(function(b){
    var key=(b.getAttribute("data-full")||b.textContent.trim())+"|"
     +(b.getAttribute("data-act")||"")+"|"+(b.getAttribute("data-v")||"")
     +"|"+(b.getAttribute("data-nop-page")||"")
     +"|"+(b.getAttribute("data-fold-rail")||"");
    if(seen[key])b.style.display="none";else seen[key]=1})})
}
function __fsd103718(Lup,__this,__args,rail){var __fsL103715={__up:Lup,__this:__this,__args:__args};__fsL103715.rail=rail;var __hs=[__fsc103723,__fsc103724,__fsc103725];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103715);if(__o&&__o.__r)return __o.v}}
function __fsp103717(__fsL103715){return (function (rail){return __fsd103718(__fsL103715,this,arguments,rail)})}
function __fsc103726(__fsL103715){
void((document.querySelectorAll(".fold-rail,.cat-rail,.res-menu-tabs")).forEach(__fsp103717(__fsL103715)));
try{if(window._railAnchor&&Date.now()<window._railAnchor.until
   &&typeof railAnchorRefix==="function")
   requestAnimationFrame(railAnchorRefix)}catch(_e){}
}
function __fsd103716(Lup,__this,__args){var __fsL103715={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc103726];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103715);if(__o&&__o.__r)return __o.v}}
function __fsc103727(__fsL103715){
__fsL103715.fitKpi=function fitKpi(){
 document.querySelectorAll(".kpi .v,.hero-stats .v,.info-grid .v,.kpi b").forEach(function(el){
  if(!el.getClientRects().length)return;
  if(!el.dataset.fitBase)el.dataset.fitBase=parseFloat(getComputedStyle(el).fontSize)||16;
  var base=parseFloat(el.dataset.fitBase),size=base;
  if(el.style.fontSize!==size+"px")el.style.fontSize=size+"px";
  var guard=0;
  while(el.scrollWidth>el.clientWidth+1&&size>11&&guard++<24){
   size-=1;if(el.style.fontSize!==size+"px")el.style.fontSize=size+"px"}})};
__fsL103715.railFix=function railFix(){return __fsd103716(__fsL103715,this,arguments)};
__fsL103715.queue=function queue(){clearTimeout(__fsL103715.t);__fsL103715.t=setTimeout(function(){
 try{__fsL103715.fitKpi()}catch(e){} try{__fsL103715.railFix()}catch(e){}},180)};
}
function __fsc103728(__fsL103715){
__fsL103715.t=(null);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",__fsL103715.queue);
else __fsL103715.queue();
try{new MutationObserver(__fsL103715.queue).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
window.__dscjFixFit=__fsL103715.fitKpi;
window.__dscjRailFix=__fsL103715.railFix;
}
(function (){var __fsL103715={__this:this,__args:arguments};var __hs=[__fsc103727,__fsc103728];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103715);if(__o&&__o.__r)return __o.v}})();
