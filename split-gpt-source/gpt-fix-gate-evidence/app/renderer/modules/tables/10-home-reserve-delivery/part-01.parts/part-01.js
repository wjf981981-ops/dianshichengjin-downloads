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
