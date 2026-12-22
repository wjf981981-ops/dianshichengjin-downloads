/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{mtDecorate()}catch(e){console.error("mtDecorate",e)}return r};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(mtOn()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   var type=mtType();co.mtOrderType=type;
   if(S.milkMemberId&&memberById(S.milkMemberId)&&!co.memberId){
    co.memberId=S.milkMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   var fee=mtPackFee(order);
   var pk=document.getElementById("co-pack");
   if(pk){pk.value=fee;co._packAuto=fee;
    var lab=pk.closest("label");
    if(lab&&!lab.querySelector(".mt-pack-hint")){
     var hint=document.createElement("span");
     hint.className="muted mt-pack-hint";
     hint.textContent=type==="堂食"?"堂食不收打包费":type+"打包费";
     lab.appendChild(hint)}}
   ["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(type)<0)
    head.textContent=head.textContent+" · "+type;
   var noteEl=document.getElementById("co-note");
   if(noteEl)noteEl.value=type+(S.fastNote?" · "+S.fastNote:"");
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("mt checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isMt=mtOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var type=isMt?mtType():"",before=isMt?(S.bills||[]).length:0;
 var beforeId=isMt&&S.bills[0]?S.bills[0].id:"";
 if(isMt)mtEnsureDay();
 var r=_finish.apply(this,arguments);
 try{
  if(isMt&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0];
   bill.orderType=type;
   bill.queueLabel=mtLabel(bill.queueNum,type);
   bill.milkCups=mtCups(bill.items||[]);
   bill.milkAddonAmt=mtR2((bill.items||[]).reduce(function(s,i){
    return s+(i.status!=="returned"?(i._addonInPrice||0)*i.qty:0)},0));
   var q=(S.queue||[]).filter(function(x){return x.billId===bill.id})[0];
   if(q){q.orderType=type;q.numLabel=bill.queueLabel;
    q.state="making";q.createdAt=Date.now();q.bizDate=today();
    q.itemsDetail=(bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,note:i.note||""}})}
   S.milkMemberId="";
   save();render();
   showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · '+esc(type)+'</div>'
    +'<div style="font-size:84px;font-weight:800;line-height:1.2">'
    +esc(bill.queueLabel)+' 号</div>'
    +'<div style="font-size:18px">实收 '+money(bill.paid)+' · '+esc(bill.method||"")
    +(bill.change>0?' · 找零 '+money(bill.change):"")+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
   setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功")>=0
     &&mb.textContent.indexOf(bill.queueLabel+" 号")>=0)closeModal()},3000);
  }
 }catch(e){console.error("mt finish",e)}
 return r};

var _fastCallHtml=window.fastCallHtml;
window.fastCallHtml=function(){
 var h=_fastCallHtml.apply(this,arguments);
 try{if(mtOn())h+=mtQueuePanelHtml()}catch(e){console.error("mt call",e)}
 return h};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(mtOn()){
  var s=mtSummary(),u=unsettledList();
  if(s.unpicked>0||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取餐 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>。</p>'
    +mtSummaryHtml()
    +'<p>'+(isDaily
      ?"日结后取餐号重置；未取餐单会转异常清单。先处理未取餐和挂单，再日结。"
      :"未取餐和挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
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
  if(mtOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",mtSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",mtSummaryHtml())}}
 }catch(e){console.error("mt handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(mtOn()){
   var s=mtSummary();
   txt+="\n奶茶堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n奶茶外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n奶茶自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n出杯 "+s.cups+"杯 加料金额 "+money(s.addonAmt)
    +"\n未取餐 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&b.orderType&&b.queueNum){
   var label=b.queueLabel||mtLabel(b.queueNum,b.orderType);
   txt=txt.replace("取餐号："+b.queueNum+" 号",
    "取餐号："+label+" 号（"+b.orderType+"）")}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&b.voided&&b.queueNum){
    if(S._mtVoidReason){b.voidReason=S._mtVoidReason;S._mtVoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("mtScreen");
    if(scr)scr.innerHTML=mtScreenHtml()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.mt-on [data-act=go][data-v=biz],body.mt-on [data-act=go][data-v=reserve],"
+"body.mt-on [data-act=go][data-v=call],body.mt-on [data-act=go][data-v=bakery]"
+"{display:none!important}"
+"@media(min-width:1101px){body.mt-on #view .order-main{display:grid;grid-template-columns:152px minmax(0,1fr);column-gap:16px;align-items:start}"
+"body.mt-on #view .order-main>.cats{grid-column:1;grid-row:1/span 4;flex-direction:column;flex-wrap:nowrap;position:sticky;top:0}"
+"body.mt-on #view .order-main>.cats button{width:100%;min-height:52px;font-size:16px;text-align:left}"
+"body.mt-on #view .order-main>.row,body.mt-on #view .order-main>.dishes{grid-column:2}}"
+".mt-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".mt-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".mt-mem input{min-height:44px;font-size:16px}"
+".mt-spec-line{color:#6b5a34;font-size:14px;margin-top:2px}"
+".mt-edit-spec{margin-top:6px;min-height:40px}"
+".mt-packrow{margin-top:8px}"
+".mt-group{margin:14px 0}"
+".mt-opts{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}"
+".mt-opt{min-height:56px;min-width:128px;padding:10px 14px;border-radius:12px;border:2px solid #d8c491;background:#fffdf6;font-size:17px;font-weight:700;display:flex;justify-content:space-between;gap:12px;align-items:center;cursor:pointer}"
+".mt-opt.on{background:#2b2416;color:#e8c877;border-color:#c9a45c}"
+".mt-opt:disabled{opacity:.45;cursor:not-allowed}"
+".mt-opt-delta{font-size:14px;font-weight:750}"
+".mt-missing{color:#b42318;font-weight:700;margin-top:10px}"
+".mt-queue{margin-top:14px;border:1.5px solid #c9a86a;border-radius:14px;padding:14px;background:#fffdf6}"
+".mt-qrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 6px;border-bottom:1px solid #eee3cd}"
+".mt-qrow .btn{min-height:48px}"
+".mt-qnum{font-size:22px}"
+".mt-over{background:#fee4e2;border-radius:10px}"
+".mt-highlight{outline:3px solid #c9a45c;border-radius:10px}"
+".mt-screen{position:fixed;inset:0;z-index:2000;background:#141519;color:#f5efe6;display:flex;flex-direction:column;padding:22px 28px}"
+".mt-screen-head{display:flex;align-items:center;gap:16px;font-size:26px;font-weight:800}"
+".mt-screen-head .grow{flex:1}"
+".mt-screen-cols{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:18px;min-height:0}"
+".mt-screen-cols section{border:2px solid #c9a45c;border-radius:18px;padding:18px;overflow-y:auto}"
+".mt-screen-cols h2{margin:0 0 16px;font-size:36px;color:#e8c877;text-align:center}"
+".mt-screen-ready{background:#1d1a12}"
+".mt-screen-grid{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}"
+".mt-screen-num{font-size:64px;font-weight:800;line-height:1.1;padding:14px 26px;border:2px solid #c9a45c;border-radius:16px;background:#2b2416;color:#f5efe6}"
+".mt-screen-type{font-size:24px;color:#e8c877;margin-left:10px}"
+".mt-screen-empty{font-size:48px;color:#8a7a52}"
+".mt-screen-foot{text-align:center;color:#a5936b;margin-top:14px;font-size:15px}"
+"@keyframes mtflash{0%,100%{background:#2b2416;color:#f5efe6}50%{background:#c9a45c;color:#141519}}"
+".mt-flash{animation:mtflash 1s infinite}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.MT={cfg:mtCfg,type:mtType,packFee:mtPackFee,pending:mtPending,
 summary:mtSummary,ensureDay:mtEnsureDay,screenOpen:mtScreenOpen,
 voidOpen:mtVoidOpen,specOpen:mtSpecOpen,seedPlan:mtSeedPlan,
 seedApply:mtSeedApply,catHidden:mtCatHidden};
try{mtDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("mt-on",mtOn());
  if(mtOn()&&typeof view!=="undefined"&&view==="store")mtIsolate();
 }catch(e){}
},1000);
}
var _mtTries=0,_mtIv=setInterval(function(){
 _mtTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_mtIv);
  try{mtBoot()}catch(e){console.error("mt boot",e)}}
 else if(_mtTries>200)clearInterval(_mtIv);
},100);
})();
