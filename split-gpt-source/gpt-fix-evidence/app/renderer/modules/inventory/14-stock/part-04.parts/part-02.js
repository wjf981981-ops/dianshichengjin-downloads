function __fsc103860(__fsL103856){
if(__fsL103856.__up.cfg.dir>0)invAdd(__fsL103856.inv,__fsL103856.x.qty,__fsL103856.x.price>0?__fsL103856.x.price:(__fsL103856.inv.cost||0),__fsL103856.inv.expire);
  else if(__fsL103856.__up.cfg.dir<0)__fsL103856.amt=-invConsume(__fsL103856.inv,__fsL103856.x.qty);
  else if(__fsL103856.__up.tab==="inv-move"&&__fsL103856.__up.extra){
   __fsL103856.fromWh=(__fsL103856.inv.warehouse||"后厨仓");__fsL103856.mvAlloc=([]);__fsL103856.mvAmt=(null);__fsL103856.mvFrom=("");
   if(__fsL103856.fromWh!==__fsL103856.__up.extra){
    __fsL103856.mvAmt=invMoveWh(__fsL103856.inv,__fsL103856.fromWh,__fsL103856.__up.extra,__fsL103856.x.qty,{alloc:__fsL103856.mvAlloc});
    if(__fsL103856.mvAmt!=null)__fsL103856.mvFrom=__fsL103856.fromWh;
    else{__fsL103856.whs=(S.warehouses.filter(function(w){
      return w!==__fsL103856.__up.extra&&invWhQty(__fsL103856.inv,w)>=__fsL103856.x.qty}));
     if(__fsL103856.whs.length){__fsL103856.mvAlloc=[];
      __fsL103856.mvAmt=invMoveWh(__fsL103856.inv,__fsL103856.whs[0],__fsL103856.__up.extra,__fsL103856.x.qty,{alloc:__fsL103856.mvAlloc});
      if(__fsL103856.mvAmt!=null)__fsL103856.mvFrom=__fsL103856.whs[0]}}}
   if(__fsL103856.mvAmt!=null){__fsL103856.x.batchAlloc=__fsL103856.mvAlloc;__fsL103856.x.fromWh=__fsL103856.mvFrom;
    __fsL103856.x.toWh=__fsL103856.__up.extra;__fsL103856.amt=__fsL103856.mvAmt}
   __fsL103856.inv.warehouse=__fsL103856.__up.extra}
}
function __fsc103861(__fsL103856){
stockLedgerAdd(__fsL103856.__up.cfg.name,__fsL103856.inv,__fsL103856.__up.cfg.dir*__fsL103856.x.qty,
   (__fsL103856.__up.extra?__fsL103856.__up.extra+" ":"")+(__fsL103856.__up.note||""),Math.round(__fsL103856.amt*100)/100,
   {no:__fsL103856.__up.doc.no,docId:__fsL103856.__up.doc.id,batchAlloc:__fsL103856.x.batchAlloc})
}
function __fsd103858(Lup,__this,__args,x){var __fsL103856={__up:Lup,__this:__this,__args:__args};__fsL103856.x=x;var __hs=[__fsc103859,__fsc103860,__fsc103861];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103856);if(__o&&__o.__r)return __o.v}}
function __fsp103857(__fsL103856){return (function (x){return __fsd103858(__fsL103856,this,arguments,x)})}
function __fsc103862(__fsL103856){
__fsL103856.cfg=(STK2_DOCS[__fsL103856.tab]||{name:__fsL103856.tab,dir:1});
__fsL103856.total=(__fsL103856.items.reduce(function(a,x){return a+x.qty*x.price},0));
if(__fsL103856.tax)__fsL103856.total=__fsL103856.total*(1-__fsL103856.tax/100);
__fsL103856.doc=({id:uid("sd"),tab:__fsL103856.tab,name:__fsL103856.cfg.name,
  no:"KC"+localToday().replace(/-/g,"")+String(stk2Ensure().docs.length+1).padStart(3,"0"),
  time:localToday()+" "+nowT(),extra:__fsL103856.extra||"",note:__fsL103856.note||"",
  items:__fsL103856.items,total:Math.round(__fsL103856.total*100)/100,dir:__fsL103856.cfg.dir});
void((__fsL103856.items).forEach(__fsp103857(__fsL103856)));
stk2Ensure().docs.unshift(__fsL103856.doc);
return {__r:1,v:(__fsL103856.doc)};
}
function stk2ApplyDoc(tab,items,extra,note,tax){var __fsL103856={__this:this,__args:arguments};__fsL103856.tab=tab;__fsL103856.items=items;__fsL103856.extra=extra;__fsL103856.note=note;__fsL103856.tax=tax;var __hs=[__fsc103862];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103856);if(__o&&__o.__r)return __o.v}}
function stockLockedBlock(){
 if(typeof stockPeriodLocked==="function"&&stockPeriodLocked(localToday())){
  toast("会计期已结账锁定，不能改单据；先反月结");return true}
 return false}
function __fsc103864(__fsL103863){
__fsL103863.val=function val(sel){var e=$(sel);return e?e.value.trim():""};
__fsL103863.num=function num(sel){return parseFloat(__fsL103863.val(sel))||0};
}
function __fsc103865(__fsL103863){
__fsL103863.d=(__fsL103863.z.docs.filter(function(x){return x.id===__fsL103863.id})[0]);
if(!__fsL103863.d)return {__r:1,v:undefined};
__fsL103863._mvBad=(__fsL103863.d.items.some(function(x){
   if(__fsL103863.d.dir!==0||!x.batchAlloc||!x.fromWh)return false;
   var inv0=invByName(x.name);
   return !inv0||invUndoMoveWh(inv0,x.batchAlloc,
    x.toWh||__fsL103863.d.extra,x.fromWh,{checkOnly:true})==null}));
if(__fsL103863._mvBad){toast("移入批次已被用掉，这张移库单删不了");return {__r:1,v:undefined};}
}
function __fsc103866(__fsL103863){
__fsL103863.d.items.forEach(function(x){var inv=invByName(x.name);if(!inv)return;
   if(__fsL103863.d.dir>0)invConsume(inv,x.qty);
   else if(__fsL103863.d.dir<0)invAdd(inv,x.qty,x.price>0?x.price:(inv.cost||0),inv.expire);
   else if(x.batchAlloc&&x.fromWh)
    invUndoMoveWh(inv,x.batchAlloc,x.toWh||__fsL103863.d.extra,x.fromWh);
   stockLedgerAdd(__fsL103863.d.name+"删除回滚",inv,-__fsL103863.d.dir*x.qty,__fsL103863.d.no,
    -__fsL103863.d.dir*x.qty*x.price,{no:__fsL103863.d.no,docId:__fsL103863.d.id})});
__fsL103863.z.docs=__fsL103863.z.docs.filter(function(x){return x.id!==__fsL103863.id});
__fsL103863.z.deletedDocs.unshift({no:__fsL103863.d.no,name:__fsL103863.d.name,time:localToday()+" "+nowT(),
   total:__fsL103863.d.total,by:loginPersonName()||""});
save();
render();
toast("已删除回滚 "+__fsL103863.d.no);
return {__r:1,v:undefined};
}
function __fsc103868(__fsL103863){
__fsL103863.low=(S.inventory.filter(function(i){
   return i.enabled!==false&&(i.qty||0)<=(i.warn||0)*2
    &&(__fsL103863.act==="stk2-warn-all"||i.id===__fsL103863.id)}));
__fsL103863.items4=(__fsL103863.low.map(function(i){
   return {name:i.name,qty:Math.max(1,Math.ceil((i.warn||0)*2-(i.qty||0))),
    unit:i.unit,price:i.cost||0}}));
if(!__fsL103863.items4.length){toast("暂无预警原料");return {__r:1,v:undefined};}
__fsL103863.z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(__fsL103863.z.reqs.length+1).padStart(3,"0"),
   dept:(S.stockDepts||[])[0]||"",date:daysAgo(-1),note:"申购预警生成",
   items:__fsL103863.items4,status:"待采购",time:localToday()+" "+nowT()});
save();
stockTab="req-hist";
render();
toast("已生成申购单 "+__fsL103863.items4.length+" 项");
return {__r:1,v:undefined};
}
function __fsc103870(__fsL103863){
ensureStockCfg();
__fsL103863.z=(stk2Ensure());
__fsL103863.v=(__fsL103863.el.getAttribute("data-v")||"");
if(["stk2-doc-save","stk2-doc-del","stk2-multi-save","stk2-spot-save",
  "stk2-sale-import","stk2-qc-save","stk2-acct-save"].indexOf(__fsL103863.act)>=0
  &&stockLockedBlock())return {__r:1,v:undefined};
if(__fsL103863.act==="stk2-row-add"){
  __fsL103863.rows=(__fsL103863.el.closest(".card").querySelector(".stk2-rows"));
  __fsL103863.rows.insertAdjacentHTML("beforeend",stk2RowHtml({}));return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-row-del"){__fsL103863.el.closest(".stk2-row").remove();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-doc-save"){
  __fsL103863.items=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.items.length){toast("填原料和数量");return {__r:1,v:undefined};}
  __fsL103863.doc=(stk2ApplyDoc(__fsL103863.v,__fsL103863.items,__fsL103863.val("#s2-extra"),__fsL103863.val("#s2-note"),__fsL103863.num("#s2-tax")));
  window._stk2Pref=null;save();render();
  toast(__fsL103863.doc.name+"已过账 "+__fsL103863.doc.no+" "+money(__fsL103863.doc.total));return {__r:1,v:undefined};}
}
function __fsc103871(__fsL103863){
if(__fsL103863.act==="stk2-doc-del"){var __fso103867=__fsc103865(__fsL103863);if(!__fso103867)__fso103867=__fsc103866(__fsL103863);if(__fso103867&&(__fso103867.__r||__fso103867.__b||__fso103867.__c))return __fso103867;}
if(__fsL103863.act==="stk2-req-save"){
  __fsL103863.items2=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.items2.length){toast("填申购原料和数量");return {__r:1,v:undefined};}
  __fsL103863.z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(__fsL103863.z.reqs.length+1).padStart(3,"0"),
   dept:__fsL103863.val("#s2-req-dept"),date:__fsL103863.val("#s2-req-date"),
   note:__fsL103863.val("#s2-req-note"),items:__fsL103863.items2,status:"待采购",
   time:localToday()+" "+nowT()});
  window._stk2Pref=null;save();stockTab="req-hist";render();
  toast("申购单已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-req-del"){__fsL103863.z.reqs=__fsL103863.z.reqs.filter(function(x){return x.id!==__fsL103863.id});
  save();render();toast("申购单已删除");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-req-to-po"){
  __fsL103863.r=(__fsL103863.z.reqs.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.r)return {__r:1,v:undefined};
  poModal({items:__fsL103863.r.items,reqId:__fsL103863.r.id,arrive:__fsL103863.r.date});return {__r:1,v:undefined};}
}
function __fsc103872(__fsL103863){
if(__fsL103863.act==="stk2-po-req"){
  __fsL103863.rid=(__fsL103863.val("#po-req-pick"));
  __fsL103863.r2=(__fsL103863.z.reqs.filter(function(x){return x.id===__fsL103863.rid})[0]);
  if(!__fsL103863.r2){toast("先选择申购单");return {__r:1,v:undefined};}
  closeModal();poModal({items:__fsL103863.r2.items,reqId:__fsL103863.r2.id,arrive:__fsL103863.r2.date});return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-po-tpl"){
  __fsL103863.t=(__fsL103863.z.poTpls.filter(function(x){return x.id===__fsL103863.val("#po-tpl-pick")})[0]);
  if(!__fsL103863.t){toast("先选择模板");return {__r:1,v:undefined};}
  closeModal();poModal({items:__fsL103863.t.items});return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-tpl-save"){
  __fsL103863.name=(__fsL103863.val("#s2-tpl-name"));if(!__fsL103863.name){toast("填模板名");return {__r:1,v:undefined};}
  __fsL103863.items3=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.items3.length){toast("填模板原料");return {__r:1,v:undefined};}
  if(!__fsL103863.z[__fsL103863.v])__fsL103863.z[__fsL103863.v]=[];
  __fsL103863.z[__fsL103863.v].unshift({id:uid("tp"),name:__fsL103863.name,items:__fsL103863.items3});
  save();render();toast("模板已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-tpl-del"){__fsL103863.z[__fsL103863.v]=__fsL103863.z[__fsL103863.v].filter(function(x){return x.id!==__fsL103863.id});
  save();render();toast("模板已删除");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-req-apply"){
  __fsL103863.t2=(__fsL103863.z.reqTpls.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.t2)return {__r:1,v:undefined};
  window._stk2Pref={tab:"req-new",items:__fsL103863.t2.items};
  stockTab="req-new";render();toast("已套用申购模板 "+__fsL103863.t2.name);return {__r:1,v:undefined};}
}
function __fsc103873(__fsL103863){
if(__fsL103863.act==="stk2-po-apply"){
  __fsL103863.t3=(__fsL103863.z.poTpls.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.t3)return {__r:1,v:undefined};
  poModal({items:__fsL103863.t3.items});return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-price-apply"){
  __fsL103863.t4=(__fsL103863.z.priceTpls.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.t4)return {__r:1,v:undefined};
  __fsL103863.t4.items.forEach(function(x){var inv=invByName(x.name);
   if(inv&&x.price>0){inv.cost=x.price;
    __fsL103863.z.prices.unshift({id:uid("pr"),item:x.name,supplier:inv.supplier||"",
     price:x.price,kind:"定价",date:localToday()})}});
  save();stockTab="price-cur";render();toast("定价模板已套用");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-multi-apply"){
  __fsL103863.t5=((__fsL103863.z.multiTpls||[]).filter(function(x){return x.id===__fsL103863.id})[0]);
  if(!__fsL103863.t5)return {__r:1,v:undefined};
  window._stk2Pref={tab:"inv-multi",items:__fsL103863.t5.items,
   main:__fsL103863.t5.items[0]?__fsL103863.t5.items[0].name:"",mainQty:1};
  stockTab="inv-multi";render();toast("已套用一对多加工模板");return {__r:1,v:undefined};}
}
function __fsc103874(__fsL103863){
if(__fsL103863.act==="stk2-warn-req"||__fsL103863.act==="stk2-warn-all"){var __fso103869=__fsc103868(__fsL103863);if(__fso103869&&(__fso103869.__r||__fso103869.__b||__fso103869.__c))return __fso103869;}
if(__fsL103863.act==="stk2-bid-save"){
  if(!__fsL103863.num("#s2-bid-price")){toast("填投标价");return {__r:1,v:undefined};}
  __fsL103863.z.bids.unshift({id:uid("bd"),item:__fsL103863.val("#s2-bid-item"),
   qty:__fsL103863.num("#s2-bid-qty"),supplier:__fsL103863.val("#s2-bid-sup"),
   price:__fsL103863.num("#s2-bid-price"),status:"投标中",time:localToday()});
  save();render();toast("投标已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-bid-award"){
  __fsL103863.b=(__fsL103863.z.bids.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.b)return {__r:1,v:undefined};
  __fsL103863.b.status="已中标";__fsL103863.inv2=(invByName(__fsL103863.b.item));
  if(__fsL103863.inv2){__fsL103863.inv2.cost=__fsL103863.b.price;__fsL103863.inv2.supplier=__fsL103863.b.supplier}
  __fsL103863.z.prices.unshift({id:uid("pr"),item:__fsL103863.b.item,supplier:__fsL103863.b.supplier,
   price:__fsL103863.b.price,kind:"定价",date:localToday()});
  save();render();toast("已中标定价 "+__fsL103863.b.item+" "+money(__fsL103863.b.price));return {__r:1,v:undefined};}
}
function __fsc103875(__fsL103863){
if(__fsL103863.act==="stk2-contract-save"){
  if(!__fsL103863.val("#s2-ct-name")){toast("填合同名");return {__r:1,v:undefined};}
  __fsL103863.z.contracts.unshift({id:uid("ct"),supplier:__fsL103863.val("#s2-ct-sup"),
   name:__fsL103863.val("#s2-ct-name"),start:__fsL103863.val("#s2-ct-start"),
   end:__fsL103863.val("#s2-ct-end"),amount:__fsL103863.num("#s2-ct-amt")});
  save();render();toast("合同已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-contract-del"){
  __fsL103863.z.contracts=__fsL103863.z.contracts.filter(function(x){return x.id!==__fsL103863.id});
  save();render();toast("合同已删除");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-price-save"){
  if(!__fsL103863.num("#s2-pr-price")){toast("填价格");return {__r:1,v:undefined};}
  __fsL103863.rec=({id:uid("pr"),item:__fsL103863.val("#s2-pr-item"),
   supplier:__fsL103863.val("#s2-pr-sup"),price:__fsL103863.num("#s2-pr-price"),kind:__fsL103863.v,
   date:__fsL103863.val("#s2-pr-date")||localToday()});
  __fsL103863.z.prices.unshift(__fsL103863.rec);
  if(__fsL103863.v==="定价"){__fsL103863.inv3=(invByName(__fsL103863.rec.item));
   if(__fsL103863.inv3){__fsL103863.inv3.cost=__fsL103863.rec.price;__fsL103863.inv3.supplier=__fsL103863.rec.supplier}}
  save();render();toast(__fsL103863.v+"已保存 "+__fsL103863.rec.item+" "+money(__fsL103863.rec.price));return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-quote-adopt"){
  __fsL103863.q=(__fsL103863.z.prices.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.q)return {__r:1,v:undefined};
  __fsL103863.q.kind="定价";__fsL103863.inv4=(invByName(__fsL103863.q.item));
  if(__fsL103863.inv4){__fsL103863.inv4.cost=__fsL103863.q.price;__fsL103863.inv4.supplier=__fsL103863.q.supplier}
  save();render();toast("已采用报价定价");return {__r:1,v:undefined};}
}
function __fsc103876(__fsL103863){
if(__fsL103863.act==="stk2-price-cur-save"){
  $$(".s2-cur-price").forEach(function(inp){
   var inv5=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   var p=parseFloat(inp.value)||0;
   if(inv5&&p!==inv5.cost){inv5.cost=p;
    __fsL103863.z.prices.unshift({id:uid("pr"),item:inv5.name,
     supplier:inv5.supplier||"",price:p,kind:"定价",date:localToday()})}});
  save();render();toast("当前价格已保存");return {__r:1,v:undefined};}
}
function __fsc103877(__fsL103863){
if(__fsL103863.act==="stk2-acct-save"){
  $$(".s2-open-price").forEach(function(inp){
   var inv6=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(inv6)inv6.cost=parseFloat(inp.value)||0});
  if(__fsL103863.v==="acct-opening")$$(".s2-open-qty").forEach(function(inp){
   var inv7=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(!inv7)return;var nq=parseFloat(inp.value)||0;
   if(nq!==inv7.qty){var diff=nq-inv7.qty;
    if(diff>0)invAdd(inv7,diff,inv7.cost||0,inv7.expire);
    else invConsume(inv7,-diff);
    stockLedgerAdd("期初台账调整",inv7,diff,"期初台账调整表",
     diff*(inv7.cost||0))}});
  save();render();toast("调整已保存");return {__r:1,v:undefined};}
}
function __fsc103878(__fsL103863){
if(__fsL103863.act==="stk2-invoice-save"){
  if(!__fsL103863.val("#s2-inv-no")){toast("填发票号");return {__r:1,v:undefined};}
  __fsL103863.z.invoices.unshift({id:uid("iv"),supplier:__fsL103863.val("#s2-inv-sup"),
   no:__fsL103863.val("#s2-inv-no"),amount:__fsL103863.num("#s2-inv-amt"),
   date:__fsL103863.val("#s2-inv-date")||localToday()});
  save();render();toast("发票已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-invoice-del"){
  __fsL103863.z.invoices=__fsL103863.z.invoices.filter(function(x){return x.id!==__fsL103863.id});
  save();render();toast("发票已删除");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-auto-save"){
  S.stockRules.autoDeduct=$("#s2-auto").checked;
  save();render();toast("销售自动出库设置已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-multi-save"){
  __fsL103863.main=(invByName(__fsL103863.val("#s2-main")));__fsL103863.mq=(__fsL103863.num("#s2-main-qty"));
  __fsL103863.outs=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.main||!__fsL103863.mq||!__fsL103863.outs.length){toast("填主原料、数量和产出");return {__r:1,v:undefined};}
  __fsL103863.mainAmt=(invConsume(__fsL103863.main,__fsL103863.mq));
  stockLedgerAdd("一对多加工出库",__fsL103863.main,-__fsL103863.mq,"一对多加工",-__fsL103863.mainAmt);
  __fsL103863.outs.forEach(function(x){var inv8=invByName(x.name);if(!inv8)return;
   invAdd(inv8,x.qty,x.price>0?x.price:(inv8.cost||0),inv8.expire);
   stockLedgerAdd("一对多加工入库",inv8,x.qty,"一对多加工",
    x.qty*x.price)});
  __fsL103863.z.docs.unshift({id:uid("sd"),tab:"inv-multi",name:"一对多加工",
   no:"JG"+localToday().replace(/-/g,"")+String(__fsL103863.z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:__fsL103863.main.name,note:"主原料 "+__fsL103863.mq,
   items:__fsL103863.outs,total:__fsL103863.outs.reduce(function(a,x){return a+x.qty*x.price},0),dir:1});
  window._stk2Pref=null;save();render();toast("一对多加工已过账");return {__r:1,v:undefined};}
}
function __fsc103879(__fsL103863){
if(__fsL103863.act==="stk2-spot-save"){
  __fsL103863.items5=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.items5.length){toast("填抽盘原料和实盘数");return {__r:1,v:undefined};}
  __fsL103863.notes=([]);
  __fsL103863.items5.forEach(function(x){var inv9=invByName(x.name);if(!inv9)return;
   var diff=Math.round((x.qty-(inv9.qty||0))*100)/100;
   if(diff>0)invAdd(inv9,diff,inv9.cost||0,inv9.expire);
   else if(diff<0)invConsume(inv9,-diff);
   __fsL103863.notes.push(x.name+" 实盘"+x.qty+" 差"+diff);
   stockLedgerAdd("抽盘调整",inv9,diff,"抽盘单",diff*(inv9.cost||0))});
  __fsL103863.z.docs.unshift({id:uid("sd"),tab:"inv-spot",name:"抽盘单",
   no:"CP"+localToday().replace(/-/g,"")+String(__fsL103863.z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:"",note:__fsL103863.notes.join("、"),
   items:__fsL103863.items5,total:0,dir:0});
  save();render();toast("抽盘已保存，库存已调整");return {__r:1,v:undefined};}
}
function __fsc103880(__fsL103863){
if(__fsL103863.act==="stk2-sale-import"){
  __fsL103863.lines=(__fsL103863.val("#s2-sale-text").split(/\n/).map(function(l){
   return l.split(/[,，\t]/)}).filter(function(c){return c.length>=2}));
  __fsL103863.items6=([]);
  __fsL103863.lines.forEach(function(c){var inv10=invByName((c[0]||"").trim());
   var q=parseFloat(c[1])||0;
   if(inv10&&q>0)__fsL103863.items6.push({name:inv10.name,qty:q,unit:inv10.unit,
    price:parseFloat(c[2])||inv10.cost||0})});
  if(!__fsL103863.items6.length){toast("没有可导入的销售明细（原料名要和库存一致）");return {__r:1,v:undefined};}
  __fsL103863.doc2=(stk2ApplyDoc("inv-sale-out",__fsL103863.items6,"","销售单据导入",0));
  save();render();toast("销售单据已导入扣减 "+__fsL103863.items6.length+" 项 "+__fsL103863.doc2.no);return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-pick-done"){
  __fsL103863.r3=(__fsL103863.z.reqs.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.r3)return {__r:1,v:undefined};
  __fsL103863.r3.status="已分拣配送";
  __fsL103863.z.pick.unshift({no:__fsL103863.r3.no,dept:__fsL103863.r3.dept,time:localToday()+" "+nowT()});
  save();render();toast("分拣完成，已配送 "+__fsL103863.r3.no);return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-trace-save"){
  __fsL103863.z.trace.unshift({id:uid("tr"),supplier:__fsL103863.val("#s2-tr-sup"),
   item:__fsL103863.val("#s2-tr-item"),text:__fsL103863.val("#s2-tr-text"),
   code:"TRACE-"+uid("").slice(0,8).toUpperCase(),time:localToday()});
  save();render();toast("溯源承诺书已保存");return {__r:1,v:undefined};}
}
function __fsc103881(__fsL103863){
if(__fsL103863.act==="stk2-qc-save"){
  __fsL103863.inv11=(invByName(__fsL103863.val("#s2-qc-item")));__fsL103863.qq=(__fsL103863.num("#s2-qc-qty"));
  __fsL103863.res=(__fsL103863.val("#s2-qc-result"));
  if(__fsL103863.inv11&&__fsL103863.res!=="合格"&&__fsL103863.qq>0){
   __fsL103863.qcAmt=(invConsume(__fsL103863.inv11,__fsL103863.qq));
   stockLedgerAdd(__fsL103863.res,__fsL103863.inv11,-__fsL103863.qq,__fsL103863.val("#s2-qc-note"),-__fsL103863.qcAmt)}
  __fsL103863.z.qc.unshift({id:uid("qc"),item:__fsL103863.val("#s2-qc-item"),qty:__fsL103863.qq,
   result:__fsL103863.res,note:__fsL103863.val("#s2-qc-note"),time:localToday()+" "+nowT()});
  save();render();toast("质检抽检已保存："+__fsL103863.res);return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-set-save"){
  __fsL103863.z.expSet={approver:__fsL103863.val("#s2-exp-approver"),limit:__fsL103863.num("#s2-exp-limit")};
  save();render();toast("报销设置已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-type-add"){
  if(!__fsL103863.val("#s2-exp-type-new")){toast("填费用类型");return {__r:1,v:undefined};}
  __fsL103863.z.expTypes.push(__fsL103863.val("#s2-exp-type-new"));save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-type-save"){
  __fsL103863.inp=(document.querySelector('.s2-exp-type[data-i="'+__fsL103863.id+'"]'));
  if(__fsL103863.inp&&__fsL103863.inp.value.trim())__fsL103863.z.expTypes[+__fsL103863.id]=__fsL103863.inp.value.trim();
  save();render();toast("费用类型已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-type-del"){__fsL103863.z.expTypes.splice(+__fsL103863.id,1);
  save();render();return {__r:1,v:undefined};}
}
function __fsc103882(__fsL103863){
if(__fsL103863.act==="stk2-exp-save"){
  if(!__fsL103863.num("#s2-exp-amt")){toast("填报销金额");return {__r:1,v:undefined};}
  if(__fsL103863.z.expSet.limit>0&&__fsL103863.num("#s2-exp-amt")>__fsL103863.z.expSet.limit){
   toast("超过单笔限额 "+money(__fsL103863.z.expSet.limit));return {__r:1,v:undefined};}
  __fsL103863.z.expenses.unshift({id:uid("ex"),
   no:"BX"+localToday().replace(/-/g,"")+String(__fsL103863.z.expenses.length+1).padStart(3,"0"),
   who:__fsL103863.val("#s2-exp-who"),kind:__fsL103863.val("#s2-exp-kind"),
   amount:__fsL103863.num("#s2-exp-amt"),note:__fsL103863.val("#s2-exp-note"),
   status:"待审核",time:localToday()+" "+nowT()});
  save();render();toast("报销单已提交待审核");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-approve"||__fsL103863.act==="stk2-exp-reject"){
  __fsL103863.e2=(__fsL103863.z.expenses.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.e2)return {__r:1,v:undefined};
  if(__fsL103863.act==="stk2-exp-approve"){
   if(__fsL103863.z.petty<__fsL103863.e2.amount){toast("备用金不足，先充值");return {__r:1,v:undefined};}
   __fsL103863.z.petty=Math.round((__fsL103863.z.petty-__fsL103863.e2.amount)*100)/100;
   __fsL103863.z.pettyLog.unshift({time:localToday()+" "+nowT(),
    note:"报销 "+__fsL103863.e2.no,amount:-__fsL103863.e2.amount});
   __fsL103863.e2.status="已审核已付"}
  else __fsL103863.e2.status="已退回";
  save();render();toast("报销单 "+__fsL103863.e2.status);return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-petty-save"){
  if(!__fsL103863.num("#s2-petty-amt")){toast("填充值金额");return {__r:1,v:undefined};}
  __fsL103863.z.petty=Math.round((__fsL103863.z.petty+__fsL103863.num("#s2-petty-amt"))*100)/100;
  __fsL103863.z.pettyLog.unshift({time:localToday()+" "+nowT(),note:"备用金充值",
   amount:__fsL103863.num("#s2-petty-amt")});
  save();render();toast("备用金已充值，余额 "+money(__fsL103863.z.petty));return {__r:1,v:undefined};}
}
function __fsc103883(__fsL103863){
if(__fsL103863.act==="stk2-exp-export"){
  __fsL103863.rows=([["报销单号","报销人","费用类型","金额","状态","时间","事由"]]
   .concat(__fsL103863.z.expenses.map(function(x){
    return [x.no,x.who,x.kind,x.amount,x.status,x.time,x.note||""]})));
  impDownloadXlsx(__fsL103863.rows,"报销明细表.xlsx");toast("报销明细已导出");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-store-save"){
  if(!__fsL103863.val("#s2-mall-name")){toast("填商城门店名");return {__r:1,v:undefined};}
  __fsL103863.z.mallStores.unshift({id:uid("ms"),name:__fsL103863.val("#s2-mall-name"),
   group:__fsL103863.val("#s2-mall-group"),supplier:__fsL103863.val("#s2-mall-sup")});
  save();render();toast("商城门店已保存（本地）");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-store-del"){
  __fsL103863.z.mallStores=__fsL103863.z.mallStores.filter(function(x){return x.id!==__fsL103863.id});
  save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-group-add"){
  if(!__fsL103863.val("#s2-mall-g-new")){toast("填分组名");return {__r:1,v:undefined};}
  __fsL103863.z.mallGroups.push(__fsL103863.val("#s2-mall-g-new"));save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-group-save"){
  __fsL103863.gi=(document.querySelector('.s2-mall-g[data-i="'+__fsL103863.id+'"]'));
  if(__fsL103863.gi&&__fsL103863.gi.value.trim())__fsL103863.z.mallGroups[+__fsL103863.id]=__fsL103863.gi.value.trim();
  save();render();toast("分组已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-group-del"){__fsL103863.z.mallGroups.splice(+__fsL103863.id,1);
  save();render();return {__r:1,v:undefined};}
}
function __fsc103884(__fsL103863){
if(__fsL103863.act==="stk2-mall-img-save"){
  if(!window._stk2MallImg){toast("先上传图片");return {__r:1,v:undefined};}
  __fsL103863.z.mallImgs.unshift({id:uid("mi"),title:__fsL103863.val("#s2-mall-img-title"),
   supplier:__fsL103863.val("#s2-mall-img-sup"),img:window._stk2MallImg});
  window._stk2MallImg=null;save();render();
  toast("首页图片已保存（本地）");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-img-del"){
  __fsL103863.z.mallImgs=__fsL103863.z.mallImgs.filter(function(x){return x.id!==__fsL103863.id});
  save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-seller-add"){
  if(!__fsL103863.val("#s2-seller-name")){toast("填外销人名");return {__r:1,v:undefined};}
  __fsL103863.z.sellers.unshift({id:uid("se"),name:__fsL103863.val("#s2-seller-name"),
   phone:__fsL103863.val("#s2-seller-phone")});
  save();render();toast("外销人已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-seller-del"){
  __fsL103863.z.sellers=__fsL103863.z.sellers.filter(function(x){return x.id!==__fsL103863.id});
  save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-replace-save"){
  if(!__fsL103863.val("#s2-rep-from")||!__fsL103863.val("#s2-rep-to")){toast("选原原料和替换原料");return {__r:1,v:undefined};}
  __fsL103863.z.replace.unshift({id:uid("rp"),from:__fsL103863.val("#s2-rep-from"),
   to:__fsL103863.val("#s2-rep-to"),rate:__fsL103863.num("#s2-rep-rate")||1});
  save();render();toast("替换方案已保存");return {__r:1,v:undefined};}
}
function __fsc103885(__fsL103863){
if(__fsL103863.act==="stk2-replace-apply"){
  __fsL103863.rp=(__fsL103863.z.replace.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.rp)return {__r:1,v:undefined};
  __fsL103863.n=(0);
  S.dishes.forEach(function(d){
   if(d.costCard&&d.costCard.items)d.costCard.items.forEach(function(x){
    if(x.name===__fsL103863.rp.from){x.name=__fsL103863.rp.to;x.invId="";
     x.qty=Math.round((x.qty||0)*__fsL103863.rp.rate*1000)/1000;__fsL103863.n++}})});
  save();render();toast("已替换成本卡原料 "+__fsL103863.n+" 处");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-replace-del"){
  __fsL103863.z.replace=__fsL103863.z.replace.filter(function(x){return x.id!==__fsL103863.id});
  save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-count-tpl-apply"){
  stockTab="count";render();toast("已套用盘点单模板，去盘点");return {__r:1,v:undefined};}
}
function stk2Act(act,el,id){var __fsL103863={__this:this,__args:arguments};__fsL103863.act=act;__fsL103863.el=el;__fsL103863.id=id;var __hs=[__fsc103864,__fsc103870,__fsc103871,__fsc103872,__fsc103873,__fsc103874,__fsc103875,__fsc103876,__fsc103877,__fsc103878,__fsc103879,__fsc103880,__fsc103881,__fsc103882,__fsc103883,__fsc103884,__fsc103885];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103863);if(__o&&__o.__r)return __o.v}}
