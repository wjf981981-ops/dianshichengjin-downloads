/* 点食成金补丁层 patch-04-patch-72205.js（原 index.html 72205 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 快餐第2-5批补丁层 FC2（2026-12-20 通宵副本）
   规格：快餐业态规格.md §2/§6 第2-5批
   原则：只包装（wrap）原函数、只在快餐业态生效；中餐/奶茶/咖啡/零售零改动。
   学头部快餐布局流程，不抄 logo/素材/文案。
   未接通如实标：KDS 硬件未接通（出餐状态由收银端维护）、真支付走现有结账通道。
   ============================================================ */
function __fsc100004(__fsL100001){
if(!__fsL100001.__up.fc2On())return {__r:1,v:undefined};
__fsL100001.c=(__fsL100001.__up.fc2Cfg());__fsL100001.td=(today());
if(S.fastOrderType==="打包")S.fastOrderType="外带";
}
function __fsc100005(__fsL100001){
if(S.fastQueueDay&&S.fastQueueDay!==__fsL100001.td){
  __fsL100001.pending=((S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0}));
  if(__fsL100001.pending.length){
   if(!Array.isArray(S.fastQueueAnomaly))S.fastQueueAnomaly=[];
   __fsL100001.pending.forEach(function(q){S.fastQueueAnomaly.unshift(
    {day:S.fastQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.fastQueueAnomaly=S.fastQueueAnomaly.slice(0,200);
   log("取餐号跨日","未取餐 "+__fsL100001.pending.length+" 单转异常清单，取餐号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=__fsL100001.c.queueStart||1;
 }
}
function __fsc100006(__fsL100001){
if(S.fastQueueDay!==__fsL100001.td){S.fastQueueDay=__fsL100001.td;save()}
__fsL100001.__up.fc2SyncQueue()
}
function __fsd100003(Lup,__this,__args){var __fsL100001={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100004,__fsc100005,__fsc100006];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsp100008(__fsL100001){return (S.queue||[])}
function __fsp100009(__fsL100001){return (function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=__fsL100001.__up.fc2Label(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function __fsc100010(__fsL100001){
void(__fsp100008(__fsL100001).forEach(__fsp100009(__fsL100001)));
}
function __fsd100007(Lup,__this,__args){var __fsL100001={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100010];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsc100012(__fsL100001){
if(!__fsL100001.__up.fc2Cfg().addOnOn)return {__r:1,v:([])};
__fsL100001.cart=(S.fastCart||[]);
if(!__fsL100001.cart.length)return {__r:1,v:([])};
__fsL100001.inCart=({});
__fsL100001.cart.forEach(function(i){__fsL100001.inCart[i.dishId]=1});
__fsL100001.catsIn=({});
__fsL100001.cart.forEach(function(i){
  var d=dishById(i.dishId);if(d)__fsL100001.catsIn[d.cat]=1});
__fsL100001.hasCombo=(__fsL100001.cart.some(function(i){return i.children&&i.children.length}));
__fsL100001.prio=([]);
if(!__fsL100001.catsIn["饮料"])__fsL100001.prio.push("饮料");
if(__fsL100001.hasCombo||!__fsL100001.catsIn["加购小食"])__fsL100001.prio.push("加购小食");
["炸鸡小食","甜品","饮料","加购小食"].forEach(function(c){
  if(__fsL100001.prio.indexOf(c)<0)__fsL100001.prio.push(c)});
}
function __fsc100013(__fsL100001){
__fsL100001.pool=(S.dishes.filter(function(d){
  return !d.soldout&&!d.combo&&!d.weighed&&!__fsL100001.inCart[d.id]
   &&__fsL100001.prio.indexOf(d.cat)>=0&&d.price>0}));
__fsL100001.pool.sort(function(a,b){
  var pa=__fsL100001.prio.indexOf(a.cat),pb=__fsL100001.prio.indexOf(b.cat);
  return pa!==pb?pa-pb:a.price-b.price});
return {__r:1,v:(__fsL100001.pool.slice(0,6))};
}
function __fsd100011(Lup,__this,__args){var __fsL100001={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100012,__fsc100013];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsc100015(__fsL100001){
__fsL100001.d=(dishById(__fsL100001.dishId));
if(!__fsL100001.d||__fsL100001.d.soldout)return {__r:1,v:undefined};
addToOrder(S.fastCart,__fsL100001.d,1,"加购",0,null,null);
__fsL100001.it=(S.fastCart.filter(function(i){
  return i.dishId===__fsL100001.d.id&&i.note==="加购"&&i.status==="new"})[0]);
if(__fsL100001.it)__fsL100001.it.addOn=true;
if(!S.fastAddOnStats)S.fastAddOnStats={added:0,amt:0};
S.fastAddOnStats.added++;
S.fastAddOnStats.amt=__fsL100001.__up.fc2R2(S.fastAddOnStats.amt+__fsL100001.d.price);
save();
}
function __fsc100016(__fsL100001){
if(__fsL100001.where==="checkout"&&typeof co!=="undefined"&&co){
  __fsL100001.head=(document.getElementById("co-sub-head"));
  if(__fsL100001.head)__fsL100001.head.textContent=money(orderTotal(coItems()));
  __fsL100001.strip=(document.querySelector('#modalBox .fc2-addon[data-where="checkout"]'));
  if(__fsL100001.strip){__fsL100001.html=(__fsL100001.__up.fc2AddOnStripHtml("checkout"));
   if(__fsL100001.html)__fsL100001.strip.outerHTML=__fsL100001.html;else __fsL100001.strip.remove()}
  if(typeof coRecalc==="function")coRecalc();
  toast(__fsL100001.d.name+" 已加购，合计 "+money(orderTotal(S.fastCart)));
 }else if(__fsL100001.where==="combo"){
  __fsL100001.__up.fc2ComboRender();toast(__fsL100001.d.name+" 已加购");
 }else{render();toast(__fsL100001.d.name+" 已加购，合计 "+money(orderTotal(S.fastCart)))}
}
function __fsd100014(Lup,__this,__args,dishId,where){var __fsL100001={__up:Lup,__this:__this,__args:__args};__fsL100001.dishId=dishId;__fsL100001.where=where;var __hs=[__fsc100015,__fsc100016];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsc100018(__fsL100001){
if(!__fsL100001.__up.fc2On()||typeof view==="undefined"||view!=="fast")return {__r:1,v:undefined};
__fsL100001.__up.fc2EnsureDay();
if(!(S.fastCart||[]).length)__fsL100001.__up._fc2StripClosed=false;
document.querySelectorAll('[data-act="fast-type"]').forEach(function(b){
  if(b.getAttribute("data-t")==="打包"){
   b.setAttribute("data-t","外带");b.textContent="外带"}
  b.classList.toggle("pri",b.getAttribute("data-t")===__fsL100001.__up.fc2Type())});
__fsL100001.card=(document.querySelector("#view .card.cart"));
if(!__fsL100001.card||__fsL100001.card.querySelector(".fc2-mem"))return {__r:1,v:undefined};
__fsL100001.h3=(__fsL100001.card.querySelector("h3"));
__fsL100001.mem=(document.createElement("div"));
__fsL100001.mem.innerHTML=__fsL100001.__up.fc2MemBarHtml();
__fsL100001.memEl=(__fsL100001.mem.firstChild);
if(__fsL100001.h3&&__fsL100001.h3.nextSibling)__fsL100001.card.insertBefore(__fsL100001.memEl,__fsL100001.h3.nextSibling);
 else __fsL100001.card.appendChild(__fsL100001.memEl);
__fsL100001.rows=(__fsL100001.card.querySelectorAll(".cart-item"));__fsL100001.m=(__fsL100001.__up.fc2Member());
}
function __fsc100019(__fsL100001){
__fsL100001.rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.children&&it.children.length){
   row.classList.add("fc2-has-children");
   nm.querySelectorAll(".muted").forEach(function(md){
    if(it.note&&md.textContent===it.note)md.style.display="none"});
   var cd=document.createElement("div");cd.className="fc2-children";
   cd.innerHTML=it.children.map(function(ch){
    return '<span class="fc2-child">└ '+esc(ch.group?ch.group+"：":"")
     +esc(ch.name)+(ch.priceDelta>0?' <span class="muted">＋'+money(ch.priceDelta)
     +'</span>':"")+'</span>'}).join("");
   row.appendChild(cd)}
  if(it.addOn){var ab=document.createElement("span");
   ab.className="badge b-res";ab.textContent="加购";nm.appendChild(ab)}
  if(__fsL100001.m){var d=dishById(it.dishId);
   if(d&&d.member!=null&&d.member<it.price){
    var mp=document.createElement("div");mp.className="muted";
    mp.textContent="会员价 "+money(d.member);nm.appendChild(mp)}}
 });
__fsL100001.totalRow=(null);
}
function __fsc100020(__fsL100001){
__fsL100001.card.querySelectorAll(":scope > .row").forEach(function(r){
  if(!__fsL100001.totalRow&&r.textContent.indexOf("合计")>=0)__fsL100001.totalRow=r});
__fsL100001.pack=(__fsL100001.__up.fc2PackFee(S.fastCart||[]));
__fsL100001.inject=("");
if(!__fsL100001.__up._fc2StripClosed)__fsL100001.inject+=__fsL100001.__up.fc2AddOnStripHtml("cart");
if(__fsL100001.__up.fc2Type()!=="堂食"&&(S.fastCart||[]).length)
  __fsL100001.inject+='<div class="row fc2-packrow"><span>'+__fsL100001.__up.fc2Type()+'打包费</span>'
   +'<span class="grow"></span><span class="money">'+money(__fsL100001.pack)+'</span></div>'
   +(__fsL100001.pack>0?'<div class="row"><span>应收预估（含打包费）</span><span class="grow"></span>'
     +'<b class="money">'+money(__fsL100001.__up.fc2R2(orderTotal(S.fastCart||[])+__fsL100001.pack))+'</b></div>':"");
if(__fsL100001.inject){
  __fsL100001.wrap=(document.createElement("div"));__fsL100001.wrap.innerHTML=__fsL100001.inject;
  while(__fsL100001.wrap.firstChild){
   if(__fsL100001.totalRow)__fsL100001.card.insertBefore(__fsL100001.wrap.firstChild,__fsL100001.totalRow);
   else __fsL100001.card.appendChild(__fsL100001.wrap.firstChild)}}
__fsL100001.foot=(document.createElement("div"));
__fsL100001.foot.className="fc2-foot";
__fsL100001.c=(__fsL100001.__up.fc2Cfg());
__fsL100001.foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-fc2-act="screen-open">取餐屏</button>'
  +'<button class="btn big" data-fc2-act="void-open">退单 · 输取餐号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">快餐规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px">'
  +'<label>打包费 <select id="fc2-pack-mode">'
  +[["perItem","外带按菜品打包费"],["perOrder","外带每单 "+money(__fsL100001.c.packFeePerOrder)],
    ["none","免收"]].map(function(o){
    return '<option value="'+o[0]+'"'+(__fsL100001.c.packMode===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")
  +'</select></label>'
  +'<label><input type="checkbox" id="fc2-station-print"'+(__fsL100001.c.stationPrint?" checked":"")
  +'> 分档打印制作单</label>'
  +'<label><input type="checkbox" id="fc2-addon-on"'+(__fsL100001.c.addOnOn?" checked":"")
  +'> 加购推荐</label>'
  +'<button class="btn" data-fc2-act="cfg-save">保存规则</button></div>'
  +'<div class="muted" style="margin-top:6px">取餐号每日重置 · 外带号带「外」 · KDS未接通，出餐状态在叫号面板维护</div>'
  +'</details>';
__fsL100001.card.appendChild(__fsL100001.foot)
}
function __fsd100017(Lup,__this,__args){var __fsL100001={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100018,__fsc100019,__fsc100020];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsc100022(__fsL100001){
__fsL100001.raw=((document.getElementById("fc2-void-num")||{}).value||"");
__fsL100001.num=(parseInt(String(__fsL100001.raw).replace(/[^0-9]/g,""),10));
__fsL100001.box=(document.getElementById("fc2VoidRes"));
if(!__fsL100001.box)return {__r:1,v:undefined};
__fsL100001.__up.fc2SyncQueue();
__fsL100001.q=((S.queue||[]).filter(function(x){return x.num===__fsL100001.num})[0]);
__fsL100001.bill=(__fsL100001.q&&__fsL100001.q.billId?(S.bills||[]).filter(function(b){return b.id===__fsL100001.q.billId})[0]:null);
if(!__fsL100001.bill)__fsL100001.bill=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&b.queueNum===__fsL100001.num&&billBizDate(b)===today()})[0];
if(!__fsL100001.bill){__fsL100001.box.innerHTML='<div class="muted">今天没有取餐号 '
  +esc(__fsL100001.raw||"")+' 的订单，核对号码再查</div>';return {__r:1,v:undefined};}
__fsL100001.state=(__fsL100001.q?__fsL100001.q.state:(__fsL100001.bill.voided?"void":"done"));
__fsL100001.served=(["ready","called","passed","done"].indexOf(__fsL100001.state)>=0);
}
function __fsc100023(__fsL100001){
__fsL100001.needBoss=(__fsL100001.served&&!isBossRole());
__fsL100001.box.innerHTML='<div class="card"><div class="row" style="align-items:center">'
  +'<b style="font-size:22px">'+esc(__fsL100001.bill.queueLabel||__fsL100001.__up.fc2Label(__fsL100001.bill.queueNum,__fsL100001.bill.orderType))
  +' 号</b><span class="badge b-free">'+esc(__fsL100001.bill.orderType||"堂食")+'</span>'
  +'<span class="badge b-busy">'+__fsL100001.__up.fc2StateText(__fsL100001.state)+'</span>'
  +'<span class="grow"></span><b class="money">'+money(__fsL100001.bill.paid)+'</b></div>'
  +'<div class="muted" style="margin:6px 0">'+esc(__fsL100001.bill.id)+' · '+esc(__fsL100001.bill.time||"")
  +' · '+esc(__fsL100001.bill.method||"")+(__fsL100001.bill.voided?" · 已退单":"")+'</div>'
  +(__fsL100001.bill.items||[]).filter(function(i){return i.status!=="returned"})
   .map(function(i){return '<div class="row"><span class="grow">'+esc(i.name)
    +(i.children&&i.children.length?'<span class="muted">（'
      +esc(i.children.map(function(ch){return ch.name}).join("、"))+'）</span>':"")
    +'</span><span>x'+i.qty+'</span><span class="money" style="width:80px;text-align:right">'
    +money(i.price*i.qty)+'</span></div>'}).join("")
  +(__fsL100001.bill.voided?'<div class="fc2-missing">这单已经退单，不能重复退</div>'
    :__fsL100001.needBoss?'<div class="fc2-missing">已出餐/已取餐的单退单要店长权限，请店长登录后退</div>'
    :'<label class="f" style="margin-top:10px"><span>退单原因</span>'
     +'<select id="fc2-void-reason">'
     +["做错","客人不要","质量","其他"].map(function(r){
       return "<option>"+r+"</option>"}).join("")+'</select></label>'
     +'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-fc2-act="void-go" data-id="'+__fsL100001.bill.id+'">去退单（整单/勾选）</button></div>')
  +'</div>'
}
function __fsd100021(Lup,__this,__args){var __fsL100001={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100022,__fsc100023];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsc100024(__fsL100001){
__fsL100001.fc2On=function fc2On(){try{return typeof isFastFoodMode==="function"&&isFastFoodMode()}catch(e){return false}};
__fsL100001.fc2Cfg=function fc2Cfg(){
 if(!S.fastCfg||typeof S.fastCfg!=="object")S.fastCfg={};
 var c=S.fastCfg;
 if(!c.packMode)c.packMode="perItem";       /* perItem按菜packFee / perOrder每单 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(c.addOnOn==null)c.addOnOn=true;
 if(c.checkoutAddOn==null)c.checkoutAddOn=true;
 if(c.stationPrint==null)c.stationPrint=false;
 return c};
}
function __fsc100025(__fsL100001){
__fsL100001.fc2Type=function fc2Type(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t};
__fsL100001.fc2StationOf=function fc2StationOf(d){
 if(!d)return"厨房";
 if(d.station)return d.station;
 var m={"炸鸡小食":"炸区","加购小食":"炸区","主食":"主食区","披萨意面":"主食区",
  "人气套餐":"主食区","儿童餐":"主食区","饮料":"饮料区","甜品":"饮料区"};
 return m[d.cat]||"厨房"};
__fsL100001.fc2Label=function fc2Label(num,type){
 return ((type==="外带"||type==="自取")?"外":"")+num};
__fsL100001.fc2R2=function fc2R2(n){return Math.round((+n||0)*100)/100};
__fsL100001.fc2EnsureDay=function fc2EnsureDay(){return __fsd100003(__fsL100001,this,arguments)};
__fsL100001.fc2SyncQueue=function fc2SyncQueue(){return __fsd100007(__fsL100001,this,arguments)};
__fsL100001.fc2Pending=function fc2Pending(){
 __fsL100001.fc2SyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})};
__fsL100001.fc2StateText=function fc2StateText(s){
 return {making:"制作中",ready:"已出餐·可叫号",called:"已叫号",
  passed:"过号",done:"已取餐",void:"已退单"}[s]||s};
}
function __fsc100026(__fsL100001){
__fsL100001.fc2PackFee=function fc2PackFee(order){
 var c=__fsL100001.fc2Cfg(),type=__fsL100001.fc2Type();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return __fsL100001.fc2R2(c.packFeePerOrder);
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return __fsL100001.fc2R2(s)};
__fsL100001.fc2AddOnPool=function fc2AddOnPool(){return __fsd100011(__fsL100001,this,arguments)};
__fsL100001.fc2AddOnStripHtml=function fc2AddOnStripHtml(where){
 var pool=__fsL100001.fc2AddOnPool();
 if(!pool.length)return"";
 return '<div class="fc2-addon" data-where="'+where+'">'
  +'<div class="row" style="align-items:center"><b>加购</b><span class="grow"></span>'
  +(where==="cart"?'<button class="mini" data-fc2-act="addon-close">收起</button>':"")
  +'</div><div class="fc2-addon-row">'
  +pool.map(function(d){
   return '<div class="fc2-addon-card"><div class="fc2-addon-name">'+esc(d.name)+'</div>'
    +'<div class="row" style="align-items:center"><span class="money">'+money(d.price)+'</span>'
    +'<span class="grow"></span>'
    +'<button class="btn pri fc2-plus" data-fc2-act="addon-add" data-id="'+d.id
    +'" data-where="'+where+'" aria-label="加购 '+esc(d.name)+'">＋</button></div></div>'
  }).join("")+'</div></div>'};
__fsL100001.fc2AddOnAdd=function fc2AddOnAdd(dishId,where){return __fsd100014(__fsL100001,this,arguments,dishId,where)};
__fsL100001.fc2ComboGroups=function fc2ComboGroups(d){
 return (Array.isArray(d.comboGroups)?d.comboGroups:[])
  .filter(function(g){return g&&Array.isArray(g.options)&&g.options.length})};
__fsL100001.fc2OptDish=function fc2OptDish(o){return o.dishId?dishById(o.dishId):null};
__fsL100001.fc2OptName=function fc2OptName(o){var d=__fsL100001.fc2OptDish(o);return d?d.name:(o.name||"")};
}
function __fsc100027(__fsL100001){
__fsL100001.fc2OptSold=function fc2OptSold(o){var d=__fsL100001.fc2OptDish(o);return !!(d&&d.soldout)};
__fsL100001.fc2ComboOpen=function fc2ComboOpen(d){
 var groups=__fsL100001.fc2ComboGroups(d);
 __fsL100001._fc2Combo={dishId:d.id,qty:1,sel:{}};
 groups.forEach(function(g,gi){
  __fsL100001._fc2Combo.sel[gi]=[];
  g.options.forEach(function(o,oi){
   if(o.def&&!__fsL100001.fc2OptSold(o))__fsL100001._fc2Combo.sel[gi].push(oi)});
  if(g.required&&!g.multi&&!__fsL100001._fc2Combo.sel[gi].length){
   for(__fsL100001.oi=(0);__fsL100001.oi<g.options.length;__fsL100001.oi++)
    if(!__fsL100001.fc2OptSold(g.options[__fsL100001.oi])){__fsL100001._fc2Combo.sel[gi]=[__fsL100001.oi];break}}
 });
 __fsL100001.fc2ComboRender()};
}
function __fsc100028(__fsL100001){
__fsL100001.fc2ComboCalc=function fc2ComboCalc(){
 var d=dishById(__fsL100001._fc2Combo.dishId),groups=__fsL100001.fc2ComboGroups(d);
 var delta=0,missing=[],children=[],summary=[];
 groups.forEach(function(g,gi){
  var sel=__fsL100001._fc2Combo.sel[gi]||[];
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(oi){
   var o=g.options[oi];if(!o)return;
   delta+=+o.delta||0;
   var od=__fsL100001.fc2OptDish(o);
   children.push({dishId:o.dishId||"",name:__fsL100001.fc2OptName(o),qty:1,
    priceDelta:+o.delta||0,group:g.name,station:__fsL100001.fc2StationOf(od)});
   summary.push(__fsL100001.fc2OptName(o))})});
 return{d:d,groups:groups,delta:__fsL100001.fc2R2(delta),missing:missing,
  children:children,summary:summary,
  unit:__fsL100001.fc2R2(d.price+delta),total:__fsL100001.fc2R2((d.price+delta)*__fsL100001._fc2Combo.qty)}};
__fsL100001.fc2ComboRender=function fc2ComboRender(){
 if(!__fsL100001._fc2Combo)return;
 var c=__fsL100001.fc2ComboCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +(safeQr(d.img)?'<img src="'+esc(safeQr(d.img))+'" alt="'+esc(d.name)
   +'" style="width:100%;height:150px;object-fit:cover;border-radius:14px;margin-bottom:12px">':"");
 c.groups.forEach(function(g,gi){
  h+='<div class="fc2-group"><div class="row" style="align-items:center"><b>'
   +esc(g.name)+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="fc2-opts">'
   +g.options.map(function(o,oi){
    var on=(__fsL100001._fc2Combo.sel[gi]||[]).indexOf(oi)>=0,sold=__fsL100001.fc2OptSold(o);
    return '<button class="fc2-opt'+(on?" on":"")+'" data-fc2-act="combo-opt"'
     +' data-g="'+gi+'" data-o="'+oi+'"'+(sold?" disabled":"")+'>'
     +'<span>'+esc(__fsL100001.fc2OptName(o))+'</span>'
     +'<span class="fc2-opt-delta">'+(sold?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):+o.delta<0?"－"+money(-o.delta):"含"))
     +'</span></button>'}).join("")
   +'</div></div>'});
 h+=__fsL100001.fc2AddOnStripHtml("combo");
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>数量</span><button class="btn big" data-fc2-act="combo-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+__fsL100001._fc2Combo.qty+'</b>'
  +'<button class="btn big" data-fc2-act="combo-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="fc2-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><button class="btn" data-fc2-act="combo-cfg">配置选配组</button>'
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-add"'
  +(c.missing.length?" disabled":"")+'>加入订单 '+money(c.total)+'</button></div>';
 showModal(h,true)};
__fsL100001.fc2ComboAdd=function fc2ComboAdd(){
 var c=__fsL100001.fc2ComboCalc();
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var note=c.children.map(function(x){return x.group+"："+x.name}).join("；");
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"套餐选配",
  qty:__fsL100001._fc2Combo.qty,note:note,status:"new",weight:0,
  children:c.children,comboCfg:true});
 __fsL100001._fc2Combo=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))};
}
function __fsc100029(__fsL100001){
__fsL100001.fc2ComboLegacy=function fc2ComboLegacy(d){
 var fixed=(d.comboFixed||[]).map(function(id){return dishById(id)}).filter(Boolean);
 var items=(d.comboItems||[]).map(function(id){return dishById(id)}).filter(Boolean);
 showModal("<h2>"+esc(d.name)+"</h2>"
  +'<div class="card"><b>套餐明细</b>'
  +(items.length?items.map(function(x){
    return '<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'
     +esc(x.name)+'</span><span>x1</span></div>'}).join(""):"")
  +(d.combo?String(d.combo).split(/[；;]/).map(function(seg){
    return seg.trim()?'<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'
     +esc(seg.trim())+'</span></div>':""}).join(""):"")
  +(fixed.length?'<div class="muted" style="margin-top:6px">固定配菜：'
    +esc(fixed.map(function(x){return x.name}).join("、"))+'</div>':"")
  +(!items.length&&!d.combo&&!fixed.length
    ?'<div style="margin-top:6px">按套餐内容出餐</div>':"")
  +'</div>'
  +'<label class="f"><span>备注</span><input id="fc2-combo-note" placeholder=""></label>'
  +'<div class="foot"><button class="btn" data-fc2-act="combo-cfg" data-id="'+d.id+'">配置选配组</button>'
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-legacy-add" data-id="'+d.id+'">加入订单 '
  +money(d.price)+'</button></div>',true)};
}
function __fsc100030(__fsL100001){
__fsL100001.fc2ComboCfgOpen=function fc2ComboCfgOpen(dishId){
 var d=dishById(dishId);if(!d)return;
 var cur={};
 __fsL100001.fc2ComboGroups(d).forEach(function(g){
  g.options.forEach(function(o){if(o.dishId)cur[o.dishId]=
   {group:g.name,delta:o.delta||0,def:!!o.def}})});
 var list=S.dishes.filter(function(x){
  return x.id!==d.id&&!x.combo&&(FAST_CATS.indexOf(x.cat)>=0
   ||(d.comboItems||[]).indexOf(x.id)>=0)}).slice(0,80);
 var gn=["主品","小食","饮料","加购"];
 showModal("<h2>配置选配组 · "+esc(d.name)+"</h2>"
  +'<div class="muted" style="margin-bottom:8px">主品/小食/饮料为必选单选，加购为可选多选；差价为在套餐价上加收。</div>'
  +'<div style="max-height:52vh;overflow-y:auto">'
  +list.map(function(x){
   var c=cur[x.id]||{};
   return '<div class="row fc2-cfg-row" data-dish="'+x.id+'" style="align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #eee3cd">'
    +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.cat)
    +' '+money(x.price)+'</span></span>'
    +'<select class="fc2-cfg-g" aria-label="'+esc(x.name)+'分组">'
    +'<option value="">不选</option>'
    +gn.map(function(g){return '<option'+(c.group===g?" selected":"")+'>'+g+'</option>'}).join("")
    +'</select>'
    +'<label>差价<input class="fc2-cfg-d" type="number" step="0.5" value="'+(c.delta||0)
    +'" style="width:76px"></label>'
    +'<label><input class="fc2-cfg-def" type="checkbox"'+(c.def?" checked":"")+'>默认</label>'
    +'</div>'}).join("")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-cfg-save" data-id="'+d.id+'">保存选配组</button></div>',true)};
}
