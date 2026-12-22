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
function ensureStockCfg(){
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
 if(!Array.isArray(S.stockDepts)||!S.stockDepts.length)
  S.stockDepts=["后厨","前厅","吧台","凉菜间","面点间"];
 if(!S.stockPeriod||!S.stockPeriod.start){
  var _pm=localToday().slice(0,7);
  S.stockPeriod={name:_pm,start:_pm+"-01",
   end:_pm+"-"+String(new Date(+_pm.slice(0,4),+_pm.slice(5,7),0).getDate()).padStart(2,"0"),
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
 S.inventory.forEach(function(i){
  i.cat=i.cat||"其他";invCatMigrate(i);i.cost=i.cost||0;i.supplier=i.supplier||"";
  i.expire=i.expire||"";i.location=i.location||"";i.loss=i.loss||0;i.warn=i.warn||0;
  i.barcode=i.barcode||"";
  if(!i.warehouse){var loc=i.location||"";
   i.warehouse=loc.indexOf("冷冻")>=0?"冷冻仓"
    :loc.indexOf("冷藏")>=0||loc.indexOf("水产")>=0?"冷藏仓"
    :loc.indexOf("干货")>=0||loc.indexOf("粮油")>=0?"干货仓"
    :loc.indexOf("吧台")>=0?"吧台仓":"后厨仓"}i.buyUnit=i.buyUnit||i.unit||"";
  i.buyRate=i.buyRate||1;i.shelfDays=i.shelfDays||0;i.maxQty=i.maxQty||0;
  (i.batches||[]).forEach(function(b){if(!b.wh)b.wh=i.warehouse||"后厨仓"})});
 if(!S._stockSeeded){S._stockSeeded=1;
  var fix={"草鱼":["水产",16,"海鲜市场老王",2,"水产池"],"五花肉":["肉类",14,"鑫源肉类批发",3,"冷藏柜"],
   "干辣椒":["干货调料",18,"粮油副食批发",90,"干货架"],"豆腐":["蔬菜",1.5,"蔬菜配送中心",2,"冷藏柜"],
   "米饭原料大米":["粮油",2.6,"粮油副食批发",120,"粮油区"]};
  S.inventory.forEach(function(i){var f=fix[i.name];if(f){i.cat=f[0];i.cost=f[1];
   i.supplier=f[2];i.expire=daysFromNow(f[3]);i.location=f[4]}});
  var seedI=[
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
   ["洗洁精","餐具耗材",4,"桶",2,18,"餐具耗材商城",180,"耗材柜"]];
  seedI.forEach(function(a){if(S.inventory.some(function(i){return i.name===a[0]}))return;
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
function stockExpireDays(i){if(!i.expire)return 999;
 return Math.round((new Date(i.expire+"T00:00:00")-new Date(localToday()+"T00:00:00"))/86400000)}
function stockState(i){ensureStockCfg();
 if(i.qty<=0)return["已断货","b-off"];
 if(stockExpireDays(i)<0)return["已过期","b-off"];
 if(i.qty<=i.warn)return["低库存","b-busy"];
 if(stockExpireDays(i)<=S.stockRules.expireDays)return["临期","b-busy"];
 return["正常","b-free"]}
function stockLedgerAdd(type,item,qty,note,amtOverride,extra){
 var pre={"入库":"RK","采购入库":"RK","出库":"CK","售出扣减":"KC",
  "损耗":"SH","盘点调整":"PD","采购退货":"TH","新增原料":"XZ",
  "调拨出库":"DB","调拨入库":"DB","领料出库":"LL",
  "导入更新":"DR","期初库存":"QC"}[type]||"KC";
 /* 单调序号: 流水归档后 length 不再增长, 盘点期间流水判定不能再靠 length */
 if(!(S.stockLedgerSeq>0))S.stockLedgerSeq=(S.stockLedger||[]).length
  +(S.stockLedgerArchive||[]).length;
 S.stockLedgerSeq++;
 S.stockLedger.unshift({id:uid("sl"),_seq:S.stockLedgerSeq,
  no:(extra&&extra.no)||pre+localToday().replace(/-/g,"")
   +String(S.stockLedgerSeq).padStart(4,"0"),
  docId:(extra&&extra.docId)||"",
  time:localToday()+" "+nowT(),type:type,
  invId:item.id||"",name:item.name,qty:qty,unit:item.unit,note:note||"",balance:item.qty,
  by:(extra&&extra.by)||(typeof loginPersonName==="function"?loginPersonName():"")||"",
  wh:(extra&&extra.wh)||item.warehouse||"",
  costAmt:extra&&extra.costAmt!=null?extra.costAmt:undefined,
  batchAlloc:(extra&&extra.batchAlloc)||undefined,
  amt:amtOverride!=null?Math.round(amtOverride*100)/100
   :Math.round(qty*(item.cost||0)*100)/100});
 ledgerArchiveOverflow("stockLedger","stockLedgerArchive",20000)}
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
function invMoveWh(i,from,to,qty,opts){
 if(invWhQty(i,from)<qty-0.0001)return null;
 var mode=(S.stockRules&&S.stockRules.costMode)||"加权平均";
 var alloc=(opts&&Array.isArray(opts.alloc))?opts.alloc:null;
 var inFrom=function(b){return (b.wh||i.warehouse||"后厨仓")===from};
 var order=(i.batches||[]).filter(inFrom),amt=0,moved=[];
 function takeFrom(b,take){
  if(take<=0.0001)return;
  b.qty=r6(b.qty-take);amt+=take*(b.price||0);
  moved.push({qty:r6(take),price:b.price||0,expire:b.expire||"",
   inAt:b.inAt||localToday(),wh:to,origBatchId:b.id||"",
   quarantine:b.quarantine?true:undefined});
  if(alloc)alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:b.price||0,
   expire:b.expire||"",inAt:b.inAt||"",wh:from,
   quarantine:!!b.quarantine,restored:0})}
 if(mode==="加权平均"||mode==="移动平均"){
  var whTot=order.reduce(function(n,b){return n+b.qty},0);
  if(whTot>0)order.forEach(function(b){
   takeFrom(b,b.qty*Math.min(qty,whTot)/whTot)})}
 else{
  if(mode==="后进先出")order=order.slice().reverse();
  else if(mode==="批次")order=order.slice().sort(function(a,b){
   return (a.expire||"9999")<(b.expire||"9999")?-1:1});
  var left=qty;
  order.forEach(function(b){if(left<=0.0001)return;
   var take=Math.min(b.qty,left);takeFrom(b,take);
   left=r3(left-take)})}
 moved.forEach(function(b){i.batches.push(b)});
 invSync(i);
 return r2(amt)}
/* 按 alloc 撤销移库: 只退当时移入的批次切片, 切片已被用掉则拒绝
   且不改库存(先全量预检再落账); opts.checkOnly 只预检不落账 */
function invUndoMoveWh(i,alloc,from,to,opts){
 if(!Array.isArray(alloc)||!alloc.length)return null;
 var plan=[],total=0,amt=0,ok=true;
 alloc.forEach(function(a){
  if(!ok)return;
  var left=r3((+a.qty||0)-(+a.restored||0));
  if(left<=0.0001)return;
  total=r3(total+left);
  var cands=(i.batches||[]).filter(function(b){
   return (b.wh||i.warehouse||"后厨仓")===from
    &&!!b.quarantine===!!a.quarantine
    &&Math.abs((b.price||0)-(+a.price||0))<0.0001
    &&(b.expire||"")===(a.expire||"")
    &&(a.batchId?b.origBatchId===a.batchId:!b.origBatchId)});
  cands.forEach(function(b){
   if(left<=0.0001)return;
   var take=Math.min(b.qty,left);
   plan.push({b:b,a:a,take:take});left=r3(left-take)});
  if(left>0.0001)ok=false});
 if(!ok||total<=0.0001)return null;
 plan.forEach(function(p){amt+=p.take*(+p.a.price||0)});
 if(opts&&opts.checkOnly)return r2(amt);
 plan.forEach(function(p){
  p.b.qty=r6(p.b.qty-p.take);
  p.a.restored=r3((+p.a.restored||0)+p.take);
  i.batches.push({qty:r6(p.take),price:+p.a.price||0,
   expire:p.a.expire||"",inAt:p.a.inAt||localToday(),wh:to,
   origBatchId:p.a.batchId||"",
   quarantine:p.a.quarantine?true:undefined})});
 invSync(i);
 return r2(amt)}
function invConsume(i,qty,skipSync,opts){
 if(!Array.isArray(i.batches))i.batches=[];
 var mode=(S.stockRules&&S.stockRules.costMode)||"加权平均";
 var amt=0,costNow=i.cost||0;
 /* T280 销售扣库禁耗过期批次：只扣未过期批，不足记欠量待补入库抵扣，
    过期批留待报损/召回；报损/出库等不带此标记仍可扣过期批 */
 var noExp=!!(opts&&opts.excludeExpired);
 var elig=i.batches.filter(function(b){
  return (opts&&opts.allowQuarantine||!b.quarantine)
   &&(!noExp||!b.expire||b.expire>=localToday())});
 var _alloc=(opts&&Array.isArray(opts.alloc))?opts.alloc:null;
 function _allocPush(b,take){
  if(_alloc&&take>0.0001)_alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:b.price||0,
   expire:b.expire||"",inAt:b.inAt||"",wh:b.wh||i.warehouse||"后厨仓",
   restored:0})}
 if(mode==="加权平均"||mode==="移动平均"){
  var tot=elig.reduce(function(n,b){return n+b.qty},0);
  var avg=tot>0?elig.reduce(function(n,b){
   return n+b.qty*(b.price||0)},0)/tot:costNow;
  var takeAll=Math.min(qty,tot);amt=takeAll*avg;
  if(tot>0)elig.forEach(function(b){
   _allocPush(b,b.qty*takeAll/tot);
   b.qty=r6(b.qty*(tot-takeAll)/tot)});
  var leftW=r3(qty-takeAll);
  /* 超卖（负库存）部分也按当前成本计价，售出成本不因库存不足少记 */
  if(leftW>0){amt+=leftW*(avg||costNow);
   if(_alloc)_alloc.push({batchId:"",qty:leftW,price:avg||costNow,
    expire:"",inAt:"",wh:"待检仓",untraced:true,restored:0})}
  if(noExp&&leftW>0.0001)i._qtyDebt=r3((i._qtyDebt||0)+leftW);
  if(!skipSync){invSync(i);
   if(!noExp&&leftW>0.0001)i.qty=r3((i.qty||0)-leftW)}
  return amt}
 var order=elig.slice();
 if(mode==="后进先出")order.reverse();
 else if(mode==="批次")order.sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
 /* 先进先出：按入库顺序（批次数组顺序） */
 var left=qty;
 order.forEach(function(b){if(left<=0.0001)return;
  var take=Math.min(b.qty,left);_allocPush(b,take);
  b.qty=r6(b.qty-take);
  left=r3(left-take);amt+=take*(b.price||0)});
 if(left>0){amt+=left*costNow;
  if(_alloc)_alloc.push({batchId:"",qty:left,price:costNow,
   expire:"",inAt:"",wh:"待检仓",untraced:true,restored:0})}
 if(noExp&&left>0.0001)i._qtyDebt=r3((i._qtyDebt||0)+left);
 if(!skipSync){invSync(i);
  if(!noExp&&left>0.0001)i.qty=r3((i.qty||0)-left)}
 return amt}
/* 只扣指定仓库的批次（门店调拨）：加权平均按全仓成本计价并保持单位成本不变，
   先进/后进/批次按该仓批次价计价 */
function invConsumeWh(i,wh,qty,opts){
 if(!Array.isArray(i.batches))i.batches=[];
 var mode=(S.stockRules&&S.stockRules.costMode)||"加权平均";
 var alloc=(opts&&Array.isArray(opts.alloc))?opts.alloc:null;
 /* 待检批次不可调出门店; 加权均价只算可售批次 */
 var elig=function(b){return !b.quarantine};
 var inWh=function(b){return elig(b)
  &&(b.wh||i.warehouse||"后厨仓")===wh};
 function allocPush(b,take,price){
  if(alloc&&take>0.0001)alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:price,
   expire:b.expire||"",inAt:b.inAt||"",wh:wh,restored:0})}
 function allocUntraced(left,price){
  if(alloc&&left>0.0001)alloc.push({batchId:"",
   qty:Math.round(left*1000)/1000,price:price,expire:"",inAt:"",
   wh:"待检仓",untraced:true,restored:0})}
 if(mode==="加权平均"||mode==="移动平均"){
  var tot=i.batches.filter(elig).reduce(function(n,b){
   return n+b.qty},0);
  var avg=tot>0?i.batches.filter(elig).reduce(function(n,b){
   return n+b.qty*(b.price||0)},0)/tot:(i.cost||0);
  var whTot=i.batches.filter(inWh).reduce(function(n,b){
   return n+b.qty},0);
  var takeAll=Math.min(qty,whTot),amt=qty*avg;
  if(whTot>0)i.batches.forEach(function(b){if(inWh(b)){
   var take=b.qty*takeAll/whTot;
   allocPush(b,take,Math.round(avg*10000)/10000);
   b.qty=r6(b.qty-take)}});
  invSync(i);
  var leftW=r3(qty-takeAll);
  if(leftW>0.0001){i.qty=r3((i.qty||0)-leftW);
   allocUntraced(leftW,avg)}
  /* 剩余可售批次重估到原加权成本：出库不改变单位成本 */
  var rem=i.batches.filter(elig);
  var remQty=rem.reduce(function(n,b){return n+b.qty},0);
  var remVal=rem.reduce(function(n,b){
   return n+b.qty*(b.price||0)},0);
  if(remQty>0&&remVal>0&&avg>0){
   var factor=(remQty*avg)/remVal;
   if(Math.abs(factor-1)>0.000001)rem.forEach(function(b){
    b.price=Math.round((b.price||0)*factor*10000)/10000});
   invSync(i)}
  return amt}
 var order=i.batches.filter(inWh);
 if(mode==="后进先出")order=order.slice().reverse();
 else if(mode==="批次")order=order.slice().sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
 var left=qty,amt2=0,costNow=i.cost||0;
 order.forEach(function(b){if(left<=0.0001)return;
  var take=Math.min(b.qty,left);allocPush(b,take,b.price||0);
  b.qty=r6(b.qty-take);
  left=r3(left-take);amt2+=take*(b.price||0)});
 if(left>0){amt2+=left*costNow;allocUntraced(left,costNow)}
 invSync(i);
 if(left>0.0001)i.qty=r3((i.qty||0)-left);
 return amt2}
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
function sbiVisible(){var q=(sbi.q||"").trim().toLowerCase();
 if(sbiCatHome())return [];
 return S.inventory.filter(function(i){if(i.enabled===false)return false;
  var l=sbiLine(i);
  if(sbi.filter==="low"&&i.qty>i.warn)return false;
  if(sbi.filter==="filled"&&!((parseFloat(l.qty)||0)>0))return false;
  if(sbi.filter==="supplier"&&(!sbi.supplier||i.supplier!==sbi.supplier))return false;
  if(!q&&sbi.filter==="cat"){
   if(sbi.cat1&&(i.cat1||"未分类")!==sbi.cat1)return false;
   if(sbi.cat2&&(i.cat2||"")!==sbi.cat2)return false}
  if(q&&(i.name+" "+(i.supplier||"")+" "+(i.barcode||"")+" "
    +(i.cat1||"")+" "+(i.cat2||"")+" "+(i.cat3||""))
    .toLowerCase().indexOf(q)<0)return false;
  return true}).sort(function(a,b){
   var fa=(parseFloat(sbiLine(a).qty)||0)>0?0:1,
       fb=(parseFloat(sbiLine(b).qty)||0)>0?0:1;
   if(fa!==fb)return fa-fb;
   var la=a.qty<=a.warn?0:1,lb=b.qty<=b.warn?0:1;
   return la-lb})}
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
function sbiParsePaste(){sbiSyncHead();
 var text=(sbi.paste||"").trim();
 if(!text){sbi.msg="先粘贴送货单";sbiRefreshSummary();return}
 var ok=0,bad=[];
 text.split(/\r?\n/).forEach(function(raw){
  var line=raw.trim();if(!line)return;
  if(/^(原料|名称|品名|商品)/.test(line)&&/数量/.test(line))return;
  var inv=null,rest=line;
  S.inventory.slice().sort(function(a,b){return b.name.length-a.name.length})
   .some(function(i){var key=i.barcode&&line.indexOf(i.barcode)===0?i.barcode
     :line.indexOf(i.name)===0?i.name:"";
    if(key){inv=i;rest=line.slice(key.length);return true}return false});
  if(!inv){var first=line.split(/[\t,，;；| ]+/)[0];
   inv=invByName(first)||S.inventory.filter(function(i){
    return i.barcode&&i.barcode===first})[0];
   if(inv)rest=line.slice(first.length)}
  if(!inv){bad.push(line);return}
  var date=(rest.match(/\d{4}[-/]\d{1,2}[-/]\d{1,2}/)||[])[0]||"";
  if(date)rest=rest.replace(date," ");
  var nums=(rest.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
  if(!nums.length||nums[0]<=0){bad.push(line);return}
  var unitToken=(rest.replace(/-?\d+(?:\.\d+)?/g," ")
    .split(/[\t,，;；|×xX* ]+/).filter(Boolean)[0]||"");
  var l=sbiLine(inv),qty=nums[0],price=nums.length>1?nums[1]:null;
  if(unitToken&&inv.buyUnit===unitToken&&inv.buyUnit!==inv.unit){
   l.unitMode="buy"}
  else if(unitToken&&unitToken!==inv.unit){
   var rate=unitRate(unitToken,inv.unit,inv);
   if(rate){qty=r3(qty*rate);if(price!=null)price=price/rate}
   l.unitMode="stock"}
  else l.unitMode="stock";
  if((parseFloat(l.qty)||0)>0&&l.unitMode==="stock")
   qty=r3(qty+sbiStockQty(inv,l));
  else if((parseFloat(l.qty)||0)>0)qty=r3(qty+(parseFloat(l.qty)||0));
  l.qty=qty;if(price!=null&&price>=0)l.price=r2(price);
  if(date)l.expire=date.replace(/\//g,"-")
   .replace(/-(\d)(?=-|$)/g,"-0$1");
  ok++});
 sbi.filter=ok?"filled":sbi.filter;
 sbi.msg="粘贴解析成功 "+ok+" 行"+(bad.length
  ?"；没认出 "+bad.length+" 行："+bad.slice(0,3).join(" / "):"");
 sbiOpen(true)}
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
