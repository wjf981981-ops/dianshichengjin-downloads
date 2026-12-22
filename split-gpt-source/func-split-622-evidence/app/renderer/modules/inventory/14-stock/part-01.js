/* split-deep2: modules/inventory/14-stock.js 第2-783行 (part 1/6), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 14-stock.js：库存/采购/盘点/配方（原 index.html 35778-39764 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 库存全套：原料/采购/供应商/盘点/损耗/流水/配方/报表 ---------- */
var stockQ="",stockCat="全部",stockCat2="全部",stockCat3="全部",stockStatus="全部";
var STOCK_CATS=["肉类","水产","蔬菜","干货调料","粮油","酒水饮料","冻品","半成品","辅料包装","餐具耗材","其他"];
/* 三级分类：一级→二级→三级（可自定义，存 S.stockCatTree） */
var STOCK_CAT_TREE={
 "食材":{"肉类":["猪肉","牛肉","羊肉","禽肉","内脏"],
  "海鲜水产":["鱼类","虾蟹","贝类","干海货"],
  "蔬菜":["叶菜","根茎","瓜果","菌菇","豆制品"],
  "蛋奶":["鸡蛋","奶制品"],
  "粮油":["米面","食用油","杂粮"],
  "冻品":["速冻面点","冷冻肉品","冷冻海鲜"]},
 "调料":{"干货调料":["香辛料","干货"],
  "酱料":["酱油醋","豆瓣酱","火锅底料"],
  "粉料":["淀粉","调味粉"]},
 "酒水":{"酒类":["啤酒","白酒","红酒"],
  "饮料":["碳酸饮料","茶饮","果汁"],
  "茶叶咖啡":["茶叶","咖啡"]},
 "包装辅料":{"包装":["打包盒","打包袋","餐巾纸"],
  "餐具耗材":["一次性筷子","餐具"],
  "清洁用品":["洗洁精"]},
 "半成品":{"自制半成品":["腌制肉品","酱料半成品","面点半成品"],
  "外购半成品":["预制菜"]},
 "其他":{"其他":["其他"]}};
var STOCK_CAT_LEGACY={"肉类":["食材","肉类"],"水产":["食材","海鲜水产"],
 "海鲜":["食材","海鲜水产"],"蔬菜":["食材","蔬菜"],
 "干货调料":["调料","干货调料"],"粮油":["食材","粮油"],
 "酒水饮料":["酒水","饮料"],"冻品":["食材","冻品"],
 "半成品":["半成品","自制半成品"],"辅料包装":["包装辅料","包装"],
 "餐具耗材":["包装辅料","餐具耗材"],"其他":["其他","其他"]};
function stockCatTree(){
 if(!S.stockCatTree||typeof S.stockCatTree!=="object")S.stockCatTree={};
 var tree=S.stockCatTree&&S.stockCatTree._full
  ?JSON.parse(JSON.stringify(S.stockCatTree))
  :JSON.parse(JSON.stringify(STOCK_CAT_TREE));
 delete tree._full;
 if(S.stockCatTree&&S.stockCatTree._full)return tree;
 Object.keys(S.stockCatTree).forEach(function(c1){
  if(!tree[c1])tree[c1]={};
  Object.keys(S.stockCatTree[c1]||{}).forEach(function(c2){
   if(!tree[c1][c2])tree[c1][c2]=[];
   (S.stockCatTree[c1][c2]||[]).forEach(function(c3){
    if(tree[c1][c2].indexOf(c3)<0)tree[c1][c2].push(c3)})})});
 return tree}
function stockCatAdd(c1,c2,c3){
 if(!c1)return;
 if(!S.stockCatTree)S.stockCatTree={};
 if(!S.stockCatTree[c1])S.stockCatTree[c1]={};
 if(c2){if(!S.stockCatTree[c1][c2])S.stockCatTree[c1][c2]=[];
  if(c3&&S.stockCatTree[c1][c2].indexOf(c3)<0)
   S.stockCatTree[c1][c2].push(c3)}}
function invCatGuess3(i,c2){
 var n=i.name||"";
 if(c2==="肉类")return /猪|五花|里脊|排骨/.test(n)?"猪肉"
  :/牛/.test(n)?"牛肉":/羊/.test(n)?"羊肉"
  :/鸡|鸭|鹅/.test(n)?"禽肉":"猪肉";
 if(c2==="海鲜水产")return /虾|蟹/.test(n)?"虾蟹"
  :/贝|蛤|蚝|螺/.test(n)?"贝类":"鱼类";
 if(c2==="蔬菜")return /豆腐|豆/.test(n)?"豆制品"
  :/土豆|洋葱|姜|蒜|萝卜/.test(n)?"根茎"
  :/椒|瓜|茄/.test(n)?"瓜果":"叶菜";
 if(c2==="粮油")return /油/.test(n)?"食用油":"米面";
 if(c2==="饮料")return /啤|酒/.test(n)?"啤酒":"碳酸饮料";
 var tree=stockCatTree();
 for(var c1 in tree)if(tree[c1][c2]&&tree[c1][c2].length)
  return tree[c1][c2][0];
 return "其他"}
function invCatMigrate(i){
 if(typeof STOCK_CAT_LEGACY==="undefined")return i;
 if(i.cat1&&i.cat2){i.cat=i.cat2;return i}
 var legacy=STOCK_CAT_LEGACY[i.cat]||["其他","其他"];
 i.cat1=legacy[0];i.cat2=legacy[1];
 if(i.cat==="酒水饮料"&&/啤|白酒|红酒|酒/.test(i.name||""))i.cat2="酒类";
 i.cat3=i.cat3||invCatGuess3(i,i.cat2);
 i.cat=i.cat2;return i}
function invCatPath(i){
 invCatMigrate(i);
 return i.cat1+"/"+i.cat2+"/"+(i.cat3||"其他")}
function stockCatOptions(level,c1,c2,sel){
 var tree=stockCatTree(),list=[];
 if(level===1)list=Object.keys(tree);
 else if(level===2)list=Object.keys(tree[c1]||{});
 else list=(tree[c1]||{})[c2]||[];
 if(sel&&list.indexOf(sel)<0)list=list.concat([sel]);
 return list.map(function(c){
  return '<option'+(c===sel?" selected":"")+">"+esc(c)+"</option>"}).join("")}
function cat3FieldsHtml(pre,i){
 i=i||{};invCatMigrate(i.cat?i:{cat:"其他"});
 var c1=i.cat1||"食材",c2=i.cat2||"肉类",c3=i.cat3||"猪肉";
 return '<label class="f"><span>原料类别（一级）</span><select id="'+pre+'-cat1">'
  +stockCatOptions(1,null,null,c1)+"</select></label>"
  +'<label class="f"><span>原料类别（二级）</span><select id="'+pre+'-cat2">'
  +stockCatOptions(2,c1,null,c2)+"</select></label>"
  +'<label class="f"><span>原料类别（三级）</span><select id="'+pre+'-cat3">'
  +stockCatOptions(3,c1,c2,c3)+"</select></label>"
  +'<label class="f"><span>新增分类（填了就用新的）</span>'
  +'<input id="'+pre+'-catnew" placeholder="如 食材/肉类/兔肉"></label>'}
function cat3Bind(pre){
 var e1=$("#"+pre+"-cat1"),e2=$("#"+pre+"-cat2"),e3=$("#"+pre+"-cat3");
 if(!e1||!e2||!e3)return;
 e1.addEventListener("change",function(){
  e2.innerHTML=stockCatOptions(2,e1.value,null,"");
  e3.innerHTML=stockCatOptions(3,e1.value,e2.value,"")});
 e2.addEventListener("change",function(){
  e3.innerHTML=stockCatOptions(3,e1.value,e2.value,"")})}
function cat3Read(pre){
 var c1=($("#"+pre+"-cat1")||{}).value||"其他";
 var c2=($("#"+pre+"-cat2")||{}).value||"其他";
 var c3=($("#"+pre+"-cat3")||{}).value||"其他";
 var nw=(($("#"+pre+"-catnew")||{}).value||"").trim();
 if(nw){var parts=nw.split(/[/／>＞]/).map(function(x){
   return x.trim()}).filter(Boolean);
  if(parts[0])c1=parts[0];
  if(parts[1])c2=parts[1];
  if(parts[2])c3=parts[2]}
 stockCatAdd(c1,c2,c3);
 return {cat1:c1,cat2:c2,cat3:c3,cat:c2}}
function __fsc103732(__fsL103729){
__fsL103729.i.cat=__fsL103729.i.cat||"其他";
invCatMigrate(__fsL103729.i);
__fsL103729.i.cost=__fsL103729.i.cost||0;
__fsL103729.i.supplier=__fsL103729.i.supplier||"";
__fsL103729.i.expire=__fsL103729.i.expire||"";
__fsL103729.i.location=__fsL103729.i.location||"";
__fsL103729.i.loss=__fsL103729.i.loss||0;
__fsL103729.i.warn=__fsL103729.i.warn||0;
__fsL103729.i.barcode=__fsL103729.i.barcode||"";
if(!__fsL103729.i.warehouse){__fsL103729.loc=(__fsL103729.i.location||"");
   __fsL103729.i.warehouse=__fsL103729.loc.indexOf("冷冻")>=0?"冷冻仓"
    :__fsL103729.loc.indexOf("冷藏")>=0||__fsL103729.loc.indexOf("水产")>=0?"冷藏仓"
    :__fsL103729.loc.indexOf("干货")>=0||__fsL103729.loc.indexOf("粮油")>=0?"干货仓"
    :__fsL103729.loc.indexOf("吧台")>=0?"吧台仓":"后厨仓"}
}
function __fsc103733(__fsL103729){
__fsL103729.i.buyUnit=__fsL103729.i.buyUnit||__fsL103729.i.unit||"";
__fsL103729.i.buyRate=__fsL103729.i.buyRate||1;
__fsL103729.i.shelfDays=__fsL103729.i.shelfDays||0;
__fsL103729.i.maxQty=__fsL103729.i.maxQty||0;
(__fsL103729.i.batches||[]).forEach(function(b){if(!b.wh)b.wh=__fsL103729.i.warehouse||"后厨仓"})
}
function __fsd103731(Lup,__this,__args,i){var __fsL103729={__up:Lup,__this:__this,__args:__args};__fsL103729.i=i;var __hs=[__fsc103732,__fsc103733];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103729);if(__o&&__o.__r)return __o.v}}
function __fsp103730(__fsL103729){return (function (i){return __fsd103731(__fsL103729,this,arguments,i)})}
function __fsc103734(__fsL103729){
if(!Array.isArray(S.inventory))S.inventory=[];
if(!Array.isArray(S.suppliers))S.suppliers=[];
if(!Array.isArray(S.stockLedger))S.stockLedger=[];
if(!Array.isArray(S.purchaseOrders))S.purchaseOrders=[];
if(!Array.isArray(S.recipes))S.recipes=[];
if(!Array.isArray(S.countSheets))S.countSheets=[];
if(!Array.isArray(S.transfers))S.transfers=[];
if(!Array.isArray(S.issueSheets))S.issueSheets=[];
if(!Array.isArray(S.stockCloses))S.stockCloses=[];
if(!Array.isArray(S.semiJobs))S.semiJobs=[];
if(!Array.isArray(S.inboundDocs))S.inboundDocs=[];
}
function __fsc103735(__fsL103729){
if(!Array.isArray(S.stockDepts)||!S.stockDepts.length)
  S.stockDepts=["后厨","前厅","吧台","凉菜间","面点间"];
if(!S.stockPeriod||!S.stockPeriod.start){
  __fsL103729._pm=(localToday().slice(0,7));
  S.stockPeriod={name:__fsL103729._pm,start:__fsL103729._pm+"-01",
   end:__fsL103729._pm+"-"+String(new Date(+__fsL103729._pm.slice(0,4),+__fsL103729._pm.slice(5,7),0).getDate()).padStart(2,"0"),
   closed:false}}
if(!Array.isArray(S.warehouses)||!S.warehouses.length)
  S.warehouses=["后厨仓","冷藏仓","冷冻仓","干货仓","吧台仓"];
if(!S.stockRules)S.stockRules={autoDeduct:true,allowNegative:false,expireDays:3,
  costMode:"加权平均",countCycle:"每周",warnVoice:true,autoSoldout:false,
  approveAmt:1000,lossApproveAmt:0};
if(S.stockRules.costMode==="移动平均")S.stockRules.costMode="加权平均";
if(S.stockRules.approveAmt==null)S.stockRules.approveAmt=1000;
if(!S.stockRules.deductAt)S.stockRules.deductAt="checkout";
if(S.stockRules.lossApproveAmt==null)S.stockRules.lossApproveAmt=0;
void((S.inventory).forEach(__fsp103730(__fsL103729)));
}
function __fsc103736(__fsL103729){
if(!S._stockSeeded){S._stockSeeded=1;
  __fsL103729.fix=({"草鱼":["水产",16,"海鲜市场老王",2,"水产池"],"五花肉":["肉类",14,"鑫源肉类批发",3,"冷藏柜"],
   "干辣椒":["干货调料",18,"粮油副食批发",90,"干货架"],"豆腐":["蔬菜",1.5,"蔬菜配送中心",2,"冷藏柜"],
   "米饭原料大米":["粮油",2.6,"粮油副食批发",120,"粮油区"]});
  S.inventory.forEach(function(i){var f=__fsL103729.fix[i.name];if(f){i.cat=f[0];i.cost=f[1];
   i.supplier=f[2];i.expire=daysFromNow(f[3]);i.location=f[4]}});
  __fsL103729.seedI=([
   ["鸡腿","肉类",20,"斤",8,9,"鑫源肉类批发",3,"冷藏柜"],
   ["牛肉","肉类",8,"斤",5,32,"鑫源肉类批发",3,"冷藏柜"],
   ["猪里脊","肉类",10,"斤",5,16,"鑫源肉类批发",3,"冷藏柜"],
   ["虾仁","水产",6,"斤",4,38,"海鲜市场老王",5,"冷冻柜"],
   ["鸡蛋","冻品",60,"个",20,0.8,"蔬菜配送中心",10,"冷藏柜"],
   ["土豆","蔬菜",25,"斤",10,1.8,"蔬菜配送中心",7,"蔬菜架"],
   ["青椒","蔬菜",4,"斤",6,3.5,"蔬菜配送中心",3,"蔬菜架"],
   ["洋葱","蔬菜",12,"斤",5,2,"蔬菜配送中心",10,"蔬菜架"],
   ["生姜","蔬菜",5,"斤",3,6,"蔬菜配送中心",14,"蔬菜架"],
   ["大蒜","蔬菜",6,"斤",3,5,"蔬菜配送中心",20,"蔬菜架"],
   ["花椒","干货调料",2,"斤",2,45,"粮油副食批发",180,"干货架"],
   ["豆瓣酱","干货调料",8,"斤",3,7,"粮油副食批发",120,"干货架"],
   ["食用油","粮油",30,"斤",10,5.5,"粮油副食批发",90,"粮油区"],
   ["酱油","干货调料",10,"瓶",4,6,"粮油副食批发",180,"干货架"],
   ["面粉","粮油",20,"斤",8,2.2,"粮油副食批发",60,"粮油区"],
   ["面条","粮油",15,"斤",6,3,"粮油副食批发",30,"粮油区"],
   ["冰粉粉","干货调料",5,"斤",2,12,"粮油副食批发",90,"干货架"],
   ["酸梅汤原料","干货调料",4,"斤",2,15,"粮油副食批发",90,"干货架"],
   ["可乐","酒水饮料",48,"罐",24,2.2,"酒水饮料经销商",120,"酒水区"],
   ["啤酒","酒水饮料",36,"瓶",24,3.5,"酒水饮料经销商",90,"酒水区"],
   ["鲜榨橙汁原料橙子","蔬菜",18,"斤",8,4,"蔬菜配送中心",5,"冷藏柜"],
   ["餐巾纸","餐具耗材",20,"包",10,3,"餐具耗材商城",365,"耗材柜"],
   ["打包盒","餐具耗材",200,"个",100,0.6,"餐具耗材商城",365,"耗材柜"],
   ["一次性筷子","餐具耗材",300,"双",100,0.15,"餐具耗材商城",365,"耗材柜"],
   ["洗洁精","餐具耗材",4,"桶",2,18,"餐具耗材商城",180,"耗材柜"]]);
  __fsL103729.seedI.forEach(function(a){if(S.inventory.some(function(i){return i.name===a[0]}))return;
   S.inventory.push({id:uid("s"),name:a[0],cat:a[1],qty:a[2],unit:a[3],warn:a[4],cost:a[5],
    supplier:a[6],expire:daysFromNow(a[7]),location:a[8],loss:0})});
  S.suppliers=[
   {id:uid("sup"),name:"鑫源肉类批发",contact:"刘老板",phone:"13800001111",cats:"肉类",terms:"月结30天"},
   {id:uid("sup"),name:"海鲜市场老王",contact:"王师傅",phone:"13900002222",cats:"水产",terms:"现结"},
   {id:uid("sup"),name:"蔬菜配送中心",contact:"陈姐",phone:"13700003333",cats:"蔬菜,冻品",terms:"周结"},
   {id:uid("sup"),name:"粮油副食批发",contact:"赵经理",phone:"13600004444",cats:"粮油,干货调料",terms:"月结30天"},
   {id:uid("sup"),name:"酒水饮料经销商",contact:"孙老板",phone:"13500005555",cats:"酒水饮料",terms:"月结15天"},
   {id:uid("sup"),name:"餐具耗材商城",contact:"客服小周",phone:"13400006666",cats:"餐具耗材",terms:"现结"}];
  S.recipes=[
   {id:uid("rc"),dish:"招牌水煮鱼",items:[{name:"草鱼",qty:1},{name:"干辣椒",qty:0.2},{name:"花椒",qty:0.05},{name:"豆瓣酱",qty:0.1}]},
   {id:uid("rc"),dish:"毛血旺",items:[{name:"豆腐",qty:1},{name:"五花肉",qty:0.3},{name:"干辣椒",qty:0.15}]},
   {id:uid("rc"),dish:"辣子鸡",items:[{name:"鸡腿",qty:1},{name:"干辣椒",qty:0.3},{name:"花椒",qty:0.03}]},
   {id:uid("rc"),dish:"回锅肉",items:[{name:"五花肉",qty:0.5},{name:"青椒",qty:0.3}]},
   {id:uid("rc"),dish:"麻婆豆腐",items:[{name:"豆腐",qty:2},{name:"牛肉",qty:0.2},{name:"豆瓣酱",qty:0.1}]},
   {id:uid("rc"),dish:"鱼香肉丝",items:[{name:"猪里脊",qty:0.4},{name:"青椒",qty:0.2}]},
   {id:uid("rc"),dish:"米饭",items:[{name:"米饭原料大米",qty:0.2}]},
   {id:uid("rc"),dish:"担担面",items:[{name:"面条",qty:0.3},{name:"猪里脊",qty:0.1}]},
   {id:uid("rc"),dish:"手工水饺",items:[{name:"面粉",qty:0.3},{name:"五花肉",qty:0.2}]},
   {id:uid("rc"),dish:"冰粉",items:[{name:"冰粉粉",qty:0.05}]},
   {id:uid("rc"),dish:"酸梅汤",items:[{name:"酸梅汤原料",qty:0.05}]},
   {id:uid("rc"),dish:"可乐",items:[{name:"可乐",qty:1}]}];
  S.purchaseOrders=[{id:uid("po"),no:"CG"+localToday().replace(/-/g,"")+"01",
   supplier:"蔬菜配送中心",status:"待到货",createdAt:localToday()+" "+nowT(),
   items:[{name:"青椒",qty:10,unit:"斤",price:3.5},{name:"土豆",qty:20,unit:"斤",price:1.8}]}];
  S.inventory.slice(0,6).forEach(function(i){
   S.stockLedger.push({id:uid("sl"),time:localToday()+" "+nowT(),type:"期初库存",
    name:i.name,qty:i.qty,unit:i.unit,note:"建账期初",balance:i.qty})});
 }
S.inventory.forEach(invReconcile);
}
function ensureStockCfg(){var __fsL103729={__this:this,__args:arguments};var __hs=[__fsc103734,__fsc103735,__fsc103736];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103729);if(__o&&__o.__r)return __o.v}}
function stockExpireDays(i){if(!i.expire)return 999;
 return Math.round((new Date(i.expire+"T00:00:00")-new Date(localToday()+"T00:00:00"))/86400000)}
function stockState(i){ensureStockCfg();
 if(i.qty<=0)return["已断货","b-off"];
 if(stockExpireDays(i)<0)return["已过期","b-off"];
 if(i.qty<=i.warn)return["低库存","b-busy"];
 if(stockExpireDays(i)<=S.stockRules.expireDays)return["临期","b-busy"];
 return["正常","b-free"]}
function __fsp103739(__fsL103737){return ((__fsL103737.extra&&__fsL103737.extra.no)||__fsL103737.pre+localToday().replace(/-/g,"")
   +String(S.stockLedgerSeq).padStart(4,"0"))}
function __fsp103740(__fsL103737){return ((__fsL103737.extra&&__fsL103737.extra.docId)||"")}
function __fsp103741(__fsL103737){return (__fsL103737.item.id||"")}
function __fsp103742(__fsL103737){return (__fsL103737.note||"")}
function __fsp103743(__fsL103737){return ((__fsL103737.extra&&__fsL103737.extra.by)||(typeof loginPersonName==="function"?loginPersonName():"")||"")}
function __fsp103744(__fsL103737){return ((__fsL103737.extra&&__fsL103737.extra.wh)||__fsL103737.item.warehouse||"")}
function __fsp103745(__fsL103737){return (__fsL103737.extra&&__fsL103737.extra.costAmt!=null?__fsL103737.extra.costAmt:undefined)}
function __fsp103746(__fsL103737){return ((__fsL103737.extra&&__fsL103737.extra.batchAlloc)||undefined)}
function __fsp103747(__fsL103737){return (__fsL103737.amtOverride!=null?Math.round(__fsL103737.amtOverride*100)/100
   :Math.round(__fsL103737.qty*(__fsL103737.item.cost||0)*100)/100)}
function __fsp103738(__fsL103737){return (({id:(uid("sl")),_seq:(S.stockLedgerSeq),no:__fsp103739(__fsL103737),docId:__fsp103740(__fsL103737),time:(localToday()+" "+nowT()),type:(__fsL103737.type),invId:__fsp103741(__fsL103737),name:(__fsL103737.item.name),qty:(__fsL103737.qty),unit:(__fsL103737.item.unit),note:__fsp103742(__fsL103737),balance:(__fsL103737.item.qty),by:__fsp103743(__fsL103737),wh:__fsp103744(__fsL103737),costAmt:__fsp103745(__fsL103737),batchAlloc:__fsp103746(__fsL103737),amt:__fsp103747(__fsL103737)}))}
function __fsc103748(__fsL103737){
__fsL103737.pre=({"入库":"RK","采购入库":"RK","出库":"CK","售出扣减":"KC",
  "损耗":"SH","盘点调整":"PD","采购退货":"TH","新增原料":"XZ",
  "调拨出库":"DB","调拨入库":"DB","领料出库":"LL",
  "导入更新":"DR","期初库存":"QC"}[__fsL103737.type]||"KC");
if(!(S.stockLedgerSeq>0))S.stockLedgerSeq=(S.stockLedger||[]).length
  +(S.stockLedgerArchive||[]).length;
S.stockLedgerSeq++;
void((S.stockLedger).unshift(__fsp103738(__fsL103737)));
ledgerArchiveOverflow("stockLedger","stockLedgerArchive",20000)
}
function stockLedgerAdd(type,item,qty,note,amtOverride,extra){var __fsL103737={__this:this,__args:arguments};__fsL103737.type=type;__fsL103737.item=item;__fsL103737.qty=qty;__fsL103737.note=note;__fsL103737.amtOverride=amtOverride;__fsL103737.extra=extra;var __hs=[__fsc103748];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103737);if(__o&&__o.__r)return __o.v}}
/* ---------- 库存重做：页签 / 批次效期 / 成本卡 / 单据 ---------- */
var stockTab="list",stkRepRange="30",ccQ="",ccFilter="全部",ccCat="全部",countCat="全部",
 ledgerType="全部",ledgerQ="",ledgerN=50,ledgerFrom="",ledgerTo="",ledgerBy="全部",ledgerWh="全部";
var STOCK_TABS=[["list","原料库存"],["cost","成本卡"],["buy","采购补货"],
 ["sup","供应商"],["count","盘点"],["loss","损耗"],
 ["ledger","出入库流水"],["report","库存报表"],
 ["transfer","调拨领料"],["settle","对账月结"],["set","设置"]];
function stockTabOf(anchor){
 return {stkList:"list",stkRecipe:"cost",stkBuy:"buy",stkSup:"sup",
  stkCount:"count",stkLoss:"loss",stkLedger:"ledger",
  stkReport2:"report",stkTransfer:"transfer",stkSettle:"settle",
  stkReport:"set"}[anchor]||"list"}
function invByName(n){return S.inventory.filter(function(i){return i.name===n})[0]}
function invById(id){return S.inventory.filter(function(i){return i.id===id})[0]}
function r2(n){return decRound(n,2)}
function r3(n){return Math.round(n*1000)/1000}
function r6(n){return Math.round(n*1000000)/1000000}
/* 批次：每批数量/进价/到期日；库存数量=批次合计，成本价=剩余批次加权平均 */
/* 批次唯一ID：旧批次无ID或ID重复时补生成，召回等按ID定位不按价/效期猜 */
function ensureBatchIds(i){
 if(!i||!Array.isArray(i.batches))return false;
 var seen={},changed=false;
 i.batches.forEach(function(b){
  if(!b.id||seen[b.id]){b.id=uid("bt");changed=true}
  seen[b.id]=1});
 return changed}
function invSync(i){
 i.batches=(i.batches||[]).filter(function(b){return b.qty>0.0001});
 ensureBatchIds(i);
 var q=i.batches.reduce(function(n,b){return n+b.qty},0);
 if(q>0){i.qty=r3(q-(i._qtyDebt||0));
  i.cost=Math.round(i.batches.reduce(function(n,b){return n+b.qty*(b.price||0)},0)/q*10000)/10000;
  var ex=i.batches.map(function(b){return b.expire||""}).filter(Boolean).sort();
  if(ex.length)i.expire=ex[0]}
 else i.qty=i._qtyDebt>0?r3(-i._qtyDebt):(i.qty<0?r3(i.qty):0);
 return i}
function invReconcile(i){
 if(!Array.isArray(i.batches))i.batches=[];
 var q=i.batches.reduce(function(n,b){return n+b.qty},0);
 var diff=r3((i.qty||0)-q);
 if(diff>0.0001)i.batches.push({qty:diff,price:i.cost||0,
  expire:i.expire||"",inAt:"期初",wh:i.warehouse||"后厨仓"});
 else if(diff<-0.0001)invConsume(i,-diff,true);
 invSync(i);return i}
function invAdd(i,qty,price,expire,wh){
 if(qty<=0)return i;
 if(!Array.isArray(i.batches))i.batches=[];
 if(i._qtyDebt>0){/* 过期禁耗欠量先抵补入库，过期批次本身不动 */
  var repay=Math.min(i._qtyDebt,qty);
  i._qtyDebt=r3(i._qtyDebt-repay);qty=r3(qty-repay);
  if(qty<=0)return invSync(i)}
 else if(i.qty<0){/* 负库存先抵欠账，补入库先还欠的 */
  qty=r3(qty+i.qty);
  if(qty<=0){i.qty=qty;return i}
  i.qty=0}
 i.batches.push({qty:r3(qty),price:price>0?price:(i.cost||0),
  expire:expire||i.expire||"",inAt:localToday(),
  wh:wh||i.warehouse||"后厨仓"});
 return invSync(i)}
/* 可售可用量：过期批次不计（T280 过期禁耗），欠量抵扣 */
function invAvailQty(i){
 var bs=(i.batches||[]).filter(function(b){return b.qty>0});
 if(!bs.length)return (i.expire&&i.expire<localToday())?0:Math.max(0,i.qty||0);
 return r3(Math.max(0,bs.filter(function(b){
  return !b.quarantine&&(!b.expire||b.expire>=localToday())})
  .reduce(function(n,b){return n+b.qty},0)-(i._qtyDebt||0)))}
/* 分仓库存：批次带仓库，原料总数=各仓合计 */
function invWhQty(i,wh){
 return r3((i.batches||[]).filter(function(b){
  return (b.wh||i.warehouse||"后厨仓")===wh})
  .reduce(function(n,b){return n+b.qty},0))}
function invWhDist(i){
 var m={};
 (i.batches||[]).forEach(function(b){
  var w=b.wh||i.warehouse||"后厨仓";
  m[w]=r3((m[w]||0)+b.qty)});
 return Object.keys(m).filter(function(w){return m[w]>0})
  .map(function(w){return w+" "+m[w]+i.unit}).join("、")||"无库存"}
/* 仓间移库记批次分配: 移入批次保留原批次ID/价/效期/待检标记,
   alloc 供撤销时精确退回(不拿调入仓其他批次顶替) */
function __fsc103750(__fsL103749){
__fsL103749.takeFrom=function takeFrom(b,take){
  if(take<=0.0001)return;
  b.qty=r6(b.qty-take);__fsL103749.amt+=take*(b.price||0);
  __fsL103749.moved.push({qty:r6(take),price:b.price||0,expire:b.expire||"",
   inAt:b.inAt||localToday(),wh:__fsL103749.to,origBatchId:b.id||"",
   quarantine:b.quarantine?true:undefined});
  if(__fsL103749.alloc)__fsL103749.alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:b.price||0,
   expire:b.expire||"",inAt:b.inAt||"",wh:__fsL103749.from,
   quarantine:!!b.quarantine,restored:0})};
}
function __fsc103751(__fsL103749){
if(invWhQty(__fsL103749.i,__fsL103749.from)<__fsL103749.qty-0.0001)return {__r:1,v:(null)};
__fsL103749.mode=((S.stockRules&&S.stockRules.costMode)||"加权平均");
__fsL103749.alloc=((__fsL103749.opts&&Array.isArray(__fsL103749.opts.alloc))?__fsL103749.opts.alloc:null);
__fsL103749.inFrom=(function(b){return (b.wh||__fsL103749.i.warehouse||"后厨仓")===__fsL103749.from});
__fsL103749.order=((__fsL103749.i.batches||[]).filter(__fsL103749.inFrom));__fsL103749.amt=(0);__fsL103749.moved=([]);
}
function __fsc103752(__fsL103749){
if(__fsL103749.mode==="加权平均"||__fsL103749.mode==="移动平均"){
  __fsL103749.whTot=(__fsL103749.order.reduce(function(n,b){return n+b.qty},0));
  if(__fsL103749.whTot>0)__fsL103749.order.forEach(function(b){
   __fsL103749.takeFrom(b,b.qty*Math.min(__fsL103749.qty,__fsL103749.whTot)/__fsL103749.whTot)})}
 else{
  if(__fsL103749.mode==="后进先出")__fsL103749.order=__fsL103749.order.slice().reverse();
  else if(__fsL103749.mode==="批次")__fsL103749.order=__fsL103749.order.slice().sort(function(a,b){
   return (a.expire||"9999")<(b.expire||"9999")?-1:1});
  __fsL103749.left=(__fsL103749.qty);
  __fsL103749.order.forEach(function(b){if(__fsL103749.left<=0.0001)return;
   var take=Math.min(b.qty,__fsL103749.left);__fsL103749.takeFrom(b,take);
   __fsL103749.left=r3(__fsL103749.left-take)})}
__fsL103749.moved.forEach(function(b){__fsL103749.i.batches.push(b)});
invSync(__fsL103749.i);
return {__r:1,v:(r2(__fsL103749.amt))};
}
function invMoveWh(i,from,to,qty,opts){var __fsL103749={__this:this,__args:arguments};__fsL103749.i=i;__fsL103749.from=from;__fsL103749.to=to;__fsL103749.qty=qty;__fsL103749.opts=opts;var __hs=[__fsc103750,__fsc103751,__fsc103752];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103749);if(__o&&__o.__r)return __o.v}}
/* 按 alloc 撤销移库: 只退当时移入的批次切片, 切片已被用掉则拒绝
   且不改库存(先全量预检再落账); opts.checkOnly 只预检不落账 */
function __fsc103756(__fsL103753){
if(!__fsL103753.__up.ok)return {__r:1,v:undefined};
__fsL103753.left=(r3((+__fsL103753.a.qty||0)-(+__fsL103753.a.restored||0)));
if(__fsL103753.left<=0.0001)return {__r:1,v:undefined};
__fsL103753.__up.total=r3(__fsL103753.__up.total+__fsL103753.left);
}
function __fsc103757(__fsL103753){
__fsL103753.cands=((__fsL103753.__up.i.batches||[]).filter(function(b){
   return (b.wh||__fsL103753.__up.i.warehouse||"后厨仓")===__fsL103753.__up.from
    &&!!b.quarantine===!!__fsL103753.a.quarantine
    &&Math.abs((b.price||0)-(+__fsL103753.a.price||0))<0.0001
    &&(b.expire||"")===(__fsL103753.a.expire||"")
    &&(__fsL103753.a.batchId?b.origBatchId===__fsL103753.a.batchId:!b.origBatchId)}));
__fsL103753.cands.forEach(function(b){
   if(__fsL103753.left<=0.0001)return;
   var take=Math.min(b.qty,__fsL103753.left);
   __fsL103753.__up.plan.push({b:b,a:__fsL103753.a,take:take});__fsL103753.left=r3(__fsL103753.left-take)});
}
function __fsc103758(__fsL103753){
if(__fsL103753.left>0.0001)__fsL103753.__up.ok=false
}
function __fsd103755(Lup,__this,__args,a){var __fsL103753={__up:Lup,__this:__this,__args:__args};__fsL103753.a=a;var __hs=[__fsc103756,__fsc103757,__fsc103758];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103753);if(__o&&__o.__r)return __o.v}}
function __fsp103754(__fsL103753){return (function (a){return __fsd103755(__fsL103753,this,arguments,a)})}
function __fsc103759(__fsL103753){
if(!Array.isArray(__fsL103753.alloc)||!__fsL103753.alloc.length)return {__r:1,v:(null)};
__fsL103753.plan=([]);__fsL103753.total=(0);__fsL103753.amt=(0);__fsL103753.ok=(true);
void((__fsL103753.alloc).forEach(__fsp103754(__fsL103753)));
if(!__fsL103753.ok||__fsL103753.total<=0.0001)return {__r:1,v:(null)};
__fsL103753.plan.forEach(function(p){__fsL103753.amt+=p.take*(+p.a.price||0)});
if(__fsL103753.opts&&__fsL103753.opts.checkOnly)return {__r:1,v:(r2(__fsL103753.amt))};
__fsL103753.plan.forEach(function(p){
  p.b.qty=r6(p.b.qty-p.take);
  p.a.restored=r3((+p.a.restored||0)+p.take);
  __fsL103753.i.batches.push({qty:r6(p.take),price:+p.a.price||0,
   expire:p.a.expire||"",inAt:p.a.inAt||localToday(),wh:__fsL103753.to,
   origBatchId:p.a.batchId||"",
   quarantine:p.a.quarantine?true:undefined})});
invSync(__fsL103753.i);
return {__r:1,v:(r2(__fsL103753.amt))};
}
function invUndoMoveWh(i,alloc,from,to,opts){var __fsL103753={__this:this,__args:arguments};__fsL103753.i=i;__fsL103753.alloc=alloc;__fsL103753.from=from;__fsL103753.to=to;__fsL103753.opts=opts;var __hs=[__fsc103759];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103753);if(__o&&__o.__r)return __o.v}}
function __fsc103761(__fsL103760){
__fsL103760._allocPush=function _allocPush(b,take){
  if(__fsL103760._alloc&&take>0.0001)__fsL103760._alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:b.price||0,
   expire:b.expire||"",inAt:b.inAt||"",wh:b.wh||__fsL103760.i.warehouse||"后厨仓",
   restored:0})};
}
function __fsc103762(__fsL103760){
__fsL103760.tot=(__fsL103760.elig.reduce(function(n,b){return n+b.qty},0));
__fsL103760.avg=(__fsL103760.tot>0?__fsL103760.elig.reduce(function(n,b){
   return n+b.qty*(b.price||0)},0)/__fsL103760.tot:__fsL103760.costNow);
__fsL103760.takeAll=(Math.min(__fsL103760.qty,__fsL103760.tot));
__fsL103760.amt=__fsL103760.takeAll*__fsL103760.avg;
if(__fsL103760.tot>0)__fsL103760.elig.forEach(function(b){
   __fsL103760._allocPush(b,b.qty*__fsL103760.takeAll/__fsL103760.tot);
   b.qty=r6(b.qty*(__fsL103760.tot-__fsL103760.takeAll)/__fsL103760.tot)});
__fsL103760.leftW=(r3(__fsL103760.qty-__fsL103760.takeAll));
if(__fsL103760.leftW>0){__fsL103760.amt+=__fsL103760.leftW*(__fsL103760.avg||__fsL103760.costNow);
   if(__fsL103760._alloc)__fsL103760._alloc.push({batchId:"",qty:__fsL103760.leftW,price:__fsL103760.avg||__fsL103760.costNow,
    expire:"",inAt:"",wh:"待检仓",untraced:true,restored:0})}
if(__fsL103760.noExp&&__fsL103760.leftW>0.0001)__fsL103760.i._qtyDebt=r3((__fsL103760.i._qtyDebt||0)+__fsL103760.leftW);
}
function __fsc103763(__fsL103760){
if(!__fsL103760.skipSync){invSync(__fsL103760.i);
   if(!__fsL103760.noExp&&__fsL103760.leftW>0.0001)__fsL103760.i.qty=r3((__fsL103760.i.qty||0)-__fsL103760.leftW)}
return {__r:1,v:(__fsL103760.amt)};
}
function __fsc103765(__fsL103760){
if(!Array.isArray(__fsL103760.i.batches))__fsL103760.i.batches=[];
__fsL103760.mode=((S.stockRules&&S.stockRules.costMode)||"加权平均");
__fsL103760.amt=(0);__fsL103760.costNow=(__fsL103760.i.cost||0);
__fsL103760.noExp=(!!(__fsL103760.opts&&__fsL103760.opts.excludeExpired));
__fsL103760.elig=(__fsL103760.i.batches.filter(function(b){
  return (__fsL103760.opts&&__fsL103760.opts.allowQuarantine||!b.quarantine)
   &&(!__fsL103760.noExp||!b.expire||b.expire>=localToday())}));
__fsL103760._alloc=((__fsL103760.opts&&Array.isArray(__fsL103760.opts.alloc))?__fsL103760.opts.alloc:null);
}
function __fsc103766(__fsL103760){
if(__fsL103760.mode==="加权平均"||__fsL103760.mode==="移动平均"){var __fso103764=__fsc103762(__fsL103760);if(!__fso103764)__fso103764=__fsc103763(__fsL103760);if(__fso103764&&(__fso103764.__r||__fso103764.__b||__fso103764.__c))return __fso103764;}
__fsL103760.order=(__fsL103760.elig.slice());
if(__fsL103760.mode==="后进先出")__fsL103760.order.reverse();
 else if(__fsL103760.mode==="批次")__fsL103760.order.sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
__fsL103760.left=(__fsL103760.qty);
}
function __fsc103767(__fsL103760){
__fsL103760.order.forEach(function(b){if(__fsL103760.left<=0.0001)return;
  var take=Math.min(b.qty,__fsL103760.left);__fsL103760._allocPush(b,take);
  b.qty=r6(b.qty-take);
  __fsL103760.left=r3(__fsL103760.left-take);__fsL103760.amt+=take*(b.price||0)});
if(__fsL103760.left>0){__fsL103760.amt+=__fsL103760.left*__fsL103760.costNow;
  if(__fsL103760._alloc)__fsL103760._alloc.push({batchId:"",qty:__fsL103760.left,price:__fsL103760.costNow,
   expire:"",inAt:"",wh:"待检仓",untraced:true,restored:0})}
if(__fsL103760.noExp&&__fsL103760.left>0.0001)__fsL103760.i._qtyDebt=r3((__fsL103760.i._qtyDebt||0)+__fsL103760.left);
if(!__fsL103760.skipSync){invSync(__fsL103760.i);
  if(!__fsL103760.noExp&&__fsL103760.left>0.0001)__fsL103760.i.qty=r3((__fsL103760.i.qty||0)-__fsL103760.left)}
return {__r:1,v:(__fsL103760.amt)};
}
function invConsume(i,qty,skipSync,opts){var __fsL103760={__this:this,__args:arguments};__fsL103760.i=i;__fsL103760.qty=qty;__fsL103760.skipSync=skipSync;__fsL103760.opts=opts;var __hs=[__fsc103761,__fsc103765,__fsc103766,__fsc103767];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103760);if(__o&&__o.__r)return __o.v}}
/* 只扣指定仓库的批次（门店调拨）：加权平均按全仓成本计价并保持单位成本不变，
   先进/后进/批次按该仓批次价计价 */
function __fsc103769(__fsL103768){
__fsL103768.allocPush=function allocPush(b,take,price){
  if(__fsL103768.alloc&&take>0.0001)__fsL103768.alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:price,
   expire:b.expire||"",inAt:b.inAt||"",wh:__fsL103768.wh,restored:0})};
__fsL103768.allocUntraced=function allocUntraced(left,price){
  if(__fsL103768.alloc&&left>0.0001)__fsL103768.alloc.push({batchId:"",
   qty:Math.round(left*1000)/1000,price:price,expire:"",inAt:"",
   wh:"待检仓",untraced:true,restored:0})};
}
function __fsc103770(__fsL103768){
__fsL103768.tot=(__fsL103768.i.batches.filter(__fsL103768.elig).reduce(function(n,b){
   return n+b.qty},0));
__fsL103768.avg=(__fsL103768.tot>0?__fsL103768.i.batches.filter(__fsL103768.elig).reduce(function(n,b){
   return n+b.qty*(b.price||0)},0)/__fsL103768.tot:(__fsL103768.i.cost||0));
__fsL103768.whTot=(__fsL103768.i.batches.filter(__fsL103768.inWh).reduce(function(n,b){
   return n+b.qty},0));
__fsL103768.takeAll=(Math.min(__fsL103768.qty,__fsL103768.whTot));__fsL103768.amt=(__fsL103768.qty*__fsL103768.avg);
if(__fsL103768.whTot>0)__fsL103768.i.batches.forEach(function(b){if(__fsL103768.inWh(b)){
   var take=b.qty*__fsL103768.takeAll/__fsL103768.whTot;
   __fsL103768.allocPush(b,take,Math.round(__fsL103768.avg*10000)/10000);
   b.qty=r6(b.qty-take)}});
invSync(__fsL103768.i);
__fsL103768.leftW=(r3(__fsL103768.qty-__fsL103768.takeAll));
if(__fsL103768.leftW>0.0001){__fsL103768.i.qty=r3((__fsL103768.i.qty||0)-__fsL103768.leftW);
   __fsL103768.allocUntraced(__fsL103768.leftW,__fsL103768.avg)}
__fsL103768.rem=(__fsL103768.i.batches.filter(__fsL103768.elig));
__fsL103768.remQty=(__fsL103768.rem.reduce(function(n,b){return n+b.qty},0));
__fsL103768.remVal=(__fsL103768.rem.reduce(function(n,b){
   return n+b.qty*(b.price||0)},0));
if(__fsL103768.remQty>0&&__fsL103768.remVal>0&&__fsL103768.avg>0){
   __fsL103768.factor=((__fsL103768.remQty*__fsL103768.avg)/__fsL103768.remVal);
   if(Math.abs(__fsL103768.factor-1)>0.000001)__fsL103768.rem.forEach(function(b){
    b.price=Math.round((b.price||0)*__fsL103768.factor*10000)/10000});
   invSync(__fsL103768.i)}
return {__r:1,v:(__fsL103768.amt)};
}
function __fsc103772(__fsL103768){
if(!Array.isArray(__fsL103768.i.batches))__fsL103768.i.batches=[];
__fsL103768.mode=((S.stockRules&&S.stockRules.costMode)||"加权平均");
__fsL103768.alloc=((__fsL103768.opts&&Array.isArray(__fsL103768.opts.alloc))?__fsL103768.opts.alloc:null);
__fsL103768.elig=(function(b){return !b.quarantine});
__fsL103768.inWh=(function(b){return __fsL103768.elig(b)
  &&(b.wh||__fsL103768.i.warehouse||"后厨仓")===__fsL103768.wh});
}
function __fsc103773(__fsL103768){
if(__fsL103768.mode==="加权平均"||__fsL103768.mode==="移动平均"){var __fso103771=__fsc103770(__fsL103768);if(__fso103771&&(__fso103771.__r||__fso103771.__b||__fso103771.__c))return __fso103771;}
__fsL103768.order=(__fsL103768.i.batches.filter(__fsL103768.inWh));
if(__fsL103768.mode==="后进先出")__fsL103768.order=__fsL103768.order.slice().reverse();
 else if(__fsL103768.mode==="批次")__fsL103768.order=__fsL103768.order.slice().sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
__fsL103768.left=(__fsL103768.qty);__fsL103768.amt2=(0);__fsL103768.costNow=(__fsL103768.i.cost||0);
}
function __fsc103774(__fsL103768){
__fsL103768.order.forEach(function(b){if(__fsL103768.left<=0.0001)return;
  var take=Math.min(b.qty,__fsL103768.left);__fsL103768.allocPush(b,take,b.price||0);
  b.qty=r6(b.qty-take);
  __fsL103768.left=r3(__fsL103768.left-take);__fsL103768.amt2+=take*(b.price||0)});
if(__fsL103768.left>0){__fsL103768.amt2+=__fsL103768.left*__fsL103768.costNow;__fsL103768.allocUntraced(__fsL103768.left,__fsL103768.costNow)}
invSync(__fsL103768.i);
if(__fsL103768.left>0.0001)__fsL103768.i.qty=r3((__fsL103768.i.qty||0)-__fsL103768.left);
return {__r:1,v:(__fsL103768.amt2)};
}
function invConsumeWh(i,wh,qty,opts){var __fsL103768={__this:this,__args:arguments};__fsL103768.i=i;__fsL103768.wh=wh;__fsL103768.qty=qty;__fsL103768.opts=opts;var __hs=[__fsc103769,__fsc103772,__fsc103773,__fsc103774];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103768);if(__o&&__o.__r)return __o.v}}
/* 回库按原批次分配恢复价/效期/仓; 无追溯部分进待检仓不可售 */
function invRestoreMove(inv,m,dq){
 if(!Array.isArray(inv.batches))inv.batches=[];
 var plan=restoreAllocPlan((m&&m.batchAlloc)||[],dq),amt=0;
 plan.parts.forEach(function(part){
  inv.batches.push({qty:part.qty,price:part.price,
   expire:part.expire,inAt:part.inAt||localToday(),
   wh:part.untraced?"待检仓":(part.wh||inv.warehouse||"后厨仓"),
   origBatchId:part.batchId||"",
   quarantine:(part.untraced||part.quarantine)?true:undefined});
  amt+=part.qty*part.price});
 if(plan.untraced>0){
  inv.batches.push({qty:plan.untraced,price:inv.cost||0,expire:"",
   inAt:localToday(),wh:"待检仓",quarantine:true});
  amt+=plan.untraced*(inv.cost||0)}
 invSync(inv);
 return{amt:Math.round(amt*100)/100,untraced:plan.untraced
  +plan.parts.filter(function(x){return x.untraced})
   .reduce(function(a,x){return a+x.qty},0)}}
function invDailyUse(i){
 var since=daysAgo(13),out=0;
 (S.stockLedger||[]).forEach(function(x){
  if(x.name!==i.name)return;
  if(String(x.time||"").slice(0,10)<since)return;
  if(x.type==="售出扣减"||x.type==="出库")out+=-x.qty});
 return out/14}
function invSuggest(i){
 var daily=invDailyUse(i);
 var need=Math.max(i.warn*2,Math.ceil(daily*7));
 return Math.max(0,Math.ceil(need-i.qty))}

/* ---------- 批量快速入库：正规入库单草稿 -> 整单校验 -> 一次过账 ----------
   一张单一个单号；流水逐行带同一单号。带入采购单时过账同步已收数量，
   数量封顶为订货剩余量，避免重复入库。草稿存 S.inboundDocs，关窗可续填。 */
var sbi=null;
function sbiNewNo(){ensureStockCfg();
 var base="RK"+localToday().replace(/-/g,""),n=(S.inboundDocs||[]).length+1,no;
 do{no=base+String(n).padStart(3,"0");n++}
 while((S.inboundDocs||[]).some(function(d){return d.no===no}));
 return no}
function sbiPeople(){var out=[],add=function(n){n=String(n||"").trim();
  if(n&&out.indexOf(n)<0)out.push(n)};
 add(typeof loginPersonName==="function"?loginPersonName():"");
 (S.staff||S.employees||[]).forEach(function(m){add(m&&m.name)});return out}
function sbiBlank(){return {id:"",no:sbiNewNo(),type:"采购入库",supplier:"",
 warehouse:(S.warehouses||["后厨仓"])[0]||"后厨仓",
 by:sbiPeople()[0]||"",sourcePoId:"",filter:"cat",cat1:"",cat2:"",q:"",paste:"",msg:"",lines:{}}}
function sbiLine(i){if(!sbi.lines[i.id])sbi.lines[i.id]={
  qty:"",price:i.cost||0,expire:i.shelfDays?daysFromNow(i.shelfDays):daysFromNow(30),
  unitMode:"stock"};return sbi.lines[i.id]}
function sbiRate(i,l){return l.unitMode==="buy"?(i.buyRate||1):1}
function sbiStockQty(i,l){return r3((parseFloat(l.qty)||0)*sbiRate(i,l))}
function sbiStockPrice(i,l){var p=parseFloat(l.price);
 if(isNaN(p))p=i.cost||0;return Math.round(p/sbiRate(i,l)*10000)/10000}
function sbiFilled(){return S.inventory.filter(function(i){
 if(i.enabled===false)return false;
 var l=sbi.lines[i.id];return l&&(parseFloat(l.qty)||0)>0})}
function sbiTotals(){var rows=sbiFilled(),amt=0,qty=0;
 rows.forEach(function(i){var l=sbi.lines[i.id];
  qty+=sbiStockQty(i,l);amt+=(parseFloat(l.qty)||0)*(parseFloat(l.price)||0)});
 return {n:rows.length,qty:r3(qty),amt:r2(amt)}}
function sbiSyncHead(){if(!sbi)return;
 var g=function(id){var e=document.getElementById(id);return e?e.value:null};
 if(g("sbi-type")!=null)sbi.type=g("sbi-type");
 if(g("sbi-supplier")!=null)sbi.supplier=g("sbi-supplier");
 if(g("sbi-warehouse")!=null)sbi.warehouse=g("sbi-warehouse");
 if(g("sbi-by")!=null)sbi.by=g("sbi-by");
 if(g("sbi-source")!=null)sbi.sourcePoId=g("sbi-source");
 if(g("sbi-paste")!=null)sbi.paste=g("sbi-paste")}
function sbiCatHome(){return sbi.filter==="cat"&&!sbi.cat1
 &&!(sbi.q||"").trim()}
function __fsc103779(__fsL103775){
if(__fsL103775.i.enabled===false)return {__r:1,v:(false)};
__fsL103775.l=(sbiLine(__fsL103775.i));
if(sbi.filter==="low"&&__fsL103775.i.qty>__fsL103775.i.warn)return {__r:1,v:(false)};
if(sbi.filter==="filled"&&!((parseFloat(__fsL103775.l.qty)||0)>0))return {__r:1,v:(false)};
if(sbi.filter==="supplier"&&(!sbi.supplier||__fsL103775.i.supplier!==sbi.supplier))return {__r:1,v:(false)};
}
function __fsc103780(__fsL103775){
if(!__fsL103775.__up.q&&sbi.filter==="cat"){
   if(sbi.cat1&&(__fsL103775.i.cat1||"未分类")!==sbi.cat1)return {__r:1,v:(false)};
   if(sbi.cat2&&(__fsL103775.i.cat2||"")!==sbi.cat2)return {__r:1,v:(false)};}
}
function __fsc103781(__fsL103775){
if(__fsL103775.__up.q&&(__fsL103775.i.name+" "+(__fsL103775.i.supplier||"")+" "+(__fsL103775.i.barcode||"")+" "
    +(__fsL103775.i.cat1||"")+" "+(__fsL103775.i.cat2||"")+" "+(__fsL103775.i.cat3||""))
    .toLowerCase().indexOf(__fsL103775.__up.q)<0)return {__r:1,v:(false)};
return {__r:1,v:(true)};
}
function __fsd103778(Lup,__this,__args,i){var __fsL103775={__up:Lup,__this:__this,__args:__args};__fsL103775.i=i;var __hs=[__fsc103779,__fsc103780,__fsc103781];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103775);if(__o&&__o.__r)return __o.v}}
function __fsp103777(__fsL103775){return (function (i){return __fsd103778(__fsL103775,this,arguments,i)})}
function __fsp103776(__fsL103775){return ((S.inventory).filter(__fsp103777(__fsL103775)))}
function __fsp103782(__fsL103775){return (function(a,b){
   var fa=(parseFloat(sbiLine(a).qty)||0)>0?0:1,
       fb=(parseFloat(sbiLine(b).qty)||0)>0?0:1;
   if(fa!==fb)return fa-fb;
   var la=a.qty<=a.warn?0:1,lb=b.qty<=b.warn?0:1;
   return la-lb})}
function __fsc103783(__fsL103775){
__fsL103775.q=((sbi.q||"").trim().toLowerCase());
if(sbiCatHome())return {__r:1,v:([])};
return {__r:1,v:(__fsp103776(__fsL103775).sort(__fsp103782(__fsL103775)))};
}
function sbiVisible(){var __fsL103775={__this:this,__args:arguments};var __hs=[__fsc103783];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103775);if(__o&&__o.__r)return __o.v}}
function sbiCatTilesHtml(){
 var groups={};var _tree=stockCatTree();
 Object.keys(_tree).forEach(function(c1){groups[c1]={};
  Object.keys(_tree[c1]).forEach(function(c2){
   groups[c1][c2]={n:0,low:0,filled:0}})})
 S.inventory.forEach(function(i){var c1=i.cat1||"未分类",c2=i.cat2||"其他";
  if(!groups[c1])groups[c1]={};
  if(!groups[c1][c2])groups[c1][c2]={n:0,low:0,filled:0};
  var g=groups[c1][c2];g.n++;
  if(i.qty<=i.warn)g.low++;
  var l=sbi.lines[i.id];if(l&&(parseFloat(l.qty)||0)>0)g.filled++});
 var h="";
 Object.keys(groups).forEach(function(c1){
  h+='<div style="padding:10px 2px 2px"><b style="font-size:17px">'
   +esc(c1)+'</b></div><div class="sbi-cat-tiles">'
   +Object.keys(groups[c1]).map(function(c2){var g=groups[c1][c2];
     return '<button type="button" class="sbi-cat-tile" data-c1="'+esc(c1)
      +'" data-c2="'+esc(c2)+'" onclick="sbiSetCat(this.dataset.c1,this.dataset.c2)">'
      +"<b>"+esc(c2)+"</b><div class=\"muted\" style=\"margin-top:5px\">"
      +g.n+" 种"+(g.low?" · 低库存 "+g.low:"")
      +(g.filled?" · 已填 "+g.filled:"")+"</div></button>"}).join("")
   +"</div>"});
 return h||'<p class="muted">暂无原料</p>'}
function sbiRowsHtml(){
 if(sbiCatHome())return sbiCatTilesHtml();
 var rows=sbiVisible();
 if(!rows.length)return '<p class="muted">没有符合的原料</p>';
 return rows.map(function(i){var l=sbiLine(i),filled=(parseFloat(l.qty)||0)>0;
  var unitHtml=(i.buyUnit&&i.buyUnit!==i.unit&&(i.buyRate||1)!==1)
   ?'<select aria-label="入库单位" onchange="sbiUnitChange(this)" data-id="'+esc(i.id)+'">'
    +'<option value="stock"'+(l.unitMode==="stock"?" selected":"")+">"+esc(i.unit)+"</option>"
    +'<option value="buy"'+(l.unitMode==="buy"?" selected":"")+">"+esc(i.buyUnit)
    +"（1"+esc(i.buyUnit)+"="+i.buyRate+esc(i.unit)+"）</option></select>"
   :"<span>"+esc(i.unit)+"</span>";
  return '<div class="sbi-row'+(filled?" filled":"")+'" data-row="'+i.id+'">'
   +'<div class="sbi-name"><b>'+esc(i.name)+'</b><div class="muted">现存 '
   +i.qty+esc(i.unit)+" · "+esc(i.supplier||"未设供应商")
   +(i.qty<=i.warn?' · <b style="color:#c93b32">低库存</b>':"")+"</div></div>"
   +'<input class="sbi-qty" data-id="'+esc(i.id)+'" type="number" step="any" min="0" '
   +'placeholder="入库数量" aria-label="'+esc(i.name)+'入库数量" value="'+esc(l.qty)+'" '
   +'oninput="sbiLineInput(this)" onkeydown="sbiQtyKey(event,this)">'
   +"<div>"+unitHtml+"</div>"
   +'<input data-id="'+esc(i.id)+'" data-field="price" type="number" step="any" min="0" '
   +'placeholder="单价" aria-label="'+esc(i.name)+'单价" value="'+esc(l.price)+'" '
   +'oninput="sbiLineInput(this)">'
   +'<input data-id="'+esc(i.id)+'" data-field="expire" type="date" aria-label="'
   +esc(i.name)+'到期日期" value="'+esc(l.expire||"")+'" onchange="sbiLineInput(this)">'
   +'<div class="sbi-quick"><button type="button" class="mini" onclick="sbiAddQty(\''
   +escJs(i.id)+'\',1)">+1</button><button type="button" class="mini" onclick="sbiAddQty(\''
   +escJs(i.id)+'\',5)">+5</button><button type="button" class="mini" onclick="sbiAddQty(\''
   +escJs(i.id)+'\',10)">+10</button></div></div>'}).join("")}
function sbiSummaryHtml(){var t=sbiTotals();
 return "<span>已填 <b>"+t.n+"</b> 种</span><span>合计金额 <b>"+money(t.amt)
  +"</b></span>"+(sbi.msg?'<span style="color:#c93b32">'+esc(sbi.msg)+"</span>":"")}
function sbiRefreshList(){var e=document.getElementById("sbi-list");
 if(e)e.innerHTML=sbiRowsHtml();sbiRefreshSummary()}
function sbiRefreshSummary(){var e=document.getElementById("sbi-sum");
 if(e)e.innerHTML=sbiSummaryHtml()}
function sbiLineInput(el){var i=invById(el.getAttribute("data-id"));if(!i)return;
 var l=sbiLine(i),f=el.getAttribute("data-field")||"qty";l[f]=el.value;
 var row=el.closest(".sbi-row");
 if(row)row.classList.toggle("filled",(parseFloat(l.qty)||0)>0);
 sbi.msg="";sbiRefreshSummary()}
function sbiQtyKey(e,el){if(e.key!=="Enter"||e.isComposing)return;
 e.preventDefault();
 if(e.ctrlKey||e.metaKey){sbiPost();return}
 var inputs=[].slice.call(document.querySelectorAll(".sbi-qty")),
  idx=inputs.indexOf(el),next=inputs[idx+1];
 if(next){next.focus();next.select()}}
function sbiAddQty(id,n){var i=invById(id);if(!i)return;var l=sbiLine(i);
 l.qty=r3((parseFloat(l.qty)||0)+n);
 var el=document.querySelector('.sbi-qty[data-id="'+id+'"]');
 if(el){el.value=l.qty;var row=el.closest(".sbi-row");
  if(row)row.classList.add("filled")}
 sbi.msg="";sbiRefreshSummary()}
function sbiUnitChange(el){var i=invById(el.getAttribute("data-id"));if(!i)return;
 var l=sbiLine(i),rate=i.buyRate||1;
 if(el.value!==l.unitMode){
  if(el.value==="buy"){if(l.qty!=="")l.qty=r3((parseFloat(l.qty)||0)/rate);
   l.price=r2((parseFloat(l.price)||0)*rate)}
  else{if(l.qty!=="")l.qty=r3((parseFloat(l.qty)||0)*rate);
   l.price=Math.round((parseFloat(l.price)||0)/rate*10000)/10000}
  l.unitMode=el.value}
 sbiRefreshList()}
function sbiSetFilter(f){sbiSyncHead();sbi.filter=f;
 if(f!=="cat"){sbi.cat1="";sbi.cat2=""}sbiOpen(true)}
function sbiSetCat(c1,c2){sbiSyncHead();sbi.filter="cat";
 sbi.cat1=c1||"";sbi.cat2=c2||"";sbiOpen(true)}
function sbiLastQty(i){var found=null;
 (S.stockLedger||[]).some(function(x){
  if((x.invId?x.invId===i.id:x.name===i.name)
   &&(x.type==="入库"||x.type==="采购入库")&&x.qty>0){found=x.qty;return true}
  return false});return found}
function sbiQuick(kind){sbiSyncHead();var n=0;
 if(kind==="clear"){Object.keys(sbi.lines).forEach(function(id){
   sbi.lines[id].qty=""});sbi.sourcePoId="";sbi.msg="数量已清空";sbiOpen(true);return}
 S.inventory.forEach(function(i){var l=sbiLine(i),q=null;
  if(kind==="suggest"&&i.qty<=i.warn)q=Math.max(1,invSuggest(i));
  else if(kind==="last")q=sbiLastQty(i);
  else if(kind==="supplier"&&sbi.supplier&&i.supplier===sbi.supplier)
   q=sbiLastQty(i)||(i.qty<=i.warn?Math.max(1,invSuggest(i)):null);
  if(q!=null&&q>0){l.qty=q;l.unitMode="stock";
   if(!(parseFloat(l.price)>0))l.price=i.cost||0;n++}});
 sbi.filter=n?"filled":"cat";
 sbi.msg=n?"已带入 "+n+" 种，只改数量就能整单入库":"没有可带入的数量";
 sbiOpen(true)}
function sbiSourceChange(el){sbiSyncHead();var po=poById(el.value);
 if(!po){sbi.msg="";sbiRefreshSummary();return}
 if(poInboundBlock(po)){sbi.sourcePoId="";sbi.msg=poInboundBlock(po);
  sbiOpen(true);return}
 sbi.supplier=po.supplier;sbi.type="采购入库";var n=0,missing=[];
 (po.items||[]).forEach(function(x){var i=invByName(x.name);
  var left=r3(Math.max(0,(x.qty||0)-(x.receivedQty||0)));
  if(!i){missing.push(x.name);return}
  if(left>0){var l=sbiLine(i);l.qty=left;l.unitMode="stock";
   l.price=x.price||i.cost||0;
   l.expire=i.shelfDays?daysFromNow(i.shelfDays):l.expire;n++}});
 sbi.filter="filled";
 sbi.msg="已带入采购单 "+po.no+" 剩余 "+n+" 种"
  +(missing.length?"；原料不存在："+missing.join("、"):"");
 sbiOpen(true)}
function __fsc103787(__fsL103784){
__fsL103784.line=(__fsL103784.raw.trim());
if(!__fsL103784.line)return {__r:1,v:undefined};
if(/^(原料|名称|品名|商品)/.test(__fsL103784.line)&&/数量/.test(__fsL103784.line))return {__r:1,v:undefined};
__fsL103784.inv=(null);__fsL103784.rest=(__fsL103784.line);
S.inventory.slice().sort(function(a,b){return b.name.length-a.name.length})
   .some(function(i){var key=i.barcode&&__fsL103784.line.indexOf(i.barcode)===0?i.barcode
     :__fsL103784.line.indexOf(i.name)===0?i.name:"";
    if(key){__fsL103784.inv=i;__fsL103784.rest=__fsL103784.line.slice(key.length);return true}return false});
if(!__fsL103784.inv){__fsL103784.first=(__fsL103784.line.split(/[\t,，;；| ]+/)[0]);
   __fsL103784.inv=invByName(__fsL103784.first)||S.inventory.filter(function(i){
    return i.barcode&&i.barcode===__fsL103784.first})[0];
   if(__fsL103784.inv)__fsL103784.rest=__fsL103784.line.slice(__fsL103784.first.length)}
if(!__fsL103784.inv){__fsL103784.__up.bad.push(__fsL103784.line);return {__r:1,v:undefined};}
__fsL103784.date=((__fsL103784.rest.match(/\d{4}[-/]\d{1,2}[-/]\d{1,2}/)||[])[0]||"");
}
function __fsc103788(__fsL103784){
if(__fsL103784.date)__fsL103784.rest=__fsL103784.rest.replace(__fsL103784.date," ");
__fsL103784.nums=((__fsL103784.rest.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number));
if(!__fsL103784.nums.length||__fsL103784.nums[0]<=0){__fsL103784.__up.bad.push(__fsL103784.line);return {__r:1,v:undefined};}
__fsL103784.unitToken=(__fsL103784.rest.replace(/-?\d+(?:\.\d+)?/g," ")
    .split(/[\t,，;；|×xX* ]+/).filter(Boolean)[0]||"");
__fsL103784.l=(sbiLine(__fsL103784.inv));__fsL103784.qty=(__fsL103784.nums[0]);__fsL103784.price=(__fsL103784.nums.length>1?__fsL103784.nums[1]:null);
if(__fsL103784.unitToken&&__fsL103784.inv.buyUnit===__fsL103784.unitToken&&__fsL103784.inv.buyUnit!==__fsL103784.inv.unit){
   __fsL103784.l.unitMode="buy"}
  else if(__fsL103784.unitToken&&__fsL103784.unitToken!==__fsL103784.inv.unit){
   __fsL103784.rate=(unitRate(__fsL103784.unitToken,__fsL103784.inv.unit,__fsL103784.inv));
   if(__fsL103784.rate){__fsL103784.qty=r3(__fsL103784.qty*__fsL103784.rate);if(__fsL103784.price!=null)__fsL103784.price=__fsL103784.price/__fsL103784.rate}
   __fsL103784.l.unitMode="stock"}
  else __fsL103784.l.unitMode="stock";
}
function __fsc103789(__fsL103784){
if((parseFloat(__fsL103784.l.qty)||0)>0&&__fsL103784.l.unitMode==="stock")
   __fsL103784.qty=r3(__fsL103784.qty+sbiStockQty(__fsL103784.inv,__fsL103784.l));
  else if((parseFloat(__fsL103784.l.qty)||0)>0)__fsL103784.qty=r3(__fsL103784.qty+(parseFloat(__fsL103784.l.qty)||0));
__fsL103784.l.qty=__fsL103784.qty;
if(__fsL103784.price!=null&&__fsL103784.price>=0)__fsL103784.l.price=r2(__fsL103784.price);
if(__fsL103784.date)__fsL103784.l.expire=__fsL103784.date.replace(/\//g,"-")
   .replace(/-(\d)(?=-|$)/g,"-0$1");
__fsL103784.__up.ok++
}
function __fsd103786(Lup,__this,__args,raw){var __fsL103784={__up:Lup,__this:__this,__args:__args};__fsL103784.raw=raw;var __hs=[__fsc103787,__fsc103788,__fsc103789];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103784);if(__o&&__o.__r)return __o.v}}
function __fsp103785(__fsL103784){return (function (raw){return __fsd103786(__fsL103784,this,arguments,raw)})}
function __fsc103790(__fsL103784){
sbiSyncHead();
__fsL103784.text=((sbi.paste||"").trim());
if(!__fsL103784.text){sbi.msg="先粘贴送货单";sbiRefreshSummary();return {__r:1,v:undefined};}
__fsL103784.ok=(0);__fsL103784.bad=([]);
void((__fsL103784.text.split(/\r?\n/)).forEach(__fsp103785(__fsL103784)));
sbi.filter=__fsL103784.ok?"filled":sbi.filter;
sbi.msg="粘贴解析成功 "+__fsL103784.ok+" 行"+(__fsL103784.bad.length
  ?"；没认出 "+__fsL103784.bad.length+" 行："+__fsL103784.bad.slice(0,3).join(" / "):"");
sbiOpen(true)
}
function sbiParsePaste(){var __fsL103784={__this:this,__args:arguments};var __hs=[__fsc103790];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103784);if(__o&&__o.__r)return __o.v}}
function sbiDocLines(){return sbiFilled().map(function(i){var l=sbi.lines[i.id];
 return {invId:i.id,name:i.name,qty:parseFloat(l.qty)||0,
  unit:l.unitMode==="buy"?i.buyUnit:i.unit,stockQty:sbiStockQty(i,l),
  stockUnit:i.unit,price:parseFloat(l.price)||0,
  stockPrice:sbiStockPrice(i,l),amount:r2((parseFloat(l.qty)||0)
   *(parseFloat(l.price)||0)),expire:l.expire||""}})}
function sbiSaveDraft(silent){sbiSyncHead();ensureStockCfg();
 var doc={id:sbi.id||uid("rk"),no:sbi.no,status:"草稿",type:sbi.type,
  supplier:sbi.supplier,warehouse:sbi.warehouse,by:sbi.by,
  sourcePoId:sbi.sourcePoId,lines:sbiDocLines(),
  draftLines:JSON.parse(JSON.stringify(sbi.lines)),
  total:sbiTotals().amt,updatedAt:localToday()+" "+nowT()};
 var idx=S.inboundDocs.findIndex(function(d){return d.id===doc.id});
 if(idx>=0)S.inboundDocs[idx]=doc;else S.inboundDocs.unshift(doc);
 sbi.id=doc.id;save();
 if(!silent)toast("入库单草稿 "+doc.no+" 已保存，关掉回来能接着填");
 return doc}
function sbiLoadDoc(doc){sbi=sbiBlank();sbi.id=doc.id;sbi.no=doc.no;
 sbi.type=doc.type||"采购入库";sbi.supplier=doc.supplier||"";
 sbi.warehouse=doc.warehouse||sbi.warehouse;sbi.by=doc.by||sbi.by;
 sbi.sourcePoId=doc.sourcePoId||"";
 sbi.lines=JSON.parse(JSON.stringify(doc.draftLines||{}));
 if(!Object.keys(sbi.lines).length)(doc.lines||[]).forEach(function(x){
  var i=invById(x.invId)||invByName(x.name);if(!i)return;
  sbi.lines[i.id]={qty:x.qty,price:x.price,expire:x.expire||"",
   unitMode:x.unit===i.buyUnit&&i.buyUnit!==i.unit?"buy":"stock"}});
 sbi.filter=sbiFilled().length?"filled":"cat"}
