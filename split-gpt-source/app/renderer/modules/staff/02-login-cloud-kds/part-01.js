/* split-deep2: modules/staff/02-login-cloud-kds.js 第2-596行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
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
 else if(x.passHash==="__DSCJ_SECRET_SAVED__"){
  /* 登录哈希不下发渲染层: 主进程对库里哈希验真, 验对才进 */
  if(!(window.dscjSession&&window.dscjSession.login)){loginFail("登录验证不可用，请重启软件","login-pass");return}
  window.dscjSession.login(mid,acc,pw).then(function(r){
   if(r&&r.ok){if(r.token)try{sessionStorage.setItem("dscj_ipc_token",r.token)}catch(e){}
    merchantLoginFinish(x,mid,acc,pw,remember,st,lockKey)}
   else{if(typeof secLoginFail==="function")secLoginFail(lockKey);
    loginFail("密码不对，核对后再输","login-pass")}}).catch(function(){
    loginFail("登录验证失败，请重试","login-pass")});
  return}
 else if(!merchantPassVerify(mid,pw,x.passHash)){
  if(typeof secLoginFail==="function")secLoginFail(lockKey);
  loginFail("密码不对，核对后再输","login-pass");return}
 else if(pwNeedsUpgrade(x.passHash))x.passHash=merchantPassHash(mid,pw); /* 旧哈希登录自动升级 */
 merchantLoginFinish(x,mid,acc,pw,remember,st,lockKey)}
function merchantLoginFinish(x,mid,acc,pw,remember,st,lockKey){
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
