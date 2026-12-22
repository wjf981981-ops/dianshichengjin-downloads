function __fsc106098(__fsL106083){
if(__fsL106083.el.id==="customInSystem"){
     __fsL106083.csel=((window._foldCatSel||{}).system);
     __fsL106083.el.style.display=__fsL106083.csel==="自定义系统"?"":"none";
     if(__fsL106083.csel!=="自定义系统"&&__fsL106083.__up.__up.sel==="__custom"){
      /* 点了自定义子项但分类不对：切分类 */
      if(!window._foldCatSel)window._foldCatSel={};
      window._foldCatSel.system="自定义系统";__fsL106083.el.style.display=""}
    }else if(__fsL106083.el.style.display==="none"&&__fsL106083.el.classList.contains("fold-card")){
     /* fold 卡显隐归 fold 机制，不强显 */
    }else if(__fsL106083.el.id==="memberRecharge"){
     /* 会员储值卡显隐归会员 fold 逻辑（只跟储值页），不强显置顶 */
    }else if(view==="reserve"&&__fsL106083.el.classList.contains("res-sec")
     &&__fsL106083.el.id!==(window._resSel==="resFront"?"resMap":(window._resSel||"resMap"))
     ){
     __fsL106083.el.style.display="none";/* 页面隔离：预订只显所点子页 */
    }else __fsL106083.el.style.removeProperty("display");
}
function __fsc106100(__fsL106083){
if(__fsL106083.__up.__up.rail&&__fsL106083.el.contains&&__fsL106083.el.contains(__fsL106083.__up.__up.rail)){
     /* 左栏在主区包装里：切到别的单独页也不能让左栏消失 */
     __fsL106083.el.style.removeProperty("display");
     __fsL106083._mm=(__fsL106083.el.querySelector(":scope > .mod-main"));
     if(__fsL106083._mm)__fsL106083._mm.style.display="none";
    }else __fsL106083.el.style.display="none"
}
function __fsc106102(__fsL106083){
if(__fsL106083.__up.g.key===__fsL106083.__up.__up.sel){var __fso106099=__fsc106098(__fsL106083);if(__fso106099&&(__fso106099.__r||__fso106099.__b||__fso106099.__c))return __fso106099;}else{var __fso106101=__fsc106100(__fsL106083);if(__fso106101&&(__fso106101.__r||__fso106101.__b||__fso106101.__c))return __fso106101;}
}
function __fsd106097(Lup,__this,__args,el){var __fsL106083={__up:Lup,__this:__this,__args:__args};__fsL106083.el=el;var __hs=[__fsc106102];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106083);if(__o&&__o.__r)return __o.v}}
function __fsp106096(__fsL106083){return (function (el){return __fsd106097(__fsL106083,this,arguments,el)})}
function __fsc106103(__fsL106083){
void((__fsL106083.g.els).forEach(__fsp106096(__fsL106083)));
}
function __fsd106095(Lup,__this,__args,g){var __fsL106083={__up:Lup,__this:__this,__args:__args};__fsL106083.g=g;var __hs=[__fsc106103];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106083);if(__o&&__o.__r)return __o.v}}
function __fsp106094(__fsL106083){return (function (g){return __fsd106095(__fsL106083,this,arguments,g)})}
function __fsc106104(__fsL106083){
__fsL106083._catNames=(Array.prototype.map.call(
    __fsL106083.rail.querySelectorAll(".fold-cat-btn,.cat-btn"),function(b){
     return b.getAttribute("data-fold-cat")
      ||(b.getAttribute("data-full")||b.textContent||"").replace(/[▾▸]/g,"").trim()}));
__fsL106083._MOVE=({"购物卡·礼品包":"等级权益","购物卡":"等级权益",
    "储值方案推荐":"日常办理","缴款":"资金往来","账龄·负债":"资金往来",
    "财务凭证导出":"资金往来","成本三条线":"成本分析",
    "推广员裂变":"推广触达","暗号口令":"活动管理","营销方案":"活动管理",
    "巡店":"门店管理","督导整改":"门店管理","选址测算":"门店管理",
    "多商户美食城":"门店管理","AI管家试用":"AI管家","开闭店清单":"经营建议"});
__fsL106083._left=([]);
__fsL106083._rest.forEach(function(g){
    var _t=railShort(g.title);
    if(g.key.indexOf("repSec-")===0
     &&__fsL106083._catNames.some(function(n){return n.indexOf("报表")>=0}))return;
    if(__fsL106083._catNames.indexOf(_t)>=0)return;
    var _target=__fsL106083._MOVE[g.title]||__fsL106083._MOVE[_t];
    var _tbox=_target?__fsL106083.rail.querySelector(
     '[data-fold-subs="'+_target+'"]'):null;
    if(_tbox){
     var _old=_tbox.querySelector('[data-nop-page="'+g.key+'"]');
     if(_old)_old.remove();
     _tbox.insertAdjacentHTML("beforeend",__fsL106083._btn(g));
    }else __fsL106083._left.push(g)});
__fsL106083.box=(__fsL106083.rail.querySelector('[data-nop-box="1"]'));
if(__fsL106083._left.length){
    if(!__fsL106083.box){__fsL106083.box=document.createElement("div");
     __fsL106083.box.className="cat-subs fold-cat-subs";__fsL106083.box.setAttribute("data-nop-box","1");
     __fsL106083.box.style.display="flex";__fsL106083.rail.appendChild(__fsL106083.box)}
    __fsL106083.box.innerHTML=__fsL106083._left.map(__fsL106083._btn).join("");
   }else if(__fsL106083.box)__fsL106083.box.innerHTML=""
}
function __fsc106106(__fsL106083){
__fsL106083._ov=(__fsL106083.extra.filter(function(g){return g.key==="__overview"}));
__fsL106083._rest=(__fsL106083.extra.filter(function(g){return g.key!=="__overview"}));
__fsL106083._btn=(function(g){return '<button class="cat-sub'+(__fsL106083.sel===g.key?" on":"")
    +'" data-nop-page="'+esc(g.key)+'"'+railAttrs(g.title)+">"
    +railLabel(g.title)+"</button>"});
if(__fsL106083._ov.length){
   __fsL106083.tbox=(__fsL106083.rail.querySelector('[data-nop-box="top"]'));
   if(!__fsL106083.tbox){__fsL106083.tbox=document.createElement("div");
    __fsL106083.tbox.className="cat-subs fold-cat-subs";__fsL106083.tbox.setAttribute("data-nop-box","top");
    __fsL106083.tbox.style.display="flex"}
   __fsL106083._firstCat=(__fsL106083.rail.querySelector(".fold-cat-btn,.cat-btn"));
   if(__fsL106083._firstCat)__fsL106083.rail.insertBefore(__fsL106083.tbox,__fsL106083._firstCat);else __fsL106083.rail.insertBefore(__fsL106083.tbox,__fsL106083.rail.firstChild);
   __fsL106083.tbox.innerHTML=__fsL106083._ov.map(__fsL106083._btn).join("")}
if(__fsL106083._rest.length){var __fso106105=__fsc106104(__fsL106083);if(__fso106105&&(__fso106105.__r||__fso106105.__b||__fso106105.__c))return __fso106105;}
}
function __fsc106108(__fsL106083){
__fsL106083.nr=(document.createElement("div"));
__fsL106083.nr.className="nop-rail cat-rail";
__fsL106083.nr.innerHTML=__fsL106083.groups.map(function(g){
   return '<button class="cat-btn'+(__fsL106083.sel===g.key?" on":"")
    +'" data-nop-page="'+esc(g.key)+'"'+railAttrs(g.title)+">"
    +railLabel(g.title)+"</button>"}).join("");
__fsL106083.root.insertBefore(__fsL106083.nr,__fsL106083.root.firstChild);
__fsL106083.root.classList.add("nop-has-rail");
}
function __fsc106110(__fsL106083){
__fsL106083.root=(document.getElementById("view"));
if(!__fsL106083.root)return {__r:1,v:undefined};
if(NOP_SKIP_VIEWS[view])return {__r:1,v:undefined};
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
__fsL106083.rail=(__fsL106083.root.querySelector(":scope > .fold-rail,:scope > .cat-rail,"
  +":scope > .res-menu-tabs,.mod-layout > .cat-rail,.miniapp-rail"));
__fsL106083.mainWrap=(__fsL106083.root.querySelector(":scope > .mod-layout,:scope > .miniapp-layout,"
  +":scope > .biz-layout,:scope > .finance-full"));
__fsL106083.blocks=([]);
}
function __fsc106111(__fsL106083){
Array.prototype.forEach.call(__fsL106083.root.children,function(el){
  if(el===__fsL106083.rail)return;
  if(el.classList.contains("fold-rail")||el.classList.contains("cat-rail")
   ||el.classList.contains("res-menu-tabs")||el.classList.contains("nop-rail"))return;
  if(el.classList.contains("open-tabs")||el.id==="nopCustomTop")return;
  __fsL106083.blocks.push(el)});
__fsL106083.root.querySelectorAll('[id^="gapPanel-"],[id^="gap2Panel-"],[id^="gap3Panel-"],[id^="opsPanel-"]')
  .forEach(function(el){
   if(__fsL106083.blocks.indexOf(el)>=0)return;
   if(el.closest(".mod-main,.fold-card,#customInSystem,[id^='repSec-']"))return;
   __fsL106083.root.appendChild(el);__fsL106083.blocks.push(el)});
}
function __fsc106112(__fsL106083){
if(__fsL106083.blocks.length<2){
  __fsL106083.cis=(document.getElementById("customInSystem"));
  if(__fsL106083.cis&&view==="system"){
   __fsL106083.sel=((window._foldCatSel||{}).system);
   __fsL106083.cis.style.display=__fsL106083.sel==="自定义系统"?"":"none"}
  return {__r:1,v:undefined};}
__fsL106083.groups=([]);
__fsL106083.byKey=({});
void((__fsL106083.blocks).forEach(__fsp106085(__fsL106083)));
(function(){var seenT={},merged=[];
  __fsL106083.groups.forEach(function(g){
   var t=railShort(g.title);
   if(g.key!=="__main"&&seenT[t]){
    seenT[t].els=seenT[t].els.concat(g.els);
    delete __fsL106083.byKey[g.key];return}
   if(!seenT[t])seenT[t]=g;merged.push(g)});
  __fsL106083.groups=merged})();
if(__fsL106083.groups.length<2)return {__r:1,v:undefined};
if(!window._nopSel)window._nopSel={};
__fsL106083.sel=(window._nopSel[view]);
if(!__fsL106083.sel||!__fsL106083.byKey[__fsL106083.sel])__fsL106083.sel=__fsL106083.byKey.__main?"__main":__fsL106083.groups[0].key;
if(window._nopKeep!==view){__fsL106083.sel=__fsL106083.byKey.__main?"__main":__fsL106083.groups[0].key;
  window._nopSel[view]=__fsL106083.sel}
}
function __fsc106113(__fsL106083){
__fsL106083._fcat=((window._foldCatSel||{})[view]);
if(view==="system"&&__fsL106083._fcat==="自定义系统"&&__fsL106083.byKey.__custom)__fsL106083.sel="__custom";
 else if(__fsL106083._fcat==="报表"){
  __fsL106083._rep=(__fsL106083.groups.filter(function(g){return g.key.indexOf("repSec-")===0})[0]);
  if(__fsL106083._rep)__fsL106083.sel=__fsL106083._rep.key}
}
function __fsc106114(__fsL106083){
if(__fsL106083.sel==="__main"&&__fsL106083.byKey.__main
  &&window._nopExplicit!==view+"|__main"){
  __fsL106083._mainVis=(__fsL106083.byKey.__main.els.some(function(el){
   if(el.style.display==="none")return false;
   var cards=el.querySelectorAll?el.querySelectorAll(".card"):[];
   if(cards.length)return Array.prototype.some.call(cards,function(c){
    return c.style.display!=="none"&&c.offsetParent!==null});
   return el.offsetParent!==null&&el.getBoundingClientRect().height>0}));
  if(!__fsL106083._mainVis){
   __fsL106083._extra=(__fsL106083.groups.filter(function(g){return g.key!=="__main"})[0]);
   if(__fsL106083._extra)__fsL106083.sel=__fsL106083._extra.key}}
window._nopSel[view]=__fsL106083.sel;
void((__fsL106083.groups).forEach(__fsp106094(__fsL106083)));
}
function __fsc106115(__fsL106083){
if(__fsL106083.sel==="__main"&&__fsL106083.byKey.__main)__fsL106083.byKey.__main.els.forEach(function(el){
   var _mm2=el.querySelector&&el.querySelector(":scope > .mod-main");
   if(_mm2&&_mm2.style.display==="none")_mm2.style.removeProperty("display")});
__fsL106083.extra=(__fsL106083.groups.filter(function(g){return g.key!=="__main"}));
if(!__fsL106083.extra.length)return {__r:1,v:undefined};
}
function __fsc106116(__fsL106083){
if(__fsL106083.rail){var __fso106107=__fsc106106(__fsL106083);if(__fso106107&&(__fso106107.__r||__fso106107.__b||__fso106107.__c))return __fso106107;}else{var __fso106109=__fsc106108(__fsL106083);if(__fso106109&&(__fso106109.__r||__fso106109.__b||__fso106109.__c))return __fso106109;}
}
function nopSingle(){var __fsL106083={__this:this,__args:arguments};var __hs=[__fsc106084,__fsc106110,__fsc106111,__fsc106112,__fsc106113,__fsc106114,__fsc106115,__fsc106116];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106083);if(__o&&__o.__r)return __o.v}}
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
function __fsc106122(__fsL106121){
$$("#view .hero button").forEach(function(x){
   if(railFull(x.textContent)==="成本卡")x.style.display="none"});
$$("#view .hero-stats > div").forEach(function(x){
   if(/已设成本卡|待到货采购/.test(x.textContent))x.style.display="none"});
["stkCostMgmt","stkAcct","stkPeriod"].forEach(function(id){
   var e=document.getElementById(id);if(e)e.style.display="none"});
$$("#view button").forEach(function(x){
   if(/导出成本卡/.test(x.textContent))x.style.display="none"});
$$("#view .cat-rail [data-card-pick],#view .cat-rail [data-nop-box]").forEach(function(x){
   x.style.display="none"});
$$("#view .cat-rail .cat-sub").forEach(function(x){
   var full=x.getAttribute("data-full")||railFull(x.textContent);
   var v=x.getAttribute("data-v")||"";
   if(v.indexOf("rep:")===0&&STK_REP_SIMPLE.indexOf(v.slice(4))<0)
    x.style.display="none";
   if(v.indexOf("crep:")===0)x.style.display="none"});
if(stockTab==="list"&&!__fsL106121.root.querySelector("[data-nop-act='stock-set-go']")){
   __fsL106121.main=(__fsL106121.root.querySelector(".mod-main"));
   if(__fsL106121.main){__fsL106121.bb=(document.createElement("button"));
    __fsL106121.bb.className="btn pri big";__fsL106121.bb.setAttribute("data-nop-act","stock-set-go");
    __fsL106121.bb.textContent="基础设置（档位/酒水绑定/自动扣）";
    __fsL106121.bb.style.margin="0 0 14px";__fsL106121.main.insertBefore(__fsL106121.bb,__fsL106121.main.firstChild)}}
}
function __fsc106124(__fsL106121){
if(view!=="stock")return {__r:1,v:undefined};
__fsL106121.simple=(isSimpleStock());
__fsL106121.root=(document.getElementById("view"));
if(!__fsL106121.root)return {__r:1,v:undefined};
__fsL106121.hero=(__fsL106121.root.querySelector(".hero"));
if(__fsL106121.hero&&!__fsL106121.hero.querySelector("[data-nop-act='stock-mode-go']")){
  __fsL106121.b=(document.createElement("button"));
  __fsL106121.b.className="btn big";__fsL106121.b.setAttribute("data-nop-act","stock-mode-go");
  __fsL106121.b.textContent="库存档位："+stockMode()+"（点此切换）";
  __fsL106121.row=(__fsL106121.hero.querySelector(".row")||__fsL106121.hero);__fsL106121.row.appendChild(__fsL106121.b)}
__fsL106121._main0=(__fsL106121.root.querySelector(".mod-main"));
if(__fsL106121._main0&&stockTab!=="set"&&stockTab!=="drink-bind"
  &&!__fsL106121._main0.querySelector("[data-nop-act='stock-mode-go']")){
  __fsL106121._mb=(document.createElement("button"));
  __fsL106121._mb.className="btn big";__fsL106121._mb.setAttribute("data-nop-act","stock-mode-go");
  __fsL106121._mb.textContent="库存档位："+stockMode()+"（点此切换）";
  __fsL106121._mb.style.margin="0 0 14px";__fsL106121._main0.insertBefore(__fsL106121._mb,__fsL106121._main0.firstChild)}
}
function __fsc106125(__fsL106121){
if(__fsL106121.simple){var __fso106123=__fsc106122(__fsL106121);if(__fso106123&&(__fso106123.__r||__fso106123.__b||__fso106123.__c))return __fso106123;}
if(stockTab==="drink-bind")nopDrinkBindRender();
}
function nopStockPost(){var __fsL106121={__this:this,__args:arguments};var __hs=[__fsc106124,__fsc106125];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106121);if(__o&&__o.__r)return __o.v}}
function nopDrinkBindRender(){
 var main=document.querySelector("#view .mod-main");if(!main)return;
 if(main.querySelector("#drinkBindCard"))return;
 var showAll=!!window._drinkShowAll;
 var q=(window._drinkQ||"").trim();
 var dishes=drinkBindDishes(showAll).filter(function(d){
  return !q||d.name.indexOf(q)>=0});
 var unbound=drinkUnboundCount();
 var cats=[];drinkBindDishes(showAll).forEach(function(d){
  if(cats.indexOf(d.cat)<0)cats.push(d.cat)});
 var invOpts=function(sel){
  return '<option value="">选库存品项…</option>'
   +S.inventory.filter(function(i){return i.enabled!==false}).map(function(i){
    return '<option value="'+i.id+'"'+(i.id===sel?" selected":"")+">"
     +esc(i.name)+"（剩 "+i.qty+esc(i.unit)+"）</option>"}).join("")};
 var rows=dishes.map(function(d){
  var on=dishSimpleDeductOn(d);
  var inv=d.simpleInvId?invById(d.simpleInvId):null;
  var bad=on&&!inv;
  return '<div class="drink-row'+(bad?" drink-bad":"")+(on?"":" drink-off")
   +'" data-dish="'+d.id+'">'
   +'<input type="checkbox" class="drink-check" data-id="'+d.id
   +'" aria-label="勾选 '+esc(d.name)+'">'
   +'<div class="drink-name"><b>'+esc(d.name)+'</b><span class="muted"> '
   +esc(d.cat)+" · "+money(d.price)+"</span>"
   +(d.weighed?'<span class="muted"> 称重菜按份扣</span>':"")+"</div>"
   +'<label class="switch drink-switch"><input type="checkbox" class="drink-on"'
   +' data-id="'+d.id+'"'+(on?" checked":"")+"> 扣</label>"
   +'<select class="drink-inv" data-id="'+d.id+'" aria-label="绑定品项"'
   +(on?"":" disabled")+">"+invOpts(d.simpleInvId||"")+"</select>"
   +'<label class="drink-qty">每份扣 <input type="number" class="drink-qty-in"'
   +' data-id="'+d.id+'" min="0.01" step="0.5" value="'+(d.simpleQty||1)
   +'"'+(on?"":" disabled")+"> "+esc(inv?inv.unit:"瓶/件")+"</label>"
   +'<span class="badge '+(bad?"b-busy":on?"b-free":"b-off")+'">'
   +(bad?(d.simpleInvId?"品项已删":"未绑定"):on?"已绑定":"不扣")+"</span>"
   +'<span class="muted">剩 '+(inv?inv.qty+esc(inv.unit):"—")+"</span></div>"}).join("");
 main.innerHTML='<div class="card" id="drinkBindCard"><h3>酒水绑定</h3>'
  +(S.stockRules.autoDeduct?""
   :'<p class="drink-warn">总开关已关，现在卖出不扣库存（先绑好再开开关）</p>')
  +'<div class="row" style="flex-wrap:wrap;gap:8px">'
  +'<input id="drink-q" placeholder="搜菜名" value="'+esc(q)+'" style="width:200px">'
  +'<button class="btn" data-nop-act="drink-search">搜索</button>'
  +'<label class="switch"><input type="checkbox" id="drink-showall"'
  +(showAll?" checked":"")+"> 显示全部菜品</label>"
  +'<button class="btn pri" data-nop-act="drink-autobind">批量同名自动绑</button>'
  +'<span class="badge '+(unbound?"b-busy":"b-free")+'">未绑定 '+unbound+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-nop-act="stock-set-go">回基础设置</button>'
  +'<button class="btn pri big" data-nop-act="drink-save">保存绑定</button></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px">'
  +'<label class="switch"><input type="checkbox" id="drink-checkall"> 全选（当前列表）</label>'
  +'<button class="btn" data-nop-act="drink-batch-on">批量开扣</button>'
  +'<button class="btn" data-nop-act="drink-batch-off">批量关扣</button>'
  +'<button class="btn" data-nop-act="drink-batch-bind">勾选同名绑定</button>'
  +cats.map(function(c){
   return '<button class="btn" data-nop-act="drink-cat-on" data-v="'+esc(c)+'">'
    +esc(c)+"整批开扣</button>"
    +'<button class="btn" data-nop-act="drink-cat-off" data-v="'+esc(c)+'">'
    +esc(c)+"整批关扣</button>"}).join("")
  +"</div>"
  +(rows||'<p class="muted">没有酒水菜品，勾「显示全部菜品」再绑</p>')
  +"</div>";
}
/* 基础设置自动扣卡（注入设置页顶部） */
function nopAutoCardHtml(){
 ensureStockCfg();
 var r=S.stockRules,simple=isSimpleStock(),unbound=drinkUnboundCount();
 var ccSet=S.dishes.filter(function(d){return costCardOf(d).has}).length;
 var filt=window._deductFilter||"全部";
 var recs=S.stockLedger.filter(function(x){
  if(filt==="扣减")return x.type==="售出扣减"&&!/赠送/.test(x.note||"");
  if(filt==="恢复")return x.type==="退菜回库";
  if(filt==="赠送")return x.type==="售出扣减"&&/赠送/.test(x.note||"");
  return x.type==="售出扣减"||x.type==="退菜回库"}).slice(0,50);
 return '<div class="card" id="stkAutoDeduct"><h3>自动扣库存</h3>'
  +'<div class="cols"><div>'
  +'<label class="f"><span>库存档位</span><select id="nop-stock-mode">'
  +["标准库存","简易库存"].map(function(o){
   return "<option"+(stockMode()===o?" selected":"")+">"+o+"</option>"}).join("")
  +"</select></label>"
  +'<p class="muted">简易：整进整出 · 标准：成本卡扣料</p>'
  +'<label class="switch"><input type="checkbox" id="nop-auto"'
  +(r.autoDeduct?" checked":"")+"> 售出自动扣库存（总开关，关了全不扣）</label>"
  +'<div class="row" style="gap:16px;margin:10px 0"><span>扣减时机</span>'
  +'<label class="switch"><input type="radio" name="nop-deduct-at" value="checkout"'
  +(r.deductAt!=="send"?" checked":"")+"> 结账扣</label>"
  +'<label class="switch"><input type="radio" name="nop-deduct-at" value="send"'
  +(r.deductAt==="send"?" checked":"")+"> 送单扣</label></div>"
  +'<label class="switch"><input type="checkbox" id="nop-neg"'
  +(r.allowNegative?" checked":"")+"> 允许负库存</label>"
  +'<label class="switch"><input type="checkbox" id="nop-soldout"'
  +(r.autoSoldout?" checked":"")+"> 断货自动沽清（补货自动恢复）</label>"
  +'<label class="switch"><input type="checkbox" id="nop-voice"'
  +(r.warnVoice?" checked":"")+"> 低库存语音播报</label>"
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap;gap:8px">'
  +'<button class="btn pri big" data-nop-act="auto-save">保存自动扣设置</button>'
  +'<button class="btn big" data-nop-act="drink-go">酒水绑定'
  +(unbound?"（未绑定 "+unbound+"）":"")+"</button>"
  +(simple?"":'<button class="btn big" data-act="stock-tab" data-v="cost">成本卡绑定（已设 '
   +ccSet+"/"+S.dishes.length+"）</button>")
  +"</div></div>"
  +"<div><b>扣减记录</b>"
  +'<div class="row" style="gap:6px;margin:8px 0;flex-wrap:wrap">'
  +["全部","扣减","恢复","赠送"].map(function(f){
   return '<button class="btn'+(filt===f?" pri":"")
    +'" data-nop-act="deduct-filter" data-v="'+f+'">'+f+"</button>"}).join("")
  +"</div>"
  +(recs.length?recs.map(function(x){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b> "
    +x.qty+esc(x.unit||"")+'<div class="muted">'+esc(x.time)+" · "
    +esc(x.type)+" · "+esc(x.note||"")+"</div></div><b>"
    +money(Math.abs(x.amt||0))+"</b></div>"}).join("")
   :'<p class="muted">暂无扣减记录</p>')
  +"</div></div></div>"}
function __fsc106127(__fsL106126){
try{returnedRestoreScan()}catch(e){}
try{nopStockPost()}catch(e){console.error(e)}
try{if(view==="biz"){
  __fsL106126._sh=(document.getElementById("gapPanel-share"));
  if(__fsL106126._sh)__fsL106126._sh.style.display="none";
  __fsL106126._sb=(document.getElementById("nopBizShareBtn"));
  if(__fsL106126._sb)__fsL106126._sb.remove();
 }}catch(e){}
try{nopSingle()}catch(e){console.error(e)}
try{__fsL106126._vr=(document.getElementById("view"));
  if(__fsL106126._vr&&!__fsL106126._vr.querySelector(":scope > .nop-rail"))
   __fsL106126._vr.classList.remove("nop-has-rail")}catch(e){}
try{nopRailShorten()}catch(e){console.error(e)}
try{nopCustomTop()}catch(e){console.error(e)}
}
function __fsc106128(__fsL106126){
try{
  if(view==="stock"&&stockTab==="set"){
   __fsL106126.main=(document.querySelector("#view .mod-main"));
   if(__fsL106126.main&&!document.getElementById("stkAutoDeduct")){
    __fsL106126.d=(document.createElement("div"));__fsL106126.d.innerHTML=nopAutoCardHtml();
    __fsL106126.main.insertBefore(__fsL106126.d.firstChild,__fsL106126.main.firstChild);
    /* 双名子项补「自动扣库存」由既有机制下次渲染处理；此处确保可见 */
   }
   __fsL106126.ac=(document.getElementById("stkAutoDeduct"));
   if(__fsL106126.ac)__fsL106126.ac.style.display="";
  }}catch(e){console.error(e)}
try{railAnchorRefix()}catch(e){}
}
function nopPost(){var __fsL106126={__this:this,__args:arguments};var __hs=[__fsc106127,__fsc106128];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106126);if(__o&&__o.__r)return __o.v}}
