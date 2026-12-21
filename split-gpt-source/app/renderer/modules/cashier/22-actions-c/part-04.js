/* split-deep2: modules/cashier/22-actions-c.js 第1779-2465行 (part 4/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：系统维护模块动作（原 switch 内分支原样搬出） */
function handleSystemAct(act,el,id,ctx,t,e){
 switch(act){
 case "maint-open":{
   showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">维</div>'
    +"<h2>平台维护进入</h2>"
    +'<p class="logout-sub">罗夏从总账号后台生成一次性维护票据后，在这里验票进入指定商户。'
    +'限时自动退出，每次进入记操作日志，商户端可见。没有票据进不去。</p>'
    +'<label class="f" style="text-align:left"><span>商户ID</span>'
    +'<input id="maint-mid" inputmode="numeric" placeholder="要维护的商户ID" aria-label="维护商户ID"></label>'
    +'<label class="f" style="text-align:left"><span>维护票据码</span>'
    +'<input id="maint-ticket" placeholder="总账号后台生成的一次性票据码" aria-label="维护票据码"></label>'
    +'<div class="logout-actions"><button class="btn big" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="maint-verify">验票进入维护</button></div></div>');
   break}
 case "maint-verify":{
   var mmid=String((($("#maint-mid")||{}).value)||"").trim(),
    mticket=String((($("#maint-ticket")||{}).value)||"").trim();
   if(!mmid||!mticket){toast("填商户ID和维护票据码");break}
   if(mmid===TEST_MERCHANT_ID){toast("测试店不用维护票据，直接用测试账号登录");break}
   toast("正在云端验票…");
   cloudReq("/api/maintenance/verify",{method:"POST",auth:false,
    body:{merchant_id:mmid,ticket:mticket,device_id:cloudDeviceId()}})
   .then(function(d){
    var st=(d&&d.store)||{};
    var target=S.storeAccounts.filter(function(x){
     return String(x.merchantId)===String(st.merchant_id||mmid)
      &&(!st.account||x.account===st.account)})[0];
    if(!target){toast("票据对应的商户不在本机，不能进入");return}
    var exp=Date.parse(d.expires_at||"")||(Date.now()+30*60000);
    exp=Math.min(exp,Date.now()+60*60000);
    if(exp<=Date.now()){toast("维护票据已过期，请在总账号后台重新生成");return}
    var operator=d.operator||"罗夏";
    setMaintSession({merchantId:String(target.merchantId),account:target.account,
     operator:operator,enteredAt:Date.now(),expiresAt:exp,
     ticketId:d.ticket_id||""});
    S.currentStoreId=target.id;
    log("平台维护进入",operator+"（平台总账号）验票进入 "+target.storeName
     +" 商户ID "+target.merchantId+"，限时 "+maintMinutesLeft()+" 分钟，商户可见");
    opLog(operator,"平台总账号","登录","—",0,
     "平台维护进入 "+target.storeName+" 商户ID "+target.merchantId+"，限时自动退出");
    cloudReq("/api/maintenance/log",{method:"POST",auth:false,
     body:{merchant_id:String(target.merchantId),ticket_id:d.ticket_id||"",
      action:"enter",device_id:cloudDeviceId()}}).catch(function(){});
    closeModal();view="home";flushSave();render();viewTop();
    toast("平台维护中 · "+target.storeName+" · 剩余 "+maintMinutesLeft()+" 分钟")})
   .catch(function(e){toast("维护票据验证失败："+(e&&e.message?e.message:"票据无效或已过期"))});
   break}
 case "maint-exit":{
   var me=merchantLoggedStore();
   log("平台维护退出",(maintSession&&maintSession.operator||"罗夏")+" 退出维护"
    +(me?" · "+me.storeName+" 商户ID "+me.merchantId:""));
   opLog(maintSession&&maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护退出，商户可见");
   cloudReq("/api/maintenance/log",{method:"POST",auth:false,
    body:{merchant_id:maintSession?String(maintSession.merchantId):"",
     ticket_id:maintSession?maintSession.ticketId||"":"",action:"exit",
     device_id:cloudDeviceId()}}).catch(function(){});
   setMaintSession(null);setMerchantSession(null);closeModal();view="home";render();
   toast("已退出平台维护");break}
 case "remember-clear":forgetRememberedLogin();loginSetup=null;loginErr="";
  render();toast("已清除记住的账号密码，下次需重新输入");break;
 case "login-profile":loginProfileModal();break;
 case "font-size-step":{
   if(!S.theme)S.theme={};
   var _fs=Math.min(28,Math.max(12,(parseInt(S.theme.dishFont,10)||17)+(parseInt(el.getAttribute("data-v"),10)||0)));
   S.theme.dishFont=_fs;applyTheme();save();
   var _r2=document.getElementById("dish-font-range"),_n2=document.getElementById("dish-font-num");
   if(_r2)_r2.value=_fs;if(_n2)_n2.value=_fs;
   toast("菜单卡字号 "+_fs);break}
 case "app-fullscreen":enterFullscreen(true);break;
 case "app-minimize":{
   var minimized=false;
   try{
    if(window.chrome&&window.chrome.webview&&window.chrome.webview.postMessage){
     window.chrome.webview.postMessage({type:"minimize",action:"minimize"});minimized=true}
    else if(window.electronAPI&&window.electronAPI.minimize){window.electronAPI.minimize();minimized=true}
    else if(window.api&&window.api.minimize){window.api.minimize();minimized=true}
    else if(typeof window.appMinimize==="function"){window.appMinimize();minimized=true}
    else if(window.pywebview&&window.pywebview.api&&window.pywebview.api.minimize){
     window.pywebview.api.minimize();minimized=true}
    else if(window.__TAURI__&&window.__TAURI__.window&&window.__TAURI__.window.appWindow){
     window.__TAURI__.window.appWindow.minimize();minimized=true}
    else if(window.nw&&window.nw.Window){window.nw.Window.get().minimize();minimized=true}
   }catch(eMin){}
   if(!minimized){
    /* 网页版没有窗口可最小化：收起悬浮小助手和引导，不挡界面，再点顶栏小助手恢复 */
    guideEnd(false);
    document.body.classList.add("fab-min");
    toast("已收起悬浮小助手，不挡界面；点顶栏「小助手」恢复")}
   break}
 case "app-quit":{
   /* 登录界面退出：先弹软件内黑金确认窗，确认才真正退出软件 */
   showQuitConfirmModal();
   break}
 case "app-quit-confirm":{
   /* 审计189: 等 IndexedDB flush 真完成才发退出, 保存失败弹三选一不无声丢 */
   (async function(){
    var _quitSaved=false;
    try{_quitSaved=typeof flushSaveDone==="function"?await flushSaveDone():flushSave()}catch(e){}
    if(!_quitSaved){showSaveFailQuitModal();return}
    var quitDone=false;
    try{
     if(window.dscjWindow&&window.dscjWindow.quitConfirmed){window.dscjWindow.quitConfirmed();quitDone=true}
     else if(window.electronAPI&&window.electronAPI.quitConfirmed){window.electronAPI.quitConfirmed();quitDone=true}
     else if(window.nw&&window.nw.App){window.nw.App.quit();quitDone=true}
    }catch(eQuit){}
    if(!quitDone){closeModal();try{window.close()}catch(eClose){}
     toast("网页版请直接关闭浏览器标签页")}
   })();
   break}
 case "app-quit-force":{
   var quitDone2=false;
   try{
    if(window.dscjWindow&&window.dscjWindow.quitForce){window.dscjWindow.quitForce();quitDone2=true}
    else if(window.dscjWindow&&window.dscjWindow.quitConfirmed){window.dscjWindow.quitConfirmed();quitDone2=true}
    else if(window.electronAPI&&window.electronAPI.quitConfirmed){window.electronAPI.quitConfirmed();quitDone2=true}
   }catch(eQuit){}
   if(!quitDone2){closeModal();toast("网页版请直接关闭浏览器标签页")}
   break}
 case "ver":{var vv=el.getAttribute("data-v");verClose();
   if(bizVersion()==="dine"&&vv!=="biz"){toast("快餐版未开启");break}
   view=vv;curTable=null;render();viewTop();break}
 case "ver-toggle":{var vw=$("#verPanelWrap");
   if(vw.classList.contains("show"))verClose();
   else{_verFrom=el.getAttribute("data-from")||"login";
    $("#verPanel").innerHTML=verPanelHtml();vw.classList.add("show")}break}
 case "ver-close":verClose();break;
 case "ver-mode":{var _vf=el.getAttribute("data-from")||"login";
   requestVerMode(el.getAttribute("data-v"),
    _vf==="settings"||_vf==="login"||!merchantLoggedStore(),
    _vf==="login"?"登录页":_vf==="settings"?"系统设置":"系统内");break}
 case "mode-change-cancel":{var _mp=_modePending;_modePending=null;closeModal();
   if(_mp&&_mp.wizardStep!=null)wizardModal(0);
   toast("已取消，业态不变");break}
 case "mode-change-confirm":{var _mc=_modePending;_modePending=null;closeModal();
   if(_mc){applyVerMode(_mc.name,_mc.stay,_mc.source,_mc.goHome);
    if(_mc.wizardStep!=null)wizardModal(_mc.wizardStep)}break}
  case "lite-mode":if(!S.settings)S.settings={};S.settings.liteMode=el.getAttribute("data-v")==="1";
     save();view="home";render();toast(S.settings.liteMode?"已切超轻版":"已切标准版");break;
  case "lite-format":{var f=el.getAttribute("data-v");
      if(S.store.modeChosen&&S.store.mode!==f)
       requestVerMode(f,true,"系统设置·超轻版业态",true);
      else{S.settings.liteFormat=f;applyVerMode(f,true,"系统设置·超轻版业态",true)}
      break}
 case "danger-confirm":{var pe=window._dangerPending;window._dangerPending=null;closeModal();
   if(pe){pe._confirmed=true;pe.click()}break}
 case "close":pendingLink=null;closeModal();break;
 case "service":serviceModal();break;
 case "hq-contact":hqContactModal();break;
 case "hq-copy":{var hc=hqContact(),hv=el.getAttribute("data-v")==="wechat"?hc.wechat:hc.phone;
  if(hv)hqCopy(hv,el.getAttribute("data-v")==="wechat"?"微信号已复制":"电话已复制");break}
 case "hq-qr-clear":if(brandLocked()){toast("已锁定，管理员登录后才能改");break}
  ensureHqContact();S.sysBrand.hqQr="";save();render();toast("总部二维码已去掉");break;
 case "account-logout":{var lg=currentGroup();
   if(lg)opLog(lg.name,"集团账号","退出","—",0,"退出集团账号");
   S.account={role:"merchant",groupId:""};closeModal();
   if(view==="group")view="home";render();
   toast("已退出集团账号");break}
 case "lang-toggle":langMenuOpen=!langMenuOpen;renderLangBar();break;
 case "ui-lang":
   langMenuOpen=false;
   S.uiLang=el.getAttribute("data-v")||"zh";
   ensureHabits().prepay=(S.uiLang==="ko"||S.uiLang==="ja"); /* 中文/英文没有先付费开关，不拦挂单 */
   save();restoreUiLang();render();applyUiLang();
   toast({zh:"已切换简体中文",tw:"已切換繁體中文",en:"Language: English",
    ja:"日本語に切り替えました",ko:"한국어로 전환했습니다"}[S.uiLang]);break;
 case "pw-change":{
   var _acc=merchantLoggedStore();
   if(!_acc){toast("先登录商户账号再改密码");break}
   var _old=$("#pw-old").value,_new=$("#pw-new").value,_new2=$("#pw-new2").value;
   if(_acc.passHash&&!merchantPassVerify(String(_acc.merchantId),_old,_acc.passHash)){
    toast("原密码不对");break}
   if(_new.length<6){toast("新密码至少 6 位");break}
   if(_new!==_new2){toast("两次新密码不一样");break}
   _acc.passHash=merchantPassHash(String(_acc.merchantId),_new);
   log("修改登录密码",_acc.storeName);
   save();render();toast("登录密码已修改，下次登录用新密码");break}
 case "seg-run":{
   var segCfg={
    brand:$("#seg-brand").value,proto:$("#seg-proto").value,
    ip:$("#seg-ip").value.trim(),
    port:parseInt($("#seg-port").value,10)||80,
    user:$("#seg-user").value.trim(),pass:$("#seg-pass").value,
    lan:$("#seg-lan").value.trim()||"lan1",
    dns1:$("#seg-dns1").value.trim(),dns2:$("#seg-dns2").value.trim()};
   if(!ipParts(segCfg.ip)){toast("路由器 IP 填得不对，如 192.168.1.1");break}
   if(segCfg.brand!=="其它"&&(!segCfg.user||!segCfg.pass)){
    toast("填路由器管理员账号和密码再一键划分");break}
   if((segCfg.dns1&&!ipParts(segCfg.dns1))
    ||(segCfg.dns2&&!ipParts(segCfg.dns2))){
    toast("DNS 填得不对，如 223.5.5.5");break}
   var rc=routerCfg();
   rc.brand=segCfg.brand;rc.proto=segCfg.proto;rc.ip=segCfg.ip;
   rc.port=segCfg.port;rc.user=segCfg.user;rc.lan=segCfg.lan;
   save();
   window._segPending=segCfg;
   showModal("<h2>一键自动划分网段</h2>"
    +'<p>向 <b>'+esc(segCfg.brand)+" "+esc(segCfg.ip)+":"+segCfg.port
    +'</b> 下发：VLAN10 店面 192.168.10.0/24、VLAN20 客人 192.168.20.0/24、'
    +'VLAN30 监控 192.168.30.0/24，各带 DHCP/DNS，客人隔离禁访店面和监控。</p>'
    +'<p class="muted">下发后店面网段变成 192.168.10 段，收银机、打印机、摄像头'
    +'的固定 IP 要改到新网段或改自动获取；划分中可能短暂断网，避开营业高峰。'
    +'只有路由器返回成功并验证到三个 VLAN 才算成功，失败会明说原因。</p>'
    +'<div class="foot"><button class="btn big" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="seg-confirm">开始一键划分</button>'
    +"</div>");
   break}
 case "seg-confirm":{
   var pending=window._segPending;window._segPending=null;
   closeModal();
   if(pending)segRun(pending);
   break}
 case "seg-copy-script":{
   var scriptEl=$("#seg-script");
   var brandNow=$("#seg-brand")?$("#seg-brand").value:routerCfg().brand;
   var text=segScript(brandNow);
   if(scriptEl)scriptEl.value=text;
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(
     function(){toast("下发脚本 / 手动步骤已复制")},
     function(){if(scriptEl){scriptEl.select()}toast("已选中，手动复制")});
   else{if(scriptEl)scriptEl.select();toast("已选中，手动复制")}
   break}
 case "ui-font-reset":{if(!S.theme)S.theme={};S.theme.fontsize=16.5;
   applyTheme();save();render();toast("界面字号已恢复默认");break}
 case "upgrade-open":openUpgradeModal();break;
 case "upgrade-check":checkUpgrade(null);break;
 case "upgrade-install-open":{var iu="https://dianshichengjin-downloads.pages.dev/";
  if(window.dscjTools&&dscjTools.openExternal)dscjTools.openExternal(iu);else window.open(iu,"_blank");break}
 case "upgrade-install-copy":{var ic="https://dianshichengjin-downloads.pages.dev/";
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(ic).then(function(){toast("已复制："+ic)},
    function(){toast(ic)});else toast(ic);break}
 case "upgrade-now":startUpgradeNow();break;
 case "upgrade-cancel":cancelUpgrade();break;
 case "db-cleanup-images":{
   if(!(window.dscjDb&&window.dscjDb.cleanupImages)){
    toast("清理图片只在电脑版程序可用");break}
   if(!confirm("清理没用的图片？只删7天前存下、现在没被任何地方引用的图片，在用的不动。"))break;
   toast("正在清理没用的图片…");
   window.dscjDb.cleanupImages(7).then(function(r){
    if(r&&r.ok){toast("已清理 "+r.removed+" 张没用的图片，释放 "
      +dbFmtSize(r.bytes)+"；在用图片 "+r.referenced+" 张保留");dbInfoFill()}
    else toast(r&&r.error==="ipc_not_allowed"?"只有老板/店长能清理图片"
      :"清理失败："+((r&&r.error)||"未知原因"))})
   .catch(function(){toast("清理失败")});
   break}
 case "backup-export":{var _bd=new Date();
   download(S.store.name+"-备份-不含会员-"+_bd.getFullYear()+String(_bd.getMonth()+1).padStart(2,"0")
    +String(_bd.getDate()).padStart(2,"0")+"-"+String(_bd.getHours()).padStart(2,"0")
    +String(_bd.getMinutes()).padStart(2,"0")+".json",
    JSON.stringify(backupPayload("full"),null,2),"application/json");
   toast(window._lastBackupMissingImages
    ?"备份已导出（不含会员），但有"+window._lastBackupMissingImages+"张图片本机缺失没带上，换电脑后这些图会缺"
    :"备份已导出（不含会员，含图片），换电脑时在新电脑登录页导入这个文件");break}
 case "backup-mail-save":{
   var bm1=ensureBackupMail();
   bm1.email=($("#bm-email").value||"").trim();
   bm1.freq=$("#bm-freq").value;bm1.weekday=parseInt($("#bm-weekday").value,10);
   bm1.time=$("#bm-time").value||"23:30";bm1.method=$("#bm-method").value;
   bm1.apiUrl=($("#bm-api").value||"").trim();
   if(bm1.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(bm1.email)){
    toast("客户邮箱格式不对");break}
   save();render();toast("邮箱备份设置已保存");break}
 case "backup-mail-open":
   showModal('<h2>管理员开通邮箱备份</h2>'
    +'<p>开通后按设定周期定时把备份文件发送到客户邮箱，会员数据不备份。</p>'
    +'<label class="f"><span>管理员姓名</span><input id="bm-admin" aria-label="管理员姓名" placeholder="管理员姓名"></label>'
    +'<label class="f"><span>客户邮箱</span><input id="bm-open-email" type="email" aria-label="客户邮箱" value="'
    +esc(ensureBackupMail().email||"")+'" placeholder="客户邮箱"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="backup-mail-open-do">确认开通</button></div>');
   break;
 case "backup-mail-open-do":{
   var bm2=ensureBackupMail();
   var adminName=($("#bm-admin").value||"").trim();
   var openEmail=($("#bm-open-email").value||"").trim();
   if(!adminName){toast("填管理员姓名");break}
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(openEmail)){
    toast("客户邮箱格式不对");break}
   bm2.enabled=true;bm2.email=openEmail;bm2.openedBy=adminName;
   bm2.openedAt=localToday()+" "+nowT();
   log("邮箱备份开通","管理员 "+adminName+" 开通 → "+openEmail);
   closeModal();save();render();toast("邮箱定时备份已开通");break}
 case "backup-mail-close":
   showModal('<h2>管理员关闭邮箱备份？</h2>'
    +'<p>关闭后不再定时发送备份到客户邮箱。</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger" data-act="backup-mail-close-do">确认关闭</button></div>');
   break;
 case "backup-mail-close-do":{
   var bm3=ensureBackupMail();bm3.enabled=false;
   log("邮箱备份关闭","管理员关闭");closeModal();save();render();
   toast("邮箱定时备份已关闭");break}
 case "backup-mail-send":sendBackupMail(true);break;
 case "lic-activate":{
   var _lx=merchantLoggedStore()||currentStore();
   if(!_lx){toast("先登录商户账号");break}
   var _from=el.getAttribute("data-from")||"lic-sys";
   var _code=(($("#"+_from+"-code")||{}).value||"").trim();
   if(!_code){toast("先输入授权码");break}
   var _lv=licVerify(_code,_lx.merchantId);
   if(!_lv.ok){log("授权激活失败",_lx.storeName+" "+_lv.reason);save();
    toast(_lv.reason);break}
   _lx.license=_code;_lx.licRequired=true;_lx.expire=_lv.exp;
   _lx.autoDisabledFor="";_lx.remindLoggedFor="";
   if(_lx.status==="disabled"&&!_lx.disableAt)_lx.status="active";
   log("离线授权激活",_lx.storeName+" 商户号 "+_lx.merchantId+" 到期 "+_lv.exp
    +(_lv.grace?" 宽限"+_lv.grace+"天":""));
   save();render();
   toast(licToday()>=licAddDays(_lv.exp,1+_lv.grace)
    ?"授权码已保存，但已过到期日，请联系服务商续费"
    :"授权激活成功 · 到期 "+_lv.exp);break}
 case "backup-import-do":{
   var _pd=window._pendingImport;
   if(!_pd){closeModal();break}
   var _accts=(S.storeAccounts||[]).filter(function(a){return a.passHash&&a.passHash!=="server-verified"});
   if(_accts.length){
    var _pw=(($("#backup-import-pw")||{}).value||"");
    if(!_accts.some(function(a){return merchantPassVerify(String(a.merchantId),_pw,a.passHash)})){
     toast("本机商户登录密码不对，已拦截导入覆盖");break}}
   else if(!(($("#backup-import-confirm")||{}).checked)){
    toast("先勾选确认覆盖本机数据");break}
   if(backupChecksumState(_pd)==="missing"){
    if(!(($("#backup-import-nock")||{}).checked)){
     toast("先勾选确认旧备份无校验和的风险");break}
    _pd._noChecksumConfirmed=true}
   if(!(($("#backup-import-nomember")||{}).checked)){
    toast("先勾选确认：JSON备份不恢复会员，恢复0人");break}
   window._pendingImport=null;
   if(!applyImportedBackup(_pd)){closeModal();
    toast(window._lastImportError==="checksum"
     ?"备份文件校验失败：文件被改过或已损坏，已拒绝导入，本机数据没动"
     :"备份文件不对，导入失败");break}
   curTable=null;closeModal();
   flushSaveDone().then(function(_savedOk){ /* 105: 真落库才报成功 */
    if(!_savedOk){render();toast("导入数据未保存成功，按顶部横幅处理后再营业");return}
    var _sess=null;try{_sess=JSON.parse(sessionStorage.getItem("dscj_merchant_session")||"null")}catch(e){}
    var _still=_sess&&(S.storeAccounts||[]).some(function(a){
     return String(a.merchantId)===String(_sess.merchantId)&&a.account===_sess.account});
    if(!_still){try{sessionStorage.removeItem("dscj_merchant_session")}catch(e){}
     merchantSession=null;view="home"}
    render();
    var _rp=window._lastImportReport||{};
    showModal('<h2>备份导入恢复报告</h2><div id="import-report" style="line-height:2">'
     +(_still?"备份导入成功":"备份导入成功，用商户ID、账号登录（新电脑首次登录自设密码）")+"<br>"
     +'<span style="color:#c93b32;font-weight:900">会员恢复 0 人（JSON备份不支持恢复会员）</span>，本机保留 '
     +(_rp.membersKept||0)+" 人，余额积分不动<br>"
     +"菜品 "+(_rp.dishes||0)+" 道 · 桌台 "+(_rp.tables||0)+" 桌 · 账单 "+(_rp.bills||0)+" 单<br>"
     +"图片带入 "+(_rp.imagesApplied||0)+" 张"
     +(_rp.missingImages?"，缺 "+_rp.missingImages+" 张":"")
     +"<br>新电脑会员为空时，请在会员模块另行导入会员。</div>"
     +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')});
   break}
 }
}
/* 巨型事件分发拆分第二轮：报表数据模块动作（原 switch 内分支原样搬出） */
function handleReportDataAct(act,el,id,ctx,t,e){
 switch(act){
 case "today-reset":{if(!S.theme)S.theme={};
   S.theme.today={show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322};S.theme.userColor20261219=1;S.theme.beigeFix20261219v2=1;
   save();render();toast("今日营业数据已恢复默认");break}
 case "data-range":{var drm=el.getAttribute("data-v");
   dataRangeMode=drm;
   var _now=new Date();
   dataRange=drm==="month"?parseInt(localToday().slice(8),10)
    :drm==="week"?((_now.getDay()+6)%7)+1
    :drm==="year"?Math.floor((_now-new Date(_now.getFullYear(),0,1))/86400000)+1
    :drm==="all"?3650:parseInt(drm,10)||1;
   render();toast("已按"+repRangeLabel()+"统计");break}
 case "data-filter":{
   dataPayF=($("#data-pay-f")||{}).value||"";
   dataCtxF=($("#data-ctx-f")||{}).value||"";
   render();toast("报表已按筛选统计");break}
 case "data-filter-clear":dataPayF="";dataCtxF="";render();break;
 case "data-custom":{var df=($("#data-from")||{}).value||"",
    dt=($("#data-to")||{}).value||"";
   if(!df||!dt){toast("先选开始和结束日期");break}
   if(dt<df){var tmp=df;df=dt;dt=tmp}
   dataFrom=df;dataTo=dt;dataRangeMode="custom";render();
   toast("已按 "+df+" 至 "+dt+" 查询");break}
 case "data-report-export":{var dr=window._dataReport;
   if(!dr){toast("先打开营业报表再导出");break}
   var rrows=[["营业报表",dr.label],["实收营业额",Math.round(dr.rev*100)/100],
    ["挂账应收（不计实收）",Math.round((dr.creditOwed||0)*100)/100],
    ["订单",dr.orders],["客单价",Math.round(dr.avg*100)/100],
    ["日报明细","订单","实收营业额","挂账应收","客单价","优惠让利","退单"]];
   dr.dayRows.forEach(function(d){rrows.push([d.date,d.n,
    Math.round(d.rev*100)/100,Math.round((d.credit||0)*100)/100,
    Math.round((d.n?d.rev/d.n:0)*100)/100,
    Math.round(d.disc*100)/100,d.vn])});
   rrows.push(["月报汇总","订单","营业额","客单价","退单"]);
   dr.monthRows.forEach(function(m){rrows.push([m.month,m.n,
    Math.round(m.rev*100)/100,Math.round((m.n?m.rev/m.n:0)*100)/100,m.vn])});
   rrows.push(["支付汇总","笔数","金额","退款笔数","退款金额","退单","退单金额"]);
   Object.keys(dr.payMap).forEach(function(k){var p=dr.payMap[k],
    rf=dr.refundMap[k]||{n:0,amt:0},vd=dr.voidMap[k]||{n:0,amt:0};
    rrows.push([k,p.n,Math.round(p.amt*100)/100,rf.n,
     Math.round(rf.amt*100)/100,vd.n,Math.round(vd.amt*100)/100])});
   rrows.push(["折扣与让利","金额"]);
   dr.discRows.forEach(function(r){rrows.push([r[0],
    typeof r[1]==="number"?Math.round(r[1]*100)/100:r[1]])});
   rrows.push(["销售排行","分类","销量","销售额","成本","毛利率%"]);
   dr.dishes.forEach(function(d){rrows.push([d.name,d.cat,d.qty,
    Math.round(d.rev*100)/100,Math.round(d.cost*100)/100,d.margin.toFixed(1)])});
   rrows.push(["分类销售","销量","销售额"]);
   dr.cats.forEach(function(c){rrows.push([c.name,c.qty,
    Math.round(c.rev*100)/100])});
   rrows.push(["退菜份数",dr.retN],["退菜金额",Math.round(dr.retAmt*100)/100],
    ["赠菜份数",dr.giftN],["赠菜金额",Math.round(dr.giftAmt*100)/100],
    ["分时营业额","订单","金额"]);
   Object.keys(dr.hourMap).sort().forEach(function(hh){
    rrows.push([hh+":00",dr.hourMap[hh].n,
     Math.round(dr.hourMap[hh].amt*100)/100])});
   rrows.push(["财务利润"],["实收营业额",Math.round(dr.rev*100)/100],
    ["菜品原价合计",Math.round(dr.itemRev*100)/100],
    ["食材成本",Math.round(dr.itemCost*100)/100],
    ["毛利",Math.round(dr.grossProfit*100)/100],
    ["库存损耗金额",Math.round(dr.lossAmt*100)/100],
    ["采购入库金额",Math.round(dr.purchaseAmt*100)/100],
    ["利润测算",Math.round(dr.netProfit*100)/100],
    ["员工交班","交班人","接班人","订单","实收","现金","差额"]);
   dr.handovers.forEach(function(x){rrows.push([x.date+" "+(x.time||""),
    x.from||"",x.to||"",x.orders||0,x.paid||0,x.cashAmt||0,x.diff||0])});
   rrows.push(["收银业绩","结账单数","结账金额"]);
   dr.cashierRows.forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.amt*100)/100])});
   rrows.push(["服务员业绩","订单","营业额"]);
   dr.waiterRows.forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.amt*100)/100])});
   rrows.push(["周报汇总","订单","营业额","客单价","退单"]);
   (dr.weekRows||[]).forEach(function(w){rrows.push([w.week,w.n,
    Math.round(w.rev*100)/100,Math.round((w.n?w.rev/w.n:0)*100)/100,w.vn])});
   rrows.push(["年报汇总","订单","营业额","客单价","退单"]);
   (dr.yearRows||[]).forEach(function(y){rrows.push([y.year,y.n,
    Math.round(y.rev*100)/100,Math.round((y.n?y.rev/y.n:0)*100)/100,y.vn])});
   rrows.push(["市别报表","订单","营业额"]);
   (dr.shiftRows||[]).forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.rev*100)/100])});
   rrows.push(["渠道占比","订单","金额"]);
   (dr.chanRows||[]).forEach(function(r){rrows.push([r[0],r[1],
    Math.round(r[2]*100)/100])});
   rrows.push(["翻台率(次/桌/天)",(dr.turnRate||0).toFixed(2)],
    ["人均消费",Math.round((dr.perCapita||0)*100)/100],
    ["就餐人数",dr.peopleSum||0],
    ["座位利用率%",(dr.seatRate||0).toFixed(1)],
    ["去年同期营业额",Math.round((dr.yoyRev||0)*100)/100],
    ["反结账记录次数",dr.reverseN||0],["滞销菜品","分类","销量","销售额"]);
   (dr.lowSale||[]).forEach(function(d){rrows.push([d.name,d.cat,d.qty,
    Math.round(d.rev*100)/100])});
   rrows.push(["零销量菜品",(dr.zeroSale||[]).map(function(d){
     return d.name}).join("、")]);
   impDownloadXlsx(rrows,"营业报表-"+today()+".xlsx","营业报表");
   toast("营业报表已导出（"+dr.label+"，只含统计）");break}
 case "rep-cat":{window.__repCat=el.getAttribute("data-v");render();break}
 case "rep-sub":{var _rcat=el.getAttribute("data-cat"),_rv=el.getAttribute("data-v");
   repSubByCat[_rcat]=_rv;
   if(["member","finance","stock"].indexOf(_rcat)>=0){
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel[_rcat==="member"?"members":_rcat]="报表"}
   if(_rcat==="biz"){var _rc3=(window._repCatsBiz||[]).filter(function(c){
       return c[1].indexOf(_rv)>=0})[0];
    var _cur3=(window._repCatsBiz||[]).filter(function(c){
       return c[0]===window.__repCat&&c[1].indexOf(_rv)>=0})[0];
    var _pick3=_cur3||_rc3;
    if(_pick3){window.__repCat=_pick3[0];catOpen["rep:biz"]=_pick3[0]}}
   render();toast("已切换到"+_rv);break}
 case "rep-jump":{var _rj=el.getAttribute("data-v");
   repSubByCat.biz=_rj;
   var _rc2=(window._repCatsBiz||[]).filter(function(c){
     return c[1].indexOf(_rj)>=0})[0];
   if(_rc2){window.__repCat=_rc2[0];catOpen["rep:biz"]=_rc2[0]}
   render();revealId("repSec-biz");break}
 case "rep-fav":{if(!Array.isArray(S.repFavorites))S.repFavorites=[];
   var _fk=el.getAttribute("data-cat")+":"+el.getAttribute("data-v");
   var _fi=S.repFavorites.indexOf(_fk);
   if(_fi>=0)S.repFavorites.splice(_fi,1);
   else S.repFavorites.push(_fk);
   save();render();break}
 case "memrep-level-rep":memRepLevel=id;render();
   revealId("repSec-member");break;
 case "memrep-store-rep":memRepStore=id;render();
   revealId("repSec-member");break;
 case "rep-sort":{var _rid=el.getAttribute("data-v");
   var _ci=parseInt(el.getAttribute("data-i"),10);
   var _cur=repSortById[_rid];
   repSortById[_rid]={i:_ci,dir:(_cur&&_cur.i===_ci)?-_cur.dir:-1};
   render();toast("已按该列"+(repSortById[_rid].dir>0?"升序":"降序")+"排序");break}
 case "rep-export":{var _rt=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rt){toast("先打开报表再导出");break}
   if(/RFM|消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员名单|会员列表/.test(_rt.title)
    ||(_rt.cols||[]).some(function(c){return /手机号|会员电话/.test(c)})){
    toast("含会员手机号的报表商家端不导出，只能打印");break}
   if(_rt.title!==el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点导出");render();break}
   var _rows=[[S.store.name||"",_rt.title],["日期范围",_rt.range],
    ["生成时间",today()+" "+nowT()],["序号"].concat(_rt.cols)]
    .concat(_rt.rows.map(function(r,i){return [i+1].concat(r)}))
    .concat(_rt.total?[[""].concat(_rt.total)]:[]);
   impDownloadXlsx(_rows,_rt.title+"-"+today()+".xlsx",_rt.title,{titleRows:3,headerRow:3});
   toast(_rt.title+"已导出");break}
 case "rep-print":{var _rp=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rp){toast("先打开报表再打印");break}
   if(_rp.title!==el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点打印");render();break}
   var _paper=ensureTicketCfg("report").paper||"80";
   showModal("<h2>打印预览 · "+esc(_rp.title)+"</h2>"
    +'<div class="row" style="gap:8px;margin-bottom:10px">'
    +["80","58"].map(function(p){
       return '<button class="btn'+(p===_paper?" pri":"")
        +'" data-act="rep-print-paper" data-v="'+el.getAttribute("data-v")
        +'" data-paper="'+p+'">'+p+"mm 热敏纸</button>"}).join("")
    +"</div>"+receiptHtml(repThermalText(_rp,_paper),"report")
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rep-print-do" data-v="'
    +el.getAttribute("data-v")+'" data-paper="'+_paper+'">按 '+_paper+'mm 打印</button></div>',true);
   break}
 case "rep-print-paper":{
   ensureTicketCfg("report").paper=el.getAttribute("data-paper");save();
   var _b=document.querySelector('[data-act="rep-print"][data-v="'
     +el.getAttribute("data-v")+'"]');if(_b)_b.click();break}
 case "rep-print-do":{var _rp2=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rp2){toast("先打开报表再打印");break}
   var _pp=el.getAttribute("data-paper")||"80";
   ensureTicketCfg("report").paper=_pp;save();closeModal();
   var _job=enqueuePrint(_rp2.title,repThermalText(_rp2,_pp),"前台","",
     {ticketType:"report"});
   toast(_job&&_job.status==="failed"
     ?"打印失败，已进补打队列（打印机设置里可补打）"
     :"报表已按 "+_pp+"mm 送打印："+_rp2.title);break}
 case "data-refresh":render();toast("实时数据已刷新");break;
 case "data-table":dataTableModal(tableById(id));break;
 case "data-table-order":{var dt=tableById(id);if(!dt)break;
   closeModal();view="biz";curTable=dt.link||dt.id;render();viewTop();break}
 case "data-table-open":{var dt2=tableById(id);if(!dt2)break;
   view="biz";curTable=null;render();openTableModal(dt2);break}
 case "export-csv":{
   var _expBills=repBills(false).concat(repBills(true));
   csvDownload("账单导出.csv",[["单号","流水号","日期","营业日","时间","桌台","渠道","状态","收银员","会员","会员卡号","手机号","菜品明细","原价","优惠","应收","实收","退款","支付方式","组合明细","余额抵扣","积分抵扣","挂账","实收现金","找零","交易号"]]
    .concat(_expBills.map(function(b){
     return [b.id,b.seqNo||"",b.date,billBizDate(b),b.time,b.label,b.ctx||"table",
      b.voided?"已作废":"正常",b.cashier||"",b.memberName||"",b.memberCardNo||"",
      b.memberPhone||"",
      (b.items||[]).map(function(i){return i.name+"×"+i.qty}).join("；"),
      b.subtotal!=null?b.subtotal:"",(Math.round(((b.discAmt||0)+(b.coupon||0)
       +(b.promoOff||0)+(b.memberSave||0))*100)/100),
      b.payable!=null?b.payable:b.paid,b.paid,b.refundAmt||0,b.method,
      (b.comboPays||[]).map(function(x){return x.method+x.amount}).join("；"),
      b.balUsed||0,b.pointsAmt||0,creditAmtOf(b),b.received||0,b.change||0,
      b.payTradeNo||b.payOutTradeNo||""]})));
   toast("账单已导出 Excel（按当前筛选 "+_expBills.length+" 单）");break}
 case "daily-report":dailyModal();break;
 case "daily-print":printDaily();break;
 case "today-print-pick":todayPrintPickModal();break;
 case "today-print-do":{
   var sel=[].slice.call(document.querySelectorAll(".tp-item:checked"))
    .map(function(x){return x.value});
   if(!sel.length){toast("至少勾选一项");break}
   closeModal();
   enqueuePrint("营业数据",todayPrintText(sel),"前台","",{ticketType:"report"});
   break}
 case "biz-report-print":printBizReportToday();break;
 case "biz-report-range-print":{
   var rtxt=window._bizReportText||bizReportText(dayStats(today()),"今日 "+today());
   enqueuePrint("营业报表",rtxt,"前台","");break}
 case "daily-lock":{
   if(dayCloseOf(today())){closeModal();render();
    toast("今日已日结，一天只日结一次；要补打日结单到打印记录里重打");break}
   if(unsettledModal("daily"))break;
   var drec=lockDayClose(false);
   autoBackupOnHandover("日结自动备份");
   printDaily();
   closeModal();render();
   toast("日结完成，日结单已打印，实收 "+money(drec.snapshot.paid));break}
 case "daily-unlock":{
   if(el.getAttribute("data-confirm")!=="1"){
    el.setAttribute("data-confirm","1");el.textContent="再点一次确认解锁";
    toast("解锁后当天账单可改，再点一次确认");break}
   ensureDayClose();
   S.dayCloses=S.dayCloses.filter(function(x){return x.date!==today()});
   S.dayLockedDates=(S.dayLockedDates||[]).filter(function(d){return d!==today()});
   log("解锁日结",today());save();closeModal();render();
   toast("今日日结已解锁");break}
case "finance-extra-save":{if(!S.financeExtra)S.financeExtra={};
var fx2=S.financeExtra;
if($("#split-name")){fx2.splitName=$("#split-name").value.trim();
 fx2.splitPct=parseFloat($("#split-pct").value)||0;
 fx2.splitCycle=$("#split-cycle").value;fx2.splitOn=$("#split-on").checked}
if($("#inv-taxno")){fx2.taxNo=$("#inv-taxno").value.trim();
 fx2.invTitle=$("#inv-title").value.trim();
 fx2.taxRate=parseFloat($("#inv-rate").value)||0;
 fx2.eReceipt=$("#ereceipt-on").checked;fx2.eInvoice=$("#einv-on").checked;
 ensureInvoiceCfg();var _ch=fx2.invoiceChannel;
 if($("#invch-provider")){_ch.provider=$("#invch-provider").value;
  _ch.type=$("#invch-type").value;_ch.apiUrl=$("#invch-url").value.trim();
  _ch.appKey=$("#invch-key").value.trim();
  if($("#invch-secret").value.trim())_ch.appSecret=$("#invch-secret").value.trim();
  _ch.auto=$("#invch-auto").checked}}
save();render();toast("已保存");break}
 case "memrep-range":memRepRange=id;render();revealId("memberReport");break;
 case "memrep-level":memRepLevel=id;render();revealId("memberReport");break;
 case "inbound-export":{
   var rows=[["入库单号","状态","供应商","时间","原料","数量","单位","单价","金额","单据金额"]];
   (S.inboundDocs||[]).forEach(function(d){
    (d.lines||d.draftLines||[]).forEach(function(x){
     rows.push([d.no,d.status||"",d.supplier||"",d.postedAt||d.updatedAt||"",
      x.name,x.qty,x.unit||"",x.price||0,x.amount||0,d.total||0])})});
   impDownloadXlsx(rows,"入库单列表.xlsx");toast("入库单列表已导出Excel");break}
 case "inbound-doc-export":{var _ed=(S.inboundDocs||[]).filter(function(d){
    return d.id===id})[0];if(!_ed)break;
   var rows2=[["入库单号",_ed.no],["状态",_ed.status||""],
    ["供应商",_ed.supplier||""],["时间",_ed.postedAt||_ed.updatedAt||""],
    ["原料","数量","单位","单价","金额"]];
   (_ed.lines||_ed.draftLines||[]).forEach(function(x){
    rows2.push([x.name,x.qty,x.unit||"",x.price||0,x.amount||0])});
   rows2.push(["合计","","","",_ed.total||0]);
   impDownloadXlsx(rows2,_ed.no+".xlsx");toast("入库单已导出Excel");break}
 case "ledger-export-xlsx":{ensureStockCfg();
   var rows3=[["单号","时间","类型","原料","数量","金额","备注"]];
   (S.stockLedger||[]).forEach(function(x){
    rows3.push([x.no||"",x.time||"",x.type||"",x.name||x.itemName||"",
     x.qty||0,x.amount||x.amt||0,x.note||""])});
   impDownloadXlsx(rows3,"出入库单据.xlsx");toast("出入库单据已导出Excel");break}
 case "cost-card":costCardModal(id);break;
 case "count-view":countSheetModal(id);break;
 case "loss-export":{ensureStockCfg();
   var lossRows=[["报损单号","时间","原料","数量","单位","金额","原因"]];
   S.stockLedger.filter(function(x){return x.type==="损耗"})
    .forEach(function(x){var inv=invByName(x.name);
     lossRows.push([x.no||"",x.time,x.name,-x.qty,x.unit||"",
      x.amt!=null?-x.amt:r2(-x.qty*(inv?inv.cost||0:0)),x.note||""])});
   csvDownload("报损单-"+today()+".csv",lossRows);
   toast("报损单已导出 "+(lossRows.length-1)+" 笔");break}
 case "loss-open":{var lossId=$("#loss-item").value;
   var lossBtn=document.createElement("button");
   lossBtn.setAttribute("data-act","stock-move");
   lossBtn.setAttribute("data-kind","loss");
   lossBtn.setAttribute("data-id",lossId);
   document.body.appendChild(lossBtn);lossBtn.click();
   lossBtn.remove();break}
 case "ledger-filter":ledgerQ=$("#led-q").value.trim();
   ledgerType=$("#led-type").value;
   ledgerFrom=($("#led-from")||{}).value||"";
   ledgerTo=($("#led-to")||{}).value||"";
   ledgerBy=($("#led-by")||{}).value||"全部";
   ledgerWh=($("#led-wh")||{}).value||"全部";
   ledgerN=50;render();break;
 case "ledger-more":ledgerN+=50;render();break;
 case "recon-export":{ensureStockCfg();
   var rcsv="供应商,账期,采购单数,累计采购,已退货,已付,未付应付,待供应商退款\n"
    +supplierRecon().map(function(x){
      return[x.s.name,x.s.terms||"",x.n,x.bought,x.returned,
       x.paid,x.owe,x.refundDue||0].map(function(v){
        return csvCell(v)
       }).join(",")}).join("\n");
   impDownloadXlsxFromCsv(rcsv,"供应商对账单-"+today()+".xlsx");
   toast("对账单已导出");break}
 case "stkrep-range":stkRepRange=id;render();revealId("stkReport2");break;
 case "ledger-export":{ensureStockCfg();
   var ledRows=ledgerFiltered();
   var lcsv2="单号,时间,类型,原料,数量,单位,金额,操作人,仓库,说明,结余\n"
    +ledRows.map(function(x){
      var invE=invById(x.invId)||invByName(x.name);
      return[x.no||"",x.time,x.type,x.name,x.qty,x.unit,
       x.amt!=null?x.amt:r2(x.qty*(invE?invE.cost||0:0)),
       x.by||"",x.wh||(invE?invE.warehouse:"")||"",x.note,x.balance]
       .map(csvCell).join(",")}).join("\n");
   impDownloadXlsxFromCsv(lcsv2,"出入库流水-"+today()+".xlsx");
   toast("流水已导出 "+ledRows.length+" 条");break}
 case "biz-set-save":{
   var _bz=bizSettings();
   _bz.openTime=$("#bz-open").value||"09:00";
   _bz.closeTime=$("#bz-close").value||"22:00";
   _bz.serviceFeePct=Math.max(0,parseFloat($("#bz-fee").value)||0);
   _bz.roundMode=$("#bz-round").value;
   _bz.defaultPeople=Math.max(1,parseInt($("#bz-people").value,10)||2);
   _bz.defaultDeposit=Math.max(0,parseFloat($("#bz-deposit").value)||0);
   _bz.reserveRemindMin=Math.max(0,parseInt($("#bz-reserve").value,10)||0);
   _bz.autoClearTable=$("#bz-clear").checked;
   _bz.autoPrintBill=$("#bz-print").checked;
   _bz.stockWarn=$("#bz-stock").checked;
   _bz.showWaitTopBtn=$("#bz-waittop").checked;
   log("营业设置","保存营业设置 服务费"+_bz.serviceFeePct+"%");
   save();render();toast("营业设置已保存");break}
 case "ana-range":anaRange=parseInt(el.getAttribute("data-v"),10)||7;render();break;
 case "today-biz-toggle":{todayBizOpen=!todayBizOpen;var tsAside=document.querySelector(".today-side");if(tsAside){tsAside.classList.toggle("open",todayBizOpen);el.setAttribute("aria-expanded",todayBizOpen?"true":"false")}break}
 }
}
