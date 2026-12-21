/* 点食成金主脚本模块 09-bills-license-brand.js：账单/挂单/AI管家/授权/品牌/远程（原 index.html 22400-24485 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 账单 ---------- */

/* 一单一发票：每单最多一张有效正票；红冲生成负数红票，净额归零后才可重开 */
function ensureInvoiceCfg(){
 if(!S.financeExtra)S.financeExtra={};
 var fx=S.financeExtra;
 if(!fx.invoiceChannel)fx.invoiceChannel={provider:"",apiUrl:"",appKey:"",appSecret:"",type:"数电普通发票",auto:false};
 if(!Array.isArray(S.invoiceRecords))S.invoiceRecords=[];
 /* 旧账单只勾了开票没记录的，补登记防重复开 */
 (S.bills||[]).forEach(function(b){
  if(b.invoice&&b.invoice.on&&!S.invoiceRecords.some(function(r){return r.billId===b.id})){
   var amt=Math.round(((b.voided?(b.voidedAmt||b.paid||0):(b.paid||0)))*100)/100;
   if(amt>0){var rec={id:uid("inv"),localNo:"INV"+String(b.id).replace(/[^0-9A-Za-z]/g,""),
    billId:b.id,type:"正字发票",status:"待开票（通道未接通）",amount:amt,
    taxRate:fx.taxRate==null?6:fx.taxRate,
    taxAmt:Math.round(amt*(fx.taxRate==null?6:fx.taxRate)/(100+(fx.taxRate==null?6:fx.taxRate))*100)/100,
    title:b.invoice.title||"个人",taxNo:b.invoice.taxNo||"",email:b.invoice.email||"",
    invoiceNo:"",date:b.date||today(),time:b.time||"",cashier:b.cashier||"",legacy:true};
    S.invoiceRecords.unshift(rec);
    if(b.voided)S.invoiceRecords.unshift({id:uid("inv"),localNo:rec.localNo+"-R",
     billId:b.id,origId:rec.id,type:"红字发票",status:"待红冲（通道未接通）",
     amount:-amt,taxRate:rec.taxRate,taxAmt:-rec.taxAmt,title:rec.title,
     taxNo:rec.taxNo,email:rec.email,invoiceNo:"",date:b.date||today(),
     time:b.time||"",cashier:b.cashier||"",reason:"退单红冲",legacy:true});
    rec.status=b.voided?"已红冲":"待开票（通道未接通）"}}});
 return fx}
function invoiceChannelReady(){
 var c=ensureInvoiceCfg().invoiceChannel;
 return !!(c.provider&&c.apiUrl&&c.appKey&&c.appSecret)}
function invoiceNetForBill(billId){
 ensureInvoiceCfg();
 return Math.round(S.invoiceRecords.filter(function(r){return r.billId===billId})
  .reduce(function(a,r){return a+(r.amount||0)},0)*100)/100}
function invoiceActiveForBill(billId){
 ensureInvoiceCfg();
 return S.invoiceRecords.filter(function(r){
  return r.billId===billId&&r.type==="正字发票"})[0]||null}
function invoiceIssue(b,opts){
 opts=opts||{};ensureInvoiceCfg();
 if(!b)return{ok:false,msg:"账单不存在"};
 if(b.voided||b.refunded)return{ok:false,msg:"已退单账单不能开票"};
 if(!(b.paid>0))return{ok:false,msg:"零元单不能开票"};
 var net=invoiceNetForBill(b.id);
 if(net>0.005)return{ok:false,msg:"这单已开票 "+money(net)+"，一单一发票不能重复开",
  rec:invoiceActiveForBill(b.id)};
 var title=(opts.title||(b.invoice&&b.invoice.title)||"个人").trim()||"个人";
 var taxNo=(opts.taxNo||(b.invoice&&b.invoice.taxNo)||"").trim().toUpperCase();
 var email=(opts.email||(b.invoice&&b.invoice.email)||"").trim();
 if(title!=="个人"&&!/^[0-9A-Z]{15,20}$/.test(taxNo))
  return{ok:false,msg:"单位开票要填15-20位税号"};
 var fx=S.financeExtra,rate=fx.taxRate==null?6:fx.taxRate;
 var amt=Math.round(b.paid*100)/100;
 var rec={id:uid("inv"),localNo:"INV"+String(b.id).replace(/[^0-9A-Za-z]/g,"")
   +(S.invoiceRecords.some(function(r){return r.billId===b.id})?"-"+Date.now().toString(36).toUpperCase():""),
  billId:b.id,type:"正字发票",
  status:invoiceChannelReady()?"待通道开具":"待开票（通道未接通）",
  amount:amt,taxRate:rate,taxAmt:Math.round(amt*rate/(100+rate)*100)/100,
  title:title,taxNo:taxNo,email:email,invoiceNo:"",
  channel:(fx.invoiceChannel.provider||""),invType:fx.invoiceChannel.type||"数电普通发票",
  date:today(),time:nowT(),cashier:loginPersonName()||b.cashier||""};
 S.invoiceRecords.unshift(rec);
 b.invoice={on:true,title:title,taxNo:taxNo,email:email,
  recordId:rec.id,status:rec.status};
 log("开票",b.id+" "+money(amt)+" "+title+" "+rec.status);
 return{ok:true,rec:rec,msg:"已按单登记开票 "+money(amt)+"（"+rec.status+"）"}}
function invoiceRed(b,amount,reason){
 ensureInvoiceCfg();
 if(!b)return{ok:false,msg:"账单不存在"};
 var net=invoiceNetForBill(b.id);
 if(net<=0.005)return{ok:false,msg:"这单没有可红冲的发票"};
 var amt=Math.min(net,Math.round((amount==null?net:amount)*100)/100);
 if(!(amt>0))return{ok:false,msg:"红冲金额不对"};
 var orig=invoiceActiveForBill(b.id);
 var rate=orig?orig.taxRate:(S.financeExtra.taxRate==null?6:S.financeExtra.taxRate);
 var rec={id:uid("inv"),localNo:(orig?orig.localNo:"INV"+b.id)+"-R"+Date.now().toString(36).toUpperCase(),
  billId:b.id,origId:orig?orig.id:"",type:"红字发票",
  status:invoiceChannelReady()?"待通道红冲":"待红冲（通道未接通）",
  amount:-amt,taxRate:rate,taxAmt:-Math.round(amt*rate/(100+rate)*100)/100,
  title:orig?orig.title:"个人",taxNo:orig?orig.taxNo:"",
  email:orig?orig.email:"",invoiceNo:"",date:today(),time:nowT(),
  cashier:loginPersonName()||"",reason:reason||"红冲"};
 S.invoiceRecords.unshift(rec);
 var left=invoiceNetForBill(b.id);
 if(orig)orig.status=left<=0.005?"已红冲":"部分红冲";
 if(b.invoice){b.invoice.status=left<=0.005?"已红冲":"部分红冲";
  if(left<=0.005)b.invoice.on=false}
 log("发票红冲",b.id+" -"+money(amt)+" "+rec.reason);
 return{ok:true,rec:rec,left:left,msg:"已红冲 "+money(amt)
  +(left>0.005?"，还剩已开票 "+money(left):"，净额归零可重开")}}
function invoiceModal(b){
 if(!b){toast("账单不存在");return}
 ensureInvoiceCfg();
 var net=invoiceNetForBill(b.id),rec=invoiceActiveForBill(b.id);
 if(net>0.005){
  showModal("<h2>发票 · "+esc(b.id)+"</h2>"
   +'<p>已开票净额 <b class="money">'+money(net)+"</b> · "
   +esc(rec?rec.title:"")+" · "+esc(rec?rec.status:"")+"</p>"
   +'<p class="muted">一单一发票，不能重复开。开错先红冲，净额归零后才能重开。</p>'
   +'<label class="f"><span>红冲原因</span><input id="inv-red-reason" placeholder="退单/抬头错误"></label>'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
   +'<button class="btn danger" data-act="bill-invoice-red" data-id="'+b.id+'">整票红冲</button></div>',true);
  return}
 showModal("<h2>开票 · "+esc(b.id)+"</h2>"
  +'<p>开票金额 <b class="money">'+money(b.paid||0)+"</b>（按本单实收，一单一发票）</p>"
  +'<label class="f"><span>发票抬头</span><input id="inv-m-title" value="'
  +esc((b.invoice&&b.invoice.title)||"个人")+'"></label>'
  +'<label class="f"><span>税号（单位必填）</span><input id="inv-m-tax" value="'
  +esc((b.invoice&&b.invoice.taxNo)||"")+'"></label>'
  +'<label class="f"><span>发票邮箱</span><input id="inv-m-email" value="'
  +esc((b.invoice&&b.invoice.email)||"")+'"></label>'
  +'<p class="muted">'+(invoiceChannelReady()
    ?"电子发票通道已配置，登记后待通道开具。"
    :"电子发票通道未接通，先登记待开票，不冒充已开出真发票。")+"</p>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="bill-invoice-issue" data-id="'+b.id+'">按单开票</button></div>',true)}
function invoiceReportRecords(){
 ensureInvoiceCfg();
 return S.invoiceRecords.filter(function(r){return repInRange(r.date)})}

function billAnomalyTags(b){
 var tags=[];
 if(b.voided)tags.push("已退单");
 if(b.refunded)tags.push("已退款");
 if(!b.voided&&!(b.paid>0))tags.push("免单/零元单");
 if(b.discount!=null&&b.discount<70)tags.push("低折扣 "+b.discount+"%");
 if(Math.abs(b.roundOff||0)>=5)tags.push("抹零较大 "+money(b.roundOff));
 if((b.items||[]).some(function(i){return i.status==="returned"}))tags.push("含退菜");
 if(b.reverseCount>0)tags.push("反结 "+b.reverseCount+" 次");
 return tags}
function billAnomalyHtml(b){
 return billAnomalyTags(b).map(function(t){
  return ' <span class="badge" style="background:#fef3c7;color:#92400e">'+esc(t)+"</span>"}).join("")}
function vBills(){
 /* 筛选日期是页面打开时定的，跨天后会把刚结的账单滤掉：过期自动回到今天 */
 if(billF.to&&billF.to<today()){billF.from=today();billF.to=today();billF.shift="全部班次"}
 var shiftOpts=shiftOptions();
 var list=S.bills.filter(function(b){
  var sl=billShiftOf(b);
  var shiftOk=!billF.shift||billF.shift==="全部班次"
   ||billF.shift===(billBizDate(b)+"|"+sl)
   ||(billF.shift==="本班"&&billBizDate(b)===today()&&sl===currentShiftLabel())
   ||(billF.shift==="上一班"&&billBizDate(b)===today()
     &&sl==="第"+(shiftNoToday()-1)+"班"+(function(){
       var hs=handoversAll().filter(function(h){
        return h.date===today()&&isFormalHandover(h)})
        .slice().sort(function(x,y){return bizMinOf(x.time)-bizMinOf(y.time)});
       var prev=hs[hs.length-2];return prev?"（"+prev.time+"起）":"（开班起）"})());
  return(!billF.from||billBizDate(b)>=billF.from)&&(!billF.to||billBizDate(b)<=billF.to)&&(!billF.table||b.label.indexOf(billF.table)>=0||String(b.id).indexOf(billF.table)>=0)
   &&(billF.pay==="全部"||b.method===billF.pay)&&shiftOk});
 list=list.slice().sort(function(a,b){return String(b.date||"")+String(b.time||"")>String(a.date||"")+String(a.time||"")?1:-1});
 var sum=list.filter(function(b){return !b.voided}).reduce(function(s,b){return s+b.paid},0);
 var creditSum=list.filter(function(b){return !b.voided}).reduce(function(s,b){return s+creditOwedOf(b)},0);
 var h='<div class="row" style="margin-bottom:14px"><button class="btn" data-act="go" data-v="biz">← 返回营业</button></div>'
  +'<div class="card"><div class="row"><label>开始日期 <input type="date" id="bf-from" value="'+esc(billF.from||"")+'"></label>'
   +'<label>结束日期 <input type="date" id="bf-to" value="'+esc(billF.to||"")+'"></label>'
   +'<button class="btn" data-act="bill-range" data-v="30">近30天</button><button class="btn" data-act="bill-range" data-v="90">近90天</button><button class="btn" data-act="bill-range" data-v="365">近一年</button>'
  +'<label>桌台/单号 <input id="bf-table" value="'+esc(billF.table)+'" placeholder=""></label>'
  +'<label>支付 <select id="bf-pay">'+["全部","微信","支付宝","现金","刷卡","签单","挂账","免单","组合支付","会员余额","团购验券","微信扫码"].map(function(p){
     return '<option '+(billF.pay===p?"selected":"")+">"+p+"</option>"}).join("")+"</select></label>"
  +'<label>班次 <select id="bf-shift">'+shiftOpts.map(function(p){
     return '<option value="'+esc(p.v)+'" '+(billF.shift===p.v?"selected":"")+">"+esc(p.t)+"</option>"}).join("")+"</select></label>"
  +'<button class="btn pri" data-act="bill-filter">查询</button><button class="btn" data-act="bill-all">全部账单</button>'
    +'<span class="grow"></span><b>共 '+list.length+' 单 · 实收 <span class="money">'+money(sum)+"</span>"
  +(creditSum>0?' · 挂账应收 <span class="money">'+money(creditSum)+"</span>（不计实收）":"")+"</b></div></div>";
 if(!list.length)return h+'<div class="card">这个条件没有账单。</div>';
 h+='<div class="card"><table><tr><th>单号</th><th>时间</th><th>班次</th><th>收银员</th><th>桌台</th><th>菜品</th><th>实收</th><th>支付</th><th>状态</th><th>操作</th></tr>'
  +list.slice(0,billLimit).map(function(b){return "<tr><td>"+b.id+"</td><td>"+b.date+" "+b.time+"</td><td>"+esc(billShiftOf(b))+"</td><td>"+esc(b.cashier||"—")+"</td><td>"+esc(b.label)+"</td><td>"
   +b.items.length+' 道</td><td class="money">'+money(b.paid)+"</td><td>"+esc(b.method)+(b.sign?"（"+esc(b.sign)+"）":"")+"</td><td>"
   +(b.voided?'<span class="badge" style="background:#fee4e2;color:#b42318">已退单</span>'
     :isDayLocked(billBizDate(b))?'<span class="badge b-res">已日结锁定</span>'
     :'<span class="badge b-free">已结账</span>')+billAnomalyHtml(b)
   +'</td><td><button class="mini" data-act="bill-detail" data-id="'+b.id+'">明细</button>'
   +(invoiceNetForBill(b.id)>0.005
     ?'<button class="mini" data-act="bill-invoice" data-id="'+b.id+'">已开票</button>'
     :(!b.voided&&b.paid>0?'<button class="mini" data-act="bill-invoice" data-id="'+b.id+'">开票</button>':""))
   +'<button class="mini" data-act="bill-reprint" title="补打 Ctrl+Shift+P" data-id="'+b.id+'">补打</button>'
   +(b.voided||isDayLocked(billBizDate(b))?"":'<button class="mini" data-act="bill-reverse" title="反结账 Ctrl+Shift+Z" data-id="'+b.id+'">反结账</button>'
     +'<button class="mini red" data-act="bill-void" title="退单 Ctrl+Shift+R" data-id="'+b.id+'">退单</button>')
   +"</td></tr>"}).join("")+"</table></div>"
  +(list.length>billLimit?'<div class="more-row"><button class="btn" data-act="bill-more">显示更多账单（'+billLimit+" / "+list.length+'）</button></div>':"")
  +"</div>";
 return h;
}
function billDetail(b){
 _printNowText=receiptText(b);
 var locked=isDayLocked(billBizDate(b));
 showModal("<h2>账单明细 · "+b.id+billAnomalyHtml(b)+"</h2>"+receiptHtml(receiptText(b,true))
 +(locked?'<p class="muted">'+esc(b.date)+' 已日结锁定，不能退菜。</p>':"")
 +((b.voided||b.refundAmt)?"<h3 style='margin:14px 0 6px'>退单记录</h3>"
   +'<div class="row"><span class="grow">'
   +(b.voided?"整单退":"退菜")+" · 退款 "+money(b.refundAmt||b.voidedAmt||0)
   +" · 现实收 "+money(b.paid)+"</span></div>"
   +(b.items||[]).filter(function(i){return b.voided||i.status==="returned"})
    .map(function(i){return '<div class="row"><span class="grow">退 '
     +esc(i.name)+" x"+i.qty+" · "+money(i.price*i.qty)+"</span></div>"}).join(""):"")
 +"<h3 style='margin:14px 0 6px'>退菜</h3>"
 +b.items.map(function(i,idx){return '<div class="row"><span class="grow">'+esc(i.name)+" x"+i.qty+" · "+money(i.price*i.qty)
   +(i.status==="returned"?"（已退）":"")+'</span>'
   +(i.status==="returned"||b.voided||locked?"":'<button class="btn" data-act="bill-return-dish" data-id="'+b.id+'" data-idx="'+idx+'">退这道</button>')
   +"</div>"}).join("")
 +(b.payTradeNo?'<p class="muted" style="margin-top:12px">真支付交易号 '+esc(b.payTradeNo)
   +(b.refunded?' · <b>已退款</b>':"")+"</p>":"")
 +(creditAmtOf(b)>0?'<p style="margin-top:12px">挂账应收 <b class="money">'
   +money(creditAmtOf(b))+'</b> · 已还款 '+money(b.creditPaid||0)
   +' · 未结清 <b class="money">'+money(creditOwedOf(b))+'</b>'
   +(b.creditSettled?'（已结清）':'')+'</p>':"")
 +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
 +(creditOwedOf(b)>0&&!b.voided
   ?'<button class="btn pri" data-act="credit-repay" data-id="'+b.id+'">挂账还款</button>':"")
 +(b.payTradeNo&&!b.refunded&&!b.voided
   ?'<button class="btn danger" data-act="bill-refund" data-id="'+b.id+'">真支付原路退款</button>':"")
 +'<button class="btn" data-act="bill-reprint" data-id="'+b.id+'">补打</button>'
 +'<button class="btn teal" data-act="print-now">重打小票</button></div>',true);
}

/* 退单：整单退 / 勾选菜品退 / 选退几份；退完自动打印退菜单 */
function billVoidModal(b){
 if(!b)return;
 if(isDayLocked(billBizDate(b))&&!isBossRole()){toast(billBizDate(b)+" 已日结锁定，退单改账要老板权限：请老板登录，或老板在日结里解锁后再退");return}
 if(b.voided||b.refunded){toast("这单已经退单，不能重复操作");return}
 var rows=(b.items||[]).map(function(i,idx){
  var dis=i.status==="returned"||isGiftItem(i);
  return '<div class="row" style="gap:10px;padding:8px 0;align-items:center">'
   +'<label class="row" style="gap:10px;flex:1;font-size:17px">'
   +'<input type="checkbox" class="void-item" data-idx="'+idx+'" data-act="void-preview" '
   +(dis?"disabled":"")+' style="width:22px;height:22px">'
   +esc(i.name)+" ×"+i.qty+" · "+money(i.price*i.qty)
   +(i.status==="returned"?"（已退）":isGiftItem(i)?"（赠菜）":"")+"</label>"
   +'<span class="muted">退</span><input type="number" class="void-qty" data-idx="'+idx
   +'" data-act="void-preview" value="'+i.qty+'" min="1" max="'+i.qty
   +'" style="width:76px" '+(dis?"disabled":"")+' aria-label="退菜数量"><span class="muted">份</span></div>'}).join("");
 showModal("<h2>退单 · "+esc(b.label)+" · "+b.id+"</h2>"
  +'<p class="muted">实收 '+money(b.paid)+' · '+esc(b.method)
  +((b.balUsed||0)>0&&b.method!=="会员余额"
   ?" · 含会员余额 "+money(Math.max(0,(b.balUsed||0)-(b._rbBal||0))):"")
  +" · "+b.date+" "+b.time+"</p>"
  +rows
  +'<p style="font-size:17px">本次退款 <b class="money" id="voidRefundAmt">'+money(0)+"</b></p>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn" data-act="bill-void-part" data-id="'+b.id+'">退所选菜品</button>'
  +'<button class="btn danger big" data-act="bill-void-all" data-id="'+b.id+'">整单退</button></div>',true)}
function billVoidSel(b){
 var sel=[];
 document.querySelectorAll(".void-item:checked").forEach(function(c){
  var idx=parseInt(c.getAttribute("data-idx"),10),it=(b.items||[])[idx];
  if(!it)return;
  var qEl=document.querySelector('.void-qty[data-idx="'+idx+'"]');
  var q=Math.max(1,Math.min(it.qty,parseInt(qEl&&qEl.value,10)||it.qty));
  sel.push({idx:idx,qty:q})});
 return sel}
function billVoidRefundCalc(b,sel){
 if(typeof creditNormalizeBills==="function")creditNormalizeBills();
 var active=(b.items||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 var sub0=active.reduce(function(a,i){return a+i.price*i.qty},0);
 var selAmt=sel?sel.reduce(function(a,x){
  var it=b.items[x.idx];return a+(it?it.price*x.qty:0)},0):sub0;
 var ratio=sub0>0?Math.min(1,selAmt/sub0):0;
 /* 会员回滚比例必须以原单为分母: ratio 以剩余菜为分母, 多次部分退直接相加
    会偏多(100元退25+25: 25%+33.3%=58.3%, 应50%)。原单额含已退行。 */
 var origSub0=(b.items||[]).filter(function(i){return !isGiftItem(i)})
  .reduce(function(a,i){return a+i.price*i.qty},0);
 var ratioOrig=origSub0>0?Math.min(1,selAmt/origSub0):ratio;
 var refund=sel?Math.min(b.paid||0,Math.round((b.paid||0)*ratio*100)/100):(b.paid||0);
 var creditCut=Math.round(creditOwedOf(b)*(sel?ratio:1)*100)/100;
 /* 预览与实际同源: 余额退回按累计比例(与 billMemberRollback 同公式),
    其余为现金/线上等原路退; 余额单 paid 含 balUsed 后预览不再是0 */
 var _rbTarget=sel?Math.min(1,(b._rollbackRatio||0)+ratioOrig):1;
 var refundBal=Math.max(0,Math.round((Math.round((b.balUsed||0)
  *_rbTarget*100)/100-(b._rbBal||0))*100)/100);
 refundBal=Math.min(refund,refundBal);
 /* 押金抵扣部分按累计比例退押金, 不进通道; 预付抵扣不在 paid 内,
    单列退回预付款账户; 通道只退剩余(refundChannel) */
 var refundDeposit=Math.max(0,Math.round((Math.round((b.depositUsed||0)
  *_rbTarget*100)/100-(b._rbDep||0))*100)/100);
 refundDeposit=Math.min(Math.max(0,refund-refundBal),refundDeposit);
 var refundPrepaid=Math.max(0,Math.round((Math.round((b.prepaid||0)
  *_rbTarget*100)/100-(b._rbPrepaid||0))*100)/100);
 var refundChannel=Math.max(0,Math.round(
  (refund-refundBal-refundDeposit)*100)/100);
 return{sub0:sub0,origSub0:origSub0,selAmt:selAmt,ratio:ratio,
  ratioOrig:ratioOrig,refund:refund,creditCut:creditCut,
  refundBal:refundBal,refundDeposit:refundDeposit,
  refundPrepaid:refundPrepaid,refundChannel:refundChannel,
  refundOther:Math.round((refund-refundBal)*100)/100}}
function billReturnTicketText(b,retItems,refund,whole){
 var tc=ensureTicketCfg("return"),cols=tkCols(tc),sep=tkSep(tc);
 var lines=tkHead(tc,"退菜单",[["桌台："+(b.label||""),"单号："+b.id],
  ["日期："+today(),"时间："+nowT()]],false);
 lines.push(sep);
 retItems.forEach(function(it){
  lines=lines.concat(tkKV(it.name+" ×"+it.qty,money(it.price*it.qty),cols))});
 lines.push(sep);
 lines=lines.concat(tkKV(whole?"整单退 · 退款金额":"退款金额",money(refund),cols));
 lines=lines.concat(tkFoot(tc,false));
 return lines.join("\n")}
function applyBillVoid(b,sel,after){
 if(!b){toast("账单不存在");return}
 if(b._voiding||b._refunding){toast("这单正在退款，别重复点");return}
 if(b.voided){toast("这单已退单，不能重复退");return}
 if(sel){ /* 归一化: 合并同行/钳数量/剔已退行, 函数层防绕过界面重复退 */
  var _selMap={},_selOut=[];
  sel.forEach(function(x){var it=(b.items||[])[x.idx];
   if(!it||it.status==="returned"||isGiftItem(it))return;
   var q=Math.max(0,Math.min(it.qty,parseInt(x.qty,10)||0));
   if(q<=0)return;
   if(_selMap[x.idx])_selMap[x.idx].qty=Math.min(it.qty,_selMap[x.idx].qty+q);
   else{_selMap[x.idx]={idx:x.idx,qty:q};_selOut.push(_selMap[x.idx])}});
  sel=_selOut;
  if(!sel.length){toast("所选菜品已退过，不能重复退");return}}
 if(isDayLocked(billBizDate(b))&&!isBossRole()){
  toast(billBizDate(b)+" 已日结锁定，退单改账要老板权限");return}
 if(!b._voidSupAuthed){
  var _vc=billVoidRefundCalc(b,sel);
  var _vAmt=Math.round((_vc.refund+(_vc.creditCut||0))*100)/100;
  var _vMsg=limitCheck("retAmt",_vAmt,"退单");
  if(_vMsg){supAuthModal("退单超限",_vMsg+"。本单退 "+money(_vAmt),
    function(){authLog("退单超限",b.id+" 退 "+money(_vAmt));
     b._voidSupAuthed=true;applyBillVoid(b,sel,after)});return}}
 /* sel=null 整单退；否则 [{idx,qty}] 勾选退 */
 var calc=billVoidRefundCalc(b,sel),refund=calc.refund;
 var retItems=sel?sel.map(function(x){var it=b.items[x.idx];
   return Object.assign({},it,{qty:x.qty,status:"sent",_idx:x.idx})})
  :(b.items||[]).filter(function(i){
   return i.status!=="returned"&&!isGiftItem(i)})
   .map(function(it){return Object.assign({},it,{status:"sent"})});
 var doApply=function(){
  billStockRestore(b,retItems,"退单回库");
  billMemberRollback(b,sel?(calc.ratioOrig!=null?calc.ratioOrig:calc.ratio):1,"退单退款");
  if(sel){
   sel.slice().sort(function(a,c){return c.idx-a.idx}).forEach(function(x){
    var it=b.items[x.idx];if(!it)return;
    it.returnedQty=Math.round(((it.returnedQty||0)+x.qty)*1000)/1000;
    if(x.qty>=it.qty)it.status="returned";
    else{it.qty-=x.qty;
     /* 退行追加末尾不插入中间: 插入会移位 stockMoves.itemIdx 致后续回库找不到/错菜 */
     b.items.push(Object.assign({},it,{qty:x.qty,status:"returned",
      returnedQty:x.qty}))}});
   b.paid=Math.max(0,Math.round((b.paid-refund)*100)/100);
   if(b.subtotal!=null)b.subtotal=Math.max(0,
    Math.round((b.subtotal-calc.selAmt)*100)/100);
   var left=(b.items||[]).some(function(i){
    return i.status!=="returned"&&!isGiftItem(i)});
   if(!left){b.voided=true;b.voidedAmt=Math.round(
     ((b.voidedAmt||0)+refund)*100)/100;b.paid=0;b.subtotal=0;
    couponReturnOnRefund(b)}
  }else{
   (b.items||[]).forEach(function(it){
    if(it.status!=="returned"&&!isGiftItem(it))
     it.returnedQty=Math.round(((it.returnedQty||0)+(it.qty||0))*1000)/1000});
   b.voided=true;b.voidedAmt=Math.round(((b.voidedAmt||0)+refund)*100)/100;
   b.paid=0;b.subtotal=0;couponReturnOnRefund(b)}
  if(calc.creditCut>0&&b.creditAmt!=null){
   b.creditAmt=Math.max(b.creditPaid||0,
    Math.round((b.creditAmt-calc.creditCut)*100)/100);
   b.creditSettled=creditOwedOf(b)<=0.001}
  if(refund>0||(calc.refundPrepaid||0)>0){
   if(!Array.isArray(b.refundPays))b.refundPays=[];
   /* 组合支付按各方式占比分 refundChannel 总额, 余额/押金不混入 */
   if(Array.isArray(b.comboPays)&&b.comboPays.length
     &&(calc.refundChannel||0)>0){
    var _comboSum=b.comboPays.reduce(function(a,cp){
     return a+(cp.amount||0)},0),_comboDone=0;
    b.comboPays.forEach(function(cp,ci){
     var _a=ci===b.comboPays.length-1
      ?Math.round((calc.refundChannel-_comboDone)*100)/100
      :(_comboSum>0?Math.round(calc.refundChannel
        *(cp.amount||0)/_comboSum*100)/100:0);
     _comboDone=Math.round((_comboDone+_a)*100)/100;
     if(_a>0)b.refundPays.push({method:cp.method,amount:_a})})}
   else if((calc.refundChannel||0)>0)
    b.refundPays.push({method:b.method||"现金",amount:calc.refundChannel});
   if((calc.refundBal||0)>0)
    b.refundPays.push({method:"会员余额",amount:calc.refundBal});
   if((calc.refundDeposit||0)>0){
    b.refundPays.push({method:"押金",amount:calc.refundDeposit});
    b._rbDep=Math.round(((b._rbDep||0)+calc.refundDeposit)*100)/100;
    depositLedgerAdd("退押金",calc.refundDeposit,
     b.depositMethod||"现金",b.depositTradeNo||"","已退",
     {billId:b.id,tableId:b.tableId||"",name:b.memberName||"",
      table:b.label||""},"退单退押金抵扣部分")}
   if((calc.refundPrepaid||0)>0){
    b.refundPays.push({method:"预付抵扣",amount:calc.refundPrepaid});
    b._rbPrepaid=Math.round(((b._rbPrepaid||0)
     +calc.refundPrepaid)*100)/100;
    var _ppAcct=b.prepaidAcctId?prepaidAcctById(b.prepaidAcctId):null;
    if(_ppAcct){_ppAcct.balance=Math.round(
      ((+_ppAcct.balance||0)+calc.refundPrepaid)*100)/100;
     prepaidLedgerAdd("退款退预付",_ppAcct,calc.refundPrepaid,
      "预付抵扣","","已退",b.id,"退单退回预付款账户")}
    else{b.prepaidRestorePending=Math.round(
      ((b.prepaidRestorePending||0)+calc.refundPrepaid)*100)/100;
     log("退预付待核",b.id+" 预付 "+money(calc.refundPrepaid)
      +" 无预付款账户对应, 待人工核对")}}}
  b._u=Date.now();
  if(Array.isArray(b.comboPays)&&b.comboPays.length){
   var keepRatio=sel?Math.max(0,1-calc.ratio):0;
   b.comboPays=b.comboPays.map(function(cp){
    return Object.assign({},cp,
     {amount:Math.round((cp.amount||0)*keepRatio*100)/100})})
    .filter(function(cp){return cp.amount>0})}
  b._voidSupAuthed=false;
  b.refundAmt=Math.round(((b.refundAmt||0)+refund)*100)/100;
  if(refund>0)invoiceRed(b,refund,sel?"退菜红冲":"退单红冲");
  log("退单",b.id+" "+(sel?"退菜":"整单退")+" 退 "+money(refund));
  cloudAudit("退单","退单 "+b.id+" 退 "+money(refund));
  /* T513 老板退已锁日单: 快照同步重算, 日报/月报/日结交班三处一致 */
  var _dcSync=isDayLocked(billBizDate(b))
   ?syncDayCloseSnapshot(billBizDate(b),"老板退已锁单 "+b.id):null;
  save();
  printStationTickets({name:b.label||"",area:b.tableArea||"",
    memberId:b.memberId||"",people:b.people||0},
   retItems,"return","退菜单",
   (!sel?"整单退 · ":"")+"退款金额 "+money(refund)
    +(calc.creditCut>0?" · 挂账应收冲减 "+money(calc.creditCut):""));
  if(after)after(refund);else{closeModal();render()}
  toast("已退单，退款 "+money(refund)
   +(calc.creditCut>0?"，挂账应收冲减 "+money(calc.creditCut):"")
   +(_dcSync&&_dcSync.adjustedAt?"，日结快照已同步实收 "
     +money((_dcSync.snapshot||{}).paid||0):"")
   +"，退菜单已自动打印，报表已冲回")};
 b._voiding=true;
 var _doApply0=doApply;
 doApply=function(){try{_doApply0()}finally{b._voiding=false;delete b._pendingRefundKey}};
 if(b.payTradeNo&&!b.refunded&&(calc.refundChannel||0)>0){
  if(!b._pendingRefundKey)b._pendingRefundKey=b.id+"-R"+Date.now().toString(36)
   +Math.random().toString(36).slice(2,7);
  flushSave(); /* 幂等键先真落账(save防抖250ms崩溃会丢), 重试同一键服务端可去重 */
  toast("正在真支付原路退款 "+money(calc.refundChannel)
   +((calc.refundBal||0)>0?"，退会员余额 "+money(calc.refundBal):"")
   +((calc.refundDeposit||0)>0?"，退押金 "+money(calc.refundDeposit):"")
   +"…");
  refundBillReal(b,calc.refundChannel,"退单",b._pendingRefundKey)
   .then(function(){b._refundPending=false;
    if(!sel)b.refunded=true;doApply()})
   .catch(function(e){b._voiding=false;
    if(e&&e.pending){b._refundPending=true;save();
     toast("退款待确认，没退单："+(e.message||e)
      +"。稍后再点退单用同一退款单号查确认，不要现金另退")}
    else toast("退款失败，没退单："+(e.message||e))});
 }else doApply()}
/* ---------- 挂单 ---------- */
function vHolds(){
 var back=isRetailMode()?'<button class="btn" data-act="go" data-v="fast">← 返回零售</button>'
  :'<button class="btn" data-act="go" data-v="biz">← 返回桌台</button>';
 var h='<div class="row" style="margin-bottom:12px">'+back+'<b style="font-size:16px">挂单 / 取单</b></div>';
 if(!S.holds.length)return h+'<div class="card">暂无挂单</div>';
 return h+'<div class="cols">'+S.holds.map(function(hd){
  return '<div class="card"><b>'+esc(hd.label)+'</b> <span class="muted">'+hd.time+" 挂单 · "+hd.items.length+' '+(MODE_UNIT[bizModeName()]||"道")+'</span>'
   +'<div class="muted" style="margin:8px 0">'+hd.items.map(function(i){return esc(i.name)+"x"+i.qty}).join("、")+"</div>"
   +'<div class="money" style="font-size:19px">'+money(orderTotal(hd.items))+"</div>"
   +'<div class="row" style="margin-top:10px"><button class="btn pri grow" data-act="hold-resume" data-id="'+hd.id+'">取单继续</button>'
   +'<button class="btn grow" data-act="hold-checkout" data-id="'+hd.id+'">直接结账</button>'
   +'<button class="btn grow" data-act="hold-del" data-id="'+hd.id+'">删挂单</button></div></div>'}).join("")+"</div>";
}

/* ---------- 老板AI管家：经营分析 + 试用/付费解锁 ---------- */
var anaRange=7;
var MODULE_VIEWS={boss:"老板AI管家"};
ALL_MODULES.forEach(function(m){MODULE_VIEWS[m[0]]=m[1]});
function currentStore(){
 return S.storeAccounts.filter(function(x){return x.id===S.currentStoreId})[0]||S.storeAccounts[0]}
/* ---------- 离线授权：签名授权码 + 防改日期 ----------
   授权码 DSCJ1.<内容>.<签名>：内容含商户号/到期日/宽限天数，ECDSA P-256 签名，
   本机只内置公钥验签，改到期日或商户号签名立刻失效；私钥只在服务商发码工具里，不进系统。
   防改日期：记住见过的最大时间（本机数据+独立存储+账单日期取最大），
   电脑日期往回拨，有效日期不跟着退；开机期间用单调时钟累计，改表也停不下来。
   已有门店无授权码=旧方式（不突然锁店）；新开门店 licRequired，无码/码无效/到期=锁定，
   登录只能停首页，输新授权码激活后恢复。 */
var LIC_PUB_X="MM0RlKFOJ9lLbLotxxdhXhf4XIn7DcV3jKy52sYoKIw",LIC_PUB_Y="Ae5niui6P6TgWXgpPQp1uS4Jr8SUJ_x-DR38dIqo_Lk";
function licB64uBytes(s){s=String(s||"").replace(/-/g,"+").replace(/_/g,"/");
 while(s.length%4)s+="=";var bin;try{bin=atob(s)}catch(e){return null}
 var out=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out}
function licSha256(bytes){
 var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
 0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
 0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
 0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
 0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
 0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
 0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
 0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
 var l=bytes.length,total=((l+9+63)>>6)<<6,msg=new Uint8Array(total);
 msg.set(bytes);msg[l]=0x80;
 var bitLen=l*8;msg[total-4]=(bitLen>>>24)&255;msg[total-3]=(bitLen>>>16)&255;
 msg[total-2]=(bitLen>>>8)&255;msg[total-1]=bitLen&255;
 var w=new Uint32Array(64),rr=function(x,n){return (x>>>n)|(x<<(32-n))};
 for(var off=0;off<total;off+=64){
  for(var i=0;i<16;i++)w[i]=(msg[off+i*4]<<24)|(msg[off+i*4+1]<<16)|(msg[off+i*4+2]<<8)|msg[off+i*4+3];
  for(var i2=16;i2<64;i2++){var x=w[i2-15],y=w[i2-2];
   w[i2]=(w[i2-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i2-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0}
  var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
  for(var j=0;j<64;j++){
   var t1=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[j]+w[j])>>>0;
   var t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;
   h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0}
  H[0]=(H[0]+a)>>>0;H[1]=(H[1]+b)>>>0;H[2]=(H[2]+c)>>>0;H[3]=(H[3]+d)>>>0;
  H[4]=(H[4]+e)>>>0;H[5]=(H[5]+f)>>>0;H[6]=(H[6]+g)>>>0;H[7]=(H[7]+h)>>>0}
 var out=new Uint8Array(32);
 for(var k=0;k<8;k++){out[k*4]=(H[k]>>>24)&255;out[k*4+1]=(H[k]>>>16)&255;
  out[k*4+2]=(H[k]>>>8)&255;out[k*4+3]=H[k]&255}
 return out}
function licBytesBig(bytes){var v=0n;
 for(var i=0;i<bytes.length;i++)v=(v<<8n)|BigInt(bytes[i]);return v}
var LIC_P=(1n<<256n)-(1n<<224n)+(1n<<192n)+(1n<<96n)-1n;
var LIC_N=0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551n;
var LIC_GX=0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296n;
var LIC_GY=0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5n;
function licMod(a,m){a%=m;return a<0n?a+m:a}
function licPowMod(a,e,m){var r=1n;a=licMod(a,m);
 while(e>0n){if(e&1n)r=(r*a)%m;a=(a*a)%m;e>>=1n}return r}
function licJacDouble(P){var X=P[0],Y=P[1],Z=P[2];
 if(Y===0n||Z===0n)return[0n,1n,0n];
 var A=(X*X)%LIC_P,B=(Y*Y)%LIC_P,C=(B*B)%LIC_P;
 var D=(2n*(((X+B)*(X+B)-A-C)%LIC_P))%LIC_P;
 var ZZ=(Z*Z)%LIC_P,E=licMod(3n*licMod(X-ZZ,LIC_P)*licMod(X+ZZ,LIC_P),LIC_P),F=(E*E)%LIC_P;
 var X3=licMod(F-2n*D,LIC_P);
 var Y3=licMod(E*(D-X3)-8n*C,LIC_P);
 var Z3=licMod((Y+Z)*(Y+Z)-B-(Z*Z)%LIC_P,LIC_P);
 return[X3,Y3,Z3]}
function licJacAdd(P,Q){if(P[2]===0n)return Q;if(Q[2]===0n)return P;
 var Z1Z1=(P[2]*P[2])%LIC_P,Z2Z2=(Q[2]*Q[2])%LIC_P;
 var U1=(P[0]*Z2Z2)%LIC_P,U2=(Q[0]*Z1Z1)%LIC_P;
 var S1=(P[1]*Q[2]%LIC_P*Z2Z2)%LIC_P,S2=(Q[1]*P[2]%LIC_P*Z1Z1)%LIC_P;
 if(U1===U2){if(S1!==S2)return[0n,1n,0n];return licJacDouble(P)}
 var H=licMod(U2-U1,LIC_P),I=(2n*H)*(2n*H)%LIC_P,J=(H*I)%LIC_P;
 var r=2n*licMod(S2-S1,LIC_P),V=(U1*I)%LIC_P;
 var X3=licMod(r*r-J-2n*V,LIC_P);
 var Y3=licMod(r*(V-X3)-2n*S1*J,LIC_P);
 var Z3=licMod(((P[2]+Q[2])*(P[2]+Q[2])-Z1Z1-Z2Z2)%LIC_P*H,LIC_P);
 return[X3,Y3,Z3]}
function licScalarMul(k,X,Y){var R=[0n,1n,0n],Q=[X,Y,1n];
 while(k>0n){if(k&1n)R=licJacAdd(R,Q);Q=licJacDouble(Q);k>>=1n}return R}
function licEcdsaVerify(msgBytes,sig,pubX,pubY){
 try{
  if(!sig||sig.length!==64)return false;
  var r=licBytesBig(sig.slice(0,32)),s=licBytesBig(sig.slice(32,64));
  if(r<=0n||r>=LIC_N||s<=0n||s>=LIC_N)return false;
  var qx=licBytesBig(licB64uBytes(pubX||LIC_PUB_X)),qy=licBytesBig(licB64uBytes(pubY||LIC_PUB_Y));
  var e=licBytesBig(licSha256(msgBytes))%LIC_N;
  var w=licPowMod(s,LIC_N-2n,LIC_N);
  var P=licJacAdd(licScalarMul((e*w)%LIC_N,LIC_GX,LIC_GY),
                  licScalarMul((r*w)%LIC_N,qx,qy));
  if(P[2]===0n)return false;
  var zi=licPowMod(P[2],LIC_P-2n,LIC_P);
  var x=(P[0]*zi%LIC_P*zi)%LIC_P;
  return x%LIC_N===r}catch(err){return false}}
var _licCache={};
function licVerify(code,mid){
 code=String(code||"").trim();
 var key=code+"|"+mid;
 if(_licCache[key])return _licCache[key];
 var out={ok:false,reason:"授权码格式不对"};
 var parts=code.split(".");
 if(parts.length===3&&parts[0]==="DSCJ1"){
  var pb=licB64uBytes(parts[1]),sig=licB64uBytes(parts[2]);
  var payload=null;
  try{payload=JSON.parse(new TextDecoder().decode(pb))}catch(e){}
  if(!payload||!sig)out.reason="授权码损坏";
  else if(String(payload.mid)!==String(mid))out={ok:false,reason:"授权码商户号不匹配",payload:payload};
  else if(!/^\d{4}-\d{2}-\d{2}$/.test(payload.exp||""))out.reason="授权码到期日不对";
  else{
   var msg=new TextEncoder().encode("DSCJ1."+parts[1]);
   if(licEcdsaVerify(msg,sig))
    out={ok:true,payload:payload,exp:payload.exp,
     grace:Math.max(0,Math.min(30,parseInt(payload.g,10)||0))};
   else out.reason="授权码签名无效（被改过或不是本系统发的）"}}
 _licCache[key]=out;return out}

/* ---------- 云授权 + 机器绑定（客如云式：服务器说了算） ----------
   总账号后台按商户号发授权（到期/台数/离线天数），商家云端登录后本机绑定：
   服务器核对账号+商户号+机器指纹，超台数/拷贝到别台/停用/到期直接拒绝；
   通过后发签名租约（私钥只在云端，系统只内置公钥验签，改租约无效）。
   断网可用到租约 offline_until（默认30天），到点必须联网复核；复核自动校时。
   已有门店未开通云授权=旧方式不锁；新门店 cloudLicRequired，无租约/租约失效=锁定。 */
var LIC_CLOUD_PUB_X="QPpwBXUUgxatn81R44IcXjx_gT7OFL5kVFALIzDQwNE",
 LIC_CLOUD_PUB_Y="hQpV3xX1BYTGx32_i2jbVaWO4FOzQtdmlrVDSGOSb04";
function licSha256Hex(str){
 var bytes=licSha256(new TextEncoder().encode(String(str||""))),out="";
 for(var i=0;i<bytes.length;i++)out+=bytes[i].toString(16).padStart(2,"0");
 return out}
var _machineInfo=null,_machineInfoPromise=null;
function machineInfo(){
 if(_machineInfo)return Promise.resolve(_machineInfo);
 if(_machineInfoPromise)return _machineInfoPromise;
 var fallback=function(){
  _machineInfo={fingerprint:licSha256Hex("dscj-web-machine|"+cloudDeviceId()),
   short:"",source:"web",deviceName:"",platform:navigator.platform||""};
  _machineInfo.short=_machineInfo.fingerprint.slice(0,8).toUpperCase();
  return _machineInfo};
 if(window.dscjLicense&&window.dscjLicense.machine){
  _machineInfoPromise=window.dscjLicense.machine().then(function(m){
   if(m&&/^[0-9a-f]{64}$/.test(m.fingerprint||"")){_machineInfo=m;return m}
   return fallback()}).catch(fallback);
 }else _machineInfoPromise=Promise.resolve(fallback());
 return _machineInfoPromise}
function cloudLeaseVerify(token,mid){
 var out={ok:false,reason:"云授权租约格式不对"};
 var parts=String(token||"").trim().split(".");
 if(parts.length===3&&parts[0]==="DSCJC1"){
  var pb=licB64uBytes(parts[1]),sig=licB64uBytes(parts[2]),payload=null;
  try{payload=JSON.parse(new TextDecoder().decode(pb))}catch(e){}
  if(!payload||!sig)out.reason="云授权租约损坏";
  else if(String(payload.mid)!==String(mid))out.reason="云授权商户号不匹配";
  else if(!payload.exp||!payload.offline_until||!payload.fingerprint)
   out.reason="云授权租约不完整";
  else if(licEcdsaVerify(new TextEncoder().encode("DSCJC1."+parts[1]),sig,
    LIC_CLOUD_PUB_X,LIC_CLOUD_PUB_Y))
   out={ok:true,payload:payload};
  else out.reason="云授权租约签名无效（被改过）"}
 return out}
function cloudLicInfo(x){
 if(!x||(!x.cloudLicRequired&&!x.cloudLicense&&!x.cloudLicState))return null;
 var verdict=x.cloudLicState&&x.cloudLicState.state;
 if(verdict&&verdict!=="active")
  return{state:"cloud-"+verdict,exp:x.expire||"",verdict:verdict};
 if(!x.cloudLicense)return{state:"cloud-none",exp:""};
 var v=cloudLeaseVerify(x.cloudLicense,x.merchantId);
 if(!v.ok)return{state:"cloud-invalid",exp:"",reason:v.reason};
 var pl=v.payload;
 if(_machineInfo&&pl.fingerprint!==_machineInfo.fingerprint)
  return{state:"cloud-device-mismatch",exp:fmtLocalDate(new Date(pl.exp*1000)),payload:pl};
 var nowSec=licNow()/1000,expDate=fmtLocalDate(new Date(pl.exp*1000));
 if(nowSec>=pl.exp+(pl.grace||0)*86400)
  return{state:"cloud-expired",exp:expDate,grace:pl.grace||0,payload:pl};
 if(nowSec>=pl.offline_until)
  return{state:"cloud-offline",exp:expDate,grace:pl.grace||0,payload:pl};
 return{state:"active",exp:expDate,grace:pl.grace||0,payload:pl,cloud:true,
  stop:licAddDays(expDate,1+(pl.grace||0))}}
function cloudLicStateText(state){
 return{"cloud-none":"未绑定云授权 · 已锁定",
  "cloud-invalid":"云授权租约无效 · 已锁定",
  "cloud-device-mismatch":"本机与绑定机器不一致 · 已锁定",
  "cloud-expired":"云授权已到期 · 已锁定",
  "cloud-offline":"断网太久，需联网复核云授权 · 已锁定",
  "cloud-not_found":"云端没有本店授权 · 已锁定",
  "cloud-device_limit":"绑定机器已满，换电脑先解绑旧机器 · 已锁定",
  "cloud-fingerprint_mismatch":"检测到系统被拷到另一台机器 · 已锁定",
  "cloud-account_mismatch":"云端账号与本店授权不匹配 · 已锁定",
  "cloud-revoked":"云授权已被服务商停用 · 已锁定",
  "cloud-disabled":"云授权已被服务商停用 · 已锁定",
  "cloud-device_revoked":"本机已被解绑 · 已锁定"}[state]||"云授权异常 · 已锁定"}
var _cloudLicChecking=false;
function cloudLicCheck(x,manual){
 x=x||merchantLoggedStore()||currentStore();
 if(!x||isTestStore(x)||_cloudLicChecking)return Promise.resolve(false);
 if(!manual&&!x.cloudLicRequired&&!x.cloudLicense)return Promise.resolve(false);
 if(!cloudToken()){
  if(manual)toast("先云端登录：系统设置里填云端账号手机号和密码登录，再点云授权绑定");
  return Promise.resolve(false)}
 _cloudLicChecking=true;
 if(manual)toast("正在联网核对云授权…");
 return machineInfo().then(function(m){
  return cloudReq("/api/license/check",{relay:true,method:"POST",body:{
   merchant_id:String(x.merchantId),device_id:cloudDeviceId(),
   fingerprint:m.fingerprint,device_name:m.deviceName||"",
   platform:m.platform||"",app_version:APP_VERSION}})})
 .then(function(d){
  _cloudLicChecking=false;
  if(d&&d.server_time)licClockSyncServer(d.server_time*1000);
  if(d&&d.ok&&d.lease){
   var v=cloudLeaseVerify(d.lease,x.merchantId);
   if(!v.ok){if(manual)toast(v.reason);return false}
   x.cloudLicense=d.lease;x.cloudLicRequired=true;x.licRequired=true;
   x.cloudLicState=null;x.cloudLicCheckedAt=Date.now();
   x.expire=fmtLocalDate(new Date(v.payload.exp*1000));
   x.autoDisabledFor="";x.remindLoggedFor="";
   if(x.status==="disabled"&&!x.disableAt)x.status="active";
   log("云授权绑定",x.storeName+" 商户号 "+x.merchantId+" 机器 "
    +(_machineInfo?_machineInfo.short:"")+" 到期 "+x.expire
    +" 已绑 "+v.payload.devices_used+"/"+v.payload.max_devices+" 台");
   save();render();
   if(manual)toast("云授权已绑定本机 · 到期 "+x.expire
    +" · 断网可用到 "+fmtLocalDate(new Date(v.payload.offline_until*1000)));
   return true}
  var state=(d&&d.state)||"unknown";
  if(x.cloudLicRequired||x.cloudLicense){
   x.cloudLicState={state:state,at:Date.now()};x.cloudLicCheckedAt=Date.now();
   log("云授权复核拒绝",x.storeName+" "+cloudLicStateText("cloud-"+state));
   save();render()}
  if(manual)toast(state==="not_found"
   ?"云端还没有本店授权，请联系服务商按商户号 "+x.merchantId+" 开通"
   :cloudLicStateText("cloud-"+state).replace(" · 已锁定",""));
  return false})
 .catch(function(err){
  _cloudLicChecking=false;
  if(manual)toast(err&&err.message==="unauthorized"
   ?"云端登录已过期，重新云端登录后再绑定"
   :err&&err.message==="license_signing_not_configured"
   ?"云端授权还没配置完成，请联系服务商"
   :"联网失败，云授权没核对上，检查网络后再试");
  return false})}
function cloudLicUnbindSelf(x){
 x=x||merchantLoggedStore()||currentStore();
 if(!x||!cloudToken()){toast("先云端登录再解绑");return}
 if(!confirm("解绑本机后这台电脑将不能再用，名额腾给新电脑。确定解绑？"))return;
 machineInfo().then(function(m){
  return cloudReq("/api/license/unbind-self",{relay:true,method:"POST",body:{
   merchant_id:String(x.merchantId),device_id:cloudDeviceId(),
   fingerprint:m.fingerprint}})})
 .then(function(d){
  if(d&&d.unbound){x.cloudLicense="";x.cloudLicState={state:"device_revoked",at:Date.now()};
   log("云授权解绑本机",x.storeName+" 商户号 "+x.merchantId);save();render();
   toast("本机已解绑，新电脑云端登录后点云授权绑定")}
  else toast("云端没有本机绑定记录")})
 .catch(function(){toast("联网失败，解绑没完成，检查网络后再试")})}
function cloudLicRow(){
 var x=merchantLoggedStore()||currentStore();
 if(!x||isTestStore(x))return"";
 var info=cloudLicInfo(x),pl=info&&info.payload;
 var line=info?(info.state==="active"
   ?"云授权：已绑定本机 · 到期 "+info.exp
    +(pl?" · 已绑 "+pl.devices_used+"/"+pl.max_devices+" 台"
     +" · 断网可用到 "+fmtLocalDate(new Date(pl.offline_until*1000)):"")
   :"云授权："+cloudLicStateText(info.state))
  :"云授权：未开通（开通后绑本机，拷到别台用不了）";
 return '<p class="muted" style="margin-top:10px">'+esc(line)
  +(_machineInfo?' · 本机机器码 '+esc(_machineInfo.short)
    +(_machineInfo.source!=="hardware"?"（弱指纹）":""):"")+'</p>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<button class="btn pri big" data-act="cloud-lic-check">云授权绑定 / 联网复核</button>'
  +(x.cloudLicense?'<button class="btn big" data-act="cloud-lic-unbind">解绑本机（换电脑）</button>':"")
  +'</div>'}
/* 开机/联网/每6小时自动复核：只查已开通云授权的店，不打扰旧店 */
setTimeout(function(){
 machineInfo().then(function(){
  var x=merchantLoggedStore();
  if(x&&(x.cloudLicRequired||x.cloudLicense)){
   render();
   if(cloudToken()&&(!x.cloudLicCheckedAt
     ||Date.now()-x.cloudLicCheckedAt>6*3600000))cloudLicCheck(x,false)}})
},1500);
setInterval(function(){
 var x=merchantLoggedStore();
 if(x&&(x.cloudLicRequired||x.cloudLicense)&&cloudToken()
  &&(!x.cloudLicCheckedAt||Date.now()-x.cloudLicCheckedAt>6*3600000))
  cloudLicCheck(x,false)},3600000);
try{window.addEventListener("online",function(){
 var x=merchantLoggedStore();
 if(x&&(x.cloudLicRequired||x.cloudLicense)&&cloudToken())cloudLicCheck(x,false)})}catch(e){}
/* 防改日期：有效时间只进不退 */
var _licMaxSeen=0,_licBaseEff=0,_licBasePerf=0,_licClockInit=false;
function licClockLoad(){
 if(_licClockInit)return;_licClockInit=true;
 var m=0;
 try{if(S&&S.licClock&&+S.licClock.max>m)m=+S.licClock.max}catch(e){}
 try{var v=+localStorage.getItem("dscj_lic_clock");if(v>m)m=v}catch(e){}
 try{(S.bills||[]).forEach(function(b){
   var d=billBizDate(b);
   if(/^\d{4}-\d{2}-\d{2}$/.test(d)){
    var t=new Date(d+"T12:00:00").getTime();if(t>m)m=t}})}catch(e){}
 _licMaxSeen=m}
function licClockSave(eff){
 _licMaxSeen=eff;
 try{if(S){if(!S.licClock)S.licClock={};S.licClock.max=eff}}catch(e){}
 try{localStorage.setItem("dscj_lic_clock",String(eff))}catch(e){}}
function licNow(){
 licClockLoad();
 var sys=Date.now(),eff=Math.max(sys,_licMaxSeen);
 if(_licBaseEff){
  var mono=_licBaseEff+(performance.now()-_licBasePerf);
  if(mono>eff)eff=mono}
 else{_licBaseEff=eff;_licBasePerf=performance.now()}
 if(eff>_licMaxSeen+60000)licClockSave(eff);
 return eff}
function licToday(){return fmtLocalDate(new Date(licNow()))}
function licClockSyncServer(serverMs){ /* 云端时间可信：校正电脑日期（改表/日期不准都以服务器为准） */
 if(!serverMs||Math.abs(serverMs-Date.now())<60000&&_licMaxSeen<=serverMs+60000){
  if(serverMs>licNow())licClockSave(serverMs);return}
 licClockLoad();_licBaseEff=serverMs;_licBasePerf=performance.now();
 licClockSave(serverMs)}
function licDateTampered(){licClockLoad();
 return _licMaxSeen>Date.now()+2*86400000}
function licAddDays(dateStr,days){
 var d=new Date(dateStr+"T00:00:00");d.setDate(d.getDate()+days);
 return fmtLocalDate(d)}
function licInfo(x){
 if(!x||isTestStore(x))return{state:"test"};
 var _ci=cloudLicInfo(x);if(_ci)return _ci;
 if(x.license){
  var v=licVerify(x.license,x.merchantId);
  if(!v.ok)return{state:"invalid",reason:v.reason,exp:""};
  var stop=licAddDays(v.exp,1+v.grace);
  return{state:licToday()>=stop?"expired":"active",exp:v.exp,
   grace:v.grace,stop:stop,payload:v.payload}}
 if(x.licRequired)return{state:"none",exp:""};
 return{state:"legacy",exp:x.expire||""}}
function licLocked(x){var i=licInfo(x);
 return i.state!=="active"&&i.state!=="legacy"&&i.state!=="test"}

function licStatusText(x){var i=licInfo(x);
 if(i.state==="active")return (i.cloud?"云授权已绑定本机":"已授权")+" · 到期 "+i.exp+(i.grace?" · 宽限 "+i.grace+" 天":"");
 if(i.state.indexOf("cloud-")===0)return cloudLicStateText(i.state);
 if(i.state==="expired")return "授权已到期 "+i.exp+" · 已锁定";
 if(i.state==="invalid")return "授权码无效 · 已锁定";
 if(i.state==="none")return "未授权 · 已锁定";
 if(i.state==="test")return "测试店";
 return "旧账号 · 到期 "+(i.exp||"未设置")}
function licActivateRow(prefix){
 return '<div class="row" style="margin-top:10px;flex-wrap:wrap">'
  +'<input id="'+prefix+'-code" placeholder="输入授权码激活" autocomplete="off" '
  +'style="flex:1;min-width:260px;padding:12px;font-size:15px;border-radius:10px">'
  +'<button class="btn pri big" data-act="lic-activate" data-from="'+prefix+'">激活授权</button></div>'
  +cloudLicRow()
  +(licDateTampered()?'<p class="muted" style="color:#c93b32">电脑日期异常：系统日期比本机记录早很多，请改回正确日期或联网校时；到期按本机记录日期算，改日期不能延长期限。</p>':"")}
/* 到期提醒与自动停用设置（系统设置里改）：提前30/7/1天提醒可分别开关；
   到期自动停用可关（关了只提醒不停用）；宽限天数=到期后多用几天再停用，0=到期次日停用 */
function ensureExpiryCfg(){
 if(!S.expiryCfg)S.expiryCfg={};
 var c=S.expiryCfg;
 if(c.remind30===undefined)c.remind30=true;
 if(c.remind7===undefined)c.remind7=true;
 if(c.remind1===undefined)c.remind1=true;
 if(c.autoDisable===undefined)c.autoDisable=true;
 if(c.graceDays===undefined)c.graceDays=0;
 return c}
function expiryDaysLeft(x){
 if(!x||isTestStore(x))return null;
 var exp=licInfo(x).exp;if(!exp)return null;
 return Math.round((new Date(exp+"T00:00:00")
  -new Date(licToday()+"T00:00:00"))/86400000)}
function expiryRemindMax(){
 var c=ensureExpiryCfg();
 return c.remind30?30:c.remind7?7:c.remind1?1:-1}
function expiryRemindHit(x){
 var d=expiryDaysLeft(x);
 return d!==null&&d>=0&&d<=expiryRemindMax()}
function expiryStopDate(x){
 if(!x)return"";
 var li=licInfo(x);
 if(li.state==="active"||li.state==="expired")return li.stop;
 if(!x.expire)return"";
 return licAddDays(x.expire,1+(parseInt(ensureExpiryCfg().graceDays,10)||0))}
function storeState(x){
 if(!x||isTestStore(x))return"active";
 if(x.disableAt&&licToday()>=x.disableAt)return"disabled";
 if(x.status==="disabled")return"disabled";
 if(licLocked(x))return"expired";
 var c=ensureExpiryCfg();
 if(c.autoDisable&&x.expire&&licToday()>=expiryStopDate(x))return"expired";
 return"active"}
function storeLocked(){var x=merchantLoggedStore();
 return !!(x&&storeState(x)!=="active")}
function lockedMsg(){var x=merchantLoggedStore(),li=x?licInfo(x):{state:""};
 if(li.state.indexOf("cloud-")===0)return cloudLicStateText(li.state)
  +"，只能停在首页，联网复核或联系服务商续费后恢复使用";
 if(li.state==="none")return"本店未授权，只能停在首页，输入授权码激活后使用";
 if(li.state==="invalid")return"授权码无效，只能停在首页，输入正确授权码后恢复使用";
 return storeState(x)==="expired"
  ?"账号已到期，只能停在首页，什么也点不开，续费输入新授权码后恢复使用"
  :"账号已停用，只能停在首页，什么也点不开，续费后恢复使用"}
/* 营业中到期：自动退回首页锁定 */
setInterval(function(){
 if(maintSession&&!maintActive()){
  var mx=merchantLoggedStore();
  log("平台维护超时退出",(maintSession.operator||"罗夏")+" 维护限时到，自动退出"
   +(mx?" · "+mx.storeName+" 商户ID "+mx.merchantId:""));
  opLog(maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护限时到，自动退出，商户可见");
  setMaintSession(null);setMerchantSession(null);closeModal();view="home";render();
  toast("平台维护限时已到，已自动退出")}
},20000);
setInterval(function(){if(storeLocked()&&view!=="home"){
 closeModal();view="home";render();toast(lockedMsg())}},15000);
function checkStoreDisable(){
 var c=ensureExpiryCfg();
 S.storeAccounts.forEach(function(x){
  if(x.disableAt&&licToday()>=x.disableAt&&x.status==="active"){
   x.status="disabled";log("商家自动停用",x.storeName+" 到达停用时间 "+x.disableAt);save()}
  var d=expiryDaysLeft(x);
  if(d!==null&&x.status!=="disabled"){
   if(storeState(x)==="expired"){
    var _lk=licInfo(x).exp||licInfo(x).state;
    if(x.autoDisabledFor!==_lk){x.autoDisabledFor=_lk;
     log("到期自动停用",x.storeName+" "+licStatusText(x)
      +"，已自动锁定，续费输入新授权码后恢复");save()}}
   else if(x.autoDisabledFor){x.autoDisabledFor="";save()}
   if(d>=0&&expiryRemindHit(x)){
    var key=licInfo(x).exp+":"+d;
    if(x.remindLoggedFor!==key){x.remindLoggedFor=key;
     log("到期提醒",x.storeName+" 还剩 "+d+" 天到期（"+licInfo(x).exp+"）");save();
     if(currentStore()&&x.id===currentStore().id&&merchantLoggedStore())
      setTimeout(function(){toast("账号还剩 "+d+" 天到期（"+licInfo(x).exp+"），请提前续费")},60)}}}})}
function disabledPage(title,store){
 return '<div class="card paywall"><h3 style="font-size:21px">'+esc(title)+'</h3>'
  +'<p class="muted">'+esc(store?store.storeName:"本店")
  +(storeState(store)==="expired"?" 账号已到期（"+esc(store.expire)+"），":" 已被停用，")
  +'续费后立即恢复使用。<br>请联系服务商续费开通'
  +(store&&store.phone?"，账号手机 "+esc(maskPhone(store.phone)):"")+'。</p>'
  +'<div class="row" style="justify-content:center;margin-top:18px">'
  +'<button class="btn pri big" data-act="service">联系服务商续费</button>'
  +'<button class="btn big" data-act="go" data-v="home">返回首页</button></div></div>'}
var BRAND_FONTS={serif:'"Songti SC","STSong","SimSun",serif',
 sans:'"PingFang SC","Microsoft YaHei",sans-serif',
 round:'"Yuanti SC","Microsoft YaHei",sans-serif',
 kai:'"Kaiti SC","KaiTi","STKaiti",serif'};
var BRAND_TONES={elegant:"高端优雅",warm:"亲切热情",young:"年轻活泼",pro:"专业稳重"};
function brandWelcome(){
 if(S.brand&&S.brand.welcome)return S.brand.welcome;
 var t=S.brand?S.brand.tone:"elegant";
 if(t==="warm")return"欢迎光临，今天也要好好吃饭";
 if(t==="young")return"开整！今天也要元气满满";
 if(t==="pro")return"高效经营，数据一目了然";
 return"匠心经营 · 宾至如归"}
/* ---------- 品牌风格模板库：抖音风整套一键套用（字体效果/配色/纹理/按钮形状/边框/图标/动效） ---------- */
function bstCfg(o){return Object.assign({brandFont:"serif",uiFont:"songti",
 primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",
 text:"#191b20",muted:"#7c7769",radius:20,shape:"round",borderWidth:1,btnPad:9,
 glassStyle:"frost",glassBlur:18,glassAlpha:58,iconShape:"round",iconScale:100,
 glowStyle:"default",shineFx:true,dynFx:true,fontEffect:"none",emojiEffect:"none",
 fontWeight:400,fontStyle:"normal",letterSpacing:0.01,bgTexture:"none",
 islandMode:"classic"},o||{})}
var BRAND_STYLES=[
 ["default","无 · 默认黑金","深邃黑配香槟金，恢复出厂样子",{}],
 ["film","电影","黑场金字红点缀，胶片纹理，方角海报感",
  {bg:"#101014",side:"#000000",primary:"#c9920e",accent:"#e02323",border:"#3a3a42",
   radius:8,shape:"square",glassStyle:"clear",glassBlur:6,glassAlpha:42,
   iconShape:"square",glowStyle:"gold-outline",fontEffect:"shadow",
   fontWeight:600,letterSpacing:0.05,bgTexture:"film",uiFont:"songti"}],
 ["sport","运动","橙蓝撞色斜纹，胶囊按钮，斜体速度感",
  {bg:"#f4f6f8",side:"#0b1e3a",primary:"#e64a08",accent:"#1464d8",border:"#cfd9e4",
   text:"#10233c",muted:"#5d7186",radius:16,shape:"capsule",borderWidth:2,btnPad:11,
   glassStyle:"classic",iconShape:"capsule",iconScale:110,glowStyle:"orange-fire",
   fontWeight:700,fontStyle:"italic",letterSpacing:0.02,bgTexture:"sport",
   brandFont:"sans",uiFont:"yahei"}],
 ["tech","科技","深蓝底青色电路网格，玻璃发光",
  {bg:"#07121f",side:"#040b14",primary:"#0099cc",accent:"#7a5cff",border:"#1d3a52",
   radius:14,glassStyle:"clear",glassBlur:8,glassAlpha:46,iconScale:105,
   glowStyle:"cyan-electric",fontEffect:"glow",fontWeight:500,letterSpacing:0.03,
   bgTexture:"tech",brandFont:"sans",islandMode:"aurora"}],
 ["gufeng","古风","宣纸底楷体，棕金配朱红，留白雅致",
  {bg:"#f3ead8",side:"#3a2e1e",primary:"#8a5f24",accent:"#b03a2e",border:"#d8c49a",
   text:"#33291a",muted:"#8a7a5c",radius:12,glassStyle:"classic",iconShape:"square",
   glowStyle:"pearl",fontWeight:500,letterSpacing:0.06,bgTexture:"gufeng",
   brandFont:"kai",uiFont:"kaiti",islandMode:"gold"}],
 ["guochao","国潮","红金祥云点，楷体粗字，热闹喜庆",
  {bg:"#fdf3e3",side:"#7a1408",primary:"#c81e1e",accent:"#d98e04",border:"#ecc9a0",
   text:"#3a1c10",muted:"#96755a",radius:16,borderWidth:2,iconScale:110,
   glowStyle:"flame-red",fontEffect:"shadow",fontWeight:700,letterSpacing:0.04,
   bgTexture:"guochao",brandFont:"kai",uiFont:"kaiti",islandMode:"flame"}],
 ["hongkong","港风","霓虹招牌粉青撞色，夜市茶餐厅味",
  {bg:"#140f1e",side:"#0a0614",primary:"#e01e68",accent:"#12b5ad",border:"#3d2a52",
   radius:10,glassStyle:"clear",glassBlur:8,glassAlpha:46,glowStyle:"douyin",
   fontEffect:"glow",fontWeight:600,letterSpacing:0.03,bgTexture:"hongkong",
   brandFont:"sans",uiFont:"yahei",islandMode:"pink"}],
 ["neon","霓虹","黑底粉青电光网格，圆形图标",
  {bg:"#070714",side:"#03030a",primary:"#d400b0",accent:"#00b8cc",border:"#2c2c55",
   radius:18,shape:"capsule",glassStyle:"clear",glassBlur:6,glassAlpha:40,
   iconShape:"circle",iconScale:110,glowStyle:"purple-neon",fontEffect:"glow",
   fontWeight:600,bgTexture:"neon",brandFont:"sans",islandMode:"rainbow"}],
 ["fresh","清新","薄荷绿波点，圆润干净，轻食感",
  {bg:"#f2f8f3",side:"#0f3d2a",primary:"#00855c",accent:"#e8930c",border:"#cfe6d8",
   text:"#17352a",muted:"#6d8a7c",radius:22,iconShape:"circle",glowStyle:"mint",
   fontWeight:500,bgTexture:"fresh",brandFont:"round",uiFont:"yuanti",
   islandMode:"jade"}],
 ["girl","少女","粉紫波点胶囊，跳动字效，甜系",
  {bg:"#fff2f7",side:"#5c2340",primary:"#e84e96",accent:"#9b3fe0",border:"#f6cfe0",
   text:"#4a2438",muted:"#a97b92",radius:26,shape:"capsule",iconShape:"circle",
   iconScale:115,glowStyle:"sakura",fontEffect:"bounce",emojiEffect:"bounce",
   fontWeight:600,bgTexture:"girl",brandFont:"round",uiFont:"yuanti",
   islandMode:"pink"}],
 ["business","商务","蓝灰细条纹，方角克制，无发光",
  {bg:"#f2f4f7",side:"#16283f",primary:"#1e5aa8",accent:"#a8842f",border:"#d3dce6",
   text:"#1a2735",muted:"#66788c",radius:10,shape:"square",glassStyle:"classic",
   iconShape:"square",glowStyle:"off",shineFx:false,fontWeight:500,
   letterSpacing:0.02,bgTexture:"business",brandFont:"sans",uiFont:"pingfang",
   islandMode:"white"}],
 ["jianghu","江湖","水墨晕染楷体，粗边方角，侠气",
  {bg:"#ece5d4",side:"#211d16",primary:"#5a4632",accent:"#a83226",border:"#cbbfa3",
   text:"#2b2519",muted:"#7d7260",radius:6,shape:"square",borderWidth:2,
   glassStyle:"classic",iconShape:"square",glowStyle:"gold-outline",
   fontWeight:600,letterSpacing:0.08,bgTexture:"jianghu",brandFont:"kai",
   uiFont:"kaiti"}],
 ["nightclub","夜店","紫粉光斑黑底，胶囊发光，夜场氛围",
  {bg:"#0d0618",side:"#05020c",primary:"#9333e8",accent:"#e01e7e",border:"#372457",
   radius:20,shape:"capsule",glassStyle:"clear",glassBlur:10,glassAlpha:44,
   iconShape:"circle",iconScale:115,glowStyle:"pink-dream",fontEffect:"glow",
   emojiEffect:"glow",fontWeight:700,bgTexture:"nightclub",brandFont:"sans",
   islandMode:"rainbow"}],
 ["minimal","简约","白底灰字细点，无特效，极简",
  {bg:"#fafafa",side:"#222222",primary:"#333333",accent:"#8a8a8a",border:"#e3e3e3",
   text:"#222222",muted:"#888888",radius:14,glassStyle:"classic",
   glowStyle:"off",shineFx:false,letterSpacing:0.02,bgTexture:"minimal",
   brandFont:"sans",uiFont:"pingfang",islandMode:"white"}],
 ["cartoon","卡通","奶黄底彩色大波点，粗边跳动，童趣",
  {bg:"#fff8e6",side:"#274156",primary:"#e8640c",accent:"#2470cc",border:"#f2d492",
   text:"#33302a",muted:"#8a7f68",radius:24,shape:"capsule",borderWidth:2,btnPad:11,
   iconShape:"circle",iconScale:120,glowStyle:"peach",fontEffect:"bounce",
   emojiEffect:"bounce",fontWeight:700,bgTexture:"cartoon",brandFont:"round",
   uiFont:"yuanti"}],
 ["metal","金属","深灰拉丝纹，银白冰晶光，硬朗",
  {bg:"#1a1d21",side:"#0c0e10",primary:"#7d8794",accent:"#e8b93a",border:"#3c424a",
   radius:8,shape:"square",glassStyle:"clear",glassBlur:8,glassAlpha:48,
   iconShape:"square",glowStyle:"silver-ice",fontEffect:"shadow",fontWeight:600,
   letterSpacing:0.04,bgTexture:"metal",brandFont:"sans",uiFont:"yahei"}],
 ["flame","火焰","黑红底火焰光晕，烈焰字效",
  {bg:"#180806",side:"#0d0302",primary:"#d93a08",accent:"#ffb400",border:"#4a2418",
   radius:14,glassStyle:"clear",glassBlur:8,glassAlpha:44,glowStyle:"flame-red",
   fontEffect:"glow",fontWeight:700,bgTexture:"flame",brandFont:"sans",
   uiFont:"yahei",islandMode:"flame"}],
 ["ice","冰雪","深蓝冰晶斜纹，冰蓝发光，清冷",
  {bg:"#0a1c2e",side:"#051220",primary:"#2e8fd9",accent:"#a8e6ff",border:"#2a4a66",
   radius:16,glassStyle:"clear",glassBlur:10,glassAlpha:46,iconShape:"circle",
   glowStyle:"ice-blue",fontEffect:"glow",fontWeight:500,letterSpacing:0.03,
   bgTexture:"ice",brandFont:"round",uiFont:"yuanti",islandMode:"ice"}]];
function brandStyleById(id){
 return BRAND_STYLES.filter(function(s){return s[0]===id})[0]||BRAND_STYLES[0]}
function applyBrandStyle(id){
 var st=brandStyleById(id),cfg=bstCfg(st[3]);
 if(!S.brand)S.brand={name:"",font:"serif"};
 var nameInp=document.getElementById("br-name");
 if(nameInp&&nameInp.value.trim())syncBrandStoreName(nameInp.value.trim());
 Object.assign(S.theme,cfg);
 S.brand.font=cfg.brandFont;S.brand.style=st[0];
 applyTheme();applyBrand();save();render();
 toast("已套用「"+st[1]+"」风格并保存，全界面生效")}
/* 文字模板（抖音风）：描边/阴影/发光/彩色，一键套店名+登录名+模块名 */
var TEXT_TPLS=[["none","无","不用模板，各按原设置","","","全部"],
 ["wukong","悟空毛笔","白毛笔字墨迹浮现","悟空","","手写"],
 ["sida","四大皆空","毛笔字红刷横扫","四大皆空","","手写"],
 ["gangye","港野","港风括号红影弹出","「港野」","","港风"],
 ["hk","香港印象","港片招牌霓虹闪烁","香港\n印象","Impressions of Hong Kong","港风"],
 ["amituo","阿弥陀佛","金光呼吸","阿弥陀佛","","手写"],
 ["huayang","花样年华","复古片头缓升","花样年华","IN THE MOOD FOR LOVE","复古"],
 ["huayangred","花样年华·红","复古红金片头","花样年华","YEARS","复古"],
 ["guochao","国潮金字","鎏金流光扫过","国潮","","复古"],
 ["shanshui","山水墨字","水墨晕染浮现","山水","","手写"],
 ["xiaRi","夏日清新","清新蓝影弹出","夏天","","可爱"],
 ["yinghe","硬核","斜体硬影震动","硬核","","硬核"],
 ["gangfeng","港风霓虹","粉绿霓虹招牌闪","港风","","港风"],
 ["modeng","摩登","金字大字距缓升","摩登","MODERN","摩登"],
 ["jijia","机甲","机甲斜切电光抖","机甲","","机甲"],
 ["gete","哥特","紫光哥特呼吸","哥特","","哥特"],
 ["keai","可爱","粉边圆字蹦跳","可爱","","可爱"],
 ["huazi","花字","花色渐变流光","花字","","花字"],
 ["douyin","抖音描边","白字黑粗边弹出","","","花字"],
 ["glitch","抖音故障","粉青双影错位","","","科技感"],
 ["yellow","黑边黄字","黄字黑边招牌","","","美食"],
 ["red","红字白边","红字白描边","","","美食"],
 ["rainbow","彩虹渐变","七彩流光","","","花字"],
 ["goldglow","鎏金发光","金渐变金光呼吸","","","摩登"],
 ["neonpink","霓虹粉","粉电光闪烁","","","港风"],
 ["neoncyan","霓虹青","青电光闪烁","","","科技感"],
 ["flame","火焰字","火焰渐变呼吸","","","硬核"],
 ["ice","冰蓝字","冰蓝冷光","","","科技感"],
 ["candy","糖果描边","粉字白边甜系","","","可爱"],
 ["hollow","空心描边","透明字身金边","","","摩登"],
 ["stereo","立体投影","多层立体字","","","片头"],
 ["green","荧光绿","夜市荧光","","","美食"],
 ["purple","紫电发光","紫电光","","","哥特"],
 ["orange","橙黄渐变","橙黄黑边","","","美食"],
 ["girl","少女粉","圆体粉字","","","可爱"],
 ["jianghu","江湖墨字","墨字朱红影","","","手写"],
 ["handwrite","手写字","手写墨迹浮现","","","手写"],
 ["title","片头标题","电影片头缓升","","","片头"],
 ["retro","复古字","复古招牌缓升","","","复古"],
 ["minimal","简约字","干净大字距","","","摩登"],
 ["elegant","高端优雅","细金优雅","","","摩登"],
 ["boldtitle","粗黑标题","粗黑大标题","","","片头"],
 ["chalk","粉笔字","粉笔手写","","","手写"],
 ["stamp","印章字","朱红印章","","","复古"],
 ["cyber","赛博朋克","赛博电光抖","","","机甲"],
 ["cream","奶油圆体","奶油可可边","","","可爱"]];
var TT_CATS=["全部","美食","片尾谢幕","科技感","复古","港风","手写","硬核","摩登","机甲","哥特","可爱","片头","花字"];
var ttCat="全部";
var ttTab="tpl";
var TT_TABS=[["phrase","文案推荐"],["font","字体"],["style","样式"],["flower","花字"],["tpl","文字模板"],["anim","动画"]];
var TT_ANIMS=[["none","无动画",""],["pop","弹出","ttPop 2.4s ease-in-out infinite"],
 ["breathe","呼吸发光","ttBreathe 2.8s ease-in-out infinite"],["flicker","霓虹闪烁","ttFlicker 3s linear infinite"],
 ["rise","缓缓升起","ttRise 3.6s ease-in-out infinite"],["shake","抖动","ttShake .6s linear infinite"],
 ["ink","水墨浮现","ttInk 3.4s ease-in-out infinite"]];
function ttCardHtml(t,cur,sample){
 var on=cur===t[0];
 var demo=t[3]||sample;
 var long=demo.replace(/\n/g,"").length>=5;
 var inner=t[0]==="none"?'<span class="tt-none">⊘</span>'
  :((t[4]?'<span class="tt-sub">'+esc(t[4])+'</span>':"")
   +'<span class="tt-sample'+(long?" tt-long":"")+'" data-tt="'+t[0]+'">'+esc(demo).replace(/\n/g,"<br>")+'</span>'
   +(t[0]==="sida"?'<span class="tt-brush"></span>':"")
   +(t[0]==="huayang"?'<span class="tt-sub2">IN THE MOOD FOR LOVE</span>':"")
   +(t[0]==="huayangred"?'<span class="tt-sub" style="background:#a41623;color:#f3d9b8;padding:2px 10px;letter-spacing:.2em">IN THE MOOD FOR LOVE</span>':""));
 return '<button class="tt-card'+(on?" on":"")+'" data-act="text-tpl" data-v="'+t[0]
  +'" aria-pressed="'+on+'" title="'+esc(t[1]+" · "+t[2])+'">'
  +'<span class="tt-diamond"><i>✓</i></span>'
  +'<span class="tt-prev">'+inner+'</span>'
  +'<span class="tt-name">'+esc(t[1])+(on?" · 已套用":"")+'</span></button>'}
function textTemplateHtml(){
 var cur=(S.brand&&S.brand.textTpl)||"none";
 var sample=(S.brand&&S.brand.name)||S.store.name||"点食成金";
 if(!TT_TABS.some(function(x){return x[0]===ttTab}))ttTab="tpl";
 var head='<h3 style="margin-top:22px">'+TT_TABS.filter(function(x){return x[0]===ttTab})[0][1]+'</h3>'
  +'<div class="tt-tabs">'+TT_TABS.map(function(x){
    return '<button type="button" class="'+(ttTab===x[0]?"on":"")+'" data-act="text-tt-tab" data-v="'+x[0]
     +'" aria-pressed="'+(ttTab===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>';
 if(ttTab==="font"){
  var curFont=(S.brand&&S.brand.font)||"serif";
  return head+'<div class="tt-pick-grid">'
   +[["serif","宋体"],["sans","黑体"],["round","圆体"],["kai","楷体"]].map(function(o){
     return '<button type="button" class="tt-pick'+(curFont===o[0]?" on":"")+'" data-act="text-tt-font" data-v="'+o[0]
      +'" style="font-family:'+BRAND_FONTS[o[0]]+'">'+esc(sample)+'<small>'+o[1]+(curFont===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>'}
 if(ttTab==="style"){
  var curFx=(S.theme&&S.theme.fontEffect)||"none";
  return head+'<div class="tt-pick-grid">'
   +[["none","无样式"],["stroke","描边"],["shadow","阴影"],["glow","发光"],["bounce","跳动"]].map(function(o){
     return '<button type="button" class="tt-pick'+(curFx===o[0]?" on":"")+'" data-act="text-tt-style" data-v="'+o[0]
      +'">'+esc(sample)+'<small>'+o[1]+(curFx===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>'}
 if(ttTab==="anim"){
  var curAnim=(S.brand&&S.brand.textAnim)||"none";
  return head+'<div class="tt-pick-grid">'
   +TT_ANIMS.map(function(o){
     return '<button type="button" class="tt-pick'+(curAnim===o[0]?" on":"")+'" data-act="text-tt-anim" data-v="'+o[0]
      +'"><span style="display:inline-block'+(o[2]?";animation:"+o[2]:"")+'">'+esc(sample)+'</span>'
      +'<small>'+o[1]+(curAnim===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>'}
 var list;
 if(ttTab==="phrase"){
  var picks=["guochao","goldglow","douyin","gangfeng","elegant","wukong","candy","neonpink"];
  list=picks.map(function(id){return TEXT_TPLS.filter(function(t){return t[0]===id})[0]}).filter(Boolean)}
 else if(ttTab==="flower"){
  list=TEXT_TPLS.filter(function(t){return t[5]==="花字"})}
 else{
  list=TEXT_TPLS.filter(function(t){return ttCat==="全部"||t[0]==="none"||t[5]===ttCat||(ttCat==="片尾谢幕"&&(t[5]==="片头"||t[5]==="复古"))})}
 return head
  +(ttTab==="tpl"
    ?'<div class="tt-chips">'+TT_CATS.map(function(c){return '<button class="tt-chip'+(ttCat===c?" on":"")+'" data-act="text-tpl-cat" data-v="'+c+'">'+c+'</button>'}).join("")+'</div>'
     +'<div class="tt-size-row"><span>文字大小</span><input type="range" id="br-tt-size" min="50" max="200" step="5" value="'+(((S.brand&&S.brand.textTplSize)||100))+'" aria-label="文字大小"><b id="br-tt-size-v">'+(((S.brand&&S.brand.textTplSize)||100))+'%</b><button class="btn" data-act="text-tpl-size-reset">恢复100%</button></div>'
    :"")
  +'<div class="tt-grid">'
  +list.map(function(t){return ttCardHtml(t,cur,sample)}).join("")
  +'</div>'}
function applyTextTpl(id){
 if(!S.brand)S.brand={name:"",font:"serif"};
 S.brand.textTpl=id;applyBrand();save();render();
 var t=TEXT_TPLS.filter(function(x){return x[0]===id})[0];
 toast(id==="none"?"文字模板已去掉，各按原设置":"已套用「"+(t?t[1]:id)+"」文字模板，店名登录名模块名全生效并保存")}
function brandStyleLibraryHtml(){
 var cur=(S.brand&&S.brand.style)||"default";
 var sample=(S.brand&&S.brand.name)||S.store.name||"点食成金";
 return '<h3 style="margin-top:22px">风格模板库 · 一键套用整套</h3>'
  +'<div class="bst-grid">'
  +BRAND_STYLES.map(function(s){
   var c=bstCfg(s[3]),on=cur===s[0];
   var btnR=c.shape==="capsule"?"999px":c.shape==="square"?"7px":"14px";
   return '<button class="bst-card'+(on?" on":"")+'" data-act="brand-style" data-v="'+s[0]
    +'" aria-pressed="'+on+'">'
    +'<span class="bst-prev tex-'+c.bgTexture+'" style="display:flex;background-color:'+c.bg+'">'
    +'<span class="bst-name" style="font-family:'+BRAND_FONTS[c.brandFont]
    +';color:'+c.primary+'">'+esc(sample)+'</span>'
    +'<span class="bst-row"><span class="bst-btn" style="background:'+c.primary
    +';border-radius:'+btnR+'">主按钮</span>'
    +'<span class="bst-dot" style="background:'+c.accent+'"></span>'
    +'<span class="bst-dot" style="background:'+c.side+'"></span>'
    +'<span class="bst-dot" style="background:'+c.border+'"></span></span></span>'
    +'<span class="bst-meta" style="display:block"><b>'+s[1]
    +(on?' <span class="badge b-free">已套用</span>':"")+'</b>'
    +'<span class="muted">'+s[2]+'</span></span></button>'}).join("")
  +'</div>'}
function syncBrandStoreName(name){
 name=(name||"").trim();if(!name)return;
 S.store.name=name;
 if(!S.brand)S.brand={name:name,font:"serif"};S.brand.name=name;
 var ms=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 if(!ms&&S.storeAccounts)ms=S.storeAccounts.filter(function(x){
  return x.id===S.currentStoreId})[0]||null;
 if(ms)ms.storeName=name}
function brandPersonalHtml(){
 var logo=safeQr(S.store.logo),name=(S.brand&&S.brand.name)||S.store.name||"";
 return '<div class="card" id="brandCard"><h3>品牌个性化</h3>'
  +'<div class="grid2"><label class="f"><span>店名</span><input id="br-name" aria-label="店名" value="'
  +esc(name)+'" placeholder="'+esc(S.store.name)+'"></label>'
  +'<label class="f"><span>店名字体</span><select id="br-font" aria-label="店名字体">'
  +[["serif","宋体"],["sans","黑体"],["round","圆体"],["kai","楷体"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((S.brand&&S.brand.font)===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>左上角店名大小</span><input type="range" id="br-name-size" min="18" max="40" step="1" value="'+(((S.brand&&S.brand.nameSize)||27))+'" aria-label="左上角店名大小"><b id="br-name-size-v">'+(((S.brand&&S.brand.nameSize)||27))+'</b></label>'
  +'<label class="f"><span>左上角店名颜色</span><input type="color" id="br-name-color" value="'+esc((S.brand&&S.brand.nameColor)||"#b98a45")+'" aria-label="左上角店名颜色"></label></div>'
  +'<div class="hero" style="margin:14px 0;--hero-bg:'+heroCfg().bg
  +';--hero-fg:'+heroCfg().fg+'"><div class="row" style="align-items:center;gap:14px">'
  +(logo?'<img loading="lazy" decoding="async" src="'+esc(logo)+'" alt="店铺店标" style="width:58px;height:58px;object-fit:contain;border-radius:14px">'
    :'<span class="sb-seal" aria-hidden="true">'+esc((name||"店").charAt(0))+'</span>')
  +'<div class="h-store" id="br-preview-name">'+esc(name)+'</div></div></div>'
  +'<div class="row"><label class="btn">上传店标<input type="file" id="brand-logo" accept="image/*" style="display:none" aria-label="上传店标"></label>'
  +(logo?'<button class="btn" data-act="brand-logo-clear">去掉店标</button>':"")
  +'<button class="btn" data-act="brand-name-reset">恢复鎏金</button><button class="btn pri" data-act="brand-save">保存店名和字体</button></div>'
  +textTemplateHtml()
  +''
  +'<div class="cols">'
  +'<label class="f"><span>系统品牌名</span><input id="txt-brand"'+brandLockAttr()+' value="'
  +esc((S.sysBrand&&S.sysBrand.name)||"点食成金")+'" aria-label="品牌名"></label></div>'
  +'<h3 style="margin-top:18px">模块名</h3><div class="cols">'
  +ALL_MODULES.map(function(m){
    return '<label class="f"><span>'+esc(m[1])+'</span><input data-txt-module="'+m[0]
     +'" value="'+esc(moduleLabel(m[0],m[1]))+'" aria-label="'+esc(m[1])+'模块名"></label>'}).join("")
  +'</div><h3 style="margin-top:18px">按钮名</h3><div class="cols">'
  +BTN_LABELS.map(function(b){
    return '<label class="f"><span>'+esc(b[1])+'</span><input data-txt-btn="'+b[0]
     +'" value="'+esc(btnLabel(b[0]))+'" aria-label="'+esc(b[1])+'按钮名"></label>'}).join("")
  +'</div><div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="custom-text-reset">恢复默认文字</button></div>'
  +'</div>'
  +brandArchiveHtml()
  +'<div class="card" id="themeCard"><h3>主题</h3>'+brandStyleLibraryHtml()+'</div>'}

/* ---------- 定制品牌参数归档 + 整体升级冲突检测 ----------
   每个定制品牌一份档案：个性参数整包快照（主题/品牌/系统品牌名/模块按钮改名/
   店名店标业态/桌码/抽奖/小程序开关与装修/顶部布局），不含密钥与会员数据。
   归档时同时存当时新版默认值快照；整体升级后逐项比对：
   ①定制值被新版默认覆盖 ②参数类型变了 ③参数被新版删掉/改名
   ④新版新增参数（提示）⑤档案哈希对不上（被改动）。
   检测只报告不自动改，应用归档才恢复，升级不冲掉定制。 */
function baClone(o){try{return JSON.parse(JSON.stringify(o==null?null:o))}catch(e){return null}}
function baSanitize(o){
 if(Array.isArray(o))return o.map(baSanitize);
 if(o&&typeof o==="object"){var out={};
  Object.keys(o).forEach(function(k){
   if(/secret|token|password|passhash|passwd/i.test(k))return;
   out[k]=baSanitize(o[k])});
  return out}
 return o}
function baStable(o){
 if(Array.isArray(o))return "["+o.map(baStable).join(",")+"]";
 if(o&&typeof o==="object")return "{"+Object.keys(o).sort().map(function(k){
  return JSON.stringify(k)+":"+baStable(o[k])}).join(",")+"}";
 return JSON.stringify(o==null?null:o)}
function baHash(str){var h=5381;for(var i=0;i<str.length;i++)
 h=(((h<<5)+h)+str.charCodeAt(i))>>>0;return h.toString(16)}
function brandParamsCollect(){
 try{ensureMiniOrder()}catch(e){}
 try{ensureMiniDecor()}catch(e){}
 var st=S.store||{};
 return baSanitize({
  theme:baClone(S.theme||{}),
  brand:baClone(S.brand||{}),
  sysBrand:baClone(S.sysBrand||{}),
  customLabels:baClone(S.customLabels||{modules:{},buttons:{}}),
  store:{name:st.name||"",logo:st.logo||"",mode:st.mode||"",
   tableQr:baClone(st.tableQr||{}),lottery:baClone(st.lottery||{})},
  miniOrder:baClone(S.miniOrder||{}),
  miniDecor:baClone(S.miniDecor||{}),
  topLayout:baClone(S.topLayout||{order:[],sizes:{}})})}
function brandParamDefaults(){
 return{theme:Object.assign(bstCfg({}),{fontsize:15,bgImage:"",bgOpacity:0.35,bgBlur:0,
   hero:{bg:"#F5EFE6",fg:"#191b20",scale:100,w:100},
   today:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322},
   clock:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100},
   topNav:{show:true,w:0,h:48,fs:14,fg:"#111111",bg:"#ffffff",hidden:[]},
   tableScroll:false,islandShow:{busy:false,free:false,reserved:false},
   tableBg:{free:{mode:"solid",color:"#F5EFE6"},busy:{mode:"solid",color:"#ef4444"},
    prebill:{mode:"solid",color:"#fbcfe8"},reserved:{mode:"solid",color:"#3b82f6"},
    paid:{mode:"solid",color:"#22c55e"}}}),
  brand:{name:"",font:"serif",style:"default",textTpl:"none",
   textTplSize:100,nameSize:27,nameColor:""},
  sysBrand:{name:"点食成金",sub:"收银点餐系统",
   maint:"维护电话 18641257928 / 微信 18641257928",
   hqPhone:"18641257928",hqWechat:"18641257928",hqQr:HQ_QR_DEFAULT},
  customLabels:{modules:{},buttons:{}},
  store:{name:"",logo:"",mode:"中餐"},
  miniOrder:{enabled:true,name:"",payFirst:false,autoOpen:true,
   allowAdd:true,allowCall:true},
  miniDecor:{theme:"kfc",templateId:"",homeStyle:"hero",
   orderStyle:"bigimg",layout:"grid",showMember:true,showPromo:true,
   hideEmptyCats:true,hiddenCats:[],tags:"招牌,热卖,新品",
   notice:"",bannerTitle:"",bannerSub:"",colors:{},bgImg:""},
  topLayout:{order:[],sizes:{}}}}
function baFlatten(o,prefix,out){
 out=out||{};prefix=prefix||"";
 if(o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length){
  Object.keys(o).forEach(function(k){
   baFlatten(o[k],prefix?prefix+"."+k:k,out)});
  return out}
 out[prefix]=o;return out}
function baCustomPaths(params,defaults){
 var pf=baFlatten(params),df=baFlatten(defaults),out=[];
 Object.keys(pf).forEach(function(k){
  if(/20261219|Restored|islandOff|beigeBlocks|paidGreen|todayGold/.test(k))return;
  if((k in df||k.indexOf("customLabels.")===0)
   &&baStable(pf[k])!==baStable(df[k]))out.push(k)});
 return out}
function brandArchiveEnsure(){
 if(!Array.isArray(S.brandArchives))S.brandArchives=[];
 return S.brandArchives}
function brandArchiveCreate(note){
 var list=brandArchiveEnsure(),params=brandParamsCollect(),
  defaults=brandParamDefaults();
 var acc=(S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]||{};
 var now=new Date(),p2=function(n){return (n<10?"0":"")+n};
 var arch={id:uid("ba"),schema:1,
  brandName:(S.brand&&S.brand.name)||(S.store&&S.store.name)||"",
  storeName:(S.store&&S.store.name)||"",
  merchantId:String(acc.merchantId||""),storeId:S.currentStoreId||"",
  appVersion:APP_VERSION,
  createdAt:now.getFullYear()+"-"+p2(now.getMonth()+1)+"-"+p2(now.getDate())
   +" "+p2(now.getHours())+":"+p2(now.getMinutes()),
  note:String(note||"").slice(0,60),
  customCount:baCustomPaths(params,defaults).length,
  hash:baHash(baStable(params)),params:params,defaults:defaults};
 list.unshift(arch); /* 归档不限份数（罗夏 2026-12-19） */
 save();return arch}
function brandArchiveById(id){
 return brandArchiveEnsure().filter(function(a){return a.id===id})[0]||null}
function brandArchiveApply(id){
 var a=brandArchiveById(id);if(!a||!a.params)return false;
 var p=baClone(a.params);
 if(p.theme)S.theme=p.theme;
 if(p.brand)S.brand=p.brand;
 if(p.sysBrand)S.sysBrand=p.sysBrand;
 if(p.customLabels)S.customLabels=p.customLabels;
 if(p.store){if(p.store.name)syncBrandStoreName(p.store.name);
  S.store.logo=p.store.logo||"";if(p.store.mode){S.store.mode=p.store.mode;S.store.modeChosen=true}
  if(p.store.tableQr)S.store.tableQr=p.store.tableQr;
  if(p.store.lottery)S.store.lottery=p.store.lottery}
 if(p.miniOrder)S.miniOrder=p.miniOrder;
 if(p.miniDecor)S.miniDecor=p.miniDecor;
 if(p.topLayout)S.topLayout=p.topLayout;
 applyTheme();applyBrand();save();render();return true}
function baShow(v){
 if(v===undefined)return"（无）";
 var s=typeof v==="string"?v:baStable(v);
 return s.length>42?s.slice(0,42)+"…":s}
function brandArchiveConflicts(arch){
 if(!arch||!arch.params)return[];
 var out=[],cur=brandParamsCollect(),defs=brandParamDefaults();
 if(arch.hash&&arch.hash!==baHash(baStable(arch.params)))
  out.push({path:"档案本身",kind:"档案已被改动",severity:"high",
   archived:arch.hash,current:baHash(baStable(arch.params))});
 var af=baFlatten(arch.params),cf=baFlatten(cur),
  df=baFlatten(defs),odf=baFlatten(arch.defaults||{});
 var custom=baCustomPaths(arch.params,arch.defaults||defs);
 var customSet={};custom.forEach(function(k){customSet[k]=1});
 Object.keys(af).forEach(function(k){
  if(/20261219|Restored|islandOff|beigeBlocks|paidGreen|todayGold/.test(k))return;
  var av=af[k];
  if(!(k in cf)){
   if(customSet[k])out.push({path:k,kind:"参数已被新版删掉或改名",
    severity:"high",archived:av,current:undefined});
   return}
  var cv=cf[k];
  if(typeof av!==typeof cv&&av!=null&&cv!=null){
   out.push({path:k,kind:"参数类型变了",severity:"high",
    archived:av,current:cv});return}
  if(customSet[k]&&baStable(cv)!==baStable(av)
   &&baStable(cv)===baStable(df[k]))
   out.push({path:k,kind:"定制值被新版默认覆盖",severity:"mid",
    archived:av,current:cv})});
 Object.keys(df).forEach(function(k){
  if(!(k in af)&&!(k in odf))
   out.push({path:k,kind:"新版新增参数",severity:"low",
    archived:undefined,current:df[k]})});
 return out}
function brandArchiveUpgradeCheck(force){
 var list=brandArchiveEnsure();
 if(!S.brandArchiveMeta)S.brandArchiveMeta={};
 var meta=S.brandArchiveMeta;
 if(!force&&meta.lastVersion===APP_VERSION)return meta.report||null;
 var acc=(S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]||{};
 var mine=list.filter(function(a){
  return !a.merchantId||a.merchantId===String(acc.merchantId||"")});
 var target=mine[0]||list[0]||null;
 var conflicts=target?brandArchiveConflicts(target):[];
 var report={version:APP_VERSION,archiveId:target?target.id:"",
  brandName:target?target.brandName:"",checkedAt:Date.now(),
  high:conflicts.filter(function(c){return c.severity==="high"}).length,
  mid:conflicts.filter(function(c){return c.severity==="mid"}).length,
  low:conflicts.filter(function(c){return c.severity==="low"}).length,
  conflicts:conflicts.slice(0,60)};
 meta.lastVersion=APP_VERSION;meta.report=report;save();
 if(target&&(report.high||report.mid))
  setTimeout(function(){try{toast("升级冲突检测："+report.brandName
   +" 有 "+(report.high+report.mid)+" 处定制参数受影响，"
   +"到自定义系统→定制品牌参数归档查看")}catch(e){}},800);
 return report}
function brandArchiveHtml(){
 var list=brandArchiveEnsure();
 var rep=(S.brandArchiveMeta&&S.brandArchiveMeta.report)||null;
 var h='<div class="card" id="brandArchiveCard"><h3>定制品牌参数归档</h3>'
  +'<div class="row"><input id="ba-note" placeholder="归档备注，如 客户品牌名" '
  +'style="flex:1;min-width:180px" aria-label="归档备注">'
  +'<button class="btn pri" data-act="brand-archive-save">保存当前为归档</button>'
  +'<button class="btn" data-act="brand-archive-check">升级冲突检测</button>'
  +'<label class="btn">导入归档<input type="file" id="ba-import" '
  +'accept=".json,application/json" style="display:none" aria-label="导入归档"></label></div>';
 if(!list.length)h+='<div class="muted" style="margin-top:12px">暂无归档</div>';
 else h+='<div style="margin-top:12px">'+list.map(function(a){
   return '<div class="row" style="justify-content:space-between;'
    +'border-top:1px solid var(--border);padding:10px 0">'
    +'<div><b>'+esc(a.brandName||a.storeName||"未命名品牌")+'</b>'
    +(a.merchantId?' <span class="muted">商户号 '+esc(a.merchantId)+'</span>':"")
    +'<div class="muted">'+esc(a.appVersion||"")+' · '+esc(a.createdAt||"")
    +' · 自定义 '+(a.customCount||0)+' 项 · 校验 '+esc(a.hash||"")
    +(a.note?' · '+esc(a.note):"")+'</div></div>'
    +'<div class="row"><button class="btn" data-act="brand-archive-apply" data-v="'
    +a.id+'">应用</button>'
    +'<button class="btn" data-act="brand-archive-export" data-v="'+a.id+'">导出</button>'
    +'<button class="btn" data-act="brand-archive-del" data-v="'+a.id+'">删除</button>'
    +'</div></div>'}).join("")+'</div>';
 if(rep){
  h+='<h3 style="margin-top:18px">升级冲突检测 · '+esc(rep.version||"")
   +(rep.brandName?' · '+esc(rep.brandName):"")+'</h3>'
   +'<div class="row"><span class="badge '+(rep.high?"b-busy":"b-free")+'">严重 '
   +rep.high+'</span><span class="badge">覆盖 '+rep.mid+'</span>'
   +'<span class="badge b-free">新增参数 '+rep.low+'</span></div>';
  if(rep.conflicts&&rep.conflicts.length)
   h+='<div style="margin-top:10px">'+rep.conflicts.slice(0,30).map(function(c){
     return '<div class="row" style="justify-content:space-between;'
      +'border-top:1px solid var(--border);padding:8px 0">'
      +'<div><b>'+esc(c.path)+'</b> <span class="muted">'+esc(c.kind)+'</span></div>'
      +'<div class="muted">'+esc(baShow(c.archived))+' → '
      +esc(baShow(c.current))+'</div></div>'}).join("")+'</div>';
  else h+='<div class="muted" style="margin-top:10px">无冲突</div>'}
 return h+'</div>'}
setTimeout(function(){try{brandArchiveUpgradeCheck(false)}catch(e){}},1600);

function applyBrand(){
 var b=S.brand||{};
 if(document.body){document.body.setAttribute("data-text-tpl",b.textTpl||"none");
  document.body.setAttribute("data-text-anim",b.textAnim||"none");
  document.body.classList.toggle("tt-anim-on",!!b.textAnim&&b.textAnim!=="none")}
 document.documentElement.style.setProperty("--tt-scale",String(Math.max(50,Math.min(200,+b.textTplSize||100))/100));
 document.documentElement.style.setProperty("--tt-store-base",(Math.max(18,Math.min(40,+b.nameSize||27)))+"px");
 document.documentElement.style.setProperty("--brand-font",
  BRAND_FONTS[b.font]||BRAND_FONTS.serif);
 ensureCustomText();
 renderLoginChip();
 var jf=$("#joinFab");
 if(jf){var jsvg=jf.querySelector("svg");
  jf.textContent="";if(jsvg)jf.appendChild(jsvg);
  jf.appendChild(document.createTextNode(btnLabel("joinMember")));
  jf.setAttribute("aria-label",btnLabel("joinMember"))}
 var sb=S.sysBrand||{name:"点食成金",sub:"收银点餐系统"};
 document.title=(sb.name||"点食成金")+(sb.sub||"收银点餐系统");
 /* 左上角原样：点食成金(黑色)与商家名并列一行，不显示商户号；登录人在旁边 */
 var seal=$("#sbSeal");if(seal)seal.textContent=brandSealChar(sb.name);
 var bn=$("#sysBrandName");if(bn)bn.textContent=sb.name||"点食成金";
 var ms=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 if(!ms&&S.storeAccounts)ms=S.storeAccounts.filter(function(x){
  return x.id===S.currentStoreId})[0]||S.storeAccounts[0]||null;
 var sn=$("#storeName");
 if(sn){sn.textContent=(ms&&ms.storeName)||(S.brand&&S.brand.name)||S.store.name||"";
  sn.style.fontFamily=BRAND_FONTS[b.font]||"";
  sn.style.fontSize=b.nameSize?(Math.max(18,Math.min(40,+b.nameSize||27))+"px"):"";
  if(b.nameColor){sn.style.background="none";sn.style.color=b.nameColor;
   sn.style.webkitTextFillColor=b.nameColor}
  else{sn.style.background="";sn.style.color="";sn.style.webkitTextFillColor=""}}
 var bp=$("#br-preview-name");
 if(bp){bp.style.fontFamily=BRAND_FONTS[b.font]||"";
  bp.style.fontSize=b.nameSize?(Math.max(18,Math.min(40,+b.nameSize||27))+"px"):"";
  bp.style.color=b.nameColor||""}
}
/* 客户集团管理账号：连锁客户自己的总部账号，只管旗下门店，看不到别的商家 */
function currentGroup(){
 if(!S.account||S.account.role!=="group")return null;
 return S.groups.filter(function(g){return g.id===S.account.groupId})[0]||null}
function groupStores(g){g=g||currentGroup();if(!g)return[];
 return S.storeAccounts.filter(function(x){return x.groupId===g.id})}

function closeStoreAcct(x){x.status="disabled";x.disableAt=today();log("停用门店账号",x.storeName)}
function openStoreAcct(x){x.status="active";x.disableAt="";
 if(!x.license&&!x.licRequired&&x.expire&&x.expire<today()){var dd=new Date();dd.setFullYear(dd.getFullYear()+1);x.expire=dateStr(dd)}
 log("恢复开通门店",x.storeName)}

function bossStatus(){
 var b=S.bossAI;
 if(!b.chargeOn)return{state:"free",daysLeft:0};
 if(b.unlocked)return{state:"unlocked",daysLeft:0};
 if(b.trialStart){
  var used=Math.floor((Date.now()-new Date(b.trialStart+"T00:00:00").getTime())/86400000);
  var left=b.trialDays-used;
  if(left>0)return{state:"trial",daysLeft:left}}
 return{state:"locked",daysLeft:0}}
function dateStr(d){return fmtLocalDate(d)}
function daysAgo(n){var d=new Date(bizToday()+"T12:00:00");d.setDate(d.getDate()-n);return dateStr(d)}
function bossAnalysis(){
 var cur=S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(anaRange-1)});
 var prev=S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(anaRange*2-1)&&billBizDate(b)<daysAgo(anaRange-1)});
 function sum(list,f){return list.reduce(function(s,x){return s+f(x)},0)}
 var rev=sum(cur,function(b){return b.paid}),prevRev=sum(prev,function(b){return b.paid});
 var dishMap={},itemRev=0,itemCost=0;
 cur.forEach(function(b){b.items.forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId)||S.dishes.filter(function(x){return x.name===i.name})[0];
  var cost=(d&&d.cost!=null?d.cost:i.price*0.35)*(i.weight?i.weight*i.qty:i.qty);
  itemRev+=i.price*i.qty;itemCost+=cost;
  var key=d?d.name:i.name;
  if(!dishMap[key])dishMap[key]={name:key,qty:0,rev:0,cost:0,price:d?d.price:i.price};
  dishMap[key].qty+=i.qty;dishMap[key].rev+=i.price*i.qty;dishMap[key].cost+=cost})});
 var dishes=Object.keys(dishMap).map(function(k){var x=dishMap[k];
  x.margin=x.rev?((x.rev-x.cost)/x.rev*100):0;return x})
  .sort(function(a,b){return b.rev-a.rev});
 var hours={};cur.forEach(function(b){var hh=b.time.slice(0,2);
  if(!hours[hh])hours[hh]={n:0,rev:0};hours[hh].n++;hours[hh].rev+=b.paid});
 var hourList=Object.keys(hours).sort().map(function(h){return{h:h,n:hours[h].n,rev:hours[h].rev}});
 var peak=hourList.slice().sort(function(a,b){return b.n-a.n})[0];
 var memberBills={};cur.forEach(function(b){if(b.memberPhone)
  memberBills[b.memberPhone]=(memberBills[b.memberPhone]||0)+1});
 var memberPhones=Object.keys(memberBills);
 var repeat=memberPhones.filter(function(p){return memberBills[p]>=2}).length;
 var lowStock=S.inventory.filter(function(i){return i.qty<=i.warn});
 var lossItems=S.inventory.filter(function(i){return (i.loss||0)>0})
  .map(function(i){return{name:i.name,loss:i.loss,unit:i.unit,
   rate:(i.qty+i.loss)?(i.loss/(i.qty+i.loss)*100):0}})
  .sort(function(a,b){return b.rate-a.rate});
 var voided=S.bills.filter(function(b){return b.voided&&billBizDate(b)>=daysAgo(anaRange-1)}).length;
 var trend=[],tn=Math.min(anaRange,14);
 for(var i=tn-1;i>=0;i--){var ds=daysAgo(i);
  trend.push({d:ds.slice(5),rev:sum(S.bills.filter(function(b){
   return !b.voided&&billBizDate(b)===ds}),function(b){return b.paid})})}
 return{cur:cur,rev:rev,prevRev:prevRev,
  change:prevRev?((rev-prevRev)/prevRev*100):(rev?100:0),
  orders:cur.length,avg:cur.length?rev/cur.length:0,
  margin:itemRev?((itemRev-itemCost)/itemRev*100):0,
  profit:itemRev-itemCost,dishes:dishes,hourList:hourList,peak:peak,
  memberCount:S.members.length,
  newMembers:S.members.filter(function(m){return m.joinedAt&&m.joinedAt>=daysAgo(anaRange-1)}).length,
  repeatRate:memberPhones.length?(repeat/memberPhones.length*100):0,
  memberBills:sum(cur,function(b){return b.memberPhone?1:0}),
  lowStock:lowStock,lossItems:lossItems,voided:voided,trend:trend,
  discountBills:cur.filter(function(b){return b.discount<90}).length}}
function bossWarnings(a){
 var w=[];
 if(a.prevRev&&a.change<=-20)w.push(["高","营收下降 "+Math.abs(a.change).toFixed(1)+ "%"]);
 if(a.orders&&a.margin<50)w.push(["高","综合毛利率 "+a.margin.toFixed(1)+ "%"]);
 if(a.lowStock.length)w.push(["中","低库存："+a.lowStock.map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、")]);
 var sold=S.dishes.filter(function(d){return d.soldout});
 if(sold.length)w.push(["中","已沽清 "+sold.length+" 道菜："+sold.map(function(d){return d.name}).join("、")]);
 if(a.lossItems.length&&a.lossItems[0].rate>=10)w.push(["中",a.lossItems[0].name+"损耗率 "+a.lossItems[0].rate.toFixed(1)+ "%"]);
 if(a.voided)w.push(["中","退单 "+a.voided+ " 单"]);
 if(a.discountBills>=3)w.push(["低","大折扣单 "+a.discountBills+ " 单"]);
 var failed=(S.printQueue||[]).filter(function(j){return j.status==="failed"}).length;
 if(failed)w.push(["高","打印队列 "+failed+ " 单待补打"]);
 if(a.memberCount&&a.repeatRate<20&&a.memberBills>=5)w.push(["低","会员复购率 "+a.repeatRate.toFixed(0)+ "%"]);
 if(!w.length)w.push(["低","暂无异常"]);
 return w}
function bossAdviceRows(a){
 var rows=[],rangeTxt=anaRange===1?"今日":anaRange===365?"全部":"近"+anaRange+"天";
 if(a.orders)rows.push(["营收",rangeTxt+"营收 "+money(a.rev)+" · "+a.orders+" 单 · 客单 "+money(a.avg)+(a.prevRev?" · 较上期 "+(a.change>=0?"涨 ":"跌 ")+Math.abs(a.change).toFixed(1)+"%":""),
   a.change<=-10?"查低峰引流和退单折扣":"保持出品速度，盯客单变化","reports","看报表"]);
 else rows.push(["营收",rangeTxt+"暂无结账单 · 桌台 "+S.tables.length+" 张 · 菜品 "+S.dishes.length+" 道",
   "先开台点菜结账，营收建议按真账单生成","biz","去营业"]);
 var top=a.dishes[0];
 if(top)rows.push(["热销",top.name+" 卖 "+top.qty+" 份 · 营收 "+money(top.rev)+" · 毛利率 "+top.margin.toFixed(0)+"%",
   "备足原料，放菜单前面主推","store","看菜品"]);
 var soldNames={};a.dishes.forEach(function(d){soldNames[d.name]=1});
 var slow=S.dishes.filter(function(d){return !soldNames[d.name]&&!d.soldout});
 if(a.orders&&slow.length)rows.push(["滞销",rangeTxt+"没卖出 "+slow.length+" 道："+slow.slice(0,3).map(function(d){return d.name}).join("、"),
   "做套餐搭配或下架换新菜","marketing","做活动"]);
 var lowM=a.dishes.filter(function(d){return d.margin<55})[0];
 if(lowM)rows.push(["毛利",lowM.name+" 毛利率 "+lowM.margin.toFixed(0)+"% · 卖 "+lowM.qty+" 份",
   "核成本卡，调价或换配料","store","核成本"]);
 var bal=S.members.reduce(function(x,m){return x+(+m.balance||0)},0);
 var rech=allMemberLedger().filter(function(x){return x.time&&x.time.slice(0,10)>=daysAgo(anaRange-1)&&/储值|充值/.test(x.type||"")&&(+x.amount||0)>0})
   .reduce(function(x,y){return x+(+y.amount||0)},0);
 rows.push(["会员","会员 "+a.memberCount+" 人 · 新增 "+a.newMembers+" 人 · 余额合计 "+money(bal)+(rech?" · "+rangeTxt+"储值 "+money(rech):"")+(a.memberBills?" · 复购率 "+a.repeatRate.toFixed(0)+"%":""),
   a.memberCount?(a.repeatRate<20&&a.memberBills>=5?"做会员日或发券拉复购":"盯储值消耗和生日会员"):"结账时引导办会员","members","看会员"]);
 var over=S.inventory.filter(function(i){return i.warn>0&&i.qty>=i.warn*5});
 if(a.lowStock.length)rows.push(["库存","低库存 "+a.lowStock.length+" 项："+a.lowStock.slice(0,3).map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、"),
   "按高峰销量补货，别等沽清","stock","去补货"]);
 else if(over.length)rows.push(["库存","积压 "+over.length+" 项："+over.slice(0,3).map(function(i){return i.name+i.qty+i.unit}).join("、"),
   "暂停进货，先推对应菜品消耗","stock","看库存"]);
 else if(S.inventory.length)rows.push(["库存","库存 "+S.inventory.length+" 项 · 无低库存预警",
   "按热销菜日均量备货","stock","看库存"]);
 var todayRes=S.reservations.filter(function(r){return r.date===localToday()&&r.status!=="已取消"});
 var resPeople=todayRes.reduce(function(x,r){return x+(+r.people||0)},0);
 var busy=S.tables.filter(function(t){return t.status==="busy"}).length;
 rows.push(["预订","今日预订 "+todayRes.length+" 单 · "+resPeople+" 人 · 营业中桌台 "+busy+"/"+S.tables.length+" 张",
   todayRes.length?"提前核餐，留桌别撞单":"低峰推预订套餐拉上座","reserve","看预订"]);
 if(a.peak){var quiet=a.hourList.filter(function(x){return x.n<=Math.max(1,a.peak.n*0.3)});
  rows.push(["时段","高峰 "+a.peak.h+":00 · "+a.peak.n+" 单"+(quiet.length?" · 低峰 "+quiet.slice(0,3).map(function(x){return x.h+":00"}).join("、"):""),
   quiet.length?"低峰做时段活动，高峰加人手":"高峰时段加人手保出餐","marketing","做活动"])}
 return rows.slice(0,8)}
function bossAdviceHtml(a){
 return '<div class="card" id="bossAdvice"><h3>AI 经营建议</h3>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px">'
  +bossAdviceRows(a).map(function(r){
   return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px">'
    +'<div class="row" style="gap:8px;align-items:center"><span class="badge b-res">'+esc(r[0])+'</span><b style="flex:1">'+esc(r[1])+'</b></div>'
    +'<div class="row" style="gap:8px;align-items:center;margin-top:8px"><span style="flex:1">'+esc(r[2])+'</span>'
    +'<button class="btn" data-act="go" data-v="'+r[3]+'">'+esc(r[4])+'</button></div></div>'}).join("")
  +"</div></div>"}
function bossChatHtml(){
 var hist=window._bossChat||[];
 var llm=false;
 try{llm=!!localStorage.getItem("dscj_ai_llm")}catch(e){}
 return '<div class="card" id="bossChat" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">问老板AI管家</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">'
  +["今天营收怎么样","毛利低的菜有哪些","会员复购怎么样",
    "库存要补什么","最近有什么异常"].map(function(q){
     return '<button class="btn" data-act="boss-ask" data-v="'
      +q+'">'+q+"</button>"}).join("")+"</div>"
  +'<div id="bossChatLog" style="max-height:320px;overflow-y:auto">'
  +(hist.length?hist.map(function(m){
     return '<div style="margin:8px 0;text-align:'
      +(m.me?"right":"left")+'"><span style="display:inline-block;'
      +'padding:10px 14px;border-radius:12px;max-width:85%;'
      +(m.me?"background:#a97c3f;color:#fff"
        :"background:rgba(185,138,69,.16)")+'">'
      +esc(m.text)+"</span></div>"}).join("")
    :"")
  +'</div><div class="row" style="gap:8px;margin-top:10px">'
  +'<input id="boss-ask-input" placeholder="问经营问题，如：今天营收怎么样" '
  +'style="flex:1" onkeydown="if(event.key===\'Enter\')'
  +'document.querySelector(\'[data-act=boss-ask-send]\').click()">'
  +'<button class="btn" data-act="boss-voice">语音问</button>'
  +'<button class="btn pri big" data-act="boss-ask-send">发送</button></div>'
  +'<p class="muted" style="margin-top:8px">'
  +(llm?"已配置大模型":"")
  +"</p></div>"}
function bossAnswer(q){
 var a=bossAnalysis();
 if(/营收|营业额|收入|赚/.test(q))
  return "本期营收 "+money(a.rev)+"，订单 "+a.orders
   +" 单，客单价 "+money(a.avg)+"，较上期 "
   +(a.change>=0?"涨 ":"跌 ")+Math.abs(a.change).toFixed(1)
   +"%；毛利额 "+money(a.profit)+"，综合毛利率 "
   +a.margin.toFixed(1)+"%。";
 if(/毛利|利润|成本/.test(q)){
  var low=a.dishes.filter(function(d){return d.margin<55})
   .slice(0,3);
  return "综合毛利率 "+a.margin.toFixed(1)+"%，毛利额 "
   +money(a.profit)+"。"
   +(low.length?"毛利偏低："+low.map(function(d){
      return d.name+" "+d.margin.toFixed(0)+"%"}).join("、")
      +"，建议核成本卡或调价。":"暂无明显低毛利菜。")}
 if(/会员|复购/.test(q))
  return "会员 "+a.memberCount+" 人，本期新增 "
   +a.newMembers+" 人，会员订单 "+a.memberBills
   +" 单，复购率 "+a.repeatRate.toFixed(0)+"%。"
   +(a.repeatRate<20?"复购偏低，可做会员日/券活动。":"");
 if(/库存|补货|原料/.test(q))
  return a.lowStock.length
   ?"低库存 "+a.lowStock.length+" 项："
    +a.lowStock.slice(0,8).map(function(i){
      return i.name+"剩"+i.qty+i.unit}).join("、")+"，建议补货。"
   :"库存暂无低库存预警。";
 if(/异常|问题|预警/.test(q))
  return bossWarnings(a).map(function(w){
   return w[0]+"："+w[1]}).join("；")+"。";
 if(/菜|卖|销/.test(q)){
  var top=a.dishes.slice(0,3);
  return top.length?"卖得最好："+top.map(function(d){
    return d.name+" "+d.qty+"份 "+money(d.rev)}).join("、")+"。"
   :"本期暂无菜品销售数据。"}
 return "本期营收 "+money(a.rev)+"，毛利率 "
  +a.margin.toFixed(1)+"%，会员 "+a.memberCount
  +" 人，低库存 "+a.lowStock.length
  +" 项。可以问我营收、毛利、会员、库存、异常。"}
function vBoss(){
 var st=bossStatus(),a=bossAnalysis();
 var head='<div class="row" style="margin-bottom:14px"><button class="btn" data-act="go" data-v="smart">← 返回智能中心</button></div>'
  +'<div class="hero hero-row" style="margin-bottom:14px"><div class="h-store">'+esc(S.store.name)
  +(st.state==="trial"?' <span style="font-size:14px">试用剩 '+st.daysLeft+' 天</span>':"")+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+money(a.rev)+'</div><div class="l">本期营收</div></div>'
  +'<div><div class="v">'+(a.change>=0?"+":"")+a.change.toFixed(1)+'%</div><div class="l">较上期</div></div>'
  +'<div><div class="v">'+a.margin.toFixed(1)+'%</div><div class="l">综合毛利率</div></div>'
  +'<div><div class="v">'+a.orders+' 单</div><div class="l">订单 · 客单 '+money(a.avg)+'</div></div>'
  +"</div></div>";
 if(st.state==="locked"){
  return head+bossChatHtml()+'<div class="card paywall"><h3 style="font-size:20px">解锁老板AI管家</h3>'
   +''
   +'<div class="pw-price">'+S.bossAI.price+'<span style="font-size:16px;color:var(--muted)"> / '+esc(S.bossAI.period)+"</span></div>"
   +'<div class="row" style="justify-content:center;margin-top:20px">'
   +(S.bossAI.trialStart?"":'<button class="btn teal big" data-act="boss-trial">免费试用 '+S.bossAI.trialDays+" 天</button>")
   +'<button class="btn pri big" data-act="boss-pay">立即付费解锁</button></div>'
   +(S.bossAI.trialStart?'<p class="muted">试用已结束</p>':"")
   +'</div><div class="blurred" aria-hidden="true">'+bossReport(a)+"</div>"}
 var h=head+'<div class="tabs">'+[[1,"今日"],[7,"近7天"],[30,"近30天"],[365,"全部"]].map(function(r){
   return '<button data-act="ana-range" data-v="'+r[0]+'" class="'+(anaRange===r[0]?"on":"")+'">'+r[1]+"</button>"}).join("")
  +(st.state==="trial"?'<button class="btn pri" data-act="boss-pay" style="margin-left:auto">试用剩 '+st.daysLeft+" 天 · 付费解锁 "+S.bossAI.price+"/"+esc(S.bossAI.period)+"</button>":"")
  +"</div>";
 return h+bossChatHtml()+bossReport(a)}
function bossReport(a){
 var maxTrend=Math.max.apply(null,a.trend.map(function(t){return t.rev}).concat([1]));
 var h='<div class="card"><h3>营收趋势</h3><div class="trend">'
  +a.trend.map(function(t){return "<div><span class='tv'>"+(t.rev?Math.round(t.rev):"")
    +"</span><div class='tb' style='height:"+Math.max(3,t.rev/maxTrend*100)+"%'></div>"
    +"<span class='tl'>"+t.d+"</span></div>"}).join("")+"</div>"
  +'<p class="muted">本期营收 <b>'+money(a.rev)+'</b>，上期 '+money(a.prevRev)
  +'，<span class="'+(a.change>=0?"up":"down")+'">'+(a.change>=0?"涨 ":"跌 ")+Math.abs(a.change).toFixed(1)+"%</span>"
  +"；订单 "+a.orders+" 单，客单价 "+money(a.avg)+"，毛利额 "+money(a.profit)+"</p></div>";
 h+='<div class="cols"><div class="card"><h3>菜品毛利排行</h3>'
  +(a.dishes.length?'<table><tr><th>菜品</th><th>销量</th><th>营收</th><th>毛利率</th><th>判断</th></tr>'
    +a.dishes.slice(0,10).map(function(d){
      var tag=d.margin>=70?"利润菜":d.margin<50?"低毛利":"健康";
      return "<tr><td>"+esc(d.name)+"</td><td>"+d.qty+"</td><td class='money'>"+money(d.rev)
       +"</td><td>"+d.margin.toFixed(0)+'%</td><td><span class="badge '
       +(d.margin>=70?"b-free":d.margin<50?"b-busy":"b-res")+'">'+tag+"</span></td></tr>"}).join("")
    +"</table>":'<div class="muted">暂无订单</div>')
  +"</div>";
 var maxHour=Math.max.apply(null,a.hourList.map(function(x){return x.n}).concat([1]));
 h+='<div class="card"><h3>客流时段</h3>'
  +(a.hourList.length?a.hourList.map(function(x){
     return '<div class="bar-row"><span class="bl">'+x.h+':00</span><div class="bar" style="width:'
      +Math.max(4,x.n/maxHour*52)+'%"></div><b>'+x.n+" 单 · "+money(x.rev)+"</b></div>"}).join("")
    +'<p class="muted">高峰时段 '+(a.peak?a.peak.h+":00":"—")+"</p>"
    :'<div class="muted">暂无数据</div>')+"</div></div>";
 h+='<div class="kpi">'
  +'<div class="card"><div class="l">会员总数</div><div class="v">'+a.memberCount+' 人</div></div>'
  +'<div class="card"><div class="l">本周期新增会员</div><div class="v">'+a.newMembers+' 人</div></div>'
  +'<div class="card"><div class="l">会员复购率</div><div class="v">'+a.repeatRate.toFixed(0)+'%</div></div>'
  +'<div class="card"><div class="l">会员订单占比</div><div class="v">'
  +(a.orders?(a.memberBills/a.orders*100).toFixed(0):0)+'%</div></div></div>';
 h+='<div class="cols"><div class="card"><h3>库存损耗</h3>'
  +(a.lossItems.length?'<table><tr><th>原料</th><th>累计损耗</th><th>损耗率</th></tr>'
    +a.lossItems.map(function(i){return "<tr><td>"+esc(i.name)+"</td><td>"+i.loss+" "+esc(i.unit)
      +"</td><td>"+i.rate.toFixed(1)+"%</td></tr>"}).join("")+"</table>"
    :'<div class="muted">暂无损耗登记</div>')
  +(a.lowStock.length?'<p class="muted">低库存：'+a.lowStock.map(function(i){
     return esc(i.name)+"剩"+i.qty+i.unit}).join("、")+"</p>":"")+"</div>";
 h+='<div class="card"><h3>异常预警</h3>'
  +bossWarnings(a).map(function(w){
    return '<div class="warn-item"><span class="badge '+(w[0]==="中"?"b-busy":"b-res")+'"'
     +(w[0]==="高"?' style="background:rgba(201,59,50,.12);color:#c93b32"':"")
     +">"+w[0]+"</span><div>"+esc(w[1])+"</div></div>"}).join("")+"</div></div>";
 h+=bossAdviceHtml(a);
 return h}

/* ===== G 远程维护：诊断包预览确认 + 整桌面截图流 + 分开授权控制 =====
   脱敏白名单组装：只读计数/版本/外观参数，绝不读会员/密码/密钥/token/日志原文。 */
var _errBuf=[];
function rmClean(s){return String(s==null?"":s).slice(0,600)
 .replace(/1[3-9]\d{9}/g,"1***").replace(/\d{12,}/g,"***")
 .replace(/(token|secret|key|password|passwd|pwd)["'\s:=]+[^\s"',}]+/gi,"$1=***")
 .replace(/([?&][^=&#]+)=[^&#\s]+/g,"$1=***").slice(0,300)}
window.addEventListener("error",function(e){_errBuf.push({t:Date.now(),type:"error",
 msg:rmClean(e.message),src:rmClean(String(e.filename||"").split("/").pop()+":"+(e.lineno||""))});
 if(_errBuf.length>50)_errBuf.shift()});
window.addEventListener("unhandledrejection",function(e){_errBuf.push({t:Date.now(),
 type:"rejection",msg:rmClean(e.reason&&e.reason.message||e.reason),src:""});
 if(_errBuf.length>50)_errBuf.shift()});
var RM={diagShot:null,diagDisplays:[],diagDisplayId:"",diagNo:"",diagList:null,
 session:null,control:false,batchAllow:false,minutes:10,intervalMs:2500,
 frameTimer:null,hbTimer:null,ctlTimer:null,tickTimer:null,frameBusy:false,
 seq:0,lastCtlSeq:0,bytes:0,fail:0,lockUntil:0,log:[],display:null,
 webStream:null,webVideo:null,startedAt:0,expiresAt:0};
function rmIsPC(){return !!window.dscjRemote}
function rmRole(){var a=cloudAccount();return a?a.role:""}
function rmCanShare(){return ["store","group","platform_admin","sub_admin"].indexOf(rmRole())>=0}
function rmLog(t){RM.log.unshift({t:new Date().toLocaleTimeString("zh-CN",{hour12:false}),text:String(t).slice(0,160)});
 if(RM.log.length>80)RM.log.pop();
 var el=document.getElementById("rmLog");if(el)el.innerHTML=rmLogHtml()}
function rmLogHtml(){return RM.log.length?RM.log.map(function(x){
 return '<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)"><span>'+esc(x.text)+'</span><small class="muted">'+esc(x.t)+"</small></div>"}).join("")
 :'<p class="muted">暂无记录</p>'}
function rmPayload(note){var th=(S&&S.theme)||{},cs={};
 try{cs=currentStore()||{}}catch(e){}
 var n=function(a){return Array.isArray(a)?a.length:0};
 return{platform:rmIsPC()?"pc-electron":(/Android/i.test(navigator.userAgent)?"android":
   (/iPad|iPhone/i.test(navigator.userAgent)?"ipad":"web")),
  app_version:APP_VERSION,shell_version:String(window.__APP_VERSION__||""),
  view:view,lang:navigator.language||"",note:String(note||"").slice(0,500),
  store:{name:(S.store&&S.store.name)||"",mode:(S.store&&S.store.mode)||""},
  system:{screen:screen.width+"x"+screen.height,window:innerWidth+"x"+innerHeight,
   dpr:window.devicePixelRatio||1,online:!!navigator.onLine,
   cpu_threads:navigator.hardwareConcurrency||0,os:/Windows/i.test(navigator.userAgent)?"Windows":
    (/Android/i.test(navigator.userAgent)?"Android":(/Mac|iPad|iPhone/i.test(navigator.userAgent)?"Apple":"其他")),
   tz:((Intl.DateTimeFormat().resolvedOptions()||{}).timeZone)||""},
  appearance:{primary:th.primary||"",accent:th.accent||"",side:th.side||"",bg:th.bg||"",
   radius:th.radius||0,fontsize:th.fontsize||0,shape:th.shape||"",
   bg_opacity:th.bgOpacity==null?"":th.bgOpacity,bg_blur:th.bgBlur||0,
   bg_image:th.bgImage?"有":"无"},
  modules:{tables:n(S.tables),dishes:n(S.dishes),bills:n(S.bills),members:n(S.members),
   printers:n(S.printers),
   printers_on:Array.isArray(S.printers)?S.printers.filter(function(p){return p&&(p.on||p.online)}).length:0,
   disabled:Array.isArray(cs.disabledModules)?cs.disabledModules.slice(0,30):[],
   cloud_logged_in:!!cloudToken()},
  errors:_errBuf.slice(-20).map(function(e){return{t:e.t,type:e.type,msg:rmClean(e.msg),src:rmClean(e.src)}})}}
function rmCompress(dataUrl,maxW,q){return new Promise(function(res,rej){
 var img=new Image();img.onload=function(){try{
  var sc=Math.min(1,maxW/img.naturalWidth),c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(img.naturalWidth*sc));
  c.height=Math.max(1,Math.round(img.naturalHeight*sc));
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  res({img:c.toDataURL("image/jpeg",q||0.62),w:c.width,h:c.height})}catch(e){rej(e)}};
 img.onerror=rej;img.src=dataUrl})}
function rmCaptureDesktop(){ /* 整桌面：PC 多屏 / Web 选屏单帧；安卓如实不支持 */
 if(window.dscjRemote&&dscjRemote.captureAll){
  return dscjRemote.captureAll().then(function(r){
   if(!r||!r.ok||!r.displays||!r.displays.length)throw new Error((r&&r.msg)||"没拿到屏幕");
   RM.diagDisplays=r.displays;
   var d=r.displays.filter(function(x){return String(x.id)===String(RM.diagDisplayId)})[0]
     ||r.displays.filter(function(x){return x.primary})[0]||r.displays[0];
   RM.diagDisplayId=String(d.id);RM.display=d;
   if(window.dscjRemote.shareSource)dscjRemote.shareSource(d.sourceId||"");
   return rmCompress(d.dataUrl,1600,0.62).then(function(f){f.display=d;return f})})}
 if(window.dscjTools&&dscjTools.capture){
  return dscjTools.capture().then(function(r){
   if(!r||!r.ok)throw new Error((r&&r.msg)||"没拿到屏幕");
   RM.display={id:"main",primary:true,bounds:{x:0,y:0,width:screen.width,height:screen.height},
     scaleFactor:window.devicePixelRatio||1};
   return rmCompress(r.dataUrl,1600,0.62)})}
 if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&!/Android|iPad|iPhone/i.test(navigator.userAgent)){
  return navigator.mediaDevices.getDisplayMedia({video:true,audio:false}).then(function(st){
   var v=document.createElement("video");v.muted=true;v.srcObject=st;
   return v.play().then(function(){return new Promise(function(res){
    setTimeout(function(){var c=document.createElement("canvas");
     var sc=Math.min(1,1600/(v.videoWidth||1600));
     c.width=Math.round((v.videoWidth||1280)*sc);c.height=Math.round((v.videoHeight||720)*sc);
     c.getContext("2d").drawImage(v,0,0,c.width,c.height);
     st.getTracks().forEach(function(t){t.stop()});
     RM.display={id:"web",primary:true,bounds:{x:0,y:0,width:c.width,height:c.height},scaleFactor:1};
     res({img:c.toDataURL("image/jpeg",0.62),w:c.width,h:c.height})},350)})})})}
 return Promise.reject(new Error("unsupported"))}
function vRemote(){
 var logged=!!cloudToken(),sharing=!!RM.session,locked=Date.now()<RM.lockUntil;
 var dis=RM.diagDisplays.map(function(d,i){
  return '<option value="'+esc(String(d.id))+'"'+(String(d.id)===String(RM.diagDisplayId)?" selected":"")
   +">"+(d.primary?"主屏":"屏幕"+(i+1))+" "+d.bounds.width+"×"+d.bounds.height+"</option>"}).join("");
 var h='<div class="sec-title"><b>远程维护</b></div>';
 h+=cloudLoginHtml();
 h+='<div class="card"><h3>发送诊断包</h3>'
  +'<textarea id="rmNote" rows="2" maxlength="500" placeholder="问题描述（可空）" style="width:100%;box-sizing:border-box"></textarea>'
  +(dis?'<div class="row" style="margin-top:10px"><select id="rmDisplaySel">'+dis+"</select></div>":"")
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:10px">'
  +'<button class="btn pri big" data-ract="diag-preview"'+(logged?"":" disabled")+'>生成并预览</button>'
  +(RM.diagNo?'<span>诊断编号 <b style="font-size:22px">'+esc(RM.diagNo)+'</b></span>'
    +'<button class="btn" data-ract="diag-copy">复制编号</button>':"")
  +'</div><div id="rmDiagList" style="margin-top:10px">'+rmDiagListHtml()+"</div></div>";
 h+='<div class="card"><h3>共享桌面（观看）</h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center">'
  +'<select id="rmInterval"'+(sharing?" disabled":"")+">"
  +[[2000,"2 秒一帧"],[2500,"2.5 秒一帧"],[3000,"3 秒一帧"],[5000,"5 秒一帧"]].map(function(x){
    return '<option value="'+x[0]+'"'+(RM.intervalMs===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")
  +'</select><label><input type="checkbox" id="rmBatchAllow"'+(RM.batchAllow?" checked":"")+(sharing?" disabled":"")+'> 接收修复指令</label></div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:10px">'
  +(sharing
    ?'<span><b>正在共享</b> 编号 '+esc(RM.session.diag_no)
     +' · 已传约 '+(RM.bytes/1048576).toFixed(1)+' MB</span>'
     +'<button class="btn danger big" data-ract="share-stop">停止共享</button>'
    :'<button class="btn pri big" data-ract="share-start"'+(logged&&!locked?"":" disabled")+">开始共享</button>"
     +(locked?'<span class="muted">紧急停止锁定中，稍后再开</span>':"")
     +(!rmCanShare()&&logged?'<span class="muted">共享需老板账号授权</span>':""))
  +"</div></div>";
 h+='<div class="card"><h3>允许操作（鼠标键盘）</h3><div class="row" style="flex-wrap:wrap;gap:10px">'
  +(RM.control
    ?'<span><b>客服可操作</b></span><button class="btn danger big" data-ract="control-off">停止操作</button>'
    :'<button class="btn pri big" data-ract="control-on"'+(sharing&&rmIsPC()?"":" disabled")+">允许客服操作</button>"
     +(!rmIsPC()?'<span class="muted">此设备只能观看，不能被操作</span>':""))
  +'</div></div>';
 h+='<div class="card"><h3>客服操作记录</h3><div id="rmLog">'+rmLogHtml()+"</div></div>";
 return h}
function rmDiagListHtml(){if(!RM.diagList)return "";
 if(!RM.diagList.length)return '<p class="muted">还没有发过诊断包</p>';
 return RM.diagList.map(function(d){
  return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)">'
   +"<span><b>"+esc(d.diag_no)+"</b> "+esc(new Date(d.created_at*1000).toLocaleString("zh-CN",{hour12:false}))+"</span>"
   +'<button class="btn" data-ract="diag-del" data-id="'+esc(d.id)+'">删除</button></div>'}).join("")}
function rmRemainText(){var s=Math.max(0,Math.round((RM.expiresAt-Date.now())/1000));
 return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2)}
function rmDiagPreview(){
 if(!cloudToken()){toast("先云端登录");return}
 var note=(document.getElementById("rmNote")||{}).value||"";
 var sel=document.getElementById("rmDisplaySel");if(sel)RM.diagDisplayId=sel.value;
 toast("正在截取整个桌面…");
 rmCaptureDesktop().then(function(f){RM.diagShot=f;rmDiagShowPreview(note,f)})
 .catch(function(e){
  if(String(e&&e.message)==="unsupported"){RM.diagShot=null;rmDiagShowPreview(note,null)}
  else toast("截图失败："+(e&&e.message||e))})}
function rmDiagShowPreview(note,f){
 var p=rmPayload(note);
 var rows=[["版本",p.app_version+(p.shell_version?" / 壳 "+p.shell_version:"")],
  ["平台",p.platform],["当前页面",p.view],
  ["桌台/菜品/账单/会员计数",p.modules.tables+"/"+p.modules.dishes+"/"+p.modules.bills+"/"+p.modules.members],
  ["打印机",p.modules.printers+" 台，在线 "+p.modules.printers_on],
  ["错误记录",p.errors.length+" 条（已脱敏）"],
  ["截图",f?("整桌面 "+f.w+"×"+f.h):"此设备不支持整屏截图，不附图"]];
 showModal("<h2>确认发送诊断包</h2>"
  +(f?'<img src="'+f.img+'" style="width:100%;border-radius:12px;border:1px solid var(--line)">'
      +'<p><b>截图包含整个桌面</b>，请先关掉不想给客服看的窗口。</p>'
     :'<p>此设备只能发送诊断包（不附桌面截图）。</p>')
  +rows.map(function(r){return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span class="muted">'+esc(r[0])+"</span><b>"+esc(String(r[1]))+"</b></div>"}).join("")
  +'<p class="muted">不含会员资料、密码、密钥。</p>'
  +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
  +'<button class="btn" data-ract="diag-retake">重新截图</button>'
  +'<button class="btn pri big" data-ract="diag-send">允许发送</button></div>',true);
 window._rmDiagNote=note}
function rmDiagSend(){
 var note=window._rmDiagNote||"";
 cloudReq("/api/diag/packages",{remote:true,method:"POST",
  body:{payload:rmPayload(note),screenshot:RM.diagShot?RM.diagShot.img:null,
   screenshot_note:RM.diagShot?"":"unsupported",device_id:cloudDeviceId()}})
 .then(function(d){RM.diagNo=d.diag_no;RM.diagShot=null;closeModal();
  rmLog("诊断包已发送 "+d.diag_no);toast("已发送，编号 "+d.diag_no);rmDiagLoad();render()})
 .catch(function(e){toast("发送失败："+e.message)})}
function rmDiagLoad(){if(!cloudToken())return;
 cloudReq("/api/diag/packages",{remote:true}).then(function(d){
  RM.diagList=d.packages||[];var el=document.getElementById("rmDiagList");
  if(el)el.innerHTML=rmDiagListHtml()}).catch(function(){})}
function rmShareConfirm(){
 if(!cloudToken()){toast("先云端登录");return}
 if(!rmCanShare()){toast("共享需老板账号授权，请找老板");return}
 if(Date.now()<RM.lockUntil){toast("紧急停止锁定中，稍后再开");return}
 RM.minutes=parseInt((document.getElementById("rmMinutes")||{}).value,10)||10;
 RM.intervalMs=parseInt((document.getElementById("rmInterval")||{}).value,10)||2500;
 RM.batchAllow=!!(document.getElementById("rmBatchAllow")||{}).checked;
 var sel=document.getElementById("rmDisplaySel");if(sel)RM.diagDisplayId=sel.value;
 showModal("<h2>开始共享桌面</h2><p>客服能看到<b>整个桌面</b>。共享中顶部常驻停止按钮。</p>"
  +'<p class="muted">观看和操作分开授权：开始共享只给看，操作要再单独点「允许客服操作」。</p>'
  +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
  +'<button class="btn pri big" data-ract="share-go">确认共享</button></div>')}
function rmShareStart(){
 closeModal();
 /* 先截一帧确认能采集，再建会话，避免建了会话没画面 */
 rmCaptureDesktop().then(function(f){
  return cloudReq("/api/remote/sessions",{remote:true,method:"POST",
   body:{mode:"frames",minutes:RM.minutes,control:false,batch_allowed:RM.batchAllow,
    display_id:RM.diagDisplayId,device_id:cloudDeviceId(),
    store_name:(S.store&&S.store.name)||"",platform:rmPayload("").platform,
    app_version:APP_VERSION}}).then(function(d){
   RM.session={id:d.session_id,diag_no:d.diag_no,nonce:d.control_nonce||""};
   RM.expiresAt=d.expires_at*1000;RM.startedAt=Date.now();RM.seq=0;RM.lastCtlSeq=0;
   RM.bytes=0;RM.fail=0;RM.control=false;
   rmLog("开始共享 "+d.diag_no+"（"+RM.minutes+" 分钟）");
   rmTopBar();rmSendFrame(f);
   if(RM.batchAllow)RM.ctlTimer=setInterval(rmCtlPoll,800);
   RM.frameTimer=setInterval(rmFrameTick,RM.intervalMs);
   RM.hbTimer=setInterval(rmHeartbeat,10000);
   RM.tickTimer=setInterval(rmTick,1000);
   render()})})
 .catch(function(e){var m=String(e&&e.message||e);
   var why=m==="unsupported"?"此设备只能发送诊断包，不能共享桌面"
    :/401|unauthorized|token/i.test(m)?"云端登录已过期，请重新云端登录后再共享"
    :/403|forbidden|role/i.test(m)?"当前账号无共享权限，需老板/门店账号"
    :/没拿到屏幕|capture|display/i.test(m)?"桌面捕获失败："+m+"（检查屏幕权限后重试）"
    :/fetch|network|timeout|HTTP 5/i.test(m)?"连不上远程服务器（国外网络慢）："+m+"，稍后再试"
    :"共享失败："+m;
   rmLog(why);toast(why)})}
function rmFrameTick(){if(!RM.session||RM.frameBusy)return;
 RM.frameBusy=true;
 rmCaptureDesktop().then(rmSendFrame)
 .catch(function(){RM.fail++;if(RM.fail>=3)rmStop("capture_fail")})
 .then(function(){RM.frameBusy=false})}
function rmSendFrame(f){if(!RM.session)return Promise.resolve();
 RM.seq++;RM.bytes+=Math.round(f.img.length*0.75);
 return cloudReq("/api/remote/sessions/"+RM.session.id+"/frame",{remote:true,method:"POST",
  body:{seq:RM.seq,img:f.img,w:f.w,h:f.h,ts:Date.now()}})
 .then(function(){RM.fail=0})
 .catch(function(e){RM.fail++;
  if(/expired|not_active|session/.test(String(e.message)))rmStopLocal("timeout");
  else if(RM.fail>=3)rmStop("disconnect")})}
function rmHeartbeat(){if(!RM.session)return;
 cloudReq("/api/remote/sessions/"+RM.session.id+"/heartbeat",{remote:true,method:"POST",body:{}})
 .then(function(d){if(d&&d.expires_at)RM.expiresAt=d.expires_at*1000;
  if(d&&d.stopped)rmStopLocal("admin")})
 .catch(function(){RM.fail++;if(RM.fail>=3)rmStop("disconnect")})}
function rmTick(){var el=document.getElementById("rmRemain");if(el)el.textContent=rmRemainText();
 var tb=document.getElementById("rmTopRemain");if(tb)tb.textContent=rmRemainText();
}
function rmTopBar(){
 var old=document.getElementById("rmTopBar");if(old)old.remove();
 if(!RM.session)return;
 var d=document.createElement("div");d.id="rmTopBar";
 d.style.cssText="position:fixed;top:0;left:0;right:0;z-index:2147483000;background:#141519;color:#f5ead2;"
  +"display:flex;gap:10px;align-items:center;justify-content:center;padding:8px 12px;"
  +"font-weight:700;box-shadow:0 2px 14px rgba(0,0,0,.4);flex-wrap:wrap";
 d.innerHTML="<span>正在共享桌面"
  +(RM.control?" · 客服可操作":" · 仅观看")+"</span>"
  +(RM.control?"<button data-ract='control-off' style='background:#d9b96f;border:0;border-radius:8px;padding:8px 16px;font-weight:800;cursor:pointer'>停止操作</button>":"")
  +"<button data-ract='share-stop' style='background:#d9b96f;border:0;border-radius:8px;padding:8px 16px;font-weight:800;cursor:pointer'>停止</button>"
  +"<button data-ract='emergency' style='background:#c0392b;color:#fff;border:0;border-radius:8px;padding:8px 18px;font-weight:900;cursor:pointer'>紧急停止</button>";
 document.body.appendChild(d)}
function rmStopLocal(reason){
 [RM.frameTimer,RM.hbTimer,RM.ctlTimer,RM.tickTimer].forEach(function(t){if(t)clearInterval(t)});
 RM.frameTimer=RM.hbTimer=RM.ctlTimer=RM.tickTimer=null;
 if(window.dscjRemote&&dscjRemote.controlStop)dscjRemote.controlStop().catch(function(){});
 var was=RM.session;RM.session=null;RM.control=false;
 var tb=document.getElementById("rmTopBar");if(tb)tb.remove();
 if(was)rmLog("共享已停止（"+reason+"）");
 if(view==="remote")render();
 return was}
function rmStop(reason){
 var was=RM.session;if(!was){rmStopLocal(reason);return}
 cloudReq("/api/remote/sessions/"+was.id+"/stop",{remote:true,method:"POST",
  body:{reason:reason||"merchant"}}).catch(function(){});
 rmStopLocal(reason||"merchant");toast("共享已停止")}
function rmEmergency(){
 RM.lockUntil=Date.now()+60000;
 rmStop("emergency");toast("已紧急停止，60 秒内不能重开")}
function rmControlSet(on){
 if(on&&!RM.session){toast("先开始共享");return}
 if(on&&!rmIsPC()){toast("此设备不能被操作");return}
 if(on&&!rmCanShare()){toast("操作授权需老板账号");return}
 var go=function(){
  cloudReq("/api/remote/sessions/"+RM.session.id+"/control-allow",{remote:true,method:"POST",
   body:{allow:!!on}}).then(function(){
   RM.control=!!on;rmLog(on?"已允许客服操作":"已停止客服操作（保留观看）");
   if(on){RM.fail=0;if(RM.ctlTimer)clearInterval(RM.ctlTimer);
    RM.ctlTimer=setInterval(rmCtlPoll,350);rmCtlPoll()}
   else if(RM.ctlTimer&&!RM.batchAllow){clearInterval(RM.ctlTimer);RM.ctlTimer=null}
   rmTopBar();render()}).catch(function(e){toast("操作授权失败："+e.message)})};
 if(on){
  showModal("<h2>允许客服操作</h2><p>客服能移动鼠标、点击和输入文字。"
   +"请勿在共享时打开支付、密码页面。随时可点顶部「停止操作」或「紧急停止」（Ctrl+Alt+End）。</p>"
   +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
   +'<button class="btn pri big" data-ract="control-go">确认允许</button></div>');
  window._rmControlGo=function(){closeModal();
   dscjRemote.controlStart().then(go).catch(function(e){toast("控制启动失败："+(e&&e.message||e))})};
 }else{
  if(window.dscjRemote&&dscjRemote.controlStop)dscjRemote.controlStop().catch(function(){});
  go()}}
var RM_VK={Enter:13,Escape:27,Esc:27,Tab:9,Backspace:8,Delete:46,Insert:45,Home:36,End:35,
 PageUp:33,PageDown:34,ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,
 " ":32,Space:32,Control:17,Alt:18,Shift:16,Meta:91,Win:91,CapsLock:20};
for(var _rmi=1;_rmi<=12;_rmi++)RM_VK["F"+_rmi]=111+_rmi;
function rmVk(key){if(RM_VK[key])return RM_VK[key];
 if(/^[a-zA-Z0-9]$/.test(key))return key.toUpperCase().charCodeAt(0);
 var p={";":186,"=":187,",":188,"-":189,".":190,"/":191,"`":192,"[":219,"\\":220,"]":221,"'":222};
 return p[key]||0}
function rmNormToPx(x,y,display){var d=display||RM.display||{bounds:{x:0,y:0,width:screen.width,height:screen.height},scaleFactor:1};
 var b=d.bounds,sf=d.scaleFactor||1;
 return{px:Math.round((b.x+Math.min(1,Math.max(0,x))*b.width)*sf),
        py:Math.round((b.y+Math.min(1,Math.max(0,y))*b.height)*sf)}}
function rmCtlPoll(){if(!RM.session||(!RM.control&&!RM.batchAllow))return;
 cloudReq("/api/remote/sessions/"+RM.session.id+"/control?since="+RM.lastCtlSeq,{remote:true})
 .then(function(d){RM.fail=0;
  (d.commands||[]).forEach(function(c){
   if(c.seq<=RM.lastCtlSeq)return;RM.lastCtlSeq=c.seq;rmExecCmd(c)})})
 .catch(function(){RM.fail++;
  if(RM.fail>=3&&RM.control){rmLog("连接中断，已自动停止操作");
   RM.control=false;if(RM.ctlTimer)clearInterval(RM.ctlTimer);RM.ctlTimer=null;
   if(window.dscjRemote)dscjRemote.controlStop().catch(function(){});
   rmTopBar();if(view==="remote")render();toast("连接中断，已自动停止操作")}})}
function rmExecCmd(c){
 if(c.type==="batch"){rmExecBatch(c);return}
 if(!RM.control||!window.dscjRemote)return;
 var pt=rmNormToPx(c.x||0,c.y||0);
 var cmd={type:c.type,px:pt.px,py:pt.py,dy:c.dy||0};
 if(c.type==="key"){cmd.vk=rmVk(c.key||"");
  cmd.mods=(c.mods||[]).map(rmVk).filter(Boolean);
  if(!cmd.vk)return}
 if(c.type==="text"){cmd.text=String(c.text||"").slice(0,500);if(!cmd.text)return}
 if(["move","click","dblclick","rclick","mclick","wheel","key","text"].indexOf(c.type)<0)return;
 dscjRemote.controlSend(cmd).catch(function(){});
 if(c.type!=="move")rmLog("客服操作："+c.type+(c.type==="text"?"（"+cmd.text.length+" 字）":
   c.type==="key"?" "+(c.mods||[]).concat([c.key]).join("+"):""))}
function rmExecBatch(c){ /* 白名单修复指令，逐家回执 */
 var action=c.action,params=c.params||{},ok=true,msg="已执行";
 try{
  if(action==="clear-cache"){
   if(window.caches)caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k)})});
  }else if(action==="check-upgrade"||action==="push-upgrade"){
   if(typeof checkUpgrade==="function")checkUpgrade(function(){});else{ok=false;msg="升级检查不可用"}
  }else if(action==="restart-app"){msg="即将重启软件";
   (async function(){try{await flushSaveDone()}catch(e){}
    setTimeout(function(){location.reload()},300)})();
  }else if(action==="set-appearance"){
   var allow={primary:1,accent:1,radius:1,fontsize:1};
   Object.keys(params).forEach(function(k){if(allow[k])S.theme[k]=params[k]});
   save();applyTheme();render();
  }else{ok=false;msg="不支持的指令"}
 }catch(e){ok=false;msg=String(e&&e.message||e).slice(0,120)}
 rmLog("客服下发修复："+action+" "+(ok?"成功":"失败"));
 toast("客服下发了修复："+action);
 if(RM.session)cloudReq("/api/remote/sessions/"+RM.session.id+"/batch-ack",
  {remote:true,method:"POST",body:{seq:c.seq,batch_id:c.batch_id||"",ok:ok,msg:msg}}).catch(function(){})}
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-ract]");if(!el)return;
 var act=el.getAttribute("data-ract");
 if(act==="diag-preview")rmDiagPreview();
 else if(act==="diag-send")rmDiagSend();
 else if(act==="diag-retake"){closeModal();rmDiagPreview()}
 else if(act==="diag-cancel")closeModal();
 else if(act==="diag-copy"){try{navigator.clipboard.writeText(RM.diagNo)}catch(e2){}toast("编号 "+RM.diagNo)}
 else if(act==="diag-del"){var id=el.getAttribute("data-id");
  cloudReq("/api/diag/packages/"+id+"/delete",{remote:true,method:"POST",body:{}})
  .then(function(){toast("已删除");rmDiagLoad()}).catch(function(e2){toast("删除失败："+e2.message)})}
 else if(act==="share-start")rmShareConfirm();
 else if(act==="share-go")rmShareStart();
 else if(act==="share-stop")rmStop("merchant");
 else if(act==="emergency")rmEmergency();
 else if(act==="control-on")rmControlSet(true);
 else if(act==="control-go"){if(window._rmControlGo)window._rmControlGo()}
 else if(act==="control-off")rmControlSet(false);
});
document.addEventListener("keydown",function(e){
 if(e.ctrlKey&&e.altKey&&(e.key==="End"||e.code==="End")){e.preventDefault();rmEmergency()}});
if(window.dscjRemote&&dscjRemote.onEmergency)dscjRemote.onEmergency(function(){rmEmergency()});
window.addEventListener("beforeunload",function(){
 if(RM.session&&navigator.sendBeacon){/* 关软件即停：尽力通知，服务端心跳超时兜底 */}});

