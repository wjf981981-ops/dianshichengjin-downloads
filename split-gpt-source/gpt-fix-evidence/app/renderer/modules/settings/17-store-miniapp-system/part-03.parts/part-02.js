function __fsc105365(__fsL105362){
if(__fsL105362.id==="dp-fontScale"||__fsL105362.id==="dp-fontScale-n")__fsL105362.c.fontScale=Math.min(140,Math.max(0,Math.round(+__fsL105362.v||0)));
decorParamSync(__fsL105362.c);
miniPhoneRefresh()
}
document.addEventListener("input",function (e){var __fsL105362={__this:this,__args:arguments};__fsL105362.e=e;var __hs=[__fsc105363,__fsc105364,__fsc105365];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105362);if(__o&&__o.__r)return __o.v}},true);
document.addEventListener("change",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(id.indexOf("dp-")!==0)return;
 readMiniDecor();save();miniPhoneRefresh();scheduleMiniAutoPublish();
 toast("组件已改，自动发布中")},true);
var _compResize=null;
document.addEventListener("pointerdown",function(e){
 if(view!=="miniapp")return;
 var h=e.target.closest?e.target.closest("[data-phone-resize]"):null;
 if(!h)return;
 var comp=h.closest("[data-phone-comp]");if(!comp)return;
 e.preventDefault();e.stopPropagation();
 var d=ensureMiniDecor();
 var c=decorFindComp(d,h.getAttribute("data-phone-resize"));if(!c)return;
 window._decorSel=c.id;decorParamSync(c);
 var parent=comp.parentNode,pr=parent.getBoundingClientRect();
 var cs=getComputedStyle(parent);
 var inner=pr.width-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
 _compResize={c:c,el:comp,x:e.clientX,y:e.clientY,
  w:c.w,h:c.h||Math.round(comp.getBoundingClientRect().height),
  inner:Math.max(1,inner)};
 comp.classList.add("sel");
 try{h.setPointerCapture(e.pointerId)}catch(err){}},true);
document.addEventListener("pointermove",function(e){
 if(!_compResize)return;
 var r=_compResize;
 r.c.w=Math.min(100,Math.max(40,Math.round(
  r.w+(e.clientX-r.x)/r.inner*100)));
 r.c.h=Math.min(600,Math.max(40,Math.round(r.h+(e.clientY-r.y))));
 r.el.style.width=r.c.w+"%";
 r.el.style.minHeight=r.c.h+"px";
 decorParamSync(r.c)},true);
document.addEventListener("pointerup",function(e){
 if(!_compResize)return;
 _compResize=null;readMiniDecor();save();miniPhoneRefresh();scheduleMiniAutoPublish();
 toast("组件大小已改，自动发布中")},true);
function __fsc105367(__fsL105366){
if(view==="miniapp"){
  __fsL105366.pgRow=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-decor-page],[data-decor-page-home]"):null);
  if(__fsL105366.pgRow&&!__fsL105366.e.target.closest("[data-act]")){
   __fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
   window._decorPageId=__fsL105366.pgRow.hasAttribute("data-decor-page-home")
    ?null:__fsL105366.pgRow.getAttribute("data-decor-page");
   window._decorSel=null;window._miniLiveComps=null;
   window._miniPhonePage=window._decorPageId?"custom":"home";
   readMiniDecor();render();decorStay();return {__r:1,v:undefined};}
  __fsL105366.lk=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-phone-link]"):null);
  if(__fsL105366.lk){__fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
   __fsL105366.v=(__fsL105366.lk.getAttribute("data-phone-link")||"");
   if(__fsL105366.v.indexOf("page:")===0){window._decorPageId=__fsL105366.v.slice(5);
    window._miniPhonePage="custom";render();decorStay()}
   else if(__fsL105366.v==="reserve"||__fsL105366.v==="queue"){window._miniService=__fsL105366.v;
    window._miniPhonePage="service";miniPhoneRefresh()}
   else if(__fsL105366.v){window._miniTurnAnim=true;window._miniPhonePage=(__fsL105366.v==="member"||__fsL105366.v==="login")?"join":__fsL105366.v;miniPhoneRefresh()}
   return {__r:1,v:undefined};}
  __fsL105366.bk=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-phone-back]"):null);
  if(__fsL105366.bk){__fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
   __fsL105366.d=(ensureMiniDecor());__fsL105366.cur=(decorCurPage(__fsL105366.d));
   window._decorPageId=__fsL105366.cur&&__fsL105366.cur.parent?__fsL105366.cur.parent:null;
   window._miniPhonePage=window._decorPageId?"custom":"home";
   render();decorStay();return {__r:1,v:undefined};}}
__fsL105366.fl=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-float-link]"):null);
}
function __fsc105368(__fsL105366){
if(__fsL105366.fl){__fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
   __fsL105366.fv=(__fsL105366.fl.getAttribute("data-float-link")||"lottery");
   if(__fsL105366.fv.indexOf("page:")===0){window._decorPageId=__fsL105366.fv.slice(5);
    window._miniPhonePage="custom";render();decorStay()}
   else if(__fsL105366.fv==="reserve"||__fsL105366.fv==="queue"){window._miniService=__fsL105366.fv;
    window._miniPhonePage="service";miniPhoneRefresh()}
   else{window._miniTurnAnim=true;
    window._miniPhonePage=(__fsL105366.fv==="member"||__fsL105366.fv==="login")?"join"
     :(__fsL105366.fv==="dinein"||__fsL105366.fv==="takeaway"||__fsL105366.fv==="pickup")?"order":__fsL105366.fv;
    miniPhoneRefresh()}
   return {__r:1,v:undefined};}
__fsL105366.pc=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-popup-close]"):null);
if(__fsL105366.pc){__fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
  window._miniPopupHide=true;miniPhoneRefresh();return {__r:1,v:undefined};}
__fsL105366.pl=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-popup-link]"):null);
}
function __fsc105369(__fsL105366){
if(__fsL105366.pl){__fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
  window._miniPopupHide=true;window._miniTurnAnim=true;
  __fsL105366.lv=(__fsL105366.pl.getAttribute("data-popup-link")||"join");
  if(__fsL105366.lv==="reserve"||__fsL105366.lv==="queue"){window._miniService=__fsL105366.lv;
   window._miniPhonePage="service"}
  else window._miniPhonePage=(__fsL105366.lv==="member"||__fsL105366.lv==="login")?"join":__fsL105366.lv;
  miniPhoneRefresh();return {__r:1,v:undefined};}
__fsL105366.dsb=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-mini-decor-sub]"):null);
if(__fsL105366.dsb){__fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
  window._miniDecorSub=__fsL105366.dsb.getAttribute("data-mini-decor-sub");
  decorSubApply();return {__r:1,v:undefined};}
__fsL105366.b=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-mini-cat]"):null);
if(__fsL105366.b){__fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
  __fsL105366._cat=(__fsL105366.b.getAttribute("data-mini-cat"));
  if(__fsL105366._cat==="miniDecorCard"){
   if(miniappSel()==="miniDecorCard"){
    window._miniDecorOpen=window._miniDecorOpen===false?true:false;
    render();return {__r:1,v:undefined};}
   window._miniCatSel=__fsL105366._cat;window._miniDecorOpen=true;
   render();viewTop();return {__r:1,v:undefined};}
  miniappApplyCat(__fsL105366._cat);viewTop();return {__r:1,v:undefined};}
__fsL105366.pg=(__fsL105366.e.target.closest?__fsL105366.e.target.closest("[data-mini-phone-page]"):null);
if(__fsL105366.pg){__fsL105366.e.preventDefault();__fsL105366.e.stopPropagation();
  window._miniTurnAnim=true;
  window._miniPhonePage=__fsL105366.pg.getAttribute("data-mini-phone-page");
  miniPhoneRefresh()}
}
document.addEventListener("click",function (e){var __fsL105366={__this:this,__args:arguments};__fsL105366.e=e;var __hs=[__fsc105367,__fsc105368,__fsc105369];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105366);if(__o&&__o.__r)return __o.v}},true);
function __fsc105371(__fsL105370){
if(view!=="miniapp")return {__r:1,v:undefined};
__fsL105370.id=(__fsL105370.e.target&&__fsL105370.e.target.id||"");
__fsL105370.ck=(__fsL105370.e.target.getAttribute&&__fsL105370.e.target.getAttribute("data-md-color"));
if(__fsL105370.ck){__fsL105370.hx=(document.getElementById("md-color-hex-"+__fsL105370.ck));
  if(__fsL105370.hx)__fsL105370.hx.value=__fsL105370.e.target.value.toUpperCase()}
__fsL105370.hk=(__fsL105370.e.target.getAttribute&&__fsL105370.e.target.getAttribute("data-md-color-hex"));
if(__fsL105370.hk&&decorColorOk(__fsL105370.e.target.value.trim())){
  __fsL105370.cp=(document.getElementById("md-color-"+__fsL105370.hk));
  if(__fsL105370.cp)__fsL105370.cp.value=__fsL105370.e.target.value.trim().toLowerCase()}
}
function __fsc105372(__fsL105370){
if(/^(ms-|mp-)/.test(__fsL105370.id)){
  window._miniPopupHide=false;
  try{__fsL105370._sd=(ensureMiniDecor());__fsL105370._sd.style=decorStyleFromDom(__fsL105370._sd.style)}catch(e){}
  __fsL105370.pair=(__fsL105370.id.endsWith("-n")?__fsL105370.id.slice(0,-2):__fsL105370.id+"-n");
  __fsL105370.pe=(document.getElementById(__fsL105370.pair));
  if(__fsL105370.pe&&__fsL105370.e.target.type==="range"||__fsL105370.pe&&__fsL105370.id.endsWith("-n"))__fsL105370.pe.value=__fsL105370.e.target.value}
if(__fsL105370.id==="md-banner-title")window._miniLiveBanner=__fsL105370.e.target.value.trim();
if(__fsL105370.id==="md-banner-sub")window._miniLiveBannerSub=__fsL105370.e.target.value.trim();
if(__fsL105370.id==="md-page-bgcolor"){__fsL105370._pg=(decorCurPage(ensureMiniDecor()));
  if(__fsL105370._pg)__fsL105370._pg.bg=__fsL105370.e.target.value.toLowerCase()}
if(/^(md-|mo-name|lot-|ms-|mp-)/.test(__fsL105370.id))miniPhoneRefresh()
}
document.addEventListener("input",function (e){var __fsL105370={__this:this,__args:arguments};__fsL105370.e=e;var __hs=[__fsc105371,__fsc105372];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105370);if(__o&&__o.__r)return __o.v}},true);
document.addEventListener("change",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(/^(md-|mo-name|lot-|dp-|ms-|mp-)/.test(id)
  ||e.target.hasAttribute&&e.target.hasAttribute("data-md-cat")){
  miniPhoneRefresh();scheduleMiniAutoPublish()}},true);
document.addEventListener("change",function(e){
 var el=e.target.closest?e.target.closest("[data-mini-feat]"):null;if(!el)return;
 var k=el.getAttribute("data-mini-feat"),on=el.checked;
 var mo=ensureMiniOrder(),d=ensureMiniDecor();
 if(k==="order")mo.enabled=on;
 else if(k==="autoOpen")mo.autoOpen=on;
 else if(k==="payFirst")mo.payFirst=on;
 else if(k==="allowAdd")mo.allowAdd=on;
 else if(k==="allowCall")mo.allowCall=on;
 else if(k==="join"){if(!S.store.tableQr)S.store.tableQr={};S.store.tableQr.memberOn=on}
 else if(k==="lottery")lotteryCfg().enabled=on;
 else if(k==="showMember")d.showMember=on;
 else if(k==="showPromo")d.showPromo=on;
 else return;
 save();render();revealId("miniFeatCard");
 toast("小程序功能已"+(on?"开启":"关闭"))},true);
function __fsc4545(L){
L.h=("");
L.h+='<div class="card" id="storeInfoCard"><h3>店名地址电话</h3><div class="cols">'
  +'<label class="f"><span>店名</span><input id="sys-name" value="'+esc(S.store.name)+'"></label>'
  +'<label class="f"><span>电话</span><input id="sys-phone" value="'+esc(S.store.phone)+'"></label>'
  +'<label class="f"><span>地址</span><input id="sys-addr" value="'+esc(S.store.address)+'"></label>'
  +'</div>'
  +'<div class="row" style="justify-content:flex-end"><button class="btn pri big" data-act="store-save">保存店面信息</button></div></div>';
ensureDayClose();
L.h+='<div class="card" id="dayCloseCard"><h3>日结设置</h3>'
  +'<label class="switch"><input type="checkbox" id="dc-show" '
  +(S.settings.dayCloseShow!==false?"checked":"")
  +'> 显示日结交班入口</label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>日结方式</span><select id="dc-mode">'
  +'<option value="manual"'+(S.settings.dayCloseMode!=="auto"?" selected":"")+'>手动日结</option>'
  +'<option value="auto"'+(S.settings.dayCloseMode==="auto"?" selected":"")+'>自动日结（定时锁定）</option>'
  +'</select></label>'
  +'<label class="f"><span>自动日结时间</span><input id="dc-time" type="time" value="'
  +esc(S.settings.dayCloseTime||"23:30")+'"></label>'
  +'<label class="f"><span>营业日切换时间</span><input id="dc-cutoff" type="time" value="'
  +esc(S.settings.bizDayCutoff||"00:00")+'"></label></div>'
  +'<button class="btn pri big" data-act="dayclose-settings-save">保存日结设置</button>'
  +(dayCloseOf(today())?' <span class="badge b-res">今日已日结锁定 '
    +esc(dayCloseOf(today()).lockedAt)+'</span>':"")
  +'</div>';
if(!Array.isArray(S.comboCats))S.comboCats=["套餐"];
L.h+='<div class="card" id="catCard" style="border:2px solid var(--primary)">'
  +'<div class="row"><h3 style="font-size:20px;margin:0">菜品分类设置（'+S.cats.length+' 个分类）</h3><span class="grow"></span>'
  +(isFastFoodMode()?'<button class="btn pri" data-act="fast-cat-seed">套用快餐分类</button>':"")
  +bulkBtn("cat")+'</div>'
  +S.cats.map(function(c,i){
    var cnt=S.dishes.filter(function(d){return d.cat===c}).length;
    var isCombo=S.comboCats.indexOf(c)>=0;
    return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
     +'<b style="font-size:17px">'+(i+1)+'. '+esc(c)+'</b>'
     +'<span class="muted">'+cnt+' 道菜</span>'
     +(isCombo?'<span class="badge b-free">套餐分类</span>':"")
     +'<input id="cat-name-'+i+'" value="'+esc(c)+'" style="width:130px" aria-label="分类新名称">'
     +'<button class="mini" data-act="cat-rename" data-i="'+i+'">改名</button>'
     +'<button class="mini" data-act="cat-up" data-i="'+i+'"'+(i===0?" disabled":"")+'>↑ 上移</button>'
     +'<button class="mini" data-act="cat-down" data-i="'+i+'"'+(i===S.cats.length-1?" disabled":"")+'>↓ 下移</button>'
     +'<button class="mini'+(isCombo?"":" red")+'" data-act="cat-combo" data-i="'+i+'">'
     +(isCombo?"取消套餐分类":"设为套餐分类")+'</button>'
     +'<button class="mini" data-act="cat-add-dish" data-i="'+i+'">＋ '+(isCombo?"套餐菜品":"菜品")+'</button>'
     +'<span class="grow"></span>'
     +'<button class="mini red" data-act="cat-del" data-i="'+i+'">删除分类</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px"><input id="cat-new" class="grow" placeholder="新分类名，如 时令菜 / 套餐 / 酒水">'
  +'<label class="switch"><input type="checkbox" id="cat-new-combo"> 套餐分类</label>'
  +'<button class="btn pri big" data-act="cat-add">＋ 添加分类</button></div></div>';
L.h+='<div class="card" id="dishCard"><h3>菜品设置（'+S.dishes.length+' 道）</h3>'+missingDishImagesHtml()
  +'<div class="row" style="margin-bottom:10px"><button class="btn pri" data-act="dish-add">＋ 新增菜品</button>'
  +'<button class="btn" data-act="batch-price">批量改价</button>'
  +'<span class="muted">价格/会员价点开直接改</span>'
  +'<button class="btn" data-act="batch-soldout">批量沽清/恢复 <small>Ctrl+Shift+S</small></button>'
  +bulkBtn("dish")
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="dish-export">导出菜品</button>'
  +'<button class="btn" data-act="dish-template">下载导入模板</button>'
  +'<label class="btn teal">导入菜品（Excel/CSV）'
  +'<input type="file" id="dish-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
  +'<table><tr><th>菜名</th><th>分类</th><th>价格</th><th>会员价</th><th>状态</th><th>操作</th></tr>'
  +S.dishes.map(function(d){return "<tr><td>"+esc(d.name)+(d.weighed?' <span class="badge b-res">称重</span>':"")+(d.combo?' <span class="badge b-free">套餐</span>':"")
   +"</td><td>"+esc(d.cat)+"</td>"
   +'<td><span class="dish-price-edit"><input type="number" class="dish-quick-price" data-id="'+esc(d.id)+'" data-kind="price" min="0" step="0.01" inputmode="decimal" value="'+d.price+'" aria-label="'+esc(d.name)+'价格"></span></td>'
   +'<td><span class="dish-price-edit"><input type="number" class="dish-quick-price" data-id="'+esc(d.id)+'" data-kind="member" min="0" step="0.01" inputmode="decimal" value="'+d.member+'" aria-label="'+esc(d.name)+'会员价"></span></td><td>'
   +(d.soldout?'<span class="badge" style="background:#fee4e2;color:#b42318">沽清</span>':"在售")+"</td><td>"
   +'<button class="mini" data-act="dish-up" data-id="'+d.id+'" aria-label="上移菜品">↑ 上移</button>'
   +'<button class="mini" data-act="dish-down" data-id="'+d.id+'" aria-label="下移菜品">↓ 下移</button>'
   +'<button class="mini" data-act="dish-edit" data-id="'+d.id+'">编辑</button>'
   +'<button class="mini" data-act="dish-soldout" data-id="'+d.id+'">'+(d.soldout?"恢复":"沽清")+"</button>"
   +'<button class="mini red" data-act="dish-del" data-id="'+d.id+'">删除</button></td></tr>'}).join("")+"</table></div>";
L.h+=memberPriceHtml();
}
function __fsc4546(L){
if(!isFastFoodMode()){
 L.h+='<div class="cols"><div class="card"><div class="row"><h3 style="margin:0">饭店区域</h3><span class="grow"></span>'+bulkBtn("area")+'</div>'
  +S.areas.map(function(a,i){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="grow"><b>'+esc(a)
    +'</b> <span class="muted">'+S.tables.filter(function(t){return t.area===a}).length+' 桌</span></span>'
    +'<button class="mini" data-act="area-up" data-i="'+i+'" aria-label="上移区域">↑</button>'
    +'<button class="mini" data-act="area-down" data-i="'+i+'" aria-label="下移区域">↓</button>'
    +'<button class="mini red" data-act="area-del" data-a="'+esc(a)+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:10px"><input id="area-new" placeholder="新区域" class="grow">'
  +'<button class="btn pri" data-act="area-add">添加区域</button></div></div>';
 L.h+='<div class="card"><div class="row"><h3 style="margin:0">桌台类型</h3><span class="grow"></span>'+bulkBtn("type")+'</div>'
  +S.types.map(function(t,i){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="font-size:20px">'+t.shape
    +'</span><span class="grow"><b>'+esc(t.name)+'</b> <span class="muted">'+t.seats+"人"+(t.min?" · 低消"+money(t.min):"")+(t.fee?" · 服务费"+money(t.fee):"")+' · '+S.tables.filter(function(x){return x.type===t.name}).length+' 桌</span></span>'
    +'<button class="mini" data-act="type-edit" data-i="'+i+'">编辑</button>'
    +'<button class="mini red" data-act="type-del" data-i="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:10px"><input id="type-new" placeholder="新类型" class="grow">'
  +'<input id="type-seats" type="number" placeholder="人数" style="width:80px">'
  +'<button class="btn pri" data-act="type-add">添加类型</button></div></div></div>';
 L.tbCfg=(tbRuleCfg());
 L.h+='<div class="card" id="tableCard"><h3>桌台设置 · 桌台管理（'+S.tables.length+' 桌）</h3>'
  +'<div class="row" style="margin-bottom:12px"><b>桌台卡进入方式</b>'
  +'<button class="btn'+(tableClickMode()==="single"?" pri":"")+'" data-act="table-click-mode" data-m="single" aria-pressed="'+(tableClickMode()==="single")+'">单击进入</button>'
  +'<button class="btn'+(tableClickMode()==="double"?" pri":"")+'" data-act="table-click-mode" data-m="double" aria-pressed="'+(tableClickMode()==="double")+'">双击进入</button>'
  +'<span class="muted">单击进入：点桌台卡直接进点餐；双击进入：单击只选中（结账/预结单/清台），双击进点餐</span></div>'
  +tableCardSizeHtml()
  +'<div class="row" style="margin-bottom:10px"><b>批量建桌 · 编号规则</b>'
  +'<span class="muted">桌号可避开 4 和 7；单桌桌号在下面列表点「编辑」自定义改。</span>'
  +'<span class="grow"></span>'
  +bulkBtn("table")
  +'<button class="btn" data-act="table-add">＋ 新增桌台（自定义桌号）</button></div>'
  +'<div class="row" style="margin-bottom:6px">'
  +'<label>前缀 <input id="tb-prefix" value="'+esc(L.tbCfg.prefix)+'" placeholder="如 A / 包间，可空" style="width:130px"></label>'
  +'<label>起始号 <input id="tb-start" type="number" min="0" value="'+L.tbCfg.start+'" style="width:90px"></label>'
  +'<label>数量 <input id="tb-count" type="number" min="1" max="100" value="'+L.tbCfg.count+'" style="width:80px"></label>'
  +'<label>位数 <select id="tb-digits">'
  +[[0,"自动（不补零）"],[1,"1 位"],[2,"2 位（01）"],[3,"3 位（001）"],[4,"4 位（0001）"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(L.tbCfg.digits===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label>跳过规则 <select id="tb-skip">'
  +[["none","不跳过"],["4","跳过含4"],["7","跳过含7"],["47","跳过含4和7"],["custom","自定义跳过数字"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(L.tbCfg.skip===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +pickChecks("tb-skip-custom","自定义跳过数字",["0","1","2","3","4","5","6","7","8","9","13","44"],L.tbCfg.custom,true)
  +'<label>区域 <select id="tb-area">'+S.areas.map(function(a){return "<option>"+esc(a)+"</option>"}).join("")+"</select></label>"
  +'<label>类型 <select id="tb-type">'+S.types.map(function(t){return "<option>"+esc(t.name)+"</option>"}).join("")+"</select></label>"
  +'<button class="btn pri big" data-act="table-batch">按预览批量生成桌台</button></div>'
  +'<div class="tb-preview" id="tb-preview">'+tbPreviewHtml(L.tbCfg)+'</div>'
  +'<table><tr><th>桌号</th><th>区域</th><th>类型</th><th>座位</th><th>状态</th><th>操作</th></tr>'
  +S.tables.map(function(t){return "<tr><td>"+shapeOf(t)+" <b>"+esc(t.name)+"</b></td><td>"+esc(t.area)+"</td><td>"
     +esc(t.type)+"</td><td>"+t.seats+'人桌</td><td>'
     +(t.status==="busy"?'<span class="badge b-busy">营业中</span>':t.status==="reserved"?'<span class="badge b-res">已预订</span>':'<span class="badge b-free">空闲</span>')
     +'</td><td><button class="mini" data-act="table-edit" data-id="'+t.id+'">编辑</button>'
     +'<button class="mini red" data-act="table-del" data-id="'+t.id+'">删除</button></td></tr>'}).join("")+"</table>";
 L.h+="</div>"; /* 桌码已移入「小程序」模块，桌台设置只留桌台 */
 L.h+='<div class="card" id="marketCard"><div class="row"><h3 style="margin:0">市别设置</h3><span class="grow"></span>'+bulkBtn("market")+'</div>'
  +'<div id="mk-rows">'+marketList().map(mkRowHtml).join("")+'</div>'
  +'<div class="row" style="margin-bottom:14px"><button class="btn" data-act="market-add">＋ 加一个市别</button>'
  +'<label class="switch"><input type="checkbox" id="mk-market-on"'+(ensurePriceCfg().marketOn?" checked":"")+'> 启用市别价</label>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="market-save">保存市别设置</button></div></div>';}
L.h+='<div class="card" id="tempCard"><h3>临时菜设置</h3>'
  +'<label class="switch"><input type="checkbox" id="set-temp" '+(S.settings.tempDish?"checked":"")+'> 允许点菜界面加临时菜</label>'
  +'<h3 style="margin:16px 0 10px">预设临时菜模板</h3>'
  +'<div id="tp-rows">'
  +(tempPresets().length?tempPresets().map(tpRowHtml).join(""):tpRowHtml(null))
  +'</div>'
  +'<div class="row"><button class="btn" data-act="temp-preset-add">＋ 加一个预设</button>'+bulkBtn("temp")
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="temp-settings-save">保存临时菜设置</button></div></div>';
return {__r:1,v:(L.h)}
}
function vStore(){var L={__this:this,__args:arguments};var __hs=[__fsc4545,__fsc4546];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* ---------- 批量建桌编号规则：起始号/前缀/位数/跳过含4含7/自定义跳过，生成前预览 ---------- */
function tbRuleCfg(){
 var c=(S.settings&&S.settings.tableNumRule)||{};
 return{prefix:c.prefix||"",start:c.start==null?1:c.start,
  count:c.count||10,digits:c.digits||0,skip:c.skip||"47",custom:c.custom||""}}
function tbReadCfg(){
 if(!document.getElementById("tb-prefix"))return tbRuleCfg();
 return{prefix:$("#tb-prefix").value.trim(),
  start:parseInt($("#tb-start").value,10),
  count:parseInt($("#tb-count").value,10),
  digits:parseInt($("#tb-digits").value,10)||0,
  skip:$("#tb-skip").value,custom:$("#tb-skip-custom").value.trim()}}
function tbSkipTokens(cfg){
 if(cfg.skip==="4")return["4"];
 if(cfg.skip==="7")return["7"];
 if(cfg.skip==="47")return["4","7"];
 if(cfg.skip==="custom")
  return cfg.custom.split(/[,，、\s]+/).filter(function(x){return /^\d+$/.test(x)});
 return[]}
function tbGenNames(cfg){
 var out={names:[],skipRule:[],skipExist:[],error:""};
 if(isNaN(cfg.start)||cfg.start<0){out.error="起始号填 0 或更大的整数，如 1 或 101";return out}
 if(isNaN(cfg.count)||cfg.count<1||cfg.count>100){out.error="数量填 1-100";return out}
 var tokens=tbSkipTokens(cfg);
 if(cfg.skip==="custom"&&!tokens.length){out.error="自定义跳过：勾选要跳过的数字";return out}
 var exist={};S.tables.forEach(function(t){exist[t.name]=1});
 var n=cfg.start,guard=cfg.count*100+2000;
 while(out.names.length<cfg.count&&guard-->0){
  var raw=String(n);
  var num=cfg.digits>0?raw.padStart(cfg.digits,"0"):raw;
  var name=cfg.prefix+num;
  if(tokens.some(function(k){return raw.indexOf(k)>=0}))out.skipRule.push(name);
  else if(exist[name])out.skipExist.push(name);
  else out.names.push(name);
  n++}
 if(out.names.length<cfg.count)
  out.error="跳过规则把号码都跳过了，换个起始号或少跳几个数字";
 return out}
function tbPreviewHtml(cfg){
 var g=tbGenNames(cfg);
 if(g.error)return '<b>编号预览</b>　<span style="color:#d95d00">'+esc(g.error)+'</span>';
 function chips(list,cls){
  return list.slice(0,40).map(function(x){
   return '<span class="tb-chip'+(cls?" "+cls:"")+'">'+esc(x)+'</span>'}).join("")
   +(list.length>40?'<span class="muted">…共 '+list.length+' 个</span>':"")}
 var h='<b>编号预览 · 将生成 '+g.names.length+' 桌</b><br>'+chips(g.names,"");
 if(g.skipRule.length)h+='<br><span class="muted">按规则跳过：</span>'+chips(g.skipRule,"skip");
 if(g.skipExist.length)h+='<br><span class="muted">桌号已存在，自动跳过：</span>'+chips(g.skipExist,"skip");
 h+='<br><span class="muted">生成后营业界面、桌码列表同步这些桌号。</span>';
 return h}
function tbPreviewRefresh(){
 var box=document.getElementById("tb-preview");if(!box)return;
 var cfg=tbReadCfg();
 var cu=document.getElementById("tb-skip-custom");
 if(cu){cu.disabled=cfg.skip!=="custom";cu.style.opacity=cu.disabled?".45":""}
 box.innerHTML=tbPreviewHtml(cfg)}
function tableEditModal(t){
 var isNew=!t;
 if(isNew)t={id:"",name:"",area:S.areas[0]||"大厅",
  type:(S.types[0]||{}).name||"四人桌",seats:(S.types[0]||{}).seats||4};
 showModal("<h2>"+(isNew?"新增桌台 · 自定义桌号":"编辑桌台 · "+esc(t.name))+"</h2>"
 +'<label class="f"><span>桌号（自定义，如 888 / VIP1 / 窗边1）</span>'
 +'<input id="te-name" value="'+esc(t.name)+'" placeholder="填桌号"></label>'
 +(isNew?"":'<p class="muted">改桌号后营业界面、预订、桌码列表同步新桌号；已贴的旧桌码贴纸要按新桌号重新打印。</p>')
 +'<div class="cols"><label class="f"><span>区域</span><select id="te-area">'
 +S.areas.map(function(a){return "<option "+(t.area===a?"selected":"")+">"+esc(a)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>类型</span><select id="te-type">'
 +S.types.map(function(x){return "<option "+(t.type===x.name?"selected":"")+">"+esc(x.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>座位数</span><input id="te-seats" type="number" min="1" value="'+t.seats+'"></label></div>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="'+(isNew?"table-create":"table-save")+'" data-id="'+t.id+'">保存</button></div>');
}
