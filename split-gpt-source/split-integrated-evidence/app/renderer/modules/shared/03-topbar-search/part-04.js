/* split-deep2: modules/shared/03-topbar-search.js 第2350-2964行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 所有框里文字自适应（罗夏2026-12-19）：量实际宽度，超出框内边距就缩字，
   最小9px保可读；长文>28字不缩、靠换行；重渲染/缩放自动重测，可长可缩 */
function fitBoxText(){
 try{
  var _fmin=9;
  var boxes=document.querySelectorAll(".info-grid>div,.kpi .card,.ap-metric,.link-card,.wx-day,.field-cfg-row,.rc-tier,.ba-cur,.upg-ver,.upg-state,.ver-opt,.mem-jump button");
  boxes.forEach(function(box){
   var br=box.getBoundingClientRect();if(!(br.width>40))return;
   var cs=getComputedStyle(box);
   var padL=parseFloat(cs.paddingLeft||0),padR=parseFloat(cs.paddingRight||0);
   box.querySelectorAll(".l,.v,b,strong,span,small").forEach(function(el){
    if(el.querySelector("input,select,textarea,button,img"))return;
    var t=(el.textContent||"").trim();if(!t)return;
    if(t.length>28){if(el.tagName==="B")box.classList.add("fit-stack");return}
    if(el.tagName==="B")el.style.whiteSpace="nowrap";
    if(el.dataset.fitBox)el.style.fontSize="";
    for(var i=0;i<4;i++){
     var r=el.getBoundingClientRect();if(!(r.width>0))break;
     br=box.getBoundingClientRect();
     var limit=br.right-padR;
     var overR=r.right-limit,overS=el.scrollWidth-el.clientWidth;
     if(overR<=1&&overS<=1)break;
     var avail,need;
     if(overS>overR){avail=el.clientWidth;need=el.scrollWidth}
     else{avail=limit-r.left;need=r.width}
     var fs=parseFloat(getComputedStyle(el).fontSize)||14;
     var nf=avail>0?Math.max(_fmin,Math.floor(fs*avail/need*10)/10) :_fmin;
     if(nf<11&&el.tagName==="B"&&box.parentElement&&box.parentElement.classList.contains("info-grid")
        &&!box.classList.contains("fit-stack")){
      box.classList.add("fit-stack");el.style.fontSize="";continue}
     if(!(avail>24))break;
     if(nf<=_fmin&&el.tagName==="B"&&box.classList.contains("fit-stack")&&!box.classList.contains("fit-wrap")){
      box.classList.add("fit-wrap");el.style.fontSize="";continue}
     if(nf>=fs)break;
     el.style.fontSize=nf+"px";el.dataset.fitBox="1";
     if(nf<=_fmin)break;
    }})});
  document.querySelectorAll(".btn,.cat-btn,.cat-sub").forEach(function(el){
   if(el.id==="bellBtn"||el.id==="termTopBtn"){el.style.fontSize="";return}
   if(el.dataset.fitBox)el.style.fontSize="";
   if(!(el.clientWidth>30))return;
   for(var i=0;i<3;i++){
    var cs2=getComputedStyle(el);
    var avail=el.clientWidth-parseFloat(cs2.paddingLeft||0)-parseFloat(cs2.paddingRight||0);
    var need=el.scrollWidth-parseFloat(cs2.paddingLeft||0)-parseFloat(cs2.paddingRight||0);
    if(!(avail>20)||need<=avail+1)break;
    var fs=parseFloat(cs2.fontSize)||14;
    var nf=Math.max(_fmin,Math.floor(fs*avail/need*10)/10);
    if(nf>=fs)break;
    el.style.fontSize=nf+"px";el.dataset.fitBox="1";
    if(nf<=_fmin)break}});
 }catch(e){}}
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
function renderInner(){creditNormalizeBills(); /* 实收口径：paid 不含挂账，先归一化再算任何页 */
 if(view==="supply"){view="group";grpTab="supply"}
 if(!window._roleTrapFixed){window._roleTrapFixed=1;
  try{if(S.sec&&S.sec.role&&S.sec.role!=="集团总经理"&&!_rolePreview){
   S.sec.role="集团总经理";save()}}catch(e){}}
 try{if(typeof rangeSyncCtx==="function")rangeSyncCtx()}catch(_e){}
 if(view==="custom"){view="system";
  if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel.system="自定义系统"}
 try{applyNameBg()}catch(_e){}
 /* 同一页面点选重渲染：记住当前单独页和滚动位置，选完停在原地不跳别的页面 */
 var _sameView=window._lastRenderView===view;
 if(!_sameView&&window._dishKbOpen)window._dishKbOpen={}; /* 换页进来搜菜键盘默认收起 */
 var _keepScroll=_sameView&&viewEl()
  ?(window._stayView===view&&window._stayScroll!=null
    ?window._stayScroll:viewEl().scrollTop):null;
 var _paneScroll=_sameView?$$("#view .order-main,#view .order-side,#view .orderwrap>.card.cart,#view .cart-scroll").map(function(e){return e.scrollTop}):null;
 if(_sameView){var _visCards=$$("#view .card.fold-card").filter(function(c){
   return c.style.display!=="none"&&c.offsetParent!==null&&c._foldKey});
  var _visCat=(window._foldCatSel||{})[view];
  var _lockKey=(window._foldSelKey||{})[view];
  var _vis=_visCards.filter(function(c){return c._foldKey===_lockKey})[0]
   ||_visCards.filter(function(c){return c._foldCat===_visCat
    &&((c.querySelector("h3")||{}).textContent||"").indexOf("收费模块")!==0})[0]
   ||_visCards[0];
  if(_vis){if(!window._foldSelKey)window._foldSelKey={};
   window._foldSelKey[view]=_vis._foldKey}}
 var _snap=sgSnapForm();
 applyTheme();renderLangBar();renderNav();tick();
 checkStoreDisable();applyBrand();applyTopLayout();
 document.body.classList.toggle("joinmode",view==="join");
 document.body.classList.toggle("applymode",view==="apply");
 document.body.classList.toggle("loginmode",
  !merchantLoggedStore()&&view!=="join"&&view!=="apply");
 if(!merchantLoggedStore()&&view!=="join"&&view!=="apply"){
  $("#view").classList.remove("nop-has-rail");
  $("#view").innerHTML=vLogin();try{winTabsSync()}catch(_e){}applyRetailTerms(document.body);try{applyUiLang()}catch(e){}save();return}
 document.body.classList.toggle("bizmode",view==="biz"||view==="fast");
 document.body.classList.toggle("tablesel",view==="biz"&&!curTable);
 var cs=currentStore(),csState=storeState(cs);
 if(storeLocked()){view="home";curTable=null;mergeMode="";mergeSel=[];
  document.body.classList.remove("bizmode")}
 if(cs&&cs.disabledModules&&cs.disabledModules.indexOf(view)>=0
  &&view!=="system"&&view!=="group"&&view!=="apply"){
  document.body.classList.remove("bizmode");
  $("#view").innerHTML=disabledPage("「"+(MODULE_VIEWS[view]||view)+"」功能已停用",cs);
  renderNav();tick();applyRetailTerms(document.body);try{applyUiLang()}catch(e){}save();return}
 if(typeof secCan==="function"&&!secCan(view)){
  $("#view").innerHTML='<div class="card" style="padding:34px;text-align:center">'
   +'<h3>当前身份无权进入这个模块</h3><p class="muted">请集团总经理在「安全防护 → 权限校验」里调整权限。</p>'
   +'<div class="row" style="justify-content:center"><button class="btn pri" data-act="go" data-v="security">去安全防护</button>'
   +'<button class="btn" data-act="go" data-v="home">返回首页</button></div></div>';
  renderNav();tick();applyRetailTerms(document.body);try{applyUiLang()}catch(e){}save();return}
 var fn={home:vHome,join:vJoin,reserve:function(){return vReserve()+gap8Html("reserve")},smart:vSmart,waiter:vWaiter,service:vService,remote:vRemote,biz:vBiz,fast:vFast,bills:vBills,holds:vHolds,call:vCall,data:vData,reports:vReports,finance:vFinance,marketing:function(){return vMarketing()+repSectionHtml("marketing","营销报表",
   ["活动效果","优惠券","团购核销","渠道效果"])},
  members:function(){return vMembers()+gap8Html("members")+repSectionHtml("member","会员报表",
   ["会员概览","分门店对比","会员入会报表","新增会员","来源渠道","开卡排行",
    "会员储值报表","储值积分流水","积分报表","优惠券报表","权益卡礼品卡",
    "跨店券结算","会员活动效果","复购分析","RFM分群","标签人群",
    "会员消费排行","会员画像","会员信息报表","会员交易报表",
    "等级分布","升降级记录","生日会员","来源渠道吸粉表","会员卡年费记录表","会员日变动表","会员卡消费监控表","开卡充值业绩表","优惠券订单抵用表"])},
  delivery:function(){return vDelivery()+repSectionHtml("delivery","外卖报表",
   ["外卖汇总","平台对比","外卖菜品","退款拒单"])},
  stock:function(){var _sh=vStock();return stockTab==="set"?_sh+gap8Html("stock"):_sh},printers:function(){return vPrinters()+gap8Html("print")},devices:vDevices,monitor:vMonitor,tools:vTools,group:function(){return vGroup()},apply:vApply,store:function(){return vStore()+gap8Html("store")},miniapp:vMiniapp,system:vSystem,boss:vBoss,custom:vCustom,bakery:vBakery,people:vPeople,chat:vChat,supply:vSupply,security:vSecurity}[view]||vBiz;
 $("#view").innerHTML=fn();try{formatReportTables()}catch(_e){}collapseSettingCards();centerRailSel();try{winTabsSync()}catch(_e){}try{applyMenuPools();menuObserve()}catch(_e){}sgRestoreForm(_snap);if(view==="system")try{dbInfoFill()}catch(_e){}renderQrs();applyRetailTerms(document.body);try{applyUiLang()}catch(e){}save();if(view==="chat"||view==="group"){try{cxBindChatInputs()}catch(e){}}
 if(typeof cxSosPopupCheck==="function")cxSosPopupCheck();
 window._lastRenderView=view;
 requestAnimationFrame(function(){try{fitTableCards()}catch(e){}islMeasureAll()});
 if(_paneScroll)$$("#view .order-main,#view .order-side,#view .orderwrap>.card.cart,#view .cart-scroll").forEach(function(e,i){e.scrollTop=_paneScroll[i]||0});
 if(_keepScroll!=null&&viewEl())viewEl().scrollTop=_keepScroll}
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
function collapseSettingCards(){
 if(view==="devices"||view==="tools")return;
 if(!FOLD_VIEWS[view])return;
 var root=$("#view");if(!root)return;
 var cards=$$(".card",root).filter(function(c){
  if(c.id&&c.id.indexOf("repSec-")===0)return false;
  if(c.id==="mini2Card"||c.id==="dbCard")return false;
  return Array.prototype.some.call(c.children,function(x){
   return x.tagName==="H3"||(x.classList&&x.classList.contains("row")
    &&x.querySelector(":scope > h3"))})});
 var seen={},made=0;
 cards.forEach(function(card,ci){
  var h3=card.querySelector("h3");
  if(!h3&&(view==="store"||view==="group"))return;/* KPI/数据卡不折叠不补假标题 */
  if(!h3){/* 没标题的设置卡也补一个可点标题，不许漏折 */
   var fb=card.querySelector("b,strong");
   var ft=fb?(fb.textContent||"").trim():"";
   if(ft.length>24)ft="";
   h3=document.createElement("h3");h3.textContent=ft||"设置";
   card.insertBefore(h3,card.firstChild)}
  var headEl=h3;
  if(h3.parentElement&&h3.parentElement!==card
   &&h3.parentElement.parentElement===card
   &&/(^| )row( |$)/.test(h3.parentElement.className||""))
   headEl=h3.parentElement;
  var body=document.createElement("div");body.className="fold-body";
  var n=headEl.nextSibling,moved=0;
  while(n){var nx=n.nextSibling;body.appendChild(n);moved++;n=nx}
  if(!moved)return;
  card.appendChild(body);
  var title=(h3.textContent||"").trim();
  var base=title.replace(/[0-9０-９]/g,"").trim();
  seen[base]=(seen[base]||0)+1;
  var key=foldKey(card,title,seen[base]-1);
  card._foldKey=key;card.classList.add("fold-card");
  h3.classList.add("fold-head");
  var mv=document.createElement("span");mv.className="fold-move";
  mv.innerHTML='<span data-fold-move="-1" title="上移">↑</span>'
   +'<span data-fold-move="1" title="下移">↓</span>';
  h3.appendChild(mv);
  var open=true;/* 直接显示，不折叠 */
  setFold(card,open);made++});
 if(S.foldOrder&&Array.isArray(S.foldOrder[view])){
  var ord=S.foldOrder[view];
  var byKey={};
  $$(".card.fold-card",root).forEach(function(c){byKey[c._foldKey]=c});
  ord.forEach(function(k){if(byKey[k])(view==="miniapp"
   ?(root.querySelector(".miniapp-main")||root):root).appendChild(byKey[k])})}
 if(view==="reserve"){
  var _openG=window._resGroupOpen||"日常预订";
  var _resSecGroup={resNew:"日常预订",resList:"日常预订",resCal:"日常预订",
   resMap:"日常预订",resIdle:"日常预订",resConflict:"日常预订",resRemind:"客户管理",resCust:"客户管理",resMoney:"押金签单",
   resSalesMgr:"销售管理",resSales:"销售管理",resTask:"任务中心",
   resRisk:"客户管理",resBanquetBook:"宴会管理",resBanquetMenu:"宴会管理",resBanquetSched:"宴会管理",resBanquetFollow:"宴会管理",resInvite:"通知触达",
   resCall:"通知触达",resSms:"通知触达",resReport:"预订报表",resTableCfg:"预订设置",resCfg:"预订设置"};
  $$('[id^="gapPanel-"]',root).forEach(function(pn){
   var k=pn.id.replace("gapPanel-","");
   var want=k==="deposit"?"客户管理":k==="warn"?"预订设置":null;
   pn.style.display=want&&want===_openG?"":"none"});
  var _resSel=window._resSel||"resMap";if(_resSel==="resFront")_resSel=window._resSel="resMap";/* 旧迎宾页已并入桌台情况 */
  $$(".res-sec",root).forEach(function(sec){
   sec.style.display=sec.id===_resSel?"":"none";/* 页面隔离：点哪个只显哪个，日历/桌台情况各自独立 */
   if(sec.id===_resSel&&sec.classList.contains("fold-card"))
    setFold(sec,true)});
  $$(".card.fold-card",root).forEach(function(c){
   if(c.classList.contains("res-sec"))return;
   if(c.closest(".res-sec")){c.style.display="";setFold(c,true);return}
   var t=(c.querySelector(".fold-head")||{}).textContent||"";
   t=t.replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   if(/订金审核/.test(t)){c.style.display=(_resSel==="resReport"
     &&typeof reserveAccess==="function"&&reserveAccess())?"":"none";return}
   if(t.indexOf("收费模块")===0){
    /* 付费墙只在收费页出现一次，不与桌台情况/日历同屏常驻串页 */
    c.style.display=(_resSel==="resMap"||_resSel==="resCal")?"none":"";
    setFold(c,true);return}
   c.style.display="none"}) }
 if(made&&FOLD_CATEGORIES[view]&&!root.querySelector(":scope > .cat-rail")&&!root.querySelector(":scope > .res-menu-tabs")&&!root.querySelector(":scope > .mod-layout")){
  var rail=document.createElement("div");rail.className="fold-rail";
  var catCards={};
  if(view==="finance")FOLD_CATEGORIES.finance.forEach(function(x){catCards[x[0]]=[]});
  $$(".card.fold-card",root).forEach(function(c){
   var t=(c.querySelector(".fold-head")||{}).textContent||"";
   t=t.replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   var cat=c.closest("#customInSystem")?"自定义系统":foldCategoryOf(t);
   c._foldCat=cat;c._foldTitle=t;
   (catCards[cat]=catCards[cat]||[]).push(c)});
  var _co=(FOLD_CATEGORIES[view]||[]).map(function(x){return x[0]});
  Object.keys(catCards).sort(function(a,b){return _co.indexOf(a)-_co.indexOf(b)})
   .forEach(function(cat){
   var cards=catCards[cat];
   var singleSame=cards.length===1
    &&railShort(cat)===railShort(cards[0]._foldTitle||"",cards[0].id);
   var b=document.createElement("button");b.className="btn fold-cat-btn";
   b.innerHTML=railLabel(cat);
   railSetAttrs(b,singleSame?cards[0]._foldTitle:cat);
   b.setAttribute("data-fold-cat",cat);
   rail.appendChild(b);
   var subs=document.createElement("div");subs.className="cat-subs fold-cat-subs";
   subs.style.display="flex";subs.setAttribute("data-fold-subs",cat);
   if(!singleSame)cards.forEach(function(c){
    var sb=document.createElement("button");sb.className="cat-sub";
    sb.innerHTML=railLabel(c._foldTitle||"设置",c.id);
    railSetAttrs(sb,c._foldTitle||"设置",c.id);
    sb.setAttribute("data-fold-rail",c._foldKey);
    subs.appendChild(sb)});
   rail.appendChild(subs)});
  root.insertBefore(rail,root.firstChild);
  var _sel=(window._foldCatSel||{})[view];
  var _cats=Object.keys(catCards).sort(function(a,b){
   return _co.indexOf(a)-_co.indexOf(b)});
  if(!_sel||_cats.indexOf(_sel)<0)
   _sel=(view==="delivery"&&_cats.indexOf("订单处理")>=0)?"订单处理":_cats[0];
  if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=_sel;
  var _selCards=$$(".card.fold-card",root).filter(function(c){return c._foldCat===_sel});
  /* 点选后重渲染停在刚才那张单独页，不跳回分类第一张 */
  var _keepKey=(window._foldSelKey||{})[view];
  var _showCard=_selCards.filter(function(c){return c._foldKey===_keepKey})[0]||_selCards[0];
  $$(".card.fold-card",root).forEach(function(c){
   var _t=(c.querySelector("h3")||{}).textContent||"";
   c.style.display=((view==="members"||view==="finance")&&_sel==="报表")
    ?"none":(c===_showCard?"":"none");
   if(_t.indexOf("收费模块")===0&&c===_showCard)setFold(c,true)});
  if(_showCard&&!((view==="members"||view==="finance")&&_sel==="报表"))
   setFold(_showCard,true);
  Array.prototype.forEach.call(rail.querySelectorAll(".fold-cat-btn"),
   function(b){var on=b.getAttribute("data-fold-cat")===_sel;
    b.classList.toggle("on",on);
    var ar=b.querySelector(".fold-cat-arrow");
    if(ar)ar.textContent=on?"▾":"▸"});
  Array.prototype.forEach.call(rail.querySelectorAll(".fold-cat-subs"),
   function(d){d.style.display=d.getAttribute("data-fold-subs")===_sel?"flex":"none"});
  Array.prototype.forEach.call(rail.querySelectorAll(".cat-sub[data-fold-rail]"),
   function(b){b.classList.toggle("on",
    !!_showCard&&b.getAttribute("data-fold-rail")===_showCard._foldKey)});
  $$(".card",root).forEach(function(c){
   if(c.classList.contains("fold-card"))return;
   if(c.id==="repSec-member"||c.id==="repSec-finance")return;
   var t=((c.querySelector("h3")||{}).textContent||"")
    .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   if(!t)return;
   var cc=c.closest("#customInSystem")?"自定义系统":foldCategoryOf(t);
   c.setAttribute("data-foldcat",cc);
   c.style.display=((view==="members"||view==="finance")&&_sel==="报表")
    ?"none":((cc===_sel&&!_selCards.length)?"":"none")});
  if(view==="finance"){
   var _finRep=document.getElementById("repSec-finance");
   if(_finRep){_finRep._foldCat="报表";
    _finRep.style.display=_sel==="报表"?"":"none"}
   var _finSubs={"报表":(window._repPickData&&window._repPickData.finance
     &&window._repPickData.finance.subs||[]).map(function(x){
      return '<button class="cat-sub" data-act="rep-sub" data-cat="finance" data-v="'
       +esc(x)+'"'+railAttrs(x)+">"+railLabel(x)+"</button>"}).join(""),
    "资金往来":'<button class="cat-sub" data-nop-page="gapPanel-cashin"'+railAttrs("缴款")+">"+railLabel("缴款")+"</button>"
     +'<button class="cat-sub" data-nop-page="gapPanel-fin"'+railAttrs("账龄·负债")+">"+railLabel("账龄·负债")+"</button>"
     +'<button class="cat-sub" data-nop-page="gap3Panel-voucher"'+railAttrs("财务凭证导出")+">"+railLabel("财务凭证导出")+"</button>",
    "成本分析":'<button class="cat-sub" data-nop-page="opsPanel-kpi"'+railAttrs("成本三条线")+">"+railLabel("成本三条线")+"</button>"};
   Object.keys(_finSubs).forEach(function(k){
    var bx=rail.querySelector('[data-fold-subs="'+k+'"]');
    if(bx&&_finSubs[k])bx.innerHTML=_finSubs[k]});
  }
  if(view==="members"){
   var _rep2=document.getElementById("repSec-member");
   if(_rep2){_rep2._foldCat="报表";
    _rep2.style.display=_sel==="报表"?"":"none";
    var _mr3=document.getElementById("memberReport");
    if(_mr3&&_mr3.parentNode===root)root.insertBefore(_rep2,_mr3)}
   var _mr2=document.getElementById("memberReport");
   if(_mr2)_mr2.style.display="none";
   var _rch2=document.getElementById("memberRecharge");
   /* 储值卡只跟储值页（储值套餐）或开卡后储值时出现，不置顶混排 */
   if(_rch2)_rch2.style.display=((_showCard&&_showCard.id==="memberPacks")
    ||window._rcInlineMemberId)?"":"none";
   var _repSubsBox=rail.querySelector('[data-fold-subs="报表"]');
   var _repSubs=(window._repPickData&&window._repPickData.member
     &&window._repPickData.member.subs)||[];
   if(_repSubsBox&&_repSubs.length){
    var _mGroups=(typeof repGroupsFor==="function")
     ?repGroupsFor("member","会员报表",_repSubs):[["会员报表",_repSubs]];
    _repSubsBox.innerHTML=_mGroups.map(function(g){
     return '<div class="rail-group-head" style="font-weight:800;color:#7a5a24;padding:8px 4px 2px">'
      +esc(g[0])+"</div>"
      +g[1].map(function(x){
       return '<button class="cat-sub'+((repSubByCat.member||_repSubs[0])===x?" on":"")
        +'" data-act="rep-sub" data-cat="member" data-v="'
        +esc(x)+'"'+railAttrs(x)+">"+railLabel(x)+"</button>"}).join("")}).join("")}}
}
 /* 双名菜单：一个菜单里有两张带名字的卡，两个名字都列到同一分类下面，
    点哪个只显示哪个，内容直接显示（罗夏 2026-12-19） */
 if(made&&view!=="miniapp"&&view!=="reserve"){
  var _rail=root.querySelector(".mod-layout>.cat-rail");
  var _main=root.querySelector(".mod-layout>.mod-main");
  if(_rail&&_main){
   var _cards=$$(".card.fold-card",_main).filter(function(c){
    return !c.parentElement.closest(".card.fold-card")
     &&!c.hasAttribute("data-keep-visible")});
   var _titles=_cards.map(function(c){
    return ((c.querySelector(".fold-head")||{}).textContent||"")
     .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()});
   if(_cards.length>1&&_titles.every(function(t){return t})){
    var _selSub=_rail.querySelector(".cat-sub.on");
    var _tabKey=view+"|"+(_selSub?_selSub.getAttribute("data-v"):"");
    if(!window._cardPick)window._cardPick={};
    if(window._cardPickPending&&_titles.indexOf(window._cardPickPending)>=0)
     window._cardPick[_tabKey]=window._cardPickPending;
    window._cardPickPending=null;
    var _pick=window._cardPick[_tabKey];
    if(_titles.indexOf(_pick)<0)_pick=_titles[0];
    window._cardPick[_tabKey]=_pick;
    _cards.forEach(function(c,i){
     c.style.display=_titles[i]===_pick?"":"none";setFold(c,true)});
    /* 缺的名字补进当前分类下面（紧跟当前子项），已有的名字就是它本身 */
    if(_selSub){
     var _subsBox=_selSub.parentElement;
     /* 合并大类（子项即大类）卡名子项进子项盒，组边界距才拉得开 */
     if(_subsBox===_rail){
      var _nb2=_selSub.nextElementSibling;
      if(!(_nb2&&_nb2.classList&&_nb2.classList.contains("cat-subs"))){
       _nb2=document.createElement("div");_nb2.className="cat-subs";
       _rail.insertBefore(_nb2,_selSub.nextSibling)}
      _subsBox=_nb2}
     var _have=Array.prototype.map.call(
      _subsBox.querySelectorAll(".cat-sub"),
      function(b){return b.getAttribute("data-full")
       ||(b.textContent||"").trim()});
     var _anchor=_subsBox.contains(_selSub)?_selSub:null;
     _titles.forEach(function(t){
      if(_have.indexOf(t)>=0)return;
      var nb=document.createElement("button");
      nb.className="cat-sub";nb.innerHTML=railLabel(t);
      railSetAttrs(nb,t);
      nb.setAttribute("data-card-pick",t);
      nb.setAttribute("data-card-tab",_tabKey);
      if(_selSub.getAttribute("data-act")){
       nb.setAttribute("data-act",_selSub.getAttribute("data-act"));
       nb.setAttribute("data-v",_selSub.getAttribute("data-v")||"")}
      if(_anchor)_subsBox.insertBefore(nb,_anchor.nextSibling);
      else _subsBox.appendChild(nb);
      _anchor=nb});
     Array.prototype.forEach.call(_subsBox.querySelectorAll(".cat-sub"),
      function(b){
       var t=b.getAttribute("data-full")||(b.textContent||"").trim();
       if(_titles.indexOf(t)>=0)
        b.classList.toggle("on",t===_pick)});
     if(_selSub.classList.contains("rail-merged")){
      var _st=_selSub.getAttribute("data-full")||"";
      if(_titles.indexOf(_st)>=0)
       _selSub.classList.toggle("on",_st===_pick)}
     if(_pick!==_titles[0]&&_selSub
      &&_titles.indexOf(_selSub.getAttribute("data-full")||"")<0)
      _selSub.classList.remove("on")}}}}
 /* 双名子项稳定缓存（门禁2026-12-20）：卡名子项只在当前页插入，
    切到下面分类时上面子项消失会把点中按钮顶上去。记住每组卡名，
    以后每页都补齐，左栏结构稳定、点中按钮不动；点缓存子项切回原页 */
 try{
  var _cpRail=root.querySelector(".mod-layout>.cat-rail");
  if(_cpRail&&view!=="miniapp"&&view!=="reserve"){
   if(!window._cardPickSubs)window._cardPickSubs={};
   var _cpCache=window._cardPickSubs[view]
    ||(window._cardPickSubs[view]={});
   var _cpBtns=Array.prototype.slice.call(_cpRail.querySelectorAll("button"));
   var _cpIsHead=function(b){return !(b.classList.contains("cat-sub")
     &&!b.classList.contains("rail-merged"))};
   var _cpLabel=function(b){return b.getAttribute("data-full")
     ||railFull(b.textContent)};
   var _cpHeadOf=function(b){
    for(var i=_cpBtns.indexOf(b);i>=0;i--)
     if(_cpIsHead(_cpBtns[i]))return _cpBtns[i];return null};
   if(typeof _cards!=="undefined"&&_cards.length>1
    &&typeof _titles!=="undefined"&&_titles.every(function(t){return t})){
    var _cpSel=_cpRail.querySelector(".cat-sub.on");
    var _cpHead=_cpSel?_cpHeadOf(_cpSel):null;
    if(_cpSel&&_cpHead)
     _cpCache[_cpLabel(_cpHead)]={titles:_titles.slice(),
      act:_cpSel.getAttribute("data-act")||"",
      v:_cpSel.getAttribute("data-v")||"",
      tabKey:view+"|"+(_cpSel.getAttribute("data-v")||""),
      selLabel:_cpLabel(_cpSel)}}
   Object.keys(_cpCache).forEach(function(hl){
    var rec=_cpCache[hl];
    var headBtn=_cpBtns.filter(function(b){
     return _cpIsHead(b)&&_cpLabel(b)===hl})[0];
    if(!headBtn)return;
    var box=headBtn.nextElementSibling;
    if(!(box&&box.classList&&box.classList.contains("cat-subs"))){
     box=document.createElement("div");box.className="cat-subs";
     _cpRail.insertBefore(box,headBtn.nextSibling)}
    var anchor=box?Array.prototype.filter.call(
      box.querySelectorAll(".cat-sub"),function(b){
       return _cpLabel(b)===rec.selLabel})[0]:headBtn;
    if(box&&!anchor)anchor=null;
    rec.titles.forEach(function(t){
     var exists=Array.prototype.some.call(
      (box||_cpRail).querySelectorAll(".cat-sub"),function(b){
       return _cpLabel(b)===t
        &&(!box||b.closest(".cat-subs")===box)
        &&(box||_cpHeadOf(b)===headBtn)});
     if(exists)return;
     var nb=document.createElement("button");
     nb.className="cat-sub";nb.innerHTML=railLabel(t);
     railSetAttrs(nb,t);
     nb.setAttribute("data-card-pick",t);
     nb.setAttribute("data-card-tab",rec.tabKey);
     if(rec.act){nb.setAttribute("data-act",rec.act);
      nb.setAttribute("data-v",rec.v)}
     if(anchor&&box.contains(anchor))
      box.insertBefore(nb,anchor.nextSibling);
     else box.appendChild(nb);
     anchor=nb})});
  }
 }catch(_cpErr){}
}


