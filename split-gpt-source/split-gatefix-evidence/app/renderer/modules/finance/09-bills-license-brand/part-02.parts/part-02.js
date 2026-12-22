function textTemplateHtml(){
 var cur=(S.brand&&S.brand.textTpl)||"none";
 var sample=(S.brand&&S.brand.name)||S.store.name||"点食成金";
 if(!TT_TABS.some(function(x){return x[0]===ttTab}))ttTab="tpl";
 var head='<h3 style="margin-top:22px">'+TT_TABS.filter(function(x){return x[0]===ttTab})[0][1]+'</h3>'
  +'<div class="tt-tabs">'+TT_TABS.map(function(x){
    return '<button type="button" class="'+(ttTab===x[0]?"on":"")+'" data-act="text-tt-tab" data-v="'+x[0]
     +'" aria-pressed="'+(ttTab===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>';
 if(ttTab==="font"){
  var curFont=(S.brand&&S.brand.font)||"serif";
  return head+'<div class="tt-pick-grid">'
   +[["serif","宋体"],["sans","黑体"],["round","圆体"],["kai","楷体"]].map(function(o){
     return '<button type="button" class="tt-pick'+(curFont===o[0]?" on":"")+'" data-act="text-tt-font" data-v="'+o[0]
      +'" style="font-family:'+BRAND_FONTS[o[0]]+'">'+esc(sample)+'<small>'+o[1]+(curFont===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>'}
 if(ttTab==="style"){
  var curFx=(S.theme&&S.theme.fontEffect)||"none";
  return head+'<div class="tt-pick-grid">'
   +[["none","无样式"],["stroke","描边"],["shadow","阴影"],["glow","发光"],["bounce","跳动"]].map(function(o){
     return '<button type="button" class="tt-pick'+(curFx===o[0]?" on":"")+'" data-act="text-tt-style" data-v="'+o[0]
      +'">'+esc(sample)+'<small>'+o[1]+(curFx===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>'}
 if(ttTab==="anim"){
  var curAnim=(S.brand&&S.brand.textAnim)||"none";
  return head+'<div class="tt-pick-grid">'
   +TT_ANIMS.map(function(o){
     return '<button type="button" class="tt-pick'+(curAnim===o[0]?" on":"")+'" data-act="text-tt-anim" data-v="'+o[0]
      +'"><span style="display:inline-block'+(o[2]?";animation:"+o[2]:"")+'">'+esc(sample)+'</span>'
      +'<small>'+o[1]+(curAnim===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>'}
 var list;
 if(ttTab==="phrase"){
  var picks=["guochao","goldglow","douyin","gangfeng","elegant","wukong","candy","neonpink"];
  list=picks.map(function(id){return TEXT_TPLS.filter(function(t){return t[0]===id})[0]}).filter(Boolean)}
 else if(ttTab==="flower"){
  list=TEXT_TPLS.filter(function(t){return t[5]==="花字"})}
 else{
  list=TEXT_TPLS.filter(function(t){return ttCat==="全部"||t[0]==="none"||t[5]===ttCat||(ttCat==="片尾谢幕"&&(t[5]==="片头"||t[5]==="复古"))})}
 return head
  +(ttTab==="tpl"
    ?'<div class="tt-chips">'+TT_CATS.map(function(c){return '<button class="tt-chip'+(ttCat===c?" on":"")+'" data-act="text-tpl-cat" data-v="'+c+'">'+c+'</button>'}).join("")+'</div>'
     +'<div class="tt-size-row"><span>文字大小</span><input type="range" id="br-tt-size" min="50" max="200" step="5" value="'+(((S.brand&&S.brand.textTplSize)||100))+'" aria-label="文字大小"><b id="br-tt-size-v">'+(((S.brand&&S.brand.textTplSize)||100))+'%</b><button class="btn" data-act="text-tpl-size-reset">恢复100%</button></div>'
    :"")
  +'<div class="tt-grid">'
  +list.map(function(t){return ttCardHtml(t,cur,sample)}).join("")
  +'</div>'}
function applyTextTpl(id){
 if(!S.brand)S.brand={name:"",font:"serif"};
 S.brand.textTpl=id;applyBrand();save();render();
 var t=TEXT_TPLS.filter(function(x){return x[0]===id})[0];
 toast(id==="none"?"文字模板已去掉，各按原设置":"已套用「"+(t?t[1]:id)+"」文字模板，店名登录名模块名全生效并保存")}
function brandStyleLibraryHtml(){
 var cur=(S.brand&&S.brand.style)||"default";
 var sample=(S.brand&&S.brand.name)||S.store.name||"点食成金";
 return '<h3 style="margin-top:22px">风格模板库 · 一键套用整套</h3>'
  +'<div class="bst-grid">'
  +BRAND_STYLES.map(function(s){
   var c=bstCfg(s[3]),on=cur===s[0];
   var btnR=c.shape==="capsule"?"999px":c.shape==="square"?"7px":"14px";
   return '<button class="bst-card'+(on?" on":"")+'" data-act="brand-style" data-v="'+s[0]
    +'" aria-pressed="'+on+'">'
    +'<span class="bst-prev tex-'+c.bgTexture+'" style="display:flex;background-color:'+c.bg+'">'
    +'<span class="bst-name" style="font-family:'+BRAND_FONTS[c.brandFont]
    +';color:'+c.primary+'">'+esc(sample)+'</span>'
    +'<span class="bst-row"><span class="bst-btn" style="background:'+c.primary
    +';border-radius:'+btnR+'">主按钮</span>'
    +'<span class="bst-dot" style="background:'+c.accent+'"></span>'
    +'<span class="bst-dot" style="background:'+c.side+'"></span>'
    +'<span class="bst-dot" style="background:'+c.border+'"></span></span></span>'
    +'<span class="bst-meta" style="display:block"><b>'+s[1]
    +(on?' <span class="badge b-free">已套用</span>':"")+'</b>'
    +'<span class="muted">'+s[2]+'</span></span></button>'}).join("")
  +'</div>'}
function syncBrandStoreName(name){
 name=(name||"").trim();if(!name)return;
 S.store.name=name;
 if(!S.brand)S.brand={name:name,font:"serif"};S.brand.name=name;
 var ms=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 if(!ms&&S.storeAccounts)ms=S.storeAccounts.filter(function(x){
  return x.id===S.currentStoreId})[0]||null;
 if(ms)ms.storeName=name}
function brandPersonalHtml(){
 var logo=safeQr(S.store.logo),name=(S.brand&&S.brand.name)||S.store.name||"";
 return '<div class="card" id="brandCard"><h3>品牌个性化</h3>'
  +'<div class="grid2"><label class="f"><span>店名</span><input id="br-name" aria-label="店名" value="'
  +esc(name)+'" placeholder="'+esc(S.store.name)+'"></label>'
  +'<label class="f"><span>店名字体</span><select id="br-font" aria-label="店名字体">'
  +[["serif","宋体"],["sans","黑体"],["round","圆体"],["kai","楷体"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((S.brand&&S.brand.font)===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>左上角店名大小</span><input type="range" id="br-name-size" min="18" max="40" step="1" value="'+(((S.brand&&S.brand.nameSize)||27))+'" aria-label="左上角店名大小"><b id="br-name-size-v">'+(((S.brand&&S.brand.nameSize)||27))+'</b></label>'
  +'<label class="f"><span>左上角店名颜色</span><input type="color" id="br-name-color" value="'+esc((S.brand&&S.brand.nameColor)||"#b98a45")+'" aria-label="左上角店名颜色"></label></div>'
  +'<div class="hero" style="margin:14px 0;--hero-bg:'+heroCfg().bg
  +';--hero-fg:'+heroCfg().fg+'"><div class="row" style="align-items:center;gap:14px">'
  +(logo?'<img loading="lazy" decoding="async" src="'+esc(logo)+'" alt="店铺店标" style="width:58px;height:58px;object-fit:contain;border-radius:14px">'
    :'<span class="sb-seal" aria-hidden="true">'+esc((name||"店").charAt(0))+'</span>')
  +'<div class="h-store" id="br-preview-name">'+esc(name)+'</div></div></div>'
  +'<div class="row"><label class="btn">上传店标<input type="file" id="brand-logo" accept="image/*" style="display:none" aria-label="上传店标"></label>'
  +(logo?'<button class="btn" data-act="brand-logo-clear">去掉店标</button>':"")
  +'<button class="btn" data-act="brand-name-reset">恢复鎏金</button><button class="btn pri" data-act="brand-save">保存店名和字体</button></div>'
  +textTemplateHtml()
  +''
  +'<div class="cols">'
  +'<label class="f"><span>系统品牌名</span><input id="txt-brand"'+brandLockAttr()+' value="'
  +esc((S.sysBrand&&S.sysBrand.name)||"点食成金")+'" aria-label="品牌名"></label></div>'
  +'<h3 style="margin-top:18px">模块名</h3><div class="cols">'
  +ALL_MODULES.map(function(m){
    return '<label class="f"><span>'+esc(m[1])+'</span><input data-txt-module="'+m[0]
     +'" value="'+esc(moduleLabel(m[0],m[1]))+'" aria-label="'+esc(m[1])+'模块名"></label>'}).join("")
  +'</div><h3 style="margin-top:18px">按钮名</h3><div class="cols">'
  +BTN_LABELS.map(function(b){
    return '<label class="f"><span>'+esc(b[1])+'</span><input data-txt-btn="'+b[0]
     +'" value="'+esc(btnLabel(b[0]))+'" aria-label="'+esc(b[1])+'按钮名"></label>'}).join("")
  +'</div><div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="custom-text-reset">恢复默认文字</button></div>'
  +'</div>'
  +brandArchiveHtml()
  +'<div class="card" id="themeCard"><h3>主题</h3>'+brandStyleLibraryHtml()+'</div>'}

/* ---------- 定制品牌参数归档 + 整体升级冲突检测 ----------
   每个定制品牌一份档案：个性参数整包快照（主题/品牌/系统品牌名/模块按钮改名/
   店名店标业态/桌码/抽奖/小程序开关与装修/顶部布局），不含密钥与会员数据。
   归档时同时存当时新版默认值快照；整体升级后逐项比对：
   ①定制值被新版默认覆盖 ②参数类型变了 ③参数被新版删掉/改名
   ④新版新增参数（提示）⑤档案哈希对不上（被改动）。
   检测只报告不自动改，应用归档才恢复，升级不冲掉定制。 */
function baClone(o){try{return JSON.parse(JSON.stringify(o==null?null:o))}catch(e){return null}}
function baSanitize(o){
 if(Array.isArray(o))return o.map(baSanitize);
 if(o&&typeof o==="object"){var out={};
  Object.keys(o).forEach(function(k){
   if(/secret|token|password|passhash|passwd/i.test(k))return;
   out[k]=baSanitize(o[k])});
  return out}
 return o}
function baStable(o){
 if(Array.isArray(o))return "["+o.map(baStable).join(",")+"]";
 if(o&&typeof o==="object")return "{"+Object.keys(o).sort().map(function(k){
  return JSON.stringify(k)+":"+baStable(o[k])}).join(",")+"}";
 return JSON.stringify(o==null?null:o)}
function baHash(str){var h=5381;for(var i=0;i<str.length;i++)
 h=(((h<<5)+h)+str.charCodeAt(i))>>>0;return h.toString(16)}
function brandParamsCollect(){
 try{ensureMiniOrder()}catch(e){}
 try{ensureMiniDecor()}catch(e){}
 var st=S.store||{};
 return baSanitize({
  theme:baClone(S.theme||{}),
  brand:baClone(S.brand||{}),
  sysBrand:baClone(S.sysBrand||{}),
  customLabels:baClone(S.customLabels||{modules:{},buttons:{}}),
  store:{name:st.name||"",logo:st.logo||"",mode:st.mode||"",
   tableQr:baClone(st.tableQr||{}),lottery:baClone(st.lottery||{})},
  miniOrder:baClone(S.miniOrder||{}),
  miniDecor:baClone(S.miniDecor||{}),
  topLayout:baClone(S.topLayout||{order:[],sizes:{}})})}
function brandParamDefaults(){
 return{theme:Object.assign(bstCfg({}),{fontsize:15,bgImage:"",bgOpacity:0.35,bgBlur:0,
   hero:{bg:"#F5EFE6",fg:"#191b20",scale:100,w:100},
   today:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322},
   clock:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100},
   topNav:{show:true,w:0,h:48,fs:14,fg:"#111111",bg:"#ffffff",hidden:[]},
   tableScroll:false,islandShow:{busy:false,free:false,reserved:false},
   tableBg:{free:{mode:"solid",color:"#F5EFE6"},busy:{mode:"solid",color:"#ef4444"},
    prebill:{mode:"solid",color:"#fbcfe8"},reserved:{mode:"solid",color:"#3b82f6"},
    paid:{mode:"solid",color:"#22c55e"}}}),
  brand:{name:"",font:"serif",style:"default",textTpl:"none",
   textTplSize:100,nameSize:27,nameColor:""},
  sysBrand:{name:"点食成金",sub:"收银点餐系统",
   maint:"维护电话 18641257928 / 微信 18641257928",
   hqPhone:"18641257928",hqWechat:"18641257928",hqQr:HQ_QR_DEFAULT},
  customLabels:{modules:{},buttons:{}},
  store:{name:"",logo:"",mode:"中餐"},
  miniOrder:{enabled:true,name:"",payFirst:false,autoOpen:true,
   allowAdd:true,allowCall:true},
  miniDecor:{theme:"kfc",templateId:"",homeStyle:"hero",
   orderStyle:"bigimg",layout:"grid",showMember:true,showPromo:true,
   hideEmptyCats:true,hiddenCats:[],tags:"招牌,热卖,新品",
   notice:"",bannerTitle:"",bannerSub:"",colors:{},bgImg:""},
  topLayout:{order:[],sizes:{}}}}
function baFlatten(o,prefix,out){
 out=out||{};prefix=prefix||"";
 if(o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length){
  Object.keys(o).forEach(function(k){
   baFlatten(o[k],prefix?prefix+"."+k:k,out)});
  return out}
 out[prefix]=o;return out}
function baCustomPaths(params,defaults){
 var pf=baFlatten(params),df=baFlatten(defaults),out=[];
 Object.keys(pf).forEach(function(k){
  if(/20261219|Restored|islandOff|beigeBlocks|paidGreen|todayGold/.test(k))return;
  if((k in df||k.indexOf("customLabels.")===0)
   &&baStable(pf[k])!==baStable(df[k]))out.push(k)});
 return out}
function brandArchiveEnsure(){
 if(!Array.isArray(S.brandArchives))S.brandArchives=[];
 return S.brandArchives}
function brandArchiveCreate(note){
 var list=brandArchiveEnsure(),params=brandParamsCollect(),
  defaults=brandParamDefaults();
 var acc=(S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]||{};
 var now=new Date(),p2=function(n){return (n<10?"0":"")+n};
 var arch={id:uid("ba"),schema:1,
  brandName:(S.brand&&S.brand.name)||(S.store&&S.store.name)||"",
  storeName:(S.store&&S.store.name)||"",
  merchantId:String(acc.merchantId||""),storeId:S.currentStoreId||"",
  appVersion:APP_VERSION,
  createdAt:now.getFullYear()+"-"+p2(now.getMonth()+1)+"-"+p2(now.getDate())
   +" "+p2(now.getHours())+":"+p2(now.getMinutes()),
  note:String(note||"").slice(0,60),
  customCount:baCustomPaths(params,defaults).length,
  hash:baHash(baStable(params)),params:params,defaults:defaults};
 list.unshift(arch); /* 归档不限份数（罗夏 2026-12-19） */
 save();return arch}
function brandArchiveById(id){
 return brandArchiveEnsure().filter(function(a){return a.id===id})[0]||null}
function brandArchiveApply(id){
 var a=brandArchiveById(id);if(!a||!a.params)return false;
 var p=baClone(a.params);
 if(p.theme)S.theme=p.theme;
 if(p.brand)S.brand=p.brand;
 if(p.sysBrand)S.sysBrand=p.sysBrand;
 if(p.customLabels)S.customLabels=p.customLabels;
 if(p.store){if(p.store.name)syncBrandStoreName(p.store.name);
  S.store.logo=p.store.logo||"";if(p.store.mode){S.store.mode=p.store.mode;S.store.modeChosen=true}
  if(p.store.tableQr)S.store.tableQr=p.store.tableQr;
  if(p.store.lottery)S.store.lottery=p.store.lottery}
 if(p.miniOrder)S.miniOrder=p.miniOrder;
 if(p.miniDecor)S.miniDecor=p.miniDecor;
 if(p.topLayout)S.topLayout=p.topLayout;
 applyTheme();applyBrand();save();render();return true}
function baShow(v){
 if(v===undefined)return"（无）";
 var s=typeof v==="string"?v:baStable(v);
 return s.length>42?s.slice(0,42)+"…":s}
function brandArchiveConflicts(arch){
 if(!arch||!arch.params)return[];
 var out=[],cur=brandParamsCollect(),defs=brandParamDefaults();
 if(arch.hash&&arch.hash!==baHash(baStable(arch.params)))
  out.push({path:"档案本身",kind:"档案已被改动",severity:"high",
   archived:arch.hash,current:baHash(baStable(arch.params))});
 var af=baFlatten(arch.params),cf=baFlatten(cur),
  df=baFlatten(defs),odf=baFlatten(arch.defaults||{});
 var custom=baCustomPaths(arch.params,arch.defaults||defs);
 var customSet={};custom.forEach(function(k){customSet[k]=1});
 Object.keys(af).forEach(function(k){
  if(/20261219|Restored|islandOff|beigeBlocks|paidGreen|todayGold/.test(k))return;
  var av=af[k];
  if(!(k in cf)){
   if(customSet[k])out.push({path:k,kind:"参数已被新版删掉或改名",
    severity:"high",archived:av,current:undefined});
   return}
  var cv=cf[k];
  if(typeof av!==typeof cv&&av!=null&&cv!=null){
   out.push({path:k,kind:"参数类型变了",severity:"high",
    archived:av,current:cv});return}
  if(customSet[k]&&baStable(cv)!==baStable(av)
   &&baStable(cv)===baStable(df[k]))
   out.push({path:k,kind:"定制值被新版默认覆盖",severity:"mid",
    archived:av,current:cv})});
 Object.keys(df).forEach(function(k){
  if(!(k in af)&&!(k in odf))
   out.push({path:k,kind:"新版新增参数",severity:"low",
    archived:undefined,current:df[k]})});
 return out}
function brandArchiveUpgradeCheck(force){
 var list=brandArchiveEnsure();
 if(!S.brandArchiveMeta)S.brandArchiveMeta={};
 var meta=S.brandArchiveMeta;
 if(!force&&meta.lastVersion===APP_VERSION)return meta.report||null;
 var acc=(S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]||{};
 var mine=list.filter(function(a){
  return !a.merchantId||a.merchantId===String(acc.merchantId||"")});
 var target=mine[0]||list[0]||null;
 var conflicts=target?brandArchiveConflicts(target):[];
 var report={version:APP_VERSION,archiveId:target?target.id:"",
  brandName:target?target.brandName:"",checkedAt:Date.now(),
  high:conflicts.filter(function(c){return c.severity==="high"}).length,
  mid:conflicts.filter(function(c){return c.severity==="mid"}).length,
  low:conflicts.filter(function(c){return c.severity==="low"}).length,
  conflicts:conflicts.slice(0,60)};
 meta.lastVersion=APP_VERSION;meta.report=report;save();
 if(target&&(report.high||report.mid))
  setTimeout(function(){try{toast("升级冲突检测："+report.brandName
   +" 有 "+(report.high+report.mid)+" 处定制参数受影响，"
   +"到自定义系统→定制品牌参数归档查看")}catch(e){}},800);
 return report}
function brandArchiveHtml(){
 var list=brandArchiveEnsure();
 var rep=(S.brandArchiveMeta&&S.brandArchiveMeta.report)||null;
 var h='<div class="card" id="brandArchiveCard"><h3>定制品牌参数归档</h3>'
  +'<div class="row"><input id="ba-note" placeholder="归档备注，如 客户品牌名" '
  +'style="flex:1;min-width:180px" aria-label="归档备注">'
  +'<button class="btn pri" data-act="brand-archive-save">保存当前为归档</button>'
  +'<button class="btn" data-act="brand-archive-check">升级冲突检测</button>'
  +'<label class="btn">导入归档<input type="file" id="ba-import" '
  +'accept=".json,application/json" style="display:none" aria-label="导入归档"></label></div>';
 if(!list.length)h+='<div class="muted" style="margin-top:12px">暂无归档</div>';
 else h+='<div style="margin-top:12px">'+list.map(function(a){
   return '<div class="row" style="justify-content:space-between;'
    +'border-top:1px solid var(--border);padding:10px 0">'
    +'<div><b>'+esc(a.brandName||a.storeName||"未命名品牌")+'</b>'
    +(a.merchantId?' <span class="muted">商户号 '+esc(a.merchantId)+'</span>':"")
    +'<div class="muted">'+esc(a.appVersion||"")+' · '+esc(a.createdAt||"")
    +' · 自定义 '+(a.customCount||0)+' 项 · 校验 '+esc(a.hash||"")
    +(a.note?' · '+esc(a.note):"")+'</div></div>'
    +'<div class="row"><button class="btn" data-act="brand-archive-apply" data-v="'
    +a.id+'">应用</button>'
    +'<button class="btn" data-act="brand-archive-export" data-v="'+a.id+'">导出</button>'
    +'<button class="btn" data-act="brand-archive-del" data-v="'+a.id+'">删除</button>'
    +'</div></div>'}).join("")+'</div>';
 if(rep){
  h+='<h3 style="margin-top:18px">升级冲突检测 · '+esc(rep.version||"")
   +(rep.brandName?' · '+esc(rep.brandName):"")+'</h3>'
   +'<div class="row"><span class="badge '+(rep.high?"b-busy":"b-free")+'">严重 '
   +rep.high+'</span><span class="badge">覆盖 '+rep.mid+'</span>'
   +'<span class="badge b-free">新增参数 '+rep.low+'</span></div>';
  if(rep.conflicts&&rep.conflicts.length)
   h+='<div style="margin-top:10px">'+rep.conflicts.slice(0,30).map(function(c){
     return '<div class="row" style="justify-content:space-between;'
      +'border-top:1px solid var(--border);padding:8px 0">'
      +'<div><b>'+esc(c.path)+'</b> <span class="muted">'+esc(c.kind)+'</span></div>'
      +'<div class="muted">'+esc(baShow(c.archived))+' → '
      +esc(baShow(c.current))+'</div></div>'}).join("")+'</div>';
  else h+='<div class="muted" style="margin-top:10px">无冲突</div>'}
 return h+'</div>'}
setTimeout(function(){try{brandArchiveUpgradeCheck(false)}catch(e){}},1600);

