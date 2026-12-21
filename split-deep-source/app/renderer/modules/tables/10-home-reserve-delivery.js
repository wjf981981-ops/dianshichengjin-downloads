/* 点食成金主脚本模块 10-home-reserve-delivery.js：客服/首页/预订/外卖/销售经理（原 index.html 24486-27486 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 客服模块：商家只联系客服；连接设置只在管理员后台配置，商家端不显示、不编辑 ---------- */
function vService(){
 var st=S.settings;
 var hc=(typeof hqContact==="function")?hqContact():{phone:"18641257928",wechat:"18641257928"};
 var _comp=(typeof O==="function")?O().complaints:[];
 var _compOpen=_comp.filter(function(x){return x.st!=="已解决"}).length;
 var _revN=(S.gap3&&Array.isArray(S.gap3.reviews))?S.gap3.reviews.length:0;
 return '<div class="sec-title"><b>客服</b></div>'
  +'<div class="module-grid">'
  +'<button class="module-card" data-act="ai-service"><span class="go">→</span><div class="mic">'+icon("boss")+'</div><b>AI客服</b></button>'
  +'<button class="module-card" data-act="service"><span class="go">→</span><div class="mic">'+icon("service")+'</div><b>联系客服</b></button>'
  +'<button class="module-card" data-act="go" data-v="remote"><span class="go">→</span><div class="mic">'+icon("monitor")+'</div><b>远程维护</b></button>'
  +'</div>'
  +'<div class="card" style="margin-top:16px"><h3>联系总部</h3>'
  +'<p>总部电话：<b style="font-size:20px">'+esc(hc.phone||"18641257928")+'</b></p>'
  +'<p>总部微信：<b style="font-size:20px">'+esc(hc.wechat||"18641257928")+'</b></p>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<button class="btn pri" data-act="hq-copy" data-v="phone">复制电话</button>'
  +'<button class="btn" data-act="hq-copy" data-v="wechat">复制微信号</button>'
  +'<button class="btn" data-act="hq-contact">总部二维码</button></div>'
  +'<h3 style="margin-top:18px">客服状态</h3>'
  +'<p>AI客服 <span class="badge b-free">可用</span></p>'
  +'<p>远程维护 <span class="badge '+(cloudToken()?"b-free":"b-gray")+'">'
  +(cloudToken()?"云端已登录":"云端未登录 · 未接通")+'</span></p>'
  +'<p>客诉处理 <span class="badge '+(_compOpen?"b-busy":"b-free")+'">处理中 '
  +_compOpen+" 条 · 共 "+_comp.length+' 条</span></p>'
  +'<p>评价统一回复 <span class="badge b-gray">本机登记 '+_revN+' 条 · 平台未接通</span></p>'
  +'</div>'
  +((safeQr(st.serviceQr)||st.serviceMeeting||safeLink(st.serviceLink))
   ?'<div class="card"><h3>联系客服</h3>'
    +(safeQr(st.serviceQr)?'<div style="text-align:center"><img loading="lazy" decoding="async" src="'+esc(safeQr(st.serviceQr))+'" alt="客服微信二维码" style="width:180px;border-radius:12px"><p>微信扫码加客服</p></div>':"")
    +(st.serviceMeeting?'<p>微信会议号：<b style="font-size:19px">'+esc(st.serviceMeeting)+"</b></p>":"")
    +(safeLink(st.serviceLink)?'<div class="row"><a class="btn pri big" style="text-decoration:none;display:inline-flex;align-items:center" href="'+esc(safeLink(st.serviceLink))+'" target="_blank" rel="noopener">打开微信客服</a></div>':"")
    +"</div>"
   :'')}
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
function vHome(){
 var mods=[["biz","营业","桌台 · 点菜 · 结账 · 账单查询"],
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
  ["system","系统设置","自定义系统 · 店名块 · 主题布局 · 终端监控 · 短信 · 支付"]];
 if(!(S.store&&S.store.mode==="烘焙"))
  mods=mods.filter(function(m){return m[0]!=="bakery"});
 mods=mods.filter(function(m){return modeNavAllowed(m[0])});
 var _secRole=(typeof currentRoleName==="function")?currentRoleName():"";
 try{staffRolesEnsure()}catch(e){}
 if(_secRole&&_secRole!=="集团总经理")
  mods=mods.filter(function(m){
   return typeof secCan!=="function"||secCan(m[0])});
 if(liteMode())mods=mods.filter(function(m){return liteAllowed(m[0])});
 var h='';
 var csH=merchantLoggedStore()||currentStore(),csSt=storeState(csH);
 if(csH&&csSt!=="active")h+='<div class="card" style="border:1px solid #c93b32"><h3>'
   +(csSt==="expired"?"本店账号已到期，只能停在首页":"本店系统已被停用，只能停在首页")+'</h3>'
   +'<p class="muted">'+esc(csH.storeName)+' · 商户号 '+esc(csH.merchantId||"")
   +' · '+esc(licStatusText(csH))
   +'，其他功能都点不开，续费后点云授权联网复核（或输入新授权码）立即恢复。</p>'
   +licActivateRow("lic-home")
   +'<div class="row" style="margin-top:10px"><button class="btn pri big" data-act="service">联系服务商续费</button>'
   +'<button class="btn big" data-act="upgrade-open">直接升级</button>'
   +'</div></div>';
 var csDl=expiryDaysLeft(csH),csCfg=ensureExpiryCfg();
 if(csH&&csSt==="active"&&csDl!==null&&(csDl<0||expiryRemindHit(csH)))
  h+='<div class="card" style="border:2px solid #d9930d"><h3>'
   +(csDl<0?"本店账号已到期":"本店账号还剩 "+csDl+" 天到期")+'</h3>'
   +'<p class="muted">'+esc(csH.storeName)+' · 到期日 '+esc(csH.expire)
   +(csDl<0
     ?((csCfg.autoDisable||csH.license||csH.licRequired)
       ?" · 宽限期中，"+expiryStopDate(csH)+" 自动停用"
       :" · 自动停用已关，只提醒不停用")
     :((csCfg.autoDisable||csH.license||csH.licRequired)
       ?" · 到期后"+(csCfg.graceDays?"宽限 "+csCfg.graceDays+" 天，":"")
         +expiryStopDate(csH)+" 自动停用"
       :" · 自动停用已关，到期只提醒不停用"))
   +'，续费后到期日顺延。</p>'
   +'<div class="row"><button class="btn pri" data-act="service">联系服务商续费</button>'
   +'<button class="btn" data-act="go" data-v="system">到期提醒设置</button></div></div>';
 var cgH=currentGroup();
 if(cgH)mods=mods.map(function(m){return m[0]==="group"
   ?["group","集团管理 · "+cgH.name,groupStores(cgH).length+" 家旗下门店 · 菜单会员营销 · 供应链"]:m});
 /* 磁贴布局：顺序 + 大小保存在本机 */
 if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
 if(!Array.isArray(S.moduleLayout.order))S.moduleLayout.order=[];
 if(!S.moduleLayout.sizes)S.moduleLayout.sizes={};
 if(!S.moduleLayout.iconSizes)S.moduleLayout.iconSizes={};
 var modKeys=mods.map(function(m){return m[0]});
 try{androidHideSeed()}catch(e){}
 var _hiddenTiles=(typeof menuHiddenMap==="function")?(menuHiddenMap()["tile"]||[]):[];
 /* 只用本地副本排序：员工角色过滤后的可见集绝不回写保存的布局顺序 */
 var _tileOrder=S.moduleLayout.order.filter(function(k){
  return modKeys.indexOf(k)>=0||_hiddenTiles.indexOf(k)>=0});
 modKeys.forEach(function(k){
  if(_tileOrder.indexOf(k)<0){
   if(k==="reports")_tileOrder.splice(1,0,k);
   else if(k==="delivery")_tileOrder.splice(2,0,k);
   else _tileOrder.push(k)}});
 if(!S.moduleLayout.deliveryMoved&&modKeys.indexOf("delivery")>=0){
  var dlIdx=_tileOrder.indexOf("delivery");
  if(dlIdx>1){_tileOrder.splice(dlIdx,1);
   _tileOrder.splice(1,0,"delivery");
   var _so=S.moduleLayout.order,_sdl=_so.indexOf("delivery");
   if(_sdl>1){_so.splice(_sdl,1);_so.splice(1,0,"delivery")}}
  S.moduleLayout.deliveryMoved=true}
 mods=_tileOrder.map(function(k){
  return mods.filter(function(m){return m[0]===k})[0]}).filter(Boolean)
  .filter(function(m){return _hiddenTiles.indexOf(m[0])<0});
 try{cxEnsure();cxSyncGroups();setTimeout(cxGroupPopupCheck,600)}catch(e){}
 var _cxUn=0;try{_cxUn=cxUnreadTotal()}catch(e){}
 h+='<div class="tile-bar" style="justify-content:space-between;margin-top:6px"><div class="sec-title" style="margin:0"><b>全部模块</b></div><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">'
  +(window._tileEdit
   ?'<button class="btn pri big" data-act="tile-save">保存布局</button>'
    +'<button class="btn big" data-act="tile-reset">恢复默认</button>'
    +'<span class="muted">拖动排列 · ＋/－改大小</span>'
   :'<button class="btn big" data-act="tile-edit">编辑磁贴布局</button>')
  +((typeof menuRestorePlusHtml==="function")?menuRestorePlusHtml("tile"):"")
  +'</div></div>';
 try{if(merchantLoggedStore()&&!currentShiftReserve()
   &&sessionStorage.getItem("dscj_shift_snooze")===today()+"|"+currentShiftLabel())
  h+='<div class="card" style="border:2px solid #d9930d"><div class="row">'
   +'<b>开班登记 · 备用金未登记</b><span class="grow"></span>'
   +'<button class="btn pri big" data-act="shift-reserve-open">去登记</button></div></div>'}catch(e){}
 h+='<div class="module-grid" id="tileGrid">'+mods.map(function(m,i){
  var modOff=csH&&(csSt!=="active"||(csH.disabledModules||[]).indexOf(m[0])>=0);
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
 return h;
}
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
function festivalOf(dateStr){
 var lang=calLang(),md=dateStr.slice(5);
 if(lang==="ko"){
  var ks={"01-01":"신정","03-01":"삼일절","05-05":"어린이날","06-06":"현충일",
   "08-15":"광복절","10-03":"개천절","10-09":"한글날","12-25":"크리스마스"};
  var k=lunarOf(dateStr,"dangi");
  if(k&&!k.leap){
   var kf={"1-1":"설날","1-15":"정월대보름","4-8":"석가탄신일","5-5":"단오","8-15":"추석"};
   if(kf[k.month+"-"+k.day])return kf[k.month+"-"+k.day];
   if(isLunarEve(dateStr,"dangi"))return "설 전날"}
  return ks[md]||""}
 if(lang==="ja"){
  var js={"01-01":"元日","02-11":"建国記念の日","02-23":"天皇誕生日","04-29":"昭和の日",
   "05-03":"憲法記念日","05-04":"みどりの日","05-05":"こどもの日","08-11":"山の日",
   "11-03":"文化の日","11-23":"勤労感謝の日","12-31":"大晦日"};
  if(js[md])return js[md];
  var mm=dateStr.slice(5,7);
  if(mm==="01"&&nthWeekday(dateStr,2,1))return "成人の日";
  if(mm==="07"&&nthWeekday(dateStr,3,1))return "海の日";
  if(mm==="09"&&nthWeekday(dateStr,3,1))return "敬老の日";
  if(mm==="10"&&nthWeekday(dateStr,2,1))return "スポーツの日";
  var eq={"2024":["03-20","09-22"],"2025":["03-20","09-23"],"2026":["03-20","09-23"],
   "2027":["03-21","09-23"],"2028":["03-20","09-22"],"2029":["03-20","09-23"],
   "2030":["03-20","09-23"]}[dateStr.slice(0,4)]||["03-20","09-23"];
  if(md===eq[0])return "春分の日";
  if(md===eq[1])return "秋分の日";
  return ""}
 if(lang==="en"){
  var es={"01-01":"New Year's Day","02-14":"Valentine's Day","03-17":"St. Patrick's Day",
   "07-04":"Independence Day","10-31":"Halloween","12-24":"Christmas Eve",
   "12-25":"Christmas Day","12-31":"New Year's Eve"};
  if(es[md])return es[md];
  var em=dateStr.slice(5,7);
  if(em==="05"&&nthWeekday(dateStr,2,0))return "Mother's Day";
  if(em==="06"&&nthWeekday(dateStr,3,0))return "Father's Day";
  if(em==="11"&&nthWeekday(dateStr,4,4))return "Thanksgiving";
  return ""}
 var l=lunarOf(dateStr);
 if(lang==="tw"){
  var ts={"01-01":"元旦","02-28":"和平紀念日","04-04":"兒童節","05-01":"勞動節",
   "10-10":"國慶日","12-25":"行憲紀念日"};
  if(l&&!l.leap){
   var tf={"1-1":"春節","1-15":"元宵節","5-5":"端午節","7-7":"七夕",
    "8-15":"中秋節","9-9":"重陽節","12-8":"臘八節"};
   if(tf[l.month+"-"+l.day])return tf[l.month+"-"+l.day];
   if(isLunarEve(dateStr))return "除夕"}
  return ts[md]||""}
 var solar={"01-01":"元旦","02-14":"情人节","03-08":"妇女节","05-01":"劳动节",
  "06-01":"儿童节","10-01":"国庆节","12-25":"圣诞节"};
 if(l&&!l.leap){
  var lf={"1-1":"春节","1-15":"元宵节","2-2":"龙抬头","5-5":"端午节","7-7":"七夕",
   "8-15":"中秋节","9-9":"重阳节","12-8":"腊八节","12-23":"小年"};
  var kk=l.month+"-"+l.day;
  if(lf[kk])return lf[kk];
  if(isLunarEve(dateStr))return "除夕"}
 return solar[md]||""}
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
function reserveCalendar(){
 var y=parseInt(resMonth.slice(0,4),10),m=parseInt(resMonth.slice(5,7),10);
 var first=new Date(y,m-1,1),startDow=(first.getDay()+6)%7;
 var days=new Date(y,m,0).getDate(),prevDays=new Date(y,m-1,0).getDate();
 var todayS=localToday();
 function ds(yy,mm,dd){return yy+"-"+String(mm).padStart(2,"0")+"-"+String(dd).padStart(2,"0")}
 function offsetDate(base,n){var d=new Date(base+"T12:00:00");d.setDate(d.getDate()+n);
  return ds(d.getFullYear(),d.getMonth()+1,d.getDate())}
 var cells=[];
 for(var i=startDow-1;i>=0;i--){var pm=m===1?12:m-1,py=m===1?y-1:y;
  cells.push({d:prevDays-i,date:ds(py,pm,prevDays-i),other:true})}
 for(var d=1;d<=days;d++)cells.push({d:d,date:ds(y,m,d),other:false});
 while(cells.length%7){var nm=m===12?1:m+1,ny=m===12?y+1:y;
  var nd=cells.length-startDow-days+1;
  cells.push({d:nd,date:ds(ny,nm,nd),other:true})}
 var periods=resPeriods();
 /* 没点市别不默认选中变色（老公2026-12-21）：点了才黑金 */
 var curPeriod=periods.filter(function(pr){return pr.id===window._resPeriod})[0]||null;
 var h='<div class="card"><div class="cal-head"><b>'+y+"年"+m+'月 预订日历</b>'
  +'<span class="muted" data-no-i18n>'+esc(lunarFull(resDate))+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="cal-prev">‹ 上月</button>'
  +'<button class="btn" data-act="cal-today">回到今天</button>'
  +'<button class="btn" data-act="cal-next">下月 ›</button></div>'
  /* 快捷日期条：今/明/后+一周，不用翻月历 */
  +'<div class="cal-quick">'
  +[0,1,2,3,4,5,6,7].map(function(n){
    var date=offsetDate(todayS,n),list=resOfDay(date);
    var booked={};list.forEach(function(r){if(r.table)booked[r.table]=1});
    var label=n===0?"今天":n===1?"明天":n===2?"后天"
     :"周"+"日一二三四五六"[new Date(date+"T12:00:00").getDay()];
    return '<button class="'+(date===(window._calQuickDate||todayS)?"on":"")+'" data-act="cal-quick" data-date="'+date+'">'
     +'<b>'+label+" "+date.slice(5)+'</b>'
     +'<span data-no-i18n>'+esc(lunarLabel(date))+(festivalOf(date)?" · "+esc(festivalOf(date)):"")+'</span>'
     +'<span>'+(list.length?list.length+"单 · "+Object.keys(booked).length+"桌 · "
       +list.reduce(function(s,r){return s+(+r.people||0)},0)+"人":"暂无预订")+'</span></button>'}).join("")
  +'</div>'
  +'<div class="cal-grid">'
  +["一","二","三","四","五","六","日"].map(function(w){
     return '<div class="cal-wd">周'+w+"</div>"}).join("")
  +cells.map(function(c){
     var list=resOfDay(c.date);
     var booked={};list.forEach(function(r){booked[r.table]=1});
     var nBooked=Object.keys(booked).length;
     var anniv=resScope(S.custFiles,"owner").filter(function(x){
       return x.anniversary===c.date.slice(5)}).length;
     var dow=new Date(c.date+"T12:00:00").getDay();
     var fest=festivalOf(c.date);
     return '<button class="cal-day'+(c.other?" other":"")
      +((dow===0||dow===6)?" weekend":"")
      +(c.date===todayS?" is-today":"")+(c.date===resDate?" sel":"")
      +'" data-act="cal-day" data-date="'+c.date+'" aria-label="'+c.date
      +(list.length?" 预订"+list.length+"单":"")+'">'
      +'<span class="cd-num">'+c.d+(c.date===todayS?" 今天":"")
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
  +periods.map(function(pr){
    var st=resPeriodStats(resDate,pr);
    return '<button class="'+(curPeriod&&pr.id===curPeriod.id?"on":"")
     +'" data-act="cal-period" data-v="'+esc(pr.id)+'">'
     +'<b>'+esc(pr.name)+" "+esc(pr.start)+"-"+esc(pr.end)+'</b>'
     +'<span>'+st.orders+"单 · "+st.tables+"桌 · "+st.people+"人"
     +(st.banquets?" · 宴会"+st.banquets:"")+'</span>'
     +'<span>空闲 '+st.free+" 桌</span></button>"}).join("")
  +'</div>';
 if(curPeriod){
  var slots=resSlots(curPeriod),half=Math.ceil(slots.length/2);
  var dayAll=resOfDay(resDate);
  function slotBtn(t){
   var at=dayAll.filter(function(r){return String(r.time).slice(0,5)===t});
   var bk={};at.forEach(function(r){if(r.table)bk[r.table]=1});
   var nB=Object.keys(bk).length,full=S.tables.length&&nB>=S.tables.length;
   var on=window._resSlot===t&&window._resSlotDate===resDate;
   return '<button class="'+(on?"on ":"")+(full?"full":"")
    +'" data-act="cal-slot" data-v="'+t+'"><b>'+t+'</b>'
    +'<span>'+(full?"已满":at.length?at.length+"单 · "+nB+"桌 · 空"+(S.tables.length-nB)
      :"空闲 "+S.tables.length+" 桌")+'</span></button>'}
  h+='<div class="cal-slot-head">第一档</div><div class="cal-slots">'
   +slots.slice(0,half).map(slotBtn).join("")+'</div>'
   +'<div class="cal-slot-head">第二档</div><div class="cal-slots">'
   +slots.slice(half).map(slotBtn).join("")+'</div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri big" data-act="cal-new-at">'
   +esc(resDate.slice(5))+" "+esc(curPeriod.name)
   +(window._resSlot&&window._resSlotDate===resDate?" "+esc(window._resSlot):"")
   +' 新增预订</button></div>'}
 h+="</div>";
 var dayList=resOfDay(resDate);
 var now=new Date(),nowMin=now.getHours()*60+now.getMinutes();
 h+='<div class="card"><h3>'+esc(resDate)+(resDate===todayS?"（今天）":"")
  +' <span data-no-i18n>'+esc(lunarFull(resDate))
  +(festivalOf(resDate)?" · "+esc(festivalOf(resDate)):"")+'</span>'
  +' 提醒</h3>';
 if(dayList.length)h+=dayList.map(function(r){
   var parts=r.time.split(":"),mins=parseInt(parts[0],10)*60+parseInt(parts[1],10);
   var soon=resDate===todayS&&mins>=nowMin&&mins-nowMin<=120;
   var past=resDate===todayS&&mins<nowMin;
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
 else h+='<p class="muted">暂无预订</p>';
 var annivs=resScope(S.custFiles,"owner").filter(function(x){return x.anniversary===resDate.slice(5)});
 if(annivs.length)h+=annivs.map(function(x){
   return '<div class="remind-item"><span class="remind-time">🎂</span><span><b>'
    +esc(x.name)+'</b> 纪念日/生日</span></div>'}).join("");
 return h+"</div>"}

/* 预订系统单独桌台设置：和自定义桌台卡一样全，改完只影响预订桌台 */
function reserveTableSettingsHtml(){
 var c=reserveTableCfg(),th=S.theme;
 function colorF(id,label,val){return '<label class="f" style="margin:0;min-width:110px"><span>'
  +label+'</span><input type="color" id="'+id+'" value="'+val+'" aria-label="'+label+'"></label>'}
 function rangeF(id,label,min,max,val,unit){return '<label class="f" style="margin:0;min-width:170px"><span>'
  +label+' <b id="'+id+'-v">'+val+unit+'</b></span><input type="range" id="'+id
  +'" aria-label="'+label+'" min="'+min+'" max="'+max+'" value="'+val+'"></label>'}
 var ST=[["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]];
 var h='<div class="card res-sec" id="resTableCfg"><h3>桌台设置</h3>'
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
  +rangeF("res-tbl-font","文字大小",12,26,c.fontSize,"px")
  +colorF("res-tbl-text","文字颜色",c.textColor)
  +'<label class="switch"><input type="checkbox" id="res-tbl-text-auto"'
  +(c.textAuto?" checked":"")+'> 文字颜色自动（蓝底白字）</label></div>'
  +'<div class="row" style="align-items:center;margin-top:14px"><b>桌台卡长度</b>'
  +'<span class="muted">宽和高分别调，拖动实时预览</span><span class="grow"></span>'
  +'<button class="btn" data-act="res-tbl-size-reset">恢复自动大小</button></div>'
  +[["cardW","长度（宽）",c.layout.cardW||220,120,360],
    ["cardH","高度",c.layout.cardH||200,80,320]].map(function(r){
   return '<div class="row" style="align-items:center;margin-top:10px"><b>'+r[1]+'</b>'
    +'<input type="range" min="'+r[3]+'" max="'+r[4]+'" step="2" value="'+r[2]
    +'" data-res-tbl-size="'+r[0]+'" aria-label="'+r[1]+'" style="flex:1;min-width:140px">'
    +'<input type="number" min="'+r[3]+'" max="'+r[4]+'" step="2" value="'+r[2]
    +'" data-res-tbl-size-num="'+r[0]+'" aria-label="'+r[1]+'数字" style="width:90px"><span>px</span></div>'}).join("")
  +'<div style="margin-top:12px;overflow-x:auto"><button type="button" class="res-table st-reserved res-tbl-size-demo" style="width:'
  +(c.layout.cardW||220)+'px;min-height:'+(c.layout.cardH||200)+'px;box-sizing:border-box">'
  +'<b>A6</b> <span class="badge b-free">空闲</span> <span class="badge b-res">已预订</span>'
  +'<div class="rt-sub">8人桌</div><div class="rt-detail">12:00 孙先生 6人<br>押金 200.00 已收</div></button></div>'
  +'<h3 style="margin-top:20px">桌台卡排列</h3>'
  +'<div class="row" style="align-items:center"><b>排列方向</b>'
  +[["row","横排"],["col","纵排"]].map(function(o){
    return '<button class="btn'+(c.layout.dir===o[0]?" pri":"")
     +'" data-act="res-tbl-layout" data-k="dir" data-v="'+o[0]+'" aria-pressed="'
     +(c.layout.dir===o[0])+'">'+o[1]+(c.layout.dir===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;margin-top:10px"><b>横排每行数量</b>'
  +'<input type="number" min="0" max="20" step="1" inputmode="numeric" data-res-tbl-layout-num="cols" value="'
  +(c.layout.cols||"")+'" placeholder="自动" aria-label="横排每行数量" style="width:110px"><span>个</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b>纵排每列数量</b>'
  +'<input type="number" min="0" max="20" step="1" inputmode="numeric" data-res-tbl-layout-num="rows" value="'
  +(c.layout.rows||"")+'" placeholder="自动" aria-label="纵排每列数量" style="width:110px"><span>个</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b>卡片大小</b>'
  +[["s","小"],["m","中"],["l","大"],["xl","特大"]].map(function(o){
    return '<button class="btn'+(c.layout.size===o[0]?" pri":"")
     +'" data-act="res-tbl-layout" data-k="size" data-v="'+o[0]+'" aria-pressed="'
     +(c.layout.size===o[0])+'">'+o[1]+(c.layout.size===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">桌台整个霓虹</h3>'
  +'<label class="switch"><input type="checkbox" id="res-table-neon"'
  +(c.neonOn?" checked":"")+'> 桌台整个霓虹发光（边框发光呼吸）</label>'
  +'<div class="row" style="align-items:flex-end;margin-top:10px">'
  +ST.map(function(st){return colorF("res-neon-"+st[0],st[1]+"颜色",c.neon[st[0]])}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">桌台卡背景（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">彩虹是整卡流光，单色是纯单色平铺，无是素卡。选单色颜色会自动切到单色。</p>'
  +'<div class="row" style="margin:10px 0"><button class="btn" data-act="res-tbl-bg-all" data-v="rainbow">全部彩虹</button>'
  +'<button class="btn" data-act="res-tbl-bg-all" data-v="solid">全部单色</button>'
  +'<button class="btn" data-act="res-tbl-border-all" data-v="rainbow">全部彩虹边</button>'
  +'<button class="btn" data-act="res-tbl-border-all" data-v="solid">全部颜色边</button></div>'
  +ST.map(function(st){var cfg=c.bg[st[0]];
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
  +ST.map(function(st){var bm=c.border[st[0]];
   return '<div class="tblbg-row"><b>'+st[1]+'</b>'
    +[["rainbow","彩虹边"],["solid","颜色边"],["none","无边"]].map(function(o){
      return '<button class="btn'+(bm===o[0]?" pri":"")
       +'" data-act="res-tbl-border-mode" data-k="'+st[0]+'" data-v="'+o[0]
       +'" aria-pressed="'+(bm===o[0])+'">'+o[1]
       +(bm===o[0]?" · 已选":"")+'</button>'}).join("")+'</div>'}).join("")
  +'<h3 style="margin-top:20px">灵动岛</h3>'
  +'<label class="switch"><input type="checkbox" id="res-island-on"'
  +(c.island.on?" checked":"")+'> 预订桌台灵动岛总开关</label>'
  +'<div class="row" style="margin-top:6px">'
  +[["busy","占用中显示灵动岛"],["free","空闲显示灵动岛"],
    ["reserved","已预订显示灵动岛（预订信息滚动）"]].map(function(o){
    return '<label class="switch"><input type="checkbox" id="res-island-'+o[0]+'"'
     +(c.island[o[0]]?" checked":"")+'> '+o[1]+'</label>'}).join("")
  +'</div><label class="f" style="max-width:320px"><span>滚动速度（越小越快） <b id="res-island-speed-v">'
  +(S.theme.tableScrollSpeed||12)+'</b></span><input type="range" id="res-island-speed" aria-label="滚动速度" min="4" max="30" step="1" value="'
  +(S.theme.tableScrollSpeed||12)+'"></label>'
  +'<h3 style="margin-top:20px">灵动岛颜色模式</h3><div class="isl-modes">'
  +ISLAND_MODES.map(function(m){
    var col=m[0]==="custom"?c.island.colors:m[2];
    var cap=m[0]==="rainbow"
     ?'background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff);color:#fff'
     :m[0]==="aurora"
     ?'background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff);color:#fff'
     :'background:linear-gradient(180deg,'+col.bg1+','+col.bg2+');color:'+col.text
      +';box-shadow:0 0 12px '+col.glow;
    return '<button class="isl-mode'+(c.island.mode===m[0]?" on":"")
     +'" data-act="res-island-mode" data-v="'+m[0]+'" aria-pressed="'
     +(c.island.mode===m[0])+'"><span class="isl-cap" style="'+cap
     +'"><i style="background:'+col.dot+';box-shadow:0 0 8px '+col.dot
     +'"></i>12:00 孙先生 · A6桌</span><b>'+m[1]
     +(c.island.mode===m[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div><div class="row" style="align-items:flex-end;margin-top:14px">'
  +colorF("res-isl-bg1","灵动岛背景上色",c.island.colors.bg1)
  +colorF("res-isl-bg2","灵动岛背景下色",c.island.colors.bg2)
  +colorF("res-isl-text","灵动岛文字颜色",c.island.colors.text)
  +colorF("res-isl-dot","灵动岛圆点颜色",c.island.colors.dot)
  +colorF("res-isl-glow","灵动岛发光颜色",c.island.colors.glow)
  +'</div><p class="muted">改任意一个颜色，自动切到「自定义颜色」。</p>'
  +'<h3 style="margin-top:20px">桌台动态表情</h3>'
  +TABLE_EMOJI_ROWS.map(function(row){
    var key=row[0],label=row[1],cur=(th.tableEmoji||{})[key]||"";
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
     +"</div></div>"}).join("")
  +'<h3 style="margin-top:20px">桌台显示信息</h3>'
  +'<div class="row"><label class="switch"><input type="checkbox" id="res-tbl-graphic"'
  +(c.showGraphic?" checked":"")+'> 显示桌台图形</label>'
  +'<label class="switch"><input type="checkbox" id="res-tbl-seats"'
  +(c.showSeats?" checked":"")+'> 显示座位数</label></div>'
  +reserveTableFieldsCfg().map(function(f){
    return '<div class="tbl-field-row">'
     +'<button class="btn" data-act="res-tbl-field-up" data-k="'+f.k+'" aria-label="上移'+esc(f.label)+'">↑</button>'
     +'<button class="btn" data-act="res-tbl-field-down" data-k="'+f.k+'" aria-label="下移'+esc(f.label)+'">↓</button>'
     +'<label class="switch" style="padding:0"><input type="checkbox" data-res-tbl-field-on="'+f.k+'"'
     +(f.on?" checked":"")+' aria-label="显示'+esc(f.label)+'"></label>'
     +'<input type="text" data-res-tbl-field-label="'+f.k+'" value="'+esc(f.label)+'" aria-label="字段名称">'
     +'</div>'}).join("")
  +'<div class="row" style="margin-top:16px">'
  +'<button class="btn" data-act="res-tbl-sync-custom">同步自定义桌台设置</button>'
  +'<button class="btn" data-act="res-tbl-reset">恢复默认</button></div>'
  +'</div>';
 return h}
function reserveTableMap(){
 var isToday=resDate===localToday();
 var pending={};
 S.reservations.filter(function(r){return r.status==="待到店"&&r.date===resDate})
  .forEach(function(r){if(!pending[r.table])pending[r.table]=r});
 function stOf(t){return (isToday&&t.status==="busy")?"busy"
  :pending[t.name]?"reserved":"free"}
 var cnt={free:0,reserved:0,busy:0};
 S.tables.forEach(function(t){cnt[stOf(t)]++});
 var rtc=reserveTableCfg();
 var _fdToday=S.reservations.filter(function(r){return r.date===localToday()});
 var _fdPend=_fdToday.filter(function(r){return r.status==="待到店"});
 var _fdArr=_fdToday.filter(function(r){return r.status==="已到店"||r.status==="已核销"||r.status==="已完成"});
 var _fdQ=String(window._fdQ||"").trim();
 var h='<div class="card"><h3>前台迎宾 <span class="muted" style="font-size:14px">'+esc(resDate)+(isToday?"（今天）":"")+'</span></h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 10px;font-size:15px">'
  +'<span>今日待到店 <b>'+_fdPend.length+' 单</b></span>'
  +'<span>已到店 <b>'+_fdArr.length+' 单</b></span>'
  +'<span>未核餐 <b style="color:#c62828">'+_fdPend.filter(function(r){return r.checkStatus!=="已确认"}).length+' 单</b></span>'
  +'<input id="fd-q" placeholder="搜姓名 / 电话 / 桌号" value="'+esc(_fdQ)+'" oninput="fdSearch(this.value)" aria-label="搜姓名电话桌号" style="flex:1 1 180px;min-width:0;font-size:16px;padding:9px 12px">'
  +(_fdQ?'<button class="btn" data-act="fd-clear">清空</button>':"")
  +'<button class="btn pri" data-act="fd-new">＋ 新增预定</button>'
  +'<button class="btn" data-act="wait-open">等位取号（'+waitCount()+' 组）</button></div>'
  +'<div class="res-legend">'
  +'<span><i style="background:var(--rtblbg-free,#F5EFE6);box-shadow:inset 0 0 0 1px #cdbb92"></i>空闲 '+cnt.free+' 桌</span>'
  +'<span><i style="background:var(--rtblbg-reserved,#3b82f6)"></i>已预订 '+cnt.reserved+' 桌</span>'
  +'<span><i style="background:var(--rtblbg-busy,#ef4444)"></i>占用中 '+cnt.busy+' 桌</span>'
  +"</div>";
 var areas=S.areas.slice();
 S.tables.forEach(function(t){if(areas.indexOf(t.area)<0)areas.push(t.area)});
 areas.forEach(function(area){
  var list=S.tables.filter(function(t){if(t.area!==area)return false;
   if(!_fdQ)return true;var _r=pending[t.name];
   return t.name.indexOf(_fdQ)>=0||(_r&&((_r.name||"").indexOf(_fdQ)>=0||(_r.phone||"").indexOf(_fdQ)>=0))});
  if(!list.length)return;
  var _rmin={s:128,m:158,l:198,xl:240}[rtc.layout.size]||158;
  var _rgrid=tblArrangeStyle(rtc.layout,_rmin);
  h+='<div class="res-area">'+esc(area)+'</div><div class="res-grid" style="'+_rgrid+'">'
   +list.map(function(t){
     var st=stOf(t),r=pending[t.name];
     var _ownRes=r&&(!salesMgrLockedMe()||r.sales===salesMgrLockedMe());
     var badge=st==="busy"?'<span class="badge b-busy">占用中</span>'
      :st==="reserved"?'<span class="badge b-free">空闲</span> '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>'
       +(r&&_ownRes?'<span class="badge '+(r.guestArrived?"b-ok":r.checkStatus==="已确认"?"b-ok":"b-busy")+'">'
        +(r.guestArrived?"客已到":r.checkStatus==="已确认"?"已核餐":"未核餐")+'</span>':"")
      :'<span class="badge b-free">空闲</span>';
     var _flds=reserveTableFieldsCfg().filter(function(f){return f.on});
     function _fv(k){
      if(st==="busy"){
       if(k==="people")return t.people?t.people+"人":"";
       if(k==="amount")return money(orderTotal(t.order||[]));
       return ""}
      if(st!=="reserved"||!r||!_ownRes)return "";
      var defLb=(RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===k})[0]||[])[1];
      var lb=_flds.filter(function(f){return f.k===k})[0];
      var pre=lb&&lb.label!==defLb?esc(lb.label)+" ":"";
      switch(k){
       case "time":return pre+esc(r.time);
       case "name":return pre+esc(r.name);
       case "people":return pre+r.people+"人";
       case "amount":return r.preAmount?pre+money(r.preAmount):"";
       case "banquet":return pre+esc(r.banquet||"散客");
       case "sales":return pre+"销售 "+esc(r.sales||"小王");
       case "deposit":return r.deposit?pre+"押金 "+money(r.deposit)+" "+esc(r.depositStatus||""):"";
       case "note":return r.note?pre+esc(r.note):"";
       default:return ""}}
     var _lines=_flds.map(function(f){return _fv(f.k)}).filter(Boolean);
     var detail=_lines.join("<br>");
     var _islInfo=st==="busy"?((t.people?t.people+"人 · ":"")+money(orderTotal(t.order||[])))
      :st==="reserved"&&r&&_ownRes?_lines.join(" · ")
      :st==="reserved"?"空闲 · 已预订":"空闲";
      return '<button class="res-table st-'+st+'"'
       +(rtc.layout.cardH?' style="min-height:'+rtc.layout.cardH+'px"':"")
       +' data-act="reserve-pick" data-name="'+esc(t.name)
       +'" data-st="'+st+'" data-id="'+(_ownRes?r.id:"")+'" aria-label="'+esc(t.name)+" "
       +(st==="busy"?"占用中":st==="reserved"?"空闲，已预订，点开看预订信息和预点菜品":"空闲，点开订这桌")+'">'
       +(rtc.showGraphic?tableGraphic(t,st):"")+tableStatusEmoji(st)+"<b>"+esc(t.name)+"</b> "+badge
       +(rtc.showSeats?'<div class="rt-sub">'+t.seats+'人桌</div>':"")
       +(detail?'<div class="rt-detail">'+detail+"</div>":"")
       +reserveIslandHtml(_islInfo,st,detail)
       +(st==="reserved"?'<span class="rt-pre">点开看信息 · 预点菜 ›</span>'
         :st==="free"?'<span class="rt-pre">点这桌订座 ›</span>':"")
       +"</button>"}).join("")
   +"</div>"});
 return h+"</div>"}
var resStatusF="全部",resAllDates=false,lastInvite=null;
function resDateOffset(n){var d=new Date();d.setDate(d.getDate()+n);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function ensureReserveCfg(){
 if(!S.reservePay)S.reservePay={enabled:true,price:199,period:"年",trialDays:7,code:"",trialStart:"",unlocked:false};
 if(!Array.isArray(S.custFiles))S.custFiles=[];
 if(!Array.isArray(S.smsQueue))S.smsQueue=[];
 if(!Array.isArray(S.reserveTasks))S.reserveTasks=[];
 if(!Array.isArray(S.callLogs))S.callLogs=[];
 if(!Array.isArray(S.inviteLogs))S.inviteLogs=[];
 if(!Array.isArray(S.reclaimLogs))S.reclaimLogs=[];
 if(!Array.isArray(S.riskLogs))S.riskLogs=[];
 if((!Array.isArray(S.salesTargets)||!S.salesTargets.length)&&!S._demoClearedV1)
  S.salesTargets=[{name:"小王",target:30000},{name:"小李",target:25000},{name:"小张",target:20000}];
 if(!Array.isArray(S.salesTargets))S.salesTargets=[];
 if(!S.reserveCfg)S.reserveCfg={depositPerTable:200,banquetDeposit:500,noShowLimit:2,
  cancelFreeHours:4,creditMin:60,commissionRate:2,autoSms:true,autoTask:true,idlePush:true};
 if(!Array.isArray(S.reservations))S.reservations=[];
 S.reservations.forEach(function(r){
  if(!r.date)r.date=localToday();if(!r.status)r.status="待到店";
  if(r.status==="待到店"&&r.date<localToday()){r.status="已取消";r.cancelReason="未到店当天自动撤销";r.cancelledAt=r.date}
  if(r.preItems&&r.preItems.length&&!r.preAmount)r.preAmount=Math.round(orderTotal(r.preItems)*100)/100;
  r.source=r.source||"电话";r.sales=r.sales||"小王";r.banquet=r.banquet||"散客";
  if(r.deposit==null)r.deposit=0;
  r.depositStatus=r.depositStatus||(r.deposit>0?"已收":"未收");
  r.preOrder=r.preOrder||"";if(r.preAmount==null)r.preAmount=0;
  if(r.estAmount==null)r.estAmount=(r.people||2)*85;
  r.signUnit=r.signUnit||"";r.signStatus=r.signStatus||(r.signUnit?"待结":"");
  r.note=r.note||"";r.phone=r.phone||"";r.gender=r.gender||"";r.unit=r.unit||r.signUnit||"";r.dept=r.dept||"";r.title=r.title||"";r.custLevel=r.custLevel||"";r.menuType=r.menuType||"普通用餐";if(r.tableCount==null)r.tableCount=1;r.checkStatus=r.checkStatus||"未核餐";r.checkTime=r.checkTime||"";r.guestArrived=!!r.guestArrived;r.guestArrivedAt=r.guestArrivedAt||""});
 S.custFiles.forEach(function(c){
  c.company=c.company||"";c.title=c.title||"";c.tags=c.tags||"";
  c.level=c.level||"普通";c.owner=c.owner||"店长";c.source=c.source||"到店";
  if(c.credit==null)c.credit=c.level==="高价值"?95:90;
  if(c.noShow==null)c.noShow=0;if(c.cancelCount==null)c.cancelCount=0;
  if(c.visitCount==null)c.visitCount=c.level==="高价值"?12:3;
  if(c.totalSpent==null)c.totalSpent=c.level==="高价值"?8600:1200;
  c.risk=c.risk||"正常";c.lastFollow=c.lastFollow||"";c.gender=c.gender||"";c.dept=c.dept||""});
 S.reserveTasks.forEach(function(t){
  t.type=t.type||"回访";t.cust=t.cust||"";t.priority=t.priority||"普通";
  t.owner=t.owner||"店长";t.due=t.due||today()});
 if(S.reserveV2Seeded)return;
 S.reserveV2Seeded=true;
 if(!S.custFiles.length)S.custFiles=[
  {id:"cf1",name:"王总",phone:"13800002222",tags:"高价值,包间常客",level:"高价值",
   anniversary:"12-20",taboo:"不吃辣",pref:"靠窗包间,茅台",owner:"小王",lastVisit:resDateOffset(-6),
   company:"川香集团",title:"总经理",credit:96,noShow:0,cancelCount:0,visitCount:21,totalSpent:18600,risk:"正常",source:"销售邀约"},
  {id:"cf2",name:"李女士",phone:"139****6666",tags:"生日客,甜品",level:"重要",
   anniversary:"12-18",taboo:"海鲜过敏",pref:"安静卡座",owner:"小李",lastVisit:resDateOffset(-3),
   company:"",title:"",credit:92,noShow:0,cancelCount:1,visitCount:8,totalSpent:4200,risk:"正常",source:"微信"},
  {id:"cf3",name:"张先生",phone:"13700004444",tags:"商务宴请",level:"普通",
   anniversary:"",taboo:"",pref:"圆桌",owner:"小王",lastVisit:resDateOffset(-20),
   company:"老街商贸",title:"经理",credit:88,noShow:0,cancelCount:0,visitCount:4,totalSpent:2600,risk:"正常",source:"电话"}];
 var extraCust=[
  ["陈经理","13500001111","商务宴请,签单","高价值","","不吃香菜","包间,先上凉菜","小李",-1,"恒达地产","项目经理",95,0,0,18,12680,"正常","电话"],
  ["刘总","13600002222","生日宴,包间常客","高价值","","","大包间,生日布置","小王",-8,"刘记商贸","老板",94,0,1,15,14200,"正常","微信"],
  ["周女士","13700003333","婚宴,订婚宴","重要","","不吃辣","布置鲜花,试菜","小李",-4,"","",90,0,0,3,1800,"正常","销售邀约"],
  ["吴总","13800004444","公司聚餐,签单","高价值","","","包间,整箱酒水","小王",-12,"吴氏餐饮","老板",93,0,0,11,9800,"正常","销售邀约"],
  ["何女士","13900005555","散客,小程序","普通","","","靠窗","小张",-2,"","",89,0,0,5,1500,"正常","小程序"],
  ["郑先生","13100006666","多次爽约","普通","","","散台","小张",-15,"","",42,2,3,1,260,"黑名单","电话"],
  ["孙先生","13200007777","满月酒,家庭宴","重要","","","圆桌,宝宝椅","小张",-9,"","",91,0,0,6,3300,"正常","美团"]];
 extraCust.forEach(function(a){
  if(S.custFiles.some(function(c){return c.name===a[0]}))return;
  S.custFiles.push({id:uid("cf"),name:a[0],phone:a[1],tags:a[2],level:a[3],anniversary:a[4],
   taboo:a[5],pref:a[6],owner:a[7],lastVisit:resDateOffset(a[8]),company:a[9],title:a[10],
   credit:a[11],noShow:a[12],cancelCount:a[13],visitCount:a[14],totalSpent:a[15],risk:a[16],source:a[17],lastFollow:""})});
 var demoRes=[
  ["陈经理","13500001111",0,"11:30",8,"A5","商务宴请","电话","小李",300,"已收","招牌水煮鱼×1、毛血旺×1、凉拌黄瓜×2",196,980,"恒达地产","待到店","先上凉菜"],
  ["刘总","13600002222",0,"18:00",10,"B2包间","生日宴","微信","小王",500,"已收","四人家庭套餐×2、冰粉×10",556,1680,"","待到店","生日布置"],
  ["何女士","13900005555",1,"11:00",3,"C1","散客","小程序","小张",0,"未收","",0,255,"","待到店","靠窗"],
  ["周女士","13700003333",1,"18:30",12,"B3包间","订婚宴","销售邀约","小李",1000,"已收","招牌水煮鱼×2、辣子鸡×2、鲜榨橙汁×3",370,2680,"","待到店","试菜+布置鲜花"],
  ["孙先生","13200007777",2,"12:00",6,"A6","满月酒","美团","小张",200,"已收","手工水饺×3、番茄蛋汤×1",92,760,"","待到店","宝宝椅"],
  ["吴总","13800004444",5,"18:30",10,"B4包间","公司聚餐","销售邀约","小王",800,"已收","四人家庭套餐×2、毛血旺×1",544,2280,"吴氏餐饮","待到店","整箱酒水"],
  ["王总","13800002222",-1,"18:30",6,"B1包间","商务宴请","销售邀约","小王",500,"抵扣","招牌水煮鱼×1、夫妻肺片×1",126,1280,"川香集团","已到店",""],
  ["李女士","139****6666",-3,"19:00",4,"A2","生日宴","微信","小李",0,"未收","冰粉×4",40,520,"","已到店",""],
  ["郑先生","13100006666",-2,"18:00",4,"A4","散客","电话","小张",0,"未收","",0,340,"","爽约","未接电话"],
  ["郑先生","13100006666",-6,"12:00",6,"A7","散客","电话","小张",0,"未收","",0,510,"","已取消","临时取消"]];
 demoRes.forEach(function(a){
  var date=resDateOffset(a[2]);
  if(S.reservations.some(function(r){return r.date===date&&r.time===a[3]&&r.table===a[5]}))return;
  S.reservations.push({id:uid("r"),name:a[0],phone:a[1],date:date,time:a[3],people:a[4],
   table:a[5],banquet:a[6],source:a[7],sales:a[8],deposit:a[9],depositStatus:a[10],
   preOrder:a[11],preAmount:a[12],estAmount:a[13],signUnit:a[14],
   signStatus:a[14]?(a[15]==="已到店"?"待结":"待结"):"",status:a[15],note:a[16]})});
 if(!S.reserveTasks.length)S.reserveTasks=[
  {id:uid("rt"),title:"回访王总确认包间菜单",type:"确认菜单",cust:"王总",due:today(),owner:"小王",priority:"高",done:false},
  {id:uid("rt"),title:"李女士生日布置提醒",type:"生日布置",cust:"李女士",due:today(),owner:"小李",priority:"普通",done:false}];
 var extraTasks=[
  ["确认周女士订婚宴试菜菜单和鲜花布置","确认菜单","周女士",1,"小李","高"],
  ["晚市闲钟包间邀约高价值老客","闲钟邀约","刘总",0,"小王","高"],
  ["郑先生爽约后回访，下次订座先收押金","风控回访","郑先生",0,"小张","高"],
  ["吴总公司聚餐确认酒水和签单额度","确认菜单","吴总",4,"小王","普通"],
  ["陈经理签单对账提醒","签单对账","陈经理",2,"小李","普通"]];
 extraTasks.forEach(function(a){
  if(S.reserveTasks.some(function(t){return t.title===a[0]}))return;
  S.reserveTasks.push({id:uid("rt"),title:a[0],type:a[1],cust:a[2],due:resDateOffset(a[3]),
   owner:a[4],priority:a[5],done:false})});
 if(!S.callLogs.length)S.callLogs=[
  {id:uid("cl"),time:today()+" 10:12",phone:"13500001111",name:"陈经理",result:"已订座",note:"订今日午市A5商务宴请，签单恒达地产",owner:"小李"},
  {id:uid("cl"),time:today()+" 09:48",phone:"13600002222",name:"刘总",result:"已订座",note:"晚市B2生日宴，确认生日布置",owner:"小王"},
  {id:uid("cl"),time:resDateOffset(-1)+" 16:20",phone:"13700003333",name:"周女士",result:"咨询包间",note:"咨询订婚宴包间和试菜，已约明日",owner:"小李"},
  {id:uid("cl"),time:resDateOffset(-1)+" 15:05",phone:"13100006666",name:"郑先生",result:"未接",note:"爽约后未接，已转风控回访任务",owner:"小张"},
  {id:uid("cl"),time:resDateOffset(-2)+" 11:30",phone:"13900005555",name:"何女士",result:"咨询包间",note:"问靠窗位，引导小程序订座",owner:"小张"}];
 if(!S.inviteLogs.length)S.inviteLogs=[
  {id:uid("iv"),cust:"刘总",event:"生日宴",date:resDateOffset(0),time:"18:00",table:"B2包间",template:"生日宴",status:"已发送",by:"小王"},
  {id:uid("iv"),cust:"周女士",event:"订婚宴",date:resDateOffset(1),time:"18:30",table:"B3包间",template:"婚宴",status:"已生成",by:"小李"},
  {id:uid("iv"),cust:"孙先生",event:"满月酒",date:resDateOffset(2),time:"12:00",table:"A6",template:"满月酒",status:"已发送",by:"小张"}];
 if(!S.riskLogs.length)S.riskLogs=[
  {id:uid("rk"),time:resDateOffset(-2)+" 18:40",cust:"郑先生",phone:"13100006666",type:"爽约",detail:"订A4未到店且未接电话，信用分扣15",action:"加入黑名单，下次订座先收押金"},
  {id:uid("rk"),time:resDateOffset(-6)+" 11:20",cust:"郑先生",phone:"13100006666",type:"临近取消",detail:"开餐前1小时取消6人桌",action:"标记关注"},
  {id:uid("rk"),time:today()+" 09:30",cust:"陈经理",phone:"13500001111",type:"签单提醒",detail:"恒达地产签单待对账",action:"已生成签单对账任务"}];
 if(!S.reclaimLogs.length)S.reclaimLogs=[
  {id:uid("rc"),time:resDateOffset(-30)+" 10:00",leaver:"前员工小赵",receiver:"小王",count:6,detail:"客户6位 · 待到店预订0单 · 任务2条"}];
}
function custByPhoneOrName(phone,name){
 return S.custFiles.filter(function(c){
  return (phone&&c.phone===phone)||(name&&c.name===name)})[0]}
function custRiskLabel(c){
 if(!c)return["正常","b-ok"];
 if(c.risk==="黑名单"||c.credit<S.reserveCfg.creditMin||c.noShow>=S.reserveCfg.noShowLimit)
  return["黑名单","b-black"];
 if(c.risk==="关注"||c.noShow>0||c.cancelCount>=2||c.credit<75)return["关注","b-risk"];
 return["正常","b-ok"]}
function resRiskBadge(r){
 var c=custByPhoneOrName(r.phone,r.name),lab=custRiskLabel(c);
 return lab[0]==="正常"?"":' <span class="badge '+lab[1]+'">'+lab[0]+"</span>"}
function salesStaffList(){
 var names={};
 S.salesTargets.forEach(function(x){names[x.name]=1});
 S.reservations.forEach(function(r){if(r.sales)names[r.sales]=1});
 S.custFiles.forEach(function(c){if(c.owner)names[c.owner]=1});
 return Object.keys(names)}
function salesStats(name){
 var list=S.reservations.filter(function(r){return r.sales===name});
 var pending=list.filter(function(r){return r.status==="待到店"});
 var arrived=list.filter(function(r){return r.status==="已到店"||r.status==="已核销"||r.status==="已完成"});
 var noshow=list.filter(function(r){return r.status==="爽约"});
 var sum=function(a,f){return a.reduce(function(s,r){return s+(f(r)||0)},0)};
 var target=(S.salesTargets.filter(function(x){return x.name===name})[0]||{}).target||0;
 var bookAmt=sum(pending.concat(arrived),function(r){return r.estAmount});
 return{name:name,total:list.length,pending:pending.length,arrived:arrived.length,
  noshow:noshow.length,bookAmt:bookAmt,
  arrivedAmt:sum(arrived,function(r){return r.estAmount}),
  deposit:sum(list,function(r){return r.depositStatus==="已收"||r.depositStatus==="抵扣"?r.deposit:0}),
  custs:S.custFiles.filter(function(c){return c.owner===name}).length,
  tasksDone:S.reserveTasks.filter(function(t){return t.owner===name&&t.done}).length,
  tasksAll:S.reserveTasks.filter(function(t){return t.owner===name}).length,
  target:target,rate:target?Math.round(bookAmt/target*100):0,
  commission:Math.round(sum(arrived,function(r){return r.estAmount})*S.reserveCfg.commissionRate)/100}}
function idleSlots(date){
 var slots=[["午市","11:30",11,14],["晚市","18:30",17,21],["夜宵","21:30",21,24]];
 return slots.map(function(sl){
  var booked={};
  S.reservations.filter(function(r){
   if(r.status!=="待到店"||r.date!==date)return false;
   var hh=parseInt(String(r.time).slice(0,2),10);
   return hh>=sl[2]&&hh<sl[3]}).forEach(function(r){booked[r.table]=r});
  var rooms=S.tables.filter(function(t){return t.type==="包间"||t.type==="雅间"});
  var idleRooms=rooms.filter(function(t){return !booked[t.name]});
  var idleAll=S.tables.filter(function(t){return !booked[t.name]});
  return{name:sl[0],time:sl[1],booked:Object.keys(booked).length,
   idleRooms:idleRooms,idleAll:idleAll,roomsTotal:rooms.length}})}
function inviteTextOf(iv){
 var head={"生日宴":"生日宴邀请函","婚宴":"婚宴邀请函","订婚宴":"订婚宴邀请函",
  "商务宴请":"商务宴请邀请函","满月酒":"满月酒邀请函","寿宴":"寿宴邀请函",
  "公司聚餐":"聚餐邀请函"}[iv.event]||"宴请邀请函";
 return{title:head,body:"尊敬的"+iv.cust+"：\n诚邀您莅临"+(S.store.name||"本店")+iv.event+"。\n"
  +"时间："+iv.date+" "+iv.time+"\n地点："+(S.store.name||"本店")+" "+iv.table
  +(S.store.address?"\n地址："+S.store.address:"")
  +"\n恭候光临，提前祝您用餐愉快！\n订座联系："+(iv.by||"店长")
  +(S.store.phone?" "+S.store.phone:"")}}
/* ---------- 预订报表系统：范围/筛选/汇总/对比/分组/明细/导出/打印 ---------- */
var resRep={range:"month",from:"",to:"",status:"全部",banquet:"全部",source:"全部",sales:"全部"};
function fmtD(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function addDaysStr(ds,n){var p=String(ds).split("-");
 return fmtD(new Date(parseInt(p[0],10),parseInt(p[1],10)-1,parseInt(p[2],10)+n))}
function resRepBounds(){
 var t=localToday(),y=t.slice(0,4),m=parseInt(t.slice(5,7),10);
 function monthBounds(yy,mm){var last=new Date(yy,mm,0).getDate();
  return{from:yy+"-"+String(mm).padStart(2,"0")+"-01",
   to:yy+"-"+String(mm).padStart(2,"0")+"-"+String(last).padStart(2,"0")}}
 var b;
 if(resRep.range==="today")b={from:t,to:t,label:"今日"};
 else if(resRep.range==="next7")b={from:t,to:addDaysStr(t,6),label:"未来7天"};
 else if(resRep.range==="next30")b={from:t,to:addDaysStr(t,29),label:"未来30天"};
 else if(resRep.range==="lastmonth"){b=monthBounds(m===1?parseInt(y,10)-1:parseInt(y,10),m===1?12:m-1);b.label="上月"}
 else if(resRep.range==="year")b={from:y+"-01-01",to:y+"-12-31",label:"今年"};
 else if(resRep.range==="all")b={from:"0000-01-01",to:"9999-12-31",label:"全部"};
 else if(resRep.range==="custom"&&resRep.from&&resRep.to)
  b={from:resRep.from<=resRep.to?resRep.from:resRep.to,
     to:resRep.from<=resRep.to?resRep.to:resRep.from,label:"自定义"};
 else{b=monthBounds(parseInt(y,10),m);b.label="本月"}
 return b}
function resRepFilter(list){
 return list.filter(function(r){
  return (resRep.status==="全部"||r.status===resRep.status)
   &&(resRep.banquet==="全部"||(r.banquet||"散客")===resRep.banquet)
   &&(resRep.source==="全部"||(r.source||"电话")===resRep.source)
   &&(resRep.sales==="全部"||(r.sales||"小王")===resRep.sales)})}
function resRepList(from,to){
 return resRepFilter(S.reservations.filter(function(r){return r.date>=from&&r.date<=to}))
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})}
function resRepGroup(list,keyFn){
 var map={};
 list.forEach(function(r){var k=keyFn(r)||"—";
  if(!map[k])map[k]={name:k,n:0,people:0,est:0,arrived:0,pending:0,cancel:0,noshow:0,
   deposit:0,preN:0,preAmt:0,signDue:0};
  var g=map[k];g.n++;g.people+=r.people||0;
  if(r.status==="待到店"){g.pending++;g.est+=r.estAmount||0}
  else if(r.status==="已到店"){g.arrived++;g.est+=r.estAmount||0}
  else if(r.status==="已取消")g.cancel++;
  else if(r.status==="爽约")g.noshow++;
  if(r.depositStatus==="已收")g.deposit+=r.deposit||0;
  if(r.preOrder){g.preN++;g.preAmt+=r.preAmount||0}
  if(r.signUnit&&r.signStatus==="待结")g.signDue+=r.estAmount||0});
 return Object.keys(map).map(function(k){return map[k]})
  .sort(function(a,b){return b.est-a.est||b.n-a.n})}
function resRepStats(list){
 var st={n:list.length,people:0,pending:0,arrived:0,cancel:0,noshow:0,
  est:0,estPending:0,estArrived:0,depositHeld:0,depositDue:0,depositDueN:0,
  depositOffset:0,signDue:0,signDueN:0,preN:0,preAmt:0,roomN:0,roomPeople:0};
 var roomNames={};S.tables.forEach(function(t){
  if(t.type==="包间"||t.type==="雅间"||String(t.name).indexOf("包间")>=0)roomNames[t.name]=1});
 list.forEach(function(r){
  st.people+=r.people||0;
  if(r.status==="待到店"){st.pending++;st.estPending+=r.estAmount||0;st.est+=r.estAmount||0}
  else if(r.status==="已到店"){st.arrived++;st.estArrived+=r.estAmount||0;st.est+=r.estAmount||0}
  else if(r.status==="已取消")st.cancel++;
  else if(r.status==="爽约")st.noshow++;
  if(r.depositStatus==="已收")st.depositHeld+=r.deposit||0;
  if(r.depositStatus==="抵扣")st.depositOffset+=r.deposit||0;
  if(r.status==="待到店"&&r.deposit>0&&r.depositStatus!=="已收"){
   st.depositDue+=r.deposit;st.depositDueN++}
  if(r.signUnit&&r.signStatus==="待结"){st.signDue+=r.estAmount||0;st.signDueN++}
  if(r.preOrder){st.preN++;st.preAmt+=r.preAmount||0}
  if(roomNames[r.table]){st.roomN++;st.roomPeople+=r.people||0}});
 st.valid=st.pending+st.arrived;
 st.settled=st.arrived+st.cancel+st.noshow;
 st.arriveRate=st.settled?Math.round(st.arrived/st.settled*100):0;
 st.noshowRate=st.settled?Math.round(st.noshow/st.settled*100):0;
 st.cancelRate=st.settled?Math.round(st.cancel/st.settled*100):0;
 st.preRate=st.valid?Math.round(st.preN/st.valid*100):0;
 st.avgPeople=st.n?Math.round(st.people/st.n*10)/10:0;
 st.avgEst=st.valid?Math.round(st.est/st.valid):0;
 return st}
function resRepData(){
 ensureReserveCfg();
 var b=resRepBounds(),list=resRepList(b.from,b.to),st=resRepStats(list);
 var prev=null,prevBounds=null;
 if(resRep.range!=="all"){
  var days=Math.round((new Date(b.to)-new Date(b.from))/86400000)+1;
  prevBounds={from:addDaysStr(b.from,-days),to:addDaysStr(b.from,-1)};
  prev=resRepStats(resRepList(prevBounds.from,prevBounds.to))}
 var areaOf={};S.tables.forEach(function(t){areaOf[t.name]=t.area||"—"});
 function slotOf(r){var m=marketForTable(marketTableObj(r.table),String(r.time||""));
  return m?(m.name+" "+m.start+"-"+m.end):"其他时段"}
 var dishMap={};
 list.forEach(function(r){
  var items=Array.isArray(r.preItems)?r.preItems:parsePreOrderText(r.preOrder);
  items.forEach(function(i){if(i.status==="returned")return;
   var nm=i.name.replace(/（[\d.]+斤）$/,"");
   if(!dishMap[nm])dishMap[nm]={name:nm,qty:0,amt:0,orders:{}};
   dishMap[nm].qty+=i.qty;
   if(!isGiftItem(i))dishMap[nm].amt+=i.price*i.qty;
   dishMap[nm].orders[r.id]=1})});
 var dishes=Object.keys(dishMap).map(function(k){var d=dishMap[k];
   d.orderN=Object.keys(d.orders).length;return d})
  .sort(function(a,b2){return b2.qty-a.qty||b2.amt-a.amt});
 var calls=(S.callLogs||[]).filter(function(x){
   var d=String(x.time||"").slice(0,10);return d>=b.from&&d<=b.to});
 var callMap={};calls.forEach(function(x){callMap[x.result]=(callMap[x.result]||0)+1});
 var tasks=(S.reserveTasks||[]).filter(function(x){return x.due>=b.from&&x.due<=b.to});
 var todayS=localToday();
 return{bounds:b,list:list,st:st,prev:prev,prevBounds:prevBounds,
  daily:resRepGroup(list,function(r){return r.date})
   .sort(function(a,b2){return a.name<b2.name?-1:1}),
  slots:resRepGroup(list,slotOf),
  banquets:resRepGroup(list,function(r){return r.banquet||"散客"}),
  sources:resRepGroup(list,function(r){return r.source||"电话"}),
  sales:resRepGroup(list,function(r){return r.sales||"小王"}),
  tables:resRepGroup(list,function(r){return r.table}),
  areas:resRepGroup(list,function(r){return areaOf[r.table]||"—"}),
  guests:resRepGroup(list,function(r){return r.name}),
  dishes:dishes,calls:calls,callMap:callMap,
  callBooked:callMap["已订座"]||0,
  tasks:tasks,taskDone:tasks.filter(function(x){return x.done}).length,
  taskOverdue:(S.reserveTasks||[]).filter(function(x){return !x.done&&x.due<todayS}).length,
  custTotal:S.custFiles.length,
  custBlack:S.custFiles.filter(function(c){return custRiskLabel(c)[0]==="黑名单"}).length,
  custWatch:S.custFiles.filter(function(c){return custRiskLabel(c)[0]==="关注"}).length,
  custHigh:S.custFiles.filter(function(c){return c.level==="高价值"}).length,
  custBirthday:S.custFiles.filter(function(c){
   return c.anniversary&&c.anniversary.slice(0,2)===todayS.slice(5,7)}).length}}
function resRepPct(cur,prev){
 if(prev==null)return"";
 if(!prev)return cur?"（上一期 0）":"";
 var p=Math.round((cur-prev)/prev*100);
 return"（较上一期 "+(p>0?"+":"")+p+"%）"}
function resRepGroupTable(title,rows,extraHead,extraFn){
 if(!rows.length)return'<div class="card"><h3>'+title+'</h3><p class="muted">暂无数据</p></div>';
 return'<div class="card"><h3>'+title+"</h3><table><tr><th>项目</th><th>单数</th><th>人数</th>"
  +"<th>预估消费</th><th>到店</th><th>待到店</th><th>取消/爽约</th>"
  +(extraHead?"<th>"+extraHead+"</th>":"")+"</tr>"
  +rows.slice(0,15).map(function(g){
    return"<tr><td><b>"+esc(g.name)+"</b></td><td>"+g.n+"</td><td>"+g.people+"</td><td>"
     +money(g.est)+"</td><td>"+g.arrived+"</td><td>"+g.pending+"</td><td>"
     +g.cancel+" / "+g.noshow+"</td>"
     +(extraFn?"<td>"+extraFn(g)+"</td>":"")+"</tr>"}).join("")
  +"</table>"+(rows.length>15?'<p class="muted">只显示前 15 项，共 '+rows.length+" 项，导出报表看全部</p>":"")
  +"</div>"}
function reserveReportHtml(){
 return '<div class="res-sec" id="resReport">'
  +'<div class="row" style="gap:8px;margin-bottom:12px">'
  +'<button class="btn" data-act="res-rep-export">导出预订报表 Excel</button>'
  +'<button class="btn" data-act="res-rep-detail-export">导出预订明细 Excel</button></div>'
  +repSectionHtml("reserve","预订报表",
   ["订金管理","客户经理统计","预订报表","预订类型报表",
    "客户统计类型","预点菜配菜表",
    "到店率","等位报表"])
  +resDeepParts().channel+"</div>"}
function resRepCsvCell(v){var t=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}
function resRepDetailCsv(list){
 return"日期,时间,客人,电话,人数,桌台,宴会,来源,销售,押金,押金状态,预点菜,预点金额,预估消费,签单单位,签单状态,状态,备注\n"
  +list.map(function(r){
    return[r.date,r.time,r.name,r.phone,r.people,r.table,r.banquet,r.source,r.sales,
     r.deposit,r.depositStatus,r.preOrder,r.preAmount,r.estAmount,r.signUnit,
     r.signStatus,r.status,r.note].map(resRepCsvCell).join(",")}).join("\n")}
function resRepSummaryCsv(d){
 var st=d.st,b=d.bounds;
 function groupCsv(title,rows){
  return"\n\n"+title+",单数,人数,预估消费,到店,待到店,取消,爽约,押金已收,预点菜单数,预点金额,签单待结\n"
   +rows.map(function(g){return[g.name,g.n,g.people,g.est,g.arrived,g.pending,
     g.cancel,g.noshow,g.deposit,g.preN,g.preAmt,g.signDue].map(resRepCsvCell).join(",")}).join("\n")}
 return"预订报表,"+b.label+","+(resRep.range==="all"?"全部日期":b.from+" 至 "+b.to)+"\n"
  +"项目,数值\n"
  +[["预订单数",st.n],["预订人数",st.people],["待到店",st.pending],["已到店",st.arrived],
    ["取消",st.cancel],["爽约",st.noshow],["到店率",st.arriveRate+"%"],
    ["爽约率",st.noshowRate+"%"],["预估消费",st.est],["待到店预估",st.estPending],
    ["已到店预估",st.estArrived],["预点菜单数",st.preN],["预点菜金额",st.preAmt],
    ["预点菜覆盖率",st.preRate+"%"],["押金已收",st.depositHeld],
    ["押金待收",st.depositDue],["押金已抵扣",st.depositOffset],
    ["签单待结",st.signDue],["包间单数",st.roomN],["平均每单预估",st.avgEst],
    ["来电数",d.calls.length],["来电已订座",d.callBooked]]
   .map(function(x){return x.map(resRepCsvCell).join(",")}).join("\n")
  +groupCsv("每日预订",d.daily)+groupCsv("时段分布",d.slots)
  +groupCsv("宴会类型",d.banquets)+groupCsv("来源渠道",d.sources)
  +groupCsv("订台销售",d.sales)+groupCsv("桌台排行",d.tables)
  +groupCsv("区域分布",d.areas)+groupCsv("客人排行",d.guests)
  +"\n\n预点菜菜品,份数,预订单数,金额\n"
  +d.dishes.map(function(x){return[x.name,x.qty,x.orderN,x.amt].map(resRepCsvCell).join(",")}).join("\n")
  +"\n\n预订明细\n"+resRepDetailCsv(d.list)}
function resRepPrintText(d){
 var st=d.st,b=d.bounds;
 function top(title,rows){return title+"\n"+(rows.slice(0,8).map(function(g){
   return g.name+" "+g.n+"单 "+g.people+"人 预估"+money(g.est)}).join("\n")||"暂无")}
 return"预订报表 "+b.label+"\n"
  +(resRep.range==="all"?"全部日期":b.from+" 至 "+b.to)+"\n------------------------------\n"
  +"预订 "+st.n+"单 "+st.people+"人 预估"+money(st.est)+"\n"
  +"待到店 "+st.pending+"单 已到店 "+st.arrived+"单 到店率"+st.arriveRate+"%\n"
  +"取消 "+st.cancel+"单 爽约 "+st.noshow+"单 爽约率"+st.noshowRate+"%\n"
  +"预点菜 "+st.preN+"单 "+money(st.preAmt)+" 覆盖率"+st.preRate+"%\n"
  +"押金已收"+money(st.depositHeld)+" 待收"+money(st.depositDue)
  +" 已抵扣"+money(st.depositOffset)+"\n"
  +"签单待结"+money(st.signDue)+" 包间"+st.roomN+"单\n"
  +"来电 "+d.calls.length+"通 已订座"+d.callBooked+"通\n"
  +"------------------------------\n"
  +top("宴会类型",d.banquets)+"\n"+top("来源渠道",d.sources)+"\n"
  +top("订台销售",d.sales)+"\n"+top("桌台排行",d.tables)+"\n"
  +"预点菜菜品\n"+(d.dishes.slice(0,8).map(function(x){
    return x.name+" x"+x.qty+" "+money(x.amt)}).join("\n")||"暂无")
  +"\n打印时间 "+today()+" "+nowT()}
/* ---------- 外卖：美团/饿了么绑定、接单、制作取餐、骑手、退款、菜品上下架、报表 ----------
   平台授权在美团/饿了么商家后台完成；未授权时平台订单不会自动同步，这里如实标注，
   可手工录单走完整流程。绑定信息只保存在本机。 */
var dlTab="待接单",dlCat="",dlRepRange="today",dlCart=[];
var DL_PLATFORMS=[["meituan","美团外卖"],["eleme","饿了么"],["jd","京东外卖"]];
var DL_STATUS=["待接单","制作中","待取餐","配送中","已送达","已拒单","已退款"];
function ensureDelivery(){
 if(!S.delivery||typeof S.delivery!=="object")S.delivery={};
 if(!S.delivery.platforms)S.delivery.platforms={};
 DL_PLATFORMS.forEach(function(p){
  if(!S.delivery.platforms[p[0]])
   S.delivery.platforms[p[0]]={bound:false,shopId:"",shopName:"",
    open:true,autoAccept:false}});
 if(!S.delivery.self)S.delivery.self={on:false};
 if(!Array.isArray(S.delivery.orders))S.delivery.orders=[];
 if(!S.delivery.seq)S.delivery.seq=1;
 return S.delivery}
function dlPlatformName(k){
 var p=DL_PLATFORMS.filter(function(x){return x[0]===k})[0];
 return p?p[1]:k}
function dlOrderTotal(o){
 var goods=o.goodsAmt!=null?o.goodsAmt
  :(o.items||[]).reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0);
 return r2(goods+(o.packFee||0)+(o.deliveryFee||0))}
function dlRangeFrom(){
 if(dlRepRange==="today")return localToday();
 if(dlRepRange==="7")return daysAgo(6);
 if(dlRepRange==="30")return daysAgo(29);
 return "0000-01-01"}
function dlReportData(){
 ensureDelivery();
 var from=dlRangeFrom();
 var orders=S.delivery.orders.filter(function(o){return o.date>=from});
 var done=orders.filter(function(o){
  return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0});
 var amt=done.reduce(function(s,o){return s+dlOrderTotal(o)},0);
 var refund=orders.reduce(function(s,o){return s+(o.refundAmt||0)},0);
 var dishMap={};
 done.forEach(function(o){(o.items||[]).forEach(function(i){
  if(!dishMap[i.name])dishMap[i.name]={name:i.name,qty:0,amt:0};
  dishMap[i.name].qty+=i.qty;dishMap[i.name].amt+=i.price*i.qty})});
 return{from:from,orders:orders,done:done,amt:amt,refund:refund,
  rejected:orders.filter(function(o){return o.status==="已拒单"}).length,
  refunded:orders.filter(function(o){return (o.refundAmt||0)>0}).length,
  avg:done.length?amt/done.length:0,
  byPlatform:DL_PLATFORMS.map(function(p){
   var po=done.filter(function(o){return o.platform===p[0]});
   return{name:p[1],n:po.length,
    amt:po.reduce(function(s,o){return s+dlOrderTotal(o)},0),
    refund:orders.filter(function(o){return o.platform===p[0]})
     .reduce(function(s,o){return s+(o.refundAmt||0)},0),
    rejected:orders.filter(function(o){
     return o.platform===p[0]&&o.status==="已拒单"}).length}}),
  top:Object.keys(dishMap).map(function(k){return dishMap[k]})
   .sort(function(a,b){return b.qty-a.qty}).slice(0,10)}}
function dlOrderCard(o){
 var acts="";
 if(o.status==="待接单")
  acts='<button class="btn pri big" data-act="dl-accept" data-id="'+o.id+'">接单</button>'
   +'<button class="btn red" data-act="dl-reject" data-id="'+o.id+'">拒单</button>';
 else if(o.status==="制作中")
  acts='<button class="btn pri big" data-act="dl-ready" data-id="'+o.id+'">制作完成 · 待取餐</button>';
 else if(o.status==="待取餐")
  acts='<button class="btn pri big" data-act="dl-pickup" data-id="'+o.id+'">骑手已取餐</button>';
 else if(o.status==="配送中")
  acts='<button class="btn pri big" data-act="dl-delivered" data-id="'+o.id+'">已送达</button>';
 if(["已拒单","已退款"].indexOf(o.status)<0)
  acts+='<button class="btn" data-act="dl-refund" data-id="'+o.id+'">退款</button>';
 acts+='<button class="btn" data-act="dl-print" data-id="'+o.id+'">打印外卖单</button>';
 return '<div class="card" style="margin-bottom:14px">'
  +'<div class="row"><b style="font-size:18px">'+esc(dlPlatformName(o.platform))
  +" · "+esc(o.no)+'</b><span class="badge '
  +(o.status==="待接单"?"b-busy":o.status==="已送达"?"b-free"
   :o.status==="已拒单"||o.status==="已退款"?"b-off":"b-res")+'">'
  +o.status+'</span><span class="muted">'+esc(o.date)+" "+esc(o.time)
  +" · "+esc(o.source||"手工录单")+'</span><span class="grow"></span>'
  +'<b class="money" style="font-size:20px">'+money(dlOrderTotal(o))+"</b></div>"
  +'<p style="margin:10px 0 4px"><b>'+esc(o.customer||"客人")+"</b> "
  +esc(maskPhone(o.phone||""))+"<br>"+esc(o.address||"")+"</p>"
  +'<p class="muted" style="margin:4px 0">'
  +(o.items||[]).map(function(i){
    return esc(i.name)+" ×"+i.qty+" "+money(i.price*i.qty)}).join(" · ")
  +" · 配送费 "+money(o.deliveryFee||0)
  +(o.note?" · 备注 "+esc(o.note):"")+"</p>"
  +(o.rider?'<p style="margin:4px 0">骑手 '+esc(o.rider)+" "+esc(o.riderPhone||"")+"</p>":"")
  +(o.rejectReason?'<p class="muted" style="margin:4px 0">拒单原因 '+esc(o.rejectReason)+"</p>":"")
  +((o.refundAmt||0)>0?'<p style="margin:4px 0;color:#c93b32">已退款 '
    +money(o.refundAmt)+(o.refundReason?" · "+esc(o.refundReason):"")+"</p>":"")
  +'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">'+acts+"</div></div>"}
function selfDeliveryHtml(){ensureDelivery();
 var sd=S.delivery.self||{};
 function sel(id,label,opts,val){
  return '<label class="f"><span>'+label+'</span><select id="'+id+'">'
   +opts.map(function(o){return '<option'+(val===o?" selected":"")+">"+o+"</option>"}).join("")
   +"</select></label>"}
 function num(id,label,val){
  return '<label class="f"><span>'+label+'</span><input id="'+id
   +'" type="number" value="'+(val==null?"":val)+'"></label>'}
 function txt(id,label,val,ph){
  return '<label class="f"><span>'+label+'</span><input id="'+id+'" value="'
   +esc(val||"")+'" placeholder="'+(ph||"")+'"></label>'}
 function sw(id,label,on){
  return '<label class="switch"><input type="checkbox" id="'+id+'"'
   +(on?" checked":"")+"> "+label+"</label>"}
 var week=sd.weekDays||["一","二","三","四","五","六","日"];
 return '<div class="card" id="dlSelf"><div class="row dl-plat-head"><h3 style="margin:0;font-size:19px">自营外卖</h3>'
  +'<span class="badge '+(sd.on?"b-free":"b-gray")+'">'+(sd.on?"营业中":"已打烊")+"</span>"
  +'<button class="btn dl-open-btn" data-act="dl-self-open">'+(sd.on?"打烊":"开始营业")+'</button></div>'
  +'<p class="muted">接单渠道/聚合配送未绑定</p>'
  +'<div class="mp-form" style="margin-top:12px">'
  +sel("sd-channel","接单渠道",["微信小程序","抖音","支付宝","公众号"],sd.channel||"微信小程序")
  +sel("sd-provider","配送服务商",["顺丰同城","闪送","达达","美团配送","蜂鸟","UU跑腿"],sd.provider||"顺丰同城")
  +sel("sd-mode","配送方式",["自配送","聚合配送"],sd.mode||"自配送")
  +sel("sd-range-type","配送范围",["半径","区域"],sd.rangeType||"半径")
  +num("sd-range","配送半径（公里）",sd.rangeKm||5)
  +txt("sd-area","配送区域",sd.area,"如 铁东区/铁西区")
  +sel("sd-fee-type","配送费方式",["固定","阶梯"],sd.feeType||"固定")
  +num("sd-fee","配送费（元）",sd.fee||5)
  +txt("sd-fee-tier","阶梯配送费",sd.feeTier,"如 3公里5元/5公里8元")
  +num("sd-min","起送价（元）",sd.minAmt||20)
  +num("sd-free","满额免配送费（元，0不免）",sd.freeAmt||0)
  +num("sd-pack","餐盒费（元/单）",sd.packFee||0)
  +txt("sd-hours","接单时段",sd.hours||"09:00-22:00")
  +num("sd-eta","预计送达（分钟）",sd.etaMin||40)
  +txt("sd-notice","门店公告",sd.notice,"如 今日满30免配送费")
  +txt("sd-seq-prefix","流水号/取单号前缀",sd.seqPrefix||"WM")
  +num("sd-reject-min","超时自动拒单（分钟，0关）",sd.rejectMin||0)
  +num("sd-ahead-min","提前出单提醒（分钟）",sd.aheadMin||0)
  +sel("sd-print","打印设置",["接单自动打印","手动打印","不打印"],sd.printMode||"接单自动打印")
  +"</div>"
  +'<div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><b>接单星期</b>'
  +["一","二","三","四","五","六","日"].map(function(d){
     return '<label class="switch"><input type="checkbox" class="sd-week" value="'+d+'"'
      +(week.indexOf(d)>=0?" checked":"")+"> 周"+d+"</label>"}).join("")+"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +sw("sd-on","营业开关（开启自营外卖）",sd.on)
  +sw("sd-pickup","到店自取",sd.pickup!==false)
  +sw("sd-preorder","预订单",sd.preorder)
  +sw("sd-auto","自动接单",sd.autoAccept)
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="self-delivery-save">保存配送设置</button></div></div>'}
function vDelivery(){
 ensureDelivery();
 var D=S.delivery;
 var counts={};
 DL_STATUS.forEach(function(s){
  counts[s]=D.orders.filter(function(o){return o.status===s}).length});
 var todayOrders=D.orders.filter(function(o){return o.date===localToday()});
 var todayAmt=todayOrders.filter(function(o){
   return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0})
  .reduce(function(s,o){return s+dlOrderTotal(o)},0);
 var anyBound=DL_PLATFORMS.some(function(p){return D.platforms[p[0]].bound});
 var _dlPlat=window._dlPlat||"all";
 var h='<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">外卖</div><div class="hero-stats">'
  +'<div><div class="v gold">'+counts["待接单"]+'</div><div class="l">待接单</div></div>'
  +'<div><div class="v">'+counts["制作中"]+'</div><div class="l">制作中</div></div>'
  +'<div><div class="v">'+counts["待取餐"]+'</div><div class="l">待取餐</div></div>'
  +'<div><div class="v">'+counts["配送中"]+'</div><div class="l">配送中</div></div>'
  +'<div><div class="v">'+money(todayAmt)+'</div><div class="l">今日外卖额</div></div>'
  +'<div><div class="v" style="font-size:17px">'
  +DL_PLATFORMS.map(function(p){var c=D.platforms[p[0]];
    return p[1].replace("外卖","")+(c.bound?"已绑定":"未绑定")}).join(" · ")
  +" · 自营"+((D.self||{}).on?"营业中":"已打烊")
  +'</div><div class="l">平台接单状态</div></div>'
  +"</div></div>";
 h+='<div class="card"><h3 style="margin:0 0 12px;font-size:19px">平台选择</h3><label class="f" style="max-width:320px"><span>平台</span>'
  +'<select id="dl-plat-sel" aria-label="平台选择">'
  +[["all","全部"],["meituan","美团"],["eleme","饿了么"],["jd","京东"],["self","自营"]]
   .map(function(p){return '<option value="'+p[0]+'"'
     +(_dlPlat===p[0]?" selected":"")+">"+p[1]+"</option>"}).join("")
  +"</select></label></div>";
 h+='<div class="cols dl-plat-cards">'
  +DL_PLATFORMS.filter(function(p){return _dlPlat==="all"||_dlPlat===p[0]}).map(function(p){
   var c=D.platforms[p[0]];
   return '<div class="card dl-plat-card" id="dlPlat-'+p[0]+'"><div class="row dl-plat-head">'
    +'<h3 style="margin:0;font-size:19px">'+p[1]+"</h3>"
    +'<span class="badge '+(c.bound?"b-free":"b-off")+'">'
    +(c.bound?"已绑定（本机记录）":"未绑定")+'</span>'
    +'<span class="badge '+(c.open?"b-free":"b-off")+'">'
    +(c.open?"营业中":"已打烊")+'</span>'
    +'<button class="btn dl-open-btn" data-act="dl-platform-open" data-id="'+p[0]+'">'
    +(c.open?"打烊":"开始营业")+"</button></div>"
    +'<div class="mp-form" style="margin-top:12px">'
    +'<label class="f"><span>门店ID</span><input id="dl-shopid-'+p[0]
    +'" aria-label="'+p[1]+'门店ID" value="'+esc(c.shopId)
    +'" placeholder="平台商家后台的门店ID"></label>'
    +'<label class="f"><span>门店名称</span><input id="dl-shopname-'+p[0]
    +'" aria-label="'+p[1]+'门店名称" value="'+esc(c.shopName)
    +'" placeholder="平台上的店名"></label></div>'
    +'<label class="row" style="gap:8px;margin:8px 0">'
    +'<input type="checkbox" id="dl-auto-'+p[0]+'"'+(c.autoAccept?" checked":"")
    +'> 自动接单（授权同步后生效）</label>'
    +'<div class="row" style="gap:8px">'
    +'<button class="btn pri" data-act="dl-bind-save" data-id="'+p[0]+'">保存绑定</button>'
    +(c.bound?'<button class="btn" data-act="dl-unbind" data-id="'+p[0]+'">解绑</button>':"")
    +"</div>"
    +'<p class="muted">平台授权未接通 · 订单不自动同步</p>'+"</div>"}).join("")
  +((_dlPlat==="all"||_dlPlat==="self")
   ?'<div class="card dl-plat-card" id="dlPlat-self"><div class="row dl-plat-head">'
    +'<h3 style="margin:0;font-size:19px">自营外卖</h3>'
    +'<span class="badge '+((D.self||{}).on?"b-free":"b-off")+'">'
    +((D.self||{}).on?"营业中":"已打烊")+'</span>'
    +'<button class="btn dl-open-btn" data-act="dl-self-open">'
    +((D.self||{}).on?"打烊":"开始营业")+"</button></div>"
    +'<p class="muted">接单渠道/聚合配送未绑定</p></div>'
   :"")
  +"</div>";
 h+='<div class="card" id="dlOrders"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖订单</h3><span class="grow"></span>'
  +'<button class="btn pri big" data-act="dl-order-open">＋ 手工录单</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap">'
  +DL_STATUS.concat(["全部"]).map(function(s){
    var n=s==="全部"?D.orders.length:counts[s];
    return '<button class="chip'+(dlTab===s?" on":"")
     +'" data-act="dl-tab" data-id="'+s+'">'+s+"（"+n+"）</button>"}).join("")
  +"</div>"
  +(function(){
    var list=D.orders.filter(function(o){
     return (dlTab==="全部"||o.status===dlTab)
      &&(_dlPlat==="all"||o.platform===_dlPlat)});
    return list.length?list.map(dlOrderCard).join("")
     :'<p class="muted">暂无'+dlTab+'订单</p>'})()
  +"</div>";
 var cats=(S.cats||[]).slice();
 var dishes=S.dishes.filter(function(d){
  return dlCat&&d.cat===dlCat});
 h+=(function(){var dp=(S.delivery&&S.delivery.printer)||{};
   return '<div class="card" id="dlPrinter"><h3 style="margin:0 0 12px;font-size:19px">外卖打印机</h3>'
    +'<div class="row" style="gap:10px;align-items:flex-end;flex-wrap:wrap">'
    +'<label class="f"><span>外卖单打印机</span><select id="dl-printer" aria-label="外卖单打印机">'
    +'<option value="">跟随默认打印机</option>'
    +(S.printers||[]).map(function(p){return '<option value="'+p.id+'"'
      +(dp.printerId===p.id?" selected":"")+'>'+esc(p.name)+'</option>'}).join("")
    +'</select></label>'
    +'<label class="f"><span>打印份数</span><input id="dl-printer-copies" type="number" min="1" max="5" value="'+(dp.copies||1)+'" style="width:80px"></label>'
    +'<label class="switch"><input type="checkbox" id="dl-printer-auto"'+(dp.auto!==false?" checked":"")+'> 接单自动打印</label>'
    +pickSelect("dl-auto-range","自动接单时段",[["","全天"],["06:00-22:00","06:00-22:00"],["09:00-22:00","09:00-22:00"],["10:00-21:00","10:00-21:00"],["10:30-14:00","午市 10:30-14:00"],["17:00-21:00","晚市 17:00-21:00"],["17:00-02:00","夜市 17:00-02:00"]],dp.autoRange||"")
    +'<label class="f"><span>自动接单单量上限</span><input id="dl-auto-max" type="number" min="0" value="'+(dp.autoMax||0)+'" style="width:80px"></label>'
    +'<label class="f"><span>超时自动拒单（分钟）</span><input id="dl-auto-reject" type="number" min="0" value="'+(dp.autoRejectMin||0)+'" style="width:80px"></label>'
    +'<label class="row" style="gap:8px"><input type="checkbox" id="dl-voice-new"'
    +(dp.voiceNew?" checked":"")+'> 新单语音播报</label>'
    +'<label class="row" style="gap:8px"><input type="checkbox" id="dl-soldout-sync"'
    +(dp.soldoutSync?" checked":"")+'> 沽清同步外卖</label>'
    +'<label class="f"><span>催单提醒（分钟）</span><input id="dl-urge-min" type="number" min="0" value="'+(dp.urgeMin||0)+'" style="width:80px"></label>'
    +'<label class="f"><span>提前出单（分钟）</span><input id="dl-print-ahead" type="number" min="0" value="'+(dp.printAheadMin||0)+'" style="width:80px"></label>'
    +'<button class="btn pri" data-act="dl-printer-save">保存</button>'
    +'</div></div>'})();
 h+=(function(){var binds=(S.delivery&&S.delivery.dishBinds)||[];
   return '<div class="card" id="dlBind"><h3 style="margin:0 0 12px;font-size:19px">外卖菜品绑定前台</h3>'
    +'<div class="row" style="gap:10px;align-items:flex-end;flex-wrap:wrap;max-width:100%">'
    +'<label class="f" style="flex:1 1 110px;min-width:100px;max-width:160px;box-sizing:border-box"><span>平台</span><select id="dl-bind-platform" style="width:100%;box-sizing:border-box" aria-label="平台">'
    +'<option value="美团">美团</option><option value="饿了么">饿了么</option><option value="京东">京东外卖</option></select></label>'
    +'<label class="f" style="flex:2 1 170px;min-width:150px;max-width:280px;box-sizing:border-box"><span>外卖菜品名</span><input id="dl-bind-name" aria-label="外卖菜品名" placeholder="平台上的菜名" style="width:100%;box-sizing:border-box"></label>'
    +'<label class="f" style="flex:2 1 180px;min-width:160px;max-width:300px;box-sizing:border-box"><span>绑定前台菜品</span><select id="dl-bind-dish" aria-label="绑定前台菜品" style="width:100%;box-sizing:border-box">'
    +S.dishes.map(function(d){return '<option value="'+d.id+'">'+esc(d.name)+'</option>'}).join("")
    +'</select></label>'
    +'<button class="btn pri" data-act="dl-bind-add" style="height:48px;flex:0 0 auto;white-space:nowrap;margin-bottom:14px">绑定</button>'
    +'<button class="btn" data-act="dl-bind-auto" style="height:48px;flex:0 0 auto;white-space:nowrap;margin-bottom:14px">一键按同名自动绑定</button></div>'
    +(binds.length?binds.map(function(b,i){var d=dishById(b.dishId);
       return '<div class="mp-row"><div class="mp-main"><b>'+esc(b.platform)+' · '+esc(b.name)
        +'</b><div class="muted">绑定前台：'+esc(d?d.name:"已删菜品")+'</div></div>'
        +'<button class="btn" data-act="dl-bind-del" data-id="'+i+'">解绑</button></div>'}).join("")
      :'<p class="muted">暂无绑定</p>')
    +'</div>'})();
 h+=(function(){var binds=(S.delivery&&S.delivery.dishBinds)||[];
   var names={};binds.forEach(function(b){names[b.name]=1});
   S.dishes.forEach(function(d){names[d.name]=1});
   var fails={};
   (S.delivery.orders||[]).forEach(function(o){(o.items||[]).forEach(function(i){
    if(!names[i.name])fails[i.name]=(fails[i.name]||0)+i.qty})});
   var fk=Object.keys(fails);
   return '<div class="card" id="dlFail"><h3 style="margin:0 0 12px;font-size:19px">接单匹配失败明细</h3>'
    +(fk.length?fk.map(function(n){return '<div class="mp-row"><div class="mp-main"><b>'
       +esc(n)+'</b><div class="muted">卖了 '+fails[n]+' 份 · 未绑前台菜品</div></div>'
       +'<button class="btn" data-act="dl-fail-bind" data-id="'+esc(n)+'">去绑定</button></div>'}).join("")
      :'<p class="muted">没有匹配失败的菜品。</p>')
    +'</div>'})();
 h+='<div class="card" id="dlDishes"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖菜品上下架 · 外卖价</h3>'
  +'<span class="muted">上架 '
  +S.dishes.filter(function(d){return d.deliveryOn!==false}).length
  +" / "+S.dishes.length+' 道</span><span class="grow"></span>'
  +'<button class="btn" data-act="dl-price-copy">外卖价全部按堂食价</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap"><b>先选分类</b>'
  +cats.map(function(cat){
    return '<button class="chip'+(dlCat===cat?" on":"")
     +'" data-act="dl-cat" data-id="'+esc(cat)+'">'+esc(cat)+(dlCat===cat?" ▾":" ▸")+"</button>"}).join("")
  +"</div>"
  +dishes.map(function(d){
    var on=d.deliveryOn!==false;
    var dp=d.deliveryPrice!=null?d.deliveryPrice:d.price;
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.name)+"</b> "
     +'<span class="badge '+(on?"b-free":"b-off")+'">'
     +(on?"外卖上架中":"外卖已下架")+'</span>'
     +'<div class="muted">'+esc(d.cat)+" · 堂食价 "+money(d.price)
     +" · 外卖价 "+money(dp)+"</div></div>"
     +'<input id="dl-price-'+d.id+'" type="number" step="0.5" min="0" '
     +'aria-label="'+esc(d.name)+'外卖价" value="'+dp+'" style="width:100px">'
     +'<button class="btn" data-act="dl-dish-price" data-id="'+d.id+'">保存外卖价</button>'
     +'<input id="dl-map-mt-'+d.id+'" aria-label="'+esc(d.name)+'美团菜品名" placeholder="美团菜品名/ID" value="'+esc((d.deliveryMap||{}).meituan||"")+'" style="width:140px">'
     +'<input id="dl-map-el-'+d.id+'" aria-label="'+esc(d.name)+'饿了么菜品名" placeholder="饿了么菜品名/ID" value="'+esc((d.deliveryMap||{}).eleme||"")+'" style="width:140px">'
     +'<input id="dl-map-jd-'+d.id+'" aria-label="'+esc(d.name)+'京东外卖菜品名" placeholder="京东外卖菜品名/ID" value="'+esc((d.deliveryMap||{}).jd||"")+'" style="width:140px">'
     +'<button class="btn" data-act="dl-dish-bind" data-id="'+d.id+'">绑定</button>'
     +'<button class="btn '+(on?"":"pri")+'" data-act="dl-dish-toggle" data-id="'
     +d.id+'">'+(on?"下架":"上架")+"</button></div>"}).join("")
  +"</div>";
 var rep=dlReportData();
 var repLabel={today:"今日","7":"近7天","30":"近30天",all:"全部"}[dlRepRange];
 h+='<div class="card" id="dlReport"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖报表</h3>'
  +'<span class="muted">'+repLabel+'</span><span class="grow"></span>'
  +'<button class="btn" data-act="dl-report-export">导出报表 Excel</button>'
  +'<button class="btn" data-act="dl-report-print">打印外卖报表</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap">'
  +[["today","今日"],["7","近7天"],["30","近30天"],["all","全部"]]
   .map(function(r){
    return '<button class="chip'+(dlRepRange===r[0]?" on":"")
     +'" data-act="dl-range" data-id="'+r[0]+'">'+r[1]+"</button>"}).join("")
  +"</div>"
  +'<div class="kpi">'
  +[["接单数",rep.done.length+" 单","共录入 "+rep.orders.length+" 单"],
    ["外卖额",money(rep.amt),"客单价 "+money(rep.avg)],
    ["退款",money(rep.refund),rep.refunded+" 单退款"],
    ["拒单",rep.rejected+" 单",""],
    ["净额",money(rep.amt-rep.refund),"外卖额减退款"]]
   .map(function(x){
    return '<div class="card"><div class="l">'+x[0]+'</div><div class="v">'
     +x[1]+'</div><div class="s">'+x[2]+"</div></div>"}).join("")
  +"</div>"
  +'<table style="margin-top:14px"><tr><th>平台</th><th>接单</th><th>外卖额</th><th>退款</th><th>拒单</th></tr>'
  +rep.byPlatform.filter(function(p){return _dlPlat==="all"||p.name.indexOf({meituan:"美团",eleme:"饿了么",jd:"京东"}[_dlPlat]||"\u0000")===0}).map(function(p){
    return "<tr><td><b>"+p.name+"</b></td><td>"+p.n
     +' 单</td><td class="money">'+money(p.amt)
     +'</td><td class="money">'+money(p.refund)+"</td><td>"
     +p.rejected+" 单</td></tr>"}).join("")
  +"</table>"
  +(rep.top.length?'<h3 style="margin-top:20px">外卖菜品销量</h3>'
   +'<table><tr><th>菜品</th><th>销量</th><th>销售额</th></tr>'
   +rep.top.map(function(d,i){
     return "<tr><td><b>"+(i+1)+". "+esc(d.name)+"</b></td><td>"+d.qty
      +' 份</td><td class="money">'+money(d.amt)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">'+repLabel+"暂无外卖销量</p>")
  +"</div>";
 return h+((_dlPlat==="all"||_dlPlat==="self")?selfDeliveryHtml():"")}
function dlOrderModal(){
 ensureDelivery();
 var goods=dlCart.reduce(function(s,i){return s+i.price*i.qty},0);
 var prev={};
 ["dl-o-platform","dl-o-customer","dl-o-phone","dl-o-address",
  "dl-o-fee","dl-o-note"].forEach(function(id){
   var el=document.getElementById(id);if(el)prev[id]=el.value});
 showModal("<h2>手工录外卖单</h2>"
  +'<div class="mp-form">'
  +'<label class="f"><span>平台</span><select id="dl-o-platform" aria-label="外卖平台">'
  +DL_PLATFORMS.concat((S.delivery.self&&S.delivery.self.on)
     ?[["self","自营外卖"]]:[]).map(function(p){
    return '<option value="'+p[0]+'"'
     +(prev["dl-o-platform"]===p[0]?" selected":"")+">"+p[1]+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>客人姓名</span><input id="dl-o-customer" aria-label="客人姓名" value="'
  +esc(prev["dl-o-customer"]||"")+'"></label>'
  +'<label class="f"><span>客人手机号</span><input id="dl-o-phone" aria-label="客人手机号" value="'
  +esc(prev["dl-o-phone"]||"")+'"></label>'
  +'<label class="f wide"><span>送餐地址</span><input id="dl-o-address" aria-label="送餐地址" value="'
  +esc(prev["dl-o-address"]||"")+'"></label></div>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'
  +'<select id="dl-o-dish" aria-label="外卖菜品" style="min-width:200px">'
  +S.dishes.filter(function(d){return d.deliveryOn!==false}).map(function(d){
    var dp=d.deliveryPrice!=null?d.deliveryPrice:d.price;
    return '<option value="'+d.id+'">'+esc(d.name)+" · "+esc(d.cat)
     +" · "+money(dp)+"</option>"}).join("")
  +"</select>"
  +'<input id="dl-o-qty" type="number" min="1" value="1" aria-label="数量" style="width:80px">'
  +'<button class="btn pri" data-act="dl-cart-add">加入订单</button></div>'
  +(dlCart.length?dlCart.map(function(i,idx){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)
      +" ×"+i.qty+'</b><div class="muted">'+money(i.price)+" / 份</div></div>"
      +'<span class="money">'+money(i.price*i.qty)+"</span>"
      +'<button class="mini red" data-act="dl-cart-del" data-id="'+idx+'">删</button></div>'}).join("")
   :'<p class="muted">还没加菜，选菜品点「加入订单」</p>')
  +'<div class="mp-form" style="margin-top:10px">'
  +'<label class="f"><span>配送费（元）</span><input id="dl-o-fee" type="number" step="0.5" min="0" aria-label="配送费" value="'
  +esc(prev["dl-o-fee"]||"3")+'"></label>'
  +'<label class="f wide"><span>备注</span><input id="dl-o-note" aria-label="订单备注" value="'
  +esc(prev["dl-o-note"]||"")+'" placeholder="少辣 / 不要香菜"></label></div>'
  +'<p style="font-size:18px">菜品合计 <b class="money">'+money(goods)+"</b></p>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="dl-order-save">保存订单 · 待接单</button></div>',true)}
function dlFindOrder(id){
 ensureDelivery();
 return S.delivery.orders.filter(function(o){return o.id===id})[0]}
/* 预订补深：防撞单查重/客情画像/AI提醒/爽约风险/价值分层/自动分配/
   不重叠/离职回收/服务等级/任务流/闲钟邀约/远期宴会/宴会全流程/联动收银 */
/* ---------- 预订冲突统一口径：桌台 × 占用时段 ----------
   普通单默认占用120分钟、宴会180分钟（reserveCfg 可配 durationMin/
   banquetDurationMin）；宴会与普通单同一张表按区间重叠防撞，
   新增/宴会/改期/查重/候补分桌全部走 resClash 一套口径。 */
function resTimeMin(t){
 var a=String(t||"").split(":");return (+a[0]||0)*60+(+a[1]||0)}
function resMealPeriod(t){
 var m=resTimeMin(t);return m<630?"早市":m<900?"午市":"晚市"}
function resIsBanquet(r){
 return !!r&&((r.banquet&&r.banquet!=="散客")||r.source==="宴会预订")}
function resDurationMin(r){
 if(r&&r.durationMin>0)return r.durationMin;
 var cfg=S.reserveCfg||{};
 return resIsBanquet(r)?(cfg.banquetDurationMin||180):(cfg.durationMin||120)}
function resOccupy(r){
 var st=resTimeMin(r&&r.time);
 return{start:st,end:st+resDurationMin(r),period:resMealPeriod(r&&r.time)}}
function resOverlap(a,b){
 if(!a||!b||a.date!==b.date||!a.table||a.table!==b.table)return false;
 var x=resOccupy(a),y=resOccupy(b);
 return x.start<y.end&&y.start<x.end}
function resClash(date,time,table,banquet,excludeId){
 var cand={date:date,time:time,table:table,banquet:banquet||"散客"};
 return (S.reservations||[]).filter(function(x){
  return x.id!==excludeId
   &&(x.status==="待到店"||x.status==="已到店")
   &&resOverlap(cand,x)})[0]||null}
function resConflicts(){
 var out=[],list=resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"});
 for(var i=0;i<list.length;i++)for(var j=i+1;j<list.length;j++){
  var a=list[i],b=list[j];
  if(a.date!==b.date)continue;
  var ta=resTimeMin(a.time),tb=resTimeMin(b.time);
  if(resOverlap(a,b))
   out.push({type:"撞单",text:a.date+" "+a.table+"（"+resMealPeriod(a.time)
    +"）："+a.name+" "+a.time+" 占用"+resDurationMin(a)+"分钟 与 "
    +b.name+" "+b.time+" 占用"+resDurationMin(b)+"分钟 重叠"});
  else if(a.phone&&a.phone===b.phone&&Math.abs(ta-tb)<180)
   out.push({type:"重复预订",text:a.date+" "+a.name+" "+a.phone
    +" 同日两单："+a.time+" "+a.table+" / "+b.time+" "+b.table})}
 var seen={};
 resScope(S.custFiles,"owner").forEach(function(c){
  if(!c.phone||c.phone.indexOf("*")>=0)return;
  if(seen[c.phone]&&seen[c.phone].owner!==c.owner)
   out.push({type:"客户重叠",text:c.name+" "+c.phone+" 同时归属 "
    +seen[c.phone].owner+" 和 "+c.owner});
  else seen[c.phone]=c});
 return out}
function custValueTier(c){
 var score=(c.totalSpent||0)/100+(c.visitCount||0)*3+(c.credit||90)/5
  -(c.noShow||0)*20-(c.cancelCount||0)*5;
 if(c.level==="高价值"||score>=160)return["S级·高价值",Math.round(score)];
 if(c.level==="重要"||score>=90)return["A级·重要",Math.round(score)];
 if(score>=45)return["B级·普通",Math.round(score)];
 return["C级·待培育",Math.round(score)]}
function resNoShowRisk(r){
 var c=custByPhoneOrName(r.phone,r.name);
 var risk=10;
 if(!c)risk+=15;
 else{risk+=(c.noShow||0)*25+(c.cancelCount||0)*10;
  risk+=Math.max(0,90-(c.credit||90));
  if(c.level==="高价值")risk-=10}
 if(!r.deposit||r.depositStatus==="未收")risk+=15;
 if(r.source==="美团"||r.source==="抖音")risk+=5;
 risk=Math.max(2,Math.min(95,risk));
 return risk}
function resServiceLevel(r){
 var c=custByPhoneOrName(r.phone,r.name);
 var tier=c?custValueTier(c)[0]:"B级·普通";
 if(tier.indexOf("S级")===0||r.banquet==="婚宴"||r.people>=10)
  return["店长接待","包间优先·专人服务·提前布置"];
 if(tier.indexOf("A级")===0||r.banquet!=="散客")
  return["主管接待","优先选桌·菜品预留·生日/宴会布置"];
 return["服务员接待","标准接待·偏好提醒"]}
var RES_FLOW=["待确认","已确认","菜单确认","布置准备","到店接待","回访完成"];
function resDeepParts(){
 ensureReserveCfg();
 var conflicts=resConflicts();
 var pending=resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1});
 var far=pending.filter(function(r){return r.date>resDateOffset(30)});
 var tiers={"S级·高价值":0,"A级·重要":0,"B级·普通":0,"C级·待培育":0};
 resScope(S.custFiles,"owner").forEach(function(c){tiers[custValueTier(c)[0]]++});
 var ai=[];
 resScope(S.custFiles,"owner").forEach(function(c){
  var tier=custValueTier(c);
  if(c.anniversary){
   var p=c.anniversary.split("-");
   var ann=new Date(new Date().getFullYear(),parseInt(p[0],10)-1,parseInt(p[1],10));
   var diff=Math.ceil((ann-new Date())/86400000);
   if(diff>=0&&diff<=14)ai.push(c.name+" 纪念日/生日 "+c.anniversary+"（"+diff
    +"天后），"+tier[0]+"，建议"+c.owner+"提前邀约订包间")}
  if(c.lastVisit){
   var gap=Math.floor((new Date()-new Date(c.lastVisit))/86400000);
   if(tier[0].indexOf("S级")===0&&gap>=10)
    ai.push(c.name+" "+gap+"天未到店，累计消费"+money(c.totalSpent)
     +"，偏好"+(c.pref||"—")+"，建议闲钟邀约")}
  if((c.noShow||0)>=1)ai.push(c.name+" 爽约"+c.noShow+"次信用"+c.credit
   +"分，下次订座先收押金并电话确认")});
 pending.slice(0,8).forEach(function(r){
  var risk=resNoShowRisk(r);
  if(risk>=45)ai.push(r.date+" "+r.time+" "+r.name+" 爽约风险"+risk
   +"%，建议收押金+提前2小时电话确认")});
 var cust='<div class="row" style="flex-wrap:wrap;margin-top:12px">'
  +'<button class="btn teal" data-act="res-idle-invite-all">闲钟邀约高价值客</button></div>';
 var banq='<div class="row" style="flex-wrap:wrap;margin-top:12px">'
  +'<button class="btn" data-act="res-flow-gen">生成宴会任务流</button></div>';
 var sales='<div class="row" style="flex-wrap:wrap;margin-top:12px">'
  +'<button class="btn" data-act="res-auto-assign">自动分配销售（不重叠）</button></div>';
 cust+='<h3 style="margin-top:18px">AI客情提醒</h3>'
  +(ai.length?ai.slice(0,12).map(function(x){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +esc(x)+"</div>"}).join("")
    :'<p class="muted">暂无提醒</p>');
 cust+='<h3 style="margin-top:18px">客户价值分层 · 客情画像</h3>'
  +'<p class="muted">S级 '+tiers["S级·高价值"]+" · A级 "+tiers["A级·重要"]
  +" · B级 "+tiers["B级·普通"]+" · C级 "+tiers["C级·待培育"]+"</p>"
  +'<div style="overflow-x:auto"><table><tr><th>客户</th><th>分层/价值分</th>'
  +"<th>标签</th><th>偏好/忌口</th><th>纪念日</th><th>归属销售</th><th>服务等级</th></tr>"
  +resScope(S.custFiles,"owner").slice().sort(function(a,b){
     return custValueTier(b)[1]-custValueTier(a)[1]}).slice(0,15).map(function(c){
    var t=custValueTier(c);
    return "<tr><td><b>"+esc(c.name)+"</b><div class=\"muted\">"+esc(maskPhone(c.phone))
     +"</div></td><td>"+esc(t[0])+" · "+t[1]+"分</td><td>"+esc(c.tags||"—")
     +"</td><td>"+esc(c.pref||"—")+" / "+esc(c.taboo||"—")+"</td><td>"
     +esc(c.anniversary||"—")+"</td><td>"+esc(c.owner)+"</td><td>"
     +(t[0].indexOf("S级")===0?"店长接待":t[0].indexOf("A级")===0?"主管接待":"服务员接待")
     +"</td></tr>"}).join("")+"</table></div>";
 banq+='<h3 style="margin-top:18px">待到店预订 · 爽约风险 / 服务等级 / 宴会流程</h3>'
  +(pending.length?'<div style="overflow-x:auto"><table><tr><th>预订</th><th>爽约风险</th>'
   +"<th>服务等级匹配</th><th>宴会流程</th><th>预点菜/押金/签单</th><th>操作</th></tr>"
   +pending.slice(0,15).map(function(r){
     var risk=resNoShowRisk(r),svc=resServiceLevel(r);
     var flow=r.flow||"待确认";
     return "<tr><td><b>"+esc(r.name)+"</b> "+esc(r.date)+" "+esc(r.time)
      +"<div class=\"muted\">"+esc(r.table)+" · "+r.people+"人 · "+esc(r.banquet)
      +" · 销售 "+esc(r.sales)+"</div></td>"
      +'<td><span class="badge '+(risk>=45?"b-risk":risk>=25?"b-res":"b-ok")+'">'
      +risk+"%</span></td><td>"+esc(svc[0])+"<div class=\"muted\">"+esc(svc[1])
      +"</div></td><td>"+esc(flow)+"</td><td>"
      +(r.preOrder?"预点 "+money(r.preAmount):"未预点")+" · 押金 "
      +(r.deposit?money(r.deposit)+esc(r.depositStatus):"未收")
      +(r.signUnit?" · 签单 "+esc(r.signUnit):"")+"</td><td>"
      +'<button class="mini" data-act="res-flow-next" data-id="'+r.id+'">推进流程</button>'
      +'<button class="mini" data-act="reserve-arrive" data-id="'+r.id+'">到店开台结账</button>'
      +"</td></tr>"}).join("")+"</table></div>"
   :'<p class="muted">暂无待到店预订</p>');
 banq+='<h3 style="margin-top:18px">远期宴会（30天后）</h3>'
  +(far.length?far.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+esc(r.date)+" "+esc(r.name)+"</b>"+esc(r.banquet)+" · "+esc(r.table)
      +" · "+r.people+"人 · 预估"+money(r.estAmount)+" · 销售"+esc(r.sales)
      +'<span class="grow"></span><button class="mini" data-act="res-far-task" data-id="'
      +r.id+'">生成跟进任务</button></div>'}).join("")
   :'<p class="muted">暂无远期宴会，新增预订选30天后日期即进入远期宴会跟进。</p>');
 return {cust:cust+resLostHtml(),banq:banq,sales:sales,channel:resChannelHtml(),wait:resWaitlistHtml()}}
/* 预订再补：全渠道汇总/自动分桌/候补/改期/定金退款/宴会合同/回访/流失挽回 */
function resChannelHtml(){
 var map={};
 resScope(S.reservations,"sales").forEach(function(r){
  if(r.status==="已取消")return;
  var m=map[r.source]=map[r.source]||{n:0,arrived:0,noshow:0,amt:0,deposit:0};
  m.n++;m.amt+=r.estAmount||0;
  if(r.status==="已到店")m.arrived++;
  if(r.status==="爽约")m.noshow++;
  if(r.depositStatus==="已收"||r.depositStatus==="抵扣")m.deposit+=r.deposit||0});
 var keys=Object.keys(map).sort(function(a,b){return map[b].n-map[a].n});
 return '<h3 style="margin-top:18px">全渠道汇总</h3>'
  +(keys.length?'<div style="overflow-x:auto"><table><tr><th>渠道</th><th>预订</th>'
   +"<th>到店</th><th>爽约</th><th>预估营收</th><th>押金已收</th></tr>"
   +keys.map(function(k){var m=map[k];
     return "<tr><td><b>"+esc(k)+"</b></td><td>"+m.n+"</td><td>"+m.arrived
      +"</td><td>"+m.noshow+"</td><td>"+money(m.amt)+"</td><td>"
      +money(m.deposit)+"</td></tr>"}).join("")+"</table></div>"
   :'<p class="muted">暂无渠道数据</p>')}
function resWaitlistHtml(){
 if(!Array.isArray(S.resWaitlist))S.resWaitlist=[];
 return '<h3 style="margin-top:18px">候补名单（'+resScope(S.resWaitlist,"owner").length+'）</h3>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<input id="wl-name" placeholder="客人姓名" aria-label="候补姓名">'
  +'<input id="wl-phone" placeholder="手机号" aria-label="候补手机号">'
  +'<input id="wl-date" type="date" value="'+esc(resDate)+'" aria-label="候补日期">'
  +'<input id="wl-time" type="time" value="18:30" aria-label="候补时间">'
  +'<input id="wl-people" type="number" value="4" min="1" style="width:90px" aria-label="候补人数">'
  +'<button class="btn pri" data-act="res-wait-add">加入候补</button></div>'
  +(resScope(S.resWaitlist,"owner").length?resScope(S.resWaitlist,"owner").map(function(w,i){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+(i+1)+". "+esc(w.name)+"</b>"+esc(maskPhone(w.phone))+" · "+esc(w.date)+" "
      +esc(w.time)+" · "+w.people+"人"
      +'<span class="grow"></span>'
      +'<button class="mini" data-act="res-wait-promote" data-id="'+w.id+'">有空桌转预订</button>'
      +'<button class="mini red" data-act="res-wait-del" data-id="'+w.id+'">删除</button></div>'}).join("")
   :'<p class="muted">暂无候补，包间订满时把客人加进来，有退订自动优先。</p>')}
function resLostHtml(){
 var lost=resScope(S.custFiles,"owner").filter(function(c){
  if(!c.lastVisit)return false;
  var gap=Math.floor((new Date()-new Date(c.lastVisit))/86400000);
  return gap>=30&&custRiskLabel(c)[0]!=="黑名单"});
 return '<h3 style="margin-top:18px">流失挽回（30天未到店 '+lost.length+' 位）</h3>'
  +(lost.length?lost.slice(0,12).map(function(c){
     var gap=Math.floor((new Date()-new Date(c.lastVisit))/86400000);
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+esc(c.name)+"</b>"+esc(custValueTier(c)[0])+" · "+gap+"天未到店 · 累计"
      +money(c.totalSpent)+" · 归属"+esc(c.owner)
      +'<span class="grow"></span>'
      +'<button class="mini" data-act="cust-sms" data-id="'+c.id+'">发挽回短信</button>'
      +'<button class="mini" data-act="cust-follow" data-id="'+c.id+'">回访任务</button></div>'}).join("")
   :'<p class="muted">暂无流失客户</p>')}
function resContractText(r){
 return "宴会预订合同\n甲方（客人）："+r.name+" "+(r.phone||"")
  +"\n乙方（门店）："+(S.store.name||"本店")+(S.store.phone?" "+S.store.phone:"")
  +"\n宴会类型："+r.banquet+"\n日期时间："+r.date+" "+r.time
  +"\n桌位人数："+r.table+" · "+r.people+"人"
  +"\n预点菜："+(r.preOrder||"到店点菜")+(r.preAmount?"（"+money(r.preAmount)+"）":"")
  +"\n预估消费："+money(r.estAmount)
  +"\n定金/押金："+(r.deposit?money(r.deposit)+"（"+r.depositStatus+"）":"未收")
  +(r.signUnit?"\n签单单位："+r.signUnit:"")
  +"\n订台销售："+r.sales
  +"\n约定：提前"+(S.reserveCfg.cancelFreeHours||4)
  +"小时取消可退定金；爽约未到店定金不退；到店定金抵扣消费。"
  +"\n备注："+(r.note||"无")+"\n甲方签字：______  乙方签字：______  日期："+today()}
/* 销售经理工作台（预订模块显眼入口）：名下客户/预订/宴会/跟进/业绩提成/
   排行/任务/邀约/回访/离职回收；销售经理登录只能看自己 */
var salesMgrSel="";
function salesMgrCurrent(){
 var role="";try{role=currentRoleName()}catch(e){}
 if(role==="销售经理"){
  var me="";try{me=loginPersonName()}catch(e){}
  return me||salesMgrSel||salesManagers()[0]||""}
 return salesMgrSel||salesManagers()[0]||""}
function salesMgrLockedMe(){var role="";try{role=currentRoleName()}catch(e){}
 return role==="销售经理"?salesMgrCurrent():""}
function resScope(list,field){var me=salesMgrLockedMe();
 if(!me)return list||[];
 return (list||[]).filter(function(x){return x&&x[field]===me})}
function resScopeNamed(list,field){var me=salesMgrLockedMe();
 if(!me)return list||[];var names={};
 (S.custFiles||[]).forEach(function(c){if(c.owner===me)names[c.name]=1});
 (S.reservations||[]).forEach(function(r){if(r.sales===me)names[r.name]=1});
 return (list||[]).filter(function(x){return x&&names[x[field]]})}
function salesMgrHtml(){
 ensureReserveCfg();
 var role="";try{role=currentRoleName()}catch(e){}
 var locked=role==="销售经理";
 var me=salesMgrCurrent();
 var st=salesStats(me);
 var myCust=S.custFiles.filter(function(c){return c.owner===me});
 var myRes=S.reservations.filter(function(r){return r.sales===me})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1});
 var myBanquet=myRes.filter(function(r){
  return r.banquet&&r.banquet!=="散客"&&r.status==="待到店"});
 var myTasks=S.reserveTasks.filter(function(t){return t.owner===me});
 var myInvites=(S.inviteLogs||[]).filter(function(x){return x.by===me});
 var rank=salesStaffList().map(salesStats)
  .sort(function(a,b){return b.bookAmt-a.bookAmt});
 var h='<div class="card res-sec" id="resSalesMgr" style="border:2px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:20px">销售经理工作台</h3>'
  +(locked?'<span class="badge b-res">只能看自己：'+esc(me)+"</span>":"")
  +'<span class="grow"></span>'
  +(locked?"":'<label>销售经理 <select id="sm-sel" aria-label="选择销售经理">'
    +salesManagers().map(function(n){
      return '<option'+(n===me?" selected":"")+">"+esc(n)+"</option>"}).join("")
    +'</select></label><button class="btn pri" data-act="sm-switch">切换查看</button>')
  +(locked?"":'<button class="btn" data-act="go-people">人员职务配置</button>')+"</div>"
  +(locked&&salesManagers().indexOf(me)<0
    ?'<p class="muted">当前登录人「'+esc(me)+'」不在销售经理名单里，名下客户/业绩为空；请店长在人员里把你的职务设为销售经理，或用销售经理账号登录。</p>':"")
  +'<div class="kpi" style="margin-top:14px">'
  +'<div class="card"><div class="l">名下客户</div><div class="v">'+myCust.length+' 位</div></div>'
  +'<div class="card"><div class="l">待到店预订</div><div class="v">'+st.pending+' 单</div></div>'
  +'<div class="card"><div class="l">待办宴会</div><div class="v">'+myBanquet.length+' 场</div></div>'
  +'<div class="card"><div class="l">订台额/目标</div><div class="v">'+money(st.bookAmt)
  +'</div><div class="s">目标 '+money(st.target)+" · "+st.rate+"%</div></div>"
  +'<div class="card"><div class="l">预估提成</div><div class="v">'+money(st.commission)
  +'</div><div class="s">提成率 '+S.reserveCfg.commissionRate+"%</div></div>"
  +'<div class="card"><div class="l">任务完成</div><div class="v">'+st.tasksDone+"/"+st.tasksAll+'</div></div></div>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<button class="btn pri" data-act="sm-invite">邀约名下客户</button>'
  +'<button class="btn" data-act="sm-follow">生成回访任务</button>'
  +'<button class="btn danger" data-act="sm-reclaim">离职回收（转出名下）</button>'
  +'<label>月目标 <input id="sm-target" type="number" min="0" value="'+st.target
  +'" style="width:120px" aria-label="销售月目标"></label>'
  +'<button class="btn pri" data-act="sm-target-save">保存月目标</button></div>'+resDeepParts().sales;
 h+='<h3 style="margin-top:18px">名下客户</h3>'
  +(myCust.length?'<div style="overflow-x:auto"><table><tr><th>客户</th><th>分层</th>'
   +"<th>标签/偏好</th><th>纪念日</th><th>累计消费</th><th>最近到店</th><th>操作</th></tr>"
   +myCust.map(function(c){
     return "<tr><td><b>"+esc(c.name)+"</b><div class=\"muted\">"+esc(maskPhone(c.phone))
      +"</div></td><td>"+esc(custValueTier(c)[0])+"</td><td>"+esc(c.tags||"—")
      +" / "+esc(c.pref||"—")+"</td><td>"+esc(c.anniversary||"—")+"</td><td>"
      +money(c.totalSpent)+"</td><td>"+esc(c.lastVisit||"—")+"</td><td>"
      +'<button class="mini" data-act="cust-book" data-id="'+c.id+'">订座</button>'
      +'<button class="mini" data-act="cust-sms" data-id="'+c.id+'">邀约短信</button>'
      +'<button class="mini" data-act="cust-follow" data-id="'+c.id+'">回访</button>'
      +"</td></tr>"}).join("")+"</table></div>"
   :'<p class="muted">名下暂无客户，自动分配销售可把客户分过来。</p>');
 h+='<h3 style="margin-top:18px">名下预订 / 宴会</h3>'
  +(myRes.length?myRes.slice(0,15).map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+esc(r.date)+" "+esc(r.time)+" "+esc(r.name)+"</b>"+esc(r.banquet)
      +" · "+esc(r.table)+" · "+r.people+"人 · 预估"+money(r.estAmount)
      +" · "+esc(r.status)+(r.flow?" · "+esc(r.flow):"")
      +'<span class="grow"></span>'
      +(r.status==="待到店"
        ?'<button class="mini" data-act="reserve-invite" data-id="'+r.id+'">邀请函</button>'
         +'<button class="mini" data-act="res-flow-next" data-id="'+r.id+'">推进流程</button>':"")
      +"</div>"}).join("")
   :'<p class="muted">名下暂无预订</p>');
 h+='<h3 style="margin-top:18px">跟进任务 / 邀约记录</h3>'
  +(myTasks.length?myTasks.slice(0,10).map(function(t){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +(t.done?"✓ ":"")+esc(t.title)+'<span class="muted">'+esc(t.type)+" · 截止"
      +esc(t.due)+"</span>"
      +(t.done?"":'<span class="grow"></span><button class="mini" data-act="task-done" data-id="'
        +t.id+'">完成</button>')+"</div>"}).join("")
   :'<p class="muted">暂无任务</p>')
  +(myInvites.length?'<p class="muted">邀约记录：'+myInvites.slice(0,6).map(function(x){
     return esc(x.cust)+" "+esc(x.event)+" "+esc(x.status)}).join("；")+"</p>":"");
 h+='<h3 style="margin-top:18px">业绩提成排行</h3>'
  +'<div style="overflow-x:auto"><table><tr><th>名次</th><th>销售</th><th>订台额</th>'
  +"<th>到店营收</th><th>名下客户</th><th>预估提成</th></tr>"
  +(locked?rank.filter(function(x){return x.name===me}):rank).map(function(x,i){
    return "<tr"+(x.name===me?' style="font-weight:700"':"")+"><td>"+(i+1)
     +"</td><td>"+esc(x.name)+(x.name===me?"（我）":"")+"</td><td>"+money(x.bookAmt)
     +"</td><td>"+money(x.arrivedAmt)+"</td><td>"+x.custs+"</td><td>"
     +money(x.commission)+"</td></tr>"}).join("")+"</table></div>";
 return h+"</div>"}
/* 预订菜单顺序：直接拖动换位/长按置顶，S.reserveMenuOrder 持久化 */
var RES_MENU_DEF=[["resMap","前台迎宾"],["resCal","日历"],["resNew","新增预订"],["resList","预订列表"],
 ["resRemind","客情提醒"],["resCust","客户档案"],["resMoney","押金签单"],["resSalesMgr","销售经理"],["resSales","销售业绩"],
 ["resTask","任务中心"],["resRisk","客户风控"],["resIdle","闲钟空档"],["resConflict","防撞单"],["resInvite","邀请函"],
 ["resCall","来电记录"],["resBanquetBook","宴会预订"],["resBanquetMenu","宴会菜单"],["resBanquetSched","宴会排期"],["resBanquetFollow","宴会跟进"], ["resSms","短信队列"],["resReport","预订报表"],
 ["resTableCfg","桌台设置"],["resCfg","预订设置"]];
function resMenuOrder(){
 var ids=RES_MENU_DEF.map(function(t){return t[0]});
 var cur=Array.isArray(S.reserveMenuOrder)?S.reserveMenuOrder.filter(function(id){return ids.indexOf(id)>=0}):[];
 ids.forEach(function(id){if(cur.indexOf(id)<0)cur.push(id)});
 var _fi=cur.indexOf("resMap");if(_fi>0){cur.splice(_fi,1);cur.unshift("resMap")}
 var _ci=cur.indexOf("resCal");if(_ci>1){cur.splice(_ci,1);cur.splice(1,0,"resCal")}/* 日历固定在前台迎宾下面 */
 S.reserveMenuOrder=cur;return cur}
function resMenuSetOrder(ids){
 var all=RES_MENU_DEF.map(function(t){return t[0]});
 var o=(ids||[]).filter(function(id){return all.indexOf(id)>=0});
 all.forEach(function(id){if(o.indexOf(id)<0)o.push(id)});
 S.reserveMenuOrder=o;flushSave();render()}
function conflictHtml(){
 var list=resConflicts();
 return '<div class="card res-sec" id="resConflict"><h3>防撞单（冲突 '
  +list.length+' 处）</h3>'
  +'<p class="muted">同桌台按占用时段防撞（普通单120分钟、宴会180分钟，宴会与普通单同表）；同客人同日重复预订、客户归属重叠都在这里查；新增、宴会、改期重叠直接拦截。</p>'
  +(list.length?list.map(function(x){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +'<span class="badge b-risk">'+esc(x.type)+"</span>"+esc(x.text)+"</div>"}).join("")
    :'<p class="muted">没有撞单、重复预订和客户重叠。</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="res-deep-dup">重新查重</button></div></div>'}
function banquetList(){
 return resScope(S.reservations,"sales").filter(function(r){
  return r.status!=="已取消"&&(r.banquet&&r.banquet!=="散客"||r.people>=10)})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})}

/* 宴会点菜：整桌起叫为主，单菜可单独改；一键所有桌台起叫 */
function bqDraft(){if(!window._bq)window._bq={id:null,cat:"",tables:10,serve:"18:00",
 call:{mode:"after",mins:10,clock:"18:10"},items:{},timing:{}};return window._bq}
function bqAddMins(t,m){var p=String(t||"18:00").split(":");var v=(parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0)+(parseInt(m,10)||0);
 v=((v%1440)+1440)%1440;return ("0"+Math.floor(v/60)).slice(-2)+":"+("0"+(v%60)).slice(-2)}
function bqCallTime(timing,serve){if(!timing)return serve;
 if(timing.mode==="at")return serve;
 if(timing.mode==="clock")return timing.clock||serve;
 return bqAddMins(serve,timing.mins)}
function bqTimingLabel(timing,serve){if(!timing)return "开席时 "+serve;
 if(timing.mode==="at")return "开席时 "+serve;
 if(timing.mode==="clock")return "指定 "+(timing.clock||serve);
 return "开席后"+(parseInt(timing.mins,10)||0)+"分钟 "+bqAddMins(serve,timing.mins)}
function bqPerTable(d){var t=0;Object.keys(d.items).forEach(function(id){
 var dish=dishById(id);if(dish)t+=dish.price*d.items[id]});return Math.round(t*100)/100}
function bqCaptureForm(){var d=bqDraft();d.form=d.form||{};
 ["name","phone","date","time","type","table","people","deposit"].forEach(function(k){
  var el=document.getElementById("bq-"+k);if(el)d.form[k]=el.value})}
function bqFormVal(k,def){var d=bqDraft();return esc(d.form&&d.form[k]!=null?d.form[k]:def)}
function bqField(k,v){bqCaptureForm();var d=bqDraft();
 if(k==="tables")d.tables=Math.max(1,parseInt(v,10)||1);
 else if(k==="serve")d.serve=v||"18:00";
 else if(k==="callMode")d.call.mode=v;
 else if(k==="callMins")d.call.mins=Math.max(0,parseInt(v,10)||0);
 else if(k==="callClock")d.call.clock=v||d.serve;
 render()}
function bqDishTiming(id,k,v){bqCaptureForm();var d=bqDraft();
 if(k==="mode"){if(v==="table")delete d.timing[id];
  else d.timing[id]={mode:v,mins:(d.timing[id]&&d.timing[id].mins)||20,
   clock:(d.timing[id]&&d.timing[id].clock)||bqAddMins(d.serve,20)}}
 else{var t=d.timing[id]||{mode:"after",mins:20,clock:bqAddMins(d.serve,20)};
  if(k==="mins"){t.mode="after";t.mins=Math.max(0,parseInt(v,10)||0)}
  if(k==="clock"){t.mode="clock";t.clock=v||d.serve}
  d.timing[id]=t}
 render()}
function bqMenuOf(r){return r&&r.banquetMenu&&r.banquetMenu.items&&r.banquetMenu.items.length?r.banquetMenu:null}
function bqMenuText(r){var m=bqMenuOf(r);if(!m)return esc(r.preOrder||"未定菜单");
 return m.items.map(function(it){return esc(it.name)+"×"+it.qty
  +"（起叫 "+esc(it.callTime)+"）"}).join("、")
  +"<div class=\"muted\">每桌 "+money(m.perTable)+" × "+m.tables+"桌 = "+money(m.total)
  +" · 开席 "+esc(m.serve)+" · 整桌起叫 "+esc(bqTimingLabel(m.call,m.serve))+"</div>"
  +(m.calledAt?"<div><span class=\"badge b-ok\">已起叫 "+esc(m.calledAt)
   +" · "+m.tables+"桌全起叫</span></div>":"")}
function bqApplyTo(r){var d=bqDraft();var items=Object.keys(d.items).map(function(id){
  var dish=dishById(id);if(!dish)return null;
  var t=d.timing[id]||null;
  return {id:id,name:dish.name,price:dish.price,qty:d.items[id],timing:t,
   callTime:bqCallTime(t||d.call,d.serve)}}).filter(Boolean);
 var per=bqPerTable(d),total=Math.round(per*d.tables*100)/100;
 var old=bqMenuOf(r);
 r.banquetMenu={tables:d.tables,serve:d.serve,call:{mode:d.call.mode,mins:d.call.mins,clock:d.call.clock},
  items:items,perTable:per,total:total,
  calledAt:old?old.calledAt||"":"",calledTables:old?old.calledTables||0:0};
 r.preOrder=items.map(function(it){return it.name+"×"+it.qty+"（起叫"+it.callTime+"）"}).join("、");
 r.preAmount=total;r.estAmount=total;return r.banquetMenu}
function bqTimingCtl(prefix,timing,serve,allowTable){
 var mode=timing?timing.mode:(allowTable?"table":"after");
 var mins=timing?timing.mins:10,clock=timing?timing.clock:bqAddMins(serve,10);
 var on=allowTable?("bqDishTiming('"+prefix+"','mode',this.value)")
  :"bqField('callMode',this.value)";
 var onM=allowTable?("bqDishTiming('"+prefix+"','mins',this.value)")
  :"bqField('callMins',this.value)";
 var onC=allowTable?("bqDishTiming('"+prefix+"','clock',this.value)")
  :"bqField('callClock',this.value)";
 var h='<select onchange="'+on+'" aria-label="起叫方式">'
  +(allowTable?'<option value="table"'+(mode==="table"?" selected":"")+'>跟整桌</option>':"")
  +'<option value="at"'+(mode==="at"?" selected":"")+'>开席时</option>'
  +'<option value="after"'+(mode==="after"?" selected":"")+'>开席后分钟</option>'
  +'<option value="clock"'+(mode==="clock"?" selected":"")+'>指定钟点</option></select>';
 if(mode==="after")h+=' <select onchange="'+onM+'" aria-label="开席后分钟">'
  +[0,5,10,15,20,30,45,60,90,120].map(function(m){
    return '<option value="'+m+'"'+(m===mins?" selected":"")+'>'+m+'分钟</option>'}).join("")
  +'</select> <input type="number" min="0" value="'+mins+'" style="width:76px" onchange="'+onM+'" aria-label="分钟数">';
 if(mode==="clock")h+=' <input type="time" value="'+esc(clock)+'" onchange="'+onC+'" aria-label="起叫钟点">';
 return h}
function bqOrderHtml(){var d=bqDraft();
 var cats=[];S.dishes.forEach(function(x){if(cats.indexOf(x.cat)<0)cats.push(x.cat)});
 var per=bqPerTable(d),total=Math.round(per*d.tables*100)/100;
 var target=d.id?S.reservations.filter(function(r){return r.id===d.id})[0]:null;
 var h='<h3 style="margin-top:20px">宴会点菜（每桌一份菜单）'
  +(target?" · "+esc(target.name)+" "+esc(target.banquet):" · 新建宴会时一起保存")+'</h3>'
  +'<div class="grid2">'
  +'<label class="f"><span>桌数</span><input type="number" min="1" value="'+d.tables
  +'" onchange="bqField(\'tables\',this.value)"></label>'
  +'<label class="f"><span>开席时间</span><input type="time" value="'+esc(d.serve)
  +'" onchange="bqField(\'serve\',this.value)"></label></div>'
  +'<div class="row" style="flex-wrap:wrap;margin-top:10px"><b>整桌起叫</b>'
  +bqTimingCtl("",d.call,d.serve,false)
  +'<span class="badge b-res">整桌起叫 '+esc(bqCallTime(d.call,d.serve))+'</span></div>'
  +'<div style="margin-top:12px">'+cats.map(function(c){
    var inCat=S.dishes.filter(function(x){return x.cat===c});
    var selN=0;inCat.forEach(function(x){selN+=d.items[x.id]||0});
    var open=d.cat===c;
    var hh='<button class="btn'+(open?" pri":"")+'" data-act="banquet-cat" data-v="'+esc(c)
     +'" style="display:flex;width:100%;justify-content:space-between;align-items:center;'
     +'text-align:left;margin-top:8px;padding:12px 16px;font-size:16px;font-weight:700">'
     +'<span>'+esc(c)+'（'+inCat.length+'道）'
     +(selN?' <span class="badge b-ok">已选 '+selN+'</span>':"")+'</span>'
     +'<span>'+(open?"▾ 收起":"▸ 展开")+'</span></button>';
    if(open)hh+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px">'
     +inCat.map(function(x){var q=d.items[x.id]||0;
       return '<button class="btn'+(q?" pri":"")+'" data-act="banquet-dish" data-id="'+x.id+'">'
        +esc(x.name)+" "+money(x.price)+(q?" ×"+q:"")+'</button>'}).join("")+'</div>';
    return hh}).join("")+'</div>';
 var ids=Object.keys(d.items);
 h+='<h3 style="margin-top:16px">已选菜单（每桌）</h3>'
  +(ids.length?ids.map(function(id){var dish=dishById(id);if(!dish)return "";
    var t=d.timing[id]||null;
    return '<div class="row" style="flex-wrap:wrap;padding:7px 0;border-bottom:1px solid var(--line)">'
     +'<b>'+esc(dish.name)+'</b><span>'+money(dish.price)+'</span>'
     +'<button class="mini" data-act="banquet-qty" data-id="'+id+'" data-v="-1">−</button>'
     +'<b>×'+d.items[id]+'</b>'
     +'<button class="mini" data-act="banquet-qty" data-id="'+id+'" data-v="1">＋</button>'
     +'<span>'+money(dish.price*d.items[id])+'</span>'
     +bqTimingCtl(id,t,d.serve,true)
     +'<span class="badge b-res">起叫 '+esc(bqCallTime(t||d.call,d.serve))+'</span></div>'}).join("")
   :'<p class="muted">未选菜</p>')
  +'<div class="row" style="margin-top:12px"><b>每桌 '+money(per)+' × '+d.tables
  +'桌 = 总预估 '+money(total)+'</b></div>'
  +'<div class="row" style="flex-wrap:wrap;margin-top:10px">'
  +(target?'<button class="btn pri big" data-act="banquet-menu-apply">保存菜单到这场宴会</button>'
    +bqCallAllBtn(target)
   :'<span class="muted">填好上面客户信息点「新建宴会预订」，菜单一起保存；已有宴会点列表里的「点菜/改菜单」</span>')
  +'<button class="btn" data-act="banquet-draft-clear">清空点菜</button></div>';
 return h}
function bqCallAllBtn(r){var m=bqMenuOf(r);if(!m)return "";
 if(m.calledAt)return '<span class="badge b-ok">已起叫 '+esc(m.calledAt)+' · '+m.tables+'桌</span>';
 return '<button class="btn pri big" data-act="banquet-call-all" data-id="'+r.id
  +'">一键所有桌台起叫（'+m.tables+'桌）</button>'}
function banquetHtml(){
 var list=banquetList(),pending=list.filter(function(r){return r.status==="待到店"});
 var h='<div class="card res-sec" id="resBanquetBook"><h3>宴会预订（'
  +pending.length+' 单待到店）</h3>'
  +'<table><tr><th>日期时间</th><th>客户</th><th>宴会类型</th><th>桌台</th>'
  +'<th>人数</th><th>押金</th><th>菜单</th><th>销售</th><th>状态</th><th>操作</th></tr>'
  +(list.length?list.slice(0,30).map(function(r){
     return "<tr><td>"+esc(r.date)+" "+esc(r.time)+"</td><td><b>"+esc(r.name)
      +"</b><div class=\"muted\">"+esc(maskPhone(r.phone||""))+"</div></td><td>"
      +esc(r.banquet)+"</td><td>"+esc(r.table)+"</td><td>"+r.people
      +"人</td><td>"+(r.deposit?money(r.deposit)+esc(r.depositStatus):"未收")
      +"</td><td>"+bqMenuText(r)+"</td><td>"+esc(r.sales)+"</td><td>"+esc(r.status)
      +"</td><td><button class=\"mini\" data-act=\"banquet-order\" data-id=\""+r.id
      +"\">点菜/改菜单</button>"+bqCallAllBtn(r)+"</td></tr>"}).join("")
    :'<tr><td colspan="10" class="muted">暂无宴会预订，在下面新建</td></tr>')
  +"</table>"
  +'<div class="grid2" style="margin-top:16px">'
  +'<label class="f"><span>客户姓名</span><input id="bq-name" value="'+bqFormVal("name","")+'"></label>'
  +'<label class="f"><span>电话</span><input id="bq-phone" value="'+bqFormVal("phone","")+'"></label>'
  +'<label class="f"><span>日期</span><input id="bq-date" type="date" value="'+bqFormVal("date",localToday())+'"></label>'
  +'<label class="f"><span>时间</span><input id="bq-time" type="time" value="'+bqFormVal("time","18:00")+'"></label>'
  +'<label class="f"><span>宴会类型</span><select id="bq-type">'
  +["婚宴","寿宴","满月酒","升学宴","公司年会","生日宴","商务宴请"].map(function(x){
     return "<option"+(bqFormVal("type","婚宴")===x?" selected":"")+">"+x+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>桌台/包间</span><input id="bq-table" placeholder="如 宴会厅A" value="'+bqFormVal("table","")+'"></label>'
  +'<label class="f"><span>人数</span><input id="bq-people" type="number" value="'+bqFormVal("people","20")+'" min="1"></label>'
  +'<label class="f"><span>押金（元）</span><input id="bq-deposit" type="number" value="'+bqFormVal("deposit","0")+'" min="0"></label>'
  +'<label class="f"><span>押金方式</span><select id="bq-deposit-method"><option>现金</option><option>微信</option><option>支付宝</option><option>刷卡</option></select></label>'
  +'<label class="f"><span>押金交易号</span><input id="bq-deposit-trade" placeholder="交易号"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="banquet-add">新建宴会预订</button></div>'
  +bqOrderHtml()+'</div>';
 h+='<div class="card res-sec" id="resBanquetMenu"><h3>宴会菜单</h3>'
  +'<table><tr><th>宴会</th><th>菜单/预点菜</th><th>预估金额</th><th>状态</th></tr>'
  +(pending.length?pending.slice(0,30).map(function(r){
     return "<tr><td><b>"+esc(r.name)+"</b> "+esc(r.date)+" "+esc(r.banquet)
      +"</td><td>"+bqMenuText(r)+"</td><td>"
      +(r.preAmount?money(r.preAmount):"—")+"</td><td>"
      +(bqMenuOf(r)?"已定菜单":"待定菜单")
      +" <button class=\"mini\" data-act=\"banquet-order\" data-id=\""+r.id+"\">点菜/改菜单</button>"
      +bqCallAllBtn(r)+"</td></tr>"}).join("")
    :'<tr><td colspan="4" class="muted">暂无待到店宴会</td></tr>')
  +"</table>"
  +'</div>';
 var byDate={};
 pending.forEach(function(r){(byDate[r.date]=byDate[r.date]||[]).push(r)});
 h+='<div class="card res-sec" id="resBanquetSched"><h3>宴会排期（未来待到店）</h3>'
  +(Object.keys(byDate).sort().length?Object.keys(byDate).sort().map(function(d){
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+esc(d)+"</b><span>"+byDate[d].length+" 场 · "
      +byDate[d].map(function(r){return esc(r.time+" "+r.name+" "+r.banquet
        +" "+r.table+" "+r.people+"人")}).join("；")+"</span></div>"}).join("")
    :'<p class="muted">未来暂无宴会排期</p>')+"</div>";
 var tasks=resScope(S.reserveTasks||[],"owner").filter(function(t){return !t.done});
 h+='<div class="card res-sec" id="resBanquetFollow"><h3>宴会跟进（待办 '
  +tasks.length+' 条）</h3>'
  +(tasks.length?tasks.slice(0,30).map(function(t){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +esc(t.due)+" · "+esc(t.title)+"（"+esc(t.owner)+"）</div>"}).join("")
    :'<p class="muted">暂无跟进待办</p>')
  +'<div class="grid2" style="margin-top:16px">'
  +'<label class="f"><span>跟进事项</span><input id="bqf-title" placeholder="如 确认婚宴菜单和桌数"></label>'
  +'<label class="f"><span>跟进人</span><input id="bqf-owner" placeholder="小王"></label>'
  +'<label class="f"><span>到期日期</span><input id="bqf-due" type="date" value="'+localToday()+'"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="banquet-follow-add">新建跟进</button></div>'+resDeepParts().banq+'</div>';
 return h}

/* 前台迎宾页：迎宾站门口一屏看全，复用预订单/等位/桌台真数据与到店开台逻辑 */
window._fdQ=window._fdQ||"";
window.fdSearch=function(v){window._fdQ=String(v||"");render();
 var q=document.getElementById("fd-q");if(q){q.focus();
  try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}};


/* 客必得对齐：核餐/客到/客户标签历史 */
function tableByName(n){return S.tables.filter(function(x){return x.name===n})[0]}
function resTablesOf(r){return r&&r.tables&&r.tables.length?r.tables:(r&&r.table?[r.table]:[])}
function resCompleteForTable(t,amt){try{
 var rr=t&&t.resId?S.reservations.filter(function(x){return x.id===t.resId})[0]:null;
 if(!rr&&t)rr=S.reservations.filter(function(x){return x.table===t.name&&x.date===localToday()
  &&(x.status==="已核销"||x.status==="已到店")})[0];
 if(rr&&rr.status!=="已完成"){rr.status="已完成";rr.completedAt=nowT();
  if(amt!=null)rr.actualAmount=Math.round(amt*100)/100;
  log("预订完成回写",rr.name+" "+rr.table+" 结账清台，已完成")}
 if(t)t.resId="";
}catch(e){}}
function resCustOf(r){return custByPhoneOrName(r.phone,r.name)}
function custTagLabel(c,r){
 if(!c)return "新客";
 var act=c.lastVisit?"活跃":"新客";
 return "["+act+"-"+(c.level==="高价值"?"可发展-超级VIP":c.level==="重要"?"高价值-超级VIP":c.level||"普通")+"]"}
function custHistText(c,r){
 if(!c)return "暂无历史消费";
 var hist=S.reservations.filter(function(x){return x.id!==(r&&r.id)
   &&((r&&r.phone&&x.phone===r.phone)||x.name===c.name)});
 var d60=hist.filter(function(x){return x.date>=resDateOffset(-60)});
 var cancel=d60.filter(function(x){return x.status==="已取消"||x.status==="爽约"}).length;
 var last=hist.slice().sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1})[0];
 var avg=c.visitCount?Math.round((c.totalSpent||0)/c.visitCount):0;
 return (last?("最近一单 "+last.date+" "+last.time+" "+last.people+"人("+last.table+") "+money(last.estAmount||0)+" "+(last.sales||"")+"接单"):"暂无历史订单")
  +"；最近60天 订"+d60.length+"/撤"+cancel+" 人均"+money(avg)+" 桌均"+money(avg)
  +"；累计到店"+(c.visitCount||0)+"次 消费"+money(c.totalSpent||0)}
function resCheckBadge(r){
 if(r.status!=="待到店")return "";
 if(r.checkStatus==="已确认")return '<span class="badge b-ok">核餐：已确认</span>';
 var diff=0;try{var pp=String(r.time).split(":");diff=(+pp[0])*60+(+pp[1])
  -((+nowT().slice(0,2))*60+(+nowT().slice(3,5)))}catch(e){}
 return '<span class="badge b-risk">未核餐</span>'
  +(r.date===localToday()&&diff<=120&&diff>=-30
    ?' <span class="badge b-busy">待核餐·餐前确认</span>':"")}
function resStar(r){var c=resCustOf(r);
 return c&&(c.level==="高价值"||c.level==="重要")?' <span style="color:#c62828;font-size:18px">☆</span>':""}
window.rvPhoneLookup=function(v){
 var box=document.getElementById("rv-cust-hint");if(!box)return;
 var q=String(v||"").trim();
 if(q.length<4){box.innerHTML="";return}
 var ms=S.custFiles.filter(function(c){return (c.phone||"").indexOf(q)>=0
   ||(c.name||"").indexOf(q)>=0}).slice(0,5);
 if(!ms.length){box.innerHTML='<span class="muted">系统内没查到这个客人，新客直接填姓名就行</span>';return}
 box.innerHTML=ms.map(function(c){
  return '<div style="padding:8px 10px;border:1px solid #c9a86a;border-radius:10px;margin-top:6px;background:#fff8e6">'
   +'<b>'+esc(c.name)+'</b> '+esc(c.gender||"")+' <span style="color:#c62828">'+esc(custTagLabel(c))+'</span>'
   +' 维护人 '+esc(c.owner||"")+'<br><span class="muted">'+esc(custHistText(c,null))+'</span>'
   +' <button type="button" class="mini" onclick="rvPickCust(\''+escJs(c.id)+'\')">带入这位客人</button></div>'}).join("")};
window.rvPickCust=function(id){
 var c=S.custFiles.filter(function(x){return x.id===id})[0];if(!c)return;
 function set(i,v){var e=document.getElementById(i);if(e&&v!=null)e.value=v}
 set("rv-name",c.name);set("rv-phone",c.phone);set("rv-gender",c.gender||"");
 set("rv-unit",c.company||"");set("rv-dept",c.dept||"");set("rv-title",c.title||"");
 set("rv-custlevel",c.level||"普通");set("rv-sign",c.company||"");
 if(c.owner)set("rv-sales",c.owner);
 var box=document.getElementById("rv-cust-hint");
 if(box)box.innerHTML='<b>'+esc(c.name)+'</b> <span style="color:#c62828">'+esc(custTagLabel(c))
  +'</span> 已带入<br><span class="muted">'+esc(custHistText(c,null))+'</span>'};
/* 桌位看板：按区域分组，颜色沿用桌台规则 空闲米/占用红/预结浅粉/预订蓝/已结账绿 */
function fdBoardHtml(pend){
 var byTable={};pend.forEach(function(r){resTablesOf(r).forEach(function(tn){if(tn&&!byTable[tn])byTable[tn]=r})});
 var areas=S.areas.slice();
 S.tables.forEach(function(t){if(areas.indexOf(t.area)<0)areas.push(t.area)});
 var bg={free:"#ffffff",busy:"#ef4444",prebill:"#fbcfe8",
  reserved:"#f8c9d4",arrived:"#d9c7f5",paid:"#22c55e",sel:"#10b981"};
 var lb={free:"空闲",busy:"占用",prebill:"预结",reserved:"已预订未客到",arrived:"客已到",paid:"已结账"};
 var cnt={free:0,busy:0,prebill:0,reserved:0,paid:0};
 cnt.arrived=0;S.tables.forEach(function(t){var _st=tableNeonState(t,byTable[t.name]);if(_st==="reserved"&&byTable[t.name]&&byTable[t.name].guestArrived)_st="arrived";cnt[_st]=(cnt[_st]||0)+1});
 var _fdArea=window._fdArea||"全部",_fdFree=!!window._fdFreeOnly;
 var _wd=["周日","周一","周二","周三","周四","周五","周六"][new Date().getDay()];
 var h='<h3 style="margin-top:18px">占座看板</h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px">'
  +'<span class="badge b-res" style="font-size:16px;padding:8px 14px">'+esc(localToday())+' '+_wd+' '
  +esc(typeof marketNameAt==="function"?marketNameAt(nowT()):"")+' '+esc(nowT())+'</span>'
  +'<button class="btn'+(_fdFree?' pri':'')+'" data-act="fd-freeonly">只看空台'+(_fdFree?' ✓':'')+'</button>'
  +'<span class="muted">粉红=已预订未客到 · 紫色=客已到 · 绿色=选中</span></div>'
  +'<div class="tabs" style="margin-bottom:8px">'
  +["全部"].concat(areas).map(function(a){
    return '<button class="'+(_fdArea===a?"on":"")+'" data-act="fd-area" data-v="'+esc(a)+'">'+esc(a)+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="flex-wrap:wrap;gap:14px;font-size:15px;margin-bottom:8px">'
  +["free","reserved","arrived","busy","prebill","paid"].map(function(k){
    return '<span><i style="display:inline-block;width:16px;height:16px;'
     +'border-radius:4px;vertical-align:-2px;background:'+bg[k]
     +';box-shadow:inset 0 0 0 1px #cdbb92"></i> '+lb[k]+' '+cnt[k]+' 桌</span>'}).join("")
  +'</div>';
 areas.forEach(function(area){
  if(_fdArea!=="全部"&&area!==_fdArea)return;
  var list=S.tables.filter(function(t){return t.area===area
    &&(!_fdFree||tableNeonState(t,byTable[t.name])==="free")});
  if(!list.length)return;
  h+='<div style="font-weight:800;font-size:17px;margin:12px 0 8px">'+esc(area)+'</div>'
   +'<div style="display:grid;gap:10px;'+tblArrangeStyle(reserveTableCfg().layout,150)+'">'
   +list.map(function(t){
     var r=byTable[t.name],st=tableNeonState(t,r);
     if(st==="reserved"&&r&&r.guestArrived)st="arrived";
     var sel=window._fdSelTable===t.name;
     var dark=(st==="busy"||sel);
     var cap=t.seats?(Math.max(2,t.seats-2)+"~"+t.seats+"人"):"";
     var sub=(st==="reserved"||st==="arrived")&&r?esc(r.name)+"("+r.people+"人)<br>"
       +esc(r.sales||"")+"订 · "+esc(r.time)+(r.preOrder?" · 已预点菜":"")
       +"<br>"+(r.checkStatus==="已确认"?"核餐已确认":"未核餐")
      :st==="busy"||st==="prebill"?(t.people?t.people+"人 · ":"")
       +money(orderTotal(t.order||[]))
      :st==="paid"?"待清台":cap;
     return '<button data-act="fd-table" data-name="'+esc(t.name)+'" '
      +'style="position:relative;text-align:center;border:1.5px solid #c9a86a;border-radius:8px;'
      +'padding:12px 14px;min-height:104px;cursor:pointer;background:'+(sel?bg.sel:bg[st])
      +';color:'+(dark?"#fff":"#191b20")+'" aria-label="'+esc(t.name)+" "+lb[st]+'">'
      +((st==="reserved"||st==="arrived")
        ?'<span style="position:absolute;top:6px;right:6px;background:'+(st==="arrived"?"#7c3aed":"#c62828")
         +';color:#fff;border-radius:4px;padding:1px 6px;font-size:13px;font-weight:800">'
         +(st==="arrived"?"到":"订")+'</span>':"")
      +'<b style="font-size:22px">'+esc(t.name)+'</b>'+(r?resStar(r):"")
      +(st==="arrived"?' <span style="color:#7c3aed;font-weight:900">✓</span>':"")
      +'<div style="font-size:15px;margin-top:6px;line-height:1.45">'+sub+'</div>'
      +'</button>'}).join("")
   +'</div>'});
 if(window._fdSelTable)h+='<div class="row" style="gap:10px;margin-top:12px;flex-wrap:wrap">'
  +'<span><b>已选 '+esc(window._fdSelTable)+'</b></span>'
  +'<button class="btn pri big" data-act="fd-book-sel">占座预订</button>'
  +'<button class="btn big" data-act="fd-walkin">散客开台</button>'
  +'<button class="btn big" data-act="fd-sel-cancel">取消</button></div>';
 return h}
function frontDeskHtml(){
 var todayS=localToday(),nowHM=nowT();
 var all=resScope(S.reservations,"sales").filter(function(r){return r.date===todayS});
 var pend=all.filter(function(r){return r.status==="待到店"})
  .sort(function(a,b){return a.time<b.time?-1:a.time>b.time?1:0});
 var arrived=all.filter(function(r){return r.status==="已到店"||r.status==="已核销"||r.status==="已完成"});
 var waitN=waitCount();
 var freeN=S.tables.filter(function(t){return t.status!=="busy"&&!t.link}).length;
 var q=String(window._fdQ||"").trim();
 var list=pend.filter(function(r){return !q||(r.name||"").indexOf(q)>=0
  ||(r.phone||"").indexOf(q)>=0});
 function mins(t){var p=String(t||"").split(":");
  return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0)}
 var nowM=mins(nowHM);
 var h='<div class="card" id="fdToday"><h3 style="font-size:22px">前台迎宾'
  +' <span class="muted" style="font-size:14px">'+esc(todayS)+' '+esc(nowHM)+'</span></h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center;'
  +'padding:10px 14px;border:1.5px solid #c9a86a;border-radius:14px;'
  +'background:rgba(255,255,255,.55);font-size:17px">'
  +'<span>今日待到店 <b style="font-size:22px">'+pend.length+' 单</b></span>'
  +'<span>已到店 <b style="font-size:22px">'+arrived.length+' 单</b></span>'
  +'<span>等位中 <b style="font-size:22px">'+waitN+' 组</b></span>'
  +'<span>空闲桌 <b style="font-size:22px">'+freeN+' 桌</b></span>'
  +'<span>今日任务 <b style="font-size:22px">'
  +S.reserveTasks.filter(function(t){return !t.done&&t.due<=todayS}).length+'</b></span>'
  +'<span>已确认核餐 <b style="font-size:22px">'
  +all.filter(function(r){return r.checkStatus==="已确认"}).length+' 单</b></span>'
  +'<span>未核餐 <b style="font-size:22px;color:#c62828">'
  +pend.filter(function(r){return r.checkStatus!=="已确认"}).length+' 单</b></span>'
  +'<span class="grow" style="flex:1 1 0;min-width:0"></span>'
  +'<button class="btn pri big" data-act="fd-new">＋ 新增预定</button>'
  +'<button class="btn big" data-act="wait-open">等位取号</button></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px;font-size:15px">'
  +[0,1,2].map(function(d){var ds=resDateOffset(d);
     var rs=resScope(S.reservations,"sales").filter(function(r){return r.date===ds&&r.status!=="已取消"});
     var wd=["周日","周一","周二","周三","周四","周五","周六"][new Date(ds+"T12:00:00").getDay()];
     return '<span style="border:1px solid #c9a86a;border-radius:10px;padding:6px 12px">'
      +(d===0?"今":d===1?"明":"后")+" "+ds.slice(5)+" "+wd+" 预订 "
      +rs.length+"单/"+rs.filter(function(r){return r.table}).length+"桌/"
      +rs.reduce(function(n,r){return n+(r.people||0)},0)+"人 · 宴会 "
      +rs.filter(function(r){return r.banquet&&r.banquet!=="散客"}).length+"单</span>"}).join("")
  +["午市","晚市"].map(function(mn){
     var rs=all.filter(function(r){return (typeof marketNameAt==="function"?marketNameAt(r.time):"")===mn
       ||(mn==="午市"&&r.time<"15:00")||(mn==="晚市"&&r.time>="15:00")});
     return '<span style="border:1px solid #c9a86a;border-radius:10px;padding:6px 12px">'+mn+" 预订 "
      +rs.length+"单/"+rs.reduce(function(n,r){return n+(r.people||0)},0)+"人</span>"}).join("")
  +'</div>'
  +fdBoardHtml(pend)
  +'<div class="row" style="margin-top:14px;gap:10px;align-items:center">'
  +'<input id="fd-q" placeholder="搜姓名 / 电话找客人" value="'+esc(q)+'" '
  +'oninput="fdSearch(this.value)" aria-label="搜姓名电话" '
  +'style="flex:1 1 220px;min-width:0;font-size:18px;padding:12px 14px">'
  +(q?'<button class="btn" data-act="fd-clear">清空</button>':"")
  +'</div>'
  +'<h3 style="margin-top:18px">今日预订（'+list.length+' 单）</h3>';
 if(!list.length)h+='<p class="muted">'+(q?"没找到这个客人":"今日暂无待到店预订")+'</p>';
 else h+='<div style="overflow-x:auto"><table><tr><th>时间</th><th>客人</th>'
  +'<th>人数</th><th>桌台</th><th>市别</th><th>订金</th><th>预点菜</th>'
  +'<th>状态</th><th>操作</th></tr>'
  +list.map(function(r){
    var diff=mins(r.time)-nowM;
    var mark=diff<0?'<span class="badge b-busy">已过时 '+(-diff)+' 分钟</span>'
     :diff<=30?'<span class="badge b-res">快到了 · '+diff+' 分钟</span>':"";
    return '<tr'+(diff<0?' style="background:rgba(198,40,40,.08)"':"")+'>'
     +'<td><b style="font-size:20px">'+esc(r.time)+'</b>'+(mark?"<br>"+mark:"")+'</td>'
     +'<td><b style="font-size:18px">'+esc(r.name)+'</b><br><span class="muted">'
     +esc(r.phone?maskPhone(r.phone):"未留电话")+(r.note?" · "+esc(r.note):"")+'</span></td>'
     +'<td>'+r.people+'人</td>'
     +'<td>'+(r.table?esc(r.table):'<b style="color:#c62828">未指定桌台</b>')+'</td>'
     +'<td>'+esc(typeof marketNameAt==="function"?marketNameAt(r.time):"")+'</td>'
     +'<td>'+(r.deposit?money(r.deposit)+" "+esc(r.depositStatus):"未收")+'</td>'
     +'<td>'+(r.preOrder?'<span class="badge b-ok">已预点菜</span><br>'
       +esc(r.preOrder):"—")+'</td>'
     +'<td><span class="badge b-res">'+esc(r.guestArrived?"客已到":r.status)+'</span><br>'
     +resCheckBadge(r)+'</td>'
     +'<td>'+(r.checkStatus!=="已确认"
        ?'<button class="btn big" data-act="res-check" data-id="'+r.id+'">核餐</button> ':"")
     +(!r.guestArrived
        ?'<button class="btn big" data-act="res-guest-arrive" data-id="'+r.id+'">客到</button> ':"")
     +'<button class="btn big" data-act="res-detail" data-id="'+r.id+'">详情</button> '
     +'<button class="btn pri big" data-act="reserve-arrive" data-id="'
     +r.id+'">到店开台</button></td></tr>'}).join("")
  +'</table></div>';
 if(arrived.length)h+='<h3 style="margin-top:18px">已到店（'+arrived.length+' 单）</h3>'
  +arrived.map(function(r){return '<div class="row" style="padding:7px 0;'
   +'border-bottom:1px solid var(--line)"><b>'+esc(r.time)+' '+esc(r.name)
   +'</b><span>'+esc(r.table||"")+' · '+r.people+'人</span>'
   +'<span class="badge b-free">已到店</span></div>'}).join("");
 h+='<h3 style="margin-top:20px">等位（'+waitN+' 组）</h3>'
  +waitNowHtml()
  +'<div id="fdWaitList">'+waitListHtml()+'</div>'
  +'</div>';
 return h}
function vReserve(){
ensureReserveCfg();
if(preOrderCtx)return vPreOrder();
var rp=S.reservePay,cfg=S.reserveCfg,todayS=localToday();
var todayRes=resScope(S.reservations,"sales").filter(function(r){return r.date===todayS});
var pendingToday=todayRes.filter(function(r){return r.status==="待到店"});
var pendingAll=resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"});
var arrivedAll=resScope(S.reservations,"sales").filter(function(r){return r.status==="已到店"});
var noshowAll=resScope(S.reservations,"sales").filter(function(r){return r.status==="爽约"});
var depositHeld=pendingAll.reduce(function(s,r){return s+(r.depositStatus==="已收"?r.deposit:0)},0);
var depositDue=pendingAll.filter(function(r){return r.depositStatus==="未收"&&r.deposit>0});
var preCount=pendingAll.filter(function(r){return r.preOrder}).length;
var signDue=resScope(S.reservations,"sales").filter(function(r){return r.signUnit&&r.signStatus==="待结"});
var riskCusts=resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]!=="正常"});
var idleTonight=idleSlots(todayS)[1];
var overdue=resScope(S.reserveTasks,"owner").filter(function(t){return !t.done&&t.due<todayS});
var h='<div class="hero res-hero hero-row"><div class="h-store">预订管理'
 +(reserveAccess()&&rp.enabled&&!rp.unlocked?' <span style="font-size:14px">试用剩 '+reserveTrialLeft()+' 天</span>':"")
 +'</div>'
 +'<div class="hero-stats">'
 +'<div><div class="v gold">'+pendingToday.length+' 单</div><div class="l">今日待到店</div></div>'
 +'<div><div class="v">'+pendingAll.length+' 单</div><div class="l">全部待到店</div></div>'
 +'<div><div class="v">'+money(depositHeld)+'</div><div class="l">押金已收待抵扣</div></div>'
 +'<div><div class="v">'+preCount+' 单</div><div class="l">已预点菜</div></div>'
 +'<div><div class="v">'+idleTonight.idleRooms.length+' 间</div><div class="l">今晚闲置包间</div></div>'
 +'<div><div class="v">'+riskCusts.length+' 位</div><div class="l">风控关注客户</div></div>'
 +'</div></div>'
+'<div class="res-sec" id="resCal">'+reserveCalendar()+"</div>"
+'<div class="res-sec" id="resMap">'+reserveTableMap()+"</div>";/* 前台迎宾=原桌台情况版式，迎宾功能补进本页 */

var _rmo=resMenuOrder();
var tabs=_rmo.map(function(id){return RES_MENU_DEF.filter(function(t){return t[0]===id})[0]})
 .filter(function(t){return t&&!menuIsHidden("reserve",t[0])});
var RES_GROUPS=[["日常预订",["resMap","resCal","resNew","resList","resIdle","resConflict"]],
 ["客户管理",["resRemind","resCust","resRisk"]],
 ["押金签单",["resMoney"]],
 ["销售管理",["resSalesMgr","resSales"]],
 ["任务中心",["resTask"]],
 ["宴会管理",["resBanquetBook","resBanquetMenu","resBanquetSched","resBanquetFollow"]],
 ["通知触达",["resInvite","resCall","resSms"]],
 ["预订报表",["resReport"]],
 ["设置",["resTableCfg","resCfg"]]];
h+='<div class="tabs res-menu-tabs" data-menu-pool="reserve">'
 +RES_GROUPS.map(function(gr){
   var g=gr[0];
   var subs=gr[1].map(function(id){
     return RES_MENU_DEF.filter(function(x){return x[0]===id})[0]})
    .filter(function(x){return x&&!menuIsHidden("reserve",x[0])});
   if(!subs.length)return "";
   var open=(window._resGroupOpen===undefined?"日常预订":window._resGroupOpen)===g;
   return '<button data-act="res-group" data-v="'+g+'" class="'
    +(open?"on":"")+'"'+railAttrs(g)+">"+railLabel(g)+"</button>"
    +(subs.length>1?subs.map(function(x){
      return '<button data-act="res-jump" data-v="'+x[0]
       +'" data-menu-id="'+x[0]+'"'+railAttrs(x[1])+">"
       +railLabel(x[1])+"</button>"}).join(""):"")}).join("")
 +menuRestorePlusHtml("reserve")+"</div>";
if(!reserveAccess()){
 return h+'<div class="card" style="padding:12px 16px"><h3 style="margin:0 0 8px;font-size:16px">收费模块'
 +' · '+esc(window._resGroupOpen||"日常预订")+'</h3>'
 +'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">'
 +'<span class="muted">'+rp.price+"/"+esc(rp.period)
 +(rp.trialStart?" · 试用已结束":"")+'</span><span class="grow"></span>'
 +(rp.trialStart?"":'<button class="btn" data-act="reserve-trial">免费试用 '+rp.trialDays+' 天</button>')
 +'<button class="btn pri" data-act="reserve-pay">付费解锁 '+rp.price+"/"+esc(rp.period)+"</button>"
 +"</div></div>"}
/* 总览 */
var weekRes=resScope(S.reservations,"sales").filter(function(r){
 return r.date>=todayS&&r.date<=resDateOffset(7)&&r.status==="待到店"});
var srcMap={},banMap={};
resScope(S.reservations,"sales").forEach(function(r){
 if(r.status==="已取消")return;
 srcMap[r.source]=(srcMap[r.source]||0)+1;
 banMap[r.banquet]=(banMap[r.banquet]||0)+1});
function distBars(map){
 var keys=Object.keys(map).sort(function(a,b){return map[b]-map[a]});
 var max=keys.length?map[keys[0]]:1;
 return keys.map(function(k){
  return '<div class="bar-row"><span class="bl">'+esc(k)+'</span>'
   +'<span class="bar" style="width:'+Math.max(4,Math.round(map[k]/max*180))+'px"></span>'
   +"<b>"+map[k]+" 单</b></div>"}).join("")||'<p class="muted">暂无数据</p>'}
h+=salesMgrHtml();
h+=banquetHtml();h+=conflictHtml();

/* 预订列表 */
var listBase=resAllDates?resScope(S.reservations,"sales").slice()
 :resScope(S.reservations,"sales").filter(function(r){return r.date===resDate});
if(resStatusF!=="全部")listBase=listBase.filter(function(r){return r.status===resStatusF});
listBase.sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1});
var _rgb=window._resGroupBy||"全部";
h+='<div class="card res-sec" id="resList"><h3>预订单 · '
 +(resAllDates?"全部日期":esc(resDate)+" "+esc(typeof marketNameAt==="function"?marketNameAt(nowT()):""))
 +" · "+listBase.filter(function(r){return r.table}).length+"桌/"
 +listBase.reduce(function(n,r){return n+(r.people||0)},0)+"人（"+listBase.length+" 单）</h3>"
 +'<div class="tabs">'
 +["全部","接单人","桌位","来源","电话","姓氏"].map(function(g){
   return '<button class="'+(_rgb===g?"on":"")+'" data-act="res-groupby" data-v="'+g+'">'+g+"</button>"}).join("")
 +'</div><div class="tabs">'
 +["全部","待到店","已到店","已取消","爽约"].map(function(st){
   return '<button class="'+(resStatusF===st?"on":"")+'" data-act="res-status" data-v="'+st+'">'+st+"</button>"}).join("")
 +'<button class="'+(resAllDates?"on":"")+'" data-act="res-alldates">'
 +(resAllDates?"只看所选日期":"看全部日期")+"</button>"
 +'<button data-act="reserve-export">导出预订客情报表</button>'+bulkBtn("reserve")+'</div>'
 +(listBase.length?'<table><tr><th>客人</th><th>日期时间</th><th>桌台人数</th><th>宴会/来源</th>'
  +'<th>订台销售</th><th>押金</th><th>预点菜</th><th>预估/签单</th><th>状态</th><th>操作</th></tr>'
  +(function(){var _key=function(r){return _rgb==="接单人"?(r.sales||"未分配")
     :_rgb==="桌位"?(r.table||"未指定桌台"):_rgb==="来源"?(r.source||"电话")
     :_rgb==="电话"?(r.phone||"未留电话"):_rgb==="姓氏"?(r.name||"").slice(0,1):""};
   if(_rgb!=="全部")listBase=listBase.slice().sort(function(a,b){
     return _key(a)<_key(b)?-1:_key(a)>_key(b)?1:(a.date+a.time)<(b.date+b.time)?-1:1});
   var _last=null;
   return listBase.map(function(r){
   var _gh="";if(_rgb!=="全部"&&_key(r)!==_last){_last=_key(r);
     var _gn=listBase.filter(function(x){return _key(x)===_last}).length;
     _gh='<tr><td colspan="10" style="background:#f3e5c3;font-weight:800">'
      +esc(_rgb)+"："+esc(_last)+"（"+_gn+" 单）</td></tr>"}
   return _gh+"<tr><td><b>"+esc(r.name)+"</b> "+esc(r.gender||"")+resStar(r)+resRiskBadge(r)
    +"<br><span style=\"color:#c62828\">"+esc(custTagLabel(resCustOf(r),r))+"</span>"+"<br><span class=\"muted\">"
    +esc(r.phone||"未留电话")+(r.note?" · "+esc(r.note):"")+"</span></td>"
    +"<td>"+esc(r.date)+"<br>"+esc(r.time)+"</td>"
    +"<td>"+(r.table?esc(r.table):'<b style="color:#c62828">未指定桌台</b>')+"<br>"+r.people+"人</td>"
    +"<td>"+esc(r.banquet)+"<br><span class=\"muted\">"+esc(r.source)+"</span></td>"
    +"<td>"+esc(r.sales)+"</td>"
    +"<td>"+(r.deposit?money(r.deposit):"未收")
    +'<br><span class="badge '+(r.depositStatus==="已收"?"b-ok":r.depositStatus==="抵扣"?"b-res":"b-risk")
    +'">'+esc(r.depositStatus)+"</span></td>"
    +"<td>"+(r.preOrder?esc(r.preOrder)+"<br>":"")+"<b>订单金额 "+money(r.preAmount||r.estAmount||0)+"</b></td>"
    +"<td>"+money(r.estAmount)
    +(r.signUnit?"<br><span class=\"muted\">签单 "+esc(r.signUnit)+" · "+esc(r.signStatus)+"</span>":"")
    +"</td>"
    +'<td><span class="badge '+(r.status==="待到店"?"b-res":r.status==="已到店"?"b-free"
      :r.status==="爽约"?"b-black":"b-risk")+'">'+esc(r.guestArrived&&r.status==="待到店"?"客已到":r.status)+"</span><br>"
    +resCheckBadge(r)+"</td>"
    +"<td>"
    +(r.status==="待到店"
      ?(r.checkStatus!=="已确认"?'<button class="mini" data-act="res-check" data-id="'+r.id+'">核餐</button>':"")
       +(!r.guestArrived?'<button class="mini" data-act="res-guest-arrive" data-id="'+r.id+'">客到</button>':"")
       +'<button class="mini" data-act="res-detail" data-id="'+r.id+'">订单详情</button>'
       +'<button class="mini" data-act="reserve-arrive" data-id="'+r.id+'">到店核销</button>'
       +'<button class="mini" data-act="reserve-preorder" data-id="'+r.id+'">预点菜</button>'
       +(r.depositStatus!=="已收"
         ?'<button class="mini" data-act="reserve-deposit" data-id="'+r.id+'">收押金</button>':"")
       +'<button class="mini" data-act="reserve-invite" data-id="'+r.id+'">邀请函</button>'
       +'<button class="mini" data-act="reserve-sms" data-id="'+r.id+'">发短信（未接通·入队列）</button>'
       +'<button class="mini red" data-act="reserve-noshow" data-id="'+r.id+'">爽约</button>'
       +'<button class="mini red" data-act="reserve-cancel" data-id="'+r.id+'">未到店撤销</button>'
      :r.status==="已取消"||r.status==="爽约"
       ?'<button class="mini red" data-act="reserve-del" data-id="'+r.id+'">删除</button>':"")
    +"</td></tr>"}).join("")})()+"</table>"
  :'<div class="muted">暂无预订</div>')+resDeepParts().wait
 +"</div>";
h+=reserveReportHtml();
/* 新增预订 */
var banquets=["散客","生日宴","婚宴","订婚宴","商务宴请","满月酒","寿宴","公司聚餐","谢师宴","乔迁宴"];
var sources=["电话","微信","小程序","美团","抖音","大众点评","销售邀约","到店","老客转介绍"];
var rvF=rvDraftForm||{};
h+='<div class="card res-sec" id="resNew"><h3>新增预订</h3>'
 +(rvF.fromCall?'<div class="row" style="margin-bottom:12px"><span class="badge b-res">📞 来电接预订</span>'
   +'<b>'+esc(maskPhone(rvF.phone||""))+'</b>'+(rvF.name?'<span>'+esc(rvF.name)+"</span>":"")
   +'<span class="muted">填时间人数桌台，可先预点菜，再点添加预订</span>'
   +'<button class="mini" data-act="call-book-cancel">取消来电标记</button></div>':"")
 +'<div class="grid2">'
 +'<label class="f"><span>客人姓名</span><input id="rv-name" value="'+esc(rvF.name||"")+'" placeholder=""></label>'
 +'<label class="f"><span>联系电话（输电话查老客）</span><input id="rv-phone" value="'+esc(rvF.phone||"")+'" placeholder="手机号" oninput="rvPhoneLookup(this.value)"></label>'
 +'<label class="f"><span>称呼</span><select id="rv-gender">'
 +["","先生","女士"].map(function(g){return '<option value="'+g+'"'+selA(g,rvF.gender)+">"+(g||"请选择")+"</option>"}).join("")+"</select></label>"
 +'<div id="rv-cust-hint" style="grid-column:1/-1"></div>'
 +'<label class="f"><span>预订日期</span><input id="rv-date" type="date" value="'+esc(rvF.date||resDate)+'"></label>'
 +'<label class="f"><span>到店时间</span><input id="rv-time" type="time" value="'+esc(rvF.time||"18:30")+'"></label>'
 +'<label class="f"><span>人数</span><input id="rv-people" type="number" value="'+esc(rvF.people||"4")+'" min="1"></label>'
 +'<label class="f"><span>摆台桌数</span><input id="rv-tablecount" type="number" min="1" value="'+esc(rvF.tableCount||"1")+'"></label>'
 +'<label class="f"><span>桌台</span><select id="rv-table">'
 +S.tables.map(function(t){return "<option"+selA(t.name,rvF.table)+">"+esc(t.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>客户分类</span><select id="rv-custlevel">'
 +["普通","重要","高价值"].map(function(g){return "<option"+selA(g,rvF.custLevel)+">"+g+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>餐单类型</span><select id="rv-menutype">'
 +["普通用餐","宴会套餐","商务套餐","生日套餐","婚宴套餐","自助餐"].map(function(g){return "<option"+selA(g,rvF.menuType)+">"+g+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>客户单位</span><input id="rv-unit" value="'+esc(rvF.unit||"")+'" placeholder="请输入/选择"></label>'
 +'<label class="f"><span>部门</span><input id="rv-dept" value="'+esc(rvF.dept||"")+'" placeholder="请输入"></label>'
 +'<label class="f"><span>职务</span><input id="rv-title" value="'+esc(rvF.title||"")+'" placeholder="请输入"></label>'
 +'<label class="f"><span>宴会类型</span><select id="rv-banquet">'
 +banquets.map(function(b){return "<option"+selA(b,rvF.banquet)+">"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>来源渠道</span><select id="rv-source">'
 +sources.map(function(b){return "<option"+selA(b,rvF.source)+">"+b+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>订台销售 / 销售经理</span><select id="rv-sales">'
  +(function(){var _smMe=salesMgrLockedMe();
    var sms=_smMe?[_smMe]:salesManagers();
    var cur=_smMe||rvF.sales||sms[0]||"小王";
    if(sms.indexOf(cur)<0)sms=[cur].concat(sms);
    return sms.map(function(n){
     return '<option'+(n===cur?" selected":"")+">"+esc(n)+"</option>"}).join("")})()
  +'</select></label>'
 +'<label class="f"><span>押金（元）</span><input id="rv-deposit" type="number" value="'+esc(rvF.deposit||"0")+'" min="0"></label>'
 +'<label class="f"><span>押金状态</span><select id="rv-deposit-status">'
 +"<option"+selA("未收",rvF.depositStatus)+">未收</option><option"+selA("已收",rvF.depositStatus)+">已收</option></select></label>"
 +'<label class="f"><span>押金方式</span><select id="rv-deposit-method"><option>现金</option><option>微信</option><option>支付宝</option><option>刷卡</option></select></label>'
 +'<label class="f"><span>押金交易号</span><input id="rv-deposit-trade" placeholder="交易号"></label>'
 +'<label class="f"><span>预估消费（元）</span><input id="rv-est" type="number" value="'+esc(rvF.est||"")+'" placeholder=""></label>'
 +'<label class="f"><span>预点菜</span><input id="rv-preorder" readonly value="'+esc(preOrderText(rvDraftPre))+'" placeholder="点下面预点菜选菜"></label>'
 +'<label class="f"><span>预点菜金额（元）</span><input id="rv-preamount" type="number" readonly value="'+orderTotal(rvDraftPre)+'" min="0"></label>'
 +'<label class="f"><span>签单单位</span><input id="rv-sign" value="'+esc(rvF.sign||"")+'" placeholder=""></label>'
 +'<label class="f"><span>备注</span><input id="rv-note" value="'+esc(rvF.note||"")+'" placeholder="备注"></label>'
 +'</div><div class="row" style="margin-top:12px">'
 +'<button class="btn teal big" data-act="reserve-preorder-draft">预点菜（像开台一样选菜）</button>'
 +(rvDraftPre.length?'<span><b>已预点 '+rvDraftPre.reduce(function(n,i){return n+i.qty},0)+' 份 · '
   +money(orderTotal(rvDraftPre))+'</b> <span class="muted">'+esc(preOrderText(rvDraftPre))+'</span></span>'
   +'<button class="btn" data-act="pre-draft-clear">清空预点菜</button>':"")
 +'</div><div class="row" style="margin-top:12px;flex-wrap:wrap;gap:10px">'
 +'<button class="btn pri big" data-act="reserve-add">预订</button>'
 +'<button class="btn big" data-act="reserve-add-sms">预订并短信（短信未接通·入队列）</button>'
 +'<button class="btn big" data-act="reserve-form-cancel">取消</button>'
 +'<button class="btn" data-act="reserve-dupcheck">防撞单</button></div></div>';
/* 客情提醒 */
var reminds=[];
var nowD=new Date();
resScope(S.custFiles,"owner").forEach(function(c){
 if(c.anniversary){
  var parts=c.anniversary.split("-");
  var ann=new Date(nowD.getFullYear(),parseInt(parts[0],10)-1,parseInt(parts[1],10));
  var diff=Math.ceil((ann-nowD)/86400000);
  if(diff>=0&&diff<=7)reminds.push(""+c.name+" 纪念日/生日 "+c.anniversary+"（"+diff+"天后），归属 "+c.owner+"")}
 if(c.level==="高价值"&&c.lastVisit){
  var gap=Math.floor((nowD-new Date(c.lastVisit))/86400000);
  if(gap>=15)reminds.push("高价值客户 "+c.name+" 已 "+gap+" 天未到店（累计消费 "+money(c.totalSpent)+"），归属 "+c.owner+"")}});
pendingToday.forEach(function(r){
 reminds.push("今日预订 "+r.time+" "+r.name+" "+r.people+"人 "+r.table+"（"+r.banquet+"，销售 "+r.sales+"）"
  +(r.depositStatus==="未收"&&r.deposit>0?"，押金 "+money(r.deposit)+" 待收":"")
  +(r.preOrder?"，预点菜："+r.preOrder:""))});
pendingAll.filter(function(r){return r.date===resDateOffset(1)&&r.banquet!=="散客"}).forEach(function(r){
 reminds.push("明日宴会 "+r.time+" "+r.name+" "+r.banquet+" "+r.table+"")});
overdue.forEach(function(t){reminds.push("逾期任务："+t.title+"（"+t.owner+"，应于 "+t.due+" 完成）")});
if(idleTonight.idleRooms.length&&cfg.idlePush)
 reminds.push("闲钟："+idleTonight.idleRooms.map(function(t){return t.name}).join("、")
  +" 未订满");
signDue.forEach(function(r){
 reminds.push("签单待结："+r.signUnit+" "+r.name+" "+r.date+" 预估 "+money(r.estAmount)+"")});
h+='<div class="card res-sec" id="resRemind"><h3>客情提醒（'+reminds.length+' 条）</h3>'
 +(reminds.length?reminds.map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'+esc(x)+"</div>"}).join("")
  :'<p class="muted">暂无提醒</p>')+resDeepParts().cust+"</div>";
/* 客户档案 */
h+='<div class="card res-sec" id="resCust"><h3>客户档案（'+resScope(S.custFiles,"owner").length
 +' 位）</h3>'
 +'<table><tr><th>客户</th><th>电话/来源</th><th>等级标签</th><th>消费/到店</th><th>信用/风控</th>'
 +'<th>忌口偏好</th><th>纪念日</th><th>归属</th><th>最近到店/跟进</th><th>操作</th></tr>'
 +resScope(S.custFiles,"owner").slice().sort(function(a,b){return (b.totalSpent||0)-(a.totalSpent||0)}).map(function(c){
  var lab=custRiskLabel(c);
  return "<tr><td><b>"+esc(c.name)+"</b>"
   +(c.company?"<br><span class=\"muted\">"+esc(c.company)+(c.title?" · "+esc(c.title):"")+"</span>":"")
   +"</td><td>"+esc(maskPhone(c.phone))+"<br><span class=\"muted\">"+esc(c.source)+"</span></td>"
   +"<td>"+(c.level==="高价值"?'<span class="badge b-res">高价值</span>':esc(c.level))
   +"<br><span class=\"muted\">"+esc(c.tags||"—")+"</span></td>"
   +"<td>"+money(c.totalSpent)+"<br><span class=\"muted\">到店 "+c.visitCount+" 次</span></td>"
   +"<td>信用 "+c.credit+" 分<br><span class=\"badge "+lab[1]+"\">"+lab[0]+"</span>"
   +"<br><span class=\"muted\">爽约 "+c.noShow+" · 取消 "+c.cancelCount+"</span></td>"
   +"<td>"+esc(c.taboo||"—")+"<br><span class=\"muted\">"+esc(c.pref||"—")+"</span></td>"
   +"<td>"+esc(c.anniversary||"—")+"</td><td>"+esc(c.owner)+"</td>"
   +"<td>"+esc(c.lastVisit||"—")+(c.lastFollow?"<br><span class=\"muted\">跟进 "+esc(c.lastFollow)+"</span>":"")+"</td>"
   +'<td><button class="mini" data-act="cust-book" data-id="'+c.id+'">订座</button>'
   +'<button class="mini" data-act="cust-follow" data-id="'+c.id+'">跟进任务</button>'
   +'<button class="mini" data-act="cust-sms" data-id="'+c.id+'">发邀约短信</button>'
   +(lab[0]==="黑名单"
     ?'<button class="mini" data-act="cust-unblack" data-id="'+c.id+'">解除黑名单</button>'
     :'<button class="mini red" data-act="cust-black" data-id="'+c.id+'">拉黑</button>')
   +"</td></tr>"}).join("")+"</table>"
 +'<div class="grid2" style="margin-top:16px">'
 +'<label class="f"><span>客户姓名</span><input id="cf-name"></label>'
 +'<label class="f"><span>手机号</span><input id="cf-phone"></label>'
 +'<label class="f"><span>公司/单位</span><input id="cf-company" placeholder="签单单位"></label>'
 +'<label class="f"><span>职称</span><input id="cf-title" placeholder="职称"></label>'
 +'<label class="f"><span>等级</span><select id="cf-level"><option>普通</option><option>重要</option><option>高价值</option></select></label>'
 +'<label class="f"><span>标签</span><input id="cf-tags" placeholder="标签"></label>'
 +'<label class="f"><span>纪念日/生日</span><input id="cf-ann" placeholder="12-20"></label>'
 +'<label class="f"><span>忌口</span><input id="cf-taboo" placeholder="忌口"></label>'
 +'<label class="f"><span>偏好</span><input id="cf-pref" placeholder="备注"></label>'
 +'<label class="f"><span>归属员工</span><input id="cf-owner" placeholder="小王" value="'+esc(salesMgrLockedMe())+'"></label>'
 +'<label class="f"><span>来源</span><select id="cf-source">'
 +sources.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>信用分</span><input id="cf-credit" type="number" value="90" min="0" max="100"></label>'
 +'</div><div class="row"><button class="btn pri" data-act="cust-add">保存客户档案</button></div>'
 +'<h3 style="font-size:15px;margin-top:22px">客户资源回收</h3>'
 +''
 +'<div class="row"><label>离职员工 <input id="cf-leaver" placeholder="姓名"></label>'
 +'<label>回收到 <input id="cf-receiver" placeholder="职称"></label>'
 +'<button class="btn danger" data-act="cust-reclaim">回收客户资源</button></div>'
 +(resScope(S.reclaimLogs,"receiver").length?'<div style="margin-top:12px">'
   +resScope(S.reclaimLogs,"receiver").slice(0,5).map(function(x){
     return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">'
      +esc(x.time)+" · "+esc(x.leaver)+" → "+esc(x.receiver)+" · "+esc(x.detail)+"</div>"}).join("")
   +"</div>":"")
 +"</div>";
/* 销售业绩 */
var staff=salesStaffList().map(salesStats)
 .filter(function(x){return !salesMgrLockedMe()||x.name===salesMgrLockedMe()})
 .sort(function(a,b){return b.bookAmt-a.bookAmt});
var maxBook=Math.max.apply(null,staff.map(function(x){return x.bookAmt}).concat([1]));
h+='<div class="card res-sec" id="resSales"><h3>销售业绩 · 订台排行（提成率 '+cfg.commissionRate+'%）</h3>'
 +'<table><tr><th>销售</th><th>订台</th><th>待到店/已到店</th><th>订台额（预估）</th><th>到店营收</th>'
 +'<th>押金已收</th><th>爽约</th><th>名下客户</th><th>任务完成</th><th>月目标完成率</th><th>预估提成</th></tr>'
 +staff.map(function(x,i){
  return "<tr><td><b>"+(i===0?"👑 ":"")+esc(x.name)+"</b></td><td>"+x.total+" 单</td>"
   +"<td>"+x.pending+" / "+x.arrived+"</td>"
   +"<td>"+money(x.bookAmt)+'<div class="bar" style="width:'
   +Math.max(4,Math.round(x.bookAmt/maxBook*130))+'px;margin-top:6px"></div></td>'
   +"<td>"+money(x.arrivedAmt)+"</td><td>"+money(x.deposit)+"</td>"
   +"<td>"+x.noshow+" 单</td><td>"+x.custs+" 位</td>"
   +"<td>"+x.tasksDone+"/"+x.tasksAll+"</td>"
   +"<td>"+x.rate+"%<br><span class=\"muted\">目标 "+money(x.target)+"</span></td>"
   +"<td>"+money(x.commission)+"</td></tr>"}).join("")+"</table>"
 +'<div class="grid2" style="margin-top:16px">'
 +resScope(S.salesTargets,"name").map(function(x){
   return '<label class="f"><span>'+esc(x.name)+' 月订台目标（元）</span>'
    +'<input data-sales-target="'+esc(x.name)+'" type="number" value="'+x.target+'"></label>'}).join("")
 +'</div><div class="row"><button class="btn pri" data-act="sales-target-save">保存销售目标</button></div></div>';
/* 客户风控 */
h+='<div class="card res-sec" id="resRisk"><h3>客户风控</h3>'
 +'<div class="row" style="margin-bottom:14px"><button class="btn pri" data-act="risk-scan">一键风控扫描</button>'
 +'<span class="badge b-black">黑名单 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="黑名单"}).length+' 位</span>'
 +'<span class="badge b-risk">关注 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="关注"}).length+' 位</span>'
 +'<span class="badge b-ok">正常 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="正常"}).length+' 位</span></div>'
 +(riskCusts.length?'<table><tr><th>客户</th><th>电话</th><th>信用分</th><th>爽约/取消</th><th>风控等级</th><th>归属</th><th>处置</th></tr>'
   +riskCusts.map(function(c){var lab=custRiskLabel(c);
    return "<tr><td><b>"+esc(c.name)+"</b></td><td>"+esc(maskPhone(c.phone))+"</td><td>"+c.credit+"</td>"
     +"<td>"+c.noShow+" / "+c.cancelCount+"</td>"
     +'<td><span class="badge '+lab[1]+'">'+lab[0]+"</span></td><td>"+esc(c.owner)+"</td>"
     +'<td><button class="mini" data-act="cust-follow" data-id="'+c.id+'">生成回访任务</button>'
     +(lab[0]==="黑名单"
       ?'<button class="mini" data-act="cust-unblack" data-id="'+c.id+'">解除黑名单</button>'
       :'<button class="mini red" data-act="cust-black" data-id="'+c.id+'">拉黑</button>')
     +"</td></tr>"}).join("")+"</table>"
  :'<p class="muted">暂无风控客户</p>')
 +'<h3 style="font-size:15px;margin-top:20px">风控记录</h3>'
 +(resScopeNamed(S.riskLogs,"cust").length?resScopeNamed(S.riskLogs,"cust").slice(0,8).map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +"<b>"+esc(x.cust)+"</b> · "+esc(x.type)+" · "+esc(x.detail)
    +'<br><span class="muted">'+esc(x.time)+" · 处置："+esc(x.action)+"</span></span></div>"}).join("")
  :'<p class="muted">暂无风控记录</p>')
 +"</div>";
/* 押金签单 */
h+='<div class="card res-sec" id="resMoney"><h3>押金签单</h3>'
 +'<div class="info-grid">'
 +'<div><div class="l">押金已收（待抵扣）</div><div class="v">'+money(depositHeld)+'</div></div>'
 +'<div><div class="l">押金待收</div><div class="v">'+depositDue.length+' 单 · '
 +money(depositDue.reduce(function(s,r){return s+r.deposit},0))+'</div></div>'
 +'<div><div class="l">签单待结</div><div class="v">'+signDue.length+' 单 · '
 +money(signDue.reduce(function(s,r){return s+(r.estAmount||0)},0))+'</div></div>'
 +'<div><div class="l">预点菜金额（待到店）</div><div class="v">'
 +money(pendingAll.reduce(function(s,r){return s+(r.preAmount||0)},0))+'</div></div></div>'
 +(depositDue.length?'<h3 style="font-size:15px">押金待收</h3>'
   +depositDue.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
      +esc(r.date)+" "+esc(r.time)+" <b>"+esc(r.name)+"</b> "+esc(r.table)+" 押金 "+money(r.deposit)
      +'</span><span class="grow"></span><button class="mini" data-act="reserve-deposit" data-id="'
      +r.id+'">确认收押金</button></div>'}).join(""):"")
 +(signDue.length?'<h3 style="font-size:15px;margin-top:16px">签单待结</h3>'
   +signDue.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
      +"<b>"+esc(r.signUnit)+"</b> · "+esc(r.name)+" · "+esc(r.date)+" "+esc(r.table)
      +" · 预估 "+money(r.estAmount)+" · 销售 "+esc(r.sales)
      +'</span><span class="grow"></span><button class="mini" data-act="sign-settle" data-id="'
      +r.id+'">标记已结清</button></div>'}).join("")
  :'<p class="muted">暂无签单待结</p>')
 +"</div>";
/* 任务中心 */
var taskTypes=["回访","确认菜单","生日布置","闲钟邀约","风控回访","签单对账","邀约订座","离职交接"];
var sortedTasks=resScope(S.reserveTasks,"owner").slice().sort(function(a,b){
 return (a.done-b.done)||(a.due<b.due?-1:1)});
h+='<div class="card res-sec" id="resTask"><h3>任务中心（待办 '
 +resScope(S.reserveTasks,"owner").filter(function(t){return !t.done}).length+" · 逾期 "+overdue.length
 +" · 已完成 "+resScope(S.reserveTasks,"owner").filter(function(t){return t.done}).length+"）</h3>"
 +(sortedTasks.length?sortedTasks.map(function(t){
   var od=!t.done&&t.due<todayS;
   return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>'
    +(t.done?"✓ ":"")+"<b>"+esc(t.title)+"</b>"
    +'<br><span class="muted">'+esc(t.type)+(t.cust?" · 客户 "+esc(t.cust):"")
    +" · "+esc(t.owner)+" · 截止 "+esc(t.due)+" · "+esc(t.priority)+"优先级</span>"
    +(od?' <span class="badge b-black">已逾期</span>':"")+"</span>"
    +(t.done?'<span class="badge ok">已完成</span>'
      :'<span><button class="mini" data-act="task-done" data-id="'+t.id+'">完成</button>'
       +'<button class="mini red" data-act="task-del" data-id="'+t.id+'">删除</button></span>')
    +"</div>"}).join("")
  :'<p class="muted">暂无任务</p>')
 +'<div class="grid2" style="margin-top:16px">'
 +'<label class="f"><span>任务内容</span><input id="tk-title" placeholder=""></label>'
 +'<label class="f"><span>任务类型</span><select id="tk-type">'
 +taskTypes.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>关联客户</span><input id="tk-cust" placeholder="客户姓名"></label>'
 +'<label class="f"><span>负责人</span><input id="tk-owner" placeholder="小王" value="'+esc(salesMgrLockedMe())+'"></label>'
 +'<label class="f"><span>截止日期</span><input id="tk-due" type="date" value="'+todayS+'"></label>'
 +'<label class="f"><span>优先级</span><select id="tk-priority"><option>普通</option><option>高</option><option>低</option></select></label>'
 +'</div><div class="row"><button class="btn pri" data-act="task-add">添加任务</button></div></div>';
/* 闲钟空档 */
var bookedNames={};
resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"&&r.date===resDate})
 .forEach(function(r){bookedNames[r.name]=1});
var inviteTargets=resScope(S.custFiles,"owner").filter(function(c){
 return (c.level==="高价值"||c.level==="重要")&&!bookedNames[c.name]
  &&custRiskLabel(c)[0]!=="黑名单"}).slice(0,6);
h+='<div class="card res-sec" id="resIdle"><h3>闲钟空档 · '+esc(resDate)+'</h3>'
 +'<div class="idle-grid">'
 +idleSlots(resDate).map(function(sl){
   return '<div class="idle-card"><b>'+sl.name+" "+sl.time+"</b>"
    +'<div class="info-grid" style="margin-top:12px">'
    +'<div><div class="l">已订桌台</div><div class="v">'+sl.booked+' 桌</div></div>'
    +'<div><div class="l">闲置包间</div><div class="v">'+sl.idleRooms.length+"/"+sl.roomsTotal+' 间</div></div>'
    +'<div><div class="l">闲置桌台</div><div class="v">'+sl.idleAll.length+' 桌</div></div></div>'
    +'<p class="muted">'+(sl.idleRooms.length
      ?"空着："+sl.idleRooms.map(function(t){return esc(t.name)}).join("、")
      :"包间已订满")+"</p>"
    +(sl.idleRooms.length
      ?'<button class="btn pri" data-act="idle-invite" data-v="'+sl.name+" "+sl.time
       +'">邀约老客</button>'
      :'<span class="badge b-ok">已订满</span>')
    +"</div>"}).join("")+"</div>"
 +'<h3 style="font-size:15px;margin-top:20px">可邀约老客</h3>'
 +(inviteTargets.length?inviteTargets.map(function(c){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span><b>'
    +esc(c.name)+"</b> · "+esc(c.level)+" · 累计 "+money(c.totalSpent)
    +" · 偏好 "+esc(c.pref||"—")+" · 归属 "+esc(c.owner)+"</span>"
    +'<span class="grow"></span><button class="mini" data-act="cust-sms" data-id="'+c.id
    +'">发邀约短信</button><button class="mini" data-act="cust-book" data-id="'+c.id
    +'">帮他订座</button></div>'}).join("")
  :'<p class="muted">暂无可邀约老客</p>')
 +"</div>";
/* 邀请函 */
var ivTemplates=["生日宴","婚宴","订婚宴","商务宴请","满月酒","寿宴","公司聚餐"];
h+='<div class="card res-sec" id="resInvite"><h3>邀请函</h3>'
 +'<div class="grid2">'
 +'<label class="f"><span>受邀客人</span><input id="iv-cust" placeholder=""></label>'
 +'<label class="f"><span>宴会类型</span><select id="iv-event">'
 +ivTemplates.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>日期</span><input id="iv-date" type="date" value="'+resDate+'"></label>'
 +'<label class="f"><span>时间</span><input id="iv-time" type="time" value="18:30"></label>'
 +'<label class="f"><span>桌台/包间</span><select id="iv-table">'
 +S.tables.map(function(t){return "<option>"+esc(t.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>邀请人/销售</span><input id="iv-by" value="'+esc(salesMgrLockedMe()||"小王")+'"></label>'
 +'</div><div class="row"><button class="btn pri big" data-act="invite-create">生成邀请函</button></div>';
if(lastInvite){
 var ivt=inviteTextOf(lastInvite);
 h+='<div class="invite-preview" style="margin-top:18px"><div class="iv-k">邀 请 函</div>'
  +'<div class="iv-t">'+esc(ivt.title)+'</div><div class="iv-line"></div>'
  +'<div class="iv-b">'+esc(ivt.body)+"</div></div>"
  +'<label class="f" style="margin-top:14px"><span>邀请函文字（可复制发微信）</span>'
  +'<textarea id="iv-text" rows="7">'+esc(ivt.title+"\n"+ivt.body)+"</textarea></label>"
  +'<div class="row"><button class="btn pri" data-act="invite-copy">复制邀请函</button>'
  +'<button class="btn" data-act="invite-download">下载邀请函</button>'
  +'<button class="btn" data-act="invite-sms">发短信</button></div>'}
h+='<h3 style="font-size:15px;margin-top:20px">邀请函记录</h3>'
 +(resScope(S.inviteLogs,"by").length?resScope(S.inviteLogs,"by").slice(0,8).map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +"<b>"+esc(x.cust)+"</b> · "+esc(x.event)+" · "+esc(x.date)+" "+esc(x.time)
    +" · "+esc(x.table)+" · "+esc(x.template)+"模板</span>"
    +'<span class="grow"></span><span class="badge b-res">'+esc(x.status)+"</span></div>"}).join("")
  :'<p class="muted">暂无邀请函</p>')
 +"</div>";
/* 预订电话接口 · 来电显示 · 接预订 */
var ci=ensureDevices().callerid;
h+='<div class="card res-sec" id="resCall"><h3>预订电话 · 来电显示</h3>'
 +'<div class="row" style="margin-bottom:12px">'
 +'<span class="badge '+(ci.on?"b-free":"b-risk")+'">'+(ci.on?"来电显示已启用":"来电显示未启用")+"</span>"
 +'<span class="muted">来电盒子未接通：真来电不会自动弹屏，可手动录入/模拟来电。'
 +esc(ci.line||"座机")+" · "+esc(ci.iface||"USB")+"接口 · 来电弹屏"+(ci.popup?"开":"关")
 +" · 自动查会员"+(ci.member?"开":"关")+"</span>"
 +'<span class="grow"></span><button class="btn" data-act="go" data-v="devices">设备里设置来电显示盒</button></div>'
 +'<div class="grid2">'
 +'<label class="f"><span>线路</span><select id="ci-line">'
 +["座机","手机","双线"].map(function(x){return "<option"+selA(x,ci.line)+">"+x+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>接口</span><select id="ci-iface">'
 +["USB","串口","网口"].map(function(x){return "<option"+selA(x,ci.iface)+">"+x+"</option>"}).join("")+"</select></label>"
 +"</div>"
 +'<label class="switch"><input type="checkbox" id="ci-on"'+(ci.on?" checked":"")+'> 启用预订电话来电显示</label>'
 +'<label class="switch"><input type="checkbox" id="ci-popup"'+(ci.popup?" checked":"")+'> 来电弹屏接预订</label>'
 +'<label class="switch"><input type="checkbox" id="ci-member"'+(ci.member?" checked":"")+'> 自动查客户/会员</label>'
 +'<label class="switch"><input type="checkbox" id="ci-record"'+(ci.record?" checked":"")+'> 通话录音</label>'
 +'<div class="row" style="margin:12px 0 18px"><button class="btn pri" data-act="call-iface-save">保存电话接口</button>'
 +'<button class="btn" data-act="call-simulate">模拟来电弹屏</button></div>'
 +'<div class="grid2">'
 +'<label class="f"><span>来电号码</span><input id="call-phone" placeholder="手机号"></label>'
 +'<label class="f"><span>接听员工</span><input id="call-owner" value="小王"></label>'
 +'<label class="f"><span>通话结果</span><select id="call-result"><option>已订座</option><option>咨询包间</option>'
 +'<option>未接</option><option>回访</option><option>投诉</option></select></label>'
 +'<label class="f"><span>通话备注</span><input id="call-note" placeholder=""></label>'
 +'</div><div class="row"><button class="btn pri big" data-act="call-book-input">接预订</button>'
 +'<button class="btn" data-act="call-identify">来电显示弹窗</button>'
 +'<button class="btn" data-act="call-add">保存来电记录</button></div>'
 +'<h3 style="font-size:15px;margin-top:20px">最近来电</h3>'
 +(resScope(S.callLogs,"owner").length?resScope(S.callLogs,"owner").slice(0,10).map(function(x){
   var cc=custByPhoneOrName(x.phone,x.name),lab=custRiskLabel(cc);
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +esc(x.time)+" · <b>"+esc(x.name||"陌生号码")+"</b> "+esc(maskPhone(x.phone))
    +(cc?' <span class="badge b-res">老客 · '+esc(cc.level||"普通")
      +" · 到店"+(cc.visitCount||0)+"次 · 累计"+money(cc.totalSpent||0)+"</span>"
      :' <span class="badge">新客</span>')
    +(lab[0]!=="正常"?' <span class="badge '+lab[1]+'">'+lab[0]+"</span>":"")
    +'<br><span class="muted">'+esc(x.result)+" · "+esc(x.note||"")+" · 接听 "+esc(x.owner)+"</span></span>"
    +'<span class="grow"></span>'
    +'<button class="mini" data-act="call-book" data-id="'+(cc?cc.id:"")+'" data-phone="'+esc(maskPhone(x.phone))+'">接预订</button>'
    +"</div>"}).join("")
  :'<p class="muted">暂无来电记录</p>')
 +"</div>";
/* 短信队列 */
var _smsA=ensureSmsAccount();
if(!Array.isArray(S.smsTemplates)||!S.smsTemplates.length)
 S.smsTemplates=[
  {name:"预订确认",text:"{姓名}您好，您预订的{日期}{时间}{人数}人{桌台}已确认，恭候光临。"},
  {name:"到店提醒",text:"{姓名}您好，您今天{时间}预订的{桌台}已备好，路上注意安全。"},
  {name:"宴会确认",text:"{姓名}您好，{日期}的{宴会}已确认，菜单和桌数我们会提前再核对。"},
  {name:"生日邀约",text:"{姓名}您好，生日快乐！本周到店用餐有专属优惠，欢迎预订。"}];
h+='<div class="card res-sec" id="resSms"><h3>短信队列（'+resScopeNamed(S.smsQueue,"name").length+' 条）</h3>'
 +'<div class="kpi">'
 +'<div class="card"><div class="l">短信余额</div><div class="v">'+_smsA.balance+' 条</div></div>'
 +'<div class="card"><div class="l">累计充值</div><div class="v">'+_smsA.totalRecharged+' 条</div></div>'
 +'<div class="card"><div class="l">累计发送</div><div class="v">'+_smsA.totalUsed+' 条</div></div>'
 +'<div class="card"><div class="l">待发送队列</div><div class="v">'
 +resScopeNamed(S.smsQueue,"name").filter(function(m){return /待发送/.test(m.status||"")}).length+' 条</div></div></div>'
 +'<p class="muted">真短信通道未接通：短信只进队列不真发、不扣余额，接通通道后按队列发送。</p>'
 +'<h3 style="font-size:15px;margin-top:16px">短信模板</h3>'
 +S.smsTemplates.map(function(t,i){
    return '<div class="row" style="gap:8px;align-items:center;padding:6px 0">'
     +"<b>"+esc(t.name)+'</b><input class="sms-tpl grow" data-i="'+i
     +'" value="'+esc(t.text)+'"></div>'}).join("")
 +'<div class="row"><button class="btn pri" data-act="sms-tpl-save">保存模板</button>'
 +'<button class="btn" data-act="go" data-v="system">去系统设置看短信条数</button></div>'
 +'<h3 style="font-size:15px;margin-top:18px">发送队列 / 发送记录</h3>'
 +(resScopeNamed(S.smsQueue,"name").length?'<table><tr><th>时间</th><th>收件人</th><th>内容</th><th>条数</th><th>状态</th></tr>'
   +resScopeNamed(S.smsQueue,"name").slice(0,30).map(function(m){
     return "<tr><td>"+esc(m.time)+"</td><td>"+esc(m.name||"")+" "+esc(maskPhone(m.phone))
      +"</td><td>"+esc(m.text)+"</td><td>"+(m.segments||1)+"</td><td>"
      +esc(m.status)+(m.failReason?"（"+esc(m.failReason)+"）":"")+"</td></tr>"}).join("")
   +"</table>"
  :'<p class="muted">暂无短信记录，预订确认/邀约短信会进这里的队列。</p>')
 +"</div>";
h+=reserveTableSettingsHtml();
/* 预订设置 */
h+='<div class="card res-sec" id="resCfg"><h3>预订设置</h3>'
 +'<div class="grid2">'
 +'<label class="f"><span>散台默认押金（元）</span><input id="rc-deposit" type="number" value="'+cfg.depositPerTable+'"></label>'
 +'<label class="f"><span>宴会/包间默认押金（元）</span><input id="rc-banquet-deposit" type="number" value="'+cfg.banquetDeposit+'"></label>'
 +'<label class="f"><span>爽约几次进黑名单</span><input id="rc-noshow" type="number" value="'+cfg.noShowLimit+'"></label>'
 +'<label class="f"><span>黑名单信用分</span><input id="rc-credit" type="number" value="'+cfg.creditMin+'"></label>'
 +'<label class="f"><span>免费取消提前小时</span><input id="rc-cancel-hours" type="number" value="'+cfg.cancelFreeHours+'"></label>'
 +'<label class="f"><span>销售提成率（%）</span><input id="rc-commission" type="number" step="0.1" value="'+cfg.commissionRate+'"></label>'
 +'</div>'
 +'<label class="switch"><input type="checkbox" id="rc-auto-sms"'+(cfg.autoSms?" checked":"")+'> 预订确认短信</label>'
 +'<label class="switch"><input type="checkbox" id="rc-auto-task"'+(cfg.autoTask?" checked":"")+'> 宴会确认菜单任务</label>'
 +'<label class="switch"><input type="checkbox" id="rc-idle-push"'+(cfg.idlePush?" checked":"")+'> 闲钟提醒</label>'
 +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="reserve-cfg-save">保存预订设置</button>'
 +'<button class="btn big" data-act="reserve-export">导出预订客情报表 Excel</button></div></div>';
/* 区块顺序跟随菜单顺序 */
try{
 var _box=document.createElement("div");_box.innerHTML=h;
 var _secs={};
 Array.prototype.forEach.call(_box.querySelectorAll(".res-sec"),function(n){if(n.id)_secs[n.id]=n});
 resMenuOrder().forEach(function(id){
  var n=_secs[id];if(!n)return;_box.appendChild(n);
  var withN=_box.querySelector('[data-sec-with="'+id+'"]');
  if(withN)_box.insertBefore(withN,n.nextSibling)});
 h=_box.innerHTML;
}catch(e){}
return h;
}

var waiterCart=[];var waiterName="";var waiterTable="";var waiterCat="全部";var waiterQ="";
window.dishSearchInput=function(v){dishQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});dishLimit=48;render();
 var q=$("#dishSearch");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}};
window.fastSearchInput=function(v){fastQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});dishLimit=48;render();
 var q=$("#fastSearch");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}};
window.waiterSearch=function(v){waiterQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});var n=$("#w-name");if(n)waiterName=n.value;var t=$("#w-table");if(t)waiterTable=t.value;render();var q=$("#w-q");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}};
function vWaiter(){
 if(!waiterCat)waiterCat="全部";
 var h='<div class="row" style="margin-bottom:12px"><button class="btn" data-act="go" data-v="biz">← 返回营业</button></div>'
  +'<div class="hero hero-row"><div class="h-store">服务员点餐</div>'
  +'<div class="hero-stats"><div><div class="v gold">'
  +(navigator.onLine?"已联网":"离线")+'</div><div class="l">本机网络</div></div>'
  +'<div><div class="v">'+S.waiterSync.length+' 单</div><div class="l">今日同步订单</div></div></div></div>';
 h+='<div class="card"><h3>服务员点餐</h3>'
  +memBarHtml("waiter",waiterMemberId)
  +'<div class="grid2">'
  +'<label class="f"><span>服务员姓名</span><input id="w-name" aria-label="服务员姓名" placeholder="" value="'+esc(waiterName)+'"></label>'
  +'<label class="f"><span>就餐人数（改人数调料同步）</span><input id="w-people" type="number" min="1" value="'+((S.tables.filter(function(t){return t.id===waiterTable})[0]||{}).people||2)+'"></label>'
  +'<label class="f"><span>桌台</span><select id="w-table" aria-label="桌台">'
  +S.tables.map(function(t){return '<option value="'+t.id+'" '+(waiterTable===t.id?"selected":"")+'>'+esc(t.name)+"（"+esc(t.area)
    +(t.status==="busy"?" · 营业中":" · 空闲")+"）</option>"}).join("")+"</select></label></div>"
  +'<div style="margin-top:12px">'+dishSearchUnitHtml("waiter",waiterQ,'<input id="w-q" class="dish-search-big" style="flex:1 1 0;min-width:0" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(waiterQ)+'" oninput="waiterSearch(this.value)">',"")+'</div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">'
  +(function(){var cs=(S.cats||[]).slice();if(cs.indexOf("全部")<0){var ai=cs.indexOf("套餐");cs.splice(ai>=0?ai+1:cs.length,0,"全部")}return cs})().map(function(c){return '<button class="btn'+(waiterCat===c?" pri":"")+'" data-act="waiter-cat" data-v="'+esc(c)+'">'+esc(c)+(waiterCat===c?" ▾":" ▸")+"</button>"}).join("")
  +'</div>'
  +'<div class="dishes" style="margin-top:14px">'
  +S.dishes.filter(function(d){return waiterQ?dishPyMatch(d,waiterQ):(waiterCat==="全部"||d.cat===waiterCat)}).map(function(d){
    var inCart=waiterCart.filter(function(i){return i.dishId===d.id})[0];
    return '<button class="dish" data-act="waiter-add" data-id="'+d.id+'"'+(d.soldout?" disabled":"")+'><b class="dish-name">'+esc(d.name)
     +'</b><span class="dish-meta">'+(dishPriceBad(d)?'<span style="color:#c93b32;font-weight:800">价格异常</span>':money(d.price))+(d.soldout?" · 已沽清":inCart?" · 已选×"+inCart.qty:"")+"</span></button>"}).join("")+"</div>"
  +'<div style="margin-top:14px">'
  +(waiterCart.length?waiterCart.map(function(i,ix){return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>'+esc(i.name)+" "+money(i.price)+'</span><span><button class="btn" data-act="waiter-dec" data-i="'+ix+'">−</button> <b>'+i.qty+'</b> <button class="btn" data-act="waiter-inc" data-i="'+ix+'">＋</button> '+money(i.price*i.qty)+"</span></div>"}).join("")
   +'<div class="row" style="justify-content:space-between;padding:10px 0"><b>合计</b><b>'+money(waiterCart.reduce(function(a,i){return a+i.price*i.qty},0))+"</b></div>"
   :'<span class="muted">已选：暂无</span>')
  +'</div><label class="f"><span>整单备注</span><input id="w-note" placeholder="少辣 / 不要香菜"></label>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn pri big" data-act="waiter-submit">同步下单</button>'
  +'<button class="btn big" data-act="waiter-clear">清空</button></div></div>';
 h+='<div class="card"><h3>实时同步记录</h3>'
  +(S.waiterSync.length?S.waiterSync.slice(0,10).map(function(x){
    return '<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)"><span>'
     +esc(x.time)+" · "+esc(x.waiter)+" · "+esc(x.table)+" · "+esc(x.items)
     +'</span><span class="badge ok">已同步 · 本机处理 '+x.latency+' ms</span></div>'}).join("")
   :'<p class="muted">暂无同步记录</p>')+"</div>";
 return h}
function vSmart(){
 var low=S.inventory.filter(function(i){return i.qty<=i.warn});
 var sold=S.dishes.filter(function(d){return d.soldout});
 var dc={};S.bills.filter(function(b){return !b.voided}).forEach(function(b){
  b.items.forEach(function(i){if(i.status!=="returned")dc[i.name]=(dc[i.name]||0)+i.qty})});
 var top=Object.keys(dc).sort(function(a,b){return dc[b]-dc[a]})[0];
 var tips=[];
 if(low.length)tips.push("低库存："+low.map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、"));
 if(sold.length)tips.push("已沽清 "+sold.length+" 道菜（"+sold.map(function(d){return d.name}).join("、")+"）");
 if(top)tips.push("今日热卖："+top);
 if(S.holds.length)tips.push("挂单 "+S.holds.length+" 单");
 var waiting=S.reservations.filter(function(r){return r.status==="待到店"&&r.date===localToday()});
 if(waiting.length)tips.push("预订待到店 "+waiting.length+" 单 · "+waiting[0].time+" "+waiting[0].name);
 if(!tips.length)tips.push("暂无异常");
 var bs=bossStatus();
 var h='<button class="boss-banner" data-act="go" data-v="boss"><span class="bb-ic">'+icon("boss")
  +'</span><span><b>老板AI管家</b></span>'
  +'<span class="bb-chip">'+(bs.state==="unlocked"?"已解锁":bs.state==="trial"?"试用中 · 剩 "+bs.daysLeft+" 天"
    :bs.state==="free"?"免费使用":"免费试用 "+S.bossAI.trialDays+" 天")+"</span></button>";
 h+='<div class="card"><h3>智能建议</h3>'
  +tips.map(function(t){return '<div style="padding:10px 0;border-bottom:1px solid var(--line);font-size:15.5px">'+esc(t)+"</div>"}).join("")
  +'<div class="row" style="margin-top:12px"><button class="btn teal" data-act="smart-speak">语音播报建议</button>'
  +''
  +'<button class="btn" data-act="go" data-v="reports">查看营业报表</button></div></div>';
 return h;
}
