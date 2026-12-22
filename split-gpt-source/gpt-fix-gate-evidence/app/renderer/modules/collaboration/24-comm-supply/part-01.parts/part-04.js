function __fsc102952(__fsL102945){
if(__fsL102945.rmap[__fsL102945.e.target.id]){S.theme[__fsL102945.rmap[__fsL102945.e.target.id][0]]=__fsL102945.e.target.id==="th-font"?parseFloat(__fsL102945.e.target.value):parseInt(__fsL102945.e.target.value,10);
  if(__fsL102945.e.target.id==="th-font")fontDragPreview(S.theme.fontsize);
  else{__fsL102945._lv=({"th-radius":["--radius",__fsL102945.e.target.value+"px"],
   "th-border-width":["--border-w",__fsL102945.e.target.value+"px"],
   "th-btn-pad":["--btn-pad-y",__fsL102945.e.target.value+"px"],
   "th-glass-blur":["--glass-blur",__fsL102945.e.target.value+"px"],
   "th-glass-alpha":["--glass-a",Math.max(94,parseInt(__fsL102945.e.target.value,10)||94)+"%"],
   "th-icon-scale":["--icon-scale",String((parseInt(__fsL102945.e.target.value,10)||100)/100)]}[__fsL102945.e.target.id]);
   if(__fsL102945._lv)themeLiveVar(__fsL102945._lv[0],__fsL102945._lv[1]);
   if(__fsL102945.e.target.id==="th-bg-blur"){__fsL102945._bg=(document.getElementById("bgLayer"));
    if(__fsL102945._bg)__fsL102945._bg.style.filter="blur("+(parseInt(__fsL102945.e.target.value,10)||0)+"px)"}}
  __fsL102945.rv=(document.getElementById(__fsL102945.e.target.id+"-v"));if(__fsL102945.rv)__fsL102945.rv.textContent=__fsL102945.e.target.value+__fsL102945.rmap[__fsL102945.e.target.id][1]}
}
function __fsc102953(__fsL102945){
if(__fsL102945.e.target.id==="th-bg-opacity"){S.theme.bgOpacity=parseFloat(__fsL102945.e.target.value);
  __fsL102945._bg2=(document.getElementById("bgLayer"));
  if(__fsL102945._bg2&&__fsL102945._bg2.dataset.bgKey)__fsL102945._bg2.style.opacity=Math.min(1,S.theme.bgOpacity);
  __fsL102945.ov=(document.getElementById("th-bg-opacity-v"));if(__fsL102945.ov)__fsL102945.ov.textContent=__fsL102945.e.target.value}
if(/^mt-(text|size|opacity|speed|bend|color|on)$/.test(__fsL102945.e.target.id||"")){var __fso102948=__fsc102946(__fsL102945);if(!__fso102948)__fso102948=__fsc102947(__fsL102945);if(__fso102948&&(__fso102948.__r||__fso102948.__b||__fso102948.__c))return __fso102948;}
}
function __fsc102954(__fsL102945){
if(__fsL102945.e.target.id==="ui-font-range"||__fsL102945.e.target.id==="ui-font-num"){
  if(!S.theme)S.theme={};
  S.theme.fontsize=Math.min(20,Math.max(13,parseFloat(__fsL102945.e.target.value)||16.5));
  fontDragPreview(S.theme.fontsize);
  __fsL102945._ur=(document.getElementById("ui-font-range"));__fsL102945._un=(document.getElementById("ui-font-num"));
  if(__fsL102945._ur&&__fsL102945.e.target!==__fsL102945._ur)__fsL102945._ur.value=S.theme.fontsize;
  if(__fsL102945._un&&__fsL102945.e.target!==__fsL102945._un)__fsL102945._un.value=S.theme.fontsize}
if(__fsL102945.e.target.id==="th-ui-font"){S.theme.uiFont=__fsL102945.e.target.value;applyTheme()}
if(__fsL102945.e.target.id==="th-font-style"){S.theme.fontStyle=__fsL102945.e.target.value;applyTheme()}
if(__fsL102945.e.target.id==="th-font-effect"){S.theme.fontEffect=__fsL102945.e.target.value;if(__fsL102945.e.target.value!=="none")S.theme.dynFx=true;applyTheme();save()}
}
function __fsc102955(__fsL102945){
if(__fsL102945.e.target.id==="th-emoji-effect"){S.theme.emojiEffect=__fsL102945.e.target.value;if(__fsL102945.e.target.value!=="none")S.theme.dynFx=true;applyTheme();save()}
if(__fsL102945.e.target.id==="th-font-weight"){S.theme.fontWeight=parseInt(__fsL102945.e.target.value,10);
  themeLiveVar("--font-weight",String(S.theme.fontWeight))}
if(__fsL102945.e.target.id==="th-letter-spacing"){S.theme.letterSpacing=parseFloat(__fsL102945.e.target.value);
  themeLiveVar("--letter-spacing",String(S.theme.letterSpacing)+"em")}
if(__fsL102945.e.target.id==="emoji-module")window._emojiModule=__fsL102945.e.target.value;
if(__fsL102945.e.target.id==="th-dyn-fx"){S.theme.dynFx=__fsL102945.e.target.checked;applyTheme();save()}
if(__fsL102945.e.target.id==="th-shine-fx"){S.theme.shineFx=__fsL102945.e.target.checked;if(__fsL102945.e.target.checked&&S.theme.glowStyle==="off")S.theme.glowStyle="default";applyTheme();save()}
if(/^isl-(bg1|bg2|text|dot|glow)$/.test(__fsL102945.e.target.id)){
  if(!S.theme.islandColors)S.theme.islandColors={};
  S.theme.islandColors[__fsL102945.e.target.id.slice(4)]=__fsL102945.e.target.value;
  S.theme.islandMode="custom";applyTheme();save()}
if(__fsL102945.e.target.id==="dl-plat-sel"){window._dlPlat=__fsL102945.e.target.value;render()}
}
function __fsc102956(__fsL102945){
if(__fsL102945.e.target.id==="tn-show"){topNavCfg().show=__fsL102945.e.target.checked;save();render()}
if(/^tn-(w|h|fs)$/.test(__fsL102945.e.target.id)){
  __fsL102945.tnK=({w:"w",h:"h",fs:"fs"}[__fsL102945.e.target.id.slice(3)]);
  topNavCfg()[__fsL102945.tnK]=parseInt(__fsL102945.e.target.value,10);
  __fsL102945.tnV=(document.getElementById(__fsL102945.e.target.id+"-v"));
  if(__fsL102945.tnV)__fsL102945.tnV.textContent=__fsL102945.e.target.value+"px";
  __fsL102945.tnP=(document.getElementById("tn-preview"));
  if(__fsL102945.tnP){__fsL102945.tnC=(topNavCfg());
   __fsL102945.tnP.querySelectorAll("button").forEach(function(b){
    b.style.height=__fsL102945.tnC.h+"px";b.style.fontSize=__fsL102945.tnC.fs+"px";
    b.style.width=__fsL102945.tnC.w?__fsL102945.tnC.w+"px":""})}}
if(/^tn-(fg|bg)$/.test(__fsL102945.e.target.id)){
  __fsL102945.tnC2=(topNavCfg());__fsL102945.tnC2[__fsL102945.e.target.id.slice(3)]=__fsL102945.e.target.value;
  if(topNavFixContrast(__fsL102945.tnC2)){
   toast("对比度不够，文字已自动改成"+(hexLum(__fsL102945.tnC2.bg)<0.6?"金/白字":"深字"));
   __fsL102945.tnFg=(document.getElementById("tn-fg"));if(__fsL102945.tnFg)__fsL102945.tnFg.value=__fsL102945.tnC2.fg}
  save();renderNav();
  __fsL102945.tnP2=(document.getElementById("tn-preview"));
  if(__fsL102945.tnP2)__fsL102945.tnP2.querySelectorAll("button").forEach(function(b){
   b.style.color=__fsL102945.tnC2.fg;b.style.background=__fsL102945.tnC2.bg})}
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-tn-mod")){
  __fsL102945.tnM=(__fsL102945.e.target.getAttribute("data-tn-mod"));__fsL102945.tnC3=(topNavCfg());
  if(__fsL102945.e.target.checked)__fsL102945.tnC3.hidden=__fsL102945.tnC3.hidden.filter(function(x){return x!==__fsL102945.tnM});
  else if(__fsL102945.tnC3.hidden.indexOf(__fsL102945.tnM)<0)__fsL102945.tnC3.hidden.push(__fsL102945.tnM);
  save();renderNav()}
}
function __fsc102957(__fsL102945){
if(/^hero-(bg|fg)$/.test(__fsL102945.e.target.id)){
  __fsL102945.hc2=(heroCfg());__fsL102945.hc2[__fsL102945.e.target.id.slice(5)]=__fsL102945.e.target.value;S.theme.userColor20261219=1;
  if(heroFixContrast(__fsL102945.hc2)){toast("对比度不够，文字已自动改成"
   +(hexLum(__fsL102945.hc2.bg)<0.3?"浅色":"深色"));
   __fsL102945.hFg=(document.getElementById("hero-fg"));if(__fsL102945.hFg)__fsL102945.hFg.value=__fsL102945.hc2.fg}
  save();__fsL102945.hp=(document.getElementById("heroPreview"));
  if(__fsL102945.hp){__fsL102945.hp.style.setProperty("--hero-bg",__fsL102945.hc2.bg);
   __fsL102945.hp.style.setProperty("--hero-fg",__fsL102945.hc2.fg)}}
if(/^hero-(scale|w)$/.test(__fsL102945.e.target.id)){
  __fsL102945.hc3=(heroCfg());__fsL102945.hc3[__fsL102945.e.target.id.slice(5)]=parseInt(__fsL102945.e.target.value,10);
  save();__fsL102945.hv=(document.getElementById(__fsL102945.e.target.id+"-v"));
  if(__fsL102945.hv)__fsL102945.hv.textContent=__fsL102945.e.target.value+"%";
  __fsL102945.hp2=(document.getElementById("heroPreview"));
  if(__fsL102945.hp2){__fsL102945.hp2.style.setProperty("--hero-scale",__fsL102945.hc3.scale/100);
   __fsL102945.hp2.style.width=__fsL102945.hc3.w+"%"}}
if(__fsL102945.e.target.id==="hero-show"){heroCfg().show=__fsL102945.e.target.checked;save();render()}
if(__fsL102945.e.target.id==="today-show"){todayCfg().show=__fsL102945.e.target.checked;save();render()}
}
function __fsc102958(__fsL102945){
if(/^today-(bg|fg)$/.test(__fsL102945.e.target.id)){
  __fsL102945.tc2=(todayCfg());__fsL102945.tc2[__fsL102945.e.target.id.slice(6)]=__fsL102945.e.target.value;S.theme.userColor20261219=1;
  __fsL102945._th=({bg:__fsL102945.tc2.bg,fg:__fsL102945.tc2.fg});
  if(heroFixContrast(__fsL102945._th)){__fsL102945.tc2.fg=__fsL102945._th.fg;toast("对比度不够，文字已自动改成"
   +(hexLum(__fsL102945.tc2.bg)<0.3?"浅色":"深色"));
   __fsL102945.tFg=(document.getElementById("today-fg"));if(__fsL102945.tFg)__fsL102945.tFg.value=__fsL102945.tc2.fg}
  save();__fsL102945.tp=(document.getElementById("todayPreview"));
  if(__fsL102945.tp){__fsL102945.tp.style.setProperty("--today-bg",__fsL102945.tc2.bg);
   __fsL102945.tp.style.setProperty("--today-fg",__fsL102945.tc2.fg)}}
if(/^today-(scale|w)$/.test(__fsL102945.e.target.id)){
  __fsL102945.tc3=(todayCfg());__fsL102945.tc3[__fsL102945.e.target.id.slice(6)]=parseInt(__fsL102945.e.target.value,10);
  save();__fsL102945.tv2=(document.getElementById(__fsL102945.e.target.id+"-v"));
  if(__fsL102945.tv2)__fsL102945.tv2.textContent=__fsL102945.e.target.value+(__fsL102945.e.target.id==="today-w"?"px":"%");
  __fsL102945.tp2=(document.getElementById("todayPreview"));
  if(__fsL102945.tp2)__fsL102945.tp2.style.setProperty("--today-scale",__fsL102945.tc3.scale/100)}
if(__fsL102945.e.target.id==="clock-show"){clockCfg().show=__fsL102945.e.target.checked;save();applyClockCfg()}
if(/^clock-(bg|fg)$/.test(__fsL102945.e.target.id)){
  __fsL102945.cc2=(clockCfg());__fsL102945.cc2[__fsL102945.e.target.id.slice(6)]=__fsL102945.e.target.value;
  __fsL102945._ch=({bg:__fsL102945.cc2.bg,fg:__fsL102945.cc2.fg});
  if(heroFixContrast(__fsL102945._ch)){__fsL102945.cc2.fg=__fsL102945._ch.fg;toast("对比度不够，文字已自动改成"
   +(hexLum(__fsL102945.cc2.bg)<0.3?"浅色":"深色"));
   __fsL102945.cFg=(document.getElementById("clock-fg"));if(__fsL102945.cFg)__fsL102945.cFg.value=__fsL102945.cc2.fg}
  save();applyClockCfg()}
}
function __fsc102959(__fsL102945){
if(__fsL102945.e.target.id==="clock-scale"){
  clockCfg().scale=parseInt(__fsL102945.e.target.value,10);save();
  __fsL102945.cv=(document.getElementById("clock-scale-v"));
  if(__fsL102945.cv)__fsL102945.cv.textContent=__fsL102945.e.target.value+"%";applyClockCfg()}
if(__fsL102945.e.target.id==="th-glass-btn"){S.theme.glassBtn=__fsL102945.e.target.checked;applyTheme();save()}
if(__fsL102945.e.target.id==="th-glass-icon"){S.theme.glassIcon=__fsL102945.e.target.checked;applyTheme();save()}
if(__fsL102945.e.target.id==="printRecQ"){printRecQ=__fsL102945.e.target.value.trim();
  __fsL102945.prl=(document.getElementById("printRecList"));
  if(__fsL102945.prl)__fsL102945.prl.innerHTML=printRecListHtml()}
if(__fsL102945.e.target.id==="th-table-scroll"){S.theme.tableScroll=__fsL102945.e.target.checked;save();render()}
if(/^th-island-(busy|free|reserved)$/.test(__fsL102945.e.target.id)){
  if(!S.theme.islandShow)S.theme.islandShow={};
  S.theme.islandShow[__fsL102945.e.target.id.slice(10)]=__fsL102945.e.target.checked;save();render()}
if(__fsL102945.e.target.id==="th-table-neon"){S.theme.tableNeon=__fsL102945.e.target.checked;applyTheme();save()}
if(__fsL102945.e.target.id==="th-dish-hover-on"){
  __fsL102945.dhNow=(dishHoverCfg());
  S.theme.dishHover={on:__fsL102945.e.target.checked,preset:__fsL102945.dhNow.preset,colors:__fsL102945.dhNow.colors};
  applyTheme();save()}
}
function __fsc102960(__fsL102945){
if(/^th-dish-hover-c[0-5]$/.test(__fsL102945.e.target.id)){
  __fsL102945.dhCols2=([]);
  for(__fsL102945.dhi2=(0);__fsL102945.dhi2<6;__fsL102945.dhi2++){__fsL102945.dhEl2=(document.getElementById("th-dish-hover-c"+__fsL102945.dhi2));
   if(__fsL102945.dhEl2)__fsL102945.dhCols2.push(__fsL102945.dhEl2.value)}
  S.theme.dishHover={on:true,preset:"custom",colors:__fsL102945.dhCols2};
  __fsL102945.dhOnEl=(document.getElementById("th-dish-hover-on"));
  if(__fsL102945.dhOnEl)__fsL102945.dhOnEl.checked=true;
  $$('[data-act="dish-hover-preset"]').forEach(function(b){
   b.classList.remove("pri");b.setAttribute("aria-pressed","false");
   b.innerHTML=b.innerHTML.replace(" · 已选","")});
  applyTheme();save()}
if(/^th-tblbg-(busy|prebill|reserved|paid|free)$/.test(__fsL102945.e.target.id)){
  if(!S.theme.tableBg)S.theme.tableBg={};
  __fsL102945.bgK2=(__fsL102945.e.target.id.slice(9));
  if(!S.theme.tableBg[__fsL102945.bgK2])S.theme.tableBg[__fsL102945.bgK2]={};
  S.theme.tableBg[__fsL102945.bgK2].color=__fsL102945.e.target.value;
  S.theme.tableBg[__fsL102945.bgK2].mode="solid";S.theme.userColor20261219=1;
  applyTheme();save();render()}
if(__fsL102945.e.target.id==="res-tbl-font"){reserveTableCfg().fontSize=parseInt(__fsL102945.e.target.value,10);
  themeLiveVar("--rtbl-font",reserveTableCfg().fontSize+"px");
  __fsL102945.rfv=(document.getElementById("res-tbl-font-v"));
  if(__fsL102945.rfv)__fsL102945.rfv.textContent=__fsL102945.e.target.value+"px"}
if(__fsL102945.e.target.id==="res-tbl-text"){__fsL102945.rtc2=(reserveTableCfg());
  __fsL102945.rtc2.textColor=__fsL102945.e.target.value;__fsL102945.rtc2.textAuto=false;
  __fsL102945.rta=(document.getElementById("res-tbl-text-auto"));
  if(__fsL102945.rta)__fsL102945.rta.checked=false;applyTheme();save()}
if(__fsL102945.e.target.id==="res-tbl-text-auto"){reserveTableCfg().textAuto=__fsL102945.e.target.checked;
  applyTheme();save()}
}
function __fsc102961(__fsL102945){
if(/^res-tblbg-(busy|prebill|reserved|paid|free)$/.test(__fsL102945.e.target.id)){
  __fsL102945.rbgK2=(__fsL102945.e.target.id.slice(10));
  reserveTableCfg().bg[__fsL102945.rbgK2].color=__fsL102945.e.target.value;
  reserveTableCfg().bg[__fsL102945.rbgK2].mode="solid";S.theme.userColor20261219=1;
  applyTheme();save()}
if(/^res-neon-(busy|prebill|reserved|paid|free)$/.test(__fsL102945.e.target.id)){
  reserveTableCfg().neon[__fsL102945.e.target.id.slice(9)]=__fsL102945.e.target.value;S.theme.userColor20261219=1;
  applyTheme();save()}
if(__fsL102945.e.target.id==="res-table-neon"){reserveTableCfg().neonOn=__fsL102945.e.target.checked;
  applyTheme();save()}
if(__fsL102945.e.target.id==="res-island-on"){reserveTableCfg().island.on=__fsL102945.e.target.checked;
  save();render()}
if(/^res-island-(busy|free|reserved)$/.test(__fsL102945.e.target.id)){
  reserveTableCfg().island[__fsL102945.e.target.id.slice(11)]=__fsL102945.e.target.checked;
  save();render()}
if(__fsL102945.e.target.id==="res-island-speed"){
  /* 与营业共用同一速度字段, 所有桌同速 */
  S.theme.tableScrollSpeed=parseInt(__fsL102945.e.target.value,10);
  reserveTableCfg().island.speed=S.theme.tableScrollSpeed;save();islMeasureAll();
  __fsL102945.risv=(document.getElementById("res-island-speed-v"));
  if(__fsL102945.risv)__fsL102945.risv.textContent=__fsL102945.e.target.value}
if(/^res-isl-(bg1|bg2|text|dot|glow)$/.test(__fsL102945.e.target.id)){
  __fsL102945.risl=(reserveTableCfg().island);
  __fsL102945.risl.colors[__fsL102945.e.target.id.slice(8)]=__fsL102945.e.target.value;
  __fsL102945.risl.mode="custom";save()}
if(__fsL102945.e.target.id==="res-tbl-graphic"){reserveTableCfg().showGraphic=__fsL102945.e.target.checked;
  save();render()}
if(__fsL102945.e.target.id==="res-tbl-seats"){reserveTableCfg().showSeats=__fsL102945.e.target.checked;
  save();render()}
}
function __fsc102962(__fsL102945){
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-res-tbl-field-on")){
  __fsL102945.rkOn=(__fsL102945.e.target.getAttribute("data-res-tbl-field-on"));
  reserveTableFieldsCfg().forEach(function(f){if(f.k===__fsL102945.rkOn)f.on=__fsL102945.e.target.checked});
  save();render()}
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-res-tbl-field-label")){
  __fsL102945.rkLb=(__fsL102945.e.target.getAttribute("data-res-tbl-field-label"));__fsL102945.rvLb=(__fsL102945.e.target.value.trim());
  __fsL102945.rdefLb=((RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===__fsL102945.rkLb})[0]||[])[1]);
  reserveTableFieldsCfg().forEach(function(f){if(f.k===__fsL102945.rkLb)f.label=__fsL102945.rvLb||__fsL102945.rdefLb});
  save()}
__fsL102945._rsz=(__fsL102945.e.target.getAttribute&&(__fsL102945.e.target.getAttribute("data-res-tbl-size")
  ||__fsL102945.e.target.getAttribute("data-res-tbl-size-num")));
}
function __fsc102963(__fsL102945){
if(__fsL102945._rsz){__fsL102945.rlay=(reserveTableCfg().layout);
  if(!__fsL102945.rlay.cardW)__fsL102945.rlay.cardW=220;if(!__fsL102945.rlay.cardH)__fsL102945.rlay.cardH=200;
  __fsL102945.rlim=(__fsL102945._rsz==="cardW"?[120,360]:[80,320]);
  __fsL102945.rlay[__fsL102945._rsz]=Math.max(__fsL102945.rlim[0],Math.min(__fsL102945.rlim[1],parseInt(__fsL102945.e.target.value,10)||__fsL102945.rlim[0]));
  $$("[data-res-tbl-size],[data-res-tbl-size-num]").forEach(function(x){
   var kk=x.getAttribute("data-res-tbl-size")||x.getAttribute("data-res-tbl-size-num");
   if(__fsL102945.rlay[kk])x.value=__fsL102945.rlay[kk]});
  $$(".res-tbl-size-demo").forEach(function(x){
   x.style.width=__fsL102945.rlay.cardW+"px";x.style.minHeight=__fsL102945.rlay.cardH+"px"});
  save()}
if(/^th-neon-(busy|prebill|reserved|paid|free)$/.test(__fsL102945.e.target.id)){
  if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
  S.theme.tableNeonColors[__fsL102945.e.target.id.slice(8)]=__fsL102945.e.target.value;S.theme.userColor20261219=1;applyTheme();save()}
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-tbl-field-on")){
  __fsL102945.kOn=(__fsL102945.e.target.getAttribute("data-tbl-field-on"));
  tableFieldsCfg().forEach(function(f){if(f.k===__fsL102945.kOn)f.on=__fsL102945.e.target.checked});
  save();render()}
}
function __fsc102964(__fsL102945){
if(__fsL102945.e.target.getAttribute&&__fsL102945.e.target.getAttribute("data-tbl-field-label")){
  __fsL102945.kLb=(__fsL102945.e.target.getAttribute("data-tbl-field-label"));__fsL102945.vLb=(__fsL102945.e.target.value.trim());
  __fsL102945.defLb=((TABLE_FIELDS_DEF.filter(function(d){return d[0]===__fsL102945.kLb})[0]||[])[1]);
  tableFieldsCfg().forEach(function(f){if(f.k===__fsL102945.kLb)f.label=__fsL102945.vLb||__fsL102945.defLb});
  save();render()}
if(__fsL102945.e.target.id==="th-table-scroll-speed"){
  S.theme.tableScrollSpeed=parseInt(__fsL102945.e.target.value,10)}
if(__fsL102945.e.target.id==="br-font"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.font=__fsL102945.e.target.value;applyBrand()}
}
function __fsc102965(__fsL102945){
if(__fsL102945.e.target.id==="br-name-size"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameSize=parseInt(__fsL102945.e.target.value,10)||27;
  themeLiveVar("--tt-store-base",Math.max(18,Math.min(40,S.brand.nameSize))+"px");
  __fsL102945._sn=(document.getElementById("storeName"));
  if(__fsL102945._sn)__fsL102945._sn.style.fontSize=Math.max(18,Math.min(40,S.brand.nameSize))+"px";
  __fsL102945._bp=(document.getElementById("br-preview-name"));
  if(__fsL102945._bp)__fsL102945._bp.style.fontSize=Math.max(18,Math.min(40,S.brand.nameSize))+"px"}
if(__fsL102945.e.target.id==="br-name-color"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameColor=__fsL102945.e.target.value;applyBrand()}
if(__fsL102945.e.target.id==="br-tt-size"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.textTplSize=Math.max(50,Math.min(200,parseInt(__fsL102945.e.target.value,10)||100));
  themeLiveVar("--tt-scale",String(S.brand.textTplSize/100))}
if(__fsL102945.e.target.type==="range"){__fsL102945.dvv=(document.getElementById(__fsL102945.e.target.id+"-v"));
  if(__fsL102945.dvv)__fsL102945.dvv.textContent=__fsL102945.e.target.value}
}
document.addEventListener("input",function (e){var __fsL102945={__this:this,__args:arguments};__fsL102945.e=e;var __hs=[__fsc102949,__fsc102950,__fsc102951,__fsc102952,__fsc102953,__fsc102954,__fsc102955,__fsc102956,__fsc102957,__fsc102958,__fsc102959,__fsc102960,__fsc102961,__fsc102962,__fsc102963,__fsc102964,__fsc102965];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102945);if(__o&&__o.__r)return __o.v}});
/* 滑杆松手：全量应用一次并保存（拖动中只预览/单变量，见themeLiveVar） */
document.addEventListener("change",function(e){
 var id=e.target.id||"";
 if(["th-font","ui-font-range","ui-font-num","th-radius","th-border-width",
     "th-btn-pad","th-bg-blur","th-glass-blur","th-glass-alpha","th-icon-scale",
     "th-bg-opacity","th-font-weight","th-letter-spacing","dish-font-range",
     "dish-font-num","dish-pad-range","dish-pad-num","res-tbl-font",
     "th-primary","th-accent","th-side","th-bg","th-border","th-text",
     "th-muted"].indexOf(id)>=0){applyTheme();save()}
 else if(id==="br-name-size"||id==="br-tt-size"){applyBrand();save()}
 else if(/^tn-(w|h|fs)$/.test(id)){save();renderNav()}
 else if(id==="th-table-scroll-speed"){save();islMeasureAll()}
 else if(e.target.getAttribute&&(e.target.getAttribute("data-tbl-font")
   ||e.target.getAttribute("data-tbl-font-num"))){save();fitTableCards()}
});
function readImageScaled(file,maxSide,cb){
 /* T680/T681: 坏图不进库; 大图即使边长不大也重新压缩, 不让手机原图整张进库 */
 if(file&&file.size>20*1024*1024){toast("图片超过20MB，换一张小一点的");cb("");return}
 var r=new FileReader();
 r.onload=function(){var img=new Image();
  img.onload=function(){try{
   var scale=Math.min(1,maxSide/Math.max(img.width,img.height));
   if(scale>=1&&file.size<=1536*1024){cb(safeQr(r.result));return}
   var cv=document.createElement("canvas");
   cv.width=Math.max(1,Math.round(img.width*scale));
   cv.height=Math.max(1,Math.round(img.height*scale));
   cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
   var out=cv.toDataURL("image/jpeg",0.85);
   if(out.length>4*1024*1024)out=cv.toDataURL("image/jpeg",0.6);
   cb(safeQr(out))}catch(e){toast("图片处理失败，换一张试试");cb("")}};
  img.onerror=function(){toast("这张图片读不了（文件损坏或格式不对），换一张");cb("")};
  img.src=r.result};
 r.onerror=function(){toast("图片读取失败，换一张");cb("")};
 r.readAsDataURL(file)}
function __fsc102967(__fsL102966){
if(__fsL102966.e.target.id==="br-tt-size"){__fsL102966._v=(document.getElementById("br-tt-size-v"));if(__fsL102966._v)__fsL102966._v.textContent=__fsL102966.e.target.value+"%"}
if(__fsL102966.e.target.id&&__fsL102966.e.target.id.indexOf("tb-")===0)tbPreviewRefresh();
__fsL102966._nbg=(__fsL102966.e.target.getAttribute&&__fsL102966.e.target.getAttribute("data-namebg"));
if(__fsL102966._nbg){__fsL102966._nc=(nameBgCfg());__fsL102966._nc[__fsL102966._nbg]=__fsL102966.e.target.value;
  if(__fsL102966._nbg!=="text")__fsL102966._nc.preset="custom";applyNameBg();save()}
if(__fsL102966.e.target.hasAttribute&&__fsL102966.e.target.hasAttribute("data-namebg-grad")){
  nameBgCfg().grad=__fsL102966.e.target.checked;nameBgCfg().preset="custom";
  applyNameBg();save()}
}
function __fsc102968(__fsL102966){
if(__fsL102966.e.target.getAttribute&&(__fsL102966.e.target.getAttribute("data-tbl-font")||__fsL102966.e.target.getAttribute("data-tbl-font-num"))){
  if(!S.theme)S.theme={};
  S.theme.tblFont=Math.min(160,Math.max(80,parseInt(__fsL102966.e.target.value,10)||112));
  themeLiveVar("--tbl-font",String(S.theme.tblFont/100));
  $$("[data-tbl-font],[data-tbl-font-num]").forEach(function(x){if(x!==__fsL102966.e.target)x.value=S.theme.tblFont})}
__fsL102966._tsz=(__fsL102966.e.target.getAttribute&&(__fsL102966.e.target.getAttribute("data-tbl-size")
  ||__fsL102966.e.target.getAttribute("data-tbl-size-num")));
if(__fsL102966._tsz)tableCardSizeApply(__fsL102966._tsz,__fsL102966.e.target.value);
__fsL102966._lan=(__fsL102966.e.target.getAttribute&&__fsL102966.e.target.getAttribute("data-tbl-layout-num"));
}
function __fsc102969(__fsL102966){
if(__fsL102966._lan==="cols"||__fsL102966._lan==="rows"){
  if(!S.theme.tableLayout)S.theme.tableLayout={};
  S.theme.tableLayout[__fsL102966._lan]=Math.max(0,Math.min(20,parseInt(__fsL102966.e.target.value,10)||0));
  save();
  $$(".grid-tables").forEach(function(g){
   if(!g.classList.contains("tbl-size-preview"))g.style.cssText=tableGridStyle()})}
__fsL102966._rlan=(__fsL102966.e.target.getAttribute&&__fsL102966.e.target.getAttribute("data-res-tbl-layout-num"));
if(__fsL102966._rlan==="cols"||__fsL102966._rlan==="rows"){
  reserveTableCfg().layout[__fsL102966._rlan]=Math.max(0,Math.min(20,parseInt(__fsL102966.e.target.value,10)||0));
  save();
  __fsL102966._rl=(reserveTableCfg().layout);
  $$(".res-grid").forEach(function(g){g.style.cssText=tblArrangeStyle(__fsL102966._rl,158)})}
if(__fsL102966.e.target.id==="lp-name"||__fsL102966.e.target.id==="lp-size"||__fsL102966.e.target.id==="lp-color")
  lpPreviewRefresh();
}
function __fsc102970(__fsL102966){
__fsL102966.mq=(__fsL102966.e.target.getAttribute&&__fsL102966.e.target.getAttribute("data-mem-q"));
if(__fsL102966.mq){memQ[__fsL102966.mq]=__fsL102966.e.target.value;
  __fsL102966.box=(document.getElementById("memRes-"+__fsL102966.mq));
  if(__fsL102966.box){__fsL102966.box.innerHTML=memResultsHtml(__fsL102966.mq);
   __fsL102966._q=(String(__fsL102966.e.target.value||"").trim());
   __fsL102966._exact=((S.members||[]).filter(function(x){return x.phone===__fsL102966._q}));
   if(__fsL102966._q&&__fsL102966._exact.length===1){
    __fsL102966._btn=(__fsL102966.box.querySelector('[data-act="mem-pick"][data-id="'+__fsL102966._exact[0].id+'"]'));
    if(__fsL102966._btn)setTimeout(function(){__fsL102966._btn.click()},0)}}}
}
document.addEventListener("input",function (e){var __fsL102966={__this:this,__args:arguments};__fsL102966.e=e;var __hs=[__fsc102967,__fsc102968,__fsc102969,__fsc102970];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102966);if(__o&&__o.__r)return __o.v}});
