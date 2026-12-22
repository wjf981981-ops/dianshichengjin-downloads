function __fsc2350(L){
closeModal();
ensureReserveCfg();
L.rr=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rr)return null
if(L.rr.status!=="待到店"){toast("这条预订已是"+L.rr.status+"，不能重复到店");return null}
if(L.rr.date!==localToday()){toast("这条预订是 "+L.rr.date+"，不是今天，不能提前开台");return null}
L.atab=(S.tables.filter(function(x){return x.name===L.rr.table})[0]);
if(!L.atab||L.atab.status==="busy"){
   L.__up._free=(S.tables.filter(function(x){return x.status!=="busy"&&!x.link}));
   if(!L.__up._free.length){toast("没有空桌，先指定桌台再核销");return null}
   showModal("<h2>指定桌台核销 · "+esc(L.rr.name)+"</h2><p class=\"muted\">订单金额 "+money(L.rr.preAmount||L.rr.estAmount||0)+"，选桌台后到店核销开台。</p>"
    +'<div class="grid-tables" style="max-height:50vh;overflow:auto">'
    +L.__up._free.map(function(x){return '<button class="table-card free" data-act="reserve-assign-arrive" data-id="'+L.rr.id+'" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+"</b><div class=\"muted\">"+esc(x.area||"")+" · 空闲</div></button>"}).join("")
    +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>');return null}
L.rr.status="已核销";
L.rr.verifiedAt=today()+" "+nowT();
L.rr.guestArrived=true;
L.rr.guestArrivedAt=L.rr.verifiedAt;
if(L.rr.checkStatus!=="已确认")L.rr.checkStatus="已确认";
L.opened=(false);
}
function __fsc2351(L){
if(L.atab&&L.atab.status!=="busy"){
   L.atab.status="busy";L.atab.resId=L.rr.id;L.atab.people=L.rr.people;L.atab.waiter=L.rr.sales||"小王";
   L.atab.openedAt=nowT();L.atab.openedAtISO=new Date().toISOString();
   if(L.rr.depositStatus==="已收"){L.atab.deposit=L.rr.deposit;
    L.atab.depositMethod=L.rr.depositMethod||"现金";
    L.atab.depositTradeNo=L.rr.depositTradeNo||"";
    L.atab.depositResId=L.rr.id;L.rr.depositStatus="抵扣";
    depositLedgerAdd("押金转桌",L.rr.deposit,L.atab.depositMethod,
     L.atab.depositTradeNo,"待抵扣",
     {resId:L.rr.id,tableId:L.atab.id,name:L.rr.name,table:L.atab.name},
     "到店押金转桌待抵扣")}
    ensurePreItems(L.rr).forEach(function(i){
     if(i.status==="returned")return;
     L.atab.order.push({key:uid("i"),dishId:i.dishId||"",name:i.name,price:i.price,
      qty:i.qty,note:(i.note?i.note+" · ":"")+"预点菜",
      status:isGiftItem(i)?"gift":"new",weight:i.weight||0})});
   syncPerPersonFees(L.atab);L.opened=true}
L.acust=(custByPhoneOrName(L.rr.phone,L.rr.name));
}
function __fsc2352(L){
if(L.acust){L.acust.lastVisit=today();L.acust.visitCount=(L.acust.visitCount||0)+1;
   L.acust.totalSpent=(L.acust.totalSpent||0)+(L.rr.estAmount||0);
   L.acust.credit=Math.min(100,(L.acust.credit||90)+2)}
announce("reserve","预订客人 "+L.rr.name+" 已到店，请接待到 "+L.rr.table);
render();
toast(L.rr.name+" 已到店"+(L.opened?"，已自动开台 "+L.rr.table
   +(L.rr.preOrder?" 并带入预点菜":"")+(L.atab&&L.atab.deposit?"，押金抵扣 "+money(L.atab.deposit):"")
   :"，已播报"));
return null
}
function __fsh2349(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2350,__fsc2351,__fsc2352];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2354(L){
L._rr=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L._rr){L._rr.table=L.el.getAttribute("data-name");
   document.querySelectorAll('[data-act="reserve-arrive"]');save();
   L.__up._b=(document.createElement("button"));L.__up._b.setAttribute("data-act","reserve-arrive");L.__up._b.setAttribute("data-id",L.id);
   closeModal();document.body.appendChild(L.__up._b);L.__up._b.click();L.__up._b.remove()}
return null
}
function __fsh2353(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2354];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2356(L){
closeModal();
ensureReserveCfg();
L.rc=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rc)return null
if(L.rc.status!=="待到店"){toast("这条预订已是"+L.rc.status+"，不能重复处理");return null}
L.isNo=(L.act==="reserve-noshow");
L.rc.status=L.isNo?"爽约":"已取消";
if(!L.isNo){L.rc.cancelReason="未到店当天撤销";L.rc.cancelledAt=today()+" "+nowT()}
L.ccust=(custByPhoneOrName(L.rc.phone,L.rc.name));
if(L.ccust){
   if(L.isNo){L.ccust.noShow=(L.ccust.noShow||0)+1;
    L.ccust.credit=Math.max(0,(L.ccust.credit||90)-15);
    if(L.ccust.noShow>=S.reserveCfg.noShowLimit
     ||L.ccust.credit<S.reserveCfg.creditMin)L.ccust.risk="黑名单"}
   else{L.ccust.cancelCount=(L.ccust.cancelCount||0)+1;
    L.ccust.credit=Math.max(0,(L.ccust.credit||90)-5)}}
S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:L.rc.name,phone:L.rc.phone,
   type:L.isNo?"爽约":"取消预订",
   detail:L.rc.date+" "+L.rc.time+" "+L.rc.table+" "+L.rc.people+"人"
    +(L.ccust?"，信用分现 "+L.ccust.credit:""),
   action:L.isNo?"下次订座先收押金，已生成回访任务":"押金按取消规则处理"});
}
function __fsc2357(L){
if(L.isNo)S.reserveTasks.unshift({id:uid("rt"),
   title:"回访爽约客户"+L.rc.name+"，下次订座先收押金",type:"风控回访",
   cust:L.rc.name,due:today(),owner:L.rc.sales||"店长",priority:"高",done:false});
L.ctab=(S.tables.filter(function(x){return x.name===L.rc.table})[0]);
if(L.ctab&&L.ctab.status==="reserved"&&L.rc.date===localToday()
   &&!S.reservations.some(function(x){
     return x.status==="待到店"&&x.date===localToday()&&x.table===L.rc.table}))
   L.ctab.status="free";
render();
toast(L.rc.name+(L.isNo?" 已记爽约，信用分已扣":" 预订已取消"));
return null
}
function __fsh2355(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2356,__fsc2357];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2359(L){
S.reservations=S.reservations.filter(function(x){return x.id!==L.id});
render();
toast("预订记录已删除");
return null
}
function __fsh2358(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2359];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleReserveAct=Object.create(null);
__T_handleReserveAct["reserve-info"]=function(Lup,act,el,id){return __fsh2296(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-register"]=function(Lup,act,el,id){return __fsh2298(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve"]=function(Lup,act,el,id){return __fsh2300(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-form-cancel"]=function(Lup,act,el,id){return __fsh2302(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-add-sms"]=function(Lup,act,el,id){return __fsh2304(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-add"]=function(Lup,act,el,id){return __fsh2306(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-trial"]=function(Lup,act,el,id){return __fsh2321(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-pay"]=function(Lup,act,el,id){return __fsh2323(Lup,this,arguments,act,el,id)};
__T_handleReserveAct["reserve-unlock"]=function(Lup,act,el,id){return __fsh2325(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-sms"]=function(Lup,act,el,id){return __fsh2327(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-dupcheck"]=function(Lup,act,el,id){return __fsh2329(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-deposit"]=function(Lup,act,el,id){return __fsh2331(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-deposit-do"]=function(Lup,act,el,id){return __fsh2333(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-preorder-save"]=function(Lup,act,el,id){return __fsh2335(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-preorder-draft"]=function(Lup,act,el,id){return __fsh2337(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-invite"]=function(Lup,act,el,id){return __fsh2339(Lup,this,arguments,act,el,id)};
__T_handleReserveAct["reserve-cfg-save"]=function(Lup,act,el,id){return __fsh2341(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-export"]=function(Lup,act,el,id){return __fsh2343(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-pick"]=function(Lup,act,el,id){return __fsh2345(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-busy-go"]=function(Lup,act,el,id){return __fsh2347(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-arrive"]=function(Lup,act,el,id){return __fsh2349(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-assign-arrive"]=function(Lup,act,el,id){return __fsh2353(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-noshow"]=function(Lup,act,el,id){return __fsh2355(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-del"]=function(Lup,act,el,id){return __fsh2358(Lup,this,arguments,act,el,id)};
__T_handleReserveAct["reserve-preorder"]=__T_handleReserveAct["reserve-preorder-save"];__T_handleReserveAct["reserve-cancel"]=__T_handleReserveAct["reserve-noshow"];
function handleReserveAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleReserveAct,L.act)?__T_handleReserveAct[L.act]:__T_handleReserveAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：预订客情模块动作（原 switch 内 res- 分支原样搬出） */
function __fsc2205(L){
L.rbgAllV=(L.el.getAttribute("data-v"));
["free","busy","prebill","reserved","paid"].forEach(function(k){
    reserveTableCfg().bg[k].mode=L.rbgAllV});
applyTheme();
save();
render();
toast(L.rbgAllV==="rainbow"?"预订桌台背景已全部彩虹":"预订桌台背景已全部单色");
return null
}
function __fsh2204(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2205];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2207(L){
L.rbdAllV=(L.el.getAttribute("data-v"));
["free","busy","prebill","reserved","paid"].forEach(function(k){
    reserveTableCfg().border[k]=L.rbdAllV});
applyTheme();
save();
render();
toast(L.rbdAllV==="rainbow"?"预订桌台边框已全部彩虹边":"预订桌台边框已全部颜色边");
return null
}
function __fsh2206(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2207];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2209(L){
L.rbgK=(L.el.getAttribute("data-k"));L.rbgV=(L.el.getAttribute("data-v"));
reserveTableCfg().bg[L.rbgK].mode=L.rbgV;
applyTheme();
save();
render();
toast("预订桌台背景已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[L.rbgK]||L.rbgK)
    +" · "+({rainbow:"彩虹",solid:"单色",none:"无"}[L.rbgV]||L.rbgV));
return null
}
function __fsh2208(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2209];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2211(L){
L.rbdK=(L.el.getAttribute("data-k"));L.rbdV=(L.el.getAttribute("data-v"));
reserveTableCfg().border[L.rbdK]=L.rbdV;
applyTheme();
save();
render();
toast("预订桌台边框已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[L.rbdK]||L.rbdK)
    +" · "+({rainbow:"彩虹边",solid:"颜色边",none:"无边"}[L.rbdV]||L.rbdV));
return null
}
function __fsh2210(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2211];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2213(L){
L.rlk=(L.el.getAttribute("data-k"));
reserveTableCfg().layout[L.rlk]=L.el.getAttribute("data-v");
save();
render();
toast("预订桌台卡排列已保存");
return null
}
function __fsh2212(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2213];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2215(L){
L.rlc=(reserveTableCfg().layout);
L.rlc.cardW=0;
L.rlc.cardH=0;
save();
render();
toast("预订桌台卡已恢复自动大小");
return null
}
function __fsh2214(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2215];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2217(L){
reserveTableCfg().island.mode=L.el.getAttribute("data-v");
applyTheme();
save();
render();
toast("预订灵动岛颜色模式已切换并保存");
return null
}
function __fsh2216(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2217];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2219(L){
L.rcfgF=(reserveTableFieldsCfg());L.ridxF=(-1);
L.rcfgF.forEach(function(f,i){if(f.k===L.el.getAttribute("data-k"))L.ridxF=i});
L.rtoF=(L.ridxF+(L.act==="res-tbl-field-up"?-1:1));
if(L.ridxF>=0&&L.rtoF>=0&&L.rtoF<L.rcfgF.length){
    L.__up.rtmpF=(L.rcfgF[L.ridxF]);L.rcfgF[L.ridxF]=L.rcfgF[L.rtoF];L.rcfgF[L.rtoF]=L.__up.rtmpF;
    save();render()}
return null
}
function __fsh2218(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2219];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2221(L){
delete S.theme.reserveTable;
reserveTableCfg();
applyTheme();
save();
render();
toast("预订桌台设置已同步自定义桌台设置");
return null
}
function __fsh2220(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2221];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2223(L){
S.theme.reserveTable={
    bg:JSON.parse(JSON.stringify(TABLE_BG_DEF)),
    border:Object.assign({},TABLE_BORDER_DEF),
    neon:Object.assign({},TABLE_NEON_DEF),neonOn:true,fontSize:17,
    textAuto:true,textColor:"#ffffff",
    layout:{dir:"row",cols:0,rows:0,size:"m",cardW:0,cardH:0},
    showGraphic:true,showSeats:true,
    island:{on:false,free:false,reserved:false,busy:false,speed:12,
     mode:"classic",colors:islandCustomColors()}};
applyTheme();
save();
render();
toast("预订桌台设置已恢复默认");
return null
}
function __fsh2222(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2223];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2225(L){
window._resGroupBy=L.el.getAttribute("data-v");
render();
return null
}
function __fsh2224(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2225];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2227(L){
ensureReserveCfg();
L._rc=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._rc)return null
L._rc.checkStatus="已确认";
L._rc.checkTime=today()+" "+nowT();
log("核餐",L._rc.name+" "+L._rc.date+" "+L._rc.time+" "+L._rc.table);
closeModal();
render();
toast(L._rc.name+" 核餐：已确认");
return null
}
function __fsh2226(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2227];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2229(L){
ensureReserveCfg();
L._ga=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._ga)return null
L._ga.guestArrived=true;
L._ga.guestArrivedAt=today()+" "+nowT();
if(L._ga.checkStatus!=="已确认"){L._ga.checkStatus="已确认";L._ga.checkTime=L._ga.guestArrivedAt}
announce("reserve","预订客人 "+L._ga.name+" 已到店，请接待到 "+L._ga.table);
log("客到",L._ga.name+" "+L._ga.table);
closeModal();
render();
toast(L._ga.name+" 客已到，看板变紫色，点到店开台入座");
return null
}
function __fsh2228(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2229];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2231(L){
ensureReserveCfg();
L._rd=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._rd)return null
reservedInfoModal(S.tables.filter(function(x){return x.name===L._rd.table})[0]||null,L._rd);
return null
}
function __fsh2230(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2231];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2233(L){
closeModal();
window._resGroupOpen="客户管理";
window._resSel="resCust";
view="reserve";
render();
return null
}
function __fsh2232(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2233];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2235(L){
ensureReserveCfg();
L._rh=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._rh)return null
L._hist=(S.reservations.filter(function(x){
     return (L._rh.phone&&x.phone===L._rh.phone)||x.name===L._rh.name})
    .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1}));
showModal("<h2>历史订单 · "+esc(L._rh.name)+"</h2>"
    +(L._hist.length?L._hist.map(function(x){
      return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
       +"<span class=\"grow\"><b>"+esc(x.date)+" "+esc(x.time)+"</b> "+esc(x.table)
       +" "+x.people+"人 "+esc(x.banquet||"")+"<br><span class=\"muted\">"
       +esc(x.status)+" · 预估 "+money(x.estAmount||0)+" · 接单 "+esc(x.sales||"")
       +(x.preOrder?" · 预点菜 "+esc(x.preOrder):"")+"</span></span></div>"}).join("")
     :'<p class="muted">暂无历史订单</p>')
    +'<div class="foot"><button class="btn" data-act="res-detail" data-id="'+L._rh.id+'">返回详情</button>'
    +'<button class="btn pri" data-act="close">关闭</button></div>',true);
return null
}
function __fsh2234(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2235];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2237(L){
L._et=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._et)return null
showModal("<h2>修改订单时间 · "+esc(L._et.name)+"</h2>"
    +'<label class="f"><span>日期</span><input id="ret-date" type="date" value="'+esc(L._et.date)+'"></label>'
    +'<label class="f"><span>时间</span><input id="ret-time" type="time" value="'+esc(L._et.time)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="res-detail" data-id="'+L._et.id+'">取消</button>'
    +'<button class="btn pri big" data-act="res-edit-time-save" data-id="'+L._et.id+'">保存</button></div>');
return null
}
function __fsh2236(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2237];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2239(L){
L._es=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._es)return null
L._nd=($("#ret-date").value);L._nt=($("#ret-time").value);
L._clash=(S.reservations.filter(function(x){return x.id!==L._es.id&&x.status==="待到店"
     &&x.date===L._nd&&x.table===L._es.table&&x.time===L._nt})[0]);
if(L._clash){toast("防撞单："+L._clash.name+" 已订这个时间这桌");return null}
L._es.date=L._nd;
L._es.time=L._nt;
L._es.checkStatus="未核餐";
L._es.guestArrived=false;
log("修改预订时间",L._es.name+" "+L._nd+" "+L._nt);
closeModal();
render();
toast(L._es.name+" 已改到 "+L._nd+" "+L._nt+"，需重新核餐");
return null
}
function __fsh2238(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2239];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2241(L){
L._mt=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._mt)return null
L._freeT=(S.tables.filter(function(x){return x.status!=="busy"&&!x.link
     &&!S.reservations.some(function(y){return y.id!==L._mt.id&&y.status==="待到店"
       &&y.date===L._mt.date&&y.table===x.name&&y.time===L._mt.time})}));
showModal("<h2>调桌 · "+esc(L._mt.name)+"（现 "+esc(L._mt.table)+"）</h2>"
    +'<div class="grid-tables" style="max-height:50vh;overflow:auto">'
    +L._freeT.map(function(x){return '<button class="table-card free" data-act="res-move-save" data-id="'
      +L._mt.id+'" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+'</b><div class="muted">'
      +esc(x.area||"")+" · "+(x.seats||"")+"人桌</div></button>"}).join("")
    +'</div><div class="foot"><button class="btn" data-act="res-detail" data-id="'+L._mt.id+'">取消</button></div>',true);
return null
}
function __fsh2240(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2241];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2243(L){
L._ms=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._ms)return null
L._old=(L._ms.table);
L._ms.table=L.el.getAttribute("data-name");
L._ot=(S.tables.filter(function(x){return x.name===L._old})[0]);
if(L._ot&&L._ot.status==="reserved"&&!S.reservations.some(function(y){
     return y.status==="待到店"&&y.date===localToday()&&y.table===L._old}))L._ot.status="free";
L._nt2=(S.tables.filter(function(x){return x.name===L._ms.table})[0]);
if(L._nt2&&L._nt2.status==="free"&&L._ms.date===localToday())L._nt2.status="reserved";
log("预订调桌",L._ms.name+" "+L._old+"→"+L._ms.table);
closeModal();
render();
toast(L._ms.name+" 已调桌 "+L._old+" → "+L._ms.table);
return null
}
function __fsh2242(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2243];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2245(L){
L.rg=(L.el.getAttribute("data-v"));
window._resGroupOpen=L.rg;
L._rgFirst=({日常预订:"resMap",客户管理:"resRemind",押金签单:"resMoney",销售管理:"resSalesMgr",任务中心:"resTask",
    宴会管理:"resBanquetBook",通知触达:"resInvite",预订报表:"resReport",
    设置:"resCfg",预订设置:"resCfg"}[L.rg]);
if(L._rgFirst)window._resSel=L._rgFirst;
render();
if(typeof reserveAccess==="function"&&!reserveAccess())
    toast(L.rg+"：预订是收费模块，先免费试用或付费解锁");
return null
}
function __fsh2244(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2245];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
