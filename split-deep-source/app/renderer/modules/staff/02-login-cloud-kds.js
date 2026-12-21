/* 点食成金主脚本模块 02-login-cloud-kds.js：登录/云端/KDS/业态术语（原 index.html 7188-9062 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 商户登录：商户ID + 账号 + 密码，验对了才进系统 ----------
   商户ID开通时发给商家（本机门店自动编号 100001 起），账号默认开通手机号；
   密码不内置，首次登录商家自设（至少 6 位，输两次确认），只存哈希；
   输错 5 次锁定（同集团账号规则）。默认记住账号密码：输入一次后，下次打开登录页
   商户ID、账号、密码都已填好，只点一下“登录”就行；登录页可取消勾选或清除。 */
function merchantPassHash(mid,pw){return pwStrongHash("pos-merchant:"+mid,pw)}
function merchantPassVerify(mid,pw,stored){return pwVerify("pos-merchant:"+mid,pw,stored)}
function nextMerchantId(){var used={"999999":1};
 S.storeAccounts.forEach(function(x){if(x.merchantId)used[String(x.merchantId)]=1});
 var n=100001;while(used[String(n)])n++;return String(n)}
function ensureMerchantAccounts(){if(!Array.isArray(S.storeAccounts))S.storeAccounts=[];
 S.storeAccounts.forEach(function(x){
  if(!x.merchantId)x.merchantId=nextMerchantId();
  if(!x.account)x.account=x.phone||"";
  if(x.passHash===undefined)x.passHash=""})}
ensureMerchantAccounts();
/* 种子演示店登录一次性重置：老板定的默认密码只存哈希，不写明文；
   本机旧记录（以前自设的密码、输错锁定）在这一次重置里清掉，之后走正常校验，
   老板再改密码也不会被重置顶掉。商户ID统一 100001（填 10001 也认，见登录校验）。 */
(function resetSeedLoginOnce(){
 if(S._seedLoginResetV1)return;
 if(S._demoClearedV1||S.afterFullReset||S.formalBiz){S._seedLoginResetV1=1;return}
 var x=S.storeAccounts.filter(function(a){return a.account==="13800002222"})[0];
 if(!x){x={id:"st1",storeName:"川香小馆（总店）",type:"集团门店",groupId:"g1",
   phone:"13800002222",merchantId:"100001",account:"13800002222",passHash:"",
   status:"active",expire:"2027-12-31",openedAt:"",disabledModules:[],disableAt:""};
  S.storeAccounts.unshift(x)}
 var conflict=S.storeAccounts.some(function(a){
  return a!==x&&String(a.merchantId)==="100001"});
 if(!conflict){x.merchantId="100001";x.passHash="h:fc83f5dc"}
 if(S.sec&&S.sec.loginFails){
  delete S.sec.loginFails["merchant:100001:13800002222"];
  delete S.sec.loginFails["merchant:10001:13800002222"]}
 S._seedLoginResetV1=1})();
migrateLegacyPassHashes();
/* 测试万能账号：只进测试店（演示数据）、全功能全模块、永不过期；进不了任何真实客户店 */
var TEST_MERCHANT_ID="999999",TEST_ACCOUNT="19999999999";
function isTestStore(x){return !!x&&String(x.merchantId)===TEST_MERCHANT_ID&&x.account===TEST_ACCOUNT}
function ensureTestStore(){
 if(!testMode)return null;
 var t={id:"test-store",storeName:"测试店（演示数据）",type:"测试店",groupId:"",
  phone:TEST_ACCOUNT,merchantId:TEST_MERCHANT_ID,account:TEST_ACCOUNT,
  passHash:"server-verified",
  status:"active",expire:"2099-12-31",disableAt:"",disabledModules:[],openedAt:"",test:true};
 S.storeAccounts=[t];S.currentStoreId=t.id;
 if(S.store)S.store.name="测试店";
 if(S.bossAI){S.bossAI.unlocked=true;S.bossAI.chargeOn=false}
 if(S.reservePay){S.reservePay.unlocked=true}
 return t}
if(testMode)ensureTestStore();
/* 平台总账号（罗夏）维护进入：不在商家端写死万能密码。
   从总账号后台生成一次性限时维护票据，商家端云端验票后才进指定商户；
   每次进入记操作日志、限时自动退出、商户端横幅可见。 */
var maintSession=null;
try{maintSession=JSON.parse(sessionStorage.getItem("dscj_maint_session")||"null")}catch(e){}
if(maintSession&&(!maintSession.expiresAt||maintSession.expiresAt<=Date.now()))maintSession=null;
function maintActive(){return !!(maintSession&&maintSession.expiresAt>Date.now())}
function maintMinutesLeft(){return maintActive()
 ?Math.max(1,Math.ceil((maintSession.expiresAt-Date.now())/60000)):0}
function setMaintSession(m){
 maintSession=m;
 try{if(m)sessionStorage.setItem("dscj_maint_session",JSON.stringify(m));
  else sessionStorage.removeItem("dscj_maint_session")}catch(e){}}
var merchantSession=null,loginSetup=null,loginErr="";
try{merchantSession=JSON.parse(sessionStorage.getItem("dscj_merchant_session")||"null")}catch(e){}
/* ---------- 记住账号密码（T672） ----------
   默认不勾选、不记住。商家主动勾选后：商户ID/账号存 localStorage（非秘密），
   密码只进主进程 safeStorage（Windows DPAPI 加密文件），绝不进 localStorage、
   不再用 XOR 可逆编码、不用指纹圆点免密登录。浏览器/安卓版没有安全存储，
   勾选也只记账号，密码每次手输。平台维护永不记住。 */
function rememberedLogin(){try{var r=JSON.parse(localStorage.getItem("dscj_remember_login")||"null");
  return r&&typeof r==="object"?r:null}catch(e){return null}}
var _rememberSecure=null; /* safeStorage 读回的 {merchantId,account,pw} 缓存 */
(function clearOldXorRemember(){ /* 清旧 XOR 密码与免密指纹, 旧默认勾选一并取消 */
 var r=rememberedLogin();
 if(r&&(r.pw||r.passKey)){
  try{localStorage.setItem("dscj_remember_login",JSON.stringify(
   {merchantId:String(r.merchantId||""),account:r.account||"",pref:false,at:Date.now()}))}catch(e){}}})();
(function loadSecureRemember(){
 try{if(window.dscjRemember&&window.dscjRemember.get)
  window.dscjRemember.get().then(function(r){
   if(r&&r.ok&&r.data&&r.data.pw){_rememberSecure=r.data;
    if(typeof render==="function"&&typeof merchantLoggedStore==="function"
     &&!merchantLoggedStore())render()}}).catch(function(){})}catch(e){}})();
function saveRememberedLogin(x,pwPlain){
 try{localStorage.setItem("dscj_remember_login",JSON.stringify(
  {merchantId:String(x.merchantId),account:x.account,pref:true,at:Date.now()}))}catch(e){}
 window._rememberSecureOk=false;
 if(pwPlain&&window.dscjRemember&&window.dscjRemember.set){
  _rememberSecure={merchantId:String(x.merchantId),account:x.account,pw:pwPlain};
  window.dscjRemember.set(_rememberSecure).then(function(r){
   window._rememberSecureOk=!!(r&&r.ok);
   if(!window._rememberSecureOk&&typeof toast==="function")
    toast("这台电脑安全存储不可用，只记住了账号，密码下次手输")}).catch(function(){})}}
function forgetRememberedLogin(){
 _rememberSecure=null;
 try{localStorage.setItem("dscj_remember_login",JSON.stringify(
  {merchantId:"",account:"",pref:false,at:Date.now()}))}catch(e){}
 try{if(window.dscjRemember&&window.dscjRemember.clear)window.dscjRemember.clear()}catch(e){}}
function rememberPrefOn(){var r=rememberedLogin();return !!(r&&r.pref===true)}
/* 登录页回填内容：密码没过期才填密码；只有指纹没有密码时填圆点，点登录按指纹验 */
function rememberedFill(){
 var r=rememberedLogin();
 if(!r||!r.merchantId||!r.account)return null;
 /* 演示版记下的商户ID 10001 与 PC 版 100001 是同一家店，统一成 100001 */
 if(String(r.merchantId)==="10001")r.merchantId="100001";
 var pw="";
 if(r.pref===true&&_rememberSecure
  &&String(_rememberSecure.merchantId)===String(r.merchantId)
  &&_rememberSecure.account===r.account)pw=_rememberSecure.pw||"";
 return {merchantId:String(r.merchantId),account:r.account,pw:pw,byKey:false}}
function merchantLoggedStore(){
 if(maintActive()){
  return S.storeAccounts.filter(function(x){
   return String(x.merchantId)===String(maintSession.merchantId)
    &&(!maintSession.account||x.account===maintSession.account)})[0]||null}
 if(!merchantSession)return null;
 return S.storeAccounts.filter(function(x){
  return String(x.merchantId)===String(merchantSession.merchantId)
   &&x.account===merchantSession.account})[0]||null}
function setMerchantSession(x){
 merchantSession=x?{merchantId:String(x.merchantId),account:x.account,at:Date.now()}:null;
 if(!x)try{if(window.dscjSession)window.dscjSession.set("","");
  sessionStorage.removeItem("dscj_ipc_token")}catch(e){}
 try{if(x)sessionStorage.setItem("dscj_merchant_session",JSON.stringify(merchantSession));
  else sessionStorage.removeItem("dscj_merchant_session")}catch(e){}}
/* T672: 不再自动记住当前会话账号；记住必须商家在登录页主动勾选。 */
/* ---------- 左上角登录人：名字 + 表情 + 头像 + 字体效果，按登录账号存 ---------- */
var LOGIN_FONTS={system:'"Microsoft YaHei","PingFang SC",sans-serif',
 yahei:'"Microsoft YaHei","PingFang SC",sans-serif',
 songti:'"SimSun","Songti SC","STSong","NSimSun","Noto Serif SC",serif',
 kaiti:'"Kaiti SC","KaiTi","STKaiti",serif',
 yuanti:'"Yuanti SC","Microsoft YaHei",sans-serif'};
var LOGIN_FX=[["none","无"],["gold","鎏金"],["rainbow","彩虹"],["neon","霓虹"],
 ["glow","发光"],["shadow","投影"],["stroke","描边"],["bounce","跳动"]];
var LOGIN_EMOJIS=["😀","😎","🥰","🤠","👑","🔥","⭐","❤️","🍜","🐼","🐱","🐶","🦊","🐯","🍀","✨","💰","🎉","👍","💪"];
function loginProfile(){var x=merchantLoggedStore();if(!x)return null;
 if(!x.profile||typeof x.profile!=="object")x.profile={};
 if(x.profile.avatar&&typeof safeQr==="function")x.profile.avatar=safeQr(x.profile.avatar);
 return x.profile}
function ipcSessionSync(){try{if(window.dscjSession&&window.dscjSession.set)
 window.dscjSession.set(typeof currentRoleName==="function"?currentRoleName():"集团总经理",
  typeof loginPersonName==="function"?loginPersonName():"",
  sessionStorage.getItem("dscj_ipc_token")||"",
  typeof permCan==="function"?!!permCan("op_checkout"):true)}catch(e){}}
/* T641 商户登录成功后把凭证送主进程验真, 拿会话令牌存 sessionStorage;
   管理员 IPC(恢复/截屏/令牌等)靠主进程已验会话放行, 不再自报角色 */
function ipcSessionLoginProof(mid,acc,pw){try{
 if(!(window.dscjSession&&window.dscjSession.login))return;
 window.dscjSession.login(mid,acc,pw).then(function(r){
  if(r&&r.ok){if(r.token)try{sessionStorage.setItem("dscj_ipc_token",r.token)}catch(e){}
   ipcSessionSync();try{save()}catch(e){}}}).catch(function(){})}catch(e){}}
function loginPersonName(){var x=merchantLoggedStore();if(!x)return "";
 var pr=x.profile||{};
 if(pr.name)return pr.name;
 if(maintActive())return maintSession.operator||"罗夏";
 if(x.contact||x.ownerName)return x.contact||x.ownerName;
 if(isTestStore(x)||(x.id==="st1"&&x.account==="13800002222"&&!S.formalBiz))return "罗夏";
 var g=(S.groups||[]).filter(function(gr){return gr.id===x.groupId})[0];
 if(g&&g.contact)return g.contact;
 return x.account||""}
function loginNameStyle(pr){
 var fx=pr.fx||"gold";
 var st="font-family:"+(LOGIN_FONTS[pr.font]||LOGIN_FONTS.kaiti)
  +";font-size:"+Math.max(pr.size||32,30)+"px";
 if(["none","glow","shadow","bounce"].indexOf(fx)>=0)
  st+=";color:"+(pr.color||"var(--name-fg,#7a5a24)");
 return st}
function loginChipInner(pr,name){
 var av=pr.avatar?'<img src="'+esc(pr.avatar)+'" alt="头像">':null;
 return (av===null?"":'<span class="lc-avatar">'+av+'</span>')
  +(pr.emoji?'<span class="lc-emoji">'+esc(pr.emoji)+'</span>':"")
  +'<span class="lc-name fx-'+esc(pr.fx||"gold")+'" style="'+loginNameStyle(pr)+'">'
  +esc(name)+'</span>'}
function renderLoginChip(){
 var chip=$("#loginChip");if(!chip)return;
 var x=merchantLoggedStore();
 chip.style.display=x?"":"none";
 if(!x)return;
 var nm=loginPersonName();
 chip.innerHTML=loginChipInner(x.profile||{},nm);
 chip.title=nm}
function loginProfileModal(){
 var x=merchantLoggedStore();if(!x){render();return}
 var pr=loginProfile(),name=loginPersonName();
 showModal("<h2>登录人</h2>"
  +'<div class="lp-preview" id="lpPreview">'+loginChipInner(pr,name)+"</div>"
  +'<label class="f"><span>名字（显示在左上角）</span>'
  +'<input id="lp-name" maxlength="16" value="'+esc(pr.name||"")+'" placeholder="'
  +esc(name)+'" aria-label="登录人名字"></label>'
  +'<h3 style="margin:16px 0 8px">表情</h3><div class="emoji-grid">'
  +LOGIN_EMOJIS.map(function(e){return '<button data-act="lp-emoji" data-v="'+e
    +'" class="'+(pr.emoji===e?"on":"")+'" aria-label="表情 '+e+'">'
    +'<span class="emo">'+e+"</span></button>"}).join("")
  +'<button data-act="lp-emoji" data-v="" aria-label="去掉表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><input id="lp-emoji-custom" placeholder="自己输入表情，如 🦞" style="width:190px" aria-label="自定义表情">'
  +'<button class="btn" data-act="lp-emoji-custom">用这个表情</button></div>'
  +'<h3 style="margin:16px 0 8px">头像</h3><div class="row">'
  +'<label class="btn">上传头像<input type="file" id="lp-avatar" accept="image/*" style="display:none"></label>'
  +(pr.avatar?'<button class="btn" data-act="lp-avatar-clear">去掉头像</button>':"")
  +'<span class="muted">不传头像就显示名字第一个字</span></div>'
  +'<h3 style="margin:16px 0 8px">字体效果</h3><div class="cols">'
  +'<label class="f"><span>字体</span><select id="lp-font" aria-label="名字字体">'
  +[["system","系统默认"],["yahei","微软雅黑"],["songti","宋体"],["kaiti","楷体"],["yuanti","圆体"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((pr.font||"system")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label><label class="f"><span>特效</span><select id="lp-fx" aria-label="名字特效">'
  +LOGIN_FX.map(function(o){return '<option value="'+o[0]+'" '
     +((pr.fx||"gold")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>颜色</span><input type="color" id="lp-color" value="'
  +esc(pr.color||"#f5f1e6")+'" aria-label="名字颜色"></label>'
  +'<label class="f"><span>大小 <b id="lp-size-v">'+Math.max(pr.size||32,30)+'</b>px</span>'
  +'<input type="range" id="lp-size" min="30" max="44" step="1" value="'
  +Math.max(pr.size||32,30)+'" aria-label="名字大小"></label></div>'
 +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +'<button class="btn pri big" data-act="lp-save">保存名字和字体</button></div>')}
function lpPreviewRefresh(){
 var pr=loginProfile();if(!pr)return;
 var draft=Object.assign({},pr);
 var n=$("#lp-name");if(n&&n.value.trim())draft.name=n.value.trim();
 if($("#lp-font"))draft.font=$("#lp-font").value;
 if($("#lp-fx"))draft.fx=$("#lp-fx").value;
 if($("#lp-color"))draft.color=$("#lp-color").value;
 if($("#lp-size"))draft.size=parseInt($("#lp-size").value,10)||24;
 var pv=$("#lpPreview");
 if(pv)pv.innerHTML=loginChipInner(draft,draft.name||loginPersonName())}
function loginUpgradeBtnHtml(){
 var cur=(typeof APP_VERSION!=="undefined"&&APP_VERSION)||"";
 var latest=(typeof upg!=="undefined"&&upg&&upg.latest)||"";
 var phase=(typeof upg!=="undefined"&&upg&&upg.phase)||"";
 var hasNew=latest&&cur&&typeof verCmp==="function"&&verCmp(latest,cur)>0;
 return '<button class="login-upgrade'+(hasNew?" has-new":"")+'" id="loginUpgradeBtn" data-act="upgrade-open" title="升级" aria-label="升级">'
  +'<span class="lu-label" id="loginUpgLabel">升级</span></button>'}
function refreshLoginUpgrade(){
 var b=document.getElementById("loginUpgradeBtn");if(!b)return;
 var tmp=document.createElement("div");tmp.innerHTML=loginUpgradeBtnHtml();
 b.replaceWith(tmp.firstChild)}
function vLogin(){
 var sb=S.sysBrand||{name:"点食成金",sub:"收银点餐系统"};
 var setup=loginSetup;
 /* 没记住账号时，预填本机第一个门店的商户ID和账号，不用猜、不用记；
    商户ID以本机数据为准（种子店 100001 / 13800002222），密码仍不内置。 */
 var firstAcct=(S.storeAccounts||[]).filter(function(a){
  return a.merchantId&&a.account})[0];
 var fill=setup?null:(rememberedFill()
  ||(firstAcct?{merchantId:String(firstAcct.merchantId),
    account:firstAcct.account,pw:"",byKey:false}:null));
 var filled=!!(fill&&fill.pw);
 var fillAcct=fill?(S.storeAccounts||[]).filter(function(a){
  return String(a.merchantId)===String(fill.merchantId)
   &&a.account===fill.account})[0]:null;
 var needSetup=!setup&&!!fillAcct&&!fillAcct.passHash;
 var isSeedFill=!!fillAcct&&fillAcct.account==="13800002222";
 var hasRemembered=!!(rememberedLogin()&&rememberedLogin().merchantId);
 var rememberOn=setup?setup.remember===true:rememberPrefOn();
 return '<div class="login-wrap"><div class="login-card">'
  +'<div class="login-brand"><span class="sb-seal">'+esc(brandSealChar(sb.name))+'</span>'
  +'<span><b>'+esc(sb.name||"点食成金")+'</b><small>'+esc(sb.sub||"收银点餐系统")+'</small></span></div>'
  +'<h2>商户登录</h2><p class="login-sub">'
  +(setup?"确认密码"
    :filled?"账号密码已填好"
    :isSeedFill?"账号已填好"
    :needSetup?"设置密码（至少 6 位）"
    :"")+'</p>'
  +'<label class="f"><span>商户ID</span><input id="login-mid" inputmode="numeric" autocomplete="username"'
  +' placeholder="商户ID" aria-label="商户ID" value="'
  +esc(setup?setup.mid:fill?fill.merchantId:"")+'"></label>'
  +'<label class="f"><span>账号</span><input id="login-account" autocomplete="username"'
  +' placeholder="账号" aria-label="账号" value="'
  +esc(setup?setup.acc:fill?fill.account:"")+'"></label>'
  +'<label class="f"><span>'+(setup?"确认密码":"密码")+'</span>'
  +'<input id="login-pass" type="password" autocomplete="current-password"'
  +(fill&&fill.byKey?' data-remembered="1"':"")
  +' placeholder="'+(setup?"再输一次刚才设的密码"
    :needSetup?"自己设密码，至少 6 位":"登录密码")+'" aria-label="密码" value="'
  +esc(setup?"":fill?fill.pw:"")+'"></label>'
  +'<button type="button" class="btn login-ver-btn" data-act="ver-toggle" data-from="login" aria-haspopup="true" data-no-term="1">业态选择 · '+esc(S.store.modeChosen?(S.store.mode||"中餐"):"请选择业态")+' ▾</button>'
  +'<label class="login-remember"><input type="checkbox" id="login-remember"'
  +(rememberOn?" checked":"")+' aria-label="记住账号密码">'
  +'<span>记住账号密码</span></label>'
  +'<div class="login-err" role="alert">'+esc(loginErr)+'</div>'
  +'<button class="btn pri login-go" data-act="merchant-login">'
  +(setup?"确认密码并登录":"登录")+'</button>'
  +'<button class="btn danger login-go" data-act="app-quit" style="margin-top:10px">退出软件</button>'
  +loginUpgradeBtnHtml()
  +'<button type="button" class="login-hq" data-act="hq-contact">联系总部</button>'
  +'<div class="login-links"><label title="换电脑导入备份">导入备份<input type="file" id="backup-file-login" accept=".json" style="display:none"></label>'
  +(hasRemembered?'<button data-act="remember-clear" title="清除记住的账号密码">清除记住账号</button>':"")
  +'<button data-act="apply-open">申请开通</button>'
  +'<button data-mm-act="login-connect">副机连接</button>'
  +'<button data-act="service" title="忘记密码 / 联系服务商">忘记密码</button></div>'
  +'</div></div>'}
function loginFail(msg,focusId){loginErr=msg;render();
 setTimeout(function(){var el=document.getElementById(focusId||"login-pass");
  if(el)el.focus()},30)}
/* 商户ID/账号容错：中文输入法打出的全角数字、误加的空格都自动纠正 */
function normLoginId(v){return String(v||"")
 .replace(/[０-９]/g,function(c){
  return String.fromCharCode(c.charCodeAt(0)-0xFEE0)})
 .replace(/\s+/g,"")}
function merchantLogin(){
 var mid=normLoginId(($("#login-mid")||{}).value),
  acc=normLoginId(($("#login-account")||{}).value),
  pw=($("#login-pass")||{}).value||"",
  remember=!!($("#login-remember")&&$("#login-remember").checked);
 if(!mid){loginFail("请填商户ID","login-mid");return}
 if(!acc){loginFail("请填账号","login-account");return}
 if(!pw){loginFail("请填密码","login-pass");return}
 /* 商户ID 10001（演示版）和 100001（电脑版程序）是同一家店，两个都认 */
 if(mid==="10001")mid="100001";
 if(mid===TEST_MERCHANT_ID&&acc===TEST_ACCOUNT){
  var tLock="merchant:"+mid+":"+acc;
  if(typeof secLoginLocked==="function"&&secLoginLocked(tLock)){
   loginFail("密码错误次数过多，账号已锁定，请稍后再试","login-pass");return}
  /* 测试账号密码由云端验证，界面里不写死密码；验对也只进隔离测试店 */
  loginErr="正在验证测试账号…";render();
  cloudReq("/api/test-login",{method:"POST",auth:false,
   body:{merchant_id:mid,account:acc,password:pw,device_id:cloudDeviceId()}})
  .then(function(d){
   if(!d||d.test!==true)throw new Error("bad_credentials");
   if(typeof secLoginOk==="function")secLoginOk(tLock);
   if(remember)saveRememberedLogin({merchantId:TEST_MERCHANT_ID,account:TEST_ACCOUNT,
    passHash:"server-verified"},pw);else forgetRememberedLogin();
   flushSave();
   try{sessionStorage.setItem("dscj_test_mode","1");
    sessionStorage.setItem("dscj_merchant_session",JSON.stringify(
     {merchantId:TEST_MERCHANT_ID,account:TEST_ACCOUNT,at:Date.now()}))}catch(e){}
   location.reload()})
  .catch(function(e){
   if(typeof secLoginFail==="function")secLoginFail(tLock);
   loginFail(e&&e.message==="bad_credentials"?"密码不对，核对后再输"
    :"测试账号验证失败，请检查网络后再试","login-pass")});
  return}
 var x=S.storeAccounts.filter(function(a){
  return String(a.merchantId)===mid&&a.account===acc})[0];
 if(!x){loginErr="商户ID或账号不对，核对后再输";render();
  setTimeout(function(){var e1=$("#login-mid");if(e1)e1.focus()},30);return}
 var st=storeState(x); /* 到期/停用也能登录，只能到首页，什么也点不开 */
 var lockKey="merchant:"+mid+":"+acc;
 if(typeof secLoginLocked==="function"&&secLoginLocked(lockKey)){
  loginFail("密码错误次数过多，账号已锁定，请 "
   +Math.ceil((secLoginLocked(lockKey).lockUntil-Date.now())/60000)
   +" 分钟后再试","login-pass");return}
 if(!x.passHash){
  if(pw.length<6){loginFail("首次登录请自设密码，至少 6 位","login-pass");return}
  var h=merchantPassHash(mid,pw);
  if(!loginSetup||loginSetup.mid!==mid||loginSetup.acc!==acc){
   loginSetup={mid:mid,acc:acc,hash:h,remember:remember};
   loginErr="首次登录：再输一次密码确认";render();
   setTimeout(function(){var e2=$("#login-pass");if(e2)e2.focus()},30);return}
  if(!merchantPassVerify(mid,pw,loginSetup.hash)){loginSetup=null;
   loginFail("两次密码不一样，重新设一次","login-pass");return}
  x.passHash=h;x.passChanged=1;loginSetup=null;log("商户设密码",x.storeName+" 商户ID "+mid)}
 else if(!merchantPassVerify(mid,pw,x.passHash)){
  if(typeof secLoginFail==="function")secLoginFail(lockKey);
  loginFail("密码不对，核对后再输","login-pass");return}
 else if(pwNeedsUpgrade(x.passHash))x.passHash=merchantPassHash(mid,pw); /* 旧哈希登录自动升级 */
 if(typeof secLoginOk==="function")secLoginOk(lockKey);
 if(remember)saveRememberedLogin(x,pw);else forgetRememberedLogin();
 _rolePreview=null;try{secEnsure().role="集团总经理"}catch(e){}try{ipcSessionSync()}catch(e){}
 setMerchantSession(x);S.currentStoreId=x.id;loginErr="";
 log("商户登录",x.storeName+" 商户ID "+mid+" 账号 "+acc);
 opLog(loginPersonName()||acc,"商户","登录","—",0,"商户ID "+mid+" 账号 "+acc+" 门店 "+x.storeName+" 登录电脑收银台");
 view="home";flushSave();render();viewTop();
 ipcSessionLoginProof(mid,acc,pw); /* T641 主进程验真后管理员IPC才放行 */
 enterFullscreen(false);
 setTimeout(function(){try{
   if((x._defaultPass||x.passHash==="h:fc83f5dc")&&!x.passChanged){
     window._mustChangePass=1;toast("还在用默认密码，先改成自己的密码");
     var _b=document.createElement("button");
     _b.setAttribute("data-act","merchant-account");_b.style.display="none";
     document.body.appendChild(_b);_b.click();_b.remove();return}
   shiftReserveModalIfNeeded()}catch(e){}},600);
 toast(st!=="active"?lockedMsg():"登录成功 · "+x.storeName
  +(remember?(window.dscjRemember?" · 已记住，下次点登录就行":" · 已记住账号，密码下次手输"):""))}
document.addEventListener("keydown",function(e){
 if(e.key==="Enter"&&e.target&&/^login-(mid|account|pass)$/.test(e.target.id||"")){
  e.preventDefault();merchantLogin()}});
/* 付费解锁码不内置：旧数据仍是出厂解锁码的作废，付费后由服务商发解锁码 */
if(S.bossAI&&S.bossAI.unlockCode&&pwLegacyHash("pos-group",S.bossAI.unlockCode)==="h:f5dc2a48")S.bossAI.unlockCode="";
if(S.reservePay&&S.reservePay.code&&pwLegacyHash("pos-group",S.reservePay.code)==="h:ca957cad")S.reservePay.code="";
if(!S.wechat)S.wechat={miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]};
if(!S.wechat.pushLog)S.wechat.pushLog=[];
S.dishes.forEach(function(d){if(d.cost==null){d.cost=Math.round(d.price*0.35*10)/10;d.costEstimated=true}});
S.inventory.forEach(function(i){if(i.loss==null)i.loss=0});
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){ensureMarketingCfg();ensureStockCfg();});
if(!S.printQueue)S.printQueue=[];if(!S.printFaults)S.printFaults=[];
S.printQueue.forEach(function(j){if(j.status==="sending"||j.status==="queued"){j.status="failed";j.lastError=j.lastError||"上次发送中断，待补打";j.nextRetry=Date.now()+8000}});
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){ensurePrintRecords();});
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){fillReportsMembers();});
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){creditNormalizeBills();});
if(S.settings.voice.events.print===undefined)S.settings.voice.events.print=true;
S.printers.forEach(function(pr){pr.fault=pr.fault||"正常";
 pr.areas=Array.isArray(pr.areas)?pr.areas.filter(function(a){return S.areas.indexOf(a)>=0}):[]});
S.tables.forEach(function(t){if(t.link&&!S.tables.some(function(x){return x.id===t.link&&x.id!==t.id}))t.link=""});
if(!Array.isArray(S.settings.customMethods))S.settings.customMethods=[];
if(!Array.isArray(S.settings.customTastes))S.settings.customTastes=[];
if(!Array.isArray(S.waitCall))S.waitCall=[];
if(!S.seq.waitCall)S.seq.waitCall=1;
S.waitCall.forEach(function(q){if(!q.num)q.num=S.seq.waitCall++;
 else if(q.num>=S.seq.waitCall)S.seq.waitCall=q.num+1});
save();
var dishLimit=48,billLimit=50;
var grpTab="overview";
var view=location.hash==="#join"?"join":location.hash==="#apply"?"apply":"home",curTable=null,resDate=localToday(),resMonth=localToday().slice(0,7),areaF="全部",catF="全部",dishQ="",billF={date:today(),from:today(),to:today(),table:"",pay:"全部",shift:"全部班次"},fastCat="全部",fastQ="";
var preOrderCtx=null,rvDraftPre=[],rvDraftForm=null; /* 预订预点菜上下文 / 新增预订未保存的预点菜与表单 */
var applyType="group",applyDraft={},applyDoneId="";
/* ---------- 云端接入：申请开通 / 云端账号登录 / 操作日志 / 验桌码 ---------- */
var CLOUD_API="https://dianshichengjin-cloud.wjf981981.workers.dev";
/* 云中继+云同步走独立 Worker dianshichengjin-relay（与旧云端共用 D1，登录 token 通用）；
   申请开通/云端登录/云授权仍走 CLOUD_API。 */
var RELAY_API="https://dianshichengjin-relay.wjf981981.workers.dev";
var REMOTE_API="https://dianshichengjin-support.wjf981981.workers.dev";
var cloudAuditItems=null,cloudAuditMsg="",cloudApplyItems=null,cloudApplyMsg="",
 cloudStatusPhone="",cloudVerifyCode="",cloudVerifyMsg="",cloudVerifyOk=null,applySubmitting=false;
function cloudToken(){try{return localStorage.getItem("dscj_cloud_token")||""}catch(e){return ""}}
function cloudAccount(){try{return JSON.parse(localStorage.getItem("dscj_cloud_account")||"null")}catch(e){return null}}
function cloudDeviceId(){try{var d=localStorage.getItem("dscj_cloud_device_id");
 if(!d){d="pc-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10);
  localStorage.setItem("dscj_cloud_device_id",d)}return d}catch(e){return "pc"}}
function termCode(){var d=cloudDeviceId(),h=0;for(var i=0;i<d.length;i++)h=((h<<5)-h+d.charCodeAt(i))|0;
 return ("000"+Math.abs(h).toString(36).toUpperCase()).slice(-3)}
function newBillId(){var _ids={};
 (S.bills||[]).concat(S.billsArchive||[]).forEach(function(b){
  if(b&&b.id)_ids[b.id]=1});
 var _id;do{_id="B"+termCode()+"-"+(S.seq.bill++)}while(_ids[_id]);
 return _id}
function newBillSeqNo(){return "LS"+termCode()+String(S.seq.bill-1).padStart(6,"0")}
function cloudReq(path,opt){opt=opt||{};var h={"Content-Type":"application/json"};
 var tk=cloudToken();if(tk&&opt.auth!==false)h.Authorization="Bearer "+tk;
 return fetch((opt.remote?REMOTE_API:opt.relay?RELAY_API:CLOUD_API)+path,{method:opt.method||"GET",headers:h,
  body:opt.body?JSON.stringify(opt.body):undefined}).then(function(r){
  return r.text().then(function(t){var d={};try{d=t?JSON.parse(t):{}}catch(e){}
   if(!r.ok)throw new Error(d.error||("HTTP "+r.status));return d})})}
function cloudRoleName(r){return {platform_admin:"总账号",sub_admin:"子管理员",
 group:"集团账号",store:"门店账号",agent:"代理",employee:"员工"}[r]||r||""}
function cloudAudit(action,detail){if(testMode||!cloudToken())return;
 var a=cloudAccount();
 cloudReq("/api/audit",{method:"POST",body:{action:action,detail:detail||"",
  store_id:(a&&a.store_id)||undefined}}).catch(function(){})}
/* ---------- 云中继扫码点餐 + 云同步（离线优先，联网自动） ----------
   客人流量扫桌码→Worker 中继→本机轮询收单进桌台订单；菜品/桌台/账单/会员/库存/设置
   联网自动同步 D1，多终端拉取，冲突最新为准并留记录。未云端登录时全部静默不打扰本地营业。 */
var relayMsg="",syncMsg="",_relayBusy=false,_syncBusy=false;
function relayCodes(){if(!S.store.relayCodes)S.store.relayCodes={};return S.store.relayCodes}
function relayPublishMenu(silent){
 if(!cloudToken()){if(!silent)toast("先云端登录再发布菜单");return Promise.reject(new Error("no_cloud"))}
 if(typeof readMiniDecor==="function")try{readMiniDecor()}catch(e){}
 var _md=(typeof ensureMiniDecor==="function")?ensureMiniDecor():{};
 var _logo=_md.logo||S.store.logo||"";
 return cloudReq("/api/relay/menu",{relay:true,method:"POST",body:{store_name:S.store.name,format:S.store.mode||"中餐",logo:(_logo&&_logo.length<=140000)?_logo:"",colors:(typeof decorColors==="function")?decorColors(_md):{},components:(_md.components||[]).slice(),pages:(_md.pages||[]).slice(),bgImg:(_md.bgImg&&_md.bgImg.length<=140000)?_md.bgImg:"",style:_md.style||{},
  decor:{name:(typeof ensureMiniOrder==="function"?(ensureMiniOrder().name||""):""),theme:_md.theme||"",
   bannerTitle:_md.bannerTitle||"",bannerSub:_md.bannerSub||"",notice:_md.notice||"",
   carousel:(_md.carousel||[]).slice(),tags:_md.tags||"",
   showMember:_md.showMember!==false,showPromo:_md.showPromo!==false,
   hideEmptyCats:_md.hideEmptyCats!==false,hiddenCats:(_md.hiddenCats||[]).slice(),
   textStyle:_md.textStyle||{}},template:{id:_md.templateId||"",homeStyle:_md.homeStyle||"hero",orderStyle:_md.orderStyle||"bigimg",layout:_md.layout||"list"},
  merchant_id:(cloudAccount()&&cloudAccount().merchant_id)||"",
  dishes:S.dishes.map(function(d){return{id:d.id,name:d.name,cat:d.cat,price:d.price,member:d.member,desc:d.desc||d.intro||d.combo||"",unit:d.weighed?(d.unit||"斤"):"",img:(d.img&&d.img.length<=140000)?d.img:"",soldout:!!d.soldout,remainQty:d.remainQty==null?null:d.remainQty}}),
  tables:S.tables.map(function(t){return{id:t.id,name:t.name,area:t.area}})}})
 .then(function(d){try{_md.syncedAt=localToday()+" "+nowT();save()}catch(e){}
  relayMsg="菜单已发布到云中继（"+d.dishes+" 道菜 · 版本 "+d.menu_version+"）";
  if(!silent)toast(relayMsg);return d})}
var _miniAutoT=null,_miniAutoBusy=false;
function miniAutoPubStatus(t){var e=document.getElementById("miniAutoPub");
 if(e)e.textContent=t;window._miniAutoPubMsg=t}
function scheduleMiniAutoPublish(){
 if(typeof testMode!=="undefined"&&testMode)return;
 if(!cloudToken()){miniAutoPubStatus("未绑定云端，本地已保存，绑定后自动发布");return}
 miniAutoPubStatus("改动待自动发布…");
 clearTimeout(_miniAutoT);
 _miniAutoT=setTimeout(function(){
  if(_miniAutoBusy){scheduleMiniAutoPublish();return}
  _miniAutoBusy=true;miniAutoPubStatus("自动发布中…");
  try{readMiniDecor()}catch(e){}
  save();
  relayPublishMenu(true).then(function(d){
   _miniAutoBusy=false;
   miniAutoPubStatus("已自动发布，客人即时生效 · 版本 "+(d.menu_version||""))})
  .catch(function(e){_miniAutoBusy=false;
   miniAutoPubStatus("自动发布失败（"+(e.message||e)+"），联网后改一下重试")})},1500)}
function relayGenCodes(){
 if(!cloudToken()){toast("先云端登录再生成云中继桌码");return Promise.reject(new Error("no_cloud"))}
 return relayPublishMenu().then(function(){
  var codes=relayCodes(),chain=Promise.resolve();
  S.tables.forEach(function(t){chain=chain.then(function(){
   return cloudReq("/api/table-qr/sign",{relay:true,method:"POST",body:{table_id:t.id}})
    .then(function(d){codes[t.id]=d.code})})});
  return chain.then(function(){save();relayMsg="云中继桌码已生成（"+S.tables.length+" 桌），客人流量扫码可下单";
   toast(relayMsg)})})}
function relaySeen(){try{return JSON.parse(localStorage.getItem("dscj_relay_seen")||"{}")}catch(e){return{}}}
function relayPoll(){
 if(testMode||_relayBusy||!cloudToken()||!window.S)return;
 _relayBusy=true;
 var since=0;try{since=+localStorage.getItem("dscj_relay_cursor")||0}catch(e){}
 cloudReq("/api/relay/pull?since="+since,{relay:true}).then(function(d){
  var seen=relaySeen(),changed=false;
  (d.items||[]).forEach(function(o){
   if(seen[o.id]||o.status!=="pending")return;
   seen[o.id]=Date.now();changed=true;
   var t=S.tables.filter(function(x){return x.id===o.table_id||x.name===o.table_name})[0];
   if(t){if(t.status!=="busy"){t.status="busy";t.order=t.order||[];
     t.openedAt=t.openedAt||nowT();t.openedAtISO=t.openedAtISO||new Date().toISOString()}
    if(o.people)t.people=o.people;
    o.items.forEach(function(it){t.order.push({key:uid("i"),dishId:it.dish_id,name:it.name,
     price:it.price_cents/100,qty:it.qty,note:(it.note||"")+(o.note?" 客人备注:"+o.note:""),
     status:"sent",relayOrderId:o.id,source:"扫码点餐"})});
    toast("扫码新单："+o.table_name+" "+o.total.toFixed(2));
    try{announce("order","扫码新单 "+o.table_name)}catch(e){}
    if(typeof log==="function")log("扫码收单",o.table_name+" "+o.total.toFixed(2))}
   cloudReq("/api/relay/orders/"+o.id+"/status",{relay:true,method:"POST",body:{status:"accepted"}}).catch(function(){})});
  /* 72h长跑: seen只留最新1000(旧值1按最旧淘汰), 防localStorage配额撑爆;
     游标与seen分开写, seen写失败不连带丢游标(丢游标下轮重拉会重复下单) */
  var _rk=Object.keys(seen);
  if(_rk.length>1000){_rk.sort(function(a,b){return (+seen[a]||0)-(+seen[b]||0)});
   _rk.slice(0,_rk.length-1000).forEach(function(k){delete seen[k]})}
  try{localStorage.setItem("dscj_relay_cursor",String(d.cursor||since))}catch(e){}
  try{localStorage.setItem("dscj_relay_seen",JSON.stringify(seen))}catch(e){}
  if(changed){save();render();
   if(typeof co!=="undefined"&&co&&!co._done&&document.getElementById("co-payable")
    &&typeof coRecalc==="function")coRecalc()}
 }).catch(function(){}).then(function(){_relayBusy=false})}
/* 云同步字段: 业务数据全量。明确不上云: sec/storeAccounts/groups/comm(账号密码),
   payCfg/wechat/douyin/bossAI/reservePay/backupMail(密钥授权), theme/logs/归档/打印队列/
   终端设备/UI布局/fastCart/seq(本机状态, seq上云回退会重发单号)。超1.4MB字段分片上传不截断不整包跳过。 */
var SYNC_DOC_KEYS=["store","areas","types","tables","cats","dishes","bills","holds","queue",
 "members","memberLevels","memberPromos","memberLedger","memberRules","coupons","promos",
 "inventory","printers","settings","miniOrder","kds","reservations","creditPayments",
 "supply","stockLedger","purchaseOrders","transfers","countSheets","semiJobs","inboundDocs",
 "issueSheets","suppliers","recipes","warehouses","stockRules","stockDepts","stockCatTree",
 "stockOpening","stockPeriod","stockCloses","stockMonthCloses","transferShortages",
 "staffRoles","rechargePending","rechargePacks","dayCloses","monthCloses","handovers",
 "couponUseLog","couponVerifyLog","groupBuyLog","retailExchanges","custFiles",
 "memberCardSchemes","memberTags","pointsGifts","invoiceRecords","payRecords","waitCall",
 "reserveTasks","shiftReserves","resWaitlist","groupOps","gap","checkoutCfg","priceCfg",
 "ticketCfg","reserveCfg","modeCfg","fastCfg","milkCfg","coffeeCfg","bakeryCfg","retailCfg",
 "buffetCfg","miniDecor","sysBrand","customLabels","comboCats","salesTargets","financeExtra",
 "assetStock","barStorage","smsTemplates","smsRecharges","memberImportTpl","dishTrash"];
function syncStrip(v){
 if(Array.isArray(v))return v.map(syncStrip);
 if(v&&typeof v==="object"){var o={};Object.keys(v).forEach(function(k){
  if(/secret|password|passwd|token|api_?key|private|passHash|kdsPin|pinHash|unlockCode|managerCode|credential|^pass$/i.test(k))return;
  o[k]=syncStrip(v[k])});return o}
 if(typeof v==="string"&&v.length>200000)return "";
 return v}
function syncHash(s){var h=0;for(var i=0;i<s.length;i++){h=((h<<5)-h+s.charCodeAt(i))|0}return String(h)}
function syncMeta(){try{return JSON.parse(localStorage.getItem("dscj_sync_meta")||"{}")}catch(e){return{}}}
function syncSaveMeta(m){try{localStorage.setItem("dscj_sync_meta",JSON.stringify(m))}catch(e){}}
/* 营业额口径(老公定): 所有收入=菜品金额+全部费用(服务/餐具/打包/配送/税费/小费/其他),
   优惠抵扣前总额; 实收=优惠后真正收到。储值充值不计营业额,消费时随账单计。 */
function billFees(b){return (b.serviceFee||0)+(b.taxFee||0)+(b.tablewareFee||0)
 +(b.packFee||0)+(b.deliveryFee||0)+(b.tipFee||0)+(b.otherFee||0)}
function billGross(b){return b.subtotal!=null?b.subtotal+billFees(b):(b.paid||0)}
function syncReportToday(){
 var td=localToday(),tb=(S.bills||[]).filter(function(b){return b.date===td});
 return{date:td,orders:tb.length,
  gross:Math.round(tb.reduce(function(s,b){return s+billGross(b)},0)*100)/100,
  paid:Math.round(tb.reduce(function(s,b){return s+(+b.paid||0)},0)*100)/100,
  busy:S.tables.filter(function(t){return t.status==="busy"}).length,at:Date.now()}}

/* ---------- KDS后厨独立应用对接：收银推后厨单(kds)，KDS划单/催菜/退菜回写(kds_status) ---------- */
function buildKdsDoc(){
 var byId={};(S.dishes||[]).forEach(function(d){byId[d.id]=d});
 var tickets=(S.tables||[]).filter(function(t){return t.status==="busy"
   &&(t.order||[]).some(function(i){return i.status==="sent"&&!isTablewareItem(i)})})
  .map(function(t){return{id:"tbl-"+t.id,tableId:t.id,tableName:t.name,people:t.people||0,
   openedAt:t.openedAtISO||t.openedAt||"",source:"堂食",
   items:(t.order||[]).filter(function(i){return i.status==="sent"&&!isTablewareItem(i)}).map(function(i){
    var d=byId[i.dishId]||{};return{key:i.key||(t.id+"-"+i.dishId+"-"+i.name),dishId:i.dishId,
     name:i.name,qty:i.qty,note:[i.taste,i.spec,i.note].filter(Boolean).join(" "),
     cat:d.cat||i.cat||"",station:i.station||d.station||d.cat||"热菜",
     sentAt:i.sentAt||i.at||t.openedAtISO||"",done:!!i.kdsDone,cooking:!!i.kdsCooking,
     urged:!!i.urged,waitCall:!!i.waitCall,called:!!i.called,returned:!!i.kdsReturned}})}});
 return{tickets:tickets,at:Date.now()}}
function kdsApplyStatus(payload){
 if(!payload||!Array.isArray(payload.actions))return;
 var seen={};try{seen=JSON.parse(localStorage.getItem("dscj_kds_seen")||"{}")}catch(e){}
 var changed=false;
 payload.actions.forEach(function(a){
  if(!a.id||seen[a.id])return;seen[a.id]=1;
  var t=(S.tables||[]).filter(function(x){return x.id===a.tableId})[0];if(!t)return;
  if(a.action==="urge"){(t.order||[]).forEach(function(i){if(i.status==="sent")i.urged=true});
   changed=true;toast("后厨催菜："+t.name);try{announce("order","后厨催菜 "+t.name)}catch(e){}return}
  var it=(t.order||[]).filter(function(i){return i.key===a.itemKey})[0];if(!it)return;
  if(a.action==="done"){it.kdsDone=true;it.kdsCooking=false;changed=true;
   toast("后厨划单："+t.name+" "+it.name)}
  if(a.action==="cooking"){it.kdsCooking=true;changed=true}
  if(a.action==="undo"){it.kdsDone=false;it.kdsCooking=false;it.kdsReturned=false;changed=true}
  if(a.action==="return"){it.kdsReturned=true;changed=true;
   toast("后厨退菜："+t.name+" "+it.name+"，请前台处理")}
 });
 try{localStorage.setItem("dscj_kds_seen",JSON.stringify(seen))}catch(e){}
 if(changed){save();render()}}
function kdsEventSync(doc){
 /* 事件通道: 每桌一单 client_order_id=tbl-桌id, 菜 client_item_id=菜key;
    内容变化才推, event_id 带内容哈希重试幂等; 桌清掉推 order.checkout */
 var meta=syncMeta(),sent=meta._kdsEv||{},events=[],nowIds={};
 (doc.tickets||[]).forEach(function(tk){
  var oid=tk.id;nowIds[oid]=1;
  var ev={client_event_id:"",type:"order.submit",
   order:{client_order_id:oid,table_no:tk.tableName,tableId:tk.tableId,
    tableName:tk.tableName,people:tk.people,openedAt:tk.openedAt,source:tk.source,status:"open"},
   items:(tk.items||[]).map(function(i){return{client_item_id:i.key,station:i.station,
    name:i.name,qty:i.qty,note:i.note,cat:i.cat,dishId:i.dishId,urged:!!i.urged,
    status:i.returned?"returned":i.done?"done":i.cooking?"cooking":"pending"}})};
  var h=syncHash(JSON.stringify(ev));
  if(sent[oid]!==h){ev.client_event_id="kds-"+cloudDeviceId()+"-"+oid+"-"+h;
   events.push(ev);sent[oid]=h}});
 Object.keys(sent).forEach(function(oid){
  if(!nowIds[oid]){events.push({client_event_id:"kds-"+cloudDeviceId()+"-"+oid+"-checkout-"+sent[oid],
    type:"order.checkout",order:{client_order_id:oid,status:"checked_out"},items:[]});
   delete sent[oid]}});
 var chain=Promise.resolve();
 for(var ei=0;ei<events.length;ei+=50){(function(batch){
  chain=chain.then(function(){return cloudReq("/api/kds/push",
   {relay:true,method:"POST",body:{events:batch}})})})(events.slice(ei,ei+50))}
 chain=chain.then(function(){var m2=syncMeta();m2._kdsEv=sent;syncSaveMeta(m2)});
 return chain.then(function(){
  var since=0;try{since=+localStorage.getItem("dscj_kds_ev_cursor")||0}catch(e){}
  return cloudReq("/api/kds/pull?since="+since,{relay:true})})
 .then(function(d){
  var actions=[];
  (d.items||[]).forEach(function(e){
   var data=e.data||{};
   if(e.type==="item.status"){
    var tableId=String(e.client_order_id||"").replace(/^tbl-/,"");
    actions.push({id:e.client_event_id||("ev"+e.seq),tableId:tableId,
     itemKey:e.client_item_id,
     action:data.status==="done"||data.status==="served"?"done":
      data.status==="cooking"?"cooking":data.status==="returned"?"return":"undo"})}
   else if(e.type==="order.urge"){
    var o=data.order||{};
    actions.push({id:e.client_event_id||("ev"+e.seq),
     tableId:o.tableId||String(e.client_order_id||"").replace(/^tbl-/,""),action:"urge"})}});
  if(actions.length)kdsApplyStatus({actions:actions});
  try{localStorage.setItem("dscj_kds_ev_cursor",String(d.cursor||since))}catch(e){}})}
var _kdsBusy=false;
function kdsSync(){
 if(testMode||_kdsBusy||!cloudToken()||!window.S)return;
 _kdsBusy=true;
 var doc=buildKdsDoc();S.kds=doc;
 var meta=syncMeta(),payload=JSON.stringify(doc),h=syncHash(payload);
 var m=meta.kds||{version:0,hash:""};var docs=[];
 if(m.hash!==h){m={version:(m.version||0)+1,hash:h,updated_at:Math.floor(Date.now()/1000)};
  docs.push({key:"kds",version:m.version,updated_at:m.updated_at,payload:doc})}
 var since=0;try{since=+localStorage.getItem("dscj_sync_cursor")||0}catch(e){}
 var chain=docs.length?cloudReq("/api/sync/push",{relay:true,method:"POST",
   body:{device_id:cloudDeviceId(),docs:docs}}):Promise.resolve();
 chain.then(function(d){if(docs.length){var mm=syncMeta();
   mm.kds={version:docs[0].version,hash:h,updated_at:docs[0].updated_at};syncSaveMeta(mm)}
  return cloudReq("/api/sync/pull?since="+since,{relay:true})})
 .then(function(d){(d.docs||[]).forEach(function(doc2){
   if(doc2.key==="kds_status"&&doc2.device_id!==cloudDeviceId())kdsApplyStatus(doc2.payload)});
  try{localStorage.setItem("dscj_sync_cursor",String(d.cursor||since))}catch(e){}})
 .then(function(){return kdsEventSync(doc)})
 .catch(function(){}).then(function(){_kdsBusy=false})}
setInterval(function(){kdsSync()},6000);
/* ---------- KDS局域网自动发现（桌面主进程桥 window.dscjKdsLan，网页版无桥静默跳过） ----------
   员工号登录即进，无需收银主机确认：本机每3秒推订单快照；
   KDS划单/退菜/催菜经 pollEvents 回写，复用 kdsApplyStatus。
   setState/pollEvents 语义：主进程写入/读取收银同一 SQLite 库的 kds 表，KDS 与收银共用一库。 */
var _kdsLanPollBusy=false,_kdsLanSeq=0;
function kdsLanBridge(){try{var b=window.dscjKdsLan;
 return (b&&typeof b.setState==="function"&&typeof b.pollEvents==="function")?b:null}catch(e){return null}}
function kdsLanPush(){
 var b=kdsLanBridge();if(!b||!window.S)return;
 try{
  var doc=buildKdsDoc();
  var orders=(doc.tickets||[]).map(function(tk){
   var items=(tk.items||[]).map(function(i){return{
    client_item_id:i.key,station:i.station||"热菜",name:i.name,qty:i.qty,
    status:i.returned?"returned":i.done?"done":i.cooking?"cooking":"pending",
    data:{key:i.key,dishId:i.dishId,note:i.note||"",cat:i.cat||"",sentAt:i.sentAt||"",
     urged:!!i.urged,waitCall:!!i.waitCall,called:!!i.called,tableId:tk.tableId,table_no:tk.tableName}}});
   return{client_order_id:tk.id,table_no:tk.tableName,order_no:tk.id,status:"open",
    order:{client_order_id:tk.id,table_no:tk.tableName,tableId:tk.tableId,
     tableName:tk.tableName,openedAt:tk.openedAt||"",people:tk.people||0,
     source:tk.source||"堂食",
     urged:items.some(function(i){return i.data.urged})},
    items:items}});
  var employees=[];
  try{var _people=(typeof cxEnsure==="function"&&cxEnsure().people)||[];
   if(typeof empNoEnsure==="function")empNoEnsure(_people);
   employees=_people.map(function(p){
    if(p.kdsPin)kdsPinSetFor(p,p.kdsPin); /* 旧明文当场转验证器, 不再外送 */
    var _ver=_kdsPinVerifiers[String(p.empNo||"")]||_kdsPinVerifiers["id:"+p.id]||null;
    return{emp_no:p.empNo||"",name:p.name||"",title:p.title||"",dept:p.dept||"",
     disabled:p.disabled?1:0,
     kds_pin_set:p.kdsPinSet?1:0,
     kds_login_salt:_ver?_ver.salt:"",kds_login_key:_ver?_ver.key:""}})}catch(e){employees=[]}
  var _wemp=[];
  try{_wemp=_people.filter(function(p){return !p.disabled}).map(function(p){var _r=(typeof personRole==="function")?personRole(p):null;
   var _lim={};function _take(src){if(!src)return;
    ["discMin","discAmt","roundAmt"].forEach(function(k){
     var v=(typeof limNum==="function")?limNum(src[k]):null;if(v!=null)_lim[k]=v})}
   _take(_r&&_r.limits);_take(p);
   var _pp=(_r&&_r.perms)||{};
   return{emp_no:p.empNo||"",name:p.name||"",title:p.title||"",
    perms:{order:!!_pp.op_order,checkout:!!_pp.op_checkout,returnDish:!!_pp.op_returnDish,
     discount:!!_pp.op_discount,giftDish:!!_pp.op_giftDish,freeBill:!!_pp.op_freeBill},
    limits:_lim,areas:Array.isArray(p.waiterAreas)?p.waiterAreas:[],
    tables:Array.isArray(p.waiterTables)?p.waiterTables:[]}})}catch(e){_wemp=[]}
  var _ws={mode:(S.store&&S.store.mode)||"",
   noteGroups:(typeof noteGroups==="function")?noteGroups():[],
   employees:_wemp,
   tables:(S.tables||[]).map(function(t){var _amt=(t.order||[]).reduce(function(a,i){
     return a+((i.status==="returned"||i.gift)?0:(+i.price||0)*(+i.qty||0))},0);
   return{id:t.id,name:t.name,area:t.area||"",status:t.status||"free",people:t.people||0,
    seats:t.seats||0,waiter:t.waiter||"",openedAt:t.openedAt||"",openedAtISO:t.openedAtISO||"",
    waiterPaid:t.waiterPaid||null,amount:Math.round(_amt*100)/100,
    items:(t.order||[]).map(function(i){return{key:i.key,name:i.name,qty:i.qty,price:+i.price||0,
     note:i.note||"",status:i.gift?"gift":(i.status||"new"),waitCall:!!i.waitCall,called:!!i.called,
     urged:!!i.urged,kdsDone:!!i.kdsDone,kdsCooking:!!i.kdsCooking,
     returnReason:i.returnReason||"",fee:!!(i.tableware||i.buffet||i.buffetOver||i.tea||i.seasoning)}})}}),
   cats:(S.cats||[]).map(function(c){return typeof c==="string"?c:(c.name||"")}).filter(Boolean),
   dishes:(S.dishes||[]).map(function(d){return{id:d.id,name:d.name,cat:d.cat||"",price:+d.price||0,
    soldout:!!(d.soldout||d.soldOut),stock:(d.stock==null?null:+d.stock),
    specSmall:+d.specSmall||0,specMid:+d.specMid||0,specLarge:+d.specLarge||0,
    taste:d.taste||"",method:d.method||"",weighed:!!d.weighed,unit:d.unit||"",
    py:(typeof pyOf==="function"?pyOf(d.name):""),
    pyIni:(typeof pyInitials==="function"?pyInitials(d.name):"")}})};
  var r=b.setState({store_name:(S.store&&S.store.name)||"",
   pos_id:(typeof cloudDeviceId==="function"?cloudDeviceId():"pc"),orders:orders,
   employees:employees,waiter_snapshot:_ws});
  if(r&&typeof r.catch==="function")r.catch(function(){});
 }catch(e){}}
function kdsLanField(e,names){
 var srcs=[e,e&&e.data,e&&e.data&&e.data.order,e&&e.order,e&&e.data&&e.data.device,e&&e.device];
 for(var s=0;s<srcs.length;s++){var o=srcs[s];if(!o||typeof o!=="object")continue;
  for(var n=0;n<names.length;n++){var v=o[names[n]];
   if(v!==undefined&&v!==null&&v!=="")return v}}
 return ""}
function kdsLanTableId(e,itemKey){
 var tid=kdsLanField(e,["tableId","table_id"]);
 if(tid)return String(tid);
 var oid=String(kdsLanField(e,["client_order_id","clientOrderId","order_id","orderId"])||"");
 if(oid.indexOf("tbl-")===0)return oid.slice(4);
 var tno=String(kdsLanField(e,["table_no","tableNo","tableName","table_name"])||"");
 var tables=(window.S&&S.tables)||[],i;
 if(tno)for(i=0;i<tables.length;i++)if(tables[i].name===tno)return tables[i].id;
 if(itemKey)for(i=0;i<tables.length;i++)
  if((tables[i].order||[]).some(function(x){return x.key===itemKey}))return tables[i].id;
 return oid}
function kdsLanHandleEvent(e){
 if(!e||typeof e!=="object")return;
 var type=String(e.type||kdsLanField(e,["event","kind"])||"").toLowerCase()
  .replace(/[_.]/g,"-");
 if(type==="pair-request"||type==="pairrequest"||type==="device-pair")return;
 var evId=String(kdsLanField(e,["client_event_id","event_id","eventId","seq","id"])||"");
 if(!evId)evId="lan-"+Date.now()+"-"+(++_kdsLanSeq)+"-"+
  Math.random().toString(36).slice(2,8);
 if(type==="item-status"||type==="itemstatus"){
  var st=String(kdsLanField(e,["status","action","state"])||"").toLowerCase();
  var action=(st==="done"||st==="served")?"done":st==="cooking"?"cooking":
   (st==="returned"||st==="return")?"return":
   (st==="pending"||st==="undo")?"undo":"";
  if(!action)return;
  var itemKey=String(kdsLanField(e,["client_item_id","clientItemId","itemKey","item_key","key"])||"");
  kdsApplyStatus({actions:[{id:"kds-lan-"+evId,
   tableId:kdsLanTableId(e,itemKey),itemKey:itemKey,action:action}]});return}
 if(type.indexOf("waiter-")===0){
  var _opId=String(kdsLanField(e,["op_id"])||"");
  if(_opId){var _seen={};try{_seen=JSON.parse(localStorage.getItem("dscj_waiter_seen")||"{}")}catch(_e){}
   if(_seen[_opId])return;_seen[_opId]=Date.now();
   var _sk=Object.keys(_seen);if(_sk.length>500)_sk.slice(0,_sk.length-500).forEach(function(k){delete _seen[k]});
   try{localStorage.setItem("dscj_waiter_seen",JSON.stringify(_seen))}catch(_e){}}
  var _wt=(S.tables||[]).find(function(x){return x.id===kdsLanTableId(e,"")});
  if(!_wt)return;
  var _emp=String(kdsLanField(e,["emp_name"])||"服务员");
  var _done=function(msg){if(typeof save==="function")save();
   if(typeof render==="function")render();
   if(msg&&typeof toast==="function")toast(msg)};
  if(type==="waiter-order"){
   var _items=(e.items||(e.data&&e.data.items)||[]);
   var _ppl=parseInt(kdsLanField(e,["people"]),10)||0;
   if(_wt.status!=="busy"){_wt.status="busy";_wt.people=_ppl||_wt.people||1;
    _wt.waiter=_wt.waiter||_emp;_wt.openedAt=typeof nowT==="function"?nowT():"";
    _wt.openedAtISO=new Date().toISOString();delete _wt.waiterPaid}
   else if(_ppl&&!_wt.people)_wt.people=_ppl;
   var _onote=String(kdsLanField(e,["order_note"])||"");
   _wt.sendSeq=(_wt.sendSeq||0)+1;
   var _pushed=[];
   _items.forEach(function(it){
    if((_wt.order||[]).some(function(x){return it.key&&x.key===it.key}))return;
    var _d=(S.dishes||[]).find(function(x){return x.id===it.dishId})||{};
    _wt.order=_wt.order||[];
    _wt.order.push({key:it.key||("waiter-"+evId+"-"+Math.random().toString(36).slice(2,7)),
     dishId:it.dishId||"",name:it.name||_d.name||"",price:+it.price||+_d.price||0,qty:+it.qty||1,
     cat:it.cat||_d.cat||"",note:[it.note||"",_onote?("整单:"+_onote):""].filter(Boolean).join(" "),
     status:"sent",sentAt:typeof nowT==="function"?nowT():"",sendBatch:_wt.sendSeq,
     waitCall:!!it.waitCall,source:"服务员点餐"});
    _pushed.push(_wt.order[_wt.order.length-1])});
   if(typeof printKitchenTickets==="function"&&_pushed.length)
    try{printKitchenTickets(_wt,_pushed)}catch(_e){}
   if(typeof opLog==="function")opLog(_emp,"服务员","点菜",_wt.name,
    _items.reduce(function(a,i){return a+(+i.price||0)*(+i.qty||0)},0),
    "服务员送单 "+_items.map(function(i){return i.name+"x"+i.qty}).join("、"));
   _done(_wt.name+" 服务员送单 "+_items.length+" 道");return}
  if(type==="waiter-open"){
   var _op=parseInt(kdsLanField(e,["people"]),10)||1;
   if(_wt.status!=="busy"){_wt.status="busy";_wt.openedAt=typeof nowT==="function"?nowT():"";
    _wt.openedAtISO=new Date().toISOString();delete _wt.waiterPaid}
   _wt.people=_op;if(!_wt.waiter)_wt.waiter=_emp;
   if(typeof setTablePeople==="function")try{setTablePeople(_wt,_op)}catch(_e){}
   _done(_wt.name+" 已开台 "+_op+" 人（"+_emp+"）");return}
  var _ik=String(kdsLanField(e,["item_key"])||"");
  var _it=_ik?(_wt.order||[]).filter(function(x){return x.key===_ik})[0]:null;
  if(type==="waiter-delete-new"){
   if(_it&&_it.status==="new"){_wt.order=_wt.order.filter(function(x){return x!==_it});
    _done(_wt.name+" 已删未落单 "+_it.name)}return}
  if(type==="waiter-return"){
   if(!_it||_it.status==="returned")return;
   var _rq=parseInt(kdsLanField(e,["qty"]),10)||0;
   var _reason=String(kdsLanField(e,["reason"])||"");
   var _origQty=_it.qty||1;
   var _retQty=_rq>0?Math.min(_rq,_origQty):_origQty;
   var _printItem=_it;
   if(_retQty<_origQty){
    var _rc=Object.assign({},_it,{key:_it.key+"-ret-"+Date.now(),
     qty:_retQty,status:"returned",returnReason:_reason});
    /* 送单扣料快照按退菜比例拆两份独立数组, 防退1回全份料/共享引用 */
    if(Array.isArray(_it._stkMoves)){
     var _split=function(m,f){var c=JSON.parse(JSON.stringify(m));
      c.qty=Math.round((m.qty||0)*f*1000)/1000;
      c.restored=Math.round((m.restored||0)*f*1000)/1000;return c};
     _rc._stkMoves=_it._stkMoves.map(function(m){return _split(m,_retQty/_origQty)});
     _it._stkMoves=_it._stkMoves.map(function(m){return _split(m,(_origQty-_retQty)/_origQty)})}
    _rc.returnedQty=_retQty;
    _it.returnedQty=Math.round(((_it.returnedQty||0)+_retQty)*1000)/1000;
    _it.qty-=_retQty;_wt.order.push(_rc);_printItem=_rc}
   else{_it.status="returned";_it.returnReason=_reason;
    _it.returnedQty=Math.round(((_it.returnedQty||0)+_retQty)*1000)/1000}
   if(typeof opLog==="function")opLog(_emp,"服务员","退菜",_wt.name,
    _it.price*_retQty,"退"+_it.name+" x"+_retQty+(_reason?"（"+_reason+"）":""));
   var _rtc=(typeof ensureTicketCfg==="function")?ensureTicketCfg("return"):null;
   if(_rtc&&_rtc.enabled&&_rtc.autoPrint&&typeof enqueuePrint==="function"
    &&typeof kitchenTicketText==="function")
    printStationTickets(_wt,[_printItem],"return","退菜单",
     _reason?"退菜原因："+_reason:"");
   _done(_wt.name+" 退菜 "+_it.name+(_reason?"（"+_reason+"）":""));return}
  if(type==="waiter-urge"){
   (_wt.order||[]).forEach(function(x){
    if(x.status==="sent"&&(!_it||x===_it))x.urged=true});
   var _utc=(typeof ensureTicketCfg==="function")?ensureTicketCfg("urge"):null;
   if(_utc&&_utc.enabled&&_utc.autoPrint&&typeof enqueuePrint==="function"
    &&typeof kitchenTicketText==="function")
    printStationTickets(_wt,_it?[_it]:(_wt.order||[]).filter(function(x){return x.status==="sent"}),"urge","催菜单");
   _done(_wt.name+" 催菜"+(_it?" "+_it.name:"")+"（"+_emp+"）");return}
  if(type==="waiter-wait"||type==="waiter-call"){
   var _on=e.on!==false&&kdsLanField(e,["on"])!==false;
   (_wt.order||[]).forEach(function(x){
    if(x.status==="returned"||(_it&&x!==_it))return;
    if(type==="waiter-wait"){x.waitCall=_on;if(_on)x.called=false}
    else{x.called=true;x.waitCall=false}});
   _done(_wt.name+(type==="waiter-wait"?(_on?" 已等叫":" 已取消等叫"):" 已叫起")
    +(_it?" "+_it.name:""));return}
  if(type==="waiter-move"){
   var _dest=(S.tables||[]).find(function(x){
    return x.id===String(kdsLanField(e,["to_table_id"])||"")});
   if(!_dest||_dest.status!=="free"||_dest.link||_dest.locked
    ||_wt.status!=="busy"||_wt.link){if(typeof toast==="function")
     toast("换台失败：目标桌不是空闲桌（已结账待清台/已预订/已占用）");return}
   _dest.order=(_dest.order||[]).concat(_wt.order||[]);
   if(typeof repairOrderKeys==="function")repairOrderKeys(_dest.order);
   _dest.status="busy";_dest.people=_wt.people;_dest.waiter=_wt.waiter||_emp;
   _dest.openedAt=_wt.openedAt;_dest.openedAtISO=_wt.openedAtISO||"";
   _dest.deposit=(_dest.deposit||0)+(_wt.deposit||0);
   if(_wt.deposit>0)depositTransferLedger(_wt,_dest,_wt.deposit,"服务员换台押金转桌");
   if(!_dest.memberId&&_wt.memberId)_dest.memberId=_wt.memberId;
   _dest.memberOwners=(typeof mergeOwnersInto==="function")
    ?mergeOwnersInto(_dest,_wt):(_wt.memberOwners||[]);
   _wt.order=[];_wt.status="free";_wt.people=0;_wt.deposit=0;_wt.memberId="";_wt.memberOwners=[];
   _wt.waiter="";_wt.openedAt="";_wt.openedAtISO="";delete _wt.waiterPaid;
   if(typeof log==="function")log("转台",_wt.name+" → "+_dest.name+"（服务员"+_emp+"）");
   _done("已换台 "+_wt.name+" → "+_dest.name);return}
  if(type==="waiter-checkout-record"){
   _wt.waiterPaid={method:String(kdsLanField(e,["method"])||"cash"),
    amount:+kdsLanField(e,["amount"])||0,payable:+kdsLanField(e,["payable"])||0,
    discount_pct:+kdsLanField(e,["discount_pct"])||100,
    received:+kdsLanField(e,["received"])||0,emp:_emp,at:Date.now()};
   _done(_wt.name+" 服务员"+(_wt.waiterPaid.method==="scan"?"扫码":"现金")+"记账 "
    +_wt.waiterPaid.payable.toFixed(2)
    +(_wt.waiterPaid.discount_pct<100?"（"+(_wt.waiterPaid.discount_pct/10)+"折）":"")
    +"，请在收银确认结账");return}
  if(type==="waiter-paid"){
   if(typeof toast==="function")toast(_wt.name+" 已收款 "
    +(((+kdsLanField(e,["amount_fen"]))||0)/100).toFixed(2)+"，请在收银确认结账");
   return}
  return}
 if(type==="urge"||type==="order-urge"||type==="urge-order"){
  /* kdsApplyStatus 的 urge: 该桌已送厨菜品 urged=true + toast 催菜 + 保存刷新 */
  kdsApplyStatus({actions:[{id:"kds-lan-"+evId,
   tableId:kdsLanTableId(e,""),action:"urge"}]});return}}
/* KDS事件两阶段: pollEvents claim 后, 处理成功 ack、失败 release,
   按 event.id 幂等(已处理重投只 ack 不重处理)。
   桥方法名待与主进程组对齐: 优先 ackEvents/releaseEvents(批量),
   兼容 ackEvent/releaseEvent/ack/release; payload [{id,claim_id}] */
function kdsLanEventId(e){
 if(!e||typeof e!=="object")return "";
 var v=e.id!=null?e.id:(e.event_id!=null?e.event_id
  :(e.client_event_id!=null?e.client_event_id
  :(e.eventId!=null?e.eventId:e.seq)));
 return v==null?"":String(v)}
function kdsLanClaimId(e){
 if(!e||typeof e!=="object")return "";
 var v=e.claim_id!=null?e.claim_id:e.claimId;
 return v==null?"":String(v)}
function kdsLanAckRelease(b,kind,refs){
 if(!refs.length)return;
 var names=kind==="ack"
  ?["ackEvents","ackEvent","ack","ackClaim"]
  :["releaseEvents","releaseEvent","release","releaseClaim"];
 for(var i=0;i<names.length;i++){
  if(typeof b[names[i]]==="function"){
   try{var r=b[names[i]](refs);
    if(r&&typeof r.catch==="function")r.catch(function(){});
   }catch(e){}
   return}}}
function kdsLanPoll(){
 var b=kdsLanBridge();if(!b||_kdsLanPollBusy)return;
 _kdsLanPollBusy=true;
 try{
  Promise.resolve(b.pollEvents()).then(function(d){
   var list=Array.isArray(d)?d:(d&&Array.isArray(d.events))?d.events:
    (d&&Array.isArray(d.items))?d.items:[];
   var seen={};try{seen=JSON.parse(
    localStorage.getItem("dscj_kds_event_seen")||"{}")}catch(e){}
   var ackRefs=[],relRefs=[],seenChanged=false;
   list.forEach(function(e){
    var evId=kdsLanEventId(e);
    var ref={id:evId,claim_id:kdsLanClaimId(e)};
    if(evId&&seen[evId]){ackRefs.push(ref);return}
    try{kdsLanHandleEvent(e);
     if(evId){seen[evId]=Date.now();seenChanged=true}
     ackRefs.push(ref)}
    catch(err){relRefs.push(ref)}});
   if(seenChanged){
    var _ks=Object.keys(seen);
    if(_ks.length>1000)_ks.slice(0,_ks.length-1000)
     .forEach(function(k){delete seen[k]});
    try{localStorage.setItem("dscj_kds_event_seen",
     JSON.stringify(seen))}catch(e){}}
   kdsLanAckRelease(b,"ack",ackRefs);
   kdsLanAckRelease(b,"release",relRefs);
  }).catch(function(){}).then(function(){_kdsLanPollBusy=false});
 }catch(e){_kdsLanPollBusy=false}}
setInterval(function(){kdsLanPush()},3000);
setInterval(function(){kdsLanPoll()},500);
var SYNC_BIG_BUCKETS={members:64,bills:128,memberLedger:128,stockLedger:64};
function syncBucketOf(id,n){var h=0x811c9dc5,str=String(id||"");
 for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}
 h^=h>>>16;h=Math.imul(h,0x45d9f3b)>>>0;h^=h>>>16;return (h>>>0)%n}
/* 记录级合并(客户端): 桌台菜品/账单/挂单等按记录并集, 并发加菜不丢、结账不复活 */
function syncRecHash(o){var c={};Object.keys(o||{}).forEach(function(k){
  if(k==="_u"||k==="_dq")return;c[k]=o[k]});return syncHash(JSON.stringify(c))}
function syncStampRecords(meta){
 var nowMs=Date.now(),st=meta._rec||(meta._rec={tables:{},holds:{},queue:{},reservations:{}});
 (S.tables||[]).forEach(function(t){if(!t||t.id==null)return;
  var prev=st.tables[t.id]||{items:{}},curItems={};
  (t.order||[]).forEach(function(it){if(!it||it.key==null)return;
   var h=syncRecHash(it),pi=prev.items[it.key];
   if(!pi||pi.h!==h){it._dq=pi?(+it.qty||0)-(+pi.qty||0):0;it._u=nowMs}
   else it._dq=0;
   curItems[it.key]={h:h,qty:+it.qty||0}});
  if(!t._gone)t._gone={};
  Object.keys(prev.items).forEach(function(k){
   if(!curItems[k]&&!t._gone[k])t._gone[k]=nowMs});
  var th=syncRecHash(Object.assign({},t,{order:undefined}));
  if(prev.h!==th)t._u=nowMs;
  st.tables[t.id]={h:th,items:curItems}});
 [["holds",S.holds],["queue",S.queue],["reservations",S.reservations]].forEach(function(pair){
  var name=pair[0],arr=pair[1]||[],prev=st[name]||{},cur={};
  arr.forEach(function(r){if(!r||r.id==null)return;var h=syncRecHash(r);
   if(!prev[r.id]||prev[r.id].h!==h)r._u=nowMs;cur[r.id]={h:h}});
  Object.keys(prev).forEach(function(id){
   if(!cur[id]&&!prev[id].del)cur[id]={h:"",del:nowMs};
   else if(!cur[id])cur[id]=prev[id]});
  st[name]=cur});
 meta._rec=st}
function syncTombstones(name,meta){
 var st=(meta._rec||{})[name]||{},out=[];
 Object.keys(st).forEach(function(id){if(st[id].del)out.push({id:id,_del:1,_u:st[id].del})});
 return out}

/* 会员基准快照: 除余额四字段外带券已用集合与权益卡次数,
   云同步合并券/卡时才能三方判断, 不被整对象覆盖吞掉核销 */
function syncMemberBase(m){var b={balance:+m.balance||0,giftBalance:+m.giftBalance||0,
  points:+m.points||0,totalSpent:+m.totalSpent||0,usedCouponIds:[],cards:{}};
 (m.coupons||[]).forEach(function(c){if(c&&c.id!=null&&c.used)b.usedCouponIds.push(String(c.id))});
 (m.cards||[]).forEach(function(c){if(c&&c.id!=null)b.cards[String(c.id)]={
  usesLeft:(typeof c.usesLeft==="number"?c.usesLeft:null),
  cycleKey:c.cycleKey||"",
  dailyDate:(c.dailyUsed&&c.dailyUsed.date)||"",
  dailyN:(c.dailyUsed&&+c.dailyUsed.n)||0}});
 return b}
/* 同一张会员券出现在多张有效账单 = 重复核销: 最早一单正常,
   后面的账单标记异常(不删账单不改金额, 留给老板核对) */
function flagDupCouponBills(bills){
 if(!Array.isArray(bills))return 0;
 var byCoupon={},flagged=0;
 bills.forEach(function(b){if(!b||b.voided||b.refunded)return;
  var ids=(b.memberCouponIds&&b.memberCouponIds.length)?b.memberCouponIds
   :(b.memberCouponId?[{id:b.memberCouponId}]:[]);
  ids.forEach(function(x){var cid=(x&&x.id)||x;
   if(!cid||(x&&x.isCard)||String(cid).indexOf("card:")===0)return;
   (byCoupon[cid]=byCoupon[cid]||[]).push(b)})});
 Object.keys(byCoupon).forEach(function(cid){
  var list=byCoupon[cid].slice().sort(function(a,b){
   var ka=String(a.date||"")+" "+String(a.time||""),kb=String(b.date||"")+" "+String(b.time||"");
   return ka<kb?-1:ka>kb?1:(+a._u||0)-(+b._u||0)});
  var seen={};list=list.filter(function(b){
   if(seen[b.id])return false;seen[b.id]=1;return true});
  list.slice(1).forEach(function(b){
   if(!b.couponDup){b.couponDup=true;flagged++}
   /* T436 重复核销自动退单: 后单作废不计营业额, 优惠额记应追回, 留审计 */
   b.voided=true;b.voidReason="同一优惠券重复核销自动退单（券 "+cid+"）";
   b.couponRefundDue=Math.round((+(b.couponAmt||b.coupon||b.discountAmt)||0)*100)/100;
   b.couponAnomaly="同一优惠券重复核销已自动退单（券 "+cid+"，首单 "+list[0].id
    +"，应追回优惠 "+b.couponRefundDue+" 元）"})});
 return flagged}
function markCardOverUseBill(cardId){
 try{var list=(window.S&&S.bills||[]).filter(function(b){
   return b&&!b.voided&&!b.refunded&&(b.memberCouponIds||[]).some(function(x){
    return x&&(x.cardId===cardId||x.id==="card:"+cardId)})});
  list.sort(function(a,b){return String(a.date||"")+String(a.time||"")
   <String(b.date||"")+String(b.time||"")?-1:1});
  var last=list[list.length-1];
  if(last){last.cardOverUse=true;
   /* T437 超额补偿: 超额单记应补偿次数/金额, 异常单不计权益核销 */
   last.cardCompensationDue=1;
   last.couponAnomaly="权益卡次数超额核销（卡 "+cardId+"），已记应补偿1次，请向顾客补次数或退款"}}catch(e){}}
/* 云同步会员合并: 优惠券逐张三方合并(已用优先, 退款退券不被覆盖),
   权益卡 usesLeft/dailyUsed 按基准增量合并, 超扣钳0并标记异常 */
function mergeMemberCouponsCards(mergedM,ex,r,base){
 function clone(o){return JSON.parse(JSON.stringify(o))}
 var cMap={},cOrder=[];
 [ex.coupons||[],r.coupons||[]].forEach(function(arr,side){
  arr.forEach(function(c){if(!c)return;
   var k=c.id!=null?String(c.id):"__noid_"+side+"_"+cOrder.length;
   if(!cMap[k]){cMap[k]={};cOrder.push(k)}
   cMap[k][side===0?"local":"remote"]=c})});
 mergedM.coupons=cOrder.map(function(k){
  var pair=cMap[k],lc=pair.local,rc=pair.remote;
  if(!lc)return clone(rc);if(!rc)return clone(lc);
  var baseUsed=(base&&Array.isArray(base.usedCouponIds))
   ?base.usedCouponIds.indexOf(k)>=0:null,pick=null;
  if(baseUsed!==null){
   var lCh=!!lc.used!==baseUsed,rCh=!!rc.used!==baseUsed;
   if(lCh&&!rCh)pick=lc;else if(rCh&&!lCh)pick=rc;
   else if(!lCh&&!rCh)pick=rc}
  if(!pick){
   if(lc.used&&rc.used){
    pick=String(lc.usedAt||"")<=String(rc.usedAt||"")?lc:rc;
    var out=clone(pick);
    if(lc.usedBillId&&rc.usedBillId&&lc.usedBillId!==rc.usedBillId){
     out.dupUse=true;
     out.dupAnomaly="同一优惠券两台同时核销（"+lc.usedBillId+" / "+rc.usedBillId+"）"}
    return out}
   pick=lc.used?lc:rc}
  return clone(pick)});
 var kMap={},kOrder=[];
 [ex.cards||[],r.cards||[]].forEach(function(arr,side){
  arr.forEach(function(c){if(!c)return;
   var k=c.id!=null?String(c.id):"__noid_"+side+"_"+kOrder.length;
   if(!kMap[k]){kMap[k]={};kOrder.push(k)}
   kMap[k][side===0?"local":"remote"]=c})});
 mergedM.cards=kOrder.map(function(k){
  var pair=kMap[k],lc=pair.local,rc=pair.remote;
  if(!lc)return clone(rc);if(!rc)return clone(lc);
  var out=clone(rc),bc=(base&&base.cards)?base.cards[k]:null;
  if(typeof lc.usesLeft==="number"&&typeof rc.usesLeft==="number"){
   if(bc&&typeof bc.usesLeft==="number"
      &&lc.cycleKey!==rc.cycleKey&&bc.cycleKey){
    /* 一边已跨周期重置一边没重置: 以重置边为准, 不做增量叠加 */
    if(lc.cycleKey!==bc.cycleKey&&rc.cycleKey===bc.cycleKey){
     out.usesLeft=lc.usesLeft;out.cycleKey=lc.cycleKey}
    else if(rc.cycleKey!==bc.cycleKey&&lc.cycleKey===bc.cycleKey){
     out.usesLeft=rc.usesLeft;out.cycleKey=rc.cycleKey}
    else out.usesLeft=Math.min(lc.usesLeft,rc.usesLeft)}
   else if(bc&&typeof bc.usesLeft==="number"){
    if(lc.usesLeft===rc.usesLeft&&lc.usesLeft>bc.usesLeft)
     out.usesLeft=lc.usesLeft; /* 两边同值增加=同一次重置/续卡, 不叠加 */
    else{var mergedUses=rc.usesLeft+(lc.usesLeft-bc.usesLeft);
     if(mergedUses<0){out.usesLeft=0;out._overUsed=true;
      out._overAnomaly="权益卡次数超额核销（合并后应为 "+mergedUses+" 次，已钳制为0）";
      markCardOverUseBill(k)}
     else out.usesLeft=mergedUses}}
   else out.usesLeft=Math.min(lc.usesLeft,rc.usesLeft)}
  var ld=lc.dailyUsed,rd=rc.dailyUsed;
  if(ld&&rd){
   if(ld.date===rd.date){
    var bn=(bc&&bc.dailyDate===ld.date)?bc.dailyN:null;
    out.dailyUsed={date:ld.date,n:bn===null
     ?Math.max(+ld.n||0,+rd.n||0)
     :Math.max(0,(+rd.n||0)+((+ld.n||0)-bn))}}
   else out.dailyUsed=clone(String(ld.date||"")>String(rd.date||"")?ld:rd)}
  else if(ld&&!rd)out.dailyUsed=clone(ld);
  return out});
 return mergedM}

function syncMergeLocal(key,localArr,inArr){
 if(!Array.isArray(inArr))return localArr;
 var map={},order=[],noId=[];
 (localArr||[]).forEach(function(r){if(r&&r.id!=null){map[r.id]=r;order.push(r.id)}
  else if(r)noId.push(r)});
 inArr.forEach(function(r){if(!r)return;
  if(r.id==null){noId.push(r);return}
  var ex=map[r.id];
  if(!ex){if(!r._del){map[r.id]=r;order.push(r.id)}return}
  if(r._del){if((+r._u||0)>=(+ex._u||0)){delete map[r.id];
    order=order.filter(function(x){return x!==r.id})}return}
  /* members 两边改成一样也可能是两笔独立操作(各用1次卡/各扣余额),
     不能当已同步跳过, 必须走增量合并 */
  if(JSON.stringify(ex)===JSON.stringify(r)&&key!=="members")return;
  if(key==="tables"){
   var gone=Object.assign({},ex._gone||{});
   Object.keys(r._gone||{}).forEach(function(k){gone[k]=Math.max(gone[k]||0,r._gone[k])});
   var items={},iorder=[];
   (ex.order||[]).concat(r.order||[]).forEach(function(it){
    if(!it||it.key==null)return;
    if(!items[it.key]){items[it.key]=it;iorder.push(it.key)}
    else if((+it._u||0)>=(+items[it.key]._u||0)){
     var keepQty=items[it.key].qty;items[it.key]=it;
     if(typeof it._dq==="number"&&it._dq!==0&&(+it._u||0)>(+ex._u||0))
      items[it.key].qty=Math.max(0,(+keepQty||0)+it._dq)}});
   var merged=Object.assign({},ex,r);merged._gone=gone;
   merged.order=iorder.map(function(k){return items[k]})
    .filter(function(it){return !(gone[it.key]&&(+it._u||0)<=gone[it.key])});
   if(merged.order.some(function(i){return i.status!=="returned"}))merged.status="busy";
   else if(!merged.order.length&&(+r._u||0)>=(+ex._u||0)){merged.status=r.status;
    if(r.status!=="busy"){merged.openedAt=r.openedAt||"";merged.openedAtISO=r.openedAtISO||""}}
   merged.people=Math.max(+ex.people||0,+r.people||0);
   merged._u=Math.max(+ex._u||0,+r._u||0);
   map[r.id]=merged;return}
  if(key==="creditPayments"){
   /* 还款流水并集: 同 idemKey 是同一笔重试只留一条, 不同 idemKey 两笔都留,
      超还由 creditNormalizeBills 封顶 creditPaid 并标记 creditOverpaid */
   var _win=(+r._u||0)>=(+ex._u||0)?r:ex;map[r.id]=_win;return}
  if(key==="bills"){
   /* 已还金额只增不减: 旧版本账单不能把 creditPaid 覆盖回去 */
   var _bw=(+r._u||0)>=(+ex._u||0)?Object.assign({},r):Object.assign({},ex);
   var _cp=Math.max(+ex.creditPaid||0,+r.creditPaid||0);
   if(_cp>0){_bw.creditPaid=_cp;
    if((_bw.creditAmt||0)>0&&_cp>=_bw.creditAmt-0.001)_bw.creditSettled=true}
   if((r.refunded||r.voided)&&!(ex.refunded||ex.voided))_bw=Object.assign({},r,{creditPaid:_cp});
   if((ex.refunded||ex.voided)&&!(r.refunded||r.voided))_bw=Object.assign({},ex,{creditPaid:_cp});
   map[r.id]=_bw;return}
  if((r.refunded||r.voided)&&!(ex.refunded||ex.voided)){map[r.id]=r;return}
  if((ex.refunded||ex.voided)&&!(r.refunded||r.voided))return;
  if(key==="members"){
   var mergedM=Object.assign({},ex,r),base=null;
   try{base=(syncMeta()._mbase||{})[r.id]}catch(e){}
   if(!base&&(r._base||ex._base))base=r._base||ex._base;
   if(base){
    ["balance","giftBalance","points","totalSpent"].forEach(function(f){
     if(typeof base[f]==="number"&&typeof ex[f]==="number"&&typeof r[f]==="number"){
      var _raw=Math.round((r[f]+(ex[f]-base[f]))*100)/100;
      /* 两笔都扣: 增量叠加不丢一笔; 合并为负=透支, 钳0并标记待核,
         不能静默吞掉超扣部分(余额100两笔各扣80 -> 0 + 透支60标记) */
      if(_raw<0&&f!=="totalSpent"){mergedM._overdraft=mergedM._overdraft||{};
       mergedM._overdraft[f]=-_raw;
       mergedM._overdraftAnomaly="会员"+({balance:"余额",giftBalance:"赠送余额",
        points:"积分"}[f]||f)+"多机并发超扣 "+(-_raw)+"，已钳制为0，请核对账单"}
      mergedM[f]=Math.max(0,_raw)}})}
   else if((+ex._balAt||0)>(+r._balAt||0)){
    /* 无基线(新设备首拉/清缓存): 本机余额变动更新则保留本机,
       不让云端旧值覆盖本机刚充的储值; 云端更新时仍以云端为准 */
    ["balance","giftBalance","points","totalSpent"].forEach(function(f){
     if(typeof ex[f]==="number")mergedM[f]=ex[f]})}
    if((mergedM.giftBalance||0)>mergedM.balance)
     mergedM.giftBalance=mergedM.balance;
    mergeMemberCouponsCards(mergedM,ex,r,base);
    delete mergedM._base;
   mergedM._balAt=Math.max(+ex._balAt||0,+r._balAt||0);
   mergedM._u=Math.max(+ex._u||0,+r._u||0);map[r.id]=mergedM;return}
  if((+r._u||0)>=(+ex._u||0))map[r.id]=r});
 var out=order.map(function(id){return map[id]}).filter(Boolean);
 if(key==="creditPayments"){var _seenIk={};
  out=out.filter(function(r){if(!r.idemKey)return true;
   if(_seenIk[r.idemKey])return false;_seenIk[r.idemKey]=1;return true})}
 if(key==="bills"){var seenCk={};
  out.slice().sort(function(a,b){return (+a._u||0)-(+b._u||0)}).forEach(function(b){
   if(!b.checkoutKey||b.voided)return;
   if(b.split&&String(b.checkoutKey).indexOf("|split|")<0)return;
   if(seenCk[b.checkoutKey]){b.voided=true;b.dupCheckout=true}
    else seenCk[b.checkoutKey]=b.id});
   flagDupCouponBills(out)}
  var _seenJson={};out.forEach(function(r){_seenJson[JSON.stringify(r)]=1});
  noId.forEach(function(r){var j=JSON.stringify(r);
   if(!_seenJson[j]){_seenJson[j]=1;out.push(r)}});
  return out}
var _syncPendingMeta=null,_syncRetryN=0,_syncRetryTimer=null;
/* 超1.4MB分片: payload字符串切1MB片, key=原key~序号,
   payload={__dscjChunk,of,i,total,gen,data}; gen=整包哈希+长度防新旧代混拼。
   旧版客户端不认~key自动忽略, 新版拉取拼回原doc再走原合并。 */
var SYNC_CHUNK_MAX=1000000,_syncChunkCache={},_syncPendingMemberRows={};
function syncPushDoc(docs,meta,key,payload,nowS){
 var h=syncHash(payload),m=meta[key]||{version:0,hash:"",updated_at:0};
 if(m.hash===h)return false;
 m={version:(m.version||0)+1,hash:h,updated_at:nowS};meta[key]=m;
 if(payload.length<=1400000){
  docs.push({key:key,version:m.version,updated_at:nowS,
   payload:JSON.parse(payload)});return true}
 var total=Math.ceil(payload.length/SYNC_CHUNK_MAX),gen=h+"-"+payload.length;
 for(var i=0;i<total;i++){
  var data=payload.slice(i*SYNC_CHUNK_MAX,(i+1)*SYNC_CHUNK_MAX);
  var ck=key+"~"+i,ch=syncHash(data),cm=meta[ck]||{version:0,hash:"",updated_at:0};
  if(cm.hash!==ch||cm.gen!==gen){
   cm={version:(cm.version||0)+1,hash:ch,updated_at:nowS,gen:gen};meta[ck]=cm;
   docs.push({key:ck,version:cm.version,updated_at:nowS,
    payload:{__dscjChunk:1,of:key,i:i,total:total,gen:gen,data:data}})}}
 return true}
function syncReassembleChunks(docs){
 var plain=[],groups={};
 (docs||[]).forEach(function(doc){
  var p=doc&&doc.payload;
  if(p&&p.__dscjChunk&&p.of!=null)_syncChunkCache[doc.key]=doc;
  else plain.push(doc)});
 Object.keys(_syncChunkCache).forEach(function(ck){
  var doc=_syncChunkCache[ck],p=doc.payload;
  var gk=p.of+"|"+p.gen;
  if(!groups[gk])groups[gk]={of:p.of,total:p.total,parts:{},
   updated_at:0,version:0,device_id:doc.device_id};
  var g=groups[gk];g.parts[p.i]=p.data;
  if((doc.updated_at||0)>=g.updated_at){
   g.updated_at=doc.updated_at||0;g.device_id=doc.device_id}
  g.version=Math.max(g.version,doc.version||0)});
 var byOf={};
 Object.keys(groups).forEach(function(gk){
  var g=groups[gk];
  g.complete=Object.keys(g.parts).length>=g.total;
  if(!byOf[g.of])byOf[g.of]=[];
  byOf[g.of].push(g)});
 var incompleteNewer=false;
 Object.keys(byOf).forEach(function(of){
  var gs=byOf[of].sort(function(a,b){return b.updated_at-a.updated_at});
  var newest=gs[0];
  if(!newest.complete){incompleteNewer=true;return}
  if(plain.some(function(doc){return doc.key===of
   &&(doc.updated_at||0)>=newest.updated_at}))return;
  var str="";for(var i=0;i<newest.total;i++)str+=newest.parts[i]||"";
  try{plain.push({key:of,version:newest.version,
   updated_at:newest.updated_at,device_id:newest.device_id,
   payload:JSON.parse(str)})}catch(e){incompleteNewer=true}});
 plain.sort(function(a,b){return (a.updated_at||0)-(b.updated_at||0)});
 plain._chunkIncomplete=incompleteNewer;
 return plain}
function syncCollect(){
 try{S.kds=buildKdsDoc()}catch(e){}
 var meta=syncMeta(),docs=[],nowS=Math.floor(Date.now()/1000);
 try{syncStampRecords(meta)}catch(e){}
 var bigTruncated=!!(S._bigData&&S._bigData.truncated);
 SYNC_DOC_KEYS.forEach(function(k){if(S[k]===undefined)return;
  /* 大字段分桶增量同步: 只推变化桶, 整字段超限不再整包跳过;
     大数据截断缓存不推(云端/数据库全量为准, 防部分覆盖全量) */
  if(SYNC_BIG_BUCKETS[k]&&Array.isArray(S[k])){
   if(bigTruncated)return;
   var n=SYNC_BIG_BUCKETS[k],buckets=[];
   for(var b=0;b<n;b++)buckets.push([]);
   S[k].forEach(function(o){if(o&&o.id!=null){
     if(k==="members"&&meta._mbase&&meta._mbase[o.id]){
      o=Object.assign({},o,{_base:meta._mbase[o.id]})}
     buckets[syncBucketOf(o.id,n)].push(o)}});
   buckets.forEach(function(rows,b){
    var key=k+"#"+b,payload=JSON.stringify(syncStrip(rows));
    if(syncPushDoc(docs,meta,key,payload,nowS)&&k==="members")
     _syncPendingMemberRows[key]=JSON.parse(payload)});
   return}
  var srcVal=S[k];
  if((k==="holds"||k==="queue"||k==="reservations")&&Array.isArray(srcVal))
   srcVal=srcVal.concat(syncTombstones(k,meta));
  var payload=JSON.stringify(syncStrip(srcVal));
  syncPushDoc(docs,meta,k,payload,nowS)});
 var rep=syncReportToday(),rp=JSON.stringify(rep),rh=syncHash(rp),rm=meta.report_today||{version:0,hash:""};
 if(rm.hash!==rh){rm={version:(rm.version||0)+1,hash:rh,updated_at:nowS};meta.report_today=rm;
  docs.push({key:"report_today",version:rm.version,updated_at:nowS,payload:rep})}
 _syncPendingMeta=meta;return docs}
function syncPush(){
 if(testMode||_syncBusy||!cloudToken()||!window.S)return Promise.resolve();
 var docs=syncCollect();
 if(!docs.length){if(_syncPendingMeta){syncSaveMeta(_syncPendingMeta);_syncPendingMeta=null}
  return Promise.resolve()}
 _syncBusy=true;
 return cloudReq("/api/sync/push",{relay:true,method:"POST",body:{device_id:cloudDeviceId(),docs:docs}})
 .then(function(d){
  var meta=_syncPendingMeta||syncMeta();
  if(!meta._mbase)meta._mbase={};
  /* 会员基准只在该桶被云端接受后才推进到上传值: 冲突被拒时保留旧基准,
     随后拉取合并才能算出本机未上传增量(基准100本机110云端105→115);
     用上传快照不用当前值, 上传途中新增的变动也不被基准吞掉 */
  var _acc={};(d.accepted||[]).forEach(function(a){_acc[a.key]=1});
  Object.keys(_syncPendingMemberRows).forEach(function(bk){
   var parts=docs.filter(function(doc){
    return doc.key===bk||doc.key.indexOf(bk+"~")===0});
   if(!parts.length||!parts.every(function(doc){return _acc[doc.key]}))return;
   (_syncPendingMemberRows[bk]||[]).forEach(function(m){
    if(m&&m.id!=null)meta._mbase[m.id]=syncMemberBase(m)});
   delete _syncPendingMemberRows[bk]});
  (d.accepted||[]).forEach(function(a){if(meta[a.key]){
   meta[a.key].version=a.version;meta[a.key].updated_at=a.updated_at}});
  var busy=(d.rejected||[]).filter(function(x){return x.reason==="busy_retry"});
  if(!busy.length){syncSaveMeta(meta);_syncPendingMeta=null;_syncRetryN=0}
  syncMsg="云同步完成 "+new Date().toLocaleTimeString("zh-CN",{hour12:false})
   +"（上传 "+(d.accepted||[]).length+" 项"
   +((d.rejected||[]).length?"，冲突拒绝 "+d.rejected.length+" 项以云端最新为准":"")+"）";
  if((d.rejected||[]).length)syncPull(true);
  if(busy.length)throw new Error("busy_retry")})
 .catch(function(){
  /* push 失败不提交 meta, 同批数据保留, 退避重试(5/15/30/60秒), 联网恢复自动补推 */
  syncMsg="云同步失败，自动重试中（本地营业不受影响）";
  _syncRetryN=Math.min(_syncRetryN+1,6);
  if(_syncRetryTimer)clearTimeout(_syncRetryTimer);
  _syncRetryTimer=setTimeout(function(){syncNow()},
   [5000,15000,30000,60000,60000,60000][_syncRetryN-1]||60000)})
 .then(function(){_syncBusy=false})}
try{window.addEventListener("online",function(){syncNow()})}catch(e){}
function syncPull(force){
 if(testMode||!cloudToken()||!window.S)return Promise.resolve();
 var since=0;try{since=force?0:(+localStorage.getItem("dscj_sync_cursor")||0)}catch(e){}
 return cloudReq("/api/sync/pull?since="+since,{relay:true}).then(function(d){
  var meta=syncMeta(),changed=[];
  var _allDocs=syncReassembleChunks(d.docs||[]);
  if(_allDocs._chunkIncomplete&&!force)
   setTimeout(function(){syncPull(true)},300);
  _allDocs.forEach(function(doc){
   if(doc.key==="kds_status"){if(doc.device_id!==cloudDeviceId())kdsApplyStatus(doc.payload);return}
   if(doc.key==="report_today")return;
   var bm=/^(members|bills|memberLedger|stockLedger)#(\d+)$/.exec(doc.key||"");
   if(bm){
    if(S._bigData&&S._bigData.truncated&&bm[1]!=="stockLedger")return; /* 截断缓存不拉全量桶进内存 */
    var field=bm[1];if(!Array.isArray(S[field]))S[field]=[];
    var before=JSON.stringify(S[field]);
    S[field]=syncMergeLocal(field,S[field],doc.payload);
    if(field==="members"){if(!meta._mbase)meta._mbase={};
     /* 基准=云端已知值(拉到的原值), 不是合并后本机值: 合并值还没上传,
        若拿它当基准, 下次上传被拒再拉取时本机增量会被算成零而丢失;
        不在本桶的会员基准不动, 其未上传增量不被这次拉取吞掉 */
     (doc.payload||[]).forEach(function(m){if(m&&m.id!=null&&!m._del)meta._mbase[m.id]=
      syncMemberBase(m)})}
    var touched=JSON.stringify(S[field])!==before;
    meta[doc.key]={version:doc.version,updated_at:doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(doc.payload)))};
    if(touched&&changed.indexOf(field)<0)changed.push(field);
    return}
   if(SYNC_DOC_KEYS.indexOf(doc.key)<0)return;
   var m=meta[doc.key]||{version:0,updated_at:0};
   if(["tables","holds","queue","bills","members","memberLedger","coupons","reservations","creditPayments",
      "stockLedger","purchaseOrders","transfers","countSheets","semiJobs","inboundDocs","issueSheets",
      "suppliers","recipes","warehouses","dayCloses","handovers","couponVerifyLog","groupBuyLog",
      "retailExchanges","custFiles","pointsGifts","invoiceRecords","payRecords","waitCall",
      "reserveTasks","rechargePending","transferShortages","memberCardSchemes"].indexOf(doc.key)>=0
      &&Array.isArray(doc.payload)){
    var before2=JSON.stringify(S[doc.key]||[]);
    S[doc.key]=syncMergeLocal(doc.key,S[doc.key]||[],doc.payload);
    meta[doc.key]={version:doc.version,updated_at:doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(S[doc.key])))};
    if(JSON.stringify(S[doc.key])!==before2)changed.push(doc.key);
    return}
   if(doc.updated_at>=m.updated_at&&doc.device_id!==cloudDeviceId()){
    S[doc.key]=doc.payload;
    meta[doc.key]={version:doc.version,updated_at:doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(doc.payload)))};
    changed.push(doc.key)}});
  syncSaveMeta(meta);
  try{localStorage.setItem("dscj_sync_cursor",String(d.cursor||since))}catch(e){}
  if(changed.length){try{ledgerArchiveOverflow("memberLedger","memberLedgerArchive",30000)}catch(e){}
  save();render();toast("已同步云端最新数据："+changed.join("、"))}
 }).catch(function(){})}
function syncNow(){return syncPush().then(function(){return syncPull(false)})}
setInterval(function(){relayPoll()},8000);
/* 客人扫码办会员：云端申请自动拉回本机建会员（同手机号不重复），赠送按会员卡方案 */
var _joinBusy=false;
function memberJoinPoll(){
 if(testMode||_joinBusy||!cloudToken()||!window.S)return;
 _joinBusy=true;
 cloudReq("/api/member/applications",{relay:true}).then(function(d){
  var apps=d.applications||[];if(!apps.length)return;
  var ids=[],added=0;
  apps.forEach(function(ap){
   ids.push(ap.id);
   if((S.members||[]).some(function(m){return m.phone===ap.phone}))return;
   ensureMemberCfg();
   var sc0=typeof memSchemeOn==="function"?memSchemeOn():null;
   var nm={id:uid("m"),name:ap.name||("顾客"+String(ap.phone).slice(-4)),phone:ap.phone,
    level:sc0&&sc0.level?sc0.level:memberLevelsSorted()[0].name,
    balance:0,totalSpent:0,points:0,cardNo:newCardNo(),cardStatus:"正常",
    birthday:ap.birthday||"",
    gender:ap.gender==="先生"?"男":ap.gender==="女士"?"女":(ap.gender||""),
    note:ap.note||"",
    cardFee:(memberLevelsSorted().filter(function(l){
     return l.name===(sc0&&sc0.level?sc0.level:memberLevelsSorted()[0].name)})[0]||{}).cardFee||0,
    source:"扫码办会员",
    joinedAt:today(),storeId:S.currentStoreId||"",coupon:null,coupons:[],tags:[],cards:[],cardType:"个人卡"};
   S.members.unshift(nm);added++;
   if(nm.cardFee>0)try{memberLedger(nm,"开卡费",nm.cardFee,0,"扫码办会员")}catch(e){}
   try{memApplySchemeGift(nm,"扫码办会员")}catch(e){}
   try{mpApplyOpenGift(nm)}catch(e){}
   var og=S.promos&&S.promos.filter(function(x){return x.type==="开卡礼"&&promoActiveNow(x)})[0];
   if(og)try{mktIssueCoupon(og,nm,"开卡礼")}catch(e){}
   log("扫码办会员",nm.name+" "+nm.phone+" "+nm.cardNo);
   try{announce("reserve","新会员 "+nm.name+" 扫码办会员成功")}catch(e){}});
  if(added){save();render();toast("新会员 "+added+" 人已自动开通")}
  return cloudReq("/api/member/applications/ack",{relay:true,method:"POST",body:{ids:ids}});
 }).catch(function(){}).then(function(){_joinBusy=false})}
setInterval(function(){memberJoinPoll()},15000);
/* 客人小程序预订/排队：云端申请自动拉回本机 */
var _guestReqBusy=false;
function guestReqPoll(){
 if(testMode||_guestReqBusy||!cloudToken()||!window.S)return;
 _guestReqBusy=true;
 cloudReq("/api/guest/requests",{relay:true}).then(function(d){
  var reqs=d.requests||[];if(!reqs.length)return;
  var ids=[],added=0;
  if(!Array.isArray(S.reservations))S.reservations=[];
  if(!Array.isArray(S.waitCall))S.waitCall=[];
  if(!S.seq)S.seq={};if(!S.seq.waitCall)S.seq.waitCall=1;
  reqs.forEach(function(r){
   ids.push(r.id);
   if(r.type==="reserve"){
    if(S.reservations.some(function(x){return x.guestReqId===r.id}))return;
    var dt=String(r.at||"").split("T");
    S.reservations.unshift({id:uid("r"),guestReqId:r.id,
     name:r.name,phone:r.phone,date:dt[0]||localToday(),
     time:(dt[1]||"18:30").slice(0,5),people:r.people||2,
     table:"",banquet:"散客",source:"小程序预订",deposit:0,
     depositStatus:"未收",status:"待到店",note:r.note||"",flow:"待确认"});
    added++;log("小程序预订",r.name+" "+r.phone+" "+(r.people||2)+"人");
    try{announce("reserve","新预订 "+r.name)}catch(e){}
   }else if(r.type==="queue"){
    if(S.waitCall.some(function(x){return x.guestReqId===r.id}))return;
    var wt={id:uid("wc"),guestReqId:r.id,num:S.seq.waitCall++,
     name:r.name,phone:r.phone,people:r.people||2,time:"",
     note:r.note||"",status:"waiting",createdAt:nowT(),alerted:false};
    S.waitCall.push(wt);added++;
    log("小程序排队",wt.num+"号 "+r.name+" "+wt.people+"人");
    try{announce("reserve","新排队 "+wt.num+"号 "+r.name)}catch(e){}}});
  if(added){save();render();toast("小程序新申请 "+added+" 条已收到")}
  return cloudReq("/api/guest/requests/ack",{relay:true,method:"POST",body:{ids:ids}});
 }).catch(function(){}).then(function(){_guestReqBusy=false})}
setInterval(function(){guestReqPoll()},15000);
setTimeout(function(){guestReqPoll()},7000);
setTimeout(function(){memberJoinPoll()},6000);
setTimeout(function(){try{rechargeRecoverPending()}catch(e){}
 try{if(typeof memPointsExpireCheck==="function")memPointsExpireCheck(false)}catch(e){}},5000);
setInterval(function(){try{rechargeRecoverPending()}catch(e){}
 try{var _pd=localToday();
  if(window._pointsExpireDay!==_pd){window._pointsExpireDay=_pd;
   if(typeof memPointsExpireCheck==="function")memPointsExpireCheck(false)}}catch(e){}},60000);

setInterval(function(){syncNow()},30000);
setTimeout(function(){relayPoll();syncNow()},4000);
function cloudLoginHtml(){
 var a=cloudAccount();
 if(a&&cloudToken()){
  return '<div class="card" style="max-width:640px"><h3>云端账号</h3>'
   +'<p class="muted"><b>'+esc(a.display_name||a.phone||"")+'</b> · '+esc(maskPhone(a.phone||""))
   +' · '+esc(cloudRoleName(a.role))
   +(a.store_id?' · 门店 '+esc(a.store_id):"")
   +(a.group_id?' · 集团 '+esc(a.group_id):"")+'</p>'
   +'<div class="row"><button class="btn danger" data-act="cloud-logout">退出云端账号</button></div></div>'}
 return '<div class="card" style="max-width:640px"><h3>云端账号登录</h3>'
  +'<div class="cols"><label class="f"><span>手机号</span>'
  +'<input id="cloud-login-phone" type="tel" placeholder="手机号" aria-label="云端账号手机号"></label>'
  +'<label class="f"><span>密码</span>'
  +'<input id="cloud-login-pass" type="password" placeholder="密码" aria-label="云端账号密码"></label></div>'
  +'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap"><button class="btn pri big" data-act="cloud-login">云端登录</button>'
  +'<span class="cloud-login-msg" role="status" style="font-weight:800;font-size:15px"></span></div></div>'}
var termF="all",termQ="",opPerson="全部",opType="全部";
var tqArea="全部",tqPicked=null,tqGenerated=false,tqPrintMode=false;
var mergeMode="",mergeSel=[],pendingLink=null,pickMode="",selTableId="",expandedTableId="",lastTableClick={id:"",at:0};
/* 桌台展开查看：鼠标拿走就恢复原样（选中保留，再点一次仍进入） */
document.addEventListener("mouseout",function(e){
 var card=e.target&&e.target.closest?e.target.closest('.table-card.expanded[data-act="table"]'):null;
 if(!card)return;
 if(e.relatedTarget&&card.contains(e.relatedTarget))return;
 card.classList.remove("expanded");card.classList.remove("expand-left");
 if(expandedTableId===card.getAttribute("data-id"))expandedTableId=""});
var memQ={open:"",table:"",waiter:"",co:""},pendingMemberId="",waiterMemberId="";
var ICONS={
 home:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 9.8V20h11V9.8"/><path d="M10 20v-5h4v5"/>',
 biz:'<path d="M4.5 17.5h15"/><path d="M5.5 17.5a6.5 6.5 0 0 1 13 0"/><path d="M12 11V9"/><circle cx="12" cy="7.2" r="1.3"/><path d="M3 20.5h18"/>',
 fast:'<path d="M13 3 5.2 13H10l-1 8 7.8-10H12l1-8z"/>',
 bills:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8.5h5M9.5 12.5h5"/>',
 holds:'<path d="M7 4h10v16l-5-3.6L7 20z"/>',
 call:'<path d="M4 10.2v3.6h2.8L14 19V5l-7.2 5.2H4z"/><path d="M17.2 9.2a4.2 4.2 0 0 1 0 5.6"/>',
 data:'<path d="M6 20v-6M12 20V5M18 20v-9"/><path d="M3.5 20.5h17"/>',
 finance:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11M9 9.2c.6-1 1.7-1.5 3-1.5 1.7 0 3 .9 3 2.2 0 3-6 1.6-6 4.3 0 1.3 1.3 2.2 3 2.2 1.3 0 2.4-.5 3-1.5"/>',
 reports:'<path d="M5 3.5h11L19.5 7v13.5h-14.5z"/><path d="M15.5 3.5V7.5h4"/><path d="M8.5 17v-4M12 17V9.5M15.5 17v-6"/>',
 marketing:'<path d="M4 4.5h6.8L20 13.7a2 2 0 0 1 0 2.8l-3.5 3.5a2 2 0 0 1-2.8 0L4.5 11V4.5z"/><circle cx="8.3" cy="8.3" r="1.5"/>',
 members:'<circle cx="9.5" cy="8.2" r="3.4"/><path d="M4 20c.6-3.1 2.7-4.8 5.5-4.8s4.9 1.7 5.5 4.8"/><path d="M15.8 5.4a3.4 3.4 0 0 1 0 5.9M17.3 15.5c1.6.7 2.6 2.2 2.9 4.5"/>',
 stock:'<path d="M4 8.2 12 4l8 4.2v7.6L12 20l-8-4.2z"/><path d="M4 8.2 12 12.4l8-4.2M12 12.4V20"/>',
 printers:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7.5" rx="2"/><path d="M7 13h10v7H7z"/>',
 scale:'<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M7.5 9h9"/><path d="M8 15.5h.01M12 15.5h.01M16 15.5h.01" stroke-width="2.6"/>',
 devices:'<path d="M9 3.5v5M15 3.5v5"/><path d="M6.5 8.5h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 17.5v3"/>',
 drawer:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/><path d="M9.5 14h5"/>',
 display:'<rect x="3.5" y="5" width="17" height="11" rx="2"/><path d="M7 9h6M7 12.5h10"/><path d="M9 20h6M12 16v4"/>',
 bigscreen:'<rect x="2.5" y="4.5" width="19" height="12" rx="2"/><path d="M6 8.5h7M6 12h12"/><path d="M9 20.5h6M12 16.5v4"/>',
 caller:'<path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
 cardreader:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17"/><path d="M6.5 14.5h4"/>',
 facepay:'<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="9.5" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="10" r=".9" fill="currentColor" stroke="none"/><path d="M9 14.5c.8.9 1.8 1.3 3 1.3s2.2-.4 3-1.3"/>',
 alitouch:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M10.5 17.8h3"/><path d="M9.8 10.2a3.2 3.2 0 0 1 4.4 0M8.2 7.8a5.6 5.6 0 0 1 7.6 0"/>',
 aiscale:'<rect x="4" y="6" width="16" height="13" rx="2.5"/><path d="M7.5 10h6"/><path d="M8 15.5h.01M12 15.5h.01" stroke-width="2.6"/><path d="M17.8 3.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 kds:'<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M6.5 8.5h7M6.5 12h4.5"/><path d="m15.5 12.8 1.8 1.8 3.2-3.6"/><path d="M9 20.5h6M12 17v3.5"/>',
 kiosk:'<rect x="6" y="3.5" width="12" height="13" rx="2"/><path d="M9 7.5h6M9 11h6"/><path d="M12 16.5V20M8.5 20.5h7"/>',
 queue:'<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M13.5 6v2M13.5 11v2M13.5 16v2"/>',
 dianbao:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 6h3M9.8 11h4.4M9.8 14.5h4.4"/><path d="M3.5 8.5a6 6 0 0 1 2-3.2M20.5 8.5a6 6 0 0 0-2-3.2"/>',
 callerid:'<path d="M5.5 4h4l1.5 4.5L8.8 10a12 12 0 0 0 5.2 5.2l1.5-2.2L20 14.5v4a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 6.2 2 2 0 0 1 5.5 4z"/>',
 robot:'<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 8V4.5"/><circle cx="12" cy="4" r="1.2"/><circle cx="9.3" cy="12.5" r="1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.5" r="1" fill="currentColor" stroke="none"/><path d="M9.5 15.8h5M3.5 12.5v3M20.5 12.5v3"/>',
 lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15" r="1.4"/><path d="M12 16.4v1.6"/>',
 sensor:'<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><circle cx="12" cy="17.5" r="1.6"/><path d="M12 15.9V8"/>',
 monitor:'<rect x="3" y="7" width="13" height="10" rx="2.5"/><path d="m16 10.5 5-2.8v8.6l-5-2.8"/><circle cx="9.5" cy="12" r="2.4"/>',
 camera:'<rect x="3" y="7" width="13" height="10" rx="2.5"/><path d="m16 10.5 5-2.8v8.6l-5-2.8"/><circle cx="9.5" cy="12" r="2.4"/>',
 paybox:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M10.5 7h3"/><circle cx="12" cy="12.5" r="2.6"/><path d="M10.8 17.5h2.4"/>',
 miniapp:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 5.5h3M9.8 10h4.4M9.8 13.5h2.8"/><circle cx="12" cy="18.2" r=".9" fill="currentColor" stroke="none"/>',
 store:'<path d="M4.5 9.5 5.8 5h12.4l1.3 4.5"/><path d="M4.5 9.5a2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 4.6 0 2.6 2.6 0 0 0 5.2 0"/><path d="M6.2 12.4V20h11.6v-7.6"/><path d="M10 20v-4.6h4V20"/>',
 system:'<path d="M4.5 7.5H14M18.5 7.5h1M4.5 12h3M11.5 12h8M4.5 16.5h10.5M19.5 16.5h0"/><circle cx="16.2" cy="7.5" r="2"/><circle cx="9.3" cy="12" r="2"/><circle cx="17.2" cy="16.5" r="2"/>',
 reserve:'<rect x="4" y="6" width="16" height="14" rx="2.5"/><path d="M4 10.5h16M8.2 4v4M15.8 4v4"/>',
 boss:'<path d="M11.5 4.5 13.2 9.8 18.5 11.5 13.2 13.2 11.5 18.5 9.8 13.2 4.5 11.5 9.8 9.8z"/><path d="M18.8 16.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
 smart:'<path d="M11.5 4.5 13.2 9.8 18.5 11.5 13.2 13.2 11.5 18.5 9.8 13.2 4.5 11.5 9.8 9.8z"/><path d="M18.8 16.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
 waiter:'<path d="M3.5 10.5a13 13 0 0 1 17 0M6.2 14a8.6 8.6 0 0 1 11.6 0M9 17.4a4.4 4.4 0 0 1 6 0"/><circle cx="12" cy="20" r="1.15" fill="currentColor" stroke="none"/>',
 group:'<path d="M4 21V8l5-3v16"/><path d="M9 21V11l6-3v13"/><path d="M15 21V13l5-2v10"/><path d="M2.5 21h19"/><path d="M6.5 9h.01M6.5 13h.01M12 12h.01M12 16h.01M17.5 15h.01" stroke-width="2.4"/>',
 apply:'<rect x="6" y="4" width="12" height="17" rx="2.5"/><path d="M9.5 4.5a2.5 2.5 0 0 1 5 0"/><path d="M9.5 10.5h5M9.5 14h3.2"/><path d="m14.6 17.6 1.6 1.6 2.8-3"/>',
 tools:'<path d="M14.7 6.3a4.2 4.2 0 0 0-5.6 5L4 16.4V20h3.6l5.1-5.1a4.2 4.2 0 0 0 5-5.6l-2.9 2.9-2.4-.7-.7-2.4 3-2.8z"/>',
 receipt:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3"/>',
 calc:'<rect x="6" y="3.5" width="12" height="17" rx="2.5"/><path d="M9 7.5h6"/><path d="M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01" stroke-width="2.6"/>',
 shot:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.6"/>',
 remote:'<rect x="3.5" y="5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 17v3.5"/><path d="M8.5 11.2a5 5 0 0 1 7 0M10.4 13.6a2.4 2.4 0 0 1 3.2 0"/><circle cx="12" cy="15.4" r=".9" fill="currentColor" stroke="none"/>',
 ime:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M6.5 13.5h.01M17 13.5h.01" stroke-width="2.4"/><path d="M9.5 13.8h5"/>',
 zip:'<path d="M12 3.5v13M7.5 12 12 16.5 16.5 12"/><path d="M4.5 20.5h15"/>',
 ip:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7.5" rx="2"/><path d="M7 13h10v7H7z"/><circle cx="17.2" cy="11.7" r=".9" fill="currentColor" stroke="none"/>',
 chrome:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/><path d="M12 8.4h7.6M8.9 14.2 5.2 19M15.1 14.2 11.4 20.3"/>',
 music:'<path d="M9.5 18.5V6l10-2v12.5"/><circle cx="6.8" cy="18.5" r="2.7"/><circle cx="16.8" cy="16.5" r="2.7"/>',
 wechat:'<path d="M8.8 5.5C5.6 5.5 3 7.8 3 10.7c0 1.6.9 3.1 2.3 4L4.6 17l2.6-1.3c.5.2 1 .2 1.6.2"/><path d="M21 14.6c0-2.7-2.5-4.9-5.5-4.9S10 11.9 10 14.6s2.5 4.9 5.5 4.9c.5 0 1-.1 1.5-.2l2.4 1.2-.7-2.1c1.4-.8 2.3-2.2 2.3-3.8z"/><path d="M13.4 13.4h.01M17.6 13.4h.01" stroke-width="2.5"/>',
 driver:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>',
 net:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>',
 qrgen:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M13.5 13.5h3v3h-3zM20 16.5v3.5h-3.5M13.5 20h.01" stroke-width="2"/>',
 barcode:'<path d="M5 5v14M8.2 5v14M11 5v14M13 5v14M16.4 5v14M19 5v14" stroke-width="1.9"/>',
 note:'<path d="M6 3.5h9L19.5 8v12.5h-13.5z"/><path d="M14.5 3.5V8.5h5M9 12.5h6M9 16h4.5"/>',
 links:'<path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 1 0-6.4-6.4l-1.5 1.5"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 1 0 6.4 6.4l1.5-1.5"/>',
 sysinfo:'<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/><path d="M12 8v4.2M12 14.8h.01" stroke-width="2.2"/>',
 cache:'<path d="M4.5 6.5h15M9.5 6V4h5v2M6.5 6.5l1 13h9l1-13"/><path d="M10 10.5v5.5M14 10.5v5.5"/>',
 logexp:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8h5M9.5 11.5h5"/><path d="M12 17.5v-4M10.2 15.3 12 13.5l1.8 1.8"/>',
 weather:'<circle cx="8" cy="8" r="3.2"/><path d="M8 2.5v1.6M2.5 8h1.6M4.1 4.1l1.2 1.2M11.9 4.1l-1.2 1.2"/><path d="M10.5 20.5h7.2a3.6 3.6 0 0 0 .6-7.1 5 5 0 0 0-9.6 1.2 3.3 3.3 0 0 0 1.8 5.9z"/>',
 bakery:'<path d="M4 21h16M5 21v-6.5A2.5 2.5 0 0 1 7.5 12h9A2.5 2.5 0 0 1 19 14.5V21"/><path d="M5 16.5c1.8 1.6 3.4 1.6 5 0s3.2-1.6 5 0 2.6 1.4 4 .4"/><path d="M12 12V8.5"/><circle cx="12" cy="6" r="1.6"/>',
 security:'<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4.5"/>',
 chat:'<path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.6"/>',
 supply:'<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
 delivery:'<path d="M3 17h4l2-6h6l3 4h3"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M9 6h5l2 5"/>',
 service:'<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="2"/><rect x="17" y="13" width="4" height="6" rx="2"/><path d="M19 19a3 3 0 0 1-3 3h-3"/>',
 people:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2a5 5 0 0 1 5 4.8"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[k]||ICONS.home)+'</svg>'}
var NAV=[["home","首页","🏠",""],["boss","老板AI管家","✨",""],["biz","营业","🍽️","F2"],["fast","快餐","🍔",""],["bills","账单查询","🧾",""],
 ["holds","挂单","📌",""],["call","等位","📣","F5"],["delivery","外卖","🛵",""],["reports","报表","📊",""],["finance","财务","💰",""],
 ["marketing","营销活动","🎁",""],["members","会员","👥","F7"],["stock","库存","📦",""],
 ["printers","打印","🖨️",""],["devices","设备","🔌",""],["monitor","网络监控","📹",""],["group","集团管理","🏢",""],["chat","通讯中心","💬",""],["security","安全防护","🛡️",""],["apply","申请开通","📝",""],["store","店面设置","🏪",""],["miniapp","小程序","📱",""],["system","系统设置","⚙️",""],["reserve","预订","📅","F6"],["bakery","烘焙","🎂",""],["smart","智能中心","🤖",""],["service","客服","🎧",""],["tools","工具","🧰","F9"]];
/* ---------- 业态术语：按版本自动改叫法，切回餐饮版自动恢复 ----------
   零售=商品/临时商品/赠送/退货；奶茶=饮品；酒吧=酒水；烧烤做法=烤法；
   中餐/快餐/火锅/正餐+快餐用菜品原叫法。版本选择区 data-no-term 豁免，
   选项名（快餐等）保持原样才能切换。 */
function bizModeName(){try{return (S&&S.store&&S.store.mode)||""}catch(e){return ""}}
function isRetailMode(){return bizModeName()==="零售"}
function retailHide(){return isRetailMode()?' style="display:none"':""}
function fastLabel(){var m=bizModeName();
 return (m==="零售"||m==="奶茶"||m==="咖啡")?m:(m==="烘焙"?"烘焙收银":"快餐")}
var MODE_TERMS={
 "快餐":[["退菜","退单"],["上菜","出餐"]],
 "零售":[["临时菜","临时商品"],["预点菜","预订商品"],["菜品","商品"],["菜名","商品名"],
  ["特价菜","特价商品"],["点菜","选购"],["加菜","加购"],["赠菜","赠送"],["退菜","退货"],
  ["搜菜","搜商品"],["上菜","出货"],["道菜","件商品"],["里的菜就是","里的商品就是"],
  ["你的菜和","你的商品和"],["没有的菜","没有的商品"],["口味、做法、图片","口味、图片"],
  ["统一菜单","统一商品"],["演示菜单","演示商品目录"],["点餐","选购"],["用餐中","选购中"],
  ["快餐取餐","零售取货"],["取餐号","取货号"],["取餐","取货"],["快餐","零售"],
  ["堂食桌台","零售"],["堂食","零售"],["后厨","仓库"],["桌码","柜台码"],["桌台","柜台"],
  ["服务员","店员"],["沽清","售罄"],["做法","规格"]],
 "奶茶":[["临时菜","临时饮品"],["预点菜","预订饮品"],["菜品","饮品"],["菜名","饮品名"],
  ["特价菜","特价饮品"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜饮品"],["上菜","出杯"],["道菜","杯饮品"],["里的菜就是","里的饮品就是"],
  ["你的菜和","你的饮品和"],["没有的菜","没有的饮品"],["口味、做法、图片","口味、图片"],
  ["点餐","点单"],["快餐取餐","奶茶取茶"],["取餐号","取茶号"],["取餐","取茶"],
  ["快餐","奶茶"],["后厨","吧台"],["沽清","售罄"],["口味","甜度冰量"],["做法","杯型"]],
 "咖啡":[["临时菜","临时饮品"],["预点菜","预订饮品"],["菜品","饮品"],["菜名","饮品名"],
  ["特价菜","特价饮品"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜饮品"],["上菜","出杯"],["道菜","杯饮品"],["点餐","点单"],
  ["快餐取餐","咖啡取咖"],["取餐号","取咖号"],["取餐","取咖"],
  ["快餐","咖啡"],["后厨","吧台"],["沽清","售罄"],["口味","糖度温度"],["做法","杯型做法"]],
 "酒吧":[["临时菜","临时酒水"],["预点菜","预订酒水"],["菜品","酒水"],["菜名","酒水名"],
  ["特价菜","特价酒水"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜酒水"],["上菜","上酒"],["道菜","瓶酒水"],["里的菜就是","里的酒水就是"],
  ["你的菜和","你的酒水和"],["没有的菜","没有的酒水"],["点餐","点单"],
  ["后厨","吧台"],["沽清","售罄"],["口味","喝法"],["做法","存酒"]],
 "烧烤":[["做法","烤法"]],
 "烘焙":[["临时菜","临时产品"],["菜品","产品"],["菜名","产品名"],["点菜","选购"],
  ["加菜","加购"],["赠菜","赠送"],["退菜","退货"],["搜菜","搜产品"],
  ["上菜","出炉"],["做法","规格"],["后厨","烘焙间"],["口味","甜度"],
  ["快餐","烘焙收银"],["取餐号","取货号"],["取餐","取货"]]};
var MODE_UNIT={"零售":"件","奶茶":"杯","咖啡":"杯","酒吧":"瓶"};
function modeTerms(){return MODE_TERMS[bizModeName()]||null}
function retailText(t){var terms=modeTerms();
 if(!terms||typeof t!=="string")return t;
 terms.forEach(function(x){if(t.indexOf(x[0])>=0)t=t.split(x[0]).join(x[1])});
 var unit=MODE_UNIT[bizModeName()];
 if(unit)t=t.replace(/(\d)\s*道(?=$|[：:，,、）)\s])/g,"$1 "+unit);
 return t}
function retailQueryAlt(q){var terms=modeTerms();if(!terms)return q;
 var rev=terms.slice().sort(function(a,b){return b[1].length-a[1].length});
 rev.forEach(function(x){if(q.indexOf(x[1])>=0)q=q.split(x[1]).join(x[0])});
 return q}
var TERM_RE=/菜|道|快餐|做法|口味|取餐|点餐|堂食|后厨|桌台|桌码|服务员|沽清|用餐|菜单/;
function applyRetailTerms(root){
 root=root||document.body;if(!root||!root.querySelectorAll)return;
 var terms=modeTerms();
 if(terms){
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
   var par=n.parentNode;if(!par)return NodeFilter.FILTER_REJECT;
   var tag=par.nodeName;
   if(tag==="SCRIPT"||tag==="STYLE"||tag==="TEXTAREA")return NodeFilter.FILTER_REJECT;
   if(tag==="OPTION"&&!par.hasAttribute("value"))return NodeFilter.FILTER_REJECT;
   if(par.closest&&par.closest("[data-no-term]"))return NodeFilter.FILTER_REJECT;
   return TERM_RE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(function(n){var v=retailText(n.nodeValue);
   if(v!==n.nodeValue)n.nodeValue=v})}
 Array.prototype.forEach.call(
  root.querySelectorAll("[placeholder],[title],[aria-label],[alt]"),function(el){
   if(el.closest&&el.closest("[data-no-term]"))return;
   ["placeholder","title","aria-label","alt"].forEach(function(attr){
    var cur=el.getAttribute(attr);if(cur==null)return;
    var key="termOrig"+attr.replace(/-([a-z])/g,function(m,c){return c.toUpperCase()});
    if(el.dataset[key]==null){if(!TERM_RE.test(cur))return;el.dataset[key]=cur}
    var want=terms?retailText(el.dataset[key]):el.dataset[key];
    if(cur!==want)el.setAttribute(attr,want)})})}
var _termQueued=false;
function queueRetailTerms(){if(_termQueued||!modeTerms())return;_termQueued=true;
 setTimeout(function(){_termQueued=false;applyRetailTerms(document.body)},0)}
if(window.MutationObserver&&document.body){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++){
   var t=muts[i].target;
   if(t&&t.id!=="clock"&&!(t.closest&&t.closest("#clock"))){
    queueRetailTerms();return}}}).observe(document.body,{childList:true,subtree:true})}
function toast(msg){var t=$("#toast");
 /* 写失败时界面不报成功: 保存没落盘, 成功类提示改成未保存警告 */
 if(window._saveFailed&&/成功|已保存|保存完成|备份完成|恢复完成|导入成功/.test(String(msg||""))
  &&!/未保存|没保存|失败/.test(String(msg||"")))
  msg="⚠数据未保存成功："+msg+"（先按顶部横幅处理保存）";
 t.textContent=(typeof translateText==="function"&&typeof S!=="undefined"&&S&&S.uiLang&&S.uiLang!=="zh")
  ?translateText(retailText(msg),S.uiLang):retailText(msg);t.style.display="block";
 clearTimeout(t._h);t._h=setTimeout(function(){t.style.display="none"},2600);
 try{var m=String(msg||"");
  if(/失败|错误|不够|不见了|没找到|不能|没开|未开|填客人|先填|请填|要填/.test(m))
   window._catSurpriseUntil=Date.now()+2600;
  else if(/成功|完成|到账|已保存|已切换|已打扮|已去掉|已选|已开|已关|好了/.test(m))
   window._catHappyUntil=Date.now()+2600;
  if(typeof applyCat==="function")applyCat()}catch(e){}}
/* 钱类硬伤: 负数/零/极大值输入全拦截。合法负数字段(增减调整/盘点差异/min<0)
   放行; 零只拦 min>0 与储值额等必须>0的字段(赠送额/库存等0是合法值)。
   失焦(change)拦截并清空+提示, 保存类按钮点击再扫一遍同容器可见数字框,
   防绕过失焦直接保存落账。极大值上限: 一般1千万/积分1亿/套餐额10万。 */
function numGuardAllowNeg(el){
 var id=el.id||"";
 if(el.min!==""&&el.min!=null&&parseFloat(el.min)<0)return true;
 return id==="ba-amt"||id==="pa-pts"||/(^|[-_])(diff|delta)([-_]|$)/.test(id)}
function numGuardCap(el){
 var id=el.id||"";
 if(/^pk-(amt|gift)-/.test(id))return 100000;
 if(/^pk-points-/.test(id))return 1000000;
 if(/points|pts|积分/.test(id))return 100000000;
 return 10000000}
function numGuardZeroBad(el){
 if(/^pk-amt-/.test(el.id||""))return true;
 return el.min!==""&&el.min!=null&&parseFloat(el.min)>0}
function numGuardBad(el){
 if(!el||el.type!=="number"||el.disabled||el.readOnly)return "";
 if(el.dataset&&el.dataset.numInvalid)return "刚才填的数字不对，先改对再保存";
 if(el.value===""||el.value==null)
  return numGuardZeroBad(el)?"这一项要填大于0的数字":"";
 var v=parseFloat(el.value);
 if(!isFinite(v))return "数字填得不对";
 var cap=numGuardCap(el);
 if(el.max!==""&&el.max!=null&&isFinite(parseFloat(el.max)))
  cap=Math.min(cap,parseFloat(el.max));
 if(v>cap)return "数字太大了（最多 "+cap+"），检查是不是多填了0";
 if(v<0&&!numGuardAllowNeg(el))return "不能填负数";
 if(v<0&&v<-cap)return "数字太大了，检查是不是多填了0";
 if(v===0&&numGuardZeroBad(el))return "这一项要大于0，不能填0";
 if(el.min!==""&&el.min!=null&&v<parseFloat(el.min))
  return "不能小于 "+el.min;
 return ""}
document.addEventListener("input",function(e){
 var el=e.target;
 if(el&&el.type==="number"&&el.dataset)delete el.dataset.numInvalid},true);
document.addEventListener("change",function(e){
 var el=e.target;
 if(!el||el.type!=="number")return;
 var bad=numGuardBad(el);
 if(bad){el.value="";if(el.dataset)el.dataset.numInvalid="1";
  e.stopPropagation();
  try{toast(bad+"，已清空没保存")}catch(_e){}}},true);
document.addEventListener("click",function(e){
 var btn=e.target&&e.target.closest?e.target.closest("button"):null;
 if(!btn)return;
 var act=btn.getAttribute("data-act")||"";
 if(!/(save|confirm|submit|-do$|add|create)/.test(act)
  &&!/保存|确认|提交/.test(btn.textContent||""))return;
 if(/(close|cancel|go|back|del|toggle)/.test(act))return;
 var scope=btn.closest("#modalBox")||document.querySelector("#view")||document;
 var inps=scope.querySelectorAll('input[type="number"]');
 for(var i=0;i<inps.length;i++){var el=inps[i];
  if(!el.getClientRects||!el.getClientRects().length)continue;
  var bad=numGuardBad(el);
  if(bad){e.preventDefault();e.stopPropagation();
   try{toast(bad+"，先改对再保存")}catch(_e){}
   try{el.focus();el.select()}catch(_e){}
   return}}},true);
/* safeQr 已前移至 01-core-state.js(拆分提升) */
function safeLink(v){return /^https?:\/\//i.test(v||"")?v:""}
function logScrub(v){return String(v==null?"":v)
 .replace(/1[3-9]\d{9}/g,function(m){return m.slice(0,3)+"****"+m.slice(7)})
 .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi,"$1***")
 .replace(/\bsecret[-_\w]*/gi,"***").replace(/\b[0-9a-f]{40,}\b/gi,"***")}
function log(act,detail){if(!Array.isArray(S.logs))S.logs=[];
 S.logs.unshift({id:uid("log"),t:new Date().toLocaleString("zh-CN",{hour12:false}),act:logScrub(act),detail:logScrub(detail||"")});
 /* 主表留最新500(与清理上限一致), 更旧归档不删, 追查可查全量(审计53) */
 if(typeof archiveOverflow==="function")archiveOverflow("logs","logsArchive",500)}
function tableById(id){return S.tables.filter(function(t){return t.id===id})[0]}
function dishById(id){return S.dishes.filter(function(d){return d.id===id})[0]}
function isGiftItem(i){return !!i&&(i.gift===true||i.status==="gift")}
function orderTotal(order){return order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+i.price*i.qty},0)}
function showModal(html,wide,cls){/* 圆X与自带返回/关闭重复,全系统去掉;没自带出口的弹窗补←返回,不用圆X */if(!window._mustChangePass&&html.indexOf('data-act="close"')<0&&html.indexOf("← 返回")<0&&html.indexOf(">返回<")<0&&html.indexOf(">关闭<")<0)html='<div class="row" style="margin-bottom:12px"><button class="btn" data-act="go-back" style="font-weight:800">← 返回</button></div>'+html;var b=$("#modalBox");b.className="modal"+(wide?" wide":"")+(cls?" "+cls:"");b.innerHTML=html;b.scrollTop=0;applyRetailTerms(b);try{applyUiLang()}catch(e){}$("#mask").classList.add("show");try{renderQrs()}catch(e){}try{requestAnimationFrame(fitTableCards)}catch(e){}}
function closeModal(){
 if(window._mustChangePass){toast("先改默认密码，改完才能关");return}
 if(typeof coJoinReturn!=="undefined"&&coJoinReturn
  &&document.getElementById("mb-name")
  &&typeof coJoinRestore==="function"){coJoinRestore("");return}
 if(typeof co!=="undefined"&&co&&!co._done&&document.getElementById("co-pay-panel")
  &&(co._payBusy||co._payOrder||co._payVerified)){
  try{toast("真支付处理中，先查付款状态或取消支付，不能直接关窗，避免已付未记账")}catch(e){}
  return}
 try{if(typeof payStopPoll==="function")payStopPoll()}catch(e){}try{if(typeof cxEndCall==="function"&&window._cxInCall)cxEndCall()}catch(e){}try{voiceStop()}catch(e){}try{callScanStop()}catch(e){}try{couponScanStop()}catch(e){}try{cardScanStop()}catch(e){}$("#mask").classList.remove("show");$("#modalBox").innerHTML=""}
$("#mask").addEventListener("click",function(e){if(e.target===this)closeModal()});
var _chipAt=0;
function todayCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.today)S.theme.today={};
 var c=S.theme.today;
 if(c.show===undefined)c.show=true;
 if(!/^#[0-9a-f]{6}$/i.test(c.bg||""))c.bg="#F5EFE6";
 if(!/^#[0-9a-f]{6}$/i.test(c.fg||""))c.fg="#7a5a24";
 if(c.show===undefined)c.show=true;
 c.scale=Math.min(150,Math.max(50,parseInt(c.scale,10)||100));
 c.w=Math.min(460,Math.max(220,parseInt(c.w,10)||322));
 return c}
function clockCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.clock)S.theme.clock={};
 var c=S.theme.clock;
 if(c.show===undefined)c.show=true;
 var _mainBg=/^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6";
 if(String(c.bg||"").toLowerCase()==="#141519"&&String(c.fg||"").toLowerCase()==="#f5eeda"){c.bg=_mainBg;c.fg="#7a5a24"}
 if(!/^#[0-9a-f]{6}$/i.test(c.bg||""))c.bg=_mainBg;
 if(!/^#[0-9a-f]{6}$/i.test(c.fg||""))c.fg="#7a5a24";
 c.scale=Math.min(160,Math.max(50,parseInt(c.scale,10)||100));
 return c}
function applyClockCfg(){
 var el=document.getElementById("clock");if(!el||typeof S==="undefined"||!S)return;
 var c=clockCfg();
 el.style.display=c.show?"":"none";
 el.style.setProperty("--clock-bg",c.bg);
 el.style.setProperty("--clock-fg",c.fg);
 el.style.setProperty("--clock-scale",c.scale/100)}
function tick(){var d=new Date();
 var pad=function(n){return String(n).padStart(2,"0")};
 var wk=["周日","周一","周二","周三","周四","周五","周六"][d.getDay()];
 applyClockCfg();try{applySoldoutSchedule()}catch(e){}
 $("#clock").innerHTML='<span class="ck-dot"></span><span class="ck-date">'
  +(d.getMonth()+1)+"月"+d.getDate()+"日 "+wk+'</span><span class="ck-time">'
  +pad(d.getHours())+":"+pad(d.getMinutes())+'</span><span class="ck-sec">'
  +pad(d.getSeconds())+"秒</span>";
 if(typeof _jig!=="undefined"&&_jig.mode)jigEnsureHandles();
 if(d.getTime()-_chipAt>10000){_chipAt=d.getTime();applyBrand()}
 try{printerHeartbeat(d.getTime())}catch(e){}
 try{if(typeof grpPubTick==="function")grpPubTick()}catch(e){}
 try{applyCat()}catch(e){}}
var _hbAt=0;
function printerProbe(p){
 /* T463/T466/T467 真探测: 本地版走主进程DLE EOT, 网口走打印助手/status; 无通道如实返回null */
 if(p&&p.ip&&window.dscjDevice&&window.dscjDevice.printerStatus)
  return Promise.resolve(window.dscjDevice.printerStatus(p.ip,p.port||9100))
   .catch(function(e){return{ok:false,reachable:false,error:String(e&&e.message||e)}});
 var cfg=(typeof ensurePrintCfg==="function")?ensurePrintCfg():{};
 var url=String(cfg.agentUrl||"").replace(/\/+$/,"");
 if(p&&p.ip&&url&&window.fetch){
  var headers={};if(cfg.agentToken)headers["X-Print-Token"]=cfg.agentToken;
  return fetch(url+"/status?ip="+encodeURIComponent(p.ip)+"&port="+(p.port||9100),
   {headers:headers,cache:"no-store"}).then(function(r){return r.json()})
   .catch(function(e){return{ok:false,reachable:false,error:String(e&&e.message||e)}})}
 return Promise.resolve(null)}
function printerHeartbeat(now,force){
 if(typeof S==="undefined"||!S||!Array.isArray(S.printers))return Promise.resolve([]);
 var ps=(typeof ensurePrintSettings==="function")?ensurePrintSettings():{};
 var gap=Math.max(10,ps.heartbeatSec||60)*1000;
 if(!force&&now-_hbAt<gap)return Promise.resolve([]);_hbAt=now;
 var jobs=S.printers.map(function(p){
  p.lastPatrol=new Date(now).toLocaleTimeString("zh-CN",{hour12:false});
  if(!(ps.autoReconnect&&p.autoReconnect!==false))return Promise.resolve(p);
  return printerProbe(p).then(function(st){
   if(!st){p.reconnectNote="无状态通道（USB/驱动），以打印结果为准";return p}
   if(st.ok&&st.statusKnown){
    var fault=st.fault||(st.paperOut?"缺纸":st.jam||st.error?"卡纸":st.online===false?"离线":"正常");
    var wasFault=p.fault&&p.fault!=="正常";
    p.fault=fault;p.on=fault!=="离线";
    p.reconnectNote=fault==="正常"?"已自动重连，状态正常":"状态："+fault+"，请处理后自动恢复";
    if(fault!=="正常"&&typeof toast==="function")
     toast(p.name+" 打印机"+fault+"，单据保留在补打队列，处理后自动补打");
    /* T464 恢复自动: 状态转正常即自动补打该打印机失败单 */
    if(fault==="正常"&&(wasFault||!p.on===false||true)
       &&typeof processPrintJob==="function"&&Array.isArray(S.printQueue))
     S.printQueue.filter(function(j){return j.printerId===p.id&&j.status==="failed"})
      .forEach(function(j){j.nextRetry=0;processPrintJob(j,false)});
   }else if(st.ok&&st.reachable){p.on=true;
    if(p.fault==="离线")p.fault="正常";
    p.reconnectNote="网口通，机型未回状态，以测试页为准";
    if(typeof processPrintJob==="function"&&Array.isArray(S.printQueue))
     S.printQueue.filter(function(j){return j.printerId===p.id&&j.status==="failed"})
      .forEach(function(j){j.nextRetry=0;processPrintJob(j,false)});
   }else{p.on=false;p.fault="离线";
    p.reconnectNote="自动重连探测失败："+(st.error||"连不上")+"，下轮心跳再探"}
   return p})});
 return Promise.all(jobs).then(function(r){
  try{if(typeof save==="function")save();
   if(typeof view!=="undefined"&&view==="printers"&&typeof render==="function")render()}catch(e){}
  return r})}
setInterval(tick,1000);
setInterval(function(){
 if(view==="data"&&!document.hidden&&!$("#mask").classList.contains("show"))render()},15000);
/* 自动全屏：电脑版程序打开就全屏。先走宿主桥接（WebView2/Electron/Tauri/pywebview/NW），
   再走浏览器全屏；浏览器要求用户手势时，第一次点击/按键或登录成功立刻补上。 */
function hostBridge(msg){
 try{
  if(window.chrome&&window.chrome.webview&&window.chrome.webview.postMessage){
   window.chrome.webview.postMessage(msg);return true}
  var api=window.electronAPI||window.api;
  if(api&&typeof api[msg.type]==="function"){api[msg.type](msg);return true}
  if(typeof window["app"+msg.type.charAt(0).toUpperCase()+msg.type.slice(1)]==="function"){
   window["app"+msg.type.charAt(0).toUpperCase()+msg.type.slice(1)](msg);return true}
  if(window.pywebview&&window.pywebview.api&&typeof window.pywebview.api[msg.type]==="function"){
   window.pywebview.api[msg.type](msg);return true}
  if(window.__TAURI__&&window.__TAURI__.window&&window.__TAURI__.window.appWindow){
   var aw=window.__TAURI__.window.appWindow;
   if(msg.type==="fullscreen"&&aw.setFullscreen){aw.setFullscreen(true);return true}
   if(msg.type==="minimize"&&aw.minimize){aw.minimize();return true}}
  if(window.nw&&window.nw.Window){
   var nwWin=window.nw.Window.get();
   if(msg.type==="fullscreen"&&nwWin.enterFullscreen){nwWin.enterFullscreen();return true}
   if(msg.type==="minimize"&&nwWin.minimize){nwWin.minimize();return true}}
 }catch(e){}
 return false}
function enterFullscreen(manual){
 if(document.fullscreenElement){
  if(manual&&document.exitFullscreen)document.exitFullscreen();
  return}
 if(hostBridge({type:"fullscreen",action:"fullscreen"}))return;
 var el=document.documentElement;
 var req=el.requestFullscreen||el.webkitRequestFullscreen||el.msRequestFullscreen;
 if(req){try{var r=req.call(el);if(r&&r.catch)r.catch(function(){})}catch(e){}}
 else if(manual)toast("这台设备不支持全屏")}
function autoFullscreen(){
 var hostLike=location.protocol==="file:"
  ||!!(window.chrome&&window.chrome.webview)
  ||!!window.electronAPI||!!window.__TAURI__||!!window.pywebview||!!window.nw
  ||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)
  ||/[?&]fullscreen=1/.test(location.search);
 if(hostLike)enterFullscreen(false);
 /* 浏览器不许无手势全屏：第一次点击/按键立刻自动全屏，只补一次 */
 var once=function(){
  document.removeEventListener("pointerdown",once,true);
  document.removeEventListener("keydown",once,true);
  if(!document.fullscreenElement)enterFullscreen(false)};
 document.addEventListener("pointerdown",once,true);
 document.addEventListener("keydown",once,true)}
setTimeout(autoFullscreen,60);
