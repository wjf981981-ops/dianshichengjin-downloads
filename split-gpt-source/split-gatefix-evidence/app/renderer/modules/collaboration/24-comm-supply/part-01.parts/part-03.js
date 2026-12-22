document.addEventListener("input",function(e){
 var map={"th-primary":"primary","th-accent":"accent","th-side":"side","th-bg":"bg",
  "th-border":"border","th-text":"text","th-muted":"muted"};
 if(map[e.target.id]){S.theme[map[e.target.id]]=e.target.value;S.theme.userColor20261219=1;
  themeLiveVar("--"+map[e.target.id],e.target.value)}
 if(e.target.id==="weigh-kg"){var _wamt=$("#weighAmt");
  var _wv2=Math.max(0,parseFloat(e.target.value)||0);
  if(_wamt)_wamt.textContent=money(scaleToJin(_wv2)*(parseFloat(_wamt.getAttribute("data-price"))||0));
  var _wsr=$("#scaleRead");if(_wsr)_wsr.textContent=_wv2.toFixed(scaleUnit()==="克"?0:2)+" "+scaleUnit()}
 var rmap={"th-radius":["radius","px"],"th-font":["fontsize","px"],
  "th-border-width":["borderWidth","px"],"th-btn-pad":["btnPad","px"],
  "th-bg-blur":["bgBlur","px"],"th-glass-blur":["glassBlur","px"],
  "th-glass-alpha":["glassAlpha","%"],"th-icon-scale":["iconScale","%"]};
 if(e.target.id==="dish-font-range"||e.target.id==="dish-font-num"){
  if(!S.theme)S.theme={};
  S.theme.dishFont=Math.min(28,Math.max(12,parseInt(e.target.value,10)||17));
  themeLiveVar("--dish-font",S.theme.dishFont+"px");
  var _pr=document.getElementById("dish-font-range"),_pn=document.getElementById("dish-font-num");
  if(_pr&&e.target!==_pr)_pr.value=S.theme.dishFont;
  if(_pn&&e.target!==_pn)_pn.value=S.theme.dishFont}
 if(e.target.id==="dish-pad-range"||e.target.id==="dish-pad-num"){
  if(!S.theme)S.theme={};
  S.theme.dishPad=Math.min(32,Math.max(6,parseInt(e.target.value,10)||16));
  themeLiveVar("--dish-pad",S.theme.dishPad+"px");
  var _ppr=document.getElementById("dish-pad-range"),_ppn=document.getElementById("dish-pad-num");
  if(_ppr&&e.target!==_ppr)_ppr.value=S.theme.dishPad;
  if(_ppn&&e.target!==_ppn)_ppn.value=S.theme.dishPad}
 if(rmap[e.target.id]){S.theme[rmap[e.target.id][0]]=e.target.id==="th-font"?parseFloat(e.target.value):parseInt(e.target.value,10);
  if(e.target.id==="th-font")fontDragPreview(S.theme.fontsize);
  else{var _lv={"th-radius":["--radius",e.target.value+"px"],
   "th-border-width":["--border-w",e.target.value+"px"],
   "th-btn-pad":["--btn-pad-y",e.target.value+"px"],
   "th-glass-blur":["--glass-blur",e.target.value+"px"],
   "th-glass-alpha":["--glass-a",Math.max(94,parseInt(e.target.value,10)||94)+"%"],
   "th-icon-scale":["--icon-scale",String((parseInt(e.target.value,10)||100)/100)]}[e.target.id];
   if(_lv)themeLiveVar(_lv[0],_lv[1]);
   if(e.target.id==="th-bg-blur"){var _bg=document.getElementById("bgLayer");
    if(_bg)_bg.style.filter="blur("+(parseInt(e.target.value,10)||0)+"px)"}}
  var rv=document.getElementById(e.target.id+"-v");if(rv)rv.textContent=e.target.value+rmap[e.target.id][1]}
 if(e.target.id==="th-bg-opacity"){S.theme.bgOpacity=parseFloat(e.target.value);
  var _bg2=document.getElementById("bgLayer");
  if(_bg2&&_bg2.dataset.bgKey)_bg2.style.opacity=Math.min(1,S.theme.bgOpacity);
  var ov=document.getElementById("th-bg-opacity-v");if(ov)ov.textContent=e.target.value}
 if(/^mt-(text|size|opacity|speed|bend|color|on)$/.test(e.target.id||"")){
  readMiniDecor();var _mt=miniTextCfg();
  if(e.target.id==="mt-text")_mt.text=e.target.value;
  else if(e.target.id==="mt-size")_mt.size=parseInt(e.target.value,10)||30;
  else if(e.target.id==="mt-opacity")_mt.opacity=parseInt(e.target.value,10)||100;
  else if(e.target.id==="mt-speed")_mt.speed=parseInt(e.target.value,10)||0;
  else if(e.target.id==="mt-bend")_mt.bend=parseInt(e.target.value,10)||0;
  else if(e.target.id==="mt-color")_mt[_mt.sub==="text"?"color":_mt.sub]=e.target.value;
  else if(e.target.id==="mt-on")_mt[_mt.sub+"On"]=e.target.checked;
  save();
  var _box=document.getElementById("miniTextCard");
  if(_box&&e.target.id!=="mt-text"){var _tmp=document.createElement("div");
   _tmp.innerHTML=miniTextHtml();_box.replaceWith(_tmp.firstChild)}
  miniPhoneRefresh()}
 if(e.target.id==="ui-font-range"||e.target.id==="ui-font-num"){
  if(!S.theme)S.theme={};
  S.theme.fontsize=Math.min(20,Math.max(13,parseFloat(e.target.value)||16.5));
  fontDragPreview(S.theme.fontsize);
  var _ur=document.getElementById("ui-font-range"),_un=document.getElementById("ui-font-num");
  if(_ur&&e.target!==_ur)_ur.value=S.theme.fontsize;
  if(_un&&e.target!==_un)_un.value=S.theme.fontsize}
 if(e.target.id==="th-ui-font"){S.theme.uiFont=e.target.value;applyTheme()}
 if(e.target.id==="th-font-style"){S.theme.fontStyle=e.target.value;applyTheme()}
 if(e.target.id==="th-font-effect"){S.theme.fontEffect=e.target.value;if(e.target.value!=="none")S.theme.dynFx=true;applyTheme();save()}
 if(e.target.id==="th-emoji-effect"){S.theme.emojiEffect=e.target.value;if(e.target.value!=="none")S.theme.dynFx=true;applyTheme();save()}
 if(e.target.id==="th-font-weight"){S.theme.fontWeight=parseInt(e.target.value,10);
  themeLiveVar("--font-weight",String(S.theme.fontWeight))}
 if(e.target.id==="th-letter-spacing"){S.theme.letterSpacing=parseFloat(e.target.value);
  themeLiveVar("--letter-spacing",String(S.theme.letterSpacing)+"em")}
 if(e.target.id==="emoji-module")window._emojiModule=e.target.value;
 if(e.target.id==="th-dyn-fx"){S.theme.dynFx=e.target.checked;applyTheme();save()}
 if(e.target.id==="th-shine-fx"){S.theme.shineFx=e.target.checked;if(e.target.checked&&S.theme.glowStyle==="off")S.theme.glowStyle="default";applyTheme();save()}
 if(/^isl-(bg1|bg2|text|dot|glow)$/.test(e.target.id)){
  if(!S.theme.islandColors)S.theme.islandColors={};
  S.theme.islandColors[e.target.id.slice(4)]=e.target.value;
  S.theme.islandMode="custom";applyTheme();save()}
 if(e.target.id==="dl-plat-sel"){window._dlPlat=e.target.value;render()}
 if(e.target.id==="tn-show"){topNavCfg().show=e.target.checked;save();render()}
 if(/^tn-(w|h|fs)$/.test(e.target.id)){
  var tnK={w:"w",h:"h",fs:"fs"}[e.target.id.slice(3)];
  topNavCfg()[tnK]=parseInt(e.target.value,10);
  var tnV=document.getElementById(e.target.id+"-v");
  if(tnV)tnV.textContent=e.target.value+"px";
  var tnP=document.getElementById("tn-preview");
  if(tnP){var tnC=topNavCfg();
   tnP.querySelectorAll("button").forEach(function(b){
    b.style.height=tnC.h+"px";b.style.fontSize=tnC.fs+"px";
    b.style.width=tnC.w?tnC.w+"px":""})}}
 if(/^tn-(fg|bg)$/.test(e.target.id)){
  var tnC2=topNavCfg();tnC2[e.target.id.slice(3)]=e.target.value;
  if(topNavFixContrast(tnC2)){
   toast("对比度不够，文字已自动改成"+(hexLum(tnC2.bg)<0.6?"金/白字":"深字"));
   var tnFg=document.getElementById("tn-fg");if(tnFg)tnFg.value=tnC2.fg}
  save();renderNav();
  var tnP2=document.getElementById("tn-preview");
  if(tnP2)tnP2.querySelectorAll("button").forEach(function(b){
   b.style.color=tnC2.fg;b.style.background=tnC2.bg})}
 if(e.target.getAttribute&&e.target.getAttribute("data-tn-mod")){
  var tnM=e.target.getAttribute("data-tn-mod"),tnC3=topNavCfg();
  if(e.target.checked)tnC3.hidden=tnC3.hidden.filter(function(x){return x!==tnM});
  else if(tnC3.hidden.indexOf(tnM)<0)tnC3.hidden.push(tnM);
  save();renderNav()}
 if(/^hero-(bg|fg)$/.test(e.target.id)){
  var hc2=heroCfg();hc2[e.target.id.slice(5)]=e.target.value;S.theme.userColor20261219=1;
  if(heroFixContrast(hc2)){toast("对比度不够，文字已自动改成"
   +(hexLum(hc2.bg)<0.3?"浅色":"深色"));
   var hFg=document.getElementById("hero-fg");if(hFg)hFg.value=hc2.fg}
  save();var hp=document.getElementById("heroPreview");
  if(hp){hp.style.setProperty("--hero-bg",hc2.bg);
   hp.style.setProperty("--hero-fg",hc2.fg)}}
 if(/^hero-(scale|w)$/.test(e.target.id)){
  var hc3=heroCfg();hc3[e.target.id.slice(5)]=parseInt(e.target.value,10);
  save();var hv=document.getElementById(e.target.id+"-v");
  if(hv)hv.textContent=e.target.value+"%";
  var hp2=document.getElementById("heroPreview");
  if(hp2){hp2.style.setProperty("--hero-scale",hc3.scale/100);
   hp2.style.width=hc3.w+"%"}}
 if(e.target.id==="hero-show"){heroCfg().show=e.target.checked;save();render()}
 if(e.target.id==="today-show"){todayCfg().show=e.target.checked;save();render()}
 if(/^today-(bg|fg)$/.test(e.target.id)){
  var tc2=todayCfg();tc2[e.target.id.slice(6)]=e.target.value;S.theme.userColor20261219=1;
  var _th={bg:tc2.bg,fg:tc2.fg};
  if(heroFixContrast(_th)){tc2.fg=_th.fg;toast("对比度不够，文字已自动改成"
   +(hexLum(tc2.bg)<0.3?"浅色":"深色"));
   var tFg=document.getElementById("today-fg");if(tFg)tFg.value=tc2.fg}
  save();var tp=document.getElementById("todayPreview");
  if(tp){tp.style.setProperty("--today-bg",tc2.bg);
   tp.style.setProperty("--today-fg",tc2.fg)}}
 if(/^today-(scale|w)$/.test(e.target.id)){
  var tc3=todayCfg();tc3[e.target.id.slice(6)]=parseInt(e.target.value,10);
  save();var tv2=document.getElementById(e.target.id+"-v");
  if(tv2)tv2.textContent=e.target.value+(e.target.id==="today-w"?"px":"%");
  var tp2=document.getElementById("todayPreview");
  if(tp2)tp2.style.setProperty("--today-scale",tc3.scale/100)}
 if(e.target.id==="clock-show"){clockCfg().show=e.target.checked;save();applyClockCfg()}
 if(/^clock-(bg|fg)$/.test(e.target.id)){
  var cc2=clockCfg();cc2[e.target.id.slice(6)]=e.target.value;
  var _ch={bg:cc2.bg,fg:cc2.fg};
  if(heroFixContrast(_ch)){cc2.fg=_ch.fg;toast("对比度不够，文字已自动改成"
   +(hexLum(cc2.bg)<0.3?"浅色":"深色"));
   var cFg=document.getElementById("clock-fg");if(cFg)cFg.value=cc2.fg}
  save();applyClockCfg()}
 if(e.target.id==="clock-scale"){
  clockCfg().scale=parseInt(e.target.value,10);save();
  var cv=document.getElementById("clock-scale-v");
  if(cv)cv.textContent=e.target.value+"%";applyClockCfg()}
 if(e.target.id==="th-glass-btn"){S.theme.glassBtn=e.target.checked;applyTheme();save()}
 if(e.target.id==="th-glass-icon"){S.theme.glassIcon=e.target.checked;applyTheme();save()}
 if(e.target.id==="printRecQ"){printRecQ=e.target.value.trim();
  var prl=document.getElementById("printRecList");
  if(prl)prl.innerHTML=printRecListHtml()}
 if(e.target.id==="th-table-scroll"){S.theme.tableScroll=e.target.checked;save();render()}
 if(/^th-island-(busy|free|reserved)$/.test(e.target.id)){
  if(!S.theme.islandShow)S.theme.islandShow={};
  S.theme.islandShow[e.target.id.slice(10)]=e.target.checked;save();render()}
 if(e.target.id==="th-table-neon"){S.theme.tableNeon=e.target.checked;applyTheme();save()}
 if(e.target.id==="th-dish-hover-on"){
  var dhNow=dishHoverCfg();
  S.theme.dishHover={on:e.target.checked,preset:dhNow.preset,colors:dhNow.colors};
  applyTheme();save()}
 if(/^th-dish-hover-c[0-5]$/.test(e.target.id)){
  var dhCols2=[];
  for(var dhi2=0;dhi2<6;dhi2++){var dhEl2=document.getElementById("th-dish-hover-c"+dhi2);
   if(dhEl2)dhCols2.push(dhEl2.value)}
  S.theme.dishHover={on:true,preset:"custom",colors:dhCols2};
  var dhOnEl=document.getElementById("th-dish-hover-on");
  if(dhOnEl)dhOnEl.checked=true;
  $$('[data-act="dish-hover-preset"]').forEach(function(b){
   b.classList.remove("pri");b.setAttribute("aria-pressed","false");
   b.innerHTML=b.innerHTML.replace(" · 已选","")});
  applyTheme();save()}
 if(/^th-tblbg-(busy|prebill|reserved|paid|free)$/.test(e.target.id)){
  if(!S.theme.tableBg)S.theme.tableBg={};
  var bgK2=e.target.id.slice(9);
  if(!S.theme.tableBg[bgK2])S.theme.tableBg[bgK2]={};
  S.theme.tableBg[bgK2].color=e.target.value;
  S.theme.tableBg[bgK2].mode="solid";S.theme.userColor20261219=1;
  applyTheme();save();render()}
 if(e.target.id==="res-tbl-font"){reserveTableCfg().fontSize=parseInt(e.target.value,10);
  themeLiveVar("--rtbl-font",reserveTableCfg().fontSize+"px");
  var rfv=document.getElementById("res-tbl-font-v");
  if(rfv)rfv.textContent=e.target.value+"px"}
 if(e.target.id==="res-tbl-text"){var rtc2=reserveTableCfg();
  rtc2.textColor=e.target.value;rtc2.textAuto=false;
  var rta=document.getElementById("res-tbl-text-auto");
  if(rta)rta.checked=false;applyTheme();save()}
 if(e.target.id==="res-tbl-text-auto"){reserveTableCfg().textAuto=e.target.checked;
  applyTheme();save()}
 if(/^res-tblbg-(busy|prebill|reserved|paid|free)$/.test(e.target.id)){
  var rbgK2=e.target.id.slice(10);
  reserveTableCfg().bg[rbgK2].color=e.target.value;
  reserveTableCfg().bg[rbgK2].mode="solid";S.theme.userColor20261219=1;
  applyTheme();save()}
 if(/^res-neon-(busy|prebill|reserved|paid|free)$/.test(e.target.id)){
  reserveTableCfg().neon[e.target.id.slice(9)]=e.target.value;S.theme.userColor20261219=1;
  applyTheme();save()}
 if(e.target.id==="res-table-neon"){reserveTableCfg().neonOn=e.target.checked;
  applyTheme();save()}
 if(e.target.id==="res-island-on"){reserveTableCfg().island.on=e.target.checked;
  save();render()}
 if(/^res-island-(busy|free|reserved)$/.test(e.target.id)){
  reserveTableCfg().island[e.target.id.slice(11)]=e.target.checked;
  save();render()}
 if(e.target.id==="res-island-speed"){
  /* 与营业共用同一速度字段, 所有桌同速 */
  S.theme.tableScrollSpeed=parseInt(e.target.value,10);
  reserveTableCfg().island.speed=S.theme.tableScrollSpeed;save();islMeasureAll();
  var risv=document.getElementById("res-island-speed-v");
  if(risv)risv.textContent=e.target.value}
 if(/^res-isl-(bg1|bg2|text|dot|glow)$/.test(e.target.id)){
  var risl=reserveTableCfg().island;
  risl.colors[e.target.id.slice(8)]=e.target.value;
  risl.mode="custom";save()}
 if(e.target.id==="res-tbl-graphic"){reserveTableCfg().showGraphic=e.target.checked;
  save();render()}
 if(e.target.id==="res-tbl-seats"){reserveTableCfg().showSeats=e.target.checked;
  save();render()}
 if(e.target.getAttribute&&e.target.getAttribute("data-res-tbl-field-on")){
  var rkOn=e.target.getAttribute("data-res-tbl-field-on");
  reserveTableFieldsCfg().forEach(function(f){if(f.k===rkOn)f.on=e.target.checked});
  save();render()}
 if(e.target.getAttribute&&e.target.getAttribute("data-res-tbl-field-label")){
  var rkLb=e.target.getAttribute("data-res-tbl-field-label"),rvLb=e.target.value.trim();
  var rdefLb=(RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===rkLb})[0]||[])[1];
  reserveTableFieldsCfg().forEach(function(f){if(f.k===rkLb)f.label=rvLb||rdefLb});
  save()}
 var _rsz=e.target.getAttribute&&(e.target.getAttribute("data-res-tbl-size")
  ||e.target.getAttribute("data-res-tbl-size-num"));
 if(_rsz){var rlay=reserveTableCfg().layout;
  if(!rlay.cardW)rlay.cardW=220;if(!rlay.cardH)rlay.cardH=200;
  var rlim=_rsz==="cardW"?[120,360]:[80,320];
  rlay[_rsz]=Math.max(rlim[0],Math.min(rlim[1],parseInt(e.target.value,10)||rlim[0]));
  $$("[data-res-tbl-size],[data-res-tbl-size-num]").forEach(function(x){
   var kk=x.getAttribute("data-res-tbl-size")||x.getAttribute("data-res-tbl-size-num");
   if(rlay[kk])x.value=rlay[kk]});
  $$(".res-tbl-size-demo").forEach(function(x){
   x.style.width=rlay.cardW+"px";x.style.minHeight=rlay.cardH+"px"});
  save()}
 if(/^th-neon-(busy|prebill|reserved|paid|free)$/.test(e.target.id)){
  if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
  S.theme.tableNeonColors[e.target.id.slice(8)]=e.target.value;S.theme.userColor20261219=1;applyTheme();save()}
 if(e.target.getAttribute&&e.target.getAttribute("data-tbl-field-on")){
  var kOn=e.target.getAttribute("data-tbl-field-on");
  tableFieldsCfg().forEach(function(f){if(f.k===kOn)f.on=e.target.checked});
  save();render()}
 if(e.target.getAttribute&&e.target.getAttribute("data-tbl-field-label")){
  var kLb=e.target.getAttribute("data-tbl-field-label"),vLb=e.target.value.trim();
  var defLb=(TABLE_FIELDS_DEF.filter(function(d){return d[0]===kLb})[0]||[])[1];
  tableFieldsCfg().forEach(function(f){if(f.k===kLb)f.label=vLb||defLb});
  save();render()}
 if(e.target.id==="th-table-scroll-speed"){
  S.theme.tableScrollSpeed=parseInt(e.target.value,10)}
 if(e.target.id==="br-font"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.font=e.target.value;applyBrand()}
 if(e.target.id==="br-name-size"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameSize=parseInt(e.target.value,10)||27;
  themeLiveVar("--tt-store-base",Math.max(18,Math.min(40,S.brand.nameSize))+"px");
  var _sn=document.getElementById("storeName");
  if(_sn)_sn.style.fontSize=Math.max(18,Math.min(40,S.brand.nameSize))+"px";
  var _bp=document.getElementById("br-preview-name");
  if(_bp)_bp.style.fontSize=Math.max(18,Math.min(40,S.brand.nameSize))+"px"}
 if(e.target.id==="br-name-color"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameColor=e.target.value;applyBrand()}
 if(e.target.id==="br-tt-size"){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.textTplSize=Math.max(50,Math.min(200,parseInt(e.target.value,10)||100));
  themeLiveVar("--tt-scale",String(S.brand.textTplSize/100))}
 if(e.target.type==="range"){var dvv=document.getElementById(e.target.id+"-v");
  if(dvv)dvv.textContent=e.target.value}
});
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
