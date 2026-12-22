/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{cfDecorate()}catch(e){console.error("cfDecorate",e)}return r};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(cfOn()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   var type=cfType();co.cfOrderType=type;
   if(S.coffeeMemberId&&memberById(S.coffeeMemberId)&&!co.memberId){
    co.memberId=S.coffeeMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   var fee=cfPackFee(order);
   var pk=document.getElementById("co-pack");
   if(pk){pk.value=fee;co._packAuto=fee;
    var lab=pk.closest("label");
    if(lab&&!lab.querySelector(".cf-pack-hint")){
     var hint=document.createElement("span");
     hint.className="muted cf-pack-hint";
     hint.textContent=type==="堂食"?"堂食不收打包费":type+"打包费";
     lab.appendChild(hint)}}
   ["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(type)<0)
    head.textContent=head.textContent+" · "+type;
   var noteEl=document.getElementById("co-note");
   if(noteEl)noteEl.value=type
    +(cfPickupMin()?" · 预约取咖 "+cfTimeLabel(cfPickupAt()):"")
    +(S.fastNote?" · "+S.fastNote:"");
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("cf checkout",e)}
 return r};

var _cfPending=null; /* 结账内自动打印早于落账字段写入，小票先用暂存类型/预约 */
var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isMt=cfOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var type=isMt?cfType():"",pickupAt=isMt?cfPickupAt():0,before=isMt?(S.bills||[]).length:0;
 var beforeId=isMt&&S.bills[0]?S.bills[0].id:"";
 if(isMt){cfEnsureDay();_cfPending={type:type,pickupLabel:pickupAt?cfTimeLabel(pickupAt):""}}
 var r=_finish.apply(this,arguments);
 try{
  if(isMt&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0];
   bill.orderType=type;
   bill.queueLabel=cfLabel(bill.queueNum,type);
   bill.pickupAt=pickupAt;bill.pickupLabel=pickupAt?cfTimeLabel(pickupAt):"";
   bill.coffeeCups=cfCups(bill.items||[]);
   bill.coffeeAddonAmt=cfR2((bill.items||[]).reduce(function(s,i){
    return s+(i.status!=="returned"?(i._addonInPrice||0)*i.qty:0)},0));
   var q=(S.queue||[]).filter(function(x){return x.billId===bill.id})[0];
   if(q){q.orderType=type;q.numLabel=bill.queueLabel;
    q.state="making";q.createdAt=Date.now();q.bizDate=today();
    q.pickupAt=pickupAt;q.pickupLabel=bill.pickupLabel;
    q.itemsDetail=(bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,note:i.note||""}})}
   S.coffeeMemberId="";S.coffeePickupMin=0;
   save();render();
   showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · '+esc(type)+'</div>'
    +'<div style="font-size:84px;font-weight:800;line-height:1.2">'
    +esc(bill.queueLabel)+' 号</div>'
    +(bill.pickupLabel?'<div style="font-size:19px;font-weight:700">预约取咖 '+esc(bill.pickupLabel)+'</div>':"")
    +'<div style="font-size:18px">实收 '+money(bill.paid)+' · '+esc(bill.method||"")
    +(bill.change>0?' · 找零 '+money(bill.change):"")+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
   setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功")>=0
     &&mb.textContent.indexOf(bill.queueLabel+" 号")>=0)closeModal()},3000);
  }
 }catch(e){console.error("cf finish",e)}
 return r};

var _fastCallHtml=window.fastCallHtml;
window.fastCallHtml=function(){
 var h=_fastCallHtml.apply(this,arguments);
 try{if(cfOn())h+=cfQueuePanelHtml()}catch(e){console.error("cf call",e)}
 return h};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(cfOn()){
  var s=cfSummary(),u=unsettledList();
  if(s.unpicked>0||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取咖 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>。</p>'
    +cfSummaryHtml()
    +'<p>'+(isDaily
      ?"日结后取咖号重置；未取咖单会转异常清单。先处理未取咖和挂单，再日结。"
      :"未取咖和挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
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
  if(cfOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",cfSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",cfSummaryHtml())}}
 }catch(e){console.error("cf handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(cfOn()){
   var s=cfSummary();
   txt+="\n咖啡堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n咖啡外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n咖啡自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n出杯 "+s.cups+"杯 规格加料金额 "+money(s.addonAmt)
    +"\n未取咖 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&b.queueNum&&(b.coffeeCups!=null||cfOn())){
   var otype=b.orderType||(_cfPending?_cfPending.type:"");
   var label=b.queueLabel||cfLabel(b.queueNum,otype);
   txt=txt.replace("取餐号："+b.queueNum+" 号",
     "取咖号："+label+" 号"+(otype?"（"+otype+"）":""))
    .replace("取餐号："+label+" 号","取咖号："+label+" 号");
   var pl=b.pickupLabel||(_cfPending?_cfPending.pickupLabel:"");
   if(pl&&txt.indexOf("预约取咖")<0)
    txt=txt.replace("取咖号："+label+" 号",
     "取咖号："+label+" 号\n预约取咖："+pl)}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&b.voided&&b.queueNum){
    if(S._cfVoidReason){b.voidReason=S._cfVoidReason;S._cfVoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("cfScreen");
    if(scr)scr.innerHTML=cfScreenHtml()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.cf-on [data-act=go][data-v=biz],body.cf-on [data-act=go][data-v=reserve],"
+"body.cf-on [data-act=go][data-v=call],body.cf-on [data-act=go][data-v=bakery]"
+"{display:none!important}"
+"@media(min-width:1101px){body.cf-on #view .order-main{display:grid;grid-template-columns:152px minmax(0,1fr);column-gap:16px;align-items:start}"
+"body.cf-on #view .order-main>.cats{grid-column:1;grid-row:1/span 4;flex-direction:column;flex-wrap:nowrap;position:sticky;top:0}"
+"body.cf-on #view .order-main>.cats button{width:100%;min-height:52px;font-size:16px;text-align:left}"
+"body.cf-on #view .order-main>.row,body.cf-on #view .order-main>.dishes{grid-column:2}}"
+".cf-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".cf-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".cf-mem input{min-height:44px;font-size:16px}"
+".cf-spec-line{color:#6b5a34;font-size:14px;margin-top:2px}"
+".cf-edit-spec{margin-top:6px;min-height:40px}"
+".cf-packrow{margin-top:8px}"
+".cf-group{margin:14px 0}"
+".cf-opts{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}"
+".cf-opt{min-height:56px;min-width:128px;padding:10px 14px;border-radius:12px;border:2px solid #d8c491;background:#fffdf6;font-size:17px;font-weight:700;display:flex;justify-content:space-between;gap:12px;align-items:center;cursor:pointer}"
+".cf-opt.on{background:#2b2416;color:#e8c877;border-color:#c9a45c}"
+".cf-opt:disabled{opacity:.45;cursor:not-allowed}"
+".cf-opt-delta{font-size:14px;font-weight:750}"
+".cf-missing{color:#b42318;font-weight:700;margin-top:10px}"
+".cf-queue{margin-top:14px;border:1.5px solid #c9a86a;border-radius:14px;padding:14px;background:#fffdf6}"
+".cf-qrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 6px;border-bottom:1px solid #eee3cd}"
+".cf-qrow .btn{min-height:48px}"
+".cf-qnum{font-size:22px}"
+".cf-over{background:#fee4e2;border-radius:10px}"
+".cf-highlight{outline:3px solid #c9a45c;border-radius:10px}"
+".cf-screen{position:fixed;inset:0;z-index:2000;background:#141519;color:#f5efe6;display:flex;flex-direction:column;padding:22px 28px}"
+".cf-screen-head{display:flex;align-items:center;gap:16px;font-size:26px;font-weight:800}"
+".cf-screen-head .grow{flex:1}"
+".cf-screen-cols{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:18px;min-height:0}"
+".cf-screen-cols section{border:2px solid #c9a45c;border-radius:18px;padding:18px;overflow-y:auto}"
+".cf-screen-cols h2{margin:0 0 16px;font-size:36px;color:#e8c877;text-align:center}"
+".cf-screen-ready{background:#1d1a12}"
+".cf-screen-grid{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}"
+".cf-screen-num{font-size:64px;font-weight:800;line-height:1.1;padding:14px 26px;border:2px solid #c9a45c;border-radius:16px;background:#2b2416;color:#f5efe6}"
+".cf-screen-type{font-size:24px;color:#e8c877;margin-left:10px}"
+".cf-screen-empty{font-size:48px;color:#8a7a52}"
+".cf-screen-foot{text-align:center;color:#a5936b;margin-top:14px;font-size:15px}"
+"@keyframes cfflash{0%,100%{background:#2b2416;color:#f5efe6}50%{background:#c9a45c;color:#141519}}"
+".cf-flash{animation:cfflash 1s infinite}"
+".cf-label{border:2px dashed #c9a86a;border-radius:14px;padding:14px 16px;margin-top:12px;background:#fffdf6}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.CF={cfg:cfCfg,type:cfType,packFee:cfPackFee,pending:cfPending,
 summary:cfSummary,ensureDay:cfEnsureDay,screenOpen:cfScreenOpen,
 voidOpen:cfVoidOpen,specOpen:cfSpecOpen,seedPlan:cfSeedPlan,labelOpen:cfLabelOpen,
 seedApply:cfSeedApply,catHidden:cfCatHidden};
try{cfDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("cf-on",cfOn());
  if(cfOn()&&typeof view!=="undefined"&&view==="store")cfIsolate();
 }catch(e){}
},1000);
}
var _cfTries=0,_cfIv=setInterval(function(){
 _cfTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_cfIv);
  try{cfBoot()}catch(e){console.error("cf boot",e)}}
 else if(_cfTries>200)clearInterval(_cfIv);
},100);
})();
