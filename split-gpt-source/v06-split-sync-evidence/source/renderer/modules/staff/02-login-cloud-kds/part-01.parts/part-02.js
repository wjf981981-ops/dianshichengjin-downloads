function __fsc106160(__fsL106157){
__fsL106157.x=(S.storeAccounts.filter(function(a){
  return String(a.merchantId)===__fsL106157.mid&&a.account===__fsL106157.acc})[0]);
if(!__fsL106157.x){loginErr="商户ID或账号不对，核对后再输";render();
  setTimeout(function(){var e1=$("#login-mid");if(e1)e1.focus()},30);return {__r:1,v:undefined};}
__fsL106157.st=(storeState(__fsL106157.x));
__fsL106157.lockKey=("merchant:"+__fsL106157.mid+":"+__fsL106157.acc);
if(typeof secLoginLocked==="function"&&secLoginLocked(__fsL106157.lockKey)){
  loginFail("密码错误次数过多，账号已锁定，请 "
   +Math.ceil((secLoginLocked(__fsL106157.lockKey).lockUntil-Date.now())/60000)
   +" 分钟后再试","login-pass");return {__r:1,v:undefined};}
}
function __fsc106161(__fsL106157){
if(!__fsL106157.x.passHash){
  if(__fsL106157.pw.length<6){loginFail("首次登录请自设密码，至少 6 位","login-pass");return {__r:1,v:undefined};}
  __fsL106157.h=(merchantPassHash(__fsL106157.mid,__fsL106157.pw));
  if(!loginSetup||loginSetup.mid!==__fsL106157.mid||loginSetup.acc!==__fsL106157.acc){
   loginSetup={mid:__fsL106157.mid,acc:__fsL106157.acc,hash:__fsL106157.h,remember:__fsL106157.remember};
   loginErr="首次登录：再输一次密码确认";render();
   setTimeout(function(){var e2=$("#login-pass");if(e2)e2.focus()},30);return {__r:1,v:undefined};}
  if(!merchantPassVerify(__fsL106157.mid,__fsL106157.pw,loginSetup.hash)){loginSetup=null;
   loginFail("两次密码不一样，重新设一次","login-pass");return {__r:1,v:undefined};}
  __fsL106157.x.passHash=__fsL106157.h;__fsL106157.x.passChanged=1;loginSetup=null;log("商户设密码",__fsL106157.x.storeName+" 商户ID "+__fsL106157.mid)}
 else if(__fsL106157.x.passHash==="__DSCJ_SECRET_SAVED__"){
  // V06: passHash not sent to renderer; main process verifies
  if(!(window.dscjSession&&window.dscjSession.login)){loginFail("登录验证不可用，请重启软件","login-pass");return {__r:1,v:undefined};}
  var __L=__fsL106157;
  window.dscjSession.login(__L.mid,__L.acc,__L.pw).then(function(r){
   if(r&&r.ok){if(r.token)try{sessionStorage.setItem("dscj_ipc_token",r.token)}catch(e){}
    if(typeof secLoginOk==="function")secLoginOk(__L.lockKey);
    if(__L.remember)saveRememberedLogin(__L.x,__L.pw);else forgetRememberedLogin();
    _rolePreview=null;__fsc106162(__L)}
   else{if(typeof secLoginFail==="function")secLoginFail(__L.lockKey);
    loginFail("密码不对，核对后再输","login-pass")}}).catch(function(){
    loginFail("登录验证失败，请重试","login-pass")});
  return {__r:1,v:undefined};}
 else if(!merchantPassVerify(__fsL106157.mid,__fsL106157.pw,__fsL106157.x.passHash)){
  if(typeof secLoginFail==="function")secLoginFail(__fsL106157.lockKey);
  loginFail("密码不对，核对后再输","login-pass");return {__r:1,v:undefined};}
 else if(pwNeedsUpgrade(__fsL106157.x.passHash))__fsL106157.x.passHash=merchantPassHash(__fsL106157.mid,__fsL106157.pw);
if(typeof secLoginOk==="function")secLoginOk(__fsL106157.lockKey);
if(__fsL106157.remember)saveRememberedLogin(__fsL106157.x,__fsL106157.pw);else forgetRememberedLogin();
_rolePreview=null;
}
function __fsc106162(__fsL106157){
try{secEnsure().role="集团总经理"}catch(e){}
try{ipcSessionSync()}catch(e){}
setMerchantSession(__fsL106157.x);
S.currentStoreId=__fsL106157.x.id;
loginErr="";
log("商户登录",__fsL106157.x.storeName+" 商户ID "+__fsL106157.mid+" 账号 "+__fsL106157.acc);
opLog(loginPersonName()||__fsL106157.acc,"商户","登录","—",0,"商户ID "+__fsL106157.mid+" 账号 "+__fsL106157.acc+" 门店 "+__fsL106157.x.storeName+" 登录电脑收银台");
view="home";
flushSave();
render();
viewTop();
ipcSessionLoginProof(__fsL106157.mid,__fsL106157.acc,__fsL106157.pw);
enterFullscreen(false);
setTimeout(function(){try{
   if((__fsL106157.x._defaultPass||__fsL106157.x.passHash==="h:fc83f5dc")&&!__fsL106157.x.passChanged){
     window._mustChangePass=1;toast("还在用默认密码，先改成自己的密码");
     var _b=document.createElement("button");
     _b.setAttribute("data-act","merchant-account");_b.style.display="none";
     document.body.appendChild(_b);_b.click();_b.remove();return}
   shiftReserveModalIfNeeded()}catch(e){}},600);
toast(__fsL106157.st!=="active"?lockedMsg():"登录成功 · "+__fsL106157.x.storeName
  +(__fsL106157.remember?(window.dscjRemember?" · 已记住，下次点登录就行":" · 已记住账号，密码下次手输"):""))
}
function merchantLogin(){var __fsL106157={__this:this,__args:arguments};var __hs=[__fsc106158,__fsc106159,__fsc106160,__fsc106161,__fsc106162];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106157);if(__o&&__o.__r)return __o.v}}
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
function __fsp106167(__fsL106163){return (S.store.mode||"中餐")}
function __fsp106168(__fsL106163){return ((__fsL106163._logo&&__fsL106163._logo.length<=140000)?__fsL106163._logo:"")}
function __fsp106169(__fsL106163){return ((__fsL106163._md.components||[]).slice())}
function __fsp106170(__fsL106163){return ((__fsL106163._md.pages||[]).slice())}
function __fsp106171(__fsL106163){return ((__fsL106163._md.bgImg&&__fsL106163._md.bgImg.length<=140000)?__fsL106163._md.bgImg:"")}
function __fsp106172(__fsL106163){return (__fsL106163._md.style||{})}
function __fsp106173(__fsL106163){return ({name:(typeof ensureMiniOrder==="function"?(ensureMiniOrder().name||""):""),theme:__fsL106163._md.theme||"",
   bannerTitle:__fsL106163._md.bannerTitle||"",bannerSub:__fsL106163._md.bannerSub||"",notice:__fsL106163._md.notice||"",
   carousel:(__fsL106163._md.carousel||[]).slice(),tags:__fsL106163._md.tags||"",
   showMember:__fsL106163._md.showMember!==false,showPromo:__fsL106163._md.showPromo!==false,
   hideEmptyCats:__fsL106163._md.hideEmptyCats!==false,hiddenCats:(__fsL106163._md.hiddenCats||[]).slice(),
   textStyle:__fsL106163._md.textStyle||{}})}
function __fsp106174(__fsL106163){return ({id:__fsL106163._md.templateId||"",homeStyle:__fsL106163._md.homeStyle||"hero",orderStyle:__fsL106163._md.orderStyle||"bigimg",layout:__fsL106163._md.layout||"list"})}
function __fsp106175(__fsL106163){return ((cloudAccount()&&cloudAccount().merchant_id)||"")}
function __fsp106176(__fsL106163){return (S.dishes.map(function(d){return{id:d.id,name:d.name,cat:d.cat,price:d.price,member:d.member,desc:d.desc||d.intro||d.combo||"",unit:d.weighed?(d.unit||"斤"):"",img:(d.img&&d.img.length<=140000)?d.img:"",soldout:!!d.soldout,remainQty:d.remainQty==null?null:d.remainQty}}))}
function __fsp106166(__fsL106163){return (({store_name:(S.store.name),format:__fsp106167(__fsL106163),logo:__fsp106168(__fsL106163),colors:((typeof decorColors==="function")?decorColors(__fsL106163._md):{}),components:__fsp106169(__fsL106163),pages:__fsp106170(__fsL106163),bgImg:__fsp106171(__fsL106163),style:__fsp106172(__fsL106163),decor:__fsp106173(__fsL106163),template:__fsp106174(__fsL106163),merchant_id:__fsp106175(__fsL106163),dishes:__fsp106176(__fsL106163),tables:(S.tables.map(function(t){return{id:t.id,name:t.name,area:t.area}}))}))}
function __fsp106165(__fsL106163){return (({relay:(true),method:("POST"),body:__fsp106166(__fsL106163)}))}
function __fsp106164(__fsL106163){return ((cloudReq)(("/api/relay/menu"),__fsp106165(__fsL106163)))}
function __fsp106177(__fsL106163){return (function(d){try{__fsL106163._md.syncedAt=localToday()+" "+nowT();save()}catch(e){}
  relayMsg="菜单已发布到云中继（"+d.dishes+" 道菜 · 版本 "+d.menu_version+"）";
  if(!__fsL106163.silent)toast(relayMsg);return d})}
function __fsc106178(__fsL106163){
if(!cloudToken()){if(!__fsL106163.silent)toast("先云端登录再发布菜单");return {__r:1,v:(Promise.reject(new Error("no_cloud")))};}
if(typeof readMiniDecor==="function")try{readMiniDecor()}catch(e){}
__fsL106163._md=((typeof ensureMiniDecor==="function")?ensureMiniDecor():{});
__fsL106163._logo=(__fsL106163._md.logo||S.store.logo||"");
return {__r:1,v:(__fsp106164(__fsL106163).then(__fsp106177(__fsL106163)))};
}
function relayPublishMenu(silent){var __fsL106163={__this:this,__args:arguments};__fsL106163.silent=silent;var __hs=[__fsc106178];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106163);if(__o&&__o.__r)return __o.v}}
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
function __fsp106184(__fsL106179){return (__fsL106179.d.items||[])}
function __fsc106187(__fsL106179){
if(__fsL106179.__up.seen[__fsL106179.o.id]||__fsL106179.o.status!=="pending")return {__r:1,v:undefined};
__fsL106179.__up.seen[__fsL106179.o.id]=Date.now();
__fsL106179.__up.changed=true;
__fsL106179.t=(S.tables.filter(function(x){return x.id===__fsL106179.o.table_id||x.name===__fsL106179.o.table_name})[0]);
if(__fsL106179.t){if(__fsL106179.t.status!=="busy"){__fsL106179.t.status="busy";__fsL106179.t.order=__fsL106179.t.order||[];
     __fsL106179.t.openedAt=__fsL106179.t.openedAt||nowT();__fsL106179.t.openedAtISO=__fsL106179.t.openedAtISO||new Date().toISOString()}
    if(__fsL106179.o.people)__fsL106179.t.people=__fsL106179.o.people;
    __fsL106179.o.items.forEach(function(it){__fsL106179.t.order.push({key:uid("i"),dishId:it.dish_id,name:it.name,
     price:it.price_cents/100,qty:it.qty,note:(it.note||"")+(__fsL106179.o.note?" 客人备注:"+__fsL106179.o.note:""),
     status:"sent",relayOrderId:__fsL106179.o.id,source:"扫码点餐"})});
    toast("扫码新单："+__fsL106179.o.table_name+" "+__fsL106179.o.total.toFixed(2));
    try{announce("order","扫码新单 "+__fsL106179.o.table_name)}catch(e){}
    if(typeof log==="function")log("扫码收单",__fsL106179.o.table_name+" "+__fsL106179.o.total.toFixed(2))}
}
function __fsc106188(__fsL106179){
cloudReq("/api/relay/orders/"+__fsL106179.o.id+"/status",{relay:true,method:"POST",body:{status:"accepted"}}).catch(function(){})
}
function __fsd106186(Lup,__this,__args,o){var __fsL106179={__up:Lup,__this:__this,__args:__args};__fsL106179.o=o;var __hs=[__fsc106187,__fsc106188];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106179);if(__o&&__o.__r)return __o.v}}
function __fsp106185(__fsL106179){return (function (o){return __fsd106186(__fsL106179,this,arguments,o)})}
function __fsc106189(__fsL106179){
__fsL106179.seen=(relaySeen());__fsL106179.changed=(false);
void(__fsp106184(__fsL106179).forEach(__fsp106185(__fsL106179)));
__fsL106179._rk=(Object.keys(__fsL106179.seen));
if(__fsL106179._rk.length>1000){__fsL106179._rk.sort(function(a,b){return (+__fsL106179.seen[a]||0)-(+__fsL106179.seen[b]||0)});
   __fsL106179._rk.slice(0,__fsL106179._rk.length-1000).forEach(function(k){delete __fsL106179.seen[k]})}
try{localStorage.setItem("dscj_relay_cursor",String(__fsL106179.d.cursor||__fsL106179.__up.since))}catch(e){}
try{localStorage.setItem("dscj_relay_seen",JSON.stringify(__fsL106179.seen))}catch(e){}
if(__fsL106179.changed){save();render();
   if(typeof co!=="undefined"&&co&&!co._done&&document.getElementById("co-payable")
    &&typeof coRecalc==="function")coRecalc()}
}
function __fsd106183(Lup,__this,__args,d){var __fsL106179={__up:Lup,__this:__this,__args:__args};__fsL106179.d=d;var __hs=[__fsc106189];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106179);if(__o&&__o.__r)return __o.v}}
function __fsp106182(__fsL106179){return (function (d){return __fsd106183(__fsL106179,this,arguments,d)})}
function __fsp106181(__fsL106179){return ((cloudReq("/api/relay/pull?since="+__fsL106179.since,{relay:true})).then(__fsp106182(__fsL106179)))}
function __fsp106180(__fsL106179){return (__fsp106181(__fsL106179).catch((function(){})))}
function __fsc106190(__fsL106179){
if(testMode||_relayBusy||!cloudToken()||!window.S)return {__r:1,v:undefined};
_relayBusy=true;
__fsL106179.since=(0);
try{__fsL106179.since=+localStorage.getItem("dscj_relay_cursor")||0}catch(e){}
void(__fsp106180(__fsL106179).then((function(){_relayBusy=false})));
}
function relayPoll(){var __fsL106179={__this:this,__args:arguments};var __hs=[__fsc106190];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106179);if(__o&&__o.__r)return __o.v}}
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
function __fsp106192(__fsL106191){return ((S.tables||[]).filter(function(t){return t.status==="busy"
   &&(t.order||[]).some(function(i){return i.status==="sent"&&!isTablewareItem(i)})}))}
function __fsp106195(__fsL106191){return (__fsL106191.t.people||0)}
function __fsp106196(__fsL106191){return (__fsL106191.t.openedAtISO||__fsL106191.t.openedAt||"")}
function __fsp106197(__fsL106191){return ((__fsL106191.t.order||[]).filter(function(i){return i.status==="sent"&&!isTablewareItem(i)}).map(function(i){
    var d=__fsL106191.__up.byId[i.dishId]||{};return{key:i.key||(__fsL106191.t.id+"-"+i.dishId+"-"+i.name),dishId:i.dishId,
     name:i.name,qty:i.qty,note:[i.taste,i.spec,i.note].filter(Boolean).join(" "),
     cat:d.cat||i.cat||"",station:i.station||d.station||d.cat||"热菜",
     sentAt:i.sentAt||i.at||__fsL106191.t.openedAtISO||"",done:!!i.kdsDone,cooking:!!i.kdsCooking,
     urged:!!i.urged,waitCall:!!i.waitCall,called:!!i.called,returned:!!i.kdsReturned}}))}
function __fsc106198(__fsL106191){
return {__r:1,v:(({id:("tbl-"+__fsL106191.t.id),tableId:(__fsL106191.t.id),tableName:(__fsL106191.t.name),people:__fsp106195(__fsL106191),openedAt:__fsp106196(__fsL106191),source:("堂食"),items:__fsp106197(__fsL106191)}))};
}
function __fsd106194(Lup,__this,__args,t){var __fsL106191={__up:Lup,__this:__this,__args:__args};__fsL106191.t=t;var __hs=[__fsc106198];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106191);if(__o&&__o.__r)return __o.v}}
function __fsp106193(__fsL106191){return (function (t){return __fsd106194(__fsL106191,this,arguments,t)})}
function __fsc106199(__fsL106191){
__fsL106191.byId=({});
(S.dishes||[]).forEach(function(d){__fsL106191.byId[d.id]=d});
__fsL106191.tickets=(__fsp106192(__fsL106191).map(__fsp106193(__fsL106191)));
return {__r:1,v:({tickets:__fsL106191.tickets,at:Date.now()})};
}
function buildKdsDoc(){var __fsL106191={__this:this,__args:arguments};var __hs=[__fsc106199];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106191);if(__o&&__o.__r)return __o.v}}
function __fsc106203(__fsL106200){
if(!__fsL106200.a.id||__fsL106200.__up.seen[__fsL106200.a.id])return {__r:1,v:undefined};
__fsL106200.__up.seen[__fsL106200.a.id]=1;
__fsL106200.t=((S.tables||[]).filter(function(x){return x.id===__fsL106200.a.tableId})[0]);
if(!__fsL106200.t)return {__r:1,v:undefined};
if(__fsL106200.a.action==="urge"){(__fsL106200.t.order||[]).forEach(function(i){if(i.status==="sent")i.urged=true});
   __fsL106200.__up.changed=true;toast("后厨催菜："+__fsL106200.t.name);try{announce("order","后厨催菜 "+__fsL106200.t.name)}catch(e){}return {__r:1,v:undefined};}
__fsL106200.it=((__fsL106200.t.order||[]).filter(function(i){return i.key===__fsL106200.a.itemKey})[0]);
if(!__fsL106200.it)return {__r:1,v:undefined};
if(__fsL106200.a.action==="done"){__fsL106200.it.kdsDone=true;__fsL106200.it.kdsCooking=false;__fsL106200.__up.changed=true;
   toast("后厨划单："+__fsL106200.t.name+" "+__fsL106200.it.name)}
if(__fsL106200.a.action==="cooking"){__fsL106200.it.kdsCooking=true;__fsL106200.__up.changed=true}
}
function __fsc106204(__fsL106200){
if(__fsL106200.a.action==="undo"){__fsL106200.it.kdsDone=false;__fsL106200.it.kdsCooking=false;__fsL106200.it.kdsReturned=false;__fsL106200.__up.changed=true}
if(__fsL106200.a.action==="return"){__fsL106200.it.kdsReturned=true;__fsL106200.__up.changed=true;
   toast("后厨退菜："+__fsL106200.t.name+" "+__fsL106200.it.name+"，请前台处理")}
}
function __fsd106202(Lup,__this,__args,a){var __fsL106200={__up:Lup,__this:__this,__args:__args};__fsL106200.a=a;var __hs=[__fsc106203,__fsc106204];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106200);if(__o&&__o.__r)return __o.v}}
function __fsp106201(__fsL106200){return (function (a){return __fsd106202(__fsL106200,this,arguments,a)})}
function __fsc106205(__fsL106200){
if(!__fsL106200.payload||!Array.isArray(__fsL106200.payload.actions))return {__r:1,v:undefined};
__fsL106200.seen=({});
try{__fsL106200.seen=JSON.parse(localStorage.getItem("dscj_kds_seen")||"{}")}catch(e){}
__fsL106200.changed=(false);
void((__fsL106200.payload.actions).forEach(__fsp106201(__fsL106200)));
try{localStorage.setItem("dscj_kds_seen",JSON.stringify(__fsL106200.seen))}catch(e){}
if(__fsL106200.changed){save();render()}
}
function kdsApplyStatus(payload){var __fsL106200={__this:this,__args:arguments};__fsL106200.payload=payload;var __hs=[__fsc106205];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106200);if(__o&&__o.__r)return __o.v}}
