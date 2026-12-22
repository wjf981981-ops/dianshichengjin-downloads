function __fsc2051(L){
ensureStockCfg();
L.closeMonth=(stockCloseTarget().month);
L.closeCalc=(stockCloseCalc(L.closeMonth));
L.closeDoc=(Object.assign({id:uid("yj"),
    no:"YJ"+L.closeMonth.replace("-",""),
    time:localToday()+" "+nowT()},L.closeCalc));
S.stockCloses=S.stockCloses.filter(function(c){
    return c.month!==L.closeMonth});
S.stockCloses.unshift(L.closeDoc);
log("月结",L.closeDoc.no+" 期末库存值 "+money(L.closeDoc.closing)
    +" 成本结转 "+money(L.closeDoc.cogs));
save();
stockTab="settle";
render();
toast("月结单 "+L.closeDoc.no+(L.closeDoc.provisional
     ?" 暂估已生成（未到月底，可重算，不作下月期初）：期末库存值 "
     :" 已生成：期末库存值 ")
    +money(L.closeDoc.closing)+"，成本结转 "+money(L.closeDoc.cogs));
return null
}
function __fsh2050(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2051];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2053(L){
ensureStockCfg();
if(!S.stockCloses.length){toast("先生成月结单");return null}
L.ycsv=("月结单号,月份,状态,生成时间,期初库存值,入库金额,成本结转,损耗退货,盘点调整,期末库存值\n"
    +S.stockCloses.map(function(c){
      return[c.no,c.month,c.provisional?"暂估":"已月结",c.time,c.opening,c.inAmt,c.cogs,
       c.lossAmt,c.adjAmt,c.closing].map(function(v){
        return csvCell(v)
       }).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.ycsv,"库存月结单-"+today()+".xlsx");
toast("月结单已导出");
return null
}
function __fsh2052(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2053];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2055(L){
ensureStockCfg();
Object.assign(S.stockRules,{allowNegative:$("#sr-neg").checked,
    warnVoice:$("#sr-voice").checked,autoSoldout:$("#sr-soldout").checked,
    expireDays:parseInt($("#sr-expire").value,10)||3,
    costMode:$("#sr-cost").value,countCycle:$("#sr-cycle").value,
    approveAmt:parseFloat($("#sr-approve").value)||0,
    lossApproveAmt:parseFloat($("#sr-lossapprove").value)||0});
log("库存设置","自动扣减"+(S.stockRules.autoDeduct?"开":"关"));
save();
render();
toast("库存设置已保存");
return null
}
function __fsh2054(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2055];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2057(L){
ensureStockCfg();
L.sr=(window._stkReport);
if(!L.sr){toast("先打开库存报表再导出");return null}
L.srows=([["库存报表 · 进销存",L.sr.label],
    ["采购入库金额",Math.round(L.sr.inAmt*100)/100],
    ["出库成本",Math.round(L.sr.outAmt*100)/100],
    ["售出扣减成本",Math.round(L.sr.deductAmt*100)/100],
    ["损耗金额",Math.round(L.sr.lossAmt*100)/100],
    ["采购退货金额",Math.round(L.sr.retAmt*100)/100],
    ["菜品销售额",Math.round(L.sr.dishRev*100)/100],
    ["菜品食材成本",Math.round(L.sr.dishCost*100)/100],
    ["菜品毛利",Math.round((L.sr.dishRev-L.sr.dishCost)*100)/100],
    ["原料","分类","单位","期初","入库","出库/扣减","损耗/退货","盘点调整","期末","期末金额"]]);
S.inventory.forEach(function(i){
    var m=L.sr.moves[i.name]||{inn:0,out:0,loss:0,adj:0};
    var open=Math.round((i.qty-m.inn+m.out+m.loss-m.adj)*100)/100;
    L.srows.push([i.name,i.cat,i.unit,open,Math.round(m.inn*100)/100,
     Math.round(m.out*100)/100,Math.round(m.loss*100)/100,
     Math.round(m.adj*100)/100,i.qty,Math.round(i.qty*(i.cost||0)*100)/100])});
csvDownload("进销存报表-"+today()+".csv",L.srows);
toast("进销存报表已导出（"+L.sr.label+"）");
return null
}
function __fsh2056(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2057];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2059(L){
ensureStockCfg();
L.sr2=(window._stkReport);
if(!L.sr2){toast("先打开库存报表再打印");return null}
L.slines=(["库存报表 "+L.sr2.label+" "+today(),"------------------------------",
    "库存总值 "+money(L.sr2.totalVal),
    "采购入库 "+money(L.sr2.inAmt)+" · 出库成本 "+money(L.sr2.outAmt),
    "售出扣减成本 "+money(L.sr2.deductAmt)+" · 损耗 "+money(L.sr2.lossAmt),
    "菜品销售额 "+money(L.sr2.dishRev)+" · 食材成本 "+money(L.sr2.dishCost),
    "菜品毛利 "+money(L.sr2.dishRev-L.sr2.dishCost)
     +"（毛利率 "+(L.sr2.dishRev?((L.sr2.dishRev-L.sr2.dishCost)/L.sr2.dishRev*100).toFixed(1):0)+"%）",
    "------------------------------","进销存汇总"]);
S.inventory.forEach(function(i){
    var m=L.sr2.moves[i.name]||{inn:0,out:0,loss:0,adj:0};
    L.slines.push(i.name+" 期末 "+i.qty+i.unit+" · 入 "+Math.round(m.inn*100)/100
     +" · 出 "+Math.round(m.out*100)/100+" · 值 "+money(i.qty*(i.cost||0)))});
enqueuePrint("库存报表",L.slines.join("\n"),"前台","");
toast("库存报表已送打印");
return null
}
function __fsh2058(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2059];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2063(L){
L.__up.__up.sRows.push([L.i.name,L.i.cat1,L.i.cat2,L.i.cat3,L.i.unit,
     L.i.warehouse||"",L.i.qty,L.i.cost||0,L.i.supplier||"",L.i.expire||"",
     L.i.warn||0,L.i.location||"",L.i.barcode||"",L.i.maxQty||0,
     L.i.buyUnit||"",L.i.buyRate||1,L.i.shelfDays||0]);
}
function __fsc2067(L){
L.bs.forEach(function(b){L.__up.__up.sRows.push([L.i.name,L.i.cat1,L.i.cat2,L.i.cat3,
     L.i.unit,b.wh||L.i.warehouse||"",b.qty,b.price||0,L.i.supplier||"",
     b.expire||"",L.i.warn||0,L.i.location||"",L.i.barcode||"",
     L.i.maxQty||0,L.i.buyUnit||"",L.i.buyRate||1,L.i.shelfDays||0])})
}
function __fsc2071(L){
invCatMigrate(L.i);
L.bs=((L.i.batches||[]).filter(function(b){return b.qty>0}));
if(!L.bs.length){var __fshs2065=[__fsc2063],__fso2064=null;for(var __fsi2066=0;__fsi2066<__fshs2065.length;__fsi2066++){__fso2064=__fshs2065[__fsi2066](L);if(__fso2064)break}if(__fso2064){if(__fso2064.__r)return __fso2064;}}else{var __fshs2069=[__fsc2067],__fso2068=null;for(var __fsi2070=0;__fsi2070<__fshs2069.length;__fsi2070++){__fso2068=__fshs2069[__fsi2070](L);if(__fso2068)break}if(__fso2068){if(__fso2068.__r)return __fso2068;}}
}
function __fsd2062(Lup,__this,__args,i){var L={__up:Lup,__this:__this,__args:__args};L.i=i;var __hs=[__fsc2071];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp2061(L){return (function (i){return __fsd2062(L,this,arguments,i)})}
function __fsc2072(L){
ensureStockCfg();
L.sRows=([["原料","一级分类","二级分类","三级分类小类","单位","仓库","数量","成本价","供应商","批次效期","安全库存","库位","条码","库存上限","采购单位","采购换算","保质期天数"]]);
void((S.inventory).forEach(__fsp2061(L)));
impDownloadXlsx(L.sRows,S.store.name+"-当前库存-"+today()+".xlsx","当前库存");
toast("当前库存已导出（按批次，可改完再导入）");
return null
}
function __fsh2060(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2072];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2074(L){
L.stkTplRows=([["原料*","一级分类","二级分类","三级分类小类","单位","仓库","数量","成本价","供应商","批次效期","安全库存","库位","条码","库存上限","采购单位","采购换算","保质期天数"],
    ["提示：带*为必填，原料必填；分类按一级/二级/三级填（如 食材/肉类/猪肉）；同名多行按多批次；本行不用删，导入自动跳过"],
    ["鸭血","食材","冻品","速冻面点","盒","冷冻仓",10,6,"蔬菜配送中心","2027-01-31",3,"冷冻柜","","","","",30],
    ["五花肉","食材","肉类","猪肉","斤","冷藏仓",12,14,"鑫源肉类批发","2026-12-25",5,"冷藏柜","","","","",3]]);
if(L.act==="stock-template-xlsx")impDownloadXlsx(L.stkTplRows,"库存导入模板.xlsx");
   else csvDownload("库存导入模板.csv",L.stkTplRows);
toast("库存导入模板已下载，红色带*的是必填");
return null
}
function __fsh2073(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2074];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleStockAct=Object.create(null);
__T_handleStockAct["stock-filter"]=function(Lup,act,el,id){return __fsh2008(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-cat"]=function(Lup,act,el,id){return __fsh2010(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-cat-filter"]=function(Lup,act,el,id){return __fsh2012(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-move"]=function(Lup,act,el,id){return __fsh2014(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-move-do"]=function(Lup,act,el,id){return __fsh2016(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-loss"]=function(Lup,act,el,id){return __fsh2028(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-loss-do"]=function(Lup,act,el,id){return __fsh2030(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-edit"]=function(Lup,act,el,id){return __fsh2032(Lup,this,arguments,act,el,id)};
__T_handleStockAct["stock-edit-do"]=function(Lup,act,el,id){return __fsh2034(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-del"]=function(Lup,act,el,id){return __fsh2037(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-add"]=function(Lup,act,el,id){return __fsh2039(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-close-undo"]=function(Lup,act,el,id){return __fsh2042(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-tab"]=function(Lup,act,el,id){return __fsh2044(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-add-open"]=function(Lup,act,el,id){return __fsh2046(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-batches"]=function(Lup,act,el,id){return __fsh2048(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-close-do"]=function(Lup,act,el,id){return __fsh2050(Lup,this,arguments,act,el,id)};
__T_handleStockAct["stock-close-export"]=function(Lup,act,el,id){return __fsh2052(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-rules-save"]=function(Lup,act,el,id){return __fsh2054(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-report-export"]=function(Lup,act,el,id){return __fsh2056(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-report-print"]=function(Lup,act,el,id){return __fsh2058(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-export"]=function(Lup,act,el,id){return __fsh2060(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-template-xlsx"]=function(Lup,act,el,id){return __fsh2073(Lup,this,arguments,act,el,id)};__T_handleStockAct["stock-template"]=__T_handleStockAct["stock-template-xlsx"];
function handleStockAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleStockAct,L.act)?__T_handleStockAct[L.act]:__T_handleStockAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：采购模块动作（原 switch 内 po- 分支原样搬出） */
function __fsc1947(L){
ensureStockCfg();
L.pendingQty=({});
S.purchaseOrders.forEach(function(p){
    if(p.status!=="待到货"&&p.status!=="部分到货"
     &&p.status!=="申请待审批")return;
    (p.items||[]).forEach(function(x){
     var left=Math.max(0,x.qty-(x.receivedQty||0));
     L.pendingQty[x.name]=(L.pendingQty[x.name]||0)+left})});
L.lowItems=(S.inventory.filter(function(i){
    return i.qty<=i.warn&&invSuggest(i)>(L.pendingQty[i.name]||0)}));
if(!L.lowItems.length){
    toast(S.inventory.some(function(i){return i.qty<=i.warn})
     ?"低库存原料已有在途采购单覆盖，不用重复下单"
     :"没有低库存原料，不用补货");return null}
L.bySup=({});
}
function __fsc1948(L){
L.lowItems.forEach(function(i){var sup=i.supplier||"未设置供应商";
    if(!L.bySup[sup])L.bySup[sup]=[];
    L.bySup[sup].push({name:i.name,
     qty:Math.max(1,invSuggest(i)-(L.pendingQty[i.name]||0)),
     unit:i.unit,price:i.cost||0})});
L.poN=(0);
L.poNeedApprove=(0);
Object.keys(L.bySup).forEach(function(sup){
    var genAmt=L.bySup[sup].reduce(function(t,x){return t+x.qty*x.price},0);
    var genApprove=S.stockRules.approveAmt>0&&genAmt>S.stockRules.approveAmt;
    if(genApprove)L.poNeedApprove++;
    S.purchaseOrders.unshift({id:uid("po"),
     no:"CG"+localToday().replace(/-/g,"")+String(S.purchaseOrders.length+1).padStart(2,"0"),
     supplier:sup,status:genApprove?"申请待审批":"待到货",payStatus:"未付",createdAt:localToday()+" "+nowT(),items:L.bySup[sup]});L.poN++});
log("生成补货单",L.lowItems.length+" 项原料 "+L.poN+" 张单");
save();
stockTab="buy";
render();
toast("已按供应商生成 "+L.poN+" 张补货单，共 "+L.lowItems.length+" 项原料"
    +(L.poNeedApprove?"，其中 "+L.poNeedApprove+" 张超审批线待批准":""));
return null
}
function __fsh1946(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1947,__fsc1948];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1950(L){
ensureStockCfg();
L.poi=(S.inventory.filter(function(i){return i.id===$("#po-item").value})[0]);
L.poq=(parseFloat($("#po-qty").value)||0);
if(!L.poi||L.poq<=0){toast("选原料并填采购数量");return null}
S.purchaseOrders.unshift({id:uid("po"),
    no:"CG"+localToday().replace(/-/g,"")+String(S.purchaseOrders.length+1).padStart(2,"0"),
    supplier:$("#po-sup").value,status:"待到货",createdAt:localToday()+" "+nowT(),
    items:[{name:L.poi.name,qty:L.poq,unit:L.poi.unit,price:L.poi.cost||0}]});
render();
toast("采购单已下："+L.poi.name+" "+L.poq+L.poi.unit);
return null
}
function __fsh1949(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1950];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1952(L){
ensureStockCfg();
L.por=(S.purchaseOrders.filter(function(p){return p.id===L.id})[0]);
if(!L.por||L.por.status!=="待到货")return null
L.por.items.forEach(function(x){
    var inv=S.inventory.filter(function(i){return i.name===x.name})[0];
    if(inv&&x.qty>0){invAdd(inv,x.qty,Math.max(0,x.price||0),inv.expire);
     stockLedgerAdd("采购入库",inv,x.qty,L.por.no+" · "+L.por.supplier,
      r2(x.qty*Math.max(0,x.price||0)))}});
L.por.status="已到货";
L.por.receivedAt=localToday()+" "+nowT();
log("采购到货入库",L.por.no+" "+L.por.supplier);
render();
toast("采购单 "+L.por.no+" 已到货入库，库存已更新");
return null
}
function __fsh1951(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1952];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1954(L){
ensureStockCfg();
L.poe=(poById(L.id));
if(!L.poe)return null
if(["待到货","申请待审批"].indexOf(L.poe.status)<0){
    toast("采购单 "+L.poe.no+" 已"+L.poe.status+"，不能改量改价；到货后走退货");return null}
poModal({editId:L.poe.id,items:L.poe.items,supplier:L.poe.supplier,
    arrive:L.poe.arriveDate,docName:L.poe.docName});
return null
}
function __fsh1953(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1954];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1956(L){
ensureStockCfg();
L.poes=(poById(L.id));
if(!L.poes)return null
if(["待到货","申请待审批"].indexOf(L.poes.status)<0){
    toast("采购单 "+L.poes.no+" 已"+L.poes.status+"，不能修改");return null}
L.poeItems=([]);
$$("#poRows .po-item").forEach(function(row){
    var nm=row.querySelector(".po-name").value.replace(/（剩.*）$/,"");
    var q=parseFloat(row.querySelector(".po-qty").value)||0;
    var p=parseFloat(row.querySelector(".po-price").value)||0;
    var inv=invByName(nm);
    if(inv&&q>0)L.poeItems.push({name:nm,qty:q,unit:inv.unit,price:p})});
if(!L.poeItems.length){toast("填采购数量");return null}
L.poes.items=L.poeItems;
L.poes.supplier=$("#po-sup2").value;
L.poes.docName=($("#po-docname")||{}).value||L.poes.docName||"采购单";
}
function __fsc1957(L){
L.poes.arriveDate=($("#po-arrive")||{}).value||L.poes.arriveDate||"";
L.poeTotal=(L.poeItems.reduce(function(t,x){
    return t+x.qty*x.price},0));
L.poes.status=S.stockRules.approveAmt>0
    &&L.poeTotal>S.stockRules.approveAmt?"申请待审批":"待到货";
log("修改采购单",L.poes.no+" "+L.poes.supplier+" "+money(L.poeTotal));
save();
closeModal();
stockTab="buy";
render();
toast("采购单 "+L.poes.no+" 已修改，金额 "+money(L.poeTotal)
    +(L.poes.status==="申请待审批"?"，超审批线待批准":""));
return null
}
function __fsh1955(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1956,__fsc1957];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1959(L){
L._delpo=(poById(L.id));
if(!L._delpo)return null
L._poProtected=(["已到货","部分到货"].indexOf(L._delpo.status)>=0
    ||(L._delpo.payAmt||0)>0
    ||["已付","部分已付"].indexOf(L._delpo.payStatus)>=0
    ||(L._delpo.acceptances||[]).length>0
    ||(L._delpo.payments||[]).length>0
    ||(L._delpo.items||[]).some(function(x){
      return (x.receivedQty||0)>0}));
if(L._poProtected){
    toast("采购单 "+L._delpo.no+" 已到货/已付款，不能删除；"
     +"要冲账走采购退货，付款走供应商退款");return null}
}
function __fsc1960(L){
if(["申请待审批","待到货","已驳回","已取消"]
     .indexOf(L._delpo.status)>=0)poRestoreReq(L._delpo);
S.purchaseOrders=S.purchaseOrders.filter(function(p){return p.id!==L.id});
save();
render();
toast("采购单已删除");
return null
}
function __fsh1958(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1959,__fsc1960];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1962(L){
poModal();
return null
}
function __fsh1961(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1962];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1964(L){
poModal({name:L.el.getAttribute("data-name"),
   supplier:L.el.getAttribute("data-supplier"),
   price:parseFloat(L.el.getAttribute("data-price"))||0});
return null
}
function __fsh1963(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1964];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1966(L){
$("#poRows").insertAdjacentHTML("beforeend",poRowHtml({}));
poRefresh();
return null
}
function __fsh1965(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1966];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1968(L){
L.prow=(L.el.closest(".po-item"));
if(L.prow)L.prow.remove();
if(!$$("#poRows .po-item").length)
    $("#poRows").insertAdjacentHTML("beforeend",poRowHtml({}));
poRefresh();
return null
}
function __fsh1967(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1968];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1970(L){
ensureStockCfg();
L.poItems=([]);
$$("#poRows .po-item").forEach(function(row){
    var nm=row.querySelector(".po-name").value.replace(/（剩.*）$/,"");
    var q=parseFloat(row.querySelector(".po-qty").value)||0;
    var p=parseFloat(row.querySelector(".po-price").value)||0;
    var inv=invByName(nm);
    if(inv&&q>0)L.poItems.push({name:nm,qty:q,unit:inv.unit,price:p})});
if(!L.poItems.length){toast("填采购数量");return null}
L.poTotal=(L.poItems.reduce(function(t,x){
    return t+x.qty*x.price},0));
L.needApprove=(S.stockRules.approveAmt>0
    &&L.poTotal>S.stockRules.approveAmt);
S.purchaseOrders.unshift({id:uid("po"),
    no:"CG"+localToday().replace(/-/g,"")
     +String(S.purchaseOrders.length+1).padStart(2,"0"),
    supplier:$("#po-sup2").value,
    docName:($("#po-docname")||{}).value||"采购单",
    arriveDate:($("#po-arrive")||{}).value||"",
    reqId:($("#po-req-pick")||{}).value||"",
    status:L.needApprove?"申请待审批":"待到货",payStatus:"未付",
    createdAt:localToday()+" "+nowT(),items:L.poItems});
stk2Ensure();
}
