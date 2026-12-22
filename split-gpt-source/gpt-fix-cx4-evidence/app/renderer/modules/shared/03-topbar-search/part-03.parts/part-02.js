function __fsc105714(__fsL105704){
if(__fsL105704.pinT){__fsL105704.e.preventDefault();__fsL105704.e.stopPropagation();
  __fsL105704.btn=(__fsL105704.pinT.closest("button"));__fsL105704.pool=(__fsL105704.btn&&__fsL105704.btn.parentElement);
  if(__fsL105704.btn&&__fsL105704.pool){
   if(__fsL105704.pinT.hasAttribute("data-sort-pin")){
    __fsL105704.pool.insertBefore(__fsL105704.btn,__fsL105704.pool.firstChild);menuSavePool(__fsL105704.pool);render()}
   else{menuHideItem(__fsL105704.pool.getAttribute("data-menu-key")||menuPoolKey(__fsL105704.pool),
     menuItemKey(__fsL105704.btn),(__fsL105704.btn.textContent||"").trim().slice(0,24));render()}}
  return {__r:1,v:undefined};}
__fsL105704.rp=(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("[data-menu-restore]"));
if(__fsL105704.rp){__fsL105704.e.preventDefault();__fsL105704.e.stopPropagation();
  menuShowRestoreList(__fsL105704.rp.getAttribute("data-menu-restore"),
   __fsL105704.e.clientX,__fsL105704.e.clientY);return {__r:1,v:undefined};}
if(Date.now()<_md.suppress
  &&!(__fsL105704.e.target.closest&&__fsL105704.e.target.closest("#menuPinPop"))){
  __fsL105704.e.preventDefault();__fsL105704.e.stopPropagation()}
}
document.addEventListener("click",function (e){var __fsL105704={__this:this,__args:arguments};__fsL105704.e=e;var __hs=[__fsc105709,__fsc105710,__fsc105711,__fsc105712,__fsc105713,__fsc105714];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105704);if(__o&&__o.__r)return __o.v}},true);
/* 首页磁贴/顶部:抖动态里长按不拖松手也弹置顶 */
document.addEventListener("pointerdown",function(e){
 if(!_jig.mode||(e.button!==undefined&&e.button!==0))return;
 if(e.target.closest&&e.target.closest("#jiggleBar,.tile-tools,.jig-resize"))return;
 var hit=jigItemOf(e);if(!hit||hit.mode!==_jig.mode)return;
 var x=e.clientX,y=e.clientY,id=e.pointerId,el=hit.el,mode=hit.mode,t0=Date.now();
 var timer=setTimeout(function(){},0);clearTimeout(timer);
 var up=function(ev){
  if(ev.pointerId!==id)return;
  document.removeEventListener("pointerup",up,true);
  if(Date.now()-t0>=560&&_jig.drag&&!_jig.drag.moved){
   jigEndDrag();_md.suppress=Date.now()+400;
   menuShowPin(el,mode,ev.clientX,ev.clientY)}};
 document.addEventListener("pointerup",up,true)},true);
var _mdObsT=null;
function menuObserve(){
 var root=document.getElementById("view");if(!root||root._mdObs)return;
 root._mdObs=true;
 new MutationObserver(function(){
  clearTimeout(_mdObsT);
  _mdObsT=setTimeout(function(){try{applyMenuPools()}catch(_e){}},60)
 }).observe(root,{childList:true,subtree:true})}

/* 勾选/点选不跳页：按下瞬间锁定当前单独页和滚动位置，
   后面不管哪个处理函数重渲染，都停在这张页原地（自定义勾选对话框也一样） */
(function(){
 function lockPage(e){
  try{
   var t=e.target;if(!t||!t.closest)return;
   if(t.closest(".fold-rail,.cat-rail,.res-menu-tabs"))return;/* 点左栏是换页，不锁旧页 */
   var card=t.closest("#view .card.fold-card");
   if(card&&card._foldKey){
    if(!window._foldSelKey)window._foldSelKey={};
    window._foldSelKey[view]=card._foldKey;
    if(card._foldCat){if(!window._foldCatSel)window._foldCatSel={};
     window._foldCatSel[view]=card._foldCat}}
   window._stayScroll=viewEl()?viewEl().scrollTop:null;
   window._stayView=view;
  }catch(_e){}}
 document.addEventListener("pointerdown",lockPage,true);
 document.addEventListener("change",lockPage,true);
})();

/* 左类别：外框固定、导航顶头排，选中项不在栏内可见区才滚到刚好看见（只滚栏内） */
function __fsc105718(__fsL105715){
__fsL105715.sel=(__fsL105715.rail.querySelector(".cat-sub.on")||__fsL105715.rail.querySelector(".cat-btn.on,button.on"));
if(!__fsL105715.sel)return {__r:1,v:undefined};
__fsL105715.key=(__fsL105715.sel.getAttribute("data-fold-rail")||__fsL105715.sel.textContent);
__fsL105715.storeKey=(view+"|"+__fsL105715.rail.className);
if(!window._railScroll)window._railScroll={};
__fsL105715.saved=(window._railScroll[__fsL105715.storeKey]);
if(!__fsL105715.rail._scrollSaved){__fsL105715.rail._scrollSaved=1;
   __fsL105715.rail.addEventListener("scroll",function(){
    var cur=__fsL105715.rail.querySelector(".cat-sub.on")||__fsL105715.rail.querySelector(".cat-btn.on,button.on");
    window._railScroll[__fsL105715.storeKey]={key:cur?(cur.getAttribute("data-fold-rail")||cur.textContent):__fsL105715.key,
     top:__fsL105715.rail.scrollTop,left:__fsL105715.rail.scrollLeft}})}
try{if(typeof railSpacerApply==="function")railSpacerApply(__fsL105715.rail)}catch(_e){}
if(window._railKeepUntil&&Date.now()<window._railKeepUntil){
   window._railScroll[__fsL105715.storeKey]={key:__fsL105715.key,top:__fsL105715.rail.scrollTop,left:__fsL105715.rail.scrollLeft};
   return {__r:1,v:undefined};}
}
function __fsc105719(__fsL105715){
if(__fsL105715.saved){__fsL105715.rail.scrollTop=__fsL105715.saved.top||0;__fsL105715.rail.scrollLeft=__fsL105715.saved.left||0}
__fsL105715.rr=(__fsL105715.rail.getBoundingClientRect());__fsL105715.sr=(__fsL105715.sel.getBoundingClientRect());
__fsL105715._cz=(__fsL105715.sel.offsetHeight?__fsL105715.sr.height/__fsL105715.sel.offsetHeight:1);
if(!__fsL105715._cz||__fsL105715._cz<0.5||__fsL105715._cz>2)__fsL105715._cz=1;
if(__fsL105715.rail.scrollWidth>__fsL105715.rail.clientWidth+4&&__fsL105715.rail.scrollHeight<=__fsL105715.rail.clientHeight+4){
   if(__fsL105715.sr.left<__fsL105715.rr.left+10)__fsL105715.rail.scrollLeft=Math.max(0,
    __fsL105715.rail.scrollLeft+((__fsL105715.sr.left-__fsL105715.rr.left)-10)/__fsL105715._cz);
   else if(__fsL105715.sr.right>__fsL105715.rr.right-10)__fsL105715.rail.scrollLeft=Math.max(0,
    __fsL105715.rail.scrollLeft+((__fsL105715.sr.right-__fsL105715.rr.right)+10)/__fsL105715._cz);
   window._railScroll[__fsL105715.storeKey]={key:__fsL105715.key,top:__fsL105715.rail.scrollTop,left:__fsL105715.rail.scrollLeft};
   return {__r:1,v:undefined};}
if(__fsL105715.sr.top<__fsL105715.rr.top+10)__fsL105715.rail.scrollTop=Math.max(0,
   __fsL105715.rail.scrollTop+((__fsL105715.sr.top-__fsL105715.rr.top)-10)/__fsL105715._cz);
  else if(__fsL105715.sr.bottom>__fsL105715.rr.bottom-10)__fsL105715.rail.scrollTop=Math.max(0,
   __fsL105715.rail.scrollTop+((__fsL105715.sr.bottom-__fsL105715.rr.bottom)+10)/__fsL105715._cz);
window._railScroll[__fsL105715.storeKey]={key:__fsL105715.key,top:__fsL105715.rail.scrollTop,left:__fsL105715.rail.scrollLeft}
}
function __fsd105717(Lup,__this,__args,rail){var __fsL105715={__up:Lup,__this:__this,__args:__args};__fsL105715.rail=rail;var __hs=[__fsc105718,__fsc105719];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105715);if(__o&&__o.__r)return __o.v}}
function __fsp105716(__fsL105715){return (function (rail){return __fsd105717(__fsL105715,this,arguments,rail)})}
function __fsc105720(__fsL105715){
void(($$(".cat-rail,.fold-rail,.res-menu-tabs")).forEach(__fsp105716(__fsL105715)));
}
function __fsc105724(__fsL105715){
try{var __fso105721=__fsc105720(__fsL105715);if(__fso105721&&(__fso105721.__r||__fso105721.__b||__fso105721.__c))return __fso105721;}catch(__fse105722){__fsL105715.e=__fse105722;var __fso105723=undefined(__fsL105715);if(__fso105723&&(__fso105723.__r||__fso105723.__b||__fso105723.__c))return __fso105723;}
}
function centerRailSel(){var __fsL105715={__this:this,__args:arguments};var __hs=[__fsc105724];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105715);if(__o&&__o.__r)return __o.v}}

/* ---------- 顶部窗口标签（罗夏 2026-12-19） ----------
   打开一个窗口不关、再打开另一个，上面并列显示打开过的窗口，
   点标签切回去（连滚动位置一起），星标置顶，× 关闭。
   窗口粒度：模块 + 模块内单独页（左栏分类/子项、库存单据、集团页、预订页、点菜桌）。 */
var WIN_MOD_NAMES={home:"工作台",biz:"营业",fast:"快餐",reserve:"预订",call:"等位",
 delivery:"外卖",members:"会员",marketing:"营销活动",store:"店面设置",miniapp:"小程序",
 stock:"库存",finance:"财务",reports:"报表",people:"人员",group:"集团管理",
 smart:"智能中心",devices:"设备",printers:"打印",tools:"工具",chat:"通讯中心",
 system:"系统设置",bills:"账单",holds:"挂单",data:"营业数据",boss:"老板AI管家",
 security:"安全防护",monitor:"网络监控",bakery:"烘焙",waiter:"服务员",service:"服务"};
var WIN_RES_NAMES={resMap:"前台迎宾",resNew:"新增预订",resList:"预订列表",resCal:"预订日历",
 resIdle:"闲钟",resConflict:"防撞单",resRemind:"客情提醒",resCust:"客户档案",resMoney:"押金签单",
 resSalesMgr:"销售经理",resSales:"销售管理",resTask:"任务中心",resRisk:"宴会风控",
 resBanquetBook:"宴会预订",resBanquetMenu:"宴会菜单",resBanquetSched:"宴会排期",
 resBanquetFollow:"宴会跟进",resInvite:"邀请触达",resCall:"来电",resSms:"预订短信",
 resReport:"预订报表",resTableCfg:"预订桌台设置",resCfg:"预订设置"};
var WIN_GRP_NAMES={overview:"集团总览",stores:"门店",org:"组织管控",menu:"统一菜单",
 recipe:"集团菜谱",publish:"下发中心",members:"会员互通",marketing:"统一营销",
 stock:"库存采购",supply:"供应链",people:"人员设置",chat:"集团通讯",inspect:"巡检预警",
 settle:"资金结算",account:"集团账号"};
var WIN_DEV_NAMES={printer:"打印机",netmon:"网络监控",scale:"电子秤",drawer:"钱箱",
 scanner:"扫码设备",display:"客显",card:"读卡器",bigscreen:"大屏",caller:"来电显示"};
var _winTabs=[],_winActive="",_winScrollBound=false;
function winStockLabel(v){
 if(v==="report")return (typeof repSubByCat!=="undefined"&&repSubByCat.stock)||"库存报表";
 if(typeof STOCK_CATS!=="undefined")
  for(var i=0;i<STOCK_CATS.length;i++)
   for(var j=0;j<STOCK_CATS[i][1].length;j++)
    if(STOCK_CATS[i][1][j][0]===v)return STOCK_CATS[i][1][j][1];
 return v}
function __fsc105726(__fsL105725){
__fsL105725.label="工作台"
}
function __fsc105728(__fsL105725){
__fsL105725.t=((typeof tableById==="function")?tableById(curTable):null);
__fsL105725.sub="table:"+curTable;
__fsL105725.label="点菜·"+(__fsL105725.t?__fsL105725.t.name:"桌台");
__fsL105725.r.curTable=curTable
}
function __fsc105730(__fsL105725){
__fsL105725.sub="stock:"+stockTab+(stockTab==="report"
   ?":"+((typeof repSubByCat!=="undefined"&&repSubByCat.stock)||"")
     +":"+((window._stkRepSet)||""):"");
__fsL105725.label=winStockLabel(stockTab);
__fsL105725.r.stockTab=stockTab;
__fsL105725.r.stkRep=(typeof repSubByCat!=="undefined")?repSubByCat.stock:"";
__fsL105725.r.stkRepSet=window._stkRepSet||""
}
function __fsc105732(__fsL105725){
__fsL105725.sub="grp:"+grpTab+(grpTab==="report"
   ?":"+((typeof repSubByCat!=="undefined"&&repSubByCat.group)||""):"");
__fsL105725.label=grpTab==="report"
   ?((typeof repSubByCat!=="undefined"&&repSubByCat.group)||"集团报表")
   :(WIN_GRP_NAMES[grpTab]||grpTab);
__fsL105725.r.grpTab=grpTab;
__fsL105725.r.grpRep=(typeof repSubByCat!=="undefined")?repSubByCat.group:""
}
function __fsc105734(__fsL105725){
__fsL105725.sub="res:"+window._resSel;
__fsL105725.label=WIN_RES_NAMES[window._resSel]||"预订";
__fsL105725.r.resSel=window._resSel;
__fsL105725.r.resGroup=window._resGroupOpen||""
}
function __fsc105736(__fsL105725){
__fsL105725.sub="dev:"+deviceTab;
__fsL105725.label=WIN_DEV_NAMES[deviceTab]||__fsL105725.mod;
__fsL105725.r.deviceTab=deviceTab
}
function __fsc105738(__fsL105725){
__fsL105725.cat=((window._foldCatSel||{})[view]||"");
__fsL105725.card=(null);__fsL105725.cards=($$("#view .card.fold-card"));
__fsL105725.keep=((window._foldSelKey||{})[view]);
__fsL105725.card=__fsL105725.cards.filter(function(c){return c._foldKey===__fsL105725.keep
    &&c.style.display!=="none"})[0]
   ||__fsL105725.cards.filter(function(c){return c.style.display!=="none"
    &&c.offsetParent!==null&&c._foldTitle})[0];
}
function __fsc105739(__fsL105725){
if(__fsL105725.card&&__fsL105725.card._foldKey){
   __fsL105725.sub="fold:"+__fsL105725.card._foldKey;
   __fsL105725.label=(__fsL105725.card._foldTitle||__fsL105725.cat||__fsL105725.mod).replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()||__fsL105725.mod;
   if(__fsL105725.label==="设置"||__fsL105725.label==="报表")__fsL105725.label=__fsL105725.mod+__fsL105725.label;
   __fsL105725.r.foldCat=__fsL105725.card._foldCat||__fsL105725.cat;__fsL105725.r.foldKey=__fsL105725.card._foldKey}
  else if(__fsL105725.cat){__fsL105725.sub="cat:"+__fsL105725.cat;__fsL105725.label=(__fsL105725.cat==="设置"||__fsL105725.cat==="报表")?__fsL105725.mod+__fsL105725.cat:__fsL105725.cat;
   __fsL105725.r.foldCat=__fsL105725.cat}
}
function __fsc105741(__fsL105725){
if(view==="devices"&&typeof deviceTab!=="undefined"){var __fso105737=__fsc105736(__fsL105725);if(__fso105737&&(__fso105737.__r||__fso105737.__b||__fso105737.__c))return __fso105737;}else{var __fso105740=__fsc105738(__fsL105725);if(!__fso105740)__fso105740=__fsc105739(__fsL105725);if(__fso105740&&(__fso105740.__r||__fso105740.__b||__fso105740.__c))return __fso105740;}
}
function __fsc105743(__fsL105725){
if(view==="reserve"&&window._resSel){var __fso105735=__fsc105734(__fsL105725);if(__fso105735&&(__fso105735.__r||__fso105735.__b||__fso105735.__c))return __fso105735;}else{var __fso105742=__fsc105741(__fsL105725);if(__fso105742&&(__fso105742.__r||__fso105742.__b||__fso105742.__c))return __fso105742;}
}
function __fsc105745(__fsL105725){
if(view==="group"&&typeof grpTab!=="undefined"){var __fso105733=__fsc105732(__fsL105725);if(__fso105733&&(__fso105733.__r||__fso105733.__b||__fso105733.__c))return __fso105733;}else{var __fso105744=__fsc105743(__fsL105725);if(__fso105744&&(__fso105744.__r||__fso105744.__b||__fso105744.__c))return __fso105744;}
}
function __fsc105747(__fsL105725){
if(view==="stock"&&typeof stockTab!=="undefined"){var __fso105731=__fsc105730(__fsL105725);if(__fso105731&&(__fso105731.__r||__fso105731.__b||__fso105731.__c))return __fso105731;}else{var __fso105746=__fsc105745(__fsL105725);if(__fso105746&&(__fso105746.__r||__fso105746.__b||__fso105746.__c))return __fso105746;}
}
function __fsc105749(__fsL105725){
if(view==="biz"&&curTable){var __fso105729=__fsc105728(__fsL105725);if(__fso105729&&(__fso105729.__r||__fso105729.__b||__fso105729.__c))return __fso105729;}else{var __fso105748=__fsc105747(__fsL105725);if(__fso105748&&(__fso105748.__r||__fso105748.__b||__fso105748.__c))return __fso105748;}
}
function __fsc105751(__fsL105725){
if(typeof merchantLoggedStore!=="function"||!merchantLoggedStore())return {__r:1,v:(null)};
if(view==="join"||view==="apply")return {__r:1,v:(null)};
__fsL105725.mod=(WIN_MOD_NAMES[view]||view);__fsL105725.label=(__fsL105725.mod);__fsL105725.sub=("");__fsL105725.r=({view:view});
}
function __fsc105752(__fsL105725){
if(view==="home"){var __fso105727=__fsc105726(__fsL105725);if(__fso105727&&(__fso105727.__r||__fso105727.__b||__fso105727.__c))return __fso105727;}else{var __fso105750=__fsc105749(__fsL105725);if(__fso105750&&(__fso105750.__r||__fso105750.__b||__fso105750.__c))return __fso105750;}
return {__r:1,v:({key:view+"|"+__fsL105725.sub,label:__fsL105725.label,mod:__fsL105725.mod,restore:__fsL105725.r})};
}
function winCur(){var __fsL105725={__this:this,__args:arguments};var __hs=[__fsc105751,__fsc105752];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105725);if(__o&&__o.__r)return __o.v}}
function winTabsRender(){
 var bar=document.getElementById("winTabs");if(!bar)return;
 var show=_winTabs.length>1||(_winTabs.length===1&&_winActive!=="home|");
 bar.className=show?"show":"";
 if(!show){bar.innerHTML="";return}
 bar.innerHTML=_winTabs.map(function(t){
  var on=t.key===_winActive;
  return '<div class="win-tab'+(on?" on":"")+'" role="tab" aria-selected="'+on+'"'
   +' data-win-act="tab" data-win-key="'+esc(t.key)+'" title="'+esc(t.mod+" · "+t.label)+'">'
   +'<span class="wt-label">'+esc(t.label)+'</span>'
   +'<button type="button" class="wt-pin'+(t.pin?" on":"")+'" data-win-act="pin"'
   +' data-win-key="'+esc(t.key)+'" title="'+(t.pin?"取消置顶":"置顶")+'"'
   +' aria-label="'+(t.pin?"取消置顶":"置顶")+'">'+(t.pin?"★":"☆")+'</button>'
   +(t.key==="home|"?""
     :'<button type="button" class="wt-close" data-win-act="close"'
      +' data-win-key="'+esc(t.key)+'" title="关闭这个窗口" aria-label="关闭">✕</button>')
   +'</div>'}).join("");
 var act=bar.querySelector(".win-tab.on");
 if(act){var _bl=act.offsetLeft,_br=_bl+act.offsetWidth;
  if(_bl<bar.scrollLeft)bar.scrollLeft=_bl;
  else if(_br>bar.scrollLeft+bar.clientWidth)bar.scrollLeft=_br-bar.clientWidth}}
function winTabsSync(){
 var bar=document.getElementById("winTabs");if(!bar)return;
 if(!_winScrollBound){_winScrollBound=true;
  var ve=viewEl();
  if(ve)ve.addEventListener("scroll",function(){
   var t=_winTabs.filter(function(x){return x.key===_winActive})[0];
   if(t)t.scroll=ve.scrollTop},{passive:true});
  bar.addEventListener("wheel",function(e){
   if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
    bar.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
 /* 窗口标签只留在库存里，其他模块不显示（罗夏 2026-12-19） */
 if(view!=="stock"){
  _winTabs=_winTabs.filter(function(t){
   return t.key==="home|"||t.key.indexOf("stock|")===0});
  _winActive="";bar.className="";bar.innerHTML="";return}
 var cur=winCur();
 if(!cur){_winTabs=[];_winActive="";winTabsRender();return}
 if(!_winTabs.some(function(t){return t.key==="home|"}))
  _winTabs.unshift({key:"home|",label:"工作台",mod:"工作台",
   restore:{view:"home"},pin:true,scroll:0});
 var ex=_winTabs.filter(function(t){return t.key===cur.key})[0];
 if(ex){ex.label=cur.label;ex.mod=cur.mod;ex.restore=cur.restore}
 else{
  _winTabs.push({key:cur.key,label:cur.label,mod:cur.mod,
   restore:cur.restore,pin:false,scroll:0});
  while(_winTabs.length>12){
   var di=_winTabs.findIndex(function(t){
    return !t.pin&&t.key!==cur.key&&t.key!=="home|"});
   if(di<0)break;_winTabs.splice(di,1)}}
 _winActive=cur.key;
 winTabsRender()}
function __fsc105754(__fsL105753){
if(!__fsL105753.t)return {__r:1,v:undefined};
__fsL105753.cur=(_winTabs.filter(function(x){return x.key===_winActive})[0]);
if(__fsL105753.cur&&viewEl())__fsL105753.cur.scroll=viewEl().scrollTop;
__fsL105753.r=(__fsL105753.t.restore||{});
view=__fsL105753.r.view||"home";
curTable=(view==="biz"&&__fsL105753.r.curTable)?__fsL105753.r.curTable:null;
if(view!=="biz"){mergeMode="";mergeSel=[]}
if(__fsL105753.r.stockTab&&typeof stockTab!=="undefined"){stockTab=__fsL105753.r.stockTab;
  if(__fsL105753.r.stkRep&&typeof repSubByCat!=="undefined")repSubByCat.stock=__fsL105753.r.stkRep;
  if(__fsL105753.r.stkRepSet)window._stkRepSet=__fsL105753.r.stkRepSet}
}
function __fsc105755(__fsL105753){
if(__fsL105753.r.grpTab&&typeof grpTab!=="undefined"){grpTab=__fsL105753.r.grpTab;
  if(__fsL105753.r.grpRep&&typeof repSubByCat!=="undefined")repSubByCat.group=__fsL105753.r.grpRep}
if(__fsL105753.r.resSel){window._resSel=__fsL105753.r.resSel;
  if(__fsL105753.r.resGroup)window._resGroupOpen=__fsL105753.r.resGroup}
if(__fsL105753.r.deviceTab&&typeof deviceTab!=="undefined")deviceTab=__fsL105753.r.deviceTab;
if(__fsL105753.r.foldCat){if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=__fsL105753.r.foldCat}
if(__fsL105753.r.foldKey){if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=__fsL105753.r.foldKey}
render();
}
function __fsc105756(__fsL105753){
if(viewEl())viewEl().scrollTop=__fsL105753.t.scroll||0;
winTabsSync()
}
function winTabGo(t){var __fsL105753={__this:this,__args:arguments};__fsL105753.t=t;var __hs=[__fsc105754,__fsc105755,__fsc105756];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105753);if(__o&&__o.__r)return __o.v}}
function winTabClose(key){
 var i=_winTabs.findIndex(function(t){return t.key===key});
 if(i<0||key==="home|")return;
 var wasActive=key===_winActive;
 _winTabs.splice(i,1);
 if(wasActive){
  var next=_winTabs[Math.min(i,_winTabs.length-1)]||_winTabs[0];
  winTabGo(next)}
 else winTabsRender()}
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-win-act]");
 if(el){
  var key=el.getAttribute("data-win-key");
  var t=_winTabs.filter(function(x){return x.key===key})[0];
  var act=el.getAttribute("data-win-act");
  if(act==="close"){e.preventDefault();e.stopPropagation();winTabClose(key);return}
  if(act==="pin"){e.preventDefault();e.stopPropagation();
   if(t&&key!=="home|"){t.pin=!t.pin;
    _winTabs.sort(function(a,b){
     return (b.pin?1:0)-(a.pin?1:0)
      ||(a.key==="home|"?-1:b.key==="home|"?1:0)});
    winTabsRender()}return}
  if(act==="tab"&&key!==_winActive){winTabGo(t);return}
  return}
 /* 左栏分类/子项、预订页等点击不走 render，点完补同步一次标签 */
 setTimeout(function(){try{winTabsSync()}catch(_e){}},40)},true);

/* 桌台卡文字真自适应：cqi 缩放后再按实际字长逐行量宽，长桌号/长信息自动再缩小，
   一行显示、不换行、不出卡右边缘、不用省略号切字（罗夏 2026-12-19） */
function __fsc105760(__fsL105757){
__fsL105757.cs=(getComputedStyle(__fsL105757.card));
__fsL105757.inner=(__fsL105757.card.clientWidth-parseFloat(__fsL105757.cs.paddingLeft||0)-parseFloat(__fsL105757.cs.paddingRight||0));
if(!(__fsL105757.inner>30))return {__r:1,v:undefined};
__fsL105757.card.querySelectorAll(".tbl-info-text,.tbl-scroll").forEach(function(x){x.style.fontSize=""});
__fsL105757.head=(__fsL105757.card.querySelector(".tbl-head"));
if(__fsL105757.head){
    __fsL105757.shape=(__fsL105757.head.querySelector(".shape"));__fsL105757.name=(__fsL105757.head.querySelector(".tbl-name"));
    if(__fsL105757.shape){__fsL105757.shape.style.width="";__fsL105757.shape.style.height="";__fsL105757.shape.style.fontSize=""}
    if(__fsL105757.name){
     __fsL105757.gap=(parseFloat(getComputedStyle(__fsL105757.head).gap||0)||0);
     __fsL105757.avail=(__fsL105757.inner-(__fsL105757.shape?__fsL105757.shape.offsetWidth+__fsL105757.gap:0));
     __fsL105757.__up.shrink(__fsL105757.name,__fsL105757.avail);
     if(__fsL105757.shape&&__fsL105757.name.scrollWidth>__fsL105757.avail+1){
      __fsL105757.sw=(Math.max(20,Math.floor(__fsL105757.shape.offsetWidth*__fsL105757.avail/Math.max(1,__fsL105757.name.scrollWidth))));
      __fsL105757.shape.style.width=__fsL105757.sw+"px";__fsL105757.shape.style.height=__fsL105757.sw+"px";
      __fsL105757.shape.style.fontSize=Math.max(10,Math.floor(__fsL105757.sw*0.48))+"px";
      __fsL105757.__up.shrink(__fsL105757.name,__fsL105757.inner-__fsL105757.sw-__fsL105757.gap)}}}
__fsL105757.card.querySelectorAll(".tbl-body>div:not(.tbl-info-text):not(.tbl-expand-extra),.tbl-body>.muted,.tbl-body>.money,.rt-sub,.rt-detail,.rt-pre,.tbl-checkout span").forEach(function(el){
    if(el.classList.contains("tbl-scroll")){__fsL105757.__up.shrink(el,__fsL105757.inner);return}
    __fsL105757.__up.shrink(el,__fsL105757.inner)});
}
function __fsc105761(__fsL105757){
if(__fsL105757.card.classList.contains("res-table")){
    __fsL105757.b=(__fsL105757.card.querySelector("b"));__fsL105757.bd=(__fsL105757.card.querySelector(".badge"));
    if(__fsL105757.b&&__fsL105757.bd&&__fsL105757.b.parentElement===__fsL105757.card){
     __fsL105757.tot=(__fsL105757.b.offsetWidth+__fsL105757.bd.offsetWidth+8);
     if(__fsL105757.tot>__fsL105757.inner){__fsL105757.r=(__fsL105757.inner/__fsL105757.tot);
      [__fsL105757.b,__fsL105757.bd].forEach(function(el){var fs=parseFloat(getComputedStyle(el).fontSize)||14;
       el.style.fontSize=Math.max(__fsL105757.__up._fmin,Math.floor(fs*__fsL105757.r*10)/10)+"px"})}}}
}
function __fsd105759(Lup,__this,__args,card){var __fsL105757={__up:Lup,__this:__this,__args:__args};__fsL105757.card=card;var __hs=[__fsc105760,__fsc105761];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105757);if(__o&&__o.__r)return __o.v}}
function __fsp105758(__fsL105757){return (function (card){return __fsd105759(__fsL105757,this,arguments,card)})}
function __fsc105762(__fsL105757){
__fsL105757._fmin=(5);
__fsL105757.shrink=(function(el,avail){
   if(!el||!(avail>20))return;
   el.style.fontSize="";
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){c.style.fontSize=""});
   var w=el.scrollWidth;if(!(w>avail+1))return;
   var fs=parseFloat(getComputedStyle(el).fontSize)||14;
   var nf=Math.max(__fsL105757._fmin,Math.floor(fs*avail/w*10)/10);
   el.style.fontSize=nf+"px";
   if(el.scrollWidth>avail+1&&nf>__fsL105757._fmin-0.5){nf=Math.max(__fsL105757._fmin-0.5,Math.floor(nf*avail/el.scrollWidth*10)/10);el.style.fontSize=nf+"px"}
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){
    if(c.closest(".tbl-scroll")&&!c.closest(".island-static"))return;
    var cfs=parseFloat(getComputedStyle(c).fontSize)||fs;
    c.style.fontSize=Math.max(__fsL105757._fmin,Math.floor(cfs*avail/w*10)/10)+"px"})});
void((document.querySelectorAll(".grid-tables .table-card,.res-table")).forEach(__fsp105758(__fsL105757)));
}
function __fsc105766(__fsL105757){
try{var __fso105763=__fsc105762(__fsL105757);if(__fso105763&&(__fso105763.__r||__fso105763.__b||__fso105763.__c))return __fso105763;}catch(__fse105764){__fsL105757.e=__fse105764;var __fso105765=undefined(__fsL105757);if(__fso105765&&(__fso105765.__r||__fso105765.__b||__fso105765.__c))return __fso105765;}
}
function fitTableCards(){var __fsL105757={__this:this,__args:arguments};var __hs=[__fsc105766];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105757);if(__o&&__o.__r)return __o.v}}
if(!window._tblFitResize){window._tblFitResize=1;
 var _tfr=null;window.addEventListener("resize",function(){
  clearTimeout(_tfr);_tfr=setTimeout(fitTableCards,120)})}
