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
