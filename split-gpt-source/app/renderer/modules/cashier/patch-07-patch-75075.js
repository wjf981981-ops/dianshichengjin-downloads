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

/* ---------- 会员条 ---------- */
function rtMember(){return S.retailMemberId?memberById(S.retailMemberId):null}
function rtMemBarHtml(){
 var m=rtMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="rt-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-rt-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="rt-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="rtMemInput(this.value)">'
  +'</div><div id="rtMemRes"></div></div>'}
window.rtMemInput=function(v){
 var box=document.getElementById("rtMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-rt-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

/* ---------- 促销（复用原营销活动引擎 promoSaving） ---------- */
function rtPromoBest(){
 try{
  if(typeof promoSaving!=="function"||!Array.isArray(S.promos))return null;
  var sub=orderTotal(S.fastCart||[]);
  if(sub<=0)return null;
  var ctx={items:S.fastCart||[],member:rtMember(),table:null,deliveryFee:0};
  var best=null;
  S.promos.forEach(function(p){
   var off=promoSaving(p,sub,ctx);
   if(off>0&&(!best||off>best.off))best={promo:p,off:off}});
  if(S.retailPromoId){
   var sel=S.promos.filter(function(p){return p.id===S.retailPromoId})[0];
   if(sel){var so=promoSaving(sel,sub,ctx);
    if(so>0)return{promo:sel,off:so,selected:true}}}
  return best}catch(e){return null}}
function rtPromoOpen(){
 var sub=orderTotal(S.fastCart||[]);
 var ctx={items:S.fastCart||[],member:rtMember(),table:null,deliveryFee:0};
 var list=(S.promos||[]).filter(function(p){
  return typeof promoActiveNow!=="function"||promoActiveNow(p,null)});
 var hasSeed=(S.promos||[]).some(function(p){return p.id==="rt-promo-30-5"});
 showModal("<h2>促销</h2>"
  +(list.length?list.map(function(p){
    var off=(typeof promoSaving==="function"&&sub>0)?promoSaving(p,sub,ctx):0;
    return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:center">'
     +'<span class="grow"><b>'+esc(p.name)+'</b> <span class="muted">'+esc(p.type||"")
     +(p.threshold?" · 满"+money(p.threshold):"")
     +(p.amount?" 减"+money(p.amount):"")+'</span></span>'
     +(off>0?'<b class="money">-'+money(off)+'</b>'
       +'<button class="btn pri" data-rt-act="promo-pick" data-id="'+p.id+'">用这个</button>'
       :'<span class="muted">未达条件</span>')
     +'</div>'}).join("")
   :'<div class="muted">暂无进行中促销</div>')
  +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +(hasSeed?"":'<button class="btn pri big" data-rt-act="promo-seed">开满30减5</button>')
  +'</div>',true)}
function rtPromoSeed(){
 if(!Array.isArray(S.promos))S.promos=[];
 if(S.promos.some(function(p){return p.id==="rt-promo-30-5"}))return;
 S.promos.push({id:"rt-promo-30-5",name:"零售满30减5",type:"满减",
  desc:"满30减5",scope:"全场",channel:"自提",threshold:30,amount:5,
  discount:0,on:true,autoApply:false,stackCoupon:false,stackMember:true,
  stackAsset:true,stackDish:true,audience:"全部顾客",storeScope:"全部门店"});
 S.retailPromoId="rt-promo-30-5";
 save();closeModal();render();toast("促销已开：满30减5")}

/* ---------- 条码/扫码输入（扫码枪硬件未接通：键盘楔入/手动回车） ---------- */
function rtFindDish(q){
 q=String(q||"").trim();if(!q)return null;
 return S.dishes.filter(function(x){
   return x.barcode&&String(x.barcode)===q})[0]
  ||S.dishes.filter(function(x){return x.name===q})[0]||null}
function rtScanAdd(raw){
 var q=String(raw||"").trim();if(!q)return;
 var qty=1,m=q.match(/^(\d+)\s*[*xX]\s*(.+)$/)||q.match(/^(.+?)\s*[*xX]\s*(\d+)$/);
 if(m&&!/^\d{13}$/.test(q)){
  if(/^\d+$/.test(m[1])){qty=parseInt(m[1],10);q=m[2].trim()}
  else{qty=parseInt(m[2],10);q=m[1].trim()}
  qty=Math.max(1,Math.min(rtCfg().qtyMax,qty||1))}
 /* 称重条码走原解析（PLU+重量/金额） */
 if(typeof parseWeighBarcode==="function"&&parseWeighBarcode(q)){
  if(typeof fastScanAdd==="function"){fastScanAdd(q);rtScanFocus();return}}
 var d=rtFindDish(q);
 if(!d){
  var cands=S.dishes.filter(function(x){
   return x.name.indexOf(q)>=0
    ||(x.barcode&&String(x.barcode).indexOf(q)>=0)}).slice(0,12);
  if(cands.length===1)d=cands[0];
  else if(cands.length>1){rtScanCandidates(q,cands);return}
  else{toast("没找到这个条码/商品："+q);rtScanFocus(true);return}}
 if(d.soldout){toast(d.name+" 已售罄");return}
 if(typeof retailGuard==="function"&&!retailGuard(d))return;
 if(d.weighed&&typeof weighModal==="function"){weighModal(d,"fast");return}
 if(d.combo&&typeof comboModal==="function"){comboModal(d,"fast");return}
 addToOrder(S.fastCart,d,qty,"",0,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();render();toast(d.name+" x"+qty+" 已加入");rtScanFocus()}
function rtScanCandidates(q,cands){
 showModal("<h2>选商品 · "+esc(q)+"</h2>"
  +cands.map(function(d){
   return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:center">'
    +'<span class="grow"><b>'+esc(d.name)+'</b> <span class="muted">'+esc(d.cat||"")
    +(d.barcode?" · "+esc(d.barcode):"")+'</span></span>'
    +'<b class="money">'+money(d.price)+'</b>'
    +'<button class="btn pri" data-rt-act="scan-pick" data-id="'+d.id+'"'
    +(d.soldout?" disabled":"")+'>'+(d.soldout?"已售罄":"加入")+'</button></div>'}).join("")
  +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true)}
function rtScanFocus(select){
 setTimeout(function(){
  var inp=document.getElementById("rt-scan");
  if(inp){inp.focus();if(select)inp.select()}},60)}

/* ---------- 数量 / 改价（权限） ---------- */
var _rtLine=null;
function rtLine(key){return (S.fastCart||[]).filter(function(i){
 return i.key===key})[0]||null}
function rtQtyOpen(key){
 var it=rtLine(key);if(!it)return;_rtLine={key:key,qty:it.qty};
 rtQtyRender()}
function rtQtyRender(){
 var it=rtLine(_rtLine.key);if(!it)return;
 showModal("<h2>改数量 · "+esc(it.name)+"</h2>"
  +'<div class="row" style="align-items:center;gap:12px;justify-content:center;margin:16px 0">'
  +'<button class="btn big" data-rt-act="qty-step" data-d="-1" style="min-width:64px;font-size:24px">−</button>'
  +'<input id="rt-qty-in" type="number" min="1" max="'+rtCfg().qtyMax+'" value="'+_rtLine.qty
  +'" aria-label="数量" style="width:120px;height:64px;font-size:28px;text-align:center">'
  +'<button class="btn big" data-rt-act="qty-step" data-d="1" style="min-width:64px;font-size:24px">＋</button></div>'
  +'<div class="row" style="justify-content:center;gap:8px">'
  +[1,2,3,5,10].map(function(n){
    return '<button class="btn big" data-rt-act="qty-set" data-n="'+n+'">'+n+'</button>'}).join("")
  +'</div><div class="muted" style="text-align:center;margin-top:10px">'
  +money(it.price)+' × '+_rtLine.qty+' = <b class="money">'
  +money(rtR2(it.price*_rtLine.qty))+'</b></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-rt-act="qty-do">确认数量</button></div>')}
function rtQtyDo(){
 var it=rtLine(_rtLine.key);if(!it)return;
 var v=parseInt((document.getElementById("rt-qty-in")||{}).value,10);
 if(!(v>0)){toast("数量填 1 以上");return}
 it.qty=Math.min(rtCfg().qtyMax,v);
 save();closeModal();render();toast(it.name+" 数量 "+it.qty)}
function rtPriceOpen(key){
 var it=rtLine(key);if(!it)return;_rtLine={key:key};
 var can=rtCanPrice();
 showModal("<h2>改价 · "+esc(it.name)+"</h2>"
  +'<div class="row" style="align-items:center;gap:10px">'
  +'<span>原价 <b class="money">'+money(it.basePrice!=null?it.basePrice:it.price)+'</b></span>'
  +'<span>现价 <b class="money">'+money(it.price)+'</b></span>'
  +(can?'<span class="badge b-free">店长权限</span>'
       :'<span class="badge" style="background:#fee4e2;color:#b42318">需店长权限</span>')
  +'</div>'
  +'<label class="f" style="margin-top:12px"><span>新单价（元）</span>'
  +'<input id="rt-price-in" type="number" min="0" step="0.01" value="'+it.price
  +'" aria-label="新单价" style="height:56px;font-size:24px"'+(can?"":" disabled")+'></label>'
  +'<label class="f"><span>改价原因</span><select id="rt-price-reason"'+(can?"":" disabled")+'>'
  +["临期","破损","标价错误","促销","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +(can?"":'<div class="rt-missing">当前账号没有改价权限，请店长登录后改价</div>')
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-rt-act="price-do"'+(can?"":" disabled")+'>确认改价</button></div>')}
function rtPriceDo(){
 if(!rtCanPrice()){toast("没有改价权限，请店长登录");return}
 var it=rtLine(_rtLine.key);if(!it)return;
 var v=parseFloat((document.getElementById("rt-price-in")||{}).value);
 if(!(v>=0)||!isFinite(v)){toast("新单价填 0 或正数");return}
 v=rtR2(v);
 var reason=(document.getElementById("rt-price-reason")||{}).value||"其他";
 var from=it.price;
 it.retailPriceChange={from:from,to:v,reason:reason,
  by:(typeof loginPersonName==="function"&&loginPersonName())||"",
  at:new Date().toLocaleString("zh-CN",{hour12:false})};
 it.price=v;it.priceLabel="改价·"+reason;
 log("零售改价",it.name+" "+money(from)+"→"+money(v)+" · "+reason);
 save();closeModal();render();
 toast(it.name+" 已改价 "+money(v)+"（"+reason+"）")}

/* ---------- 购物袋（小/中/大） ---------- */
function rtBagAdd(size){
 var c=rtCfg();
 var price=size==="小"?c.bagSmall:size==="大"?c.bagLarge:c.bagMid;
 var name="购物袋（"+size+"）";
 var ex=(S.fastCart||[]).filter(function(i){
  return i.name===name&&i.status==="new"&&i.price===price})[0];
 if(ex)ex.qty++;
 else S.fastCart.push({key:uid("i"),dishId:"",name:name,price:price,
  basePrice:price,qty:1,note:"购物袋",status:"new",weight:0,retailBag:size});
 save();render();toast(name+" "+money(price)+" 已加入")}

/* ---------- 收银屏装饰（左分类/中商品/右收银单） ---------- */
function rtDecorate(){
 document.body.classList.toggle("rt-on",rtOn());
 if(!rtOn())return;
 rtIsolate();
 if(typeof view==="undefined"||view!=="fast")return;
 /* 堂食/外带不适用：零售页不留类型键/叫号 */
 document.querySelectorAll('[data-act="fast-type"],[data-act="fast-call-open"]')
  .forEach(function(b){rtHideEl(b)});
 var main=document.querySelector("#view .order-main");
 if(main&&!main.querySelector(".rt-scanbar")){
  var bar=document.createElement("div");
  bar.className="rt-scanbar";
  bar.innerHTML='<input id="rt-scan" class="grow" autocomplete="off"'
   +' placeholder="扫条码 / 输条码回车（3*条码 改数量）" aria-label="条码输入">'
   +'<button class="btn pri big" data-rt-act="scan-go">扫码入单</button>'
   +'<button class="btn big" data-act="retail-price">查价</button>'
   +'<span class="badge b-busy">扫码枪未接通</span>';
  main.insertBefore(bar,main.firstChild)}
 /* 分类/商品隔离 */
 var catReset=false;
 document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&rtCatHidden(c)){rtHideEl(b);
   if(b.classList.contains("on"))catReset=true}});
 document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(!d)return;
  if(rtCatHidden(d.cat)){rtHideEl(b);return}
  if(!b.querySelector(".rt-code")){
   var s=document.createElement("span");s.className="rt-code muted";
   s.textContent=(d.barcode?String(d.barcode):"未绑条码")
    +(d.member!=null&&d.member<d.price?" · 会员 "+money(d.member):"")
    +(d.weighed?" · 称重":"");
   b.appendChild(s)}});
 if(catReset&&typeof fastCat!=="undefined"){fastCat="";render();return}
 var card=document.querySelector("#view .card.cart");
 if(!card||card.querySelector(".rt-mem"))return;
 /* 称重面板标未接通 */
 card.querySelectorAll("b").forEach(function(b){
  if(b.textContent.trim()==="零售 · 称重条码"
   &&!b.parentElement.querySelector(".rt-scale-badge")){
   var sp=document.createElement("span");
   sp.className="badge b-busy rt-scale-badge";
   sp.textContent="电子秤未接通 · 手动输重";
   b.parentElement.appendChild(sp)}});
 var h3=card.querySelector("h3");
 var mem=document.createElement("div");mem.innerHTML=rtMemBarHtml();
 var memEl=mem.firstChild;
 if(h3&&h3.nextSibling)card.insertBefore(memEl,h3.nextSibling);
 else card.appendChild(memEl);
 /* 购物袋 / 促销行（替代堂食外带） */
 var c=rtCfg(),bags=rtBags(S.fastCart||[]),best=rtPromoBest();
 var bp=document.createElement("div");bp.className="rt-bagpromo";
 bp.innerHTML='<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b>购物袋</b>'
  +[["小",c.bagSmall],["中",c.bagMid],["大",c.bagLarge]].map(function(x){
    return '<button class="btn" data-rt-act="bag" data-s="'+x[0]+'">'
     +x[0]+" "+money(x[1])+'</button>'}).join("")
  +(bags.n?'<span class="badge b-free">已加 '+bags.n+' 个 · '+money(bags.amt)+'</span>':"")
  +'</div><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px">'
  +'<b>促销</b>'
  +(best?'<span class="badge b-res">'+esc(best.promo.name)+' 预计 -'+money(best.off)+'</span>'
        :'<span class="muted">暂无可用促销</span>')
  +'<button class="btn" data-rt-act="promo-open">促销</button>'
  +(rtHeated(S.fastCart||[])?'<span class="badge b-busy">加热 '
    +rtHeated(S.fastCart||[])+' 件</span>':"")
  +'</div>';
 card.insertBefore(bp,memEl.nextSibling);
 /* 订单行：条码/会员价/改价标 + 改量/改价 */
 var rows=card.querySelectorAll(".cart-item"),m=rtMember();
 rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  var d=it.dishId?dishById(it.dishId):null;
  var meta=[];
  if(d&&d.barcode)meta.push(String(d.barcode));
  if(m&&d&&d.member!=null&&d.member<it.price)meta.push("会员价 "+money(d.member));
  if(it.weight)meta.push(it.weight+"斤");
  if(meta.length){
   var md=document.createElement("div");md.className="muted";
   md.textContent=meta.join(" · ");nm.appendChild(md)}
  if(it.retailPriceChange){
   var pc=document.createElement("div");pc.className="rt-pricechg";
   pc.textContent="改价 "+money(it.retailPriceChange.from)+"→"
    +money(it.retailPriceChange.to)+" · "+it.retailPriceChange.reason;
   nm.appendChild(pc)}
  if(it.status!=="returned"&&!isGiftItem(it)){
   var ops=document.createElement("div");ops.className="row rt-lineops";
   ops.innerHTML='<button class="btn" data-rt-act="qty-open" data-k="'+esc(it.key)+'">改量</button>'
    +'<button class="btn" data-rt-act="price-open" data-k="'+esc(it.key)+'">改价</button>';
   nm.appendChild(ops)}
 });
 /* 底部：退货/换货直达（只零售）+ 零售规则 */
 var foot=document.createElement("div");foot.className="rt-foot";
 foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-rt-act="return-open">退货 · 输单号</button>'
  +'<button class="btn big" data-rt-act="exchange-open">换货 · 输单号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">零售规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px;align-items:center">'
  +'<label>购物袋 小 <input id="rt-bag-s" type="number" min="0" step="0.1" value="'+c.bagSmall+'" style="width:76px"></label>'
  +'<label>中 <input id="rt-bag-m" type="number" min="0" step="0.1" value="'+c.bagMid+'" style="width:76px"></label>'
  +'<label>大 <input id="rt-bag-l" type="number" min="0" step="0.1" value="'+c.bagLarge+'" style="width:76px"></label>'
  +'<label class="row" style="gap:6px"><input id="rt-price-boss" type="checkbox"'
  +(c.priceBossOnly?" checked":"")+'>改价要店长权限</label>'
  +'<button class="btn" data-rt-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-rt-act="seed-open">一键套用零售分类</button></div>'
  +'<div class="muted" style="margin-top:6px">扫码枪未接通 · 电子秤未接通 · 真支付走现有结账通道</div>'
  +'</details>';
 card.appendChild(foot)}

/* ---------- 退货 / 换货直达（只零售，输单号/手机号） ---------- */
function rtFindBills(q){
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
function rtBillRowsHtml(bills,mode){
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
      +(dis?"":mode==="exchange"
        ?'<button class="btn" data-rt-act="exchange-pick" data-id="'+b.id
         +'" data-idx="'+idx+'">换这件</button>'
        :'<button class="btn" data-rt-act="return-pick" data-id="'+b.id
         +'" data-idx="'+idx+'">退这件</button>')
      +'</div>'}).join("")
   +(b.voided?"":mode==="return"
     ?'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
      +' data-rt-act="return-all" data-id="'+b.id+'">整单退货</button></div>'
     :"")
   +'</div>'}).join("")}
function rtReturnOpen(){
 showModal("<h2>退货 · 输单号</h2>"
  +'<div class="row"><input id="rt-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-rt-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退货原因</span>'
  +'<select id="rt-ret-reason">'
  +["质量","破损","买错","过期","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="rtRetRes" style="margin-top:6px">'
  +rtBillRowsHtml(rtFindBills(""),"return")+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("rt-ret-q");if(inp)inp.focus()}
function rtExchangeOpen(){
 showModal("<h2>换货 · 输单号</h2>"
  +'<div class="row"><input id="rt-ex-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-rt-act="exchange-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>换货原因</span>'
  +'<select id="rt-ex-reason">'
  +["破损","质量","买错规格","过期","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="rtExRes" style="margin-top:6px">'
  +rtBillRowsHtml(rtFindBills(""),"exchange")+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("rt-ex-q");if(inp)inp.focus()}
var _rtExchange=null;
function rtExchangePick(billId,idx){
 var b=(S.bills||[]).filter(function(x){return x.id===billId})[0];
 if(!b||!b.items[idx])return;
 var reason=(document.getElementById("rt-ex-reason")||{}).value||"其他";
 _rtExchange={billId:billId,idx:idx,reason:reason};
 var old=b.items[idx];
 showModal("<h2>换货 · "+esc(old.name)+"</h2>"
  +'<div class="muted">原商品 '+esc(old.name)+' x'+old.qty+' · '
  +money(old.price*old.qty)+' · 原因 '+esc(reason)+'</div>'
  +'<div class="row" style="margin-top:12px"><input id="rt-ex-new-q" class="grow"'
  +' autocomplete="off" placeholder="扫/输换成商品条码或商品名" style="height:52px;font-size:19px">'
  +'<button class="btn pri big" data-rt-act="exchange-new-search">查找</button></div>'
  +'<div id="rtExNewRes" style="margin-top:10px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true);
 var inp=document.getElementById("rt-ex-new-q");if(inp)inp.focus()}
function rtExchangeNewSearch(){
 var q=((document.getElementById("rt-ex-new-q")||{}).value||"").trim();
 var box=document.getElementById("rtExNewRes");if(!box)return;
 var d=rtFindDish(q);
 var list=d?[d]:S.dishes.filter(function(x){
  return x.name.indexOf(q)>=0
   ||(x.barcode&&String(x.barcode).indexOf(q)>=0)}).slice(0,10);
 var b=(S.bills||[]).filter(function(x){return x.id===_rtExchange.billId})[0];
 var old=b?b.items[_rtExchange.idx]:null;
 box.innerHTML=list.length?list.map(function(x){
  var diff=old?rtR2(x.price-old.price):0;
  return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:center">'
   +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.cat||"")
   +(x.barcode?" · "+esc(x.barcode):"")+'</span></span>'
   +'<b class="money">'+money(x.price)+'</b>'
   +'<span class="badge '+(diff>0?"b-busy":diff<0?"b-free":"b-res")+'">'
   +(diff>0?"补差价 "+money(diff):diff<0?"退差价 "+money(-diff):"等价换")
   +'</span>'
   +'<button class="btn pri" data-rt-act="exchange-do" data-id="'+x.id+'"'
   +(x.soldout?" disabled":"")+'>'+(x.soldout?"已售罄":"确认换货")+'</button></div>'}).join("")
  :'<div class="muted">没找到这个商品</div>'}
function rtExchangeDo(newDishId){
 if(!_rtExchange)return;
 var b=(S.bills||[]).filter(function(x){return x.id===_rtExchange.billId})[0];
 var nd=dishById(newDishId);
 if(!b||!nd)return;
 var idx=_rtExchange.idx,old=b.items[idx];
 if(!old||old.status==="returned"){toast("这件已退，不能再换");return}
 var reason=_rtExchange.reason;
 var diff=rtR2(nd.price*old.qty-old.price*old.qty);
 var rec={id:uid("ex"),date:today(),time:nowT(),billId:b.id,
  oldName:old.name,oldPrice:old.price,qty:old.qty,
  newName:nd.name,newPrice:nd.price,diff:diff,reason:reason,
  by:(typeof loginPersonName==="function"&&loginPersonName())||""};
 if(!Array.isArray(S.retailExchanges))S.retailExchanges=[];
 S.retailExchanges.unshift(rec);
 S.retailExchanges=S.retailExchanges.slice(0,500);
 S._rtVoidReason="换货·"+reason;
 /* 原商品走原退货引擎回库/退款，新商品入收银单结账，差价自然结算 */
 applyBillVoid(b,[{idx:idx,qty:old.qty}],function(refund){
  b.voidReason="换货·"+reason;
  b.exchangeId=rec.id;
  addToOrder(S.fastCart,nd,old.qty,"换货·"+reason,0,null,
   typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
  save();render();
  showModal("<h2>换货已登记</h2>"
   +'<div class="card"><div>'+esc(old.name)+' → <b>'+esc(nd.name)+'</b> x'+old.qty+'</div>'
   +'<div style="margin-top:8px">原因 '+esc(reason)+' · 原商品已退 '
   +money(refund||0)+'</div>'
   +'<div style="margin-top:8px;font-size:19px">'
   +(diff>0?"补差价 <b class=\"money\">"+money(diff)+"</b>，新商品已入收银单结账"
     :diff<0?"退差价 <b class=\"money\">"+money(-diff)+"</b>，新商品已入收银单结账"
     :"等价换，新商品已入收银单结账")
   +'</div></div>'
   +'<div class="foot"><button class="btn pri big" data-act="close">去收银单</button></div>',true);
  toast("换货："+old.name+" → "+nd.name)});
 _rtExchange=null}

/* ---------- 交班零售汇总 ---------- */
function rtSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var items=0,bags=0,bagAmt=0,heated=0,memberOrders=0,promoOff=0,amt=0;
 var priceChg=0,priceChgAmt=0;
 bills.forEach(function(b){
  amt=rtR2(amt+(b.paid||0));
  if(b.memberId||b.memberPhone)memberOrders++;
  promoOff=rtR2(promoOff+(b.promoOff||0));
  var r=b.retail||{};
  items+=r.items!=null?r.items:rtCount(b.items||[]);
  bags+=r.bags!=null?r.bags:rtBags(b.items||[]).n;
  bagAmt=rtR2(bagAmt+(r.bagAmt!=null?r.bagAmt:rtBags(b.items||[]).amt));
  heated+=r.heated!=null?r.heated:rtHeated(b.items||[]);
  (r.priceChanges||[]).forEach(function(p){
   priceChg++;priceChgAmt=rtR2(priceChgAmt+((p.to-p.from)*(p.qty||1)))})});
 var returns=(S.bills||[]).filter(function(b){
  return billBizDate(b)===today()&&(b.voided||(b.refundAmt||0)>0)});
 var exchanges=(S.retailExchanges||[]).filter(function(x){
  return x.date===today()});
 return{orders:bills.length,amt:amt,items:items,bags:bags,bagAmt:bagAmt,
  heated:heated,memberOrders:memberOrders,promoOff:promoOff,
  priceChg:priceChg,priceChgAmt:priceChgAmt,
  returns:returns.length,
  returnAmt:rtR2(returns.reduce(function(s,b){return s+(b.refundAmt||b.voidedAmt||0)},0)),
  exchanges:exchanges.length,
  exchangeDiff:rtR2(exchanges.reduce(function(s,x){return s+(x.diff||0)},0)),
  holds:(S.holds||[]).length}}
function rtSummaryHtml(){
 var s=rtSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card rt-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">零售交班检查</h3>'
  +row("零售 "+s.orders+" 单 · "+s.items+" 件",money(s.amt))
  +row("会员单 "+s.memberOrders+" 单 · 促销抵扣",money(s.promoOff))
  +row("购物袋 "+s.bags+" 个",money(s.bagAmt))
  +row("加热 "+s.heated+" 件 · 改价 "+s.priceChg+" 次",money(s.priceChgAmt))
  +row("退货 "+s.returns+" 单",money(s.returnAmt))
  +row("换货 "+s.exchanges+" 笔 · 差价",money(s.exchangeDiff))
  +row("挂单 "+s.holds+" 单",s.holds?'<span style="color:#b42318">交班前确认</span>':"无")
  +'</div>'}

/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!rtOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 if(act==="fast-hold"){
  var snap={memberId:S.retailMemberId||"",note:S.fastNote||"",
   promoId:S.retailPromoId||"",
   holds:(S.holds||[]).map(function(h){return h.id})};
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.memberId=snap.memberId;nh.fastNote=snap.note;
    nh.retailPromoId=snap.promoId;nh.retail=true;
    S.retailMemberId="";S.retailPromoId="";save()}},0)}
 if(act==="hold-resume"){
  var hid=actEl.getAttribute("data-id");
  var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
  if(hd&&hd.fast)setTimeout(function(){
   if(hd.memberId)S.retailMemberId=hd.memberId;
   if(hd.fastNote!=null)S.fastNote=hd.fastNote;
   if(hd.retailPromoId)S.retailPromoId=hd.retailPromoId;
   save();render()},0)}
 if(act==="retail-scan"){
  e.stopPropagation();e.preventDefault();
  var inp=document.getElementById("rt-scan")
   ||document.getElementById("fastSearch");
  if(inp){inp.focus();inp.select()}
  toast("扫条码，或输条码回车");return}
 var el=e.target.closest?e.target.closest("[data-rt-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-rt-act");
 e.stopPropagation();e.preventDefault();
 if(a==="scan-go"){
  var v=(document.getElementById("rt-scan")||{}).value||"";
  rtScanAdd(v);
  var si=document.getElementById("rt-scan");if(si)si.value=""}
 else if(a==="scan-pick"){
  var d=dishById(el.getAttribute("data-id"));
  closeModal();
  if(d&&d.weighed&&typeof weighModal==="function")weighModal(d,"fast");
  else if(d){addToOrder(S.fastCart,d,1,"",0,null,
   typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
   save();render();toast(d.name+" 已加入")}}
 else if(a==="seed-open")rtSeedOpen();
 else if(a==="seed-apply")rtSeedApply();
 else if(a==="mem-pick"){S.retailMemberId=el.getAttribute("data-id");
  save();render();
  var m=rtMember();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.retailMemberId="";save();render()}
 else if(a==="bag")rtBagAdd(el.getAttribute("data-s")||"中");
 else if(a==="promo-open")rtPromoOpen();
 else if(a==="promo-seed")rtPromoSeed();
 else if(a==="promo-pick"){S.retailPromoId=el.getAttribute("data-id");
  save();closeModal();render();toast("促销已选，结账自动抵扣")}
 else if(a==="qty-open")rtQtyOpen(el.getAttribute("data-k"));
 else if(a==="qty-step"){
  var cur=parseInt((document.getElementById("rt-qty-in")||{}).value,10)||_rtLine.qty;
  _rtLine.qty=Math.max(1,Math.min(rtCfg().qtyMax,cur+(+el.getAttribute("data-d"))));
  rtQtyRender()}
 else if(a==="qty-set"){_rtLine.qty=+el.getAttribute("data-n");rtQtyRender()}
 else if(a==="qty-do")rtQtyDo();
 else if(a==="price-open")rtPriceOpen(el.getAttribute("data-k"));
 else if(a==="price-do")rtPriceDo();
 else if(a==="return-open")rtReturnOpen();
 else if(a==="return-search"){
  var q=(document.getElementById("rt-ret-q")||{}).value||"";
  document.getElementById("rtRetRes").innerHTML=rtBillRowsHtml(rtFindBills(q),"return")}
 else if(a==="return-pick"||a==="return-all"){
  var reason=(document.getElementById("rt-ret-reason")||{}).value||"其他";
  S._rtVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(b){
   return b.id===el.getAttribute("data-id")})[0];
  if(bill)billVoidModal(bill)}
 else if(a==="exchange-open")rtExchangeOpen();
 else if(a==="exchange-search"){
  var q2=(document.getElementById("rt-ex-q")||{}).value||"";
  document.getElementById("rtExRes").innerHTML=rtBillRowsHtml(rtFindBills(q2),"exchange")}
 else if(a==="exchange-pick")
  rtExchangePick(el.getAttribute("data-id"),parseInt(el.getAttribute("data-idx"),10));
 else if(a==="exchange-new-search")rtExchangeNewSearch();
 else if(a==="exchange-do")rtExchangeDo(el.getAttribute("data-id"));
 else if(a==="cfg-save"){
  var c=rtCfg();
  c.bagSmall=Math.max(0,parseFloat((document.getElementById("rt-bag-s")||{}).value)||0);
  c.bagMid=Math.max(0,parseFloat((document.getElementById("rt-bag-m")||{}).value)||0);
  c.bagLarge=Math.max(0,parseFloat((document.getElementById("rt-bag-l")||{}).value)||0);
  c.priceBossOnly=!!(document.getElementById("rt-price-boss")||{}).checked;
  if(typeof modeCfg==="function")modeCfg().bagPrice=c.bagMid;
  save();render();toast("零售规则已保存")}
},true);
document.addEventListener("keydown",function(e){
 if(!rtOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="rt-scan"){
  e.preventDefault();e.stopPropagation();
  var v=e.target.value;e.target.value="";rtScanAdd(v)}
 else if(e.target.id==="rt-ret-q"){
  e.preventDefault();
  document.getElementById("rtRetRes").innerHTML
   =rtBillRowsHtml(rtFindBills(e.target.value),"return")}
 else if(e.target.id==="rt-ex-q"){
  e.preventDefault();
  document.getElementById("rtExRes").innerHTML
   =rtBillRowsHtml(rtFindBills(e.target.value),"exchange")}
 else if(e.target.id==="rt-ex-new-q"){
  e.preventDefault();rtExchangeNewSearch()}
},true);

/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{rtDecorate()}catch(e){console.error("rtDecorate",e)}return r};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(rtOn()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   if(S.retailMemberId&&memberById(S.retailMemberId)&&!co.memberId){
    co.memberId=S.retailMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   /* 堂食外带不适用：服务费/餐具费/打包费/配送费/小费隐藏清零 */
   ["co-service-pct","co-tableware","co-pack","co-delivery","co-tip"]
    .forEach(function(id){
     var el=document.getElementById(id);
     if(el){el.value=0;var l=el.closest("label");
      if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf("零售")<0)
    head.textContent=head.textContent+" · 零售";
   var bags=rtBags(order),best=rtPromoBest();
   var noteEl=document.getElementById("co-note");
   if(noteEl)noteEl.value=["零售",
    bags.n?"购物袋x"+bags.n:"",
    rtHeated(order)?"加热x"+rtHeated(order):"",
    best?best.promo.name:"",
    S.fastNote||""].filter(Boolean).join(" · ");
   /* 促销自动选上（原结账引擎抵扣） */
   var promoSel=document.getElementById("co-promo");
   if(promoSel&&best){
    var has=[].some.call(promoSel.options,function(o){
     return o.value===best.promo.id});
    if(has)promoSel.value=best.promo.id}
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("rt checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isRt=rtOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var before=isRt?(S.bills||[]).length:0;
 var beforeId=isRt&&S.bills[0]?S.bills[0].id:"";
 var r=_finish.apply(this,arguments);
 try{
  if(isRt&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0],bags=rtBags(bill.items||[]);
   bill.retail={items:rtCount(bill.items||[]),bags:bags.n,bagAmt:bags.amt,
    heated:rtHeated(bill.items||[]),
    memberId:bill.memberId||"",
    promoName:bill.promoName||"",promoOff:bill.promoOff||0,
    priceChanges:rtPriceChanges(bill.items||[]).map(function(i){
     return{name:i.name,qty:i.qty,from:i.retailPriceChange.from,
      to:i.retailPriceChange.to,reason:i.retailPriceChange.reason,
      by:i.retailPriceChange.by||""}})};
   /* 零售无取货排队：清掉原 fast 队列号 */
   S.queue=(S.queue||[]).filter(function(q){return q.billId!==bill.id});
   delete bill.queueNum;
   S.retailMemberId="";S.retailPromoId="";
   save();render();
   showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · 零售</div>'
    +'<div style="font-size:64px;font-weight:800;line-height:1.2">'
    +money(bill.paid)+'</div>'
    +'<div style="font-size:18px">'+bill.retail.items+' 件'
    +(bags.n?' · 购物袋 '+bags.n+' 个':"")
    +(bill.promoOff>0?' · 促销 -'+money(bill.promoOff):"")
    +' · '+esc(bill.method||"")
    +(bill.change>0?' · 找零 '+money(bill.change):"")+'</div>'
    +'<div class="muted" style="margin-top:6px">'+esc(bill.id)+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
   setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功 · 零售")>=0)closeModal()},3000);
  }
 }catch(e){console.error("rt finish",e)}
 return r};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(rtOn()){
  var s=rtSummary();
  if(s.holds>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">挂单 <b>'+s.holds+' 单</b>。</p>'
    +rtSummaryHtml()
    +'<p>'+(isDaily
      ?"先处理挂单，再日结。"
      :"挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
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
  if(rtOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",rtSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",rtSummaryHtml())}}
 }catch(e){console.error("rt handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(rtOn()){
   var s=rtSummary();
   txt+="\n零售 "+s.orders+"单 "+s.items+"件 "+money(s.amt)
    +"\n会员单 "+s.memberOrders+"单 促销抵扣 "+money(s.promoOff)
    +"\n购物袋 "+s.bags+"个 "+money(s.bagAmt)
    +" 加热 "+s.heated+"件 改价 "+s.priceChg+"次"
    +"\n退货 "+s.returns+"单 "+money(s.returnAmt)
    +" 换货 "+s.exchanges+"笔 差价 "+money(s.exchangeDiff)
    +" 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&(b.retail||rtOn())){
   txt=txt.split("\n").filter(function(l){
    return !/取餐号|取货号|桌台:|堂食|外带/.test(l)}).join("\n");
   var bags=rtBags(b.items||[]);
   var extra="零售 "+rtCount(b.items||[])+" 件"
    +(bags.n?" · 购物袋 "+bags.n+" 个":"")
    +(rtHeated(b.items||[])?" · 加热 "+rtHeated(b.items||[])+" 件":"");
   if(txt.indexOf(extra)<0)txt=txt.replace(/\n(?=[^\n]*$)/,"\n"+extra+"\n");
   if(b.voidReason&&txt.indexOf("退货原因")<0)
    txt+="\n退货原因："+b.voidReason}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._rtVoidReason){
    b.voidReason=S._rtVoidReason;S._rtVoidReason="";save()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.rt-on [data-act=go][data-v=biz],body.rt-on [data-act=go][data-v=reserve],"
+"body.rt-on [data-act=go][data-v=call],body.rt-on [data-act=go][data-v=bakery],"
+"body.rt-on [data-act=go][data-v=delivery],body.rt-on #waitTopBtn{display:none!important}"
+"@media(min-width:1101px){body.rt-on #view .order-main{display:grid;grid-template-columns:152px minmax(0,1fr);column-gap:16px;align-items:start}"
+"body.rt-on #view .order-main>.cats{grid-column:1;grid-row:2/span 4;flex-direction:column;flex-wrap:nowrap;position:sticky;top:0}"
+"body.rt-on #view .order-main>.cats button{width:100%;min-height:52px;font-size:16px;text-align:left}"
+"body.rt-on #view .order-main>.rt-scanbar{grid-column:1/span 2}"
+"body.rt-on #view .order-main>.row,body.rt-on #view .order-main>.dishes{grid-column:2}}"
+".rt-scanbar{display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap}"
+".rt-scanbar input{min-height:56px;font-size:20px;padding:0 14px}"
+".rt-code{display:block;font-size:13px;margin-top:4px}"
+".rt-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".rt-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".rt-mem input{min-height:44px;font-size:16px}"
+".rt-bagpromo{border:1.5px solid #e5d5ae;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".rt-bagpromo .btn{min-height:44px}"
+".rt-lineops{gap:8px;margin-top:6px}"
+".rt-lineops .btn{min-height:40px}"
+".rt-pricechg{color:#b45309;font-weight:700;font-size:14px;margin-top:2px}"
+".rt-missing{color:#b42318;font-weight:700;margin-top:10px}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.RT={cfg:rtCfg,scanAdd:rtScanAdd,summary:rtSummary,
 seedPlan:rtSeedPlan,seedApply:rtSeedApply,catHidden:rtCatHidden,
 canPrice:rtCanPrice,promoBest:rtPromoBest,findBills:rtFindBills,
 returnOpen:rtReturnOpen,exchangeOpen:rtExchangeOpen,bagAdd:rtBagAdd};
try{rtDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("rt-on",rtOn());
  if(rtOn()&&typeof view!=="undefined"&&view==="store")rtIsolate();
 }catch(e){}
},1000);
}
var _rtTries=0,_rtIv=setInterval(function(){
 _rtTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_rtIv);
  try{rtBoot()}catch(e){console.error("rt boot",e)}}
 else if(_rtTries>200)clearInterval(_rtIv);
},100);
})();
