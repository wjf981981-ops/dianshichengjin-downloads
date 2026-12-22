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
