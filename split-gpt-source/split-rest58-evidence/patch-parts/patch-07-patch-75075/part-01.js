/* 点食成金补丁层 patch-07-patch-75075.js（原 index.html 75075 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 零售业态补丁层 RT（2026-12-20 通宵副本）
   基线：~/workspace/.dscj-build/app/index.html 当前源码
   （任务写 1.0.76，落笔时源码已升 1.0.77，见报告）。
   原则：纯追加 script，只包装原函数 + render 后装饰，
   只在零售业态（bizModeName()==="零售"）生效；中餐/快餐/
   奶茶/咖啡零改动（与基线内 FC2/MT/CF 补丁并存，各管各业态）。
   隔离只藏入口不删数据。学便利店布局流程：左分类/中商品网格/
   右收银单、扫码入单、购物袋/会员/促销、挂单、退货换货直达、
   交班汇总；不抄任何品牌 logo/素材/品名，种子均为通用名。
   未接通如实标：扫码枪硬件未接通（键盘楔入/手动输条码回车）、
   电子秤未接通（手动输重/称重条码解析）、真支付走现有结账通道。
   ============================================================ */
(function(){
"use strict";
if(window.__rt)return;window.__rt=1;
/* 主脚本 text/plain 块 IDB 预载后异步执行：等就绪再包装（同 FC2/MT/CF） */
function rtBoot(){

/* ---------- 基础 ---------- */
function rtOn(){try{return typeof bizModeName==="function"&&bizModeName()==="零售"}catch(e){return false}}
function rtR2(n){return Math.round((+n||0)*100)/100}
function rtCfg(){
 if(!S.retailCfg||typeof S.retailCfg!=="object")S.retailCfg={};
 var c=S.retailCfg;
 if(c.bagSmall==null)c.bagSmall=0.3;
 if(c.bagMid==null)c.bagMid=0.5;
 if(c.bagLarge==null)c.bagLarge=1;
 if(c.priceBossOnly==null)c.priceBossOnly=true; /* 改价默认店长权限 */
 if(c.qtyMax==null)c.qtyMax=999;
 return c}
function rtItems(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})}
function rtCount(order){return rtItems(order).reduce(function(s,i){return s+(i.qty||0)},0)}
function rtBags(order){var n=0,amt=0;
 rtItems(order).forEach(function(i){
  if(i.name==="购物袋"||/^购物袋（/.test(i.name)){n+=i.qty||0;amt+=i.price*i.qty}});
 return{n:n,amt:rtR2(amt)}}
function rtHeated(order){return rtItems(order).filter(function(i){
 return /加热/.test(i.note||"")}).length}
function rtPriceChanges(order){return rtItems(order).filter(function(i){
 return i.retailPriceChange})}
function rtCanPrice(){
 try{
  if(typeof permCan==="function"&&!permCan("op_price"))return false;
  if(rtCfg().priceBossOnly&&typeof isBossRole==="function"&&!isBossRole())
   return false;
  return true}catch(e){return true}}

/* ---------- 隔离：他业态入口只藏不删；换货只零售 ---------- */
var RT_HIDE_VIEWS=["biz","reserve","call","bakery","delivery"];
/* 换货不在隐藏词里：零售保留换货（直达入口只在零售出现） */
var RT_HIDE_RE=/桌台|桌码|等位|预订|烘焙|厨房|后厨|KDS|出餐|叫号|取餐|奶茶|珍珠|椰果|布丁|芋圆|奶盖|咖啡|拿铁|美式|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁|堂食|外带|打包费|餐具费|服务费/;
var RT_CATS=["饮料酒水","零食糖果","方便食品","熟食便当","面包甜品","冷藏冷冻","日用百货","称重生鲜"];
var RT_MILK_CATS=["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃"];
var RT_COFFEE_CATS=["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"];
var RT_OTHER_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料","串类"]
 .concat(RT_MILK_CATS,RT_COFFEE_CATS);
function rtCatHidden(cat){
 if(RT_MILK_CATS.indexOf(cat)>=0||RT_COFFEE_CATS.indexOf(cat)>=0)return true;
 if(S.retailSeeded&&RT_OTHER_CATS.indexOf(cat)>=0)return true;
 return false}
function rtHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-rt-hidden","1")}}
function rtIsolate(){
 if(!rtOn())return;
 if(RT_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return}
 document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(RT_HIDE_VIEWS.indexOf(v)>=0)rtHideEl(b)});
 document.querySelectorAll("button,a").forEach(function(b){
  if(b.closest&&b.closest(".rt-foot,.rt-scanbar,.card.cart"))return;
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|预订|烘焙|桌台|外卖|叫号)/.test(t))rtHideEl(b)});
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(RT_HIDE_RE.test(head)&&!/商品|会员|店名|日结|结账|临时|经营|证件|条码|称重/.test(head))
    rtHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&RT_HIDE_RE.test(t)
    &&!/商品|会员|店名|日结|结账|临时|经营|证件|条码|称重|换货/.test(t))
    rtHideEl(b)})}
}
/* 搜索隔离：过滤他业态条目，换货保留 */
var _globalSearchIndex=window.globalSearchIndex;
if(typeof _globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=_globalSearchIndex.apply(this,arguments);
  if(!rtOn())return idx;
  return idx.filter(function(x){
   if(RT_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   var s=(x.name||"")+" "+(x.sub||"");
   if(/换货/.test(s))return true;
   if(RT_HIDE_RE.test(s))return false;
   return true})};

/* ---------- 种子分类商品一键套用（只补缺失，不覆盖商家数据） ---------- */
/* [分类, [[品名,价,条码,称重?],...]] 通用名+示例价+店内码 */
var RT_SEED=[
 ["饮料酒水",[["矿泉水 550ml",2,"RT690001"],["可乐 330ml",3.5,"RT690002"],
  ["橙汁 450ml",5,"RT690003"],["乌龙茶 500ml",5,"RT690004"],
  ["纯牛奶 250ml",4,"RT690005"],["啤酒 500ml",6,"RT690006"]]],
 ["零食糖果",[["薯片 原味",6,"RT690101"],["巧克力",8,"RT690102"],
  ["口香糖",3,"RT690103"],["坚果小包",9.9,"RT690104"],["饼干",5.5,"RT690105"]]],
 ["方便食品",[["方便面 红烧味",4.5,"RT690201"],["自热米饭",15,"RT690202"],
  ["火腿肠",2,"RT690203"],["卤蛋",2.5,"RT690204"]]],
 ["熟食便当",[["饭团 金枪鱼",7,"RT690301"],["三明治",9,"RT690302"],
  ["便当 鸡排饭",16,"RT690303"],["关东煮",12,"RT690304"]]],
 ["面包甜品",[["吐司面包",8,"RT690401"],["蛋糕卷",10,"RT690402"],
  ["酸奶 100g",4.5,"RT690403"]]],
 ["冷藏冷冻",[["冰淇淋",6,"RT690501"],["速冻水饺",14,"RT690502"],
  ["冷藏果汁",7,"RT690503"]]],
 ["日用百货",[["纸巾",3,"RT690601"],["湿巾",5,"RT690602"],
  ["一次性雨衣",10,"RT690603"],["电池 5号",8,"RT690604"],
  ["购物袋",0.5,"RT690605"]]],
 ["称重生鲜",[["香蕉",4.5,"10001",1],["苹果",6.8,"10002",1],
  ["西红柿",3.8,"10003",1],["散装糖果",19.8,"10004",1]]]];
function rtSeedPlan(){
 var newCats=[],newDishes=[];
 RT_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="rt-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1],
    barcode:sd[2],weighed:!!sd[3]})})});
 return{newCats:newCats,newDishes:newDishes}}
function rtSeedOpen(){
 var p=rtSeedPlan();
 showModal("<h2>一键套用零售分类</h2>"
  +'<div class="card"><div>分类：'+RT_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、商品 <b>'
  +p.newDishes.length+'</b> 件（示例价，会员价=原价-0.5，称重品带 PLU，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、商品、价格、条码一律不覆盖、不删除；'
  +'套用后收银页只显示零售分类，其他业态数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-rt-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)}
function rtSeedApply(){
 var p=rtSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,rtR2(d.price-0.5)),cost:Math.round(d.price*0.6*10)/10,
   barcode:d.barcode,weighed:d.weighed,unit:d.weighed?"斤":"件",
   soldout:false,stock:99})});
 S.retailSeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("零售分类已套用：新增分类 "+p.newCats.length+"、商品 "+p.newDishes.length)}

