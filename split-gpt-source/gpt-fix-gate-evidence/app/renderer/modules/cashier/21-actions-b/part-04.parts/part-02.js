function __fsh2077(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2078];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2080(L){
ensureDelivery();
L.dlu=(S.delivery.platforms[L.id]);
L.dlu.bound=false;
L.dlu.shopId="";
L.dlu.shopName="";
L.dlu.autoAccept=false;
log("外卖解绑",dlPlatformName(L.id));
render();
flushSave();
revealId("dlPlat-"+L.id);
toast(dlPlatformName(L.id)+"已解绑");
return null
}
function __fsh2079(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2080];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2082(L){
ensureDelivery();
L.sdo=(S.delivery.self);
L.sdo.on=!L.sdo.on;
save();
render();
revealId("dlSelf");
toast(L.sdo.on?"自营外卖开始营业":"自营外卖已打烊");
return null
}
function __fsh2081(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2082];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2084(L){
ensureDelivery();
L.dlo=(S.delivery.platforms[L.id]);
L.dlo.open=!L.dlo.open;
render();
flushSave();
revealId("dlPlat-"+L.id);
toast(dlPlatformName(L.id)+(L.dlo.open?"开始营业":"已打烊"));
return null
}
function __fsh2083(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2084];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2086(L){
dlTab=L.id;
render();
revealId("dlOrders");
return null
}
function __fsh2085(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2086];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2088(L){
dlCat=(dlCat===L.id?"":L.id);
render();
revealId("dlDishes");
return null
}
function __fsh2087(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2088];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2090(L){
dlRepRange=L.id;
render();
revealId("dlReport");
return null
}
function __fsh2089(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2090];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2092(L){
dlCart=[];
dlOrderModal();
return null
}
function __fsh2091(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2092];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2094(L){
L.dld=(dishById(($("#dl-o-dish")||{}).value));
if(!L.dld){toast("先选菜品");return null}
L.dlq=(Math.max(1,parseInt(($("#dl-o-qty")||{}).value,10)||1));
L.dlp=(L.dld.deliveryPrice!=null?L.dld.deliveryPrice:L.dld.price);
L.exist=(dlCart.filter(function(i){return i.name===L.dld.name})[0]);
if(L.exist)L.exist.qty+=L.dlq;
   else dlCart.push({name:L.dld.name,price:L.dlp,qty:L.dlq});
dlOrderModal();
return null
}
function __fsh2093(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2094];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2096(L){
dlCart.splice(parseInt(L.id,10),1);
dlOrderModal();
return null
}
function __fsh2095(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2096];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2098(L){
ensureDelivery();
if(!dlCart.length){toast("先加菜再保存订单");return null}
L.dlPlat=(($("#dl-o-platform")||{}).value||"meituan");
L.dlGoods=(dlCart.reduce(function(s,i){return s+i.price*i.qty},0));
L._sd=(S.delivery.self||{});
}
function __fsc2099(L){
if(L.dlPlat==="self"){
    if(!L._sd.on){toast("自营外卖未开启，先在自营外卖设置里开启");return null}
    if(L._sd.minAmt>0&&L.dlGoods<L._sd.minAmt){
     toast("自营外卖起送价 "+money(L._sd.minAmt)+"，还差 "
      +money(L._sd.minAmt-L.dlGoods));return null}
    L.__up._hm=(nowT().slice(0,5));L.__up._hrs=(String(L._sd.hours||"").split("-"));
    if(L.__up._hrs.length===2&&L.__up._hrs[0]&&L.__up._hrs[1]
     &&!inTimeWindow(L.__up._hm,L.__up._hrs[0].trim(),L.__up._hrs[1].trim())){
     toast("不在自营外卖营业时段 "+L._sd.hours);return null}
    L.__up._feeEl=($("#dl-o-fee"));
    if(L.__up._feeEl)L.__up._feeEl.value=(L._sd.freeAmt>0&&L.dlGoods>=L._sd.freeAmt)
     ?0:Math.max(0,L._sd.fee||0)}
}
function __fsc2100(L){
L.dlOrder=({id:uid("dl"),no:"WM"+String(S.delivery.seq++).padStart(4,"0"),
    platform:L.dlPlat,
    customer:($("#dl-o-customer")||{}).value.trim(),
    phone:($("#dl-o-phone")||{}).value.trim(),
    address:($("#dl-o-address")||{}).value.trim(),
    items:dlCart.slice(),goodsAmt:r2(L.dlGoods),
    deliveryFee:Math.max(0,parseFloat(($("#dl-o-fee")||{}).value)||0),
    note:($("#dl-o-note")||{}).value.trim(),
    status:(L.dlPlat!=="self"&&S.delivery.platforms[L.dlPlat]&&S.delivery.platforms[L.dlPlat].autoAccept)?"制作中":"待接单",
    date:localToday(),time:nowT(),source:"手工录单",
    rider:"",riderPhone:"",rejectReason:"",refundAmt:0,refundReason:""});
S.delivery.orders.unshift(L.dlOrder);
dlCart=[];
dlTab=L.dlOrder.status;
log("外卖录单",L.dlOrder.no+" "+dlPlatformName(L.dlPlat)+" "+money(dlOrderTotal(L.dlOrder)));
closeModal();
render();
flushSave();
revealId("dlOrders");
toast("外卖单 "+L.dlOrder.no+" 已保存，"+L.dlOrder.status);
return null
}
function __fsh2097(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2098,__fsc2099,__fsc2100];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2102(L){
L.dla=(dlFindOrder(L.id));
if(!L.dla)return null
if(L.dla.status!=="待接单"){toast("这单已是"+L.dla.status+"，不能重复接单");return null}
L.dla.status="制作中";
log("外卖接单",L.dla.no);
L._dp=((S.delivery&&S.delivery.printer)||{});
if(L._dp.auto!==false)enqueuePrint("外卖单 "+L.dla.no,
    deliveryTicketText(L.dla),"前台","",
    {ticketType:"delivery",printerId:L._dp.printerId||"",
     copies:L._dp.copies||1});
render();
flushSave();
revealId("dlOrders");
toast(L.dla.no+" 已接单，开始制作");
return null
}
function __fsh2101(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2102];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2104(L){
L.dlr=(dlFindOrder(L.id));
if(!L.dlr)return null
if(L.dlr.status!=="制作中"){toast("这单已是"+L.dlr.status+"，不能重复操作");return null}
L.dlr.status="待取餐";
log("外卖待取餐",L.dlr.no);
render();
flushSave();
revealId("dlOrders");
toast(L.dlr.no+" 制作完成，待骑手取餐");
return null
}
function __fsh2103(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2104];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2106(L){
L.dldv=(dlFindOrder(L.id));
if(!L.dldv)return null
if(L.dldv.status!=="配送中"){
    toast("这单已是"+L.dldv.status+"，不能重复操作");return null}
L.dldv.status="已送达";
log("外卖送达",L.dldv.no);
render();
flushSave();
revealId("dlOrders");
toast(L.dldv.no+" 已送达");
return null
}
function __fsh2105(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2106];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2108(L){
L.dlrj=(dlFindOrder(L.id));
if(!L.dlrj)return null
showModal("<h2>拒单 · "+esc(L.dlrj.no)+"</h2>"
    +'<label class="f"><span>拒单原因</span><select id="dl-reject-reason" aria-label="拒单原因">'
    +"<option>菜品售罄</option><option>后厨忙不过来</option><option>超出配送范围</option>"
    +"<option>客人联系不上</option><option>其他</option></select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-reject-save" data-id="'+L.id
    +'">确认拒单</button></div>',true);
return null
}
function __fsh2107(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2108];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2110(L){
L.dlrs=(dlFindOrder(L.id));
if(!L.dlrs)return null
if(L.dlrs.status!=="待接单"){toast("这单已是"+L.dlrs.status+"，不能拒单");return null}
L.dlrs.status="已拒单";
L.dlrs.rejectReason=($("#dl-reject-reason")||{}).value||"";
log("外卖拒单",L.dlrs.no+" "+L.dlrs.rejectReason);
closeModal();
render();
flushSave();
revealId("dlOrders");
toast(L.dlrs.no+" 已拒单");
return null
}
function __fsh2109(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2110];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2112(L){
L.dlpk=(dlFindOrder(L.id));
if(!L.dlpk)return null
showModal("<h2>骑手取餐 · "+esc(L.dlpk.no)+"</h2>"
    +'<div class="mp-form">'
    +'<label class="f"><span>骑手姓名</span><input id="dl-rider" aria-label="骑手姓名" placeholder="骑手姓名"></label>'
    +'<label class="f"><span>骑手手机号</span><input id="dl-rider-phone" aria-label="骑手手机号" placeholder="骑手手机号"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-pickup-save" data-id="'+L.id
    +'">确认取餐 · 配送中</button></div>',true);
return null
}
function __fsh2111(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2112];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2114(L){
L.dlps=(dlFindOrder(L.id));
if(!L.dlps)return null
if(L.dlps.status!=="待取餐"){toast("这单已是"+L.dlps.status+"，不能取餐");return null}
L.dlps.rider=($("#dl-rider")||{}).value.trim();
L.dlps.riderPhone=($("#dl-rider-phone")||{}).value.trim();
L.dlps.status="配送中";
log("外卖取餐",L.dlps.no+" 骑手 "+(L.dlps.rider||"未填"));
closeModal();
render();
flushSave();
revealId("dlOrders");
toast(L.dlps.no+" 骑手已取餐，配送中");
return null
}
function __fsh2113(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2114];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2116(L){
L.dlrf=(dlFindOrder(L.id));
if(!L.dlrf)return null
L.dlLeft=(r2(dlOrderTotal(L.dlrf)-(L.dlrf.refundAmt||0)));
showModal("<h2>外卖退款 · "+esc(L.dlrf.no)+"</h2>"
    +'<p class="muted">订单总额 '+money(dlOrderTotal(L.dlrf))
    +" · 已退款 "+money(L.dlrf.refundAmt||0)+" · 还可退 "+money(L.dlLeft)
    +"。平台订单的退款要在美团/饿了么商家后台操作，这里记录退款结果。</p>"
    +'<div class="mp-form">'
    +'<label class="f"><span>退款金额（元）</span><input id="dl-refund-amt" type="number" step="0.01" min="0" aria-label="退款金额" value="'+L.dlLeft+'"></label>'
    +'<label class="f"><span>退款原因</span><select id="dl-refund-reason" aria-label="退款原因">'
    +"<option>客人取消</option><option>菜品问题</option><option>配送超时</option>"
    +"<option>少送漏送</option><option>其他</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-refund-save" data-id="'+L.id
    +'">确认退款</button></div>',true);
return null
}
function __fsh2115(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2116];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2118(L){
L.dlfs=(dlFindOrder(L.id));
if(!L.dlfs)return null
if(L.dlfs.status==="已拒单"||L.dlfs.status==="已退款"){toast("这单已是"+L.dlfs.status+"，不能再退款");return null}
L.dlAmt=(parseFloat(($("#dl-refund-amt")||{}).value)||0);
L.dlMax=(r2(dlOrderTotal(L.dlfs)-(L.dlfs.refundAmt||0)));
if(L.dlAmt<=0){toast("填退款金额");return null}
if(L.dlAmt>L.dlMax){toast("退款不能超过还可退的 "+money(L.dlMax));return null}
L.dlfs.refundAmt=r2((L.dlfs.refundAmt||0)+L.dlAmt);
L.dlfs.refundReason=($("#dl-refund-reason")||{}).value||"";
if(L.dlfs.refundAmt>=dlOrderTotal(L.dlfs))L.dlfs.status="已退款";
log("外卖退款",L.dlfs.no+" "+money(L.dlAmt)+" "+L.dlfs.refundReason);
closeModal();
render();
flushSave();
revealId("dlOrders");
toast(L.dlfs.no+" 已退款 "+money(L.dlAmt));
return null
}
function __fsh2117(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2118];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2120(L){
L.dlpr=(dlFindOrder(L.id));
if(!L.dlpr)return null
L._dp2=((S.delivery&&S.delivery.printer)||{});
enqueuePrint("外卖单 "+L.dlpr.no,deliveryTicketText(L.dlpr),
    "前台","",{ticketType:"delivery",printerId:L._dp2.printerId||"",
     copies:L._dp2.copies||1});
toast("外卖单 "+L.dlpr.no+" 已送打印");
return null
}
function __fsh2119(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2120];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2122(L){
L.dldt=(dishById(L.id));
if(!L.dldt)return null
L.dldt.deliveryOn=L.dldt.deliveryOn===false?true:false;
log("外卖上下架",L.dldt.name+(L.dldt.deliveryOn?" 上架":" 下架"));
render();
flushSave();
revealId("dlDishes");
toast(L.dldt.name+(L.dldt.deliveryOn?" 外卖已上架":" 外卖已下架"));
return null
}
function __fsh2121(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2122];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2124(L){
L.dldp=(dishById(L.id));
if(!L.dldp)return null
L.dlNew=(parseFloat(($("#dl-price-"+L.id)||{}).value));
if(validPrice(L.dlNew)==null){toast("外卖价填 0 到 "+PRICE_MAX+" 之间的数");return null}
L.dldp.deliveryPrice=r2(L.dlNew);
log("外卖价",L.dldp.name+" "+money(L.dldp.deliveryPrice));
render();
flushSave();
revealId("dlDishes");
toast(L.dldp.name+" 外卖价已保存 "+money(L.dldp.deliveryPrice));
return null
}
function __fsh2123(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2124];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2126(L){
L.dldb=(dishById(L.id));
if(!L.dldb)return null
L.dldb.deliveryMap={meituan:(($("#dl-map-mt-"+L.id)||{}).value||"").trim(),
    eleme:(($("#dl-map-el-"+L.id)||{}).value||"").trim(),
    jd:(($("#dl-map-jd-"+L.id)||{}).value||"").trim()};
log("外卖绑定菜品",L.dldb.name+" 美团:"+L.dldb.deliveryMap.meituan+" 饿了么:"+L.dldb.deliveryMap.eleme+" 京东:"+L.dldb.deliveryMap.jd);
render();
flushSave();
revealId("dlDishes");
toast(L.dldb.name+" 已绑定外卖菜品");
return null
}
function __fsh2125(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2126];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp2129(L){return (($("#dl-printer")||{}).value||"")}
function __fsp2130(L){return (Math.max(1,Math.min(5,parseInt(($("#dl-printer-copies")||{}).value,10)||1)))}
function __fsp2131(L){return (!!($("#dl-printer-auto")||{}).checked)}
function __fsp2132(L){return ((($("#dl-auto-range")||{}).value||"").trim())}
function __fsp2133(L){return (parseInt(($("#dl-auto-max")||{}).value,10)||0)}
function __fsp2134(L){return (parseInt(($("#dl-auto-reject")||{}).value,10)||0)}
function __fsp2135(L){return (parseInt(($("#dl-print-ahead")||{}).value,10)||0)}
function __fsp2136(L){return (!!($("#dl-voice-new")||{}).checked)}
function __fsp2137(L){return (!!($("#dl-soldout-sync")||{}).checked)}
function __fsp2138(L){return (parseInt(($("#dl-urge-min")||{}).value,10)||0)}
function __fsp2128(L){return (({printerId:__fsp2129(L),copies:__fsp2130(L),auto:__fsp2131(L),autoRange:__fsp2132(L),autoMax:__fsp2133(L),autoRejectMin:__fsp2134(L),printAheadMin:__fsp2135(L),voiceNew:__fsp2136(L),soldoutSync:__fsp2137(L),urgeMin:__fsp2138(L)}))}
function __fsc2139(L){
ensureDelivery();
void((S.delivery.printer = __fsp2128(L)));
log("外卖打印机",JSON.stringify(S.delivery.printer));
render();
flushSave();
revealId("dlPrinter");
toast("外卖打印机已保存");
return null
}
function __fsh2127(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2139];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2141(L){
ensureDelivery();
L.bn=((($("#dl-bind-name")||{}).value||"").trim());
if(!L.bn){toast("填外卖菜品名");return null}
if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
S.delivery.dishBinds.push({platform:($("#dl-bind-platform")||{}).value||"美团",
    name:L.bn,dishId:($("#dl-bind-dish")||{}).value||""});
log("外卖绑定前台",L.bn);
render();
flushSave();
revealId("dlBind");
toast("已绑定");
return null
}
function __fsh2140(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2141];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2143(L){
ensureDelivery();
if(Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds.splice(parseInt(L.id,10),1);
render();
flushSave();
revealId("dlBind");
toast("已解绑");
return null
}
function __fsh2142(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2143];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2145(L){
ensureDelivery();
if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
L.added=(0);
["美团","饿了么","京东"].forEach(function(pf){S.dishes.forEach(function(d){
    if(d.deliveryOn===false)return;
    if(!S.delivery.dishBinds.some(function(b){return b.platform===pf&&b.name===d.name})){
     S.delivery.dishBinds.push({platform:pf,name:d.name,dishId:d.id});L.added++}})});
log("外卖同名自动绑定",L.added+" 条");
render();
flushSave();
revealId("dlBind");
toast("已按同名自动绑定 "+L.added+" 条");
return null
}
function __fsh2144(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2145];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2147(L){
revealId("dlBind");
L.bn2=($("#dl-bind-name"));
if(L.bn2){L.bn2.value=L.id;L.bn2.focus()}
return null
}
function __fsh2146(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2147];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2149(L){
S.dishes.forEach(function(d){d.deliveryPrice=d.price});
log("外卖价","全部按堂食价");
render();
flushSave();
revealId("dlDishes");
toast("外卖价已全部按堂食价保存");
return null
}
function __fsh2148(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2149];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2151(L){
L.dlrep=(dlReportData());
L.dlrows=([["外卖报表",dlRepRange],["接单数",L.dlrep.done.length],
    ["外卖额",Math.round(L.dlrep.amt*100)/100],
    ["客单价",Math.round(L.dlrep.avg*100)/100],
    ["退款",Math.round(L.dlrep.refund*100)/100],
    ["拒单",L.dlrep.rejected],
    ["平台","接单","外卖额","退款","拒单"]]);
L.dlrep.byPlatform.forEach(function(p){
    L.dlrows.push([p.name,p.n,Math.round(p.amt*100)/100,
     Math.round(p.refund*100)/100,p.rejected])});
L.dlrows.push(["外卖菜品销量","销量","销售额"]);
L.dlrep.top.forEach(function(d){
    L.dlrows.push([d.name,d.qty,Math.round(d.amt*100)/100])});
impDownloadXlsx(L.dlrows,"外卖报表-"+today()+".xlsx","外卖报表");
toast("外卖报表已导出（只含统计）");
return null
}
function __fsh2150(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2151];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2153(L){
L.dlrep2=(dlReportData());
L.dlplines=(["外卖报表 "+today(),"------------------------------",
    "接单 "+L.dlrep2.done.length+" 单 · 外卖额 "+money(L.dlrep2.amt)
     +" · 客单 "+money(L.dlrep2.avg),
    "退款 "+money(L.dlrep2.refund)+" · 拒单 "+L.dlrep2.rejected+" 单"]);
L.dlrep2.byPlatform.forEach(function(p){
    L.dlplines.push(p.name+" "+p.n+" 单 "+money(p.amt))});
enqueuePrint("外卖报表",L.dlplines.join("\n"),"前台","");
toast("外卖报表已送打印");
return null
}
function __fsh2152(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2153];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleDlAct=Object.create(null);
__T_handleDlAct["dl-open"]=function(Lup,act,el,id){return __fsh2075(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-bind-save"]=function(Lup,act,el,id){return __fsh2077(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-unbind"]=function(Lup,act,el,id){return __fsh2079(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-self-open"]=function(Lup,act,el,id){return __fsh2081(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-platform-open"]=function(Lup,act,el,id){return __fsh2083(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-tab"]=function(Lup,act,el,id){return __fsh2085(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-cat"]=function(Lup,act,el,id){return __fsh2087(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-range"]=function(Lup,act,el,id){return __fsh2089(Lup,this,arguments,act,el,id)};
__T_handleDlAct["dl-order-open"]=function(Lup,act,el,id){return __fsh2091(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-cart-add"]=function(Lup,act,el,id){return __fsh2093(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-cart-del"]=function(Lup,act,el,id){return __fsh2095(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-order-save"]=function(Lup,act,el,id){return __fsh2097(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-accept"]=function(Lup,act,el,id){return __fsh2101(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-ready"]=function(Lup,act,el,id){return __fsh2103(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-delivered"]=function(Lup,act,el,id){return __fsh2105(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-reject"]=function(Lup,act,el,id){return __fsh2107(Lup,this,arguments,act,el,id)};
__T_handleDlAct["dl-reject-save"]=function(Lup,act,el,id){return __fsh2109(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-pickup"]=function(Lup,act,el,id){return __fsh2111(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-pickup-save"]=function(Lup,act,el,id){return __fsh2113(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-refund"]=function(Lup,act,el,id){return __fsh2115(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-refund-save"]=function(Lup,act,el,id){return __fsh2117(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-print"]=function(Lup,act,el,id){return __fsh2119(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-dish-toggle"]=function(Lup,act,el,id){return __fsh2121(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-dish-price"]=function(Lup,act,el,id){return __fsh2123(Lup,this,arguments,act,el,id)};
__T_handleDlAct["dl-dish-bind"]=function(Lup,act,el,id){return __fsh2125(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-printer-save"]=function(Lup,act,el,id){return __fsh2127(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-bind-add"]=function(Lup,act,el,id){return __fsh2140(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-bind-del"]=function(Lup,act,el,id){return __fsh2142(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-bind-auto"]=function(Lup,act,el,id){return __fsh2144(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-fail-bind"]=function(Lup,act,el,id){return __fsh2146(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-price-copy"]=function(Lup,act,el,id){return __fsh2148(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-report-export"]=function(Lup,act,el,id){return __fsh2150(Lup,this,arguments,act,el,id)};
__T_handleDlAct["dl-report-print"]=function(Lup,act,el,id){return __fsh2152(Lup,this,arguments,act,el,id)};
function handleDlAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleDlAct,L.act)?__T_handleDlAct[L.act]:__T_handleDlAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
