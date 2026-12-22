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
