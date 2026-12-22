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
