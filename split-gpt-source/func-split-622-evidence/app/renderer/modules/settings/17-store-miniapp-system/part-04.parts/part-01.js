/* split-deep2: modules/settings/17-store-miniapp-system.js 第2296-2929行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* split-gpt: dishEditModal 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* ---------- 系统设置 ---------- */
/* ---------- 自定义系统：外观颜色形状边框大小背景字体 ---------- */
/* 自定义只一个保存按键（最下面）：主题/字体/流光/表情/文字/音效一次全保存 */
function __fsc101306(__fsL101305){
ensureCustomText();
S.theme.userColor20261219=1;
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
  __fsL101305.dhCols=([]);
  for(__fsL101305.dhi=(0);__fsL101305.dhi<6;__fsL101305.dhi++){__fsL101305.dhEl=($("#th-dish-hover-c"+__fsL101305.dhi));
   if(__fsL101305.dhEl)__fsL101305.dhCols.push(__fsL101305.dhEl.value)}
  __fsL101305.dhPrev=(dishHoverCfg());
  S.theme.dishHover={on:$("#th-dish-hover-on").checked,
   preset:__fsL101305.dhPrev.preset,
   colors:__fsL101305.dhPrev.preset==="custom"&&__fsL101305.dhCols.length>=2?__fsL101305.dhCols:__fsL101305.dhPrev.colors}}
if($("#isl-bg1"))S.theme.islandColors={bg1:$("#isl-bg1").value,bg2:$("#isl-bg2").value,
  text:$("#isl-text").value,dot:$("#isl-dot").value,glow:$("#isl-glow").value};
}
function __fsc101307(__fsL101305){
if($("#br-font")){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.font=$("#br-font").value;if($("#br-name-size"))S.brand.nameSize=parseInt($("#br-name-size").value,10)||27;if($("#br-name-color")&&(S.brand.nameColor||$("#br-name-color").value!=="#b98a45"))S.brand.nameColor=$("#br-name-color").value}
if($("#emoji-table-free")){
  __fsL101305.prevTE=(S.theme.tableEmoji||{});
  __fsL101305.readTE=(function(id,key){var el2=$(id),v=el2?(el2.value||"").trim():"";
   return v||(__fsL101305.prevTE[key]==="none"?"none":"")});
  S.theme.tableEmoji={free:__fsL101305.readTE("#emoji-table-free","free"),
   busy:__fsL101305.readTE("#emoji-table-busy","busy"),
   reserved:__fsL101305.readTE("#emoji-table-reserved","reserved"),
   prebill:__fsL101305.readTE("#emoji-table-prebill","prebill"),
   paid:__fsL101305.readTE("#emoji-table-paid","paid"),
   scroll:__fsL101305.readTE("#emoji-table-scroll","scroll")}}
}
function __fsc101308(__fsL101305){
if($("#txt-brand")){
  __fsL101305.sn2=($("#br-name")?($("#br-name").value||"").trim():"");
  if(__fsL101305.sn2)syncBrandStoreName(__fsL101305.sn2);
  __fsL101305.bn=(($("#txt-brand").value||"").trim());
  if(__fsL101305.bn){if(!S.sysBrand)S.sysBrand={name:__fsL101305.bn,sub:"收银点餐系统"};
   S.sysBrand.name=__fsL101305.bn}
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
}
function __fsc101309(__fsL101305){
if($("#snd-on")){
  __fsL101305.sc=(clickSoundCfg());
  __fsL101305.sc.on=$("#snd-on").checked;__fsL101305.sc.type=$("#snd-type").value;
  __fsL101305.sc.volume=(parseInt($("#snd-vol").value,10)||0)/100;
  __fsL101305.sc.vibrate=$("#snd-vibrate").checked;
  __fsL101305.sc.vibrateLevel=$("#snd-vibrate-level").value}
applyTheme();
applyBrand();
save();
render();
toast("自定义已保存，全界面生效")
}
function customSaveAll(){var __fsL101305={__this:this,__args:arguments};var __hs=[__fsc101306,__fsc101307,__fsc101308,__fsc101309];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101305);if(__o&&__o.__r)return __o.v}}
function __fsc663(L){
L.colorF=function colorF(id,label,val){return '<label class="f" style="margin:0;flex:1 1 118px;max-width:172px"><span>'+label
  +'</span><input type="color" id="'+id+'" value="'+val+'" aria-label="'+label+'"></label>'};
L.rangeF=function rangeF(id,label,min,max,val,unit){return '<label class="f" style="margin:0;min-width:150px"><span>'
  +label+' <b id="'+id+'-v">'+val+unit+'</b></span><input type="range" id="'+id+'" aria-label="'+label
  +'" min="'+min+'" max="'+max+'"'+(max===1?' step="0.05"':'')+' value="'+val+'"></label>'};
}
function __fsp696(L){return (''
  +'<p class="muted" style="margin-top:0">店名表情：<b style="font-size:20px">'
  +(L.th.storeEmoji?'<span class="emo">'+esc(L.th.storeEmoji)+'</span>':"无")+'</b></p>'
  +'<div class="emoji-grid">'
  +L.EMOJIS.map(function(e){return '<button data-act="emoji-store" data-v="'+e+'" class="'
    +(L.th.storeEmoji===e?"on":"")+'" aria-label="店名表情 '+e+'"><span class="emo">'+e+'</span></button>'}).join("")
  +'<button data-act="emoji-store" data-v="" aria-label="去掉店名表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><input id="emoji-store-custom" placeholder="自己输入表情，如 🦞" style="width:190px" aria-label="自定义店名表情">'
  +'<button class="btn" data-act="emoji-store-custom">用这个表情</button></div>'
  +'<div class="cols" style="margin-top:16px"><label class="f"><span>选模块</span>'
  +'<select id="emoji-module" aria-label="选模块">'
  +ALL_MODULES.map(function(m){return '<option value="'+m[0]+'" '
    +((window._emojiModule||"biz")===m[0]?"selected":"")+">"
    +esc(moduleLabel(m[0],m[1]))
    +(L.th.moduleEmoji[m[0]]?" "+esc(L.th.moduleEmoji[m[0]]):"")+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>自定义表情</span><input id="emoji-module-custom" placeholder="自己输入表情" aria-label="自定义模块表情"></label></div>'
  +'<div class="emoji-grid">'
  +L.EMOJIS.map(function(e){return '<button data-act="emoji-module" data-v="'+e+'" aria-label="模块表情 '+e+'"><span class="emo">'+e+'</span></button>'}).join("")
  +'<button data-act="emoji-module" data-v="" aria-label="去掉模块表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><button class="btn" data-act="emoji-module-custom">用自定义表情</button>'
  +'<button class="btn" data-act="emoji-clear-all">清除全部表情</button></div>'
  +'<h3 style="margin-top:20px">桌台动态表情</h3>'
  +TABLE_EMOJI_ROWS.map(function(row){
    var key=row[0],label=row[1],cur=(L.th.tableEmoji||{})[key]||"";
    var curHtml=cur==="none"?'<span class="tbl-emoji-cur none">无</span>'
     :'<span class="tbl-emoji-cur"><span class="emo">'
      +esc(key==="scroll"?(cur||tableEmojiRaw("busy")):tableEmojiRaw(key))
      +"</span></span>";
    return '<div class="tbl-emoji-row"><div class="tbl-emoji-head"><b>'+label+"</b>"
     +curHtml
     +'<input id="emoji-table-'+key+'" value="'+esc(cur==="none"?"":cur)
     +'" placeholder="自己输入表情" aria-label="'+label+'">'
     +(key==="scroll"?'<span class="muted">不选就跟随营业中表情</span>':"")
     +'</div><div class="emoji-grid tbl-emoji-grid">'
     +row[2].map(function(e){
       return '<button data-act="emoji-table-pick" data-st="'+key+'" data-v="'+e
        +'" class="'+(cur===e?"on":"")+'" aria-label="'+label+" "+e
        +'"><span class="emo">'+e+"</span></button>"}).join("")
     +(key==="scroll"
       ?'<button data-act="emoji-table-pick" data-st="scroll" data-v="" class="tbl-emoji-txt'
        +(cur===""?" on":"")+'">跟随营业中</button>':"")
     +'<button data-act="emoji-table-pick" data-st="'+key+'" data-v="none" class="tbl-emoji-txt'
     +(cur==="none"?" on":"")+'" aria-label="去掉'+label+'">无</button>'
     +"</div></div>"}).join("")
  +'</div>'
  +'<div class="card" id="islandCard"><h3>灵动岛</h3>'
  +(function(){
     var pv="会员 张先生 138****8888 · 3人 · 18:05开台 · 已用32分钟";
     return '<div class="tbl-preview"><div class="tp-title">桌台动态预览</div>'
      +'<div class="tp-badges"><span>'+tableStatusEmoji("free")
      +'<span class="badge b-free">空闲</span></span>'
      +'<span>'+tableStatusEmoji("busy")
      +'<span class="badge b-busy">营业中</span></span>'
      +'<span>'+tableStatusEmoji("reserved")
      +'<span class="badge b-res">已预订</span></span></div>'
      +tableIslandHtml(pv,"busy")
      +"</div>"})()
  +'<label class="switch" style="margin-top:14px"><input type="checkbox" id="th-table-scroll" '
  +(L.th.tableScroll===true?"checked":"")
  +'> 桌台灵动岛总开关（关了全部桌台都不显示灵动岛）</label>'
  +'<div class="row" style="margin-top:6px">'
  +[["busy","开台后显示灵动岛（会员名 / 电话 / 开台时间）"],
     ["free","空闲显示灵动岛（空闲）"],
     ["reserved","已预订显示灵动岛（空闲 · 已预订）"]].map(function(o){
     return '<label class="switch"><input type="checkbox" id="th-island-'+o[0]+'" '
      +(islandShowCfg()[o[0]]?"checked":"")+'> '+o[1]+'</label>'}).join("")
  +'</div><p class="muted">每个状态单独开关，改了立刻生效：关掉灵动岛，桌台信息改普通文字显示在桌台卡上；空闲桌显示「空闲」，已预订没开台显示「空闲 · 已预订」，点开看预订信息和预点菜品。</p>'
  +'<label class="f" style="max-width:320px"><span>滚动速度（越小越快） <b id="th-table-scroll-speed-v">'
  +(L.th.tableScrollSpeed||12)+'</b></span>'
  +'<input type="range" id="th-table-scroll-speed" aria-label="滚动速度" min="4" max="30" step="1" value="'
  +(L.th.tableScrollSpeed||12)+'"></label>'
  +'<h3 style="margin-top:20px">灵动岛颜色模式</h3>'
  +'<div class="isl-modes">')}
function __fsp697(L){return (ISLAND_MODES.map(function(m){
     var c=m[0]==="custom"?islandCustomColors():m[2];
     var cap=m[0]==="rainbow"
      ?'background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff);color:#fff'
      :m[0]==="aurora"
      ?'background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff);color:#fff'
      :'background:linear-gradient(180deg,'+c.bg1+','+c.bg2+');color:'+c.text
       +';box-shadow:0 0 12px '+c.glow;
     var dotC=m[0]==="status"?"#ff5a1f":c.dot;
     return '<button class="isl-mode'+((L.th.islandMode||"classic")===m[0]?" on":"")
      +'" data-act="island-mode" data-v="'+m[0]+'" aria-pressed="'
      +((L.th.islandMode||"classic")===m[0])+'">'
      +'<span class="isl-cap" style="'+cap+'"><i style="background:'+dotC
      +';box-shadow:0 0 8px '+dotC+'"></i>会员 张先生 · A1桌</span>'
      +'<b>'+m[1]+((L.th.islandMode||"classic")===m[0]?" · 已选":"")+'</b></button>'}).join(""))}
function __fsp695(L){return ((__fsp696(L) + __fsp697(L)))}
function __fsp694(L){return ((__fsp695(L) + ('</div>')))}
function __fsp693(L){return ((__fsp694(L) + ((function(){var ic=islandCustomColors();
     return '<div class="row" style="align-items:flex-end;margin-top:14px">'
      +L.colorF("isl-bg1","灵动岛背景上色",ic.bg1)
      +L.colorF("isl-bg2","灵动岛背景下色",ic.bg2)
      +L.colorF("isl-text","灵动岛文字颜色",ic.text)
      +L.colorF("isl-dot","灵动岛圆点颜色",ic.dot)
      +L.colorF("isl-glow","灵动岛发光颜色",ic.glow)
      +'</div><p class="muted">改任意一个颜色，自动切到「自定义颜色」，灵动岛立刻变色。</p>'})())))}
function __fsp692(L){return ((__fsp693(L) + ('<div class="isl-preview">')))}
function __fsp691(L){return ((__fsp692(L) + ([["busy","营业中 · 会员 张先生 138****8888 · 已用32分钟"],
    ["free","空闲"],
    ["reserved","空闲 · 已预订"],
    ["prebill","已打预结单 · A2桌 386"],
    ["paid","已结账 · A4桌 520"]].map(function(o){
     return '<div class="tbl-scroll island-'+o[0]+'"><span class="island-dot" aria-hidden="true"></span>'
      +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
      +'<span class="isl-copy">'+o[1]+'</span>'
      +'<span class="isl-copy" aria-hidden="true">'+o[1]+'</span>'
      +'</span></span></div>'}).join(""))))}
function __fsp690(L){return ((__fsp691(L) + ('</div>')))}
function __fsp689(L){return ((__fsp690(L) + ('</div>')))}
function __fsp688(L){return ((__fsp689(L) + ('<div class="card" id="tableCardBgCard"><h3>桌台卡</h3>')))}
function __fsp687(L){return ((__fsp688(L) + ('<h3 style="margin-top:4px">桌台整个霓虹</h3>')))}
function __fsp686(L){return ((__fsp687(L) + ('<label class="switch"><input type="checkbox" id="th-table-neon" ')))}
function __fsp685(L){return ((__fsp686(L) + (L.th.tableNeon!==false?"checked":"")))}
function __fsp684(L){return ((__fsp685(L) + ('> 桌台整个霓虹发光（整张卡发光呼吸 + 边缘流光滚动；开台 / 已打预结单 / 预订 / 结账完各一色，空闲不显示霓虹特效，桌台小动物跳动）</label>')))}
function __fsp683(L){return ((__fsp684(L) + ('<div class="row" style="align-items:flex-end;margin-top:10px">')))}
function __fsp682(L){return ((__fsp683(L) + (L.colorF("th-neon-free","空闲颜色",tableNeonColors().free))))}
function __fsp681(L){return ((__fsp682(L) + (L.colorF("th-neon-busy","开台颜色",tableNeonColors().busy))))}
function __fsp680(L){return ((__fsp681(L) + (L.colorF("th-neon-prebill","已打预结单颜色",tableNeonColors().prebill))))}
function __fsp679(L){return ((__fsp680(L) + (L.colorF("th-neon-reserved","预订颜色",tableNeonColors().reserved))))}
function __fsp678(L){return ((__fsp679(L) + (L.colorF("th-neon-paid","结账完颜色",tableNeonColors().paid))))}
function __fsp677(L){return ((__fsp678(L) + ('</div>')))}
function __fsp676(L){return ((__fsp677(L) + ('<h3 style="margin-top:20px">桌台卡背景（按状态）</h3>')))}
function __fsp675(L){return ((__fsp676(L) + ('<p class="muted" style="margin-top:0">空闲 / 已开台 / 预结单 / 预订 / 已结账各选一种：彩虹是整卡流光，单色是纯单色平铺、不滚动不发光，无是素卡。点选立刻生效并保存，选单色颜色会自动切到单色。</p>')))}
function __fsp674(L){return ((__fsp675(L) + ('<div class="row" style="margin:10px 0"><button class="btn" data-act="tbl-bg-all" data-v="rainbow">全部彩虹</button>')))}
function __fsp673(L){return ((__fsp674(L) + ('<button class="btn" data-act="tbl-bg-all" data-v="solid">全部单色</button>')))}
function __fsp672(L){return ((__fsp673(L) + ('<button class="btn" data-act="tbl-border-all" data-v="rainbow">全部彩虹边</button>')))}
function __fsp671(L){return ((__fsp672(L) + ('<button class="btn" data-act="tbl-border-all" data-v="solid">全部颜色边</button></div>')))}
function __fsp670(L){return ((__fsp671(L) + ([["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]
   .map(function(st){var cfg=tableBgCfg()[st[0]];
    return '<div class="tblbg-row"><b>'+st[1]+'</b>'
     +[["rainbow","彩虹"],["solid","单色"],["none","无"]].map(function(o){
       return '<button class="btn'+(cfg.mode===o[0]?" pri":"")
        +'" data-act="tbl-bg-mode" data-k="'+st[0]+'" data-v="'+o[0]
        +'" aria-pressed="'+(cfg.mode===o[0])+'">'+o[1]
        +(cfg.mode===o[0]?" · 已选":"")+'</button>'}).join("")
     +'<label class="muted">单色颜色 <input type="color" id="th-tblbg-'+st[0]
     +'" value="'+cfg.color+'" aria-label="'+st[1]+'单色颜色"></label></div>'}).join(""))))}
function __fsp669(L){return ((__fsp670(L) + ('<h3 style="margin-top:20px">桌台边框（按状态）</h3>')))}
function __fsp668(L){return ((__fsp669(L) + ('<p class="muted" style="margin-top:0">颜色边是状态色宽边一圈（开台橙红、预结粉、预订蓝、结账绿），彩虹边是七彩流光宽边一圈，无是不显示边框；和背景的彩虹/单色/无分开选，两种都保留。</p>')))}
function __fsp667(L){return ((__fsp668(L) + ([["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]
   .map(function(st){var bm=tableBorderCfg()[st[0]];
    return '<div class="tblbg-row"><b>'+st[1]+'</b>'
     +[["rainbow","彩虹边"],["solid","颜色边"],["none","无边"]].map(function(o){
       return '<button class="btn'+(bm===o[0]?" pri":"")
        +'" data-act="tbl-border-mode" data-k="'+st[0]+'" data-v="'+o[0]
        +'" aria-pressed="'+(bm===o[0])+'">'+o[1]
        +(bm===o[0]?" · 已选":"")+'</button>'}).join("")+'</div>'}).join(""))))}
function __fsp666(L){return ((__fsp667(L) + ('<div class="neon-preview">')))}
function __fsp665(L){return ((__fsp666(L) + ([["busy","A1","营业中","b-busy"],["prebill","A2","已打预结单","b-prebill"],
    ["reserved","A3","已预订","b-res"],["paid","A4","已结账","b-paid"],
    ["free","A5","空闲","b-free"]]
   .map(function(o){return '<div class="table-card neon-'+o[0]+'"><b>'+o[1]+'</b> '
    +tableStatusEmoji(o[0])+'<span class="badge '+o[3]+'">'+o[2]+"</span></div>"}).join(""))))}
function __fsp664(L){return ((__fsp665(L) + ('</div></div>')))}
function __fsc698(L){
L.th=(S.theme);
L.presets=([["高级黑金","深邃黑 · 香槟金 · 暖灰底黑金卡片（默认）","#a97c3f","#141519","#F5EFE6","#cdbb92","#b98a45"],
  ["Toss蓝 · iChef橙","韩国Toss蓝灰 · 台湾iChef暖橙","#3182f6","#191f28","#f2f4f6","#e5e8eb","#ff7a1a"],
  ["iChef暖橙","暖橙主色 · 蓝色点缀","#f26d0d","#2b1a10","#fff8f2","#f3e2d3","#3182f6"],
  ["Toss深色","深海军蓝 · 夜间高级","#4d94ff","#0b0f16","#10151d","#26303f","#ff7a1a"],
  ["清新薄荷","薄荷绿 · 干净留白","#00a870","#0f2420","#f2f7f4","#dcebe2","#ff7a1a"],
  ["雾蓝高级灰","雾蓝 · 高级灰","#5b7a99","#16202b","#f2f4f7","#dfe5ec","#e08a3c"],
  ["黑金深色","深邃黑底 · 金色点缀 · 夜间","#c9a86a","#0b0b0d","#101014","#26262c","#c9a86a"]]);
L.h=(L.embedded?""
  :'<div class="sec-title"><b>自定义系统</b></div>');
L.h+=brandPersonalHtml();
L.h+=(function(){var hc=heroCfg();
  return '<div class="card" id="heroCard"><h3>店名块（营业页店名那块）</h3>'
   +'<label class="switch"><input type="checkbox" id="hero-show" '
   +(hc.show!==false?"checked":"")+'> 显示店名块</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +L.colorF("hero-bg","背景颜色",hc.bg)
   +L.colorF("hero-fg","文字颜色",hc.fg)
   +L.rangeF("hero-scale","大小",50,150,hc.scale,"%")
   +L.rangeF("hero-w","宽度",40,100,hc.w,"%")
   +'</div>'
   +'<div class="hero" id="heroPreview" style="--hero-bg:'+hc.bg+';--hero-fg:'+hc.fg
   +';--hero-scale:'+(hc.scale/100)+';width:'+hc.w+'%;margin:14px 0 0'
   +(hc.show===false?';display:none':'')+'">'
   +'<div class="h-store">'+storeNameHtml()+'</div>'
   +'<div class="hero-stats"><div><div class="v">0 / '+S.tables.length
   +'</div><div class="l">营业中桌台</div></div></div></div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="hero-reset">恢复默认米色</button></div></div>'})();
L.h+=(function(){var tc=todayCfg();
  return '<div class="card" id="todayCard"><h3>今日营业数据（营业页右边）</h3>'
   +'<label class="switch"><input type="checkbox" id="today-show" '
   +(tc.show?"checked":"")+'> 显示今日营业数据</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +L.colorF("today-bg","背景颜色",tc.bg)
   +L.colorF("today-fg","文字颜色",tc.fg)
   +L.rangeF("today-scale","大小",50,150,tc.scale,"%")
   +L.rangeF("today-w","宽度",220,460,tc.w,"px")
   +'</div>'
   +'<aside class="today-side open" id="todayPreview" style="position:static;max-height:none;overflow:visible;margin-top:14px;--today-bg:'
   +tc.bg+';--today-fg:'+tc.fg+';--today-scale:'+(tc.scale/100)+'">'
   +'<div class="ts-head"><span class="ts-title">今日营业数据</span></div>'
   +'<div class="ts-rev"><span>今日营业额</span><b>0.00</b></div></aside>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="today-reset">恢复默认</button></div></div>'})();
L.h+=(function(){var cc=clockCfg();
  return '<div class="card" id="clockCard"><h3>时间（顶栏时钟）</h3>'
   +'<label class="switch"><input type="checkbox" id="clock-show" '
   +(cc.show?"checked":"")+'> 显示时间</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +L.colorF("clock-bg","背景颜色",cc.bg)
   +L.colorF("clock-fg","文字颜色",cc.fg)
   +L.rangeF("clock-scale","大小",50,160,cc.scale,"%")
   +'</div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="clock-reset">恢复默认</button></div></div>'})();
L.h+='<div class="card"><h3>配色方案</h3><div class="preset-row">'
  +L.presets.map(function(t){
     return '<button class="preset" data-act="theme-preset" data-p="'+t[2]+'" data-s="'+t[3]
      +'" data-b="'+t[4]+'" data-bd="'+t[5]+'" data-a="'+t[6]+'"><span class="sw"><i style="background:'+t[3]
      +'"></i><i style="background:'+t[4]+'"></i><i style="background:'+t[2]+'"></i><i style="background:'+t[6]
      +'"></i></span><b>'+t[0]+"</b></button>"}).join("")+"</div></div>";
}
function __fsc699(L){
L.h+='<div class="card"><h3>毛玻璃 / 透明风格（模块 · 按键 · 图标）</h3>'
  +'<div class="row"><span class="muted">风格</span>'
  +[["none","无"],["classic","经典实色"],["frost","毛玻璃"],["clear","透明"]].map(function(o){
     return '<button class="btn'+((L.th.glassStyle||"frost")===o[0]?" pri":"")
      +'" data-act="theme-glass" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="row" style="margin-top:16px;align-items:flex-end">'
  +L.rangeF("th-glass-blur","毛玻璃模糊",0,32,L.th.glassBlur==null?18:L.th.glassBlur,"px")
  +L.rangeF("th-glass-alpha","不透明度",20,92,L.th.glassAlpha==null?58:L.th.glassAlpha,"%")
  +L.rangeF("th-icon-scale","图标大小",70,160,L.th.iconScale==null?100:L.th.iconScale,"%")
  +'</div><div class="row" style="margin-top:14px"><span class="muted">图标形状</span>'
  +[["square","方形"],["round","圆角"],["circle","圆形"],["capsule","胶囊"]].map(function(o){
     return '<button class="btn'+((L.th.iconShape||"round")===o[0]?" pri":"")
      +'" data-act="theme-icon-shape" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div>'
  +'<div class="row" style="margin-top:14px"><span class="muted">流畅模式</span>'
  +[["none","无特效"],["auto","自动（低配关动态毛玻璃）"],["fast","超级流畅"],["full","高清特效"]].map(function(o){
     return '<button class="btn'+((L.th.perfMode||"auto")===o[0]?" pri":"")
      +'" data-act="theme-perf" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div>'
  +'<label class="switch"><input type="checkbox" id="th-glass-btn" '
  +(L.th.glassBtn!==false?"checked":"")+'> 按键毛玻璃透明</label>'
  +'<label class="switch"><input type="checkbox" id="th-glass-icon" '
  +(L.th.glassIcon!==false?"checked":"")+'> 图标毛玻璃透明</label>'
  +'<div class="row" style="margin-top:12px"><span class="glass-preview-ic">'+icon("biz")+'</span>'
  +'<span class="btn pri">主按键</span><span class="btn teal">深色按键</span>'
  +'<span class="btn">普通按键</span><span class="badge b-busy">营业中</span>'
  +'<span class="version-chip">版本 '+APP_VERSION+'</span></div></div>';
L.h+='<div class="card"><h3>颜色</h3><div class="row" style="align-items:flex-end">'
  +L.colorF("th-primary","主色",L.th.primary)
  +L.colorF("th-accent","强调色",L.th.accent||"#b98a45")
  +L.colorF("th-side","横幅深色",L.th.side)
  +L.colorF("th-bg","背景颜色",L.th.bg)
  +L.colorF("th-border","边框颜色",L.th.border)
  +L.colorF("th-text","文字颜色",L.th.text||"#191b20")
  +L.colorF("th-muted","次要文字颜色",L.th.muted||"#7c7769")
  +"</div></div>";
L.h+='<div class="card"><h3>形状</h3>'
  +'<div class="row"><span class="muted">形状</span>'
  +[["square","方形"],["round","圆角"],["capsule","胶囊"]].map(function(o){
     return '<button class="btn'+(L.th.shape===o[0]?" pri":"")+'" data-act="theme-shape" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="row" style="margin-top:16px;align-items:flex-end">'
  +L.rangeF("th-radius","卡片圆角",0,32,L.th.radius,"px")
  +L.rangeF("th-border-width","边框粗细",0,3,L.th.borderWidth==null?1:L.th.borderWidth,"px")
  +L.rangeF("th-btn-pad","按钮大小",5,18,L.th.btnPad==null?9:L.th.btnPad,"px")
  +"</div></div>";
L.h+=(function(){var dh=dishHoverCfg();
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
      return L.colorF("th-dish-hover-c"+i,"自定义颜色"+(i+1),c)}).join("")
    +'</div>'
    +'<div class="row" style="margin-top:14px;align-items:center">'
    +'<div class="dish dish-hover-preview"><b class="dish-name">菜品名称</b>'
    +'<span class="dish-meta">28</span></div>'
    +'<button class="btn" data-act="dish-hover-reset">恢复彩虹</button>'
    +'</div></div>'})();
L.h+='<div class="card"><h3>背景壁纸</h3>'
  +'<div class="row"><span class="muted">应用到</span>'
  +[["all","全部界面"],["home","只主界面"],["module","只模块内"]].map(function(o){
     return '<button class="btn'+((L.th.suiteScope||"all")===o[0]?" pri":"")
      +'" data-act="theme-suite-scope" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="suite-row">'
  +Object.keys(BG_SUITES).map(function(id){var c=BG_SUITES[id];
     var on=L.th.suiteHome===id||L.th.suiteModule===id||L.th.suite===id;
     return '<button type="button" class="suite-card'+(on?" on":"")
      +'" data-act="theme-suite" data-v="'+id+'"><i class="suite-prev '+id
      +'"></i><b>'+c.name+'</b><span>'+c.desc+"</span></button>"}).join("")
  +'</div>'+'<div style="margin-top:14px;font-weight:700">壁纸库</div>'+'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:8px">'+EDGE_WALLPAPERS.map(function(w){var on=L.th.wallpaper===w[0]&&!L.th.bgImage;return '<button type="button" data-act="theme-wallpaper" data-v="'+w[0]+'" title="'+w[1]+'" aria-label="'+w[1]+'" style="padding:0;overflow:hidden;border-radius:12px;background:#fff;cursor:pointer;border:'+(on?'3px solid var(--primary,#a97c3f)':'1px solid var(--border,#ddd)')+'">'+'<span style="display:block;width:100%;height:84px;background:'+w[2]+'"></span>'+'<span style="display:block;padding:6px 4px;font-size:13px">'+w[1]+(on?' ✓':'')+'</span></button>'}).join("")+'</div>'
  +'<div class="row" style="align-items:flex-end;margin-top:14px">'
  +'<label class="btn">自定义背景图<input type="file" id="th-bgimg" accept="image/*" style="display:none"></label>'
  +L.rangeF("th-bg-opacity","背景透明度",0,1,L.th.bgOpacity,"")
  +L.rangeF("th-bg-blur","背景模糊",0,20,L.th.bgBlur,"px")
  +'<button class="btn" data-act="theme-bg-clear">清除背景图</button></div>'
  +'</div>';
ensureCustomText();
L.fxOpts=([["none","无"],["stroke","描边"],["shadow","阴影"],["glow","发光"],["bounce","跳动"]]);
}
