/* split-deep2: modules/tables/04-biz-tables.js 第2-801行 (part 1/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 04-biz-tables.js：营业桌台/日结交班/烘焙（原 index.html 12027-13770 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 营业：桌台 ---------- */
/* 桌台卡圆形标识：按界面语言出字（单字/缩写），不再其他语言还留中文单字 */
var SHAPE_I18N={
 "散台":{tw:"散",en:"T",ja:"卓",ko:"테"},
 "圆桌":{tw:"圓",en:"R",ja:"円",ko:"원"},
 "包间":{tw:"包",en:"RM",ja:"個",ko:"룸"},
 "卡座":{tw:"卡",en:"B",ja:"ブ",ko:"부"},
 "吧台":{tw:"吧",en:"BAR",ja:"バ",ko:"바"},
 "雅间":{tw:"雅",en:"VIP",ja:"雅",ko:"프"},
 "长桌":{tw:"長",en:"L",ja:"長",ko:"긴"},
 "方桌":{tw:"方",en:"SQ",ja:"四",ko:"사"},
 "户外":{tw:"戶",en:"OUT",ja:"外",ko:"야"},
 "露台":{tw:"露",en:"TER",ja:"露",ko:"테"},
 "大厅":{tw:"廳",en:"HALL",ja:"席",ko:"홀"},
 "大厅桌":{tw:"廳",en:"HALL",ja:"席",ko:"홀"},
 "桌":{tw:"桌",en:"T",ja:"卓",ko:"테"}};
var SHAPE_CHAR_I18N={
 "散":{tw:"散",en:"T",ja:"卓",ko:"테"},"圆":{tw:"圓",en:"R",ja:"円",ko:"원"},
 "包":{tw:"包",en:"RM",ja:"個",ko:"룸"},"卡":{tw:"卡",en:"B",ja:"ブ",ko:"부"},
 "吧":{tw:"吧",en:"BAR",ja:"バ",ko:"바"},"雅":{tw:"雅",en:"VIP",ja:"雅",ko:"프"},
 "桌":{tw:"桌",en:"T",ja:"卓",ko:"테"},"长":{tw:"長",en:"L",ja:"長",ko:"긴"},
 "方":{tw:"方",en:"SQ",ja:"四",ko:"사"},"户":{tw:"戶",en:"OUT",ja:"外",ko:"야"},
 "露":{tw:"露",en:"TER",ja:"露",ko:"테"},"厅":{tw:"廳",en:"HALL",ja:"席",ko:"홀"}};
function brandSealChar(name){
 var lang=(typeof S!=="undefined"&&S.uiLang)||"zh";
 if(!name||name==="点石成金"||name==="点食成金")
  return {zh:"点",tw:"點",en:"M",ja:"点",ko:"점"}[lang]||"点";
 return name.charAt(0)}
function shapeOf(t){
 var type=(t&&t.type)||"桌",lang=(typeof S!=="undefined"&&S.uiLang)||"zh";
 if(lang==="zh")return type.charAt(0);
 var m=SHAPE_I18N[type]||SHAPE_CHAR_I18N[type.charAt(0)];
 if(m&&m[lang])return m[lang];
 if(lang==="tw")return typeof toTraditional==="function"?toTraditional(type).charAt(0):type.charAt(0);
 if(lang==="ja")return type.charAt(0);
 return lang==="ko"?"테":"T"}
function shapeHtml(t){
 var v=shapeOf(t),n=v.length;
 var fs=n<=1?"":n===2?' style="font-size:19px"':n===3?' style="font-size:15px;letter-spacing:.02em"'
  :' style="font-size:12.5px;letter-spacing:.02em"';
 return '<div class="shape"'+fs+' aria-label="'+esc((t&&t.type)||"桌")+'">'+esc(v)+"</div>"}
/* 店名块：颜色/文字色/大小/宽度在系统设置-自定义系统里改，默认与系统背景同米色 */
function heroCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.hero)S.theme.hero={};
 var c=S.theme.hero;
 if(c.show===undefined)c.show=false;
 if(!/^#[0-9a-f]{6}$/i.test(c.bg||""))c.bg="#F5EFE6";
 if(!/^#[0-9a-f]{6}$/i.test(c.fg||""))c.fg="#191b20";
 c.scale=Math.min(150,Math.max(50,parseInt(c.scale,10)||100));
 c.w=Math.min(100,Math.max(40,parseInt(c.w,10)||100));
 return c}
function heroFixContrast(c){
 var lb=hexLum(c.bg),lf=hexLum(c.fg);
 var ratio=(Math.max(lb,lf)+0.05)/(Math.min(lb,lf)+0.05);
 if(ratio>=4.5)return false;
 c.fg=lb<0.3?"#f5f1e6":"#191b20";return true}
/* 店名营业额模块：放在营业里，打开营业（桌台页）先看到店名与今日营业情况 */
function storeHero(){
 var hc=heroCfg();
 if(hc.show===false)return "";
 return '<div class="hero" style="--hero-bg:'+hc.bg+';--hero-fg:'+hc.fg
  +';--hero-scale:'+(hc.scale/100)+';width:'+hc.w+'%">'
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v">'+S.tables.filter(function(t){return t.status==="busy"}).length+" / "+S.tables.length+'</div><div class="l">营业中桌台</div></div>'
  +'<div><div class="v">'+S.reservations.filter(function(r){return r.status==="待到店"&&r.date===localToday()}).length+' 单</div><div class="l">待到店预订</div></div>'
  +'<div><div class="v'+(S.holds.length?" hold-v":"")+'">'+S.holds.length+' 单</div><div class="l">挂单</div></div>'
  +"</div></div>"}
/* ---------- 日结 / 交班 ---------- */
function ensureDayClose(){
 if(!Array.isArray(S.dayCloses))S.dayCloses=[];
 /* 锁定日期集合永不截断: dayCloses只留最近400条快照, 锁定判断认这个集合,
    否则超400条后最早日结被删, 历史账单失去锁定可被退改(审计51) */
 if(!Array.isArray(S.dayLockedDates))S.dayLockedDates=[];
 S.dayCloses.forEach(function(x){if(x&&x.date&&S.dayLockedDates.indexOf(x.date)<0)
  S.dayLockedDates.push(x.date)});
 if(!Array.isArray(S.handovers))S.handovers=[];
 if(!S.settings)S.settings={};
 if(S.settings.dayCloseShow===undefined)S.settings.dayCloseShow=true;
 if(!S.settings.dayCloseMode)S.settings.dayCloseMode="manual";
 if(!S.settings.dayCloseTime)S.settings.dayCloseTime="23:30";
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(S.settings.bizDayCutoff||""))S.settings.bizDayCutoff="00:00"}
function dayCloseShow(){ensureDayClose();return S.settings.dayCloseShow!==false}
function lockDayClose(auto,date){
 ensureDayClose();
 date=date||today();
 if(dayCloseOf(date))return dayCloseOf(date);
 if(isDayLocked(date))return{date:date,archived:true};
 var st=dayStats(date),snap={};
 Object.keys(st).forEach(function(k){if(k!=="bills")snap[k]=st[k]});
 var rec={id:uid("dc"),date:date,lockedAt:nowT(),auto:!!auto,snapshot:snap};
 S.dayCloses.unshift(rec);S.dayCloses=S.dayCloses.slice(0,400);
 if(S.dayLockedDates.indexOf(date)<0)S.dayLockedDates.push(date);
 log(auto?"自动日结锁定":"日结锁定",
  date+" 营业额 "+money(st.gross)+" 实收 "+money(st.paid)+" "+st.orders+" 单");
 save();return rec}
function checkAutoDayClose(){
 ensureDayClose();
 if(S.settings.dayCloseMode!=="auto")return;
 var now=new Date(),closeT=S.settings.dayCloseTime||"23:30";
 /* 营业日 D 的关闭时刻：日结时间在日切之后为 D 当天，否则为 D 次日凌晨。
    从当前营业日往前找最近已到关闭时刻且未锁的营业日补锁，关机错过也能补。 */
 /* 回看92天补锁关机漏结的营业日; 只锁有账单/还款/储值活动的已结束营业日:
    空日不锁(不生成空日结)、当前营业日永不锁(防00:01等早时间提前锁当日全天不能结账) */
 var due=[],_act={};
 /* 72h长跑: 活动日集合按数据指纹缓存(条数+末条id+营业日), 没变不重扫
    全部账单/会员流水; due/未结判断仍每轮算, 补锁时机不变 */
 var _dcKey=[bizToday(),(S.bills||[]).length,
  S.bills&&S.bills.length?S.bills[S.bills.length-1].id:"",
  (S.memberLedger||[]).length,(S.memberLedgerArchive||[]).length,
  S.memberLedger&&S.memberLedger.length?S.memberLedger[S.memberLedger.length-1].id:"",
  creditRepayList().length].join("|");
 if(checkAutoDayClose._dcScanCache&&checkAutoDayClose._dcScanCache.key===_dcKey)
  _act=checkAutoDayClose._dcScanCache.act;
 else{(S.bills||[]).forEach(function(b){_act[billBizDate(b)]=1});
  creditRepayList().forEach(function(r){_act[r.bizDate]=1});
  try{allMemberLedger().forEach(function(x){
    if(x.type==="储值"||x.type==="开卡费")
     _act[String(x.time||x.date||"").slice(0,10)]=1})}catch(e){}
  checkAutoDayClose._dcScanCache={key:_dcKey,act:_act}}
 for(var back=0;back<92;back++){
  var base=new Date(now);base.setDate(base.getDate()-back);
  var d=bizDateOf(base);if(dayCloseOf(d)||due.indexOf(d)>=0)continue;
  var parts=d.split("-"),cp=closeT.split(":");
  var closeAt=new Date(+parts[0],+parts[1]-1,+parts[2],+cp[0],+cp[1]);
  /* 日结时间<=日切顺延次日: 相等时营业日已切换, 锁的应是上一营业日 */
  if(closeT<=bizDayCutoff())closeAt.setDate(closeAt.getDate()+1);
  if(now<closeAt)continue;
  if(d>=bizToday())continue; /* 当前/未来营业日不锁, 次日营业日切换后再补锁 */
  if(!_act[d])continue; /* 空日不锁 */
  due.push(d)}
 if(!due.length)return;
 /* 同手动日结口径: 未结桌/挂单/未完成支付/云同步未完成任一存在都不自动锁,
    否则锁后结不了账/别机数据后到对不上; 处理完下轮(30秒)自动补锁 */
 var u=unsettledList();
 if(u.busy.length||u.holds.length||u.payPend.length||u.syncPend){
  var _why=[];
  if(u.busy.length)_why.push(u.busy.length+" 桌未结账");
  if(u.holds.length)_why.push(u.holds.length+" 单挂单");
  if(u.payPend.length)_why.push(u.payPend.length+" 笔支付未完成（"
   +u.payPend.map(function(r){return (r.label||"")+" "+r.status+" "
     +(r.outTradeNo||"")}).join("；")+"）");
  if(u.syncPend)_why.push("云同步未完成");
  var wk=today()+"|"+_why.join("|");
  if(window._autoDcWarn!==wk){window._autoDcWarn=wk;
   log("自动日结暂缓","还有 "+_why.join("、")+"，未自动锁定 "
    +due.join("、")+"，处理完自动补锁");
   toast("自动日结暂缓：还有 "+_why.join("、")+"，处理完会自动补锁")}
  return}
 due.sort(); /* 从最早漏结日开始补锁 */
 due.forEach(function(d){lockDayClose(true,d)});
 toast("已自动日结锁定 "+due.join("、")+" 报表，实收 "
  +money(dayStats(due[due.length-1]).paid));
 if(!$("#mask").classList.contains("show"))render()}
function dayCloseOf(date){ensureDayClose();
 return S.dayCloses.filter(function(x){return x.date===date})[0]||null}
function isDayLocked(date){ensureDayClose();
 return S.dayLockedDates.indexOf(date)>=0||!!dayCloseOf(date)}
/* T513/T532 日结快照与账单重算对账(按分): 老板退已锁单后同步快照,
   其它改账/导入造成的脱节在日结弹窗/日报/月报/日结交班表显式标差异 */
function dayCloseDiff(date){
 var lock=dayCloseOf(date);if(!lock||!lock.snapshot)return null;
 var sn=lock.snapshot,cur=dayStats(date);
 var dPaid=decRound((cur.paid||0)-(sn.paid||0),2),
  dGross=decRound((cur.gross||0)-(sn.gross||0),2),
  dCash=decRound((cur.cashAmt||0)-(sn.cashAmt||0),2),
  dOrders=(cur.orders||0)-(sn.orders||0);
 if(!dPaid&&!dGross&&!dCash&&!dOrders)return null;
 return{date:date,lock:lock,snapPaid:decRound(sn.paid||0,2),
  curPaid:decRound(cur.paid||0,2),diffPaid:dPaid,
  snapGross:decRound(sn.gross||0,2),curGross:decRound(cur.gross||0,2),
  diffGross:dGross,diffCash:dCash,diffOrders:dOrders}}
function dayCloseDiffText(date){
 var d=dayCloseDiff(date);if(!d)return "";
 return date+" 日结快照实收 "+money(d.snapPaid)+" 与账单重算实收 "
  +money(d.curPaid)+" 差 "+(d.diffPaid>0?"+":"")+money(d.diffPaid)
  +"（营业额差 "+(d.diffGross>0?"+":"")+money(d.diffGross)
  +"，订单差 "+d.diffOrders+" 单），请解锁日结核对后重新日结"}
function syncDayCloseSnapshot(date,reason){
 var lock=dayCloseOf(date);if(!lock)return null;
 var before=dayCloseDiff(date);if(!before)return lock;
 var st=dayStats(date),snap={};
 Object.keys(st).forEach(function(k){if(k!=="bills")snap[k]=st[k]});
 lock.prevSnapshot={paid:before.snapPaid,gross:before.snapGross,
  orders:(lock.snapshot||{}).orders||0};
 lock.snapshot=snap;lock.adjustedAt=nowT();
 lock.adjustReason=reason||"已锁日改账后同步";
 log("日结快照同步",date+" "+lock.adjustReason+"：实收 "
  +money(before.snapPaid)+" → "+money(before.curPaid)
  +"（差 "+(before.diffPaid>0?"+":"")+money(before.diffPaid)+"）");
 return lock}
function lockedDiffNote(){
 try{var ds=(S.dayCloses||[]).filter(function(x){
   return typeof repInRange!=="function"||repInRange(x.date)})
  .map(function(x){return dayCloseDiffText(x.date)}).filter(Boolean);
  return ds.length?"⚠ 对账差异："+ds.join("；")
   :"已日结日期快照与账单重算对账一致（按分）。"}catch(e){return ""}}
/* ---------- 挂账应收化：挂账不是实收，是应收 ----------
   bill.creditAmt=挂账总额 creditPaid=已还款 creditSettled=已结清
   bill.paid 只记真收到/已抵扣的钱（订金抵扣计入，挂账不计）；
   还款流水 S.creditPayments 按还款日/班次进实收与交班现金。 */
function isCreditMethod(m){return m==="签单"||m==="挂账"}
function creditAmtOf(b){
 if(!b)return 0;
 if(b.creditAmt!=null)return Math.round((b.creditAmt||0)*100)/100;
 if(Array.isArray(b.comboPays)&&b.comboPays.length)
  return Math.round(b.comboPays.filter(function(x){return isCreditMethod(x.method)})
   .reduce(function(a,x){return a+(x.amount||0)},0)*100)/100;
 if(isCreditMethod(b.method))
  return Math.round(((b.payable!=null?b.payable:b.paid)||0)*100)/100;
 return 0}
/* 挂账还款日：账单 creditDue 优先；没有按挂账日+账期天数（设置 creditDueDays，默认30天） */
function creditDueDays(){
 var d=S.settings&&parseInt(S.settings.creditDueDays,10);
 return d>0&&d<=365?d:30}
function creditDueOf(b){
 if(!b)return "";
 if(b.creditDue)return b.creditDue;
 var base=String(b.date||"").slice(0,10);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(base))return "";
 var dt=new Date(base+"T00:00:00");dt.setDate(dt.getDate()+creditDueDays());
 return dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0")
  +"-"+String(dt.getDate()).padStart(2,"0")}
function creditOverdueDays(b){
 var due=creditDueOf(b);if(!due||creditOwedOf(b)<=0)return 0;
 var ms=new Date(localToday()+"T00:00:00")-new Date(due+"T00:00:00");
 return ms>0?Math.round(ms/86400000):0}
function creditOwedOf(b){
 if(!b||b.voided)return 0;
 if(b.creditSettled)return 0;
 return Math.max(0,Math.round((creditAmtOf(b)-(b.creditPaid||0))*100)/100)}
function creditNormalizeBills(){
 if(!Array.isArray(S.bills))return;
 /* 全系统一口径：任何页面算实收前先归一化，bill.paid 不含签单挂账
    （挂账单列应收 creditAmt/creditOwedOf）。幂等：creditAmt 落定后不再扣。 */
 S.bills.forEach(function(b){
  if(b.creditAmt==null){
   var ca=creditAmtOf(b);
   if(ca>0){b.creditAmt=ca;b.creditPaid=b.creditPaid||0;
    if(b.creditSettled)b.creditPaid=ca;
    else b.paid=Math.max(0,Math.round(((b.paid||0)-ca+(b.creditPaid||0))*100)/100)}
   else b.creditAmt=0}
  if((b.depositUsed||0)>0&&!b._depInPaid&&!b.voided){
   b.paid=Math.round(((b.paid||0)+b.depositUsed)*100)/100;b._depInPaid=1}
  /* 会员余额消费计入实收/营业额(充值时不计、消费时计, 不重复):
     旧单 paid 不含 balUsed 的补上剩余余额部分(已退部分 _rbBal 不补),
     全额余额单支付方式标「会员余额」不再误标微信/显示0 */
  if((b.balUsed||0)>0&&!b._balInPaid){
   if(!b.voided)b.paid=Math.round(((b.paid||0)
    +Math.max(0,(b.balUsed||0)-(b._rbBal||0)))*100)/100;
   if(!b.voided&&!(b.payable>0.005)&&!isCreditMethod(b.method)
    &&b.method!=="组合支付")b.method="会员余额";
   b._balInPaid=1}
  /* 多机还款流水并集对账: 两机各还一遍时 creditPaid 封顶挂账额, 超还部分标记待核
     (钱已实收两遍不能静默吞, 老板按 creditOverpaid 找客人/收银核对) */
  var _reps=(S.creditPayments||[]).filter(function(r){return r.billId===b.id});
  if(_reps.length&&(b.creditAmt||0)>0){
   var _sum=Math.round(_reps.reduce(function(a,r){return a+(r.amount||0)},0)*100)/100;
   var _cap=Math.min(b.creditAmt,_sum);
   if(_cap>(b.creditPaid||0))b.creditPaid=_cap;
   if(_sum>b.creditAmt+0.001)
    b.creditOverpaid=Math.round((_sum-b.creditAmt)*100)/100;
   else if(b.creditOverpaid)delete b.creditOverpaid;
   b.creditSettled=creditOwedOf(b)<=0.001}
  /* 并发合并后 creditPaid 可能超挂账额(两台各还全额): 封顶+标记超还待核,
     不能让已还>挂账把应收算成负数 */
  if((b.creditAmt||0)>0&&!b.creditDue&&creditDueOf(b))b.creditDue=creditDueOf(b);
  if((b.creditAmt||0)>0&&(b.creditPaid||0)>b.creditAmt+0.001){
   if(!b.creditOverpaid)
    b.creditOverpaid=Math.round((b.creditPaid-b.creditAmt)*100)/100;
   b.creditPaid=b.creditAmt;b.creditSettled=true}})}
function creditRepayList(){if(!Array.isArray(S.creditPayments))S.creditPayments=[];return S.creditPayments}
/* 挂账还款落账：写 creditPaid/creditSettled 释放额度，流水进当日实收/交班 */
function __fsc4875(L){
creditNormalizeBills();
L.b=((S.bills||[]).filter(function(x){return x.id===L.billId})[0]);
if(!L.b)return {__r:1,v:({ok:false,msg:"账单不存在"})}
if(L.idemKey){L._dup=(creditRepayList().filter(function(r){
   return r.idemKey===L.idemKey})[0]);
  if(L._dup)return {__r:1,v:({ok:true,duplicate:true,rec:L._dup,
   owed:creditOwedOf(L.b),settled:!!L.b.creditSettled})}}
L.owed=(creditOwedOf(L.b));
if(L.owed<=0)return {__r:1,v:({ok:false,msg:"这单没有未结清挂账"})}
L.amount=Math.round((parseFloat(L.amount)||0)*100)/100;
if(L.amount<=0)return {__r:1,v:({ok:false,msg:"还款金额要大于0"})}
if(L.amount>L.owed+0.001)return {__r:1,v:({ok:false,msg:"还款超过未结清挂账 "+money(L.owed)})}
L.method=L.method||"现金";
if(isCreditMethod(L.method))return {__r:1,v:({ok:false,msg:"还款不能再挂账"})}
L.b.creditPaid=Math.round(((L.b.creditPaid||0)+L.amount)*100)/100;
L.b.creditSettled=creditOwedOf(L.b)<=0.001;
if(L.b.creditSettled)L.b.creditSettledAt=today()+" "+nowT();
L.b._u=Date.now();
}
function __fsc4876(L){
L.rec=({id:uid("cr"),_u:Date.now(),idemKey:L.idemKey||"",billId:L.b.id,sign:L.b.sign||"",amount:L.amount,method:L.method,
  date:localToday(),bizDate:today(),time:nowT(),
  shift:currentShiftLabel(),shiftNo:shiftNoToday(),
  cashier:loginPersonName()||""});
creditRepayList().unshift(L.rec);
log("挂账还款",L.b.id+" "+(L.b.sign||"")+" 还 "+money(L.amount)+"（"+L.method+"）"
  +(L.b.creditSettled?" 已结清":" 还欠 "+money(creditOwedOf(L.b))));
save();
return {__r:1,v:({ok:true,rec:L.rec,owed:creditOwedOf(L.b),settled:!!L.b.creditSettled})}
}
function repayCredit(billId,amount,method,idemKey){var L={__this:this,__args:arguments};L.billId=billId;L.amount=amount;L.method=method;L.idemKey=idemKey;var __hs=[__fsc4875,__fsc4876];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function creditRepayModal(billId){
 var b=(S.bills||[]).filter(function(x){return x.id===billId})[0];
 if(!b){toast("账单不存在");return}
 var owed=creditOwedOf(b);
 if(owed<=0){toast("这单挂账已结清");return}
 showModal("<h2>挂账还款 · "+esc(b.sign||b.label||"")+"</h2>"
  +'<p class="muted">单号 '+esc(b.id)+' · '+esc(b.date||"")+" "+esc(b.time||"")
  +" · 挂账 "+money(creditAmtOf(b))+" · 已还 "+money(b.creditPaid||0)
  +" · 还欠 <b>"+money(owed)+"</b></p>"
  +'<p class="muted">还款日 <b>'+esc(creditDueOf(b)||"—")+"</b>"
  +(creditOverdueDays(b)>0?' · <b style="color:#c62828">已逾期 '
    +creditOverdueDays(b)+" 天</b>":"")+"</p>"
  +'<label class="f"><span>改还款日</span>'
  +'<input id="cr-due" type="date" value="'+esc(creditDueOf(b))+'"></label>'
  +'<label class="f"><span>本次还款（元）</span>'
  +'<input id="cr-amt" type="number" min="0" step="0.01" inputmode="decimal" value="'+owed+'"></label>'
  +'<label class="f"><span>还款方式</span><select id="cr-method">'
  +["现金","微信","支付宝","刷卡"].map(function(m){
    return "<option>"+m+"</option>"}).join("")+"</select></label>"
  +'<p class="muted">还款落账后计入今天实收（现金进交班现金），结清后释放信用额度。</p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="credit-repay-do" data-id="'+b.id
  +'" data-key="'+uid("crk")+'">确认还款</button></div>')}
/* 某日营业统计：营业额=菜品+全部费用（优惠前所有收入），实收=实际收款合计 */
function dayStats(date){
 creditNormalizeBills();
 var tb=S.bills.filter(function(b){return billBizDate(b)===date&&!b.voided});
 var voided=S.bills.filter(function(b){return billBizDate(b)===date&&b.voided});
 var reps=creditRepayList().filter(function(r){return r.bizDate===date});
 return statsOfBills(tb,voided,date,reps)}
/* 本班统计:上次交班之后到现在;交班单只算本班,日结单算全天 */
function isFormalHandover(h){
 /* 只保存记录不切班次; 无标记的旧记录按正式交班(历史行为) */
 return !!h&&h.recordOnly!==true&&h.formal!==false}
function lastHandoverToday(){
 ensureDayClose();
 return handoversAll().filter(function(h){
  return h.date===today()&&isFormalHandover(h)})[0]||null}
function shiftStats(){
 creditNormalizeBills();
 var last=lastHandoverToday(),from=last?last.time:"";
 var tb=S.bills.filter(function(b){return billBizDate(b)===today()&&!b.voided
  &&afterHandover(b,last)});
 var voided=S.bills.filter(function(b){return billBizDate(b)===today()&&b.voided
  &&afterHandover(b,last)});
 var _reps=creditRepayList().filter(function(r){
   return r.bizDate===today()&&afterHandover(r,last)});
 var st=statsOfBills(tb,voided,today(),_reps,from);
 st.cashRefund=Math.round(S.bills.filter(function(b){
   return billBizDate(b)===today()&&afterHandover(b,last)})
  .reduce(function(s,b){
   if(Array.isArray(b.refundPays)&&b.refundPays.length)
    return s+b.refundPays.filter(function(x){return x.method==="现金"})
     .reduce(function(a,x){return a+(x.amount||0)},0);
   if(b.method==="现金")return s+(b.refundAmt||0);
   if(b.method==="组合支付"&&Array.isArray(b.comboPays)&&b.comboPays.length){
    var _cs=b.comboPays.reduce(function(a,x){return a+(x.amount||0)},0);
    var _cc=b.comboPays.filter(function(x){return x.method==="现金"})
     .reduce(function(a,x){return a+(x.amount||0)},0);
    if(_cs>0)return s+(b.refundAmt||0)*_cc/_cs}
   return s},0)*100)/100;
 /* T528 按收银员拆本班订单/实收/现金, 现金责任落到人; 合计与本班实收/现金实收对平 */
 var _bc={};
 var _bcAdd=function(name){name=name||"未记录";
  if(!_bc[name])_bc[name]={cashier:name,orders:0,paid:0,cashAmt:0};
  return _bc[name]};
 tb.forEach(function(b){var r=_bcAdd(b.cashier);r.orders++;
  r.paid+=b.paid||0;
  if(b.method==="组合支付"&&Array.isArray(b.comboPays))
   r.cashAmt+=b.comboPays.filter(function(x){return x.method==="现金"})
    .reduce(function(a,x){return a+(x.amount||0)},0);
  else if(b.method==="现金")
   r.cashAmt+=Math.max(0,(b.paid||0)
    -((b.depositUsed||0)>0&&b._depInPaid?b.depositUsed:0)
    -Math.max(0,(b.balUsed||0)-(b._rbBal||0)))});
 _reps.forEach(function(r){var x=_bcAdd(r.cashier);x.paid+=r.amount||0;
  if(r.method==="现金")x.cashAmt+=r.amount||0});
 var _bcCash=Object.keys(_bc).reduce(function(a,k){return a+_bc[k].cashAmt},0);
 var _bcRest=decRound((st.cashAmt||0)-_bcCash,2);
 if(Math.abs(_bcRest)>0.004)_bcAdd("未记录（储值等）").cashAmt+=_bcRest;
 st.byCashier=Object.keys(_bc).map(function(k){var r=_bc[k];
  r.paid=decRound(r.paid,2);r.cashAmt=decRound(r.cashAmt,2);return r})
  .sort(function(a,b){return b.cashAmt-a.cashAmt});
 st.shiftFrom=from;return st}
function shiftNoToday(){
 ensureDayClose();
 return handoversAll().filter(function(h){
  return h.date===today()&&isFormalHandover(h)}).length+1}
function currentShiftLabel(){
 var last=lastHandoverToday();
 return "第"+shiftNoToday()+"班"+(last?"（"+last.time+"起）":"（开班起）")}
function billShiftOf(b){
 if(b.shift)return b.shift;
 ensureDayClose();
 var hs=handoversAll().filter(function(h){
  return h.date===billBizDate(b)&&isFormalHandover(h)})
  .slice().sort(function(x,y){return bizMinOf(x.time)-bizMinOf(y.time)});
 var n=1,from="";
 hs.forEach(function(h,i){if(afterHandover(b,h)){n=i+2;from=h.time}});
 return "第"+n+"班"+(from?"（"+from+"起）":"（开班起）")}
function currentShiftReserve(){
 if(!Array.isArray(S.shiftReserves))S.shiftReserves=[];
 return S.shiftReserves.filter(function(r){
  return r.date===today()&&r.shiftNo===shiftNoToday()})[0]||null}
function shiftReserveModalIfNeeded(){
 if(!merchantLoggedStore())return;
 if(currentShiftReserve())return;
 try{if(sessionStorage.getItem("dscj_shift_snooze")
   ===today()+"|"+currentShiftLabel())return}catch(e){}
 showModal("<h2>开班登记 · "+esc(currentShiftLabel())+"</h2>"
  +'<p class="muted">登录开班先登记备用金：钱箱里预留找零的钱。'
  +'备用金不算营业额；交班现金应交 = 备用金 + 现金实收（退款已从实收扣除）。</p>'
  +'<label class="f"><span>备用金（元）</span>'
  +'<input id="sr-amount" type="number" min="0" step="0.01" inputmode="decimal" value="0"></label>'
  +'<div class="foot"><button class="btn" data-act="shift-reserve-later">稍后登记</button>'
  +'<button class="btn pri big" data-act="shift-reserve-save">登记开班</button></div>',true)}
function shiftOptions(){
 var opts=[{v:"全部班次",t:"全部班次"},{v:"本班",t:"本班（"+currentShiftLabel()+"）"},
  {v:"上一班",t:"上一班"}];
 var seen={};
 var add=function(date,label,cashier){
  var v=date+"|"+label;if(seen[v])return;seen[v]=1;
  opts.push({v:v,t:date+" "+label+(cashier?" · 收银员 "+cashier:"")})};
 add(today(),currentShiftLabel(),loginPersonName()||"");
 (S.bills||[]).forEach(function(b){add(billBizDate(b),billShiftOf(b),b.cashier||"")});
 return opts}
function statsOfBills(tb,voided,date,reps,fromTime){
 reps=reps||[];
 var gross=Math.round(tb.reduce(function(s,b){return s+billGross(b)},0)*100)/100;
 var paid=tb.reduce(function(s,b){return s+b.paid},0)
  +reps.reduce(function(s,r){return s+(r.amount||0)},0);
 var methods=[["微信","#00a870"],["支付宝","#3182f6"],["现金","#c9a86a"],
  ["刷卡","#9a7bc0"],["签单","#ff7a1a"],["团购验券","#e05a4e"],["微信扫码","#35b558"],["订金抵扣","#7a8a99"],
  ["会员余额","#b98a45"],["积分抵扣","#7a9a5b"],["挂账新增","#ff7a1a"]];
 tb.forEach(function(b){var m=b.method||"其他";
  if(!methods.some(function(x){return x[0]===m}))methods.push([m,"#8c919b"])});
 var pays=methods.map(function(x){
  var n=0,amt=0;
  tb.forEach(function(b){
   if(b.method==="组合支付"&&Array.isArray(b.comboPays)&&b.comboPays.length){
    b.comboPays.forEach(function(cp){
     if(isCreditMethod(cp.method))return; /* 挂账是应收不计实收 */
     if(cp.method==="会员余额"&&(b.balUsed||0)>0)return; /* 余额另行计, 防重复 */
     if(cp.method===x[0]){amt+=cp.amount||0;n++}})}
   else if(isCreditMethod(b.method)){/* 纯挂账实收为0（订金抵扣单列） */}
   else if(b.method==="会员余额"){/* 余额单列, 不进微信/现金等行 */}
   else if((b.method||"其他")===x[0]&&((b.paid||0)>0||!(b.balUsed>0))){
    /* paid 含余额消费: 现金/微信行剔出剩余余额部分, 余额行单列, 不重复不漏 */
    amt+=Math.max(0,(b.paid||0)
     -((b.depositUsed||0)>0&&b._depInPaid?b.depositUsed:0)
     -Math.max(0,(b.balUsed||0)-(b._rbBal||0)));n++}
   if(x[0]==="订金抵扣"&&(b.depositUsed||0)>0&&b._depInPaid){amt+=b.depositUsed;n++}
   if(x[0]==="会员余额"&&(b.balUsed||0)>0){
    amt+=Math.max(0,(b.balUsed||0)-(b._rbBal||0));n++}
   if(x[0]==="积分抵扣"&&(b.pointsAmt||0)>0){amt+=b.pointsAmt;n++}
   if(x[0]==="挂账新增"&&creditAmtOf(b)>0){amt+=creditAmtOf(b);n++}});
  reps.forEach(function(r){if(r.method===x[0]){amt+=r.amount||0;n++}});
  return{name:x[0],color:x[1],n:n,amt:Math.round(amt*100)/100}});
 /* P0:储值/开卡费收取进资金流水(不进营业额);现金进交班现金 */
 var _stored=allMemberLedger().filter(function(x){
   return String(x.time||"").slice(0,10)===date
    &&(!fromTime||String(x.time||"").slice(11)>fromTime)
    &&(x.type==="储值"||x.type==="开卡费")&&(x.amount||0)>0});
 var _storedAmt=0,_storedCash=0;
 _stored.forEach(function(x){_storedAmt+=x.amount||0;
  var _m=/现金|微信|支付宝|刷卡/.exec(x.note||"");
  var _mn=_m?_m[0]:"现金";
  if(_mn==="现金")_storedCash+=x.amount||0;
  var _pp=pays.filter(function(q){return q.name===_mn})[0];
  if(_pp){_pp.amt=Math.round((_pp.amt+(x.amount||0))*100)/100;_pp.n++}});
 var cash=pays.filter(function(p){return p.name==="现金"})[0]||{n:0,amt:0};
 /* 押金/预付现金收退进钱箱(不计营业额): 交班现金纳入 */
 var _depCashNet=typeof depositCashNetCalc==="function"
  ?depositCashNetCalc(S.depositLedger||[],date,fromTime||""):0;
 var _ppCashNet=typeof prepaidCashNetCalc==="function"
  ?prepaidCashNetCalc(S.prepaidLedger||[],date,fromTime||""):0;
 cash.amt=Math.round((cash.amt+_depCashNet+_ppCashNet)*100)/100;
 var channels={dine:{orders:0,gross:0,paid:0},fast:{orders:0,gross:0,paid:0},other:{orders:0,gross:0,paid:0}};
 tb.forEach(function(b){var k=b.ctx==="fast"?"fast":(!b.ctx||b.ctx==="table")?"dine":"other";
  channels[k].orders++;channels[k].gross+=billGross(b);channels[k].paid+=b.paid});
 /* 挂账还款计入渠道实收(与paid同口径,日结snapshot渠道合计=实收):
    按原挂账单ctx归渠道,原单不在本机/无ctx归堂食;还款非新订单不加orders */
 reps.forEach(function(r){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
  var k=_ob&&_ob.ctx==="fast"?"fast":(!_ob||!_ob.ctx||_ob.ctx==="table")?"dine":"other";
  channels[k].paid+=r.amount||0});
 Object.keys(channels).forEach(function(k){channels[k].gross=Math.round(channels[k].gross*100)/100;channels[k].paid=Math.round(channels[k].paid*100)/100});
 var _fees=tb.reduce(function(s,b){return s+billFees(b)},0);
 var _recvNew=tb.reduce(function(s,b){return s+creditAmtOf(b)},0);
 var _recvOwed=tb.reduce(function(s,b){return s+creditOwedOf(b)},0);
 var _repayAmt=reps.reduce(function(s,r){return s+(r.amount||0)},0);
 return{date:date,bills:tb,orders:tb.length,gross:gross,paid:paid,channels:channels,
  balanceUsed:Math.round(tb.reduce(function(a,b){return a+(b.balUsed||0)},0)*100)/100,
  pointsAmt:Math.round(tb.reduce(function(a,b){return a+(b.pointsAmt||0)},0)*100)/100,
  storedIn:Math.round(_storedAmt*100)/100,storedCash:Math.round(_storedCash*100)/100,
  receivableNew:Math.round(_recvNew*100)/100,
  receivableOwed:Math.round(_recvOwed*100)/100,
  fees:Math.round(_fees*100)/100,
  /* 优惠抵扣=营业额-挂账新增+挂账还款-实收(营业额已含费用,不再加第二次;
     残差含折扣/券/活动/积分/预付/抹零),使 营业额-优惠-挂账新增+挂账还款=实收 */
  offs:Math.round((gross-_recvNew+_repayAmt-paid)*100)/100,
  creditRepay:Math.round(_repayAmt*100)/100,
  creditRepayCash:Math.round(reps.filter(function(r){return r.method==="现金"})
   .reduce(function(s,r){return s+(r.amount||0)},0)*100)/100,
  depositCashNet:_depCashNet,prepaidCashNet:_ppCashNet,
  avg:tb.length?paid/tb.length:0,pays:pays,cashAmt:cash.amt,cashN:cash.n,
  voidedN:voided.length,
  voidedAmt:voided.reduce(function(s,b){return s+(b.voidedAmt!=null?b.voidedAmt:b.paid)},0),
  busy:S.tables.filter(function(t){return t.status==="busy"}).length,
  holds:S.holds.length,
  pendingAmt:S.tables.filter(function(t){return t.status==="busy"&&!t.link})
   .reduce(function(s,t){return s+orderTotal(t.order)},0)}}
function payLinesText(st,cols){
 cols=cols||48;
 var rows=st.pays.filter(function(p){return p.n>0});
 if(!rows.length)return ["暂无收款"];
 var lines=[tkPadR("支付方式",cols-16)+tkPadL("单数",6)+tkPadL("金额",10)];
 rows.forEach(function(p){
  lines.push(tkPadR(p.name,cols-16)+tkPadL(p.n+"单",6)
   +tkPadL(money(p.amt),10))});
 lines.push("（会员余额消费计入实收单列；积分/挂账新增非实收，储值收取含在现金等行不计营业额）");
 return lines}
function channelSplit(st){
 var ch=st.channels||{dine:{orders:0,gross:0,paid:0},fast:{orders:0,gross:0,paid:0},other:{orders:0,gross:0,paid:0}};
 return [["堂食",ch.dine||{orders:0,paid:0}],[fastLabel(),ch.fast||{orders:0,paid:0}]]
  .concat(ch.other&&ch.other.orders?[["其他",ch.other]]:[])
  .concat([["合计",{orders:st.orders,paid:st.paid}]])}
function channelLinesText(st,cols){
 return channelSplit(st).reduce(function(a,r){
  return a.concat(tkKV(r[0]+" "+r[1].orders+"单 实收",money(r[1].paid),cols))},[])}
function channelRowsHtml(st){
 return channelSplit(st).map(function(r){
  return '<div class="cc-row"><span>'+esc(r[0])+' '+r[1].orders+' 单</span><b>'+money(r[1].paid)+'</b></div>'}).join("")}
function handoverCashDiff(st,extra){
 /* cashAmt 已是退款后净额(退单减 paid/comboPays), 差额不再加回 cashRefund */
 extra=extra||{};
 return Math.round(((extra.counted||0)-(extra.reserve||0)
  -(st.cashAmt||0))*100)/100}
function handoverText(st,extra){
 extra=extra||{};var tc=ensureTicketCfg("shift"),cols=tkCols(tc),sep=tkSep(tc);
 var reserve=extra.reserve||0,counted=extra.counted||0;
 var cashRefund=st.cashRefund||0;
 var should=reserve+st.cashAmt,diff=handoverCashDiff(st,extra);
 var title=tc.titleCustom||"交接单";
 var lines=tkHead(tc,title,[["日期："+st.date,"时间："+nowT()],
  [extra.from?"交班人："+extra.from:"",extra.to?"接班人："+extra.to:""]],false);
 lines.push(st.shiftFrom?"本班（"+st.shiftFrom+" 交班后）":"本班（今日开班起）");
 lines=lines.concat(tkKV("本班营业额",money(st.gross),cols));
 lines=lines.concat(tkKV("本班实收",money(st.paid),cols));
 lines=lines.concat(tkKV("本班订单",st.orders+" 单",cols));
 lines=lines.concat(channelLinesText(st,cols));
 lines=lines.concat(tkKV("客单价",money(st.avg),cols));
 lines.push(sep);
 lines=lines.concat(payLinesText(st,cols));
 lines.push(sep,"现金核对");
 lines=lines.concat(tkKV("现金实收 "+st.cashN+"单",money(st.cashAmt),cols));
 if(st.storedIn)lines=lines.concat(tkKV("储值/开卡收取（现金 "+money(st.storedCash||0)+"，不计营业额）",money(st.storedIn),cols));
 if(st.balanceUsed)lines=lines.concat(tkKV("会员余额消费",money(st.balanceUsed),cols));
 if(st.creditRepay)lines=lines.concat(tkKV("挂账还款（现金 "+money(st.creditRepayCash||0)+"）",money(st.creditRepay),cols));
 if(st.depositCashNet)lines=lines.concat(tkKV("押金现金净收",money(st.depositCashNet),cols));
 if(st.prepaidCashNet)lines=lines.concat(tkKV("预付现金净收",money(st.prepaidCashNet),cols));
 if(st.receivableNew||st.receivableOwed)
  lines=lines.concat(tkKV("本班新增挂账应收",money(st.receivableNew||0),cols));
 lines=lines.concat(tkKV("现金退款",money(cashRefund),cols));
 if(st.byCashier&&st.byCashier.length){lines.push("按收银员（订单/实收/现金）");
  st.byCashier.forEach(function(r){
   lines=lines.concat(tkKV(r.cashier+" "+r.orders+"单 实收 "
    +money(r.paid)+" 现金",money(r.cashAmt),cols))})}
 lines=lines.concat(tkKV("备用金",money(reserve),cols));
 lines=lines.concat(tkKV("现金应交",money(should),cols));
 lines=lines.concat(tkKV("现金实交",money(counted),cols));
 lines=lines.concat(tkKV("现金差额",
  diff===0?money(0):(diff>0?"多 ":"少 ")+money(Math.abs(diff)),cols));
 if(diff!==0&&extra.diffReason)
  tkWrap("现金长短款原因："+extra.diffReason,cols).forEach(function(l){
   lines.push(l)});
 lines.push(sep);
 lines=lines.concat(tkKV("营业中桌台",st.busy+" 桌",cols));
 lines=lines.concat(tkKV("在店待结",money(st.pendingAmt),cols));
 lines=lines.concat(tkKV("挂单",st.holds+" 单",cols));
 if(st.voidedN)lines=lines.concat(
  tkKV("退单 "+st.voidedN+"单",money(st.voidedAmt),cols));
 if(extra.note)tkWrap("备注："+extra.note,cols).forEach(function(l){
  lines.push(l)});
 lines.push("","交班签字 __________","接班签字 __________");
 return applyTicketText(title,lines.join("\n"),"shift",{})}
function dailyText(st,lock){
 var tc=ensureTicketCfg("daily"),cols=tkCols(tc),sep=tkSep(tc);
 var title=tc.titleCustom||"关账单";
 var lines=tkHead(tc,title+(lock?"（已锁定）":""),
  [["日期："+st.date,"时间："+nowT()]],false);
 lines=lines.concat(tkKV("今日营业额",money(st.gross),cols));
 var _offs=st.offs!=null?st.offs:Math.max(0,st.gross-st.paid);
 lines=lines.concat(tkKV("优惠/抵扣差额",
  (_offs>=0?"-":"+")+money(Math.abs(_offs)),cols));
 lines=lines.concat(tkKV("今日实收",money(st.paid),cols));
 lines=lines.concat(tkKV("今日订单",st.orders+" 单",cols));
 lines=lines.concat(channelLinesText(st,cols));
 lines=lines.concat(tkKV("客单价",money(st.avg),cols));
 lines.push(sep);
 lines=lines.concat(payLinesText(st,cols));
 lines.push(sep);
 lines=lines.concat(tkKV("现金实收 "+st.cashN+"单",money(st.cashAmt),cols));
 if(st.storedIn)lines=lines.concat(tkKV("储值/开卡收取（不计营业额）",money(st.storedIn),cols));
 if(st.creditRepay)lines=lines.concat(tkKV("挂账还款",money(st.creditRepay),cols));
 if(st.receivableNew||st.receivableOwed)
  lines=lines.concat(tkKV("今日新增挂账应收",money(st.receivableNew||0),cols));
 if(st.voidedN)lines=lines.concat(
  tkKV("退单 "+st.voidedN+"单",money(st.voidedAmt),cols));
 lines=lines.concat(tkKV("营业中桌台",st.busy+" 桌",cols));
 lines=lines.concat(tkKV("在店待结",money(st.pendingAmt),cols));
 lines=lines.concat(tkKV("挂单",st.holds+" 单",cols));
 if(lock){lines.push(sep);
  lines.push("日结锁定 "+lock.date+" "+lock.lockedAt);
  lines.push("锁定后当天账单不可反结账 / 退单 / 退菜");
  var _dcd=typeof dayCloseDiffText==="function"?dayCloseDiffText(lock.date):"";
  if(_dcd)tkWrap("⚠ 对账差异："+_dcd,cols).forEach(function(l){lines.push(l)});
  else if(lock.adjustedAt)tkWrap("快照已同步（"+(lock.adjustReason||"改账")
   +" "+lock.adjustedAt+"），与账单重算一致",cols)
   .forEach(function(l){lines.push(l)})}
 lines=lines.concat(tkFoot(tc,false));
 return applyTicketText(title,lines.join("\n"),"daily",{})}
function salesDataText(){
 var tc=ensureTicketCfg("report"),cols=tkCols(tc),sep=tkSep(tc);
 var st=dayStats(today()),agg={};
 (st.bills||[]).forEach(function(b){(b.items||[]).forEach(function(it){
  if(it.status==="returned")return;
  var k=it.name;if(!agg[k])agg[k]={n:0,amt:0};
  agg[k].n+=it.qty||0;agg[k].amt+=(it.price||0)*(it.qty||0)})});
 var rows=Object.keys(agg).sort(function(a,b){return agg[b].amt-agg[a].amt});
 var lines=tkHead(tc,"销售数据",[["日期："+today(),"时间："+nowT()]],false);
 lines=lines.concat(tkKV("今日营业额",money(st.gross),cols));
 lines=lines.concat(tkKV("今日实收",money(st.paid),cols));
 lines=lines.concat(tkKV("今日订单",st.orders+" 单",cols));
 lines=lines.concat(channelLinesText(st,cols));
 lines.push(sep);
 rows.forEach(function(k){lines=lines.concat(
  tkKV(k+" ×"+agg[k].n,money(agg[k].amt),cols))});
 if(!rows.length)lines.push("暂无销售数据");
 lines=lines.concat(tkFoot(tc,false));
 return applyTicketText("销售数据",lines.join("\n"),"report",{})}
function todayPrintPickModal(){
 var items=[["gross","今日营业额"],["paid","今日实收"],["orders","今日订单"],
  ["avg","客单价"],["pays","支付构成"],["cash","现金实收"],
  ["voided","退单"],["busy","营业中桌台"],["pending","在店待结"],
  ["holds","挂单"],["sales","菜品销售"],["memberNew","会员新增"],
  ["memberStored","会员储值"],["memberSpend","会员消费"],
  ["coupon","优惠券核销"],["reserve","预订"],["delivery","外卖"],
  ["stockWarn","库存预警"]];
 showModal("<h2>打印营业数据</h2>"
  +'<div class="row" style="align-items:flex-start;gap:22px">'
  +'<div class="grow" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 18px">'
  +items.map(function(x){return '<label class="row" style="gap:10px;padding:10px 4px;font-size:17px">'
    +'<input type="checkbox" class="tp-item" data-act="tp-preview" value="'+x[0]+'" checked style="width:22px;height:22px">'
    +x[1]+"</label>"}).join("")
  +'</div><div style="flex:0 0 352px"><div class="muted" style="margin-bottom:8px">小票预览</div>'
  +'<pre class="tp-receipt" id="tpPreview"></pre></div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="today-print-do">打印营业数据</button></div>',true);
 tpPreviewUpdate()}
function tpPreviewUpdate(){
 var sel=[].slice.call(document.querySelectorAll(".tp-item:checked"))
  .map(function(x){return x.value});
 var pre=document.getElementById("tpPreview");
 if(pre)pre.textContent=sel.length?todayPrintText(sel):"（未勾选任何数据项）"}
function todayPrintText(sel){
 var tc=ensureTicketCfg("report"),cols=tkCols(tc),sep=tkSep(tc);
 var st=dayStats(today());
 var lines=tkHead(tc,"营业数据",[["日期："+today(),"时间："+nowT()]],false);
 function has(k){return sel.indexOf(k)>=0}
 if(has("gross"))lines=lines.concat(tkKV("今日营业额",money(st.gross),cols));
 if(has("paid"))lines=lines.concat(tkKV("今日实收",money(st.paid),cols));
 if(has("orders")){lines=lines.concat(tkKV("今日订单",st.orders+" 单",cols));lines=lines.concat(channelLinesText(st,cols))}
 if(has("avg"))lines=lines.concat(tkKV("客单价",money(st.avg),cols));
 if(has("pays")){lines.push(sep);lines=lines.concat(payLinesText(st,cols))}
 if(has("cash"))lines=lines.concat(tkKV("现金实收 "+st.cashN+"单",money(st.cashAmt),cols));
 if(has("voided")&&st.voidedN)lines=lines.concat(
  tkKV("退单 "+st.voidedN+"单",money(st.voidedAmt),cols));
 if(has("busy"))lines=lines.concat(tkKV("营业中桌台",st.busy+" 桌",cols));
 if(has("pending"))lines=lines.concat(tkKV("在店待结",money(st.pendingAmt),cols));
 if(has("holds"))lines=lines.concat(tkKV("挂单",st.holds+" 单",cols));
 if(has("sales")){lines.push(sep);var agg={};
  (st.bills||[]).forEach(function(b){(b.items||[]).forEach(function(it){
   if(it.status==="returned")return;
   if(!agg[it.name])agg[it.name]={n:0,amt:0};
   agg[it.name].n+=it.qty||0;agg[it.name].amt+=(it.price||0)*(it.qty||0)})});
  Object.keys(agg).sort(function(a,b){return agg[b].amt-agg[a].amt})
   .forEach(function(k){lines=lines.concat(
    tkKV(k+" ×"+agg[k].n,money(agg[k].amt),cols))})}
 if(has("memberNew")||has("memberStored")||has("memberSpend")){
  lines.push(sep);
  var td=today(),mn=0,ms=0,msp=0;
  (S.members||[]).forEach(function(m){
   if(String(m.joinedAt||m.createdAt||m.joinDate||"").slice(0,10)===td)mn++});
  allMemberLedger().forEach(function(x){
   if(String(x.time||x.date||x.at||"").slice(0,10)!==td)return;
   if(x.type==="储值"||x.type==="开卡费")ms+=Math.abs(x.amount||x.amt||0);
   if(/消费|扣/.test(x.type||x.kind||""))msp+=Math.abs(x.amount||x.amt||0)});
  if(has("memberNew"))lines=lines.concat(tkKV("会员新增",mn+" 人",cols));
  if(has("memberStored"))lines=lines.concat(tkKV("会员储值",money(ms),cols));
  if(has("memberSpend"))lines=lines.concat(tkKV("会员消费",money(msp),cols))}
 if(has("coupon")){var cn=0;
  (S.couponUseLog||[]).forEach(function(x){
   if(String(x.time||x.date||x.at||"").slice(0,10)===today())cn++});
  lines=lines.concat(tkKV("优惠券核销",cn+" 张",cols))}
 if(has("reserve"))lines=lines.concat(tkKV("今日预订",
  (typeof resOfDay==="function"?resOfDay(today()).length:0)+" 单",cols));
 if(has("delivery")){var dn=0,da=0;
  (st.bills||[]).forEach(function(b){
   if(/外卖|美团|饿了么/.test(b.channel||b.source||b.type||"")){
    dn++;da+=b.paid||b.total||0}});
  lines=lines.concat(tkKV("外卖 "+dn+"单",money(da),cols))}
 if(has("stockWarn")){var wn=0;
  (S.inventory||[]).forEach(function(i){if(i.qty<=(i.warn||0))wn++});
  lines=lines.concat(tkKV("库存预警",wn+" 项",cols))}
 lines=lines.concat(tkFoot(tc,false));
 return applyTicketText("营业数据",lines.join("\n"),"report",{})}
function printDaily(){
 ensureDayClose();
 var lock=dayCloseOf(today());
 var st=lock&&lock.snapshot?lock.snapshot:dayStats(today());
 enqueuePrint("关账单",dailyText(st,lock),"前台","",{ticketType:"daily"})}
function bizReportText(st,label){
 var tc=ensureTicketCfg("report"),cols=tkCols(tc),sep=tkSep(tc);
 var title=tc.titleCustom||"营业报表";
 var lines=tkHead(tc,title,[["日期："+(label||st.date),"时间："+nowT()]],false);
 lines=lines.concat(tkKV("营业额",money(st.gross),cols));
 lines=lines.concat(tkKV("实收",money(st.paid),cols));
 lines=lines.concat(tkKV("订单",st.orders+" 单",cols));
 lines=lines.concat(channelLinesText(st,cols));
 lines=lines.concat(tkKV("客单价",money(st.avg),cols));
 lines.push(sep);
 lines=lines.concat(payLinesText(st,cols));
 lines.push(sep);
 lines=lines.concat(tkKV("现金实收 "+st.cashN+"单",money(st.cashAmt),cols));
 if(st.voidedN)lines=lines.concat(
  tkKV("退单 "+st.voidedN+"单",money(st.voidedAmt),cols));
 lines=lines.concat(tkKV("营业中桌台",st.busy+" 桌",cols));
 lines=lines.concat(tkKV("在店待结",money(st.pendingAmt),cols));
 lines=lines.concat(tkKV("挂单",st.holds+" 单",cols));
 return applyTicketText(title,lines.join("\n"),"report",{})}
function printBizReportToday(){
 enqueuePrint("营业报表",bizReportText(dayStats(today()),"今日 "+today()),"前台","",{ticketType:"report"})}
function handoverModal(){
 ensureDayClose();
 var st=shiftStats();
 var last=S.handovers[0]||{};
 showModal("<h2>交班 · 现金核对</h2>"
  +'<div class="cols">'
  +'<label class="f"><span>交班人</span><input id="ho-from" placeholder="交班人姓名" autocomplete="off"></label>'
  +'<label class="f"><span>接班人</span><input id="ho-to" placeholder="接班人姓名" autocomplete="off"></label>'
  +'<label class="f"><span>备用金（元）</span><input id="ho-reserve" type="number" min="0" step="0.01" inputmode="decimal" value="'+((currentShiftReserve()||{}).amount!=null?currentShiftReserve().amount:(last.reserve||0))+'"></label>'
  +'<label class="f"><span>现金实交（元）</span><input id="ho-counted" type="number" min="0" step="0.01" placeholder="数完钱箱填这里"></label>'
  +'</div>'
  +'<label class="f"><span>备注</span><input id="ho-note" placeholder="未结账桌台、设备情况等" autocomplete="off"></label>'
  +'<div class="cols"><label class="f"><span>现金长短款原因（差额不为0必填）</span>'
  +'<select id="ho-diff-reason"><option value="">差额为0不用选</option>'
  +["找零差错","现金退款未记","备用金差错","客人少付","客人多付","其他"].map(function(r){
     return "<option>"+r+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>原因补充</span><input id="ho-diff-note" placeholder="差额原因写清楚" autocomplete="off"></label></div>'
  +(lastHandoverToday()
    ?'<div class="row" style="margin:8px 0"><span class="muted grow">上一班已交班（'
     +esc(lastHandoverToday().time)+'），交错班老板可撤回恢复班次。</span>'
     +'<button class="btn" data-act="handover-undo">反结班（老板）</button></div>':"")
  +(function(){var g2=S.gap2||{};var cfg=g2.cfg||{};
   return '<div class="card" style="margin:10px 0"><h3 style="margin:0 0 8px">盲交 · 冻结账目交班</h3>'
   +'<label><input id="g2-blind" type="checkbox" '+(cfg.blindShift?"checked":"")+'> 盲交（交班只输现金不显明细）</label> '
   +'<button class="btn" data-gap2act="blind-save">保存盲交</button>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'
   +'<input id="g2-f-by" placeholder="交班人" style="min-height:44px">'
   +'<input id="g2-f-cash" type="number" placeholder="实交现金" style="min-height:44px">'
   +'<select id="g2-f-scope"><option>仅当前收银员</option><option>所有收银员</option></select>'
   +'<button class="btn pri" data-gap2act="add" data-k="freezeRecords">冻结账目交班</button></div>'
   +((g2.freezeRecords||[]).length?'<div class="muted" style="margin-top:8px">'
     +(g2.freezeRecords||[]).slice(0,5).map(function(x){
       return esc(x.date||"")+" · "+esc(x.by||"")+" · "+esc(x.scope||"")+" · "+(x.cash==null?0:x.cash)}).join("<br>")
     +'</div>':"")
   +'</div>'})()
  +'<div class="cash-check" id="ho-check"></div>'
  +'<div id="ho-preview"></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +'<button class="btn" data-act="handover-save">只保存交班记录</button>'
  +'<button class="btn teal big" data-act="handover-print-only">打印交班单</button>'
  +'<button class="btn pri big" data-act="handover-print">交班</button></div>',true);
 ["ho-from","ho-to","ho-reserve","ho-counted","ho-note","ho-diff-reason","ho-diff-note"].forEach(function(id){
  var el=document.getElementById(id);
  if(el)el.addEventListener("input",handoverRefresh)});
 handoverRefresh();
 var cf=document.getElementById("ho-counted");if(cf)cf.focus()}
function handoverExtra(){
 if(!document.getElementById("ho-from")&&window._hoStash)return window._hoStash;
 return{from:(($("#ho-from")||{}).value||"").trim(),
  to:(($("#ho-to")||{}).value||"").trim(),
  reserve:Math.max(0,parseFloat(($("#ho-reserve")||{}).value)||0),
  counted:parseFloat(($("#ho-counted")||{}).value)||0,
  note:(($("#ho-note")||{}).value||"").trim(),
  diffReason:[(($("#ho-diff-reason")||{}).value||"").trim(),
   (($("#ho-diff-note")||{}).value||"").trim()].filter(Boolean).join(" · ")}}
