/* 点食成金主脚本模块 03-topbar-search.js：顶栏/渲染/搜索/升级/拖动/窗口标签（原 index.html 9063-12026 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 顶栏与渲染 ---------- */
/* 没有左侧导航：各模块从首页卡片进入，顶栏「返回首页」回卡片页。
   挂单、叫号是营业操作，入口在桌台营业界面里；
   服务员点餐入口在营业界面，电子秤在设备模块里，打印模块放打印机和小票单据设置。 */
function renderNav(){try{document.body.classList.toggle("lite-no-fx",liteMode()||isAndroidApp())}catch(e){}
 var sab=$("#storeAlertBtn"),cs2=merchantLoggedStore()||currentStore();
 if(sab){var st2=storeState(cs2),dl2=expiryDaysLeft(cs2);
  var remind2=cs2&&st2==="active"&&dl2!==null&&dl2<0;
  var near2=cs2&&st2==="active"&&expiryRemindHit(cs2);
  sab.style.display=cs2&&(st2!=="active"||remind2||near2)?"":"none";
  sab.textContent=st2==="expired"?"账号已到期 · 点此续费"
   :st2==="disabled"?"账号已停用 · 点此续费"
   :remind2?"账号已到期未停用 · 点此续费"
   :"账号还剩 "+dl2+" 天到期 · 点此续费"}
 var pab=$("#printAlertBtn"),pac=$("#printAlertClose");
 if(pab){var failedJobs=(S.printQueue||[]).filter(function(j){return j.status==="failed"||j.status==="queued"});
  var pfOn=!S.settings||S.settings.printFaultAlert!==false;
  var pfShow=pfOn&&failedJobs.length&&(view==="biz"||view==="fast")
   &&window._pfDismiss!==failedJobs.length;
  pab.style.display=pfShow?"":"none";
  if(pac)pac.style.display=pfShow?"":"none";
  pab.textContent="打印故障 "+failedJobs.length+" 单待补打"}
 var hb=$("#homeBtn");if(hb)hb.style.display=(view==="home"||view==="join"||view==="apply")?"none":"";
 var bb=$("#backBtn");if(bb)bb.style.display=(view==="home"||view==="join"||view==="apply"||!merchantLoggedStore())?"none":"";
 var mbar=$("#maintBar");
 if(mbar){
  if(_rolePreview&&merchantLoggedStore()){
   mbar.style.display="flex";mbar.className="";
   mbar.innerHTML="<span>职务预览中 · 当前按「"+esc(_rolePreview)
    +"」权限显示，刷新页面自动恢复老板身份</span>"
    +'<button class="btn danger" data-act="role-preview-exit">退出预览</button>'}
  else if(maintActive()&&merchantLoggedStore()){
   mbar.style.display="flex";mbar.className="";
   mbar.innerHTML="<span>平台维护中 · "+esc(maintSession.operator||"罗夏")
    +"（平台总账号）正在维护本店 · 剩余 "+maintMinutesLeft()
    +" 分钟自动退出 · 本次进入已记操作日志</span>"
    +'<span>退出点右上角「⚙ 设置」→「退出系统」</span>'}
  else if(testMode&&merchantLoggedStore()){
   mbar.style.display="flex";mbar.className="test";
   mbar.innerHTML="<span>测试店 · 演示数据，全功能全模块，永不过期；和真实门店数据完全隔离</span>"}
  else mbar.style.display="none"}
 var msx=merchantLoggedStore();
 /* 商户号不在顶栏显示：鼠标放到左上角店名上悬停显示 */
 var mTitle=msx?((msx.storeName||(S.store&&S.store.name)||"")+" · 商户号 "+msx.merchantId):"";
 var snT=$("#storeName");if(snT)snT.title=mTitle;
 var sbT=$("#sysBrand");if(sbT)sbT.title=mTitle;
 if(typeof refreshUpgradeBtn==="function")try{refreshUpgradeBtn()}catch(e){}
 var ttb=$("#termTopBtn");
 if(ttb){ttb.style.display=msx?"":"none";
  var ttd=document.getElementById("termTopDot");
  if(ttd){var termOn=0;try{termOn=termOnlineCount()}catch(e){}
   ttd.textContent=termOn;ttd.style.display=termOn?"":"none"}}
  var vt=$("#viewTitle");
  /* 顶部19个快捷键整排已删（老公2026-12-20确认），界面上移不留空 */
  if(vt){vt.className="";vt.innerHTML="";vt.style.display="none"}
 updateVer();
 /* 到期锁定：顶栏只留升级、续费提醒、最小化，其余全关（退出在左边和到期卡片里） */
 var locked=typeof storeLocked==="function"&&storeLocked();
 document.body.classList.toggle("store-locked",locked);
 ["verCall","waitTopBtn","printAlertBtn","termTopBtn","merchantBtn","homeBtn"].forEach(function(id){
  var b=document.getElementById(id);if(b&&locked)b.style.display="none"});
 var bellDot=document.getElementById("bellDot");
 if(bellDot){var bellUn=0;try{bellUn=cxUnreadTotal()}catch(e){}
  bellDot.textContent=bellUn;bellDot.style.display=bellUn?"":"none"}
 var custBtn=document.querySelector('#top [data-act="go"][data-v="custom"]');
 if(custBtn)custBtn.style.display=locked?"none":"";
 var gs=$("#globalSearch");
 if(gs){gs.disabled=locked;if(locked){gs.value="";renderGlobalResults("")}}}
/* ---------- 全局搜索：菜单 / 菜品 / 会员 / 库存 / 桌台 / 报表 / 设置 / 设备 ---------- */
var GLOBAL_REPORTS=[
 ["营业报表","reports","报表 日报 周报 月报 年报 翻台率 客单价 人均 同比 环比 营业额"],["外卖报表","delivery","美团 饿了么 外卖 接单 骑手 退款 上下架","dlReport"],["日结交班","finance","日结 交班 实收 现金"],
 ["账单查询","bills","账单 订单 退款 结账记录"],["挂单","holds","挂单 未结"],
 ["营销效果复盘","marketing","活动 优惠券 团购核销"],["会员报表","members","储值 积分 排行 流水"],["储值调整","members","调整储值金额 余额调整 储值退款 改余额 会员卡","memberList"],
 ["库存报表","stock","盘点 损耗 采购 补货 进销存 呆滞","stkReport2"],
 ["成本卡","stock","成本卡 原料用量 损耗 调料 人工 毛利率 菜品成本 配方扣减","stkRecipe"],
 ["仓库调拨","stock","调拨 调拨单 仓库 库位 中央厨房 要货配送","stkTransfer"],
 ["应付对账月结","stock","对账 应付 月结 成本结转 供应商对账","stkSettle"],["预订报表","reserve","预订 客情 报表 押金 签单 预点菜 爽约 菜单拖动排序 置顶","resReport"]];
var GLOBAL_SETTINGS=[
 ["扫码点餐小程序设置","miniapp","小程序 扫码点餐 AppID 桌码 开通","miniOrderCard"],["小程序装修设置","miniapp","装修 模板 横幅 轮播 公告 预览 同步店标","miniDecorCard"],["桌码 · 办会员","miniapp","桌码 批量生成桌码 桌贴 台卡 模板 尺寸 选桌 打印桌码 导出桌码清单 验桌码 云中继桌码 会员码 扫码办会员","miniTableQrCard"],["烘焙中心","bakery","烘焙 蛋糕预订 现烤出炉 保质期 切片称重 牌子 蜡烛 糖 冰"],["店面信息设置","store","店名 地址 电话"],["菜品设置","store","菜品 价格 分类 上下架"],["菜品分类设置","store","分类 增删改 排序 套餐分类 套餐菜品","catCard"],["市别设置","store","市别 午市 晚市 夜市 起止时间 市别价 增删市别 绑定桌台 绑定区域 绑定活动 绑定营销活动 绑定会员活动 绑定储值活动 绑定优惠券 绑定菜品 市别价 改价 绑定套餐 绑定团购","marketCard"],["临时菜设置","store","临时菜 预设 模板 多个 名称 价格 会员价 分类 口味 做法 图片","tempCard"],
 ["桌台设置","store","桌台 区域 桌号 编号规则 批量建桌 起始号 前缀 位数 跳过含4 跳过含7 避4避7 自定义桌号 桌台卡进入方式 单击进入 双击进入 单击选桌 桌台卡长度 卡片长宽 自定义大小","tableCard"],["系统设置","system","短信充值 短信记录 充值记录 支付 语音播报 扫码叫号 制作单二维码 读客户信息 数据备份 一键清除演示数据 清除演示数据 演示数据清零 邮箱备份 定时发送 管理员开通 屏幕键盘 小键盘 动态清理 保留天数 流畅 低配 删除店面数据 管理后台 换电脑 重新安装 迁移新电脑 云端保存 数据在云端吗 营业设置 服务费 抹零 自动清台 修改登录密码 改密码 开店时间 打烊"],
 ["一键清除演示数据","system","一键清除演示数据 清除演示数据 演示数据清零 清除测试数据 正式营业 恢复演示数据 完全重置 我已经了解必须重置系统","dataBackupCard"],["正式营业","system","正式营业 正式开业 清除按钮隐藏","dataBackupCard"],["恢复演示数据","system","恢复演示数据 完全重置后恢复演示","dataBackupCard"],["完全重置","system","完全重置 恢复空白 我已经了解必须重置系统","dataBackupCard"],["到期提醒与自动停用","system","到期 提醒 自动停用 宽限 续费 提前30天 提前7天 提前1天 离线授权 授权码 激活授权 未授权 电脑日期异常 云授权 机器绑定 绑定本机 解绑 换电脑 机器码","expiryCard"],
 ["终端监控","system","手机在线 掉线 账号操作记录"],["支付设置","system","微信 支付宝 收款 真支付 商户号 付款码 收款码 退款 服务商 接口 费率","payGatewayCard"],
 ["短信充值","system","短信 充值 充值记录 发送记录 余额 条数 发给谁","smsCard"],["单据编辑","printers","单据编辑 每张单据 结账单 预结单 后厨单 制作单 退菜单 赠菜单 等位号票 日结 交班 标签 小票 店名 电话 地址 店标 二维码 条码 纸宽 字号 行距 边距 字段显隐 字段大小 字段内容 字段排序 上下移动 字号可调 分隔线 广告语 份数 切纸 蜂鸣 恢复默认","receiptCard"],["打印设置","printers","打印设置 默认打印机 备用打印机 故障切换 自动重试 补打 打印记录 分单打印 移动打印 云打印 区域绑定 分类绑定 档口绑定","printSettingsCard"],["价格参数","system","价格参数 活动价 团购价 规格价 打包费 税率 起售 限购","priceParamsCard"],["结账参数","system","结账参数 组合支付 分单 AA 免单 挂账 积分抵扣 预付 发票 抹零 最低折扣 店长授权","checkoutParamsCard"],["小助手音色","system","小助手 客服小助手 音色 语音包 外国语音 电脑全部语音 自定义名称 自定义分类 导出语音 批量导出 导入语音包 录音 上传语音 自定义语音 语速 音调 试听","voiceCard"],["打印机编辑","printers","打印机编辑 改名 IP 端口 接口 品牌 型号 恢复默认"],["真打印通道","printers","真打印 打印机 小票 单据 厨打 USB直连 蓝牙 串口 打印助手 切纸 绑定","printChannelCard"],["打印记录","printers","打印记录 重打 补打 成功 失败 单据内容 导出","printRecordsCard"],["搜索打印机","printers","搜索打印机 自动加入 识别 驱动 USB 蓝牙 网口 9100","printerSearchCard"],["新手指导（小助手里）","home","新手 指导 引导 步骤 第一次 怎么用 开店 小助手","assistantGuide"],["检查升级","home","升级 更新 新版 版本 检查更新 立即升级","upgradeModal"],["设备设置","devices","电子秤 钱箱 扫码枪 客显"],
 ["品牌个性化","system","品牌个性化 店名 店标 Logo 配色 字体 主题 风格模板 文字模板 抖音描边 阴影 发光 彩色字 一键套用 一键换装","brandCard"],["自定义系统","system","品牌个性化 店名 店标 Logo 配色 主题 颜色 字体 磁贴 音效 震动 毛玻璃 透明 图标 按键 版本 发光 灵动岛 小助手 助手改名 自定义名字 小助手动物 换动物 猫狗兔熊猫狐狸 桌台小动物 用户名字背景 名字背景 名字颜色 桌台动态表情 非动物表情 动物打扮 登录人 名字 头像 表情 字体效果 顶部菜单 长按抖动 拖动大小 菜卡桌台卡拖动"],["音效设置","system","点击音效 模板 录音 震动"],
 ["网络监控设置","monitor","AP DNS VLAN 网段 一键划分网段 路由器 爱快 TP-LINK商用 华三 连通测试 IP冲突 带机量"],
 ["集团管理","group","集团 门店 集团菜谱 人员设置 统一菜单 统一活动 勾选门店"],["通讯中心","chat","群聊 私聊 建群 管理员 集团消息 任务 考勤 审批 排班 紧急呼叫 语音视频 头衔"],["供应链（集团管理里）","supply","中央厨房 采购 比价 订货 配送 调拨 供应商 对账 冷链 批次 效期 集团供应链"],["安全防护","security","登录锁定 权限 加密 备份恢复 异常拦截 防攻击 锁屏"],["智能中心","smart","老板AI管家 智能建议"],
 ["工具箱","tools","计算器 网络测试 二维码 天气 点菜宝 基站设置 协议对接"],
 ["后厨KDS屏","devices","KDS kds 后厨 后厨屏 划菜 催菜 档口 预警"],
  ["外卖接单绑定","delivery","外卖 接单 拒单 美团 饿了么 京东 绑定 美团绑定 饿了么绑定 绑定店铺 骑手 自营外卖 上下架","dlOrders"],
  ["预订列表","reserve","预订 押金 订金 爽约 客情 客户档案 销售经理 宴会 餐标 防撞"],
  ["员工档案","people","员工 新增员工 账号 角色 权限 提成 工资 档案"],
  ["业态一键模式","store","业态 切换业态 中餐 快餐 奶茶 咖啡 火锅 烧烤 酒吧 零售 烘焙 自助"],
  ["零售退货","fast","退货 换货 零售退货 条码"],
  ["利润表","finance","利润表 现金流 支付汇总 挂账还款 发票 成本三条线 盈亏平衡"],
  ["收银设备","devices","钱箱 客显 扫码枪 读卡器 支付盒 刷脸 碰一下 自助点餐机 大屏 机器人 门锁 温湿度 来电显示 叫号器 取号机"],
  ["考勤打卡","chat","建群 群聊 私聊 考勤 打卡 排班 审批 请假 任务"],
  ["提交申请","apply","申请开通 开通账号 集团账号 门店账号 提交审核"],
  ["语言","home","语言 切换语言 英文 日文 韩文 繁体"],
  ["向日葵远程协助","tools","远程 远程维护 控制桌面"]];
function globalSearchIndex(){
 var idx=[];
 NAV.forEach(function(n){if(n[0]!=="home"&&modeNavAllowed(n[0])&&!menuIsHidden("tile",n[0])
  &&(n[0]!=="bakery"||(S.store&&S.store.mode==="烘焙")))
  idx.push({group:"菜单",name:n[1],sub:"打开模块",kind:"view",v:n[0],key:n[1]})});
 GLOBAL_REPORTS.forEach(function(r){if(!modeNavAllowed(r[1])||menuIsHidden("tile",r[1]))return;
  idx.push({group:"报表",name:r[0],
  sub:"报表",kind:"view",v:r[1],anchor:r[3]||"",key:r[0]+" "+r[2]})});
 GLOBAL_SETTINGS.forEach(function(r){
  if(r[1]==="bakery"&&!(S.store&&S.store.mode==="烘焙"))return;
  if(!modeNavAllowed(r[1])||menuIsHidden("tile",r[1]))return;
  if(isFastFoodMode()&&(["tableCard","marketCard","miniTableQrCard"].indexOf(r[3]||"")>=0
   ||/桌台|桌码|等位|预订|烘焙/.test(r[0]+" "+r[2])))return;
  idx.push({group:"设置",name:r[0],
  sub:"设置",kind:"view",v:r[1],anchor:r[3]||"",key:r[0]+" "+r[2]})});
 (S.dishes||[]).forEach(function(d){idx.push({group:"菜品",name:d.name,
  sub:(d.cat||"")+" · "+d.price+(d.soldout?" · 已售罄":""),
  kind:"dish",v:isFastFoodMode()?"fast":"biz",q:d.name,key:d.name+" "+(d.cat||"")})});
 (S.members||[]).forEach(function(m){idx.push({group:"会员",name:m.name,
  sub:(m.level||"")+" · "+(m.phone||"")+" · 余额"+(m.balance||0),
  kind:"member",v:"members",q:m.name,
  key:m.name+" "+(m.phone||"")+" "+(m.cardNo||"")+" "+(m.level||"")})});
 (S.inventory||[]).forEach(function(i){idx.push({group:"库存",name:i.name,
  sub:"剩 "+i.qty+(i.unit||"")+(i.qty<=(i.warn||0)?" · 低于预警":""),
  kind:"stock",v:"stock",q:i.name,
  key:i.name+" "+(i.supplier||"")+" "+(i.cat||"")})});
 if(!isFastFoodMode())(S.tables||[]).forEach(function(t){idx.push({group:"桌台",name:t.name+" 桌",
  sub:(t.area||"")+" · "+(t.status==="busy"?"用餐中":
   t.status==="reserved"?"已预订":"空闲"),
  kind:"view",v:"biz",key:t.name+" "+(t.area||"")+" 桌台"})});
 (S.apDevices||[]).forEach(function(a){idx.push({group:"设备",name:a.name,
  sub:"AP · "+(a.ip||"")+" · "+(a.status==="online"?"在线":"离线"),
  kind:"view",v:"monitor",key:a.name+" AP "+(a.ip||"")+" "+(a.place||"")})});
 (S.printers||[]).forEach(function(p){idx.push({group:"设备",name:p.name,
  sub:"打印机 · "+(p.ip||""),kind:"view",v:"printers",
  key:p.name+" 打印机 "+(p.ip||"")})});
 if(typeof secCan==="function")
  idx=idx.filter(function(x){return secCan(x.v)});
 return idx}
function renderGlobalResults(q){
 var box=$("#globalResults");if(!box)return;
 if(typeof storeLocked==="function"&&storeLocked()){
  box.className="gresults";box.innerHTML="";return}
 q=(q||"").trim().toLowerCase();
 if(!q){box.className="gresults";box.innerHTML="";return}
 var qAlt=retailQueryAlt(q);
 var hits=globalSearchIndex().filter(function(r){r={group:r.group,name:r.name,sub:r.sub,kind:r.kind,v:r.v,anchor:r.anchor,q:r.q,key:(r.key||"").toLowerCase()};
  return r.key.toLowerCase().indexOf(q)>=0||r.key.toLowerCase().indexOf(qAlt)>=0
   ||r.name.toLowerCase().indexOf(q)>=0||r.name.toLowerCase().indexOf(qAlt)>=0});
 var groups=["菜单","菜品","会员","库存","桌台","报表","设置","设备"];
 var html="";
 groups.forEach(function(g){
  var all=hits.filter(function(r){return r.group===g});
  var list=all.slice(0,8);
  if(!list.length)return;
  html+='<div class="gs-group">'+g+"（"+all.length+"）</div>"
   +list.map(function(r){
     return '<button data-act="global-go" data-kind="'+r.kind
      +'" data-v="'+r.v+'" data-q="'+esc(r.q||"")
      +'" data-anchor="'+esc(r.anchor||"")+'"><b>'+esc(r.name)
      +'</b><span class="gs-sub">'+esc(r.sub)+'</span></button>'}).join("")});
 box.innerHTML=html||'<div class="gs-none">没搜到「'+esc(q)
  +'」，换个词试试：菜名、会员手机号、原料、报表、设置</div>';
 box.className="gresults show";applyRetailTerms(box)}
(function(){
 var input=$("#globalSearch");if(!input)return;
 input.addEventListener("input",function(){renderGlobalResults(input.value)});
 input.addEventListener("focus",function(){renderGlobalResults(input.value)});
 input.addEventListener("keydown",function(e){
  if(e.key==="Escape"){renderGlobalResults("");input.blur()}
  if(e.key==="Enter"){var first=$("#globalResults button");
   if(first)first.click()}});
 document.addEventListener("change",function(e){
 if(e.target&&e.target.id==="mb-level"){
  var _lv=memberLevelsSorted().filter(function(l){return l.name===e.target.value})[0];
  var _cf=document.querySelector("#mb-cardfee");
  if(_lv&&_cf)_cf.value=_lv.cardFee||0}});
document.addEventListener("click",function(e){
  if(!e.target.closest||!e.target.closest(".gsearch"))
   renderGlobalResults("")});
 document.addEventListener("keydown",function(e){
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){
   e.preventDefault();input.focus();input.select()}})})();
var VER_MODES=[
 ["中餐","桌台预订 · 桌码点餐 · 客情","dine","biz"],
 ["快餐","快点快付 · 出号叫号 · 挂单","fast","fast"],
 ["奶茶","甜度冰量加料 · 叫号取茶","fast","fast"],
 ["咖啡","杯型冷热糖度浓度 · 叫号取咖","fast","fast"],
 ["火锅","锅底拼锅 · 蘸料 · 等位预订","both","biz"],
 ["烧烤","辣度烤法 · 桌台叫号都行","both","biz"],
 ["酒吧","吧台桌台 · 存酒开瓶","both","biz"],
 ["零售","快捷收银 · 会员价 · 称重","fast","fast"],
 ["烘焙","现烤面包蛋糕 · 预订取货 · 称重","both","biz"],
 ["自助餐","按人收费 · 计时 · 桌台结账","biz","biz"],
 ["正餐+快餐","桌台快餐都能用，顶部切换","both","biz"]];
function verMode(name){return VER_MODES.filter(function(m){return m[0]===(name||S.store.mode)})[0]||VER_MODES[VER_MODES.length-1]}
function bizVersion(){return verMode()[2]}
var _verFrom="login";
function verPanelHtml(){
 var chosen=!!S.store.modeChosen;
 return "<h3>业态选择"+(chosen?" · 当前："+esc(S.store.mode||""):"")+"</h3>"
  +'<div class="ver-grid">'+VER_MODES.map(function(m){
    var on=chosen&&S.store.mode===m[0];
    return '<button class="ver-opt'+(on?" on":"")+'" data-act="ver-mode" data-from="'+esc(_verFrom)+'" data-v="'+m[0]
     +'" aria-pressed="'+on+'"><b>'+m[0]+(on?" ✓":"")+"</b></button>"}).join("")+"</div>"}
function verClose(){var w=$("#verPanelWrap");if(w)w.classList.remove("show")}
function ensureCoffeeMenu(){
 if(S.store.mode!=="咖啡")return;
 var cats=["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"];
 cats.forEach(function(c){if(S.cats.indexOf(c)<0)S.cats.push(c)});
 var menu=[["美式咖啡","经典咖啡",15,13],["浓缩咖啡","经典咖啡",12,10],["冷萃咖啡","经典咖啡",18,16],
  ["手冲咖啡","经典咖啡",25,22],["拿铁","奶咖",18,16],["卡布奇诺","奶咖",18,16],
  ["澳白","奶咖",20,18],["摩卡","奶咖",20,18],["焦糖玛奇朵","奶咖",22,20],
  ["生椰拿铁","特调咖啡",18,16],["厚乳拿铁","特调咖啡",18,16],["燕麦拿铁","特调咖啡",20,18],
  ["桂花拿铁","特调咖啡",20,18],["橙C美式","特调咖啡",16,14],["气泡美式","特调咖啡",16,14],
  ["抹茶拿铁","非咖啡",18,16],["热可可","非咖啡",16,14],["柠檬气泡水","非咖啡",12,10],
  ["鲜榨橙汁","非咖啡",15,13],["可颂","轻食甜品",12,10],["贝果","轻食甜品",13,11],
  ["巴斯克蛋糕","轻食甜品",22,20],["提拉米苏","轻食甜品",24,21],["咖啡可颂套餐","咖啡套餐",25,22],
  ["双杯拿铁套餐","咖啡套餐",32,29]];
 menu.forEach(function(d,i){var id="cf"+i;
  if(!S.dishes.some(function(x){return x.id===id}))
   S.dishes.push({id:id,name:d[0],cat:d[1],price:d[2],member:d[3],
    cost:Math.round(d[2]*0.3*10)/10,soldout:false,stock:99})})}
/* ---------- 业态选择/更改：首次选好记住；改业态先警告；每次变更记审计 ----------
   审计记录存本机 S.modeAudit 并同步写操作日志（系统设置→操作日志可查）；
   云端登录时再提交云端审计（总账号后台查），没云端登录/提交失败如实标待同步。 */
var _modePending=null;
function modeAccountLabel(){
 try{
  var x=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
  if(x)return (loginPersonName()||x.account||"")+"（商户"+x.merchantId+" · "+x.account+"）";
  var mid=($("#login-mid")||{}).value||"",acc=($("#login-account")||{}).value||"";
  if(acc)return "未登录（商户"+(mid||"?")+" · "+acc+"）";
  var r=(typeof rememberedLogin==="function")?rememberedLogin():null;
  if(r&&r.account)return "未登录（商户"+r.merchantId+" · "+r.account+"）";
 }catch(e){}
 return "未登录"}
function modeAuditAdd(from,to,source,first){
 if(!Array.isArray(S.modeAudit))S.modeAudit=[];
 var rec={t:new Date().toLocaleString("zh-CN",{hour12:false}),account:modeAccountLabel(),
  from:first?"未选定":from,to:to,source:source,
  cloud:(typeof cloudToken==="function"&&cloudToken())
   ?"提交云端审计中…":"本地记录 · 待同步（未云端登录，总账号后台暂看不到）"};
 S.modeAudit.unshift(rec);S.modeAudit=S.modeAudit.slice(0,200);
 log(first?"业态选定":"业态变更",rec.account+" · "+rec.from+" → "+to+" · 入口："+source);
 if(typeof cloudToken==="function"&&cloudToken()&&typeof cloudReq==="function"){
  cloudReq("/api/audit",{method:"POST",body:{action:first?"业态选定":"业态变更",
   detail:rec.account+" · "+rec.from+" → "+to+" · 入口："+source,
   store_id:((typeof cloudAccount==="function"&&cloudAccount())||{}).store_id||undefined}})
  .then(function(){rec.cloud="已提交云端审计（总账号后台可查）";save()})
  .catch(function(){rec.cloud="本地记录 · 待同步（云端提交失败，总账号后台暂看不到）";save()})}
 return rec}
function captureLoginInputs(){
 var g=function(id){var e=document.getElementById(id);return e?e.value:null};
 return {mid:g("login-mid"),acc:g("login-account"),pw:g("login-pass")}}
function restoreLoginInputs(v){
 if(!v)return;
 var s=function(id,val){var e=document.getElementById(id);
  if(e&&val!=null&&val!=="")e.value=val};
 s("login-mid",v.mid);s("login-account",v.acc);s("login-pass",v.pw)}
function applyVerMode(name,stay,source,goHome){
 var m=verMode(name),old=S.store.mode,first=!S.store.modeChosen;
 var loginVals=captureLoginInputs();
 S.store.mode=m[0];S.store.modeChosen=true;
 if(!S.settings)S.settings={};
 S.settings.bizVersion=m[2];ensureCoffeeMenu();
 if(m[0]==="咖啡"&&typeof fastCat!=="undefined")fastCat="";
 if(["中餐","奶茶","咖啡","自助餐"].indexOf(m[0])>=0)S.settings.liteFormat=m[0];
 if(first||old!==m[0])modeAuditAdd(old,m[0],source||"系统内",first);
 verClose();flushSave();
 if(goHome){view="home";curTable=null;viewTop()}
 else if(!stay){view=m[3];curTable=null;viewTop()}
 render();restoreLoginInputs(loginVals);toast(m[0])}
function selectVerMode(name,stay){applyVerMode(name,stay,"系统内")}
function requestVerMode(name,stay,source,goHome,wizardStep){
 var m=verMode(name);
 if(S.store.modeChosen&&S.store.mode===m[0]){
  verClose();
  if(wizardStep!=null){wizardModal(wizardStep);return}
  toast("当前业态："+m[0]);return}
 if(!S.store.modeChosen){
  applyVerMode(m[0],stay,source,goHome);
  if(wizardStep!=null)wizardModal(wizardStep);
  return}
 _modePending={name:m[0],stay:stay,source:source||"系统内",
  goHome:!!goHome,wizardStep:wizardStep};
 verClose();
 showModal('<h2>⚠️ 更改业态警告</h2>'
  +'<p style="line-height:1.9">当前业态是 <b>'+esc(S.store.mode||"")+'</b>，'
  +'确定改成 <b>'+esc(m[0])+'</b> 吗？<br>'
  +'改完界面、菜单、桌台、叫号等会按「'+esc(m[0])+'」业态变，'
  +'正在营业时改业态可能影响当前操作。<br>'
  +'这次变更会记入审计记录（时间、账号、原业态→新业态、入口），'
  +'总账号后台可查；未云端登录时先记在本机待同步。</p>'
  +'<div class="foot"><button class="btn big" data-act="mode-change-cancel">取消，不改</button>'
  +'<button class="btn danger big" data-act="mode-change-confirm">确认更改业态</button></div>')}
function updateVer(){
 var hide=view==="join"||view==="apply";
 var wt=$("#waitTopBtn");if(wt)wt.style.display=hide||isFastFoodMode()||!(typeof bizSettings==="function"&&bizSettings().showWaitTopBtn)?"none":""}
var UI_FONTS={system:'"SimSun","Songti SC","STSong","NSimSun","Noto Serif SC",serif',
 pingfang:'"PingFang SC","Microsoft YaHei",sans-serif',
 yahei:'"Microsoft YaHei","PingFang SC",sans-serif',
 songti:'"SimSun","Songti SC","STSong","NSimSun","Noto Serif SC",serif',
 kaiti:'"Kaiti SC","KaiTi","STKaiti",serif',
 yuanti:'"Yuanti SC","Microsoft YaHei",sans-serif'};
/* 自定义文字 / 表情：模块名、按钮名、店名表情、模块表情 */
var BTN_LABELS=[["dayClose","日结"],["handover","交班"],["printDaily","打印日结"],
 ["printBiz","打印营业报表"],["checkout","结账"],["sendOrder","送单"],
 ["joinMember","办会员"],["print","打印"]];
function ensureCustomText(){
 if(!S.customLabels)S.customLabels={modules:{},buttons:{}};
 if(!S.customLabels.modules)S.customLabels.modules={};
 if(!S.customLabels.buttons)S.customLabels.buttons={};
 if(S.theme.storeEmoji===undefined)S.theme.storeEmoji="";
 if(!S.theme.moduleEmoji)S.theme.moduleEmoji={};
 if(!S.theme.tableEmoji)S.theme.tableEmoji={}}
function btnLabel(key){
 ensureCustomText();
 var def=BTN_LABELS.filter(function(x){return x[0]===key})[0];
 return S.customLabels.buttons[key]||(def?def[1]:key)}
function moduleLabel(viewKey,def){
 ensureCustomText();
 return S.customLabels.modules[viewKey]||def||viewKey}
function storeEmojiHtml(){
 ensureCustomText();
 return S.theme.storeEmoji?'<span class="emo">'+esc(S.theme.storeEmoji)+'</span> ':""}
function storeNameHtml(name){
 return storeEmojiHtml()+esc(name||(S.brand&&S.brand.name)||S.store.name)}
/* 版本号单一来源：发版时 meta app-version 和 BUILD_VERSION 两处同步改成新版本号，
   界面和升级检查都读这里；宿主注入 window.__APP_VERSION__ 或地址 ?v= 时以实际安装版本为准。
   以前这里留 __APP_VERSION__ 占位符，在线版没人替换，检查永远查不到版本号、点了只会盲刷。 */
var BUILD_VERSION="v1.0.86";
var APP_VERSION=(function(){
 function norm(v){v=String(v||"").trim();if(!v||v.indexOf("__")>=0)return "";
  return /^v/i.test(v)?v:"v"+v}
 var host="";
 try{host=norm(window.__APP_VERSION__)
  ||norm(new URLSearchParams(location.search).get("v"))
  ||norm((document.querySelector('meta[name="app-version"]')||{}).content)}catch(e){}
 return host||norm(BUILD_VERSION)})();
/* ---------- 升级模块 ----------
   点「升级」打开升级窗：先查最新版（只读服务器文件头几KB，不整包下载），
   有新版显示版本号，点「立即升级」带真实进度下载，下载完核对版本号对了才跳转；
   失败明说原因可重试，不拿旧版冒充新版、不盲刷。电脑版程序走电脑版程序桥接，
   等电脑版程序回应并显示电脑版程序报的进度，没回应就明说。数据在本机，升级前自动保存。 */
var _upgradeLatest="",_upgrading=false;
var upg={phase:"idle",latest:"",current:"",checkedAt:0,error:"",errKind:"",
 pct:0,loaded:0,total:0,speed:0,hostMsg:""};
try{var _upgSaved=JSON.parse(localStorage.getItem("dscj_upgrade_state")||"null");
 if(_upgSaved&&_upgSaved.latest){_upgradeLatest=_upgSaved.latest;
  upg.latest=_upgSaved.latest;upg.checkedAt=_upgSaved.checkedAt||0;
  if(verCmp(upg.latest,APP_VERSION)>0)upg.phase="available";
  else if(upg.latest===APP_VERSION)upg.phase="latest"}}catch(e){}
function verCmp(a,b){
 var pa=String(a).replace(/^v/,"").split("."),pb=String(b).replace(/^v/,"").split(".");
 for(var i=0;i<Math.max(pa.length,pb.length);i++){
  var d=(parseInt(pa[i],10)||0)-(parseInt(pb[i],10)||0);
  if(d)return d}
 return 0}
function upgSaveState(){
 try{localStorage.setItem("dscj_upgrade_state",JSON.stringify(
  {latest:upg.latest,checkedAt:upg.checkedAt}))}catch(e){}}
function isHostShell(){
 return location.protocol==="file:"
  ||!!(window.chrome&&window.chrome.webview)
  ||!!window.electronAPI||!!window.pywebview||!!window.__TAURI__||!!window.nw
  ||!!(window.api&&typeof window.api.upgrade==="function")}
function upgradeBtnState(txt,dis){
 var b=document.getElementById("upgradeBtn"),l=document.getElementById("upgradeLabel");
 if(l)l.textContent=txt;
 if(b)b.disabled=!!dis}
function refreshUpgradeBtn(){
 var d=document.getElementById("upgradeDot");
 var hasNew=upg.latest&&verCmp(upg.latest,upg.current||APP_VERSION)>0;
 if(d)d.style.display=hasNew?"":"none";
 upgradeBtnState("升级",false)}
function upgTime(ts){
 if(!ts)return "还没查过";
 var d=new Date(ts),p=function(n){return (n<10?"0":"")+n};
 return p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())}
function upgMb(n){return (n/1048576).toFixed(n>=10485760?1:2)+" MB"}
function upgradeHtml(){
 var hasNew=upg.latest&&verCmp(upg.latest,upg.current||APP_VERSION)>0;
 var h='<div class="upg-vers">'
  +'<div class="upg-ver"><span>当前版本</span><b>'+esc(upg.current||APP_VERSION)+'</b></div>'
  +'<div class="upg-ver'+(hasNew?" new":"")+'"><span>最新版本</span><b>'
  +(upg.latest?esc(upg.latest)
    :upg.phase==="checking"?"正在查…"
    :upg.phase==="error"?"没查到":"正在查…")+'</b></div></div>';
 var st="",cls="",bar="",meta="";
 if(upg.phase==="checking"){
  st="<b>正在检查新版…</b>";
  bar='<div class="upg-bar"><div class="upg-fill indet"></div></div>'}
 else if(upg.phase==="available"){
  cls=" avail";
  st="<b>发现新版 "+esc(upg.latest)+"</b>"}
 else if(upg.phase==="latest"){
  cls=" ok";
  st="<b>✓ 已是最新版</b>"}
 else if(upg.phase==="downloading"){
  st="<b>正在下载新版 "+esc(upg.latest)+"…</b>";
  bar='<div class="upg-bar"><div class="upg-fill" style="width:'
   +Math.max(2,Math.min(100,upg.pct))+'%"></div></div>';
  meta='<div class="upg-meta"><span class="upg-pct">'+Math.round(upg.pct)
   +'%</span><span>'+upgMb(upg.loaded)
   +(upg.total?" / "+upgMb(upg.total):"")+"</span>"
   +(upg.speed?'<span>'+upgMb(upg.speed)+"/秒</span>":"")+"</div>"}
 else if(upg.phase==="waitingHost"){
  st="<b>等待电脑版程序回应…</b>";
  bar='<div class="upg-bar"><div class="upg-fill indet"></div></div>'}
 else if(upg.phase==="hostProgress"){
  st="<b>电脑版程序正在升级…</b>"
   +(upg.hostMsg?"<br>"+esc(upg.hostMsg):"");
  bar='<div class="upg-bar"><div class="upg-fill" style="width:'
   +Math.max(2,Math.min(100,upg.pct))+'%"></div></div>';
  meta='<div class="upg-meta"><span class="upg-pct">'
   +Math.round(upg.pct)+"%</span></div>"}
 else if(upg.phase==="done"){
  cls=" ok";
  st="<b>✓ 下载完成，正在进入新版…</b>"}
 else if(upg.phase==="error"){
  cls=" err";
  st="<b>升级没成功</b><br>"+esc(upg.error||"检查失败，请重试。")}
 else if(isHostShell()){
  st="<b>可立即升级</b>"}
 else{
  st="<b>尚未检查</b>"}
 h+='<div class="upg-state'+cls+'">'+st+bar+meta+'</div>';
 h+='<div class="upg-actions">';
 if(upg.phase==="checking")
  h+='<button class="btn pri big grow" disabled>检查中…</button>';
 else if(upg.phase==="available")
  h+='<button class="btn pri big grow" data-act="upgrade-now">立即升级到 '
   +esc(upg.latest)+'</button>'
   +'<button class="btn big" data-act="upgrade-check">重新检查</button>';
 else if(upg.phase==="latest")
  h+='<button class="btn big grow" data-act="upgrade-check">重新检查</button>';
 else if(upg.phase==="downloading")
  h+='<button class="btn danger big grow" data-act="upgrade-cancel">取消下载</button>';
 else if(upg.phase==="waitingHost"||upg.phase==="hostProgress")
  h+='<button class="btn pri big grow" disabled>升级中…</button>';
 else if(upg.phase==="done")
  h+='<button class="btn pri big grow" disabled>正在进入新版…</button>';
 else if(upg.phase==="error")
  h+='<button class="btn pri big grow" data-act="'
   +(upg.errKind==="download"||upg.errKind==="host"
     ?"upgrade-now":"upgrade-check")+'">重试</button>';
 else if(isHostShell())
  h+='<button class="btn pri big grow" data-act="upgrade-now">立即升级</button>';
 else
  h+='<button class="btn pri big grow" data-act="upgrade-check">检查更新</button>';
 h+='<button class="btn big" data-act="close">关闭</button></div>';
 h+='<div class="upg-install"><span>在线安装网址</span><b>https://dianshichengjin-downloads.pages.dev/</b>'
  +'<div class="row"><button class="btn" data-act="upgrade-install-open">打开网址</button>'
  +'<button class="btn" data-act="upgrade-install-copy">复制网址</button></div></div>';
 return h}
function updateUpgradeUi(){
 refreshUpgradeBtn();
 if(typeof refreshLoginUpgrade==="function")try{refreshLoginUpgrade()}catch(e){}
 var box=document.getElementById("upgradeBox");
 if(box)box.innerHTML=upgradeHtml()}
function checkUpgradeHost(cb){
 if(!(window.dscjUpdate&&window.dscjUpdate.check)){if(cb)cb(null);return false}
 if(upg.phase!=="downloading")upg.phase="checking";
 updateUpgradeUi();
 window.dscjUpdate.check().then(function(r){
  upg.checkedAt=Date.now();
  if(r&&r.current)upg.current=/^v/.test(r.current)?r.current:"v"+r.current;
  if(r&&r.latest&&!r.error){
   upg.latest=/^v/.test(r.latest)?r.latest:"v"+r.latest;
   _upgradeLatest=upg.latest;upg.error="";upg.errKind="";
   if(upg.phase!=="downloading")
    upg.phase=verCmp(upg.latest,upg.current||APP_VERSION)>0?"available":"latest";
   upgSaveState()}
  else{
   upg.error=(r&&r.error)||"没连上升级服务器，检查网络后重试。";
   upg.errKind="check";
   if(upg.phase!=="downloading")upg.phase="error"}
  updateUpgradeUi();if(cb)cb(upg.latest||null)
 }).catch(function(e){
  upg.checkedAt=Date.now();upg.errKind="check";
  upg.error="检查失败："+String(e&&e.message||e)+"，检查网络后重试。";
  if(upg.phase!=="downloading")upg.phase="error";
  updateUpgradeUi();if(cb)cb(null)});
 return true}
function openUpgradeModal(){
 showModal('<div class="upg-head"><div class="logout-seal" aria-hidden="true">点</div>'
  +'<div class="upg-brand">点食成金</div>'
  +'<div class="upg-title">系统升级</div></div>'
  +'<div id="upgradeBox">'+upgradeHtml()+"</div>",true,"upg-modal");
 if(upg.phase==="downloading"||upg.phase==="checking"
   ||upg.phase==="waitingHost"||upg.phase==="hostProgress")return;
 checkUpgrade(null)}
var _upgCheckCbs=null;
function checkUpgrade(cb){
 if(window.dscjUpdate&&window.dscjUpdate.check){checkUpgradeHost(cb);return}
 if(isHostShell()||!/^https?:$/.test(location.protocol)){
  upg.errKind="check";upg.checkedAt=Date.now();
  upg.error="当前版本暂时查不到新版，请用新版安装包升级。";
  if(upg.phase!=="downloading")upg.phase="error";
  updateUpgradeUi();if(cb)cb(null);return}
 if(_upgCheckCbs){if(cb)_upgCheckCbs.push(cb);return}
 _upgCheckCbs=cb?[cb]:[];
 var wasPhase=upg.phase;
 if(wasPhase!=="downloading")upg.phase="checking";
 updateUpgradeUi();
 var done=false;
 var finish=function(latest,err){
  if(done)return;done=true;
  var cbs=_upgCheckCbs;_upgCheckCbs=null;
  upg.checkedAt=Date.now();
  if(latest){
   upg.latest=latest;_upgradeLatest=latest;upg.error="";upg.errKind="";
   if(upg.phase!=="downloading")
    upg.phase=verCmp(latest,APP_VERSION)>0?"available":"latest";
   upgSaveState()}
  else{
   upg.error=err||"检查失败，请重试。";upg.errKind="check";
   if(upg.phase!=="downloading")
    upg.phase=document.getElementById("upgradeBox")?"error":wasPhase;
   if(upg.phase==="checking")upg.phase="idle"}
  updateUpgradeUi();
  cbs.forEach(function(f){try{f(latest)}catch(e){}})};
 var ctrl=null,timedOut=false;
 try{ctrl=new AbortController()}catch(e){}
 var timer=setTimeout(function(){
  timedOut=true;if(ctrl)try{ctrl.abort()}catch(e){}
  finish(null,"检查超时（15秒没回应）：网络太慢或服务器没反应，检查网络后重试。")},15000);
 var parseVer=function(t){
  var m=String(t).match(/name="app-version" content="v?([\d]+(?:\.[\d]+){1,3})"/);
  return m?"v"+m[1]:null};
 /* 只读文件头：Range 只要前8KB（版本号在文件头），服务器不支持 Range 时
    流式读到版本号就断开，不再整包1.5MB下载只为查个版本号 */
 fetch(location.pathname+"?upgrade-check="+Date.now(),
  {cache:"no-store",headers:{Range:"bytes=0-8191"},
   signal:ctrl?ctrl.signal:undefined})
 .then(function(r){
  if(!r.ok&&r.status!==206)throw new Error("http"+r.status);
  if(r.body&&r.body.getReader){
   var reader=r.body.getReader(),dec=null,buf="",read=0;
   try{dec=new TextDecoder()}catch(e){}
   var step=function(){
    return reader.read().then(function(res){
     if(res.done){
      var v=parseVer(buf);clearTimeout(timer);
      finish(v,v?null:"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。");
      return}
     read+=res.value.length;
     buf+=dec?dec.decode(res.value,{stream:true})
       :String.fromCharCode.apply(null,res.value);
     var v2=parseVer(buf);
     if(v2){clearTimeout(timer);
      try{reader.cancel()}catch(e){}
      finish(v2);return}
     if(read>262144){clearTimeout(timer);
      try{reader.cancel()}catch(e){}
      finish(null,"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。");
      return}
     return step()})};
   return step()}
  return r.text().then(function(t){
   clearTimeout(timer);
   var v=parseVer(t.slice(0,262144));
   finish(v,v?null:"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。")})})
 .catch(function(e){
  clearTimeout(timer);
  if(timedOut)return;
  finish(null,e&&/^http/.test(e.message)
   ?"服务器返回错误（"+e.message.replace("http","HTTP ")+"），稍后再试。"
   :"连不上服务器：检查网络后重试。")})}
var _upgDlCtrl=null,_upgHostTimer=null;
function upgradeFail(kind,msg){
 _upgrading=false;upg.phase="error";upg.errKind=kind;upg.error=msg;
 updateUpgradeUi();toast("升级没成功："+msg)}
function downloadLatest(attempt){
 var latest=upg.latest;
 upg.phase="downloading";upg.pct=0;upg.loaded=0;upg.total=0;upg.speed=0;
 _upgrading=true;updateUpgradeUi();
 var ctrl=null;
 try{ctrl=new AbortController()}catch(e){}
 _upgDlCtrl=ctrl;
 var started=Date.now(),lastUi=0,head="";
 var parseVer=function(t){
  var m=String(t).match(/name="app-version" content="v?([\d]+(?:\.[\d]+){1,3})"/);
  return m?"v"+m[1]:null};
 var verify=function(){
  var got=parseVer(head);
  _upgDlCtrl=null;
  if(got&&verCmp(got,latest)===0&&verCmp(got,APP_VERSION)>0){
   upg.phase="done";upg.pct=100;_upgrading=false;
   flushSave();updateUpgradeUi();
   toast("新版 "+got+" 下载完成，正在进入…");
   setTimeout(function(){
    location.replace(location.pathname+"?t="+Date.now())},700);
   return}
  if(attempt<1){downloadLatest(attempt+1);return}
  upgradeFail("download","下载到的还是 "+(got||"未知版本")+"，不是新版 "
   +latest+"，服务器缓存还没更新，稍后再点升级。")};
 fetch(location.pathname+"?upgrade-dl="+Date.now(),
  {cache:"no-store",signal:ctrl?ctrl.signal:undefined})
 .then(function(r){
  if(!r.ok)throw new Error("http"+r.status);
  upg.total=parseInt(r.headers.get("content-length"),10)||0;
  if(r.body&&r.body.getReader){
   var reader=r.body.getReader(),dec=null;
   try{dec=new TextDecoder()}catch(e){}
   var step=function(){
    return reader.read().then(function(res){
     if(res.done){upg.pct=100;updateUpgradeUi();verify();return}
     upg.loaded+=res.value.length;
     if(head.length<65536)
      head+=dec?dec.decode(res.value,{stream:true})
        :String.fromCharCode.apply(null,res.value.slice(0,8192));
     var el=(Date.now()-started)/1000;
     if(el>0.3)upg.speed=upg.loaded/el;
     if(upg.total)upg.pct=Math.min(99,upg.loaded/upg.total*100);
     else upg.pct=Math.min(95,upg.loaded/16000);
     if(Date.now()-lastUi>200){lastUi=Date.now();updateUpgradeUi()}
     return step()})};
   return step()}
  return r.text().then(function(t){
   head=t.slice(0,65536);upg.loaded=t.length;upg.pct=100;
   updateUpgradeUi();verify()})})
 .catch(function(e){
  _upgDlCtrl=null;
  if(e&&e.name==="AbortError"){
   _upgrading=false;upg.phase="available";updateUpgradeUi();
   toast("已取消下载");return}
  upgradeFail("download",e&&/^http/.test(e.message)
   ?"下载失败，服务器返回错误（"+e.message.replace("http","HTTP ")+"），重试一次。"
   :"下载中断：网络断了或太慢，检查网络后重试。")})}
function startUpgradeNow(){
 if(upg.phase==="downloading"||upg.phase==="waitingHost"
   ||upg.phase==="hostProgress"){toast("正在升级，别重复点");return}
 flushSave();
 if(isHostShell()){
  var sent=false;
  try{sent=hostBridge({type:"upgrade",action:"upgrade",
   version:APP_VERSION,latest:upg.latest||""})}catch(e){}
  if(!sent){
   upgradeFail("host","这个电脑版程序没接升级（通知发不出去）："
    +"请装新版安装包，或打开在线版升级。");return}
  _upgrading=true;upg.phase="waitingHost";upg.pct=0;upg.hostMsg="";
  updateUpgradeUi();
  clearTimeout(_upgHostTimer);
  _upgHostTimer=setTimeout(function(){
   if(upg.phase==="waitingHost")
    upgradeFail("host","电脑版程序12秒没回应：这个程序可能没接升级，"
     +"重试一次；一直这样就装新版安装包。")},12000);
  return}
 if(!upg.latest||verCmp(upg.latest,APP_VERSION)<=0){
  checkUpgrade(function(latest){
   if(latest&&verCmp(latest,APP_VERSION)>0)downloadLatest(0)});return}
 downloadLatest(0)}
function cancelUpgrade(){
 if(_upgDlCtrl)try{_upgDlCtrl.abort()}catch(e){}}
/* 电脑版程序进度回调：电脑版程序下载/安装时调用，升级窗实时显示 */
window.__upgradeAck=function(){
 if(upg.phase!=="waitingHost")return;
 clearTimeout(_upgHostTimer);
 upg.phase="hostProgress";upg.hostMsg="电脑版程序已收到，正在下载新版…";
 updateUpgradeUi()};
window.__upgradeProgress=function(pct,msg){
 if(upg.phase!=="waitingHost"&&upg.phase!=="hostProgress")return;
 clearTimeout(_upgHostTimer);
 upg.phase="hostProgress";
 upg.pct=Math.max(0,Math.min(100,parseFloat(pct)||0));
 if(msg)upg.hostMsg=String(msg);
 updateUpgradeUi()};
window.__upgradeDone=function(){
 if(upg.phase!=="waitingHost"&&upg.phase!=="hostProgress")return;
 clearTimeout(_upgHostTimer);
 _upgrading=false;upg.phase="done";upg.pct=100;
 updateUpgradeUi();
 toast("升级完成，正在进入新版…");
 /* 审计189 等IDB落盘再重载进新版 */
 (async function(){try{await flushSaveDone()}catch(e){}
  setTimeout(function(){location.reload()},300)})()};
window.__upgradeError=function(msg){
 if(upg.phase!=="waitingHost"&&upg.phase!=="hostProgress")return;
 clearTimeout(_upgHostTimer);
 upgradeFail("host","电脑版程序升级失败："+(msg||"程序没说原因")+"，重试一次。")};
window.addEventListener("message",function(e){
 var d=e&&e.data;
 if(!d||typeof d!=="object")return;
 if(d.type==="upgrade-ack")window.__upgradeAck();
 else if(d.type==="upgrade-progress")
  window.__upgradeProgress(d.percent,d.message);
 else if(d.type==="upgrade-done")window.__upgradeDone();
 else if(d.type==="upgrade-error")window.__upgradeError(d.message)});
try{if(window.chrome&&window.chrome.webview
  &&window.chrome.webview.addEventListener)
 window.chrome.webview.addEventListener("message",function(e){
  var d=e&&e.data;
  if(typeof d==="string"){try{d=JSON.parse(d)}catch(err){return}}
  if(!d||typeof d!=="object")return;
  if(d.type==="upgrade-ack")window.__upgradeAck();
  else if(d.type==="upgrade-progress")
   window.__upgradeProgress(d.percent,d.message);
  else if(d.type==="upgrade-done")window.__upgradeDone();
  else if(d.type==="upgrade-error")window.__upgradeError(d.message)})}catch(e){}
/* 自动检查：打开2.5秒后查一次，之后每30分钟查一次，
   切回窗口时距上次超过30分钟也查；只亮红点和按钮，不打扰营业 */
setTimeout(function(){checkUpgrade(null)},2500);
setInterval(function(){
 if(!document.hidden)checkUpgrade(null)},30*60*1000);
document.addEventListener("visibilitychange",function(){
 if(!document.hidden&&Date.now()-upg.checkedAt>30*60*1000)
  checkUpgrade(null)});
function doUpgrade(){openUpgradeModal()}
function runUpgradeCheck(){openUpgradeModal()}

/* 发光特效 36 种：[id,名称,模式,亮色,主光色]，自定义系统点选立即生效 */
var GLOW_STYLES=[
 ["gold-flow","金白流光","flow","#fff6dd","#ffd76a"],["champagne","香槟金呼吸","breathe","#ffe9b8","#c9a86a"],
 ["rose-gold","玫瑰金流光","flow","#ffd9c9","#f2a18c"],["ruby","红宝石霓虹","neon","#ffb3ab","#ff2d55"],
 ["flame-red","烈焰红","flame","#ffd76a","#ff3b1f"],["orange-fire","橙火跳动","flame","#ffe3a3","#ff7a1a"],
 ["amber","琥珀呼吸","breathe","#ffe1a8","#e08a1e"],["lemon","柠檬电光","electric","#fff9b0","#f5d90a"],
 ["lime","青柠星闪","sparkle","#e6ffb0","#8ee63a"],["jade-glow","翡翠呼吸","breathe","#b8ffd9","#00c853"],
 ["mint","薄荷流光","flow","#d9fff2","#2fe0b0"],["teal-neon","青绿霓虹","neon","#a8fff4","#00c2a8"],
 ["cyan-electric","青电闪烁","electric","#b8f6ff","#00d4ff"],["ice-blue","冰蓝冰晶","ice","#e3f6ff","#6ec6ff"],
 ["sky-flow","天蓝流光","flow","#d6ecff","#4da3ff"],["sapphire","蓝宝石霓虹","neon","#b8d4ff","#2f6bff"],
 ["violet","紫罗兰呼吸","breathe","#e3d0ff","#8b5cf6"],["purple-neon","紫电霓虹","neon","#e8c8ff","#b45cff"],
 ["pink-dream","粉紫梦幻","aurora","#ffd6f2","#ff6ec7"],["sakura","樱花粉流光","flow","#ffe3ef","#ff8fb8"],
 ["peach","蜜桃星闪","sparkle","#ffe8d6","#ffb37a"],["coral","珊瑚呼吸","breathe","#ffd9d0","#ff7a66"],
 ["rainbow-1","彩虹流光","rainbow","#ffd76a","#ff5a8a"],["rainbow-2","七彩星闪","sparkle","#a8fff4","#b45cff"],
 ["aurora-green","极光绿","aurora","#b8ffd9","#00e0a4"],["aurora-purple","极光紫","aurora","#d6c8ff","#7a5cff"],
 ["galaxy","星河蓝紫","sparkle","#c8d8ff","#6a7aff"],["star-gold","星光金闪","sparkle","#fff3b0","#ffc93a"],
 ["silver-ice","银白冰晶","ice","#ffffff","#b8c4d4"],["pearl","珍珠呼吸","breathe","#fff8ea","#d8c8a8"],
 ["gold-outline","描金边光","outline","#ffe9b8","#c9a86a"],["cyan-outline","描青边光","outline","#b8f6ff","#00b8d9"],
 ["pink-outline","描粉边光","outline","#ffd6f2","#ff4da6"],["green-outline","描绿边光","outline","#b8ffd9","#00a870"],
 ["douyin","抖音青红","electric","#25f4ee","#fe2c55"],["sunset","落日熔金","flame","#ffd76a","#ff6a3a"]];
function glowStyleById(id){return GLOW_STYLES.filter(function(g){return g[0]===id})[0]||null}
/* 灵动岛颜色模式：[id,名称,配色]，custom 用商家自选五色 */
var ISLAND_MODES=[
 ["none","无",{bg1:"#3a3a40",bg2:"#26262b",text:"#f5f1e6",dot:"#9a958a",glow:"transparent",border:"rgba(255,255,255,.14)"}],
 ["classic","经典黑金",{bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",glow:"#c9a86a",border:"rgba(255,255,255,.18)"}],
 ["status","跟随状态",{bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#ff5a1f",glow:"#ff5a1f",border:"rgba(255,255,255,.18)"}],
 ["white","白色简约",{bg1:"#ffffff",bg2:"#e8ecf1",text:"#191b20",dot:"#00a870",glow:"#a8b8cc",border:"rgba(20,21,25,.16)"}],
 ["rainbow","霓虹彩虹",{bg1:"#ff5a1f",bg2:"#b45cff",text:"#ffffff",dot:"#ffffff",glow:"#ff6ec7",border:"rgba(255,255,255,.35)"}],
 ["aurora","极光渐变",{bg1:"#0f3d3e",bg2:"#4da3ff",text:"#ffffff",dot:"#7affdd",glow:"#00c2a8",border:"rgba(255,255,255,.3)"}],
 ["flame","火焰橙红",{bg1:"#7a1a05",bg2:"#2b0800",text:"#ffe8d6",dot:"#ffd76a",glow:"#ff6a1f",border:"rgba(255,160,90,.5)"}],
 ["ice","冰蓝",{bg1:"#123a5c",bg2:"#06182b",text:"#e3f6ff",dot:"#a8e6ff",glow:"#4db8ff",border:"rgba(168,230,255,.45)"}],
 ["pink","粉紫梦幻",{bg1:"#5c1a4d",bg2:"#24081f",text:"#ffe3f4",dot:"#ff9ad9",glow:"#ff4da6",border:"rgba(255,154,217,.45)"}],
 ["jade","翡翠绿",{bg1:"#0a3d28",bg2:"#041a10",text:"#d9fff0",dot:"#5cffb0",glow:"#00c853",border:"rgba(92,255,176,.4)"}],
 ["gold","鎏金",{bg1:"#4d3a10",bg2:"#1a1204",text:"#fff3d6",dot:"#ffd76a",glow:"#e8b93a",border:"rgba(255,215,106,.55)"}],
 ["custom","自定义颜色",null]];
function islandCustomColors(){return Object.assign(
 {bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",glow:"#c9a86a",
  border:"rgba(255,255,255,.18)"},S.theme.islandColors||{})}
function islandColors(){var mode=S.theme.islandMode||"classic";
 if(mode==="custom")return islandCustomColors();
 var m=ISLAND_MODES.filter(function(x){return x[0]===mode})[0];
 return (m&&m[2])||ISLAND_MODES[0][2]}
/* 桌台小动物：就是动物，全身小动物；打扮是可选配饰，默认不戴 */
var ANIMAL_OUTFITS=[["none","无",""],["hat","礼帽","🎩"],["bow","蝴蝶结","🎀"],
 ["glasses","墨镜","🕶️"],["crown","皇冠","👑"],["scarf","围巾","🧣"],
 ["flower","花朵","🌸"],["cap","棒球帽","🧢"],["party","派对彩带","🎊"],
 ["tie","领带","👔"],["star","星星发夹","⭐"],["bell","铃铛","🔔"],
 ["gem","宝石","💎"]];
function animalOutfitById(id){return ANIMAL_OUTFITS.filter(function(x){return x[0]===id})[0]||ANIMAL_OUTFITS[0]}
function animalOutfitId(){return (S.theme&&S.theme.animalOutfit)||"none"}
function animalOutfitEmoji(){return animalOutfitById(animalOutfitId())[2]}
/* 表情图标统一一套：店名/模块/桌台动态表情共用，含动物和非动物（火/星/食物/酒/钱等） */
var EMOJI_ICON_PICK=["🔥","⭐","❤️","🍜","🍲","🥘","🌶️","🍺","🧋","☕","🎉","💰","👑","🐼","🐱","🐶","🐰","🦊","🐯","🦁","🍀","✨","🍗","🥟","🍣","🎂"];
var TABLE_EMOJI_NON_ANIMAL=["🔥","⭐","❤️","🍜","🍲","🥘","🌶️","🍺","🧋","☕","🎉","💰","👑","🍀","✨","🍗","🥟","🍣","🎂"];
function dressedAnimalHtml(e,cls,outfitId){var o=animalOutfitById(outfitId||animalOutfitId());
 if(TABLE_EMOJI_NON_ANIMAL.indexOf(e)>=0)o=ANIMAL_OUTFITS[0]; /* 非动物表情不戴动物配饰 */
 return '<span class="emo-wrap '+(cls||"")+'"><span class="emo">'+esc(e)+'</span>'
  +(o[2]?'<span class="emo-outfit of-'+o[0]+'" aria-hidden="true">'+o[2]+'</span>':"")+'</span>'}
/* 小助手：默认叫小助手，名字可在自定义系统或点开助手后改，存 S.theme.assistantName */
function assistantName(){var n=((S.theme&&S.theme.assistantName)||"").trim();
 if(!n||n==="AI管家")return "小助手";return n.slice(0,12)}
var ASSIST_NAME_COLORS=[["#d9b96f","金色"],["#ffffff","白色"],["#ff8fb3","粉色"],
 ["#7dd3fc","天蓝"],["#6ee7a0","绿色"],["#ffb86b","橙色"]];
function assistantNameColor(){var c=S.theme&&S.theme.assistantNameColor;
 return ASSIST_NAME_COLORS.some(function(x){return x[0]===c})?c:"#d9b96f"}
function assistantNameSize(){var n=parseInt(S.theme&&S.theme.assistantNameSize,10);
 return isFinite(n)?Math.max(13,Math.min(24,n)):16}
function assistantNameStyle(){return "color:"+assistantNameColor()
 +";font-size:"+assistantNameSize()+"px;font-weight:800"}
function assistantNameStyleHtml(){
 return '<div class="row" style="gap:8px;align-items:center;margin:8px 0">'
  +'<span class="muted">名字颜色</span>'
  +ASSIST_NAME_COLORS.map(function(c){
    return '<button data-act="assist-name-color" data-v="'+c[0]+'" title="'+c[1]
     +'" aria-label="名字颜色'+c[1]+'" style="width:34px;height:34px;border-radius:50%;cursor:pointer;'
     +'background:'+c[0]+';border:3px solid '
     +(assistantNameColor()===c[0]?"#fff":"rgba(255,255,255,.25)")+'"></button>'}).join("")
  +'<label class="f" style="margin:0"><span>名字字号 <b id="assist-name-size-val">'
  +assistantNameSize()+'</b></span>'
  +'<input type="range" min="13" max="24" step="1" value="'+assistantNameSize()
  +'" aria-label="名字字号" oninput="assistNameSizePreview(this.value)"'
  +' onchange="assistNameSizeSave(this.value)"></label>'
  +'<span id="assist-name-preview" style="background:#141519;padding:6px 14px;border-radius:999px;'
  +assistantNameStyle()+'">'+esc(assistantName())+'</span></div>'}
window.assistNameSizePreview=function(v){
 var el=document.getElementById("assist-name-preview");
 if(el)el.style.fontSize=v+"px";
 var val=document.getElementById("assist-name-size-val");if(val)val.textContent=v};
window.assistNameSizeSave=function(v){
 if(!S.theme)S.theme={};S.theme.assistantNameSize=parseInt(v,10)||16;
 save();applyCat();toast("名字字号已保存："+assistantNameSize())};
/* 小助手动物：猫/狗/兔/熊猫/狐狸/熊/猪/企鹅/虎，全身 SVG 共用 cat-* 类名，
   眨眼摇尾抖耳溜达表情打扮动画全部沿用；选择存 S.theme.assistantAnimal */
var ASSIST_ANIMALS=[["cat","小猫"],["dog","小狗"],["rabbit","小兔子"],["panda","熊猫"],
 ["fox","小狐狸"],["bear","小熊"],["pig","小猪"],["penguin","小企鹅"],["tiger","小老虎"]];
function assistantAnimalId(){var id=S.theme&&S.theme.assistantAnimal;
 return ASSIST_ANIMALS.some(function(a){return a[0]===id})?id:"cat"}
function assistantAnimalName(id){var a=ASSIST_ANIMALS.filter(function(x){return x[0]===id})[0];
 return a?a[1]:"小猫"}
function assistantAnimalSvg(id){
 var C={
  cat:{b:"#f59a23",d:"#b45f06",belly:"#fff3dd",inner:"#ffb3ab",nose:"#e56b7a",ear:"point",tail:"cat"},
  dog:{b:"#d29a5b",d:"#8a5a2b",belly:"#fff1dc",inner:"#8a5a2b",nose:"#33302c",ear:"floppy",tail:"dog"},
  rabbit:{b:"#f4f1ea",d:"#b3aa9c",belly:"#ffffff",inner:"#ffb3c8",nose:"#e56b7a",ear:"long",tail:"puff"},
  panda:{b:"#ffffff",d:"#2b2b30",belly:"#ffffff",inner:"#2b2b30",nose:"#2b2b30",ear:"roundblack",tail:"puff",body:"#33333a",limb:"#2b2b30"},
  fox:{b:"#ef7d2e",d:"#b34d12",belly:"#fff6ea",inner:"#7a3d04",nose:"#33302c",ear:"point",tail:"fox"},
  bear:{b:"#a9743f",d:"#6e451f",belly:"#f3ddba",inner:"#e8c39a",nose:"#33302c",ear:"round",tail:"puff"},
  pig:{b:"#ffb7c9",d:"#d97b96",belly:"#ffe3ec",inner:"#ff8fab",nose:"#e56b8a",ear:"fold",tail:"curly"},
  penguin:{b:"#33404f",d:"#1d2733",belly:"#ffffff",inner:"#33404f",nose:"#f59a23",ear:"none",tail:"none",body:"#33404f",limb:"#26313e",face:"#ffffff"},
  tiger:{b:"#f59a23",d:"#8a4b06",belly:"#fff6ea",inner:"#ffb3ab",nose:"#e56b7a",ear:"round",tail:"cat"}
 }[id]||{};
 var body=C.body||C.b,limb=C.limb||C.b;
 var tail="";
 if(C.tail==="cat")tail='<g class="cat-tail"><path d="M68 78 q24 2 22 -16 q-1 -11 -10 -13" fill="none" stroke="'+C.b+'" stroke-width="9" stroke-linecap="round"/><path d="M68 78 q24 2 22 -16 q-1 -11 -10 -13" fill="none" stroke="'+C.d+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="4 9" opacity=".5"/></g>';
 else if(C.tail==="dog")tail='<g class="cat-tail"><path d="M66 80 q22 -2 24 -18" fill="none" stroke="'+C.b+'" stroke-width="10" stroke-linecap="round"/><circle cx="90" cy="60" r="6" fill="'+C.belly+'"/></g>';
 else if(C.tail==="fox")tail='<g class="cat-tail"><path d="M64 82 q28 4 27 -20 q-1 -14 -13 -16 q8 16 -4 24 q-6 4 -10 12z" fill="'+C.b+'" stroke="'+C.d+'" stroke-width="2"/><path d="M78 46 q13 2 13 16 q0 8 -5 13 q-6 -9 -8 -29z" fill="#fff6ea"/></g>';
 else if(C.tail==="puff")tail='<g class="cat-tail"><circle cx="72" cy="80" r="9" fill="'+(id==="panda"?"#ffffff":C.belly)+'" stroke="'+C.d+'" stroke-width="2"/></g>';
 else if(C.tail==="curly")tail='<g class="cat-tail"><path d="M68 78 q14 0 12 -8 q-2 -7 -8 -5 q-5 2 -2 7" fill="none" stroke="'+C.d+'" stroke-width="4" stroke-linecap="round"/></g>';
 var ears="";
 if(C.ear==="point")ears='<path class="cat-ear-l" d="M30 30 L25 9 L45 20 Z" fill="'+C.b+'" stroke="'+C.d+'" stroke-width="2" stroke-linejoin="round"/><path class="cat-ear-r" d="M66 30 L71 9 L52 20 Z" fill="'+C.b+'" stroke="'+C.d+'" stroke-width="2" stroke-linejoin="round"/><path d="M32 25 L29 15 L40 20 Z" fill="'+C.inner+'"/><path d="M64 25 L67 15 L56 20 Z" fill="'+C.inner+'"/>';
 else if(C.ear==="floppy")ears='<ellipse class="cat-ear-l" cx="25" cy="38" rx="9" ry="17" fill="'+C.inner+'" transform="rotate(14 25 38)"/><ellipse class="cat-ear-r" cx="71" cy="38" rx="9" ry="17" fill="'+C.inner+'" transform="rotate(-14 71 38)"/>';
 else if(C.ear==="long")ears='<g class="cat-ear-l"><ellipse cx="37" cy="14" rx="7" ry="17" fill="'+C.b+'" stroke="'+C.d+'" stroke-width="2" transform="rotate(-9 37 14)"/><ellipse cx="37" cy="15" rx="3.4" ry="12" fill="'+C.inner+'" transform="rotate(-9 37 15)"/></g><g class="cat-ear-r"><ellipse cx="59" cy="14" rx="7" ry="17" fill="'+C.b+'" stroke="'+C.d+'" stroke-width="2" transform="rotate(9 59 14)"/><ellipse cx="59" cy="15" rx="3.4" ry="12" fill="'+C.inner+'" transform="rotate(9 59 15)"/></g>';
 else if(C.ear==="round"||C.ear==="roundblack"){var ef=C.ear==="roundblack"?"#2b2b30":C.b;
  ears='<circle class="cat-ear-l" cx="29" cy="24" r="10" fill="'+ef+'" stroke="'+C.d+'" stroke-width="2"/><circle class="cat-ear-r" cx="67" cy="24" r="10" fill="'+ef+'" stroke="'+C.d+'" stroke-width="2"/><circle cx="29" cy="24" r="4.6" fill="'+C.inner+'"/><circle cx="67" cy="24" r="4.6" fill="'+C.inner+'"/>'}
 else if(C.ear==="fold")ears='<path class="cat-ear-l" d="M27 28 q-4 -12 8 -13 q10 0 9 10 q-8 5 -17 3z" fill="'+C.b+'" stroke="'+C.d+'" stroke-width="2"/><path class="cat-ear-r" d="M69 28 q4 -12 -8 -13 q-10 0 -9 10 q8 5 17 3z" fill="'+C.b+'" stroke="'+C.d+'" stroke-width="2"/><path d="M31 24 q-1 -6 5 -6 M65 24 q1 -6 -5 -6" stroke="'+C.inner+'" stroke-width="3" fill="none" stroke-linecap="round"/>';
 var headFill=C.face||C.b;
 var extra="";
 if(id==="dog")extra='<ellipse cx="60" cy="31" rx="10" ry="8" fill="'+C.inner+'" opacity=".55"/>';
 if(id==="panda")extra='<ellipse cx="38" cy="37" rx="7.5" ry="9.5" fill="#2b2b30" transform="rotate(-18 38 37)"/><ellipse cx="58" cy="37" rx="7.5" ry="9.5" fill="#2b2b30" transform="rotate(18 58 37)"/>';
 if(id==="fox")extra='<path d="M26 40 q4 14 22 17 q18 -3 22 -17 q-10 5 -22 5 q-12 0 -22 -5z" fill="#fff6ea"/>';
 if(id==="tiger")extra='<path d="M38 21 q2 5 0 8 M48 20 q0 5 0 8 M58 21 q-2 5 0 8 M27 34 l7 2 M69 34 l-7 2" stroke="#33302c" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
 if(id==="cat")extra='<path d="M40 22 q2 4 0 7 M48 20.5 q0 4.5 0 7.5 M56 22 q-2 4 0 7" stroke="'+C.d+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
 var muzzle=(id==="penguin")?"":'<ellipse cx="48" cy="48" rx="13" ry="8.5" fill="'+C.belly+'"/>';
 var noseMouth;
 if(id==="pig")noseMouth='<ellipse cx="48" cy="46" rx="8.5" ry="6.5" fill="#ffc9d9" stroke="'+C.d+'" stroke-width="2"/><ellipse cx="44.8" cy="46" rx="1.7" ry="2.6" fill="'+C.d+'"/><ellipse cx="51.2" cy="46" rx="1.7" ry="2.6" fill="'+C.d+'"/><path d="M43 55 q5 3.5 10 0" class="cat-mouth-normal" stroke="'+C.d+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
 else if(id==="penguin")noseMouth='<path d="M42 45 h12 l-6 7 z" fill="#f59a23" stroke="#c9740a" stroke-linejoin="round"/><path d="M43 54 q5 3 10 0" class="cat-mouth-normal" stroke="'+C.d+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
 else noseMouth='<path d="M43.5 44 h9 l-4.5 5 z" fill="'+C.nose+'" stroke="'+C.d+'" stroke-linejoin="round"/><path d="M48 49 q0 3.5 -5 3.5 M48 49 q0 3.5 5 3.5" class="cat-mouth-normal" stroke="'+C.d+'" stroke-width="2" fill="none" stroke-linecap="round"/>'
  +(id==="rabbit"?'<rect x="44.5" y="52" width="7" height="6" rx="1.5" fill="#fff" stroke="'+C.d+'" stroke-width="1.4"/><path d="M48 52 v6" stroke="'+C.d+'" stroke-width="1.2"/>':"");
 var whisk=(id==="cat"||id==="rabbit"||id==="tiger")
  ?'<path d="M20 44 l11 2 M21 51 l11 -1 M76 44 l-11 2 M75 51 l-11 -1" stroke="rgba(90,60,30,.5)" stroke-width="1.6" stroke-linecap="round"/>':"";
 var footFill=id==="penguin"?"#f59a23":limb;
 return '<svg class="cat-body" viewBox="0 0 96 96" aria-hidden="true">'
  +'<ellipse cx="48" cy="90" rx="30" ry="5" fill="rgba(0,0,0,.28)"/>'+tail
  +'<path d="M28 88 q-4 -26 6 -38 q6 -8 14 -8 q8 0 14 8 q10 12 6 38 q-20 5 -40 0z" fill="'+body+'" stroke="'+C.d+'" stroke-width="2"/>'
  +'<ellipse cx="48" cy="72" rx="12" ry="16" fill="'+C.belly+'"/>'
  +'<ellipse class="cat-foot-l" cx="38" cy="89" rx="'+(id==="rabbit"?10:8)+'" ry="4.5" fill="'+footFill+'" stroke="'+C.d+'" stroke-width="1.8"/>'
  +'<ellipse class="cat-foot-r" cx="58" cy="89" rx="'+(id==="rabbit"?10:8)+'" ry="4.5" fill="'+footFill+'" stroke="'+C.d+'" stroke-width="1.8"/>'
  +'<ellipse class="cat-paw-l" cx="24" cy="84" rx="8" ry="'+(id==="penguin"?12:6)+'" fill="'+limb+'" stroke="'+C.d+'" stroke-width="1.8"'+(id==="penguin"?' transform="rotate(18 24 84)"':"")+'/>'
  +'<ellipse class="cat-paw-r" cx="72" cy="84" rx="8" ry="'+(id==="penguin"?12:6)+'" fill="'+limb+'" stroke="'+C.d+'" stroke-width="1.8"'+(id==="penguin"?' transform="rotate(-18 72 84)"':"")+'/>'
  +'<g class="cat-head">'+ears
  +'<ellipse cx="48" cy="38" rx="23" ry="19" fill="'+headFill+'" stroke="'+C.d+'" stroke-width="2"/>'
  +extra+muzzle
  +'<g class="cat-eye-open"><g class="cat-eyes"><ellipse cx="39" cy="36" rx="5" ry="5.6" fill="#fff"/><ellipse cx="57" cy="36" rx="5" ry="5.6" fill="#fff"/><circle cx="40" cy="38" r="2.3" fill="#191b20"/><circle cx="56" cy="38" r="2.3" fill="#191b20"/><circle cx="40.8" cy="37.2" r=".8" fill="#fff"/><circle cx="56.8" cy="37.2" r=".8" fill="#fff"/></g></g>'
  +'<g class="cat-eye-closed"><path d="M34 37 q5 4 10 0 M52 37 q5 4 10 0" stroke="'+C.d+'" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>'
  +noseMouth+whisk
  +'<g class="cat-cheeks"><ellipse cx="32.5" cy="46" rx="4.6" ry="2.8" fill="#ff9d9d" opacity=".8"/><ellipse cx="63.5" cy="46" rx="4.6" ry="2.8" fill="#ff9d9d" opacity=".8"/></g>'
  +'<g class="cat-eye-happy"><path d="M34 38.5 q5 -5.5 10 0 M52 38.5 q5 -5.5 10 0" stroke="'+C.d+'" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>'
  +'<g class="cat-brow-busy"><path d="M34 28.5 l9.5 3.5 M62 28.5 l-9.5 3.5" stroke="'+C.d+'" stroke-width="2.6" stroke-linecap="round"/></g>'
  +'<g class="cat-brow-surprised"><path d="M33.5 27.5 q5.5 -3.5 11 0 M51.5 27.5 q5.5 -3.5 11 0" stroke="'+C.d+'" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>'
  +'<path class="cat-sweat" d="M74 20 q5.5 7.5 0 11 q-5.5 -3.5 0 -11z" fill="#6fc3ff" stroke="#3d8fd1" stroke-width="1.4"/>'
  +'<g class="cat-mouth-happy"><path d="M40.5 50 q7.5 8 15 0 q-1.6 8 -7.5 8 q-5.9 0 -7.5 -8z" fill="#8a3b2e"/><path d="M44 55 q4 2.6 8 0 q-1 3.4 -4 3.4 q-3 0 -4 -3.4z" fill="#ff8fa0"/></g>'
  +'<g class="cat-mouth-talk"><ellipse cx="48" cy="53" rx="3.7" ry="4.8" fill="#8a3b2e"/><ellipse cx="48" cy="55.2" rx="2.4" ry="1.9" fill="#ff8fa0"/></g>'
  +'<g class="cat-mouth-surprised"><ellipse cx="48" cy="53.5" rx="3.3" ry="4.2" fill="#8a3b2e"/></g>'
  +'<path class="cat-mouth-busy" d="M43 53 q5 -2.4 10 0" stroke="'+C.d+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
  +'</g></svg>'}

/* 小助手状态：auto 自动轮换（活动25秒/休息15秒），active 一直活动，rest 一直休息，off 关闭隐藏 */
function catState(){var m=(S.theme&&S.theme.catMode)||"auto";
 if(m==="off")return "off";
 if(m==="active"||m==="rest")return m;
 return (Math.floor(Date.now()/1000)%40)<25?"active":"rest"}
/* 小助手拖动：移动超过 7px 算拖动（不打开对话），没移动算轻点（打开对话）；
   松手贴最近的左/右边，上下避开顶部栏与底部按钮，位置存 S.theme.catPos 长期保存。 */
var _catDrag=null,_catSuppressClick=false;
function catFabZoom(fab){var z=parseFloat(getComputedStyle(fab).zoom);return z>0?z:1}
function catPosBounds(fab){var r=fab.getBoundingClientRect();
 var bottomReserve=18;
 var topEl=document.getElementById("top");
 var minY=topEl?Math.max(74,Math.round(topEl.getBoundingClientRect().bottom)+8):74;
 var maxY=Math.max(minY,window.innerHeight-r.height-bottomReserve);
 return{w:r.width,h:r.height,minY:minY,maxY:maxY,
  maxX:Math.max(8,window.innerWidth-r.width-8)}}
function catSetPos(fab,x,y){var z=catFabZoom(fab);
 fab.style.left=(x/z)+"px";fab.style.top=(y/z)+"px";
 /* right/bottom 必须带 !important：营业页 CSS 有 bottom:!important，
    普通 inline auto 压不过它，top+bottom 同时生效会把胶囊拉成竖长黑条 */
 fab.style.setProperty("right","auto","important");
 fab.style.setProperty("bottom","auto","important");
 fab.classList.toggle("cat-left",x+r0(fab)/2<window.innerWidth/2);
 function r0(f){return f.getBoundingClientRect().width}}
/* 小助手溜达：沿界面四边走（避开顶部栏、底部办会员/到顶到底按钮），走一段停下休息，
   休息完可能转身反方向走；尾巴爪子走动动画见 CSS。开关 S.theme.catWander，默认开；
   休息状态/低配/关动态/弹窗打开时暂停，拖动后停 8 秒再溜达。 */
var _catWander={s:null,dir:1,left:0,restUntil:0,pauseUntil:0,last:0,face:1,state:""};
function catWanderOn(){
 /* 安卓停溜达省电（老公2026-12-21 没必要效果都去掉），小助手静止可点 */
 if(isAndroidApp())return false;
 return !!(S.theme&&S.theme.catWander===true)&&catState()==="active"}
function catWanderBounds(fab){var b=catPosBounds(fab);
 return{minX:8,maxX:b.maxX,minY:b.minY,
  maxY:Math.max(b.minY,window.innerHeight-b.h-128)}}
function catWanderPoint(bd,s){
 var w=Math.max(0,bd.maxX-bd.minX);if(w<=0)return{x:bd.minX,y:bd.maxY};
 var t=((s%(2*w))+2*w)%(2*w);
 return{x:bd.minX+(t<w?t:2*w-t),y:bd.maxY}}
function catWanderSnap(fab,bd){
 var r=fab.getBoundingClientRect();
 _catWander.s=Math.min(Math.max(r.left-bd.minX,0),Math.max(0,bd.maxX-bd.minX))}
function catWanderStatus(txt){
 if(_catWander.state===txt)return;_catWander.state=txt;
 var cs=document.getElementById("catStatus");
 if(cs&&txt)cs.textContent=txt}
function catWanderTick(fab){
 var now=Date.now(),dt=Math.min(200,now-(_catWander.last||now));_catWander.last=now;
 var mask=document.getElementById("mask");
 var paused=!catWanderOn()||document.hidden||(_catDrag&&_catDrag.moved)
  ||document.getElementById("guideCard")
  ||(mask&&mask.classList.contains("show"))
  ||getComputedStyle(fab).display==="none";
 if(paused){fab.classList.remove("cat-walking");return}
 if(now<_catWander.pauseUntil){fab.classList.remove("cat-walking");
  catWanderStatus("歇一会 · 点我问问题");return}
 if(now<_catWander.restUntil){fab.classList.remove("cat-walking");
  catWanderStatus("休息中 · 点我唤醒");return}
 var bd=catWanderBounds(fab);
 if(_catWander.s==null)catWanderSnap(fab,bd);
 if(_catWander.left<=0){
  _catWander.left=260+Math.random()*440;
  if(Math.random()<0.35)_catWander.dir*=-1}
 var step=58*dt/1000;
 _catWander.s+=_catWander.dir*step;_catWander.left-=step;
 var pt=catWanderPoint(bd,_catWander.s),prev=catWanderPoint(bd,_catWander.s-_catWander.dir*step);
 if(pt.x>prev.x+0.01)_catWander.face=1;
 else if(pt.x<prev.x-0.01)_catWander.face=-1;
 fab.classList.toggle("cat-face-left",_catWander.face<0);
 fab.classList.add("cat-walking");
 catSetPos(fab,pt.x,pt.y);
 catWanderStatus("溜达中 · 点我问问题");
 if(_catWander.left<=0){
  _catWander.restUntil=now+2500+Math.random()*2500;
  fab.classList.remove("cat-walking");
  catWanderStatus("休息中 · 点我唤醒")}}
function initCatWander(fab){if(fab._wanderBound)return;fab._wanderBound=true;
 setInterval(function(){catWanderTick(fab)},50)}
function applyCatPos(fab){if(_catDrag&&_catDrag.moved)return;
 /* 坏位置自愈：胶囊被拉长/拉宽（旧版保存或 top+bottom 同生效）时清掉尺寸与定位重排 */
 var _r=fab.getBoundingClientRect();
 if(_r.height>150||_r.width>300){
  ["left","top","right","bottom","width","height"].forEach(function(p){fab.style.removeProperty(p)})}
 if(catWanderOn()&&_catWander.s!=null)return;
 var pos=S.theme&&S.theme.catPos;
 if(!pos||(pos.side!=="left"&&pos.side!=="right")){
  ["left","top","right","bottom","width","height"].forEach(function(p){fab.style.removeProperty(p)});
  fab.classList.remove("cat-left");return}
 var b=catPosBounds(fab);
 var x=pos.side==="left"?8:b.maxX;
 var y=Math.max(b.minY,window.innerHeight-b.h-128);
 catSetPos(fab,x,y)}
function initCatDrag(fab){if(fab._dragBound)return;fab._dragBound=true;
 fab.addEventListener("click",function(e){
  if(_catSuppressClick){_catSuppressClick=false;
   e.preventDefault();e.stopPropagation()}},true);
 fab.addEventListener("pointerdown",function(e){
  if(e.button!=null&&e.button!==0)return;
  var r=fab.getBoundingClientRect();
  _catDrag={id:e.pointerId,sx:e.clientX,sy:e.clientY,
   ox:r.left,oy:r.top,moved:false};
  try{fab.setPointerCapture(e.pointerId)}catch(err){}});
 fab.addEventListener("pointermove",function(e){
  if(!_catDrag||e.pointerId!==_catDrag.id)return;
  var dx=e.clientX-_catDrag.sx,dy=e.clientY-_catDrag.sy;
  if(!_catDrag.moved&&Math.hypot(dx,dy)<7)return;
  if(!_catDrag.moved){_catDrag.moved=true;
   fab.classList.add("cat-dragging");fab.classList.remove("cat-snap")}
  var b=catPosBounds(fab);
  var x=Math.min(b.maxX,Math.max(8,_catDrag.ox+dx));
  var y=Math.min(b.maxY,Math.max(b.minY,_catDrag.oy+dy));
  catSetPos(fab,x,y);e.preventDefault()});
 function endDrag(e){if(!_catDrag||e.pointerId!==_catDrag.id)return;
  var moved=_catDrag.moved;_catDrag=null;
  fab.classList.remove("cat-dragging");
  if(!moved)return;
  _catSuppressClick=true;
  setTimeout(function(){_catSuppressClick=false},350);
  var r=fab.getBoundingClientRect(),b=catPosBounds(fab);
  var side=r.left+r.width/2<window.innerWidth/2?"left":"right";
  var x=side==="left"?8:b.maxX;
  var y=Math.max(b.minY,window.innerHeight-b.h-128);
  fab.classList.add("cat-snap");catSetPos(fab,x,y);
  setTimeout(function(){fab.classList.remove("cat-snap")},320);
  S.theme.catPos={side:side,yr:y/Math.max(1,window.innerHeight)};
  _catWander.s=null;_catWander.pauseUntil=Date.now()+8000;
  fab.classList.remove("cat-walking");
  save();toast(assistantName()+"已贴"+(side==="left"?"左":"右")+"边，位置已保存"
   +(catWanderOn()?"，歇一会再溜达":""))}
 fab.addEventListener("pointerup",endDrag);
 fab.addEventListener("pointercancel",endDrag);
 /* 窗外松手也要收尾贴边，否则 top 停在拖动处与 bottom 同生效拉长 */
 window.addEventListener("pointerup",endDrag);
 window.addEventListener("pointercancel",endDrag);
 window.addEventListener("resize",function(){applyCatPos(fab)})}
function applyCat(){var fab=$("#aiFab");if(!fab)return;
 var aid=assistantAnimalId();
 if(fab.dataset.animal!==aid){var oldSvg=fab.querySelector("svg.cat-body");
  if(oldSvg){if(!window._assistCatSvg)window._assistCatSvg=oldSvg.outerHTML;
   oldSvg.outerHTML=aid==="cat"?window._assistCatSvg:assistantAnimalSvg(aid)}
  fab.dataset.animal=aid}
 initCatDrag(fab);initCatWander(fab);applyCatPos(fab);
 var st=catState();
 fab.classList.toggle("cat-rest",st==="rest");
 fab.classList.toggle("cat-active",st==="active");
 document.body.classList.toggle("cat-off",st==="off");
 var cn=$("#catName");if(cn){cn.textContent=assistantName();cn.style.color=assistantNameColor();cn.style.fontSize=assistantNameSize()+"px"}
 fab.setAttribute("aria-label",assistantName());
 var co=$("#catOutfit");
 if(co){co.textContent=animalOutfitEmoji();co.className="cat-outfit of-"+animalOutfitId()}
 var now=Date.now(),expr="";
 if(st!=="rest"){
  if(window._catTalkUntil>now)expr="talk";
  else if(window._catSurpriseUntil>now)expr="surprised";
  else if(window._catHappyUntil>now)expr="happy";
  else{var busyN=0;try{busyN=S.tables.filter(function(t){
     return t.status==="busy"||t.status==="prebill"}).length}catch(e){}
   if(busyN>=4||(S.tables.length&&busyN/S.tables.length>=0.6))expr="busy";
   else if(Math.floor(now/6000)%4===0)expr="happy"}}
 ["happy","busy","talk","surprised"].forEach(function(x){
  fab.classList.toggle("expr-"+x,expr===x)});
 var cs=$("#catStatus");
 if(cs)cs.textContent=st==="rest"?"休息中 · 点我唤醒"
  :expr==="talk"?"说话中 · 点我问问题"
  :expr==="busy"?"忙碌中 · 点我帮忙"
  :expr==="surprised"?"吓一跳 · 点我看看"
  :expr==="happy"?"开心 · 点我问问题"
  :"轻点问问题 · 可拖动";
 _catWander.state="";
 var bb=$("#catBubble");
 if(bb){bb.textContent=st==="rest"?"休息中":"";
  bb.style.display=bb.textContent?"":"none"}}
/* 壁纸库20张10类：CSS渐变纹理生成，张张构图色调不同，不引外网图 */
var EDGE_WALLPAPERS=[["edge01","黑金·金线暗纹","repeating-linear-gradient(45deg,rgba(201,168,106,.28) 0 2px,transparent 2px 26px),repeating-linear-gradient(-45deg,rgba(201,168,106,.14) 0 1px,transparent 1px 26px),linear-gradient(150deg,#26221a,#141519 60%,#1d1a13)"],["edge02","黑金·鎏金波浪","repeating-radial-gradient(420px 120px at 50% 118%,rgba(255,205,110,.55) 0 8px,transparent 8px 42px),radial-gradient(520px 220px at 88% -12%,rgba(255,220,150,.75),transparent 60%),linear-gradient(160deg,#4a3a20,#171512 58%,#2a2012)"],["edge03","米色·宣纸纹","repeating-linear-gradient(0deg,rgba(169,124,63,.07) 0 1px,transparent 1px 5px),repeating-linear-gradient(90deg,rgba(169,124,63,.05) 0 1px,transparent 1px 7px),radial-gradient(700px 420px at 50% 0,rgba(255,252,240,.9),transparent 70%),linear-gradient(160deg,#f8f1de,#efe3c8)"],["edge04","米色·亚麻格纹","repeating-linear-gradient(0deg,rgba(140,110,70,.20) 0 10px,transparent 10px 20px),repeating-linear-gradient(90deg,rgba(140,110,70,.16) 0 10px,transparent 10px 20px),linear-gradient(150deg,#f3ead6,#e7d9bc)"],["edge05","山水·青绿远山","linear-gradient(168deg,transparent 46%,rgba(38,110,96,.55) 47% 62%,transparent 63%),linear-gradient(192deg,transparent 54%,rgba(24,84,78,.75) 55% 74%,transparent 75%),linear-gradient(180deg,#dff3ec 0%,#a8d8c8 52%,#5f9c8a 100%)"],["edge06","山水·水墨云雾","linear-gradient(168deg,transparent 52%,rgba(52,58,66,.55) 53% 70%,transparent 71%),linear-gradient(196deg,transparent 62%,rgba(38,44,52,.70) 63% 84%,transparent 85%),radial-gradient(460px 150px at 24% 26%,rgba(70,76,86,.40),transparent 68%),linear-gradient(170deg,#f6f6f2,#dde0da 58%,#bcc2bb)"],["edge07","几何·金色菱格","repeating-linear-gradient(45deg,rgba(169,124,63,.35) 0 2px,transparent 2px 34px),repeating-linear-gradient(-45deg,rgba(169,124,63,.35) 0 2px,transparent 2px 34px),linear-gradient(150deg,#fbf6ea,#f0e2c4)"],["edge08","几何·深灰人字纹","repeating-linear-gradient(45deg,#3c4048 0 18px,#2c2f36 18px 36px),repeating-linear-gradient(-45deg,rgba(255,255,255,.10) 0 18px,transparent 18px 36px)"],["edge09","木纹·胡桃木","repeating-linear-gradient(92deg,rgba(46,26,14,.55) 0 3px,transparent 3px 15px),repeating-linear-gradient(88deg,rgba(255,214,170,.16) 0 2px,transparent 2px 23px),linear-gradient(90deg,#6b4226,#8a5a34 45%,#5d3a20 80%,#7a4e2c)"],["edge10","木纹·浅橡木","repeating-linear-gradient(91deg,rgba(150,105,58,.35) 0 2px,transparent 2px 19px),repeating-linear-gradient(89deg,rgba(255,246,224,.5) 0 3px,transparent 3px 31px),linear-gradient(90deg,#dec39a,#ecd9b4 50%,#d8ba8c)"],["edge11","石纹·白大理石","linear-gradient(115deg,transparent 30%,rgba(120,128,140,.50) 31%,transparent 33%),linear-gradient(72deg,transparent 52%,rgba(150,140,120,.45) 53%,transparent 55%),linear-gradient(160deg,transparent 68%,rgba(120,128,140,.40) 69%,transparent 71%),linear-gradient(40deg,transparent 82%,rgba(160,150,130,.38) 83%,transparent 85%),linear-gradient(150deg,#fdfcf9,#eceae4 60%,#f7f5ef)"],["edge12","石纹·青石板","repeating-linear-gradient(0deg,rgba(0,0,0,.50) 0 3px,transparent 3px 46px),repeating-linear-gradient(90deg,rgba(0,0,0,.50) 0 3px,transparent 3px 68px),radial-gradient(420px 260px at 30% 20%,rgba(170,195,205,.35),transparent 65%),linear-gradient(155deg,#55646e,#333d44 60%,#46545e)"],["edge13","星空·银河深空","radial-gradient(2px 2px at 12% 22%,#fff,transparent),radial-gradient(2px 2px at 34% 68%,#ffe9b8,transparent),radial-gradient(1.5px 1.5px at 58% 18%,#fff,transparent),radial-gradient(2.5px 2.5px at 78% 44%,#cfe4ff,transparent),radial-gradient(1.5px 1.5px at 90% 76%,#fff,transparent),radial-gradient(700px 260px at 50% 108%,rgba(120,90,220,.55),transparent 65%),linear-gradient(170deg,#0b1026,#1b2350 58%,#0d1433)"],["edge14","星空·紫夜极光","linear-gradient(105deg,transparent 18%,rgba(64,255,190,.45) 36%,rgba(90,160,255,.35) 52%,rgba(200,110,255,.42) 70%,transparent 86%),radial-gradient(2px 2px at 20% 16%,#fff,transparent),radial-gradient(2px 2px at 72% 24%,#fff,transparent),linear-gradient(180deg,#160f33,#2a1650 60%,#120c28)"],["edge15","绿植·竹影清风","repeating-linear-gradient(90deg,rgba(34,110,62,.50) 0 9px,transparent 9px 64px),radial-gradient(300px 140px at 84% 12%,rgba(120,200,130,.55),transparent 68%),radial-gradient(260px 120px at 10% 88%,rgba(90,170,100,.45),transparent 68%),linear-gradient(165deg,#eef7e6,#cfe8c4 60%,#a9d19a)"],["edge16","绿植·抹茶田园","radial-gradient(90px 90px at 82% 20%,rgba(255,244,190,.95),transparent 70%),radial-gradient(680px 260px at 50% 122%,rgba(70,135,58,.85),transparent 66%),radial-gradient(480px 200px at -6% 108%,rgba(120,180,88,.75),transparent 64%),linear-gradient(180deg,#f8fcec,#e2f2c9 52%,#b7da9c)"],["edge17","日落·暖橙晚霞","radial-gradient(190px 190px at 50% 66%,rgba(255,236,180,.95),rgba(255,170,80,.55) 55%,transparent 72%),linear-gradient(180deg,#7a4a8c 0%,#d96a6a 42%,#f59a52 72%,#f7c873 100%)"],["edge18","日落·红枫秋意","radial-gradient(26px 18px at 14% 24%,rgba(196,52,38,.75),transparent 70%),radial-gradient(32px 22px at 82% 18%,rgba(220,90,40,.70),transparent 70%),radial-gradient(24px 16px at 64% 78%,rgba(180,40,34,.65),transparent 70%),radial-gradient(28px 20px at 28% 84%,rgba(232,130,52,.65),transparent 70%),linear-gradient(160deg,#fbeed9,#f3d3a4 58%,#e8b57e)"],["edge19","夜幕·深蓝灯火","radial-gradient(3px 4px at 16% 72%,rgba(255,214,140,.95),transparent),radial-gradient(3px 4px at 38% 60%,rgba(255,214,140,.9),transparent),radial-gradient(3px 4px at 61% 78%,rgba(255,200,120,.95),transparent),radial-gradient(3px 4px at 84% 64%,rgba(255,214,140,.9),transparent),linear-gradient(180deg,#0e2a52 0%,#173f74 55%,#0a1e3e 100%)"],["edge20","海洋·碧海蓝天","repeating-radial-gradient(620px 150px at 50% 118%,rgba(255,255,255,.28) 0 6px,transparent 6px 44px),linear-gradient(180deg,#bfeaf5 0%,#5fc3d8 46%,#1d7fa8 78%,#14607f 100%)"]];
function edgeWallpaperCss(id){var w=EDGE_WALLPAPERS.filter(function(x){return x[0]===id})[0];return w?w[2]:""}
var BG_SUITES={
 dscj:{name:"点食成金",desc:"米色黑金 · 本系统原版",primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,shape:"round",glassStyle:"frost",glassBlur:18,glassAlpha:94,iconShape:"round"}};
function applyBgSuite(id){
 var c=BG_SUITES[id];if(!c)return;
 var scope=S.theme.suiteScope||"all";
 if(scope==="home")S.theme.suiteHome=id;
 else if(scope==="module")S.theme.suiteModule=id;
 else{S.theme.suiteHome=id;S.theme.suiteModule=id}
 S.theme.suite=id;S.theme.bgImage="";S.theme.wallpaper="";S.theme.bgTexture="none";S.theme.userColor20261219=1;
 ["primary","accent","side","bg","border","text","muted","radius","shape",
  "glassStyle","glassBlur","glassAlpha","iconShape"].forEach(function(k){
   S.theme[k]=c[k]});
 applyTheme();save();render();
 toast(c.name+"已应用"+(scope==="home"?"（只主界面）":scope==="module"?"（只模块内）":"（全部界面）"))}
function applyTheme(){var th=S.theme,r=document.documentElement.style;
 ensureCustomText();
 /* 最低配置超级流畅：低配自动关动态毛玻璃降特效 */
 if(window._lowDevice==null){
  window._lowDevice=/Windows NT 6\.[01]/.test(navigator.userAgent)
   ||(function(){var m=navigator.userAgent.match(/Chrome\/(\d+)/);
     return m&&parseInt(m[1],10)<110})()
   ||!(window.CSS&&CSS.supports&&CSS.supports("color","color-mix(in srgb, red, blue)"))
   ||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)
   ||(navigator.deviceMemory&&navigator.deviceMemory<=4)
   ||(navigator.connection&&navigator.connection.saveData)
   ||window.matchMedia("(prefers-reduced-motion: reduce)").matches}
 if(window._isWin7==null)window._isWin7=/Windows NT 6\.1/.test(navigator.userAgent);
 var fxNone=th.perfMode==="none"||window._isWin7||isAndroidApp(); /* 安卓没必要效果全去掉（老公2026-12-21） */
 var perfFast=fxNone||th.perfMode==="fast"
  ||(th.perfMode!=="full"&&(window._lowDevice||window._fpsLow));
 document.body.classList.toggle("win7",!!window._isWin7);
 if(th.suite==="win11"||th.suite==="macwall"||th.suiteHome==="win11"||th.suiteHome==="macwall"||th.suiteModule==="win11"||th.suiteModule==="macwall"){
  var _dc=BG_SUITES.dscj;th.suite="dscj";th.suiteHome="dscj";th.suiteModule="dscj";
  ["primary","accent","side","bg","border","text","muted","radius","shape","glassStyle","glassBlur","glassAlpha","iconShape"].forEach(function(k){th[k]=_dc[k]})}
 var _suiteId=(typeof view!=="undefined"&&(view==="home"||view==="login"))
  ?(th.suiteHome||th.suite):(th.suiteModule||th.suite);
 if(_suiteId&&!th.bgImage&&String(th.bg||"").toLowerCase()==="#f5efe6")
  document.body.setAttribute("data-suite",_suiteId);
 else document.body.removeAttribute("data-suite");
 document.body.classList.toggle("lowperf",!!perfFast);
 document.body.classList.toggle("perf-fast",!!perfFast);
 /* 配色定版：只输出两套——深底金字/白字，或白底深字；中间色背景一律归到白底 */
 function _rgb(h){h=String(h||"#000000").replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");
  var n=parseInt(h.slice(0,6),16);if(isNaN(n))n=0;return[n>>16&255,n>>8&255,n&255]}
 function _lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
  return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])}
 function _hex(c){return "#"+c.map(function(v){return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")}).join("")}
 function _mix(c,t,k){return c.map(function(v,i){return v+(t[i]-v)*k})}
 function _adj(hex,dark){var c=_rgb(hex);for(var i=0;i<28;i++){var L=_lum(c);
   if(dark?L>=0.24:L<=0.13)break;c=_mix(c,dark?[255,255,255]:[0,0,0],0.12)}return _hex(c)}
 var _dark=_lum(_rgb(th.bg))<0.12;
 var _primary=_adj(th.primary||"#a97c3f",_dark),_accent=_adj(th.accent||"#b98a45",_dark);
 var _side=_dark?_hex(_mix(_rgb(th.side||"#141519"),[0,0,0],0.3)):"#141519";
 r.setProperty("--primary",_primary);r.setProperty("--side",_side);
 r.setProperty("--accent",_accent);
 if(_dark){
  r.setProperty("--bg",th.bg);
  r.setProperty("--surface",_hex(_mix(_rgb(_side),[255,255,255],0.07)));
  r.setProperty("--surface2",_hex(_mix(_rgb(_side),[255,255,255],0.13)));
  r.setProperty("--text","#ffffff");r.setProperty("--muted","#ddd6c4");
  r.setProperty("--ink","#f5f1e6");r.setProperty("--on-primary","#141519");
  r.setProperty("--border","rgba(201,168,106,.45)");r.setProperty("--line","rgba(201,168,106,.45)");
 }else{
  r.setProperty("--bg",th.bg);r.setProperty("--surface","#ffffff");
  r.setProperty("--surface2","#f4f4f4");
  r.setProperty("--text","#141519");r.setProperty("--muted","#454a52");
  r.setProperty("--ink","#141519");r.setProperty("--on-primary","#ffffff");
  r.setProperty("--border","#d4d4d4");r.setProperty("--line","#dcdcdc");
 }
 r.setProperty("--border-w",(th.borderWidth==null?1:th.borderWidth)+"px");
 r.setProperty("--btn-pad-y",(th.btnPad==null?9:th.btnPad)+"px");
 if(!th._fontSongti20261221){th._fontSongti20261221=1;th.uiFont="songti"}r.setProperty("--ui-font",UI_FONTS[th.uiFont]||UI_FONTS.songti);
 r.setProperty("--radius",th.radius+"px");if(!th._fontBump){th._fontBump=1;if(!th.fontsize||th.fontsize===15)th.fontsize=16.5;if(!th.dishFont||th.dishFont===17)th.dishFont=19;if(!th.tblFont)th.tblFont=112}
 r.setProperty("--fontsize",(th.fontsize||16.5)+"px");
 r.setProperty("--tbl-font",String(Math.min(160,Math.max(80,parseInt(th.tblFont,10)||112))/100));
 r.setProperty("--font-scale",String((th.fontsize||16.5)/15));
 r.setProperty("--dish-font",(th.dishFont||19)+"px");
 r.setProperty("--dish-pad",Math.min(32,Math.max(6,parseInt(th.dishPad,10)||16))+"px");
 var _fsv=document.getElementById("fontSizeVal");if(_fsv)_fsv.textContent=String(th.dishFont||17);
 if(!th._fontBold20261221){th._fontBold20261221=1;if(!th.fontWeight||th.fontWeight<600)th.fontWeight=600}
 r.setProperty("--font-weight",String(th.fontWeight||600));
 r.setProperty("--font-style",th.fontStyle||"normal");
 r.setProperty("--letter-spacing",String(th.letterSpacing==null?0.01:th.letterSpacing)+"em");
 var dynOn=!fxNone&&th.dynFx!==false&&!perfFast;
 document.body.classList.toggle("dyn-off",!dynOn);
 var neonC=tableNeonColors();
 r.setProperty("--neon-busy",neonC.busy);r.setProperty("--neon-prebill",neonC.prebill);
 r.setProperty("--neon-reserved",neonC.reserved);r.setProperty("--neon-paid",neonC.paid);
 r.setProperty("--neon-free",neonC.free);
 document.body.classList.toggle("tbl-neon-on",!fxNone&&th.tableNeon!==false);
 var dishHover=dishHoverCfg();
 document.body.classList.toggle("dish-hover-off",!dishHover.on);
 r.setProperty("--dish-hover-gradient",dishHoverGradient(dishHover));
 var tblBg=tableBgCfg();
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-tblbg-"+k,tblBg[k].mode);
  r.setProperty("--tblbg-"+k,tblBg[k].color);
  var hx=tblBg[k].color;
  var lum2=(0.299*parseInt(hx.slice(1,3),16)+0.587*parseInt(hx.slice(3,5),16)
   +0.114*parseInt(hx.slice(5,7),16))/255;
  r.setProperty("--tblbg-"+k+"-text",lum2>0.58?"#191b20":"#ffffff")});
 var tblBorder=tableBorderCfg();
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-tblborder-"+k,tblBorder[k])});
 var rtbl=reserveTableCfg();
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-rtblbg-"+k,rtbl.bg[k].mode);
  document.body.setAttribute("data-rtblborder-"+k,rtbl.border[k]);
  r.setProperty("--rtblbg-"+k,rtbl.bg[k].color);
  r.setProperty("--rtbl-neon-"+k,rtbl.neon[k]);
  var hx2=rtbl.bg[k].color;
  var lum3=(0.299*parseInt(hx2.slice(1,3),16)+0.587*parseInt(hx2.slice(3,5),16)
   +0.114*parseInt(hx2.slice(5,7),16))/255;
  r.setProperty("--rtblbg-"+k+"-text",lum3>0.58?"#191b20":"#ffffff")});
 r.setProperty("--rtbl-font",rtbl.fontSize+"px");
 if(rtbl.textAuto)r.removeProperty("--rtbl-text");
 else r.setProperty("--rtbl-text",rtbl.textColor);
 document.body.classList.toggle("rtbl-neon-on",!fxNone&&rtbl.neonOn!==false);
 ["stroke","shadow","glow","bounce"].forEach(function(fx){
  document.body.classList.toggle("fx-text-"+fx,!fxNone&&th.dynFx!==false&&th.fontEffect===fx);
  document.body.classList.toggle("fx-emo-"+fx,!fxNone&&th.dynFx!==false&&th.emojiEffect===fx)});
 var glowFx=!fxNone&&th.dynFx!==false?glowStyleById(th.glowStyle):null;
 if(glowFx){document.body.setAttribute("data-glow",glowFx[0]);
  document.body.setAttribute("data-glow-mode",glowFx[2]);
  r.setProperty("--glow-a",glowFx[3]);r.setProperty("--glow-b",glowFx[4])}
 else{document.body.removeAttribute("data-glow");
  document.body.removeAttribute("data-glow-mode")}
 document.body.classList.toggle("fx-shine",
  !fxNone&&th.dynFx!==false&&th.shineFx!==false&&!glowFx&&th.glowStyle!=="off");
 var islC=islandColors();
 document.body.setAttribute("data-island",th.islandMode||"classic");
 r.setProperty("--isl-bg1",islC.bg1);r.setProperty("--isl-bg2",islC.bg2);
 r.setProperty("--isl-text",islC.text);r.setProperty("--isl-dot",islC.dot);
 r.setProperty("--isl-glow",islC.glow);r.setProperty("--isl-border",islC.border);
 document.body.classList.toggle("tbl-island-on",!fxNone&&th.dynFx!==false&&th.tableScroll===true);
 applyCat();
 var shapes={square:[7,9],round:[14,th.radius||20],capsule:[999,28]};
 var sh=shapes[th.shape]||shapes.round;
 r.setProperty("--btn-radius",sh[0]+"px");r.setProperty("--card-radius",sh[1]+"px");
 document.documentElement.setAttribute("data-mode",_dark?"dark":"light");
 r.setProperty("--gold-soft","color-mix(in srgb,"+_primary+" 12%,transparent)");
 var gs=th.glassStyle||"frost";
 document.body.classList.toggle("glass-on",!perfFast&&(gs==="frost"||gs==="clear"));
 document.body.classList.toggle("glass-clear",gs==="clear");
 document.body.classList.toggle("glass-no-btn",th.glassBtn===false);
 document.body.classList.toggle("glass-no-icon",th.glassIcon===false);
 var gBlur=th.glassBlur==null?18:th.glassBlur;
 if(gs==="clear")gBlur=Math.min(gBlur,6);
 r.setProperty("--glass-blur",gBlur+"px");
 var gA=Math.max(94,th.glassAlpha==null?94:th.glassAlpha);
 r.setProperty("--glass-a",gA+"%");
 r.setProperty("--glass-dark-a","97%");
 r.setProperty("--icon-scale",String((th.iconScale==null?100:th.iconScale)/100));
 r.setProperty("--icon-radius",{square:"18%",round:"33%",circle:"50%",capsule:"999px"}[th.iconShape||"round"]||"33%");
 var bgTex=th.bgTexture||"none";
 if(bgTex&&bgTex!=="none")document.body.setAttribute("data-bgtex",bgTex);
 else document.body.removeAttribute("data-bgtex");
 var bgEl=document.getElementById("bgLayer");
 if(bgEl){var img=isAndroidApp()?"":safeQr(th.bgImage);var wpCss=img||isAndroidApp()?"":edgeWallpaperCss(th.wallpaper);
  if(img||wpCss){var _bgKey=img||wpCss;
   if(bgEl.dataset.bgKey!==_bgKey){bgEl.dataset.bgKey=_bgKey;
    if(img){bgEl.style.background="";bgEl.style.backgroundImage='url("'+img+'")';bgEl.style.backgroundSize="cover"}
    else{bgEl.style.background=wpCss;bgEl.style.backgroundSize="cover"}}
   bgEl.style.opacity=Math.min(1,th.bgOpacity==null?0.35:th.bgOpacity);
   bgEl.style.filter="blur("+(th.bgBlur||0)+"px)"}
  else{if(bgEl.dataset.bgKey){bgEl.dataset.bgKey="";bgEl.style.background="";bgEl.style.backgroundImage=""}
   bgEl.style.backgroundSize="";
   bgEl.style.opacity=(bgTex&&bgTex!=="none")||document.body.getAttribute("data-suite")?1:0;
   bgEl.style.filter=""}}}
var LANGS=[["zh","简体中文"],["tw","繁體中文"],["en","英文"],["ja","日文"],["ko","韩文"]];
var LANG_LABELS={zh:["简体中文","繁體中文","英文","日文","韩文"],tw:["簡體中文","繁體中文","英文","日文","韓文"],en:["Simplified Chinese","Traditional Chinese","English","Japanese","Korean"],ja:["簡体字中国語","繁体字中国語","英語","日本語","韓国語"],ko:["중국어 간체","중국어 번체","영어","일본어","한국어"]};
function langLabel(code){var i=["zh","tw","en","ja","ko"].indexOf(code);var set=LANG_LABELS[S.uiLang||"zh"]||LANG_LABELS.zh;return set[i<0?0:i]}
var langMenuOpen=false;
function renderLangBar(){
 var el=document.getElementById("langBar");if(!el)return;
 var cur=LANGS.filter(function(l){return l[0]===(S.uiLang||"zh")})[0]||LANGS[0];
 el.innerHTML='<button class="lang-btn on" data-act="lang-toggle" aria-haspopup="true" '
  +'aria-expanded="'+(langMenuOpen?"true":"false")+'" aria-label="语言">🌐 '
  +langLabel(cur[0])+' '+(langMenuOpen?"▴":"▾")+'</button>'
  +(langMenuOpen
   ?'<div class="lang-menu" role="menu">'+LANGS.map(function(l){
      return '<button class="lang-btn'+((S.uiLang||"zh")===l[0]?" on":"")
       +'" data-act="ui-lang" data-v="'+l[0]+'" role="menuitemradio" aria-checked="'
       +(((S.uiLang||"zh")===l[0])?"true":"false")+'">'
       +(((S.uiLang||"zh")===l[0])?"✓ ":"")+langLabel(l[0])+'</button>'}).join("")+"</div>"
   :"")}
var _sgSnap=null,_sgSnapView="";
function sgSnapForm(){if(view!=="store"&&view!=="group")return null;
 var root=document.getElementById("view");if(!root)return null;var m={};
 root.querySelectorAll("input[id],select[id],textarea[id]").forEach(function(el){
  if(el.type==="file"||el.type==="password")return;
  var dirty=(el.type==="checkbox"||el.type==="radio")?el.checked!==el.defaultChecked:el.value!==el.defaultValue;
  if(dirty)m[el.id]=(el.type==="checkbox"||el.type==="radio")?el.checked:el.value});
 root.querySelectorAll(".mk-row,.tp-row").forEach(function(row,ri){
  row.querySelectorAll("input,select,textarea").forEach(function(el,ei){
   if(el.id)return;
   var dirty=(el.type==="checkbox"||el.type==="radio")?el.checked!==el.defaultChecked:el.value!==el.defaultValue;
   if(dirty)m["row:"+ri+":"+ei+":"+(el.className||"")]=(el.type==="checkbox"||el.type==="radio")?el.checked:el.value})});
 return m}
function sgRestoreForm(m){if(!m)return;
 Object.keys(m).forEach(function(k){var el=null;
  if(k.indexOf("row:")===0){var parts=k.split(":");
   var rows=document.querySelectorAll("#view .mk-row,#view .tp-row");
   var row=rows[+parts[1]];if(row)el=row.querySelectorAll("input,select,textarea")[+parts[2]]}
  else el=document.getElementById(k);
  if(!el)return;
  if(el.type==="checkbox"||el.type==="radio")el.checked=!!m[k];else el.value=m[k]})}

/* ---------- 苹果桌面式长按抖动：顶部菜单 / 主界面模块 / 菜品卡 / 桌台卡 ----------
   长按进入抖动编辑；按住拖动换位置；拖右下角改大小；松手保存；点外面或「完成」退出。 */
var _jig={mode:"",drag:null,resize:null,lp:null,suppress:0};
function jigItems(mode){
 if(mode==="top")return $$("#top > *");
 if(mode==="tile")return $$(".module-grid .module-card");
 if(mode==="dish")return $$(".dishes .dish");
 if(mode==="table")return $$(".grid-tables .table-card");
 return []}
function jigKey(mode,el){
 if(mode==="top"){
  if(el.id)return el.id;
  if(el.classList.contains("sp"))return "sp";
  if(el.classList.contains("gsearch"))return "gsearch";
  return (el.getAttribute("data-act")||"item")+":"+(el.getAttribute("data-v")||"")}
 if(mode==="tile")return el.getAttribute("data-tile")||el.getAttribute("data-v")||"";
 return el.getAttribute("data-id")||""}
function cardZoomStyle(mode,id){
 var z=S&&S.cardSizes&&S.cardSizes[mode]&&S.cardSizes[mode][id];
 return z&&z!==1?' style="zoom:'+z+'"':""}
function topLayoutCfg(){
 if(!S.topLayout)S.topLayout={order:[],sizes:{}};
 if(!Array.isArray(S.topLayout.order))S.topLayout.order=[];
 if(!S.topLayout.sizes)S.topLayout.sizes={};
 return S.topLayout}
function applyTopLayout(){
 var top=document.getElementById("top");if(!top||typeof S==="undefined"||!S)return;
 var kids=$$("#top > *");
 if(!window._topDefOrder)window._topDefOrder=kids.map(function(el){return jigKey("top",el)});
 var cfg=topLayoutCfg();
 var order=(cfg.order&&cfg.order.length)?cfg.order:window._topDefOrder;
 var byKey={};kids.forEach(function(el){byKey[jigKey("top",el)]=el});
 order.forEach(function(k){if(byKey[k]){top.appendChild(byKey[k]);delete byKey[k]}});
 Object.keys(byKey).forEach(function(k){top.appendChild(byKey[k])});
 $$("#top > *").forEach(function(el){
  var z=cfg.sizes[jigKey("top",el)];
  el.style.zoom=z&&z!==1?z:"";
  if(typeof menuIsHidden==="function"&&menuIsHidden("top",jigKey("top",el)))
   el.style.display="none";
  if(typeof menuApplyItemStyle==="function")
   menuApplyItemStyle(el,"top",jigKey("top",el))});
 if(_jig.mode==="top")jigEnsureHandles()}
function jigEnsureHandles(){
 if(!_jig.mode)return;
 jigItems(_jig.mode).forEach(function(el){
  var k=jigKey(_jig.mode,el);
  if(_jig.mode==="top"&&(k==="sp"||k==="viewTitle"))return;
  if(el.querySelector(":scope > .jig-resize"))return;
  var h=document.createElement("span");
  h.className="jig-resize";h.textContent="⤡";h.title="拖动改大小";
  h.setAttribute("aria-hidden","true");
  el.appendChild(h)})}
function jigBar(){
 var bar=document.getElementById("jiggleBar");
 if(bar)return bar;
 bar=document.createElement("div");bar.id="jiggleBar";
 bar.innerHTML='<span id="jiggleLabel"></span>'
  +'<button type="button" id="jiggleReset">恢复默认</button>'
  +'<button type="button" class="jig-done" id="jiggleDone">完成</button>';
 document.body.appendChild(bar);
 bar.querySelector("#jiggleDone").addEventListener("click",function(){jigExit(true)});
 bar.querySelector("#jiggleReset").addEventListener("click",function(){jigReset()});
 return bar}
function jigLabel(txt){
 var l=document.getElementById("jiggleLabel");if(l)l.textContent=txt}
function jigEnter(mode){
 if(_jig.mode===mode){jigEnsureHandles();return}
 if(_jig.mode)jigExit(false);
 _jig.mode=mode;
 document.body.classList.add("jiggle-on");
 document.body.setAttribute("data-jiggle",mode);
 jigEnsureHandles();
 var names={top:"顶部菜单",tile:"主界面模块",dish:"菜品卡",table:"桌台卡"};
 var bar=jigBar();bar.classList.add("show");
 jigLabel(names[mode]+" · 按住拖动换位置 · 拖右下角改大小");
 bar.querySelector("#jiggleReset").textContent=
  (mode==="dish"||mode==="table")?"恢复大小":"恢复默认";
 if(navigator.vibrate)try{navigator.vibrate(25)}catch(e){}}
function jigSync(){
 var mode=_jig.mode;if(!mode||typeof S==="undefined"||!S)return;
 var keys=jigItems(mode).map(function(el){return jigKey(mode,el)}).filter(Boolean);
 if(mode==="top"){topLayoutCfg().order=keys}
 else if(mode==="tile"){
  if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
  var rest=(S.moduleLayout.order||[]).filter(function(k){return keys.indexOf(k)<0});
  S.moduleLayout.order=keys.concat(rest)}
 else{
  var arr=mode==="dish"?S.dishes:S.tables;
  if(Array.isArray(arr)){
   var set={};keys.forEach(function(k){set[k]=1});
   var byId={};arr.forEach(function(x){byId[x.id]=x});
   var qi=0;
   for(var i=0;i<arr.length;i++){
    if(set[arr[i].id]&&byId[keys[qi]])arr[i]=byId[keys[qi++]]}}}
 save()}
function jigExit(doRender){
 if(!_jig.mode)return;
 jigSync();
 var mode=_jig.mode;_jig.mode="";_jig.drag=null;_jig.resize=null;
 document.body.classList.remove("jiggle-on");
 document.body.removeAttribute("data-jiggle");
 $$(".jig-resize").forEach(function(h){h.remove()});
 var bar=document.getElementById("jiggleBar");if(bar)bar.classList.remove("show");
 if(mode==="tile")window._tileEdit=false;
 if(doRender)render()}
function jigReset(){
 var mode=_jig.mode;if(!mode)return;
 if(mode==="top"){S.topLayout={order:[],sizes:{}};applyTopLayout();save();jigEnsureHandles();
  toast("顶部菜单已恢复默认");return}
 if(mode==="tile"){S.moduleLayout={order:[],sizes:{},iconSizes:{}};
  S.buttonLayout={order:[],sizes:{},iconSizes:{}};save();jigExit(true);
  toast("主界面模块已恢复默认");return}
 if(S.cardSizes)S.cardSizes[mode]={};
 jigItems(mode).forEach(function(el){el.style.zoom=""});
 save();toast("卡片大小已恢复默认")}
function jigItemOf(e){
 var t=e.target;if(!t||!t.closest)return null;
 if(t.closest("#jiggleBar,#mask,#aiFab,#scrollNav,#langBar,.tile-tools,#menuPinPop"))return null;
 var card=t.closest(".module-grid .module-card");
 if(card)return{mode:"tile",el:card};
 card=t.closest(".dishes .dish");
 if(card)return{mode:"dish",el:card};
 card=t.closest(".grid-tables .table-card");
 if(card)return{mode:"table",el:card};
 var top=document.getElementById("top");
 if(top&&top.contains(t)){
  var el=t;while(el&&el.parentNode!==top)el=el.parentNode;
  if(el&&jigKey("top",el)!=="viewTitle")return{mode:"top",el:el}}
 return null}
function jigStartDrag(mode,el,x,y,pointerId){
 var r=el.getBoundingClientRect();
 _jig.drag={mode:mode,el:el,id:pointerId,sx:x,sy:y,ox:r.left,oy:r.top,moved:false};
 el.classList.add("jig-dragging")}
function jigDragMove(x,y){
 var d=_jig.drag;if(!d)return;
 var dx=x-d.sx,dy=y-d.sy;
 if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true;
 var items=jigItems(d.mode);
 for(var i=0;i<items.length;i++){
  var sib=items[i];if(sib===d.el)continue;
  var r=sib.getBoundingClientRect();
  if(!r.width||y<r.top-16||y>r.bottom+16)continue;
  var after=!!(d.el.compareDocumentPosition(sib)&Node.DOCUMENT_POSITION_FOLLOWING);
  if(x<r.left+r.width/2&&!after){sib.parentNode.insertBefore(d.el,sib);break}
  if(x>=r.left+r.width/2&&after){
   sib.parentNode.insertBefore(d.el,sib.nextSibling);break}}
 d.el.style.transform="";
 var cur=d.el.getBoundingClientRect();
 d.el.style.transform="translate("+(d.ox+dx-cur.left)+"px,"+(d.oy+dy-cur.top)+"px) scale(1.04)"}
function jigEndDrag(){
 var d=_jig.drag;if(!d)return;
 d.el.classList.remove("jig-dragging");d.el.style.transform="";
 _jig.drag=null;jigSync();
 if(d.moved)_jig.suppress=Date.now()+350}
function jigStartResize(mode,el,x,y,pointerId){
 var start=1;
 if(mode==="tile"){
  var sizes=["s","m","l","w"];
  var cur=(S.moduleLayout&&S.moduleLayout.sizes[jigKey(mode,el)])||"m";
  start=Math.max(0,sizes.indexOf(cur))}
 else if(mode==="top")start=(topLayoutCfg().sizes[jigKey(mode,el)])||1;
 else start=(S.cardSizes&&S.cardSizes[mode]&&S.cardSizes[mode][jigKey(mode,el)])||1;
 _jig.resize={mode:mode,el:el,id:pointerId,sx:x,sy:y,start:start}}
function jigResizeMove(x,y){
 var rz=_jig.resize;if(!rz)return;
 var key=jigKey(rz.mode,rz.el);
 if(rz.mode==="tile"){
  var sizes=["s","m","l","w"],names=["小","中","大","整行"];
  var idx=Math.max(0,Math.min(3,rz.start+Math.round((x-rz.sx)/70)));
  sizes.forEach(function(sz){rz.el.classList.remove("tile-"+sz)});
  rz.el.classList.add("tile-"+sizes[idx]);
  if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
  if(!S.moduleLayout.sizes)S.moduleLayout.sizes={};
  S.moduleLayout.sizes[key]=sizes[idx];
  jigLabel("大小："+names[idx]);return}
 var scale=Math.max(.6,Math.min(1.8,rz.start+((x-rz.sx)+(y-rz.sy))/240));
 scale=Math.round(scale*100)/100;
 rz.el.style.zoom=scale===1?"":scale;
 if(rz.mode==="top")topLayoutCfg().sizes[key]=scale;
 else{
  if(!S.cardSizes)S.cardSizes={dish:{},table:{}};
  if(!S.cardSizes[rz.mode])S.cardSizes[rz.mode]={};
  S.cardSizes[rz.mode][key]=scale}
 jigLabel("大小："+Math.round(scale*100)+"%")}
function jigEndResize(){
 if(!_jig.resize)return;
 _jig.resize=null;save();_jig.suppress=Date.now()+350;
 var names={top:"顶部菜单",tile:"主界面模块",dish:"菜品卡",table:"桌台卡"};
 jigLabel(names[_jig.mode]+" · 按住拖动换位置 · 拖右下角改大小")}
document.addEventListener("pointerdown",function(e){
 if(e.button!==undefined&&e.button!==0)return;
 if(_jig.mode){
  if(e.target.closest&&e.target.closest("#jiggleBar,#menuPinPop"))return;
  var handle=e.target.closest&&e.target.closest(".jig-resize");
  if(handle){
   var host=handle.parentNode;
   e.preventDefault();e.stopPropagation();
   jigStartResize(_jig.mode,host,e.clientX,e.clientY,e.pointerId);return}
  var hit=jigItemOf(e);
  if(hit&&hit.mode===_jig.mode){
   if(e.target.closest&&e.target.closest(".tile-tools"))return;
   e.preventDefault();
   jigEnsureHandles();
   jigStartDrag(hit.mode,hit.el,e.clientX,e.clientY,e.pointerId);return}
  _jig.suppress=Date.now()+400;
  jigExit(true);return}
 if(e.target.closest&&e.target.closest("input,textarea,select"))return;
 var cand=jigItemOf(e);if(!cand)return;
 if(cand.mode==="top"&&jigKey("top",cand.el)==="sp")return;
 _jig.lp={mode:cand.mode,el:cand.el,x:e.clientX,y:e.clientY,id:e.pointerId,
  timer:setTimeout(function(){
   var lp=_jig.lp;_jig.lp=null;if(!lp)return;
   jigEnter(lp.mode);
   jigStartDrag(lp.mode,lp.el,lp.x,lp.y,lp.id);
   _jig.lpPop=setTimeout(function(){
    if(_jig.drag&&!_jig.drag.moved&&_jig.drag.el===lp.el){
     jigEndDrag();_md.suppress=Date.now()+600;
     menuShowPin(lp.el,lp.mode,lp.x,lp.y)}},700)},800)}});
document.addEventListener("pointermove",function(e){
 if(_jig.lp&&e.pointerId===_jig.lp.id){
  if(Math.abs(e.clientX-_jig.lp.x)+Math.abs(e.clientY-_jig.lp.y)>14){
   clearTimeout(_jig.lp.timer);_jig.lp=null}
  return}
 if(_jig.resize&&e.pointerId===_jig.resize.id){
  e.preventDefault();jigResizeMove(e.clientX,e.clientY);return}
 if(_jig.drag&&e.pointerId===_jig.drag.id){
  e.preventDefault();jigDragMove(e.clientX,e.clientY)}},{passive:false});
document.addEventListener("touchmove",function(e){
 if(_jig.drag||_jig.resize)e.preventDefault()},{passive:false});
function jigPointerEnd(e){
 clearTimeout(_jig.lpPop);
 if(_jig.lp&&e.pointerId===_jig.lp.id){clearTimeout(_jig.lp.timer);_jig.lp=null}
 if(_jig.resize&&e.pointerId===_jig.resize.id)jigEndResize();
 if(_jig.drag&&e.pointerId===_jig.drag.id)jigEndDrag()}
document.addEventListener("pointerup",jigPointerEnd);
document.addEventListener("pointercancel",jigPointerEnd);
document.addEventListener("click",function(e){
 if(e.target.closest&&e.target.closest("#jiggleBar,#menuPinPop"))return;
 if(Date.now()<_jig.suppress){e.preventDefault();e.stopPropagation();return}
 if(_jig.mode){
  if(e.target.closest&&e.target.closest("#jiggleBar,.tile-tools"))return;
  var hit=jigItemOf(e);
  if(hit&&hit.mode===_jig.mode&&Date.now()<_jig.suppress){
   e.preventDefault();e.stopPropagation()}
  else if(hit&&hit.mode===_jig.mode&&_jig.mode==="top"){jigExit(true)}
  else if(hit&&hit.mode===_jig.mode){
   e.preventDefault();e.stopPropagation()}}},true);
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&_jig.mode)jigExit(true)});

/* ---------- 菜单/入口按键统一拖动排序 ----------
   所有菜单栏(.tabs/.cx-tabs/.ticket-tabs/.assist-tabs/.mem-jump/.grp-entries)
   和入口按键行(.row 里全是入口类按键)是同一个拖动池:
   菜单项与功能按键混在一起按住拖换位,长按松手弹出「置顶」。
   纯操作按键(确认/取消/删除/结账等)不拖。顺序存 S.menuOrders,
   预订菜单存 S.reserveMenuOrder(区块跟随),首页磁贴/顶部走原有长按抖动+置顶。 */
var _md={drag:null,lp:null,suppress:0,pinFor:null,sortKey:null};
var TOP_NAV_MODS=[["biz","营业"],["reserve","预订"],["call","等位"],["delivery","外卖"],
 ["members","会员"],["marketing","营销活动"],["store","店面设置"],["miniapp","小程序"],["stock","库存"],
 ["finance","财务"],["reports","报表"],["people","人员"],["group","集团管理"],
 ["smart","智能中心"],["devices","设备"],["printers","打印"],["tools","工具"],
 ["chat","通讯中心"],["system","系统设置"]];
function isFastFoodMode(){return bizModeName()==="快餐"}
function modeNavAllowed(v){var m=S.store.mode||"";var fast=["快餐","奶茶","咖啡","零售"].indexOf(m)>=0;
 if(m==="快餐"&&["biz","reserve","call","bakery"].indexOf(v)>=0)return false;
 if(fast&&["reserve","call"].indexOf(v)>=0)return false;
 if(m==="零售"&&v==="delivery")return false;
 if(["中餐","自助餐"].indexOf(m)>=0&&v==="delivery")return true;
 return true}
function topNavCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.topNav)S.theme.topNav={};
 var c=S.theme.topNav;
 if(c.show===undefined)c.show=true;
 if(!c.w)c.w=0;if(!c.h)c.h=48;if(!c.fs)c.fs=14;
 if(!c.fg)c.fg="#111111";if(!c.bg)c.bg="#ffffff";
 if(!Array.isArray(c.hidden))c.hidden=[];
 return c}
function hexLum(hex){
 var m=/^#?([0-9a-f]{6})$/i.exec(hex||"");if(!m)return 1;
 var n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 function f(v){v=v/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
 return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)}
function topNavFixContrast(c){
 var lb=hexLum(c.bg),lf=hexLum(c.fg);
 var ratio=(Math.max(lb,lf)+0.05)/(Math.min(lb,lf)+0.05);
 if(ratio>=4.5)return false;
 c.fg=lb<0.25?"#e8cf9e":(lb<0.6?"#ffffff":"#111111");
 return true}
function menuPoolEls(){
 var out=[];
 $$(".tabs,.cx-tabs,.ticket-tabs,.assist-tabs,.mem-jump,.grp-entries,.top-hint-nav").forEach(function(c){
  if(c.closest("#mask .calc-box,.tile-tools"))return;
  if(c.closest("#top")&&!c.classList.contains("top-hint-nav"))return;
  /* 日期范围/筛选条不是菜单,不加排序开关(报表营业汇总等) */
  var _fb=c.querySelector(":scope > button");
  if(_fb&&(/^(今日|今天|昨日|本周|近7天|本月|近30天|本年|全部)$/.test((_fb.textContent||"").trim())
   ||/range|date/.test(_fb.getAttribute("data-act")||"")))return;
  if(c.querySelector(":scope > button"))out.push(c)});
 $$(".row").forEach(function(r){
  if(r.closest("#top,.card .row")&&!r.closest("#view"))return;
  var btns=Array.prototype.filter.call(r.children,function(x){return x.tagName==="BUTTON"});
  if(btns.length<3||btns.length!==r.children.length)return;
  var ok=btns.every(function(b){
   var a=b.getAttribute("data-act")||"";
   return /(^go$|jump|tab|menu|filter|range|status|kind|area|mode|view)/.test(a)
    &&!menuPureOp(b)});
  if(ok&&out.indexOf(r)<0)out.push(r)});
 return out}
function menuPureOp(b){
 var a=(b.getAttribute("data-act")||"")+" "+(b.textContent||"").trim();
 return /(cancel|close|confirm|delete|remove|checkout|submit|logout|exit)/i.test(b.getAttribute("data-act")||"")
  ||/^(取消|确认|关闭|删除|确定|结账确认)$/.test((b.textContent||"").trim())}
function menuItemKey(b){
 return b.getAttribute("data-menu-id")
  ||[(b.getAttribute("data-act")||""),(b.getAttribute("data-v")||b.getAttribute("data-a")||""),
     (b.textContent||"").trim().replace(/\s+/g," ").slice(0,24)].join("|")}
function menuPoolKey(c){
 var named=c.getAttribute("data-menu-pool");if(named)return named;
 var card=c.closest(".card[id],section[id],div[id]");
 var first=c.querySelector(":scope > button");
 return view+"|"+(card&&card.id?card.id:"")+"|"
  +((first&&first.getAttribute("data-act"))||"")+"|"
  +((c.className||"").split(" ")[0])}
function menuPoolItems(c){
 return Array.prototype.filter.call(c.children,function(x){
  return x.tagName==="BUTTON"&&!menuPureOp(x)
   &&!x.classList.contains("jig-resize")
   &&!x.classList.contains("menu-sort-toggle")
   &&!x.classList.contains("menu-restore-plus")})}
document.addEventListener("scroll",function(){
 $$("#view .mod-layout > .cat-rail").forEach(function(rail){
  var layout=rail.parentElement;
  if(!rail._ph){var ph=document.createElement("div");
   ph.style.cssText="flex:0 0 224px;width:224px;display:none";
   layout.insertBefore(ph,rail);rail._ph=ph}
  var ph=rail._ph;
  var anchor=(ph.style.display!=="none"?ph:rail).getBoundingClientRect();
  var layoutBottom=document.getElementById("view").getBoundingClientRect().bottom;
  if(anchor.top<219&&layoutBottom>300){
   if(ph.style.display==="none"){
    ph.style.display="block";
    rail.style.setProperty("position","fixed","important");rail.style.setProperty("top","219px","important");
    rail.style.left=anchor.left+"px";rail.style.width="224px";
    rail.style.zIndex="5"}
  }else if(ph.style.display!=="none"){
   ph.style.display="none";rail.style.removeProperty("position");
   rail.style.removeProperty("top");rail.style.left="";rail.style.width="";rail.style.zIndex=""}
 })},{passive:true});
function applyMenuPools(){
 if(typeof S==="undefined"||!S)return;
 $$(".module-grid .module-card[data-tile],.module-grid .module-card[data-v]").forEach(function(el){
  var k=jigKey("tile",el);if(!k)return;
  el.style.display=menuIsHidden("tile",k)?"none":"";
  menuApplyItemStyle(el,"tile",k)});
 if(!S.menuOrders||typeof S.menuOrders!=="object")S.menuOrders={};
 menuPoolEls().forEach(function(c){
  if(_md.drag&&_md.drag.pool===c)return;
  var key=menuPoolKey(c);c.setAttribute("data-menu-key",key);
  var items=menuPoolItems(c);if(items.length<2)return;
  var order=key==="reserve"?[]:(S.menuOrders[key]||[]);/*预订菜单顺序已在vReserve排好,这里再排会把子项顶到最前*/
  var byKey={};items.forEach(function(b){byKey[menuItemKey(b)]=b});
  var sorted=[];
  order.forEach(function(k){if(byKey[k]){sorted.push(byKey[k]);delete byKey[k]}});
  items.forEach(function(b){if(byKey[menuItemKey(b)])sorted.push(b)});
  /* 只在顺序真变了才动节点:反复appendChild会让按下到松开之间的点击丢失(导航点不动) */
  var curKids=Array.prototype.filter.call(c.children,function(x){
   return x.tagName==="BUTTON"&&!x.classList.contains("menu-sort-toggle")
    &&!x.classList.contains("menu-restore-plus")});
  var sameOrder=curKids.length===sorted.length
   &&sorted.every(function(b,i){return curKids[i]===b});
  if(!sameOrder)sorted.forEach(function(b){c.appendChild(b)});
  items.forEach(function(b){
   var want=menuIsHidden(key,menuItemKey(b))?"none":"";
   /* 收起组的子项不许被菜单池重新显示（多组可同时展开） */
   if(!want&&((b.classList.contains("cat-sub")&&!b.classList.contains("rail-merged"))
    ||b.getAttribute("data-act")==="res-jump")&&window._railAcc){
    var _rail=b.closest(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
    if(_rail){
     var _rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
     var _btns=Array.prototype.slice.call(_rail.querySelectorAll("button"));
     for(var _i=_btns.indexOf(b);_i>=0;_i--){
      var _hb=_btns[_i];
      if(!((_hb.classList.contains("cat-sub")&&!_hb.classList.contains("rail-merged"))
       ||_hb.getAttribute("data-act")==="res-jump")){
       var _k=(typeof view!=="undefined"?view:"")+"|"
        +Array.prototype.indexOf.call(_rails,_rail)+"|"+railFull(_hb.textContent);
       if(_k in window._railAcc&&!window._railAcc[_k])want="none";
       break}}}}
   if(b.style.display!==want)b.style.display=want;
   menuApplyItemStyle(b,key,menuItemKey(b))});
  /* 菜单池迟到改结构后把点中按钮锚回原位 */
  try{if(window._railAnchor&&Date.now()<window._railAnchor.until
   &&typeof railAnchorRefix==="function")
   requestAnimationFrame(railAnchorRefix)}catch(_e){}
  var plusHtml=menuRestorePlusHtml(key);
  var oldPlus=c.querySelector(":scope > .menu-restore-plus");
  if(plusHtml&&!oldPlus){var tmp=document.createElement("span");
   tmp.innerHTML=plusHtml;c.appendChild(tmp.firstChild)}
  else if(!plusHtml&&oldPlus)oldPlus.remove();
  var tog=c.querySelector(":scope > .menu-sort-toggle");
  if(tog)tog.remove();tog=null;
  var sorting=_md.sortKey===key;
  items.forEach(function(b){
   b.classList.toggle("menu-sort-on",sorting);
   var tools=b.querySelector(".menu-sort-tools");
   if(sorting&&!tools){
    tools=document.createElement("span");tools.className="menu-sort-tools";
    tools.innerHTML='<span data-sort-pin title="置顶">↑</span>'
     +(menuCanHide()?'<span data-sort-hide title="关闭不显示">✕</span>':"");
    b.appendChild(tools)}
   if(!sorting&&tools)tools.remove()})})}
function menuSavePool(c){
 var key=c.getAttribute("data-menu-key")||menuPoolKey(c);
 var keys=menuPoolItems(c).map(menuItemKey);
 if(key==="reserve"){resMenuSetOrder(keys);return}
 if(!S.menuOrders)S.menuOrders={};
 S.menuOrders[key]=keys;flushSave()}
function menuCanHide(){
 try{var r=(typeof currentRoleName==="function")?currentRoleName():"";
  return !_rolePreview&&(!r||r==="集团总经理"||r==="店长")}catch(_e){return true}}
function menuHiddenMap(){
 if(!S.menuHidden||typeof S.menuHidden!=="object")S.menuHidden={};
 if(!S.menuHiddenLabels||typeof S.menuHiddenLabels!=="object")S.menuHiddenLabels={};
 return S.menuHidden}
function menuIsHidden(poolKey,itemKey){
 var m=menuHiddenMap();return (m[poolKey]||[]).indexOf(itemKey)>=0}
function menuHideItem(poolKey,itemKey,label){
 if(!menuCanHide())return;
 var m=menuHiddenMap();
 if(!m[poolKey])m[poolKey]=[];
 if(m[poolKey].indexOf(itemKey)<0)m[poolKey].push(itemKey);
 if(label)S.menuHiddenLabels[poolKey+"|"+itemKey]=label;
 flushSave()}
function menuRestoreItem(poolKey,itemKey){
 if(!menuCanHide())return;
 var m=menuHiddenMap();
 m[poolKey]=(m[poolKey]||[]).filter(function(k){return k!==itemKey});
 flushSave()}
function menuRestorePlusHtml(poolKey){
 if(!menuCanHide())return"";
 var n=(menuHiddenMap()[poolKey]||[]).length;
 return n?'<button type="button" class="menu-restore-plus" data-menu-restore="'
  +poolKey.replace(/"/g,"&quot;")+'" title="恢复已关闭菜单">＋</button>':""}
function menuShowRestoreList(poolKey,x,y){
 if(!menuCanHide())return;
 var p=menuPinPop(),m=menuHiddenMap(),list=m[poolKey]||[];
 if(!list.length){p.classList.remove("show");return}
 p.innerHTML=list.map(function(k){
  var label=S.menuHiddenLabels[poolKey+"|"+k]||k;
  return '<button type="button" class="menu-restore-item" data-restore-pool="'
   +poolKey.replace(/"/g,"&quot;")+'" data-restore-item="'
   +String(k).replace(/"/g,"&quot;")+'">恢复 '+label.replace(/</g,"&lt;")+"</button>"}).join("");
 p.style.left=Math.max(8,Math.min(x,window.innerWidth-220))+"px";
 p.style.top=Math.max(8,Math.min(y+10,window.innerHeight-60-list.length*52))+"px";
 p.classList.add("show")}
function menuStyleMap(){
 if(!S.menuItemStyles||typeof S.menuItemStyles!=="object")S.menuItemStyles={};
 return S.menuItemStyles}
function menuStyleKey(poolKey,itemKey){return poolKey+"|"+itemKey}
function menuApplyItemStyle(el,poolKey,itemKey){
 if(!el)return;
 var st=menuStyleMap()[menuStyleKey(poolKey,itemKey)];
 if(st&&st.bg){el.style.setProperty("background",st.bg,"important");el._msBg=1}
 else if(el._msBg){el.style.removeProperty("background");el._msBg=0}
 if(st&&st.fg){el.style.setProperty("color",st.fg,"important");el._msFg=1;
  el.querySelectorAll("*").forEach(function(x){
   if(!x.classList.contains("menu-sort-tools"))
    x.style.setProperty("color",st.fg,"important")})}
 else if(el._msFg){el.style.removeProperty("color");el._msFg=0;
  el.querySelectorAll("*").forEach(function(x){x.style.removeProperty("color")})}
 if(st&&st.scale){el.style.zoom=st.scale!==1?st.scale:"";el._msZoom=1}
 else if(el._msZoom){el.style.zoom="";el._msZoom=0}}
function menuPinTargetKeys(f){
 if(!f||!f.el)return null;
 if(f.pool==="tile"||f.pool==="top")
  return{poolKey:f.pool,itemKey:jigKey(f.pool,f.el)};
 var c=f.pool;if(!c)return null;
 return{poolKey:c.getAttribute("data-menu-key")||menuPoolKey(c),
  itemKey:menuItemKey(f.el)}}
function menuPinPop(){
 var p=document.getElementById("menuPinPop");
 if(p)return p;
 p=document.createElement("div");p.id="menuPinPop";
 document.body.appendChild(p);
 p.addEventListener("click",function(e){
  e.stopPropagation();
  var rb=e.target.closest("[data-restore-item]");
  if(rb){menuRestoreItem(rb.getAttribute("data-restore-pool"),
    rb.getAttribute("data-restore-item"));
   p.classList.remove("show");_md.suppress=Date.now()+400;render();return}
  if(e.target.closest("#menuPinBtn"))menuDoPin();
  else if(e.target.closest("#menuHideBtn"))menuDoHide();
  else if(e.target.closest("#menuDelBtn"))menuDoHide();
  else if(e.target.closest("#menuStyleReset")){
   var f=_md.pinFor,k2=menuPinTargetKeys(f);
   if(f&&k2){delete menuStyleMap()[menuStyleKey(k2.poolKey,k2.itemKey)];
    menuApplyItemStyle(f.el,k2.poolKey,k2.itemKey);
    if(f.pool==="top")applyTopLayout();
    flushSave();p.classList.remove("show");render()}}});
 document.addEventListener("pointerdown",function(e){
  if(p.classList.contains("show")&&!p.contains(e.target))p.classList.remove("show")},true);
 return p}
function menuShowPin(el,pool,x,y){
 var p=menuPinPop();_md.pinFor={el:el,pool:pool};
 var keys=menuPinTargetKeys(_md.pinFor);
 var st=(keys&&menuStyleMap()[menuStyleKey(keys.poolKey,keys.itemKey)])||{};
 var cs=null;try{cs=getComputedStyle(el)}catch(_e){}
 function toHex(c){var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c||"");
  if(!m)return "#ffffff";
  return "#"+[m[1],m[2],m[3]].map(function(v){
   return ("0"+(+v).toString(16)).slice(-2)}).join("")}
 var bg=st.bg||toHex(cs&&cs.backgroundColor),fg=st.fg||toHex(cs&&cs.color);
 var sc=Math.round((st.scale||1)*100);
 p.innerHTML='<button type="button" id="menuPinBtn">置顶</button>'
  +'<div class="mp-row"><span>背景色</span><input type="color" id="mpBg" value="'+bg+'">'
  +'<span>文字色</span><input type="color" id="mpFg" value="'+fg+'"></div>'
  +'<div class="mp-row"><span>大小</span><input type="range" id="mpScale" min="70" max="150" step="5" value="'+sc+'">'
  +'<b id="mpScaleN">'+sc+'%</b></div>'
  +'<button type="button" id="menuStyleReset" class="menu-hide-btn">恢复默认颜色大小</button>'
  +(menuCanHide()?'<button type="button" id="menuHideBtn" class="menu-hide-btn">隐藏不显示</button>'
   +'<button type="button" id="menuDelBtn" class="menu-del-btn">删除（可恢复）</button>':"");
 p.style.left=Math.max(8,Math.min(x,window.innerWidth-260))+"px";
 p.style.top=Math.max(8,Math.min(y+10,window.innerHeight-340))+"px";
 p.classList.add("show");
 function upd(){
  var f=_md.pinFor,k2=menuPinTargetKeys(f);if(!f||!k2)return;
  var key=menuStyleKey(k2.poolKey,k2.itemKey);
  var cur=menuStyleMap()[key]||{};
  cur.bg=p.querySelector("#mpBg").value;
  cur.fg=p.querySelector("#mpFg").value;
  cur.scale=(+p.querySelector("#mpScale").value||100)/100;
  menuStyleMap()[key]=cur;
  p.querySelector("#mpScaleN").textContent=Math.round(cur.scale*100)+"%";
  menuApplyItemStyle(f.el,k2.poolKey,k2.itemKey);flushSave()}
 ["#mpBg","#mpFg","#mpScale"].forEach(function(sel){
  var inp=p.querySelector(sel);
  if(inp){inp.addEventListener("input",upd);
   inp.addEventListener("pointerdown",function(e){e.stopPropagation()})}})}
function menuDoPin(){
 var p=document.getElementById("menuPinPop");if(p)p.classList.remove("show");
 var f=_md.pinFor;_md.pinFor=null;if(!f||!f.el)return;
 _md.suppress=Date.now()+400;
 if(f.pool==="tile"||f.pool==="top"){
  var parent=f.el.parentNode;if(!parent)return;
  parent.insertBefore(f.el,parent.firstChild);
  if(typeof jigSync==="function"&&_jig.mode===f.pool)jigSync();
  else if(f.pool==="tile"){
   var keys=$$(".module-grid .module-card").map(function(x){return jigKey("tile",x)}).filter(Boolean);
   if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
   var rest=(S.moduleLayout.order||[]).filter(function(k){return keys.indexOf(k)<0});
   S.moduleLayout.order=keys.concat(rest);flushSave();render()}
  else if(typeof topLayoutCfg==="function"){
   topLayoutCfg().order=$$("#top > *").map(function(x){return jigKey("top",x)});
   flushSave();applyTopLayout()}
  return}
 var c=f.pool;if(!c)return;
 c.insertBefore(f.el,c.firstChild);menuSavePool(c)}
function menuDoHide(){
 var p=document.getElementById("menuPinPop");if(p)p.classList.remove("show");
 var f=_md.pinFor;_md.pinFor=null;if(!f||!f.el||!menuCanHide())return;
 _md.suppress=Date.now()+400;
 var label=(f.el.textContent||"").trim().replace(/\s+/g," ").slice(0,24);
 if(f.pool==="tile"||f.pool==="top"){
  menuHideItem(f.pool,jigKey(f.pool,f.el),label);render();return}
 var c=f.pool;if(!c)return;
 menuHideItem(c.getAttribute("data-menu-key")||menuPoolKey(c),
  menuItemKey(f.el),label);
 render()}
function menuDragTarget(e){
 var t=e.target;if(!t||!t.closest)return null;
 if(t.closest("#menuPinPop,#jiggleBar,.tile-tools,#aiFab,.menu-sort-toggle,.menu-sort-tools,.menu-restore-plus"))return null;
 var b=t.closest("button");if(!b||menuPureOp(b))return null;
 var c=b.parentElement;if(!c)return null;
 if(menuPoolEls().indexOf(c)<0)return null;
 if(menuPoolItems(c).indexOf(b)<0)return null;
 return{el:b,pool:c}}
document.addEventListener("pointerdown",function(e){
 if(e.button!==undefined&&e.button!==0)return;
 if(_jig.mode)return;/* 抖动态由原机制拖,置顶见下方长按 */
 var hit=menuDragTarget(e);if(!hit)return;
 _md.lp={el:hit.el,pool:hit.pool,x:e.clientX,y:e.clientY,id:e.pointerId,
  t0:Date.now(),armed:true,timer:setTimeout(function(){
   var lp=_md.lp;if(!lp||_md.drag)return;_md.lp=null;
   lp.el.classList.remove("menu-drag-armed");
   _md.suppress=Date.now()+600;
   menuShowPin(lp.el,lp.pool,lp.x,lp.y)},600)}},true);
document.addEventListener("pointermove",function(e){
 var lp=_md.lp;
 if(!_md.drag&&lp&&e.pointerId===lp.id&&lp.armed
  &&Math.abs(e.clientX-lp.x)+Math.abs(e.clientY-lp.y)>28){
  clearTimeout(lp.timer);
  var r0=lp.el.getBoundingClientRect();
  _md.drag={el:lp.el,pool:lp.pool,id:lp.id,sx:lp.x,sy:lp.y,
   ox:r0.left,oy:r0.top,moved:true};
  lp.el.classList.remove("menu-drag-armed");
  lp.el.classList.add("menu-dragging");
  _md.lp=null;lp=null}
 if(_md.drag&&e.pointerId===_md.drag.id){
  e.preventDefault();
  var d=_md.drag,dx=e.clientX-d.sx,dy=e.clientY-d.sy;
  if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true;
  var items=menuPoolItems(d.pool);
  for(var i=0;i<items.length;i++){
   var sib=items[i];if(sib===d.el)continue;
   var r=sib.getBoundingClientRect();
   if(!r.width||e.clientY<r.top-14||e.clientY>r.bottom+14)continue;
   var after=!!(d.el.compareDocumentPosition(sib)&Node.DOCUMENT_POSITION_FOLLOWING);
   if(e.clientX<r.left+r.width/2&&!after){d.pool.insertBefore(d.el,sib);break}
   if(e.clientX>=r.left+r.width/2&&after){d.pool.insertBefore(d.el,sib.nextSibling);break}}
  d.el.style.transform="";
  var cur=d.el.getBoundingClientRect();
  d.el.style.transform="translate("+(d.ox+dx-cur.left)+"px,"+(d.oy+dy-cur.top)+"px) scale(1.05)";
  return}
 if(!lp||e.pointerId!==lp.id)return;
 var dist=Math.abs(e.clientX-lp.x)+Math.abs(e.clientY-lp.y);
 if(!lp.armed&&dist>14){clearTimeout(lp.timer);_md.lp=null}
 },{passive:false,capture:true});
function menuPointerEnd(e){
 if(_md.drag&&e.pointerId===_md.drag.id){
  var d=_md.drag;_md.drag=null;
  d.el.classList.remove("menu-dragging");d.el.style.transform="";
  _md.suppress=Date.now()+400;
  menuSavePool(d.pool);return}
 var lp=_md.lp;
 if(lp&&e.pointerId===lp.id){
  clearTimeout(lp.timer);_md.lp=null;
  lp.el.classList.remove("menu-drag-armed")}}
document.addEventListener("pointerup",menuPointerEnd,true);
document.addEventListener("pointercancel",function(e){
 if(_md.drag&&e.pointerId===_md.drag.id){
  _md.drag.el.classList.remove("menu-dragging");
  _md.drag.el.style.transform="";_md.drag=null}
 if(_md.lp&&e.pointerId===_md.lp.id){
  clearTimeout(_md.lp.timer);
  _md.lp.el.classList.remove("menu-drag-armed");_md.lp=null}},true);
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
function winTabGo(t){
 if(!t)return;
 var cur=_winTabs.filter(function(x){return x.key===_winActive})[0];
 if(cur&&viewEl())cur.scroll=viewEl().scrollTop;
 var r=t.restore||{};
 view=r.view||"home";
 curTable=(view==="biz"&&r.curTable)?r.curTable:null;
 if(view!=="biz"){mergeMode="";mergeSel=[]}
 if(r.stockTab&&typeof stockTab!=="undefined"){stockTab=r.stockTab;
  if(r.stkRep&&typeof repSubByCat!=="undefined")repSubByCat.stock=r.stkRep;
  if(r.stkRepSet)window._stkRepSet=r.stkRepSet}
 if(r.grpTab&&typeof grpTab!=="undefined"){grpTab=r.grpTab;
  if(r.grpRep&&typeof repSubByCat!=="undefined")repSubByCat.group=r.grpRep}
 if(r.resSel){window._resSel=r.resSel;
  if(r.resGroup)window._resGroupOpen=r.resGroup}
 if(r.deviceTab&&typeof deviceTab!=="undefined")deviceTab=r.deviceTab;
 if(r.foldCat){if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=r.foldCat}
 if(r.foldKey){if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=r.foldKey}
 render();
 if(viewEl())viewEl().scrollTop=t.scroll||0;
 winTabsSync()}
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
function fitTableCards(){
 try{
  var _fmin=5;
  var shrink=function(el,avail){
   if(!el||!(avail>20))return;
   el.style.fontSize="";
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){c.style.fontSize=""});
   var w=el.scrollWidth;if(!(w>avail+1))return;
   var fs=parseFloat(getComputedStyle(el).fontSize)||14;
   var nf=Math.max(_fmin,Math.floor(fs*avail/w*10)/10);
   el.style.fontSize=nf+"px";
   if(el.scrollWidth>avail+1&&nf>_fmin-0.5){nf=Math.max(_fmin-0.5,Math.floor(nf*avail/el.scrollWidth*10)/10);el.style.fontSize=nf+"px"}
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){
    if(c.closest(".tbl-scroll")&&!c.closest(".island-static"))return;
    var cfs=parseFloat(getComputedStyle(c).fontSize)||fs;
    c.style.fontSize=Math.max(_fmin,Math.floor(cfs*avail/w*10)/10)+"px"})};
  document.querySelectorAll(".grid-tables .table-card,.res-table").forEach(function(card){
   var cs=getComputedStyle(card);
   var inner=card.clientWidth-parseFloat(cs.paddingLeft||0)-parseFloat(cs.paddingRight||0);
   if(!(inner>30))return;
   card.querySelectorAll(".tbl-info-text,.tbl-scroll").forEach(function(x){x.style.fontSize=""});
   var head=card.querySelector(".tbl-head");
   if(head){
    var shape=head.querySelector(".shape"),name=head.querySelector(".tbl-name");
    if(shape){shape.style.width="";shape.style.height="";shape.style.fontSize=""}
    if(name){
     var gap=parseFloat(getComputedStyle(head).gap||0)||0;
     var avail=inner-(shape?shape.offsetWidth+gap:0);
     shrink(name,avail);
     if(shape&&name.scrollWidth>avail+1){
      var sw=Math.max(20,Math.floor(shape.offsetWidth*avail/Math.max(1,name.scrollWidth)));
      shape.style.width=sw+"px";shape.style.height=sw+"px";
      shape.style.fontSize=Math.max(10,Math.floor(sw*0.48))+"px";
      shrink(name,inner-sw-gap)}}}
   card.querySelectorAll(".tbl-body>div:not(.tbl-info-text):not(.tbl-expand-extra),.tbl-body>.muted,.tbl-body>.money,.rt-sub,.rt-detail,.rt-pre,.tbl-checkout span").forEach(function(el){
    if(el.classList.contains("tbl-scroll")){shrink(el,inner);return}
    shrink(el,inner)});
   /* 预订卡首行：桌号+状态徽标一行不出边 */
   if(card.classList.contains("res-table")){
    var b=card.querySelector("b"),bd=card.querySelector(".badge");
    if(b&&bd&&b.parentElement===card){
     var tot=b.offsetWidth+bd.offsetWidth+8;
     if(tot>inner){var r=inner/tot;
      [b,bd].forEach(function(el){var fs=parseFloat(getComputedStyle(el).fontSize)||14;
       el.style.fontSize=Math.max(_fmin,Math.floor(fs*r*10)/10)+"px"})}}}}
  )
 }catch(e){}}
if(!window._tblFitResize){window._tblFitResize=1;
 var _tfr=null;window.addEventListener("resize",function(){
  clearTimeout(_tfr);_tfr=setTimeout(fitTableCards,120)})}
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


