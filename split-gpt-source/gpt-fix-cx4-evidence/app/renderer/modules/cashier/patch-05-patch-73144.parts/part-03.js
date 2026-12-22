function __fsc100266(__fsL100141){
window.mtMemInput=function(v){
 var box=document.getElementById("mtMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-mt-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};
__fsL100141._mtScreenTimer=(null);
void((document).addEventListener(("click"),__fsp100175(__fsL100141),(true)));
document.addEventListener("click",function(e){
 if(!__fsL100141.mtOn())return;
 var chip=e.target.closest?e.target.closest('[data-mact="tea-note"]'):null;
 if(chip&&chip.closest("#modalBox")){
  e.stopPropagation();e.preventDefault();
  toast("奶茶规格在订单行点「改规格」调整")}
},true);
__fsL100141._render=(window.render);
window.render=function(){var r=__fsL100141._render.apply(this,arguments);
 try{__fsL100141.mtDecorate()}catch(e){console.error("mtDecorate",e)}return r};
__fsL100141._checkoutModal=(window.checkoutModal);
void((window.checkoutModal = __fsp100243(__fsL100141)));
__fsL100141._finish=(window.finishCheckoutNow);
void((window.finishCheckoutNow = __fsp100254(__fsL100141)));
__fsL100141._fastCallHtml=(window.fastCallHtml);
}
function __fsc100267(__fsL100141){
window.fastCallHtml=function(){
 var h=__fsL100141._fastCallHtml.apply(this,arguments);
 try{if(__fsL100141.mtOn())h+=__fsL100141.mtQueuePanelHtml()}catch(e){console.error("mt call",e)}
 return h};
__fsL100141._unsettled=(window.unsettledModal);
window.unsettledModal=function(kind){
 if(__fsL100141.mtOn()){
  var s=__fsL100141.mtSummary(),u=unsettledList();
  if(s.unpicked>0||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取餐 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>。</p>'
    +__fsL100141.mtSummaryHtml()
    +'<p>'+(isDaily
      ?"日结后取餐号重置；未取餐单会转异常清单。先处理未取餐和挂单，再日结。"
      :"未取餐和挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
  return false}
 return __fsL100141._unsettled.apply(this,arguments)};
__fsL100141._handoverModal=(window.handoverModal);
window.handoverModal=function(){
 var r=__fsL100141._handoverModal.apply(this,arguments);
 try{
  if(__fsL100141.mtOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",__fsL100141.mtSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",__fsL100141.mtSummaryHtml())}}
 }catch(e){console.error("mt handover",e)}
 return r};
__fsL100141._handoverText=(window.handoverText);
window.handoverText=function(st,extra){
 var txt=__fsL100141._handoverText.apply(this,arguments);
 try{
  if(__fsL100141.mtOn()){
   var s=__fsL100141.mtSummary();
   txt+="\n奶茶堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n奶茶外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n奶茶自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n出杯 "+s.cups+"杯 加料金额 "+money(s.addonAmt)
    +"\n未取餐 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};
__fsL100141._receiptText=(window.receiptText);
}
function __fsc100268(__fsL100141){
window.receiptText=function(b,skipHead){
 var txt=__fsL100141._receiptText.apply(this,arguments);
 try{
  if(b&&b.orderType&&b.queueNum){
   var label=b.queueLabel||__fsL100141.mtLabel(b.queueNum,b.orderType);
   txt=txt.replace("取餐号："+b.queueNum+" 号",
    "取餐号："+label+" 号（"+b.orderType+"）")}
 }catch(e){}
 return txt};
__fsL100141._applyVoid=(window.applyBillVoid);
}
function __fsc100269(__fsL100141){
window.applyBillVoid=function(b,sel,after){
 var r=__fsL100141._applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&b.voided&&b.queueNum){
    if(S._mtVoidReason){b.voidReason=S._mtVoidReason;S._mtVoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("mtScreen");
    if(scr)scr.innerHTML=__fsL100141.mtScreenHtml()}
  }catch(e){}
 },50);
 return r};
__fsL100141.st=(document.createElement("style"));
__fsL100141.st.textContent=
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
document.head.appendChild(__fsL100141.st);
window.MT={cfg:__fsL100141.mtCfg,type:__fsL100141.mtType,packFee:__fsL100141.mtPackFee,pending:__fsL100141.mtPending,
 summary:__fsL100141.mtSummary,ensureDay:__fsL100141.mtEnsureDay,screenOpen:__fsL100141.mtScreenOpen,
 voidOpen:__fsL100141.mtVoidOpen,specOpen:__fsL100141.mtSpecOpen,seedPlan:__fsL100141.mtSeedPlan,
 seedApply:__fsL100141.mtSeedApply,catHidden:__fsL100141.mtCatHidden};
try{__fsL100141.mtDecorate()}catch(e){}
}
function __fsc100270(__fsL100141){
setInterval(function(){
 try{
  document.body.classList.toggle("mt-on",__fsL100141.mtOn());
  if(__fsL100141.mtOn()&&typeof view!=="undefined"&&view==="store")__fsL100141.mtIsolate();
 }catch(e){}
},1000);
}
function __fsd100142(Lup,__this,__args){var __fsL100141={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100162,__fsc100163,__fsc100164,__fsc100165,__fsc100166,__fsc100167,__fsc100168,__fsc100169,__fsc100170,__fsc100171,__fsc100172,__fsc100173,__fsc100174,__fsc100265,__fsc100266,__fsc100267,__fsc100268,__fsc100269,__fsc100270];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsc100271(__fsL100141){
__fsL100141.mtBoot=function mtBoot(){return __fsd100142(__fsL100141,this,arguments)};
}
function __fsc100272(__fsL100141){
"use strict";
if(window.__mt)return {__r:1,v:undefined};
window.__mt=1;
__fsL100141._mtTries=(0);__fsL100141._mtIv=(setInterval(function(){
 __fsL100141._mtTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(__fsL100141._mtIv);
  try{__fsL100141.mtBoot()}catch(e){console.error("mt boot",e)}}
 else if(__fsL100141._mtTries>200)clearInterval(__fsL100141._mtIv);
},100));
}
(function (){var __fsL100141={__this:this,__args:arguments};var __hs=[__fsc100271,__fsc100272];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}})();
