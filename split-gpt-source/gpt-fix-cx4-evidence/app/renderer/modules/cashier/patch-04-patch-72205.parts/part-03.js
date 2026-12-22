function __fsc100126(__fsL100001){
if(__fsL100001.__up.fc2Cfg().stationPrint&&typeof enqueuePrint==="function"){
    __fsL100001.bySt=({});
    (__fsL100001.bill.items||[]).filter(function(i){return i.status!=="returned"})
     .forEach(function(i){
      if(i.children&&i.children.length)
       i.children.forEach(function(ch){
        var st=ch.station||"厨房";
        (__fsL100001.bySt[st]=__fsL100001.bySt[st]||[]).push(ch.name+" x"+(ch.qty*i.qty))});
      else{var st2=__fsL100001.__up.fc2StationOf(dishById(i.dishId));
       (__fsL100001.bySt[st2]=__fsL100001.bySt[st2]||[]).push(i.name+" x"+i.qty)}});
    Object.keys(__fsL100001.bySt).forEach(function(st){
     enqueuePrint("制作单 "+__fsL100001.bill.queueLabel+"号·"+st,
      "制作单 · "+st+"\n取餐号："+__fsL100001.bill.queueLabel+" 号（"+__fsL100001.type+"）\n"+nowT()
      +"\n------------------------------\n"+__fsL100001.bySt[st].join("\n")
      +"\n------------------------------","厨房","")})}
S.fastMemberId="";
__fsL100001.__up._fc2StripClosed=false;
__fsL100001.__up._fc2CoShownCart=null;
save();
render();
showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · '+esc(__fsL100001.type)+'</div>'
    +'<div style="font-size:84px;font-weight:800;line-height:1.2">'
    +esc(__fsL100001.bill.queueLabel)+' 号</div>'
    +'<div style="font-size:18px">实收 '+money(__fsL100001.bill.paid)+' · '+esc(__fsL100001.bill.method||"")
    +(__fsL100001.bill.change>0?' · 找零 '+money(__fsL100001.bill.change):"")+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功")>=0
     &&mb.textContent.indexOf(__fsL100001.bill.queueLabel+" 号")>=0)closeModal()},3000);
}
function __fsc100128(__fsL100001){
if(__fsL100001.isFast&&(S.bills||[]).length>__fsL100001.before&&S.bills[0]
   &&S.bills[0].id!==__fsL100001.beforeId){var __fso100127=__fsc100125(__fsL100001);if(!__fso100127)__fso100127=__fsc100126(__fsL100001);if(__fso100127&&(__fso100127.__r||__fso100127.__b||__fso100127.__c))return __fso100127;}
}
function __fsc100131(__fsL100001){
console.error("fc2 finish",__fsL100001.e)
}
function __fsc100133(__fsL100001){
__fsL100001.isFast=(__fsL100001.__up.fc2On()&&typeof co!=="undefined"&&co&&co.ctx==="fast");
__fsL100001.type=(__fsL100001.isFast?__fsL100001.__up.fc2Type():"");__fsL100001.before=(__fsL100001.isFast?(S.bills||[]).length:0);
__fsL100001.beforeId=(__fsL100001.isFast&&S.bills[0]?S.bills[0].id:"");
if(__fsL100001.isFast)__fsL100001.__up.fc2EnsureDay();
__fsL100001.r=(__fsL100001.__up._finish.apply(__fsL100001.__this,__fsL100001.__args));
}
function __fsc100134(__fsL100001){
try{var __fso100129=__fsc100128(__fsL100001);if(__fso100129&&(__fso100129.__r||__fso100129.__b||__fso100129.__c))return __fso100129;}catch(__fse100130){__fsL100001.e=__fse100130;var __fso100132=__fsc100131(__fsL100001);if(__fso100132&&(__fso100132.__r||__fso100132.__b||__fso100132.__c))return __fso100132;}
return {__r:1,v:(__fsL100001.r)};
}
function __fsd100124(Lup,__this,__args){var __fsL100001={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100133,__fsc100134];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsp100123(__fsL100001){return (function (){return __fsd100124(__fsL100001,this,arguments)})}
function __fsc100135(__fsL100001){
__fsL100001._fc2StripClosed=(false);__fsL100001._fc2CoShownCart=(null);
__fsL100001._fc2Combo=(null);
window.fc2MemInput=function(v){
 var box=document.getElementById("fc2MemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-fc2-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};
__fsL100001._fc2ScreenTimer=(null);
void((document).addEventListener(("click"),__fsp100035(__fsL100001),(true)));
__fsL100001._render=(window.render);
window.render=function(){var r=__fsL100001._render.apply(this,arguments);
 try{__fsL100001.fc2Decorate()}catch(e){console.error("fc2Decorate",e)}return r};
__fsL100001._comboModal=(window.comboModal);
window.comboModal=function(d,ctx){
 if(__fsL100001.fc2On()&&ctx==="fast"){
  if(__fsL100001.fc2ComboGroups(d).length)__fsL100001.fc2ComboOpen(d);
  else __fsL100001.fc2ComboLegacy(d);
  return}
 return __fsL100001._comboModal.apply(this,arguments)};
__fsL100001._checkoutModal=(window.checkoutModal);
void((window.checkoutModal = __fsp100112(__fsL100001)));
__fsL100001._finish=(window.finishCheckoutNow);
void((window.finishCheckoutNow = __fsp100123(__fsL100001)));
__fsL100001._fastCallHtml=(window.fastCallHtml);
}
function __fsc100136(__fsL100001){
window.fastCallHtml=function(){
 var h=__fsL100001._fastCallHtml.apply(this,arguments);
 try{if(__fsL100001.fc2On())h+=__fsL100001.fc2QueuePanelHtml()}catch(e){console.error("fc2 call",e)}
 return h};
__fsL100001._unsettled=(window.unsettledModal);
window.unsettledModal=function(kind){
 if(__fsL100001.fc2On()){
  var s=__fsL100001.fc2FastSummary(),u=unsettledList();
  if(s.unpicked>0||u.busy.length||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取餐 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>'
    +(u.busy.length?'、未结桌台 <b>'+u.busy.length+' 桌</b>':"")+'。</p>'
    +__fsL100001.fc2SummaryHtml()
    +'<p>'+(isDaily
      ?"日结后取餐号重置；未取餐单会转异常清单。先处理未取餐和挂单，再日结。"
      :"未取餐和挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
  return false}
 return __fsL100001._unsettled.apply(this,arguments)};
__fsL100001._handoverModal=(window.handoverModal);
window.handoverModal=function(){
 var r=__fsL100001._handoverModal.apply(this,arguments);
 try{
  if(__fsL100001.fc2On()){
   var foot=document.querySelector("#modalBox .foot");
   if(foot)foot.insertAdjacentHTML("beforebegin",__fsL100001.fc2SummaryHtml())}
 }catch(e){console.error("fc2 handover",e)}
 return r};
__fsL100001._handoverText=(window.handoverText);
window.handoverText=function(st,extra){
 var txt=__fsL100001._handoverText.apply(this,arguments);
 try{
  if(__fsL100001.fc2On()){
   var s=__fsL100001.fc2FastSummary();
   txt+="\n快餐堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n快餐外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n快餐自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n加购 "+s.addN+"单 "+money(s.addAmt)+"（加购率 "+s.addRate+"%）"
    +"\n未取餐 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};
__fsL100001._receiptText=(window.receiptText);
}
function __fsc100137(__fsL100001){
window.receiptText=function(b,skipHead){
 var txt=__fsL100001._receiptText.apply(this,arguments);
 try{
  if(b&&b.orderType&&b.queueNum){
   var label=b.queueLabel||__fsL100001.fc2Label(b.queueNum,b.orderType);
   txt=txt.replace("取餐号："+b.queueNum+" 号",
    "取餐号："+label+" 号（"+b.orderType+"）")}
 }catch(e){}
 return txt};
__fsL100001._applyVoid=(window.applyBillVoid);
}
function __fsc100138(__fsL100001){
window.applyBillVoid=function(b,sel,after){
 var r=__fsL100001._applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&b.voided&&b.queueNum){
    if(S._fc2VoidReason){b.voidReason=S._fc2VoidReason;S._fc2VoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("fc2Screen");
    if(scr)scr.innerHTML=__fsL100001.fc2ScreenHtml()}
  }catch(e){}
 },50);
 return r};
__fsL100001.st=(document.createElement("style"));
__fsL100001.st.textContent=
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
document.head.appendChild(__fsL100001.st);
window.FC2={cfg:__fsL100001.fc2Cfg,type:__fsL100001.fc2Type,packFee:__fsL100001.fc2PackFee,pool:__fsL100001.fc2AddOnPool,
 pending:__fsL100001.fc2Pending,summary:__fsL100001.fc2FastSummary,ensureDay:__fsL100001.fc2EnsureDay,
 screenOpen:__fsL100001.fc2ScreenOpen,voidOpen:__fsL100001.fc2VoidOpen,comboOpen:__fsL100001.fc2ComboOpen};
try{__fsL100001.fc2Decorate()}catch(e){}
}
function __fsd100002(Lup,__this,__args){var __fsL100001={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100024,__fsc100025,__fsc100026,__fsc100027,__fsc100028,__fsc100029,__fsc100030,__fsc100031,__fsc100032,__fsc100033,__fsc100034,__fsc100135,__fsc100136,__fsc100137,__fsc100138];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsc100139(__fsL100001){
__fsL100001.fc2Boot=function fc2Boot(){return __fsd100002(__fsL100001,this,arguments)};
}
function __fsc100140(__fsL100001){
"use strict";
if(window.__fc2)return {__r:1,v:undefined};
window.__fc2=1;
__fsL100001._fc2Tries=(0);__fsL100001._fc2Iv=(setInterval(function(){
 __fsL100001._fc2Tries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.comboModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(__fsL100001._fc2Iv);
  try{__fsL100001.fc2Boot()}catch(e){console.error("fc2 boot",e)}}
 else if(__fsL100001._fc2Tries>200)clearInterval(__fsL100001._fc2Iv);
},100));
}
(function (){var __fsL100001={__this:this,__args:arguments};var __hs=[__fsc100139,__fsc100140];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}})();
