document.addEventListener("click",function(e){
 var fc=e.target.closest&&e.target.closest("[data-fold-cat]");
 if(fc){e.preventDefault();e.stopPropagation();
  var _fcY=viewEl()?viewEl().scrollTop:0;
  var cat=fc.getAttribute("data-fold-cat");
  $$(".fold-rail .fold-cat-btn").forEach(function(b){
   b.classList.toggle("on",b===fc)});
  /* 多组同时展开（门禁2026-12-20）：只展开点中组，不收起别组，
     点中按钮原地不动；收起自己由左栏委托层 _railAcc 切换，
     内容仍只显点中分类（页面隔离不破） */
  $$(".fold-rail .fold-cat-subs").forEach(function(d){
   if(d.getAttribute("data-fold-subs")===cat)d.style.display="flex"});
  if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=cat;
  $$(".card.fold-card").forEach(function(c){
   c.style.display=c._foldCat===cat?"":"none"});
  $$("#view .card[data-foldcat]").forEach(function(c){
   c.style.display=c.getAttribute("data-foldcat")===cat?"":"none"});
  if(view==="finance"){
   var _frep=document.getElementById("repSec-finance");
   if(_frep)_frep.style.display=cat==="报表"?"":"none";
   if(window._gapPlace)_gapPlace()}
  if(view==="members"){
   var _rep=document.getElementById("repSec-member");
   if(_rep)_rep.style.display=cat==="报表"?"":"none";
   var _mr=document.getElementById("memberReport");
   if(_mr)_mr.style.display="none";
   var _rch=document.getElementById("memberRecharge");
   if(_rch)_rch.style.display=cat==="日常办理"?"":"none"}
  /* 点分类=单独页面：只展该分类第一张卡并展开，其余全藏；点子项换单张 */
  if(!((view==="members"||view==="finance")&&cat==="报表")){
   var _fcards=$$(".card.fold-card").filter(function(c){return c._foldCat===cat});
   if(_fcards.length){
    if(!window._foldSelKey)window._foldSelKey={};
    window._foldSelKey[view]=_fcards[0]._foldKey;
    _fcards.forEach(function(c,i){
     c.style.display=i===0?"":"none";if(i===0)setFold(c,true)});
    $$("#view .card[data-foldcat]").forEach(function(c){
     if(c.getAttribute("data-foldcat")===cat)c.style.display="none"});
    var _sub0=document.querySelector('.fold-rail [data-fold-subs="'+cat+'"] .cat-sub');
    $$(".fold-rail .cat-sub").forEach(function(b){b.classList.toggle("on",b===_sub0)})}}
  if(window._gapPlace)_gapPlace();
  /* 会员储值卡不许无条件置顶：只在储值页（储值套餐卡）显示 */
  if(view==="members"){
   var _hero=document.querySelector("#view .recharge-hero");
   var _shown=$$(".card.fold-card").filter(function(c){
    return c.style.display!=="none"})[0];
   if(_hero)_hero.style.display=((_shown&&_shown.id==="memberPacks")
    ||window._rcInlineMemberId)?"":"none"}
  if(viewEl()&&viewEl().scrollTop!==_fcY)viewEl().scrollTop=_fcY;
  centerRailSel();
  return}
 var cp=e.target.closest&&e.target.closest("[data-card-pick]");
 if(cp){
  var _pt0=cp.getAttribute("data-card-pick");
  /* 缓存的双名子项属于别的页：不拦截，交主处理切页，
     切完靠 _cardPickPending 落到这张卡 */
  if(cp.getAttribute("data-act")){
   var _curTitles=$$("#view .mod-layout>.mod-main .card.fold-card").map(function(c){
    return ((c.querySelector(".fold-head")||{}).textContent||"")
     .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()});
   if(_curTitles.indexOf(_pt0)<0){
    window._cardPickPending=_pt0;
    if(!window._cardPick)window._cardPick={};
    window._cardPick[cp.getAttribute("data-card-tab")]=_pt0;
    cp=null}}
  if(cp){e.preventDefault();e.stopPropagation();
  var _pt=cp.getAttribute("data-card-pick");
  var _pk=cp.getAttribute("data-card-tab");
  if(!window._cardPick)window._cardPick={};
  window._cardPick[_pk]=_pt;
  $$("#view .mod-layout>.mod-main .card.fold-card").forEach(function(c){
   if(c.parentElement.closest(".card.fold-card"))return;
   var t=((c.querySelector(".fold-head")||{}).textContent||"")
    .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   c.style.display=t===_pt?"":"none";setFold(c,true)});
  $$("#view .mod-layout>.cat-rail .cat-sub").forEach(function(b){
   b.classList.toggle("on",b===cp)});
  centerRailSel();
  return}}
 var _ns=e.target.closest&&e.target.closest(".cat-rail .cat-sub");
 if(_ns&&!_ns.hasAttribute("data-card-pick"))
  window._cardPickPending=_ns.getAttribute("data-full")||(_ns.textContent||"").trim();
 var fr=e.target.closest&&e.target.closest("[data-fold-rail]");
 if(fr){e.preventDefault();e.stopPropagation();
  var key=fr.getAttribute("data-fold-rail");
  if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=key;
  var card=$$(".card.fold-card").filter(function(c){return c._foldKey===key})[0];
  $$(".fold-rail .cat-sub").forEach(function(b){b.classList.toggle("on",b===fr)});
  if(card){if(card._foldCat){if(!window._foldCatSel)window._foldCatSel={};
     window._foldCatSel[view]=card._foldCat;
     $$(".fold-rail .fold-cat-btn").forEach(function(b){
      b.classList.toggle("on",b.getAttribute("data-fold-cat")===card._foldCat)})}
   var _wrap=card.closest&&card.closest("#customInSystem");
   if(_wrap){if(!window._nopSel)window._nopSel={};
     window._nopSel[view]="__custom";window._nopKeep=view;_wrap.style.display=""}
   $$(".card.fold-card").forEach(function(c){
     c.style.display=c===card?"":"none"});
   setFold(card,true);
   if(view==="members"){
    var _hero2=document.querySelector("#view .recharge-hero");
    if(_hero2)_hero2.style.display=(card.id==="memberPacks"
     ||window._rcInlineMemberId)?"":"none"}}
  centerRailSel();
  return}
 var fm=e.target.closest&&e.target.closest("[data-fold-move]");
 if(fm){e.preventDefault();e.stopPropagation();
  var card=fm.closest(".card.fold-card");if(!card)return;
  var dir=parseInt(fm.getAttribute("data-fold-move"),10);
  var sib=dir<0?card.previousElementSibling:card.nextElementSibling;
  while(sib&&!sib.classList.contains("fold-card"))
   sib=dir<0?sib.previousElementSibling:sib.nextElementSibling;
  if(sib){if(dir<0)card.parentNode.insertBefore(card,sib);
   else card.parentNode.insertBefore(sib,card);
   if(!S.foldOrder)S.foldOrder={};
   S.foldOrder[view]=$$(".card.fold-card").map(function(c){return c._foldKey});
   flushSave();toast(dir<0?"已上移":"已下移")}
  return}
 var st=e.target.closest&&e.target.closest("[data-menu-sort]");
 if(st){e.preventDefault();e.stopPropagation();
  var sk=st.getAttribute("data-menu-sort");
  _md.sortKey=_md.sortKey===sk?null:sk;render();return}
 var pinT=e.target.closest&&e.target.closest("[data-sort-pin],[data-sort-hide]");
 if(pinT){e.preventDefault();e.stopPropagation();
  var btn=pinT.closest("button"),pool=btn&&btn.parentElement;
  if(btn&&pool){
   if(pinT.hasAttribute("data-sort-pin")){
    pool.insertBefore(btn,pool.firstChild);menuSavePool(pool);render()}
   else{menuHideItem(pool.getAttribute("data-menu-key")||menuPoolKey(pool),
     menuItemKey(btn),(btn.textContent||"").trim().slice(0,24));render()}}
  return}
 var rp=e.target.closest&&e.target.closest("[data-menu-restore]");
 if(rp){e.preventDefault();e.stopPropagation();
  menuShowRestoreList(rp.getAttribute("data-menu-restore"),
   e.clientX,e.clientY);return}
 if(Date.now()<_md.suppress
  &&!(e.target.closest&&e.target.closest("#menuPinPop"))){
  e.preventDefault();e.stopPropagation()}},true);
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
function centerRailSel(){
 try{$$(".cat-rail,.fold-rail,.res-menu-tabs").forEach(function(rail){
  var sel=rail.querySelector(".cat-sub.on")||rail.querySelector(".cat-btn.on,button.on");
  if(!sel)return;
  var key=sel.getAttribute("data-fold-rail")||sel.textContent;
  var storeKey=view+"|"+rail.className;
  if(!window._railScroll)window._railScroll={};
  var saved=window._railScroll[storeKey];
  if(!rail._scrollSaved){rail._scrollSaved=1;
   rail.addEventListener("scroll",function(){
    var cur=rail.querySelector(".cat-sub.on")||rail.querySelector(".cat-btn.on,button.on");
    window._railScroll[storeKey]={key:cur?(cur.getAttribute("data-fold-rail")||cur.textContent):key,
     top:rail.scrollTop,left:rail.scrollLeft}})}
  /* 点左栏不乱动：先恢复上次滚动位置，选中项看得见就绝不滚；
     真看不见才最小幅度滚到刚露头，不再跳到栏高1/3处 */
  try{if(typeof railSpacerApply==="function")railSpacerApply(rail)}catch(_e){}
  /* 刚点过左栏：锚定期内绝不恢复旧滚动位置、绝不为别处选中子项滚栏，
     不然迟到观察器一恢复旧 scrollTop，点中按钮窜出去几百像素 */
  if(window._railKeepUntil&&Date.now()<window._railKeepUntil){
   window._railScroll[storeKey]={key:key,top:rail.scrollTop,left:rail.scrollLeft};
   return}
  if(saved){rail.scrollTop=saved.top||0;rail.scrollLeft=saved.left||0}
  var rr=rail.getBoundingClientRect(),sr=sel.getBoundingClientRect();
  var _cz=sel.offsetHeight?sr.height/sel.offsetHeight:1;
  if(!_cz||_cz<0.5||_cz>2)_cz=1;
  if(rail.scrollWidth>rail.clientWidth+4&&rail.scrollHeight<=rail.clientHeight+4){
   if(sr.left<rr.left+10)rail.scrollLeft=Math.max(0,
    rail.scrollLeft+((sr.left-rr.left)-10)/_cz);
   else if(sr.right>rr.right-10)rail.scrollLeft=Math.max(0,
    rail.scrollLeft+((sr.right-rr.right)+10)/_cz);
   window._railScroll[storeKey]={key:key,top:rail.scrollTop,left:rail.scrollLeft};
   return}
  if(sr.top<rr.top+10)rail.scrollTop=Math.max(0,
   rail.scrollTop+((sr.top-rr.top)-10)/_cz);
  else if(sr.bottom>rr.bottom-10)rail.scrollTop=Math.max(0,
   rail.scrollTop+((sr.bottom-rr.bottom)+10)/_cz);
  window._railScroll[storeKey]={key:key,top:rail.scrollTop,left:rail.scrollLeft}});
 }catch(e){}}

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
function winCur(){
 if(typeof merchantLoggedStore!=="function"||!merchantLoggedStore())return null;
 if(view==="join"||view==="apply")return null;
 var mod=WIN_MOD_NAMES[view]||view,label=mod,sub="",r={view:view};
 if(view==="home"){label="工作台"}
 else if(view==="biz"&&curTable){
  var t=(typeof tableById==="function")?tableById(curTable):null;
  sub="table:"+curTable;label="点菜·"+(t?t.name:"桌台");r.curTable=curTable}
 else if(view==="stock"&&typeof stockTab!=="undefined"){
  sub="stock:"+stockTab+(stockTab==="report"
   ?":"+((typeof repSubByCat!=="undefined"&&repSubByCat.stock)||"")
     +":"+((window._stkRepSet)||""):"");
  label=winStockLabel(stockTab);
  r.stockTab=stockTab;r.stkRep=(typeof repSubByCat!=="undefined")?repSubByCat.stock:"";
  r.stkRepSet=window._stkRepSet||""}
 else if(view==="group"&&typeof grpTab!=="undefined"){
  sub="grp:"+grpTab+(grpTab==="report"
   ?":"+((typeof repSubByCat!=="undefined"&&repSubByCat.group)||""):"");
  label=grpTab==="report"
   ?((typeof repSubByCat!=="undefined"&&repSubByCat.group)||"集团报表")
   :(WIN_GRP_NAMES[grpTab]||grpTab);
  r.grpTab=grpTab;r.grpRep=(typeof repSubByCat!=="undefined")?repSubByCat.group:""}
 else if(view==="reserve"&&window._resSel){
  sub="res:"+window._resSel;label=WIN_RES_NAMES[window._resSel]||"预订";
  r.resSel=window._resSel;r.resGroup=window._resGroupOpen||""}
 else if(view==="devices"&&typeof deviceTab!=="undefined"){
  sub="dev:"+deviceTab;label=WIN_DEV_NAMES[deviceTab]||mod;r.deviceTab=deviceTab}
 else{
  var cat=(window._foldCatSel||{})[view]||"";
  var card=null,cards=$$("#view .card.fold-card");
  var keep=(window._foldSelKey||{})[view];
  card=cards.filter(function(c){return c._foldKey===keep
    &&c.style.display!=="none"})[0]
   ||cards.filter(function(c){return c.style.display!=="none"
    &&c.offsetParent!==null&&c._foldTitle})[0];
  if(card&&card._foldKey){
   sub="fold:"+card._foldKey;
   label=(card._foldTitle||cat||mod).replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()||mod;
   if(label==="设置"||label==="报表")label=mod+label;
   r.foldCat=card._foldCat||cat;r.foldKey=card._foldKey}
  else if(cat){sub="cat:"+cat;label=(cat==="设置"||cat==="报表")?mod+cat:cat;
   r.foldCat=cat}}
 return {key:view+"|"+sub,label:label,mod:mod,restore:r}}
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
