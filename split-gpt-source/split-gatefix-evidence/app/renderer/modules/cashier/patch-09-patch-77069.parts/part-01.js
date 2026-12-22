/* 点食成金补丁层 patch-09-patch-77069.js（原 index.html 77069 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 烘焙业态补丁层 BK（2026-12-20 通宵副本，未合并）
   基线：~/workspace/.dscj-build/app/index.html 当前源码 v1.0.78
   （另一子任务合并 1.0.79 中，本层为下一版副本/补丁源）。
   原则：纯追加 script，只包装原函数 + render 后装饰，
   只在烘焙业态（bizModeName()==="烘焙"）生效；中餐/快餐/
   奶茶/咖啡/零售零改动（与基线内 FC2/MT/CF/RT/BF 并存）。
   隔离只藏入口不删数据。烘焙中心原有蛋糕预订/现烤出炉/
   保质期/切片称重/尾款入收银保留复用，本层补：隔离骨架、
   收银屏分类流程、称重散装 PLU 手动输重、生日蛋糕预订
   （规格/夹心/祝福语/取货时间/定金尾款）、现做饮品搭配、
   当日出炉/临期批次折扣、会员储值积分、退单直达、交班汇总。
   不抄任何品牌 logo/素材/品名，种子均为通用名+示例价。
   未接通如实标：电子秤未接通（手动输重）、价签打印机未接通、
   KDS 未接通（烘焙间看预订列表）、真支付走现有结账通道。
   ============================================================ */
(function(){
"use strict";
if(window.__bk)return;window.__bk=1;
/* 主脚本 text/plain 块 IDB 预载后异步执行：等就绪再包装（同 FC2/MT/CF/RT） */
function bkBoot(){

/* ---------- 基础 ---------- */
function bkOn(){try{return typeof bizModeName==="function"&&bizModeName()==="烘焙"}catch(e){return false}}
function bkR2(n){return Math.round((+n||0)*100)/100}
function bkCfg(){
 if(!S.bakeryCfg||typeof S.bakeryCfg!=="object")S.bakeryCfg={};
 var c=S.bakeryCfg;
 if(c.nearHours==null)c.nearHours=6;      /* 临期判定：到期前几小时 */
 if(c.nearDisc==null)c.nearDisc=7;        /* 临期折扣（折） */
 if(c.depositPct==null)c.depositPct=50;   /* 蛋糕定金建议比例 % */
 return c}
function bkItems(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})}
function bkCount(order){return bkItems(order).reduce(function(s,i){return s+(i.qty||0)},0)}
function bkData(){return (typeof ensureBakery==="function")?ensureBakery()
 :(S.bakery=S.bakery||{cakes:[],reservations:[],batches:[],accessories:{}})}
function bkPending(){return bkData().reservations.filter(function(r){
 return r.status==="待制作"||r.status==="制作中"||r.status==="待取货"})}
function bkIsDrinkDish(d){return d&&d.cat==="现做饮品"}
function bkIsDrinkLine(i){
 if(/现做/.test(i.note||""))return true;
 var d=i.dishId?dishById(i.dishId):null;return bkIsDrinkDish(d)}
function bkIsWeighedLine(i){return (i.weight||0)>0||/手动称重|称重散装/.test(i.note||"")}
function bkCakeLineAmt(order,kind){
 return bkR2(bkItems(order).filter(function(i){
  return i.bkKind===kind||(kind==="tail"&&/尾款/.test(i.name))
   ||(kind==="deposit"&&/定金/.test(i.name))})
  .reduce(function(s,i){return s+i.price*i.qty},0))}

/* ---------- 批次状态：当日出炉 / 临期 / 已过期 ---------- */
function bkBatchState(x){
 if(x.status==="已售完")return{key:"soldout",label:"已售完",cls:"b-free"};
 var exp=new Date(String(x.expireAt).replace(/-/g,"/")).getTime();
 var left=exp-Date.now();
 if(left<0)return{key:"expired",label:"已过期",cls:"b-off"};
 if(left<bkCfg().nearHours*3600000)
  return{key:"near",label:"临期 "+Math.max(1,Math.round(left/3600000))+" 小时",cls:"b-busy"};
 var bakedDay=String(x.bakedAt||"").slice(0,10);
 if(bakedDay===(typeof localToday==="function"?localToday():today()))
  return{key:"today",label:"当日出炉",cls:"b-free"};
 return{key:"onsale",label:"在售 · 剩 "+Math.ceil(left/86400000)+" 天",cls:"b-free"}}
function bkBatchesOf(name){return bkData().batches.filter(function(x){
 return x.item===name&&x.status!=="已售完"&&(x.qty||0)>0})}
function bkDishBatchBadge(d){
 var bs=bkBatchesOf(d.name);if(!bs.length)return"";
 var keys=bs.map(function(x){return bkBatchState(x).key});
 if(keys.indexOf("near")>=0)return"临期 "+bkCfg().nearDisc+" 折";
 if(keys.indexOf("today")>=0)return"当日出炉";
 if(keys.every(function(k){return k==="expired"}))return"批次已过期";
 return""}
function bkExpiredOnly(d){
 var bs=bkBatchesOf(d.name);if(!bs.length)return false;
 return bs.every(function(x){return bkBatchState(x).key==="expired"})}
function bkNearBatches(){return bkData().batches.filter(function(x){
 return bkBatchState(x).key==="near"})}

/* ---------- 隔离：桌台/预订/等位/外卖/厨房等只藏不删；烘焙保留 ---------- */
var BK_HIDE_VIEWS=["biz","reserve","call","delivery"];
var BK_HIDE_RE=/桌台|桌码|等位|外卖|厨房|后厨|KDS|出餐|叫号|取餐|奶茶|珍珠|椰果|芋圆|奶盖|咖啡|拿铁|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁|堂食|换货|零售|扫码入单|购物袋/;
var BK_CATS=["现烤面包","蛋糕西点","甜点","称重散装","现做饮品","饼干礼盒"];
var BK_MILK_CATS=["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃"];
var BK_COFFEE_CATS=["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"];
var BK_OTHER_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料","串类","涮肉","海鲜水产",
 "丸滑","菌菇蔬菜","豆制品","主食小吃","饮品甜品","饮料酒水","零食糖果",
 "方便食品","熟食便当","面包甜品","冷藏冷冻","日用百货","称重生鲜"]
 .concat(BK_MILK_CATS,BK_COFFEE_CATS);
function bkCatHidden(cat){
 if(BK_CATS.indexOf(cat)>=0)return false;
 if(BK_MILK_CATS.indexOf(cat)>=0||BK_COFFEE_CATS.indexOf(cat)>=0)return true;
 if(S.bakerySeeded&&BK_OTHER_CATS.indexOf(cat)>=0)return true;
 return false}
function bkHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-bk-hidden","1")}}
function bkIsolate(){
 if(!bkOn())return;
 if(BK_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return}
 document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(BK_HIDE_VIEWS.indexOf(v)>=0)bkHideEl(b)});
 document.querySelectorAll("button,a").forEach(function(b){
  if(b.closest&&b.closest(".bk-foot,.bk-topbar,.card.cart,.bk-panel"))return;
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|桌台|外卖|叫号|预订取货|堂食)/.test(t))bkHideEl(b)});
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(BK_HIDE_RE.test(head)&&!/烘焙|蛋糕|称重|会员|店名|日结|结账|临时|经营|证件|产品|保质期/.test(head))
    bkHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&BK_HIDE_RE.test(t)
    &&!/烘焙|蛋糕|称重|会员|店名|日结|结账|临时|经营|证件|产品|保质期/.test(t))
    bkHideEl(b)})}
}
/* 搜索隔离：过滤他业态条目，烘焙/蛋糕/称重保留 */
var _globalSearchIndex=window.globalSearchIndex;
if(typeof _globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=_globalSearchIndex.apply(this,arguments);
  if(!bkOn())return idx;
  return idx.filter(function(x){
   if(BK_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   var s=(x.name||"")+" "+(x.sub||"");
   if(/烘焙|蛋糕|称重|现烤|面包|甜点|现做饮品/.test(s))return true;
   if(BK_HIDE_RE.test(s))return false;
   return true})};

/* ---------- 种子分类商品一键套用（只补缺失，不覆盖商家数据） ---------- */
/* [分类, [[品名,价,条码/PLU,称重?],...]] 通用名+示例价+店内码 */
var BK_SEED=[
 ["现烤面包",[["现烤吐司",28,"BK1001"],["牛角包",12,"BK1002"],
  ["菠萝包",9,"BK1003"],["红豆包",8,"BK1004"],
  ["全麦面包",16,"BK1005"],["餐包（6个）",18,"BK1006"]]],
 ["蛋糕西点",[["鲜奶油蛋糕",128,"BK2001"],["草莓奶油蛋糕",138,"BK2002"],
  ["芒果慕斯蛋糕",148,"BK2003"],["提拉米苏",158,"BK2004"],
  ["芝士蛋糕块",22,"BK2005"],["瑞士卷",18,"BK2006"]]],
 ["甜点",[["蛋挞",7,"BK3001"],["泡芙",10,"BK3002"],["布丁",12,"BK3003"],
  ["马卡龙（6粒）",36,"BK3004"],["慕斯杯",20,"BK3005"]]],
 ["称重散装",[["散装曲奇",39.8,"20001",1],["散装面包干",29.8,"20002",1],
  ["切片蛋糕",68,"20003",1],["散装麻花",24.8,"20004",1],
  ["散装桃酥",32.8,"20005",1]]],
 ["现做饮品",[["现磨美式",15,"BK5001"],["拿铁",18,"BK5002"],
  ["热牛奶",10,"BK5003"],["鲜榨橙汁",16,"BK5004"],
  ["柠檬茶",13,"BK5005"],["热可可",16,"BK5006"]]],
 ["饼干礼盒",[["手工饼干礼盒",68,"BK6001"],["节日糕点礼盒",128,"BK6002"],
  ["生日蜡烛套装",10,"BK6003"],["蛋糕刀叉套装",6,"BK6004"]]]];
function bkSeedPlan(){
 var newCats=[],newDishes=[];
 BK_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="bk-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1],
    barcode:sd[2],weighed:!!sd[3]})})});
 return{newCats:newCats,newDishes:newDishes}}
function bkSeedOpen(){
 var p=bkSeedPlan();
 showModal("<h2>一键套用烘焙分类</h2>"
  +'<div class="card"><div>分类：'+BK_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、产品 <b>'
  +p.newDishes.length+'</b> 件（示例价，会员价约 95 折，称重散装带 PLU，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、产品、价格、条码一律不覆盖、不删除；'
  +'套用后收银页只显示烘焙分类，其他业态数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)}
function bkSeedApply(){
 var p=bkSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,Math.round(d.price*0.95*10)/10),
   cost:Math.round(d.price*0.55*10)/10,
   barcode:d.barcode,weighed:d.weighed,unit:d.weighed?"斤":"件",
   soldout:false,stock:99})});
 S.bakerySeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("烘焙分类已套用：新增分类 "+p.newCats.length+"、产品 "+p.newDishes.length)}

