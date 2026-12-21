/* split-deep2: modules/shared/03-topbar-search.js 第1593-2347行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
document.addEventListener("scroll",function(){
 $$("#view .mod-layout > .cat-rail").forEach(function(rail){
  var layout=rail.parentElement;
  if(!rail._ph){var ph=document.createElement("div");
   ph.style.cssText="flex:0 0 224px;width:224px;display:none";
   layout.insertBefore(ph,rail);rail._ph=ph}
  var ph=rail._ph;
  var anchor=(ph.style.display!=="none"?ph:rail).getBoundingClientRect();
  var layoutBottom=document.getElementById("view").getBoundingClientRect().bottom;
  if(anchor.top<219&&layoutBottom>300){
   if(ph.style.display==="none"){
    ph.style.display="block";
    rail.style.setProperty("position","fixed","important");rail.style.setProperty("top","219px","important");
    rail.style.left=anchor.left+"px";rail.style.width="224px";
    rail.style.zIndex="5"}
  }else if(ph.style.display!=="none"){
   ph.style.display="none";rail.style.removeProperty("position");
   rail.style.removeProperty("top");rail.style.left="";rail.style.width="";rail.style.zIndex=""}
 })},{passive:true});
function applyMenuPools(){
 if(typeof S==="undefined"||!S)return;
 $$(".module-grid .module-card[data-tile],.module-grid .module-card[data-v]").forEach(function(el){
  var k=jigKey("tile",el);if(!k)return;
  el.style.display=menuIsHidden("tile",k)?"none":"";
  menuApplyItemStyle(el,"tile",k)});
 if(!S.menuOrders||typeof S.menuOrders!=="object")S.menuOrders={};
 menuPoolEls().forEach(function(c){
  if(_md.drag&&_md.drag.pool===c)return;
  var key=menuPoolKey(c);c.setAttribute("data-menu-key",key);
  var items=menuPoolItems(c);if(items.length<2)return;
  var order=key==="reserve"?[]:(S.menuOrders[key]||[]);/*预订菜单顺序已在vReserve排好,这里再排会把子项顶到最前*/
  var byKey={};items.forEach(function(b){byKey[menuItemKey(b)]=b});
  var sorted=[];
  order.forEach(function(k){if(byKey[k]){sorted.push(byKey[k]);delete byKey[k]}});
  items.forEach(function(b){if(byKey[menuItemKey(b)])sorted.push(b)});
  /* 只在顺序真变了才动节点:反复appendChild会让按下到松开之间的点击丢失(导航点不动) */
  var curKids=Array.prototype.filter.call(c.children,function(x){
   return x.tagName==="BUTTON"&&!x.classList.contains("menu-sort-toggle")
    &&!x.classList.contains("menu-restore-plus")});
  var sameOrder=curKids.length===sorted.length
   &&sorted.every(function(b,i){return curKids[i]===b});
  if(!sameOrder)sorted.forEach(function(b){c.appendChild(b)});
  items.forEach(function(b){
   var want=menuIsHidden(key,menuItemKey(b))?"none":"";
   /* 收起组的子项不许被菜单池重新显示（多组可同时展开） */
   if(!want&&((b.classList.contains("cat-sub")&&!b.classList.contains("rail-merged"))
    ||b.getAttribute("data-act")==="res-jump")&&window._railAcc){
    var _rail=b.closest(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
    if(_rail){
     var _rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
     var _btns=Array.prototype.slice.call(_rail.querySelectorAll("button"));
     for(var _i=_btns.indexOf(b);_i>=0;_i--){
      var _hb=_btns[_i];
      if(!((_hb.classList.contains("cat-sub")&&!_hb.classList.contains("rail-merged"))
       ||_hb.getAttribute("data-act")==="res-jump")){
       var _k=(typeof view!=="undefined"?view:"")+"|"
        +Array.prototype.indexOf.call(_rails,_rail)+"|"+railFull(_hb.textContent);
       if(_k in window._railAcc&&!window._railAcc[_k])want="none";
       break}}}}
   if(b.style.display!==want)b.style.display=want;
   menuApplyItemStyle(b,key,menuItemKey(b))});
  /* 菜单池迟到改结构后把点中按钮锚回原位 */
  try{if(window._railAnchor&&Date.now()<window._railAnchor.until
   &&typeof railAnchorRefix==="function")
   requestAnimationFrame(railAnchorRefix)}catch(_e){}
  var plusHtml=menuRestorePlusHtml(key);
  var oldPlus=c.querySelector(":scope > .menu-restore-plus");
  if(plusHtml&&!oldPlus){var tmp=document.createElement("span");
   tmp.innerHTML=plusHtml;c.appendChild(tmp.firstChild)}
  else if(!plusHtml&&oldPlus)oldPlus.remove();
  var tog=c.querySelector(":scope > .menu-sort-toggle");
  if(tog)tog.remove();tog=null;
  var sorting=_md.sortKey===key;
  items.forEach(function(b){
   b.classList.toggle("menu-sort-on",sorting);
   var tools=b.querySelector(".menu-sort-tools");
   if(sorting&&!tools){
    tools=document.createElement("span");tools.className="menu-sort-tools";
    tools.innerHTML='<span data-sort-pin title="置顶">↑</span>'
     +(menuCanHide()?'<span data-sort-hide title="关闭不显示">✕</span>':"");
    b.appendChild(tools)}
   if(!sorting&&tools)tools.remove()})})}
function menuSavePool(c){
 var key=c.getAttribute("data-menu-key")||menuPoolKey(c);
 var keys=menuPoolItems(c).map(menuItemKey);
 if(key==="reserve"){resMenuSetOrder(keys);return}
 if(!S.menuOrders)S.menuOrders={};
 S.menuOrders[key]=keys;flushSave()}
function menuCanHide(){
 try{var r=(typeof currentRoleName==="function")?currentRoleName():"";
  return !_rolePreview&&(!r||r==="集团总经理"||r==="店长")}catch(_e){return true}}
function menuHiddenMap(){
 if(!S.menuHidden||typeof S.menuHidden!=="object")S.menuHidden={};
 if(!S.menuHiddenLabels||typeof S.menuHiddenLabels!=="object")S.menuHiddenLabels={};
 return S.menuHidden}
function menuIsHidden(poolKey,itemKey){
 var m=menuHiddenMap();return (m[poolKey]||[]).indexOf(itemKey)>=0}
function menuHideItem(poolKey,itemKey,label){
 if(!menuCanHide())return;
 var m=menuHiddenMap();
 if(!m[poolKey])m[poolKey]=[];
 if(m[poolKey].indexOf(itemKey)<0)m[poolKey].push(itemKey);
 if(label)S.menuHiddenLabels[poolKey+"|"+itemKey]=label;
 flushSave()}
function menuRestoreItem(poolKey,itemKey){
 if(!menuCanHide())return;
 var m=menuHiddenMap();
 m[poolKey]=(m[poolKey]||[]).filter(function(k){return k!==itemKey});
 flushSave()}
function menuRestorePlusHtml(poolKey){
 if(!menuCanHide())return"";
 var n=(menuHiddenMap()[poolKey]||[]).length;
 return n?'<button type="button" class="menu-restore-plus" data-menu-restore="'
  +poolKey.replace(/"/g,"&quot;")+'" title="恢复已关闭菜单">＋</button>':""}
function menuShowRestoreList(poolKey,x,y){
 if(!menuCanHide())return;
 var p=menuPinPop(),m=menuHiddenMap(),list=m[poolKey]||[];
 if(!list.length){p.classList.remove("show");return}
 p.innerHTML=list.map(function(k){
  var label=S.menuHiddenLabels[poolKey+"|"+k]||k;
  return '<button type="button" class="menu-restore-item" data-restore-pool="'
   +poolKey.replace(/"/g,"&quot;")+'" data-restore-item="'
   +String(k).replace(/"/g,"&quot;")+'">恢复 '+label.replace(/</g,"&lt;")+"</button>"}).join("");
 p.style.left=Math.max(8,Math.min(x,window.innerWidth-220))+"px";
 p.style.top=Math.max(8,Math.min(y+10,window.innerHeight-60-list.length*52))+"px";
 p.classList.add("show")}
function menuStyleMap(){
 if(!S.menuItemStyles||typeof S.menuItemStyles!=="object")S.menuItemStyles={};
 return S.menuItemStyles}
function menuStyleKey(poolKey,itemKey){return poolKey+"|"+itemKey}
function menuApplyItemStyle(el,poolKey,itemKey){
 if(!el)return;
 var st=menuStyleMap()[menuStyleKey(poolKey,itemKey)];
 if(st&&st.bg){el.style.setProperty("background",st.bg,"important");el._msBg=1}
 else if(el._msBg){el.style.removeProperty("background");el._msBg=0}
 if(st&&st.fg){el.style.setProperty("color",st.fg,"important");el._msFg=1;
  el.querySelectorAll("*").forEach(function(x){
   if(!x.classList.contains("menu-sort-tools"))
    x.style.setProperty("color",st.fg,"important")})}
 else if(el._msFg){el.style.removeProperty("color");el._msFg=0;
  el.querySelectorAll("*").forEach(function(x){x.style.removeProperty("color")})}
 if(st&&st.scale){el.style.zoom=st.scale!==1?st.scale:"";el._msZoom=1}
 else if(el._msZoom){el.style.zoom="";el._msZoom=0}}
function menuPinTargetKeys(f){
 if(!f||!f.el)return null;
 if(f.pool==="tile"||f.pool==="top")
  return{poolKey:f.pool,itemKey:jigKey(f.pool,f.el)};
 var c=f.pool;if(!c)return null;
 return{poolKey:c.getAttribute("data-menu-key")||menuPoolKey(c),
  itemKey:menuItemKey(f.el)}}
function menuPinPop(){
 var p=document.getElementById("menuPinPop");
 if(p)return p;
 p=document.createElement("div");p.id="menuPinPop";
 document.body.appendChild(p);
 p.addEventListener("click",function(e){
  e.stopPropagation();
  var rb=e.target.closest("[data-restore-item]");
  if(rb){menuRestoreItem(rb.getAttribute("data-restore-pool"),
    rb.getAttribute("data-restore-item"));
   p.classList.remove("show");_md.suppress=Date.now()+400;render();return}
  if(e.target.closest("#menuPinBtn"))menuDoPin();
  else if(e.target.closest("#menuHideBtn"))menuDoHide();
  else if(e.target.closest("#menuDelBtn"))menuDoHide();
  else if(e.target.closest("#menuStyleReset")){
   var f=_md.pinFor,k2=menuPinTargetKeys(f);
   if(f&&k2){delete menuStyleMap()[menuStyleKey(k2.poolKey,k2.itemKey)];
    menuApplyItemStyle(f.el,k2.poolKey,k2.itemKey);
    if(f.pool==="top")applyTopLayout();
    flushSave();p.classList.remove("show");render()}}});
 document.addEventListener("pointerdown",function(e){
  if(p.classList.contains("show")&&!p.contains(e.target))p.classList.remove("show")},true);
 return p}
function menuShowPin(el,pool,x,y){
 var p=menuPinPop();_md.pinFor={el:el,pool:pool};
 var keys=menuPinTargetKeys(_md.pinFor);
 var st=(keys&&menuStyleMap()[menuStyleKey(keys.poolKey,keys.itemKey)])||{};
 var cs=null;try{cs=getComputedStyle(el)}catch(_e){}
 function toHex(c){var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c||"");
  if(!m)return "#ffffff";
  return "#"+[m[1],m[2],m[3]].map(function(v){
   return ("0"+(+v).toString(16)).slice(-2)}).join("")}
 var bg=st.bg||toHex(cs&&cs.backgroundColor),fg=st.fg||toHex(cs&&cs.color);
 var sc=Math.round((st.scale||1)*100);
 p.innerHTML='<button type="button" id="menuPinBtn">置顶</button>'
  +'<div class="mp-row"><span>背景色</span><input type="color" id="mpBg" value="'+bg+'">'
  +'<span>文字色</span><input type="color" id="mpFg" value="'+fg+'"></div>'
  +'<div class="mp-row"><span>大小</span><input type="range" id="mpScale" min="70" max="150" step="5" value="'+sc+'">'
  +'<b id="mpScaleN">'+sc+'%</b></div>'
  +'<button type="button" id="menuStyleReset" class="menu-hide-btn">恢复默认颜色大小</button>'
  +(menuCanHide()?'<button type="button" id="menuHideBtn" class="menu-hide-btn">隐藏不显示</button>'
   +'<button type="button" id="menuDelBtn" class="menu-del-btn">删除（可恢复）</button>':"");
 p.style.left=Math.max(8,Math.min(x,window.innerWidth-260))+"px";
 p.style.top=Math.max(8,Math.min(y+10,window.innerHeight-340))+"px";
 p.classList.add("show");
 function upd(){
  var f=_md.pinFor,k2=menuPinTargetKeys(f);if(!f||!k2)return;
  var key=menuStyleKey(k2.poolKey,k2.itemKey);
  var cur=menuStyleMap()[key]||{};
  cur.bg=p.querySelector("#mpBg").value;
  cur.fg=p.querySelector("#mpFg").value;
  cur.scale=(+p.querySelector("#mpScale").value||100)/100;
  menuStyleMap()[key]=cur;
  p.querySelector("#mpScaleN").textContent=Math.round(cur.scale*100)+"%";
  menuApplyItemStyle(f.el,k2.poolKey,k2.itemKey);flushSave()}
 ["#mpBg","#mpFg","#mpScale"].forEach(function(sel){
  var inp=p.querySelector(sel);
  if(inp){inp.addEventListener("input",upd);
   inp.addEventListener("pointerdown",function(e){e.stopPropagation()})}})}
function menuDoPin(){
 var p=document.getElementById("menuPinPop");if(p)p.classList.remove("show");
 var f=_md.pinFor;_md.pinFor=null;if(!f||!f.el)return;
 _md.suppress=Date.now()+400;
 if(f.pool==="tile"||f.pool==="top"){
  var parent=f.el.parentNode;if(!parent)return;
  parent.insertBefore(f.el,parent.firstChild);
  if(typeof jigSync==="function"&&_jig.mode===f.pool)jigSync();
  else if(f.pool==="tile"){
   var keys=$$(".module-grid .module-card").map(function(x){return jigKey("tile",x)}).filter(Boolean);
   if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
   var rest=(S.moduleLayout.order||[]).filter(function(k){return keys.indexOf(k)<0});
   S.moduleLayout.order=keys.concat(rest);flushSave();render()}
  else if(typeof topLayoutCfg==="function"){
   topLayoutCfg().order=$$("#top > *").map(function(x){return jigKey("top",x)});
   flushSave();applyTopLayout()}
  return}
 var c=f.pool;if(!c)return;
 c.insertBefore(f.el,c.firstChild);menuSavePool(c)}
function menuDoHide(){
 var p=document.getElementById("menuPinPop");if(p)p.classList.remove("show");
 var f=_md.pinFor;_md.pinFor=null;if(!f||!f.el||!menuCanHide())return;
 _md.suppress=Date.now()+400;
 var label=(f.el.textContent||"").trim().replace(/\s+/g," ").slice(0,24);
 if(f.pool==="tile"||f.pool==="top"){
  menuHideItem(f.pool,jigKey(f.pool,f.el),label);render();return}
 var c=f.pool;if(!c)return;
 menuHideItem(c.getAttribute("data-menu-key")||menuPoolKey(c),
  menuItemKey(f.el),label);
 render()}
function menuDragTarget(e){
 var t=e.target;if(!t||!t.closest)return null;
 if(t.closest("#menuPinPop,#jiggleBar,.tile-tools,#aiFab,.menu-sort-toggle,.menu-sort-tools,.menu-restore-plus"))return null;
 var b=t.closest("button");if(!b||menuPureOp(b))return null;
 var c=b.parentElement;if(!c)return null;
 if(menuPoolEls().indexOf(c)<0)return null;
 if(menuPoolItems(c).indexOf(b)<0)return null;
 return{el:b,pool:c}}
document.addEventListener("pointerdown",function(e){
 if(e.button!==undefined&&e.button!==0)return;
 if(_jig.mode)return;/* 抖动态由原机制拖,置顶见下方长按 */
 var hit=menuDragTarget(e);if(!hit)return;
 _md.lp={el:hit.el,pool:hit.pool,x:e.clientX,y:e.clientY,id:e.pointerId,
  t0:Date.now(),armed:true,timer:setTimeout(function(){
   var lp=_md.lp;if(!lp||_md.drag)return;_md.lp=null;
   lp.el.classList.remove("menu-drag-armed");
   _md.suppress=Date.now()+600;
   menuShowPin(lp.el,lp.pool,lp.x,lp.y)},600)}},true);
document.addEventListener("pointermove",function(e){
 var lp=_md.lp;
 if(!_md.drag&&lp&&e.pointerId===lp.id&&lp.armed
  &&Math.abs(e.clientX-lp.x)+Math.abs(e.clientY-lp.y)>28){
  clearTimeout(lp.timer);
  var r0=lp.el.getBoundingClientRect();
  _md.drag={el:lp.el,pool:lp.pool,id:lp.id,sx:lp.x,sy:lp.y,
   ox:r0.left,oy:r0.top,moved:true};
  lp.el.classList.remove("menu-drag-armed");
  lp.el.classList.add("menu-dragging");
  _md.lp=null;lp=null}
 if(_md.drag&&e.pointerId===_md.drag.id){
  e.preventDefault();
  var d=_md.drag,dx=e.clientX-d.sx,dy=e.clientY-d.sy;
  if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true;
  var items=menuPoolItems(d.pool);
  for(var i=0;i<items.length;i++){
   var sib=items[i];if(sib===d.el)continue;
   var r=sib.getBoundingClientRect();
   if(!r.width||e.clientY<r.top-14||e.clientY>r.bottom+14)continue;
   var after=!!(d.el.compareDocumentPosition(sib)&Node.DOCUMENT_POSITION_FOLLOWING);
   if(e.clientX<r.left+r.width/2&&!after){d.pool.insertBefore(d.el,sib);break}
   if(e.clientX>=r.left+r.width/2&&after){d.pool.insertBefore(d.el,sib.nextSibling);break}}
  d.el.style.transform="";
  var cur=d.el.getBoundingClientRect();
  d.el.style.transform="translate("+(d.ox+dx-cur.left)+"px,"+(d.oy+dy-cur.top)+"px) scale(1.05)";
  return}
 if(!lp||e.pointerId!==lp.id)return;
 var dist=Math.abs(e.clientX-lp.x)+Math.abs(e.clientY-lp.y);
 if(!lp.armed&&dist>14){clearTimeout(lp.timer);_md.lp=null}
 },{passive:false,capture:true});
function menuPointerEnd(e){
 if(_md.drag&&e.pointerId===_md.drag.id){
  var d=_md.drag;_md.drag=null;
  d.el.classList.remove("menu-dragging");d.el.style.transform="";
  _md.suppress=Date.now()+400;
  menuSavePool(d.pool);return}
 var lp=_md.lp;
 if(lp&&e.pointerId===lp.id){
  clearTimeout(lp.timer);_md.lp=null;
  lp.el.classList.remove("menu-drag-armed")}}
document.addEventListener("pointerup",menuPointerEnd,true);
document.addEventListener("pointercancel",function(e){
 if(_md.drag&&e.pointerId===_md.drag.id){
  _md.drag.el.classList.remove("menu-dragging");
  _md.drag.el.style.transform="";_md.drag=null}
 if(_md.lp&&e.pointerId===_md.lp.id){
  clearTimeout(_md.lp.timer);
  _md.lp.el.classList.remove("menu-drag-armed");_md.lp=null}},true);
document.addEventListener("click",function(e){
 var fc=e.target.closest&&e.target.closest("[data-fold-cat]");
 if(fc){e.preventDefault();e.stopPropagation();
  var _fcY=viewEl()?viewEl().scrollTop:0;
  var cat=fc.getAttribute("data-fold-cat");
  $$(".fold-rail .fold-cat-btn").forEach(function(b){
   b.classList.toggle("on",b===fc)});
  /* 多组同时展开（门禁2026-12-20）：只展开点中组，不收起别组，
     点中按钮原地不动；收起自己由左栏委托层 _railAcc 切换，
     内容仍只显点中分类（页面隔离不破） */
  $$(".fold-rail .fold-cat-subs").forEach(function(d){
   if(d.getAttribute("data-fold-subs")===cat)d.style.display="flex"});
  if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=cat;
  $$(".card.fold-card").forEach(function(c){
   c.style.display=c._foldCat===cat?"":"none"});
  $$("#view .card[data-foldcat]").forEach(function(c){
   c.style.display=c.getAttribute("data-foldcat")===cat?"":"none"});
  if(view==="finance"){
   var _frep=document.getElementById("repSec-finance");
   if(_frep)_frep.style.display=cat==="报表"?"":"none";
   if(window._gapPlace)_gapPlace()}
  if(view==="members"){
   var _rep=document.getElementById("repSec-member");
   if(_rep)_rep.style.display=cat==="报表"?"":"none";
   var _mr=document.getElementById("memberReport");
   if(_mr)_mr.style.display="none";
   var _rch=document.getElementById("memberRecharge");
   if(_rch)_rch.style.display=cat==="日常办理"?"":"none"}
  /* 点分类=单独页面：只展该分类第一张卡并展开，其余全藏；点子项换单张 */
  if(!((view==="members"||view==="finance")&&cat==="报表")){
   var _fcards=$$(".card.fold-card").filter(function(c){return c._foldCat===cat});
   if(_fcards.length){
    if(!window._foldSelKey)window._foldSelKey={};
    window._foldSelKey[view]=_fcards[0]._foldKey;
    _fcards.forEach(function(c,i){
     c.style.display=i===0?"":"none";if(i===0)setFold(c,true)});
    $$("#view .card[data-foldcat]").forEach(function(c){
     if(c.getAttribute("data-foldcat")===cat)c.style.display="none"});
    var _sub0=document.querySelector('.fold-rail [data-fold-subs="'+cat+'"] .cat-sub');
    $$(".fold-rail .cat-sub").forEach(function(b){b.classList.toggle("on",b===_sub0)})}}
  if(window._gapPlace)_gapPlace();
  /* 会员储值卡不许无条件置顶：只在储值页（储值套餐卡）显示 */
  if(view==="members"){
   var _hero=document.querySelector("#view .recharge-hero");
   var _shown=$$(".card.fold-card").filter(function(c){
    return c.style.display!=="none"})[0];
   if(_hero)_hero.style.display=((_shown&&_shown.id==="memberPacks")
    ||window._rcInlineMemberId)?"":"none"}
  if(viewEl()&&viewEl().scrollTop!==_fcY)viewEl().scrollTop=_fcY;
  centerRailSel();
  return}
 var cp=e.target.closest&&e.target.closest("[data-card-pick]");
 if(cp){
  var _pt0=cp.getAttribute("data-card-pick");
  /* 缓存的双名子项属于别的页：不拦截，交主处理切页，
     切完靠 _cardPickPending 落到这张卡 */
  if(cp.getAttribute("data-act")){
   var _curTitles=$$("#view .mod-layout>.mod-main .card.fold-card").map(function(c){
    return ((c.querySelector(".fold-head")||{}).textContent||"")
     .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()});
   if(_curTitles.indexOf(_pt0)<0){
    window._cardPickPending=_pt0;
    if(!window._cardPick)window._cardPick={};
    window._cardPick[cp.getAttribute("data-card-tab")]=_pt0;
    cp=null}}
  if(cp){e.preventDefault();e.stopPropagation();
  var _pt=cp.getAttribute("data-card-pick");
  var _pk=cp.getAttribute("data-card-tab");
  if(!window._cardPick)window._cardPick={};
  window._cardPick[_pk]=_pt;
  $$("#view .mod-layout>.mod-main .card.fold-card").forEach(function(c){
   if(c.parentElement.closest(".card.fold-card"))return;
   var t=((c.querySelector(".fold-head")||{}).textContent||"")
    .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   c.style.display=t===_pt?"":"none";setFold(c,true)});
  $$("#view .mod-layout>.cat-rail .cat-sub").forEach(function(b){
   b.classList.toggle("on",b===cp)});
  centerRailSel();
  return}}
 var _ns=e.target.closest&&e.target.closest(".cat-rail .cat-sub");
 if(_ns&&!_ns.hasAttribute("data-card-pick"))
  window._cardPickPending=_ns.getAttribute("data-full")||(_ns.textContent||"").trim();
 var fr=e.target.closest&&e.target.closest("[data-fold-rail]");
 if(fr){e.preventDefault();e.stopPropagation();
  var key=fr.getAttribute("data-fold-rail");
  if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=key;
  var card=$$(".card.fold-card").filter(function(c){return c._foldKey===key})[0];
  $$(".fold-rail .cat-sub").forEach(function(b){b.classList.toggle("on",b===fr)});
  if(card){if(card._foldCat){if(!window._foldCatSel)window._foldCatSel={};
     window._foldCatSel[view]=card._foldCat;
     $$(".fold-rail .fold-cat-btn").forEach(function(b){
      b.classList.toggle("on",b.getAttribute("data-fold-cat")===card._foldCat)})}
   var _wrap=card.closest&&card.closest("#customInSystem");
   if(_wrap){if(!window._nopSel)window._nopSel={};
     window._nopSel[view]="__custom";window._nopKeep=view;_wrap.style.display=""}
   $$(".card.fold-card").forEach(function(c){
     c.style.display=c===card?"":"none"});
   setFold(card,true);
   if(view==="members"){
    var _hero2=document.querySelector("#view .recharge-hero");
    if(_hero2)_hero2.style.display=(card.id==="memberPacks"
     ||window._rcInlineMemberId)?"":"none"}}
  centerRailSel();
  return}
 var fm=e.target.closest&&e.target.closest("[data-fold-move]");
 if(fm){e.preventDefault();e.stopPropagation();
  var card=fm.closest(".card.fold-card");if(!card)return;
  var dir=parseInt(fm.getAttribute("data-fold-move"),10);
  var sib=dir<0?card.previousElementSibling:card.nextElementSibling;
  while(sib&&!sib.classList.contains("fold-card"))
   sib=dir<0?sib.previousElementSibling:sib.nextElementSibling;
  if(sib){if(dir<0)card.parentNode.insertBefore(card,sib);
   else card.parentNode.insertBefore(sib,card);
   if(!S.foldOrder)S.foldOrder={};
   S.foldOrder[view]=$$(".card.fold-card").map(function(c){return c._foldKey});
   flushSave();toast(dir<0?"已上移":"已下移")}
  return}
 var st=e.target.closest&&e.target.closest("[data-menu-sort]");
 if(st){e.preventDefault();e.stopPropagation();
  var sk=st.getAttribute("data-menu-sort");
  _md.sortKey=_md.sortKey===sk?null:sk;render();return}
 var pinT=e.target.closest&&e.target.closest("[data-sort-pin],[data-sort-hide]");
 if(pinT){e.preventDefault();e.stopPropagation();
  var btn=pinT.closest("button"),pool=btn&&btn.parentElement;
  if(btn&&pool){
   if(pinT.hasAttribute("data-sort-pin")){
    pool.insertBefore(btn,pool.firstChild);menuSavePool(pool);render()}
   else{menuHideItem(pool.getAttribute("data-menu-key")||menuPoolKey(pool),
     menuItemKey(btn),(btn.textContent||"").trim().slice(0,24));render()}}
  return}
 var rp=e.target.closest&&e.target.closest("[data-menu-restore]");
 if(rp){e.preventDefault();e.stopPropagation();
  menuShowRestoreList(rp.getAttribute("data-menu-restore"),
   e.clientX,e.clientY);return}
 if(Date.now()<_md.suppress
  &&!(e.target.closest&&e.target.closest("#menuPinPop"))){
  e.preventDefault();e.stopPropagation()}},true);
/* 首页磁贴/顶部:抖动态里长按不拖松手也弹置顶 */
document.addEventListener("pointerdown",function(e){
 if(!_jig.mode||(e.button!==undefined&&e.button!==0))return;
 if(e.target.closest&&e.target.closest("#jiggleBar,.tile-tools,.jig-resize"))return;
 var hit=jigItemOf(e);if(!hit||hit.mode!==_jig.mode)return;
 var x=e.clientX,y=e.clientY,id=e.pointerId,el=hit.el,mode=hit.mode,t0=Date.now();
 var timer=setTimeout(function(){},0);clearTimeout(timer);
 var up=function(ev){
  if(ev.pointerId!==id)return;
  document.removeEventListener("pointerup",up,true);
  if(Date.now()-t0>=560&&_jig.drag&&!_jig.drag.moved){
   jigEndDrag();_md.suppress=Date.now()+400;
   menuShowPin(el,mode,ev.clientX,ev.clientY)}};
 document.addEventListener("pointerup",up,true)},true);
var _mdObsT=null;
function menuObserve(){
 var root=document.getElementById("view");if(!root||root._mdObs)return;
 root._mdObs=true;
 new MutationObserver(function(){
  clearTimeout(_mdObsT);
  _mdObsT=setTimeout(function(){try{applyMenuPools()}catch(_e){}},60)
 }).observe(root,{childList:true,subtree:true})}

/* 勾选/点选不跳页：按下瞬间锁定当前单独页和滚动位置，
   后面不管哪个处理函数重渲染，都停在这张页原地（自定义勾选对话框也一样） */
(function(){
 function lockPage(e){
  try{
   var t=e.target;if(!t||!t.closest)return;
   if(t.closest(".fold-rail,.cat-rail,.res-menu-tabs"))return;/* 点左栏是换页，不锁旧页 */
   var card=t.closest("#view .card.fold-card");
   if(card&&card._foldKey){
    if(!window._foldSelKey)window._foldSelKey={};
    window._foldSelKey[view]=card._foldKey;
    if(card._foldCat){if(!window._foldCatSel)window._foldCatSel={};
     window._foldCatSel[view]=card._foldCat}}
   window._stayScroll=viewEl()?viewEl().scrollTop:null;
   window._stayView=view;
  }catch(_e){}}
 document.addEventListener("pointerdown",lockPage,true);
 document.addEventListener("change",lockPage,true);
})();

/* 左类别：外框固定、导航顶头排，选中项不在栏内可见区才滚到刚好看见（只滚栏内） */
function centerRailSel(){
 try{$$(".cat-rail,.fold-rail,.res-menu-tabs").forEach(function(rail){
  var sel=rail.querySelector(".cat-sub.on")||rail.querySelector(".cat-btn.on,button.on");
  if(!sel)return;
  var key=sel.getAttribute("data-fold-rail")||sel.textContent;
  var storeKey=view+"|"+rail.className;
  if(!window._railScroll)window._railScroll={};
  var saved=window._railScroll[storeKey];
  if(!rail._scrollSaved){rail._scrollSaved=1;
   rail.addEventListener("scroll",function(){
    var cur=rail.querySelector(".cat-sub.on")||rail.querySelector(".cat-btn.on,button.on");
    window._railScroll[storeKey]={key:cur?(cur.getAttribute("data-fold-rail")||cur.textContent):key,
     top:rail.scrollTop,left:rail.scrollLeft}})}
  /* 点左栏不乱动：先恢复上次滚动位置，选中项看得见就绝不滚；
     真看不见才最小幅度滚到刚露头，不再跳到栏高1/3处 */
  try{if(typeof railSpacerApply==="function")railSpacerApply(rail)}catch(_e){}
  /* 刚点过左栏：锚定期内绝不恢复旧滚动位置、绝不为别处选中子项滚栏，
     不然迟到观察器一恢复旧 scrollTop，点中按钮窜出去几百像素 */
  if(window._railKeepUntil&&Date.now()<window._railKeepUntil){
   window._railScroll[storeKey]={key:key,top:rail.scrollTop,left:rail.scrollLeft};
   return}
  if(saved){rail.scrollTop=saved.top||0;rail.scrollLeft=saved.left||0}
  var rr=rail.getBoundingClientRect(),sr=sel.getBoundingClientRect();
  var _cz=sel.offsetHeight?sr.height/sel.offsetHeight:1;
  if(!_cz||_cz<0.5||_cz>2)_cz=1;
  if(rail.scrollWidth>rail.clientWidth+4&&rail.scrollHeight<=rail.clientHeight+4){
   if(sr.left<rr.left+10)rail.scrollLeft=Math.max(0,
    rail.scrollLeft+((sr.left-rr.left)-10)/_cz);
   else if(sr.right>rr.right-10)rail.scrollLeft=Math.max(0,
    rail.scrollLeft+((sr.right-rr.right)+10)/_cz);
   window._railScroll[storeKey]={key:key,top:rail.scrollTop,left:rail.scrollLeft};
   return}
  if(sr.top<rr.top+10)rail.scrollTop=Math.max(0,
   rail.scrollTop+((sr.top-rr.top)-10)/_cz);
  else if(sr.bottom>rr.bottom-10)rail.scrollTop=Math.max(0,
   rail.scrollTop+((sr.bottom-rr.bottom)+10)/_cz);
  window._railScroll[storeKey]={key:key,top:rail.scrollTop,left:rail.scrollLeft}});
 }catch(e){}}

/* ---------- 顶部窗口标签（罗夏 2026-12-19） ----------
   打开一个窗口不关、再打开另一个，上面并列显示打开过的窗口，
   点标签切回去（连滚动位置一起），星标置顶，× 关闭。
   窗口粒度：模块 + 模块内单独页（左栏分类/子项、库存单据、集团页、预订页、点菜桌）。 */
var WIN_MOD_NAMES={home:"工作台",biz:"营业",fast:"快餐",reserve:"预订",call:"等位",
 delivery:"外卖",members:"会员",marketing:"营销活动",store:"店面设置",miniapp:"小程序",
 stock:"库存",finance:"财务",reports:"报表",people:"人员",group:"集团管理",
 smart:"智能中心",devices:"设备",printers:"打印",tools:"工具",chat:"通讯中心",
 system:"系统设置",bills:"账单",holds:"挂单",data:"营业数据",boss:"老板AI管家",
 security:"安全防护",monitor:"网络监控",bakery:"烘焙",waiter:"服务员",service:"服务"};
var WIN_RES_NAMES={resMap:"前台迎宾",resNew:"新增预订",resList:"预订列表",resCal:"预订日历",
 resIdle:"闲钟",resConflict:"防撞单",resRemind:"客情提醒",resCust:"客户档案",resMoney:"押金签单",
 resSalesMgr:"销售经理",resSales:"销售管理",resTask:"任务中心",resRisk:"宴会风控",
 resBanquetBook:"宴会预订",resBanquetMenu:"宴会菜单",resBanquetSched:"宴会排期",
 resBanquetFollow:"宴会跟进",resInvite:"邀请触达",resCall:"来电",resSms:"预订短信",
 resReport:"预订报表",resTableCfg:"预订桌台设置",resCfg:"预订设置"};
var WIN_GRP_NAMES={overview:"集团总览",stores:"门店",org:"组织管控",menu:"统一菜单",
 recipe:"集团菜谱",publish:"下发中心",members:"会员互通",marketing:"统一营销",
 stock:"库存采购",supply:"供应链",people:"人员设置",chat:"集团通讯",inspect:"巡检预警",
 settle:"资金结算",account:"集团账号"};
var WIN_DEV_NAMES={printer:"打印机",netmon:"网络监控",scale:"电子秤",drawer:"钱箱",
 scanner:"扫码设备",display:"客显",card:"读卡器",bigscreen:"大屏",caller:"来电显示"};
var _winTabs=[],_winActive="",_winScrollBound=false;
function winStockLabel(v){
 if(v==="report")return (typeof repSubByCat!=="undefined"&&repSubByCat.stock)||"库存报表";
 if(typeof STOCK_CATS!=="undefined")
  for(var i=0;i<STOCK_CATS.length;i++)
   for(var j=0;j<STOCK_CATS[i][1].length;j++)
    if(STOCK_CATS[i][1][j][0]===v)return STOCK_CATS[i][1][j][1];
 return v}
function winCur(){
 if(typeof merchantLoggedStore!=="function"||!merchantLoggedStore())return null;
 if(view==="join"||view==="apply")return null;
 var mod=WIN_MOD_NAMES[view]||view,label=mod,sub="",r={view:view};
 if(view==="home"){label="工作台"}
 else if(view==="biz"&&curTable){
  var t=(typeof tableById==="function")?tableById(curTable):null;
  sub="table:"+curTable;label="点菜·"+(t?t.name:"桌台");r.curTable=curTable}
 else if(view==="stock"&&typeof stockTab!=="undefined"){
  sub="stock:"+stockTab+(stockTab==="report"
   ?":"+((typeof repSubByCat!=="undefined"&&repSubByCat.stock)||"")
     +":"+((window._stkRepSet)||""):"");
  label=winStockLabel(stockTab);
  r.stockTab=stockTab;r.stkRep=(typeof repSubByCat!=="undefined")?repSubByCat.stock:"";
  r.stkRepSet=window._stkRepSet||""}
 else if(view==="group"&&typeof grpTab!=="undefined"){
  sub="grp:"+grpTab+(grpTab==="report"
   ?":"+((typeof repSubByCat!=="undefined"&&repSubByCat.group)||""):"");
  label=grpTab==="report"
   ?((typeof repSubByCat!=="undefined"&&repSubByCat.group)||"集团报表")
   :(WIN_GRP_NAMES[grpTab]||grpTab);
  r.grpTab=grpTab;r.grpRep=(typeof repSubByCat!=="undefined")?repSubByCat.group:""}
 else if(view==="reserve"&&window._resSel){
  sub="res:"+window._resSel;label=WIN_RES_NAMES[window._resSel]||"预订";
  r.resSel=window._resSel;r.resGroup=window._resGroupOpen||""}
 else if(view==="devices"&&typeof deviceTab!=="undefined"){
  sub="dev:"+deviceTab;label=WIN_DEV_NAMES[deviceTab]||mod;r.deviceTab=deviceTab}
 else{
  var cat=(window._foldCatSel||{})[view]||"";
  var card=null,cards=$$("#view .card.fold-card");
  var keep=(window._foldSelKey||{})[view];
  card=cards.filter(function(c){return c._foldKey===keep
    &&c.style.display!=="none"})[0]
   ||cards.filter(function(c){return c.style.display!=="none"
    &&c.offsetParent!==null&&c._foldTitle})[0];
  if(card&&card._foldKey){
   sub="fold:"+card._foldKey;
   label=(card._foldTitle||cat||mod).replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()||mod;
   if(label==="设置"||label==="报表")label=mod+label;
   r.foldCat=card._foldCat||cat;r.foldKey=card._foldKey}
  else if(cat){sub="cat:"+cat;label=(cat==="设置"||cat==="报表")?mod+cat:cat;
   r.foldCat=cat}}
 return {key:view+"|"+sub,label:label,mod:mod,restore:r}}
function winTabsRender(){
 var bar=document.getElementById("winTabs");if(!bar)return;
 var show=_winTabs.length>1||(_winTabs.length===1&&_winActive!=="home|");
 bar.className=show?"show":"";
 if(!show){bar.innerHTML="";return}
 bar.innerHTML=_winTabs.map(function(t){
  var on=t.key===_winActive;
  return '<div class="win-tab'+(on?" on":"")+'" role="tab" aria-selected="'+on+'"'
   +' data-win-act="tab" data-win-key="'+esc(t.key)+'" title="'+esc(t.mod+" · "+t.label)+'">'
   +'<span class="wt-label">'+esc(t.label)+'</span>'
   +'<button type="button" class="wt-pin'+(t.pin?" on":"")+'" data-win-act="pin"'
   +' data-win-key="'+esc(t.key)+'" title="'+(t.pin?"取消置顶":"置顶")+'"'
   +' aria-label="'+(t.pin?"取消置顶":"置顶")+'">'+(t.pin?"★":"☆")+'</button>'
   +(t.key==="home|"?""
     :'<button type="button" class="wt-close" data-win-act="close"'
      +' data-win-key="'+esc(t.key)+'" title="关闭这个窗口" aria-label="关闭">✕</button>')
   +'</div>'}).join("");
 var act=bar.querySelector(".win-tab.on");
 if(act){var _bl=act.offsetLeft,_br=_bl+act.offsetWidth;
  if(_bl<bar.scrollLeft)bar.scrollLeft=_bl;
  else if(_br>bar.scrollLeft+bar.clientWidth)bar.scrollLeft=_br-bar.clientWidth}}
function winTabsSync(){
 var bar=document.getElementById("winTabs");if(!bar)return;
 if(!_winScrollBound){_winScrollBound=true;
  var ve=viewEl();
  if(ve)ve.addEventListener("scroll",function(){
   var t=_winTabs.filter(function(x){return x.key===_winActive})[0];
   if(t)t.scroll=ve.scrollTop},{passive:true});
  bar.addEventListener("wheel",function(e){
   if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
    bar.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
 /* 窗口标签只留在库存里，其他模块不显示（罗夏 2026-12-19） */
 if(view!=="stock"){
  _winTabs=_winTabs.filter(function(t){
   return t.key==="home|"||t.key.indexOf("stock|")===0});
  _winActive="";bar.className="";bar.innerHTML="";return}
 var cur=winCur();
 if(!cur){_winTabs=[];_winActive="";winTabsRender();return}
 if(!_winTabs.some(function(t){return t.key==="home|"}))
  _winTabs.unshift({key:"home|",label:"工作台",mod:"工作台",
   restore:{view:"home"},pin:true,scroll:0});
 var ex=_winTabs.filter(function(t){return t.key===cur.key})[0];
 if(ex){ex.label=cur.label;ex.mod=cur.mod;ex.restore=cur.restore}
 else{
  _winTabs.push({key:cur.key,label:cur.label,mod:cur.mod,
   restore:cur.restore,pin:false,scroll:0});
  while(_winTabs.length>12){
   var di=_winTabs.findIndex(function(t){
    return !t.pin&&t.key!==cur.key&&t.key!=="home|"});
   if(di<0)break;_winTabs.splice(di,1)}}
 _winActive=cur.key;
 winTabsRender()}
function winTabGo(t){
 if(!t)return;
 var cur=_winTabs.filter(function(x){return x.key===_winActive})[0];
 if(cur&&viewEl())cur.scroll=viewEl().scrollTop;
 var r=t.restore||{};
 view=r.view||"home";
 curTable=(view==="biz"&&r.curTable)?r.curTable:null;
 if(view!=="biz"){mergeMode="";mergeSel=[]}
 if(r.stockTab&&typeof stockTab!=="undefined"){stockTab=r.stockTab;
  if(r.stkRep&&typeof repSubByCat!=="undefined")repSubByCat.stock=r.stkRep;
  if(r.stkRepSet)window._stkRepSet=r.stkRepSet}
 if(r.grpTab&&typeof grpTab!=="undefined"){grpTab=r.grpTab;
  if(r.grpRep&&typeof repSubByCat!=="undefined")repSubByCat.group=r.grpRep}
 if(r.resSel){window._resSel=r.resSel;
  if(r.resGroup)window._resGroupOpen=r.resGroup}
 if(r.deviceTab&&typeof deviceTab!=="undefined")deviceTab=r.deviceTab;
 if(r.foldCat){if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=r.foldCat}
 if(r.foldKey){if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=r.foldKey}
 render();
 if(viewEl())viewEl().scrollTop=t.scroll||0;
 winTabsSync()}
function winTabClose(key){
 var i=_winTabs.findIndex(function(t){return t.key===key});
 if(i<0||key==="home|")return;
 var wasActive=key===_winActive;
 _winTabs.splice(i,1);
 if(wasActive){
  var next=_winTabs[Math.min(i,_winTabs.length-1)]||_winTabs[0];
  winTabGo(next)}
 else winTabsRender()}
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-win-act]");
 if(el){
  var key=el.getAttribute("data-win-key");
  var t=_winTabs.filter(function(x){return x.key===key})[0];
  var act=el.getAttribute("data-win-act");
  if(act==="close"){e.preventDefault();e.stopPropagation();winTabClose(key);return}
  if(act==="pin"){e.preventDefault();e.stopPropagation();
   if(t&&key!=="home|"){t.pin=!t.pin;
    _winTabs.sort(function(a,b){
     return (b.pin?1:0)-(a.pin?1:0)
      ||(a.key==="home|"?-1:b.key==="home|"?1:0)});
    winTabsRender()}return}
  if(act==="tab"&&key!==_winActive){winTabGo(t);return}
  return}
 /* 左栏分类/子项、预订页等点击不走 render，点完补同步一次标签 */
 setTimeout(function(){try{winTabsSync()}catch(_e){}},40)},true);

/* 桌台卡文字真自适应：cqi 缩放后再按实际字长逐行量宽，长桌号/长信息自动再缩小，
   一行显示、不换行、不出卡右边缘、不用省略号切字（罗夏 2026-12-19） */
function fitTableCards(){
 try{
  var _fmin=5;
  var shrink=function(el,avail){
   if(!el||!(avail>20))return;
   el.style.fontSize="";
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){c.style.fontSize=""});
   var w=el.scrollWidth;if(!(w>avail+1))return;
   var fs=parseFloat(getComputedStyle(el).fontSize)||14;
   var nf=Math.max(_fmin,Math.floor(fs*avail/w*10)/10);
   el.style.fontSize=nf+"px";
   if(el.scrollWidth>avail+1&&nf>_fmin-0.5){nf=Math.max(_fmin-0.5,Math.floor(nf*avail/el.scrollWidth*10)/10);el.style.fontSize=nf+"px"}
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){
    if(c.closest(".tbl-scroll")&&!c.closest(".island-static"))return;
    var cfs=parseFloat(getComputedStyle(c).fontSize)||fs;
    c.style.fontSize=Math.max(_fmin,Math.floor(cfs*avail/w*10)/10)+"px"})};
  document.querySelectorAll(".grid-tables .table-card,.res-table").forEach(function(card){
   var cs=getComputedStyle(card);
   var inner=card.clientWidth-parseFloat(cs.paddingLeft||0)-parseFloat(cs.paddingRight||0);
   if(!(inner>30))return;
   card.querySelectorAll(".tbl-info-text,.tbl-scroll").forEach(function(x){x.style.fontSize=""});
   var head=card.querySelector(".tbl-head");
   if(head){
    var shape=head.querySelector(".shape"),name=head.querySelector(".tbl-name");
    if(shape){shape.style.width="";shape.style.height="";shape.style.fontSize=""}
    if(name){
     var gap=parseFloat(getComputedStyle(head).gap||0)||0;
     var avail=inner-(shape?shape.offsetWidth+gap:0);
     shrink(name,avail);
     if(shape&&name.scrollWidth>avail+1){
      var sw=Math.max(20,Math.floor(shape.offsetWidth*avail/Math.max(1,name.scrollWidth)));
      shape.style.width=sw+"px";shape.style.height=sw+"px";
      shape.style.fontSize=Math.max(10,Math.floor(sw*0.48))+"px";
      shrink(name,inner-sw-gap)}}}
   card.querySelectorAll(".tbl-body>div:not(.tbl-info-text):not(.tbl-expand-extra),.tbl-body>.muted,.tbl-body>.money,.rt-sub,.rt-detail,.rt-pre,.tbl-checkout span").forEach(function(el){
    if(el.classList.contains("tbl-scroll")){shrink(el,inner);return}
    shrink(el,inner)});
   /* 预订卡首行：桌号+状态徽标一行不出边 */
   if(card.classList.contains("res-table")){
    var b=card.querySelector("b"),bd=card.querySelector(".badge");
    if(b&&bd&&b.parentElement===card){
     var tot=b.offsetWidth+bd.offsetWidth+8;
     if(tot>inner){var r=inner/tot;
      [b,bd].forEach(function(el){var fs=parseFloat(getComputedStyle(el).fontSize)||14;
       el.style.fontSize=Math.max(_fmin,Math.floor(fs*r*10)/10)+"px"})}}}}
  )
 }catch(e){}}
if(!window._tblFitResize){window._tblFitResize=1;
 var _tfr=null;window.addEventListener("resize",function(){
  clearTimeout(_tfr);_tfr=setTimeout(fitTableCards,120)})}
