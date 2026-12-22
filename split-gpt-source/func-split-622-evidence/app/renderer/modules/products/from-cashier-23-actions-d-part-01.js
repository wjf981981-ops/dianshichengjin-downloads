/* split-gpt products 抽取: 原 modules/cashier/23-actions-d/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function __fsc4447(L){
dishQ=$("#dishSearch").value.trim();
dishLimit=48;
render();
return null
}
function __fsh4446(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4447];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4449(L){
L.d=(dishById(L.id));L.c2=(L.act==="add-fast"?"fast":L.act==="add-pre"?"pre":"table");
if(dishPriceBad(L.d)){toast(L.d.name+" 价格异常，先在菜品设置改价");return null}
L.dms2=(dishMarketState(L.d,ctxMarketTable(L.c2)));
if(!L.dms2.ok){toast(L.d.name+" "+L.dms2.reason);return null}
if(L.c2==="fast"&&!retailGuard(L.d))return null
if(L.d.combo)comboModal(L.d,L.c2);else if(L.d.weighed)weighModal(L.d,L.c2);
   else if(dishHasSpec(L.d))specModal(L.d,L.c2);
   else{addToOrder(orderOf(L.c2),L.d,1,"",0,null,ctxMarketTable(L.c2));render()}
return null
}
function __fsh4448(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4449];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4451(L){
L.sd=(dishById(L.id));
L.sdms=(dishMarketState(L.sd,ctxMarketTable(L.ctx)));
if(!L.sdms.ok){toast(L.sd.name+" "+L.sdms.reason);return null}
addToOrder(orderOf(L.ctx),L.sd,1,"",0,
    {label:L.el.getAttribute("data-label"),
     price:parseFloat(L.el.getAttribute("data-price"))||L.sd.price},ctxMarketTable(L.ctx));
closeModal();
render();
toast(L.sd.name+" 已加入");
return null
}
function __fsh4450(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4451];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4453(L){
L.sides=(S.dishes.filter(function(x){return x.cat==="素菜"||x.cat==="凉菜"}));
$("#comboPick").textContent=L.sides[Math.floor(Math.random()*L.sides.length)].name;
return null
}
function __fsh4452(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4453];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4455(L){
L.cd=(dishById(L.id));
L.cdms=(dishMarketState(L.cd,ctxMarketTable(L.ctx)));
if(!L.cdms.ok){toast(L.cd.name+" "+L.cdms.reason);return null}
L._items=((L.cd.comboItems||[]).map(function(id){var x=dishById(id);return x?x.name:""}).filter(Boolean));
L.note=((L._items.length?"套餐明细："+L._items.join("、")+"；":"")
    +($("#comboPick").getAttribute("data-fixed")?"固定配菜：":"随机配菜：")+$("#comboPick").textContent
    +($("#combo-note").value.trim()?"；"+$("#combo-note").value.trim():""));
addToOrder(orderOf(L.ctx),L.cd,1,L.note,0,null,ctxMarketTable(L.ctx));
closeModal();
render();
toast(L.cd.name+" 已加入");
return null
}
function __fsh4454(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4455];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4457(L){
tempDishModal(L.ctx||"table");
return null
}
function __fsh4456(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4457];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4459(L){
tempDishModal("fast");
return null
}
function __fsh4458(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4459];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4461(L){
L.tdRows=($("#td-rows"));
if(L.tdRows){L.tdRows.insertAdjacentHTML("beforeend",tdRowHtml(false));
    L.__up.tdNames=($$("#td-rows .td-r-name"));
    if(L.__up.tdNames.length)L.__up.tdNames[L.__up.tdNames.length-1].focus()}
return null
}
function __fsh4460(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4461];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4463(L){
L.tdRow=(L.el.closest(".td-row"));
if(L.tdRow)L.tdRow.remove();
return null
}
function __fsh4462(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4463];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4465(L){
L.tpRows=($("#tp-rows"));
if(L.tpRows){L.tpRows.insertAdjacentHTML("beforeend",tpRowHtml(null));
    L.__up.tpNames=($$("#tp-rows .tp-r-name"));
    if(L.__up.tpNames.length)L.__up.tpNames[L.__up.tpNames.length-1].focus()}
return null
}
function __fsh4464(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4465];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4467(L){
L.tpRow=(L.el.closest(".tp-row"));
if(L.tpRow){L.tpRow.remove();toast("已删这一行，点保存生效")}
return null
}
function __fsh4466(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4467];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4471(L){
L.nm=(L.r.querySelector(".td-r-name").value.trim());
L.rawPr=(parseFloat(L.r.querySelector(".td-r-price").value));
L.pr=(isNaN(L.rawPr)?0:L.rawPr);
L.mb=(parseFloat(L.r.querySelector(".td-r-member").value));
L.qt=(Math.max(1,parseInt(L.r.querySelector(".td-r-qty").value,10)||1));
if(!L.nm){if(!L.__up.__up.tdPresetN&&(L.pr>0||!isNaN(L.mb))){L.__up.__up.tdBadRow=L.__up.__up.tdBadRow||(L.i+1);
      L.__up.__up.tdBadMsg=L.__up.__up.tdBadMsg||"填了价格没填名称，补上名称或删掉这行"}return {__r:1,v:undefined}}
if(L.nm.length>20){L.__up.__up.tdBadRow=L.__up.__up.tdBadRow||(L.i+1);
     L.__up.__up.tdBadMsg=L.__up.__up.tdBadMsg||"菜名太长（最多20字）";return {__r:1,v:undefined}}
}
function __fsc4472(L){
if(!(L.pr>0)){L.__up.__up.tdBadRow=L.__up.__up.tdBadRow||(L.i+1);
     L.__up.__up.tdBadMsg=L.__up.__up.tdBadMsg||"价格要大于0，0元菜走赠菜";return {__r:1,v:undefined}}
if(!isNaN(L.mb)&&L.mb<0){L.__up.__up.tdBadRow=L.__up.__up.tdBadRow||(L.i+1);
     L.__up.__up.tdBadMsg=L.__up.__up.tdBadMsg||"会员价不能是负数";return {__r:1,v:undefined}}
L.__up.__up.tdList.push({name:L.nm,price:L.pr,member:isNaN(L.mb)?L.pr:L.mb,qty:L.qt})
}
function __fsd4470(Lup,__this,__args,r,i){var L={__up:Lup,__this:__this,__args:__args};L.r=r;L.i=i;var __hs=[__fsc4471,__fsc4472];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4469(L){return (function (r,i){return __fsd4470(L,this,arguments,r,i)})}
function __fsc4473(L){
L.tdList=([]);L.tdBadRow=(0);L.tdBadMsg=("");
$$(".tp-pick-item").forEach(function(item){
    var chk=item.querySelector(".tp-pick-check");
    if(!chk||!chk.checked)return;
    var p=tempPresets().filter(function(x){return x.id===chk.value})[0];
    if(!p)return;
    var pq=Math.max(1,parseInt(item.querySelector(".tp-pick-qty").value,10)||1);
    L.tdList.push({name:p.name,price:p.price||0,
     member:p.member>0?p.member:(p.price||0),qty:pq,
     cat:p.cat||S.settings.tempCat,taste:p.taste||"",
     method:p.method||"",img:p.img||"",presetId:p.id})});
L.tdPresetN=(L.tdList.length);
void(($$("#td-rows .td-row")).forEach(__fsp4469(L)));
if(L.tdBadRow){toast("第 "+L.tdBadRow+" 行"+(L.tdBadMsg||"填得不对"));return null}
}
function __fsc4474(L){
L._zeroTemp=(L.tdList.filter(function(x){
     return !(x.price>0)||(x.member!=null&&x.member<=0&&x.price>0)}));
if(L._zeroTemp.length&&typeof permCan==="function"&&!permCan("op_giftDish")){
    toast("0元临时菜（"+L._zeroTemp.map(function(x){return x.name}).join("、")
     +"）等于赠菜，当前职务没有赠菜权限，已拦截");return null}
if(L._zeroTemp.length){
    L.__up._zAmt=(L._zeroTemp.reduce(function(a,x){
      return a+Math.max(0,(x.price||0)-(x.member||0))*(x.qty||1)},0));
    L.__up._zMsg=(limitCheck("giftAmt",
     Math.round((orderGiftTotal(orderOf(L.ctx))+L.__up._zAmt)*100)/100,"赠菜"));
    if(L.__up._zMsg){toast(L.__up._zMsg+"，0元临时菜先别加");return null}}
if(!L.tdList.length){toast("勾选预设临时菜，或填名称手动添加，可点「＋ 再加一道临时菜」一次加多道");return null}
}
function __fsc4475(L){
L.tdCat=($("#td-cat-new").value.trim()||$("#td-cat").value||S.settings.tempCat);
L.tdTaste=($("#td-taste-new").value.trim()||$("#td-taste").value);
L.tdMethod=([$("#td-method").value,$("#td-method-note").value.trim()]
    .filter(Boolean).join(" · "));
L.tdImg=(window._tdImg||$("#td-img-url").value.trim());
L.tdOrder=(orderOf(L.ctx));L.tdSaveFormal=($("#td-save").checked);
L.tdList.forEach(function(x){
    var cat=x.presetId?(x.cat||L.tdCat):L.tdCat;
    if(S.cats.indexOf(cat)<0)S.cats.push(cat);
    var taste=x.presetId?x.taste:L.tdTaste;
    var method=x.presetId?x.method:L.tdMethod;
    var td={id:x.presetId?("tmppreset-"+x.presetId):uid("tmp"),
     name:x.name,cat:cat,price:x.price,
     member:x.member,soldout:false,
     taste:taste,method:method,
     img:x.presetId?x.img:L.tdImg,temp:true};
    if(L.tdSaveFormal){
     var exist=S.dishes.filter(function(d){return d.id===td.id})[0];
     if(exist)Object.assign(exist,td);else S.dishes.push(td)}
    addToOrder(L.tdOrder,td,x.qty,
     "临时菜"+(taste?" · "+taste:"")+(method?" · "+method:""))});
window._tdImg="";
save();
closeModal();
render();
toast("已加入 "+L.tdList.length+" 道临时菜："
    +L.tdList.map(function(x){return x.name}).join("、")
    +(L.tdSaveFormal?"（已存为正式菜品）":""));
return null
}
function __fsh4468(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4473,__fsc4474,__fsc4475];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4477(L){
L.cartTglKey=(L.ctx+":"+L.el.getAttribute("data-k"));
cartOpenKey=cartOpenKey===L.cartTglKey?"":L.cartTglKey;
render();
return null
}
function __fsh4476(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4477];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4479(L){
L.od=(orderOf(L.ctx));L.itd=(L.od.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
if(L.itd&&L.itd.status!=="new"){toast("已送单的菜用退菜");return null}
if(L.itd)doReturnDish(L.ctx,L.itd.key,false);
return null
}
function __fsh4478(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4479];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4481(L){
L.o=(orderOf(L.ctx));L.it=(L.o.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
if(L.it&&L.it.status!=="new"){toast("已送厨的菜不能直接改数量，用加菜或退菜");return null}
if(L.it&&parseInt(L.el.getAttribute("data-d"),10)<0&&L.it.qty+parseInt(L.el.getAttribute("data-d"),10)<=0){
    doReturnDish(L.ctx,L.it.key,false);return null}
}
function __fsc4482(L){
if(L.it){L.__up._d=(parseInt(L.el.getAttribute("data-d"),10));
    L.__up._dish=(dishById(L.it.dishId));
    if(L.__up._d>0&&L.__up._dish&&L.__up._dish.remainQty!=null){
     if(L.__up._dish.remainQty<=0){toast(L.__up._dish.name+" 已沽清，只剩 0 份");return null}
     L.__up._dish.remainQty--;if(L.__up._dish.remainQty<=0){L.__up._dish.remainQty=0;L.__up._dish.soldout=true;L.__up._dish.soldoutByQty=true}}
    if(L.__up._d<0&&L.__up._dish&&L.__up._dish.remainQty!=null){
     L.__up._dish.remainQty++;if(L.__up._dish.soldoutByQty){L.__up._dish.soldout=false;L.__up._dish.soldoutByQty=false}}
    L.it.qty=Math.min(999,L.it.qty+L.__up._d);
    if(L.it.qty<=0)L.o.splice(L.o.indexOf(L.it),1)}
render();
return null
}
function __fsh4480(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4481,__fsc4482];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4484(L){
L.o2=(orderOf(L.ctx));L.it2=(L.o2.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
if(L.it2&&L.it2.status==="returned"){toast("已退菜不能改口味/做法");return null}
if(L.it2&&cartServed(L.it2)){toast(L.it2.name+" 已上菜，不能改口味/做法");return null}
if(L.it2)noteModal(L.it2,L.ctx,L.el.getAttribute("data-kind"));
return null
}
function __fsh4483(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4484];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4486(L){
if(L.el.getAttribute("data-act")==="method-del"||L.el.getAttribute("data-act")==="taste-del")return null
L.turnOn=(!L.el.classList.contains("on"));
if(L.turnOn&&L.el.getAttribute("data-single")==="1")
    $$(".note-chip[data-single='1']").forEach(function(c){if(c.getAttribute("data-g")===L.el.getAttribute("data-g")){c.classList.remove("on");c.setAttribute("aria-pressed","false")}});
L.el.classList.toggle("on",L.turnOn);
L.el.setAttribute("aria-pressed",String(L.turnOn));
return null
}
function __fsh4485(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4486];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4488(L){
L.o9=(orderOf(L.ctx));L.it9=(L.o9.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
L.tv=(($("#taste-new")||{}).value||"");
L.tv=L.tv.trim().replace(/\s+/g,"");
if(!L.tv){toast("先输入自定义口味");return null}
if(L.it9){applyNote(L.it9,"taste");noteModal(L.it9,L.ctx,"taste")}
save();
toast("已添加自定义口味："+L.tv);
return null
}
function __fsh4487(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4488];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4490(L){
L.o10=(orderOf(L.ctx));L.it10=(L.o10.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
L.dn10=(L.el.getAttribute("data-n"));
if(L.it10)applyNote(L.it10,"taste");
S.settings.customTastes=(S.settings.customTastes||[]).filter(function(x){return x!==L.dn10});
if(L.it10){L.it10.note=(L.it10.note||"").split(/\s+/).filter(function(w){return w&&w!==L.dn10}).join(" ");
     noteModal(L.it10,L.ctx,"taste")}
save();
toast("已删除自定义口味："+L.dn10);
return null
}
function __fsh4489(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4490];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4492(L){
L.o3=(orderOf(L.ctx));L.it3=(L.o3.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
L.nkind=(L.el.getAttribute("data-kind")||"method");
if(L.it3)applyNote(L.it3,L.nkind);
save();
closeModal();
render();
toast((L.it3&&L.it3.note?(L.nkind==="taste"?"口味":"做法")+"已保存："+L.it3.note:"已清空")
    +(L.it3&&L.it3.status==="sent"?"；这道已下单，后厨按原单做，改动请补打后厨单告知":""));
return null
}
function __fsh4491(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4492];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4494(L){
L.o6=(orderOf(L.ctx));L.it6=(L.o6.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
L.ckind=(L.el.getAttribute("data-kind")||"method");
if(L.it6){L.__up.cp=(noteParts(L.it6));
    L.it6.note=(L.ckind==="taste"?L.__up.cp.method.concat(L.__up.cp.custom):L.__up.cp.taste).join(" ")}
closeModal();
render();
toast((L.ckind==="taste"?"口味":"做法")+"已清空");
return null
}
function __fsh4493(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4494];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4496(L){
L.oi=(orderOf(L.ctx));L.iti=(L.oi.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
if(!L.iti){toast("先选一道菜");return null}
if(L.iti.status==="returned"){toast("已退菜不能改");return null}
if(isGiftItem(L.iti)){toast("赠菜不能改量/改价/打折，先取消赠菜");return null}
L.kind=(L.act==="item-qty"?"qty":L.act==="item-price"?"price":"disc");
L.ttl=(L.kind==="qty"?"改数量":L.kind==="price"?"改价":"单品折扣");
L.curV=(L.kind==="qty"?L.iti.qty:L.kind==="price"?L.iti.price:(L.iti.itemDisc||10));
showModal("<h2>"+L.ttl+" · "+esc(L.iti.name)+"</h2>"
    +'<label class="f"><span>'+(L.kind==="qty"?"数量":L.kind==="price"?"新单价（元）":"折扣（折，8=8折，10=不打折）")
    +'</span><input id="item-edit-v" type="number" step="'+(L.kind==="qty"?"1":"0.1")+'" value="'+L.curV+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="item-edit-do" data-kind="'+L.kind
    +'" data-ctx="'+L.ctx+'" data-k="'+esc(L.iti.key)+'">确认</button></div>');
setTimeout(function(){var v=$("#item-edit-v");if(v){v.focus();v.select()}},60);
return null
}
function __fsh4495(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4496];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4498(L){
if(L.ite.status!=="new"){toast("已送厨的菜不能直接改数量，用加菜或退菜");return null}
if(Math.round(L.vv)<=0){doReturnDish(L.ctx,L.ite.key,false);return null}
L.ite.qty=Math.max(0,Math.min(999,Math.round(L.vv)));
if(L.ite.qty<=0)L.oe.splice(L.oe.indexOf(L.ite),1);
toast(L.ite.name+" 数量已改");
}
function __fsc4502(L){
if(L.vv<0){toast("价格不能为负");return null}
if(L.vv===0&&L.ite.price>0&&typeof permCan==="function"&&!permCan("op_giftDish")){
     toast("改价到0元等于赠菜，当前职务没有赠菜权限，请用赠菜或主管授权");return null}
L.oldP=(L.ite.price);
L.ite.price=Math.round(L.vv*100)/100;
delete L.ite.itemDisc;
opLog((L.t&&L.t.waiter)||"收银台（老板）",L.t&&L.t.waiter?"服务员":"老板","改价",
     L.t?L.t.name:fastLabel(),L.ite.price,L.ite.name+" "+money(L.oldP)+" → "+money(L.ite.price));
toast(L.ite.name+" 已改价 "+money(L.ite.price));
}
function __fsc4506(L){
if(L.vv<=0||L.vv>10){toast("折扣填 0-10，如 8 就是 8 折");return null}
if(!L.ite.origPrice)L.ite.origPrice=L.ite.price;
L._idAmt=(Math.round(L.ite.origPrice*L.ite.qty*(1-L.vv/10)*100)/100);
L._idMsg=(discRoundCheck(L.vv*10,L._idAmt,0,0));
if(L._idMsg){toast(L._idMsg);return null}
L.ite.itemDisc=L.vv;
L.ite.price=Math.round(L.ite.origPrice*L.vv/10*100)/100;
opLog((L.t&&L.t.waiter)||"收银台（老板）",L.t&&L.t.waiter?"服务员":"老板","改价",
     L.t?L.t.name:fastLabel(),L.ite.price,L.ite.name+" 单品"+L.vv+"折 "+money(L.ite.price));
toast(L.ite.name+" 单品"+L.vv+"折，"+money(L.ite.price));
}
function __fsc4510(L){
if(L.kd==="price"){var __fshs4504=[__fsc4502],__fso4503=null;for(var __fsi4505=0;__fsi4505<__fshs4504.length;__fsi4505++){__fso4503=__fshs4504[__fsi4505](L);if(__fso4503)break}if(__fso4503){if(__fso4503.__r)return __fso4503;}}else{var __fshs4508=[__fsc4506],__fso4507=null;for(var __fsi4509=0;__fsi4509<__fshs4508.length;__fsi4509++){__fso4507=__fshs4508[__fsi4509](L);if(__fso4507)break}if(__fso4507){if(__fso4507.__r)return __fso4507;}}
}
function __fsc4514(L){
L.oe=(orderOf(L.ctx));L.ite=(L.oe.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
L.vv=(parseFloat(($("#item-edit-v")||{}).value));
if(!L.ite||isNaN(L.vv)){toast("请输入有效数字");return null}
L.kd=(L.el.getAttribute("data-kind"));
L._needPerm=(L.kd==="qty"?"op_order":L.kd==="price"?"op_price":"op_discount");
if(typeof permCan==="function"&&!permCan(L._needPerm)){
    toast("当前职务「"+currentRoleName()+"」没有"
     +(L.kd==="qty"?"点菜":L.kd==="price"?"改价":"折扣")+"权限");return null}
}
function __fsc4515(L){
if(L.kd==="qty"){var __fshs4500=[__fsc4498],__fso4499=null;for(var __fsi4501=0;__fsi4501<__fshs4500.length;__fsi4501++){__fso4499=__fshs4500[__fsi4501](L);if(__fso4499)break}if(__fso4499){if(__fso4499.__r)return __fso4499;}}else{var __fshs4512=[__fsc4510],__fso4511=null;for(var __fsi4513=0;__fsi4513<__fshs4512.length;__fsi4513++){__fso4511=__fshs4512[__fsi4513](L);if(__fso4511)break}if(__fso4511){if(__fso4511.__r)return __fso4511;}}
closeModal();
save();
render();
return null
}
function __fsh4497(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4514,__fsc4515];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4517(L){
L.itc.waitCall=!L.itc.waitCall;
if(L.itc.waitCall){L.itc.called=false;L.itc.slow=false}
if(L._sentDish&&L.t){L.__up.wtc2=(ensureTicketCfg(L.itc.waitCall?"waitcall":"urge"));
     if(L.__up.wtc2.enabled&&L.__up.wtc2.autoPrint)
      printStationTickets(L.t,[L.itc],L.itc.waitCall?"waitcall":"urge",L.itc.waitCall?"等叫单":"叫起单")}
toast(L.itc.name+(L.itc.waitCall
     ?(L._sentDish?" 已等叫，已打等叫单通知后厨先别做":" 已等叫，送单后厨先别做")
     :(L._sentDish?" 已取消等叫，已打叫起单":" 已取消等叫")))
}
function __fsc4521(L){
L.itc.slow=!L.itc.slow;
if(L.itc.slow){L.itc.called=false;L.itc.waitCall=false}
if(L._sentDish&&L.itc.slow&&L.t){L.__up.stc=(ensureTicketCfg("slow"));
     if(L.__up.stc.enabled&&L.__up.stc.autoPrint)printStationTickets(L.t,[L.itc],"slow","缓上单")}
toast(L.itc.name+(L.itc.slow
     ?(L._sentDish?" 已缓上，已打缓上单通知后厨":" 已缓上，送单后厨缓做")
     :" 已取消缓上"))
}
function __fsc4525(L){
if(L.itc.status==="new"&&!L.itc.waitCall&&!L.itc.slow){
     toast(L.itc.name+" 还没送单，先点送单；叫起是等叫/缓上后用的");return null}
L._wasWait=(L.itc.waitCall||L.itc.slow);
L.itc.called=true;
L.itc.slow=false;
L.itc.waitCall=false;
if(L.itc.status==="new"){toast(L.itc.name+" 已取消等叫，送单后厨正常做")}
    else{toast(L.itc.name+" 已叫起，后厨上菜");
     if(L.t){L.__up.ctc=(ensureTicketCfg("urge"));
      if(L.__up.ctc.enabled&&L.__up.ctc.autoPrint)
       printStationTickets(L.t,[L.itc],"urge","叫起单")}}
}
function __fsc4529(L){
if(L.act==="item-slow"){var __fshs4523=[__fsc4521],__fso4522=null;for(var __fsi4524=0;__fsi4524<__fshs4523.length;__fsi4524++){__fso4522=__fshs4523[__fsi4524](L);if(__fso4522)break}if(__fso4522){if(__fso4522.__r)return __fso4522;}}else{var __fshs4527=[__fsc4525],__fso4526=null;for(var __fsi4528=0;__fsi4528<__fshs4527.length;__fsi4528++){__fso4526=__fshs4527[__fsi4528](L);if(__fso4526)break}if(__fso4526){if(__fso4526.__r)return __fso4526;}}
}
function __fsc4533(L){
L.oc=(orderOf(L.ctx));L.itc=(L.oc.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
if(!L.itc){toast("先选一道菜");return null}
if(L.itc.status==="returned"){toast("已退菜不能等叫/叫起");return null}
if(cartServed(L.itc)){toast(L.itc.name+" 已上菜，不能等叫/缓上/叫起");return null}
L._sentDish=(cartSentLike(L.itc));
if(L.act==="item-wait"){var __fshs4519=[__fsc4517],__fso4518=null;for(var __fsi4520=0;__fsi4520<__fshs4519.length;__fsi4520++){__fso4518=__fshs4519[__fsi4520](L);if(__fso4518)break}if(__fso4518){if(__fso4518.__r)return __fso4518;}}else{var __fshs4531=[__fsc4529],__fso4530=null;for(var __fsi4532=0;__fsi4532<__fshs4531.length;__fsi4532++){__fso4530=__fshs4531[__fsi4532](L);if(__fso4530)break}if(__fso4530){if(__fso4530.__r)return __fso4530;}}
log(L.act==="item-wait"?"等叫":L.act==="item-slow"?"缓上":"叫起",L.itc.name);
save();
render();
return null
}
function __fsh4516(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4533];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4535(L){
S.milkSpec=S.milkSpec||{};
S.milkSpec[L.el.dataset.k]=L.el.dataset.t;
save();
render();
return null
}
function __fsh4534(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4535];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4537(L){
L.tpList=([]);L.tpBad=(0);
$$("#tp-rows .tp-row").forEach(function(r,i){
    var nm=r.querySelector(".tp-r-name").value.trim();
    var pr=parseFloat(r.querySelector(".tp-r-price").value)||0;
    var mb=parseFloat(r.querySelector(".tp-r-member").value);
    var taste=r.querySelector(".tp-r-taste").value.trim();
    var method=r.querySelector(".tp-r-method").value.trim();
    var img=r.querySelector(".tp-r-img-url").value.trim()
     ||r.querySelector(".tp-r-img").value;
    if(!nm){if(pr>0||!isNaN(mb)||taste||method||img)L.tpBad=L.tpBad||(i+1);return}
    L.tpList.push({id:r.getAttribute("data-tpid")||uid("tp"),name:nm,
     price:pr,member:isNaN(mb)?0:mb,
     cat:r.querySelector(".tp-r-cat").value,
     taste:taste,method:method,img:img})});
if(L.tpBad){toast("第 "+L.tpBad+" 个预设填了内容没填名称，补上名称或删掉这行");return null}
S.settings.tempDish=$("#set-temp").checked;
S.settings.tempPresets=L.tpList;
}
function __fsc4538(L){
L.tpList.forEach(function(p){
    if(p.cat&&S.cats.indexOf(p.cat)<0)S.cats.push(p.cat)});
if(L.tpList.length){S.settings.tempCat=L.tpList[0].cat||S.settings.tempCat;
    S.settings.tempPrice=L.tpList[0].price||0;
    S.settings.tempTaste=L.tpList[0].taste||"";
    S.settings.tempMethod=L.tpList[0].method||""}
save();
render();
toast("临时菜设置已保存（"+L.tpList.length+" 个预设）");
return null
}
function __fsh4536(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4537,__fsc4538];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleOrderDishAct=Object.create(null);
__T_handleOrderDishAct["search-dish"]=function(Lup,act,el,id,ctx,t,e){return __fsh4446(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["add-pre"]=function(Lup,act,el,id,ctx,t,e){return __fsh4448(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["spec-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4450(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["combo-reroll"]=function(Lup,act,el,id,ctx,t,e){return __fsh4452(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["combo-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4454(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["temp-dish"]=function(Lup,act,el,id,ctx,t,e){return __fsh4456(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["temp-dish-fast"]=function(Lup,act,el,id,ctx,t,e){return __fsh4458(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["temp-row-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4460(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleOrderDishAct["temp-row-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh4462(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["temp-preset-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4464(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["temp-preset-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh4466(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["temp-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4468(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["cart-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh4476(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["cart-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh4478(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["qty"]=function(Lup,act,el,id,ctx,t,e){return __fsh4480(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["note"]=function(Lup,act,el,id,ctx,t,e){return __fsh4483(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleOrderDishAct["note-chip"]=function(Lup,act,el,id,ctx,t,e){return __fsh4485(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["taste-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4487(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["taste-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh4489(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["note-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4491(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["note-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh4493(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["item-disc"]=function(Lup,act,el,id,ctx,t,e){return __fsh4495(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["item-edit-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh4497(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["item-slow"]=function(Lup,act,el,id,ctx,t,e){return __fsh4516(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleOrderDishAct["milk-spec"]=function(Lup,act,el,id,ctx,t,e){return __fsh4534(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["temp-settings-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4536(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleOrderDishAct["add-dish"]=__T_handleOrderDishAct["add-pre"];__T_handleOrderDishAct["add-fast"]=__T_handleOrderDishAct["add-pre"];__T_handleOrderDishAct["item-qty"]=__T_handleOrderDishAct["item-disc"];__T_handleOrderDishAct["item-price"]=__T_handleOrderDishAct["item-disc"];__T_handleOrderDishAct["item-wait"]=__T_handleOrderDishAct["item-slow"];__T_handleOrderDishAct["item-call"]=__T_handleOrderDishAct["item-slow"];
function handleOrderDishAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleOrderDishAct,L.act)?__T_handleOrderDishAct[L.act]:__T_handleOrderDishAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
