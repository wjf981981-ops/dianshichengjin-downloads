/* split-deep2: modules/shared/03-topbar-search.js 第2-801行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 03-topbar-search.js：顶栏/渲染/搜索/升级/拖动/窗口标签（原 index.html 9063-12026 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 顶栏与渲染 ---------- */
/* 没有左侧导航：各模块从首页卡片进入，顶栏「返回首页」回卡片页。
   挂单、叫号是营业操作，入口在桌台营业界面里；
   服务员点餐入口在营业界面，电子秤在设备模块里，打印模块放打印机和小票单据设置。 */
function __fsc105643(__fsL105642){
try{document.body.classList.toggle("lite-no-fx",liteMode()||isAndroidApp())}catch(e){}
__fsL105642.sab=($("#storeAlertBtn"));__fsL105642.cs2=(merchantLoggedStore()||currentStore());
if(__fsL105642.sab){__fsL105642.st2=(storeState(__fsL105642.cs2));__fsL105642.dl2=(expiryDaysLeft(__fsL105642.cs2));
  __fsL105642.remind2=(__fsL105642.cs2&&__fsL105642.st2==="active"&&__fsL105642.dl2!==null&&__fsL105642.dl2<0);
  __fsL105642.near2=(__fsL105642.cs2&&__fsL105642.st2==="active"&&expiryRemindHit(__fsL105642.cs2));
  __fsL105642.sab.style.display=__fsL105642.cs2&&(__fsL105642.st2!=="active"||__fsL105642.remind2||__fsL105642.near2)?"":"none";
  __fsL105642.sab.textContent=__fsL105642.st2==="expired"?"账号已到期 · 点此续费"
   :__fsL105642.st2==="disabled"?"账号已停用 · 点此续费"
   :__fsL105642.remind2?"账号已到期未停用 · 点此续费"
   :"账号还剩 "+__fsL105642.dl2+" 天到期 · 点此续费"}
__fsL105642.pab=($("#printAlertBtn"));__fsL105642.pac=($("#printAlertClose"));
}
function __fsc105644(__fsL105642){
if(__fsL105642.pab){__fsL105642.failedJobs=((S.printQueue||[]).filter(function(j){return j.status==="failed"||j.status==="queued"}));
  __fsL105642.pfOn=(!S.settings||S.settings.printFaultAlert!==false);
  __fsL105642.pfShow=(__fsL105642.pfOn&&__fsL105642.failedJobs.length&&(view==="biz"||view==="fast")
   &&window._pfDismiss!==__fsL105642.failedJobs.length);
  __fsL105642.pab.style.display=__fsL105642.pfShow?"":"none";
  if(__fsL105642.pac)__fsL105642.pac.style.display=__fsL105642.pfShow?"":"none";
  __fsL105642.pab.textContent="打印故障 "+__fsL105642.failedJobs.length+" 单待补打"}
__fsL105642.hb=($("#homeBtn"));
if(__fsL105642.hb)__fsL105642.hb.style.display=(view==="home"||view==="join"||view==="apply")?"none":"";
__fsL105642.bb=($("#backBtn"));
}
function __fsc105645(__fsL105642){
if(__fsL105642.bb)__fsL105642.bb.style.display=(view==="home"||view==="join"||view==="apply"||!merchantLoggedStore())?"none":"";
__fsL105642.mbar=($("#maintBar"));
if(__fsL105642.mbar){
  if(_rolePreview&&merchantLoggedStore()){
   __fsL105642.mbar.style.display="flex";__fsL105642.mbar.className="";
   __fsL105642.mbar.innerHTML="<span>职务预览中 · 当前按「"+esc(_rolePreview)
    +"」权限显示，刷新页面自动恢复老板身份</span>"
    +'<button class="btn danger" data-act="role-preview-exit">退出预览</button>'}
  else if(maintActive()&&merchantLoggedStore()){
   __fsL105642.mbar.style.display="flex";__fsL105642.mbar.className="";
   __fsL105642.mbar.innerHTML="<span>平台维护中 · "+esc(maintSession.operator||"罗夏")
    +"（平台总账号）正在维护本店 · 剩余 "+maintMinutesLeft()
    +" 分钟自动退出 · 本次进入已记操作日志</span>"
    +'<span>退出点右上角「⚙ 设置」→「退出系统」</span>'}
  else if(testMode&&merchantLoggedStore()){
   __fsL105642.mbar.style.display="flex";__fsL105642.mbar.className="test";
   __fsL105642.mbar.innerHTML="<span>测试店 · 演示数据，全功能全模块，永不过期；和真实门店数据完全隔离</span>"}
  else __fsL105642.mbar.style.display="none"}
__fsL105642.msx=(merchantLoggedStore());
}
function __fsc105646(__fsL105642){
__fsL105642.mTitle=(__fsL105642.msx?((__fsL105642.msx.storeName||(S.store&&S.store.name)||"")+" · 商户号 "+__fsL105642.msx.merchantId):"");
__fsL105642.snT=($("#storeName"));
if(__fsL105642.snT)__fsL105642.snT.title=__fsL105642.mTitle;
__fsL105642.sbT=($("#sysBrand"));
if(__fsL105642.sbT)__fsL105642.sbT.title=__fsL105642.mTitle;
if(typeof refreshUpgradeBtn==="function")try{refreshUpgradeBtn()}catch(e){}
__fsL105642.ttb=($("#termTopBtn"));
if(__fsL105642.ttb){__fsL105642.ttb.style.display=__fsL105642.msx?"":"none";
  __fsL105642.ttd=(document.getElementById("termTopDot"));
  if(__fsL105642.ttd){__fsL105642.termOn=(0);try{__fsL105642.termOn=termOnlineCount()}catch(e){}
   __fsL105642.ttd.textContent=__fsL105642.termOn;__fsL105642.ttd.style.display=__fsL105642.termOn?"":"none"}}
__fsL105642.vt=($("#viewTitle"));
if(__fsL105642.vt){__fsL105642.vt.className="";__fsL105642.vt.innerHTML="";__fsL105642.vt.style.display="none"}
updateVer();
__fsL105642.locked=(typeof storeLocked==="function"&&storeLocked());
document.body.classList.toggle("store-locked",__fsL105642.locked);
}
function __fsc105647(__fsL105642){
["verCall","waitTopBtn","printAlertBtn","termTopBtn","merchantBtn","homeBtn"].forEach(function(id){
  var b=document.getElementById(id);if(b&&__fsL105642.locked)b.style.display="none"});
__fsL105642.bellDot=(document.getElementById("bellDot"));
if(__fsL105642.bellDot){__fsL105642.bellUn=(0);try{__fsL105642.bellUn=cxUnreadTotal()}catch(e){}
  __fsL105642.bellDot.textContent=__fsL105642.bellUn;__fsL105642.bellDot.style.display=__fsL105642.bellUn?"":"none"}
__fsL105642.custBtn=(document.querySelector('#top [data-act="go"][data-v="custom"]'));
if(__fsL105642.custBtn)__fsL105642.custBtn.style.display=__fsL105642.locked?"none":"";
__fsL105642.gs=($("#globalSearch"));
if(__fsL105642.gs){__fsL105642.gs.disabled=__fsL105642.locked;if(__fsL105642.locked){__fsL105642.gs.value="";renderGlobalResults("")}}
}
function renderNav(){var __fsL105642={__this:this,__args:arguments};var __hs=[__fsc105643,__fsc105644,__fsc105645,__fsc105646,__fsc105647];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105642);if(__o&&__o.__r)return __o.v}}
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
function __fsc105649(__fsL105648){
__fsL105648.idx=([]);
NAV.forEach(function(n){if(n[0]!=="home"&&modeNavAllowed(n[0])&&!menuIsHidden("tile",n[0])
  &&(n[0]!=="bakery"||(S.store&&S.store.mode==="烘焙")))
  __fsL105648.idx.push({group:"菜单",name:n[1],sub:"打开模块",kind:"view",v:n[0],key:n[1]})});
GLOBAL_REPORTS.forEach(function(r){if(!modeNavAllowed(r[1])||menuIsHidden("tile",r[1]))return;
  __fsL105648.idx.push({group:"报表",name:r[0],
  sub:"报表",kind:"view",v:r[1],anchor:r[3]||"",key:r[0]+" "+r[2]})});
}
function __fsc105650(__fsL105648){
GLOBAL_SETTINGS.forEach(function(r){
  if(r[1]==="bakery"&&!(S.store&&S.store.mode==="烘焙"))return;
  if(!modeNavAllowed(r[1])||menuIsHidden("tile",r[1]))return;
  if(isFastFoodMode()&&(["tableCard","marketCard","miniTableQrCard"].indexOf(r[3]||"")>=0
   ||/桌台|桌码|等位|预订|烘焙/.test(r[0]+" "+r[2])))return;
  __fsL105648.idx.push({group:"设置",name:r[0],
  sub:"设置",kind:"view",v:r[1],anchor:r[3]||"",key:r[0]+" "+r[2]})});
}
function __fsc105651(__fsL105648){
(S.dishes||[]).forEach(function(d){__fsL105648.idx.push({group:"菜品",name:d.name,
  sub:(d.cat||"")+" · "+d.price+(d.soldout?" · 已售罄":""),
  kind:"dish",v:isFastFoodMode()?"fast":"biz",q:d.name,key:d.name+" "+(d.cat||"")})});
(S.members||[]).forEach(function(m){__fsL105648.idx.push({group:"会员",name:m.name,
  sub:(m.level||"")+" · "+(m.phone||"")+" · 余额"+(m.balance||0),
  kind:"member",v:"members",q:m.name,
  key:m.name+" "+(m.phone||"")+" "+(m.cardNo||"")+" "+(m.level||"")})});
}
function __fsc105652(__fsL105648){
(S.inventory||[]).forEach(function(i){__fsL105648.idx.push({group:"库存",name:i.name,
  sub:"剩 "+i.qty+(i.unit||"")+(i.qty<=(i.warn||0)?" · 低于预警":""),
  kind:"stock",v:"stock",q:i.name,
  key:i.name+" "+(i.supplier||"")+" "+(i.cat||"")})});
if(!isFastFoodMode())(S.tables||[]).forEach(function(t){__fsL105648.idx.push({group:"桌台",name:t.name+" 桌",
  sub:(t.area||"")+" · "+(t.status==="busy"?"用餐中":
   t.status==="reserved"?"已预订":"空闲"),
  kind:"view",v:"biz",key:t.name+" "+(t.area||"")+" 桌台"})});
}
function __fsc105653(__fsL105648){
(S.apDevices||[]).forEach(function(a){__fsL105648.idx.push({group:"设备",name:a.name,
  sub:"AP · "+(a.ip||"")+" · "+(a.status==="online"?"在线":"离线"),
  kind:"view",v:"monitor",key:a.name+" AP "+(a.ip||"")+" "+(a.place||"")})});
(S.printers||[]).forEach(function(p){__fsL105648.idx.push({group:"设备",name:p.name,
  sub:"打印机 · "+(p.ip||""),kind:"view",v:"printers",
  key:p.name+" 打印机 "+(p.ip||"")})});
if(typeof secCan==="function")
  __fsL105648.idx=__fsL105648.idx.filter(function(x){return secCan(x.v)});
return {__r:1,v:(__fsL105648.idx)};
}
function globalSearchIndex(){var __fsL105648={__this:this,__args:arguments};var __hs=[__fsc105649,__fsc105650,__fsc105651,__fsc105652,__fsc105653];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105648);if(__o&&__o.__r)return __o.v}}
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
var BUILD_VERSION="v1.0.90";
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
function __fsc105655(__fsL105654){
__fsL105654.hasNew=(upg.latest&&verCmp(upg.latest,upg.current||APP_VERSION)>0);
__fsL105654.h=('<div class="upg-vers">'
  +'<div class="upg-ver"><span>当前版本</span><b>'+esc(upg.current||APP_VERSION)+'</b></div>'
  +'<div class="upg-ver'+(__fsL105654.hasNew?" new":"")+'"><span>最新版本</span><b>'
  +(upg.latest?esc(upg.latest)
    :upg.phase==="checking"?"正在查…"
    :upg.phase==="error"?"没查到":"正在查…")+'</b></div></div>');
__fsL105654.st=("");__fsL105654.cls=("");__fsL105654.bar=("");__fsL105654.meta=("");
}
function __fsc105656(__fsL105654){
if(upg.phase==="checking"){
  __fsL105654.st="<b>正在检查新版…</b>";
  __fsL105654.bar='<div class="upg-bar"><div class="upg-fill indet"></div></div>'}
 else if(upg.phase==="available"){
  __fsL105654.cls=" avail";
  __fsL105654.st="<b>发现新版 "+esc(upg.latest)+"</b>"}
 else if(upg.phase==="latest"){
  __fsL105654.cls=" ok";
  __fsL105654.st="<b>✓ 已是最新版</b>"}
 else if(upg.phase==="downloading"){
  __fsL105654.st="<b>正在下载新版 "+esc(upg.latest)+"…</b>";
  __fsL105654.bar='<div class="upg-bar"><div class="upg-fill" style="width:'
   +Math.max(2,Math.min(100,upg.pct))+'%"></div></div>';
  __fsL105654.meta='<div class="upg-meta"><span class="upg-pct">'+Math.round(upg.pct)
   +'%</span><span>'+upgMb(upg.loaded)
   +(upg.total?" / "+upgMb(upg.total):"")+"</span>"
   +(upg.speed?'<span>'+upgMb(upg.speed)+"/秒</span>":"")+"</div>"}
 else if(upg.phase==="waitingHost"){
  __fsL105654.st="<b>等待电脑版程序回应…</b>";
  __fsL105654.bar='<div class="upg-bar"><div class="upg-fill indet"></div></div>'}
 else if(upg.phase==="hostProgress"){
  __fsL105654.st="<b>电脑版程序正在升级…</b>"
   +(upg.hostMsg?"<br>"+esc(upg.hostMsg):"");
  __fsL105654.bar='<div class="upg-bar"><div class="upg-fill" style="width:'
   +Math.max(2,Math.min(100,upg.pct))+'%"></div></div>';
  __fsL105654.meta='<div class="upg-meta"><span class="upg-pct">'
   +Math.round(upg.pct)+"%</span></div>"}
 else if(upg.phase==="done"){
  __fsL105654.cls=" ok";
  __fsL105654.st="<b>✓ 下载完成，正在进入新版…</b>"}
 else if(upg.phase==="error"){
  __fsL105654.cls=" err";
  __fsL105654.st="<b>升级没成功</b><br>"+esc(upg.error||"检查失败，请重试。")}
 else if(isHostShell()){
  __fsL105654.st="<b>可立即升级</b>"}
 else{
  __fsL105654.st="<b>尚未检查</b>"}
__fsL105654.h+='<div class="upg-state'+__fsL105654.cls+'">'+__fsL105654.st+__fsL105654.bar+__fsL105654.meta+'</div>';
__fsL105654.h+='<div class="upg-actions">';
}
function __fsc105657(__fsL105654){
if(upg.phase==="checking")
  __fsL105654.h+='<button class="btn pri big grow" disabled>检查中…</button>';
 else if(upg.phase==="available")
  __fsL105654.h+='<button class="btn pri big grow" data-act="upgrade-now">立即升级到 '
   +esc(upg.latest)+'</button>'
   +'<button class="btn big" data-act="upgrade-check">重新检查</button>';
 else if(upg.phase==="latest")
  __fsL105654.h+='<button class="btn big grow" data-act="upgrade-check">重新检查</button>';
 else if(upg.phase==="downloading")
  __fsL105654.h+='<button class="btn danger big grow" data-act="upgrade-cancel">取消下载</button>';
 else if(upg.phase==="waitingHost"||upg.phase==="hostProgress")
  __fsL105654.h+='<button class="btn pri big grow" disabled>升级中…</button>';
 else if(upg.phase==="done")
  __fsL105654.h+='<button class="btn pri big grow" disabled>正在进入新版…</button>';
 else if(upg.phase==="error")
  __fsL105654.h+='<button class="btn pri big grow" data-act="'
   +(upg.errKind==="download"||upg.errKind==="host"
     ?"upgrade-now":"upgrade-check")+'">重试</button>';
 else if(isHostShell())
  __fsL105654.h+='<button class="btn pri big grow" data-act="upgrade-now">立即升级</button>';
 else
  __fsL105654.h+='<button class="btn pri big grow" data-act="upgrade-check">检查更新</button>';
__fsL105654.h+='<button class="btn big" data-act="close">关闭</button></div>';
__fsL105654.h+='<div class="upg-install"><span>在线安装网址</span><b>https://dianshichengjin-downloads.pages.dev/</b>'
  +'<div class="row"><button class="btn" data-act="upgrade-install-open">打开网址</button>'
  +'<button class="btn" data-act="upgrade-install-copy">复制网址</button></div></div>';
return {__r:1,v:(__fsL105654.h)};
}
function upgradeHtml(){var __fsL105654={__this:this,__args:arguments};var __hs=[__fsc105655,__fsc105656,__fsc105657];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105654);if(__o&&__o.__r)return __o.v}}
function updateUpgradeUi(){
 refreshUpgradeBtn();
 if(typeof refreshLoginUpgrade==="function")try{refreshLoginUpgrade()}catch(e){}
 var box=document.getElementById("upgradeBox");
 if(box)box.innerHTML=upgradeHtml()}
function __fsp105659(__fsL105658){return (window.dscjUpdate.check().then(function(r){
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
  updateUpgradeUi();if(__fsL105658.cb)__fsL105658.cb(upg.latest||null)
 }))}
function __fsp105660(__fsL105658){return (function(e){
  upg.checkedAt=Date.now();upg.errKind="check";
  upg.error="检查失败："+String(e&&e.message||e)+"，检查网络后重试。";
  if(upg.phase!=="downloading")upg.phase="error";
  updateUpgradeUi();if(__fsL105658.cb)__fsL105658.cb(null)})}
function __fsc105661(__fsL105658){
if(!(window.dscjUpdate&&window.dscjUpdate.check)){if(__fsL105658.cb)__fsL105658.cb(null);return {__r:1,v:(false)};}
if(upg.phase!=="downloading")upg.phase="checking";
updateUpgradeUi();
void(__fsp105659(__fsL105658).catch(__fsp105660(__fsL105658)));
return {__r:1,v:(true)};
}
function checkUpgradeHost(cb){var __fsL105658={__this:this,__args:arguments};__fsL105658.cb=cb;var __hs=[__fsc105661];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105658);if(__o&&__o.__r)return __o.v}}
function openUpgradeModal(){
 showModal('<div class="upg-head"><div class="logout-seal" aria-hidden="true">点</div>'
  +'<div class="upg-brand">点食成金</div>'
  +'<div class="upg-title">系统升级</div></div>'
  +'<div id="upgradeBox">'+upgradeHtml()+"</div>",true,"upg-modal");
 if(upg.phase==="downloading"||upg.phase==="checking"
   ||upg.phase==="waitingHost"||upg.phase==="hostProgress")return;
 checkUpgrade(null)}
var _upgCheckCbs=null;
function __fsp105663(__fsL105662){return (fetch(location.pathname+"?upgrade-check="+Date.now(),
  {cache:"no-store",headers:{Range:"bytes=0-8191"},
   signal:__fsL105662.ctrl?__fsL105662.ctrl.signal:undefined})
 .then(function(r){
  if(!r.ok&&r.status!==206)throw new Error("http"+r.status);
  if(r.body&&r.body.getReader){
   var reader=r.body.getReader(),dec=null,buf="",read=0;
   try{dec=new TextDecoder()}catch(e){}
   var step=function(){
    return reader.read().then(function(res){
     if(res.done){
      var v=__fsL105662.parseVer(buf);clearTimeout(__fsL105662.timer);
      __fsL105662.finish(v,v?null:"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。");
      return}
     read+=res.value.length;
     buf+=dec?dec.decode(res.value,{stream:true})
       :String.fromCharCode.apply(null,res.value);
     var v2=__fsL105662.parseVer(buf);
     if(v2){clearTimeout(__fsL105662.timer);
      try{reader.cancel()}catch(e){}
      __fsL105662.finish(v2);return}
     if(read>262144){clearTimeout(__fsL105662.timer);
      try{reader.cancel()}catch(e){}
      __fsL105662.finish(null,"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。");
      return}
     return step()})};
   return step()}
  return r.text().then(function(t){
   clearTimeout(__fsL105662.timer);
   var v=__fsL105662.parseVer(t.slice(0,262144));
   __fsL105662.finish(v,v?null:"服务器页面里没查到版本号，没法判断有没有新版，稍后再试。")})}))}
function __fsp105664(__fsL105662){return (function(e){
  clearTimeout(__fsL105662.timer);
  if(__fsL105662.timedOut)return;
  __fsL105662.finish(null,e&&/^http/.test(e.message)
   ?"服务器返回错误（"+e.message.replace("http","HTTP ")+"），稍后再试。"
   :"连不上服务器：检查网络后重试。")})}
function __fsc105665(__fsL105662){
if(window.dscjUpdate&&window.dscjUpdate.check){checkUpgradeHost(__fsL105662.cb);return {__r:1,v:undefined};}
if(isHostShell()||!/^https?:$/.test(location.protocol)){
  upg.errKind="check";upg.checkedAt=Date.now();
  upg.error="当前版本暂时查不到新版，请用新版安装包升级。";
  if(upg.phase!=="downloading")upg.phase="error";
  updateUpgradeUi();if(__fsL105662.cb)__fsL105662.cb(null);return {__r:1,v:undefined};}
if(_upgCheckCbs){if(__fsL105662.cb)_upgCheckCbs.push(__fsL105662.cb);return {__r:1,v:undefined};}
_upgCheckCbs=__fsL105662.cb?[__fsL105662.cb]:[];
__fsL105662.wasPhase=(upg.phase);
if(__fsL105662.wasPhase!=="downloading")upg.phase="checking";
updateUpgradeUi();
__fsL105662.done=(false);
}
function __fsc105666(__fsL105662){
__fsL105662.finish=(function(latest,err){
  if(__fsL105662.done)return;__fsL105662.done=true;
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
    upg.phase=document.getElementById("upgradeBox")?"error":__fsL105662.wasPhase;
   if(upg.phase==="checking")upg.phase="idle"}
  updateUpgradeUi();
  cbs.forEach(function(f){try{f(latest)}catch(e){}})});
__fsL105662.ctrl=(null);__fsL105662.timedOut=(false);
try{__fsL105662.ctrl=new AbortController()}catch(e){}
__fsL105662.timer=(setTimeout(function(){
  __fsL105662.timedOut=true;if(__fsL105662.ctrl)try{__fsL105662.ctrl.abort()}catch(e){}
  __fsL105662.finish(null,"检查超时（15秒没回应）：网络太慢或服务器没反应，检查网络后重试。")},15000));
__fsL105662.parseVer=(function(t){
  var m=String(t).match(/name="app-version" content="v?([\d]+(?:\.[\d]+){1,3})"/);
  return m?"v"+m[1]:null});
void(__fsp105663(__fsL105662).catch(__fsp105664(__fsL105662)));
}
function checkUpgrade(cb){var __fsL105662={__this:this,__args:arguments};__fsL105662.cb=cb;var __hs=[__fsc105665,__fsc105666];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105662);if(__o&&__o.__r)return __o.v}}
var _upgDlCtrl=null,_upgHostTimer=null;
function upgradeFail(kind,msg){
 _upgrading=false;upg.phase="error";upg.errKind=kind;upg.error=msg;
 updateUpgradeUi();toast("升级没成功："+msg)}
function __fsp105668(__fsL105667){return (fetch(location.pathname+"?upgrade-dl="+Date.now(),
  {cache:"no-store",signal:__fsL105667.ctrl?__fsL105667.ctrl.signal:undefined})
 .then(function(r){
  if(!r.ok)throw new Error("http"+r.status);
  upg.total=parseInt(r.headers.get("content-length"),10)||0;
  if(r.body&&r.body.getReader){
   var reader=r.body.getReader(),dec=null;
   try{dec=new TextDecoder()}catch(e){}
   var step=function(){
    return reader.read().then(function(res){
     if(res.done){upg.pct=100;updateUpgradeUi();__fsL105667.verify();return}
     upg.loaded+=res.value.length;
     if(__fsL105667.head.length<65536)
      __fsL105667.head+=dec?dec.decode(res.value,{stream:true})
        :String.fromCharCode.apply(null,res.value.slice(0,8192));
     var el=(Date.now()-__fsL105667.started)/1000;
     if(el>0.3)upg.speed=upg.loaded/el;
     if(upg.total)upg.pct=Math.min(99,upg.loaded/upg.total*100);
     else upg.pct=Math.min(95,upg.loaded/16000);
     if(Date.now()-__fsL105667.lastUi>200){__fsL105667.lastUi=Date.now();updateUpgradeUi()}
     return step()})};
   return step()}
  return r.text().then(function(t){
   __fsL105667.head=t.slice(0,65536);upg.loaded=t.length;upg.pct=100;
   updateUpgradeUi();__fsL105667.verify()})}))}
function __fsp105669(__fsL105667){return (function(e){
  _upgDlCtrl=null;
  if(e&&e.name==="AbortError"){
   _upgrading=false;upg.phase="available";updateUpgradeUi();
   toast("已取消下载");return}
  upgradeFail("download",e&&/^http/.test(e.message)
   ?"下载失败，服务器返回错误（"+e.message.replace("http","HTTP ")+"），重试一次。"
   :"下载中断：网络断了或太慢，检查网络后重试。")})}
function __fsc105670(__fsL105667){
__fsL105667.latest=(upg.latest);
upg.phase="downloading";
upg.pct=0;
upg.loaded=0;
upg.total=0;
upg.speed=0;
_upgrading=true;
updateUpgradeUi();
__fsL105667.ctrl=(null);
try{__fsL105667.ctrl=new AbortController()}catch(e){}
_upgDlCtrl=__fsL105667.ctrl;
__fsL105667.started=(Date.now());__fsL105667.lastUi=(0);__fsL105667.head=("");
__fsL105667.parseVer=(function(t){
  var m=String(t).match(/name="app-version" content="v?([\d]+(?:\.[\d]+){1,3})"/);
  return m?"v"+m[1]:null});
__fsL105667.verify=(function(){
  var got=__fsL105667.parseVer(__fsL105667.head);
  _upgDlCtrl=null;
  if(got&&verCmp(got,__fsL105667.latest)===0&&verCmp(got,APP_VERSION)>0){
   upg.phase="done";upg.pct=100;_upgrading=false;
   flushSave();updateUpgradeUi();
   toast("新版 "+got+" 下载完成，正在进入…");
   setTimeout(function(){
    location.replace(location.pathname+"?t="+Date.now())},700);
   return}
  if(__fsL105667.attempt<1){downloadLatest(__fsL105667.attempt+1);return}
  upgradeFail("download","下载到的还是 "+(got||"未知版本")+"，不是新版 "
   +__fsL105667.latest+"，服务器缓存还没更新，稍后再点升级。")});
void(__fsp105668(__fsL105667).catch(__fsp105669(__fsL105667)));
}
function downloadLatest(attempt){var __fsL105667={__this:this,__args:arguments};__fsL105667.attempt=attempt;var __hs=[__fsc105670];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105667);if(__o&&__o.__r)return __o.v}}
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
