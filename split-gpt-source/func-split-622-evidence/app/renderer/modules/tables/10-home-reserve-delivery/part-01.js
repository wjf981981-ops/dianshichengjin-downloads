/* split-deep2: modules/tables/10-home-reserve-delivery.js 第2-741行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 10-home-reserve-delivery.js：客服/首页/预订/外卖/销售经理（原 index.html 24486-27486 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 客服模块：商家只联系客服；连接设置只在管理员后台配置，商家端不显示、不编辑 ---------- */
function __fsc4882(L){
L.st=(S.settings);
L.hc=((typeof hqContact==="function")?hqContact():{phone:"18641257928",wechat:"18641257928"});
L._comp=((typeof O==="function")?O().complaints:[]);
L._compOpen=(L._comp.filter(function(x){return x.st!=="已解决"}).length);
L._revN=((S.gap3&&Array.isArray(S.gap3.reviews))?S.gap3.reviews.length:0);
return {__r:1,v:('<div class="sec-title"><b>客服</b></div>'
  +'<div class="module-grid">'
  +'<button class="module-card" data-act="ai-service"><span class="go">→</span><div class="mic">'+icon("boss")+'</div><b>AI客服</b></button>'
  +'<button class="module-card" data-act="service"><span class="go">→</span><div class="mic">'+icon("service")+'</div><b>联系客服</b></button>'
  +'<button class="module-card" data-act="go" data-v="remote"><span class="go">→</span><div class="mic">'+icon("monitor")+'</div><b>远程维护</b></button>'
  +'</div>'
  +'<div class="card" style="margin-top:16px"><h3>联系总部</h3>'
  +'<p>总部电话：<b style="font-size:20px">'+esc(L.hc.phone||"18641257928")+'</b></p>'
  +'<p>总部微信：<b style="font-size:20px">'+esc(L.hc.wechat||"18641257928")+'</b></p>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<button class="btn pri" data-act="hq-copy" data-v="phone">复制电话</button>'
  +'<button class="btn" data-act="hq-copy" data-v="wechat">复制微信号</button>'
  +'<button class="btn" data-act="hq-contact">总部二维码</button></div>'
  +'<h3 style="margin-top:18px">客服状态</h3>'
  +'<p>AI客服 <span class="badge b-free">可用</span></p>'
  +'<p>远程维护 <span class="badge '+(cloudToken()?"b-free":"b-gray")+'">'
  +(cloudToken()?"云端已登录":"云端未登录 · 未接通")+'</span></p>'
  +'<p>客诉处理 <span class="badge '+(L._compOpen?"b-busy":"b-free")+'">处理中 '
  +L._compOpen+" 条 · 共 "+L._comp.length+' 条</span></p>'
  +'<p>评价统一回复 <span class="badge b-gray">本机登记 '+L._revN+' 条 · 平台未接通</span></p>'
  +'</div>'
  +((safeQr(L.st.serviceQr)||L.st.serviceMeeting||safeLink(L.st.serviceLink))
   ?'<div class="card"><h3>联系客服</h3>'
    +(safeQr(L.st.serviceQr)?'<div style="text-align:center"><img loading="lazy" decoding="async" src="'+esc(safeQr(L.st.serviceQr))+'" alt="客服微信二维码" style="width:180px;border-radius:12px"><p>微信扫码加客服</p></div>':"")
    +(L.st.serviceMeeting?'<p>微信会议号：<b style="font-size:19px">'+esc(L.st.serviceMeeting)+"</b></p>":"")
    +(safeLink(L.st.serviceLink)?'<div class="row"><a class="btn pri big" style="text-decoration:none;display:inline-flex;align-items:center" href="'+esc(safeLink(L.st.serviceLink))+'" target="_blank" rel="noopener">打开微信客服</a></div>':"")
    +"</div>"
   :''))}
}
function vService(){var L={__this:this,__args:arguments};var __hs=[__fsc4882];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 新手指导：只放在小助手里，点开小助手后选「新手指导」；完成状态按真实数据自动打勾，下一步高亮 */
function guideSteps(){
 ensurePrintRecords();ensureReceiptCfg();
 var printOk=S.printRecords.some(function(r){
  return r.status==="成功"||r.status==="已补打成功"});
 var receiptDone=!!(S.store.phone&&S.store.address)
  ||S.receiptCfg.header||S.receiptCfg.footer!==RECEIPT_DEF.footer;
 return [
  {k:"store",t:"填店面信息",d:"店名、电话、地址填好，小票和桌码才完整",
   done:!!(S.store.name&&S.store.phone&&S.store.address),v:"store",btn:"去店面设置"},
  {k:"dish",t:"确认菜品菜单",d:"菜品、价格、分类对不对，不对就改",
   done:S.dishes.length>=10,v:"store",btn:"去看菜品"},
  {k:"table",t:"确认桌台",d:"桌台数量、区域、座位数和店里一致",
   done:S.tables.length>=8,v:"biz",btn:"去看桌台"},
  {k:"printer",t:"搜索并测试打印机",d:"搜网口或识别 USB/蓝牙，自动加入后测试打印一张",
   done:printOk,v:"printers",anchor:"printerSearchCard",btn:"去搜索打印机"},
  {k:"receipt",t:"编辑单据",d:"纸宽、页眉页脚、店标二维码，预览就是打印效果",
   done:receiptDone,v:"printers",anchor:"receiptCard",btn:"去编辑单据"},
  {k:"reserve",t:"试一次预订预点菜",d:"已预订桌台点开看信息，预点菜品，到店自动带入",
   done:S.reservations.length>0,v:"reserve",btn:"去预订"},
  {k:"order",t:"开台点菜",d:"单击选桌、双击空闲桌开台，选菜下单，后厨自动出单",
   done:S.tables.some(function(t){return t.status==="busy"})||S.bills.length>0,
   v:"biz",btn:"去开台点菜"},
  {k:"pay",t:"结账收款",d:"选支付方式结账，结账单自动打印，打印记录可查",
   done:S.bills.length>0,v:"biz",btn:"去营业结账"},
  {k:"report",t:"看营业报表",d:"营业额、支付、菜品排行、会员分析都在报表里",
   done:!!(S.guideDone&&S.guideDone.report),v:"reports",btn:"去看报表"}]}
/* 小助手顶部选择：新手指导 / 问问题 */
function assistantTabsHtml(active){
 var steps=guideSteps();
 var doneN=steps.filter(function(x){return x.done}).length;
 return '<div class="assist-tabs" role="group" aria-label="小助手功能选择">'
  +'<button class="assist-tab'+(active==="guide"?" on":"")+'" data-act="assistant-guide"'
  +' aria-pressed="'+(active==="guide")+'"><b>新手指导</b>'
  +'<small>按步骤开店 · 已完成 '+doneN+"/"+steps.length+'</small></button>'
  +'<button class="assist-tab'+(active==="ask"?" on":"")+'" data-act="ai-service"'
  +' aria-pressed="'+(active==="ask")+'"><b>问问题</b>'
  +'<small>问怎么操作，我带你到界面</small></button></div>'}
function assistantGuideHtml(){
 var steps=guideSteps();
 var doneN=steps.filter(function(x){return x.done}).length;
 var nextIdx=steps.findIndex(function(x){return !x.done});
 var pct=Math.round(doneN/steps.length*100);
 return '<div id="assistantGuide">'
  +'<div class="row"><h3 style="margin:0">新手指导 · 按步骤来</h3>'
  +'<span class="badge '+(doneN===steps.length?"b-free":"b-res")+'">已完成 '
  +doneN+"/"+steps.length+'</span></div>'
  +'<div style="height:10px;border-radius:99px;background:var(--surface2);margin:12px 0;overflow:hidden">'
  +'<div style="height:100%;width:'+pct+'%;background:var(--primary);border-radius:99px"></div></div>'
  +(doneN===steps.length
    ?'<p><b>全部完成，可以正式营业了。</b>日常就用营业开台点菜、结账，报表看数据。</p>'
    :'<p class="muted">不用一次全做完，照着下一步点就行；做完的步骤自动打勾，'
     +'再点小助手选「新手指导」接着来。</p>')
  +steps.map(function(x,i){
    var isNext=i===nextIdx;
    return '<div class="row assist-guide-step" style="padding:10px 12px;border-radius:12px;margin-top:8px;'
     +(isNext?"background:var(--surface2);border:1.5px solid var(--primary)"
       :"border:1px solid var(--line)")+'">'
     +'<span class="badge '+(x.done?"b-free":isNext?"b-busy":"b-res")+'" '
     +'style="min-width:34px;text-align:center">'+(x.done?"✓":(i+1))+"</span>"
     +'<span class="grow"><b>'+esc(x.t)+"</b>"
     +(isNext?' <span class="badge b-busy">下一步</span>':"")
     +'<br><span class="muted">'+esc(x.d)+"</span></span>"
     +'<button class="btn'+(isNext?" pri":"")+'" data-act="guide-go" data-v="'+x.v
     +'" data-anchor="'+(x.anchor||"")+'" data-step="'+x.k+'">'+esc(x.btn)+"</button></div>"}).join("")

  +'<h3 style="margin:18px 0 4px">库存教程 · 一步步来</h3>'
  +[["1 建原料分类","库存里先建分类：肉类、蔬菜、调料、酒水，再建原料填单位和安全库存。","stkList","去建原料"],
    ["2 录期初库存","把现有库存数量和成本价录进去，库存金额自动算。","stkList","去录期初"],
    ["3 入库单/快速入库","进货点库存页顶部「＋ 新建入库单」或「批量快速入库」，填数量单价保存，库存自动增加。","stkBuy","去入库"],
    ["4 成本卡绑菜","成本卡里把每道菜用哪些原料、用多少绑好，毛利自动算。","stkRecipe","去绑成本卡"],
    ["5 销售自动扣","结账后按成本卡自动扣库存，不用手工记。","stkLedger","看扣减流水"],
    ["6 领料损耗","后厨领料、坏了扔了的，在领料/损耗里登记，库存跟着减。","stkLoss","去登记"],
    ["7 盘点","定期盘点：实盘数填进去，盈亏自动出，确认后库存对齐。","stkCount","去盘点"],
    ["8 报表看数","库存报表14张：进销存、成本毛利、低库存、供应商对账都在库存页下方。","stkReport2","看库存报表"]]
   .map(function(x){return '<div class="row assist-guide-step" style="padding:10px 12px;border-radius:12px;margin-top:8px;border:1px solid var(--line)">'
    +'<span class="grow"><b>'+x[0]+'</b><br><span class="muted">'+x[1]+'</span></span>'
    +'<button class="btn" data-act="guide-go" data-v="stock" data-anchor="'+x[2]+'" data-step="stocktut">'+x[3]+'</button></div>'}).join("")
  +'<h3 style="margin:18px 0 4px">营业收尾教程 · 日结打印交班</h3>'
  +[["营业数据四按钮","营业页右边「今日营业数据」下面四个按钮，顺序是：账单、日结、打印、交班。账单查每张单，日结算全天，打印出营业数据，交班换班。","去营业页"],
    ["账单退单","点「账单」打开账单列表，点一张单的「退单」：可以整单退，也可以勾选菜品单独退，数量多的选退几份。退完自动打印退菜单；整单退完这张单变0元，账单记录还保留，能查到。","去账单"],
    ["班次账单","每张账单都标了班次、收银员和时间，交班后不删。账单列表上面有班次下拉：全部班次、本班、上一班、各班次（带日期时间收银员），选了只看那个班的账单，下个班能查上班账单。","去账单"],
    ["1 日结（晚上打烊才做）","日结一天只做一次，晚上打烊才做，中午交班不要日结。点「日结」先检查未结账桌台和挂单，处理完再继续；点里面的「日结」按钮，锁定全天账并自动打印日结单，日结单算全天。日结后当天账锁定，退单改账要老板权限。","去营业页"],
    ["2 打印营业数据","日结后点「打印」，弹窗里勾选要打印的数据项，右边小票预览实时跟着变，去掉勾选预览里就没有那项；看好点「打印营业数据」出单。营业报表也在报表里看和打印。","去营业页"],
    ["3 交班（营业结束）","最后点「交班」：填交班人、接班人、备用金和现金实交，现金应交=备用金+现金实收（退款已从实收扣除），差额自动算；差额不为0必须选/填现金长短款原因，写进交班单；点里面的「交班」按钮，自动打印交班单、自动备份一次，并退回登录界面，接班人重新登录。交班单只算本班。交班就是营业结束。","去营业页"],
    ["开班备用金","登录开班先登记备用金（钱箱预留找零的钱），备用金不算营业额。交班现金应交=备用金+现金实收（退款已从实收扣除），现金实交和应交的差额就是长短款，差额不为0必须选/填原因才能交班。交错班老板可在交班里点「反结班（老板）」撤回恢复班次，留记录，员工不能。","去营业页"],
    ["中午交班","中午换班只交班、不日结：点「交班」打交班单退回登录，下个班登录接着营业；未结账桌台和挂单带到下个班不丢，当天数据累计不清零。晚上打烊才按日结、打印营业报表、交班的顺序收尾。","去营业页"],
    ["补打单据","日结单、营业报表、交班单都在打印记录里：首页点「打印」进打印记录，找到那张单点「重打」或「立即补打」就能补打。","去打印"]]
   .map(function(x){return '<div class="row assist-guide-step" style="padding:10px 12px;border-radius:12px;margin-top:8px;border:1px solid var(--line)">'
    +'<span class="grow"><b>'+x[0]+'</b><br><span class="muted">'+x[1]+'</span></span>'
    +'<button class="btn" data-act="guide-go" data-v="'
    +(x[2]==="去账单"?"bills":x[2]==="去打印"?"printers":"biz")
    +'" data-anchor="" data-step="closetut">'+x[2]+'</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn big grow" data-act="ai-service">返回问问题</button>'
  +'<button class="btn big" data-act="close">关闭</button></div>'
  +"</div>"}
function assistantGuideModal(){
 showModal('<h2 style="'+assistantNameStyle()+'">'+esc(assistantName())+"</h2>"
  +assistantTabsHtml("guide")+assistantGuideHtml(),false,"assist-modal")}
/* ---------- 首页 / 预订 / 智能中心 ---------- */
function __fsc4877(L){
L.mods=([["biz","营业","桌台 · 点菜 · 结账 · 账单查询"],
  ["fast","快餐","担担面 · 叫号 · 结账"],
  ["bakery","烘焙中心","蛋糕预订 · 现烤出炉 · 切片称重"],
  ["reserve","预订","新增预订 · 预订列表 · 日历桌台 · 客情业绩风控 · 预订报表 · 预订设置"],
  ["call","等位","排队取号 · 叫号 · 等位报表"],
  ["delivery","外卖","美团 · 饿了么 · 京东外卖绑定 · 接单拒单 · 制作取餐 · 骑手 · 退款 · 外卖报表"],
  ["members","会员","查询 · 办卡 · 储值积分 · 会员活动 · 等级权益 · 会员报表"],
  ["marketing","营销活动","活动列表 · 新建活动 · 优惠券 · 团购核销 · 效果复盘"],
  ["store","店面设置","店面信息 · 菜品 · 桌台设置"],
  ["miniapp","小程序","装修模板 · 功能开关 · 绑定开通 · 桌码 · 抽奖 · 办会员"],
  ["stock","库存","库存查询 · 入库出库 · 盘点 · 采购供应商 · 成本卡 · 进销存报表"],
  ["finance","财务","利润表 · 现金流 · 支付汇总 · 应收挂账 · 日结交班"],
  ["reports","报表","营业类报表 · 日报周报月报年报"],
  ["people","人员","员工账号 · 角色权限"],
  ["group","集团管理","旗下门店 · 集团菜谱 · 人员设置 · 统一设置 · 供应链"],
  ["smart","智能中心","老板AI管家 · 智能建议"],
  ["service","客服","AI客服 · 联系客服"],
  ["devices","设备",""],
  ["printers","打印","打印机 · 小票单据设置 · 补打队列 · 打印记录"],
  ["monitor","网络监控","设置向导 · 分网段VLAN · 接入设备 · 一键连通测试"],
  ["tools","工具","计算器 · 截图 · 输入法 · 二维码/条码 · 记事本 · 常用网址 · 天气"],
  ["chat","通讯中心","连锁店群聊私聊 · 考勤审批排班"],
  ["security","安全防护","登录锁定 · 权限校验 · 数据加密备份 · 异常拦截"],
  ["apply","申请开通","集团账号 · 单独门店账号 · 提交后待审核"],
  ["system","系统设置","自定义系统 · 店名块 · 主题布局 · 终端监控 · 短信 · 支付"]]);
if(!(S.store&&S.store.mode==="烘焙"))
  L.mods=L.mods.filter(function(m){return m[0]!=="bakery"});
L.mods=L.mods.filter(function(m){return modeNavAllowed(m[0])});
L._secRole=((typeof currentRoleName==="function")?currentRoleName():"");
try{staffRolesEnsure()}catch(e){}
if(L._secRole&&L._secRole!=="集团总经理")
  L.mods=L.mods.filter(function(m){
   return typeof secCan!=="function"||secCan(m[0])});
if(liteMode())L.mods=L.mods.filter(function(m){return liteAllowed(m[0])});
L.h=('');
L.csH=(merchantLoggedStore()||currentStore());L.csSt=(storeState(L.csH));
if(L.csH&&L.csSt!=="active")L.h+='<div class="card" style="border:1px solid #c93b32"><h3>'
   +(L.csSt==="expired"?"本店账号已到期，只能停在首页":"本店系统已被停用，只能停在首页")+'</h3>'
   +'<p class="muted">'+esc(L.csH.storeName)+' · 商户号 '+esc(L.csH.merchantId||"")
   +' · '+esc(licStatusText(L.csH))
   +'，其他功能都点不开，续费后点云授权联网复核（或输入新授权码）立即恢复。</p>'
   +licActivateRow("lic-home")
   +'<div class="row" style="margin-top:10px"><button class="btn pri big" data-act="service">联系服务商续费</button>'
   +'<button class="btn big" data-act="upgrade-open">直接升级</button>'
   +'</div></div>';
L.csDl=(expiryDaysLeft(L.csH));L.csCfg=(ensureExpiryCfg());
}
function __fsc4878(L){
if(L.csH&&L.csSt==="active"&&L.csDl!==null&&(L.csDl<0||expiryRemindHit(L.csH)))
  L.h+='<div class="card" style="border:2px solid #d9930d"><h3>'
   +(L.csDl<0?"本店账号已到期":"本店账号还剩 "+L.csDl+" 天到期")+'</h3>'
   +'<p class="muted">'+esc(L.csH.storeName)+' · 到期日 '+esc(L.csH.expire)
   +(L.csDl<0
     ?((L.csCfg.autoDisable||L.csH.license||L.csH.licRequired)
       ?" · 宽限期中，"+expiryStopDate(L.csH)+" 自动停用"
       :" · 自动停用已关，只提醒不停用")
     :((L.csCfg.autoDisable||L.csH.license||L.csH.licRequired)
       ?" · 到期后"+(L.csCfg.graceDays?"宽限 "+L.csCfg.graceDays+" 天，":"")
         +expiryStopDate(L.csH)+" 自动停用"
       :" · 自动停用已关，到期只提醒不停用"))
   +'，续费后到期日顺延。</p>'
   +'<div class="row"><button class="btn pri" data-act="service">联系服务商续费</button>'
   +'<button class="btn" data-act="go" data-v="system">到期提醒设置</button></div></div>';
L.cgH=(currentGroup());
if(L.cgH)L.mods=L.mods.map(function(m){return m[0]==="group"
   ?["group","集团管理 · "+L.cgH.name,groupStores(L.cgH).length+" 家旗下门店 · 菜单会员营销 · 供应链"]:m});
if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
if(!Array.isArray(S.moduleLayout.order))S.moduleLayout.order=[];
}
function __fsc4879(L){
if(!S.moduleLayout.sizes)S.moduleLayout.sizes={};
if(!S.moduleLayout.iconSizes)S.moduleLayout.iconSizes={};
L.modKeys=(L.mods.map(function(m){return m[0]}));
try{androidHideSeed()}catch(e){}
L._hiddenTiles=((typeof menuHiddenMap==="function")?(menuHiddenMap()["tile"]||[]):[]);
L._tileOrder=(S.moduleLayout.order.filter(function(k){
  return L.modKeys.indexOf(k)>=0||L._hiddenTiles.indexOf(k)>=0}));
L.modKeys.forEach(function(k){
  if(L._tileOrder.indexOf(k)<0){
   if(k==="reports")L._tileOrder.splice(1,0,k);
   else if(k==="delivery")L._tileOrder.splice(2,0,k);
   else L._tileOrder.push(k)}});
if(!S.moduleLayout.deliveryMoved&&L.modKeys.indexOf("delivery")>=0){
  L.dlIdx=(L._tileOrder.indexOf("delivery"));
  if(L.dlIdx>1){L._tileOrder.splice(L.dlIdx,1);
   L._tileOrder.splice(1,0,"delivery");
   L._so=(S.moduleLayout.order);L._sdl=(L._so.indexOf("delivery"));
   if(L._sdl>1){L._so.splice(L._sdl,1);L._so.splice(1,0,"delivery")}}
  S.moduleLayout.deliveryMoved=true}
L.mods=L._tileOrder.map(function(k){
  return L.mods.filter(function(m){return m[0]===k})[0]}).filter(Boolean)
  .filter(function(m){return L._hiddenTiles.indexOf(m[0])<0});
}
function __fsc4880(L){
try{cxEnsure();cxSyncGroups();setTimeout(cxGroupPopupCheck,600)}catch(e){}
L._cxUn=(0);
try{L._cxUn=cxUnreadTotal()}catch(e){}
L.h+='<div class="tile-bar" style="justify-content:space-between;margin-top:6px"><div class="sec-title" style="margin:0"><b>全部模块</b></div><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">'
  +(window._tileEdit
   ?'<button class="btn pri big" data-act="tile-save">保存布局</button>'
    +'<button class="btn big" data-act="tile-reset">恢复默认</button>'
    +'<span class="muted">拖动排列 · ＋/－改大小</span>'
   :'<button class="btn big" data-act="tile-edit">编辑磁贴布局</button>')
  +((typeof menuRestorePlusHtml==="function")?menuRestorePlusHtml("tile"):"")
  +'</div></div>';
try{if(merchantLoggedStore()&&!currentShiftReserve()
   &&sessionStorage.getItem("dscj_shift_snooze")===today()+"|"+currentShiftLabel())
  L.h+='<div class="card" style="border:2px solid #d9930d"><div class="row">'
   +'<b>开班登记 · 备用金未登记</b><span class="grow"></span>'
   +'<button class="btn pri big" data-act="shift-reserve-open">去登记</button></div></div>'}catch(e){}
}
function __fsc4881(L){
L.h+='<div class="module-grid" id="tileGrid">'+L.mods.map(function(m,i){
  var modOff=L.csH&&(L.csSt!=="active"||(L.csH.disabledModules||[]).indexOf(m[0])>=0);
  var size=S.moduleLayout.sizes[m[0]]||"m";
  var misz=(S.moduleLayout.iconSizes&&S.moduleLayout.iconSizes[m[0]])||1;
  var inner='<span class="go">→</span><div class="mic" style="width:calc(var(--mic-base)*'+misz
   +');height:calc(var(--mic-base)*'+misz+');font-size:calc(var(--mic-base)*'+misz+')">' 
   +((S.theme.moduleEmoji&&S.theme.moduleEmoji[m[0]])
     ?'<span class="emo">'+esc(S.theme.moduleEmoji[m[0]])+'</span>':icon(m[0]))
   +"</div><b>"+esc(moduleLabel(m[0],m[1]))
   +(modOff?' <span class="badge b-off">已关闭</span>':"")+"</b>"
   +((NAV.filter(function(n){return n[0]===m[0]})[0]||[])[3]
     ?'<div class="muted" style="font-size:12.5px;color:#5c4a22;font-weight:700">'+NAV.filter(function(n){return n[0]===m[0]})[0][3]+"</div>":"");
  if(window._tileEdit){
   return '<div class="module-card tile-'+size+' editing" draggable="true" data-tile="'+m[0]
    +'" style="animation-delay:'+(i*45)+'ms'+(modOff?";opacity:.55":"")+'">'
    +inner
    +'<div class="tile-tools">'
    +'<button data-act="tile-size" data-v="'+m[0]+'" data-d="1">放大</button>'
    +'<button data-act="tile-size" data-v="'+m[0]+'" data-d="-1">缩小</button>'
    +'<button data-act="tile-move" data-v="'+m[0]+'" data-d="-1">前移</button>'
    +'<button data-act="tile-move" data-v="'+m[0]+'" data-d="1">后移</button>'
    +'<button data-act="tile-icon" data-v="'+m[0]+'" data-d="1">图标＋</button>'
    +'<button data-act="tile-icon" data-v="'+m[0]+'" data-d="-1">图标－</button>'
    +'</div></div>'}
  return '<button class="module-card tile-'+size+'" style="animation-delay:'+(i*45)+'ms'
   +(modOff?";opacity:.55":"")+'" data-act="'+(m[0]==="people"?"go-people":"go")+'" data-v="'+m[0]+'">' 
   +inner+"</button>"}).join("")+"</div>";
return {__r:1,v:(L.h)}
}
function vHome(){var L={__this:this,__args:arguments};var __hs=[__fsc4877,__fsc4878,__fsc4879,__fsc4880,__fsc4881];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function reserveAccess(){
var rp=S.reservePay;
if(!rp.enabled||rp.unlocked)return true;
if(rp.trialStart){
var end=new Date(rp.trialStart);end.setDate(end.getDate()+rp.trialDays);
if(new Date()<=end)return true}
return false}
function reserveTrialLeft(){
var rp=S.reservePay;if(!rp.trialStart)return rp.trialDays;
var end=new Date(rp.trialStart);end.setDate(end.getDate()+rp.trialDays);
return Math.max(0,Math.ceil((end-new Date())/86400000))}
/* 预订桌台图形图：全部桌台按区域画出来，空闲米色金边 / 已预订蓝 / 占用红 */
function tableGraphic(t,st){
 var col=st==="busy"?"#dc2626":st==="reserved"?"#2563eb":"#a97c3f";
 var round=(t.type==="圆桌"||t.type==="包间"||t.type==="雅间");
 var seats=Math.max(1,Math.min(t.seats||4,10)),chairs="";
 for(var i=0;i<seats;i++){
  var a=(Math.PI*2*i/seats)-Math.PI/2;
  var cx=60+Math.cos(a)*(round?44:48),cy=42+Math.sin(a)*(round?32:34);
  chairs+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="5.5" fill="'+col+'" fill-opacity=".28" stroke="'+col+'" stroke-width="1.6"/>'}
 var body=round
  ?'<ellipse cx="60" cy="42" rx="31" ry="23" fill="'+col+'" fill-opacity=".16" stroke="'+col+'" stroke-width="2.4"/>'
  :'<rect x="'+(t.type==="吧台"?20:27)+'" y="'+(t.type==="吧台"?29:21)+'" width="'+(t.type==="吧台"?80:66)
   +'" height="'+(t.type==="吧台"?26:42)+'" rx="'+(t.type==="卡座"?17:10)+'" fill="'+col
   +'" fill-opacity=".16" stroke="'+col+'" stroke-width="2.4"/>';
 return '<svg viewBox="0 0 120 84" aria-hidden="true">'+chairs+body
  +'<text x="60" y="47" text-anchor="middle" font-size="13" font-weight="700" fill="'+col+'">'
  +esc(t.name)+"</text></svg>"}
/* 预订日历：阴历/节日/市别/档位全加，点市别看档位，点档位直接填新增预订 */
function resOfDay(date){return resScope(S.reservations,"sales").filter(function(r){
 return r.status==="待到店"&&r.date===date})
 .sort(function(a,b){return a.time<b.time?-1:1})}
/* 各语言历法节日分开，不混：zh中国农历+中国节日 / tw農曆+台灣節日 /
   ko한국 음력(단기력)+한국 명절·공휴일 / ja和暦・六曜+日本の祝日 / en西方节日 */
function calLang(){return (typeof S!=="undefined"&&S&&S.uiLang)||"zh"}
var _lunarFmts={};
function lunarOf(dateStr,cal){
 cal=cal||"chinese";
 try{
  if(!_lunarFmts[cal])_lunarFmts[cal]=new Intl.DateTimeFormat("en-u-ca-"+cal,{month:"numeric",day:"numeric"});
  var parts=_lunarFmts[cal].formatToParts(new Date(dateStr+"T12:00:00"));
  var mo="",da=0;
  parts.forEach(function(x){if(x.type==="month")mo=x.value;if(x.type==="day")da=parseInt(x.value,10)});
  var leap=/bis/i.test(mo),mn=parseInt(String(mo).replace(/\D/g,""),10);
  if(!mn||!da)return null;
  return{month:mn,day:da,leap:leap};
 }catch(e){return null}}
var LUNAR_MONTH=["正月","二月","三月","四月","五月","六月","七月","八月","九月","十月","冬月","腊月"];
var LUNAR_MONTH_TW=["正月","二月","三月","四月","五月","六月","七月","八月","九月","十月","冬月","臘月"];
var LUNAR_DAY=["","初一","初二","初三","初四","初五","初六","初七","初八","初九","初十",
 "十一","十二","十三","十四","十五","十六","十七","十八","十九","二十",
 "廿一","廿二","廿三","廿四","廿五","廿六","廿七","廿八","廿九","三十"];
var ROKUYO=["大安","赤口","先勝","友引","先負","仏滅"];
function rokuyoOf(dateStr){var l=lunarOf(dateStr);if(!l)return"";
 return ROKUYO[(l.month+l.day)%6]}
function lunarLabel(dateStr){
 var lang=calLang();
 if(lang==="en")return"";
 if(lang==="ja")return rokuyoOf(dateStr);
 if(lang==="ko"){var k=lunarOf(dateStr,"dangi");if(!k)return"";
  return "음 "+(k.leap?"윤":"")+k.month+"."+k.day}
 var l=lunarOf(dateStr);if(!l)return"";
 var months=lang==="tw"?LUNAR_MONTH_TW:LUNAR_MONTH;
 if(l.day===1)return (l.leap?(lang==="tw"?"閏":"闰"):"")+months[l.month-1];
 return LUNAR_DAY[l.day]||""}
function lunarFull(dateStr){
 var lang=calLang();
 if(lang==="en")return"";
 if(lang==="ja"){
  var era="";
  try{era=new Intl.DateTimeFormat("ja-JP-u-ca-japanese",{era:"long",year:"numeric"})
   .format(new Date(dateStr+"T12:00:00")).replace("/","年").replace(/年$/,"")+"年"}catch(e){}
  return (era?era+"・":"")+rokuyoOf(dateStr)}
 if(lang==="ko"){var k=lunarOf(dateStr,"dangi");if(!k)return"";
  return "음력 "+(k.leap?"윤":"")+k.month+"월 "+k.day+"일"}
 var l=lunarOf(dateStr);if(!l)return"";
 if(lang==="tw")return "農曆"+(l.leap?"閏":"")+LUNAR_MONTH_TW[l.month-1]+(LUNAR_DAY[l.day]||"");
 return "农历"+(l.leap?"闰":"")+LUNAR_MONTH[l.month-1]+(LUNAR_DAY[l.day]||"")}
function nthWeekday(dateStr,n,dow){ /* 当月第n个星期dow(0=日) */
 var d=new Date(dateStr+"T12:00:00");
 return d.getDay()===dow&&Math.ceil(d.getDate()/7)===n}
function lastWeekday(dateStr,dow){
 var d=new Date(dateStr+"T12:00:00");
 var nx=new Date(d);nx.setDate(d.getDate()+7);
 return d.getDay()===dow&&nx.getMonth()!==d.getMonth()}
function isLunarEve(dateStr,cal){
 var l=lunarOf(dateStr,cal);
 if(!l||l.month!==12||(l.day!==29&&l.day!==30))return false;
 var nx=new Date(dateStr+"T12:00:00");nx.setDate(nx.getDate()+1);
 var nl=lunarOf(nx.getFullYear()+"-"+String(nx.getMonth()+1).padStart(2,"0")
  +"-"+String(nx.getDate()).padStart(2,"0"),cal);
 return !!(nl&&nl.month===1&&nl.day===1)}
function __fsc107533(__fsL107532){
__fsL107532.js=({"01-01":"元日","02-11":"建国記念の日","02-23":"天皇誕生日","04-29":"昭和の日",
   "05-03":"憲法記念日","05-04":"みどりの日","05-05":"こどもの日","08-11":"山の日",
   "11-03":"文化の日","11-23":"勤労感謝の日","12-31":"大晦日"});
if(__fsL107532.js[__fsL107532.md])return {__r:1,v:(__fsL107532.js[__fsL107532.md])};
__fsL107532.mm=(__fsL107532.dateStr.slice(5,7));
if(__fsL107532.mm==="01"&&nthWeekday(__fsL107532.dateStr,2,1))return {__r:1,v:("成人の日")};
if(__fsL107532.mm==="07"&&nthWeekday(__fsL107532.dateStr,3,1))return {__r:1,v:("海の日")};
if(__fsL107532.mm==="09"&&nthWeekday(__fsL107532.dateStr,3,1))return {__r:1,v:("敬老の日")};
if(__fsL107532.mm==="10"&&nthWeekday(__fsL107532.dateStr,2,1))return {__r:1,v:("スポーツの日")};
__fsL107532.eq=({"2024":["03-20","09-22"],"2025":["03-20","09-23"],"2026":["03-20","09-23"],
   "2027":["03-21","09-23"],"2028":["03-20","09-22"],"2029":["03-20","09-23"],
   "2030":["03-20","09-23"]}[__fsL107532.dateStr.slice(0,4)]||["03-20","09-23"]);
if(__fsL107532.md===__fsL107532.eq[0])return {__r:1,v:("春分の日")};
if(__fsL107532.md===__fsL107532.eq[1])return {__r:1,v:("秋分の日")};
return {__r:1,v:("")};
}
function __fsc107535(__fsL107532){
__fsL107532.lang=(calLang());__fsL107532.md=(__fsL107532.dateStr.slice(5));
if(__fsL107532.lang==="ko"){
  __fsL107532.ks=({"01-01":"신정","03-01":"삼일절","05-05":"어린이날","06-06":"현충일",
   "08-15":"광복절","10-03":"개천절","10-09":"한글날","12-25":"크리스마스"});
  __fsL107532.k=(lunarOf(__fsL107532.dateStr,"dangi"));
  if(__fsL107532.k&&!__fsL107532.k.leap){
   __fsL107532.kf=({"1-1":"설날","1-15":"정월대보름","4-8":"석가탄신일","5-5":"단오","8-15":"추석"});
   if(__fsL107532.kf[__fsL107532.k.month+"-"+__fsL107532.k.day])return {__r:1,v:(__fsL107532.kf[__fsL107532.k.month+"-"+__fsL107532.k.day])};
   if(isLunarEve(__fsL107532.dateStr,"dangi"))return {__r:1,v:("설 전날")};}
  return {__r:1,v:(__fsL107532.ks[__fsL107532.md]||"")};}
if(__fsL107532.lang==="ja"){var __fso107534=__fsc107533(__fsL107532);if(__fso107534&&(__fso107534.__r||__fso107534.__b||__fso107534.__c))return __fso107534;}
}
function __fsc107536(__fsL107532){
if(__fsL107532.lang==="en"){
  __fsL107532.es=({"01-01":"New Year's Day","02-14":"Valentine's Day","03-17":"St. Patrick's Day",
   "07-04":"Independence Day","10-31":"Halloween","12-24":"Christmas Eve",
   "12-25":"Christmas Day","12-31":"New Year's Eve"});
  if(__fsL107532.es[__fsL107532.md])return {__r:1,v:(__fsL107532.es[__fsL107532.md])};
  __fsL107532.em=(__fsL107532.dateStr.slice(5,7));
  if(__fsL107532.em==="05"&&nthWeekday(__fsL107532.dateStr,2,0))return {__r:1,v:("Mother's Day")};
  if(__fsL107532.em==="06"&&nthWeekday(__fsL107532.dateStr,3,0))return {__r:1,v:("Father's Day")};
  if(__fsL107532.em==="11"&&nthWeekday(__fsL107532.dateStr,4,4))return {__r:1,v:("Thanksgiving")};
  return {__r:1,v:("")};}
__fsL107532.l=(lunarOf(__fsL107532.dateStr));
}
function __fsc107537(__fsL107532){
if(__fsL107532.lang==="tw"){
  __fsL107532.ts=({"01-01":"元旦","02-28":"和平紀念日","04-04":"兒童節","05-01":"勞動節",
   "10-10":"國慶日","12-25":"行憲紀念日"});
  if(__fsL107532.l&&!__fsL107532.l.leap){
   __fsL107532.tf=({"1-1":"春節","1-15":"元宵節","5-5":"端午節","7-7":"七夕",
    "8-15":"中秋節","9-9":"重陽節","12-8":"臘八節"});
   if(__fsL107532.tf[__fsL107532.l.month+"-"+__fsL107532.l.day])return {__r:1,v:(__fsL107532.tf[__fsL107532.l.month+"-"+__fsL107532.l.day])};
   if(isLunarEve(__fsL107532.dateStr))return {__r:1,v:("除夕")};}
  return {__r:1,v:(__fsL107532.ts[__fsL107532.md]||"")};}
__fsL107532.solar=({"01-01":"元旦","02-14":"情人节","03-08":"妇女节","05-01":"劳动节",
  "06-01":"儿童节","10-01":"国庆节","12-25":"圣诞节"});
if(__fsL107532.l&&!__fsL107532.l.leap){
  __fsL107532.lf=({"1-1":"春节","1-15":"元宵节","2-2":"龙抬头","5-5":"端午节","7-7":"七夕",
   "8-15":"中秋节","9-9":"重阳节","12-8":"腊八节","12-23":"小年"});
  __fsL107532.kk=(__fsL107532.l.month+"-"+__fsL107532.l.day);
  if(__fsL107532.lf[__fsL107532.kk])return {__r:1,v:(__fsL107532.lf[__fsL107532.kk])};
  if(isLunarEve(__fsL107532.dateStr))return {__r:1,v:("除夕")};}
return {__r:1,v:(__fsL107532.solar[__fsL107532.md]||"")};
}
function festivalOf(dateStr){var __fsL107532={__this:this,__args:arguments};__fsL107532.dateStr=dateStr;var __hs=[__fsc107535,__fsc107536,__fsc107537];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107532);if(__o&&__o.__r)return __o.v}}
/* 市别：商家市别设置优先，早餐/上午茶/下午茶/夜宵没设的自动补齐，全都有 */
var RES_PERIOD_PRESETS=[
 {id:"res-breakfast",name:"早餐",start:"06:00",end:"10:00"},
 {id:"res-morningtea",name:"上午茶",start:"10:00",end:"11:30"},
 {id:"res-lunch",name:"午餐",start:"11:30",end:"14:00"},
 {id:"res-afternoontea",name:"下午茶",start:"14:00",end:"17:00"},
 {id:"res-dinner",name:"晚餐",start:"17:00",end:"21:00"},
 {id:"res-night",name:"夜宵",start:"21:00",end:"02:00"}];
function resPeriods(){
 var mine=[];
 try{mine=marketList().filter(function(m){return m.on!==false})
  .map(function(m){return{id:m.id,name:m.name,start:m.start,end:m.end}})}catch(e){}
 var names=mine.map(function(m){return m.name});
 var alias={"午市":"午餐","晚市":"晚餐","夜市":"夜宵","早市":"早餐"};
 RES_PERIOD_PRESETS.forEach(function(pr){
  var covered=names.indexOf(pr.name)>=0||Object.keys(alias).some(function(a){
   return alias[a]===pr.name&&names.indexOf(a)>=0});
  if(!covered)mine.push(pr)});
 function mins(t){var a=String(t).split(":");var v=(+a[0])*60+(+a[1]||0);
  return v<360?v+1440:v}
 return mine.sort(function(a,b){return mins(a.start)-mins(b.start)})}
function resInPeriod(r,pr){
 var t=String(r.time||"").slice(0,5);if(!t)return false;
 return pr.start<=pr.end?(t>=pr.start&&t<pr.end):(t>=pr.start||t<pr.end)}
function resPeriodStats(date,pr){
 var list=resOfDay(date).filter(function(r){return resInPeriod(r,pr)});
 var booked={};list.forEach(function(r){if(r.table)booked[r.table]=1});
 var nB=Object.keys(booked).length;
 return{list:list,orders:list.length,tables:nB,
  people:list.reduce(function(s,r){return s+(+r.people||0)},0),
  free:Math.max(0,S.tables.length-nB),
  banquets:list.filter(function(r){return r.banquet&&r.banquet!=="散客"}).length}}
function resSlots(pr){
 function mins(t){var a=String(t).split(":");return(+a[0])*60+(+a[1]||0)}
 var a=mins(pr.start),b=mins(pr.end);if(b<=a)b+=1440;
 var out=[];
 for(var v=a;v<b;v+=30){
  var hh=Math.floor(v/60)%24,mm=v%60;
  out.push(String(hh).padStart(2,"0")+":"+String(mm).padStart(2,"0"))}
 return out}
function __fsc107539(__fsL107538){
__fsL107538.ds=function ds(yy,mm,dd){return yy+"-"+String(mm).padStart(2,"0")+"-"+String(dd).padStart(2,"0")};
__fsL107538.offsetDate=function offsetDate(base,n){var d=new Date(base+"T12:00:00");d.setDate(d.getDate()+n);
  return __fsL107538.ds(d.getFullYear(),d.getMonth()+1,d.getDate())};
}
function __fsc107540(__fsL107538){
__fsL107538.y=(parseInt(resMonth.slice(0,4),10));__fsL107538.m=(parseInt(resMonth.slice(5,7),10));
__fsL107538.first=(new Date(__fsL107538.y,__fsL107538.m-1,1));__fsL107538.startDow=((__fsL107538.first.getDay()+6)%7);
__fsL107538.days=(new Date(__fsL107538.y,__fsL107538.m,0).getDate());__fsL107538.prevDays=(new Date(__fsL107538.y,__fsL107538.m-1,0).getDate());
__fsL107538.todayS=(localToday());
__fsL107538.cells=([]);
for(__fsL107538.i=(__fsL107538.startDow-1);__fsL107538.i>=0;__fsL107538.i--){__fsL107538.pm=(__fsL107538.m===1?12:__fsL107538.m-1);__fsL107538.py=(__fsL107538.m===1?__fsL107538.y-1:__fsL107538.y);
  __fsL107538.cells.push({d:__fsL107538.prevDays-__fsL107538.i,date:__fsL107538.ds(__fsL107538.py,__fsL107538.pm,__fsL107538.prevDays-__fsL107538.i),other:true})}
for(__fsL107538.d=(1);__fsL107538.d<=__fsL107538.days;__fsL107538.d++)__fsL107538.cells.push({d:__fsL107538.d,date:__fsL107538.ds(__fsL107538.y,__fsL107538.m,__fsL107538.d),other:false});
while(__fsL107538.cells.length%7){__fsL107538.nm=(__fsL107538.m===12?1:__fsL107538.m+1);__fsL107538.ny=(__fsL107538.m===12?__fsL107538.y+1:__fsL107538.y);
  __fsL107538.nd=(__fsL107538.cells.length-__fsL107538.startDow-__fsL107538.days+1);
  __fsL107538.cells.push({d:__fsL107538.nd,date:__fsL107538.ds(__fsL107538.ny,__fsL107538.nm,__fsL107538.nd),other:true})}
__fsL107538.periods=(resPeriods());
__fsL107538.curPeriod=(__fsL107538.periods.filter(function(pr){return pr.id===window._resPeriod})[0]||null);
__fsL107538.h=('<div class="card"><div class="cal-head"><b>'+__fsL107538.y+"年"+__fsL107538.m+'月 预订日历</b>'
  +'<span class="muted" data-no-i18n>'+esc(lunarFull(resDate))+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="cal-prev">‹ 上月</button>'
  +'<button class="btn" data-act="cal-today">回到今天</button>'
  +'<button class="btn" data-act="cal-next">下月 ›</button></div>'
  /* 快捷日期条：今/明/后+一周，不用翻月历 */
  +'<div class="cal-quick">'
  +[0,1,2,3,4,5,6,7].map(function(n){
    var date=__fsL107538.offsetDate(__fsL107538.todayS,n),list=resOfDay(date);
    var booked={};list.forEach(function(r){if(r.table)booked[r.table]=1});
    var label=n===0?"今天":n===1?"明天":n===2?"后天"
     :"周"+"日一二三四五六"[new Date(date+"T12:00:00").getDay()];
    return '<button class="'+(date===(window._calQuickDate||__fsL107538.todayS)?"on":"")+'" data-act="cal-quick" data-date="'+date+'">'
     +'<b>'+label+" "+date.slice(5)+'</b>'
     +'<span data-no-i18n>'+esc(lunarLabel(date))+(festivalOf(date)?" · "+esc(festivalOf(date)):"")+'</span>'
     +'<span>'+(list.length?list.length+"单 · "+Object.keys(booked).length+"桌 · "
       +list.reduce(function(s,r){return s+(+r.people||0)},0)+"人":"暂无预订")+'</span></button>'}).join("")
  +'</div>'
  +'<div class="cal-grid">'
  +["一","二","三","四","五","六","日"].map(function(w){
     return '<div class="cal-wd">周'+w+"</div>"}).join("")
  +__fsL107538.cells.map(function(c){
     var list=resOfDay(c.date);
     var booked={};list.forEach(function(r){booked[r.table]=1});
     var nBooked=Object.keys(booked).length;
     var anniv=resScope(S.custFiles,"owner").filter(function(x){
       return x.anniversary===c.date.slice(5)}).length;
     var dow=new Date(c.date+"T12:00:00").getDay();
     var fest=festivalOf(c.date);
     return '<button class="cal-day'+(c.other?" other":"")
      +((dow===0||dow===6)?" weekend":"")
      +(c.date===__fsL107538.todayS?" is-today":"")+(c.date===resDate?" sel":"")
      +'" data-act="cal-day" data-date="'+c.date+'" aria-label="'+c.date
      +(list.length?" 预订"+list.length+"单":"")+'">'
      +'<span class="cd-num">'+c.d+(c.date===__fsL107538.todayS?" 今天":"")
      +(list.length?'<span class="cd-dot"></span>':"")+"</span>"
      +'<span class="cd-lunar" data-no-i18n>'+esc(lunarLabel(c.date))+'</span>'
      +(fest?'<span class="cd-fest" data-no-i18n>'+esc(fest)+'</span>':"")
      +(list.length?'<span class="cd-tag">预订 '+list.length+" 单 · "+nBooked+" 桌</span>"
        +'<span class="cd-free">空闲 '+(S.tables.length-nBooked)+" 桌</span>"
        :'<span class="cd-free">暂无预订</span>')
      +(anniv?'<span class="cd-remind">纪念日 '+anniv+" 位</span>":"")
      +"</button>"}).join("")
  +"</div>"
  /* 市别一排：每市别单数/桌数/人数/空桌，一眼看满没满 */
  +'<div class="cal-periods">'
  +__fsL107538.periods.map(function(pr){
    var st=resPeriodStats(resDate,pr);
    return '<button class="'+(__fsL107538.curPeriod&&pr.id===__fsL107538.curPeriod.id?"on":"")
     +'" data-act="cal-period" data-v="'+esc(pr.id)+'">'
     +'<b>'+esc(pr.name)+" "+esc(pr.start)+"-"+esc(pr.end)+'</b>'
     +'<span>'+st.orders+"单 · "+st.tables+"桌 · "+st.people+"人"
     +(st.banquets?" · 宴会"+st.banquets:"")+'</span>'
     +'<span>空闲 '+st.free+" 桌</span></button>"}).join("")
  +'</div>');
}
function __fsc107541(__fsL107538){
if(__fsL107538.curPeriod){
  __fsL107538.slots=(resSlots(__fsL107538.curPeriod));__fsL107538.half=(Math.ceil(__fsL107538.slots.length/2));
  __fsL107538.dayAll=(resOfDay(resDate));
  function slotBtn(t){
   var at=__fsL107538.dayAll.filter(function(r){return String(r.time).slice(0,5)===t});
   var bk={};at.forEach(function(r){if(r.table)bk[r.table]=1});
   var nB=Object.keys(bk).length,full=S.tables.length&&nB>=S.tables.length;
   var on=window._resSlot===t&&window._resSlotDate===resDate;
   return '<button class="'+(on?"on ":"")+(full?"full":"")
    +'" data-act="cal-slot" data-v="'+t+'"><b>'+t+'</b>'
    +'<span>'+(full?"已满":at.length?at.length+"单 · "+nB+"桌 · 空"+(S.tables.length-nB)
      :"空闲 "+S.tables.length+" 桌")+'</span></button>'}
  __fsL107538.h+='<div class="cal-slot-head">第一档</div><div class="cal-slots">'
   +__fsL107538.slots.slice(0,__fsL107538.half).map(slotBtn).join("")+'</div>'
   +'<div class="cal-slot-head">第二档</div><div class="cal-slots">'
   +__fsL107538.slots.slice(__fsL107538.half).map(slotBtn).join("")+'</div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri big" data-act="cal-new-at">'
   +esc(resDate.slice(5))+" "+esc(__fsL107538.curPeriod.name)
   +(window._resSlot&&window._resSlotDate===resDate?" "+esc(window._resSlot):"")
   +' 新增预订</button></div>'}
__fsL107538.h+="</div>";
__fsL107538.dayList=(resOfDay(resDate));
__fsL107538.now=(new Date());__fsL107538.nowMin=(__fsL107538.now.getHours()*60+__fsL107538.now.getMinutes());
__fsL107538.h+='<div class="card"><h3>'+esc(resDate)+(resDate===__fsL107538.todayS?"（今天）":"")
  +' <span data-no-i18n>'+esc(lunarFull(resDate))
  +(festivalOf(resDate)?" · "+esc(festivalOf(resDate)):"")+'</span>'
  +' 提醒</h3>';
if(__fsL107538.dayList.length)__fsL107538.h+=__fsL107538.dayList.map(function(r){
   var parts=r.time.split(":"),mins=parseInt(parts[0],10)*60+parseInt(parts[1],10);
   var soon=resDate===__fsL107538.todayS&&mins>=__fsL107538.nowMin&&mins-__fsL107538.nowMin<=120;
   var past=resDate===__fsL107538.todayS&&mins<__fsL107538.nowMin;
   return '<div class="remind-item"><span class="remind-time">'+esc(r.time)+"</span>"
     +"<span><b>"+esc(r.name)+"</b> "+r.people+"人 · "+esc(r.table)
     +(r.note?" · "+esc(r.note):"")
     +(r.preOrder?"<br>预点菜 "+esc(r.preOrder)+" · "+money(r.preAmount):"")
     +"<br><span class=\"muted\">"
    +(soon?"2小时内到店"
      :past?"已过预订时间，确认客人是否还来":"防撞单")
    +'</span></span><span class="grow"></span>'
     +'<button class="mini" data-act="reserve-preorder" data-id="'+r.id+'">预点菜</button>'
     +'<button class="mini" data-act="reserve-sms" data-id="'+r.id+'">发确认短信</button>'
     +'<button class="mini" data-act="reserve-arrive" data-id="'+r.id+'">到店接待</button></div>'}).join("");
 else __fsL107538.h+='<p class="muted">暂无预订</p>';
__fsL107538.annivs=(resScope(S.custFiles,"owner").filter(function(x){return x.anniversary===resDate.slice(5)}));
if(__fsL107538.annivs.length)__fsL107538.h+=__fsL107538.annivs.map(function(x){
   return '<div class="remind-item"><span class="remind-time">🎂</span><span><b>'
    +esc(x.name)+'</b> 纪念日/生日</span></div>'}).join("");
return {__r:1,v:(__fsL107538.h+"</div>")};
}
function reserveCalendar(){var __fsL107538={__this:this,__args:arguments};var __hs=[__fsc107539,__fsc107540,__fsc107541];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107538);if(__o&&__o.__r)return __o.v}}

/* 预订系统单独桌台设置：和自定义桌台卡一样全，改完只影响预订桌台 */
function __fsc107543(__fsL107542){
__fsL107542.colorF=function colorF(id,label,val){return '<label class="f" style="margin:0;min-width:110px"><span>'
  +label+'</span><input type="color" id="'+id+'" value="'+val+'" aria-label="'+label+'"></label>'};
__fsL107542.rangeF=function rangeF(id,label,min,max,val,unit){return '<label class="f" style="margin:0;min-width:170px"><span>'
  +label+' <b id="'+id+'-v">'+val+unit+'</b></span><input type="range" id="'+id
  +'" aria-label="'+label+'" min="'+min+'" max="'+max+'" value="'+val+'"></label>'};
}
function __fsp107570(__fsL107542){return ('<div class="card res-sec" id="resTableCfg"><h3>桌台设置</h3>'
  +'<div class="neon-preview">'
  +[["busy","A1","占用中","b-busy"],["prebill","A2","已打预结单","b-prebill"],
    ["reserved","A3","已预订","b-res"],["paid","A4","已结账","b-paid"],
    ["free","A5","空闲","b-free"]]
   .map(function(o){return '<button type="button" class="res-table st-'+o[0]+'">'
    +tableStatusEmoji(o[0])+'<b>'+o[1]+'</b> <span class="badge '+o[3]+'">'+o[2]+'</span>'
    +'<div class="rt-sub">6人桌</div><div class="rt-detail">'
    +(o[0]==="reserved"?"12:00 孙先生 6人<br>押金 200.00 已收":o[0]==="busy"?"3人<br>128.00":"")
    +'</div></button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">文字与大小</h3>'
  +'<div class="row" style="align-items:flex-end">'
  +__fsL107542.rangeF("res-tbl-font","文字大小",12,26,__fsL107542.c.fontSize,"px")
  +__fsL107542.colorF("res-tbl-text","文字颜色",__fsL107542.c.textColor)
  +'<label class="switch"><input type="checkbox" id="res-tbl-text-auto"'
  +(__fsL107542.c.textAuto?" checked":"")+'> 文字颜色自动（蓝底白字）</label></div>'
  +'<div class="row" style="align-items:center;margin-top:14px"><b>桌台卡长度</b>'
  +'<span class="muted">宽和高分别调，拖动实时预览</span><span class="grow"></span>'
  +'<button class="btn" data-act="res-tbl-size-reset">恢复自动大小</button></div>'
  +[["cardW","长度（宽）",__fsL107542.c.layout.cardW||220,120,360],
    ["cardH","高度",__fsL107542.c.layout.cardH||200,80,320]].map(function(r){
   return '<div class="row" style="align-items:center;margin-top:10px"><b>'+r[1]+'</b>'
    +'<input type="range" min="'+r[3]+'" max="'+r[4]+'" step="2" value="'+r[2]
    +'" data-res-tbl-size="'+r[0]+'" aria-label="'+r[1]+'" style="flex:1;min-width:140px">'
    +'<input type="number" min="'+r[3]+'" max="'+r[4]+'" step="2" value="'+r[2]
    +'" data-res-tbl-size-num="'+r[0]+'" aria-label="'+r[1]+'数字" style="width:90px"><span>px</span></div>'}).join("")
  +'<div style="margin-top:12px;overflow-x:auto"><button type="button" class="res-table st-reserved res-tbl-size-demo" style="width:'
  +(__fsL107542.c.layout.cardW||220)+'px;min-height:'+(__fsL107542.c.layout.cardH||200)+'px;box-sizing:border-box">'
  +'<b>A6</b> <span class="badge b-free">空闲</span> <span class="badge b-res">已预订</span>'
  +'<div class="rt-sub">8人桌</div><div class="rt-detail">12:00 孙先生 6人<br>押金 200.00 已收</div></button></div>'
  +'<h3 style="margin-top:20px">桌台卡排列</h3>'
  +'<div class="row" style="align-items:center"><b>排列方向</b>'
  +[["row","横排"],["col","纵排"]].map(function(o){
    return '<button class="btn'+(__fsL107542.c.layout.dir===o[0]?" pri":"")
     +'" data-act="res-tbl-layout" data-k="dir" data-v="'+o[0]+'" aria-pressed="'
     +(__fsL107542.c.layout.dir===o[0])+'">'+o[1]+(__fsL107542.c.layout.dir===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;margin-top:10px"><b>横排每行数量</b>'
  +'<input type="number" min="0" max="20" step="1" inputmode="numeric" data-res-tbl-layout-num="cols" value="'
  +(__fsL107542.c.layout.cols||"")+'" placeholder="自动" aria-label="横排每行数量" style="width:110px"><span>个</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b>纵排每列数量</b>'
  +'<input type="number" min="0" max="20" step="1" inputmode="numeric" data-res-tbl-layout-num="rows" value="'
  +(__fsL107542.c.layout.rows||"")+'" placeholder="自动" aria-label="纵排每列数量" style="width:110px"><span>个</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b>卡片大小</b>'
  +[["s","小"],["m","中"],["l","大"],["xl","特大"]].map(function(o){
    return '<button class="btn'+(__fsL107542.c.layout.size===o[0]?" pri":"")
     +'" data-act="res-tbl-layout" data-k="size" data-v="'+o[0]+'" aria-pressed="'
     +(__fsL107542.c.layout.size===o[0])+'">'+o[1]+(__fsL107542.c.layout.size===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">桌台整个霓虹</h3>'
  +'<label class="switch"><input type="checkbox" id="res-table-neon"'
  +(__fsL107542.c.neonOn?" checked":"")+'> 桌台整个霓虹发光（边框发光呼吸）</label>'
  +'<div class="row" style="align-items:flex-end;margin-top:10px">'
  +__fsL107542.ST.map(function(st){return __fsL107542.colorF("res-neon-"+st[0],st[1]+"颜色",__fsL107542.c.neon[st[0]])}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">桌台卡背景（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">彩虹是整卡流光，单色是纯单色平铺，无是素卡。选单色颜色会自动切到单色。</p>'
  +'<div class="row" style="margin:10px 0"><button class="btn" data-act="res-tbl-bg-all" data-v="rainbow">全部彩虹</button>'
  +'<button class="btn" data-act="res-tbl-bg-all" data-v="solid">全部单色</button>'
  +'<button class="btn" data-act="res-tbl-border-all" data-v="rainbow">全部彩虹边</button>'
  +'<button class="btn" data-act="res-tbl-border-all" data-v="solid">全部颜色边</button></div>'
  +__fsL107542.ST.map(function(st){var cfg=__fsL107542.c.bg[st[0]];
   return '<div class="tblbg-row"><b>'+st[1]+'</b>'
    +[["rainbow","彩虹"],["solid","单色"],["none","无"]].map(function(o){
      return '<button class="btn'+(cfg.mode===o[0]?" pri":"")
       +'" data-act="res-tbl-bg-mode" data-k="'+st[0]+'" data-v="'+o[0]
       +'" aria-pressed="'+(cfg.mode===o[0])+'">'+o[1]
       +(cfg.mode===o[0]?" · 已选":"")+'</button>'}).join("")
    +'<label class="muted">单色颜色 <input type="color" id="res-tblbg-'+st[0]
    +'" value="'+cfg.color+'" aria-label="'+st[1]+'单色颜色"></label></div>'}).join("")
  +'<h3 style="margin-top:20px">桌台边框（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">颜色边是状态色宽边一圈（开台橙红、预结粉、预订蓝、结账绿），彩虹边是七彩流光宽边一圈，无是不显示边框；彩虹/单色背景都能带颜色边或彩虹边。</p>'
  +__fsL107542.ST.map(function(st){var bm=__fsL107542.c.border[st[0]];
   return '<div class="tblbg-row"><b>'+st[1]+'</b>'
    +[["rainbow","彩虹边"],["solid","颜色边"],["none","无边"]].map(function(o){
      return '<button class="btn'+(bm===o[0]?" pri":"")
       +'" data-act="res-tbl-border-mode" data-k="'+st[0]+'" data-v="'+o[0]
       +'" aria-pressed="'+(bm===o[0])+'">'+o[1]
       +(bm===o[0]?" · 已选":"")+'</button>'}).join("")+'</div>'}).join("")
  +'<h3 style="margin-top:20px">灵动岛</h3>'
  +'<label class="switch"><input type="checkbox" id="res-island-on"'
  +(__fsL107542.c.island.on?" checked":"")+'> 预订桌台灵动岛总开关</label>'
  +'<div class="row" style="margin-top:6px">'
  +[["busy","占用中显示灵动岛"],["free","空闲显示灵动岛"],
    ["reserved","已预订显示灵动岛（预订信息滚动）"]].map(function(o){
    return '<label class="switch"><input type="checkbox" id="res-island-'+o[0]+'"'
     +(__fsL107542.c.island[o[0]]?" checked":"")+'> '+o[1]+'</label>'}).join("")
  +'</div><label class="f" style="max-width:320px"><span>滚动速度（越小越快） <b id="res-island-speed-v">')}
function __fsp107571(__fsL107542){return (S.theme.tableScrollSpeed||12)}
function __fsp107569(__fsL107542){return ((__fsp107570(__fsL107542) + __fsp107571(__fsL107542)))}
function __fsp107568(__fsL107542){return ((__fsp107569(__fsL107542) + ('</b></span><input type="range" id="res-island-speed" aria-label="滚动速度" min="4" max="30" step="1" value="')))}
function __fsp107572(__fsL107542){return (S.theme.tableScrollSpeed||12)}
function __fsp107567(__fsL107542){return ((__fsp107568(__fsL107542) + __fsp107572(__fsL107542)))}
function __fsp107566(__fsL107542){return ((__fsp107567(__fsL107542) + ('"></label>')))}
function __fsp107565(__fsL107542){return ((__fsp107566(__fsL107542) + ('<h3 style="margin-top:20px">灵动岛颜色模式</h3><div class="isl-modes">')))}
function __fsp107564(__fsL107542){return ((__fsp107565(__fsL107542) + (ISLAND_MODES.map(function(m){
    var col=m[0]==="custom"?__fsL107542.c.island.colors:m[2];
    var cap=m[0]==="rainbow"
     ?'background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff);color:#fff'
     :m[0]==="aurora"
     ?'background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff);color:#fff'
     :'background:linear-gradient(180deg,'+col.bg1+','+col.bg2+');color:'+col.text
      +';box-shadow:0 0 12px '+col.glow;
    return '<button class="isl-mode'+(__fsL107542.c.island.mode===m[0]?" on":"")
     +'" data-act="res-island-mode" data-v="'+m[0]+'" aria-pressed="'
     +(__fsL107542.c.island.mode===m[0])+'"><span class="isl-cap" style="'+cap
     +'"><i style="background:'+col.dot+';box-shadow:0 0 8px '+col.dot
     +'"></i>12:00 孙先生 · A6桌</span><b>'+m[1]
     +(__fsL107542.c.island.mode===m[0]?" · 已选":"")+'</b></button>'}).join(""))))}
function __fsp107563(__fsL107542){return ((__fsp107564(__fsL107542) + ('</div><div class="row" style="align-items:flex-end;margin-top:14px">')))}
function __fsp107562(__fsL107542){return ((__fsp107563(__fsL107542) + (__fsL107542.colorF("res-isl-bg1","灵动岛背景上色",__fsL107542.c.island.colors.bg1))))}
function __fsp107561(__fsL107542){return ((__fsp107562(__fsL107542) + (__fsL107542.colorF("res-isl-bg2","灵动岛背景下色",__fsL107542.c.island.colors.bg2))))}
function __fsp107560(__fsL107542){return ((__fsp107561(__fsL107542) + (__fsL107542.colorF("res-isl-text","灵动岛文字颜色",__fsL107542.c.island.colors.text))))}
function __fsp107559(__fsL107542){return ((__fsp107560(__fsL107542) + (__fsL107542.colorF("res-isl-dot","灵动岛圆点颜色",__fsL107542.c.island.colors.dot))))}
function __fsp107558(__fsL107542){return ((__fsp107559(__fsL107542) + (__fsL107542.colorF("res-isl-glow","灵动岛发光颜色",__fsL107542.c.island.colors.glow))))}
function __fsp107557(__fsL107542){return ((__fsp107558(__fsL107542) + ('</div><p class="muted">改任意一个颜色，自动切到「自定义颜色」。</p>')))}
function __fsp107556(__fsL107542){return ((__fsp107557(__fsL107542) + ('<h3 style="margin-top:20px">桌台动态表情</h3>')))}
function __fsp107573(__fsL107542){return (TABLE_EMOJI_ROWS.map(function(row){
    var key=row[0],label=row[1],cur=(__fsL107542.th.tableEmoji||{})[key]||"";
    return '<div class="tbl-emoji-row"><div class="tbl-emoji-head"><b>'+label+'</b>'
     +'<input id="emoji-table-'+key+'" value="'+esc(cur==="none"?"":cur)
     +'" placeholder="自己输入表情" aria-label="'+label+'"></div>'
     +'<div class="emoji-grid tbl-emoji-grid">'
     +row[2].map(function(e){
       return '<button data-act="emoji-table-pick" data-st="'+key+'" data-v="'+e
        +'" class="'+(cur===e?"on":"")+'" aria-label="'+label+" "+e
        +'"><span class="emo">'+e+"</span></button>"}).join("")
     +(key==="scroll"
       ?'<button data-act="emoji-table-pick" data-st="scroll" data-v="" class="tbl-emoji-txt'
        +(cur===""?" on":"")+'">跟随营业中</button>':"")
     +'<button data-act="emoji-table-pick" data-st="'+key+'" data-v="none" class="tbl-emoji-txt'
     +(cur==="none"?" on":"")+'" aria-label="去掉'+label+'">无</button>'
     +"</div></div>"}).join(""))}
function __fsp107555(__fsL107542){return ((__fsp107556(__fsL107542) + __fsp107573(__fsL107542)))}
function __fsp107554(__fsL107542){return ((__fsp107555(__fsL107542) + ('<h3 style="margin-top:20px">桌台显示信息</h3>')))}
function __fsp107553(__fsL107542){return ((__fsp107554(__fsL107542) + ('<div class="row"><label class="switch"><input type="checkbox" id="res-tbl-graphic"')))}
function __fsp107552(__fsL107542){return ((__fsp107553(__fsL107542) + (__fsL107542.c.showGraphic?" checked":"")))}
function __fsp107551(__fsL107542){return ((__fsp107552(__fsL107542) + ('> 显示桌台图形</label>')))}
function __fsp107550(__fsL107542){return ((__fsp107551(__fsL107542) + ('<label class="switch"><input type="checkbox" id="res-tbl-seats"')))}
function __fsp107549(__fsL107542){return ((__fsp107550(__fsL107542) + (__fsL107542.c.showSeats?" checked":"")))}
function __fsp107548(__fsL107542){return ((__fsp107549(__fsL107542) + ('> 显示座位数</label></div>')))}
function __fsp107547(__fsL107542){return ((__fsp107548(__fsL107542) + (reserveTableFieldsCfg().map(function(f){
    return '<div class="tbl-field-row">'
     +'<button class="btn" data-act="res-tbl-field-up" data-k="'+f.k+'" aria-label="上移'+esc(f.label)+'">↑</button>'
     +'<button class="btn" data-act="res-tbl-field-down" data-k="'+f.k+'" aria-label="下移'+esc(f.label)+'">↓</button>'
     +'<label class="switch" style="padding:0"><input type="checkbox" data-res-tbl-field-on="'+f.k+'"'
     +(f.on?" checked":"")+' aria-label="显示'+esc(f.label)+'"></label>'
     +'<input type="text" data-res-tbl-field-label="'+f.k+'" value="'+esc(f.label)+'" aria-label="字段名称">'
     +'</div>'}).join(""))))}
function __fsp107546(__fsL107542){return ((__fsp107547(__fsL107542) + ('<div class="row" style="margin-top:16px">')))}
function __fsp107545(__fsL107542){return ((__fsp107546(__fsL107542) + ('<button class="btn" data-act="res-tbl-sync-custom">同步自定义桌台设置</button>')))}
function __fsp107544(__fsL107542){return ((__fsp107545(__fsL107542) + ('<button class="btn" data-act="res-tbl-reset">恢复默认</button></div>')))}
function __fsc107574(__fsL107542){
__fsL107542.c=(reserveTableCfg());__fsL107542.th=(S.theme);
__fsL107542.ST=([["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]);
__fsL107542.h=((__fsp107544(__fsL107542) + ('</div>')));
return {__r:1,v:(__fsL107542.h)};
}
function reserveTableSettingsHtml(){var __fsL107542={__this:this,__args:arguments};var __hs=[__fsc107543,__fsc107574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107542);if(__o&&__o.__r)return __o.v}}
