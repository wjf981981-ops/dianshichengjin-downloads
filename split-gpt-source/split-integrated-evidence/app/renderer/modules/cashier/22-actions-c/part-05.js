/* split-deep2: modules/cashier/22-actions-c.js 第2467-2775行 (part 5/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：烘焙供应模块动作（原 switch 内分支原样搬出） */
function handleBakeryCcAct(act,el,id,ctx,t,e){
 switch(act){
 case "bakery-cake-add":{
   var bb=ensureBakery();
   var cust=($("#bk-customer").value||"").trim();
   if(!cust){toast("填客户姓名");break}
   var bkCakeObj=bb.cakes.filter(function(c){return c.name===$("#bk-cake").value})[0];
    var bkAmtIn=Math.max(0,parseFloat($("#bk-amount").value)||0);
    var bkSizeM=bkCakeObj?String(bkCakeObj.sizes||"").match(new RegExp(String($("#bk-size").value).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^0-9]*(\\d+(?:\\.\\d+)?)")):null;
    var bkAmt=(bkAmtIn===128||!bkAmtIn)&&bkSizeM?parseFloat(bkSizeM[1]):bkAmtIn;
    bb.reservations.unshift({id:uid("bkr"),customer:cust,
    phone:($("#bk-phone").value||"").trim(),cake:$("#bk-cake").value,
    size:$("#bk-size").value,flavor:$("#bk-flavor").value,
    plaque:($("#bk-plaque").value||"").trim(),candle:$("#bk-candle").value,
    sugar:Math.max(0,parseInt($("#bk-sugar").value,10)||0),
    ice:Math.max(0,parseInt($("#bk-ice").value,10)||0),
    pickupDate:$("#bk-date").value||localToday(),
    pickupTime:$("#bk-time").value||"17:00",
    amount:bkAmt,deposit:Math.min(bkAmt,Math.max(0,parseFloat(($("#bk-deposit")||{}).value)||0)),tailInCart:false,
    note:($("#bk-note").value||"").trim(),status:"待制作"});
   log("蛋糕预订",cust+" "+$("#bk-cake").value+" "+$("#bk-size").value);
   save();render();toast("蛋糕预订已保存");break}
 case "bakery-cake-next":{
   var br=ensureBakery().reservations.filter(function(r){
    return r.id===id})[0];
   if(br){br.status=br.status==="待制作"?"制作中"
     :br.status==="制作中"?"待取货":"已取货";
    log("蛋糕预订",br.customer+" "+br.cake+" → "+br.status);
    save();render();toast(br.cake+"："+br.status)}break}
 case "bakery-cake-cancel":{
   var bc=ensureBakery().reservations.filter(function(r){
    return r.id===id})[0];
   if(bc){bc.status="已取消";save();render();toast("蛋糕预订已取消")}break}
 case "bakery-bake-add":{
   var bb2=ensureBakery();
   var itemName=($("#bk-bake-item").value||"").trim();
   if(!itemName){toast("填现烤产品");break}
   var days=Math.max(0,parseFloat($("#bk-bake-days").value)||0);
   var baked=new Date(),expire=new Date(baked.getTime()+days*86400000);
   var fmt=function(d){return d.getFullYear()+"-"
    +String(d.getMonth()+1).padStart(2,"0")+"-"
    +String(d.getDate()).padStart(2,"0")+" "
    +String(d.getHours()).padStart(2,"0")+":"
    +String(d.getMinutes()).padStart(2,"0")};
   bb2.batches.unshift({id:uid("bkb"),item:itemName,
    qty:Math.max(1,parseInt($("#bk-bake-qty").value,10)||1),
    bakedAt:fmt(baked),expireAt:fmt(expire),shelfDays:days,status:"在售"});
   log("现烤出炉",itemName+" 保质期 "+days+" 天");
   save();render();toast(itemName+" 已出炉登记");break}
 case "bakery-batch-sold":{
   var bs=ensureBakery().batches.filter(function(x){return x.id===id})[0];
   if(bs){bs.status="已售完";save();render();toast(bs.item+" 已售完")}break}
 case "bakery-batch-del":{
   var bd=ensureBakery();
   bd.batches=bd.batches.filter(function(x){return x.id!==id});
   save();render();toast("批次已下架");break}
 case "bakery-slice-weight":
   $("#bk-slice-weight").value=el.getAttribute("data-v");
   bakerySliceTotal();break;
 case "bakery-slice-add":{
   var sName=$("#bk-slice-item").value;
   var sPrice=Math.max(0,parseFloat($("#bk-slice-price").value)||0);
   var sWeight=parseFloat($("#bk-slice-weight").value)||0;
   var sCount=parseInt($("#bk-slice-count").value,10)||1;
   if(sWeight<=0){toast("填称重重量");break}
   var sTotal=Math.round(sPrice*sWeight*100)/100;
   S.fastCart.push({key:uid("i"),dishId:"",name:sName+"切片",
    price:sTotal,qty:1,note:sWeight+"斤 · 切"+sCount+"片",status:"new"});
   log("切片称重",sName+" "+sWeight+"斤 "+money(sTotal));
   save();view="fast";render();
   toast(sName+"切片 "+sWeight+"斤 "+money(sTotal)+" 已加入收银");break}
 case "bakery-cake-menu-add":{
   var bb3=ensureBakery();
   var nc=($("#bk-new-cake").value||"").trim();
   if(!nc){toast("填新蛋糕名");break}
   bb3.cakes.push({id:uid("ck"),name:nc,
    sizes:($("#bk-new-sizes").value||"").trim()||"6寸",
    price:parseFloat($("#bk-new-price").value)||0,
    shelfDays:parseFloat($("#bk-new-days").value)||2});
   save();render();toast(nc+" 已加入蛋糕价目");break}
 case "supplier-add":{ensureStockCfg();var supn=$("#sup-name").value.trim();
   if(!supn){toast("填供应商名");break}
   S.suppliers.unshift({id:uid("sup"),name:supn,contact:$("#sup-contact").value.trim(),
    phone:$("#sup-phone").value.trim(),cats:$("#sup-cats").value.trim(),terms:$("#sup-terms").value});
   render();toast("供应商已新增："+supn);break}
 case "supplier-del":{ensureStockCfg();
   var supDel=S.suppliers.filter(function(x){return x.id===id})[0];
   if(supDel){
    var supUsed=S.inventory.filter(function(i){
     return i.supplier===supDel.name}).length;
    var supPending=S.purchaseOrders.filter(function(p){
     return p.supplier===supDel.name
      &&(p.status==="待到货"||p.status==="部分到货")}).length;
    if(supUsed||supPending){
     toast(supDel.name+" 还供着 "+supUsed+" 种原料"
      +(supPending?"、有 "+supPending+" 张待到货采购单":"")
      +"，先改掉再删");break}}
   S.suppliers=S.suppliers.filter(function(x){return x.id!==id});
   save();render();toast("供应商已删除");break}
 case "cc-add-row":
   $("#ccRows").insertAdjacentHTML("beforeend",ccRowHtml({}));
   ccRefresh();break;
 case "cc-del-row":{var crow=el.closest(".cc-item");
   if(crow)crow.remove();
   if(!$$("#ccRows .cc-item").length)
    $("#ccRows").insertAdjacentHTML("beforeend",ccRowHtml({}));
   ccRefresh();break}
 case "cc-add-new":{ensureStockCfg();
   var cnn=$("#cc-new-name").value.trim();
   if(!cnn){toast("填新原料名");break}
   if(invByName(cnn)){toast("库存里已有 "+cnn+"，直接在上面选");break}
   var cni={id:uid("s"),name:cnn,cat:"其他",cat1:"其他",
    cat2:"其他",cat3:"其他",qty:0,
    unit:$("#cc-new-unit").value.trim()||"份",warn:0,
    cost:parseFloat($("#cc-new-price").value)||0,supplier:"",
    expire:"",location:"",loss:0,batches:[]};
   S.inventory.push(cni);save();
   $("#ccRows").insertAdjacentHTML("beforeend",
    ccRowHtml({invId:cni.id,name:cnn,qty:""}));
   ccRefresh();toast("原料已加到库存："+cnn);break}
 case "cc-save":{ensureStockCfg();
   var ccd=dishById(id);if(!ccd)break;
   var card=ccCollect();
   var merged={};
   card.items.forEach(function(x){
    var m=merged[x.invId];
    if(m){var inv0=invById(x.invId);
     var r1=unitRate(m.unit,inv0.unit,inv0)||1;
     var r2v=unitRate(x.unit,inv0.unit,inv0)||1;
     m.qty=r2(m.qty+x.qty*r2v/r1)}
    else merged[x.invId]=x});
   card.items=Object.keys(merged).map(function(k){return merged[k]});
   var calc=costCardCalc(ccd,card);
   if(!card.items.length||calc.total<=0){
    toast("先绑定原料并填每份用量");break}
   ccd.costCard={items:card.items,seasoning:card.seasoning,
    labor:card.labor,other:card.other,updated:localToday()};
   ccd.cost=calc.total;
   var crec=S.recipes.filter(function(r){return r.dish===ccd.name})[0];
   if(!crec){crec={id:uid("rc"),dish:ccd.name,items:[]};
    S.recipes.unshift(crec)}
   crec.items=card.items.map(function(x){
    var inv=invById(x.invId);
    return {invId:x.invId,name:inv?inv.name:x.name,
     qty:Math.round(ccEffQty(x)*1000)/1000,unit:inv?inv.unit:x.unit}});
   log("成本卡",ccd.name+" 每份成本 "+money(calc.total)
    +" 毛利率 "+calc.margin+"%");
   save();closeModal();stockTab="cost";render();
   toast("成本卡已保存："+ccd.name+" 每份成本 "+money(calc.total)
    +"，毛利率 "+calc.margin+"%");break}
 case "cc-clear":{ensureStockCfg();
   var ccl=dishById(id);if(!ccl)break;
   delete ccl.costCard;
   S.recipes=S.recipes.filter(function(r){return r.dish!==ccl.name});
   save();closeModal();stockTab="cost";render();
   toast("成本卡已清空："+ccl.name);break}
 case "cc-cat":ccCat=id;render();revealId("stkRecipe");break;
 case "cc-filter-btn":ccQ=$("#cc-q").value.trim();
   ccFilter=$("#cc-filter").value;render();break;
 case "cc-export":{ensureStockCfg();
   var ccsv="菜名,分类,售价,原料成本,调料成本,人工成本,其他成本,每份总成本,毛利额,毛利率,原料明细\n"
    +S.dishes.map(function(d){
      var card=costCardOf(d),c=costCardCalc(d,card);
      return[d.name,d.cat,d.price,c.material,c.seasoning,c.labor,
       c.other,c.total,r2(d.price-c.total),c.margin+"%",
       card.items.map(function(x){
        return x.name+(x.bound?"":"（未绑定）")+" 净"+x.qty+x.unit
         +(x.loss?" 损耗"+x.loss+"%":"")
         +(x.yield&&x.yield!==100?" 出成率"+x.yield+"%":"")
         +" 扣"+(Math.round(ccEffQty(x)*1000)/1000)
         +(x.inv?x.inv.unit:"")+" 单价"+x.price+"/"+x.unit
         +(x.priceLock!=null?"锁定价":"跟随库存价")}).join("、")]
       .map(csvCell).join(",")}).join("\n");
   impDownloadXlsxFromCsv(ccsv,"成本卡-"+today()+".xlsx");
   toast("成本卡已导出 "+S.dishes.length+" 道菜");break}
 case "supplier-open":supplierModal(id);break;
 case "supplier-save":{ensureStockCfg();
   var supName=$("#sup-name").value.trim();
   if(!supName){toast("填供应商名");break}
   var supOld=id?S.suppliers.filter(function(x){
    return x.id===id})[0]:null;
   if(S.suppliers.some(function(x){
     return x.name===supName&&(!supOld||x.id!==supOld.id)})){
    toast("已有这个供应商");break}
   var supData={name:supName,contact:$("#sup-contact").value.trim(),
    phone:$("#sup-phone").value.trim(),
    address:($("#sup-address")||{}).value?$("#sup-address").value.trim():"",
    cats:$("#sup-cats").value.trim(),terms:$("#sup-terms").value,
    qual:($("#sup-qual")||{}).value?$("#sup-qual").value.trim():"",
    qualExpire:($("#sup-qual-exp")||{}).value||"",
    score:parseFloat(($("#sup-score")||{}).value)||""};
   if(supOld){
    if(supOld.name!==supName){
     S.inventory.forEach(function(i){
      if(i.supplier===supOld.name)i.supplier=supName});
     S.purchaseOrders.forEach(function(p){
      if(p.supplier===supOld.name)p.supplier=supName})}
    Object.assign(supOld,supData)}
   else S.suppliers.unshift(Object.assign({id:uid("sup")},supData));
   save();closeModal();if(stockTab!=="set")stockTab="sup";render();
   toast("供应商已保存："+supName);break}
 case "issue-open":issueModal();break;
 case "issue-row-add":
   $("#issueRows").insertAdjacentHTML("beforeend",issueRowHtml());break;
 case "issue-row-del":{var irow=el.closest(".issue-item");
   if(irow)irow.remove();
   if(!$$("#issueRows .issue-item").length)
    $("#issueRows").insertAdjacentHTML("beforeend",issueRowHtml());
   break}
 case "issue-save":{ensureStockCfg();if(stockLockedBlock())break;
   var issueDept=$("#issue-dept").value.trim();
   if(!issueDept){toast("填领料部门 / 门店");break}
   var issueItems=[],issueBad="",issueSum={};
   $$("#issueRows .issue-item").forEach(function(row){
    var inv=invById(row.querySelector(".issue-name").value);
    var q=parseFloat(row.querySelector(".issue-qty").value)||0;
    if(!inv||q<=0)return;
    /* 同一原料多行先汇总再校验，重复行不能绕过库存扣成负数 */
    issueSum[inv.id]=r3((issueSum[inv.id]||0)+q);
    if(issueSum[inv.id]>inv.qty+0.0001)
     issueBad=inv.name+" 只有 "+inv.qty+inv.unit
      +"，领料合计 "+issueSum[inv.id]+inv.unit;
    issueItems.push({inv:inv,qty:q})});
   if(issueBad){toast(issueBad);break}
   if(!issueItems.length){toast("填领料数量");break}
   var issueNo="LL"+localToday().replace(/-/g,"")
    +String((S.issueSheets||[]).length+1).padStart(2,"0");
   var issueAmt=0;
   var issueDocItems=issueItems.map(function(x){
    var amt=r2(invConsume(x.inv,x.qty));
    issueAmt+=amt;
    stockLedgerAdd("领料出库",x.inv,-x.qty,
     "领料 "+issueNo+" · "+issueDept,-amt,
     {by:($("#issue-by")||{}).value.trim()||undefined});
    return {invId:x.inv.id,name:x.inv.name,qty:x.qty,
     unit:x.inv.unit,amt:amt}});
   S.issueSheets.unshift({id:uid("ll"),no:issueNo,
    time:localToday()+" "+nowT(),dept:issueDept,
    by:$("#issue-by").value.trim(),note:$("#issue-note").value.trim(),
    items:issueDocItems,amt:r2(issueAmt)});
   log("领料",issueNo+" "+issueDept+" "+issueDocItems.length
    +" 种 "+money(issueAmt));
   save();closeModal();stockTab="transfer";render();
   toast("领料单 "+issueNo+" 已出库，金额 "+money(issueAmt));break}
 case "semi-open":semiModal();break;
 case "semi-row-add":
   $("#semiRows").insertAdjacentHTML("beforeend",semiRowHtml());break;
 case "semi-row-del":{var srow=el.closest(".semi-item");
   if(srow)srow.remove();
   if(!$$("#semiRows .semi-item").length)
    $("#semiRows").insertAdjacentHTML("beforeend",semiRowHtml());
   break}
 case "semi-save":{ensureStockCfg();if(stockLockedBlock())break;
   var semiName=$("#semi-name").value.trim();
   var semiOut=parseFloat($("#semi-out").value)||0;
   var semiUnit=$("#semi-unit").value.trim()||"份";
   if(!semiName){toast("填半成品名");break}
   if(semiOut<=0){toast("填产出数量");break}
   var semiItems=[],semiCost=0,semiInQty=0,semiBad="";
   $$("#semiRows .semi-item").forEach(function(row){
    var q=parseFloat(row.querySelector(".semi-qty").value)||0;
    var inv=invById(row.querySelector(".semi-name").value);
    var nm=inv?inv.name:"";
    if(!inv||q<=0)return;
    if(q>inv.qty)semiBad=nm+" 库存只有 "+inv.qty+inv.unit;
    semiItems.push({invId:inv.id,name:nm,qty:q,unit:inv.unit,inv:inv});
    semiCost+=q*(inv.cost||0);semiInQty+=q});
   if(semiBad){toast(semiBad);break}
   if(!semiItems.length){toast("填领用原料数量");break}
   semiItems.forEach(function(x){
    var samt=invConsume(x.inv,x.qty);
    stockLedgerAdd("出库",x.inv,-x.qty,"半成品加工领料 · "+semiName,-samt)});
   var semiItem=invByName(semiName);
   if(!semiItem){
    semiItem={id:uid("s"),name:semiName,cat:"自制半成品",
     cat1:"半成品",cat2:"自制半成品",cat3:"酱料半成品",qty:0,
     unit:semiUnit,warn:0,maxQty:0,cost:0,barcode:"",
     warehouse:"后厨仓",buyUnit:semiUnit,buyRate:1,
     shelfDays:parseInt($("#semi-shelf").value,10)||3,
     supplier:"",expire:"",location:"",loss:0,batches:[]};
    S.inventory.unshift(semiItem)}
   semiItem.cat1="半成品";semiItem.cat2=semiItem.cat2||"自制半成品";
   semiItem.cat3=semiItem.cat3||"酱料半成品";semiItem.cat=semiItem.cat2;
   semiItem.semiRecipe={outQty:semiOut,unit:semiUnit,
    items:semiItems.map(function(x){
     return {invId:x.invId,name:x.name,qty:x.qty,unit:x.unit}}),
    updated:localToday()};
   var semiUnitCost=r2(semiCost/semiOut);
   invAdd(semiItem,semiOut,semiUnitCost,
    daysFromNow(parseInt($("#semi-shelf").value,10)||3));
   stockLedgerAdd("入库",semiItem,semiOut,
    "半成品加工入库 · 单位成本 "+money(semiUnitCost),r2(semiCost));
   var semiJob={id:uid("bj"),
    no:"BJ"+localToday().replace(/-/g,"")
     +String(S.semiJobs.length+1).padStart(2,"0"),
    time:localToday()+" "+nowT(),name:semiName,outQty:semiOut,
    unit:semiUnit,unitCost:semiUnitCost,
    yieldRate:semiInQty?Math.round(semiOut/semiInQty*1000)/10:0,
    items:semiItems.map(function(x){
     return {invId:x.invId,name:x.name,qty:x.qty,unit:x.unit}})};
   S.semiJobs.unshift(semiJob);
   log("半成品加工",semiJob.no+" "+semiName+" "+semiOut+semiUnit
    +" 出成率 "+semiJob.yieldRate+"%");
   save();closeModal();stockTab="transfer";render();
   toast("半成品已入库："+semiName+" "+semiOut+semiUnit
    +"，出成率 "+semiJob.yieldRate+"%，单位成本 "
    +money(semiUnitCost));break}
 }
}
