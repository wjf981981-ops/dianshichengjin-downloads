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
function repayCredit(billId,amount,method,idemKey){
 creditNormalizeBills();
 var b=(S.bills||[]).filter(function(x){return x.id===billId})[0];
 if(!b)return{ok:false,msg:"账单不存在"};
 if(idemKey){var _dup=creditRepayList().filter(function(r){
   return r.idemKey===idemKey})[0];
  if(_dup)return{ok:true,duplicate:true,rec:_dup,
   owed:creditOwedOf(b),settled:!!b.creditSettled}}
 var owed=creditOwedOf(b);
 if(owed<=0)return{ok:false,msg:"这单没有未结清挂账"};
 amount=Math.round((parseFloat(amount)||0)*100)/100;
 if(amount<=0)return{ok:false,msg:"还款金额要大于0"};
 if(amount>owed+0.001)return{ok:false,msg:"还款超过未结清挂账 "+money(owed)};
 method=method||"现金";
 if(isCreditMethod(method))return{ok:false,msg:"还款不能再挂账"};
 b.creditPaid=Math.round(((b.creditPaid||0)+amount)*100)/100;
 b.creditSettled=creditOwedOf(b)<=0.001;
 if(b.creditSettled)b.creditSettledAt=today()+" "+nowT();
 b._u=Date.now();
 var rec={id:uid("cr"),_u:Date.now(),idemKey:idemKey||"",billId:b.id,sign:b.sign||"",amount:amount,method:method,
  date:localToday(),bizDate:today(),time:nowT(),
  shift:currentShiftLabel(),shiftNo:shiftNoToday(),
  cashier:loginPersonName()||""};
 creditRepayList().unshift(rec);
 log("挂账还款",b.id+" "+(b.sign||"")+" 还 "+money(amount)+"（"+method+"）"
  +(b.creditSettled?" 已结清":" 还欠 "+money(creditOwedOf(b))));
 save();
 return{ok:true,rec:rec,owed:creditOwedOf(b),settled:!!b.creditSettled}}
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
