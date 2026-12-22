/* split-deep2: modules/cashier/06-order-checkout.js 第2-800行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 06-order-checkout.js：点菜/预订预点/结账（原 index.html 16653-19117 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 点菜 ---------- */
/* 按字母找菜：拼音首字母（如 sz→水煮）、全拼（如 shuizhu）、菜名、条码都能搜 */
/* split-gpt: dishPyMatch 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: dishAlphaKbHtml 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
window.dishAlphaKey=function(ctx,k){
 var cur=ctx==="fast"?fastQ:ctx==="waiter"?waiterQ:dishQ;
 var next=k==="clear"?"":k==="back"?String(cur||"").slice(0,-1):String(cur||"")+k;
 if(ctx==="fast")window.fastSearchInput(next);
 else if(ctx==="waiter")window.waiterSearch(next);
 else window.dishSearchInput(next)};
document.addEventListener("pointerdown",function(e){
 var b=e.target.closest&&e.target.closest("[data-dish-alpha]");if(!b)return;
 e.preventDefault();window.dishAlphaKey(b.getAttribute("data-ctx"),b.getAttribute("data-dish-alpha"))});
document.addEventListener("pointerdown",function(e){
 var b=e.target.closest&&e.target.closest("[data-dish-kb]");if(!b)return;
 e.preventDefault();var ctx=b.getAttribute("data-dish-kb");
 window._dishKbOpen=window._dishKbOpen||{};
 window._dishKbOpen[ctx]=!window._dishKbOpen[ctx];
 document.querySelectorAll('[data-kb-pad="'+ctx+'"]').forEach(function(p){p.style.display=window._dishKbOpen[ctx]?"block":"none"});
 b.textContent=window._dishKbOpen[ctx]?"收起键盘":"⌨ 键盘"});
/* 搜菜名和键盘一体 + 手写字母识别（$1 笔画模板匹配 A-Z） */
window._dishHwOpen=false;window._dishHw={ctx:"dish",strokes:[],cur:null,timer:0};
window._dishKbOpen=window._dishKbOpen||{};
window.dishKbShow=function(ctx){window._dishKbOpen[ctx]=true;
 document.querySelectorAll('[data-kb-pad="'+ctx+'"]').forEach(function(p){p.style.display="block"});
 document.querySelectorAll('[data-dish-kb="'+ctx+'"]').forEach(function(b){b.textContent="收起键盘"})};
/* split-gpt: dishSearchUnitHtml 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
var DISH_HW_T={
A:[[[0,1,.5,0,1,1],[.22,.66,.78,.66]]],B:[[[0,0,0,1],[0,0,.62,0,.78,.16,.62,.44,0,.48],[0,.48,.68,.48,.84,.68,.68,.94,0,1]]],
C:[[[.92,.18,.6,0,.22,.12,.02,.5,.22,.88,.6,1,.92,.82]]],D:[[[0,0,0,1],[0,0,.55,0,.92,.3,.92,.7,.55,1,0,1]]],
E:[[[.85,0,0,0,0,1,.85,1],[0,.5,.68,.5]]],F:[[[.85,0,0,0,0,1],[0,.5,.65,.5]]],
G:[[[.92,.2,.6,0,.2,.14,.02,.5,.22,.88,.6,1,.95,.86,.95,.58,.58,.58]]],
H:[[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]]],I:[[[.5,0,.5,1],[.15,0,.85,0],[.15,1,.85,1]]],
J:[[[.85,0,.85,.78,.62,1,.25,.95,.05,.72]]],K:[[[0,0,0,1],[.9,0,0,.55],[.25,.42,.9,1]]],
L:[[[0,0,0,1,.85,1]]],M:[[[0,1,0,0,.5,.55,1,0,1,1]]],N:[[[0,1,0,0,1,1,1,0]]],
O:[[[.5,0,.88,.12,1,.5,.88,.88,.5,1,.12,.88,0,.5,.12,.12,.5,0]]],
P:[[[0,1,0,0,.65,0,.88,.2,.65,.48,0,.48]]],Q:[[[.5,0,.88,.12,1,.5,.88,.88,.5,1,.12,.88,0,.5,.12,.12,.5,0],[.62,.72,1,1]]],
R:[[[0,1,0,0,.65,0,.88,.2,.65,.48,0,.48],[.45,.48,.92,1]]],
S:[[[.9,.16,.58,0,.16,.1,.08,.34,.3,.5,.72,.58,.92,.74,.8,.96,.4,1,.08,.86]]],
T:[[[0,0,1,0],[.5,0,.5,1]]],U:[[[0,0,0,.72,.25,1,.75,1,1,.72,1,0]]],
V:[[[0,0,.5,1,1,0]]],W:[[[0,0,.22,1,.5,.35,.78,1,1,0]]],X:[[[0,0,1,1],[1,0,0,1]]],
Y:[[[0,0,.5,.45,1,0],[.5,.45,.5,1]]],Z:[[[0,0,1,0,0,1,1,1]]]};
/* split-gpt: dishHwPts 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: dishHwNorm 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: dishHwDist 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: dishHwBest 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
window.dishHwRecognize=function(strokes){
 var cand=dishHwNorm(dishHwPts(strokes));if(!cand)return "";
 var best="",bd=1e9;
 Object.keys(DISH_HW_T).forEach(function(L){DISH_HW_T[L].forEach(function(tpl){
  var pts=[];tpl.forEach(function(st){for(var i=0;i<st.length;i+=2)pts.push({x:st[i]*100,y:st[i+1]*100})});
  var tn=dishHwNorm(pts);if(!tn)return;var dd=dishHwBest(cand,tn);
  if(dd<bd){bd=dd;best=L}})});
 return bd<0.42?best:""};
/* split-gpt: dishHwDraw 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: dishHwCommit 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
document.addEventListener("pointerdown",function(e){
 var b=e.target.closest&&e.target.closest("[data-dish-hw]");
 if(b){e.preventDefault();var ctx=b.getAttribute("data-ctx"),act=b.getAttribute("data-dish-hw");
  if(act==="toggle"){window._dishHwOpen=!window._dishHwOpen;window._dishHw.ctx=ctx;
   document.querySelectorAll("[data-hw-pad]").forEach(function(p){p.style.display=window._dishHwOpen?"block":"none"})}
  else if(act==="clearpad"){window._dishHw.strokes=[];var cv=document.querySelector('[data-hw-canvas="'+ctx+'"]');if(cv)dishHwDraw(cv)}
  else if(act==="recognize")dishHwCommit(ctx);
  return}
 var cv=e.target.closest&&e.target.closest("[data-hw-canvas]");if(!cv)return;
 e.preventDefault();clearTimeout(window._dishHw.timer);
 window._dishHw.ctx=cv.getAttribute("data-hw-canvas");
 var r=cv.getBoundingClientRect();
 var pt={x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height};
 window._dishHw.cur=[pt];window._dishHw.strokes.push(window._dishHw.cur);dishHwDraw(cv)});
document.addEventListener("pointermove",function(e){
 if(!window._dishHw.cur)return;var cv=document.querySelector('[data-hw-canvas="'+window._dishHw.ctx+'"]');if(!cv)return;
 var r=cv.getBoundingClientRect();
 window._dishHw.cur.push({x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height});
 dishHwDraw(cv)});
document.addEventListener("pointerup",function(){
 if(!window._dishHw.cur)return;window._dishHw.cur=null;var ctx=window._dishHw.ctx;
 clearTimeout(window._dishHw.timer);
 window._dishHw.timer=setTimeout(function(){if(window._dishHw.strokes.length)dishHwCommit(ctx)},900)});
/* T069/R009 图片失效/丢失占位+缺图清单: 外链图不显示给占位, 本机图文件丢了 onerror 换占位;
   菜品设置页扫 dscj-img 引用与本机图片文件差集, 列清单提示, 不静默无图 */
/* split-gpt: dishImgMissingHtml 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: dishImgHtml 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: missingDishImages 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: missingDishImagesHtml 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: dishGrid 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
var cartOpenKey="";
/* 购物车勾选（老公2026-12-21）：菜品前勾选框+顶部全选，选中接转菜/催菜/赠菜/退菜 */
function cartFeeLine(i){return !!(i.tableware||i.buffet||i.buffetOver||i.tea||i.seasoning||i.modeFee)}
function cartSelMap(){if(!window._cartSel)window._cartSel={};return window._cartSel}
function cartSelKeys(t){if(!t)return[];var m=cartSelMap();
 return (t.order||[]).filter(function(i){return m[t.id+":"+i.key]&&i.status!=="returned"&&!cartFeeLine(i)})
  .map(function(i){return i.key})}
function cartSentLike(i){return !!i&&(i.status==="sent"||(isGiftItem(i)&&i.prevStatus==="sent"))}
function cartServed(i){return cartSentLike(i)&&!!i.kdsDone}
function cartStateText(i){if(!i)return"";if(i.status==="returned")return"已退";
 if(cartServed(i))return isGiftItem(i)?"已上菜 · 赠菜":"已上菜";
 if(isGiftItem(i))return i.prevStatus==="sent"?"赠菜 · 已送厨":"赠菜 · 待下单";
 return i.status==="sent"?"已下单":"待下单"}
function cartMixText(items){var a=0,b=0,v=0,g=0;(items||[]).forEach(function(i){
  if(i.status==="returned")return;
  if(isGiftItem(i))g++;else if(cartServed(i)){b++;v++}
  else if(i.status==="sent")b++;else if(i.status==="new")a++});
 var parts=[];if(a)parts.push("待下单 "+a+" 道");
 if(b)parts.push("已下单 "+b+" 道"+(v?"（其中已上菜 "+v+" 道）":""));
 if(g)parts.push("赠菜 "+g+" 道");return parts.join("、")}
function cartSelItems(t){if(!t)return[];var ks=cartSelKeys(t);
 return (t.order||[]).filter(function(i){return ks.indexOf(i.key)>=0})}
function cartSelSyncHead(){
 var boxes=[].slice.call(document.querySelectorAll("#view .cart-pick:not(:disabled)"));
 var on=boxes.filter(function(b){return b.checked}).length;
 var all=document.getElementById("cartSelAll"),cnt=document.getElementById("cartSelCount");
 if(all){all.checked=boxes.length>0&&on===boxes.length;all.indeterminate=on>0&&on<boxes.length}
 if(cnt){var _st=(typeof curTable!=="undefined"&&curTable&&typeof tableById==="function")?tableById(curTable):null;
  cnt.textContent="已选 "+on+" 道"+(on&&_st?"（"+cartMixText(cartSelItems(_st))+"）":"")}}
function cartSelToggle(el){var m=cartSelMap(),k=curTable+":"+el.getAttribute("data-k");
 if(el.checked)m[k]=1;else delete m[k];cartSelSyncHead()}
function cartSelAllToggle(el){var m=cartSelMap();
 document.querySelectorAll("#view .cart-pick:not(:disabled)").forEach(function(b){
  b.checked=el.checked;var k=curTable+":"+b.getAttribute("data-k");
  if(el.checked)m[k]=1;else delete m[k]});
 cartSelSyncHead()}
function __fsc102046(__fsL102042){
__fsL102042.st=(__fsL102042.i.status==="returned"?'<span class="badge" style="background:#fee4e2;color:#b42318">已退</span>'
    :cartServed(__fsL102042.i)?'<span class="badge b-ok">已上菜</span>'
    :__fsL102042.i.status==="sent"?'<span class="badge b-free">已下单</span>'
    :isGiftItem(__fsL102042.i)?'<span class="badge b-res">赠菜</span>'
    :__fsL102042.__up.ctx==="pre"?'<span class="badge b-res">预点</span>':'<span class="badge b-busy">待下单</span>');
if(isGiftItem(__fsL102042.i)&&__fsL102042.i.status!=="returned"&&cartServed(__fsL102042.i))__fsL102042.st+=' <span class="badge b-res">赠菜</span>';
if(__fsL102042.i.waitCall&&!__fsL102042.__up._ffCart)__fsL102042.st+=' <span class="badge" style="background:#e0e7ff;color:#3730a3">等叫</span>';
if(__fsL102042.i.slow&&!__fsL102042.__up._ffCart)__fsL102042.st+=' <span class="badge" style="background:#fef3c7;color:#92400e">缓上</span>';
if(__fsL102042.i.pack)__fsL102042.st+=' <span class="badge" style="background:#dcfce7;color:#166534">打包</span>';
if(__fsL102042.i.called&&!__fsL102042.__up._ffCart)__fsL102042.st+=' <span class="badge b-ok">已叫起</span>';
if(__fsL102042.i.itemDisc)__fsL102042.st+=' <span class="badge b-res">'+__fsL102042.i.itemDisc+'折</span>';
__fsL102042.tasteN=(noteCount(__fsL102042.i,"taste"));__fsL102042.methodN=(noteCount(__fsL102042.i,"method"));
}
function __fsc102047(__fsL102042){
__fsL102042.feeLine=(__fsL102042.i.tableware||__fsL102042.i.buffet||__fsL102042.i.buffetOver||__fsL102042.i.tea||__fsL102042.i.seasoning||__fsL102042.i.modeFee);
__fsL102042.cartOpen=(!__fsL102042.feeLine&&cartOpenKey===__fsL102042.__up.ctx+":"+__fsL102042.i.key);
}
function __fsc102048(__fsL102042){
return {__r:1,v:('<div class="cart-item'+(__fsL102042.cartOpen&&__fsL102042.__up.ctx==="table"?" cart-picked":"")+'">'
   +(__fsL102042.__up.ctx==="table"?(__fsL102042.feeLine?'<span class="cart-pick-sp"></span>'
     :'<input type="checkbox" class="cart-pick" data-k="'+esc(__fsL102042.i.key)+'" onchange="cartSelToggle(this)"'
      +(cartSelMap()[curTable+":"+__fsL102042.i.key]?" checked":"")+(__fsL102042.i.status==="returned"?" disabled":"")
      +' aria-label="勾选'+esc(__fsL102042.i.name)+'">'):"")
   +'<div class="nm">'
   +(__fsL102042.feeLine?"<b>"+esc(__fsL102042.i.name)+"</b>"
     :'<b class="cart-name" data-act="cart-toggle" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)
      +'" title="点菜名展开/收起口味改价" aria-expanded="'+__fsL102042.cartOpen+'">'+esc(__fsL102042.i.name)
      +'<span class="cart-arrow">'+(__fsL102042.cartOpen?"▾":"▸")+"</span></b>")
   +'<div class="cart-badges">'+__fsL102042.st+'</div>'
   +'<div class="muted">'+money(__fsL102042.i.price)+(__fsL102042.i.weight?" × "+__fsL102042.i.weight+"斤":"")+"</div>"
    +(__fsL102042.i.note&&!__fsL102042.i.tableware?'<div class="muted">'+esc(__fsL102042.i.note)+"</div>":"")+"</div>"
   +(__fsL102042.feeLine?'<div class="qty fee-qty"><b>×'+__fsL102042.i.qty+'</b></div>'
    :'<div class="qty"><button data-act="qty" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'" data-d="-1">−</button>'
    +'<button class="qty-num" data-act="item-qty" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)
    +'" title="点数量改数量" style="min-width:44px;font-weight:800;font-size:17px">'+__fsL102042.i.qty+'</button>'
    +'<button data-act="qty" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'" data-d="1">＋</button>'
    +(__fsL102042.i.status!=="returned"&&!isGiftItem(__fsL102042.i)?'<button data-act="return-dish" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'" title="'+(__fsL102042.i.status==="sent"?"退菜 Ctrl+R":"删除")+'" style="width:auto;min-width:52px;padding:0 10px;background:#fee4e2;color:#b42318;border:1px solid #f5b5b0;border-radius:8px;font-weight:800;margin-left:6px;white-space:nowrap">'+(__fsL102042.i.status==="sent"?"退菜":"删除")+'</button>':"")
    +'</div>')
   +'<div class="money" style="width:74px;text-align:right">'+money(__fsL102042.i.price*__fsL102042.i.qty)+"</div></div>"
   +(__fsL102042.feeLine||!__fsL102042.cartOpen||__fsL102042.__up.ctx==="table"?"":'<div class="row cart-ops" style="gap:2px">'
   +(tasteGroups().length?'<button class="mini" data-act="note" data-kind="taste" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+__fsL102042.i.key
     +'" title="'+esc(__fsL102042.i.note||"点开选口味")+'">口味'
     +(__fsL102042.tasteN?'<span class="note-count">已选'+__fsL102042.tasteN+"项</span>":"")+"</button>":"")
   +(__fsL102042.__up._ffCart?"":'<button class="mini" data-act="note" data-kind="method" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+__fsL102042.i.key
   +'" title="'+esc(__fsL102042.i.note||"点开选做法，可自定义")+'">做法'
   +(__fsL102042.methodN?'<span class="note-count">已选'+__fsL102042.methodN+"项</span>":"")+"</button>")
   +'<button class="mini" data-act="gift" title="赠菜 Ctrl+G" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'">赠菜</button>'
    +'<button class="mini" data-act="item-qty" title="改数量 Ctrl+Q" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'">改量</button>'
    +'<button class="mini" data-act="item-price" title="改价 Ctrl+Shift+J" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'">改价</button>'
    +'<button class="mini" data-act="item-disc" title="单品折扣 Ctrl+Shift+D" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'">单折</button>'
    +(__fsL102042.__up._ffCart?"":'<button class="mini" data-act="item-wait" title="等叫：后厨先别做，等叫起再做" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'">'+(__fsL102042.i.waitCall?"取消等叫":"等叫")+'</button>'
    +'<button class="mini" data-act="item-call" title="叫起 Ctrl+J" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'">叫起</button>'
    +'<button class="mini" data-act="item-slow" title="缓上 Ctrl+Shift+H" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'">缓上</button>')
    +'<button class="mini cart-collapse" data-act="cart-toggle" title="收回口味做法" aria-expanded="true" data-ctx="'+__fsL102042.__up.ctx+'" data-k="'+esc(__fsL102042.i.key)+'">收回 ▴</button>'
    +"</div>"))};
}
function __fsd102045(Lup,__this,__args,i){var __fsL102042={__up:Lup,__this:__this,__args:__args};__fsL102042.i=i;var __hs=[__fsc102046,__fsc102047,__fsc102048];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102042);if(__o&&__o.__r)return __o.v}}
function __fsp102044(__fsL102042){return (function (i){return __fsd102045(__fsL102042,this,arguments,i)})}
function __fsp102043(__fsL102042){return ((__fsL102042.order).map(__fsp102044(__fsL102042)))}
function __fsc102049(__fsL102042){
repairOrderKeys(__fsL102042.order);
__fsL102042._ffCart=(__fsL102042.ctx==="fast"&&isFastFoodMode());
if(!__fsL102042.order.length)return {__r:1,v:('<div class="muted" style="padding:14px 0">暂无菜品</div>')};
return {__r:1,v:(__fsp102043(__fsL102042).join(("")))};
}
function cartHtml(order,ctx){var __fsL102042={__this:this,__args:arguments};__fsL102042.order=order;__fsL102042.ctx=ctx;var __hs=[__fsc102049];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102042);if(__o&&__o.__r)return __o.v}}
function tablePeopleModal(t){
 if(!t)return;var c=gapCfg();
 showModal("<h2>修改人数 · "+esc(tableLabel(t))+"</h2>"
  +'<p class="muted">当前 '+t.people+' 人。改完餐具'
  +(c.seasoningOn?'、调料费（'+money(c.seasoningPrice||0)+'/人）':"")
  +(c.teaOn?'、茶位费':"")+'数量自动按新人数同步。</p>'
  +'<div class="row" style="align-items:center;gap:10px">'
  +'<button class="btn big" data-act="table-people-step" data-v="-1">−</button>'
  +'<input id="tp-people" type="number" min="1" max="999" value="'+t.people+'" aria-label="就餐人数" style="height:56px;font-size:24px;text-align:center;flex:1">'
  +'<button class="btn big" data-act="table-people-step" data-v="1">＋</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="table-people-do" data-id="'+t.id+'">保存人数</button></div>')}
function setTablePeople(t,n){
 n=Math.max(1,Math.min(999,parseInt(n,10)||1));
 var old=t.people||0;t.people=n;
 var hasWare=(t.order||[]).some(function(i){return i.tableware});
 if(hasWare||S.settings.tableware)addTableware(t,n,hasWare||S.settings.tableware);
 syncPerPersonFees(t);
 log("修改人数",tableLabel(t)+" "+old+"人→"+n+"人");
 save();return n}
function wholeNoteInput(v){var t=S.tables.find(function(x){return x.id===curTable});if(!t)return;t.wholeNote=String(v||"").slice(0,120);save()}
function soldoutSchedActive(d,now){
 var w=d.soldoutWindow;if(!w||!w.start||!w.end)return false;
 now=now||new Date();
 var ds=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
 if(w.fromDate&&ds<w.fromDate)return false;
 if(w.toDate&&ds>w.toDate)return false;
 if(Array.isArray(w.weekdays)&&w.weekdays.length&&w.weekdays.indexOf(now.getDay())<0)return false;
 var hm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
 return w.start<=w.end?(hm>=w.start&&hm<w.end):(hm>=w.start||hm<w.end)}
function applySoldoutSchedule(){
 if(typeof S==="undefined"||!S.dishes)return;
 var today=localToday(),changed=false;
 S.dishes.forEach(function(d){
  /* 次日自动恢复：昨天手动沽清的今天恢复（份数0和定时除外） */
  if(d.soldout&&d.soldoutDate&&d.soldoutDate<today&&!d.soldoutByQty&&!soldoutSchedActive(d)){
   d.soldout=false;d.soldoutDate="";changed=true}
  var act=soldoutSchedActive(d);
  if(act&&!d.soldout){d.soldout=true;d.soldoutBySched=true;changed=true}
  if(!act&&d.soldoutBySched){d.soldout=false;d.soldoutBySched=false;changed=true}});
 if(changed&&typeof save==="function")save()}
function soldMarketFill(sel){var v=(sel.value||"").split("|");if(v.length<2)return;
 var a=document.getElementById("sold-start"),b=document.getElementById("sold-end");
 if(a)a.value=v[0];if(b)b.value=v[1]}
function soldSchedFromForm(){
 var start=($("#sold-start")||{}).value||"",end=($("#sold-end")||{}).value||"";
 if(!start||!end){toast("填定时开始和结束时间，或选市别");return null}
 window._soldStart=start;window._soldEnd=end;
 window._soldFrom=($("#sold-from")||{}).value||"";window._soldTo=($("#sold-to")||{}).value||"";
 return{start:start,end:end,fromDate:window._soldFrom,toDate:window._soldTo,
  weekdays:[...document.querySelectorAll(".sold-wd:checked")].map(function(x){return parseInt(x.value,10)})}}
var SOLD_REASONS=["没料了","食材不新鲜","厨师不在","设备坏了","备菜不足","临时下架","季节菜结束","其他"];
function soldReason(){var c=(document.getElementById("sold-reason-custom")||{}).value||"";
 if(c.trim())return c.trim().slice(0,30);
 return (document.getElementById("sold-reason")||{}).value||"没料了"}
function soldRecord(d,action,reason){
 if(!Array.isArray(S.soldoutLog))S.soldoutLog=[];
 var by=(S.currentUser&&S.currentUser.name)||"本机";
 var at=new Date().toLocaleString("zh-CN",{hour12:false});
 S.soldoutLog.unshift({dish:d.name,action:action,reason:reason||"",by:by,at:at});
 S.soldoutLog=S.soldoutLog.slice(0,200);
 d.soldoutReason=action==="沽清"?(reason||""):"";d.soldoutBy=by;d.soldoutAt=at}
function soldOrderedWarn(d){
 var n=0,tables=[];
 (S.tables||[]).forEach(function(t){var q=(t.order||[]).filter(function(i){
   return i.dishId===d.id&&i.status!=="returned"}).reduce(function(a,i){return a+i.qty},0);
  if(q){n+=q;tables.push(tableLabel(t)+"×"+q)}});
 return n?("注意："+d.name+" 已下单 "+n+" 份（"+tables.join("、")+"），先和客人说一声"):""}
function soldSubstitute(d){
 var alt=S.dishes.filter(function(x){return x.id!==d.id&&x.cat===d.cat&&!x.soldout})[0];
 return alt?alt.name:""}
function __fsc102051(__fsL102050){
__fsL102050.q=(window._soldQ||"");
__fsL102050.catF=(window._soldCatF||"全部");
if(!window._soldPicked)window._soldPicked={};
__fsL102050.list=(S.dishes.filter(function(d){return (__fsL102050.catF==="全部"||d.cat===__fsL102050.catF)&&(!__fsL102050.q||d.name.indexOf(__fsL102050.q)>=0||d.cat.indexOf(__fsL102050.q)>=0)}));
}
function __fsc102052(__fsL102050){
showModal("<h2>沽清 / 恢复</h2>"
  +'<div class="row" style="margin-bottom:12px"><input id="sold-q" placeholder="搜菜名" value="'+esc(__fsL102050.q)+'" style="flex:1;min-width:0" oninput="window._soldQ=this.value;soldoutModal();var e=document.getElementById(\'sold-q\');e.focus();e.setSelectionRange(e.value.length,e.value.length)">'
  +'<span class="muted">已沽清 '+S.dishes.filter(function(d){return d.soldout}).length+' 道</span></div>'
  +'<div style="border:1.5px solid var(--line);border-radius:12px;padding:12px;margin-bottom:12px">'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:10px"><b>沽清原因</b>'
  +'<select id="sold-reason" aria-label="沽清原因">'+SOLD_REASONS.map(function(r){return "<option>"+r+"</option>"}).join("")+'</select>'
  +'<input id="sold-reason-custom" placeholder="自填原因（填了用这个）" style="flex:1;min-width:160px"></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px"><b>分类批量</b>'
  +'<select id="sold-cat" aria-label="沽清分类">'+S.cats.map(function(cat){return "<option>"+esc(cat)+"</option>"}).join("")+'</select>'
  +'<button class="btn red" data-act="soldout-cat" data-v="1">整类沽清</button>'
  +'<button class="btn pri" data-act="soldout-cat" data-v="0">整类恢复</button></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px"><b>定时沽清</b>'
  +'<label>从 <input id="sold-from" type="date" value="'+(window._soldFrom||"")+'"></label>'
  +'<label>到 <input id="sold-to" type="date" value="'+(window._soldTo||"")+'"></label>'
  +'<select id="sold-market" aria-label="市别" onchange="soldMarketFill(this)"><option value="">选市别填时间</option>'
  +marketList().filter(function(m){return m.on!==false}).map(function(m){
    return '<option value="'+esc(m.start)+"|"+esc(m.end)+'">'+esc(m.name)+" "+esc(m.start)+"-"+esc(m.end)+"</option>"}).join("")+'</select>'
  +'<label>开始 <input id="sold-start" type="time" value="'+(window._soldStart||"")+'"></label>'
  +'<label>结束 <input id="sold-end" type="time" value="'+(window._soldEnd||"")+'"></label></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px"><span class="muted">每周重复</span>'
  +[["一",1],["二",2],["三",3],["四",4],["五",5],["六",6],["日",0]].map(function(w){
    return '<label class="row" style="gap:4px"><input type="checkbox" class="sold-wd" value="'+w[1]+'">周'+w[0]+'</label>'}).join("")
  +'<span class="muted">填好后点每道菜的「定时」，或</span>'
  +'<button class="btn" data-act="soldout-cat-sched">定时用到所选分类</button></div></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:10px"><b>按分类挑</b>'
  +["全部"].concat(S.cats).map(function(cat){var n=cat==="全部"?S.dishes.length:S.dishes.filter(function(d){return d.cat===cat}).length;
    return '<button class="btn '+(__fsL102050.catF===cat?"pri":"")+'" data-act="sold-pick-cat" data-v="'+esc(cat)+'">'+esc(cat)+"（"+n+"）</button>"}).join("")+'</div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:10px;padding:10px;border:1.5px dashed #c9a86a;border-radius:12px">'
  +'<b>勾选多选</b><span id="sold-pick-count">已勾选 '+Object.keys(window._soldPicked).length+' 道</span>'
  +'<button class="btn" data-act="sold-pick-all">全选当前显示（'+__fsL102050.list.length+'道）</button>'
  +'<button class="btn" data-act="sold-pick-none">取消勾选</button>'
  +'<button class="btn red" data-act="sold-pick-batch" data-v="1">批量沽清勾选的</button>'
  +'<button class="btn pri" data-act="sold-pick-batch" data-v="0">批量恢复勾选的</button></div>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;max-height:55vh;overflow:auto">'
  +__fsL102050.list.map(function(d){return '<div class="row" style="border:1px solid var(--line);border-radius:10px;padding:9px 11px;background:'+(d.soldout?"#fee4e2":"#fff")+'">'
    +'<label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" class="sold-pick" data-id="'+d.id+'" style="width:26px;height:26px"'+(window._soldPicked[d.id]?" checked":"")+' onchange="window._soldPicked[this.dataset.id]=this.checked;if(!this.checked)delete window._soldPicked[this.dataset.id];document.getElementById(\'sold-pick-count\').textContent=\'已勾选 \'+Object.keys(window._soldPicked).length+\' 道\'"><b>勾选</b></label>'
    +'<span class="grow"><b>'+esc(d.name)+'</b> <span class="muted">'+esc(d.cat)+'</span>'
    +(d.soldout?' <b style="color:#c93b32">已沽清</b>'
      +(d.soldoutReason?' <span class="muted">'+esc(d.soldoutReason)+'</span>':"")
      +(soldSubstitute(d)?' <span class="muted">替代：'+esc(soldSubstitute(d))+'</span>':"")
      :(d.remainQty!=null?' <b style="color:#c93b32">剩 '+d.remainQty+' 份</b>':' <span class="muted">不限量</span>'))+'</span>'
    +'<input id="sold-qty-'+d.id+'" type="number" min="0" step="1" placeholder="剩余份数" value="'+(d.remainQty==null?"":d.remainQty)+'" style="width:96px" aria-label="'+esc(d.name)+'剩余份数">'
    +'<button class="btn" data-act="soldout-qty" data-id="'+d.id+'">设份数</button>'
    +(d.remainQty!=null?'<button class="btn" data-act="soldout-unlimited" data-id="'+d.id+'">不限量</button>':"")
    +'<button class="btn" data-act="soldout-sched" data-id="'+d.id+'">定时</button>'
    +(d.soldoutWindow?'<button class="btn" data-act="soldout-sched-clear" data-id="'+d.id+'">取消定时</button>':"")
    +'<button class="btn '+(d.soldout?"pri":"red")+'" data-act="soldout-toggle" data-id="'+d.id+'">'+(d.soldout?"恢复":"沽清")+'</button>'
    +(d.soldoutWindow?'<div class="muted" style="width:100%">定时 '+esc(d.soldoutWindow.fromDate||"")+(d.soldoutWindow.toDate?"~"+esc(d.soldoutWindow.toDate):"")
      +" "+esc(d.soldoutWindow.start)+"-"+esc(d.soldoutWindow.end)
      +((d.soldoutWindow.weekdays||[]).length?" 每周"+d.soldoutWindow.weekdays.map(function(x){return "日一二三四五六"[x]}).join("、"):"")+'</div>':"")
    +'</div>'}).join("")
  +'</div>'
  +((S.soldoutLog||[]).length?'<div style="margin-top:12px"><b>沽清记录</b>'
    +'<div style="max-height:160px;overflow:auto;margin-top:6px">'
    +(S.soldoutLog||[]).slice(0,30).map(function(r){
      return '<div class="row" style="padding:5px 2px;border-bottom:1px solid var(--line)"><span class="grow">'
       +esc(r.dish)+" "+esc(r.action)+(r.reason?"（"+esc(r.reason)+"）":"")+'</span>'
       +'<span class="muted">'+esc(r.by)+" "+esc(r.at)+'</span></div>'}).join("")+'</div></div>':"")
  +'<div class="foot"><button class="btn pri big" data-act="close">完成</button></div>',true)
}
function soldoutModal(){var __fsL102050={__this:this,__args:arguments};var __hs=[__fsc102051,__fsc102052];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102050);if(__o&&__o.__r)return __o.v}}
function __fsc1606(L){
syncPerPersonFees(L.t);
L.cats=(S.cats.slice());
if(L.cats.indexOf("全部")<0){L._ai=(L.cats.indexOf("套餐"));L.cats.splice(L._ai>=0?L._ai+1:L.cats.length,0,"全部")}
L.h=(dualOrderBarHtml("biz")+'<div class="row" style="margin-bottom:12px"><button class="btn" data-act="back-tables">← 返回桌台</button>'
  +'<b style="font-size:21px">'+esc(tableLabel(L.t))+'</b>'
  +(linkMembers(L.t).length?'<span class="badge b-res">联台</span>':"")
  +'<span class="muted">'+L.t.people+"人 · 服务员 "+esc(L.t.waiter)+" · "+esc(L.t.openedAt)+" 开台"+(L.t.deposit?" · 押金 "+money(L.t.deposit):"")+"</span>"
  +'<button class="btn" data-act="table-people" data-id="'+L.t.id+'">修改人数</button>'
  +'<span class="grow"></span>'+fastCallBtnHtml()
  +'<button class="voice" id="voiceBtn" data-act="voice">AI语音点餐</button>'
  +'<button class="btn red" data-act="soldout-open">沽清</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish">＋ 临时菜 <small>Ctrl+N</small></button>':"")+"</div>");
L.h+='<div class="orderwrap has-cart-rail"><div class="order-main">'
  +'<div class="row" style="margin-bottom:10px;flex-wrap:wrap;gap:10px;align-items:stretch">'
  +memBarHtml("table",L.t.memberId||"")
  +'<input id="dishSearch" class="dish-search-big" style="flex:1 1 0;min-width:0" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(dishQ)+'" oninput="dishSearchInput(this.value)">' 
  +'</div>'
  +'<div class="cats">'+L.cats.map(function(c){return '<button data-act="cat" data-c="'+esc(c)+'" class="'+(catF===c?"on":"")+'">'+esc(c)+(catF===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(catF,dishQ,"add-dish",L.t)+"</div>";
L._railItem=(null);
if(cartOpenKey.indexOf("table:")===0){L._rk=(cartOpenKey.slice(6));
  L._railItem=(L.t.order||[]).filter(function(i){return i.key===L._rk&&!cartFeeLine(i)})[0]||null}
L._railOpsHtml=("");
if(L._railItem){L._ri=(L._railItem);L._tN=(noteCount(L._ri,"taste"));L._mN=(noteCount(L._ri,"method"));
  L._railOpsHtml='<div class="cart-rail-dish" title="'+esc(L._ri.name)+'">'+esc(L._ri.name)+'</div>'
  +(tasteGroups().length?'<button class="btn" data-act="note" data-kind="taste" data-ctx="table" data-k="'+esc(L._ri.key)
    +'" title="'+esc(L._ri.note||"点开选口味")+'">口味'+(L._tN?'<small>已选'+L._tN+'项</small>':"")+'</button>':"")
  +'<button class="btn" data-act="note" data-kind="method" data-ctx="table" data-k="'+esc(L._ri.key)
   +'" title="'+esc(L._ri.note||"点开选做法，可自定义")+'">做法'+(L._mN?'<small>已选'+L._mN+'项</small>':"")+'</button>'
  +'<button class="btn" data-act="gift" title="赠菜 Ctrl+G" data-ctx="table" data-k="'+esc(L._ri.key)+'">赠菜</button>'
  +'<button class="btn" data-act="item-qty" title="改数量 Ctrl+Q" data-ctx="table" data-k="'+esc(L._ri.key)+'">改量</button>'
  +'<button class="btn" data-act="item-price" title="改价 Ctrl+Shift+J" data-ctx="table" data-k="'+esc(L._ri.key)+'">改价</button>'
  +'<button class="btn" data-act="item-disc" title="单品折扣 Ctrl+Shift+D" data-ctx="table" data-k="'+esc(L._ri.key)+'">单折</button>'
  +'<button class="btn" data-act="item-wait" title="等叫：后厨先别做，等叫起再做" data-ctx="table" data-k="'+esc(L._ri.key)+'">'+(L._ri.waitCall?"取消等叫":"等叫")+'</button>'
  +'<button class="btn" data-act="item-call" title="叫起 Ctrl+J" data-ctx="table" data-k="'+esc(L._ri.key)+'">叫起</button>'
  +'<button class="btn" data-act="item-slow" title="缓上 Ctrl+Shift+H" data-ctx="table" data-k="'+esc(L._ri.key)+'">缓上</button>'
  +'<div class="cart-rail-sep"></div>'}
L._selN=(cartSelKeys(L.t).length);
L._selAll=((L.t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)}).length);
}
