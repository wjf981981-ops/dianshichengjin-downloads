function applyTheme(){var th=S.theme,r=document.documentElement.style;
 ensureCustomText();
 /* 最低配置超级流畅：低配自动关动态毛玻璃降特效 */
 if(window._lowDevice==null){
  window._lowDevice=/Windows NT 6\.[01]/.test(navigator.userAgent)
   ||(function(){var m=navigator.userAgent.match(/Chrome\/(\d+)/);
     return m&&parseInt(m[1],10)<110})()
   ||!(window.CSS&&CSS.supports&&CSS.supports("color","color-mix(in srgb, red, blue)"))
   ||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)
   ||(navigator.deviceMemory&&navigator.deviceMemory<=4)
   ||(navigator.connection&&navigator.connection.saveData)
   ||window.matchMedia("(prefers-reduced-motion: reduce)").matches}
 if(window._isWin7==null)window._isWin7=/Windows NT 6\.1/.test(navigator.userAgent);
 var fxNone=th.perfMode==="none"||window._isWin7||isAndroidApp(); /* 安卓没必要效果全去掉（老公2026-12-21） */
 var perfFast=fxNone||th.perfMode==="fast"
  ||(th.perfMode!=="full"&&(window._lowDevice||window._fpsLow));
 document.body.classList.toggle("win7",!!window._isWin7);
 if(th.suite==="win11"||th.suite==="macwall"||th.suiteHome==="win11"||th.suiteHome==="macwall"||th.suiteModule==="win11"||th.suiteModule==="macwall"){
  var _dc=BG_SUITES.dscj;th.suite="dscj";th.suiteHome="dscj";th.suiteModule="dscj";
  ["primary","accent","side","bg","border","text","muted","radius","shape","glassStyle","glassBlur","glassAlpha","iconShape"].forEach(function(k){th[k]=_dc[k]})}
 var _suiteId=(typeof view!=="undefined"&&(view==="home"||view==="login"))
  ?(th.suiteHome||th.suite):(th.suiteModule||th.suite);
 if(_suiteId&&!th.bgImage&&String(th.bg||"").toLowerCase()==="#f5efe6")
  document.body.setAttribute("data-suite",_suiteId);
 else document.body.removeAttribute("data-suite");
 document.body.classList.toggle("lowperf",!!perfFast);
 document.body.classList.toggle("perf-fast",!!perfFast);
 /* 配色定版：只输出两套——深底金字/白字，或白底深字；中间色背景一律归到白底 */
 function _rgb(h){h=String(h||"#000000").replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");
  var n=parseInt(h.slice(0,6),16);if(isNaN(n))n=0;return[n>>16&255,n>>8&255,n&255]}
 function _lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
  return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])}
 function _hex(c){return "#"+c.map(function(v){return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")}).join("")}
 function _mix(c,t,k){return c.map(function(v,i){return v+(t[i]-v)*k})}
 function _adj(hex,dark){var c=_rgb(hex);for(var i=0;i<28;i++){var L=_lum(c);
   if(dark?L>=0.24:L<=0.13)break;c=_mix(c,dark?[255,255,255]:[0,0,0],0.12)}return _hex(c)}
 var _dark=_lum(_rgb(th.bg))<0.12;
 var _primary=_adj(th.primary||"#a97c3f",_dark),_accent=_adj(th.accent||"#b98a45",_dark);
 var _side=_dark?_hex(_mix(_rgb(th.side||"#141519"),[0,0,0],0.3)):"#141519";
 r.setProperty("--primary",_primary);r.setProperty("--side",_side);
 r.setProperty("--accent",_accent);
 if(_dark){
  r.setProperty("--bg",th.bg);
  r.setProperty("--surface",_hex(_mix(_rgb(_side),[255,255,255],0.07)));
  r.setProperty("--surface2",_hex(_mix(_rgb(_side),[255,255,255],0.13)));
  r.setProperty("--text","#ffffff");r.setProperty("--muted","#ddd6c4");
  r.setProperty("--ink","#f5f1e6");r.setProperty("--on-primary","#141519");
  r.setProperty("--border","rgba(201,168,106,.45)");r.setProperty("--line","rgba(201,168,106,.45)");
 }else{
  r.setProperty("--bg",th.bg);r.setProperty("--surface","#ffffff");
  r.setProperty("--surface2","#f4f4f4");
  r.setProperty("--text","#141519");r.setProperty("--muted","#454a52");
  r.setProperty("--ink","#141519");r.setProperty("--on-primary","#ffffff");
  r.setProperty("--border","#d4d4d4");r.setProperty("--line","#dcdcdc");
 }
 r.setProperty("--border-w",(th.borderWidth==null?1:th.borderWidth)+"px");
 r.setProperty("--btn-pad-y",(th.btnPad==null?9:th.btnPad)+"px");
 if(!th._fontSongti20261221){th._fontSongti20261221=1;th.uiFont="songti"}r.setProperty("--ui-font",UI_FONTS[th.uiFont]||UI_FONTS.songti);
 r.setProperty("--radius",th.radius+"px");if(!th._fontBump){th._fontBump=1;if(!th.fontsize||th.fontsize===15)th.fontsize=16.5;if(!th.dishFont||th.dishFont===17)th.dishFont=19;if(!th.tblFont)th.tblFont=112}
 r.setProperty("--fontsize",(th.fontsize||16.5)+"px");
 r.setProperty("--tbl-font",String(Math.min(160,Math.max(80,parseInt(th.tblFont,10)||112))/100));
 r.setProperty("--font-scale",String((th.fontsize||16.5)/15));
 r.setProperty("--dish-font",(th.dishFont||19)+"px");
 r.setProperty("--dish-pad",Math.min(32,Math.max(6,parseInt(th.dishPad,10)||16))+"px");
 var _fsv=document.getElementById("fontSizeVal");if(_fsv)_fsv.textContent=String(th.dishFont||17);
 if(!th._fontBold20261221){th._fontBold20261221=1;if(!th.fontWeight||th.fontWeight<600)th.fontWeight=600}
 r.setProperty("--font-weight",String(th.fontWeight||600));
 r.setProperty("--font-style",th.fontStyle||"normal");
 r.setProperty("--letter-spacing",String(th.letterSpacing==null?0.01:th.letterSpacing)+"em");
 var dynOn=!fxNone&&th.dynFx!==false&&!perfFast;
 document.body.classList.toggle("dyn-off",!dynOn);
 var neonC=tableNeonColors();
 r.setProperty("--neon-busy",neonC.busy);r.setProperty("--neon-prebill",neonC.prebill);
 r.setProperty("--neon-reserved",neonC.reserved);r.setProperty("--neon-paid",neonC.paid);
 r.setProperty("--neon-free",neonC.free);
 document.body.classList.toggle("tbl-neon-on",!fxNone&&th.tableNeon!==false);
 var dishHover=dishHoverCfg();
 document.body.classList.toggle("dish-hover-off",!dishHover.on);
 r.setProperty("--dish-hover-gradient",dishHoverGradient(dishHover));
 var tblBg=tableBgCfg();
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-tblbg-"+k,tblBg[k].mode);
  r.setProperty("--tblbg-"+k,tblBg[k].color);
  var hx=tblBg[k].color;
  var lum2=(0.299*parseInt(hx.slice(1,3),16)+0.587*parseInt(hx.slice(3,5),16)
   +0.114*parseInt(hx.slice(5,7),16))/255;
  r.setProperty("--tblbg-"+k+"-text",lum2>0.58?"#191b20":"#ffffff")});
 var tblBorder=tableBorderCfg();
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-tblborder-"+k,tblBorder[k])});
 var rtbl=reserveTableCfg();
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-rtblbg-"+k,rtbl.bg[k].mode);
  document.body.setAttribute("data-rtblborder-"+k,rtbl.border[k]);
  r.setProperty("--rtblbg-"+k,rtbl.bg[k].color);
  r.setProperty("--rtbl-neon-"+k,rtbl.neon[k]);
  var hx2=rtbl.bg[k].color;
  var lum3=(0.299*parseInt(hx2.slice(1,3),16)+0.587*parseInt(hx2.slice(3,5),16)
   +0.114*parseInt(hx2.slice(5,7),16))/255;
  r.setProperty("--rtblbg-"+k+"-text",lum3>0.58?"#191b20":"#ffffff")});
 r.setProperty("--rtbl-font",rtbl.fontSize+"px");
 if(rtbl.textAuto)r.removeProperty("--rtbl-text");
 else r.setProperty("--rtbl-text",rtbl.textColor);
 document.body.classList.toggle("rtbl-neon-on",!fxNone&&rtbl.neonOn!==false);
 ["stroke","shadow","glow","bounce"].forEach(function(fx){
  document.body.classList.toggle("fx-text-"+fx,!fxNone&&th.dynFx!==false&&th.fontEffect===fx);
  document.body.classList.toggle("fx-emo-"+fx,!fxNone&&th.dynFx!==false&&th.emojiEffect===fx)});
 var glowFx=!fxNone&&th.dynFx!==false?glowStyleById(th.glowStyle):null;
 if(glowFx){document.body.setAttribute("data-glow",glowFx[0]);
  document.body.setAttribute("data-glow-mode",glowFx[2]);
  r.setProperty("--glow-a",glowFx[3]);r.setProperty("--glow-b",glowFx[4])}
 else{document.body.removeAttribute("data-glow");
  document.body.removeAttribute("data-glow-mode")}
 document.body.classList.toggle("fx-shine",
  !fxNone&&th.dynFx!==false&&th.shineFx!==false&&!glowFx&&th.glowStyle!=="off");
 var islC=islandColors();
 document.body.setAttribute("data-island",th.islandMode||"classic");
 r.setProperty("--isl-bg1",islC.bg1);r.setProperty("--isl-bg2",islC.bg2);
 r.setProperty("--isl-text",islC.text);r.setProperty("--isl-dot",islC.dot);
 r.setProperty("--isl-glow",islC.glow);r.setProperty("--isl-border",islC.border);
 document.body.classList.toggle("tbl-island-on",!fxNone&&th.dynFx!==false&&th.tableScroll===true);
 applyCat();
 var shapes={square:[7,9],round:[14,th.radius||20],capsule:[999,28]};
 var sh=shapes[th.shape]||shapes.round;
 r.setProperty("--btn-radius",sh[0]+"px");r.setProperty("--card-radius",sh[1]+"px");
 document.documentElement.setAttribute("data-mode",_dark?"dark":"light");
 r.setProperty("--gold-soft","color-mix(in srgb,"+_primary+" 12%,transparent)");
 var gs=th.glassStyle||"frost";
 document.body.classList.toggle("glass-on",!perfFast&&(gs==="frost"||gs==="clear"));
 document.body.classList.toggle("glass-clear",gs==="clear");
 document.body.classList.toggle("glass-no-btn",th.glassBtn===false);
 document.body.classList.toggle("glass-no-icon",th.glassIcon===false);
 var gBlur=th.glassBlur==null?18:th.glassBlur;
 if(gs==="clear")gBlur=Math.min(gBlur,6);
 r.setProperty("--glass-blur",gBlur+"px");
 var gA=Math.max(94,th.glassAlpha==null?94:th.glassAlpha);
 r.setProperty("--glass-a",gA+"%");
 r.setProperty("--glass-dark-a","97%");
 r.setProperty("--icon-scale",String((th.iconScale==null?100:th.iconScale)/100));
 r.setProperty("--icon-radius",{square:"18%",round:"33%",circle:"50%",capsule:"999px"}[th.iconShape||"round"]||"33%");
 var bgTex=th.bgTexture||"none";
 if(bgTex&&bgTex!=="none")document.body.setAttribute("data-bgtex",bgTex);
 else document.body.removeAttribute("data-bgtex");
 var bgEl=document.getElementById("bgLayer");
 if(bgEl){var img=isAndroidApp()?"":safeQr(th.bgImage);var wpCss=img||isAndroidApp()?"":edgeWallpaperCss(th.wallpaper);
  if(img||wpCss){var _bgKey=img||wpCss;
   if(bgEl.dataset.bgKey!==_bgKey){bgEl.dataset.bgKey=_bgKey;
    if(img){bgEl.style.background="";bgEl.style.backgroundImage='url("'+img+'")';bgEl.style.backgroundSize="cover"}
    else{bgEl.style.background=wpCss;bgEl.style.backgroundSize="cover"}}
   bgEl.style.opacity=Math.min(1,th.bgOpacity==null?0.35:th.bgOpacity);
   bgEl.style.filter="blur("+(th.bgBlur||0)+"px)"}
  else{if(bgEl.dataset.bgKey){bgEl.dataset.bgKey="";bgEl.style.background="";bgEl.style.backgroundImage=""}
   bgEl.style.backgroundSize="";
   bgEl.style.opacity=(bgTex&&bgTex!=="none")||document.body.getAttribute("data-suite")?1:0;
   bgEl.style.filter=""}}}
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
