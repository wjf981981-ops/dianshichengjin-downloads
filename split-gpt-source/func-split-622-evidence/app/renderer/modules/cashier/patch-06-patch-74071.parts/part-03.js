function __fsc100403(__fsL100273){
__fsL100273.bill=(S.bills[0]);
__fsL100273.bill.orderType=__fsL100273.type;
__fsL100273.bill.queueLabel=__fsL100273.__up.cfLabel(__fsL100273.bill.queueNum,__fsL100273.type);
__fsL100273.bill.pickupAt=__fsL100273.pickupAt;
__fsL100273.bill.pickupLabel=__fsL100273.pickupAt?__fsL100273.__up.cfTimeLabel(__fsL100273.pickupAt):"";
__fsL100273.bill.coffeeCups=__fsL100273.__up.cfCups(__fsL100273.bill.items||[]);
__fsL100273.bill.coffeeAddonAmt=__fsL100273.__up.cfR2((__fsL100273.bill.items||[]).reduce(function(s,i){
    return s+(i.status!=="returned"?(i._addonInPrice||0)*i.qty:0)},0));
__fsL100273.q=((S.queue||[]).filter(function(x){return x.billId===__fsL100273.bill.id})[0]);
if(__fsL100273.q){__fsL100273.q.orderType=__fsL100273.type;__fsL100273.q.numLabel=__fsL100273.bill.queueLabel;
    __fsL100273.q.state="making";__fsL100273.q.createdAt=Date.now();__fsL100273.q.bizDate=today();
    __fsL100273.q.pickupAt=__fsL100273.pickupAt;__fsL100273.q.pickupLabel=__fsL100273.bill.pickupLabel;
    __fsL100273.q.itemsDetail=(__fsL100273.bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,note:i.note||""}})}
S.coffeeMemberId="";
S.coffeePickupMin=0;
save();
render();
showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · '+esc(__fsL100273.type)+'</div>'
    +'<div style="font-size:84px;font-weight:800;line-height:1.2">'
    +esc(__fsL100273.bill.queueLabel)+' 号</div>'
    +(__fsL100273.bill.pickupLabel?'<div style="font-size:19px;font-weight:700">预约取咖 '+esc(__fsL100273.bill.pickupLabel)+'</div>':"")
    +'<div style="font-size:18px">实收 '+money(__fsL100273.bill.paid)+' · '+esc(__fsL100273.bill.method||"")
    +(__fsL100273.bill.change>0?' · 找零 '+money(__fsL100273.bill.change):"")+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功")>=0
     &&mb.textContent.indexOf(__fsL100273.bill.queueLabel+" 号")>=0)closeModal()},3000);
}
function __fsc100405(__fsL100273){
if(__fsL100273.isMt&&(S.bills||[]).length>__fsL100273.before&&S.bills[0]
   &&S.bills[0].id!==__fsL100273.beforeId){var __fso100404=__fsc100403(__fsL100273);if(__fso100404&&(__fso100404.__r||__fso100404.__b||__fso100404.__c))return __fso100404;}
}
function __fsc100408(__fsL100273){
console.error("cf finish",__fsL100273.e)
}
function __fsc100410(__fsL100273){
__fsL100273.isMt=(__fsL100273.__up.cfOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast");
__fsL100273.type=(__fsL100273.isMt?__fsL100273.__up.cfType():"");__fsL100273.pickupAt=(__fsL100273.isMt?__fsL100273.__up.cfPickupAt():0);__fsL100273.before=(__fsL100273.isMt?(S.bills||[]).length:0);
__fsL100273.beforeId=(__fsL100273.isMt&&S.bills[0]?S.bills[0].id:"");
if(__fsL100273.isMt){__fsL100273.__up.cfEnsureDay();__fsL100273.__up._cfPending={type:__fsL100273.type,pickupLabel:__fsL100273.pickupAt?__fsL100273.__up.cfTimeLabel(__fsL100273.pickupAt):""}}
__fsL100273.r=(__fsL100273.__up._finish.apply(__fsL100273.__this,__fsL100273.__args));
}
function __fsc100411(__fsL100273){
try{var __fso100406=__fsc100405(__fsL100273);if(__fso100406&&(__fso100406.__r||__fso100406.__b||__fso100406.__c))return __fso100406;}catch(__fse100407){__fsL100273.e=__fse100407;var __fso100409=__fsc100408(__fsL100273);if(__fso100409&&(__fso100409.__r||__fso100409.__b||__fso100409.__c))return __fso100409;}
return {__r:1,v:(__fsL100273.r)};
}
function __fsd100402(Lup,__this,__args){var __fsL100273={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100410,__fsc100411];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsp100401(__fsL100273){return (function (){return __fsd100402(__fsL100273,this,arguments)})}
function __fsc100412(__fsL100273){
__fsL100273.CF_ADDONS_DEF=([["奶油",3],["焦糖糖浆",2],["香草糖浆",2],["榛果糖浆",2]]);
__fsL100273.CF_HIDE_VIEWS=(["biz","reserve","call","bakery"]);
__fsL100273.CF_HIDE_RE=(/桌台|桌码|等位|预订|烘焙|换货|奶茶|珍珠|椰果|布丁|芋圆|奶盖|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁/);
__fsL100273.CF_CATS=(["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"]);
__fsL100273.CF_DRINK_CATS=(["经典咖啡","奶咖","特调咖啡","非咖啡"]);
__fsL100273.CF_MILK_CATS=(["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃"]);
__fsL100273.CF_OTHER_CATS=(["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料"].concat(__fsL100273.CF_MILK_CATS));
__fsL100273._globalSearchIndex=(window.globalSearchIndex);
if(typeof __fsL100273._globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=__fsL100273._globalSearchIndex.apply(this,arguments);
  if(!__fsL100273.cfOn())return idx;
  return idx.filter(function(x){
   if(__fsL100273.CF_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   if(__fsL100273.CF_HIDE_RE.test((x.name||"")+" "+(x.sub||"")))return false;
   return true})};
__fsL100273._cfSpec=(null);
__fsL100273.CF_SEED=([
 ["经典咖啡",[["美式咖啡",15],["浓缩咖啡",12],["冷萃咖啡",18],["手冲咖啡",25]]],
 ["奶咖",[["拿铁",18],["卡布奇诺",18],["澳白",20],["摩卡",20],["焦糖玛奇朵",22]]],
 ["特调咖啡",[["椰香拿铁",18],["厚乳拿铁",18],["燕麦拿铁",20],["桂花拿铁",20],["香橙美式",16],["气泡美式",16]]],
 ["非咖啡",[["抹茶拿铁",18],["热可可",16],["柠檬气泡水",12],["鲜榨橙汁",15]]],
 ["轻食甜品",[["可颂",12],["贝果",13],["巴斯克蛋糕",22],["提拉米苏",24]]],
 ["咖啡套餐",[["咖啡可颂套餐",25],["双杯拿铁套餐",32]]]]);
}
function __fsc100413(__fsL100273){
window.cfMemInput=function(v){
 var box=document.getElementById("cfMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-cf-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};
__fsL100273._cfScreenTimer=(null);
void((document).addEventListener(("click"),__fsp100314(__fsL100273),(true)));
document.addEventListener("click",function(e){
 if(!__fsL100273.cfOn())return;
 var chip=e.target.closest?e.target.closest('[data-mact="tea-note"]'):null;
 if(chip&&chip.closest("#modalBox")){
  e.stopPropagation();e.preventDefault();
  toast("咖啡规格在订单行点「改规格」调整")}
},true);
__fsL100273._render=(window.render);
window.render=function(){var r=__fsL100273._render.apply(this,arguments);
 try{__fsL100273.cfDecorate()}catch(e){console.error("cfDecorate",e)}return r};
__fsL100273._checkoutModal=(window.checkoutModal);
void((window.checkoutModal = __fsp100390(__fsL100273)));
__fsL100273._cfPending=(null);
__fsL100273._finish=(window.finishCheckoutNow);
void((window.finishCheckoutNow = __fsp100401(__fsL100273)));
__fsL100273._fastCallHtml=(window.fastCallHtml);
}
function __fsc100414(__fsL100273){
window.fastCallHtml=function(){
 var h=__fsL100273._fastCallHtml.apply(this,arguments);
 try{if(__fsL100273.cfOn())h+=__fsL100273.cfQueuePanelHtml()}catch(e){console.error("cf call",e)}
 return h};
__fsL100273._unsettled=(window.unsettledModal);
window.unsettledModal=function(kind){
 if(__fsL100273.cfOn()){
  var s=__fsL100273.cfSummary(),u=unsettledList();
  if(s.unpicked>0||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取咖 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>。</p>'
    +__fsL100273.cfSummaryHtml()
    +'<p>'+(isDaily
      ?"日结后取咖号重置；未取咖单会转异常清单。先处理未取咖和挂单，再日结。"
      :"未取咖和挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
  return false}
 return __fsL100273._unsettled.apply(this,arguments)};
__fsL100273._handoverModal=(window.handoverModal);
window.handoverModal=function(){
 var r=__fsL100273._handoverModal.apply(this,arguments);
 try{
  if(__fsL100273.cfOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",__fsL100273.cfSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",__fsL100273.cfSummaryHtml())}}
 }catch(e){console.error("cf handover",e)}
 return r};
__fsL100273._handoverText=(window.handoverText);
window.handoverText=function(st,extra){
 var txt=__fsL100273._handoverText.apply(this,arguments);
 try{
  if(__fsL100273.cfOn()){
   var s=__fsL100273.cfSummary();
   txt+="\n咖啡堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n咖啡外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n咖啡自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n出杯 "+s.cups+"杯 规格加料金额 "+money(s.addonAmt)
    +"\n未取咖 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};
__fsL100273._receiptText=(window.receiptText);
}
function __fsc100415(__fsL100273){
window.receiptText=function(b,skipHead){
 var txt=__fsL100273._receiptText.apply(this,arguments);
 try{
  if(b&&b.queueNum&&(b.coffeeCups!=null||__fsL100273.cfOn())){
   var otype=b.orderType||(__fsL100273._cfPending?__fsL100273._cfPending.type:"");
   var label=b.queueLabel||__fsL100273.cfLabel(b.queueNum,otype);
   txt=txt.replace("取餐号："+b.queueNum+" 号",
     "取咖号："+label+" 号"+(otype?"（"+otype+"）":""))
    .replace("取餐号："+label+" 号","取咖号："+label+" 号");
   var pl=b.pickupLabel||(__fsL100273._cfPending?__fsL100273._cfPending.pickupLabel:"");
   if(pl&&txt.indexOf("预约取咖")<0)
    txt=txt.replace("取咖号："+label+" 号",
     "取咖号："+label+" 号\n预约取咖："+pl)}
 }catch(e){}
 return txt};
__fsL100273._applyVoid=(window.applyBillVoid);
}
function __fsc100416(__fsL100273){
window.applyBillVoid=function(b,sel,after){
 var r=__fsL100273._applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&b.voided&&b.queueNum){
    if(S._cfVoidReason){b.voidReason=S._cfVoidReason;S._cfVoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("cfScreen");
    if(scr)scr.innerHTML=__fsL100273.cfScreenHtml()}
  }catch(e){}
 },50);
 return r};
__fsL100273.st=(document.createElement("style"));
__fsL100273.st.textContent=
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
document.head.appendChild(__fsL100273.st);
window.CF={cfg:__fsL100273.cfCfg,type:__fsL100273.cfType,packFee:__fsL100273.cfPackFee,pending:__fsL100273.cfPending,
 summary:__fsL100273.cfSummary,ensureDay:__fsL100273.cfEnsureDay,screenOpen:__fsL100273.cfScreenOpen,
 voidOpen:__fsL100273.cfVoidOpen,specOpen:__fsL100273.cfSpecOpen,seedPlan:__fsL100273.cfSeedPlan,labelOpen:__fsL100273.cfLabelOpen,
 seedApply:__fsL100273.cfSeedApply,catHidden:__fsL100273.cfCatHidden};
try{__fsL100273.cfDecorate()}catch(e){}
}
function __fsc100417(__fsL100273){
setInterval(function(){
 try{
  document.body.classList.toggle("cf-on",__fsL100273.cfOn());
  if(__fsL100273.cfOn()&&typeof view!=="undefined"&&view==="store")__fsL100273.cfIsolate();
 }catch(e){}
},1000);
}
function __fsd100274(Lup,__this,__args){var __fsL100273={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100302,__fsc100303,__fsc100304,__fsc100305,__fsc100306,__fsc100307,__fsc100308,__fsc100309,__fsc100310,__fsc100311,__fsc100312,__fsc100313,__fsc100412,__fsc100413,__fsc100414,__fsc100415,__fsc100416,__fsc100417];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsc100418(__fsL100273){
__fsL100273.cfBoot=function cfBoot(){return __fsd100274(__fsL100273,this,arguments)};
}
function __fsc100419(__fsL100273){
"use strict";
if(window.__cf)return {__r:1,v:undefined};
window.__cf=1;
__fsL100273._cfTries=(0);__fsL100273._cfIv=(setInterval(function(){
 __fsL100273._cfTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(__fsL100273._cfIv);
  try{__fsL100273.cfBoot()}catch(e){console.error("cf boot",e)}}
 else if(__fsL100273._cfTries>200)clearInterval(__fsL100273._cfIv);
},100));
}
(function (){var __fsL100273={__this:this,__args:arguments};var __hs=[__fsc100418,__fsc100419];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}})();
