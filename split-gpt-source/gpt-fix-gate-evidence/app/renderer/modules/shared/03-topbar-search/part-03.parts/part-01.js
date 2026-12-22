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
