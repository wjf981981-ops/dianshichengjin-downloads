function __fsc100553(__fsL100420){
console.error("rt checkout",__fsL100420.e)
}
function __fsc100555(__fsL100420){
__fsL100420.r=(__fsL100420.__up._checkoutModal.apply(__fsL100420.__this,__fsL100420.__args));
try{var __fso100551=__fsc100550(__fsL100420);if(__fso100551&&(__fso100551.__r||__fso100551.__b||__fso100551.__c))return __fso100551;}catch(__fse100552){__fsL100420.e=__fse100552;var __fso100554=__fsc100553(__fsL100420);if(__fso100554&&(__fso100554.__r||__fso100554.__b||__fso100554.__c))return __fso100554;}
return {__r:1,v:(__fsL100420.r)};
}
function __fsd100546(Lup,__this,__args,order,ctx,label,deposit,tableId,holdId){var __fsL100420={__up:Lup,__this:__this,__args:__args};__fsL100420.order=order;__fsL100420.ctx=ctx;__fsL100420.label=label;__fsL100420.deposit=deposit;__fsL100420.tableId=tableId;__fsL100420.holdId=holdId;var __hs=[__fsc100555];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsp100545(__fsL100420){return (function (order,ctx,label,deposit,tableId,holdId){return __fsd100546(__fsL100420,this,arguments,order,ctx,label,deposit,tableId,holdId)})}
function __fsc100558(__fsL100420){
__fsL100420.bill=(S.bills[0]);__fsL100420.bags=(__fsL100420.__up.rtBags(__fsL100420.bill.items||[]));
__fsL100420.bill.retail={items:__fsL100420.__up.rtCount(__fsL100420.bill.items||[]),bags:__fsL100420.bags.n,bagAmt:__fsL100420.bags.amt,
    heated:__fsL100420.__up.rtHeated(__fsL100420.bill.items||[]),
    memberId:__fsL100420.bill.memberId||"",
    promoName:__fsL100420.bill.promoName||"",promoOff:__fsL100420.bill.promoOff||0,
    priceChanges:__fsL100420.__up.rtPriceChanges(__fsL100420.bill.items||[]).map(function(i){
     return{name:i.name,qty:i.qty,from:i.retailPriceChange.from,
      to:i.retailPriceChange.to,reason:i.retailPriceChange.reason,
      by:i.retailPriceChange.by||""}})};
S.queue=(S.queue||[]).filter(function(q){return q.billId!==__fsL100420.bill.id});
delete __fsL100420.bill.queueNum;
S.retailMemberId="";
S.retailPromoId="";
save();
render();
showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · 零售</div>'
    +'<div style="font-size:64px;font-weight:800;line-height:1.2">'
    +money(__fsL100420.bill.paid)+'</div>'
    +'<div style="font-size:18px">'+__fsL100420.bill.retail.items+' 件'
    +(__fsL100420.bags.n?' · 购物袋 '+__fsL100420.bags.n+' 个':"")
    +(__fsL100420.bill.promoOff>0?' · 促销 -'+money(__fsL100420.bill.promoOff):"")
    +' · '+esc(__fsL100420.bill.method||"")
    +(__fsL100420.bill.change>0?' · 找零 '+money(__fsL100420.bill.change):"")+'</div>'
    +'<div class="muted" style="margin-top:6px">'+esc(__fsL100420.bill.id)+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功 · 零售")>=0)closeModal()},3000);
}
function __fsc100560(__fsL100420){
if(__fsL100420.isRt&&(S.bills||[]).length>__fsL100420.before&&S.bills[0]
   &&S.bills[0].id!==__fsL100420.beforeId){var __fso100559=__fsc100558(__fsL100420);if(__fso100559&&(__fso100559.__r||__fso100559.__b||__fso100559.__c))return __fso100559;}
}
function __fsc100563(__fsL100420){
console.error("rt finish",__fsL100420.e)
}
function __fsc100565(__fsL100420){
__fsL100420.isRt=(__fsL100420.__up.rtOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast");
__fsL100420.before=(__fsL100420.isRt?(S.bills||[]).length:0);
__fsL100420.beforeId=(__fsL100420.isRt&&S.bills[0]?S.bills[0].id:"");
__fsL100420.r=(__fsL100420.__up._finish.apply(__fsL100420.__this,__fsL100420.__args));
}
function __fsc100566(__fsL100420){
try{var __fso100561=__fsc100560(__fsL100420);if(__fso100561&&(__fso100561.__r||__fso100561.__b||__fso100561.__c))return __fso100561;}catch(__fse100562){__fsL100420.e=__fse100562;var __fso100564=__fsc100563(__fsL100420);if(__fso100564&&(__fso100564.__r||__fso100564.__b||__fso100564.__c))return __fso100564;}
return {__r:1,v:(__fsL100420.r)};
}
function __fsd100557(Lup,__this,__args){var __fsL100420={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100565,__fsc100566];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsp100556(__fsL100420){return (function (){return __fsd100557(__fsL100420,this,arguments)})}
function __fsc100567(__fsL100420){
__fsL100420.RT_HIDE_VIEWS=(["biz","reserve","call","bakery","delivery"]);
__fsL100420.RT_HIDE_RE=(/桌台|桌码|等位|预订|烘焙|厨房|后厨|KDS|出餐|叫号|取餐|奶茶|珍珠|椰果|布丁|芋圆|奶盖|咖啡|拿铁|美式|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁|堂食|外带|打包费|餐具费|服务费/);
__fsL100420.RT_CATS=(["饮料酒水","零食糖果","方便食品","熟食便当","面包甜品","冷藏冷冻","日用百货","称重生鲜"]);
__fsL100420.RT_MILK_CATS=(["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃"]);
__fsL100420.RT_COFFEE_CATS=(["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"]);
__fsL100420.RT_OTHER_CATS=(["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料","串类"]
 .concat(__fsL100420.RT_MILK_CATS,__fsL100420.RT_COFFEE_CATS));
__fsL100420._globalSearchIndex=(window.globalSearchIndex);
if(typeof __fsL100420._globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=__fsL100420._globalSearchIndex.apply(this,arguments);
  if(!__fsL100420.rtOn())return idx;
  return idx.filter(function(x){
   if(__fsL100420.RT_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   var s=(x.name||"")+" "+(x.sub||"");
   if(/换货/.test(s))return true;
   if(__fsL100420.RT_HIDE_RE.test(s))return false;
   return true})};
__fsL100420.RT_SEED=([
 ["饮料酒水",[["矿泉水 550ml",2,"RT690001"],["可乐 330ml",3.5,"RT690002"],
  ["橙汁 450ml",5,"RT690003"],["乌龙茶 500ml",5,"RT690004"],
  ["纯牛奶 250ml",4,"RT690005"],["啤酒 500ml",6,"RT690006"]]],
 ["零食糖果",[["薯片 原味",6,"RT690101"],["巧克力",8,"RT690102"],
  ["口香糖",3,"RT690103"],["坚果小包",9.9,"RT690104"],["饼干",5.5,"RT690105"]]],
 ["方便食品",[["方便面 红烧味",4.5,"RT690201"],["自热米饭",15,"RT690202"],
  ["火腿肠",2,"RT690203"],["卤蛋",2.5,"RT690204"]]],
 ["熟食便当",[["饭团 金枪鱼",7,"RT690301"],["三明治",9,"RT690302"],
  ["便当 鸡排饭",16,"RT690303"],["关东煮",12,"RT690304"]]],
 ["面包甜品",[["吐司面包",8,"RT690401"],["蛋糕卷",10,"RT690402"],
  ["酸奶 100g",4.5,"RT690403"]]],
 ["冷藏冷冻",[["冰淇淋",6,"RT690501"],["速冻水饺",14,"RT690502"],
  ["冷藏果汁",7,"RT690503"]]],
 ["日用百货",[["纸巾",3,"RT690601"],["湿巾",5,"RT690602"],
  ["一次性雨衣",10,"RT690603"],["电池 5号",8,"RT690604"],
  ["购物袋",0.5,"RT690605"]]],
 ["称重生鲜",[["香蕉",4.5,"10001",1],["苹果",6.8,"10002",1],
  ["西红柿",3.8,"10003",1],["散装糖果",19.8,"10004",1]]]]);
}
function __fsc100568(__fsL100420){
window.rtMemInput=function(v){
 var box=document.getElementById("rtMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-rt-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};
__fsL100420._rtLine=(null);
__fsL100420._rtExchange=(null);
void((document).addEventListener(("click"),__fsp100456(__fsL100420),(true)));
}
function __fsc100569(__fsL100420){
document.addEventListener("keydown",function(e){
 if(!__fsL100420.rtOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="rt-scan"){
  e.preventDefault();e.stopPropagation();
  var v=e.target.value;e.target.value="";__fsL100420.rtScanAdd(v)}
 else if(e.target.id==="rt-ret-q"){
  e.preventDefault();
  document.getElementById("rtRetRes").innerHTML
   =__fsL100420.rtBillRowsHtml(__fsL100420.rtFindBills(e.target.value),"return")}
 else if(e.target.id==="rt-ex-q"){
  e.preventDefault();
  document.getElementById("rtExRes").innerHTML
   =__fsL100420.rtBillRowsHtml(__fsL100420.rtFindBills(e.target.value),"exchange")}
 else if(e.target.id==="rt-ex-new-q"){
  e.preventDefault();__fsL100420.rtExchangeNewSearch()}
},true);
__fsL100420._render=(window.render);
window.render=function(){var r=__fsL100420._render.apply(this,arguments);
 try{__fsL100420.rtDecorate()}catch(e){console.error("rtDecorate",e)}return r};
__fsL100420._checkoutModal=(window.checkoutModal);
void((window.checkoutModal = __fsp100545(__fsL100420)));
__fsL100420._finish=(window.finishCheckoutNow);
void((window.finishCheckoutNow = __fsp100556(__fsL100420)));
__fsL100420._unsettled=(window.unsettledModal);
window.unsettledModal=function(kind){
 if(__fsL100420.rtOn()){
  var s=__fsL100420.rtSummary();
  if(s.holds>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">挂单 <b>'+s.holds+' 单</b>。</p>'
    +__fsL100420.rtSummaryHtml()
    +'<p>'+(isDaily
      ?"先处理挂单，再日结。"
      :"挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
  return false}
 return __fsL100420._unsettled.apply(this,arguments)};
__fsL100420._handoverModal=(window.handoverModal);
}
function __fsc100570(__fsL100420){
window.handoverModal=function(){
 var r=__fsL100420._handoverModal.apply(this,arguments);
 try{
  if(__fsL100420.rtOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",__fsL100420.rtSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",__fsL100420.rtSummaryHtml())}}
 }catch(e){console.error("rt handover",e)}
 return r};
__fsL100420._handoverText=(window.handoverText);
window.handoverText=function(st,extra){
 var txt=__fsL100420._handoverText.apply(this,arguments);
 try{
  if(__fsL100420.rtOn()){
   var s=__fsL100420.rtSummary();
   txt+="\n零售 "+s.orders+"单 "+s.items+"件 "+money(s.amt)
    +"\n会员单 "+s.memberOrders+"单 促销抵扣 "+money(s.promoOff)
    +"\n购物袋 "+s.bags+"个 "+money(s.bagAmt)
    +" 加热 "+s.heated+"件 改价 "+s.priceChg+"次"
    +"\n退货 "+s.returns+"单 "+money(s.returnAmt)
    +" 换货 "+s.exchanges+"笔 差价 "+money(s.exchangeDiff)
    +" 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};
__fsL100420._receiptText=(window.receiptText);
}
function __fsc100571(__fsL100420){
window.receiptText=function(b,skipHead){
 var txt=__fsL100420._receiptText.apply(this,arguments);
 try{
  if(b&&(b.retail||__fsL100420.rtOn())){
   txt=txt.split("\n").filter(function(l){
    return !/取餐号|取货号|桌台:|堂食|外带/.test(l)}).join("\n");
   var bags=__fsL100420.rtBags(b.items||[]);
   var extra="零售 "+__fsL100420.rtCount(b.items||[])+" 件"
    +(bags.n?" · 购物袋 "+bags.n+" 个":"")
    +(__fsL100420.rtHeated(b.items||[])?" · 加热 "+__fsL100420.rtHeated(b.items||[])+" 件":"");
   if(txt.indexOf(extra)<0)txt=txt.replace(/\n(?=[^\n]*$)/,"\n"+extra+"\n");
   if(b.voidReason&&txt.indexOf("退货原因")<0)
    txt+="\n退货原因："+b.voidReason}
 }catch(e){}
 return txt};
__fsL100420._applyVoid=(window.applyBillVoid);
}
function __fsc100572(__fsL100420){
window.applyBillVoid=function(b,sel,after){
 var r=__fsL100420._applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._rtVoidReason){
    b.voidReason=S._rtVoidReason;S._rtVoidReason="";save()}
  }catch(e){}
 },50);
 return r};
__fsL100420.st=(document.createElement("style"));
__fsL100420.st.textContent=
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
document.head.appendChild(__fsL100420.st);
window.RT={cfg:__fsL100420.rtCfg,scanAdd:__fsL100420.rtScanAdd,summary:__fsL100420.rtSummary,
 seedPlan:__fsL100420.rtSeedPlan,seedApply:__fsL100420.rtSeedApply,catHidden:__fsL100420.rtCatHidden,
 canPrice:__fsL100420.rtCanPrice,promoBest:__fsL100420.rtPromoBest,findBills:__fsL100420.rtFindBills,
 returnOpen:__fsL100420.rtReturnOpen,exchangeOpen:__fsL100420.rtExchangeOpen,bagAdd:__fsL100420.rtBagAdd};
try{__fsL100420.rtDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("rt-on",__fsL100420.rtOn());
  if(__fsL100420.rtOn()&&typeof view!=="undefined"&&view==="store")__fsL100420.rtIsolate();
 }catch(e){}
},1000);
}
function __fsd100421(Lup,__this,__args){var __fsL100420={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100443,__fsc100444,__fsc100445,__fsc100446,__fsc100447,__fsc100448,__fsc100449,__fsc100450,__fsc100451,__fsc100452,__fsc100453,__fsc100454,__fsc100455,__fsc100567,__fsc100568,__fsc100569,__fsc100570,__fsc100571,__fsc100572];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsc100573(__fsL100420){
__fsL100420.rtBoot=function rtBoot(){return __fsd100421(__fsL100420,this,arguments)};
}
function __fsc100574(__fsL100420){
"use strict";
if(window.__rt)return {__r:1,v:undefined};
window.__rt=1;
__fsL100420._rtTries=(0);__fsL100420._rtIv=(setInterval(function(){
 __fsL100420._rtTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(__fsL100420._rtIv);
  try{__fsL100420.rtBoot()}catch(e){console.error("rt boot",e)}}
 else if(__fsL100420._rtTries>200)clearInterval(__fsL100420._rtIv);
},100));
}
(function (){var __fsL100420={__this:this,__args:arguments};var __hs=[__fsc100573,__fsc100574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}})();
