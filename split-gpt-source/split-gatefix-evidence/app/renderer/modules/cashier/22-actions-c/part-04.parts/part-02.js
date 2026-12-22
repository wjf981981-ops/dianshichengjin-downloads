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
