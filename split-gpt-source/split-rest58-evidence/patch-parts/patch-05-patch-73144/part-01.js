/* 点食成金补丁层 patch-05-patch-73144.js（原 index.html 73144 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 奶茶业态补丁层 MT（2026-12-20 通宵副本）
   原则：只包装（wrap）原函数 + render 后装饰，只在奶茶业态生效；
   中餐/快餐/咖啡/零售零改动；隔离只藏入口不删数据。
   学头部奶茶（蜜雪冰城类）布局流程：左分类/中饮品/右订单、
   点饮品一屏选杯型温度糖度加料、叫号取餐；不抄 logo/素材/品名。
   未接通如实标：KDS/制茶屏硬件未接通（出餐状态收银端维护）、
   真支付走现有结账通道、取餐屏为同机全屏页。
   ============================================================ */
(function(){
"use strict";
if(window.__mt)return;window.__mt=1;
/* 主脚本 text/plain 块 IDB 预载后异步执行：等就绪再包装（同快餐 FC2） */
function mtBoot(){

/* ---------- 基础 ---------- */
function mtOn(){try{return typeof bizModeName==="function"&&bizModeName()==="奶茶"}catch(e){return false}}
function mtR2(n){return Math.round((+n||0)*100)/100}
var MT_ADDONS_DEF=[["珍珠",3],["椰果",3],["布丁",3],["奶盖",4],["芋圆",3],["红豆",3]];
function mtCfg(){
 if(!S.milkCfg||typeof S.milkCfg!=="object")S.milkCfg={};
 var c=S.milkCfg;
 if(!c.packMode)c.packMode="perCupDish"; /* perCupDish按饮品packFee / perOrder每单 / perCup每杯 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.packFeePerCup==null)c.packFeePerCup=0.5;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(!Array.isArray(c.addons)||!c.addons.length)
  c.addons=MT_ADDONS_DEF.map(function(a){return{name:a[0],delta:a[1],soldout:false}});
 if(!c.defaults)c.defaults={cup:"中杯",temp:"少冰",sugar:"五分糖"};
 return c}
function mtType(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t}
function mtLabel(num,type){return ((type==="外带"||type==="自取")?"外":"")+num}
function mtCups(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+(i.qty||0)},0)}
function mtPackFee(order){
 var c=mtCfg(),type=mtType();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return mtR2(c.packFeePerOrder);
 if(c.packMode==="perCup")return mtR2(c.packFeePerCup*mtCups(order));
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return mtR2(s)}

/* ---------- 隔离：他业态入口只藏不删 ---------- */
var MT_HIDE_VIEWS=["biz","reserve","call","bakery"];
var MT_HIDE_RE=/桌台|桌码|等位|预订|烘焙|换货|咖啡|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁/;
var MT_COFFEE_CATS=["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"];
var MT_OTHER_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料"].concat(MT_COFFEE_CATS);
function mtCatHidden(cat){
 if(MT_COFFEE_CATS.indexOf(cat)>=0)return true;      /* 咖啡与奶茶严格分开 */
 if(S.milkSeeded&&MT_OTHER_CATS.indexOf(cat)>=0)return true;
 return false}
function mtHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-mt-hidden","1")}}
function mtIsolate(){
 if(!mtOn())return;
 /* 误入他业态页（桌台/预订/等位/烘焙）直接回点单 */
 if(MT_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return}
 /* 顶栏 + 首页磁贴 + 页内 go 入口 */
 document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(MT_HIDE_VIEWS.indexOf(v)>=0)mtHideEl(b)});
 document.querySelectorAll("button,a").forEach(function(b){
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|预订|烘焙|桌台|换货)/.test(t))mtHideEl(b)});
 /* 店面设置：藏桌台/区域/市别/茶位/开台等卡片与左侧索引（数据不删） */
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(MT_HIDE_RE.test(head))mtHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&MT_HIDE_RE.test(t)&&!/饮品|会员|店名|日结|结账|临时|经营|证件/.test(t))
    mtHideEl(b)})}
}
/* 搜索隔离：过滤他业态/咖啡条目 */
var _globalSearchIndex=window.globalSearchIndex;
if(typeof _globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=_globalSearchIndex.apply(this,arguments);
  if(!mtOn())return idx;
  return idx.filter(function(x){
   if(MT_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   if(MT_HIDE_RE.test((x.name||"")+" "+(x.sub||"")))return false;
   return true})};

/* ---------- 取餐号每日重置 + 出餐状态机 ---------- */
function mtEnsureDay(){
 if(!mtOn())return;
 var c=mtCfg(),td=today();
 if(S.fastOrderType==="打包")S.fastOrderType="外带";
 if(S.milkQueueDay&&S.milkQueueDay!==td){
  var pending=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0});
  if(pending.length){
   if(!Array.isArray(S.milkQueueAnomaly))S.milkQueueAnomaly=[];
   pending.forEach(function(q){S.milkQueueAnomaly.unshift(
    {day:S.milkQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.milkQueueAnomaly=S.milkQueueAnomaly.slice(0,200);
   log("取餐号跨日","奶茶未取餐 "+pending.length+" 单转异常清单，取餐号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=c.queueStart||1;
 }
 if(S.milkQueueDay!==td){S.milkQueueDay=td;save()}
 mtSyncQueue()}
function mtSyncQueue(){
 (S.queue||[]).forEach(function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=mtLabel(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function mtPending(){mtSyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})}
function mtStateText(s){return {making:"制作中",ready:"已出餐·可叫号",
 called:"已叫号",passed:"过号",done:"已取餐",void:"已退单"}[s]||s}

