/* 点食成金补丁层 patch-04-patch-72205.js（原 index.html 72205 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 快餐第2-5批补丁层 FC2（2026-12-20 通宵副本）
   规格：快餐业态规格.md §2/§6 第2-5批
   原则：只包装（wrap）原函数、只在快餐业态生效；中餐/奶茶/咖啡/零售零改动。
   学头部快餐布局流程，不抄 logo/素材/文案。
   未接通如实标：KDS 硬件未接通（出餐状态由收银端维护）、真支付走现有结账通道。
   ============================================================ */
(function(){
"use strict";
if(window.__fc2)return;window.__fc2=1;
/* 主脚本是 text/plain 块、IDB 预载后异步执行：等主脚本就绪再包装，避免抢跑被覆盖 */
function fc2Boot(){

/* ---------- 基础 ---------- */
function fc2On(){try{return typeof isFastFoodMode==="function"&&isFastFoodMode()}catch(e){return false}}
function fc2Cfg(){
 if(!S.fastCfg||typeof S.fastCfg!=="object")S.fastCfg={};
 var c=S.fastCfg;
 if(!c.packMode)c.packMode="perItem";       /* perItem按菜packFee / perOrder每单 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(c.addOnOn==null)c.addOnOn=true;
 if(c.checkoutAddOn==null)c.checkoutAddOn=true;
 if(c.stationPrint==null)c.stationPrint=false;
 return c}
function fc2Type(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t}
function fc2StationOf(d){
 if(!d)return"厨房";
 if(d.station)return d.station;
 var m={"炸鸡小食":"炸区","加购小食":"炸区","主食":"主食区","披萨意面":"主食区",
  "人气套餐":"主食区","儿童餐":"主食区","饮料":"饮料区","甜品":"饮料区"};
 return m[d.cat]||"厨房"}
function fc2Label(num,type){
 return ((type==="外带"||type==="自取")?"外":"")+num}
function fc2R2(n){return Math.round((+n||0)*100)/100}

/* 取餐号每日重置（营业日 today() 跟随 bizDayCutoff）；跨日未取餐转异常清单不静默丢 */
function fc2EnsureDay(){
 if(!fc2On())return;
 var c=fc2Cfg(),td=today();
 if(S.fastOrderType==="打包")S.fastOrderType="外带";
 if(S.fastQueueDay&&S.fastQueueDay!==td){
  var pending=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0});
  if(pending.length){
   if(!Array.isArray(S.fastQueueAnomaly))S.fastQueueAnomaly=[];
   pending.forEach(function(q){S.fastQueueAnomaly.unshift(
    {day:S.fastQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.fastQueueAnomaly=S.fastQueueAnomaly.slice(0,200);
   log("取餐号跨日","未取餐 "+pending.length+" 单转异常清单，取餐号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=c.queueStart||1;
 }
 if(S.fastQueueDay!==td){S.fastQueueDay=td;save()}
 fc2SyncQueue()}
function fc2SyncQueue(){
 (S.queue||[]).forEach(function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=fc2Label(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function fc2Pending(){
 fc2SyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})}
function fc2StateText(s){
 return {making:"制作中",ready:"已出餐·可叫号",called:"已叫号",
  passed:"过号",done:"已取餐",void:"已退单"}[s]||s}

/* ---------- 第3批：打包费规则（堂食永不收；外带/自取按规则） ---------- */
function fc2PackFee(order){
 var c=fc2Cfg(),type=fc2Type();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return fc2R2(c.packFeePerOrder);
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return fc2R2(s)}

/* ---------- 第2批：加购推荐池 ---------- */
var _fc2StripClosed=false,_fc2CoShownCart=null;
function fc2AddOnPool(){
 if(!fc2Cfg().addOnOn)return[];
 var cart=S.fastCart||[];
 if(!cart.length)return[];
 var inCart={};cart.forEach(function(i){inCart[i.dishId]=1});
 var catsIn={};cart.forEach(function(i){
  var d=dishById(i.dishId);if(d)catsIn[d.cat]=1});
 var hasCombo=cart.some(function(i){return i.children&&i.children.length});
 var prio=[];
 if(!catsIn["饮料"])prio.push("饮料");
 if(hasCombo||!catsIn["加购小食"])prio.push("加购小食");
 ["炸鸡小食","甜品","饮料","加购小食"].forEach(function(c){
  if(prio.indexOf(c)<0)prio.push(c)});
 var pool=S.dishes.filter(function(d){
  return !d.soldout&&!d.combo&&!d.weighed&&!inCart[d.id]
   &&prio.indexOf(d.cat)>=0&&d.price>0});
 pool.sort(function(a,b){
  var pa=prio.indexOf(a.cat),pb=prio.indexOf(b.cat);
  return pa!==pb?pa-pb:a.price-b.price});
 return pool.slice(0,6)}
function fc2AddOnStripHtml(where){
 var pool=fc2AddOnPool();
 if(!pool.length)return"";
 return '<div class="fc2-addon" data-where="'+where+'">'
  +'<div class="row" style="align-items:center"><b>加购</b><span class="grow"></span>'
  +(where==="cart"?'<button class="mini" data-fc2-act="addon-close">收起</button>':"")
  +'</div><div class="fc2-addon-row">'
  +pool.map(function(d){
   return '<div class="fc2-addon-card"><div class="fc2-addon-name">'+esc(d.name)+'</div>'
    +'<div class="row" style="align-items:center"><span class="money">'+money(d.price)+'</span>'
    +'<span class="grow"></span>'
    +'<button class="btn pri fc2-plus" data-fc2-act="addon-add" data-id="'+d.id
    +'" data-where="'+where+'" aria-label="加购 '+esc(d.name)+'">＋</button></div></div>'
  }).join("")+'</div></div>'}
function fc2AddOnAdd(dishId,where){
 var d=dishById(dishId);if(!d||d.soldout)return;
 addToOrder(S.fastCart,d,1,"加购",0,null,null);
 var it=S.fastCart.filter(function(i){
  return i.dishId===d.id&&i.note==="加购"&&i.status==="new"})[0];
 if(it)it.addOn=true;
 if(!S.fastAddOnStats)S.fastAddOnStats={added:0,amt:0};
 S.fastAddOnStats.added++;S.fastAddOnStats.amt=fc2R2(S.fastAddOnStats.amt+d.price);
 save();
 if(where==="checkout"&&typeof co!=="undefined"&&co){
  var head=document.getElementById("co-sub-head");
  if(head)head.textContent=money(orderTotal(coItems()));
  var strip=document.querySelector('#modalBox .fc2-addon[data-where="checkout"]');
  if(strip){var html=fc2AddOnStripHtml("checkout");
   if(html)strip.outerHTML=html;else strip.remove()}
  if(typeof coRecalc==="function")coRecalc();
  toast(d.name+" 已加购，合计 "+money(orderTotal(S.fastCart)));
 }else if(where==="combo"){
  fc2ComboRender();toast(d.name+" 已加购");
 }else{render();toast(d.name+" 已加购，合计 "+money(orderTotal(S.fastCart)))}}

