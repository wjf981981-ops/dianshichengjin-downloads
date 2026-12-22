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
function __fsc100718(__fsL100715){
if(!__fsL100715.__up.bkOn())return {__r:1,v:undefined};
if(__fsL100715.__up.BK_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return {__r:1,v:undefined};}
document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(__fsL100715.__up.BK_HIDE_VIEWS.indexOf(v)>=0)__fsL100715.__up.bkHideEl(b)});
document.querySelectorAll("button,a").forEach(function(b){
  if(b.closest&&b.closest(".bk-foot,.bk-topbar,.card.cart,.bk-panel"))return;
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|桌台|外卖|叫号|预订取货|堂食)/.test(t))__fsL100715.__up.bkHideEl(b)});
}
function __fsc100719(__fsL100715){
if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(__fsL100715.__up.BK_HIDE_RE.test(head)&&!/烘焙|蛋糕|称重|会员|店名|日结|结账|临时|经营|证件|产品|保质期/.test(head))
    __fsL100715.__up.bkHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&__fsL100715.__up.BK_HIDE_RE.test(t)
    &&!/烘焙|蛋糕|称重|会员|店名|日结|结账|临时|经营|证件|产品|保质期/.test(t))
    __fsL100715.__up.bkHideEl(b)})}
}
function __fsd100717(Lup,__this,__args){var __fsL100715={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100718,__fsc100719];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsc100721(__fsL100715){
__fsL100715.q=(String(__fsL100715.raw||"").trim());
if(!__fsL100715.q){toast("输 PLU 或产品名");return {__r:1,v:undefined};}
__fsL100715.d=(S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===__fsL100715.q})[0]
  ||S.dishes.filter(function(x){return x.name===__fsL100715.q})[0]
  ||S.dishes.filter(function(x){return __fsL100715.__up.BK_CATS.indexOf(x.cat)>=0
    &&(x.name.indexOf(__fsL100715.q)>=0||(x.barcode&&String(x.barcode).indexOf(__fsL100715.q)>=0))})[0]);
if(!__fsL100715.d){toast("没找到这个 PLU/产品："+__fsL100715.q);return {__r:1,v:undefined};}
if(__fsL100715.d.soldout){toast(__fsL100715.d.name+" 已售罄");return {__r:1,v:undefined};}
if(__fsL100715.__up.bkExpiredOnly(__fsL100715.d)){toast(__fsL100715.d.name+" 批次已过期，不能售卖，先下架");return {__r:1,v:undefined};}
if(__fsL100715.d.weighed){__fsL100715.__up.bkWeighOpen(__fsL100715.d);return {__r:1,v:undefined};}
}
function __fsc100722(__fsL100715){
if(__fsL100715.__up.bkIsDrinkDish(__fsL100715.d)){__fsL100715.__up.bkDrinkOpen(__fsL100715.d);return {__r:1,v:undefined};}
addToOrder(S.fastCart,__fsL100715.d,1,"",0,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
save();
render();
toast(__fsL100715.d.name+" 已加入")
}
function __fsd100720(Lup,__this,__args,raw){var __fsL100715={__up:Lup,__this:__this,__args:__args};__fsL100715.raw=raw;var __hs=[__fsc100721,__fsc100722];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsc100724(__fsL100715){
__fsL100715.v=function v(id){return ((document.getElementById(id)||{}).value||"").trim()};
}
function __fsc100725(__fsL100715){
__fsL100715.cust=(__fsL100715.v("bkc-customer"));
if(!__fsL100715.cust){toast("填客户姓名");return {__r:1,v:undefined};}
__fsL100715.amt=(Math.max(0,parseFloat(__fsL100715.v("bkc-amount"))||0));
if(__fsL100715.amt<=0){toast("填蛋糕金额");return {__r:1,v:undefined};}
__fsL100715.dep=(Math.min(__fsL100715.amt,Math.max(0,parseFloat(__fsL100715.v("bkc-deposit"))||0)));
__fsL100715.depCart=(!!(document.getElementById("bkc-dep-cart")||{}).checked);
__fsL100715.r=({id:uid("bkr"),customer:__fsL100715.cust,phone:__fsL100715.v("bkc-phone"),
  cake:__fsL100715.v("bkc-cake"),size:__fsL100715.v("bkc-size"),flavor:__fsL100715.v("bkc-flavor"),
  filling:__fsL100715.v("bkc-filling"),blessing:__fsL100715.v("bkc-blessing"),
  plaque:__fsL100715.v("bkc-blessing"),candle:__fsL100715.v("bkc-candle"),
  sugar:Math.max(0,parseInt(__fsL100715.v("bkc-sugar"),10)||0),
  ice:Math.max(0,parseInt(__fsL100715.v("bkc-ice"),10)||0),
  pickupDate:__fsL100715.v("bkc-date")||(typeof localToday==="function"?localToday():today()),
  pickupTime:__fsL100715.v("bkc-time")||"17:00",
  amount:__fsL100715.amt,deposit:__fsL100715.dep,tailInCart:false,depositInCart:false,
  note:__fsL100715.v("bkc-note"),status:"待制作",
  createdDate:(typeof localToday==="function"?localToday():today())});
__fsL100715.__up.bkData().reservations.unshift(__fsL100715.r);
if(__fsL100715.dep>0&&__fsL100715.depCart){
  S.fastCart.push({key:uid("i"),dishId:"",name:__fsL100715.r.cake+" "+__fsL100715.r.size+"定金",
   price:__fsL100715.dep,qty:1,bkKind:"deposit",bkResId:__fsL100715.r.id,
   note:"生日蛋糕预订 "+__fsL100715.r.customer+" 取货 "+__fsL100715.r.pickupDate+" "+__fsL100715.r.pickupTime
    +" · "+__fsL100715.r.filling+(__fsL100715.r.blessing?" · 祝福语「"+__fsL100715.r.blessing+"」":"")
    +" · 尾款 "+money(__fsL100715.__up.bkR2(__fsL100715.amt-__fsL100715.dep)),status:"new"});
  __fsL100715.r.depositInCart=true}
if(typeof log==="function")log("生日蛋糕预订",
  __fsL100715.cust+" "+__fsL100715.r.cake+" "+__fsL100715.r.size+" 定金 "+money(__fsL100715.dep)+" 尾款 "+money(__fsL100715.__up.bkR2(__fsL100715.amt-__fsL100715.dep)));
save();
closeModal();
}
function __fsc100726(__fsL100715){
if(__fsL100715.dep>0&&__fsL100715.depCart&&view!=="fast")view="fast";
render();
toast("蛋糕预订已保存："+__fsL100715.r.customer+" 取货 "+__fsL100715.r.pickupDate+" "+__fsL100715.r.pickupTime
  +" · 尾款 "+money(__fsL100715.__up.bkR2(__fsL100715.amt-__fsL100715.dep)))
}
function __fsd100723(Lup,__this,__args){var __fsL100715={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100724,__fsc100725,__fsc100726];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsc100728(__fsL100715){
document.body.classList.toggle("bk-on",__fsL100715.__up.bkOn());
if(!__fsL100715.__up.bkOn())return {__r:1,v:undefined};
__fsL100715.__up.bkIsolate();
if(typeof view==="undefined")return {__r:1,v:undefined};
if(view==="bakery"){__fsL100715.__up.bkBakeryDecorate();return {__r:1,v:undefined};}
if(view!=="fast")return {__r:1,v:undefined};
__fsL100715.__up.bkSyncCartFlags();
document.querySelectorAll('[data-act="fast-type"],[data-act="fast-call-open"]')
  .forEach(function(b){__fsL100715.__up.bkHideEl(b)});
__fsL100715.main=(document.querySelector("#view .order-main"));
if(__fsL100715.main&&!__fsL100715.main.querySelector(".bk-topbar")){
  __fsL100715.bar=(document.createElement("div"));
  __fsL100715.bar.className="bk-topbar";
  __fsL100715.bar.innerHTML='<input id="bk-plu" class="grow" autocomplete="off" inputmode="numeric"'
   +' placeholder="输 PLU / 产品名回车（称重散装弹手动输重）" aria-label="PLU输入">'
   +'<button class="btn pri big" data-bk-act="plu-go">PLU入单</button>'
   +'<button class="btn big" data-bk-act="cake-open">生日蛋糕预订</button>'
   +'<button class="btn big" data-bk-act="bookings-open">预订取货'
   +(__fsL100715.__up.bkPending().length?"（"+__fsL100715.__up.bkPending().length+"）":"")+'</button>'
   +'<button class="btn big" data-bk-act="batch-open">出炉批次'
   +(__fsL100715.__up.bkNearBatches().length?" · 临期"+__fsL100715.__up.bkNearBatches().length:"")+'</button>'
   +'<span class="badge b-busy">电子秤未接通</span>'
   +'<span class="badge b-busy">价签打印机未接通</span>';
  __fsL100715.main.insertBefore(__fsL100715.bar,__fsL100715.main.firstChild)}
__fsL100715.catReset=(false);
document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&__fsL100715.__up.bkCatHidden(c)){__fsL100715.__up.bkHideEl(b);
   if(b.classList.contains("on"))__fsL100715.catReset=true}});
}
function __fsc100729(__fsL100715){
document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(!d)return;
  if(__fsL100715.__up.bkCatHidden(d.cat)){__fsL100715.__up.bkHideEl(b);return}
  if(!b.querySelector(".bk-code")){
   var s=document.createElement("span");s.className="bk-code muted";
   var badge=__fsL100715.__up.bkDishBatchBadge(d);
   s.textContent=(d.weighed?"PLU "+(d.barcode||"未绑")+" · 称重散装"
     :(d.barcode?String(d.barcode):""))
    +(d.member!=null&&d.member<d.price?" · 会员 "+money(d.member):"")
    +(badge?" · "+badge:"");
   if(s.textContent)b.appendChild(s)}});
if(__fsL100715.catReset&&typeof fastCat!=="undefined"){fastCat="";render();return {__r:1,v:undefined};}
__fsL100715.card=(document.querySelector("#view .card.cart"));
if(!__fsL100715.card||__fsL100715.card.querySelector(".bk-mem"))return {__r:1,v:undefined};
}
function __fsc100730(__fsL100715){
__fsL100715.card.querySelectorAll("b").forEach(function(b){
  if(b.textContent.trim()==="烘焙 · 预订取货"&&b.parentElement
   &&b.parentElement.parentElement)__fsL100715.__up.bkHideEl(b.parentElement.parentElement)});
__fsL100715.h3=(__fsL100715.card.querySelector("h3"));
__fsL100715.mem=(document.createElement("div"));
__fsL100715.mem.innerHTML=__fsL100715.__up.bkMemBarHtml();
__fsL100715.memEl=(__fsL100715.mem.firstChild);
if(__fsL100715.h3&&__fsL100715.h3.nextSibling)__fsL100715.card.insertBefore(__fsL100715.memEl,__fsL100715.h3.nextSibling);
 else __fsL100715.card.appendChild(__fsL100715.memEl);
__fsL100715.pair=(__fsL100715.__up.bkPairHtml());
if(__fsL100715.pair){
  __fsL100715.pd=(document.createElement("div"));__fsL100715.pd.innerHTML=__fsL100715.pair;
  __fsL100715.card.insertBefore(__fsL100715.pd.firstChild,__fsL100715.memEl.nextSibling)}
__fsL100715.rows=(__fsL100715.card.querySelectorAll(".cart-item"));
__fsL100715.rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.itemDisc&&it.origPrice){
   var md=document.createElement("div");md.className="bk-disc";
   md.textContent="临期 "+it.itemDisc+" 折 · 原价 "+money(it.origPrice)
    +" → "+money(it.price);
   nm.appendChild(md)}});
__fsL100715.c=(__fsL100715.__up.bkCfg());
__fsL100715.foot=(document.createElement("div"));
__fsL100715.foot.className="bk-foot";
__fsL100715.foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-bk-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big" data-bk-act="cake-open">生日蛋糕预订</button>'
  +'<button class="btn big" data-bk-act="bookings-open">预订取货'
  +(__fsL100715.__up.bkPending().length?"（"+__fsL100715.__up.bkPending().length+"）":"")+'</button>'
  +'<button class="btn big" data-bk-act="batch-open">出炉批次 · 临期折扣</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">烘焙规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px;align-items:center">'
  +'<label>临期判定（小时） <input id="bk-near-hours" type="number" min="1" value="'+__fsL100715.c.nearHours+'" style="width:70px"></label>'
  +'<label>临期折扣（折） <input id="bk-near-disc" type="number" min="1" max="10" step="0.5" value="'+__fsL100715.c.nearDisc+'" style="width:70px"></label>'
  +'<label>定金建议（%） <input id="bk-dep-pct" type="number" min="0" max="100" value="'+__fsL100715.c.depositPct+'" style="width:70px"></label>'
  +'<button class="btn" data-bk-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-bk-act="seed-open">一键套用烘焙分类</button></div>'
  +'<div class="muted" style="margin-top:6px">电子秤未接通（手动输重）· 价签打印机未接通 · KDS 未接通 · 真支付走现有结账通道</div>'
  +'</details>';
__fsL100715.card.appendChild(__fsL100715.foot)
}
function __fsd100727(Lup,__this,__args){var __fsL100715={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100728,__fsc100729,__fsc100730];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsc100732(__fsL100715){
__fsL100715.q=String(__fsL100715.q||"").trim();
__fsL100715.todayBills=((S.bills||[]).filter(function(b){
  return billBizDate(b)===today()}));
if(!__fsL100715.q)return {__r:1,v:(__fsL100715.todayBills.slice(0,8))};
__fsL100715.hit=((S.bills||[]).filter(function(b){
  return b.id===__fsL100715.q||String(b.id).slice(-6)===__fsL100715.q
   ||(b.memberPhone&&b.memberPhone===__fsL100715.q)
   ||(b.seqNo!=null&&String(b.seqNo)===__fsL100715.q)}));
if(__fsL100715.hit.length)return {__r:1,v:(__fsL100715.hit.slice(0,8))};
}
function __fsc100733(__fsL100715){
return {__r:1,v:(__fsL100715.todayBills.filter(function(b){
  return String(b.id).indexOf(__fsL100715.q)>=0
   ||(b.memberPhone||"").indexOf(__fsL100715.q)>=0
   ||(b.memberName||"").indexOf(__fsL100715.q)>=0}).slice(0,8))};
}
function __fsd100731(Lup,__this,__args,q){var __fsL100715={__up:Lup,__this:__this,__args:__args};__fsL100715.q=q;var __hs=[__fsc100732,__fsc100733];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsc100735(__fsL100715){
__fsL100715.bills=((S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided}));
__fsL100715.items=(0);__fsL100715.weighed=(0);__fsL100715.drinks=(0);__fsL100715.memberOrders=(0);__fsL100715.amt=(0);
__fsL100715.deposit=(0);__fsL100715.tail=(0);__fsL100715.nearDiscAmt=(0);
}
function __fsc100736(__fsL100715){
__fsL100715.bills.forEach(function(b){
  __fsL100715.amt=__fsL100715.__up.bkR2(__fsL100715.amt+(b.paid||0));
  if(b.memberId||b.memberPhone)__fsL100715.memberOrders++;
  var r=b.bakery||{};
  __fsL100715.items+=r.items!=null?r.items:__fsL100715.__up.bkCount(b.items||[]);
  __fsL100715.weighed+=r.weighed!=null?r.weighed
   :__fsL100715.__up.bkItems(b.items||[]).filter(__fsL100715.__up.bkIsWeighedLine).length;
  __fsL100715.drinks+=r.drinks!=null?r.drinks
   :__fsL100715.__up.bkItems(b.items||[]).filter(__fsL100715.__up.bkIsDrinkLine).length;
  __fsL100715.deposit=__fsL100715.__up.bkR2(__fsL100715.deposit+(r.deposit!=null?r.deposit:__fsL100715.__up.bkCakeLineAmt(b.items||[],"deposit")));
  __fsL100715.tail=__fsL100715.__up.bkR2(__fsL100715.tail+(r.tail!=null?r.tail:__fsL100715.__up.bkCakeLineAmt(b.items||[],"tail")));
  __fsL100715.nearDiscAmt=__fsL100715.__up.bkR2(__fsL100715.nearDiscAmt+(r.nearDiscAmt||0))});
}
function __fsc100737(__fsL100715){
__fsL100715.returns=((S.bills||[]).filter(function(b){
  return billBizDate(b)===today()&&(b.voided||(b.refundAmt||0)>0)}));
__fsL100715.todayStr=(typeof localToday==="function"?localToday():today());
return {__r:1,v:({orders:__fsL100715.bills.length,amt:__fsL100715.amt,items:__fsL100715.items,weighed:__fsL100715.weighed,
  drinks:__fsL100715.drinks,memberOrders:__fsL100715.memberOrders,
  deposit:__fsL100715.deposit,tail:__fsL100715.tail,nearDiscAmt:__fsL100715.nearDiscAmt,
  bookingsToday:__fsL100715.__up.bkData().reservations.filter(function(r){
   return r.pickupDate===__fsL100715.todayStr&&r.status!=="已取消"}).length,
  pending:__fsL100715.__up.bkPending().length,
  nearBatches:__fsL100715.__up.bkNearBatches().length,
  returns:__fsL100715.returns.length,
  returnAmt:__fsL100715.__up.bkR2(__fsL100715.returns.reduce(function(s,b){return s+(b.refundAmt||b.voidedAmt||0)},0)),
  holds:(S.holds||[]).length})};
}
function __fsd100734(Lup,__this,__args){var __fsL100715={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100735,__fsc100736,__fsc100737];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsc100738(__fsL100715){
__fsL100715.bkOn=function bkOn(){try{return typeof bizModeName==="function"&&bizModeName()==="烘焙"}catch(e){return false}};
__fsL100715.bkR2=function bkR2(n){return Math.round((+n||0)*100)/100};
__fsL100715.bkCfg=function bkCfg(){
 if(!S.bakeryCfg||typeof S.bakeryCfg!=="object")S.bakeryCfg={};
 var c=S.bakeryCfg;
 if(c.nearHours==null)c.nearHours=6;      /* 临期判定：到期前几小时 */
 if(c.nearDisc==null)c.nearDisc=7;        /* 临期折扣（折） */
 if(c.depositPct==null)c.depositPct=50;   /* 蛋糕定金建议比例 % */
 return c};
__fsL100715.bkItems=function bkItems(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})};
__fsL100715.bkCount=function bkCount(order){return __fsL100715.bkItems(order).reduce(function(s,i){return s+(i.qty||0)},0)};
__fsL100715.bkData=function bkData(){return (typeof ensureBakery==="function")?ensureBakery()
 :(S.bakery=S.bakery||{cakes:[],reservations:[],batches:[],accessories:{}})};
}
function __fsc100739(__fsL100715){
__fsL100715.bkPending=function bkPending(){return __fsL100715.bkData().reservations.filter(function(r){
 return r.status==="待制作"||r.status==="制作中"||r.status==="待取货"})};
__fsL100715.bkIsDrinkDish=function bkIsDrinkDish(d){return d&&d.cat==="现做饮品"};
__fsL100715.bkIsDrinkLine=function bkIsDrinkLine(i){
 if(/现做/.test(i.note||""))return true;
 var d=i.dishId?dishById(i.dishId):null;return __fsL100715.bkIsDrinkDish(d)};
__fsL100715.bkIsWeighedLine=function bkIsWeighedLine(i){return (i.weight||0)>0||/手动称重|称重散装/.test(i.note||"")};
__fsL100715.bkCakeLineAmt=function bkCakeLineAmt(order,kind){
 return __fsL100715.bkR2(__fsL100715.bkItems(order).filter(function(i){
  return i.bkKind===kind||(kind==="tail"&&/尾款/.test(i.name))
   ||(kind==="deposit"&&/定金/.test(i.name))})
  .reduce(function(s,i){return s+i.price*i.qty},0))};
}
function __fsc100740(__fsL100715){
__fsL100715.bkBatchState=function bkBatchState(x){
 if(x.status==="已售完")return{key:"soldout",label:"已售完",cls:"b-free"};
 var exp=new Date(String(x.expireAt).replace(/-/g,"/")).getTime();
 var left=exp-Date.now();
 if(left<0)return{key:"expired",label:"已过期",cls:"b-off"};
 if(left<__fsL100715.bkCfg().nearHours*3600000)
  return{key:"near",label:"临期 "+Math.max(1,Math.round(left/3600000))+" 小时",cls:"b-busy"};
 var bakedDay=String(x.bakedAt||"").slice(0,10);
 if(bakedDay===(typeof localToday==="function"?localToday():today()))
  return{key:"today",label:"当日出炉",cls:"b-free"};
 return{key:"onsale",label:"在售 · 剩 "+Math.ceil(left/86400000)+" 天",cls:"b-free"}};
__fsL100715.bkBatchesOf=function bkBatchesOf(name){return __fsL100715.bkData().batches.filter(function(x){
 return x.item===name&&x.status!=="已售完"&&(x.qty||0)>0})};
__fsL100715.bkDishBatchBadge=function bkDishBatchBadge(d){
 var bs=__fsL100715.bkBatchesOf(d.name);if(!bs.length)return"";
 var keys=bs.map(function(x){return __fsL100715.bkBatchState(x).key});
 if(keys.indexOf("near")>=0)return"临期 "+__fsL100715.bkCfg().nearDisc+" 折";
 if(keys.indexOf("today")>=0)return"当日出炉";
 if(keys.every(function(k){return k==="expired"}))return"批次已过期";
 return""};
}
function __fsc100741(__fsL100715){
__fsL100715.bkExpiredOnly=function bkExpiredOnly(d){
 var bs=__fsL100715.bkBatchesOf(d.name);if(!bs.length)return false;
 return bs.every(function(x){return __fsL100715.bkBatchState(x).key==="expired"})};
__fsL100715.bkNearBatches=function bkNearBatches(){return __fsL100715.bkData().batches.filter(function(x){
 return __fsL100715.bkBatchState(x).key==="near"})};
__fsL100715.bkCatHidden=function bkCatHidden(cat){
 if(__fsL100715.BK_CATS.indexOf(cat)>=0)return false;
 if(__fsL100715.BK_MILK_CATS.indexOf(cat)>=0||__fsL100715.BK_COFFEE_CATS.indexOf(cat)>=0)return true;
 if(S.bakerySeeded&&__fsL100715.BK_OTHER_CATS.indexOf(cat)>=0)return true;
 return false};
__fsL100715.bkHideEl=function bkHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-bk-hidden","1")}};
__fsL100715.bkIsolate=function bkIsolate(){return __fsd100717(__fsL100715,this,arguments)};
__fsL100715.bkSeedPlan=function bkSeedPlan(){
 var newCats=[],newDishes=[];
 __fsL100715.BK_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="bk-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1],
    barcode:sd[2],weighed:!!sd[3]})})});
 return{newCats:newCats,newDishes:newDishes}};
}
function __fsc100742(__fsL100715){
__fsL100715.bkSeedOpen=function bkSeedOpen(){
 var p=__fsL100715.bkSeedPlan();
 showModal("<h2>一键套用烘焙分类</h2>"
  +'<div class="card"><div>分类：'+__fsL100715.BK_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、产品 <b>'
  +p.newDishes.length+'</b> 件（示例价，会员价约 95 折，称重散装带 PLU，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、产品、价格、条码一律不覆盖、不删除；'
  +'套用后收银页只显示烘焙分类，其他业态数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)};
__fsL100715.bkSeedApply=function bkSeedApply(){
 var p=__fsL100715.bkSeedPlan();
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
 toast("烘焙分类已套用：新增分类 "+p.newCats.length+"、产品 "+p.newDishes.length)};
__fsL100715.bkMember=function bkMember(){return S.bakeryMemberId?memberById(S.bakeryMemberId):null};
__fsL100715.bkMemBarHtml=function bkMemBarHtml(){
 var m=__fsL100715.bkMember();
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
  +'</div><div id="bkMemRes"></div></div>'};
__fsL100715.bkWeighOpen=function bkWeighOpen(d){
 __fsL100715._bkWeigh={id:d.id,jin:0.5};
 __fsL100715.bkWeighRender()};
__fsL100715.bkWeighRender=function bkWeighRender(){
 var d=dishById(__fsL100715._bkWeigh.id);if(!d)return;
 showModal("<h2>称重散装 · "+esc(d.name)+"</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">PLU '+(d.barcode?esc(d.barcode):"未绑")+'</span>'
  +'<span class="badge b-busy">电子秤未接通 · 手动输重</span>'
  +'<span class="badge b-busy">价签打印机未接通</span></div>'
  +'<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>重量（斤）</span><input id="bk-weigh-jin" type="number" min="0" step="0.01" inputmode="decimal" value="'+__fsL100715._bkWeigh.jin+'" oninput="bkWeighCalc()"></label>'
  +'<label class="f"><span>重量（克）</span><input id="bk-weigh-gram" type="number" min="0" step="10" inputmode="numeric" value="'+Math.round(__fsL100715._bkWeigh.jin*500)+'" oninput="bkWeighGram()"></label>'
  +'</div><div class="row" style="gap:8px;flex-wrap:wrap">'
  +[0.5,1,1.5,2].map(function(w){
    return '<button class="btn big" data-bk-act="weigh-quick" data-v="'+w+'">'+w+' 斤</button>'}).join("")
  +'</div><p style="font-size:19px;margin-top:12px">单价 '+money(d.price)+'/斤 · 应收 '
  +'<b class="money" id="bk-weigh-amt">'+money(__fsL100715.bkR2(d.price*__fsL100715._bkWeigh.jin))+'</b></p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="weigh-do">称重加入收银</button></div>',true)};
}
