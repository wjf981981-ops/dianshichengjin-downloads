/* split-gpt products 抽取: 原 modules/shared/03-topbar-search/part-02.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function __fsc105255(__fsL105254){
__fsL105254.out=([]);
$$(".tabs,.cx-tabs,.ticket-tabs,.assist-tabs,.mem-jump,.grp-entries,.top-hint-nav").forEach(function(c){
  if(c.closest("#mask .calc-box,.tile-tools"))return;
  if(c.closest("#top")&&!c.classList.contains("top-hint-nav"))return;
  /* 日期范围/筛选条不是菜单,不加排序开关(报表营业汇总等) */
  var _fb=c.querySelector(":scope > button");
  if(_fb&&(/^(今日|今天|昨日|本周|近7天|本月|近30天|本年|全部)$/.test((_fb.textContent||"").trim())
   ||/range|date/.test(_fb.getAttribute("data-act")||"")))return;
  if(c.querySelector(":scope > button"))__fsL105254.out.push(c)});
}
function __fsc105256(__fsL105254){
$$(".row").forEach(function(r){
  if(r.closest("#top,.card .row")&&!r.closest("#view"))return;
  var btns=Array.prototype.filter.call(r.children,function(x){return x.tagName==="BUTTON"});
  if(btns.length<3||btns.length!==r.children.length)return;
  var ok=btns.every(function(b){
   var a=b.getAttribute("data-act")||"";
   return /(^go$|jump|tab|menu|filter|range|status|kind|area|mode|view)/.test(a)
    &&!menuPureOp(b)});
  if(ok&&__fsL105254.out.indexOf(r)<0)__fsL105254.out.push(r)});
return {__r:1,v:(__fsL105254.out)};
}
function menuPoolEls(){var __fsL105254={__this:this,__args:arguments};var __hs=[__fsc105255,__fsc105256];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105254);if(__o&&__o.__r)return __o.v}}
function menuPoolItems(c){
 return Array.prototype.filter.call(c.children,function(x){
  return x.tagName==="BUTTON"&&!menuPureOp(x)
   &&!x.classList.contains("jig-resize")
   &&!x.classList.contains("menu-sort-toggle")
   &&!x.classList.contains("menu-restore-plus")})}
function menuPoolKey(c){
 var named=c.getAttribute("data-menu-pool");if(named)return named;
 var card=c.closest(".card[id],section[id],div[id]");
 var first=c.querySelector(":scope > button");
 return view+"|"+(card&&card.id?card.id:"")+"|"
  +((first&&first.getAttribute("data-act"))||"")+"|"
  +((c.className||"").split(" ")[0])}
