/* 点食成金主脚本模块 25-supply-security.js：集团供应链/防攻击/加密备份（原 index.html 67620-70007 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ================= 集团供应链：中央厨房 / 采购比价审批 / 门店订货协同 /
   多仓 / 批次效期 / 物流跟踪 / 冷链 / 库存调拨 / 供应商资质绩效 / 财务对账 ================= */
var spTab="overview",spQ="";
function spDateAdd(days){var d=new Date();d.setDate(d.getDate()+days);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function spEnsure(){
 if(S.supply&&S.supply.items&&S.supply.items.length)return S.supply;
 var stores=cxStores();
 var suppliers=[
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
   qualStatus:"待审核",terms:30,score:{ontime:85,quality:88,price:96,service:80}}];
 var warehouses=[
  {id:"whc",name:"中央厨房常温仓",kind:"中央仓",store:"中央厨房"},
  {id:"whcold",name:"中央冷藏仓（0~4℃）",kind:"冷藏仓",store:"中央厨房"},
  {id:"whfrz",name:"中央冷冻仓（-18℃）",kind:"冷冻仓",store:"中央厨房"}];
 stores.forEach(function(st,i){
  warehouses.push({id:"whs"+i,name:st+"门店仓",kind:"门店仓",store:st})});
 function it(id,name,spec,unit,cat,cold,shelf,warn,prices,semi){
  return {id:id,name:name,spec:spec,unit:unit,cat:cat,cold:cold,shelfDays:shelf,
   warn:warn,prices:prices,semi:!!semi}}
 var items=[
  it("i1","五花肉","整块","斤","肉类","冷藏",5,60,[{supplierId:"sup2",price:13.5}]),
  it("i2","草鱼","鲜活 2斤/条","条","水产","冷藏",2,30,[{supplierId:"sup2",price:16}]),
  it("i3","干辣椒","二荆条","斤","调味料","常温",180,20,
   [{supplierId:"sup1",price:18},{supplierId:"sup5",price:16.5}]),
  it("i4","大米","东北长粒香 25kg","袋","粮油","常温",180,10,
   [{supplierId:"sup4",price:118},{supplierId:"sup1",price:122}]),
  it("i5","菜籽油","20L/桶","桶","粮油","常温",365,8,
   [{supplierId:"sup4",price:165},{supplierId:"sup1",price:172}]),
  it("i6","豆腐","老豆腐","块","豆制品","冷藏",3,40,[{supplierId:"sup3",price:2.2}]),
  it("i7","时令蔬菜包","叶菜混装 10斤","包","蔬菜","冷藏",3,15,[{supplierId:"sup3",price:26}]),
  it("i8","冻鸡腿","10kg/箱","箱","冷冻品","冷冻",180,6,[{supplierId:"sup2",price:145}]),
  it("i9","花椒","汉源红花椒","斤","调味料","常温",365,5,
   [{supplierId:"sup1",price:68},{supplierId:"sup5",price:63}]),
  it("i10","秘制红油","中央厨房出品 5L","桶","半成品","常温",30,6,
   [{supplierId:"sup1",price:95}],true),
  it("i11","腌制牛肉片","中央厨房出品","斤","半成品","冷藏",4,40,
   [{supplierId:"sup2",price:32}],true),
  it("i12","高汤底料","中央厨房出品","包","半成品","冷冻",90,20,
   [{supplierId:"sup1",price:12}],true),
  it("i13","鸡蛋","30枚/托","托","蛋品","冷藏",21,12,
   [{supplierId:"sup3",price:15.5},{supplierId:"sup4",price:16.2}]),
  it("i14","一次性餐盒","500个/箱","箱","耗材","常温",730,4,
   [{supplierId:"sup4",price:88}])];
 function bt(itemId,whId,qty,prodOff,supplierId){
  var item=items.filter(function(x){return x.id===itemId})[0];
  return {id:uid("bt"),itemId:itemId,whId:whId,qty:qty,
   prodDate:spDateAdd(prodOff),expDate:spDateAdd(prodOff+(item?item.shelfDays:30)),
   inDate:spDateAdd(prodOff+1),supplierId:supplierId||"",source:"采购入库"}}
 var batches=[
  bt("i1","whcold",120,-1,"sup2"),bt("i1","whcold",40,-4,"sup2"),
  bt("i2","whcold",45,-1,"sup2"),bt("i3","whc",55,-60,"sup1"),
  bt("i4","whc",26,-30,"sup4"),bt("i5","whc",14,-45,"sup4"),
  bt("i6","whcold",90,-1,"sup3"),bt("i7","whcold",22,-1,"sup3"),
  bt("i8","whfrz",11,-20,"sup2"),bt("i9","whc",9,-90,"sup1"),
  bt("i10","whc",16,-6,""),bt("i11","whcold",85,-1,""),
  bt("i12","whfrz",64,-15,""),bt("i13","whcold",20,-6,"sup3"),
  bt("i14","whc",7,-100,"sup4")];
 stores.forEach(function(st,i){
  batches.push(bt("i1","whs"+i,18,-1,"sup2"));
  batches.push(bt("i10","whs"+i,3,-6,""));
  batches.push(bt("i4","whs"+i,4,-30,"sup4"))});
 var t0=localToday();
 S.supply={suppliers:suppliers,warehouses:warehouses,items:items,batches:batches,
  purchases:[
   {id:uid("pu"),no:"CG"+t0.replace(/-/g,"")+"01",supplierId:"sup2",
    items:[{itemId:"i1",qty:150,price:13.5},{itemId:"i8",qty:8,price:145}],
    total:150*13.5+8*145,status:"待审批",t:t0+" 08:20",eta:spDateAdd(1),approver:"",whId:"whcold",billed:false},
   {id:uid("pu"),no:"CG"+t0.replace(/-/g,"")+"02",supplierId:"sup3",
    items:[{itemId:"i7",qty:20,price:26},{itemId:"i6",qty:100,price:2.2}],
    total:20*26+100*2.2,status:"已入库",t:spDateAdd(-1)+" 07:40",eta:t0,approver:"me",whId:"whcold",billed:false},
   {id:uid("pu"),no:"CG"+t0.replace(/-/g,"")+"03",supplierId:"sup1",
    items:[{itemId:"i3",qty:30,price:18},{itemId:"i9",qty:10,price:68}],
    total:30*18+10*68,status:"已下单",t:t0+" 09:05",eta:spDateAdd(2),approver:"me",whId:"whc",billed:false}],
  orders:stores.map(function(st,i){
   return {id:uid("od"),no:"DH"+t0.replace(/-/g,"")+"0"+(i+1),store:st,
    items:[{itemId:"i11",qty:30,got:0},{itemId:"i10",qty:2,got:0},{itemId:"i7",qty:6,got:0}],
    status:i===0?"配送中":"待确认",t:t0+" 07:1"+i,deliverDate:t0,
    driver:i===0?"刘师傅":"",vehicle:i===0?"川C·冷链 8821":"",temp:i===0?"3.2℃":"",
    signBy:"",diff:"",
    timeline:[{t:t0+" 07:1"+i,text:st+" 提交订货单"}]
     .concat(i===0?[{t:t0+" 08:00",text:"中央厨房已确认，开始备货"},
      {t:t0+" 09:10",text:"冷链车发车，车厢温度 3.2℃"}]:[])}}),
  transfers:[{id:uid("tr"),no:"DB"+t0.replace(/-/g,"")+"01",
    fromWh:"whs0",toWh:stores.length>1?"whs1":"whc",
    items:[{itemId:"i10",qty:1}],status:"待确认",t:t0+" 10:02"}],
  production:[
   {id:uid("pr"),date:t0,product:"秘制红油",itemId:"i10",qty:10,unit:"桶",
    status:"生产中",stores:stores.slice(),
    uses:[{itemId:"i3",qty:15},{itemId:"i5",qty:3},{itemId:"i9",qty:2}]},
   {id:uid("pr"),date:t0,product:"腌制牛肉片",itemId:"i11",qty:90,unit:"斤",
    status:"计划中",stores:stores.slice(),uses:[{itemId:"i1",qty:60}]},
   {id:uid("pr"),date:spDateAdd(-1),product:"高汤底料",itemId:"i12",qty:60,unit:"包",
    status:"已配送",stores:stores.slice(),uses:[{itemId:"i8",qty:4}]}],
  bills:[
   {id:uid("bl"),supplierId:"sup4",period:spDateAdd(-30).slice(0,7),amount:5230,paid:5230,
    invoice:"已开票",status:"已付款",t:spDateAdd(-20),purchaseIds:[]}],
  payments:[{id:uid("pay"),supplierId:"sup4",amount:5230,t:spDateAdd(-20),method:"银行转账"}],
  seq:{pu:4,od:stores.length+1,tr:2}};
 save();return S.supply}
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
function spConsume(itemId,whId,qty,allocOut){
 var sp=spEnsure(),left=qty;
 var list=sp.batches.filter(function(b){
  return b.itemId===itemId&&b.whId===whId&&b.qty>0
   &&(!b.expDate||b.expDate>=localToday())})
  .sort(function(a,b){return (a.expDate||"").localeCompare(b.expDate||"")});
 list.forEach(function(b){if(left<=0)return;
  var take=Math.min(b.qty,left);
  if(Array.isArray(allocOut))allocOut.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,prodDate:b.prodDate||"",
   expDate:b.expDate||"",inDate:b.inDate||"",
   supBatch:b.supBatch||"",unitPrice:b.unitPrice||0,
   supplierId:b.supplierId||"",source:b.source||"",restored:0});
  b.qty=Math.round((b.qty-take)*1000)/1000;
  left=Math.round((left-take)*1000)/1000});
 sp.batches=sp.batches.filter(function(b){return b.qty>0});
 return Math.round((qty-left)*1000)/1000}
/* 按 alloc 入库: 保留效期/价/供应商批号/原批次ID; restored 防重复入账,
   qtyLimit 只入前 N 量(签收实收), 其余留给短收退回/报损标记;
   whId 为空只标记已用(报损)不入库 */
function spAddAllocBatches(itemId,whId,alloc,source,qtyLimit){
 var left=qtyLimit==null?Infinity:qtyLimit,total=0;
 (alloc||[]).forEach(function(a){
  if(left<=0.0001)return;
  var avail=Math.round(((+a.qty||0)-(+a.restored||0))*1000)/1000;
  if(avail<=0)return;
  var take=Math.min(avail,left);
  a.restored=Math.round(((+a.restored||0)+take)*1000)/1000;
  left=Math.round((left-take)*1000)/1000;
  total=Math.round((total+take)*1000)/1000;
  if(whId)spEnsure().batches.push({id:uid("bt"),itemId:itemId,
   whId:whId,qty:take,prodDate:a.prodDate||localToday(),
   expDate:a.expDate||"",inDate:a.inDate||localToday(),
   supBatch:a.supBatch||"",unitPrice:a.unitPrice||0,
   supplierId:a.supplierId||"",source:source||"调拨",
   origBatchId:a.batchId||""})});
 return total}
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
function vSupply(){spEnsure();
 var h=spTabsHtml();
 if(spTab==="overview")h+=spOverviewHtml();
 else if(spTab==="kitchen")h+=spKitchenHtml();
 else if(spTab==="orders")h+=spOrdersHtml();
 else if(spTab==="purchase")h+=spPurchaseHtml();
 else if(spTab==="warehouse")h+=spWarehouseHtml();
 else if(spTab==="batch")h+=spBatchHtml();
 else if(spTab==="logistics")h+=spLogisticsHtml();
 else if(spTab==="transfer")h+=spTransferHtml();
 else if(spTab==="suppliers")h+=spSuppliersHtml();
 else h+=spFinanceHtml();
 return h}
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
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-sact]");if(!el)return;
 var act=el.getAttribute("data-sact"),v=el.getAttribute("data-v"),sp=spEnsure();
 function tl(o,text){o.timeline=o.timeline||[];
  o.timeline.push({t:localToday()+" "+nowT(),text:text})}
 function spGuard(obj,expect,label){
  if(obj&&obj.status===expect)return true;
  toast(label+"：当前状态「"+((obj&&obj.status)||"不存在")+"」，不能重复操作");return false}
 switch(act){
 case "tab":spTab=v;render();break;
 case "row-add":window._spRows=spReadRows();
  window._spRows.push({itemId:sp.items[0].id,qty:1});
  $("#spRows").innerHTML=spRowsHtml(el.getAttribute("data-k"));break;
 case "row-del":window._spRows=spReadRows();
  window._spRows.splice(parseInt(v,10),1);
  if(!window._spRows.length)window._spRows=[{itemId:sp.items[0].id,qty:1}];
  $("#spRows").innerHTML=spRowsHtml(el.getAttribute("data-k"));break;
 case "order-new":spModalOrder();break;
 case "order-save":{
  var rows=spReadRows();
  if(!rows.length){toast("至少填一种货品和数量");break}
  var store=$("#od-store").value;
  var o={id:uid("od"),no:"DH"+localToday().replace(/-/g,"")
    +String(sp.seq.od++).padStart(2,"0"),store:store,
   items:rows.map(function(r){return {itemId:r.itemId,qty:r.qty,got:0}}),
   status:"待确认",t:localToday()+" "+nowT(),deliverDate:$("#od-date").value,
   driver:"",vehicle:"",temp:"",signBy:"",diff:"",timeline:[]};
  tl(o,store+" 提交订货单");
  sp.orders.unshift(o);save();closeModal();spTab="orders";render();
  toast("订货单已提交，中央厨房确认后配送");break}
 case "order-confirm":{var o1=spOrderById(v);
  if(!spGuard(o1,"待确认","确认订单"))break;
  o1.status="已确认";tl(o1,"中央厨房已确认订单");save();render();toast("订单已确认");break}
 case "order-cancel":{var o2=spOrderById(v);
  if(!o2){toast("订货单不存在");break}
  /* T360 配送中异常终止: 已发车量退回中央仓并留痕; 已签收/已取消禁撤销 */
  if(["待确认","已确认","备货中","配送中"].indexOf(o2.status)<0){
   toast("取消订单：当前状态「"+o2.status+"」，不能撤销");break}
  var _wasShip=o2.status==="配送中",_back=[];
  if(_wasShip)(o2.items||[]).forEach(function(x){
   var _sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
   if(_sent>0){
    if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
     spAddAllocBatches(x.itemId,spCentralWh(spItem(x.itemId)),
      x.batchAlloc,"配送异常终止退回 "+o2.no,_sent);
    else spAddBatch(x.itemId,spCentralWh(spItem(x.itemId)),_sent,"",
     "配送异常终止退回 "+o2.no);
    _back.push(spItem(x.itemId).name+" "+_sent+spItem(x.itemId).unit)}});
  o2.status="已取消";
  tl(o2,_wasShip?"配送异常终止，货物退回中央仓"+(_back.length?"："+_back.join("、"):"")
   :"订单已取消");
  save();render();
  toast(_wasShip?"配送已终止，货物已退回中央仓":"订单已取消");break}
 case "order-pick":{var o3=spOrderById(v);
  if(!spGuard(o3,"已确认","开始备货"))break;
  o3.status="备货中";tl(o3,"中央厨房开始备货（按批次效期先进先出）");
  save();render();toast("开始备货");break}
 case "order-ship":spModalShip(spOrderById(v));break;
 case "order-ship-save":{var o4=spOrderById(v);
  if(!spGuard(o4,"备货中","发车配送"))break;
  var short=[],sentTotal=0;
  o4.items.forEach(function(x){var i=spItem(x.itemId);
   x.batchAlloc=[];
   var got=spConsume(x.itemId,spCentralWh(i),x.qty,x.batchAlloc);
   x.sent=got;sentTotal+=got;
   if(got<x.qty)short.push(i.name+" 订 "+x.qty+i.unit+" 实际发车 "+got+i.unit)});
  if(sentTotal<=0){toast("中央仓无可用库存（过期批次不发车），不能发车");break}
  o4.driver=$("#sh-driver").value;o4.vehicle=$("#sh-vehicle").value;
  var tp=$("#sh-temp");o4.temp=tp?tp.value:"";
  o4.status="配送中";
  tl(o4,"冷链车发车，司机 "+o4.driver+" "+o4.vehicle
   +(o4.temp?"，车厢温度 "+o4.temp:"")
   +(short.length?"；缺货按实际发车："+short.join("；"):""));
  save();closeModal();render();
  toast(short.length?"已按实际量发车，缺货："+short.join("；"):"已发车配送");break}
 case "order-temp":{var o5=spOrderById(v);
  showModal("<h2>记录车厢温度</h2>"
   +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>当前车厢温度</span>'
   +'<input id="tp-val" value="'+esc(o5.temp||"3.0℃")+'"></label>'
   +'<p class="muted">冷藏应保持 0~4℃，冷冻 -18℃ 以下，超温请立即检查。</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="order-temp-save" data-v="'+o5.id+'">保存温度</button></div>',true);
  break}
 case "order-temp-save":{var o6=spOrderById(v);
  if(!spGuard(o6,"配送中","记录温度"))break;
  o6.temp=$("#tp-val").value;
  tl(o6,"车厢温度记录 "+o6.temp);
  save();closeModal();render();toast("温度已记录");break}
 case "order-sign":spModalSign(spOrderById(v));break;
 case "order-sign-save":{var o7=spOrderById(v);
  if(!spGuard(o7,"配送中","门店签收"))break;
  var by=($("#sg-by").value||"").trim();
  if(!by){toast("请填签收人");break}
  var storeWh=spStoreWh(o7.store);
  if(!storeWh){toast(o7.store+" 没有门店仓，请先在多仓库存新建门店仓再签收");break}
  o7.signBy=by;
  var diffs=[],shortages=[];
  var shortAct=($("#sg-short-act")||{}).value||"pending";
  o7.items.forEach(function(x,idx){var i=spItem(x.itemId);
   var sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
   var got=parseFloat(($("#sg-got-"+idx)||{}).value);
   if(isNaN(got))got=sent;
   got=Math.max(0,Math.min(sent,got));
   x.got=got;
   if(got>0){
    if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
     spAddAllocBatches(x.itemId,storeWh,x.batchAlloc,
      "中央厨房配送 "+o7.no,got);
    else spAddBatch(x.itemId,storeWh,got,"","中央厨房配送 "+o7.no)}
   if(got<sent){
    var shortQty=Math.round((sent-got)*1000)/1000;
    var shortStatus=shortAct==="return"?"已退回中央仓"
     :shortAct==="scrap"?"已报损":"待查";
    shortages.push({itemId:x.itemId,name:i.name,unit:i.unit,
     ordered:x.qty,sent:sent,got:got,short:shortQty,
     status:shortStatus,handledAt:shortStatus==="待查"?""
      :localToday()+" "+nowT(),handledBy:shortStatus==="待查"?"":by});
    /* T362 差额必须有库存去向：退回中央仓补批次，报损记报损单，
       待查挂账在订单上可后续处理，不再悬空 */
    if(shortAct==="return"){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,spCentralWh(i),x.batchAlloc,
       "签收短收退回 "+o7.no,shortQty);
     else spAddBatch(x.itemId,spCentralWh(i),shortQty,"",
      "签收短收退回 "+o7.no)}
    else if(shortAct==="scrap"){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,"",x.batchAlloc,"",shortQty);
     sp.scraps=sp.scraps||[];
     var bp=spBestPrice(i);
     sp.scraps.unshift({id:uid("sc"),batchId:"",itemId:x.itemId,
      whId:spCentralWh(i),qty:shortQty,unit:i.unit,
      amount:Math.round(shortQty*(bp?bp.price:0)*100)/100,
      reason:"签收短收",note:o7.no+" "+o7.store+"签收短收",
      by:by,t:localToday()+" "+nowT(),prodDate:"",expDate:"",
      supBatch:"",supplierId:""})}
    diffs.push(i.name+" 发车 "+sent+i.unit+" 实收 "+got+i.unit
     +" 短收 "+shortQty+i.unit+"（"+shortStatus+"）")}
   else if(sent<x.qty)diffs.push(i.name+" 订 "+x.qty+i.unit+" 发车实收 "+got+i.unit+" 中央仓缺货 "+(Math.round((x.qty-sent)*100)/100)+i.unit)});
  o7.shortages=shortages;
  var manualDiff=($("#sg-diff").value||"").trim();
  o7.diff=[diffs.join("；"),manualDiff].filter(Boolean).join("；");
  o7.status="已签收";
  tl(o7,o7.store+" 已签收，签收人 "+by+(o7.diff?"，差异："+o7.diff:"，无差异"));
  save();closeModal();render();toast("签收完成，已入"+o7.store+"门店仓");break}
 case "order-short-return":case "order-short-scrap":{
  var osh=spOrderById(v);
  if(!osh){toast("订货单不存在");break}
  var pend=(osh.shortages||[]).filter(function(s){
   return !s.status||s.status==="待查"});
  if(!pend.length){toast("没有待查短收差额，不能重复处理");break}
  var oshBy=osh.signBy||"";
  try{oshBy=loginPersonName()||oshBy}catch(e){}
  pend.forEach(function(s){
   var si2=spItem(s.itemId);
   var _line=(osh.items||[]).filter(function(x){
    return x.itemId===s.itemId})[0];
   if(act==="order-short-return"){
    if(_line&&Array.isArray(_line.batchAlloc)&&_line.batchAlloc.length)
     spAddAllocBatches(s.itemId,spCentralWh(si2),_line.batchAlloc,
      "签收短收退回 "+osh.no,s.short);
    else spAddBatch(s.itemId,spCentralWh(si2),s.short,"",
     "签收短收退回 "+osh.no);
    s.status="已退回中央仓"}
   else{
    sp.scraps=sp.scraps||[];
    var bp2=spBestPrice(si2);
    sp.scraps.unshift({id:uid("sc"),batchId:"",itemId:s.itemId,
     whId:spCentralWh(si2),qty:s.short,unit:si2.unit,
     amount:Math.round(s.short*(bp2?bp2.price:0)*100)/100,
     reason:"签收短收",note:osh.no+" "+osh.store+"签收短收",
     by:oshBy,t:localToday()+" "+nowT(),prodDate:"",expDate:"",
     supBatch:"",supplierId:""});
    s.status="已报损"}
   s.handledAt=localToday()+" "+nowT();s.handledBy=oshBy});
  tl(osh,"短收差额已处理："+pend.map(function(s){
   return (s.name||spItem(s.itemId).name)+" "+s.short
    +(s.unit||spItem(s.itemId).unit)+" "+s.status}).join("；"));
  save();render();
  toast("短收差额已"+(act==="order-short-return"
   ?"退回中央仓":"报损")+"，三方账已对平");break}
 case "order-track":spModalTrack(spOrderById(v));break;
 case "purchase-new":spModalPurchase();break;
 case "purchase-save":{
  var rows2=spReadRows();
  if(!rows2.length){toast("至少填一种货品和数量");break}
  var supId=$("#pu-supplier").value;
  var items2=rows2.map(function(r){var i=spItem(r.itemId);
   var p=(i.prices||[]).filter(function(x){return x.supplierId===supId})[0];
   return {itemId:r.itemId,qty:r.qty,price:p?p.price:0}});
  var noPrice=items2.filter(function(x){return !x.price});
  if(noPrice.length){toast("该供应商没有「"
   +noPrice.map(function(x){return spItem(x.itemId).name}).join("、")
   +"」的报价，请换供应商或先在货品档案里加报价");break}
  var total=items2.reduce(function(n,x){return n+x.qty*x.price},0);
  sp.purchases.unshift({id:uid("pu"),
   no:"CG"+localToday().replace(/-/g,"")+String(sp.seq.pu++).padStart(2,"0"),
   supplierId:supId,items:items2,total:total,status:"待审批",
   t:localToday()+" "+nowT(),eta:$("#pu-eta").value,approver:"",
   whId:$("#pu-wh").value,billed:false});
  save();closeModal();spTab="purchase";render();
  toast("采购单已提交审批，金额 "+money(total));break}
 case "pu-approve":case "pu-reject":case "pu-order":
 case "pu-arrive":case "pu-inbound":{
  var pu=sp.purchases.filter(function(x){return x.id===v})[0];
  if(!pu)break;
  var puExpect={"pu-approve":"待审批","pu-reject":"待审批","pu-order":"已批准",
   "pu-arrive":"已下单","pu-inbound":"已到货"}[act];
  if(!spGuard(pu,puExpect,"采购操作"))break;
  if(act==="pu-approve"){pu.status="已批准";pu.approver="me";toast("采购已审批通过")}
  else if(act==="pu-reject"){pu.status="已驳回";toast("采购已驳回")}
  else if(act==="pu-order"){pu.status="已下单";
   toast("已下单给 "+spSupplier(pu.supplierId).name)}
  else if(act==="pu-arrive"){spModalArrive(pu);break}
  else{pu.status="已入库";
   pu.items.forEach(function(x){
    var q=(x.qualifiedQty===undefined||x.qualifiedQty===null)?x.qty:x.qualifiedQty;
    if(q>0)spAddBatch(x.itemId,pu.whId||spCentralWh(spItem(x.itemId)),q,
     pu.supplierId,"采购入库 "+pu.no,
     {prodDate:x.prodDate||"",expDate:x.expDate||"",supBatch:x.supBatch||"",
      unitPrice:x.acceptPrice||x.price})});
   toast("已按合格量入库，批次效期已生成")}
  save();render();break}
 case "pu-arrive-save":{
  var pu2=sp.purchases.filter(function(x){return x.id===v})[0];
  if(!spGuard(pu2,"已下单","到货验收"))break;
  var acceptBy=($("#ar-by").value||"").trim();
  if(!acceptBy){toast("请填验收人");break}
  var vals=[],bad="";
  pu2.items.forEach(function(x,idx){var i=spItem(x.itemId);
   var arr=parseFloat($("#ar-arr-"+idx).value)||0;
   var ok=parseFloat($("#ar-ok-"+idx).value)||0;
   var rej=parseFloat($("#ar-rej-"+idx).value)||0;
   var price=parseFloat($("#ar-price-"+idx).value)||0;
   if(arr<0||ok<0||rej<0)bad=i.name+" 数量不能为负";
   else if(Math.abs(ok+rej-arr)>0.001)bad=i.name+" 合格+拒收必须等于实际到货";
   else if(ok>x.qty+0.001)bad=i.name+" 合格量超过订货量 "+x.qty+i.unit;
   else if(price<=0)bad=i.name+" 请填实际单价";
   vals.push({arr:arr,ok:ok,rej:rej,price:price,
    prodDate:$("#ar-prod-"+idx).value||"",
    expDate:$("#ar-exp-"+idx).value||"",
    supBatch:($("#ar-batch-"+idx).value||"").trim()})});
  if(bad){toast(bad);break}
  pu2.items.forEach(function(x,idx){var t=vals[idx];
   x.arrivedQty=t.arr;x.qualifiedQty=t.ok;x.rejectedQty=t.rej;
   x.acceptPrice=t.price;x.price=t.price;
   x.prodDate=t.prodDate;x.expDate=t.expDate;x.supBatch=t.supBatch});
  pu2.total=Math.round(pu2.items.reduce(function(n,x){
   return n+x.qualifiedQty*x.acceptPrice},0)*100)/100;
  pu2.acceptBy=acceptBy;pu2.acceptT=localToday()+" "+nowT();
  pu2.status="已到货";
  save();closeModal();render();
  toast("验收完成，合格量入库，应付按合格量 "+money(pu2.total));break}
 case "prod-new":spModalProd();break;
 case "prod-edit":{
  var pre=sp.production.filter(function(x){return x.id===v})[0];
  if(!pre){toast("生产计划不存在");break}
  if(["计划中","生产中"].indexOf(pre.status)<0){
   toast("生产计划已"+pre.status+"，不能修改");break}
  spModalProd(pre);break}
 case "prod-cancel":{
  var prc=sp.production.filter(function(x){return x.id===v})[0];
  if(!prc){toast("生产计划不存在");break}
  if(["计划中","生产中"].indexOf(prc.status)<0){
   toast("生产计划已"+prc.status+"，不能取消");break}
  prc.status="已取消";save();render();
  toast("生产计划已取消："+prc.product+" "+prc.qty+prc.unit);break}
 case "prod-del":{
  var prd=sp.production.filter(function(x){return x.id===v})[0];
  if(!prd){toast("生产计划不存在");break}
  if(["计划中","已取消"].indexOf(prd.status)<0){
   toast("生产计划已"+prd.status+"，不能删除，先取消再删");break}
  sp.production=sp.production.filter(function(x){return x.id!==v});
  save();render();toast("生产计划已删除："+prd.product);break}
 case "prod-save":{
  var itemId=$("#pr-item").value,item=spItem(itemId);
  var qty=parseFloat($("#pr-qty").value)||0;
  if(qty<=0){toast("请填计划量");break}
  var stores2=$$('input[name="pr-store"]:checked').map(function(x){return x.value});
  if(!stores2.length){toast("请至少选择一家配送门店");break}
  var recipe=spRecipeFor(itemId);
  if(!recipe.length){toast(item.name+" 还没有配方，请先在货品档案维护配方再生产");break}
  /* T345 用料保留3位小数，0.07/包产1包扣0.07不舍入到0.1 */
  var uses=recipe.map(function(u){
   return {itemId:u.itemId,qty:Math.round(u.qty*qty*1000)/1000}});
  var prExist=v?sp.production.filter(function(x){
   return x.id===v})[0]:null;
  if(v&&!prExist){toast("生产计划不存在");break}
  if(prExist){
   if(["计划中","生产中"].indexOf(prExist.status)<0){
    toast("生产计划已"+prExist.status+"，不能修改");break}
   prExist.date=$("#pr-date").value;prExist.product=item.name;
   prExist.itemId=itemId;prExist.qty=qty;prExist.unit=item.unit;
   prExist.stores=stores2;prExist.uses=uses;
   save();closeModal();spTab="kitchen";render();
   toast("生产计划已修改："+item.name+" "+qty+item.unit);break}
  sp.production.unshift({id:uid("pr"),date:$("#pr-date").value,
   product:item.name,itemId:itemId,qty:qty,unit:item.unit,
   status:"计划中",stores:stores2,uses:uses});
  save();closeModal();spTab="kitchen";render();toast("生产计划已保存");break}
 case "prod-start":case "prod-done":case "prod-deliver":{
  var pr=sp.production.filter(function(x){return x.id===v})[0];
  if(!pr)break;
  var prExpect={"prod-start":"计划中","prod-done":"生产中",
   "prod-deliver":"已完成"}[act];
  if(!spGuard(pr,prExpect,"生产操作"))break;
  if(act==="prod-start"){pr.status="生产中";toast("开始生产 "+pr.product)}
  else if(act==="prod-done"){
   if(!pr.stores||!pr.stores.length){
    toast("未选择配送门店，不能完成入库，先点修改选门店");
    save();render();break}
   if(!pr.uses||!pr.uses.length){
    toast(pr.product+" 没有配方，不能完成生产，请先维护配方");save();render();break}
   var shorts=spProdShortages(pr);
   if(shorts.length){
    toast("原料不足，不能完成入库："+shorts.map(function(s){
     return s.name+" 需 "+s.need+s.unit+"，中央仓只有 "+s.have+s.unit}).join("；"))}
   else{
    var consumedOk=true;
    (pr.uses||[]).forEach(function(u){
     var gotU=spConsume(u.itemId,spCentralWh(spItem(u.itemId)),u.qty);
     if(gotU+1e-9<u.qty)consumedOk=false});
    if(!consumedOk){toast("原料扣减不足，未生成成品，请核对中央仓库存")}
    else{
     spAddBatch(pr.itemId,spCentralWh(spItem(pr.itemId)),pr.qty,"","中央厨房生产",
      {prodDate:pr.date||localToday()});
     pr.status="已完成";toast(pr.product+" 已完成入库，原料已扣减")}}}
  else{
   var noWh=(pr.stores||[]).filter(function(st){return !spStoreWh(st)});
   if(!pr.stores||!pr.stores.length){toast("未选择配送门店，不能配送")}
   else if(noWh.length){toast(noWh.join("、")+" 没有门店仓，请先新建门店仓再配送")}
   else if(spStock(pr.itemId,spCentralWh(spItem(pr.itemId)))+1e-9<pr.qty){
    toast("中央仓成品不足，不能配送：需 "+pr.qty+pr.unit
     +"，只有 "+spStock(pr.itemId,spCentralWh(spItem(pr.itemId)))+pr.unit)}
   else{
    var allocs=spAllocQty(pr.qty,pr.stores.length),sent=0,_dAllocs=[];
    pr.stores.forEach(function(st,idx){
     var _ba=[];
     var got=spConsume(pr.itemId,spCentralWh(spItem(pr.itemId)),allocs[idx],_ba);
     _dAllocs.push({store:st,qty:allocs[idx],got:got,batchAlloc:_ba});
     if(got>0){spAddAllocBatches(pr.itemId,spStoreWh(st),_ba,
      "中央厨房配送",got);sent+=got}});
    sent=Math.round(sent*100)/100;
    pr.status="已配送";pr.deliveredQty=sent;
    pr.deliverAllocs=_dAllocs;
    toast("已配送各店共 "+sent+pr.unit)}}
  save();render();break}
 case "transfer-new":spModalTransfer();break;
 case "transfer-save":{
  var rows3=spReadRows();
  if(!rows3.length){toast("至少填一种货品和数量");break}
  if($("#tr-from").value===$("#tr-to").value){toast("调出和调入不能是同一个仓");break}
  sp.transfers.unshift({id:uid("tr"),
   no:"DB"+localToday().replace(/-/g,"")+String(sp.seq.tr++).padStart(2,"0"),
   fromWh:$("#tr-from").value,toWh:$("#tr-to").value,
   items:rows3,status:"待确认",t:localToday()+" "+nowT()});
  save();closeModal();spTab="transfer";render();toast("调拨单已提交");break}
 case "tr-cancel":{var trc=sp.transfers.filter(function(x){return x.id===v})[0];
  if(!trc){toast("调拨单不存在");break}
  /* T360 待确认直接取消(未动库存); 已调出撤销=调出量退回原仓; 已签收禁撤销 */
  if(trc.status==="待确认"){trc.status="已取消";save();render();
   toast("调拨单 "+trc.no+" 已取消");break}
  if(trc.status==="已调出"){
   var _tb=[];
   (trc.items||[]).forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,trc.fromWh,x.batchAlloc,
       "撤销调拨退回 "+trc.no,x.got);
     else spAddBatch(x.itemId,trc.fromWh,x.got,"","撤销调拨退回 "+trc.no);
     _tb.push(spItem(x.itemId).name+" "+x.got+spItem(x.itemId).unit)}});
   trc.status="已取消";save();render();
   toast("调拨已撤销"+(_tb.length?"，已退回 "+_tb.join("、"):""));break}
  toast("调拨单状态是「"+trc.status+"」，不能撤销");break}
 case "tr-out":case "tr-in":{
  var tr=sp.transfers.filter(function(x){return x.id===v})[0];
  if(!tr)break;
  if(!spGuard(tr,act==="tr-out"?"待确认":"已调出","调拨操作"))break;
  if(act==="tr-out"){
   var short2=[];
   tr.items.forEach(function(x){
    x.batchAlloc=[];
    var got=spConsume(x.itemId,tr.fromWh,x.qty,x.batchAlloc);
    x.got=got;if(got<x.qty)short2.push(spItem(x.itemId).name+" 只够 "+got)});
   tr.status="已调出";save();render();
   toast(short2.length?"已调出，缺货："+short2.join("；"):"已调出，等待签收")}
  else{
   tr.items.forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,tr.toWh,x.batchAlloc,"调拨 "+tr.no,x.got);
     else spAddBatch(x.itemId,tr.toWh,x.got,"","调拨 "+tr.no)}});
   tr.status="已签收";save();render();toast("调拨签收入库完成")}
  break}
 case "item-new":spModalItem();break;
 case "item-save":{
  var nm=($("#it-name").value||"").trim();
  if(!nm){toast("请填货品名称");break}
  var recipeText=(($("#it-recipe")||{}).value||"").trim(),recipeArr=[],recipeBad="";
  if(recipeText)recipeText.split(/[,，;；]/).forEach(function(part){
   if(!part.trim())return;
   var kv=part.split(/[:：]/),rn=(kv[0]||"").trim(),rq=parseFloat(kv[1])||0;
   var ri=sp.items.filter(function(x){return x.name===rn||x.id===rn})[0];
   if(!ri||rq<=0)recipeBad="配方「"+part.trim()+"」不对，格式如 干辣椒:1.5";
   else recipeArr.push({itemId:ri.id,qty:rq})});
  if(recipeBad){toast(recipeBad);break}
  if($("#it-semi").value==="1"&&!recipeArr.length){
   toast("半成品必须填配方（每单位用量），如 干辣椒:1.5,菜籽油:0.3");break}
  sp.items.push({id:uid("i"),name:nm,spec:$("#it-spec").value,recipe:recipeArr,
   unit:$("#it-unit").value||"件",cat:$("#it-cat").value,
   cold:$("#it-cold").value,shelfDays:parseInt($("#it-shelf").value,10)||30,
   warn:parseFloat($("#it-warn").value)||0,
   prices:[{supplierId:$("#it-supplier").value,
    price:parseFloat($("#it-price").value)||0}],
   semi:$("#it-semi").value==="1"});
  save();closeModal();render();toast("货品已保存");break}
 case "wh-new":spModalWh();break;
 case "wh-save":{
  var wn=($("#wh-name").value||"").trim();
  if(!wn){toast("请填仓库名称");break}
  var centralUse=($("#wh-central")||{}).value||"";
  if(centralUse)sp.warehouses.forEach(function(w){
   if(w.centralUse===centralUse)w.centralUse=""});
  sp.warehouses.push({id:uid("wh"),name:wn,kind:$("#wh-kind").value,
   store:$("#wh-store").value,centralUse:centralUse});
  save();closeModal();render();toast("仓库已建好");break}
 case "batch-scrap":{
  var bb=sp.batches.filter(function(b){return b.id===v})[0];
  if(!bb){toast("批次不存在");break}
  var bi=spItem(bb.itemId),operator="";
  try{operator=loginPersonName()||currentRoleName()}catch(e){}
  showModal("<h2>批次报损 · "+esc(bi.name)+"</h2>"
   +'<p class="muted">'+esc(spWh(bb.whId).name)+" · 现存 "+bb.qty+esc(bi.unit)
   +" · 生产 "+esc(bb.prodDate)+" · 到期 "+esc(bb.expDate)
   +(bb.supBatch?" · 供应商批次 "+esc(bb.supBatch):"")+"</p>"
   +'<div class="cx-form"><label class="f"><span>报损数量</span>'
   +'<input type="number" id="sc-qty" value="'+bb.qty+'" min="0" max="'+bb.qty+'" step="any"></label>'
   +'<label class="f"><span>报损原因</span><select id="sc-reason">'
   +"<option>过期</option><option>变质</option><option>破损</option><option>其他</option></select></label>"
   +'<label class="f"><span>说明</span><input id="sc-note" placeholder="报损说明"></label>'
   +'<label class="f"><span>操作人</span><input id="sc-by" value="'+esc(operator)+'"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="batch-scrap-save" data-v="'+bb.id+'">确认报损</button></div>',true);
  break}
 case "batch-scrap-save":{
  var bb2=sp.batches.filter(function(b){return b.id===v})[0];
  if(!bb2){toast("批次不存在，不能重复报损");break}
  var sq=parseFloat($("#sc-qty").value)||0;
  var sby=($("#sc-by").value||"").trim();
  if(sq<=0||sq>bb2.qty+0.001){toast("报损数量须大于0且不超过现存 "+bb2.qty);break}
  if(!sby){toast("请填操作人");break}
  var si=spItem(bb2.itemId);
  var up=bb2.unitPrice||0;
  if(!up){var pp=(si.prices||[]).filter(function(x){
    return x.supplierId===bb2.supplierId})[0]||spBestPrice(si);up=pp?pp.price:0}
  sp.scraps=sp.scraps||[];
  sp.scraps.unshift({id:uid("sc"),batchId:bb2.id,itemId:bb2.itemId,whId:bb2.whId,
   qty:sq,unit:si.unit,amount:Math.round(sq*up*100)/100,
   reason:$("#sc-reason").value,note:($("#sc-note").value||"").trim(),
   by:sby,t:localToday()+" "+nowT(),
   prodDate:bb2.prodDate,expDate:bb2.expDate,supBatch:bb2.supBatch||"",
   supplierId:bb2.supplierId||""});
  bb2.qty=Math.round((bb2.qty-sq)*100)/100;
  if(bb2.qty<=0)sp.batches=sp.batches.filter(function(b){return b.id!==v});
  save();closeModal();render();toast("报损已记录 "+sq+si.unit);break}
 case "supplier-new":spModalSupplier(null);break;
 case "supplier-edit":spModalSupplier(spSupplier(v));break;
 case "supplier-save":{
  var sn=($("#su-name").value||"").trim();
  if(!sn){toast("请填供应商名称");break}
  var su=v?spSupplier(v):{id:uid("sup"),qualStatus:"待审核"};
  su.name=sn;su.contact=$("#su-contact").value;su.phone=$("#su-phone").value;
  su.cat=$("#su-cat").value;su.license=$("#su-license").value;
  su.foodLic=$("#su-foodlic").value;su.licExpire=$("#su-expire").value;
  su.terms=parseInt($("#su-terms").value,10)||30;
  su.score={ontime:parseInt($("#su-ontime").value,10)||0,
   quality:parseInt($("#su-quality").value,10)||0,
   price:parseInt($("#su-price").value,10)||0,
   service:parseInt($("#su-service").value,10)||0};
  if(!v)sp.suppliers.push(su);
  save();closeModal();render();toast("供应商已保存");break}
 case "supplier-qual":{var su2=spSupplier(v);
  if(!su2.license||!su2.foodLic){toast("营业执照和食品经营许可证都要齐全才能审核通过");break}
  if(su2.licExpire<localToday()){toast("证照已过期，请先更新证照到期日");break}
  su2.qualStatus="已审核";save();render();toast("资质审核通过，可以采购");break}
 case "supplier-bill":spTab="finance";render();break;
 case "bill-gen":{
  var unbilled=sp.purchases.filter(function(p){
   return p.status==="已入库"&&!p.billed});
  if(!unbilled.length){toast("没有未对账的已入库采购单");break}
  var bySup={};
  unbilled.forEach(function(p){p.billed=true;
   if(!bySup[p.supplierId])bySup[p.supplierId]={amount:0,ids:[]};
   bySup[p.supplierId].amount+=p.total;bySup[p.supplierId].ids.push(p.id)});
  Object.keys(bySup).forEach(function(sid){
   sp.bills.unshift({id:uid("bl"),supplierId:sid,
    period:localToday().slice(0,7),amount:bySup[sid].amount,paid:0,
    invoice:"未开票",status:"待对账",t:localToday(),
    purchaseIds:bySup[sid].ids})});
  save();render();toast("对账单已生成，请确认对账");break}
 case "bill-confirm":case "bill-invoice":case "bill-pay":{
  var bl=sp.bills.filter(function(x){return x.id===v})[0];
  if(!bl)break;
  if(act==="bill-confirm"&&!spGuard(bl,"待对账","确认对账"))break;
  if(act==="bill-invoice"&&bl.invoice!=="未开票"){
   toast("发票已登记，不能重复登记");break}
  if(act==="bill-pay"&&(bl.status==="待对账"||bl.amount<=bl.paid)){
   toast("当前状态「"+bl.status+"」，不能付款");break}
  if(act==="bill-confirm"){bl.status="已对账";save();render();toast("对账已确认")}
  else if(act==="bill-invoice"){bl.invoice="已开票";save();render();toast("发票已登记")}
  else{
   showModal("<h2>付款 · "+esc(spSupplier(bl.supplierId).name)+"</h2>"
    +'<p class="muted">应付 '+money(bl.amount)+" · 已付 "+money(bl.paid)
    +" · 未付 "+money(bl.amount-bl.paid)+"</p>"
    +'<div class="cx-form"><label class="f"><span>付款金额</span>'
    +'<input type="number" id="pay-amt" value="'+(bl.amount-bl.paid)+'" min="0" step="any"></label>'
    +'<label class="f"><span>付款方式</span><select id="pay-method">'
    +"<option>银行转账</option><option>微信</option><option>支付宝</option><option>现金</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-sact="bill-pay-save" data-v="'+bl.id+'">确认付款</button></div>',true)}
  break}
 case "bill-pay-save":{
  var bl2=sp.bills.filter(function(x){return x.id===v})[0];
  if(!bl2||bl2.status==="待对账"||bl2.amount<=bl2.paid){
   toast("当前状态「"+((bl2&&bl2.status)||"不存在")+"」，不能重复付款");break}
  var amt=parseFloat($("#pay-amt").value)||0;
  if(amt<=0){toast("请填付款金额");break}
  if(amt>bl2.amount-bl2.paid+0.005){
   toast("付款金额超过未付 "+money(bl2.amount-bl2.paid)+"，请核对");break}
  bl2.paid+=amt;
  if(bl2.paid>=bl2.amount)bl2.status="已付款";
  sp.payments.unshift({id:uid("pay"),supplierId:bl2.supplierId,
   amount:amt,t:localToday()+" "+nowT(),method:$("#pay-method").value});
  save();closeModal();render();toast("付款已登记 "+money(amt));break}
 }});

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
function secEnsure(){
 if(!S.sec)S.sec={};
 var s=S.sec;
 if(!s.loginFails)s.loginFails={};
 if(!s.events)s.events=[];
 if(!s.role)s.role="集团总经理";
 if(s.autoLockMin===undefined)s.autoLockMin=0;
 if(s.pinHash===undefined)s.pinHash="";
 if(s.pinFails===undefined)s.pinFails=0;
 if(s.pinLockUntil===undefined)s.pinLockUntil=0;
 if(!s.perms){s.perms={};
  SEC_ROLES.forEach(function(r){s.perms[r]={};
   SEC_MODULES.forEach(function(m){
    s.perms[r][m[0]]=r==="集团总经理"||r==="店长"
     ?!(r==="店长"&&(m[0]==="system"||m[0]==="group"))
     :r==="收银"?["biz","fast","bills","members","chat","reserve"].indexOf(m[0])>=0
     :["biz","chat"].indexOf(m[0])>=0})})}
 return s}
function secEvent(kind,detail){
 var s=secEnsure();
 s.events.unshift({t:localToday()+" "+nowT(),kind:kind,detail:detail||""});
 s.events=s.events.slice(0,200);save()}
function secHash(text){
 if(window.crypto&&crypto.subtle&&crypto.subtle.digest){
  return crypto.subtle.digest("SHA-256",new TextEncoder().encode("pos-sec:"+text))
   .then(function(buf){return "s256:"+Array.prototype.map.call(
    new Uint8Array(buf),function(b){return b.toString(16).padStart(2,"0")}).join("")})}
 return Promise.resolve(pwLegacyHash("pos-group",text))}
function secLoginLocked(phone){
 var s=secEnsure(),f=s.loginFails[phone];
 return f&&f.lockUntil&&Date.now()<f.lockUntil?f:null}
function secLoginFail(phone){
 var s=secEnsure();
 var f=s.loginFails[phone]||{n:0,lockUntil:0};
 f.n++;var msg="密码不对（第 "+f.n+" 次）";
 if(f.n>=5){var mins=Math.min(30,5*Math.pow(2,f.n-5));
  f.lockUntil=Date.now()+mins*60000;
  msg="密码错误次数过多，账号已锁定 "+mins+" 分钟";
  secEvent("登录锁定",phone+" 连续失败 "+f.n+" 次，锁定 "+mins+" 分钟")}
 else secEvent("登录失败",phone+" 密码错误第 "+f.n+" 次");
 s.loginFails[phone]=f;save();toast(msg)}
function secLoginOk(phone){
 var s=secEnsure();delete s.loginFails[phone];save();
 secEvent("登录成功",phone)}
function secCan(viewKey){
 if((testMode||maintActive())&&!_rolePreview)return true;
 var s=secEnsure(),role=currentRoleName();
 if(role==="集团总经理")return true;
 if(_rolePreview&&["group","apply","boss"].indexOf(viewKey)>=0)return false;
 if((viewKey==="reports"||viewKey==="finance")
  &&(role==="服务员"||role==="收银"||role==="收银员"))return false;
 if(viewKey==="security")return role==="店长";
 if(viewKey==="remote")viewKey="service";
 if(viewKey==="home"||viewKey==="join")return true;
 if(viewKey==="apply")return !_rolePreview;
 var p=s.perms[role]||{};
 return p[viewKey]===true}
var SEC_SENSITIVE={"approve-yes":1,"approve-no":1,"gs-dissolve":1,"person-del":1,
 "task-del":1,"toggle-admin":1,"bill-pay-save":1,"pu-approve":1,"batch-scrap":1,
 "supplier-qual":1,"order-cancel":1};
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-cact],[data-sact]");if(!el)return;
 var act=el.getAttribute("data-cact")||el.getAttribute("data-sact");
 if(!SEC_SENSITIVE[act])return;
 var s=secEnsure(),now=Date.now();
 if(now<secSensBlockUntil){e.stopPropagation();e.preventDefault();
  toast("操作过于频繁，已临时拦截，请稍后再试");return}
 secSensTimes=secSensTimes.filter(function(t){return now-t<10000});
 secSensTimes.push(now);
 if(secSensTimes.length>6){secSensBlockUntil=now+60000;secSensTimes=[];
  secEvent("异常拦截","10 秒内连续敏感操作，已拦截 60 秒");
  e.stopPropagation();e.preventDefault();
  toast("检测到异常频繁操作，已拦截 60 秒");return}
 if(s.role==="服务员"||s.role==="收银"||s.role==="收银员"){
  secEvent("权限拦截",s.role+" 尝试敏感操作 "+act);
  e.stopPropagation();e.preventDefault();
  toast("当前身份「"+s.role+"」无权做这个操作，请店长或总经理处理");return}
 var hour=new Date().getHours();
 if(hour<5)secEvent("异常提醒","凌晨 "+hour+" 点敏感操作 "+act+"（"+s.role+"）");
},true);
window.addEventListener("error",function(e){
 try{secEvent("异常拦截","页面异常："+String(e.message||"").slice(0,120))}catch(x){}});
window.addEventListener("unhandledrejection",function(e){
 try{secEvent("异常拦截","异步异常："+String(e.reason&&e.reason.message||e.reason||"").slice(0,120))}catch(x){}});
function secLockScreen(){
 secLocked=true;
 try{if(window.dscjSession&&dscjSession.lock)dscjSession.lock()}catch(e){}
 var old=$("#secLock");if(old)old.remove();
 var div=document.createElement("div");div.id="secLock";
 div.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(16,17,21,.96);"
  +"display:flex;align-items:center;justify-content:center;padding:20px";
 div.innerHTML='<div class="cx-panel" style="padding:28px;max-width:380px;width:100%;text-align:center">'
  +'<div style="font-size:22px;font-weight:800;margin-bottom:6px">系统已锁定</div>'
  +'<p class="muted">输入锁屏密码解锁。连续输错 5 次将锁定 5 分钟。</p>'
  +'<input type="password" id="secPinInput" placeholder="锁屏密码" '
  +'style="width:100%;text-align:center;font-size:20px;margin:10px 0">'
  +'<div id="secPinMsg" class="muted" style="min-height:22px"></div>'
  +'<button class="btn pri big" id="secUnlockBtn" style="width:100%">解锁</button></div>';
 document.body.appendChild(div);
 var input=$("#secPinInput");input.focus();
 function tryUnlock(){
  var s=secEnsure();
  if(Date.now()<s.pinLockUntil){
   $("#secPinMsg").textContent="已锁定，请 "
    +Math.ceil((s.pinLockUntil-Date.now())/60000)+" 分钟后再试";return}
  secHash(input.value).then(function(h){
   if(h===s.pinHash){s.pinFails=0;save();secLocked=false;div.remove();
    secEvent("解锁","锁屏解锁成功");toast("已解锁");secArmIdle()}
   else{s.pinFails++;
    if(s.pinFails>=5){s.pinLockUntil=Date.now()+5*60000;s.pinFails=0;
     secEvent("登录锁定","锁屏密码连续输错，锁定 5 分钟");
     $("#secPinMsg").textContent="输错次数过多，已锁定 5 分钟"}
    else{$("#secPinMsg").textContent="密码不对（第 "+s.pinFails+" 次）";
     secEvent("登录失败","锁屏密码错误第 "+s.pinFails+" 次")}
    save();input.value="";input.focus()}})}
 $("#secUnlockBtn").addEventListener("click",tryUnlock);
 input.addEventListener("keydown",function(e){if(e.key==="Enter")tryUnlock()})}
function secArmIdle(){
 var s=secEnsure();
 if(secIdleTimer)clearTimeout(secIdleTimer);
 if(!s.autoLockMin||!s.pinHash)return;
 secIdleTimer=setTimeout(function(){
  if(!secLocked){secEvent("自动锁定","无操作 "+s.autoLockMin+" 分钟自动锁屏");
   secLockScreen()}},s.autoLockMin*60000)}
["click","keydown","touchstart"].forEach(function(ev){
 document.addEventListener(ev,function(){if(!secLocked)secArmIdle()},{passive:true})});
function secScore(){
 var s=secEnsure(),items=[];
 items.push(["设置锁屏密码",!!s.pinHash,"防他人趁离岗操作收银台"]);
 items.push(["开启自动锁定",s.autoLockMin>0,"无操作自动锁屏"]);
 items.push(["集团账号已设密码",(S.groups||[]).some(function(g){return g.pass}),
  "输错5次锁定"]);
 items.push(["权限已分级",true,"总经理/店长/收银/服务员分模块授权"]);
 items.push(["有备份快照",secSnapshots().length>0,"数据损坏可一键恢复"]);
 items.push(["加密备份",!!s.lastEncBackup,"AES 加密"]);
 var score=Math.round(items.filter(function(i){return i[1]}).length/items.length*100);
 return {score:score,items:items}}
function secSnapshots(){
 var k=testMode?"pcpos_test_snapshots":"pcpos_snapshots";
 if(_dbMode){try{var r=window.dscjDb.load(k);if(r&&r.ok&&r.payload)return JSON.parse(r.payload)||[]}catch(e){}}
 try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}}
function secSaveSnapshots(list){
 var k=testMode?"pcpos_test_snapshots":"pcpos_snapshots";
 if(_dbMode){try{var r=window.dscjDb.save(k,JSON.stringify(list),0,_writerId,true);if(r&&r.ok)return true}catch(e){}}
 try{localStorage.setItem(k,JSON.stringify(list));return true}
 catch(e){return false}}
function secTabsHtml(){
 var tabs=[["check","安全体检"],["lock","登录锁定"],["perm","权限校验"],
  ["crypto","数据加密与备份"],["events","异常拦截日志"]];
 return '<div class="cx-tabs">'+tabs.map(function(t){
  return '<button class="'+(secTab===t[0]?"on":"")+'" data-seact="tab" data-v="'+t[0]+'">'
   +t[1]+"</button>"}).join("")+"</div>"}
function vSecurity(){secEnsure();
 var h=secTabsHtml();
 if(secTab==="check")h+=secCheckHtml();
 else if(secTab==="lock")h+=secLockHtml();
 else if(secTab==="perm")h+=secPermHtml();
 else if(secTab==="crypto")h+=secCryptoHtml();
 else h+=secEventsHtml();
 return h}
function secCheckHtml(){
 var r=secScore(),s=secEnsure();
 return '<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">安全评分</div><div class="v">'+r.score+' 分</div><div class="s">'
  +(r.score>=80?"防护到位":r.score>=50?"还差几项，逐个补上":"尽快补齐下面项目")+'</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">当前身份</div><div class="v" style="font-size:21px;padding-top:5px">'
  +esc(s.role)+'</div><div class="s">身份切换只在管理员后台</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">异常事件</div><div class="v">'+s.events.length+'</div><div class="s">登录失败/拦截/异常都留痕</div></div></div>'
  +'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>防护项</th><th>状态</th><th>说明</th></tr>'
  +r.items.map(function(i){
   return "<tr><td><b>"+i[0]+"</b></td><td>"
    +(i[1]?'<span class="cx-st done">已开启</span>':'<span class="cx-st bad">未开启</span>')
    +'</td><td class="muted">'+i[2]+"</td></tr>"}).join("")
  +"</table></div></div>"}
function secLockHtml(){
 var s=secEnsure(),isGM=s.role==="集团总经理";
 var locks=Object.keys(s.loginFails).filter(function(k){
  return s.loginFails[k].lockUntil>Date.now()});
 return '<div class="cx-wrap" style="grid-template-columns:1fr 1fr">'
  +'<div class="cx-panel" style="padding:18px"><h3 style="margin:0 0 10px">锁屏密码</h3>'
  +(isGM?"":'<p class="muted">锁屏设置由集团总经理管理，当前身份不能修改。</p></div>'
    +'<div class="cx-panel" style="padding:18px;display:none">')
  +'<p class="muted">'+(s.pinHash?"已设置总经理/锁屏密码，修改或取消前需先输入当前密码。":"还没设置，设置后可手动/自动锁屏。")
  +'密码只存哈希，不存明文。</p>'
  +'<div class="cx-form">'
  +(s.pinHash?'<label class="f"><span>当前密码（验证后才能修改/取消）</span>'
    +'<input type="password" id="sec-pin-cur" autocomplete="current-password"></label>':"")
  +'<label class="f"><span>新锁屏密码（至少 4 位）</span>'
  +'<input type="password" id="sec-pin-new"></label>'
  +'<label class="f"><span>自动锁定</span><select id="sec-autolock">'
  +[[0,"不自动锁定"],[5,"5 分钟无操作"],[15,"15 分钟无操作"],[30,"30 分钟无操作"]]
   .map(function(o){return '<option value="'+o[0]+'"'
    +(s.autoLockMin===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap">'
  +'<button class="btn pri" data-seact="pin-save">保存锁屏设置</button>'
  +(s.pinHash?'<button class="btn" data-seact="lock-now">立即锁屏</button>'
    +'<button class="btn" data-seact="pin-clear">取消锁屏密码</button>':"")
  +"</div></div>"
  +'<div class="cx-panel" style="padding:18px"><h3 style="margin:0 0 10px">登录锁定</h3>'
  +'<p class="muted" style="line-height:1.8">集团账号登录：密码连续输错 5 次锁定 5 分钟，'
  +'再错锁定时间翻倍（最长 30 分钟）。锁屏密码输错 5 次锁定 5 分钟。'
  +'所有失败和锁定都记入异常日志。</p>'
  +(locks.length?locks.map(function(k){
     return '<div class="row" style="margin-bottom:8px"><span class="grow">'+esc(k)
      +' 已锁定</span><span class="cx-st bad">剩 '
      +Math.ceil((s.loginFails[k].lockUntil-Date.now())/60000)+' 分钟</span>'
      +(isGM?'<button class="btn" data-seact="unlock-acct" data-v="'+esc(k)+'">人工解锁</button>':"")+"</div>"}).join("")
   :'<div class="cx-empty" style="padding:16px">当前没有被锁定的账号</div>')
  +"</div></div>"}
function secPermHtml(){
 var s=secEnsure(),isGM=s.role==="集团总经理";
 return '<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<span><b>当前身份：</b></span>'
  +'<span class="cx-st done" style="font-size:14px;padding:6px 14px">'+esc(s.role)+'</span>'
  +'<span class="muted">没权限的模块进不去，敏感操作（审批/付款/删除/解散群）会被拦截。</span></div>'
  +(isGM?"":'<p class="muted">各身份的权限由集团总经理管理。</p>')
  +(isGM?'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>模块</th>'
  +SEC_ROLES.map(function(r){return "<th>"+r+"</th>"}).join("")+"</tr>"
  +SEC_MODULES.map(function(m){
   return "<tr><td><b>"+m[1]+"</b></td>"
    +SEC_ROLES.map(function(r){
      if(r==="集团总经理")return '<td><span class="cx-st done">全部</span></td>';
      var on=s.perms[r][m[0]];
      if(!isGM)return '<td>'+(on?'<span class="cx-st done">可进</span>'
       :'<span class="cx-st bad">禁止</span>')+"</td>";
      return '<td><button class="btn" data-seact="perm-toggle" data-v="'+r+'" data-m="'+m[0]+'">'
       +(on?'<span class="cx-st done">可进</span>':'<span class="cx-st bad">禁止</span>')
       +"</button></td>"}).join("")+"</tr>"}).join("")
  +"</table></div></div>":"")}
function secCryptoHtml(){
 var snaps=secSnapshots(),s=secEnsure();
 return '<div class="cx-wrap" style="grid-template-columns:1fr 1fr">'
  +'<div class="cx-panel" style="padding:18px"><h3 style="margin:0 0 10px">数据加密备份</h3>'
  +'<p class="muted" style="line-height:1.8">导出备份用 AES-256 加密（密码派生密钥），备份不含会员数据，'
  +'没有密码打不开；导入时自动解密并校验完整性，文件被改过会拦截。'
  +(s.lastEncBackup?"<br>上次加密备份："+esc(s.lastEncBackup):"")+'</p>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<button class="btn pri" data-seact="enc-export">加密导出备份</button>'
  +'<label class="btn">导入加密备份<input type="file" id="secEncFile" accept=".json" style="display:none"></label>'
  +"</div></div>"
  +'<div class="cx-panel" style="padding:18px"><h3 style="margin:0 0 10px">备份快照恢复</h3>'
  +'<p class="muted">在本机保留最近 5 份数据快照，误删误改可一键恢复到快照时点。</p>'
  +'<button class="btn pri" data-seact="snap-create" style="margin-bottom:12px">立即创建快照</button>'
  +(snaps.length?snaps.map(function(sn,i){
     return '<div class="row" style="margin-bottom:9px;flex-wrap:wrap"><span class="grow"><b>'
      +esc(sn.t)+'</b> <span class="muted">'+Math.round(sn.data.length/1024)+' KB</span></span>'
      +'<button class="btn" data-seact="snap-restore" data-v="'+i+'">恢复</button>'
      +'<button class="btn" data-seact="snap-del" data-v="'+i+'">删除</button></div>'}).join("")
   :'<div class="cx-empty" style="padding:14px">暂无快照</div>')
  +"</div></div>"}
function secEventsHtml(){
 var s=secEnsure();
 return '<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn" data-seact="events-clear">清空日志</button>'
  +'<span class="muted">登录失败、锁定、权限拦截、异常操作、页面异常都在这里留痕。</span></div>'
  +'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>时间</th><th>类型</th><th>详情</th></tr>'
  +(s.events.length?s.events.map(function(e){
    var cls=e.kind.indexOf("锁定")>=0||e.kind.indexOf("拦截")>=0?"bad"
     :e.kind.indexOf("成功")>=0||e.kind==="解锁"?"done":"wait";
    return "<tr><td>"+esc(e.t)+'</td><td><span class="cx-st '+cls+'">'+esc(e.kind)
     +'</span></td><td class="muted">'+esc(e.detail)+"</td></tr>"}).join("")
   :'<tr><td colspan="3" class="cx-empty">暂无异常事件</td></tr>')
  +"</table></div></div>"}
/* ---------- 总经理密码校验：改/取消锁屏密码前验证 ---------- */
function secPinCheck(pass,ok){
 var s=secEnsure();
 if(Date.now()<s.pinLockUntil){
  toast("密码已锁定，请 "+Math.ceil((s.pinLockUntil-Date.now())/60000)+" 分钟后再试");return}
 secHash(pass||"").then(function(h){
  if(h===s.pinHash){s.pinFails=0;save();ok()}
  else{s.pinFails++;
   if(s.pinFails>=5){s.pinLockUntil=Date.now()+5*60000;s.pinFails=0;
    secEvent("登录锁定","总经理密码连续输错，锁定 5 分钟");
    toast("输错次数过多，已锁定 5 分钟")}
   else{secEvent("登录失败","总经理密码错误第 "+s.pinFails+" 次");
    toast("总经理密码不对（第 "+s.pinFails+" 次）")}
   save()}})}
/* ---------- AES 加密备份 ---------- */
function secKeyFromPass(pass,salt){
 return crypto.subtle.importKey("raw",new TextEncoder().encode(pass),
  "PBKDF2",false,["deriveKey"]).then(function(base){
  return crypto.subtle.deriveKey(
   {name:"PBKDF2",salt:salt,iterations:120000,hash:"SHA-256"},
   base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])})}
function secB64(buf){var bytes=new Uint8Array(buf),bin="";
 bytes.forEach(function(b){bin+=String.fromCharCode(b)});return btoa(bin)}
function secUnb64(str){var bin=atob(str),bytes=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return bytes}
function secEncExport(pass){
 if(!window.crypto||!crypto.subtle){toast("当前浏览器不支持加密，请用普通导出备份");return}
 var salt=crypto.getRandomValues(new Uint8Array(16));
 var iv=crypto.getRandomValues(new Uint8Array(12));
 var plain=JSON.stringify(backupPayload("encrypted"));
 secHash(plain).then(function(checksum){
  return secKeyFromPass(pass,salt).then(function(key){
   return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,
    new TextEncoder().encode(plain))}).then(function(cipher){
   var out={enc:1,app:"点石成金",t:localToday()+" "+nowT(),checksum:checksum,
    salt:secB64(salt),iv:secB64(iv),data:secB64(cipher)};
   download(S.store.name+"-加密备份-不含会员.json",JSON.stringify(out,null,2),
    "application/json");
   var s=secEnsure();s.lastEncBackup=out.t;save();
   secEvent("加密备份","已导出 AES 加密备份");
   closeModal();render();toast("加密备份已导出（不含会员数据），记住密码")})})
 .catch(function(){toast("加密失败，请重试")})}
function secEncImport(file,pass){
 var r=new FileReader();
 r.onload=function(){
  var obj;try{obj=JSON.parse(r.result)}catch(e){toast("备份文件格式不对");return}
  if(!obj.enc){toast("这不是加密备份文件");return}
  secKeyFromPass(pass,secUnb64(obj.salt)).then(function(key){
   return crypto.subtle.decrypt({name:"AES-GCM",iv:secUnb64(obj.iv)},key,
    secUnb64(obj.data))}).then(function(buf){
   var plain=new TextDecoder().decode(buf);
   return secHash(plain).then(function(checksum){
    if(obj.checksum&&checksum!==obj.checksum){
     secEvent("异常拦截","加密备份完整性校验失败，疑似被篡改，已拦截恢复");
     toast("备份文件完整性校验失败，已拦截恢复");return}
    var _ep=JSON.parse(plain);_ep._noChecksumConfirmed=true; /* AES-GCM+外层校验已验完整性 */
    if(!confirm("恢复加密备份？当前数据会被覆盖。\n注意：备份不含会员，会员恢复0人，本机会员原样保留；新电脑会员为空需另行导入。")){
     toast("已取消恢复，本机数据没动");return}
    if(!applyImportedBackup(_ep)){
     toast("备份文件不对，导入失败");return}
    flushSaveDone().then(function(_ok){closeModal();render();
     if(_ok){secEvent("备份恢复","加密备份恢复成功（不含会员，本机会员保留）");
      toast("加密备份恢复成功，会员数据保留本机")}
     else toast("加密备份已解密但未保存成功，按顶部横幅处理后再营业")})})})
  .catch(function(){
   secEvent("异常拦截","加密备份解密失败（密码错误或文件损坏）");
   toast("解密失败：密码不对或文件损坏")})};
 r.readAsText(file)}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-seact]");if(!el)return;
 var act=el.getAttribute("data-seact"),v=el.getAttribute("data-v"),s=secEnsure();
 if(act!=="tab"&&act!=="lock-now"&&s.role!=="集团总经理"&&s.role!=="店长"){
  toast("当前职务没有安全防护权限");return}
 switch(act){
 case "tab":secTab=v;render();break;
 case "pin-save":{
  if(s.role!=="集团总经理"){toast("只有集团总经理能设置锁屏密码");break}
  var pin=($("#sec-pin-new").value||"").trim();
  var autoMin=parseInt($("#sec-autolock").value,10)||0;
  if(pin&&pin.length<4){toast("锁屏密码至少 4 位");break}
  var applyPin=function(){
   s.autoLockMin=autoMin;
   if(pin){secHash(pin).then(function(h){s.pinHash=h;save();secArmIdle();render();
     secEvent("安全设置","总经理/锁屏密码已设置");toast("锁屏设置已保存")})}
   else{save();secArmIdle();render();toast("自动锁定设置已保存")}};
  if(s.pinHash)secPinCheck(($("#sec-pin-cur")||{}).value||"",applyPin);
  else applyPin();
  break}
 case "pin-clear":
  if(s.role!=="集团总经理"){toast("只有集团总经理能取消锁屏密码");break}
  if(!s.pinHash)break;
  secPinCheck(($("#sec-pin-cur")||{}).value||"",function(){
   s.pinHash="";s.autoLockMin=0;save();render();
   secEvent("安全设置","总经理/锁屏密码已取消");
   toast("已取消锁屏密码")});
  break;
 case "lock-now":secLockScreen();break;
 case "unlock-acct":
  if(s.role!=="集团总经理"){toast("只有集团总经理能人工解锁");break}
  delete s.loginFails[v];save();render();
  secEvent("人工解锁",v);toast("账号已解锁");break;
 case "perm-toggle":{
  if(s.role!=="集团总经理"){
   secEvent("权限拦截",s.role+" 尝试调整权限表");
   toast("只有集团总经理能调整权限");break}
  var m=el.getAttribute("data-m");
  s.perms[v][m]=!s.perms[v][m];save();render();
  toast(v+" · "+m+" 已"+(s.perms[v][m]?"允许":"禁止"));break}
 case "enc-export":
  showModal("<h2>加密导出备份</h2>"
   +'<p class="muted">设置备份密码，恢复时需要输入。密码忘了备份就打不开，请记牢。</p>'
   +'<div class="cx-form"><label class="f"><span>备份密码（至少 6 位）</span>'
   +'<input type="password" id="enc-pass"></label>'
   +'<label class="f"><span>再输一次</span><input type="password" id="enc-pass2"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="enc-export-go">加密导出</button></div>',true);
  break;
 case "enc-export-go":{
  var p1=$("#enc-pass").value,p2=$("#enc-pass2").value;
  if(p1.length<6){toast("备份密码至少 6 位");break}
  if(p1!==p2){toast("两次密码不一致");break}
  secEncExport(p1);break}
 case "snap-create":{
  var snaps=secSnapshots();
  snaps.unshift({t:localToday()+" "+nowT(),data:JSON.stringify(S)});
  snaps=snaps.slice(0,5);
  if(secSaveSnapshots(snaps)){secEvent("备份快照","已创建数据快照");
   render();toast("快照已创建")}
  else toast("本机空间不足，快照创建失败");
  break}
 case "snap-restore":{
  var sn=secSnapshots()[parseInt(v,10)];if(!sn)break;
  showModal("<h2>恢复快照</h2><p class=\"muted\">恢复到 "+esc(sn.t)
   +" 的数据，当前数据会被覆盖。建议先创建一份当前快照。</p>"
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="snap-restore-go" data-v="'+v+'">确认恢复</button></div>',true);
  break}
 case "snap-restore-go":{
  var sn2=secSnapshots()[parseInt(v,10)];if(!sn2)break;
  try{S=JSON.parse(sn2.data)}catch(e2){toast("快照损坏，恢复失败");break}
  _forceSaveOnce=true;
  flushSaveDone().then(function(_ok){closeModal();render();
   if(_ok){secEvent("备份恢复","已恢复快照 "+sn2.t);toast("已恢复到 "+sn2.t)}
   else toast("快照已载入但未保存成功，按顶部横幅处理后再营业")});
  break}
 case "snap-del":{
  var snaps2=secSnapshots();snaps2.splice(parseInt(v,10),1);
  secSaveSnapshots(snaps2);render();toast("快照已删除");break}
 case "events-clear":s.events=[];save();render();toast("日志已清空");break;
 }});
document.addEventListener("change",function(e){
 if(e.target.id==="secEncFile"&&e.target.files[0]){
  var file=e.target.files[0];
  showModal("<h2>导入加密备份</h2>"
   +'<p class="muted">输入导出时设置的备份密码，解密并校验完整性后恢复。</p>'
   +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>备份密码</span>'
   +'<input type="password" id="enc-imp-pass"></label>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" id="encImpGo">解密恢复</button></div>',true);
  $("#encImpGo").addEventListener("click",function(){
   secEncImport(file,$("#enc-imp-pass").value)})}});

try{secEnsure();secArmIdle()}catch(e){}
/* 长页面一键到顶/到底 */
(function(){
 var nav=document.getElementById("scrollNav");if(!nav)return;
 var topBtn=document.getElementById("scrollTopBtn"),
     botBtn=document.getElementById("scrollBottomBtn");
 function maxY(){return Math.max(0,
  document.documentElement.scrollHeight-window.innerHeight)}
 function syncScrollNav(){
  var mask=document.getElementById("mask");
  var modalOpen=!!(mask&&mask.classList.contains("show"));
  nav.classList.toggle("show",maxY()>420&&!modalOpen);
  topBtn.classList.toggle("dim",window.scrollY<=4);
  botBtn.classList.toggle("dim",window.scrollY>=maxY()-4)}
 topBtn.addEventListener("click",function(){
  viewTop();syncScrollNav()});
 botBtn.addEventListener("click",function(){
  window.scrollTo(0,document.documentElement.scrollHeight);syncScrollNav()});
 window.addEventListener("scroll",syncScrollNav,{passive:true});
 window.addEventListener("resize",syncScrollNav);
 setInterval(syncScrollNav,700);syncScrollNav()})();
/* 四家对比补全：茶位/时价/拼桌/订金/巡店/缴款/证件到期/质检/食品安全/供应商评价/换货/计件薪酬/账龄/负债/ABC菜单工程/智能订货/等位预估超时送券/超时提醒/权限额度/区域可售/做法加料沽清/自助餐计时 */
(function(){
function G(){if(!S.gap)S.gap={};var g=S.gap;
 g.cfg=g.cfg||{teaOn:false,teaPrice:3,seasoningOn:false,seasoningPrice:10,marketPriceNote:"",waitEstPer:8,waitTimeoutMin:30,waitTimeoutCoupon:"",tableTimeoutMin:120,dishTimeoutMin:20,buffetPrice:98,buffetMinutes:120,buffetOverPer30:20};
 ["deposits","patrols","cashins","certs","qc","foodsafe","supEval","exchanges","piece","shareTables","methodSoldout"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.limits=g.limits||{};g.areaDish=g.areaDish||{};return g}
var gapTab="cfg";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(cells){return "<tr>"+cells.map(function(c){return "<td>"+c+"</td>"}).join("")+"</tr>"}
function tbl(head,rows){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+head.map(function(h){return "<th>"+h+"</th>"}).join("")+"</tr></thead><tbody>"+(rows||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function delBtn(k,i){return '<button class="btn mini danger" data-gapact="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type,val){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" value="'+esc(val==null?"":val)+'" style="min-height:44px">'}
function gapHtml(only){
 var g=G(),c=g.cfg;
 var tabs=[["cfg","茶位·调料·时价·自助餐"],["deposit","预订订金"],["patrol","巡店"],["cashin","缴款"],["cert","证件到期"],["qc","质检·食品安全"],["sup","供应商评价"],["exch","换货"],["piece","计件薪酬"],["fin","账龄·负债"],["abc","ABC菜单工程"],["reorder","智能订货"],["wait","等位·超时提醒"],["limit","权限额度"],["area","区域可售·做法沽清"]];
 var _only=only&&only.length?only:null,_savedTab=gapTab;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(gapTab)<0)gapTab=_only[0]}var h='<div class="card" id="gapPanel'+(_only?"-"+gapTab:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"经营补全")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(gapTab===t[0]?" pri":"")+'" data-gapact="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(gapTab==="cfg"){
  h+='<div class="row" style="flex-wrap:wrap;gap:10px;align-items:end">'
   +'<label>茶位费/人<input id="gap-tea" type="number" value="'+c.teaPrice+'"></label>'
   +'<label><input id="gap-teaon" type="checkbox" '+(c.teaOn?"checked":"")+'> 开台按人数收茶位费</label>'
   +'<label>调料费/人<input id="gap-seasoning" type="number" value="'+(c.seasoningPrice==null?10:c.seasoningPrice)+'"></label>'
   +'<label><input id="gap-seasoningon" type="checkbox" '+(c.seasoningOn?"checked":"")+'> 开台按人数收调料费（改人数自动同步）</label>'
   +'<label>自助餐价/人<input id="gap-buf" type="number" value="'+c.buffetPrice+'"></label>'
   +'<label>自助餐限时(分钟)<input id="gap-bufmin" type="number" value="'+c.buffetMinutes+'"></label>'
   +'<label>超时每30分钟加收<input id="gap-bufover" type="number" value="'+c.buffetOverPer30+'"></label>'
   +'<button class="btn pri big" data-gapact="cfg-save">保存</button></div>'
   +'<p class="muted">时价菜：在菜品设置把菜名标注「时价」，点菜时按当日价改价；下方登记当日时价。</p>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-mp-name","时价菜名")+inp("gap-mp-price","今日价","number")+'<button class="btn pri" data-gapact="mp-add">登记时价</button></div>'
   +tbl(["菜名","今日价","日期",""],(g.marketPrices||[]).map(function(x,i){return row([esc(x.name),""+x.price,esc(x.date),delBtn("marketPrices",i)])}).join(""));
 }
 else if(gapTab==="deposit"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-d-name","预订人")+inp("gap-d-phone","手机号")+inp("gap-d-amt","订金","number")+inp("gap-d-date","日期","date")
   +'<select id="gap-d-st"><option>已收</option><option>已抵扣</option><option>已退</option><option>没收</option></select><button class="btn pri" data-gapact="add" data-k="deposits">登记订金</button></div>'
   +tbl(["预订人","手机号","订金","日期","状态",""],g.deposits.map(function(x,i){return row([esc(x.name),esc(maskPhone(x.phone)),""+x.amt,esc(x.date),esc(x.st),delBtn("deposits",i)])}).join(""))
   +'<p>未抵扣订金合计 '+g.deposits.filter(function(x){return x.st==="已收"}).reduce(function(a,x){return a+(+x.amt||0)},0).toFixed(2)+'</p>';
 }
 else if(gapTab==="patrol"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-p-store","门店")+inp("gap-p-by","巡店人")+inp("gap-p-score","评分0-100","number")+inp("gap-p-note","问题/整改")
   +'<button class="btn pri" data-gapact="add" data-k="patrols">登记巡店</button></div>'
   +tbl(["日期","门店","巡店人","评分","问题/整改",""],g.patrols.map(function(x,i){return row([esc(x.date),esc(x.store),esc(x.by),x.score,esc(x.note),delBtn("patrols",i)])}).join(""));
 }
 else if(gapTab==="cashin"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-ci-by","缴款人")+inp("gap-ci-amt","缴款金额","number")+inp("gap-ci-note","班次/备注")
   +'<button class="btn pri" data-gapact="add" data-k="cashins">登记缴款</button></div>'
   +tbl(["时间","缴款人","金额","备注",""],g.cashins.map(function(x,i){return row([esc(x.date),esc(x.by),""+x.amt,esc(x.note),delBtn("cashins",i)])}).join(""))
   +'<p>缴款合计 '+g.cashins.reduce(function(a,x){return a+(+x.amt||0)},0).toFixed(2)+'</p>';
 }
 else if(gapTab==="cert"){
  var today=new Date();today.setHours(0,0,0,0);
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-ct-name","员工")+ '<select id="gap-ct-type"><option>健康证</option><option>劳动合同</option><option>身份证</option><option>食品经营许可证</option><option>营业执照</option></select>'
   +inp("gap-ct-exp","到期日","date")+'<button class="btn pri" data-gapact="add" data-k="certs">登记</button></div>'
   +tbl(["员工/证照","类型","到期日","剩余天数",""],g.certs.map(function(x,i){
     var d=Math.round((new Date(x.exp)-today)/864e5);
     return row([esc(x.name),esc(x.type),esc(x.exp),'<b style="color:'+(d<0?"red":d<=30?"#c47f00":"inherit")+'">'+d+'</b>',delBtn("certs",i)])}).join(""));
 }
 else if(gapTab==="qc"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="gap-q-type"><option>质检单</option><option>食品留样</option><option>消毒记录</option><option>晨检</option></select>'
   +inp("gap-q-item","菜品/区域")+inp("gap-q-by","检查人")+inp("gap-q-note","结果/问题")+'<button class="btn pri" data-gapact="add" data-k="qc">登记</button></div>'
   +tbl(["时间","类型","菜品/区域","检查人","结果",""],g.qc.map(function(x,i){return row([esc(x.date),esc(x.type),esc(x.item),esc(x.by),esc(x.note),delBtn("qc",i)])}).join(""));
 }
 else if(gapTab==="sup"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-s-name","供应商")+inp("gap-s-score","评分0-100","number")+inp("gap-s-note","评价")
   +'<button class="btn pri" data-gapact="add" data-k="supEval">登记评价</button></div>'
   +tbl(["供应商","评分","评价","日期",""],g.supEval.map(function(x,i){return row([esc(x.name),x.score,esc(x.note),esc(x.date),delBtn("supEval",i)])}).join(""));
 }
 else if(gapTab==="exch"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-e-old","原菜品/商品")+inp("gap-e-new","换成")+inp("gap-e-diff","差价(正补负退)","number")+inp("gap-e-note","原因")
   +'<button class="btn pri" data-gapact="add" data-k="exchanges">登记换货</button></div>'
   +tbl(["时间","原商品","换成","差价","原因",""],g.exchanges.map(function(x,i){return row([esc(x.date),esc(x.old),esc(x.nw),""+x.diff,esc(x.note),delBtn("exchanges",i)])}).join(""));
 }
 else if(gapTab==="piece"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-pc-name","员工")+inp("gap-pc-qty","件数/道数","number")+inp("gap-pc-rate","每件提成","number")
   +'<button class="btn pri" data-gapact="add" data-k="piece">计算登记</button></div>'
   +tbl(["员工","件数","每件","应发提成","日期",""],g.piece.map(function(x,i){return row([esc(x.name),x.qty,""+x.rate,""+(x.qty*x.rate).toFixed(2),esc(x.date),delBtn("piece",i)])}).join(""))
   +'<p>提成合计 '+g.piece.reduce(function(a,x){return a+x.qty*x.rate},0).toFixed(2)+'</p>';
 }
 else if(gapTab==="fin"){
  var now=Date.now(),buckets=[0,0,0,0];
  (S.bills||[]).forEach(function(b){
   var txt=JSON.stringify(b);
   if(txt.indexOf("挂账")<0)return;
   var amt=+(b.total||b.amount||b.payable||0)||0;
   var t=new Date(b.date||b.time||b.createdAt||now).getTime();
   var d=(now-t)/864e5;
   buckets[d<=30?0:d<=60?1:d<=90?2:3]+=amt});
  var bal=(S.members||[]).reduce(function(a,m){return a+(+m.balance||0)},0);
  var pts=(S.members||[]).reduce(function(a,m){return a+(+m.points||0)},0);
  var cpn=(S.coupons||[]).reduce(function(a,x){return a+(+x.stock||0)*(+x.amount||0)},0);
  h+=tbl(["项目","金额"],row(["挂账账龄 0-30天",""+buckets[0].toFixed(2)])+row(["挂账账龄 31-60天",""+buckets[1].toFixed(2)])
   +row(["挂账账龄 61-90天",""+buckets[2].toFixed(2)])+row(["挂账账龄 90天以上",""+buckets[3].toFixed(2)])
   +row(["储值负债（含赠送）",""+bal.toFixed(2)])+row(["积分负债（分）",pts])+row(["未发券面值上限",""+cpn.toFixed(2)]));
 }
 else if(gapTab==="abc"){
  var sales={};
  (S.bills||[]).forEach(function(b){(b.items||b.dishes||[]).forEach(function(it){
   var n=it.name||"";if(!n)return;sales[n]=sales[n]||{qty:0,amt:0};
   sales[n].qty+=+it.qty||1;sales[n].amt+=(+it.price||0)*(+it.qty||1)})});
  var arr=Object.keys(sales).map(function(n){return{name:n,qty:sales[n].qty,amt:sales[n].amt}}).sort(function(a,b){return b.amt-a.amt});
  var tot=arr.reduce(function(a,x){return a+x.amt},0)||1,acc=0;
  h+=tbl(["菜品","销量","销售额","占比","ABC"],arr.slice(0,50).map(function(x){
   acc+=x.amt;var r=acc/tot;return row([esc(x.name),x.qty,""+x.amt.toFixed(2),(x.amt/tot*100).toFixed(1)+"%",r<=0.7?"A":r<=0.9?"B":"C"])}).join(""));
 }
 else if(gapTab==="reorder"){
  var inv=S.inventory||S.stockItems||[];
  h+=tbl(["原料","库存","预警线","建议订货"],inv.filter(function(x){return (+x.qty||0)<=(+x.warn||0)*2}).map(function(x){
   return row([esc(x.name),(+x.qty||0)+esc(x.unit||""),x.warn||0,Math.max(0,(+x.warn||0)*3-(+x.qty||0))+esc(x.unit||"")])}).join(""));
 }
 else if(gapTab==="wait"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +'<label>每桌预估等位(分钟)<input id="gap-w-est" type="number" value="'+c.waitEstPer+'"></label>'
   +'<label>等位超时(分钟)<input id="gap-w-to" type="number" value="'+c.waitTimeoutMin+'"></label>'
   +'<label>超时送券<input id="gap-w-cpn" value="'+esc(c.waitTimeoutCoupon)+'" placeholder="券名"></label>'
   +'<label>桌台超时提醒(分钟)<input id="gap-t-to" type="number" value="'+c.tableTimeoutMin+'"></label>'
   +'<label>菜品超时提醒(分钟)<input id="gap-dish-to" type="number" value="'+c.dishTimeoutMin+'"></label>'
   +'<button class="btn pri big" data-gapact="wait-save">保存</button></div>'
   +'<p>当前等位 '+(S.queue||[]).length+' 桌，预估约 '+((S.queue||[]).length*c.waitEstPer)+' 分钟</p>';
 }
 else if(gapTab==="limit"){
  var roles=["店长","收银","服务员","后厨","库管","财务","销售经理"];
  h+=tbl(["角色","最大免除","最低折扣%（80=8折）","折扣金额上限/单","抹零上限/单","赠菜上限","退菜上限"],roles.map(function(r){
   var L=g.limits[r]||g.limits[r==="收银"?"收银员":r==="后厨"?"厨师长":r]||{};
   return row([r,'<input id="gap-lim-'+r+'-free" type="number" value="'+(L.free||"")+'">',
    '<input id="gap-lim-'+r+'-disc" type="number" placeholder="空=不限" value="'+(L.disc||"")+'">',
    '<input id="gap-lim-'+r+'-discamt" type="number" placeholder="空=不限" value="'+(L.discAmt||"")+'">',
    '<input id="gap-lim-'+r+'-round" type="number" placeholder="0=不许抹零" value="'+(L.round!=null?L.round:"")+'">',
    '<input id="gap-lim-'+r+'-gift" type="number" value="'+(L.gift||"")+'">',
    '<input id="gap-lim-'+r+'-ret" type="number" value="'+(L.ret||"")+'">'])}).join(""))
   +'<button class="btn pri big" data-gapact="limit-save">保存额度</button>';
 }
 else if(gapTab==="area"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><label>区域<select id="gap-a-area">'+(S.areas||[]).map(function(a){return "<option>"+esc(a)+"</option>"}).join("")+"</select></label>"
   +pickChecks("gap-a-dishes","可售菜品",(S.dishes||[]).map(function(d){return d.name}),"",true)
   +'<button class="btn pri" data-gapact="area-add">保存区域可售</button></div>'
   +tbl(["区域","可售菜品"],Object.keys(g.areaDish).map(function(a){return row([esc(a),esc(g.areaDish[a])])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("gap-m-name","做法/加料名")
   +'<button class="btn pri" data-gapact="method-add">做法/加料沽清</button></div>'
   +tbl(["做法/加料","状态",""],g.methodSoldout.map(function(x,i){return row([esc(x),"已沽清",delBtn("methodSoldout",i)])}).join(""));
 }
 var _out=h+"</div>";gapTab=_savedTab;return _out;
}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-gapact]");if(!el)return;
 e.stopPropagation();var act=el.getAttribute("data-gapact"),g=G(),today=new Date().toISOString().slice(0,10);
 if(act==="tab"){gapTab=el.getAttribute("data-v");render();return}
 if(act==="del"){var k=el.getAttribute("data-k");g[k].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="cfg-save"){g.cfg.teaPrice=gn("gap-tea");g.cfg.teaOn=document.getElementById("gap-teaon").checked;
   g.cfg.seasoningPrice=gn("gap-seasoning");g.cfg.seasoningOn=document.getElementById("gap-seasoningon").checked;
  g.cfg.buffetPrice=gn("gap-buf");g.cfg.buffetMinutes=gn("gap-bufmin");g.cfg.buffetOverPer30=gn("gap-bufover");save();toast("已保存");return}
 if(act==="mp-add"){if(!gv("gap-mp-name"))return toast("填菜名");
  g.marketPrices=g.marketPrices||[];g.marketPrices.unshift({name:gv("gap-mp-name"),price:gn("gap-mp-price"),date:today});save();render();return}
 if(act==="wait-save"){g.cfg.waitEstPer=gn("gap-w-est");g.cfg.waitTimeoutMin=gn("gap-w-to");
  g.cfg.waitTimeoutCoupon=gv("gap-w-cpn");g.cfg.tableTimeoutMin=gn("gap-t-to");g.cfg.dishTimeoutMin=gn("gap-dish-to");save();toast("已保存");render();return}
 if(act==="limit-save"){["店长","收银","服务员","后厨","库管","财务","销售经理"].forEach(function(r){
  var _rv=document.getElementById("gap-lim-"+r+"-round");
  g.limits[r]={free:gn("gap-lim-"+r+"-free"),disc:gn("gap-lim-"+r+"-disc"),
   discAmt:gn("gap-lim-"+r+"-discamt"),
   round:(_rv&&_rv.value.trim()!=="")?gn("gap-lim-"+r+"-round"):null,
   gift:gn("gap-lim-"+r+"-gift"),ret:gn("gap-lim-"+r+"-ret")}});save();toast("额度已保存，结账折扣/抹零按此拦截");return}
 if(act==="area-add"){if(!gv("gap-a-area"))return toast("填区域");g.areaDish[gv("gap-a-area")]=gv("gap-a-dishes");save();render();return}
 if(act==="method-add"){if(!gv("gap-m-name"))return toast("填做法/加料");g.methodSoldout.unshift(gv("gap-m-name"));save();render();return}
 if(act==="add"){var kk=el.getAttribute("data-k"),rec={date:today};
  if(kk==="deposits")rec={name:gv("gap-d-name"),phone:gv("gap-d-phone"),amt:gn("gap-d-amt"),date:gv("gap-d-date")||today,st:gv("gap-d-st")};
  else if(kk==="patrols")rec={date:today,store:gv("gap-p-store"),by:gv("gap-p-by"),score:gn("gap-p-score"),note:gv("gap-p-note")};
  else if(kk==="cashins")rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),by:gv("gap-ci-by"),amt:gn("gap-ci-amt"),note:gv("gap-ci-note")};
  else if(kk==="certs")rec={name:gv("gap-ct-name"),type:gv("gap-ct-type"),exp:gv("gap-ct-exp")};
  else if(kk==="qc")rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),type:gv("gap-q-type"),item:gv("gap-q-item"),by:gv("gap-q-by"),note:gv("gap-q-note")};
  else if(kk==="supEval")rec={date:today,name:gv("gap-s-name"),score:gn("gap-s-score"),note:gv("gap-s-note")};
  else if(kk==="exchanges")rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),old:gv("gap-e-old"),nw:gv("gap-e-new"),diff:gn("gap-e-diff"),note:gv("gap-e-note")};
  else if(kk==="piece")rec={date:today,name:gv("gap-pc-name"),qty:gn("gap-pc-qty"),rate:gn("gap-pc-rate")};
  else if(kk==="shareTables")rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),table:gv("gap-sh-table"),party:gv("gap-sh-party"),note:gv("gap-sh-note")};
  g[kk].unshift(rec);save();render();toast("已登记");return}
},true);
var _gapRender=render;
render=function(){_gapRender();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={cfg:"store",deposit:"reserve",patrol:"group",cashin:"finance",cert:"store",qc:"stock",sup:"stock",exch:"bills",piece:"people",fin:"finance",abc:"",reorder:"stock",wait:"call",limit:"security",area:"store",share:"biz"};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){if(k==="exch"&&!(typeof isRetailMode==="function"&&isRetailMode()))return;if(view==="reserve"&&k==="deposit"&&typeof salesMgrLockedMe==="function"&&salesMgrLockedMe())return;if(view==="reserve"&&k==="deposit"&&(window._resGroupOpen||"日常预订")!=="客户管理")return;
   if(view==="stock"&&({qc:"库存管理",sup:"采购管理",reorder:"采购管理"})[k]
    &&window.stockCatNow&&stockCatNow()!==({qc:"库存管理",sup:"采购管理",reorder:"采购管理"})[k])return;if(_map[k]===view&&!document.getElementById("gapPanel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",gapHtml([k]));else v.insertAdjacentHTML("beforeend",gapHtml([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();

/* 手册细功能补全+界面优化：银豹/二维火/客如云/奥琦玮/思迅手册对照 */
(function(){
var css=document.createElement("style");css.textContent=
".orderwrap{grid-template-columns:1fr 420px!important;gap:16px}"
+".order-side,.card.cart{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto}"
+".cats{position:sticky;top:0;z-index:5;background:var(--bg,#fff);padding:10px 0}"
+".cats button{min-height:48px;padding:10px 20px;font-size:16px}"
+".dishes{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:12px}"
+".dish{min-height:104px;padding:var(--dish-pad,16px)!important}.dish b{font-size:var(--dish-font,17px)!important}"
+".dish .money,.table-card .money{font-variant-numeric:tabular-nums;font-weight:800}"
+".table-card{padding:16px!important}.table-card .shape{width:48px!important;height:48px!important}"
+"body.bizmode .btn{min-height:50px;font-size:16px}body.bizmode .btn.big{min-height:58px;font-size:18px}"
+".cart-item .mini,.qty button{min-width:44px;min-height:44px}"
+".neon-legend{display:none!important}"
+"#mask .foot{position:sticky;bottom:0;background:inherit;padding:12px 0;z-index:3}"
+"@media(max-width:1100px){.orderwrap{grid-template-columns:1fr!important}.order-side,.card.cart{position:static;max-height:none}}";
document.head.appendChild(css);
function G2(){if(!S.gap2)S.gap2={};var g=S.gap2;
 g.cfg=g.cfg||{perCapitaWarn:150,blindShift:false,rounding:"none",seatFeeName:"餐位费",reserveRemindH:2,reserveKeepMin:30,reserveConflictMin:30,mode:"正餐",myTables:""};
 ["mustOrder","banquet","locks","codes","shopCards","giftPacks","reasons","splitTables","transferDish","cold","marinate","fixedPrice","blindRecords","freezeRecords"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.credit=g.credit||{};return g}
var tab2="must";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"}
function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function del(k,i){return '<button class="btn mini danger" data-gap2act="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" style="min-height:44px">'}
function html2(only){
 var g=G2(),c=g.cfg;
 var tabs=[["must","开台必点·餐标"],["warn","人均提醒·预约参数"],["lock","锁台"],["code","暗号口令"],["card","购物卡·礼品包"],["reason","原因字典"],["mode","业态一键模式"],["round","零头处理"],["credit","排队信用值"],["split","转菜"],["cold","冷柜·腌制台账"],["fixed","固价菜"],["hot","常点菜"]];
 var _only=only&&only.length?only:null,_savedTab=tab2;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(tab2)<0)tab2=_only[0]}var h='<div class="card" id="gap2Panel'+(_only?"-"+tab2:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"手册细功能")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(tab2===t[0]?" pri":"")+'" data-gap2act="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(tab2==="must"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-m-area","区域(空=全部)")+'<select id="g2-m-per"><option>每桌一份</option><option>每人一份</option></select>'
   +inp("g2-m-dish","必点菜(多选一用/分隔)")+'<button class="btn pri" data-gap2act="add" data-k="mustOrder">加必点规则</button></div>'
   +tbl(["区域","方式","必点菜",""],g.mustOrder.map(function(x,i){return row([esc(x.area||"全部"),esc(x.per),esc(x.dish),del("mustOrder",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-b-price","餐标/人","number")+inp("g2-b-dishes","排菜方案")
   +'<button class="btn pri" data-gap2act="add" data-k="banquet">加餐标方案</button></div>'
   +tbl(["餐标","排菜方案",""],g.banquet.map(function(x,i){return row([""+x.price+"/人",esc(x.dishes),del("banquet",i)])}).join(""));
 }else if(tab2==="warn"){
  h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label>人均消费提醒阈值<input id="g2-w-cap" type="number" value="'+c.perCapitaWarn+'"></label>'
   +'<label>餐位费名称<input id="g2-w-seat" value="'+esc(c.seatFeeName)+'"></label>'
   +'<label>预约提醒提前(小时)<input id="g2-w-rh" type="number" value="'+c.reserveRemindH+'"></label>'
   +'<label>逾期保留(分钟)<input id="g2-w-keep" type="number" value="'+c.reserveKeepMin+'"></label>'
   +'<label>逾期冲突提醒(分钟)<input id="g2-w-conf" type="number" value="'+c.reserveConflictMin+'"></label>'
   +'<button class="btn pri big" data-gap2act="warn-save">保存</button></div>';
 }else if(tab2==="lock"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-l-table","桌号")+inp("g2-l-by","锁台员工")
   +'<button class="btn pri" data-gap2act="add" data-k="locks">锁台</button>'
   +'</div>'
   +tbl(["桌号","锁台员工","时间",""],g.locks.map(function(x,i){return row([esc(x.table),esc(x.by),esc(x.date),del("locks",i)])}).join(""))
 }else if(tab2==="code"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-c-code","暗号(2-8字)")+inp("g2-c-dish","解锁菜品")+inp("g2-c-price","暗号价","number")
   +'<button class="btn pri" data-gap2act="add" data-k="codes">加暗号</button></div>'
   +tbl(["暗号","菜品","暗号价",""],g.codes.map(function(x,i){return row([esc(x.code),esc(x.dish),""+x.price,del("codes",i)])}).join(""));
 }else if(tab2==="card"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-s-name","购物卡名")+inp("g2-s-amt","售卡金额","number")+inp("g2-s-cat","限定分类")+inp("g2-s-disc","分类折扣(8=8折)","number")
   +'<button class="btn pri" data-gap2act="add" data-k="shopCards">加购物卡</button></div>'
   +tbl(["购物卡","金额","限定分类","折扣",""],g.shopCards.map(function(x,i){return row([esc(x.name),""+x.amt,esc(x.cat),x.disc+"折",del("shopCards",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-g-name","礼品包名")+inp("g2-g-items","内容(积分/余额/券/次卡)")
   +'<button class="btn pri" data-gap2act="add" data-k="giftPacks">加礼品包</button></div>'
   +tbl(["礼品包","内容",""],g.giftPacks.map(function(x,i){return row([esc(x.name),esc(x.items),del("giftPacks",i)])}).join(""));
 }else if(tab2==="reason"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="g2-r-type"><option>退菜原因</option><option>赠菜原因</option><option>反结账原因</option><option>打折原因</option><option>报损原因</option></select>'
   +inp("g2-r-text","原因短语")+'<button class="btn pri" data-gap2act="add" data-k="reasons">加原因</button></div>'
   +tbl(["类型","原因",""],g.reasons.map(function(x,i){return row([esc(x.type),esc(x.text),del("reasons",i)])}).join(""));
 }else if(tab2==="mode"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+["正餐","快餐","酒吧","茶饮","火锅","烧烤","烘焙","零售"].map(function(m){
   return '<button class="btn big'+(c.mode===m?" pri":"")+'" data-gap2act="mode" data-v="'+m+'">'+m+'模式</button>'}).join("")+'</div>'
   +'<p>当前业态：<b>'+esc(c.mode)+'</b>（切换自动配开关：快餐开快速结账，酒吧开存酒计时，正餐开桌台预结）</p>';
 }else if(tab2==="round"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+[["none","不处理"],["down1","抹零到元"],["down01","抹零到角"],["round1","四舍五入到元"],["round01","四舍五入到角"]].map(function(m){
   return '<button class="btn big'+(c.rounding===m[0]?" pri":"")+'" data-gap2act="round" data-v="'+m[0]+'">'+m[1]+'</button>'}).join("")+'</div>';
 }else if(tab2==="credit"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-cr-phone","手机号")
   +'<button class="btn pri" data-gap2act="credit" data-v="2">就餐+2</button><button class="btn" data-gap2act="credit" data-v="-2">过号-2</button></div>'
   +tbl(["手机号","信用值","取号限制"],Object.keys(g.credit).map(function(p){
    return row([esc(p),g.credit[p],g.credit[p]<=0?"只能现场取号":"可远程取号"])}).join(""));
 }else if(tab2==="split"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-td-dish","菜品")+inp("g2-td-from","原桌")+inp("g2-td-to","转到桌")
   +'<button class="btn pri" data-gap2act="add" data-k="transferDish">登记转菜</button></div>'
   +tbl(["菜品","原桌","转到","时间",""],g.transferDish.map(function(x,i){return row([esc(x.dish),esc(x.from),esc(x.to),esc(x.date),del("transferDish",i)])}).join(""));
 }else if(tab2==="cold"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-co-name","冷柜")+inp("g2-co-temp","温度℃","number")+inp("g2-co-by","记录人")
   +'<button class="btn pri" data-gap2act="add" data-k="cold">记温度</button></div>'
   +tbl(["时间","冷柜","温度","记录人",""],g.cold.map(function(x,i){
    return row([esc(x.date),esc(x.name),'<b style="color:'+(x.temp>8?"red":"inherit")+'">'+x.temp+'℃</b>',esc(x.by),del("cold",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-ma-item","腌制原料")+inp("g2-ma-hours","保质小时","number")
   +'<button class="btn pri" data-gap2act="add" data-k="marinate">记腌制</button></div>'
   +tbl(["腌制时间","原料","到期",""],g.marinate.map(function(x,i){return row([esc(x.date),esc(x.item),esc(x.exp),del("marinate",i)])}).join(""));
 }else if(tab2==="fixed"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-fx-dish","固价菜(不可改价可赠送)")
   +'<button class="btn pri" data-gap2act="add" data-k="fixedPrice">加固价菜</button></div>'
   +tbl(["固价菜",""],g.fixedPrice.map(function(x,i){return row([esc(x),del("fixedPrice",i)])}).join(""));
 }else if(tab2==="hot"){
  var sales={};
  (S.bills||[]).forEach(function(b){(b.items||[]).forEach(function(it){sales[it.name]=(sales[it.name]||0)+(+it.qty||1)})});
  var arr=Object.keys(sales).sort(function(a,b){return sales[b]-sales[a]}).slice(0,20);
  h+=tbl(["常点菜","销量"],arr.map(function(n){return row([esc(n),sales[n]])}).join(""));
 }else if(tab2==="mine"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +pickChecks("g2-my","我负责的桌号",(S.tables||[]).map(function(t){return t.name}),c.myTables,true)
   +'<button class="btn pri big" data-gap2act="mine-save">保存</button></div>';
 }
 var _out=h+"</div>";tab2=_savedTab;return _out;
}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-gap2act]");if(!el)return;
 e.stopPropagation();var act=el.getAttribute("data-gap2act"),g=G2(),today=new Date().toISOString().slice(0,10),now=new Date().toLocaleString("zh-CN",{hour12:false});
 if(act==="tab"){tab2=el.getAttribute("data-v");render();return}
 if(act==="del"){g[el.getAttribute("data-k")].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="warn-save"){g.cfg.perCapitaWarn=gn("g2-w-cap");g.cfg.seatFeeName=gv("g2-w-seat");
  g.cfg.reserveRemindH=Math.min(12,gn("g2-w-rh"));g.cfg.reserveKeepMin=Math.min(240,gn("g2-w-keep"));
  g.cfg.reserveConflictMin=Math.min(240,gn("g2-w-conf"));save();toast("已保存");return}
   +'</div>'
 if(act==="mode"){g.cfg.mode=el.getAttribute("data-v");
  S.settings=S.settings||{};
  if(g.cfg.mode==="快餐"){S.settings.quickPay=true}
  if(g.cfg.mode==="酒吧"){S.settings.wineStore=true;S.settings.timed=true}
  if(g.cfg.mode==="正餐"){S.settings.quickPay=false}
  save();render();toast(g.cfg.mode+"模式已切换");return}
 if(act==="round"){g.cfg.rounding=el.getAttribute("data-v");save();render();toast("零头处理已保存");return}
 if(act==="credit"){var p=gv("g2-cr-phone");if(!p)return toast("填手机号");
  g.credit[p]=Math.max(0,(g.credit[p]==null?10:g.credit[p])+(+el.getAttribute("data-v")));save();render();return}
 if(act==="mine-save"){g.cfg.myTables=gv("g2-my");save();toast("已保存");return}
 if(act==="blind-save"){var _bl=document.getElementById("g2-blind");
  g.cfg.blindShift=_bl?_bl.checked:!g.cfg.blindShift;save();
  toast(g.cfg.blindShift?"盲交已保存：交班只输现金不显明细":"盲交已保存：已关闭盲交");return}
 if(act==="add"){var k=el.getAttribute("data-k"),rec={date:now};
  if(k==="mustOrder")rec={area:gv("g2-m-area"),per:gv("g2-m-per"),dish:gv("g2-m-dish")};
  else if(k==="banquet")rec={price:gn("g2-b-price"),dishes:gv("g2-b-dishes")};
  else if(k==="locks")rec={table:gv("g2-l-table"),by:gv("g2-l-by"),date:now};
  else if(k==="codes")rec={code:gv("g2-c-code"),dish:gv("g2-c-dish"),price:gn("g2-c-price")};
  else if(k==="shopCards")rec={name:gv("g2-s-name"),amt:gn("g2-s-amt"),cat:gv("g2-s-cat"),disc:gn("g2-s-disc")};
  else if(k==="giftPacks")rec={name:gv("g2-g-name"),items:gv("g2-g-items")};
  else if(k==="reasons")rec={type:gv("g2-r-type"),text:gv("g2-r-text")};
  else if(k==="splitTables")rec={table:gv("g2-sp-table"),to:gv("g2-sp-to"),date:now};
  else if(k==="transferDish")rec={dish:gv("g2-td-dish"),from:gv("g2-td-from"),to:gv("g2-td-to"),date:now};
  else if(k==="cold")rec={name:gv("g2-co-name"),temp:gn("g2-co-temp"),by:gv("g2-co-by"),date:now};
  else if(k==="marinate"){var exp=new Date(Date.now()+gn("g2-ma-hours")*36e5);
   rec={item:gv("g2-ma-item"),date:now,exp:exp.toLocaleString("zh-CN",{hour12:false})}}
  else if(k==="fixedPrice"){g.fixedPrice.unshift(gv("g2-fx-dish"));save();render();return}
  else if(k==="freezeRecords"){if(!gv("g2-f-by"))return toast("填交班人");
   rec={date:today,by:gv("g2-f-by"),cash:gn("g2-f-cash"),scope:gv("g2-f-scope")||"仅当前收银员"}}
  g[k].unshift(rec);save();
  if(k==="freezeRecords"){var _fm=document.querySelector('[data-gap2act="add"][data-k="freezeRecords"]');
   if(_fm&&_fm.closest("#mask")){handoverModal();
    toast("冻结账目交班已保存："+rec.by+" · "+rec.cash);return}}
  render();toast("已登记");return}
},true);
var _g2Render=render;
render=function(){_g2Render();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={must:"store",warn:"reserve",lock:"",code:"marketing",card:"members",reason:"system",mode:"store",round:"system",credit:"call",split:"",cold:"stock",fixed:"store",hot:"",mine:""};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){if(view==="reserve"&&k==="warn"&&(window._resGroupOpen||"日常预订")!=="预订设置")return;
   if(view==="stock"&&k==="cold"&&window.stockCatNow&&stockCatNow()!=="库存管理")return;if(_map[k]===view&&!document.getElementById("gap2Panel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",html2([k]));else v.insertAdjacentHTML("beforeend",html2([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();

/* 连锁+单店运营补全：开闭店SOP清单/成本三条线与盈亏平衡/备货par/排班建议/培训考核/督导整改闭环/选址测算/客诉闭环/菜单汰换/例会 */
(function(){
function O(){if(!S.ops)S.ops={};var o=S.ops;
 o.cfg=o.cfg||{rent:0,labor:0,food:0,otherFixed:0,area:0,staff:0,tables:0,target:0};
 ["checks","pars","shifts","trains","rectify","complaints","meetings","sites"].forEach(function(k){if(!Array.isArray(o[k]))o[k]=[]});
 return o}
var opsTab="daily";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"}
function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function del(k,i){return '<button class="btn mini danger" data-opsact="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type,val){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" value="'+esc(val==null?"":val)+'" style="min-height:44px">'}
function bills(){return (S.bills||[]).filter(function(b){return !b.voided})}
function rev(list){return list.reduce(function(a,b){return a+(+b.paid||+b.payable||0)},0)}
function todayStr(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
var SOP={
 "开店":["晨检健康证","冰箱冷柜温度登记","昨日留样处理","收货验收称重","备货到par量","桌台菜单桌码摆齐","收银备用金清点","打印机钱箱测试","沽清菜品更新","例会分工"],
 "闭店":["未结账桌台清零","现金缴款对账","交班签字","食材封存贴日期标签","报损登记","后厨清洗消毒","水电燃气关闭","明日订货下单","营业数据日结","门窗上锁"],
 "周清":["肉类海鲜盘点","供应商价格核对","菜单销量复盘","排班表发布","设备保养","卫生死角清理"],
 "月清":["全仓盘点","成本三条线核算","员工考核","证件到期检查","菜单汰换","目标复盘"]};
function opsHtml(only){
 var o=O(),c=o.cfg;
 var tabs=[["daily","开闭店清单"],["kpi","成本三条线"],["prep","备货备餐"],["shift","排班建议"],["train","培训考核"],["rectify","督导整改"],["site","选址测算"],["complaint","客诉处理"],["menu","菜单汰换"],["meeting","例会记录"]];
 var _only=only&&only.length?only:null,_savedTab=opsTab;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(opsTab)<0)opsTab=_only[0]}var h='<div class="card" id="opsPanel'+(_only?"-"+opsTab:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"连锁·单店运营")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(opsTab===t[0]?" pri":"")+'" data-opsact="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(opsTab==="daily"){
  var kind=o._kind||"开店",items=SOP[kind],done=o._done||{};
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">'+Object.keys(SOP).map(function(k){
    return '<button class="btn'+(kind===k?" pri":"")+'" data-opsact="kind" data-v="'+k+'">'+k+'</button>'}).join("")
   +inp("ops-sign","签字人")+'<button class="btn pri big" data-opsact="check-save">完成签字存档</button></div>'
   +items.map(function(it,i){return '<label style="display:flex;gap:10px;align-items:center;min-height:44px;font-size:16px"><input type="checkbox" data-opscheck="'+i+'" '+(done[i]?"checked":"")+' style="width:24px;height:24px">'+esc(it)+'</label>'}).join("")
   +'<p>已完成 '+items.filter(function(_,i){return done[i]}).length+' / '+items.length+'</p>'
   +tbl(["日期","类型","完成","签字人",""],o.checks.map(function(x,i){return row([esc(x.date),esc(x.kind),x.done+"/"+x.total,esc(x.sign),del("checks",i)])}).join(""));
 }else if(opsTab==="kpi"){
  var now=todayStr(),mon=now.slice(0,7);
  var mRev=rev(bills().filter(function(b){return String(b.date||b.bizDate||"").slice(0,7)===mon}));
  var tBills=bills().filter(function(b){return String(b.date||b.bizDate||"")===now});
  var tRev=rev(tBills);
  function pct(x){return mRev>0?(x/mRev*100).toFixed(1)+"%":"—"}
  var sumPct=mRev>0?((c.food+c.labor+c.rent)/mRev*100):0;
  var foodPct=mRev>0?c.food/mRev:0.38;
  var beDaily=(c.rent+c.labor+c.otherFixed)>0?((c.rent+c.labor+c.otherFixed)/30/Math.max(0.05,1-foodPct)):0;
  h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label>月房租<input id="ops-rent" type="number" value="'+c.rent+'"></label>'
   +'<label>月人工<input id="ops-labor" type="number" value="'+c.labor+'"></label>'
   +'<label>月食材成本<input id="ops-food" type="number" value="'+c.food+'"></label>'
   +'<label>月其他固定<input id="ops-fixed" type="number" value="'+c.otherFixed+'"></label>'
   +'<label>面积㎡<input id="ops-area" type="number" value="'+c.area+'"></label>'
   +'<label>员工人数<input id="ops-staff" type="number" value="'+c.staff+'"></label>'
   +'<label>桌数<input id="ops-tables" type="number" value="'+c.tables+'"></label>'
   +'<label>月目标营业额<input id="ops-target" type="number" value="'+c.target+'"></label>'
   +'<button class="btn pri big" data-opsact="kpi-save">保存</button></div>'
   +tbl(["指标","数值","参考线"],[
    row(["本月营业额",""+mRev.toFixed(2),""]),
    row(["今日营业额",""+tRev.toFixed(2),""]),
    row(["食材占比",pct(c.food),"35%–40%"]),
    row(["人工占比",pct(c.labor),"20%–25%"]),
    row(["房租占比",pct(c.rent),"10%–15%"]),
    row(["三项合计",mRev>0?sumPct.toFixed(1)+"%":"—",sumPct>75?'<b style="color:red">超75%危险</b>':"≤75%"]),
    row(["盈亏平衡日营业额",beDaily?""+beDaily.toFixed(0):"—","低于此数亏钱"]),
    row(["今日人效",c.staff>0?""+(tRev/c.staff).toFixed(0)+"/人":"—",""]),
    row(["月坪效",c.area>0?""+(mRev/c.area).toFixed(0)+"/㎡":"—",""]),
    row(["今日翻台",c.tables>0?(tBills.length/c.tables).toFixed(2)+"轮":"—",""]),
    row(["月目标进度",c.target>0?(mRev/c.target*100).toFixed(1)+"%":"—",""])
   ].join(""));
 }else if(opsTab==="prep"){
  var wd=new Date().getDay(),same={};
  bills().forEach(function(b){var d=new Date(b.date||b.bizDate);if(isNaN(d)||d.getDay()!==wd)return;
   (b.items||[]).forEach(function(it){if(it.status==="returned")return;same[it.name]=(same[it.name]||0)+(+it.qty||1)})});
  var top=Object.keys(same).sort(function(a,b){return same[b]-same[a]}).slice(0,15);
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-par-item","备货品")+inp("ops-par-qty","par量(开餐前备齐)","number")+inp("ops-par-on","现有量","number")
   +'<button class="btn pri" data-opsact="add" data-k="pars">加备货项</button></div>'
   +tbl(["备货品","par量","现有","还需备",""],o.pars.map(function(x,i){
     return row([esc(x.item),x.par,x.on,'<b>'+Math.max(0,x.par-x.on)+'</b>',del("pars",i)])}).join(""))
   +'<h3 style="margin:14px 0 8px">同星期历史销量（备货参考）</h3>'
   +tbl(["菜品","历史同星期总销量"],top.map(function(n){return row([esc(n),same[n]])}).join(""));
 }else if(opsTab==="shift"){
  var hours={};bills().forEach(function(b){var hh=parseInt(String(b.time||"").slice(0,2),10);if(!isNaN(hh))hours[hh]=(hours[hh]||0)+1});
  var maxH=Math.max.apply(null,Object.keys(hours).map(function(k){return hours[k]}).concat([1]));
  h+=tbl(["时段","历史单量","建议在岗(约)"],Object.keys(hours).sort(function(a,b){return a-b}).map(function(hh){
     return row([hh+":00",hours[hh],Math.max(1,Math.round(hours[hh]/maxH*6))+"人"])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("ops-sh-name","员工")+inp("ops-sh-when","班次(如周一早班9-15)")
   +'<button class="btn pri" data-opsact="add" data-k="shifts">排班登记</button></div>'
   +'<p style="margin:10px 0 6px">已登记排班 <b>'+o.shifts.length+'</b> 条 · 涉及员工 <b>'
   +Object.keys(o.shifts.reduce(function(a,x){a[x.name]=1;return a},{})).length+'</b> 人</p>'
   +tbl(["员工","班次",""],o.shifts.map(function(x,i){return row([esc(x.name),esc(x.when),del("shifts",i)])}).join(""));
 }else if(opsTab==="train"){
  var _tr=o.trains,_trPass=_tr.filter(function(x){return x.score>=80}).length;
  var _trAvg=_tr.length?(_tr.reduce(function(a,x){return a+(+x.score||0)},0)/_tr.length):0;
  h+='<div class="row" style="gap:18px;flex-wrap:wrap;margin-bottom:10px">'
   +'<span>考核记录 <b>'+_tr.length+'</b> 条</span>'
   +'<span>平均分 <b>'+(_tr.length?_trAvg.toFixed(1):"—")+'</b></span>'
   +'<span>通过 <b>'+_trPass+'</b> 人次</span>'
   +'<span>通过率 <b>'+(_tr.length?Math.round(_trPass/_tr.length*100)+"%":"—")+'</b></span></div>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-tr-name","员工")+inp("ops-tr-item","培训/考核项")+inp("ops-tr-master","师傅/考官")+inp("ops-tr-score","分数","number")
   +'<button class="btn pri" data-opsact="add" data-k="trains">登记考核</button></div>'
   +tbl(["日期","员工","项目","师傅","分数","结果",""],o.trains.map(function(x,i){
     return row([esc(x.date),esc(x.name),esc(x.item),esc(x.master),x.score,x.score>=80?'<b style="color:green">通过可上岗</b>':'<b style="color:red">未通过</b>',del("trains",i)])}).join(""));
 }else if(opsTab==="rectify"){
  var today=new Date();today.setHours(0,0,0,0);
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-re-store","门店/区域")+inp("ops-re-issue","问题(巡店/神秘顾客)")+inp("ops-re-by","责任人")+inp("ops-re-due","整改期限","date")
   +'<button class="btn pri" data-opsact="add" data-k="rectify">登记整改</button></div>'
   +tbl(["门店/区域","问题","责任人","期限","状态","操作"],o.rectify.map(function(x,i){
     var over=x.st!=="已复查"&&x.due&&new Date(x.due)<today;
     return row([esc(x.store),esc(x.issue),esc(x.by),esc(x.due),
      '<b style="color:'+(over?"red":x.st==="已复查"?"green":"#c47f00")+'">'+esc(x.st)+(over?"·已逾期":"")+'</b>',
      '<button class="btn mini" data-opsact="rectify-next" data-i="'+i+'">推进状态</button>'+del("rectify",i)])}).join(""));
 }else if(opsTab==="site"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-si-name","候选铺位")+inp("ops-si-rent","月租","number")+inp("ops-si-area","面积㎡","number")
   +inp("ops-si-invest","总投资","number")+inp("ops-si-daily","预估日营业额","number")+inp("ops-si-foodpct","食材占比%","number")+inp("ops-si-laborpct","人工占比%","number")
   +'<button class="btn pri" data-opsact="add" data-k="sites">测算登记</button></div>'
   +tbl(["铺位","月租","房租占比","预估月利润","回本周期",""],o.sites.map(function(x,i){
     var mRev=x.daily*30,profit=mRev*(1-x.foodpct/100-x.laborpct/100)-x.rent;
     var rentPct=mRev>0?x.rent/mRev*100:0;
     return row([esc(x.name),""+x.rent,'<b style="color:'+(rentPct>15?"red":"inherit")+'">'+rentPct.toFixed(1)+'%</b>',
      '<b style="color:'+(profit<0?"red":"green")+'">'+profit.toFixed(0)+'</b>',
      profit>0?(x.invest/profit).toFixed(1)+"个月":"不回本",del("sites",i)])}).join(""));
 }else if(opsTab==="complaint"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-co-guest","客人/桌号")+inp("ops-co-issue","投诉内容")+inp("ops-co-handle","处理方式")+inp("ops-co-comp","补偿金额","number")
   +'<button class="btn pri" data-opsact="add" data-k="complaints">登记客诉</button></div>'
   +tbl(["时间","客人/桌号","投诉","处理","补偿","状态","操作"],o.complaints.map(function(x,i){
     return row([esc(x.date),esc(x.guest),esc(x.issue),esc(x.handle),""+x.comp,esc(x.st),
      '<button class="btn mini" data-opsact="complaint-done" data-i="'+i+'">已解决</button>'+del("complaints",i)])}).join(""))
   +'<p>客诉补偿合计 '+o.complaints.reduce(function(a,x){return a+(+x.comp||0)},0).toFixed(2)+'</p>';
 }else if(opsTab==="menu"){
  var cut=Date.now()-30*864e5,stat={};
  bills().forEach(function(b){var t=new Date(b.date||b.bizDate).getTime();if(isNaN(t)||t<cut)return;
   (b.items||[]).forEach(function(it){if(it.status==="returned")return;
    var s=stat[it.name]=stat[it.name]||{qty:0,amt:0};s.qty+=(+it.qty||1);s.amt+=(+it.qty||1)*(+it.price||0)})});
  var names=Object.keys(stat).sort(function(a,b){return stat[b].qty-stat[a].qty});
  h+=tbl(["菜品","近30天销量","销售额","建议"],names.map(function(n,i){
    var sug=i<Math.ceil(names.length/3)?"引流/主推":i>=names.length-Math.ceil(names.length/3)?'<b style="color:#c47f00">考虑淘汰/改配方</b>':"保留";
    return row([esc(n),stat[n].qty,""+stat[n].amt.toFixed(0),sug])}).join(""));
 }else if(opsTab==="meeting"){
  var _meMon=todayStr().slice(0,7);
  var _meThis=o.meetings.filter(function(x){return String(x.date||"").slice(0,7)===_meMon}).length;
  h+='<div class="row" style="gap:18px;flex-wrap:wrap;margin-bottom:10px">'
   +'<span>本月例会 <b>'+_meThis+'</b> 次</span>'
   +'<span>累计记录 <b>'+o.meetings.length+'</b> 条</span>'
   +'<span>最近一次 <b>'+esc((o.meetings[0]||{}).date||"—")+'</b></span></div>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-me-topic","例会主题")+inp("ops-me-note","决定/待办")+inp("ops-me-by","负责人")
   +'<button class="btn pri" data-opsact="add" data-k="meetings">登记例会</button></div>'
   +tbl(["日期","主题","决定/待办","负责人",""],o.meetings.map(function(x,i){
     return row([esc(x.date),esc(x.topic),esc(x.note),esc(x.by),del("meetings",i)])}).join(""));
 }
 var _out=h+"</div>";opsTab=_savedTab;return _out;}
document.addEventListener("change",function(e){
 var cb=e.target.closest&&e.target.closest("[data-opscheck]");if(!cb)return;
 var o=O();o._done=o._done||{};o._done[cb.getAttribute("data-opscheck")]=cb.checked;save();render()},true);
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-opsact]");if(!el)return;
 var act=el.getAttribute("data-opsact"),o=O(),now=new Date().toLocaleString("zh-CN",{hour12:false});
 if(act==="tab"){opsTab=el.getAttribute("data-v");render();return}
 if(act==="kind"){o._kind=el.getAttribute("data-v");o._done={};save();render();return}
 if(act==="del"){o[el.getAttribute("data-k")].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="check-save"){var kind=o._kind||"开店",items=SOP[kind],done=o._done||{};
  var n=items.filter(function(_,i){return done[i]}).length;
  if(n<items.length&&!confirm(kind+"清单还有"+(items.length-n)+"项没做完，确定存档？"))return;
  o.checks.unshift({date:todayStr(),kind:kind,done:n,total:items.length,sign:gv("ops-sign")});
  o._done={};save();render();toast(kind+"清单已存档");return}
 if(act==="kpi-save"){o.cfg={rent:gn("ops-rent"),labor:gn("ops-labor"),food:gn("ops-food"),otherFixed:gn("ops-fixed"),
  area:gn("ops-area"),staff:gn("ops-staff"),tables:gn("ops-tables"),target:gn("ops-target")};
  save();render();toast("已保存");return}
 if(act==="rectify-next"){var x=o.rectify[+el.getAttribute("data-i")];
  x.st=x.st==="待整改"?"已整改":x.st==="已整改"?"已复查":"待整改";save();render();return}
 if(act==="complaint-done"){o.complaints[+el.getAttribute("data-i")].st="已解决";save();render();return}
 if(act==="add"){var k=el.getAttribute("data-k"),rec={date:now};
  if(k==="pars")rec={item:gv("ops-par-item"),par:gn("ops-par-qty"),on:gn("ops-par-on")};
  else if(k==="shifts")rec={name:gv("ops-sh-name"),when:gv("ops-sh-when")};
  else if(k==="trains")rec={date:todayStr(),name:gv("ops-tr-name"),item:gv("ops-tr-item"),master:gv("ops-tr-master"),score:gn("ops-tr-score")};
  else if(k==="rectify")rec={store:gv("ops-re-store"),issue:gv("ops-re-issue"),by:gv("ops-re-by"),due:gv("ops-re-due"),st:"待整改"};
  else if(k==="sites")rec={name:gv("ops-si-name"),rent:gn("ops-si-rent"),area:gn("ops-si-area"),invest:gn("ops-si-invest"),daily:gn("ops-si-daily"),foodpct:gn("ops-si-foodpct")||38,laborpct:gn("ops-si-laborpct")||22};
  else if(k==="complaints")rec={date:now,guest:gv("ops-co-guest"),issue:gv("ops-co-issue"),handle:gv("ops-co-handle"),comp:gn("ops-co-comp"),st:"处理中"};
  else if(k==="meetings")rec={date:todayStr(),topic:gv("ops-me-topic"),note:gv("ops-me-note"),by:gv("ops-me-by")};
  o[k].unshift(rec);save();render();toast("已登记");return}
},true);
var _opsRender=render;
render=function(){_opsRender();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={daily:"smart",kpi:"finance",prep:"stock",shift:"people",train:"people",rectify:"group",site:"group",complaint:"service",menu:"",meeting:"people"};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){
   if(view==="stock"&&k==="prep"&&window.stockCatNow&&stockCatNow()!=="库存管理")return;
   if(_map[k]===view&&!document.getElementById("opsPanel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",opsHtml([k]));else v.insertAdjacentHTML("beforeend",opsHtml([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();


/* 五家对比补全：收钱吧/跃臣/惠管家/富掌柜/天财商龙 */
(function(){
function G3(){if(!S.gap3)S.gap3={};var g=S.gap3;
 ["reviews","comboSwap","pushLock","priceTags","freshGrade","stalls","promoters","stallOrders","banquetSplit"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.cfg=g.cfg||{nfcOn:false,cardMode:"auto",cardStart:1};return g}
var tab3="nfc";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"}
function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function del(k,i){return '<button class="btn mini danger" data-gap3act="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" style="min-height:44px">'}
function html3(only){
 var g=G3(),c=g.cfg;
 var tabs=[["nfc","碰一碰·牌号"],["review","评价统一回复"],["stored","储值方案推荐"],["swap","套餐子品更换"],["push","品项推锁"],["tag","电子价签"],["fresh","生鲜分级·溯源"],["stall","多商户美食城"],["promo","推广员裂变"],["report","档口报货·毛利"],["voucher","财务凭证导出"],["banquet","宴会分桌结算"]];
 var _only=only&&only.length?only:null,_savedTab=tab3;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(tab3)<0)tab3=_only[0]}var h='<div class="card" id="gap3Panel'+(_only?"-"+tab3:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"五家补全")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(tab3===t[0]?" pri":"")+'" data-gap3act="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(tab3==="nfc"){
  h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label><input id="g3-nfc" type="checkbox" '+(c.nfcOn?"checked":"")+'> 碰一碰点单（NFC桌贴，需硬件）</label>'
   +'<label>牌号方式<select id="g3-cardmode"><option value="auto"'+(c.cardMode==="auto"?" selected":"")+'>自动牌号</option><option value="manual"'+(c.cardMode==="manual"?" selected":"")+'>手输牌号</option></select></label>'
   +'<label>牌号起始<input id="g3-cardstart" type="number" value="'+c.cardStart+'"></label>'
   +'<button class="btn pri big" data-gap3act="nfc-save">保存</button></div>'
   +'<p>桌贴内容：扫码点餐链接+桌号，碰一碰与扫码同一入口；NFC硬件未接通时扫码照常。</p>';
 }else if(tab3==="review"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="g3-rv-plat"><option>美团</option><option>大众点评</option><option>抖音</option><option>饿了么</option><option>店内</option></select>'
   +inp("g3-rv-star","星级1-5","number")+inp("g3-rv-text","评价内容")+inp("g3-rv-reply","回复")
   +'<button class="btn pri" data-gap3act="add" data-k="reviews">登记评价</button></div>'
   +tbl(["时间","平台","星级","评价","回复",""],g.reviews.map(function(x,i){
    return row([esc(x.date),esc(x.plat),'<b style="color:'+(x.star<=2?"red":"inherit")+'">'+x.star+'星</b>',esc(x.text),esc(x.reply||"未回复"),del("reviews",i)])}).join(""))
   +'<p>差评（≤2星）'+g.reviews.filter(function(x){return x.star<=2}).length+' 条，未回复 '+g.reviews.filter(function(x){return !x.reply}).length+' 条。平台未授权 · 手工登记</p>';
 }else if(tab3==="stored"){
  var bills=(S.bills||[]).filter(function(b){return !b.voided
   &&(+b.paid||+b.payable||+b.total||+b.amount||0)>0});
  var tot=bills.reduce(function(a,b){return a+(+b.paid||+b.payable||+b.total||+b.amount||0)},0);
  var avg=bills.length?tot/bills.length:100;
  if(!(avg>0))avg=100;
  var tiers=[2,3,5,8,10].map(function(m){var amt=Math.max(m*25,Math.round(avg*m/10)*10);return row(["充"+amt,"送"+Math.round(amt*0.1),"约"+m+"次消费","客单"+avg.toFixed(0)+"×"+m])}).join("");
  h+='<p>按本店客单价 '+avg.toFixed(2)+'（'+bills.length+'单）智能推荐储值档位：</p>'
   +tbl(["储值档位","赠送","覆盖","依据"],tiers);
 }else if(tab3==="swap"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-sw-combo","套餐名")+inp("g3-sw-from","原子品")+inp("g3-sw-to","可换子品")
   +'<select id="g3-sw-mode"><option>可选更换</option><option>强制更换</option></select>'+inp("g3-sw-diff","差价","number")
   +'<button class="btn pri" data-gap3act="add" data-k="comboSwap">加更换规则</button></div>'
   +tbl(["套餐","原子品","可换","方式","差价",""],g.comboSwap.map(function(x,i){
    return row([esc(x.combo),esc(x.from),esc(x.to),esc(x.mode),""+x.diff,del("comboSwap",i)])}).join(""));
 }else if(tab3==="push"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-pl-dish","菜品")
   +'<select id="g3-pl-type"><option>主推</option><option>锁定不可退</option><option>限量推</option></select>'+inp("g3-pl-note","说明")
   +'<button class="btn pri" data-gap3act="add" data-k="pushLock">登记</button></div>'
   +tbl(["菜品","类型","说明",""],g.pushLock.map(function(x,i){
    return row([esc(x.dish),esc(x.type),esc(x.note),del("pushLock",i)])}).join(""));
 }else if(tab3==="tag"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-tg-name","商品")+inp("g3-tg-price","价签价","number")+inp("g3-tg-code","价签编号")
   +'<button class="btn pri" data-gap3act="add" data-k="priceTags">登记价签</button></div>'
   +tbl(["商品","价签价","编号",""],g.priceTags.map(function(x,i){
    return row([esc(x.name),""+x.price,esc(x.code),del("priceTags",i)])}).join(""))
   +'<p>改价后重新登记同步价签；电子价签硬件未接通时按此表核对纸质价签。</p>';
 }else if(tab3==="fresh"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-fr-name","生鲜商品")
   +'<select id="g3-fr-grade"><option>特级</option><option>一级</option><option>二级</option><option>日清特价</option></select>'
   +inp("g3-fr-price","等级价/斤","number")+inp("g3-fr-src","产地/供应商")+inp("g3-fr-code","溯源码")
   +'<button class="btn pri" data-gap3act="add" data-k="freshGrade">登记分级</button></div>'
   +tbl(["商品","等级","价/斤","产地/供应商","溯源码",""],g.freshGrade.map(function(x,i){
    return row([esc(x.name),esc(x.grade),""+x.price,esc(x.src),esc(x.code),del("freshGrade",i)])}).join(""));
 }else if(tab3==="stall"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-st-name","档口/商户")+inp("g3-st-amt","今日营业额","number")+inp("g3-st-rate","分账比例%","number")
   +'<button class="btn pri" data-gap3act="add" data-k="stalls">登记档口</button></div>'
   +tbl(["档口","营业额","分账比例","应分账","管理方留存",""],g.stalls.map(function(x,i){
    var share=x.amt*x.rate/100;return row([esc(x.name),""+x.amt,x.rate+"%",""+share.toFixed(2),""+(x.amt-share).toFixed(2),del("stalls",i)])}).join(""))
   +'<p>营业额合计 '+g.stalls.reduce(function(a,x){return a+x.amt},0).toFixed(2)+'，统一收银后按比例分账。</p>';
 }else if(tab3==="promo"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-pr-name","推广员")+inp("g3-pr-cust","带来客户数","number")+inp("g3-pr-amt","带来消费","number")+inp("g3-pr-rate","佣金%","number")
   +'<button class="btn pri" data-gap3act="add" data-k="promoters">登记推广</button></div>'
   +tbl(["推广员","客户数","消费","佣金%","应发佣金",""],g.promoters.map(function(x,i){
    return row([esc(x.name),x.cust,""+x.amt,x.rate+"%",""+(x.amt*x.rate/100).toFixed(2),del("promoters",i)])}).join(""));
 }else if(tab3==="report"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-so-stall","档口")+inp("g3-so-item","报货原料")+inp("g3-so-qty","数量","number")+inp("g3-so-cost","成本","number")+inp("g3-so-sales","档口销售额","number")
   +'<button class="btn pri" data-gap3act="add" data-k="stallOrders">登记报货</button></div>'
   +tbl(["日期","档口","原料","数量","成本","销售额","毛利率",""],g.stallOrders.map(function(x,i){
    var m=x.sales?((x.sales-x.cost)/x.sales*100).toFixed(1)+"%":"-";
    return row([esc(x.date),esc(x.stall),esc(x.item),x.qty,""+x.cost,""+x.sales,m,del("stallOrders",i)])}).join(""));
 }else if(tab3==="voucher"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn pri big" data-gap3act="voucher" data-v="kingdee">导出金蝶凭证CSV</button>'
   +'<button class="btn big" data-gap3act="voucher" data-v="yonyou">导出用友凭证CSV</button></div>'
   +'<p>按账单导出日期/摘要/借方/贷方/金额，导入财务软件记账。</p>';
 }else if(tab3==="banquet"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-bq-name","宴会/主办方")+inp("g3-bq-tables","桌数","number")+inp("g3-bq-amt","总金额","number")
   +'<select id="g3-bq-mode"><option>分桌结算</option><option>合并结算</option></select>'
   +'<button class="btn pri" data-gap3act="add" data-k="banquetSplit">登记宴会</button></div>'
   +tbl(["宴会","桌数","总金额","每桌均摊","结算方式",""],g.banquetSplit.map(function(x,i){
    return row([esc(x.name),x.tables,""+x.amt,""+(x.tables?(x.amt/x.tables).toFixed(2):0),esc(x.mode),del("banquetSplit",i)])}).join(""));
 }
 var _out=h+"</div>";tab3=_savedTab;return _out;
}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-gap3act]");if(!el)return;
 e.stopPropagation();var act=el.getAttribute("data-gap3act"),g=G3(),now=new Date().toLocaleString("zh-CN",{hour12:false}),today=new Date().toISOString().slice(0,10);
 if(act==="tab"){tab3=el.getAttribute("data-v");render();return}
 if(act==="del"){g[el.getAttribute("data-k")].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="nfc-save"){g.cfg.nfcOn=document.getElementById("g3-nfc").checked;g.cfg.cardMode=gv("g3-cardmode");g.cfg.cardStart=Math.max(1,gn("g3-cardstart"));save();toast("已保存");return}
 if(act==="voucher"){
  var fmt=el.getAttribute("data-v"),lines=[fmt==="kingdee"?"日期,凭证字,摘要,科目,借方,贷方":"日期,摘要,科目编码,借方金额,贷方金额"];
  (S.bills||[]).slice(-500).forEach(function(b){
   var d=(b.date||b.time||today).toString().slice(0,10),amt=(+b.total||+b.amount||0).toFixed(2);
   if(fmt==="kingdee"){lines.push(d+",记,营业收入,1001,"+amt+",");lines.push(d+",记,营业收入,6001,,"+amt)}
   else{lines.push(d+",营业收入,1001,"+amt+",");lines.push(d+",营业收入,6001,,"+amt)}});
  var blob=new Blob(["\ufeff"+lines.join("\n")],{type:"text/csv"});
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=(fmt==="kingdee"?"金蝶凭证":"用友凭证")+".csv";a.click();
  toast("凭证已导出");return}
 if(act==="add"){var k=el.getAttribute("data-k"),rec={date:now};
  if(k==="reviews")rec={date:now,plat:gv("g3-rv-plat"),star:Math.min(5,Math.max(1,gn("g3-rv-star")||5)),text:gv("g3-rv-text"),reply:gv("g3-rv-reply")};
  else if(k==="comboSwap")rec={combo:gv("g3-sw-combo"),from:gv("g3-sw-from"),to:gv("g3-sw-to"),mode:gv("g3-sw-mode"),diff:gn("g3-sw-diff")};
  else if(k==="pushLock")rec={dish:gv("g3-pl-dish"),type:gv("g3-pl-type"),note:gv("g3-pl-note")};
  else if(k==="priceTags")rec={name:gv("g3-tg-name"),price:gn("g3-tg-price"),code:gv("g3-tg-code")};
  else if(k==="freshGrade")rec={name:gv("g3-fr-name"),grade:gv("g3-fr-grade"),price:gn("g3-fr-price"),src:gv("g3-fr-src"),code:gv("g3-fr-code")};
  else if(k==="stalls")rec={name:gv("g3-st-name"),amt:gn("g3-st-amt"),rate:Math.min(100,gn("g3-st-rate"))};
  else if(k==="promoters")rec={name:gv("g3-pr-name"),cust:gn("g3-pr-cust"),amt:gn("g3-pr-amt"),rate:Math.min(100,gn("g3-pr-rate"))};
  else if(k==="stallOrders")rec={date:today,stall:gv("g3-so-stall"),item:gv("g3-so-item"),qty:gn("g3-so-qty"),cost:gn("g3-so-cost"),sales:gn("g3-so-sales")};
  else if(k==="banquetSplit")rec={name:gv("g3-bq-name"),tables:gn("g3-bq-tables"),amt:gn("g3-bq-amt"),mode:gv("g3-bq-mode")};
  g[k].unshift(rec);save();render();toast("已登记");return}
},true);
var _g3Render=render;
render=function(){_g3Render();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={nfc:"devices",review:"service",stored:"members",swap:"store",push:"store",tag:"devices",fresh:"stock",stall:"group",promo:"marketing",report:"stock",voucher:"finance",banquet:"reserve"};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){if(view==="reserve"&&k==="banquet"&&typeof salesMgrLockedMe==="function"&&salesMgrLockedMe())return;if(view==="reserve"&&k==="banquet"&&(window._resGroupOpen||"日常预订")!=="宴会管理")return;
   if(view==="stock"&&({fresh:"库存管理",report:"报表分析"})[k]
    &&window.stockCatNow&&stockCatNow()!==({fresh:"库存管理",report:"报表分析"})[k])return;if(_map[k]===view&&!document.getElementById("gap3Panel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",html3([k]));else v.insertAdjacentHTML("beforeend",html3([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();


render();
refreshUpgradeBtn();
setTimeout(function(){checkUpgrade(function(){})},2500);


/* D P1-1: 已删自定义 wheel 拦截，左栏/主区/弹窗走原生滚动（overscroll-behavior 防串滚） */

/* 左菜单点击不滚动定位：点分类只换右边内容，位置保持不弹（罗夏 2026-12-20） */
(function(){document.addEventListener("click",function(e){
 return;
},true)})();

