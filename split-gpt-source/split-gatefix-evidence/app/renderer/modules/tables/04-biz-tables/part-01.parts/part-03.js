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
