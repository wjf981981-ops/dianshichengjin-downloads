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
