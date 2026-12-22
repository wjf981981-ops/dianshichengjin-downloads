/* split-deep2: modules/staff/25-supply-security.js 第762-1308行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc106699(__fsL106698){
__fsL106698.tl=function tl(o,text){o.timeline=o.timeline||[];
  o.timeline.push({t:localToday()+" "+nowT(),text:text})};
__fsL106698.spGuard=function spGuard(obj,expect,label){
  if(obj&&obj.status===expect)return true;
  toast(label+"：当前状态「"+((obj&&obj.status)||"不存在")+"」，不能重复操作");return false};
}
function __fsc106789(__fsL106698){
spTab=__fsL106698.v;
render();
return {__b:1};
}
function __fsf106745(__fsL106698){var __fso106790=__fsc106789(__fsL106698);if(__fso106790){if(__fso106790.__r||__fso106790.__c)return __fso106790;if(__fso106790.__b)return {__m:1}}return __fsf106746(__fsL106698);}
function __fsc106791(__fsL106698){
window._spRows=spReadRows();
window._spRows.push({itemId:__fsL106698.sp.items[0].id,qty:1});
$("#spRows").innerHTML=spRowsHtml(__fsL106698.el.getAttribute("data-k"));
return {__b:1};
}
function __fsf106746(__fsL106698){var __fso106792=__fsc106791(__fsL106698);if(__fso106792){if(__fso106792.__r||__fso106792.__c)return __fso106792;if(__fso106792.__b)return {__m:1}}return __fsf106747(__fsL106698);}
function __fsc106793(__fsL106698){
window._spRows=spReadRows();
window._spRows.splice(parseInt(__fsL106698.v,10),1);
if(!window._spRows.length)window._spRows=[{itemId:__fsL106698.sp.items[0].id,qty:1}];
$("#spRows").innerHTML=spRowsHtml(__fsL106698.el.getAttribute("data-k"));
return {__b:1};
}
function __fsf106747(__fsL106698){var __fso106794=__fsc106793(__fsL106698);if(__fso106794){if(__fso106794.__r||__fso106794.__c)return __fso106794;if(__fso106794.__b)return {__m:1}}return __fsf106748(__fsL106698);}
function __fsc106795(__fsL106698){
spModalOrder();
return {__b:1};
}
function __fsf106748(__fsL106698){var __fso106796=__fsc106795(__fsL106698);if(__fso106796){if(__fso106796.__r||__fso106796.__c)return __fso106796;if(__fso106796.__b)return {__m:1}}return __fsf106749(__fsL106698);}
function __fsc106797(__fsL106698){
{
  __fsL106698.rows=(spReadRows());
  if(!__fsL106698.rows.length){toast("至少填一种货品和数量");return {__b:1};}
  __fsL106698.store=($("#od-store").value);
  __fsL106698.o=({id:uid("od"),no:"DH"+localToday().replace(/-/g,"")
    +String(__fsL106698.sp.seq.od++).padStart(2,"0"),store:__fsL106698.store,
   items:__fsL106698.rows.map(function(r){return {itemId:r.itemId,qty:r.qty,got:0}}),
   status:"待确认",t:localToday()+" "+nowT(),deliverDate:$("#od-date").value,
   driver:"",vehicle:"",temp:"",signBy:"",diff:"",timeline:[]});
  __fsL106698.tl(__fsL106698.o,__fsL106698.store+" 提交订货单");
  __fsL106698.sp.orders.unshift(__fsL106698.o);save();closeModal();spTab="orders";render();
  toast("订货单已提交，中央厨房确认后配送");return {__b:1};}
}
function __fsf106749(__fsL106698){var __fso106798=__fsc106797(__fsL106698);if(__fso106798){if(__fso106798.__r||__fso106798.__c)return __fso106798;if(__fso106798.__b)return {__m:1}}return __fsf106750(__fsL106698);}
function __fsc106799(__fsL106698){
{__fsL106698.o1=(spOrderById(__fsL106698.v));
  if(!__fsL106698.spGuard(__fsL106698.o1,"待确认","确认订单"))return {__b:1};
  __fsL106698.o1.status="已确认";__fsL106698.tl(__fsL106698.o1,"中央厨房已确认订单");save();render();toast("订单已确认");return {__b:1};}
}
function __fsf106750(__fsL106698){var __fso106800=__fsc106799(__fsL106698);if(__fso106800){if(__fso106800.__r||__fso106800.__c)return __fso106800;if(__fso106800.__b)return {__m:1}}return __fsf106751(__fsL106698);}
function __fsc106801(__fsL106698){
{__fsL106698.o2=(spOrderById(__fsL106698.v));
  if(!__fsL106698.o2){toast("订货单不存在");return {__b:1};}
  /* T360 配送中异常终止: 已发车量退回中央仓并留痕; 已签收/已取消禁撤销 */
  if(["待确认","已确认","备货中","配送中"].indexOf(__fsL106698.o2.status)<0){
   toast("取消订单：当前状态「"+__fsL106698.o2.status+"」，不能撤销");return {__b:1};}
  __fsL106698._wasShip=(__fsL106698.o2.status==="配送中");__fsL106698._back=([]);
  if(__fsL106698._wasShip)(__fsL106698.o2.items||[]).forEach(function(x){
   var _sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
   if(_sent>0){
    if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
     spAddAllocBatches(x.itemId,spCentralWh(spItem(x.itemId)),
      x.batchAlloc,"配送异常终止退回 "+__fsL106698.o2.no,_sent);
    else spAddBatch(x.itemId,spCentralWh(spItem(x.itemId)),_sent,"",
     "配送异常终止退回 "+__fsL106698.o2.no);
    __fsL106698._back.push(spItem(x.itemId).name+" "+_sent+spItem(x.itemId).unit)}});
  __fsL106698.o2.status="已取消";
  __fsL106698.tl(__fsL106698.o2,__fsL106698._wasShip?"配送异常终止，货物退回中央仓"+(__fsL106698._back.length?"："+__fsL106698._back.join("、"):"")
   :"订单已取消");
  save();render();
  toast(__fsL106698._wasShip?"配送已终止，货物已退回中央仓":"订单已取消");return {__b:1};}
}
function __fsf106751(__fsL106698){var __fso106802=__fsc106801(__fsL106698);if(__fso106802){if(__fso106802.__r||__fso106802.__c)return __fso106802;if(__fso106802.__b)return {__m:1}}return __fsf106752(__fsL106698);}
function __fsc106803(__fsL106698){
{__fsL106698.o3=(spOrderById(__fsL106698.v));
  if(!__fsL106698.spGuard(__fsL106698.o3,"已确认","开始备货"))return {__b:1};
  __fsL106698.o3.status="备货中";__fsL106698.tl(__fsL106698.o3,"中央厨房开始备货（按批次效期先进先出）");
  save();render();toast("开始备货");return {__b:1};}
}
function __fsf106752(__fsL106698){var __fso106804=__fsc106803(__fsL106698);if(__fso106804){if(__fso106804.__r||__fso106804.__c)return __fso106804;if(__fso106804.__b)return {__m:1}}return __fsf106753(__fsL106698);}
function __fsc106805(__fsL106698){
spModalShip(spOrderById(__fsL106698.v));
return {__b:1};
}
function __fsf106753(__fsL106698){var __fso106806=__fsc106805(__fsL106698);if(__fso106806){if(__fso106806.__r||__fso106806.__c)return __fso106806;if(__fso106806.__b)return {__m:1}}return __fsf106754(__fsL106698);}
function __fsc106807(__fsL106698){
{__fsL106698.o4=(spOrderById(__fsL106698.v));
  if(!__fsL106698.spGuard(__fsL106698.o4,"备货中","发车配送"))return {__b:1};
  __fsL106698.short=([]);__fsL106698.sentTotal=(0);
  __fsL106698.o4.items.forEach(function(x){var i=spItem(x.itemId);
   x.batchAlloc=[];
   var got=spConsume(x.itemId,spCentralWh(i),x.qty,x.batchAlloc);
   x.sent=got;__fsL106698.sentTotal+=got;
   if(got<x.qty)__fsL106698.short.push(i.name+" 订 "+x.qty+i.unit+" 实际发车 "+got+i.unit)});
  if(__fsL106698.sentTotal<=0){toast("中央仓无可用库存（过期批次不发车），不能发车");return {__b:1};}
  __fsL106698.o4.driver=$("#sh-driver").value;__fsL106698.o4.vehicle=$("#sh-vehicle").value;
  __fsL106698.tp=($("#sh-temp"));__fsL106698.o4.temp=__fsL106698.tp?__fsL106698.tp.value:"";
  __fsL106698.o4.status="配送中";
  __fsL106698.tl(__fsL106698.o4,"冷链车发车，司机 "+__fsL106698.o4.driver+" "+__fsL106698.o4.vehicle
   +(__fsL106698.o4.temp?"，车厢温度 "+__fsL106698.o4.temp:"")
   +(__fsL106698.short.length?"；缺货按实际发车："+__fsL106698.short.join("；"):""));
  save();closeModal();render();
  toast(__fsL106698.short.length?"已按实际量发车，缺货："+__fsL106698.short.join("；"):"已发车配送");return {__b:1};}
}
function __fsf106754(__fsL106698){var __fso106808=__fsc106807(__fsL106698);if(__fso106808){if(__fso106808.__r||__fso106808.__c)return __fso106808;if(__fso106808.__b)return {__m:1}}return __fsf106755(__fsL106698);}
function __fsc106809(__fsL106698){
{__fsL106698.o5=(spOrderById(__fsL106698.v));
  showModal("<h2>记录车厢温度</h2>"
   +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>当前车厢温度</span>'
   +'<input id="tp-val" value="'+esc(__fsL106698.o5.temp||"3.0℃")+'"></label>'
   +'<p class="muted">冷藏应保持 0~4℃，冷冻 -18℃ 以下，超温请立即检查。</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="order-temp-save" data-v="'+__fsL106698.o5.id+'">保存温度</button></div>',true);
  return {__b:1};}
}
function __fsf106755(__fsL106698){var __fso106810=__fsc106809(__fsL106698);if(__fso106810){if(__fso106810.__r||__fso106810.__c)return __fso106810;if(__fso106810.__b)return {__m:1}}return __fsf106756(__fsL106698);}
function __fsc106811(__fsL106698){
{__fsL106698.o6=(spOrderById(__fsL106698.v));
  if(!__fsL106698.spGuard(__fsL106698.o6,"配送中","记录温度"))return {__b:1};
  __fsL106698.o6.temp=$("#tp-val").value;
  __fsL106698.tl(__fsL106698.o6,"车厢温度记录 "+__fsL106698.o6.temp);
  save();closeModal();render();toast("温度已记录");return {__b:1};}
}
function __fsf106756(__fsL106698){var __fso106812=__fsc106811(__fsL106698);if(__fso106812){if(__fso106812.__r||__fso106812.__c)return __fso106812;if(__fso106812.__b)return {__m:1}}return __fsf106757(__fsL106698);}
function __fsc106813(__fsL106698){
spModalSign(spOrderById(__fsL106698.v));
return {__b:1};
}
function __fsf106757(__fsL106698){var __fso106814=__fsc106813(__fsL106698);if(__fso106814){if(__fso106814.__r||__fso106814.__c)return __fso106814;if(__fso106814.__b)return {__m:1}}return __fsf106758(__fsL106698);}
function __fsc106817(__fsL106698){
__fsL106698.i=(spItem(__fsL106698.x.itemId));
__fsL106698.sent=((__fsL106698.x.sent===undefined||__fsL106698.x.sent===null)?__fsL106698.x.qty:__fsL106698.x.sent);
__fsL106698.got=(parseFloat(($("#sg-got-"+__fsL106698.idx)||{}).value));
if(isNaN(__fsL106698.got))__fsL106698.got=__fsL106698.sent;
__fsL106698.got=Math.max(0,Math.min(__fsL106698.sent,__fsL106698.got));
__fsL106698.x.got=__fsL106698.got;
if(__fsL106698.got>0){
    if(Array.isArray(__fsL106698.x.batchAlloc)&&__fsL106698.x.batchAlloc.length)
     spAddAllocBatches(__fsL106698.x.itemId,__fsL106698.__up.storeWh,__fsL106698.x.batchAlloc,
      "中央厨房配送 "+__fsL106698.__up.o7.no,__fsL106698.got);
    else spAddBatch(__fsL106698.x.itemId,__fsL106698.__up.storeWh,__fsL106698.got,"","中央厨房配送 "+__fsL106698.__up.o7.no)}
}
function __fsc106818(__fsL106698){
if(__fsL106698.got<__fsL106698.sent){
    __fsL106698.shortQty=(Math.round((__fsL106698.sent-__fsL106698.got)*1000)/1000);
    __fsL106698.shortStatus=(__fsL106698.__up.shortAct==="return"?"已退回中央仓"
     :__fsL106698.__up.shortAct==="scrap"?"已报损":"待查");
    __fsL106698.__up.shortages.push({itemId:__fsL106698.x.itemId,name:__fsL106698.i.name,unit:__fsL106698.i.unit,
     ordered:__fsL106698.x.qty,sent:__fsL106698.sent,got:__fsL106698.got,short:__fsL106698.shortQty,
     status:__fsL106698.shortStatus,handledAt:__fsL106698.shortStatus==="待查"?""
      :localToday()+" "+nowT(),handledBy:__fsL106698.shortStatus==="待查"?"":__fsL106698.__up.by});
    /* T362 差额必须有库存去向：退回中央仓补批次，报损记报损单，
       待查挂账在订单上可后续处理，不再悬空 */
    if(__fsL106698.__up.shortAct==="return"){
     if(Array.isArray(__fsL106698.x.batchAlloc)&&__fsL106698.x.batchAlloc.length)
      spAddAllocBatches(__fsL106698.x.itemId,spCentralWh(__fsL106698.i),__fsL106698.x.batchAlloc,
       "签收短收退回 "+__fsL106698.__up.o7.no,__fsL106698.shortQty);
     else spAddBatch(__fsL106698.x.itemId,spCentralWh(__fsL106698.i),__fsL106698.shortQty,"",
      "签收短收退回 "+__fsL106698.__up.o7.no)}
    else if(__fsL106698.__up.shortAct==="scrap"){
     if(Array.isArray(__fsL106698.x.batchAlloc)&&__fsL106698.x.batchAlloc.length)
      spAddAllocBatches(__fsL106698.x.itemId,"",__fsL106698.x.batchAlloc,"",__fsL106698.shortQty);
     __fsL106698.__up.sp.scraps=__fsL106698.__up.sp.scraps||[];
     __fsL106698.bp=(spBestPrice(__fsL106698.i));
     __fsL106698.__up.sp.scraps.unshift({id:uid("sc"),batchId:"",itemId:__fsL106698.x.itemId,
      whId:spCentralWh(__fsL106698.i),qty:__fsL106698.shortQty,unit:__fsL106698.i.unit,
      amount:Math.round(__fsL106698.shortQty*(__fsL106698.bp?__fsL106698.bp.price:0)*100)/100,
      reason:"签收短收",note:__fsL106698.__up.o7.no+" "+__fsL106698.__up.o7.store+"签收短收",
      by:__fsL106698.__up.by,t:localToday()+" "+nowT(),prodDate:"",expDate:"",
      supBatch:"",supplierId:""})}
    __fsL106698.__up.diffs.push(__fsL106698.i.name+" 发车 "+__fsL106698.sent+__fsL106698.i.unit+" 实收 "+__fsL106698.got+__fsL106698.i.unit
     +" 短收 "+__fsL106698.shortQty+__fsL106698.i.unit+"（"+__fsL106698.shortStatus+"）")}
   else if(__fsL106698.sent<__fsL106698.x.qty)__fsL106698.__up.diffs.push(__fsL106698.i.name+" 订 "+__fsL106698.x.qty+__fsL106698.i.unit+" 发车实收 "+__fsL106698.got+__fsL106698.i.unit+" 中央仓缺货 "+(Math.round((__fsL106698.x.qty-__fsL106698.sent)*100)/100)+__fsL106698.i.unit)
}
function __fsd106816(Lup,__this,__args,x,idx){var __fsL106698={__up:Lup,__this:__this,__args:__args};__fsL106698.x=x;__fsL106698.idx=idx;var __hs=[__fsc106817,__fsc106818];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106698);if(__o&&__o.__r)return __o.v}}
function __fsp106815(__fsL106698){return (function (x,idx){return __fsd106816(__fsL106698,this,arguments,x,idx)})}
function __fsc106819(__fsL106698){
__fsL106698.o7=(spOrderById(__fsL106698.v));
if(!__fsL106698.spGuard(__fsL106698.o7,"配送中","门店签收"))return {__b:1};
__fsL106698.by=(($("#sg-by").value||"").trim());
if(!__fsL106698.by){toast("请填签收人");return {__b:1};}
__fsL106698.storeWh=(spStoreWh(__fsL106698.o7.store));
if(!__fsL106698.storeWh){toast(__fsL106698.o7.store+" 没有门店仓，请先在多仓库存新建门店仓再签收");return {__b:1};}
__fsL106698.o7.signBy=__fsL106698.by;
__fsL106698.diffs=([]);__fsL106698.shortages=([]);
__fsL106698.shortAct=(($("#sg-short-act")||{}).value||"pending");
void((__fsL106698.o7.items).forEach(__fsp106815(__fsL106698)));
__fsL106698.o7.shortages=__fsL106698.shortages;
__fsL106698.manualDiff=(($("#sg-diff").value||"").trim());
__fsL106698.o7.diff=[__fsL106698.diffs.join("；"),__fsL106698.manualDiff].filter(Boolean).join("；");
__fsL106698.o7.status="已签收";
__fsL106698.tl(__fsL106698.o7,__fsL106698.o7.store+" 已签收，签收人 "+__fsL106698.by+(__fsL106698.o7.diff?"，差异："+__fsL106698.o7.diff:"，无差异"));
save();
closeModal();
render();
toast("签收完成，已入"+__fsL106698.o7.store+"门店仓");
return {__b:1};
}
function __fsf106758(__fsL106698){var __fso106820=__fsc106819(__fsL106698);if(__fso106820){if(__fso106820.__r||__fso106820.__c)return __fso106820;if(__fso106820.__b)return {__m:1}}return __fsf106759(__fsL106698);}
function __fsc106821(__fsL106698){
__fsL106698.osh=(spOrderById(__fsL106698.v));
if(!__fsL106698.osh){toast("订货单不存在");return {__b:1};}
__fsL106698.pend=((__fsL106698.osh.shortages||[]).filter(function(s){
   return !s.status||s.status==="待查"}));
if(!__fsL106698.pend.length){toast("没有待查短收差额，不能重复处理");return {__b:1};}
__fsL106698.oshBy=(__fsL106698.osh.signBy||"");
try{__fsL106698.oshBy=loginPersonName()||__fsL106698.oshBy}catch(e){}
}
function __fsc106822(__fsL106698){
__fsL106698.pend.forEach(function(s){
   var si2=spItem(s.itemId);
   var _line=(__fsL106698.osh.items||[]).filter(function(x){
    return x.itemId===s.itemId})[0];
   if(__fsL106698.act==="order-short-return"){
    if(_line&&Array.isArray(_line.batchAlloc)&&_line.batchAlloc.length)
     spAddAllocBatches(s.itemId,spCentralWh(si2),_line.batchAlloc,
      "签收短收退回 "+__fsL106698.osh.no,s.short);
    else spAddBatch(s.itemId,spCentralWh(si2),s.short,"",
     "签收短收退回 "+__fsL106698.osh.no);
    s.status="已退回中央仓"}
   else{
    __fsL106698.sp.scraps=__fsL106698.sp.scraps||[];
    var bp2=spBestPrice(si2);
    __fsL106698.sp.scraps.unshift({id:uid("sc"),batchId:"",itemId:s.itemId,
     whId:spCentralWh(si2),qty:s.short,unit:si2.unit,
     amount:Math.round(s.short*(bp2?bp2.price:0)*100)/100,
     reason:"签收短收",note:__fsL106698.osh.no+" "+__fsL106698.osh.store+"签收短收",
     by:__fsL106698.oshBy,t:localToday()+" "+nowT(),prodDate:"",expDate:"",
     supBatch:"",supplierId:""});
    s.status="已报损"}
   s.handledAt=localToday()+" "+nowT();s.handledBy=__fsL106698.oshBy});
__fsL106698.tl(__fsL106698.osh,"短收差额已处理："+__fsL106698.pend.map(function(s){
   return (s.name||spItem(s.itemId).name)+" "+s.short
    +(s.unit||spItem(s.itemId).unit)+" "+s.status}).join("；"));
save();
render();
toast("短收差额已"+(__fsL106698.act==="order-short-return"
   ?"退回中央仓":"报损")+"，三方账已对平");
return {__b:1};
}
function __fsf106759(__fsL106698){var __fso106823=__fsc106821(__fsL106698);if(!__fso106823)__fso106823=__fsc106822(__fsL106698);if(__fso106823){if(__fso106823.__r||__fso106823.__c)return __fso106823;if(__fso106823.__b)return {__m:1}}return __fsf106760(__fsL106698);}
function __fsc106824(__fsL106698){
spModalTrack(spOrderById(__fsL106698.v));
return {__b:1};
}
function __fsf106760(__fsL106698){var __fso106825=__fsc106824(__fsL106698);if(__fso106825){if(__fso106825.__r||__fso106825.__c)return __fso106825;if(__fso106825.__b)return {__m:1}}return __fsf106761(__fsL106698);}
function __fsc106826(__fsL106698){
spModalPurchase();
return {__b:1};
}
function __fsf106761(__fsL106698){var __fso106827=__fsc106826(__fsL106698);if(__fso106827){if(__fso106827.__r||__fso106827.__c)return __fso106827;if(__fso106827.__b)return {__m:1}}return __fsf106762(__fsL106698);}
function __fsc106828(__fsL106698){
{
  __fsL106698.rows2=(spReadRows());
  if(!__fsL106698.rows2.length){toast("至少填一种货品和数量");return {__b:1};}
  __fsL106698.supId=($("#pu-supplier").value);
  __fsL106698.items2=(__fsL106698.rows2.map(function(r){var i=spItem(r.itemId);
   var p=(i.prices||[]).filter(function(x){return x.supplierId===__fsL106698.supId})[0];
   return {itemId:r.itemId,qty:r.qty,price:p?p.price:0}}));
  __fsL106698.noPrice=(__fsL106698.items2.filter(function(x){return !x.price}));
  if(__fsL106698.noPrice.length){toast("该供应商没有「"
   +__fsL106698.noPrice.map(function(x){return spItem(x.itemId).name}).join("、")
   +"」的报价，请换供应商或先在货品档案里加报价");return {__b:1};}
  __fsL106698.total=(__fsL106698.items2.reduce(function(n,x){return n+x.qty*x.price},0));
  __fsL106698.sp.purchases.unshift({id:uid("pu"),
   no:"CG"+localToday().replace(/-/g,"")+String(__fsL106698.sp.seq.pu++).padStart(2,"0"),
   supplierId:__fsL106698.supId,items:__fsL106698.items2,total:__fsL106698.total,status:"待审批",
   t:localToday()+" "+nowT(),eta:$("#pu-eta").value,approver:"",
   whId:$("#pu-wh").value,billed:false});
  save();closeModal();spTab="purchase";render();
  toast("采购单已提交审批，金额 "+money(__fsL106698.total));return {__b:1};}
}
function __fsf106762(__fsL106698){var __fso106829=__fsc106828(__fsL106698);if(__fso106829){if(__fso106829.__r||__fso106829.__c)return __fso106829;if(__fso106829.__b)return {__m:1}}return __fsf106763(__fsL106698);}
function __fsc106830(__fsL106698){
__fsL106698.pu=(__fsL106698.sp.purchases.filter(function(x){return x.id===__fsL106698.v})[0]);
if(!__fsL106698.pu)return {__b:1};
__fsL106698.puExpect=({"pu-approve":"待审批","pu-reject":"待审批","pu-order":"已批准",
   "pu-arrive":"已下单","pu-inbound":"已到货"}[__fsL106698.act]);
if(!__fsL106698.spGuard(__fsL106698.pu,__fsL106698.puExpect,"采购操作"))return {__b:1};
}
function __fsc106831(__fsL106698){
if(__fsL106698.act==="pu-approve"){__fsL106698.pu.status="已批准";__fsL106698.pu.approver="me";toast("采购已审批通过")}
  else if(__fsL106698.act==="pu-reject"){__fsL106698.pu.status="已驳回";toast("采购已驳回")}
  else if(__fsL106698.act==="pu-order"){__fsL106698.pu.status="已下单";
   toast("已下单给 "+spSupplier(__fsL106698.pu.supplierId).name)}
  else if(__fsL106698.act==="pu-arrive"){spModalArrive(__fsL106698.pu);return {__b:1};}
  else{__fsL106698.pu.status="已入库";
   __fsL106698.pu.items.forEach(function(x){
    var q=(x.qualifiedQty===undefined||x.qualifiedQty===null)?x.qty:x.qualifiedQty;
    if(q>0)spAddBatch(x.itemId,__fsL106698.pu.whId||spCentralWh(spItem(x.itemId)),q,
     __fsL106698.pu.supplierId,"采购入库 "+__fsL106698.pu.no,
     {prodDate:x.prodDate||"",expDate:x.expDate||"",supBatch:x.supBatch||"",
      unitPrice:x.acceptPrice||x.price})});
   toast("已按合格量入库，批次效期已生成")}
save();
render();
return {__b:1};
}
function __fsf106763(__fsL106698){var __fso106832=__fsc106830(__fsL106698);if(!__fso106832)__fso106832=__fsc106831(__fsL106698);if(__fso106832){if(__fso106832.__r||__fso106832.__c)return __fso106832;if(__fso106832.__b)return {__m:1}}return __fsf106764(__fsL106698);}
function __fsc106835(__fsL106698){
__fsL106698.i=(spItem(__fsL106698.x.itemId));
__fsL106698.arr=(parseFloat($("#ar-arr-"+__fsL106698.idx).value)||0);
__fsL106698.ok=(parseFloat($("#ar-ok-"+__fsL106698.idx).value)||0);
__fsL106698.rej=(parseFloat($("#ar-rej-"+__fsL106698.idx).value)||0);
__fsL106698.price=(parseFloat($("#ar-price-"+__fsL106698.idx).value)||0);
if(__fsL106698.arr<0||__fsL106698.ok<0||__fsL106698.rej<0)__fsL106698.__up.bad=__fsL106698.i.name+" 数量不能为负";
   else if(Math.abs(__fsL106698.ok+__fsL106698.rej-__fsL106698.arr)>0.001)__fsL106698.__up.bad=__fsL106698.i.name+" 合格+拒收必须等于实际到货";
   else if(__fsL106698.ok>__fsL106698.x.qty+0.001)__fsL106698.__up.bad=__fsL106698.i.name+" 合格量超过订货量 "+__fsL106698.x.qty+__fsL106698.i.unit;
   else if(__fsL106698.price<=0)__fsL106698.__up.bad=__fsL106698.i.name+" 请填实际单价";
}
function __fsc106836(__fsL106698){
__fsL106698.__up.vals.push({arr:__fsL106698.arr,ok:__fsL106698.ok,rej:__fsL106698.rej,price:__fsL106698.price,
    prodDate:$("#ar-prod-"+__fsL106698.idx).value||"",
    expDate:$("#ar-exp-"+__fsL106698.idx).value||"",
    supBatch:($("#ar-batch-"+__fsL106698.idx).value||"").trim()})
}
function __fsd106834(Lup,__this,__args,x,idx){var __fsL106698={__up:Lup,__this:__this,__args:__args};__fsL106698.x=x;__fsL106698.idx=idx;var __hs=[__fsc106835,__fsc106836];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106698);if(__o&&__o.__r)return __o.v}}
function __fsp106833(__fsL106698){return (function (x,idx){return __fsd106834(__fsL106698,this,arguments,x,idx)})}
function __fsc106837(__fsL106698){
__fsL106698.pu2=(__fsL106698.sp.purchases.filter(function(x){return x.id===__fsL106698.v})[0]);
if(!__fsL106698.spGuard(__fsL106698.pu2,"已下单","到货验收"))return {__b:1};
__fsL106698.acceptBy=(($("#ar-by").value||"").trim());
if(!__fsL106698.acceptBy){toast("请填验收人");return {__b:1};}
__fsL106698.vals=([]);__fsL106698.bad=("");
void((__fsL106698.pu2.items).forEach(__fsp106833(__fsL106698)));
if(__fsL106698.bad){toast(__fsL106698.bad);return {__b:1};}
__fsL106698.pu2.items.forEach(function(x,idx){var t=__fsL106698.vals[idx];
   x.arrivedQty=t.arr;x.qualifiedQty=t.ok;x.rejectedQty=t.rej;
   x.acceptPrice=t.price;x.price=t.price;
   x.prodDate=t.prodDate;x.expDate=t.expDate;x.supBatch=t.supBatch});
__fsL106698.pu2.total=Math.round(__fsL106698.pu2.items.reduce(function(n,x){
   return n+x.qualifiedQty*x.acceptPrice},0)*100)/100;
__fsL106698.pu2.acceptBy=__fsL106698.acceptBy;
__fsL106698.pu2.acceptT=localToday()+" "+nowT();
__fsL106698.pu2.status="已到货";
save();
closeModal();
render();
toast("验收完成，合格量入库，应付按合格量 "+money(__fsL106698.pu2.total));
return {__b:1};
}
function __fsf106764(__fsL106698){var __fso106838=__fsc106837(__fsL106698);if(__fso106838){if(__fso106838.__r||__fso106838.__c)return __fso106838;if(__fso106838.__b)return {__m:1}}return __fsf106765(__fsL106698);}
function __fsc106839(__fsL106698){
spModalProd();
return {__b:1};
}
function __fsf106765(__fsL106698){var __fso106840=__fsc106839(__fsL106698);if(__fso106840){if(__fso106840.__r||__fso106840.__c)return __fso106840;if(__fso106840.__b)return {__m:1}}return __fsf106766(__fsL106698);}
function __fsc106841(__fsL106698){
{
  __fsL106698.pre=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.pre){toast("生产计划不存在");return {__b:1};}
  if(["计划中","生产中"].indexOf(__fsL106698.pre.status)<0){
   toast("生产计划已"+__fsL106698.pre.status+"，不能修改");return {__b:1};}
  spModalProd(__fsL106698.pre);return {__b:1};}
}
function __fsf106766(__fsL106698){var __fso106842=__fsc106841(__fsL106698);if(__fso106842){if(__fso106842.__r||__fso106842.__c)return __fso106842;if(__fso106842.__b)return {__m:1}}return __fsf106767(__fsL106698);}
function __fsc106843(__fsL106698){
{
  __fsL106698.prc=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.prc){toast("生产计划不存在");return {__b:1};}
  if(["计划中","生产中"].indexOf(__fsL106698.prc.status)<0){
   toast("生产计划已"+__fsL106698.prc.status+"，不能取消");return {__b:1};}
  __fsL106698.prc.status="已取消";save();render();
  toast("生产计划已取消："+__fsL106698.prc.product+" "+__fsL106698.prc.qty+__fsL106698.prc.unit);return {__b:1};}
}
function __fsf106767(__fsL106698){var __fso106844=__fsc106843(__fsL106698);if(__fso106844){if(__fso106844.__r||__fso106844.__c)return __fso106844;if(__fso106844.__b)return {__m:1}}return __fsf106768(__fsL106698);}
function __fsc106845(__fsL106698){
{
  __fsL106698.prd=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.prd){toast("生产计划不存在");return {__b:1};}
  if(["计划中","已取消"].indexOf(__fsL106698.prd.status)<0){
   toast("生产计划已"+__fsL106698.prd.status+"，不能删除，先取消再删");return {__b:1};}
  __fsL106698.sp.production=__fsL106698.sp.production.filter(function(x){return x.id!==__fsL106698.v});
  save();render();toast("生产计划已删除："+__fsL106698.prd.product);return {__b:1};}
}
function __fsf106768(__fsL106698){var __fso106846=__fsc106845(__fsL106698);if(__fso106846){if(__fso106846.__r||__fso106846.__c)return __fso106846;if(__fso106846.__b)return {__m:1}}return __fsf106769(__fsL106698);}
function __fsc106847(__fsL106698){
{
  __fsL106698.itemId=($("#pr-item").value);__fsL106698.item=(spItem(__fsL106698.itemId));
  __fsL106698.qty=(parseFloat($("#pr-qty").value)||0);
  if(__fsL106698.qty<=0){toast("请填计划量");return {__b:1};}
  __fsL106698.stores2=($$('input[name="pr-store"]:checked').map(function(x){return x.value}));
  if(!__fsL106698.stores2.length){toast("请至少选择一家配送门店");return {__b:1};}
  __fsL106698.recipe=(spRecipeFor(__fsL106698.itemId));
  if(!__fsL106698.recipe.length){toast(__fsL106698.item.name+" 还没有配方，请先在货品档案维护配方再生产");return {__b:1};}
  /* T345 用料保留3位小数，0.07/包产1包扣0.07不舍入到0.1 */
  __fsL106698.uses=(__fsL106698.recipe.map(function(u){
   return {itemId:u.itemId,qty:Math.round(u.qty*__fsL106698.qty*1000)/1000}}));
  __fsL106698.prExist=(__fsL106698.v?__fsL106698.sp.production.filter(function(x){
   return x.id===__fsL106698.v})[0]:null);
  if(__fsL106698.v&&!__fsL106698.prExist){toast("生产计划不存在");return {__b:1};}
  if(__fsL106698.prExist){
   if(["计划中","生产中"].indexOf(__fsL106698.prExist.status)<0){
    toast("生产计划已"+__fsL106698.prExist.status+"，不能修改");return {__b:1};}
   __fsL106698.prExist.date=$("#pr-date").value;__fsL106698.prExist.product=__fsL106698.item.name;
   __fsL106698.prExist.itemId=__fsL106698.itemId;__fsL106698.prExist.qty=__fsL106698.qty;__fsL106698.prExist.unit=__fsL106698.item.unit;
   __fsL106698.prExist.stores=__fsL106698.stores2;__fsL106698.prExist.uses=__fsL106698.uses;
   save();closeModal();spTab="kitchen";render();
   toast("生产计划已修改："+__fsL106698.item.name+" "+__fsL106698.qty+__fsL106698.item.unit);return {__b:1};}
  __fsL106698.sp.production.unshift({id:uid("pr"),date:$("#pr-date").value,
   product:__fsL106698.item.name,itemId:__fsL106698.itemId,qty:__fsL106698.qty,unit:__fsL106698.item.unit,
   status:"计划中",stores:__fsL106698.stores2,uses:__fsL106698.uses});
  save();closeModal();spTab="kitchen";render();toast("生产计划已保存");return {__b:1};}
}
function __fsf106769(__fsL106698){var __fso106848=__fsc106847(__fsL106698);if(__fso106848){if(__fso106848.__r||__fso106848.__c)return __fso106848;if(__fso106848.__b)return {__m:1}}return __fsf106770(__fsL106698);}
function __fsc106849(__fsL106698){
__fsL106698.pr.status="生产中";
toast("开始生产 "+__fsL106698.pr.product)
}
function __fsc106851(__fsL106698){
if(!__fsL106698.pr.stores||!__fsL106698.pr.stores.length){
    toast("未选择配送门店，不能完成入库，先点修改选门店");
    save();render();return {__b:1};}
if(!__fsL106698.pr.uses||!__fsL106698.pr.uses.length){
    toast(__fsL106698.pr.product+" 没有配方，不能完成生产，请先维护配方");save();render();return {__b:1};}
__fsL106698.shorts=(spProdShortages(__fsL106698.pr));
if(__fsL106698.shorts.length){
    toast("原料不足，不能完成入库："+__fsL106698.shorts.map(function(s){
     return s.name+" 需 "+s.need+s.unit+"，中央仓只有 "+s.have+s.unit}).join("；"))}
   else{
    __fsL106698.consumedOk=(true);
    (__fsL106698.pr.uses||[]).forEach(function(u){
     var gotU=spConsume(u.itemId,spCentralWh(spItem(u.itemId)),u.qty);
     if(gotU+1e-9<u.qty)__fsL106698.consumedOk=false});
    if(!__fsL106698.consumedOk){toast("原料扣减不足，未生成成品，请核对中央仓库存")}
    else{
     spAddBatch(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)),__fsL106698.pr.qty,"","中央厨房生产",
      {prodDate:__fsL106698.pr.date||localToday()});
     __fsL106698.pr.status="已完成";toast(__fsL106698.pr.product+" 已完成入库，原料已扣减")}}
}
function __fsc106853(__fsL106698){
__fsL106698.noWh=((__fsL106698.pr.stores||[]).filter(function(st){return !spStoreWh(st)}));
if(!__fsL106698.pr.stores||!__fsL106698.pr.stores.length){toast("未选择配送门店，不能配送")}
   else if(__fsL106698.noWh.length){toast(__fsL106698.noWh.join("、")+" 没有门店仓，请先新建门店仓再配送")}
   else if(spStock(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)))+1e-9<__fsL106698.pr.qty){
    toast("中央仓成品不足，不能配送：需 "+__fsL106698.pr.qty+__fsL106698.pr.unit
     +"，只有 "+spStock(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)))+__fsL106698.pr.unit)}
   else{
    __fsL106698.allocs=(spAllocQty(__fsL106698.pr.qty,__fsL106698.pr.stores.length));__fsL106698.sent=(0);__fsL106698._dAllocs=([]);
    __fsL106698.pr.stores.forEach(function(st,idx){
     var _ba=[];
     var got=spConsume(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)),__fsL106698.allocs[idx],_ba);
     __fsL106698._dAllocs.push({store:st,qty:__fsL106698.allocs[idx],got:got,batchAlloc:_ba});
     if(got>0){spAddAllocBatches(__fsL106698.pr.itemId,spStoreWh(st),_ba,
      "中央厨房配送",got);__fsL106698.sent+=got}});
    __fsL106698.sent=Math.round(__fsL106698.sent*100)/100;
    __fsL106698.pr.status="已配送";__fsL106698.pr.deliveredQty=__fsL106698.sent;
    __fsL106698.pr.deliverAllocs=__fsL106698._dAllocs;
    toast("已配送各店共 "+__fsL106698.sent+__fsL106698.pr.unit)}
}
function __fsc106855(__fsL106698){
if(__fsL106698.act==="prod-done"){var __fso106852=__fsc106851(__fsL106698);if(__fso106852&&(__fso106852.__r||__fso106852.__b||__fso106852.__c))return __fso106852;}else{var __fso106854=__fsc106853(__fsL106698);if(__fso106854&&(__fso106854.__r||__fso106854.__b||__fso106854.__c))return __fso106854;}
}
function __fsc106857(__fsL106698){
__fsL106698.pr=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
if(!__fsL106698.pr)return {__b:1};
__fsL106698.prExpect=({"prod-start":"计划中","prod-done":"生产中",
   "prod-deliver":"已完成"}[__fsL106698.act]);
if(!__fsL106698.spGuard(__fsL106698.pr,__fsL106698.prExpect,"生产操作"))return {__b:1};
if(__fsL106698.act==="prod-start"){var __fso106850=__fsc106849(__fsL106698);if(__fso106850&&(__fso106850.__r||__fso106850.__b||__fso106850.__c))return __fso106850;}else{var __fso106856=__fsc106855(__fsL106698);if(__fso106856&&(__fso106856.__r||__fso106856.__b||__fso106856.__c))return __fso106856;}
save();
render();
return {__b:1};
}
function __fsf106770(__fsL106698){var __fso106858=__fsc106857(__fsL106698);if(__fso106858){if(__fso106858.__r||__fso106858.__c)return __fso106858;if(__fso106858.__b)return {__m:1}}return __fsf106771(__fsL106698);}
function __fsc106859(__fsL106698){
spModalTransfer();
return {__b:1};
}
function __fsf106771(__fsL106698){var __fso106860=__fsc106859(__fsL106698);if(__fso106860){if(__fso106860.__r||__fso106860.__c)return __fso106860;if(__fso106860.__b)return {__m:1}}return __fsf106772(__fsL106698);}
function __fsc106861(__fsL106698){
{
  __fsL106698.rows3=(spReadRows());
  if(!__fsL106698.rows3.length){toast("至少填一种货品和数量");return {__b:1};}
  if($("#tr-from").value===$("#tr-to").value){toast("调出和调入不能是同一个仓");return {__b:1};}
  __fsL106698.sp.transfers.unshift({id:uid("tr"),
   no:"DB"+localToday().replace(/-/g,"")+String(__fsL106698.sp.seq.tr++).padStart(2,"0"),
   fromWh:$("#tr-from").value,toWh:$("#tr-to").value,
   items:__fsL106698.rows3,status:"待确认",t:localToday()+" "+nowT()});
  save();closeModal();spTab="transfer";render();toast("调拨单已提交");return {__b:1};}
}
function __fsf106772(__fsL106698){var __fso106862=__fsc106861(__fsL106698);if(__fso106862){if(__fso106862.__r||__fso106862.__c)return __fso106862;if(__fso106862.__b)return {__m:1}}return __fsf106773(__fsL106698);}
function __fsc106863(__fsL106698){
{__fsL106698.trc=(__fsL106698.sp.transfers.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.trc){toast("调拨单不存在");return {__b:1};}
  /* T360 待确认直接取消(未动库存); 已调出撤销=调出量退回原仓; 已签收禁撤销 */
  if(__fsL106698.trc.status==="待确认"){__fsL106698.trc.status="已取消";save();render();
   toast("调拨单 "+__fsL106698.trc.no+" 已取消");return {__b:1};}
  if(__fsL106698.trc.status==="已调出"){
   __fsL106698._tb=([]);
   (__fsL106698.trc.items||[]).forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,__fsL106698.trc.fromWh,x.batchAlloc,
       "撤销调拨退回 "+__fsL106698.trc.no,x.got);
     else spAddBatch(x.itemId,__fsL106698.trc.fromWh,x.got,"","撤销调拨退回 "+__fsL106698.trc.no);
     __fsL106698._tb.push(spItem(x.itemId).name+" "+x.got+spItem(x.itemId).unit)}});
   __fsL106698.trc.status="已取消";save();render();
   toast("调拨已撤销"+(__fsL106698._tb.length?"，已退回 "+__fsL106698._tb.join("、"):""));return {__b:1};}
  toast("调拨单状态是「"+__fsL106698.trc.status+"」，不能撤销");return {__b:1};}
}
function __fsf106773(__fsL106698){var __fso106864=__fsc106863(__fsL106698);if(__fso106864){if(__fso106864.__r||__fso106864.__c)return __fso106864;if(__fso106864.__b)return {__m:1}}return __fsf106774(__fsL106698);}
function __fsc106865(__fsL106698){
{
  __fsL106698.tr=(__fsL106698.sp.transfers.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.tr)return {__b:1};
  if(!__fsL106698.spGuard(__fsL106698.tr,__fsL106698.act==="tr-out"?"待确认":"已调出","调拨操作"))return {__b:1};
  if(__fsL106698.act==="tr-out"){
   __fsL106698.short2=([]);
   __fsL106698.tr.items.forEach(function(x){
    x.batchAlloc=[];
    var got=spConsume(x.itemId,__fsL106698.tr.fromWh,x.qty,x.batchAlloc);
    x.got=got;if(got<x.qty)__fsL106698.short2.push(spItem(x.itemId).name+" 只够 "+got)});
   __fsL106698.tr.status="已调出";save();render();
   toast(__fsL106698.short2.length?"已调出，缺货："+__fsL106698.short2.join("；"):"已调出，等待签收")}
  else{
   __fsL106698.tr.items.forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,__fsL106698.tr.toWh,x.batchAlloc,"调拨 "+__fsL106698.tr.no,x.got);
     else spAddBatch(x.itemId,__fsL106698.tr.toWh,x.got,"","调拨 "+__fsL106698.tr.no)}});
   __fsL106698.tr.status="已签收";save();render();toast("调拨签收入库完成")}
  return {__b:1};}
}
function __fsf106774(__fsL106698){var __fso106866=__fsc106865(__fsL106698);if(__fso106866){if(__fso106866.__r||__fso106866.__c)return __fso106866;if(__fso106866.__b)return {__m:1}}return __fsf106775(__fsL106698);}
function __fsc106867(__fsL106698){
spModalItem();
return {__b:1};
}
function __fsf106775(__fsL106698){var __fso106868=__fsc106867(__fsL106698);if(__fso106868){if(__fso106868.__r||__fso106868.__c)return __fso106868;if(__fso106868.__b)return {__m:1}}return __fsf106776(__fsL106698);}
function __fsc106869(__fsL106698){
__fsL106698.nm=(($("#it-name").value||"").trim());
if(!__fsL106698.nm){toast("请填货品名称");return {__b:1};}
__fsL106698.recipeText=((($("#it-recipe")||{}).value||"").trim());__fsL106698.recipeArr=([]);__fsL106698.recipeBad=("");
if(__fsL106698.recipeText)__fsL106698.recipeText.split(/[,，;；]/).forEach(function(part){
   if(!part.trim())return;
   var kv=part.split(/[:：]/),rn=(kv[0]||"").trim(),rq=parseFloat(kv[1])||0;
   var ri=__fsL106698.sp.items.filter(function(x){return x.name===rn||x.id===rn})[0];
   if(!ri||rq<=0)__fsL106698.recipeBad="配方「"+part.trim()+"」不对，格式如 干辣椒:1.5";
   else __fsL106698.recipeArr.push({itemId:ri.id,qty:rq})});
if(__fsL106698.recipeBad){toast(__fsL106698.recipeBad);return {__b:1};}
}
function __fsc106870(__fsL106698){
if($("#it-semi").value==="1"&&!__fsL106698.recipeArr.length){
   toast("半成品必须填配方（每单位用量），如 干辣椒:1.5,菜籽油:0.3");return {__b:1};}
__fsL106698.sp.items.push({id:uid("i"),name:__fsL106698.nm,spec:$("#it-spec").value,recipe:__fsL106698.recipeArr,
   unit:$("#it-unit").value||"件",cat:$("#it-cat").value,
   cold:$("#it-cold").value,shelfDays:parseInt($("#it-shelf").value,10)||30,
   warn:parseFloat($("#it-warn").value)||0,
   prices:[{supplierId:$("#it-supplier").value,
    price:parseFloat($("#it-price").value)||0}],
   semi:$("#it-semi").value==="1"});
save();
closeModal();
render();
toast("货品已保存");
return {__b:1};
}
function __fsf106776(__fsL106698){var __fso106871=__fsc106869(__fsL106698);if(!__fso106871)__fso106871=__fsc106870(__fsL106698);if(__fso106871){if(__fso106871.__r||__fso106871.__c)return __fso106871;if(__fso106871.__b)return {__m:1}}return __fsf106777(__fsL106698);}
function __fsc106872(__fsL106698){
spModalWh();
return {__b:1};
}
function __fsf106777(__fsL106698){var __fso106873=__fsc106872(__fsL106698);if(__fso106873){if(__fso106873.__r||__fso106873.__c)return __fso106873;if(__fso106873.__b)return {__m:1}}return __fsf106778(__fsL106698);}
function __fsc106874(__fsL106698){
{
  __fsL106698.wn=(($("#wh-name").value||"").trim());
  if(!__fsL106698.wn){toast("请填仓库名称");return {__b:1};}
  __fsL106698.centralUse=(($("#wh-central")||{}).value||"");
  if(__fsL106698.centralUse)__fsL106698.sp.warehouses.forEach(function(w){
   if(w.centralUse===__fsL106698.centralUse)w.centralUse=""});
  __fsL106698.sp.warehouses.push({id:uid("wh"),name:__fsL106698.wn,kind:$("#wh-kind").value,
   store:$("#wh-store").value,centralUse:__fsL106698.centralUse});
  save();closeModal();render();toast("仓库已建好");return {__b:1};}
}
function __fsf106778(__fsL106698){var __fso106875=__fsc106874(__fsL106698);if(__fso106875){if(__fso106875.__r||__fso106875.__c)return __fso106875;if(__fso106875.__b)return {__m:1}}return __fsf106779(__fsL106698);}
function __fsc106876(__fsL106698){
{
  __fsL106698.bb=(__fsL106698.sp.batches.filter(function(b){return b.id===__fsL106698.v})[0]);
  if(!__fsL106698.bb){toast("批次不存在");return {__b:1};}
  __fsL106698.bi=(spItem(__fsL106698.bb.itemId));__fsL106698.operator=("");
  try{__fsL106698.operator=loginPersonName()||currentRoleName()}catch(e){}
  showModal("<h2>批次报损 · "+esc(__fsL106698.bi.name)+"</h2>"
   +'<p class="muted">'+esc(spWh(__fsL106698.bb.whId).name)+" · 现存 "+__fsL106698.bb.qty+esc(__fsL106698.bi.unit)
   +" · 生产 "+esc(__fsL106698.bb.prodDate)+" · 到期 "+esc(__fsL106698.bb.expDate)
   +(__fsL106698.bb.supBatch?" · 供应商批次 "+esc(__fsL106698.bb.supBatch):"")+"</p>"
   +'<div class="cx-form"><label class="f"><span>报损数量</span>'
   +'<input type="number" id="sc-qty" value="'+__fsL106698.bb.qty+'" min="0" max="'+__fsL106698.bb.qty+'" step="any"></label>'
   +'<label class="f"><span>报损原因</span><select id="sc-reason">'
   +"<option>过期</option><option>变质</option><option>破损</option><option>其他</option></select></label>"
   +'<label class="f"><span>说明</span><input id="sc-note" placeholder="报损说明"></label>'
   +'<label class="f"><span>操作人</span><input id="sc-by" value="'+esc(__fsL106698.operator)+'"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="batch-scrap-save" data-v="'+__fsL106698.bb.id+'">确认报损</button></div>',true);
  return {__b:1};}
}
function __fsf106779(__fsL106698){var __fso106877=__fsc106876(__fsL106698);if(__fso106877){if(__fso106877.__r||__fso106877.__c)return __fso106877;if(__fso106877.__b)return {__m:1}}return __fsf106780(__fsL106698);}
function __fsc106878(__fsL106698){
__fsL106698.bb2=(__fsL106698.sp.batches.filter(function(b){return b.id===__fsL106698.v})[0]);
if(!__fsL106698.bb2){toast("批次不存在，不能重复报损");return {__b:1};}
__fsL106698.sq=(parseFloat($("#sc-qty").value)||0);
__fsL106698.sby=(($("#sc-by").value||"").trim());
if(__fsL106698.sq<=0||__fsL106698.sq>__fsL106698.bb2.qty+0.001){toast("报损数量须大于0且不超过现存 "+__fsL106698.bb2.qty);return {__b:1};}
if(!__fsL106698.sby){toast("请填操作人");return {__b:1};}
__fsL106698.si=(spItem(__fsL106698.bb2.itemId));
__fsL106698.up=(__fsL106698.bb2.unitPrice||0);
if(!__fsL106698.up){__fsL106698.pp=((__fsL106698.si.prices||[]).filter(function(x){
    return x.supplierId===__fsL106698.bb2.supplierId})[0]||spBestPrice(__fsL106698.si));__fsL106698.up=__fsL106698.pp?__fsL106698.pp.price:0}
__fsL106698.sp.scraps=__fsL106698.sp.scraps||[];
}
function __fsc106879(__fsL106698){
__fsL106698.sp.scraps.unshift({id:uid("sc"),batchId:__fsL106698.bb2.id,itemId:__fsL106698.bb2.itemId,whId:__fsL106698.bb2.whId,
   qty:__fsL106698.sq,unit:__fsL106698.si.unit,amount:Math.round(__fsL106698.sq*__fsL106698.up*100)/100,
   reason:$("#sc-reason").value,note:($("#sc-note").value||"").trim(),
   by:__fsL106698.sby,t:localToday()+" "+nowT(),
   prodDate:__fsL106698.bb2.prodDate,expDate:__fsL106698.bb2.expDate,supBatch:__fsL106698.bb2.supBatch||"",
   supplierId:__fsL106698.bb2.supplierId||""});
__fsL106698.bb2.qty=Math.round((__fsL106698.bb2.qty-__fsL106698.sq)*100)/100;
if(__fsL106698.bb2.qty<=0)__fsL106698.sp.batches=__fsL106698.sp.batches.filter(function(b){return b.id!==__fsL106698.v});
save();
closeModal();
render();
toast("报损已记录 "+__fsL106698.sq+__fsL106698.si.unit);
return {__b:1};
}
function __fsf106780(__fsL106698){var __fso106880=__fsc106878(__fsL106698);if(!__fso106880)__fso106880=__fsc106879(__fsL106698);if(__fso106880){if(__fso106880.__r||__fso106880.__c)return __fso106880;if(__fso106880.__b)return {__m:1}}return __fsf106781(__fsL106698);}
function __fsc106881(__fsL106698){
spModalSupplier(null);
return {__b:1};
}
function __fsf106781(__fsL106698){var __fso106882=__fsc106881(__fsL106698);if(__fso106882){if(__fso106882.__r||__fso106882.__c)return __fso106882;if(__fso106882.__b)return {__m:1}}return __fsf106782(__fsL106698);}
function __fsc106883(__fsL106698){
spModalSupplier(spSupplier(__fsL106698.v));
return {__b:1};
}
function __fsf106782(__fsL106698){var __fso106884=__fsc106883(__fsL106698);if(__fso106884){if(__fso106884.__r||__fso106884.__c)return __fso106884;if(__fso106884.__b)return {__m:1}}return __fsf106783(__fsL106698);}
function __fsc106885(__fsL106698){
{
  __fsL106698.sn=(($("#su-name").value||"").trim());
  if(!__fsL106698.sn){toast("请填供应商名称");return {__b:1};}
  __fsL106698.su=(__fsL106698.v?spSupplier(__fsL106698.v):{id:uid("sup"),qualStatus:"待审核"});
  __fsL106698.su.name=__fsL106698.sn;__fsL106698.su.contact=$("#su-contact").value;__fsL106698.su.phone=$("#su-phone").value;
  __fsL106698.su.cat=$("#su-cat").value;__fsL106698.su.license=$("#su-license").value;
  __fsL106698.su.foodLic=$("#su-foodlic").value;__fsL106698.su.licExpire=$("#su-expire").value;
  __fsL106698.su.terms=parseInt($("#su-terms").value,10)||30;
  __fsL106698.su.score={ontime:parseInt($("#su-ontime").value,10)||0,
   quality:parseInt($("#su-quality").value,10)||0,
   price:parseInt($("#su-price").value,10)||0,
   service:parseInt($("#su-service").value,10)||0};
  if(!__fsL106698.v)__fsL106698.sp.suppliers.push(__fsL106698.su);
  save();closeModal();render();toast("供应商已保存");return {__b:1};}
}
function __fsf106783(__fsL106698){var __fso106886=__fsc106885(__fsL106698);if(__fso106886){if(__fso106886.__r||__fso106886.__c)return __fso106886;if(__fso106886.__b)return {__m:1}}return __fsf106784(__fsL106698);}
function __fsc106887(__fsL106698){
{__fsL106698.su2=(spSupplier(__fsL106698.v));
  if(!__fsL106698.su2.license||!__fsL106698.su2.foodLic){toast("营业执照和食品经营许可证都要齐全才能审核通过");return {__b:1};}
  if(__fsL106698.su2.licExpire<localToday()){toast("证照已过期，请先更新证照到期日");return {__b:1};}
  __fsL106698.su2.qualStatus="已审核";save();render();toast("资质审核通过，可以采购");return {__b:1};}
}
function __fsf106784(__fsL106698){var __fso106888=__fsc106887(__fsL106698);if(__fso106888){if(__fso106888.__r||__fso106888.__c)return __fso106888;if(__fso106888.__b)return {__m:1}}return __fsf106785(__fsL106698);}
function __fsc106889(__fsL106698){
spTab="finance";
render();
return {__b:1};
}
function __fsf106785(__fsL106698){var __fso106890=__fsc106889(__fsL106698);if(__fso106890){if(__fso106890.__r||__fso106890.__c)return __fso106890;if(__fso106890.__b)return {__m:1}}return __fsf106786(__fsL106698);}
function __fsc106891(__fsL106698){
{
  __fsL106698.unbilled=(__fsL106698.sp.purchases.filter(function(p){
   return p.status==="已入库"&&!p.billed}));
  if(!__fsL106698.unbilled.length){toast("没有未对账的已入库采购单");return {__b:1};}
  __fsL106698.bySup=({});
  __fsL106698.unbilled.forEach(function(p){p.billed=true;
   if(!__fsL106698.bySup[p.supplierId])__fsL106698.bySup[p.supplierId]={amount:0,ids:[]};
   __fsL106698.bySup[p.supplierId].amount+=p.total;__fsL106698.bySup[p.supplierId].ids.push(p.id)});
  Object.keys(__fsL106698.bySup).forEach(function(sid){
   __fsL106698.sp.bills.unshift({id:uid("bl"),supplierId:sid,
    period:localToday().slice(0,7),amount:__fsL106698.bySup[sid].amount,paid:0,
    invoice:"未开票",status:"待对账",t:localToday(),
    purchaseIds:__fsL106698.bySup[sid].ids})});
  save();render();toast("对账单已生成，请确认对账");return {__b:1};}
}
function __fsf106786(__fsL106698){var __fso106892=__fsc106891(__fsL106698);if(__fso106892){if(__fso106892.__r||__fso106892.__c)return __fso106892;if(__fso106892.__b)return {__m:1}}return __fsf106787(__fsL106698);}
function __fsc106893(__fsL106698){
{
  __fsL106698.bl=(__fsL106698.sp.bills.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.bl)return {__b:1};
  if(__fsL106698.act==="bill-confirm"&&!__fsL106698.spGuard(__fsL106698.bl,"待对账","确认对账"))return {__b:1};
  if(__fsL106698.act==="bill-invoice"&&__fsL106698.bl.invoice!=="未开票"){
   toast("发票已登记，不能重复登记");return {__b:1};}
  if(__fsL106698.act==="bill-pay"&&(__fsL106698.bl.status==="待对账"||__fsL106698.bl.amount<=__fsL106698.bl.paid)){
   toast("当前状态「"+__fsL106698.bl.status+"」，不能付款");return {__b:1};}
  if(__fsL106698.act==="bill-confirm"){__fsL106698.bl.status="已对账";save();render();toast("对账已确认")}
  else if(__fsL106698.act==="bill-invoice"){__fsL106698.bl.invoice="已开票";save();render();toast("发票已登记")}
  else{
   showModal("<h2>付款 · "+esc(spSupplier(__fsL106698.bl.supplierId).name)+"</h2>"
    +'<p class="muted">应付 '+money(__fsL106698.bl.amount)+" · 已付 "+money(__fsL106698.bl.paid)
    +" · 未付 "+money(__fsL106698.bl.amount-__fsL106698.bl.paid)+"</p>"
    +'<div class="cx-form"><label class="f"><span>付款金额</span>'
    +'<input type="number" id="pay-amt" value="'+(__fsL106698.bl.amount-__fsL106698.bl.paid)+'" min="0" step="any"></label>'
    +'<label class="f"><span>付款方式</span><select id="pay-method">'
    +"<option>银行转账</option><option>微信</option><option>支付宝</option><option>现金</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-sact="bill-pay-save" data-v="'+__fsL106698.bl.id+'">确认付款</button></div>',true)}
  return {__b:1};}
}
function __fsf106787(__fsL106698){var __fso106894=__fsc106893(__fsL106698);if(__fso106894){if(__fso106894.__r||__fso106894.__c)return __fso106894;if(__fso106894.__b)return {__m:1}}return __fsf106788(__fsL106698);}
function __fsc106895(__fsL106698){
{
  __fsL106698.bl2=(__fsL106698.sp.bills.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.bl2||__fsL106698.bl2.status==="待对账"||__fsL106698.bl2.amount<=__fsL106698.bl2.paid){
   toast("当前状态「"+((__fsL106698.bl2&&__fsL106698.bl2.status)||"不存在")+"」，不能重复付款");return {__b:1};}
  __fsL106698.amt=(parseFloat($("#pay-amt").value)||0);
  if(__fsL106698.amt<=0){toast("请填付款金额");return {__b:1};}
  if(__fsL106698.amt>__fsL106698.bl2.amount-__fsL106698.bl2.paid+0.005){
   toast("付款金额超过未付 "+money(__fsL106698.bl2.amount-__fsL106698.bl2.paid)+"，请核对");return {__b:1};}
  __fsL106698.bl2.paid+=__fsL106698.amt;
  if(__fsL106698.bl2.paid>=__fsL106698.bl2.amount)__fsL106698.bl2.status="已付款";
  __fsL106698.sp.payments.unshift({id:uid("pay"),supplierId:__fsL106698.bl2.supplierId,
   amount:__fsL106698.amt,t:localToday()+" "+nowT(),method:$("#pay-method").value});
  save();closeModal();render();toast("付款已登记 "+money(__fsL106698.amt));return {__b:1};}
}
function __fsf106788(__fsL106698){var __fso106896=__fsc106895(__fsL106698);if(__fso106896){if(__fso106896.__r||__fso106896.__c)return __fso106896;if(__fso106896.__b)return {__m:1}}return {__m:1};}
function __fsc106897(__fsL106698){
spTab=__fsL106698.v;
render();
return {__b:1};
}
function __fsg106701(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "tab":{__m=1;var __fso106898=__fsc106897(__fsL106698);if(__fso106898){if(__fso106898.__r||__fso106898.__c)return __fso106898;if(__fso106898.__b)return {__m:1}}return __fsf106746(__fsL106698)}}if(__m===2)return __fsf106746(__fsL106698);if(__m)return {__m:1};return __fsg106702(__fsL106698);}
function __fsc106899(__fsL106698){
window._spRows=spReadRows();
window._spRows.push({itemId:__fsL106698.sp.items[0].id,qty:1});
$("#spRows").innerHTML=spRowsHtml(__fsL106698.el.getAttribute("data-k"));
return {__b:1};
}
function __fsg106702(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "row-add":{__m=1;var __fso106900=__fsc106899(__fsL106698);if(__fso106900){if(__fso106900.__r||__fso106900.__c)return __fso106900;if(__fso106900.__b)return {__m:1}}return __fsf106747(__fsL106698)}}if(__m===2)return __fsf106747(__fsL106698);if(__m)return {__m:1};return __fsg106703(__fsL106698);}
function __fsc106901(__fsL106698){
window._spRows=spReadRows();
window._spRows.splice(parseInt(__fsL106698.v,10),1);
if(!window._spRows.length)window._spRows=[{itemId:__fsL106698.sp.items[0].id,qty:1}];
$("#spRows").innerHTML=spRowsHtml(__fsL106698.el.getAttribute("data-k"));
return {__b:1};
}
function __fsg106703(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "row-del":{__m=1;var __fso106902=__fsc106901(__fsL106698);if(__fso106902){if(__fso106902.__r||__fso106902.__c)return __fso106902;if(__fso106902.__b)return {__m:1}}return __fsf106748(__fsL106698)}}if(__m===2)return __fsf106748(__fsL106698);if(__m)return {__m:1};return __fsg106704(__fsL106698);}
function __fsc106903(__fsL106698){
spModalOrder();
return {__b:1};
}
function __fsg106704(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-new":{__m=1;var __fso106904=__fsc106903(__fsL106698);if(__fso106904){if(__fso106904.__r||__fso106904.__c)return __fso106904;if(__fso106904.__b)return {__m:1}}return __fsf106749(__fsL106698)}}if(__m===2)return __fsf106749(__fsL106698);if(__m)return {__m:1};return __fsg106705(__fsL106698);}
function __fsc106905(__fsL106698){
{
  __fsL106698.rows=(spReadRows());
  if(!__fsL106698.rows.length){toast("至少填一种货品和数量");return {__b:1};}
  __fsL106698.store=($("#od-store").value);
  __fsL106698.o=({id:uid("od"),no:"DH"+localToday().replace(/-/g,"")
    +String(__fsL106698.sp.seq.od++).padStart(2,"0"),store:__fsL106698.store,
   items:__fsL106698.rows.map(function(r){return {itemId:r.itemId,qty:r.qty,got:0}}),
   status:"待确认",t:localToday()+" "+nowT(),deliverDate:$("#od-date").value,
   driver:"",vehicle:"",temp:"",signBy:"",diff:"",timeline:[]});
  __fsL106698.tl(__fsL106698.o,__fsL106698.store+" 提交订货单");
  __fsL106698.sp.orders.unshift(__fsL106698.o);save();closeModal();spTab="orders";render();
  toast("订货单已提交，中央厨房确认后配送");return {__b:1};}
}
function __fsg106705(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-save":{__m=1;var __fso106906=__fsc106905(__fsL106698);if(__fso106906){if(__fso106906.__r||__fso106906.__c)return __fso106906;if(__fso106906.__b)return {__m:1}}return __fsf106750(__fsL106698)}}if(__m===2)return __fsf106750(__fsL106698);if(__m)return {__m:1};return __fsg106706(__fsL106698);}
function __fsc106907(__fsL106698){
{__fsL106698.o1=(spOrderById(__fsL106698.v));
  if(!__fsL106698.spGuard(__fsL106698.o1,"待确认","确认订单"))return {__b:1};
  __fsL106698.o1.status="已确认";__fsL106698.tl(__fsL106698.o1,"中央厨房已确认订单");save();render();toast("订单已确认");return {__b:1};}
}
function __fsg106706(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-confirm":{__m=1;var __fso106908=__fsc106907(__fsL106698);if(__fso106908){if(__fso106908.__r||__fso106908.__c)return __fso106908;if(__fso106908.__b)return {__m:1}}return __fsf106751(__fsL106698)}}if(__m===2)return __fsf106751(__fsL106698);if(__m)return {__m:1};return __fsg106707(__fsL106698);}
function __fsc106909(__fsL106698){
{__fsL106698.o2=(spOrderById(__fsL106698.v));
  if(!__fsL106698.o2){toast("订货单不存在");return {__b:1};}
  /* T360 配送中异常终止: 已发车量退回中央仓并留痕; 已签收/已取消禁撤销 */
  if(["待确认","已确认","备货中","配送中"].indexOf(__fsL106698.o2.status)<0){
   toast("取消订单：当前状态「"+__fsL106698.o2.status+"」，不能撤销");return {__b:1};}
  __fsL106698._wasShip=(__fsL106698.o2.status==="配送中");__fsL106698._back=([]);
  if(__fsL106698._wasShip)(__fsL106698.o2.items||[]).forEach(function(x){
   var _sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
   if(_sent>0){
    if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
     spAddAllocBatches(x.itemId,spCentralWh(spItem(x.itemId)),
      x.batchAlloc,"配送异常终止退回 "+__fsL106698.o2.no,_sent);
    else spAddBatch(x.itemId,spCentralWh(spItem(x.itemId)),_sent,"",
     "配送异常终止退回 "+__fsL106698.o2.no);
    __fsL106698._back.push(spItem(x.itemId).name+" "+_sent+spItem(x.itemId).unit)}});
  __fsL106698.o2.status="已取消";
  __fsL106698.tl(__fsL106698.o2,__fsL106698._wasShip?"配送异常终止，货物退回中央仓"+(__fsL106698._back.length?"："+__fsL106698._back.join("、"):"")
   :"订单已取消");
  save();render();
  toast(__fsL106698._wasShip?"配送已终止，货物已退回中央仓":"订单已取消");return {__b:1};}
}
function __fsg106707(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-cancel":{__m=1;var __fso106910=__fsc106909(__fsL106698);if(__fso106910){if(__fso106910.__r||__fso106910.__c)return __fso106910;if(__fso106910.__b)return {__m:1}}return __fsf106752(__fsL106698)}}if(__m===2)return __fsf106752(__fsL106698);if(__m)return {__m:1};return __fsg106708(__fsL106698);}
function __fsc106911(__fsL106698){
{__fsL106698.o3=(spOrderById(__fsL106698.v));
  if(!__fsL106698.spGuard(__fsL106698.o3,"已确认","开始备货"))return {__b:1};
  __fsL106698.o3.status="备货中";__fsL106698.tl(__fsL106698.o3,"中央厨房开始备货（按批次效期先进先出）");
  save();render();toast("开始备货");return {__b:1};}
}
function __fsg106708(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-pick":{__m=1;var __fso106912=__fsc106911(__fsL106698);if(__fso106912){if(__fso106912.__r||__fso106912.__c)return __fso106912;if(__fso106912.__b)return {__m:1}}return __fsf106753(__fsL106698)}}if(__m===2)return __fsf106753(__fsL106698);if(__m)return {__m:1};return __fsg106709(__fsL106698);}
function __fsc106913(__fsL106698){
spModalShip(spOrderById(__fsL106698.v));
return {__b:1};
}
function __fsg106709(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-ship":{__m=1;var __fso106914=__fsc106913(__fsL106698);if(__fso106914){if(__fso106914.__r||__fso106914.__c)return __fso106914;if(__fso106914.__b)return {__m:1}}return __fsf106754(__fsL106698)}}if(__m===2)return __fsf106754(__fsL106698);if(__m)return {__m:1};return __fsg106710(__fsL106698);}
function __fsc106915(__fsL106698){
{__fsL106698.o4=(spOrderById(__fsL106698.v));
  if(!__fsL106698.spGuard(__fsL106698.o4,"备货中","发车配送"))return {__b:1};
  __fsL106698.short=([]);__fsL106698.sentTotal=(0);
  __fsL106698.o4.items.forEach(function(x){var i=spItem(x.itemId);
   x.batchAlloc=[];
   var got=spConsume(x.itemId,spCentralWh(i),x.qty,x.batchAlloc);
   x.sent=got;__fsL106698.sentTotal+=got;
   if(got<x.qty)__fsL106698.short.push(i.name+" 订 "+x.qty+i.unit+" 实际发车 "+got+i.unit)});
  if(__fsL106698.sentTotal<=0){toast("中央仓无可用库存（过期批次不发车），不能发车");return {__b:1};}
  __fsL106698.o4.driver=$("#sh-driver").value;__fsL106698.o4.vehicle=$("#sh-vehicle").value;
  __fsL106698.tp=($("#sh-temp"));__fsL106698.o4.temp=__fsL106698.tp?__fsL106698.tp.value:"";
  __fsL106698.o4.status="配送中";
  __fsL106698.tl(__fsL106698.o4,"冷链车发车，司机 "+__fsL106698.o4.driver+" "+__fsL106698.o4.vehicle
   +(__fsL106698.o4.temp?"，车厢温度 "+__fsL106698.o4.temp:"")
   +(__fsL106698.short.length?"；缺货按实际发车："+__fsL106698.short.join("；"):""));
  save();closeModal();render();
  toast(__fsL106698.short.length?"已按实际量发车，缺货："+__fsL106698.short.join("；"):"已发车配送");return {__b:1};}
}
function __fsg106710(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-ship-save":{__m=1;var __fso106916=__fsc106915(__fsL106698);if(__fso106916){if(__fso106916.__r||__fso106916.__c)return __fso106916;if(__fso106916.__b)return {__m:1}}return __fsf106755(__fsL106698)}}if(__m===2)return __fsf106755(__fsL106698);if(__m)return {__m:1};return __fsg106711(__fsL106698);}
function __fsc106917(__fsL106698){
{__fsL106698.o5=(spOrderById(__fsL106698.v));
  showModal("<h2>记录车厢温度</h2>"
   +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>当前车厢温度</span>'
   +'<input id="tp-val" value="'+esc(__fsL106698.o5.temp||"3.0℃")+'"></label>'
   +'<p class="muted">冷藏应保持 0~4℃，冷冻 -18℃ 以下，超温请立即检查。</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="order-temp-save" data-v="'+__fsL106698.o5.id+'">保存温度</button></div>',true);
  return {__b:1};}
}
function __fsg106711(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-temp":{__m=1;var __fso106918=__fsc106917(__fsL106698);if(__fso106918){if(__fso106918.__r||__fso106918.__c)return __fso106918;if(__fso106918.__b)return {__m:1}}return __fsf106756(__fsL106698)}}if(__m===2)return __fsf106756(__fsL106698);if(__m)return {__m:1};return __fsg106712(__fsL106698);}
function __fsc106919(__fsL106698){
{__fsL106698.o6=(spOrderById(__fsL106698.v));
  if(!__fsL106698.spGuard(__fsL106698.o6,"配送中","记录温度"))return {__b:1};
  __fsL106698.o6.temp=$("#tp-val").value;
  __fsL106698.tl(__fsL106698.o6,"车厢温度记录 "+__fsL106698.o6.temp);
  save();closeModal();render();toast("温度已记录");return {__b:1};}
}
function __fsg106712(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-temp-save":{__m=1;var __fso106920=__fsc106919(__fsL106698);if(__fso106920){if(__fso106920.__r||__fso106920.__c)return __fso106920;if(__fso106920.__b)return {__m:1}}return __fsf106757(__fsL106698)}}if(__m===2)return __fsf106757(__fsL106698);if(__m)return {__m:1};return __fsg106713(__fsL106698);}
function __fsc106921(__fsL106698){
spModalSign(spOrderById(__fsL106698.v));
return {__b:1};
}
function __fsg106713(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-sign":{__m=1;var __fso106922=__fsc106921(__fsL106698);if(__fso106922){if(__fso106922.__r||__fso106922.__c)return __fso106922;if(__fso106922.__b)return {__m:1}}return __fsf106758(__fsL106698)}}if(__m===2)return __fsf106758(__fsL106698);if(__m)return {__m:1};return __fsg106714(__fsL106698);}
function __fsc106925(__fsL106698){
__fsL106698.i=(spItem(__fsL106698.x.itemId));
__fsL106698.sent=((__fsL106698.x.sent===undefined||__fsL106698.x.sent===null)?__fsL106698.x.qty:__fsL106698.x.sent);
__fsL106698.got=(parseFloat(($("#sg-got-"+__fsL106698.idx)||{}).value));
if(isNaN(__fsL106698.got))__fsL106698.got=__fsL106698.sent;
__fsL106698.got=Math.max(0,Math.min(__fsL106698.sent,__fsL106698.got));
__fsL106698.x.got=__fsL106698.got;
if(__fsL106698.got>0){
    if(Array.isArray(__fsL106698.x.batchAlloc)&&__fsL106698.x.batchAlloc.length)
     spAddAllocBatches(__fsL106698.x.itemId,__fsL106698.__up.storeWh,__fsL106698.x.batchAlloc,
      "中央厨房配送 "+__fsL106698.__up.o7.no,__fsL106698.got);
    else spAddBatch(__fsL106698.x.itemId,__fsL106698.__up.storeWh,__fsL106698.got,"","中央厨房配送 "+__fsL106698.__up.o7.no)}
}
function __fsc106926(__fsL106698){
if(__fsL106698.got<__fsL106698.sent){
    __fsL106698.shortQty=(Math.round((__fsL106698.sent-__fsL106698.got)*1000)/1000);
    __fsL106698.shortStatus=(__fsL106698.__up.shortAct==="return"?"已退回中央仓"
     :__fsL106698.__up.shortAct==="scrap"?"已报损":"待查");
    __fsL106698.__up.shortages.push({itemId:__fsL106698.x.itemId,name:__fsL106698.i.name,unit:__fsL106698.i.unit,
     ordered:__fsL106698.x.qty,sent:__fsL106698.sent,got:__fsL106698.got,short:__fsL106698.shortQty,
     status:__fsL106698.shortStatus,handledAt:__fsL106698.shortStatus==="待查"?""
      :localToday()+" "+nowT(),handledBy:__fsL106698.shortStatus==="待查"?"":__fsL106698.__up.by});
    /* T362 差额必须有库存去向：退回中央仓补批次，报损记报损单，
       待查挂账在订单上可后续处理，不再悬空 */
    if(__fsL106698.__up.shortAct==="return"){
     if(Array.isArray(__fsL106698.x.batchAlloc)&&__fsL106698.x.batchAlloc.length)
      spAddAllocBatches(__fsL106698.x.itemId,spCentralWh(__fsL106698.i),__fsL106698.x.batchAlloc,
       "签收短收退回 "+__fsL106698.__up.o7.no,__fsL106698.shortQty);
     else spAddBatch(__fsL106698.x.itemId,spCentralWh(__fsL106698.i),__fsL106698.shortQty,"",
      "签收短收退回 "+__fsL106698.__up.o7.no)}
    else if(__fsL106698.__up.shortAct==="scrap"){
     if(Array.isArray(__fsL106698.x.batchAlloc)&&__fsL106698.x.batchAlloc.length)
      spAddAllocBatches(__fsL106698.x.itemId,"",__fsL106698.x.batchAlloc,"",__fsL106698.shortQty);
     __fsL106698.__up.sp.scraps=__fsL106698.__up.sp.scraps||[];
     __fsL106698.bp=(spBestPrice(__fsL106698.i));
     __fsL106698.__up.sp.scraps.unshift({id:uid("sc"),batchId:"",itemId:__fsL106698.x.itemId,
      whId:spCentralWh(__fsL106698.i),qty:__fsL106698.shortQty,unit:__fsL106698.i.unit,
      amount:Math.round(__fsL106698.shortQty*(__fsL106698.bp?__fsL106698.bp.price:0)*100)/100,
      reason:"签收短收",note:__fsL106698.__up.o7.no+" "+__fsL106698.__up.o7.store+"签收短收",
      by:__fsL106698.__up.by,t:localToday()+" "+nowT(),prodDate:"",expDate:"",
      supBatch:"",supplierId:""})}
    __fsL106698.__up.diffs.push(__fsL106698.i.name+" 发车 "+__fsL106698.sent+__fsL106698.i.unit+" 实收 "+__fsL106698.got+__fsL106698.i.unit
     +" 短收 "+__fsL106698.shortQty+__fsL106698.i.unit+"（"+__fsL106698.shortStatus+"）")}
   else if(__fsL106698.sent<__fsL106698.x.qty)__fsL106698.__up.diffs.push(__fsL106698.i.name+" 订 "+__fsL106698.x.qty+__fsL106698.i.unit+" 发车实收 "+__fsL106698.got+__fsL106698.i.unit+" 中央仓缺货 "+(Math.round((__fsL106698.x.qty-__fsL106698.sent)*100)/100)+__fsL106698.i.unit)
}
function __fsd106924(Lup,__this,__args,x,idx){var __fsL106698={__up:Lup,__this:__this,__args:__args};__fsL106698.x=x;__fsL106698.idx=idx;var __hs=[__fsc106925,__fsc106926];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106698);if(__o&&__o.__r)return __o.v}}
function __fsp106923(__fsL106698){return (function (x,idx){return __fsd106924(__fsL106698,this,arguments,x,idx)})}
function __fsc106927(__fsL106698){
__fsL106698.o7=(spOrderById(__fsL106698.v));
if(!__fsL106698.spGuard(__fsL106698.o7,"配送中","门店签收"))return {__b:1};
__fsL106698.by=(($("#sg-by").value||"").trim());
if(!__fsL106698.by){toast("请填签收人");return {__b:1};}
__fsL106698.storeWh=(spStoreWh(__fsL106698.o7.store));
if(!__fsL106698.storeWh){toast(__fsL106698.o7.store+" 没有门店仓，请先在多仓库存新建门店仓再签收");return {__b:1};}
__fsL106698.o7.signBy=__fsL106698.by;
__fsL106698.diffs=([]);__fsL106698.shortages=([]);
__fsL106698.shortAct=(($("#sg-short-act")||{}).value||"pending");
void((__fsL106698.o7.items).forEach(__fsp106923(__fsL106698)));
__fsL106698.o7.shortages=__fsL106698.shortages;
__fsL106698.manualDiff=(($("#sg-diff").value||"").trim());
__fsL106698.o7.diff=[__fsL106698.diffs.join("；"),__fsL106698.manualDiff].filter(Boolean).join("；");
__fsL106698.o7.status="已签收";
__fsL106698.tl(__fsL106698.o7,__fsL106698.o7.store+" 已签收，签收人 "+__fsL106698.by+(__fsL106698.o7.diff?"，差异："+__fsL106698.o7.diff:"，无差异"));
save();
closeModal();
render();
toast("签收完成，已入"+__fsL106698.o7.store+"门店仓");
return {__b:1};
}
function __fsg106714(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-sign-save":{__m=1;var __fso106928=__fsc106927(__fsL106698);if(__fso106928){if(__fso106928.__b)break;if(__fso106928.__r||__fso106928.__c)return __fso106928}}case "order-short-return":{__m=2}}if(__m===2)return __fsf106759(__fsL106698);if(__m)return {__m:1};return __fsg106715(__fsL106698);}
function __fsc106929(__fsL106698){
__fsL106698.osh=(spOrderById(__fsL106698.v));
if(!__fsL106698.osh){toast("订货单不存在");return {__b:1};}
__fsL106698.pend=((__fsL106698.osh.shortages||[]).filter(function(s){
   return !s.status||s.status==="待查"}));
if(!__fsL106698.pend.length){toast("没有待查短收差额，不能重复处理");return {__b:1};}
__fsL106698.oshBy=(__fsL106698.osh.signBy||"");
try{__fsL106698.oshBy=loginPersonName()||__fsL106698.oshBy}catch(e){}
}
function __fsc106930(__fsL106698){
__fsL106698.pend.forEach(function(s){
   var si2=spItem(s.itemId);
   var _line=(__fsL106698.osh.items||[]).filter(function(x){
    return x.itemId===s.itemId})[0];
   if(__fsL106698.act==="order-short-return"){
    if(_line&&Array.isArray(_line.batchAlloc)&&_line.batchAlloc.length)
     spAddAllocBatches(s.itemId,spCentralWh(si2),_line.batchAlloc,
      "签收短收退回 "+__fsL106698.osh.no,s.short);
    else spAddBatch(s.itemId,spCentralWh(si2),s.short,"",
     "签收短收退回 "+__fsL106698.osh.no);
    s.status="已退回中央仓"}
   else{
    __fsL106698.sp.scraps=__fsL106698.sp.scraps||[];
    var bp2=spBestPrice(si2);
    __fsL106698.sp.scraps.unshift({id:uid("sc"),batchId:"",itemId:s.itemId,
     whId:spCentralWh(si2),qty:s.short,unit:si2.unit,
     amount:Math.round(s.short*(bp2?bp2.price:0)*100)/100,
     reason:"签收短收",note:__fsL106698.osh.no+" "+__fsL106698.osh.store+"签收短收",
     by:__fsL106698.oshBy,t:localToday()+" "+nowT(),prodDate:"",expDate:"",
     supBatch:"",supplierId:""});
    s.status="已报损"}
   s.handledAt=localToday()+" "+nowT();s.handledBy=__fsL106698.oshBy});
__fsL106698.tl(__fsL106698.osh,"短收差额已处理："+__fsL106698.pend.map(function(s){
   return (s.name||spItem(s.itemId).name)+" "+s.short
    +(s.unit||spItem(s.itemId).unit)+" "+s.status}).join("；"));
save();
render();
toast("短收差额已"+(__fsL106698.act==="order-short-return"
   ?"退回中央仓":"报损")+"，三方账已对平");
return {__b:1};
}
function __fsg106715(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-short-scrap":{__m=1;var __fso106931=__fsc106929(__fsL106698);if(!__fso106931)__fso106931=__fsc106930(__fsL106698);if(__fso106931){if(__fso106931.__r||__fso106931.__c)return __fso106931;if(__fso106931.__b)return {__m:1}}return __fsf106760(__fsL106698)}}if(__m===2)return __fsf106760(__fsL106698);if(__m)return {__m:1};return __fsg106716(__fsL106698);}
function __fsc106932(__fsL106698){
spModalTrack(spOrderById(__fsL106698.v));
return {__b:1};
}
function __fsg106716(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "order-track":{__m=1;var __fso106933=__fsc106932(__fsL106698);if(__fso106933){if(__fso106933.__r||__fso106933.__c)return __fso106933;if(__fso106933.__b)return {__m:1}}return __fsf106761(__fsL106698)}}if(__m===2)return __fsf106761(__fsL106698);if(__m)return {__m:1};return __fsg106717(__fsL106698);}
function __fsc106934(__fsL106698){
spModalPurchase();
return {__b:1};
}
function __fsg106717(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "purchase-new":{__m=1;var __fso106935=__fsc106934(__fsL106698);if(__fso106935){if(__fso106935.__r||__fso106935.__c)return __fso106935;if(__fso106935.__b)return {__m:1}}return __fsf106762(__fsL106698)}}if(__m===2)return __fsf106762(__fsL106698);if(__m)return {__m:1};return __fsg106718(__fsL106698);}
function __fsc106936(__fsL106698){
{
  __fsL106698.rows2=(spReadRows());
  if(!__fsL106698.rows2.length){toast("至少填一种货品和数量");return {__b:1};}
  __fsL106698.supId=($("#pu-supplier").value);
  __fsL106698.items2=(__fsL106698.rows2.map(function(r){var i=spItem(r.itemId);
   var p=(i.prices||[]).filter(function(x){return x.supplierId===__fsL106698.supId})[0];
   return {itemId:r.itemId,qty:r.qty,price:p?p.price:0}}));
  __fsL106698.noPrice=(__fsL106698.items2.filter(function(x){return !x.price}));
  if(__fsL106698.noPrice.length){toast("该供应商没有「"
   +__fsL106698.noPrice.map(function(x){return spItem(x.itemId).name}).join("、")
   +"」的报价，请换供应商或先在货品档案里加报价");return {__b:1};}
  __fsL106698.total=(__fsL106698.items2.reduce(function(n,x){return n+x.qty*x.price},0));
  __fsL106698.sp.purchases.unshift({id:uid("pu"),
   no:"CG"+localToday().replace(/-/g,"")+String(__fsL106698.sp.seq.pu++).padStart(2,"0"),
   supplierId:__fsL106698.supId,items:__fsL106698.items2,total:__fsL106698.total,status:"待审批",
   t:localToday()+" "+nowT(),eta:$("#pu-eta").value,approver:"",
   whId:$("#pu-wh").value,billed:false});
  save();closeModal();spTab="purchase";render();
  toast("采购单已提交审批，金额 "+money(__fsL106698.total));return {__b:1};}
}
function __fsg106718(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "purchase-save":{__m=1;var __fso106937=__fsc106936(__fsL106698);if(__fso106937){if(__fso106937.__b)break;if(__fso106937.__r||__fso106937.__c)return __fso106937}}case "pu-approve":{__m=2}case "pu-reject":{__m=2}case "pu-order":{__m=2}case "pu-arrive":{__m=2}}if(__m===2)return __fsf106763(__fsL106698);if(__m)return {__m:1};return __fsg106719(__fsL106698);}
function __fsc106938(__fsL106698){
__fsL106698.pu=(__fsL106698.sp.purchases.filter(function(x){return x.id===__fsL106698.v})[0]);
if(!__fsL106698.pu)return {__b:1};
__fsL106698.puExpect=({"pu-approve":"待审批","pu-reject":"待审批","pu-order":"已批准",
   "pu-arrive":"已下单","pu-inbound":"已到货"}[__fsL106698.act]);
if(!__fsL106698.spGuard(__fsL106698.pu,__fsL106698.puExpect,"采购操作"))return {__b:1};
}
function __fsc106939(__fsL106698){
if(__fsL106698.act==="pu-approve"){__fsL106698.pu.status="已批准";__fsL106698.pu.approver="me";toast("采购已审批通过")}
  else if(__fsL106698.act==="pu-reject"){__fsL106698.pu.status="已驳回";toast("采购已驳回")}
  else if(__fsL106698.act==="pu-order"){__fsL106698.pu.status="已下单";
   toast("已下单给 "+spSupplier(__fsL106698.pu.supplierId).name)}
  else if(__fsL106698.act==="pu-arrive"){spModalArrive(__fsL106698.pu);return {__b:1};}
  else{__fsL106698.pu.status="已入库";
   __fsL106698.pu.items.forEach(function(x){
    var q=(x.qualifiedQty===undefined||x.qualifiedQty===null)?x.qty:x.qualifiedQty;
    if(q>0)spAddBatch(x.itemId,__fsL106698.pu.whId||spCentralWh(spItem(x.itemId)),q,
     __fsL106698.pu.supplierId,"采购入库 "+__fsL106698.pu.no,
     {prodDate:x.prodDate||"",expDate:x.expDate||"",supBatch:x.supBatch||"",
      unitPrice:x.acceptPrice||x.price})});
   toast("已按合格量入库，批次效期已生成")}
save();
render();
return {__b:1};
}
function __fsg106719(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "pu-inbound":{__m=1;var __fso106940=__fsc106938(__fsL106698);if(!__fso106940)__fso106940=__fsc106939(__fsL106698);if(__fso106940){if(__fso106940.__r||__fso106940.__c)return __fso106940;if(__fso106940.__b)return {__m:1}}return __fsf106764(__fsL106698)}}if(__m===2)return __fsf106764(__fsL106698);if(__m)return {__m:1};return __fsg106720(__fsL106698);}
function __fsc106943(__fsL106698){
__fsL106698.i=(spItem(__fsL106698.x.itemId));
__fsL106698.arr=(parseFloat($("#ar-arr-"+__fsL106698.idx).value)||0);
__fsL106698.ok=(parseFloat($("#ar-ok-"+__fsL106698.idx).value)||0);
__fsL106698.rej=(parseFloat($("#ar-rej-"+__fsL106698.idx).value)||0);
__fsL106698.price=(parseFloat($("#ar-price-"+__fsL106698.idx).value)||0);
if(__fsL106698.arr<0||__fsL106698.ok<0||__fsL106698.rej<0)__fsL106698.__up.bad=__fsL106698.i.name+" 数量不能为负";
   else if(Math.abs(__fsL106698.ok+__fsL106698.rej-__fsL106698.arr)>0.001)__fsL106698.__up.bad=__fsL106698.i.name+" 合格+拒收必须等于实际到货";
   else if(__fsL106698.ok>__fsL106698.x.qty+0.001)__fsL106698.__up.bad=__fsL106698.i.name+" 合格量超过订货量 "+__fsL106698.x.qty+__fsL106698.i.unit;
   else if(__fsL106698.price<=0)__fsL106698.__up.bad=__fsL106698.i.name+" 请填实际单价";
}
function __fsc106944(__fsL106698){
__fsL106698.__up.vals.push({arr:__fsL106698.arr,ok:__fsL106698.ok,rej:__fsL106698.rej,price:__fsL106698.price,
    prodDate:$("#ar-prod-"+__fsL106698.idx).value||"",
    expDate:$("#ar-exp-"+__fsL106698.idx).value||"",
    supBatch:($("#ar-batch-"+__fsL106698.idx).value||"").trim()})
}
function __fsd106942(Lup,__this,__args,x,idx){var __fsL106698={__up:Lup,__this:__this,__args:__args};__fsL106698.x=x;__fsL106698.idx=idx;var __hs=[__fsc106943,__fsc106944];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106698);if(__o&&__o.__r)return __o.v}}
function __fsp106941(__fsL106698){return (function (x,idx){return __fsd106942(__fsL106698,this,arguments,x,idx)})}
function __fsc106945(__fsL106698){
__fsL106698.pu2=(__fsL106698.sp.purchases.filter(function(x){return x.id===__fsL106698.v})[0]);
if(!__fsL106698.spGuard(__fsL106698.pu2,"已下单","到货验收"))return {__b:1};
__fsL106698.acceptBy=(($("#ar-by").value||"").trim());
if(!__fsL106698.acceptBy){toast("请填验收人");return {__b:1};}
__fsL106698.vals=([]);__fsL106698.bad=("");
void((__fsL106698.pu2.items).forEach(__fsp106941(__fsL106698)));
if(__fsL106698.bad){toast(__fsL106698.bad);return {__b:1};}
__fsL106698.pu2.items.forEach(function(x,idx){var t=__fsL106698.vals[idx];
   x.arrivedQty=t.arr;x.qualifiedQty=t.ok;x.rejectedQty=t.rej;
   x.acceptPrice=t.price;x.price=t.price;
   x.prodDate=t.prodDate;x.expDate=t.expDate;x.supBatch=t.supBatch});
__fsL106698.pu2.total=Math.round(__fsL106698.pu2.items.reduce(function(n,x){
   return n+x.qualifiedQty*x.acceptPrice},0)*100)/100;
__fsL106698.pu2.acceptBy=__fsL106698.acceptBy;
__fsL106698.pu2.acceptT=localToday()+" "+nowT();
__fsL106698.pu2.status="已到货";
save();
closeModal();
render();
toast("验收完成，合格量入库，应付按合格量 "+money(__fsL106698.pu2.total));
return {__b:1};
}
function __fsg106720(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "pu-arrive-save":{__m=1;var __fso106946=__fsc106945(__fsL106698);if(__fso106946){if(__fso106946.__r||__fso106946.__c)return __fso106946;if(__fso106946.__b)return {__m:1}}return __fsf106765(__fsL106698)}}if(__m===2)return __fsf106765(__fsL106698);if(__m)return {__m:1};return __fsg106721(__fsL106698);}
function __fsc106947(__fsL106698){
spModalProd();
return {__b:1};
}
function __fsg106721(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-new":{__m=1;var __fso106948=__fsc106947(__fsL106698);if(__fso106948){if(__fso106948.__r||__fso106948.__c)return __fso106948;if(__fso106948.__b)return {__m:1}}return __fsf106766(__fsL106698)}}if(__m===2)return __fsf106766(__fsL106698);if(__m)return {__m:1};return __fsg106722(__fsL106698);}
function __fsc106949(__fsL106698){
{
  __fsL106698.pre=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.pre){toast("生产计划不存在");return {__b:1};}
  if(["计划中","生产中"].indexOf(__fsL106698.pre.status)<0){
   toast("生产计划已"+__fsL106698.pre.status+"，不能修改");return {__b:1};}
  spModalProd(__fsL106698.pre);return {__b:1};}
}
function __fsg106722(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-edit":{__m=1;var __fso106950=__fsc106949(__fsL106698);if(__fso106950){if(__fso106950.__r||__fso106950.__c)return __fso106950;if(__fso106950.__b)return {__m:1}}return __fsf106767(__fsL106698)}}if(__m===2)return __fsf106767(__fsL106698);if(__m)return {__m:1};return __fsg106723(__fsL106698);}
function __fsc106951(__fsL106698){
{
  __fsL106698.prc=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.prc){toast("生产计划不存在");return {__b:1};}
  if(["计划中","生产中"].indexOf(__fsL106698.prc.status)<0){
   toast("生产计划已"+__fsL106698.prc.status+"，不能取消");return {__b:1};}
  __fsL106698.prc.status="已取消";save();render();
  toast("生产计划已取消："+__fsL106698.prc.product+" "+__fsL106698.prc.qty+__fsL106698.prc.unit);return {__b:1};}
}
function __fsg106723(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-cancel":{__m=1;var __fso106952=__fsc106951(__fsL106698);if(__fso106952){if(__fso106952.__r||__fso106952.__c)return __fso106952;if(__fso106952.__b)return {__m:1}}return __fsf106768(__fsL106698)}}if(__m===2)return __fsf106768(__fsL106698);if(__m)return {__m:1};return __fsg106724(__fsL106698);}
function __fsc106953(__fsL106698){
{
  __fsL106698.prd=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.prd){toast("生产计划不存在");return {__b:1};}
  if(["计划中","已取消"].indexOf(__fsL106698.prd.status)<0){
   toast("生产计划已"+__fsL106698.prd.status+"，不能删除，先取消再删");return {__b:1};}
  __fsL106698.sp.production=__fsL106698.sp.production.filter(function(x){return x.id!==__fsL106698.v});
  save();render();toast("生产计划已删除："+__fsL106698.prd.product);return {__b:1};}
}
function __fsg106724(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-del":{__m=1;var __fso106954=__fsc106953(__fsL106698);if(__fso106954){if(__fso106954.__r||__fso106954.__c)return __fso106954;if(__fso106954.__b)return {__m:1}}return __fsf106769(__fsL106698)}}if(__m===2)return __fsf106769(__fsL106698);if(__m)return {__m:1};return __fsg106725(__fsL106698);}
function __fsc106955(__fsL106698){
{
  __fsL106698.itemId=($("#pr-item").value);__fsL106698.item=(spItem(__fsL106698.itemId));
  __fsL106698.qty=(parseFloat($("#pr-qty").value)||0);
  if(__fsL106698.qty<=0){toast("请填计划量");return {__b:1};}
  __fsL106698.stores2=($$('input[name="pr-store"]:checked').map(function(x){return x.value}));
  if(!__fsL106698.stores2.length){toast("请至少选择一家配送门店");return {__b:1};}
  __fsL106698.recipe=(spRecipeFor(__fsL106698.itemId));
  if(!__fsL106698.recipe.length){toast(__fsL106698.item.name+" 还没有配方，请先在货品档案维护配方再生产");return {__b:1};}
  /* T345 用料保留3位小数，0.07/包产1包扣0.07不舍入到0.1 */
  __fsL106698.uses=(__fsL106698.recipe.map(function(u){
   return {itemId:u.itemId,qty:Math.round(u.qty*__fsL106698.qty*1000)/1000}}));
  __fsL106698.prExist=(__fsL106698.v?__fsL106698.sp.production.filter(function(x){
   return x.id===__fsL106698.v})[0]:null);
  if(__fsL106698.v&&!__fsL106698.prExist){toast("生产计划不存在");return {__b:1};}
  if(__fsL106698.prExist){
   if(["计划中","生产中"].indexOf(__fsL106698.prExist.status)<0){
    toast("生产计划已"+__fsL106698.prExist.status+"，不能修改");return {__b:1};}
   __fsL106698.prExist.date=$("#pr-date").value;__fsL106698.prExist.product=__fsL106698.item.name;
   __fsL106698.prExist.itemId=__fsL106698.itemId;__fsL106698.prExist.qty=__fsL106698.qty;__fsL106698.prExist.unit=__fsL106698.item.unit;
   __fsL106698.prExist.stores=__fsL106698.stores2;__fsL106698.prExist.uses=__fsL106698.uses;
   save();closeModal();spTab="kitchen";render();
   toast("生产计划已修改："+__fsL106698.item.name+" "+__fsL106698.qty+__fsL106698.item.unit);return {__b:1};}
  __fsL106698.sp.production.unshift({id:uid("pr"),date:$("#pr-date").value,
   product:__fsL106698.item.name,itemId:__fsL106698.itemId,qty:__fsL106698.qty,unit:__fsL106698.item.unit,
   status:"计划中",stores:__fsL106698.stores2,uses:__fsL106698.uses});
  save();closeModal();spTab="kitchen";render();toast("生产计划已保存");return {__b:1};}
}
function __fsg106725(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-save":{__m=1;var __fso106956=__fsc106955(__fsL106698);if(__fso106956){if(__fso106956.__b)break;if(__fso106956.__r||__fso106956.__c)return __fso106956}}case "prod-start":{__m=2}case "prod-done":{__m=2}}if(__m===2)return __fsf106770(__fsL106698);if(__m)return {__m:1};return __fsg106726(__fsL106698);}
function __fsc106957(__fsL106698){
__fsL106698.pr.status="生产中";
toast("开始生产 "+__fsL106698.pr.product)
}
function __fsc106959(__fsL106698){
if(!__fsL106698.pr.stores||!__fsL106698.pr.stores.length){
    toast("未选择配送门店，不能完成入库，先点修改选门店");
    save();render();return {__b:1};}
if(!__fsL106698.pr.uses||!__fsL106698.pr.uses.length){
    toast(__fsL106698.pr.product+" 没有配方，不能完成生产，请先维护配方");save();render();return {__b:1};}
__fsL106698.shorts=(spProdShortages(__fsL106698.pr));
if(__fsL106698.shorts.length){
    toast("原料不足，不能完成入库："+__fsL106698.shorts.map(function(s){
     return s.name+" 需 "+s.need+s.unit+"，中央仓只有 "+s.have+s.unit}).join("；"))}
   else{
    __fsL106698.consumedOk=(true);
    (__fsL106698.pr.uses||[]).forEach(function(u){
     var gotU=spConsume(u.itemId,spCentralWh(spItem(u.itemId)),u.qty);
     if(gotU+1e-9<u.qty)__fsL106698.consumedOk=false});
    if(!__fsL106698.consumedOk){toast("原料扣减不足，未生成成品，请核对中央仓库存")}
    else{
     spAddBatch(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)),__fsL106698.pr.qty,"","中央厨房生产",
      {prodDate:__fsL106698.pr.date||localToday()});
     __fsL106698.pr.status="已完成";toast(__fsL106698.pr.product+" 已完成入库，原料已扣减")}}
}
function __fsc106961(__fsL106698){
__fsL106698.noWh=((__fsL106698.pr.stores||[]).filter(function(st){return !spStoreWh(st)}));
if(!__fsL106698.pr.stores||!__fsL106698.pr.stores.length){toast("未选择配送门店，不能配送")}
   else if(__fsL106698.noWh.length){toast(__fsL106698.noWh.join("、")+" 没有门店仓，请先新建门店仓再配送")}
   else if(spStock(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)))+1e-9<__fsL106698.pr.qty){
    toast("中央仓成品不足，不能配送：需 "+__fsL106698.pr.qty+__fsL106698.pr.unit
     +"，只有 "+spStock(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)))+__fsL106698.pr.unit)}
   else{
    __fsL106698.allocs=(spAllocQty(__fsL106698.pr.qty,__fsL106698.pr.stores.length));__fsL106698.sent=(0);__fsL106698._dAllocs=([]);
    __fsL106698.pr.stores.forEach(function(st,idx){
     var _ba=[];
     var got=spConsume(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)),__fsL106698.allocs[idx],_ba);
     __fsL106698._dAllocs.push({store:st,qty:__fsL106698.allocs[idx],got:got,batchAlloc:_ba});
     if(got>0){spAddAllocBatches(__fsL106698.pr.itemId,spStoreWh(st),_ba,
      "中央厨房配送",got);__fsL106698.sent+=got}});
    __fsL106698.sent=Math.round(__fsL106698.sent*100)/100;
    __fsL106698.pr.status="已配送";__fsL106698.pr.deliveredQty=__fsL106698.sent;
    __fsL106698.pr.deliverAllocs=__fsL106698._dAllocs;
    toast("已配送各店共 "+__fsL106698.sent+__fsL106698.pr.unit)}
}
function __fsc106963(__fsL106698){
if(__fsL106698.act==="prod-done"){var __fso106960=__fsc106959(__fsL106698);if(__fso106960&&(__fso106960.__r||__fso106960.__b||__fso106960.__c))return __fso106960;}else{var __fso106962=__fsc106961(__fsL106698);if(__fso106962&&(__fso106962.__r||__fso106962.__b||__fso106962.__c))return __fso106962;}
}
function __fsc106965(__fsL106698){
__fsL106698.pr=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
if(!__fsL106698.pr)return {__b:1};
__fsL106698.prExpect=({"prod-start":"计划中","prod-done":"生产中",
   "prod-deliver":"已完成"}[__fsL106698.act]);
if(!__fsL106698.spGuard(__fsL106698.pr,__fsL106698.prExpect,"生产操作"))return {__b:1};
if(__fsL106698.act==="prod-start"){var __fso106958=__fsc106957(__fsL106698);if(__fso106958&&(__fso106958.__r||__fso106958.__b||__fso106958.__c))return __fso106958;}else{var __fso106964=__fsc106963(__fsL106698);if(__fso106964&&(__fso106964.__r||__fso106964.__b||__fso106964.__c))return __fso106964;}
save();
render();
return {__b:1};
}
function __fsg106726(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-deliver":{__m=1;var __fso106966=__fsc106965(__fsL106698);if(__fso106966){if(__fso106966.__r||__fso106966.__c)return __fso106966;if(__fso106966.__b)return {__m:1}}return __fsf106771(__fsL106698)}}if(__m===2)return __fsf106771(__fsL106698);if(__m)return {__m:1};return __fsg106727(__fsL106698);}
function __fsc106967(__fsL106698){
spModalTransfer();
return {__b:1};
}
function __fsg106727(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "transfer-new":{__m=1;var __fso106968=__fsc106967(__fsL106698);if(__fso106968){if(__fso106968.__r||__fso106968.__c)return __fso106968;if(__fso106968.__b)return {__m:1}}return __fsf106772(__fsL106698)}}if(__m===2)return __fsf106772(__fsL106698);if(__m)return {__m:1};return __fsg106728(__fsL106698);}
function __fsc106969(__fsL106698){
{
  __fsL106698.rows3=(spReadRows());
  if(!__fsL106698.rows3.length){toast("至少填一种货品和数量");return {__b:1};}
  if($("#tr-from").value===$("#tr-to").value){toast("调出和调入不能是同一个仓");return {__b:1};}
  __fsL106698.sp.transfers.unshift({id:uid("tr"),
   no:"DB"+localToday().replace(/-/g,"")+String(__fsL106698.sp.seq.tr++).padStart(2,"0"),
   fromWh:$("#tr-from").value,toWh:$("#tr-to").value,
   items:__fsL106698.rows3,status:"待确认",t:localToday()+" "+nowT()});
  save();closeModal();spTab="transfer";render();toast("调拨单已提交");return {__b:1};}
}
function __fsg106728(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "transfer-save":{__m=1;var __fso106970=__fsc106969(__fsL106698);if(__fso106970){if(__fso106970.__r||__fso106970.__c)return __fso106970;if(__fso106970.__b)return {__m:1}}return __fsf106773(__fsL106698)}}if(__m===2)return __fsf106773(__fsL106698);if(__m)return {__m:1};return __fsg106729(__fsL106698);}
function __fsc106971(__fsL106698){
{__fsL106698.trc=(__fsL106698.sp.transfers.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.trc){toast("调拨单不存在");return {__b:1};}
  /* T360 待确认直接取消(未动库存); 已调出撤销=调出量退回原仓; 已签收禁撤销 */
  if(__fsL106698.trc.status==="待确认"){__fsL106698.trc.status="已取消";save();render();
   toast("调拨单 "+__fsL106698.trc.no+" 已取消");return {__b:1};}
  if(__fsL106698.trc.status==="已调出"){
   __fsL106698._tb=([]);
   (__fsL106698.trc.items||[]).forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,__fsL106698.trc.fromWh,x.batchAlloc,
       "撤销调拨退回 "+__fsL106698.trc.no,x.got);
     else spAddBatch(x.itemId,__fsL106698.trc.fromWh,x.got,"","撤销调拨退回 "+__fsL106698.trc.no);
     __fsL106698._tb.push(spItem(x.itemId).name+" "+x.got+spItem(x.itemId).unit)}});
   __fsL106698.trc.status="已取消";save();render();
   toast("调拨已撤销"+(__fsL106698._tb.length?"，已退回 "+__fsL106698._tb.join("、"):""));return {__b:1};}
  toast("调拨单状态是「"+__fsL106698.trc.status+"」，不能撤销");return {__b:1};}
}
function __fsg106729(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "tr-cancel":{__m=1;var __fso106972=__fsc106971(__fsL106698);if(__fso106972){if(__fso106972.__b)break;if(__fso106972.__r||__fso106972.__c)return __fso106972}}case "tr-out":{__m=2}}if(__m===2)return __fsf106774(__fsL106698);if(__m)return {__m:1};return __fsg106730(__fsL106698);}
function __fsc106973(__fsL106698){
{
  __fsL106698.tr=(__fsL106698.sp.transfers.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.tr)return {__b:1};
  if(!__fsL106698.spGuard(__fsL106698.tr,__fsL106698.act==="tr-out"?"待确认":"已调出","调拨操作"))return {__b:1};
  if(__fsL106698.act==="tr-out"){
   __fsL106698.short2=([]);
   __fsL106698.tr.items.forEach(function(x){
    x.batchAlloc=[];
    var got=spConsume(x.itemId,__fsL106698.tr.fromWh,x.qty,x.batchAlloc);
    x.got=got;if(got<x.qty)__fsL106698.short2.push(spItem(x.itemId).name+" 只够 "+got)});
   __fsL106698.tr.status="已调出";save();render();
   toast(__fsL106698.short2.length?"已调出，缺货："+__fsL106698.short2.join("；"):"已调出，等待签收")}
  else{
   __fsL106698.tr.items.forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,__fsL106698.tr.toWh,x.batchAlloc,"调拨 "+__fsL106698.tr.no,x.got);
     else spAddBatch(x.itemId,__fsL106698.tr.toWh,x.got,"","调拨 "+__fsL106698.tr.no)}});
   __fsL106698.tr.status="已签收";save();render();toast("调拨签收入库完成")}
  return {__b:1};}
}
function __fsg106730(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "tr-in":{__m=1;var __fso106974=__fsc106973(__fsL106698);if(__fso106974){if(__fso106974.__r||__fso106974.__c)return __fso106974;if(__fso106974.__b)return {__m:1}}return __fsf106775(__fsL106698)}}if(__m===2)return __fsf106775(__fsL106698);if(__m)return {__m:1};return __fsg106731(__fsL106698);}
function __fsc106975(__fsL106698){
spModalItem();
return {__b:1};
}
function __fsg106731(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "item-new":{__m=1;var __fso106976=__fsc106975(__fsL106698);if(__fso106976){if(__fso106976.__r||__fso106976.__c)return __fso106976;if(__fso106976.__b)return {__m:1}}return __fsf106776(__fsL106698)}}if(__m===2)return __fsf106776(__fsL106698);if(__m)return {__m:1};return __fsg106732(__fsL106698);}
function __fsc106977(__fsL106698){
__fsL106698.nm=(($("#it-name").value||"").trim());
if(!__fsL106698.nm){toast("请填货品名称");return {__b:1};}
__fsL106698.recipeText=((($("#it-recipe")||{}).value||"").trim());__fsL106698.recipeArr=([]);__fsL106698.recipeBad=("");
if(__fsL106698.recipeText)__fsL106698.recipeText.split(/[,，;；]/).forEach(function(part){
   if(!part.trim())return;
   var kv=part.split(/[:：]/),rn=(kv[0]||"").trim(),rq=parseFloat(kv[1])||0;
   var ri=__fsL106698.sp.items.filter(function(x){return x.name===rn||x.id===rn})[0];
   if(!ri||rq<=0)__fsL106698.recipeBad="配方「"+part.trim()+"」不对，格式如 干辣椒:1.5";
   else __fsL106698.recipeArr.push({itemId:ri.id,qty:rq})});
if(__fsL106698.recipeBad){toast(__fsL106698.recipeBad);return {__b:1};}
}
function __fsc106978(__fsL106698){
if($("#it-semi").value==="1"&&!__fsL106698.recipeArr.length){
   toast("半成品必须填配方（每单位用量），如 干辣椒:1.5,菜籽油:0.3");return {__b:1};}
__fsL106698.sp.items.push({id:uid("i"),name:__fsL106698.nm,spec:$("#it-spec").value,recipe:__fsL106698.recipeArr,
   unit:$("#it-unit").value||"件",cat:$("#it-cat").value,
   cold:$("#it-cold").value,shelfDays:parseInt($("#it-shelf").value,10)||30,
   warn:parseFloat($("#it-warn").value)||0,
   prices:[{supplierId:$("#it-supplier").value,
    price:parseFloat($("#it-price").value)||0}],
   semi:$("#it-semi").value==="1"});
save();
closeModal();
render();
toast("货品已保存");
return {__b:1};
}
function __fsg106732(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "item-save":{__m=1;var __fso106979=__fsc106977(__fsL106698);if(!__fso106979)__fso106979=__fsc106978(__fsL106698);if(__fso106979){if(__fso106979.__r||__fso106979.__c)return __fso106979;if(__fso106979.__b)return {__m:1}}return __fsf106777(__fsL106698)}}if(__m===2)return __fsf106777(__fsL106698);if(__m)return {__m:1};return __fsg106733(__fsL106698);}
function __fsc106980(__fsL106698){
spModalWh();
return {__b:1};
}
function __fsg106733(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "wh-new":{__m=1;var __fso106981=__fsc106980(__fsL106698);if(__fso106981){if(__fso106981.__r||__fso106981.__c)return __fso106981;if(__fso106981.__b)return {__m:1}}return __fsf106778(__fsL106698)}}if(__m===2)return __fsf106778(__fsL106698);if(__m)return {__m:1};return __fsg106734(__fsL106698);}
function __fsc106982(__fsL106698){
{
  __fsL106698.wn=(($("#wh-name").value||"").trim());
  if(!__fsL106698.wn){toast("请填仓库名称");return {__b:1};}
  __fsL106698.centralUse=(($("#wh-central")||{}).value||"");
  if(__fsL106698.centralUse)__fsL106698.sp.warehouses.forEach(function(w){
   if(w.centralUse===__fsL106698.centralUse)w.centralUse=""});
  __fsL106698.sp.warehouses.push({id:uid("wh"),name:__fsL106698.wn,kind:$("#wh-kind").value,
   store:$("#wh-store").value,centralUse:__fsL106698.centralUse});
  save();closeModal();render();toast("仓库已建好");return {__b:1};}
}
function __fsg106734(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "wh-save":{__m=1;var __fso106983=__fsc106982(__fsL106698);if(__fso106983){if(__fso106983.__r||__fso106983.__c)return __fso106983;if(__fso106983.__b)return {__m:1}}return __fsf106779(__fsL106698)}}if(__m===2)return __fsf106779(__fsL106698);if(__m)return {__m:1};return __fsg106735(__fsL106698);}
function __fsc106984(__fsL106698){
{
  __fsL106698.bb=(__fsL106698.sp.batches.filter(function(b){return b.id===__fsL106698.v})[0]);
  if(!__fsL106698.bb){toast("批次不存在");return {__b:1};}
  __fsL106698.bi=(spItem(__fsL106698.bb.itemId));__fsL106698.operator=("");
  try{__fsL106698.operator=loginPersonName()||currentRoleName()}catch(e){}
  showModal("<h2>批次报损 · "+esc(__fsL106698.bi.name)+"</h2>"
   +'<p class="muted">'+esc(spWh(__fsL106698.bb.whId).name)+" · 现存 "+__fsL106698.bb.qty+esc(__fsL106698.bi.unit)
   +" · 生产 "+esc(__fsL106698.bb.prodDate)+" · 到期 "+esc(__fsL106698.bb.expDate)
   +(__fsL106698.bb.supBatch?" · 供应商批次 "+esc(__fsL106698.bb.supBatch):"")+"</p>"
   +'<div class="cx-form"><label class="f"><span>报损数量</span>'
   +'<input type="number" id="sc-qty" value="'+__fsL106698.bb.qty+'" min="0" max="'+__fsL106698.bb.qty+'" step="any"></label>'
   +'<label class="f"><span>报损原因</span><select id="sc-reason">'
   +"<option>过期</option><option>变质</option><option>破损</option><option>其他</option></select></label>"
   +'<label class="f"><span>说明</span><input id="sc-note" placeholder="报损说明"></label>'
   +'<label class="f"><span>操作人</span><input id="sc-by" value="'+esc(__fsL106698.operator)+'"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="batch-scrap-save" data-v="'+__fsL106698.bb.id+'">确认报损</button></div>',true);
  return {__b:1};}
}
function __fsg106735(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "batch-scrap":{__m=1;var __fso106985=__fsc106984(__fsL106698);if(__fso106985){if(__fso106985.__r||__fso106985.__c)return __fso106985;if(__fso106985.__b)return {__m:1}}return __fsf106780(__fsL106698)}}if(__m===2)return __fsf106780(__fsL106698);if(__m)return {__m:1};return __fsg106736(__fsL106698);}
function __fsc106986(__fsL106698){
__fsL106698.bb2=(__fsL106698.sp.batches.filter(function(b){return b.id===__fsL106698.v})[0]);
if(!__fsL106698.bb2){toast("批次不存在，不能重复报损");return {__b:1};}
__fsL106698.sq=(parseFloat($("#sc-qty").value)||0);
__fsL106698.sby=(($("#sc-by").value||"").trim());
if(__fsL106698.sq<=0||__fsL106698.sq>__fsL106698.bb2.qty+0.001){toast("报损数量须大于0且不超过现存 "+__fsL106698.bb2.qty);return {__b:1};}
if(!__fsL106698.sby){toast("请填操作人");return {__b:1};}
__fsL106698.si=(spItem(__fsL106698.bb2.itemId));
__fsL106698.up=(__fsL106698.bb2.unitPrice||0);
if(!__fsL106698.up){__fsL106698.pp=((__fsL106698.si.prices||[]).filter(function(x){
    return x.supplierId===__fsL106698.bb2.supplierId})[0]||spBestPrice(__fsL106698.si));__fsL106698.up=__fsL106698.pp?__fsL106698.pp.price:0}
__fsL106698.sp.scraps=__fsL106698.sp.scraps||[];
}
function __fsc106987(__fsL106698){
__fsL106698.sp.scraps.unshift({id:uid("sc"),batchId:__fsL106698.bb2.id,itemId:__fsL106698.bb2.itemId,whId:__fsL106698.bb2.whId,
   qty:__fsL106698.sq,unit:__fsL106698.si.unit,amount:Math.round(__fsL106698.sq*__fsL106698.up*100)/100,
   reason:$("#sc-reason").value,note:($("#sc-note").value||"").trim(),
   by:__fsL106698.sby,t:localToday()+" "+nowT(),
   prodDate:__fsL106698.bb2.prodDate,expDate:__fsL106698.bb2.expDate,supBatch:__fsL106698.bb2.supBatch||"",
   supplierId:__fsL106698.bb2.supplierId||""});
__fsL106698.bb2.qty=Math.round((__fsL106698.bb2.qty-__fsL106698.sq)*100)/100;
if(__fsL106698.bb2.qty<=0)__fsL106698.sp.batches=__fsL106698.sp.batches.filter(function(b){return b.id!==__fsL106698.v});
save();
closeModal();
render();
toast("报损已记录 "+__fsL106698.sq+__fsL106698.si.unit);
return {__b:1};
}
function __fsg106736(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "batch-scrap-save":{__m=1;var __fso106988=__fsc106986(__fsL106698);if(!__fso106988)__fso106988=__fsc106987(__fsL106698);if(__fso106988){if(__fso106988.__r||__fso106988.__c)return __fso106988;if(__fso106988.__b)return {__m:1}}return __fsf106781(__fsL106698)}}if(__m===2)return __fsf106781(__fsL106698);if(__m)return {__m:1};return __fsg106737(__fsL106698);}
function __fsc106989(__fsL106698){
spModalSupplier(null);
return {__b:1};
}
function __fsg106737(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-new":{__m=1;var __fso106990=__fsc106989(__fsL106698);if(__fso106990){if(__fso106990.__r||__fso106990.__c)return __fso106990;if(__fso106990.__b)return {__m:1}}return __fsf106782(__fsL106698)}}if(__m===2)return __fsf106782(__fsL106698);if(__m)return {__m:1};return __fsg106738(__fsL106698);}
function __fsc106991(__fsL106698){
spModalSupplier(spSupplier(__fsL106698.v));
return {__b:1};
}
function __fsg106738(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-edit":{__m=1;var __fso106992=__fsc106991(__fsL106698);if(__fso106992){if(__fso106992.__r||__fso106992.__c)return __fso106992;if(__fso106992.__b)return {__m:1}}return __fsf106783(__fsL106698)}}if(__m===2)return __fsf106783(__fsL106698);if(__m)return {__m:1};return __fsg106739(__fsL106698);}
function __fsc106993(__fsL106698){
{
  __fsL106698.sn=(($("#su-name").value||"").trim());
  if(!__fsL106698.sn){toast("请填供应商名称");return {__b:1};}
  __fsL106698.su=(__fsL106698.v?spSupplier(__fsL106698.v):{id:uid("sup"),qualStatus:"待审核"});
  __fsL106698.su.name=__fsL106698.sn;__fsL106698.su.contact=$("#su-contact").value;__fsL106698.su.phone=$("#su-phone").value;
  __fsL106698.su.cat=$("#su-cat").value;__fsL106698.su.license=$("#su-license").value;
  __fsL106698.su.foodLic=$("#su-foodlic").value;__fsL106698.su.licExpire=$("#su-expire").value;
  __fsL106698.su.terms=parseInt($("#su-terms").value,10)||30;
  __fsL106698.su.score={ontime:parseInt($("#su-ontime").value,10)||0,
   quality:parseInt($("#su-quality").value,10)||0,
   price:parseInt($("#su-price").value,10)||0,
   service:parseInt($("#su-service").value,10)||0};
  if(!__fsL106698.v)__fsL106698.sp.suppliers.push(__fsL106698.su);
  save();closeModal();render();toast("供应商已保存");return {__b:1};}
}
function __fsg106739(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-save":{__m=1;var __fso106994=__fsc106993(__fsL106698);if(__fso106994){if(__fso106994.__r||__fso106994.__c)return __fso106994;if(__fso106994.__b)return {__m:1}}return __fsf106784(__fsL106698)}}if(__m===2)return __fsf106784(__fsL106698);if(__m)return {__m:1};return __fsg106740(__fsL106698);}
function __fsc106995(__fsL106698){
{__fsL106698.su2=(spSupplier(__fsL106698.v));
  if(!__fsL106698.su2.license||!__fsL106698.su2.foodLic){toast("营业执照和食品经营许可证都要齐全才能审核通过");return {__b:1};}
  if(__fsL106698.su2.licExpire<localToday()){toast("证照已过期，请先更新证照到期日");return {__b:1};}
  __fsL106698.su2.qualStatus="已审核";save();render();toast("资质审核通过，可以采购");return {__b:1};}
}
function __fsg106740(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-qual":{__m=1;var __fso106996=__fsc106995(__fsL106698);if(__fso106996){if(__fso106996.__r||__fso106996.__c)return __fso106996;if(__fso106996.__b)return {__m:1}}return __fsf106785(__fsL106698)}}if(__m===2)return __fsf106785(__fsL106698);if(__m)return {__m:1};return __fsg106741(__fsL106698);}
function __fsc106997(__fsL106698){
spTab="finance";
render();
return {__b:1};
}
function __fsg106741(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-bill":{__m=1;var __fso106998=__fsc106997(__fsL106698);if(__fso106998){if(__fso106998.__r||__fso106998.__c)return __fso106998;if(__fso106998.__b)return {__m:1}}return __fsf106786(__fsL106698)}}if(__m===2)return __fsf106786(__fsL106698);if(__m)return {__m:1};return __fsg106742(__fsL106698);}
function __fsc106999(__fsL106698){
{
  __fsL106698.unbilled=(__fsL106698.sp.purchases.filter(function(p){
   return p.status==="已入库"&&!p.billed}));
  if(!__fsL106698.unbilled.length){toast("没有未对账的已入库采购单");return {__b:1};}
  __fsL106698.bySup=({});
  __fsL106698.unbilled.forEach(function(p){p.billed=true;
   if(!__fsL106698.bySup[p.supplierId])__fsL106698.bySup[p.supplierId]={amount:0,ids:[]};
   __fsL106698.bySup[p.supplierId].amount+=p.total;__fsL106698.bySup[p.supplierId].ids.push(p.id)});
  Object.keys(__fsL106698.bySup).forEach(function(sid){
   __fsL106698.sp.bills.unshift({id:uid("bl"),supplierId:sid,
    period:localToday().slice(0,7),amount:__fsL106698.bySup[sid].amount,paid:0,
    invoice:"未开票",status:"待对账",t:localToday(),
    purchaseIds:__fsL106698.bySup[sid].ids})});
  save();render();toast("对账单已生成，请确认对账");return {__b:1};}
}
function __fsg106742(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "bill-gen":{__m=1;var __fso107000=__fsc106999(__fsL106698);if(__fso107000){if(__fso107000.__b)break;if(__fso107000.__r||__fso107000.__c)return __fso107000}}case "bill-confirm":{__m=2}case "bill-invoice":{__m=2}}if(__m===2)return __fsf106787(__fsL106698);if(__m)return {__m:1};return __fsg106743(__fsL106698);}
function __fsc107001(__fsL106698){
{
  __fsL106698.bl=(__fsL106698.sp.bills.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.bl)return {__b:1};
  if(__fsL106698.act==="bill-confirm"&&!__fsL106698.spGuard(__fsL106698.bl,"待对账","确认对账"))return {__b:1};
  if(__fsL106698.act==="bill-invoice"&&__fsL106698.bl.invoice!=="未开票"){
   toast("发票已登记，不能重复登记");return {__b:1};}
  if(__fsL106698.act==="bill-pay"&&(__fsL106698.bl.status==="待对账"||__fsL106698.bl.amount<=__fsL106698.bl.paid)){
   toast("当前状态「"+__fsL106698.bl.status+"」，不能付款");return {__b:1};}
  if(__fsL106698.act==="bill-confirm"){__fsL106698.bl.status="已对账";save();render();toast("对账已确认")}
  else if(__fsL106698.act==="bill-invoice"){__fsL106698.bl.invoice="已开票";save();render();toast("发票已登记")}
  else{
   showModal("<h2>付款 · "+esc(spSupplier(__fsL106698.bl.supplierId).name)+"</h2>"
    +'<p class="muted">应付 '+money(__fsL106698.bl.amount)+" · 已付 "+money(__fsL106698.bl.paid)
    +" · 未付 "+money(__fsL106698.bl.amount-__fsL106698.bl.paid)+"</p>"
    +'<div class="cx-form"><label class="f"><span>付款金额</span>'
    +'<input type="number" id="pay-amt" value="'+(__fsL106698.bl.amount-__fsL106698.bl.paid)+'" min="0" step="any"></label>'
    +'<label class="f"><span>付款方式</span><select id="pay-method">'
    +"<option>银行转账</option><option>微信</option><option>支付宝</option><option>现金</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-sact="bill-pay-save" data-v="'+__fsL106698.bl.id+'">确认付款</button></div>',true)}
  return {__b:1};}
}
function __fsg106743(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "bill-pay":{__m=1;var __fso107002=__fsc107001(__fsL106698);if(__fso107002){if(__fso107002.__r||__fso107002.__c)return __fso107002;if(__fso107002.__b)return {__m:1}}return __fsf106788(__fsL106698)}}if(__m===2)return __fsf106788(__fsL106698);if(__m)return {__m:1};return __fsg106744(__fsL106698);}
function __fsc107003(__fsL106698){
{
  __fsL106698.bl2=(__fsL106698.sp.bills.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.bl2||__fsL106698.bl2.status==="待对账"||__fsL106698.bl2.amount<=__fsL106698.bl2.paid){
   toast("当前状态「"+((__fsL106698.bl2&&__fsL106698.bl2.status)||"不存在")+"」，不能重复付款");return {__b:1};}
  __fsL106698.amt=(parseFloat($("#pay-amt").value)||0);
  if(__fsL106698.amt<=0){toast("请填付款金额");return {__b:1};}
  if(__fsL106698.amt>__fsL106698.bl2.amount-__fsL106698.bl2.paid+0.005){
   toast("付款金额超过未付 "+money(__fsL106698.bl2.amount-__fsL106698.bl2.paid)+"，请核对");return {__b:1};}
  __fsL106698.bl2.paid+=__fsL106698.amt;
  if(__fsL106698.bl2.paid>=__fsL106698.bl2.amount)__fsL106698.bl2.status="已付款";
  __fsL106698.sp.payments.unshift({id:uid("pay"),supplierId:__fsL106698.bl2.supplierId,
   amount:__fsL106698.amt,t:localToday()+" "+nowT(),method:$("#pay-method").value});
  save();closeModal();render();toast("付款已登记 "+money(__fsL106698.amt));return {__b:1};}
}
function __fsg106744(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "bill-pay-save":{__m=1;var __fso107004=__fsc107003(__fsL106698);if(__fso107004){if(__fso107004.__b)break;if(__fso107004.__r||__fso107004.__c)return __fso107004}}}if(__m===2)return null;if(__m)return {__m:1};return null;}
function __fsc107006(__fsL106698){
__fsL106698.el=(__fsL106698.e.target.closest("[data-sact]"));
if(!__fsL106698.el)return {__r:1,v:undefined};
__fsL106698.act=(__fsL106698.el.getAttribute("data-sact"));__fsL106698.v=(__fsL106698.el.getAttribute("data-v"));__fsL106698.sp=(spEnsure());
__fsL106698.__fsdisc106700=(__fsL106698.act);var __fso107005=__fsg106701(__fsL106698);if(__fso107005&&(__fso107005.__r||__fso107005.__c))return __fso107005;
}
document.addEventListener("click",function (e){var __fsL106698={__this:this,__args:arguments};__fsL106698.e=e;var __hs=[__fsc106699,__fsc107006];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106698);if(__o&&__o.__r)return __o.v}});

/* ================= 防攻击：登录锁定 / 权限校验 / 数据加密 / 备份恢复 / 异常拦截 ================= */
var secTab="check",secLocked=false,secIdleTimer=null,secSensTimes=[],secSensBlockUntil=0;
var SEC_ROLES=["集团总经理","店长","收银","服务员"];
var SEC_MODULES=[["biz","营业"],["fast","快餐"],["bills","账单"],["reports","报表"],
 ["marketing","营销"],["members","会员"],["stock","库存"],["reserve","预订"],
 ["chat","通讯中心"],["group","集团管理（含供应链）"],
 ["store","店面设置"],["miniapp","小程序"],["system","系统设置"],["custom","自定义"],["tools","工具"],
 ["printers","打印"],["devices","设备"],["monitor","网络监控"],
 ["call","等位"],["delivery","外卖"],["finance","财务"],["security","安全防护"],
 ["holds","挂单"],["people","人员"],["boss","老板AI管家"],["smart","智能中心"],
 ["waiter","服务员5G点餐"],["service","客服"],["bakery","烘焙"],["data","数据"]];
