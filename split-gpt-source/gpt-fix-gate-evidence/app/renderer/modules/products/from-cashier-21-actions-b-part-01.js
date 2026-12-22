/* split-gpt products 抽取: 原 modules/cashier/21-actions-b/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function __fsc4386(L){
if(!S.theme)S.theme={};
L._df=(parseInt(S.theme.dishFont,10)||17);
L._dp=(Math.min(32,Math.max(6,parseInt(S.theme.dishPad,10)||16)));
showModal('<h3 style="margin-top:0">菜单卡调节</h3>'
    +'<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap">'
    +'<div style="flex:1;min-width:240px">'
    +'<div class="row" style="align-items:center"><b>字号</b>'
    +'<input type="range" id="dish-font-range" min="12" max="28" step="1" value="'+L._df+'" aria-label="菜单卡字号" style="flex:1;min-width:140px">'
    +'<input type="number" id="dish-font-num" min="12" max="28" step="1" value="'+L._df+'" aria-label="菜单卡字号数字" style="width:80px"><span>px</span></div>'
    +'<div class="row" style="margin-top:14px"><button class="btn" data-act="font-size-step" data-v="-1">A− 减小</button>'
    +'<button class="btn" data-act="font-size-step" data-v="1">A＋ 加大</button></div>'
    +'<div class="row" style="align-items:center;margin-top:20px"><b>框内间距</b>'
    +'<input type="range" id="dish-pad-range" min="6" max="32" step="1" value="'+L._dp+'" aria-label="菜单卡框内间距" style="flex:1;min-width:140px">'
    +'<input type="number" id="dish-pad-num" min="6" max="32" step="1" value="'+L._dp+'" aria-label="菜单卡框内间距数字" style="width:80px"><span>px</span></div>'
    +'<div class="row" style="margin-top:14px"><button class="btn" data-act="dish-pad-step" data-v="-1">间距−</button>'
    +'<button class="btn" data-act="dish-pad-step" data-v="1">间距＋</button>'
    +'<button class="btn" data-act="dish-font-reset">恢复默认</button></div></div>'
    +'<div style="flex:none"><button type="button" class="dish" style="width:220px;cursor:default">'
    +'<b class="dish-name">锅包肉<span class="tag">招牌</span></b>'
    +'<span class="dish-meta">38.00 · 会员 34.00</span></button></div></div>'
    +'<div class="foot"><button class="btn pri big" data-act="close">完成</button></div>');
return null
}
function __fsh4385(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4386];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4388(L){
if(!S.theme)S.theme={};
S.theme.dishFont=17;
S.theme.dishPad=16;
applyTheme();
save();
L._r=(document.getElementById("dish-font-range"));L._n=(document.getElementById("dish-font-num"));
if(L._r)L._r.value=17;
if(L._n)L._n.value=17;
L._rp=(document.getElementById("dish-pad-range"));L._np=(document.getElementById("dish-pad-num"));
if(L._rp)L._rp.value=16;
if(L._np)L._np.value=16;
toast("菜单卡字号 17 · 框内间距 16");
return null
}
function __fsh4387(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4388];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4390(L){
if(!S.theme)S.theme={};
L._ps=(Math.min(32,Math.max(6,(parseInt(S.theme.dishPad,10)||16)+(parseInt(L.el.getAttribute("data-v"),10)||0))));
S.theme.dishPad=L._ps;
applyTheme();
save();
L._r3=(document.getElementById("dish-pad-range"));L._n3=(document.getElementById("dish-pad-num"));
if(L._r3)L._r3.value=L._ps;
if(L._n3)L._n3.value=L._ps;
toast("菜单卡框内间距 "+L._ps);
return null
}
function __fsh4389(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4390];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4392(L){
dishLimit+=48;
render();
return null
}
function __fsh4391(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4392];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4394(L){
L.dRows=([["菜名","分类","价格","会员价","小份价","中份价","大份价","口味","做法","状态","单位","成本价","档口","条码"]]);
S.dishes.forEach(function(d){L.dRows.push([d.name,d.cat,d.price,d.member,
    d.specSmall||0,d.specMid||0,d.specLarge||0,d.taste||"",d.method||"",
    d.soldout?"沽清":"在售",d.unit||"份",d.cost||0,d.station||"",d.barcode||""])});
csvDownload(S.store.name+"-菜品导出-"+today()+".csv",L.dRows);
toast("菜品已导出 "+S.dishes.length+" 道");
return null
}
function __fsh4393(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4394];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4396(L){
csvDownload("菜品导入模板.csv",[["菜名","分类","价格","会员价","小份价","中份价","大份价","口味","做法","状态","单位","成本价","档口","条码"],
    ["招牌水煮鱼","招牌菜",88,79,0,0,0,"麻辣","水煮","在售","份",30,"热菜",""],
    ["清炒时蔬","素菜",18,16,12,18,24,"清淡","炒","在售","份",6,"热菜",""]]);
toast("菜品导入模板已下载，照格式填好再导入");
return null
}
function __fsh4395(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4396];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4398(L){
dishEditModal(null);
return null
}
function __fsh4397(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4398];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4400(L){
dishEditModal(dishById(L.id));
return null
}
function __fsh4399(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4400];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp4402(L){return ((validPrice($("#de-price").value)||0)||0)}
function __fsp4403(L){return ((validPrice($("#de-member").value)||0)>0?(validPrice($("#de-member").value)||0):((validPrice($("#de-price").value)||0)||0))}
function __fsp4404(L){return ((validPrice($("#de-cost").value)||0)||0)}
function __fsp4405(L){return (L.comboTxt||L.comboType)}
function __fsp4406(L){return ((validPrice($("#de-activity").value)||0)||0)}
function __fsp4407(L){return ((validPrice($("#de-group").value)||0)||0)}
function __fsp4408(L){return ((validPrice($("#de-spec-s").value)||0)||0)}
function __fsp4409(L){return ((validPrice($("#de-spec-m").value)||0)||0)}
function __fsp4410(L){return ((validPrice($("#de-spec-l").value)||0)||0)}
function __fsp4411(L){return ((validPrice($("#de-addon").value)||0)||0)}
function __fsp4412(L){return ((validPrice($("#de-pack").value)||0)||0)}
function __fsp4413(L){return ((function(){var mp={};
     $$(".de-market-price").forEach(function(inp){
      mp[inp.getAttribute("data-mkid")]=validPrice(inp.value)||0});
     return mp})())}
function __fsp4414(L){return ((validPrice($("#de-weighed-member").value)||0)||0)}
function __fsp4415(L){return (parseFloat($("#de-min-weight").value)||0)}
function __fsp4416(L){return ($("#de-unit").value.trim()||"份")}
function __fsp4417(L){return (Math.max(1,parseInt($("#de-min-qty").value,10)||1))}
function __fsp4418(L){return (Math.max(0,parseInt($("#de-max-qty").value,10)||0))}
function __fsp4419(L){return (parseFloat($("#de-tax").value)||0)}
function __fsp4420(L){return (parseFloat($("#de-near-off").value)||0)}
function __fsp4421(L){return (window._deImg||$("#de-img-url").value.trim())}
function __fsc4422(L){
L.oldDish=(dishById(L.id));L.oldPrice=(L.oldDish?L.oldDish.price:0);L.oldName=(L.oldDish?L.oldDish.name:"");
if(L.oldDish&&L.oldDish.costCard)L.data.cost=costCardCalc(L.oldDish).total;
Object.assign(L.oldDish,L.data);
}
function __fsc4423(L){
if(L.oldName&&L.oldName!==L.data.name){
     (S.recipes||[]).forEach(function(r){if(r.dish===L.oldName)r.dish=L.data.name});
     (S.coupons||[]).forEach(function(c){if(c.dishId===L.id)c.dishName=L.data.name});
     (S.promos||[]).forEach(function(p){if(p.dishId===L.id)p.dishName=L.data.name;
      if(p.giftDishId===L.id)p.giftDishName=L.data.name});
     (S.memberPromos||[]).forEach(function(p){if(p.dishId===L.id)p.dishName=L.data.name;
      if(p.giftDishId===L.id)p.giftDishName=L.data.name})}
}
function __fsc4424(L){
if(L.oldPrice!==L.data.price)opLog("收银台（老板）","老板","改价","—",L.data.price,
     L.data.name+" "+money(L.oldPrice)+" → "+money(L.data.price))
}
function __fsc4428(L){
S.dishes.push(Object.assign({id:uid("d"),soldout:false,stock:99},L.data));
}
function __fsc4432(L){
L.dn=($("#de-name").value.trim());
if(!L.dn){toast("填菜名");return null}
if(L.dn.length>40){toast("菜名太长（"+L.dn.length+"字），最多40字，改短再保存");$("#de-name").focus();return null}
L._pf=([["#de-price","价格"],["#de-member","会员价"],["#de-cost","成本价"],
    ["#de-activity","活动价"],["#de-group","团购价"],["#de-spec-s","小份价"],
    ["#de-spec-m","中份价"],["#de-spec-l","大份价"],["#de-addon","加料费"],
    ["#de-pack","打包费"],["#de-weighed-member","称重会员价"]]);
L._badPf=(null);
for(L._pi=(0);L._pi<L._pf.length;L._pi++){L.__up._pel=($(L._pf[L._pi][0]));
    if(L.__up._pel&&L.__up._pel.value.trim()!==""&&validPrice(L.__up._pel.value)==null){
     L._badPf=[L.__up._pel,L._pf[L._pi][1]];break}}
if(!L._badPf)$$(".de-market-price").forEach(function(inp){
    if(!L._badPf&&inp.value.trim()!==""&&validPrice(inp.value)==null)
     L._badPf=[inp,"市别价"]});
}
function __fsc4433(L){
if(!L._badPf){L.__up._taxEl=($("#de-tax"));L.__up._taxV=(parseFloat(L.__up._taxEl&&L.__up._taxEl.value));
    if(L.__up._taxEl&&L.__up._taxEl.value.trim()!==""&&(!isFinite(L.__up._taxV)||L.__up._taxV<0||L.__up._taxV>100))
     L._badPf=[L.__up._taxEl,"税率（0-100）"]}
if(L._badPf){toast(L._badPf[1]+"填 0 到 "+PRICE_MAX+" 之间的数");
    L._badPf[0].focus();return null}
L.comboType=($("#de-combo-type").value);L.comboTxt=($("#de-combo").value.trim());
L.comboSideMode=($("#de-combo-side-mode")?$("#de-combo-side-mode").value:"random");
L.comboFixed=($("#de-combo-fixed")?$("#de-combo-fixed").value.split(",").map(function(x){return x.trim()}).filter(Boolean):[]);
L.comboItems=($("#de-combo-items")?$("#de-combo-items").value.split(",").map(function(x){return x.trim()}).filter(Boolean):[]);
L._bcIn=($("#de-barcode").value.trim());
if(L._bcIn){L.__up._bcDup=(S.dishes.filter(function(x){return x.id!==L.id&&x.barcode
     &&String(x.barcode).trim().toLowerCase()===L._bcIn.toLowerCase()})[0]);
    if(L.__up._bcDup){toast("条码 "+L._bcIn+" 已被「"+L.__up._bcDup.name+"」占用，换个条码再保存");
     $("#de-barcode").focus();return null}}
L.data=(({name:(L.dn),cat:($("#de-cat").value),price:__fsp4402(L),member:__fsp4403(L),cost:__fsp4404(L),weighed:($("#de-weighed").checked),combo:__fsp4405(L),comboType:(L.comboType),comboSideMode:(L.comboSideMode),comboFixed:(L.comboFixed),comboItems:(L.comboItems),taste:($("#de-taste").value.trim()),method:($("#de-method").value.trim()),activityPrice:__fsp4406(L),activityStart:($("#de-act-start").value),activityEnd:($("#de-act-end").value),groupPrice:__fsp4407(L),specSmall:__fsp4408(L),specMid:__fsp4409(L),specLarge:__fsp4410(L),addonFee:__fsp4411(L),packFee:__fsp4412(L),marketPrices:__fsp4413(L),lunchPrice:(0),dinnerPrice:(0),nightPrice:(0),weighedMember:__fsp4414(L),minWeight:__fsp4415(L),unit:__fsp4416(L),minQty:__fsp4417(L),maxQty:__fsp4418(L),taxRate:__fsp4419(L),station:($("#de-station").value.trim()),barcode:($("#de-barcode").value.trim()),weighCodeMode:($("#de-weigh-mode").value),nearOff:__fsp4420(L),discountable:($("#de-discountable").checked),couponable:($("#de-couponable").checked),pointsable:($("#de-pointsable").checked),serviceable:($("#de-serviceable").checked),simpleDeduct:($("#de-simple-deduct")?$("#de-simple-deduct").checked:undefined),img:__fsp4421(L)}));
}
function __fsc4434(L){
L.data.lunchPrice=L.data.marketPrices.lunch||0;
L.data.dinnerPrice=L.data.marketPrices.dinner||0;
L.data.nightPrice=L.data.marketPrices.night||0;
if(L.id){var __fshs4426=[__fsc4422,__fsc4423,__fsc4424],__fso4425=null;for(var __fsi4427=0;__fsi4427<__fshs4426.length;__fsi4427++){__fso4425=__fshs4426[__fsi4427](L);if(__fso4425)break}if(__fso4425){if(__fso4425.__r)return __fso4425;}}else{var __fshs4430=[__fsc4428],__fso4429=null;for(var __fsi4431=0;__fsi4431<__fshs4430.length;__fsi4431++){__fso4429=__fshs4430[__fsi4431](L);if(__fso4429)break}if(__fso4429){if(__fso4429.__r)return __fso4429;}}
closeModal();
render();
}
function __fsc4435(L){
toast(L.data.img&&!safeQr(L.data.img)?"菜品已保存；注意：外链图片不会在点菜页显示（已显示占位提示），请上传图片文件":"菜品已保存");
return null
}
function __fsh4401(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4432,__fsc4433,__fsc4434,__fsc4435];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4437(L){
L._di=(S.dishes.findIndex(function(x){return x.id===L.id}));
if(L._di<0)return null
L._dd0=(S.dishes[L._di]);L._dir=(L.act==="dish-up"?-1:1);L._dj=(-1);
for(L._dk=(L._di+L._dir);L._dk>=0&&L._dk<S.dishes.length;L._dk+=L._dir){
    if(S.dishes[L._dk].cat===L._dd0.cat){L._dj=L._dk;break}}
if(L._dj<0){toast("「"+L._dd0.name+"」已是本分类"+(L._dir<0?"第一":"最后一")+"道，不能再"+(L._dir<0?"上":"下")+"移");return null}
L._dswap=(S.dishes[L._di]);
S.dishes[L._di]=S.dishes[L._dj];
S.dishes[L._dj]=L._dswap;
save();
render();
toast("菜品顺序已调整：「"+L._dd0.name+"」已"+(L._dir<0?"上移":"下移")+"，点菜页按此顺序显示");
return null
}
function __fsh4436(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4437];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4439(L){
L.dd=(dishById(L.id));
L.dd.soldout=!L.dd.soldout;
render();
if(L.dd.soldout)announce("stock",L.dd.name+" 已沽清，请及时补货");
return null
}
function __fsh4438(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4439];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4441(L){
L._dd=(S.dishes.filter(function(d){return d.id===L.id})[0]);
if(L._dd){if(!Array.isArray(S.dishTrash))S.dishTrash=[];
    S.dishTrash.push(L._dd)}
S.dishes=S.dishes.filter(function(d){return d.id!==L.id});
save();
render();
toast("菜品已删除，可在品项恢复管理恢复");
return null
}
function __fsh4440(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4441];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4443(L){
L.dhP=(DISH_HOVER_PRESETS.filter(function(o){
    return o[0]===L.el.getAttribute("data-v")})[0]);
if(L.dhP){S.theme.dishHover={on:true,preset:L.dhP[0],colors:L.dhP[2].slice()};
    applyTheme();save();render();toast("菜品卡边框已切换："+L.dhP[1])}
return null
}
function __fsh4442(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4443];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4445(L){
S.theme.dishHover={on:true,preset:"rainbow",colors:DISH_HOVER_DEF.slice()};
applyTheme();
save();
render();
toast("菜品卡边框已恢复彩虹");
return null
}
function __fsh4444(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4445];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleDishAct=Object.create(null);
__T_handleDishAct["dish-font-open"]=function(Lup,act,el,id){return __fsh4385(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-font-reset"]=function(Lup,act,el,id){return __fsh4387(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-pad-step"]=function(Lup,act,el,id){return __fsh4389(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-more"]=function(Lup,act,el,id){return __fsh4391(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-export"]=function(Lup,act,el,id){return __fsh4393(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-template"]=function(Lup,act,el,id){return __fsh4395(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-add"]=function(Lup,act,el,id){return __fsh4397(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-edit"]=function(Lup,act,el,id){return __fsh4399(Lup,this,arguments,act,el,id)};
__T_handleDishAct["dish-save"]=function(Lup,act,el,id){return __fsh4401(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-down"]=function(Lup,act,el,id){return __fsh4436(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-soldout"]=function(Lup,act,el,id){return __fsh4438(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-del"]=function(Lup,act,el,id){return __fsh4440(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-hover-preset"]=function(Lup,act,el,id){return __fsh4442(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-hover-reset"]=function(Lup,act,el,id){return __fsh4444(Lup,this,arguments,act,el,id)};__T_handleDishAct["dish-up"]=__T_handleDishAct["dish-down"];
function handleDishAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleDishAct,L.act)?__T_handleDishAct[L.act]:__T_handleDishAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
