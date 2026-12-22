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
