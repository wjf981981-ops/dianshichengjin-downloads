/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{rtDecorate()}catch(e){console.error("rtDecorate",e)}return r};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(rtOn()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   if(S.retailMemberId&&memberById(S.retailMemberId)&&!co.memberId){
    co.memberId=S.retailMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   /* 堂食外带不适用：服务费/餐具费/打包费/配送费/小费隐藏清零 */
   ["co-service-pct","co-tableware","co-pack","co-delivery","co-tip"]
    .forEach(function(id){
     var el=document.getElementById(id);
     if(el){el.value=0;var l=el.closest("label");
      if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf("零售")<0)
    head.textContent=head.textContent+" · 零售";
   var bags=rtBags(order),best=rtPromoBest();
   var noteEl=document.getElementById("co-note");
   if(noteEl)noteEl.value=["零售",
    bags.n?"购物袋x"+bags.n:"",
    rtHeated(order)?"加热x"+rtHeated(order):"",
    best?best.promo.name:"",
    S.fastNote||""].filter(Boolean).join(" · ");
   /* 促销自动选上（原结账引擎抵扣） */
   var promoSel=document.getElementById("co-promo");
   if(promoSel&&best){
    var has=[].some.call(promoSel.options,function(o){
     return o.value===best.promo.id});
    if(has)promoSel.value=best.promo.id}
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("rt checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isRt=rtOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var before=isRt?(S.bills||[]).length:0;
 var beforeId=isRt&&S.bills[0]?S.bills[0].id:"";
 var r=_finish.apply(this,arguments);
 try{
  if(isRt&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0],bags=rtBags(bill.items||[]);
   bill.retail={items:rtCount(bill.items||[]),bags:bags.n,bagAmt:bags.amt,
    heated:rtHeated(bill.items||[]),
    memberId:bill.memberId||"",
    promoName:bill.promoName||"",promoOff:bill.promoOff||0,
    priceChanges:rtPriceChanges(bill.items||[]).map(function(i){
     return{name:i.name,qty:i.qty,from:i.retailPriceChange.from,
      to:i.retailPriceChange.to,reason:i.retailPriceChange.reason,
      by:i.retailPriceChange.by||""}})};
   /* 零售无取货排队：清掉原 fast 队列号 */
   S.queue=(S.queue||[]).filter(function(q){return q.billId!==bill.id});
   delete bill.queueNum;
   S.retailMemberId="";S.retailPromoId="";
   save();render();
   showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · 零售</div>'
    +'<div style="font-size:64px;font-weight:800;line-height:1.2">'
    +money(bill.paid)+'</div>'
    +'<div style="font-size:18px">'+bill.retail.items+' 件'
    +(bags.n?' · 购物袋 '+bags.n+' 个':"")
    +(bill.promoOff>0?' · 促销 -'+money(bill.promoOff):"")
    +' · '+esc(bill.method||"")
    +(bill.change>0?' · 找零 '+money(bill.change):"")+'</div>'
    +'<div class="muted" style="margin-top:6px">'+esc(bill.id)+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
   setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功 · 零售")>=0)closeModal()},3000);
  }
 }catch(e){console.error("rt finish",e)}
 return r};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(rtOn()){
  var s=rtSummary();
  if(s.holds>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">挂单 <b>'+s.holds+' 单</b>。</p>'
    +rtSummaryHtml()
    +'<p>'+(isDaily
      ?"先处理挂单，再日结。"
      :"挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
  return false}
 return _unsettled.apply(this,arguments)};

var _handoverModal=window.handoverModal;
window.handoverModal=function(){
 var r=_handoverModal.apply(this,arguments);
 try{
  if(rtOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",rtSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",rtSummaryHtml())}}
 }catch(e){console.error("rt handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(rtOn()){
   var s=rtSummary();
   txt+="\n零售 "+s.orders+"单 "+s.items+"件 "+money(s.amt)
    +"\n会员单 "+s.memberOrders+"单 促销抵扣 "+money(s.promoOff)
    +"\n购物袋 "+s.bags+"个 "+money(s.bagAmt)
    +" 加热 "+s.heated+"件 改价 "+s.priceChg+"次"
    +"\n退货 "+s.returns+"单 "+money(s.returnAmt)
    +" 换货 "+s.exchanges+"笔 差价 "+money(s.exchangeDiff)
    +" 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&(b.retail||rtOn())){
   txt=txt.split("\n").filter(function(l){
    return !/取餐号|取货号|桌台:|堂食|外带/.test(l)}).join("\n");
   var bags=rtBags(b.items||[]);
   var extra="零售 "+rtCount(b.items||[])+" 件"
    +(bags.n?" · 购物袋 "+bags.n+" 个":"")
    +(rtHeated(b.items||[])?" · 加热 "+rtHeated(b.items||[])+" 件":"");
   if(txt.indexOf(extra)<0)txt=txt.replace(/\n(?=[^\n]*$)/,"\n"+extra+"\n");
   if(b.voidReason&&txt.indexOf("退货原因")<0)
    txt+="\n退货原因："+b.voidReason}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._rtVoidReason){
    b.voidReason=S._rtVoidReason;S._rtVoidReason="";save()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.rt-on [data-act=go][data-v=biz],body.rt-on [data-act=go][data-v=reserve],"
+"body.rt-on [data-act=go][data-v=call],body.rt-on [data-act=go][data-v=bakery],"
+"body.rt-on [data-act=go][data-v=delivery],body.rt-on #waitTopBtn{display:none!important}"
+"@media(min-width:1101px){body.rt-on #view .order-main{display:grid;grid-template-columns:152px minmax(0,1fr);column-gap:16px;align-items:start}"
+"body.rt-on #view .order-main>.cats{grid-column:1;grid-row:2/span 4;flex-direction:column;flex-wrap:nowrap;position:sticky;top:0}"
+"body.rt-on #view .order-main>.cats button{width:100%;min-height:52px;font-size:16px;text-align:left}"
+"body.rt-on #view .order-main>.rt-scanbar{grid-column:1/span 2}"
+"body.rt-on #view .order-main>.row,body.rt-on #view .order-main>.dishes{grid-column:2}}"
+".rt-scanbar{display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap}"
+".rt-scanbar input{min-height:56px;font-size:20px;padding:0 14px}"
+".rt-code{display:block;font-size:13px;margin-top:4px}"
+".rt-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".rt-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".rt-mem input{min-height:44px;font-size:16px}"
+".rt-bagpromo{border:1.5px solid #e5d5ae;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".rt-bagpromo .btn{min-height:44px}"
+".rt-lineops{gap:8px;margin-top:6px}"
+".rt-lineops .btn{min-height:40px}"
+".rt-pricechg{color:#b45309;font-weight:700;font-size:14px;margin-top:2px}"
+".rt-missing{color:#b42318;font-weight:700;margin-top:10px}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.RT={cfg:rtCfg,scanAdd:rtScanAdd,summary:rtSummary,
 seedPlan:rtSeedPlan,seedApply:rtSeedApply,catHidden:rtCatHidden,
 canPrice:rtCanPrice,promoBest:rtPromoBest,findBills:rtFindBills,
 returnOpen:rtReturnOpen,exchangeOpen:rtExchangeOpen,bagAdd:rtBagAdd};
try{rtDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("rt-on",rtOn());
  if(rtOn()&&typeof view!=="undefined"&&view==="store")rtIsolate();
 }catch(e){}
},1000);
}
var _rtTries=0,_rtIv=setInterval(function(){
 _rtTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_rtIv);
  try{rtBoot()}catch(e){console.error("rt boot",e)}}
 else if(_rtTries>200)clearInterval(_rtIv);
},100);
})();
