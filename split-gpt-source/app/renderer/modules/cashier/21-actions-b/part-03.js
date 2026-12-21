/* split-deep2: modules/cashier/21-actions-b.js 第1232-1909行 (part 3/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：库存模块动作（原 switch 内 stock- 分支原样搬出） */
function handleStockAct(act,el,id){
 switch(act){
 case "stock-filter":stockQ=$("#stk-q").value.trim();stockStatus=$("#stk-status").value;render();break;
 case "stock-cat":stockCat=id;stockCat2="全部";stockCat3="全部";render();break;
 case "stock-cat-filter":
   stockCat=$("#stk-cat1").value;stockCat2=$("#stk-cat2").value;
   stockCat3=$("#stk-cat3").value;render();break;
 case "stock-move":{ensureStockCfg();
   var sm=S.inventory.filter(function(i){return i.id===id})[0];
   var kind=el.getAttribute("data-kind");
   var titles={in:"入库",out:"出库",loss:"登记损耗"};
   showModal("<h2>"+titles[kind]+" · "+esc(sm.name)+"</h2>"
    +"<p class='muted'>当前库存 "+sm.qty+" "+esc(sm.unit)+" · 预警线 "+sm.warn
    +" · 成本 "+money(sm.cost||0)+"/"+esc(sm.unit)+"</p>"
    +'<label class="f"><span>'+titles[kind]+"数量（"+esc(sm.unit)+'）</span>'
    +'<input id="sm-qty" type="number" step="0.1" value="'+(kind==="in"?10:1)+'" min="0"></label>'
    +(kind==="in"?'<label class="f"><span>入库类型</span><select id="sm-intype">'
      +"<option>采购入库</option><option>后厨退料</option><option>调拨退回</option><option>其他入库</option></select></label>"
      +'<label class="f"><span>供应商</span><select id="sm-sup">'
      +S.suppliers.map(function(s){return '<option'+(sm.supplier===s.name?" selected":"")+">"+esc(s.name)+"</option>"}).join("")
      +'</select></label><label class="f"><span>进货单价（元/'+esc(sm.unit)+'）</span>'
      +'<input id="sm-price" type="number" step="0.1" value="'+(sm.cost||0)+'"></label>'
      +'<label class="f"><span>到期日期</span><input id="sm-expire" type="date" value="'+esc(sm.expire||daysFromNow(30))+'"></label>':"")
    +(sm.buyUnit&&sm.buyUnit!==sm.unit&&sm.buyRate>1
      ?'<label class="f"><span>按哪个单位填数量</span><select id="sm-unitmode">'
       +'<option value="stock">库存单位（'+esc(sm.unit)+'）</option>'
       +'<option value="buy">采购单位（'+esc(sm.buyUnit)+"，1"
       +esc(sm.buyUnit)+"="+sm.buyRate+esc(sm.unit)+"）</option></select></label>":"")
    +(kind==="out"?'<label class="f"><span>出库用途</span><select id="sm-note">'
      +"<option>后厨领用</option><option>宴会备料</option><option>员工餐</option><option>调拨其他门店</option></select></label>"
      +'<label class="f"><span>领用人 / 调拨到哪家店</span><input id="sm-who" placeholder="领用人姓名，或调拨的目标门店"></label>':"")
    +(kind==="loss"?'<label class="f"><span>损耗原因</span><select id="sm-note">'
      +"<option>变质过期</option><option>操作损耗</option><option>称重误差</option><option>盘点差异</option><option>破损洒漏</option></select></label>"
      +(S.stockRules.lossApproveAmt>0
        ?'<label class="switch"><input type="checkbox" id="sm-approved"> 损耗金额超过 '
         +money(S.stockRules.lossApproveAmt)+' 时老板已审批</label>':""):"")
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="stock-move-do" data-kind="'+kind+'" data-id="'+id+'">确认'+titles[kind]+"</button></div>");break}
 case "stock-move-do":{ensureStockCfg();if(stockLockedBlock())break;
   var smd=invById(id);
   var mkind=el.getAttribute("data-kind");
   var mq=parseFloat($("#sm-qty").value)||0;
   if(mq<=0){toast("填数量");break}
   var umEl=$("#sm-unitmode");
   if(umEl&&umEl.value==="buy")mq=r2(mq*(smd.buyRate||1));
   if(mkind==="in"){
    var smExp=$("#sm-expire").value||smd.expire;
    if(smExp&&smExp<localToday()){
     toast(smd.name+"已过期不能入库");break}
    smd.supplier=$("#sm-sup").value;
    var mp=parseFloat($("#sm-price").value)||0;
    var oldCost=smd.cost||0;
    invAdd(smd,mq,mp,smExp);
    /* T261 流水金额按实际入库金额（量x进价），不按入库后加权成本 */
    stockLedgerAdd("入库",smd,mq,(($("#sm-intype")||{}).value||"采购入库")
     +" · 供应商 "+smd.supplier
     +" 单价 "+money(mp)+" · 成本价 "+money(oldCost)
     +" → "+money(smd.cost||0)+"（"+S.stockRules.costMode+"）",
     r2(mq*(mp>0?mp:oldCost)));
    log("库存入库",smd.name+" +"+mq+smd.unit)}
   else{if(!S.stockRules.allowNegative&&mq>smd.qty){
     toast("库存只有 "+smd.qty+smd.unit+"，库存不足");break}
    if(mkind==="loss"&&S.stockRules.lossApproveAmt>0
     &&mq*(smd.cost||0)>S.stockRules.lossApproveAmt
     &&!($("#sm-approved")||{}).checked){
     toast("这笔损耗 "+money(mq*(smd.cost||0))
      +" 超过审批线，老板审批后勾上再确认");break}
    invConsume(smd,mq);
    if(mkind==="loss"){smd.loss=r2((smd.loss||0)+mq);
     stockLedgerAdd("损耗",smd,-mq,$("#sm-note").value);
     log("库存损耗",smd.name+" "+mq+smd.unit
      +"（"+$("#sm-note").value+"）")}
    else{var who=($("#sm-who")||{}).value||"";
     stockLedgerAdd("出库",smd,-mq,$("#sm-note").value
      +(who.trim()?" · "+who.trim():""));
     log("库存出库",smd.name+" -"+mq+smd.unit)}}
   save();closeModal();render();
   toast(smd.name+" 库存已更新：剩 "+smd.qty+smd.unit);
   if(smd.qty<=smd.warn&&S.stockRules.warnVoice)
    announce("stock","库存预警，"+smd.name+" 只剩 "+smd.qty+smd.unit);
   break}
 case "stock-loss":{var sl=S.inventory.filter(function(i){return i.id===id})[0];
   showModal("<h2>登记损耗 · "+esc(sl.name)+"</h2><p class='muted'>当前库存 "+sl.qty+" "+esc(sl.unit)+"</p>"
    +'<label class="f"><span>损耗数量（'+esc(sl.unit)+'）</span><input id="loss-qty" type="number" value="1" min="0"></label>'
    +'<label class="f"><span>原因</span><select id="loss-reason"><option>变质过期</option><option>操作损耗</option><option>称重误差</option><option>盘点差异</option></select></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="stock-loss-do" data-id="'+id+'">确认登记</button></div>');break}
 case "stock-loss-do":{ensureStockCfg();if(stockLockedBlock())break;var sl2=S.inventory.filter(function(i){return i.id===id})[0];
   var lq=parseFloat($("#loss-qty").value)||0;
   if(lq<=0){toast("填损耗数量");break}
   lq=Math.min(lq,sl2.qty);invConsume(sl2,lq);
   sl2.loss=r2((sl2.loss||0)+lq);
   stockLedgerAdd("损耗",sl2,-lq,$("#loss-reason").value);
   log("库存损耗",sl2.name+" "+lq+sl2.unit+"（"+$("#loss-reason").value+"）");
   save();closeModal();render();toast("损耗已登记");break}
 case "stock-edit":{ensureStockCfg();
   var se=S.inventory.filter(function(i){return i.id===id})[0];
   showModal("<h2>编辑原料 · "+esc(se.name)+"</h2>"
    +'<div class="mp-form">'
    +'<label class="f"><span>原料名</span><input id="se-name" value="'+esc(se.name)+'"></label>'
    +cat3FieldsHtml("se",se)
    +'<label class="f"><span>库存数量</span><input id="se-qty" type="number" step="0.1" value="'+se.qty+'"></label>'
    +'<label class="f"><span>单位</span><input id="se-unit" value="'+esc(se.unit)+'"></label>'
    +'<label class="f"><span>预警线</span><input id="se-warn" type="number" step="0.1" value="'+se.warn+'"></label>'
    +'<label class="f"><span>成本价</span><input id="se-cost" type="number" step="0.1" value="'+(se.cost||0)+'"></label>'
    +'<label class="f"><span>供应商</span><select id="se-sup"><option value="">未设置</option>'
    +S.suppliers.map(function(s){return '<option'+(se.supplier===s.name?" selected":"")+">"+esc(s.name)+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>到期日期</span><input id="se-expire" type="date" value="'+esc(se.expire||"")+'"></label>'
    +'<label class="f"><span>存放位置</span><input id="se-loc" value="'+esc(se.location||"")+'"></label>'
    +'<label class="f"><span>条码</span><input id="se-barcode" value="'+esc(se.barcode||"")+'"></label>'
    +'<label class="f"><span>所在仓库</span><select id="se-warehouse">'
    +S.warehouses.map(function(w){
      return "<option"+(se.warehouse===w?" selected":"")+">"+esc(w)+"</option>"}).join("")
    +"</select></label>"
    +'<label class="f"><span>采购单位</span><input id="se-buyunit" value="'+esc(se.buyUnit||se.unit)+'"></label>'
    +'<label class="f"><span>换算（1采购单位=几库存单位）</span><input id="se-buyrate" type="number" step="0.01" value="'+(se.buyRate||1)+'"></label>'
    +'<label class="f"><span>保质期（天）</span><input id="se-shelf" type="number" value="'+(se.shelfDays||0)+'"></label>'
    +'<label class="f"><span>库存上限（0=不提醒）</span><input id="se-max" type="number" step="0.1" value="'+(se.maxQty||0)+'"></label>'
    +"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="stock-edit-do" data-id="'+id+'">保存</button></div>',true);
   cat3Bind("se");break}
 case "stock-edit-do":{ensureStockCfg();
   var sed=invById(id);if(!sed)break;
   var newName=$("#se-name").value.trim()||sed.name;
   if(newName!==sed.name){
    if(invByName(newName)){toast("已有原料 "+newName);break}
    S.recipes.forEach(function(r){r.items.forEach(function(x){
     if(x.name===sed.name)x.name=newName})});
    S.dishes.forEach(function(d){
     if(d.costCard&&d.costCard.items)d.costCard.items.forEach(
      function(x){if(x.name===sed.name)x.name=newName})});
    S.purchaseOrders.forEach(function(p){p.items.forEach(function(x){
     if(x.name===sed.name)x.name=newName})});
    S.inventory.forEach(function(i){
     if(i.semiRecipe)i.semiRecipe.items.forEach(function(x){
      if(x.invId===sed.id)x.name=newName})});
    sed.name=newName}
   var seCats=cat3Read("se");
   sed.cat=seCats.cat;sed.cat1=seCats.cat1;
   sed.cat2=seCats.cat2;sed.cat3=seCats.cat3;
   sed.unit=$("#se-unit").value.trim()||sed.unit;
   sed.warn=Math.max(0,parseFloat($("#se-warn").value)||0);
   sed.supplier=$("#se-sup").value;sed.expire=$("#se-expire").value;
   sed.location=$("#se-loc").value.trim();
   sed.barcode=$("#se-barcode").value.trim();
   sed.warehouse=$("#se-warehouse").value;
   sed.buyUnit=$("#se-buyunit").value.trim()||sed.unit;
   sed.buyRate=Math.max(0.01,parseFloat($("#se-buyrate").value)||1);
   sed.shelfDays=Math.max(0,parseInt($("#se-shelf").value,10)||0);
   sed.maxQty=Math.max(0,parseFloat($("#se-max").value)||0);
   var newCost=Math.max(0,parseFloat($("#se-cost").value)||0);
   if(newCost!==(sed.cost||0)){
    (sed.batches||[]).forEach(function(bt){bt.price=newCost});
    sed.cost=newCost}
   var newQty=Math.max(0,parseFloat($("#se-qty").value)||0);
   var qDiff=r2(newQty-sed.qty);
   if(qDiff>0){invAdd(sed,qDiff,newCost,sed.expire);
    stockLedgerAdd("盘点调整",sed,qDiff,"编辑原料改数量")}
   else if(qDiff<0){invConsume(sed,-qDiff);
    stockLedgerAdd("盘点调整",sed,qDiff,"编辑原料改数量")}
   invSync(sed);
   log("编辑原料",sed.name);save();closeModal();render();
   toast("原料已保存："+sed.name);break}
 case "stock-del":{ensureStockCfg();
   var sd=invById(id);if(!sd)break;
   var usedN=S.dishes.filter(function(d){
     return costCardOf(d).items.some(function(x){
      return x.invId===sd.id})}).length;
   if(!confirm("删除原料「"+sd.name+"」？当前库存 "+sd.qty+sd.unit
     +"、库存值 "+money(sd.qty*(sd.cost||0))
     +(usedN?"，"+usedN+" 道菜成本卡会标红未绑定":"")+"。删了不能恢复。"))break;
   S.inventory=S.inventory.filter(function(i){return i.id!==id});
   log("删除原料",sd.name);save();render();
   toast("已删除原料 "+sd.name
    +(usedN?"，"+usedN+" 道菜成本卡里标红未绑定，去重新绑定":""));break}
 case "stock-add":{ensureStockCfg();
   var sn=$("#st-name").value.trim();
   if(!sn){toast("填原料名");break}
   if(invByName(sn)){toast("已有这个原料，在卡片上点入库");break}
   var stCats=cat3Read("st");
   var newItem={id:uid("s"),name:sn,cat:stCats.cat,cat1:stCats.cat1,
    cat2:stCats.cat2,cat3:stCats.cat3,
    qty:0,spec:($("#st-spec")||{}).value?$("#st-spec").value.trim():"",
    unit:$("#st-unit").value.trim()||"份",
    buyUnit:$("#st-buyunit").value.trim()
     ||$("#st-unit").value.trim()||"份",
    buyRate:Math.max(0.01,parseFloat($("#st-buyrate").value)||1),
    warn:Math.max(0,parseFloat($("#st-warn").value)||0),
    maxQty:Math.max(0,parseFloat($("#st-max").value)||0),
    cost:Math.max(0,parseFloat($("#st-cost").value)||0),
    barcode:$("#st-barcode").value.trim(),
    shelfDays:parseInt($("#st-shelf").value,10)||0,
    supplier:$("#st-sup").value,expire:$("#st-expire").value,
    location:$("#st-loc").value.trim(),warehouse:$("#st-warehouse").value,loss:0,batches:[]};
   var addQty=Math.max(0,parseFloat($("#st-qty").value)||0);
   if(addQty>0&&newItem.expire&&newItem.expire<localToday()){
    toast(sn+"已过期不能入库");break}
   S.inventory.unshift(newItem);
   if(addQty>0)invAdd(newItem,addQty,newItem.cost,newItem.expire);
   stockLedgerAdd("新增原料",newItem,addQty,"手工新增");
   log("新增原料",sn);save();closeModal();if(stockTab!=="set")stockTab="list";render();
   toast("原料已新增："+sn);break}
 case "stock-close-undo":{ensureStockCfg();
   var undoDoc=(S.stockCloses||[]).filter(function(c){
    return c.id===id})[0];
   S.stockCloses=(S.stockCloses||[]).filter(function(c){
    return c.id!==id});
   if(undoDoc)log("反月结",undoDoc.no+" "+undoDoc.month);
   save();stockTab="settle";render();
   toast("已反月结，改完重新生成月结单");break}
   case "stock-tab":{var _sv=el.getAttribute("data-v")||"list";
   if(_sv.indexOf("crep:")===0){window._stkRepSet="chain";repSubByCat.stock=_sv.slice(5);stockTab="report"}
   else if(_sv.indexOf("rep:")===0){window._stkRepSet="main";repSubByCat.stock=_sv.slice(4);stockTab="report"}
   else stockTab=_sv}
   if(view!=="stock")view="stock";render();break;
 case "stock-add-open":stockAddModal();break;
 case "stock-batches":stockBatchesModal(id);break;
 case "stock-close-do":{ensureStockCfg();
   var closeMonth=stockCloseTarget().month;
   var closeCalc=stockCloseCalc(closeMonth);
   var closeDoc=Object.assign({id:uid("yj"),
    no:"YJ"+closeMonth.replace("-",""),
    time:localToday()+" "+nowT()},closeCalc);
   S.stockCloses=S.stockCloses.filter(function(c){
    return c.month!==closeMonth});
   S.stockCloses.unshift(closeDoc);
   log("月结",closeDoc.no+" 期末库存值 "+money(closeDoc.closing)
    +" 成本结转 "+money(closeDoc.cogs));
   save();stockTab="settle";render();
   toast("月结单 "+closeDoc.no+(closeDoc.provisional
     ?" 暂估已生成（未到月底，可重算，不作下月期初）：期末库存值 "
     :" 已生成：期末库存值 ")
    +money(closeDoc.closing)+"，成本结转 "+money(closeDoc.cogs));break}
 case "stock-close-export":{ensureStockCfg();
   if(!S.stockCloses.length){toast("先生成月结单");break}
   var ycsv="月结单号,月份,状态,生成时间,期初库存值,入库金额,成本结转,损耗退货,盘点调整,期末库存值\n"
    +S.stockCloses.map(function(c){
      return[c.no,c.month,c.provisional?"暂估":"已月结",c.time,c.opening,c.inAmt,c.cogs,
       c.lossAmt,c.adjAmt,c.closing].map(function(v){
        return csvCell(v)
       }).join(",")}).join("\n");
   impDownloadXlsxFromCsv(ycsv,"库存月结单-"+today()+".xlsx");
   toast("月结单已导出");break}
 case "stock-rules-save":{ensureStockCfg();
   Object.assign(S.stockRules,{allowNegative:$("#sr-neg").checked,
    warnVoice:$("#sr-voice").checked,autoSoldout:$("#sr-soldout").checked,
    expireDays:parseInt($("#sr-expire").value,10)||3,
    costMode:$("#sr-cost").value,countCycle:$("#sr-cycle").value,
    approveAmt:parseFloat($("#sr-approve").value)||0,
    lossApproveAmt:parseFloat($("#sr-lossapprove").value)||0});
   log("库存设置","自动扣减"+(S.stockRules.autoDeduct?"开":"关"));
   save();render();toast("库存设置已保存");break}
 case "stock-report-export":{ensureStockCfg();var sr=window._stkReport;
   if(!sr){toast("先打开库存报表再导出");break}
   var srows=[["库存报表 · 进销存",sr.label],
    ["采购入库金额",Math.round(sr.inAmt*100)/100],
    ["出库成本",Math.round(sr.outAmt*100)/100],
    ["售出扣减成本",Math.round(sr.deductAmt*100)/100],
    ["损耗金额",Math.round(sr.lossAmt*100)/100],
    ["采购退货金额",Math.round(sr.retAmt*100)/100],
    ["菜品销售额",Math.round(sr.dishRev*100)/100],
    ["菜品食材成本",Math.round(sr.dishCost*100)/100],
    ["菜品毛利",Math.round((sr.dishRev-sr.dishCost)*100)/100],
    ["原料","分类","单位","期初","入库","出库/扣减","损耗/退货","盘点调整","期末","期末金额"]];
   S.inventory.forEach(function(i){
    var m=sr.moves[i.name]||{inn:0,out:0,loss:0,adj:0};
    var open=Math.round((i.qty-m.inn+m.out+m.loss-m.adj)*100)/100;
    srows.push([i.name,i.cat,i.unit,open,Math.round(m.inn*100)/100,
     Math.round(m.out*100)/100,Math.round(m.loss*100)/100,
     Math.round(m.adj*100)/100,i.qty,Math.round(i.qty*(i.cost||0)*100)/100])});
   csvDownload("进销存报表-"+today()+".csv",srows);
   toast("进销存报表已导出（"+sr.label+"）");break}
 case "stock-report-print":{ensureStockCfg();var sr2=window._stkReport;
   if(!sr2){toast("先打开库存报表再打印");break}
   var slines=["库存报表 "+sr2.label+" "+today(),"------------------------------",
    "库存总值 "+money(sr2.totalVal),
    "采购入库 "+money(sr2.inAmt)+" · 出库成本 "+money(sr2.outAmt),
    "售出扣减成本 "+money(sr2.deductAmt)+" · 损耗 "+money(sr2.lossAmt),
    "菜品销售额 "+money(sr2.dishRev)+" · 食材成本 "+money(sr2.dishCost),
    "菜品毛利 "+money(sr2.dishRev-sr2.dishCost)
     +"（毛利率 "+(sr2.dishRev?((sr2.dishRev-sr2.dishCost)/sr2.dishRev*100).toFixed(1):0)+"%）",
    "------------------------------","进销存汇总"];
   S.inventory.forEach(function(i){
    var m=sr2.moves[i.name]||{inn:0,out:0,loss:0,adj:0};
    slines.push(i.name+" 期末 "+i.qty+i.unit+" · 入 "+Math.round(m.inn*100)/100
     +" · 出 "+Math.round(m.out*100)/100+" · 值 "+money(i.qty*(i.cost||0)))});
   enqueuePrint("库存报表",slines.join("\n"),"前台","");
   toast("库存报表已送打印");break}
 case "stock-export":{ensureStockCfg();
   var sRows=[["原料","一级分类","二级分类","三级分类小类","单位","仓库","数量","成本价","供应商","批次效期","安全库存","库位","条码","库存上限","采购单位","采购换算","保质期天数"]];
   S.inventory.forEach(function(i){
    invCatMigrate(i);
    var bs=(i.batches||[]).filter(function(b){return b.qty>0});
    if(!bs.length)sRows.push([i.name,i.cat1,i.cat2,i.cat3,i.unit,
     i.warehouse||"",i.qty,i.cost||0,i.supplier||"",i.expire||"",
     i.warn||0,i.location||"",i.barcode||"",i.maxQty||0,
     i.buyUnit||"",i.buyRate||1,i.shelfDays||0]);
    else bs.forEach(function(b){sRows.push([i.name,i.cat1,i.cat2,i.cat3,
     i.unit,b.wh||i.warehouse||"",b.qty,b.price||0,i.supplier||"",
     b.expire||"",i.warn||0,i.location||"",i.barcode||"",
     i.maxQty||0,i.buyUnit||"",i.buyRate||1,i.shelfDays||0])})});
   impDownloadXlsx(sRows,S.store.name+"-当前库存-"+today()+".xlsx","当前库存");
   toast("当前库存已导出（按批次，可改完再导入）");break}
 case "stock-template":case "stock-template-xlsx":{
   var stkTplRows=[["原料*","一级分类","二级分类","三级分类小类","单位","仓库","数量","成本价","供应商","批次效期","安全库存","库位","条码","库存上限","采购单位","采购换算","保质期天数"],
    ["提示：带*为必填，原料必填；分类按一级/二级/三级填（如 食材/肉类/猪肉）；同名多行按多批次；本行不用删，导入自动跳过"],
    ["鸭血","食材","冻品","速冻面点","盒","冷冻仓",10,6,"蔬菜配送中心","2027-01-31",3,"冷冻柜","","","","",30],
    ["五花肉","食材","肉类","猪肉","斤","冷藏仓",12,14,"鑫源肉类批发","2026-12-25",5,"冷藏柜","","","","",3]];
   if(act==="stock-template-xlsx")impDownloadXlsx(stkTplRows,"库存导入模板.xlsx");
   else csvDownload("库存导入模板.csv",stkTplRows);
   toast("库存导入模板已下载，红色带*的是必填");break}
 }
}
/* 巨型事件分发拆分：采购模块动作（原 switch 内 po- 分支原样搬出） */
function handlePoAct(act,el,id){
 switch(act){
 case "po-gen":{ensureStockCfg();
   /* 自动订货建议：按近14天日均用量算建议量，扣掉已下单未到货的量，
      已有在途单覆盖的原料不再重复下单 */
   var pendingQty={};
   S.purchaseOrders.forEach(function(p){
    if(p.status!=="待到货"&&p.status!=="部分到货"
     &&p.status!=="申请待审批")return;
    (p.items||[]).forEach(function(x){
     var left=Math.max(0,x.qty-(x.receivedQty||0));
     pendingQty[x.name]=(pendingQty[x.name]||0)+left})});
   var lowItems=S.inventory.filter(function(i){
    return i.qty<=i.warn&&invSuggest(i)>(pendingQty[i.name]||0)});
   if(!lowItems.length){
    toast(S.inventory.some(function(i){return i.qty<=i.warn})
     ?"低库存原料已有在途采购单覆盖，不用重复下单"
     :"没有低库存原料，不用补货");break}
   var bySup={};
   lowItems.forEach(function(i){var sup=i.supplier||"未设置供应商";
    if(!bySup[sup])bySup[sup]=[];
    bySup[sup].push({name:i.name,
     qty:Math.max(1,invSuggest(i)-(pendingQty[i.name]||0)),
     unit:i.unit,price:i.cost||0})});
   var poN=0;
   var poNeedApprove=0;
   Object.keys(bySup).forEach(function(sup){
    var genAmt=bySup[sup].reduce(function(t,x){return t+x.qty*x.price},0);
    var genApprove=S.stockRules.approveAmt>0&&genAmt>S.stockRules.approveAmt;
    if(genApprove)poNeedApprove++;
    S.purchaseOrders.unshift({id:uid("po"),
     no:"CG"+localToday().replace(/-/g,"")+String(S.purchaseOrders.length+1).padStart(2,"0"),
     supplier:sup,status:genApprove?"申请待审批":"待到货",payStatus:"未付",createdAt:localToday()+" "+nowT(),items:bySup[sup]});poN++});
   log("生成补货单",lowItems.length+" 项原料 "+poN+" 张单");
   save();stockTab="buy";render();toast("已按供应商生成 "+poN+" 张补货单，共 "+lowItems.length+" 项原料"
    +(poNeedApprove?"，其中 "+poNeedApprove+" 张超审批线待批准":""));break}
 case "po-add":{ensureStockCfg();
   var poi=S.inventory.filter(function(i){return i.id===$("#po-item").value})[0];
   var poq=parseFloat($("#po-qty").value)||0;
   if(!poi||poq<=0){toast("选原料并填采购数量");break}
   S.purchaseOrders.unshift({id:uid("po"),
    no:"CG"+localToday().replace(/-/g,"")+String(S.purchaseOrders.length+1).padStart(2,"0"),
    supplier:$("#po-sup").value,status:"待到货",createdAt:localToday()+" "+nowT(),
    items:[{name:poi.name,qty:poq,unit:poi.unit,price:poi.cost||0}]});
   render();toast("采购单已下："+poi.name+" "+poq+poi.unit);break}
 case "po-receive":{ensureStockCfg();
   var por=S.purchaseOrders.filter(function(p){return p.id===id})[0];
   if(!por||por.status!=="待到货")break;
   por.items.forEach(function(x){
    var inv=S.inventory.filter(function(i){return i.name===x.name})[0];
    if(inv&&x.qty>0){invAdd(inv,x.qty,Math.max(0,x.price||0),inv.expire);
     stockLedgerAdd("采购入库",inv,x.qty,por.no+" · "+por.supplier,
      r2(x.qty*Math.max(0,x.price||0)))}});
   por.status="已到货";por.receivedAt=localToday()+" "+nowT();
   log("采购到货入库",por.no+" "+por.supplier);
   render();toast("采购单 "+por.no+" 已到货入库，库存已更新");break}
 case "po-edit":{ensureStockCfg();var poe=poById(id);if(!poe)break;
   if(["待到货","申请待审批"].indexOf(poe.status)<0){
    toast("采购单 "+poe.no+" 已"+poe.status+"，不能改量改价；到货后走退货");break}
   poModal({editId:poe.id,items:poe.items,supplier:poe.supplier,
    arrive:poe.arriveDate,docName:poe.docName});break}
 case "po-edit-save":{ensureStockCfg();var poes=poById(id);if(!poes)break;
   if(["待到货","申请待审批"].indexOf(poes.status)<0){
    toast("采购单 "+poes.no+" 已"+poes.status+"，不能修改");break}
   var poeItems=[];
   $$("#poRows .po-item").forEach(function(row){
    var nm=row.querySelector(".po-name").value.replace(/（剩.*）$/,"");
    var q=parseFloat(row.querySelector(".po-qty").value)||0;
    var p=parseFloat(row.querySelector(".po-price").value)||0;
    var inv=invByName(nm);
    if(inv&&q>0)poeItems.push({name:nm,qty:q,unit:inv.unit,price:p})});
   if(!poeItems.length){toast("填采购数量");break}
   poes.items=poeItems;poes.supplier=$("#po-sup2").value;
   poes.docName=($("#po-docname")||{}).value||poes.docName||"采购单";
   poes.arriveDate=($("#po-arrive")||{}).value||poes.arriveDate||"";
   var poeTotal=poeItems.reduce(function(t,x){
    return t+x.qty*x.price},0);
   poes.status=S.stockRules.approveAmt>0
    &&poeTotal>S.stockRules.approveAmt?"申请待审批":"待到货";
   log("修改采购单",poes.no+" "+poes.supplier+" "+money(poeTotal));
   save();closeModal();stockTab="buy";render();
   toast("采购单 "+poes.no+" 已修改，金额 "+money(poeTotal)
    +(poes.status==="申请待审批"?"，超审批线待批准":""));break}
 case "po-del":{var _delpo=poById(id);if(!_delpo)break;
   /* T329 已到货/已付款单是应付对账单据，删单库存流水还在账就断 */
   var _poProtected=["已到货","部分到货"].indexOf(_delpo.status)>=0
    ||(_delpo.payAmt||0)>0
    ||["已付","部分已付"].indexOf(_delpo.payStatus)>=0
    ||(_delpo.acceptances||[]).length>0
    ||(_delpo.payments||[]).length>0
    ||(_delpo.items||[]).some(function(x){
      return (x.receivedQty||0)>0});
   if(_poProtected){
    toast("采购单 "+_delpo.no+" 已到货/已付款，不能删除；"
     +"要冲账走采购退货，付款走供应商退款");break}
   if(["申请待审批","待到货","已驳回","已取消"]
     .indexOf(_delpo.status)>=0)poRestoreReq(_delpo);
   S.purchaseOrders=S.purchaseOrders.filter(function(p){return p.id!==id});
   save();render();toast("采购单已删除");break}
 case "po-open":poModal();break;
 case "po-compare-order":poModal({name:el.getAttribute("data-name"),
   supplier:el.getAttribute("data-supplier"),
   price:parseFloat(el.getAttribute("data-price"))||0});break;
 case "po-row-add":
   $("#poRows").insertAdjacentHTML("beforeend",poRowHtml({}));
   poRefresh();break;
 case "po-row-del":{var prow=el.closest(".po-item");
   if(prow)prow.remove();
   if(!$$("#poRows .po-item").length)
    $("#poRows").insertAdjacentHTML("beforeend",poRowHtml({}));
   poRefresh();break}
 case "po-save":{ensureStockCfg();
   var poItems=[];
   $$("#poRows .po-item").forEach(function(row){
    var nm=row.querySelector(".po-name").value.replace(/（剩.*）$/,"");
    var q=parseFloat(row.querySelector(".po-qty").value)||0;
    var p=parseFloat(row.querySelector(".po-price").value)||0;
    var inv=invByName(nm);
    if(inv&&q>0)poItems.push({name:nm,qty:q,unit:inv.unit,price:p})});
   if(!poItems.length){toast("填采购数量");break}
   var poTotal=poItems.reduce(function(t,x){
    return t+x.qty*x.price},0);
   var needApprove=S.stockRules.approveAmt>0
    &&poTotal>S.stockRules.approveAmt;
   S.purchaseOrders.unshift({id:uid("po"),
    no:"CG"+localToday().replace(/-/g,"")
     +String(S.purchaseOrders.length+1).padStart(2,"0"),
    supplier:$("#po-sup2").value,
    docName:($("#po-docname")||{}).value||"采购单",
    arriveDate:($("#po-arrive")||{}).value||"",
    reqId:($("#po-req-pick")||{}).value||"",
    status:needApprove?"申请待审批":"待到货",payStatus:"未付",
    createdAt:localToday()+" "+nowT(),items:poItems});
   stk2Ensure();var _rq=S.stk2.reqs.filter(function(r){
    return r.id===(($("#po-req-pick")||{}).value||"")})[0];
   if(_rq)_rq.status="已转采购";
   log("新建采购",$("#po-sup2").value+" "+poItems.length+" 项");
   save();closeModal();stockTab="po-hist";render();
   toast(needApprove?"采购金额 "+money(poTotal)
     +" 超过审批线，已提交审批，批准后才能到货入库"
     :"采购单已下："+poItems.length+" 项原料");break}
 case "po-receive-open":poReceiveModal(id);break;
 case "po-receive-do":{ensureStockCfg();if(stockLockedBlock())break;
   var por2=poById(id);if(!por2)break;
   if(poInboundBlock(por2)){toast(poInboundBlock(por2));break}
   var porBy=(($("#por-by")||{}).value||"").trim();
   if(!porBy){toast("填验收人，谁验收填谁");break}
   var porWh=($("#por-wh")||{}).value||"后厨仓";
   var gotN=0,rejN=0,capNotes=[],accItems=[];
   por2.items.forEach(function(x,idx){
    var q=parseFloat(($("#por-qty-"+idx)||{}).value)||0;
    var rej=parseFloat(($("#por-rej-"+idx)||{}).value)||0;
    var p=parseFloat(($("#por-price-"+idx)||{}).value)||0;
    if(q<0)q=0;if(rej<0)rej=0;
    var left=r2(x.qty-(x.receivedQty||0));
    if(q>left){capNotes.push(x.name+" 合格 "+q+" 超订货剩余 "
     +Math.max(0,left)+"，已封顶按 "+Math.max(0,left)+" 入库");
     q=Math.max(0,left)}
    var rejLeft=Math.max(0,r2(left-q));
    if(rej>rejLeft){capNotes.push(x.name+" 拒收 "+rej
     +" 超剩余 "+rejLeft+"，已封顶按 "+rejLeft+" 拒收");
     rej=rejLeft}
    if(rej>0){x.rejectedQty=r2((x.rejectedQty||0)+rej);rejN++}
    if(q>0){
     var inv=invByName(x.name);if(!inv)return;
     x.price=p>0?p:x.price;
     x.receivedQty=r2((x.receivedQty||0)+q);
     invAdd(inv,q,x.price,
      inv.shelfDays?daysFromNow(inv.shelfDays):inv.expire,porWh);
     inv.supplier=por2.supplier;
     stockLedgerAdd("采购入库",inv,q,por2.no+" · "+por2.supplier
      +" 单价 "+money(x.price)+" · 验收 "+porBy
      +(rej>0?" · 拒收 "+rej+esc(x.unit||""):""),
      r2(q*x.price),{by:porBy,wh:porWh});
     gotN++}
    if(q>0||rej>0)accItems.push({name:x.name,ok:r2(q),rej:r2(rej),
     price:x.price||0})});
   if(!gotN&&!rejN){toast("填合格或拒收数量");break}
   if(!Array.isArray(por2.acceptances))por2.acceptances=[];
   por2.acceptances.unshift({at:localToday()+" "+nowT(),by:porBy,
    wh:porWh,items:accItems});
   var allIn=por2.items.every(function(x){
    return (x.receivedQty||0)>=x.qty});
   var allClosed=por2.items.every(function(x){
    return (x.receivedQty||0)+(x.rejectedQty||0)>=x.qty});
   var anyIn=por2.items.some(function(x){return (x.receivedQty||0)>0});
   /* 拒收默认等补送：合格没收满保持部分到货可继续验收；
      勾了不再补送才关闭剩余（有入库=已到货、全拒收=已拒收） */
   var porClose=($("#por-close")||{}).checked;
   por2.status=allIn?"已到货"
    :(porClose&&allClosed)?(anyIn?"已到货":"已拒收")
    :(anyIn||rejN)?"部分到货":"待到货";
   por2.receivedAt=localToday()+" "+nowT();
   if(!por2.payStatus)por2.payStatus="未付";
   log("采购入库验收",por2.no+" "+por2.supplier+" "+por2.status
    +" 验收人 "+porBy+" 入 "+porWh
    +(rejN?" 拒收 "+rejN+" 项":""));
   save();closeModal();stockTab="buy";render();
   toast("采购单 "+por2.no+" "+por2.status+"，验收人 "+porBy
    +(rejN?"，拒收 "+rejN+" 项不入库":"")
    +(capNotes.length?"；"+capNotes.join("；"):""));break}
 case "po-return-open":poReturnModal(id);break;
 case "po-return-do":{ensureStockCfg();if(stockLockedBlock())break;
   var prt=poById(id);if(!prt)break;
   var retAmt=0,retN=0,retNotes=[];
   prt.items.forEach(function(x,idx){
    var q=parseFloat(($("#prt-qty-"+idx)||{}).value)||0;
    if(q<=0)return;
    var inv=invByName(x.name);if(!inv)return;
    /* 选了验收批次按该批原价冲应付，退量不超过该批剩余 */
    var unitPrice=x.price||0,batchItem=null,batchAt="";
    var batchSel=($("#prt-batch-"+idx)||{}).value||"";
    if(batchSel){
     var bp=batchSel.split(":"),bAcc=(prt.acceptances||[])[+bp[0]];
     var bIt=bAcc&&(bAcc.items||[])[+bp[1]];
     if(!bIt||bIt.name!==x.name){
      retNotes.push(x.name+" 批次不对，未退");return}
     var bRemain=poReturnBatches(prt,x).filter(function(b){
      return b.ai===+bp[0]&&b.ii===+bp[1]})[0];
     var bLeft=bRemain?bRemain.remain:0;
     if(q>bLeft){retNotes.push(x.name+" 退 "+q+" 超该批剩余 "
      +bLeft+"，已封顶");q=bLeft}
     unitPrice=bIt.price||0;batchItem=bIt;batchAt=bAcc.at||""}
    q=Math.min(q,inv.qty,x.receivedQty!=null?x.receivedQty:x.qty);
    if(q<=0)return;
    q=r2(q);
    var retCost=invConsume(inv,q);
    if(batchItem)batchItem.ret=r2((batchItem.ret||0)+q);
    x.returnedQty=r2((x.returnedQty||0)+q);
    x.receivedQty=r2((x.receivedQty!=null?x.receivedQty:x.qty)-q);
    retAmt+=q*unitPrice;retN++;
    stockLedgerAdd("采购退货",inv,-q,prt.no+" · "+prt.supplier
     +(batchItem?" · 退 "+batchAt+" 批次 单价 "+money(unitPrice):"")
     +" · "+$("#prt-note").value,-r2(q*unitPrice),
     {costAmt:r2(retCost)})});
   if(!retN){toast(retNotes.length?retNotes.join("；"):"填退货数量");break}
   prt.returnAmt=r2((prt.returnAmt||0)+retAmt);
   /* 已付款超过退货后应付：生成供应商退款/抵扣记录，对账平 */
   var dueAfter=poReceivedAmount(prt);
   var paidBefore=prt.payAmt!=null?prt.payAmt
    :(prt.payStatus==="已付"?dueAfter+retAmt:0);
   if(prt.payAmt==null&&paidBefore>0)prt.payAmt=r2(paidBefore);
   var overPaid=r2(Math.max(0,paidBefore-dueAfter));
   prt.refundDue=overPaid;
   var newRefund=0;
   if(overPaid>0){
    if(!Array.isArray(prt.supplierRefunds))prt.supplierRefunds=[];
    var refundedAlready=prt.supplierRefunds.reduce(function(t,x){
     return t+(x.amt||0)},0);
    newRefund=r2(Math.max(0,overPaid-refundedAlready));
    if(newRefund>0)prt.supplierRefunds.unshift({id:uid("srf"),
     at:localToday()+" "+nowT(),amt:newRefund,
     returnAmt:r2(retAmt),status:"待供应商退款/抵扣",
     by:loginPersonName()||""})}
   prt.payStatus=paidBefore>=dueAfter&&dueAfter>0?"已付"
    :paidBefore>0&&dueAfter>0?"部分已付"
    :dueAfter<=0&&paidBefore>0?"已付":"未付";
   log("采购退货",prt.no+" 退 "+money(retAmt)
    +(newRefund>0?"，待供应商退款 "+money(newRefund):""));
   save();closeModal();stockTab="buy";render();
   toast("采购退货已登记，退 "+money(retAmt)
    +(overPaid>0?"，已付超应付，待供应商退款/抵扣 "+money(overPaid):"")
    +(retNotes.length?"；"+retNotes.join("；"):""));break}
 case "po-cancel":{var poc=poById(id);
   if(!poc){toast("采购单不存在");break}
   if(poc.status==="待到货"||poc.status==="申请待审批"){poc.status="已取消";
    var _crq=poRestoreReq(poc);
    log("取消采购单",poc.no
     +(_crq?"，申购单 "+_crq.no+" 恢复待采购":""));save();render();
    toast("采购单 "+poc.no+" 已取消"
     +(_crq?"，申购单已恢复待采购":""));break}
   /* T310 部分到货: 关闭剩余(剩余记closedQty不记拒收, 已入库/应付不变) */
   if(poc.status==="部分到货"){
    var _closed=[],_anyIn=false;
    (poc.items||[]).forEach(function(x){
     if((x.receivedQty||0)>0)_anyIn=true;
     var _left=r2(Math.max(0,(x.qty||0)-(x.receivedQty||0)
      -(x.rejectedQty||0)-(x.closedQty||0)));
     if(_left>0){x.closedQty=r2((x.closedQty||0)+_left);
      _closed.push(x.name+" "+_left+(x.unit||""))}});
    poc.closedAt=localToday()+" "+nowT();
    poc.status=_anyIn?"已到货":"已拒收";
    var _dueC=poReceivedAmount(poc);
    if(!(_dueC>0)&&!((poc.payAmt||0)>0))poc.payStatus="未付";
    log("关闭采购剩余",poc.no+" 关闭剩余 "+(_closed.join("、")||"无")
     +"，状态 "+poc.status+"，应付按实收 "+money(_dueC));
    save();render();
    toast(poc.no+" 已关闭剩余"+(_closed.length?"（"+_closed.join("、")
     +"不再补送）":"")+"，"+poc.status+"，应付按实收 "+money(_dueC));break}
   toast(poc.no+" 状态是「"+poc.status+"」，不能取消"
    +(poc.status==="已到货"?"；要冲账走采购退货":""));break}
 case "po-pay":{var pop=poById(id);if(!pop)break;
   var popAmt=poReceivedAmount(pop);
   var popPaid=pop.payAmt!=null?pop.payAmt
    :(pop.payStatus==="已付"?popAmt:0);
   showModal("<h2>供应商付款 · "+esc(pop.no)+"</h2>"
    +'<p class="muted">'+esc(pop.supplier)+" · 应付 "+money(popAmt)
    +" · 已付 "+money(popPaid)+" · 还欠 "+money(Math.max(0,popAmt-popPaid))
    +((pop.refundDue||0)>0?" · 待供应商退款/抵扣 "+money(pop.refundDue):"")
    +"</p>"
    +((pop.supplierRefunds||[]).length?pop.supplierRefunds.map(function(x){
      return '<p class="muted">供应商退款记录 '+esc(x.at||"")+" "
       +money(x.amt||0)+" · "+esc(x.status||"")+"</p>"}).join(""):"")
    +'<label class="f"><span>这次付多少（元）</span>'
    +'<input id="pop-amt" type="number" step="0.01" min="0" value="'
    +Math.max(0,r2(popAmt-popPaid))+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +((pop.refundDue||0)>0?'<button class="btn" data-act="po-refund-settle" data-id="'+pop.id+'">供应商已退款/已抵扣</button>':"")
    +'<button class="btn pri big" data-act="po-pay-do" data-id="'+pop.id+'">确认付款</button></div>');
   break}
 case "po-pay-do":{var pop2=poById(id);if(!pop2){toast("采购单不存在");break}
   var popAmt2=poReceivedAmount(pop2);
   /* T319 零应付(未到货/全拒收/已退完)付款是假成功: 拦截不改payStatus */
   if(!(popAmt2>0)){toast(pop2.no+" 还没到货或没有应付（应付 "+money(popAmt2)
     +"），不能付款");break}
   var popPaid2=pop2.payAmt!=null?pop2.payAmt
    :(pop2.payStatus==="已付"?popAmt2:0);
   var popAdd=Math.min(Math.max(0,parseFloat(($("#pop-amt")||{}).value)||0),
    Math.max(0,popAmt2-popPaid2));
   if(!(popAdd>0)){toast(popPaid2>=popAmt2
     ?pop2.no+" 已付清，应付 "+money(popAmt2)+" 已付 "+money(popPaid2)+"，不用再付"
     :"填这次付多少（大于0）");break}
   pop2.payAmt=r2(popPaid2+popAdd);
   pop2.payStatus=popAmt2>0&&pop2.payAmt>=popAmt2?"已付"
    :pop2.payAmt>0?"部分已付":"未付";
   if(!Array.isArray(pop2.payments))pop2.payments=[];
   if(popAdd>0)pop2.payments.unshift({at:localToday()+" "+nowT(),
    amt:r2(popAdd),by:loginPersonName()||""});
   pop2.refundDue=r2(Math.max(0,pop2.payAmt-popAmt2));
   log("采购付款",pop2.no+" 付 "+money(popAdd)+" "+pop2.payStatus);
   save();closeModal();stockTab="buy";render();
   toast(pop2.no+" "+pop2.payStatus+"，已付 "+money(pop2.payAmt)
    +" / 应付 "+money(popAmt2));break}
 case "po-refund-settle":{var prs=poById(id);if(!prs)break;
   var prsDue=poReceivedAmount(prs);
   var prsPaid=prs.payAmt!=null?prs.payAmt
    :(prs.payStatus==="已付"?prsDue:0);
   var prsOver=r2(Math.max(0,prsPaid-prsDue));
   if(prsOver<=0){toast("没有待供应商退款");break}
   prs.payAmt=r2(prsPaid-prsOver);prs.refundDue=0;
   prs.payStatus=prsDue>0&&prs.payAmt>=prsDue?"已付":prs.payAmt>0&&prsDue>0?"部分已付":"未付";
   (prs.supplierRefunds||[]).forEach(function(x){
    if(x.status==="待供应商退款/抵扣")x.status="已退款/已抵扣"});
   if(!Array.isArray(prs.payments))prs.payments=[];
   prs.payments.unshift({at:localToday()+" "+nowT(),amt:-prsOver,
    by:loginPersonName()||"",note:"供应商退款/抵扣"});
   log("供应商退款",prs.no+" 退回/抵扣 "+money(prsOver));
   save();closeModal();stockTab="buy";render();
   toast(prs.no+" 供应商已退款/抵扣 "+money(prsOver)
    +"，已付 "+money(prs.payAmt)+" / 应付 "+money(prsDue));break}
 case "po-approve":{var poa=poById(id);
   if(poa&&poa.status==="申请待审批"){poa.status="待到货";
    log("采购审批",poa.no+" 已批准");save();render();
    toast(poa.no+" 已批准，可以到货入库")}break}
 case "po-reject":{var porj=poById(id);
   if(porj&&porj.status==="申请待审批"){porj.status="已驳回";
    var _rrq=poRestoreReq(porj);
    log("采购审批",porj.no+" 已驳回"
     +(_rrq?"，申购单 "+_rrq.no+" 恢复待采购":""));save();render();
    toast(porj.no+" 已驳回"
     +(_rrq?"，申购单已恢复待采购，可重新转采购":""))}break}
 }
}
