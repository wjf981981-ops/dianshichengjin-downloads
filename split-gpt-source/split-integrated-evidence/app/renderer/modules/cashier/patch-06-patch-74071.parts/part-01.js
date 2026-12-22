/* 点食成金补丁层 patch-06-patch-74071.js（原 index.html 74071 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 咖啡业态补丁层 CF（2026-12-20 通宵副本，基线 1.0.76）
   原则：只包装（wrap）原函数 + render 后装饰，只在咖啡业态生效；
   中餐/快餐/奶茶/零售零改动（与基线内 FC2/MT 补丁并存，各管各业态）；
   隔离只藏入口不删数据，咖啡与奶茶严格分开。
   学瑞幸/星巴克布局流程：左分类/中饮品/右订单、点饮品一屏选
   杯型温度糖度浓度奶类加料、堂食/外带/自取、预约取咖、叫号取咖、
   杯贴标签；不抄 logo/素材/品牌品名，种子均为通用名。
   未接通如实标：KDS/吧台屏硬件未接通（出杯状态收银端维护）、
   杯贴为预览（标签打印机未接通）、真支付走现有结账通道、
   取咖屏为同机全屏页。
   ============================================================ */
(function(){
"use strict";
if(window.__cf)return;window.__cf=1;
/* 主脚本 text/plain 块 IDB 预载后异步执行：等就绪再包装（同快餐 FC2） */
function cfBoot(){

/* ---------- 基础 ---------- */
function cfOn(){try{return typeof bizModeName==="function"&&bizModeName()==="咖啡"}catch(e){return false}}
function cfR2(n){return Math.round((+n||0)*100)/100}
var CF_ADDONS_DEF=[["奶油",3],["焦糖糖浆",2],["香草糖浆",2],["榛果糖浆",2]];
function cfCfg(){
 if(!S.coffeeCfg||typeof S.coffeeCfg!=="object")S.coffeeCfg={};
 var c=S.coffeeCfg;
 if(!c.packMode)c.packMode="perCupDish"; /* perCupDish按饮品packFee / perOrder每单 / perCup每杯 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.packFeePerCup==null)c.packFeePerCup=0.5;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(!Array.isArray(c.addons)||!c.addons.length)
  c.addons=CF_ADDONS_DEF.map(function(a){return{name:a[0],delta:a[1],soldout:false}});
 if(!c.defaults)c.defaults={cup:"中杯",temp:"热",sugar:"无糖",strength:"标准浓度",milk:"牛奶"};
 return c}
function cfType(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t}
function cfLabel(num,type){return ((type==="外带"||type==="自取")?"外":"")+num}
function cfPickupMin(){return +S.coffeePickupMin||0}
function cfPickupAt(){var m=cfPickupMin();return m?Date.now()+m*60000:0}
function cfTimeLabel(ts){if(!ts)return"";var d=new Date(ts);
 return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
function cfCups(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+(i.qty||0)},0)}
function cfPackFee(order){
 var c=cfCfg(),type=cfType();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return cfR2(c.packFeePerOrder);
 if(c.packMode==="perCup")return cfR2(c.packFeePerCup*cfCups(order));
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return cfR2(s)}

/* ---------- 隔离：他业态入口只藏不删 ---------- */
var CF_HIDE_VIEWS=["biz","reserve","call","bakery"];
var CF_HIDE_RE=/桌台|桌码|等位|预订|烘焙|换货|奶茶|珍珠|椰果|布丁|芋圆|奶盖|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁/;
var CF_CATS=["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"];
var CF_DRINK_CATS=["经典咖啡","奶咖","特调咖啡","非咖啡"];
var CF_MILK_CATS=["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃"];
var CF_OTHER_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料"].concat(CF_MILK_CATS);
function cfCatHidden(cat){
 if(CF_MILK_CATS.indexOf(cat)>=0)return true;       /* 咖啡与奶茶严格分开 */
 if(S.coffeeSeeded&&CF_OTHER_CATS.indexOf(cat)>=0)return true;
 return false}
function cfHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-cf-hidden","1")}}
function cfIsolate(){
 if(!cfOn())return;
 /* 误入他业态页（桌台/预订/等位/烘焙）直接回点单 */
 if(CF_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return}
 /* 顶栏 + 首页磁贴 + 页内 go 入口 */
 document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(CF_HIDE_VIEWS.indexOf(v)>=0)cfHideEl(b)});
 document.querySelectorAll("button,a").forEach(function(b){
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|预订|烘焙|桌台|换货)/.test(t))cfHideEl(b)});
 /* 店面设置：藏桌台/区域/市别/茶位/开台等卡片与左侧索引（数据不删） */
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(CF_HIDE_RE.test(head))cfHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&CF_HIDE_RE.test(t)&&!/饮品|会员|店名|日结|结账|临时|经营|证件/.test(t))
    cfHideEl(b)})}
}
/* 搜索隔离：过滤他业态/咖啡条目 */
var _globalSearchIndex=window.globalSearchIndex;
if(typeof _globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=_globalSearchIndex.apply(this,arguments);
  if(!cfOn())return idx;
  return idx.filter(function(x){
   if(CF_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   if(CF_HIDE_RE.test((x.name||"")+" "+(x.sub||"")))return false;
   return true})};

/* ---------- 取咖号每日重置 + 出杯状态机 ---------- */
function cfEnsureDay(){
 if(!cfOn())return;
 var c=cfCfg(),td=today();
 if(S.fastOrderType==="打包")S.fastOrderType="外带";
 if(S.coffeeQueueDay&&S.coffeeQueueDay!==td){
  var pending=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0});
  if(pending.length){
   if(!Array.isArray(S.coffeeQueueAnomaly))S.coffeeQueueAnomaly=[];
   pending.forEach(function(q){S.coffeeQueueAnomaly.unshift(
    {day:S.coffeeQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.coffeeQueueAnomaly=S.coffeeQueueAnomaly.slice(0,200);
   log("取咖号跨日","咖啡未取咖 "+pending.length+" 单转异常清单，取咖号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=c.queueStart||1;
 }
 if(S.coffeeQueueDay!==td){S.coffeeQueueDay=td;save()}
 cfSyncQueue()}
function cfSyncQueue(){
 (S.queue||[]).forEach(function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=cfLabel(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function cfPending(){cfSyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})}
function cfStateText(s){return {making:"制作中",ready:"已出杯·可叫号",
 called:"已叫号",passed:"过号",done:"已取咖",void:"已退单"}[s]||s}

