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
function sbiOpen(keep){ensureStockCfg();
 if(!keep||!sbi){var draft=(S.inboundDocs||[]).filter(function(d){
   return d.status==="草稿"})[0];
  if(draft)sbiLoadDoc(draft);else sbi=sbiBlank()}
 var pending=S.purchaseOrders.filter(function(p){
  return p.status==="待到货"||p.status==="部分到货"});
 var people=sbiPeople();
 var chip=function(f,label){return '<button type="button" class="chip'
  +(sbi.filter===f?" on":"")+'" onclick="sbiSetFilter(\''+escJs(f)+'\')">'
  +label+"</button>"};
 showModal("<h2>"+(sbi.editId?"编辑入库单":"批量快速入库")+" · "+esc(sbi.no)+"</h2>"
  +'<div class="sbi-head">'
  +'<label class="f"><span>入库类型</span><select id="sbi-type" onchange="sbiSyncHead()">'
  +["采购入库","后厨退料","调拨退回","其他入库"].map(function(t){
    return "<option"+(sbi.type===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select></label><label class="f"><span>供应商</span>'
  +'<select id="sbi-supplier" onchange="sbiSyncHead()"><option value="">请选择</option>'
  +S.suppliers.map(function(x){return "<option"
    +(sbi.supplier===x.name?" selected":"")+">"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>收货仓库</span>'
  +'<select id="sbi-warehouse" onchange="sbiSyncHead()">'
  +S.warehouses.map(function(w){return "<option"
    +(sbi.warehouse===w?" selected":"")+">"+esc(w)+"</option>"}).join("")
  +'</select></label><label class="f"><span>经办人</span>'
  +(people.length?'<select id="sbi-by" onchange="sbiSyncHead()">'
    +people.map(function(n){return "<option"
      +(sbi.by===n?" selected":"")+">"+esc(n)+"</option>"}).join("")+"</select>"
    :'<input id="sbi-by" value="'+esc(sbi.by)+'" onchange="sbiSyncHead()">')
  +'</label><label class="f"><span>关联采购单</span>'
  +'<select id="sbi-source" onchange="sbiSourceChange(this)">'
  +'<option value="">不关联，直接入库</option>'
  +pending.map(function(p){return '<option value="'+p.id+'"'
    +(sbi.sourcePoId===p.id?" selected":"")+">"+esc(p.no)+" · "
    +esc(p.supplier)+"</option>"}).join("")
  +"</select></label></div>"
  +'<label class="f"><span>粘贴送货单（一行一种：原料 数量 单位 单价 到期日）</span>'
  +'<textarea id="sbi-paste" class="sbi-paste" '
  +'placeholder="五花肉 20 斤 14&#10;土豆,30,1.8&#10;可乐 2 箱 48" '
  +'oninput="sbi.paste=this.value">'+esc(sbi.paste)+"</textarea></label>"
  +'<div class="sbi-tools"><button type="button" class="btn pri big" style="font-size:19px;padding:14px 28px" '
  +'onclick="sbiSetFilter(\'all\');var q=document.querySelector(\'.sbi-tools input[type=search]\');if(q)q.focus()">＋ 添加原料</button>'
  +'<button type="button" class="btn pri" '
  +'onclick="sbiParsePaste()">解析并填入</button>'
  +'<button type="button" class="btn" onclick="sbiQuick(\'suggest\')">低库存建议量</button>'
  +'<button type="button" class="btn" onclick="sbiQuick(\'last\')">上次入库量</button>'
  +'<button type="button" class="btn" onclick="sbiQuick(\'supplier\')">本供应商常用货</button>'
  +'<button type="button" class="btn" onclick="sbiQuick(\'clear\')">清空数量</button></div>'
  +'<div class="sbi-tools">'+chip("cat","按分类")+chip("all","全部原料")
  +chip("low","低库存")+chip("supplier","本供应商")+chip("filled","已填")
  +'<input type="search" placeholder="搜原料名/分类/供应商/条码" value="'+esc(sbi.q)
  +'" oninput="sbi.q=this.value;sbiRefreshList()"></div>'
  +(sbi.filter==="cat"&&!(sbi.q||"").trim()
    ?'<div class="multi-cats" style="margin-bottom:8px">'
     +'<button type="button" class="multi-cat'+(!sbi.cat1?" on":"")
     +'" onclick="sbiSetCat(\'\',\'\')">全部分类</button>'
     +Object.keys(stockCatTree())
       .map(function(c1){var n=S.inventory.filter(function(i){
          return (i.cat1||"未分类")===c1}).length;
         return '<button type="button" class="multi-cat'
          +(sbi.cat1===c1&&!sbi.cat2?" on":"")+'" data-c1="'+esc(c1)
          +'" onclick="sbiSetCat(this.dataset.c1,\'\')">'
          +esc(c1)+"（"+n+"）</button>"}).join("")
     +(sbi.cat1?Array.from(new Set(S.inventory.filter(function(i){
          return (i.cat1||"未分类")===sbi.cat1})
         .map(function(i){return i.cat2||"其他"})))
        .map(function(c2){var n=S.inventory.filter(function(i){
           return (i.cat1||"未分类")===sbi.cat1&&(i.cat2||"其他")===c2}).length;
          return '<button type="button" class="multi-cat'
           +(sbi.cat2===c2?" on":"")+'" data-c2="'+esc(c2)
           +'" onclick="sbiSetCat(sbi.cat1,this.dataset.c2)">'
           +esc(c2)+"（"+n+"）</button>"}).join(""):"")
     +"</div>":"")//'
  +'<div id="sbi-list" class="sbi-list">'+sbiRowsHtml()+"</div>"
  +'<div id="sbi-sum" class="sbi-sum">'+sbiSummaryHtml()+"</div>"
  +(sbi.editId?'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="stk-sbi-edit-save">保存修改</button></div>'
   :'<div class="foot"><button class="btn" data-act="stk-sbi-new">新建入库单</button>'
  +'<button class="btn" data-act="stk-sbi-draft">保存草稿</button>'
  +'<button class="btn big" data-act="stk-sbi-submit">提交审核</button>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="stk-sbi-post">整单过账入库</button></div>'),true)}
/* 采购审批拦截：只有已批准（待到货/部分到货）的采购单能入库，
   待审批/已驳回/已取消/已收满一律拦，快速入库和到货验收共用 */
function poInboundBlock(po){
 if(!po)return "";
 if(po.status==="待到货"||po.status==="部分到货")return "";
 if(po.status==="申请待审批")
  return "采购单 "+po.no+" 还在待审批，批准后才能入库";
 if(po.status==="已驳回")return "采购单 "+po.no+" 已驳回，不能入库";
 if(po.status==="已取消")return "采购单 "+po.no+" 已取消，不能入库";
 return "采购单 "+po.no+" 状态是"+(po.status||"未知")+"，不能再入库"}
/* 采购单驳回/取消/删除时，关联申购单恢复待采购，可重新转采购 */
function poRestoreReq(po){
 if(!po||!po.reqId)return null;
 stk2Ensure();
 var r=S.stk2.reqs.filter(function(x){return x.id===po.reqId})[0];
 if(r&&r.status==="已转采购"){r.status="待采购";return r}
 return null}
function sbiPost(){if(stockPeriodLocked(localToday())){
  toast("会计期已结账锁定，不能改单据；先反月结");return}
 if(sbi&&sbi.editId){toast("先保存修改，再点审核");return}
 sbiSyncHead();ensureStockCfg();
 var rows=sbiFilled(),errors=[];
 if(!rows.length)errors.push("先填至少一种原料数量");
 if(sbi.type==="采购入库"&&!sbi.supplier)errors.push("选供应商");
 if(!sbi.warehouse)errors.push("选收货仓库");
 if(!sbi.by)errors.push("选经办人");
 var po=sbi.sourcePoId?poById(sbi.sourcePoId):null;
 if(sbi.sourcePoId&&!po)errors.push("关联采购单不存在");
 if(po&&poInboundBlock(po))errors.push(poInboundBlock(po));
 rows.forEach(function(i){var l=sbi.lines[i.id],q=sbiStockQty(i,l),
  p=parseFloat(l.price);
  if(!(q>0))errors.push(i.name+"数量不对");
  if(isNaN(p)||p<0)errors.push(i.name+"单价不对");
  if(l.expire&&l.expire<localToday())errors.push(i.name+"已过期不能入库");
  if(po){var item=(po.items||[]).filter(function(x){
     return x.name===i.name})[0];
   if(!item)errors.push(i.name+"不在采购单 "+po.no+" 里");
   else if(q>Math.max(0,(item.qty||0)-(item.receivedQty||0))+0.0001)
    errors.push(i.name+"超过采购单剩余 "
     +Math.max(0,r3(item.qty-(item.receivedQty||0)))+i.unit)}});
 if(errors.length){sbi.msg=errors.slice(0,4).join("；");
  sbiRefreshSummary();toast(sbi.msg);return}
 var doc=sbiSaveDraft(true),lines=sbiDocLines(),total=sbiTotals().amt;
 lines.forEach(function(x){var i=invById(x.invId),oldCost=i.cost||0;
  if(sbi.supplier)i.supplier=sbi.supplier;
  invAdd(i,x.stockQty,x.stockPrice,x.expire,sbi.warehouse);
  stockLedgerAdd(sbi.type==="采购入库"?"采购入库":"入库",i,x.stockQty,
   doc.no+" · "+sbi.type+(sbi.supplier?" · "+sbi.supplier:"")
   +" 单价 "+money(x.stockPrice)+"/"+i.unit
   +" · 经办 "+sbi.by+" · 成本价 "+money(oldCost)
   +" → "+money(i.cost||0)+"（"+S.stockRules.costMode+"）",
   x.amount,{by:sbi.by,wh:sbi.warehouse,no:doc.no,docId:doc.id});
  if(po){var item=po.items.filter(function(y){return y.name===i.name})[0];
   item.receivedQty=r3((item.receivedQty||0)+x.stockQty);
   item.price=x.stockPrice}});
 if(po){if(!Array.isArray(po.acceptances))po.acceptances=[];
  po.acceptances.unshift({at:localToday()+" "+nowT(),by:sbi.by,
   wh:sbi.warehouse,docNo:doc.no,items:lines.map(function(x){
    return {name:x.name,ok:x.stockQty,rej:0,price:x.stockPrice}})});
  po.status=po.items.every(function(x){
    return (x.receivedQty||0)>=x.qty})?"已到货":"部分到货";
  po.receivedAt=localToday()+" "+nowT();
  if(!po.payStatus)po.payStatus="未付"}
 doc.status="已过账";doc.lines=lines;doc.total=total;
 doc.postedAt=localToday()+" "+nowT();delete doc.draftLines;
 log("批量快速入库",doc.no+" "+lines.length+" 种 "+money(total)
  +(po?" · 采购单 "+po.no:""));
 var doneNo=doc.no,doneN=lines.length;sbi=null;
 save();closeModal();stockTab="buy";view="stock";render();
 setTimeout(function(){var de=document.getElementById("doc-"+doc.id);
  if(de){de.scrollIntoView({block:"center"});
   de.style.outline="3px solid var(--primary)";
   setTimeout(function(){de.style.outline=""},1800)}},80);
 toast("入库单 "+doneNo+" 已过账："+doneN+" 种，合计 "+money(total))}
/* 成本卡BOM：行绑定库存原料ID，单价默认跟随库存成本价（可锁定），
   单位可换算（公斤/克/斤/两、升/毫升、采购单位箱瓶件等），
   半成品（自身有配方）可作原料，售出按ID扣料 */
var UNIT_GROUPS=[{"公斤":1000,"千克":1000,"kg":1000,"斤":500,"两":50,"克":1,"g":1},
 {"升":1000,"L":1000,"l":1000,"毫升":1,"ml":1}];
function unitRate(from,to,inv){
 if(!from||!to||from===to)return 1;
 if(inv&&inv.buyUnit===from&&inv.unit===to)return inv.buyRate||1;
 if(inv&&inv.buyUnit===to&&inv.unit===from)return 1/(inv.buyRate||1);
 for(var g=0;g<UNIT_GROUPS.length;g++){
  var grp=UNIT_GROUPS[g];
  if(grp[from]!=null&&grp[to]!=null)return grp[from]/grp[to]}
 return null}
function ccUnitOptions(inv,sel){
 var opts=[];
 function add(u){if(u&&opts.indexOf(u)<0)opts.push(u)}
 if(inv){add(inv.unit);add(inv.buyUnit);
  UNIT_GROUPS.forEach(function(grp){
   if(grp[inv.unit]!=null)Object.keys(grp).forEach(add)})}
 add(sel);
 return opts}
function ccBindItem(x){
 var inv=x.invId?invById(x.invId):null;
 if(!inv&&!x.invId&&x.name){inv=invByName(x.name);
  if(inv)x.invId=inv.id}
 var unit=x.unit||(inv?inv.unit:"");
 var rate=inv?unitRate(unit,inv.unit,inv):1;
 if(rate==null){unit=inv.unit;rate=1}
 var lock=x.priceLock!=null&&x.priceLock!==""?+x.priceLock:null;
 if(lock==null&&x.price!=null&&x.price!==""&&inv
  &&Math.abs(+x.price-(inv.cost||0)*rate)>0.001)lock=+x.price;
 if(inv&&x.price!=null){x.priceLock=lock;delete x.price}
 return {invId:inv?inv.id:(x.invId||""),name:inv?inv.name:(x.name||""),
  qty:x.qty,unit:unit,loss:x.loss||0,yield:x.yield||100,
  priceLock:lock,price:lock!=null?lock:(inv?(inv.cost||0)*rate
   :(x.price!=null?+x.price:0)),
  bound:!!inv,inv:inv||null,rate:rate}}
function costCardOf(d){
 ensureStockCfg();
 if(d.costCard&&Array.isArray(d.costCard.items)&&d.costCard.items.length)
  return {has:true,items:d.costCard.items.map(ccBindItem),
   seasoning:d.costCard.seasoning||0,labor:d.costCard.labor||0,
   other:d.costCard.other||0};
 var rec=S.recipes.filter(function(r){return r.dish===d.name&&grpStoreOk(r)})[0];
 if(rec&&rec.items.length)
  return {has:true,fromRecipe:true,items:rec.items.map(function(x){
    return ccBindItem({invId:x.invId,name:x.name,qty:x.qty,
     unit:x.unit,loss:0,yield:100})}),
   seasoning:0,labor:0,other:0};
 return {has:false,items:[],seasoning:0,labor:0,other:0}}
function ccEffQty(x){
 var b=x.bound!=null?x:ccBindItem(x);
 var y=b.yield>0?b.yield:100;
 return (b.qty||0)*(b.rate||1)*(1+(b.loss||0)/100)*100/y}
function costCardCalc(d,card){
 card=card||costCardOf(d);
 var mat=0,unbound=0;
 card.items.forEach(function(x){
  var b=x.bound!=null?x:ccBindItem(x);
  if(!b.bound)unbound++;
  mat+=(b.qty||0)*(1+(b.loss||0)/100)*100/(b.yield>0?b.yield:100)
   *(b.price||0)});
 var total=card.has?mat+(card.seasoning||0)+(card.labor||0)+(card.other||0)
  :(d.cost||0);
 return {has:card.has,material:r2(mat),seasoning:card.seasoning||0,
  labor:card.labor||0,other:card.other||0,total:r2(total),unbound:unbound,
  margin:d.price?Math.round((d.price-total)/d.price*1000)/10:0,
  costRate:d.price?Math.round(total/d.price*1000)/10:0}}
function refreshDishCosts(){
 S.dishes.forEach(function(d){
  var card=costCardOf(d);
  if(card.has)d.cost=costCardCalc(d,card).total})}
function ccCats(){
 var cats=[];
 S.inventory.forEach(function(i){
  var pth=invCatPath(i);
  if(cats.indexOf(pth)<0)cats.push(pth)});
 return cats.sort()}
function ccNameOptions(cat,selId){
 var list=S.inventory.filter(function(i){
  return invCatPath(i)===cat&&(i.enabled!==false||i.id===selId)});
 if(!list.length)list=S.inventory.filter(function(i){
  return i.enabled!==false||i.id===selId});
 return list.map(function(i){
  return '<option value="'+i.id+'"'+(i.id===selId?" selected":"")+">"
   +esc(i.name)+(i.cat1==="半成品"?"（半成品）":"")+"</option>"}).join("")}
function ccRowHtml(x){
 x=x||{};var b=ccBindItem(x);
 var inv=b.inv||S.inventory[0]||{};
 var cat=b.inv?invCatPath(b.inv):(inv.id?invCatPath(inv):"其他/其他/其他");
 var selId=b.inv?b.inv.id:(x.name?"":inv.id);
 if(!b.inv&&!x.name&&inv.id)b=ccBindItem({invId:inv.id,qty:x.qty});
 var locked=b.priceLock!=null;
 return '<div class="cc-row cc-item'+(x.name&&!b.bound?" cc-unbound":"")+'">'
  +'<select class="cc-cat" aria-label="三级分类">'
  +ccCats().map(function(c){
    return '<option'+(c===cat?" selected":"")+">"+esc(c)+"</option>"}).join("")
  +"</select>"
  +'<select class="cc-name" aria-label="绑定原料">'
  +(x.name&&!b.bound?'<option value="" selected>'+esc(x.name)
    +'（未绑定）</option>':"")
  +ccNameOptions(cat,selId)+"</select>"
  +'<input class="cc-qty" type="number" step="0.01" min="0" aria-label="每份净用量" value="'
  +(x.qty==null?"":x.qty)+'" placeholder="净用量">'
  +'<select class="cc-unit" aria-label="用量单位">'
  +ccUnitOptions(b.inv,b.unit).map(function(u){
    return '<option'+(u===b.unit?" selected":"")+">"+esc(u)+"</option>"}).join("")
  +"</select>"
  +'<input class="cc-price" type="number" step="0.01" min="0" aria-label="单价" value="'
  +r2(b.price||0)+'"'+(locked?"":" disabled")+'>'
  +'<label class="cc-lock"><input type="checkbox" class="cc-lockchk"'
  +(locked?" checked":"")+'>锁定价</label>'
  +'<input class="cc-loss" type="number" step="0.5" min="0" aria-label="损耗百分比" value="'+(x.loss||0)+'">'
  +'<input class="cc-yield" type="number" step="1" min="1" max="100" aria-label="出成率百分比" value="'+(x.yield||100)+'">'
  +'<b class="cc-sub">0.00</b>'
  +'<button class="mini red" data-act="cc-del-row" aria-label="删这一行">✕</button></div>'}
function ccCollect(){
 var items=[];
 $$("#ccRows .cc-item").forEach(function(row){
  var invId=row.querySelector(".cc-name").value;
  var inv=invById(invId);
  var qty=parseFloat(row.querySelector(".cc-qty").value)||0;
  var locked=row.querySelector(".cc-lockchk").checked;
  var price=parseFloat(row.querySelector(".cc-price").value);
  var loss=parseFloat(row.querySelector(".cc-loss").value)||0;
  var yld=parseFloat(row.querySelector(".cc-yield").value)||100;
  if(yld<=0||yld>100)yld=100;
  if(inv&&qty>0)items.push({invId:inv.id,name:inv.name,qty:qty,
   unit:row.querySelector(".cc-unit").value||inv.unit,loss:loss,yield:yld,
   priceLock:locked&&!isNaN(price)?price:null})});
 return {has:true,items:items,
  seasoning:parseFloat(($("#cc-seasoning")||{}).value)||0,
  labor:parseFloat(($("#cc-labor")||{}).value)||0,
  other:parseFloat(($("#cc-other")||{}).value)||0}}
function ccRefresh(){
 var d=dishById(window._ccDishId);if(!d)return;
 $$("#ccRows .cc-item").forEach(function(row){
  var inv=invById(row.querySelector(".cc-name").value);
  var unit=row.querySelector(".cc-unit").value;
  var locked=row.querySelector(".cc-lockchk").checked;
  var priceEl=row.querySelector(".cc-price");
  priceEl.disabled=!locked;
  if(inv&&!locked){
   var rate=unitRate(unit,inv.unit,inv);
   priceEl.value=r2((inv.cost||0)*(rate==null?1:rate))}
  var qty=parseFloat(row.querySelector(".cc-qty").value)||0;
  var price=parseFloat(priceEl.value)||0;
  var loss=parseFloat(row.querySelector(".cc-loss").value)||0;
  var yld=parseFloat(row.querySelector(".cc-yield").value)||100;
  if(yld<=0||yld>100)yld=100;
  row.querySelector(".cc-sub").textContent=
   money(qty*(1+loss/100)*100/yld*price)});
 var c=costCardCalc(d,ccCollect());
 var box=$("#cc-sum");if(!box)return;
 box.innerHTML=[["原料成本",money(c.material)],["调料+人工+其他",
   money(c.seasoning+c.labor+c.other)],["每份总成本",money(c.total)],
  ["售价",money(d.price)],["毛利额",money(d.price-c.total)],
  ["毛利率",c.margin+"%"],["成本率",c.costRate+"%"]]
  .map(function(a){return '<div><div class="l">'+a[0]
   +'</div><div class="v">'+a[1]+"</div></div>"}).join("")}
function costCardModal(dishId){
 ensureStockCfg();
 var d=dishById(dishId);if(!d)return;
 window._ccDishId=dishId;
 var card=costCardOf(d);
 var rows=card.items.length?card.items:[{}];
 showModal("<h2>成本卡 · "+esc(d.name)+"</h2>"
  +'<p class="muted">售价 '+money(d.price)+" · "+esc(d.cat)
  +" · 原料绑定库存，单价默认跟随库存成本价，勾锁定价才固定；售出按绑定原料自动扣料</p>"
  +'<div id="ccWrap"><div class="cc-row cc-head"><span>原料分类</span><span>绑定原料</span><span>每份净用量</span>'
  +"<span>单位</span><span>单价（元）</span><span>价格</span><span>损耗%</span><span>出成率%</span><span>小计</span><span></span></div>"
  +'<div id="ccRows">'+rows.map(ccRowHtml).join("")+"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="cc-add-row">＋ 加一种原料</button></div>'
  +'<div class="row" style="margin-top:14px"><span class="muted">原料不在库存里：</span>'
  +'<input id="cc-new-name" placeholder="新原料名" style="width:130px">'
  +'<input id="cc-new-unit" placeholder="单位 斤/个/瓶" style="width:110px">'
  +'<input id="cc-new-price" type="number" step="0.01" placeholder="单价" style="width:100px">'
  +'<button class="btn" data-act="cc-add-new">加到库存并绑定</button></div>'
  +'<div class="mp-form">'
  +'<label class="f"><span>调料成本（元/份）</span><input id="cc-seasoning" type="number" step="0.01" min="0" value="'+card.seasoning+'"></label>'
  +'<label class="f"><span>人工成本（元/份）</span><input id="cc-labor" type="number" step="0.01" min="0" value="'+card.labor+'"></label>'
  +'<label class="f"><span>其他成本（元/份）</span><input id="cc-other" type="number" step="0.01" min="0" value="'+card.other+'"></label>'
  +"</div>"
  +'<div class="cc-sum" id="cc-sum"></div></div>'
  +'<div class="foot">'
  +(card.has?'<button class="btn" data-act="cc-clear" data-id="'+d.id+'">清空成本卡</button>':"")
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="cc-save" data-id="'+d.id+'">保存成本卡</button></div>',true);
 var wrap=$("#ccWrap");
 wrap.addEventListener("input",ccRefresh);
 wrap.addEventListener("change",function(e){
  var row=e.target.closest?e.target.closest(".cc-item"):null;
  if(row&&(e.target.classList.contains("cc-cat")
   ||e.target.classList.contains("cc-name"))){
   if(e.target.classList.contains("cc-cat"))
    row.querySelector(".cc-name").innerHTML=
     ccNameOptions(e.target.value,"");
   var inv=invById(row.querySelector(".cc-name").value);
   if(inv){row.classList.remove("cc-unbound");
    row.querySelector(".cc-cat").value=invCatPath(inv);
    row.querySelector(".cc-unit").innerHTML=
     ccUnitOptions(inv,inv.unit).map(function(u){
      return "<option>"+esc(u)+"</option>"}).join("")}}
  ccRefresh()});
 ccRefresh()}
/* 采购单弹窗：多项原料一张单 */
function poRowHtml(x){
 x=x||{};var inv=invByName(x.name)||S.inventory[0]||{};
 return '<div class="cc-row po-item" style="grid-template-columns:minmax(140px,1.4fr) 110px 110px 90px 34px">'
  +'<select class="po-name" aria-label="采购原料">'
  +S.inventory.map(function(i){
    return '<option'+(i.name===(x.name||inv.name)?" selected":"")+">"
     +esc(i.name)+"（剩"+i.qty+esc(i.unit)+"）</option>"}).join("")+"</select>"
  +'<input class="po-qty" type="number" step="0.1" min="0" aria-label="采购数量" value="'+(x.qty||10)+'">'
  +'<input class="po-price" type="number" step="0.01" min="0" aria-label="采购单价" value="'
  +(x.price!=null?x.price:(inv.cost||0))+'">'
  +'<b class="po-sub">0.00</b>'
  +'<button class="mini red" data-act="po-row-del" aria-label="删这一行">✕</button></div>'}
function poRefresh(){
 var total=0;
 $$("#poRows .po-item").forEach(function(row){
  var q=parseFloat(row.querySelector(".po-qty").value)||0;
  var p=parseFloat(row.querySelector(".po-price").value)||0;
  row.querySelector(".po-sub").textContent=money(q*p);total+=q*p});
 var t=$("#po-total");if(t)t.textContent="预估总金额 "+money(total)}
function poModal(pref){
 ensureStockCfg();pref=pref||{};
 stk2Ensure();
 showModal("<h2>"+(pref.editId?"修改采购单":"新建采购")+"</h2>"
  +'<div class="mp-form"><label class="f"><span>单据名称</span><input id="po-docname" value="'+esc(pref.docName||"采购单")+'"></label>'
  +'<label class="f"><span>到货日期</span><input id="po-arrive" type="date" value="'+esc(pref.arrive||daysAgo(-1))+'"></label>'
  +'<label class="f"><span>供应商</span><select id="po-sup2">'
  +S.suppliers.map(function(s){return "<option"
   +(s.name===pref.supplier?" selected":"")+">"+esc(s.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="margin:10px 0;gap:8px;flex-wrap:wrap">'
  +'<select id="po-req-pick" style="min-width:200px"><option value="">选择申购单</option>'
  +S.stk2.reqs.filter(function(r){return r.status!=="已转采购"}).map(function(r){
    return '<option value="'+r.id+'"'+(pref.reqId===r.id?" selected":"")+">"+esc(r.no+" "+(r.dept||"")+" "+r.items.length+"项")+"</option>"}).join("")
  +'</select><button class="btn" data-act="stk2-po-req">带入申购单</button>'
  +'<button class="btn pri" data-act="po-row-add">添加原料</button>'
  +'<select id="po-tpl-pick" style="min-width:180px"><option value="">选择模板</option>'
  +S.stk2.poTpls.map(function(t){return '<option value="'+t.id+'">'+esc(t.name)+"</option>"}).join("")
  +'</select><button class="btn" data-act="stk2-po-tpl">套用模板</button></div>'
  +'<div id="poWrap"><div class="cc-row cc-head" style="grid-template-columns:minmax(140px,1.4fr) 110px 110px 90px 34px">'
  +"<span>原料</span><span>采购数量</span><span>单价（元）</span><span>小计</span><span></span></div>"
  +'<div id="poRows">'+((pref.items&&pref.items.length)
   ?pref.items.map(function(x){return poRowHtml(x)}).join("")
   :poRowHtml(pref.name
   ?{name:pref.name,price:pref.price,
     qty:Math.max(1,invSuggest(invByName(pref.name)||{warn:0,qty:0}))}:{}))+"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="po-row-add">＋ 添加原料</button>'
  +'<span class="grow"></span><b id="po-total"></b></div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +(pref.editId
    ?'<button class="btn pri big" data-act="po-edit-save" data-id="'
     +pref.editId+'">保存修改</button>'
    :'<button class="btn pri big" data-act="po-save">新建采购</button>')
  +"</div>",true);
 var wrap=$("#poWrap");
 wrap.addEventListener("input",poRefresh);
 wrap.addEventListener("change",function(e){
  if(e.target.classList&&e.target.classList.contains("po-name")){
   var nm=e.target.value.replace(/（剩.*）$/,"");
   var inv=invByName(nm),row=e.target.closest(".po-item");
   if(inv&&row)row.querySelector(".po-price").value=inv.cost||0}
  poRefresh()});
 poRefresh()}
function poById(id){return S.purchaseOrders.filter(function(p){return p.id===id})[0]}
/* 退货口径统一：receivedQty 是退货后净实收数量，采购金额/应付只按净实收算一次；
   returnAmt/returnedQty 只记录已退多少供展示对账，绝不再从金额里二次扣减 */
function poAmount(p){
 return (p.items||[]).reduce(function(n,x){
  return n+(x.receivedQty!=null?x.receivedQty:x.qty)*(x.price||0)},0)}
function poReceiveModal(id){
 var p=poById(id);if(!p)return;
 ensureStockCfg();
 if(poInboundBlock(p)){toast(poInboundBlock(p));return}
 showModal("<h2>到货入库验收 · "+esc(p.no)+"</h2>"
  +'<p class="muted">'+esc(p.supplier)
  +" · 合格数量入库、拒收数量不入库不计应付；合格加拒收超订货剩余量自动封顶</p>"
  +'<div class="mp-form">'
  +'<label class="f"><span>验收人</span><input id="por-by" value="'
  +esc(loginPersonName()||"")+'" placeholder="谁验收填谁"></label>'
  +'<label class="f"><span>收货仓库</span><select id="por-wh">'
  +S.warehouses.map(function(w){return "<option>"+esc(w)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="cc-row cc-head" style="grid-template-columns:minmax(110px,1.2fr) 100px 100px 100px 150px">'
  +"<span>原料</span><span>合格数量</span><span>拒收数量</span><span>单价（元）</span><span>订货/已到</span></div>"
  +p.items.map(function(x,idx){
    var left=r2(x.qty-(x.receivedQty||0));
    return '<div class="cc-row" style="grid-template-columns:minmax(110px,1.2fr) 100px 100px 100px 150px">'
     +"<b>"+esc(x.name)+"</b>"
     +'<input id="por-qty-'+idx+'" type="number" step="0.1" min="0" max="'+Math.max(0,left)+'" aria-label="合格数量" value="'+Math.max(0,left)+'">'
     +'<input id="por-rej-'+idx+'" type="number" step="0.1" min="0" max="'+Math.max(0,left)+'" aria-label="拒收数量" value="0">'
     +'<input id="por-price-'+idx+'" type="number" step="0.01" min="0" aria-label="到货单价" value="'+(x.price||0)+'">'
     +'<span class="muted">订 '+x.qty+esc(x.unit||"")+" · 已到 "+(x.receivedQty||0)
     +(x.rejectedQty?" · 已拒收 "+x.rejectedQty:"")
     +(left<=0?" · 已收满":" · 还差 "+left)+"</span></div>"}).join("")
  +'<label class="switch"><input type="checkbox" id="por-close"> 拒收部分不再补送，关闭剩余（不勾：供应商补送后还能继续验收）</label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="po-receive-do" data-id="'+p.id+'">确认验收入库</button></div>',true)}
/* 退货选验收批次：按该批原价冲应付；批次剩余=该批合格-该批已退，
   旧版未记批次的已退量按先入先出从最早批次扣，避免批次剩余虚高 */
function poReturnBatches(p,x){
 var list=[];
 (p.acceptances||[]).forEach(function(a,ai){
  (a.items||[]).forEach(function(it,ii){
   if(it.name===x.name&&(it.ok||0)>0)
    list.push({ai:ai,ii:ii,at:a.at||"",ok:it.ok||0,
     ret:it.ret||0,price:it.price||0})})});
 var attributed=list.reduce(function(n,b){return n+b.ret},0);
 var unattributed=Math.max(0,r2((x.returnedQty||0)-attributed));
 list.slice().reverse().forEach(function(b){
  var cut=Math.min(unattributed,Math.max(0,r2(b.ok-b.ret)));
  b.ret=r2(b.ret+cut);unattributed=r2(unattributed-cut)});
 list.forEach(function(b){b.remain=Math.max(0,r2(b.ok-b.ret))});
 return list.filter(function(b){return b.remain>0})}
function poReturnModal(id){
 var p=poById(id);if(!p)return;
 showModal("<h2>采购退货 · "+esc(p.no)+"</h2>"
  +'<p class="muted">'+esc(p.supplier)+" · 退多少填多少，库存和应付一起减；分批验收的选退哪一批，按那批原价冲应付</p>"
  +p.items.map(function(x,idx){
    var batches=poReturnBatches(p,x);
    var batchHtml=batches.length
     ?'<select id="prt-batch-'+idx+'" aria-label="退货批次">'
      +batches.map(function(b){
        return '<option value="'+b.ai+":"+b.ii+'">'
         +esc(b.at)+" 批次 · 单价 "+money(b.price)
         +" · 剩 "+b.remain+esc(x.unit||"")+"</option>"}).join("")
      +"</select>"
     :'<span class="muted">单价 '+money(x.price||0)+"</span>";
    return '<div class="cc-row" style="grid-template-columns:minmax(110px,1fr) 100px minmax(180px,1.4fr) 110px">'
     +"<b>"+esc(x.name)+"</b>"
     +'<input id="prt-qty-'+idx+'" type="number" step="0.1" min="0" aria-label="退货数量" value="0">'
     +batchHtml
     +'<span class="muted">已到 '+(x.receivedQty!=null?x.receivedQty:x.qty)
     +esc(x.unit||"")+"</span></div>"}).join("")
  +'<label class="f"><span>退货原因</span><select id="prt-note">'
  +"<option>质量不好</option><option>送错货</option><option>数量多送</option><option>临期/过期</option></select></label>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="po-return-do" data-id="'+p.id+'">确认退货</button></div>',true)}
function supplierModal(id){
 ensureStockCfg();
 var s=id?S.suppliers.filter(function(x){return x.id===id})[0]:null;
 showModal("<h2>"+(s?"编辑供应商":"新增供应商")+"</h2>"
  +'<div class="mp-form">'
  +'<label class="f"><span>供应商名</span><input id="sup-name" value="'+esc(s?s.name:"")+'"></label>'
  +'<label class="f"><span>联系人</span><input id="sup-contact" value="'+esc(s?s.contact||"":"")+'"></label>'
  +'<label class="f"><span>电话</span><input id="sup-phone" placeholder="手机号" value="'+esc(s?s.phone||"":"")+'"></label>'
  +'<label class="f"><span>地址</span><input id="sup-address" value="'+esc(s?s.address||"":"")+'"></label>'
  +'<label class="f"><span>供应品类</span><input id="sup-cats" value="'+esc(s?s.cats||"":"")+'"></label>'
  +'<label class="f"><span>资质（营业执照/食品证）</span><input id="sup-qual" value="'+esc(s?s.qual||"":"")+'" placeholder="证照号或已核验"></label>'
  +'<label class="f"><span>资质到期</span><input id="sup-qual-exp" type="date" value="'+esc(s?s.qualExpire||"":"")+'"></label>'
  +'<label class="f"><span>评价（1-5分）</span><input id="sup-score" type="number" min="1" max="5" step="0.5" value="'+esc(s&&s.score!=null?s.score:"")+'"></label>'
  +'<label class="f"><span>账期</span><select id="sup-terms">'
  +["现结","周结","月结15天","月结30天"].map(function(t){
    return "<option"+(s&&s.terms===t?" selected":"")+">"+t+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="supplier-save" data-id="'+(s?s.id:"")+'">保存供应商</button></div>',true)}
function stockAddModal(){
 ensureStockCfg();
 showModal("<h2>新增原料</h2>"
  +'<div class="mp-form">'
  +cat3FieldsHtml("st",{cat:"肉类"})
  +'<label class="f"><span>原料名</span><input id="st-name"></label>' 
  +'<label class="f"><span>规格</span><input id="st-spec" placeholder="如 500g/袋"></label>'
  +'<label class="f"><span>数量</span><input id="st-qty" type="number" step="0.1" value="10"></label>'
  +'<label class="f"><span>库存单位</span><input id="st-unit" placeholder="斤/个/瓶" value="斤"></label>'
  +'<label class="f"><span>采购单位</span><input id="st-buyunit" placeholder="箱/袋，不填同库存单位"></label>'
  +'<label class="f"><span>换算（1采购单位=几库存单位）</span><input id="st-buyrate" type="number" step="0.01" value="1"></label>'
  +'<label class="f"><span>预警线（安全库存）</span><input id="st-warn" type="number" step="0.1" value="5"></label>'
  +'<label class="f"><span>库存上限（超了提醒）</span><input id="st-max" type="number" step="0.1" value="0"></label>'
  +'<label class="f"><span>成本价（元/库存单位）</span><input id="st-cost" type="number" step="0.01" value="0"></label>'
  +'<label class="f"><span>条码</span><input id="st-barcode" placeholder="扫码或手填"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="st-shelf" type="number" value="30"></label>'
  +'<label class="f"><span>供应商</span><select id="st-sup"><option value="">未设置</option>'
  +S.suppliers.map(function(s){return "<option>"+esc(s.name)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>到期日期</span><input id="st-expire" type="date" value="'+daysFromNow(30)+'"></label>'
  +'<label class="f"><span>所在仓库</span><select id="st-warehouse">'
  +S.warehouses.map(function(w){return "<option>"+esc(w)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>存放位置 / 库位</span><input id="st-loc" placeholder="如 冷藏柜2层"></label>'
  +"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="stock-add">新增原料</button></div>',true);
 cat3Bind("st")}
function stockBatchesModal(id){
 ensureStockCfg();
 var i=invById(id);if(!i)return;
 if(ensureBatchIds(i))save();
 var bs=(i.batches||[]).slice().sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
 showModal("<h2>批次效期 · "+esc(i.name)+"</h2>"
  +'<p class="muted">库存 '+i.qty+esc(i.unit)+" · 成本价 "+money(i.cost||0)
  +"/"+esc(i.unit)+" · 出库按"+esc(S.stockRules.costMode)+"扣批次</p>"
  +(function(){
     var used=S.stockLedger.filter(function(x){
      return x.name===i.name&&x.type==="售出扣减"}).slice(0,5);
     return used.length?'<p class="muted">最近售出扣减：'
      +used.map(function(x){return esc(x.note||x.time)}).join("；")
      +"</p>":""})()
  +(bs.length?bs.map(function(b){
    var ed=b.expire?Math.round((new Date(b.expire+"T00:00:00")
     -new Date(localToday()+"T00:00:00"))/86400000):999;
    return '<div class="mp-row"><div class="mp-main"><b>'+b.qty+esc(i.unit)
     +" · 进价 "+money(b.price||0)+"</b>"
     +'<div class="muted">入库 '+esc(b.inAt||"期初")
     +(b.wh?" · "+esc(b.wh):"")
     +(b.expire?" · 到期 "+b.expire+(ed<0?"（已过期）":ed<=S.stockRules.expireDays?"（剩"+ed+"天）":""):"")
     +"</div></div>"
     +(b.quarantine?'<span class="badge b-risk">待检</span>'
       :ed<0?'<span class="badge b-off">已过期</span>'
       :ed<=S.stockRules.expireDays?'<span class="badge b-busy">临期</span>'
       :'<span class="badge b-free">正常</span>')
     +(b.quarantine?'<button class="mini" data-act="batch-release" data-id="'
       +i.id+'" data-batch-id="'+esc(b.id||"")+'">待检合格</button>':"")
     +'<button class="mini red" data-act="batch-recall" data-id="'+i.id
     +'" data-batch-id="'+esc(b.id||"")
     +'">召回这批</button></div>'}).join("")
   :'<p class="muted">暂无批次</p>')
  +'<div class="foot"><button class="btn pri big" data-act="close">关闭</button></div>',true)}
/* ---------- 盘点：正式盘点单，方便优先 ----------
   默认明盘显示账面、扫码搜索定位、大输入框、未盘一键按账面、
   差异自动算、一步确认调整；盲盘/复盘/审核是可选开关不挡路。
   草稿自动保存可续盘，审核开时提交后才等审核确认调整库存。 */
var cntActiveId="",cntRecountOnly=false,cntRecQ="",cntRecStatus="全部",cntShowNew=false;
var CNT_REASONS=["损耗","报废","漏记","称量误差","其他"];
function cntSheetById(id){return (S.countSheets||[]).filter(function(x){return x.id===id})[0]}
function cntStatus(sh){return sh.status||"已确认"}
function cntItems(sh){
 if(Array.isArray(sh.items))return sh.items;
 return (sh.diffs||[]).map(function(x){return {invId:x.invId||"",name:x.name,
  cat1:x.cat1||"未分类",cat2:x.cat2||"",cat3:x.cat3||"",unit:x.unit,
  cost:x.cost||0,book:x.book,actual:x.actual,reason:x.reason||"",note:x.note||""}})}
function cntDiff(x){
 if(x.actual==null||x.actual==="")return null;
 return r3(x.actual-x.book)}
function cntSummary(sh){
 var items=cntItems(sh),o={scope:items.length,counted:0,uncounted:0,
  diffN:0,gainN:0,lossN:0,gainVal:0,lossVal:0,diffVal:0,bookVal:0};
 items.forEach(function(x){
  o.bookVal+=x.book*(x.cost||0);
  var d=cntDiff(x);
  if(d==null){o.uncounted++;return}
  o.counted++;
  if(d!==0){o.diffN++;var v=d*(x.cost||0);o.diffVal+=v;
   if(d>0){o.gainN++;o.gainVal+=v}else{o.lossN++;o.lossVal+=v}}});
 o.diffVal=r2(o.diffVal);o.gainVal=r2(o.gainVal);o.lossVal=r2(o.lossVal);
 o.bookVal=r2(o.bookVal);
 o.diffRate=o.bookVal?Math.round(o.diffVal/o.bookVal*1000)/10:0;
 return o}
function cntScopeLabel(sh){
 if(sh.scopeLabel)return sh.scopeLabel;
 return "全部原料"}
function cntActiveSheet(){
 var sh=cntActiveId?cntSheetById(cntActiveId):null;
 if(sh&&(cntStatus(sh)==="草稿"||cntStatus(sh)==="待审核"))return sh;
 sh=(S.countSheets||[]).filter(function(x){
  return cntStatus(x)==="草稿"||cntStatus(x)==="待审核"})[0]||null;
 cntActiveId=sh?sh.id:"";
 return sh}
function cntCreateSheet(o){
 ensureStockCfg();
 var list=S.inventory.filter(function(i){
  invCatMigrate(i);
  if(o.level==="一级分类")return i.cat1===o.c1;
  if(o.level==="二级分类")return i.cat1===o.c1&&i.cat2===o.c2;
  if(o.level==="三级分类")return i.cat1===o.c1&&i.cat2===o.c2&&i.cat3===o.c3;
  return true});
 var label=o.level==="全部原料"?"全部原料"
  :o.level==="一级分类"?o.c1
  :o.level==="二级分类"?o.c1+"/"+o.c2:o.c1+"/"+o.c2+"/"+o.c3;
 var base="PD"+localToday().replace(/-/g,""),n=(S.countSheets||[]).length+1,no;
 do{no=base+String(n).padStart(2,"0");n++}
 while((S.countSheets||[]).some(function(x){return x.no===no}));
 var sheet={id:uid("pd"),no:no,createdAt:localToday()+" "+nowT(),
  time:localToday()+" "+nowT(),status:"草稿",
  counter:o.counter||"",blind:!!o.blind,audit:!!o.audit,
  ledgerSeq:(S.stockLedgerSeq>0?S.stockLedgerSeq
   :(S.stockLedger||[]).length+(S.stockLedgerArchive||[]).length),
  ledgerSeqVer:2,
  scopeLevel:o.level,scopeLabel:label,scope:list.length,
  items:list.map(function(i){return {invId:i.id,name:i.name,
   cat1:i.cat1,cat2:i.cat2,cat3:i.cat3,unit:i.unit,cost:i.cost||0,
   book:i.qty,actual:null,reason:"",note:""}}),
  diffs:[],diffVal:0};
 S.countSheets.unshift(sheet);
 return sheet}
if(!window._stkScanBound){window._stkScanBound=1;
 document.addEventListener("keydown",function(e){
  if(e.key!=="Enter"||!e.target||e.isComposing)return;
  var act=e.target.id==="stk-scan"?"stk-scan-in"
   :e.target.id==="cnt-scan"?"cnt-scan":null;
  if(!act)return;
  e.preventDefault();
  var b=document.querySelector('[data-act="'+act+'"]');
  if(b)b.click()})}
function cntApplySheet(sh,who){
 if(sh.status==="已确认")return sh; /* 重复确认不重复调整库存 */
 var diffs=[],diffVal=0;
 /* 盘点期间还在营业出入库：账面按建单后流水净变动修正，
    差异只算真盘盈盘亏，不把期间卖掉的重复扣一遍 */
 cntItems(sh).forEach(function(x){
  if(x.actual==null)return;
  var moved=0;
  var _ledgers=sh.ledgerSeqVer===2
   ?(S.stockLedger||[]).concat(S.stockLedgerArchive||[])
   :(S.stockLedger||[]);
  _ledgers.forEach(function(l,li){
   /* 单调seq判期间: 流水封顶/归档后 length 不变, 不能靠长度增量数新增 */
   var after=sh.ledgerSeqVer===2
    ?(l._seq||0)>(sh.ledgerSeq||0)
    :sh.ledgerSeq!=null
    ?li<Math.max(0,(S.stockLedger||[]).length-sh.ledgerSeq)
    :String(l.time||"")>String(sh.createdAt||sh.time||"");
   if((l.invId?l.invId===x.invId:l.name===x.name)
    &&after&&l.type!=="盘点调整")moved+=l.qty||0});
  if(moved)x.book=r3(x.book+moved)});
 cntItems(sh).forEach(function(x){
  var diff=cntDiff(x);if(diff==null)return;
  x.diff=diff;
  if(diff===0)return;
  diffs.push({invId:x.invId,name:x.name,cat1:x.cat1,cat2:x.cat2,cat3:x.cat3,
   book:x.book,actual:x.actual,diff:diff,unit:x.unit,cost:x.cost||0,
   reason:x.reason||"",note:x.note||""});
  diffVal+=diff*(x.cost||0);
  var inv=invById(x.invId);
  if(inv){
   if(diff>0)invAdd(inv,diff,x.cost||inv.cost||0,inv.expire);
   else invConsume(inv,-diff);
   stockLedgerAdd("盘点调整",inv,diff,
    sh.no+" 实盘 "+x.actual+x.unit
    +(x.reason?" · "+x.reason:"")+(x.note?" · "+x.note:""),
    r2(diff*(x.cost||0)))}
  else x.missing=1});
 sh.diffs=diffs;sh.diffVal=r2(diffVal);sh.scope=cntItems(sh).length;
 sh.status="已确认";sh.confirmedAt=localToday()+" "+nowT();sh.time=sh.confirmedAt;
 sh.approver=who||loginPersonName()||"";
 log("盘点",sh.no+" 差异 "+diffs.length+" 项 金额 "+money(diffVal));
 return sh}
function cntDiffText(x){
 var d=cntDiff(x);
 if(d==null)return '<span class="badge b-off">未盘</span>';
 if(d===0)return '<span class="muted">无差异</span>';
 var v=r2(d*(x.cost||0));
 var rate=x.book?Math.round(d/x.book*1000)/10:null;
 return '<span class="'+(d>0?"cnt-diff-gain":"cnt-diff-loss")+'">'
  +(d>0?"盘盈 +":"盘亏 ")+d+esc(x.unit)+" · "+money(v)
  +(rate!=null?" · "+(rate>0?"+":"")+rate+"%":"")+"</span>"}
function cntInput(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(!x)return;
 var v=el.value.trim();
 x.actual=v===""?null:parseFloat(v);
 if(x.actual!=null&&isNaN(x.actual))x.actual=null;
 sh.updatedAt=localToday()+" "+nowT();
 var cell=document.getElementById("cnt-diff-"+idx);
 if(cell)cell.innerHTML=cntDiffText(x);
 var row=document.getElementById("cnt-row-"+idx);
 if(row)row.className=x.actual==null?"cnt-uncounted":"";
 cntRefreshSummary();save()}
function cntReason(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(x){x.reason=el.value;save()}}
function cntNote(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(x){x.note=el.value;save()}}
function cntRefreshSummary(){
 var sh=cntActiveSheet();if(!sh)return;
 var o=cntSummary(sh),box=document.getElementById("cntSummary");
 if(box)box.innerHTML=cntSummaryHtml(sh,o)}
function cntSummaryHtml(sh,o){
 o=o||cntSummary(sh);
 return '<div class="kpi">'
  +'<div class="card"><div class="l">应盘</div><div class="v">'+o.scope+' 项</div></div>'
  +'<div class="card"><div class="l">已盘</div><div class="v">'+o.counted+' 项</div></div>'
  +'<div class="card"><div class="l">未盘</div><div class="v">'+o.uncounted+' 项</div></div>'
  +'<div class="card"><div class="l">差异</div><div class="v">'+o.diffN+' 项</div></div>'
  +'<div class="card"><div class="l">盘盈</div><div class="v">'+o.gainN+' 项 · '+money(o.gainVal)+'</div></div>'
  +'<div class="card"><div class="l">盘亏</div><div class="v">'+o.lossN+' 项 · '+money(o.lossVal)+'</div></div>'
  +'<div class="card"><div class="l">净差异</div><div class="v">'+money(o.diffVal)
  +(o.bookVal?"（"+(o.diffRate>0?"+":"")+o.diffRate+"%）":"")+'</div></div></div>'}
function cntCycleDays(c){return {"每日":1,"每周":7,"每半月":15,"每月":30}[c]||7}
function cntDueInfo(){
 var last="";
 (S.countSheets||[]).forEach(function(sh){
  if(cntStatus(sh)!=="已确认")return;
  var d=String(sh.confirmedAt||sh.time||"").slice(0,10);
  if(d>last)last=d});
 var cycle=S.stockRules.countCycle||"每周";
 if(!last)return {last:"",due:"",overdue:true,cycle:cycle,
  text:"还没盘过点，该盘了"};
 var dueD=new Date(last+"T00:00:00");
 dueD.setDate(dueD.getDate()+cntCycleDays(cycle));
 var due=dueD.getFullYear()+"-"
  +String(dueD.getMonth()+1).padStart(2,"0")+"-"
  +String(dueD.getDate()).padStart(2,"0");
 var overdue=localToday()>=due;
 return {last:last,due:due,overdue:overdue,cycle:cycle,
  text:"上次盘点 "+last+" · 周期"+cycle+" · "
   +(overdue?"已到期（"+due+"），该盘了":"下次 "+due)}}
function cntScopeCat(){
 var c1=$("#cnt-c1"),c2=$("#cnt-c2"),c3=$("#cnt-c3");
 if(!c1||!c2||!c3)return;
 c2.innerHTML=stockCatOptions(2,c1.value,null,c2.value);
 c3.innerHTML=stockCatOptions(3,c1.value,c2.value,c3.value)}
function cntNewFormHtml(){
 var tree=stockCatTree(),c1=Object.keys(tree)[0]||"食材";
 var c2=Object.keys(tree[c1]||{})[0]||"";
 return '<div class="card" id="cntNew"><h3 style="margin:0 0 12px;font-size:19px">新建盘点单</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>盘点范围</span><select id="cnt-level">'
  +["全部原料","一级分类","二级分类","三级分类"].map(function(t){
    return "<option>"+t+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>一级分类</span><select id="cnt-c1" onchange="cntScopeCat()">'
  +stockCatOptions(1,null,null,c1)+"</select></label>"
  +'<label class="f"><span>二级分类</span><select id="cnt-c2" onchange="cntScopeCat()">'
  +stockCatOptions(2,c1,null,c2)+"</select></label>"
  +'<label class="f"><span>三级分类</span><select id="cnt-c3">'
  +stockCatOptions(3,c1,c2,"")+"</select></label>"
  +'<label class="f"><span>盘点人</span><input id="cnt-counter" value="'
  +esc(loginPersonName()||"")+'" placeholder="谁盘填谁"></label>'
  +'<label class="switch"><input type="checkbox" id="cnt-blind"> 盲盘（不显示账面数）</label>'
  +'<label class="switch"><input type="checkbox" id="cnt-audit"> 要审核（提交后审核确认才调整库存）</label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="cnt-create">新建并开始盘点</button>'
  +'<span class="muted">明盘 · 一步确认</span></div></div>'}
function cntEntryHtml(sh){
 var items=cntItems(sh),o=cntSummary(sh),st=cntStatus(sh);
 var rows=items.map(function(x,idx){
  var d=cntDiff(x);
  if(cntRecountOnly&&!(d!=null&&d!==0))return "";
  return '<tr id="cnt-row-'+idx+'"'+(x.actual==null?' class="cnt-uncounted"':"")+">"
   +"<td><b>"+esc(x.name)+"</b></td>"
   +"<td>"+esc([x.cat1,x.cat2,x.cat3].filter(Boolean).join("/"))+"</td>"
   +"<td>"+esc(x.unit)+"</td>"
   +(sh.blind?"":"<td>"+x.book+esc(x.unit)+"</td>")
   +'<td><input class="cnt-input" id="cnt-in-'+idx+'" type="number" step="0.1" min="0" '
   +'placeholder="实盘数" value="'+(x.actual==null?"":x.actual)
   +'" oninput="cntInput('+idx+',this)" aria-label="'+esc(x.name)+'实盘数量"></td>'
   +(cntRecountOnly
     ?'<td><input class="cnt-input" id="cnt-re-'+idx+'" type="number" step="0.1" min="0" '
      +'placeholder="复盘数" value="'+(x.recount==null?"":x.recount)
      +'" aria-label="'+esc(x.name)+'复盘数量"></td>':"")
   +'<td id="cnt-diff-'+idx+'">'+cntDiffText(x)+"</td>"
   +'<td><select class="cnt-reason" onchange="cntReason('+idx+',this)" aria-label="差异原因">'
   +'<option value="">选原因</option>'
   +CNT_REASONS.map(function(r){
     return '<option'+(x.reason===r?" selected":"")+">"+r+"</option>"}).join("")
   +"</select></td>"
   +'<td><input class="cnt-note" placeholder="备注" value="'+esc(x.note||"")
   +'" onchange="cntNote('+idx+',this)" aria-label="差异备注"></td></tr>'}).join("");
 return '<div class="card" id="cntEntry">'
  +'<div class="row"><h3 style="margin:0;font-size:20px">盘点单 '+esc(sh.no)+"</h3>"
  +'<span class="badge '+(st==="待审核"?"b-busy":"b-res")+'">'+st+"</span>"
  +(sh.blind?'<span class="badge b-gray">盲盘</span>':"")
  +(sh.audit?'<span class="badge b-gray">要审核</span>':"")
  +'<span class="muted">范围 '+esc(cntScopeLabel(sh))+" · 盘点人 "
  +esc(sh.counter||"未填")+" · 建单 "+esc(sh.createdAt||sh.time||"")+"</span>"
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="cnt-new-toggle">新建盘点单</button></div>'
  +'<div id="cntSummary" style="margin-top:14px">'+cntSummaryHtml(sh,o)+"</div>"
  +'<div class="row" style="margin:14px 0">'
  +'<input id="cnt-scan" placeholder="扫码 / 输条码 / 原料名定位" style="width:320px;font-size:18px;padding:12px">'
  +'<button class="btn big" data-act="cnt-scan">定位原料</button>'
  +'<button class="btn big" data-act="cnt-fill-book">未盘按账面</button>'
  +'<button class="btn big" data-act="cnt-save-draft">保存草稿</button>'
  +'<button class="btn big" data-act="cnt-recount-toggle">'
  +(cntRecountOnly?"看全部":"复盘差异项")+"</button>"
  +(cntRecountOnly
    ?'<button class="btn big" data-act="cnt-recount-apply">应用复盘数</button>':"")
  +"</div>"
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>原料</th><th>分类</th><th>单位</th>'
  +(sh.blind?"":"<th>账面</th>")+"<th>实盘</th>"
  +(cntRecountOnly?"<th>复盘</th>":"")
  +"<th>差异</th><th>差异原因</th><th>备注</th></tr>"
  +(rows||'<tr><td colspan="9">没有要盘的原料</td></tr>')
  +"</table></div>"
  +'<div class="row" style="margin-top:16px">'
  +(st==="待审核"
    ?'<button class="btn pri big" data-act="cnt-approve">审核确认调整库存</button>'
     +'<button class="btn big" data-act="cnt-back-draft">退回继续盘</button>'
    :'<button class="btn pri big" data-act="cnt-submit">'
     +(sh.audit?"提交审核":"确认调整库存")+"</button>")
  +'<button class="btn big" data-act="cnt-export" data-id="'+sh.id+'">导出 CSV</button>'
  +'<button class="btn big" data-act="cnt-print" data-id="'+sh.id+'">打印盘点单</button>'
  +'<button class="mini red" data-act="cnt-void" data-id="'+sh.id+'">作废这张单</button>'
  +"</div></div>"}
function cntRecordsHtml(){
 var list=(S.countSheets||[]).filter(function(sh){
  if(cntRecStatus!=="全部"&&cntStatus(sh)!==cntRecStatus)return false;
  if(cntRecQ&&sh.no.indexOf(cntRecQ)<0
   &&(sh.counter||"").indexOf(cntRecQ)<0)return false;
  return true});
 return '<div class="card"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">盘点单记录</h3><span class="grow"></span>'
  +'<input id="cnt-rec-q" placeholder="单号 / 盘点人" value="'+esc(cntRecQ)+'">'
  +'<select id="cnt-rec-status">'
  +["全部","草稿","待审核","已确认","已作废"].map(function(t){
    return "<option"+(cntRecStatus===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select><button class="btn" data-act="cnt-rec-search">查询</button></div>'
  +(list.length?'<div class="rep-wrap" style="margin-top:12px"><table class="rep-table">'
   +"<tr><th>单号</th><th>状态</th><th>时间</th><th>范围</th><th>盘点人</th>"
   +"<th>应盘</th><th>差异</th><th>净差异金额</th><th>操作</th></tr>"
   +list.map(function(sh){
     var o=cntSummary(sh),st=cntStatus(sh);
     return "<tr><td><b>"+esc(sh.no)+"</b></td><td>"+st+"</td><td>"
      +esc(sh.confirmedAt||sh.createdAt||sh.time||"")+"</td><td>"
      +esc(cntScopeLabel(sh))+"</td><td>"+esc(sh.counter||"")+"</td><td>"
      +o.scope+" 项</td><td>"+o.diffN+" 项（盈"+o.gainN+"/亏"+o.lossN+"）</td><td>"
      +money(o.diffVal)+"</td><td>"
      +((st==="草稿"||st==="待审核")
        ?'<button class="btn" data-act="cnt-open" data-id="'+sh.id+'">继续盘点</button> ':"")
      +'<button class="btn" data-act="count-view" data-id="'+sh.id+'">查看</button> '
      +'<button class="btn" data-act="cnt-export" data-id="'+sh.id+'">导出</button> '
      +'<button class="btn" data-act="cnt-print" data-id="'+sh.id+'">打印</button>'
      +((st==="草稿"||st==="已作废")
        ?' <button class="mini red" data-act="cnt-del" data-id="'+sh.id+'">删除</button>':"")
      +"</td></tr>"}).join("")+"</table></div>"
   :'<p class="muted" style="margin-top:12px">还没有盘点单</p>')
  +"</div>"}
function cntReportHtml(){
 var byCat={},tot={gainN:0,gainVal:0,lossN:0,lossVal:0,diffVal:0};
 (S.countSheets||[]).forEach(function(sh){
  if(cntStatus(sh)!=="已确认")return;
  cntItems(sh).forEach(function(x){
   var d=cntDiff(x);if(d==null||d===0)return;
   var key=(x.cat1||"未分类")+"/"+(x.cat2||"其他");
   if(!byCat[key])byCat[key]={gainN:0,gainVal:0,lossN:0,lossVal:0,diffVal:0};
   var v=d*(x.cost||0),g=byCat[key];
   g.diffVal+=v;tot.diffVal+=v;
   if(d>0){g.gainN++;g.gainVal+=v;tot.gainN++;tot.gainVal+=v}
   else{g.lossN++;g.lossVal+=v;tot.lossN++;tot.lossVal+=v}})});
 var keys=Object.keys(byCat).sort();
 return '<div class="card"><h3 style="margin:0 0 12px;font-size:19px">盘点报表 · 盘盈盘亏按分类</h3>'
  +(keys.length?'<div class="rep-wrap"><table class="rep-table">'
   +"<tr><th>分类</th><th>盘盈项</th><th>盘盈金额</th><th>盘亏项</th>"
   +"<th>盘亏金额</th><th>净差异</th></tr>"
   +keys.map(function(k){var g=byCat[k];
     return "<tr><td>"+esc(k)+"</td><td>"+g.gainN+"</td><td>"+money(g.gainVal)
      +"</td><td>"+g.lossN+"</td><td>"+money(g.lossVal)+"</td><td>"
      +money(g.diffVal)+"</td></tr>"}).join("")
   +'<tr class="rep-total"><td>合计</td><td>'+tot.gainN+"</td><td>"
   +money(tot.gainVal)+"</td><td>"+tot.lossN+"</td><td>"+money(tot.lossVal)
   +"</td><td>"+money(tot.diffVal)+"</td></tr></table></div>"
   :'<p class="muted">还没有已确认的盘点差异</p>')
  +"</div>"}
function cntTabHtml(){
 ensureStockCfg();
 var due=cntDueInfo(),active=cntActiveSheet();
 var h='<div class="card" id="stkCount"><div class="row">'
  +'<h3 style="margin:0;font-size:20px">盘点</h3>'
  +'<span class="badge '+(due.overdue?"b-off":"b-free")+'">'+esc(due.text)+"</span>"
  +'<span class="grow"></span><span class="muted">盘点周期</span>'
  +'<select id="cnt-cycle">'
  +["每日","每周","每半月","每月"].map(function(t){
    return "<option"+(due.cycle===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select><button class="btn" data-act="cnt-cycle-save">保存周期</button></div></div>';
 if(!active||cntShowNew)h+=cntNewFormHtml();
 if(active)h+=cntEntryHtml(active);
 h+=cntRecordsHtml()+cntReportHtml();
 return h}
function cntExportRows(sh){
 var o=cntSummary(sh);
 var rows=[["盘点单",sh.no],["状态",cntStatus(sh)],
  ["范围",cntScopeLabel(sh)],["盘点人",sh.counter||""],
  ["建单时间",sh.createdAt||sh.time||""],
  ["确认时间",sh.confirmedAt||""],["审核人",sh.approver||""],
  ["应盘",o.scope],["已盘",o.counted],["未盘",o.uncounted],
  ["盘盈",o.gainN+" 项 "+o.gainVal],["盘亏",o.lossN+" 项 "+o.lossVal],
  ["净差异金额",o.diffVal],["差异率",o.diffRate+"%"],
  ["原料","一级分类","二级分类","三级分类","单位","账面","实盘",
   "差异","差异金额","差异率","原因","备注"]];
 cntItems(sh).forEach(function(x){
  var d=cntDiff(x);
  rows.push([x.name,x.cat1||"",x.cat2||"",x.cat3||"",x.unit,x.book,
   x.actual==null?"未盘":x.actual,d==null?"":d,
   d==null?"":r2(d*(x.cost||0)),
   d!=null&&x.book?Math.round(d/x.book*1000)/10+"%":"",
   x.reason||"",x.note||""])});
 return rows}
function countSheetModal(id){
 var sh=cntSheetById(id);if(!sh)return;
 var o=cntSummary(sh),hideBook=sh.blind&&cntStatus(sh)!=="已确认";
 showModal("<h2>盘点单 · "+esc(sh.no)+"</h2>"
  +'<p class="muted">'+cntStatus(sh)+" · 范围 "+esc(cntScopeLabel(sh))
  +" · 盘点人 "+esc(sh.counter||"未填")
  +(sh.approver?" · 审核人 "+esc(sh.approver):"")
  +" · 应盘 "+o.scope+" 项 · 已盘 "+o.counted+" · 未盘 "+o.uncounted
  +" · 盘盈 "+o.gainN+" 项 "+money(o.gainVal)
  +" · 盘亏 "+o.lossN+" 项 "+money(o.lossVal)
  +" · 净差异 "+money(o.diffVal)+"</p>"
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>原料</th><th>分类</th>'
  +"<th>单位</th>"+(hideBook?"":"<th>账面</th>")+"<th>实盘</th><th>差异</th>"
  +"<th>原因</th><th>备注</th></tr>"
  +cntItems(sh).map(function(x){
    return "<tr><td><b>"+esc(x.name)+"</b></td><td>"
     +esc([x.cat1,x.cat2,x.cat3].filter(Boolean).join("/"))+"</td><td>"
     +esc(x.unit)+"</td>"+(hideBook?"":"<td>"+x.book+"</td>")
     +"<td>"+(x.actual==null?"未盘":x.actual)+"</td><td>"+cntDiffText(x)
     +"</td><td>"+esc(x.reason||"")+"</td><td>"+esc(x.note||"")
     +"</td></tr>"}).join("")
  +"</table></div>"
  +'<div class="foot"><button class="btn" data-act="cnt-export" data-id="'+sh.id
  +'">导出 CSV</button><button class="btn" data-act="cnt-print" data-id="'+sh.id
  +'">打印</button><button class="btn pri big" data-act="close">关闭</button></div>',true)}
/* 调拨单 / 对账月结 / 追溯召回 */

/* 半成品加工：领原料加工成半成品入库，算出成率和单位成本 */
function semiRowHtml(){
 return '<div class="cc-row semi-item" style="grid-template-columns:minmax(140px,1.4fr) 110px 90px 34px">'
  +'<select class="semi-name" aria-label="加工原料">'
  +S.inventory.map(function(i){
    return '<option value="'+i.id+'">'+esc(i.name)
     +"（剩"+i.qty+esc(i.unit)+"）</option>"}).join("")
  +"</select>"
  +'<input class="semi-qty" type="number" step="0.1" min="0" aria-label="领用数量" value="1">'
  +'<span class="muted semi-unit"></span>'
  +'<button class="mini red" data-act="semi-row-del" aria-label="删这一行">✕</button></div>'}
function semiModal(){
 ensureStockCfg();
 showModal("<h2>半成品加工</h2>"
  +'<div class="mp-form">'
  +'<label class="f"><span>半成品名</span><input id="semi-name" placeholder="如 秘制红油 / 腌制牛肉片"></label>'
  +'<label class="f"><span>产出数量</span><input id="semi-out" type="number" step="0.1" min="0" value="1"></label>'
  +'<label class="f"><span>产出单位</span><input id="semi-unit" placeholder="斤/份/瓶" value="斤"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="semi-shelf" type="number" value="3"></label>'
  +"</div>"
  +'<h3 style="margin:16px 0 4px">领用原料</h3>'
  +'<div id="semiRows">'+semiRowHtml()+"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="semi-row-add">＋ 加一种原料</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="semi-save">加工入库</button></div>',true)}
/* 跨店调拨短收差异：调出已扣全量，实收少于调出时差额必须有去向。
   退回本店=差额回原仓；报损=冲回调拨出库再记损耗（净流水0，不重复扣库存）；
   待查=只记差异单，后续在调拨单上处理。已处理完的重复调用不重复入账。 */
function transferShortageApply(tr,handle){
 if(!tr)return 0;
 var short=r3((tr.qty||0)-(tr.receivedQty!=null?tr.receivedQty:tr.qty));
 if(short<=0.0001)return 0;
 if(tr.shortageStatus&&tr.shortageStatus!=="待查")return 0;
 if(["退回本店","报损","待查"].indexOf(handle)<0)handle="待查";
 var item=invById(tr.invId)||invByName(tr.name);
 if(handle!=="待查"&&!item)handle="待查";
 var unitCost=tr.qty>0&&(tr.amt||0)>0?tr.amt/tr.qty:(item?item.cost||0:0);
 var shortAmt=r2(short*unitCost);
 tr.shortageQty=short;tr.shortageAmt=shortAmt;
 tr.shortageHandle=handle;
 tr.shortageStatus=handle==="待查"?"待查":handle==="退回本店"?"已退回本店":"已报损";
 if(!Array.isArray(S.transferShortages))S.transferShortages=[];
 var rec=S.transferShortages.filter(function(x){
  return x.transferId===tr.id})[0];
 if(!rec){rec={id:uid("ts"),transferId:tr.id,no:tr.no,invId:tr.invId,
   name:tr.name,qty:short,unit:tr.unit,amt:shortAmt,
   from:tr.from,to:tr.to,time:localToday()+" "+nowT()};
  S.transferShortages.unshift(rec)}
 rec.qty=short;rec.amt=shortAmt;rec.handle=handle;
 rec.status=tr.shortageStatus;rec.handledAt=localToday()+" "+nowT();
 if(handle==="退回本店"&&item){
  if(Array.isArray(tr.batchAlloc)&&tr.batchAlloc.length){
   var _rr=invRestoreMove(item,{batchAlloc:tr.batchAlloc},short);
   shortAmt=_rr.amt;tr.shortageAmt=shortAmt;rec.amt=shortAmt}
  else invAdd(item,short,unitCost,item.expire,tr.from);
  stockLedgerAdd("入库",item,short,"调拨短收退回 "+tr.no+" · "+tr.to
   +" → "+tr.from,shortAmt,{wh:tr.from,batchAlloc:tr.batchAlloc})}
 else if(handle==="报损"&&item){
  if(Array.isArray(tr.batchAlloc)&&tr.batchAlloc.length)
   restoreAllocPlan(tr.batchAlloc,short);
  item.loss=r3((item.loss||0)+short);
  stockLedgerAdd("入库",item,short,"调拨短收冲回 "+tr.no
   +"（差额转报损，不重复扣库存）",shortAmt,{wh:tr.from});
  stockLedgerAdd("损耗",item,-short,"调拨短收报损 "+tr.no,-shortAmt,
   {wh:tr.from})}
 log("调拨短收",tr.no+" 调出 "+tr.qty+tr.unit+" 实收 "
  +tr.receivedQty+tr.unit+" 差 "+short+tr.unit+" · "+tr.shortageStatus);
 return short}
function transferModal(){
 ensureStockCfg();
 showModal("<h2>新建调拨单</h2>"
  +'<label class="f"><span>原料</span><select id="tr-item">'
  +S.inventory.map(function(i){
    return '<option value="'+i.id+'">'+esc(i.name)
     +"（共 "+i.qty+esc(i.unit)+" · "+esc(invWhDist(i))
     +"）</option>"}).join("")+"</select></label>"
  +'<div class="mp-form">'
  +'<label class="f"><span>调出仓库</span><select id="tr-from">'
  +S.warehouses.map(function(w){return "<option>"+esc(w)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>调到</span><select id="tr-kind">'
  +"<option>本店仓库</option><option>其他门店</option></select></label>"
  +'<label class="f"><span>调入仓库（本店）</span><select id="tr-to-wh">'
  +S.warehouses.map(function(w){return "<option>"+esc(w)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>调入门店（其他门店）</span>'
  +'<select id="tr-to-store">'+(S.storeAccounts||[]).filter(function(x){return x.id!==S.currentStoreId}).map(function(x){return '<option value="'+esc(x.storeName||x.name||x.id)+'">'+esc(x.storeName||x.name||x.id)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>调拨数量</span><input id="tr-qty" type="number" step="0.1" min="0" value="1"></label>'
  +'<label class="f"><span>备注</span><input id="tr-note" placeholder="如 宴会备料"></label>'
  +"</div>"
  +'<p class="muted">本店仓库之间调拨立刻扣调出仓、加调入仓；调到其他门店先扣本店库存，对方签收记实收数。</p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="transfer-save">确认调拨</button></div>',true)}
/* 门店领料：后厨/吧台/门店领原料，多行一张领料单，真扣库存 */
function issueRowHtml(){
 return '<div class="cc-row issue-item" style="grid-template-columns:minmax(160px,1.6fr) 130px 90px 34px">'
  +'<select class="issue-name" aria-label="领料原料">'
  +S.inventory.map(function(i){
    return '<option value="'+i.id+'">'+esc(i.name)
     +"（剩 "+i.qty+esc(i.unit)+"）</option>"}).join("")
  +"</select>"
  +'<input class="issue-qty" type="number" step="0.1" min="0" value="1" aria-label="领料数量">'
  +'<span class="muted issue-unit"></span>'
  +'<button class="mini red" data-act="issue-row-del" aria-label="删这一行">✕</button></div>'}
function issueModal(){
 ensureStockCfg();
 showModal("<h2>新建领料单</h2>"
  +'<div class="mp-form">'
  +'<label class="f"><span>领料部门 / 门店</span>'
  +'<select id="issue-dept">'+(S.stockDepts||["后厨","前厅","吧台"]).concat((S.storeAccounts||[]).map(function(x){return x.storeName||x.name||x.id})).map(function(d){return "<option>"+esc(d)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>领料人</span><input id="issue-by" value="'
  +esc(loginPersonName()||"")+'"></label>'
  +'<label class="f"><span>备注</span><input id="issue-note" placeholder="如 晚市备料"></label>'
  +"</div><h3 style=\"margin:16px 0 4px\">领什么</h3>"
  +'<div id="issueRows">'+issueRowHtml()+"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="issue-row-add">＋ 加一种原料</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="issue-save">确认领料出库</button></div>',true)}
/* 期初建账：新店开业把现有库存一次录清，记期初流水，不算当月入库 */
function openingModal(){
 ensureStockCfg();
 var op=S.stockOpening||{};
 showModal("<h2>期初库存建账</h2>"
  +'<p class="muted">新店开业或刚用系统时，把店里现有原料数量和成本一次填清。'
  +(op.date?"上次建账 "+esc(op.date)+"，再保存会按新数重置并留日志。":"")
  +"保存后记「期初库存」流水，不算当月采购入库。</p>"
  +'<label class="f"><span>建账日期</span><input id="op-date" type="date" value="'
  +esc(op.date||localToday())+'"></label>'
  +'<div class="rep-wrap" style="margin-top:12px;max-height:52vh;overflow-y:auto">'
  +'<table class="rep-table"><tr><th>原料</th><th>分类</th><th>单位</th>'
  +"<th>期初数量</th><th>成本价</th><th>仓库</th></tr>"
  +S.inventory.map(function(i){
    invCatMigrate(i);
    return "<tr><td><b>"+esc(i.name)+"</b></td><td>"+esc(invCatPath(i))
     +"</td><td>"+esc(i.unit)+"</td>"
     +'<td><input class="cnt-input" id="op-qty-'+i.id
     +'" type="number" step="0.1" min="0" value="'+i.qty+'"></td>'
     +'<td><input class="cnt-input" id="op-cost-'+i.id
     +'" type="number" step="0.01" min="0" value="'+(i.cost||0)+'"></td>'
     +"<td>"+esc(i.warehouse||"后厨仓")+"</td></tr>"}).join("")
  +"</table></div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="opening-save">保存期初建账</button></div>',true)}
function stockPeriodLocked(dateStr){
 ensureStockCfg();var p=S.stockPeriod;
 if(!p||!p.closed)return false;
 var d=String(dateStr||localToday()).slice(0,10);
 return d>=p.start&&d<=p.end}
function stockDocLocked(doc){
 var d=doc?String(doc.postedAt||doc.updatedAt||localToday()).slice(0,10):localToday();
 return stockPeriodLocked(d)||stockPeriodLocked(localToday())}
function stockCatTreeFull(){
 if(!S.stockCatTree||!S.stockCatTree._full){
  var t=stockCatTree();t._full=1;S.stockCatTree=t}
 return S.stockCatTree}
function monthEndOf(month){
 var y=+month.slice(0,4),m=+month.slice(5,7);
 return month+"-"+String(new Date(y,m,0).getDate()).padStart(2,"0")}
function prevMonthOf(month){
 var y=+month.slice(0,4),m=+month.slice(5,7)-1;
 if(m<1){m=12;y--}
 return y+"-"+String(m).padStart(2,"0")}
/* 未到月底的月结只能暂估：不作下月期初，月底后重算转正式 */
function stockCloseProvisional(month){
 return month>=localToday().slice(0,7)}
function stockCloseTarget(){
 ensureStockCfg();
 var cur=localToday().slice(0,7),prev=prevMonthOf(cur);
 var prevFinal=(S.stockCloses||[]).some(function(c){
  return c.month===prev&&!c.provisional});
 var prevActive=(S.stockLedger||[]).concat(S.stockLedgerArchive||[])
   .some(function(x){return String(x.time||"").slice(0,7)===prev})
  ||(S.stockCloses||[]).some(function(c){return c.month<prev&&!c.provisional})
  ||(S.stockOpening&&String(S.stockOpening.date||"").slice(0,7)<=prev);
 /* 上月还没正式月结先结上月（期末按月末倒推），本月只能暂估 */
 if(!prevFinal&&prevActive)return{month:prev,provisional:false};
 return{month:cur,provisional:true}}
function stockCloseCalc(month){
 ensureStockCfg();
 var inAmt=0,outAmt=0,lossAmt=0,adjAmt=0,cogs=0,issueAmt=0;
 S.stockLedger.forEach(function(x){
  if(String(x.time||"").slice(0,7)!==month)return;
  var inv=invByName(x.name);
  var amt=x.amt!=null?x.amt:x.qty*(inv?inv.cost||0:0);
  if(/入库|退料|退菜回库|销售退货|验货单据/.test(x.type)&&x.type!=="入库反审核")inAmt+=amt;
  else if(x.type==="售出扣减"){outAmt+=-amt;cogs+=-amt}
  else if(x.type==="领料出库"){outAmt+=-amt;issueAmt+=-amt}
  else if(/出库|外销单|委外加工|门店调拨|调拨退货/.test(x.type))outAmt+=-amt;
  else if(x.type==="损耗")lossAmt+=-amt;
  else if(x.type==="采购退货"){lossAmt+=-amt;
   /* 退货按采购价计应付、库存按加权成本出，差额进调整项保持月结恒等 */
   if(x.costAmt!=null)adjAmt+=(-amt-x.costAmt)}
  else if(x.type==="盘点调整"||x.type==="导入更新")adjAmt+=amt});
 var closing=S.inventory.reduce(function(n,i){
  return n+i.qty*(i.cost||0)},0);
 /* 结已结束的月份：期末取月末值，当前库存倒回月末后流水 */
 if(month<localToday().slice(0,7)){
  var mend=monthEndOf(month);
  (S.stockLedger||[]).concat(S.stockLedgerArchive||[]).forEach(function(x){
   if(String(x.time||"").slice(0,10)<=mend)return;
   var inv2=invByName(x.name);
   var dAmt=x.type==="采购退货"
     ?-(x.costAmt!=null?x.costAmt:-(x.amt||0))
     :(x.amt!=null?x.amt:(x.qty||0)*(inv2?inv2.cost||0:0));
   closing-=dAmt})}
 var prev=(S.stockCloses||[]).filter(function(c){
   return c.month===prevMonthOf(month)&&!c.provisional})
  .sort(function(a,b){return a.month<b.month?1:-1})[0];
 var opening;
 if(prev)opening=prev.closing;
 else if(S.stockOpening&&String(S.stockOpening.date||"").slice(0,7)===month)
  opening=S.stockOpening.total||0;
 else opening=closing-(inAmt-outAmt-lossAmt+adjAmt);
 return {month:month,provisional:stockCloseProvisional(month),
  status:stockCloseProvisional(month)?"暂估（未到月底，可重算）":"已月结",
  opening:r2(opening),inAmt:r2(inAmt),
  outAmt:r2(outAmt),issueAmt:r2(issueAmt),lossAmt:r2(lossAmt),
  adjAmt:r2(adjAmt),closing:r2(closing),cogs:r2(cogs),
  openingFrom:prev?"上月月结期末"
   :(S.stockOpening&&String(S.stockOpening.date||"").slice(0,7)===month
     ?"期初建账":"按流水倒推")}}
function poReceivedAmount(p){
 /* 分批验收改价：按每批实际验收价累计（acceptances），再减已退货额；
    无验收记录的旧单按净实收×单价 */
 if(Array.isArray(p.acceptances)&&p.acceptances.length){
  var sum=0;
  p.acceptances.forEach(function(a){(a.items||[]).forEach(function(x){
   sum+=(x.ok||0)*(x.price||0)})});
  return Math.round((sum-(p.returnAmt||0))*100)/100}
 return (p.items||[]).reduce(function(n,x){
  return n+(x.receivedQty||0)*(x.price||0)},0)}
/* 供应商比价：每家只取最新一次报价（按到货/下单时间，取消驳回不算） */
function supplierLatestPrices(){
 ensureStockCfg();var map={};
 S.purchaseOrders.forEach(function(po){
  if(po.status==="已取消"||po.status==="已驳回")return;
  var at=String(po.receivedAt||po.createdAt||"");
  (po.items||[]).forEach(function(x){
   if(!(x.price>0))return;
   if(!map[x.name])map[x.name]={};
   var old=map[x.name][po.supplier];
   if(!old||at>old.at)map[x.name][po.supplier]={price:x.price,at:at,no:po.no||""}})});
 return map}
/* 理论 vs 实际：理论=售出扣减（已含成本卡标准损耗/出成率）；
   实际=售出扣减+额外登记损耗+盘点净亏。登记损耗里「操作损耗」已含在理论里、
   「盘点差异」已含在盘点调整里，这两类不再重复计入实际，避免双算 */
function stockTheoAct(from){
 ensureStockCfg();var theo={},act={};
 S.stockLedger.forEach(function(x){
  if(String(x.time||"").slice(0,10)<from)return;
  var key=x.invId||x.name;
  if(x.type==="售出扣减"){theo[key]=(theo[key]||0)-x.qty;
   act[key]=(act[key]||0)-x.qty}
  else if(x.type==="损耗"){
   if(x.note==="操作损耗"||x.note==="盘点差异")return;
   act[key]=(act[key]||0)-x.qty}
  else if(x.type==="盘点调整")act[key]=(act[key]||0)-x.qty});
 var keys={};Object.keys(theo).forEach(function(k){keys[k]=1});
 Object.keys(act).forEach(function(k){keys[k]=1});
 return Object.keys(keys).map(function(k){
  var inv=invById(k)||invByName(k);
  var t=r2(theo[k]||0),a=r2(act[k]||0),diff=r2(a-t);
  return {name:inv?inv.name:k,unit:inv?inv.unit:"",
   theo:t,act:a,diff:diff,
   rate:t?Math.round(diff/t*1000)/10:null,
   amt:r2(diff*(inv?inv.cost||0:0))}})
  .filter(function(r){return r.theo||r.act})
  .sort(function(a,b){return Math.abs(b.amt)-Math.abs(a.amt)})}
/* 流水筛选：类型/关键词/日期范围/操作人/仓库，列表与导出共用同一口径 */
function ledgerFiltered(){
 ensureStockCfg();
 return S.stockLedger.filter(function(x){
  if(ledgerType!=="全部"&&x.type!==ledgerType)return false;
  var d=String(x.time||"").slice(0,10);
  if(ledgerFrom&&d<ledgerFrom)return false;
  if(ledgerTo&&d>ledgerTo)return false;
  if(ledgerBy!=="全部"&&(x.by||"")!==ledgerBy)return false;
  if(ledgerWh!=="全部"){
   var inv=invById(x.invId)||invByName(x.name);
   if((x.wh||(inv?inv.warehouse:"")||"")!==ledgerWh)return false}
  if(ledgerQ&&x.name.indexOf(ledgerQ)<0
   &&(x.note||"").indexOf(ledgerQ)<0
   &&(x.no||"").indexOf(ledgerQ)<0
   &&(x.by||"").indexOf(ledgerQ)<0)return false;
  return true})}
function supplierRecon(){
 ensureStockCfg();
 return S.suppliers.map(function(s){
  var pos=S.purchaseOrders.filter(function(p){
   return p.supplier===s.name
    &&(p.status==="已到货"||p.status==="部分到货")});
  var bought=pos.reduce(function(t,p){
   return t+poReceivedAmount(p)},0);
  var paid=pos.reduce(function(t,p){
    return t+(p.payAmt!=null?p.payAmt
     :(p.payStatus==="已付"?poReceivedAmount(p):0))},0);
  var returned=pos.reduce(function(t,p){
   return t+(p.returnAmt||0)},0);
  var pending=S.purchaseOrders.filter(function(p){
   return p.supplier===s.name&&p.status==="待到货"}).length;
  var refundDue=pos.reduce(function(t,p){
   var pd=p.payAmt!=null?p.payAmt
    :(p.payStatus==="已付"?poReceivedAmount(p):0);
   return t+Math.max(0,pd-poReceivedAmount(p))},0);
  return {s:s,n:pos.length,pending:pending,bought:r2(bought),
   paid:r2(paid),owe:r2(Math.max(0,bought-paid)),returned:r2(returned),
   refundDue:r2(refundDue)}})}

var catOpen={};
function railIcon(n){
 var m=[["查询|总览|档案","🔎"],["采购|入库|订货","📦"],["出库|领料|调拨|配送","🚚"],["盘点","🧮"],
 ["成本|财务|工资|提成|账","💰"],["报表|分析|建议","📊"],["设置|维护","⚙️"],["员工|人员|账号|权限","👥"],
 ["排班|考勤|预订|日历","🗓️"],["操作|记录|日志","📝"],["门店|店面|桌台","🏪"],["菜单|菜谱|菜品","🍽️"],
 ["营销|活动|优惠|团购","🎟️"],["会员|客户|等级","💎"],["库存|供应","📦"],["通讯|消息|通知","💬"],
 ["主题|配色|品牌|店名","🎨"],["布局|排列|磁贴","🧩"],["音效|语音","🔊"],["名字|头像|表情","😊"],
 ["打印","🖨️"],["设备|网络","📡"],["销售|宴会","🎉"],["安全|加密","🔒"],["工具","🛠️"],["蛋糕|现烤|烘焙","🎂"],["称重","⚖️"]];
 for(var i=0;i<m.length;i++)if(new RegExp(m[i][0]).test(n))return m[i][1];
 return "◆"}
function openTabsHtml(key,cur,act){
 return "";/* 重复快捷行已去（老公2026-12-20）：只留上面页面头标签，左栏分类仍在 */}
function catRailHtml(key,cats,cur,act,curCat){
 if(!window._openTabs)window._openTabs={};
 var _lbl=null;
 cats.forEach(function(c){c[1].forEach(function(x){
  if(x[0]===cur)_lbl=x[1]})});
 if(_lbl){var _tabs=window._openTabs[key]
   ||(window._openTabs[key]=[]);
  if(!_tabs.some(function(t){return t.v===cur})){
   _tabs.push({v:cur,label:_lbl});
   if(_tabs.length>8)_tabs.shift()}}
 var open=null;
 cats.forEach(function(c){c[1].forEach(function(x){
   if(x[0]===cur&&(!curCat||curCat===c[0]))open=c[0]})});
 /* 去掉展开：每个分类下面的子项直接全列，点哪个进哪个 */
 return '<div class="cat-rail'+(key==="stock"?" cat-rail-stock":"")+'">'+cats.map(function(c){
  var subs=c[1],onCat=open===c[0];
  if(subs.length===1){var x=subs[0];
   return '<button class="cat-btn cat-sub rail-merged'+(onCat?" on":"")
    +'" data-act="'+act+'" data-v="'+x[0]+'"'
    +(key.indexOf("rep:")===0?' data-cat="'+key.slice(4)+'"':"")
    +railAttrs(x[1]===c[0]?x[1]:c[0]+" · "+x[1],x[1])+">"
    +railLabel(x[1])+"</button>"}
  return '<button class="cat-btn'+(onCat?" on":"")
   +'" data-act="cat-toggle" data-k="'+key+'" data-v="'+c[0]+'"'
   +railAttrs(c[0])+">"+railLabel(c[0])+"</button>"
   +'<div class="cat-subs">'+subs.map(function(x){
     return '<button class="cat-sub'+(cur===x[0]&&(!curCat||curCat===c[0])?" on":"")
      +'" data-act="'+act+'" data-v="'+x[0]+'"'
      +(key.indexOf("rep:")===0?' data-cat="'+key.slice(4)+'"':"")
      +railAttrs(x[1])+">"+railLabel(x[1])+"</button>"}).join("")+"</div>"
 }).join("")+'</div>'}
var STK_REP_MAIN=["部门进销存汇总表","部门进销存数量表","部门进销存明细表","部门进销存统计表","部门入库汇总","固定资产一览表","收料汇总表","单据明细表","供应商供货汇总表","供应商供货类别汇总表","重点原料监控表","原料收发存明细表","原料价格变动表","原料明细表","原料采购警戒表","部门上下限警戒表","原料报损表","成本卡查看表","门店成本分析表","门店日成本分析(采销比)","退货出库表","库存盘点表","抽盘统计表","外销单统计表","单据删除历史表","外销统计汇总表","原料损益表","成本一览分析表","理论库存表","抽盘原料损益表","类别成本一览分析表","供应商验货校验表","原料定价变动表","原料区间明细表","外销明细表","供应商对账报表","调拨出库表","半成品加工分析表","商品进销存汇总表","操作记录","部门损益表","库存总览","进销存汇总","入库明细","出库明细","领料明细","盘点盈亏","损耗报废","菜品成本毛利","原料消耗排行","低库存预警","临期批次","供应商对账","采购汇总","月结报表"];
var STK_REP_CHAIN=["菜品销售成本分析表","菜品利润测算表","门店调拨表","门店退货表","门店交易记录","门店抽盘分析表","供应商进货品项汇总表"];
var STOCK_CATS=[["库存流程图",[["flow","库存流程图"]]],
 ["设置",[["set","基础设置"]]],
 ["采购管理",[["req-new","新增申购单"],["req-hist","历史申购单"],["req-tpl","申购模板"],["po-new","新建采购"],["po-hist","历史采购单"],["po-tpl","采购模板"],["req-warn","申购预警表"],["po-forecast","预估订货"],["po-bid","招投标"],["po-contract","合同管理"],["sup","供应商"]]],
 ["定价管理",[["price-new","新建定价"],["price-quote","供应商报价"],["price-cur","当前价格"],["price-hist","历史定价"],["price-tpl","定价模板"],["price-table","原料供应商定价表"]]],
 ["连锁物流单据",[["chain-transfer","门店调拨"],["chain-check","门店调拨(验货)"],["chain-return","调拨退货(验货)"]]],
 ["库存管理",[["list","原料库存"],["inv-opening","期初入库"],["buy","采购入库"],["inv-comp-tax","综合入库(扣税)"],["transfer","部门领料"],["count","库存盘点"],["inv-comp","综合入库"],["inv-move","移库单"],["inv-dept-transfer","部门调拨"],["inv-po-return","采购退货"],["inv-dept-return","部门退料"],["inv-sale-out","销售出库"],["inv-ext-sale","外销单"],["inv-sale-return","销售退货"],["loss","原料报损"],["inv-semi-in","半成品入库"],["inv-semi","半成品加工"],["inv-multi","一对多加工"],["inv-multi-tpl","一对多加工模板"],["inv-other-out","其它出库"],["inv-other-in","其它入库"],["inv-close-out","交账补出库"],["inv-spot","抽盘单"],["inv-sup-check","供应商验货单据"],["inv-sale-import","销售单据导入"],["inv-outsource","委外加工"],["inv-pick","分拣配送"],["inv-trace","溯源承诺书"],["inv-qc","质检抽检"],["cost","成本卡"],["ledger","出入库流水"]]],
 ["账务管理",[["acct-period","会计期核算"],["acct-close","月结"],["acct-reopen","反月结"],["acct-opening","期初台账调整表"],["acct-count-price","盘点单价调整"],["acct-invoice","发票管理"],["acct-aging","账龄分析"],["settle","对账月结"]]],
 ["库存报表",STK_REP_MAIN.filter(function(x){
   return /库存|进销存|盘点|抽盘|警戒|预警|临期|批次|收发存|理论库存|重点原料|原料明细|区间明细/.test(x)
    &&!/成本|供应商|价格|定价|采购警戒/.test(x)}).map(function(x){return ["rep:"+x,x]})],
 ["出入库报表",STK_REP_MAIN.filter(function(x){
   return /入库|出库|领料|损耗|报损|损益|退货|调拨|外销|收料|单据明细/.test(x)
    &&!/进销存|成本|抽盘/.test(x)}).map(function(x){return ["rep:"+x,x]})],
 ["成本采购报表",STK_REP_MAIN.filter(function(x){
   return /成本|毛利|采购|供应商|对账|定价|价格|加工分析|消耗排行|月结/.test(x)})
   .map(function(x){return ["rep:"+x,x]})],
 ["报表分析",STK_REP_MAIN.filter(function(x){
   return !(/库存|进销存|盘点|抽盘|警戒|预警|临期|批次|收发存|理论库存|重点原料|原料明细|区间明细/.test(x)
    &&!/成本|供应商|价格|定价/.test(x))
    &&!(/入库|出库|领料|损耗|报损|损益|退货|调拨|外销|收料|单据明细/.test(x)
    &&!/进销存|成本/.test(x))
    &&!/成本|毛利|采购|供应商|对账|定价|价格|加工分析|消耗排行|月结/.test(x)})
   .map(function(x){return ["rep:"+x,x]})],
 ["连锁报表分析",STK_REP_CHAIN.map(function(x){return ["crep:"+x,x]})],
 ["报销管理",[["exp-set","报销设置"],["exp-types","费用类型"],["exp-list","报销单"],["exp-audit","报销单审核"],["exp-petty","备用金充值"],["exp-detail","报销明细表"]]],
 ["商城",[["mall-stores","商城门店"],["mall-groups","商城门店分组"],["mall-imgs","供应商商城首页图片"]]]];
window.stockCatNow=function(){
 for(var i=0;i<STOCK_CATS.length;i++)
  if(STOCK_CATS[i][1].some(function(x){return x[0]===stockTab}))
   return STOCK_CATS[i][0];
 return ""};
window._gapPlace=function(){
 var v=document.getElementById("view");if(!v)return;
 var rail=v.querySelector(".fold-rail,.cat-rail,.res-menu-tabs");
 var catMap={store:{"gapPanel-cfg":"营业规则","gapPanel-cert":"营业规则",
   "gapPanel-area":"菜品设置","gap2Panel-must":"点餐设置",
   "gap2Panel-mode":"营业规则","gapPanel-autoclear":"营业规则","gap2Panel-fixed":"菜品设置",
   "gap3Panel-swap":"菜品设置","gap3Panel-push":"菜品设置"},
  members:{"gap2Panel-card":"等级权益","gap3Panel-stored":"日常办理"},
  marketing:{"gap2Panel-code":"活动管理","gap3Panel-promo":"推广触达"},
  stock:{"gapPanel-qc":"库存管理","gapPanel-sup":"采购管理",
   "gapPanel-reorder":"采购管理","gap2Panel-cold":"库存管理",
   "gap3Panel-fresh":"库存管理","gap3Panel-report":"报表分析",
   "opsPanel-prep":"库存管理"},
  devices:{"gap3Panel-nfc":"收银设备","gap3Panel-tag":"收银设备"},
  service:{"gap3Panel-review":"客服入口","opsPanel-complaint":"客诉处理"},
  group:{"gapPanel-patrol":"门店管理","opsPanel-rectify":"门店管理",
   "opsPanel-site":"门店管理","gap3Panel-stall":"门店管理"},
  system:{"gap2Panel-reason":"系统维护","gap2Panel-round":"支付设置"},
  people:{"gapPanel-piece":"提成工资","opsPanel-shift":"排班考勤",
   "opsPanel-train":"员工档案","opsPanel-meeting":"操作记录"},
  finance:{"gapPanel-cashin":"资金往来","gapPanel-fin":"资金往来",
   "opsPanel-kpi":"成本分析","gap3Panel-voucher":"资金往来"}};
 var sel=(window._foldCatSel||{})[view];
 var cats=(typeof FOLD_CATEGORIES!=="undefined"&&FOLD_CATEGORIES[view])||null;
 if(!sel&&rail&&cats&&cats.length&&view==="store")sel=cats[0][0];
 v.querySelectorAll('[id^="gapPanel-"],[id^="gap2Panel-"],[id^="gap3Panel-"],[id^="opsPanel-"]')
  .forEach(function(el){
   if(rail&&el.parentElement===v)el.style.marginLeft="240px";
   var m=(catMap[view]||{})[el.id];
   if(m){el.setAttribute("data-foldcat",m);
    var _nopSel=(window._nopSel||{})[view];
    el.style.display=(_nopSel===el.id||(view==="people"&&sel===m))?"":"none"}
   else if(rail)el.style.display=(window._nopSel||{})[view]===el.id?"":"none"});
 /* 通用漏卡过滤:顶层卡/横幅/cols包装不属当前分类一律隐藏 */
 if(rail&&sel&&cats){
  Array.prototype.forEach.call(v.children,function(el){
   if(el.classList.contains("fold-bar")||el.classList.contains("fold-rail")||el.classList.contains("hero")||el.classList.contains("tabs")||el.classList.contains("res-menu-tabs")||el.classList.contains("sec-title")||el.classList.contains("module-grid")||el.classList.contains("mod-layout")||el.classList.contains("biz-layout")||el.classList.contains("finance-full"))return;
   if(el.classList.contains("fold-card"))return;
   if(el.classList.contains("blurred"))return;/* boss 模糊预览整块，内卡各自按分类显隐 */
   if(el.querySelector&&el.querySelector(".fold-card"))return;
   if(el.id==="memberRecharge")return;/* 储值卡只跟储值页，不按标题归大类置顶 */
   if(el.id&&el.id.indexOf("repSec-")===0)return;
   var m=el.getAttribute&&el.getAttribute("data-foldcat");
   if(!m){
    var title=((el.querySelector(".sec-title,.fold-head,h1,h2,h3")||{}).textContent||el.textContent||"").trim().slice(0,60);
    for(var i=0;i<cats.length;i++){try{if(new RegExp(cats[i][1]).test(title)){m=cats[i][0];break}}catch(e){}}
    if(m)el.setAttribute("data-foldcat",m)}
   if(m)el.style.display=(sel===m)?"":"none"})}};
function stockJump(){return catRailHtml("stock",isSimpleStock()?STOCK_CATS_SIMPLE:STOCK_CATS,stockTab==="report"?(window._stkRepSet==="chain"?"crep:":"rep:")+(repSubByCat.stock||"库存总览"):stockTab,"stock-tab")}
/* ---------- 库存综合结构（菜么么+客如云+奥琦玮综合，黑金自有样子） ---------- */
function stk2Ensure(){
 if(!S.stk2)S.stk2={};
 var d={reqs:[],reqTpls:[],poTpls:[],prices:[],priceTpls:[],docs:[],
  expenses:[],expTypes:["房租","水电","人工","维修","办公","差旅","其他"],
  expSet:{approver:"",limit:0},petty:0,pettyLog:[],mallStores:[],
  mallGroups:["默认分组"],mallImgs:[],sellers:[],countTpls:[],
  replace:[],fixed:[],deletedDocs:[],bids:[],contracts:[],invoices:[],
  qc:[],trace:[],pick:[],outsource:[],multiTpls:[]};
 Object.keys(d).forEach(function(k){if(S.stk2[k]==null)S.stk2[k]=d[k]});
 return S.stk2}
function stk2ItemOpts(sel){
 return S.inventory.filter(function(i){return i.enabled!==false})
  .map(function(i){return "<option"+(i.name===sel?" selected":"")+">"
   +esc(i.name)+"</option>"}).join("")}
function stk2RowHtml(x){
 x=x||{};var inv=invByName(x.name)||{};
 return '<div class="cc-row stk2-row" style="grid-template-columns:minmax(140px,1.4fr) 110px 110px 34px">'
  +'<select class="s2-name" aria-label="原料" onchange="stk2RowPick(this)">'+stk2ItemOpts(x.name)+"</select>"
  +'<input class="s2-qty" type="number" step="0.1" min="0" aria-label="数量" value="'+(x.qty||1)+'">'
  +'<input class="s2-price" type="number" step="0.01" min="0" aria-label="单价" value="'
  +(x.price!=null?x.price:(inv.cost||0))+'">'
  +'<button class="mini red" data-act="stk2-row-del" aria-label="删行">✕</button></div>'}
function stk2RowsHtml(items){
 return '<div class="cc-row cc-head" style="grid-template-columns:minmax(140px,1.4fr) 110px 110px 34px">'
  +"<span>原料</span><span>数量</span><span>单价（元）</span><span></span></div>"
  +'<div class="stk2-rows">'
  +((items&&items.length)?items.map(stk2RowHtml).join(""):stk2RowHtml({}))
  +'</div><div class="row" style="margin-top:10px">'
  +'<button class="btn" data-act="stk2-row-add">＋ 添加原料</button></div>'}
function stk2RowPick(sel){var inv=invByName(sel.value);if(!inv)return;
 var row=sel.closest(".stk2-row");if(!row)return;
 var pr=row.querySelector(".s2-price");if(pr)pr.value=inv.cost||0}
function stk2ReadRows(scope){
 var out=[];
 (scope||document).querySelectorAll(".stk2-row").forEach(function(r){
  var nm=r.querySelector(".s2-name").value;
  var q=parseFloat(r.querySelector(".s2-qty").value)||0;
  var p=parseFloat(r.querySelector(".s2-price").value)||0;
  var inv=invByName(nm);
  if(inv&&q>0)out.push({name:nm,qty:q,unit:inv.unit,price:p})});
 return out}
var STK2_DOCS={
 "chain-transfer":{name:"门店调拨",dir:-1,extra:"store",extraLabel:"调入门店"},
 "chain-check":{name:"门店调拨(验货)",dir:1,extra:"store",extraLabel:"调出门店"},
 "chain-return":{name:"调拨退货(验货)",dir:-1,extra:"store",extraLabel:"退回门店"},
 "inv-opening":{name:"期初入库",dir:1},
 "inv-comp-tax":{name:"综合入库(扣税)",dir:1,tax:true,extra:"supplier",extraLabel:"供应商"},
 "inv-comp":{name:"综合入库",dir:1,extra:"supplier",extraLabel:"供应商"},
 "inv-move":{name:"移库单",dir:0,extra:"warehouse",extraLabel:"调入仓库"},
 "inv-dept-transfer":{name:"部门调拨",dir:0,extra:"dept",extraLabel:"调入部门"},
 "inv-po-return":{name:"采购退货",dir:-1,extra:"supplier",extraLabel:"供应商"},
 "inv-dept-return":{name:"部门退料",dir:1,extra:"dept",extraLabel:"退料部门"},
 "inv-sale-out":{name:"销售出库",dir:-1},
 "inv-ext-sale":{name:"外销单",dir:-1,extra:"seller",extraLabel:"外销人"},
 "inv-sale-return":{name:"销售退货",dir:1},
 "inv-semi-in":{name:"半成品入库",dir:1},
 "inv-other-out":{name:"其它出库",dir:-1},
 "inv-other-in":{name:"其它入库",dir:1},
 "inv-close-out":{name:"交账补出库",dir:-1},
 "inv-outsource":{name:"委外加工",dir:-1,extra:"supplier",extraLabel:"委外加工方"},
 "inv-sup-check":{name:"供应商验货单据",dir:1,extra:"supplier",extraLabel:"供应商"}};
function stk2ExtraOpts(kind){
 if(kind==="supplier")return S.suppliers.map(function(x){return x.name});
 if(kind==="dept")return S.stockDepts||[];
 if(kind==="warehouse")return S.warehouses||[];
 if(kind==="seller")return stk2Ensure().sellers.map(function(x){return x.name});
 if(kind==="store")return (S.storeAccounts||[]).map(function(x){
  return x.storeName||x.name}).filter(Boolean).concat(["其他门店"]);
 return []}
function stk2DocHtml(tab){
 var cfg=STK2_DOCS[tab],docs=stk2Ensure().docs.filter(function(d){
  return d.tab===tab});
 var h='<div class="card"><h3>'+cfg.name+'</h3>'
  +'<div class="mp-form">'
  +(cfg.extra?'<label class="f"><span>'+cfg.extraLabel+'</span><select id="s2-extra">'
   +stk2ExtraOpts(cfg.extra).map(function(x){
     return "<option>"+esc(x)+"</option>"}).join("")+"</select></label>":"")
  +(cfg.tax?'<label class="f"><span>扣税率%</span><input id="s2-tax" type="number" step="0.1" value="0"></label>':"")
  +'<label class="f"><span>备注</span><input id="s2-note"></label></div>'
  +stk2RowsHtml(window._stk2Pref&&window._stk2Pref.tab===tab
    ?window._stk2Pref.items:null)
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="stk2-doc-save" data-v="'+tab+'">保存并过账</button></div></div>';
 h+='<div class="card"><h3>'+cfg.name+'单据（'+docs.length+'）</h3>'
  +(docs.length?docs.map(function(d){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+"</b> "
     +esc(d.time)+" "+esc(d.extra||"")
     +'<div class="muted">'+d.items.map(function(x){
       return esc(x.name)+" ×"+x.qty+esc(x.unit||"")}).join("、")
     +" · "+money(d.total)+(d.note?" · "+esc(d.note):"")+"</div></div>"
     +'<button class="mini red" data-act="stk2-doc-del" data-id="'+d.id+'">删除回滚</button></div>'}).join("")
   :'<p class="muted">暂无单据</p>')+"</div>";
 return h}
function stk2TplHtml(tab,title,key,applyAct){
 var tpls=stk2Ensure()[key];
 return '<div class="card"><h3>新建'+title+'</h3>'
  +'<label class="f"><span>模板名</span><input id="s2-tpl-name"></label>'
  +stk2RowsHtml(null)
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-tpl-save" data-v="'+key+'">保存模板</button></div></div>'
  +'<div class="card"><h3>'+title+'（'+tpls.length+'）</h3>'
  +(tpls.length?tpls.map(function(t){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(t.name)+'</b>'
     +'<div class="muted">'+t.items.map(function(x){
       return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
     +'<button class="btn pri" data-act="'+applyAct+'" data-id="'+t.id+'">套用</button>'
     +'<button class="mini red" data-act="stk2-tpl-del" data-v="'+key+'" data-id="'+t.id+'">删除</button></div>'}).join("")
   :'<p class="muted">暂无模板</p>')+"</div>"}
function stk2ListHtml(title,rows,empty){
 return '<div class="card"><h3>'+title+"</h3>"
  +(rows||'<p class="muted">'+(empty||"暂无")+"</p>")+"</div>"}
function stk2Html(tab){
 stk2Ensure();var z=S.stk2;
 if(STK2_DOCS[tab])return stk2DocHtml(tab);
 if(tab==="req-new"||tab==="req-hist"||tab==="req-tpl"||tab==="req-warn"
  ||tab==="po-new"||tab==="po-hist"||tab==="po-tpl"||tab==="po-forecast"
  ||tab==="po-bid"||tab==="po-contract")return stk2PurchaseHtml(tab);
 if(tab.indexOf("price-")===0)return stk2PriceHtml(tab);
 if(tab.indexOf("acct-")===0)return stk2AcctHtml(tab);
 if(tab.indexOf("exp-")===0)return stk2ExpHtml(tab);
 if(tab.indexOf("mall-")===0)return stk2MallHtml(tab);
 if(tab==="inv-auto-out"){
  var rows=S.stockLedger.filter(function(x){return x.type==="售出扣减"})
   .slice(0,50).map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b> "
     +x.qty+esc(x.unit||"")+'<div class="muted">'+esc(x.time)+" "
     +esc(x.note||"")+"</div></div><b>"+money(Math.abs(x.amt||0))+"</b></div>"}).join("");
  return '<div class="card"><h3>自动扣库存</h3>'
   +'<p class="muted">已收拢到基础设置一处：档位、总开关、送单扣/结账扣、酒水绑定、扣减记录都在那里。</p>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stock-tab" data-v="set">去基础设置</button></div></div>'}
 if(tab==="inv-semi"){
  return '<div class="card"><h3>半成品加工</h3>'
   +'<div class="row"><button class="btn pri big" data-act="semi-open">＋ 新建半成品加工</button>'
   +'<button class="btn" data-act="stock-tab" data-v="inv-semi-in">半成品入库</button></div></div>'
   +stk2ListHtml("加工单据",z.docs.filter(function(d){
     return d.tab==="inv-semi-in"}).map(function(d){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+"</b> "
      +esc(d.time)+'<div class="muted">'+d.items.map(function(x){
        return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div></div>"}).join(""))}
 if(tab==="inv-multi"||tab==="inv-multi-tpl"){
  if(tab==="inv-multi-tpl")return stk2TplHtml(tab,"一对多加工模板","multiTpls","stk2-multi-apply");
  var pref=window._stk2Pref&&window._stk2Pref.tab==="inv-multi"
   ?window._stk2Pref:null;
  return '<div class="card"><h3>一对多加工</h3>'
   +'<div class="mp-form"><label class="f"><span>主原料</span><select id="s2-main">'
   +stk2ItemOpts(pref?pref.main:"")+'</select></label>'
   +'<label class="f"><span>主原料数量</span><input id="s2-main-qty" type="number" step="0.1" value="'
   +(pref?pref.mainQty||1:1)+'"></label></div><b>产出</b>'
   +stk2RowsHtml(pref?pref.items:null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-multi-save">保存加工（扣主原料、加产出）</button></div></div>'}
 if(tab==="inv-spot"){
  return '<div class="card"><h3>抽盘单</h3><b>抽盘原料与实盘数</b>'
   +stk2RowsHtml(null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-spot-save">保存抽盘（按实盘调整库存）</button></div></div>'
   +stk2ListHtml("抽盘记录",z.docs.filter(function(d){
     return d.tab==="inv-spot"}).map(function(d){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+"</b> "
      +esc(d.time)+'<div class="muted">'+esc(d.note||"")+"</div></div></div>"}).join(""))}
 if(tab==="inv-sup-check"){
  return '<div class="card"><h3>供应商验货单据</h3>'
   +'<label class="f"><span>供应商</span><select id="s2-extra">'
   +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
   +"</select></label><b>合格数量（合格入库）</b>"+stk2RowsHtml(null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-doc-save" data-v="inv-sup-check">验货合格入库</button></div></div>'}
 if(tab==="inv-sale-import"){
  return '<div class="card"><h3>销售单据导入</h3>'
   +'<p class="muted">文件每行：原料名,数量,单价。导入后按销售出库扣减库存。</p>'
   +'<label class="btn teal">选择 Excel/CSV 文件<input type="file" id="stk2-sale-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
   +'<label class="f" style="margin-top:14px"><span>或粘贴销售明细</span>'
   +'<textarea id="s2-sale-text" rows="6" placeholder="草鱼,2,18&#10;五花肉,5,12"></textarea></label>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-sale-import">导入并扣减</button></div></div>'}
 if(tab==="inv-pick"){
  var pend=z.reqs.filter(function(r){return r.status!=="已转采购"});
  return stk2ListHtml("分拣配送（待分拣申购 "+pend.length+" 单）",
   pend.map(function(r){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(r.no)+"</b> "
     +esc(r.dept||"")+'<div class="muted">'+r.items.map(function(x){
       return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
     +'<button class="btn pri" data-act="stk2-pick-done" data-id="'+r.id+'">分拣完成配送</button></div>'}).join(""),
   "暂无待分拣申购单")
   +stk2ListHtml("配送记录",z.pick.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
      +esc(x.time)+'<div class="muted">'+esc(x.dept||"")+" 已配送</div></div></div>"}).join(""))}
 if(tab==="inv-trace"){
  return '<div class="card"><h3>溯源承诺书</h3>'
   +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-tr-sup">'
   +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
   +'</select></label><label class="f"><span>原料</span><select id="s2-tr-item">'
   +stk2ItemOpts("")+'</select></label>'
   +'<label class="f"><span>承诺内容</span><input id="s2-tr-text" value="来源可溯、检疫合格、批次效期真实"></label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-trace-save">保存承诺书</button></div></div>'
   +stk2ListHtml("承诺书（扫码查看码）",z.trace.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.item)+"</b> "
      +esc(x.supplier)+'<div class="muted">'+esc(x.text)+" · 查看码 "
      +esc(x.code)+"</div></div></div>"}).join(""))}
 if(tab==="inv-qc"){
  return '<div class="card"><h3>质检抽检</h3>'
   +'<div class="mp-form"><label class="f"><span>原料</span><select id="s2-qc-item">'
   +stk2ItemOpts("")+'</select></label>'
   +'<label class="f"><span>抽检数量</span><input id="s2-qc-qty" type="number" step="0.1" value="1"></label>'
   +'<label class="f"><span>结果</span><select id="s2-qc-result"><option>合格</option><option>不合格退货</option><option>不合格报损</option></select></label>'
   +'<label class="f"><span>备注</span><input id="s2-qc-note"></label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-qc-save">保存抽检</button></div></div>'
   +stk2ListHtml("抽检记录",z.qc.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.item)+"</b> "
      +esc(x.result)+'<div class="muted">'+esc(x.time)+" 抽检 "+x.qty+" "
      +esc(x.note||"")+"</div></div></div>"}).join(""))}
 return '<div class="card"><h3>'+esc(tab)+'</h3><p class="muted">暂无内容</p></div>'}
function stk2PurchaseHtml(tab){
 var z=stk2Ensure();
 if(tab==="req-new"){
  var pref=window._stk2Pref&&window._stk2Pref.tab==="req-new"
   ?window._stk2Pref:null;
  return '<div class="card"><h3>新增申购单</h3>'
   +'<div class="mp-form"><label class="f"><span>申购部门</span><select id="s2-req-dept">'
   +(S.stockDepts||[]).map(function(d){return "<option>"+esc(d)+"</option>"}).join("")
   +'</select></label><label class="f"><span>期望到货</span><input id="s2-req-date" type="date" value="'+daysAgo(-1)+'"></label>'
   +'<label class="f"><span>备注</span><input id="s2-req-note"></label></div>'
   +stk2RowsHtml(pref?pref.items:null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-req-save">保存申购单</button></div></div>'}
 if(tab==="req-hist")return stk2ListHtml("历史申购单（"+z.reqs.length+"）",
  z.reqs.map(function(r){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(r.no)+"</b> "
    +esc(r.dept||"")+" "+esc(r.status)+'<div class="muted">'+esc(r.time)
    +" 期望 "+esc(r.date||"")+" · "+r.items.map(function(x){
      return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
    +(r.status!=="已转采购"
      ?'<button class="btn pri" data-act="stk2-req-to-po" data-id="'+r.id+'">转采购</button>':"")
    +'<button class="mini red" data-act="stk2-req-del" data-id="'+r.id+'">删除</button></div>'}).join(""));
 if(tab==="req-tpl")return stk2TplHtml(tab,"申购模板","reqTpls","stk2-req-apply");
 if(tab==="po-tpl")return stk2TplHtml(tab,"采购模板","poTpls","stk2-po-apply");
 if(tab==="po-new")return '<div class="card"><h3>新建采购</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-act="po-open">＋ 新建采购</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="req-hist">选择申购单</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="po-tpl">选择模板</button></div>'
  +'<p class="muted">新建采购里可带入申购单、添加原料、套用模板、填到货日期。</p></div>'
  +stk2PurchaseHtml("po-hist");
 if(tab==="po-hist")return stk2ListHtml("历史采购单（"+S.purchaseOrders.length+"）",
  S.purchaseOrders.map(function(p){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(p.no||p.id)+"</b> "
    +esc(p.supplier||"")+" "+esc(p.status||"")
    +'<div class="muted">'+esc(p.createdAt||"")
    +(p.arriveDate?" 到货 "+esc(p.arriveDate):"")+" · "
    +(p.items||[]).map(function(x){
      return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
    +((p.status==="待到货"||p.status==="部分到货")
      ?'<button class="btn pri" data-act="po-receive-open" data-id="'+p.id+'">到货入库</button>':"")
    +((p.status==="待到货"||p.status==="申请待审批")
      ?'<button class="btn" data-act="po-edit" data-id="'+p.id+'">修改</button>':"")
    +'<button class="btn" data-act="po-pay" data-id="'+p.id+'">'
    +(p.payStatus==="已付"?"已付":"付款")+"</button></div>"}).join(""));
 if(tab==="req-warn"||tab==="po-forecast"){
  var low=S.inventory.filter(function(i){
   return i.enabled!==false&&(i.qty||0)<=(i.warn||0)*2});
  var title=tab==="req-warn"?"申购预警表":"预估订货";
  return '<div class="card"><h3>'+title+"（"+low.length+" 项）</h3>"
   +(low.length?low.map(function(i){
     var sug=Math.max(1,Math.ceil((i.warn||0)*2-(i.qty||0)));
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+"</b>"
      +'<div class="muted">库存 '+i.qty+esc(i.unit||"")+" 安全 "+(i.warn||0)
      +" 建议申购 "+sug+esc(i.unit||"")+" · "+esc(i.supplier||"")+"</div></div>"
      +'<button class="btn pri" data-act="stk2-warn-req" data-id="'+esc(i.id)+'">生成申购</button></div>'}).join("")
    :'<p class="muted">暂无预警原料</p>')
   +(low.length?'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-warn-all">全部生成申购单</button></div>':"")
   +"</div>"}
 if(tab==="po-bid")return '<div class="card"><h3>招投标</h3>'
  +'<div class="mp-form"><label class="f"><span>招标原料</span><select id="s2-bid-item">'
  +stk2ItemOpts("")+'</select></label>'
  +'<label class="f"><span>数量</span><input id="s2-bid-qty" type="number" step="0.1" value="10"></label>'
  +'<label class="f"><span>投标供应商</span><select id="s2-bid-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>投标价</span><input id="s2-bid-price" type="number" step="0.01"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-bid-save">保存投标</button></div></div>'
  +stk2ListHtml("投标记录（最低价可中标定价）",z.bids.map(function(b){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(b.item)+"</b> "
     +esc(b.supplier)+'<div class="muted">'+esc(b.time)+" 数量 "+b.qty
     +" 投标价 "+money(b.price)+" "+esc(b.status||"")+"</div></div>"
     +'<button class="btn pri" data-act="stk2-bid-award" data-id="'+b.id+'">中标定价</button></div>'}).join(""));
 if(tab==="po-contract")return '<div class="card"><h3>合同管理</h3>'
  +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-ct-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>合同名</span><input id="s2-ct-name"></label>'
  +'<label class="f"><span>开始</span><input id="s2-ct-start" type="date" value="'+localToday()+'"></label>'
  +'<label class="f"><span>结束</span><input id="s2-ct-end" type="date"></label>'
  +'<label class="f"><span>金额</span><input id="s2-ct-amt" type="number" step="0.01"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-contract-save">保存合同</button></div></div>'
  +stk2ListHtml("合同（"+z.contracts.length+"）",z.contracts.map(function(c){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(c.name)+"</b> "
     +esc(c.supplier)+'<div class="muted">'+esc(c.start)+" 至 "+esc(c.end)
     +" · "+money(c.amount||0)+"</div></div>"
     +'<button class="mini red" data-act="stk2-contract-del" data-id="'+c.id+'">删除</button></div>'}).join(""));
 return ""}
function stk2PriceHtml(tab){
 var z=stk2Ensure();
 if(tab==="price-new"||tab==="price-quote"){
  var form='<div class="card"><h3>'+(tab==="price-new"?"新建定价":"供应商报价")+'</h3>'
   +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-pr-sup">'
   +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
   +'</select></label><label class="f"><span>原料</span><select id="s2-pr-item">'
   +stk2ItemOpts("")+'</select></label>'
   +'<label class="f"><span>'+(tab==="price-new"?"定价":"报价")+'</span><input id="s2-pr-price" type="number" step="0.01"></label>'
   +'<label class="f"><span>生效日期</span><input id="s2-pr-date" type="date" value="'+localToday()+'"></label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-price-save" data-v="'
   +(tab==="price-new"?"定价":"报价")+'">保存</button></div></div>';
  if(tab==="price-new")return form;
  var byItem={};z.prices.filter(function(x){return x.kind==="报价"})
   .forEach(function(x){(byItem[x.item]=byItem[x.item]||[]).push(x)});
  return form+stk2ListHtml("报价比价",Object.keys(byItem).map(function(k){
   var list=byItem[k].slice().sort(function(a,b){return a.price-b.price});
   return list.map(function(x,i){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(k)+"</b> "
     +esc(x.supplier)+(i===0?' <span class="badge b-free">最低</span>':"")
     +'<div class="muted">'+esc(x.date)+" 报价 "+money(x.price)+"</div></div>"
     +'<button class="btn pri" data-act="stk2-quote-adopt" data-id="'+x.id+'">采用定价</button></div>'}).join("")}).join(""))}
 if(tab==="price-cur")return '<div class="card"><h3>当前价格</h3>'
  +S.inventory.map(function(i){
   return '<div class="row" style="margin-top:8px;gap:8px"><b style="min-width:140px">'
    +esc(i.name)+'</b><span class="muted">'+esc(i.supplier||"")+"</span>"
    +'<input class="s2-cur-price" data-id="'+esc(i.id)+'" type="number" step="0.01" value="'
    +(i.cost||0)+'" style="width:130px"><span>'+esc(i.unit||"")+"</span></div>"}).join("")
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-price-cur-save">保存当前价格</button></div></div>';
 if(tab==="price-hist")return stk2ListHtml("历史定价（"+z.prices.length+"）",
  z.prices.map(function(x){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.item)+"</b> "
    +esc(x.supplier)+" "+esc(x.kind)+'<div class="muted">'+esc(x.date)
    +" "+money(x.price)+"</div></div></div>"}).join(""));
 if(tab==="price-tpl")return stk2TplHtml(tab,"定价模板","priceTpls","stk2-price-apply");
 if(tab==="price-table"){
  var sups=S.suppliers.map(function(x){return x.name});
  var rows=S.inventory.map(function(i){
   return "<tr><td>"+esc(i.name)+"</td><td>"+money(i.cost||0)+"</td>"
    +sups.map(function(sn){
      var p=z.prices.filter(function(x){
       return x.item===i.name&&x.supplier===sn})
       .sort(function(a,b){return String(b.date).localeCompare(String(a.date))})[0];
      return "<td>"+(p?money(p.price):"—")+"</td>"}).join("")+"</tr>"}).join("");
  return '<div class="card"><h3>原料供应商定价表</h3><div style="overflow-x:auto;overflow-y:hidden">'
   +'<table class="rep-table"><thead><tr><th>原料</th><th>当前价</th>'
   +sups.map(function(sn){return "<th>"+esc(sn)+"</th>"}).join("")
   +"</tr></thead><tbody>"+rows+"</tbody></table></div></div>"}
 return ""}
function stk2AcctHtml(tab){
 var z=stk2Ensure(),per=S.stockPeriod||{};
 if(tab==="acct-period"||tab==="acct-close"||tab==="acct-reopen"){
  var inA=S.stockLedger.filter(function(x){return /入库/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  var outA=S.stockLedger.filter(function(x){return /出库|领料|扣减/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  return '<div class="card"><h3>'
   +(tab==="acct-close"?"月结":tab==="acct-reopen"?"反月结":"会计期核算")+'</h3>'
   +'<div class="mp-row"><div class="mp-main"><b>当前会计期 '+esc(per.name||"")+"</b>"
   +'<div class="muted">'+esc(per.start||"")+" 至 "+esc(per.end||"")+" · "
   +(per.closed?"已结账锁定":"未结账")+"</div></div></div>"
   +'<div class="mp-row"><div class="mp-main">入库金额</div><b>'+money(inA)+"</b></div>"
   +'<div class="mp-row"><div class="mp-main">出库金额</div><b>'+money(outA)+"</b></div>"
   +'<div class="row" style="margin-top:14px;gap:8px">'
   +(per.closed
     ?'<button class="btn pri big" data-act="stk-period-reopen">反月结</button>'
     :'<button class="btn pri big" data-act="stk-period-close">月结</button>')
   +'<button class="btn big" data-act="stock-tab" data-v="set">会计期设置</button></div></div>'
   +stk2ListHtml("月结记录",(S.stockCloses||[]).map(function(c){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(c.period||c.month||"")+"</b>"
      +'<div class="muted">入库 '+money(c.inAmt||0)+" 出库 "+money(c.outAmt||0)
      +" 期末 "+money(c.endVal||0)+"</div></div></div>"}).join(""))}
 if(tab==="acct-opening"||tab==="acct-count-price"){
  var isOpen=tab==="acct-opening";
  return '<div class="card"><h3>'+(isOpen?"期初台账调整表":"盘点单价调整")+'</h3>'
   +S.inventory.map(function(i){
     return '<div class="row" style="margin-top:8px;gap:8px"><b style="min-width:140px">'
      +esc(i.name)+"</b>"
      +(isOpen?'<span>期初数量</span><input class="s2-open-qty" data-id="'+i.id
        +'" type="number" step="0.1" value="'+(i.qty||0)+'" style="width:110px">':"")
      +'<span>单价</span><input class="s2-open-price" data-id="'+i.id
      +'" type="number" step="0.01" value="'+(i.cost||0)+'" style="width:110px">'
      +"<span>"+esc(i.unit||"")+"</span></div>"}).join("")
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-acct-save" data-v="'+tab+'">保存调整</button></div></div>'}
 if(tab==="acct-invoice")return '<div class="card"><h3>发票管理</h3>'
  +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-inv-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>发票号</span><input id="s2-inv-no"></label>'
  +'<label class="f"><span>金额</span><input id="s2-inv-amt" type="number" step="0.01"></label>'
  +'<label class="f"><span>日期</span><input id="s2-inv-date" type="date" value="'+localToday()+'"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-invoice-save">保存发票</button></div></div>'
  +stk2ListHtml("发票（"+z.invoices.length+"）",z.invoices.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
     +esc(x.supplier)+'<div class="muted">'+esc(x.date)+" "+money(x.amount)
     +"</div></div><button class=\"mini red\" data-act=\"stk2-invoice-del\" data-id=\""
     +x.id+'">删除</button></div>'}).join(""));
 if(tab==="acct-aging"){
  var buckets={"0-30天":0,"31-60天":0,"61-90天":0,"90天以上":0};
  var rows=S.purchaseOrders.filter(function(p){
   return p.payStatus!=="已付"&&(p.status==="已到货"||p.status==="部分到货")})
   .map(function(p){
    var days=Math.max(0,Math.round((new Date(localToday())
     -new Date(String(p.createdAt||localToday()).slice(0,10)))/86400000));
    var amt=typeof poReceivedAmount==="function"?poReceivedAmount(p):0;
    var bk=days<=30?"0-30天":days<=60?"31-60天":days<=90?"61-90天":"90天以上";
    buckets[bk]+=amt;
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(p.no||p.id)+"</b> "
     +esc(p.supplier||"")+'<div class="muted">账龄 '+days+" 天 · "+bk
     +"</div></div><b>"+money(amt)+"</b></div>"});
  return stk2ListHtml("账龄分析",Object.keys(buckets).map(function(k){
    return '<div class="mp-row"><div class="mp-main"><b>'+k+"</b></div><b>"
     +money(buckets[k])+"</b></div>"}).join("")+rows.join(""),
   "暂无未付采购单")}
 return ""}
function stk2ExpHtml(tab){
 var z=stk2Ensure();
 if(tab==="exp-set")return '<div class="card"><h3>报销设置</h3>'
  +'<div class="mp-form"><label class="f"><span>审批人</span><input id="s2-exp-approver" value="'
  +esc(z.expSet.approver||"")+'"></label>'
  +'<label class="f"><span>单笔限额（0不限）</span><input id="s2-exp-limit" type="number" step="1" value="'
  +(z.expSet.limit||0)+'"></label></div>'
  +'<div class="mp-row"><div class="mp-main">备用金余额</div><b>'+money(z.petty)+"</b></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-exp-set-save">保存报销设置</button></div></div>';
 if(tab==="exp-types")return '<div class="card"><h3>费用类型</h3>'
  +z.expTypes.map(function(t,i){
    return '<div class="row" style="margin-top:8px;gap:8px"><input class="s2-exp-type" data-i="'+i
     +'" value="'+esc(t)+'" style="width:220px">'
     +'<button class="btn" data-act="stk2-exp-type-save" data-id="'+i+'">保存</button>'
     +'<button class="mini red" data-act="stk2-exp-type-del" data-id="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px;gap:8px"><input id="s2-exp-type-new" placeholder="新费用类型" style="width:220px">'
  +'<button class="btn pri" data-act="stk2-exp-type-add">＋ 新增类型</button></div></div>';
 if(tab==="exp-list")return '<div class="card"><h3>新建报销单</h3>'
  +'<div class="mp-form"><label class="f"><span>报销人</span><input id="s2-exp-who" value="'
  +esc(loginPersonName()||"")+'"></label>'
  +'<label class="f"><span>费用类型</span><select id="s2-exp-kind">'
  +z.expTypes.map(function(t){return "<option>"+esc(t)+"</option>"}).join("")
  +'</select></label><label class="f"><span>金额</span><input id="s2-exp-amt" type="number" step="0.01"></label>'
  +'<label class="f"><span>事由</span><input id="s2-exp-note"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-exp-save">提交报销单</button></div></div>'
  +stk2ExpList(z.expenses);
 if(tab==="exp-audit")return stk2ListHtml("报销单审核（待审 "
  +z.expenses.filter(function(x){return x.status==="待审核"}).length+"）",
  z.expenses.filter(function(x){return x.status==="待审核"}).map(function(x){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
    +esc(x.who)+" "+esc(x.kind)+'<div class="muted">'+esc(x.time)+" "
    +esc(x.note||"")+"</div></div><b>"+money(x.amount)+"</b>"
    +'<button class="btn pri" data-act="stk2-exp-approve" data-id="'+x.id+'">审核通过</button>'
    +'<button class="mini red" data-act="stk2-exp-reject" data-id="'+x.id+'">退回</button></div>'}).join(""),
  "暂无待审报销单");
 if(tab==="exp-petty")return '<div class="card"><h3>备用金充值</h3>'
  +'<div class="mp-row"><div class="mp-main">备用金余额</div><b>'+money(z.petty)+"</b></div>"
  +'<label class="f"><span>充值金额</span><input id="s2-petty-amt" type="number" step="0.01"></label>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-petty-save">充值</button></div></div>'
  +stk2ListHtml("备用金流水",z.pettyLog.map(function(x){
    return '<div class="mp-row"><div class="mp-main">'+esc(x.time)+" "+esc(x.note||"")
     +"</div><b>"+money(x.amount)+"</b></div>"}).join(""));
 if(tab==="exp-detail")return '<div class="card"><h3>报销明细表</h3>'
  +'<div class="row"><button class="btn" data-act="stk2-exp-export">导出 Excel</button></div></div>'
  +stk2ExpList(z.expenses);
 return ""}
function stk2ExpList(list){
 return stk2ListHtml("报销单（"+list.length+"）",list.map(function(x){
  return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
   +esc(x.who)+" "+esc(x.kind)+" "+esc(x.status)
   +'<div class="muted">'+esc(x.time)+" "+esc(x.note||"")+"</div></div><b>"
   +money(x.amount)+"</b></div>"}).join(""))}
function stk2MallHtml(tab){
 var z=stk2Ensure();
 if(tab==="mall-stores")return '<div class="card"><h3>商城门店</h3>'
  +'<div class="mp-form"><label class="f"><span>门店名</span><input id="s2-mall-name"></label>'
  +'<label class="f"><span>分组</span><select id="s2-mall-group">'
  +z.mallGroups.map(function(g){return "<option>"+esc(g)+"</option>"}).join("")
  +'</select></label><label class="f"><span>供应商</span><select id="s2-mall-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label></div><div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="stk2-mall-store-save">保存商城门店</button></div>'
  +'<p class="muted">本地设置已保存；商城真交易未接通。</p></div>'
  +stk2ListHtml("商城门店（"+z.mallStores.length+"）",z.mallStores.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
     +'<div class="muted">'+esc(x.group)+" · "+esc(x.supplier)+"</div></div>"
     +'<button class="mini red" data-act="stk2-mall-store-del" data-id="'+x.id+'">删除</button></div>'}).join(""));
 if(tab==="mall-groups")return '<div class="card"><h3>商城门店分组</h3>'
  +z.mallGroups.map(function(g,i){
    return '<div class="row" style="margin-top:8px;gap:8px"><input class="s2-mall-g" data-i="'+i
     +'" value="'+esc(g)+'" style="width:220px">'
     +'<button class="btn" data-act="stk2-mall-group-save" data-id="'+i+'">保存</button>'
     +'<button class="mini red" data-act="stk2-mall-group-del" data-id="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px;gap:8px"><input id="s2-mall-g-new" placeholder="新分组" style="width:220px">'
  +'<button class="btn pri" data-act="stk2-mall-group-add">＋ 新增分组</button></div></div>';
 if(tab==="mall-imgs")return '<div class="card"><h3>供应商商城首页图片</h3>'
  +'<div class="mp-form"><label class="f"><span>标题</span><input id="s2-mall-img-title"></label>'
  +'<label class="f"><span>供应商</span><select id="s2-mall-img-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label></div>'
  +'<label class="btn teal">上传图片<input type="file" id="stk2-mall-img-file" accept="image/*" style="display:none"></label>'
  +'<div id="s2-mall-img-prev" style="margin-top:12px"></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-mall-img-save">保存图片</button></div>'
  +'<p class="muted">本地保存；商城真交易未接通。</p></div>'
  +stk2ListHtml("首页图片（"+z.mallImgs.length+"）",z.mallImgs.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.title||"图片")+"</b>"
     +'<div class="muted">'+esc(x.supplier)+"</div>"
     +(x.img?'<img src="'+x.img+'" style="max-width:220px;border-radius:8px">':"")
     +'</div><button class="mini red" data-act="stk2-mall-img-del" data-id="'+x.id+'">删除</button></div>'}).join(""));
 return ""}
function stk2ApplyDoc(tab,items,extra,note,tax){
 var cfg=STK2_DOCS[tab]||{name:tab,dir:1};
 var total=items.reduce(function(a,x){return a+x.qty*x.price},0);
 if(tax)total=total*(1-tax/100);
 var doc={id:uid("sd"),tab:tab,name:cfg.name,
  no:"KC"+localToday().replace(/-/g,"")+String(stk2Ensure().docs.length+1).padStart(3,"0"),
  time:localToday()+" "+nowT(),extra:extra||"",note:note||"",
  items:items,total:Math.round(total*100)/100,dir:cfg.dir};
 items.forEach(function(x){
  var inv=invByName(x.name);if(!inv)return;
  var amt=cfg.dir*x.qty*x.price;
  if(cfg.dir>0)invAdd(inv,x.qty,x.price>0?x.price:(inv.cost||0),inv.expire);
  else if(cfg.dir<0)amt=-invConsume(inv,x.qty);
  else if(tab==="inv-move"&&extra){
   var fromWh=inv.warehouse||"后厨仓",mvAlloc=[],mvAmt=null,mvFrom="";
   if(fromWh!==extra){
    mvAmt=invMoveWh(inv,fromWh,extra,x.qty,{alloc:mvAlloc});
    if(mvAmt!=null)mvFrom=fromWh;
    else{var whs=S.warehouses.filter(function(w){
      return w!==extra&&invWhQty(inv,w)>=x.qty});
     if(whs.length){mvAlloc=[];
      mvAmt=invMoveWh(inv,whs[0],extra,x.qty,{alloc:mvAlloc});
      if(mvAmt!=null)mvFrom=whs[0]}}}
   if(mvAmt!=null){x.batchAlloc=mvAlloc;x.fromWh=mvFrom;
    x.toWh=extra;amt=mvAmt}
   inv.warehouse=extra}
  stockLedgerAdd(cfg.name,inv,cfg.dir*x.qty,
   (extra?extra+" ":"")+(note||""),Math.round(amt*100)/100,
   {no:doc.no,docId:doc.id,batchAlloc:x.batchAlloc})});
 stk2Ensure().docs.unshift(doc);return doc}
function stockLockedBlock(){
 if(typeof stockPeriodLocked==="function"&&stockPeriodLocked(localToday())){
  toast("会计期已结账锁定，不能改单据；先反月结");return true}
 return false}
function stk2Act(act,el,id){
 ensureStockCfg();var z=stk2Ensure();var v=el.getAttribute("data-v")||"";
 if(["stk2-doc-save","stk2-doc-del","stk2-multi-save","stk2-spot-save",
  "stk2-sale-import","stk2-qc-save","stk2-acct-save"].indexOf(act)>=0
  &&stockLockedBlock())return;
 function val(sel){var e=$(sel);return e?e.value.trim():""}
 function num(sel){return parseFloat(val(sel))||0}
 if(act==="stk2-row-add"){
  var rows=el.closest(".card").querySelector(".stk2-rows");
  rows.insertAdjacentHTML("beforeend",stk2RowHtml({}));return}
 if(act==="stk2-row-del"){el.closest(".stk2-row").remove();return}
 if(act==="stk2-doc-save"){
  var items=stk2ReadRows(el.closest(".card"));
  if(!items.length){toast("填原料和数量");return}
  var doc=stk2ApplyDoc(v,items,val("#s2-extra"),val("#s2-note"),num("#s2-tax"));
  window._stk2Pref=null;save();render();
  toast(doc.name+"已过账 "+doc.no+" "+money(doc.total));return}
 if(act==="stk2-doc-del"){
  var d=z.docs.filter(function(x){return x.id===id})[0];if(!d)return;
  var _mvBad=d.items.some(function(x){
   if(d.dir!==0||!x.batchAlloc||!x.fromWh)return false;
   var inv0=invByName(x.name);
   return !inv0||invUndoMoveWh(inv0,x.batchAlloc,
    x.toWh||d.extra,x.fromWh,{checkOnly:true})==null});
  if(_mvBad){toast("移入批次已被用掉，这张移库单删不了");return}
  d.items.forEach(function(x){var inv=invByName(x.name);if(!inv)return;
   if(d.dir>0)invConsume(inv,x.qty);
   else if(d.dir<0)invAdd(inv,x.qty,x.price>0?x.price:(inv.cost||0),inv.expire);
   else if(x.batchAlloc&&x.fromWh)
    invUndoMoveWh(inv,x.batchAlloc,x.toWh||d.extra,x.fromWh);
   stockLedgerAdd(d.name+"删除回滚",inv,-d.dir*x.qty,d.no,
    -d.dir*x.qty*x.price,{no:d.no,docId:d.id})});
  z.docs=z.docs.filter(function(x){return x.id!==id});
  z.deletedDocs.unshift({no:d.no,name:d.name,time:localToday()+" "+nowT(),
   total:d.total,by:loginPersonName()||""});
  save();render();toast("已删除回滚 "+d.no);return}
 if(act==="stk2-req-save"){
  var items2=stk2ReadRows(el.closest(".card"));
  if(!items2.length){toast("填申购原料和数量");return}
  z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(z.reqs.length+1).padStart(3,"0"),
   dept:val("#s2-req-dept"),date:val("#s2-req-date"),
   note:val("#s2-req-note"),items:items2,status:"待采购",
   time:localToday()+" "+nowT()});
  window._stk2Pref=null;save();stockTab="req-hist";render();
  toast("申购单已保存");return}
 if(act==="stk2-req-del"){z.reqs=z.reqs.filter(function(x){return x.id!==id});
  save();render();toast("申购单已删除");return}
 if(act==="stk2-req-to-po"){
  var r=z.reqs.filter(function(x){return x.id===id})[0];if(!r)return;
  poModal({items:r.items,reqId:r.id,arrive:r.date});return}
 if(act==="stk2-po-req"){
  var rid=val("#po-req-pick");
  var r2=z.reqs.filter(function(x){return x.id===rid})[0];
  if(!r2){toast("先选择申购单");return}
  closeModal();poModal({items:r2.items,reqId:r2.id,arrive:r2.date});return}
 if(act==="stk2-po-tpl"){
  var t=z.poTpls.filter(function(x){return x.id===val("#po-tpl-pick")})[0];
  if(!t){toast("先选择模板");return}
  closeModal();poModal({items:t.items});return}
 if(act==="stk2-tpl-save"){
  var name=val("#s2-tpl-name");if(!name){toast("填模板名");return}
  var items3=stk2ReadRows(el.closest(".card"));
  if(!items3.length){toast("填模板原料");return}
  if(!z[v])z[v]=[];
  z[v].unshift({id:uid("tp"),name:name,items:items3});
  save();render();toast("模板已保存");return}
 if(act==="stk2-tpl-del"){z[v]=z[v].filter(function(x){return x.id!==id});
  save();render();toast("模板已删除");return}
 if(act==="stk2-req-apply"){
  var t2=z.reqTpls.filter(function(x){return x.id===id})[0];if(!t2)return;
  window._stk2Pref={tab:"req-new",items:t2.items};
  stockTab="req-new";render();toast("已套用申购模板 "+t2.name);return}
 if(act==="stk2-po-apply"){
  var t3=z.poTpls.filter(function(x){return x.id===id})[0];if(!t3)return;
  poModal({items:t3.items});return}
 if(act==="stk2-price-apply"){
  var t4=z.priceTpls.filter(function(x){return x.id===id})[0];if(!t4)return;
  t4.items.forEach(function(x){var inv=invByName(x.name);
   if(inv&&x.price>0){inv.cost=x.price;
    z.prices.unshift({id:uid("pr"),item:x.name,supplier:inv.supplier||"",
     price:x.price,kind:"定价",date:localToday()})}});
  save();stockTab="price-cur";render();toast("定价模板已套用");return}
 if(act==="stk2-multi-apply"){
  var t5=(z.multiTpls||[]).filter(function(x){return x.id===id})[0];
  if(!t5)return;
  window._stk2Pref={tab:"inv-multi",items:t5.items,
   main:t5.items[0]?t5.items[0].name:"",mainQty:1};
  stockTab="inv-multi";render();toast("已套用一对多加工模板");return}
 if(act==="stk2-warn-req"||act==="stk2-warn-all"){
  var low=S.inventory.filter(function(i){
   return i.enabled!==false&&(i.qty||0)<=(i.warn||0)*2
    &&(act==="stk2-warn-all"||i.id===id)});
  var items4=low.map(function(i){
   return {name:i.name,qty:Math.max(1,Math.ceil((i.warn||0)*2-(i.qty||0))),
    unit:i.unit,price:i.cost||0}});
  if(!items4.length){toast("暂无预警原料");return}
  z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(z.reqs.length+1).padStart(3,"0"),
   dept:(S.stockDepts||[])[0]||"",date:daysAgo(-1),note:"申购预警生成",
   items:items4,status:"待采购",time:localToday()+" "+nowT()});
  save();stockTab="req-hist";render();
  toast("已生成申购单 "+items4.length+" 项");return}
 if(act==="stk2-bid-save"){
  if(!num("#s2-bid-price")){toast("填投标价");return}
  z.bids.unshift({id:uid("bd"),item:val("#s2-bid-item"),
   qty:num("#s2-bid-qty"),supplier:val("#s2-bid-sup"),
   price:num("#s2-bid-price"),status:"投标中",time:localToday()});
  save();render();toast("投标已保存");return}
 if(act==="stk2-bid-award"){
  var b=z.bids.filter(function(x){return x.id===id})[0];if(!b)return;
  b.status="已中标";var inv2=invByName(b.item);
  if(inv2){inv2.cost=b.price;inv2.supplier=b.supplier}
  z.prices.unshift({id:uid("pr"),item:b.item,supplier:b.supplier,
   price:b.price,kind:"定价",date:localToday()});
  save();render();toast("已中标定价 "+b.item+" "+money(b.price));return}
 if(act==="stk2-contract-save"){
  if(!val("#s2-ct-name")){toast("填合同名");return}
  z.contracts.unshift({id:uid("ct"),supplier:val("#s2-ct-sup"),
   name:val("#s2-ct-name"),start:val("#s2-ct-start"),
   end:val("#s2-ct-end"),amount:num("#s2-ct-amt")});
  save();render();toast("合同已保存");return}
 if(act==="stk2-contract-del"){
  z.contracts=z.contracts.filter(function(x){return x.id!==id});
  save();render();toast("合同已删除");return}
 if(act==="stk2-price-save"){
  if(!num("#s2-pr-price")){toast("填价格");return}
  var rec={id:uid("pr"),item:val("#s2-pr-item"),
   supplier:val("#s2-pr-sup"),price:num("#s2-pr-price"),kind:v,
   date:val("#s2-pr-date")||localToday()};
  z.prices.unshift(rec);
  if(v==="定价"){var inv3=invByName(rec.item);
   if(inv3){inv3.cost=rec.price;inv3.supplier=rec.supplier}}
  save();render();toast(v+"已保存 "+rec.item+" "+money(rec.price));return}
 if(act==="stk2-quote-adopt"){
  var q=z.prices.filter(function(x){return x.id===id})[0];if(!q)return;
  q.kind="定价";var inv4=invByName(q.item);
  if(inv4){inv4.cost=q.price;inv4.supplier=q.supplier}
  save();render();toast("已采用报价定价");return}
 if(act==="stk2-price-cur-save"){
  $$(".s2-cur-price").forEach(function(inp){
   var inv5=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   var p=parseFloat(inp.value)||0;
   if(inv5&&p!==inv5.cost){inv5.cost=p;
    z.prices.unshift({id:uid("pr"),item:inv5.name,
     supplier:inv5.supplier||"",price:p,kind:"定价",date:localToday()})}});
  save();render();toast("当前价格已保存");return}
 if(act==="stk2-acct-save"){
  $$(".s2-open-price").forEach(function(inp){
   var inv6=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(inv6)inv6.cost=parseFloat(inp.value)||0});
  if(v==="acct-opening")$$(".s2-open-qty").forEach(function(inp){
   var inv7=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(!inv7)return;var nq=parseFloat(inp.value)||0;
   if(nq!==inv7.qty){var diff=nq-inv7.qty;
    if(diff>0)invAdd(inv7,diff,inv7.cost||0,inv7.expire);
    else invConsume(inv7,-diff);
    stockLedgerAdd("期初台账调整",inv7,diff,"期初台账调整表",
     diff*(inv7.cost||0))}});
  save();render();toast("调整已保存");return}
 if(act==="stk2-invoice-save"){
  if(!val("#s2-inv-no")){toast("填发票号");return}
  z.invoices.unshift({id:uid("iv"),supplier:val("#s2-inv-sup"),
   no:val("#s2-inv-no"),amount:num("#s2-inv-amt"),
   date:val("#s2-inv-date")||localToday()});
  save();render();toast("发票已保存");return}
 if(act==="stk2-invoice-del"){
  z.invoices=z.invoices.filter(function(x){return x.id!==id});
  save();render();toast("发票已删除");return}
 if(act==="stk2-auto-save"){
  S.stockRules.autoDeduct=$("#s2-auto").checked;
  save();render();toast("销售自动出库设置已保存");return}
 if(act==="stk2-multi-save"){
  var main=invByName(val("#s2-main")),mq=num("#s2-main-qty");
  var outs=stk2ReadRows(el.closest(".card"));
  if(!main||!mq||!outs.length){toast("填主原料、数量和产出");return}
  var mainAmt=invConsume(main,mq);
  stockLedgerAdd("一对多加工出库",main,-mq,"一对多加工",-mainAmt);
  outs.forEach(function(x){var inv8=invByName(x.name);if(!inv8)return;
   invAdd(inv8,x.qty,x.price>0?x.price:(inv8.cost||0),inv8.expire);
   stockLedgerAdd("一对多加工入库",inv8,x.qty,"一对多加工",
    x.qty*x.price)});
  z.docs.unshift({id:uid("sd"),tab:"inv-multi",name:"一对多加工",
   no:"JG"+localToday().replace(/-/g,"")+String(z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:main.name,note:"主原料 "+mq,
   items:outs,total:outs.reduce(function(a,x){return a+x.qty*x.price},0),dir:1});
  window._stk2Pref=null;save();render();toast("一对多加工已过账");return}
 if(act==="stk2-spot-save"){
  var items5=stk2ReadRows(el.closest(".card"));
  if(!items5.length){toast("填抽盘原料和实盘数");return}
  var notes=[];
  items5.forEach(function(x){var inv9=invByName(x.name);if(!inv9)return;
   var diff=Math.round((x.qty-(inv9.qty||0))*100)/100;
   if(diff>0)invAdd(inv9,diff,inv9.cost||0,inv9.expire);
   else if(diff<0)invConsume(inv9,-diff);
   notes.push(x.name+" 实盘"+x.qty+" 差"+diff);
   stockLedgerAdd("抽盘调整",inv9,diff,"抽盘单",diff*(inv9.cost||0))});
  z.docs.unshift({id:uid("sd"),tab:"inv-spot",name:"抽盘单",
   no:"CP"+localToday().replace(/-/g,"")+String(z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:"",note:notes.join("、"),
   items:items5,total:0,dir:0});
  save();render();toast("抽盘已保存，库存已调整");return}
 if(act==="stk2-sale-import"){
  var lines=val("#s2-sale-text").split(/\n/).map(function(l){
   return l.split(/[,，\t]/)}).filter(function(c){return c.length>=2});
  var items6=[];
  lines.forEach(function(c){var inv10=invByName((c[0]||"").trim());
   var q=parseFloat(c[1])||0;
   if(inv10&&q>0)items6.push({name:inv10.name,qty:q,unit:inv10.unit,
    price:parseFloat(c[2])||inv10.cost||0})});
  if(!items6.length){toast("没有可导入的销售明细（原料名要和库存一致）");return}
  var doc2=stk2ApplyDoc("inv-sale-out",items6,"","销售单据导入",0);
  save();render();toast("销售单据已导入扣减 "+items6.length+" 项 "+doc2.no);return}
 if(act==="stk2-pick-done"){
  var r3=z.reqs.filter(function(x){return x.id===id})[0];if(!r3)return;
  r3.status="已分拣配送";
  z.pick.unshift({no:r3.no,dept:r3.dept,time:localToday()+" "+nowT()});
  save();render();toast("分拣完成，已配送 "+r3.no);return}
 if(act==="stk2-trace-save"){
  z.trace.unshift({id:uid("tr"),supplier:val("#s2-tr-sup"),
   item:val("#s2-tr-item"),text:val("#s2-tr-text"),
   code:"TRACE-"+uid("").slice(0,8).toUpperCase(),time:localToday()});
  save();render();toast("溯源承诺书已保存");return}
 if(act==="stk2-qc-save"){
  var inv11=invByName(val("#s2-qc-item")),qq=num("#s2-qc-qty");
  var res=val("#s2-qc-result");
  if(inv11&&res!=="合格"&&qq>0){
   var qcAmt=invConsume(inv11,qq);
   stockLedgerAdd(res,inv11,-qq,val("#s2-qc-note"),-qcAmt)}
  z.qc.unshift({id:uid("qc"),item:val("#s2-qc-item"),qty:qq,
   result:res,note:val("#s2-qc-note"),time:localToday()+" "+nowT()});
  save();render();toast("质检抽检已保存："+res);return}
 if(act==="stk2-exp-set-save"){
  z.expSet={approver:val("#s2-exp-approver"),limit:num("#s2-exp-limit")};
  save();render();toast("报销设置已保存");return}
 if(act==="stk2-exp-type-add"){
  if(!val("#s2-exp-type-new")){toast("填费用类型");return}
  z.expTypes.push(val("#s2-exp-type-new"));save();render();return}
 if(act==="stk2-exp-type-save"){
  var inp=document.querySelector('.s2-exp-type[data-i="'+id+'"]');
  if(inp&&inp.value.trim())z.expTypes[+id]=inp.value.trim();
  save();render();toast("费用类型已保存");return}
 if(act==="stk2-exp-type-del"){z.expTypes.splice(+id,1);
  save();render();return}
 if(act==="stk2-exp-save"){
  if(!num("#s2-exp-amt")){toast("填报销金额");return}
  if(z.expSet.limit>0&&num("#s2-exp-amt")>z.expSet.limit){
   toast("超过单笔限额 "+money(z.expSet.limit));return}
  z.expenses.unshift({id:uid("ex"),
   no:"BX"+localToday().replace(/-/g,"")+String(z.expenses.length+1).padStart(3,"0"),
   who:val("#s2-exp-who"),kind:val("#s2-exp-kind"),
   amount:num("#s2-exp-amt"),note:val("#s2-exp-note"),
   status:"待审核",time:localToday()+" "+nowT()});
  save();render();toast("报销单已提交待审核");return}
 if(act==="stk2-exp-approve"||act==="stk2-exp-reject"){
  var e2=z.expenses.filter(function(x){return x.id===id})[0];if(!e2)return;
  if(act==="stk2-exp-approve"){
   if(z.petty<e2.amount){toast("备用金不足，先充值");return}
   z.petty=Math.round((z.petty-e2.amount)*100)/100;
   z.pettyLog.unshift({time:localToday()+" "+nowT(),
    note:"报销 "+e2.no,amount:-e2.amount});
   e2.status="已审核已付"}
  else e2.status="已退回";
  save();render();toast("报销单 "+e2.status);return}
 if(act==="stk2-petty-save"){
  if(!num("#s2-petty-amt")){toast("填充值金额");return}
  z.petty=Math.round((z.petty+num("#s2-petty-amt"))*100)/100;
  z.pettyLog.unshift({time:localToday()+" "+nowT(),note:"备用金充值",
   amount:num("#s2-petty-amt")});
  save();render();toast("备用金已充值，余额 "+money(z.petty));return}
 if(act==="stk2-exp-export"){
  var rows=[["报销单号","报销人","费用类型","金额","状态","时间","事由"]]
   .concat(z.expenses.map(function(x){
    return [x.no,x.who,x.kind,x.amount,x.status,x.time,x.note||""]}));
  impDownloadXlsx(rows,"报销明细表.xlsx");toast("报销明细已导出");return}
 if(act==="stk2-mall-store-save"){
  if(!val("#s2-mall-name")){toast("填商城门店名");return}
  z.mallStores.unshift({id:uid("ms"),name:val("#s2-mall-name"),
   group:val("#s2-mall-group"),supplier:val("#s2-mall-sup")});
  save();render();toast("商城门店已保存（本地）");return}
 if(act==="stk2-mall-store-del"){
  z.mallStores=z.mallStores.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-mall-group-add"){
  if(!val("#s2-mall-g-new")){toast("填分组名");return}
  z.mallGroups.push(val("#s2-mall-g-new"));save();render();return}
 if(act==="stk2-mall-group-save"){
  var gi=document.querySelector('.s2-mall-g[data-i="'+id+'"]');
  if(gi&&gi.value.trim())z.mallGroups[+id]=gi.value.trim();
  save();render();toast("分组已保存");return}
 if(act==="stk2-mall-group-del"){z.mallGroups.splice(+id,1);
  save();render();return}
 if(act==="stk2-mall-img-save"){
  if(!window._stk2MallImg){toast("先上传图片");return}
  z.mallImgs.unshift({id:uid("mi"),title:val("#s2-mall-img-title"),
   supplier:val("#s2-mall-img-sup"),img:window._stk2MallImg});
  window._stk2MallImg=null;save();render();
  toast("首页图片已保存（本地）");return}
 if(act==="stk2-mall-img-del"){
  z.mallImgs=z.mallImgs.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-seller-add"){
  if(!val("#s2-seller-name")){toast("填外销人名");return}
  z.sellers.unshift({id:uid("se"),name:val("#s2-seller-name"),
   phone:val("#s2-seller-phone")});
  save();render();toast("外销人已保存");return}
 if(act==="stk2-seller-del"){
  z.sellers=z.sellers.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-replace-save"){
  if(!val("#s2-rep-from")||!val("#s2-rep-to")){toast("选原原料和替换原料");return}
  z.replace.unshift({id:uid("rp"),from:val("#s2-rep-from"),
   to:val("#s2-rep-to"),rate:num("#s2-rep-rate")||1});
  save();render();toast("替换方案已保存");return}
 if(act==="stk2-replace-apply"){
  var rp=z.replace.filter(function(x){return x.id===id})[0];if(!rp)return;
  var n=0;
  S.dishes.forEach(function(d){
   if(d.costCard&&d.costCard.items)d.costCard.items.forEach(function(x){
    if(x.name===rp.from){x.name=rp.to;x.invId="";
     x.qty=Math.round((x.qty||0)*rp.rate*1000)/1000;n++}})});
  save();render();toast("已替换成本卡原料 "+n+" 处");return}
 if(act==="stk2-replace-del"){
  z.replace=z.replace.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-count-tpl-apply"){
  stockTab="count";render();toast("已套用盘点单模板，去盘点");return}
}
function stkSetExtraHtml(){
 var z=stk2Ensure();
 var low=S.inventory.filter(function(i){return (i.qty||0)<=(i.warn||0)}).length;
 var h='<div class="card" id="stkWork"><h3>工作台</h3>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+S.inventory.length+' 种</div><div class="l">原料种类</div></div>'
  +'<div><div class="v">'+low+' 项</div><div class="l">低库存</div></div>'
  +'<div><div class="v">'+z.reqs.filter(function(r){
    return r.status==="待采购"}).length+' 单</div><div class="l">待采购申购</div></div>'
  +'<div><div class="v">'+S.purchaseOrders.filter(function(p){
    return p.status==="待到货"}).length+' 单</div><div class="l">待到货采购</div></div></div>'
  +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
  +'<button class="btn pri" data-act="stock-tab" data-v="req-new">新增申购单</button>'
  +'<button class="btn pri" data-act="po-open">新建采购</button>'
  +'<button class="btn" data-act="stock-tab" data-v="buy">采购入库</button>'
  +'<button class="btn" data-act="stock-tab" data-v="count">库存盘点</button>'
  +'<button class="btn" data-act="stock-tab" data-v="rep:库存总览">库存报表</button>'
  +"</div></div>";
 var cc=S.dishes.filter(function(d){return costCardOf(d).has}).length;
 h+='<div class="card" id="stkCostMgmt"><h3>成本卡管理</h3>'
  +'<div class="mp-row"><div class="mp-main">已设成本卡菜品</div><b>'
  +cc+" / "+S.dishes.length+' 道</b></div>'
  +'<div class="row" style="margin-top:12px;gap:8px">'
  +'<button class="btn pri big" data-act="stock-tab" data-v="cost">打开成本卡</button>'
  +'<button class="btn" data-act="cc-export">导出成本卡 Excel</button></div></div>';
 h+='<div class="card" id="stkSellers"><h3>外销人管理</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<input id="s2-seller-name" placeholder="外销人名" style="width:200px">'
  +'<input id="s2-seller-phone" placeholder="电话" style="width:180px">'
  +'<button class="btn pri" data-act="stk2-seller-add">＋ 新增外销人</button></div>'
  +z.sellers.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
     +'<div class="muted">'+esc(maskPhone(x.phone||""))+"</div></div>"
     +'<button class="mini red" data-act="stk2-seller-del" data-id="'+x.id+'">删除</button></div>'}).join("")
  +"</div>";
 h+='<div class="card" id="stkCountTpl"><h3>盘点单模板</h3>'
  +'<label class="f"><span>模板名</span><input id="s2-tpl-name"></label>'
  +stk2RowsHtml(null)
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-tpl-save" data-v="countTpls">保存盘点单模板</button></div>'
  +(z.countTpls||[]).map(function(t){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(t.name)+"</b>"
     +'<div class="muted">'+t.items.map(function(x){
       return esc(x.name)}).join("、")+"</div></div>"
     +'<button class="btn pri" data-act="stk2-count-tpl-apply" data-id="'+t.id+'">套用盘点</button>'
     +'<button class="mini red" data-act="stk2-tpl-del" data-v="countTpls" data-id="'+t.id+'">删除</button></div>'}).join("")
  +"</div>";
 h+='<div class="card" id="stkReplace"><h3>替换方案</h3>'
  +'<div class="mp-form"><label class="f"><span>原原料</span><select id="s2-rep-from">'
  +stk2ItemOpts("")+'</select></label>'
  +'<label class="f"><span>替换为</span><select id="s2-rep-to">'
  +stk2ItemOpts("")+'</select></label>'
  +'<label class="f"><span>换算比例</span><input id="s2-rep-rate" type="number" step="0.1" value="1"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-replace-save">保存替换方案</button></div>'
  +z.replace.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.from)
     +" → "+esc(x.to)+'</b><div class="muted">比例 '+x.rate+"</div></div>"
     +'<button class="btn pri" data-act="stk2-replace-apply" data-id="'+x.id+'">替换成本卡</button>'
     +'<button class="mini red" data-act="stk2-replace-del" data-id="'+x.id+'">删除</button></div>'}).join("")
  +"</div>";
 return h}
function stkRepSum(rows,idxs){
 return idxs.map(function(i){
  return rows.reduce(function(a,r){return a+(+r[i]||0)},0)})}
function stkRepExtra(sub,led,cur){
 stk2Ensure();var z=S.stk2;
 function invOf(n){return S.inventory.filter(function(i){return i.name===n})[0]}
 function ledRows(re){
  return led.filter(function(x){return re.test(x.type||"")})
   .map(function(x){return [x.time||"",x.type||"",x.name||"",
    Math.abs(x.qty||0),x.unit||"",Math.abs(x.amt||0),x.note||""]})}
 function ledTable(re){
  var rows=ledRows(re);
  return {cols:["时间","类型","原料","数量","单位","金额","备注"],rows:rows,
   total:["累计","","",stkRepSum(rows,[3])[0],"",stkRepSum(rows,[5])[0],""]}}
 function byItem(re){
  var m={};led.filter(function(x){return re.test(x.type||"")})
   .forEach(function(x){var k=x.name||"未命名";
    if(!m[k])m[k]={qty:0,amt:0,n:0};
    m[k].qty+=Math.abs(x.qty||0);m[k].amt+=Math.abs(x.amt||0);m[k].n++});
  return Object.keys(m).map(function(k){var inv=invOf(k);
   return [k,inv?inv.cat||"":"",inv?inv.unit||"":"",m[k].n,m[k].qty,m[k].amt]})
   .sort(function(a,b){return b[5]-a[5]})}
 function itemTable(re){
  var rows=byItem(re);
  return {cols:["原料","分类","单位","单次数","数量","金额"],rows:rows,
   total:["累计","","",stkRepSum(rows,[3])[0],stkRepSum(rows,[4])[0],
    stkRepSum(rows,[5])[0]]}}
 if(/部门进销存/.test(sub)||sub==="部门损益表"||sub==="部门入库汇总"){
  var depts=S.stockDepts||["后厨"];
  var rows=depts.map(function(d){
   var dl=led.filter(function(x){
    return String(x.note||"").indexOf(d)>=0||x.dept===d});
   var inn=dl.filter(function(x){return /入库|退料/.test(x.type||"")})
    .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
   var out=dl.filter(function(x){return /出库|领料|扣减/.test(x.type||"")})
    .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
   var loss=dl.filter(function(x){return /损耗|报损/.test(x.type||"")})
    .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
   return [d,dl.length,inn,out,loss,inn-out-loss]});
  return {cols:["部门","单据数","入库金额","出库金额","损耗金额","结余金额"],
   rows:rows,total:["累计",stkRepSum(rows,[1])[0],stkRepSum(rows,[2])[0],
    stkRepSum(rows,[3])[0],stkRepSum(rows,[4])[0],stkRepSum(rows,[5])[0]]}}
 if(sub==="固定资产一览表"){
  var rows=(z.fixed||[]).map(function(x){
   return [x.name||"",x.qty||0,x.amount||0,x.date||""]});
  if(!rows.length)rows=S.inventory.filter(function(i){
   return /餐具|耗材|设备/.test(i.cat||"")}).map(function(i){
   return [i.name,i.qty||0,(i.qty||0)*(i.cost||0),i.expire||""]});
  return {cols:["资产/原料","数量","金额","日期/效期"],rows:rows,
   total:["累计",stkRepSum(rows,[1])[0],stkRepSum(rows,[2])[0],""]}}
 if(sub==="收料汇总表"||sub==="供应商供货汇总表"
  ||sub==="供应商进货品项汇总表")return itemTable(/入库|验货/);
 if(sub==="供应商供货类别汇总表"){
  var m={};led.filter(function(x){return /入库/.test(x.type||"")})
   .forEach(function(x){var inv=invOf(x.name);
    var k=((inv&&inv.supplier)||"未记录供应商")+" / "+((inv&&inv.cat)||"其他");
    if(!m[k])m[k]={qty:0,amt:0,n:0};
    m[k].qty+=Math.abs(x.qty||0);m[k].amt+=Math.abs(x.amt||0);m[k].n++});
  var rows=Object.keys(m).map(function(k){
   return [k,m[k].n,m[k].qty,m[k].amt]});
  return {cols:["供应商 / 类别","单次数","数量","金额"],rows:rows,
   total:["累计",stkRepSum(rows,[1])[0],stkRepSum(rows,[2])[0],
    stkRepSum(rows,[3])[0]]}}
 if(sub==="单据明细表"||sub==="原料收发存明细表"
  ||sub==="原料区间明细表"||sub==="操作记录")return ledTable(/./);
 if(sub==="重点原料监控表"||sub==="原料采购警戒表"
  ||sub==="部门上下限警戒表"){
  var rows=S.inventory.filter(function(i){
   return (i.qty||0)<=(i.warn||0)*2||(i.maxQty&&(i.qty||0)>i.maxQty)})
   .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
    i.warn||0,i.maxQty||0,(i.qty||0)<=(i.warn||0)?"低于下限":"高于上限",
    i.supplier||""]});
  return {cols:["原料","分类","单位","当前库存","下限","上限","状态","供应商"],
   rows:rows,total:["累计","","",stkRepSum(rows,[3])[0],"","",
    rows.length+" 项预警",""]}}
 if(sub==="原料价格变动表"||sub==="原料定价变动表"){
  var rows=z.prices.map(function(x){
   return [x.date,x.item,x.supplier,x.kind,x.price]});
  return {cols:["日期","原料","供应商","类型","价格"],rows:rows,
   total:["累计","","","",rows.length+" 条"]}}
 if(sub==="原料明细表"||sub==="理论库存表"){
  var rows=S.inventory.map(function(i){
   return [i.name,i.cat||"",i.unit||"",i.qty||0,i.cost||0,
    (i.qty||0)*(i.cost||0),i.supplier||"",i.expire||""]})
   .sort(function(a,b){return b[5]-a[5]});
  return {cols:["原料","分类","单位","库存数量","成本价","库存金额","供应商","效期"],
   rows:rows,total:["累计","","",stkRepSum(rows,[3])[0],"",
    stkRepSum(rows,[5])[0],"",""]}}
 if(sub==="原料报损表")return itemTable(/损耗|报损|报废/);
 if(sub==="成本卡查看表"){
  var rows=S.dishes.map(function(d){var c=costCardCalc(d);
   return [d.name,d.cat||"",d.price||0,c.has?c.total:0,
    c.has?(d.price||0)-c.total:0,c.has?"已设":"未设"]});
  return {cols:["菜品","分类","售价","成本卡成本","毛利","成本卡"],rows:rows,
   total:["累计","",stkRepSum(rows,[2])[0],stkRepSum(rows,[3])[0],
    stkRepSum(rows,[4])[0],rows.filter(function(r){
     return r[5]==="已设"}).length+" 道已设"]}}
 if(sub==="门店成本分析表"||sub==="成本一览分析表"
  ||sub==="类别成本一览分析表"||sub==="菜品销售成本分析表"
  ||sub==="菜品利润测算表"){
  var ds=repDishAgg(cur);
  if(sub==="类别成本一览分析表"){
   var m2={};ds.forEach(function(d){var k=d.cat||"其他";
    if(!m2[k])m2[k]={qty:0,rev:0,cost:0};
    m2[k].qty+=d.qty;m2[k].rev+=d.rev;m2[k].cost+=d.cost});
   var rows=Object.keys(m2).map(function(k){
    return [k,m2[k].qty,m2[k].rev,m2[k].cost,m2[k].rev-m2[k].cost]});
   return {cols:["分类","销量","销售额","成本金额","毛利金额"],rows:rows,
    total:["累计",stkRepSum(rows,[1])[0],stkRepSum(rows,[2])[0],
     stkRepSum(rows,[3])[0],stkRepSum(rows,[4])[0]]}}
  var rows=ds.map(function(d){
   return [d.name,d.cat,d.qty,d.rev,d.cost,d.rev-d.cost,
    d.rev?(d.rev-d.cost)/d.rev*100:0]}).sort(function(a,b){return b[5]-a[5]});
  return {cols:["菜品","分类","销量","销售额","成本金额","毛利金额","毛利率"],
   rows:rows,total:["累计","",stkRepSum(rows,[2])[0],
    stkRepSum(rows,[3])[0],stkRepSum(rows,[4])[0],
    stkRepSum(rows,[5])[0],0]}}
 if(sub==="门店日成本分析(采销比)"){
  var rev=cur.reduce(function(a,b){return a+(b.paid||0)},0);
  var purch=led.filter(function(x){return /入库/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  var rows=[[repRangeLabel(),rev,purch,rev?purch/rev*100:0]];
  return {cols:["期间","销售额","采购入库金额","采销比"],rows:rows,
   total:["累计",rev,purch,rev?purch/rev*100:0]}}
 if(sub==="退货出库表")return ledTable(/退货/);
 if(sub==="库存盘点表"||sub==="抽盘统计表"||sub==="抽盘原料损益表"
  ||sub==="门店抽盘分析表")return ledTable(/盘点|抽盘/);
 if(sub==="外销单统计表"||sub==="外销统计汇总表"
  ||sub==="外销明细表")return ledTable(/外销/);
 if(sub==="单据删除历史表"){
  var rows=z.deletedDocs.map(function(x){
   return [x.time,x.no,x.name,x.total,x.by||""]});
  return {cols:["删除时间","单号","单据","金额","经办人"],rows:rows,
   total:["累计","","",stkRepSum(rows,[3])[0],""]}}
 if(sub==="原料损益表"){
  var rows=byItem(/损耗|报损|盘点|抽盘/);
  return {cols:["原料","分类","单位","单次数","损益数量","损益金额"],
   rows:rows,total:["累计","","",stkRepSum(rows,[3])[0],
    stkRepSum(rows,[4])[0],stkRepSum(rows,[5])[0]]}}
 if(sub==="供应商验货校验表")return ledTable(/验货/);
 if(sub==="供应商对账报表"){
  var m3={};S.purchaseOrders.forEach(function(p){
   var k=p.supplier||"未记录供应商";
   if(!m3[k])m3[k]={n:0,amt:0,paid:0};
   var a=typeof poReceivedAmount==="function"?poReceivedAmount(p):0;
   m3[k].n++;m3[k].amt+=a;m3[k].paid+=p.payAmt!=null?p.payAmt:(p.payStatus==="已付"?a:0)});
  var rows=Object.keys(m3).map(function(k){
   return [k,m3[k].n,m3[k].amt,m3[k].paid,m3[k].amt-m3[k].paid]});
  return {cols:["供应商","采购单数","采购金额","已付金额","未付金额"],
   rows:rows,total:["累计",stkRepSum(rows,[1])[0],
    stkRepSum(rows,[2])[0],stkRepSum(rows,[3])[0],
    stkRepSum(rows,[4])[0]]}}
 if(sub==="调拨出库表"||sub==="门店调拨表")return ledTable(/调拨/);
 if(sub==="门店退货表")return ledTable(/调拨退货|退货/);
 if(sub==="半成品加工分析表")return ledTable(/半成品|加工/);
 if(sub==="商品进销存汇总表"){
  var rows=S.inventory.filter(function(i){
   return /酒水|饮料|零售|商品/.test((i.cat||"")+(i.cat1||""))})
   .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
    i.cost||0,(i.qty||0)*(i.cost||0)]});
  return {cols:["商品","分类","单位","库存数量","成本价","库存金额"],
   rows:rows,total:["累计","","",stkRepSum(rows,[3])[0],"",
    stkRepSum(rows,[5])[0]]}}
 if(sub==="门店交易记录"){
  var rows=cur.map(function(b){
   return [b.date||"",b.id||"",b.label||"",b.method||"",b.paid||0]});
  return {cols:["日期","单号","桌台","支付方式","实收金额"],rows:rows,
   total:["累计","","","",stkRepSum(rows,[4])[0]]}}
 return {cols:["项目","数量","金额"],rows:[],total:["累计",0,0]}}
var STK2_TABS=["req-new","req-hist","req-tpl","req-warn","po-new","po-hist","po-tpl","po-forecast","po-bid","po-contract","price-new","price-quote","price-cur","price-hist","price-tpl","price-table","chain-transfer","chain-check","chain-return","inv-opening","inv-comp-tax","inv-comp","inv-move","inv-dept-transfer","inv-po-return","inv-dept-return","inv-sale-out","inv-ext-sale","inv-sale-return","inv-semi-in","inv-auto-out","inv-semi","inv-multi","inv-multi-tpl","inv-other-out","inv-other-in","inv-close-out","inv-spot","inv-sup-check","inv-sale-import","inv-outsource","inv-pick","inv-trace","inv-qc","acct-period","acct-close","acct-reopen","acct-opening","acct-count-price","acct-invoice","acct-aging","exp-set","exp-types","exp-list","exp-audit","exp-petty","exp-detail","mall-stores","mall-groups","mall-imgs"];
function vStock(){
 ensureStockCfg();
 var low=S.inventory.filter(function(i){return i.qty<=i.warn});
 var expiring=S.inventory.filter(function(i){
  return stockExpireDays(i)<=S.stockRules.expireDays});
 var totalVal=S.inventory.reduce(function(n,i){
  return n+i.qty*(i.cost||0)},0);
 var lossVal=S.inventory.reduce(function(n,i){
  return n+(i.loss||0)*(i.cost||0)},0);
 var pendingPO=S.purchaseOrders.filter(function(p){
  return p.status==="待到货"||p.status==="部分到货"});
 var unpaid=S.purchaseOrders.filter(function(p){
  return (p.status==="已到货"||p.status==="部分到货")
   &&p.payStatus!=="已付"})
  .reduce(function(n,p){return n+poReceivedAmount(p)},0);
 var ccSet=S.dishes.filter(function(d){return costCardOf(d).has}).length;
 var h=(["list","buy","transfer","count","cost","sup","loss","ledger","settle"].indexOf(stockTab)<0)?"":'<div class="hero hero-row" style="margin-bottom:14px">' 
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+S.inventory.length+' 种</div><div class="l">原料种类</div></div>'
  +'<div><div class="v">'+money(totalVal)+'</div><div class="l">库存总值</div></div>'
  +'<div><div class="v">'+low.length+' 项</div><div class="l">低库存预警</div></div>'
  +'<div><div class="v">'+expiring.length+' 项</div><div class="l">临期/过期</div></div>'
  +'<div><div class="v">'+pendingPO.length+' 单</div><div class="l">待到货采购</div></div>'
  +'<div><div class="v">'+ccSet+'/'+S.dishes.length+' 道</div><div class="l">已设成本卡</div></div>'
  +"</div>"
  +'<div class="row" style="margin-top:22px">'
  +'<button class="btn pri big" data-act="stk-sbi-open" style="font-size:19px;padding:16px 30px">＋ 新建入库单</button>'
  +'<button class="btn pri big" data-act="po-gen">一键生成补货单</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="cost" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">成本卡</button>'
  +'<button class="btn big" data-act="cnt-quick" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">一键盘点</button>'
  +'<button class="btn pri big" data-act="stk-sbi-open">批量快速入库</button>'
  +'<button class="btn big" data-act="stk-scan-go" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">扫码入库</button>'
  +'<button class="btn big" data-act="stock-export" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">导出库存表</button>'
  +"</div></div>";
 h+='<div class="mod-layout">'+stockJump()+'<div class="mod-main'+(stockTab==="set"?" stk-set-main":"")+'">'
  +openTabsHtml("stock",stockTab==="report"?(window._stkRepSet==="chain"?"crep:":"rep:")+(repSubByCat.stock||"库存总览"):stockTab,"stock-tab");
 if(stockTab==="flow"){
  var _flow=[["建原料分类","list","三级分类"],["期初库存","inv-opening","期初入库单"],
   ["采购入库","buy","建单 · 验收审核"],
   ["成本卡绑菜","cost","绑原料用量"],["自动扣库存","set","自动扣开关"],
   ["部门领料","transfer","领料出库"],["原料报损","loss","报废登记"],["盘点","count","实盘对齐"],
   ["库存报表","rep:库存总览","进销存 · 预警"]];
  h+='<div class="card"><div class="stk-flow">'
   +_flow.map(function(x,i){
     return (i?'<div class="stk-flow-arrow">→</div>':"")
      +'<button class="stk-flow-node" data-act="stock-tab" data-v="'+x[1]+'">'
      +'<span class="n">'+(i+1)+'</span><b>'+x[0]+"</b>"
      +(x[2]?"<span>"+x[2]+"</span>":"")+"</button>"}).join("")
   +"</div></div>";
 }
 if(STK2_TABS.indexOf(stockTab)>=0){h+=stk2Html(stockTab)}
 if(stockTab==="list"){
  var catVal={};S.inventory.forEach(function(i){
   invCatMigrate(i);
   catVal[i.cat1]=(catVal[i.cat1]||0)+i.qty*(i.cost||0)});
  var maxCat=Math.max(1,Math.max.apply(null,
   Object.keys(catVal).map(function(k){return catVal[k]}).concat([1])));
  h+='<div class="card"><h3>库存总览</h3>'
   +Object.keys(catVal).map(function(c){
     var n=S.inventory.filter(function(i){return i.cat1===c}).length;
     return '<div class="bar-row"><div class="bl">'+c+"（"+n+'种）</div>'
      +'<div class="bar" style="width:'
      +Math.max(3,Math.round(catVal[c]/maxCat*420))+'px"></div>'
      +"<b>"+money(catVal[c])+"</b></div>"}).join("")
   +(low.length?'<p class="muted" style="margin-top:12px"><b style="color:#c93b32">补货建议：</b>'
     +low.map(function(i){return esc(i.name)+" 补 "+Math.max(1,invSuggest(i))
       +esc(i.unit)+"（"+esc(i.supplier||"未设供应商")+"）"}).join("；")
     +"</p>":"")
   +(expiring.length?'<p class="muted"><b style="color:#c93b32">临期提醒：</b>'
     +expiring.map(function(i){var ed=stockExpireDays(i);
       return esc(i.name)+" "+i.qty+esc(i.unit)
        +(ed<0?" 已过期":" 剩"+ed+"天到期")}).join("；")+"</p>":"")
   +"</div>";
  var list=S.inventory.filter(function(i){
   invCatMigrate(i);
   if(stockCat!=="全部"&&i.cat1!==stockCat)return false;
   if(stockCat2!=="全部"&&i.cat2!==stockCat2)return false;
   if(stockCat3!=="全部"&&i.cat3!==stockCat3)return false;
   if(stockStatus==="低库存"&&i.qty>i.warn)return false;
   if(stockStatus==="已断货"&&i.qty>0)return false;
   if(stockStatus==="临期"&&stockExpireDays(i)>S.stockRules.expireDays)return false;
   if(stockStatus==="超储"&&!(i.maxQty>0&&i.qty>i.maxQty))return false;
   if(stockStatus==="正常"&&stockState(i)[0]!=="正常")return false;
   if(stockQ&&i.name.indexOf(stockQ)<0
    &&(i.supplier||"").indexOf(stockQ)<0
    &&(i.barcode||"").indexOf(stockQ)<0)return false;
   return true});
  h+='<div class="card" id="stkList" style="border:1.5px solid var(--primary)">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">原料库存</h3>'
   +'<span class="badge b-free">'+list.length+" / "+S.inventory.length+" 种</span>"
   +'<span class="grow"></span>'
   +'<input id="stk-q" placeholder="搜原料/供应商/条码" value="'+esc(stockQ)+'" style="width:200px">'
   +'<select id="stk-status" aria-label="库存状态">'
   +["全部","低库存","已断货","临期","超储","正常"].map(function(s){
     return "<option"+(stockStatus===s?" selected":"")+">"+s+"</option>"}).join("")
   +"</select>"
   +'<button class="btn pri" data-act="stock-filter">筛选</button>'
   +bulkBtn("stock")
   +'<button class="btn pri" data-act="stock-add-open">＋ 新增原料</button>'
   +'<button class="btn" data-act="opening-open">期初建账</button>'
   +'<button class="btn" data-act="stock-export">导出当前库存</button>'
   +'<button class="btn" data-act="ledger-export">导出出入库流水</button>'
   +'<button class="btn" data-act="stock-template">下载导入模板 CSV</button>'
   +'<button class="btn" data-act="stock-template-xlsx">下载导入模板 Excel</button>'
   +'<label class="btn teal">导入库存（Excel/CSV）'
   +'<input type="file" id="stock-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
   +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
   +'<input id="stk-scan" placeholder="扫码入库：扫条码或输原料名，回车直接入库" style="width:360px;font-size:18px;padding:12px">'
   +'<button class="btn pri big" data-act="stk-scan-in">扫码入库</button>'
   +'<button class="btn pri big" data-act="stk-sbi-open">批量快速入库</button></div>'
   +'<p class="muted">导入前预览 · 导出库存/流水</p>'
   +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
   +'<b>三级分类</b>'
   +'<select id="stk-cat1" aria-label="一级分类">'
   +'<option'+(stockCat==="全部"?" selected":"")+'>全部</option>'
   +stockCatOptions(1,null,null,stockCat)+"</select>"
   +'<select id="stk-cat2" aria-label="二级分类">'
   +'<option'+(stockCat2==="全部"?" selected":"")+'>全部</option>'
   +(stockCat==="全部"?"":stockCatOptions(2,stockCat,null,stockCat2))
   +"</select>"
   +'<select id="stk-cat3" aria-label="三级分类">'
   +'<option'+(stockCat3==="全部"?" selected":"")+'>全部</option>'
   +(stockCat==="全部"||stockCat2==="全部"?""
     :stockCatOptions(3,stockCat,stockCat2,stockCat3))
   +"</select>"
   +'<button class="btn pri" data-act="stock-cat-filter">按分类筛选</button>'
   +"</div>"
   +'<div class="promo-grid">'
   +(list.length?list.map(function(i){
     var st=stockState(i),ed=stockExpireDays(i),daily=invDailyUse(i);
     var days=daily>0?Math.floor(i.qty/daily):null;
     return '<div class="promo-card"><div class="row" style="align-items:flex-start">'
      +'<div class="grow"><b style="font-size:17px">'+esc(i.name)+"</b>"
      +'<div class="mp-meta"><span class="badge">'+esc(invCatPath(i))+"</span>"
      +'<span class="badge '+st[1]+'">'+st[0]+"</span>"
      +(i.maxQty>0&&i.qty>i.maxQty?'<span class="badge b-busy">超储</span>':"")
      +'<span class="badge">'+esc(i.warehouse||"后厨仓")+"</span>"
      +(i.location?'<span class="badge">'+esc(i.location)+"</span>":"")
      +"</div></div>"
      +'<div style="text-align:right"><b style="font-size:22px'
      +(i.qty<=i.warn?";color:#c93b32":"")+'">'+i.qty+"</b> "+esc(i.unit)
      +'<div class="muted">预警线 '+i.warn+"</div></div></div>"
      +'<p class="muted" style="margin:10px 0 0">成本 '+money(i.cost||0)
      +"/"+esc(i.unit)+" · 库存值 "+money(i.qty*(i.cost||0))
      +" · 累计损耗 "+(i.loss||0)+esc(i.unit)
      +(days!=null?" · 还能用约 "+days+" 天":"")
      +"<br>供应商："+esc(i.supplier||"未设置")
      +(i.buyUnit&&i.buyUnit!==i.unit?" · 采购单位 "+esc(i.buyUnit)
        +"（1"+esc(i.buyUnit)+"="+i.buyRate+esc(i.unit)+"）":"")
      +(i.barcode?"<br>条码："+esc(i.barcode):"")
      +(i.expire?"<br>最早到期 "+i.expire
        +(ed<0?"（已过期）":ed<=S.stockRules.expireDays?"（剩"+ed+"天）":""):"")
      +" · "+((i.batches||[]).length)+" 个批次"
      +(i.qty<=i.warn?"<br>建议补货 "+Math.max(1,invSuggest(i))+esc(i.unit):"")
      +"</p>"
      +'<div class="row" style="margin-top:12px">'
      +'<button class="btn pri" data-act="stock-move" data-kind="in" data-id="'+esc(i.id)+'">入库</button>'
      +'<button class="btn" data-act="stock-move" data-kind="out" data-id="'+esc(i.id)+'">出库</button>'
      +'<button class="btn" data-act="stock-move" data-kind="loss" data-id="'+esc(i.id)+'">损耗</button>'
      +'<button class="btn" data-act="stock-batches" data-id="'+esc(i.id)+'">批次</button>'
      +'<button class="btn" data-act="stock-edit" data-id="'+esc(i.id)+'">编辑</button>'
      +'<button class="mini red" data-act="stock-del" data-id="'+esc(i.id)+'">删除</button>'
      +"</div></div>"}).join("")
     :'<p class="muted">暂无原料</p>')
   +"</div></div>";
 }
 if(stockTab==="cost"){
  var lowNames=low.map(function(i){return i.name});
  var affected=S.recipes.filter(function(r){
   return r.items.some(function(x){
    return lowNames.indexOf(x.name)>=0})});
  var ccList=S.dishes.map(function(d){
    return {d:d,card:costCardOf(d),calc:costCardCalc(d)}})
   .filter(function(x){
    if(ccCat!=="全部"&&x.d.cat!==ccCat)return false;
    if(ccQ&&x.d.name.indexOf(ccQ)<0)return false;
    if(ccFilter==="已设"&&!x.card.has)return false;
    if(ccFilter==="未设"&&x.card.has)return false;
    if(ccFilter==="毛利低于50%"&&!(x.card.has&&x.calc.margin<50))return false;
    return true})
   .sort(function(a,b){
    if(ccFilter==="毛利低于50%")return a.calc.margin-b.calc.margin;
    if(ccCat==="全部"&&a.d.cat!==b.d.cat)
     return String(a.d.cat)<String(b.d.cat)?-1:1;
    return (b.card.has?1:0)-(a.card.has?1:0)});
  var ccMargins=S.dishes.map(function(d){return costCardCalc(d)})
   .filter(function(c){return c.has});
  var avgMargin=ccMargins.length?Math.round(ccMargins.reduce(
   function(n,c){return n+c.margin},0)/ccMargins.length*10)/10:0;
  h+='<div class="card" id="stkRecipe" style="border:1.5px solid var(--primary)">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">成本卡</h3>'
   +'<span class="badge '+(S.stockRules.autoDeduct?"b-free":"b-off")+'">'
   +(S.stockRules.autoDeduct?"售出自动扣料已开启":"售出自动扣料已关闭")+"</span>"
   +'<span class="grow"></span>'
   +'<input id="cc-q" placeholder="搜菜名" value="'+esc(ccQ)+'" style="width:150px">'
   +'<select id="cc-filter" aria-label="成本卡状态">'
   +["全部","已设","未设","毛利低于50%"].map(function(s){
     return "<option"+(ccFilter===s?" selected":"")+">"+s+"</option>"}).join("")
   +"</select>"
   +'<button class="btn pri" data-act="cc-filter-btn">筛选</button>'
   +'<button class="btn" data-act="cc-export">导出成本卡</button></div>'
   +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
   +'<b>先选分类</b>'
   +["全部"].concat(S.dishes.reduce(function(a,d){
      if(d.cat&&a.indexOf(d.cat)<0)a.push(d.cat);return a},[]))
    .map(function(cat){
     var inCat=S.dishes.filter(function(d){return cat==="全部"||d.cat===cat});
     var setN=inCat.filter(function(d){return costCardOf(d).has}).length;
     return '<button class="chip'+(ccCat===cat?" on":"")
      +'" data-act="cc-cat" data-id="'+esc(cat)+'">'+esc(cat)
      +" "+setN+"/"+inCat.length+"</button>"}).join("")
   +"</div>"
   +'<p class="muted">已设 '+ccSet+" / "+S.dishes.length+" 道"
   +(ccMargins.length?" · 已设菜品平均毛利率 "+avgMargin+"%":"")
   +" · 点一道菜设置成本卡：原料用量、单价、损耗、调料、人工</p>"
   +(affected.length?'<div class="tq-warn">原料低库存关联菜品：'
     +affected.map(function(r){
       var d=S.dishes.filter(function(x){return x.name===r.dish})[0];
       return esc(r.dish)+(d?(d.soldout?"（已沽清）"
         :' <button class="mini" data-act="dish-soldout" data-id="'
          +d.id+'">一键沽清</button>'):"")}).join("、")
     +"</div>":"")
   +(ccList.length?(function(){var lastCat="";
     return ccList.map(function(x){
     var d=x.d,c=x.calc;
     var head="";
     if(ccCat==="全部"&&d.cat!==lastCat){lastCat=d.cat;
      head='<h3 style="margin:20px 0 4px">'+esc(d.cat||"其他")+"</h3>"}
     return head+'<div class="mp-row"><div class="mp-main"><b>'+esc(d.name)+"</b> "
      +(x.card.has?'<span class="badge b-free">已设成本卡</span>'
        :'<span class="badge b-busy">未设成本卡</span>')
      +(x.card.has&&c.margin<50?' <span class="badge b-off">毛利偏低</span>':"")
      +'<div class="muted">售价 '+money(d.price)
      +" · 每份成本 "+money(c.total)
      +(x.card.has?"（原料 "+money(c.material)
        +(c.seasoning+c.labor+c.other>0?" + 调料人工其他 "
          +money(c.seasoning+c.labor+c.other):"")+"）"
        :"（手填成本价）")
      +" · 毛利率 "+c.margin+"% · 成本率 "+c.costRate+"%"
      +(x.calc.unbound?' <span class="badge b-off">'
        +x.calc.unbound+' 种原料未绑定</span>':"")
      +(x.card.items.length?"<br>每份用："+x.card.items.map(function(it){
         return (it.bound?esc(it.name)
           :'<b style="color:#c93b32">'+esc(it.name)+' 未绑定</b>')
          +" 净"+it.qty+esc(it.unit)
          +(it.loss?" 损耗"+it.loss+"%":"")
          +(it.yield&&it.yield!==100?" 出成率"+it.yield+"%":"")
          +" 扣"+(Math.round(ccEffQty(it)*1000)/1000)
          +(it.inv?esc(it.inv.unit):"")
          +" 单价"+money(it.price)+"/"+esc(it.unit)
          +(it.priceLock!=null?"（锁定价）":"（跟随库存价）")
          +(it.inv?"（剩"+it.inv.qty+"）":"")}).join("、"):"")
      +"</div></div>"
      +'<button class="btn pri" data-act="cost-card" data-id="'+d.id+'">'
      +(x.card.has?"修改成本卡":"设置成本卡")+"</button></div>"}).join("")})()
    :'<p class="muted">没有符合的菜品</p>')
   +"</div>";
 }
 if(stockTab==="buy"){
  var _pendDocs=(S.inboundDocs||[]).filter(function(d){return d.status==="待审核"});
  h+='<div class="card" id="stkAudit"><div class="row"><h3 style="margin:0;font-size:19px">入库单列表</h3>'
   +'<span class="badge b-busy">待审核 '+_pendDocs.length+' 单</span>'
   +'<span class="badge">共 '+(S.inboundDocs||[]).length+' 单</span><span class="grow"></span>'
   +'<button class="btn" data-act="inbound-export">导出Excel</button>'
   +'<button class="btn pri big" data-act="po-open">＋ 新建采购</button></div>'
   +(_pendDocs.length?_pendDocs.map(function(d){
     return '<div class="mp-row" id="doc-'+d.id+'"><div class="mp-main"><b>'+esc(d.no)+" · "+esc(d.supplier||"")+'</b>'
      +'<div class="muted">'+esc(d.updatedAt||"")+" · "+(d.lines||[]).map(function(x){
        return esc(x.name)+" "+x.qty+esc(x.unit||"")+" × "+money(x.price||0)}).join("、")
      +" · 金额 "+money(d.total||0)+'</div></div>'
      +'<button class="btn" data-act="inbound-doc-export" data-id="'+d.id+'">导出Excel</button>'
      +'<button class="btn pri" data-act="stk-sbi-approve" data-id="'+d.id+'">审核</button>'
      +'<button class="btn" data-act="stk-sbi-edit" data-id="'+d.id+'">编辑</button>'
      +'</div>'}).join("")
    :'<p class="muted">暂无待审核入库单</p>')
   +(S.inboundDocs||[]).filter(function(d){return d.status==="已过账"}).slice(0,10).map(function(d){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+" · 已审核入库</b>"
      +'<div class="muted">'+esc(d.postedAt||d.updatedAt||"")+" · 金额 "+money(d.total||0)+'</div></div>'
      +'<button class="btn" data-act="inbound-doc-export" data-id="'+d.id+'">导出Excel</button>'
      +'<button class="btn" data-act="stk-sbi-reverse" data-id="'+d.id+'">反审核</button></div>'}).join("")
   +'</div>';
  h+='<div class="card" id="stkBuy">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">采购补货</h3>'
   +'<span class="badge b-busy">待到货 '+pendingPO.length+" 单</span>"
   +'<span class="badge">未付应付 '+money(unpaid)+"</span>"
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="po-gen">按低库存生成补货单</button>'
   +'<button class="btn pri big" data-act="po-open">＋ 新建采购</button></div>'
   +(S.purchaseOrders.length?S.purchaseOrders.map(function(p){
     var amt=poAmount(p);
     var badge=p.status==="已到货"?"b-free"
      :(p.status==="已取消"||p.status==="已驳回")?"b-off":"b-busy";
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(p.no)
      +" · "+esc(p.supplier)+"</b>"
      +'<div class="muted">'+p.createdAt+" · "
      +p.items.map(function(x){return esc(x.name)+" "
        +(x.receivedQty!=null?x.receivedQty+"/":"")+x.qty+esc(x.unit||"")
        +" × "+money(x.price||0)}).join("、")
      +" · 金额 "+money(amt)
      +(p.returnAmt?" · 已退货 "+money(p.returnAmt):"")
      +((p.refundDue||0)>0?" · 待供应商退款 "+money(p.refundDue):"")
      +(p.receivedAt?" · 到货 "+p.receivedAt:"")+"</div></div>"
      +'<span class="badge '+badge+'">'+p.status+"</span>"
      +((p.status==="已到货"||p.status==="部分到货")
        ?'<span class="badge '+(p.payStatus==="已付"?"b-free":"b-busy")+'">'
         +esc(p.payStatus||"未付")+"</span>":"")
      +(p.status==="申请待审批"
        ?'<button class="btn pri" data-act="po-approve" data-id="'+p.id+'">批准采购</button>'
         +'<button class="btn" data-act="po-reject" data-id="'+p.id+'">驳回</button>':"")
      +(p.status==="待到货"||p.status==="部分到货"
        ?'<button class="btn pri" data-act="po-receive-open" data-id="'+p.id+'">到货入库</button>':"")
      +(p.status==="已到货"||p.status==="部分到货"
        ?'<button class="btn" data-act="po-return-open" data-id="'+p.id+'">采购退货</button>'
         +'<button class="btn" data-act="po-pay" data-id="'+p.id+'">'
         +(p.payStatus==="已付"?"付款记录":"付款")+"</button>":"")
      +(p.status==="待到货"||p.status==="申请待审批"
        ?'<button class="btn" data-act="po-edit" data-id="'+p.id+'">修改</button>':"")
      +(p.status==="待到货"
        ?'<button class="btn" data-act="po-cancel" data-id="'+p.id+'">取消订单</button>'
        :p.status==="部分到货"
         ?'<button class="btn" data-act="po-cancel" data-id="'+p.id+'">关闭剩余</button>':"")
      +(p.status==="已到货"||p.status==="部分到货"?""
        :'<button class="mini red" data-act="po-del" data-id="'+p.id+'">删除</button>')
      +"</div>"}).join("")
    :'<p class="muted">暂无采购单</p>')
   +(function(){
     var priceMap=supplierLatestPrices();
     var names=Object.keys(priceMap).filter(function(n){
      return Object.keys(priceMap[n]).length>1});
     return names.length?'<h3 style="margin:22px 0 6px">采购比价（每家最新价）</h3>'
      +names.map(function(n){
        var sups=Object.keys(priceMap[n]).sort(function(a,b){
         return priceMap[n][a].price-priceMap[n][b].price});
        var low=priceMap[n][sups[0]];
        return '<div class="mp-row"><div class="mp-main"><b>'+esc(n)
         +'</b><div class="muted">'
         +sups.map(function(sup){return esc(sup)+" "
           +money(priceMap[n][sup].price)
           +(priceMap[n][sup].at?"（"+esc(priceMap[n][sup].at.slice(0,10))+"）":"")}).join(" · ")
         +" · 最低 "+esc(sups[0])+" "+money(low.price)+"</div></div>"
         +'<button class="btn pri" data-act="po-compare-order" data-name="'
         +esc(n)+'" data-supplier="'+esc(sups[0])+'" data-price="'
         +low.price+'">按最低价下单</button></div>'}).join("")
      :""})()
   +"</div>";
 }
 if(stockTab==="sup"){
  h+='<div class="card" id="stkSup">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">供应商</h3>'
   +'<span class="badge">未付应付合计 '+money(unpaid)+"</span>"
   +'<span class="grow"></span>'
   +bulkBtn("supplier")
   +'<button class="btn pri big" data-act="supplier-open">＋ 新增供应商</button></div>'
   +'<div class="promo-grid" style="margin-top:14px">'
   +(S.suppliers.length?S.suppliers.map(function(s){
     var n=S.inventory.filter(function(i){
      return i.supplier===s.name}).length;
     var owe=S.purchaseOrders.filter(function(p){
       return p.supplier===s.name
        &&(p.status==="已到货"||p.status==="部分到货")
        &&p.payStatus!=="已付"})
      .reduce(function(t,p){return t+poReceivedAmount(p)},0);
     var bought=S.purchaseOrders.filter(function(p){
       return p.supplier===s.name
        &&(p.status==="已到货"||p.status==="部分到货")})
      .reduce(function(t,p){return t+poReceivedAmount(p)},0);
     return '<div class="promo-card"><b style="font-size:16.5px">'
      +esc(s.name)+"</b>"
      +'<p class="muted" style="margin:8px 0">联系人 '+esc(s.contact||"")
      +" · "+esc(maskPhone(s.phone||""))
      +(s.address?"<br>地址："+esc(s.address):"")
      +"<br>供应品类："+esc(s.cats||"")+" · 账期："+esc(s.terms||"")
      +"<br>在供原料 "+n+" 种 · 累计采购 "+money(bought)
      +" · 未付应付 "+money(owe)+"</p>"
      +'<div class="row">'
      +(s.phone?'<a class="btn" href="tel:'+esc(maskPhone(s.phone))+'">拨打电话</a>':"")
      +'<button class="btn" data-act="supplier-open" data-id="'+s.id+'">编辑</button>'
      +'<button class="mini red" data-act="supplier-del" data-id="'+s.id+'">删除</button>'
      +"</div></div>"}).join("")
    :'<p class="muted">暂无供应商</p>')
   +"</div></div>";
 }
 if(stockTab==="count"){h+=cntTabHtml()}
 if(stockTab==="loss"){
  var lossLedger=S.stockLedger.filter(function(x){
   return x.type==="损耗"});
  var byReason={},byItem={};
  lossLedger.forEach(function(x){
   var inv=invByName(x.name),
    amt=x.amt!=null?-x.amt:-x.qty*(inv?inv.cost||0:0);
   byReason[x.note||"其他"]=(byReason[x.note||"其他"]||0)+amt;
   byItem[x.name]=(byItem[x.name]||0)+amt});
  h+='<div class="card" id="stkLoss">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">损耗管理</h3>'
   +'<span class="grow"></span>'
   +'<select id="loss-item" aria-label="损耗原料">'
   +S.inventory.map(function(i){
     return '<option value="'+i.id+'">'+esc(i.name)
      +"（剩"+i.qty+esc(i.unit)+"）</option>"}).join("")+"</select>"
   +'<button class="btn" data-act="loss-export">导出报损单 CSV</button>'
   +'<button class="btn pri" data-act="loss-open">登记损耗</button></div>'
   +'<div class="kpi" style="margin-top:14px">'
   +'<div class="card"><div class="l">累计损耗金额</div><div class="v">'
   +money(lossVal)+"</div></div>"
   +'<div class="card"><div class="l">损耗登记笔数</div><div class="v">'
   +lossLedger.length+" 笔</div></div>"
   +'<div class="card"><div class="l">损耗率（损耗/库存值）</div><div class="v">'
   +(totalVal?Math.round(lossVal/totalVal*1000)/10:0)+"%</div></div></div>"
   +(Object.keys(byReason).length
     ?"<h3>按原因</h3>"+Object.keys(byReason).sort(function(a,b){
        return byReason[b]-byReason[a]}).map(function(k){
        return '<div class="mp-row"><div class="mp-main"><b>'+esc(k)
         +'</b></div><b>'+money(byReason[k])+"</b></div>"}).join("")
     :"")
   +(Object.keys(byItem).length
     ?"<h3>按原料</h3>"+Object.keys(byItem).sort(function(a,b){
        return byItem[b]-byItem[a]}).map(function(k){
        var inv=invByName(k);
        return '<div class="mp-row"><div class="mp-main"><b>'+esc(k)+"</b>"
         +'<div class="muted">累计损耗 '+(inv?inv.loss||0:0)
         +(inv?esc(inv.unit):"")+"</div></div><b>"+money(byItem[k])+"</b>"
         +(inv?'<button class="btn" data-act="stock-move" data-kind="loss" data-id="'
           +inv.id+'">再登记损耗</button>':"")
         +"</div>"}).join("")
     :'<p class="muted">暂无损耗登记</p>')
   +'<h3 style="margin-top:22px">报损单记录</h3>'
   +(lossLedger.length?'<div class="rep-wrap"><table class="rep-table">'
     +"<tr><th>单号</th><th>时间</th><th>原料</th><th>数量</th><th>金额</th><th>原因</th></tr>"
     +lossLedger.slice(0,50).map(function(x){
       var inv2=invByName(x.name);
       return "<tr><td>"+esc(x.no||"")+"</td><td>"+esc(x.time)+"</td><td><b>"
        +esc(x.name)+"</b></td><td>"+(-x.qty)+esc(x.unit||"")+"</td><td>"
        +money(x.amt!=null?-x.amt:-x.qty*(inv2?inv2.cost||0:0))
        +"</td><td>"+esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
    :'<p class="muted">还没有报损单</p>')
   +"</div>";
 }
 if(stockTab==="ledger"){
  var types=["全部","入库","采购入库","出库","领料出库","售出扣减","损耗",
   "盘点调整","调拨出库","调拨入库","采购退货","新增原料","导入更新","期初库存"];
  var rows=ledgerFiltered();
  var ledBys=["全部"];S.stockLedger.forEach(function(x){
   if(x.by&&ledBys.indexOf(x.by)<0)ledBys.push(x.by)});
  var ledAmt=rows.reduce(function(n,x){
   var invL=invById(x.invId)||invByName(x.name);
   return n+(x.amt!=null?x.amt:x.qty*(invL?invL.cost||0:0))},0);
  h+='<div class="card" id="stkLedger">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">出入库流水</h3>'
   +'<span class="muted">共 '+rows.length+" 条 · 金额合计 "+money(ledAmt)+"</span>"
   +'<span class="grow"></span>'
   +'<input id="led-q" placeholder="搜原料/单号/说明/操作人" value="'+esc(ledgerQ)+'" style="width:190px">'
   +'<select id="led-type" aria-label="流水类型">'
   +types.map(function(t){
     return "<option"+(ledgerType===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></div>"
   +'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">'
   +'<label>从 <input id="led-from" type="date" value="'+esc(ledgerFrom)+'"></label>'
   +'<label>到 <input id="led-to" type="date" value="'+esc(ledgerTo)+'"></label>'
   +'<select id="led-by" aria-label="操作人">'
   +ledBys.map(function(t){
     return "<option"+(ledgerBy===t?" selected":"")+">"+esc(t)+"</option>"}).join("")
   +"</select>"
   +'<select id="led-wh" aria-label="仓库">'
   +["全部"].concat(S.warehouses).map(function(t){
     return "<option"+(ledgerWh===t?" selected":"")+">"+esc(t)+"</option>"}).join("")
   +"</select>"
   +'<button class="btn pri" data-act="ledger-filter">筛选</button>'
   +'<button class="btn" data-act="ledger-export">导出流水 Excel</button>'
   +'<button class="btn" data-act="ledger-export-xlsx">导出Excel</button></div>'
   +(rows.length?rows.slice(0,ledgerN).map(function(x){
     var invR=invById(x.invId)||invByName(x.name);
     var amtR=x.amt!=null?x.amt:r2(x.qty*(invR?invR.cost||0:0));
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.type)
      +" · "+esc(x.name)+" "+(x.qty>0?"+":"")+x.qty+esc(x.unit)+"</b>"
      +'<div class="muted">'+x.time+(x.no?" · 单号 "+esc(x.no):"")
      +(x.by?" · 操作人 "+esc(x.by):"")
      +((x.wh||(invR?invR.warehouse:""))?" · 仓库 "+esc(x.wh||invR.warehouse):"")
      +(x.note?" · "+esc(x.note):"")+" · 结余 "+x.balance+esc(x.unit)
      +"</div></div>"
      +'<b style="color:'+(amtR<0?"#c93b32":"inherit")+'">'
      +(amtR>0?"+":"")+money(amtR)+"</b></div>"}).join("")
    :'<p class="muted">暂无流水</p>')
   +(rows.length>ledgerN
     ?'<div class="row" style="margin-top:14px"><button class="btn big" data-act="ledger-more">查看更多（还剩 '
      +(rows.length-ledgerN)+" 条）</button></div>":"")
   +'<h3 style="margin:22px 0 6px">操作日志</h3>'
   +((S.logs||[]).slice(0,20).map(function(l){
     return '<div class="mp-row"><div class="mp-main"><b>'
      +esc(l.act)+'</b><div class="muted">'+esc(l.t)+" · "
      +esc(l.detail||"")+"</div></div></div>"}).join("")
    ||'<p class="muted">暂无操作日志</p>')
   +"</div>";
 }
 if(stockTab==="report"){
  var stkFrom=stkRepRange==="today"?localToday()
   :stkRepRange==="7"?daysAgo(6):stkRepRange==="30"?daysAgo(29)
   :stkRepRange==="month"?localToday().slice(0,8)+"01":"0000-01-01";
  var stkLabel={today:"今日","7":"近7天","30":"近30天",month:"本月",all:"全部"}[stkRepRange];
  var moves={},stkInAmt=0,stkOutAmt=0,stkDeductAmt=0,stkLossAmt=0,stkRetAmt=0;
  S.stockLedger.forEach(function(x){
   if(x.type==="期初库存")return;
   if(String(x.time||"").slice(0,10)<stkFrom)return;
   var inv0=invByName(x.name);
   var amt0=x.amt!=null?Math.abs(x.amt):Math.abs(x.qty||0)*(inv0?inv0.cost||0:0);
   if(x.type==="入库"||x.type==="采购入库")stkInAmt+=amt0;
   else if(x.type==="出库"||x.type==="领料出库")stkOutAmt+=amt0;
   else if(x.type==="售出扣减")stkDeductAmt+=amt0;
   else if(x.type==="损耗")stkLossAmt+=amt0;
   else if(x.type==="采购退货")stkRetAmt+=amt0;
   if(!moves[x.name])moves[x.name]={inn:0,out:0,loss:0,adj:0};
   var m=moves[x.name];
   if(x.type==="入库"||x.type==="采购入库"||x.type==="新增原料")m.inn+=x.qty;
   else if(x.type==="出库"||x.type==="领料出库"||x.type==="售出扣减")m.out+=-x.qty;
   else if(x.type==="损耗"||x.type==="采购退货")m.loss+=-x.qty;
   else if(x.type==="盘点调整"||x.type==="导入更新")m.adj+=x.qty});
  var catVal2={},catVal3={};S.inventory.forEach(function(i){
   invCatMigrate(i);
   catVal2[i.cat1]=(catVal2[i.cat1]||0)+i.qty*(i.cost||0);
   var p3=invCatPath(i);
   catVal3[p3]=(catVal3[p3]||0)+i.qty*(i.cost||0)});
  var maxCat2=Math.max(1,Math.max.apply(null,
   Object.keys(catVal2).map(function(k){return catVal2[k]}).concat([1])));
  var stale=S.inventory.filter(function(i){
   return i.qty>0&&!(moves[i.name]&&moves[i.name].out>0)});
  var stkDishRev=0,stkDishCost=0;
  S.bills.forEach(function(b){
   if(b.voided||billBizDate(b)<stkFrom)return;
   (b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i)||i.tableware||i.name==="餐具")return;
    var d=dishById(i.dishId)||S.dishes.filter(function(x){return x.name===i.name})[0];
    stkDishRev+=i.price*i.qty;
    var dc=d?costCardCalc(d):null;
    stkDishCost+=((dc&&dc.has)?dc.total
     :(d&&d.cost!=null?d.cost:i.price*0.35))*(i.weight?i.weight*i.qty:i.qty)})});
  window._stkReport={label:stkLabel,moves:moves,inAmt:stkInAmt,outAmt:stkOutAmt,
   deductAmt:stkDeductAmt,lossAmt:stkLossAmt,retAmt:stkRetAmt,
   dishRev:stkDishRev,dishCost:stkDishCost,totalVal:totalVal};
  h+=repSectionHtml("stock","库存报表",
   window._stkRepSet==="chain"?STK_REP_CHAIN:STK_REP_MAIN);
 }

 if(stockTab==="transfer"){
  h+='<div class="card" id="stkTransfer">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">调拨领料</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="go" data-v="supply">中央厨房 / 要货配送</button>'
   +'<button class="btn" data-act="semi-open">半成品加工</button>'
   +'<button class="btn pri big" data-act="transfer-open">＋ 新建调拨单</button></div>'
   +'<div class="promo-grid" style="margin-top:14px">'
   +S.warehouses.map(function(w){
     var items=S.inventory.filter(function(i){return invWhQty(i,w)>0});
     var val=items.reduce(function(t,i){
      return t+invWhQty(i,w)*(i.cost||0)},0);
     return '<div class="promo-card"><b style="font-size:16.5px">'
      +esc(w)+'</b><p class="muted" style="margin:8px 0">'
      +items.length+" 种原料 · 库存值 "+money(val)
      +(items.length?"<br>"+items.slice(0,6).map(function(i){
         return esc(i.name)+" "+invWhQty(i,w)+esc(i.unit)}).join("、")
        +(items.length>6?" 等":""):"")
      +'</p><div class="row" style="gap:8px">'
      +'<button class="btn" data-act="warehouse-rename" data-id="'
      +esc(w)+'">改名</button>'
      +'<button class="btn" data-act="warehouse-del" data-id="'
      +esc(w)+'">删除仓库</button></div></div>'}).join("")
   +"</div>"
   +'<div class="row" style="margin-top:14px">'
   +'<input id="wh-new" placeholder="新仓库名，如 酒水仓" style="width:190px">'
   +'<button class="btn" data-act="warehouse-add">新增仓库</button></div>'
   +'<h3 style="margin:22px 0 6px">调拨单</h3>'
   +((S.transfers||[]).length?S.transfers.map(function(t){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(t.no)
      +" · "+esc(t.name)+" "+t.qty+esc(t.unit)+"</b>"
      +'<div class="muted">'+t.time+" · 从 "+esc(t.from)
      +" 调到 "+esc(t.to)+(t.amt?" · "+money(t.amt):"")
      +(t.signer?" · 签收 "+esc(t.signer)+" 实收 "+t.receivedQty+esc(t.unit)
        +" "+esc(t.signedAt||""):"")
      +(t.shortageQty>0?" · 短收 "+t.shortageQty+esc(t.unit)
        +"（"+esc(t.shortageStatus||"待查")+"）":"")
      +(t.note?" · "+esc(t.note):"")+"</div></div>"
      +'<span class="badge '+(t.status==="已签收"?"b-free":"b-busy")+'">'
      +t.status+"</span>"
      +(t.status==="已调出"
        ?'<button class="btn pri" data-act="transfer-sign" data-id="'+t.id+'">对方签收</button>'
         +'<button class="btn" data-act="transfer-undo" data-id="'+t.id+'">撤销调拨</button>'
        :t.status==="已到仓"
         ?'<button class="btn" data-act="transfer-undo" data-id="'+t.id+'">撤销调拨</button>':"")
      +(t.shortageStatus==="待查"
        ?'<button class="btn pri" data-act="transfer-shortage" data-id="'+t.id+'">处理短收</button>':"")
      +"</div>"}).join("")
    :'<p class="muted">暂无调拨单</p>')
   +'<div class="row" style="margin-top:22px"><h3 style="margin:0">门店领料</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn pri big" data-act="issue-open">＋ 新建领料单</button></div>'
   +((S.issueSheets||[]).length?S.issueSheets.map(function(t){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(t.no)
      +" · "+esc(t.dept||"")+"</b>"
      +'<div class="muted">'+t.time+" · 领料人 "+esc(t.by||"")
      +" · "+t.items.map(function(x){return esc(x.name)+" "+x.qty
        +esc(x.unit)}).join("、")
      +(t.note?" · "+esc(t.note):"")+"</div></div>"
      +"<b>"+money(t.amt||0)+"</b></div>"}).join("")
    :'<p class="muted">暂无领料单</p>')
   +'<h3 style="margin:22px 0 6px">半成品加工记录</h3>'
   +((S.semiJobs||[]).length?S.semiJobs.map(function(j){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(j.no)
      +" · "+esc(j.name)+" "+j.outQty+esc(j.unit)+"</b>"
      +'<div class="muted">'+j.time+" · 领用 "
      +j.items.map(function(x){return esc(x.name)+" "+x.qty
        +esc(x.unit)}).join("、")
      +" · 出成率 "+j.yieldRate+"% · 单位成本 "
      +money(j.unitCost)+"/"+esc(j.unit)+"</div></div></div>"}).join("")
    :'<p class="muted">暂无半成品加工</p>')
   +"</div>";
 }
 if(stockTab==="settle"){
  var recon=supplierRecon();
  var month=localToday().slice(0,7);
  var cur=stockCloseCalc(month);
  h+='<div class="card" id="stkSettle">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">应付对账</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="recon-export">导出对账单 CSV</button></div>'
   +(recon.length?recon.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'
      +esc(x.s.name)+"</b>"
      +'<div class="muted">账期 '+esc(x.s.terms||"")
      +" · 采购单 "+x.n+" 张 · 累计采购 "+money(x.bought)
      +" · 已退货 "+money(x.returned)
      +" · 已付 "+money(x.paid)
      +(x.refundDue>0?" · 待供应商退款 "+money(x.refundDue):"")
      +"</div></div>"
      +'<b style="color:'+(x.owe>0?"#c93b32":"inherit")+'">未付 '
      +money(x.owe)+"</b></div>"}).join("")
    :'<p class="muted">暂无供应商</p>')
   +'<h3 style="margin:24px 0 6px">月结 / 成本结转</h3>'
   +'<p class="muted">本月（'+month+'）实时算：期初库存值（'
   +esc(cur.openingFrom||"")+'）'
   +money(cur.opening)+" + 入库 "+money(cur.inAmt)
   +" - 出库扣减成本 "+money(cur.outAmt)
   +(cur.issueAmt?"（含领料 "+money(cur.issueAmt)+"）":"")
   +" - 损耗退货 "+money(cur.lossAmt)
   +(cur.adjAmt?" + 盘点/价差调整 "+money(cur.adjAmt):"")
   +" = 期末库存值 "+money(cur.closing)
   +" · 本月成本结转（售出扣料）"+money(cur.cogs)+"</p>"
   +'<div class="row"><button class="btn pri big" data-act="stock-close-do">'
   +(function(){var tg=stockCloseTarget();
     return tg.provisional?"生成本月暂估月结单（未到月底）"
      :"生成"+tg.month+"月结单"})()+'</button>'
   +'<button class="btn" data-act="stock-close-export">导出月结单 CSV</button></div>'
   +((S.stockCloses||[]).length?S.stockCloses.map(function(c){
     var stale=c.month===month
      &&Math.abs((c.closing||0)-cur.closing)>0.01;
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(c.no)
      +" · "+esc(c.month)+"</b>"
      +(c.provisional?' <span class="badge b-busy">暂估，未到月底可重算，不作下月期初</span>':"")
      +(stale?' <span class="badge b-busy">生成后库存又变动，重新生成</span>':"")
      +'<div class="muted">'+c.time+" · 期初 "+money(c.opening)
      +" · 入库 "+money(c.inAmt)+" · 成本结转 "+money(c.cogs)
      +" · 损耗 "+money(c.lossAmt)+" · 期末 "+money(c.closing)
      +"</div></div>"
      +'<button class="btn" data-act="stock-close-undo" data-id="'+c.id+'">反月结</button></div>'}).join("")
    :'<p class="muted">还没有月结单</p>')
   +"</div>";
 }
 if(stockTab==="set"){
  var r=S.stockRules;
  h+='<div class="card" id="stkReport"><h3>库存设置</h3>'
   +'<div class="cols"><div>'
   +'<label class="switch"><input type="checkbox" id="sr-neg"'
   +(r.allowNegative?" checked":"")+'> 允许负库存（卖超了先记负数，后补入库）</label>'
   +'<p class="muted">关：库存不够停住结账 · 开：记负数</p>'
   +'<label class="switch"><input type="checkbox" id="sr-voice"'
   +(r.warnVoice?" checked":"")+'> 低库存语音播报提醒</label>'
   +'<label class="switch"><input type="checkbox" id="sr-soldout"'
   +(r.autoSoldout?" checked":"")+'> 断货自动沽清关联菜品</label>'
   +'<label class="f" style="margin-top:10px"><span>临期预警天数</span>'
   +'<input id="sr-expire" type="number" value="'+r.expireDays+'"></label>'
   +'<label class="f"><span>计价方法（出库成本）</span><select id="sr-cost">'
   +["加权平均","先进先出","批次","后进先出"].map(function(t){
     return "<option"+(r.costMode===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>盘点周期</span><select id="sr-cycle">'
   +["每日","每周","每半月","每月"].map(function(t){
     return "<option"+(r.countCycle===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>采购审批金额线（超过要批准，0=不审批）</span>'
   +'<input id="sr-approve" type="number" step="100" value="'
   +(r.approveAmt==null?1000:r.approveAmt)+'"></label>'
   +'<label class="f"><span>损耗审批金额线（0=不审批）</span>'
   +'<input id="sr-lossapprove" type="number" step="50" value="'
   +(r.lossApproveAmt||0)+'"></label>'
   +'<button class="btn pri big" data-act="stock-rules-save">保存库存设置</button></div>'
   +"<div><b>导入 / 导出</b>"
   +'<p class="muted">导入前预览 · 导出库存/流水</p>'
   +'<div class="row" style="margin:12px 0">'
   +'<button class="btn" data-act="stock-export">导出当前库存 Excel</button>'
   +'<button class="btn" data-act="ledger-export">导出出入库流水 Excel</button>'
   +'<button class="btn" data-act="cc-export">导出成本卡 Excel</button>'
   +'<button class="btn" data-act="opening-open">期初库存建账</button>'
   +'<button class="btn" data-act="stock-template">下载导入模板 CSV</button>'
   +'<button class="btn" data-act="stock-template-xlsx">下载导入模板 Excel</button>'
   +'<label class="btn teal">导入库存（Excel/CSV）'
   +'<input type="file" id="stock-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
   +"</div></div></div>";
  var _per=S.stockPeriod;
  h+='<div class="card" id="stkPeriod"><h3>会计期</h3>'
   +'<div class="row"><b>当前会计期：'+esc(_per.name)+'</b>'
   +'<span class="badge '+(_per.closed?"b-off":"b-free")+'">'
   +(_per.closed?"已结账锁定":"未结账")+'</span></div>'
   +'<div class="mp-form" style="margin-top:12px">'
   +'<label class="f"><span>会计期名称</span><input id="per-name" value="'+esc(_per.name)+'"></label>'
   +'<label class="f"><span>开始日期</span><input id="per-start" type="date" value="'+esc(_per.start)+'"></label>'
   +'<label class="f"><span>结束日期</span><input id="per-end" type="date" value="'+esc(_per.end)+'"></label></div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri" data-act="stk-period-save">保存会计期</button>'
   +(_per.closed
     ?'<button class="btn" data-act="stk-period-reopen">反月结</button>'
     :'<button class="btn pri big" data-act="stk-period-close">月结</button>')
   +"</div></div>";
  h+='<div class="card" id="stkDepts"><h3>部门设置</h3>'
   +(S.stockDepts||[]).map(function(d,i){
     return '<div class="row" style="margin-top:8px">'
      +'<input class="stk-dept-name" data-i="'+i+'" value="'+esc(d)+'" style="width:220px">'
      +'<button class="btn" data-act="stk-dept-save" data-id="'+i+'">保存</button>'
      +'<button class="mini red" data-act="stk-dept-del" data-id="'+i+'">删除</button></div>'}).join("")
   +'<div class="row" style="margin-top:14px"><input id="stk-dept-new" placeholder="新部门名" style="width:220px">'
   +'<button class="btn pri" data-act="stk-dept-add">＋ 新增部门</button></div></div>';
  h+='<div class="card" id="stkSetSup"><div class="row"><h3 style="margin:0">供应商</h3>'
   +'<span class="grow"></span><button class="btn pri" data-act="supplier-open">＋ 新增供应商</button></div>'
   +((S.suppliers||[]).length?S.suppliers.map(function(su){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(su.name)+'</b>'
      +'<div class="muted">联系人 '+esc(su.contact||"")+" · "+esc(maskPhone(su.phone||""))
      +(su.address?" · 地址 "+esc(su.address):"")+'</div></div>'
      +'<button class="btn" data-act="supplier-open" data-id="'+su.id+'">编辑</button>'
      +'<button class="mini red" data-act="supplier-del" data-id="'+su.id+'">删除</button></div>'}).join("")
    :'<p class="muted">暂无供应商</p>')+"</div>";
  var _tree=stockCatTree();
  if(!window._catSel)window._catSel={};
  var _cs=window._catSel;
  if(!_tree[_cs.c1])_cs.c1=Object.keys(_tree)[0];
  if(!_tree[_cs.c1][_cs.c2])_cs.c2=Object.keys(_tree[_cs.c1])[0];
  if((_tree[_cs.c1][_cs.c2]||[]).indexOf(_cs.c3)<0)_cs.c3=(_tree[_cs.c1][_cs.c2]||[])[0];
  function catCol(level,items,sel){
   return '<div style="flex:1;min-width:200px"><b>'+level+'</b>'
    +items.map(function(x){
      return '<div class="row" style="margin-top:6px;gap:4px">'
       +'<button class="btn'+(x===sel?" pri":"")+'" data-act="stk-cat-pick" data-lv="'+level
       +'" data-v="'+esc(x)+'" style="flex:1;text-align:left">'+esc(x)+'</button>'
       +'<button class="mini" data-act="stk-cat-up" data-lv="'+level+'" data-v="'+esc(x)+'">↑</button>'
       +'<button class="mini" data-act="stk-cat-down" data-lv="'+level+'" data-v="'+esc(x)+'">↓</button></div>'}).join("")
    +'<div class="row" style="margin-top:10px;gap:4px"><input id="stk-cat-new-'+level+'" placeholder="新增'+level+'" style="flex:1;min-width:0">'
    +'<button class="btn pri" data-act="stk-cat-add" data-lv="'+level+'">新增</button></div>'
    +(sel?'<div class="row" style="margin-top:6px;gap:4px"><input id="stk-cat-ren-'+level+'" value="'+esc(sel)+'" style="flex:1;min-width:0">'
     +'<button class="btn" data-act="stk-cat-rename" data-lv="'+level+'">改名保存</button>'
     +'<button class="mini red" data-act="stk-cat-del" data-lv="'+level+'">删除</button></div>':"")
    +"</div>"}
  h+='<div class="card" id="stkCats"><h3>原料类别</h3>'
   +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
   +catCol("一级分类",Object.keys(_tree),_cs.c1)
   +catCol("二级分类",Object.keys(_tree[_cs.c1]||{}),_cs.c2)
   +catCol("三级分类",_tree[_cs.c1][_cs.c2]||[],_cs.c3)
   +"</div></div>";
  h+='<div class="card" id="stkAddItem"><div class="row"><h3 style="margin:0">原料添加</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn pri big" data-act="stock-add-open">＋ 新增原料</button></div></div>';
  h+='<div class="card" id="stkEnable"><h3>原料启用</h3>'
   +S.inventory.map(function(i){
     var on=i.enabled!==false;
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+'</b>'
      +'<div class="muted">'+esc(invCatPath(i))+" · 库存 "+i.qty+esc(i.unit)+'</div></div>'
      +'<span class="badge '+(on?"b-free":"b-off")+'">'+(on?"启用":"停用")+'</span>'
      +'<button class="btn" data-act="stk-item-enable" data-id="'+esc(i.id)+'">'
      +(on?"停用":"启用")+'</button></div>'}).join("")
   +"</div>";
  h+='<div class="card" id="stkAcct"><h3>核算中心</h3>'
   +'<label class="f"><span>计价方法（出库成本）</span><select id="acct-cost">'
   +["加权平均","先进先出","批次","后进先出"].map(function(t){
     return "<option"+(r.costMode===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="switch"><input type="checkbox" id="acct-neg"'
   +(r.allowNegative?" checked":"")+'> 允许负库存</label>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri big" data-act="stk-acct-save">保存核算设置</button></div></div>';
  h+='<div class="card" id="stkKinds"><h3>原料种类（'+S.inventory.length+' 种）</h3>'
   +S.inventory.map(function(i){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+'</b>'
      +'<div class="muted">'+esc(invCatPath(i))+" · "+esc(i.unit||"")
      +(i.spec?" · 规格 "+esc(i.spec):"")+" · 库存 "+i.qty+esc(i.unit||"")
      +(i.enabled===false?" · 已停用":"")+'</div></div></div>'}).join("")
   +"</div>";
  h+='<div class="card" id="stkImport"><h3>原料导入</h3>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn" data-act="stock-template-xlsx">下载导入模板 Excel</button>'
   +'<button class="btn" data-act="stock-template">下载导入模板 CSV</button>'
   +'<label class="btn teal">导入原料（Excel/CSV）'
   +'<input type="file" id="stock-import-file2" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
   +"</div></div>";
  h+='<div class="card" id="stkExport"><h3>原料导出</h3>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn pri" data-act="stk-export-xlsx">导出原料 Excel</button>'
   +'<button class="btn" data-act="stock-export">导出原料 Excel</button>'
   +"</div></div>";
  h+=stkSetExtraHtml();
 }
 return h+"</div></div>";
}
