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
function __fsc107339(__fsL107338){
ensureDayClose();
if(S.settings.dayCloseMode!=="auto")return {__r:1,v:undefined};
__fsL107338.now=(new Date());__fsL107338.closeT=(S.settings.dayCloseTime||"23:30");
__fsL107338.due=([]);__fsL107338._act=({});
__fsL107338._dcKey=([bizToday(),(S.bills||[]).length,
  S.bills&&S.bills.length?S.bills[S.bills.length-1].id:"",
  (S.memberLedger||[]).length,(S.memberLedgerArchive||[]).length,
  S.memberLedger&&S.memberLedger.length?S.memberLedger[S.memberLedger.length-1].id:"",
  creditRepayList().length].join("|"));
}
function __fsc107340(__fsL107338){
if(checkAutoDayClose._dcScanCache&&checkAutoDayClose._dcScanCache.key===__fsL107338._dcKey)
  __fsL107338._act=checkAutoDayClose._dcScanCache.act;
 else{(S.bills||[]).forEach(function(b){__fsL107338._act[billBizDate(b)]=1});
  creditRepayList().forEach(function(r){__fsL107338._act[r.bizDate]=1});
  try{allMemberLedger().forEach(function(x){
    if(x.type==="储值"||x.type==="开卡费")
     __fsL107338._act[String(x.time||x.date||"").slice(0,10)]=1})}catch(e){}
  checkAutoDayClose._dcScanCache={key:__fsL107338._dcKey,act:__fsL107338._act}}
}
function __fsc107341(__fsL107338){
for(__fsL107338.back=(0);__fsL107338.back<92;__fsL107338.back++){
  __fsL107338.base=(new Date(__fsL107338.now));__fsL107338.base.setDate(__fsL107338.base.getDate()-__fsL107338.back);
  __fsL107338.d=(bizDateOf(__fsL107338.base));if(dayCloseOf(__fsL107338.d)||__fsL107338.due.indexOf(__fsL107338.d)>=0)continue;
  __fsL107338.parts=(__fsL107338.d.split("-"));__fsL107338.cp=(__fsL107338.closeT.split(":"));
  __fsL107338.closeAt=(new Date(+__fsL107338.parts[0],+__fsL107338.parts[1]-1,+__fsL107338.parts[2],+__fsL107338.cp[0],+__fsL107338.cp[1]));
  /* 日结时间<=日切顺延次日: 相等时营业日已切换, 锁的应是上一营业日 */
  if(__fsL107338.closeT<=bizDayCutoff())__fsL107338.closeAt.setDate(__fsL107338.closeAt.getDate()+1);
  if(__fsL107338.now<__fsL107338.closeAt)continue;
  if(__fsL107338.d>=bizToday())continue; /* 当前/未来营业日不锁, 次日营业日切换后再补锁 */
  if(!__fsL107338._act[__fsL107338.d])continue; /* 空日不锁 */
  __fsL107338.due.push(__fsL107338.d)}
if(!__fsL107338.due.length)return {__r:1,v:undefined};
__fsL107338.u=(unsettledList());
}
function __fsc107342(__fsL107338){
if(__fsL107338.u.busy.length||__fsL107338.u.holds.length||__fsL107338.u.payPend.length||__fsL107338.u.syncPend){
  __fsL107338._why=([]);
  if(__fsL107338.u.busy.length)__fsL107338._why.push(__fsL107338.u.busy.length+" 桌未结账");
  if(__fsL107338.u.holds.length)__fsL107338._why.push(__fsL107338.u.holds.length+" 单挂单");
  if(__fsL107338.u.payPend.length)__fsL107338._why.push(__fsL107338.u.payPend.length+" 笔支付未完成（"
   +__fsL107338.u.payPend.map(function(r){return (r.label||"")+" "+r.status+" "
     +(r.outTradeNo||"")}).join("；")+"）");
  if(__fsL107338.u.syncPend)__fsL107338._why.push("云同步未完成");
  __fsL107338.wk=(today()+"|"+__fsL107338._why.join("|"));
  if(window._autoDcWarn!==__fsL107338.wk){window._autoDcWarn=__fsL107338.wk;
   log("自动日结暂缓","还有 "+__fsL107338._why.join("、")+"，未自动锁定 "
    +__fsL107338.due.join("、")+"，处理完自动补锁");
   toast("自动日结暂缓：还有 "+__fsL107338._why.join("、")+"，处理完会自动补锁")}
  return {__r:1,v:undefined};}
__fsL107338.due.sort();
__fsL107338.due.forEach(function(d){lockDayClose(true,d)});
toast("已自动日结锁定 "+__fsL107338.due.join("、")+" 报表，实收 "
  +money(dayStats(__fsL107338.due[__fsL107338.due.length-1]).paid));
if(!$("#mask").classList.contains("show"))render()
}
function checkAutoDayClose(){var __fsL107338={__this:this,__args:arguments};var __hs=[__fsc107339,__fsc107340,__fsc107341,__fsc107342];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107338);if(__o&&__o.__r)return __o.v}}
function dayCloseOf(date){ensureDayClose();
 return S.dayCloses.filter(function(x){return x.date===date})[0]||null}
function isDayLocked(date){ensureDayClose();
 return S.dayLockedDates.indexOf(date)>=0||!!dayCloseOf(date)}
/* T513/T532 日结快照与账单重算对账(按分): 老板退已锁单后同步快照,
   其它改账/导入造成的脱节在日结弹窗/日报/月报/日结交班表显式标差异 */
function __fsc107344(__fsL107343){
__fsL107343.lock=(dayCloseOf(__fsL107343.date));
if(!__fsL107343.lock||!__fsL107343.lock.snapshot)return {__r:1,v:(null)};
__fsL107343.sn=(__fsL107343.lock.snapshot);__fsL107343.cur=(dayStats(__fsL107343.date));
__fsL107343.dPaid=(decRound((__fsL107343.cur.paid||0)-(__fsL107343.sn.paid||0),2));__fsL107343.dGross=(decRound((__fsL107343.cur.gross||0)-(__fsL107343.sn.gross||0),2));__fsL107343.dCash=(decRound((__fsL107343.cur.cashAmt||0)-(__fsL107343.sn.cashAmt||0),2));__fsL107343.dOrders=((__fsL107343.cur.orders||0)-(__fsL107343.sn.orders||0));
}
function __fsc107345(__fsL107343){
if(!__fsL107343.dPaid&&!__fsL107343.dGross&&!__fsL107343.dCash&&!__fsL107343.dOrders)return {__r:1,v:(null)};
return {__r:1,v:({date:__fsL107343.date,lock:__fsL107343.lock,snapPaid:decRound(__fsL107343.sn.paid||0,2),
  curPaid:decRound(__fsL107343.cur.paid||0,2),diffPaid:__fsL107343.dPaid,
  snapGross:decRound(__fsL107343.sn.gross||0,2),curGross:decRound(__fsL107343.cur.gross||0,2),
  diffGross:__fsL107343.dGross,diffCash:__fsL107343.dCash,diffOrders:__fsL107343.dOrders})};
}
function dayCloseDiff(date){var __fsL107343={__this:this,__args:arguments};__fsL107343.date=date;var __hs=[__fsc107344,__fsc107345];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107343);if(__o&&__o.__r)return __o.v}}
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
function __fsc107349(__fsL107346){
if(__fsL107346.b.creditAmt==null){
   __fsL107346.ca=(creditAmtOf(__fsL107346.b));
   if(__fsL107346.ca>0){__fsL107346.b.creditAmt=__fsL107346.ca;__fsL107346.b.creditPaid=__fsL107346.b.creditPaid||0;
    if(__fsL107346.b.creditSettled)__fsL107346.b.creditPaid=__fsL107346.ca;
    else __fsL107346.b.paid=Math.max(0,Math.round(((__fsL107346.b.paid||0)-__fsL107346.ca+(__fsL107346.b.creditPaid||0))*100)/100)}
   else __fsL107346.b.creditAmt=0}
if((__fsL107346.b.depositUsed||0)>0&&!__fsL107346.b._depInPaid&&!__fsL107346.b.voided){
   __fsL107346.b.paid=Math.round(((__fsL107346.b.paid||0)+__fsL107346.b.depositUsed)*100)/100;__fsL107346.b._depInPaid=1}
}
function __fsc107350(__fsL107346){
if((__fsL107346.b.balUsed||0)>0&&!__fsL107346.b._balInPaid){
   if(!__fsL107346.b.voided)__fsL107346.b.paid=Math.round(((__fsL107346.b.paid||0)
    +Math.max(0,(__fsL107346.b.balUsed||0)-(__fsL107346.b._rbBal||0)))*100)/100;
   if(!__fsL107346.b.voided&&!(__fsL107346.b.payable>0.005)&&!isCreditMethod(__fsL107346.b.method)
    &&__fsL107346.b.method!=="组合支付")__fsL107346.b.method="会员余额";
   __fsL107346.b._balInPaid=1}
__fsL107346._reps=((S.creditPayments||[]).filter(function(r){return r.billId===__fsL107346.b.id}));
}
function __fsc107351(__fsL107346){
if(__fsL107346._reps.length&&(__fsL107346.b.creditAmt||0)>0){
   __fsL107346._sum=(Math.round(__fsL107346._reps.reduce(function(a,r){return a+(r.amount||0)},0)*100)/100);
   __fsL107346._cap=(Math.min(__fsL107346.b.creditAmt,__fsL107346._sum));
   if(__fsL107346._cap>(__fsL107346.b.creditPaid||0))__fsL107346.b.creditPaid=__fsL107346._cap;
   if(__fsL107346._sum>__fsL107346.b.creditAmt+0.001)
    __fsL107346.b.creditOverpaid=Math.round((__fsL107346._sum-__fsL107346.b.creditAmt)*100)/100;
   else if(__fsL107346.b.creditOverpaid)delete __fsL107346.b.creditOverpaid;
   __fsL107346.b.creditSettled=creditOwedOf(__fsL107346.b)<=0.001}
if((__fsL107346.b.creditAmt||0)>0&&!__fsL107346.b.creditDue&&creditDueOf(__fsL107346.b))__fsL107346.b.creditDue=creditDueOf(__fsL107346.b);
}
function __fsc107352(__fsL107346){
if((__fsL107346.b.creditAmt||0)>0&&(__fsL107346.b.creditPaid||0)>__fsL107346.b.creditAmt+0.001){
   if(!__fsL107346.b.creditOverpaid)
    __fsL107346.b.creditOverpaid=Math.round((__fsL107346.b.creditPaid-__fsL107346.b.creditAmt)*100)/100;
   __fsL107346.b.creditPaid=__fsL107346.b.creditAmt;__fsL107346.b.creditSettled=true}
}
function __fsd107348(Lup,__this,__args,b){var __fsL107346={__up:Lup,__this:__this,__args:__args};__fsL107346.b=b;var __hs=[__fsc107349,__fsc107350,__fsc107351,__fsc107352];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107346);if(__o&&__o.__r)return __o.v}}
function __fsp107347(__fsL107346){return (function (b){return __fsd107348(__fsL107346,this,arguments,b)})}
function __fsc107353(__fsL107346){
if(!Array.isArray(S.bills))return {__r:1,v:undefined};
void((S.bills).forEach(__fsp107347(__fsL107346)));
}
function creditNormalizeBills(){var __fsL107346={__this:this,__args:arguments};var __hs=[__fsc107353];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107346);if(__o&&__o.__r)return __o.v}}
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
function __fsp107359(__fsL107354){return (S.bills.filter(function(b){
   return billBizDate(b)===today()&&afterHandover(b,__fsL107354.last)}))}
function __fsp107360(__fsL107354){return (function(s,b){
   if(Array.isArray(b.refundPays)&&b.refundPays.length)
    return s+b.refundPays.filter(function(x){return x.method==="现金"})
     .reduce(function(a,x){return a+(x.amount||0)},0);
   if(b.method==="现金")return s+(b.refundAmt||0);
   if(b.method==="组合支付"&&Array.isArray(b.comboPays)&&b.comboPays.length){
    var _cs=b.comboPays.reduce(function(a,x){return a+(x.amount||0)},0);
    var _cc=b.comboPays.filter(function(x){return x.method==="现金"})
     .reduce(function(a,x){return a+(x.amount||0)},0);
    if(_cs>0)return s+(b.refundAmt||0)*_cc/_cs}
   return s})}
function __fsp107358(__fsL107354){return (__fsp107359(__fsL107354).reduce(__fsp107360(__fsL107354),(0)))}
function __fsp107357(__fsL107354){return ((__fsp107358(__fsL107354) * (100)))}
function __fsp107356(__fsL107354){return ((Math).round(__fsp107357(__fsL107354)))}
function __fsp107355(__fsL107354){return ((__fsp107356(__fsL107354) / (100)))}
function __fsc107361(__fsL107354){
creditNormalizeBills();
__fsL107354.last=(lastHandoverToday());__fsL107354.from=(__fsL107354.last?__fsL107354.last.time:"");
__fsL107354.tb=(S.bills.filter(function(b){return billBizDate(b)===today()&&!b.voided
  &&afterHandover(b,__fsL107354.last)}));
__fsL107354.voided=(S.bills.filter(function(b){return billBizDate(b)===today()&&b.voided
  &&afterHandover(b,__fsL107354.last)}));
__fsL107354._reps=(creditRepayList().filter(function(r){
   return r.bizDate===today()&&afterHandover(r,__fsL107354.last)}));
__fsL107354.st=(statsOfBills(__fsL107354.tb,__fsL107354.voided,today(),__fsL107354._reps,__fsL107354.from));
void((__fsL107354.st.cashRefund = __fsp107355(__fsL107354)));
__fsL107354._bc=({});
__fsL107354._bcAdd=(function(name){name=name||"未记录";
  if(!__fsL107354._bc[name])__fsL107354._bc[name]={cashier:name,orders:0,paid:0,cashAmt:0};
  return __fsL107354._bc[name]});
}
function __fsc107362(__fsL107354){
__fsL107354.tb.forEach(function(b){var r=__fsL107354._bcAdd(b.cashier);r.orders++;
  r.paid+=b.paid||0;
  if(b.method==="组合支付"&&Array.isArray(b.comboPays))
   r.cashAmt+=b.comboPays.filter(function(x){return x.method==="现金"})
    .reduce(function(a,x){return a+(x.amount||0)},0);
  else if(b.method==="现金")
   r.cashAmt+=Math.max(0,(b.paid||0)
    -((b.depositUsed||0)>0&&b._depInPaid?b.depositUsed:0)
    -Math.max(0,(b.balUsed||0)-(b._rbBal||0)))});
}
function __fsc107363(__fsL107354){
__fsL107354._reps.forEach(function(r){var x=__fsL107354._bcAdd(r.cashier);x.paid+=r.amount||0;
  if(r.method==="现金")x.cashAmt+=r.amount||0});
__fsL107354._bcCash=(Object.keys(__fsL107354._bc).reduce(function(a,k){return a+__fsL107354._bc[k].cashAmt},0));
__fsL107354._bcRest=(decRound((__fsL107354.st.cashAmt||0)-__fsL107354._bcCash,2));
if(Math.abs(__fsL107354._bcRest)>0.004)__fsL107354._bcAdd("未记录（储值等）").cashAmt+=__fsL107354._bcRest;
__fsL107354.st.byCashier=Object.keys(__fsL107354._bc).map(function(k){var r=__fsL107354._bc[k];
  r.paid=decRound(r.paid,2);r.cashAmt=decRound(r.cashAmt,2);return r})
  .sort(function(a,b){return b.cashAmt-a.cashAmt});
__fsL107354.st.shiftFrom=__fsL107354.from;
return {__r:1,v:(__fsL107354.st)};
}
function shiftStats(){var __fsL107354={__this:this,__args:arguments};var __hs=[__fsc107361,__fsc107362,__fsc107363];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107354);if(__o&&__o.__r)return __o.v}}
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
function __fsc107369(__fsL107364){
__fsL107364.b.comboPays.forEach(function(cp){
     if(isCreditMethod(cp.method))return; /* 挂账是应收不计实收 */
     if(cp.method==="会员余额"&&(__fsL107364.b.balUsed||0)>0)return; /* 余额另行计, 防重复 */
     if(cp.method===__fsL107364.__up.x[0]){__fsL107364.__up.amt+=cp.amount||0;__fsL107364.__up.n++}})
}
function __fsc107371(__fsL107364){
if(isCreditMethod(__fsL107364.b.method)){/* 纯挂账实收为0（订金抵扣单列） */}
   else if(__fsL107364.b.method==="会员余额"){/* 余额单列, 不进微信/现金等行 */}
   else if((__fsL107364.b.method||"其他")===__fsL107364.__up.x[0]&&((__fsL107364.b.paid||0)>0||!(__fsL107364.b.balUsed>0))){
    /* paid 含余额消费: 现金/微信行剔出剩余余额部分, 余额行单列, 不重复不漏 */
    __fsL107364.__up.amt+=Math.max(0,(__fsL107364.b.paid||0)
     -((__fsL107364.b.depositUsed||0)>0&&__fsL107364.b._depInPaid?__fsL107364.b.depositUsed:0)
     -Math.max(0,(__fsL107364.b.balUsed||0)-(__fsL107364.b._rbBal||0)));__fsL107364.__up.n++}
}
function __fsc107373(__fsL107364){
if(__fsL107364.b.method==="组合支付"&&Array.isArray(__fsL107364.b.comboPays)&&__fsL107364.b.comboPays.length){var __fso107370=__fsc107369(__fsL107364);if(__fso107370&&(__fso107370.__r||__fso107370.__b||__fso107370.__c))return __fso107370;}else{var __fso107372=__fsc107371(__fsL107364);if(__fso107372&&(__fso107372.__r||__fso107372.__b||__fso107372.__c))return __fso107372;}
}
function __fsc107374(__fsL107364){
if(__fsL107364.__up.x[0]==="订金抵扣"&&(__fsL107364.b.depositUsed||0)>0&&__fsL107364.b._depInPaid){__fsL107364.__up.amt+=__fsL107364.b.depositUsed;__fsL107364.__up.n++}
if(__fsL107364.__up.x[0]==="会员余额"&&(__fsL107364.b.balUsed||0)>0){
    __fsL107364.__up.amt+=Math.max(0,(__fsL107364.b.balUsed||0)-(__fsL107364.b._rbBal||0));__fsL107364.__up.n++}
if(__fsL107364.__up.x[0]==="积分抵扣"&&(__fsL107364.b.pointsAmt||0)>0){__fsL107364.__up.amt+=__fsL107364.b.pointsAmt;__fsL107364.__up.n++}
}
function __fsc107375(__fsL107364){
if(__fsL107364.__up.x[0]==="挂账新增"&&creditAmtOf(__fsL107364.b)>0){__fsL107364.__up.amt+=creditAmtOf(__fsL107364.b);__fsL107364.__up.n++}
}
function __fsd107368(Lup,__this,__args,b){var __fsL107364={__up:Lup,__this:__this,__args:__args};__fsL107364.b=b;var __hs=[__fsc107373,__fsc107374,__fsc107375];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107364);if(__o&&__o.__r)return __o.v}}
function __fsp107367(__fsL107364){return (function (b){return __fsd107368(__fsL107364,this,arguments,b)})}
function __fsc107376(__fsL107364){
__fsL107364.n=(0);__fsL107364.amt=(0);
void((__fsL107364.__up.tb).forEach(__fsp107367(__fsL107364)));
__fsL107364.__up.reps.forEach(function(r){if(r.method===__fsL107364.x[0]){__fsL107364.amt+=r.amount||0;__fsL107364.n++}});
return {__r:1,v:({name:__fsL107364.x[0],color:__fsL107364.x[1],n:__fsL107364.n,amt:Math.round(__fsL107364.amt*100)/100})};
}
function __fsd107366(Lup,__this,__args,x){var __fsL107364={__up:Lup,__this:__this,__args:__args};__fsL107364.x=x;var __hs=[__fsc107376];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107364);if(__o&&__o.__r)return __o.v}}
function __fsp107365(__fsL107364){return (function (x){return __fsd107366(__fsL107364,this,arguments,x)})}
function __fsc107377(__fsL107364){
__fsL107364.reps=__fsL107364.reps||[];
__fsL107364.gross=(Math.round(__fsL107364.tb.reduce(function(s,b){return s+billGross(b)},0)*100)/100);
__fsL107364.paid=(__fsL107364.tb.reduce(function(s,b){return s+b.paid},0)
  +__fsL107364.reps.reduce(function(s,r){return s+(r.amount||0)},0));
__fsL107364.methods=([["微信","#00a870"],["支付宝","#3182f6"],["现金","#c9a86a"],
  ["刷卡","#9a7bc0"],["签单","#ff7a1a"],["团购验券","#e05a4e"],["微信扫码","#35b558"],["订金抵扣","#7a8a99"],
  ["会员余额","#b98a45"],["积分抵扣","#7a9a5b"],["挂账新增","#ff7a1a"]]);
__fsL107364.tb.forEach(function(b){var m=b.method||"其他";
  if(!__fsL107364.methods.some(function(x){return x[0]===m}))__fsL107364.methods.push([m,"#8c919b"])});
__fsL107364.pays=((__fsL107364.methods).map(__fsp107365(__fsL107364)));
__fsL107364._stored=(allMemberLedger().filter(function(x){
   return String(x.time||"").slice(0,10)===__fsL107364.date
    &&(!__fsL107364.fromTime||String(x.time||"").slice(11)>__fsL107364.fromTime)
    &&(x.type==="储值"||x.type==="开卡费")&&(x.amount||0)>0}));
__fsL107364._storedAmt=(0);__fsL107364._storedCash=(0);
}
function __fsc107378(__fsL107364){
__fsL107364._stored.forEach(function(x){__fsL107364._storedAmt+=x.amount||0;
  var _m=/现金|微信|支付宝|刷卡/.exec(x.note||"");
  var _mn=_m?_m[0]:"现金";
  if(_mn==="现金")__fsL107364._storedCash+=x.amount||0;
  var _pp=__fsL107364.pays.filter(function(q){return q.name===_mn})[0];
  if(_pp){_pp.amt=Math.round((_pp.amt+(x.amount||0))*100)/100;_pp.n++}});
__fsL107364.cash=(__fsL107364.pays.filter(function(p){return p.name==="现金"})[0]||{n:0,amt:0});
__fsL107364._depCashNet=(typeof depositCashNetCalc==="function"
  ?depositCashNetCalc(S.depositLedger||[],__fsL107364.date,__fsL107364.fromTime||""):0);
__fsL107364._ppCashNet=(typeof prepaidCashNetCalc==="function"
  ?prepaidCashNetCalc(S.prepaidLedger||[],__fsL107364.date,__fsL107364.fromTime||""):0);
__fsL107364.cash.amt=Math.round((__fsL107364.cash.amt+__fsL107364._depCashNet+__fsL107364._ppCashNet)*100)/100;
__fsL107364.channels=({dine:{orders:0,gross:0,paid:0},fast:{orders:0,gross:0,paid:0},other:{orders:0,gross:0,paid:0}});
__fsL107364.tb.forEach(function(b){var k=b.ctx==="fast"?"fast":(!b.ctx||b.ctx==="table")?"dine":"other";
  __fsL107364.channels[k].orders++;__fsL107364.channels[k].gross+=billGross(b);__fsL107364.channels[k].paid+=b.paid});
}
function __fsc107379(__fsL107364){
__fsL107364.reps.forEach(function(r){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
  var k=_ob&&_ob.ctx==="fast"?"fast":(!_ob||!_ob.ctx||_ob.ctx==="table")?"dine":"other";
  __fsL107364.channels[k].paid+=r.amount||0});
Object.keys(__fsL107364.channels).forEach(function(k){__fsL107364.channels[k].gross=Math.round(__fsL107364.channels[k].gross*100)/100;__fsL107364.channels[k].paid=Math.round(__fsL107364.channels[k].paid*100)/100});
__fsL107364._fees=(__fsL107364.tb.reduce(function(s,b){return s+billFees(b)},0));
__fsL107364._recvNew=(__fsL107364.tb.reduce(function(s,b){return s+creditAmtOf(b)},0));
__fsL107364._recvOwed=(__fsL107364.tb.reduce(function(s,b){return s+creditOwedOf(b)},0));
__fsL107364._repayAmt=(__fsL107364.reps.reduce(function(s,r){return s+(r.amount||0)},0));
return {__r:1,v:({date:__fsL107364.date,bills:__fsL107364.tb,orders:__fsL107364.tb.length,gross:__fsL107364.gross,paid:__fsL107364.paid,channels:__fsL107364.channels,
  balanceUsed:Math.round(__fsL107364.tb.reduce(function(a,b){return a+(b.balUsed||0)},0)*100)/100,
  pointsAmt:Math.round(__fsL107364.tb.reduce(function(a,b){return a+(b.pointsAmt||0)},0)*100)/100,
  storedIn:Math.round(__fsL107364._storedAmt*100)/100,storedCash:Math.round(__fsL107364._storedCash*100)/100,
  receivableNew:Math.round(__fsL107364._recvNew*100)/100,
  receivableOwed:Math.round(__fsL107364._recvOwed*100)/100,
  fees:Math.round(__fsL107364._fees*100)/100,
  /* 优惠抵扣=营业额-挂账新增+挂账还款-实收(营业额已含费用,不再加第二次;
     残差含折扣/券/活动/积分/预付/抹零),使 营业额-优惠-挂账新增+挂账还款=实收 */
  offs:Math.round((__fsL107364.gross-__fsL107364._recvNew+__fsL107364._repayAmt-__fsL107364.paid)*100)/100,
  creditRepay:Math.round(__fsL107364._repayAmt*100)/100,
  creditRepayCash:Math.round(__fsL107364.reps.filter(function(r){return r.method==="现金"})
   .reduce(function(s,r){return s+(r.amount||0)},0)*100)/100,
  depositCashNet:__fsL107364._depCashNet,prepaidCashNet:__fsL107364._ppCashNet,
  avg:__fsL107364.tb.length?__fsL107364.paid/__fsL107364.tb.length:0,pays:__fsL107364.pays,cashAmt:__fsL107364.cash.amt,cashN:__fsL107364.cash.n,
  voidedN:__fsL107364.voided.length,
  voidedAmt:__fsL107364.voided.reduce(function(s,b){return s+(b.voidedAmt!=null?b.voidedAmt:b.paid)},0),
  busy:S.tables.filter(function(t){return t.status==="busy"}).length,
  holds:S.holds.length,
  pendingAmt:S.tables.filter(function(t){return t.status==="busy"&&!t.link})
   .reduce(function(s,t){return s+orderTotal(t.order)},0)})};
}
function statsOfBills(tb,voided,date,reps,fromTime){var __fsL107364={__this:this,__args:arguments};__fsL107364.tb=tb;__fsL107364.voided=voided;__fsL107364.date=date;__fsL107364.reps=reps;__fsL107364.fromTime=fromTime;var __hs=[__fsc107377,__fsc107378,__fsc107379];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107364);if(__o&&__o.__r)return __o.v}}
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
function __fsc107381(__fsL107380){
__fsL107380.extra=__fsL107380.extra||{};
__fsL107380.tc=(ensureTicketCfg("shift"));__fsL107380.cols=(tkCols(__fsL107380.tc));__fsL107380.sep=(tkSep(__fsL107380.tc));
__fsL107380.reserve=(__fsL107380.extra.reserve||0);__fsL107380.counted=(__fsL107380.extra.counted||0);
__fsL107380.cashRefund=(__fsL107380.st.cashRefund||0);
__fsL107380.should=(__fsL107380.reserve+__fsL107380.st.cashAmt);__fsL107380.diff=(handoverCashDiff(__fsL107380.st,__fsL107380.extra));
__fsL107380.title=(__fsL107380.tc.titleCustom||"交接单");
__fsL107380.lines=(tkHead(__fsL107380.tc,__fsL107380.title,[["日期："+__fsL107380.st.date,"时间："+nowT()],
  [__fsL107380.extra.from?"交班人："+__fsL107380.extra.from:"",__fsL107380.extra.to?"接班人："+__fsL107380.extra.to:""]],false));
__fsL107380.lines.push(__fsL107380.st.shiftFrom?"本班（"+__fsL107380.st.shiftFrom+" 交班后）":"本班（今日开班起）");
__fsL107380.lines=__fsL107380.lines.concat(tkKV("本班营业额",money(__fsL107380.st.gross),__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("本班实收",money(__fsL107380.st.paid),__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("本班订单",__fsL107380.st.orders+" 单",__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(channelLinesText(__fsL107380.st,__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("客单价",money(__fsL107380.st.avg),__fsL107380.cols));
__fsL107380.lines.push(__fsL107380.sep);
__fsL107380.lines=__fsL107380.lines.concat(payLinesText(__fsL107380.st,__fsL107380.cols));
__fsL107380.lines.push(__fsL107380.sep,"现金核对");
__fsL107380.lines=__fsL107380.lines.concat(tkKV("现金实收 "+__fsL107380.st.cashN+"单",money(__fsL107380.st.cashAmt),__fsL107380.cols));
if(__fsL107380.st.storedIn)__fsL107380.lines=__fsL107380.lines.concat(tkKV("储值/开卡收取（现金 "+money(__fsL107380.st.storedCash||0)+"，不计营业额）",money(__fsL107380.st.storedIn),__fsL107380.cols));
if(__fsL107380.st.balanceUsed)__fsL107380.lines=__fsL107380.lines.concat(tkKV("会员余额消费",money(__fsL107380.st.balanceUsed),__fsL107380.cols));
if(__fsL107380.st.creditRepay)__fsL107380.lines=__fsL107380.lines.concat(tkKV("挂账还款（现金 "+money(__fsL107380.st.creditRepayCash||0)+"）",money(__fsL107380.st.creditRepay),__fsL107380.cols));
if(__fsL107380.st.depositCashNet)__fsL107380.lines=__fsL107380.lines.concat(tkKV("押金现金净收",money(__fsL107380.st.depositCashNet),__fsL107380.cols));
if(__fsL107380.st.prepaidCashNet)__fsL107380.lines=__fsL107380.lines.concat(tkKV("预付现金净收",money(__fsL107380.st.prepaidCashNet),__fsL107380.cols));
}
function __fsc107382(__fsL107380){
if(__fsL107380.st.receivableNew||__fsL107380.st.receivableOwed)
  __fsL107380.lines=__fsL107380.lines.concat(tkKV("本班新增挂账应收",money(__fsL107380.st.receivableNew||0),__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("现金退款",money(__fsL107380.cashRefund),__fsL107380.cols));
if(__fsL107380.st.byCashier&&__fsL107380.st.byCashier.length){__fsL107380.lines.push("按收银员（订单/实收/现金）");
  __fsL107380.st.byCashier.forEach(function(r){
   __fsL107380.lines=__fsL107380.lines.concat(tkKV(r.cashier+" "+r.orders+"单 实收 "
    +money(r.paid)+" 现金",money(r.cashAmt),__fsL107380.cols))})}
__fsL107380.lines=__fsL107380.lines.concat(tkKV("备用金",money(__fsL107380.reserve),__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("现金应交",money(__fsL107380.should),__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("现金实交",money(__fsL107380.counted),__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("现金差额",
  __fsL107380.diff===0?money(0):(__fsL107380.diff>0?"多 ":"少 ")+money(Math.abs(__fsL107380.diff)),__fsL107380.cols));
if(__fsL107380.diff!==0&&__fsL107380.extra.diffReason)
  tkWrap("现金长短款原因："+__fsL107380.extra.diffReason,__fsL107380.cols).forEach(function(l){
   __fsL107380.lines.push(l)});
__fsL107380.lines.push(__fsL107380.sep);
__fsL107380.lines=__fsL107380.lines.concat(tkKV("营业中桌台",__fsL107380.st.busy+" 桌",__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("在店待结",money(__fsL107380.st.pendingAmt),__fsL107380.cols));
__fsL107380.lines=__fsL107380.lines.concat(tkKV("挂单",__fsL107380.st.holds+" 单",__fsL107380.cols));
if(__fsL107380.st.voidedN)__fsL107380.lines=__fsL107380.lines.concat(
  tkKV("退单 "+__fsL107380.st.voidedN+"单",money(__fsL107380.st.voidedAmt),__fsL107380.cols));
if(__fsL107380.extra.note)tkWrap("备注："+__fsL107380.extra.note,__fsL107380.cols).forEach(function(l){
  __fsL107380.lines.push(l)});
__fsL107380.lines.push("","交班签字 __________","接班签字 __________");
return {__r:1,v:(applyTicketText(__fsL107380.title,__fsL107380.lines.join("\n"),"shift",{}))};
}
function handoverText(st,extra){var __fsL107380={__this:this,__args:arguments};__fsL107380.st=st;__fsL107380.extra=extra;var __hs=[__fsc107381,__fsc107382];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107380);if(__o&&__o.__r)return __o.v}}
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
function __fsc107384(__fsL107383){
__fsL107383.has=function has(k){return __fsL107383.sel.indexOf(k)>=0};
}
function __fsc107387(__fsL107383){
if(String(__fsL107383.x.time||__fsL107383.x.date||__fsL107383.x.at||"").slice(0,10)!==__fsL107383.__up.td)return {__r:1,v:undefined};
if(__fsL107383.x.type==="储值"||__fsL107383.x.type==="开卡费")__fsL107383.__up.ms+=Math.abs(__fsL107383.x.amount||__fsL107383.x.amt||0);
}
function __fsc107388(__fsL107383){
if(/消费|扣/.test(__fsL107383.x.type||__fsL107383.x.kind||""))__fsL107383.__up.msp+=Math.abs(__fsL107383.x.amount||__fsL107383.x.amt||0)
}
function __fsd107386(Lup,__this,__args,x){var __fsL107383={__up:Lup,__this:__this,__args:__args};__fsL107383.x=x;var __hs=[__fsc107387,__fsc107388];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107383);if(__o&&__o.__r)return __o.v}}
function __fsp107385(__fsL107383){return (function (x){return __fsd107386(__fsL107383,this,arguments,x)})}
function __fsc107389(__fsL107383){
__fsL107383.lines.push(__fsL107383.sep);
__fsL107383.td=(today());__fsL107383.mn=(0);__fsL107383.ms=(0);__fsL107383.msp=(0);
(S.members||[]).forEach(function(m){
   if(String(m.joinedAt||m.createdAt||m.joinDate||"").slice(0,10)===__fsL107383.td)__fsL107383.mn++});
void((allMemberLedger()).forEach(__fsp107385(__fsL107383)));
if(__fsL107383.has("memberNew"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("会员新增",__fsL107383.mn+" 人",__fsL107383.cols));
if(__fsL107383.has("memberStored"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("会员储值",money(__fsL107383.ms),__fsL107383.cols));
if(__fsL107383.has("memberSpend"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("会员消费",money(__fsL107383.msp),__fsL107383.cols))
}
function __fsc107391(__fsL107383){
__fsL107383.tc=(ensureTicketCfg("report"));__fsL107383.cols=(tkCols(__fsL107383.tc));__fsL107383.sep=(tkSep(__fsL107383.tc));
__fsL107383.st=(dayStats(today()));
__fsL107383.lines=(tkHead(__fsL107383.tc,"营业数据",[["日期："+today(),"时间："+nowT()]],false));
if(__fsL107383.has("gross"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("今日营业额",money(__fsL107383.st.gross),__fsL107383.cols));
if(__fsL107383.has("paid"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("今日实收",money(__fsL107383.st.paid),__fsL107383.cols));
if(__fsL107383.has("orders")){__fsL107383.lines=__fsL107383.lines.concat(tkKV("今日订单",__fsL107383.st.orders+" 单",__fsL107383.cols));__fsL107383.lines=__fsL107383.lines.concat(channelLinesText(__fsL107383.st,__fsL107383.cols))}
if(__fsL107383.has("avg"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("客单价",money(__fsL107383.st.avg),__fsL107383.cols));
if(__fsL107383.has("pays")){__fsL107383.lines.push(__fsL107383.sep);__fsL107383.lines=__fsL107383.lines.concat(payLinesText(__fsL107383.st,__fsL107383.cols))}
if(__fsL107383.has("cash"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("现金实收 "+__fsL107383.st.cashN+"单",money(__fsL107383.st.cashAmt),__fsL107383.cols));
if(__fsL107383.has("voided")&&__fsL107383.st.voidedN)__fsL107383.lines=__fsL107383.lines.concat(
  tkKV("退单 "+__fsL107383.st.voidedN+"单",money(__fsL107383.st.voidedAmt),__fsL107383.cols));
if(__fsL107383.has("busy"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("营业中桌台",__fsL107383.st.busy+" 桌",__fsL107383.cols));
if(__fsL107383.has("pending"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("在店待结",money(__fsL107383.st.pendingAmt),__fsL107383.cols));
if(__fsL107383.has("holds"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("挂单",__fsL107383.st.holds+" 单",__fsL107383.cols));
}
function __fsc107392(__fsL107383){
if(__fsL107383.has("sales")){__fsL107383.lines.push(__fsL107383.sep);__fsL107383.agg=({});
  (__fsL107383.st.bills||[]).forEach(function(b){(b.items||[]).forEach(function(it){
   if(it.status==="returned")return;
   if(!__fsL107383.agg[it.name])__fsL107383.agg[it.name]={n:0,amt:0};
   __fsL107383.agg[it.name].n+=it.qty||0;__fsL107383.agg[it.name].amt+=(it.price||0)*(it.qty||0)})});
  Object.keys(__fsL107383.agg).sort(function(a,b){return __fsL107383.agg[b].amt-__fsL107383.agg[a].amt})
   .forEach(function(k){__fsL107383.lines=__fsL107383.lines.concat(
    tkKV(k+" ×"+__fsL107383.agg[k].n,money(__fsL107383.agg[k].amt),__fsL107383.cols))})}
}
function __fsc107393(__fsL107383){
if(__fsL107383.has("memberNew")||__fsL107383.has("memberStored")||__fsL107383.has("memberSpend")){var __fso107390=__fsc107389(__fsL107383);if(__fso107390&&(__fso107390.__r||__fso107390.__b||__fso107390.__c))return __fso107390;}
}
function __fsc107394(__fsL107383){
if(__fsL107383.has("coupon")){__fsL107383.cn=(0);
  (S.couponUseLog||[]).forEach(function(x){
   if(String(x.time||x.date||x.at||"").slice(0,10)===today())__fsL107383.cn++});
  __fsL107383.lines=__fsL107383.lines.concat(tkKV("优惠券核销",__fsL107383.cn+" 张",__fsL107383.cols))}
if(__fsL107383.has("reserve"))__fsL107383.lines=__fsL107383.lines.concat(tkKV("今日预订",
  (typeof resOfDay==="function"?resOfDay(today()).length:0)+" 单",__fsL107383.cols));
}
function __fsc107395(__fsL107383){
if(__fsL107383.has("delivery")){__fsL107383.dn=(0);__fsL107383.da=(0);
  (__fsL107383.st.bills||[]).forEach(function(b){
   if(/外卖|美团|饿了么/.test(b.channel||b.source||b.type||"")){
    __fsL107383.dn++;__fsL107383.da+=b.paid||b.total||0}});
  __fsL107383.lines=__fsL107383.lines.concat(tkKV("外卖 "+__fsL107383.dn+"单",money(__fsL107383.da),__fsL107383.cols))}
if(__fsL107383.has("stockWarn")){__fsL107383.wn=(0);
  (S.inventory||[]).forEach(function(i){if(i.qty<=(i.warn||0))__fsL107383.wn++});
  __fsL107383.lines=__fsL107383.lines.concat(tkKV("库存预警",__fsL107383.wn+" 项",__fsL107383.cols))}
__fsL107383.lines=__fsL107383.lines.concat(tkFoot(__fsL107383.tc,false));
return {__r:1,v:(applyTicketText("营业数据",__fsL107383.lines.join("\n"),"report",{}))};
}
function todayPrintText(sel){var __fsL107383={__this:this,__args:arguments};__fsL107383.sel=sel;var __hs=[__fsc107384,__fsc107391,__fsc107392,__fsc107393,__fsc107394,__fsc107395];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107383);if(__o&&__o.__r)return __o.v}}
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
function __fsp107397(__fsL107396){return ((($("#ho-from")||{}).value||"").trim())}
function __fsp107398(__fsL107396){return ((($("#ho-to")||{}).value||"").trim())}
function __fsp107399(__fsL107396){return (Math.max(0,parseFloat(($("#ho-reserve")||{}).value)||0))}
function __fsp107400(__fsL107396){return (parseFloat(($("#ho-counted")||{}).value)||0)}
function __fsp107401(__fsL107396){return ((($("#ho-note")||{}).value||"").trim())}
function __fsp107402(__fsL107396){return ([(($("#ho-diff-reason")||{}).value||"").trim(),
   (($("#ho-diff-note")||{}).value||"").trim()].filter(Boolean).join(" · "))}
function __fsc107403(__fsL107396){
if(!document.getElementById("ho-from")&&window._hoStash)return {__r:1,v:(window._hoStash)};
return {__r:1,v:(({from:__fsp107397(__fsL107396),to:__fsp107398(__fsL107396),reserve:__fsp107399(__fsL107396),counted:__fsp107400(__fsL107396),note:__fsp107401(__fsL107396),diffReason:__fsp107402(__fsL107396)}))};
}
function handoverExtra(){var __fsL107396={__this:this,__args:arguments};var __hs=[__fsc107403];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107396);if(__o&&__o.__r)return __o.v}}
