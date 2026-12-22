function __fsc100684(__fsL100575){
if(__fsL100575.a==="wait-care"){var __fso100637=__fsc100636(__fsL100575);if(__fso100637&&(__fso100637.__r||__fso100637.__b||__fso100637.__c))return __fso100637;}else{var __fso100683=__fsc100682(__fsL100575);if(__fso100683&&(__fso100683.__r||__fso100683.__b||__fso100683.__c))return __fso100683;}
}
function __fsc100686(__fsL100575){
if(__fsL100575.a==="wait-seat"){var __fso100635=__fsc100634(__fsL100575);if(__fso100635&&(__fso100635.__r||__fso100635.__b||__fso100635.__c))return __fso100635;}else{var __fso100685=__fsc100684(__fsL100575);if(__fso100685&&(__fso100685.__r||__fso100685.__b||__fso100685.__c))return __fso100685;}
}
function __fsc100688(__fsL100575){
if(__fsL100575.a==="wait-pass"){var __fso100633=__fsc100632(__fsL100575);if(__fso100633&&(__fso100633.__r||__fso100633.__b||__fso100633.__c))return __fso100633;}else{var __fso100687=__fsc100686(__fsL100575);if(__fso100687&&(__fso100687.__r||__fso100687.__b||__fso100687.__c))return __fso100687;}
}
function __fsc100690(__fsL100575){
if(__fsL100575.a==="wait-call"){var __fso100631=__fsc100630(__fsL100575);if(__fso100631&&(__fso100631.__r||__fso100631.__b||__fso100631.__c))return __fso100631;}else{var __fso100689=__fsc100688(__fsL100575);if(__fso100689&&(__fso100689.__r||__fso100689.__b||__fso100689.__c))return __fso100689;}
}
function __fsc100692(__fsL100575){
if(__fsL100575.a==="return-all"){var __fso100629=__fsc100628(__fsL100575);if(__fso100629&&(__fso100629.__r||__fso100629.__b||__fso100629.__c))return __fso100629;}else{var __fso100691=__fsc100690(__fsL100575);if(__fso100691&&(__fso100691.__r||__fso100691.__b||__fso100691.__c))return __fso100691;}
}
function __fsc100694(__fsL100575){
if(__fsL100575.a==="return-search"){var __fso100627=__fsc100626(__fsL100575);if(__fso100627&&(__fso100627.__r||__fso100627.__b||__fso100627.__c))return __fso100627;}else{var __fso100693=__fsc100692(__fsL100575);if(__fso100693&&(__fso100693.__r||__fso100693.__b||__fso100693.__c))return __fso100693;}
}
function __fsc100696(__fsL100575){
if(__fsL100575.a==="return-open"){var __fso100625=__fsc100624(__fsL100575);if(__fso100625&&(__fso100625.__r||__fso100625.__b||__fso100625.__c))return __fso100625;}else{var __fso100695=__fsc100694(__fsL100575);if(__fso100695&&(__fso100695.__r||__fso100695.__b||__fso100695.__c))return __fso100695;}
}
function __fsc100698(__fsL100575){
if(__fsL100575.a==="seed-apply"){var __fso100623=__fsc100622(__fsL100575);if(__fso100623&&(__fso100623.__r||__fso100623.__b||__fso100623.__c))return __fso100623;}else{var __fso100697=__fsc100696(__fsL100575);if(__fso100697&&(__fso100697.__r||__fso100697.__b||__fso100697.__c))return __fso100697;}
}
function __fsc100700(__fsL100575){
if(!__fsL100575.__up.bfOn())return {__r:1,v:undefined};
__fsL100575.actEl=(__fsL100575.e.target.closest?__fsL100575.e.target.closest("[data-act]"):null);
__fsL100575.act=(__fsL100575.actEl?__fsL100575.actEl.getAttribute("data-act"):"");
}
function __fsc100701(__fsL100575){
if(__fsL100575.act==="send-order"){
  __fsL100575.t0=(__fsL100575.__up.bfTable());
  if(__fsL100575.t0){
   __fsL100575.news=((__fsL100575.t0.order||[]).filter(function(i){return i.status==="new"&&!i.bfBill&&!i.bfBase&&!i.bfDip}));
   if(__fsL100575.news.length){
    __fsL100575.snap=({tid:__fsL100575.t0.id,keys:__fsL100575.news.map(function(i){return i.key}),
     items:__fsL100575.news.map(function(i){return i.name+"x"+i.qty}).join("、"),
     amt:__fsL100575.__up.bfR2(__fsL100575.news.reduce(function(s,i){return s+i.price*i.qty},0))});
    setTimeout(function(){
     var tt=(S.tables||[]).filter(function(x){return x.id===__fsL100575.snap.tid})[0];
     if(!tt)return;
     var sent=tt.order.filter(function(i){
      return __fsL100575.snap.keys.indexOf(i.key)>=0&&i.status==="sent"});
     if(sent.length){
      if(!Array.isArray(tt.bfRounds))tt.bfRounds=[];
      tt.bfRounds.push({n:tt.bfRounds.length+1,at:nowT(),
       items:__fsL100575.snap.items,amt:__fsL100575.snap.amt});
      save()}},0)}}}
__fsL100575.el=(__fsL100575.e.target.closest?__fsL100575.e.target.closest("[data-bf-act]"):null);
}
function __fsc100702(__fsL100575){
if(!__fsL100575.el)return {__r:1,v:undefined};
__fsL100575.a=(__fsL100575.el.getAttribute("data-bf-act"));
__fsL100575.e.stopPropagation();
__fsL100575.e.preventDefault();
__fsL100575.t=(__fsL100575.__up.bfTable());
if(__fsL100575.a==="seed-open"){var __fso100621=__fsc100620(__fsL100575);if(__fso100621&&(__fso100621.__r||__fso100621.__b||__fso100621.__c))return __fso100621;}else{var __fso100699=__fsc100698(__fsL100575);if(__fso100699&&(__fso100699.__r||__fso100699.__b||__fso100699.__c))return __fso100699;}
}
function __fsd100619(Lup,__this,__args,e){var __fsL100575={__up:Lup,__this:__this,__args:__args};__fsL100575.e=e;var __hs=[__fsc100700,__fsc100701,__fsc100702];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsp100618(__fsL100575){return (function (e){return __fsd100619(__fsL100575,this,arguments,e)})}
function __fsc100705(__fsL100575){
__fsL100575.isBf=(__fsL100575.__up.bfOn()&&typeof co!=="undefined"&&co&&co.ctx==="table");
__fsL100575.t=(__fsL100575.isBf?(S.tables||[]).filter(function(x){return x.id===co.tableId})[0]:null);
__fsL100575.snap=(__fsL100575.t?{mode:__fsL100575.__up.bfMode(),heads:__fsL100575.__up.bfHeadTotal(__fsL100575.t),payingHeads:__fsL100575.__up.bfPayingHeads(__fsL100575.t),
  planType:__fsL100575.__up.bfPlan(__fsL100575.t).type,pkgId:__fsL100575.__up.bfPlan(__fsL100575.t).pkgId||"",
  base:__fsL100575.__up.bfBase(__fsL100575.t).flavors.join("+"),pot:__fsL100575.__up.bfBase(__fsL100575.t).pot,
  rounds:Array.isArray(__fsL100575.t.bfRounds)?__fsL100575.t.bfRounds.length:0,
  svcDone:__fsL100575.__up.bfSvc(__fsL100575.t).filter(function(r){return r.done}).length,
  svcTotal:__fsL100575.__up.bfSvc(__fsL100575.t).length,rating:__fsL100575.t.buffetRating||"",
  care:(__fsL100575.t.buffetCare||[]).slice()}:null);
__fsL100575.before=(__fsL100575.isBf?(S.bills||[]).length:0);
__fsL100575.beforeId=(__fsL100575.isBf&&S.bills[0]?S.bills[0].id:"");
__fsL100575.r=(__fsL100575.__up._finish.apply(__fsL100575.__this,__fsL100575.__args));
}
function __fsc100706(__fsL100575){
try{
  if(__fsL100575.isBf&&__fsL100575.snap&&(S.bills||[]).length>__fsL100575.before&&S.bills[0]
   &&S.bills[0].id!==__fsL100575.beforeId){
   S.bills[0].buffet=__fsL100575.snap;
   if(__fsL100575.t&&!S.bills[0].tableName)S.bills[0].tableName=__fsL100575.t.name;
   save()}
 }catch(e){console.error("bf finish",e)}
return {__r:1,v:(__fsL100575.r)};
}
function __fsd100704(Lup,__this,__args){var __fsL100575={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100705,__fsc100706];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsp100703(__fsL100575){return (function (){return __fsd100704(__fsL100575,this,arguments)})}
function __fsc100707(__fsL100575){
__fsL100575.BF_PKGS_DEF=([
 {id:"bf-pkg-lunch",name:"午市自助套餐",price:78,per:"person",people:1,desc:"午市按人"},
 {id:"bf-pkg-dinner",name:"晚市自助套餐",price:98,per:"person",people:1,desc:"晚市按人"},
 {id:"bf-pkg-duo",name:"双人火锅套餐",price:168,per:"table",people:2,desc:"整桌2人"},
 {id:"bf-pkg-quad",name:"四人火锅套餐",price:298,per:"table",people:4,desc:"整桌4人"}]);
__fsL100575.BF_BASES=([["清汤锅",38],["麻辣锅",48],["番茄锅",42],["菌汤锅",45],
 ["酸辣锅",45],["骨汤锅",42],["冬阴功锅",48],["寿喜烧锅",45]]);
__fsL100575.BF_POTS=([["单锅",1],["鸳鸯锅",2],["三拼锅",3],["四宫格",4]]);
__fsL100575.BF_BILL_KEYS=(["bf-head-adult","bf-head-child","bf-head-senior","bf-head-free","bf-pkg"]);
__fsL100575.BF_HIDE_VIEWS=(["fast","bakery"]);
__fsL100575.BF_HIDE_RE=(/快餐|叫号取餐|取餐号|奶茶|珍珠|椰果|芋圆|奶盖|咖啡|拿铁|美式|零售|称重条码|扫码入单|烘焙|面包蛋糕|存酒|开瓶费|串类|烧烤/);
__fsL100575.BF_CATS=(["涮肉","海鲜水产","丸滑","菌菇蔬菜","豆制品","主食小吃","饮品甜品","套餐"]);
__fsL100575.BF_OTHER_CATS=(["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃",
 "经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐",
 "饮料酒水","零食糖果","方便食品","熟食便当","面包甜品","冷藏冷冻","日用百货","称重生鲜",
 "烘焙","面包蛋糕","零售","串类","人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食"]);
__fsL100575.BF_CN_CATS=(["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","酒水","锅底","蘸料"]);
__fsL100575._globalSearchIndex=(window.globalSearchIndex);
if(typeof __fsL100575._globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=__fsL100575._globalSearchIndex.apply(this,arguments);
  if(!__fsL100575.bfOn())return idx;
  return idx.filter(function(x){
   if(__fsL100575.BF_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   var s=(x.name||"")+" "+(x.sub||"");
   if(/等位|预订|锅底|自助|套餐|蘸料/.test(s))return true;
   if(__fsL100575.BF_HIDE_RE.test(s))return false;
   return true})};
__fsL100575.BF_SEED=([
 ["涮肉",[["肥牛卷",38],["羊肉卷",36],["五花肉片",28],["乌鸡卷",32],["毛肚",42],["鸭肠",32]]],
 ["海鲜水产",[["虾滑",36],["基围虾",48],["鱿鱼须",32],["巴沙鱼片",28]]],
 ["丸滑",[["牛肉丸",26],["鱼丸",22],["蟹柳",24],["午餐肉",22]]],
 ["菌菇蔬菜",[["菌菇拼盘",28],["蔬菜拼盘",22],["娃娃菜",12],["土豆片",10],["藕片",12],["金针菇",14]]],
 ["豆制品",[["老豆腐",10],["油豆皮",12],["腐竹",14],["冻豆腐",10]]],
 ["主食小吃",[["手工面",12],["年糕",12],["小酥肉",26],["红糖糍粑",18]]],
 ["饮品甜品",[["酸梅汤",12],["鲜榨橙汁",18],["冰粉",10],["水果拼盘",22]]]]);
__fsL100575.BF_CALLS=(["加汤加水","换骨碟","撤空盘","补蘸料","补餐具","补纸巾",
 "桌面清理","打包盒","叫服务员","儿童座椅","围裙","生日服务","帮忙拍照"]);
__fsL100575.BF_CARE=(["热毛巾","围裙","发绳","眼镜布","手机袋","儿童座椅","儿童餐具","老人关怀","孕妇关怀","生日客人"]);
__fsL100575.BF_WAIT_CARE=(["小吃饮料","美甲","棋牌充电","儿童区","等位热毛巾"]);
__fsL100575._bfHalf=(false);__fsL100575._bfAddQ=("");
window.bfAddInput=function(v){
 __fsL100575._bfAddQ=String(v||"");
 var box=document.getElementById("bfAddRes");
 if(box)box.innerHTML=__fsL100575.bfAddListHtml()};
void((document).addEventListener(("click"),__fsp100618(__fsL100575),(true)));
}
function __fsc100708(__fsL100575){
document.addEventListener("change",function(e){
 if(!__fsL100575.bfOn()||!e.target||e.target.getAttribute("data-bf-change")!=="dip-on")return;
 var t=__fsL100575.bfTable();if(!t)return;
 __fsL100575.bfBase(t).dipOn=!!e.target.checked;
 __fsL100575.bfSyncBase(t);save();render();
},true);
document.addEventListener("keydown",function(e){
 if(!__fsL100575.bfOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="bf-ret-q"){
  e.preventDefault();
  document.getElementById("bfRetRes").innerHTML
   =__fsL100575.bfBillRowsHtml(__fsL100575.bfFindBills(e.target.value))}
},true);
__fsL100575._render=(window.render);
window.render=function(){var r=__fsL100575._render.apply(this,arguments);
 try{__fsL100575.bfDecorate()}catch(e){console.error("bfDecorate",e)}return r};
if(typeof window.syncPerPersonFees==="function"){
 __fsL100575._syncFees=(window.syncPerPersonFees);
 window.syncPerPersonFees=function(t){
  var r=__fsL100575._syncFees.apply(this,arguments);
  try{if(__fsL100575.bfOn())__fsL100575.bfSyncTable(t)}catch(e){console.error("bf sync",e)}
  return r};
}
__fsL100575._checkoutModal=(window.checkoutModal);
}
function __fsc100709(__fsL100575){
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var t=tableId?(S.tables||[]).filter(function(x){return x.id===tableId})[0]:null;
 if(__fsL100575.bfOn()&&t)try{__fsL100575.bfSyncTable(t)}catch(e){}
 var r=__fsL100575._checkoutModal.apply(this,arguments);
 try{
  if(__fsL100575.bfOn()&&ctx==="table"&&t){
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(__fsL100575.bfMode())<0)
    head.textContent=head.textContent+" · "+__fsL100575.bfMode();
   var plan=__fsL100575.bfPlan(t),heads=__fsL100575.bfHeads(t),b=__fsL100575.bfBase(t);
   var noteEl=document.getElementById("co-note");
   if(noteEl&&!noteEl.value){
    var p=plan.type==="pkg"?__fsL100575.bfPkg(plan.pkgId):null;
    noteEl.value=[__fsL100575.bfMode(),
     plan.type==="head"?"按人头 "+__fsL100575.bfHeadTotal(t)+"人"
      :p?p.name:"单点",
     b.flavors.length?b.pot+" "+b.flavors.join("+"):"",
     b.dipOn?"蘸料x"+b.dipPeople:"",
     __fsL100575.bfOverUnits(t)?"超时"+__fsL100575.bfOverUnits(t)+"个30分钟":""]
     .filter(Boolean).join(" · ")}
  }
 }catch(e){console.error("bf checkout",e)}
 return r};
__fsL100575._finish=(window.finishCheckoutNow);
void((window.finishCheckoutNow = __fsp100703(__fsL100575)));
__fsL100575._unsettled=(window.unsettledModal);
}
function __fsc100710(__fsL100575){
window.unsettledModal=function(kind){
 if(!__fsL100575.bfOn())return __fsL100575._unsettled.apply(this,arguments);
 var r=__fsL100575._unsettled.apply(this,arguments);
 try{
  var s=__fsL100575.bfSummary();
  if(r){
   var foot=document.querySelector("#modalBox .foot");
   if(foot&&!document.querySelector("#modalBox .bf-summary"))
    foot.insertAdjacentHTML("beforebegin",__fsL100575.bfSummaryHtml());
   return r}
  if(s.pendingSvc>0||s.waiting>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">服务待办 <b>'+s.pendingSvc+' 件</b>、等位 <b>'
    +s.waiting+' 组</b>。</p>'
    +__fsL100575.bfSummaryHtml()
    +'<p>'+(isDaily?"先处理服务待办和等位，再日结。"
      :"待办和等位会带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
 }catch(e){console.error("bf unsettled",e)}
 return r};
__fsL100575._handoverModal=(window.handoverModal);
window.handoverModal=function(){
 var r=__fsL100575._handoverModal.apply(this,arguments);
 try{
  if(__fsL100575.bfOn()&&!document.querySelector("#modalBox .bf-summary")){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",__fsL100575.bfSummaryHtml())}
 }catch(e){console.error("bf handover",e)}
 return r};
__fsL100575._handoverText=(window.handoverText);
}
function __fsc100711(__fsL100575){
window.handoverText=function(st,extra){
 var txt=__fsL100575._handoverText.apply(this,arguments);
 try{
  if(__fsL100575.bfOn()){
   var s=__fsL100575.bfSummary();
   txt+="\n"+__fsL100575.bfMode()+" "+s.orders+"单 "+s.heads+"人 人均"+money(s.perHead)
    +" "+money(s.amt)
    +"\n锅底 "+s.baseN+"锅 "+money(s.baseAmt)+" 蘸料 "+money(s.dipAmt)
    +" 套餐 "+s.pkgN+"份 "+money(s.pkgAmt)+" 超时费 "+money(s.overAmt)
    +"\n加菜 "+s.rounds+"轮 服务完成 "+s.svcDone+"/"+s.svcTotal
    +" 待办 "+s.pendingSvc+"件 等位 "+s.waiting+"组"
    +"\n退单 "+s.returns+"单 "+money(s.returnAmt)}
 }catch(e){}
 return txt};
__fsL100575._receiptText=(window.receiptText);
window.receiptText=function(b,skipHead){
 var txt=__fsL100575._receiptText.apply(this,arguments);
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
__fsL100575._applyVoid=(window.applyBillVoid);
}
function __fsc100712(__fsL100575){
window.applyBillVoid=function(b,sel,after){
 var r=__fsL100575._applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._bfVoidReason){
    b.voidReason=S._bfVoidReason;S._bfVoidReason="";save()}
  }catch(e){}
 },50);
 return r};
__fsL100575.st=(document.createElement("style"));
__fsL100575.st.textContent=
"body.bf-on [data-act=go][data-v=fast],body.bf-on [data-act=go][data-v=bakery]{display:none!important}"
+".bf-panel{margin-top:14px;padding:14px;border:2px solid #c9a86a;border-radius:14px;background:#fffdf6}"
+".bf-board{border:2px solid #c9a86a;background:#fffdf6}"
+".bf-sec{margin-top:14px}"
+".bf-sec>b{font-size:16px}"
+".bf-wrap{flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center}"
+".bf-add-btn{min-height:46px;font-size:15px}"
+".bf-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}";
document.head.appendChild(__fsL100575.st);
window.BF={cfg:__fsL100575.bfCfg,syncTable:__fsL100575.bfSyncTable,summary:__fsL100575.bfSummary,
 seedPlan:__fsL100575.bfSeedPlan,seedApply:__fsL100575.bfSeedApply,catHidden:__fsL100575.bfCatHidden,
 heads:__fsL100575.bfHeads,plan:__fsL100575.bfPlan,base:__fsL100575.bfBase,baseAmt:__fsL100575.bfBaseAmt,
 call:__fsL100575.bfCall,svcDone:__fsL100575.bfSvcDone,waitSeat:__fsL100575.bfWaitSeat,waitCall:__fsL100575.bfWaitCall,
 waitPass:__fsL100575.bfWaitPass,waitEta:__fsL100575.bfWaitEta,findBills:__fsL100575.bfFindBills,
 returnOpen:__fsL100575.bfReturnOpen,addDish:__fsL100575.bfAddDish};
try{__fsL100575.bfDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("bf-on",__fsL100575.bfOn());
  if(__fsL100575.bfOn()&&typeof view!=="undefined"&&view==="store")__fsL100575.bfIsolate();
 }catch(e){}
},1000);
}
function __fsd100576(Lup,__this,__args){var __fsL100575={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100605,__fsc100606,__fsc100607,__fsc100608,__fsc100609,__fsc100610,__fsc100611,__fsc100612,__fsc100613,__fsc100614,__fsc100615,__fsc100616,__fsc100617,__fsc100707,__fsc100708,__fsc100709,__fsc100710,__fsc100711,__fsc100712];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsc100713(__fsL100575){
__fsL100575.bfBoot=function bfBoot(){return __fsd100576(__fsL100575,this,arguments)};
}
function __fsc100714(__fsL100575){
"use strict";
if(window.__bf)return {__r:1,v:undefined};
window.__bf=1;
__fsL100575._bfTries=(0);__fsL100575._bfIv=(setInterval(function(){
 __fsL100575._bfTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(__fsL100575._bfIv);
  try{__fsL100575.bfBoot()}catch(e){console.error("bf boot",e)}}
 else if(__fsL100575._bfTries>200)clearInterval(__fsL100575._bfIv);
},100));
}
(function (){var __fsL100575={__this:this,__args:arguments};var __hs=[__fsc100713,__fsc100714];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}})();
