/* split-deep2: modules/shared/03-topbar-search.js 第2350-2964行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 所有框里文字自适应（罗夏2026-12-19）：量实际宽度，超出框内边距就缩字，
   最小9px保可读；长文>28字不缩、靠换行；重渲染/缩放自动重测，可长可缩 */
function __fsc105772(__fsL105767){
__fsL105767.r=(__fsL105767.el.getBoundingClientRect());
if(!(__fsL105767.r.width>0))return {__b:1};
__fsL105767.__up.br=__fsL105767.__up.box.getBoundingClientRect();
__fsL105767.limit=(__fsL105767.__up.br.right-__fsL105767.__up.padR);
__fsL105767.overR=(__fsL105767.r.right-__fsL105767.limit);__fsL105767.overS=(__fsL105767.el.scrollWidth-__fsL105767.el.clientWidth);
if(__fsL105767.overR<=1&&__fsL105767.overS<=1)return {__b:1};
__fsL105767.avail=__fsL105767.avail;__fsL105767.need=__fsL105767.need;
if(__fsL105767.overS>__fsL105767.overR){__fsL105767.avail=__fsL105767.el.clientWidth;__fsL105767.need=__fsL105767.el.scrollWidth}
     else{__fsL105767.avail=__fsL105767.limit-__fsL105767.r.left;__fsL105767.need=__fsL105767.r.width}
__fsL105767.fs=(parseFloat(getComputedStyle(__fsL105767.el).fontSize)||14);
__fsL105767.nf=(__fsL105767.avail>0?Math.max(__fsL105767.__up.__up._fmin,Math.floor(__fsL105767.fs*__fsL105767.avail/__fsL105767.need*10)/10) :__fsL105767.__up.__up._fmin);
if(__fsL105767.nf<11&&__fsL105767.el.tagName==="B"&&__fsL105767.__up.box.parentElement&&__fsL105767.__up.box.parentElement.classList.contains("info-grid")
        &&!__fsL105767.__up.box.classList.contains("fit-stack")){
      __fsL105767.__up.box.classList.add("fit-stack");__fsL105767.el.style.fontSize="";return {__c:1};}
if(!(__fsL105767.avail>24))return {__b:1};
}
function __fsc105773(__fsL105767){
if(__fsL105767.nf<=__fsL105767.__up.__up._fmin&&__fsL105767.el.tagName==="B"&&__fsL105767.__up.box.classList.contains("fit-stack")&&!__fsL105767.__up.box.classList.contains("fit-wrap")){
      __fsL105767.__up.box.classList.add("fit-wrap");__fsL105767.el.style.fontSize="";return {__c:1};}
if(__fsL105767.nf>=__fsL105767.fs)return {__b:1};
__fsL105767.el.style.fontSize=__fsL105767.nf+"px";
__fsL105767.el.dataset.fitBox="1";
if(__fsL105767.nf<=__fsL105767.__up.__up._fmin)return {__b:1};
}
function __fsc105775(__fsL105767){
if(__fsL105767.el.querySelector("input,select,textarea,button,img"))return {__r:1,v:undefined};
__fsL105767.t=((__fsL105767.el.textContent||"").trim());
if(!__fsL105767.t)return {__r:1,v:undefined};
if(__fsL105767.t.length>28){if(__fsL105767.el.tagName==="B")__fsL105767.__up.box.classList.add("fit-stack");return {__r:1,v:undefined};}
if(__fsL105767.el.tagName==="B")__fsL105767.el.style.whiteSpace="nowrap";
if(__fsL105767.el.dataset.fitBox)__fsL105767.el.style.fontSize="";
}
function __fsc105776(__fsL105767){
for(__fsL105767.i=(0);__fsL105767.i<4;__fsL105767.i++){var __fso105774=__fsc105772(__fsL105767);if(!__fso105774)__fso105774=__fsc105773(__fsL105767);if(__fso105774){if(__fso105774.__b)break;if(__fso105774.__c)continue;if(__fso105774.__r)return __fso105774}}
}
function __fsd105771(Lup,__this,__args,el){var __fsL105767={__up:Lup,__this:__this,__args:__args};__fsL105767.el=el;var __hs=[__fsc105775,__fsc105776];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105767);if(__o&&__o.__r)return __o.v}}
function __fsp105770(__fsL105767){return (function (el){return __fsd105771(__fsL105767,this,arguments,el)})}
function __fsc105777(__fsL105767){
__fsL105767.br=(__fsL105767.box.getBoundingClientRect());
if(!(__fsL105767.br.width>40))return {__r:1,v:undefined};
__fsL105767.cs=(getComputedStyle(__fsL105767.box));
__fsL105767.padL=(parseFloat(__fsL105767.cs.paddingLeft||0));__fsL105767.padR=(parseFloat(__fsL105767.cs.paddingRight||0));
void((__fsL105767.box.querySelectorAll(".l,.v,b,strong,span,small")).forEach(__fsp105770(__fsL105767)));
}
function __fsd105769(Lup,__this,__args,box){var __fsL105767={__up:Lup,__this:__this,__args:__args};__fsL105767.box=box;var __hs=[__fsc105777];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105767);if(__o&&__o.__r)return __o.v}}
function __fsp105768(__fsL105767){return (function (box){return __fsd105769(__fsL105767,this,arguments,box)})}
function __fsc105780(__fsL105767){
if(__fsL105767.el.id==="bellBtn"||__fsL105767.el.id==="termTopBtn"){__fsL105767.el.style.fontSize="";return {__r:1,v:undefined};}
if(__fsL105767.el.dataset.fitBox)__fsL105767.el.style.fontSize="";
if(!(__fsL105767.el.clientWidth>30))return {__r:1,v:undefined};
}
function __fsc105781(__fsL105767){
for(__fsL105767.i=(0);__fsL105767.i<3;__fsL105767.i++){
    __fsL105767.cs2=(getComputedStyle(__fsL105767.el));
    __fsL105767.avail=(__fsL105767.el.clientWidth-parseFloat(__fsL105767.cs2.paddingLeft||0)-parseFloat(__fsL105767.cs2.paddingRight||0));
    __fsL105767.need=(__fsL105767.el.scrollWidth-parseFloat(__fsL105767.cs2.paddingLeft||0)-parseFloat(__fsL105767.cs2.paddingRight||0));
    if(!(__fsL105767.avail>20)||__fsL105767.need<=__fsL105767.avail+1)break;
    __fsL105767.fs=(parseFloat(__fsL105767.cs2.fontSize)||14);
    __fsL105767.nf=(Math.max(__fsL105767.__up._fmin,Math.floor(__fsL105767.fs*__fsL105767.avail/__fsL105767.need*10)/10));
    if(__fsL105767.nf>=__fsL105767.fs)break;
    __fsL105767.el.style.fontSize=__fsL105767.nf+"px";__fsL105767.el.dataset.fitBox="1";
    if(__fsL105767.nf<=__fsL105767.__up._fmin)break}
}
function __fsd105779(Lup,__this,__args,el){var __fsL105767={__up:Lup,__this:__this,__args:__args};__fsL105767.el=el;var __hs=[__fsc105780,__fsc105781];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105767);if(__o&&__o.__r)return __o.v}}
function __fsp105778(__fsL105767){return (function (el){return __fsd105779(__fsL105767,this,arguments,el)})}
function __fsc105782(__fsL105767){
__fsL105767._fmin=(9);
__fsL105767.boxes=(document.querySelectorAll(".info-grid>div,.kpi .card,.ap-metric,.link-card,.wx-day,.field-cfg-row,.rc-tier,.ba-cur,.upg-ver,.upg-state,.ver-opt,.mem-jump button"));
void((__fsL105767.boxes).forEach(__fsp105768(__fsL105767)));
void((document.querySelectorAll(".btn,.cat-btn,.cat-sub")).forEach(__fsp105778(__fsL105767)));
}
function __fsc105786(__fsL105767){
try{var __fso105783=__fsc105782(__fsL105767);if(__fso105783&&(__fso105783.__r||__fso105783.__b||__fso105783.__c))return __fso105783;}catch(__fse105784){__fsL105767.e=__fse105784;var __fso105785=undefined(__fsL105767);if(__fso105785&&(__fso105785.__r||__fso105785.__b||__fso105785.__c))return __fso105785;}
}
function fitBoxText(){var __fsL105767={__this:this,__args:arguments};var __hs=[__fsc105786];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105767);if(__o&&__o.__r)return __o.v}}
if(!window._boxFitInit){window._boxFitInit=1;
 var _bft=null,_bfRun=function(){clearTimeout(_bft);_bft=setTimeout(fitBoxText,80)};
 window.addEventListener("resize",_bfRun);
 try{new MutationObserver(_bfRun).observe(document.body,{childList:true,subtree:true})}catch(e){}
 setTimeout(fitBoxText,350)}

/* ---------- 返回：顶栏「← 返回」退出当前界面，不回上一次操作 ---------- */
var _backStack=[],_backLast=null,_backNav=false;
function _bk(v){return typeof v==="undefined"||v===null?"":String(v)}
function backSig(){return [view,_bk(typeof curTable!=="undefined"?curTable:""),
 _bk(typeof grpTab!=="undefined"?grpTab:""),_bk(typeof stockTab!=="undefined"?stockTab:""),
 _bk(typeof toolSel!=="undefined"?toolSel:""),_bk(typeof peopleTab!=="undefined"?peopleTab:""),
 _bk(typeof deviceTab!=="undefined"?deviceTab:""),_bk(typeof dlTab!=="undefined"?dlTab:""),
 _bk(typeof cxTab!=="undefined"?cxTab:""),_bk(typeof spTab!=="undefined"?spTab:""),
 _bk(typeof secTab!=="undefined"?secTab:""),_bk(typeof gapTab!=="undefined"?gapTab:""),
 _bk(typeof opsTab!=="undefined"?opsTab:""),
 _bk((window._foldCatSel||{})[view]),_bk((window._foldSelKey||{})[view]),
 _bk(typeof repSubByCat!=="undefined"&&repSubByCat?repSubByCat[view]:"")].join("|")}
function backSnap(){return {sig:backSig(),view:view,
 curTable:typeof curTable!=="undefined"?curTable:null,
 grpTab:typeof grpTab!=="undefined"?grpTab:undefined,
 stockTab:typeof stockTab!=="undefined"?stockTab:undefined,
 toolSel:typeof toolSel!=="undefined"?toolSel:undefined,
 peopleTab:typeof peopleTab!=="undefined"?peopleTab:undefined,
 deviceTab:typeof deviceTab!=="undefined"?deviceTab:undefined,
 dlTab:typeof dlTab!=="undefined"?dlTab:undefined,
 cxTab:typeof cxTab!=="undefined"?cxTab:undefined,
 spTab:typeof spTab!=="undefined"?spTab:undefined,
 secTab:typeof secTab!=="undefined"?secTab:undefined,
 gapTab:typeof gapTab!=="undefined"?gapTab:undefined,
 opsTab:typeof opsTab!=="undefined"?opsTab:undefined,
 foldCat:Object.assign({},window._foldCatSel||{}),
 foldKey:Object.assign({},window._foldSelKey||{}),
 repSub:typeof repSubByCat!=="undefined"&&repSubByCat?Object.assign({},repSubByCat):null,
 scroll:viewEl()?viewEl().scrollTop:0}}
function updateBackBtn(){var bb=document.getElementById("backBtn");if(!bb)return;
 bb.style.display=(view==="home"||view==="join"||view==="apply"
  ||(typeof merchantLoggedStore==="function"&&!merchantLoggedStore()))?"none":""}
function goBack(){/* 返回=退出当前界面，不回上一次操作（老公2026-12-20定） */
 var mask=document.getElementById("mask");
 if(mask&&mask.classList.contains("show")){closeModal();return}/* 弹窗界面：退出弹窗，留在原模块 */
 _backStack=[];
 if(typeof curTable!=="undefined"&&curTable){/* 点菜界面：退出到桌台 */
  if(typeof sentViewTable!=="undefined")sentViewTable="";
  if(typeof selTableId!=="undefined")selTableId=curTable;
  if(typeof expandedTableId!=="undefined")expandedTableId="";
  curTable=null;view="biz";render();viewTop();return}
 if(view==="tools"&&typeof toolSel!=="undefined"&&toolSel){/* 工具详情界面：退出到工具列表 */
  toolSel="";if(typeof barPrintMode!=="undefined")barPrintMode=false;
  if(typeof notePrintMode!=="undefined")notePrintMode=false;render();viewTop();return}
 if(view!=="home"){view="home";curTable=null;mergeMode="";mergeSel=[];render();viewTop()}}
function updateFontStepVis(){
 var fs=document.querySelector(".font-step");if(!fs)return;
 var show=(view==="fast"||(view==="biz"&&!!curTable))
  &&typeof merchantLoggedStore==="function"&&!!merchantLoggedStore();
 fs.style.display=show?"inline-flex":"none"}
function render(){
 var _curSig=backSig();
 if(_backLast&&!_backNav&&_curSig!==_backLast.sig
  &&_backLast.view&&_backLast.view!=="join"&&_backLast.view!=="apply"){
  _backStack.push(_backLast);if(_backStack.length>50)_backStack.shift()}
 try{renderInner()}finally{
  if(view==="home")_backStack=[];
  _backLast=backSnap();_backNav=false;updateBackBtn();
  try{updateFontStepVis()}catch(_e){}}}
function __fsc105788(__fsL105787){
creditNormalizeBills();
if(view==="supply"){view="group";grpTab="supply"}
if(!window._roleTrapFixed){window._roleTrapFixed=1;
  try{if(S.sec&&S.sec.role&&S.sec.role!=="集团总经理"&&!_rolePreview){
   S.sec.role="集团总经理";save()}}catch(e){}}
try{if(typeof rangeSyncCtx==="function")rangeSyncCtx()}catch(_e){}
if(view==="custom"){view="system";
  if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel.system="自定义系统"}
try{applyNameBg()}catch(_e){}
__fsL105787._sameView=(window._lastRenderView===view);
}
function __fsc105789(__fsL105787){
if(!__fsL105787._sameView&&window._dishKbOpen)window._dishKbOpen={};
__fsL105787._keepScroll=(__fsL105787._sameView&&viewEl()
  ?(window._stayView===view&&window._stayScroll!=null
    ?window._stayScroll:viewEl().scrollTop):null);
__fsL105787._paneScroll=(__fsL105787._sameView?$$("#view .order-main,#view .order-side,#view .orderwrap>.card.cart,#view .cart-scroll").map(function(e){return e.scrollTop}):null);
}
function __fsc105790(__fsL105787){
if(__fsL105787._sameView){__fsL105787._visCards=($$("#view .card.fold-card").filter(function(c){
   return c.style.display!=="none"&&c.offsetParent!==null&&c._foldKey}));
  __fsL105787._visCat=((window._foldCatSel||{})[view]);
  __fsL105787._lockKey=((window._foldSelKey||{})[view]);
  __fsL105787._vis=(__fsL105787._visCards.filter(function(c){return c._foldKey===__fsL105787._lockKey})[0]
   ||__fsL105787._visCards.filter(function(c){return c._foldCat===__fsL105787._visCat
    &&((c.querySelector("h3")||{}).textContent||"").indexOf("收费模块")!==0})[0]
   ||__fsL105787._visCards[0]);
  if(__fsL105787._vis){if(!window._foldSelKey)window._foldSelKey={};
   window._foldSelKey[view]=__fsL105787._vis._foldKey}}
__fsL105787._snap=(sgSnapForm());
applyTheme();
renderLangBar();
renderNav();
tick();
checkStoreDisable();
applyBrand();
applyTopLayout();
document.body.classList.toggle("joinmode",view==="join");
document.body.classList.toggle("applymode",view==="apply");
}
function __fsc105791(__fsL105787){
document.body.classList.toggle("loginmode",
  !merchantLoggedStore()&&view!=="join"&&view!=="apply");
if(!merchantLoggedStore()&&view!=="join"&&view!=="apply"){
  $("#view").classList.remove("nop-has-rail");
  $("#view").innerHTML=vLogin();try{winTabsSync()}catch(_e){}applyRetailTerms(document.body);try{applyUiLang()}catch(e){}save();return {__r:1,v:undefined};}
document.body.classList.toggle("bizmode",view==="biz"||view==="fast");
document.body.classList.toggle("tablesel",view==="biz"&&!curTable);
__fsL105787.cs=(currentStore());__fsL105787.csState=(storeState(__fsL105787.cs));
if(storeLocked()){view="home";curTable=null;mergeMode="";mergeSel=[];
  document.body.classList.remove("bizmode")}
}
function __fsc105792(__fsL105787){
if(__fsL105787.cs&&__fsL105787.cs.disabledModules&&__fsL105787.cs.disabledModules.indexOf(view)>=0
  &&view!=="system"&&view!=="group"&&view!=="apply"){
  document.body.classList.remove("bizmode");
  $("#view").innerHTML=disabledPage("「"+(MODULE_VIEWS[view]||view)+"」功能已停用",__fsL105787.cs);
  renderNav();tick();applyRetailTerms(document.body);try{applyUiLang()}catch(e){}save();return {__r:1,v:undefined};}
if(typeof secCan==="function"&&!secCan(view)){
  $("#view").innerHTML='<div class="card" style="padding:34px;text-align:center">'
   +'<h3>当前身份无权进入这个模块</h3><p class="muted">请集团总经理在「安全防护 → 权限校验」里调整权限。</p>'
   +'<div class="row" style="justify-content:center"><button class="btn pri" data-act="go" data-v="security">去安全防护</button>'
   +'<button class="btn" data-act="go" data-v="home">返回首页</button></div></div>';
  renderNav();tick();applyRetailTerms(document.body);try{applyUiLang()}catch(e){}save();return {__r:1,v:undefined};}
__fsL105787.fn=({home:vHome,join:vJoin,reserve:function(){return vReserve()+gap8Html("reserve")},smart:vSmart,waiter:vWaiter,service:vService,remote:vRemote,biz:vBiz,fast:vFast,bills:vBills,holds:vHolds,call:vCall,data:vData,reports:vReports,finance:vFinance,marketing:function(){return vMarketing()+repSectionHtml("marketing","营销报表",
   ["活动效果","优惠券","团购核销","渠道效果"])},
  members:function(){return vMembers()+gap8Html("members")+repSectionHtml("member","会员报表",
   ["会员概览","分门店对比","会员入会报表","新增会员","来源渠道","开卡排行",
    "会员储值报表","储值积分流水","积分报表","优惠券报表","权益卡礼品卡",
    "跨店券结算","会员活动效果","复购分析","RFM分群","标签人群",
    "会员消费排行","会员画像","会员信息报表","会员交易报表",
    "等级分布","升降级记录","生日会员","来源渠道吸粉表","会员卡年费记录表","会员日变动表","会员卡消费监控表","开卡充值业绩表","优惠券订单抵用表"])},
  delivery:function(){return vDelivery()+repSectionHtml("delivery","外卖报表",
   ["外卖汇总","平台对比","外卖菜品","退款拒单"])},
  stock:function(){var _sh=vStock();return stockTab==="set"?_sh+gap8Html("stock"):_sh},printers:function(){return vPrinters()+gap8Html("print")},devices:vDevices,monitor:vMonitor,tools:vTools,group:function(){return vGroup()},apply:vApply,store:function(){return vStore()+gap8Html("store")},miniapp:vMiniapp,system:vSystem,boss:vBoss,custom:vCustom,bakery:vBakery,people:vPeople,chat:vChat,supply:vSupply,security:vSecurity}[view]||vBiz);
$("#view").innerHTML=__fsL105787.fn();
}
function __fsc105793(__fsL105787){
try{formatReportTables()}catch(_e){}
collapseSettingCards();
centerRailSel();
try{winTabsSync()}catch(_e){}
try{applyMenuPools();menuObserve()}catch(_e){}
sgRestoreForm(__fsL105787._snap);
if(view==="system")try{dbInfoFill()}catch(_e){}
renderQrs();
applyRetailTerms(document.body);
try{applyUiLang()}catch(e){}
save();
if(view==="chat"||view==="group"){try{cxBindChatInputs()}catch(e){}}
if(typeof cxSosPopupCheck==="function")cxSosPopupCheck();
window._lastRenderView=view;
requestAnimationFrame(function(){try{fitTableCards()}catch(e){}islMeasureAll()});
}
function __fsc105794(__fsL105787){
if(__fsL105787._paneScroll)$$("#view .order-main,#view .order-side,#view .orderwrap>.card.cart,#view .cart-scroll").forEach(function(e,i){e.scrollTop=__fsL105787._paneScroll[i]||0});
if(__fsL105787._keepScroll!=null&&viewEl())viewEl().scrollTop=__fsL105787._keepScroll
}
function renderInner(){var __fsL105787={__this:this,__args:arguments};var __hs=[__fsc105788,__fsc105789,__fsc105790,__fsc105791,__fsc105792,__fsc105793,__fsc105794];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105787);if(__o&&__o.__r)return __o.v}}
/* 设置类页面：每张设置卡默认折叠只露标题，点标题展开；展开状态记在内存，
   页面重渲染不丢，折叠只是藏起来，里面填的值不丢 */
/* 带设置的页面全折叠；营业/点菜/账单/报表/首页是干活看数的，不折 */
var FOLD_VIEWS={people:1,system:1,store:1,miniapp:1,custom:1,printers:1,devices:1,security:1,monitor:1,tools:1,marketing:1,members:1,reserve:1,smart:1,bakery:1,group:1,chat:1,supply:1,boss:1,delivery:1,reports:1,finance:1,stock:1,call:1,bills:1,holds:1,data:1,waiter:1,service:1};
var foldState={};
function foldKey(card,title,idx){
 return view+"|"+(view==="group"?(typeof grpTab!=="undefined"?grpTab:""):"")+"|"+(card.id||title.replace(/[0-9０-９]/g,"").trim())+"|"+idx}
function setFold(card,open){
 open=true;/* 去掉展开：内容直接显示，不再折叠 */
 card.classList.remove("fold-closed");
 var tip=card.querySelector(".fold-tip");
 if(tip)tip.textContent="";
 var head=card.querySelector(".fold-head");
 if(head)head.setAttribute("aria-expanded",open?"true":"false");
 if(card._foldKey)foldState[card._foldKey]=open}
function expandFoldAncestors(el){
 var c=el&&el.closest?el.closest(".card.fold-card"):null;
 while(c){setFold(c,true);
  c=c.parentElement&&c.parentElement.closest
   ?c.parentElement.closest(".card.fold-card"):null}}
/* 跳转/聚焦到折叠卡里的表单或列表时先展开该卡，
   不然目标被 fold-body 藏着，点「新建活动/优惠券」像没反应 */
function revealId(id){var el=document.getElementById(id);
 if(el){if(typeof miniappReveal==="function")miniappReveal(el);
  expandFoldAncestors(el);
  el.scrollIntoView({behavior:"smooth",block:"start"})}return el}
(function(){
 var _siv=Element.prototype.scrollIntoView;
 Element.prototype.scrollIntoView=function(){
  try{expandFoldAncestors(this)}catch(e){}
  return _siv.apply(this,arguments)};
 var _focus=HTMLElement.prototype.focus;
 HTMLElement.prototype.focus=function(){
  try{if(this.closest&&this.closest(".card.fold-closed"))
   expandFoldAncestors(this)}catch(e){}
  return _focus.apply(this,arguments)}})();

var FOLD_CATEGORIES={
 reserve:[["预订报表","订金|报表"],["设置","预订设置|设置"],
  ["日常预订","新增|列表|日历|桌台|闲钟|预订"],["客户管理","客情|客户|档案|押金|签单"],
  ["销售管理","销售|任务|业绩"],["宴会管理","宴会|防撞|风控|深挖"],
  ["通知触达","短信|邀请|来电|通知"]],
 marketing:[["活动管理","活动"],["券与团购","券"],["团购促销","团购|秒杀|拼团"],
  ["会员营销","会员|积分|储值"],["推广触达","推广|短信|海报|直播"],
  ["报表","报表"],["设置","设置"]],
 members:[["日常办理","查询|办卡|新增会员|生日"],
  ["财务流水","财务流水|流水|账务|积分|余额"],
  ["等级权益","等级|权益"],
  ["活动与权益","活动"],
  ["数据管理","导入|标签|画像"],["报表","报表"],["会员设置","会员卡方案|设置"]],
 stock:[["库存查询","库存|查询|预警"],["采购入库","采购|入库|供应商|验收"],
  ["出库领料","出库|领料|损耗|退货"],["盘点管理","盘点"],
  ["成本管理","成本|毛利"],["报表","报表"],["设置","设置"]],
 store:[["门店信息","店面|门店|信息|营业时间|店名"],["桌台区域","桌台|区域"],
  ["营业规则","市别|规则|日结|会员价|临时菜|厅面|经营|结账方式"],
  ["菜品设置","菜品|分类|套餐"],["点餐设置","点餐|扫码|外卖"],
  ["小程序设置","小程序|微信|公众号"]],
 system:[["账号权限","账号|权限|人员|角色"],["支付设置","支付|收款"],
  ["小助手","小助手|语音"],["外观语言","语言|主题|外观"],["数据安全","备份|数据|安全|授权"],
  ["营业参数","营业设置|价格参数|结账参数|经营开关"],
  ["系统维护","升级|维护|日志|终端|多机|打印机"],["自定义系统","自定义|定制品牌|归档|店名块|店名黑块"]],
 devices:[["打印设备","打印"],["收银设备","钱箱|扫码|客显|收银"],
  ["称重设备","秤|称重"],["后厨设备","后厨|厨"],["网络设备","网络|监控|AP"]],
 custom:[["店名品牌","店名|品牌|定制|归档|店标|logo|招牌|用户名字"],["主题","主题|配色|颜色|风格|模板|发光"],
  ["桌台菜卡","桌台|菜品卡|表情|灵动岛"],["名字头像","名字|头像|用户"],
  ["音效语音","音效|语音|声音|小助手"],["布局排列","布局|排列|磁贴|菜单|大小"]],
 staff:[["员工档案","员工|人员|档案|工号"],["账号权限","账号|权限|角色|登录"],
  ["排班考勤","排班|考勤|打卡|班次"],["提成工资","提成|工资|薪酬|绩效"],
  ["工资与记录","记录|日志|操作|报表"],["设置","设置"]],
 chat:[["消息","消息|群聊|私聊|通讯"],["考勤排班","考勤|排班|打卡"],["审批","审批|请假|加班"],["人员","人员|员工|资料"],["设置","设置"]],
 security:[["账号安全","账号|登录|密码|锁定"],["权限校验","权限|角色"],["数据加密","加密|备份|恢复"],["异常拦截","异常|拦截|日志"],["设置","设置"]],
 monitor:[["网络总览","总览|状况|速率|带机"],["接入设备","设备|AP|接入"],["网段划分","网段|VLAN|IP"],["连通测试","测试|Ping|连通|验收"],["设置","设置|向导|DNS"]],
 tools:[["日常工具","计算器|记事本|天气|网址"],["扫码条码","二维码|条码|扫码"],["点菜宝","点菜宝|基站"],["系统工具","截图|输入法|解压|浏览器|远程"],["设置","设置"]],
 printers:[["打印机","打印机|搜索|号段"],["单据编辑","单据|小票|标签"],["打印记录","记录|补打|故障"],["打印设置","设置|通道|绑定"]],
 smart:[["经营建议","建议|分析|诊断"],["AI管家","管家|智能"],["设置","设置"]],
 bakery:[["蛋糕预订","蛋糕|预订|牌子"],["现烤出炉","现烤|出炉|批次"],["称重切片","称重|切片"]],
 waiter:[["服务员点餐","服务员点餐"],["同步记录","实时同步"]],
 supply:[["采购订货","采购|订货|比价"],["配送调拨","配送|调拨|冷链"],["供应商","供应商|对账"],["报表","报表"],["设置","设置"]],
 finance:[["报表","报表"],["资金往来","缴款|账龄|负债|凭证|电子小票|发票"],
  ["成本分析","成本|三条线"],["设置","分账|设置"]],
 delivery:[["平台接单","美团|饿了么|京东|平台未绑定|平台选择"],
  ["订单处理","外卖订单|接单匹配"],["自营外卖","自营"],
  ["菜品与价格","菜品绑定|上下架"],["数据报表","报表"],
  ["设置","打印机|设置"]],
 data:[["营业概览","趋势|支付情况|分时|经营指标|市别|占比|周报|年报|日报|最近订单"],
  ["菜品分析","销售排行|分类销售|滞销"],
  ["桌台渠道","桌台|渠道|区域|预订"],
  ["会员分析","会员"],
  ["优惠让利","折扣与让利|优惠让利"],
  ["人员业绩","员工交班|收银业绩|服务员业绩"],
  ["库存","库存 · 损耗|库存损耗"],
  ["财务","支付汇总|财务利润"],
  ["异常日志","异常|日志"]],
 boss:[["AI管家","AI管家|问老板|解锁老板"],["营收客流","营收|客流|趋势"],
  ["菜品库存","毛利排行|库存损耗|备货"],["经营建议","经营建议|异常预警|涨价|促销|排班"]],
 call:[["等位","取号|等位中"],["叫号","叫号|待叫|扫制作"],
  ["设置","设置|挂账|信用"]],
 group:[["门店管理","门店|分店|店铺|总部"],["统一菜单菜谱","菜单|菜谱|菜品|成本卡"],
  ["统一营销会员","营销|会员|活动|优惠"],["库存采购供应链","库存|采购|供应|配送"],
  ["人员通讯","人员|通讯|消息|通知"],["集团报表","报表"],["设置","设置"]]};
function foldCategoryOf(title){
 var cats=FOLD_CATEGORIES[view];if(!cats)return title;
 var OV={members:[[/^(手动新增会员|新增会员|开卡|生日会员|会员短信|沉睡唤醒)/,"日常办理"],
   [/^会员资产/,"日常办理"],[/财务流水|流水|账务/,"财务流水"],
   [/^会员卡方案/,"会员设置"],
   [/升降级/,"等级权益"],[/^(储值套餐|会员查询)/,"日常办理"]],
  marketing:[[/团购验券|团购核销/,"券与团购"],[/企微|推广员/,"推广触达"],
   [/暗号/,"活动管理"],[/营销方案/,"活动管理"],
   [/活动效果|效果复盘/,"报表"]],
  system:[[/^(营业设置|价格参数|结账参数)/,"营业参数"],
   [/语言|主题|外观|背景壁纸/,"外观语言"]],
  store:[[/点餐|扫码点餐/,"点餐设置"],[/小程序|公众号/,"小程序设置"]]};
 var ov=OV[view]||[];
 for(var oi=0;oi<ov.length;oi++)if(ov[oi][0].test(title))return ov[oi][1];
 for(var i=0;i<cats.length;i++)
  if(new RegExp(cats[i][1]).test(title))return cats[i][0];
 /* 系统设置没匹配上的归系统维护，不能掉进最后的自定义系统 */
 return view==="system"?"系统维护":view==="data"?"营业概览":cats[cats.length-1][0]}
function __fsc105798(__fsL105795){
__fsL105795.h3=(__fsL105795.card.querySelector("h3"));
if(!__fsL105795.h3&&(view==="store"||view==="group"))return {__r:1,v:undefined};
if(!__fsL105795.h3){/* 没标题的设置卡也补一个可点标题，不许漏折 */
   __fsL105795.fb=(__fsL105795.card.querySelector("b,strong"));
   __fsL105795.ft=(__fsL105795.fb?(__fsL105795.fb.textContent||"").trim():"");
   if(__fsL105795.ft.length>24)__fsL105795.ft="";
   __fsL105795.h3=document.createElement("h3");__fsL105795.h3.textContent=__fsL105795.ft||"设置";
   __fsL105795.card.insertBefore(__fsL105795.h3,__fsL105795.card.firstChild)}
__fsL105795.headEl=(__fsL105795.h3);
if(__fsL105795.h3.parentElement&&__fsL105795.h3.parentElement!==__fsL105795.card
   &&__fsL105795.h3.parentElement.parentElement===__fsL105795.card
   &&/(^| )row( |$)/.test(__fsL105795.h3.parentElement.className||""))
   __fsL105795.headEl=__fsL105795.h3.parentElement;
__fsL105795.body=(document.createElement("div"));
__fsL105795.body.className="fold-body";
__fsL105795.n=(__fsL105795.headEl.nextSibling);__fsL105795.moved=(0);
}
function __fsc105799(__fsL105795){
while(__fsL105795.n){__fsL105795.nx=(__fsL105795.n.nextSibling);__fsL105795.body.appendChild(__fsL105795.n);__fsL105795.moved++;__fsL105795.n=__fsL105795.nx}
if(!__fsL105795.moved)return {__r:1,v:undefined};
__fsL105795.card.appendChild(__fsL105795.body);
__fsL105795.title=((__fsL105795.h3.textContent||"").trim());
__fsL105795.base=(__fsL105795.title.replace(/[0-9０-９]/g,"").trim());
__fsL105795.__up.seen[__fsL105795.base]=(__fsL105795.__up.seen[__fsL105795.base]||0)+1;
__fsL105795.key=(foldKey(__fsL105795.card,__fsL105795.title,__fsL105795.__up.seen[__fsL105795.base]-1));
__fsL105795.card._foldKey=__fsL105795.key;
__fsL105795.card.classList.add("fold-card");
__fsL105795.h3.classList.add("fold-head");
__fsL105795.mv=(document.createElement("span"));
__fsL105795.mv.className="fold-move";
__fsL105795.mv.innerHTML='<span data-fold-move="-1" title="上移">↑</span>'
   +'<span data-fold-move="1" title="下移">↓</span>';
__fsL105795.h3.appendChild(__fsL105795.mv);
__fsL105795.open=(true);
setFold(__fsL105795.card,__fsL105795.open);
__fsL105795.__up.made++
}
function __fsd105797(Lup,__this,__args,card,ci){var __fsL105795={__up:Lup,__this:__this,__args:__args};__fsL105795.card=card;__fsL105795.ci=ci;var __hs=[__fsc105798,__fsc105799];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105795);if(__o&&__o.__r)return __o.v}}
function __fsp105796(__fsL105795){return (function (card,ci){return __fsd105797(__fsL105795,this,arguments,card,ci)})}
function __fsc105800(__fsL105795){
__fsL105795._openG=(window._resGroupOpen||"日常预订");
__fsL105795._resSecGroup=({resNew:"日常预订",resList:"日常预订",resCal:"日常预订",
   resMap:"日常预订",resIdle:"日常预订",resConflict:"日常预订",resRemind:"客户管理",resCust:"客户管理",resMoney:"押金签单",
   resSalesMgr:"销售管理",resSales:"销售管理",resTask:"任务中心",
   resRisk:"客户管理",resBanquetBook:"宴会管理",resBanquetMenu:"宴会管理",resBanquetSched:"宴会管理",resBanquetFollow:"宴会管理",resInvite:"通知触达",
   resCall:"通知触达",resSms:"通知触达",resReport:"预订报表",resTableCfg:"预订设置",resCfg:"预订设置"});
$$('[id^="gapPanel-"]',__fsL105795.root).forEach(function(pn){
   var k=pn.id.replace("gapPanel-","");
   var want=k==="deposit"?"客户管理":k==="warn"?"预订设置":null;
   pn.style.display=want&&want===__fsL105795._openG?"":"none"});
__fsL105795._resSel=(window._resSel||"resMap");
if(__fsL105795._resSel==="resFront")__fsL105795._resSel=window._resSel="resMap";
$$(".res-sec",__fsL105795.root).forEach(function(sec){
   sec.style.display=sec.id===__fsL105795._resSel?"":"none";/* 页面隔离：点哪个只显哪个，日历/桌台情况各自独立 */
   if(sec.id===__fsL105795._resSel&&sec.classList.contains("fold-card"))
    setFold(sec,true)});
}
function __fsc105801(__fsL105795){
$$(".card.fold-card",__fsL105795.root).forEach(function(c){
   if(c.classList.contains("res-sec"))return;
   if(c.closest(".res-sec")){c.style.display="";setFold(c,true);return}
   var t=(c.querySelector(".fold-head")||{}).textContent||"";
   t=t.replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   if(/订金审核/.test(t)){c.style.display=(__fsL105795._resSel==="resReport"
     &&typeof reserveAccess==="function"&&reserveAccess())?"":"none";return}
   if(t.indexOf("收费模块")===0){
    /* 付费墙只在收费页出现一次，不与桌台情况/日历同屏常驻串页 */
    c.style.display=(__fsL105795._resSel==="resMap"||__fsL105795._resSel==="resCal")?"none":"";
    setFold(c,true);return}
   c.style.display="none"})
}
function __fsc105803(__fsL105795){
__fsL105795._rep2=(document.getElementById("repSec-member"));
if(__fsL105795._rep2){__fsL105795._rep2._foldCat="报表";
    __fsL105795._rep2.style.display=__fsL105795._sel==="报表"?"":"none";
    __fsL105795._mr3=(document.getElementById("memberReport"));
    if(__fsL105795._mr3&&__fsL105795._mr3.parentNode===__fsL105795.root)__fsL105795.root.insertBefore(__fsL105795._rep2,__fsL105795._mr3)}
__fsL105795._mr2=(document.getElementById("memberReport"));
if(__fsL105795._mr2)__fsL105795._mr2.style.display="none";
__fsL105795._rch2=(document.getElementById("memberRecharge"));
if(__fsL105795._rch2)__fsL105795._rch2.style.display=((__fsL105795._showCard&&__fsL105795._showCard.id==="memberPacks")
    ||window._rcInlineMemberId)?"":"none";
__fsL105795._repSubsBox=(__fsL105795.rail.querySelector('[data-fold-subs="报表"]'));
__fsL105795._repSubs=((window._repPickData&&window._repPickData.member
     &&window._repPickData.member.subs)||[]);
}
function __fsc105804(__fsL105795){
if(__fsL105795._repSubsBox&&__fsL105795._repSubs.length){
    __fsL105795._mGroups=((typeof repGroupsFor==="function")
     ?repGroupsFor("member","会员报表",__fsL105795._repSubs):[["会员报表",__fsL105795._repSubs]]);
    __fsL105795._repSubsBox.innerHTML=__fsL105795._mGroups.map(function(g){
     return '<div class="rail-group-head" style="font-weight:800;color:#7a5a24;padding:8px 4px 2px">'
      +esc(g[0])+"</div>"
      +g[1].map(function(x){
       return '<button class="cat-sub'+((repSubByCat.member||__fsL105795._repSubs[0])===x?" on":"")
        +'" data-act="rep-sub" data-cat="member" data-v="'
        +esc(x)+'"'+railAttrs(x)+">"+railLabel(x)+"</button>"}).join("")}).join("")}
}
function __fsc105806(__fsL105795){
__fsL105795.rail=(document.createElement("div"));
__fsL105795.rail.className="fold-rail";
__fsL105795.catCards=({});
if(view==="finance")FOLD_CATEGORIES.finance.forEach(function(x){__fsL105795.catCards[x[0]]=[]});
$$(".card.fold-card",__fsL105795.root).forEach(function(c){
   var t=(c.querySelector(".fold-head")||{}).textContent||"";
   t=t.replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   var cat=c.closest("#customInSystem")?"自定义系统":foldCategoryOf(t);
   c._foldCat=cat;c._foldTitle=t;
   (__fsL105795.catCards[cat]=__fsL105795.catCards[cat]||[]).push(c)});
__fsL105795._co=((FOLD_CATEGORIES[view]||[]).map(function(x){return x[0]}));
Object.keys(__fsL105795.catCards).sort(function(a,b){return __fsL105795._co.indexOf(a)-__fsL105795._co.indexOf(b)})
   .forEach(function(cat){
   var cards=__fsL105795.catCards[cat];
   var singleSame=cards.length===1
    &&railShort(cat)===railShort(cards[0]._foldTitle||"",cards[0].id);
   var b=document.createElement("button");b.className="btn fold-cat-btn";
   b.innerHTML=railLabel(cat);
   railSetAttrs(b,singleSame?cards[0]._foldTitle:cat);
   b.setAttribute("data-fold-cat",cat);
   __fsL105795.rail.appendChild(b);
   var subs=document.createElement("div");subs.className="cat-subs fold-cat-subs";
   subs.style.display="flex";subs.setAttribute("data-fold-subs",cat);
   if(!singleSame)cards.forEach(function(c){
    var sb=document.createElement("button");sb.className="cat-sub";
    sb.innerHTML=railLabel(c._foldTitle||"设置",c.id);
    railSetAttrs(sb,c._foldTitle||"设置",c.id);
    sb.setAttribute("data-fold-rail",c._foldKey);
    subs.appendChild(sb)});
   __fsL105795.rail.appendChild(subs)});
__fsL105795.root.insertBefore(__fsL105795.rail,__fsL105795.root.firstChild);
__fsL105795._sel=((window._foldCatSel||{})[view]);
__fsL105795._cats=(Object.keys(__fsL105795.catCards).sort(function(a,b){
   return __fsL105795._co.indexOf(a)-__fsL105795._co.indexOf(b)}));
}
function __fsc105807(__fsL105795){
if(!__fsL105795._sel||__fsL105795._cats.indexOf(__fsL105795._sel)<0)
   __fsL105795._sel=(view==="delivery"&&__fsL105795._cats.indexOf("订单处理")>=0)?"订单处理":__fsL105795._cats[0];
if(!window._foldCatSel)window._foldCatSel={};
window._foldCatSel[view]=__fsL105795._sel;
__fsL105795._selCards=($$(".card.fold-card",__fsL105795.root).filter(function(c){return c._foldCat===__fsL105795._sel}));
__fsL105795._keepKey=((window._foldSelKey||{})[view]);
__fsL105795._showCard=(__fsL105795._selCards.filter(function(c){return c._foldKey===__fsL105795._keepKey})[0]||__fsL105795._selCards[0]);
$$(".card.fold-card",__fsL105795.root).forEach(function(c){
   var _t=(c.querySelector("h3")||{}).textContent||"";
   c.style.display=((view==="members"||view==="finance")&&__fsL105795._sel==="报表")
    ?"none":(c===__fsL105795._showCard?"":"none");
   if(_t.indexOf("收费模块")===0&&c===__fsL105795._showCard)setFold(c,true)});
}
function __fsc105808(__fsL105795){
if(__fsL105795._showCard&&!((view==="members"||view==="finance")&&__fsL105795._sel==="报表"))
   setFold(__fsL105795._showCard,true);
Array.prototype.forEach.call(__fsL105795.rail.querySelectorAll(".fold-cat-btn"),
   function(b){var on=b.getAttribute("data-fold-cat")===__fsL105795._sel;
    b.classList.toggle("on",on);
    var ar=b.querySelector(".fold-cat-arrow");
    if(ar)ar.textContent=on?"▾":"▸"});
Array.prototype.forEach.call(__fsL105795.rail.querySelectorAll(".fold-cat-subs"),
   function(d){d.style.display=d.getAttribute("data-fold-subs")===__fsL105795._sel?"flex":"none"});
Array.prototype.forEach.call(__fsL105795.rail.querySelectorAll(".cat-sub[data-fold-rail]"),
   function(b){b.classList.toggle("on",
    !!__fsL105795._showCard&&b.getAttribute("data-fold-rail")===__fsL105795._showCard._foldKey)});
}
function __fsc105809(__fsL105795){
$$(".card",__fsL105795.root).forEach(function(c){
   if(c.classList.contains("fold-card"))return;
   if(c.id==="repSec-member"||c.id==="repSec-finance")return;
   var t=((c.querySelector("h3")||{}).textContent||"")
    .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   if(!t)return;
   var cc=c.closest("#customInSystem")?"自定义系统":foldCategoryOf(t);
   c.setAttribute("data-foldcat",cc);
   c.style.display=((view==="members"||view==="finance")&&__fsL105795._sel==="报表")
    ?"none":((cc===__fsL105795._sel&&!__fsL105795._selCards.length)?"":"none")});
}
function __fsc105810(__fsL105795){
if(view==="finance"){
   __fsL105795._finRep=(document.getElementById("repSec-finance"));
   if(__fsL105795._finRep){__fsL105795._finRep._foldCat="报表";
    __fsL105795._finRep.style.display=__fsL105795._sel==="报表"?"":"none"}
   __fsL105795._finSubs=({"报表":(window._repPickData&&window._repPickData.finance
     &&window._repPickData.finance.subs||[]).map(function(x){
      return '<button class="cat-sub" data-act="rep-sub" data-cat="finance" data-v="'
       +esc(x)+'"'+railAttrs(x)+">"+railLabel(x)+"</button>"}).join(""),
    "资金往来":'<button class="cat-sub" data-nop-page="gapPanel-cashin"'+railAttrs("缴款")+">"+railLabel("缴款")+"</button>"
     +'<button class="cat-sub" data-nop-page="gapPanel-fin"'+railAttrs("账龄·负债")+">"+railLabel("账龄·负债")+"</button>"
     +'<button class="cat-sub" data-nop-page="gap3Panel-voucher"'+railAttrs("财务凭证导出")+">"+railLabel("财务凭证导出")+"</button>",
    "成本分析":'<button class="cat-sub" data-nop-page="opsPanel-kpi"'+railAttrs("成本三条线")+">"+railLabel("成本三条线")+"</button>"});
   Object.keys(__fsL105795._finSubs).forEach(function(k){
    var bx=__fsL105795.rail.querySelector('[data-fold-subs="'+k+'"]');
    if(bx&&__fsL105795._finSubs[k])bx.innerHTML=__fsL105795._finSubs[k]});
  }
}
function __fsc105811(__fsL105795){
if(view==="members"){var __fso105805=__fsc105803(__fsL105795);if(!__fso105805)__fso105805=__fsc105804(__fsL105795);if(__fso105805&&(__fso105805.__r||__fso105805.__b||__fso105805.__c))return __fso105805;}
}
function __fsc105813(__fsL105795){
__fsL105795._subsBox=(__fsL105795._selSub.parentElement);
if(__fsL105795._subsBox===__fsL105795._rail){
      __fsL105795._nb2=(__fsL105795._selSub.nextElementSibling);
      if(!(__fsL105795._nb2&&__fsL105795._nb2.classList&&__fsL105795._nb2.classList.contains("cat-subs"))){
       __fsL105795._nb2=document.createElement("div");__fsL105795._nb2.className="cat-subs";
       __fsL105795._rail.insertBefore(__fsL105795._nb2,__fsL105795._selSub.nextSibling)}
      __fsL105795._subsBox=__fsL105795._nb2}
__fsL105795._have=(Array.prototype.map.call(
      __fsL105795._subsBox.querySelectorAll(".cat-sub"),
      function(b){return b.getAttribute("data-full")
       ||(b.textContent||"").trim()}));
__fsL105795._anchor=(__fsL105795._subsBox.contains(__fsL105795._selSub)?__fsL105795._selSub:null);
__fsL105795._titles.forEach(function(t){
      if(__fsL105795._have.indexOf(t)>=0)return;
      var nb=document.createElement("button");
      nb.className="cat-sub";nb.innerHTML=railLabel(t);
      railSetAttrs(nb,t);
      nb.setAttribute("data-card-pick",t);
      nb.setAttribute("data-card-tab",__fsL105795._tabKey);
      if(__fsL105795._selSub.getAttribute("data-act")){
       nb.setAttribute("data-act",__fsL105795._selSub.getAttribute("data-act"));
       nb.setAttribute("data-v",__fsL105795._selSub.getAttribute("data-v")||"")}
      if(__fsL105795._anchor)__fsL105795._subsBox.insertBefore(nb,__fsL105795._anchor.nextSibling);
      else __fsL105795._subsBox.appendChild(nb);
      __fsL105795._anchor=nb});
}
function __fsc105814(__fsL105795){
Array.prototype.forEach.call(__fsL105795._subsBox.querySelectorAll(".cat-sub"),
      function(b){
       var t=b.getAttribute("data-full")||(b.textContent||"").trim();
       if(__fsL105795._titles.indexOf(t)>=0)
        b.classList.toggle("on",t===__fsL105795._pick)});
if(__fsL105795._selSub.classList.contains("rail-merged")){
      __fsL105795._st=(__fsL105795._selSub.getAttribute("data-full")||"");
      if(__fsL105795._titles.indexOf(__fsL105795._st)>=0)
       __fsL105795._selSub.classList.toggle("on",__fsL105795._st===__fsL105795._pick)}
if(__fsL105795._pick!==__fsL105795._titles[0]&&__fsL105795._selSub
      &&__fsL105795._titles.indexOf(__fsL105795._selSub.getAttribute("data-full")||"")<0)
      __fsL105795._selSub.classList.remove("on")
}
function __fsc105816(__fsL105795){
__fsL105795._selSub=(__fsL105795._rail.querySelector(".cat-sub.on"));
__fsL105795._tabKey=(view+"|"+(__fsL105795._selSub?__fsL105795._selSub.getAttribute("data-v"):""));
if(!window._cardPick)window._cardPick={};
if(window._cardPickPending&&__fsL105795._titles.indexOf(window._cardPickPending)>=0)
     window._cardPick[__fsL105795._tabKey]=window._cardPickPending;
window._cardPickPending=null;
__fsL105795._pick=(window._cardPick[__fsL105795._tabKey]);
if(__fsL105795._titles.indexOf(__fsL105795._pick)<0)__fsL105795._pick=__fsL105795._titles[0];
window._cardPick[__fsL105795._tabKey]=__fsL105795._pick;
__fsL105795._cards.forEach(function(c,i){
     c.style.display=__fsL105795._titles[i]===__fsL105795._pick?"":"none";setFold(c,true)});
if(__fsL105795._selSub){var __fso105815=__fsc105813(__fsL105795);if(!__fso105815)__fso105815=__fsc105814(__fsL105795);if(__fso105815&&(__fso105815.__r||__fso105815.__b||__fso105815.__c))return __fso105815;}
}
function __fsc105818(__fsL105795){
__fsL105795._cards=($$(".card.fold-card",__fsL105795._main).filter(function(c){
    return !c.parentElement.closest(".card.fold-card")
     &&!c.hasAttribute("data-keep-visible")}));
__fsL105795._titles=(__fsL105795._cards.map(function(c){
    return ((c.querySelector(".fold-head")||{}).textContent||"")
     .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()}));
if(__fsL105795._cards.length>1&&__fsL105795._titles.every(function(t){return t})){var __fso105817=__fsc105816(__fsL105795);if(__fso105817&&(__fso105817.__r||__fso105817.__b||__fso105817.__c))return __fso105817;}
}
function __fsc105820(__fsL105795){
__fsL105795._rail=(__fsL105795.root.querySelector(".mod-layout>.cat-rail"));
__fsL105795._main=(__fsL105795.root.querySelector(".mod-layout>.mod-main"));
if(__fsL105795._rail&&__fsL105795._main){var __fso105819=__fsc105818(__fsL105795);if(__fso105819&&(__fso105819.__r||__fso105819.__b||__fso105819.__c))return __fso105819;}
}
function __fsc105824(__fsL105795){
__fsL105795.rec=(__fsL105795.__up._cpCache[__fsL105795.hl]);
__fsL105795.headBtn=(__fsL105795.__up._cpBtns.filter(function(b){
     return __fsL105795.__up._cpIsHead(b)&&__fsL105795.__up._cpLabel(b)===__fsL105795.hl})[0]);
if(!__fsL105795.headBtn)return {__r:1,v:undefined};
__fsL105795.box=(__fsL105795.headBtn.nextElementSibling);
if(!(__fsL105795.box&&__fsL105795.box.classList&&__fsL105795.box.classList.contains("cat-subs"))){
     __fsL105795.box=document.createElement("div");__fsL105795.box.className="cat-subs";
     __fsL105795.__up._cpRail.insertBefore(__fsL105795.box,__fsL105795.headBtn.nextSibling)}
__fsL105795.anchor=(__fsL105795.box?Array.prototype.filter.call(
      __fsL105795.box.querySelectorAll(".cat-sub"),function(b){
       return __fsL105795.__up._cpLabel(b)===__fsL105795.rec.selLabel})[0]:__fsL105795.headBtn);
if(__fsL105795.box&&!__fsL105795.anchor)__fsL105795.anchor=null;
}
function __fsc105825(__fsL105795){
__fsL105795.rec.titles.forEach(function(t){
     var exists=Array.prototype.some.call(
      (__fsL105795.box||__fsL105795.__up._cpRail).querySelectorAll(".cat-sub"),function(b){
       return __fsL105795.__up._cpLabel(b)===t
        &&(!__fsL105795.box||b.closest(".cat-subs")===__fsL105795.box)
        &&(__fsL105795.box||__fsL105795.__up._cpHeadOf(b)===__fsL105795.headBtn)});
     if(exists)return;
     var nb=document.createElement("button");
     nb.className="cat-sub";nb.innerHTML=railLabel(t);
     railSetAttrs(nb,t);
     nb.setAttribute("data-card-pick",t);
     nb.setAttribute("data-card-tab",__fsL105795.rec.tabKey);
     if(__fsL105795.rec.act){nb.setAttribute("data-act",__fsL105795.rec.act);
      nb.setAttribute("data-v",__fsL105795.rec.v)}
     if(__fsL105795.anchor&&__fsL105795.box.contains(__fsL105795.anchor))
      __fsL105795.box.insertBefore(nb,__fsL105795.anchor.nextSibling);
     else __fsL105795.box.appendChild(nb);
     __fsL105795.anchor=nb})
}
function __fsd105823(Lup,__this,__args,hl){var __fsL105795={__up:Lup,__this:__this,__args:__args};__fsL105795.hl=hl;var __hs=[__fsc105824,__fsc105825];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105795);if(__o&&__o.__r)return __o.v}}
function __fsp105822(__fsL105795){return (function (hl){return __fsd105823(__fsL105795,this,arguments,hl)})}
function __fsc105826(__fsL105795){
if(!window._cardPickSubs)window._cardPickSubs={};
__fsL105795._cpCache=(window._cardPickSubs[view]
    ||(window._cardPickSubs[view]={}));
__fsL105795._cpBtns=(Array.prototype.slice.call(__fsL105795._cpRail.querySelectorAll("button")));
__fsL105795._cpIsHead=(function(b){return !(b.classList.contains("cat-sub")
     &&!b.classList.contains("rail-merged"))});
__fsL105795._cpLabel=(function(b){return b.getAttribute("data-full")
     ||railFull(b.textContent)});
__fsL105795._cpHeadOf=(function(b){
    for(__fsL105795.i=(__fsL105795._cpBtns.indexOf(b));__fsL105795.i>=0;__fsL105795.i--)
     if(__fsL105795._cpIsHead(__fsL105795._cpBtns[__fsL105795.i]))return __fsL105795._cpBtns[__fsL105795.i];return null});
}
function __fsc105827(__fsL105795){
if(typeof __fsL105795._cards!=="undefined"&&__fsL105795._cards.length>1
    &&typeof __fsL105795._titles!=="undefined"&&__fsL105795._titles.every(function(t){return t})){
    __fsL105795._cpSel=(__fsL105795._cpRail.querySelector(".cat-sub.on"));
    __fsL105795._cpHead=(__fsL105795._cpSel?__fsL105795._cpHeadOf(__fsL105795._cpSel):null);
    if(__fsL105795._cpSel&&__fsL105795._cpHead)
     __fsL105795._cpCache[__fsL105795._cpLabel(__fsL105795._cpHead)]={titles:__fsL105795._titles.slice(),
      act:__fsL105795._cpSel.getAttribute("data-act")||"",
      v:__fsL105795._cpSel.getAttribute("data-v")||"",
      tabKey:view+"|"+(__fsL105795._cpSel.getAttribute("data-v")||""),
      selLabel:__fsL105795._cpLabel(__fsL105795._cpSel)}}
void((Object.keys(__fsL105795._cpCache)).forEach(__fsp105822(__fsL105795)));
}
function __fsc105829(__fsL105795){
__fsL105795._cpRail=(__fsL105795.root.querySelector(".mod-layout>.cat-rail"));
if(__fsL105795._cpRail&&view!=="miniapp"&&view!=="reserve"){var __fso105828=__fsc105826(__fsL105795);if(!__fso105828)__fso105828=__fsc105827(__fsL105795);if(__fso105828&&(__fso105828.__r||__fso105828.__b||__fso105828.__c))return __fso105828;}
}
function __fsc105833(__fsL105795){
if(view==="devices"||view==="tools")return {__r:1,v:undefined};
if(!FOLD_VIEWS[view])return {__r:1,v:undefined};
__fsL105795.root=($("#view"));
if(!__fsL105795.root)return {__r:1,v:undefined};
__fsL105795.cards=($$(".card",__fsL105795.root).filter(function(c){
  if(c.id&&c.id.indexOf("repSec-")===0)return false;
  if(c.id==="mini2Card"||c.id==="dbCard")return false;
  return Array.prototype.some.call(c.children,function(x){
   return x.tagName==="H3"||(x.classList&&x.classList.contains("row")
    &&x.querySelector(":scope > h3"))})}));
__fsL105795.seen=({});__fsL105795.made=(0);
void((__fsL105795.cards).forEach(__fsp105796(__fsL105795)));
}
function __fsc105834(__fsL105795){
if(S.foldOrder&&Array.isArray(S.foldOrder[view])){
  __fsL105795.ord=(S.foldOrder[view]);
  __fsL105795.byKey=({});
  $$(".card.fold-card",__fsL105795.root).forEach(function(c){__fsL105795.byKey[c._foldKey]=c});
  __fsL105795.ord.forEach(function(k){if(__fsL105795.byKey[k])(view==="miniapp"
   ?(__fsL105795.root.querySelector(".miniapp-main")||__fsL105795.root):__fsL105795.root).appendChild(__fsL105795.byKey[k])})}
if(view==="reserve"){var __fso105802=__fsc105800(__fsL105795);if(!__fso105802)__fso105802=__fsc105801(__fsL105795);if(__fso105802&&(__fso105802.__r||__fso105802.__b||__fso105802.__c))return __fso105802;}
}
function __fsc105835(__fsL105795){
if(__fsL105795.made&&FOLD_CATEGORIES[view]&&!__fsL105795.root.querySelector(":scope > .cat-rail")&&!__fsL105795.root.querySelector(":scope > .res-menu-tabs")&&!__fsL105795.root.querySelector(":scope > .mod-layout")){var __fso105812=__fsc105806(__fsL105795);if(!__fso105812)__fso105812=__fsc105807(__fsL105795);if(!__fso105812)__fso105812=__fsc105808(__fsL105795);if(!__fso105812)__fso105812=__fsc105809(__fsL105795);if(!__fso105812)__fso105812=__fsc105810(__fsL105795);if(!__fso105812)__fso105812=__fsc105811(__fsL105795);if(__fso105812&&(__fso105812.__r||__fso105812.__b||__fso105812.__c))return __fso105812;}
}
function __fsc105836(__fsL105795){
if(__fsL105795.made&&view!=="miniapp"&&view!=="reserve"){var __fso105821=__fsc105820(__fsL105795);if(__fso105821&&(__fso105821.__r||__fso105821.__b||__fso105821.__c))return __fso105821;}
}
function __fsc105837(__fsL105795){
try{var __fso105830=__fsc105829(__fsL105795);if(__fso105830&&(__fso105830.__r||__fso105830.__b||__fso105830.__c))return __fso105830;}catch(__fse105831){__fsL105795._cpErr=__fse105831;var __fso105832=undefined(__fsL105795);if(__fso105832&&(__fso105832.__r||__fso105832.__b||__fso105832.__c))return __fso105832;}
}
function collapseSettingCards(){var __fsL105795={__this:this,__args:arguments};var __hs=[__fsc105833,__fsc105834,__fsc105835,__fsc105836,__fsc105837];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105795);if(__o&&__o.__r)return __o.v}}


