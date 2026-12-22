 h+='<div class="card" id="voiceCard"><h3>语音播报 · 小助手</h3>'
  +'<label class="switch"><input type="checkbox" id="vc-on" '+(st.voice.on?"checked":"")+'> 语音播报</label>'
  +'<p class="muted" id="voiceNow">'+esc(voiceNowText())+'</p>'
  +'<div class="row" style="gap:8px;margin:10px 0"><label class="f" style="margin:0"><span>小助手名字</span>'
  +'<input id="assist-name-input" value="'+esc(assistantName())+'" maxlength="12" aria-label="小助手名字"></label>'
  +'<button class="btn pri" data-act="assist-rename-save">保存名字</button></div>'
  +assistantNameStyleHtml()
  +'<h3 style="margin:14px 0 8px">选择语音包（22个音色角色，点选试听）</h3>'
  +voiceChipsHtml("assist-voice-type",ensureVoiceCfg().type)
  +systemVoicePickerHtml("vc")
  +'<div class="cols"><label class="f"><span>音量</span><input type="range" id="vc-vol" min="0" max="1" step="0.05" value="'+st.voice.volume+'" aria-label="音量"></label>'
  +'<label class="f"><span>语速 <b id="vc-rate-val">'+Number(st.voice.rate).toFixed(2)+'</b></span><input type="range" id="vc-rate" min="0.6" max="1.4" step="0.02" value="'+st.voice.rate+'" aria-label="语速" oninput="document.getElementById(\'vc-rate-val\').textContent=Number(this.value).toFixed(2)" onchange="voiceSliderPreview()"></label>'
  +'<label class="f"><span>音调 <b id="vc-pitch-val">'+Number(st.voice.pitch||1).toFixed(2)+'</b></span><input type="range" id="vc-pitch" min="0.7" max="1.4" step="0.02" value="'+(st.voice.pitch||1)+'" aria-label="音调" oninput="document.getElementById(\'vc-pitch-val\').textContent=Number(this.value).toFixed(2)" onchange="voiceSliderPreview()"></label></div>'
  +'<div class="row"><button class="btn teal big" data-act="voice-preview">▶ 试听小助手</button>'
  +'<button class="btn pri big" data-act="voice-save">保存播报设置</button></div>'
  +'<div class="row" style="margin-top:8px">'
  +[["pay","收款到账"],["scan","客人扫码下单"],["waiter","呼叫服务员"],["call","等位到时"],["reserve","预订到店"],["stock","沽清/库存预警"],["print","打印故障"]].map(function(ev){
     return '<label class="switch"><input type="checkbox" id="vc-ev-'+ev[0]+'" '+(st.voice.events[ev[0]]?"checked":"")+"> "+ev[1]+"</label>"}).join("")
  +'</div>'
  +(function(){var cc=voiceCallCfg();return ''
   +'<h3 style="margin:18px 0 8px">扫码叫号 · 读客户信息</h3>'
   +'<div class="row">'
   +'<label class="switch"><input type="checkbox" id="vc-callbtn-on" '+(fastCallBtnOn()?"checked":"")+' onchange="setFastCallBtn(this.checked)"> 显示叫号按钮（当前业态：'+esc(S.store.mode)+'）</label>'
   +'<label class="switch"><input type="checkbox" id="vc-callqr-on" '+(cc.on?"checked":"")+'> 扫制作单二维码自动叫号</label>'
   +'<label class="switch"><input type="checkbox" id="vc-print-qr" '+(cc.printQr?"checked":"")+'> 制作单/后厨单带二维码</label>'
   +'<label class="switch"><input type="checkbox" id="vc-read-customer" '+(cc.readCustomer?"checked":"")+'> 叫号时读客户信息</label>'
   +'</div><div class="cols">'
   +'<label class="f"><span>手机号怎么读</span><select id="vc-call-phone" aria-label="手机号怎么读">'
   +[["tail","只读尾号"],["full","读完整手机号"],["none","不读手机号"]]
     .map(function(o){return '<option value="'+o[0]+'" '+(cc.phone===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>快餐叫号读法（{号码}{姓名}{手机}{菜品}{店名}）</span>'
   +'<input id="vc-call-template" value="'+esc(cc.template)+'" aria-label="快餐叫号读法"></label>'
   +'<label class="f"><span>桌台叫号读法（{桌台}{姓名}{人数}{菜品}）</span>'
   +'<input id="vc-table-template" value="'+esc(cc.templateTable)+'" aria-label="桌台叫号读法"></label>'
   +'</div><div class="row">'
   +'<button class="btn teal" data-act="voice-call-preview">▶ 试听叫号读法</button>'
   +'<button class="btn" data-act="call-scan-open">📷 扫制作单叫号</button>'
   +'<span class="muted">扫制作单二维码自动叫号</span>'
   +'</div>'})()
  +'<div class="row" style="margin-top:8px">'
  +'<button class="btn" data-act="sim-scan">客人扫码下单</button>'
  +'<button class="btn" data-act="sim-waiter">呼叫服务员</button>'
  +'<button class="btn" data-act="sim-reserve">预订到店</button></div></div>';
 h+='<div class="card"><h3>自带输入法</h3>'
  +'<div class="row"><select id="ime-default" aria-label="默认输入法">'
  +[["pinyin","中文 · 全拼"],["shuangpin","中文 · 双拼"],["wubi","中文 · 五笔"],["hand","中文 · 手写"],
    ["en","英文"],["ja","日文"],["ko","韩文"]].map(function(l){
     return '<option value="'+l[0]+'" '+(S.settings.ime===l[0]?"selected":"")+">"+l[1]+"</option>"}).join("")
  +'</select><button class="btn pri" data-act="ime-save">保存默认输入法</button></div>'
  +'<div class="row" style="margin-top:14px"><label class="f" style="margin:0"><span>屏幕键盘</span>'
  +'<select id="screen-kb-mode" aria-label="屏幕键盘">'
  +[["auto","自动（触摸屏弹出）"],["on","总是弹出"],["off","关闭（用系统键盘）"]].map(function(o){
     return '<option value="'+o[0]+'" '+(kbScreenMode()===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<input id="ime-test-num" type="number" min="0" step="0.01" placeholder="金额" aria-label="金额小键盘测试" style="width:150px"></div>'
  +'<div class="row" style="margin-top:14px"><input id="ime-test" class="grow" placeholder="输入" aria-label="输入法测试">'
  +'<button class="btn teal" data-act="ime-open">打开输入法</button></div></div>';
 {
 h+='<div class="card"><h3>微信对接 <span class="badge b-busy">未接通</span></h3>'
  +''
  +'<div class="cols"><div><h3 style="font-size:15px">小程序</h3>'
  +'<label class="f"><span>小程序 AppID</span><input id="wx-mini-id" value="'+esc(S.wechat.miniAppId)+'" placeholder="wx 开头 18 位" aria-label="小程序 AppID"></label>'
  +'<label class="f"><span>小程序 AppSecret</span><input id="wx-mini-secret" type="password" value="" placeholder="'+(S.wechat.miniSecret?"已保存，不回显；要改才填新的":"32 位密钥")+'" aria-label="小程序密钥"></label>'
  +'<p class="muted">扫码点餐入口：<b>pages/order/index?table=桌号</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/order/index?table=A1">复制示例路径</button><br>'
  +'会员入口：<b>pages/member/index</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/member/index">复制</button><br>'
  +'</p></div>'
  +'<div><h3 style="font-size:15px">公众号</h3>'
  +'<label class="f"><span>公众号 AppID</span><input id="wx-mp-id" value="'+esc(S.wechat.mpAppId)+'" placeholder="wx 开头 18 位" aria-label="公众号 AppID"></label>'
  +'<label class="f"><span>公众号 AppSecret</span><input id="wx-mp-secret" type="password" value="" placeholder="'+(S.wechat.mpSecret?"已保存，不回显；要改才填新的":"32 位密钥")+'" aria-label="公众号密钥"></label>'
  +'<label class="f"><span>服务器 Token</span><input id="wx-mp-token" type="password" value="" placeholder="'+(S.wechat.mpToken?"已保存，不回显；要改才填新的":"Token")+'" aria-label="公众号 Token"></label>'
  +"</div></div>"
  +'<h3 style="font-size:15px;margin-top:8px">消息模板推送</h3><div class="cols">'
  +'<label class="f"><span>下单成功模板 ID</span><input id="wx-tpl-order" value="'+esc(S.wechat.tplOrder)+'" aria-label="下单模板 ID"></label>'
  +'<label class="f"><span>支付成功模板 ID</span><input id="wx-tpl-pay" value="'+esc(S.wechat.tplPay)+'" aria-label="支付模板 ID"></label>'
  +'<label class="f"><span>会员办卡/积分模板 ID</span><input id="wx-tpl-member" value="'+esc(S.wechat.tplMember)+'" aria-label="会员模板 ID"></label>'
  +'<label class="f"><span>叫号提醒模板 ID</span><input id="wx-tpl-queue" value="'+esc(S.wechat.tplQueue)+'" aria-label="叫号模板 ID"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="wechat-save">保存对接配置</button>'
  +'<button class="btn" data-act="wechat-test">检测配置</button>'
  +'<span class="muted">测试推送（未接通）：</span>'
  +'<button class="btn" data-act="wechat-push" data-kind="下单成功">下单通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="支付成功">支付通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="会员办卡">会员通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="叫号提醒">叫号通知</button></div>'
  +(S.wechat.pushLog.length?'<p class="muted" style="margin-top:12px">推送队列记录：'
    +S.wechat.pushLog.slice(0,5).map(function(x){return esc(x.t)+" "+esc(x.kind)}).join(" · ")+"</p>":"")
  +"</div>";
 }
{var dy=S.douyin;
  h+='<div class="card"><h3>抖音对接 <span class="badge b-busy">未接通</span></h3>'
   +''
   +'<div class="grid2"><label class="f"><span>抖音开放平台 AppID</span><input id="dy-appid" aria-label="抖音AppID" value="'+esc(dy.appId)+'"></label>'
   +'<label class="f"><span>AppSecret</span><input id="dy-secret" aria-label="抖音Secret" type="password" value="" placeholder="'+(dy.secret?"已保存，不回显；要改才填新的":"AppSecret")+'"></label>'
   +'<label class="f"><span>抖音号</span><input id="dy-account" aria-label="抖音号" value="'+esc(dy.account)+'" placeholder="门店抖音号"></label>'
   +'<label class="f"><span>自动发布时间</span><input id="dy-time" aria-label="自动发布时间" type="time" value="'+esc(dy.publishTime)+'"></label>'
   +'<label class="f"><span>视频文案模板</span><input id="dy-template" aria-label="视频文案模板" value="'+esc(dy.template)+'"></label>'
   +'<label class="f"><span>自动活动新客券（元）</span><input id="dy-coupon" aria-label="新客券金额" type="number" value="'+dy.coupon+'"></label></div>'
   +'<div class="row" style="margin-top:10px">'
   +'<label class="switch"><input type="checkbox" id="dy-auto" '+(dy.autoPublish?"checked":"")+'> 自动发布宣传视频</label>'
   +'<label class="switch"><input type="checkbox" id="dy-act" '+(dy.autoActivity?"checked":"")+'> 自动活动</label>'
   +'<label class="switch"><input type="checkbox" id="dy-leads" '+(dy.leads?"checked":"")+'> 获客线索同步到会员</label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="douyin-save">保存抖音配置</button>'
   +'<button class="btn" data-act="douyin-publish">立即发布宣传视频</button>'
   +'<button class="btn" data-act="douyin-activity">创建自动活动</button></div>'
   +'<p class="muted">发布队列：'+(S.douyinQueue.length
     ?S.douyinQueue.slice(0,5).map(function(q){return esc(q.time)+" "+esc(q.title)+"（"+esc(q.status)+"）"}).join("；")
     :"暂无")+"</p></div>"}
 var bm=ensureBackupMail();
 h+=dbCardHtml();
 h+='<div class="card" id="dataBackupCard"><h3>数据与备份</h3>'
  +'<div class="row"><button class="btn" data-act="backup-export">导出备份（不含会员）</button>'
  +'<label class="btn">导入备份<input type="file" id="backup-file" accept=".json" style="display:none"></label>'
   +'</div>'
   +dangerCardHtml()
   +'<p class="muted" style="margin-top:10px">删除店面/会员数据联系服务商</p>'
   +'<h3 style="margin-top:22px">换电脑重新安装</h3>'
   +'<div style="line-height:1.95;padding-left:4px">'
   +'1. 旧电脑：导出备份（不含会员），存 U 盘/微信/邮箱。<br>'
   +'2. 新电脑：登录页「换电脑导入备份」。<br>'
   +'3. 原商户ID、账号登录。<br>'
   +'4. 逐个测试打印机/电子秤/扫码枪/钱箱。<br>'
   +'5. 核对桌台/菜品/账单。会员需另行导入。</div>'
   +'<h3 style="margin-top:22px">数据保存在云端吗</h3>'
   +'<div style="line-height:1.95;padding-left:4px">'
   +'云端账号、申请开通记录、操作日志：<b>保存在云端</b>'
   +(cloudToken()?'（这台电脑已云端登录）':'（这台电脑还没云端登录）')+'。<br>'
   +'菜品、桌台、会员、账单、订单、预订、库存和全部设置：<b>保存在本机 · 未接云端自动保存</b>。会员不随备份迁移。</div>'
  +'<h3 style="margin-top:22px">备份定时发送客户邮箱 '
  +(bm.enabled?'<span class="badge b-ok">已开通</span>'
    :'<span class="badge b-pending">未开通 · 管理员开通</span>')+'</h3>'
  +'<p class="muted">定时发送备份到客户邮箱 · 不含会员</p>'
  +'<div class="cols">'
  +'<label class="f"><span>客户邮箱</span><input id="bm-email" type="email" aria-label="客户邮箱" value="'
  +esc(bm.email||"")+'" placeholder="客户邮箱，如 boss@example.com"></label>'
  +'<label class="f"><span>发送周期</span><select id="bm-freq" aria-label="发送周期">'
  +[["daily","每天"],["weekly","每周"],["monthly","每月1号"]].map(function(o){
     return '<option value="'+o[0]+'" '+(bm.freq===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>每周几（每周发送时）</span><select id="bm-weekday" aria-label="每周几">'
  +[["1","周一"],["2","周二"],["3","周三"],["4","周四"],["5","周五"],["6","周六"],["0","周日"]].map(function(o){
     return '<option value="'+o[0]+'" '+(String(bm.weekday==null?1:bm.weekday)===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>发送时间</span><input id="bm-time" type="time" aria-label="发送时间" value="'
  +esc(bm.time||"23:30")+'"></label>'
  +'<label class="f"><span>发送方式</span><select id="bm-method" aria-label="发送方式">'
  +[["draft","打开邮箱发送（备份文件作附件）"],["api","邮件接口自动发送"]].map(function(o){
     return '<option value="'+o[0]+'" '+(bm.method===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>邮件接口地址（自动发送时填）</span><input id="bm-api" aria-label="邮件接口地址" value="'
  +esc(bm.apiUrl||"")+'" placeholder="https://…"></label></div>'
  +(bm.enabled&&bm.openedBy?'<p class="muted">管理员 '+esc(bm.openedBy)+' 开通'
    +(bm.openedAt?" · "+esc(bm.openedAt):"")+'</p>':"")
  +(bm.lastSent?'<p class="muted">上次发送：'+esc(bm.lastSent)
    +(bm.lastStatus?" · "+esc(bm.lastStatus):"")+'</p>':"")
  +'<div class="row">'
  +(bm.enabled
    ?'<button class="btn danger" data-act="backup-mail-close">管理员关闭</button>'
    :'<button class="btn pri" data-act="backup-mail-open">管理员开通</button>')
  +'<button class="btn" data-act="backup-mail-save">保存邮箱备份设置</button>'
  +'<button class="btn pri big" data-act="backup-mail-send">立即发送备份到邮箱</button>'
  +'</div></div>';
 var cu=ensureCleanup();
 h+='<div class="card"><h3>动态清理无用数据</h3>'
  +'<p class="muted">日志、缓存、过期临时数据自动清理；账单、会员、日结、库存流水不删。</p>'
  +'<label class="switch"><input type="checkbox" id="cl-enabled" '
  +(cu.enabled?"checked":"")+'> 自动清理</label>'
  +'<div class="cols"><label class="f"><span>保留天数</span>'
  +'<select id="cl-days" aria-label="保留天数">'
  +[7,15,30,60,90,180].map(function(d){
     return '<option value="'+d+'" '+(parseInt(cu.keepDays,10)===d?"selected":"")
      +">保留 "+d+" 天</option>"}).join("")
  +'</select></label></div>'
  +(cu.lastRun?'<p class="muted">上次清理：'+esc(cu.lastRun)
    +' · 清理 '+(cu.lastCount||0)+' 条</p>':"")
  +'<div class="row"><button class="btn" data-act="cleanup-save">保存清理设置</button>'
  +'<button class="btn pri big" data-act="cleanup-now">立即清理</button></div></div>';
 h+='<div class="card"><h3>业态变更日志</h3>'
    +'<p class="muted">客户改业态都在这里记一条（时间、账号、原业态→新业态、入口）；'
    +'云端登录后提交云端审计，总账号后台可查，未同步的如实标待同步。</p>'
    +((S.modeAudit||[]).length?S.modeAudit.slice(0,20).map(function(r){
       return '<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)">'
        +'<span class="muted">'+esc(r.t)+'</span><b>'+esc(r.from)+" → "+esc(r.to)+'</b>'
        +'<span>'+esc(r.account)+' · 入口：'+esc(r.source)+'</span>'
        +'<span class="muted">'+esc(r.cloud)+"</span></div>"}).join("")
     :'<div class="muted">暂无业态变更记录</div>')+"</div>";
 h+='<div class="card"><h3>操作日志</h3>' 
  +(S.logs.length?S.logs.slice(0,30).map(function(l){return '<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="muted">'+esc(l.t)+'</span><b>'+esc(l.act)+'</b><span>'+esc(l.detail)+"</span></div>"}).join("")
    :'<div class="muted">暂无记录</div>')+"</div>";
 /* 自定义系统并入系统设置（左侧分类「自定义系统」），不再单独占磁贴 */
 h+='<div id="customInSystem">'+vCustom(true)+'</div>';
 return h;
}
function wizardModal(step){
 step=step||0;
 var steps=[
  ["选择业态","先选店的类型，系统按业态推荐桌台和菜品模板。",'<select id="wz-mode" style="width:100%">'+VER_MODES.map(function(mm){var m=mm[0];return "<option"+(S.store.mode===m?" selected":"")+">"+m+"</option>"}).join("")+"</select>"],
  ["店名","客人小票和叫号屏上显示的名字。",'<input id="wz-name" style="width:100%" value="'+esc(S.store.name)+'">'],
  ["桌台","推荐：一楼大厅8桌、二楼包间4间、露台3桌、吧台3位，可在店面设置里批量增减。",""],
  ["菜品","已备好川菜演示菜单，在店面设置里改成你的菜和价格，支持称重菜和套餐组合。",""],
  ["支付","微信、支付宝、现金、刷卡、签单、团购验券在系统设置里开关；真支付在系统设置「真支付」填服务商接口和商户号开通，结账扫客人付款码到账才结账。",""],
  ["打印","打印机在打印模块绑定真打印通道：USB直连、蓝牙、串口选一次设备，网口走本机打印助手，装驱动的选 Windows驱动；绑好打测试页验证。",""],
  ["电子秤","称重设备在首页「设备」模块的「电子秤」里：选品牌（默认顶尖）、连接方式、称重单位，称重菜点单自动取重。",""],
  ["会员","等级、活动、报表、查询、会员卡、会员价、储值、积分、优惠券、生日、短信、导入都在会员模块。",""],
  ["完成","设置好了，回到营业界面单击选桌、双击桌台就能开台点菜。祝生意兴隆！",""]];
 var s=steps[step];
 showModal("<h2>推荐设置 · 第 "+(step+1)+" / "+steps.length+" 步："+s[0]+"</h2><p>"+s[1]+"</p>"+s[2]
  +'<div class="foot">'+(step>0?'<button class="btn" data-act="wizard-step" data-s="'+(step-1)+'">上一步</button>':"")
  +'<button class="btn" data-act="close">跳过</button>'
  +(step<steps.length-1?'<button class="btn pri big" data-act="wizard-step" data-s="'+(step+1)+'">下一步</button>'
    :'<button class="btn pri big" data-act="wizard-done">完成</button>')+"</div>");
}

