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

/* ---------- 会员条：储值 / 积分 ---------- */
function bkMember(){return S.bakeryMemberId?memberById(S.bakeryMemberId):null}
function bkMemBarHtml(){
 var m=bkMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="bk-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 储值余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-act="member-recharge-pick">储值</button>'
   +'<button class="btn" data-bk-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="bk-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="bkMemInput(this.value)">'
  +'<button class="btn pri" data-act="join-fab">办会员</button>'
  +'<button class="btn" data-act="member-recharge-pick">储值</button>'
  +'</div><div id="bkMemRes"></div></div>'}
window.bkMemInput=function(v){
 var box=document.getElementById("bkMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-bk-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">储值 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

/* ---------- 称重散装：PLU 入口 + 手动输重（电子秤未接通） ---------- */
var _bkWeigh=null;
function bkWeighOpen(d){
 _bkWeigh={id:d.id,jin:0.5};
 bkWeighRender()}
function bkWeighRender(){
 var d=dishById(_bkWeigh.id);if(!d)return;
 showModal("<h2>称重散装 · "+esc(d.name)+"</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">PLU '+(d.barcode?esc(d.barcode):"未绑")+'</span>'
  +'<span class="badge b-busy">电子秤未接通 · 手动输重</span>'
  +'<span class="badge b-busy">价签打印机未接通</span></div>'
  +'<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>重量（斤）</span><input id="bk-weigh-jin" type="number" min="0" step="0.01" inputmode="decimal" value="'+_bkWeigh.jin+'" oninput="bkWeighCalc()"></label>'
  +'<label class="f"><span>重量（克）</span><input id="bk-weigh-gram" type="number" min="0" step="10" inputmode="numeric" value="'+Math.round(_bkWeigh.jin*500)+'" oninput="bkWeighGram()"></label>'
  +'</div><div class="row" style="gap:8px;flex-wrap:wrap">'
  +[0.5,1,1.5,2].map(function(w){
    return '<button class="btn big" data-bk-act="weigh-quick" data-v="'+w+'">'+w+' 斤</button>'}).join("")
  +'</div><p style="font-size:19px;margin-top:12px">单价 '+money(d.price)+'/斤 · 应收 '
  +'<b class="money" id="bk-weigh-amt">'+money(bkR2(d.price*_bkWeigh.jin))+'</b></p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="weigh-do">称重加入收银</button></div>',true)}
window.bkWeighCalc=function(){
 var d=dishById(_bkWeigh.id);if(!d)return;
 var jin=Math.max(0,parseFloat((document.getElementById("bk-weigh-jin")||{}).value)||0);
 _bkWeigh.jin=jin;
 var g=document.getElementById("bk-weigh-gram");if(g)g.value=Math.round(jin*500);
 var a=document.getElementById("bk-weigh-amt");if(a)a.textContent=money(bkR2(d.price*jin))};
window.bkWeighGram=function(){
 var gram=Math.max(0,parseFloat((document.getElementById("bk-weigh-gram")||{}).value)||0);
 var jinEl=document.getElementById("bk-weigh-jin");
 if(jinEl)jinEl.value=Math.round(gram/500*100)/100;
 bkWeighCalc()};
function bkWeighDo(){
 var d=dishById(_bkWeigh.id);if(!d)return;
 bkWeighCalc();
 var jin=bkR2(_bkWeigh.jin);
 if(jin<=0){toast("填称重重量");return}
 if(bkExpiredOnly(d)){toast(d.name+" 批次已过期，不能售卖，先下架");return}
 addToOrder(S.fastCart,d,1,"手动称重 "+jin+"斤",jin,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();closeModal();render();
 toast(d.name+" "+jin+"斤 "+money(bkR2(d.price*jin))+" 已加入收银")}
function bkPluAdd(raw){
 var q=String(raw||"").trim();
 if(!q){toast("输 PLU 或产品名");return}
 var d=S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===q})[0]
  ||S.dishes.filter(function(x){return x.name===q})[0]
  ||S.dishes.filter(function(x){return BK_CATS.indexOf(x.cat)>=0
    &&(x.name.indexOf(q)>=0||(x.barcode&&String(x.barcode).indexOf(q)>=0))})[0];
 if(!d){toast("没找到这个 PLU/产品："+q);return}
 if(d.soldout){toast(d.name+" 已售罄");return}
 if(bkExpiredOnly(d)){toast(d.name+" 批次已过期，不能售卖，先下架");return}
 if(d.weighed){bkWeighOpen(d);return}
 if(bkIsDrinkDish(d)){bkDrinkOpen(d);return}
 addToOrder(S.fastCart,d,1,"",0,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();render();toast(d.name+" 已加入")}

/* ---------- 现做饮品：搭配 + 温度/甜度/杯型 ---------- */
var _bkDrink=null;
function bkDrinkOpen(d){
 _bkDrink={id:d.id,temp:"热",sweet:"标准糖",size:"中杯"};
 bkDrinkRender()}
function bkDrinkPrice(){
 var d=dishById(_bkDrink.id);if(!d)return 0;
 return bkR2(d.price+(_bkDrink.size==="大杯"?3:0))}
function bkDrinkRender(){
 var d=dishById(_bkDrink.id);if(!d)return;
 function chips(group,opts,cur){
  return '<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">'
   +'<b style="min-width:44px">'+group+'</b>'
   +opts.map(function(o){
     return '<button class="btn big'+(cur===o?" pri":"")
      +'" data-bk-act="drink-opt" data-g="'+group+'" data-v="'+o+'">'+o+'</button>'}).join("")
   +'</div>'}
 showModal("<h2>现做饮品 · "+esc(d.name)+"</h2>"
  +chips("温度",["热","温热","正常冰","少冰","去冰"],_bkDrink.temp)
  +chips("甜度",["标准糖","少糖","无糖","多糖"],_bkDrink.sweet)
  +chips("杯型",["中杯","大杯"],_bkDrink.size)
  +'<p style="font-size:19px">应收 <b class="money">'+money(bkDrinkPrice())+'</b>'
  +(_bkDrink.size==="大杯"?' <span class="muted">（大杯 +3）</span>':"")+'</p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="drink-do">加入收银</button></div>',true)}
function bkDrinkDo(){
 var d=dishById(_bkDrink.id);if(!d)return;
 addToOrder(S.fastCart,d,1,
  "现做 "+_bkDrink.temp+" "+_bkDrink.sweet+" "+_bkDrink.size,0,
  {label:_bkDrink.size,price:bkDrinkPrice(),exactPrice:true},
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();closeModal();render();
 toast(d.name+"（"+_bkDrink.temp+"·"+_bkDrink.sweet+"·"+_bkDrink.size+"）已加入")}
function bkPairHtml(){
 var items=bkItems(S.fastCart||[]);
 if(!items.length)return"";
 var hasDrink=items.some(bkIsDrinkLine);
 var hasBakery=items.some(function(i){return !bkIsDrinkLine(i)});
 if(!hasBakery)return"";
 if(hasDrink)return '<div class="bk-pair"><b>饮品搭配</b> '
  +'<span class="badge b-free">已搭配现做饮品</span></div>';
 var drinks=S.dishes.filter(function(d){
  return bkIsDrinkDish(d)&&!d.soldout}).slice(0,4);
 if(!drinks.length)return"";
 return '<div class="bk-pair"><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b>搭配现做饮品</b>'
  +drinks.map(function(d){
    return '<button class="btn" data-bk-act="pair-add" data-id="'+d.id+'">'
     +esc(d.name)+" "+money(d.price)+'</button>'}).join("")
  +'</div></div>'}

/* ---------- 生日蛋糕预订：规格/夹心/祝福语/取货/定金尾款 ---------- */
function bkCakePrice(cakeName,size){
 var c=bkData().cakes.filter(function(x){return x.name===cakeName})[0];
 if(!c)return 128;
 var m=String(c.sizes||"").match(new RegExp(String(size).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^0-9]*(\\d+(?:\\.\\d+)?)"));
 return m?parseFloat(m[1]):(c.price||128)}
function bkCakeOpen(){
 var b=bkData(),c=bkCfg();
 var first=b.cakes[0]||{name:"鲜奶油蛋糕",price:128};
 var amt=bkCakePrice(first.name,"8寸");
 var dep=bkR2(amt*c.depositPct/100);
 var today=(typeof localToday==="function"?localToday():today());
 showModal("<h2>生日蛋糕预订</h2>"
  +'<div class="cols">'
  +'<label class="f"><span>客户姓名</span><input id="bkc-customer" placeholder="客户姓名"></label>'
  +'<label class="f"><span>客户电话</span><input id="bkc-phone" type="tel" placeholder="手机号"></label>'
  +'<label class="f"><span>蛋糕</span><select id="bkc-cake" onchange="bkCakeCalc(true)">'
  +b.cakes.map(function(x){return '<option value="'+esc(x.name)+'">'
    +esc(x.name)+" · "+esc(x.sizes)+'</option>'}).join("")+'</select></label>'
  +'<label class="f"><span>规格尺寸</span><select id="bkc-size" onchange="bkCakeCalc(true)">'
  +["6寸","8寸","10寸","12寸","双层"].map(function(x){
    return "<option"+(x==="8寸"?" selected":"")+">"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>夹心</span><select id="bkc-filling">'
  +["芒果夹心","草莓夹心","芋泥夹心","巧克力夹心","奥利奥夹心","无夹心"].map(function(x){
    return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>口味</span><select id="bkc-flavor">'
  +["原味奶油","芒果","草莓","巧克力","抹茶","榴莲","低糖"].map(function(x){
    return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>祝福语（生日牌）</span><input id="bkc-blessing" placeholder="如 生日快乐"></label>'
  +'<label class="f"><span>蜡烛</span><select id="bkc-candle">'
  +["数字蜡烛","普通蜡烛 5 支","普通蜡烛 10 支","不要蜡烛"].map(function(x){
    return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>取货日期</span><input id="bkc-date" type="date" value="'+today+'"></label>'
  +'<label class="f"><span>取货时间</span><input id="bkc-time" type="time" value="17:00"></label>'
  +'<label class="f"><span>金额（元）</span><input id="bkc-amount" type="number" min="0" value="'+amt+'" oninput="bkCakeCalc()"></label>'
  +'<label class="f"><span>定金（元）</span><input id="bkc-deposit" type="number" min="0" value="'+dep+'" oninput="bkCakeCalc()"></label>'
  +'<label class="f"><span>糖包（包）</span><input id="bkc-sugar" type="number" min="0" value="'+(b.accessories.sugar||1)+'"></label>'
  +'<label class="f"><span>冰袋（个）</span><input id="bkc-ice" type="number" min="0" value="'+(b.accessories.ice||2)+'"></label>'
  +'<label class="f"><span>备注</span><input id="bkc-note" placeholder="少糖 / 写字 / 配送"></label>'
  +'</div>'
  +'<div class="row" style="align-items:center;margin-top:10px;flex-wrap:wrap;gap:10px">'
  +'<span style="font-size:19px">尾款 <b class="money" id="bkc-tail">'+money(bkR2(amt-dep))+'</b></span>'
  +'<label class="row" style="gap:6px"><input id="bkc-dep-cart" type="checkbox" checked>定金入收银一起结账</label>'
  +'<span class="badge b-busy">KDS 未接通 · 烘焙间看预订列表</span></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="cake-save">保存预订</button></div>',true)}
window.bkCakeCalc=function(reprice){
 var cake=(document.getElementById("bkc-cake")||{}).value;
 var size=(document.getElementById("bkc-size")||{}).value;
 var amtEl=document.getElementById("bkc-amount");
 var depEl=document.getElementById("bkc-deposit");
 if(reprice&&cake&&size&&amtEl){
  var amt=bkCakePrice(cake,size);amtEl.value=amt;
  if(depEl)depEl.value=bkR2(amt*bkCfg().depositPct/100)}
 var amt2=Math.max(0,parseFloat((amtEl||{}).value)||0);
 var dep2=Math.min(amt2,Math.max(0,parseFloat((depEl||{}).value)||0));
 var tail=document.getElementById("bkc-tail");
 if(tail)tail.textContent=money(bkR2(amt2-dep2))};
function bkCakeSave(){
 function v(id){return ((document.getElementById(id)||{}).value||"").trim()}
 var cust=v("bkc-customer");
 if(!cust){toast("填客户姓名");return}
 var amt=Math.max(0,parseFloat(v("bkc-amount"))||0);
 if(amt<=0){toast("填蛋糕金额");return}
 var dep=Math.min(amt,Math.max(0,parseFloat(v("bkc-deposit"))||0));
 var depCart=!!(document.getElementById("bkc-dep-cart")||{}).checked;
 var r={id:uid("bkr"),customer:cust,phone:v("bkc-phone"),
  cake:v("bkc-cake"),size:v("bkc-size"),flavor:v("bkc-flavor"),
  filling:v("bkc-filling"),blessing:v("bkc-blessing"),
  plaque:v("bkc-blessing"),candle:v("bkc-candle"),
  sugar:Math.max(0,parseInt(v("bkc-sugar"),10)||0),
  ice:Math.max(0,parseInt(v("bkc-ice"),10)||0),
  pickupDate:v("bkc-date")||(typeof localToday==="function"?localToday():today()),
  pickupTime:v("bkc-time")||"17:00",
  amount:amt,deposit:dep,tailInCart:false,depositInCart:false,
  note:v("bkc-note"),status:"待制作",
  createdDate:(typeof localToday==="function"?localToday():today())};
 bkData().reservations.unshift(r);
 if(dep>0&&depCart){
  S.fastCart.push({key:uid("i"),dishId:"",name:r.cake+" "+r.size+"定金",
   price:dep,qty:1,bkKind:"deposit",bkResId:r.id,
   note:"生日蛋糕预订 "+r.customer+" 取货 "+r.pickupDate+" "+r.pickupTime
    +" · "+r.filling+(r.blessing?" · 祝福语「"+r.blessing+"」":"")
    +" · 尾款 "+money(bkR2(amt-dep)),status:"new"});
  r.depositInCart=true}
 if(typeof log==="function")log("生日蛋糕预订",
  cust+" "+r.cake+" "+r.size+" 定金 "+money(dep)+" 尾款 "+money(bkR2(amt-dep)));
 save();closeModal();
 if(dep>0&&depCart&&view!=="fast")view="fast";
 render();
 toast("蛋糕预订已保存："+r.customer+" 取货 "+r.pickupDate+" "+r.pickupTime
  +" · 尾款 "+money(bkR2(amt-dep)))}
function bkResTail(r){return bkR2(Math.max(0,(r.amount||0)-(r.deposit||0)))}
function bkResRowHtml(r){
 var tail=bkResTail(r);
 return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line);align-items:center">'
  +'<span class="grow"><b>'+esc(r.cake)+" "+esc(r.size)+" · "+esc(r.flavor||"")+'</b> '
  +'<span class="badge '+(r.status==="已取货"?"b-free":r.status==="已取消"?"b-off":"b-busy")+'">'
  +esc(r.status)+'</span><br><span class="muted">'
  +esc(r.customer)+" "+esc(maskPhone(r.phone||""))+" · 取货 "+esc(r.pickupDate)+" "+esc(r.pickupTime)
  +" · "+money(r.amount)
  +(r.filling?" · "+esc(r.filling):"")
  +((r.blessing||r.plaque)?" · 祝福语「"+esc(r.blessing||r.plaque)+"」":"")
  +(r.candle?" · 蜡烛 "+esc(r.candle):"")
  +" · 定金 "+money(r.deposit||0)+(r.depositPaid?"（已收）":r.depositInCart?"（在收银）":"")
  +" · 尾款 "+money(tail)+(r.tailPaid?"（已收）":r.tailInCart?"（已入收银）":"")
  +(r.note?" · "+esc(r.note):"")+'</span></span>'
  +(r.status!=="已取货"&&r.status!=="已取消"&&tail>0&&!r.tailInCart&&!r.tailPaid
    ?'<button class="btn pri" data-bk-act="res-tail" data-id="'+r.id+'">尾款入收银</button>':"")
  +(r.status!=="已取货"&&r.status!=="已取消"
    ?'<button class="btn" data-bk-act="res-next" data-id="'+r.id+'">'
     +(r.status==="待制作"?"开始制作":r.status==="制作中"?"制作完成":"确认取货")
     +'</button><button class="mini red" data-bk-act="res-cancel" data-id="'+r.id+'">取消</button>':"")
  +'</div>'}
function bkBookingsOpen(){
 var list=bkData().reservations.slice().sort(function(a,c){
  return (a.pickupDate+a.pickupTime)<(c.pickupDate+c.pickupTime)?-1:1});
 showModal("<h2>蛋糕预订 · 取货</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">待制作/待取货 '+bkPending().length+' 单</span>'
  +'<span class="badge b-busy">KDS 未接通 · 烘焙间看此列表</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri" data-bk-act="cake-open">新建生日蛋糕预订</button></div>'
  +(list.length?list.map(bkResRowHtml).join("")
    :'<p class="muted">暂无蛋糕预订</p>')
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
function bkResTailAdd(r){
 var tail=bkResTail(r);
 if(tail<=0){toast("这单已付清");return}
 if(r.tailInCart){toast("尾款已在收银里");return}
 S.fastCart.push({key:uid("i"),dishId:"",name:r.cake+" "+r.size+"尾款",
  price:tail,qty:1,bkKind:"tail",bkResId:r.id,
  note:"烘焙预订 "+r.customer+" 取货 "+r.pickupDate+" "+r.pickupTime
   +" · 定金已收 "+money(r.deposit||0)
   +(r.filling?" · "+r.filling:"")
   +((r.blessing||r.plaque)?" · 祝福语「"+(r.blessing||r.plaque)+"」":""),
  status:"new"});
 r.tailInCart=true;
 if(typeof log==="function")log("烘焙尾款入收银",r.customer+" "+r.cake+" "+money(tail));
 save();closeModal();view="fast";curTable=null;render();
 toast(r.cake+"尾款 "+money(tail)+" 已入收银，结账收款")}

/* ---------- 当日出炉 / 临期批次与折扣 ---------- */
function bkFmtDt(d){return d.getFullYear()+"-"
 +String(d.getMonth()+1).padStart(2,"0")+"-"
 +String(d.getDate()).padStart(2,"0")+" "
 +String(d.getHours()).padStart(2,"0")+":"
 +String(d.getMinutes()).padStart(2,"0")}
function bkBatchRowHtml(x){
 var st=bkBatchState(x),c=bkCfg();
 var base=x.price||0;
 var discPrice=st.key==="near"?bkR2(base*c.nearDisc/10):base;
 return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line);align-items:center">'
  +'<span class="grow"><b>'+esc(x.item)+" × "+x.qty+'</b> '
  +'<span class="badge '+st.cls+'">'+st.label+'</span>'
  +(st.key==="near"?'<span class="badge b-res">临期 '+c.nearDisc+' 折</span>':"")
  +'<br><span class="muted">出炉 '+esc(x.bakedAt)+" · 到期 "+esc(x.expireAt)
  +" · 保质期 "+x.shelfDays+" 天"
  +(base?" · 原价 "+money(base)+(st.key==="near"?" → "+money(discPrice):""):"")
  +'</span></span>'
  +(st.key==="expired"
    ?'<span class="badge b-off">已过期 · 不能售卖</span>'
     +'<button class="mini red" data-bk-act="batch-del" data-id="'+x.id+'">下架</button>'
    :st.key==="soldout"?""
    :'<button class="btn pri" data-bk-act="batch-add" data-id="'+x.id+'">'
     +(st.key==="near"?"临期折扣加入":"加入收银")+'</button>'
     +'<button class="btn" data-bk-act="batch-sold" data-id="'+x.id+'">已售完</button>'
     +'<button class="mini red" data-bk-act="batch-del" data-id="'+x.id+'">下架</button>')
  +'</div>'}
function bkBatchOpen(){
 var b=bkData();
 var dishes=S.dishes.filter(function(d){return BK_CATS.indexOf(d.cat)>=0&&!d.weighed});
 var list=b.batches.slice().sort(function(a,c){
  return String(a.expireAt)<String(c.expireAt)?-1:1});
 showModal("<h2>出炉批次 · 临期折扣</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">当日出炉 '+b.batches.filter(function(x){
     return bkBatchState(x).key==="today"}).length+' 批</span>'
  +'<span class="badge b-busy">临期 '+bkNearBatches().length+' 批 · '+bkCfg().nearDisc+' 折</span>'
  +'<span class="badge b-busy">价签打印机未接通 · 折扣在收银单生效</span></div>'
  +'<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>产品</span><select id="bkb-item">'
  +(dishes.length?dishes.map(function(d){
     return '<option value="'+esc(d.name)+'" data-price="'+d.price+'">'
      +esc(d.name)+" · "+money(d.price)+'</option>'}).join("")
    :'<option value="现烤吐司" data-price="28">现烤吐司 · 28</option>')
  +'</select></label>'
  +'<label class="f"><span>数量</span><input id="bkb-qty" type="number" min="1" value="20"></label>'
  +'<label class="f"><span>单价（元）</span><input id="bkb-price" type="number" min="0" step="0.1" value="'
  +(dishes[0]?dishes[0].price:28)+'"></label>'
  +'<label class="f"><span>保质期（小时）</span><input id="bkb-hours" type="number" min="1" step="1" value="48"></label>'
  +'</div><div class="row"><button class="btn pri big" data-bk-act="batch-register">现烤出炉登记</button>'
  +'<span class="muted">出炉时间按现在记，到期前 '+bkCfg().nearHours+' 小时自动临期 '+bkCfg().nearDisc+' 折。</span></div>'
  +(list.length?'<div style="margin-top:10px">'+list.map(bkBatchRowHtml).join("")+'</div>'
    :'<p class="muted">暂无出炉批次，烤好一炉点上面登记。</p>')
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
function bkBatchRegister(){
 var sel=document.getElementById("bkb-item");
 var name=sel?sel.value:"";
 if(!name){toast("选出炉产品");return}
 var qty=Math.max(1,parseInt((document.getElementById("bkb-qty")||{}).value,10)||1);
 var price=Math.max(0,parseFloat((document.getElementById("bkb-price")||{}).value)||0);
 var hours=Math.max(1,parseFloat((document.getElementById("bkb-hours")||{}).value)||48);
 var now=new Date(),exp=new Date(now.getTime()+hours*3600000);
 bkData().batches.unshift({id:uid("bkb"),item:name,qty:qty,price:price,
  bakedAt:bkFmtDt(now),expireAt:bkFmtDt(exp),
  shelfDays:Math.round(hours/24*10)/10,status:"在售"});
 if(typeof log==="function")log("现烤出炉",name+" ×"+qty+" 保质期 "+hours+" 小时");
 save();bkBatchOpen();render();
 toast(name+" 已出炉登记（当日出炉）")}
function bkBatchAdd(id){
 var x=bkData().batches.filter(function(b){return b.id===id})[0];
 if(!x)return;
 var st=bkBatchState(x);
 if(st.key==="expired"){toast(x.item+" 已过期，不能售卖，先下架");return}
 if(st.key==="soldout"||(x.qty||0)<=0){toast(x.item+" 这批已售完");return}
 var d=S.dishes.filter(function(dd){return dd.name===x.item})[0];
 var base=x.price||(d?d.price:0);
 if(base<=0){toast("这批没填单价，先在批次登记填价");return}
 var c=bkCfg();
 var isNear=st.key==="near";
 var price=isNear?bkR2(base*c.nearDisc/10):base;
 S.fastCart.push({key:uid("i"),dishId:d?d.id:"",name:x.item,
  price:price,origPrice:base,itemDisc:isNear?c.nearDisc:undefined,
  qty:1,bkBatchId:x.id,
  note:(st.key==="today"?"当日出炉批次":isNear?"临期批次 "+c.nearDisc+"折":"出炉批次")
   +" · 出炉 "+x.bakedAt,status:"new"});
 x.qty=Math.max(0,(x.qty||0)-1);
 if(x.qty<=0)x.status="已售完";
 save();closeModal();view="fast";render();
 toast(x.item+(isNear?" 临期 "+c.nearDisc+" 折 "+money(price):" "+money(price))+" 已加入收银")}

/* ---------- 收银屏装饰（左分类/中产品/右收银单） ---------- */
function bkSyncCartFlags(){
 /* 清空收银单后，定金/尾款“在收银”标记自动释放，可重新入单 */
 var cart=S.fastCart||[];
 bkData().reservations.forEach(function(r){
  if(r.depositInCart&&!cart.some(function(i){return i.bkResId===r.id&&i.bkKind==="deposit"}))
   r.depositInCart=false;
  if(r.tailInCart&&!cart.some(function(i){
    return (i.bkResId===r.id&&i.bkKind==="tail")||/尾款/.test(i.name)}))
   r.tailInCart=false})}
function bkDecorate(){
 document.body.classList.toggle("bk-on",bkOn());
 if(!bkOn())return;
 bkIsolate();
 if(typeof view==="undefined")return;
 if(view==="bakery"){bkBakeryDecorate();return}
 if(view!=="fast")return;
 bkSyncCartFlags();
 document.querySelectorAll('[data-act="fast-type"],[data-act="fast-call-open"]')
  .forEach(function(b){bkHideEl(b)});
 var main=document.querySelector("#view .order-main");
 if(main&&!main.querySelector(".bk-topbar")){
  var bar=document.createElement("div");
  bar.className="bk-topbar";
  bar.innerHTML='<input id="bk-plu" class="grow" autocomplete="off" inputmode="numeric"'
   +' placeholder="输 PLU / 产品名回车（称重散装弹手动输重）" aria-label="PLU输入">'
   +'<button class="btn pri big" data-bk-act="plu-go">PLU入单</button>'
   +'<button class="btn big" data-bk-act="cake-open">生日蛋糕预订</button>'
   +'<button class="btn big" data-bk-act="bookings-open">预订取货'
   +(bkPending().length?"（"+bkPending().length+"）":"")+'</button>'
   +'<button class="btn big" data-bk-act="batch-open">出炉批次'
   +(bkNearBatches().length?" · 临期"+bkNearBatches().length:"")+'</button>'
   +'<span class="badge b-busy">电子秤未接通</span>'
   +'<span class="badge b-busy">价签打印机未接通</span>';
  main.insertBefore(bar,main.firstChild)}
 /* 分类/产品隔离 + 批次徽标 */
 var catReset=false;
 document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&bkCatHidden(c)){bkHideEl(b);
   if(b.classList.contains("on"))catReset=true}});
 document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(!d)return;
  if(bkCatHidden(d.cat)){bkHideEl(b);return}
  if(!b.querySelector(".bk-code")){
   var s=document.createElement("span");s.className="bk-code muted";
   var badge=bkDishBatchBadge(d);
   s.textContent=(d.weighed?"PLU "+(d.barcode||"未绑")+" · 称重散装"
     :(d.barcode?String(d.barcode):""))
    +(d.member!=null&&d.member<d.price?" · 会员 "+money(d.member):"")
    +(badge?" · "+badge:"");
   if(s.textContent)b.appendChild(s)}});
 if(catReset&&typeof fastCat!=="undefined"){fastCat="";render();return}
 var card=document.querySelector("#view .card.cart");
 if(!card||card.querySelector(".bk-mem"))return;
 /* 原 modeOps 烘焙面板与本层重复，藏原面板（数据共用不丢） */
 card.querySelectorAll("b").forEach(function(b){
  if(b.textContent.trim()==="烘焙 · 预订取货"&&b.parentElement
   &&b.parentElement.parentElement)bkHideEl(b.parentElement.parentElement)});
 var h3=card.querySelector("h3");
 var mem=document.createElement("div");mem.innerHTML=bkMemBarHtml();
 var memEl=mem.firstChild;
 if(h3&&h3.nextSibling)card.insertBefore(memEl,h3.nextSibling);
 else card.appendChild(memEl);
 var pair=bkPairHtml();
 if(pair){
  var pd=document.createElement("div");pd.innerHTML=pair;
  card.insertBefore(pd.firstChild,memEl.nextSibling)}
 /* 订单行：临期折扣/定金尾款标 */
 var rows=card.querySelectorAll(".cart-item");
 rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.itemDisc&&it.origPrice){
   var md=document.createElement("div");md.className="bk-disc";
   md.textContent="临期 "+it.itemDisc+" 折 · 原价 "+money(it.origPrice)
    +" → "+money(it.price);
   nm.appendChild(md)}});
 /* 底部：退单/预订/称重/批次 + 烘焙规则 */
 var c=bkCfg();
 var foot=document.createElement("div");foot.className="bk-foot";
 foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-bk-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big" data-bk-act="cake-open">生日蛋糕预订</button>'
  +'<button class="btn big" data-bk-act="bookings-open">预订取货'
  +(bkPending().length?"（"+bkPending().length+"）":"")+'</button>'
  +'<button class="btn big" data-bk-act="batch-open">出炉批次 · 临期折扣</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">烘焙规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px;align-items:center">'
  +'<label>临期判定（小时） <input id="bk-near-hours" type="number" min="1" value="'+c.nearHours+'" style="width:70px"></label>'
  +'<label>临期折扣（折） <input id="bk-near-disc" type="number" min="1" max="10" step="0.5" value="'+c.nearDisc+'" style="width:70px"></label>'
  +'<label>定金建议（%） <input id="bk-dep-pct" type="number" min="0" max="100" value="'+c.depositPct+'" style="width:70px"></label>'
  +'<button class="btn" data-bk-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-bk-act="seed-open">一键套用烘焙分类</button></div>'
  +'<div class="muted" style="margin-top:6px">电子秤未接通（手动输重）· 价签打印机未接通 · KDS 未接通 · 真支付走现有结账通道</div>'
  +'</details>';
 card.appendChild(foot)}
/* 烘焙中心顶部面板：预订/批次总览（原中心表单保留在下方） */
function bkBakeryDecorate(){
 var viewEl=document.getElementById("view");
 if(!viewEl||viewEl.querySelector(".bk-panel"))return;
 var b=bkData();
 var todayRes=b.reservations.filter(function(r){
  return r.pickupDate===(typeof localToday==="function"?localToday():today())
   &&r.status!=="已取消"});
 var panel=document.createElement("div");
 panel.className="card bk-panel";
 panel.style.border="2px solid var(--primary)";
 panel.innerHTML='<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b style="font-size:19px">烘焙预订取货 · 出炉批次</b>'
  +'<span class="badge b-res">今日取货 '+todayRes.length+' 单</span>'
  +'<span class="badge b-busy">待制作/待取货 '+bkPending().length+' 单</span>'
  +'<span class="badge b-busy">临期批次 '+bkNearBatches().length+' 批 · '+bkCfg().nearDisc+' 折</span>'
  +'<span class="badge b-busy">KDS 未接通</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-bk-act="cake-open">新建生日蛋糕预订</button>'
  +'<button class="btn big" data-bk-act="batch-open">出炉批次 · 临期折扣</button>'
  +'<button class="btn big" data-act="go" data-v="fast">去烘焙收银</button></div>'
  +(bkPending().length?bkPending().slice(0,5).map(bkResRowHtml).join("")
    :'<p class="muted">暂无待制作/待取货预订</p>');
 var title=viewEl.querySelector(".sec-title");
 if(title&&title.nextSibling)viewEl.insertBefore(panel,title.nextSibling);
 else viewEl.insertBefore(panel,viewEl.firstChild)}

/* ---------- 退单直达（只烘焙，输单号/手机号） ---------- */
function bkFindBills(q){
 q=String(q||"").trim();
 var todayBills=(S.bills||[]).filter(function(b){
  return billBizDate(b)===today()});
 if(!q)return todayBills.slice(0,8);
 var hit=(S.bills||[]).filter(function(b){
  return b.id===q||String(b.id).slice(-6)===q
   ||(b.memberPhone&&b.memberPhone===q)
   ||(b.seqNo!=null&&String(b.seqNo)===q)});
 if(hit.length)return hit.slice(0,8);
 return todayBills.filter(function(b){
  return String(b.id).indexOf(q)>=0
   ||(b.memberPhone||"").indexOf(q)>=0
   ||(b.memberName||"").indexOf(q)>=0}).slice(0,8)}
function bkBillRowsHtml(bills){
 if(!bills.length)return '<div class="muted">没找到账单，核对单号再查</div>';
 return bills.map(function(b){
  return '<div class="card" style="margin-top:10px"><div class="row" style="align-items:center">'
   +'<b>'+esc(b.id)+'</b><span class="muted">'+esc(b.time||"")+' · '
   +esc(b.method||"")+(b.memberName?" · "+esc(b.memberName):"")+'</span>'
   +'<span class="grow"></span><b class="money">'+money(b.paid)+'</b>'
   +(b.voided?'<span class="badge" style="background:#fee4e2;color:#b42318">已退单</span>':"")
   +'</div>'
   +(b.items||[]).map(function(i,idx){
     var dis=i.status==="returned"||isGiftItem(i)||b.voided;
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
      +'<span class="grow">'+esc(i.name)
      +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
      +(i.status==="returned"?' <span class="muted">已退</span>':"")
      +'</span><span>x'+i.qty+'</span>'
      +'<span class="money" style="width:80px;text-align:right">'+money(i.price*i.qty)+'</span>'
      +(dis?"":'<button class="btn" data-bk-act="return-pick" data-id="'+b.id
        +'" data-idx="'+idx+'">退这件</button>')
      +'</div>'}).join("")
   +(b.voided?"":'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-bk-act="return-all" data-id="'+b.id+'">整单退单</button></div>')
   +'</div>'}).join("")}
function bkReturnOpen(){
 showModal("<h2>退单 · 输单号</h2>"
  +'<div class="row"><input id="bk-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-bk-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退单原因</span>'
  +'<select id="bk-ret-reason">'
  +["客人取消","买错","质量","过期","蛋糕预订取消","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="bkRetRes" style="margin-top:6px">'
  +bkBillRowsHtml(bkFindBills(""))+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("bk-ret-q");if(inp)inp.focus()}

/* ---------- 交班烘焙汇总 ---------- */
function bkSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var items=0,weighed=0,drinks=0,memberOrders=0,amt=0;
 var deposit=0,tail=0,nearDiscAmt=0;
 bills.forEach(function(b){
  amt=bkR2(amt+(b.paid||0));
  if(b.memberId||b.memberPhone)memberOrders++;
  var r=b.bakery||{};
  items+=r.items!=null?r.items:bkCount(b.items||[]);
  weighed+=r.weighed!=null?r.weighed
   :bkItems(b.items||[]).filter(bkIsWeighedLine).length;
  drinks+=r.drinks!=null?r.drinks
   :bkItems(b.items||[]).filter(bkIsDrinkLine).length;
  deposit=bkR2(deposit+(r.deposit!=null?r.deposit:bkCakeLineAmt(b.items||[],"deposit")));
  tail=bkR2(tail+(r.tail!=null?r.tail:bkCakeLineAmt(b.items||[],"tail")));
  nearDiscAmt=bkR2(nearDiscAmt+(r.nearDiscAmt||0))});
 var returns=(S.bills||[]).filter(function(b){
  return billBizDate(b)===today()&&(b.voided||(b.refundAmt||0)>0)});
 var todayStr=(typeof localToday==="function"?localToday():today());
 return{orders:bills.length,amt:amt,items:items,weighed:weighed,
  drinks:drinks,memberOrders:memberOrders,
  deposit:deposit,tail:tail,nearDiscAmt:nearDiscAmt,
  bookingsToday:bkData().reservations.filter(function(r){
   return r.pickupDate===todayStr&&r.status!=="已取消"}).length,
  pending:bkPending().length,
  nearBatches:bkNearBatches().length,
  returns:returns.length,
  returnAmt:bkR2(returns.reduce(function(s,b){return s+(b.refundAmt||b.voidedAmt||0)},0)),
  holds:(S.holds||[]).length}}
function bkSummaryHtml(){
 var s=bkSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card bk-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">烘焙交班检查</h3>'
  +row("烘焙 "+s.orders+" 单 · "+s.items+" 件",money(s.amt))
  +row("称重散装 "+s.weighed+" 件 · 现做饮品 "+s.drinks+" 杯","")
  +row("蛋糕定金已收",money(s.deposit))
  +row("蛋糕尾款已收",money(s.tail))
  +row("今日取货 "+s.bookingsToday+" 单 · 待制作/待取货 "+s.pending+" 单",
   s.pending?'<span style="color:#b42318">交班交代</span>':"无")
  +row("临期批次 "+s.nearBatches+" 批 · 临期折扣让利",money(s.nearDiscAmt))
  +row("会员单 "+s.memberOrders+" 单 · 退单 "+s.returns+" 单",money(s.returnAmt))
  +row("挂单 "+s.holds+" 单",s.holds?'<span style="color:#b42318">交班前确认</span>':"无")
  +'</div>'}

/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!bkOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 if(act==="fast-hold"){
  var snap={memberId:S.bakeryMemberId||"",note:S.fastNote||"",
   holds:(S.holds||[]).map(function(h){return h.id})};
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.memberId=snap.memberId;nh.fastNote=snap.note;
    nh.bakery=true;S.bakeryMemberId="";save()}},0)}
 if(act==="hold-resume"){
  var hid=actEl.getAttribute("data-id");
  var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
  if(hd&&hd.fast)setTimeout(function(){
   if(hd.memberId)S.bakeryMemberId=hd.memberId;
   if(hd.fastNote!=null)S.fastNote=hd.fastNote;
   save();render()},0)}
 /* 产品格点击：称重弹手动输重、饮品弹规格、过期批次拦截 */
 if(act==="add-fast"&&actEl){
  var d0=dishById(actEl.getAttribute("data-id"));
  if(d0&&(d0.weighed||bkIsDrinkDish(d0)||bkExpiredOnly(d0))){
   e.stopPropagation();e.preventDefault();
   if(bkExpiredOnly(d0)){toast(d0.name+" 批次已过期，不能售卖，先下架");return}
   if(d0.weighed)bkWeighOpen(d0);else bkDrinkOpen(d0);
   return}}
 var el=e.target.closest?e.target.closest("[data-bk-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-bk-act");
 e.stopPropagation();e.preventDefault();
 if(a==="plu-go"){
  var v=(document.getElementById("bk-plu")||{}).value||"";
  bkPluAdd(v);
  var pi=document.getElementById("bk-plu");if(pi)pi.value=""}
 else if(a==="seed-open")bkSeedOpen();
 else if(a==="seed-apply")bkSeedApply();
 else if(a==="mem-pick"){S.bakeryMemberId=el.getAttribute("data-id");
  save();render();
  var m=bkMember();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.bakeryMemberId="";save();render()}
 else if(a==="weigh-quick"){
  _bkWeigh.jin=parseFloat(el.getAttribute("data-v"))||0.5;bkWeighRender()}
 else if(a==="weigh-do")bkWeighDo();
 else if(a==="pair-add"){
  var pd=dishById(el.getAttribute("data-id"));if(pd)bkDrinkOpen(pd)}
 else if(a==="drink-opt"){
  var g=el.getAttribute("data-g"),val=el.getAttribute("data-v");
  if(g==="温度")_bkDrink.temp=val;
  else if(g==="甜度")_bkDrink.sweet=val;
  else if(g==="杯型")_bkDrink.size=val;
  bkDrinkRender()}
 else if(a==="drink-do")bkDrinkDo();
 else if(a==="cake-open")bkCakeOpen();
 else if(a==="cake-save")bkCakeSave();
 else if(a==="bookings-open")bkBookingsOpen();
 else if(a==="res-tail"){
  var r1=bkData().reservations.filter(function(r){
   return r.id===el.getAttribute("data-id")})[0];
  if(r1)bkResTailAdd(r1)}
 else if(a==="res-next"||a==="res-cancel"){
  var r2=bkData().reservations.filter(function(r){
   return r.id===el.getAttribute("data-id")})[0];
  if(r2){
   if(a==="res-cancel")r2.status="已取消";
   else r2.status=r2.status==="待制作"?"制作中"
    :r2.status==="制作中"?"待取货":"已取货";
   if(typeof log==="function")log("蛋糕预订",r2.customer+" "+r2.cake+" → "+r2.status);
   save();render();
   if(view==="bakery")closeModal();else bkBookingsOpen();
   toast(r2.cake+"："+r2.status)}}
 else if(a==="batch-open")bkBatchOpen();
 else if(a==="batch-register")bkBatchRegister();
 else if(a==="batch-add")bkBatchAdd(el.getAttribute("data-id"));
 else if(a==="batch-sold"||a==="batch-del"){
  var b=bkData();
  if(a==="batch-sold"){
   var bs=b.batches.filter(function(x){return x.id===el.getAttribute("data-id")})[0];
   if(bs){bs.status="已售完";toast(bs.item+" 已售完")}}
  else{b.batches=b.batches.filter(function(x){
   return x.id!==el.getAttribute("data-id")});toast("批次已下架")}
  save();bkBatchOpen();render()}
 else if(a==="return-open")bkReturnOpen();
 else if(a==="return-search"){
  var q=(document.getElementById("bk-ret-q")||{}).value||"";
  document.getElementById("bkRetRes").innerHTML=bkBillRowsHtml(bkFindBills(q))}
 else if(a==="return-pick"||a==="return-all"){
  var reason=(document.getElementById("bk-ret-reason")||{}).value||"其他";
  S._bkVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(x){
   return x.id===el.getAttribute("data-id")})[0];
  if(bill)billVoidModal(bill)}
 else if(a==="cfg-save"){
  var c=bkCfg();
  c.nearHours=Math.max(1,parseFloat((document.getElementById("bk-near-hours")||{}).value)||6);
  c.nearDisc=Math.min(10,Math.max(1,parseFloat((document.getElementById("bk-near-disc")||{}).value)||7));
  c.depositPct=Math.min(100,Math.max(0,parseFloat((document.getElementById("bk-dep-pct")||{}).value)||0));
  save();render();toast("烘焙规则已保存")}
},true);
document.addEventListener("keydown",function(e){
 if(!bkOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="bk-plu"){
  e.preventDefault();e.stopPropagation();
  var v=e.target.value;e.target.value="";bkPluAdd(v)}
 else if(e.target.id==="bk-ret-q"){
  e.preventDefault();
  document.getElementById("bkRetRes").innerHTML
   =bkBillRowsHtml(bkFindBills(e.target.value))}
 else if(e.target.id==="bk-weigh-jin"||e.target.id==="bk-weigh-gram"){
  e.preventDefault();bkWeighDo()}
},true);

/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{bkDecorate()}catch(e){console.error("bkDecorate",e)}return r};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(bkOn()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   if(S.bakeryMemberId&&memberById(S.bakeryMemberId)&&!co.memberId){
    co.memberId=S.bakeryMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   /* 柜台自取：服务费/餐具费/打包费/配送费/小费隐藏清零 */
   ["co-service-pct","co-tableware","co-pack","co-delivery","co-tip"]
    .forEach(function(id){
     var el=document.getElementById(id);
     if(el){el.value=0;var l=el.closest("label");
      if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf("烘焙")<0)
    head.textContent=head.textContent+" · 烘焙";
   var dep=bkCakeLineAmt(order,"deposit"),tail=bkCakeLineAmt(order,"tail");
   var noteEl=document.getElementById("co-note");
   if(noteEl)noteEl.value=["烘焙",
    dep?"蛋糕定金 "+money(dep):"",
    tail?"蛋糕尾款 "+money(tail):"",
    bkItems(order).some(bkIsWeighedLine)?"称重散装":"",
    bkItems(order).some(bkIsDrinkLine)?"现做饮品":"",
    bkItems(order).some(function(i){return i.itemDisc})?"临期折扣":"",
    S.fastNote||""].filter(Boolean).join(" · ");
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("bk checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isBk=bkOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var before=isBk?(S.bills||[]).length:0;
 var beforeId=isBk&&S.bills[0]?S.bills[0].id:"";
 var r=_finish.apply(this,arguments);
 try{
  if(isBk&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0],items=bkItems(bill.items||[]);
   bill.bakery={items:bkCount(bill.items||[]),
    weighed:items.filter(bkIsWeighedLine).length,
    drinks:items.filter(bkIsDrinkLine).length,
    deposit:bkCakeLineAmt(bill.items||[],"deposit"),
    tail:bkCakeLineAmt(bill.items||[],"tail"),
    nearDiscAmt:bkR2(items.filter(function(i){return i.itemDisc&&i.origPrice})
     .reduce(function(s,i){return s+(i.origPrice-i.price)*i.qty},0)),
    memberId:bill.memberId||""};
   /* 定金/尾款结账后回写预订状态 */
   items.forEach(function(i){
    if(!i.bkResId)return;
    var res=bkData().reservations.filter(function(x){return x.id===i.bkResId})[0];
    if(!res)return;
    if(i.bkKind==="deposit"){res.depositPaid=true;res.depositInCart=false}
    if(i.bkKind==="tail"){res.tailPaid=true;res.tailInCart=false;
     if(res.status==="制作中")res.status="待取货"}});
   bkData().reservations.forEach(function(res){
    if(res.tailInCart&&bill.bakery.tail>0
     &&!items.some(function(i){return i.bkResId===res.id})){
     res.tailPaid=true;res.tailInCart=false}});
   S.bakeryMemberId="";
   save();render();
   showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · 烘焙</div>'
    +'<div style="font-size:64px;font-weight:800;line-height:1.2">'
    +money(bill.paid)+'</div>'
    +'<div style="font-size:18px">'+bill.bakery.items+' 件'
    +(bill.bakery.deposit>0?' · 蛋糕定金 '+money(bill.bakery.deposit):"")
    +(bill.bakery.tail>0?' · 蛋糕尾款 '+money(bill.bakery.tail):"")
    +' · '+esc(bill.method||"")
    +(bill.change>0?' · 找零 '+money(bill.change):"")+'</div>'
    +'<div class="muted" style="margin-top:6px">'+esc(bill.id)+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
   setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功 · 烘焙")>=0)closeModal()},3000);
  }
 }catch(e){console.error("bk finish",e)}
 return r};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(bkOn()){
  var s=bkSummary();
  if(s.holds>0||s.pending>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">挂单 <b>'+s.holds+' 单</b> · 待制作/待取货蛋糕 <b>'
    +s.pending+' 单</b>。</p>'
    +bkSummaryHtml()
    +'<p>'+(isDaily
      ?"先处理挂单，再日结；待取货蛋糕交代清楚。"
      :"挂单和待取货蛋糕可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
  return false}
 return _unsettled.apply(this,arguments)};

var _handoverModal=window.handoverModal;
window.handoverModal=function(){
 var r=_handoverModal.apply(this,arguments);
 try{
  if(bkOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",bkSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",bkSummaryHtml())}}
 }catch(e){console.error("bk handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(bkOn()){
   var s=bkSummary();
   txt+="\n烘焙 "+s.orders+"单 "+s.items+"件 "+money(s.amt)
    +"\n称重散装 "+s.weighed+"件 现做饮品 "+s.drinks+"杯 会员单 "+s.memberOrders+"单"
    +"\n蛋糕定金 "+money(s.deposit)+" 尾款 "+money(s.tail)
    +" 今日取货 "+s.bookingsToday+"单 待制作/待取货 "+s.pending+"单"
    +"\n临期批次 "+s.nearBatches+"批 临期让利 "+money(s.nearDiscAmt)
    +" 退单 "+s.returns+"单 "+money(s.returnAmt)+" 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&(b.bakery||bkOn())){
   txt=txt.split("\n").filter(function(l){
    return !/桌台:|堂食/.test(l)}).join("\n");
   var extra="烘焙 "+bkCount(b.items||[])+" 件"
    +(bkCakeLineAmt(b.items||[],"deposit")>0
      ?" · 蛋糕定金 "+money(bkCakeLineAmt(b.items||[],"deposit")):"")
    +(bkCakeLineAmt(b.items||[],"tail")>0
      ?" · 蛋糕尾款 "+money(bkCakeLineAmt(b.items||[],"tail")):"");
   if(txt.indexOf(extra)<0)txt=txt.replace(/\n(?=[^\n]*$)/,"\n"+extra+"\n");
   if(b.voidReason&&txt.indexOf("退单原因")<0)
    txt+="\n退单原因："+b.voidReason}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._bkVoidReason){
    b.voidReason=S._bkVoidReason;S._bkVoidReason="";save()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.bk-on [data-act=go][data-v=biz],body.bk-on [data-act=go][data-v=reserve],"
+"body.bk-on [data-act=go][data-v=call],body.bk-on [data-act=go][data-v=delivery],"
+"body.bk-on #waitTopBtn{display:none!important}"
+".bk-topbar{display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap}"
+".bk-topbar input{min-height:56px;font-size:18px;padding:0 14px;min-width:220px}"
+".bk-code{display:block;font-size:13px;margin-top:4px}"
+".bk-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".bk-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".bk-mem input{min-height:44px;font-size:16px}"
+".bk-pair{border:1.5px solid #e5d5ae;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".bk-pair .btn{min-height:44px}"
+".bk-disc{color:#b45309;font-weight:700;font-size:14px;margin-top:2px}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.BK={cfg:bkCfg,pluAdd:bkPluAdd,summary:bkSummary,
 seedPlan:bkSeedPlan,seedApply:bkSeedApply,catHidden:bkCatHidden,
 weighOpen:bkWeighOpen,drinkOpen:bkDrinkOpen,cakeOpen:bkCakeOpen,
 bookingsOpen:bkBookingsOpen,batchOpen:bkBatchOpen,batchState:bkBatchState,
 findBills:bkFindBills,returnOpen:bkReturnOpen,pending:bkPending};
try{bkDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("bk-on",bkOn());
  if(bkOn()&&typeof view!=="undefined"&&view==="store")bkIsolate();
 }catch(e){}
},1000);
}
var _bkTries=0,_bkIv=setInterval(function(){
 _bkTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_bkIv);
  try{bkBoot()}catch(e){console.error("bk boot",e)}}
 else if(_bkTries>200)clearInterval(_bkIv);
},100);
})();
