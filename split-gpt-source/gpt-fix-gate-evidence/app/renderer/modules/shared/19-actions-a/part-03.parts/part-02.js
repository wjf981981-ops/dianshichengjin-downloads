var DEMO_SEED_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐"];
var DEMO_SEED_AREAS=["一楼大厅","二楼包间","露台区","吧台区"];
var DEMO_SEED_TYPES=["散台","圆桌","包间","卡座","吧台","雅间"];
var DEMO_SEED_PRINTERS={"收银台打印机":"192.168.1.101","后厨热菜打印机":"192.168.1.102",
 "凉菜打印机":"192.168.1.103","标签打印机":"192.168.1.104"};
var DEMO_SEED_PEOPLE={hq1:"王总",hq2:"林财务",hq3:"高采购",
 p0_0:"李建国",p0_1:"王小梅",p0_2:"张大厨",p0_3:"刘芳",p0_4:"陈强",p0_5:"赵磊",
 p1_0:"周敏",p1_1:"吴刚",p1_2:"郑师傅",p1_3:"孙丽",p1_4:"钱进",p1_5:"冯雪",
 p2_0:"何勇",p2_1:"褚兰",p2_2:"卫东",p2_3:"蒋欣",p2_4:"沈括",p2_5:"韩梅"};
var DEMO_SEED_STORES={st1:{storeName:"川香小馆（总店）",phone:"13800002222",expire:"2027-12-31"},
 st2:{storeName:"川香小馆（二店）",phone:"13800003333",expire:"2026-12-31"},
 st3:{storeName:"老街面馆",phone:"13700004444",expire:"2027-06-30"}};
var DEMO_DEFAULT_PASSHASH="h:fc83f5dc"; /* 种子演示店出厂默认密码哈希，非真实自设密码 */
function demoArr(k){return Array.isArray(S[k])?S[k]:[]}
function isDemoMember(m){
 if(!m)return false;
 if(String(m.phone||"").indexOf("****")>=0)return true;
 return /^HY100000(0[1-9]|1[0-2])$/.test(String(m.cardNo||""))}
/* split-gpt: isSeedDish 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function isSeedTable(t){
 if(!t)return false;
 var m=/^A([1-8])$/.exec(t.name||"");
 if(m)return t.area==="一楼大厅"&&t.type===(+m[1]%3?"散台":"圆桌");
 if(/^B[1-4]包间$/.test(t.name||""))return t.area==="二楼包间"&&t.type==="包间";
 if(/^C[1-3]$/.test(t.name||""))return t.area==="露台区"&&t.type==="卡座";
 if(/^吧[1-3]$/.test(t.name||""))return t.area==="吧台区"&&t.type==="吧台";
 return false}
function isSeedPrinter(p){return !!p&&DEMO_SEED_PRINTERS[p.name]===p.ip}
function isSeedPerson(p){
 if(!p||p.id==="me")return false;
 if(DEMO_SEED_PEOPLE[p.id]&&DEMO_SEED_PEOPLE[p.id]===p.name)return true;
 return /^p\d+_\d+$/.test(p.id||"")&&/^员工\d+-\d+$/.test(p.name||"")}
function dangerLoginPersonName(){
 /* 只认登录账号自己的名字（资料名/联系人），不认集团联系人，避免把种子人员误留 */
 try{var x=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
  if(x)return (x.profile&&x.profile.name)||x.contact||x.ownerName||"";
  return ""}catch(e){return ""}}
function isSeedStoreAcct(x){
 var s=x&&DEMO_SEED_STORES[x.id];
 return !!s&&x.storeName===s.storeName
  &&(x.phone===s.phone||x.account===s.phone)}
function storeHasRealAuth(x){
 if(!x)return false;
 if(x.license||x.cloudLicense||x.licRequired||x.cloudLicRequired)return true;
 if(x.passHash&&x.passHash!==DEMO_DEFAULT_PASSHASH&&!x._defaultPass
  &&x.passHash!=="server-verified")return true;
 return false}
function isSeedGroup(g){
 return !!g&&g.id==="g1"&&g.name==="川香餐饮集团"&&g.phone==="13800002222"}
function dangerState(){
 if(S.formalBiz)return "formal";
 if(S.afterFullReset)return "reset";
 if(S._demoClearedV1)return "cleared";
 return "demo"}
function dangerStatusText(){
 return {demo:"演示状态",cleared:"已清除演示",formal:"已正式营业",
  reset:"已完全重置待恢复演示"}[dangerState()]}
function dangerAuditEnsure(){
 if(!Array.isArray(S.dangerAudit))S.dangerAudit=[];
 return S.dangerAudit}
function dangerAuditAdd(op,account,count){
 dangerAuditEnsure().unshift({t:localToday()+" "+nowT(),
  account:account||"",op:op,count:count||0});
 S.dangerAudit=S.dangerAudit.slice(0,100)}
function dangerAuthEnsure(){
 if(!S.dangerAuth||typeof S.dangerAuth!=="object")
  S.dangerAuth={fails:0,lockUntil:0};
 return S.dangerAuth}
function dangerLockLeftMs(){
 var a=dangerAuthEnsure();
 return Math.max(0,(a.lockUntil||0)-Date.now())}
function dangerLockText(){
 var ms=dangerLockLeftMs();
 if(!ms)return "";
 var s=Math.ceil(ms/1000);
 return "认证已锁定，还剩 "+Math.floor(s/60)+" 分 "+(s%60)
  +" 秒，锁定期间正确密码也不能执行。"}
function dangerIdentity(){
 var g=(typeof currentGroup==="function")?currentGroup():null;
 var ms=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 if(g&&!ms)return{kind:"group",account:g.phone||"",group:g,
  hasPass:!!g.pass,
  verify:function(pw){var ok=!!g.pass&&passVerify(pw,g.pass);if(ok&&pwNeedsUpgrade(g.pass)){g.pass=passHash(pw);save()}return ok}};
 var x=ms||((typeof currentStore==="function")?currentStore():null);
 if(!x)return null;
 return{kind:"merchant",account:x.account||"",store:x,
  hasPass:!!x.passHash&&x.passHash!=="server-verified",
  verify:function(pw){
   var ok=!!x.passHash&&x.passHash!=="server-verified"
    &&merchantPassVerify(String(x.merchantId),pw,x.passHash);
   if(ok&&pwNeedsUpgrade(x.passHash)){x.passHash=merchantPassHash(String(x.merchantId),pw);save()}
   return ok}}}
/* 认证：账号必须与当前登录账号一致，密码按现有哈希校验。
   连续错 5 次锁定 5 分钟（计数/锁定持久化，刷新绕不过）；成功一次清零。 */
function dangerVerifyAuth(account,pw){
 var left=dangerLockLeftMs();
 if(left)return{ok:false,locked:true,msg:dangerLockText()};
 var id=dangerIdentity();
 if(!id||!id.account)return{ok:false,msg:"没找到当前登录账号，先重新登录"};
 if(!id.hasPass)return{ok:false,
  msg:"当前账号还没设置登录密码，先设置登录密码再操作"};
 var acc=typeof normLoginId==="function"?normLoginId(account)
  :String(account||"").replace(/\s+/g,"");
 var a=dangerAuthEnsure();
 if(acc!==id.account||!id.verify(pw||"")){
  a.fails=(a.fails||0)+1;
  if(a.fails>=5){a.lockUntil=Date.now()+5*60000;a.fails=0;
   flushSave();
   return{ok:false,locked:true,
    msg:"账号或密码不对，已连续错 5 次，认证锁定 5 分钟"}}
  flushSave();
  return{ok:false,msg:"账号或密码不对（连续错 "+a.fails+" 次，错 5 次锁定 5 分钟）"}}
 a.fails=0;a.lockUntil=0;flushSave();
 return{ok:true,account:id.account}}
function dangerAuthFieldsHtml(){
 var id=dangerIdentity();
 var lock=dangerLockText();
 return '<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>当前账号</span><input id="dg-account" autocomplete="username" placeholder="输入当前登录账号" aria-label="当前账号"></label>'
  +'<label class="f"><span>账号密码</span><input id="dg-pass" type="password" autocomplete="current-password" placeholder="输入登录密码" aria-label="账号密码"></label></div>'
  +(id&&id.account?'<p class="muted">当前登录账号：'+esc(id.account)+'</p>':"")
  +(lock?'<p style="color:#c0392b" id="dg-lock">'+esc(lock)+'</p>':"")}
function dangerBackupHtml(){
 return '<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:12px">'
  +'<button class="btn" data-act="backup-export">先导出备份（不含会员）</button>'
  +'<label class="switch"><input type="checkbox" id="dg-backup-ok"> 我已备份或不需要备份</label></div>'}
function dangerReadAuth(){
 var acc=(($ ("#dg-account")||{}).value||"");
 var pw=(($ ("#dg-pass")||{}).value||"");
 return dangerVerifyAuth(acc,pw)}
function dangerBackupChecked(){
 return !!(($ ("#dg-backup-ok")||{}).checked)}
function dangerThemeDefault(){
 return{primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",
  border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,
  shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",
  bgOpacity:0.35,bgBlur:0,glassStyle:"frost",glassBlur:18,glassAlpha:58,
  iconShape:"round",iconScale:100,glassBtn:true,glassIcon:true,
  perfMode:"auto",shineFx:true,
  dishHover:{on:true,preset:"rainbow",
   colors:["#ff3b30","#ff9500","#ffcc00","#34c759","#00c7be","#007aff",
    "#5856d6","#af52de","#ff2d55"]}}}
function demoCustomCount(){
 var n=0,t=S.theme||{},d=dangerThemeDefault();
 ["primary","accent","side","bg","border","text","muted"].forEach(function(k){
  if(t[k]&&t[k]!==d[k])n++});
 if(S.brand&&S.brand.textTpl&&S.brand.textTpl!=="none")n++;
 if(S.brand&&S.brand.name==="川香小馆")n++;
 if(S.customLabels&&((S.customLabels.modules
   &&Object.keys(S.customLabels.modules).length)
  ||(S.customLabels.buttons
   &&Object.keys(S.customLabels.buttons).length)))n++;
 return n}
function demoSettingsCount(){
 var n=0;
 if(S.store&&S.store.name==="川香小馆")n++;
 if(S.smsAccount&&(S.smsAccount.balance||S.smsAccount.totalRecharged))n++;
 if(demoArr("applications").some(isDemoApplication))n++;
 return n}
function isDemoApplication(a){
 if(!a)return false;
 var phones=["13800002222","13800003333","13700004444"];
 var names=["川香小馆（总店）","川香小馆（二店）","老街面馆","川香餐饮集团"];
 return phones.indexOf(a.phone)>=0||names.indexOf(a.storeName)>=0
  ||names.indexOf(a.name)>=0}
function demoAuthCount(){
 var cur=(typeof currentStore==="function")?currentStore():null;
 var cg=(typeof currentGroup==="function")?currentGroup():null;
 var n=demoArr("storeAccounts").filter(function(x){
  return isSeedStoreAcct(x)&&(!cur||x.id!==cur.id)&&!storeHasRealAuth(x)}).length;
 n+=demoArr("groups").filter(function(g){
  return isSeedGroup(g)&&(!cg||g.id!==cg.id)&&!g.pass}).length;
 if(cur&&isSeedStoreAcct(cur)&&!cur.license&&!cur.cloudLicense
  &&cur.expire===DEMO_SEED_STORES[cur.id].expire)n++;
 return n}
function demoPeopleCount(){
 var keepName=dangerLoginPersonName();
 var people=(S.comm&&Array.isArray(S.comm.people))?S.comm.people:[];
 return people.filter(function(p){
  return isSeedPerson(p)&&p.name!==keepName}).length}
function demoClearStats(){
 var dl=(S.delivery&&Array.isArray(S.delivery.orders))?S.delivery.orders:[];
 var bk=(S.bakery&&Array.isArray(S.bakery.reservations))?S.bakery.reservations:[];
 var stockRec=demoArr("stockLedger").length+demoArr("purchaseOrders").length
  +demoArr("inboundDocs").length+demoArr("countSheets").length
  +demoArr("transfers").length+demoArr("issueSheets").length
  +demoArr("stockCloses").length+demoArr("semiJobs").length
  +((S.supply&&Array.isArray(S.supply.orders))?S.supply.orders.length:0);
 var logN=demoArr("logs").length+demoArr("accountOps").length
  +((S.sec&&Array.isArray(S.sec.events))?S.sec.events.length:0)
  +demoArr("couponLog").length+demoArr("couponUseLog").length
  +demoArr("couponVerifyLog").length+demoArr("groupBuyLog").length
  +demoArr("callLogs").length+demoArr("inviteLogs").length
  +demoArr("riskLogs").length+demoArr("reclaimLogs").length
  +demoArr("waiterSync").length+demoArr("reviews").length
  +demoArr("douyinQueue").length
  +((S.wechat&&Array.isArray(S.wechat.pushLog))?S.wechat.pushLog.length:0);
 var seedTpl=demoArr("promos").filter(function(x){return DEMO_SEED_PROMOS.indexOf(x.name)>=0}).length
  +demoArr("coupons").filter(function(x){return DEMO_SEED_COUPONS.indexOf(x.name)>=0}).length
  +demoArr("memberPromos").filter(function(x){return DEMO_SEED_MEMBER_PROMOS.indexOf(x.name)>=0}).length;
 return [
  ["演示菜品",demoArr("dishes").filter(isSeedDish).length],
  ["演示桌台",demoArr("tables").filter(isSeedTable).length],
  ["占用桌台（自建桌恢复空闲）",demoArr("tables").filter(function(t){
    return !isSeedTable(t)
     &&(t.status!=="free"||(t.order&&t.order.length)||t.link)}).length],
  ["演示打印机",demoArr("printers").filter(isSeedPrinter).length],
  ["演示人员",demoPeopleCount()],
  ["演示授权（集团/门店/到期）",demoAuthCount()],
  ["演示系统设置（恢复默认）",demoSettingsCount()],
  ["演示自定义设置（恢复默认黑金）",demoCustomCount()],
  ["账单",demoArr("bills").length],
  ["预订",demoArr("reservations").length+bk.length],
  ["挂单",demoArr("holds").length],
  ["排队 / 等位",demoArr("queue").length+demoArr("waitCall").length+demoArr("resWaitlist").length],
  ["演示会员",demoArr("members").filter(isDemoMember).length],
  ["会员流水",demoArr("memberLedger").length],
  ["有库存数量的原料（清零）",demoArr("inventory").filter(function(i){
    return (i.qty||0)>0||(i.loss||0)>0||(i.batches&&i.batches.length)}).length],
  ["库存流水 / 采购验收等记录",stockRec],
  ["外卖订单",dl.length],
  ["交班 / 日结 / 支付记录",demoArr("handovers").length+demoArr("dayCloses").length+demoArr("payRecords").length],
  ["打印队列 / 记录 / 故障",demoArr("printQueue").length+demoArr("printRecords").length+demoArr("printFaults").length],
  ["日志 / 操作记录",logN],
  ["种子活动 / 优惠券模板",seedTpl],
  ["短信演示充值 / 队列",demoArr("smsRecharges").length+demoArr("smsQueue").length],
  ["演示终端",demoArr("terminals").length]]}
function demoClearTotal(){
 return demoClearStats().reduce(function(n,r){return n+r[1]},0)}
/* 演示系统设置恢复默认：支付商户号/密钥、真实对接凭据、用户录音/自定义语音名、
   管理员授权码、市别绑定一律保留；种子店名清掉，用户改过的真实店名/电话/地址保留。 */
function __fsc105971(__fsL105970){
__fsL105970.seedSt=(seed());
if(S.store&&S.store.name==="川香小馆")S.store.name="";
if(S.store){
  if(S.store.joinPoints===100)S.store.joinPoints=100;
  if(S.store.tableQr&&S.store.tableQr.title==="扫码点餐"
   &&S.store.tableQr.template==="blackgold")
   S.store.tableQr=JSON.parse(JSON.stringify(__fsL105970.seedSt.store.tableQr))}
__fsL105970.keepVoice=(null);
}
function __fsc105972(__fsL105970){
if(S.settings&&S.settings.voice){
  __fsL105970.v=(S.settings.voice);
  __fsL105970.keepVoice={recordings:__fsL105970.v.recordings||[],customNames:__fsL105970.v.customNames||{},
   customCats:__fsL105970.v.customCats||{},exportKeys:__fsL105970.v.exportKeys||[],
   activeRecordingId:__fsL105970.v.activeRecordingId||"",
   systemVoiceURI:__fsL105970.v.systemVoiceURI||"",
   systemVoiceName:__fsL105970.v.systemVoiceName||"",
   systemVoiceLang:__fsL105970.v.systemVoiceLang||""}}
__fsL105970.keepSettings=({});
if(S.settings){
  ["serviceLink","serviceMeeting","serviceQr","weatherCity"].forEach(function(k){
   if(S.settings[k])__fsL105970.keepSettings[k]=S.settings[k]})}
S.settings=JSON.parse(JSON.stringify(__fsL105970.seedSt.settings));
Object.keys(__fsL105970.keepSettings).forEach(function(k){S.settings[k]=__fsL105970.keepSettings[k]});
}
function __fsc105973(__fsL105970){
if(__fsL105970.keepVoice)Object.assign(S.settings.voice,__fsL105970.keepVoice);
if(typeof bizSettings==="function"){
  S.settings.biz={openTime:"09:00",closeTime:"22:00",serviceFeePct:0,
   roundMode:"none",autoClearTable:true,autoPrintBill:true,
   defaultPeople:2,defaultDeposit:0,stockWarn:true,reserveRemindMin:120}}
if(S.priceCfg){
  __fsL105970.markets=(S.priceCfg.markets);
  S.priceCfg={decimals:2,activityOn:true,groupOn:true,specOn:true,
   marketOn:false,lunchStart:"10:30",lunchEnd:"14:00",dinnerStart:"17:00",
   dinnerEnd:"21:00",nightStart:"21:00",nightEnd:"02:00",
   packOn:true,packPer:"item",taxRate:0,taxIncluded:true,
   minQtyOn:true,maxQtyOn:true,priceOrder:"activity-market-spec-base",
   memberStack:true,roundPrice:"none",showMemberPrice:true,
   showBasePrice:true};
  if(Array.isArray(__fsL105970.markets)&&__fsL105970.markets.length)S.priceCfg.markets=__fsL105970.markets}
if(S.checkoutCfg){
  __fsL105970.mgr=(S.checkoutCfg.managerCode||"");
  S.checkoutCfg={allowCombo:true,allowSplit:true,allowAA:true,
   allowFree:true,allowCredit:true,allowPoints:true,pointsPerYuan:100,
   pointsMaxPct:50,allowPrepaid:false,allowInvoice:true,
   minDiscount:0,managerCode:__fsL105970.mgr,freeNeedReason:true,creditNeedName:true,
   creditLimit:0,cashRequireReceived:false,defaultPrint:true,
   defaultCopies:1,defaultDrawer:true,roundDefault:"biz",
   serviceFeeBase:"subtotal",
   payMethods:"微信,支付宝,现金,刷卡,签单,挂账,团购验券,会员余额,免单"}}
__fsL105970.cur=((typeof currentStore==="function")?currentStore():null);
__fsL105970.licOn=(!!(__fsL105970.cur&&(__fsL105970.cur.license||__fsL105970.cur.licRequired||__fsL105970.cur.cloudLicense
  ||__fsL105970.cur.cloudLicRequired)));
S.expiryCfg={remind30:true,remind7:true,remind1:true,
  autoDisable:true,graceDays:__fsL105970.licOn?0:(S.expiryCfg?S.expiryCfg.graceDays||0:0)};
S.cleanup={enabled:true,keepDays:30,lastRun:"",lastCount:0};
}
function __fsc105974(__fsL105970){
if(S.wechat&&!S.wechat.miniAppId&&!S.wechat.mpAppId
  &&!S.wechat.miniSecret&&!S.wechat.mpSecret)
  S.wechat={miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",
   tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]};
if(S.douyin&&!S.douyin.appId&&!S.douyin.secret&&!S.douyin.account)
  S.douyin={appId:"",secret:"",account:"",autoPublish:true,
   publishTime:"11:30",template:"{店名} 扫码点餐",autoActivity:true,
   coupon:20,leads:true};
S.smsAccount={balance:0,totalRecharged:0,totalUsed:0};
if(S.backupMail&&!S.backupMail.enabled&&!S.backupMail.email)
  S.backupMail={enabled:false,email:"",freq:"daily",time:"23:30",
   weekday:1,method:"draft",apiUrl:"",openedBy:"",openedAt:"",
   lastSent:"",lastStatus:""}
}
function resetDemoSystemSettings(){var __fsL105970={__this:this,__args:arguments};var __hs=[__fsc105971,__fsc105972,__fsc105973,__fsc105974];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105970);if(__o&&__o.__r)return __o.v}}
/* 演示自定义设置恢复默认黑金：用户上传 logo、自改品牌名保留（不在这里动）。 */
function resetDemoCustomSettings(){
 var brandName=(S.brand&&S.brand.name&&S.brand.name!=="川香小馆")
  ?S.brand.name:"";
 var maint=(S.sysBrand&&S.sysBrand.maint)||"";
 var hqPhone=S.sysBrand?S.sysBrand.hqPhone:undefined,
  hqWechat=S.sysBrand?S.sysBrand.hqWechat:undefined,
  hqQr=S.sysBrand?S.sysBrand.hqQr:undefined;
 S.brand={name:brandName,slogan:"",font:"serif",tone:"elegant",welcome:"",
  textTpl:"none",textTplSize:100,nameSize:27,nameColor:"",style:"default"};
 S.theme=dangerThemeDefault();
 S.customLabels={modules:{},buttons:{}};
 S.topLayout={order:[],sizes:{}};
 S.moduleLayout={order:[],sizes:{},iconSizes:{}};
 S.buttonLayout={order:[],sizes:{},iconSizes:{}};
 S.cardSizes={dish:{},table:{}};
 S.sysBrand={name:"点食成金",sub:"收银点餐系统",maint:maint,
  hqPhone:hqPhone,hqWechat:hqWechat,hqQr:hqQr};
 if(typeof applyTheme==="function")try{applyTheme()}catch(e){}
 if(typeof applyBrand==="function")try{applyBrand()}catch(e){}}
function cleanPrinterRefs(removedIds){
 if(!removedIds.length)return;
 function bad(id){return removedIds.indexOf(id)>=0}
 if(S.printCfg)["defaultFront","defaultKitchen","backupFront",
  "backupKitchen"].forEach(function(k){
   if(bad(S.printCfg[k]))S.printCfg[k]=""});
 if(S.ticketCfg)Object.keys(S.ticketCfg).forEach(function(k){
  var tc=S.ticketCfg[k];
  if(tc&&bad(tc.printerId))tc.printerId=""});
 if(S.delivery&&S.delivery.printer
  &&bad(S.delivery.printer.printerId))
  S.delivery.printer.printerId=""}
function __fsc105976(__fsL105975){
__fsL105975.keep=function keep(id){return __fsL105975.removedIds.indexOf(id)<0};
}
function __fsc105977(__fsL105975){
if(!S.comm||!__fsL105975.removedIds.length)return {__r:1,v:undefined};
__fsL105975.c=(S.comm);
__fsL105975.c.groups=(__fsL105975.c.groups||[]).filter(function(g){
  g.members=(g.members||[]).filter(__fsL105975.keep);
  g.admins=(g.admins||[]).filter(__fsL105975.keep);
  if(!__fsL105975.keep(g.owner))g.owner="me";
  return g.members.length>0||g.id==="gall"});
}
function __fsc105978(__fsL105975){
Object.keys(__fsL105975.c.msgs||{}).forEach(function(k){
  if(k.indexOf("p:")===0&&!__fsL105975.keep(k.slice(2))){delete __fsL105975.c.msgs[k];return}
  __fsL105975.c.msgs[k]=(__fsL105975.c.msgs[k]||[]).filter(function(m){return __fsL105975.keep(m.from)});
  __fsL105975.c.msgs[k].forEach(function(m){
   m.readBy=(m.readBy||[]).filter(__fsL105975.keep);
   m.at=(m.at||[]).filter(__fsL105975.keep)})});
__fsL105975.c.contactGroups=(__fsL105975.c.contactGroups||[]).map(function(g){
  g.members=(g.members||[]).filter(__fsL105975.keep);return g})
  .filter(function(g){return g.members.length>0});
}
function __fsc105979(__fsL105975){
__fsL105975.c.tasks=(__fsL105975.c.tasks||[]).filter(function(t){
  return __fsL105975.keep(t.from)||(t.to||[]).some(__fsL105975.keep)}).map(function(t){
  t.to=(t.to||[]).filter(__fsL105975.keep);
  t.doneBy=(t.doneBy||[]).filter(__fsL105975.keep);return t});
__fsL105975.c.attend=(__fsL105975.c.attend||[]).filter(function(a){return __fsL105975.keep(a.personId)});
__fsL105975.c.approvals=(__fsL105975.c.approvals||[]).filter(function(a){return __fsL105975.keep(a.personId)});
__fsL105975.c.shifts=(__fsL105975.c.shifts||[]).filter(function(a){return __fsL105975.keep(a.personId)})
}
function cleanCommRefs(removedIds){var __fsL105975={__this:this,__args:arguments};__fsL105975.removedIds=removedIds;var __hs=[__fsc105976,__fsc105977,__fsc105978,__fsc105979];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105975);if(__o&&__o.__r)return __o.v}}
