/* split-deep2: modules/cashier/23-actions-d.js 第2-631行 (part 1/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 23-actions-d.js：动作分发D(点菜~结账退菜)（原 index.html 61939-64800 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分第二轮：分类沽清模块动作（原 switch 内分支原样搬出） */
function __fsc3481(L){
L._cv=(L.el.getAttribute("data-c"));
catF=(catF===L._cv?"":L._cv);
dishLimit=48;
render();
return null
}
function __fsh3480(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3481];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3483(L){
L._ck=(L.el.getAttribute("data-k"));L._cv=(L.el.getAttribute("data-v"));
L._opening=(catOpen[L._ck]!==L._cv);
catOpen[L._ck]=L._opening?L._cv:null;
if(L._opening&&L._ck.indexOf("rep:")===0){
    L.__up._rc=(L._ck.slice(4));
    L.__up._cats=(L.__up._rc==="biz"?(window._repCatsBiz||[])
     :(REP_GROUPS[L.__up._rc]||[]));
    L.__up._c0=(L.__up._cats.filter(function(c){return c[0]===L._cv})[0]);
    if(L.__up._c0&&L.__up._c0[1].length)repSubByCat[L.__up._rc]=L.__up._c0[1][0];
    if(L.__up._rc==="biz")window.__repCat=L._cv}
}
function __fsc3484(L){
if(L._opening&&L._ck==="group"){
    L.__up._gc=((window._grpCats||[]).filter(function(c){return c[0]===L._cv})[0]);
    if(L._cv==="集团报表"){grpTab="report";
     if(!repSubByCat.group)repSubByCat.group=GRP_REP_SUBS[0]}
    else if(L.__up._gc&&L.__up._gc[1].length)grpTab=L.__up._gc[1][0][0]}
if(L._opening&&L._ck==="people"){
    L.__up._pc=(PEOPLE_CATS.filter(function(c){return c[0]===L._cv})[0]);
    if(L.__up._pc&&L.__up._pc[1].length)peopleTab=L.__up._pc[1][0][0]}
}
function __fsc3485(L){
if(L._opening&&L._ck==="device"){
    L.__up._dc=(DEV_CATS.filter(function(c){return c[0]===L._cv})[0]);
    if(L.__up._dc&&L.__up._dc[1].length)deviceTab=L.__up._dc[1][0][0]}
if(L._opening&&L._ck==="stock"){
    L.__up._cat=(STOCK_CATS.filter(function(c){return c[0]===L._cv})[0]);
    if(L.__up._cat&&L.__up._cat[1].length){L.__up._fv=(L.__up._cat[1][0][0]);
     if(L.__up._fv.indexOf("crep:")===0){window._stkRepSet="chain";repSubByCat.stock=L.__up._fv.slice(5);stockTab="report"}
     else if(L.__up._fv.indexOf("rep:")===0){window._stkRepSet="main";repSubByCat.stock=L.__up._fv.slice(4);stockTab="report"}
     else stockTab=L.__up._fv}}
render();
}
function __fsc3486(L){
if(L._opening&&L._ck==="stock"&&stockTab==="report"){
    L.__up._rs2=(document.getElementById("repSec-stock"));
    if(L.__up._rs2)L.__up._rs2.scrollIntoView({block:"start"})}
return null
}
function __fsh3482(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3483,__fsc3484,__fsc3485,__fsc3486];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3488(L){
ensureStockCfg();
L.bri2=(invById(L.id));
if(!L.bri2)return null
L.brBid2=(L.el.getAttribute("data-batch-id")||"");
L.brBatch2=((L.bri2.batches||[]).filter(function(b){
    return b.id===L.brBid2})[0]);
if(!L.brBatch2||!L.brBatch2.quarantine){
    toast("这批不在待检里，请重新打开批次列表");return null}
delete L.brBatch2.quarantine;
if(L.brBatch2.wh==="待检仓")L.brBatch2.wh=L.bri2.warehouse||"后厨仓";
invSync(L.bri2);
stockLedgerAdd("待检合格",L.bri2,0,
    "待检批次核对合格转可售 "+L.brBatch2.qty+L.bri2.unit
    +(L.brBatch2.expire?" · 到期 "+L.brBatch2.expire:""));
log("待检合格",L.bri2.name+" "+L.brBatch2.qty+L.bri2.unit);
save();
stockBatchesModal(L.id);
render();
toast(L.bri2.name+" 待检批次已转可售");
return null
}
function __fsh3487(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3488];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3490(L){
ensureStockCfg();
L.bri=(invById(L.id));
if(!L.bri)return null
L.brBid=(L.el.getAttribute("data-batch-id")||"");
L.brBatch=(L.brBid?(L.bri.batches||[]).filter(function(b){
    return b.id===L.brBid})[0]:null);
if(!L.brBatch){toast("这批已经不在库存里了，请重新打开批次列表");return null}
L.brExp=(L.brBatch.expire||"");
L.brQty=(L.brBatch.qty);
L.bri.batches=L.bri.batches.filter(function(b){return b!==L.brBatch});
invSync(L.bri);
L.bri.loss=r2((L.bri.loss||0)+L.brQty);
stockLedgerAdd("损耗",L.bri,-L.brQty,"批次召回"
    +(L.brExp?" · 到期 "+L.brExp:""));
L.brDishes=(S.dishes.filter(function(d){
    return costCardOf(d).items.some(function(x){
     return x.name===L.bri.name})}));
if(L.bri.qty<=0&&S.stockRules.autoSoldout)
    L.brDishes.forEach(function(d){d.soldout=true});
log("批次召回",L.bri.name+" "+L.brQty+L.bri.unit);
save();
closeModal();
render();
toast("已召回 "+L.bri.name+" "+L.brQty+L.bri.unit
    +(L.brDishes.length?"，关联菜品："
      +L.brDishes.map(function(d){return d.name}).join("、"):""));
return null
}
function __fsh3489(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3490];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3492(L){
ensureStockCfg();
L.rdish=($("#rc-dish").value);L.ritem=($("#rc-item").value);L.rqty=(parseFloat($("#rc-qty").value)||0);
if(L.rqty<=0){toast("填每份用量");return null}
L.rec=(S.recipes.filter(function(r){return r.dish===L.rdish})[0]);
if(!L.rec){L.rec={id:uid("rc"),dish:L.rdish,items:[]};S.recipes.unshift(L.rec)}
L.exist=(L.rec.items.filter(function(x){return x.name===L.ritem})[0]);
if(L.exist)L.exist.qty=L.rqty;else L.rec.items.push({name:L.ritem,qty:L.rqty});
L.rd=(S.dishes.filter(function(d){return d.name===L.rdish})[0]);
if(L.rd&&L.rd.costCard){
    L.rd.costCard.items=L.rec.items.map(function(x){
     var old=L.rd.costCard.items.filter(function(y){
      return y.name===x.name})[0]||{};
     return {name:x.name,qty:x.qty,loss:old.loss||0,price:old.price}});
    L.rd.cost=costCardCalc(L.rd).total}
save();
render();
toast("配方已保存："+L.rdish+" 每份扣 "+L.ritem+" "+L.rqty);
return null
}
function __fsh3491(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3492];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3494(L){
ensureStockCfg();
L.rdel=(S.recipes.filter(function(r){return r.id===L.id})[0]);
S.recipes=S.recipes.filter(function(r){return r.id!==L.id});
if(L.rdel)S.dishes.forEach(function(d){
    if(d.name===L.rdel.dish&&d.costCard)delete d.costCard});
save();
render();
toast("配方已删除，成本卡已清空");
return null
}
function __fsh3493(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3494];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3496(L){
L.newCat=($("#cat-new").value.trim());
if(!L.newCat){toast("填新分类名");return null}
if(S.cats.indexOf(L.newCat)>=0){toast("已有这个分类");return null}
S.cats.push(L.newCat);
if(!Array.isArray(S.comboCats))S.comboCats=[];
if($("#cat-new-combo").checked)S.comboCats.push(L.newCat);
save();
render();
toast("分类「"+L.newCat+"」已添加"
    +($("#cat-new-combo")&&S.comboCats.indexOf(L.newCat)>=0?"（套餐分类）":""));
return null
}
function __fsh3495(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3496];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3498(L){
L.ci=(parseInt(L.el.getAttribute("data-i"),10));L.oldCat=(S.cats[L.ci]);
L.renamed=($("#cat-name-"+L.ci).value.trim());
if(!L.renamed){toast("分类名不能为空");return null}
if(L.renamed!==L.oldCat&&S.cats.indexOf(L.renamed)>=0){toast("已有这个分类名");return null}
S.cats[L.ci]=L.renamed;
S.dishes.forEach(function(d){if(d.cat===L.oldCat)d.cat=L.renamed});
if(Array.isArray(S.comboCats))S.comboCats=S.comboCats.map(function(c){
    return c===L.oldCat?L.renamed:c});
if(S.settings.tempCat===L.oldCat)S.settings.tempCat=L.renamed;
if(catF===L.oldCat)catF=L.renamed;
save();
render();
toast("分类已改名："+L.oldCat+" → "+L.renamed);
return null
}
function __fsh3497(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3498];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3500(L){
L.mi=(parseInt(L.el.getAttribute("data-i"),10));
L.mj=(L.act==="cat-up"?L.mi-1:L.mi+1);
if(L.mj<0||L.mj>=S.cats.length)return null
L.swapCat=(S.cats[L.mi]);
S.cats[L.mi]=S.cats[L.mj];
S.cats[L.mj]=L.swapCat;
save();
render();
toast("分类顺序已调整");
return null
}
function __fsh3499(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3500];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3502(L){
L.ki=(parseInt(L.el.getAttribute("data-i"),10));L.kCat=(S.cats[L.ki]);
if(!Array.isArray(S.comboCats))S.comboCats=[];
if(S.comboCats.indexOf(L.kCat)>=0){
    S.comboCats=S.comboCats.filter(function(c){return c!==L.kCat});
    toast("「"+L.kCat+"」已取消套餐分类")}
   else{S.comboCats.push(L.kCat);toast("「"+L.kCat+"」已设为套餐分类")}
save();
render();
return null
}
function __fsh3501(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3502];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3504(L){
L.ai2=(parseInt(L.el.getAttribute("data-i"),10));
dishEditModal({name:"",cat:S.cats[L.ai2],price:0,member:0});
return null
}
function __fsh3503(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3504];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3506(L){
L.di=(parseInt(L.el.getAttribute("data-i"),10));L.delCat=(S.cats[L.di]);
if(S.cats.length<=1){toast("至少留一个分类");return null}
L.moved=(S.dishes.filter(function(d){return d.cat===L.delCat}));
L.fallback=(S.cats.filter(function(c){return c!==L.delCat})[0]);
L.moved.forEach(function(d){d.cat=L.fallback});
S.cats=S.cats.filter(function(c){return c!==L.delCat});
if(Array.isArray(S.comboCats))
    S.comboCats=S.comboCats.filter(function(c){return c!==L.delCat});
if(S.settings.tempCat===L.delCat)S.settings.tempCat=L.fallback;
(S.settings.tempPresets||[]).forEach(function(tp){if(tp.cat===L.delCat)tp.cat=L.fallback});
if(S.miniDecor&&Array.isArray(S.miniDecor.hiddenCats))
    S.miniDecor.hiddenCats=S.miniDecor.hiddenCats.filter(function(c){return c!==L.delCat});
if(catF===L.delCat)catF="";
save();
render();
toast("分类「"+L.delCat+"」已删除"
    +(L.moved.length?"，"+L.moved.length+" 道菜移到「"+L.fallback+"」":""));
return null
}
function __fsh3505(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3506];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3508(L){
window._soldQ="";
soldoutModal();
return null
}
function __fsh3507(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3508];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3510(L){
L.sd=(dishById(L.id));
if(!L.sd)return null
L.sd.soldout=!L.sd.soldout;
if(!L.sd.soldout&&L.sd.soldoutByQty){L.sd.remainQty=null;L.sd.soldoutByQty=false}
L.sd.soldoutDate=L.sd.soldout?localToday():"";
L.sd.soldoutBySched=false
L._warn=(L.sd.soldout?soldOrderedWarn(L.sd):"");
soldRecord(L.sd,L.sd.soldout?"沽清":"恢复",L.sd.soldout?soldReason():"");
log("沽清",L.sd.name+(L.sd.soldout?" 已沽清":" 已恢复"));
save();
render();
soldoutModal();
toast(L._warn||(L.sd.name+(L.sd.soldout?" 已沽清，点菜页不能点了":" 已恢复供应")));
return null
}
function __fsh3509(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3510];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3512(L){
L.sq=(dishById(L.id));
if(!L.sq)return null
L.qv=(parseInt(($("#sold-qty-"+L.id)||{}).value,10));
if(isNaN(L.qv)||L.qv<0){toast("填剩余份数，如 5");return null}
L.sq.remainQty=L.qv;
L.sq.soldout=L.qv<=0;
L.sq.soldoutByQty=L.qv<=0;
log("沽清份数",L.sq.name+" 剩 "+L.qv+" 份");
save();
render();
soldoutModal();
toast(L.sq.name+(L.qv<=0?" 已沽清":" 还剩 "+L.qv+" 份，下单自动扣"));
return null
}
function __fsh3511(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3512];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3514(L){
L.su=(dishById(L.id));
if(!L.su)return null
L.su.remainQty=null;
if(L.su.soldoutByQty){L.su.soldout=false;L.su.soldoutByQty=false}
log("沽清份数",L.su.name+" 恢复不限量");
save();
render();
soldoutModal();
toast(L.su.name+" 已恢复不限量");
return null
}
function __fsh3513(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3514];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3516(L){
L.sc=(($("#sold-cat")||{}).value);L.on=(L.el.getAttribute("data-v")==="1");L.cn=(0);
L._cr=(soldReason());
S.dishes.forEach(function(d){if(d.cat===L.sc){d.soldout=L.on;d.soldoutDate=L.on?localToday():"";
     soldRecord(d,L.on?"沽清":"恢复",L.on?L._cr:"");
     if(!L.on&&d.soldoutByQty){d.remainQty=null;d.soldoutByQty=false}L.cn++}});
log("分类沽清",L.sc+(L.on?" 沽清 ":" 恢复 ")+L.cn+" 道");
save();
render();
soldoutModal();
toast(L.sc+(L.on?" 已全部沽清":" 已全部恢复")+"（"+L.cn+" 道）");
return null
}
function __fsh3515(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3516];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3518(L){
window._soldCatF=L.el.getAttribute("data-v")||"全部";
L._scEl=($("#sold-cat"));
soldoutModal();
return null
}
function __fsh3517(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3518];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3520(L){
L._cf=(window._soldCatF||"全部");L._q=(window._soldQ||"");
if(!window._soldPicked)window._soldPicked={};
S.dishes.forEach(function(d){if((L._cf==="全部"||d.cat===L._cf)&&(!L._q||d.name.indexOf(L._q)>=0||d.cat.indexOf(L._q)>=0))window._soldPicked[d.id]=true});
soldoutModal();
toast("已全选当前显示 "+Object.keys(window._soldPicked).length+" 道");
return null
}
function __fsh3519(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3520];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3522(L){
window._soldPicked={};
soldoutModal();
return null
}
function __fsh3521(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3522];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3524(L){
L._on=(L.el.getAttribute("data-v")==="1");L._ids=(Object.keys(window._soldPicked||{}));L._n=(0);L._r=(soldReason());
if(!L._ids.length){toast("先勾选菜品，再点批量");return null}
L._ids.forEach(function(_id){var d=dishById(_id);if(!d)return;
     d.soldout=L._on;d.soldoutDate=L._on?localToday():"";d.soldoutBySched=false;
     if(!L._on&&d.soldoutByQty){d.remainQty=null;d.soldoutByQty=false}
     soldRecord(d,L._on?"沽清":"恢复",L._on?L._r:"");L._n++});
window._soldPicked={};
log("批量沽清",(L._on?"沽清 ":"恢复 ")+L._n+" 道");
save();
render();
soldoutModal();
toast("已"+(L._on?"批量沽清 ":"批量恢复 ")+L._n+" 道");
return null
}
function __fsh3523(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3524];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3526(L){
L.ss=(dishById(L.id));
if(!L.ss)return null
L.w=(soldSchedFromForm());
if(!L.w)return null
L.ss.soldoutWindow=L.w;
applySoldoutSchedule();
log("定时沽清",L.ss.name+" "+L.w.start+"-"+L.w.end);
save();
render();
soldoutModal();
toast(L.ss.name+" 定时沽清已设："+L.w.start+"-"+L.w.end+" 到点自动沽清、到点恢复");
return null
}
function __fsh3525(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3526];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3528(L){
L.w2=(soldSchedFromForm());
if(!L.w2)return null
L.sc2=(($("#sold-cat")||{}).value);L.cn2=(0);
S.dishes.forEach(function(d){if(d.cat===L.sc2){d.soldoutWindow=JSON.parse(JSON.stringify(L.w2));L.cn2++}});
applySoldoutSchedule();
log("分类定时沽清",L.sc2+" "+L.cn2+" 道");
save();
render();
soldoutModal();
toast(L.sc2+" 定时沽清已设（"+L.cn2+" 道）");
return null
}
function __fsh3527(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3528];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3530(L){
L.sx=(dishById(L.id));
if(!L.sx)return null
L.sx.soldoutWindow=null;
if(L.sx.soldoutBySched){L.sx.soldout=false;L.sx.soldoutBySched=false}
save();
render();
soldoutModal();
toast(L.sx.name+" 定时已取消");
return null
}
function __fsh3529(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3530];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3532(L){
showModal("<h2>批量改价</h2><label class='f'><span>全部菜品价格调整 %（如 5 = 涨5%，-5 = 降5%）</span>"
    +'<input id="bp-pct" type="number" value="5"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="batch-price-do">确认改价</button></div>');
return null
}
function __fsh3531(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3532];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3534(L){
L.pct=(parseFloat($("#bp-pct").value));
if(!(L.pct>=-90&&L.pct<=500)){toast("调整幅度填 -90 到 500");return null}
S.dishes.forEach(function(d){
    d.price=Math.min(PRICE_MAX,Math.max(0,Math.round(d.price*(1+L.pct/100)*100)/100));
    d.member=Math.min(PRICE_MAX,Math.max(0,Math.round(d.member*(1+L.pct/100)*100)/100))});
opLog("收银台（老板）","老板","改价","—",0,"全部菜品批量改价 "+L.pct+"%");
closeModal();
render();
toast("已批量改价 "+L.pct+"%");
return null
}
function __fsh3533(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3534];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3536(L){
L.anyOn=(S.dishes.some(function(d){return !d.soldout}));
if(L.anyOn){S._batchSoldoutPrev=S.dishes.filter(function(d){return d.soldout}).map(function(d){return d.id});
    S.dishes.forEach(function(d){d.soldout=true})}
   else{L.__up.prev=(S._batchSoldoutPrev||[]);
    S.dishes.forEach(function(d){d.soldout=L.__up.prev.indexOf(d.id)>=0});
    S._batchSoldoutPrev=null}
render();
toast(L.anyOn?"全部菜品已沽清":"已恢复在售（原单独沽清的保持沽清）");
return null
}
function __fsh3535(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3536];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3538(L){
L.tn=($("#type-new").value.trim());
if(!L.tn){toast("填类型名");return null}
if(S.types.some(function(t){return t.name===L.tn})){toast("已有这个桌台类型");return null}
S.types.push({name:L.tn,shape:"⬜",
    seats:Math.max(1,parseInt($("#type-seats").value,10)||4),min:0,fee:0});
render();
return null
}
function __fsh3537(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3538];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3540(L){
L._ty=(S.types[parseInt(L.el.getAttribute("data-i"),10)]);
if(!L._ty)return null
showModal("<h2>编辑桌台类型</h2>"
    +'<label class="f"><span>类型名</span><input id="ty-name" value="'
    +esc(L._ty.name)+'"></label>'
    +'<label class="f"><span>座位数</span><input id="ty-seats" type="number" min="1" value="'
    +(L._ty.seats||4)+'"></label>'
    +'<label class="f"><span>最低消费（元）</span><input id="ty-min" type="number" min="0" value="'
    +(L._ty.min||0)+'"></label>'
    +'<label class="f"><span>服务费（元）</span><input id="ty-fee" type="number" min="0" value="'
    +(L._ty.fee||0)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="type-save" data-i="'
    +L.el.getAttribute("data-i")+'">保存</button></div>');
return null
}
function __fsh3539(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3540];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3542(L){
L._ty2=(S.types[parseInt(L.el.getAttribute("data-i"),10)]);
if(!L._ty2)return null
L._tn2=(($("#ty-name")||{}).value.trim());
if(!L._tn2){toast("填类型名");return null}
if(S.types.some(function(t){return t!==L._ty2&&t.name===L._tn2})){
    toast("已有这个桌台类型");return null}
L._oldTy=(L._ty2.name);
L._ty2.name=L._tn2;
L._ty2.seats=Math.max(1,parseInt(($("#ty-seats")||{}).value,10)||4);
L._ty2.min=Math.max(0,parseFloat(($("#ty-min")||{}).value)||0);
L._ty2.fee=Math.max(0,parseFloat(($("#ty-fee")||{}).value)||0);
}
function __fsc3543(L){
if(L._oldTy!==L._tn2)S.tables.forEach(function(t){
    if(t.type===L._oldTy)t.type=L._tn2});
closeModal();
render();
toast("桌台类型已保存");
return null
}
function __fsh3541(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3542,__fsc3543];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3545(L){
L._ty3=(S.types[parseInt(L.el.getAttribute("data-i"),10)]);
if(!L._ty3)return null
L._used=(S.tables.filter(function(t){return t.type===L._ty3.name}).length);
if(L._used){toast("还有 "+L._used+" 张桌在用「"+L._ty3.name
    +"」，先把这些桌改成其他类型再删");return null}
if(S.types.length<=1){toast("至少留一个桌台类型");return null}
S.types.splice(S.types.indexOf(L._ty3),1);
render();
toast("已删除桌台类型 "+L._ty3.name);
return null
}
function __fsh3544(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3545];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3547(L){
L.mkRows=($("#mk-rows"));
if(L.mkRows){L.mkRows.insertAdjacentHTML("beforeend",
     mkRowHtml({name:"",start:"",end:"",on:true}));
    L.__up.mkNames=($$("#mk-rows .mk-r-name"));
    if(L.__up.mkNames.length)L.__up.mkNames[L.__up.mkNames.length-1].focus()}
return null
}
function __fsh3546(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3547];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3549(L){
L.mkRow=(L.el.closest(".mk-row"));
if(L.mkRow){L.mkRow.remove();toast("已删这一行，点「保存市别设置」生效")}
return null
}
function __fsh3548(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3549];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3553(L){
L.mkSel=function mkSel(cls){var out=[];
     L.r.querySelectorAll("."+cls+":checked").forEach(function(x){out.push(x.value)});
     return out};
}
function __fsc3554(L){
L.nm=(L.r.querySelector(".mk-r-name").value.trim());
L.st=(L.r.querySelector(".mk-r-start").value);
L.en=(L.r.querySelector(".mk-r-end").value);
L.binds=({areas:L.mkSel("mk-b-area"),tables:L.mkSel("mk-b-table"),
     promos:L.mkSel("mk-b-promo"),coupons:L.mkSel("mk-b-coupon"),
     dishes:L.mkSel("mk-b-dish"),groupBuys:L.mkSel("mk-b-group"),
     recharge:L.mkSel("mk-b-recharge")});
L.hasBind=(Object.keys(L.binds).some(function(k){return L.binds[k].length}));
if(!L.nm&&!L.st&&!L.en&&!L.hasBind)return {__r:1,v:undefined}
if(!L.nm){L.__up.__up.mkBad=L.__up.__up.mkBad||("第 "+(L.i+1)+" 个市别没填名称");return {__r:1,v:undefined}}
if(!L.st||!L.en){L.__up.__up.mkBad=L.__up.__up.mkBad||("「"+L.nm+"」起止时间填全");return {__r:1,v:undefined}}
if(L.st===L.en){L.__up.__up.mkBad=L.__up.__up.mkBad||("「"+L.nm+"」开始和结束不能一样");return {__r:1,v:undefined}}
}
function __fsc3555(L){
if(L.__up.__up.mkSeen[L.nm]){L.__up.__up.mkBad=L.__up.__up.mkBad||("市别名称「"+L.nm+"」重复了");return {__r:1,v:undefined}}
L.__up.__up.mkSeen[L.nm]=1;
L.mkId=(L.r.getAttribute("data-mkid")||uid("mk"));
L.r.querySelectorAll(".mk-dish-price-input").forEach(function(inp){
     var dishId=inp.getAttribute("data-dish-id"),raw=String(inp.value).trim();
     var dish=dishById(dishId);if(!dish)return;
     var oldPrice=dish.marketPrices&&dish.marketPrices[L.mkId]>0
      ?dish.marketPrices[L.mkId]:(dish[L.mkId+"Price"]>0?dish[L.mkId+"Price"]:0);
     var nv=raw===""?0:parseFloat(raw);
     if(validPrice(nv)==null){
      L.__up.__up.mkBad=L.__up.__up.mkBad||("「"+L.nm+"」"+dish.name+"市别价填 0 到 "+PRICE_MAX+" 之间的数");return}
     nv=Math.round(nv*100)/100;
     if(nv>0&&L.binds.dishes.indexOf(dishId)<0)L.binds.dishes.push(dishId);
     if(nv!==oldPrice)L.__up.__up.mkPriceUpdates.push(
      {marketId:L.mkId,marketName:L.nm,dishId:dishId,oldPrice:oldPrice,price:nv})});
L.__up.__up.mkList.push({id:L.mkId,name:L.nm,
     start:L.st,end:L.en,on:L.r.querySelector(".mk-r-on").checked,
     areas:L.binds.areas,tables:L.binds.tables,promos:L.binds.promos,
     coupons:L.binds.coupons,dishes:L.binds.dishes,groupBuys:L.binds.groupBuys,
     recharge:L.binds.recharge,
     dishMode:(L.r.querySelector(".mk-r-dishmode")||{}).value==="hide"?"hide":"grey"})
}
function __fsd3552(Lup,__this,__args,r,i){var L={__up:Lup,__this:__this,__args:__args};L.r=r;L.i=i;var __hs=[__fsc3553,__fsc3554,__fsc3555];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp3551(L){return (function (r,i){return __fsd3552(L,this,arguments,r,i)})}
function __fsc3556(L){
L.pc8=(ensurePriceCfg());
L.mkList=([]);L.mkBad=("");L.mkSeen=({});L.mkPriceUpdates=([]);
void(($$("#mk-rows .mk-row")).forEach(__fsp3551(L)));
if(L.mkBad){toast(L.mkBad);return null}
if(!L.mkList.length){toast("至少留一个市别");return null}
if(L.mkPriceUpdates.length&&typeof permCan==="function"&&!permCan("op_price")){
    toast("没有改价权限");return null}
L.pc8.markets=L.mkList;
L.mkPriceUpdates.forEach(function(u){
    var dish=dishById(u.dishId);if(!dish)return;
    if(!dish.marketPrices)dish.marketPrices={};
    dish.marketPrices[u.marketId]=u.price;
    if(u.marketId==="lunch")dish.lunchPrice=u.price;
    if(u.marketId==="dinner")dish.dinnerPrice=u.price;
    if(u.marketId==="night")dish.nightPrice=u.price;
    opLog("收银台（老板）","老板","改价","—",u.price,
     dish.name+" "+u.marketName+"价 "
     +(u.oldPrice>0?money(u.oldPrice):"同原价")+" → "
     +(u.price>0?money(u.price):"同原价"))});
}
function __fsc3557(L){
L.mkList.forEach(function(m){
    if(m.id==="lunch"){L.pc8.lunchStart=m.start;L.pc8.lunchEnd=m.end}
    if(m.id==="dinner"){L.pc8.dinnerStart=m.start;L.pc8.dinnerEnd=m.end}
    if(m.id==="night"){L.pc8.nightStart=m.start;L.pc8.nightEnd=m.end}});
L.pc8.marketOn=$("#mk-market-on").checked;
log("市别设置","保存市别设置");
save();
render();
toast("市别设置已保存");
return null
}
function __fsh3550(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3556,__fsc3557];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3559(L){
L.cm=(L.el.getAttribute("data-v"));
S.theme.catMode=L.cm;
L.wasModal=($("#mask").classList.contains("show"));
applyCat();
save();
if(L.cm==="off"){closeModal();if(view==="custom")render();
    toast(assistantName()+"已关闭，自定义系统里可重新打开")}
   else if(L.wasModal){aiServiceModal();
    toast(assistantName()+(L.cm==="rest"?"休息中":L.cm==="active"?"活动中":"自动活动休息"))}
   else{render();
    toast(assistantName()+(L.cm==="rest"?"休息中":L.cm==="active"?"活动中":"自动活动休息"))}
return null
}
function __fsh3558(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3559];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3561(L){
L.cw=(L.el.getAttribute("data-v")==="on");
S.theme.catWander=L.cw;
L.fabW=($("#aiFab"));
if(!L.cw&&L.fabW){L.fabW.classList.remove("cat-walking","cat-face-left");
    _catWander.s=null;_catWander.state="";applyCatPos(L.fabW)}
applyCat();
save();
if($("#mask").classList.contains("show"))aiServiceModal();else render();
toast(assistantName()+(L.cw?"开始溜达，沿边缘走动":"溜达已关，停在原地"));
return null
}
function __fsh3560(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3561];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCatStockAct=Object.create(null);
__T_handleCatStockAct["cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh3480(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3482(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["batch-release"]=function(Lup,act,el,id,ctx,t,e){return __fsh3487(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["batch-recall"]=function(Lup,act,el,id,ctx,t,e){return __fsh3489(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["recipe-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3491(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["recipe-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3493(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3495(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-rename"]=function(Lup,act,el,id,ctx,t,e){return __fsh3497(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCatStockAct["cat-down"]=function(Lup,act,el,id,ctx,t,e){return __fsh3499(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-combo"]=function(Lup,act,el,id,ctx,t,e){return __fsh3501(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-add-dish"]=function(Lup,act,el,id,ctx,t,e){return __fsh3503(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3505(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["soldout-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3507(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["soldout-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3509(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["soldout-qty"]=function(Lup,act,el,id,ctx,t,e){return __fsh3511(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["soldout-unlimited"]=function(Lup,act,el,id,ctx,t,e){return __fsh3513(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCatStockAct["soldout-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh3515(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["sold-pick-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh3517(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["sold-pick-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3519(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["sold-pick-none"]=function(Lup,act,el,id,ctx,t,e){return __fsh3521(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["sold-pick-batch"]=function(Lup,act,el,id,ctx,t,e){return __fsh3523(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["soldout-sched"]=function(Lup,act,el,id,ctx,t,e){return __fsh3525(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["soldout-cat-sched"]=function(Lup,act,el,id,ctx,t,e){return __fsh3527(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["soldout-sched-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3529(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCatStockAct["batch-price"]=function(Lup,act,el,id,ctx,t,e){return __fsh3531(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["batch-price-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3533(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["batch-soldout"]=function(Lup,act,el,id,ctx,t,e){return __fsh3535(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["type-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3537(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["type-edit"]=function(Lup,act,el,id,ctx,t,e){return __fsh3539(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["type-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3541(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["type-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3544(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["market-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3546(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCatStockAct["market-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3548(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["market-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3550(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh3558(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-wander"]=function(Lup,act,el,id,ctx,t,e){return __fsh3560(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCatStockAct["cat-up"]=__T_handleCatStockAct["cat-down"];
function handleCatStockAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCatStockAct,L.act)?__T_handleCatStockAct[L.act]:__T_handleCatStockAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：点菜菜品模块动作（原 switch 内分支原样搬出） */
/* split-gpt: handleOrderDishAct 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
