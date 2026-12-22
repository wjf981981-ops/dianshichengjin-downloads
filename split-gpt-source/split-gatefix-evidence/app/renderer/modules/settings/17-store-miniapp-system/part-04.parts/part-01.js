/* split-deep2: modules/settings/17-store-miniapp-system.js 第2296-2929行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* split-gpt: dishEditModal 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* ---------- 系统设置 ---------- */
/* ---------- 自定义系统：外观颜色形状边框大小背景字体 ---------- */
/* 自定义只一个保存按键（最下面）：主题/字体/流光/表情/文字/音效一次全保存 */
function customSaveAll(){
 ensureCustomText();S.theme.userColor20261219=1;
 Object.assign(S.theme,{primary:$("#th-primary").value,accent:$("#th-accent").value,
  side:$("#th-side").value,bg:$("#th-bg").value,border:$("#th-border").value,
  text:$("#th-text").value,muted:$("#th-muted").value,
  radius:parseInt($("#th-radius").value,10),fontsize:parseInt($("#th-font").value,10),
  borderWidth:parseInt($("#th-border-width").value,10),btnPad:parseInt($("#th-btn-pad").value,10),
  uiFont:$("#th-ui-font").value,
  fontWeight:parseInt($("#th-font-weight").value,10)||600,
  fontStyle:$("#th-font-style").value,
  letterSpacing:parseFloat($("#th-letter-spacing").value)||0,
  fontEffect:$("#th-font-effect").value,
  emojiEffect:$("#th-emoji-effect").value,
  dynFx:$("#th-dyn-fx").checked,shineFx:$("#th-shine-fx").checked,
  tableScroll:$("#th-table-scroll").checked,
  islandShow:{busy:$("#th-island-busy")?$("#th-island-busy").checked:false,
   free:$("#th-island-free")?$("#th-island-free").checked:false,
   reserved:$("#th-island-reserved")?$("#th-island-reserved").checked:false},
  tableNeon:$("#th-table-neon").checked,
  tableNeonColors:{busy:$("#th-neon-busy").value,prebill:$("#th-neon-prebill").value,
   reserved:$("#th-neon-reserved").value,paid:$("#th-neon-paid").value,
   free:($("#th-neon-free")?$("#th-neon-free").value:tableNeonColors().free)},
  tableScrollSpeed:parseInt($("#th-table-scroll-speed").value,10)||12,
  bgOpacity:parseFloat($("#th-bg-opacity").value),bgBlur:parseInt($("#th-bg-blur").value,10),
  glassBlur:parseInt($("#th-glass-blur").value,10),
  glassAlpha:parseInt($("#th-glass-alpha").value,10),
  iconScale:parseInt($("#th-icon-scale").value,10),
  glassBtn:$("#th-glass-btn").checked,glassIcon:$("#th-glass-icon").checked});
 if($("#th-dish-hover-on")){
  var dhCols=[];
  for(var dhi=0;dhi<6;dhi++){var dhEl=$("#th-dish-hover-c"+dhi);
   if(dhEl)dhCols.push(dhEl.value)}
  var dhPrev=dishHoverCfg();
  S.theme.dishHover={on:$("#th-dish-hover-on").checked,
   preset:dhPrev.preset,
   colors:dhPrev.preset==="custom"&&dhCols.length>=2?dhCols:dhPrev.colors}}
 if($("#isl-bg1"))S.theme.islandColors={bg1:$("#isl-bg1").value,bg2:$("#isl-bg2").value,
  text:$("#isl-text").value,dot:$("#isl-dot").value,glow:$("#isl-glow").value};
 if($("#br-font")){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.font=$("#br-font").value;if($("#br-name-size"))S.brand.nameSize=parseInt($("#br-name-size").value,10)||27;if($("#br-name-color")&&(S.brand.nameColor||$("#br-name-color").value!=="#b98a45"))S.brand.nameColor=$("#br-name-color").value}
 if($("#emoji-table-free")){
  var prevTE=S.theme.tableEmoji||{};
  var readTE=function(id,key){var el2=$(id),v=el2?(el2.value||"").trim():"";
   return v||(prevTE[key]==="none"?"none":"")};
  S.theme.tableEmoji={free:readTE("#emoji-table-free","free"),
   busy:readTE("#emoji-table-busy","busy"),
   reserved:readTE("#emoji-table-reserved","reserved"),
   prebill:readTE("#emoji-table-prebill","prebill"),
   paid:readTE("#emoji-table-paid","paid"),
   scroll:readTE("#emoji-table-scroll","scroll")}}
 if($("#txt-brand")){
  var sn2=$("#br-name")?($("#br-name").value||"").trim():"";
  if(sn2)syncBrandStoreName(sn2);
  var bn=($("#txt-brand").value||"").trim();
  if(bn){if(!S.sysBrand)S.sysBrand={name:bn,sub:"收银点餐系统"};
   S.sysBrand.name=bn}
  $$("[data-txt-module]").forEach(function(inp){
   var k=inp.getAttribute("data-txt-module"),v=inp.value.trim();
   var def=(ALL_MODULES.filter(function(m){return m[0]===k})[0]||[])[1];
   if(v&&v!==def)S.customLabels.modules[k]=v;
   else delete S.customLabels.modules[k]});
  $$("[data-txt-btn]").forEach(function(inp){
   var k=inp.getAttribute("data-txt-btn"),v=inp.value.trim();
   var def=(BTN_LABELS.filter(function(b){return b[0]===k})[0]||[])[1];
   if(v&&v!==def)S.customLabels.buttons[k]=v;
   else delete S.customLabels.buttons[k]})}
 if($("#snd-on")){
  var sc=clickSoundCfg();
  sc.on=$("#snd-on").checked;sc.type=$("#snd-type").value;
  sc.volume=(parseInt($("#snd-vol").value,10)||0)/100;
  sc.vibrate=$("#snd-vibrate").checked;
  sc.vibrateLevel=$("#snd-vibrate-level").value}
 applyTheme();applyBrand();save();render();toast("自定义已保存，全界面生效")}
function vCustom(embedded){
 var th=S.theme;
 var presets=[["高级黑金","深邃黑 · 香槟金 · 暖灰底黑金卡片（默认）","#a97c3f","#141519","#F5EFE6","#cdbb92","#b98a45"],
  ["Toss蓝 · iChef橙","韩国Toss蓝灰 · 台湾iChef暖橙","#3182f6","#191f28","#f2f4f6","#e5e8eb","#ff7a1a"],
  ["iChef暖橙","暖橙主色 · 蓝色点缀","#f26d0d","#2b1a10","#fff8f2","#f3e2d3","#3182f6"],
  ["Toss深色","深海军蓝 · 夜间高级","#4d94ff","#0b0f16","#10151d","#26303f","#ff7a1a"],
  ["清新薄荷","薄荷绿 · 干净留白","#00a870","#0f2420","#f2f7f4","#dcebe2","#ff7a1a"],
  ["雾蓝高级灰","雾蓝 · 高级灰","#5b7a99","#16202b","#f2f4f7","#dfe5ec","#e08a3c"],
  ["黑金深色","深邃黑底 · 金色点缀 · 夜间","#c9a86a","#0b0b0d","#101014","#26262c","#c9a86a"]];
 function colorF(id,label,val){return '<label class="f" style="margin:0;flex:1 1 118px;max-width:172px"><span>'+label
  +'</span><input type="color" id="'+id+'" value="'+val+'" aria-label="'+label+'"></label>'}
 function rangeF(id,label,min,max,val,unit){return '<label class="f" style="margin:0;min-width:150px"><span>'
  +label+' <b id="'+id+'-v">'+val+unit+'</b></span><input type="range" id="'+id+'" aria-label="'+label
  +'" min="'+min+'" max="'+max+'"'+(max===1?' step="0.05"':'')+' value="'+val+'"></label>'}
 var h=embedded?""
  :'<div class="sec-title"><b>自定义系统</b></div>';
 h+=brandPersonalHtml();

 h+=(function(){var hc=heroCfg();
  return '<div class="card" id="heroCard"><h3>店名块（营业页店名那块）</h3>'
   +'<label class="switch"><input type="checkbox" id="hero-show" '
   +(hc.show!==false?"checked":"")+'> 显示店名块</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +colorF("hero-bg","背景颜色",hc.bg)
   +colorF("hero-fg","文字颜色",hc.fg)
   +rangeF("hero-scale","大小",50,150,hc.scale,"%")
   +rangeF("hero-w","宽度",40,100,hc.w,"%")
   +'</div>'
   +'<div class="hero" id="heroPreview" style="--hero-bg:'+hc.bg+';--hero-fg:'+hc.fg
   +';--hero-scale:'+(hc.scale/100)+';width:'+hc.w+'%;margin:14px 0 0'
   +(hc.show===false?';display:none':'')+'">'
   +'<div class="h-store">'+storeNameHtml()+'</div>'
   +'<div class="hero-stats"><div><div class="v">0 / '+S.tables.length
   +'</div><div class="l">营业中桌台</div></div></div></div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="hero-reset">恢复默认米色</button></div></div>'})();
 h+=(function(){var tc=todayCfg();
  return '<div class="card" id="todayCard"><h3>今日营业数据（营业页右边）</h3>'
   +'<label class="switch"><input type="checkbox" id="today-show" '
   +(tc.show?"checked":"")+'> 显示今日营业数据</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +colorF("today-bg","背景颜色",tc.bg)
   +colorF("today-fg","文字颜色",tc.fg)
   +rangeF("today-scale","大小",50,150,tc.scale,"%")
   +rangeF("today-w","宽度",220,460,tc.w,"px")
   +'</div>'
   +'<aside class="today-side open" id="todayPreview" style="position:static;max-height:none;overflow:visible;margin-top:14px;--today-bg:'
   +tc.bg+';--today-fg:'+tc.fg+';--today-scale:'+(tc.scale/100)+'">'
   +'<div class="ts-head"><span class="ts-title">今日营业数据</span></div>'
   +'<div class="ts-rev"><span>今日营业额</span><b>0.00</b></div></aside>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="today-reset">恢复默认</button></div></div>'})();
 h+=(function(){var cc=clockCfg();
  return '<div class="card" id="clockCard"><h3>时间（顶栏时钟）</h3>'
   +'<label class="switch"><input type="checkbox" id="clock-show" '
   +(cc.show?"checked":"")+'> 显示时间</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +colorF("clock-bg","背景颜色",cc.bg)
   +colorF("clock-fg","文字颜色",cc.fg)
   +rangeF("clock-scale","大小",50,160,cc.scale,"%")
   +'</div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="clock-reset">恢复默认</button></div></div>'})();
 h+='<div class="card"><h3>配色方案</h3><div class="preset-row">'
  +presets.map(function(t){
     return '<button class="preset" data-act="theme-preset" data-p="'+t[2]+'" data-s="'+t[3]
      +'" data-b="'+t[4]+'" data-bd="'+t[5]+'" data-a="'+t[6]+'"><span class="sw"><i style="background:'+t[3]
      +'"></i><i style="background:'+t[4]+'"></i><i style="background:'+t[2]+'"></i><i style="background:'+t[6]
      +'"></i></span><b>'+t[0]+"</b></button>"}).join("")+"</div></div>";
 h+='<div class="card"><h3>毛玻璃 / 透明风格（模块 · 按键 · 图标）</h3>'
  +'<div class="row"><span class="muted">风格</span>'
  +[["none","无"],["classic","经典实色"],["frost","毛玻璃"],["clear","透明"]].map(function(o){
     return '<button class="btn'+((th.glassStyle||"frost")===o[0]?" pri":"")
      +'" data-act="theme-glass" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="row" style="margin-top:16px;align-items:flex-end">'
  +rangeF("th-glass-blur","毛玻璃模糊",0,32,th.glassBlur==null?18:th.glassBlur,"px")
  +rangeF("th-glass-alpha","不透明度",20,92,th.glassAlpha==null?58:th.glassAlpha,"%")
  +rangeF("th-icon-scale","图标大小",70,160,th.iconScale==null?100:th.iconScale,"%")
  +'</div><div class="row" style="margin-top:14px"><span class="muted">图标形状</span>'
  +[["square","方形"],["round","圆角"],["circle","圆形"],["capsule","胶囊"]].map(function(o){
     return '<button class="btn'+((th.iconShape||"round")===o[0]?" pri":"")
      +'" data-act="theme-icon-shape" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div>'
  +'<div class="row" style="margin-top:14px"><span class="muted">流畅模式</span>'
  +[["none","无特效"],["auto","自动（低配关动态毛玻璃）"],["fast","超级流畅"],["full","高清特效"]].map(function(o){
     return '<button class="btn'+((th.perfMode||"auto")===o[0]?" pri":"")
      +'" data-act="theme-perf" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div>'
  +'<label class="switch"><input type="checkbox" id="th-glass-btn" '
  +(th.glassBtn!==false?"checked":"")+'> 按键毛玻璃透明</label>'
  +'<label class="switch"><input type="checkbox" id="th-glass-icon" '
  +(th.glassIcon!==false?"checked":"")+'> 图标毛玻璃透明</label>'
  +'<div class="row" style="margin-top:12px"><span class="glass-preview-ic">'+icon("biz")+'</span>'
  +'<span class="btn pri">主按键</span><span class="btn teal">深色按键</span>'
  +'<span class="btn">普通按键</span><span class="badge b-busy">营业中</span>'
  +'<span class="version-chip">版本 '+APP_VERSION+'</span></div></div>';
 h+='<div class="card"><h3>颜色</h3><div class="row" style="align-items:flex-end">'
  +colorF("th-primary","主色",th.primary)
  +colorF("th-accent","强调色",th.accent||"#b98a45")
  +colorF("th-side","横幅深色",th.side)
  +colorF("th-bg","背景颜色",th.bg)
  +colorF("th-border","边框颜色",th.border)
  +colorF("th-text","文字颜色",th.text||"#191b20")
  +colorF("th-muted","次要文字颜色",th.muted||"#7c7769")
  +"</div></div>";
 h+='<div class="card"><h3>形状</h3>'
  +'<div class="row"><span class="muted">形状</span>'
  +[["square","方形"],["round","圆角"],["capsule","胶囊"]].map(function(o){
     return '<button class="btn'+(th.shape===o[0]?" pri":"")+'" data-act="theme-shape" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="row" style="margin-top:16px;align-items:flex-end">'
  +rangeF("th-radius","卡片圆角",0,32,th.radius,"px")
  +rangeF("th-border-width","边框粗细",0,3,th.borderWidth==null?1:th.borderWidth,"px")
  +rangeF("th-btn-pad","按钮大小",5,18,th.btnPad==null?9:th.btnPad,"px")
  +"</div></div>";
 h+=(function(){var dh=dishHoverCfg();
   var pickCols=dh.colors.slice(0,6);
   while(pickCols.length<6)pickCols.push(pickCols[pickCols.length-1]||"#ff3b30");
   return '<div class="card"><h3>菜品卡悬停边框</h3>'
    +'<label class="switch"><input type="checkbox" id="th-dish-hover-on" '
    +(dh.on?"checked":"")+'> 鼠标放到菜品卡上显示细边</label>'
    +'<div class="row" style="margin-top:12px">'
    +DISH_HOVER_PRESETS.map(function(o){
      var on=dh.preset===o[0];
      return '<button class="btn'+(on?" pri":"")
       +'" data-act="dish-hover-preset" data-v="'+o[0]+'" aria-pressed="'+on+'">'
       +'<span style="display:inline-block;width:34px;height:12px;border-radius:6px;vertical-align:-1px;margin-right:6px;background:linear-gradient(90deg,'
       +o[2].join(",")+')"></span>'+o[1]+(on?" · 已选":"")+'</button>'}).join("")
    +'</div>'
    +'<div class="row" style="align-items:flex-end;margin-top:14px">'
    +pickCols.map(function(c,i){
      return colorF("th-dish-hover-c"+i,"自定义颜色"+(i+1),c)}).join("")
    +'</div>'
    +'<div class="row" style="margin-top:14px;align-items:center">'
    +'<div class="dish dish-hover-preview"><b class="dish-name">菜品名称</b>'
    +'<span class="dish-meta">28</span></div>'
    +'<button class="btn" data-act="dish-hover-reset">恢复彩虹</button>'
    +'</div></div>'})();
 h+='<div class="card"><h3>背景壁纸</h3>'
  +'<div class="row"><span class="muted">应用到</span>'
  +[["all","全部界面"],["home","只主界面"],["module","只模块内"]].map(function(o){
     return '<button class="btn'+((th.suiteScope||"all")===o[0]?" pri":"")
      +'" data-act="theme-suite-scope" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="suite-row">'
  +Object.keys(BG_SUITES).map(function(id){var c=BG_SUITES[id];
     var on=th.suiteHome===id||th.suiteModule===id||th.suite===id;
     return '<button type="button" class="suite-card'+(on?" on":"")
      +'" data-act="theme-suite" data-v="'+id+'"><i class="suite-prev '+id
      +'"></i><b>'+c.name+'</b><span>'+c.desc+"</span></button>"}).join("")
  +'</div>'+'<div style="margin-top:14px;font-weight:700">壁纸库</div>'+'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:8px">'+EDGE_WALLPAPERS.map(function(w){var on=th.wallpaper===w[0]&&!th.bgImage;return '<button type="button" data-act="theme-wallpaper" data-v="'+w[0]+'" title="'+w[1]+'" aria-label="'+w[1]+'" style="padding:0;overflow:hidden;border-radius:12px;background:#fff;cursor:pointer;border:'+(on?'3px solid var(--primary,#a97c3f)':'1px solid var(--border,#ddd)')+'">'+'<span style="display:block;width:100%;height:84px;background:'+w[2]+'"></span>'+'<span style="display:block;padding:6px 4px;font-size:13px">'+w[1]+(on?' ✓':'')+'</span></button>'}).join("")+'</div>'
  +'<div class="row" style="align-items:flex-end;margin-top:14px">'
  +'<label class="btn">自定义背景图<input type="file" id="th-bgimg" accept="image/*" style="display:none"></label>'
  +rangeF("th-bg-opacity","背景透明度",0,1,th.bgOpacity,"")
  +rangeF("th-bg-blur","背景模糊",0,20,th.bgBlur,"px")
  +'<button class="btn" data-act="theme-bg-clear">清除背景图</button></div>'
  +'</div>';
 ensureCustomText();
 var fxOpts=[["none","无"],["stroke","描边"],["shadow","阴影"],["glow","发光"],["bounce","跳动"]];
 h+='<div class="card"><h3>动态字体（全界面）</h3><div class="cols">'
  +'<label class="f"><span>界面字体样式</span><select id="th-ui-font" aria-label="界面字体">'
  +[["system","宋体（系统默认）"],["pingfang","苹方 PingFang"],["yahei","微软雅黑"],["songti","宋体"],["kaiti","楷体"],["yuanti","圆体"]]
    .map(function(o){return '<option value="'+o[0]+'" '+((th.uiFont||"songti")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>文字样式</span><select id="th-font-style" aria-label="文字样式">'
  +[["normal","正常"],["italic","斜体"]]
    .map(function(o){return '<option value="'+o[0]+'" '+((th.fontStyle||"normal")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>文字特效</span><select id="th-font-effect" aria-label="文字特效">'
  +fxOpts.map(function(o){return '<option value="'+o[0]+'" '+((th.fontEffect||"none")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>表情特效</span><select id="th-emoji-effect" aria-label="表情特效">'
  +fxOpts.map(function(o){return '<option value="'+o[0]+'" '+((th.emojiEffect||"none")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row" style="align-items:flex-end">'
  +rangeF("th-font","字体大小",12,21,th.fontsize||15,"px")
  +'<label class="f" style="margin:0;min-width:150px"><span>字体粗细 <b id="th-font-weight-v">'
  +(th.fontWeight||600)+'</b></span><input type="range" id="th-font-weight" aria-label="字体粗细" min="300" max="800" step="50" value="'+(th.fontWeight||600)+'"></label>'
  +'<label class="f" style="margin:0;min-width:150px"><span>字间距 <b id="th-letter-spacing-v">'
  +(th.letterSpacing==null?0.01:th.letterSpacing)+'</b></span><input type="range" id="th-letter-spacing" aria-label="字间距" min="-0.02" max="0.12" step="0.01" value="'+(th.letterSpacing==null?0.01:th.letterSpacing)+'"></label>'
  +'</div>'
  +'<label class="switch" style="margin-top:12px"><input type="checkbox" id="th-dyn-fx" '
  +(th.dynFx!==false?"checked":"")
  +'> 动态效果（跳动/发光/桌台动画/滚动，关了恢复静态省电）</label>'
  +'<label class="switch" style="margin-top:12px"><input type="checkbox" id="th-shine-fx" '
  +(th.shineFx!==false?"checked":"")
  +'> 文字流光发光特效（抖音风）</label>'
  +'<p id="thFontPreview" style="font-size:19px;margin:14px 0 2px">'+storeNameHtml()
  +' · 今日实收 <span class="money">12,860</span> · A1桌</p></div>';
 var curGlow=th.glowStyle||"default";
 h+='<div class="card"><h3>发光特效 · 36种</h3>'
  +'<p class="muted" style="margin-top:0">点一种立刻全界面生效：店名、标题、营业额、模块名一起发光，自动保存。</p>'
  +'<div class="glow-grid">'
  +[["off","无","none","#f5f1e6","#f5f1e6"],
    ["default","默认流光（抖音风）","flow","#fff6dd","#ffd76a"]].concat(GLOW_STYLES).map(function(g){
     return '<button class="glow-pick gp-'+g[2]+(curGlow===g[0]?" on":"")
      +'" data-act="glow-pick" data-v="'+g[0]+'" aria-pressed="'+(curGlow===g[0])
      +'" style="--ga:'+g[3]+';--gb:'+g[4]+';--glow-a:'+g[3]+';--glow-b:'+g[4]+'">'
      +'<span class="gp-sample">点食成金 12860</span>'
      +'<span class="gp-name">'+g[1]+(curGlow===g[0]?" · 已选":"")+'</span></button>'}).join("")
  +'</div></div>';
