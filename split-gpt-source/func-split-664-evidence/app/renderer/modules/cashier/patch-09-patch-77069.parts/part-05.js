/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{bkDecorate()}catch(e){console.error("bkDecorate",e)}return r};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(bkOn()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   if(S.bakeryMemberId&&memberById(S.bakeryMemberId)&&!co.memberId){
    co.memberId=S.bakeryMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   /* 柜台自取：服务费/餐具费/打包费/配送费/小费隐藏清零 */
   ["co-service-pct","co-tableware","co-pack","co-delivery","co-tip"]
    .forEach(function(id){
     var el=document.getElementById(id);
     if(el){el.value=0;var l=el.closest("label");
      if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf("烘焙")<0)
    head.textContent=head.textContent+" · 烘焙";
   var dep=bkCakeLineAmt(order,"deposit"),tail=bkCakeLineAmt(order,"tail");
   var noteEl=document.getElementById("co-note");
   if(noteEl)noteEl.value=["烘焙",
    dep?"蛋糕定金 "+money(dep):"",
    tail?"蛋糕尾款 "+money(tail):"",
    bkItems(order).some(bkIsWeighedLine)?"称重散装":"",
    bkItems(order).some(bkIsDrinkLine)?"现做饮品":"",
    bkItems(order).some(function(i){return i.itemDisc})?"临期折扣":"",
    S.fastNote||""].filter(Boolean).join(" · ");
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("bk checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isBk=bkOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var before=isBk?(S.bills||[]).length:0;
 var beforeId=isBk&&S.bills[0]?S.bills[0].id:"";
 var r=_finish.apply(this,arguments);
 try{
  if(isBk&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0],items=bkItems(bill.items||[]);
   bill.bakery={items:bkCount(bill.items||[]),
    weighed:items.filter(bkIsWeighedLine).length,
    drinks:items.filter(bkIsDrinkLine).length,
    deposit:bkCakeLineAmt(bill.items||[],"deposit"),
    tail:bkCakeLineAmt(bill.items||[],"tail"),
    nearDiscAmt:bkR2(items.filter(function(i){return i.itemDisc&&i.origPrice})
     .reduce(function(s,i){return s+(i.origPrice-i.price)*i.qty},0)),
    memberId:bill.memberId||""};
   /* 定金/尾款结账后回写预订状态 */
   items.forEach(function(i){
    if(!i.bkResId)return;
    var res=bkData().reservations.filter(function(x){return x.id===i.bkResId})[0];
    if(!res)return;
    if(i.bkKind==="deposit"){res.depositPaid=true;res.depositInCart=false}
    if(i.bkKind==="tail"){res.tailPaid=true;res.tailInCart=false;
     if(res.status==="制作中")res.status="待取货"}});
   bkData().reservations.forEach(function(res){
    if(res.tailInCart&&bill.bakery.tail>0
     &&!items.some(function(i){return i.bkResId===res.id})){
     res.tailPaid=true;res.tailInCart=false}});
   S.bakeryMemberId="";
   save();render();
   showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · 烘焙</div>'
    +'<div style="font-size:64px;font-weight:800;line-height:1.2">'
    +money(bill.paid)+'</div>'
    +'<div style="font-size:18px">'+bill.bakery.items+' 件'
    +(bill.bakery.deposit>0?' · 蛋糕定金 '+money(bill.bakery.deposit):"")
    +(bill.bakery.tail>0?' · 蛋糕尾款 '+money(bill.bakery.tail):"")
    +' · '+esc(bill.method||"")
    +(bill.change>0?' · 找零 '+money(bill.change):"")+'</div>'
    +'<div class="muted" style="margin-top:6px">'+esc(bill.id)+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
   setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功 · 烘焙")>=0)closeModal()},3000);
  }
 }catch(e){console.error("bk finish",e)}
 return r};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(bkOn()){
  var s=bkSummary();
  if(s.holds>0||s.pending>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">挂单 <b>'+s.holds+' 单</b> · 待制作/待取货蛋糕 <b>'
    +s.pending+' 单</b>。</p>'
    +bkSummaryHtml()
    +'<p>'+(isDaily
      ?"先处理挂单，再日结；待取货蛋糕交代清楚。"
      :"挂单和待取货蛋糕可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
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
  if(bkOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",bkSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",bkSummaryHtml())}}
 }catch(e){console.error("bk handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(bkOn()){
   var s=bkSummary();
   txt+="\n烘焙 "+s.orders+"单 "+s.items+"件 "+money(s.amt)
    +"\n称重散装 "+s.weighed+"件 现做饮品 "+s.drinks+"杯 会员单 "+s.memberOrders+"单"
    +"\n蛋糕定金 "+money(s.deposit)+" 尾款 "+money(s.tail)
    +" 今日取货 "+s.bookingsToday+"单 待制作/待取货 "+s.pending+"单"
    +"\n临期批次 "+s.nearBatches+"批 临期让利 "+money(s.nearDiscAmt)
    +" 退单 "+s.returns+"单 "+money(s.returnAmt)+" 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&(b.bakery||bkOn())){
   txt=txt.split("\n").filter(function(l){
    return !/桌台:|堂食/.test(l)}).join("\n");
   var extra="烘焙 "+bkCount(b.items||[])+" 件"
    +(bkCakeLineAmt(b.items||[],"deposit")>0
      ?" · 蛋糕定金 "+money(bkCakeLineAmt(b.items||[],"deposit")):"")
    +(bkCakeLineAmt(b.items||[],"tail")>0
      ?" · 蛋糕尾款 "+money(bkCakeLineAmt(b.items||[],"tail")):"");
   if(txt.indexOf(extra)<0)txt=txt.replace(/\n(?=[^\n]*$)/,"\n"+extra+"\n");
   if(b.voidReason&&txt.indexOf("退单原因")<0)
    txt+="\n退单原因："+b.voidReason}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._bkVoidReason){
    b.voidReason=S._bkVoidReason;S._bkVoidReason="";save()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.bk-on [data-act=go][data-v=biz],body.bk-on [data-act=go][data-v=reserve],"
+"body.bk-on [data-act=go][data-v=call],body.bk-on [data-act=go][data-v=delivery],"
+"body.bk-on #waitTopBtn{display:none!important}"
+".bk-topbar{display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap}"
+".bk-topbar input{min-height:56px;font-size:18px;padding:0 14px;min-width:220px}"
+".bk-code{display:block;font-size:13px;margin-top:4px}"
+".bk-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".bk-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".bk-mem input{min-height:44px;font-size:16px}"
+".bk-pair{border:1.5px solid #e5d5ae;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".bk-pair .btn{min-height:44px}"
+".bk-disc{color:#b45309;font-weight:700;font-size:14px;margin-top:2px}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.BK={cfg:bkCfg,pluAdd:bkPluAdd,summary:bkSummary,
 seedPlan:bkSeedPlan,seedApply:bkSeedApply,catHidden:bkCatHidden,
 weighOpen:bkWeighOpen,drinkOpen:bkDrinkOpen,cakeOpen:bkCakeOpen,
 bookingsOpen:bkBookingsOpen,batchOpen:bkBatchOpen,batchState:bkBatchState,
 findBills:bkFindBills,returnOpen:bkReturnOpen,pending:bkPending};
try{bkDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("bk-on",bkOn());
  if(bkOn()&&typeof view!=="undefined"&&view==="store")bkIsolate();
 }catch(e){}
},1000);
}
var _bkTries=0,_bkIv=setInterval(function(){
 _bkTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_bkIv);
  try{bkBoot()}catch(e){console.error("bk boot",e)}}
 else if(_bkTries>200)clearInterval(_bkIv);
},100);
})();
