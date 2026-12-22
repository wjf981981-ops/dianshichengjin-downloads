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
function cartHtml(order,ctx){repairOrderKeys(order);
 var _ffCart=(ctx==="fast"&&isFastFoodMode());
 if(!order.length)return '<div class="muted" style="padding:14px 0">暂无菜品</div>';
 return order.map(function(i){
   var st=i.status==="returned"?'<span class="badge" style="background:#fee4e2;color:#b42318">已退</span>'
    :cartServed(i)?'<span class="badge b-ok">已上菜</span>'
    :i.status==="sent"?'<span class="badge b-free">已下单</span>'
    :isGiftItem(i)?'<span class="badge b-res">赠菜</span>'
    :ctx==="pre"?'<span class="badge b-res">预点</span>':'<span class="badge b-busy">待下单</span>';
   if(isGiftItem(i)&&i.status!=="returned"&&cartServed(i))st+=' <span class="badge b-res">赠菜</span>';
   if(i.waitCall&&!_ffCart)st+=' <span class="badge" style="background:#e0e7ff;color:#3730a3">等叫</span>';
   if(i.slow&&!_ffCart)st+=' <span class="badge" style="background:#fef3c7;color:#92400e">缓上</span>';
   if(i.pack)st+=' <span class="badge" style="background:#dcfce7;color:#166534">打包</span>';
   if(i.called&&!_ffCart)st+=' <span class="badge b-ok">已叫起</span>';
   if(i.itemDisc)st+=' <span class="badge b-res">'+i.itemDisc+'折</span>';
  var tasteN=noteCount(i,"taste"),methodN=noteCount(i,"method");
  var feeLine=i.tableware||i.buffet||i.buffetOver||i.tea||i.seasoning||i.modeFee;
  var cartOpen=!feeLine&&cartOpenKey===ctx+":"+i.key;
   return '<div class="cart-item'+(cartOpen&&ctx==="table"?" cart-picked":"")+'">'
   +(ctx==="table"?(feeLine?'<span class="cart-pick-sp"></span>'
     :'<input type="checkbox" class="cart-pick" data-k="'+esc(i.key)+'" onchange="cartSelToggle(this)"'
      +(cartSelMap()[curTable+":"+i.key]?" checked":"")+(i.status==="returned"?" disabled":"")
      +' aria-label="勾选'+esc(i.name)+'">'):"")
   +'<div class="nm">'
   +(feeLine?"<b>"+esc(i.name)+"</b>"
     :'<b class="cart-name" data-act="cart-toggle" data-ctx="'+ctx+'" data-k="'+esc(i.key)
      +'" title="点菜名展开/收起口味改价" aria-expanded="'+cartOpen+'">'+esc(i.name)
      +'<span class="cart-arrow">'+(cartOpen?"▾":"▸")+"</span></b>")
   +'<div class="cart-badges">'+st+'</div>'
   +'<div class="muted">'+money(i.price)+(i.weight?" × "+i.weight+"斤":"")+"</div>"
    +(i.note&&!i.tableware?'<div class="muted">'+esc(i.note)+"</div>":"")+"</div>"
   +(feeLine?'<div class="qty fee-qty"><b>×'+i.qty+'</b></div>'
    :'<div class="qty"><button data-act="qty" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'" data-d="-1">−</button>'
    +'<button class="qty-num" data-act="item-qty" data-ctx="'+ctx+'" data-k="'+esc(i.key)
    +'" title="点数量改数量" style="min-width:44px;font-weight:800;font-size:17px">'+i.qty+'</button>'
    +'<button data-act="qty" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'" data-d="1">＋</button>'
    +(i.status!=="returned"&&!isGiftItem(i)?'<button data-act="return-dish" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'" title="'+(i.status==="sent"?"退菜 Ctrl+R":"删除")+'" style="width:auto;min-width:52px;padding:0 10px;background:#fee4e2;color:#b42318;border:1px solid #f5b5b0;border-radius:8px;font-weight:800;margin-left:6px;white-space:nowrap">'+(i.status==="sent"?"退菜":"删除")+'</button>':"")
    +'</div>')
   +'<div class="money" style="width:74px;text-align:right">'+money(i.price*i.qty)+"</div></div>"
   +(feeLine||!cartOpen||ctx==="table"?"":'<div class="row cart-ops" style="gap:2px">'
   +(tasteGroups().length?'<button class="mini" data-act="note" data-kind="taste" data-ctx="'+ctx+'" data-k="'+i.key
     +'" title="'+esc(i.note||"点开选口味")+'">口味'
     +(tasteN?'<span class="note-count">已选'+tasteN+"项</span>":"")+"</button>":"")
   +(_ffCart?"":'<button class="mini" data-act="note" data-kind="method" data-ctx="'+ctx+'" data-k="'+i.key
   +'" title="'+esc(i.note||"点开选做法，可自定义")+'">做法'
   +(methodN?'<span class="note-count">已选'+methodN+"项</span>":"")+"</button>")
   +'<button class="mini" data-act="gift" title="赠菜 Ctrl+G" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'">赠菜</button>'
    +'<button class="mini" data-act="item-qty" title="改数量 Ctrl+Q" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'">改量</button>'
    +'<button class="mini" data-act="item-price" title="改价 Ctrl+Shift+J" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'">改价</button>'
    +'<button class="mini" data-act="item-disc" title="单品折扣 Ctrl+Shift+D" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'">单折</button>'
    +(_ffCart?"":'<button class="mini" data-act="item-wait" title="等叫：后厨先别做，等叫起再做" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'">'+(i.waitCall?"取消等叫":"等叫")+'</button>'
    +'<button class="mini" data-act="item-call" title="叫起 Ctrl+J" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'">叫起</button>'
    +'<button class="mini" data-act="item-slow" title="缓上 Ctrl+Shift+H" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'">缓上</button>')
    +'<button class="mini cart-collapse" data-act="cart-toggle" title="收回口味做法" aria-expanded="true" data-ctx="'+ctx+'" data-k="'+esc(i.key)+'">收回 ▴</button>'
    +"</div>");
 }).join("");
}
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
function soldoutModal(){
 var q=window._soldQ||"";
 var catF=window._soldCatF||"全部";
 if(!window._soldPicked)window._soldPicked={};
 var list=S.dishes.filter(function(d){return (catF==="全部"||d.cat===catF)&&(!q||d.name.indexOf(q)>=0||d.cat.indexOf(q)>=0)});
 showModal("<h2>沽清 / 恢复</h2>"
  +'<div class="row" style="margin-bottom:12px"><input id="sold-q" placeholder="搜菜名" value="'+esc(q)+'" style="flex:1;min-width:0" oninput="window._soldQ=this.value;soldoutModal();var e=document.getElementById(\'sold-q\');e.focus();e.setSelectionRange(e.value.length,e.value.length)">'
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
    return '<button class="btn '+(catF===cat?"pri":"")+'" data-act="sold-pick-cat" data-v="'+esc(cat)+'">'+esc(cat)+"（"+n+"）</button>"}).join("")+'</div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:10px;padding:10px;border:1.5px dashed #c9a86a;border-radius:12px">'
  +'<b>勾选多选</b><span id="sold-pick-count">已勾选 '+Object.keys(window._soldPicked).length+' 道</span>'
  +'<button class="btn" data-act="sold-pick-all">全选当前显示（'+list.length+'道）</button>'
  +'<button class="btn" data-act="sold-pick-none">取消勾选</button>'
  +'<button class="btn red" data-act="sold-pick-batch" data-v="1">批量沽清勾选的</button>'
  +'<button class="btn pri" data-act="sold-pick-batch" data-v="0">批量恢复勾选的</button></div>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;max-height:55vh;overflow:auto">'
  +list.map(function(d){return '<div class="row" style="border:1px solid var(--line);border-radius:10px;padding:9px 11px;background:'+(d.soldout?"#fee4e2":"#fff")+'">'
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
  +'<div class="foot"><button class="btn pri big" data-act="close">完成</button></div>',true)}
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
function __fsc1607(L){
L.h+='<div class="order-side"><div class="card cart"><div class="cart-scroll">'
  +'<div class="cart-sel-head"><h3>本桌订单</h3><span class="grow"></span>'
  +'<label class="cart-sel-all"><input type="checkbox" id="cartSelAll" onchange="cartSelAllToggle(this)"'
  +(L._selAll>0&&L._selN===L._selAll?" checked":"")+(L._selN>0&&L._selN<L._selAll?' data-partial="1"':"")
  +'>全选</label><span class="muted" id="cartSelCount">已选 '+L._selN+' 道'+(L._selN?'（'+cartMixText(cartSelItems(L.t))+'）':'')+'</span></div>'
  +cartHtml(L.t.order,"table")+modeOpsHtml("table",L.t)
  +'<div class="row" style="margin-top:12px"><span>合计</span><span class="grow"></span><span class="money" style="font-size:22px">'+money(orderTotal(L.t.order))+"</span></div>"
  +'<div class="row" style="margin-top:10px;gap:8px"><span>整单备注</span><input id="wholeNote" style="flex:1;min-width:0" placeholder="如 免辣 / 少盐 / 生日 / 打包" value="'+esc(L.t.wholeNote||"")+'" oninput="wholeNoteInput(this.value)"></div>'
  +'</div>'
  +'<div class="row order-main-actions" style="margin-top:12px"><button class="btn teal big grow" data-act="send-order">'+esc(btnLabel("sendOrder"))+'</button>'
  +'<button class="btn pri big grow checkout-main" data-act="checkout">'+esc(btnLabel("checkout"))+' <small>F4</small></button>'
  +'<button class="btn prebill big grow prebill-small" data-act="print-bill" title="预结单 Ctrl+P">预结单<small>Ctrl+P</small></button></div>'
  +'</div><div class="cart-rail-wrap"><div class="cart-rail">'
  +L._railOpsHtml
  +'<button class="btn" data-act="transfer-dish">转菜</button>'
  +'<button class="btn" data-act="gift-list">赠菜</button>'
  +'<button class="btn red" data-act="return-all">整单退菜</button>'
  +'<button class="btn" data-act="hold-table">挂单<small>Ctrl+S</small></button>'
  +'<button class="btn red" data-act="return-list" title="退菜：选一道菜退掉">退菜</button>'
  +'<button class="btn" data-act="print-query">查询单</button>'
  +'<button class="btn" data-act="urge">催菜<small>Ctrl+U</small></button>'
  +'<button class="btn" data-act="pack-order" title="打包：勾选菜打包，没勾整桌打包，再点取消">打包</button>'
  +'<button class="btn" data-act="disc-order" title="折扣：勾选菜品单品打折">折扣</button>'
  +'<button class="btn" data-act="reprint-order" title="补打：可选补打后厨单、客看单">补打</button>'
  +'<button class="btn" data-act="table-wait" title="全单等叫：本桌菜后厨先别做，等叫起再做">'
  +((function(){var _e=(L.t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)&&!cartServed(i)});return _e.length&&_e.every(function(i){return i.waitCall})})()?"取消全单等叫":"全单等叫")+'</button>' 
  +'<button class="btn" data-act="move-table" title="转台 Ctrl+Shift+T · 合台 Ctrl+Shift+M">转台/并台<small>Ctrl+Shift+T</small></button>'
  +(linkMembers(L.t).length?'<button class="btn" data-act="unlink">解除联台</button>':"")
  +'</div><button class="btn cart-rail-more" data-act="cart-rail-more" data-id="'+L.t.id+'">更多</button></div></div></div>';
return {__r:1,v:(L.h+fastCallDrawerHtml())}
}
function vOrder(t){var L={__this:this,__args:arguments};L.t=t;var __hs=[__fsc1606,__fsc1607];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1605(L){
if(!Array.isArray(L.order))return {__r:1,v:(L.order)}
L.seen=({});
L.order.forEach(function(i){if(!i||typeof i!=="object")return;
  if(!i.key||!/^[A-Za-z0-9_|\-]+$/.test(i.key)||L.seen[i.key])i.key=uid("i");L.seen[i.key]=1});
return {__r:1,v:(L.order)}
}
function repairOrderKeys(order){var L={__this:this,__args:arguments};L.order=order;var __hs=[__fsc1605];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1604(L){
try{
 (S.tables||[]).forEach(function(t){repairOrderKeys(t.order)});
 repairOrderKeys(S.fastCart);
 (S.holds||[]).forEach(function(h){repairOrderKeys(h.items)});
 (S.reservations||[]).forEach(function(r){repairOrderKeys(r.preItems)});
}catch(e){}
}
function repairAllOrderKeys(){var L={__this:this,__args:arguments};var __hs=[__fsc1604];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function addToOrder(order,d,qty,note,weight,spec,table){
 qty=qty||1;
 if(d.remainQty!=null){
  if(d.remainQty<=0){d.soldout=true;d.soldoutByQty=true;toast(d.name+" 已沽清");return}
  if(qty>d.remainQty){toast(d.name+" 只剩 "+d.remainQty+" 份");qty=d.remainQty}
  d.remainQty-=qty;if(d.remainQty<=0){d.remainQty=0;d.soldout=true;d.soldoutByQty=true}}
 var pcfg=ensurePriceCfg();
 if(pcfg.minQtyOn&&d.minQty>1&&qty<d.minQty)qty=d.minQty;
 if(table===undefined){var _ct=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
  table=(_ct&&order===_ct.order)?_ct:null}
 var pn=dishPriceNow(d,table);
 var unit=spec?spec.price:pn.price;
 var label=spec?spec.label:pn.label;
 var key=d.id+"|"+(note||"")+"|"+(weight||"")+"|"+(label||"");
 repairOrderKeys(order);
 var ex=order.filter(function(i){return i.dishId===d.id&&(i.note||"")===(note||"")
   &&(i.weight||0)===(weight||0)&&(i.priceLabel||"")===(label||"")&&i.status==="new"&&!isGiftItem(i)})[0];
 if(!ex&&order.some(function(i){return i.key===key}))key=key+"|"+uid("i");
 if(ex){
  var nq=ex.qty+qty;
  if(pcfg.maxQtyOn&&d.maxQty>0&&nq>d.maxQty){
   toast(d.name+" 每单限购 "+d.maxQty+" 份");nq=d.maxQty}
  ex.qty=nq;return}
 if(pcfg.maxQtyOn&&d.maxQty>0&&qty>d.maxQty){
  toast(d.name+" 每单限购 "+d.maxQty+" 份");qty=d.maxQty}
 order.push({key:key,dishId:d.id,
  name:d.name+(spec?"（"+spec.label+"）":"")+(weight?"（"+weight+"斤）":""),
  price:(spec&&spec.exactPrice)?unit:(weight?Math.round(unit*weight*100)/100:unit),
  basePrice:d.price,priceLabel:label||"",
  qty:qty,note:note||"",status:"new",weight:weight||0});
}
function specModal(d,ctx){
 var specs=[["小份",d.specSmall],["中份",d.specMid],["大份",d.specLarge]]
  .filter(function(x){return x[1]>0});
 showModal("<h2>"+esc(d.name)+" · 选规格</h2>"
  +'<div class="row" style="flex-wrap:wrap">'
  +specs.map(function(x){
    return '<button class="btn big grow" data-act="spec-add" data-id="'+d.id
     +'" data-ctx="'+ctx+'" data-label="'+x[0]+'" data-price="'+x[1]+'">'
     +x[0]+" "+money(x[1])+"</button>"}).join("")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>')}
/* ---------- 预订预点菜：和开台点菜同一套选菜，存到预订单上，到店自动带入 ---------- */
function selA(v,cur){return v===cur?" selected":""}
function preRes(){return preOrderCtx&&preOrderCtx.resId
 ?S.reservations.filter(function(r){return r.id===preOrderCtx.resId})[0]:null}
function parsePreOrderText(text){
 var items=[];
 String(text||"").split(/[、,，]/).forEach(function(part){
  part=part.trim();if(!part)return;
  var m=part.match(/^(.+?)(?:×|x|\*)(\d+)?$/i);
  var dname=m?m[1].trim():part,qty=m&&m[2]?parseInt(m[2],10):1;
  var dish=S.dishes.filter(function(d){return d.name===dname})[0];
  if(dish)addToOrder(items,dish,qty,"");
  else items.push({key:uid("pre"),dishId:"",name:dname,price:0,qty:qty,
   note:"菜单里没有这道菜",status:"new",weight:0})});
 return items}
function ensurePreItems(r){
 if(!Array.isArray(r.preItems))r.preItems=parsePreOrderText(r.preOrder);
 return r.preItems}
function preItems(){
 if(preOrderCtx&&!preOrderCtx.draft){var r=preRes();if(r)return ensurePreItems(r)}
 return rvDraftPre}
function preOrderText(items){
 return (items||[]).filter(function(i){return i.status!=="returned"})
  .map(function(i){return i.name.replace(/（[\d.]+斤）$/,"")+"×"+i.qty
   +(isGiftItem(i)?"（赠）":"")}).join("、")}
function syncPreOrder(r){
 if(!r)return;var items=ensurePreItems(r);
 r.preOrder=preOrderText(items);
 r.preAmount=Math.round(orderTotal(items)*100)/100}
function openPreOrder(resId,from){
 var r=S.reservations.filter(function(x){return x.id===resId})[0];if(!r)return;
 ensurePreItems(r);syncPreOrder(r);
 preOrderCtx={resId:resId,from:from||(view==="biz"?"biz":"reserve")};
 catF="全部";dishQ="";dishLimit=48;
 view="reserve";render();viewTop()}
/* 已预订桌台点开：不开台，先看预订信息和预点菜品，再选预点菜/到店开台/现在开台 */
function todayResOfTable(name){
 return resOfDay(localToday()).filter(function(r){return r.table===name})}
function reservedInfoModal(t,r){
 var list=r?[r]:(t?todayResOfTable(t.name):[]);
 var main=list[0]||null;
 var tname=t?t.name:(main?main.table:"");
 var head='<h2>'+esc(tname)+' <span class="badge b-free">空闲</span>'
  +' <span class="badge b-res">已预订</span></h2>';
 if(!main){
  showModal(head
   +'<p class="muted">这桌已设为预订，还没登记客人信息。登记后点开就能看预订信息、预点菜品。</p>'
   +'<div class="foot">'
   +(t?'<button class="btn" data-act="reserve" data-id="'+t.id+'">取消预订</button>'
      +'<button class="btn" data-act="open-now" data-id="'+t.id+'">现在开台</button>':"")
   +'<button class="btn" data-act="close">关闭</button>'
   +'<button class="btn pri big" data-act="reserve-register" data-name="'+esc(tname)+'">登记预订信息</button>'
   +'</div>');return}
 ensurePreItems(main);syncPreOrder(main);
 var items=ensurePreItems(main).filter(function(i){return i.status!=="returned"});
 var _dc=resCustOf(main);
 var _mine=S.reservations.filter(function(x){return x.sales===main.sales
   &&((main.phone&&x.phone===main.phone)||x.name===main.name)}).length;
 var info=[["门店",(S.store&&S.store.name)||"本店"],
  ["接单人",(main.sales||"小王")+" · "+(main.source||"电话")+" · 我接过ta "+_mine+" 单"],
  ["客人",main.name+" "+(main.gender||"")+(main.phone?" · "+main.phone:"")],
  ["客户标签",custTagLabel(_dc,main)],
  ["客户维护人",(_dc&&_dc.owner)||main.sales||"店长"],
  ["最近消费",custHistText(_dc,main)],
  ["到店时间",main.date+" "+main.time+" · "+main.people+"人 · "
   +(typeof marketNameAt==="function"?marketNameAt(main.time):"")],
  ["餐单类型 / 宴会",(main.menuType||"普通用餐")+" · "+(main.banquet||"散客")],
  ["已安排桌 / 摆台",tname+" · 摆台 "+(main.tableCount||1)+" 桌"],
  ["核餐 / 客到",(main.checkStatus==="已确认"?"核餐：已确认":"未核餐")
   +" · "+(main.guestArrived?"客已到":"未客到")],
  ["订金",main.deposit?money(main.deposit)+" · "+(main.depositStatus||"未收"):"未收"],
  ["餐标 / 预估",(main.people?money(Math.round((main.estAmount||0)/main.people))+"/人":"—")
   +" · 预估 "+(main.estAmount?money(main.estAmount):"—")]];
 if(main.unit||main.signUnit)info.push(["客户单位",(main.unit||main.signUnit)
   +(main.dept?" · "+main.dept:"")+(main.title?" · "+main.title:"")]);
 if(main.signUnit)info.push(["签单",main.signUnit+" · "+(main.signStatus||"")]);
 if(main.note)info.push(["备注",main.note]);
 var h=head+'<div class="info-grid">'
  +info.map(function(x){return '<div><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>'}).join("")
  +'</div><h3 style="margin:14px 0 8px">预点菜品'
  +(items.length?"（"+items.reduce(function(n,i){return n+i.qty},0)+" 份 · "+money(orderTotal(items))+"）":"")
  +'</h3>'
  +(items.length?items.map(function(i){
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(i.name)+'</b> × '+i.qty
      +(isGiftItem(i)?' <span class="badge b-res">赠菜</span>':"")
      +(i.note?'<br><span class="muted">'+esc(i.note)+'</span>':"")+'</span>'
      +'<span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")
    :'<p class="muted">还没预点菜，点下面「预点菜」像开台一样选菜，到店自动带入这桌订单。</p>');
 if(list.length>1)h+='<h3 style="margin:14px 0 8px">这桌还有 '+ (list.length-1) +' 单预订</h3>'
  +list.slice(1).map(function(x){
    ensurePreItems(x);syncPreOrder(x);
    return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
     +'<span class="grow"><b>'+esc(x.time)+" "+esc(x.name)+'</b> '+x.people+'人'
     +(x.preOrder?'<br><span class="muted">预点菜 '+esc(x.preOrder)+" · "+money(x.preAmount)+'</span>':"")
     +'</span><button class="mini" data-act="reserve-info" data-id="'+x.id+'">看信息</button>'
     +'<button class="mini" data-act="reserve-preorder" data-id="'+x.id+'">预点菜</button></div>'}).join("");
 h+='<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:14px">'
  +(main.phone?'<a class="btn" href="tel:'+esc(main.phone)+'">📞 '+esc(main.phone)+'</a>':"")
  +'<button class="btn" data-act="reserve-sms" data-id="'+main.id+'">发短信（未接通·入队列）</button>'
  +(main.status==="待到店"&&main.checkStatus!=="已确认"
    ?'<button class="btn pri" data-act="res-check" data-id="'+main.id+'">核餐</button>':"")
  +'<button class="btn" data-act="res-custfile" data-id="'+main.id+'">客户档案</button>'
  +'<button class="btn" data-act="reserve-invite" data-id="'+main.id+'">邀请函</button>'
  +'<button class="btn" data-act="res-history" data-id="'+main.id+'">历史订单</button>'
  +'<button class="btn" data-act="res-edit-time" data-id="'+main.id+'">修改订单时间</button>'
  +'</div><div class="foot">'
  +(main.status==="待到店"&&!main.guestArrived
    ?'<button class="btn teal big" data-act="res-guest-arrive" data-id="'+main.id+'">客到</button>':"")
  +(main.status==="待到店"
    ?'<button class="btn danger" data-act="reserve-cancel" data-id="'+main.id+'">撤单</button>'
     +'<button class="btn" data-act="res-move-table" data-id="'+main.id+'">调桌</button>':"")
  +(t?'<button class="btn" data-act="open-now" data-id="'+t.id+'">现在开台</button>':"")
  +'<button class="btn" data-act="close">关闭</button>'
  +(main.date===localToday()
    ?'<button class="btn teal big" data-act="reserve-arrive" data-id="'+main.id+'">客人到店 · 开台</button>':"")
  +'<button class="btn pri big" data-act="reserve-preorder" data-id="'+main.id+'">'
  +(items.length?"继续预点菜":"预点菜")+'</button></div>';
 showModal(h,true,"res-info-modal")}
function captureRvForm(){
 if(!$("#rv-name"))return;
 rvDraftForm=Object.assign({},rvDraftForm||{},{name:$("#rv-name").value,phone:$("#rv-phone").value,
  date:$("#rv-date").value,time:$("#rv-time").value,people:$("#rv-people").value,
  table:$("#rv-table").value,banquet:$("#rv-banquet").value,source:$("#rv-source").value,
  sales:$("#rv-sales").value,deposit:$("#rv-deposit").value,
  depositStatus:$("#rv-deposit-status").value,est:$("#rv-est").value,
  sign:$("#rv-sign").value,note:$("#rv-note").value,
  gender:($("#rv-gender")||{}).value||"",unit:($("#rv-unit")||{}).value||"",
  dept:($("#rv-dept")||{}).value||"",title:($("#rv-title")||{}).value||"",
  custLevel:($("#rv-custlevel")||{}).value||"",menuType:($("#rv-menutype")||{}).value||"",
  tableCount:($("#rv-tablecount")||{}).value||"1"})}
function __fsc1603(L){
L.draft=(!!(preOrderCtx&&preOrderCtx.draft));L.r=(L.draft?null:preRes());
if(!L.draft&&!L.r){preOrderCtx=null;return {__r:1,v:(vReserve())}}
L.items=(preItems());
if(L.r)syncPreOrder(L.r);
L.f=(rvDraftForm||{});
L.title=(L.draft?"预点菜 · "+(L.f.table||"新预订"):"预点菜 · "+L.r.table+" "+L.r.name);
L.sub=(L.draft?((L.f.date||resDate)+" "+(L.f.time||"")+" "+(L.f.people||"")+"人 · 选完回去点「添加预订」一起保存")
  :(L.r.date+" "+L.r.time+" "+L.r.people+"人 · "+(L.r.banquet||"散客")
   +(L.r.phone?" · "+L.r.phone:"")+(L.r.note?" · "+L.r.note:"")
   +" · 到店接待自动带入这桌订单"));
L.cats=(S.cats.slice());
if(L.cats.indexOf("全部")<0){L._ai=(L.cats.indexOf("套餐"));L.cats.splice(L._ai>=0?L._ai+1:L.cats.length,0,"全部")}
L.h=('<div class="row" style="margin-bottom:12px">'
  +'<button class="btn" data-act="pre-back">← 返回'
  +(preOrderCtx&&preOrderCtx.from==="biz"?"桌台":"预订")+'</button>'
  +'<b>'+esc(L.title)+"</b>"
  +'<span class="badge b-res">已预订</span>'
  +'<span class="muted">'+esc(L.sub)+"</span>"
  +'<span class="grow"></span><button class="voice" id="voiceBtn" data-act="voice" data-ctx="pre">AI语音点餐</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish" data-ctx="pre">＋ 临时菜</button>':"")+"</div>");
L.h+='<div class="orderwrap"><div class="order-main">'
  +dishSearchUnitHtml("dish",dishQ,'<input id="dishSearch" class="grow dish-search-big" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(dishQ)+'" oninput="dishSearchInput(this.value)">','<button class="btn" data-act="search-dish">搜索</button>')
  +'<div class="cats">'+L.cats.map(function(c){return '<button data-act="cat" data-c="'+esc(c)+'" class="'+(catF===c?"on":"")+'">'+esc(c)+(catF===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(catF,dishQ,"add-pre",preMarketTable())+"</div>";
L.h+='<div class="order-side"><div class="card cart"><h3>预点菜清单</h3>'+cartHtml(L.items,"pre")
  +'<div class="row" style="margin-top:12px"><span>预点菜合计</span><span class="grow"></span>'
  +'<span class="money" style="font-size:22px">'+money(orderTotal(L.items))+"</span></div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big grow" data-act="pre-back">'
  +(L.draft?"选好了，回去填预订":"保存预点菜")+"</button></div>"
  +'<div class="row" style="margin-top:10px">'
  +(L.items.length?'<button class="btn grow" data-act="pre-clear">清空预点菜</button>':"")
  +(L.r?'<button class="btn grow" data-act="pre-new-res">这桌再加一单预订</button>':"")
  +"</div></div></div></div>";
return {__r:1,v:(L.h)}
}
function vPreOrder(){var L={__this:this,__args:arguments};var __hs=[__fsc1603];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 预订电话接口：来电显示弹屏，点接预订把号码姓名带进预订表单 */
function incomingCallModal(phone){
 ensureReserveCfg();
 var cust=phone?custByPhoneOrName(phone,""):null;
 var member=phone?(S.members||[]).filter(function(m){return m.phone===phone})[0]:null;
 var lab=custRiskLabel(cust);
 var pend=S.reservations.filter(function(r){return r.status==="待到店"
   &&((phone&&r.phone===phone)||(cust&&r.name===cust.name))})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})[0];
 var lastRes=cust?S.reservations.filter(function(r){
   return r.name===cust.name||(cust.phone&&r.phone===cust.phone)})
  .sort(function(a,b){return a.date<b.date?1:-1})[0]:null;
 showModal('<h2>📞 来电显示 · 接预订</h2><div class="call-card">'
  +'<div class="info-grid">'
  +'<div><div class="l">来电号码</div><div class="v" style="font-size:22px">'+esc(phone||"未知号码")+"</div></div>"
  +'<div><div class="l">客户</div><div class="v">'+esc(cust?cust.name:member?member.name:"新客人")+"</div></div>"
  +(cust?'<div><div class="l">等级/归属</div><div class="v">'+esc(cust.level)+" · "+esc(cust.owner)+"</div></div>"
    +'<div><div class="l">信用/风控</div><div class="v">'+cust.credit+" 分 · "+lab[0]+"</div></div>"
    +'<div><div class="l">累计消费/到店</div><div class="v">'+money(cust.totalSpent)+" · "+cust.visitCount+" 次</div></div>"
    +'<div><div class="l">最近到店</div><div class="v">'+esc(cust.lastVisit||"—")+"</div></div>":"")
  +(member?'<div><div class="l">会员</div><div class="v">'+esc(member.level)+" · 余额 "+money(member.balance)+"</div></div>":"")
  +(pend?'<div><div class="l">待到店预订</div><div class="v">'+esc(pend.date)+" "+esc(pend.time)+" "
    +esc(pend.table)+" "+pend.people+"人</div></div>":"")
  +"</div>"
  +(cust?'<p class="muted">忌口：'+esc(cust.taboo||"—")+" · 偏好："+esc(cust.pref||"—")
    +(cust.company?" · 单位："+esc(cust.company):"")
    +(lastRes?"<br>最近预订："+esc(lastRes.date)+" "+esc(lastRes.time)+" "
      +esc(lastRes.table)+" "+esc(lastRes.banquet||"")+"（"+esc(lastRes.status)+"）":"")
    +(pend&&pend.preOrder?"<br>已预点菜："+esc(pend.preOrder)+" · "+money(pend.preAmount):"")
    +(lab[0]==="黑名单"?"<br><b>风控提示：黑名单客户，订座必须先收押金。</b>":"")
    +"</p>":'<p class="muted">新客人，接预订保存后自动建客户档案。</p>')
  +'<div class="foot"><button class="btn" data-act="close">挂断</button>'
  +'<button class="btn" data-act="call-miss" data-id="'+(cust?cust.id:"")+'" data-phone="'+esc(phone||"")+'">未接</button>'
  +(pend?'<button class="btn" data-act="reserve-preorder" data-id="'+pend.id+'">给已订桌预点菜</button>':"")
  +'<button class="btn pri big" data-act="call-book" data-id="'+(cust?cust.id:"")+'" data-phone="'+esc(phone||"")+'">接预订</button>'
  +"</div></div>")}
function comboModal(d,ctx){
 var sides=S.dishes.filter(function(x){return x.cat==="素菜"||x.cat==="凉菜"});
 var pick=sides[Math.floor(Math.random()*sides.length)];
 var fixed=(d.comboSideMode==="fixed")?(d.comboFixed||[]).map(function(id){return dishById(id)}).filter(Boolean):[];
 showModal("<h2>"+esc(d.name)+"</h2>"
 +(safeQr(d.img)?'<img src="'+esc(safeQr(d.img))+'" alt="'+esc(d.name)
   +'" style="width:100%;height:160px;object-fit:cover;border-radius:14px;margin-bottom:12px">':"")
 +'<div class="card"><b>套餐明细'+(d.comboType?" · "+esc(d.comboType):"")+'</b>'
 +((d.comboItems||[]).length
   ?'<div style="margin-top:6px"><span class="muted">固定菜品</span>'
    +(d.comboItems||[]).map(function(id){var x=dishById(id);return x?'<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'+esc(x.name)+'</span><span class="muted">'+esc(x.cat||"")+'</span><span>x1</span></div>':""}).join("")+'</div>'
   :"")
 +(d.combo?'<div style="margin-top:6px">'+String(d.combo).split(/[；;]/).map(function(seg){return seg.trim()?'<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'+esc(seg.trim())+'</span></div>':""}).join("")+'</div>':'<div style="margin-top:6px">按套餐内容出餐</div>')
 +((d.taste||d.method)?'<div class="muted" style="margin-top:6px">'
   +esc([d.taste,d.method].filter(Boolean).join(" · "))+"</div>":"")+'</div>'
 +(fixed.length
   ?'<div class="card"><b>固定配菜</b><div id="comboPick" data-fixed="1" style="font-size:17px;margin:6px 0">'+esc(fixed.map(function(x){return x.name}).join("、"))+'</div></div>'
   :'<div class="card"><b>随机配菜</b><div id="comboPick" style="font-size:17px;margin:6px 0">'+esc(pick?pick.name:"")+'</div>'
   +'<button class="btn" data-act="combo-reroll">重新抽选</button> </div>')
 +'<label class="f"><span>加价换菜 / 备注</span><input id="combo-note" placeholder=""></label>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="combo-add" data-id="'+d.id+'" data-ctx="'+ctx+'">加入订单 '+money(d.price)+"</button></div>");
}
function weighModal(d,ctx){
 var unit=scaleUnit(),init=0;
 showModal("<h2>称重 · "+esc(d.name)+"</h2><p class='muted'>电子秤："+esc(S.settings.scaleBrand)+" · "+esc(S.settings.scaleConn)+"</p>"
 +'<div class="callnum" id="scaleRead" style="font-size:52px">0.00 '+unit+'</div>'
 +'<div class="row" style="justify-content:center;margin:10px 0"><button class="btn teal" data-act="scale-auto">自动取重</button>'
 +(S.settings.scaleTare?'<button class="btn" data-act="scale-zero">去皮/清零</button>':"")+'</div>'
 +'<label class="f"><span>重量（'+unit+'）</span><input id="weigh-kg" type="number" min="0" step="0.01" inputmode="decimal" value="'+init.toFixed(unit==="克"?0:2)+'"></label>'
 +'<p>单价 '+money(d.price)+'/斤，应收 <b class="money" id="weighAmt" data-price="'+d.price+'">'+money(0)+"</b></p>"
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="weigh-add" data-id="'+d.id+'" data-ctx="'+ctx+'">确认加入</button></div>');
}
function tdRowHtml(first){
 return '<div class="td-row">'
 +'<label class="f td-c-name"><span>名称</span><input class="td-r-name" '+(first?'id="td-name" ':'')+'placeholder="如 客人自带鱼加工"></label>'
 +'<label class="f"><span>价格（元）</span><input class="td-r-price" '+(first?'id="td-price" ':'')+'type="number" min="0" step="0.01" value="'+(S.settings.tempPrice||0)+'"></label>'
 +'<label class="f"><span>会员价（不填同价）</span><input class="td-r-member" '+(first?'id="td-member" ':'')+'type="number" min="0" step="0.01" placeholder="同价格"></label>'
 +'<label class="f"><span>数量</span><input class="td-r-qty" '+(first?'id="td-qty" ':'')+'type="number" min="1" value="1"></label>'
 +(first?'<span></span>':'<button class="btn" data-act="temp-row-del" title="删掉这一道">删</button>')
 +'</div>'}
/* 临时菜预设模板：可预设多个，点菜时勾选多选一次加入 */
function tempPresets(){
 if(!Array.isArray(S.settings.tempPresets))S.settings.tempPresets=[];
 return S.settings.tempPresets}
function tpCatOptions(sel){
 var cats=S.cats.slice();
 if(sel&&cats.indexOf(sel)<0)cats.push(sel);
 return cats.map(function(c){
  return "<option "+(sel===c?"selected":"")+">"+esc(c)+"</option>"}).join("")}
