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
