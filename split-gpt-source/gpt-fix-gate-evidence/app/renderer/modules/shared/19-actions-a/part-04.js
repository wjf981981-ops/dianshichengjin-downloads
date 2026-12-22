/* split-deep2: modules/shared/19-actions-a.js 第2189-2630行 (part 4/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 执行清除（认证已在确认窗完成）；正式营业后直接调用被拒。 */
function __fsc105981(__fsL105980){
if(!canClearDemoData()){toast("当前职务没有清除演示数据的权限");return {__r:1,v:(-1)};}
if(S.formalBiz){toast("已正式营业，不能再清除演示数据");return {__r:1,v:(-1)};}
__fsL105980.total=(demoClearTotal());
S.dishes=demoArr("dishes").filter(function(d){return !isSeedDish(d)});
__fsL105980.usedCats=({});
S.dishes.forEach(function(d){__fsL105980.usedCats[d.cat]=1});
S.cats=demoArr("cats").filter(function(c){
  return DEMO_SEED_CATS.indexOf(c)<0||__fsL105980.usedCats[c]});
S.tables=demoArr("tables").filter(function(t){return !isSeedTable(t)});
S.tables.forEach(function(t){
  t.status="free";t.order=[];t.people=0;t.deposit=0;t.waiter="";
  t.openedAt="";t.openedAtISO="";t.memberId="";t.member="";t.link="";
  t.paidAt="";t.prebillAt="";t.prebillSig="";t.reserveId="";
  t.reservationId=""});
__fsL105980.usedAreas=({});__fsL105980.usedTypes=({});
S.tables.forEach(function(t){__fsL105980.usedAreas[t.area]=1;__fsL105980.usedTypes[t.type]=1});
S.areas=demoArr("areas").filter(function(a){
  return DEMO_SEED_AREAS.indexOf(a)<0||__fsL105980.usedAreas[a]});
S.types=demoArr("types").filter(function(t){
  return DEMO_SEED_TYPES.indexOf(t.name)<0||__fsL105980.usedTypes[t.name]});
__fsL105980.removedPrinters=(demoArr("printers").filter(isSeedPrinter)
  .map(function(p){return p.id}));
S.printers=demoArr("printers").filter(function(p){return !isSeedPrinter(p)});
cleanPrinterRefs(__fsL105980.removedPrinters);
if(S.comm&&Array.isArray(S.comm.people)){
  __fsL105980.keepName=(dangerLoginPersonName());
  __fsL105980.removedPeople=(S.comm.people.filter(function(p){
   return isSeedPerson(p)&&p.name!==__fsL105980.keepName}).map(function(p){return p.id}));
  S.comm.people=S.comm.people.filter(function(p){
   return __fsL105980.removedPeople.indexOf(p.id)<0});
  if(!S.comm.people.some(function(p){return p.id==="me"}))
   S.comm.people.unshift({id:"me",name:__fsL105980.keepName||"罗夏",nick:__fsL105980.keepName||"罗夏",
    store:"",dept:"",title:currentRoleName(),phone:"",sign:"",avatar:"",
    color:"#141519",online:true,admin:true});
  cleanCommRefs(__fsL105980.removedPeople)}
__fsL105980.cur=((typeof currentStore==="function")?currentStore():null);
__fsL105980.cg=((typeof currentGroup==="function")?currentGroup():null);
}
function __fsc105982(__fsL105980){
S.storeAccounts=demoArr("storeAccounts").filter(function(x){
  if(!isSeedStoreAcct(x))return true;
  if(__fsL105980.cur&&x.id===__fsL105980.cur.id)return true;
  return storeHasRealAuth(x)});
S.groups=demoArr("groups").filter(function(g){
  if(!isSeedGroup(g))return true;
  if(__fsL105980.cg&&g.id===__fsL105980.cg.id)return true;
  return !!g.pass});
__fsL105980.groupIds=({});
S.groups.forEach(function(g){__fsL105980.groupIds[g.id]=1});
}
function __fsc105983(__fsL105980){
S.storeAccounts.forEach(function(x){
  if(x.groupId&&!__fsL105980.groupIds[x.groupId])x.groupId="";
  if(isSeedStoreAcct(x)&&__fsL105980.cur&&x.id===__fsL105980.cur.id
   &&!x.license&&!x.cloudLicense
   &&x.expire===DEMO_SEED_STORES[x.id].expire){
   x.expire="";x.remindLoggedFor="";x.autoDisabledFor=""}});
S.groups.forEach(function(g){
  if(g.syncStores)Object.keys(g.syncStores).forEach(function(k){
   if(Array.isArray(g.syncStores[k]))
    g.syncStores[k]=g.syncStores[k].filter(function(id){
     return S.storeAccounts.some(function(x){return x.id===id})})})});
if(!S.storeAccounts.some(function(x){return x.id===S.currentStoreId}))
  S.currentStoreId=__fsL105980.cur?__fsL105980.cur.id:(S.storeAccounts[0]||{}).id;
}
function __fsc105984(__fsL105980){
if(S.account&&S.account.role==="group"
  &&!S.groups.some(function(g){return g.id===S.account.groupId}))
  S.account={role:"merchant",groupId:""};
S.applications=demoArr("applications").filter(function(a){
  return !isDemoApplication(a)});
["bills","holds","queue","waitCall","resWaitlist","reservations","memberLedger",
  "logs","accountOps","terminals","waiterSync","printQueue","printRecords",
  "printFaults","handovers","handoversArchive","dayCloses","dayLockedDates","payRecords","payRecordsArchive","logsArchive","couponLog","couponUseLog",
  "couponVerifyLog","groupBuyLog","callLogs","inviteLogs","riskLogs",
  "reclaimLogs","reserveTasks","reviews","douyinQueue","fastCart",
  "stockLedger","purchaseOrders","inboundDocs","countSheets","transfers",
  "issueSheets","stockCloses","semiJobs","smsQueue","smsRecharges"
 ].forEach(function(k){S[k]=[]});
if(S.delivery&&typeof S.delivery==="object"){S.delivery.orders=[];S.delivery.seq=1}
if(S.bakery&&typeof S.bakery==="object"){S.bakery.reservations=[];S.bakery.batches=[]}
if(S.supply&&typeof S.supply==="object")S.supply.orders=[];
if(S.wechat&&typeof S.wechat==="object")S.wechat.pushLog=[];
}
function __fsc105985(__fsL105980){
if(S.sec&&typeof S.sec==="object")S.sec.events=[];
if(S.gap2&&typeof S.gap2==="object")
  ["locks","shopCards","giftPacks","splitTables","transferDish","cold",
   "marinate","blindRecords","freezeRecords"].forEach(function(k){S.gap2[k]=[]});
if(S.gap2&&typeof S.gap2==="object")S.gap2.credit={};
if(S.gap3&&typeof S.gap3==="object")
  ["reviews","stallOrders","banquetSplit"].forEach(function(k){S.gap3[k]=[]});
if(S.assetStock&&typeof S.assetStock==="object")
  Object.keys(S.assetStock).forEach(function(k){S.assetStock[k]=0});
S.stockOpening={};
S.members=demoArr("members").filter(function(m){return !isDemoMember(m)});
__fsL105980.seedCustIds=(["cf1","cf2","cf3"]);
__fsL105980.seedCustPhones=(["13800002222","139****6666","13700004444","13500001111",
  "13600002222","13700003333","13800004444","13900005555","13100006666","13200007777"]);
S.custFiles=demoArr("custFiles").filter(function(c){
  return __fsL105980.seedCustIds.indexOf(c.id)<0&&__fsL105980.seedCustPhones.indexOf(c.phone)<0});
}
function __fsc105986(__fsL105980){
S.salesTargets=demoArr("salesTargets").filter(function(x){
  return !(x.name==="小王"&&x.target===30000)
   &&!(x.name==="小李"&&x.target===25000)
   &&!(x.name==="小张"&&x.target===20000)});
demoArr("inventory").forEach(function(i){
  i.qty=0;i.loss=0;i.batches=[];i.expire=""});
S.promos=demoArr("promos").filter(function(x){return DEMO_SEED_PROMOS.indexOf(x.name)<0});
S.promos.forEach(function(x){x.used=0;x.claimed=0;x.revenue=0;x.sold=0;
  x.discountTotal=0;x.todayUsed=0;x.todayDate=""});
S.coupons=demoArr("coupons").filter(function(x){return DEMO_SEED_COUPONS.indexOf(x.name)<0});
S.coupons.forEach(function(x){x.issued=0;x.used=0});
S.memberPromos=demoArr("memberPromos").filter(function(x){
  return DEMO_SEED_MEMBER_PROMOS.indexOf(x.name)<0});
resetDemoSystemSettings();
resetDemoCustomSettings();
if(!S.seq||typeof S.seq!=="object")S.seq={};
S.seq.bill=1001;
S.seq.queue=1;
S.seq.hold=1;
S.seq.waitCall=1;
S.demoFillV1=true;
S._demoClearedV1=1;
S._mktSeeded=1;
S._mktSeeded2=1;
S._seedPromoOffV1=1;
S._stockSeeded=1;
S.reserveV2Seeded=true;
if(typeof curTable!=="undefined")curTable=null;
if(!__fsL105980.noAudit)dangerAuditAdd("一键清除演示数据",__fsL105980.account,__fsL105980.total);
return {__r:1,v:(__fsL105980.total)};
}
function executeClearDemo(account,noAudit){var __fsL105980={__this:this,__args:arguments};__fsL105980.account=account;__fsL105980.noAudit=noAudit;var __hs=[__fsc105981,__fsc105982,__fsc105983,__fsc105984,__fsc105985,__fsc105986];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105980);if(__o&&__o.__r)return __o.v}}
function demoClearConfirm(){
 if(!canClearDemoData()){toast("当前职务没有清除演示数据的权限");return}
 if(S.formalBiz){toast("已正式营业，不能再清除演示数据");return}
 var rows=demoClearStats();
 var total=rows.reduce(function(n,r){return n+r[1]},0);
 showModal('<h2>一键清除演示数据？</h2>'
  +'<p>将清除以下演示 / 测试数据，共 <b>'+total+'</b> 条：</p>'
  +'<div style="line-height:1.9;max-height:38vh;overflow:auto">'
  +rows.map(function(r){return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:3px 0"><span>'+esc(r[0])+'</span><b>'+r[1]+'</b></div>'}).join("")
  +'</div>'
  +'<p style="margin-top:12px">演示菜品、演示桌台、演示打印机、演示人员、演示授权会删掉，演示系统设置和演示自定义设置恢复默认（黑金）。</p>'
  +'<p><b>保留：</b>用户自建的菜品、桌台、打印机、人员，真实会员，账号授权、真实凭据和自己改的店名/logo/录音。</p>'
  +'<p class="muted">注意：已营业的真实账单、预订和库存数量也会被清掉，不能恢复。怕误删，先导出备份再清。</p>'
  +dangerBackupHtml()
  +dangerAuthFieldsHtml()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="demo-clear-do">确认清除演示数据</button></div>',true)}
function doClearDemoData(){
 if(!dangerBackupChecked()){toast("先勾选「我已备份或不需要备份」");return 0}
 var auth=dangerReadAuth();
 if(!auth.ok){toast(auth.msg);return 0}
 var total=executeClearDemo(auth.account);
 if(total<0)return 0;
 closeModal();flushSave();render();
 toast("演示数据已清除，共 "+total+" 条；自建菜品桌台打印机人员、真实会员和授权都保留");
 return total}
/* ---------- 正式营业 ---------- */
function executeFormal(account,clearFirst){
 if(!canClearDemoData()){toast("当前职务没有正式营业的权限");return false}
 if(S.formalBiz){toast("已经正式营业");return false}
 var cleared=0;
 if(clearFirst){
  cleared=executeClearDemo(account,true);
  if(cleared<0)return false}
 S.formalBiz=true;
 S.formalBizAt=localToday()+" "+nowT();
 S.afterFullReset=false;
 dangerAuditAdd(clearFirst?"先清除演示数据并正式营业":"正式营业",
  account,cleared);
 return true}
function formalBizConfirm(){
 if(!canClearDemoData()){toast("当前职务没有正式营业的权限");return}
 if(S.formalBiz){toast("已经正式营业");return}
 var total=demoClearTotal();
 var h='<h2>正式营业？</h2>'
  +'<p>正式营业后，「一键清除演示数据」「正式营业」「恢复演示数据」按钮都会隐藏，刷新、重开、升级后也不再出现，不能再清演示数据。</p>';
 if(total>0){
  h+='<p style="color:#c0392b"><b>还有 '+total+' 条演示数据没清。</b>直接正式营业会把演示数据留下来一起营业。</p>'
   +dangerBackupHtml()
   +dangerAuthFieldsHtml()
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn" data-act="formal-direct-do">直接正式营业</button>'
   +'<button class="btn pri big" data-act="formal-clear-do">先清除演示数据并正式营业</button></div>'}
 else{
  h+='<p>演示数据已清完。确认正式营业吗？</p>'
   +dangerAuthFieldsHtml()
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="formal-direct-do">确认正式营业</button></div>'}
 showModal(h,true)}
function doFormalBiz(clearFirst){
 if(clearFirst&&!dangerBackupChecked()){
  toast("先勾选「我已备份或不需要备份」");return false}
 var auth=dangerReadAuth();
 if(!auth.ok){toast(auth.msg);return false}
 if(!executeFormal(auth.account,clearFirst))return false;
 closeModal();flushSave();render();
 toast("已正式营业，清除演示数据按钮已隐藏");
 return true}
/* ---------- 完全重置 / 恢复演示数据 ---------- */
function dangerPreservedShell(){
 var cur=(typeof currentStore==="function")?currentStore():null;
 var cg=(typeof currentGroup==="function")?currentGroup():null;
 return{store:cur?JSON.parse(JSON.stringify(cur)):null,
  group:cg?JSON.parse(JSON.stringify(cg)):null,
  account:S.account?JSON.parse(JSON.stringify(S.account)):null,
  currentStoreId:S.currentStoreId,
  audit:dangerAuditEnsure().slice(),
  dangerAuth:JSON.parse(JSON.stringify(dangerAuthEnsure())),
  seedLoginReset:S._seedLoginResetV1||1,
  rev:S._rev||0,role:(S.sec&&S.sec.role)||""}}
function dangerRestoreShell(keep,ns,keepAllGroupStores){
 if(keep.store){
  var idx=-1;
  ns.storeAccounts.forEach(function(x,i){if(x.id===keep.store.id)idx=i});
  if(idx>=0)ns.storeAccounts[idx]=keep.store;
  else if(keepAllGroupStores)ns.storeAccounts.unshift(keep.store);
  else ns.storeAccounts=[keep.store];
  ns.currentStoreId=keep.store.id}
 if(keep.group){
  var gi=-1;
  ns.groups.forEach(function(g,i){if(g.id===keep.group.id)gi=i});
  if(gi>=0)ns.groups[gi]=keep.group;
  else ns.groups.unshift(keep.group)}
 ns.account=keep.account||{role:"merchant",groupId:""};
 if(ns.account.role==="group"
  &&!ns.groups.some(function(g){return g.id===ns.account.groupId}))
  ns.account={role:"merchant",groupId:""};
 ns.dangerAudit=keep.audit;
 ns.dangerAuth=keep.dangerAuth;
 ns._seedLoginResetV1=keep.seedLoginReset;
 ns._rev=keep.rev;
 if(keep.role){if(!ns.sec)ns.sec={};ns.sec.role=keep.role}
 return ns}
function executeFullReset(account){
 if(!canClearDemoData()){toast("当前职务没有完全重置的权限");return false}
 var keep=dangerPreservedShell();
 var ns=seed();
 /* 空白初始：业务数据全空，系统/自定义恢复默认黑金，店名空白 */
 ["dishes","cats","tables","areas","types","printers","members","bills",
  "holds","queue","fastCart","memberLedger","coupons","promos","inventory",
  "reservations","logs","terminals","accountOps","applications",
  "memberPromos","custFiles","salesTargets","handovers","handoversArchive","dayCloses","dayLockedDates",
  "payRecords","payRecordsArchive","logsArchive","printQueue","printRecords","printFaults","waiterSync",
  "stockLedger","purchaseOrders","inboundDocs","countSheets","transfers",
  "issueSheets","stockCloses","semiJobs","smsQueue","smsRecharges",
  "douyinQueue","waitCall","resWaitlist","couponLog","couponUseLog",
  "couponVerifyLog","groupBuyLog","callLogs","inviteLogs","riskLogs",
  "reclaimLogs","reserveTasks","reviews"].forEach(function(k){ns[k]=[]});
 ns.store={name:"",phone:"",address:"",mode:"正餐+快餐",slogan:"",logo:"",
  qr:"",memberLink:"",orderLink:"",joinPoints:100,joinCoupon:10,
  joinCouponThreshold:50,
  tableQr:{template:"blackgold",size:"standard",title:"扫码点餐",sub:"",
   showSlogan:false,showPerk:true,showPhone:false}};
 ns.smsAccount={balance:0,totalRecharged:0,totalUsed:0};
 ns.wechat={miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",
  tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]};
 ns.douyin={appId:"",secret:"",account:"",autoPublish:true,
  publishTime:"11:30",template:"{店名} 扫码点餐",autoActivity:true,
  coupon:20,leads:true};
 ns.groups=[];ns.storeAccounts=[];
 ns.seq={bill:1001,queue:1,hold:1,waitCall:1};
 var loginName=keep.store
  ?((keep.store.profile&&keep.store.profile.name)
   ||keep.store.contact||keep.store.ownerName||"罗夏"):"罗夏";
 ns.comm={people:[{id:"me",name:loginName,nick:loginName,store:"",dept:"",
   title:"集团总经理",phone:"",sign:"",avatar:"",color:"#141519",
   online:true,admin:true}],
  groups:[{id:"gall",name:"集团全员群",kind:"all",members:["me"],
   owner:"me",admins:[],notice:"",pinned:""}],
  msgs:{},contactGroups:[],tasks:[],attend:[],approvals:[],shifts:[]};
 ns.formalBiz=false;ns.formalBizAt="";
 ns.afterFullReset=true;
 ns._demoClearedV1=1;ns.demoFillV1=true;ns._mktSeeded=1;ns._mktSeeded2=1;
 ns._seedPromoOffV1=1;ns._stockSeeded=1;ns.reserveV2Seeded=true;
 S=dangerRestoreShell(keep,ns,false);
 /* 当前登录门店若是种子演示店：保留登录壳，清演示到期（真实授权不动） */
 var cur=(typeof currentStore==="function")?currentStore():null;
 if(cur&&isSeedStoreAcct(cur)&&!cur.license&&!cur.cloudLicense
  &&cur.expire===DEMO_SEED_STORES[cur.id].expire){
  cur.expire="";cur.remindLoggedFor="";cur.autoDisabledFor=""}
 if(cur&&cur.groupId
  &&!S.groups.some(function(g){return g.id===cur.groupId}))
  cur.groupId="";
 resetDemoCustomSettings();
 if(typeof curTable!=="undefined")curTable=null;
 dangerAuditAdd("完全重置",account,0);
 return true}
function fullResetConfirm(){
 if(!canClearDemoData()){toast("当前职务没有完全重置的权限");return}
 showModal('<h2>完全重置？</h2>'
  +'<p style="color:#c0392b"><b>本机全部业务数据、会员、菜品、桌台、打印机、人员、系统设置、自定义设置都会清掉，恢复空白，不能恢复。</b></p>'
  +'<p>真实授权、登录账号密码和当前会话保留，不会被清掉。怕误删，先导出备份。</p>'
  +'<p>重置后会出现「恢复演示数据」按钮，这是唯一能恢复演示数据的路。</p>'
  +dangerBackupHtml()
  +'<label class="f" style="margin-top:12px"><span>输入文字：我已经了解必须重置系统</span>'
  +'<input id="dg-phrase" placeholder="我已经了解必须重置系统" aria-label="输入确认文字"></label>'
  +dangerAuthFieldsHtml()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="full-reset-do">确认完全重置</button></div>',true)}
function doFullReset(){
 if(!dangerBackupChecked()){toast("先勾选「我已备份或不需要备份」");return false}
 var phrase=(($ ("#dg-phrase")||{}).value||"");
 if(phrase!=="我已经了解必须重置系统"){
  toast("输入文字不对，要原样输入：我已经了解必须重置系统");return false}
 var auth=dangerReadAuth();
 if(!auth.ok){toast(auth.msg);return false}
 if(!executeFullReset(auth.account))return false;
 closeModal();flushSave();render();
 toast("已完全重置，恢复演示数据按钮已出现");
 return true}
function __fsc105988(__fsL105987){
if(!canClearDemoData()){toast("当前职务没有恢复演示数据的权限");return {__r:1,v:(false)};}
if(S.formalBiz){toast("已正式营业，不能恢复演示数据");return {__r:1,v:(false)};}
if(!S.afterFullReset){
  toast("恢复演示数据只能在完全重置后使用");return {__r:1,v:(false)};}
__fsL105987.keep=(dangerPreservedShell());
__fsL105987.ns=(seed());
__fsL105987.ns.formalBiz=false;
__fsL105987.ns.formalBizAt="";
__fsL105987.ns.afterFullReset=false;
S=dangerRestoreShell(__fsL105987.keep,__fsL105987.ns,true);
if(typeof ensureMarketingCfg==="function")try{ensureMarketingCfg()}catch(e){}
if(typeof ensureStockCfg==="function")try{ensureStockCfg()}catch(e){}
if(typeof ensureReserveCfg==="function")try{ensureReserveCfg()}catch(e){}
if(typeof fillReportsMembers==="function")try{fillReportsMembers()}catch(e){}
}
function __fsc105989(__fsL105987){
if(typeof cxEnsure==="function")try{cxEnsure()}catch(e){}
resetDemoCustomSettings();
if(S.store&&!S.store.name)S.store.name="川香小馆";
if(typeof curTable!=="undefined")curTable=null;
dangerAuditAdd("恢复演示数据",__fsL105987.account,
  demoArr("dishes").length+demoArr("tables").length);
return {__r:1,v:(true)};
}
function executeRestoreDemo(account){var __fsL105987={__this:this,__args:arguments};__fsL105987.account=account;var __hs=[__fsc105988,__fsc105989];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105987);if(__o&&__o.__r)return __o.v}}
function restoreDemoConfirm(){
 if(!canClearDemoData()){toast("当前职务没有恢复演示数据的权限");return}
 if(S.formalBiz){toast("已正式营业，不能恢复演示数据");return}
 if(!S.afterFullReset){
  toast("恢复演示数据只能在完全重置后使用");return}
 showModal('<h2>恢复演示数据？</h2>'
  +'<p>把完整演示数据装回来：演示菜品、桌台、打印机、人员、会员、账单、预订、库存、日志、演示授权门店，系统与自定义恢复默认。</p>'
  +'<p>真实授权和当前登录保留，不被演示数据覆盖。恢复后「恢复演示数据」按钮消失。</p>'
  +dangerAuthFieldsHtml()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="demo-restore-do">确认恢复演示数据</button></div>',true)}
function doRestoreDemo(){
 var auth=dangerReadAuth();
 if(!auth.ok){toast(auth.msg);return false}
 if(!executeRestoreDemo(auth.account))return false;
 closeModal();flushSave();render();
 toast("演示数据已恢复");
 return true}
/* 数据与备份卡：状态行 + 四个危险按钮 + 最近审计记录 */
function dangerCardHtml(){
 var can=canClearDemoData();
 var h='<p style="margin:10px 0"><b>当前状态：'+dangerStatusText()+'</b>'
  +(S.formalBiz&&S.formalBizAt?' <span class="muted">（'+esc(S.formalBizAt)+'）</span>':"")
  +'</p>';
 if(can){
  h+='<div class="row" style="flex-wrap:wrap;gap:10px">';
  if(!S.formalBiz){
   h+='<button class="btn danger" data-act="demo-clear">一键清除演示数据</button>'
    +'<button class="btn pri" data-act="formal-biz">正式营业</button>';
   if(S.afterFullReset)
    h+='<button class="btn" data-act="demo-restore">恢复演示数据</button>'}
  h+='<button class="btn danger" data-act="full-reset">完全重置</button>'
   +'</div>';
  var audit=dangerAuditEnsure().slice(0,5);
  if(audit.length){
   h+='<div style="margin-top:12px"><b>最近操作记录</b>'
    +audit.map(function(a){
      return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:4px 0">'
       +'<span>'+esc(a.t)+' · '+esc(a.op)+'</span>'
       +'<span class="muted">'+esc(a.account||"")
       +(a.count?' · 清除 '+a.count+' 条':"")+'</span></div>'}).join("")
    +'</div>'}}
 return h}


/* 数据库卡：系统设置数据安全，真路径/大小/图片数/最近备份/立即备份/打开文件夹/保留天数 */
var _brandUnlocked=false;
function brandLocked(){return !_brandUnlocked}
function brandLockAttr(){return brandLocked()?' disabled style="opacity:.55;background:#eee"':''}
function liteMode(){return !!(S.settings&&S.settings.liteMode)}
var LITE_VIEWS=["home","biz","fast","bills","members","store","system","printers"];
function liteAllowed(v){return !liteMode()||LITE_VIEWS.indexOf(v)>=0}
/* 安卓版优化（老公2026-12-21）：集团/预订等高级模块安卓默认不显示，
   首页点「＋」可逐个恢复，恢复后不再自动隐藏；电脑版不受影响。
   安卓同时关动画/阴影/模糊特效，低端机更流畅。 */
function isAndroidApp(){try{return /Android/i.test(navigator.userAgent)&&!window.electronAPI}catch(e){return false}}
/* 同行安卓端只留门店高频：营业/快餐/外卖/会员/店面/库存/报表/客服/设备/打印/系统；
   集团总部、预订配套、等位、营销/小程序装修、财务、人员配置等安卓默认隐藏（老公2026-12-21等位也去掉） */
var ANDROID_HIDE_DEFAULT=[["group","集团管理"],["reserve","预订"],["call","等位"],["smart","智能中心"],
 ["monitor","网络监控"],["chat","通讯中心"],["security","安全防护"],["apply","申请开通"],
 ["marketing","营销活动"],["miniapp","小程序"],["finance","财务"],["people","人员"],["tools","工具"]];
function androidHideSeed(){
 if(!isAndroidApp()||!S)return;
 var m=menuHiddenMap();if(!Array.isArray(m.tile))m.tile=[];
 /* v2补种：已种过v1的安卓只补等位，不把用户已恢复的其他模块重新隐藏 */
 var list=!S._androidHideSeeded?ANDROID_HIDE_DEFAULT
  :((S._androidHideSeededV||1)<2?[["call","等位"]]:[]);
 if(!list.length)return;
 list.forEach(function(x){
  if(m.tile.indexOf(x[0])<0)m.tile.push(x[0]);
  S.menuHiddenLabels["tile|"+x[0]]=x[1]});
 S._androidHideSeeded=true;S._androidHideSeededV=2;
 try{flushSave()}catch(e){}}
function dbCardHtml(){
 var days=(S.settings&&S.settings.dbRetentionDays)||30;
 return '<div class="card" id="dbCard"><h3>数据库</h3>'
  +'<div id="dbInfoBox"><p class="muted">正在读取数据库信息…</p></div>'
  +'<div class="row" style="margin-top:12px;gap:12px">'
  +'<button class="btn pri big grow" style="font-size:19px;padding:16px" data-act="db-backup-now">立即备份</button>'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="backup-export">导出备份</button>'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="db-open-folder">打开数据文件夹</button></div>'
  +'<div class="row" style="margin-top:12px;gap:12px">'
  +'<button class="btn danger big grow" style="font-size:19px;padding:16px" data-act="db-restore-list">恢复备份</button>'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="db-cleanup-images">清理没用的图片</button></div>'
  +'<p class="muted">清理没用的图片：只删 7 天前存下、现在没有任何菜品/头像/店标在用的图片，在用的和刚换下的不动。</p>'
  +'<div class="row" style="margin-top:12px;gap:12px">'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="cloud-backup-up">云备份</button>'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="cloud-backup-restore">云恢复最新备份</button></div>'
  +'<div class="row" style="margin-top:12px;align-items:end">'
  +'<label class="f" style="margin:0"><span>备份保留天数</span>'
  +'<input id="db-retention" type="number" min="1" max="365" value="'+days+'" style="width:110px"></label>'
  +'<button class="btn big" data-act="db-retention-save">保存保留天数</button>'
  +'</div></div>'}
function dbFmtSize(n){n=+n||0;
 if(n>=1073741824)return (n/1073741824).toFixed(2)+" GB";
 if(n>=1048576)return (n/1048576).toFixed(2)+" MB";
 if(n>=1024)return (n/1024).toFixed(1)+" KB";return n+" B"}
function __fsp105991(__fsL105990){return (window.dscjDb.info().then(function(r){
  var b=document.getElementById("dbInfoBox");if(!b)return;
  if(!r||!r.ok){b.innerHTML='<p class="muted">数据库没打开：'
   +esc((r&&r.error)||"未知原因")+'。数据暂存浏览器存储，建议重启软件再看。</p>';return}
  var last=r.lastBackup?String(r.lastBackup).replace("T"," ").slice(0,19)
   :(r.backups&&r.backups.length?r.backups[r.backups.length-1]:"还没备份过");
  b.innerHTML='<div class="cols">'
   +'<div><div class="muted">数据库位置</div><b style="word-break:break-all">'+esc(r.dbPath)+'</b></div>'
   +'<div><div class="muted">数据库大小</div><b>'+dbFmtSize(r.size)+'</b></div>'
   +'<div><div class="muted">图片</div><b>'+(r.imgCount||0)+' 张（'+dbFmtSize(r.imgSize)+'）</b>'
   +(r.missingImages?'<div style="color:#c93b32;font-weight:800">有 '+r.missingImages+' 张图片文件丢了，菜品/店标图会显示不出来，请从备份恢复图片</div>':'')+'</div>'
   +'<div><div class="muted">最近备份</div><b>'+esc(last)+'</b></div>'
   +'<div><div class="muted">备份文件</div><b>'+((r.backups||[]).length)+' 份</b>'
   +'<div class="muted" style="word-break:break-all">'+esc(r.backupDir||"")+'</div></div>'
   +'</div>'}))}
function __fsp105992(__fsL105990){return (function(e){
  var b=document.getElementById("dbInfoBox");
  if(b)b.innerHTML='<p class="muted">读取数据库信息失败：'+esc(String(e&&e.message||e))+'</p>'})}
function __fsc105993(__fsL105990){
__fsL105990.box=(document.getElementById("dbInfoBox"));
if(!__fsL105990.box)return {__r:1,v:undefined};
if(!(window.dscjDb&&window.dscjDb.info)){
  __fsL105990.box.innerHTML='<p class="muted">当前是浏览器/安卓版，没有本地数据库文件；电脑版程序数据库在 D:\\点石成金数据\\点石成金.db（没有D盘时在数据文件夹里），装电脑版程序后这里显示真实路径、大小和备份。</p>';
  return {__r:1,v:undefined};}
void(__fsp105991(__fsL105990).catch(__fsp105992(__fsL105990)));
}
function dbInfoFill(){var __fsL105990={__this:this,__args:arguments};var __hs=[__fsc105993];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105990);if(__o&&__o.__r)return __o.v}}
