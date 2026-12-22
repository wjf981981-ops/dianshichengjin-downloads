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
