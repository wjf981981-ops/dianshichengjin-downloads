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
