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
/* split-gpt: applyMenuPools 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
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
function __fsc105698(__fsL105697){
__fsL105697.toHex=function toHex(c){var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c||"");
  if(!m)return "#ffffff";
  return "#"+[m[1],m[2],m[3]].map(function(v){
   return ("0"+(+v).toString(16)).slice(-2)}).join("")};
__fsL105697.upd=function upd(){
  var f=_md.pinFor,k2=menuPinTargetKeys(f);if(!f||!k2)return;
  var key=menuStyleKey(k2.poolKey,k2.itemKey);
  var cur=menuStyleMap()[key]||{};
  cur.bg=__fsL105697.p.querySelector("#mpBg").value;
  cur.fg=__fsL105697.p.querySelector("#mpFg").value;
  cur.scale=(+__fsL105697.p.querySelector("#mpScale").value||100)/100;
  menuStyleMap()[key]=cur;
  __fsL105697.p.querySelector("#mpScaleN").textContent=Math.round(cur.scale*100)+"%";
  menuApplyItemStyle(f.el,k2.poolKey,k2.itemKey);flushSave()};
}
function __fsc105699(__fsL105697){
__fsL105697.p=(menuPinPop());
_md.pinFor={el:__fsL105697.el,pool:__fsL105697.pool};
__fsL105697.keys=(menuPinTargetKeys(_md.pinFor));
__fsL105697.st=((__fsL105697.keys&&menuStyleMap()[menuStyleKey(__fsL105697.keys.poolKey,__fsL105697.keys.itemKey)])||{});
__fsL105697.cs=(null);
try{__fsL105697.cs=getComputedStyle(__fsL105697.el)}catch(_e){}
__fsL105697.bg=(__fsL105697.st.bg||__fsL105697.toHex(__fsL105697.cs&&__fsL105697.cs.backgroundColor));__fsL105697.fg=(__fsL105697.st.fg||__fsL105697.toHex(__fsL105697.cs&&__fsL105697.cs.color));
__fsL105697.sc=(Math.round((__fsL105697.st.scale||1)*100));
__fsL105697.p.innerHTML='<button type="button" id="menuPinBtn">置顶</button>'
  +'<div class="mp-row"><span>背景色</span><input type="color" id="mpBg" value="'+__fsL105697.bg+'">'
  +'<span>文字色</span><input type="color" id="mpFg" value="'+__fsL105697.fg+'"></div>'
  +'<div class="mp-row"><span>大小</span><input type="range" id="mpScale" min="70" max="150" step="5" value="'+__fsL105697.sc+'">'
  +'<b id="mpScaleN">'+__fsL105697.sc+'%</b></div>'
  +'<button type="button" id="menuStyleReset" class="menu-hide-btn">恢复默认颜色大小</button>'
  +(menuCanHide()?'<button type="button" id="menuHideBtn" class="menu-hide-btn">隐藏不显示</button>'
   +'<button type="button" id="menuDelBtn" class="menu-del-btn">删除（可恢复）</button>':"");
__fsL105697.p.style.left=Math.max(8,Math.min(__fsL105697.x,window.innerWidth-260))+"px";
__fsL105697.p.style.top=Math.max(8,Math.min(__fsL105697.y+10,window.innerHeight-340))+"px";
__fsL105697.p.classList.add("show");
["#mpBg","#mpFg","#mpScale"].forEach(function(sel){
  var inp=__fsL105697.p.querySelector(sel);
  if(inp){inp.addEventListener("input",__fsL105697.upd);
   inp.addEventListener("pointerdown",function(e){e.stopPropagation()})}})
}
function menuShowPin(el,pool,x,y){var __fsL105697={__this:this,__args:arguments};__fsL105697.el=el;__fsL105697.pool=pool;__fsL105697.x=x;__fsL105697.y=y;var __hs=[__fsc105698,__fsc105699];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105697);if(__o&&__o.__r)return __o.v}}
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
function __fsc105701(__fsL105700){
__fsL105700.lp=(_md.lp);
if(!_md.drag&&__fsL105700.lp&&__fsL105700.e.pointerId===__fsL105700.lp.id&&__fsL105700.lp.armed
  &&Math.abs(__fsL105700.e.clientX-__fsL105700.lp.x)+Math.abs(__fsL105700.e.clientY-__fsL105700.lp.y)>28){
  clearTimeout(__fsL105700.lp.timer);
  __fsL105700.r0=(__fsL105700.lp.el.getBoundingClientRect());
  _md.drag={el:__fsL105700.lp.el,pool:__fsL105700.lp.pool,id:__fsL105700.lp.id,sx:__fsL105700.lp.x,sy:__fsL105700.lp.y,
   ox:__fsL105700.r0.left,oy:__fsL105700.r0.top,moved:true};
  __fsL105700.lp.el.classList.remove("menu-drag-armed");
  __fsL105700.lp.el.classList.add("menu-dragging");
  _md.lp=null;__fsL105700.lp=null}
}
function __fsc105702(__fsL105700){
if(_md.drag&&__fsL105700.e.pointerId===_md.drag.id){
  __fsL105700.e.preventDefault();
  __fsL105700.d=(_md.drag);__fsL105700.dx=(__fsL105700.e.clientX-__fsL105700.d.sx);__fsL105700.dy=(__fsL105700.e.clientY-__fsL105700.d.sy);
  if(Math.abs(__fsL105700.dx)+Math.abs(__fsL105700.dy)>4)__fsL105700.d.moved=true;
  __fsL105700.items=(menuPoolItems(__fsL105700.d.pool));
  for(__fsL105700.i=(0);__fsL105700.i<__fsL105700.items.length;__fsL105700.i++){
   __fsL105700.sib=(__fsL105700.items[__fsL105700.i]);if(__fsL105700.sib===__fsL105700.d.el)continue;
   __fsL105700.r=(__fsL105700.sib.getBoundingClientRect());
   if(!__fsL105700.r.width||__fsL105700.e.clientY<__fsL105700.r.top-14||__fsL105700.e.clientY>__fsL105700.r.bottom+14)continue;
   __fsL105700.after=(!!(__fsL105700.d.el.compareDocumentPosition(__fsL105700.sib)&Node.DOCUMENT_POSITION_FOLLOWING));
   if(__fsL105700.e.clientX<__fsL105700.r.left+__fsL105700.r.width/2&&!__fsL105700.after){__fsL105700.d.pool.insertBefore(__fsL105700.d.el,__fsL105700.sib);break}
   if(__fsL105700.e.clientX>=__fsL105700.r.left+__fsL105700.r.width/2&&__fsL105700.after){__fsL105700.d.pool.insertBefore(__fsL105700.d.el,__fsL105700.sib.nextSibling);break}}
  __fsL105700.d.el.style.transform="";
  __fsL105700.cur=(__fsL105700.d.el.getBoundingClientRect());
  __fsL105700.d.el.style.transform="translate("+(__fsL105700.d.ox+__fsL105700.dx-__fsL105700.cur.left)+"px,"+(__fsL105700.d.oy+__fsL105700.dy-__fsL105700.cur.top)+"px) scale(1.05)";
  return {__r:1,v:undefined};}
}
function __fsc105703(__fsL105700){
if(!__fsL105700.lp||__fsL105700.e.pointerId!==__fsL105700.lp.id)return {__r:1,v:undefined};
__fsL105700.dist=(Math.abs(__fsL105700.e.clientX-__fsL105700.lp.x)+Math.abs(__fsL105700.e.clientY-__fsL105700.lp.y));
if(!__fsL105700.lp.armed&&__fsL105700.dist>14){clearTimeout(__fsL105700.lp.timer);_md.lp=null}
}
document.addEventListener("pointermove",function (e){var __fsL105700={__this:this,__args:arguments};__fsL105700.e=e;var __hs=[__fsc105701,__fsc105702,__fsc105703];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105700);if(__o&&__o.__r)return __o.v}},{passive:false,capture:true});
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
function __fsc105705(__fsL105704){
__fsL105704.e.preventDefault();
__fsL105704.e.stopPropagation();
__fsL105704._fcY=(viewEl()?viewEl().scrollTop:0);
__fsL105704.cat=(__fsL105704.fc.getAttribute("data-fold-cat"));
$$(".fold-rail .fold-cat-btn").forEach(function(b){
   b.classList.toggle("on",b===__fsL105704.fc)});
$$(".fold-rail .fold-cat-subs").forEach(function(d){
   if(d.getAttribute("data-fold-subs")===__fsL105704.cat)d.style.display="flex"});
if(!window._foldCatSel)window._foldCatSel={};
window._foldCatSel[view]=__fsL105704.cat;
$$(".card.fold-card").forEach(function(c){
   c.style.display=c._foldCat===__fsL105704.cat?"":"none"});
$$("#view .card[data-foldcat]").forEach(function(c){
   c.style.display=c.getAttribute("data-foldcat")===__fsL105704.cat?"":"none"});
if(view==="finance"){
   __fsL105704._frep=(document.getElementById("repSec-finance"));
   if(__fsL105704._frep)__fsL105704._frep.style.display=__fsL105704.cat==="报表"?"":"none";
   if(window._gapPlace)_gapPlace()}
if(view==="members"){
   __fsL105704._rep=(document.getElementById("repSec-member"));
   if(__fsL105704._rep)__fsL105704._rep.style.display=__fsL105704.cat==="报表"?"":"none";
   __fsL105704._mr=(document.getElementById("memberReport"));
   if(__fsL105704._mr)__fsL105704._mr.style.display="none";
   __fsL105704._rch=(document.getElementById("memberRecharge"));
   if(__fsL105704._rch)__fsL105704._rch.style.display=__fsL105704.cat==="日常办理"?"":"none"}
}
function __fsc105706(__fsL105704){
if(!((view==="members"||view==="finance")&&__fsL105704.cat==="报表")){
   __fsL105704._fcards=($$(".card.fold-card").filter(function(c){return c._foldCat===__fsL105704.cat}));
   if(__fsL105704._fcards.length){
    if(!window._foldSelKey)window._foldSelKey={};
    window._foldSelKey[view]=__fsL105704._fcards[0]._foldKey;
    __fsL105704._fcards.forEach(function(c,i){
     c.style.display=i===0?"":"none";if(i===0)setFold(c,true)});
    $$("#view .card[data-foldcat]").forEach(function(c){
     if(c.getAttribute("data-foldcat")===__fsL105704.cat)c.style.display="none"});
    __fsL105704._sub0=(document.querySelector('.fold-rail [data-fold-subs="'+__fsL105704.cat+'"] .cat-sub'));
    $$(".fold-rail .cat-sub").forEach(function(b){b.classList.toggle("on",b===__fsL105704._sub0)})}}
if(window._gapPlace)_gapPlace();
if(view==="members"){
   __fsL105704._hero=(document.querySelector("#view .recharge-hero"));
   __fsL105704._shown=($$(".card.fold-card").filter(function(c){
    return c.style.display!=="none"})[0]);
   if(__fsL105704._hero)__fsL105704._hero.style.display=((__fsL105704._shown&&__fsL105704._shown.id==="memberPacks")
    ||window._rcInlineMemberId)?"":"none"}
}
function __fsc105707(__fsL105704){
if(viewEl()&&viewEl().scrollTop!==__fsL105704._fcY)viewEl().scrollTop=__fsL105704._fcY;
centerRailSel();
return {__r:1,v:undefined};
}
function __fsc105709(__fsL105704){
__fsL105704.fc=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("[data-fold-cat]"));
if(__fsL105704.fc){var __fso105708=__fsc105705(__fsL105704);if(!__fso105708)__fso105708=__fsc105706(__fsL105704);if(!__fso105708)__fso105708=__fsc105707(__fsL105704);if(__fso105708&&(__fso105708.__r||__fso105708.__b||__fso105708.__c))return __fso105708;}
__fsL105704.cp=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("[data-card-pick]"));
}
function __fsc105710(__fsL105704){
if(__fsL105704.cp){
  __fsL105704._pt0=(__fsL105704.cp.getAttribute("data-card-pick"));
  /* 缓存的双名子项属于别的页：不拦截，交主处理切页，
     切完靠 _cardPickPending 落到这张卡 */
  if(__fsL105704.cp.getAttribute("data-act")){
   __fsL105704._curTitles=($$("#view .mod-layout>.mod-main .card.fold-card").map(function(c){
    return ((c.querySelector(".fold-head")||{}).textContent||"")
     .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()}));
   if(__fsL105704._curTitles.indexOf(__fsL105704._pt0)<0){
    window._cardPickPending=__fsL105704._pt0;
    if(!window._cardPick)window._cardPick={};
    window._cardPick[__fsL105704.cp.getAttribute("data-card-tab")]=__fsL105704._pt0;
    __fsL105704.cp=null}}
  if(__fsL105704.cp){__fsL105704.e.preventDefault();__fsL105704.e.stopPropagation();
  __fsL105704._pt=(__fsL105704.cp.getAttribute("data-card-pick"));
  __fsL105704._pk=(__fsL105704.cp.getAttribute("data-card-tab"));
  if(!window._cardPick)window._cardPick={};
  window._cardPick[__fsL105704._pk]=__fsL105704._pt;
  $$("#view .mod-layout>.mod-main .card.fold-card").forEach(function(c){
   if(c.parentElement.closest(".card.fold-card"))return;
   var t=((c.querySelector(".fold-head")||{}).textContent||"")
    .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   c.style.display=t===__fsL105704._pt?"":"none";setFold(c,true)});
  $$("#view .mod-layout>.cat-rail .cat-sub").forEach(function(b){
   b.classList.toggle("on",b===__fsL105704.cp)});
  centerRailSel();
  return {__r:1,v:undefined};}}
__fsL105704._ns=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest(".cat-rail .cat-sub"));
}
function __fsc105711(__fsL105704){
if(__fsL105704._ns&&!__fsL105704._ns.hasAttribute("data-card-pick"))
  window._cardPickPending=__fsL105704._ns.getAttribute("data-full")||(__fsL105704._ns.textContent||"").trim();
__fsL105704.fr=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("[data-fold-rail]"));
}
function __fsc105712(__fsL105704){
if(__fsL105704.fr){__fsL105704.e.preventDefault();__fsL105704.e.stopPropagation();
  __fsL105704.key=(__fsL105704.fr.getAttribute("data-fold-rail"));
  if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=__fsL105704.key;
  __fsL105704.card=($$(".card.fold-card").filter(function(c){return c._foldKey===__fsL105704.key})[0]);
  $$(".fold-rail .cat-sub").forEach(function(b){b.classList.toggle("on",b===__fsL105704.fr)});
  if(__fsL105704.card){if(__fsL105704.card._foldCat){if(!window._foldCatSel)window._foldCatSel={};
     window._foldCatSel[view]=__fsL105704.card._foldCat;
     $$(".fold-rail .fold-cat-btn").forEach(function(b){
      b.classList.toggle("on",b.getAttribute("data-fold-cat")===__fsL105704.card._foldCat)})}
   __fsL105704._wrap=(__fsL105704.card.closest&&__fsL105704.card.closest("#customInSystem"));
   if(__fsL105704._wrap){if(!window._nopSel)window._nopSel={};
     window._nopSel[view]="__custom";window._nopKeep=view;__fsL105704._wrap.style.display=""}
   $$(".card.fold-card").forEach(function(c){
     c.style.display=c===__fsL105704.card?"":"none"});
   setFold(__fsL105704.card,true);
   if(view==="members"){
    __fsL105704._hero2=(document.querySelector("#view .recharge-hero"));
    if(__fsL105704._hero2)__fsL105704._hero2.style.display=(__fsL105704.card.id==="memberPacks"
     ||window._rcInlineMemberId)?"":"none"}}
  centerRailSel();
  return {__r:1,v:undefined};}
__fsL105704.fm=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("[data-fold-move]"));
}
function __fsc105713(__fsL105704){
if(__fsL105704.fm){__fsL105704.e.preventDefault();__fsL105704.e.stopPropagation();
  __fsL105704.card=(__fsL105704.fm.closest(".card.fold-card"));if(!__fsL105704.card)return {__r:1,v:undefined};
  __fsL105704.dir=(parseInt(__fsL105704.fm.getAttribute("data-fold-move"),10));
  __fsL105704.sib=(__fsL105704.dir<0?__fsL105704.card.previousElementSibling:__fsL105704.card.nextElementSibling);
  while(__fsL105704.sib&&!__fsL105704.sib.classList.contains("fold-card"))
   __fsL105704.sib=__fsL105704.dir<0?__fsL105704.sib.previousElementSibling:__fsL105704.sib.nextElementSibling;
  if(__fsL105704.sib){if(__fsL105704.dir<0)__fsL105704.card.parentNode.insertBefore(__fsL105704.card,__fsL105704.sib);
   else __fsL105704.card.parentNode.insertBefore(__fsL105704.sib,__fsL105704.card);
   if(!S.foldOrder)S.foldOrder={};
   S.foldOrder[view]=$$(".card.fold-card").map(function(c){return c._foldKey});
   flushSave();toast(__fsL105704.dir<0?"已上移":"已下移")}
  return {__r:1,v:undefined};}
__fsL105704.st=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("[data-menu-sort]"));
if(__fsL105704.st){__fsL105704.e.preventDefault();__fsL105704.e.stopPropagation();
  __fsL105704.sk=(__fsL105704.st.getAttribute("data-menu-sort"));
  _md.sortKey=_md.sortKey===__fsL105704.sk?null:__fsL105704.sk;render();return {__r:1,v:undefined};}
__fsL105704.pinT=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("[data-sort-pin],[data-sort-hide]"));
}
function __fsc105714(__fsL105704){
if(__fsL105704.pinT){__fsL105704.e.preventDefault();__fsL105704.e.stopPropagation();
  __fsL105704.btn=(__fsL105704.pinT.closest("button"));__fsL105704.pool=(__fsL105704.btn&&__fsL105704.btn.parentElement);
  if(__fsL105704.btn&&__fsL105704.pool){
   if(__fsL105704.pinT.hasAttribute("data-sort-pin")){
    __fsL105704.pool.insertBefore(__fsL105704.btn,__fsL105704.pool.firstChild);menuSavePool(__fsL105704.pool);render()}
   else{menuHideItem(__fsL105704.pool.getAttribute("data-menu-key")||menuPoolKey(__fsL105704.pool),
     menuItemKey(__fsL105704.btn),(__fsL105704.btn.textContent||"").trim().slice(0,24));render()}}
  return {__r:1,v:undefined};}
__fsL105704.rp=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("[data-menu-restore]"));
if(__fsL105704.rp){__fsL105704.e.preventDefault();__fsL105704.e.stopPropagation();
  menuShowRestoreList(__fsL105704.rp.getAttribute("data-menu-restore"),
   __fsL105704.e.clientX,__fsL105704.e.clientY);return {__r:1,v:undefined};}
if(Date.now()<_md.suppress
  &&!(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("#menuPinPop"))){
  __fsL105704.e.preventDefault();__fsL105704.e.stopPropagation()}
}
document.addEventListener("click",function (e){var __fsL105704={__this:this,__args:arguments};__fsL105704.e=e;var __hs=[__fsc105709,__fsc105710,__fsc105711,__fsc105712,__fsc105713,__fsc105714];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105704);if(__o&&__o.__r)return __o.v}},true);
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
function __fsc105718(__fsL105715){
__fsL105715.sel=(__fsL105715.rail.querySelector(".cat-sub.on")||__fsL105715.rail.querySelector(".cat-btn.on,button.on"));
if(!__fsL105715.sel)return {__r:1,v:undefined};
__fsL105715.key=(__fsL105715.sel.getAttribute("data-fold-rail")||__fsL105715.sel.textContent);
__fsL105715.storeKey=(view+"|"+__fsL105715.rail.className);
if(!window._railScroll)window._railScroll={};
__fsL105715.saved=(window._railScroll[__fsL105715.storeKey]);
if(!__fsL105715.rail._scrollSaved){__fsL105715.rail._scrollSaved=1;
   __fsL105715.rail.addEventListener("scroll",function(){
    var cur=__fsL105715.rail.querySelector(".cat-sub.on")||__fsL105715.rail.querySelector(".cat-btn.on,button.on");
    window._railScroll[__fsL105715.storeKey]={key:cur?(cur.getAttribute("data-fold-rail")||cur.textContent):__fsL105715.key,
     top:__fsL105715.rail.scrollTop,left:__fsL105715.rail.scrollLeft}})}
try{if(typeof railSpacerApply==="function")railSpacerApply(__fsL105715.rail)}catch(_e){}
if(window._railKeepUntil&&Date.now()<window._railKeepUntil){
   window._railScroll[__fsL105715.storeKey]={key:__fsL105715.key,top:__fsL105715.rail.scrollTop,left:__fsL105715.rail.scrollLeft};
   return {__r:1,v:undefined};}
}
function __fsc105719(__fsL105715){
if(__fsL105715.saved){__fsL105715.rail.scrollTop=__fsL105715.saved.top||0;__fsL105715.rail.scrollLeft=__fsL105715.saved.left||0}
__fsL105715.rr=(__fsL105715.rail.getBoundingClientRect());__fsL105715.sr=(__fsL105715.sel.getBoundingClientRect());
__fsL105715._cz=(__fsL105715.sel.offsetHeight?__fsL105715.sr.height/__fsL105715.sel.offsetHeight:1);
if(!__fsL105715._cz||__fsL105715._cz<0.5||__fsL105715._cz>2)__fsL105715._cz=1;
if(__fsL105715.rail.scrollWidth>__fsL105715.rail.clientWidth+4&&__fsL105715.rail.scrollHeight<=__fsL105715.rail.clientHeight+4){
   if(__fsL105715.sr.left<__fsL105715.rr.left+10)__fsL105715.rail.scrollLeft=Math.max(0,
    __fsL105715.rail.scrollLeft+((__fsL105715.sr.left-__fsL105715.rr.left)-10)/__fsL105715._cz);
   else if(__fsL105715.sr.right>__fsL105715.rr.right-10)__fsL105715.rail.scrollLeft=Math.max(0,
    __fsL105715.rail.scrollLeft+((__fsL105715.sr.right-__fsL105715.rr.right)+10)/__fsL105715._cz);
   window._railScroll[__fsL105715.storeKey]={key:__fsL105715.key,top:__fsL105715.rail.scrollTop,left:__fsL105715.rail.scrollLeft};
   return {__r:1,v:undefined};}
if(__fsL105715.sr.top<__fsL105715.rr.top+10)__fsL105715.rail.scrollTop=Math.max(0,
   __fsL105715.rail.scrollTop+((__fsL105715.sr.top-__fsL105715.rr.top)-10)/__fsL105715._cz);
  else if(__fsL105715.sr.bottom>__fsL105715.rr.bottom-10)__fsL105715.rail.scrollTop=Math.max(0,
   __fsL105715.rail.scrollTop+((__fsL105715.sr.bottom-__fsL105715.rr.bottom)+10)/__fsL105715._cz);
window._railScroll[__fsL105715.storeKey]={key:__fsL105715.key,top:__fsL105715.rail.scrollTop,left:__fsL105715.rail.scrollLeft}
}
function __fsd105717(Lup,__this,__args,rail){var __fsL105715={__up:Lup,__this:__this,__args:__args};__fsL105715.rail=rail;var __hs=[__fsc105718,__fsc105719];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105715);if(__o&&__o.__r)return __o.v}}
function __fsp105716(__fsL105715){return (function (rail){return __fsd105717(__fsL105715,this,arguments,rail)})}
function __fsc105720(__fsL105715){
void(($$(".cat-rail,.fold-rail,.res-menu-tabs")).forEach(__fsp105716(__fsL105715)));
}
function __fsc105724(__fsL105715){
try{var __fso105721=__fsc105720(__fsL105715);if(__fso105721&&(__fso105721.__r||__fso105721.__b||__fso105721.__c))return __fso105721;}catch(__fse105722){__fsL105715.e=__fse105722;var __fso105723=undefined(__fsL105715);if(__fso105723&&(__fso105723.__r||__fso105723.__b||__fso105723.__c))return __fso105723;}
}
function centerRailSel(){var __fsL105715={__this:this,__args:arguments};var __hs=[__fsc105724];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105715);if(__o&&__o.__r)return __o.v}}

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
function __fsc105726(__fsL105725){
__fsL105725.label="工作台"
}
function __fsc105728(__fsL105725){
__fsL105725.t=((typeof tableById==="function")?tableById(curTable):null);
__fsL105725.sub="table:"+curTable;
__fsL105725.label="点菜·"+(__fsL105725.t?__fsL105725.t.name:"桌台");
__fsL105725.r.curTable=curTable
}
function __fsc105730(__fsL105725){
__fsL105725.sub="stock:"+stockTab+(stockTab==="report"
   ?":"+((typeof repSubByCat!=="undefined"&&repSubByCat.stock)||"")
     +":"+((window._stkRepSet)||""):"");
__fsL105725.label=winStockLabel(stockTab);
__fsL105725.r.stockTab=stockTab;
__fsL105725.r.stkRep=(typeof repSubByCat!=="undefined")?repSubByCat.stock:"";
__fsL105725.r.stkRepSet=window._stkRepSet||""
}
function __fsc105732(__fsL105725){
__fsL105725.sub="grp:"+grpTab+(grpTab==="report"
   ?":"+((typeof repSubByCat!=="undefined"&&repSubByCat.group)||""):"");
__fsL105725.label=grpTab==="report"
   ?((typeof repSubByCat!=="undefined"&&repSubByCat.group)||"集团报表")
   :(WIN_GRP_NAMES[grpTab]||grpTab);
__fsL105725.r.grpTab=grpTab;
__fsL105725.r.grpRep=(typeof repSubByCat!=="undefined")?repSubByCat.group:""
}
function __fsc105734(__fsL105725){
__fsL105725.sub="res:"+window._resSel;
__fsL105725.label=WIN_RES_NAMES[window._resSel]||"预订";
__fsL105725.r.resSel=window._resSel;
__fsL105725.r.resGroup=window._resGroupOpen||""
}
function __fsc105736(__fsL105725){
__fsL105725.sub="dev:"+deviceTab;
__fsL105725.label=WIN_DEV_NAMES[deviceTab]||__fsL105725.mod;
__fsL105725.r.deviceTab=deviceTab
}
function __fsc105738(__fsL105725){
__fsL105725.cat=((window._foldCatSel||{})[view]||"");
__fsL105725.card=(null);__fsL105725.cards=($$("#view .card.fold-card"));
__fsL105725.keep=((window._foldSelKey||{})[view]);
__fsL105725.card=__fsL105725.cards.filter(function(c){return c._foldKey===__fsL105725.keep
    &&c.style.display!=="none"})[0]
   ||__fsL105725.cards.filter(function(c){return c.style.display!=="none"
    &&c.offsetParent!==null&&c._foldTitle})[0];
}
function __fsc105739(__fsL105725){
if(__fsL105725.card&&__fsL105725.card._foldKey){
   __fsL105725.sub="fold:"+__fsL105725.card._foldKey;
   __fsL105725.label=(__fsL105725.card._foldTitle||__fsL105725.cat||__fsL105725.mod).replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()||__fsL105725.mod;
   if(__fsL105725.label==="设置"||__fsL105725.label==="报表")__fsL105725.label=__fsL105725.mod+__fsL105725.label;
   __fsL105725.r.foldCat=__fsL105725.card._foldCat||__fsL105725.cat;__fsL105725.r.foldKey=__fsL105725.card._foldKey}
  else if(__fsL105725.cat){__fsL105725.sub="cat:"+__fsL105725.cat;__fsL105725.label=(__fsL105725.cat==="设置"||__fsL105725.cat==="报表")?__fsL105725.mod+__fsL105725.cat:__fsL105725.cat;
   __fsL105725.r.foldCat=__fsL105725.cat}
}
function __fsc105741(__fsL105725){
if(view==="devices"&&typeof deviceTab!=="undefined"){var __fso105737=__fsc105736(__fsL105725);if(__fso105737&&(__fso105737.__r||__fso105737.__b||__fso105737.__c))return __fso105737;}else{var __fso105740=__fsc105738(__fsL105725);if(!__fso105740)__fso105740=__fsc105739(__fsL105725);if(__fso105740&&(__fso105740.__r||__fso105740.__b||__fso105740.__c))return __fso105740;}
}
function __fsc105743(__fsL105725){
if(view==="reserve"&&window._resSel){var __fso105735=__fsc105734(__fsL105725);if(__fso105735&&(__fso105735.__r||__fso105735.__b||__fso105735.__c))return __fso105735;}else{var __fso105742=__fsc105741(__fsL105725);if(__fso105742&&(__fso105742.__r||__fso105742.__b||__fso105742.__c))return __fso105742;}
}
function __fsc105745(__fsL105725){
if(view==="group"&&typeof grpTab!=="undefined"){var __fso105733=__fsc105732(__fsL105725);if(__fso105733&&(__fso105733.__r||__fso105733.__b||__fso105733.__c))return __fso105733;}else{var __fso105744=__fsc105743(__fsL105725);if(__fso105744&&(__fso105744.__r||__fso105744.__b||__fso105744.__c))return __fso105744;}
}
function __fsc105747(__fsL105725){
if(view==="stock"&&typeof stockTab!=="undefined"){var __fso105731=__fsc105730(__fsL105725);if(__fso105731&&(__fso105731.__r||__fso105731.__b||__fso105731.__c))return __fso105731;}else{var __fso105746=__fsc105745(__fsL105725);if(__fso105746&&(__fso105746.__r||__fso105746.__b||__fso105746.__c))return __fso105746;}
}
function __fsc105749(__fsL105725){
if(view==="biz"&&curTable){var __fso105729=__fsc105728(__fsL105725);if(__fso105729&&(__fso105729.__r||__fso105729.__b||__fso105729.__c))return __fso105729;}else{var __fso105748=__fsc105747(__fsL105725);if(__fso105748&&(__fso105748.__r||__fso105748.__b||__fso105748.__c))return __fso105748;}
}
function __fsc105751(__fsL105725){
if(typeof merchantLoggedStore!=="function"||!merchantLoggedStore())return {__r:1,v:(null)};
if(view==="join"||view==="apply")return {__r:1,v:(null)};
__fsL105725.mod=(WIN_MOD_NAMES[view]||view);__fsL105725.label=(__fsL105725.mod);__fsL105725.sub=("");__fsL105725.r=({view:view});
}
function __fsc105752(__fsL105725){
if(view==="home"){var __fso105727=__fsc105726(__fsL105725);if(__fso105727&&(__fso105727.__r||__fso105727.__b||__fso105727.__c))return __fso105727;}else{var __fso105750=__fsc105749(__fsL105725);if(__fso105750&&(__fso105750.__r||__fso105750.__b||__fso105750.__c))return __fso105750;}
return {__r:1,v:({key:view+"|"+__fsL105725.sub,label:__fsL105725.label,mod:__fsL105725.mod,restore:__fsL105725.r})};
}
function winCur(){var __fsL105725={__this:this,__args:arguments};var __hs=[__fsc105751,__fsc105752];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105725);if(__o&&__o.__r)return __o.v}}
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
function __fsc105754(__fsL105753){
if(!__fsL105753.t)return {__r:1,v:undefined};
__fsL105753.cur=(_winTabs.filter(function(x){return x.key===_winActive})[0]);
if(__fsL105753.cur&&viewEl())__fsL105753.cur.scroll=viewEl().scrollTop;
__fsL105753.r=(__fsL105753.t.restore||{});
view=__fsL105753.r.view||"home";
curTable=(view==="biz"&&__fsL105753.r.curTable)?__fsL105753.r.curTable:null;
if(view!=="biz"){mergeMode="";mergeSel=[]}
if(__fsL105753.r.stockTab&&typeof stockTab!=="undefined"){stockTab=__fsL105753.r.stockTab;
  if(__fsL105753.r.stkRep&&typeof repSubByCat!=="undefined")repSubByCat.stock=__fsL105753.r.stkRep;
  if(__fsL105753.r.stkRepSet)window._stkRepSet=__fsL105753.r.stkRepSet}
}
function __fsc105755(__fsL105753){
if(__fsL105753.r.grpTab&&typeof grpTab!=="undefined"){grpTab=__fsL105753.r.grpTab;
  if(__fsL105753.r.grpRep&&typeof repSubByCat!=="undefined")repSubByCat.group=__fsL105753.r.grpRep}
if(__fsL105753.r.resSel){window._resSel=__fsL105753.r.resSel;
  if(__fsL105753.r.resGroup)window._resGroupOpen=__fsL105753.r.resGroup}
if(__fsL105753.r.deviceTab&&typeof deviceTab!=="undefined")deviceTab=__fsL105753.r.deviceTab;
if(__fsL105753.r.foldCat){if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=__fsL105753.r.foldCat}
if(__fsL105753.r.foldKey){if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=__fsL105753.r.foldKey}
render();
}
function __fsc105756(__fsL105753){
if(viewEl())viewEl().scrollTop=__fsL105753.t.scroll||0;
winTabsSync()
}
function winTabGo(t){var __fsL105753={__this:this,__args:arguments};__fsL105753.t=t;var __hs=[__fsc105754,__fsc105755,__fsc105756];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105753);if(__o&&__o.__r)return __o.v}}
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
function __fsc105760(__fsL105757){
__fsL105757.cs=(getComputedStyle(__fsL105757.card));
__fsL105757.inner=(__fsL105757.card.clientWidth-parseFloat(__fsL105757.cs.paddingLeft||0)-parseFloat(__fsL105757.cs.paddingRight||0));
if(!(__fsL105757.inner>30))return {__r:1,v:undefined};
__fsL105757.card.querySelectorAll(".tbl-info-text,.tbl-scroll").forEach(function(x){x.style.fontSize=""});
__fsL105757.head=(__fsL105757.card.querySelector(".tbl-head"));
if(__fsL105757.head){
    __fsL105757.shape=(__fsL105757.head.querySelector(".shape"));__fsL105757.name=(__fsL105757.head.querySelector(".tbl-name"));
    if(__fsL105757.shape){__fsL105757.shape.style.width="";__fsL105757.shape.style.height="";__fsL105757.shape.style.fontSize=""}
    if(__fsL105757.name){
     __fsL105757.gap=(parseFloat(getComputedStyle(__fsL105757.head).gap||0)||0);
     __fsL105757.avail=(__fsL105757.inner-(__fsL105757.shape?__fsL105757.shape.offsetWidth+__fsL105757.gap:0));
     __fsL105757.__up.shrink(__fsL105757.name,__fsL105757.avail);
     if(__fsL105757.shape&&__fsL105757.name.scrollWidth>__fsL105757.avail+1){
      __fsL105757.sw=(Math.max(20,Math.floor(__fsL105757.shape.offsetWidth*__fsL105757.avail/Math.max(1,__fsL105757.name.scrollWidth))));
      __fsL105757.shape.style.width=__fsL105757.sw+"px";__fsL105757.shape.style.height=__fsL105757.sw+"px";
      __fsL105757.shape.style.fontSize=Math.max(10,Math.floor(__fsL105757.sw*0.48))+"px";
      __fsL105757.__up.shrink(__fsL105757.name,__fsL105757.inner-__fsL105757.sw-__fsL105757.gap)}}}
__fsL105757.card.querySelectorAll(".tbl-body>div:not(.tbl-info-text):not(.tbl-expand-extra),.tbl-body>.muted,.tbl-body>.money,.rt-sub,.rt-detail,.rt-pre,.tbl-checkout span").forEach(function(el){
    if(el.classList.contains("tbl-scroll")){__fsL105757.__up.shrink(el,__fsL105757.inner);return}
    __fsL105757.__up.shrink(el,__fsL105757.inner)});
}
function __fsc105761(__fsL105757){
if(__fsL105757.card.classList.contains("res-table")){
    __fsL105757.b=(__fsL105757.card.querySelector("b"));__fsL105757.bd=(__fsL105757.card.querySelector(".badge"));
    if(__fsL105757.b&&__fsL105757.bd&&__fsL105757.b.parentElement===__fsL105757.card){
     __fsL105757.tot=(__fsL105757.b.offsetWidth+__fsL105757.bd.offsetWidth+8);
     if(__fsL105757.tot>__fsL105757.inner){__fsL105757.r=(__fsL105757.inner/__fsL105757.tot);
      [__fsL105757.b,__fsL105757.bd].forEach(function(el){var fs=parseFloat(getComputedStyle(el).fontSize)||14;
       el.style.fontSize=Math.max(__fsL105757.__up._fmin,Math.floor(fs*__fsL105757.r*10)/10)+"px"})}}}
}
function __fsd105759(Lup,__this,__args,card){var __fsL105757={__up:Lup,__this:__this,__args:__args};__fsL105757.card=card;var __hs=[__fsc105760,__fsc105761];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105757);if(__o&&__o.__r)return __o.v}}
function __fsp105758(__fsL105757){return (function (card){return __fsd105759(__fsL105757,this,arguments,card)})}
function __fsc105762(__fsL105757){
__fsL105757._fmin=(5);
__fsL105757.shrink=(function(el,avail){
   if(!el||!(avail>20))return;
   el.style.fontSize="";
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){c.style.fontSize=""});
   var w=el.scrollWidth;if(!(w>avail+1))return;
   var fs=parseFloat(getComputedStyle(el).fontSize)||14;
   var nf=Math.max(__fsL105757._fmin,Math.floor(fs*avail/w*10)/10);
   el.style.fontSize=nf+"px";
   if(el.scrollWidth>avail+1&&nf>__fsL105757._fmin-0.5){nf=Math.max(__fsL105757._fmin-0.5,Math.floor(nf*avail/el.scrollWidth*10)/10);el.style.fontSize=nf+"px"}
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){
    if(c.closest(".tbl-scroll")&&!c.closest(".island-static"))return;
    var cfs=parseFloat(getComputedStyle(c).fontSize)||fs;
    c.style.fontSize=Math.max(__fsL105757._fmin,Math.floor(cfs*avail/w*10)/10)+"px"})});
void((document.querySelectorAll(".grid-tables .table-card,.res-table")).forEach(__fsp105758(__fsL105757)));
}
function __fsc105766(__fsL105757){
try{var __fso105763=__fsc105762(__fsL105757);if(__fso105763&&(__fso105763.__r||__fso105763.__b||__fso105763.__c))return __fso105763;}catch(__fse105764){__fsL105757.e=__fse105764;var __fso105765=undefined(__fsL105757);if(__fso105765&&(__fso105765.__r||__fso105765.__b||__fso105765.__c))return __fso105765;}
}
function fitTableCards(){var __fsL105757={__this:this,__args:arguments};var __hs=[__fsc105766];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105757);if(__o&&__o.__r)return __o.v}}
if(!window._tblFitResize){window._tblFitResize=1;
 var _tfr=null;window.addEventListener("resize",function(){
  clearTimeout(_tfr);_tfr=setTimeout(fitTableCards,120)})}
