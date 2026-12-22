/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{bfDecorate()}catch(e){console.error("bfDecorate",e)}return r};

if(typeof window.syncPerPersonFees==="function"){
 var _syncFees=window.syncPerPersonFees;
 window.syncPerPersonFees=function(t){
  var r=_syncFees.apply(this,arguments);
  try{if(bfOn())bfSyncTable(t)}catch(e){console.error("bf sync",e)}
  return r};
}

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var t=tableId?(S.tables||[]).filter(function(x){return x.id===tableId})[0]:null;
 if(bfOn()&&t)try{bfSyncTable(t)}catch(e){}
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(bfOn()&&ctx==="table"&&t){
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(bfMode())<0)
    head.textContent=head.textContent+" · "+bfMode();
   var plan=bfPlan(t),heads=bfHeads(t),b=bfBase(t);
   var noteEl=document.getElementById("co-note");
   if(noteEl&&!noteEl.value){
    var p=plan.type==="pkg"?bfPkg(plan.pkgId):null;
    noteEl.value=[bfMode(),
     plan.type==="head"?"按人头 "+bfHeadTotal(t)+"人"
      :p?p.name:"单点",
     b.flavors.length?b.pot+" "+b.flavors.join("+"):"",
     b.dipOn?"蘸料x"+b.dipPeople:"",
     bfOverUnits(t)?"超时"+bfOverUnits(t)+"个30分钟":""]
     .filter(Boolean).join(" · ")}
  }
 }catch(e){console.error("bf checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isBf=bfOn()&&typeof co!=="undefined"&&co&&co.ctx==="table";
 var t=isBf?(S.tables||[]).filter(function(x){return x.id===co.tableId})[0]:null;
 var snap=t?{mode:bfMode(),heads:bfHeadTotal(t),payingHeads:bfPayingHeads(t),
  planType:bfPlan(t).type,pkgId:bfPlan(t).pkgId||"",
  base:bfBase(t).flavors.join("+"),pot:bfBase(t).pot,
  rounds:Array.isArray(t.bfRounds)?t.bfRounds.length:0,
  svcDone:bfSvc(t).filter(function(r){return r.done}).length,
  svcTotal:bfSvc(t).length,rating:t.buffetRating||"",
  care:(t.buffetCare||[]).slice()}:null;
 var before=isBf?(S.bills||[]).length:0;
 var beforeId=isBf&&S.bills[0]?S.bills[0].id:"";
 var r=_finish.apply(this,arguments);
 try{
  if(isBf&&snap&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   S.bills[0].buffet=snap;
   if(t&&!S.bills[0].tableName)S.bills[0].tableName=t.name;
   save()}
 }catch(e){console.error("bf finish",e)}
 return r};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(!bfOn())return _unsettled.apply(this,arguments);
 var r=_unsettled.apply(this,arguments);
 try{
  var s=bfSummary();
  if(r){
   var foot=document.querySelector("#modalBox .foot");
   if(foot&&!document.querySelector("#modalBox .bf-summary"))
    foot.insertAdjacentHTML("beforebegin",bfSummaryHtml());
   return r}
  if(s.pendingSvc>0||s.waiting>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">服务待办 <b>'+s.pendingSvc+' 件</b>、等位 <b>'
    +s.waiting+' 组</b>。</p>'
    +bfSummaryHtml()
    +'<p>'+(isDaily?"先处理服务待办和等位，再日结。"
      :"待办和等位会带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
 }catch(e){console.error("bf unsettled",e)}
 return r};

var _handoverModal=window.handoverModal;
window.handoverModal=function(){
 var r=_handoverModal.apply(this,arguments);
 try{
  if(bfOn()&&!document.querySelector("#modalBox .bf-summary")){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",bfSummaryHtml())}
 }catch(e){console.error("bf handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(bfOn()){
   var s=bfSummary();
   txt+="\n"+bfMode()+" "+s.orders+"单 "+s.heads+"人 人均"+money(s.perHead)
    +" "+money(s.amt)
    +"\n锅底 "+s.baseN+"锅 "+money(s.baseAmt)+" 蘸料 "+money(s.dipAmt)
    +" 套餐 "+s.pkgN+"份 "+money(s.pkgAmt)+" 超时费 "+money(s.overAmt)
    +"\n加菜 "+s.rounds+"轮 服务完成 "+s.svcDone+"/"+s.svcTotal
    +" 待办 "+s.pendingSvc+"件 等位 "+s.waiting+"组"
    +"\n退单 "+s.returns+"单 "+money(s.returnAmt)}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&b.buffet){
   var x=b.buffet;
   var extra=x.mode+" "+x.heads+"人"
    +(x.base?" · "+x.pot+" "+x.base:"")
    +(x.rounds?" · 加菜"+x.rounds+"轮":"");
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
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._bfVoidReason){
    b.voidReason=S._bfVoidReason;S._bfVoidReason="";save()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.bf-on [data-act=go][data-v=fast],body.bf-on [data-act=go][data-v=bakery]{display:none!important}"
+".bf-panel{margin-top:14px;padding:14px;border:2px solid #c9a86a;border-radius:14px;background:#fffdf6}"
+".bf-board{border:2px solid #c9a86a;background:#fffdf6}"
+".bf-sec{margin-top:14px}"
+".bf-sec>b{font-size:16px}"
+".bf-wrap{flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center}"
+".bf-add-btn{min-height:46px;font-size:15px}"
+".bf-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.BF={cfg:bfCfg,syncTable:bfSyncTable,summary:bfSummary,
 seedPlan:bfSeedPlan,seedApply:bfSeedApply,catHidden:bfCatHidden,
 heads:bfHeads,plan:bfPlan,base:bfBase,baseAmt:bfBaseAmt,
 call:bfCall,svcDone:bfSvcDone,waitSeat:bfWaitSeat,waitCall:bfWaitCall,
 waitPass:bfWaitPass,waitEta:bfWaitEta,findBills:bfFindBills,
 returnOpen:bfReturnOpen,addDish:bfAddDish};
try{bfDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("bf-on",bfOn());
  if(bfOn()&&typeof view!=="undefined"&&view==="store")bfIsolate();
 }catch(e){}
},1000);
}
var _bfTries=0,_bfIv=setInterval(function(){
 _bfTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_bfIv);
  try{bfBoot()}catch(e){console.error("bf boot",e)}}
 else if(_bfTries>200)clearInterval(_bfIv);
},100);
})();
