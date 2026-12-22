function nopSingle(){
 var root=document.getElementById("view");if(!root)return;
 if(NOP_SKIP_VIEWS[view])return;
 /* cols 包装：里面多张 fold 卡只显选中一张，包装跟随显隐（修空页） */
 $$("#view .cols").forEach(function(cols){
  var cards=Array.prototype.filter.call(cols.children,function(c){
   return c.classList&&c.classList.contains("card")});
  if(cards.length<2)return;
  var vis=cards.filter(function(c){return c.style.display!=="none"});
  if(vis.length>1){
   var keep=vis.filter(function(c){return c.classList.contains("fold-card")})[0]||vis[0];
   /* 同页并排卡（boss/报表小卡）不拆：只有 fold 卡才单显 */
   if(cards.every(function(c){return c.classList.contains("fold-card")})){
    cards.forEach(function(c){c.style.display=c===keep?"":"none"})}}});
 var rail=root.querySelector(":scope > .fold-rail,:scope > .cat-rail,"
  +":scope > .res-menu-tabs,.mod-layout > .cat-rail,.miniapp-rail");
 var mainWrap=root.querySelector(":scope > .mod-layout,:scope > .miniapp-layout,"
  +":scope > .biz-layout,:scope > .finance-full");
 /* 收集顶层页面块 */
 var blocks=[];
 Array.prototype.forEach.call(root.children,function(el){
  if(el===rail)return;
  if(el.classList.contains("fold-rail")||el.classList.contains("cat-rail")
   ||el.classList.contains("res-menu-tabs")||el.classList.contains("nop-rail"))return;
  if(el.classList.contains("open-tabs")||el.id==="nopCustomTop")return;
  blocks.push(el)});
 /* 嵌套漏面板先登记（finance-full 内等），再判单块 */
 root.querySelectorAll('[id^="gapPanel-"],[id^="gap2Panel-"],[id^="gap3Panel-"],[id^="opsPanel-"]')
  .forEach(function(el){
   if(blocks.indexOf(el)>=0)return;
   if(el.closest(".mod-main,.fold-card,#customInSystem,[id^='repSec-']"))return;
   root.appendChild(el);blocks.push(el)});
 if(blocks.length<2){
  var cis=document.getElementById("customInSystem");
  if(cis&&view==="system"){
   var sel=(window._foldCatSel||{}).system;
   cis.style.display=sel==="自定义系统"?"":"none"}
  return}
 /* 分组：hero/kpi/工具行/sec-title/tile-bar/tabs/cx-tabs 归「总览」组；
    cx-wrap/cx-panel 与其 tabs 同组；其余每块一页 */
 var groups=[];var byKey={};
 function group(key,title,els){
  if(!byKey[key]){byKey[key]={key:key,title:title,els:[]};groups.push(byKey[key])}
  else if(byKey[key].title==="主页"&&title&&title!=="主页")byKey[key].title=title;
  els.forEach(function(e){byKey[key].els.push(e)});return byKey[key]}
 blocks.forEach(function(el,i){
  var cl=el.classList;
  if(view==="reserve"&&(cl.contains("hero")||cl.contains("res-sec"))){
   group("__main","主页",[el]);return}
  if(view==="boss"&&(cl.contains("hero")||cl.contains("blurred"))){
   group("__main","主页",[el]);return}
  if(view==="delivery"&&cl.contains("hero")){group("__main","主页",[el]);return}
  if(cl.contains("hero")||cl.contains("recharge-hero")||cl.contains("kpi")
   ||cl.contains("sec-title")||cl.contains("tile-bar")
   ||(cl.contains("row")&&el.querySelector("button"))
   ||cl.contains("cx-tabs")||cl.contains("cx-kpis")
   ||cl.contains("rep-hero-compact")){
   if(view==="stock"&&cl.contains("hero")){
    group("__overview","总览",[el]);return}
   if(view==="chat"||view==="security"){
    group("__main",view==="chat"?"消息":"安全防护",[el]);return}
   if(view==="reports"){group("__main","报表",[el]);return}
   if(view==="reserve"&&cl.contains("hero")){
    group("__overview","总览",[el]);return}
   /* 只有标题的 hero/sec-title/标题行不是总览页：并入主页，
      否则点「总览」只剩标题且含左栏的主区被藏（人员/客服/设备空白） */
   var _ovReal=cl.contains("kpi")||cl.contains("cx-kpis")
    ||cl.contains("cx-tabs")||cl.contains("tile-bar")
    ||cl.contains("rep-hero-compact")
    ||!!el.querySelector(".hero-stats,.kpi")
    ||(cl.contains("hero")&&railFull(el.textContent).length>24);
   if(!_ovReal){group("__main","主页",[el]);return}
   group("__overview","总览",[el]);return}
  if(el===mainWrap||cl.contains("mod-layout")||cl.contains("biz-layout")
   ||cl.contains("finance-full")||cl.contains("cx-wrap")
   ||cl.contains("cx-panel")||cl.contains("module-grid")){
   group("__main",nopTitleOf(el)==="页面"?"主页":nopTitleOf(el),[el]);return}
  if(el.id==="customInSystem"){
   group("__custom","自定义系统",[el]);return}
  if(cl.contains("card")&&cl.contains("fold-card")){
   group("__main","主页",[el]);return}
  if(el.id&&el.id.indexOf("repSec-")===0){
   group(view==="reports"?"__main":el.id,"报表",[el]);return}
  if(cl.contains("cols")){
   group("__main","主页",[el]);return}
  if(view==="bills"&&!(el.id&&/^(gap|ops)/.test(el.id))){
   group("__main","账单列表",[el]);return}
  if(view==="chat"&&/^未连接/.test(railFull(el.textContent))){
   group("__main","消息",[el]);return}
  group(nopBlockKey(el,i),nopTitleOf(el),[el])});
 /* 同名组去重合并（客服两个「总览」等）：同标题只留一组 */
 (function(){var seenT={},merged=[];
  groups.forEach(function(g){
   var t=railShort(g.title);
   if(g.key!=="__main"&&seenT[t]){
    seenT[t].els=seenT[t].els.concat(g.els);
    delete byKey[g.key];return}
   if(!seenT[t])seenT[t]=g;merged.push(g)});
  groups=merged})();
 if(groups.length<2)return;
 /* 当前选择：_nopSel[view]；默认 __main（内容页），无 main 则第一组 */
 if(!window._nopSel)window._nopSel={};
 var sel=window._nopSel[view];
 if(!sel||!byKey[sel])sel=byKey.__main?"__main":groups[0].key;
 /* fold/cat 切换后回到 main 页（除非刚点了 nop 子项） */
 if(window._nopKeep!==view){sel=byKey.__main?"__main":groups[0].key;
  window._nopSel[view]=sel}
 var _fcat=(window._foldCatSel||{})[view];
 if(view==="system"&&_fcat==="自定义系统"&&byKey.__custom)sel="__custom";
 else if(_fcat==="报表"){
  var _rep=groups.filter(function(g){return g.key.indexOf("repSec-")===0})[0];
  if(_rep)sel=_rep.key}
 if(sel==="__main"&&byKey.__main
  &&window._nopExplicit!==view+"|__main"){
  var _mainVis=byKey.__main.els.some(function(el){
   if(el.style.display==="none")return false;
   var cards=el.querySelectorAll?el.querySelectorAll(".card"):[];
   if(cards.length)return Array.prototype.some.call(cards,function(c){
    return c.style.display!=="none"&&c.offsetParent!==null});
   return el.offsetParent!==null&&el.getBoundingClientRect().height>0});
  if(!_mainVis){
   var _extra=groups.filter(function(g){return g.key!=="__main"})[0];
   if(_extra)sel=_extra.key}}
 window._nopSel[view]=sel;
 groups.forEach(function(g){
  g.els.forEach(function(el){
   if(g.key===sel){
    if(el.id==="customInSystem"){
     var csel=(window._foldCatSel||{}).system;
     el.style.display=csel==="自定义系统"?"":"none";
     if(csel!=="自定义系统"&&sel==="__custom"){
      /* 点了自定义子项但分类不对：切分类 */
      if(!window._foldCatSel)window._foldCatSel={};
      window._foldCatSel.system="自定义系统";el.style.display=""}
    }else if(el.style.display==="none"&&el.classList.contains("fold-card")){
     /* fold 卡显隐归 fold 机制，不强显 */
    }else if(el.id==="memberRecharge"){
     /* 会员储值卡显隐归会员 fold 逻辑（只跟储值页），不强显置顶 */
    }else if(view==="reserve"&&el.classList.contains("res-sec")
     &&el.id!==(window._resSel==="resFront"?"resMap":(window._resSel||"resMap"))
     ){
     el.style.display="none";/* 页面隔离：预订只显所点子页 */
    }else el.style.removeProperty("display");
   }else if(rail&&el.contains&&el.contains(rail)){
     /* 左栏在主区包装里：切到别的单独页也不能让左栏消失 */
     el.style.removeProperty("display");
     var _mm=el.querySelector(":scope > .mod-main");
     if(_mm)_mm.style.display="none";
    }else el.style.display="none"})});
  if(sel==="__main"&&byKey.__main)byKey.__main.els.forEach(function(el){
   var _mm2=el.querySelector&&el.querySelector(":scope > .mod-main");
   if(_mm2&&_mm2.style.display==="none")_mm2.style.removeProperty("display")});
 /* 左栏登记：有 rail 就把非 main 组补成子项；无 rail 建 nop-rail */
 var extra=groups.filter(function(g){return g.key!=="__main"});
 if(!extra.length)return;
 if(rail){
  /* 总览是页首 hero/KPI，登记到左栏最上面，不能追加到末尾落进最后一类（如异常日志） */
  var _ov=extra.filter(function(g){return g.key==="__overview"});
  var _rest=extra.filter(function(g){return g.key!=="__overview"});
  var _btn=function(g){return '<button class="cat-sub'+(sel===g.key?" on":"")
    +'" data-nop-page="'+esc(g.key)+'"'+railAttrs(g.title)+">"
    +railLabel(g.title)+"</button>"};
  if(_ov.length){
   var tbox=rail.querySelector('[data-nop-box="top"]');
   if(!tbox){tbox=document.createElement("div");
    tbox.className="cat-subs fold-cat-subs";tbox.setAttribute("data-nop-box","top");
    tbox.style.display="flex"}
   var _firstCat=rail.querySelector(".fold-cat-btn,.cat-btn");
   if(_firstCat)rail.insertBefore(tbox,_firstCat);else rail.insertBefore(tbox,rail.firstChild);
   tbox.innerHTML=_ov.map(_btn).join("")}
  if(_rest.length){
   /* 附加组归类：报表组与左栏报表分类重复的不登记；
      能归到已有分类的进该分类子项，不堆在最后一类下面 */
   var _catNames=Array.prototype.map.call(
    rail.querySelectorAll(".fold-cat-btn,.cat-btn"),function(b){
     return b.getAttribute("data-fold-cat")
      ||(b.getAttribute("data-full")||b.textContent||"").replace(/[▾▸]/g,"").trim()});
   var _MOVE={"购物卡·礼品包":"等级权益","购物卡":"等级权益",
    "储值方案推荐":"日常办理","缴款":"资金往来","账龄·负债":"资金往来",
    "财务凭证导出":"资金往来","成本三条线":"成本分析",
    "推广员裂变":"推广触达","暗号口令":"活动管理","营销方案":"活动管理",
    "巡店":"门店管理","督导整改":"门店管理","选址测算":"门店管理",
    "多商户美食城":"门店管理","AI管家试用":"AI管家","开闭店清单":"经营建议"};
   var _left=[];
   _rest.forEach(function(g){
    var _t=railShort(g.title);
    if(g.key.indexOf("repSec-")===0
     &&_catNames.some(function(n){return n.indexOf("报表")>=0}))return;
    if(_catNames.indexOf(_t)>=0)return;
    var _target=_MOVE[g.title]||_MOVE[_t];
    var _tbox=_target?rail.querySelector(
     '[data-fold-subs="'+_target+'"]'):null;
    if(_tbox){
     var _old=_tbox.querySelector('[data-nop-page="'+g.key+'"]');
     if(_old)_old.remove();
     _tbox.insertAdjacentHTML("beforeend",_btn(g));
    }else _left.push(g)});
   var box=rail.querySelector('[data-nop-box="1"]');
   if(_left.length){
    if(!box){box=document.createElement("div");
     box.className="cat-subs fold-cat-subs";box.setAttribute("data-nop-box","1");
     box.style.display="flex";rail.appendChild(box)}
    box.innerHTML=_left.map(_btn).join("");
   }else if(box)box.innerHTML=""}
 }else{
  var nr=document.createElement("div");nr.className="nop-rail cat-rail";
  nr.innerHTML=groups.map(function(g){
   return '<button class="cat-btn'+(sel===g.key?" on":"")
    +'" data-nop-page="'+esc(g.key)+'"'+railAttrs(g.title)+">"
    +railLabel(g.title)+"</button>"}).join("");
  root.insertBefore(nr,root.firstChild);
  root.classList.add("nop-has-rail");
 }
}
/* 自定义系统：回主界面顶部按键（顶部常驻） */
function nopCustomTop(){
 var root=document.getElementById("view");if(!root)return;
 var inCustom=view==="system"&&(window._foldCatSel||{}).system==="自定义系统";
 var old=document.getElementById("nopCustomTop");
 if(!inCustom){if(old)old.remove();return}
 if(old)return;
 var bar=document.createElement("div");bar.id="nopCustomTop";
 bar.className="nop-custom-top";
 bar.innerHTML='<button class="btn pri big" data-nop-act="custom-home-top">'
  +'回主界面顶部</button>';
 var cis=document.getElementById("customInSystem");
 if(cis&&cis.parentNode)cis.parentNode.insertBefore(bar,cis);
 else root.insertBefore(bar,root.firstChild);
}
/* 库存 post：简易隐藏复杂入口、档位按钮、报表白名单、隐藏页守卫 */
function nopStockPost(){
 if(view!=="stock")return;
 var simple=isSimpleStock();
 var root=document.getElementById("view");if(!root)return;
 /* hero 档位按钮常驻（防简易困死） */
 var hero=root.querySelector(".hero");
 if(hero&&!hero.querySelector("[data-nop-act='stock-mode-go']")){
  var b=document.createElement("button");
  b.className="btn big";b.setAttribute("data-nop-act","stock-mode-go");
  b.textContent="库存档位："+stockMode()+"（点此切换）";
  var row=hero.querySelector(".row")||hero;row.appendChild(b)}
 var _main0=root.querySelector(".mod-main");
 if(_main0&&stockTab!=="set"&&stockTab!=="drink-bind"
  &&!_main0.querySelector("[data-nop-act='stock-mode-go']")){
  var _mb=document.createElement("button");
  _mb.className="btn big";_mb.setAttribute("data-nop-act","stock-mode-go");
  _mb.textContent="库存档位："+stockMode()+"（点此切换）";
  _mb.style.margin="0 0 14px";_main0.insertBefore(_mb,_main0.firstChild)}
 if(simple){
  /* hero 藏成本卡按钮与已设成本卡统计 */
  $$("#view .hero button").forEach(function(x){
   if(railFull(x.textContent)==="成本卡")x.style.display="none"});
  $$("#view .hero-stats > div").forEach(function(x){
   if(/已设成本卡|待到货采购/.test(x.textContent))x.style.display="none"});
  /* 设置页复杂卡隐藏（只露自动扣/必需卡） */
  ["stkCostMgmt","stkAcct","stkPeriod"].forEach(function(id){
   var e=document.getElementById(id);if(e)e.style.display="none"});
  $$("#view button").forEach(function(x){
   if(/导出成本卡/.test(x.textContent))x.style.display="none"});
  /* 简易左栏恰五项：双名插入/总览子项不进左栏 */
  $$("#view .cat-rail [data-card-pick],#view .cat-rail [data-nop-box]").forEach(function(x){
   x.style.display="none"});
  /* 报表左栏白名单 */
  $$("#view .cat-rail .cat-sub").forEach(function(x){
   var full=x.getAttribute("data-full")||railFull(x.textContent);
   var v=x.getAttribute("data-v")||"";
   if(v.indexOf("rep:")===0&&STK_REP_SIMPLE.indexOf(v.slice(4))<0)
    x.style.display="none";
   if(v.indexOf("crep:")===0)x.style.display="none"});
  /* 库存查询顶部基础设置兜底 */
  if(stockTab==="list"&&!root.querySelector("[data-nop-act='stock-set-go']")){
   var main=root.querySelector(".mod-main");
   if(main){var bb=document.createElement("button");
    bb.className="btn pri big";bb.setAttribute("data-nop-act","stock-set-go");
    bb.textContent="基础设置（档位/酒水绑定/自动扣）";
    bb.style.margin="0 0 14px";main.insertBefore(bb,main.firstChild)}}
 }
 /* 酒水绑定页渲染（stockTab=drink-bind 时 mod-main 换成绑定页） */
 if(stockTab==="drink-bind")nopDrinkBindRender();
}
