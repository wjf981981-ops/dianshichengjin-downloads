/* split-deep2: modules/finance/09-bills-license-brand.js 第2-793行 (part 1/3), 须按 loader 顺序加载, 函数体逐字未改 */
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
function __fsc4201(L){
L.sl=(billShiftOf(L.b));
L.shiftOk=(!billF.shift||billF.shift==="全部班次"
   ||billF.shift===(billBizDate(L.b)+"|"+L.sl)
   ||(billF.shift==="本班"&&billBizDate(L.b)===today()&&L.sl===currentShiftLabel())
   ||(billF.shift==="上一班"&&billBizDate(L.b)===today()
     &&L.sl==="第"+(shiftNoToday()-1)+"班"+(function(){
       var hs=handoversAll().filter(function(h){
        return h.date===today()&&isFormalHandover(h)})
        .slice().sort(function(x,y){return bizMinOf(x.time)-bizMinOf(y.time)});
       var prev=hs[hs.length-2];return prev?"（"+prev.time+"起）":"（开班起）"})()));
}
function __fsc4202(L){
return {__r:1,v:((!billF.from||billBizDate(L.b)>=billF.from)&&(!billF.to||billBizDate(L.b)<=billF.to)&&(!billF.table||L.b.label.indexOf(billF.table)>=0||String(L.b.id).indexOf(billF.table)>=0)
   &&(billF.pay==="全部"||L.b.method===billF.pay)&&L.shiftOk)}
}
function __fsd4200(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc4201,__fsc4202];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4199(L){return (function (b){return __fsd4200(L,this,arguments,b)})}
function __fsc4203(L){
if(billF.to&&billF.to<today()){billF.from=today();billF.to=today();billF.shift="全部班次"}
L.shiftOpts=(shiftOptions());
L.list=((S.bills).filter(__fsp4199(L)));
L.list=L.list.slice().sort(function(a,b){return String(b.date||"")+String(b.time||"")>String(a.date||"")+String(a.time||"")?1:-1});
L.sum=(L.list.filter(function(b){return !b.voided}).reduce(function(s,b){return s+b.paid},0));
L.creditSum=(L.list.filter(function(b){return !b.voided}).reduce(function(s,b){return s+creditOwedOf(b)},0));
L.h=('<div class="row" style="margin-bottom:14px"><button class="btn" data-act="go" data-v="biz">← 返回营业</button></div>'
  +'<div class="card"><div class="row"><label>开始日期 <input type="date" id="bf-from" value="'+esc(billF.from||"")+'"></label>'
   +'<label>结束日期 <input type="date" id="bf-to" value="'+esc(billF.to||"")+'"></label>'
   +'<button class="btn" data-act="bill-range" data-v="30">近30天</button><button class="btn" data-act="bill-range" data-v="90">近90天</button><button class="btn" data-act="bill-range" data-v="365">近一年</button>'
  +'<label>桌台/单号 <input id="bf-table" value="'+esc(billF.table)+'" placeholder=""></label>'
  +'<label>支付 <select id="bf-pay">'+["全部","微信","支付宝","现金","刷卡","签单","挂账","免单","组合支付","会员余额","团购验券","微信扫码"].map(function(p){
     return '<option '+(billF.pay===p?"selected":"")+">"+p+"</option>"}).join("")+"</select></label>"
  +'<label>班次 <select id="bf-shift">'+L.shiftOpts.map(function(p){
     return '<option value="'+esc(p.v)+'" '+(billF.shift===p.v?"selected":"")+">"+esc(p.t)+"</option>"}).join("")+"</select></label>"
  +'<button class="btn pri" data-act="bill-filter">查询</button><button class="btn" data-act="bill-all">全部账单</button>'
    +'<span class="grow"></span><b>共 '+L.list.length+' 单 · 实收 <span class="money">'+money(L.sum)+"</span>"
  +(L.creditSum>0?' · 挂账应收 <span class="money">'+money(L.creditSum)+"</span>（不计实收）":"")+"</b></div></div>");
if(!L.list.length)return {__r:1,v:(L.h+'<div class="card">这个条件没有账单。</div>')}
L.h+='<div class="card"><table><tr><th>单号</th><th>时间</th><th>班次</th><th>收银员</th><th>桌台</th><th>菜品</th><th>实收</th><th>支付</th><th>状态</th><th>操作</th></tr>'
  +L.list.slice(0,billLimit).map(function(b){return "<tr><td>"+b.id+"</td><td>"+b.date+" "+b.time+"</td><td>"+esc(billShiftOf(b))+"</td><td>"+esc(b.cashier||"—")+"</td><td>"+esc(b.label)+"</td><td>"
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
  +(L.list.length>billLimit?'<div class="more-row"><button class="btn" data-act="bill-more">显示更多账单（'+billLimit+" / "+L.list.length+'）</button></div>':"")
  +"</div>";
return {__r:1,v:(L.h)}
}
function vBills(){var L={__this:this,__args:arguments};var __hs=[__fsc4203];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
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
function __fsc4198(L){
L.back=(isRetailMode()?'<button class="btn" data-act="go" data-v="fast">← 返回零售</button>'
  :'<button class="btn" data-act="go" data-v="biz">← 返回桌台</button>');
L.h=('<div class="row" style="margin-bottom:12px">'+L.back+'<b style="font-size:16px">挂单 / 取单</b></div>');
if(!S.holds.length)return {__r:1,v:(L.h+'<div class="card">暂无挂单</div>')}
return {__r:1,v:(L.h+'<div class="cols">'+S.holds.map(function(hd){
  return '<div class="card"><b>'+esc(hd.label)+'</b> <span class="muted">'+hd.time+" 挂单 · "+hd.items.length+' '+(MODE_UNIT[bizModeName()]||"道")+'</span>'
   +'<div class="muted" style="margin:8px 0">'+hd.items.map(function(i){return esc(i.name)+"x"+i.qty}).join("、")+"</div>"
   +'<div class="money" style="font-size:19px">'+money(orderTotal(hd.items))+"</div>"
   +'<div class="row" style="margin-top:10px"><button class="btn pri grow" data-act="hold-resume" data-id="'+hd.id+'">取单继续</button>'
   +'<button class="btn grow" data-act="hold-checkout" data-id="'+hd.id+'">直接结账</button>'
   +'<button class="btn grow" data-act="hold-del" data-id="'+hd.id+'">删挂单</button></div></div>'}).join("")+"</div>")}
}
function vHolds(){var L={__this:this,__args:arguments};var __hs=[__fsc4198];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}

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
