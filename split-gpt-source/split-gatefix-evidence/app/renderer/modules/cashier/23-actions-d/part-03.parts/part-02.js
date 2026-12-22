function handleCloudGroupAct(act,el,id,ctx,t,e){
 switch(act){
 case "apply-open":{var at=el.getAttribute("data-t");if(at)applyType=at;
   applyDoneId="";view="apply";curTable=null;mergeMode="";mergeSel=[];
   try{history.replaceState(null,"","#apply")}catch(e2){}
   render();viewTop();break}
 case "merchant-login":merchantLogin();break;
 case "merchant-account":{
   var mx=merchantLoggedStore();if(!mx){render();break}
   showModal("<h2>商户账号</h2>"
    +'<div class="info-grid">'
    +'<div><span>门店</span><b>'+esc(mx.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(mx.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(mx.account)+'</b></div>'
    +'<div><span>到期</span><b>'+(isTestStore(mx)?"永不过期":esc(mx.expire||"—"))+'</b></div></div>'
    +(testMode?'<p class="muted">测试店演示数据，和真实门店完全隔离。</p>':"")
    +(maintActive()?'<p class="muted">平台维护中 · '+esc(maintSession.operator||"罗夏")
      +' · 剩余 '+maintMinutesLeft()+' 分钟 · 已记操作日志</p>':"")
    +'<div class="row" style="margin-top:14px"><span>登录人</span>'
    +'<span class="lp-preview" style="margin:0;padding:8px 14px">'
    +loginChipInner(loginProfile()||{},loginPersonName())+'</span>'
    +(window._mustChangePass?"":'<button class="btn" data-act="login-profile">设置名字 / 头像 / 表情</button>')+'</div>'
    +'<h3 style="margin:18px 0 10px">修改登录密码</h3>'
    +'<label class="f"><span>当前密码</span><input id="mp-old" type="password" autocomplete="current-password"></label>'
    +'<label class="f"><span>新密码（至少 6 位）</span><input id="mp-new" type="password" autocomplete="new-password"></label>'
    +'<label class="f"><span>再输一次新密码</span><input id="mp-new2" type="password" autocomplete="new-password"></label>'
    +'<div class="foot"><span class="grow"></span>'
    +(window._mustChangePass?'<span class="muted">先改默认密码，改完自动关闭</span>'
      :'<button class="btn" data-act="close">关闭</button>')
    +'<button class="btn pri big" data-act="merchant-pass-save">保存新密码</button></div>');
   break}
 case "merchant-pass-save":{
   if(testMode){toast("测试账号密码固定，不能改");break}
   if(maintActive()){toast("平台维护中不能改商户密码");break}
   var mp=merchantLoggedStore();if(!mp){closeModal();render();break}
   var oldPw=$("#mp-old").value,newPw=$("#mp-new").value,newPw2=$("#mp-new2").value;
   if(!merchantPassVerify(String(mp.merchantId),oldPw,mp.passHash)){
    toast("当前密码不对");$("#mp-old").focus();break}
   if(newPw.length<6){toast("新密码至少 6 位");$("#mp-new").focus();break}
   if(newPw!==newPw2){toast("两次新密码不一样");$("#mp-new2").focus();break}
   if(newPw===oldPw||merchantPassVerify(String(mp.merchantId),newPw,"h:fc83f5dc")){toast("新密码不能用默认密码");break}
   mp.passHash=merchantPassHash(String(mp.merchantId),newPw);mp.passChanged=1;delete mp._defaultPass;window._mustChangePass=0;
   log("商户改密码",mp.storeName+" 商户ID "+mp.merchantId);
   flushSave();closeModal();toast("登录密码已修改，下次登录用新密码");break}
 case "merchant-logout-confirm":{
   var mc=merchantLoggedStore();if(!mc){render();break}
   showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">点</div>'
    +"<h2>退出系统？</h2>"
    +'<p class="logout-sub">'+((rememberedFill()||{}).pw
     ?"退出后回到商户登录页，账号密码已填好，点「登录」就能进来。"
     :"退出后回到商户登录页，输入商户ID、账号和密码就能进来。")+'</p>'
    +'<div class="logout-info"><div><span>门店</span><b>'+esc(mc.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(mc.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(mc.account)+'</b></div></div>'
    +'<p class="logout-safe">✓ 营业数据保存在本机，退出不会丢</p>'
    +'<button class="btn big" data-act="upgrade-open" style="width:100%;min-height:56px;font-size:17px;border-radius:16px;margin:0 0 12px;background:#fff;color:#b8860b;border:1.5px solid #c9a86a;font-weight:900">点我升级</button>'
    +'<div class="logout-actions"><button class="btn pri big" data-act="close">继续营业</button>'
    +'<button class="btn danger big" data-act="merchant-logout">确认退出</button></div></div>');
   break}
 case "merchant-logout":{
   _rolePreview=null;
   var ml=merchantLoggedStore();
   if(maintActive()){
    log("平台维护退出",(maintSession.operator||"罗夏")+" 退出维护"
     +(ml?" · "+ml.storeName+" 商户ID "+ml.merchantId:""));
    opLog(maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护退出，商户可见");
    setMaintSession(null);setMerchantSession(null);loginSetup=null;loginErr="";
    closeModal();view="home";render();viewTop();
    toast("已退出平台维护");break}
   if(ml){log(testMode?"测试账号退出":"商户退出",ml.storeName+" 商户ID "+ml.merchantId);
    opLog(loginPersonName()||ml.account||"商户",testMode?"测试账号":"商户","退出","—",0,
     testMode?"测试账号退出测试店":"商户退出登录")}
   setMerchantSession(null);loginSetup=null;loginErr="";
   if(testMode){
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();break}
   closeModal();view="home";render();viewTop();
   toast("已退出系统");break}
 case "apply-type":captureApplyDraft();applyType=el.getAttribute("data-t");render();break;
 case "apply-submit":{
   if(applySubmitting){toast("正在提交到云端…");break}
   captureApplyDraft();var ad=applyDraft;
   var aphone=String(ad.phone||"").replace(/\D/g,"");
   if(!/^1\d{10}$/.test(aphone)){toast("请填正确的 手机号");
    var apf=$("#ap-phone");if(apf)apf.focus();break}
   if(!String(ad.name||"").trim()){toast(applyType==="group"?"请填集团名称":"请填门店名称");break}
   if(!String(ad.city||"").trim()){toast("请填城市");break}
   var acnt=parseInt(ad.storeCount,10);
   if(!acnt||acnt<1){toast("请填门店数");break}
   if(!String(ad.contact||"").trim()){toast("请填联系人");break}
   var adup=applyRecords().filter(function(r){
    return (r.status==="pending"||r.status==="local")
    &&r.phone===aphone&&r.type===applyType&&r.name===ad.name.trim()})[0];
   if(adup&&adup.cloud){applyDoneId=adup.id;render();viewTop();
    toast("这条申请已经提交过了，正在待审核");break}
   var arec=adup||{id:uid("ap"),
    code:"SQ"+localToday().slice(5).replace("-","")+String(Math.floor(1000+Math.random()*9000)),
    type:applyType,phone:aphone,name:ad.name.trim(),city:ad.city.trim(),
    storeCount:acnt,mode:ad.mode||"中餐",contact:ad.contact.trim(),
    note:String(ad.note||"").trim(),status:"local",cloud:false,
    createdAt:localToday()+" "+nowT()};
   if(!adup)applyRecords().unshift(arec);
   else{arec.city=ad.city.trim();arec.storeCount=acnt;
    arec.mode=ad.mode||"中餐";arec.contact=ad.contact.trim();
    arec.note=String(ad.note||"").trim()}
   log("申请开通",applyTypeName(arec.type)+" "+arec.name+" "+arec.phone);
   flushSave();applySubmitting=true;toast("正在提交到云端…");
   cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:arec.type,phone:arec.phone,name:arec.name,city:arec.city,
    store_count:arec.storeCount,business_type:arec.mode,contact:arec.contact}})
   .then(function(d){applySubmitting=false;arec.cloud=true;
    if(d.id)arec.code=d.id;arec.status=d.status||"pending";
    applyDoneId=arec.id;applyDraft={};flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+arec.code)})
   .catch(function(){applySubmitting=false;arec.cloud=false;arec.status="local";
    applyDoneId=arec.id;flushSave();render();viewTop();
    toast("云端连接失败，未提交到云端，已保存在本机")});
   break}
 case "apply-status":{
   var sph=String(($("#ap-status-phone")||{}).value||"").replace(/\D/g,"");
   cloudStatusPhone=sph;
   if(!/^1\d{10}$/.test(sph)){toast("请填正确的 手机号");break}
   cloudApplyMsg="正在查…";cloudApplyItems=null;render();
   cloudReq("/api/applications/status?phone="+encodeURIComponent(sph),{auth:false})
   .then(function(d){cloudApplyItems=d.items||[];
    cloudApplyMsg=cloudApplyItems.length?"":"云端没有这个手机号的申请";render()})
   .catch(function(){var local=applyRecords().filter(function(r){
     return r.phone===sph});
    cloudApplyItems=null;
    cloudApplyMsg=local.length
     ?"云端连接失败；本机有 "+local.length+" 条该手机号申请（见下方记录，未提交的点重新提交）"
     :"云端连接失败，本机也没有这个手机号的申请";
    render();toast(cloudApplyMsg)});
   break}
 case "cloud-login":{
   var cph=String(($("#cloud-login-phone")||{}).value||"").trim(),
    cpw=($("#cloud-login-pass")||{}).value||"";
   var _clCard=el.closest?el.closest(".card"):null,
    _clMsg=_clCard?_clCard.querySelector(".cloud-login-msg"):null;
   var _clSet=function(txt,color){if(_clMsg){_clMsg.textContent=txt;_clMsg.style.color=color||""}toast(txt)};
   if(!/^1\d{10}$/.test(cph)){_clSet("请填正确的手机号","#c0392b");break}
   if(!cpw){_clSet("请填密码","#c0392b");break}
   if(el.disabled)break;
   el.disabled=true;el.textContent="登录中…";
   _clSet("正在云端登录…","#8a6d2f");
   var _clDone=function(){el.disabled=false;el.textContent="云端登录"};
   var _clTry=function(){
    var req=cloudReq("/api/login",{method:"POST",auth:false,
     body:{phone:cph,password:cpw,device_id:cloudDeviceId()}});
    var timer=new Promise(function(_,rej){
     setTimeout(function(){rej(new Error("timeout"))},30000)});
    return Promise.race([req,timer])};
   _clTry().catch(function(err){
    if(err&&err.message==="bad_credentials")throw err;
    _clSet("网络慢，正在自动重试一次…","#8a6d2f");
    return _clTry()})
   .then(function(d){_clDone();
    try{localStorage.setItem("dscj_cloud_token",d.token||"");
     localStorage.setItem("dscj_cloud_account",JSON.stringify(d.account||{}))}catch(e){}
    if(d.server_time&&typeof licClockSyncServer==="function")licClockSyncServer(d.server_time*1000);
    cloudAudit("登录",cph+" 云端登录");
    if(typeof cloudLicCheck==="function")setTimeout(function(){cloudLicCheck(null,false)},300);
    log("云端账号登录",cph);render();
    toast("云端登录成功 · "+cloudRoleName(d.account&&d.account.role))})
   .catch(function(err){_clDone();
    _clSet(err&&err.message==="bad_credentials"?"手机号或密码不对"
     :err&&err.message==="timeout"?"云端连接超时（已自动重试一次），网络太慢，请稍后再试"
     :"云端连接失败，请检查网络","#c0392b")});
   break}
 case "cloud-logout":{
   cloudReq("/api/logout",{method:"POST"})
   .then(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("已退出云端账号")})
   .catch(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("云端连接失败，本机已退出云端账号")});
   break}
 case "cloud-audit-load":{
   if(!cloudToken()){cloudAuditMsg="先云端登录";render();toast("先云端登录");break}
   cloudAuditMsg="正在拉云端日志…";render();
   var ca=cloudAccount();
   cloudReq("/api/audit"+(ca&&ca.store_id
    ?"?store_id="+encodeURIComponent(ca.store_id):""))
   .then(function(d){cloudAuditItems=d.items||[];
    cloudAuditMsg="云端日志 "+cloudAuditItems.length+" 条";render()})
   .catch(function(err){cloudAuditItems=null;
    cloudAuditMsg=err&&err.message==="forbidden"?"无权查看云端日志"
     :"云端连接失败，拉不到云端日志";render();toast(cloudAuditMsg)});
   break}
 case "apply-retry":{var rr=applyRecords().filter(function(r){
    return r.id===id})[0];
   if(!rr||applySubmitting)break;applySubmitting=true;
   toast("正在重新提交到云端…");
   cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:rr.type,phone:rr.phone,name:rr.name,city:rr.city,
    store_count:rr.storeCount,business_type:rr.mode,contact:rr.contact}})
   .then(function(d){applySubmitting=false;rr.cloud=true;
    rr.status=d.status||"pending";if(d.id)rr.code=d.id;
    applyDoneId=rr.id;flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+rr.code)})
   .catch(function(){applySubmitting=false;rr.cloud=false;rr.status="local";
    flushSave();render();
    toast("云端连接失败，仍未提交，检查网络后再点重新提交")});
   break}
 case "apply-again":applyDoneId="";render();viewTop();break;
 case "apply-del":{S.applications=applyRecords().filter(function(r){return r.id!==id});
   if(applyDoneId===id)applyDoneId="";flushSave();render();toast("申请记录已删掉");break}
 case "group-tab":{var _gv=el.getAttribute("data-v")||"overview";
   if(_gv.indexOf("rep:")===0){grpTab="report";repSubByCat.group=_gv.slice(4)}
   else grpTab=_gv;render();viewTop();break}
 case "group-login":{
   var gp=$("#grp-login-phone").value.trim(),gw=$("#grp-login-pass").value;
   var gg=S.groups.filter(function(x){return x.phone===gp})[0];
   if(!gg){toast("没找到这个集团账号，核对手机号");break}
   if(typeof secLoginLocked==="function"&&secLoginLocked(gp)){
    toast("账号已锁定，请 "+Math.ceil((secLoginLocked(gp).lockUntil-Date.now())/60000)+" 分钟后再试");break}
   if(gg.status!=="active"){toast("集团账号已停用，联系服务商恢复");break}
   if(!gg.pass){
    if(gw.length<6){toast("首次登录请自设密码，至少 6 位");break}
    gg.pass=passHash(gw);log("集团账号设密码",gg.name)}
   else if(!passVerify(gw,gg.pass)){if(typeof secLoginFail==="function")secLoginFail(gp);else toast("集团账号密码不对");break}
   else if(pwNeedsUpgrade(gg.pass))gg.pass=passHash(gw); /* 旧哈希登录自动升级 */
   if(typeof secLoginOk==="function")secLoginOk(gp);
   S.account={role:"group",groupId:gg.id};
   var own0=groupStores(gg);
   if(own0.length&&!own0.some(function(x){return x.id===S.currentStoreId}))
    S.currentStoreId=own0[0].id;
   log("集团账号登录",gg.name);
   opLog(gg.name,"集团账号","登录","—",0,"集团账号登录，旗下 "+own0.length+" 家门店");
   render();
   toast("已登录集团「"+gg.name+"」，旗下 "+own0.length+" 家门店");break}
 case "group-profile-save":{
   var g1=currentGroup();if(!g1){toast("先登录集团账号");break}
   var npw=$("#grp-pass-edit").value;
   if(npw&&npw.length<6){toast("新密码至少 6 位");break}
   g1.contact=$("#grp-contact-edit").value.trim();
   if(npw)g1.pass=passHash(npw)
   log("集团资料",g1.name);render();toast("集团资料已保存");break}
 case "group-store-add":{
   var g2=currentGroup();if(!g2){toast("先登录集团账号");break}
   var nsn=$("#grp-new-store").value.trim();if(!nsn){toast("填新门店名称");break}
   var _nsp0=$("#grp-new-phone").value.trim();
   if(groupStores(g2).some(function(x){return x.storeName===nsn})){toast("已有同名门店");break}
   if(_nsp0&&!/^1\d{10}$/.test(_nsp0)){toast("门店手机号填 11 位");break}
   if(_nsp0&&S.storeAccounts.some(function(x){return x.phone===_nsp0})){toast("这个手机号已有门店账号");break}
   var nsid=uid("st");
   var nsPhone=$("#grp-new-phone").value.trim(),nsMid=nextMerchantId();
   S.storeAccounts.push({id:nsid,storeName:nsn,type:"集团门店",groupId:g2.id,
    phone:nsPhone,merchantId:nsMid,account:nsPhone,passHash:"",
    status:"active",disabledModules:[],
    disableAt:"",expire:"",licRequired:true,cloudLicRequired:true,openedAt:today()});
   if(g2.syncStores)Object.keys(g2.syncStores).forEach(function(k){
    if(Array.isArray(g2.syncStores[k])&&g2.syncStores[k].indexOf(nsid)<0)
     g2.syncStores[k].push(nsid)});
   log("集团添加门店",g2.name+" · "+nsn);save();render();
   toast("已添加旗下门店："+nsn+"，商户ID "+nsMid+"，账号 "+(nsPhone||"待填")
    +"，首次登录自设密码，云端登录后绑定云授权");break}
 case "group-store-enter":{
   var g3=currentGroup();if(!g3){toast("先登录集团账号");break}
   var es=groupStores(g3).filter(function(x){return x.id===id})[0];
   if(!es){toast("这不是本集团旗下门店");break}
   S.currentStoreId=es.id;view="home";render();viewTop();
   toast("已切换到旗下门店："+es.storeName);break}
 case "group-store-toggle":{
   var g4=currentGroup();if(!g4){toast("先登录集团账号");break}
   var ts=groupStores(g4).filter(function(x){return x.id===id})[0];
   if(!ts){toast("这不是本集团旗下门店");break}
   if(ts.status==="active"){closeStoreAcct(ts);
    if(S.currentStoreId===ts.id){var _alt=groupStores(g4).filter(function(x){return x.id!==ts.id&&x.status==="active"})[0];
     if(_alt)S.currentStoreId=_alt.id}}
   else openStoreAcct(ts);
   render();toast(ts.storeName+(ts.status==="active"?" 已启用":" 已停用"));break}
 case "group-store-del":{
   var g5=currentGroup();if(!g5){toast("先登录集团账号");break}
   var ds2=groupStores(g5).filter(function(x){return x.id===id})[0];
   if(!ds2){toast("这不是本集团旗下门店");break}
   ds2.groupId="";ds2.type="单店";
   if(g5.syncStores)Object.keys(g5.syncStores).forEach(function(k){
    if(Array.isArray(g5.syncStores[k]))
     g5.syncStores[k]=g5.syncStores[k].filter(function(x){return x!==id})});
   ["promo","coupon","mpromo","recipe"].forEach(function(kind){
    grpItemList(kind).forEach(function(it){
     if(Array.isArray(it.storeIds))
      it.storeIds=it.storeIds.filter(function(x){return x!==id})})});
   log("门店移出集团",g5.name+" · "+ds2.storeName);render();
   toast(ds2.storeName+" 已移出集团");break}
 case "group-sync-save":{
   var g6=currentGroup();if(!g6){toast("先登录集团账号");break}
   if(!g6.sync)g6.sync={};if(!g6.syncStores)g6.syncStores={};
   GRP_SYNC_DEFS.forEach(function(o){
    var tg=document.querySelector('[data-grp-sync-toggle="'+o[0]+'"]');
    if(tg)g6.sync[o[0]]=tg.checked;
    var boxes=document.querySelectorAll('[data-grp-sync-store="'+o[0]+'"]');
    if(boxes.length)g6.syncStores[o[0]]=[].filter.call(boxes,function(b){return b.checked})
     .map(function(b){return b.value})});
   var gsum=GRP_SYNC_DEFS.map(function(o){
    return o[1].split("（")[0]+" "+(g6.sync[o[0]]?grpSyncSel(grpCtx(),o[0]).length+"家":"关")}).join("、");
   log("集团统一设置",g6.name+" "+gsum);
   save();render();toast("集团统一设置已保存（云同步未接通）："+gsum);break}
 case "cloud-backup-up":{
   if(!cloudToken()){toast("先云端登录再云备份");break}
   toast("正在云备份…");
   cloudReq("/api/backup",{relay:true,method:"POST",body:{name:"手动云备份",device_id:cloudDeviceId(),
    payload:JSON.stringify(backupPayload("cloud"))}})
   .then(function(d){toast("云备份完成（"+Math.round((d.size||0)/1024)+"KB，不含会员）")})
   .catch(function(e){toast("云备份失败："+String(e&&e.message||e))});
   break}
 case "cloud-backup-restore":{
   if(!cloudToken()){toast("先云端登录再云恢复");break}
   if(!confirm("用云端最新备份恢复？当前数据会被覆盖。\n注意：备份不含会员，会员恢复0人，本机会员原样保留；新电脑会员为空需另行导入。"))break;
   toast("正在拉取云备份…");
   cloudReq("/api/backup",{relay:true}).then(function(d){
    var list=d.backups||[];if(!list.length)throw new Error("云端还没有备份");
    return cloudReq("/api/backup/"+list[0].id,{relay:true})})
   .then(function(d){var parsed=JSON.parse(d.payload);
    if(backupChecksumState(parsed)==="missing"){
     if(!confirm("这份云备份是旧版导出的，没有完整性校验和，无法确认没被改过。仍要恢复？")){
      toast("已取消云恢复");return}
     parsed._noChecksumConfirmed=true}
    if(applyImportedBackup(parsed)){
     flushSaveDone().then(function(_ok){render();
      toast(_ok?"云恢复完成":"云恢复数据未保存成功，按顶部横幅处理后再营业")})}
    else toast(window._lastImportError==="checksum"
     ?"云备份校验失败：文件被改过或已损坏，已拒绝恢复，本机数据没动"
     :"云备份格式不对，未恢复")})
   .catch(function(e){toast("云恢复失败："+String(e&&e.message||e))});
   break}
case "group-channel-save":{ensureMarketingCfg();
S.groupChannels.forEach(function(g,i){
g.on=$("#gc-on-"+i).checked;g.rate=parseFloat($("#gc-rate-"+i).value)||0});
log("团购平台设置",S.groupChannels.filter(function(g){return g.on}).map(function(g){return g.name}).join("/"));
render();toast("团购平台设置已保存");break}
 case "cloud-lic-check":cloudLicCheck(null,true);break;
 case "cloud-lic-unbind":cloudLicUnbindSelf(null);break;
 }
}
