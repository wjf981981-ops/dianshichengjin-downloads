document.addEventListener("dblclick",function(e){
 if(view!=="miniapp")return;
 var pgEl=e.target.closest?e.target.closest("[data-decor-page]"):null;
 if(pgEl&&!e.target.closest("[data-act]")){
  e.preventDefault();e.stopPropagation();
  var d0=ensureMiniDecor(),pg=decorPageById(d0,pgEl.getAttribute("data-decor-page"));
  if(!pg)return;
  var pn=prompt("页面名字",pg.name);
  if(pn==null)return;pn=pn.trim().slice(0,30);
  if(!pn){toast("名字不能为空");return}
  pg.name=pn;readMiniDecor();save();render();decorStay();
  scheduleMiniAutoPublish();toast("页面已改名「"+pn+"」");return}
 var el=e.target.closest?e.target.closest("[data-decor-comp],[data-phone-comp]"):null;
 if(!el)return;
 e.preventDefault();e.stopPropagation();
 var id=el.getAttribute("data-decor-comp")||el.getAttribute("data-phone-comp");
 var d=ensureMiniDecor();
 var c=decorFindComp(d,id);if(!c)return;
 window._decorSel=id;
 var name=prompt("组件名字",c.name);
 if(name==null)return;
 name=name.trim().slice(0,30);
 if(!name){toast("名字不能为空");return}
 c.name=name;readMiniDecor();save();render();decorStay();
 scheduleMiniAutoPublish();
 toast("已改名「"+name+"」，自动发布中")},true);
document.addEventListener("input",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(id.indexOf("dp-")!==0)return;
 var c=decorSelComp();if(!c)return;
 var v=e.target.value;
 if(id==="dp-name")c.name=String(v).slice(0,30);
 if(id==="dp-w"||id==="dp-w-n")c.w=Math.min(100,Math.max(40,Math.round(+v||100)));
 if(id==="dp-h"||id==="dp-h-n")c.h=Math.min(600,Math.max(0,Math.round(+v||0)));
 if(id==="dp-r"||id==="dp-r-n")c.r=Math.min(80,Math.max(0,Math.round(+v||0)));
 if(id==="dp-shape")c.shape=v;
 if(id==="dp-sub")c.sub=String(v).slice(0,120);
 if(id==="dp-text")c.text=String(v).slice(0,500);
 if(id==="dp-link")c.link=String(v).slice(0,80);
 if(id==="dp-opacity"||id==="dp-opacity-n")c.opacity=Math.min(100,Math.max(0,Math.round(+v||0)));
 if(id==="dp-style")c.style=v;
 if(id==="dp-icon")c.icon=String(v).slice(0,2);
 if(id==="dp-fontScale"||id==="dp-fontScale-n")c.fontScale=Math.min(140,Math.max(0,Math.round(+v||0)));
 decorParamSync(c);miniPhoneRefresh()},true);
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
document.addEventListener("click",function(e){
 if(view==="miniapp"){
  var pgRow=e.target.closest?e.target.closest("[data-decor-page],[data-decor-page-home]"):null;
  if(pgRow&&!e.target.closest("[data-act]")){
   e.preventDefault();e.stopPropagation();
   window._decorPageId=pgRow.hasAttribute("data-decor-page-home")
    ?null:pgRow.getAttribute("data-decor-page");
   window._decorSel=null;window._miniLiveComps=null;
   window._miniPhonePage=window._decorPageId?"custom":"home";
   readMiniDecor();render();decorStay();return}
  var lk=e.target.closest?e.target.closest("[data-phone-link]"):null;
  if(lk){e.preventDefault();e.stopPropagation();
   var v=lk.getAttribute("data-phone-link")||"";
   if(v.indexOf("page:")===0){window._decorPageId=v.slice(5);
    window._miniPhonePage="custom";render();decorStay()}
   else if(v==="reserve"||v==="queue"){window._miniService=v;
    window._miniPhonePage="service";miniPhoneRefresh()}
   else if(v){window._miniTurnAnim=true;window._miniPhonePage=(v==="member"||v==="login")?"join":v;miniPhoneRefresh()}
   return}
  var bk=e.target.closest?e.target.closest("[data-phone-back]"):null;
  if(bk){e.preventDefault();e.stopPropagation();
   var d=ensureMiniDecor(),cur=decorCurPage(d);
   window._decorPageId=cur&&cur.parent?cur.parent:null;
   window._miniPhonePage=window._decorPageId?"custom":"home";
   render();decorStay();return}}
  var fl=e.target.closest?e.target.closest("[data-float-link]"):null;
  if(fl){e.preventDefault();e.stopPropagation();
   var fv=fl.getAttribute("data-float-link")||"lottery";
   if(fv.indexOf("page:")===0){window._decorPageId=fv.slice(5);
    window._miniPhonePage="custom";render();decorStay()}
   else if(fv==="reserve"||fv==="queue"){window._miniService=fv;
    window._miniPhonePage="service";miniPhoneRefresh()}
   else{window._miniTurnAnim=true;
    window._miniPhonePage=(fv==="member"||fv==="login")?"join"
     :(fv==="dinein"||fv==="takeaway"||fv==="pickup")?"order":fv;
    miniPhoneRefresh()}
   return}
  var pc=e.target.closest?e.target.closest("[data-popup-close]"):null;
 if(pc){e.preventDefault();e.stopPropagation();
  window._miniPopupHide=true;miniPhoneRefresh();return}
 var pl=e.target.closest?e.target.closest("[data-popup-link]"):null;
 if(pl){e.preventDefault();e.stopPropagation();
  window._miniPopupHide=true;window._miniTurnAnim=true;
  var lv=pl.getAttribute("data-popup-link")||"join";
  if(lv==="reserve"||lv==="queue"){window._miniService=lv;
   window._miniPhonePage="service"}
  else window._miniPhonePage=(lv==="member"||lv==="login")?"join":lv;
  miniPhoneRefresh();return}
 var dsb=e.target.closest?e.target.closest("[data-mini-decor-sub]"):null;
 if(dsb){e.preventDefault();e.stopPropagation();
  window._miniDecorSub=dsb.getAttribute("data-mini-decor-sub");
  decorSubApply();return}
 var b=e.target.closest?e.target.closest("[data-mini-cat]"):null;
 if(b){e.preventDefault();e.stopPropagation();
  var _cat=b.getAttribute("data-mini-cat");
  if(_cat==="miniDecorCard"){
   if(miniappSel()==="miniDecorCard"){
    window._miniDecorOpen=window._miniDecorOpen===false?true:false;
    render();return}
   window._miniCatSel=_cat;window._miniDecorOpen=true;
   render();viewTop();return}
  miniappApplyCat(_cat);viewTop();return}
 var pg=e.target.closest?e.target.closest("[data-mini-phone-page]"):null;
 if(pg){e.preventDefault();e.stopPropagation();
  window._miniTurnAnim=true;
  window._miniPhonePage=pg.getAttribute("data-mini-phone-page");
  miniPhoneRefresh()}},true);
document.addEventListener("input",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 var ck=e.target.getAttribute&&e.target.getAttribute("data-md-color");
 if(ck){var hx=document.getElementById("md-color-hex-"+ck);
  if(hx)hx.value=e.target.value.toUpperCase()}
 var hk=e.target.getAttribute&&e.target.getAttribute("data-md-color-hex");
 if(hk&&decorColorOk(e.target.value.trim())){
  var cp=document.getElementById("md-color-"+hk);
  if(cp)cp.value=e.target.value.trim().toLowerCase()}
 if(/^(ms-|mp-)/.test(id)){
  window._miniPopupHide=false;
  try{var _sd=ensureMiniDecor();_sd.style=decorStyleFromDom(_sd.style)}catch(e){}
  var pair=id.endsWith("-n")?id.slice(0,-2):id+"-n";
  var pe=document.getElementById(pair);
  if(pe&&e.target.type==="range"||pe&&id.endsWith("-n"))pe.value=e.target.value}
 if(id==="md-banner-title")window._miniLiveBanner=e.target.value.trim();
 if(id==="md-banner-sub")window._miniLiveBannerSub=e.target.value.trim();
 if(id==="md-page-bgcolor"){var _pg=decorCurPage(ensureMiniDecor());
  if(_pg)_pg.bg=e.target.value.toLowerCase()}
 if(/^(md-|mo-name|lot-|ms-|mp-)/.test(id))miniPhoneRefresh()},true);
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
function vStore(){
 var h="";
 h+='<div class="card" id="storeInfoCard"><h3>店名地址电话</h3><div class="cols">'
  +'<label class="f"><span>店名</span><input id="sys-name" value="'+esc(S.store.name)+'"></label>'
  +'<label class="f"><span>电话</span><input id="sys-phone" value="'+esc(S.store.phone)+'"></label>'
  +'<label class="f"><span>地址</span><input id="sys-addr" value="'+esc(S.store.address)+'"></label>'
  +'</div>'
  +'<div class="row" style="justify-content:flex-end"><button class="btn pri big" data-act="store-save">保存店面信息</button></div></div>';
 ensureDayClose();
 h+='<div class="card" id="dayCloseCard"><h3>日结设置</h3>'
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
 h+='<div class="card" id="catCard" style="border:2px solid var(--primary)">'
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
 h+='<div class="card" id="dishCard"><h3>菜品设置（'+S.dishes.length+' 道）</h3>'+missingDishImagesHtml()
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
 h+=memberPriceHtml();
 if(!isFastFoodMode()){
 h+='<div class="cols"><div class="card"><div class="row"><h3 style="margin:0">饭店区域</h3><span class="grow"></span>'+bulkBtn("area")+'</div>'
  +S.areas.map(function(a,i){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="grow"><b>'+esc(a)
    +'</b> <span class="muted">'+S.tables.filter(function(t){return t.area===a}).length+' 桌</span></span>'
    +'<button class="mini" data-act="area-up" data-i="'+i+'" aria-label="上移区域">↑</button>'
    +'<button class="mini" data-act="area-down" data-i="'+i+'" aria-label="下移区域">↓</button>'
    +'<button class="mini red" data-act="area-del" data-a="'+esc(a)+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:10px"><input id="area-new" placeholder="新区域" class="grow">'
  +'<button class="btn pri" data-act="area-add">添加区域</button></div></div>';
 h+='<div class="card"><div class="row"><h3 style="margin:0">桌台类型</h3><span class="grow"></span>'+bulkBtn("type")+'</div>'
  +S.types.map(function(t,i){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="font-size:20px">'+t.shape
    +'</span><span class="grow"><b>'+esc(t.name)+'</b> <span class="muted">'+t.seats+"人"+(t.min?" · 低消"+money(t.min):"")+(t.fee?" · 服务费"+money(t.fee):"")+' · '+S.tables.filter(function(x){return x.type===t.name}).length+' 桌</span></span>'
    +'<button class="mini" data-act="type-edit" data-i="'+i+'">编辑</button>'
    +'<button class="mini red" data-act="type-del" data-i="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:10px"><input id="type-new" placeholder="新类型" class="grow">'
  +'<input id="type-seats" type="number" placeholder="人数" style="width:80px">'
  +'<button class="btn pri" data-act="type-add">添加类型</button></div></div></div>';
 var tbCfg=tbRuleCfg();
 h+='<div class="card" id="tableCard"><h3>桌台设置 · 桌台管理（'+S.tables.length+' 桌）</h3>'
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
  +'<label>前缀 <input id="tb-prefix" value="'+esc(tbCfg.prefix)+'" placeholder="如 A / 包间，可空" style="width:130px"></label>'
  +'<label>起始号 <input id="tb-start" type="number" min="0" value="'+tbCfg.start+'" style="width:90px"></label>'
  +'<label>数量 <input id="tb-count" type="number" min="1" max="100" value="'+tbCfg.count+'" style="width:80px"></label>'
  +'<label>位数 <select id="tb-digits">'
  +[[0,"自动（不补零）"],[1,"1 位"],[2,"2 位（01）"],[3,"3 位（001）"],[4,"4 位（0001）"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(tbCfg.digits===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label>跳过规则 <select id="tb-skip">'
  +[["none","不跳过"],["4","跳过含4"],["7","跳过含7"],["47","跳过含4和7"],["custom","自定义跳过数字"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(tbCfg.skip===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +pickChecks("tb-skip-custom","自定义跳过数字",["0","1","2","3","4","5","6","7","8","9","13","44"],tbCfg.custom,true)
  +'<label>区域 <select id="tb-area">'+S.areas.map(function(a){return "<option>"+esc(a)+"</option>"}).join("")+"</select></label>"
  +'<label>类型 <select id="tb-type">'+S.types.map(function(t){return "<option>"+esc(t.name)+"</option>"}).join("")+"</select></label>"
  +'<button class="btn pri big" data-act="table-batch">按预览批量生成桌台</button></div>'
  +'<div class="tb-preview" id="tb-preview">'+tbPreviewHtml(tbCfg)+'</div>'
  +'<table><tr><th>桌号</th><th>区域</th><th>类型</th><th>座位</th><th>状态</th><th>操作</th></tr>'
  +S.tables.map(function(t){return "<tr><td>"+shapeOf(t)+" <b>"+esc(t.name)+"</b></td><td>"+esc(t.area)+"</td><td>"
     +esc(t.type)+"</td><td>"+t.seats+'人桌</td><td>'
     +(t.status==="busy"?'<span class="badge b-busy">营业中</span>':t.status==="reserved"?'<span class="badge b-res">已预订</span>':'<span class="badge b-free">空闲</span>')
     +'</td><td><button class="mini" data-act="table-edit" data-id="'+t.id+'">编辑</button>'
     +'<button class="mini red" data-act="table-del" data-id="'+t.id+'">删除</button></td></tr>'}).join("")+"</table>";
 h+="</div>"; /* 桌码已移入「小程序」模块，桌台设置只留桌台 */
 h+='<div class="card" id="marketCard"><div class="row"><h3 style="margin:0">市别设置</h3><span class="grow"></span>'+bulkBtn("market")+'</div>'
  +'<div id="mk-rows">'+marketList().map(mkRowHtml).join("")+'</div>'
  +'<div class="row" style="margin-bottom:14px"><button class="btn" data-act="market-add">＋ 加一个市别</button>'
  +'<label class="switch"><input type="checkbox" id="mk-market-on"'+(ensurePriceCfg().marketOn?" checked":"")+'> 启用市别价</label>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="market-save">保存市别设置</button></div></div>';}
 h+='<div class="card" id="tempCard"><h3>临时菜设置</h3>'
  +'<label class="switch"><input type="checkbox" id="set-temp" '+(S.settings.tempDish?"checked":"")+'> 允许点菜界面加临时菜</label>'
  +'<h3 style="margin:16px 0 10px">预设临时菜模板</h3>'
  +'<div id="tp-rows">'
  +(tempPresets().length?tempPresets().map(tpRowHtml).join(""):tpRowHtml(null))
  +'</div>'
  +'<div class="row"><button class="btn" data-act="temp-preset-add">＋ 加一个预设</button>'+bulkBtn("temp")
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="temp-settings-save">保存临时菜设置</button></div></div>';
 /* 小程序已独立成模块，不再放店面设置 */
 return h;
}
/* ---------- 批量建桌编号规则：起始号/前缀/位数/跳过含4含7/自定义跳过，生成前预览 ---------- */
