/* split-deep2: modules/staff/25-supply-security.js 第2-761行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 25-supply-security.js：集团供应链/防攻击/加密备份（原 index.html 67620-70007 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ================= 集团供应链：中央厨房 / 采购比价审批 / 门店订货协同 /
   多仓 / 批次效期 / 物流跟踪 / 冷链 / 库存调拨 / 供应商资质绩效 / 财务对账 ================= */
var spTab="overview",spQ="";
function spDateAdd(days){var d=new Date();d.setDate(d.getDate()+days);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function __fsc107325(__fsL107324){
__fsL107324.it=function it(id,name,spec,unit,cat,cold,shelf,warn,prices,semi){
  return {id:id,name:name,spec:spec,unit:unit,cat:cat,cold:cold,shelfDays:shelf,
   warn:warn,prices:prices,semi:!!semi}};
__fsL107324.bt=function bt(itemId,whId,qty,prodOff,supplierId){
  var item=__fsL107324.items.filter(function(x){return x.id===itemId})[0];
  return {id:uid("bt"),itemId:itemId,whId:whId,qty:qty,
   prodDate:spDateAdd(prodOff),expDate:spDateAdd(prodOff+(item?item.shelfDays:30)),
   inDate:spDateAdd(prodOff+1),supplierId:supplierId||"",source:"采购入库"}};
}
function __fsc107326(__fsL107324){
if(S.supply&&S.supply.items&&S.supply.items.length)return {__r:1,v:(S.supply)};
__fsL107324.stores=(cxStores());
__fsL107324.suppliers=([
  {id:"sup1",name:"蜀香源食品供应",contact:"邓经理",phone:"13811112222",cat:"调味料/干货",
   license:"91510300MA6XXXXX1A",foodLic:"JY1510300XXXXXX",licExpire:spDateAdd(240),
   qualStatus:"已审核",terms:30,score:{ontime:96,quality:95,price:88,service:92}},
  {id:"sup2",name:"鲜达冷链配送",contact:"罗师傅",phone:"13922223333",cat:"肉类/冷冻品",
   license:"91510300MA6XXXXX2B",foodLic:"JY1510300YYYYYY",licExpire:spDateAdd(18),
   qualStatus:"已审核",terms:15,score:{ontime:93,quality:94,price:90,service:89}},
  {id:"sup3",name:"绿源蔬菜基地",contact:"田姐",phone:"13733334444",cat:"蔬菜/菌菇",
   license:"91510300MA6XXXXX3C",foodLic:"JY1510300ZZZZZZ",licExpire:spDateAdd(365),
   qualStatus:"已审核",terms:7,score:{ontime:98,quality:92,price:94,service:95}},
  {id:"sup4",name:"粮油世家批发",contact:"钱老板",phone:"13644445555",cat:"粮油/米面",
   license:"91510300MA6XXXXX4D",foodLic:"JY1510300AAAAAA",licExpire:spDateAdd(120),
   qualStatus:"已审核",terms:30,score:{ontime:91,quality:93,price:92,service:86}},
  {id:"sup5",name:"新味调味品厂",contact:"何厂长",phone:"13555556666",cat:"调味料/酱料",
   license:"91510300MA6XXXXX5E",foodLic:"",licExpire:spDateAdd(-5),
   qualStatus:"待审核",terms:30,score:{ontime:85,quality:88,price:96,service:80}}]);
__fsL107324.warehouses=([
  {id:"whc",name:"中央厨房常温仓",kind:"中央仓",store:"中央厨房"},
  {id:"whcold",name:"中央冷藏仓（0~4℃）",kind:"冷藏仓",store:"中央厨房"},
  {id:"whfrz",name:"中央冷冻仓（-18℃）",kind:"冷冻仓",store:"中央厨房"}]);
__fsL107324.stores.forEach(function(st,i){
  __fsL107324.warehouses.push({id:"whs"+i,name:st+"门店仓",kind:"门店仓",store:st})});
__fsL107324.items=([
  __fsL107324.it("i1","五花肉","整块","斤","肉类","冷藏",5,60,[{supplierId:"sup2",price:13.5}]),
  __fsL107324.it("i2","草鱼","鲜活 2斤/条","条","水产","冷藏",2,30,[{supplierId:"sup2",price:16}]),
  __fsL107324.it("i3","干辣椒","二荆条","斤","调味料","常温",180,20,
   [{supplierId:"sup1",price:18},{supplierId:"sup5",price:16.5}]),
  __fsL107324.it("i4","大米","东北长粒香 25kg","袋","粮油","常温",180,10,
   [{supplierId:"sup4",price:118},{supplierId:"sup1",price:122}]),
  __fsL107324.it("i5","菜籽油","20L/桶","桶","粮油","常温",365,8,
   [{supplierId:"sup4",price:165},{supplierId:"sup1",price:172}]),
  __fsL107324.it("i6","豆腐","老豆腐","块","豆制品","冷藏",3,40,[{supplierId:"sup3",price:2.2}]),
  __fsL107324.it("i7","时令蔬菜包","叶菜混装 10斤","包","蔬菜","冷藏",3,15,[{supplierId:"sup3",price:26}]),
  __fsL107324.it("i8","冻鸡腿","10kg/箱","箱","冷冻品","冷冻",180,6,[{supplierId:"sup2",price:145}]),
  __fsL107324.it("i9","花椒","汉源红花椒","斤","调味料","常温",365,5,
   [{supplierId:"sup1",price:68},{supplierId:"sup5",price:63}]),
  __fsL107324.it("i10","秘制红油","中央厨房出品 5L","桶","半成品","常温",30,6,
   [{supplierId:"sup1",price:95}],true),
  __fsL107324.it("i11","腌制牛肉片","中央厨房出品","斤","半成品","冷藏",4,40,
   [{supplierId:"sup2",price:32}],true),
  __fsL107324.it("i12","高汤底料","中央厨房出品","包","半成品","冷冻",90,20,
   [{supplierId:"sup1",price:12}],true),
  __fsL107324.it("i13","鸡蛋","30枚/托","托","蛋品","冷藏",21,12,
   [{supplierId:"sup3",price:15.5},{supplierId:"sup4",price:16.2}]),
  __fsL107324.it("i14","一次性餐盒","500个/箱","箱","耗材","常温",730,4,
   [{supplierId:"sup4",price:88}])]);
__fsL107324.batches=([
  __fsL107324.bt("i1","whcold",120,-1,"sup2"),__fsL107324.bt("i1","whcold",40,-4,"sup2"),
  __fsL107324.bt("i2","whcold",45,-1,"sup2"),__fsL107324.bt("i3","whc",55,-60,"sup1"),
  __fsL107324.bt("i4","whc",26,-30,"sup4"),__fsL107324.bt("i5","whc",14,-45,"sup4"),
  __fsL107324.bt("i6","whcold",90,-1,"sup3"),__fsL107324.bt("i7","whcold",22,-1,"sup3"),
  __fsL107324.bt("i8","whfrz",11,-20,"sup2"),__fsL107324.bt("i9","whc",9,-90,"sup1"),
  __fsL107324.bt("i10","whc",16,-6,""),__fsL107324.bt("i11","whcold",85,-1,""),
  __fsL107324.bt("i12","whfrz",64,-15,""),__fsL107324.bt("i13","whcold",20,-6,"sup3"),
  __fsL107324.bt("i14","whc",7,-100,"sup4")]);
__fsL107324.stores.forEach(function(st,i){
  __fsL107324.batches.push(__fsL107324.bt("i1","whs"+i,18,-1,"sup2"));
  __fsL107324.batches.push(__fsL107324.bt("i10","whs"+i,3,-6,""));
  __fsL107324.batches.push(__fsL107324.bt("i4","whs"+i,4,-30,"sup4"))});
__fsL107324.t0=(localToday());
}
function __fsc107327(__fsL107324){
S.supply={suppliers:__fsL107324.suppliers,warehouses:__fsL107324.warehouses,items:__fsL107324.items,batches:__fsL107324.batches,
  purchases:[
   {id:uid("pu"),no:"CG"+__fsL107324.t0.replace(/-/g,"")+"01",supplierId:"sup2",
    items:[{itemId:"i1",qty:150,price:13.5},{itemId:"i8",qty:8,price:145}],
    total:150*13.5+8*145,status:"待审批",t:__fsL107324.t0+" 08:20",eta:spDateAdd(1),approver:"",whId:"whcold",billed:false},
   {id:uid("pu"),no:"CG"+__fsL107324.t0.replace(/-/g,"")+"02",supplierId:"sup3",
    items:[{itemId:"i7",qty:20,price:26},{itemId:"i6",qty:100,price:2.2}],
    total:20*26+100*2.2,status:"已入库",t:spDateAdd(-1)+" 07:40",eta:__fsL107324.t0,approver:"me",whId:"whcold",billed:false},
   {id:uid("pu"),no:"CG"+__fsL107324.t0.replace(/-/g,"")+"03",supplierId:"sup1",
    items:[{itemId:"i3",qty:30,price:18},{itemId:"i9",qty:10,price:68}],
    total:30*18+10*68,status:"已下单",t:__fsL107324.t0+" 09:05",eta:spDateAdd(2),approver:"me",whId:"whc",billed:false}],
  orders:__fsL107324.stores.map(function(st,i){
   return {id:uid("od"),no:"DH"+__fsL107324.t0.replace(/-/g,"")+"0"+(i+1),store:st,
    items:[{itemId:"i11",qty:30,got:0},{itemId:"i10",qty:2,got:0},{itemId:"i7",qty:6,got:0}],
    status:i===0?"配送中":"待确认",t:__fsL107324.t0+" 07:1"+i,deliverDate:__fsL107324.t0,
    driver:i===0?"刘师傅":"",vehicle:i===0?"川C·冷链 8821":"",temp:i===0?"3.2℃":"",
    signBy:"",diff:"",
    timeline:[{t:__fsL107324.t0+" 07:1"+i,text:st+" 提交订货单"}]
     .concat(i===0?[{t:__fsL107324.t0+" 08:00",text:"中央厨房已确认，开始备货"},
      {t:__fsL107324.t0+" 09:10",text:"冷链车发车，车厢温度 3.2℃"}]:[])}}),
  transfers:[{id:uid("tr"),no:"DB"+__fsL107324.t0.replace(/-/g,"")+"01",
    fromWh:"whs0",toWh:__fsL107324.stores.length>1?"whs1":"whc",
    items:[{itemId:"i10",qty:1}],status:"待确认",t:__fsL107324.t0+" 10:02"}],
  production:[
   {id:uid("pr"),date:__fsL107324.t0,product:"秘制红油",itemId:"i10",qty:10,unit:"桶",
    status:"生产中",stores:__fsL107324.stores.slice(),
    uses:[{itemId:"i3",qty:15},{itemId:"i5",qty:3},{itemId:"i9",qty:2}]},
   {id:uid("pr"),date:__fsL107324.t0,product:"腌制牛肉片",itemId:"i11",qty:90,unit:"斤",
    status:"计划中",stores:__fsL107324.stores.slice(),uses:[{itemId:"i1",qty:60}]},
   {id:uid("pr"),date:spDateAdd(-1),product:"高汤底料",itemId:"i12",qty:60,unit:"包",
    status:"已配送",stores:__fsL107324.stores.slice(),uses:[{itemId:"i8",qty:4}]}],
  bills:[
   {id:uid("bl"),supplierId:"sup4",period:spDateAdd(-30).slice(0,7),amount:5230,paid:5230,
    invoice:"已开票",status:"已付款",t:spDateAdd(-20),purchaseIds:[]}],
  payments:[{id:uid("pay"),supplierId:"sup4",amount:5230,t:spDateAdd(-20),method:"银行转账"}],
  seq:{pu:4,od:__fsL107324.stores.length+1,tr:2}};
save();
return {__r:1,v:(S.supply)};
}
function spEnsure(){var __fsL107324={__this:this,__args:arguments};var __hs=[__fsc107325,__fsc107326,__fsc107327];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107324);if(__o&&__o.__r)return __o.v}}
function spSupplier(id){return spEnsure().suppliers.filter(function(s){return s.id===id})[0]||{name:"—"}}
function spItem(id){return spEnsure().items.filter(function(i){return i.id===id})[0]||{name:"—",unit:"",prices:[]}}
function spWh(id){return spEnsure().warehouses.filter(function(w){return w.id===id})[0]||{name:"—"}}
function spStock(itemId,whId,includeExpired){return spEnsure().batches
 .filter(function(b){return b.itemId===itemId
  &&(whId===undefined||b.whId===whId)
  &&(includeExpired||!b.expDate||b.expDate>=localToday())})
 .reduce(function(n,b){return n+b.qty},0)}
function spCentralWh(item){
 var cold=(item&&item.cold)||"常温",whs=spEnsure().warehouses;
 var w=whs.filter(function(x){return x.centralUse===cold})[0];
 if(w)return w.id;
 var kind=cold==="冷藏"?"冷藏仓":cold==="冷冻"?"冷冻仓":"中央仓";
 w=whs.filter(function(x){return x.kind===kind&&x.store==="中央厨房"})[0];
 if(w)return w.id;
 var legacy=cold==="冷藏"?"whcold":cold==="冷冻"?"whfrz":"whc";
 return whs.some(function(x){return x.id===legacy})?legacy:""}
function spStoreWh(store){var w=spEnsure().warehouses.filter(function(x){
 return x.kind==="门店仓"&&x.store===store})[0];return w?w.id:""}
function spDatePlus(dateStr,days){
 var d=new Date(dateStr+"T00:00:00");if(isNaN(d))return spDateAdd(days);
 d.setDate(d.getDate()+days);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")
  +"-"+String(d.getDate()).padStart(2,"0")}
function spAddBatch(itemId,whId,qty,supplierId,source,opts){
 opts=opts||{};
 var item=spItem(itemId),t0=localToday();
 var prodDate=opts.prodDate||t0;
 var expDate=opts.expDate||spDatePlus(prodDate,item.shelfDays||30);
 spEnsure().batches.push({id:uid("bt"),itemId:itemId,whId:whId,qty:qty,
  prodDate:prodDate,expDate:expDate,inDate:opts.inDate||t0,
  supBatch:opts.supBatch||"",unitPrice:opts.unitPrice||0,
  supplierId:supplierId||"",source:source||"入库"})}
function spRecipeFor(itemId){
 var item=spItem(itemId);
 if(item.recipe&&item.recipe.length)return item.recipe;
 return {i10:[{itemId:"i3",qty:1.5},{itemId:"i5",qty:0.3},{itemId:"i9",qty:0.2}],
  i11:[{itemId:"i1",qty:0.7}],i12:[{itemId:"i8",qty:0.07}]}[itemId]||[]}
function __fsc107329(__fsL107328){
__fsL107328.sp=(spEnsure());__fsL107328.left=(__fsL107328.qty);
__fsL107328.list=(__fsL107328.sp.batches.filter(function(b){
  return b.itemId===__fsL107328.itemId&&b.whId===__fsL107328.whId&&b.qty>0
   &&(!b.expDate||b.expDate>=localToday())})
  .sort(function(a,b){return (a.expDate||"").localeCompare(b.expDate||"")}));
}
function __fsc107330(__fsL107328){
__fsL107328.list.forEach(function(b){if(__fsL107328.left<=0)return;
  var take=Math.min(b.qty,__fsL107328.left);
  if(Array.isArray(__fsL107328.allocOut))__fsL107328.allocOut.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,prodDate:b.prodDate||"",
   expDate:b.expDate||"",inDate:b.inDate||"",
   supBatch:b.supBatch||"",unitPrice:b.unitPrice||0,
   supplierId:b.supplierId||"",source:b.source||"",restored:0});
  b.qty=Math.round((b.qty-take)*1000)/1000;
  __fsL107328.left=Math.round((__fsL107328.left-take)*1000)/1000});
__fsL107328.sp.batches=__fsL107328.sp.batches.filter(function(b){return b.qty>0});
return {__r:1,v:(Math.round((__fsL107328.qty-__fsL107328.left)*1000)/1000)};
}
function spConsume(itemId,whId,qty,allocOut){var __fsL107328={__this:this,__args:arguments};__fsL107328.itemId=itemId;__fsL107328.whId=whId;__fsL107328.qty=qty;__fsL107328.allocOut=allocOut;var __hs=[__fsc107329,__fsc107330];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107328);if(__o&&__o.__r)return __o.v}}
/* 按 alloc 入库: 保留效期/价/供应商批号/原批次ID; restored 防重复入账,
   qtyLimit 只入前 N 量(签收实收), 其余留给短收退回/报损标记;
   whId 为空只标记已用(报损)不入库 */
function __fsp107332(__fsL107331){return (__fsL107331.alloc||[])}
function __fsc107335(__fsL107331){
if(__fsL107331.__up.left<=0.0001)return {__r:1,v:undefined};
__fsL107331.avail=(Math.round(((+__fsL107331.a.qty||0)-(+__fsL107331.a.restored||0))*1000)/1000);
if(__fsL107331.avail<=0)return {__r:1,v:undefined};
__fsL107331.take=(Math.min(__fsL107331.avail,__fsL107331.__up.left));
__fsL107331.a.restored=Math.round(((+__fsL107331.a.restored||0)+__fsL107331.take)*1000)/1000;
__fsL107331.__up.left=Math.round((__fsL107331.__up.left-__fsL107331.take)*1000)/1000;
__fsL107331.__up.total=Math.round((__fsL107331.__up.total+__fsL107331.take)*1000)/1000;
}
function __fsc107336(__fsL107331){
if(__fsL107331.__up.whId)spEnsure().batches.push({id:uid("bt"),itemId:__fsL107331.__up.itemId,
   whId:__fsL107331.__up.whId,qty:__fsL107331.take,prodDate:__fsL107331.a.prodDate||localToday(),
   expDate:__fsL107331.a.expDate||"",inDate:__fsL107331.a.inDate||localToday(),
   supBatch:__fsL107331.a.supBatch||"",unitPrice:__fsL107331.a.unitPrice||0,
   supplierId:__fsL107331.a.supplierId||"",source:__fsL107331.__up.source||"调拨",
   origBatchId:__fsL107331.a.batchId||""})
}
function __fsd107334(Lup,__this,__args,a){var __fsL107331={__up:Lup,__this:__this,__args:__args};__fsL107331.a=a;var __hs=[__fsc107335,__fsc107336];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107331);if(__o&&__o.__r)return __o.v}}
function __fsp107333(__fsL107331){return (function (a){return __fsd107334(__fsL107331,this,arguments,a)})}
function __fsc107337(__fsL107331){
__fsL107331.left=(__fsL107331.qtyLimit==null?Infinity:__fsL107331.qtyLimit);__fsL107331.total=(0);
void(__fsp107332(__fsL107331).forEach(__fsp107333(__fsL107331)));
return {__r:1,v:(__fsL107331.total)};
}
function spAddAllocBatches(itemId,whId,alloc,source,qtyLimit){var __fsL107331={__this:this,__args:arguments};__fsL107331.itemId=itemId;__fsL107331.whId=whId;__fsL107331.alloc=alloc;__fsL107331.source=source;__fsL107331.qtyLimit=qtyLimit;var __hs=[__fsc107337];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107331);if(__o&&__o.__r)return __o.v}}
function spProdShortages(pr){
 var need={},out=[];
 (pr.uses||[]).forEach(function(u){need[u.itemId]=(need[u.itemId]||0)+u.qty});
 Object.keys(need).forEach(function(id){
  var it=spItem(id),have=spStock(id,spCentralWh(it));
  if(have+1e-9<need[id])out.push({name:it.name,need:need[id],have:have,unit:it.unit||""})});
 return out}
function spAllocQty(total,n){
 if(!n||n<1)return[];
 var scale=Math.abs(total-Math.round(total))<1e-9?1:100;
 var cents=Math.round(total*scale),base=Math.floor(cents/n),rem=cents-base*n,out=[];
 for(var i=0;i<n;i++)out.push((base+(i<rem?1:0))/scale);
 return out}
function spBestPrice(item){
 var best=null;(item.prices||[]).forEach(function(p){
  if(!best||p.price<best.price)best=p});return best}
function spStTag(st){
 var cls={"待审批":"wait","待确认":"wait","待对账":"wait","计划中":"wait","待审核":"wait",
  "已批准":"doing","已下单":"doing","已确认":"doing","备货中":"doing",
  "配送中":"doing","生产中":"doing","已调出":"doing","已到货":"doing",
  "已入库":"done","已签收":"done","已完成":"done","已配送":"done",
  "已对账":"done","已付款":"done","已审核":"done",
  "已驳回":"bad","已取消":"bad","已过期":"bad"}[st]||"grey";
 return '<span class="cx-st '+cls+'">'+esc(st)+"</span>"}
function spTabsHtml(){
 var sp=spEnsure();
 var pendPu=sp.purchases.filter(function(p){return p.status==="待审批"}).length;
 var pendOd=sp.orders.filter(function(o){return o.status==="待确认"}).length;
 var expSoon=sp.batches.filter(function(b){
  return b.expDate<=spDateAdd(3)&&b.qty>0}).length;
 var tabs=[["overview","总览",0],["kitchen","中央厨房",0],
  ["orders","门店订货",pendOd],["purchase","采购比价",pendPu],
  ["warehouse","多仓库存",0],["batch","批次效期",expSoon],
  ["logistics","物流配送",0],["transfer","库存调拨",0],
  ["suppliers","供应商",0],["finance","财务对账",0]];
 return '<div class="cx-tabs">'+tabs.map(function(t){
  return '<button class="'+(spTab===t[0]?"on":"")+'" data-sact="tab" data-v="'+t[0]+'">'
   +t[1]+(t[2]?'<span class="cx-dot">'+t[2]+"</span>":"")+"</button>"}).join("")+"</div>"}
function __fsc4874(L){
spEnsure();
L.h=(spTabsHtml());
if(spTab==="overview")L.h+=spOverviewHtml();
 else if(spTab==="kitchen")L.h+=spKitchenHtml();
 else if(spTab==="orders")L.h+=spOrdersHtml();
 else if(spTab==="purchase")L.h+=spPurchaseHtml();
 else if(spTab==="warehouse")L.h+=spWarehouseHtml();
 else if(spTab==="batch")L.h+=spBatchHtml();
 else if(spTab==="logistics")L.h+=spLogisticsHtml();
 else if(spTab==="transfer")L.h+=spTransferHtml();
 else if(spTab==="suppliers")L.h+=spSuppliersHtml();
 else L.h+=spFinanceHtml();
return {__r:1,v:(L.h)}
}
function vSupply(){var L={__this:this,__args:arguments};var __hs=[__fsc4874];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function spOverviewHtml(){
 var sp=spEnsure(),t0=localToday();
 var todayOrders=sp.orders.filter(function(o){return o.deliverDate===t0});
 var delivering=sp.orders.filter(function(o){return o.status==="配送中"});
 var warnItems=sp.items.filter(function(i){
  return spStock(i.id,spCentralWh(i))<=i.warn});
 var expSoon=sp.batches.filter(function(b){return b.qty>0&&b.expDate<=spDateAdd(3)});
 var unpaid=sp.bills.reduce(function(n,b){return n+(b.amount-b.paid)},0);
 var pendPu=sp.purchases.filter(function(p){return p.status==="待审批"});
 var todo=pendPu.map(function(p){return '<div class="row" style="margin-bottom:9px"><span class="grow">采购待审批 '
     +esc(p.no)+" · "+esc(spSupplier(p.supplierId).name)+" · "+money(p.total)+"</span>"
     +'<button class="btn" data-sact="tab" data-v="purchase">去审批</button></div>'}).join("")
   +sp.orders.filter(function(o){return o.status==="待确认"}).map(function(o){
     return '<div class="row" style="margin-bottom:9px"><span class="grow">订货待确认 '
      +esc(o.no)+" · "+esc(o.store)+"</span>"
      +'<button class="btn" data-sact="tab" data-v="orders">去确认</button></div>'}).join("")
   +expSoon.slice(0,4).map(function(b){
     return '<div class="row" style="margin-bottom:9px"><span class="grow">临期 '
      +esc(spItem(b.itemId).name)+" "+b.qty+esc(spItem(b.itemId).unit)
      +" · "+esc(spWh(b.whId).name)+" · "+b.expDate+" 到期</span>"
      +'<button class="btn" data-sact="tab" data-v="batch">看批次</button></div>'}).join("");
 var h='<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">今日门店订货</div><div class="v">'+todayOrders.length+' 单</div><div class="s">待确认 '+sp.orders.filter(function(o){return o.status==="待确认"}).length+' 单</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">配送中</div><div class="v">'+delivering.length+' 车</div><div class="s">冷链温度实时记录</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">中央仓低库存</div><div class="v">'+warnItems.length+' 种</div><div class="s">'+(warnItems.map(function(i){return i.name}).join("、")||"库存充足")+'</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">临期批次</div><div class="v">'+expSoon.length+' 批</div><div class="s">3 天内到期，先进先出</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">供应商未付</div><div class="v">'+money(unpaid)+'</div><div class="s">待审批采购 '+pendPu.length+' 单</div></div></div>';
 h+='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="order-new">＋ 门店订货</button>'
  +'<button class="btn big" data-sact="purchase-new">＋ 采购单（比价）</button>'
  +'<button class="btn big" data-sact="prod-new">＋ 中央厨房生产计划</button>'
  +'<button class="btn big" data-sact="transfer-new">＋ 库存调拨</button></div>';
 h+='<div class="cx-wrap" style="grid-template-columns:1fr 1fr">'
  +'<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 10px">待处理事项</h3>'
  +(todo||'<div class="cx-empty">暂无待处理事项</div>')
  +"</div>"
  +'<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 10px">各仓库存概览</h3>'
  +sp.warehouses.map(function(w){
    var kinds={};
    sp.batches.filter(function(b){return b.whId===w.id&&b.qty>0}).forEach(function(b){
     kinds[b.itemId]=1});
    return '<div class="row" style="margin-bottom:9px"><span class="grow"><b>'+esc(w.name)
     +'</b> <span class="muted">'+esc(w.kind)+'</span></span>'
     +'<span class="muted">'+Object.keys(kinds).length+" 种货品</span></div>"}).join("")
  +"</div></div>";
 return h}
function spKitchenHtml(){
 var sp=spEnsure();
 var semis=sp.items.filter(function(i){return i.semi});
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="prod-new">＋ 生产计划</button>'
  +'<span class="muted">中央厨房统一生产半成品，完成后自动扣原料、入中央仓，再配送各店。</span></div>';
 h+='<div class="cx-kpis">'+semis.map(function(i){
   return '<div class="cx-panel cx-kpi"><div class="l">'+esc(i.name)+'（'+esc(i.cold)+'）</div>'
    +'<div class="v">'+spStock(i.id,spCentralWh(i))+" "+esc(i.unit)+'</div>'
    +'<div class="s">中央仓现货 · 保质期 '+i.shelfDays+' 天 · 预警线 '+i.warn+"</div></div>"}).join("")+"</div>";
 h+='<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>生产日期</th><th>出品</th><th>计划量</th><th>用料</th><th>配送门店</th><th>状态</th><th>操作</th></tr>'
  +sp.production.map(function(p){
   return "<tr><td>"+p.date+"</td><td><b>"+esc(p.product)+"</b></td><td>"+p.qty+esc(p.unit)+"</td>"
    +'<td class="muted">'+(p.uses||[]).map(function(u){
      return esc(spItem(u.itemId).name)+" "+u.qty+esc(spItem(u.itemId).unit)}).join("、")+"</td>"
    +'<td class="muted">'+esc((p.stores||[]).join("、"))+"</td><td>"+spStTag(p.status)+"</td><td>"
    +'<span class="row" style="flex-wrap:wrap;gap:6px">'
    +(p.status==="计划中"?'<button class="btn pri" data-sact="prod-start" data-v="'+p.id+'">开始生产</button>'
      +'<button class="btn" data-sact="prod-edit" data-v="'+p.id+'">修改</button>'
      +'<button class="btn" data-sact="prod-cancel" data-v="'+p.id+'">取消</button>'
      +'<button class="btn" data-sact="prod-del" data-v="'+p.id+'">删除</button>'
      :p.status==="生产中"?'<button class="btn pri" data-sact="prod-done" data-v="'+p.id+'">完成入库</button>'
      +'<button class="btn" data-sact="prod-edit" data-v="'+p.id+'">修改</button>'
      +'<button class="btn" data-sact="prod-cancel" data-v="'+p.id+'">取消</button>'
      :p.status==="已完成"?'<button class="btn" data-sact="prod-deliver" data-v="'+p.id+'">配送各店</button>'
      :p.status==="已取消"?'<button class="btn" data-sact="prod-del" data-v="'+p.id+'">删除</button>'
      :'<span class="muted">—</span>')
    +"</span>"
    +"</td></tr>"}).join("")+"</table></div></div>";
 return h}
function spOrderItemsText(o){
 return o.items.map(function(x){var i=spItem(x.itemId);
  return i.name+" "+x.qty+i.unit}).join("、")}
function spOrdersHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="order-new">＋ 门店订货</button>'
  +'<span class="muted">订单协同：门店下单 → 中央确认 → 备货 → 冷链配送 → 门店签收，差异留痕。</span></div>';
 h+='<div class="cx-people" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">'
  +sp.orders.map(function(o){
   var btns="";
   if(o.status==="待确认")btns='<button class="btn pri" data-sact="order-confirm" data-v="'+o.id+'">确认订单</button>'
    +'<button class="btn" data-sact="order-cancel" data-v="'+o.id+'">取消</button>';
   else if(o.status==="已确认")btns='<button class="btn pri" data-sact="order-pick" data-v="'+o.id+'">开始备货</button>'
    +'<button class="btn" data-sact="order-cancel" data-v="'+o.id+'">取消订单</button>';
   else if(o.status==="备货中")btns='<button class="btn pri" data-sact="order-ship" data-v="'+o.id+'">发车配送</button>'
    +'<button class="btn" data-sact="order-cancel" data-v="'+o.id+'">取消订单</button>';
   else if(o.status==="配送中")btns='<button class="btn pri" data-sact="order-sign" data-v="'+o.id+'">门店签收</button>'
    +'<button class="btn" data-sact="order-cancel" data-v="'+o.id+'">异常终止·退回中央仓</button>';
   return '<div class="cx-panel" style="padding:16px"><div class="row"><b class="grow">'
    +esc(o.store)+"</b>"+spStTag(o.status)+"</div>"
    +'<div class="muted" style="margin:5px 0">'+esc(o.no)+" · 下单 "+esc(o.t)
    +" · 送达 "+esc(o.deliverDate)+"</div>"
    +'<div style="line-height:1.65">'+esc(spOrderItemsText(o))+"</div>"
    +(o.driver?'<div class="muted" style="margin-top:5px">司机 '+esc(o.driver)
      +" · "+esc(o.vehicle)+(o.temp?" · 车厢 "+esc(o.temp):"")+"</div>":"")
    +(o.signBy?'<div class="muted" style="margin-top:5px">签收人 '+esc(o.signBy)
      +(o.diff?" · 差异："+esc(o.diff):" · 无差异")+"</div>":"")
    +((o.shortages||[]).length?'<div class="muted" style="margin-top:5px">短收差额：'
      +o.shortages.map(function(s){
        return esc(s.name||spItem(s.itemId).name)+" "+s.short
         +esc(s.unit||spItem(s.itemId).unit)+"（"
         +esc(s.status||"待查")+"）"}).join("、")+"</div>":"")
    +((o.shortages||[]).some(function(s){
       return !s.status||s.status==="待查"})
      ?'<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'
       +'<button class="btn pri" data-sact="order-short-return" data-v="'
       +o.id+'">短收退回中央仓</button>'
       +'<button class="btn" data-sact="order-short-scrap" data-v="'
       +o.id+'">短收报损</button></div>':"")
    +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'+btns
    +'<button class="btn" data-sact="order-track" data-v="'+o.id+'">物流跟踪</button>'
    +"</div></div>"}).join("")+"</div>";
 return h}
function spPurchaseHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="purchase-new">＋ 新建采购单</button>'
  +'<span class="muted">采购流程：比价选供应商 → 审批 → 下单 → 到货验收 → 入库（生成批次效期）。</span></div>';
 h+='<div class="cx-panel" style="padding:16px;margin-bottom:14px"><h3 style="margin:0 0 10px">采购比价表</h3>'
  +'<div class="cx-scroll"><table class="cx-table"><tr><th>货品</th><th>规格</th>'
  +sp.suppliers.map(function(s){return "<th>"+esc(s.name)+"</th>"}).join("")
  +"<th>最低价供应商</th></tr>"
  +sp.items.filter(function(i){return !i.semi}).map(function(i){
   var best=spBestPrice(i);
   return "<tr><td><b>"+esc(i.name)+'</b></td><td class="muted">'+esc(i.spec)+"</td>"
    +sp.suppliers.map(function(s){
      var p=(i.prices||[]).filter(function(x){return x.supplierId===s.id})[0];
      if(!p)return '<td class="muted">—</td>';
      var isBest=best&&best.supplierId===s.id;
      return "<td>"+(isBest?'<b style="color:#157347">':"")+money(p.price)+"/"+esc(i.unit)
       +(isBest?" 最低</b>":"")+"</td>"}).join("")
    +"<td>"+(best?esc(spSupplier(best.supplierId).name):"—")+"</td></tr>"}).join("")
  +"</table></div></div>";
 h+='<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>采购单</th><th>供应商</th><th>货品</th><th>金额</th><th>预计到货</th><th>状态</th><th>操作</th></tr>'
  +sp.purchases.map(function(p){
   var btns="";
   if(p.status==="待审批")btns='<button class="btn pri" data-sact="pu-approve" data-v="'+p.id+'">审批通过</button>'
    +'<button class="btn" data-sact="pu-reject" data-v="'+p.id+'">驳回</button>';
   else if(p.status==="已批准")btns='<button class="btn pri" data-sact="pu-order" data-v="'+p.id+'">下单给供应商</button>';
   else if(p.status==="已下单")btns='<button class="btn pri" data-sact="pu-arrive" data-v="'+p.id+'">到货验收</button>';
   else if(p.status==="已到货")btns='<button class="btn pri" data-sact="pu-inbound" data-v="'+p.id+'">入库</button>';
   return "<tr><td><b>"+esc(p.no)+'</b><br><span class="muted">'+esc(p.t)+"</span></td>"
    +"<td>"+esc(spSupplier(p.supplierId).name)+"</td>"
    +'<td class="muted" style="max-width:280px">'+p.items.map(function(x){
      var i=spItem(x.itemId);return i.name+" "+x.qty+i.unit+"×"+money(x.price)}).join("、")+"</td>"
    +"<td><b>"+money(p.total)+"</b></td><td>"+esc(p.eta||"—")+"</td>"
    +"<td>"+spStTag(p.status)+"</td>"
    +'<td><span class="row" style="flex-wrap:wrap">'+btns+"</span></td></tr>"}).join("")
  +"</table></div></div>";
 return h}
function spWarehouseHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<input id="spQ" placeholder="搜货品" value="'+esc(spQ)+'" style="flex:1;min-width:180px">'
  +'<button class="btn pri" data-sact="item-new">＋ 货品档案</button>'
  +'<button class="btn" data-sact="wh-new">＋ 新建仓库</button></div>';
 sp.warehouses.forEach(function(w){
  var rows=sp.items.filter(function(i){
   return (!spQ||i.name.indexOf(spQ)>=0)&&spStock(i.id,w.id,true)>0});
  h+='<div class="cx-group-h"><b>'+esc(w.name)+'</b><span class="muted">'+esc(w.kind)
   +(w.centralUse?" · 中央"+esc(w.centralUse)+"仓":"")
   +" · "+rows.length+" 种货品</span></div>";
  if(!rows.length){h+='<div class="cx-panel cx-empty" style="padding:16px">此仓暂无库存</div>';return}
  h+='<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
   +'<table class="cx-table"><tr><th>货品</th><th>规格</th><th>储存</th><th>库存</th><th>批次</th><th>最近效期</th><th>状态</th></tr>'
   +rows.map(function(i){
    var bs=sp.batches.filter(function(b){return b.itemId===i.id&&b.whId===w.id&&b.qty>0});
    var qty=spStock(i.id,w.id,true);
    var nearest=bs.map(function(b){return b.expDate}).sort()[0]||"—";
    var low=w.kind!=="门店仓"&&qty<=i.warn;
    return "<tr><td><b>"+esc(i.name)+"</b>"+(i.semi?' <span class="cx-st doing">中央厨房</span>':"")
     +'</td><td class="muted">'+esc(i.spec)+"</td><td>"+esc(i.cold)+"</td>"
     +"<td><b>"+qty+" "+esc(i.unit)+"</b></td><td>"+bs.length+" 批</td><td>"+nearest+"</td>"
     +"<td>"+(low?'<span class="cx-st bad">低于预警 '+i.warn+"</span>"
       :'<span class="cx-st done">正常</span>')+"</td></tr>"}).join("")
   +"</table></div></div>"});
 return h}
function spBatchHtml(){
 var sp=spEnsure();
 var list=sp.batches.filter(function(b){return b.qty>0})
  .sort(function(a,b){return a.expDate.localeCompare(b.expDate)});
 var h='<p class="muted" style="margin:0 0 12px">按效期排序，先进先出：出库自动先扣效期最近的批次。'
  +'红色已过期，黄色 3 天内到期。</p>'
  +'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>货品</th><th>仓库</th><th>数量</th><th>生产日期</th><th>到期日期</th><th>剩余天数</th><th>来源</th><th>操作</th></tr>'
  +list.map(function(b){var i=spItem(b.itemId);
   var days=Math.round((new Date(b.expDate)-new Date(localToday()))/86400000);
   var tag=days<0?'<span class="cx-st bad">已过期</span>'
    :days<=3?'<span class="cx-st wait">'+days+" 天</span>"
    :'<span class="cx-st done">'+days+" 天</span>";
   return "<tr><td><b>"+esc(i.name)+'</b> <span class="muted">'+esc(i.cold)+"</span></td>"
    +"<td>"+esc(spWh(b.whId).name)+"</td><td>"+b.qty+esc(i.unit)+"</td>"
    +"<td>"+b.prodDate+"</td><td>"+b.expDate+"</td><td>"+tag+"</td>"
    +'<td class="muted">'+esc(b.source||"")
    +(b.supBatch?" · 供应商批次 "+esc(b.supBatch):"")
    +(b.supplierId?" · "+esc(spSupplier(b.supplierId).name):"")+"</td>"
    +'<td><button class="btn" data-sact="batch-scrap" data-v="'+b.id+'">报损</button></td></tr>'}).join("")
  +"</table></div></div>";
 var scraps=sp.scraps||[];
 h+='<div class="cx-panel" style="padding:8px 16px;margin-top:14px"><h3 style="margin:8px 0">报损记录</h3>'
  +(scraps.length?'<div class="cx-scroll"><table class="cx-table"><tr><th>时间</th><th>货品</th><th>仓库</th><th>数量</th><th>金额</th><th>原因</th><th>操作人</th></tr>'
   +scraps.map(function(r){var ri=spItem(r.itemId);
    return "<tr><td>"+esc(r.t)+"</td><td><b>"+esc(ri.name)+"</b></td><td>"+esc(spWh(r.whId).name)
     +"</td><td>"+r.qty+esc(r.unit||ri.unit)+"</td><td>"+money(r.amount)+"</td><td>"
     +esc(r.reason)+(r.note?" · "+esc(r.note):"")+"</td><td>"+esc(r.by||"")+"</td></tr>"}).join("")
   +"</table></div>":'<div class="cx-empty">暂无报损记录</div>')+"</div>";
 return h}
function spLogisticsHtml(){
 var sp=spEnsure();
 var active=sp.orders.filter(function(o){
  return ["已确认","备货中","配送中"].indexOf(o.status)>=0});
 var done=sp.orders.filter(function(o){return o.status==="已签收"});
 var h='<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">待配送/配送中</div><div class="v">'+active.length+' 单</div><div class="s">冷链车厢温度全程记录</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">已签收</div><div class="v">'+done.length+' 单</div><div class="s">签收差异留痕</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">冷链要求</div><div class="v" style="font-size:20px;padding-top:6px">冷藏 0~4℃ · 冷冻 -18℃</div><div class="s">超温自动提醒</div></div></div>';
 function card(o){
  var cold=o.items.some(function(x){return spItem(x.itemId).cold!=="常温"});
  return '<div class="cx-panel" style="padding:16px;margin-bottom:12px">'
   +'<div class="row"><b class="grow">'+esc(o.store)+" · "+esc(o.no)+"</b>"
   +(cold?'<span class="cx-st doing">冷链</span>':"")+spStTag(o.status)+"</div>"
   +'<div class="muted" style="margin:6px 0">'+esc(spOrderItemsText(o))
   +(o.driver?"<br>司机 "+esc(o.driver)+" · "+esc(o.vehicle)
     +(o.temp?" · 车厢温度 "+esc(o.temp):""):"")+"</div>"
   +'<div style="border-left:3px solid var(--border);padding-left:14px;margin:10px 0">'
   +(o.timeline||[]).map(function(t){
     return '<div style="margin-bottom:7px"><b>'+esc(t.text)+'</b> '
      +'<span class="muted">'+esc(t.t)+"</span></div>"}).join("")+"</div>"
   +'<div class="row" style="flex-wrap:wrap">'
   +(o.status==="已确认"?'<button class="btn pri" data-sact="order-pick" data-v="'+o.id+'">开始备货</button>':"")
   +(o.status==="备货中"?'<button class="btn pri" data-sact="order-ship" data-v="'+o.id+'">发车配送</button>':"")
   +(o.status==="配送中"?'<button class="btn" data-sact="order-temp" data-v="'+o.id+'">记录车厢温度</button>'
     +'<button class="btn pri" data-sact="order-sign" data-v="'+o.id+'">门店签收</button>'
     +'<button class="btn" data-sact="order-cancel" data-v="'+o.id+'">异常终止·退回中央仓</button>':"")
   +"</div></div>"}
 h+=active.length?active.map(card).join("")
  :'<div class="cx-panel cx-empty">暂无在途配送，门店订货确认后在这里跟踪物流</div>';
 if(done.length)h+='<div class="cx-group-h"><b>已签收</b></div>'+done.map(card).join("");
 return h}
function spTransferHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="transfer-new">＋ 库存调拨</button>'
  +'<span class="muted">门店之间、门店与中央仓之间调货，调出扣库存、签收入库存。</span></div>';
 if(!sp.transfers.length)return h+'<div class="cx-panel cx-empty">暂无调拨单</div>';
 return h+'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>调拨单</th><th>调出</th><th>调入</th><th>货品</th><th>状态</th><th>操作</th></tr>'
  +sp.transfers.map(function(t){
   return "<tr><td><b>"+esc(t.no)+'</b><br><span class="muted">'+esc(t.t)+"</span></td>"
    +"<td>"+esc(spWh(t.fromWh).name)+"</td><td>"+esc(spWh(t.toWh).name)+"</td>"
    +'<td class="muted">'+t.items.map(function(x){var i=spItem(x.itemId);
      return i.name+" "+x.qty+i.unit}).join("、")+"</td>"
    +"<td>"+spStTag(t.status)+"</td><td>"
    +(t.status==="待确认"?'<button class="btn pri" data-sact="tr-out" data-v="'+t.id+'">确认调出</button>'
       +'<button class="btn" data-sact="tr-cancel" data-v="'+t.id+'">取消调拨</button>'
      :t.status==="已调出"?'<button class="btn pri" data-sact="tr-in" data-v="'+t.id+'">签收入库</button>'
       +'<button class="btn" data-sact="tr-cancel" data-v="'+t.id+'">撤销调拨·退回</button>'
      :'<span class="muted">—</span>')
    +"</td></tr>"}).join("")+"</table></div></div>"}
function spSuppliersHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="supplier-new">＋ 新增供应商</button>'
  +'<span class="muted">资质审核通过才能采购；证照临期自动提醒；绩效按准时、合格、价格、服务打分。</span></div>';
 h+='<div class="cx-people" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">'
  +sp.suppliers.map(function(s){
   var sc=s.score||{};var avg=Math.round(((sc.ontime||0)+(sc.quality||0)
    +(sc.price||0)+(sc.service||0))/4);
   var licDays=Math.round((new Date(s.licExpire)-new Date(localToday()))/86400000);
   var qual=s.qualStatus==="已审核"&&licDays<0?"已过期":s.qualStatus;
   var unpaid=sp.bills.filter(function(b){return b.supplierId===s.id})
    .reduce(function(n,b){return n+(b.amount-b.paid)},0);
   return '<div class="cx-panel" style="padding:16px"><div class="row"><b class="grow" style="font-size:16px">'
    +esc(s.name)+"</b>"+spStTag(qual)+"</div>"
    +'<div class="muted" style="margin:6px 0;line-height:1.7">'
    +esc(s.cat)+" · "+esc(s.contact)+" "+esc(maskPhone(s.phone))+"<br>"
    +"营业执照 "+esc(s.license||"未上传")+"<br>"
    +"食品经营许可证 "+esc(s.foodLic||"未上传")+"<br>"
    +"证照到期 "+esc(s.licExpire)
    +(licDays<0?' <span class="cx-st bad">已过期</span>'
      :licDays<=30?' <span class="cx-st wait">'+licDays+" 天后到期</span>":"")
    +"<br>账期 "+s.terms+" 天 · 未付 "+money(unpaid)+"</div>"
    +'<div class="row" style="flex-wrap:wrap;gap:6px">'
    +'<span class="cx-st '+(avg>=90?"done":avg>=80?"wait":"bad")+'">绩效 '+avg+" 分</span>"
    +'<span class="cx-st grey">准时 '+(sc.ontime||0)+"</span>"
    +'<span class="cx-st grey">合格 '+(sc.quality||0)+"</span>"
    +'<span class="cx-st grey">价格 '+(sc.price||0)+"</span>"
    +'<span class="cx-st grey">服务 '+(sc.service||0)+"</span></div>"
    +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
    +(qual!=="已审核"?'<button class="btn pri" data-sact="supplier-qual" data-v="'+s.id+'">资质审核通过</button>':"")
    +'<button class="btn" data-sact="supplier-edit" data-v="'+s.id+'">编辑资质绩效</button>'
    +'<button class="btn" data-sact="supplier-bill" data-v="'+s.id+'">看对账</button>'
    +"</div></div>"}).join("")+"</div>";
 return h}
function spFinanceHtml(){
 var sp=spEnsure();
 var totalUnpaid=sp.bills.reduce(function(n,b){return n+(b.amount-b.paid)},0);
 var h='<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">应付未付合计</div><div class="v">'+money(totalUnpaid)+'</div><div class="s">按账期排付款</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">对账单</div><div class="v">'+sp.bills.length+' 张</div><div class="s">待对账 '+sp.bills.filter(function(b){return b.status==="待对账"}).length+' 张</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">已付款记录</div><div class="v">'+sp.payments.length+' 笔</div><div class="s">合计 '+money(sp.payments.reduce(function(n,p){return n+p.amount},0))+"</div></div></div>";
 h+='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="bill-gen">按已入库采购生成对账单</button></div>';
 h+='<div class="cx-panel" style="padding:8px 16px;margin-bottom:14px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>供应商</th><th>账期</th><th>应付</th><th>已付</th><th>未付</th><th>发票</th><th>状态</th><th>操作</th></tr>'
  +sp.bills.map(function(b){
   return "<tr><td><b>"+esc(spSupplier(b.supplierId).name)+"</b></td><td>"+esc(b.period)+"</td>"
    +"<td>"+money(b.amount)+"</td><td>"+money(b.paid)+"</td>"
    +"<td><b>"+money(b.amount-b.paid)+"</b></td><td>"+esc(b.invoice)+"</td>"
    +"<td>"+spStTag(b.status)+"</td><td>"
    +'<span class="row" style="flex-wrap:wrap">'
    +(b.status==="待对账"?'<button class="btn pri" data-sact="bill-confirm" data-v="'+b.id+'">确认对账</button>':"")
    +(b.amount>b.paid&&b.status!=="待对账"?'<button class="btn pri" data-sact="bill-pay" data-v="'+b.id+'">付款</button>':"")
    +(b.invoice==="未开票"?'<button class="btn" data-sact="bill-invoice" data-v="'+b.id+'">登记发票</button>':"")
    +"</span></td></tr>"}).join("")+"</table></div></div>";
 h+='<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 10px">付款记录</h3>'
  +(sp.payments.length?sp.payments.map(function(p){
    return '<div class="row" style="margin-bottom:8px"><span class="grow">'
     +esc(spSupplier(p.supplierId).name)+" · "+esc(p.method)+'</span><b>'+money(p.amount)
     +'</b><span class="muted">'+esc(p.t)+"</span></div>"}).join("")
   :'<div class="cx-empty">暂无付款记录</div>')+"</div>";
 return h}
/* ---------- 供应链弹窗 ---------- */
function spItemOptions(sel,semiOnly){
 return spEnsure().items.filter(function(i){return semiOnly?i.semi:true})
  .map(function(i){return '<option value="'+i.id+'"'+(i.id===sel?" selected":"")+">"
   +esc(i.name)+"（"+esc(i.spec)+" · "+esc(i.cold)+" · 中央仓 "
   +spStock(i.id,spCentralWh(i))+esc(i.unit)+"）</option>"}).join("")}
function spRowsHtml(kind){
 var rows=window._spRows||[{itemId:"",qty:1}];
 return rows.map(function(r,i){
  return '<div class="cx-itemrow"><select id="sp-row-item-'+i+'">'
   +spItemOptions(r.itemId,kind==="prod")+'</select>'
   +'<input type="number" id="sp-row-qty-'+i+'" value="'+r.qty+'" min="0" step="any" placeholder="数量">'
   +'<button class="btn" data-sact="row-del" data-v="'+i+'" data-k="'+kind+'">删</button></div>'}).join("")
  +'<button class="btn" data-sact="row-add" data-k="'+kind+'">＋ 加一行货品</button>'}
function spReadRows(){
 var rows=[],i=0;
 while($("#sp-row-item-"+i)){
  var qty=parseFloat($("#sp-row-qty-"+i).value)||0;
  if(qty>0)rows.push({itemId:$("#sp-row-item-"+i).value,qty:qty});
  i++}
 return rows}
function spModalOrder(){
 window._spRows=[{itemId:"i11",qty:20},{itemId:"i10",qty:2}];
 showModal("<h2>门店订货</h2>"
  +'<div class="cx-form"><label class="f"><span>订货门店</span><select id="od-store">'
  +cxStores().map(function(s){return "<option>"+esc(s)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>送达日期</span><input type="date" id="od-date" value="'+spDateAdd(1)+'"></label></div>'
  +'<p class="muted" style="margin:12px 0 6px">订货货品（中央厨房统一配送）</p>'
  +'<div id="spRows">'+spRowsHtml("order")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="order-save">提交订货单</button></div>',true)}
function spModalPurchase(){
 window._spRows=[{itemId:"i3",qty:20}];
 var sp=spEnsure();
 showModal("<h2>新建采购单（比价）</h2>"
  +'<div class="cx-form"><label class="f"><span>供应商</span><select id="pu-supplier">'
  +sp.suppliers.map(function(s){
    var qual=s.qualStatus==="已审核"&&s.licExpire>=localToday();
    return '<option value="'+s.id+'"'+(qual?"":" disabled")+">"+esc(s.name)
     +(qual?"":"（资质未审核/已过期，不能采购）")+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>预计到货</span><input type="date" id="pu-eta" value="'+spDateAdd(2)+'"></label>'
  +'<label class="f"><span>入库仓库</span><select id="pu-wh">'
  +sp.warehouses.filter(function(w){return w.kind!=="门店仓"})
   .map(function(w){return '<option value="'+w.id+'">'+esc(w.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<p class="muted" style="margin:12px 0 6px">采购货品（价格按该供应商报价自动带出，比价表里绿色为最低价）</p>'
  +'<div id="spRows">'+spRowsHtml("purchase")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="purchase-save">提交采购审批</button></div>',true)}
function spModalArrive(pu){
 showModal("<h2>到货验收 · "+esc(pu.no)+"</h2>"
  +pu.items.map(function(x,idx){var i=spItem(x.itemId);
   return '<p class="muted" style="margin:10px 0 4px"><b>'+esc(i.name)
    +'</b> 订货 '+x.qty+esc(i.unit)+'</p><div class="cx-form">'
    +'<label class="f"><span>实际到货</span><input type="number" id="ar-arr-'+idx+'" value="'+x.qty+'" min="0" step="any"></label>'
    +'<label class="f"><span>合格数量</span><input type="number" id="ar-ok-'+idx+'" value="'+x.qty+'" min="0" step="any"></label>'
    +'<label class="f"><span>拒收数量</span><input type="number" id="ar-rej-'+idx+'" value="0" min="0" step="any"></label>'
    +'<label class="f"><span>实际单价</span><input type="number" id="ar-price-'+idx+'" value="'+x.price+'" min="0" step="any"></label>'
    +'<label class="f"><span>实际生产日期</span><input type="date" id="ar-prod-'+idx+'" value="'+localToday()+'"></label>'
    +'<label class="f"><span>实际到期日期（留空按保质期）</span><input type="date" id="ar-exp-'+idx+'" value=""></label>'
    +'<label class="f"><span>供应商批次号</span><input id="ar-batch-'+idx+'" placeholder="供应商批次号"></label></div>'}).join("")
  +'<div class="cx-form"><label class="f"><span>验收人</span><input id="ar-by" placeholder="验收人姓名"></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="pu-arrive-save" data-v="'+pu.id+'">确认验收</button></div>',true)}
function spModalProd(pr){
 var sp=spEnsure();
 var selStores=pr?(pr.stores||[]):cxStores();
 showModal("<h2>"+(pr?"修改生产计划":"中央厨房生产计划")+"</h2>"
  +'<div class="cx-form"><label class="f"><span>出品（半成品）</span><select id="pr-item">'
  +spItemOptions(pr?pr.itemId:"i10",true)+"</select></label>"
  +'<label class="f"><span>计划量</span><input type="number" id="pr-qty" value="'
  +(pr?pr.qty:10)+'" min="0" step="any"></label>'
  +'<label class="f"><span>生产日期</span><input type="date" id="pr-date" value="'
  +esc(pr?pr.date||localToday():localToday())+'"></label></div>'
  +multiPickHtml("pr-store-pick","配送门店",cxStores(),selStores,
    '<span style="display:none">'+cxStores().map(function(s){
      return '<input type="checkbox" name="pr-store" value="'+esc(s)+'"'
       +(selStores.indexOf(s)>=0?" checked":"")+">"}).join("")
     +"</span>")
  +'<p class="muted">完成入库时按货品档案配方自动扣中央仓原料；无配方的半成品不能生产。配送门店至少选一家。</p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="prod-save" data-v="'
  +(pr?pr.id:"")+'">'+(pr?"保存修改":"保存生产计划")+"</button></div>",true)}
function spModalTransfer(){
 window._spRows=[{itemId:"i10",qty:1}];
 var sp=spEnsure();
 function whOpts(sel){return sp.warehouses.map(function(w){
  return '<option value="'+w.id+'"'+(w.id===sel?" selected":"")+">"+esc(w.name)+"</option>"}).join("")}
 showModal("<h2>库存调拨</h2>"
  +'<div class="cx-form"><label class="f"><span>调出仓库</span><select id="tr-from">'
  +whOpts("whs0")+'</select></label>'
  +'<label class="f"><span>调入仓库</span><select id="tr-to">'
  +whOpts(sp.warehouses.length>4?"whs1":"whc")+"</select></label></div>"
  +'<p class="muted" style="margin:12px 0 6px">调拨货品</p>'
  +'<div id="spRows">'+spRowsHtml("transfer")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="transfer-save">提交调拨单</button></div>',true)}
function spModalItem(){
 var sp=spEnsure();
 showModal("<h2>货品档案</h2>"
  +'<div class="cx-form">'
  +'<label class="f"><span>货品名称</span><input id="it-name" placeholder="如：牛腩"></label>'
  +'<label class="f"><span>规格</span><input id="it-spec" placeholder="如：整块 5斤"></label>'
  +'<label class="f"><span>单位</span><input id="it-unit" value="斤"></label>'
  +'<label class="f"><span>分类</span><input id="it-cat" value="肉类"></label>'
  +'<label class="f"><span>储存方式（冷链）</span><select id="it-cold">'
  +"<option>常温</option><option>冷藏</option><option>冷冻</option></select></label>"
  +'<label class="f"><span>保质期（天）</span><input type="number" id="it-shelf" value="30" min="1"></label>'
  +'<label class="f"><span>库存预警线</span><input type="number" id="it-warn" value="10" min="0"></label>'
  +'<label class="f"><span>供应商</span><select id="it-supplier">'
  +sp.suppliers.map(function(s){return '<option value="'+s.id+'">'+esc(s.name)+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>采购价</span><input type="number" id="it-price" value="10" min="0" step="any"></label>'
  +'<label class="f"><span>中央厨房半成品</span><select id="it-semi">'
  +'<option value="">否</option><option value="1">是</option></select></label>'
  +'<label class="f"><span>配方（每单位用量，半成品必填）</span><input id="it-recipe" placeholder="如：干辣椒:1.5,菜籽油:0.3"></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="item-save">保存货品</button></div>',true)}
function spModalWh(){
 showModal("<h2>新建仓库</h2>"
  +'<div class="cx-form"><label class="f"><span>仓库名称</span><input id="wh-name" placeholder="如：二店冷藏仓"></label>'
  +'<label class="f"><span>类型</span><select id="wh-kind">'
  +"<option>中央仓</option><option>冷藏仓</option><option>冷冻仓</option><option>门店仓</option></select></label>"
  +'<label class="f"><span>所属门店</span><select id="wh-store"><option>中央厨房</option>'
  +cxStores().map(function(s){return "<option>"+esc(s)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>中央仓用途（生产配送按此仓）</span><select id="wh-central">'
  +'<option value="">不指定</option><option>常温</option><option>冷藏</option><option>冷冻</option></select></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="wh-save">保存仓库</button></div>',true)}
function spModalSupplier(s){
 s=s||{name:"",contact:"",phone:"",cat:"",license:"",foodLic:"",
  licExpire:spDateAdd(365),qualStatus:"待审核",terms:30,
  score:{ontime:90,quality:90,price:90,service:90}};
 showModal("<h2>"+(s.id?"供应商资质绩效":"新增供应商")+"</h2>"
  +'<div class="cx-form">'
  +'<label class="f"><span>供应商名称</span><input id="su-name" value="'+esc(s.name)+'"></label>'
  +'<label class="f"><span>联系人</span><input id="su-contact" value="'+esc(s.contact)+'"></label>'
  +'<label class="f"><span>电话</span><input id="su-phone" value="'+esc(s.phone)+'"></label>'
  +'<label class="f"><span>供应品类</span><input id="su-cat" value="'+esc(s.cat)+'"></label>'
  +'<label class="f"><span>营业执照号</span><input id="su-license" value="'+esc(s.license)+'"></label>'
  +'<label class="f"><span>食品经营许可证</span><input id="su-foodlic" value="'+esc(s.foodLic)+'"></label>'
  +'<label class="f"><span>证照到期日</span><input type="date" id="su-expire" value="'+esc(s.licExpire)+'"></label>'
  +'<label class="f"><span>账期（天）</span><input type="number" id="su-terms" value="'+s.terms+'" min="0"></label>'
  +'<label class="f"><span>绩效 · 准时率</span><input type="number" id="su-ontime" value="'+s.score.ontime+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 合格率</span><input type="number" id="su-quality" value="'+s.score.quality+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 价格</span><input type="number" id="su-price" value="'+s.score.price+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 服务</span><input type="number" id="su-service" value="'+s.score.service+'" min="0" max="100"></label>'
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="supplier-save" data-v="'+(s.id||"")+'">保存供应商</button></div>',true)}
function spOrderById(id){return spEnsure().orders.filter(function(o){return o.id===id})[0]}
function spModalShip(o){
 var cold=o.items.some(function(x){return spItem(x.itemId).cold!=="常温"});
 showModal("<h2>发车配送 · "+esc(o.store)+"</h2>"
  +'<p class="muted">'+o.items.map(function(x){var i=spItem(x.itemId);
    var have=spStock(x.itemId,spCentralWh(i));
    return esc(i.name)+" 订 "+x.qty+esc(i.unit)+" · 中央仓可用 "+have+esc(i.unit)
     +(have<x.qty?"（不足，按实际发车量）":"")}).join("<br>")+"</p>"
  +'<div class="cx-form"><label class="f"><span>司机</span><input id="sh-driver" value="刘师傅"></label>'
  +'<label class="f"><span>车辆</span><input id="sh-vehicle" value="川C·冷链 8821"></label>'
  +(cold?'<label class="f"><span>车厢温度（冷链）</span><input id="sh-temp" value="3.2℃"></label>':"")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="order-ship-save" data-v="'+o.id+'">确认发车</button></div>',true)}
function spModalSign(o){
 showModal("<h2>门店签收 · "+esc(o.store)+"</h2>"
  +'<div class="cx-form">'
  +o.items.map(function(x,idx){var i=spItem(x.itemId);
    var sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
    return '<label class="f"><span>'+esc(i.name)+' 实收（订 '+x.qty
     +' · 发车 '+sent+esc(i.unit)+'）</span>'
     +'<input type="number" id="sg-got-'+idx+'" value="'+sent
     +'" min="0" max="'+sent+'" step="any"></label>'}).join("")
  +'<label class="f"><span>短收差额去向</span><select id="sg-short-act">'
  +'<option value="pending">待查挂账（稍后处理）</option>'
  +'<option value="return">退回中央仓</option>'
  +'<option value="scrap">报损处理</option></select></label>'
  +'<label class="f"><span>签收人</span><input id="sg-by" placeholder="店长/收货人姓名"></label>'
  +'<label class="f"><span>差异说明（无差异留空）</span><input id="sg-diff" placeholder="如：蔬菜包少1包，已拍照"></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="order-sign-save" data-v="'+o.id+'">确认签收入库</button></div>',true)}
function spModalTrack(o){
 showModal("<h2>物流跟踪 · "+esc(o.no)+"</h2>"
  +'<p class="muted">'+esc(o.store)+" · "+esc(spOrderItemsText(o))
  +(o.driver?"<br>司机 "+esc(o.driver)+" · "+esc(o.vehicle)
    +(o.temp?" · 车厢温度 "+esc(o.temp):""):"")+"</p>"
  +'<div style="border-left:3px solid var(--border);padding-left:16px;margin:14px 0">'
  +(o.timeline||[]).map(function(t){
    return '<div style="margin-bottom:10px"><b>'+esc(t.text)+'</b><br>'
     +'<span class="muted">'+esc(t.t)+"</span></div>"}).join("")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
