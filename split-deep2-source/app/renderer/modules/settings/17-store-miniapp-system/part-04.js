/* split-deep2: modules/settings/17-store-miniapp-system.js 第2296-2929行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
function dishEditModal(d){
 d=d||{name:"",cat:S.cats[0],price:0,member:0};
 window._deImg=d.img||"";
 var isComboCat=(S.comboCats||[]).indexOf(d.cat)>=0;
 showModal("<h2>"+(d.id?"编辑菜品":"新增菜品")
  +(isComboCat?" · 套餐菜品":"")+"</h2>"
 +'<label class="f"><span>菜名</span><input id="de-name" value="'+esc(d.name)+'"></label>'
 +'<div class="cols"><label class="f"><span>分类</span><select id="de-cat">'+S.cats.map(function(c){
    return "<option "+(d.cat===c?"selected":"")+">"+esc(c)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>价格</span><input id="de-price" type="number" min="0" max="999999.99" step="0.01" inputmode="decimal" value="'+d.price+'"></label>'
 +'<label class="f"><span>会员价</span><input id="de-member" type="number" min="0" max="999999.99" step="0.01" inputmode="decimal" value="'+d.member+'"></label>'
 +'<label class="f"><span>成本价（库存·成本卡自动算，未填按售价35%估算）</span><input id="de-cost" type="number" value="'+(d.cost==null?Math.round(d.price*0.35):d.cost)+'"></label>'
 +'<label class="f"><span>口味</span><input id="de-taste" value="'+esc(d.taste||"")+'" placeholder="微辣 / 麻辣 / 清淡"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><input id="de-method" value="'+esc(d.method||"")+'" placeholder="红烧 / 清蒸 / 干锅"></label></div>'
 +'<label class="f"><span>图片（上传或填图片地址）</span>'
 +'<span class="row"><label class="btn">上传图片<input type="file" id="de-img" accept="image/*" style="display:none"></label>'
 +'<img id="de-img-preview" alt="菜品图片预览" src="'+esc(safeQr(d.img)||"")+'" style="'
 +(safeQr(d.img)?"":"display:none;")+'width:96px;height:64px;object-fit:cover;border-radius:10px">'
 +'<input id="de-img-url" class="grow" value="'+esc(d.img&&!safeQr(d.img)?d.img:"")+'" placeholder="https://… 图片地址"></span></label>'
 +'<div class="param-sec">价格参数</div><div class="cols">'
 +'<label class="f"><span>活动价（0=无）</span><input id="de-activity" type="number" min="0" step="0.01" value="'+(d.activityPrice||0)+'"></label>'
 +'<label class="f"><span>活动开始</span><input id="de-act-start" type="date" value="'+esc(d.activityStart||"")+'"></label>'
 +'<label class="f"><span>活动结束</span><input id="de-act-end" type="date" value="'+esc(d.activityEnd||"")+'"></label>'
 +'<label class="f"><span>团购价（0=无）</span><input id="de-group" type="number" min="0" step="0.01" value="'+(d.groupPrice||0)+'"></label>'
 +'<label class="f"><span>规格价·小份</span><input id="de-spec-s" type="number" min="0" step="0.01" value="'+(d.specSmall||0)+'"></label>'
 +'<label class="f"><span>规格价·中份</span><input id="de-spec-m" type="number" min="0" step="0.01" value="'+(d.specMid||0)+'"></label>'
 +'<label class="f"><span>规格价·大份</span><input id="de-spec-l" type="number" min="0" step="0.01" value="'+(d.specLarge||0)+'"></label>'
 +'<label class="f"><span>加料价（元/份）</span><input id="de-addon" type="number" min="0" step="0.01" value="'+(d.addonFee||0)+'"></label>'
 +'<label class="f"><span>打包费（元/份）</span><input id="de-pack" type="number" min="0" step="0.01" value="'+(d.packFee||0)+'"></label>'
 +marketList().map(function(m){
    var mv=(d.marketPrices&&d.marketPrices[m.id]>0)?d.marketPrices[m.id]
     :(d[m.id+"Price"]||0);
    return '<label class="f"><span>'+esc(m.name)+'价（0=同原价）</span>'
     +'<input class="de-market-price" data-mkid="'+esc(m.id)+'" type="number" min="0" step="0.01" value="'+mv+'"></label>'}).join("")
 +'<label class="f"><span>称重会员单价（0=同会员价）</span><input id="de-weighed-member" type="number" min="0" step="0.01" value="'+(d.weighedMember||0)+'"></label>'
 +'<label class="f"><span>最小称重（斤）</span><input id="de-min-weight" type="number" min="0" step="0.1" value="'+(d.minWeight||0)+'"></label>'
 +'<label class="f"><span>单位</span><input id="de-unit" value="'+esc(d.unit||"份")+'" placeholder="份/斤/瓶/个"></label>'
 +'<label class="f"><span>起售数量</span><input id="de-min-qty" type="number" min="1" value="'+(d.minQty||1)+'"></label>'
 +'<label class="f"><span>限购数量（0=不限）</span><input id="de-max-qty" type="number" min="0" value="'+(d.maxQty||0)+'"></label>'
 +'<label class="f"><span>税率（%，0=跟全局）</span><input id="de-tax" type="number" min="0" step="0.5" value="'+(d.taxRate||0)+'"></label>'
 +'<label class="f"><span>档口</span><input id="de-station" value="'+esc(d.station||"")+'" placeholder="热菜/凉菜/面点"></label>'
 +'<label class="f"><span>条码/PLU（称重商品填5位PLU）</span><input id="de-barcode" value="'+esc(d.barcode||"")+'"></label>'
 +'<label class="f"><span>称重条码格式</span><select id="de-weigh-mode">'
 +[["weight","重量（克）"],["amount","金额（分）"]].map(function(o){
    return '<option value="'+o[0]+'"'+((d.weighCodeMode||"weight")===o[0]?" selected":"")+'>'+o[1]+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>临期特价折扣%（0=无，如70=7折）</span><input id="de-near-off" type="number" min="0" max="99" value="'+(d.nearOff||0)+'"></label>'
 +'</div>'
 +'<div class="muted" id="de-margin"></div>'
 +'<div class="param-switches">'
 +'<label class="switch"><input type="checkbox" id="de-discountable" '+(d.discountable!==false?"checked":"")+'> 参与折扣</label>'
 +'<label class="switch"><input type="checkbox" id="de-couponable" '+(d.couponable!==false?"checked":"")+'> 参与优惠券</label>'
 +'<label class="switch"><input type="checkbox" id="de-pointsable" '+(d.pointsable!==false?"checked":"")+'> 参与积分</label>'
 +'<label class="switch"><input type="checkbox" id="de-serviceable" '+(d.serviceable!==false?"checked":"")+'> 参与服务费</label>'
 +'<label class="switch"><input type="checkbox" id="de-simple-deduct" '+(dishSimpleDeductOn(d)?"checked":"")+'> 酒水扣库存（简易档按酒水绑定扣）</label>'
 +'</div>'
 +'<label class="switch"><input type="checkbox" id="de-weighed" '+(d.weighed?"checked":"")+'> 称重计价</label>'
 +'<label class="f"><span>套餐组合方式'+(isComboCat?"（套餐分类必填）":"")+'</span><select id="de-combo-type">'
 +["","固定套餐","自选几选几","多组组合","固定+随机抽选","加价换菜","人数套餐","时段套餐","团购套餐"].map(function(c){
    return "<option "+((d.comboType||(isComboCat?"固定套餐":""))===c?"selected":"")+">"+c+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>套餐内容（固定菜 / 自选规则 / 随机配菜）</span>'
 +'<textarea id="de-combo" rows="3" placeholder="如 固定：招牌水煮鱼+米饭2份；素菜4选2；饮品2选1；可加价换菜">'
 +esc(d.combo||"")+'</textarea></label>'
 +'<label class="f"><span>套餐配菜方式</span><select id="de-combo-side-mode">'
 +[["random","随机配菜（抽1道，可重抽）"],["fixed","固定配菜（指定哪几道，直接带上）"]].map(function(o){
    return '<option value="'+o[0]+'"'+(((d.comboSideMode||"random")===o[0])?" selected":"")+'>'+o[1]+'</option>'}).join("")
 +'</select></label>'
 +multiPickHtml("de-combo-fixed","固定配菜（选固定配菜时生效，可搜索选菜）",
   S.dishes.filter(function(x){return x.id!==d.id&&!x.combo}).map(function(x){return [x.id,x.name,x.cat||"其他"]}),
   d.comboFixed||[],'<input type="hidden" id="de-combo-fixed" value="'+esc((d.comboFixed||[]).join(","))+'">',true)
 +multiPickHtml("de-combo-items","套餐内固定菜品（主菜/饮品等，点开套餐逐道显示，可搜索选菜）",
   S.dishes.filter(function(x){return x.id!==d.id&&!x.combo}).map(function(x){return [x.id,x.name,x.cat||"其他"]}),
   d.comboItems||[],'<input type="hidden" id="de-combo-items" value="'+esc((d.comboItems||[]).join(","))+'">',true)
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="dish-save" data-id="'+(d.id||"")+'">保存</button></div>');
}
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
 var curCat=th.catMode||"auto";
 h+='<div class="card"><h3>'+esc(assistantName())
  +(curCat==="off"?' <button class="btn pri" data-act="cat-mode" data-v="auto">打开小助手</button>':"")
  +'</h3>'
  +'<p class="muted" style="margin-top:0">右下角'+esc(assistantName())+'：自动活动休息轮换，或一直活动、一直休息，也可以关掉。点它问问题，名字可以自己改。</p>'
  +'<div class="row" style="margin-bottom:12px;align-items:end"><label class="f" style="margin:0"><span>助手名字</span>'
  +'<input id="assistant-name-custom" maxlength="12" value="'+esc(assistantName())+'" placeholder="小助手" aria-label="助手名字"></label>'
  +'<button class="btn pri" data-act="assistant-name-save" data-v="custom">保存名字</button>'
  +'<button class="btn" data-act="assistant-name-reset" data-v="custom">恢复小助手</button></div>'
  +'<div class="muted" style="margin:2px 0 8px">小助手动物</div>'
  +'<div class="animal-grid">'
  +ASSIST_ANIMALS.map(function(a){var on=assistantAnimalId()===a[0];
     return '<button class="animal-pick'+(on?" on":"")
      +'" data-act="assistant-animal" data-v="'+a[0]+'" aria-pressed="'+on+'">'
      +assistantAnimalSvg(a[0])
      +'<b>'+a[1]+(on?" · 已选":"")+'</b></button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin-bottom:12px"><span class="muted">溜达</span>'
  +[["on","溜达开"],["off","溜达关"]]
   .map(function(o){var on=(th.catWander===true)===(o[0]==="on");
     return '<button class="btn'+(on?" pri":"")
     +'" data-act="cat-wander" data-v="'+o[0]+'" aria-pressed="'+on+'">'
     +o[1]+(on?" · 已选":"")+'</button>'}).join("")
  +'<span class="muted">沿界面边缘走动、停下休息转身，不挡关键按钮；拖动后歇一会再溜达</span></div>'
  +'<div class="row">'
  +[["auto","自动（活动+休息）"],["active","一直活动"],["rest","一直休息"],["off","关闭"]]
   .map(function(o){return '<button class="btn'+(curCat===o[0]?" pri":"")
     +'" data-act="cat-mode" data-v="'+o[0]+'" aria-pressed="'+(curCat===o[0])+'">'
     +o[1]+(curCat===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div>'
  +voicePanelHtml()
  +'</div>';
 var curOutfit=th.animalOutfit||"none";
 h+='<div class="card"><h3>表情</h3>'
  +'<p class="muted" style="margin-top:0">给桌台动物表情和'+esc(assistantName())+'戴配饰，默认不戴，点一种立刻穿上，自动保存。</p>'
  +'<div class="outfit-grid">'
  +ANIMAL_OUTFITS.map(function(o){
     var prev=["🐇","🐈","🐕"].map(function(a){
       return dressedAnimalHtml(a,"",o[0])}).join(" ");
     return '<button class="outfit-pick'+(curOutfit===o[0]?" on":"")
      +'" data-act="outfit-pick" data-v="'+o[0]+'" aria-pressed="'+(curOutfit===o[0])+'">'
      +'<span class="of-animals">'+prev+'</span>'
      +'<b>'+o[1]+(curOutfit===o[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div>';
 var EMOJIS=EMOJI_ICON_PICK;
 h+=''
  +'<p class="muted" style="margin-top:0">店名表情：<b style="font-size:20px">'
  +(th.storeEmoji?'<span class="emo">'+esc(th.storeEmoji)+'</span>':"无")+'</b></p>'
  +'<div class="emoji-grid">'
  +EMOJIS.map(function(e){return '<button data-act="emoji-store" data-v="'+e+'" class="'
    +(th.storeEmoji===e?"on":"")+'" aria-label="店名表情 '+e+'"><span class="emo">'+e+'</span></button>'}).join("")
  +'<button data-act="emoji-store" data-v="" aria-label="去掉店名表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><input id="emoji-store-custom" placeholder="自己输入表情，如 🦞" style="width:190px" aria-label="自定义店名表情">'
  +'<button class="btn" data-act="emoji-store-custom">用这个表情</button></div>'
  +'<div class="cols" style="margin-top:16px"><label class="f"><span>选模块</span>'
  +'<select id="emoji-module" aria-label="选模块">'
  +ALL_MODULES.map(function(m){return '<option value="'+m[0]+'" '
    +((window._emojiModule||"biz")===m[0]?"selected":"")+">"
    +esc(moduleLabel(m[0],m[1]))
    +(th.moduleEmoji[m[0]]?" "+esc(th.moduleEmoji[m[0]]):"")+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>自定义表情</span><input id="emoji-module-custom" placeholder="自己输入表情" aria-label="自定义模块表情"></label></div>'
  +'<div class="emoji-grid">'
  +EMOJIS.map(function(e){return '<button data-act="emoji-module" data-v="'+e+'" aria-label="模块表情 '+e+'"><span class="emo">'+e+'</span></button>'}).join("")
  +'<button data-act="emoji-module" data-v="" aria-label="去掉模块表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><button class="btn" data-act="emoji-module-custom">用自定义表情</button>'
  +'<button class="btn" data-act="emoji-clear-all">清除全部表情</button></div>'
  +'<h3 style="margin-top:20px">桌台动态表情</h3>'
  +TABLE_EMOJI_ROWS.map(function(row){
    var key=row[0],label=row[1],cur=(th.tableEmoji||{})[key]||"";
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
  +(th.tableScroll===true?"checked":"")
  +'> 桌台灵动岛总开关（关了全部桌台都不显示灵动岛）</label>'
  +'<div class="row" style="margin-top:6px">'
  +[["busy","开台后显示灵动岛（会员名 / 电话 / 开台时间）"],
     ["free","空闲显示灵动岛（空闲）"],
     ["reserved","已预订显示灵动岛（空闲 · 已预订）"]].map(function(o){
     return '<label class="switch"><input type="checkbox" id="th-island-'+o[0]+'" '
      +(islandShowCfg()[o[0]]?"checked":"")+'> '+o[1]+'</label>'}).join("")
  +'</div><p class="muted">每个状态单独开关，改了立刻生效：关掉灵动岛，桌台信息改普通文字显示在桌台卡上；空闲桌显示「空闲」，已预订没开台显示「空闲 · 已预订」，点开看预订信息和预点菜品。</p>'
  +'<label class="f" style="max-width:320px"><span>滚动速度（越小越快） <b id="th-table-scroll-speed-v">'
  +(th.tableScrollSpeed||12)+'</b></span>'
  +'<input type="range" id="th-table-scroll-speed" aria-label="滚动速度" min="4" max="30" step="1" value="'
  +(th.tableScrollSpeed||12)+'"></label>'
  +'<h3 style="margin-top:20px">灵动岛颜色模式</h3>'
  +'<div class="isl-modes">'
  +ISLAND_MODES.map(function(m){
     var c=m[0]==="custom"?islandCustomColors():m[2];
     var cap=m[0]==="rainbow"
      ?'background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff);color:#fff'
      :m[0]==="aurora"
      ?'background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff);color:#fff'
      :'background:linear-gradient(180deg,'+c.bg1+','+c.bg2+');color:'+c.text
       +';box-shadow:0 0 12px '+c.glow;
     var dotC=m[0]==="status"?"#ff5a1f":c.dot;
     return '<button class="isl-mode'+((th.islandMode||"classic")===m[0]?" on":"")
      +'" data-act="island-mode" data-v="'+m[0]+'" aria-pressed="'
      +((th.islandMode||"classic")===m[0])+'">'
      +'<span class="isl-cap" style="'+cap+'"><i style="background:'+dotC
      +';box-shadow:0 0 8px '+dotC+'"></i>会员 张先生 · A1桌</span>'
      +'<b>'+m[1]+((th.islandMode||"classic")===m[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div>'
  +(function(){var ic=islandCustomColors();
     return '<div class="row" style="align-items:flex-end;margin-top:14px">'
      +colorF("isl-bg1","灵动岛背景上色",ic.bg1)
      +colorF("isl-bg2","灵动岛背景下色",ic.bg2)
      +colorF("isl-text","灵动岛文字颜色",ic.text)
      +colorF("isl-dot","灵动岛圆点颜色",ic.dot)
      +colorF("isl-glow","灵动岛发光颜色",ic.glow)
      +'</div><p class="muted">改任意一个颜色，自动切到「自定义颜色」，灵动岛立刻变色。</p>'})()
  +'<div class="isl-preview">'
  +[["busy","营业中 · 会员 张先生 138****8888 · 已用32分钟"],
    ["free","空闲"],
    ["reserved","空闲 · 已预订"],
    ["prebill","已打预结单 · A2桌 386"],
    ["paid","已结账 · A4桌 520"]].map(function(o){
     return '<div class="tbl-scroll island-'+o[0]+'"><span class="island-dot" aria-hidden="true"></span>'
      +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
      +'<span class="isl-copy">'+o[1]+'</span>'
      +'<span class="isl-copy" aria-hidden="true">'+o[1]+'</span>'
      +'</span></span></div>'}).join("")
  +'</div>'
  +'</div>'
  +'<div class="card" id="tableCardBgCard"><h3>桌台卡</h3>'
  +'<h3 style="margin-top:4px">桌台整个霓虹</h3>'
  +'<label class="switch"><input type="checkbox" id="th-table-neon" '
  +(th.tableNeon!==false?"checked":"")
  +'> 桌台整个霓虹发光（整张卡发光呼吸 + 边缘流光滚动；开台 / 已打预结单 / 预订 / 结账完各一色，空闲不显示霓虹特效，桌台小动物跳动）</label>'
  +'<div class="row" style="align-items:flex-end;margin-top:10px">'
  +colorF("th-neon-free","空闲颜色",tableNeonColors().free)
  +colorF("th-neon-busy","开台颜色",tableNeonColors().busy)
  +colorF("th-neon-prebill","已打预结单颜色",tableNeonColors().prebill)
  +colorF("th-neon-reserved","预订颜色",tableNeonColors().reserved)
  +colorF("th-neon-paid","结账完颜色",tableNeonColors().paid)
  +'</div>'
  +'<h3 style="margin-top:20px">桌台卡背景（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">空闲 / 已开台 / 预结单 / 预订 / 已结账各选一种：彩虹是整卡流光，单色是纯单色平铺、不滚动不发光，无是素卡。点选立刻生效并保存，选单色颜色会自动切到单色。</p>'
  +'<div class="row" style="margin:10px 0"><button class="btn" data-act="tbl-bg-all" data-v="rainbow">全部彩虹</button>'
  +'<button class="btn" data-act="tbl-bg-all" data-v="solid">全部单色</button>'
  +'<button class="btn" data-act="tbl-border-all" data-v="rainbow">全部彩虹边</button>'
  +'<button class="btn" data-act="tbl-border-all" data-v="solid">全部颜色边</button></div>'
  +[["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]
   .map(function(st){var cfg=tableBgCfg()[st[0]];
    return '<div class="tblbg-row"><b>'+st[1]+'</b>'
     +[["rainbow","彩虹"],["solid","单色"],["none","无"]].map(function(o){
       return '<button class="btn'+(cfg.mode===o[0]?" pri":"")
        +'" data-act="tbl-bg-mode" data-k="'+st[0]+'" data-v="'+o[0]
        +'" aria-pressed="'+(cfg.mode===o[0])+'">'+o[1]
        +(cfg.mode===o[0]?" · 已选":"")+'</button>'}).join("")
     +'<label class="muted">单色颜色 <input type="color" id="th-tblbg-'+st[0]
     +'" value="'+cfg.color+'" aria-label="'+st[1]+'单色颜色"></label></div>'}).join("")
  +'<h3 style="margin-top:20px">桌台边框（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">颜色边是状态色宽边一圈（开台橙红、预结粉、预订蓝、结账绿），彩虹边是七彩流光宽边一圈，无是不显示边框；和背景的彩虹/单色/无分开选，两种都保留。</p>'
  +[["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]
   .map(function(st){var bm=tableBorderCfg()[st[0]];
    return '<div class="tblbg-row"><b>'+st[1]+'</b>'
     +[["rainbow","彩虹边"],["solid","颜色边"],["none","无边"]].map(function(o){
       return '<button class="btn'+(bm===o[0]?" pri":"")
        +'" data-act="tbl-border-mode" data-k="'+st[0]+'" data-v="'+o[0]
        +'" aria-pressed="'+(bm===o[0])+'">'+o[1]
        +(bm===o[0]?" · 已选":"")+'</button>'}).join("")+'</div>'}).join("")
  +'<div class="neon-preview">'
  +[["busy","A1","营业中","b-busy"],["prebill","A2","已打预结单","b-prebill"],
    ["reserved","A3","已预订","b-res"],["paid","A4","已结账","b-paid"],
    ["free","A5","空闲","b-free"]]
   .map(function(o){return '<div class="table-card neon-'+o[0]+'"><b>'+o[1]+'</b> '
    +tableStatusEmoji(o[0])+'<span class="badge '+o[3]+'">'+o[2]+"</span></div>"}).join("")
  +'</div></div>';
 h+=(function(){var c=tableLayoutCfg();
   function btn(k,v,label,on){return '<button class="btn'+(on?" pri":"")
    +'" data-act="tbl-layout" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+!!on+'">'
    +label+(on?" · 已选":"")+'</button>'}
   return '<div class="card"><h3>桌台卡排列</h3>'
    +'<div class="row" style="align-items:center"><b>排列方向</b>'
    +btn("dir","row","横排",c.dir==="row")+btn("dir","col","纵排",c.dir==="col")+'</div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>横排每行数量</b>'
    +'<input type="number" min="0" max="20" step="1" inputmode="numeric" '
    +'data-tbl-layout-num="cols" value="'+(c.cols||"")+'" placeholder="自动" '
    +'aria-label="横排每行数量" style="width:110px"><span>个</span></div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>纵排每列数量</b>'
    +'<input type="number" min="0" max="20" step="1" inputmode="numeric" '
    +'data-tbl-layout-num="rows" value="'+(c.rows||"")+'" placeholder="自动" '
    +'aria-label="纵排每列数量" style="width:110px"><span>个</span></div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>卡片大小</b>'
    +btn("size","s","小",c.size==="s")+btn("size","m","中",c.size==="m")
    +btn("size","l","大",c.size==="l")+btn("size","xl","特大",c.size==="xl")
    +'</div>'+tableCardSizeHtml()+'</div>'})()
  +nameBgHtml();

 h+='<div class="card"><h3>桌台显示信息</h3>' 
  +tableFieldsCfg().map(function(f){
    return '<div class="tbl-field-row">'
     +'<button class="btn" data-act="tbl-field-up" data-k="'+f.k+'" aria-label="上移'+esc(f.label)+'">↑</button>'
     +'<button class="btn" data-act="tbl-field-down" data-k="'+f.k+'" aria-label="下移'+esc(f.label)+'">↓</button>'
     +'<label class="switch" style="padding:0"><input type="checkbox" data-tbl-field-on="'+f.k+'"'
     +(f.on?" checked":"")+' aria-label="显示'+esc(f.label)+'"></label>'
     +'<input type="text" data-tbl-field-label="'+f.k+'" value="'+esc(f.label)+'" aria-label="字段名称">'
     +'</div>'}).join("")
  +'<div class="table-card busy" style="max-width:340px;margin-top:16px">'
  +tableFieldsHtml({name:"A1",status:"busy",seats:6,type:"卡座",area:"大厅",people:3,
     waiter:"小王",openedAt:"18:05",deposit:100,
     memberId:S.members[0]?S.members[0].id:"",order:[]},null,{amountText:"128.00"})
  +'</div></div>';
 var snd=clickSoundCfg();
 h+='<div class="card"><h3>点击音效</h3>'
  +'<label class="switch"><input type="checkbox" id="snd-on" '
  +(snd.on?"checked":"")+'> 开启点击音效</label>'
  +'<label class="switch"><input type="checkbox" id="snd-vibrate" '
  +(snd.vibrate!==false?"checked":"")+'> 点击震动感</label>'
  +'<label class="f" style="max-width:240px"><span>震动强度</span>'
  +'<select id="snd-vibrate-level" aria-label="震动强度">'
  +[["weak","弱"],["mid","中"],["strong","强"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((snd.vibrateLevel||"mid")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>音效种类</span><select id="snd-type" aria-label="音效种类">'
  +[["none","无"],["crisp","清脆"],["coin","金币"],["cashier","收银"],["bell","铃声"],
    ["sweet","甜美"],["game","游戏"],["soft","柔和"],["electronic","电子"],["wood","木鱼"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((snd.type||"crisp")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>音量 <b id="snd-vol-v">'
  +Math.round((snd.volume==null?0.6:snd.volume)*100)+'%</b></span>'
  +'<input type="range" id="snd-vol" aria-label="音效音量" min="0" max="100" step="5" value="'
  +Math.round((snd.volume==null?0.6:snd.volume)*100)+'"></label></div>'
  +'<div class="row"><button class="btn" data-act="sound-test-dish">试听点菜音</button>'
  +'<button class="btn" data-act="sound-test-pay">试听结账音</button>'
  +'<button class="btn" data-act="sound-test-click">试听点击音</button></div>'
  +'<h3 style="margin-top:20px">自定义上传音频</h3>'
  +[["dish","点菜音"],["pay","结账音"],["click","点击音"]].map(function(k){
     var cu=snd.custom&&snd.custom[k[0]];
     return '<div class="row" style="margin:8px 0"><span style="min-width:64px"><b>'+k[1]+'</b></span>'
      +'<label class="btn">上传音频<input type="file" accept="audio/*" data-sound-upload="'+k[0]
      +'" style="display:none" aria-label="上传'+k[1]+'"></label>'
      +'<span class="muted">'+(cu&&cu.name?esc(cu.name):"未上传，用内置音效")+'</span>'
      +(cu?'<button class="btn" data-act="sound-clear-custom" data-k="'+k[0]+'">清除</button>':"")
      +(window._recordingKind===k[0]
       ?'<button class="btn danger" data-act="sound-record-stop">停止录制</button>'
       :'<button class="btn" data-act="sound-record" data-k="'+k[0]+'">录音</button>')
      +'</div>'}).join("")
  +'<p class="muted">上传后点上面的试听；单个音频不超过 1.5MB。</p></div>';
 h+='<div class="card"><h3>磁贴布局（模块 · 按键 · 图标）</h3>'
  +'<p class="muted" style="margin-top:0">模块磁贴可拖动移动、放大缩小、前移后移组合排列；每个磁贴的图标可单独放大缩小，布局保存在本机。</p>'
  +'<div class="row"><button class="btn pri big" data-act="tile-edit-home">编辑磁贴布局</button>'
  +'<button class="btn big" data-act="tile-reset">恢复默认布局</button></div>'
  +'<div class="row" style="margin-top:10px"><button class="btn pri big" data-act="top-edit">编辑顶部菜单</button>'
  +'<button class="btn big" data-act="top-reset">恢复顶部菜单默认</button></div></div>';
 h+='<div class="row" style="margin-top:20px"><button class="btn pri big" data-act="theme-save" style="flex:1;min-height:66px;font-size:21px;font-weight:850;letter-spacing:.08em">保存</button>'
  +'<button class="btn big" data-act="theme-reset">恢复默认</button></div>';
 return h;
}
