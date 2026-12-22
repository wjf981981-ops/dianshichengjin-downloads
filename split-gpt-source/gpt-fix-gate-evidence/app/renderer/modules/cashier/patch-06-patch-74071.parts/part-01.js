/* 点食成金补丁层 patch-06-patch-74071.js（原 index.html 74071 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 咖啡业态补丁层 CF（2026-12-20 通宵副本，基线 1.0.76）
   原则：只包装（wrap）原函数 + render 后装饰，只在咖啡业态生效；
   中餐/快餐/奶茶/零售零改动（与基线内 FC2/MT 补丁并存，各管各业态）；
   隔离只藏入口不删数据，咖啡与奶茶严格分开。
   学瑞幸/星巴克布局流程：左分类/中饮品/右订单、点饮品一屏选
   杯型温度糖度浓度奶类加料、堂食/外带/自取、预约取咖、叫号取咖、
   杯贴标签；不抄 logo/素材/品牌品名，种子均为通用名。
   未接通如实标：KDS/吧台屏硬件未接通（出杯状态收银端维护）、
   杯贴为预览（标签打印机未接通）、真支付走现有结账通道、
   取咖屏为同机全屏页。
   ============================================================ */
function __fsc100276(__fsL100273){
if(!__fsL100273.__up.cfOn())return {__r:1,v:undefined};
if(__fsL100273.__up.CF_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return {__r:1,v:undefined};}
document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(__fsL100273.__up.CF_HIDE_VIEWS.indexOf(v)>=0)__fsL100273.__up.cfHideEl(b)});
document.querySelectorAll("button,a").forEach(function(b){
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|预订|烘焙|桌台|换货)/.test(t))__fsL100273.__up.cfHideEl(b)});
}
function __fsc100277(__fsL100273){
if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(__fsL100273.__up.CF_HIDE_RE.test(head))__fsL100273.__up.cfHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&__fsL100273.__up.CF_HIDE_RE.test(t)&&!/饮品|会员|店名|日结|结账|临时|经营|证件/.test(t))
    __fsL100273.__up.cfHideEl(b)})}
}
function __fsd100275(Lup,__this,__args){var __fsL100273={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100276,__fsc100277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsc100279(__fsL100273){
if(!__fsL100273.__up.cfOn())return {__r:1,v:undefined};
__fsL100273.c=(__fsL100273.__up.cfCfg());__fsL100273.td=(today());
if(S.fastOrderType==="打包")S.fastOrderType="外带";
}
function __fsc100280(__fsL100273){
if(S.coffeeQueueDay&&S.coffeeQueueDay!==__fsL100273.td){
  __fsL100273.pending=((S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0}));
  if(__fsL100273.pending.length){
   if(!Array.isArray(S.coffeeQueueAnomaly))S.coffeeQueueAnomaly=[];
   __fsL100273.pending.forEach(function(q){S.coffeeQueueAnomaly.unshift(
    {day:S.coffeeQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.coffeeQueueAnomaly=S.coffeeQueueAnomaly.slice(0,200);
   log("取咖号跨日","咖啡未取咖 "+__fsL100273.pending.length+" 单转异常清单，取咖号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=__fsL100273.c.queueStart||1;
 }
}
function __fsc100281(__fsL100273){
if(S.coffeeQueueDay!==__fsL100273.td){S.coffeeQueueDay=__fsL100273.td;save()}
__fsL100273.__up.cfSyncQueue()
}
function __fsd100278(Lup,__this,__args){var __fsL100273={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100279,__fsc100280,__fsc100281];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsp100283(__fsL100273){return (S.queue||[])}
function __fsp100284(__fsL100273){return (function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=__fsL100273.__up.cfLabel(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function __fsc100285(__fsL100273){
void(__fsp100283(__fsL100273).forEach(__fsp100284(__fsL100273)));
}
function __fsd100282(Lup,__this,__args){var __fsL100273={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsp100288(__fsL100273){return (__fsL100273.editKey||"")}
function __fsp100289(__fsL100273){return ({cup:__fsL100273.line&&__fsL100273.line.coffeeSpec?__fsL100273.line.coffeeSpec.cup:(__fsL100273.def.cup||""),
       temp:__fsL100273.line&&__fsL100273.line.coffeeSpec?__fsL100273.line.coffeeSpec.temp:(__fsL100273.def.temp||""),
       sugar:__fsL100273.line&&__fsL100273.line.coffeeSpec?__fsL100273.line.coffeeSpec.sugar:(__fsL100273.def.sugar||""),
       strength:__fsL100273.line&&__fsL100273.line.coffeeSpec?__fsL100273.line.coffeeSpec.strength:(__fsL100273.def.strength||""),
       milk:__fsL100273.line&&__fsL100273.line.coffeeSpec?__fsL100273.line.coffeeSpec.milk:(__fsL100273.def.milk||""),
       addons:__fsL100273.line&&__fsL100273.line.coffeeSpec?(__fsL100273.line.coffeeSpec.addons||[]).slice():[]})}
function __fsp100287(__fsL100273){return (({dishId:(__fsL100273.dishId),editKey:__fsp100288(__fsL100273),qty:(__fsL100273.line?__fsL100273.line.qty:1),sel:__fsp100289(__fsL100273)}))}
function __fsc100290(__fsL100273){
__fsL100273.d=(dishById(__fsL100273.dishId));
if(!__fsL100273.d)return {__r:1,v:undefined};
__fsL100273.line=(__fsL100273.editKey?(S.fastCart||[]).filter(function(i){return i.key===__fsL100273.editKey})[0]:null);
__fsL100273.def=(__fsL100273.__up.cfCfg().defaults||{});
void((__fsL100273.__up._cfSpec = __fsp100287(__fsL100273)));
__fsL100273.__up.cfSpecRender()
}
function __fsd100286(Lup,__this,__args,dishId,editKey){var __fsL100273={__up:Lup,__this:__this,__args:__args};__fsL100273.dishId=dishId;__fsL100273.editKey=editKey;var __hs=[__fsc100290];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsc100292(__fsL100273){
document.body.classList.toggle("cf-on",__fsL100273.__up.cfOn());
if(!__fsL100273.__up.cfOn())return {__r:1,v:undefined};
__fsL100273.__up.cfIsolate();
if(typeof view==="undefined"||view!=="fast")return {__r:1,v:undefined};
__fsL100273.__up.cfEnsureDay();
document.querySelectorAll('[data-act="fast-type"]').forEach(function(b){
  if(b.getAttribute("data-t")==="打包"){
   b.setAttribute("data-t","外带");b.textContent="外带"}
  b.classList.toggle("pri",b.getAttribute("data-t")===__fsL100273.__up.cfType())});
__fsL100273.catReset=(false);
document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&__fsL100273.__up.cfCatHidden(c)){__fsL100273.__up.cfHideEl(b);
   if(b.classList.contains("on"))__fsL100273.catReset=true}});
document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(d&&__fsL100273.__up.cfCatHidden(d.cat))__fsL100273.__up.cfHideEl(b)});
if(__fsL100273.catReset&&typeof fastCat!=="undefined"){fastCat="";render();return {__r:1,v:undefined};}
__fsL100273.card=(document.querySelector("#view .card.cart"));
}
function __fsc100293(__fsL100273){
if(!__fsL100273.card||__fsL100273.card.querySelector(".cf-mem"))return {__r:1,v:undefined};
__fsL100273.card.querySelectorAll('[data-mact="tea-note"]').forEach(function(chip){
  var el=chip;
  while(el&&el.parentElement&&el.parentElement!==__fsL100273.card)el=el.parentElement;
  if(el)__fsL100273.__up.cfHideEl(el)});
__fsL100273.h3=(__fsL100273.card.querySelector("h3"));
__fsL100273.mem=(document.createElement("div"));
__fsL100273.mem.innerHTML=__fsL100273.__up.cfMemBarHtml();
__fsL100273.memEl=(__fsL100273.mem.firstChild);
if(__fsL100273.h3&&__fsL100273.h3.nextSibling)__fsL100273.card.insertBefore(__fsL100273.memEl,__fsL100273.h3.nextSibling);
 else __fsL100273.card.appendChild(__fsL100273.memEl);
__fsL100273.typeWrap=(document.createElement("div"));
__fsL100273.typeWrap.innerHTML='<div class="cf-type" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">'
  +["堂食","外带","自取"].map(function(x){
   return '<button class="btn big'+(__fsL100273.__up.cfType()===x?" pri":"")+'" data-act="fast-type" data-t="'+x+'">'+x+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">'
  +'<span class="muted">预约取咖</span>'
  +[[0,"现在取"],[15,"15分钟后"],[30,"30分钟后"],[60,"1小时后"]].map(function(o){
   return '<button class="btn'+(__fsL100273.__up.cfPickupMin()===o[0]?" pri":"")+'" data-cf-act="pickup" data-m="'+o[0]+'">'+o[1]+'</button>'}).join("")
  +(__fsL100273.__up.cfPickupMin()?'<span class="badge b-res">预计 '+__fsL100273.__up.cfTimeLabel(__fsL100273.__up.cfPickupAt())+' 取咖</span>':"")
  +'</div>';
__fsL100273.anchor=(__fsL100273.memEl.nextSibling);
while(__fsL100273.typeWrap.firstChild){
  if(__fsL100273.anchor)__fsL100273.card.insertBefore(__fsL100273.typeWrap.firstChild,__fsL100273.anchor);
  else __fsL100273.card.appendChild(__fsL100273.typeWrap.firstChild)}
__fsL100273.rows=(__fsL100273.card.querySelectorAll(".cart-item"));__fsL100273.m=(__fsL100273.__up.cfMember());
}
function __fsc100294(__fsL100273){
__fsL100273.rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.coffeeSpec){
   nm.querySelectorAll(".muted").forEach(function(md){
    if(it.note&&md.textContent===it.note)md.style.display="none"});
   var sp=document.createElement("div");sp.className="cf-spec-line";
   sp.textContent=it.note||"";
   nm.appendChild(sp);
   var eb=document.createElement("button");
   eb.className="btn cf-edit-spec";eb.textContent="改规格";
   eb.setAttribute("data-cf-act","spec-edit");
   eb.setAttribute("data-k",it.key);
   nm.appendChild(eb)}
  if(__fsL100273.m){var d=dishById(it.dishId);
   if(d&&d.member!=null&&d.member<it.price){
    var mp=document.createElement("div");mp.className="muted";
    mp.textContent="会员价 "+money(d.member);nm.appendChild(mp)}}
 });
__fsL100273.totalRow=(null);
}
function __fsc100295(__fsL100273){
__fsL100273.card.querySelectorAll(":scope > .row").forEach(function(r){
  if(!__fsL100273.totalRow&&r.textContent.indexOf("合计")>=0)__fsL100273.totalRow=r});
__fsL100273.pack=(__fsL100273.__up.cfPackFee(S.fastCart||[]));
if(__fsL100273.__up.cfType()!=="堂食"&&(S.fastCart||[]).length){
  __fsL100273.wrap=(document.createElement("div"));
  __fsL100273.wrap.innerHTML='<div class="row cf-packrow"><span>'+__fsL100273.__up.cfType()+'打包费</span>'
   +'<span class="grow"></span><span class="money">'+money(__fsL100273.pack)+'</span></div>'
   +(__fsL100273.pack>0?'<div class="row"><span>应收预估（含打包费）</span><span class="grow"></span>'
     +'<b class="money">'+money(__fsL100273.__up.cfR2(orderTotal(S.fastCart||[])+__fsL100273.pack))+'</b></div>':"");
  while(__fsL100273.wrap.firstChild){
   if(__fsL100273.totalRow)__fsL100273.card.insertBefore(__fsL100273.wrap.firstChild,__fsL100273.totalRow);
   else __fsL100273.card.appendChild(__fsL100273.wrap.firstChild)}}
__fsL100273.foot=(document.createElement("div"));
__fsL100273.foot.className="cf-foot";
__fsL100273.c=(__fsL100273.__up.cfCfg());
__fsL100273.foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-cf-act="screen-open">取咖屏</button>'
  +'<button class="btn big" data-cf-act="void-open">退单 · 输取咖号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">咖啡规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px">'
  +'<label>打包费 <select id="cf-pack-mode">'
  +[["perCupDish","外带按饮品打包费"],["perOrder","外带每单 "+money(__fsL100273.c.packFeePerOrder)],
    ["perCup","外带每杯 "+money(__fsL100273.c.packFeePerCup)],["none","免收"]].map(function(o){
    return '<option value="'+o[0]+'"'+(__fsL100273.c.packMode===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")
  +'</select></label>'
  +'<button class="btn" data-cf-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-cf-act="seed-open">一键套用咖啡分类</button></div>'
  +'<div style="margin-top:10px"><b>加料沽清</b>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:6px">'
  +__fsL100273.c.addons.map(function(a,i){
    return '<button class="btn'+(a.soldout?" danger":"")+'" data-cf-act="addon-sold" data-i="'+i+'">'
     +esc(a.name)+" ＋"+money(a.delta)+(a.soldout?" · 已售罄":"")+'</button>'}).join("")
  +'</div></div>'
  +'<div class="muted" style="margin-top:6px">取咖号每日重置 · 外带号带「外」 · KDS未接通，出杯状态在叫号面板维护 · 杯贴为预览，标签打印机未接通</div>'
  +'</details>';
__fsL100273.card.appendChild(__fsL100273.foot)
}
function __fsd100291(Lup,__this,__args){var __fsL100273={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100292,__fsc100293,__fsc100294,__fsc100295];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsc100297(__fsL100273){
__fsL100273.__up.cfSyncQueue();
__fsL100273.q=((S.queue||[]).filter(function(x){return x.num===__fsL100273.num})[0]);
__fsL100273.bill=(__fsL100273.q&&__fsL100273.q.billId?(S.bills||[]).filter(function(b){return b.id===__fsL100273.q.billId})[0]:null);
__fsL100273.items=(__fsL100273.q&&__fsL100273.q.itemsDetail?__fsL100273.q.itemsDetail:(__fsL100273.bill?(__fsL100273.bill.items||[])
  .filter(function(i){return i.status!=="returned"})
  .map(function(i){return{name:i.name,qty:i.qty,note:i.note||""}}):[]));
__fsL100273.label=(__fsL100273.q?(__fsL100273.q.numLabel||__fsL100273.q.num):__fsL100273.num);
__fsL100273.type=(__fsL100273.q?(__fsL100273.q.orderType||"堂食"):(__fsL100273.bill?__fsL100273.bill.orderType||"堂食":"堂食"));
__fsL100273.pickup=(__fsL100273.q?__fsL100273.q.pickupLabel:(__fsL100273.bill?__fsL100273.bill.pickupLabel:""));
__fsL100273.cups=([]);
__fsL100273.items.forEach(function(i){for(__fsL100273.k=(0);__fsL100273.k<(i.qty||1);__fsL100273.k++)__fsL100273.cups.push(i)});
}
function __fsc100298(__fsL100273){
showModal("<h2>杯贴预览 · "+esc(__fsL100273.label)+" 号</h2>"
  +'<div class="muted">标签打印机未接通，以下为每杯一张的杯贴内容预览</div>'
  +(__fsL100273.cups.length?__fsL100273.cups.map(function(i,idx){
    return '<div class="cf-label"><div class="row" style="align-items:center">'
     +'<b style="font-size:26px">'+esc(__fsL100273.label)+' 号</b>'
     +'<span class="badge '+(__fsL100273.type!=="堂食"?"b-busy":"b-free")+'">'+esc(__fsL100273.type)+'</span>'
     +(__fsL100273.pickup?'<span class="badge b-res">预约 '+esc(__fsL100273.pickup)+'</span>':"")
     +'<span class="grow"></span><span class="muted">'+(idx+1)+"/"+__fsL100273.cups.length+'</span></div>'
     +'<div style="font-size:20px;font-weight:700;margin-top:6px">'+esc(i.name)+'</div>'
     +(i.note?'<div class="muted" style="font-size:16px">'+esc(i.note)+'</div>':"")
     +'<div class="muted">'+esc((S.store&&S.store.name)||"")+' · '+esc(__fsL100273.q?__fsL100273.q.time||"":__fsL100273.bill?__fsL100273.bill.time||"":"")+'</div></div>'}).join("")
   :'<div class="muted" style="margin-top:10px">这单没有明细</div>')
  +'<div class="foot"><button class="btn pri big" data-act="close">关闭</button></div>',true)
}
function __fsd100296(Lup,__this,__args,num){var __fsL100273={__up:Lup,__this:__this,__args:__args};__fsL100273.num=num;var __hs=[__fsc100297,__fsc100298];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsc100300(__fsL100273){
__fsL100273.raw=((document.getElementById("cf-void-num")||{}).value||"");
__fsL100273.num=(parseInt(String(__fsL100273.raw).replace(/[^0-9]/g,""),10));
__fsL100273.box=(document.getElementById("cfVoidRes"));
if(!__fsL100273.box)return {__r:1,v:undefined};
__fsL100273.__up.cfSyncQueue();
__fsL100273.q=((S.queue||[]).filter(function(x){return x.num===__fsL100273.num})[0]);
__fsL100273.bill=(__fsL100273.q&&__fsL100273.q.billId?(S.bills||[]).filter(function(b){return b.id===__fsL100273.q.billId})[0]:null);
if(!__fsL100273.bill)__fsL100273.bill=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&b.queueNum===__fsL100273.num&&billBizDate(b)===today()})[0];
if(!__fsL100273.bill){__fsL100273.box.innerHTML='<div class="muted">今天没有取咖号 '
  +esc(__fsL100273.raw||"")+' 的订单，核对号码再查</div>';return {__r:1,v:undefined};}
__fsL100273.state=(__fsL100273.q?__fsL100273.q.state:(__fsL100273.bill.voided?"void":"done"));
__fsL100273.served=(["ready","called","passed","done"].indexOf(__fsL100273.state)>=0);
}
function __fsc100301(__fsL100273){
__fsL100273.needBoss=(__fsL100273.served&&!isBossRole());
__fsL100273.box.innerHTML='<div class="card"><div class="row" style="align-items:center">'
  +'<b style="font-size:22px">'+esc(__fsL100273.bill.queueLabel||__fsL100273.__up.cfLabel(__fsL100273.bill.queueNum,__fsL100273.bill.orderType))
  +' 号</b><span class="badge b-free">'+esc(__fsL100273.bill.orderType||"堂食")+'</span>'
  +'<span class="badge b-busy">'+__fsL100273.__up.cfStateText(__fsL100273.state)+'</span>'
  +'<span class="grow"></span><b class="money">'+money(__fsL100273.bill.paid)+'</b></div>'
  +'<div class="muted" style="margin:6px 0">'+esc(__fsL100273.bill.id)+' · '+esc(__fsL100273.bill.time||"")
  +' · '+esc(__fsL100273.bill.method||"")+(__fsL100273.bill.voided?" · 已退单":"")+'</div>'
  +(__fsL100273.bill.items||[]).filter(function(i){return i.status!=="returned"})
   .map(function(i){return '<div class="row"><span class="grow">'+esc(i.name)
    +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
    +'</span><span>x'+i.qty+'</span><span class="money" style="width:80px;text-align:right">'
    +money(i.price*i.qty)+'</span></div>'}).join("")
  +(__fsL100273.bill.voided?'<div class="cf-missing">这单已经退单，不能重复退</div>'
    :__fsL100273.needBoss?'<div class="cf-missing">已出杯/已取咖的单退单要店长权限，请店长登录后退</div>'
    :'<label class="f" style="margin-top:10px"><span>退单原因</span>'
     +'<select id="cf-void-reason">'
     +["做错","客人不要","质量","其他"].map(function(r){
       return "<option>"+r+"</option>"}).join("")+'</select></label>'
     +'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-cf-act="void-go" data-id="'+__fsL100273.bill.id+'">去退单（整单/勾选）</button></div>')
  +'</div>'
}
function __fsd100299(Lup,__this,__args){var __fsL100273={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100300,__fsc100301];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsc100302(__fsL100273){
__fsL100273.cfOn=function cfOn(){try{return typeof bizModeName==="function"&&bizModeName()==="咖啡"}catch(e){return false}};
__fsL100273.cfR2=function cfR2(n){return Math.round((+n||0)*100)/100};
}
function __fsc100303(__fsL100273){
__fsL100273.cfCfg=function cfCfg(){
 if(!S.coffeeCfg||typeof S.coffeeCfg!=="object")S.coffeeCfg={};
 var c=S.coffeeCfg;
 if(!c.packMode)c.packMode="perCupDish"; /* perCupDish按饮品packFee / perOrder每单 / perCup每杯 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.packFeePerCup==null)c.packFeePerCup=0.5;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(!Array.isArray(c.addons)||!c.addons.length)
  c.addons=__fsL100273.CF_ADDONS_DEF.map(function(a){return{name:a[0],delta:a[1],soldout:false}});
 if(!c.defaults)c.defaults={cup:"中杯",temp:"热",sugar:"无糖",strength:"标准浓度",milk:"牛奶"};
 return c};
}
function __fsc100304(__fsL100273){
__fsL100273.cfType=function cfType(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t};
__fsL100273.cfLabel=function cfLabel(num,type){return ((type==="外带"||type==="自取")?"外":"")+num};
__fsL100273.cfPickupMin=function cfPickupMin(){return +S.coffeePickupMin||0};
__fsL100273.cfPickupAt=function cfPickupAt(){var m=__fsL100273.cfPickupMin();return m?Date.now()+m*60000:0};
__fsL100273.cfTimeLabel=function cfTimeLabel(ts){if(!ts)return"";var d=new Date(ts);
 return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)};
__fsL100273.cfCups=function cfCups(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+(i.qty||0)},0)};
}
function __fsc100305(__fsL100273){
__fsL100273.cfPackFee=function cfPackFee(order){
 var c=__fsL100273.cfCfg(),type=__fsL100273.cfType();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return __fsL100273.cfR2(c.packFeePerOrder);
 if(c.packMode==="perCup")return __fsL100273.cfR2(c.packFeePerCup*__fsL100273.cfCups(order));
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return __fsL100273.cfR2(s)};
__fsL100273.cfCatHidden=function cfCatHidden(cat){
 if(__fsL100273.CF_MILK_CATS.indexOf(cat)>=0)return true;       /* 咖啡与奶茶严格分开 */
 if(S.coffeeSeeded&&__fsL100273.CF_OTHER_CATS.indexOf(cat)>=0)return true;
 return false};
}
function __fsc100306(__fsL100273){
__fsL100273.cfHideEl=function cfHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-cf-hidden","1")}};
__fsL100273.cfIsolate=function cfIsolate(){return __fsd100275(__fsL100273,this,arguments)};
__fsL100273.cfEnsureDay=function cfEnsureDay(){return __fsd100278(__fsL100273,this,arguments)};
__fsL100273.cfSyncQueue=function cfSyncQueue(){return __fsd100282(__fsL100273,this,arguments)};
__fsL100273.cfPending=function cfPending(){__fsL100273.cfSyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})};
__fsL100273.cfStateText=function cfStateText(s){return {making:"制作中",ready:"已出杯·可叫号",
 called:"已叫号",passed:"过号",done:"已取咖",void:"已退单"}[s]||s};
__fsL100273.cfGroups=function cfGroups(){
 return [
  {key:"cup",name:"杯型",required:true,multi:false,options:[
   {name:"中杯",delta:0},{name:"大杯",delta:3},{name:"超大杯",delta:6}]},
  {key:"temp",name:"温度",required:true,multi:false,options:[
   {name:"热",delta:0},{name:"温热",delta:0},{name:"正常冰",delta:0},
   {name:"少冰",delta:0},{name:"去冰",delta:0}]},
  {key:"sugar",name:"糖度",required:true,multi:false,options:[
   {name:"无糖",delta:0},{name:"少糖",delta:0},{name:"标准糖",delta:0},
   {name:"多糖",delta:0}]},
  {key:"strength",name:"浓度",required:true,multi:false,options:[
   {name:"标准浓度",delta:0},{name:"加一份浓缩",delta:5},{name:"低因",delta:0}]},
  {key:"milk",name:"奶类",required:true,multi:false,options:[
   {name:"牛奶",delta:0},{name:"燕麦奶",delta:3},{name:"豆奶",delta:3},
   {name:"去奶",delta:0}]},
  {key:"addons",name:"加料",required:false,multi:true,
   options:__fsL100273.cfCfg().addons.map(function(a){
    return{name:"加"+a.name,raw:a.name,delta:+a.delta||0,soldout:!!a.soldout}})}
 ]};
__fsL100273.cfSpecOpen=function cfSpecOpen(dishId,editKey){return __fsd100286(__fsL100273,this,arguments,dishId,editKey)};
__fsL100273.cfSpecCalc=function cfSpecCalc(){
 var d=dishById(__fsL100273._cfSpec.dishId),groups=__fsL100273.cfGroups(),delta=0,missing=[],summary=[];
 groups.forEach(function(g){
  var sel=g.multi?(__fsL100273._cfSpec.sel[g.key]||[]):(__fsL100273._cfSpec.sel[g.key]?[__fsL100273._cfSpec.sel[g.key]]:[]);
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(n){
   var o=g.options.filter(function(x){return x.name===n})[0];
   if(o){delta+=+o.delta||0;summary.push(o.name)}})});
 return{d:d,groups:groups,delta:__fsL100273.cfR2(delta),missing:missing,summary:summary,
  unit:__fsL100273.cfR2(d.price+delta),total:__fsL100273.cfR2((d.price+delta)*__fsL100273._cfSpec.qty)}};
}
function __fsc100307(__fsL100273){
__fsL100273.cfSpecRender=function cfSpecRender(){
 if(!__fsL100273._cfSpec)return;
 var c=__fsL100273.cfSpecCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +'<div class="muted">'+esc(d.cat||"")+" · "+money(d.price)
  +(d.member!=null&&d.member<d.price?" · 会员价 "+money(d.member):"")+"</div>"
  +(d.soldout?'<div class="cf-missing">这杯已售罄（沽清），不能加入</div>':"");
 c.groups.forEach(function(g){
  h+='<div class="cf-group"><div class="row" style="align-items:center"><b>'
   +g.name+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="cf-opts">'
   +g.options.map(function(o){
    var on=g.multi?(__fsL100273._cfSpec.sel[g.key]||[]).indexOf(o.name)>=0
                   :__fsL100273._cfSpec.sel[g.key]===o.name;
    return '<button class="cf-opt'+(on?" on":"")+'" data-cf-act="spec-opt"'
     +' data-g="'+g.key+'" data-n="'+esc(o.name)+'"'
     +(o.soldout?" disabled":"")+'>'
     +'<span>'+esc(o.name)+'</span>'
     +'<span class="cf-opt-delta">'+(o.soldout?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):"含"))+'</span></button>'}).join("")
   +'</div></div>'});
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>杯数</span><button class="btn big" data-cf-act="spec-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+__fsL100273._cfSpec.qty+'</b>'
  +'<button class="btn big" data-cf-act="spec-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="cf-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><span class="grow"></span>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cf-act="spec-add"'
  +((c.missing.length||d.soldout)?" disabled":"")+'>'
  +(__fsL100273._cfSpec.editKey?"保存规格":"加入订单")+" "+money(c.total)+'</button></div>';
 showModal(h,true)};
__fsL100273.cfSpecNote=function cfSpecNote(){var s=__fsL100273._cfSpec.sel;
 return [s.cup,s.temp,s.sugar,s.strength,s.milk].concat(s.addons||[]).filter(Boolean).join(" ")};
}
function __fsc100308(__fsL100273){
__fsL100273.cfSpecAdd=function cfSpecAdd(){
 var c=__fsL100273.cfSpecCalc();
 if(c.d.soldout){toast(c.d.name+" 已售罄");return}
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var groups=__fsL100273.cfGroups();
 var cupDelta=0,addonDelta=0;
 groups.forEach(function(g){
  var sel=g.multi?(__fsL100273._cfSpec.sel[g.key]||[]):[__fsL100273._cfSpec.sel[g.key]];
  sel.forEach(function(n){var o=g.options.filter(function(x){return x.name===n})[0];
   if(!o)return;
   if(g.key==="cup")cupDelta+=+o.delta||0;
   else addonDelta+=+o.delta||0})});
 var spec={cup:__fsL100273._cfSpec.sel.cup,temp:__fsL100273._cfSpec.sel.temp,sugar:__fsL100273._cfSpec.sel.sugar,
  strength:__fsL100273._cfSpec.sel.strength,milk:__fsL100273._cfSpec.sel.milk,
  addons:(__fsL100273._cfSpec.sel.addons||[]).slice()};
 var note=__fsL100273.cfSpecNote();
 if(__fsL100273._cfSpec.editKey){
  var line=(S.fastCart||[]).filter(function(i){return i.key===__fsL100273._cfSpec.editKey})[0];
  if(line){line.price=c.unit;line.qty=__fsL100273._cfSpec.qty;line.note=note;
   line.coffeeSpec=spec;line._cupInPrice=cupDelta;line._addonInPrice=addonDelta;
   line.basePrice=c.d.price}
  __fsL100273._cfSpec=null;save();closeModal();render();toast("规格已改："+note);
  return}
 /* 每杯独立一行：同单多杯不同规格互不合并 */
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"咖啡规格",
  qty:__fsL100273._cfSpec.qty,note:note,status:"new",weight:0,coffeeSpec:spec,
  _cupInPrice:cupDelta,_addonInPrice:addonDelta});
 __fsL100273._cfSpec=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))};
}
