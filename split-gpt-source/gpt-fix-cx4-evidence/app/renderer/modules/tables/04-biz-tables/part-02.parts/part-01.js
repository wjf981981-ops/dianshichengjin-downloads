/* split-deep2: modules/tables/04-biz-tables.js 第802-1580行 (part 2/3), 须按 loader 顺序加载, 函数体逐字未改 */
function handoverRefresh(){
 var st=shiftStats(),ex=handoverExtra();
 var should=ex.reserve+st.cashAmt,diff=handoverCashDiff(st,ex);
 var chk=$("#ho-check");
 if(chk)chk.innerHTML='<div class="cc-row"><span>本班实收'+(st.shiftFrom?"（"+st.shiftFrom+" 交班后）":"")+'</span><b>'+money(st.paid)+'</b></div>'
  +channelRowsHtml(st)
  +'<div class="cc-row"><span>现金实收（'+st.cashN+' 单）</span><b>'+money(st.cashAmt)+'</b></div>'
  +'<div class="cc-row"><span>备用金</span><b>'+money(ex.reserve)+'</b></div>'
  +'<div class="cc-row"><span>现金退款</span><b>'+money(st.cashRefund||0)+'</b></div>'
  +'<div class="cc-row"><span>现金应交（备用金＋现金实收，退款已从实收扣除）</span><b>'+money(should)+'</b></div>'
  +'<div class="cc-row"><span>现金实交</span><b>'+money(ex.counted)+'</b></div>'
  +'<div class="cc-row"><span>现金差额</span><b class="'
  +(Math.abs(diff)<0.005?"cc-diff-ok":"cc-diff-bad")+'">'
  +(Math.abs(diff)<0.005?"对平 "+money(0):(diff>0?"多 ":"少 ")+money(Math.abs(diff)))
  +'</b></div>';
 var pv=$("#ho-preview");
 if(pv){var _ht=handoverText(st,ex).split("\n");
  while(_ht.length&&(_ht[0].trim()===S.store.name||_ht[0].trim()==="交接单"||!_ht[0].trim()))_ht.shift();
  pv.innerHTML=receiptHtml(_ht.join("\n"),"shift");renderQrs()}}
function __fsc107405(__fsL107404){
ensureDayClose();
if(__fsL107404.formal==null)__fsL107404.formal=!!__fsL107404.printIt;
__fsL107404.st=(shiftStats());__fsL107404.ex=(handoverExtra());
__fsL107404._lastHo=(handoversAll().filter(function(h){
   return h.date===today()&&isFormalHandover(h)})[0]);
if(__fsL107404.formal&&__fsL107404._lastHo&&!(__fsL107404.st.orders>0)&&!(Math.abs(__fsL107404.st.paid||0)>0.005)
  &&__fsL107404.ex.counted===__fsL107404._lastHo.counted&&__fsL107404._lastHo.ts
  &&Date.now()-__fsL107404._lastHo.ts<600000){
  toast("刚交过班了，别重复交班（本班还没有新单）");return {__r:1,v:(false)};}
}
function __fsc107406(__fsL107404){
if(window._hoSaveAt&&Date.now()-window._hoSaveAt<2000
  &&window._hoSaveKey===(__fsL107404.formal?"F":"R")+"|"+__fsL107404.st.shiftFrom+"|"+__fsL107404.ex.counted){
  toast("交班正在保存，别重复点");return {__r:1,v:(false)};}
window._hoSaveAt=Date.now();
window._hoSaveKey=(__fsL107404.formal?"F":"R")+"|"+__fsL107404.st.shiftFrom+"|"+__fsL107404.ex.counted;
__fsL107404.text=(handoverText(__fsL107404.st,__fsL107404.ex));
S.handovers.unshift({id:uid("ho"),date:__fsL107404.st.date,time:nowT(),ts:Date.now(),_u:Date.now(),
  formal:!!__fsL107404.formal,recordOnly:!__fsL107404.formal,shiftNo:shiftNoToday(),
  from:__fsL107404.ex.from,to:__fsL107404.ex.to,reserve:__fsL107404.ex.reserve,counted:__fsL107404.ex.counted,
  cashAmt:__fsL107404.st.cashAmt,paid:__fsL107404.st.paid,gross:__fsL107404.st.gross,orders:__fsL107404.st.orders,
  dinePaid:__fsL107404.st.channels?__fsL107404.st.channels.dine.paid:0,fastPaid:__fsL107404.st.channels?__fsL107404.st.channels.fast.paid:0,
  dineOrders:__fsL107404.st.channels?__fsL107404.st.channels.dine.orders:0,fastOrders:__fsL107404.st.channels?__fsL107404.st.channels.fast.orders:0,
  diff:handoverCashDiff(__fsL107404.st,__fsL107404.ex),note:__fsL107404.ex.note,
  cashRefund:__fsL107404.st.cashRefund||0,byCashier:__fsL107404.st.byCashier||[],
  diffReason:__fsL107404.ex.diffReason||"",
  shiftFrom:__fsL107404.st.shiftFrom||""});
archiveOverflow("handovers","handoversArchive",200);
log(__fsL107404.formal?"交班":"交班记录保存（未交班）",
  "本班实收 "+money(__fsL107404.st.paid)+" · 现金 "+money(__fsL107404.st.cashAmt)
  +(__fsL107404.ex.from?" · 交班人 "+__fsL107404.ex.from:"")+(__fsL107404.ex.to?" · 接班人 "+__fsL107404.ex.to:""));
save();
if(__fsL107404.printIt)enqueuePrint("交接单",__fsL107404.text,"前台","",{ticketType:"shift"});
 else toast("交班记录已保存");
return {__r:1,v:(true)};
}
function saveHandover(printIt,formal){var __fsL107404={__this:this,__args:arguments};__fsL107404.printIt=printIt;__fsL107404.formal=formal;var __hs=[__fsc107405,__fsc107406];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107404);if(__o&&__o.__r)return __o.v}}

/* 日结/交班前检查:未结账桌台+挂单;日结须处理完,交班可带到下个班 */
function isBossRole(){
 try{var r=currentRoleName();return r==="集团总经理"||r==="店长"||r==="老板"}
 catch(e){return true}}
function unsettledList(){
 var busy=S.tables.filter(function(t){return t.status==="busy"&&!t.link});
 var _pendSt=["待支付","待查单","已支付未记账","金额异常待核对","单号异常待核对","退款待确认"];
 var payPend=(typeof payRecordsAll==="function"?payRecordsAll()
   :(S.payRecords||[])).filter(function(r){
    return r&&_pendSt.indexOf(r.status)>=0});
 var syncPend=(typeof _syncBusy!=="undefined"&&!!_syncBusy)
  ||(typeof _syncPendingMeta!=="undefined"&&!!_syncPendingMeta)
  ||(typeof _syncRetryTimer!=="undefined"&&!!_syncRetryTimer)
  ||(typeof _syncRetryN!=="undefined"&&_syncRetryN>0);
 return{busy:busy,holds:S.holds||[],payPend:payPend,syncPend:syncPend,
  pendingAmt:busy.reduce(function(s,t){return s+orderTotal(t.order)},0)}}
function unsettledModal(kind){
 var u=unsettledList();
 if(!u.busy.length&&!u.holds.length&&!u.payPend.length&&!u.syncPend)
  return false;
 var isDaily=kind==="daily";
 showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
  +'<p style="font-size:17px">还有 <b>'+u.busy.length+' 桌未结账</b>（待结 '
  +money(u.pendingAmt)+'）、<b>'+u.holds.length+' 单挂单</b>'
  +(u.payPend.length?'、<b>'+u.payPend.length+' 笔支付未完成</b>':"")
  +(u.syncPend?'、<b>云同步未完成</b>':"")+'。</p>'
  +(u.payPend.length?'<p class="muted">未完成支付：'
    +u.payPend.map(function(r){return esc((r.label||"")+" "+r.status
      +" "+(r.outTradeNo||""))}).join("；")
    +"。先到支付记录查单/补单，确认到账或失败再"+(isDaily?"日结":"交班")+"。</p>":"")
  +(u.syncPend?'<p class="muted">云同步还有数据没传完/在重试，等同步完成再'
    +(isDaily?"日结":"交班")+"，免得别机数据后到对不上。</p>":"")
  +(u.busy.length?'<p class="muted">未结桌台：'
    +u.busy.map(function(t){return esc(tableLabel(t))}).join("、")+"</p>":"")
  +(u.holds.length?'<p class="muted">挂单：'
    +u.holds.map(function(h){return esc(h.label||"挂单")}).join("、")+"</p>":"")
  +'<p>'+(isDaily
    ?"日结一天只做一次，晚上打烊才日结。先把未结桌台结账、挂单处理完，再回来点「日结」。"
    :"中午交班不用日结：未结桌台和挂单会带到下个班，不会丢，当天数据累计不清零。确认无误可继续交班。")
  +"</p>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn" data-act="unsettled-go-biz">去处理</button>'
  +(isDaily?"":'<button class="btn pri big" data-act="handover-force">继续交班</button>')
  +"</div>",true);
 return true}
function __fsp107409(__fsL107407){return (window.dscjDb.backupNow((S.settings&&S.settings.dbRetentionDays)||30))}
function __fsp107410(__fsL107407){return (function(r){
    if(r&&r.ok){S.lastAutoBackup={at:new Date().toLocaleString("zh-CN",{hour12:false}),
      file:r.file||"",images:r.images||0,reason:__fsL107407.why};
     log("自动备份",__fsL107407.why+"完成 · "+(r.file||"")+" · 图片"+(r.images||0)+"张");save()}
    else{log("自动备份失败",__fsL107407.why+"："+((r&&r.error)||"未知原因"));
     try{toast(__fsL107407.why+"备份失败："+((r&&r.error)||"未知原因"))}catch(e){}}})}
function __fsp107408(__fsL107407){return (__fsp107409(__fsL107407).then(__fsp107410(__fsL107407)))}
function __fsp107411(__fsL107407){return (function(e){log("自动备份失败",__fsL107407.why+"："+String(e&&e.message||e));
    try{toast(__fsL107407.why+"备份失败："+String(e&&e.message||e))}catch(_e){}})}
function __fsc107412(__fsL107407){
void(__fsp107408(__fsL107407).catch(__fsp107411(__fsL107407)));
return {__r:1,v:(true)};
}
function __fsc107414(__fsL107407){
__fsL107407.why=(__fsL107407.reason||"交班自动备份");
if(!flushSave()){log("自动备份失败",__fsL107407.why+"前数据未保存，备份未做");
  try{toast(__fsL107407.why+"备份失败：数据未保存成功，先处理保存再备份")}catch(e){}
  return {__r:1,v:(false)};}
if(window.dscjDb&&window.dscjDb.backupNow){var __fso107413=__fsc107412(__fsL107407);if(__fso107413&&(__fso107413.__r||__fso107413.__b||__fso107413.__c))return __fso107413;}
try{__fsL107407.payload=(JSON.stringify(backupPayload("handover-auto")));
  localStorage.setItem("dscj_auto_backup",__fsL107407.payload);
  S.lastAutoBackup={at:new Date().toLocaleString("zh-CN",{hour12:false}),bytes:__fsL107407.payload.length,
   reason:__fsL107407.why};
  log("自动备份",__fsL107407.why+"完成 · "+Math.round(__fsL107407.payload.length/1024)+"KB");
  save();return {__r:1,v:(true)};}
 catch(e){log("自动备份失败",__fsL107407.why+"：浏览器存储写不下");
  try{toast(__fsL107407.why+"备份失败：浏览器存储写不下，请导出备份文件")}catch(_e){}
  return {__r:1,v:(false)};}
}
function autoBackupOnHandover(reason){var __fsL107407={__this:this,__args:arguments};__fsL107407.reason=reason;var __hs=[__fsc107414];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107407);if(__o&&__o.__r)return __o.v}}
function dailyModal(){
 ensureDayClose();
 var st=dayStats(today()),lock=dayCloseOf(today());
 if(lock){
  var snap=lock.snapshot||st;
  showModal("<h2>日结报表 · 已锁定</h2>"
   +'<p class="muted" style="margin-top:0">'
   +esc(lock.date)+" "+esc(lock.lockedAt)
   +' 已日结锁定，当天账单不可反结账、退单、退菜，也不能再结新账。</p>'
   +(dayCloseDiffText(lock.date)
     ?'<p style="color:#b42318;font-weight:700">⚠ 对账差异：'
       +esc(dayCloseDiffText(lock.date))+"</p>"
     :(lock.adjustedAt?'<p class="muted">快照已同步（'
       +esc(lock.adjustReason||"改账")+" "+esc(lock.adjustedAt)
       +"），与账单重算一致。</p>":""))
   +receiptHtml(dailyText(snap,lock))
   +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
   +'<button class="btn" data-act="daily-unlock">解锁日结</button>'
   +'<button class="btn pri big" data-act="daily-print">日结</button></div>',true);
  renderQrs();return}
 showModal("<h2>日结 · 锁定报表</h2>"
  +'<p class="muted" style="margin-top:0">核对无误后点「日结」，'
  +'锁定后当天账单不可反结账、退单、退菜，也不能再结新账；解锁后才能改。</p>'
  +receiptHtml(dailyText(st,null))
  +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +'<button class="btn pri big" data-act="daily-lock">日结</button></div>',true);
 renderQrs()}
/* 营业右边：今日营业数据卷轴，默认展开直接看，点标题可卷回 */
var todayBizOpen=true;
function todayBizHtml(){
 var tc=todayCfg();if(!tc.show)return "";
 var st=dayStats(today()),tb=st.bills,rev=st.paid,gross=st.gross;
 var lock=dayCloseOf(today());
 var rows=st.pays.map(function(p){
  var _den=rev+(st.balanceUsed||0)+(st.pointsAmt||0);var pct=(p.name==="挂账新增"||_den<=0)?0:Math.min(100,Math.round(p.amt/_den*1000)/10);
  return '<div class="pay-row'+(p.n?"":" zero")+'"><div class="pay-row-top">'
   +'<i style="background:'+p.color+'"></i><span class="pn">'+esc(p.name)+'</span>'
   +'<span class="pc">'+p.n+' 单</span><span class="pa">'+money(p.amt)+'</span></div>'
   +'<div class="pay-bar"><i style="width:'+pct+'%;background:'+p.color+'"></i></div></div>'}).join("");
 return '<aside class="today-side'+(todayBizOpen?" open":"")
  +'" aria-label="今日营业数据" style="--today-bg:'+tc.bg+';--today-fg:'+tc.fg
  +';--today-scale:'+(tc.scale/100)+'">'
  +'<button type="button" class="ts-head" data-act="today-biz-toggle" aria-expanded="'+(todayBizOpen?"true":"false")+'">'
  +'<span class="ts-title">今日营业数据</span>'
  +'<span class="ts-chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 9 7 7 7-7"/></svg></span></button>'
  +'<div class="ts-body"><div class="ts-body-in">'
  +'<div class="ts-rev"><span>今日营业额</span><b>'+money(gross)+'</b></div>'
  +'<div class="ts-paid"><span>今日实收</span><b>'+money(rev)+'</b></div>'
  +((st.fees||0)>0.005?'<div class="ts-orders"><span>其中费用（服务/餐具等）</span><b>'+money(st.fees)+'</b></div>':"")
  +((st.offs||0)>0.005?'<div class="ts-orders"><span>优惠抵扣</span><b>-'+money(st.offs)+'</b></div>':"")
  +((st.receivableNew||0)>0.005?'<div class="ts-orders"><span>挂账未收</span><b>-'+money(st.receivableNew)+'</b></div>':"")
  +((st.creditRepay||0)>0.005?'<div class="ts-orders"><span>含挂账还款</span><b>+'+money(st.creditRepay)+'</b></div>':"")
  +((st.storedIn||0)>0.005?'<div class="ts-orders"><span>储值/开卡收取（不计实收）</span><b>'+money(st.storedIn)+'</b></div>':"")
  +'<div class="ts-orders"><span>今日订单</span><b>'+tb.length+' 单</b></div>'
  +'<div class="ts-orders"><span>营业中桌台</span><b>'+S.tables.filter(function(t){return t.status==="busy"}).length+" / "+S.tables.length+'</b></div>'
  +'<div class="ts-orders"><span>待到店预订</span><b>'+S.reservations.filter(function(r){return r.status==="待到店"&&r.date===localToday()}).length+' 单</b></div>'
  +'<div class="ts-orders"><span>挂单</span><b>'+S.holds.length+' 单</b></div>'
  +channelSplit(st).map(function(r){return '<div class="ts-orders"><span>'+esc(r[0])+' '+r[1].orders+' 单</span><b>'+money(r[1].paid)+'</b></div>'}).join("")
  +(lock?'<div class="ts-lock">已日结锁定 '+esc(lock.lockedAt)
    +'，当天账单不可反结账 / 退单 / 退菜</div>':"")
  +'<div class="ts-pay-title">支付项目</div><div class="pay-list">'+rows+'</div>'
  +'</div></div><div class="ts-rollbar" aria-hidden="true"></div>'
  +'<div class="ts-actions">'
   +'<button class="dc-shift" data-act="go" data-v="bills">账单</button>'
   +(dayCloseShow()?'<button class="dc-shift" data-act="handover">'+esc(btnLabel("handover"))+'</button>'
   +'<button class="dc-shift" data-act="today-print-pick">'+esc(btnLabel("print"))+'</button>'
   +'<button class="dc-day" data-act="daily-report">'+esc(btnLabel("dayClose"))+'</button>':"")
   +'</div>'
  +'</aside>'}
/* 右下角办会员：营业界面直接开卡，不离开桌台/点菜 */
function joinMemberModal(){
 ensureMemberCfg();
 var st=S.store,url=memberJoinUrl();
 var qr=safeQr(st.qr)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(st.qr))+'" alt="办会员二维码" style="width:168px;height:168px;object-fit:contain">'
  :(url?'<div data-qr="'+esc(url)+'" data-size="168"></div>':"");
 var form='<div class="cols">'
  +'<label class="f"><span>姓名</span><input id="mb-name" placeholder="姓名" autocomplete="off"></label>'
  +'<label class="f"><span>手机号</span><input id="mb-phone" placeholder="手机号" inputmode="tel" autocomplete="off"></label>'
  +'<label class="f"><span>会员等级</span><select id="mb-level" aria-label="会员等级">'+memberLevelsSorted().map(function(l){
    return "<option>"+esc(l.name)+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>生日</span><input id="mb-birthday" type="date" aria-label="生日"></label>'
  +'<label class="f"><span>会员价分组</span><select id="mb-mpgroup" aria-label="会员价分组">'+mpGroupOptions("")+'</select></label>'
  +'<label class="f"><span>卡号</span><input id="mb-card" placeholder="六位数字，不填自动生成（100001起）" autocomplete="off"></label>'
   +commissionFieldHtml("mb-commission")+'<label class="f"><span>性别</span><select id="mb-gender" aria-label="性别"><option>男</option><option>女</option></select></label>'
  +'<label class="f"><span>开卡费（元）</span><input id="mb-cardfee" type="number" min="0" step="0.01" placeholder="0" value="'+((memberLevelsSorted()[0]||{}).cardFee||"")+'"></label>'
   +'<label class="f"><span>支付方式</span><select id="mb-paymethod" aria-label="支付方式">'+payMethodOptionsHtml()+'</select></label>'
  +'<label class="f"><span>地址</span><input id="mb-address" placeholder="地址（可不填）" autocomplete="off"></label>'
  +'<label class="f"><span>备注</span><input id="mb-note" placeholder="备注（可不填）" autocomplete="off"></label>'+'</div>';
 showModal("<h2>办会员</h2>"
  +(qr?'<div class="row" style="align-items:flex-start"><div class="grow">'+form+'</div>'
    +'<div style="text-align:center"><div class="qr-box">'+qr+'</div>'
    +'<div class="muted" style="margin-top:8px">扫码办会员</div></div></div>':form)
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="member-add">办会员 <small>Ctrl+Shift+A</small></button>'
  +'<button class="btn big" disabled title="先办会员，办完才能储值" style="opacity:.45;cursor:not-allowed">去储值（先办会员）</button></div>',!!qr);
 renderQrs();
 var nf=$("#mb-name");if(nf)nf.focus()}
function dualOrderBarHtml(cur){
 if(typeof bizVersion!=="function"||bizVersion()!=="both")return "";
 var busy=(S.tables||[]).filter(function(t){return t.status==="busy"&&!t.link});
 var dineAmt=busy.reduce(function(a,t){return a+orderTotal(t.order||[])},0);
 var fastItems=(S.fastCart||[]).filter(function(i){return i.status!=="returned"});
 var fastQty=fastItems.reduce(function(a,i){return a+(i.qty||0)},0);
 function btn(v,label,info){return '<button class="btn'+(cur===v?" pri":"")+'" data-act="go" data-v="'+v+'" style="flex:1;min-height:48px;font-size:16px;font-weight:800">'+label+' <span style="font-weight:700">'+info+'</span></button>'}
 return '<div class="row" style="gap:10px;margin-bottom:12px">'
  +btn("biz","堂食","营业中 "+busy.length+" 桌 · "+money(dineAmt))
  +btn("fast",fastLabel(),"待结 "+fastQty+" 份 · "+money(orderTotal(S.fastCart||[])))
  +'</div>'}
function modeStripHtml(){
 var m=S.store.mode,brand=esc((S.sysBrand||{}).name||"点食成金");
 var info={
  "中餐":["桌台预订、桌码点餐、客情维护，宴请散客都顺手",
   ''],
  "快餐":["快点快付、出号叫号、挂单取单，高峰不排队",
   '<button class="btn" data-act="go" data-v="holds">挂单</button>'],
  "奶茶":["甜度冰量加料按规格选，叫号取茶不拿错杯",
   '<button class="btn" data-act="go" data-v="holds">挂单</button>'],
  "咖啡":["杯型冷热糖度浓度按规格选，叫号取咖不拿错杯",
   '<button class="btn" data-act="go" data-v="holds">挂单</button>'],
  "火锅":["锅底拼锅、蘸料分类、包间预订，翻台快",
   ''],
  "烧烤":["辣度烤法分类选，桌台点串、打包叫号都行",
   ''],
  "酒吧":["吧台桌台、存酒开瓶、点酒结账一气呵成",
   '<button class="btn" data-act="go" data-v="bills">账单查询</button>'],
  "零售":["快捷收银、会员价、称重计价，出单快",
   '<button class="btn" data-act="go" data-v="members">会员</button><button class="btn" data-act="go" data-v="bills">账单查询</button>'],
  "烘焙":["现烤面包蛋糕、预订取货、称重计价，柜台桌台都行",
   '<button class="btn" data-act="go" data-v="reserve">预订取货</button>'],
  "自助餐":["按人收费、限时计时、超时加收，开台填人数自动入单",
    '<button class="btn" data-act="go" data-v="bills">账单查询</button>'],
  "正餐+快餐":["桌台预订、桌码点餐、快餐叫号，一套全包",
   '']}[m];
 if(!info||!info[1])return"";
 return '<div class="row" style="margin-bottom:14px;justify-content:flex-end">'+info[1]+"</div>"}
/* 会员搜索：手机号（或姓名）搜会员，点选绑定桌台 */
function memberById(id){return S.members.filter(function(m){return m.id===id})[0]}
/* 大数据: 会员不全装内存时搜索查本地数据库索引, 命中合并进缓存再选 */
function bigMemberMerge(rows){if(!rows||!rows.length)return;
 var have={};S.members.forEach(function(m){have[m.id]=m});
 rows.forEach(function(r){if(r&&r.id&&!have[r.id]){S.members.push(r);have[r.id]=r}})}
function bigMemberSearchDb(q){try{
  if(window.dscjDb&&window.dscjDb.bigSearch){
   var r=window.dscjDb.bigSearch(testMode?"pcpos_test_v1":"pcpos_v1",q,50);
   if(r&&r.ok)bigMemberMerge(r.rows)}}catch(e){}}
function __fsc107419(__fsL107415){
if(__fsL107415.m.name.indexOf(__fsL107415.__up.q)>=0)return {__r:1,v:(true)};
if(__fsL107415.m.cardNo&&__fsL107415.m.cardNo.toLowerCase().indexOf(__fsL107415.__up.q.toLowerCase())>=0)return {__r:1,v:(true)};
if(__fsL107415.__up.qd.length<3)return {__r:1,v:(false)};
__fsL107415.pd=(String(__fsL107415.m.phone||"").replace(/\D/g,""));
if(String(__fsL107415.m.phone||"").indexOf("*")<0)
   return {__r:1,v:(__fsL107415.pd.indexOf(__fsL107415.__up.qd)===0||__fsL107415.pd.slice(-__fsL107415.__up.qd.length)===__fsL107415.__up.qd)};
__fsL107415.head=(__fsL107415.pd.slice(0,3));__fsL107415.tail=(__fsL107415.pd.slice(-4));
}
function __fsc107420(__fsL107415){
return {__r:1,v:((__fsL107415.__up.qd.length<=3&&__fsL107415.head.indexOf(__fsL107415.__up.qd)===0)
   ||(__fsL107415.__up.qd.length===4&&__fsL107415.tail===__fsL107415.__up.qd)
   ||(__fsL107415.__up.qd.length>=7&&__fsL107415.head===__fsL107415.__up.qd.slice(0,3)&&__fsL107415.tail===__fsL107415.__up.qd.slice(-4)))};
}
function __fsd107418(Lup,__this,__args,m){var __fsL107415={__up:Lup,__this:__this,__args:__args};__fsL107415.m=m;var __hs=[__fsc107419,__fsc107420];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107415);if(__o&&__o.__r)return __o.v}}
function __fsp107417(__fsL107415){return (function (m){return __fsd107418(__fsL107415,this,arguments,m)})}
function __fsp107416(__fsL107415){return ((S.members).filter(__fsp107417(__fsL107415)))}
function __fsc107421(__fsL107415){
__fsL107415.q=String(__fsL107415.q||"").trim();
if(!__fsL107415.q)return {__r:1,v:([])};
bigMemberSearchDb(__fsL107415.q);
__fsL107415.qd=(__fsL107415.q.replace(/\D/g,""));
return {__r:1,v:(__fsp107416(__fsL107415).slice((0),(6)))};
}
function memberSearch(q){var __fsL107415={__this:this,__args:arguments};__fsL107415.q=q;var __hs=[__fsc107421];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107415);if(__o&&__o.__r)return __o.v}}
function memInfo(m){return esc(m.name)+" · "+esc(m.level)+" · "+esc(maskPhone(m.phone))
 +(m.cardNo?" · 卡号 "+esc(m.cardNo):"")
 +" · 余额 "+money(m.balance)+" · 积分 "+m.points}
function memResultsHtml(ctx){
 var q=memQ[ctx]||"";
 if(!q.trim())return"";
 var list=memberSearch(q);
 if(!list.length)return '<div class="mem-res"><span class="muted">暂无会员</span></div>';
 return '<div class="mem-res">'+list.map(function(m){
  return '<button data-act="mem-pick" data-ctx="'+ctx+'" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level)+'</span><span>'+esc(maskPhone(m.phone))
   +(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+"</span>"
   +'<span class="muted">余额 '+money(m.balance)+" · 积分 "+m.points+"</span></button>"}).join("")+"</div>"}
function __fsc107423(__fsL107422){
if(!__fsL107422.m)return {__r:1,v:("")};
__fsL107422.list=((__fsL107422.m.coupons||[]).filter(function(c){return !c.used&&c.status!=="已使用"&&c.status!=="已过期"}));
__fsL107422.extra=((__fsL107422.m.coupon&&!__fsL107422.m.coupon.used)?[__fsL107422.m.coupon]:[]);
__fsL107422._seenMC=({});__fsL107422.all=(__fsL107422.extra.concat(__fsL107422.list).filter(function(c){
  var _k=c.id||"";if(_k&&__fsL107422._seenMC[_k])return false;if(_k)__fsL107422._seenMC[_k]=1;return true}));
if(!__fsL107422.all.length)return {__r:1,v:('<div class="mem-coupons"><span class="muted">优惠券：暂无可用券</span></div>')};
}
function __fsc107424(__fsL107422){
return {__r:1,v:('<div class="mem-coupons"><span class="muted">优惠券 '+__fsL107422.all.length+' 张：</span>'
  +__fsL107422.all.map(function(c){
   return '<span class="mem-coupon-chip">'+esc(c.name||("满"+(c.threshold||0)+"减"+(c.amount||0)))
    +(c.amount?" · "+c.amount:"")+(c.expireAt||c.exp?" · 至"+esc(c.expireAt||c.exp):"")+'</span>'}).join("")+"</div>")};
}
function memberCouponsHtml(m){var __fsL107422={__this:this,__args:arguments};__fsL107422.m=m;var __hs=[__fsc107423,__fsc107424];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107422);if(__o&&__o.__r)return __o.v}}
function __fsc107426(__fsL107425){
__fsL107425._tb=((typeof curTable!=="undefined"&&curTable)?tableById(curTable):null);
__fsL107425._off=(__fsL107425.ctx==="co"?!!(typeof co!=="undefined"&&co&&co.noMemberPrice):!!(__fsL107425._tb&&__fsL107425._tb.noMemberPrice));
__fsL107425._coupons=((__fsL107425.m.coupons||[]).filter(function(c){return !c.used&&c.status!=="已使用"&&c.status!=="已过期"}));
if(__fsL107425.m.coupon&&!__fsL107425.m.coupon.used&&!__fsL107425._coupons.some(function(c){return c.id===__fsL107425.m.coupon.id}))__fsL107425._coupons=[__fsL107425.m.coupon].concat(__fsL107425._coupons);
}
function __fsc107427(__fsL107425){
return {__r:1,v:('<div class="mem-box"><div class="mem-box-head"><b>'+esc(__fsL107425.m.name)+'</b>'
    +'<span>'+esc(maskPhone(__fsL107425.m.phone))+'</span><span class="badge b-res">'+esc(__fsL107425.m.level)+'</span>'
    +(__fsL107425.ctx==="co"?'<span>'+(__fsL107425.m.cardNo?"卡号 "+esc(__fsL107425.m.cardNo)+" · ":"")+"余额 "+money(__fsL107425.m.balance)+" · 积分 "+(__fsL107425.m.points||0)+'</span>':"")
    +'<button class="btn mem-exit" data-act="mem-clear" data-ctx="'+__fsL107425.ctx+'">退出登录</button></div>'
    +(__fsL107425.ctx==="co"?"":'<div class="mem-box-info">'+(__fsL107425.m.cardNo?"卡号 "+esc(__fsL107425.m.cardNo)+" · ":"")
    +"余额 "+money(__fsL107425.m.balance)+" · 积分 "+(__fsL107425.m.points||0)+"</div>")
    +'<div class="mem-box-btns">'
    +'<button class="btn" data-act="mem-box-coupons" data-ctx="'+__fsL107425.ctx+'" data-id="'+__fsL107425.m.id+'">优惠券<small>'
    +(__fsL107425._coupons.length?"可使用 "+__fsL107425._coupons.length+" 张":"暂无可用券")+'</small></button>'
    +'<button class="btn" data-act="mem-box-points" data-ctx="'+__fsL107425.ctx+'" data-id="'+__fsL107425.m.id+'">积分<small>'
    +((__fsL107425.m.points||0)>0?"可抵扣 · "+__fsL107425.m.points+" 分":"0 分")+'</small></button>'
    +'<button class="btn'+(__fsL107425._off?" on":"")+'" data-act="mem-box-price" data-ctx="'+__fsL107425.ctx+'" data-id="'+__fsL107425.m.id+'">'
    +(__fsL107425._off?"恢复会员价":"取消会员价")+'<small>'+(__fsL107425._off?(__fsL107425.ctx==="co"?"本单已取消":"本桌已取消"):(__fsL107425.ctx==="co"?"本单按原价":"本桌按原价"))+'</small></button>'
    +'</div>'
    +(__fsL107425.ctx==="co"?'<label class="switch" style="display:flex;margin-top:10px;white-space:nowrap;align-items:center;gap:8px"><input type="checkbox" id="co-use-balance"> 用会员余额抵扣 <small>5</small></label>':"")
    +'<div id="memBoxDetail-'+__fsL107425.ctx+'" style="display:none;margin-top:8px"></div>'
    +(__fsL107425._same.length?'<div class="mem-res"><span class="muted">同手机号其他卡，点一下直接换卡：</span>'
     +__fsL107425._same.map(function(x){
      return '<button data-act="mem-pick" data-ctx="'+__fsL107425.ctx+'" data-id="'+x.id+'"><b>'+esc(x.name)
       +'</b><span class="badge b-res">'+esc(x.level)+'</span><span>'+esc(maskPhone(x.phone))
       +(x.cardNo?" · 卡号 "+esc(x.cardNo):"")+"</span>"
       +'<span class="muted">余额 '+money(x.balance)+" · 积分 "+x.points+"</span></button>"}).join("")+"</div>":"")
    +'</div>')};
}
function __fsc107429(__fsL107425){
__fsL107425._same=(__fsL107425.m.phone?S.members.filter(function(x){
   return x.id!==__fsL107425.m.id&&x.phone===__fsL107425.m.phone}):[]);
if(__fsL107425.ctx==="table"||__fsL107425.ctx==="co"){var __fso107428=__fsc107426(__fsL107425);if(!__fso107428)__fso107428=__fsc107427(__fsL107425);if(__fso107428&&(__fso107428.__r||__fso107428.__b||__fso107428.__c))return __fso107428;}
return {__r:1,v:('<div class="row"><span class="mem-tag">会员</span>'
  +'<span class="mem-sel"><b>'+memInfo(__fsL107425.m)+"</b></span>"
  +'<span class="grow"></span><button class="btn" data-act="mem-clear" data-ctx="'+__fsL107425.ctx+'">取消选择</button></div>'
   +memberCouponsHtml(__fsL107425.m)
  +(__fsL107425._same.length?'<div class="mem-res"><span class="muted">同手机号其他卡，点一下直接换卡：</span>'
   +__fsL107425._same.map(function(x){
    return '<button data-act="mem-pick" data-ctx="'+__fsL107425.ctx+'" data-id="'+x.id+'"><b>'+esc(x.name)
     +'</b><span class="badge b-res">'+esc(x.level)+'</span><span>'+esc(maskPhone(x.phone))
     +(x.cardNo?" · 卡号 "+esc(x.cardNo):"")+"</span>"
     +'<span class="muted">余额 '+money(x.balance)+" · 积分 "+x.points+"</span></button>"}).join("")+"</div>":""))};
}
function __fsc107431(__fsL107425){
__fsL107425.m=(__fsL107425.selId?memberById(__fsL107425.selId):null);
if(__fsL107425.m){var __fso107430=__fsc107429(__fsL107425);if(__fso107430&&(__fso107430.__r||__fso107430.__b||__fso107430.__c))return __fso107430;}
return {__r:1,v:('<div class="row"><span class="mem-tag">选会员</span>'
  +'<input data-mem-q="'+__fsL107425.ctx+'" inputmode="tel" autocomplete="off" placeholder="选会员手机号" aria-label="选会员手机号" value="'+esc(memQ[__fsL107425.ctx]||"")+'">'
  +'</div><div id="memRes-'+__fsL107425.ctx+'">'+memResultsHtml(__fsL107425.ctx)+"</div>")};
}
function memBarInner(ctx,selId){var __fsL107425={__this:this,__args:arguments};__fsL107425.ctx=ctx;__fsL107425.selId=selId;var __hs=[__fsc107431];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107425);if(__o&&__o.__r)return __o.v}}
function memBarHtml(ctx,selId){
 return '<div class="mem-bar'+(selId?" mem-selected":"")+'" id="memBar-'+ctx+'">'+memBarInner(ctx,selId)+"</div>"}
/* 并台/联台：联台成员 link 指向主桌，订单/人数/押金都在主桌 */
function linkMembers(t){if(!t||!t.id)return[];
 return S.tables.filter(function(x){return x.link===t.id})}
function fmtOpenedAt(v,date){if(!v)return"";var t=String(v);
 if(/T/.test(t)){var d=new Date(t);if(!isNaN(d.getTime()))
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"
   +String(d.getDate()).padStart(2,"0")+" "
   +String(d.getHours()).padStart(2,"0")+":"
   +String(d.getMinutes()).padStart(2,"0")}
 if(/^\d{4}-\d{2}-\d{2}/.test(t))return t.slice(0,16).replace("T"," ");
 return (date?date+" ":"")+t.slice(0,5)}
function tableLabel(t){var ms=linkMembers(t);
 return t.name+(ms.length?"+"+ms.map(function(x){return x.name}).join("+"):"")}
function tableMemberOwners(t){
 if(!t)return[];
 if(Array.isArray(t.memberOwners)&&t.memberOwners.length)
  return t.memberOwners.filter(function(o){return o&&o.memberId})
   .map(function(o){return{memberId:o.memberId,tableName:o.tableName||t.name||"",
    amt:Math.round((+o.amt||0)*100)/100}});
 return t.memberId?[{memberId:t.memberId,tableName:t.name||"",
  amt:Math.round(orderTotal(t.order||[])*100)/100}]:[]}
