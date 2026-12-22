/* split-deep2: modules/cashier/22-actions-c.js 第2467-2775行 (part 5/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：烘焙供应模块动作（原 switch 内分支原样搬出） */
function __fsc3420(L){
L.bb=(ensureBakery());
L.cust=(($("#bk-customer").value||"").trim());
if(!L.cust){toast("填客户姓名");return null}
L.bkCakeObj=(L.bb.cakes.filter(function(c){return c.name===$("#bk-cake").value})[0]);
L.bkAmtIn=(Math.max(0,parseFloat($("#bk-amount").value)||0));
L.bkSizeM=(L.bkCakeObj?String(L.bkCakeObj.sizes||"").match(new RegExp(String($("#bk-size").value).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^0-9]*(\\d+(?:\\.\\d+)?)")):null);
L.bkAmt=((L.bkAmtIn===128||!L.bkAmtIn)&&L.bkSizeM?parseFloat(L.bkSizeM[1]):L.bkAmtIn);
}
function __fsc3421(L){
L.bb.reservations.unshift({id:uid("bkr"),customer:L.cust,
    phone:($("#bk-phone").value||"").trim(),cake:$("#bk-cake").value,
    size:$("#bk-size").value,flavor:$("#bk-flavor").value,
    plaque:($("#bk-plaque").value||"").trim(),candle:$("#bk-candle").value,
    sugar:Math.max(0,parseInt($("#bk-sugar").value,10)||0),
    ice:Math.max(0,parseInt($("#bk-ice").value,10)||0),
    pickupDate:$("#bk-date").value||localToday(),
    pickupTime:$("#bk-time").value||"17:00",
    amount:L.bkAmt,deposit:Math.min(L.bkAmt,Math.max(0,parseFloat(($("#bk-deposit")||{}).value)||0)),tailInCart:false,
    note:($("#bk-note").value||"").trim(),status:"待制作"});
log("蛋糕预订",L.cust+" "+$("#bk-cake").value+" "+$("#bk-size").value);
save();
render();
toast("蛋糕预订已保存");
return null
}
function __fsh3419(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3420,__fsc3421];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3423(L){
L.br=(ensureBakery().reservations.filter(function(r){
    return r.id===L.id})[0]);
if(L.br){L.br.status=L.br.status==="待制作"?"制作中"
     :L.br.status==="制作中"?"待取货":"已取货";
    log("蛋糕预订",L.br.customer+" "+L.br.cake+" → "+L.br.status);
    save();render();toast(L.br.cake+"："+L.br.status)}
return null
}
function __fsh3422(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3423];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3425(L){
L.bc=(ensureBakery().reservations.filter(function(r){
    return r.id===L.id})[0]);
if(L.bc){L.bc.status="已取消";save();render();toast("蛋糕预订已取消")}
return null
}
function __fsh3424(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3425];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3427(L){
L.bb2=(ensureBakery());
L.itemName=(($("#bk-bake-item").value||"").trim());
if(!L.itemName){toast("填现烤产品");return null}
L.days=(Math.max(0,parseFloat($("#bk-bake-days").value)||0));
L.baked=(new Date());L.expire=(new Date(L.baked.getTime()+L.days*86400000));
L.fmt=(function(d){return d.getFullYear()+"-"
    +String(d.getMonth()+1).padStart(2,"0")+"-"
    +String(d.getDate()).padStart(2,"0")+" "
    +String(d.getHours()).padStart(2,"0")+":"
    +String(d.getMinutes()).padStart(2,"0")});
L.bb2.batches.unshift({id:uid("bkb"),item:L.itemName,
    qty:Math.max(1,parseInt($("#bk-bake-qty").value,10)||1),
    bakedAt:L.fmt(L.baked),expireAt:L.fmt(L.expire),shelfDays:L.days,status:"在售"});
log("现烤出炉",L.itemName+" 保质期 "+L.days+" 天");
save();
render();
toast(L.itemName+" 已出炉登记");
return null
}
function __fsh3426(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3427];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3429(L){
L.bs=(ensureBakery().batches.filter(function(x){return x.id===L.id})[0]);
if(L.bs){L.bs.status="已售完";save();render();toast(L.bs.item+" 已售完")}
return null
}
function __fsh3428(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3429];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3431(L){
L.bd=(ensureBakery());
L.bd.batches=L.bd.batches.filter(function(x){return x.id!==L.id});
save();
render();
toast("批次已下架");
return null
}
function __fsh3430(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3431];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3433(L){
$("#bk-slice-weight").value=L.el.getAttribute("data-v");
bakerySliceTotal();
return null
}
function __fsh3432(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3433];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3435(L){
L.sName=($("#bk-slice-item").value);
L.sPrice=(Math.max(0,parseFloat($("#bk-slice-price").value)||0));
L.sWeight=(parseFloat($("#bk-slice-weight").value)||0);
L.sCount=(parseInt($("#bk-slice-count").value,10)||1);
if(L.sWeight<=0){toast("填称重重量");return null}
L.sTotal=(Math.round(L.sPrice*L.sWeight*100)/100);
S.fastCart.push({key:uid("i"),dishId:"",name:L.sName+"切片",
    price:L.sTotal,qty:1,note:L.sWeight+"斤 · 切"+L.sCount+"片",status:"new"});
log("切片称重",L.sName+" "+L.sWeight+"斤 "+money(L.sTotal));
save();
view="fast";
render();
toast(L.sName+"切片 "+L.sWeight+"斤 "+money(L.sTotal)+" 已加入收银");
return null
}
function __fsh3434(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3435];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3437(L){
L.bb3=(ensureBakery());
L.nc=(($("#bk-new-cake").value||"").trim());
if(!L.nc){toast("填新蛋糕名");return null}
L.bb3.cakes.push({id:uid("ck"),name:L.nc,
    sizes:($("#bk-new-sizes").value||"").trim()||"6寸",
    price:parseFloat($("#bk-new-price").value)||0,
    shelfDays:parseFloat($("#bk-new-days").value)||2});
save();
render();
toast(L.nc+" 已加入蛋糕价目");
return null
}
function __fsh3436(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3437];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3439(L){
ensureStockCfg();
L.supn=($("#sup-name").value.trim());
if(!L.supn){toast("填供应商名");return null}
S.suppliers.unshift({id:uid("sup"),name:L.supn,contact:$("#sup-contact").value.trim(),
    phone:$("#sup-phone").value.trim(),cats:$("#sup-cats").value.trim(),terms:$("#sup-terms").value});
render();
toast("供应商已新增："+L.supn);
return null
}
function __fsh3438(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3439];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3441(L){
ensureStockCfg();
L.supDel=(S.suppliers.filter(function(x){return x.id===L.id})[0]);
if(L.supDel){
    L.__up.supUsed=(S.inventory.filter(function(i){
     return i.supplier===L.supDel.name}).length);
    L.__up.supPending=(S.purchaseOrders.filter(function(p){
     return p.supplier===L.supDel.name
      &&(p.status==="待到货"||p.status==="部分到货")}).length);
    if(L.__up.supUsed||L.__up.supPending){
     toast(L.supDel.name+" 还供着 "+L.__up.supUsed+" 种原料"
      +(L.__up.supPending?"、有 "+L.__up.supPending+" 张待到货采购单":"")
      +"，先改掉再删");return null}}
S.suppliers=S.suppliers.filter(function(x){return x.id!==L.id});
save();
render();
toast("供应商已删除");
return null
}
function __fsh3440(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3441];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3443(L){
$("#ccRows").insertAdjacentHTML("beforeend",ccRowHtml({}));
ccRefresh();
return null
}
function __fsh3442(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3443];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3445(L){
L.crow=(L.el.closest(".cc-item"));
if(L.crow)L.crow.remove();
if(!$$("#ccRows .cc-item").length)
    $("#ccRows").insertAdjacentHTML("beforeend",ccRowHtml({}));
ccRefresh();
return null
}
function __fsh3444(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3445];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3447(L){
ensureStockCfg();
L.cnn=($("#cc-new-name").value.trim());
if(!L.cnn){toast("填新原料名");return null}
if(invByName(L.cnn)){toast("库存里已有 "+L.cnn+"，直接在上面选");return null}
L.cni=({id:uid("s"),name:L.cnn,cat:"其他",cat1:"其他",
    cat2:"其他",cat3:"其他",qty:0,
    unit:$("#cc-new-unit").value.trim()||"份",warn:0,
    cost:parseFloat($("#cc-new-price").value)||0,supplier:"",
    expire:"",location:"",loss:0,batches:[]});
S.inventory.push(L.cni);
save();
$("#ccRows").insertAdjacentHTML("beforeend",
    ccRowHtml({invId:L.cni.id,name:L.cnn,qty:""}));
ccRefresh();
toast("原料已加到库存："+L.cnn);
return null
}
function __fsh3446(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3447];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3449(L){
ensureStockCfg();
L.ccd=(dishById(L.id));
if(!L.ccd)return null
L.card=(ccCollect());
L.merged=({});
L.card.items.forEach(function(x){
    var m=L.merged[x.invId];
    if(m){var inv0=invById(x.invId);
     var r1=unitRate(m.unit,inv0.unit,inv0)||1;
     var r2v=unitRate(x.unit,inv0.unit,inv0)||1;
     m.qty=r2(m.qty+x.qty*r2v/r1)}
    else L.merged[x.invId]=x});
L.card.items=Object.keys(L.merged).map(function(k){return L.merged[k]});
L.calc=(costCardCalc(L.ccd,L.card));
if(!L.card.items.length||L.calc.total<=0){
    toast("先绑定原料并填每份用量");return null}
L.ccd.costCard={items:L.card.items,seasoning:L.card.seasoning,
    labor:L.card.labor,other:L.card.other,updated:localToday()};
L.ccd.cost=L.calc.total;
L.crec=(S.recipes.filter(function(r){return r.dish===L.ccd.name})[0]);
if(!L.crec){L.crec={id:uid("rc"),dish:L.ccd.name,items:[]};
    S.recipes.unshift(L.crec)}
L.crec.items=L.card.items.map(function(x){
    var inv=invById(x.invId);
    return {invId:x.invId,name:inv?inv.name:x.name,
     qty:Math.round(ccEffQty(x)*1000)/1000,unit:inv?inv.unit:x.unit}});
log("成本卡",L.ccd.name+" 每份成本 "+money(L.calc.total)
    +" 毛利率 "+L.calc.margin+"%");
save();
closeModal();
stockTab="cost";
render();
toast("成本卡已保存："+L.ccd.name+" 每份成本 "+money(L.calc.total)
    +"，毛利率 "+L.calc.margin+"%");
return null
}
function __fsh3448(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3449];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3451(L){
ensureStockCfg();
L.ccl=(dishById(L.id));
if(!L.ccl)return null
delete L.ccl.costCard;
S.recipes=S.recipes.filter(function(r){return r.dish!==L.ccl.name});
save();
closeModal();
stockTab="cost";
render();
toast("成本卡已清空："+L.ccl.name);
return null
}
function __fsh3450(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3451];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3453(L){
ccCat=L.id;
render();
revealId("stkRecipe");
return null
}
function __fsh3452(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3453];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3455(L){
ccQ=$("#cc-q").value.trim();
ccFilter=$("#cc-filter").value;
render();
return null
}
function __fsh3454(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3455];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3457(L){
ensureStockCfg();
L.ccsv=("菜名,分类,售价,原料成本,调料成本,人工成本,其他成本,每份总成本,毛利额,毛利率,原料明细\n"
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
       .map(csvCell).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.ccsv,"成本卡-"+today()+".xlsx");
toast("成本卡已导出 "+S.dishes.length+" 道菜");
return null
}
function __fsh3456(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3457];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3459(L){
supplierModal(L.id);
return null
}
function __fsh3458(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3459];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3461(L){
ensureStockCfg();
L.supName=($("#sup-name").value.trim());
if(!L.supName){toast("填供应商名");return null}
L.supOld=(L.id?S.suppliers.filter(function(x){
    return x.id===L.id})[0]:null);
if(S.suppliers.some(function(x){
     return x.name===L.supName&&(!L.supOld||x.id!==L.supOld.id)})){
    toast("已有这个供应商");return null}
L.supData=({name:L.supName,contact:$("#sup-contact").value.trim(),
    phone:$("#sup-phone").value.trim(),
    address:($("#sup-address")||{}).value?$("#sup-address").value.trim():"",
    cats:$("#sup-cats").value.trim(),terms:$("#sup-terms").value,
    qual:($("#sup-qual")||{}).value?$("#sup-qual").value.trim():"",
    qualExpire:($("#sup-qual-exp")||{}).value||"",
    score:parseFloat(($("#sup-score")||{}).value)||""});
}
function __fsc3462(L){
if(L.supOld){
    if(L.supOld.name!==L.supName){
     S.inventory.forEach(function(i){
      if(i.supplier===L.supOld.name)i.supplier=L.supName});
     S.purchaseOrders.forEach(function(p){
      if(p.supplier===L.supOld.name)p.supplier=L.supName})}
    Object.assign(L.supOld,L.supData)}
   else S.suppliers.unshift(Object.assign({id:uid("sup")},L.supData));
save();
closeModal();
if(stockTab!=="set")stockTab="sup";
render();
toast("供应商已保存："+L.supName);
return null
}
function __fsh3460(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3461,__fsc3462];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3464(L){
issueModal();
return null
}
function __fsh3463(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3464];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3466(L){
$("#issueRows").insertAdjacentHTML("beforeend",issueRowHtml());
return null
}
function __fsh3465(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3466];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3468(L){
L.irow=(L.el.closest(".issue-item"));
if(L.irow)L.irow.remove();
if(!$$("#issueRows .issue-item").length)
    $("#issueRows").insertAdjacentHTML("beforeend",issueRowHtml());
return null
}
function __fsh3467(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3468];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3470(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.issueDept=($("#issue-dept").value.trim());
if(!L.issueDept){toast("填领料部门 / 门店");return null}
L.issueItems=([]);L.issueBad=("");L.issueSum=({});
$$("#issueRows .issue-item").forEach(function(row){
    var inv=invById(row.querySelector(".issue-name").value);
    var q=parseFloat(row.querySelector(".issue-qty").value)||0;
    if(!inv||q<=0)return;
    /* 同一原料多行先汇总再校验，重复行不能绕过库存扣成负数 */
    L.issueSum[inv.id]=r3((L.issueSum[inv.id]||0)+q);
    if(L.issueSum[inv.id]>inv.qty+0.0001)
     L.issueBad=inv.name+" 只有 "+inv.qty+inv.unit
      +"，领料合计 "+L.issueSum[inv.id]+inv.unit;
    L.issueItems.push({inv:inv,qty:q})});
if(L.issueBad){toast(L.issueBad);return null}
if(!L.issueItems.length){toast("填领料数量");return null}
L.issueNo=("LL"+localToday().replace(/-/g,"")
    +String((S.issueSheets||[]).length+1).padStart(2,"0"));
L.issueAmt=(0);
L.issueDocItems=(L.issueItems.map(function(x){
    var amt=r2(invConsume(x.inv,x.qty));
    L.issueAmt+=amt;
    stockLedgerAdd("领料出库",x.inv,-x.qty,
     "领料 "+L.issueNo+" · "+L.issueDept,-amt,
     {by:($("#issue-by")||{}).value.trim()||undefined});
    return {invId:x.inv.id,name:x.inv.name,qty:x.qty,
     unit:x.inv.unit,amt:amt}}));
S.issueSheets.unshift({id:uid("ll"),no:L.issueNo,
    time:localToday()+" "+nowT(),dept:L.issueDept,
    by:$("#issue-by").value.trim(),note:$("#issue-note").value.trim(),
    items:L.issueDocItems,amt:r2(L.issueAmt)});
log("领料",L.issueNo+" "+L.issueDept+" "+L.issueDocItems.length
    +" 种 "+money(L.issueAmt));
save();
closeModal();
stockTab="transfer";
render();
toast("领料单 "+L.issueNo+" 已出库，金额 "+money(L.issueAmt));
return null
}
function __fsh3469(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3470];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3472(L){
semiModal();
return null
}
function __fsh3471(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3472];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3474(L){
$("#semiRows").insertAdjacentHTML("beforeend",semiRowHtml());
return null
}
function __fsh3473(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3474];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3476(L){
L.srow=(L.el.closest(".semi-item"));
if(L.srow)L.srow.remove();
if(!$$("#semiRows .semi-item").length)
    $("#semiRows").insertAdjacentHTML("beforeend",semiRowHtml());
return null
}
function __fsh3475(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3476];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3478(L){
ensureStockCfg();
if(stockLockedBlock())return null
L.semiName=($("#semi-name").value.trim());
L.semiOut=(parseFloat($("#semi-out").value)||0);
L.semiUnit=($("#semi-unit").value.trim()||"份");
if(!L.semiName){toast("填半成品名");return null}
if(L.semiOut<=0){toast("填产出数量");return null}
L.semiItems=([]);L.semiCost=(0);L.semiInQty=(0);L.semiBad=("");
$$("#semiRows .semi-item").forEach(function(row){
    var q=parseFloat(row.querySelector(".semi-qty").value)||0;
    var inv=invById(row.querySelector(".semi-name").value);
    var nm=inv?inv.name:"";
    if(!inv||q<=0)return;
    if(q>inv.qty)L.semiBad=nm+" 库存只有 "+inv.qty+inv.unit;
    L.semiItems.push({invId:inv.id,name:nm,qty:q,unit:inv.unit,inv:inv});
    L.semiCost+=q*(inv.cost||0);L.semiInQty+=q});
if(L.semiBad){toast(L.semiBad);return null}
if(!L.semiItems.length){toast("填领用原料数量");return null}
L.semiItems.forEach(function(x){
    var samt=invConsume(x.inv,x.qty);
    stockLedgerAdd("出库",x.inv,-x.qty,"半成品加工领料 · "+L.semiName,-samt)});
L.semiItem=(invByName(L.semiName));
}
function __fsc3479(L){
if(!L.semiItem){
    L.semiItem={id:uid("s"),name:L.semiName,cat:"自制半成品",
     cat1:"半成品",cat2:"自制半成品",cat3:"酱料半成品",qty:0,
     unit:L.semiUnit,warn:0,maxQty:0,cost:0,barcode:"",
     warehouse:"后厨仓",buyUnit:L.semiUnit,buyRate:1,
     shelfDays:parseInt($("#semi-shelf").value,10)||3,
     supplier:"",expire:"",location:"",loss:0,batches:[]};
    S.inventory.unshift(L.semiItem)}
L.semiItem.cat1="半成品";
L.semiItem.cat2=L.semiItem.cat2||"自制半成品";
L.semiItem.cat3=L.semiItem.cat3||"酱料半成品";
L.semiItem.cat=L.semiItem.cat2;
L.semiItem.semiRecipe={outQty:L.semiOut,unit:L.semiUnit,
    items:L.semiItems.map(function(x){
     return {invId:x.invId,name:x.name,qty:x.qty,unit:x.unit}}),
    updated:localToday()};
L.semiUnitCost=(r2(L.semiCost/L.semiOut));
invAdd(L.semiItem,L.semiOut,L.semiUnitCost,
    daysFromNow(parseInt($("#semi-shelf").value,10)||3));
stockLedgerAdd("入库",L.semiItem,L.semiOut,
    "半成品加工入库 · 单位成本 "+money(L.semiUnitCost),r2(L.semiCost));
L.semiJob=({id:uid("bj"),
    no:"BJ"+localToday().replace(/-/g,"")
     +String(S.semiJobs.length+1).padStart(2,"0"),
    time:localToday()+" "+nowT(),name:L.semiName,outQty:L.semiOut,
    unit:L.semiUnit,unitCost:L.semiUnitCost,
    yieldRate:L.semiInQty?Math.round(L.semiOut/L.semiInQty*1000)/10:0,
    items:L.semiItems.map(function(x){
     return {invId:x.invId,name:x.name,qty:x.qty,unit:x.unit}})});
S.semiJobs.unshift(L.semiJob);
log("半成品加工",L.semiJob.no+" "+L.semiName+" "+L.semiOut+L.semiUnit
    +" 出成率 "+L.semiJob.yieldRate+"%");
save();
closeModal();
stockTab="transfer";
render();
toast("半成品已入库："+L.semiName+" "+L.semiOut+L.semiUnit
    +"，出成率 "+L.semiJob.yieldRate+"%，单位成本 "
    +money(L.semiUnitCost));
return null
}
function __fsh3477(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3478,__fsc3479];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleBakeryCcAct=Object.create(null);
__T_handleBakeryCcAct["bakery-cake-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3419(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["bakery-cake-next"]=function(Lup,act,el,id,ctx,t,e){return __fsh3422(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["bakery-cake-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3424(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["bakery-bake-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3426(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["bakery-batch-sold"]=function(Lup,act,el,id,ctx,t,e){return __fsh3428(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["bakery-batch-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3430(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["bakery-slice-weight"]=function(Lup,act,el,id,ctx,t,e){return __fsh3432(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["bakery-slice-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3434(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleBakeryCcAct["bakery-cake-menu-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3436(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["supplier-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3438(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["supplier-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3440(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["cc-add-row"]=function(Lup,act,el,id,ctx,t,e){return __fsh3442(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["cc-del-row"]=function(Lup,act,el,id,ctx,t,e){return __fsh3444(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["cc-add-new"]=function(Lup,act,el,id,ctx,t,e){return __fsh3446(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["cc-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3448(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["cc-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3450(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleBakeryCcAct["cc-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh3452(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["cc-filter-btn"]=function(Lup,act,el,id,ctx,t,e){return __fsh3454(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["cc-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3456(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["supplier-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3458(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["supplier-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3460(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["issue-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3463(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["issue-row-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3465(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["issue-row-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3467(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleBakeryCcAct["issue-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3469(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["semi-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3471(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["semi-row-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3473(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["semi-row-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3475(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleBakeryCcAct["semi-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3477(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleBakeryCcAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleBakeryCcAct,L.act)?__T_handleBakeryCcAct[L.act]:__T_handleBakeryCcAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
