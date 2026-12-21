/* 点食成金补丁层 patch-03-patch-72076.js（原 index.html 72076 行，须在主脚本后按序加载） */
/* 全系统检查修复层：KPI金额溢出缩字不断行；空类头隐藏；附加重复子项去重 */
(function(){
function fitKpi(){
 document.querySelectorAll(".kpi .v,.hero-stats .v,.info-grid .v,.kpi b").forEach(function(el){
  if(!el.getClientRects().length)return;
  if(!el.dataset.fitBase)el.dataset.fitBase=parseFloat(getComputedStyle(el).fontSize)||16;
  var base=parseFloat(el.dataset.fitBase),size=base;
  if(el.style.fontSize!==size+"px")el.style.fontSize=size+"px";
  var guard=0;
  while(el.scrollWidth>el.clientWidth+1&&size>11&&guard++<24){
   size-=1;if(el.style.fontSize!==size+"px")el.style.fontSize=size+"px"}})}
function railFix(){
 document.querySelectorAll(".fold-rail,.cat-rail,.res-menu-tabs").forEach(function(rail){
  /* 0子项空类头隐藏（类头即入口的单项合并保留：标签与类名不同） */
  rail.querySelectorAll(".fold-cat-btn,.cat-btn").forEach(function(b){
   var cat=b.getAttribute("data-fold-cat")||"";
   if(!cat)return;
   var box=rail.querySelector('[data-fold-subs="'+cat+'"]');
   var subs=box?box.querySelectorAll("button").length:0;
   var label=(b.textContent||"").replace(/[▾▸]/g,"").trim();
   if(subs===0&&label===cat){b.style.display="none";if(box)box.style.display="none"}});
  /* 附加盒子项与已归类子项同名重复：藏附加那份 */
  var categorized={};
  rail.querySelectorAll(".cat-sub").forEach(function(b){
   if(b.closest("[data-nop-box]"))return;
   var full=b.getAttribute("data-full")||(b.textContent||"").trim();
   categorized[full]=1});
  rail.querySelectorAll("[data-nop-box] .cat-sub").forEach(function(b){
   var full=b.getAttribute("data-full")||(b.textContent||"").trim();
   if(categorized[full])b.style.display="none"});
  /* 附加子项按用途移入对应分类盒（能归的归，不能归的保留短标签） */
  var MOVE={"缴款":"资金往来","账龄·负债":"资金往来","账龄负债":"资金往来",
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
   "评价统一回复":"客服入口","客诉处理":"客诉处理"};
  rail.querySelectorAll("[data-nop-box] .cat-sub").forEach(function(b){
   if(b.style.display==="none")return;
   var full=b.getAttribute("data-full")||(b.textContent||"").trim();
   var cat=MOVE[full];if(!cat)return;
   var box=rail.querySelector('[data-fold-subs="'+cat+'"]');
   if(!box){var heads=rail.querySelectorAll(".cat-btn,.fold-cat-btn");
    for(var i=0;i<heads.length;i++){
     var ht=(heads[i].getAttribute("data-full")||heads[i].textContent||"")
      .replace(/[▾▸]/g,"").trim();
     if(ht===cat&&heads[i].nextElementSibling
      &&heads[i].nextElementSibling.classList.contains("cat-subs"))
      box=heads[i].nextElementSibling}}
   if(box&&!box.contains(b))box.appendChild(b)});
  /* 同名不同卡按卡id区分（自营外卖概览/设置） */
  document.querySelectorAll("#view .cat-sub[data-fold-rail]").forEach(function(b){
   var k=b.getAttribute("data-fold-rail")||"",want="";
   if(k.indexOf("||dlPlat-self|")>=0)want="自营外卖概览";
   else if(k.indexOf("||dlSelf|")>=0)want="自营外卖设置";
   if(!want)return;
   var lab=b.querySelector(".rail-label");
   if(lab){if(lab.textContent!==want)lab.textContent=want}
   else if(b.textContent.trim()!==want)b.textContent=want});
  /* 同一子项盒内完全重复（同名同动作同值）只留首个 */
  rail.querySelectorAll(".cat-subs,.fold-cat-subs").forEach(function(box){
   var seen={};
   box.querySelectorAll(":scope > button").forEach(function(b){
    var key=(b.getAttribute("data-full")||b.textContent.trim())+"|"
     +(b.getAttribute("data-act")||"")+"|"+(b.getAttribute("data-v")||"")
     +"|"+(b.getAttribute("data-nop-page")||"")
     +"|"+(b.getAttribute("data-fold-rail")||"");
    if(seen[key])b.style.display="none";else seen[key]=1})})});
  try{if(window._railAnchor&&Date.now()<window._railAnchor.until
   &&typeof railAnchorRefix==="function")
   requestAnimationFrame(railAnchorRefix)}catch(_e){}}
var t=null;
function queue(){clearTimeout(t);t=setTimeout(function(){
 try{fitKpi()}catch(e){} try{railFix()}catch(e){}},180)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",queue);
else queue();
try{new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
window.__dscjFixFit=fitKpi;window.__dscjRailFix=railFix;
})();
