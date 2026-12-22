/* 点食成金补丁层 patch-05-patch-73144.js（原 index.html 73144 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 奶茶业态补丁层 MT（2026-12-20 通宵副本）
   原则：只包装（wrap）原函数 + render 后装饰，只在奶茶业态生效；
   中餐/快餐/咖啡/零售零改动；隔离只藏入口不删数据。
   学头部奶茶（蜜雪冰城类）布局流程：左分类/中饮品/右订单、
   点饮品一屏选杯型温度糖度加料、叫号取餐；不抄 logo/素材/品名。
   未接通如实标：KDS/制茶屏硬件未接通（出餐状态收银端维护）、
   真支付走现有结账通道、取餐屏为同机全屏页。
   ============================================================ */
function __fsc100144(__fsL100141){
if(!__fsL100141.__up.mtOn())return {__r:1,v:undefined};
if(__fsL100141.__up.MT_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return {__r:1,v:undefined};}
document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(__fsL100141.__up.MT_HIDE_VIEWS.indexOf(v)>=0)__fsL100141.__up.mtHideEl(b)});
document.querySelectorAll("button,a").forEach(function(b){
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|预订|烘焙|桌台|换货)/.test(t))__fsL100141.__up.mtHideEl(b)});
}
function __fsc100145(__fsL100141){
if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(__fsL100141.__up.MT_HIDE_RE.test(head))__fsL100141.__up.mtHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&__fsL100141.__up.MT_HIDE_RE.test(t)&&!/饮品|会员|店名|日结|结账|临时|经营|证件/.test(t))
    __fsL100141.__up.mtHideEl(b)})}
}
function __fsd100143(Lup,__this,__args){var __fsL100141={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100144,__fsc100145];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsc100147(__fsL100141){
if(!__fsL100141.__up.mtOn())return {__r:1,v:undefined};
__fsL100141.c=(__fsL100141.__up.mtCfg());__fsL100141.td=(today());
if(S.fastOrderType==="打包")S.fastOrderType="外带";
}
function __fsc100148(__fsL100141){
if(S.milkQueueDay&&S.milkQueueDay!==__fsL100141.td){
  __fsL100141.pending=((S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0}));
  if(__fsL100141.pending.length){
   if(!Array.isArray(S.milkQueueAnomaly))S.milkQueueAnomaly=[];
   __fsL100141.pending.forEach(function(q){S.milkQueueAnomaly.unshift(
    {day:S.milkQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.milkQueueAnomaly=S.milkQueueAnomaly.slice(0,200);
   log("取餐号跨日","奶茶未取餐 "+__fsL100141.pending.length+" 单转异常清单，取餐号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=__fsL100141.c.queueStart||1;
 }
}
function __fsc100149(__fsL100141){
if(S.milkQueueDay!==__fsL100141.td){S.milkQueueDay=__fsL100141.td;save()}
__fsL100141.__up.mtSyncQueue()
}
function __fsd100146(Lup,__this,__args){var __fsL100141={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100147,__fsc100148,__fsc100149];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsp100151(__fsL100141){return (S.queue||[])}
function __fsp100152(__fsL100141){return (function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=__fsL100141.__up.mtLabel(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function __fsc100153(__fsL100141){
void(__fsp100151(__fsL100141).forEach(__fsp100152(__fsL100141)));
}
function __fsd100150(Lup,__this,__args){var __fsL100141={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100153];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsc100155(__fsL100141){
document.body.classList.toggle("mt-on",__fsL100141.__up.mtOn());
if(!__fsL100141.__up.mtOn())return {__r:1,v:undefined};
__fsL100141.__up.mtIsolate();
if(typeof view==="undefined"||view!=="fast")return {__r:1,v:undefined};
__fsL100141.__up.mtEnsureDay();
document.querySelectorAll('[data-act="fast-type"]').forEach(function(b){
  if(b.getAttribute("data-t")==="打包"){
   b.setAttribute("data-t","外带");b.textContent="外带"}
  b.classList.toggle("pri",b.getAttribute("data-t")===__fsL100141.__up.mtType())});
__fsL100141.catReset=(false);
document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&__fsL100141.__up.mtCatHidden(c)){__fsL100141.__up.mtHideEl(b);
   if(b.classList.contains("on"))__fsL100141.catReset=true}});
document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(d&&__fsL100141.__up.mtCatHidden(d.cat))__fsL100141.__up.mtHideEl(b)});
if(__fsL100141.catReset&&typeof fastCat!=="undefined"){fastCat="";render();return {__r:1,v:undefined};}
__fsL100141.card=(document.querySelector("#view .card.cart"));
}
function __fsc100156(__fsL100141){
if(!__fsL100141.card||__fsL100141.card.querySelector(".mt-mem"))return {__r:1,v:undefined};
__fsL100141.card.querySelectorAll('[data-mact="tea-note"]').forEach(function(chip){
  var el=chip;
  while(el&&el.parentElement&&el.parentElement!==__fsL100141.card)el=el.parentElement;
  if(el)__fsL100141.__up.mtHideEl(el)});
__fsL100141.h3=(__fsL100141.card.querySelector("h3"));
__fsL100141.mem=(document.createElement("div"));
__fsL100141.mem.innerHTML=__fsL100141.__up.mtMemBarHtml();
__fsL100141.memEl=(__fsL100141.mem.firstChild);
if(__fsL100141.h3&&__fsL100141.h3.nextSibling)__fsL100141.card.insertBefore(__fsL100141.memEl,__fsL100141.h3.nextSibling);
 else __fsL100141.card.appendChild(__fsL100141.memEl);
__fsL100141.rows=(__fsL100141.card.querySelectorAll(".cart-item"));__fsL100141.m=(__fsL100141.__up.mtMember());
}
function __fsc100157(__fsL100141){
__fsL100141.rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.milkSpec){
   nm.querySelectorAll(".muted").forEach(function(md){
    if(it.note&&md.textContent===it.note)md.style.display="none"});
   var sp=document.createElement("div");sp.className="mt-spec-line";
   sp.textContent=it.note||"";
   nm.appendChild(sp);
   var eb=document.createElement("button");
   eb.className="btn mt-edit-spec";eb.textContent="改规格";
   eb.setAttribute("data-mt-act","spec-edit");
   eb.setAttribute("data-k",it.key);
   nm.appendChild(eb)}
  if(__fsL100141.m){var d=dishById(it.dishId);
   if(d&&d.member!=null&&d.member<it.price){
    var mp=document.createElement("div");mp.className="muted";
    mp.textContent="会员价 "+money(d.member);nm.appendChild(mp)}}
 });
__fsL100141.totalRow=(null);
}
function __fsc100158(__fsL100141){
__fsL100141.card.querySelectorAll(":scope > .row").forEach(function(r){
  if(!__fsL100141.totalRow&&r.textContent.indexOf("合计")>=0)__fsL100141.totalRow=r});
__fsL100141.pack=(__fsL100141.__up.mtPackFee(S.fastCart||[]));
if(__fsL100141.__up.mtType()!=="堂食"&&(S.fastCart||[]).length){
  __fsL100141.wrap=(document.createElement("div"));
  __fsL100141.wrap.innerHTML='<div class="row mt-packrow"><span>'+__fsL100141.__up.mtType()+'打包费</span>'
   +'<span class="grow"></span><span class="money">'+money(__fsL100141.pack)+'</span></div>'
   +(__fsL100141.pack>0?'<div class="row"><span>应收预估（含打包费）</span><span class="grow"></span>'
     +'<b class="money">'+money(__fsL100141.__up.mtR2(orderTotal(S.fastCart||[])+__fsL100141.pack))+'</b></div>':"");
  while(__fsL100141.wrap.firstChild){
   if(__fsL100141.totalRow)__fsL100141.card.insertBefore(__fsL100141.wrap.firstChild,__fsL100141.totalRow);
   else __fsL100141.card.appendChild(__fsL100141.wrap.firstChild)}}
__fsL100141.foot=(document.createElement("div"));
__fsL100141.foot.className="mt-foot";
__fsL100141.c=(__fsL100141.__up.mtCfg());
__fsL100141.foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-mt-act="screen-open">取餐屏</button>'
  +'<button class="btn big" data-mt-act="void-open">退单 · 输取餐号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">奶茶规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px">'
  +'<label>打包费 <select id="mt-pack-mode">'
  +[["perCupDish","外带按饮品打包费"],["perOrder","外带每单 "+money(__fsL100141.c.packFeePerOrder)],
    ["perCup","外带每杯 "+money(__fsL100141.c.packFeePerCup)],["none","免收"]].map(function(o){
    return '<option value="'+o[0]+'"'+(__fsL100141.c.packMode===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")
  +'</select></label>'
  +'<button class="btn" data-mt-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-mt-act="seed-open">一键套用奶茶分类</button></div>'
  +'<div style="margin-top:10px"><b>加料沽清</b>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:6px">'
  +__fsL100141.c.addons.map(function(a,i){
    return '<button class="btn'+(a.soldout?" danger":"")+'" data-mt-act="addon-sold" data-i="'+i+'">'
     +esc(a.name)+" ＋"+money(a.delta)+(a.soldout?" · 已售罄":"")+'</button>'}).join("")
  +'</div></div>'
  +'<div class="muted" style="margin-top:6px">取餐号每日重置 · 外带号带「外」 · KDS未接通，出餐状态在叫号面板维护</div>'
  +'</details>';
__fsL100141.card.appendChild(__fsL100141.foot)
}
function __fsd100154(Lup,__this,__args){var __fsL100141={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100155,__fsc100156,__fsc100157,__fsc100158];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsc100160(__fsL100141){
__fsL100141.raw=((document.getElementById("mt-void-num")||{}).value||"");
__fsL100141.num=(parseInt(String(__fsL100141.raw).replace(/[^0-9]/g,""),10));
__fsL100141.box=(document.getElementById("mtVoidRes"));
if(!__fsL100141.box)return {__r:1,v:undefined};
__fsL100141.__up.mtSyncQueue();
__fsL100141.q=((S.queue||[]).filter(function(x){return x.num===__fsL100141.num})[0]);
__fsL100141.bill=(__fsL100141.q&&__fsL100141.q.billId?(S.bills||[]).filter(function(b){return b.id===__fsL100141.q.billId})[0]:null);
if(!__fsL100141.bill)__fsL100141.bill=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&b.queueNum===__fsL100141.num&&billBizDate(b)===today()})[0];
if(!__fsL100141.bill){__fsL100141.box.innerHTML='<div class="muted">今天没有取餐号 '
  +esc(__fsL100141.raw||"")+' 的订单，核对号码再查</div>';return {__r:1,v:undefined};}
__fsL100141.state=(__fsL100141.q?__fsL100141.q.state:(__fsL100141.bill.voided?"void":"done"));
__fsL100141.served=(["ready","called","passed","done"].indexOf(__fsL100141.state)>=0);
}
function __fsc100161(__fsL100141){
__fsL100141.needBoss=(__fsL100141.served&&!isBossRole());
__fsL100141.box.innerHTML='<div class="card"><div class="row" style="align-items:center">'
  +'<b style="font-size:22px">'+esc(__fsL100141.bill.queueLabel||__fsL100141.__up.mtLabel(__fsL100141.bill.queueNum,__fsL100141.bill.orderType))
  +' 号</b><span class="badge b-free">'+esc(__fsL100141.bill.orderType||"堂食")+'</span>'
  +'<span class="badge b-busy">'+__fsL100141.__up.mtStateText(__fsL100141.state)+'</span>'
  +'<span class="grow"></span><b class="money">'+money(__fsL100141.bill.paid)+'</b></div>'
  +'<div class="muted" style="margin:6px 0">'+esc(__fsL100141.bill.id)+' · '+esc(__fsL100141.bill.time||"")
  +' · '+esc(__fsL100141.bill.method||"")+(__fsL100141.bill.voided?" · 已退单":"")+'</div>'
  +(__fsL100141.bill.items||[]).filter(function(i){return i.status!=="returned"})
   .map(function(i){return '<div class="row"><span class="grow">'+esc(i.name)
    +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
    +'</span><span>x'+i.qty+'</span><span class="money" style="width:80px;text-align:right">'
    +money(i.price*i.qty)+'</span></div>'}).join("")
  +(__fsL100141.bill.voided?'<div class="mt-missing">这单已经退单，不能重复退</div>'
    :__fsL100141.needBoss?'<div class="mt-missing">已出餐/已取餐的单退单要店长权限，请店长登录后退</div>'
    :'<label class="f" style="margin-top:10px"><span>退单原因</span>'
     +'<select id="mt-void-reason">'
     +["做错","客人不要","质量","其他"].map(function(r){
       return "<option>"+r+"</option>"}).join("")+'</select></label>'
     +'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-mt-act="void-go" data-id="'+__fsL100141.bill.id+'">去退单（整单/勾选）</button></div>')
  +'</div>'
}
function __fsd100159(Lup,__this,__args){var __fsL100141={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100160,__fsc100161];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsc100162(__fsL100141){
__fsL100141.mtOn=function mtOn(){try{return typeof bizModeName==="function"&&bizModeName()==="奶茶"}catch(e){return false}};
__fsL100141.mtR2=function mtR2(n){return Math.round((+n||0)*100)/100};
}
function __fsc100163(__fsL100141){
__fsL100141.mtCfg=function mtCfg(){
 if(!S.milkCfg||typeof S.milkCfg!=="object")S.milkCfg={};
 var c=S.milkCfg;
 if(!c.packMode)c.packMode="perCupDish"; /* perCupDish按饮品packFee / perOrder每单 / perCup每杯 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.packFeePerCup==null)c.packFeePerCup=0.5;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(!Array.isArray(c.addons)||!c.addons.length)
  c.addons=__fsL100141.MT_ADDONS_DEF.map(function(a){return{name:a[0],delta:a[1],soldout:false}});
 if(!c.defaults)c.defaults={cup:"中杯",temp:"少冰",sugar:"五分糖"};
 return c};
}
function __fsc100164(__fsL100141){
__fsL100141.mtType=function mtType(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t};
__fsL100141.mtLabel=function mtLabel(num,type){return ((type==="外带"||type==="自取")?"外":"")+num};
__fsL100141.mtCups=function mtCups(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+(i.qty||0)},0)};
}
function __fsc100165(__fsL100141){
__fsL100141.mtPackFee=function mtPackFee(order){
 var c=__fsL100141.mtCfg(),type=__fsL100141.mtType();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return __fsL100141.mtR2(c.packFeePerOrder);
 if(c.packMode==="perCup")return __fsL100141.mtR2(c.packFeePerCup*__fsL100141.mtCups(order));
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return __fsL100141.mtR2(s)};
__fsL100141.mtCatHidden=function mtCatHidden(cat){
 if(__fsL100141.MT_COFFEE_CATS.indexOf(cat)>=0)return true;      /* 咖啡与奶茶严格分开 */
 if(S.milkSeeded&&__fsL100141.MT_OTHER_CATS.indexOf(cat)>=0)return true;
 return false};
}
function __fsc100166(__fsL100141){
__fsL100141.mtHideEl=function mtHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-mt-hidden","1")}};
__fsL100141.mtIsolate=function mtIsolate(){return __fsd100143(__fsL100141,this,arguments)};
__fsL100141.mtEnsureDay=function mtEnsureDay(){return __fsd100146(__fsL100141,this,arguments)};
__fsL100141.mtSyncQueue=function mtSyncQueue(){return __fsd100150(__fsL100141,this,arguments)};
__fsL100141.mtPending=function mtPending(){__fsL100141.mtSyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})};
__fsL100141.mtStateText=function mtStateText(s){return {making:"制作中",ready:"已出餐·可叫号",
 called:"已叫号",passed:"过号",done:"已取餐",void:"已退单"}[s]||s};
__fsL100141.mtGroups=function mtGroups(){
 var mc=(typeof modeCfg==="function")?modeCfg():{teaLarge:3};
 return [
  {key:"cup",name:"杯型",required:true,multi:false,options:[
   {name:"中杯",delta:0},{name:"大杯",delta:mc.teaLarge||3},
   {name:"超大杯",delta:(mc.teaLarge||3)*2}]},
  {key:"temp",name:"温度",required:true,multi:false,options:[
   {name:"正常冰",delta:0},{name:"少冰",delta:0},{name:"去冰",delta:0},
   {name:"温热",delta:0},{name:"热饮",delta:0}]},
  {key:"sugar",name:"糖度",required:true,multi:false,options:[
   {name:"全糖",delta:0},{name:"七分糖",delta:0},{name:"五分糖",delta:0},
   {name:"三分糖",delta:0},{name:"无糖",delta:0}]},
  {key:"addons",name:"加料",required:false,multi:true,
   options:__fsL100141.mtCfg().addons.map(function(a){
    return{name:"加"+a.name,raw:a.name,delta:+a.delta||0,soldout:!!a.soldout}})}
 ]};
}
function __fsc100167(__fsL100141){
__fsL100141.mtSpecOpen=function mtSpecOpen(dishId,editKey){
 var d=dishById(dishId);if(!d)return;
 var line=editKey?(S.fastCart||[]).filter(function(i){return i.key===editKey})[0]:null;
 var def=__fsL100141.mtCfg().defaults||{};
 __fsL100141._mtSpec={dishId:dishId,editKey:editKey||"",qty:line?line.qty:1,
  sel:{cup:line&&line.milkSpec?line.milkSpec.cup:(def.cup||""),
       temp:line&&line.milkSpec?line.milkSpec.temp:(def.temp||""),
       sugar:line&&line.milkSpec?line.milkSpec.sugar:(def.sugar||""),
       addons:line&&line.milkSpec?(line.milkSpec.addons||[]).slice():[]}};
 __fsL100141.mtSpecRender()};
}
function __fsc100168(__fsL100141){
__fsL100141.mtSpecCalc=function mtSpecCalc(){
 var d=dishById(__fsL100141._mtSpec.dishId),groups=__fsL100141.mtGroups(),delta=0,missing=[],summary=[];
 groups.forEach(function(g){
  var sel=g.multi?(__fsL100141._mtSpec.sel[g.key]||[]):(__fsL100141._mtSpec.sel[g.key]?[__fsL100141._mtSpec.sel[g.key]]:[]);
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(n){
   var o=g.options.filter(function(x){return x.name===n})[0];
   if(o){delta+=+o.delta||0;summary.push(o.name)}})});
 return{d:d,groups:groups,delta:__fsL100141.mtR2(delta),missing:missing,summary:summary,
  unit:__fsL100141.mtR2(d.price+delta),total:__fsL100141.mtR2((d.price+delta)*__fsL100141._mtSpec.qty)}};
__fsL100141.mtSpecRender=function mtSpecRender(){
 if(!__fsL100141._mtSpec)return;
 var c=__fsL100141.mtSpecCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +'<div class="muted">'+esc(d.cat||"")+" · "+money(d.price)
  +(d.member!=null&&d.member<d.price?" · 会员价 "+money(d.member):"")+"</div>"
  +(d.soldout?'<div class="mt-missing">这杯已售罄（沽清），不能加入</div>':"");
 c.groups.forEach(function(g){
  h+='<div class="mt-group"><div class="row" style="align-items:center"><b>'
   +g.name+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="mt-opts">'
   +g.options.map(function(o){
    var on=g.multi?(__fsL100141._mtSpec.sel[g.key]||[]).indexOf(o.name)>=0
                   :__fsL100141._mtSpec.sel[g.key]===o.name;
    return '<button class="mt-opt'+(on?" on":"")+'" data-mt-act="spec-opt"'
     +' data-g="'+g.key+'" data-n="'+esc(o.name)+'"'
     +(o.soldout?" disabled":"")+'>'
     +'<span>'+esc(o.name)+'</span>'
     +'<span class="mt-opt-delta">'+(o.soldout?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):"含"))+'</span></button>'}).join("")
   +'</div></div>'});
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>杯数</span><button class="btn big" data-mt-act="spec-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+__fsL100141._mtSpec.qty+'</b>'
  +'<button class="btn big" data-mt-act="spec-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="mt-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><span class="grow"></span>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-mt-act="spec-add"'
  +((c.missing.length||d.soldout)?" disabled":"")+'>'
  +(__fsL100141._mtSpec.editKey?"保存规格":"加入订单")+" "+money(c.total)+'</button></div>';
 showModal(h,true)};
__fsL100141.mtSpecNote=function mtSpecNote(){var s=__fsL100141._mtSpec.sel;
 return [s.cup,s.temp,s.sugar].concat(s.addons||[]).filter(Boolean).join(" ")};
}
function __fsc100169(__fsL100141){
__fsL100141.mtSpecAdd=function mtSpecAdd(){
 var c=__fsL100141.mtSpecCalc();
 if(c.d.soldout){toast(c.d.name+" 已售罄");return}
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var groups=__fsL100141.mtGroups();
 var cupDelta=0,addonDelta=0;
 groups.forEach(function(g){
  var sel=g.multi?(__fsL100141._mtSpec.sel[g.key]||[]):[__fsL100141._mtSpec.sel[g.key]];
  sel.forEach(function(n){var o=g.options.filter(function(x){return x.name===n})[0];
   if(!o)return;
   if(g.key==="cup")cupDelta+=+o.delta||0;
   if(g.key==="addons")addonDelta+=+o.delta||0})});
 var spec={cup:__fsL100141._mtSpec.sel.cup,temp:__fsL100141._mtSpec.sel.temp,sugar:__fsL100141._mtSpec.sel.sugar,
  addons:(__fsL100141._mtSpec.sel.addons||[]).slice()};
 var note=__fsL100141.mtSpecNote();
 if(__fsL100141._mtSpec.editKey){
  var line=(S.fastCart||[]).filter(function(i){return i.key===__fsL100141._mtSpec.editKey})[0];
  if(line){line.price=c.unit;line.qty=__fsL100141._mtSpec.qty;line.note=note;
   line.milkSpec=spec;line._cupInPrice=cupDelta;line._addonInPrice=addonDelta;
   line.basePrice=c.d.price}
  __fsL100141._mtSpec=null;save();closeModal();render();toast("规格已改："+note);
  return}
 /* 每杯独立一行：同单多杯不同规格互不合并 */
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"奶茶规格",
  qty:__fsL100141._mtSpec.qty,note:note,status:"new",weight:0,milkSpec:spec,
  _cupInPrice:cupDelta,_addonInPrice:addonDelta});
 __fsL100141._mtSpec=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))};
}
function __fsc100170(__fsL100141){
__fsL100141.mtSeedPlan=function mtSeedPlan(){
 var newCats=[],newDishes=[];
 __fsL100141.MT_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="mt-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}};
__fsL100141.mtSeedOpen=function mtSeedOpen(){
 var p=__fsL100141.mtSeedPlan();
 showModal("<h2>一键套用奶茶分类</h2>"
  +'<div class="card"><div>分类：'+__fsL100141.MT_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、饮品 <b>'
  +p.newDishes.length+'</b> 杯（示例价，会员价=原价-1，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、饮品、价格一律不覆盖、不删除；'
  +'套用后点单页只显示奶茶分类，其他业态菜品数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-mt-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)};
__fsL100141.mtSeedApply=function mtSeedApply(){
 var p=__fsL100141.mtSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,d.price-1),cost:Math.round(d.price*0.3*10)/10,
   soldout:false,stock:99})});
 S.milkSeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("奶茶分类已套用：新增分类 "+p.newCats.length+"、饮品 "+p.newDishes.length)};
__fsL100141.mtMember=function mtMember(){return S.milkMemberId?memberById(S.milkMemberId):null};
}
function __fsc100171(__fsL100141){
__fsL100141.mtMemBarHtml=function mtMemBarHtml(){
 var m=__fsL100141.mtMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="mt-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-mt-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="mt-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="mtMemInput(this.value)">'
  +'</div><div id="mtMemRes"></div></div>'};
__fsL100141.mtDecorate=function mtDecorate(){return __fsd100154(__fsL100141,this,arguments)};
}
