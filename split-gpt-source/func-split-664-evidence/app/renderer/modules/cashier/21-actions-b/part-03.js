/* split-deep2: modules/cashier/21-actions-b.js 第1232-1909行 (part 3/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：库存模块动作（原 switch 内 stock- 分支原样搬出） */
function __fsc2009(L){
stockQ=$("#stk-q").value.trim();
stockStatus=$("#stk-status").value;
render();
return null
}
function __fsh2008(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2009];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2011(L){
stockCat=L.id;
stockCat2="全部";
stockCat3="全部";
render();
return null
}
function __fsh2010(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2011];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2013(L){
stockCat=$("#stk-cat1").value;
stockCat2=$("#stk-cat2").value;
stockCat3=$("#stk-cat3").value;
render();
return null
}
function __fsh2012(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2013];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2015(L){
ensureStockCfg();
L.sm=(S.inventory.filter(function(i){return i.id===L.id})[0]);
L.kind=(L.el.getAttribute("data-kind"));
L.titles=({in:"入库",out:"出库",loss:"登记损耗"});
showModal("<h2>"+L.titles[L.kind]+" · "+esc(L.sm.name)+"</h2>"
    +"<p class='muted'>当前库存 "+L.sm.qty+" "+esc(L.sm.unit)+" · 预警线 "+L.sm.warn
    +" · 成本 "+money(L.sm.cost||0)+"/"+esc(L.sm.unit)+"</p>"
    +'<label class="f"><span>'+L.titles[L.kind]+"数量（"+esc(L.sm.unit)+'）</span>'
    +'<input id="sm-qty" type="number" step="0.1" value="'+(L.kind==="in"?10:1)+'" min="0"></label>'
    +(L.kind==="in"?'<label class="f"><span>入库类型</span><select id="sm-intype">'
      +"<option>采购入库</option><option>后厨退料</option><option>调拨退回</option><option>其他入库</option></select></label>"
      +'<label class="f"><span>供应商</span><select id="sm-sup">'
      +S.suppliers.map(function(s){return '<option'+(L.sm.supplier===s.name?" selected":"")+">"+esc(s.name)+"</option>"}).join("")
      +'</select></label><label class="f"><span>进货单价（元/'+esc(L.sm.unit)+'）</span>'
      +'<input id="sm-price" type="number" step="0.1" value="'+(L.sm.cost||0)+'"></label>'
      +'<label class="f"><span>到期日期</span><input id="sm-expire" type="date" value="'+esc(L.sm.expire||daysFromNow(30))+'"></label>':"")
    +(L.sm.buyUnit&&L.sm.buyUnit!==L.sm.unit&&L.sm.buyRate>1
      ?'<label class="f"><span>按哪个单位填数量</span><select id="sm-unitmode">'
       +'<option value="stock">库存单位（'+esc(L.sm.unit)+'）</option>'
       +'<option value="buy">采购单位（'+esc(L.sm.buyUnit)+"，1"
       +esc(L.sm.buyUnit)+"="+L.sm.buyRate+esc(L.sm.unit)+"）</option></select></label>":"")
    +(L.kind==="out"?'<label class="f"><span>出库用途</span><select id="sm-note">'
      +"<option>后厨领用</option><option>宴会备料</option><option>员工餐</option><option>调拨其他门店</option></select></label>"
      +'<label class="f"><span>领用人 / 调拨到哪家店</span><input id="sm-who" placeholder="领用人姓名，或调拨的目标门店"></label>':"")
    +(L.kind==="loss"?'<label class="f"><span>损耗原因</span><select id="sm-note">'
      +"<option>变质过期</option><option>操作损耗</option><option>称重误差</option><option>盘点差异</option><option>破损洒漏</option></select></label>"
      +(S.stockRules.lossApproveAmt>0
        ?'<label class="switch"><input type="checkbox" id="sm-approved"> 损耗金额超过 '
         +money(S.stockRules.lossApproveAmt)+' 时老板已审批</label>':""):"")
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="stock-move-do" data-kind="'+L.kind+'" data-id="'+L.id+'">确认'+L.titles[L.kind]+"</button></div>");
return null
}
function __fsh2014(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2015];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2017(L){
L.smExp=($("#sm-expire").value||L.smd.expire);
if(L.smExp&&L.smExp<localToday()){
     toast(L.smd.name+"已过期不能入库");return null}
L.smd.supplier=$("#sm-sup").value;
L.mp=(parseFloat($("#sm-price").value)||0);
L.oldCost=(L.smd.cost||0);
invAdd(L.smd,L.mq,L.mp,L.smExp);
stockLedgerAdd("入库",L.smd,L.mq,(($("#sm-intype")||{}).value||"采购入库")
     +" · 供应商 "+L.smd.supplier
     +" 单价 "+money(L.mp)+" · 成本价 "+money(L.oldCost)
     +" → "+money(L.smd.cost||0)+"（"+S.stockRules.costMode+"）",
     r2(L.mq*(L.mp>0?L.mp:L.oldCost)));
log("库存入库",L.smd.name+" +"+L.mq+L.smd.unit)
}
function __fsc2021(L){
if(!S.stockRules.allowNegative&&L.mq>L.smd.qty){
     toast("库存只有 "+L.smd.qty+L.smd.unit+"，库存不足");return null}
if(L.mkind==="loss"&&S.stockRules.lossApproveAmt>0
     &&L.mq*(L.smd.cost||0)>S.stockRules.lossApproveAmt
     &&!($("#sm-approved")||{}).checked){
     toast("这笔损耗 "+money(L.mq*(L.smd.cost||0))
      +" 超过审批线，老板审批后勾上再确认");return null}
invConsume(L.smd,L.mq);
}
function __fsc2022(L){
if(L.mkind==="loss"){L.smd.loss=r2((L.smd.loss||0)+L.mq);
     stockLedgerAdd("损耗",L.smd,-L.mq,$("#sm-note").value);
     log("库存损耗",L.smd.name+" "+L.mq+L.smd.unit
      +"（"+$("#sm-note").value+"）")}
    else{L.__up.who=(($("#sm-who")||{}).value||"");
     stockLedgerAdd("出库",L.smd,-L.mq,$("#sm-note").value
      +(L.__up.who.trim()?" · "+L.__up.who.trim():""));
     log("库存出库",L.smd.name+" -"+L.mq+L.smd.unit)}
}
function __fsc2026(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.smd=(invById(L.id));
L.mkind=(L.el.getAttribute("data-kind"));
L.mq=(parseFloat($("#sm-qty").value)||0);
if(L.mq<=0){toast("填数量");return null}
L.umEl=($("#sm-unitmode"));
if(L.umEl&&L.umEl.value==="buy")L.mq=r2(L.mq*(L.smd.buyRate||1));
}
function __fsc2027(L){
if(L.mkind==="in"){var __fshs2019=[__fsc2017],__fso2018=null;for(var __fsi2020=0;__fsi2020<__fshs2019.length;__fsi2020++){__fso2018=__fshs2019[__fsi2020](L);if(__fso2018)break}if(__fso2018){if(__fso2018.__r)return __fso2018;}}else{var __fshs2024=[__fsc2021,__fsc2022],__fso2023=null;for(var __fsi2025=0;__fsi2025<__fshs2024.length;__fsi2025++){__fso2023=__fshs2024[__fsi2025](L);if(__fso2023)break}if(__fso2023){if(__fso2023.__r)return __fso2023;}}
save();
closeModal();
render();
toast(L.smd.name+" 库存已更新：剩 "+L.smd.qty+L.smd.unit);
if(L.smd.qty<=L.smd.warn&&S.stockRules.warnVoice)
    announce("stock","库存预警，"+L.smd.name+" 只剩 "+L.smd.qty+L.smd.unit);
return null
}
function __fsh2016(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2026,__fsc2027];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2029(L){
L.sl=(S.inventory.filter(function(i){return i.id===L.id})[0]);
showModal("<h2>登记损耗 · "+esc(L.sl.name)+"</h2><p class='muted'>当前库存 "+L.sl.qty+" "+esc(L.sl.unit)+"</p>"
    +'<label class="f"><span>损耗数量（'+esc(L.sl.unit)+'）</span><input id="loss-qty" type="number" value="1" min="0"></label>'
    +'<label class="f"><span>原因</span><select id="loss-reason"><option>变质过期</option><option>操作损耗</option><option>称重误差</option><option>盘点差异</option></select></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="stock-loss-do" data-id="'+L.id+'">确认登记</button></div>');
return null
}
function __fsh2028(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2029];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2031(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.sl2=(S.inventory.filter(function(i){return i.id===L.id})[0]);
L.lq=(parseFloat($("#loss-qty").value)||0);
if(L.lq<=0){toast("填损耗数量");return null}
L.lq=Math.min(L.lq,L.sl2.qty);
invConsume(L.sl2,L.lq);
L.sl2.loss=r2((L.sl2.loss||0)+L.lq);
stockLedgerAdd("损耗",L.sl2,-L.lq,$("#loss-reason").value);
log("库存损耗",L.sl2.name+" "+L.lq+L.sl2.unit+"（"+$("#loss-reason").value+"）");
save();
closeModal();
render();
toast("损耗已登记");
return null
}
function __fsh2030(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2031];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2033(L){
ensureStockCfg();
L.se=(S.inventory.filter(function(i){return i.id===L.id})[0]);
showModal("<h2>编辑原料 · "+esc(L.se.name)+"</h2>"
    +'<div class="mp-form">'
    +'<label class="f"><span>原料名</span><input id="se-name" value="'+esc(L.se.name)+'"></label>'
    +cat3FieldsHtml("se",L.se)
    +'<label class="f"><span>库存数量</span><input id="se-qty" type="number" step="0.1" value="'+L.se.qty+'"></label>'
    +'<label class="f"><span>单位</span><input id="se-unit" value="'+esc(L.se.unit)+'"></label>'
    +'<label class="f"><span>预警线</span><input id="se-warn" type="number" step="0.1" value="'+L.se.warn+'"></label>'
    +'<label class="f"><span>成本价</span><input id="se-cost" type="number" step="0.1" value="'+(L.se.cost||0)+'"></label>'
    +'<label class="f"><span>供应商</span><select id="se-sup"><option value="">未设置</option>'
    +S.suppliers.map(function(s){return '<option'+(L.se.supplier===s.name?" selected":"")+">"+esc(s.name)+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>到期日期</span><input id="se-expire" type="date" value="'+esc(L.se.expire||"")+'"></label>'
    +'<label class="f"><span>存放位置</span><input id="se-loc" value="'+esc(L.se.location||"")+'"></label>'
    +'<label class="f"><span>条码</span><input id="se-barcode" value="'+esc(L.se.barcode||"")+'"></label>'
    +'<label class="f"><span>所在仓库</span><select id="se-warehouse">'
    +S.warehouses.map(function(w){
      return "<option"+(L.se.warehouse===w?" selected":"")+">"+esc(w)+"</option>"}).join("")
    +"</select></label>"
    +'<label class="f"><span>采购单位</span><input id="se-buyunit" value="'+esc(L.se.buyUnit||L.se.unit)+'"></label>'
    +'<label class="f"><span>换算（1采购单位=几库存单位）</span><input id="se-buyrate" type="number" step="0.01" value="'+(L.se.buyRate||1)+'"></label>'
    +'<label class="f"><span>保质期（天）</span><input id="se-shelf" type="number" value="'+(L.se.shelfDays||0)+'"></label>'
    +'<label class="f"><span>库存上限（0=不提醒）</span><input id="se-max" type="number" step="0.1" value="'+(L.se.maxQty||0)+'"></label>'
    +"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="stock-edit-do" data-id="'+L.id+'">保存</button></div>',true);
cat3Bind("se");
return null
}
function __fsh2032(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2033];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2035(L){
ensureStockCfg();
L.sed=(invById(L.id));
if(!L.sed)return null
L.newName=($("#se-name").value.trim()||L.sed.name);
if(L.newName!==L.sed.name){
    if(invByName(L.newName)){toast("已有原料 "+L.newName);return null}
    S.recipes.forEach(function(r){r.items.forEach(function(x){
     if(x.name===L.sed.name)x.name=L.newName})});
    S.dishes.forEach(function(d){
     if(d.costCard&&d.costCard.items)d.costCard.items.forEach(
      function(x){if(x.name===L.sed.name)x.name=L.newName})});
    S.purchaseOrders.forEach(function(p){p.items.forEach(function(x){
     if(x.name===L.sed.name)x.name=L.newName})});
    S.inventory.forEach(function(i){
     if(i.semiRecipe)i.semiRecipe.items.forEach(function(x){
      if(x.invId===L.sed.id)x.name=L.newName})});
    L.sed.name=L.newName}
L.seCats=(cat3Read("se"));
L.sed.cat=L.seCats.cat;
L.sed.cat1=L.seCats.cat1;
L.sed.cat2=L.seCats.cat2;
L.sed.cat3=L.seCats.cat3;
L.sed.unit=$("#se-unit").value.trim()||L.sed.unit;
}
function __fsc2036(L){
L.sed.warn=Math.max(0,parseFloat($("#se-warn").value)||0);
L.sed.supplier=$("#se-sup").value;
L.sed.expire=$("#se-expire").value;
L.sed.location=$("#se-loc").value.trim();
L.sed.barcode=$("#se-barcode").value.trim();
L.sed.warehouse=$("#se-warehouse").value;
L.sed.buyUnit=$("#se-buyunit").value.trim()||L.sed.unit;
L.sed.buyRate=Math.max(0.01,parseFloat($("#se-buyrate").value)||1);
L.sed.shelfDays=Math.max(0,parseInt($("#se-shelf").value,10)||0);
L.sed.maxQty=Math.max(0,parseFloat($("#se-max").value)||0);
L.newCost=(Math.max(0,parseFloat($("#se-cost").value)||0));
if(L.newCost!==(L.sed.cost||0)){
    (L.sed.batches||[]).forEach(function(bt){bt.price=L.newCost});
    L.sed.cost=L.newCost}
L.newQty=(Math.max(0,parseFloat($("#se-qty").value)||0));
L.qDiff=(r2(L.newQty-L.sed.qty));
if(L.qDiff>0){invAdd(L.sed,L.qDiff,L.newCost,L.sed.expire);
    stockLedgerAdd("盘点调整",L.sed,L.qDiff,"编辑原料改数量")}
   else if(L.qDiff<0){invConsume(L.sed,-L.qDiff);
    stockLedgerAdd("盘点调整",L.sed,L.qDiff,"编辑原料改数量")}
invSync(L.sed);
log("编辑原料",L.sed.name);
save();
closeModal();
render();
toast("原料已保存："+L.sed.name);
return null
}
function __fsh2034(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2035,__fsc2036];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2038(L){
ensureStockCfg();
L.sd=(invById(L.id));
if(!L.sd)return null
L.usedN=(S.dishes.filter(function(d){
     return costCardOf(d).items.some(function(x){
      return x.invId===L.sd.id})}).length);
if(!confirm("删除原料「"+L.sd.name+"」？当前库存 "+L.sd.qty+L.sd.unit
     +"、库存值 "+money(L.sd.qty*(L.sd.cost||0))
     +(L.usedN?"，"+L.usedN+" 道菜成本卡会标红未绑定":"")+"。删了不能恢复。"))return null
S.inventory=S.inventory.filter(function(i){return i.id!==L.id});
log("删除原料",L.sd.name);
save();
render();
toast("已删除原料 "+L.sd.name
    +(L.usedN?"，"+L.usedN+" 道菜成本卡里标红未绑定，去重新绑定":""));
return null
}
function __fsh2037(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2038];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2040(L){
ensureStockCfg();
L.sn=($("#st-name").value.trim());
if(!L.sn){toast("填原料名");return null}
if(invByName(L.sn)){toast("已有这个原料，在卡片上点入库");return null}
L.stCats=(cat3Read("st"));
L.newItem=({id:uid("s"),name:L.sn,cat:L.stCats.cat,cat1:L.stCats.cat1,
    cat2:L.stCats.cat2,cat3:L.stCats.cat3,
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
    location:$("#st-loc").value.trim(),warehouse:$("#st-warehouse").value,loss:0,batches:[]});
L.addQty=(Math.max(0,parseFloat($("#st-qty").value)||0));
}
function __fsc2041(L){
if(L.addQty>0&&L.newItem.expire&&L.newItem.expire<localToday()){
    toast(L.sn+"已过期不能入库");return null}
S.inventory.unshift(L.newItem);
if(L.addQty>0)invAdd(L.newItem,L.addQty,L.newItem.cost,L.newItem.expire);
stockLedgerAdd("新增原料",L.newItem,L.addQty,"手工新增");
log("新增原料",L.sn);
save();
closeModal();
if(stockTab!=="set")stockTab="list";
render();
toast("原料已新增："+L.sn);
return null
}
function __fsh2039(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2040,__fsc2041];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2043(L){
ensureStockCfg();
L.undoDoc=((S.stockCloses||[]).filter(function(c){
    return c.id===L.id})[0]);
S.stockCloses=(S.stockCloses||[]).filter(function(c){
    return c.id!==L.id});
if(L.undoDoc)log("反月结",L.undoDoc.no+" "+L.undoDoc.month);
save();
stockTab="settle";
render();
toast("已反月结，改完重新生成月结单");
return null
}
function __fsh2042(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2043];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2045(L){
L._sv=(L.el.getAttribute("data-v")||"list");
if(L._sv.indexOf("crep:")===0){window._stkRepSet="chain";repSubByCat.stock=L._sv.slice(5);stockTab="report"}
   else if(L._sv.indexOf("rep:")===0){window._stkRepSet="main";repSubByCat.stock=L._sv.slice(4);stockTab="report"}
   else stockTab=L._sv
if(view!=="stock")view="stock";
render();
return null
}
function __fsh2044(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2045];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2047(L){
stockAddModal();
return null
}
function __fsh2046(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2047];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2049(L){
stockBatchesModal(L.id);
return null
}
function __fsh2048(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2049];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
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
function __fsc1971(L){
L._rq=(S.stk2.reqs.filter(function(r){
    return r.id===(($("#po-req-pick")||{}).value||"")})[0]);
if(L._rq)L._rq.status="已转采购";
log("新建采购",$("#po-sup2").value+" "+L.poItems.length+" 项");
save();
closeModal();
stockTab="po-hist";
render();
toast(L.needApprove?"采购金额 "+money(L.poTotal)
     +" 超过审批线，已提交审批，批准后才能到货入库"
     :"采购单已下："+L.poItems.length+" 项原料");
return null
}
function __fsh1969(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1970,__fsc1971];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1973(L){
poReceiveModal(L.id);
return null
}
function __fsh1972(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1973];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1977(L){
L.q=(parseFloat(($("#por-qty-"+L.idx)||{}).value)||0);
L.rej=(parseFloat(($("#por-rej-"+L.idx)||{}).value)||0);
L.p=(parseFloat(($("#por-price-"+L.idx)||{}).value)||0);
if(L.q<0)L.q=0;
if(L.rej<0)L.rej=0;
L.left=(r2(L.x.qty-(L.x.receivedQty||0)));
if(L.q>L.left){L.__up.__up.capNotes.push(L.x.name+" 合格 "+L.q+" 超订货剩余 "
     +Math.max(0,L.left)+"，已封顶按 "+Math.max(0,L.left)+" 入库");
     L.q=Math.max(0,L.left)}
L.rejLeft=(Math.max(0,r2(L.left-L.q)));
if(L.rej>L.rejLeft){L.__up.__up.capNotes.push(L.x.name+" 拒收 "+L.rej
     +" 超剩余 "+L.rejLeft+"，已封顶按 "+L.rejLeft+" 拒收");
     L.rej=L.rejLeft}
}
function __fsc1978(L){
if(L.rej>0){L.x.rejectedQty=r2((L.x.rejectedQty||0)+L.rej);L.__up.__up.rejN++}
if(L.q>0){
     L.inv=(invByName(L.x.name));if(!L.inv)return {__r:1,v:undefined}
     L.x.price=L.p>0?L.p:L.x.price;
     L.x.receivedQty=r2((L.x.receivedQty||0)+L.q);
     invAdd(L.inv,L.q,L.x.price,
      L.inv.shelfDays?daysFromNow(L.inv.shelfDays):L.inv.expire,L.__up.__up.porWh);
     L.inv.supplier=L.__up.__up.por2.supplier;
     stockLedgerAdd("采购入库",L.inv,L.q,L.__up.__up.por2.no+" · "+L.__up.__up.por2.supplier
      +" 单价 "+money(L.x.price)+" · 验收 "+L.__up.__up.porBy
      +(L.rej>0?" · 拒收 "+L.rej+esc(L.x.unit||""):""),
      r2(L.q*L.x.price),{by:L.__up.__up.porBy,wh:L.__up.__up.porWh});
     L.__up.__up.gotN++}
if(L.q>0||L.rej>0)L.__up.__up.accItems.push({name:L.x.name,ok:r2(L.q),rej:r2(L.rej),
     price:L.x.price||0})
}
function __fsd1976(Lup,__this,__args,x,idx){var L={__up:Lup,__this:__this,__args:__args};L.x=x;L.idx=idx;var __hs=[__fsc1977,__fsc1978];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1975(L){return (function (x,idx){return __fsd1976(L,this,arguments,x,idx)})}
function __fsc1979(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.por2=(poById(L.id));
if(!L.por2)return null
if(poInboundBlock(L.por2)){toast(poInboundBlock(L.por2));return null}
L.porBy=((($("#por-by")||{}).value||"").trim());
if(!L.porBy){toast("填验收人，谁验收填谁");return null}
L.porWh=(($("#por-wh")||{}).value||"后厨仓");
L.gotN=(0);L.rejN=(0);L.capNotes=([]);L.accItems=([]);
void((L.por2.items).forEach(__fsp1975(L)));
if(!L.gotN&&!L.rejN){toast("填合格或拒收数量");return null}
if(!Array.isArray(L.por2.acceptances))L.por2.acceptances=[];
L.por2.acceptances.unshift({at:localToday()+" "+nowT(),by:L.porBy,
    wh:L.porWh,items:L.accItems});
L.allIn=(L.por2.items.every(function(x){
    return (x.receivedQty||0)>=x.qty}));
}
function __fsc1980(L){
L.allClosed=(L.por2.items.every(function(x){
    return (x.receivedQty||0)+(x.rejectedQty||0)>=x.qty}));
L.anyIn=(L.por2.items.some(function(x){return (x.receivedQty||0)>0}));
L.porClose=(($("#por-close")||{}).checked);
L.por2.status=L.allIn?"已到货"
    :(L.porClose&&L.allClosed)?(L.anyIn?"已到货":"已拒收")
    :(L.anyIn||L.rejN)?"部分到货":"待到货";
L.por2.receivedAt=localToday()+" "+nowT();
if(!L.por2.payStatus)L.por2.payStatus="未付";
log("采购入库验收",L.por2.no+" "+L.por2.supplier+" "+L.por2.status
    +" 验收人 "+L.porBy+" 入 "+L.porWh
    +(L.rejN?" 拒收 "+L.rejN+" 项":""));
save();
closeModal();
stockTab="buy";
render();
toast("采购单 "+L.por2.no+" "+L.por2.status+"，验收人 "+L.porBy
    +(L.rejN?"，拒收 "+L.rejN+" 项不入库":"")
    +(L.capNotes.length?"；"+L.capNotes.join("；"):""));
return null
}
function __fsh1974(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1979,__fsc1980];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1982(L){
poReturnModal(L.id);
return null
}
function __fsh1981(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1982];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1986(L){
L.q=(parseFloat(($("#prt-qty-"+L.idx)||{}).value)||0);
if(L.q<=0)return {__r:1,v:undefined}
L.inv=(invByName(L.x.name));
if(!L.inv)return {__r:1,v:undefined}
L.unitPrice=(L.x.price||0);L.batchItem=(null);L.batchAt=("");
L.batchSel=(($("#prt-batch-"+L.idx)||{}).value||"");
}
function __fsc1987(L){
if(L.batchSel){
     L.bp=(L.batchSel.split(":"));L.bAcc=((L.__up.__up.prt.acceptances||[])[+L.bp[0]]);
     L.bIt=(L.bAcc&&(L.bAcc.items||[])[+L.bp[1]]);
     if(!L.bIt||L.bIt.name!==L.x.name){
      L.__up.__up.retNotes.push(L.x.name+" 批次不对，未退");return {__r:1,v:undefined}}
     L.bRemain=(poReturnBatches(L.__up.__up.prt,L.x).filter(function(b){
      return b.ai===+L.bp[0]&&b.ii===+L.bp[1]})[0]);
     L.bLeft=(L.bRemain?L.bRemain.remain:0);
     if(L.q>L.bLeft){L.__up.__up.retNotes.push(L.x.name+" 退 "+L.q+" 超该批剩余 "
      +L.bLeft+"，已封顶");L.q=L.bLeft}
     L.unitPrice=L.bIt.price||0;L.batchItem=L.bIt;L.batchAt=L.bAcc.at||""}
L.q=Math.min(L.q,L.inv.qty,L.x.receivedQty!=null?L.x.receivedQty:L.x.qty);
if(L.q<=0)return {__r:1,v:undefined}
L.q=r2(L.q);
L.retCost=(invConsume(L.inv,L.q));
}
function __fsc1988(L){
if(L.batchItem)L.batchItem.ret=r2((L.batchItem.ret||0)+L.q);
L.x.returnedQty=r2((L.x.returnedQty||0)+L.q);
L.x.receivedQty=r2((L.x.receivedQty!=null?L.x.receivedQty:L.x.qty)-L.q);
L.__up.__up.retAmt+=L.q*L.unitPrice;
L.__up.__up.retN++;
stockLedgerAdd("采购退货",L.inv,-L.q,L.__up.__up.prt.no+" · "+L.__up.__up.prt.supplier
     +(L.batchItem?" · 退 "+L.batchAt+" 批次 单价 "+money(L.unitPrice):"")
     +" · "+$("#prt-note").value,-r2(L.q*L.unitPrice),
     {costAmt:r2(L.retCost)})
}
function __fsd1985(Lup,__this,__args,x,idx){var L={__up:Lup,__this:__this,__args:__args};L.x=x;L.idx=idx;var __hs=[__fsc1986,__fsc1987,__fsc1988];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1984(L){return (function (x,idx){return __fsd1985(L,this,arguments,x,idx)})}
function __fsc1989(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.prt=(poById(L.id));
if(!L.prt)return null
L.retAmt=(0);L.retN=(0);L.retNotes=([]);
void((L.prt.items).forEach(__fsp1984(L)));
if(!L.retN){toast(L.retNotes.length?L.retNotes.join("；"):"填退货数量");return null}
L.prt.returnAmt=r2((L.prt.returnAmt||0)+L.retAmt);
L.dueAfter=(poReceivedAmount(L.prt));
L.paidBefore=(L.prt.payAmt!=null?L.prt.payAmt
    :(L.prt.payStatus==="已付"?L.dueAfter+L.retAmt:0));
if(L.prt.payAmt==null&&L.paidBefore>0)L.prt.payAmt=r2(L.paidBefore);
L.overPaid=(r2(Math.max(0,L.paidBefore-L.dueAfter)));
L.prt.refundDue=L.overPaid;
L.newRefund=(0);
if(L.overPaid>0){
    if(!Array.isArray(L.prt.supplierRefunds))L.prt.supplierRefunds=[];
    L.__up.refundedAlready=(L.prt.supplierRefunds.reduce(function(t,x){
     return t+(x.amt||0)},0));
    L.newRefund=r2(Math.max(0,L.overPaid-L.__up.refundedAlready));
    if(L.newRefund>0)L.prt.supplierRefunds.unshift({id:uid("srf"),
     at:localToday()+" "+nowT(),amt:L.newRefund,
     returnAmt:r2(L.retAmt),status:"待供应商退款/抵扣",
     by:loginPersonName()||""})}
}
function __fsc1990(L){
L.prt.payStatus=L.paidBefore>=L.dueAfter&&L.dueAfter>0?"已付"
    :L.paidBefore>0&&L.dueAfter>0?"部分已付"
    :L.dueAfter<=0&&L.paidBefore>0?"已付":"未付";
log("采购退货",L.prt.no+" 退 "+money(L.retAmt)
    +(L.newRefund>0?"，待供应商退款 "+money(L.newRefund):""));
save();
closeModal();
stockTab="buy";
render();
toast("采购退货已登记，退 "+money(L.retAmt)
    +(L.overPaid>0?"，已付超应付，待供应商退款/抵扣 "+money(L.overPaid):"")
    +(L.retNotes.length?"；"+L.retNotes.join("；"):""));
return null
}
function __fsh1983(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1989,__fsc1990];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1992(L){
L._closed=([]);L._anyIn=(false);
(L.poc.items||[]).forEach(function(x){
     if((x.receivedQty||0)>0)L._anyIn=true;
     var _left=r2(Math.max(0,(x.qty||0)-(x.receivedQty||0)
      -(x.rejectedQty||0)-(x.closedQty||0)));
     if(_left>0){x.closedQty=r2((x.closedQty||0)+_left);
      L._closed.push(x.name+" "+_left+(x.unit||""))}});
L.poc.closedAt=localToday()+" "+nowT();
L.poc.status=L._anyIn?"已到货":"已拒收";
L._dueC=(poReceivedAmount(L.poc));
}
function __fsc1993(L){
if(!(L._dueC>0)&&!((L.poc.payAmt||0)>0))L.poc.payStatus="未付";
log("关闭采购剩余",L.poc.no+" 关闭剩余 "+(L._closed.join("、")||"无")
     +"，状态 "+L.poc.status+"，应付按实收 "+money(L._dueC));
save();
render();
toast(L.poc.no+" 已关闭剩余"+(L._closed.length?"（"+L._closed.join("、")
     +"不再补送）":"")+"，"+L.poc.status+"，应付按实收 "+money(L._dueC));
return null
}
function __fsc1997(L){
L.poc=(poById(L.id));
if(!L.poc){toast("采购单不存在");return null}
if(L.poc.status==="待到货"||L.poc.status==="申请待审批"){L.poc.status="已取消";
    L.__up._crq=(poRestoreReq(L.poc));
    log("取消采购单",L.poc.no
     +(L.__up._crq?"，申购单 "+L.__up._crq.no+" 恢复待采购":""));save();render();
    toast("采购单 "+L.poc.no+" 已取消"
     +(L.__up._crq?"，申购单已恢复待采购":""));return null}
if(L.poc.status==="部分到货"){var __fshs1995=[__fsc1992,__fsc1993],__fso1994=null;for(var __fsi1996=0;__fsi1996<__fshs1995.length;__fsi1996++){__fso1994=__fshs1995[__fsi1996](L);if(__fso1994)break}if(__fso1994){if(__fso1994.__r)return __fso1994;}}
toast(L.poc.no+" 状态是「"+L.poc.status+"」，不能取消"
    +(L.poc.status==="已到货"?"；要冲账走采购退货":""));
return null
}
function __fsh1991(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1997];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1999(L){
L.pop=(poById(L.id));
if(!L.pop)return null
L.popAmt=(poReceivedAmount(L.pop));
L.popPaid=(L.pop.payAmt!=null?L.pop.payAmt
    :(L.pop.payStatus==="已付"?L.popAmt:0));
showModal("<h2>供应商付款 · "+esc(L.pop.no)+"</h2>"
    +'<p class="muted">'+esc(L.pop.supplier)+" · 应付 "+money(L.popAmt)
    +" · 已付 "+money(L.popPaid)+" · 还欠 "+money(Math.max(0,L.popAmt-L.popPaid))
    +((L.pop.refundDue||0)>0?" · 待供应商退款/抵扣 "+money(L.pop.refundDue):"")
    +"</p>"
    +((L.pop.supplierRefunds||[]).length?L.pop.supplierRefunds.map(function(x){
      return '<p class="muted">供应商退款记录 '+esc(x.at||"")+" "
       +money(x.amt||0)+" · "+esc(x.status||"")+"</p>"}).join(""):"")
    +'<label class="f"><span>这次付多少（元）</span>'
    +'<input id="pop-amt" type="number" step="0.01" min="0" value="'
    +Math.max(0,r2(L.popAmt-L.popPaid))+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +((L.pop.refundDue||0)>0?'<button class="btn" data-act="po-refund-settle" data-id="'+L.pop.id+'">供应商已退款/已抵扣</button>':"")
    +'<button class="btn pri big" data-act="po-pay-do" data-id="'+L.pop.id+'">确认付款</button></div>');
return null
}
function __fsh1998(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1999];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2001(L){
L.pop2=(poById(L.id));
if(!L.pop2){toast("采购单不存在");return null}
L.popAmt2=(poReceivedAmount(L.pop2));
if(!(L.popAmt2>0)){toast(L.pop2.no+" 还没到货或没有应付（应付 "+money(L.popAmt2)
     +"），不能付款");return null}
L.popPaid2=(L.pop2.payAmt!=null?L.pop2.payAmt
    :(L.pop2.payStatus==="已付"?L.popAmt2:0));
L.popAdd=(Math.min(Math.max(0,parseFloat(($("#pop-amt")||{}).value)||0),
    Math.max(0,L.popAmt2-L.popPaid2)));
if(!(L.popAdd>0)){toast(L.popPaid2>=L.popAmt2
     ?L.pop2.no+" 已付清，应付 "+money(L.popAmt2)+" 已付 "+money(L.popPaid2)+"，不用再付"
     :"填这次付多少（大于0）");return null}
L.pop2.payAmt=r2(L.popPaid2+L.popAdd);
L.pop2.payStatus=L.popAmt2>0&&L.pop2.payAmt>=L.popAmt2?"已付"
    :L.pop2.payAmt>0?"部分已付":"未付";
if(!Array.isArray(L.pop2.payments))L.pop2.payments=[];
if(L.popAdd>0)L.pop2.payments.unshift({at:localToday()+" "+nowT(),
    amt:r2(L.popAdd),by:loginPersonName()||""});
L.pop2.refundDue=r2(Math.max(0,L.pop2.payAmt-L.popAmt2));
log("采购付款",L.pop2.no+" 付 "+money(L.popAdd)+" "+L.pop2.payStatus);
save();
closeModal();
stockTab="buy";
render();
toast(L.pop2.no+" "+L.pop2.payStatus+"，已付 "+money(L.pop2.payAmt)
    +" / 应付 "+money(L.popAmt2));
return null
}
function __fsh2000(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2001];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2003(L){
L.prs=(poById(L.id));
if(!L.prs)return null
L.prsDue=(poReceivedAmount(L.prs));
L.prsPaid=(L.prs.payAmt!=null?L.prs.payAmt
    :(L.prs.payStatus==="已付"?L.prsDue:0));
L.prsOver=(r2(Math.max(0,L.prsPaid-L.prsDue)));
if(L.prsOver<=0){toast("没有待供应商退款");return null}
L.prs.payAmt=r2(L.prsPaid-L.prsOver);
L.prs.refundDue=0;
L.prs.payStatus=L.prsDue>0&&L.prs.payAmt>=L.prsDue?"已付":L.prs.payAmt>0&&L.prsDue>0?"部分已付":"未付";
(L.prs.supplierRefunds||[]).forEach(function(x){
    if(x.status==="待供应商退款/抵扣")x.status="已退款/已抵扣"});
if(!Array.isArray(L.prs.payments))L.prs.payments=[];
L.prs.payments.unshift({at:localToday()+" "+nowT(),amt:-L.prsOver,
    by:loginPersonName()||"",note:"供应商退款/抵扣"});
log("供应商退款",L.prs.no+" 退回/抵扣 "+money(L.prsOver));
save();
closeModal();
stockTab="buy";
render();
toast(L.prs.no+" 供应商已退款/抵扣 "+money(L.prsOver)
    +"，已付 "+money(L.prs.payAmt)+" / 应付 "+money(L.prsDue));
return null
}
function __fsh2002(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2003];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2005(L){
L.poa=(poById(L.id));
if(L.poa&&L.poa.status==="申请待审批"){L.poa.status="待到货";
    log("采购审批",L.poa.no+" 已批准");save();render();
    toast(L.poa.no+" 已批准，可以到货入库")}
return null
}
function __fsh2004(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2005];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2007(L){
L.porj=(poById(L.id));
if(L.porj&&L.porj.status==="申请待审批"){L.porj.status="已驳回";
    L.__up._rrq=(poRestoreReq(L.porj));
    log("采购审批",L.porj.no+" 已驳回"
     +(L.__up._rrq?"，申购单 "+L.__up._rrq.no+" 恢复待采购":""));save();render();
    toast(L.porj.no+" 已驳回"
     +(L.__up._rrq?"，申购单已恢复待采购，可重新转采购":""))}
return null
}
function __fsh2006(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2007];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handlePoAct=Object.create(null);
__T_handlePoAct["po-gen"]=function(Lup,act,el,id){return __fsh1946(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-add"]=function(Lup,act,el,id){return __fsh1949(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-receive"]=function(Lup,act,el,id){return __fsh1951(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-edit"]=function(Lup,act,el,id){return __fsh1953(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-edit-save"]=function(Lup,act,el,id){return __fsh1955(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-del"]=function(Lup,act,el,id){return __fsh1958(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-open"]=function(Lup,act,el,id){return __fsh1961(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-compare-order"]=function(Lup,act,el,id){return __fsh1963(Lup,this,arguments,act,el,id)};
__T_handlePoAct["po-row-add"]=function(Lup,act,el,id){return __fsh1965(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-row-del"]=function(Lup,act,el,id){return __fsh1967(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-save"]=function(Lup,act,el,id){return __fsh1969(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-receive-open"]=function(Lup,act,el,id){return __fsh1972(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-receive-do"]=function(Lup,act,el,id){return __fsh1974(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-return-open"]=function(Lup,act,el,id){return __fsh1981(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-return-do"]=function(Lup,act,el,id){return __fsh1983(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-cancel"]=function(Lup,act,el,id){return __fsh1991(Lup,this,arguments,act,el,id)};
__T_handlePoAct["po-pay"]=function(Lup,act,el,id){return __fsh1998(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-pay-do"]=function(Lup,act,el,id){return __fsh2000(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-refund-settle"]=function(Lup,act,el,id){return __fsh2002(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-approve"]=function(Lup,act,el,id){return __fsh2004(Lup,this,arguments,act,el,id)};__T_handlePoAct["po-reject"]=function(Lup,act,el,id){return __fsh2006(Lup,this,arguments,act,el,id)};
function handlePoAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handlePoAct,L.act)?__T_handlePoAct[L.act]:__T_handlePoAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
