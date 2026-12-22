function __fsh3735(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3736];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3738(L){
ensureStockCfg();
L.trs2=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.trs2){toast("调拨单不存在");return null}
if(L.trs2.status!=="已调出"){
    toast(L.trs2.no+" 已"+L.trs2.status+"，不能重复签收");return null}
L.trs2.receivedQty=parseFloat($("#tr-recv").value);
if(isNaN(L.trs2.receivedQty)||L.trs2.receivedQty<0)L.trs2.receivedQty=L.trs2.qty;
L.trs2.receivedQty=Math.min(L.trs2.receivedQty,L.trs2.qty);
L.trs2.signer=$("#tr-signer").value.trim();
L.trs2.signedAt=localToday()+" "+nowT();
L.trs2.status="已签收";
L.trShort=(transferShortageApply(L.trs2,
    ($("#tr-short-handle")||{}).value||"待查"));
log("调拨签收",L.trs2.no+" 实收 "+L.trs2.receivedQty+L.trs2.unit
    +" 签收人 "+L.trs2.signer);
save();
closeModal();
render();
toast(L.trs2.no+" 已签收，实收 "+L.trs2.receivedQty+L.trs2.unit
    +(L.trShort>0?"，短收 "+L.trShort+L.trs2.unit+" · "+L.trs2.shortageStatus:""));
return null
}
function __fsh3737(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3738];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3740(L){
ensureStockCfg();
L.trsh=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.trsh||L.trsh.shortageStatus!=="待查"){
    toast("这张调拨单没有待查短收");return null}
showModal("<h2>处理调拨短收 · "+esc(L.trsh.no)+"</h2>"
    +'<p class="muted">'+esc(L.trsh.name)+" 调出 "+L.trsh.qty+esc(L.trsh.unit)
    +" · 实收 "+L.trsh.receivedQty+esc(L.trsh.unit)
    +" · 短收 "+L.trsh.shortageQty+esc(L.trsh.unit)+"</p>"
    +'<label class="f"><span>差额处理</span><select id="tr-short-handle2">'
    +'<option>退回本店</option><option>报损</option>'
    +'<option>待查</option></select></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="transfer-shortage-do" data-id="'
    +L.trsh.id+'">确认处理</button></div>',true);
return null
}
function __fsh3739(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3740];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3742(L){
ensureStockCfg();
L.trsh2=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.trsh2||L.trsh2.shortageStatus!=="待查"){
    toast("短收已处理，不能重复处理");return null}
L.trHandle=(($("#tr-short-handle2")||{}).value||"待查");
transferShortageApply(L.trsh2,L.trHandle);
save();
closeModal();
render();
toast(L.trsh2.no+" 短收 "+L.trsh2.shortageQty+L.trsh2.unit
    +" · "+L.trsh2.shortageStatus);
return null
}
function __fsh3741(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3742];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3744(L){
ensureStockCfg();
L.tru=(S.transfers.filter(function(t){return t.id===L.id})[0]);
if(!L.tru){toast("调拨单不存在或已撤销");return null}
if(L.tru.status==="已签收"){
    toast(L.tru.no+" 对方已签收实收 "+L.tru.receivedQty+L.tru.unit
     +"，不能撤销调拨；短收差额在调拨单上处理");return null}
if(L.tru.status!=="已调出"&&L.tru.status!=="已到仓"){
    toast(L.tru.no+" 当前"+L.tru.status+"，不能撤销");return null}
L.tri2=(invById(L.tru.invId)||invByName(L.tru.name));
if(!L.tri2){toast("原料已删除，撤销不了，先把原料加回来");return null}
}
function __fsc3745(L){
if(L.tru.status==="已到仓"){
    L.__up._undoAmt=(Array.isArray(L.tru.batchAlloc)&&L.tru.batchAlloc.length
     ?invUndoMoveWh(L.tri2,L.tru.batchAlloc,L.tru.to,L.tru.from)
     :invMoveWh(L.tri2,L.tru.to,L.tru.from,L.tru.qty));
    if(L.__up._undoAmt==null){
     toast(L.tru.to+" 里调入的 "+L.tru.name+" 批次已不够 "+L.tru.qty
      +L.tru.unit+"，撤销不了");return null}
    stockLedgerAdd("调拨出库",L.tri2,-L.tru.qty,"撤销调拨 "+L.tru.no,
     -(L.tru.amt||0),{wh:L.tru.to,batchAlloc:L.tru.batchAlloc});
    stockLedgerAdd("调拨入库",L.tri2,L.tru.qty,"撤销调拨 "+L.tru.no,
     L.tru.amt||0,{wh:L.tru.from,batchAlloc:L.tru.batchAlloc})}
   else{
    if(Array.isArray(L.tru.batchAlloc)&&L.tru.batchAlloc.length)
     invRestoreMove(L.tri2,{batchAlloc:L.tru.batchAlloc},L.tru.qty);
    else invAdd(L.tri2,L.tru.qty,L.tri2.cost||0,L.tri2.expire,L.tru.from);
    stockLedgerAdd("入库",L.tri2,L.tru.qty,"撤销调拨 "+L.tru.no,
     L.tru.amt||0,{wh:L.tru.from,batchAlloc:L.tru.batchAlloc})}
S.transfers=S.transfers.filter(function(t){return t.id!==L.id});
log("撤销调拨",L.tru.no);
save();
render();
toast("调拨已撤销，库存已退回 "+L.tru.from);
return null
}
function __fsh3743(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3744,__fsc3745];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3747(L){
L.an=($("#area-new").value.trim());
if(!L.an){toast("填区域名");return null}
if(S.areas.indexOf(L.an)>=0){toast("已有这个区域");return null}
S.areas.push(L.an);
render();
toast("区域已添加："+L.an);
return null
}
function __fsh3746(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3747];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3749(L){
L.adi=(parseInt(L.el.getAttribute("data-i"),10));
if(L.adi<S.areas.length-1){L.__up.atmp=(S.areas[L.adi+1]);S.areas[L.adi+1]=S.areas[L.adi];S.areas[L.adi]=L.__up.atmp}
render();
return null
}
function __fsh3748(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3749];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3751(L){
L.ad=(L.el.getAttribute("data-a"));
if(S.tables.some(function(x){return x.area===L.ad})){toast("这个区域还有桌台，先移走桌台");return null}
S.areas=S.areas.filter(function(a){return a!==L.ad});
S.printers.forEach(function(pr){pr.areas=(pr.areas||[]).filter(function(a){return a!==L.ad})});
render();
return null
}
function __fsh3750(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3751];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3753(L){
L.ai=(parseInt(L.el.getAttribute("data-i"),10));
if(L.ai>0){L.__up.tmp=(S.areas[L.ai-1]);S.areas[L.ai-1]=S.areas[L.ai];S.areas[L.ai]=L.__up.tmp}
render();
return null
}
function __fsh3752(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3753];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3755(L){
L._ftn=(L.el.getAttribute("data-name"));
L._ft=(S.tables.filter(function(x){return x.name===L._ftn})[0]);
L._fr=(S.reservations.filter(function(x){return x.table===L._ftn
     &&x.status==="待到店"&&x.date===localToday()})[0]);
if(L._fr){reservedInfoModal(L._ft,L._fr);return null}
if(L._ft&&L._ft.status!=="busy"&&!L._ft.paidAt){
    window._fdSelTable=window._fdSelTable===L._ftn?"":L._ftn;render();
    if(window._fdSelTable)toast("已选 "+L._ftn+"，点下面占座预订或散客开台");return null}
if(L._ft)showModal("<h2>"+esc(L._ftn)+"</h2><p class=\"muted\">"
    +(L._ft.paidAt?"已结账，待清台":(L._ft.people?L._ft.people+"人 · ":"")
      +money(orderTotal(L._ft.order||[])))+"</p>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
return null
}
function __fsh3754(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3755];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3757(L){
window._fdArea=L.el.getAttribute("data-v");
render();
return null
}
function __fsh3756(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3757];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3759(L){
window._fdFreeOnly=!window._fdFreeOnly;
render();
return null
}
function __fsh3758(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3759];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3761(L){
window._fdSelTable="";
render();
return null
}
function __fsh3760(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3761];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3763(L){
L._bs=(window._fdSelTable);
if(!L._bs)return null
rvDraftForm=Object.assign({},rvDraftForm||{},{table:L._bs,date:localToday()});
window._fdSelTable="";
window._resGroupOpen="日常预订";
window._resSel="resNew";
view="reserve";
render();
toast("已选 "+L._bs+"，填客人信息，再点预订");
return null
}
function __fsh3762(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3763];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3765(L){
L._wk=(window._fdSelTable);
window._fdSelTable="";
L._wt=(S.tables.filter(function(x){return x.name===L._wk})[0]);
if(L._wt&&L._wt.status!=="busy"){view="biz";render();
     L.__up._wb=(document.createElement("button"));
     L.__up._wb.setAttribute("data-act","open-now");L.__up._wb.setAttribute("data-id",L._wt.id);
     document.body.appendChild(L.__up._wb);L.__up._wb.click();L.__up._wb.remove()}
   else toast("这桌不能散客开台");
return null
}
function __fsh3764(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3765];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3767(L){
window._resGroupOpen="日常预订";
window._resSel="resMap";
view="reserve";
render();
viewTop();
return null
}
function __fsh3766(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3767];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3769(L){
window._resGroupOpen="日常预订";
window._resSel="resNew";
view="reserve";
render();
L._fdn=(document.getElementById("resNew"));
if(L._fdn)L._fdn.scrollIntoView({block:"start"});
return null
}
function __fsh3768(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3769];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3771(L){
window._fdQ="";
render();
return null
}
function __fsh3770(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3771];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3773(L){
L._fw=((S.waitCall||[]).filter(function(x){return x.id===L.id})[0]);
if(L._fw){L._fw.passed=true;if(L._fw.status==="called")L._fw.status="waiting";
    log("等位过号",L._fw.num+"号 "+L._fw.name);render();
    toast(L._fw.num+" 号已过号，客人回来点叫号或入座")}
return null
}
function __fsh3772(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3773];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3775(L){
view="store";
tqPrintMode=false;
curTable=null;
render();
L.tqEl=(document.getElementById("tqSection"));
if(L.tqEl)L.tqEl.scrollIntoView({behavior:"smooth",block:"start"});
return null
}
function __fsh3774(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3775];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3777(L){
view="people";
peopleTab="archive";
curTable=null;
render();
return null
}
function __fsh3776(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3777];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3779(L){
view="biz";
curTable=null;
closeModal();
render();
viewTop();
toast("开始营业");
return null
}
function __fsh3778(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3779];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleTableBizAct=Object.create(null);
__T_handleTableBizAct["go-back"]=function(Lup,act,el,id,ctx,t,e){return __fsh3680(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go"]=function(Lup,act,el,id,ctx,t,e){return __fsh3682(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go-system"]=function(Lup,act,el,id,ctx,t,e){return __fsh3684(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["area"]=function(Lup,act,el,id,ctx,t,e){return __fsh3686(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["open-now"]=function(Lup,act,el,id,ctx,t,e){return __fsh3688(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3690(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-dish"]=function(Lup,act,el,id,ctx,t,e){return __fsh3692(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-dish-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3694(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["open-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3698(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["back-tables"]=function(Lup,act,el,id,ctx,t,e){return __fsh3701(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["move-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3703(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["move-to"]=function(Lup,act,el,id,ctx,t,e){return __fsh3705(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["clear-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3709(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["hold-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3711(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["hold-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3713(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["hold-resume"]=function(Lup,act,el,id,ctx,t,e){return __fsh3715(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["hold-checkout"]=function(Lup,act,el,id,ctx,t,e){return __fsh3718(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go-caller"]=function(Lup,act,el,id,ctx,t,e){return __fsh3720(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["unsettled-go-biz"]=function(Lup,act,el,id,ctx,t,e){return __fsh3722(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["shift-reserve-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3724(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["shift-reserve-later"]=function(Lup,act,el,id,ctx,t,e){return __fsh3726(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["shift-reserve-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3728(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3730(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3732(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["transfer-sign"]=function(Lup,act,el,id,ctx,t,e){return __fsh3735(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-sign-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3737(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-shortage"]=function(Lup,act,el,id,ctx,t,e){return __fsh3739(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-shortage-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3741(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["transfer-undo"]=function(Lup,act,el,id,ctx,t,e){return __fsh3743(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["area-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3746(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["area-down"]=function(Lup,act,el,id,ctx,t,e){return __fsh3748(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["area-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3750(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["area-up"]=function(Lup,act,el,id,ctx,t,e){return __fsh3752(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3754(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-area"]=function(Lup,act,el,id,ctx,t,e){return __fsh3756(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-freeonly"]=function(Lup,act,el,id,ctx,t,e){return __fsh3758(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-sel-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3760(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-book-sel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3762(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-walkin"]=function(Lup,act,el,id,ctx,t,e){return __fsh3764(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh3766(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableBizAct["fd-new"]=function(Lup,act,el,id,ctx,t,e){return __fsh3768(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3770(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["fd-wait-pass"]=function(Lup,act,el,id,ctx,t,e){return __fsh3772(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go-tq"]=function(Lup,act,el,id,ctx,t,e){return __fsh3774(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["go-people"]=function(Lup,act,el,id,ctx,t,e){return __fsh3776(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["start-biz"]=function(Lup,act,el,id,ctx,t,e){return __fsh3778(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableBizAct["nav"]=__T_handleTableBizAct["go"];
function handleTableBizAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleTableBizAct,L.act)?__T_handleTableBizAct[L.act]:__T_handleTableBizAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：员工运营模块动作（原 switch 内分支原样搬出） */
function __fsc3563(L){
if(!S.theme)S.theme={};
S.theme.clock={show:true,bg:(/^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6"),fg:"#7a5a24",scale:100};
save();
applyClockCfg();
render();
toast("时间已恢复默认");
return null
}
function __fsh3562(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3563];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3565(L){
if(brandLocked()){toast("已锁定，管理员登录后才能改");return null}
ensureHqContact();
S.sysBrand.name=$("#sys-brand-name").value.trim()||"点食成金";
S.sysBrand.sub=$("#sys-brand-sub").value.trim()||"收银点餐系统";
if($("#sys-brand-maint"))S.sysBrand.maint=$("#sys-brand-maint").value.trim();
if($("#sys-brand-hq-phone"))S.sysBrand.hqPhone=$("#sys-brand-hq-phone").value.trim();
if($("#sys-brand-hq-wechat"))S.sysBrand.hqWechat=$("#sys-brand-hq-wechat").value.trim();
save();
render();
toast("系统品牌与总部联系已保存");
return null
}
function __fsh3564(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3565];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3567(L){
waiterName=($("#w-name")||{}).value||waiterName;
waiterTable=($("#w-table")||{}).value||waiterTable;
L.wd=(S.dishes.filter(function(d){return d.id===L.id})[0]);
if(!L.wd)return null
L.ex=(waiterCart.filter(function(i){return i.dishId===L.id})[0]);
if(L.ex)L.ex.qty++;else waiterCart.push({dishId:L.id,name:L.wd.name,price:L.wd.price,qty:1});
render();
return null
}
function __fsh3566(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3567];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3569(L){
waiterName=($("#w-name")||{}).value||waiterName;
waiterTable=($("#w-table")||{}).value||waiterTable;
waiterCat=(waiterCat===L.el.getAttribute("data-v")?"":L.el.getAttribute("data-v"));
render();
return null
}
function __fsh3568(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3569];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3571(L){
L.wi=(waiterCart[+L.el.getAttribute("data-i")]);
if(L.wi)L.wi.qty++;
render();
return null
}
function __fsh3570(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3571];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3573(L){
L.wd2=(waiterCart[+L.el.getAttribute("data-i")]);
if(L.wd2){L.wd2.qty--;if(L.wd2.qty<=0)waiterCart.splice(+L.el.getAttribute("data-i"),1)}
render();
return null
}
function __fsh3572(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3573];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3575(L){
waiterCart=[];
render();
return null
}
function __fsh3574(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3575];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3577(L){
L.wT0=(Date.now());
if(!waiterCart.length){toast("先点选菜品");return null}
L.wn=(($("#w-name").value||"").trim()||"服务员");
L.wt=(S.tables.filter(function(t){return t.id===$("#w-table").value})[0]);
if(!L.wt)return null
L._wp=(parseInt((($("#w-people")||{}).value),10));
if(L.wt.status!=="busy"){L.wt.status="busy";L.wt.people=L._wp>0?L._wp:(L.wt.people||2);L.wt.openedAt=nowT();L.wt.openedAtISO=new Date().toISOString();
     addTableware(L.wt,L.wt.people,S.settings.tableware);syncPerPersonFees(L.wt)}
    else if(L._wp>0&&L._wp!==L.wt.people)setTablePeople(L.wt,L._wp);
L.wt.waiter=L.wn;
if(waiterMemberId)L.wt.memberId=waiterMemberId;
waiterCart.forEach(function(i){L.wt.order.push({key:uid("i"),dishId:i.dishId,name:i.name,
    price:i.price,qty:i.qty,note:"服务员点餐·"+L.wn+(($("#w-note")||{}).value?" · "+$("#w-note").value.trim():""),status:"new"})});
L._wNews=(L.wt.order.filter(function(i){return i.status==="new"}));
L._wNews.forEach(function(i){i.status="sent";i.sentAt=new Date().toISOString()});
L._wPj=(L._wNews.length?printKitchenTickets(L.wt,L._wNews):null);
L.lat2=(Math.max(1,Date.now()-L.wT0));
S.waiterSync.unshift({time:nowT(),waiter:L.wn,table:L.wt.name
    +(L.wt.memberId&&memberById(L.wt.memberId)?" · 会员"+memberById(L.wt.memberId).name:""),
    items:waiterCart.map(function(i){return i.name+"×"+i.qty}).join("、"),latency:L.lat2});
log("服务员点餐",L.wn+" "+L.wt.name+" 本机处理"+L.lat2+"ms");
L.tmAmt=(waiterCart.reduce(function(a,i){return a+i.price*i.qty},0));
opLog(L.wn,"服务员","点菜",L.wt.name,L.tmAmt,
    "手机点菜下单 "+waiterCart.map(function(i){return i.name+"x"+i.qty}).join("、"));
L.tmX=(ensureTerminals().filter(function(x){return x.person===L.wn})[0]);
}
function __fsc3578(L){
if(!L.tmX){L.tmX={id:uid("tm"),code:"ZD-"+(S.terminals.length+1),person:L.wn,role:"服务员",
     account:"服务员账号 · "+L.wn,device:"服务员手机",os:"点餐App",area:L.wt.area,table:L.wt.name,
     status:"idle",activity:"",cartCount:0,cartAmount:0,lastSeenSec:0,loginAt:nowT(),
     loggedIn:true,lastActiveAt:nowT(),network:"店内WiFi",signal:"强",battery:80,
     ip:"192.168.1."+(40+S.terminals.length),todayOrders:0,todayAmount:0};
    S.terminals.push(L.tmX);
    opLog(L.wn,"服务员","登录","—",0,"手机登录点餐App")}
if(L.tmX){L.tmX.status="idle";L.tmX.area=L.wt.area;L.tmX.table=L.wt.name;L.tmX.cartCount=0;L.tmX.cartAmount=0;
    L.tmX.lastSeenSec=0;L.tmX.todayOrders=(L.tmX.todayOrders||0)+1;
    L.tmX.todayAmount=(L.tmX.todayAmount||0)+L.tmAmt;
    L.tmX.loggedIn=true;L.tmX.lastActiveAt=nowT();
    L.tmX.activity=""+L.wt.name+" 下单"}
announce("order",L.wt.name+" 服务员 "+L.wn+" 点餐已同步后厨");
waiterCart=[];
waiterMemberId="";
memQ.waiter="";
render();
toast(L._wPj&&L._wPj.skipped&&L._wPj.reason!=="tableware"
    ?"已下单到后厨，但后厨自动打印已关闭，未出单，请到打印记录补打"
    :"已下单到后厨并打后厨单 · 处理 "+L.lat2+"ms");
return null
}
function __fsh3576(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3577,__fsc3578];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3580(L){
L.ct=(L.el.getAttribute("data-text")||"");
if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(L.ct).then(function(){toast("已复制："+L.ct)})
     .catch(function(){toast("复制失败，请手动抄："+L.ct)});
   else toast(L.ct);
return null
}
function __fsh3579(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3580];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3582(L){
S.settings.ime=$("#ime-default").value;
L.skm=($("#screen-kb-mode"));
if(L.skm)S.settings.screenKb=L.skm.value;
save();
render();
toast("默认输入法已保存");
return null
}
function __fsh3581(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3582];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3584(L){
kbTarget=$("#ime-test");
kbComp="";
kbStrokes=0;
kbMode=S.settings.ime||"pinyin";
kbRender();
kbTarget.focus();
return null
}
function __fsh3583(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3584];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3586(L){
L.q=(L.act==="boss-ask"?L.el.getAttribute("data-v")
    :($("#boss-ask-input")?$("#boss-ask-input").value.trim():""));
if(!L.q){toast("先输入问题");return null}
if(!window._bossChat)window._bossChat=[];
window._bossChat.push({me:1,text:L.q});
window._bossChat.push({me:0,text:bossAnswer(L.q)});
render();
L.bc=(document.getElementById("bossChat"));
if(L.bc)L.bc.scrollIntoView({block:"start"});
L.bl=(document.getElementById("bossChatLog"));
if(L.bl)L.bl.scrollTop=L.bl.scrollHeight;
return null
}
function __fsh3585(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3586];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3588(L){
L.SR=(window.SpeechRecognition||window.webkitSpeechRecognition);
if(!L.SR){toast("当前设备不支持语音识别，请打字问");return null}
L.rec=(new L.SR());
L.rec.lang="zh-CN";
L.rec.onresult=function(ev){
    var txt=ev.results[0][0].transcript;
    var inp=$("#boss-ask-input");if(inp)inp.value=txt;
    var btn=document.querySelector('[data-act="boss-ask-send"]');
    if(btn)btn.click()};
L.rec.onerror=function(){toast("语音识别失败，请打字问")};
L.rec.start();
toast("请说话…");
return null
}
function __fsh3587(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3588];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3590(L){
L.o7=(orderOf(L.ctx));L.it7=(L.o7.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
L.mv=(($("#method-new")||{}).value||"");
L.mv=L.mv.trim().replace(/\s+/g,"");
if(!L.mv){toast("先输入自定义做法");return null}
if(L.it7)applyNote(L.it7,"method");
S.settings.customMethods=S.settings.customMethods||[];
if(S.settings.customMethods.indexOf(L.mv)<0)S.settings.customMethods.push(L.mv);
if(L.it7){L.__up.p7=(noteParts(L.it7));
     if(L.__up.p7.method.indexOf(L.mv)<0)L.it7.note=(L.it7.note?L.it7.note+" ":"")+L.mv;
     noteModal(L.it7,L.ctx,"method")}
save();
toast("已添加自定义做法："+L.mv);
return null
}
