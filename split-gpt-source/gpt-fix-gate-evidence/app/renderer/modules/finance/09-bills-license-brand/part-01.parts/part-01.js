/* split-deep2: modules/finance/09-bills-license-brand.js 第2-793行 (part 1/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 09-bills-license-brand.js：账单/挂单/AI管家/授权/品牌/远程（原 index.html 22400-24485 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 账单 ---------- */

/* 一单一发票：每单最多一张有效正票；红冲生成负数红票，净额归零后才可重开 */
function __fsp103550(__fsL103549){return (S.bills||[])}
function __fsc103553(__fsL103549){
__fsL103549.amt=(Math.round(((__fsL103549.b.voided?(__fsL103549.b.voidedAmt||__fsL103549.b.paid||0):(__fsL103549.b.paid||0)))*100)/100);
}
function __fsc103554(__fsL103549){
if(__fsL103549.amt>0){__fsL103549.rec=({id:uid("inv"),localNo:"INV"+String(__fsL103549.b.id).replace(/[^0-9A-Za-z]/g,""),
    billId:__fsL103549.b.id,type:"正字发票",status:"待开票（通道未接通）",amount:__fsL103549.amt,
    taxRate:__fsL103549.__up.fx.taxRate==null?6:__fsL103549.__up.fx.taxRate,
    taxAmt:Math.round(__fsL103549.amt*(__fsL103549.__up.fx.taxRate==null?6:__fsL103549.__up.fx.taxRate)/(100+(__fsL103549.__up.fx.taxRate==null?6:__fsL103549.__up.fx.taxRate))*100)/100,
    title:__fsL103549.b.invoice.title||"个人",taxNo:__fsL103549.b.invoice.taxNo||"",email:__fsL103549.b.invoice.email||"",
    invoiceNo:"",date:__fsL103549.b.date||today(),time:__fsL103549.b.time||"",cashier:__fsL103549.b.cashier||"",legacy:true});
    S.invoiceRecords.unshift(__fsL103549.rec);
    if(__fsL103549.b.voided)S.invoiceRecords.unshift({id:uid("inv"),localNo:__fsL103549.rec.localNo+"-R",
     billId:__fsL103549.b.id,origId:__fsL103549.rec.id,type:"红字发票",status:"待红冲（通道未接通）",
     amount:-__fsL103549.amt,taxRate:__fsL103549.rec.taxRate,taxAmt:-__fsL103549.rec.taxAmt,title:__fsL103549.rec.title,
     taxNo:__fsL103549.rec.taxNo,email:__fsL103549.rec.email,invoiceNo:"",date:__fsL103549.b.date||today(),
     time:__fsL103549.b.time||"",cashier:__fsL103549.b.cashier||"",reason:"退单红冲",legacy:true});
    __fsL103549.rec.status=__fsL103549.b.voided?"已红冲":"待开票（通道未接通）"}
}
function __fsc103556(__fsL103549){
if(__fsL103549.b.invoice&&__fsL103549.b.invoice.on&&!S.invoiceRecords.some(function(r){return r.billId===__fsL103549.b.id})){var __fso103555=__fsc103553(__fsL103549);if(!__fso103555)__fso103555=__fsc103554(__fsL103549);if(__fso103555&&(__fso103555.__r||__fso103555.__b||__fso103555.__c))return __fso103555;}
}
function __fsd103552(Lup,__this,__args,b){var __fsL103549={__up:Lup,__this:__this,__args:__args};__fsL103549.b=b;var __hs=[__fsc103556];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103549);if(__o&&__o.__r)return __o.v}}
function __fsp103551(__fsL103549){return (function (b){return __fsd103552(__fsL103549,this,arguments,b)})}
function __fsc103557(__fsL103549){
if(!S.financeExtra)S.financeExtra={};
__fsL103549.fx=(S.financeExtra);
if(!__fsL103549.fx.invoiceChannel)__fsL103549.fx.invoiceChannel={provider:"",apiUrl:"",appKey:"",appSecret:"",type:"数电普通发票",auto:false};
if(!Array.isArray(S.invoiceRecords))S.invoiceRecords=[];
void(__fsp103550(__fsL103549).forEach(__fsp103551(__fsL103549)));
return {__r:1,v:(__fsL103549.fx)};
}
function ensureInvoiceCfg(){var __fsL103549={__this:this,__args:arguments};var __hs=[__fsc103557];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103549);if(__o&&__o.__r)return __o.v}}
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
function __fsc103559(__fsL103558){
__fsL103558.opts=__fsL103558.opts||{};
ensureInvoiceCfg();
if(!__fsL103558.b)return {__r:1,v:({ok:false,msg:"账单不存在"})};
if(__fsL103558.b.voided||__fsL103558.b.refunded)return {__r:1,v:({ok:false,msg:"已退单账单不能开票"})};
if(!(__fsL103558.b.paid>0))return {__r:1,v:({ok:false,msg:"零元单不能开票"})};
__fsL103558.net=(invoiceNetForBill(__fsL103558.b.id));
if(__fsL103558.net>0.005)return {__r:1,v:({ok:false,msg:"这单已开票 "+money(__fsL103558.net)+"，一单一发票不能重复开",
  rec:invoiceActiveForBill(__fsL103558.b.id)})};
__fsL103558.title=((__fsL103558.opts.title||(__fsL103558.b.invoice&&__fsL103558.b.invoice.title)||"个人").trim()||"个人");
}
function __fsc103560(__fsL103558){
__fsL103558.taxNo=((__fsL103558.opts.taxNo||(__fsL103558.b.invoice&&__fsL103558.b.invoice.taxNo)||"").trim().toUpperCase());
__fsL103558.email=((__fsL103558.opts.email||(__fsL103558.b.invoice&&__fsL103558.b.invoice.email)||"").trim());
if(__fsL103558.title!=="个人"&&!/^[0-9A-Z]{15,20}$/.test(__fsL103558.taxNo))
  return {__r:1,v:({ok:false,msg:"单位开票要填15-20位税号"})};
__fsL103558.fx=(S.financeExtra);__fsL103558.rate=(__fsL103558.fx.taxRate==null?6:__fsL103558.fx.taxRate);
__fsL103558.amt=(Math.round(__fsL103558.b.paid*100)/100);
__fsL103558.rec=({id:uid("inv"),localNo:"INV"+String(__fsL103558.b.id).replace(/[^0-9A-Za-z]/g,"")
   +(S.invoiceRecords.some(function(r){return r.billId===__fsL103558.b.id})?"-"+Date.now().toString(36).toUpperCase():""),
  billId:__fsL103558.b.id,type:"正字发票",
  status:invoiceChannelReady()?"待通道开具":"待开票（通道未接通）",
  amount:__fsL103558.amt,taxRate:__fsL103558.rate,taxAmt:Math.round(__fsL103558.amt*__fsL103558.rate/(100+__fsL103558.rate)*100)/100,
  title:__fsL103558.title,taxNo:__fsL103558.taxNo,email:__fsL103558.email,invoiceNo:"",
  channel:(__fsL103558.fx.invoiceChannel.provider||""),invType:__fsL103558.fx.invoiceChannel.type||"数电普通发票",
  date:today(),time:nowT(),cashier:loginPersonName()||__fsL103558.b.cashier||""});
S.invoiceRecords.unshift(__fsL103558.rec);
__fsL103558.b.invoice={on:true,title:__fsL103558.title,taxNo:__fsL103558.taxNo,email:__fsL103558.email,
  recordId:__fsL103558.rec.id,status:__fsL103558.rec.status};
log("开票",__fsL103558.b.id+" "+money(__fsL103558.amt)+" "+__fsL103558.title+" "+__fsL103558.rec.status);
return {__r:1,v:({ok:true,rec:__fsL103558.rec,msg:"已按单登记开票 "+money(__fsL103558.amt)+"（"+__fsL103558.rec.status+"）"})};
}
function invoiceIssue(b,opts){var __fsL103558={__this:this,__args:arguments};__fsL103558.b=b;__fsL103558.opts=opts;var __hs=[__fsc103559,__fsc103560];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103558);if(__o&&__o.__r)return __o.v}}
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
function __fsc103563(__fsL103561){
__fsL103561.__up.sel.slice().sort(function(a,c){return c.idx-a.idx}).forEach(function(x){
    var it=__fsL103561.__up.b.items[x.idx];if(!it)return;
    it.returnedQty=Math.round(((it.returnedQty||0)+x.qty)*1000)/1000;
    if(x.qty>=it.qty)it.status="returned";
    else{it.qty-=x.qty;
     /* 退行追加末尾不插入中间: 插入会移位 stockMoves.itemIdx 致后续回库找不到/错菜 */
     __fsL103561.__up.b.items.push(Object.assign({},it,{qty:x.qty,status:"returned",
      returnedQty:x.qty}))}});
__fsL103561.__up.b.paid=Math.max(0,Math.round((__fsL103561.__up.b.paid-__fsL103561.__up.refund)*100)/100);
if(__fsL103561.__up.b.subtotal!=null)__fsL103561.__up.b.subtotal=Math.max(0,
    Math.round((__fsL103561.__up.b.subtotal-__fsL103561.__up.calc.selAmt)*100)/100);
__fsL103561.left=((__fsL103561.__up.b.items||[]).some(function(i){
    return i.status!=="returned"&&!isGiftItem(i)}));
if(!__fsL103561.left){__fsL103561.__up.b.voided=true;__fsL103561.__up.b.voidedAmt=Math.round(
     ((__fsL103561.__up.b.voidedAmt||0)+__fsL103561.__up.refund)*100)/100;__fsL103561.__up.b.paid=0;__fsL103561.__up.b.subtotal=0;
    couponReturnOnRefund(__fsL103561.__up.b)}
}
function __fsc103565(__fsL103561){
(__fsL103561.__up.b.items||[]).forEach(function(it){
    if(it.status!=="returned"&&!isGiftItem(it))
     it.returnedQty=Math.round(((it.returnedQty||0)+(it.qty||0))*1000)/1000});
__fsL103561.__up.b.voided=true;
__fsL103561.__up.b.voidedAmt=Math.round(((__fsL103561.__up.b.voidedAmt||0)+__fsL103561.__up.refund)*100)/100;
__fsL103561.__up.b.paid=0;
__fsL103561.__up.b.subtotal=0;
couponReturnOnRefund(__fsL103561.__up.b)
}
function __fsc103567(__fsL103561){
if(!Array.isArray(__fsL103561.__up.b.refundPays))__fsL103561.__up.b.refundPays=[];
if(Array.isArray(__fsL103561.__up.b.comboPays)&&__fsL103561.__up.b.comboPays.length
     &&(__fsL103561.__up.calc.refundChannel||0)>0){
    __fsL103561._comboSum=(__fsL103561.__up.b.comboPays.reduce(function(a,cp){
     return a+(cp.amount||0)},0));__fsL103561._comboDone=(0);
    __fsL103561.__up.b.comboPays.forEach(function(cp,ci){
     var _a=ci===__fsL103561.__up.b.comboPays.length-1
      ?Math.round((__fsL103561.__up.calc.refundChannel-__fsL103561._comboDone)*100)/100
      :(__fsL103561._comboSum>0?Math.round(__fsL103561.__up.calc.refundChannel
        *(cp.amount||0)/__fsL103561._comboSum*100)/100:0);
     __fsL103561._comboDone=Math.round((__fsL103561._comboDone+_a)*100)/100;
     if(_a>0)__fsL103561.__up.b.refundPays.push({method:cp.method,amount:_a})})}
   else if((__fsL103561.__up.calc.refundChannel||0)>0)
    __fsL103561.__up.b.refundPays.push({method:__fsL103561.__up.b.method||"现金",amount:__fsL103561.__up.calc.refundChannel});
}
function __fsc103568(__fsL103561){
if((__fsL103561.__up.calc.refundBal||0)>0)
    __fsL103561.__up.b.refundPays.push({method:"会员余额",amount:__fsL103561.__up.calc.refundBal});
if((__fsL103561.__up.calc.refundDeposit||0)>0){
    __fsL103561.__up.b.refundPays.push({method:"押金",amount:__fsL103561.__up.calc.refundDeposit});
    __fsL103561.__up.b._rbDep=Math.round(((__fsL103561.__up.b._rbDep||0)+__fsL103561.__up.calc.refundDeposit)*100)/100;
    depositLedgerAdd("退押金",__fsL103561.__up.calc.refundDeposit,
     __fsL103561.__up.b.depositMethod||"现金",__fsL103561.__up.b.depositTradeNo||"","已退",
     {billId:__fsL103561.__up.b.id,tableId:__fsL103561.__up.b.tableId||"",name:__fsL103561.__up.b.memberName||"",
      table:__fsL103561.__up.b.label||""},"退单退押金抵扣部分")}
}
function __fsc103569(__fsL103561){
if((__fsL103561.__up.calc.refundPrepaid||0)>0){
    __fsL103561.__up.b.refundPays.push({method:"预付抵扣",amount:__fsL103561.__up.calc.refundPrepaid});
    __fsL103561.__up.b._rbPrepaid=Math.round(((__fsL103561.__up.b._rbPrepaid||0)
     +__fsL103561.__up.calc.refundPrepaid)*100)/100;
    __fsL103561._ppAcct=(__fsL103561.__up.b.prepaidAcctId?prepaidAcctById(__fsL103561.__up.b.prepaidAcctId):null);
    if(__fsL103561._ppAcct){__fsL103561._ppAcct.balance=Math.round(
      ((+__fsL103561._ppAcct.balance||0)+__fsL103561.__up.calc.refundPrepaid)*100)/100;
     prepaidLedgerAdd("退款退预付",__fsL103561._ppAcct,__fsL103561.__up.calc.refundPrepaid,
      "预付抵扣","","已退",__fsL103561.__up.b.id,"退单退回预付款账户")}
    else{__fsL103561.__up.b.prepaidRestorePending=Math.round(
      ((__fsL103561.__up.b.prepaidRestorePending||0)+__fsL103561.__up.calc.refundPrepaid)*100)/100;
     log("退预付待核",__fsL103561.__up.b.id+" 预付 "+money(__fsL103561.__up.calc.refundPrepaid)
      +" 无预付款账户对应, 待人工核对")}}
}
function __fsc103571(__fsL103561){
billStockRestore(__fsL103561.__up.b,__fsL103561.__up.retItems,"退单回库");
billMemberRollback(__fsL103561.__up.b,__fsL103561.__up.sel?(__fsL103561.__up.calc.ratioOrig!=null?__fsL103561.__up.calc.ratioOrig:__fsL103561.__up.calc.ratio):1,"退单退款");
if(__fsL103561.__up.sel){var __fso103564=__fsc103563(__fsL103561);if(__fso103564&&(__fso103564.__r||__fso103564.__b||__fso103564.__c))return __fso103564;}else{var __fso103566=__fsc103565(__fsL103561);if(__fso103566&&(__fso103566.__r||__fso103566.__b||__fso103566.__c))return __fso103566;}
if(__fsL103561.__up.calc.creditCut>0&&__fsL103561.__up.b.creditAmt!=null){
   __fsL103561.__up.b.creditAmt=Math.max(__fsL103561.__up.b.creditPaid||0,
    Math.round((__fsL103561.__up.b.creditAmt-__fsL103561.__up.calc.creditCut)*100)/100);
   __fsL103561.__up.b.creditSettled=creditOwedOf(__fsL103561.__up.b)<=0.001}
}
function __fsc103572(__fsL103561){
if(__fsL103561.__up.refund>0||(__fsL103561.__up.calc.refundPrepaid||0)>0){var __fso103570=__fsc103567(__fsL103561);if(!__fso103570)__fso103570=__fsc103568(__fsL103561);if(!__fso103570)__fso103570=__fsc103569(__fsL103561);if(__fso103570&&(__fso103570.__r||__fso103570.__b||__fso103570.__c))return __fso103570;}
__fsL103561.__up.b._u=Date.now();
if(Array.isArray(__fsL103561.__up.b.comboPays)&&__fsL103561.__up.b.comboPays.length){
   __fsL103561.keepRatio=(__fsL103561.__up.sel?Math.max(0,1-__fsL103561.__up.calc.ratio):0);
   __fsL103561.__up.b.comboPays=__fsL103561.__up.b.comboPays.map(function(cp){
    return Object.assign({},cp,
     {amount:Math.round((cp.amount||0)*__fsL103561.keepRatio*100)/100})})
    .filter(function(cp){return cp.amount>0})}
__fsL103561.__up.b._voidSupAuthed=false;
}
function __fsc103573(__fsL103561){
__fsL103561.__up.b.refundAmt=Math.round(((__fsL103561.__up.b.refundAmt||0)+__fsL103561.__up.refund)*100)/100;
if(__fsL103561.__up.refund>0)invoiceRed(__fsL103561.__up.b,__fsL103561.__up.refund,__fsL103561.__up.sel?"退菜红冲":"退单红冲");
log("退单",__fsL103561.__up.b.id+" "+(__fsL103561.__up.sel?"退菜":"整单退")+" 退 "+money(__fsL103561.__up.refund));
cloudAudit("退单","退单 "+__fsL103561.__up.b.id+" 退 "+money(__fsL103561.__up.refund));
__fsL103561._dcSync=(isDayLocked(billBizDate(__fsL103561.__up.b))
   ?syncDayCloseSnapshot(billBizDate(__fsL103561.__up.b),"老板退已锁单 "+__fsL103561.__up.b.id):null);
save();
printStationTickets({name:__fsL103561.__up.b.label||"",area:__fsL103561.__up.b.tableArea||"",
    memberId:__fsL103561.__up.b.memberId||"",people:__fsL103561.__up.b.people||0},
   __fsL103561.__up.retItems,"return","退菜单",
   (!__fsL103561.__up.sel?"整单退 · ":"")+"退款金额 "+money(__fsL103561.__up.refund)
    +(__fsL103561.__up.calc.creditCut>0?" · 挂账应收冲减 "+money(__fsL103561.__up.calc.creditCut):""));
if(__fsL103561.__up.after)__fsL103561.__up.after(__fsL103561.__up.refund);else{closeModal();render()}
toast("已退单，退款 "+money(__fsL103561.__up.refund)
   +(__fsL103561.__up.calc.creditCut>0?"，挂账应收冲减 "+money(__fsL103561.__up.calc.creditCut):"")
   +(__fsL103561._dcSync&&__fsL103561._dcSync.adjustedAt?"，日结快照已同步实收 "
     +money((__fsL103561._dcSync.snapshot||{}).paid||0):"")
   +"，退菜单已自动打印，报表已冲回")
}
