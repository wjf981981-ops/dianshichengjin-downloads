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
function __fsc100423(__fsL100420){
if(!__fsL100420.__up.rtOn())return {__r:1,v:undefined};
if(__fsL100420.__up.RT_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return {__r:1,v:undefined};}
document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(__fsL100420.__up.RT_HIDE_VIEWS.indexOf(v)>=0)__fsL100420.__up.rtHideEl(b)});
document.querySelectorAll("button,a").forEach(function(b){
  if(b.closest&&b.closest(".rt-foot,.rt-scanbar,.card.cart"))return;
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|预订|烘焙|桌台|外卖|叫号)/.test(t))__fsL100420.__up.rtHideEl(b)});
}
function __fsc100424(__fsL100420){
if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(__fsL100420.__up.RT_HIDE_RE.test(head)&&!/商品|会员|店名|日结|结账|临时|经营|证件|条码|称重/.test(head))
    __fsL100420.__up.rtHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&__fsL100420.__up.RT_HIDE_RE.test(t)
    &&!/商品|会员|店名|日结|结账|临时|经营|证件|条码|称重|换货/.test(t))
    __fsL100420.__up.rtHideEl(b)})}
}
function __fsd100422(Lup,__this,__args){var __fsL100420={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100423,__fsc100424];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsc100426(__fsL100420){
__fsL100420.q=(String(__fsL100420.raw||"").trim());
if(!__fsL100420.q)return {__r:1,v:undefined};
__fsL100420.qty=(1);__fsL100420.m=(__fsL100420.q.match(/^(\d+)\s*[*xX]\s*(.+)$/)||__fsL100420.q.match(/^(.+?)\s*[*xX]\s*(\d+)$/));
if(__fsL100420.m&&!/^\d{13}$/.test(__fsL100420.q)){
  if(/^\d+$/.test(__fsL100420.m[1])){__fsL100420.qty=parseInt(__fsL100420.m[1],10);__fsL100420.q=__fsL100420.m[2].trim()}
  else{__fsL100420.qty=parseInt(__fsL100420.m[2],10);__fsL100420.q=__fsL100420.m[1].trim()}
  __fsL100420.qty=Math.max(1,Math.min(__fsL100420.__up.rtCfg().qtyMax,__fsL100420.qty||1))}
if(typeof parseWeighBarcode==="function"&&parseWeighBarcode(__fsL100420.q)){
  if(typeof fastScanAdd==="function"){fastScanAdd(__fsL100420.q);__fsL100420.__up.rtScanFocus();return {__r:1,v:undefined};}}
__fsL100420.d=(__fsL100420.__up.rtFindDish(__fsL100420.q));
}
function __fsc100427(__fsL100420){
if(!__fsL100420.d){
  __fsL100420.cands=(S.dishes.filter(function(x){
   return x.name.indexOf(__fsL100420.q)>=0
    ||(x.barcode&&String(x.barcode).indexOf(__fsL100420.q)>=0)}).slice(0,12));
  if(__fsL100420.cands.length===1)__fsL100420.d=__fsL100420.cands[0];
  else if(__fsL100420.cands.length>1){__fsL100420.__up.rtScanCandidates(__fsL100420.q,__fsL100420.cands);return {__r:1,v:undefined};}
  else{toast("没找到这个条码/商品："+__fsL100420.q);__fsL100420.__up.rtScanFocus(true);return {__r:1,v:undefined};}}
if(__fsL100420.d.soldout){toast(__fsL100420.d.name+" 已售罄");return {__r:1,v:undefined};}
if(typeof retailGuard==="function"&&!retailGuard(__fsL100420.d))return {__r:1,v:undefined};
if(__fsL100420.d.weighed&&typeof weighModal==="function"){weighModal(__fsL100420.d,"fast");return {__r:1,v:undefined};}
if(__fsL100420.d.combo&&typeof comboModal==="function"){comboModal(__fsL100420.d,"fast");return {__r:1,v:undefined};}
addToOrder(S.fastCart,__fsL100420.d,__fsL100420.qty,"",0,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
save();
render();
toast(__fsL100420.d.name+" x"+__fsL100420.qty+" 已加入");
__fsL100420.__up.rtScanFocus()
}
function __fsd100425(Lup,__this,__args,raw){var __fsL100420={__up:Lup,__this:__this,__args:__args};__fsL100420.raw=raw;var __hs=[__fsc100426,__fsc100427];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsc100431(__fsL100420){
__fsL100420.it=((S.fastCart||[])[__fsL100420.i]);
if(!__fsL100420.it)return {__r:1,v:undefined};
__fsL100420.nm=(__fsL100420.row.querySelector(".nm"));
if(!__fsL100420.nm)return {__r:1,v:undefined};
__fsL100420.d=(__fsL100420.it.dishId?dishById(__fsL100420.it.dishId):null);
__fsL100420.meta=([]);
if(__fsL100420.d&&__fsL100420.d.barcode)__fsL100420.meta.push(String(__fsL100420.d.barcode));
if(__fsL100420.__up.m&&__fsL100420.d&&__fsL100420.d.member!=null&&__fsL100420.d.member<__fsL100420.it.price)__fsL100420.meta.push("会员价 "+money(__fsL100420.d.member));
if(__fsL100420.it.weight)__fsL100420.meta.push(__fsL100420.it.weight+"斤");
if(__fsL100420.meta.length){
   __fsL100420.md=(document.createElement("div"));__fsL100420.md.className="muted";
   __fsL100420.md.textContent=__fsL100420.meta.join(" · ");__fsL100420.nm.appendChild(__fsL100420.md)}
if(__fsL100420.it.retailPriceChange){
   __fsL100420.pc=(document.createElement("div"));__fsL100420.pc.className="rt-pricechg";
   __fsL100420.pc.textContent="改价 "+money(__fsL100420.it.retailPriceChange.from)+"→"
    +money(__fsL100420.it.retailPriceChange.to)+" · "+__fsL100420.it.retailPriceChange.reason;
   __fsL100420.nm.appendChild(__fsL100420.pc)}
}
function __fsc100432(__fsL100420){
if(__fsL100420.it.status!=="returned"&&!isGiftItem(__fsL100420.it)){
   __fsL100420.ops=(document.createElement("div"));__fsL100420.ops.className="row rt-lineops";
   __fsL100420.ops.innerHTML='<button class="btn" data-rt-act="qty-open" data-k="'+esc(__fsL100420.it.key)+'">改量</button>'
    +'<button class="btn" data-rt-act="price-open" data-k="'+esc(__fsL100420.it.key)+'">改价</button>';
   __fsL100420.nm.appendChild(__fsL100420.ops)}
}
function __fsd100430(Lup,__this,__args,row,i){var __fsL100420={__up:Lup,__this:__this,__args:__args};__fsL100420.row=row;__fsL100420.i=i;var __hs=[__fsc100431,__fsc100432];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsp100429(__fsL100420){return (function (row,i){return __fsd100430(__fsL100420,this,arguments,row,i)})}
function __fsc100433(__fsL100420){
document.body.classList.toggle("rt-on",__fsL100420.__up.rtOn());
if(!__fsL100420.__up.rtOn())return {__r:1,v:undefined};
__fsL100420.__up.rtIsolate();
if(typeof view==="undefined"||view!=="fast")return {__r:1,v:undefined};
document.querySelectorAll('[data-act="fast-type"],[data-act="fast-call-open"]')
  .forEach(function(b){__fsL100420.__up.rtHideEl(b)});
__fsL100420.main=(document.querySelector("#view .order-main"));
if(__fsL100420.main&&!__fsL100420.main.querySelector(".rt-scanbar")){
  __fsL100420.bar=(document.createElement("div"));
  __fsL100420.bar.className="rt-scanbar";
  __fsL100420.bar.innerHTML='<input id="rt-scan" class="grow" autocomplete="off"'
   +' placeholder="扫条码 / 输条码回车（3*条码 改数量）" aria-label="条码输入">'
   +'<button class="btn pri big" data-rt-act="scan-go">扫码入单</button>'
   +'<button class="btn big" data-act="retail-price">查价</button>'
   +'<span class="badge b-busy">扫码枪未接通</span>';
  __fsL100420.main.insertBefore(__fsL100420.bar,__fsL100420.main.firstChild)}
__fsL100420.catReset=(false);
document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&__fsL100420.__up.rtCatHidden(c)){__fsL100420.__up.rtHideEl(b);
   if(b.classList.contains("on"))__fsL100420.catReset=true}});
}
function __fsc100434(__fsL100420){
document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(!d)return;
  if(__fsL100420.__up.rtCatHidden(d.cat)){__fsL100420.__up.rtHideEl(b);return}
  if(!b.querySelector(".rt-code")){
   var s=document.createElement("span");s.className="rt-code muted";
   s.textContent=(d.barcode?String(d.barcode):"未绑条码")
    +(d.member!=null&&d.member<d.price?" · 会员 "+money(d.member):"")
    +(d.weighed?" · 称重":"");
   b.appendChild(s)}});
if(__fsL100420.catReset&&typeof fastCat!=="undefined"){fastCat="";render();return {__r:1,v:undefined};}
__fsL100420.card=(document.querySelector("#view .card.cart"));
if(!__fsL100420.card||__fsL100420.card.querySelector(".rt-mem"))return {__r:1,v:undefined};
__fsL100420.card.querySelectorAll("b").forEach(function(b){
  if(b.textContent.trim()==="零售 · 称重条码"
   &&!b.parentElement.querySelector(".rt-scale-badge")){
   var sp=document.createElement("span");
   sp.className="badge b-busy rt-scale-badge";
   sp.textContent="电子秤未接通 · 手动输重";
   b.parentElement.appendChild(sp)}});
__fsL100420.h3=(__fsL100420.card.querySelector("h3"));
__fsL100420.mem=(document.createElement("div"));
__fsL100420.mem.innerHTML=__fsL100420.__up.rtMemBarHtml();
__fsL100420.memEl=(__fsL100420.mem.firstChild);
if(__fsL100420.h3&&__fsL100420.h3.nextSibling)__fsL100420.card.insertBefore(__fsL100420.memEl,__fsL100420.h3.nextSibling);
 else __fsL100420.card.appendChild(__fsL100420.memEl);
}
function __fsc100435(__fsL100420){
__fsL100420.c=(__fsL100420.__up.rtCfg());__fsL100420.bags=(__fsL100420.__up.rtBags(S.fastCart||[]));__fsL100420.best=(__fsL100420.__up.rtPromoBest());
__fsL100420.bp=(document.createElement("div"));
__fsL100420.bp.className="rt-bagpromo";
__fsL100420.bp.innerHTML='<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b>购物袋</b>'
  +[["小",__fsL100420.c.bagSmall],["中",__fsL100420.c.bagMid],["大",__fsL100420.c.bagLarge]].map(function(x){
    return '<button class="btn" data-rt-act="bag" data-s="'+x[0]+'">'
     +x[0]+" "+money(x[1])+'</button>'}).join("")
  +(__fsL100420.bags.n?'<span class="badge b-free">已加 '+__fsL100420.bags.n+' 个 · '+money(__fsL100420.bags.amt)+'</span>':"")
  +'</div><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px">'
  +'<b>促销</b>'
  +(__fsL100420.best?'<span class="badge b-res">'+esc(__fsL100420.best.promo.name)+' 预计 -'+money(__fsL100420.best.off)+'</span>'
        :'<span class="muted">暂无可用促销</span>')
  +'<button class="btn" data-rt-act="promo-open">促销</button>'
  +(__fsL100420.__up.rtHeated(S.fastCart||[])?'<span class="badge b-busy">加热 '
    +__fsL100420.__up.rtHeated(S.fastCart||[])+' 件</span>':"")
  +'</div>';
__fsL100420.card.insertBefore(__fsL100420.bp,__fsL100420.memEl.nextSibling);
__fsL100420.rows=(__fsL100420.card.querySelectorAll(".cart-item"));__fsL100420.m=(__fsL100420.__up.rtMember());
void((__fsL100420.rows).forEach(__fsp100429(__fsL100420)));
__fsL100420.foot=(document.createElement("div"));
__fsL100420.foot.className="rt-foot";
__fsL100420.foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-rt-act="return-open">退货 · 输单号</button>'
  +'<button class="btn big" data-rt-act="exchange-open">换货 · 输单号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">零售规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px;align-items:center">'
  +'<label>购物袋 小 <input id="rt-bag-s" type="number" min="0" step="0.1" value="'+__fsL100420.c.bagSmall+'" style="width:76px"></label>'
  +'<label>中 <input id="rt-bag-m" type="number" min="0" step="0.1" value="'+__fsL100420.c.bagMid+'" style="width:76px"></label>'
  +'<label>大 <input id="rt-bag-l" type="number" min="0" step="0.1" value="'+__fsL100420.c.bagLarge+'" style="width:76px"></label>'
  +'<label class="row" style="gap:6px"><input id="rt-price-boss" type="checkbox"'
  +(__fsL100420.c.priceBossOnly?" checked":"")+'>改价要店长权限</label>'
  +'<button class="btn" data-rt-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-rt-act="seed-open">一键套用零售分类</button></div>'
  +'<div class="muted" style="margin-top:6px">扫码枪未接通 · 电子秤未接通 · 真支付走现有结账通道</div>'
  +'</details>';
__fsL100420.card.appendChild(__fsL100420.foot)
}
function __fsd100428(Lup,__this,__args){var __fsL100420={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100433,__fsc100434,__fsc100435];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsc100437(__fsL100420){
__fsL100420.q=String(__fsL100420.q||"").trim();
__fsL100420.todayBills=((S.bills||[]).filter(function(b){
  return billBizDate(b)===today()}));
if(!__fsL100420.q)return {__r:1,v:(__fsL100420.todayBills.slice(0,8))};
__fsL100420.hit=((S.bills||[]).filter(function(b){
  return b.id===__fsL100420.q||String(b.id).slice(-6)===__fsL100420.q
   ||(b.memberPhone&&b.memberPhone===__fsL100420.q)
   ||(b.seqNo!=null&&String(b.seqNo)===__fsL100420.q)}));
if(__fsL100420.hit.length)return {__r:1,v:(__fsL100420.hit.slice(0,8))};
}
function __fsc100438(__fsL100420){
return {__r:1,v:(__fsL100420.todayBills.filter(function(b){
  return String(b.id).indexOf(__fsL100420.q)>=0
   ||(b.memberPhone||"").indexOf(__fsL100420.q)>=0
   ||(b.memberName||"").indexOf(__fsL100420.q)>=0}).slice(0,8))};
}
function __fsd100436(Lup,__this,__args,q){var __fsL100420={__up:Lup,__this:__this,__args:__args};__fsL100420.q=q;var __hs=[__fsc100437,__fsc100438];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsc100440(__fsL100420){
__fsL100420.bills=((S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided}));
__fsL100420.items=(0);__fsL100420.bags=(0);__fsL100420.bagAmt=(0);__fsL100420.heated=(0);__fsL100420.memberOrders=(0);__fsL100420.promoOff=(0);__fsL100420.amt=(0);
__fsL100420.priceChg=(0);__fsL100420.priceChgAmt=(0);
}
function __fsc100441(__fsL100420){
__fsL100420.bills.forEach(function(b){
  __fsL100420.amt=__fsL100420.__up.rtR2(__fsL100420.amt+(b.paid||0));
  if(b.memberId||b.memberPhone)__fsL100420.memberOrders++;
  __fsL100420.promoOff=__fsL100420.__up.rtR2(__fsL100420.promoOff+(b.promoOff||0));
  var r=b.retail||{};
  __fsL100420.items+=r.items!=null?r.items:__fsL100420.__up.rtCount(b.items||[]);
  __fsL100420.bags+=r.bags!=null?r.bags:__fsL100420.__up.rtBags(b.items||[]).n;
  __fsL100420.bagAmt=__fsL100420.__up.rtR2(__fsL100420.bagAmt+(r.bagAmt!=null?r.bagAmt:__fsL100420.__up.rtBags(b.items||[]).amt));
  __fsL100420.heated+=r.heated!=null?r.heated:__fsL100420.__up.rtHeated(b.items||[]);
  (r.priceChanges||[]).forEach(function(p){
   __fsL100420.priceChg++;__fsL100420.priceChgAmt=__fsL100420.__up.rtR2(__fsL100420.priceChgAmt+((p.to-p.from)*(p.qty||1)))})});
}
function __fsc100442(__fsL100420){
__fsL100420.returns=((S.bills||[]).filter(function(b){
  return billBizDate(b)===today()&&(b.voided||(b.refundAmt||0)>0)}));
__fsL100420.exchanges=((S.retailExchanges||[]).filter(function(x){
  return x.date===today()}));
return {__r:1,v:({orders:__fsL100420.bills.length,amt:__fsL100420.amt,items:__fsL100420.items,bags:__fsL100420.bags,bagAmt:__fsL100420.bagAmt,
  heated:__fsL100420.heated,memberOrders:__fsL100420.memberOrders,promoOff:__fsL100420.promoOff,
  priceChg:__fsL100420.priceChg,priceChgAmt:__fsL100420.priceChgAmt,
  returns:__fsL100420.returns.length,
  returnAmt:__fsL100420.__up.rtR2(__fsL100420.returns.reduce(function(s,b){return s+(b.refundAmt||b.voidedAmt||0)},0)),
  exchanges:__fsL100420.exchanges.length,
  exchangeDiff:__fsL100420.__up.rtR2(__fsL100420.exchanges.reduce(function(s,x){return s+(x.diff||0)},0)),
  holds:(S.holds||[]).length})};
}
function __fsd100439(Lup,__this,__args){var __fsL100420={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100440,__fsc100441,__fsc100442];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsc100443(__fsL100420){
__fsL100420.rtOn=function rtOn(){try{return typeof bizModeName==="function"&&bizModeName()==="零售"}catch(e){return false}};
__fsL100420.rtR2=function rtR2(n){return Math.round((+n||0)*100)/100};
__fsL100420.rtCfg=function rtCfg(){
 if(!S.retailCfg||typeof S.retailCfg!=="object")S.retailCfg={};
 var c=S.retailCfg;
 if(c.bagSmall==null)c.bagSmall=0.3;
 if(c.bagMid==null)c.bagMid=0.5;
 if(c.bagLarge==null)c.bagLarge=1;
 if(c.priceBossOnly==null)c.priceBossOnly=true; /* 改价默认店长权限 */
 if(c.qtyMax==null)c.qtyMax=999;
 return c};
__fsL100420.rtItems=function rtItems(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})};
}
function __fsc100444(__fsL100420){
__fsL100420.rtCount=function rtCount(order){return __fsL100420.rtItems(order).reduce(function(s,i){return s+(i.qty||0)},0)};
__fsL100420.rtBags=function rtBags(order){var n=0,amt=0;
 __fsL100420.rtItems(order).forEach(function(i){
  if(i.name==="购物袋"||/^购物袋（/.test(i.name)){n+=i.qty||0;amt+=i.price*i.qty}});
 return{n:n,amt:__fsL100420.rtR2(amt)}};
__fsL100420.rtHeated=function rtHeated(order){return __fsL100420.rtItems(order).filter(function(i){
 return /加热/.test(i.note||"")}).length};
__fsL100420.rtPriceChanges=function rtPriceChanges(order){return __fsL100420.rtItems(order).filter(function(i){
 return i.retailPriceChange})};
__fsL100420.rtCanPrice=function rtCanPrice(){
 try{
  if(typeof permCan==="function"&&!permCan("op_price"))return false;
  if(__fsL100420.rtCfg().priceBossOnly&&typeof isBossRole==="function"&&!isBossRole())
   return false;
  return true}catch(e){return true}};
}
function __fsc100445(__fsL100420){
__fsL100420.rtCatHidden=function rtCatHidden(cat){
 if(__fsL100420.RT_MILK_CATS.indexOf(cat)>=0||__fsL100420.RT_COFFEE_CATS.indexOf(cat)>=0)return true;
 if(S.retailSeeded&&__fsL100420.RT_OTHER_CATS.indexOf(cat)>=0)return true;
 return false};
__fsL100420.rtHideEl=function rtHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-rt-hidden","1")}};
__fsL100420.rtIsolate=function rtIsolate(){return __fsd100422(__fsL100420,this,arguments)};
__fsL100420.rtSeedPlan=function rtSeedPlan(){
 var newCats=[],newDishes=[];
 __fsL100420.RT_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="rt-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1],
    barcode:sd[2],weighed:!!sd[3]})})});
 return{newCats:newCats,newDishes:newDishes}};
__fsL100420.rtSeedOpen=function rtSeedOpen(){
 var p=__fsL100420.rtSeedPlan();
 showModal("<h2>一键套用零售分类</h2>"
  +'<div class="card"><div>分类：'+__fsL100420.RT_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、商品 <b>'
  +p.newDishes.length+'</b> 件（示例价，会员价=原价-0.5，称重品带 PLU，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、商品、价格、条码一律不覆盖、不删除；'
  +'套用后收银页只显示零售分类，其他业态数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-rt-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)};
__fsL100420.rtSeedApply=function rtSeedApply(){
 var p=__fsL100420.rtSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,__fsL100420.rtR2(d.price-0.5)),cost:Math.round(d.price*0.6*10)/10,
   barcode:d.barcode,weighed:d.weighed,unit:d.weighed?"斤":"件",
   soldout:false,stock:99})});
 S.retailSeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("零售分类已套用：新增分类 "+p.newCats.length+"、商品 "+p.newDishes.length)};
__fsL100420.rtMember=function rtMember(){return S.retailMemberId?memberById(S.retailMemberId):null};
}
function __fsc100446(__fsL100420){
__fsL100420.rtMemBarHtml=function rtMemBarHtml(){
 var m=__fsL100420.rtMember();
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
  +'</div><div id="rtMemRes"></div></div>'};
}
function __fsc100447(__fsL100420){
__fsL100420.rtPromoBest=function rtPromoBest(){
 try{
  if(typeof promoSaving!=="function"||!Array.isArray(S.promos))return null;
  var sub=orderTotal(S.fastCart||[]);
  if(sub<=0)return null;
  var ctx={items:S.fastCart||[],member:__fsL100420.rtMember(),table:null,deliveryFee:0};
  var best=null;
  S.promos.forEach(function(p){
   var off=promoSaving(p,sub,ctx);
   if(off>0&&(!best||off>best.off))best={promo:p,off:off}});
  if(S.retailPromoId){
   var sel=S.promos.filter(function(p){return p.id===S.retailPromoId})[0];
   if(sel){var so=promoSaving(sel,sub,ctx);
    if(so>0)return{promo:sel,off:so,selected:true}}}
  return best}catch(e){return null}};
}
function __fsc100448(__fsL100420){
__fsL100420.rtPromoOpen=function rtPromoOpen(){
 var sub=orderTotal(S.fastCart||[]);
 var ctx={items:S.fastCart||[],member:__fsL100420.rtMember(),table:null,deliveryFee:0};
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
  +'</div>',true)};
__fsL100420.rtPromoSeed=function rtPromoSeed(){
 if(!Array.isArray(S.promos))S.promos=[];
 if(S.promos.some(function(p){return p.id==="rt-promo-30-5"}))return;
 S.promos.push({id:"rt-promo-30-5",name:"零售满30减5",type:"满减",
  desc:"满30减5",scope:"全场",channel:"自提",threshold:30,amount:5,
  discount:0,on:true,autoApply:false,stackCoupon:false,stackMember:true,
  stackAsset:true,stackDish:true,audience:"全部顾客",storeScope:"全部门店"});
 S.retailPromoId="rt-promo-30-5";
 save();closeModal();render();toast("促销已开：满30减5")};
}
function __fsc100449(__fsL100420){
__fsL100420.rtFindDish=function rtFindDish(q){
 q=String(q||"").trim();if(!q)return null;
 return S.dishes.filter(function(x){
   return x.barcode&&String(x.barcode)===q})[0]
  ||S.dishes.filter(function(x){return x.name===q})[0]||null};
__fsL100420.rtScanAdd=function rtScanAdd(raw){return __fsd100425(__fsL100420,this,arguments,raw)};
__fsL100420.rtScanCandidates=function rtScanCandidates(q,cands){
 showModal("<h2>选商品 · "+esc(q)+"</h2>"
  +cands.map(function(d){
   return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:center">'
    +'<span class="grow"><b>'+esc(d.name)+'</b> <span class="muted">'+esc(d.cat||"")
    +(d.barcode?" · "+esc(d.barcode):"")+'</span></span>'
    +'<b class="money">'+money(d.price)+'</b>'
    +'<button class="btn pri" data-rt-act="scan-pick" data-id="'+d.id+'"'
    +(d.soldout?" disabled":"")+'>'+(d.soldout?"已售罄":"加入")+'</button></div>'}).join("")
  +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true)};
__fsL100420.rtScanFocus=function rtScanFocus(select){
 setTimeout(function(){
  var inp=document.getElementById("rt-scan");
  if(inp){inp.focus();if(select)inp.select()}},60)};
__fsL100420.rtLine=function rtLine(key){return (S.fastCart||[]).filter(function(i){
 return i.key===key})[0]||null};
__fsL100420.rtQtyOpen=function rtQtyOpen(key){
 var it=__fsL100420.rtLine(key);if(!it)return;__fsL100420._rtLine={key:key,qty:it.qty};
 __fsL100420.rtQtyRender()};
__fsL100420.rtQtyRender=function rtQtyRender(){
 var it=__fsL100420.rtLine(__fsL100420._rtLine.key);if(!it)return;
 showModal("<h2>改数量 · "+esc(it.name)+"</h2>"
  +'<div class="row" style="align-items:center;gap:12px;justify-content:center;margin:16px 0">'
  +'<button class="btn big" data-rt-act="qty-step" data-d="-1" style="min-width:64px;font-size:24px">−</button>'
  +'<input id="rt-qty-in" type="number" min="1" max="'+__fsL100420.rtCfg().qtyMax+'" value="'+__fsL100420._rtLine.qty
  +'" aria-label="数量" style="width:120px;height:64px;font-size:28px;text-align:center">'
  +'<button class="btn big" data-rt-act="qty-step" data-d="1" style="min-width:64px;font-size:24px">＋</button></div>'
  +'<div class="row" style="justify-content:center;gap:8px">'
  +[1,2,3,5,10].map(function(n){
    return '<button class="btn big" data-rt-act="qty-set" data-n="'+n+'">'+n+'</button>'}).join("")
  +'</div><div class="muted" style="text-align:center;margin-top:10px">'
  +money(it.price)+' × '+__fsL100420._rtLine.qty+' = <b class="money">'
  +money(__fsL100420.rtR2(it.price*__fsL100420._rtLine.qty))+'</b></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-rt-act="qty-do">确认数量</button></div>')};
}
