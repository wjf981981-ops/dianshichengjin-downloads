/* 点食成金主脚本模块 06-order-checkout.js：点菜/预订预点/结账（原 index.html 16653-19117 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 点菜 ---------- */
/* 按字母找菜：拼音首字母（如 sz→水煮）、全拼（如 shuizhu）、菜名、条码都能搜 */
function dishPyMatch(d,q){
 q=String(q||"").trim().toLowerCase();if(!q)return true;
 if(d.name.indexOf(q)>=0||d.name.toLowerCase().indexOf(q)>=0)return true;
 if(d.barcode&&String(d.barcode).toLowerCase().indexOf(q)>=0)return true;
 if(!/^[a-z]+$/.test(q))return false;
 try{
  var full=(typeof pyOf==="function")?pyOf(d.name):"";
  var ini=(typeof pyInitials==="function")?pyInitials(d.name):"";
  return ini.indexOf(q)>=0||full.indexOf(q)>=0;
 }catch(e){return false}}
function dishAlphaKbHtml(ctx,q,hw){
 var rows=["qwertyuiop","asdfghjkl","zxcvbnm"];
 return '<div class="dish-alpha-kb" aria-label="字母快捷键盘">'
  +rows.map(function(r,ri){
    var keys=r.split("");
    var cols=keys.length+(ri===2?(hw?3:2):0);
    return '<div class="dish-alpha-row" style="grid-template-columns:'+((ri===2&&hw)?'repeat(7,1fr) 1.6fr 1.25fr 1.25fr':'repeat('+cols+',1fr)')+'">'
     +keys.map(function(k){return '<button type="button" data-dish-alpha="'+k+'" data-ctx="'+ctx+'" aria-label="字母 '+k.toUpperCase()+'">'+k.toUpperCase()+'</button>'}).join("")
     +(ri===2?'<button type="button" class="fn" data-dish-alpha="back" data-ctx="'+ctx+'">⌫ 退格</button>'
       +'<button type="button" class="fn" data-dish-alpha="clear" data-ctx="'+ctx+'">清空</button>'
       +(hw?'<button type="button" class="fn" data-dish-hw="toggle" data-ctx="'+ctx+'">✍ 手写</button>':""):"")
     +'</div>'}).join("")
  +'</div>'}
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
function dishSearchUnitHtml(ctx,q,inputHtml,extraHtml){
 var kbOpen=!!window._dishKbOpen[ctx];
 var inp=String(inputHtml||"").replace("<input ","<input onpointerdown=\"dishKbShow('"+ctx+"')\" ");
 var extra=String(extraHtml||"").replace("<button ","<button onpointerdown=\"dishKbShow('"+ctx+"')\" ");
 return '<div class="dish-search-unit"><div class="dsu-row">'+inp+extra
  +'<button type="button" class="btn dsu-hw-btn" data-dish-kb="'+ctx+'">'+(kbOpen?"收起键盘":"⌨ 键盘")+'</button>'
  +'<button type="button" class="btn dsu-hw-btn" data-dish-hw="toggle" data-ctx="'+ctx+'">✍ 手写</button></div>'
  +'<div data-kb-pad="'+ctx+'" style="display:'+(kbOpen?"block":"none")+'">'+dishAlphaKbHtml(ctx,q)+'</div>'
  +'<div class="dish-hw-pad" data-hw-pad="'+ctx+'" style="display:'+(window._dishHwOpen?"block":"none")+'">'
  +'<canvas data-hw-canvas="'+ctx+'" width="900" height="300" aria-label="手写字母找菜"></canvas>'
  +'<div class="dsu-hw-bar"><b>手写字母找菜</b><span class="muted">写完自动识别，如 S、Z</span><span class="grow"></span>'
  +'<button type="button" class="btn" data-dish-hw="recognize" data-ctx="'+ctx+'">识别</button>'
  +'<button type="button" class="btn" data-dish-hw="clearpad" data-ctx="'+ctx+'">重写</button></div></div></div>'}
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
function dishHwPts(strokes){var pts=[];strokes.forEach(function(st){for(var i=0;i<st.length;i++)pts.push(st[i])});return pts}
function dishHwNorm(pts){
 var N=64,i,d=0;if(pts.length<2)return null;
 var path=[pts[0]];for(i=1;i<pts.length;i++){d+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);path.push(pts[i])}
 if(d<8)return null;var step=d/(N-1),res=[pts[0]],acc=0,prev=pts[0];
 for(i=1;i<pts.length&&res.length<N;i++){var cur=pts[i],seg=Math.hypot(cur.x-prev.x,cur.y-prev.y);
  while(seg>0&&acc+seg>=step&&res.length<N){var t=(step-acc)/seg;var np={x:prev.x+t*(cur.x-prev.x),y:prev.y+t*(cur.y-prev.y)};res.push(np);prev=np;seg=Math.hypot(cur.x-prev.x,cur.y-prev.y);acc=0}
  acc+=seg;prev=cur}
 while(res.length<N)res.push(pts[pts.length-1]);
 var cx=0,cy=0;res.forEach(function(p){cx+=p.x;cy+=p.y});cx/=N;cy/=N;
 var ang=Math.atan2(cy-res[0].y,cx-res[0].x),cos=Math.cos(-ang),sin=Math.sin(-ang);
 res=res.map(function(p){var x=p.x-cx,y=p.y-cy;return{x:x*cos-y*sin,y:x*sin+y*cos}});
 var xs=res.map(function(p){return p.x}),ys=res.map(function(p){return p.y});
 var w=Math.max.apply(null,xs)-Math.min.apply(null,xs)||1,h=Math.max.apply(null,ys)-Math.min.apply(null,ys)||1;
 res=res.map(function(p){return{x:p.x/w,y:p.y/h}});
 cx=0;cy=0;res.forEach(function(p){cx+=p.x;cy+=p.y});cx/=N;cy/=N;
 return res.map(function(p){return{x:p.x-cx,y:p.y-cy}})}
function dishHwDist(a,b,ang){var cos=Math.cos(ang),sin=Math.sin(ang),sum=0;
 for(var i=0;i<a.length;i++){var x=a[i].x*cos-a[i].y*sin,y=a[i].x*sin+a[i].y*cos;sum+=Math.hypot(x-b[i].x,y-b[i].y)}
 return sum/a.length}
function dishHwBest(a,b){var lo=-0.8,hi=0.8,phi=0.618;
 var x1=phi*lo+(1-phi)*hi,x2=(1-phi)*lo+phi*hi,f1=dishHwDist(a,b,x1),f2=dishHwDist(a,b,x2);
 for(var i=0;i<14;i++){if(f1<f2){hi=x2;x2=x1;f2=f1;x1=phi*lo+(1-phi)*hi;f1=dishHwDist(a,b,x1)}
  else{lo=x1;x1=x2;f1=f2;x2=(1-phi)*lo+phi*hi;f2=dishHwDist(a,b,x2)}}
 return Math.min(f1,f2)}
window.dishHwRecognize=function(strokes){
 var cand=dishHwNorm(dishHwPts(strokes));if(!cand)return "";
 var best="",bd=1e9;
 Object.keys(DISH_HW_T).forEach(function(L){DISH_HW_T[L].forEach(function(tpl){
  var pts=[];tpl.forEach(function(st){for(var i=0;i<st.length;i+=2)pts.push({x:st[i]*100,y:st[i+1]*100})});
  var tn=dishHwNorm(pts);if(!tn)return;var dd=dishHwBest(cand,tn);
  if(dd<bd){bd=dd;best=L}})});
 return bd<0.42?best:""};
function dishHwDraw(cv){var g=cv.getContext("2d");g.clearRect(0,0,cv.width,cv.height);
 g.strokeStyle="#3a2a12";g.lineWidth=10;g.lineCap="round";g.lineJoin="round";
 window._dishHw.strokes.forEach(function(st){if(st.length<2)return;g.beginPath();g.moveTo(st[0].x,st[0].y);
  st.forEach(function(p){g.lineTo(p.x,p.y)});g.stroke()})}
function dishHwCommit(ctx){
 var L=window.dishHwRecognize(window._dishHw.strokes);
 window._dishHw.strokes=[];window._dishHw.cur=null;
 if(L)window.dishAlphaKey(ctx,L.toLowerCase());
 else{var cv=document.querySelector('[data-hw-canvas="'+ctx+'"]');if(cv)dishHwDraw(cv)}}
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
function dishImgMissingHtml(txt){
 return '<span class="dish-img-missing" style="display:flex;align-items:center;justify-content:center;height:86px;border:1.5px dashed #c93b32;border-radius:12px;margin-bottom:8px;color:#c93b32;font-weight:700;background:#fff5f5">'
  +esc(txt)+'</span>'}
function dishImgHtml(d){
 if(!d||!d.img)return "";
 if(!safeQr(d.img))return dishImgMissingHtml("图片已失效/外链未显示，请重新上传");
 return '<img src="'+esc(safeQr(d.img))+'" alt="'+esc(d.name)
  +'" style="width:100%;height:86px;object-fit:cover;border-radius:12px;margin-bottom:8px"'
  +' onerror="this.style.display=\'none\';var n=this.nextElementSibling;if(n)n.style.display=\'flex\'">'
  +dishImgMissingHtml("图片文件丢失，请重新上传").replace('style="display:flex','style="display:none')}
function missingDishImages(){
 var key=(S.dishes||[]).map(function(d){return d.id+"|"+(d.img||"")}).join(";");
 var c=window._missingImgCache;
 if(c&&c.key===key&&Date.now()-c.at<60000)return c.list;
 var list=[];
 (S.dishes||[]).forEach(function(d){
  if(!d.img)return;
  if(!safeQr(d.img)){list.push({name:d.name,why:"外链/失效图片，点菜页不显示"});return}
  var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(d.img);
  if(m&&window.dscjDb&&window.dscjDb.imageData){
   var has=null;try{has=window.dscjDb.imageData(m[1])}catch(e){}
   if(!has)list.push({name:d.name,why:"本机图片文件丢失"})}});
 window._missingImgCache={key:key,at:Date.now(),list:list};
 return list}
function missingDishImagesHtml(){
 var list=missingDishImages();
 if(!list.length)return "";
 return '<div id="missingImgBox" style="border:1.5px solid #c93b32;background:#fff5f5;border-radius:12px;padding:10px 14px;margin-bottom:10px">'
  +'<b style="color:#c93b32">⚠ '+list.length+' 道菜图片丢失/失效，点菜页已显示占位提示，请重新上传：</b>'
  +list.map(function(x){return '<div>'+esc(x.name)+'（'+esc(x.why)+'）</div>'}).join("")+'</div>'}
function dishGrid(cat,q,act,table){applySoldoutSchedule();
 if(!cat&&!q)return '<div class="card">点分类展开选菜</div>';
 var list=S.dishes.filter(function(d){return (q?dishPyMatch(d,q):(cat==="全部"||d.cat===cat))
  &&dishMarketState(d,table).mode!=="hide"});
 if(!list.length)return '<div class="card">暂无菜品</div>';
 var total=list.length;list=list.slice(0,dishLimit);
 return '<div class="dishes">'+list.map(function(d){
  var dms=dishMarketState(d,table),mkOff=!dms.ok;
  return '<button class="dish'+(d.soldout||mkOff?" sold":"")+'" data-act="'+act+'" data-id="'+d.id+'" '+((d.soldout||mkOff)?"disabled":"")+cardZoomStyle("dish",d.id)+">"
   +'<b class="dish-name">'+esc(d.name)+(d.weighed?'<span class="tag">称重</span>':"")+(d.combo?'<span class="tag">套餐</span>':"")+"</b>"
   +dishImgHtml(d)
   +'<span class="dish-meta">'
   +(function(){var pn=dishPriceNow(d,table);
      if(dishPriceBad(d))return '<span style="color:#c93b32;font-weight:800">价格异常</span>';
      return '<span class="money">'+money(pn.price)+(d.weighed?"/"+esc(d.unit||"斤"):"")+"</span>"
       +(pn.label?' <span class="tag">'+pn.label+"</span>":"")
       +(dishHasSpec(d)?' <span class="tag">规格价</span>':"")
       +((ensurePriceCfg().groupOn&&d.groupPrice>0)?' <span class="tag">团购'+money(d.groupPrice)+"</span>":"")
       +(ensurePriceCfg().showMemberPrice?' <span class="muted">会员'+money(d.member)+"</span>":"")})()
   +((d.taste||(!isRetailMode()&&d.method))?'<div class="muted">'+esc((isRetailMode()?[d.taste]:[d.taste,d.method]).filter(Boolean).join(" · "))+"</div>":"")
   +(mkOff?'<div class="muted">'+esc(dms.markets.map(function(m){return m.name}).join("/"))+'可点</div>':"")
   +(d.soldout?'<div class="muted">已沽清'+(soldSubstitute(d)?" · 替代 "+esc(soldSubstitute(d)):"")+'</div>'
     :(d.remainQty!=null?'<div style="color:#c93b32;font-weight:800">剩 '+d.remainQty+' 份'+(d.remainQty<=3?" · 快没了":"")+'</div>':""))+"</span></button>"}).join("")
  +(total>dishLimit?'<div class="more-row"><button class="btn" data-act="dish-more">显示更多菜品（'+dishLimit+" / "+total+'）</button></div>':"")
  +"</div>";
}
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
function vOrder(t){
 syncPerPersonFees(t);
 var cats=S.cats.slice();if(cats.indexOf("全部")<0){var _ai=cats.indexOf("套餐");cats.splice(_ai>=0?_ai+1:cats.length,0,"全部")}
 var h=dualOrderBarHtml("biz")+'<div class="row" style="margin-bottom:12px"><button class="btn" data-act="back-tables">← 返回桌台</button>'
  +'<b style="font-size:21px">'+esc(tableLabel(t))+'</b>'
  +(linkMembers(t).length?'<span class="badge b-res">联台</span>':"")
  +'<span class="muted">'+t.people+"人 · 服务员 "+esc(t.waiter)+" · "+esc(t.openedAt)+" 开台"+(t.deposit?" · 押金 "+money(t.deposit):"")+"</span>"
  +'<button class="btn" data-act="table-people" data-id="'+t.id+'">修改人数</button>'
  +'<span class="grow"></span>'+fastCallBtnHtml()
  +'<button class="voice" id="voiceBtn" data-act="voice">AI语音点餐</button>'
  +'<button class="btn red" data-act="soldout-open">沽清</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish">＋ 临时菜 <small>Ctrl+N</small></button>':"")+"</div>"
 h+='<div class="orderwrap has-cart-rail"><div class="order-main">'
  +'<div class="row" style="margin-bottom:10px;flex-wrap:wrap;gap:10px;align-items:stretch">'
  +memBarHtml("table",t.memberId||"")
  +'<input id="dishSearch" class="dish-search-big" style="flex:1 1 0;min-width:0" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(dishQ)+'" oninput="dishSearchInput(this.value)">' 
  +'</div>'
  +'<div class="cats">'+cats.map(function(c){return '<button data-act="cat" data-c="'+esc(c)+'" class="'+(catF===c?"on":"")+'">'+esc(c)+(catF===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(catF,dishQ,"add-dish",t)+"</div>";
 var _railItem=null;
 if(cartOpenKey.indexOf("table:")===0){var _rk=cartOpenKey.slice(6);
  _railItem=(t.order||[]).filter(function(i){return i.key===_rk&&!cartFeeLine(i)})[0]||null}
 var _railOpsHtml="";
 if(_railItem){var _ri=_railItem,_tN=noteCount(_ri,"taste"),_mN=noteCount(_ri,"method");
  _railOpsHtml='<div class="cart-rail-dish" title="'+esc(_ri.name)+'">'+esc(_ri.name)+'</div>'
  +(tasteGroups().length?'<button class="btn" data-act="note" data-kind="taste" data-ctx="table" data-k="'+esc(_ri.key)
    +'" title="'+esc(_ri.note||"点开选口味")+'">口味'+(_tN?'<small>已选'+_tN+'项</small>':"")+'</button>':"")
  +'<button class="btn" data-act="note" data-kind="method" data-ctx="table" data-k="'+esc(_ri.key)
   +'" title="'+esc(_ri.note||"点开选做法，可自定义")+'">做法'+(_mN?'<small>已选'+_mN+'项</small>':"")+'</button>'
  +'<button class="btn" data-act="gift" title="赠菜 Ctrl+G" data-ctx="table" data-k="'+esc(_ri.key)+'">赠菜</button>'
  +'<button class="btn" data-act="item-qty" title="改数量 Ctrl+Q" data-ctx="table" data-k="'+esc(_ri.key)+'">改量</button>'
  +'<button class="btn" data-act="item-price" title="改价 Ctrl+Shift+J" data-ctx="table" data-k="'+esc(_ri.key)+'">改价</button>'
  +'<button class="btn" data-act="item-disc" title="单品折扣 Ctrl+Shift+D" data-ctx="table" data-k="'+esc(_ri.key)+'">单折</button>'
  +'<button class="btn" data-act="item-wait" title="等叫：后厨先别做，等叫起再做" data-ctx="table" data-k="'+esc(_ri.key)+'">'+(_ri.waitCall?"取消等叫":"等叫")+'</button>'
  +'<button class="btn" data-act="item-call" title="叫起 Ctrl+J" data-ctx="table" data-k="'+esc(_ri.key)+'">叫起</button>'
  +'<button class="btn" data-act="item-slow" title="缓上 Ctrl+Shift+H" data-ctx="table" data-k="'+esc(_ri.key)+'">缓上</button>'
  +'<div class="cart-rail-sep"></div>'}
 var _selN=cartSelKeys(t).length;
 var _selAll=(t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)}).length;
 h+='<div class="order-side"><div class="card cart"><div class="cart-scroll">'
  +'<div class="cart-sel-head"><h3>本桌订单</h3><span class="grow"></span>'
  +'<label class="cart-sel-all"><input type="checkbox" id="cartSelAll" onchange="cartSelAllToggle(this)"'
  +(_selAll>0&&_selN===_selAll?" checked":"")+(_selN>0&&_selN<_selAll?' data-partial="1"':"")
  +'>全选</label><span class="muted" id="cartSelCount">已选 '+_selN+' 道'+(_selN?'（'+cartMixText(cartSelItems(t))+'）':'')+'</span></div>'
  +cartHtml(t.order,"table")+modeOpsHtml("table",t)
  +'<div class="row" style="margin-top:12px"><span>合计</span><span class="grow"></span><span class="money" style="font-size:22px">'+money(orderTotal(t.order))+"</span></div>"
  +'<div class="row" style="margin-top:10px;gap:8px"><span>整单备注</span><input id="wholeNote" style="flex:1;min-width:0" placeholder="如 免辣 / 少盐 / 生日 / 打包" value="'+esc(t.wholeNote||"")+'" oninput="wholeNoteInput(this.value)"></div>'
  +'</div>'
  +'<div class="row order-main-actions" style="margin-top:12px"><button class="btn teal big grow" data-act="send-order">'+esc(btnLabel("sendOrder"))+'</button>'
  +'<button class="btn pri big grow checkout-main" data-act="checkout">'+esc(btnLabel("checkout"))+' <small>F4</small></button>'
  +'<button class="btn prebill big grow prebill-small" data-act="print-bill" title="预结单 Ctrl+P">预结单<small>Ctrl+P</small></button></div>'
  +'</div><div class="cart-rail-wrap"><div class="cart-rail">'
  +_railOpsHtml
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
  +((function(){var _e=(t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)&&!cartServed(i)});return _e.length&&_e.every(function(i){return i.waitCall})})()?"取消全单等叫":"全单等叫")+'</button>' 
  +'<button class="btn" data-act="move-table" title="转台 Ctrl+Shift+T · 合台 Ctrl+Shift+M">转台/并台<small>Ctrl+Shift+T</small></button>'
  +(linkMembers(t).length?'<button class="btn" data-act="unlink">解除联台</button>':"")
  +'</div><button class="btn cart-rail-more" data-act="cart-rail-more" data-id="'+t.id+'">更多</button></div></div></div>';
 return h+fastCallDrawerHtml();
}
function repairOrderKeys(order){if(!Array.isArray(order))return order;
 var seen={};order.forEach(function(i){if(!i||typeof i!=="object")return;
  if(!i.key||!/^[A-Za-z0-9_|\-]+$/.test(i.key)||seen[i.key])i.key=uid("i");seen[i.key]=1});return order}
function repairAllOrderKeys(){try{
 (S.tables||[]).forEach(function(t){repairOrderKeys(t.order)});
 repairOrderKeys(S.fastCart);
 (S.holds||[]).forEach(function(h){repairOrderKeys(h.items)});
 (S.reservations||[]).forEach(function(r){repairOrderKeys(r.preItems)});
}catch(e){}}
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
function vPreOrder(){
 var draft=!!(preOrderCtx&&preOrderCtx.draft),r=draft?null:preRes();
 if(!draft&&!r){preOrderCtx=null;return vReserve()}
 var items=preItems();if(r)syncPreOrder(r);
 var f=rvDraftForm||{};
 var title=draft?"预点菜 · "+(f.table||"新预订"):"预点菜 · "+r.table+" "+r.name;
 var sub=draft?((f.date||resDate)+" "+(f.time||"")+" "+(f.people||"")+"人 · 选完回去点「添加预订」一起保存")
  :(r.date+" "+r.time+" "+r.people+"人 · "+(r.banquet||"散客")
   +(r.phone?" · "+r.phone:"")+(r.note?" · "+r.note:"")
   +" · 到店接待自动带入这桌订单");
 var cats=S.cats.slice();if(cats.indexOf("全部")<0){var _ai=cats.indexOf("套餐");cats.splice(_ai>=0?_ai+1:cats.length,0,"全部")}
 var h='<div class="row" style="margin-bottom:12px">'
  +'<button class="btn" data-act="pre-back">← 返回'
  +(preOrderCtx&&preOrderCtx.from==="biz"?"桌台":"预订")+'</button>'
  +'<b>'+esc(title)+"</b>"
  +'<span class="badge b-res">已预订</span>'
  +'<span class="muted">'+esc(sub)+"</span>"
  +'<span class="grow"></span><button class="voice" id="voiceBtn" data-act="voice" data-ctx="pre">AI语音点餐</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish" data-ctx="pre">＋ 临时菜</button>':"")+"</div>";
 h+='<div class="orderwrap"><div class="order-main">'
  +dishSearchUnitHtml("dish",dishQ,'<input id="dishSearch" class="grow dish-search-big" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(dishQ)+'" oninput="dishSearchInput(this.value)">','<button class="btn" data-act="search-dish">搜索</button>')
  +'<div class="cats">'+cats.map(function(c){return '<button data-act="cat" data-c="'+esc(c)+'" class="'+(catF===c?"on":"")+'">'+esc(c)+(catF===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(catF,dishQ,"add-pre",preMarketTable())+"</div>";
 h+='<div class="order-side"><div class="card cart"><h3>预点菜清单</h3>'+cartHtml(items,"pre")
  +'<div class="row" style="margin-top:12px"><span>预点菜合计</span><span class="grow"></span>'
  +'<span class="money" style="font-size:22px">'+money(orderTotal(items))+"</span></div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big grow" data-act="pre-back">'
  +(draft?"选好了，回去填预订":"保存预点菜")+"</button></div>"
  +'<div class="row" style="margin-top:10px">'
  +(items.length?'<button class="btn grow" data-act="pre-clear">清空预点菜</button>':"")
  +(r?'<button class="btn grow" data-act="pre-new-res">这桌再加一单预订</button>':"")
  +"</div></div></div></div>";
 return h}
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
function tpRowHtml(p){
 p=p||{};
 var img=p.img||"",isData=!!safeQr(img);
 return '<div class="tp-row" data-tpid="'+esc(p.id||"")+'">'
 +'<label class="f tp-c-name"><span>名称</span><input class="tp-r-name" value="'+esc(p.name||"")+'" placeholder="如 时令小炒"></label>'
 +'<label class="f"><span>价格（元）</span><input class="tp-r-price" type="number" min="0" step="0.01" value="'+(p.price||0)+'"></label>'
 +'<label class="f"><span>会员价（不填同价）</span><input class="tp-r-member" type="number" min="0" step="0.01" placeholder="同价格" value="'+(p.member>0?p.member:"")+'"></label>'
 +'<label class="f"><span>分类</span><select class="tp-r-cat">'+tpCatOptions(p.cat||S.settings.tempCat)+'</select></label>'
 +'<label class="f"><span>口味</span><input class="tp-r-taste" value="'+esc(p.taste||"")+'" placeholder="微辣"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><input class="tp-r-method" value="'+esc(p.method||"")+'" placeholder="炒"></label>'
 +'<label class="f tp-c-img"><span>图片（上传或图片地址）</span><span class="tp-img-cell">'
 +'<img class="tp-thumb tp-r-preview" alt="" src="'+esc(isData?img:"")+'" style="'+(isData?"":"display:none")+'">'
 +'<label class="btn">上传<input type="file" class="tp-r-img-file" accept="image/*" style="display:none"></label>'
 +'<input type="hidden" class="tp-r-img" value="'+esc(isData?img:"")+'">'
 +'<input type="text" class="tp-r-img-url" value="'+esc(isData?"":img)+'" placeholder="https://… 图片地址">'
 +'</span></label>'
 +'<button class="btn" data-act="temp-preset-del" title="删掉这个预设">删</button>'
 +'</div>'}
function tpPickHtml(){
 var list=tempPresets().filter(function(p){return p.name});
 if(!list.length)return "";
 return '<h3 style="margin:0 0 10px">预设临时菜</h3><div class="tp-pick">'
 +list.map(function(p){
   var img=safeQr(p.img);
   return '<label class="tp-pick-item">'
   +'<input type="checkbox" class="tp-pick-check" value="'+esc(p.id)+'">'
   +(img?'<img src="'+esc(img)+'" alt="">':"")
   +'<span class="grow"><b>'+esc(p.name)+'</b><br><span class="muted">'
   +money(p.price||0)+(p.member>0&&p.member!==p.price?" · 会员 "+money(p.member):"")
   +(p.cat?" · "+esc(p.cat):"")
   +([p.taste,p.method].filter(Boolean).length?" · "+esc([p.taste,p.method].filter(Boolean).join(" · ")):"")
   +'</span></span>'
   +'<input type="number" class="tp-pick-qty" min="1" value="1" aria-label="'+esc(p.name)+'数量">'
   +'</label>'}).join("")
 +'</div><h3 style="margin:0 0 10px">手动添加</h3>'}
function tempDishModal(ctx){
 window._tdImg="";
 var tastes=["原味","微辣","中辣","特辣","麻辣","酸甜","咸鲜","清淡","蒜香","酱香","孜然","黑椒"];
 var methods=["炒","爆炒","红烧","清蒸","水煮","干锅","凉拌","炖","烤","炸","煎","焖","卤"];
 showModal("<h2>临时菜 · 随意添加</h2>"
 +tpPickHtml()
 +'<div id="td-rows">'+tdRowHtml(true)+'</div>'
 +'<div class="row" style="margin-bottom:16px"><button class="btn" data-act="temp-row-add">＋ 再加一道临时菜</button></div>'
 +'<div class="cols">'
 +'<label class="f"><span>分类</span><select id="td-cat">'
 +S.cats.map(function(c){return "<option "+(S.settings.tempCat===c?"selected":"")+">"+esc(c)+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"><span>新分类（填了就用新的）</span><input id="td-cat-new" placeholder="如 时令菜"></label>'
 +'<label class="f"><span>口味</span><select id="td-taste"><option value="">不选</option>'
 +tastes.map(function(t){return "<option "+(S.settings.tempTaste===t?"selected":"")+">"+t+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"><span>自定义口味（填了优先）</span><input id="td-taste-new" placeholder="如 少盐多醋"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><select id="td-method"><option value="">不选</option>'
 +methods.map(function(m){return "<option "+(S.settings.tempMethod===m?"selected":"")+">"+m+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"'+retailHide()+'><span>做法说明</span><input id="td-method-note" placeholder="如 大火收汁、不要香菜"></label>'
 +'</div>'
 +'<label class="f"><span>图片（上传或填图片地址）</span>'
 +'<span class="row"><label class="btn">上传图片<input type="file" id="td-img" accept="image/*" style="display:none"></label>'
 +'<img id="td-img-preview" alt="临时菜图片预览" style="display:none;width:96px;height:64px;object-fit:cover;border-radius:10px">'
 +'<input id="td-img-url" class="grow" placeholder="https://… 图片地址"></span></label>'
 +'<label class="switch"><input type="checkbox" id="td-save"> 存为正式菜品（下次直接点）</label>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="temp-add" data-ctx="'+ctx+'">全部加入订单</button></div>',true);
}
/* ---------- 结账 ---------- */
var co=null; /* 结账上下文 */
var coJoinReturn=null; /* 结账里办会员：办完/取消回结账，不丢已填内容 */
function coJoinMemberOpen(){
 if(!co)return;
 if(co._payBusy||co._payOrder||co._payVerified){
  toast("真支付处理中，先查付款状态或取消支付，再办会员");return}
 var snap={};
 $$("#modalBox input[id],#modalBox select[id],#modalBox textarea[id]").forEach(function(el){
  snap[el.id]={v:el.value,c:!!el.checked}});
 coJoinReturn={order:co.order,ctx:co.ctx,label:co.label,deposit:co.deposit,
  tableId:co.tableId,holdId:co.holdId,memberId:co.memberId,method:co.method,
  pendingCoupon:co._pendingCoupon||null,
  couponResult:($("#co-coupon-result")||{}).innerHTML||"",
  splitChecked:$$(".co-split-item").filter(function(x){return x.checked})
   .map(function(x){return x.value}),snap:snap};
 joinMemberModal();
 var cb=$('#modalBox [data-act="close"]');
 if(cb){cb.setAttribute("data-act","co-join-cancel");cb.textContent="返回结账"}}
function coJoinRestore(newMemberId){
 var r=coJoinReturn;if(!r)return false;
 coJoinReturn=null;
 checkoutModal(r.order,r.ctx,r.label,r.deposit,r.tableId,r.holdId);
 if(!co)return true;
 co.memberId=newMemberId||r.memberId||"";
 if(r.tableId&&co.memberId){var _t=tableById(r.tableId);
  if(_t)_t.memberId=co.memberId}
 var ps=$("#co-promo"),keepPromo=r.snap["co-promo"]?r.snap["co-promo"].v:"";
 if(ps){ps.innerHTML=coPromoOptions(orderTotal(coItems()));ps.value=keepPromo}
 Object.keys(r.snap).forEach(function(id){
  if(id==="co-promo")return;
  var el=document.getElementById(id);if(!el)return;
  if(el.type==="checkbox"||el.type==="radio")el.checked=r.snap[id].c;
  else el.value=r.snap[id].v});
 $$(".co-split-item").forEach(function(el){
  el.checked=r.splitChecked.indexOf(el.value)>=0});
 co.splitOn=!!($("#co-split-on")&&$("#co-split-on").checked);
 co.splitKeys=r.splitChecked.slice();
 var sl=$("#co-split-list");if(sl)sl.style.display=co.splitOn?"block":"none";
 var cr=$("#co-combo-rows");
 if(cr)cr.style.display=($("#co-combo-on")&&$("#co-combo-on").checked)?"block":"none";
 co._pendingCoupon=r.pendingCoupon;
 var cres=$("#co-coupon-result");if(cres)cres.innerHTML=r.couponResult;
 var hb=$("#memBar-co");if(hb)hb.innerHTML=memBarInner("co",co.memberId);
 var cw=$("#co-coupon-wrap");if(cw)cw.innerHTML=coCouponHtml();
 if(newMemberId&&memberById(newMemberId)){
  ensureMemberCfg();
  var discEl=$("#co-disc");
  if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
   ?levelOf(memberById(newMemberId)).discount:100}
 if(r.method){co.method=r.method;
  $$('#co-pays [data-act="pay-method"]').forEach(function(b){
   b.classList.toggle("pri",b.getAttribute("data-p")===r.method)});
  coPayNoteUpdate()}
 coRecalc();save();return true}
function coTable(){return co&&co.tableId?tableById(co.tableId):null}
function coOrderFingerprint(order){return (order||[]).map(function(i){
 return [i.key,i.dishId,i.name,i.price,i.qty,i.status,i.note||"",i.weight||0].join(":")}).join("|")}
function coPeople(){return co?(co.people||0):0}
function coItems(){
 if(!co)return[];
 if(co.splitOn)return co.order.filter(function(i){
  return (co.splitKeys||[]).indexOf(i.key)>=0});
 return co.order}
/* 全结口径：结账窗开着时加菜/退菜/改量（扫码新单、另一终端），
   不锁单、不漏结——按最新订单全结，应收/明细/活动/分单列表同步刷新。
   真支付已发起/已付时不走这里（金额已冻结，仍按原单核对）。 */
function coSyncOrderChange(){
 if(!co||co._done||co._payVerified||co._payOrder||co._payBusy)return false;
 if(coOrderFingerprint(co.order)===co.orderPrint)return false;
 repairOrderKeys(co.order);
 var known=co.knownKeys||{};
 var added=co.order.filter(function(i){return !known[i.key]&&i.status!=="returned"});
 var newItems=co.order.filter(function(i){return i.status==="new"});
 if(co.tableId&&newItems.length){var _st=coTable();
  newItems.forEach(function(i){i.status="sent"});
  if(_st){opLog(_st.waiter||"收银台（老板）",_st.waiter?"服务员":"老板","点菜",_st.name,
   newItems.reduce(function(a,i){return a+i.price*i.qty},0),
   "结账中加菜自动送单 "+newItems.map(function(i){return i.name+"x"+i.qty}).join("、"));
   printKitchenTickets(_st,newItems)}}
 if(co.splitOn){added.forEach(function(i){
   if((co.splitKeys||[]).indexOf(i.key)<0)co.splitKeys.push(i.key)});
  var sl=$("#co-split-list");
  if(sl){sl.innerHTML=co.order.filter(function(i){return i.status!=="returned"})
   .map(function(i){
    return '<label class="row" style="padding:6px 0"><input type="checkbox" class="co-split-item" value="'+esc(i.key)+'"'
     +((co.splitKeys||[]).indexOf(i.key)>=0?" checked":"")+' style="width:22px;height:22px">'
     +'<span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+"</span>":"")
     +'</span><span class="money">'+money(i.price*i.qty)+"</span></label>"}).join("");
   $$(".co-split-item").forEach(function(el){el.addEventListener("change",function(){
    co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
     .map(function(x){return x.value});coRecalc()})})}}
 co.knownKeys={};co.order.forEach(function(i){co.knownKeys[i.key]=1});
 var pcfg=ensurePriceCfg();
 if(pcfg.packOn){var packNow=0;co.order.forEach(function(i){
   if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);if(d&&d.packFee>0)packNow+=d.packFee*i.qty});
  packNow=Math.round(packNow*100)/100;
  var pkEl=document.getElementById("co-pack");
  if(pkEl&&co._packAuto!=null)
   pkEl.value=Math.max(0,Math.round(((parseFloat(pkEl.value)||0)+packNow-co._packAuto)*100)/100);
  co._packAuto=packNow}
 co.orderPrint=coOrderFingerprint(co.order);
 var head=document.getElementById("co-sub-head");
 if(head)head.textContent=money(orderTotal(coItems()));
 var cps=$("#co-promo");
 if(cps){var pv=cps.value;cps.innerHTML=coPromoOptions(orderTotal(coItems()));
  if([].some.call(cps.options,function(o){return o.value===pv}))cps.value=pv}
 var cw=$("#co-coupon-wrap");if(cw)cw.innerHTML=coCouponHtml();
 save();
 toast("订单有变化，已按最新订单全结，菜品合计 "+money(orderTotal(coItems())));
 return true}
function coClaimMemberLock(){
 /* 会员维度结账锁: 同会员在两桌同时用余额/积分/券, 第二台认领失败拦截,
    防两笔都按同一余额抵扣; 锁键复用云端 checkout_claims(5分钟过期) */
 if(!co||!co.memberId||testMode||!cloudToken())return;
 var mid=co.memberId;
 cloudReq("/api/checkout/claim",{relay:true,method:"POST",
  body:{checkout_key:"member|"+mid,table_id:co.tableId||"",device_id:cloudDeviceId()}})
 .then(function(){if(co&&co.memberId===mid)co._memberLockConflict=false})
 .catch(function(e){if(co&&co.memberId===mid
   &&String(e&&e.message||e).indexOf("checkout_locked")>=0){
   co._memberLockConflict=true;
   toast("这位会员正在另一台终端结账，余额/积分/券先别重复抵扣")}}) }
function coSplitClaimSig(keys){return splitItemKeysOf(keys||[]).slice().sort().join(",")}
function coSplitGate(){
 /* 分单确认前门禁: 勾选的菜必须已逐菜云端认领成功且与当前勾选一致,
    认领中/被别台占/改过勾选没重认领都拦, 不再绕过整桌锁冲突 */
 if(!co||!co.splitOn||!co.checkoutKey||testMode||!cloudToken())return "";
 var sig=coSplitClaimSig(co.splitKeys||[]);
 if(!sig)return "分单结账先勾选要结的菜";
 if(co._splitLockSig===sig)return "勾选的菜有正在另一台终端结账的，先别重复结这几道菜，刷新核对桌台";
 if(co._splitClaimSig!==sig)return "正在确认这几道菜没被别的终端结走，稍等一下再确认收款";
 return ""}
function coClaimSplitItems(){
 if(!co||!co.checkoutKey||testMode||!cloudToken())return Promise.resolve(false);
 var target=co,sig=coSplitClaimSig(co.splitKeys||[]);
 if(!sig){target._splitClaimSig="";target._splitLockSig="";return Promise.resolve(false)}
 if(target._splitClaimSig===sig&&Date.now()-(target._splitClaimAt||0)<240000)
  return Promise.resolve(true)
 return cloudReq("/api/checkout/claim",{relay:true,method:"POST",
  body:{checkout_key:target.checkoutKey,table_id:target.tableId||"",
   device_id:cloudDeviceId(),split:true,
   item_keys:splitItemKeysOf(target.splitKeys||[])}})
 .then(function(){target._splitClaimSig=sig;target._splitClaimAt=Date.now();
   if(target._splitLockSig===sig)target._splitLockSig="";return true})
 .catch(function(e){
   if(String(e&&e.message||e).indexOf("checkout_locked")>=0){
    target._splitLockSig=sig;
    if(co===target)toast("勾选的菜有正在另一台终端结账的，先别重复结这几道菜")}
   return false})}
function coClaimWholeTable(){
 if(!co||!co.checkoutKey||testMode||!cloudToken())return Promise.resolve(false);
 var target=co;
 return cloudReq("/api/checkout/claim",{relay:true,method:"POST",
  body:{checkout_key:target.checkoutKey,table_id:target.tableId||"",
   device_id:cloudDeviceId()}})
 .then(function(){target._lockConflict=false;return true})
 .catch(function(e){
   if(String(e&&e.message||e).indexOf("checkout_locked")>=0){
    target._lockConflict=true;
    if(co===target)toast("这桌正在另一台终端结账，先别重复结账")}
   return false})}
function coSyncSplitClaimMode(){
 /* 开分单: 放整桌键改逐菜认领(别台可并行结不重叠的菜);
    关分单: 放逐菜键改回整桌认领 */
 if(!co||!co.checkoutKey||testMode||!cloudToken())return;
 if(co.splitOn&&!co._splitModeClaimed){co._splitModeClaimed=true;
  var target=co;
  cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:target.checkoutKey,device_id:cloudDeviceId()}})
  .catch(function(){}).then(function(){
   if(co===target&&target.splitOn)coClaimSplitItems()})}
 else if(!co.splitOn&&co._splitModeClaimed){co._splitModeClaimed=false;
  co._splitClaimSig="";co._splitLockSig="";
  var ik=splitItemKeysOf(co.splitKeys||[]),target2=co;
  var rel=ik.length?cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:target2.checkoutKey,device_id:cloudDeviceId(),
    split:true,item_keys:ik}}).catch(function(){}):Promise.resolve();
  rel.then(function(){if(co===target2&&!target2.splitOn)coClaimWholeTable()})}
 else if(co.splitOn)coClaimSplitItems()}
function coReleaseCheckoutClaims(){
 /* 结完/取消分单释放本机认领: 整桌键+逐菜键+会员锁, 不等5分钟过期挡别台 */
 if(!co||testMode||!cloudToken())return Promise.resolve(false);
 var jobs=[],dev=cloudDeviceId();
 if(co.checkoutKey){
  jobs.push(cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:co.checkoutKey,device_id:dev}}).catch(function(){}));
  var ik=splitItemKeysOf(co.splitKeys||[]);
  if(ik.length)jobs.push(cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:co.checkoutKey,device_id:dev,split:true,item_keys:ik}}).catch(function(){}))}
 if(co.memberId)jobs.push(cloudReq("/api/checkout/release",{relay:true,method:"POST",
  body:{checkout_key:"member|"+co.memberId,device_id:dev}}).catch(function(){}));
 return Promise.all(jobs).then(function(){return true})}
function dbUnavailableBlock(){/*auditD-db*/
 var u=window._dbUnavailable||window.__dscjDbUnavailable||(window.dscjDb&&window.dscjDb.unavailable);
 if(!u)return false;
 toast("本机数据库未恢复（"+u+"），已阻断结账。先恢复备份/重启软件确认数据，再营业");return true}
function checkoutModal(order,ctx,label,deposit,tableId,holdId){
 if(dbUnavailableBlock())return;
 if(tableId){var _feeT=tableById(tableId);if(_feeT)syncPerPersonFees(_feeT)}
 if(!order.filter(function(i){return i.status!=="returned"}).length){toast("订单为空");return}
 var _newItems=order.filter(function(i){return i.status==="new"});
 if(tableId&&_newItems.length){var _st=tableById(tableId);
  _newItems.forEach(function(i){i.status="sent"});
  if(_st){opLog(_st.waiter||"收银台（老板）",_st.waiter?"服务员":"老板","点菜",_st.name,
   _newItems.reduce(function(a,i){return a+i.price*i.qty},0),
   "结账自动送单 "+_newItems.map(function(i){return i.name+"x"+i.qty}).join("、"));
   printKitchenTickets(_st,_newItems);save()}
  toast("未送厨菜已自动送单，后厨打印中")}
 var ccfg=ensureCheckoutCfg(),pcfg=ensurePriceCfg(),tcfg=ensureTicketCfg("bill");
 repairOrderKeys(order);
 var _bt=tableId?tableById(tableId):null;
 co={order:order,ctx:ctx,label:label,deposit:deposit||0,splitOn:false,splitKeys:[],
  tableId:tableId||"",holdId:holdId||"",people:_bt?(_bt.people||0):0,
  waiter:_bt?(_bt.waiter||""):"",area:_bt?(_bt.area||""):"",
  openedAt:_bt?(_bt.openedAtISO||_bt.openedAt||""):"",
  checkoutKey:(ctx==="table"&&tableId)?(tableId+"|"+(_bt?(_bt.openedAtISO||_bt.openedAt||""):"")):"",
  orderPrint:coOrderFingerprint(order),
  knownKeys:(function(){var k={};order.forEach(function(i){k[i.key]=1});return k})(),
  memberId:_bt?(_bt.memberId||""):"",noMemberPrice:!!(_bt&&_bt.noMemberPrice)};
 memQ.co="";
 if(co.checkoutKey&&!testMode&&cloudToken()){
  cloudReq("/api/checkout/claim",{relay:true,method:"POST",
   body:{checkout_key:co.checkoutKey,table_id:co.tableId,device_id:cloudDeviceId()}})
  .then(function(){if(co)co._lockConflict=false})
  .catch(function(e){if(co&&String(e&&e.message||e).indexOf("checkout_locked")>=0){
    co._lockConflict=true;toast("这桌正在另一台终端结账，先别重复结账")}}) }
 coClaimMemberLock();
 var sub=orderTotal(order);
 var pays=payNamesOn().filter(function(x){return x!=="会员余额"&&x!=="会员支付"});
 if(!pays.length)pays=["现金"];
 pays.splice(pays.indexOf("免单")>=0?pays.indexOf("免单"):pays.length,0,"会员支付");
 var people=coPeople();
 var packAuto=0;
 if(pcfg.packOn)order.forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);
  if(d&&d.packFee>0)packAuto+=d.packFee*i.qty});
 co._packAuto=Math.round(packAuto*100)/100;
 var hasTablewareLine=order.some(function(i){return i.name==="餐具"&&i.status!=="returned"});
 var tablewareAuto=(S.settings.tableware&&people&&!hasTablewareLine)
  ?Math.round(people*(S.settings.tablewarePrice||0)*100)/100:0;
 function numF(id,label,val,step){
  return '<label class="f"><span>'+label+'</span><input id="'+id
   +'" type="number" min="0" step="'+(step||"0.01")+'" value="'+val+'"></label>'}
 var splitHtml="";
 if(ccfg.allowSplit&&(ctx==="table"||ctx==="fast")){
  splitHtml='<div class="co-detail"><label class="switch"><input type="checkbox" id="co-split-on"> 分单结账（勾选先结的菜，剩下的留在桌上/购物车）</label>'
   +'<div class="co-split-list" id="co-split-list" style="display:none">'
   +order.filter(function(i){return i.status!=="returned"}).map(function(i){
      return '<label class="row" style="padding:6px 0"><input type="checkbox" class="co-split-item" value="'+esc(i.key)+'" checked style="width:22px;height:22px">'
       +'<span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+"</span>":"")
       +'</span><span class="money">'+money(i.price*i.qty)+"</span></label>"}).join("")
   +"</div></div>"}
 var itemsHtml='<div class="param-sec">菜品明细</div><div class="co-detail co-items" id="co-items-list">'+order.map(function(i){var ret=i.status==="returned";return '<div class="row co-item-row" data-k="'+esc(i.key)+'" title="点击操作这道菜"'+(ret?' style="opacity:.55"':"")+'><span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")+(ret?' <span class="muted">已退</span>':(isGiftItem(i)?' <span class="muted">赠菜</span>':""))+(i.pack?' <span style="color:#1b7a43;font-weight:800">打包</span>':"")+(i.itemDisc?' <span class="muted">'+i.itemDisc+'折</span>':"")+'</span><span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")+'</div>';
 showModal('<div class="co-head"><button class="btn big" data-act="close" style="min-height:56px;padding:10px 22px;font-size:19px;font-weight:800">← 返回</button><h2>结账 · '+esc(label)+'</h2><span class="grow"></span>'

 +(people?'<span>人数 '+people+" 人</span>":"")
 +(deposit?'<span>已收押金 <span class="money">'+money(deposit)+"</span></span>":"")
 +'</div><div class="co-layout"><section class="co-col">'
 +itemsHtml
 +splitHtml
 +'<div class="co-detail" id="co-detail"></div>'

 +(ccfg.allowAA?'<div class="row"><label class="f" style="margin:0"><span>AA分摊人数</span>'
   +'<input id="co-aa" type="number" min="1" value="1" style="width:110px"></label>'
   +'<span class="muted" id="co-aa-note"></span></div>':"")
 +'<div class="row co-join-bar"><button class="btn pri big grow" data-act="co-join-member">办会员</button></div>'
 +'</section><section class="co-col">'
 +memBarHtml("co",co.memberId)
 +(_bt?memberOwnersNoteHtml(_bt):"")
 +'<div id="co-coupon-wrap" style="margin-bottom:12px"></div>'
 +'<div class="param-sec">支付方式</div>'
 +'<div class="row" id="co-pays">'+pays.map(function(p,i){var pk={"现金":"1","微信":"2","支付宝":"3","刷卡":"4","会员支付":"5","挂账":"6","免单":"7"}[p];
     return '<button class="btn big'+(i===0?" pri":"")+'" data-act="pay-method" data-p="'+p+'">'+p+(pk?' <small>'+pk+'</small>':"")+"</button>"}).join("")+"</div>"
 +'<p class="muted" id="co-pay-note" style="margin:10px 0 0"></p>'
 +'<div id="co-pay-panel" style="display:none;margin-top:12px"></div>'
 +(ccfg.allowCombo?'<div class="co-detail"><label class="switch"><input type="checkbox" id="co-combo-on"> 组合支付（两种以上方式拼着付，合计要等于应收）</label>'
   +'<div id="co-combo-rows" style="display:none;margin-top:10px">'
   +[1,2,3].map(function(n){
      return '<div class="row" style="margin-bottom:8px"><select id="co-combo-m'+n+'" aria-label="组合支付方式'+n+'">'
       +pays.filter(function(m){return ["免单","团购验券","抖音团购","美团团购",
          "会员余额","储值卡","代金券"].indexOf(m)<0}).map(function(m){
          return "<option>"+m+"</option>"}).join("")
       +'</select><input id="co-combo-a'+n+'" class="grow" type="number" min="0" step="0.01" value="0" aria-label="组合支付金额'+n+'"></div>'}).join("")
   +'<div class="muted" id="co-combo-note"></div></div></div>':"")
 +'<div class="row" style="margin-top:12px"><button class="btn" id="co-off-toggle" type="button">优惠 ▸</button><button class="btn" id="co-fee-toggle" type="button">费用 ▸</button>'
 +(ccfg.allowInvoice?'<button class="btn" id="co-invoice-toggle" type="button">发票 ▸</button>':"")
 +'</div><div class="cols" id="co-off-body" style="display:none;margin-top:8px">'
 +'<label class="f"><span>折扣（%）</span><input id="co-disc" type="number" value="'
 +(co.memberId&&memberById(co.memberId)&&(S.memberRules||{}).priceMode!=="memberPrice"?levelOf(memberById(co.memberId)).discount:100)
 +'" min="1" max="100"></label>'
 +numF("co-disc-amt","折扣金额（元）",0)
 +'<label class="f"><span>优惠券/团购券码</span><input id="co-coupon" placeholder="券码：扫码枪扫这里或手动输"></label>'
 +'<label class="f"><span>券平台</span><select id="co-coupon-platform" aria-label="券平台">'
 +["美团团购","大众点评","抖音团购","自有券","其他团购"].map(function(x){return "<option>"+x+"</option>"}).join("")+"</select></label>"
 +numF("co-coupon-amt","券/团购核销抵扣（元）",0)
 +'<label class="f"><span>营销活动抵扣</span><select id="co-promo">'
 +coPromoOptions(sub)+"</select></label>"
 +(ccfg.allowPoints?numF("co-points","积分抵扣（分）",0,"1"):"")
 +(ccfg.allowPrepaid?'<label class="f"><span>预付款账户</span>'
   +'<select id="co-prepaid-acct"><option value="">选预付款账户</option>'
   +prepaidAccounts().filter(function(a){
     return (+a.balance||0)>0&&(!a.status||a.status==="正常")})
    .map(function(a){return '<option value="'+esc(a.id)+'">'
     +esc(a.name)+(a.phone?" "+esc(a.phone):"")
     +" · 余额 "+money(a.balance)+"</option>"}).join("")
   +"</select></label>"+numF("co-prepaid","预付抵扣（元）",0):"")
 +"</div>"
 +'<div class="cols" id="co-fee-body" style="display:none;margin-top:8px">'
 +numF("co-service-pct","服务费（%）",bizSettings().serviceFeePct||0,"0.5")
 +numF("co-tax-pct","税费（%）",pcfg.taxRate||0,"0.5")
 +numF("co-tableware","餐具费（元）",tablewareAuto)
 +numF("co-pack","打包费（元）",Math.round(packAuto*100)/100)
 +numF("co-delivery","配送费（元）",0)
 +numF("co-tip","小费（元）",0)
 +numF("co-other","其他费用（元）",0)
 +"</div>"
 +(ccfg.allowInvoice?'<div class="cols" id="co-invoice-body" style="display:none;margin-top:8px">'
   +'<label class="switch"><input type="checkbox" id="co-invoice-on"> 开具发票</label>'
   +'<label class="f"><span>发票抬头</span><input id="co-invoice-title" placeholder="公司/个人"></label>'
   +'<label class="f"><span>税号</span><input id="co-invoice-tax" placeholder="税号"></label>'
   +'<label class="f"><span>发票邮箱</span><input id="co-invoice-email" placeholder="邮箱"></label></div>':"")
 +'<div id="co-coupon-result"></div><div id="co-coupon-scan"></div>'
 +'<div class="row" style="margin-top:12px"><button class="btn teal" data-act="verify-coupon">验券核销 <small>Ctrl+Shift+V</small></button>'
 +'<button class="btn teal" data-act="coupon-scan-cam" data-ctx="checkout">📷 扫码验券</button>'
 +'<button class="btn" data-act="coupon-scan-gun" data-ctx="checkout">扫码枪验券</button>'
 +'<label class="f" style="margin:0"><span>抹零方式</span><select id="co-round-mode" aria-label="抹零方式">'
 +[["biz","按营业设置"],["none","不抹零"],["floorYuan","抹到元"],["floorJiao","抹到角"],["roundJiao","四舍五入到角"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(ccfg.roundDefault===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
 +"</select></label>"
 +'</div>'
 +'<div class="cols" style="margin-top:12px">'
 +numF("co-received","实收（现金）",0)
 +'<label class="f"><span>签单/挂账人/单位</span><input id="co-sign" placeholder="签单/挂账人/单位"></label>'
 +'<label class="f"><span>免单原因</span><input id="co-free-reason" placeholder="免单时必填"></label>'
 +'<label class="f"><span>结账备注</span><input id="co-note" placeholder="备注" value="'+esc(co.ctx==="fast"?((S.fastOrderType||"堂食")+(S.fastNote?" · "+S.fastNote:"")+(bizModeName()==="奶茶"?" · "+((S.milkSpec||{}).sweet||"五分糖")+" "+((S.milkSpec||{}).ice||"少冰"):"")):"")+'"></label>'
 +'<label class="f"><span>店长授权码（超折扣时）</span><input id="co-manager-code" type="password" placeholder="授权码"></label></div>'
 +'<div class="row"><span>找零</span><b class="money" id="co-change">0.00</b>'
 +'<button class="btn" data-act="co-cash" data-v="exact">刚好</button>'
 +'<button class="btn" data-act="co-cash" data-v="100">100</button>'
 +'<button class="btn" data-act="co-cash" data-v="50">50</button>'
 +'<span class="grow"></span><button class="btn" data-act="co-recalc">重新计算</button></div>'
 +'<div class="param-sec">打印</div><div class="row" style="flex-wrap:wrap;gap:14px">'
 +'<label class="switch"><input type="checkbox" id="co-print-on"'+(ccfg.defaultPrint&&tcfg.autoPrint?" checked":"")+'> 结账打印结账单</label>'
 +'<label class="f" style="margin:0"><span>打印份数</span><input id="co-print-copies" type="number" min="1" max="9" value="'+(ccfg.defaultCopies||tcfg.copies||1)+'" style="width:90px"></label>'
 +'<label class="switch"><input type="checkbox" id="co-drawer-on"'+(ccfg.defaultDrawer?" checked":"")+'> 弹钱箱</label></div>'
 +'</section></div><div class="foot co-foot"><button class="btn" data-act="close">取消 <small>Esc</small></button>'
 +'<button class="btn pri big" id="co-confirm-btn" data-act="co-confirm">确认收款并打印结账单 <small>Enter</small></button></div>',true,"co-modal");
 co.method=pays[0];coPayNoteUpdate();setTimeout(function(){var r=$('#co-received');if(r){r.focus();r.select()}},60);
 var cw=$("#co-coupon-wrap");if(cw)cw.innerHTML=coCouponHtml();
 coRecalc();
 var cps=$("#co-promo");if(cps)cps.addEventListener("change",coRecalc);
 [["co-off-toggle","co-off-body","优惠"],["co-invoice-toggle","co-invoice-body","发票"],["co-fee-toggle","co-fee-body","费用"]].forEach(function(pr){
  var t=document.getElementById(pr[0]);if(!t)return;
  t.addEventListener("click",function(){var bd=document.getElementById(pr[1]);
   var open=bd&&bd.style.display!=="none";if(bd)bd.style.display=open?"none":"";
   t.textContent=pr[2]+(open?" ▸":" ▾")})});
 var _ivt=null;
 if(_ivt)_ivt.addEventListener("click",function(){var b=document.getElementById("co-invoice-body");
  var open=b&&b.style.display!=="none";if(b)b.style.display=open?"none":"";
  _ivt.textContent=open?"发票 ▸":"发票 ▾"});
 ["co-disc","co-disc-amt","co-coupon-amt","co-received","co-points","co-prepaid",
  "co-service-pct","co-tax-pct","co-tableware","co-pack","co-delivery","co-tip",
  "co-other","co-aa","co-combo-a1","co-combo-a2","co-combo-a3"].forEach(function(id){
  var el=document.getElementById(id);if(el)el.addEventListener("input",function(){
    if(id==="co-received"&&co)co._receivedManual=true;coRecalc()})});
 ["co-round-mode","co-use-balance","co-split-on","co-combo-on"].forEach(function(id){
  var el=document.getElementById(id);if(el)el.addEventListener("change",function(){
   if(id==="co-split-on"){co.splitOn=el.checked;
    var sl=$("#co-split-list");if(sl)sl.style.display=el.checked?"block":"none";
    co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
     .map(function(x){return x.value})}
   if(id==="co-combo-on"){var cr=$("#co-combo-rows");
    if(cr)cr.style.display=el.checked?"block":"none"}
   coRecalc()})});
 $$(".co-split-item").forEach(function(el){el.addEventListener("change",function(){
  co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
   .map(function(x){return x.value});coRecalc()})});
 /* 恢复同桌/同挂单已付未记账或待查单真支付，避免重复收款 */
 try{ensurePayCfg();var _pr=payRecordsAll().filter(function(r){
   return (r.status==="已支付未记账"||r.status==="待支付"||r.status==="待查单")
    &&((co.tableId&&r.tableId===co.tableId)||(co.holdId&&r.holdId===co.holdId)
     ||(!co.tableId&&!co.holdId&&r.label===co.label))})[0];
  if(_pr&&_pr.status==="已支付未记账"){
   co._payAmount=_pr.amount;co.method=_pr.method==="alipay"?"支付宝":"微信";
   co._payVerified={tradeNo:_pr.tradeNo||"",outTradeNo:_pr.outTradeNo,
    method:_pr.method,methodName:co.method,amount:_pr.amount,
    amountFen:_pr.amountFen||Math.round(_pr.amount*100)};
   co._payFreeze={amountFen:co._payVerified.amountFen,amount:_pr.amount,
    methodName:co.method,tableId:co.tableId,holdId:co.holdId,
    memberId:co.memberId,splitKeys:[],orderPrint:co.orderPrint,bizDate:today()};
   $$("#co-pays .btn").forEach(function(b){
    b.classList.toggle("pri",b.getAttribute("data-p")===co.method)});
   coSetPayFrozen(true);
   var _pn=$("#co-pay-note");if(_pn)_pn.innerHTML="已恢复真支付到账 "
    +money(_pr.amount)+"（单号 "+esc(_pr.outTradeNo)
    +"），金额已冻结，核对无误点确认记账，不要重复收款。";
   var _cb=$("#co-confirm-btn");if(_cb){_cb.disabled=false;_cb.textContent="确认记账（已真支付）"}}
  else if(_pr){
   var _pn2=$("#co-pay-note");if(_pn2)_pn2.innerHTML="有一笔待查单真支付 "
    +money(_pr.amount)+"（单号 "+esc(_pr.outTradeNo)
    +"），先在真支付记录里查单确认，不要重复收款。";
   var _cb2=$("#co-confirm-btn");if(_cb2)_cb2.disabled=true}
 }catch(e){}
}
function coPromoOptions(sub){ensureMarketingCfg();
 var ctx={items:(typeof co!=="undefined"&&co?coItems():[]),table:coMarketTable(),
  member:(typeof co!=="undefined"&&co&&co.memberId)?memberById(co.memberId):null,
  deliveryFee:parseFloat((document.getElementById("co-delivery")||{}).value)||0};
 var list=S.promos.filter(function(p){return promoSaving(p,sub,ctx)>0});
 if(!list.length)return '<option value="">暂无活动</option>';
 return '<option value="">不用活动抵扣</option>'+list.map(function(p){
  return '<option value="'+p.id+'">'+esc(p.name)+"（"+esc(p.type)
   +"，减 "+money(promoSaving(p,sub,ctx))+"）</option>"}).join("")}
function coCalc(){
 var ccfg=ensureCheckoutCfg(),pcfg=ensurePriceCfg();
 var items=coItems();
 var sub=orderTotal(items);
 function val(id){var el=document.getElementById(id);
  var v=el?parseFloat(el.value):0;return isFinite(v)?v:0}
 var disc=val("co-disc")||100;disc=disc<1?100:Math.min(100,disc);/* 负折扣无效按不打折，防钳成1% */
 var m=memberById(co.memberId);
 ensureMemberCfg();
 var mode=S.memberRules.priceMode||"both";
 var memberSave=(m&&mode!=="level"&&!co.noMemberPrice)?memberPriceSave(items,m):0;
 /* 参与范围：菜品可设不参与折扣/券/积分/服务费 */
 function partSub(flag){
  return items.filter(function(i){
   if(i.status==="returned"||isGiftItem(i))return false;
   var d=dishById(i.dishId);return !d||d[flag]!==false})
  .reduce(function(a,i){return a+i.price*i.qty},0)}
 var discBase=Math.max(0,partSub("discountable")-memberSave);
 var noDiscBase=Math.max(0,sub-memberSave-discBase);
 var amt=discBase*disc/100+noDiscBase;
 var discAmt=Math.min(Math.max(0,amt),Math.max(0,val("co-disc-amt")));amt-=discAmt;
 var servicePct=Math.min(100,Math.max(0,val("co-service-pct")));
 var serviceFee=Math.round(partSub("serviceable")*servicePct)/100;
 var taxPct=Math.min(100,Math.max(0,val("co-tax-pct")));
 var taxFee=pcfg.taxIncluded?0:Math.round(sub*taxPct)/100;
 var tablewareFee=Math.max(0,val("co-tableware")),packFee=Math.max(0,val("co-pack")),
  deliveryFee=Math.max(0,val("co-delivery")),tipFee=Math.max(0,val("co-tip")),otherFee=Math.max(0,val("co-other"));
 amt+=serviceFee+taxFee+tablewareFee+packFee+deliveryFee+tipFee+otherFee;
 var couponRaw=Math.max(0,val("co-coupon-amt"));
 var coupon=Math.max(0,Math.min(couponRaw,partSub("couponable")+serviceFee,Math.max(0,amt)));
 amt-=coupon;
 ensureMarketingCfg();
 var promoSel=$("#co-promo");
 var promoCalc=mktCheckoutCalc(promoSel?promoSel.value:"",sub,items,coupon,
  memberSave,deliveryFee,Math.floor(val("co-points")));
 var promoOff=Math.min(promoCalc.off,Math.max(0,amt));
 amt-=promoOff;
 var crossBlocked=memberCrossBlocked(m);
 var mcList=coMemberCoupons(),mc=mcList[0]||null,memberCouponAmt=0,memberCouponReason="",memberCouponUsed=[];
 var _promoNoStack=promoOff>0&&mcList.some(function(x){return !x.isCard})
  &&promoCalc.list.some(function(x){
   var _pp=S.promos.filter(function(q){return q.id===x.id})[0];
   return _pp&&(!S.mktRules.stackCoupon||!_pp.stackCoupon)});
 if(_promoNoStack){
  var _curMk=marketForTable(coMarketTable(),nowT());
  var _bothBound=_curMk&&promoCalc.list.some(function(x){
    return marketBindingsFor("promos",x.id).some(function(mk){
     return mk.id===_curMk.id})})
   &&mcList.some(function(x){return marketBindingsFor("coupons",x.tplId||"").some(function(mk){
     return mk.id===_curMk.id})});
  if(_bothBound)_promoNoStack=false}
 var _noStackCouponUsed=false;
 if(mcList.length&&_promoNoStack)memberCouponReason="会员券未抵：活动与优惠券叠加未开启，本单只抵了活动。要一起抵，去营销活动→活动规则打开「活动可与优惠券叠加」，并在该活动里打开「可与优惠券叠加」";
 else if(mcList.length&&crossBlocked)memberCouponReason="跨店通用未开启";
 else mcList.forEach(function(mc1){
  if(_noStackCouponUsed&&!mc1.isCard){
   if(!memberCouponReason)memberCouponReason=mc1.name
    +"：本单已用不可叠加券，不能再叠加其他优惠券";
   return}
  var _ck=mc1.isCard?cardCheck(mc1.card,items,sub,co.ctx)
   :couponCheck(mc1,items,sub,co.ctx,coupon+promoOff+discAmt+memberCouponAmt);
  if(_ck.ok&&amt>0){var _a=Math.min(_ck.amt,Math.max(0,amt));
   _a=Math.round(_a*100)/100;
   if(_a>0){memberCouponAmt=Math.round((memberCouponAmt+_a)*100)/100;amt-=_a;
    memberCouponUsed.push({id:mc1.id,name:mc1.name,amt:_a,isCard:!!mc1.isCard,cardId:mc1.cardId||""});
    if(!mc1.isCard&&(mc1.stackable===false
     ||(((S.coupons||[]).filter(function(x){return x.id===mc1.tplId})[0]||{})
       .stackable===false)))_noStackCouponUsed=true}}
  else if(!memberCouponReason)memberCouponReason=mc1.name+"："+_ck.reason});
 window.__mpDeliveryFee=deliveryFee;
 var mpOff=_noStackCouponUsed?{off:0,promo:null}
  :memberPromoOffFor(m,sub,items,co.ctx,coupon+promoOff+discAmt+memberCouponAmt),
  memberPromoAmt=0;
 if(mpOff.off>0){memberPromoAmt=Math.min(mpOff.off,Math.max(0,amt));
  amt-=memberPromoAmt}
 /* 桌台类型包间费+最低消费补差：消费(优惠后、积分/押金/余额抵扣前)
    不满低消补到低消，包间费另计；分单不重复收(整桌口径待分单合并) */
 var roomFee=0,minTopup=0,tableMin=0,tableTypeName="";
 if(co.ctx==="table"&&!co.splitOn&&sub>0){
  var _tblFee=coTable();
  var _tyFee=_tblFee?(S.types||[]).filter(function(x){
   return x.name===_tblFee.type})[0]:null;
  if(_tyFee){tableTypeName=_tyFee.name||"";
   roomFee=Math.max(0,Math.round((parseFloat(_tyFee.fee)||0)*100)/100);
   tableMin=Math.max(0,parseFloat(_tyFee.min)||0);
   if(tableMin>0)minTopup=Math.round(
    Math.max(0,tableMin-Math.max(0,amt))*100)/100;
   amt=Math.round((Math.max(0,amt)+roomFee+minTopup)*100)/100}}
 var pointsWanted=Math.floor(val("co-points")),pointsUsed=0,pointsAmt=0;
 if(m&&!crossBlocked&&ccfg.allowPoints&&pointsWanted>0){
  var maxByPct=Math.floor(Math.max(0,amt)*(ccfg.pointsMaxPct||50)/100
   *(ccfg.pointsPerYuan||100));
  pointsUsed=Math.min(pointsWanted,m.points||0,maxByPct);
  pointsAmt=Math.round(pointsUsed/(ccfg.pointsPerYuan||100)*100)/100;
  amt-=pointsAmt}
 var prepaidRaw=Math.max(0,val("co-prepaid")),prepaid=0,
  prepaidAcctId=($("#co-prepaid-acct")||{}).value||"",
  prepaidError="";
 if(prepaidRaw>0){
  if(!ccfg.allowPrepaid)prepaidError="预付抵扣未开启，不能抵扣";
  else{var _ppV=prepaidValidate(
    prepaidAcctId?prepaidAcctById(prepaidAcctId):null,
    prepaidRaw,co.memberId||"");
   if(!_ppV.ok)prepaidError=_ppV.error;
   else prepaid=Math.min(prepaidRaw,Math.max(0,amt))}}
 amt-=prepaid;
 var depositUsed=Math.min(Math.max(0,co.deposit||0),Math.max(0,amt));
 depositUsed=Math.round(depositUsed*100)/100;
 var depositRefund=Math.round((Math.max(0,co.deposit||0)-depositUsed)*100)/100;
 /* 分单结账还有菜留在桌上: 只扣本次实际抵扣, 剩余押金留桌不退不清零 */
 var _splitRemain=!!(co.splitOn&&co.ctx==="table"&&(co.order||[]).some(function(i){
   return i.status!=="returned"&&(co.splitKeys||[]).indexOf(i.key)<0}));
 var depositRemain=_splitRemain?depositRefund:0;
 if(_splitRemain)depositRefund=0;
 amt-=depositUsed;
 var balUsed=0,giftUsed=0;
 if(m&&!crossBlocked&&(!m.cardStatus||m.cardStatus==="正常")&&($("#co-use-balance")||{}).checked){
  balUsed=Math.min(Math.max(0,m.balance||0),Math.max(0,amt));
  if(m.firstUsePct>0&&!m.balanceUsedOnce)
   balUsed=Math.min(balUsed,Math.round(Math.max(0,amt)*m.firstUsePct)/100);
  /* 记录本单余额抵扣里赠送/本金各多少，退款按原比例退回 */
  var _principal=Math.max(0,(m.balance||0)-(m.giftBalance||0));
  giftUsed=m.consumeOrder==="principalFirst"
   ?Math.max(0,balUsed-_principal)
   :Math.min(m.giftBalance||0,balUsed);
  giftUsed=Math.round(giftUsed*100)/100;
  amt-=balUsed;co.member=m}
 var beforeRound=Math.max(0,amt),roundOff=0;
 var rmEl=$("#co-round-mode"),rm=rmEl?rmEl.value:"biz";
 if(rm==="biz")rm=bizSettings().roundMode;
 if(rm==="floorJiao")amt=Math.floor(amt*10)/10;
 else if(rm==="roundJiao")amt=Math.round(amt*10)/10;
 else if(rm==="floorYuan")amt=Math.floor(amt);
 amt=Math.max(0,decRound(amt,2));
 roundOff=decRound(beforeRound-amt,2);
 var isFree=co.method==="免单";
 if(isFree){amt=0;balUsed=0;giftUsed=0;pointsUsed=0;pointsAmt=0;
  prepaid=0;prepaidAcctId="";prepaidError="";depositUsed=0;
  depositRefund=_splitRemain?0:Math.max(0,co.deposit||0);
  depositRemain=_splitRemain?Math.max(0,co.deposit||0):0;
  memberCouponAmt=0;memberCouponUsed=[];coupon=0;roomFee=0;minTopup=0}
 var aaN=Math.max(1,parseInt(val("co-aa"),10)||1);
 var _aaFen=Math.round(amt*100),
  _aaBase=aaN>1?Math.floor(_aaFen/aaN):_aaFen,
  _aaRem=aaN>1?_aaFen-_aaBase*aaN:0;
 var comboOn=!!($("#co-combo-on")||{}).checked,comboPays=[];
 if(comboOn){[1,2,3].forEach(function(n){
   var mm=document.getElementById("co-combo-m"+n),aa=val("co-combo-a"+n);
   if(mm&&aa>0){var _ex=comboPays.filter(function(x){return x.method===mm.value})[0];
    if(_ex)_ex.amount=Math.round((_ex.amount+aa)*100)/100;
    else comboPays.push({method:mm.value,amount:Math.round(aa*100)/100})}})}
 return{sub:sub,items:items,disc:disc,discAmt:discAmt,discOff:Math.round(discBase*(1-disc/100)*100)/100,
  coupon:coupon+memberCouponAmt,memberCouponAmt:memberCouponAmt,memberCouponReason:memberCouponReason,memberCouponUsed:memberCouponUsed,
  promoOff:promoOff,promoId:promoCalc.id,promoList:promoCalc.list,
  promoName:promoCalc.name,memberSave:memberSave,
  memberPromoAmt:memberPromoAmt,
  memberPromoId:mpOff.promo?mpOff.promo.id:"",
  memberPromoName:mpOff.promo?mpOff.promo.name:"",
  balUsed:balUsed,giftUsed:giftUsed,serviceFee:serviceFee,servicePct:servicePct,
  taxFee:taxFee,taxPct:taxPct,tablewareFee:tablewareFee,packFee:packFee,
  deliveryFee:deliveryFee,tipFee:tipFee,otherFee:otherFee,
  roomFee:roomFee,minTopup:minTopup,tableMin:tableMin,tableType:tableTypeName,
  pointsUsed:pointsUsed,pointsAmt:pointsAmt,prepaid:prepaid,prepaidAcctId:prepaid>0?prepaidAcctId:"",prepaidError:prepaidError,depositUsed:depositUsed,depositRefund:depositRefund,depositRemain:depositRemain,
  roundOff:roundOff,roundMode:rm,aaN:aaN,
  aaEach:aaN>1?(_aaBase+(_aaRem>0?1:0))/100:amt,
  aaRest:aaN>1?_aaBase/100:amt,aaRemN:_aaRem,
  comboOn:comboOn,comboPays:comboPays,
  comboSum:Math.round(comboPays.reduce(function(a,x){return a+x.amount},0)*100)/100,
  pointsBase:partSub("pointsable"),payable:amt};
}
function memberPriceSave(order,member){var s=0;
 order.forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);if(!d||d.member==null)return;
  var mp=mpDishPrice(d,member);var unit=i.weight?(d.price-mp)*i.weight:(d.price-mp);
  if(unit>0)s+=unit*i.qty});
 return Math.round(s*100)/100}
function cardCycleKey(card,at){var d=at?new Date(at):new Date();
 if(isNaN(d.getTime()))d=new Date();
 if(card.cycle==="monthly")return d.getFullYear()+"-"+(d.getMonth()+1);
 if(card.cycle==="weekly"){
  var onejan=new Date(d.getFullYear(),0,1);
  return d.getFullYear()+"-W"+Math.ceil((((d-onejan)/86400000)
   +onejan.getDay()+1)/7)}
 return ""}
function cardCycleReset(card){
 if(!card||!card.cycle||!(card.cycleUses>0))return;
 var key=cardCycleKey(card);
 if(card.cycleKey!==key){card.cycleKey=key;card.usesLeft=card.cycleUses}}
function memCardUsable(card){cardCycleReset(card);
 return card&&card.status!=="冻结"&&card.status!=="注销"
  &&card.status!=="已退款"
  &&(card.usesLeft==null||card.usesLeft>0)
  &&(!card.expireAt||localToday()<=card.expireAt)}
function cardCheck(card,items,sub,ctx){
 if(!memCardUsable(card))return{ok:false,amt:0,reason:"卡不可用"};
 if(card.storeScope&&card.storeScope!=="全部"
  &&card.storeScope!==S.currentStoreId)
  return{ok:false,amt:0,reason:"仅限指定门店使用"};
 if(card.dailyLimit>0&&card.dailyUsed
  &&card.dailyUsed.date===localToday()
  &&card.dailyUsed.n>=card.dailyLimit)
  return{ok:false,amt:0,reason:"今日已达限用次数"};
 return couponCheck({threshold:card.threshold||0,channels:card.channels||"",
  weekdays:card.weekdays||"",timeFrom:card.timeFrom||"",
  timeTo:card.timeTo||"",dishId:card.dishId||"",dishName:card.dishName||"",
  cat:card.cat||"",amount:card.amount||0,
  type:card.discount>0&&card.discount<10?"折扣券":"满减券",
  discountRate:card.discount||0,maxOff:card.maxOff||0,
  expireAt:card.expireAt||""},items,sub,ctx,0)}
function cardRecordUse(card){
 /* 原子核销: 次数已用完/今日限用已满时拒绝, 不再扣成负数或超限 */
 if(!card)return false;
 if(card.usesLeft!=null&&card.usesLeft<=0)return false;
 if(card.dailyLimit>0&&card.dailyUsed
    &&card.dailyUsed.date===localToday()
    &&card.dailyUsed.n>=card.dailyLimit)return false;
 if(card.usesLeft!=null)card.usesLeft=Math.max(0,card.usesLeft-1);
 if(!card.dailyUsed||card.dailyUsed.date!==localToday())
  card.dailyUsed={date:localToday(),n:0};
 card.dailyUsed.n++;card._lastUseAt=Date.now();return true}
function couponCheck(c,items,sub,ctx,otherOff,table){
 if(!c)return{ok:false,amt:0,reason:""};
 var _mkc=couponMarketCheck(c,table===undefined?coMarketTable():table);
 if(!_mkc.ok)return{ok:false,amt:0,reason:_mkc.reason};
 if(!grpStoreOk(c))return{ok:false,amt:0,reason:"本店不可用"};
 var _cpLvl=c.level||(((S.coupons||[]).filter(function(x){
   return x.id===c.tplId})[0]||{}).level)||"";
 if(_cpLvl&&_cpLvl!=="全部会员"&&_cpLvl!=="全部"){
  var _cpMem=(typeof co!=="undefined"&&co&&co.memberId)
   ?memberById(co.memberId):null;
  if(!_cpMem||_cpMem.level!==_cpLvl)
   return{ok:false,amt:0,reason:"仅限"+_cpLvl+"会员使用"}}
 if(sub<(c.threshold||0))return{ok:false,amt:0,reason:"未满"+c.threshold+"元"};
 var chName=ctx==="fast"?"自提":ctx==="delivery"?"外卖":"堂食";
 if(c.channels&&c.channels.split(",").indexOf(chName)<0)
  return{ok:false,amt:0,reason:"仅限"+c.channels+"使用"};
 var td=localToday();
 if(c.effectiveAt&&td<c.effectiveAt)return{ok:false,amt:0,reason:c.effectiveAt+"起可用"};
 if(c.expireAt&&td>c.expireAt)return{ok:false,amt:0,reason:"已过期"};
 if(c.weekdays){var wd=String(new Date().getDay());
  if(c.weekdays.split(",").indexOf(wd)<0)return{ok:false,amt:0,reason:"今天不可用"}}
 if(c.timeFrom||c.timeTo){var hm=nowT().slice(0,5);
  if(!inTimeWindow(hm,c.timeFrom||"",c.timeTo||""))
   return{ok:false,amt:0,reason:"不在可用时段 "+(c.timeFrom||"")+"-"+(c.timeTo||"")}}
 if(c.stackable===false&&otherOff>0)
  return{ok:false,amt:0,reason:"不可与其他优惠叠加"};
 var amt=0;
 if(c.type==="菜品券"||c.type==="兑换券"||c.dishId||c.cat){
  var line=0;
  (items||[]).forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);
   if(c.dishId&&i.dishId!==c.dishId)return;
   if(!c.dishId&&c.cat&&(!d||d.cat!==c.cat))return;
   line+=i.price*i.qty});
  if(line<=0)return{ok:false,amt:0,reason:"未点"+(c.dishName||c.cat||"指定菜品")};
  amt=c.amount>0?Math.min(c.amount,line):line;
 }else if(c.type==="折扣券"&&(c.discountRate>0&&c.discountRate<10)){
  amt=Math.round(sub*(1-c.discountRate/10)*100)/100;
  if(c.maxOff>0)amt=Math.min(amt,c.maxOff);
 }else amt=c.amount||0;
 amt=Math.round(amt*100)/100;
 return{ok:amt>0,amt:amt,reason:amt>0?"":"无抵扣金额"}}
function billReverseLeaders(){
 var out=[],seen={};
 function add(name,phone,title){
  phone=String(phone||"").replace(/[^0-9]/g,"");
  if(phone.length<11||seen[phone])return;seen[phone]=1;
  out.push({name:name||"领导",phone:phone,title:title||""})}
 try{(cxEnsure().people||[]).forEach(function(p){
  var r=personRole(p);
  if(/店长|经理|老板|总经理|主管|领导/.test((p.title||"")+" "+(r?r.name:"")))
   add(p.name,p.phone||p.mobile||p.tel,p.title||(r?r.name:""))})}catch(e){}
 var a=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 add("老板",a&&(a.phone||a.account),"老板");
 add("门店",S.store.phone,"门店");
 return out}
function billReverseAuthPhone(sel){
 var leaders=billReverseLeaders();
 if(sel){var f=leaders.filter(function(x){return x.phone===sel})[0];
  if(f)return f.phone}
 return leaders.length?leaders[0].phone:""}
function billReverseReasonModal(b){
 var reasons=["结错桌台","金额错误","支付方式错误","优惠/折扣漏用","会员漏选","菜品错误需改单","客人要求加菜","重复结账","发票问题","误操作","其他"];
 showModal("<h2>反结账原因</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · "+esc(b.label)+" · "+money(b.paid)+"。写明原因才能反结账，原因记入操作日志。</p>"
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin:10px 0">'
  +reasons.map(function(r){return '<button class="btn" data-act="bill-reverse-reason-pick" data-r="'+esc(r)+'">'+esc(r)+"</button>"}).join("")
  +"</div>"
  +'<label class="f"><span>反结账原因（必填，可手写补充）</span><textarea id="brr-reason" rows="3" placeholder="点上面常用原因，或直接写"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="bill-reverse-reason-do" data-id="'+b.id+'">确认反结账</button></div>')}
function billReverseAuthModal(b){
 var leaders=billReverseLeaders(),phone=billReverseAuthPhone(),mgr=(S.checkoutCfg||{}).managerCode||"";
 showModal("<h2>反结账授权</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · "+esc(b.label)+" · "+money(b.paid)
  +"。店长授权码或短信验证码，任一通过才能反结账。"
  +(phone?" 选领导手机号发验证码授权":" 还没绑领导手机号（人员里填店长/经理手机号）")
  +(mgr?"":" 店长授权码还没设置（结账参数里设）")+"</p>"
  +'<label class="f"><span>店长授权码</span><input id="bra-mgr" type="password" autocomplete="off"></label>'
  +(leaders.length?'<label class="f"><span>领导手机号</span><select id="bra-phone" aria-label="领导手机号">'
   +leaders.map(function(x){return '<option value="'+x.phone+'">'+esc(x.name)
    +(x.title?"（"+esc(x.title)+"）":"")+" "+esc(maskPhone(x.phone))+"</option>"}).join("")
   +"</select></label>":"")
  +'<div class="row"><input id="bra-code" class="grow" inputmode="numeric" placeholder="短信验证码" aria-label="短信验证码">'
  +'<button class="btn" data-act="bill-reverse-code" data-id="'+b.id+'">发送验证码</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="bill-reverse-auth-do" data-id="'+b.id+'">授权并反结账</button></div>')}
function billReversePickTableModal(b){
 var free=(S.tables||[]).filter(function(x){
  return x.status==="free"||x.status==="paid"
   ||(x.status==="busy"&&!(x.order||[]).length)});
 showModal("<h2>反结账选桌台</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · 原桌 "+esc(b.label)
  +" 已被新单占用或不存在，选一张空桌恢复这单（不会转快餐）。</p>"
  +(free.length?'<div class="row" style="flex-wrap:wrap;gap:8px;margin:10px 0">'
   +free.map(function(x){return '<button class="btn" data-act="bill-reverse-table-pick" data-id="'
    +b.id+'" data-t="'+x.id+'">'+esc(x.name)
    +(x.status==="paid"?"（已结账待清台）":"")+"</button>"}).join("")+"</div>"
   :'<p class="muted">现在没有空桌，先清台或结账一桌再反结账。</p>')
  +'<div class="foot"><button class="btn" data-act="close">取消</button></div>')}
function couponReturnOnRefund(bill){
 if(!bill||bill._couponReturned)return "";
 var ids=(bill.memberCouponIds&&bill.memberCouponIds.length)
  ?bill.memberCouponIds.map(function(x){return x.id||x})
  :(bill.memberCouponId?[bill.memberCouponId]:[]);
 if(!ids.length)return "";
 var m=billMemberOf(bill)
  ||(S.members||[]).filter(function(x){return x.phone===bill.memberPhone})[0];
 if(!m)return "";
 var names=[];
 ids.forEach(function(cid){
  if(String(cid).indexOf("card:")===0){
   var card=(m.cards||[]).filter(function(x){
    return x.id===String(cid).slice(5)})[0];
   if(card){
    cardCycleReset(card);
    /* 跨周期退款不返次数: 上周期用掉的次数已随周期重置补满,
       再++会超周期上限(月卡10次跨月退款变11次) */
    var billCycle=card.cycle&&bill.date
     ?cardCycleKey(card,String(bill.date).slice(0,10)+"T12:00:00"):"";
    var crossCycle=!!(card.cycle&&billCycle&&billCycle!==cardCycleKey(card));
    if(crossCycle){
     memberLedger(m,"权益卡退次数",0,0,card.name+" · "+bill.id
      +" 跨周期退款不返次数，剩 "+card.usesLeft+" 次");names.push(card.name)}
    else{
     if(card.usesLeft!=null){
      var cap=card.cycleUses>0?card.cycleUses
       :(card.totalUses>0?card.totalUses:Infinity);
      card.usesLeft=Math.min(cap,card.usesLeft+1)}
     if(card.dailyUsed&&card.dailyUsed.date===localToday()
      &&String(bill.date||"").slice(0,10)===localToday()
      &&card.dailyUsed.n>0)
      card.dailyUsed.n--;
     memberLedger(m,"权益卡退次数",0,0,card.name+" · "+bill.id
      +" 退款退回1次，剩 "+card.usesLeft+" 次");names.push(card.name)}}
   return}
  var c=(m.coupons||[]).filter(function(x){return x.id===cid})[0];
   if(c&&c.used&&c.refundReturn!==false){
    c.used=false;c.usedAt="";c.usedStoreId="";c.usedAmt=0;
    c.usedBillId="";delete c.dupUse;delete c.dupAnomaly;
   memberLedger(m,"退券",0,0,c.name+" · "+bill.id+" 退款退回");names.push(c.name)}});
 if(names.length)bill._couponReturned=true;
 return names.join("、")}
function billMemberOf(b){
 if(!b)return null;
 /* 只认 memberId/卡号: 手机号会解绑重绑给别人, 按手机号回退会把旧账单串到新绑的人 */
 if(b.memberId)return memberById(b.memberId);
 return (S.members||[]).filter(function(x){
   return b.memberCardNo&&x.cardNo===b.memberCardNo})[0]||null}
function billStockRestore(b,items,label){
 if(!b||b.stockDeducted===false)return;
 ensureStockCfg();
 (items||b.items||[]).forEach(function(it){
  if(it.status==="returned"||isGiftItem(it))return;
  var dish=dishById(it.dishId)
   ||S.dishes.filter(function(d){return d.name===it.name})[0];
  if(!dish)return;
  /* 旧账单无扣料快照: 只能按当前配方估算。配方在结账后改过(updated>账单日)
     就不能按现配方回库(料/量都可能不对), 标记待人工盘点核对。 */
  var _cardUpd=dish.costCard&&dish.costCard.updated;
  if(_cardUpd&&b.date&&String(_cardUpd)>String(b.date)){
   b.stockRestorePending=(b.stockRestorePending||"")
    +it.name+" 配方"+_cardUpd+"已改、旧单无快照未自动回库;";
   if(typeof log==="function")log("退菜回库待核",b.id+" "+it.name
    +" 配方已改旧单无快照,未按现配方回库");
   return}
  b.stockRestoreEstimated=true;
  var card=costCardOf(dish);if(!card.has)return;
  var servings=it.qty*(it.weight?it.weight:1);
  card.items.forEach(function(x){
   if(!x.bound||!x.inv)return;
   var dq=Math.round(ccEffQty(x)*servings*1000)/1000;
   if(dq<=0)return;
   if(!Array.isArray(x.inv.batches))x.inv.batches=[];
   x.inv.batches.push({qty:dq,price:x.inv.cost||0,expire:"",
    inAt:localToday(),wh:"待检仓",quarantine:true});
   invSync(x.inv);
   b.stockRestorePending=(b.stockRestorePending||"")
    +it.name+" 旧单无扣料快照估算回库进待检;";
   stockLedgerAdd("退菜回库",x.inv,dq,
    (label||"退款回库")+" "+it.name+" x"+it.qty+" · "+b.id
    +"（旧单无快照按当前配方估算，进待检待人工核对）",
    Math.round(dq*(x.inv.cost||0)*100)/100)})})}
function billMemberRollback(b,ratio,label){
 var m=billMemberOf(b);
 ratio=ratio==null?1:Math.max(0,Math.min(1,ratio));
 var _prev=Math.max(0,Math.min(1,b._rollbackRatio||0));
 var _target=ratio>=1?1:Math.min(1,_prev+ratio);
 if(_target<=_prev)return;
 b._rollbackRatio=_target;
 /* 累计目标-已回：分多次退不逐次 floor/四舍五入丢分丢钱 */
 function cumMoney(total,key){
  var tgt=Math.round((total||0)*_target*100)/100;
  var delta=Math.round((tgt-(b[key]||0))*100)/100;
  b[key]=tgt;return delta}
 function cumInt(total,key){
  var tgt=_target>=1?(total||0):Math.floor((total||0)*_target);
  var delta=tgt-(b[key]||0);b[key]=tgt;return delta}
 if(m){
  var balBack=cumMoney(b.balUsed||0,"_rbBal");
  if(balBack>0){
   var giftTgt=Math.min(Math.round((b.balUsed||0)*_target*100)/100,
    Math.round((b.giftUsed||0)*_target*100)/100);
   var giftBack=Math.round((giftTgt-(b._rbGift||0))*100)/100;
   b._rbGift=giftTgt;
   m.balance=Math.round(((m.balance||0)+balBack)*100)/100;
   m.giftBalance=Math.min(m.balance,
    Math.round(((m.giftBalance||0)+Math.max(0,giftBack))*100)/100);
   memberLedger(m,"退款退余额",balBack,0,(label||"退款")+" · "+b.id
    +(giftBack>0?"（赠送退 "+giftBack+"、本金退 "
      +Math.round((balBack-giftBack)*100)/100+"）":""))}
  var ptsUsedBack=cumInt(b.pointsUsed||0,"_rbPtsUsed");
  if(ptsUsedBack>0){m.points=(m.points||0)+ptsUsedBack;
   memberLedger(m,"退款退积分",0,ptsUsedBack,(label||"退款")+" · "+b.id)}
  var ptsEarnBack=cumInt(b.pointsEarned||0,"_rbPtsEarn");
  var spentBack=cumMoney(b.consumeAmt!=null?b.consumeAmt:(b.payable||0),"_rbSpent");
  /* 并台双会员: 积分/累计按 memberPointsAlloc 各自累计比例回滚,
     不全扣主会员(退1/3应甲90->60乙45->30, 不是甲45乙45) */
  var _alloc=(b.memberPointsAlloc||[]).filter(function(a){
   return a&&memberById(a.memberId)});
  if(_alloc.length>1){
   var _ptsDone=0,_spentDone=0;
   _alloc.forEach(function(a,ai){
    var am=memberById(a.memberId),isLast=ai===_alloc.length-1;
    var aPtsTgt=_target>=1?(a.points||0):Math.floor((a.points||0)*_target);
    var aPts=isLast?Math.max(0,ptsEarnBack-_ptsDone)
     :Math.max(0,aPtsTgt-(a._rbPts||0));
    a._rbPts=(a._rbPts||0)+aPts;_ptsDone+=aPts;
    var aSpTgt=Math.round((a.consumeAmt||0)*_target*100)/100;
    var aSp=isLast?Math.round((spentBack-_spentDone)*100)/100
     :Math.max(0,Math.round((aSpTgt-(a._rbSpent||0))*100)/100);
    a._rbSpent=Math.round(((a._rbSpent||0)+aSp)*100)/100;
    _spentDone=Math.round((_spentDone+aSp)*100)/100;
    if(aPts>0){var _hv=am.points||0,_tk=Math.min(_hv,aPts);
     am.points=_hv-_tk;
     if(aPts>_tk)am.pointsDebt=(am.pointsDebt||0)+(aPts-_tk);
     memberLedger(am,"退款扣积分",0,-aPts,(label||"退款")+" · "+b.id
      +" 并台归属回滚")}
    if(aSp>0)am.totalSpent=Math.max(0,
     Math.round(((am.totalSpent||0)-aSp)*100)/100)});
  }else{
   if(ptsEarnBack>0){
    var _have=m.points||0,_take=Math.min(_have,ptsEarnBack);
    m.points=_have-_take;
    if(ptsEarnBack>_take)m.pointsDebt=(m.pointsDebt||0)+(ptsEarnBack-_take);
    memberLedger(m,"退款扣积分",0,-ptsEarnBack,(label||"退款")+" · "+b.id
     +(ptsEarnBack>_take?"（积分已花掉，欠分 "+(ptsEarnBack-_take)+" 记账）":""))}
   if(spentBack>0)m.totalSpent=Math.max(0,
    Math.round(((m.totalSpent||0)-spentBack)*100)/100)}
  if(_target>=1&&(b.balUsed||0)>0&&m.balanceUsedOnce){
   var _other=(S.bills||[]).some(function(x){
    return x.id!==b.id&&!x.voided&&(x.balUsed||0)>0
     &&memberOwnsBill(m,x)});
   if(!_other)m.balanceUsedOnce=false}}
 /* 结账赠送回收：券整单退才收（已用记账），积分/余额/成长按累计比例 */
 (b.grants||[]).forEach(function(g){
  var gm=memberById(g.memberId)||m;if(!gm)return;
  if(g.kind==="coupon"){
   if(_target<1||g._rb)return;g._rb=1;
   var c=(gm.coupons||[]).filter(function(x){return x.id===g.couponId})[0];
   if(c&&!c.used){
    gm.coupons=gm.coupons.filter(function(x){return x.id!==g.couponId});
    if(gm.coupon&&gm.coupon.id===g.couponId)gm.coupon=gm.coupons[0]||null;
    memberLedger(gm,"赠券回收",0,0,g.name+" · "+b.id+" 退单回收未用赠券")}
   else if(c&&c.used){
    memberLedger(gm,"赠券已用",0,0,g.name+" · "+b.id+" 赠券已使用无法回收，记账")}
   return}
  var total=g.amount||0;
  var tgt=_target>=1?total:(g.kind==="points"||g.kind==="growth"
   ||g.kind==="stamps"||g.kind==="lottery"
   ?Math.floor(total*_target):Math.round(total*_target*100)/100);
  var delta=Math.round((tgt-(g._rb||0))*100)/100;
  if(delta<=0)return;g._rb=tgt;
  if(g.kind==="points"){
   var have=gm.points||0,take=Math.min(have,delta);
   gm.points=have-take;
   if(delta>take)gm.pointsDebt=(gm.pointsDebt||0)+(delta-take);
   memberLedger(gm,"赠积分回收",0,-delta,(g.name||"")+" · "+b.id)}
  else if(g.kind==="balance"){
   var btake=Math.min(gm.balance||0,delta);
   gm.balance=Math.round(((gm.balance||0)-btake)*100)/100;
   gm.giftBalance=Math.max(0,Math.min(gm.balance,
    Math.round(((gm.giftBalance||0)-btake)*100)/100));
   memberLedger(gm,"赠余额回收",-delta,0,(g.name||"")+" · "+b.id
    +(delta>btake?"（余额已花掉，少回收 "+Math.round((delta-btake)*100)/100+" 记账）":""))}
  else if(g.kind==="growth"){
   gm.growth=Math.max(0,(gm.growth||0)-delta);
   memberLedger(gm,"赠成长值回收",0,0,(g.name||"")+" -"+delta+" · "+b.id)}
  else if(g.kind==="stamps"){
   if(gm.stamps&&gm.stamps[g.promoId]>0)gm.stamps[g.promoId]--;
   memberLedger(gm,"集点回收",0,0,(g.name||"")+" · "+b.id)}
  else if(g.kind==="lottery"){
   gm.lotteryChances=Math.max(0,(gm.lotteryChances||0)-delta);
   memberLedger(gm,"抽奖机会回收",0,0,(g.name||"")+" · "+b.id)}});
 promoStatsRollback(b,_target,m);
 /* 等级按累计消费重算可降（保级期内不降） */
 if(m&&typeof memberLevelsSorted==="function"){
  var lv=memberLevelsSorted(),best=lv[0];
  lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
  var cur=levelOf(m);
  if(best&&cur&&best.threshold<cur.threshold
   &&!(m.keepLevelUntil&&localToday()<=m.keepLevelUntil)){
   m.level=best.name;m.levelSince=today();
   memberLedger(m,"等级降级",0,0,cur.name+" → "+best.name
    +"（退单后累计消费 "+money(m.totalSpent||0)+"）");
   log("会员降级",m.name+" "+cur.name+" → "+best.name+"（退单回滚）")}}}
function coMemberCoupons(){var m=memberById(co&&co.memberId);if(!m)return[];
 var _seenV={},vals=$$(".co-member-coupon-check").filter(function(x){return x.checked})
  .map(function(x){return x.value}).filter(function(v){if(_seenV[v])return false;_seenV[v]=1;return true});
 var sel=$("#co-member-coupon");
 if(!vals.length&&sel&&sel.value)vals=[sel.value];
 return vals.map(function(v){
  if(v.indexOf("card:")===0){
   var card=(m.cards||[]).filter(function(x){
    return x.id===v.slice(5)&&memCardUsable(x)})[0];
   return card?{id:v,cardId:card.id,name:card.name,card:card,
    amount:card.amount||0,discount:card.discount||0,
    threshold:card.threshold||0,isCard:true}:null}
  return (m.coupons||[]).filter(function(c){
   return c.id===v&&!c.used&&couponTplOn(c)})[0]||null}).filter(Boolean)}
function coMemberCoupon(){return coMemberCoupons()[0]||null}
function coCouponHtml(){var m=memberById(co&&co.memberId);
 if(!m)return '<span class="muted">暂无优惠券</span>';
 var _seenC={},list=(m.coupons||[]).filter(function(c){if(c.used||!couponTplOn(c))return false;
   var _k=c.id||"";if(_k&&_seenC[_k])return false;if(_k)_seenC[_k]=1;return true});
 var _seenCard={},cards=(m.cards||[]).filter(function(card){if(!memCardUsable(card))return false;
   var _k=card.id||"";if(_k&&_seenCard[_k])return false;if(_k)_seenCard[_k]=1;return true});
 if(!list.length&&!cards.length)
  return '<span class="muted">'+esc(m.name)+' 暂无可用优惠券/权益卡</span>';
 var _bestId="",_bestAmt=0;
 if(!S.mktExtra||S.mktExtra.bestCoupon!==false){
  var _bi=coItems(),_bs=orderTotal(_bi);
  list.forEach(function(c){var _ck=couponCheck(c,_bi,_bs,co.ctx,0);
   if(_ck.ok&&_ck.amt>_bestAmt){_bestAmt=_ck.amt;_bestId=c.id}})}
 return '<div class="muted" style="margin-bottom:6px">会员优惠券/权益卡（可多选，同时核销）</div>'
  +cards.map(function(card){return '<label class="row" style="padding:6px 0">'
   +'<input type="checkbox" class="co-member-coupon-check" value="card:'+card.id+'" style="width:22px;height:22px">'
   +'<span class="grow">'+esc(card.kind||"权益卡")+" · "+esc(card.name)+"（"
   +(card.discount>0&&card.discount<10?card.discount+"折"
     :"满"+(card.threshold||0)+"减"+(card.amount||0))
   +"，剩"+(card.usesLeft==null?"不限":card.usesLeft)+"次）</span></label>"}).join("")
  +list.map(function(c){var _it=coItems(),_ck=couponCheck(c,_it,orderTotal(_it),co.ctx,0);
   return '<label class="row" style="padding:6px 0">'
   +'<input type="checkbox" class="co-member-coupon-check" value="'+c.id+'"'
   +(c.id===_bestId?" checked":"")+' style="width:22px;height:22px">'
   +'<span class="grow">'+esc(c.type||"优惠券")+" · "+esc(c.name)
   +"（"+(c.type==="折扣券"&&c.discountRate?c.discountRate+"折"
     :c.threshold?"满"+c.threshold+"减"+c.amount:"减"+c.amount)
   +(c.expireAt?"，"+c.expireAt+"到期":"")
   +(_ck.ok?"":"，"+_ck.reason)+"）</span></label>"}).join("")}
function coCashDue(c){return c.comboOn?c.comboPays.filter(function(x){return x.method==="现金"})
   .reduce(function(a,x){return a+x.amount},0)
  :(co.method==="现金"?c.payable:0)}
function coReceivedExact(c){var cd=coCashDue(c);if(cd>0||c.comboOn)return cd;
 if(co.method==="免单"||isCreditMethod(co.method))return 0;return c.payable}
function coRecalc(){if(!co)return;coSyncOrderChange();coSyncSplitClaimMode();var c=coCalc();
 var p=$("#co-payable");if(p)p.textContent=money(c.payable);
 /* 实收默认=刚好(现金=现金应收/组合=现金部分/非现金=应收/挂账免单=0),不再显示0误导;
    手填后保持手填值,优惠改应收只改找零;切支付方式重置为刚好 */
 var _recEl2=$("#co-received");
 if(co._receivedMethod!==co.method){co._receivedMethod=co.method;co._receivedManual=false}
 if(_recEl2&&!co._receivedManual)_recEl2.value=coReceivedExact(c).toFixed(2);
 var rec=parseFloat((_recEl2||{}).value)||0,_cd=coCashDue(c);
 var ch=$("#co-change");if(ch)ch.textContent=money(_cd>0?Math.max(0,rec-_cd):0);
 var det=$("#co-detail");
 if(det){
  var feeRows=[],offRows=[],payRows=[];
  if(c.serviceFee)feeRows.push(["服务费 "+c.servicePct+"%",c.serviceFee]);
  if(c.taxFee)feeRows.push(["税费 "+c.taxPct+"%",c.taxFee]);
  if(c.tablewareFee)feeRows.push(["餐具费",c.tablewareFee]);
  if(c.packFee)feeRows.push(["打包费",c.packFee]);
  if(c.deliveryFee)feeRows.push(["配送费",c.deliveryFee]);
  if(c.tipFee)feeRows.push(["小费",c.tipFee]);
  if(c.otherFee)feeRows.push(["其他费用",c.otherFee]);
  if(c.roomFee)feeRows.push(["包间费",c.roomFee]);
  if(c.minTopup)feeRows.push(["低消补差（低消"+money(c.tableMin)+"）",c.minTopup]);
  if(c.memberSave)offRows.push(["会员价省",-c.memberSave]);
  if(c.disc<100&&c.discOff)offRows.push(["整单折扣 "+(c.disc/10)+"折",-c.discOff]);
  if(c.discAmt)offRows.push(["折扣金额",-c.discAmt]);
  if(c.coupon)offRows.push(["券抵扣",-c.coupon]);
  if(c.promoOff)offRows.push(["活动抵扣",-c.promoOff]);
  if(c.memberPromoAmt)offRows.push(["会员活动「"+c.memberPromoName+"」",-c.memberPromoAmt]);
  if(c.pointsAmt)offRows.push(["积分抵扣 "+c.pointsUsed+"分",-c.pointsAmt]);
  if(c.prepaid)payRows.push(["预付抵扣",-c.prepaid]);
  if(c.depositUsed)payRows.push(["押金抵扣",-c.depositUsed]);
  if(c.balUsed)payRows.push(["会员余额抵扣",-c.balUsed]);
  if(c.roundOff)payRows.push(["抹零",-c.roundOff]);
  var feeTotal=Math.round(feeRows.reduce(function(a,r){return a+r[1]},0)*100)/100;
  var offTotal=Math.round(offRows.reduce(function(a,r){return a-r[1]},0)*100)/100;
  var rows=[["菜品合计",c.sub]].concat(feeRows);
  if(feeRows.length>1)rows.push(["费用合计",feeTotal,"sub"]);
  rows=rows.concat(offRows);
  if(offRows.length)rows.push(["优惠合计",-offTotal,"sub"]);
  rows=rows.concat(payRows);
  var _sum=rows.filter(function(r){return r[2]!=="sub"}).reduce(function(a,r){return a+r[1]},0);
  if(co.method==="免单"&&_sum>0.004)rows.push(["免单",-Math.round(_sum*100)/100]);
  det.innerHTML='<div style="font-weight:800;margin-bottom:4px">账单明细</div>'
   +rows.map(function(r){
   return '<div class="row"'+(r[2]==="sub"?' style="font-weight:800"':"")+'><span>'+esc(r[0])+'</span><span class="grow"></span><span>'
    +(r[1]<0?"-":"")+money(Math.abs(r[1]))+"</span></div>"}).join("")
   +'<div class="row" style="border-top:1px solid var(--line);margin-top:6px;padding-top:8px"><b style="font-size:18px">应收</b><span class="grow"></span><b class="money" id="co-payable" style="font-size:30px">'+money(c.payable)+"</b></div>"
   +(c.depositRemain?'<div class="row muted"><span>押金留桌（分单剩余）</span><span class="grow"></span><span>'+money(c.depositRemain)+"</span></div>":"")
   +(c.depositRefund?'<div class="row muted"><span>应退押金</span><span class="grow"></span><span>'+money(c.depositRefund)+"</span></div>":"")
   +(c.prepaidError?'<div style="margin-top:8px;padding:8px 10px;border:1px solid #e5b4b0;background:#fdf0ef;color:#b42318;border-radius:8px;font-weight:700">'+esc(c.prepaidError)+"</div>":"")
   +(c.memberCouponReason?'<div id="co-stack-note" style="margin-top:8px;padding:8px 10px;border:1px solid #e5b4b0;background:#fdf0ef;color:#b42318;border-radius:8px;font-weight:700">'+esc(c.memberCouponReason)+"</div>":"")}
 var aaNote=$("#co-aa-note");
 if(aaNote)aaNote.textContent=c.aaN>1?(c.aaRemN>0
   ?("前"+c.aaRemN+"人每人 "+money(c.aaEach)+"，其余每人 "+money(c.aaRest)
     )
   :("每人 "+money(c.aaEach))):"";
 var comboNote=$("#co-combo-note");
 if(comboNote)comboNote.textContent=c.comboOn
  ?("组合合计 "+money(c.comboSum)+" / 应收 "+money(c.payable)
    +(Math.abs(c.comboSum-c.payable)<0.01?" ✓ 对上了":"，还差 "+money(c.payable-c.comboSum))):"";
 var note=$("#co-level-note"),m=memberById(co.memberId);
 if(note){if(!m)note.textContent="";
  else{var lv=levelOf(m),dbl=doublePointsPromo(m);
   var dblRate=mpPointsRate(dbl);
   var pts=Math.floor(c.payable*lv.pointsRate*dblRate)
   +(dbl&&dbl.giftPoints>0?dbl.giftPoints:0);
   note.innerHTML="<b>"+esc(m.level)+"会员</b> · 等级折扣 "+(lv.discount/10)+"折"
    +(c.memberSave?" · 会员价省 "+money(c.memberSave):"")
    +(c.memberCouponAmt?" · 优惠券抵 "+money(c.memberCouponAmt):"")
    +(c.promoOff?" · 活动「"+esc(c.promoName)+"」抵 "+money(c.promoOff):"")
    +(c.memberPromoAmt?" · 会员活动「"+esc(c.memberPromoName)+"」抵 "+money(c.memberPromoAmt):"")
    +(birthdayPromoNote(m)?" · "+esc(birthdayPromoNote(m)):"")
    +" · 积分 <b>"+pts+"</b>（"+lv.pointsRate+"倍"+(dbl?"，活动"+dblRate+"倍":"")+"）"
    +" · 余额 "+money(m.balance)+" · 积分余额 "+(m.points||0)
    +(m.cardStatus&&m.cardStatus!=="正常"?' · <span style="color:#c93b32">会员卡'+esc(m.cardStatus)+"</span>":"")}}}
function stockShortages(items){
 ensureStockCfg();
 var need={};
 (items||[]).forEach(function(it){
  if(it.status==="returned")return;
  var dish=dishById(it.dishId)
   ||S.dishes.filter(function(d){return d.name===it.name})[0];
  if(!dish)return;
  var card=costCardOf(dish);if(!card.has)return;
  var servings=it.qty*(it.weight?it.weight:1);
  card.items.forEach(function(x){
   if(!x.bound||!x.inv)return;
   var dq=Math.round(ccEffQty(x)*servings*1000)/1000;
   if(dq<=0)return;
   if(!need[x.inv.id])need[x.inv.id]={inv:x.inv,qty:0};
   need[x.inv.id].qty=r3(need[x.inv.id].qty+dq)})});
 return Object.keys(need).map(function(k){return need[k]})
  .filter(function(n){return n.qty>invAvailQty(n.inv)+0.0001})}
function finishCheckoutNow(){
 if(!co||co._done){return}
 /* 多机同桌重复结账防重: 本机已有同 checkoutKey 未作废账单(另一台已结并同步到)直接拦 */
 if(co.checkoutKey&&!co.splitOn&&(S.bills||[]).some(function(b){
   return b&&!b.voided&&!b.split&&b.checkoutKey===co.checkoutKey})){
  co._done=true;closeModal();render();
  toast("这桌已经结过账了（另一台终端已结），不要重复结账");return}
 if(co._lockConflict&&!co.splitOn){
  toast("这桌正在另一台终端结账，已拦下防重复记账。确认对方没结再重开结账");return}
 if(co.splitOn){coSyncSplitClaimMode();var _sg=coSplitGate();
  if(_sg){toast(_sg);coClaimSplitItems();return}}
 if(co.splitOn){
  co.splitKeys=splitItemKeysOf(co.splitKeys||[]);
  var _splitDup=(S.bills||[]).filter(function(b){
   if(!b||b.voided||!b.split)return false;
   var bKeys=Array.isArray(b.splitItemKeys)&&b.splitItemKeys.length
    ?b.splitItemKeys:splitItemKeysOf(b.items||[]);
   if(!splitKeysOverlap(bKeys,co.splitKeys))return false;
   /* 同桌同开台或同菜key即同菜: key全局唯一, 重叠必是重复分单 */
   return true})[0];
  if(_splitDup){
   toast("所选菜已分单结过账（账单 "+_splitDup.id
    +"），同菜不能重复分单结账，刷新核对桌台");return}}
 if(co._memberLockConflict){var _mc0=coCalc();
  if((_mc0.balUsed||0)>0||(_mc0.pointsUsed||0)>0||(_mc0.memberCouponAmt||0)>0){
   toast("这位会员正在另一台终端结账用余额/积分/券，已拦下防重复抵扣。等对方结完再结，或取消余额抵扣改其他支付");return}}
 clockGuardCheck(); /* T749 结账前刷新单调营业日, 调表回溯在此拦下归属 */
 if(isDayLocked(today())){toast("今日已日结锁定，不能再结账，先在日结里解锁");return}
 coSyncOrderChange(); /* 全结：结账中加的菜一并结，不锁单 */
 if(co.ctx==="table"){var _bt2=coTable();
  if(!_bt2||_bt2.order!==co.order){
   toast("桌台订单已变化，关掉结账重新打开，避免串桌结账");return}}
 if(co.ctx==="fast"&&S.fastCart!==co.order){
  toast("快餐购物车已变化，关掉结账重新打开核对");return}
 if(co.ctx==="hold"&&co.holdId&&!(S.holds||[]).some(function(h){
   return h.id===co.holdId&&h.items===co.order})){
  toast("挂单已变化，关掉结账重新打开核对");return}
 if(co._payVerified){var _pc=coCalc();
  if(Math.round(_pc.payable*100)!==co._payVerified.amountFen
   ||co.method!==co._payVerified.methodName||_pc.comboOn){
   toast("真支付已收 "+money(co._payVerified.amount)+"，当前应收 "+money(_pc.payable)
    +" 不一致，已停止落账。不要改金额重复收款，先原路退款或联系服务商核对交易号 "
    +(co._payVerified.tradeNo||co._payVerified.outTradeNo));return}}
 ensureStockCfg();
 if(S.stockRules.autoDeduct&&!S.stockRules.allowNegative){
  var _short=stockShortages(coItems());
  if(_short.length){
   toast("库存不够，结账先停一下："+_short.map(function(n){
     return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit
      +"、这单要 "+n.qty+n.inv.unit}).join("；")
    +"。补入库再结，或去库存设置开「允许负库存」");
   return}}
 var _coMem=memberById(co&&co.memberId);
 if(_coMem&&_coMem.blacklist&&(S.memberRules||{}).blacklistBlock!==false){
  toast(_coMem.name+" 在黑名单里，不能结账，先在会员模块处理");return}
 if(_coMem&&_coMem.cardStatus==="注销"){
  toast(_coMem.name+" 会员卡已注销，不能用会员权益结账");return}
 if(_coMem&&(_coMem.cardStatus==="挂失"||_coMem.cardStatus==="冻结")){
  toast(_coMem.name+" 会员卡已"+_coMem.cardStatus+"，不能用会员权益结账，先解除挂失/解冻");return}
 var c=coCalc(),ccfg=ensureCheckoutCfg();
 if(c.prepaidError){toast(c.prepaidError);return}
 if(c.prepaid>0){var _ppFin=prepaidValidate(
   prepaidAcctById(c.prepaidAcctId),c.prepaid,co.memberId||"");
  if(!_ppFin.ok){toast(_ppFin.error);return}}
 if((($("#co-invoice-on")||{}).checked)){
  var _invTitle=(($("#co-invoice-title")||{}).value||"").trim()||"个人";
  var _invTax=(($("#co-invoice-tax")||{}).value||"").trim().toUpperCase();
  if(_invTitle!=="个人"&&!/^[0-9A-Z]{15,20}$/.test(_invTax)){
   toast("单位开票要填15-20位税号");return}}
 if(!c.items.filter(function(i){return i.status!=="returned"}).length){toast("订单为空，不能结账");return}
 if(co.splitOn&&!c.items.length){toast("分单结账先勾选要结的菜");return}
 if((co.method==="签单"||co.method==="挂账")&&ccfg.creditNeedName
  &&!($("#co-sign").value||"").trim()){toast(co.method+"要填签单/挂账人/单位");return}
 if((co.method==="签单"||co.method==="挂账"||c.comboPays.some(function(x){
    return x.method==="签单"||x.method==="挂账"}))&&(ccfg.creditLimit||0)>0){
  var _sign=(($("#co-sign")||{}).value||"").trim();
  creditNormalizeBills();
  var _owed=(S.bills||[]).filter(function(b){return !b.voided&&b.sign===_sign})
   .reduce(function(a,b){return a+creditOwedOf(b)},0);
  var _add=c.comboOn?c.comboPays.filter(function(x){
    return x.method==="签单"||x.method==="挂账"})
    .reduce(function(a,x){return a+x.amount},0):c.payable;
  if(_owed+_add>ccfg.creditLimit){
   toast("挂账超信用额度："+_sign+" 已欠 "+money(_owed)+"，本次 "+money(_add)
    +"，额度 "+money(ccfg.creditLimit)+"。先结清旧账再挂");return}}
 if(co.method==="免单"&&typeof permCan==="function"&&!permCan("op_freeBill")){
  toast("当前职务没有免单权限，请店长在人员角色里勾选");return}
 {var _memDisc2=(co.memberId&&memberById(co.memberId))?levelOf(memberById(co.memberId)).discount:0;
  var _manualDisc=(_memDisc2&&c.disc>=_memDisc2)?100:c.disc;
  var _hasManualDisc=_manualDisc<100||(c.discAmt||0)>0
   ||((c.coupon||0)>0&&!(c.memberCouponUsed&&c.memberCouponUsed.length));
  if(_hasManualDisc&&typeof permCan==="function"&&!permCan("op_discount")
   &&!mgrCodeOk(mgrCodeFromInputs())){
   toast("当前职务「"+currentRoleName()+"」没有整单折扣权限，请店长输授权码或在人员角色里勾选折扣");return}
  if((c.roundOff||0)>0&&typeof permCan==="function"&&!permCan("op_round")
   &&!mgrCodeOk(mgrCodeFromInputs())){
   toast("当前职务「"+currentRoleName()+"」没有抹零权限，请店长输授权码或在人员角色里勾选抹零");return}
  if(co.method==="免单"){var _fMsg=limitCheck("freeAmt",c.payable,"免单");
   if(_fMsg){toast(_fMsg+"，请店长输授权码");return}}
  var _giftTot=orderGiftTotal(c.items);
  if(_giftTot>0){var _gcMsg=limitCheck("giftAmt",_giftTot,"赠菜");
   if(_gcMsg){toast(_gcMsg+"，请店长输授权码");return}}}
 if(co.method==="免单"&&ccfg.freeNeedReason
  &&!((($("#co-free-reason")||{}).value)||"").trim()){toast("免单要填免单原因");return}
 if(ccfg.minDiscount&&c.disc<ccfg.minDiscount&&ccfg.managerCode){
  var mgr=((($("#co-manager-code")||{}).value)||"").trim();
  if(mgr!==ccfg.managerCode){toast("折扣低于最低 "+(ccfg.minDiscount/10)+"折，要店长授权码");return}}
 {var _memDisc=(co.memberId&&memberById(co.memberId))?levelOf(memberById(co.memberId)).discount:0;
  var _discTotal=Math.round((Math.max(0,c.sub-c.memberSave)*(100-c.disc)/100+(c.discAmt||0)+(c.coupon||0)+(c.prepaid||0))*100)/100;
  var _limMsg=discRoundCheck(c.disc,_discTotal,c.roundOff||0,_memDisc);
  if(_limMsg){toast(_limMsg);return}}
 if(c.comboOn&&c.comboPays.some(function(x){
   return ["免单","团购验券","抖音团购","美团团购","会员余额","储值卡","代金券"]
    .indexOf(x.method)>=0})){
  toast("组合支付不能放免单/团购验券/会员余额：免单走整单免单，团购先验券抵扣，会员余额勾余额抵扣");return}
 if(c.comboOn&&c.comboPays.some(function(x){
   return payNamesOn().indexOf(x.method)<0})){
  toast("组合支付里有已关闭的支付方式，换一种再确认");return}
 {var _manualCoupon=Math.round(((c.coupon||0)-(c.memberCouponAmt||0))*100)/100;
  if(_manualCoupon>0.001){
   var _pc2=co._pendingCoupon;
   if(!_pc2||!_pc2.code){
    toast("券/团购抵扣要先扫码或输券码验券，不能手填金额直接抵");return}
   if(_manualCoupon>(_pc2.amount||0)+0.01){
    toast("抵扣金额超过验券金额 "+money(_pc2.amount||0)+"，不能改大，重新验券");return}
   if(_pc2.memberCoupon&&(c.memberCouponUsed||[]).some(function(u){
     return u.id===_pc2.memberCoupon.id})){
    toast("这张会员券已在会员券抵扣里用了，不能再抵一次");return}}}
 if(c.comboOn&&c.comboPays.some(function(x){
   return x.method==="签单"||x.method==="挂账"})
  &&ccfg.creditNeedName&&!(($("#co-sign")||{}).value||"").trim()){
  toast("组合支付含签单/挂账，要填签单/挂账人/单位");return}
 if(c.comboOn&&Math.abs(c.comboSum-c.payable)>=0.01){
  toast("组合支付合计 "+money(c.comboSum)+" 不等于应收 "+money(c.payable)+"，改对再确认");return}
 var _recEl=$("#co-received");
 if(_recEl&&_recEl.dataset&&_recEl.dataset.numInvalid){
  toast("实收金额不对，先改对再确认");return}
 var received=parseFloat((_recEl||{}).value)||0;
 if(!isFinite(received)||received<0||received>10000000){
  toast("实收金额不对");return}
 received=Math.round(received*100)/100;
 var cashDue=coCashDue(c);
 if(_recEl&&cashDue>0&&received<cashDue){
  if(received>0){toast("现金实收不够现金应收 "+money(cashDue)+"，先收够再确认");return}
  if(ccfg.cashRequireReceived){
   toast("现金应收 "+money(cashDue)+"，实收还没填，先填实收金额再确认");return}
  received=cashDue}
 if(cashDue<=0)received=coReceivedExact(c);
 var printOn=($("#co-print-on")||{}).checked!==false;
 var printCopies=Math.min(9,Math.max(1,parseInt(($("#co-print-copies")||{}).value,10)||1));
 var drawerOn=($("#co-drawer-on")||{}).checked!==false;
 var splitRemaining=co.splitOn?co.order.filter(function(i){
  return co.splitKeys.indexOf(i.key)<0&&i.status!=="returned"}):[];
 var tbl0=coTable();
 var _openHM=/T/.test(String(co.openedAt||""))?String(co.openedAt).slice(11,16):String(co.openedAt||nowT()).slice(0,5);var mkBill=marketForTable(tbl0,_openHM||nowT());
 var bill={id:newBillId(),_u:Date.now(),ts:Date.now(),tz:clockGuardTz(),
  tzOffset:-new Date().getTimezoneOffset(),
  date:(localToday()>today()?localToday():today()),bizDate:today(),time:nowT(),label:co.label,ctx:co.ctx,
  tableId:tbl0?tbl0.id:"",tableArea:tbl0?(tbl0.area||""):"",
  checkoutKey:co.splitOn?splitCheckoutKey(
    co.checkoutKey||((co.ctx||"")+"|"+(co.tableId||co.holdId||co.label||"")
     +"|"+(co.openedAt||"")),c.items):(co.checkoutKey||""),
  splitItemKeys:co.splitOn?splitItemKeysOf(c.items):[],
  marketId:mkBill?mkBill.id:"",marketName:mkBill?mkBill.name:"其他时段",
  items:JSON.parse(JSON.stringify(c.items)),subtotal:c.sub,discount:c.disc,coupon:c.coupon,
  discAmt:c.discAmt||0,memberSave:c.memberSave||0,
  promoName:c.promoName||"",promoOff:c.promoOff||0,
  promoId:c.promoId||"",promoList:(c.promoList||[]).map(function(x){
   return{id:x.id,off:x.off}}),
  memberPromoName:c.memberPromoName||"",memberPromoOff:c.memberPromoAmt||0,
  memberPromoId:c.memberPromoId||"",
  roomFee:c.roomFee||0,minTopup:c.minTopup||0,tableMin:c.tableMin||0,
  tableType:c.tableType||"",
  deposit:co.deposit||0,depositRemain:c.depositRemain||0,
  memberOwners:tbl0?tableMemberOwners(tbl0):[],
  balUsed:c.balUsed,giftUsed:c.giftUsed||0,serviceFee:c.serviceFee||0,
  taxFee:c.taxFee||0,tablewareFee:c.tablewareFee||0,packFee:c.packFee||0,
  deliveryFee:c.deliveryFee||0,tipFee:c.tipFee||0,otherFee:c.otherFee||0,
  pointsUsed:c.pointsUsed||0,pointsAmt:c.pointsAmt||0,prepaid:c.prepaid||0,
  prepaidAcctId:c.prepaidAcctId||"",
  prepaidAcctName:c.prepaidAcctId&&prepaidAcctById(c.prepaidAcctId)
   ?prepaidAcctById(c.prepaidAcctId).name:"",
  depositMethod:(tbl0&&tbl0.depositMethod)||"现金",
  depositTradeNo:(tbl0&&tbl0.depositTradeNo)||"",
  roundOff:c.roundOff||0,payable:c.payable,payableTotal:Math.round((c.payable+(c.depositUsed||0)+(c.balUsed||0))*100)/100,
  creditAmt:Math.round((c.comboOn?c.comboPays.filter(function(x){
     return isCreditMethod(x.method)}).reduce(function(a,x){return a+(x.amount||0)},0)
    :(isCreditMethod(co.method)?c.payable:0))*100)/100,
  creditPaid:0,creditSettled:false,_depInPaid:1,_balInPaid:1,
  /* paid=实收/营业额口径: 含押金抵扣+会员余额消费(充值不计、消费计),
     不含挂账应收; 现金口径在交班 pays 里把余额部分剔出单列 */
  paid:Math.round((c.payable+(c.depositUsed||0)+(c.balUsed||0)
   -(c.comboOn?c.comboPays.filter(function(x){
     return isCreditMethod(x.method)}).reduce(function(a,x){return a+(x.amount||0)},0)
    :(isCreditMethod(co.method)?c.payable:0)))*100)/100,
  method:c.comboOn?"组合支付":((c.balUsed||0)>0&&!(c.payable>0.005)
   &&!isCreditMethod(co.method)?"会员余额":co.method),comboPays:c.comboPays||[],
  received:received,change:cashDue>0?Math.max(0,Math.round((received-cashDue)*100)/100):0,depositUsed:c.depositUsed||0,depositRefund:c.depositRefund||0,
  aaN:c.aaN||1,aaEach:c.aaEach||c.payable,aaRest:c.aaRest||c.aaEach||c.payable,aaRemN:c.aaRemN||0,split:!!co.splitOn,
  people:co.people||0,waiter:co.waiter||"",openedAt:co.openedAt||"",cashier:loginPersonName()||"",
  shift:currentShiftLabel(),shiftNo:shiftNoToday(),
  seqNo:newBillSeqNo(),
  freeReason:(($("#co-free-reason")||{}).value||"").trim(),
  note:(($("#co-note")||{}).value||"").trim(),
  invoice:{on:!!($("#co-invoice-on")||{}).checked,
   title:(($("#co-invoice-title")||{}).value||"").trim()||"个人",
   taxNo:(($("#co-invoice-tax")||{}).value||"").trim(),
   email:(($("#co-invoice-email")||{}).value||"").trim()},
  sign:($("#co-sign").value||"").trim(),
  payTradeNo:co._payVerified?co._payVerified.tradeNo:"",
  payOutTradeNo:co._payVerified?co._payVerified.outTradeNo:"",
  payChannel:co._payVerified?"真支付":"线下",
  memberCouponId:(c.memberCouponUsed&&c.memberCouponUsed[0])?c.memberCouponUsed[0].id:"",memberCouponIds:c.memberCouponUsed||[],
  memberCouponAmt:c.memberCouponAmt||0,storeId:S.currentStoreId||"",
  memberCouponUsedStoreId:c.memberCouponAmt?(S.currentStoreId||""):"",
  memberId:co.memberId||"",stockDeducted:!!(S.stockRules&&S.stockRules.autoDeduct),
  memberPhone:memberById(co.memberId)?memberById(co.memberId).phone:"",
  memberName:memberById(co.memberId)?memberById(co.memberId).name:"",
  memberCardNo:memberById(co.memberId)?(memberById(co.memberId).cardNo||""):"",
  reverseCount:(tbl0&&tbl0._reverseCount)||(co.ctx==="fast"?(S._fastReverseCount||0):0)||0,
  voided:false};
 if(tbl0)tbl0._reverseCount=0;if(co.ctx==="fast")S._fastReverseCount=0;
 co._done=true;
 S.bills.unshift(bill);
 if(bill.prepaid>0&&bill.prepaidAcctId){
  var _ppUse=prepaidAcctById(bill.prepaidAcctId);
  if(_ppUse){_ppUse.balance=Math.round(
    Math.max(0,(+_ppUse.balance||0)-bill.prepaid)*100)/100;
   prepaidLedgerAdd("预付核销",_ppUse,bill.prepaid,
    _ppUse.method||"",_ppUse.tradeNo||"","已核销",bill.id,
    "结账抵扣 "+bill.label)}}
 if(bill.depositUsed>0)
  depositLedgerAdd("押金抵扣",bill.depositUsed,bill.depositMethod,
   bill.depositTradeNo,"已抵扣",
   {billId:bill.id,tableId:bill.tableId,name:bill.memberName||"",
    table:bill.label},"结账押金抵扣");
 if(bill.depositRefund>0)
  depositLedgerAdd("退押金",bill.depositRefund,bill.depositMethod,
   bill.depositTradeNo,"已退",
   {billId:bill.id,tableId:bill.tableId,name:bill.memberName||"",
    table:bill.label},"结账退剩余押金");
 billF={from:today(),to:today(),table:"",pay:"全部",shift:"全部班次"};billLimit=50;
 if(bill.invoice&&bill.invoice.on)invoiceIssue(bill,{});
 if(co._payVerified)payRecordUpdate(co._payVerified.outTradeNo,
  {status:"已支付已记账",billId:bill.id});
 if(co._pendingCoupon){var _pc=co._pendingCoupon;co._pendingCoupon=null;
  try{couponRedeem(_pc,"checkout")}catch(e){}}log("结账",bill.id+" "+bill.label+" "+money(bill.paid)+" "+bill.method);
 var coWaiter=co.waiter||"";
 opLog(coWaiter||"收银台（老板）",coWaiter?"服务员":"老板","结账",
  co.ctx==="table"?bill.label:(co.ctx==="fast"?fastLabel():"挂单"),bill.paid,
  bill.method+"结账 · "+bill.id+(bill.discount<100?" · 折扣"+bill.discount+"%":""));
 ensureMarketingCfg();ensureStockCfg();
 bill.grants=[];_grantCtx={bill:bill};
 mktAfterCheckout(bill,c);
 if(S.stockRules.autoDeduct){var lowAfter=[];
  bill.items.forEach(function(it,itIdx){if(it.status==="returned")return;
   if(it._stkMoves&&it._stkMoves.length)return; /* 已送单扣不重扣 */
   var dish=dishById(it.dishId)
    ||S.dishes.filter(function(d){return d.name===it.name})[0];
   if(!dish)return;
   var card=costCardOf(dish);
   if(!card.has){if(isRetailMode()){var rinv=retailInvOf(dish);
     if(rinv){var rq=it.weight?it.weight*it.qty:it.qty;
      var rate=unitRate(it.weight?"斤":(dish.unit||rinv.unit),rinv.unit,rinv);
      if(rate==null)rate=1;
      var rdq=Math.round(rq*rate*1000)/1000;
      if(rdq>0){var _rAlloc=[];
       var ramt=invConsume(rinv,rdq,false,
        {excludeExpired:true,alloc:_rAlloc});
       if(!Array.isArray(bill.stockMoves))bill.stockMoves=[];
       bill.stockMoves.push({dishId:dish.id,dishName:it.name,
        invId:rinv.id,invName:rinv.name,qty:rdq,amt:Math.round(ramt*100)/100,
        gift:false,mode:"standard",itemIdx:itIdx,restored:0,
        batchAlloc:_rAlloc});
       stockLedgerAdd("售出扣减",rinv,-rdq,it.name+" x"+it.qty+" · "+bill.id,-ramt);
       if(rinv.qty<=rinv.warn)lowAfter.push(rinv.name+"剩"+rinv.qty+rinv.unit);
       if(S.stockRules.autoSoldout&&rinv.qty<=0)dish.soldout=true}}}
    return}
   var servings=it.qty*(it.weight?it.weight:1);
   card.items.forEach(function(x){
    if(!x.bound||!x.inv)return;
    var dq=Math.round(ccEffQty(x)*servings*1000)/1000;
    if(dq<=0)return;
    var _sAlloc=[];
    var amt=invConsume(x.inv,dq,false,
     {excludeExpired:true,alloc:_sAlloc});
    if(!Array.isArray(bill.stockMoves))bill.stockMoves=[];
    bill.stockMoves.push({dishId:dish.id,dishName:it.name,
     invId:x.inv.id,invName:x.inv.name,qty:dq,
     amt:Math.round(amt*100)/100,gift:isGiftItem(it),mode:"standard",
     itemIdx:itIdx,restored:0,batchAlloc:_sAlloc});
    stockLedgerAdd("售出扣减",x.inv,-dq,
     it.name+" x"+it.qty+" · "+bill.id,-amt);
    if(x.inv.qty<=x.inv.warn)
     lowAfter.push(x.inv.name+"剩"+x.inv.qty+x.inv.unit);
    if(S.stockRules.autoSoldout&&x.inv.qty<=0)dish.soldout=true})});
  if(lowAfter.length&&S.stockRules.warnVoice&&bizSettings().stockWarn)
   announce("stock","库存预警，"+lowAfter.join("、")+"，请及时补货")}
 var coMem=memberById(co.memberId);
 if(coMem){ensureMemberCfg();
  (c.memberCouponUsed||[]).forEach(function(mu){
   var mcUsed=mu.isCard?{id:mu.id,cardId:mu.cardId,name:mu.name,isCard:true}
    :(coMem.coupons||[]).filter(function(x){return x.id===mu.id})[0];
   if(!mcUsed)return;
    if(mcUsed.isCard){
     var usedCard=(coMem.cards||[]).filter(function(x){return x.id===mcUsed.cardId})[0];
     if(usedCard&&cardRecordUse(usedCard))
      memberLedger(coMem,"权益卡核销",-mu.amt,0,
       mcUsed.name+" · "+bill.id+" · 剩"+usedCard.usesLeft+"次");
     else{bill.cardOverUse=true;
      bill.couponAnomaly="权益卡次数不足仍抵扣（"+mcUsed.name+"），请核对";
      memberLedger(coMem,"权益卡核销异常",-mu.amt,0,
       mcUsed.name+" · "+bill.id+" 次数不足/已达限用，账单已标记异常")}}
    else if(mcUsed.used&&mcUsed.usedBillId&&mcUsed.usedBillId!==bill.id){
     /* 选券后另一台已核销同一张券: 本单抵扣已发生, 标记异常不覆盖首单记录 */
     bill.couponDup=true;
     bill.couponAnomaly="同一优惠券重复核销（券 "+mcUsed.id+"，首单 "+mcUsed.usedBillId+"），请核对";
     memberLedger(coMem,"用券异常",-mu.amt,0,
      mcUsed.name+" · "+bill.id+" 重复核销，首单 "+mcUsed.usedBillId)}
    else{mcUsed.used=true;mcUsed.usedAt=today();
     mcUsed.usedStoreId=S.currentStoreId||"";
     mcUsed.usedAmt=mu.amt;mcUsed.usedBillId=bill.id;
    if(!Array.isArray(S.couponUseLog))S.couponUseLog=[];
    S.couponUseLog.unshift({time:today()+" "+nowT(),name:mcUsed.name,
     type:mcUsed.type||"优惠券",member:coMem.name,phone:coMem.phone||"",
     amount:mu.amt,billId:bill.id,source:mcUsed.source||"",
     usedStoreId:S.currentStoreId||"",homeStoreId:coMem.storeId||""});
    S.couponUseLog=S.couponUseLog.slice(0,2000);
    var _tpl=S.coupons.filter(function(x){return x.id===mcUsed.tplId})[0];
    if(_tpl)_tpl.used=(_tpl.used||0)+1;
    memberLedger(coMem,"用券",-mu.amt,0,mcUsed.name+" · "+bill.id)}});
  if(c.balUsed){var principal=Math.max(0,coMem.balance-(coMem.giftBalance||0));
   if(coMem.consumeOrder==="principalFirst"){
    var fromGift=Math.max(0,c.balUsed-principal);
    coMem.giftBalance=Math.max(0,(coMem.giftBalance||0)-fromGift)}
   else coMem.giftBalance=Math.max(0,(coMem.giftBalance||0)-c.balUsed);
   coMem.balance-=c.balUsed;coMem.balanceUsedOnce=true;
   memberLedger(coMem,"储值消费",-c.balUsed,0,"结账抵扣 · "+bill.id)}
  if(c.pointsUsed){coMem.points=Math.max(0,(coMem.points||0)-c.pointsUsed);
   memberLedger(coMem,"积分抵扣",0,-c.pointsUsed,"结账抵扣 "+money(c.pointsAmt)+" · "+bill.id)}
  if(c.memberPromoAmt){
   memberLedger(coMem,"会员活动",0,0,
    "「"+c.memberPromoName+"」结账抵扣 "+money(c.memberPromoAmt)+" · "+bill.id);
   var usedMp=S.memberPromos.filter(function(p){return p.id===c.memberPromoId})[0];
   if(usedMp){mpRecordUse(usedMp,coMem,c.memberPromoAmt,c.payable);
    if(usedMp.giftPoints>0){coMem.points=(coMem.points||0)+usedMp.giftPoints;
     grantRecord({kind:"points",memberId:coMem.id,
      amount:usedMp.giftPoints,name:usedMp.name});
     memberLedger(coMem,"活动赠积分",0,usedMp.giftPoints,
      "「"+usedMp.name+"」· "+bill.id)}
    if(usedMp.type==="拉新有礼"&&usedMp.inviterGift>0&&coMem.invitedByPhone){
     var inviter=S.members.filter(function(x){
       return x.phone===coMem.invitedByPhone&&x.id!==coMem.id})[0];
     if(inviter){issueCouponTo(inviter,{name:usedMp.name+"邀请奖励",
       amount:usedMp.inviterGift,threshold:0},"拉新有礼");
      log("拉新有礼","邀请人 "+inviter.name+" 得 "+usedMp.inviterGift+" 券")}}}
   log("会员活动",coMem.name+" 「"+c.memberPromoName+"」抵 "+money(c.memberPromoAmt)+" · "+bill.id)}
  var bNote=birthdayPromoNote(coMem);
  if(bNote&&!c.memberPromoAmt)
   memberLedger(coMem,"生日礼",0,0,bNote+" · "+bill.id);
  var lv=levelOf(coMem),dbl=doublePointsPromo(coMem);
  var dblRate=mpPointsRate(dbl);
  var _consumeAmt=Math.round((c.payable+(c.balUsed||0)+(c.pointsAmt||0))*100)/100;
  bill.consumeAmt=_consumeAmt;
  var pts=Math.floor(_consumeAmt*lv.pointsRate*dblRate);
  bill.pointsEarned=pts;
  /* 并台多会员: 积分/累计消费按各桌归属金额比例分配, 主会员拿余数对齐总额 */
  var _owners=(bill.memberOwners||[]).filter(function(o){
    return memberById(o.memberId)});
  var _ptsPrimary=pts,_consumePrimary=_consumeAmt;
  if(_owners.length>1&&_owners.some(function(o){return o.memberId===coMem.id})){
   var _ownTotal=_owners.reduce(function(a,o){return a+(+o.amt||0)},0);
   bill.memberPointsAlloc=[];
   _owners.forEach(function(o){
    if(o.memberId===coMem.id)return;
    var _share=_ownTotal>0?(+o.amt||0)/_ownTotal:1/_owners.length;
    var _amtShare=Math.round(_consumeAmt*_share*100)/100;
    var _ptsShare=Math.floor(pts*_share);
    _amtShare=Math.min(_amtShare,Math.max(0,_consumePrimary));
    _ptsShare=Math.min(_ptsShare,Math.max(0,_ptsPrimary));
    _consumePrimary=Math.round((_consumePrimary-_amtShare)*100)/100;
    _ptsPrimary-=_ptsShare;
    var _om=memberById(o.memberId);
    _om.points=(_om.points||0)+_ptsShare;
    _om.totalSpent=Math.round(((_om.totalSpent||0)+_amtShare)*100)/100;
    _om.lastVisit=today();
    memberLedger(_om,"并台消费积分",0,_ptsShare,
     bill.id+" 并台归属 "+(o.tableName||"")+" 累计消费+"+money(_amtShare));
    var _upO=applyAutoLevel(_om);
    if(_upO)memberLedger(_om,"升级",0,0,"升级为"+_upO);
    bill.memberPointsAlloc.push({memberId:o.memberId,tableName:o.tableName||"",
     consumeAmt:_amtShare,points:_ptsShare})});
   bill.memberPointsAlloc.unshift({memberId:coMem.id,tableName:"",
    consumeAmt:_consumePrimary,points:_ptsPrimary})}
  coMem.points+=_ptsPrimary;bill.memberBalance=coMem.balance;bill.memberPoints=coMem.points;
  coMem.totalSpent=Math.round(((coMem.totalSpent||0)+_consumePrimary)*100)/100;
  coMem.lastVisit=today();
  memberLedger(coMem,"消费积分",0,_ptsPrimary,
   bill.id+" "+coMem.level+" "+lv.pointsRate+"倍"+(dbl?" 活动"+dblRate+"倍":"")
   +(c.memberSave?" 会员价省"+money(c.memberSave):""));
  var upTo=applyAutoLevel(coMem);
  if(upTo)memberLedger(coMem,"升级",0,0,"升级为"+upTo);
  mpCheckoutGrants(coMem,c.sub,c.payable,co.ctx);
  _grantCtx=null;
  log("会员消费",coMem.name+" "+coMem.phone+" 积分+"+_ptsPrimary+(upTo?" 升级"+upTo:""))}
 _grantCtx=null;
 var checkoutArea="";
 if(co.ctx==="table"){var t=coTable();
  if(t){checkoutArea=co.area||t.area||"";
   if(splitRemaining.length){
    var _paidKeys={};c.items.forEach(function(i){_paidKeys[i.key]=1});
    t.order=t.order.filter(function(i){return !_paidKeys[i.key]});
    /* 只扣本次实际抵扣的押金, 剩余留桌供后续结账抵扣 */
    t.deposit=Math.round(Math.max(0,(+t.deposit||co.deposit||0)-(c.depositUsed||0))*100)/100;
    t.prebillAt="";t.prebillSig="";
    curTable=t.id;view="biz";
    toast("分单结账成功，还剩 "+splitRemaining.length+" 道菜留在 "+t.name
     +(t.deposit?"，押金抵扣 "+money(c.depositUsed||0)+"，剩余押金 "+money(t.deposit)+" 留桌":""))}
   else{
    resCompleteForTable(t,bill.paid);
    [t].concat(linkMembers(t)).forEach(function(x){x.paidAt=nowT();x.prebillAt="";x.prebillSig=""});
    releaseLinks(t);
    if(bizSettings().autoClearTable&&!(+bizSettings().autoClearDelayMin>0)){t.status="free";t.order=[];t.people=0;t.deposit=0;t.openedAt="";t.openedAtISO="";t.memberId="";t.memberOwners=[];t.autoClearAt=0}
    else{t.status="paid";t.autoClearAt=(bizSettings().autoClearTable&&+bizSettings().autoClearDelayMin>0)?Date.now()+bizSettings().autoClearDelayMin*60000:0}
    curTable=null;view="biz"}}}
  else if(co.ctx==="fast"){S.fastCart=splitRemaining;
   var qn=S.seq.queue++;
   S.queue.push({num:qn,label:fastLabel()+(isRetailMode()?"取货":bizModeName()==="奶茶"?"取茶":bizModeName()==="咖啡"?"取咖":"取餐"),
    time:nowT(),status:"waiting",billId:bill.id,
    name:bill.memberName||"",phone:bill.memberPhone||"",
    items:bill.items.filter(function(i){return i.status!=="returned"})
     .map(function(i){return i.name+" x"+i.qty}).join("、")});
  bill.queueNum=qn;view="fast"}
 else if(co.ctx==="hold"){if(co.holdId)S.holds=S.holds.filter(function(h){return h.id!==co.holdId});view="holds"}
 coReleaseCheckoutClaims();
 closeModal();render();flushSave();
 playClickSound("pay");clickVibrate("pay");
 if(bill.creditAmt>0&&bill.paid<=0)
  announce("pay","挂账成功，应收 "+bill.creditAmt.toFixed(2)+" 元");
 else announce("pay","收款到账 "+bill.paid.toFixed(2)+" 元，"+bill.method+"支付");
 /* 结账确认后直接自动打印结账单到前台打印机（按桌台区域绑定），不再弹小票预览让收银员选打印/关闭 */
 var pj=(bizSettings().autoPrintBill&&printOn)
  ?enqueuePrint("结账单 "+bill.id,receiptText(bill),"前台",checkoutArea,
    {auto:true,copies:printCopies,drawer:drawerOn}):null;
 if(co.ctx==="fast"&&voiceCallCfg().printQr){
  var mkInfo={num:bill.queueNum,billId:bill.id,name:bill.memberName||"",
   phone:bill.memberPhone||"",
   items:bill.items.filter(function(i){return i.status!=="returned"})
    .map(function(i){return i.name+" x"+i.qty+(i.note?"（"+i.note+"）":"")}).join("\n")};
  enqueuePrint("制作单 "+bill.queueNum+"号",
   "制作单\n取餐号："+bill.queueNum+" 号\n"+nowT()
   +(mkInfo.name?"\n客户："+mkInfo.name+(mkInfo.phone?" "+mkInfo.phone:""):"")
   +"\n------------------------------\n"+mkInfo.items
   +"\n------------------------------\n"+callQrPayload(mkInfo)
   +"\n扫二维码自动叫号","厨房","")}
 var _smsEntry=checkoutSms(bill);
  var doneMsg=co.ctx==="fast"?("收款成功，取餐号 "+bill.queueNum+" 号")
  :(bill.creditAmt>0?("结账成功，实收 "+money(bill.paid)+"，挂账应收 "
    +money(bill.creditAmt)+"（"+(bill.sign||bill.method)+"）")
   :("结账成功 "+money(bill.paid)+"（"+bill.method+"）"));
 if(splitRemaining.length&&co.ctx==="table")doneMsg="分单结账成功 "+money(bill.paid);
 if(bill.depositRefund>0)doneMsg+="，应退押金 "+money(bill.depositRefund);
 if(bill.change>0)doneMsg+="，找零 "+money(bill.change);
 if(_smsEntry)doneMsg+=_smsEntry.status==="发送成功"?"，消费短信已发送":"，消费短信"+_smsEntry.status;
  toast(!pj?doneMsg+"，结账单未打印（打印开关已关）"
  :pj.skipped?doneMsg+"，结账单未打印（单据设置已关自动打印）"
  :doneMsg+"，结账单已送打印机（"+pj.printerName+"），打印结果看提示");
}
function memberJoinUrl(){
 var link=((S.store.orderLink||"").trim()||(S.store.memberLink||"").trim());
 if(link)return link.split("#")[0]+"#join";
 var acc=(S.storeAccounts||[]).filter(function(x){return x.id===S.currentStoreId})[0];
 return "JOIN:"+(acc&&acc.merchantId?acc.merchantId:S.store.name)}
/* 扫码抽奖营销：商家设置奖品文案视频定位并发布云端，不单独生成桌贴码；
   客人扫已有桌码进点餐页，页内抽奖入口领文案自愿发布，确认后抽奖领券码，记录同步回本机，
   手机号是会员的自动发券进卡包，非会员凭券码结账核销。 */
function lotteryCfg(){if(!S.store.lottery)S.store.lottery={enabled:true,title:"扫码抽奖",
 copies:"这家店太好吃了，推荐大家来尝尝！\n打卡这家宝藏小店，味道绝了！",
 video_url:"",location:"",douyin_account:"",
 prizes:[{name:"满100减15券",threshold:100,amount:15,weight:60,stock:200,days:30},
 {name:"满200减40券",threshold:200,amount:40,weight:30,stock:50,days:30},
 {name:"免单券",threshold:0,amount:100,weight:2,stock:3,days:15},
 {name:"满50减5券",threshold:50,amount:5,weight:100,stock:500,days:30}]};
 return S.store.lottery}
function lotteryHtml(){var L=lotteryCfg(),recs=S.lotteryRecords||[];
 var h='<div class="card" id="mktLottery" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
 +'<div class="row"><h3 style="margin:0;font-size:19px">扫码抽奖 · 领券</h3>'
 +'<label class="row" style="gap:6px"><input type="checkbox" id="lot-on" '+(L.enabled?"checked":"")+'>开启</label>'
 +'<span class="grow"></span><span class="muted">已抽 '+recs.length+' 人</span></div>'
 +'<div class="grid2" style="margin-top:12px">'
 +'<label class="f"><span>活动标题</span><input id="lot-title" value="'+esc(L.title)+'"></label>'
 +'<label class="f"><span>宣传账号</span><input id="lot-dy" value="'+esc(L.douyin_account||"")+'" placeholder="@店名"></label>'
 +'<label class="f"><span>门店定位</span><input id="lot-loc" value="'+esc(L.location||"")+'" placeholder="店名 + 地址"></label>'
 +'<label class="f"><span>视频素材链接</span><input id="lot-video" value="'+esc(L.video_url||"")+'" placeholder="mp4 直链或视频页链接"></label></div>'
 +'<label class="f"><span>宣传文案（一行一条，客人随机领一条）</span><textarea id="lot-copies" rows="3">'+esc(L.copies||"")+'</textarea></label>'
 +'<h4 style="margin:14px 0 8px">奖品</h4>'
 +(L.prizes||[]).map(function(p,i){
   return '<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">'
   +'<input id="lot-pn-'+i+'" value="'+esc(p.name)+'" style="flex:2;min-width:140px" aria-label="奖品名">'
   +'<label>满<input id="lot-pt-'+i+'" type="number" value="'+(p.threshold||0)+'" style="width:76px"></label>'
   +'<label>减<input id="lot-pa-'+i+'" type="number" value="'+(p.amount||0)+'" style="width:76px"></label>'
   +'<label>权重<input id="lot-pw-'+i+'" type="number" value="'+(p.weight||1)+'" style="width:70px"></label>'
   +'<label>库存<input id="lot-ps-'+i+'" type="number" value="'+(p.stock==null?"":p.stock)+'" placeholder="不限" style="width:80px"></label>'
   +'<label>有效天<input id="lot-pd-'+i+'" type="number" value="'+(p.days||30)+'" style="width:70px"></label></div>'}).join("")
 +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
 +'<button class="btn pri big" data-lottery-act="publish">保存并发布</button>'
 +'<button class="btn big" data-lottery-act="sync">同步抽奖记录</button>'
 +'</div>'
 +'<p class="muted">扫点餐码进抽奖</p>'
 +'<div class="row" style="margin-top:14px"><input id="lot-redeem" placeholder="券码核销" style="max-width:220px">'
 +'<button class="btn" data-lottery-act="redeem">核销</button></div>'
 +(recs.length?'<table class="tbl" style="margin-top:12px"><thead><tr><th>手机号</th><th>奖品</th><th>券码</th><th>状态</th><th>日期</th></tr></thead><tbody>'
   +recs.slice(0,20).map(function(r){return '<tr><td>'+esc(maskPhone(r.phone))+'</td><td>'+esc(r.prize_name)
     +'</td><td>'+esc(r.coupon_code)+'</td><td>'+(r.status==="used"?"已核销":"未使用")
     +(r.issuedLocal?" · 已发会员卡包":"")+'</td><td>'+esc(r.day||"")+'</td></tr>'}).join("")
   +'</tbody></table>':"")
 +'</div>';
 return h}
function lotteryCollect(){var L=lotteryCfg();
 L.enabled=$("#lot-on").checked;L.title=$("#lot-title").value.trim()||"扫码抽奖";
 L.douyin_account=$("#lot-dy").value.trim();L.location=$("#lot-loc").value.trim();
 L.video_url=$("#lot-video").value.trim();L.copies=$("#lot-copies").value;
 L.prizes=(L.prizes||[]).map(function(p,i){var sv=$("#lot-ps-"+i).value;
  return{name:$("#lot-pn-"+i).value.trim()||p.name,
   threshold:parseFloat($("#lot-pt-"+i).value)||0,amount:parseFloat($("#lot-pa-"+i).value)||0,
   weight:parseFloat($("#lot-pw-"+i).value)||0,stock:sv===""?null:parseInt(sv,10),
   days:parseInt($("#lot-pd-"+i).value,10)||30}}).filter(function(p){return p.weight>0});
 return L}
function lotteryPublish(){var L=lotteryCollect();save();
 if(!cloudToken()){toast("先云端登录再发布扫码抽奖");return}
 cloudReq("/api/lottery/campaign",{relay:true,method:"POST",body:{
  enabled:L.enabled,title:L.title,store_name:S.store.name,copies:L.copies,
  video_url:L.video_url,location:L.location,douyin_account:L.douyin_account,prizes:L.prizes}})
 .then(function(){delete S.store.lotteryCode;save();render();revealId("mktLottery");
  toast("扫码抽奖已发布，客人扫桌码在点餐页抽奖")})
 .catch(function(e){toast("发布失败："+e.message)})}
function lotterySync(){if(!cloudToken()){toast("先云端登录再同步");return}
 cloudReq("/api/lottery/records",{relay:true}).then(function(d){
  var old={};(S.lotteryRecords||[]).forEach(function(r){old[r.coupon_code]=r});
  var issued=0;
  S.lotteryRecords=(d.records||[]).map(function(r){
   var prev=old[r.coupon_code];r.issuedLocal=!!(prev&&prev.issuedLocal);
   if(!r.issuedLocal&&r.status==="unused"){
    var m=(S.members||[]).filter(function(x){return x.phone===r.phone})[0];
    if(m&&typeof issueCouponTo==="function"){
     issueCouponTo(m,{name:r.prize_name,amount:r.amount,threshold:r.threshold,days:r.days},"扫码抽奖");
     r.issuedLocal=true;issued++}}
   return r});
  save();render();revealId("mktLottery");
  toast("抽奖记录 "+S.lotteryRecords.length+" 条"+(issued?"，已发会员卡包 "+issued+" 张":""))})
 .catch(function(e){toast("同步失败："+e.message)})}
function lotteryRedeem(){var code=($("#lot-redeem").value||"").trim().toUpperCase();
 if(!code){toast("填券码");return}
 if(!cloudToken()){toast("先云端登录再核销");return}
 cloudReq("/api/lottery/redeem",{relay:true,method:"POST",body:{coupon_code:code}})
 .then(function(d){toast("已核销："+d.record.prize_name+" "+d.record.phone);lotterySync()})
 .catch(function(e){toast("核销失败："+e.message)})}
document.addEventListener("click",function(e){
 var b=e.target.closest?e.target.closest("[data-lottery-act]"):null;if(!b)return;
 e.stopPropagation();var act=b.getAttribute("data-lottery-act");
 if(act==="publish")lotteryPublish();
 else if(act==="sync")lotterySync();
 else if(act==="redeem")lotteryRedeem();
},true);
/* 扫码抽奖已并入「小程序」模块，营销页不再重复放 */

function renderQrs(){
 $$("[data-qr]:not([data-done])").forEach(function(el){
  if(el.getAttribute("data-done"))return;
  var text=el.getAttribute("data-qr");if(!text)return;
  var size=parseInt(el.getAttribute("data-size"),10)||176;
  try{if(window.QRCode){new QRCode(el,{text:text,width:size,height:size,
    colorDark:el.getAttribute("data-dark")||"#000000",colorLight:"#ffffff",
    correctLevel:QRCode.CorrectLevel.M});el.setAttribute("data-done","1")}
   else el.innerHTML='<div class="muted" style="word-break:break-all">'+esc(text)+"</div>"}
  catch(e){try{new QRCode(el,{text:text,width:size,height:size,
     colorDark:el.getAttribute("data-dark")||"#000000",colorLight:"#ffffff",
     correctLevel:QRCode.CorrectLevel.L});el.setAttribute("data-done","1")}
   catch(e2){el.innerHTML='<div class="muted" style="word-break:break-all">'+esc(text)+"</div>"}}})}
/* 单据编辑：纸宽/字号/页眉页脚/显示开关，恢复默认一键还原格式 */
var RECEIPT_DEF={paper:"80",font:14,header:"",footer:"谢谢光临，欢迎再来",
 showLogo:true,showQr:true,showPhone:true,showAddr:true,showTail:true,
 logoSize:58,qrSize:118,lineHeight:1.6,marginMm:2,align:"left",adText:""};
function receiptTailLines(){
 var cfg=ensureReceiptCfg();if(cfg.showTail===false)return[];
 var st=S.store,sb=S.sysBrand||{name:"点食成金",sub:"收银点餐系统"};
 var hc=hqContact();
 var maint=hc.maint
  ||(hc.phone?"维护电话 "+hc.phone+(hc.wechat?" / 微信 "+hc.wechat:""):"")
  ||(S.settings&&S.settings.serviceMeeting?"微信会议 "+S.settings.serviceMeeting:"");
 var lines=[st.name];
 if(st.phone)lines.push("电话 "+st.phone);
 lines.push((sb.name||"点食成金")+(sb.sub||"收银点餐系统"));
 lines.push("系统维护："+(maint||"联系系统内客服"));
 return lines}
function ensureReceiptCfg(){
 if(!S.receiptCfg)S.receiptCfg=Object.assign({},RECEIPT_DEF);
 Object.keys(RECEIPT_DEF).forEach(function(k){
  if(S.receiptCfg[k]===undefined)S.receiptCfg[k]=RECEIPT_DEF[k]});
 return S.receiptCfg}

