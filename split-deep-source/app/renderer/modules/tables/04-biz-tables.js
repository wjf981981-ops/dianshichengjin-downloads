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
function saveHandover(printIt,formal){
 ensureDayClose();
 if(formal==null)formal=!!printIt;
 var st=shiftStats(),ex=handoverExtra();
 /* 交班防重: 双击/连调第二次本班已清零, 同实交再交会生成假长款记录。
    正式交班后10分钟内本班无新单无实收且实交相同=重复交班, 拦截;
    只保存记录2秒内同实交同班次也拦。真有新单/实收不拦。 */
 var _lastHo=handoversAll().filter(function(h){
   return h.date===today()&&isFormalHandover(h)})[0];
 if(formal&&_lastHo&&!(st.orders>0)&&!(Math.abs(st.paid||0)>0.005)
  &&ex.counted===_lastHo.counted&&_lastHo.ts
  &&Date.now()-_lastHo.ts<600000){
  toast("刚交过班了，别重复交班（本班还没有新单）");return false}
 if(window._hoSaveAt&&Date.now()-window._hoSaveAt<2000
  &&window._hoSaveKey===(formal?"F":"R")+"|"+st.shiftFrom+"|"+ex.counted){
  toast("交班正在保存，别重复点");return false}
 window._hoSaveAt=Date.now();
 window._hoSaveKey=(formal?"F":"R")+"|"+st.shiftFrom+"|"+ex.counted;
 var text=handoverText(st,ex);
 S.handovers.unshift({id:uid("ho"),date:st.date,time:nowT(),ts:Date.now(),_u:Date.now(),
  formal:!!formal,recordOnly:!formal,shiftNo:shiftNoToday(),
  from:ex.from,to:ex.to,reserve:ex.reserve,counted:ex.counted,
  cashAmt:st.cashAmt,paid:st.paid,gross:st.gross,orders:st.orders,
  dinePaid:st.channels?st.channels.dine.paid:0,fastPaid:st.channels?st.channels.fast.paid:0,
  dineOrders:st.channels?st.channels.dine.orders:0,fastOrders:st.channels?st.channels.fast.orders:0,
  diff:handoverCashDiff(st,ex),note:ex.note,
  cashRefund:st.cashRefund||0,byCashier:st.byCashier||[],
  diffReason:ex.diffReason||"",
  shiftFrom:st.shiftFrom||""});
 archiveOverflow("handovers","handoversArchive",200); /* 超200归档不删, 报表读全量(审计52) */
 log(formal?"交班":"交班记录保存（未交班）",
  "本班实收 "+money(st.paid)+" · 现金 "+money(st.cashAmt)
  +(ex.from?" · 交班人 "+ex.from:"")+(ex.to?" · 接班人 "+ex.to:""));
 save();
 if(printIt)enqueuePrint("交接单",text,"前台","",{ticketType:"shift"});
 else toast("交班记录已保存");
 return true}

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
function autoBackupOnHandover(reason){
 var why=reason||"交班自动备份";
 if(!flushSave()){log("自动备份失败",why+"前数据未保存，备份未做");
  try{toast(why+"备份失败：数据未保存成功，先处理保存再备份")}catch(e){}
  return false}
 if(window.dscjDb&&window.dscjDb.backupNow){
  window.dscjDb.backupNow((S.settings&&S.settings.dbRetentionDays)||30)
   .then(function(r){
    if(r&&r.ok){S.lastAutoBackup={at:new Date().toLocaleString("zh-CN",{hour12:false}),
      file:r.file||"",images:r.images||0,reason:why};
     log("自动备份",why+"完成 · "+(r.file||"")+" · 图片"+(r.images||0)+"张");save()}
    else{log("自动备份失败",why+"："+((r&&r.error)||"未知原因"));
     try{toast(why+"备份失败："+((r&&r.error)||"未知原因"))}catch(e){}}})
   .catch(function(e){log("自动备份失败",why+"："+String(e&&e.message||e));
    try{toast(why+"备份失败："+String(e&&e.message||e))}catch(_e){}});
  return true}
 /* 无本地数据库(浏览器/安卓): 写浏览器存储, 写成功才记成功 */
 try{var payload=JSON.stringify(backupPayload("handover-auto"));
  localStorage.setItem("dscj_auto_backup",payload);
  S.lastAutoBackup={at:new Date().toLocaleString("zh-CN",{hour12:false}),bytes:payload.length,
   reason:why};
  log("自动备份",why+"完成 · "+Math.round(payload.length/1024)+"KB");
  save();return true}
 catch(e){log("自动备份失败",why+"：浏览器存储写不下");
  try{toast(why+"备份失败：浏览器存储写不下，请导出备份文件")}catch(_e){}
  return false}}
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
function memberSearch(q){
 q=String(q||"").trim();if(!q)return[];
 bigMemberSearchDb(q);
 var qd=q.replace(/\D/g,"");
 return S.members.filter(function(m){
  if(m.name.indexOf(q)>=0)return true;
  if(m.cardNo&&m.cardNo.toLowerCase().indexOf(q.toLowerCase())>=0)return true;
  if(qd.length<3)return false;
  var pd=String(m.phone||"").replace(/\D/g,"");
  if(String(m.phone||"").indexOf("*")<0)
   return pd.indexOf(qd)===0||pd.slice(-qd.length)===qd;
  var head=pd.slice(0,3),tail=pd.slice(-4);
  return (qd.length<=3&&head.indexOf(qd)===0)
   ||(qd.length===4&&tail===qd)
   ||(qd.length>=7&&head===qd.slice(0,3)&&tail===qd.slice(-4))}).slice(0,6)}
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
function memberCouponsHtml(m){
 if(!m)return "";
 var list=(m.coupons||[]).filter(function(c){return !c.used&&c.status!=="已使用"&&c.status!=="已过期"});
 var extra=(m.coupon&&!m.coupon.used)?[m.coupon]:[];
 var _seenMC={},all=extra.concat(list).filter(function(c){
  var _k=c.id||"";if(_k&&_seenMC[_k])return false;if(_k)_seenMC[_k]=1;return true});/* m.coupon 是 coupons[0] 别名，不重复显示 */
 if(!all.length)return '<div class="mem-coupons"><span class="muted">优惠券：暂无可用券</span></div>';
 return '<div class="mem-coupons"><span class="muted">优惠券 '+all.length+' 张：</span>'
  +all.map(function(c){
   return '<span class="mem-coupon-chip">'+esc(c.name||("满"+(c.threshold||0)+"减"+(c.amount||0)))
    +(c.amount?" · "+c.amount:"")+(c.expireAt||c.exp?" · 至"+esc(c.expireAt||c.exp):"")+'</span>'}).join("")+"</div>"}
function memBarInner(ctx,selId){
 var m=selId?memberById(selId):null;
 if(m){var _same=m.phone?S.members.filter(function(x){
   return x.id!==m.id&&x.phone===m.phone}):[];
  if(ctx==="table"||ctx==="co"){
   var _tb=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
   var _off=ctx==="co"?!!(typeof co!=="undefined"&&co&&co.noMemberPrice):!!(_tb&&_tb.noMemberPrice);
   var _coupons=(m.coupons||[]).filter(function(c){return !c.used&&c.status!=="已使用"&&c.status!=="已过期"});
   if(m.coupon&&!m.coupon.used&&!_coupons.some(function(c){return c.id===m.coupon.id}))_coupons=[m.coupon].concat(_coupons);
   return '<div class="mem-box"><div class="mem-box-head"><b>'+esc(m.name)+'</b>'
    +'<span>'+esc(maskPhone(m.phone))+'</span><span class="badge b-res">'+esc(m.level)+'</span>'
    +(ctx==="co"?'<span>'+(m.cardNo?"卡号 "+esc(m.cardNo)+" · ":"")+"余额 "+money(m.balance)+" · 积分 "+(m.points||0)+'</span>':"")
    +'<button class="btn mem-exit" data-act="mem-clear" data-ctx="'+ctx+'">退出登录</button></div>'
    +(ctx==="co"?"":'<div class="mem-box-info">'+(m.cardNo?"卡号 "+esc(m.cardNo)+" · ":"")
    +"余额 "+money(m.balance)+" · 积分 "+(m.points||0)+"</div>")
    +'<div class="mem-box-btns">'
    +'<button class="btn" data-act="mem-box-coupons" data-ctx="'+ctx+'" data-id="'+m.id+'">优惠券<small>'
    +(_coupons.length?"可使用 "+_coupons.length+" 张":"暂无可用券")+'</small></button>'
    +'<button class="btn" data-act="mem-box-points" data-ctx="'+ctx+'" data-id="'+m.id+'">积分<small>'
    +((m.points||0)>0?"可抵扣 · "+m.points+" 分":"0 分")+'</small></button>'
    +'<button class="btn'+(_off?" on":"")+'" data-act="mem-box-price" data-ctx="'+ctx+'" data-id="'+m.id+'">'
    +(_off?"恢复会员价":"取消会员价")+'<small>'+(_off?(ctx==="co"?"本单已取消":"本桌已取消"):(ctx==="co"?"本单按原价":"本桌按原价"))+'</small></button>'
    +'</div>'
    +(ctx==="co"?'<label class="switch" style="display:flex;margin-top:10px;white-space:nowrap;align-items:center;gap:8px"><input type="checkbox" id="co-use-balance"> 用会员余额抵扣 <small>5</small></label>':"")
    +'<div id="memBoxDetail-'+ctx+'" style="display:none;margin-top:8px"></div>'
    +(_same.length?'<div class="mem-res"><span class="muted">同手机号其他卡，点一下直接换卡：</span>'
     +_same.map(function(x){
      return '<button data-act="mem-pick" data-ctx="'+ctx+'" data-id="'+x.id+'"><b>'+esc(x.name)
       +'</b><span class="badge b-res">'+esc(x.level)+'</span><span>'+esc(maskPhone(x.phone))
       +(x.cardNo?" · 卡号 "+esc(x.cardNo):"")+"</span>"
       +'<span class="muted">余额 '+money(x.balance)+" · 积分 "+x.points+"</span></button>"}).join("")+"</div>":"")
    +'</div>'}
  return '<div class="row"><span class="mem-tag">会员</span>'
  +'<span class="mem-sel"><b>'+memInfo(m)+"</b></span>"
  +'<span class="grow"></span><button class="btn" data-act="mem-clear" data-ctx="'+ctx+'">取消选择</button></div>'
   +memberCouponsHtml(m)
  +(_same.length?'<div class="mem-res"><span class="muted">同手机号其他卡，点一下直接换卡：</span>'
   +_same.map(function(x){
    return '<button data-act="mem-pick" data-ctx="'+ctx+'" data-id="'+x.id+'"><b>'+esc(x.name)
     +'</b><span class="badge b-res">'+esc(x.level)+'</span><span>'+esc(maskPhone(x.phone))
     +(x.cardNo?" · 卡号 "+esc(x.cardNo):"")+"</span>"
     +'<span class="muted">余额 '+money(x.balance)+" · 积分 "+x.points+"</span></button>"}).join("")+"</div>":"")}
 return '<div class="row"><span class="mem-tag">选会员</span>'
  +'<input data-mem-q="'+ctx+'" inputmode="tel" autocomplete="off" placeholder="选会员手机号" aria-label="选会员手机号" value="'+esc(memQ[ctx]||"")+'">'
  +'</div><div id="memRes-'+ctx+'">'+memResultsHtml(ctx)+"</div>"}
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
function mergeOwnersInto(main,x){
 var list=[];
 [main,x].forEach(function(t){
  tableMemberOwners(t).forEach(function(o){
   var ex=list.filter(function(y){return y.memberId===o.memberId})[0];
   if(ex){ex.amt=Math.round((ex.amt+o.amt)*100)/100;
    if(o.tableName&&ex.tableName.indexOf(o.tableName)<0)
     ex.tableName+=(ex.tableName?"+":"")+o.tableName}
   else list.push({memberId:o.memberId,tableName:o.tableName,amt:o.amt})})});
 return list}
function memberOwnersNoteHtml(t){
 var owners=tableMemberOwners(t).filter(function(o){return memberById(o.memberId)});
 if(owners.length<2)return"";
 return '<div class="muted" style="margin:0 0 10px">并台会员归属：'
  +owners.map(function(o){return esc(memberById(o.memberId).name)
   +"（"+esc(o.tableName||"")+" "+money(o.amt)+"）"}).join("、")
  +"。积分和累计消费按各桌金额比例分配，主会员为上方所选会员，不静默丢弃其他会员。</div>"}
function releaseLinks(t){linkMembers(t).forEach(function(x){
 x.link="";x.status="free";x.order=[];x.people=0;x.deposit=0;x.waiter="";x.openedAt="";x.openedAtISO="";x.memberId="";x.memberOwners=[];x.prebillAt="";x.prebillSig=""})}
function applyLink(main,members,fromOpen){
 members.forEach(function(x){
  var _owners=mergeOwnersInto(main,x);
  main.order=main.order.concat(x.order);repairOrderKeys(main.order);
  if(!fromOpen)main.people+=x.people||0;
  if(x.deposit>0){depositTransferLedger(x,main,x.deposit,"联台押金转主桌");
   main.deposit+=x.deposit}
  if(!main.memberId&&x.memberId)main.memberId=x.memberId;
  main.memberOwners=_owners;
  x.order=[];x.people=0;x.deposit=0;x.status="busy";x.link=main.id;x.memberId="";x.memberOwners=[];x.paidAt="";x.prebillAt="";x.prebillSig="";
  if(!main.waiter)main.waiter=x.waiter;if(!main.openedAt)main.openedAt=x.openedAt})}
function tableCheckoutBusy(t){return !!(t&&typeof co!=="undefined"&&co&&!co._done&&co.tableId===t.id)}
function mergeGuardReason(main,others){
 if(!main)return "主桌不存在";
 if(main.status!=="busy")return main.name+" 不在营业中，不能并台";
 if(main.link)return main.name+" 已联台，先解除联台再并台";
 if(main.locked)return main.name+" 已锁台，先解锁再并台";
 if(tableCheckoutBusy(main))return main.name+" 正在结账，先结完或关结账窗再并台";
 var seen={},bad="";
 (others||[]).forEach(function(x){
  if(bad||!x||x===main||seen[x.id])return;seen[x.id]=1;
  if(x.status==="paid")bad=x.name+" 已结账待清台，先清台再并台（防重复营业额）";
  else if(x.status==="reserved")bad=x.name+" 已预订，不能并台";
  else if(x.status!=="busy")bad=x.name+" 不在营业中，不能并台";
  else if(x.link)bad=x.name+" 已联台，先解除联台再并台";
  else if(linkMembers(x).length)bad=x.name+" 是联台主桌，先解除联台再并台";
  else if(x.locked)bad=x.name+" 已锁台，先解锁再并台";
  else if(tableCheckoutBusy(x))bad=x.name+" 正在结账，先结完再并台"});
 return bad}
function mergeInto(main,others){
 var _seen={},_others=(others||[]).filter(function(x){
  if(!x||x===main||_seen[x.id])return false;_seen[x.id]=1;return true});
 var _bad=mergeGuardReason(main,_others);
 if(_bad){if(typeof toast==="function")toast(_bad);return false}
 _others.forEach(function(x){
  var _owners=mergeOwnersInto(main,x);
  main.order=main.order.concat(x.order);repairOrderKeys(main.order);
  main.people+=x.people||0;
  if(x.deposit>0){depositTransferLedger(x,main,x.deposit,"并台押金转主桌");
   main.deposit+=x.deposit}
  if(!main.memberId&&x.memberId)main.memberId=x.memberId;
  main.memberOwners=_owners;
  x.order=[];x.people=0;x.deposit=0;x.status="free";x.waiter="";x.openedAt="";x.openedAtISO="";x.link="";x.memberId="";x.memberOwners=[];x.paidAt="";x.prebillAt="";x.prebillSig=""});
 main.prebillAt="";main.prebillSig="";return true}
/* 桌台动态信息：开台计时 / 金额 / 状态表情 */
function elapsedText(openedAt){
 if(!openedAt)return"";
 var diff;
 if(/T/.test(String(openedAt))){var st=new Date(openedAt);
  diff=isNaN(st.getTime())?0:Math.max(0,Math.floor((Date.now()-st.getTime())/60000))}
 else{var p=String(openedAt).split(":");
  var start=parseInt(p[0],10)*60+parseInt(p[1],10);
  var now=new Date(),cur=now.getHours()*60+now.getMinutes();
  diff=cur-start;if(diff<0)diff+=1440}
 if(diff<60)return diff+"分钟";
 return Math.floor(diff/60)+"小时"+(diff%60?diff%60+"分":"")}
/* 桌台动态表情：空闲 / 营业中 / 已预订 / 滚动条，自定义里点选或自己输入；
   空值用默认表情，"none" 表示不显示，滚动条空值跟随营业中表情 */
var TABLE_EMOJI_DEF={free:"🐰",busy:"🐼",reserved:"🦊",prebill:"🐱",paid:"🐶",scroll:"🐱"};
var TABLE_ANIMALS=["🐇","🐈","🐈‍⬛","🐕","🐻","🦌","🐅","🐆","🐎","🐖","🐄","🐑","🐐","🦙","🦔","🐿️","🦦","🦥","🦨","🦡","🦘","🐘","🦒","🦓","🦛","🦏","🐪","🐫","🐒","🦍","🦧","🐢","🦎","🐊","🦢","🦩","🦚","🦜","🐓","🦃","🦆","🕊️","🐧","🦉","🦇","🐺","🦝","🦫","🦭","🐬","🐳","🦈","🐙","🦀","🦞","🦐","🐌","🦋","🐝","🐞"];
var TABLE_FACE_TO_BODY={"🐰":"🐇","🐼":"🐻","🦊":"🦌","🐱":"🐈","🐶":"🐕","🐯":"🐅","🦁":"🐆","🐵":"🐒","🐷":"🐖","🐸":"🐢","🐨":"🦥","🦄":"🦓","🐹":"🐿️","🐻‍❄️":"🐻","🐮":"🐄","🐴":"🐎","🐑":"🐑","🐔":"🐓","🐦":"🕊️","🐧":"🐧"};
var TABLE_EMOJI_BASE=["🐰","🐼","🦊","🐱","🐶","🐯","🦁","🐵","🐷","🐸"];
var TABLE_EMOJI_PICK=TABLE_EMOJI_BASE.concat(EMOJI_ICON_PICK.filter(function(e){
 return TABLE_EMOJI_BASE.indexOf(e)<0})); /* 与表情图标一致，再保留原有动物 */
var TABLE_EMOJI_ROWS=[
 ["free","空闲表情",TABLE_EMOJI_PICK],
 ["busy","营业中表情",TABLE_EMOJI_PICK],
 ["reserved","已预订表情",TABLE_EMOJI_PICK],
 ["prebill","已打预结单表情",TABLE_EMOJI_PICK],
 ["paid","结账完表情",TABLE_EMOJI_PICK],
 ["scroll","滚动条表情",TABLE_EMOJI_PICK]];
function tableEmojiRaw(status){
 ensureCustomText();
 var v=(S.theme.tableEmoji||{})[status];
 if(v==="none")return "";
 if(v){var rev={};Object.keys(TABLE_FACE_TO_BODY).forEach(function(k){
   if(!rev[TABLE_FACE_TO_BODY[k]])rev[TABLE_FACE_TO_BODY[k]]=k});
  if(rev[v])v=rev[v]}
 return v||TABLE_EMOJI_DEF[status]||""}
function tableStatusEmoji(status){
 var e=tableEmojiRaw(status);
 return e?dressedAnimalHtml(e,"tbl-emo st-"+status)+" ":""}
function tableScrollEmojiHtml(){
 ensureCustomText();
 var v=(S.theme.tableEmoji||{}).scroll;
 var e=v==="none"?"":(v||tableEmojiRaw("busy"));
 return e?dressedAnimalHtml(e,"")+" ":""}
/* 桌台灵动岛开关：总开关 + 开台/空闲/已预订各一个，关了该状态不显示灵动岛 */
function islandShowCfg(){
 var c=(S.theme&&S.theme.islandShow)||{};
 return{busy:c.busy===true,free:c.free===true,reserved:c.reserved===true}}
function islandKindOn(kind){
 if(S.theme.tableScroll!==true)return false;
 var c=islandShowCfg();
 if(kind==="free")return c.free;
 if(kind==="reserved")return c.reserved;
 return c.busy}
/* 桌台灵动岛：黑胶囊滚动会员名/电话/开台时间；开关关了不显示 */
function tableLayoutCfg(){
 var c=(S.theme&&S.theme.tableLayout)||{};
 var w=parseInt(c.cardW,10)||0,h=parseInt(c.cardH,10)||0;
 return{dir:c.dir==="col"?"col":"row",
  cols:Math.max(0,Math.min(20,parseInt(c.cols,10)||0)),
  rows:Math.max(0,Math.min(20,parseInt(c.rows,10)||0)),
  size:["s","m","l","xl"].indexOf(c.size)>=0?c.size:"m",
  cardW:w?Math.max(120,Math.min(360,w)):0,
  cardH:h?Math.max(80,Math.min(280,h)):0}}
/* 排列数量优先：横排每行/纵排每列设了数量就按数量排，卡片宽自适应；
   卡片长度(cardW)/卡片大小只在没设数量时决定每行几个 */
function tblArrangeStyle(lay,min){
 if(lay.dir==="col"){
  var cw=lay.cardW||min;
  return "grid-auto-flow:column;grid-template-rows:repeat("+(lay.rows||4)
   +",auto);grid-template-columns:none;grid-auto-columns:minmax(min(150px,100%),"
   +cw+"px);justify-content:start;overflow-x:auto;padding-bottom:6px"}
 if(lay.cols)return "grid-template-columns:repeat("+lay.cols+",minmax(0,1fr))";
 if(lay.cardW)return "grid-template-columns:repeat(auto-fill,minmax(min("
  +lay.cardW+"px,100%),"+lay.cardW+"px));justify-content:start";
 return "grid-template-columns:repeat(auto-fill,minmax("+min+"px,1fr))"}
function tableGridStyle(){
 var c=tableLayoutCfg();
 var min={s:138,m:176,l:218,xl:264}[c.size];
 var st=tblArrangeStyle(c,min);
 if(c.cardH)st+=";--tbl-card-h:"+c.cardH+"px";
 return st}
/* 桌台卡长宽自定义：桌台设置与自定义系统共用同一配置 S.theme.tableLayout.cardW/cardH */
function tableCardSizeHtml(){
 var c=tableLayoutCfg();
 var w=c.cardW||220,h=c.cardH||180;
 function row(k,label,val,min,max){
  return '<div class="row" style="align-items:center;margin-top:10px"><b>'+label+'</b>'
   +'<input type="range" min="'+min+'" max="'+max+'" step="2" value="'+val
   +'" data-tbl-size="'+k+'" aria-label="'+label+'" style="flex:1;min-width:140px">'
   +'<input type="number" min="'+min+'" max="'+max+'" step="2" value="'+val
   +'" data-tbl-size-num="'+k+'" aria-label="'+label+'数字" style="width:90px"><span>px</span></div>'}
 var tf=Math.min(160,Math.max(80,parseInt((S.theme||{}).tblFont,10)||112));
 return '<div class="tbl-size-box"><div class="row" style="align-items:center"><b>桌台卡长度</b>'
  +'<span class="muted">宽和高分别调，拖动实时预览</span><span class="grow"></span>'
  +'<button class="btn" data-act="tbl-size-reset">恢复自动大小</button></div>'
  +row("cardW","长度（宽）",w,120,360)
  +row("cardH","高度",h,80,280)
  +'<div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;margin-top:14px">'
  +'<div style="flex:1;min-width:240px"><div class="row" style="align-items:center"><b>桌台卡字大小</b>'
  +'<span class="muted">左右拉，右边实时演示，只影响桌台卡</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px">'
  +'<input type="range" min="80" max="160" step="2" value="'+tf+'" data-tbl-font="1" aria-label="桌台卡字大小" style="flex:1;min-width:140px">'
  +'<input type="number" min="80" max="160" step="2" value="'+tf+'" data-tbl-font-num="1" aria-label="桌台卡字大小数字" style="width:80px"><span>%</span>'
  +'<button class="btn" data-act="tbl-font-reset">恢复默认</button></div></div>'
  +'<div class="tbl-size-preview grid-tables tbl-'+c.size+'" style="overflow-x:auto;'+tableGridStyle()+'">'
  +'<button type="button" class="table-card busy tbl-size-demo" style="width:'+w+'px;height:auto;min-height:'+h+'px;max-height:none;box-sizing:border-box"><div class="tbl-head">'+shapeHtml({name:"A1"})+'<b class="tbl-name">A1</b></div>'
  +'<div class="tbl-body"><div class="muted">大厅 · 营业中</div><div class="muted">6人桌</div><div class="money">128.00</div><div class="muted">已开台 32分钟</div></div></button></div></div></div>'}
function tableCardSizeApply(k,v){
 if(!S.theme.tableLayout)S.theme.tableLayout={};
 var lim=k==="cardW"?[120,360]:[80,280];
 /* 另一维没设过时按预览默认值固定，避免调宽时高度塌陷、调高时宽度塌陷 */
 if(!S.theme.tableLayout.cardW)S.theme.tableLayout.cardW=220;
 if(!S.theme.tableLayout.cardH)S.theme.tableLayout.cardH=180;
 S.theme.tableLayout[k]=Math.max(lim[0],Math.min(lim[1],parseInt(v,10)||lim[0]));
 var c=tableLayoutCfg();
 $$("[data-tbl-size],[data-tbl-size-num]").forEach(function(x){
  var kk=x.getAttribute("data-tbl-size")||x.getAttribute("data-tbl-size-num");
  if(c[kk])x.value=c[kk]});
 $$(".tbl-size-demo").forEach(function(x){
  x.style.width=c.cardW+"px";x.style.height="auto";x.style.minHeight=c.cardH+"px";x.style.maxHeight="none";
  if(x.parentElement)x.parentElement.style.cssText="overflow-x:auto;"+tableGridStyle()});
 islMeasureAll();save()}


/* 用户名字背景：预设/取色/渐变双色 + 文字颜色 */
var NAME_BG_PRESETS=[["mainbg","主界面色","#F5EFE6","#7a5a24"],["blackgold","黑金","linear-gradient(150deg,#34353f,#141519 62%,#241c10)","#f5f1e6"],
 ["darkred","深红","linear-gradient(150deg,#7a1622,#3d0a10)","#ffe9e4"],
 ["darkblue","深蓝","linear-gradient(150deg,#173a6e,#0a1c38)","#e4f0ff"],
 ["darkgreen","墨绿","linear-gradient(150deg,#14532d,#07271a)","#e2ffe9"],
 ["purple","紫","linear-gradient(150deg,#5b21b6,#2a0a52)","#f1e8ff"],
 ["gold","鎏金","linear-gradient(150deg,#f0d9a0,#b98a45)","#241a08"],
 ["white","米白","linear-gradient(150deg,#fffaf0,#e8dfc8)","#241a08"],
 ["transparent","透明","transparent","#f5f1e6"]];
function nameBgCfg(){
 if(!S.theme.nameBg||typeof S.theme.nameBg!=="object")S.theme.nameBg={};
 var c=S.theme.nameBg;
 if(!c.preset)c.preset="mainbg";
 if(c.preset==="blackgold"&&!S.theme.nameBgMain20261220){c.preset="mainbg";S.theme.nameBgMain20261220=1}
 else if(c.preset!=="blackgold")S.theme.nameBgMain20261220=1;
 if(!c.c1)c.c1="#34353f";if(!c.c2)c.c2="#241c10";
 if(!c.text)c.text="";if(c.grad===undefined)c.grad=true;
 return c}
function nameBgValue(){
 var c=nameBgCfg();
 if(c.preset==="mainbg")return /^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6";
 if(c.preset==="custom")
  return c.grad?("linear-gradient(150deg,"+c.c1+","+c.c2+")"):c.c1;
 var pr=NAME_BG_PRESETS.filter(function(x){return x[0]===c.preset})[0];
 return pr?pr[2]:NAME_BG_PRESETS[0][2]}
function applyNameBg(){
 var c=nameBgCfg(),r=document.documentElement;
 r.style.setProperty("--name-bg",nameBgValue());
 var fg=c.text;
 if(!fg){var pr=NAME_BG_PRESETS.filter(function(x){
   return x[0]===c.preset})[0];fg=pr?pr[3]:"#7a5a24"}
 r.style.setProperty("--name-fg",fg)}
function nameBgHtml(){
 var c=nameBgCfg();
 return '<div class="card" id="nameBgCard"><h3>用户名字背景</h3>'
  +'<div class="row" style="align-items:center;flex-wrap:wrap">'
  +NAME_BG_PRESETS.map(function(pr){
    return '<button class="btn'+(c.preset===pr[0]?" pri":"")
     +'" data-act="namebg-preset" data-v="'+pr[0]+'" aria-pressed="'
     +(c.preset===pr[0])+'" style="background:'+pr[2]+';color:'+pr[3]
     +'">'+pr[1]+(c.preset===pr[0]?" · 已选":"")+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;flex-wrap:wrap;margin-top:12px">'
  +'<b>自定义颜色</b><input type="color" value="'+c.c1+'" data-namebg="c1" aria-label="背景颜色一">'
  +'<input type="color" value="'+c.c2+'" data-namebg="c2" aria-label="背景颜色二">'
  +'<label class="switch"><input type="checkbox" data-namebg-grad'
  +(c.grad?" checked":"")+'> 渐变双色</label>'
  +'<b>名字文字颜色</b><input type="color" value="'+(c.text||"#f5f1e6")
  +'" data-namebg="text" aria-label="名字文字颜色">'
  +'<button class="btn" data-act="namebg-reset">恢复默认</button></div>'
  +'<div style="margin-top:14px"><span style="display:inline-flex;align-items:center;gap:10px;'
  +'padding:8px 24px 8px 10px;border-radius:999px;border:2px solid rgba(227,201,143,.9);'
  +'background:'+nameBgValue()+'"><span class="lc-avatar">罗</span>'
  +'<span style="font-size:30px;font-weight:900;letter-spacing:.1em;color:'
  +(c.text||"#f5f1e6")+'">罗夏</span></span></div></div>'}
function tableIslandHtml(info,kind){
 if(!String(info||"").trim())return "";
 /* 灵动岛没打开：桌台信息按普通文字显示在桌台卡上 */
 if(!islandKindOn(kind||"busy")){
  if(info==="空闲"||info==="已结账")return "";/* 徽章已写，不重复 */
  return '<div class="tbl-info-text">'+esc(info)+"</div>"}
 var emoH=((S.theme.tableEmoji||{}).scroll?tableScrollEmojiHtml():tableStatusEmoji(kind||"busy"));
 /* 动态效果关了也保留灵动岛胶囊，只停动画，不降成普通文字。
    短不滚/长完整滚由 islMeasureAll 按实测像素判, 不按字符数 */
 var _one='<span class="isl-copy">'+emoH+esc(info)+'</span>';
 return '<div class="tbl-scroll island-'+(kind||"busy")+islInClass(kind||"busy",info)+'" aria-label="'+esc(info)+'">'
  +'<span class="island-dot" aria-hidden="true"></span>'
  +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
  +_one+'<span class="isl-copy" aria-hidden="true">'+emoH+esc(info)+'</span>'
  +"</span></span></div>"}
/* 灵动岛恒定像素/秒: 时长=实测一份宽度/速度, 所有桌同速; 停顿1.4s后滚完整圈再循环;
   相位锚全局时钟, 整页重渲染不跳回开头 */
var _islSeen={};
function islInClass(kind,info){var k=kind+"|"+info;
 if(_islSeen[k])return "";_islSeen[k]=1;return " isl-in"}
function islSpeedPx(){var v=parseInt(S.theme&&S.theme.tableScrollSpeed,10)||12;
 return Math.max(12,Math.min(160,Math.round(540/v)))}/* 旧秒/圈->px/s, 默认12->45 */
var ISL_PAUSE_MS=1400;
function islMeasureAll(){
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 if(document.body.classList.contains("dyn-off")
   &&!document.body.classList.contains("tbl-island-on"))return;
 var speed=islSpeedPx(),jobs=[];
 $$(".tbl-scroll").forEach(function(box){
  var mask=box.querySelector(".tbl-scroll-mask"),
      inner=box.querySelector(".tbl-scroll-inner"),
      copy=box.querySelector(".isl-copy");
  if(!mask||!inner||!copy)return;
  jobs.push({box:box,inner:inner,
   copyW:copy.offsetWidth,viewW:mask.clientWidth})});/* 先批量读 */
 jobs.forEach(function(j){/* 再批量写 */
  (j.inner.getAnimations?j.inner.getAnimations():[])
   .forEach(function(a){a.cancel()});
  if(!j.copyW||!j.viewW)return;/* 隐藏中, 等下次 */
  var gap=36;
  j.box.dataset.islCopyW=j.copyW;
  j.box.dataset.islSpeed=speed;
  if(j.copyW-gap<=j.viewW+2){j.box.classList.add("island-static");
   j.box.dataset.islMode="static";j.box.dataset.islCycleMs=0;return}
  j.box.classList.remove("island-static");
  var scrollMs=j.copyW/speed*1000,cycleMs=ISL_PAUSE_MS+scrollMs;
  var anim=j.inner.animate([
   {transform:"translateX(0)",offset:0},
   {transform:"translateX(0)",offset:ISL_PAUSE_MS/cycleMs},
   {transform:"translateX("+(-j.copyW)+"px)",offset:1}],
   {duration:cycleMs,iterations:Infinity,easing:"linear"});
  anim.currentTime=performance.now()%cycleMs;/* 全局时钟相位, 重渲染不重置 */
  j.box.dataset.islMode="scroll";
  j.box.dataset.islCycleMs=Math.round(cycleMs)})}
window.addEventListener("resize",function(){
 clearTimeout(window._islRz);window._islRz=setTimeout(islMeasureAll,150)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){islMeasureAll()});
/* 桌台显示信息全可改：字段开关 / 顺序 / 名称（自定义系统里改，立即生效） */
var TABLE_FIELDS_DEF=[["name","桌台名",1],["status","状态",1],["seats","座位数",1],
 ["amount","金额",1],["member","会员",1],["phone","电话",1],["people","人数",1],
 ["opened","开台时间",1],["elapsed","已用时间",1],["reserve","预订",1],
 ["waiter","服务员",0],["type","桌台类型",0],["area","区域",0],["deposit","押金",0]];
function tableFieldsCfg(){
 var saved=Array.isArray(S.theme.tableFields)?S.theme.tableFields:[];
 var out=[],seen={};
 saved.forEach(function(f){
  var def=TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0];
  if(def&&!seen[f.k]){seen[f.k]=1;
   out.push({k:f.k,on:f.on!==false,label:f.label||def[1]})}});
 TABLE_FIELDS_DEF.forEach(function(d){
  if(!seen[d[0]])out.push({k:d[0],on:!!d[2],label:d[1]})});
 S.theme.tableFields=out;return out}
/* 桌台霓虹状态：开台 busy / 已打预结单 prebill / 预订 reserved / 结账完 paid；空闲 free 不显示霓虹特效。
   预结单绑订单签名，加菜退菜后自动变回开台色；联台成员跟随主桌 */
var TABLE_NEON_DEF={busy:"#ff5a1f",prebill:"#e0218a",reserved:"#2f7bff",paid:"#00c853",free:"#22c55e"};
/* 桌台卡背景：每种状态 彩虹/单色/无 + 单色颜色，存 S.theme.tableBg */
var TABLE_BG_DEF={free:{mode:"solid",color:"#F5EFE6"},busy:{mode:"rainbow",color:"#ffd9c2"},
 prebill:{mode:"rainbow",color:"#f9cfe6"},reserved:{mode:"rainbow",color:"#c9defc"},
 paid:{mode:"rainbow",color:"#c8eed6"}};
function tableBgCfg(){var c=(S.theme&&S.theme.tableBg)||{},out={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  var v=c[k]||{},d=TABLE_BG_DEF[k];
  out[k]={mode:["rainbow","solid","none"].indexOf(v.mode)>=0?v.mode:d.mode,
   color:/^#[0-9a-fA-F]{6}$/.test(v.color||"")?v.color:d.color}});
 return out}
function tableNeonColors(){
 var c=(S.theme&&S.theme.tableNeonColors)||{},out={};
 ["busy","prebill","reserved","paid","free"].forEach(function(k){
  out[k]=/^#[0-9a-fA-F]{6}$/.test(c[k]||"")?c[k]:TABLE_NEON_DEF[k]});
 return out}

/* 桌台边框：颜色边 / 彩虹边 / 无边，存 S.theme.tableBorder，默认状态色宽边、空闲无宽边 */
var TABLE_BORDER_DEF={free:"none",busy:"solid",prebill:"solid",reserved:"solid",paid:"solid"};
function tableBorderCfg(){var c=(S.theme&&S.theme.tableBorder)||{},out={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  out[k]=["rainbow","solid","none"].indexOf(c[k])>=0?c[k]:TABLE_BORDER_DEF[k]});
 return out}
/* 预订桌台独立设置：与营业桌台分开存 S.theme.reserveTable，
   首次按当前自定义桌台设置抄一份，之后在预订系统里改只影响预订桌台 */
var RES_TABLE_FIELDS_DEF=[["time","预订时间",1],["name","客人姓名",1],["people","人数",1],
 ["amount","金额",1],["banquet","宴会类型",1],["sales","销售",1],["deposit","押金",1],
 ["note","备注",1]];/* 桌台卡不显示预点菜内容（罗夏 2026-12-19） */
function reserveTableCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.reserveTable){
  var lay=tableLayoutCfg();
  S.theme.reserveTable={bg:tableBgCfg(),border:tableBorderCfg(),neon:tableNeonColors(),
   neonOn:S.theme.tableNeon!==false,fontSize:17,textAuto:true,textColor:"#ffffff",
   layout:{dir:lay.dir,cols:lay.cols,rows:lay.rows,size:lay.size,cardW:lay.cardW,cardH:lay.cardH},
   showGraphic:true,showSeats:true,
   island:{on:false,free:false,reserved:false,busy:false,
    speed:S.theme.tableScrollSpeed||12,mode:S.theme.islandMode||"classic",
    colors:islandCustomColors()}}}
 var c=S.theme.reserveTable;
 if(!c.bg)c.bg={};if(!c.border)c.border={};if(!c.neon)c.neon={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  var v=c.bg[k]||{},d=TABLE_BG_DEF[k];
  c.bg[k]={mode:["rainbow","solid","none"].indexOf(v.mode)>=0?v.mode:d.mode,
   color:/^#[0-9a-fA-F]{6}$/.test(v.color||"")?v.color:d.color};
  if(["rainbow","solid","none"].indexOf(c.border[k])<0)c.border[k]=TABLE_BORDER_DEF[k];
  if(!/^#[0-9a-fA-F]{6}$/.test(c.neon[k]||""))c.neon[k]=TABLE_NEON_DEF[k]});
 if(c.neonOn===undefined)c.neonOn=true;
 c.fontSize=Math.max(12,Math.min(26,parseInt(c.fontSize,10)||17));
 if(c.textAuto===undefined)c.textAuto=true;
 if(!/^#[0-9a-fA-F]{6}$/.test(c.textColor||""))c.textColor="#ffffff";
 if(!c.layout)c.layout={};
 var l=c.layout;
 l.dir=l.dir==="col"?"col":"row";
 l.cols=Math.max(0,Math.min(20,parseInt(l.cols,10)||0));
 l.rows=Math.max(0,Math.min(20,parseInt(l.rows,10)||0));
 if(["s","m","l","xl"].indexOf(l.size)<0)l.size="m";
 l.cardW=l.cardW?Math.max(120,Math.min(360,parseInt(l.cardW,10)||0)):0;
 l.cardH=l.cardH?Math.max(80,Math.min(320,parseInt(l.cardH,10)||0)):0;
 if(c.showGraphic===undefined)c.showGraphic=true;
 if(c.showSeats===undefined)c.showSeats=true;
 if(!c.island)c.island={};
 var isl=c.island;
 ["on","free","reserved","busy"].forEach(function(k){isl[k]=isl[k]===true});
 isl.speed=Math.max(4,Math.min(30,parseInt(isl.speed,10)||12));
 if(!ISLAND_MODES.some(function(m){return m[0]===isl.mode}))isl.mode="classic";
 isl.colors=Object.assign({bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",
  glow:"#c9a86a",border:"rgba(255,255,255,.18)"},isl.colors||{});
 return c}
function reserveTableFieldsCfg(){
 var c=reserveTableCfg();
 var saved=Array.isArray(c.fields)?c.fields:[],out=[],seen={};
 saved.forEach(function(f){
  var def=RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0];
  if(def&&!seen[f.k]){seen[f.k]=1;
   out.push({k:f.k,on:f.on!==false,label:f.label||def[1]})}});
 RES_TABLE_FIELDS_DEF.forEach(function(d){
  if(!seen[d[0]])out.push({k:d[0],on:!!d[2],label:d[1]})});
 c.fields=out;return out}
function reserveIslandColors(){
 var isl=reserveTableCfg().island;
 if(isl.mode==="custom")return isl.colors;
 var m=ISLAND_MODES.filter(function(x){return x[0]===isl.mode})[0];
 return (m&&m[2])||ISLAND_MODES[1][2]}
function reserveIslandHtml(info,st,detail){
 var c=reserveTableCfg(),isl=c.island;
 /* 预订灵动岛没打开：没被详情文字覆盖的信息按文字显示在卡上 */
 if(!isl.on||!isl[st])return detail||info==="空闲"?"":'<div class="tbl-info-text">'+esc(info)+"</div>";
 var col=reserveIslandColors();
 var bg=isl.mode==="rainbow"
  ?"background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff,#ff5a1f);background-size:220% 100%"
  :isl.mode==="aurora"
  ?"background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff,#0f3d3e);background-size:220% 100%"
  :"";
 var style="--isl-bg1:"+col.bg1+";--isl-bg2:"+col.bg2+";--isl-text:"+col.text
  +";--isl-dot:"+col.dot+";--isl-glow:"+col.glow+";--isl-border:"+col.border
  +(bg?";"+bg:"");
 var emoH=tableStatusEmoji(st==="busy"?"busy":st==="reserved"?"reserved":"free");
 var _one='<span class="isl-copy">'+emoH+esc(info)+'</span>';
 return '<div class="tbl-scroll island-'+st+islInClass("res-"+st,info)
  +'" style="'+style+'" aria-label="'+esc(info)+'">'
  +'<span class="island-dot" aria-hidden="true"></span>'
  +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
  +_one+'<span class="isl-copy" aria-hidden="true">'+emoH+esc(info)+'</span>'
  +"</span></span></div>"}
/* 菜品卡悬停细边：开关 + 颜色，自定义系统里改，存 S.theme.dishHover{on,preset,colors} */
var DISH_HOVER_DEF=["#ff3b30","#ff9500","#ffcc00","#34c759","#00c7be","#007aff","#5856d6","#af52de","#ff2d55"];
var DISH_HOVER_PRESETS=[
 ["rainbow","彩虹",DISH_HOVER_DEF],
 ["gold","鎏金",["#8a6420","#c9a86a","#ffe9b0","#b98a45","#fff6dd","#a97c3f"]],
 ["neon","霓虹粉青",["#ff2d95","#ff6ec7","#00e5ff","#2979ff","#b45cff","#ff2d95"]],
 ["aurora","极光",["#00c2a8","#34e07a","#4da3ff","#b45cff","#00e5ff","#0f8a70"]],
 ["flame","火焰",["#ff3b30","#ff6a00","#ffb300","#ff2d55","#ff9500","#c81e1e"]],
 ["ice","冰蓝",["#7dd3fc","#38bdf8","#2563eb","#a5f3fc","#818cf8","#e0f2fe"]],
 ["candy","糖果粉紫",["#ff8fab","#ffc2d1","#c77dff","#ff5d8f","#f9c5d5","#9d4edd"]]];
function dishHoverCfg(){
 var c=(S.theme&&S.theme.dishHover)||{};
 var cols=Array.isArray(c.colors)?c.colors.filter(function(x){
  return /^#[0-9a-fA-F]{6}$/.test(x||"")}):[];
 if(cols.length<2)cols=DISH_HOVER_DEF.slice();
 return{on:c.on!==false,preset:c.preset||"rainbow",colors:cols}}
function dishHoverGradient(cfg){
 var cols=(cfg||dishHoverCfg()).colors;
 return cols.concat([cols[0]]).join(",")}
function orderSig(order){return (order||[]).map(function(i){
 return i.key+":"+i.qty+":"+i.status+":"+i.price}).join("|")}
/* 预订提醒时段：预订时间前 2 小时才显示（如 19:00 预订，17:00 起提醒）；
   来人开台了预订灵动岛就取消，营业中灵动岛只滚开台信息，不再带「已预订」 */
function bizSettings(){
 if(!S.settings.biz)S.settings.biz={};
 var b=S.settings.biz;
 var def={openTime:"09:00",closeTime:"22:00",serviceFeePct:0,
  roundMode:"none",autoClearTable:true,autoClearDelayMin:0,autoPrintBill:true,showWaitTopBtn:false,
  defaultPeople:2,defaultDeposit:0,stockWarn:true,reserveRemindMin:120};
 Object.keys(def).forEach(function(k){if(b[k]===undefined)b[k]=def[k]});
 return b}
/* 自动清台延迟：到点且仍是已结账待清状态才清，期间重开台/手动清台不误清 */
setInterval(function(){try{
 if(!S||!S.tables||!bizSettings().autoClearTable)return;
 var changed=false;
 S.tables.forEach(function(t){
  if(t.autoClearAt&&Date.now()>=t.autoClearAt){
   if(t.status==="paid"){resCompleteForTable(t,null);t.status="free";t.order=[];t.people=0;t.deposit=0;t.openedAt="";t.openedAtISO="";t.memberId="";t.memberOwners=[];t.paidAt="";changed=true;log("自动清台",t.name)}
   t.autoClearAt=0;changed=true}});
 if(changed){save();if(view==="biz")render()}
}catch(e){}},5000);
function reserveDue(r){
 if(!r)return false;
 var p=String(r.time||"").split(":");
 var mins=parseInt(p[0],10)*60+parseInt(p[1],10);
 if(isNaN(mins))return true;
 var now=new Date();
 return mins-(now.getHours()*60+now.getMinutes())<=(bizSettings().reserveRemindMin||120)}
function tableNeonState(t,r){
 if(!t)return "free";
 if(t.link){var main=tableById(t.link);if(main&&main!==t)return tableNeonState(main)}
 if(t.status==="busy")
  return (t.prebillAt&&t.prebillSig===orderSig(t.order))?"prebill":"busy";
 if(t.status==="reserved")return "reserved";
 if(t.paidAt)return "paid";
 return reserveDue(r)?"reserved":"free"}
function tableFieldValue(f,t,r,ctx){
 ctx=ctx||{};
 var mm=t.memberId?memberById(t.memberId):null,busy=t.status==="busy"&&!ctx.main;
 var defLb=(TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0]||[])[1];
 var pre=f.label!==defLb?esc(f.label)+" ":"";
 switch(f.k){
  case "name":if(ctx.headName)return null;
   return{html:(pre?'<span class="muted">'+pre+'</span>':"")
   +'<b class="tbl-name">'+esc(t.name)+'</b> '};
  case "status":var ns=tableNeonState(t,r);
   var idleRes=t.status!=="busy"&&!t.paidAt&&(t.status==="reserved"||!!r);
   return{html:(pre?'<span class="muted">'+pre+'</span>':"")
   +tableStatusEmoji(ns)
   +(ns==="prebill"?'<span class="badge b-prebill">已打预结单</span>'
    :ns==="busy"?'<span class="badge b-busy">营业中</span>'
    :idleRes?'<span class="badge b-free">空闲</span> '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>'
    :ns==="paid"?'<span class="badge b-paid">已结账</span>'
     +((t.status==="reserved"||r)?' '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>':"")
    :'<span class="badge b-free">空闲</span>')
   +(ns==="prebill"&&t.prebillAt?'<div class="muted" style="margin-top:6px">预结单 '+esc(t.prebillAt)+' 打</div>'
    :ns==="paid"&&t.paidAt?'<div class="muted" style="margin-top:6px">结账完 '+esc(t.paidAt)+' · 待清台</div>':"")
   +(busy&&mm?' <span class="badge b-member">会员 '+esc(mm.name)+'</span>':"")
   +((ctx.ms&&ctx.ms.length)||ctx.main?' <span class="badge b-res">联台</span>':"")
   +(ctx.main?'<div style="margin-top:6px">主桌 '+esc(ctx.main.name)+'</div>'
    :ctx.ms&&ctx.ms.length?'<div style="margin-top:6px">联 '
     +ctx.ms.map(function(x){return esc(x.name)}).join("、")+'</div>':"")};
  case "seats":return t.seats?{html:'<div class="muted">'+pre+t.seats+'人桌</div>'}:null;
  case "type":return t.type?{html:'<div class="muted">'+pre+esc(t.type)+'</div>'}:null;
  case "area":return t.area?{html:'<div class="muted">'+pre+esc(t.area)+'</div>'}:null;
  case "amount":return busy?{html:'<div class="money tbl-amt" style="margin-top:6px">'
   +(pre?'<span class="muted">'+pre+'</span>':"")
   +(ctx.amountText||money(orderTotal(t.order||[])))+'</div>'}:null;
  case "member":return busy&&mm?{island:1,text:f.label+" "+mm.name}:null;
  case "phone":return busy&&mm&&mm.phone?{island:1,text:f.label+" "+mm.phone}:null;
  case "people":return busy&&t.people?{island:1,text:(pre?f.label+" ":"")+t.people+"人"}:null;
  case "opened":return busy&&t.openedAt?{island:1,text:f.label+" "+t.openedAt}:null;
  case "elapsed":return busy&&t.openedAt?{island:1,text:(pre?f.label+" ":"已用")+elapsedText(t.openedAtISO||t.openedAt)}:null;
  case "waiter":return busy&&t.waiter?{island:1,text:f.label+" "+t.waiter}:null;
  case "deposit":return busy&&t.deposit?{island:1,text:f.label+" "+money(t.deposit)}:null;
  case "reserve":
   /* 来人开台了：预订灵动岛取消，营业中只显示开台信息；
      预订单本身不取消，结账/清台后下一单预订照常显示。
      预订信息必须真显示在桌卡上：时间/客人/人数/电话/类型/销售/备注，
      灵动岛开着滚动显示，关着按普通文字显示（罗夏 2026-12-19） */
   if(t.status==="busy")return null;
   var _ri=r?["预订 "+(r.time||""),r.name||"",r.people?r.people+"人":"",
     r.phone||"",r.banquet||"",r.sales?"销售 "+r.sales:"",
     r.deposit?"押金 "+money(r.deposit):"",
     r.note||""].filter(Boolean).join(" · "):"";/* 桌台卡灵动岛/文字不显示预点菜内容（罗夏 2026-12-19），其余预订信息保留 */
   if(t.paidAt)return{island:1,reserve:!!(t.status==="reserved"||r),
    text:_ri?"已结账 · "+_ri:(t.status==="reserved"?"已结账 · 已预订 · 未登记客人信息":"已结账")};
   if(r)return{island:1,reserve:1,text:_ri};
   if(t.status==="reserved")
    return{island:1,reserve:1,text:"已预订 · 未登记客人信息"};
   return{island:1,text:"空闲"};
  default:return null}}
function tableFieldsHtml(t,r,ctx){
 var html="",parts=[];
 function flush(){
  if(parts.length){var ns2=tableNeonState(t,r);
   /* 预订提醒排在灵动岛最后（营业中已不带预订，见上） */
   var ordered=parts.filter(function(p){return !p.reserve})
    .concat(parts.filter(function(p){return p.reserve}));
   var hasRes=ordered.some(function(p){return p.reserve});
   var kind2=ns2==="paid"||ns2==="free"?(hasRes?"reserved":"free"):ns2;
   html+=tableIslandHtml(ordered.map(function(p){return p.text}).join(" · "),kind2);parts=[]}}
 tableFieldsCfg().forEach(function(f){
  if(!f.on)return;
  var v=tableFieldValue(f,t,r,ctx);
  if(!v)return;
  if(v.island)parts.push(v);
  else{flush();html+=v.html}});
 flush();return html}

/* ---------- 烘焙中心：蛋糕预订 / 现烤出炉 / 保质期 / 切片称重 / 牌子蜡烛糖冰 ---------- */
function ensureBakery(){
 if(!S.bakery)S.bakery={};
 var b=S.bakery;
 if(!Array.isArray(b.cakes)||!b.cakes.length)b.cakes=[
  {id:uid("ck"),name:"鲜奶油蛋糕",sizes:"6寸 128 / 8寸 168 / 10寸 218",price:128,shelfDays:2},
  {id:uid("ck"),name:"芒果慕斯蛋糕",sizes:"6寸 148 / 8寸 188",price:148,shelfDays:2},
  {id:uid("ck"),name:"提拉米苏",sizes:"6寸 158 / 8寸 198",price:158,shelfDays:3},
  {id:uid("ck"),name:"草莓奶油蛋糕",sizes:"6寸 138 / 8寸 178",price:138,shelfDays:2},
  {id:uid("ck"),name:"现烤吐司",sizes:"整条 28 / 切片称重",price:28,shelfDays:3},
  {id:uid("ck"),name:"牛角包",sizes:"单个 12 / 称重",price:12,shelfDays:2}];
 if(!Array.isArray(b.reservations))b.reservations=[];
 if(!Array.isArray(b.batches))b.batches=[];
 if(!b.accessories)b.accessories={plaque:0,candle:3,sugar:1,ice:2};
 return b}
function bakeryExpireState(batch){
 var exp=new Date(String(batch.expireAt).replace(/-/g,"/")).getTime();
 var left=exp-Date.now();
 if(batch.status==="已售完")return["已售完","b-free"];
 if(left<0)return["已过期","b-off"];
 if(left<6*3600000)return["临期 "+Math.max(1,Math.round(left/3600000))+" 小时","b-busy"];
 return["在售 · 剩 "+Math.ceil(left/86400000)+" 天","b-free"]}
function bakerySliceTotal(){
 var p=document.getElementById("bk-slice-price"),
  w=document.getElementById("bk-slice-weight"),
  t=document.getElementById("bk-slice-total");
 if(p&&w&&t)t.textContent=money(
  Math.round((parseFloat(p.value)||0)*(parseFloat(w.value)||0)*100)/100)}

