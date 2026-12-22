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
