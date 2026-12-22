function __fsc105690(__fsL105681){
["stroke","shadow","glow","bounce"].forEach(function(fx){
  document.body.classList.toggle("fx-text-"+fx,!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&__fsL105681.th.fontEffect===fx);
  document.body.classList.toggle("fx-emo-"+fx,!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&__fsL105681.th.emojiEffect===fx)});
__fsL105681.glowFx=(!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false?glowStyleById(__fsL105681.th.glowStyle):null);
if(__fsL105681.glowFx){document.body.setAttribute("data-glow",__fsL105681.glowFx[0]);
  document.body.setAttribute("data-glow-mode",__fsL105681.glowFx[2]);
  __fsL105681.r.setProperty("--glow-a",__fsL105681.glowFx[3]);__fsL105681.r.setProperty("--glow-b",__fsL105681.glowFx[4])}
 else{document.body.removeAttribute("data-glow");
  document.body.removeAttribute("data-glow-mode")}
document.body.classList.toggle("fx-shine",
  !__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&__fsL105681.th.shineFx!==false&&!__fsL105681.glowFx&&__fsL105681.th.glowStyle!=="off");
__fsL105681.islC=(islandColors());
document.body.setAttribute("data-island",__fsL105681.th.islandMode||"classic");
__fsL105681.r.setProperty("--isl-bg1",__fsL105681.islC.bg1);
__fsL105681.r.setProperty("--isl-bg2",__fsL105681.islC.bg2);
__fsL105681.r.setProperty("--isl-text",__fsL105681.islC.text);
__fsL105681.r.setProperty("--isl-dot",__fsL105681.islC.dot);
__fsL105681.r.setProperty("--isl-glow",__fsL105681.islC.glow);
__fsL105681.r.setProperty("--isl-border",__fsL105681.islC.border);
}
function __fsc105691(__fsL105681){
document.body.classList.toggle("tbl-island-on",!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&__fsL105681.th.tableScroll===true);
applyCat();
__fsL105681.shapes=({square:[7,9],round:[14,__fsL105681.th.radius||20],capsule:[999,28]});
__fsL105681.sh=(__fsL105681.shapes[__fsL105681.th.shape]||__fsL105681.shapes.round);
__fsL105681.r.setProperty("--btn-radius",__fsL105681.sh[0]+"px");
__fsL105681.r.setProperty("--card-radius",__fsL105681.sh[1]+"px");
document.documentElement.setAttribute("data-mode",__fsL105681._dark?"dark":"light");
__fsL105681.r.setProperty("--gold-soft","color-mix(in srgb,"+__fsL105681._primary+" 12%,transparent)");
__fsL105681.gs=(__fsL105681.th.glassStyle||"frost");
document.body.classList.toggle("glass-on",!__fsL105681.perfFast&&(__fsL105681.gs==="frost"||__fsL105681.gs==="clear"));
document.body.classList.toggle("glass-clear",__fsL105681.gs==="clear");
document.body.classList.toggle("glass-no-btn",__fsL105681.th.glassBtn===false);
document.body.classList.toggle("glass-no-icon",__fsL105681.th.glassIcon===false);
__fsL105681.gBlur=(__fsL105681.th.glassBlur==null?18:__fsL105681.th.glassBlur);
if(__fsL105681.gs==="clear")__fsL105681.gBlur=Math.min(__fsL105681.gBlur,6);
__fsL105681.r.setProperty("--glass-blur",__fsL105681.gBlur+"px");
__fsL105681.gA=(Math.max(94,__fsL105681.th.glassAlpha==null?94:__fsL105681.th.glassAlpha));
__fsL105681.r.setProperty("--glass-a",__fsL105681.gA+"%");
__fsL105681.r.setProperty("--glass-dark-a","97%");
__fsL105681.r.setProperty("--icon-scale",String((__fsL105681.th.iconScale==null?100:__fsL105681.th.iconScale)/100));
__fsL105681.r.setProperty("--icon-radius",{square:"18%",round:"33%",circle:"50%",capsule:"999px"}[__fsL105681.th.iconShape||"round"]||"33%");
__fsL105681.bgTex=(__fsL105681.th.bgTexture||"none");
}
function __fsc105692(__fsL105681){
if(__fsL105681.bgTex&&__fsL105681.bgTex!=="none")document.body.setAttribute("data-bgtex",__fsL105681.bgTex);
 else document.body.removeAttribute("data-bgtex");
__fsL105681.bgEl=(document.getElementById("bgLayer"));
}
function __fsc105693(__fsL105681){
if(__fsL105681.bgEl){__fsL105681.img=(isAndroidApp()?"":safeQr(__fsL105681.th.bgImage));__fsL105681.wpCss=(__fsL105681.img||isAndroidApp()?"":edgeWallpaperCss(__fsL105681.th.wallpaper));
  if(__fsL105681.img||__fsL105681.wpCss){__fsL105681._bgKey=(__fsL105681.img||__fsL105681.wpCss);
   if(__fsL105681.bgEl.dataset.bgKey!==__fsL105681._bgKey){__fsL105681.bgEl.dataset.bgKey=__fsL105681._bgKey;
    if(__fsL105681.img){__fsL105681.bgEl.style.background="";__fsL105681.bgEl.style.backgroundImage='url("'+__fsL105681.img+'")';__fsL105681.bgEl.style.backgroundSize="cover"}
    else{__fsL105681.bgEl.style.background=__fsL105681.wpCss;__fsL105681.bgEl.style.backgroundSize="cover"}}
   __fsL105681.bgEl.style.opacity=Math.min(1,__fsL105681.th.bgOpacity==null?0.35:__fsL105681.th.bgOpacity);
   __fsL105681.bgEl.style.filter="blur("+(__fsL105681.th.bgBlur||0)+"px)"}
  else{if(__fsL105681.bgEl.dataset.bgKey){__fsL105681.bgEl.dataset.bgKey="";__fsL105681.bgEl.style.background="";__fsL105681.bgEl.style.backgroundImage=""}
   __fsL105681.bgEl.style.backgroundSize="";
   __fsL105681.bgEl.style.opacity=(__fsL105681.bgTex&&__fsL105681.bgTex!=="none")||document.body.getAttribute("data-suite")?1:0;
   __fsL105681.bgEl.style.filter=""}}
}
function applyTheme(){var __fsL105681={__this:this,__args:arguments};var __hs=[__fsc105682,__fsc105685,__fsc105686,__fsc105687,__fsc105688,__fsc105689,__fsc105690,__fsc105691,__fsc105692,__fsc105693];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105681);if(__o&&__o.__r)return __o.v}}
var LANGS=[["zh","简体中文"],["tw","繁體中文"],["en","英文"],["ja","日文"],["ko","韩文"]];
var LANG_LABELS={zh:["简体中文","繁體中文","英文","日文","韩文"],tw:["簡體中文","繁體中文","英文","日文","韓文"],en:["Simplified Chinese","Traditional Chinese","English","Japanese","Korean"],ja:["簡体字中国語","繁体字中国語","英語","日本語","韓国語"],ko:["중국어 간체","중국어 번체","영어","일본어","한국어"]};
function langLabel(code){var i=["zh","tw","en","ja","ko"].indexOf(code);var set=LANG_LABELS[S.uiLang||"zh"]||LANG_LABELS.zh;return set[i<0?0:i]}
var langMenuOpen=false;
function renderLangBar(){
 var el=document.getElementById("langBar");if(!el)return;
 var cur=LANGS.filter(function(l){return l[0]===(S.uiLang||"zh")})[0]||LANGS[0];
 el.innerHTML='<button class="lang-btn on" data-act="lang-toggle" aria-haspopup="true" '
  +'aria-expanded="'+(langMenuOpen?"true":"false")+'" aria-label="语言">🌐 '
  +langLabel(cur[0])+' '+(langMenuOpen?"▴":"▾")+'</button>'
  +(langMenuOpen
   ?'<div class="lang-menu" role="menu">'+LANGS.map(function(l){
      return '<button class="lang-btn'+((S.uiLang||"zh")===l[0]?" on":"")
       +'" data-act="ui-lang" data-v="'+l[0]+'" role="menuitemradio" aria-checked="'
       +(((S.uiLang||"zh")===l[0])?"true":"false")+'">'
       +(((S.uiLang||"zh")===l[0])?"✓ ":"")+langLabel(l[0])+'</button>'}).join("")+"</div>"
   :"")}
var _sgSnap=null,_sgSnapView="";
function sgSnapForm(){if(view!=="store"&&view!=="group")return null;
 var root=document.getElementById("view");if(!root)return null;var m={};
 root.querySelectorAll("input[id],select[id],textarea[id]").forEach(function(el){
  if(el.type==="file"||el.type==="password")return;
  var dirty=(el.type==="checkbox"||el.type==="radio")?el.checked!==el.defaultChecked:el.value!==el.defaultValue;
  if(dirty)m[el.id]=(el.type==="checkbox"||el.type==="radio")?el.checked:el.value});
 root.querySelectorAll(".mk-row,.tp-row").forEach(function(row,ri){
  row.querySelectorAll("input,select,textarea").forEach(function(el,ei){
   if(el.id)return;
   var dirty=(el.type==="checkbox"||el.type==="radio")?el.checked!==el.defaultChecked:el.value!==el.defaultValue;
   if(dirty)m["row:"+ri+":"+ei+":"+(el.className||"")]=(el.type==="checkbox"||el.type==="radio")?el.checked:el.value})});
 return m}
function sgRestoreForm(m){if(!m)return;
 Object.keys(m).forEach(function(k){var el=null;
  if(k.indexOf("row:")===0){var parts=k.split(":");
   var rows=document.querySelectorAll("#view .mk-row,#view .tp-row");
   var row=rows[+parts[1]];if(row)el=row.querySelectorAll("input,select,textarea")[+parts[2]]}
  else el=document.getElementById(k);
  if(!el)return;
  if(el.type==="checkbox"||el.type==="radio")el.checked=!!m[k];else el.value=m[k]})}

/* ---------- 苹果桌面式长按抖动：顶部菜单 / 主界面模块 / 菜品卡 / 桌台卡 ----------
   长按进入抖动编辑；按住拖动换位置；拖右下角改大小；松手保存；点外面或「完成」退出。 */
var _jig={mode:"",drag:null,resize:null,lp:null,suppress:0};
function jigItems(mode){
 if(mode==="top")return $$("#top > *");
 if(mode==="tile")return $$(".module-grid .module-card");
 if(mode==="dish")return $$(".dishes .dish");
 if(mode==="table")return $$(".grid-tables .table-card");
 return []}
function jigKey(mode,el){
 if(mode==="top"){
  if(el.id)return el.id;
  if(el.classList.contains("sp"))return "sp";
  if(el.classList.contains("gsearch"))return "gsearch";
  return (el.getAttribute("data-act")||"item")+":"+(el.getAttribute("data-v")||"")}
 if(mode==="tile")return el.getAttribute("data-tile")||el.getAttribute("data-v")||"";
 return el.getAttribute("data-id")||""}
function cardZoomStyle(mode,id){
 var z=S&&S.cardSizes&&S.cardSizes[mode]&&S.cardSizes[mode][id];
 return z&&z!==1?' style="zoom:'+z+'"':""}
function topLayoutCfg(){
 if(!S.topLayout)S.topLayout={order:[],sizes:{}};
 if(!Array.isArray(S.topLayout.order))S.topLayout.order=[];
 if(!S.topLayout.sizes)S.topLayout.sizes={};
 return S.topLayout}
function applyTopLayout(){
 var top=document.getElementById("top");if(!top||typeof S==="undefined"||!S)return;
 var kids=$$("#top > *");
 if(!window._topDefOrder)window._topDefOrder=kids.map(function(el){return jigKey("top",el)});
 var cfg=topLayoutCfg();
 var order=(cfg.order&&cfg.order.length)?cfg.order:window._topDefOrder;
 var byKey={};kids.forEach(function(el){byKey[jigKey("top",el)]=el});
 order.forEach(function(k){if(byKey[k]){top.appendChild(byKey[k]);delete byKey[k]}});
 Object.keys(byKey).forEach(function(k){top.appendChild(byKey[k])});
 $$("#top > *").forEach(function(el){
  var z=cfg.sizes[jigKey("top",el)];
  el.style.zoom=z&&z!==1?z:"";
  if(typeof menuIsHidden==="function"&&menuIsHidden("top",jigKey("top",el)))
   el.style.display="none";
  if(typeof menuApplyItemStyle==="function")
   menuApplyItemStyle(el,"top",jigKey("top",el))});
 if(_jig.mode==="top")jigEnsureHandles()}
function jigEnsureHandles(){
 if(!_jig.mode)return;
 jigItems(_jig.mode).forEach(function(el){
  var k=jigKey(_jig.mode,el);
  if(_jig.mode==="top"&&(k==="sp"||k==="viewTitle"))return;
  if(el.querySelector(":scope > .jig-resize"))return;
  var h=document.createElement("span");
  h.className="jig-resize";h.textContent="⤡";h.title="拖动改大小";
  h.setAttribute("aria-hidden","true");
  el.appendChild(h)})}
function jigBar(){
 var bar=document.getElementById("jiggleBar");
 if(bar)return bar;
 bar=document.createElement("div");bar.id="jiggleBar";
 bar.innerHTML='<span id="jiggleLabel"></span>'
  +'<button type="button" id="jiggleReset">恢复默认</button>'
  +'<button type="button" class="jig-done" id="jiggleDone">完成</button>';
 document.body.appendChild(bar);
 bar.querySelector("#jiggleDone").addEventListener("click",function(){jigExit(true)});
 bar.querySelector("#jiggleReset").addEventListener("click",function(){jigReset()});
 return bar}
function jigLabel(txt){
 var l=document.getElementById("jiggleLabel");if(l)l.textContent=txt}
function jigEnter(mode){
 if(_jig.mode===mode){jigEnsureHandles();return}
 if(_jig.mode)jigExit(false);
 _jig.mode=mode;
 document.body.classList.add("jiggle-on");
 document.body.setAttribute("data-jiggle",mode);
 jigEnsureHandles();
 var names={top:"顶部菜单",tile:"主界面模块",dish:"菜品卡",table:"桌台卡"};
 var bar=jigBar();bar.classList.add("show");
 jigLabel(names[mode]+" · 按住拖动换位置 · 拖右下角改大小");
 bar.querySelector("#jiggleReset").textContent=
  (mode==="dish"||mode==="table")?"恢复大小":"恢复默认";
 if(navigator.vibrate)try{navigator.vibrate(25)}catch(e){}}
function jigSync(){
 var mode=_jig.mode;if(!mode||typeof S==="undefined"||!S)return;
 var keys=jigItems(mode).map(function(el){return jigKey(mode,el)}).filter(Boolean);
 if(mode==="top"){topLayoutCfg().order=keys}
 else if(mode==="tile"){
  if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
  var rest=(S.moduleLayout.order||[]).filter(function(k){return keys.indexOf(k)<0});
  S.moduleLayout.order=keys.concat(rest)}
 else{
  var arr=mode==="dish"?S.dishes:S.tables;
  if(Array.isArray(arr)){
   var set={};keys.forEach(function(k){set[k]=1});
   var byId={};arr.forEach(function(x){byId[x.id]=x});
   var qi=0;
   for(var i=0;i<arr.length;i++){
    if(set[arr[i].id]&&byId[keys[qi]])arr[i]=byId[keys[qi++]]}}}
 save()}
function jigExit(doRender){
 if(!_jig.mode)return;
 jigSync();
 var mode=_jig.mode;_jig.mode="";_jig.drag=null;_jig.resize=null;
 document.body.classList.remove("jiggle-on");
 document.body.removeAttribute("data-jiggle");
 $$(".jig-resize").forEach(function(h){h.remove()});
 var bar=document.getElementById("jiggleBar");if(bar)bar.classList.remove("show");
 if(mode==="tile")window._tileEdit=false;
 if(doRender)render()}
function jigReset(){
 var mode=_jig.mode;if(!mode)return;
 if(mode==="top"){S.topLayout={order:[],sizes:{}};applyTopLayout();save();jigEnsureHandles();
  toast("顶部菜单已恢复默认");return}
 if(mode==="tile"){S.moduleLayout={order:[],sizes:{},iconSizes:{}};
  S.buttonLayout={order:[],sizes:{},iconSizes:{}};save();jigExit(true);
  toast("主界面模块已恢复默认");return}
 if(S.cardSizes)S.cardSizes[mode]={};
 jigItems(mode).forEach(function(el){el.style.zoom=""});
 save();toast("卡片大小已恢复默认")}
function jigItemOf(e){
 var t=e.target;if(!t||!t.closest)return null;
 if(t.closest("#jiggleBar,#mask,#aiFab,#scrollNav,#langBar,.tile-tools,#menuPinPop"))return null;
 var card=t.closest(".module-grid .module-card");
 if(card)return{mode:"tile",el:card};
 card=t.closest(".dishes .dish");
 if(card)return{mode:"dish",el:card};
 card=t.closest(".grid-tables .table-card");
 if(card)return{mode:"table",el:card};
 var top=document.getElementById("top");
 if(top&&top.contains(t)){
  var el=t;while(el&&el.parentNode!==top)el=el.parentNode;
  if(el&&jigKey("top",el)!=="viewTitle")return{mode:"top",el:el}}
 return null}
function jigStartDrag(mode,el,x,y,pointerId){
 var r=el.getBoundingClientRect();
 _jig.drag={mode:mode,el:el,id:pointerId,sx:x,sy:y,ox:r.left,oy:r.top,moved:false};
 el.classList.add("jig-dragging")}
function jigDragMove(x,y){
 var d=_jig.drag;if(!d)return;
 var dx=x-d.sx,dy=y-d.sy;
 if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true;
 var items=jigItems(d.mode);
 for(var i=0;i<items.length;i++){
  var sib=items[i];if(sib===d.el)continue;
  var r=sib.getBoundingClientRect();
  if(!r.width||y<r.top-16||y>r.bottom+16)continue;
  var after=!!(d.el.compareDocumentPosition(sib)&Node.DOCUMENT_POSITION_FOLLOWING);
  if(x<r.left+r.width/2&&!after){sib.parentNode.insertBefore(d.el,sib);break}
  if(x>=r.left+r.width/2&&after){
   sib.parentNode.insertBefore(d.el,sib.nextSibling);break}}
 d.el.style.transform="";
 var cur=d.el.getBoundingClientRect();
 d.el.style.transform="translate("+(d.ox+dx-cur.left)+"px,"+(d.oy+dy-cur.top)+"px) scale(1.04)"}
function jigEndDrag(){
 var d=_jig.drag;if(!d)return;
 d.el.classList.remove("jig-dragging");d.el.style.transform="";
 _jig.drag=null;jigSync();
 if(d.moved)_jig.suppress=Date.now()+350}
function jigStartResize(mode,el,x,y,pointerId){
 var start=1;
 if(mode==="tile"){
  var sizes=["s","m","l","w"];
  var cur=(S.moduleLayout&&S.moduleLayout.sizes[jigKey(mode,el)])||"m";
  start=Math.max(0,sizes.indexOf(cur))}
 else if(mode==="top")start=(topLayoutCfg().sizes[jigKey(mode,el)])||1;
 else start=(S.cardSizes&&S.cardSizes[mode]&&S.cardSizes[mode][jigKey(mode,el)])||1;
 _jig.resize={mode:mode,el:el,id:pointerId,sx:x,sy:y,start:start}}
function jigResizeMove(x,y){
 var rz=_jig.resize;if(!rz)return;
 var key=jigKey(rz.mode,rz.el);
 if(rz.mode==="tile"){
  var sizes=["s","m","l","w"],names=["小","中","大","整行"];
  var idx=Math.max(0,Math.min(3,rz.start+Math.round((x-rz.sx)/70)));
  sizes.forEach(function(sz){rz.el.classList.remove("tile-"+sz)});
  rz.el.classList.add("tile-"+sizes[idx]);
  if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
  if(!S.moduleLayout.sizes)S.moduleLayout.sizes={};
  S.moduleLayout.sizes[key]=sizes[idx];
  jigLabel("大小："+names[idx]);return}
 var scale=Math.max(.6,Math.min(1.8,rz.start+((x-rz.sx)+(y-rz.sy))/240));
 scale=Math.round(scale*100)/100;
 rz.el.style.zoom=scale===1?"":scale;
 if(rz.mode==="top")topLayoutCfg().sizes[key]=scale;
 else{
  if(!S.cardSizes)S.cardSizes={dish:{},table:{}};
  if(!S.cardSizes[rz.mode])S.cardSizes[rz.mode]={};
  S.cardSizes[rz.mode][key]=scale}
 jigLabel("大小："+Math.round(scale*100)+"%")}
function jigEndResize(){
 if(!_jig.resize)return;
 _jig.resize=null;save();_jig.suppress=Date.now()+350;
 var names={top:"顶部菜单",tile:"主界面模块",dish:"菜品卡",table:"桌台卡"};
 jigLabel(names[_jig.mode]+" · 按住拖动换位置 · 拖右下角改大小")}
function __fsc105695(__fsL105694){
if(__fsL105694.e.button!==undefined&&__fsL105694.e.button!==0)return {__r:1,v:undefined};
if(_jig.mode){
  if(__fsL105694.e.target.closest&&__fsL105694.e.target.closest("#jiggleBar,#menuPinPop"))return {__r:1,v:undefined};
  __fsL105694.handle=(__fsL105694.e.target.closest&&__fsL105694.e.target.closest(".jig-resize"));
  if(__fsL105694.handle){
   __fsL105694.host=(__fsL105694.handle.parentNode);
   __fsL105694.e.preventDefault();__fsL105694.e.stopPropagation();
   jigStartResize(_jig.mode,__fsL105694.host,__fsL105694.e.clientX,__fsL105694.e.clientY,__fsL105694.e.pointerId);return {__r:1,v:undefined};}
  __fsL105694.hit=(jigItemOf(__fsL105694.e));
  if(__fsL105694.hit&&__fsL105694.hit.mode===_jig.mode){
   if(__fsL105694.e.target.closest&&__fsL105694.e.target.closest(".tile-tools"))return {__r:1,v:undefined};
   __fsL105694.e.preventDefault();
   jigEnsureHandles();
   jigStartDrag(__fsL105694.hit.mode,__fsL105694.hit.el,__fsL105694.e.clientX,__fsL105694.e.clientY,__fsL105694.e.pointerId);return {__r:1,v:undefined};}
  _jig.suppress=Date.now()+400;
  jigExit(true);return {__r:1,v:undefined};}
}
function __fsc105696(__fsL105694){
if(__fsL105694.e.target.closest&&__fsL105694.e.target.closest("input,textarea,select"))return {__r:1,v:undefined};
__fsL105694.cand=(jigItemOf(__fsL105694.e));
if(!__fsL105694.cand)return {__r:1,v:undefined};
if(__fsL105694.cand.mode==="top"&&jigKey("top",__fsL105694.cand.el)==="sp")return {__r:1,v:undefined};
_jig.lp={mode:__fsL105694.cand.mode,el:__fsL105694.cand.el,x:__fsL105694.e.clientX,y:__fsL105694.e.clientY,id:__fsL105694.e.pointerId,
  timer:setTimeout(function(){
   var lp=_jig.lp;_jig.lp=null;if(!lp)return;
   jigEnter(lp.mode);
   jigStartDrag(lp.mode,lp.el,lp.x,lp.y,lp.id);
   _jig.lpPop=setTimeout(function(){
    if(_jig.drag&&!_jig.drag.moved&&_jig.drag.el===lp.el){
     jigEndDrag();_md.suppress=Date.now()+600;
     menuShowPin(lp.el,lp.mode,lp.x,lp.y)}},700)},800)}
}
document.addEventListener("pointerdown",function (e){var __fsL105694={__this:this,__args:arguments};__fsL105694.e=e;var __hs=[__fsc105695,__fsc105696];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105694);if(__o&&__o.__r)return __o.v}});
document.addEventListener("pointermove",function(e){
 if(_jig.lp&&e.pointerId===_jig.lp.id){
  if(Math.abs(e.clientX-_jig.lp.x)+Math.abs(e.clientY-_jig.lp.y)>14){
   clearTimeout(_jig.lp.timer);_jig.lp=null}
  return}
 if(_jig.resize&&e.pointerId===_jig.resize.id){
  e.preventDefault();jigResizeMove(e.clientX,e.clientY);return}
 if(_jig.drag&&e.pointerId===_jig.drag.id){
  e.preventDefault();jigDragMove(e.clientX,e.clientY)}},{passive:false});
document.addEventListener("touchmove",function(e){
 if(_jig.drag||_jig.resize)e.preventDefault()},{passive:false});
function jigPointerEnd(e){
 clearTimeout(_jig.lpPop);
 if(_jig.lp&&e.pointerId===_jig.lp.id){clearTimeout(_jig.lp.timer);_jig.lp=null}
 if(_jig.resize&&e.pointerId===_jig.resize.id)jigEndResize();
 if(_jig.drag&&e.pointerId===_jig.drag.id)jigEndDrag()}
document.addEventListener("pointerup",jigPointerEnd);
document.addEventListener("pointercancel",jigPointerEnd);
document.addEventListener("click",function(e){
 if(e.target.closest&&e.target.closest("#jiggleBar,#menuPinPop"))return;
 if(Date.now()<_jig.suppress){e.preventDefault();e.stopPropagation();return}
 if(_jig.mode){
  if(e.target.closest&&e.target.closest("#jiggleBar,.tile-tools"))return;
  var hit=jigItemOf(e);
  if(hit&&hit.mode===_jig.mode&&Date.now()<_jig.suppress){
   e.preventDefault();e.stopPropagation()}
  else if(hit&&hit.mode===_jig.mode&&_jig.mode==="top"){jigExit(true)}
  else if(hit&&hit.mode===_jig.mode){
   e.preventDefault();e.stopPropagation()}}},true);
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&_jig.mode)jigExit(true)});

/* ---------- 菜单/入口按键统一拖动排序 ----------
   所有菜单栏(.tabs/.cx-tabs/.ticket-tabs/.assist-tabs/.mem-jump/.grp-entries)
   和入口按键行(.row 里全是入口类按键)是同一个拖动池:
   菜单项与功能按键混在一起按住拖换位,长按松手弹出「置顶」。
   纯操作按键(确认/取消/删除/结账等)不拖。顺序存 S.menuOrders,
   预订菜单存 S.reserveMenuOrder(区块跟随),首页磁贴/顶部走原有长按抖动+置顶。 */
var _md={drag:null,lp:null,suppress:0,pinFor:null,sortKey:null};
var TOP_NAV_MODS=[["biz","营业"],["reserve","预订"],["call","等位"],["delivery","外卖"],
 ["members","会员"],["marketing","营销活动"],["store","店面设置"],["miniapp","小程序"],["stock","库存"],
 ["finance","财务"],["reports","报表"],["people","人员"],["group","集团管理"],
 ["smart","智能中心"],["devices","设备"],["printers","打印"],["tools","工具"],
 ["chat","通讯中心"],["system","系统设置"]];
function isFastFoodMode(){return bizModeName()==="快餐"}
function modeNavAllowed(v){var m=S.store.mode||"";var fast=["快餐","奶茶","咖啡","零售"].indexOf(m)>=0;
 if(m==="快餐"&&["biz","reserve","call","bakery"].indexOf(v)>=0)return false;
 if(fast&&["reserve","call"].indexOf(v)>=0)return false;
 if(m==="零售"&&v==="delivery")return false;
 if(["中餐","自助餐"].indexOf(m)>=0&&v==="delivery")return true;
 return true}
function topNavCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.topNav)S.theme.topNav={};
 var c=S.theme.topNav;
 if(c.show===undefined)c.show=true;
 if(!c.w)c.w=0;if(!c.h)c.h=48;if(!c.fs)c.fs=14;
 if(!c.fg)c.fg="#111111";if(!c.bg)c.bg="#ffffff";
 if(!Array.isArray(c.hidden))c.hidden=[];
 return c}
function hexLum(hex){
 var m=/^#?([0-9a-f]{6})$/i.exec(hex||"");if(!m)return 1;
 var n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 function f(v){v=v/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
 return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)}
function topNavFixContrast(c){
 var lb=hexLum(c.bg),lf=hexLum(c.fg);
 var ratio=(Math.max(lb,lf)+0.05)/(Math.min(lb,lf)+0.05);
 if(ratio>=4.5)return false;
 c.fg=lb<0.25?"#e8cf9e":(lb<0.6?"#ffffff":"#111111");
 return true}
/* split-gpt: menuPoolEls 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function menuPureOp(b){
 var a=(b.getAttribute("data-act")||"")+" "+(b.textContent||"").trim();
 return /(cancel|close|confirm|delete|remove|checkout|submit|logout|exit)/i.test(b.getAttribute("data-act")||"")
  ||/^(取消|确认|关闭|删除|确定|结账确认)$/.test((b.textContent||"").trim())}
function menuItemKey(b){
 return b.getAttribute("data-menu-id")
  ||[(b.getAttribute("data-act")||""),(b.getAttribute("data-v")||b.getAttribute("data-a")||""),
     (b.textContent||"").trim().replace(/\s+/g," ").slice(0,24)].join("|")}
/* split-gpt: menuPoolKey 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: menuPoolItems 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
