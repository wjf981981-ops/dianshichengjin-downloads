/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{fc2Decorate()}catch(e){console.error("fc2Decorate",e)}return r};

var _comboModal=window.comboModal;
window.comboModal=function(d,ctx){
 if(fc2On()&&ctx==="fast"){
  if(fc2ComboGroups(d).length)fc2ComboOpen(d);
  else fc2ComboLegacy(d);
  return}
 return _comboModal.apply(this,arguments)};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(fc2On()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   var type=fc2Type();co.fc2OrderType=type;
   /* 会员条带入结账 */
   if(S.fastMemberId&&memberById(S.fastMemberId)&&!co.memberId){
    co.memberId=S.fastMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   /* 打包费按堂食/外带规则；服务费/餐具费快餐隐藏并清零 */
   var fee=fc2PackFee(order);
   var pk=document.getElementById("co-pack");
   if(pk){pk.value=fee;co._packAuto=fee;
    var lab=pk.closest("label");
    if(lab&&!lab.querySelector(".fc2-pack-hint")){
     var hint=document.createElement("span");
     hint.className="muted fc2-pack-hint";
     hint.textContent=type==="堂食"?"堂食不收打包费":type+"打包费";
     lab.appendChild(hint)}}
   ["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(type)<0)
    head.textContent=head.textContent+" · "+type;
   /* 结账前加购推荐：每单只出现一次，可关（加购推荐总开关） */
   if(fc2Cfg().checkoutAddOn&&_fc2CoShownCart!==order){
    var strip=fc2AddOnStripHtml("checkout");
    if(strip){
     _fc2CoShownCart=order;
     var col=document.querySelector("#modalBox .co-col");
     if(col)col.insertAdjacentHTML("afterbegin",strip)}}
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("fc2 checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isFast=fc2On()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var type=isFast?fc2Type():"",before=isFast?(S.bills||[]).length:0;
 var beforeId=isFast&&S.bills[0]?S.bills[0].id:"";
 if(isFast)fc2EnsureDay();
 var r=_finish.apply(this,arguments);
 try{
  if(isFast&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0];
   bill.orderType=type;
   bill.queueLabel=fc2Label(bill.queueNum,type);
   bill.addOnAmt=fc2R2((bill.items||[]).reduce(function(s,i){
    return s+(i.addOn&&i.status!=="returned"?i.price*i.qty:0)},0));
   var q=(S.queue||[]).filter(function(x){return x.billId===bill.id})[0];
   if(q){q.orderType=type;q.numLabel=bill.queueLabel;
    q.state="making";q.createdAt=Date.now();q.bizDate=today();
    q.itemsDetail=(bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,
       children:i.children||[]}})}
   /* 分档打印（商家开才打；原制作单开关 printQr 不受影响） */
   if(fc2Cfg().stationPrint&&typeof enqueuePrint==="function"){
    var bySt={};
    (bill.items||[]).filter(function(i){return i.status!=="returned"})
     .forEach(function(i){
      if(i.children&&i.children.length)
       i.children.forEach(function(ch){
        var st=ch.station||"厨房";
        (bySt[st]=bySt[st]||[]).push(ch.name+" x"+(ch.qty*i.qty))});
      else{var st2=fc2StationOf(dishById(i.dishId));
       (bySt[st2]=bySt[st2]||[]).push(i.name+" x"+i.qty)}});
    Object.keys(bySt).forEach(function(st){
     enqueuePrint("制作单 "+bill.queueLabel+"号·"+st,
      "制作单 · "+st+"\n取餐号："+bill.queueLabel+" 号（"+type+"）\n"+nowT()
      +"\n------------------------------\n"+bySt[st].join("\n")
      +"\n------------------------------","厨房","")})}
   S.fastMemberId="";_fc2StripClosed=false;_fc2CoShownCart=null;
   save();render();
   /* 支付成功页：取餐号大字，3秒自动回点单屏 */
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
 }catch(e){console.error("fc2 finish",e)}
 return r};

var _fastCallHtml=window.fastCallHtml;
window.fastCallHtml=function(){
 var h=_fastCallHtml.apply(this,arguments);
 try{if(fc2On())h+=fc2QueuePanelHtml()}catch(e){console.error("fc2 call",e)}
 return h};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(fc2On()){
  var s=fc2FastSummary(),u=unsettledList();
  if(s.unpicked>0||u.busy.length||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取餐 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>'
    +(u.busy.length?'、未结桌台 <b>'+u.busy.length+' 桌</b>':"")+'。</p>'
    +fc2SummaryHtml()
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
  if(fc2On()){
   var foot=document.querySelector("#modalBox .foot");
   if(foot)foot.insertAdjacentHTML("beforebegin",fc2SummaryHtml())}
 }catch(e){console.error("fc2 handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(fc2On()){
   var s=fc2FastSummary();
   txt+="\n快餐堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n快餐外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n快餐自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n加购 "+s.addN+"单 "+money(s.addAmt)+"（加购率 "+s.addRate+"%）"
    +"\n未取餐 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&b.orderType&&b.queueNum){
   var label=b.queueLabel||fc2Label(b.queueNum,b.orderType);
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
    if(S._fc2VoidReason){b.voidReason=S._fc2VoidReason;S._fc2VoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("fc2Screen");
    if(scr)scr.innerHTML=fc2ScreenHtml()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
".fc2-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".fc2-mem input{min-height:44px;font-size:16px}"
+".fc2-has-children{flex-wrap:wrap}"
+".fc2-children{flex:1 1 100%;order:5;display:flex;flex-wrap:wrap;gap:4px 16px;margin:0 0 2px 14px;color:#6b5a34;font-size:14px}"
+".fc2-addon{border:1.5px dashed #c9a86a;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fffdf6}"
+".fc2-addon-row{display:flex;gap:10px;overflow-x:auto;padding:8px 2px 2px}"
+".fc2-addon-card{flex:0 0 128px;border:1px solid #e3d3ab;border-radius:10px;padding:8px;background:#fff}"
+".fc2-addon-name{font-weight:700;min-height:40px}"
+".fc2-plus{width:48px;height:48px;font-size:24px;line-height:1}"
+".fc2-packrow{margin-top:8px}"
+".fc2-group{margin:14px 0}"
+".fc2-opts{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}"
+".fc2-opt{min-height:56px;min-width:128px;padding:10px 14px;border-radius:12px;border:2px solid #d8c491;background:#fffdf6;font-size:17px;font-weight:700;display:flex;justify-content:space-between;gap:12px;align-items:center;cursor:pointer}"
+".fc2-opt.on{background:#2b2416;color:#e8c877;border-color:#c9a45c}"
+".fc2-opt:disabled{opacity:.45;cursor:not-allowed}"
+".fc2-opt-delta{font-size:14px;font-weight:750}"
+".fc2-missing{color:#b42318;font-weight:700;margin-top:10px}"
+".fc2-queue{margin-top:14px;border:1.5px solid #c9a86a;border-radius:14px;padding:14px;background:#fffdf6}"
+".fc2-qrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 6px;border-bottom:1px solid #eee3cd}"
+".fc2-qrow .btn{min-height:48px}"
+".fc2-qnum{font-size:22px}"
+".fc2-over{background:#fee4e2;border-radius:10px}"
+".fc2-highlight{outline:3px solid #c9a45c;border-radius:10px}"
+".fc2-screen{position:fixed;inset:0;z-index:2000;background:#141519;color:#f5efe6;display:flex;flex-direction:column;padding:22px 28px}"
+".fc2-screen-head{display:flex;align-items:center;gap:16px;font-size:26px;font-weight:800}"
+".fc2-screen-head .grow{flex:1}"
+".fc2-screen-cols{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:18px;min-height:0}"
+".fc2-screen-cols section{border:2px solid #c9a45c;border-radius:18px;padding:18px;overflow-y:auto}"
+".fc2-screen-cols h2{margin:0 0 16px;font-size:36px;color:#e8c877;text-align:center}"
+".fc2-screen-ready{background:#1d1a12}"
+".fc2-screen-grid{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}"
+".fc2-screen-num{font-size:64px;font-weight:800;line-height:1.1;padding:14px 26px;border:2px solid #c9a45c;border-radius:16px;background:#2b2416;color:#f5efe6}"
+".fc2-screen-type{font-size:24px;color:#e8c877;margin-left:10px}"
+".fc2-screen-empty{font-size:48px;color:#8a7a52}"
+".fc2-screen-foot{text-align:center;color:#a5936b;margin-top:14px;font-size:15px}"
+"@keyframes fc2flash{0%,100%{background:#2b2416;color:#f5efe6}50%{background:#c9a45c;color:#141519}}"
+".fc2-flash{animation:fc2flash 1s infinite}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.FC2={cfg:fc2Cfg,type:fc2Type,packFee:fc2PackFee,pool:fc2AddOnPool,
 pending:fc2Pending,summary:fc2FastSummary,ensureDay:fc2EnsureDay,
 screenOpen:fc2ScreenOpen,voidOpen:fc2VoidOpen,comboOpen:fc2ComboOpen};
try{fc2Decorate()}catch(e){}
}
var _fc2Tries=0,_fc2Iv=setInterval(function(){
 _fc2Tries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.comboModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_fc2Iv);
  try{fc2Boot()}catch(e){console.error("fc2 boot",e)}}
 else if(_fc2Tries>200)clearInterval(_fc2Iv);
},100);
})();
