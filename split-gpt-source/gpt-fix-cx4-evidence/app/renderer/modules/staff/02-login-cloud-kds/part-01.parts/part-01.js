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
function __fsc106155(__fsL106154){
__fsL106154.x=(merchantLoggedStore());
if(!__fsL106154.x)return {__r:1,v:("")};
__fsL106154.pr=(__fsL106154.x.profile||{});
if(__fsL106154.pr.name)return {__r:1,v:(__fsL106154.pr.name)};
if(maintActive())return {__r:1,v:(maintSession.operator||"罗夏")};
if(__fsL106154.x.contact||__fsL106154.x.ownerName)return {__r:1,v:(__fsL106154.x.contact||__fsL106154.x.ownerName)};
if(isTestStore(__fsL106154.x)||(__fsL106154.x.id==="st1"&&__fsL106154.x.account==="13800002222"&&!S.formalBiz))return {__r:1,v:("罗夏")};
}
function __fsc106156(__fsL106154){
__fsL106154.g=((S.groups||[]).filter(function(gr){return gr.id===__fsL106154.x.groupId})[0]);
if(__fsL106154.g&&__fsL106154.g.contact)return {__r:1,v:(__fsL106154.g.contact)};
return {__r:1,v:(__fsL106154.x.account||"")};
}
function loginPersonName(){var __fsL106154={__this:this,__args:arguments};var __hs=[__fsc106155,__fsc106156];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106154);if(__o&&__o.__r)return __o.v}}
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
function __fsc4871(L){
L.sb=(S.sysBrand||{name:"点食成金",sub:"收银点餐系统"});
L.setup=(loginSetup);
L.firstAcct=((S.storeAccounts||[]).filter(function(a){
  return a.merchantId&&a.account})[0]);
L.fill=(L.setup?null:(rememberedFill()
  ||(L.firstAcct?{merchantId:String(L.firstAcct.merchantId),
    account:L.firstAcct.account,pw:"",byKey:false}:null)));
L.filled=(!!(L.fill&&L.fill.pw));
L.fillAcct=(L.fill?(S.storeAccounts||[]).filter(function(a){
  return String(a.merchantId)===String(L.fill.merchantId)
   &&a.account===L.fill.account})[0]:null);
L.needSetup=(!L.setup&&!!L.fillAcct&&!L.fillAcct.passHash);
L.isSeedFill=(!!L.fillAcct&&L.fillAcct.account==="13800002222");
L.hasRemembered=(!!(rememberedLogin()&&rememberedLogin().merchantId));
L.rememberOn=(L.setup?L.setup.remember===true:rememberPrefOn());
}
function __fsc4872(L){
return {__r:1,v:('<div class="login-wrap"><div class="login-card">'
  +'<div class="login-brand"><span class="sb-seal">'+esc(brandSealChar(L.sb.name))+'</span>'
  +'<span><b>'+esc(L.sb.name||"点食成金")+'</b><small>'+esc(L.sb.sub||"收银点餐系统")+'</small></span></div>'
  +'<h2>商户登录</h2><p class="login-sub">'
  +(L.setup?"确认密码"
    :L.filled?"账号密码已填好"
    :L.isSeedFill?"账号已填好"
    :L.needSetup?"设置密码（至少 6 位）"
    :"")+'</p>'
  +'<label class="f"><span>商户ID</span><input id="login-mid" inputmode="numeric" autocomplete="username"'
  +' placeholder="商户ID" aria-label="商户ID" value="'
  +esc(L.setup?L.setup.mid:L.fill?L.fill.merchantId:"")+'"></label>'
  +'<label class="f"><span>账号</span><input id="login-account" autocomplete="username"'
  +' placeholder="账号" aria-label="账号" value="'
  +esc(L.setup?L.setup.acc:L.fill?L.fill.account:"")+'"></label>'
  +'<label class="f"><span>'+(L.setup?"确认密码":"密码")+'</span>'
  +'<input id="login-pass" type="password" autocomplete="current-password"'
  +(L.fill&&L.fill.byKey?' data-remembered="1"':"")
  +' placeholder="'+(L.setup?"再输一次刚才设的密码"
    :L.needSetup?"自己设密码，至少 6 位":"登录密码")+'" aria-label="密码" value="'
  +esc(L.setup?"":L.fill?L.fill.pw:"")+'"></label>'
  +'<button type="button" class="btn login-ver-btn" data-act="ver-toggle" data-from="login" aria-haspopup="true" data-no-term="1">业态选择 · '+esc(S.store.modeChosen?(S.store.mode||"中餐"):"请选择业态")+' ▾</button>'
  +'<label class="login-remember"><input type="checkbox" id="login-remember"'
  +(L.rememberOn?" checked":"")+' aria-label="记住账号密码">'
  +'<span>记住账号密码</span></label>'
  +'<div class="login-err" role="alert">'+esc(loginErr)+'</div>'
  +'<button class="btn pri login-go" data-act="merchant-login">'
  +(L.setup?"确认密码并登录":"登录")+'</button>'
  +'<button class="btn danger login-go" data-act="app-quit" style="margin-top:10px">退出软件</button>'
  +loginUpgradeBtnHtml()
  +'<button type="button" class="login-hq" data-act="hq-contact">联系总部</button>'
  +'<div class="login-links"><label title="换电脑导入备份">导入备份<input type="file" id="backup-file-login" accept=".json" style="display:none"></label>'
  +(L.hasRemembered?'<button data-act="remember-clear" title="清除记住的账号密码">清除记住账号</button>':"")
  +'<button data-act="apply-open">申请开通</button>'
  +'<button data-mm-act="login-connect">副机连接</button>'
  +'<button data-act="service" title="忘记密码 / 联系服务商">忘记密码</button></div>'
  +'</div></div>')}
}
function vLogin(){var L={__this:this,__args:arguments};var __hs=[__fsc4871,__fsc4872];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function loginFail(msg,focusId){loginErr=msg;render();
 setTimeout(function(){var el=document.getElementById(focusId||"login-pass");
  if(el)el.focus()},30)}
/* 商户ID/账号容错：中文输入法打出的全角数字、误加的空格都自动纠正 */
function normLoginId(v){return String(v||"")
 .replace(/[０-９]/g,function(c){
  return String.fromCharCode(c.charCodeAt(0)-0xFEE0)})
 .replace(/\s+/g,"")}
function __fsc106158(__fsL106157){
__fsL106157.mid=(normLoginId(($("#login-mid")||{}).value));__fsL106157.acc=(normLoginId(($("#login-account")||{}).value));__fsL106157.pw=(($("#login-pass")||{}).value||"");__fsL106157.remember=(!!($("#login-remember")&&$("#login-remember").checked));
if(!__fsL106157.mid){loginFail("请填商户ID","login-mid");return {__r:1,v:undefined};}
if(!__fsL106157.acc){loginFail("请填账号","login-account");return {__r:1,v:undefined};}
if(!__fsL106157.pw){loginFail("请填密码","login-pass");return {__r:1,v:undefined};}
if(__fsL106157.mid==="10001")__fsL106157.mid="100001";
}
function __fsc106159(__fsL106157){
if(__fsL106157.mid===TEST_MERCHANT_ID&&__fsL106157.acc===TEST_ACCOUNT){
  __fsL106157.tLock=("merchant:"+__fsL106157.mid+":"+__fsL106157.acc);
  if(typeof secLoginLocked==="function"&&secLoginLocked(__fsL106157.tLock)){
   loginFail("密码错误次数过多，账号已锁定，请稍后再试","login-pass");return {__r:1,v:undefined};}
  /* 测试账号密码由云端验证，界面里不写死密码；验对也只进隔离测试店 */
  loginErr="正在验证测试账号…";render();
  cloudReq("/api/test-login",{method:"POST",auth:false,
   body:{merchant_id:__fsL106157.mid,account:__fsL106157.acc,password:__fsL106157.pw,device_id:cloudDeviceId()}})
  .then(function(d){
   if(!d||d.test!==true)throw new Error("bad_credentials");
   if(typeof secLoginOk==="function")secLoginOk(__fsL106157.tLock);
   if(__fsL106157.remember)saveRememberedLogin({merchantId:TEST_MERCHANT_ID,account:TEST_ACCOUNT,
    passHash:"server-verified"},__fsL106157.pw);else forgetRememberedLogin();
   flushSave();
   try{sessionStorage.setItem("dscj_test_mode","1");
    sessionStorage.setItem("dscj_merchant_session",JSON.stringify(
     {merchantId:TEST_MERCHANT_ID,account:TEST_ACCOUNT,at:Date.now()}))}catch(e){}
   location.reload()})
  .catch(function(e){
   if(typeof secLoginFail==="function")secLoginFail(__fsL106157.tLock);
   loginFail(e&&e.message==="bad_credentials"?"密码不对，核对后再输"
    :"测试账号验证失败，请检查网络后再试","login-pass")});
  return {__r:1,v:undefined};}
}
