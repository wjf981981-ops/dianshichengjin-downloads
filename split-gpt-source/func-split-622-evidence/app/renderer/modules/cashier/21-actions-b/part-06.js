/* split-deep2: modules/cashier/21-actions-b.js 第3096-3864行 (part 6/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：桌台模块动作（原 switch 内 table 分支原样搬出） */
function __fsc2501(L){
L._tp=(tableById(L.id));
if(L._tp)tablePeopleModal(L._tp);
return null
}
function __fsh2500(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2501];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2503(L){
L._tpi=($("#tp-people"));
if(L._tpi)L._tpi.value=Math.max(1,(parseInt(L._tpi.value,10)||1)+parseInt(L.el.getAttribute("data-v"),10));
return null
}
function __fsh2502(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2503];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2505(L){
L._tp2=(tableById(L.id));
if(!L._tp2)return null
L._np=(setTablePeople(L._tp2,($("#tp-people")||{}).value));
closeModal();
render();
toast(tableLabel(L._tp2)+" 已改 "+L._np+" 人，调料/餐具已同步");
return null
}
function __fsh2504(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2505];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2507(L){
L.tb=(tableById(L.id));
if(!L.tb)return null
if(pickMode){L.__up.pmode=(pickMode);pickMode="";tablePickAction(L.__up.pmode,L.tb);return null}
if(mergeMode){
    L.__up.si=(mergeSel.indexOf(L.id));
    if(L.__up.si>=0)mergeSel.splice(L.__up.si,1);
    else if(L.tb.link||linkMembers(L.tb).length)toast(L.tb.name+" 已联台，先解除联台再选");
    else if(mergeMode==="merge"&&L.tb.status!=="busy")toast("并台选营业中的桌");
    else if(mergeMode==="link"&&L.tb.status==="reserved")toast("已预订的桌不能联台");
    else mergeSel.push(L.id);
    selTableId=L.id;expandedTableId="";render();return null}
L.nowMs=(Date.now());
}
function __fsc2508(L){
if(L.e.detail===0||tableClickMode()==="single"||expandedTableId===L.id||lastTableClick.id===L.id){
    enterTable(L.tb);return null}
lastTableClick={id:L.id,at:L.nowMs};
selTableId=L.id;
expandedTableId=L.id;
document.querySelectorAll(".table-card.picked").forEach(function(x){
    x.classList.remove("picked");x.classList.remove("expanded");x.classList.remove("expand-left");x.setAttribute("aria-pressed","false");
    var ob=x.querySelector(".tbl-picked-badge");if(ob)ob.remove()});
L.el.classList.add("picked");
L.el.classList.add("expanded");
L.el.setAttribute("aria-pressed","true");
L.el.classList.remove("expand-left");
L._gr=(L.el.parentElement?L.el.parentElement.getBoundingClientRect():null);
if(L._gr&&L.el.getBoundingClientRect().right>L._gr.right+2)L.el.classList.add("expand-left");
if(!L.el.querySelector(".tbl-picked-badge")){
    L.__up.pb=(document.createElement("span"));L.__up.pb.className="tbl-picked-badge";
    L.__up.pb.textContent="✓ 已选";L.el.appendChild(L.__up.pb)}
L.selLbl=(document.getElementById("selTableName"));
if(L.selLbl){L.selLbl.style.display="";L.selLbl.className="badge b-res";
    L.selLbl.textContent="已选 "+L.tb.name}
return null
}
function __fsh2506(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2507,__fsc2508];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2510(L){
L.tcm=(L.el.getAttribute("data-m")==="single"?"single":"double");
if(!S.settings)S.settings={};
S.settings.tableClickMode=L.tcm;
lastTableClick={id:"",at:0};
save();
render();
toast(L.tcm==="single"?"桌台卡：单击进入":"桌台卡：双击进入");
return null
}
function __fsh2509(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2510];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2512(L){
L.tet=(tableById(L.id));
if(L.tet)enterTable(L.tet);
return null
}
function __fsh2511(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2512];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2514(L){
L.mm=(L.el.getAttribute("data-m"));
mergeMode=mergeMode===L.mm?"":L.mm;
mergeSel=[];
pickMode="";
L.seedTb=(mergeMode&&selTableId?tableById(selTableId):null);
if(L.seedTb&&!L.seedTb.link&&!linkMembers(L.seedTb).length
    &&(mergeMode!=="merge"||L.seedTb.status==="busy")
    &&(mergeMode!=="link"||L.seedTb.status!=="reserved"))mergeSel=[L.seedTb.id];
render();
return null
}
function __fsh2513(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2514];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2516(L){
mergeMode="";
mergeSel=[];
render();
return null
}
function __fsh2515(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2516];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2518(L){
L.pm=(L.el.getAttribute("data-m"));
mergeMode="";
mergeSel=[];
L.selTb=(selTableId?tableById(selTableId):null);
if(L.selTb&&pickMode!==L.pm){pickMode="";tablePickAction(L.pm,L.selTb)}
   else{pickMode=pickMode===L.pm?"":L.pm;render()}
return null
}
function __fsh2517(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2518];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2520(L){
pickMode="";
render();
return null
}
function __fsh2519(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2520];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2522(L){
L.spt=(tableById(L.id));
L.toT=(tableById(window._splitTo));
L.idxs=([].slice.call(document.querySelectorAll(".split-item:checked"))
    .map(function(x){return +x.getAttribute("data-i")}).sort(function(a,b){return b-a}));
if(!L.spt||!L.toT){toast("桌台不对");return null}
if(!L.idxs.length){toast("先勾选要拆走的菜");return null}
if(L.idxs.length>=(L.spt.order||[]).length){toast("不能把菜全拆走，留至少一道");return null}
L.movedSplit=(L.idxs.map(function(i){return L.spt.order[i]}).filter(Boolean));
L.splitTotalAmt=(orderTotal(L.spt.order||[]));L.splitMovedAmt=(orderTotal(L.movedSplit));
L.splitDepositTotal=(+L.spt.deposit||0);L.splitDepositMove=(0);
L.depModeEl=(document.getElementById("split-deposit-mode"));
L.depMode=(L.depModeEl?L.depModeEl.value:"ratio");
}
function __fsc2523(L){
if(L.splitDepositTotal>0){
    if(L.depMode==="move")L.splitDepositMove=L.splitDepositTotal;
    else if(L.depMode==="manual"){
     L.__up.depAmtEl=(document.getElementById("split-deposit-amt"));
     L.splitDepositMove=Math.max(0,Math.min(L.splitDepositTotal,parseFloat(L.__up.depAmtEl&&L.__up.depAmtEl.value)||0))}
    else if(L.depMode!=="stay"&&L.splitTotalAmt>0)
     L.splitDepositMove=L.splitDepositTotal*L.splitMovedAmt/L.splitTotalAmt;
    L.splitDepositMove=Math.round(L.splitDepositMove*100)/100}
L.splitPeopleEl=(document.getElementById("split-people"));
L.splitPeople=(Math.max(1,parseInt(L.splitPeopleEl&&L.splitPeopleEl.value,10)||1));
if((L.spt.people||0)>1)L.splitPeople=Math.min(L.splitPeople,L.spt.people-1);
L.splitMemberEl=(document.getElementById("split-member-copy"));
L.toT.order=L.toT.order||[];
L.idxs.forEach(function(i){L.toT.order.push(L.spt.order.splice(i,1)[0])});
repairOrderKeys(L.toT.order);
L.toT.status="busy";
L.toT.people=L.splitPeople;
}
function __fsc2524(L){
L.toT.openAt=L.toT.openAt||nowT();
if((L.spt.people||0)>L.splitPeople)L.spt.people-=L.splitPeople;
L.spt.deposit=Math.round((L.splitDepositTotal-L.splitDepositMove)*100)/100;
L.toT.deposit=Math.round(((+L.toT.deposit||0)+L.splitDepositMove)*100)/100;
if(L.splitDepositMove>0)depositTransferLedger(L.spt,L.toT,L.splitDepositMove,"拆台押金转桌");
L.toT.memberId=(L.splitMemberEl&&L.splitMemberEl.checked&&L.spt.memberId)?L.spt.memberId:"";
log("拆台",tableLabel(L.spt)+" → "+L.toT.name+" "+L.idxs.length+"道 新桌"+L.splitPeople+"人 押金转"+money(L.splitDepositMove)+(L.toT.memberId?" 会员复制":""));
save();
closeModal();
render();
toast("已拆台："+L.idxs.length+"道菜移到 "+L.toT.name);
return null
}
function __fsh2521(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2522,__fsc2523,__fsc2524];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2526(L){
selTableId=L.id;
L.ct0=(tableById(L.id));
L.cm0=(L.ct0&&L.ct0.link?tableById(L.ct0.link):L.ct0);
if(!L.cm0||L.cm0.status!=="busy"){toast("这桌不在营业中");return null}
checkoutModal(L.cm0.order,"table",tableLabel(L.cm0),L.cm0.deposit,L.cm0.id);
return null
}
function __fsh2525(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2526];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2528(L){
L.cdt=(tableById(L.id));
if(L.cdt){
    if(L.cdt.order.filter(function(i){return i.status==="sent"}).length&&orderTotal(L.cdt.order)>0){
     closeModal();toast("本桌有未结账菜品，先结账或退菜");return null}
    resCompleteForTable(L.cdt,null);
    L.__up._cdtDep=(depositRefundOnClear(L.cdt,"清台退押金"));
    releaseLinks(L.cdt);L.cdt.status="free";L.cdt.order=[];L.cdt.people=0;L.cdt.deposit=0;
    L.cdt.memberId="";L.cdt.memberOwners=[];L.cdt.paidAt="";L.cdt.prebillAt="";L.cdt.prebillSig="";
    L.cdt.openedAt="";L.cdt.openedAtISO="";L.cdt.waiter="";
    log("清台",L.cdt.name);save()}
if(L.cdt&&selTableId===L.cdt.id)selTableId="";
closeModal();
render();
toast((L.cdt?L.cdt.name+" ":"")+"已清台"
    +(typeof L.__up._cdtDep!=="undefined"&&L.__up._cdtDep?"，退押金 "+money(L.__up._cdtDep):""));
return null
}
function __fsh2527(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2528];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2530(L){
L.sel=(mergeSel.map(tableById).filter(Boolean));
if(L.sel.length<2){toast("至少选 2 桌");return null}
L.mainT=(L.sel[0]);L.restT=(L.sel.slice(1));L.modeNow=(mergeMode);
mergeMode="";
mergeSel=[];
if(L.modeNow==="merge"){
    if(!mergeInto(L.mainT,L.restT)){render();return null}
    log("并台",L.restT.map(function(x){return x.name}).join("、")+" 并入 "+L.mainT.name);
    render();toast("已并台："+L.restT.map(function(x){return x.name}).join("、")+" 并入 "+L.mainT.name)}
   else if(L.mainT.status==="busy"){
    applyLink(L.mainT,L.restT,false);
    log("联台",tableLabel(L.mainT));
    render();toast("已联台："+tableLabel(L.mainT))}
   else{
    pendingLink={main:L.mainT.id,members:L.restT.map(function(x){return x.id})};
    render();openTableModal(L.mainT)}
return null
}
function __fsh2529(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2530];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2532(L){
if(!L.t)return null
L._wAll=((L.t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)}));
L.wis=(L._wAll.filter(function(i){return !cartServed(i)}));
L._wServed=(L._wAll.length-L.wis.length);
if(!L.wis.length){toast(L._wServed?"勾选的都已上菜，不能等叫":"本桌还没有菜");return null}
L.allWait=(L.wis.every(function(i){return i.waitCall}));
L._wSent=(L.wis.filter(function(i){return cartSentLike(i)}));
L.wis.forEach(function(i){i.waitCall=!L.allWait;if(i.waitCall){i.called=false;i.slow=false}});
if(L._wSent.length){L.__up.wtc=(ensureTicketCfg(L.allWait?"urge":"waitcall"));
    if(L.__up.wtc.enabled&&L.__up.wtc.autoPrint)
     printStationTickets(L.t,L._wSent,L.allWait?"urge":"waitcall",L.allWait?"叫起单":"等叫单")}
toast((L.allWait?("已取消全单等叫 "+L.wis.length+" 道"+(L._wSent.length?"，已下单 "+L._wSent.length+" 道已打叫起单":""))
    :("全单等叫 "+L.wis.length+" 道（"+cartMixText(L.wis)+"）"
     +(L._wSent.length?"，已下单的已打等叫单通知后厨":"，送单后厨先别做")))
    +(L._wServed?"；已上菜 "+L._wServed+" 道不能等叫、已跳过":""));
log(L.allWait?"取消等叫":"等叫",L.t.name);
save();
render();
return null
}
function __fsh2531(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2532];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2534(L){
L.tbCfg2=(tbReadCfg());L.tbGen=(tbGenNames(L.tbCfg2));
if(L.tbGen.error){toast(L.tbGen.error);tbPreviewRefresh();return null}
L.tbTy=(S.types.filter(function(x){return x.name===$("#tb-type").value})[0]);
L.tbGen.names.forEach(function(nm){
    var nt={id:uid("t"),name:nm,area:$("#tb-area").value,type:$("#tb-type").value,
     seats:L.tbTy?L.tbTy.seats:4,status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]};
    S.tables.push(nt);
    if(tqPicked!==null)tqPicked[nt.id]=true});
S.settings.tableNumRule=L.tbCfg2;
log("批量建桌","编号规则生成 "+L.tbGen.names.length+" 桌："+L.tbGen.names.join("、"));
save();
render();
toast("已生成 "+L.tbGen.names.length+" 桌："+L.tbGen.names[0]
    +(L.tbGen.names.length>1?" … "+L.tbGen.names[L.tbGen.names.length-1]:"")
    +"，营业界面和桌码已同步");
return null
}
function __fsh2533(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2534];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2536(L){
tableEditModal(null);
return null
}
function __fsh2535(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2536];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2538(L){
L.cn=($("#te-name").value.trim());
if(!L.cn){toast("填桌号");return null}
if(S.tables.some(function(x){return x.name===L.cn})){toast("桌号 "+L.cn+" 已存在");return null}
L.ct=({id:uid("t"),name:L.cn,area:$("#te-area").value,type:$("#te-type").value,
    seats:Math.max(1,parseInt($("#te-seats").value,10)||4),
    status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]});
S.tables.push(L.ct);
if(tqPicked!==null)tqPicked[L.ct.id]=true;
save();
closeModal();
render();
toast("已新增桌台 "+L.cn+"，营业界面和桌码已同步");
return null
}
function __fsh2537(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2538];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2540(L){
tableEditModal(tableById(L.id));
return null
}
function __fsh2539(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2540];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2542(L){
L.tt=(tableById(L.id));
if(!L.tt)return null
L.tn2=($("#te-name").value.trim());
if(!L.tn2){toast("填桌号");return null}
if(S.tables.some(function(x){return x.id!==L.id&&x.name===L.tn2})){toast("桌号 "+L.tn2+" 已存在");return null}
L.oldName=(L.tt.name);
L.tt.name=L.tn2;
L.tt.area=$("#te-area").value;
L.tt.type=$("#te-type").value;
L.tt.seats=Math.max(1,parseInt($("#te-seats").value,10)||L.tt.seats);
if(L.oldName!==L.tn2)S.reservations.forEach(function(r){if(r.table===L.oldName)r.table=L.tn2});
save();
closeModal();
render();
toast(L.oldName!==L.tn2
    ?"桌号已改："+L.oldName+" → "+L.tn2+"，营业界面、预订、桌码已同步，旧桌贴重新打印"
    :"桌台已保存");
return null
}
function __fsh2541(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2542];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2544(L){
L.td=(tableById(L.id));
if(!L.td)return null
if(L.td.status==="busy"){toast(L.td.name+" 营业中，先结账清台再删除");return null}
showModal("<h2>删除桌台 · "+esc(L.td.name)+"</h2><p class='muted'></p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="table-del-do" data-id="'+L.td.id+'">删除</button></div>');
return null
}
function __fsh2543(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2544];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2546(L){
L.td2=(tableById(L.id));
S.tables=S.tables.filter(function(x){return x.id!==L.id});
if(curTable===L.id)curTable=null;
closeModal();
render();
toast("桌台已删除"+(L.td2?"："+L.td2.name:""));
return null
}
function __fsh2545(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2546];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleTableAct=Object.create(null);
__T_handleTableAct["table-people"]=function(Lup,act,el,id,ctx,t,e){return __fsh2500(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-people-step"]=function(Lup,act,el,id,ctx,t,e){return __fsh2502(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-people-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh2504(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table"]=function(Lup,act,el,id,ctx,t,e){return __fsh2506(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-click-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh2509(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-enter"]=function(Lup,act,el,id,ctx,t,e){return __fsh2511(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh2513(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-mode-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh2515(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableAct["table-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2517(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-pick-cancel"]=function(Lup,act,el,id,ctx,t,e){return __fsh2519(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-split-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh2521(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-checkout"]=function(Lup,act,el,id,ctx,t,e){return __fsh2525(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-clear-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh2527(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-mode-ok"]=function(Lup,act,el,id,ctx,t,e){return __fsh2529(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-wait"]=function(Lup,act,el,id,ctx,t,e){return __fsh2531(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-batch"]=function(Lup,act,el,id,ctx,t,e){return __fsh2533(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleTableAct["table-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2535(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-create"]=function(Lup,act,el,id,ctx,t,e){return __fsh2537(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-edit"]=function(Lup,act,el,id,ctx,t,e){return __fsh2539(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2541(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh2543(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleTableAct["table-del-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh2545(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleTableAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleTableAct,L.act)?__T_handleTableAct[L.act]:__T_handleTableAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：会员价活动模块动作（原 switch 内 mp- 分支原样搬出） */
function __fsc2448(L){
mpEditId="";
mpDraft=null;
render();
mpJumpForm();
return null
}
function __fsh2447(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2448];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2450(L){
ensureMemberCfg();
mpEditId=L.id;
mpDraft=null;
render();
mpJumpForm();
return null
}
function __fsh2449(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2450];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2452(L){
mpEditId="";
mpDraft=null;
render();
revealId("memberPromos");
return null
}
function __fsh2451(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2452];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2454(L){
ensureMemberCfg();
L.mc=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
if(!L.mc)return null
L.md=(JSON.parse(JSON.stringify(L.mc)));
delete L.md.id;
L.md.name=cloneCopyName(S.memberPromos,L.mc.name);
L.md.on=false;
L.md.used=0;
L.md.offTotal=0;
L.md.revenue=0;
mpEditId="";
mpDraft=L.md;
render();
mpJumpForm();
toast("已复制整条设置：改名、时间、门店后点保存，保存前不会生效");
return null
}
function __fsh2453(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2454];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2456(L){
ensureMemberCfg();
L.mt=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
if(!L.mt)return null
copyTextAll(mpCopyText(L.mt),"活动内容已复制");
return null
}
function __fsh2455(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2456];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2458(L){
ensureMemberCfg();
L.mpn=($("#mp-name").value.trim());
if(!L.mpn){toast("填活动名");$("#mp-name").focus();return null}
L.mpType=($("#mp-type").value);L.mpAmt=(parseFloat($("#mp-amt").value)||0);L.mpGift=(parseFloat($("#mp-gift").value)||0);
if($("#mp-start").value&&$("#mp-end").value&&$("#mp-end").value<$("#mp-start").value){
    toast("结束日期不能早于开始日期");return null}
}
function __fsc2459(L){
L.mpDisc=(parseFloat(($("#mp-disc")||{}).value)||0);L.mpCouponId=(($("#mp-coupon")||{}).value||"");L.mpTiers=([1,2,3].map(function(n){return{
         amt:parseFloat((document.getElementById("mp-tier"+n+"-amt")||{}).value)||0,
         gift:parseFloat((document.getElementById("mp-tier"+n+"-gift")||{}).value)||0}})
        .filter(function(t){return t.amt>0&&t.gift>0}));
}
function __fsc2460(L){
if(["会员专享满减","发券活动","充值赠送","储值套餐","积分兑换日","拉新有礼","会员日折扣","券包","权益卡","开卡礼","沉睡唤醒","圈人发券","消费有礼","节日有礼","首单有礼","结账推送券包","签到有礼","评价有礼","储值有礼"].indexOf(L.mpType)>=0
    &&L.mpGift<=0&&L.mpDisc<=0&&!L.mpCouponId&&!L.mpTiers.length
    &&!(parseFloat(($("#mp-giftpts")||{}).value)>0)
    &&!(parseFloat(($("#mp-giftbal")||{}).value)>0)
    &&!(parseFloat(($("#mp-openbal")||{}).value)>0)){
    toast("填赠送/抵扣金额或折扣率，不然活动没法生效");$("#mp-gift").focus();return null}
}
function __fsc2461(L){
if(["积分兑换日"].indexOf(L.mpType)>=0&&L.mpAmt<=0){
    toast("填满额/充值额");$("#mp-amt").focus();return null}
L.mpNum=(function(i){return parseFloat((document.getElementById(i)||{}).value)||0});
L.mpVal=(function(i){return (document.getElementById(i)||{}).value||""});
L.mpDish=(dishById(L.mpVal("mp-dish")));L.mpGiftDish=(dishById(L.mpVal("mp-giftdish")));
L.mpCoupon=((S.coupons||[]).filter(function(c){return c.id===L.mpCouponId})[0]);
}
function __fsc2462(L){
L.mpData=({name:L.mpn,type:L.mpType,level:$("#mp-level").value,
    start:$("#mp-start").value,end:$("#mp-end").value,
    weekdays:($("#mp-wd")||{}).value?$("#mp-wd").value.trim():"",
    tag:($("#mp-tag")||{}).value?$("#mp-tag").value.trim():"",
    rfm:($("#mp-rfm")||{}).value||"",
    amt:L.mpAmt,gift:L.mpGift,desc:($("#mp-desc").value||"").trim(),
    discountRate:L.mpDisc,maxOff:L.mpNum("mp-maxoff"),
    dishId:L.mpVal("mp-dish"),dishName:L.mpDish?L.mpDish.name:"",
    cat:L.mpVal("mp-dishcat"),channels:L.mpVal("mp-channels"),
    timeFrom:L.mpVal("mp-tfrom"),timeTo:L.mpVal("mp-tto"),
    perLimit:L.mpNum("mp-perlimit"),dailyLimit:L.mpNum("mp-dailylimit"),
    quota:L.mpNum("mp-quota"),budget:L.mpNum("mp-budget"),
    stackable:L.mpVal("mp-stack")!=="0",
    pointsRate:L.mpNum("mp-ptsrate"),giftPoints:L.mpNum("mp-giftpts"),
    couponId:L.mpCouponId,couponName:L.mpCoupon?L.mpCoupon.name:"",
    couponQty:Math.max(1,L.mpNum("mp-couponqty")||1),tiers:L.mpTiers,
    birthdayBefore:L.mpNum("mp-bbefore"),birthdayAfter:L.mpNum("mp-bafter"),
    giftDishId:L.mpVal("mp-giftdish"),giftDishName:L.mpGiftDish?L.mpGiftDish.name:"",
    wakeDays:L.mpNum("mp-wakedays"),inviterGift:L.mpNum("mp-inviter"),
    inviteeGift:L.mpNum("mp-invitee"),openBalance:L.mpNum("mp-openbal"),
    cycleType:L.mpVal("mp-cycle"),
    cycleDay:L.mpVal("mp-cycleday")===""?null:parseInt(L.mpVal("mp-cycleday"),10),
    condType:L.mpVal("mp-cond")||"single",condCount:L.mpNum("mp-condcount"),
    giftBalance:L.mpNum("mp-giftbal"),giftGrowth:L.mpNum("mp-giftgrowth"),
    birthdayRange:L.mpVal("mp-brange")||"day",
    birthdayAwardAhead:L.mpNum("mp-baward"),signDays:L.mpNum("mp-signdays"),
    giftPriceMode:L.mpVal("mp-giftmode")||"low",
    nQty:L.mpNum("mp-nqty"),nPrice:L.mpNum("mp-nprice"),
    swapPrice:L.mpNum("mp-swapprice"),rechargeMultiple:L.mpNum("mp-rcmult"),
    storeScope:L.mpVal("mp-store")||"全部",balanceMin:L.mpNum("mp-balmin"),
    rewardScope:L.mpVal("mp-rewardscope"),cardType:L.mpVal("mp-cardtype")||"全部",
    segName:L.mpVal("mp-seg").trim(),packGapDays:L.mpNum("mp-packgap"),
    prizes:L.mpVal("mp-prizes").trim(),
    giftLevel:L.mpVal("mp-giftlevel"),giftLevelDays:L.mpNum("mp-giftleveldays"),
    cashbackPct:L.mpNum("mp-cashback"),commissionPct:L.mpNum("mp-commission")});
L.mpData.on=!$("#mp-on")||$("#mp-on").checked;
L.mpOld=(S.memberPromos.filter(function(p){return p.id===mpEditId})[0]);
}
function __fsc2463(L){
if(L.mpOld&&L.mpOld.storeIds)L.mpData.storeIds=L.mpOld.storeIds.slice();
   else if(!L.mpOld&&mpDraft&&mpDraft.storeIds)L.mpData.storeIds=mpDraft.storeIds.slice();
if(!L.mpOld&&S.memberPromos.some(function(p){return p.name===L.mpn})){
    toast("已有同名会员活动，换个名字再保存");$("#mp-name").focus();return null}
if(L.mpOld){Object.assign(L.mpOld,L.mpData);
    log("会员活动","编辑 "+L.mpn);mpEditId="";mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已保存"+(L.mpData.on?"并启用":"（已关闭）")+"："+L.mpn)}
   else{S.memberPromos.unshift(Object.assign({id:uid("mp"),used:0,offTotal:0,revenue:0},L.mpData));
    log("会员活动","新建 "+L.mpn);mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已新建"+(L.mpData.on?"并启用":"（已关闭）")+"："+L.mpn)}
return null
}
function __fsh2457(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2458,__fsc2459,__fsc2460,__fsc2461,__fsc2462,__fsc2463];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2465(L){
ensureMemberCfg();
L.mp=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
L.mp.on=!L.mp.on;
L.mpInModal=(!!document.getElementById("rcp-name"));
render();
flushSave();
if(L.mpInModal){L.__up.mpb3=(document.createElement("button"));
    L.__up.mpb3.setAttribute("data-act","rc-promos-open");L.__up.mpb3.style.display="none";
    document.body.appendChild(L.__up.mpb3);L.__up.mpb3.click();L.__up.mpb3.remove()}
   else revealId("memberPromos");
toast(L.mp.name+(L.mp.on?" 已启用":" 已停用"));
return null
}
function __fsh2464(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2465];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2467(L){
ensureMemberCfg();
L.mpd=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
S.memberPromos=S.memberPromos.filter(function(p){return p.id!==L.id});
if(mpEditId===L.id)mpEditId="";
render();
flushSave();
revealId("memberPromos");
toast("已删除会员活动 "+(L.mpd?L.mpd.name:""));
return null
}
function __fsh2466(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2467];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2471(L){
if(!mpLimitOk(L.__up.__up.mpi,L.m))return {__r:1,v:undefined}
L.qty=(Math.max(1,L.__up.__up.mpi.couponQty||1));L.tpl=(null);
if(L.__up.__up.mpi.couponId)L.tpl=(S.coupons||[]).filter(function(c){
       return c.id===L.__up.__up.mpi.couponId})[0];
}
function __fsc2472(L){
if(L.tpl)for(L.i=(0);L.i<L.qty;L.i++){
       L.c=(issueCouponTo(L.m,L.tpl,"会员活动"));
       if(L.__up.__up.mpi.packGapDays>0&&L.i>0)
        L.c.expireAt=couponDatePlus((L.tpl.days||30)+L.__up.__up.mpi.packGapDays*L.i);
       L.tpl.stock=Math.max(0,(L.tpl.stock||0)-1);L.tpl.issued=(L.tpl.issued||0)+1}
     else if(L.__up.__up.mpi.gift>0)for(L.j=(0);L.j<L.qty;L.j++){
       L.c2=(issueCouponTo(L.m,{name:L.__up.__up.mpi.name,amount:L.__up.__up.mpi.gift,
        threshold:L.__up.__up.mpi.amt||0},"会员活动"));
       if(L.__up.__up.mpi.packGapDays>0&&L.j>0)
        L.c2.expireAt=couponDatePlus(30+L.__up.__up.mpi.packGapDays*L.j)}
}
function __fsc2473(L){
if(L.__up.__up.mpi.type==="开卡礼"){
      if(L.__up.__up.mpi.giftPoints>0){L.m.points=(L.m.points||0)+L.__up.__up.mpi.giftPoints;
       memberLedger(L.m,"开卡礼积分",0,L.__up.__up.mpi.giftPoints,L.__up.__up.mpi.name)}
      if(L.__up.__up.mpi.openBalance>0){L.m.balance+=L.__up.__up.mpi.openBalance;
       L.m.giftBalance=(L.m.giftBalance||0)+L.__up.__up.mpi.openBalance;
       memberLedger(L.m,"开卡礼余额",L.__up.__up.mpi.openBalance,0,L.__up.__up.mpi.name)}}
mpRecordUse(L.__up.__up.mpi,L.m,L.__up.__up.mpi.openBalance||0,0);
L.__up.__up.sentN++
}
function __fsd2470(Lup,__this,__args,m){var L={__up:Lup,__this:__this,__args:__args};L.m=m;var __hs=[__fsc2471,__fsc2472,__fsc2473];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp2469(L){return (function (m){return __fsd2470(L,this,arguments,m)})}
function __fsc2474(L){
if(!L.mpi.gift&&!L.mpi.couponId&&!L.mpi.giftPoints&&!L.mpi.openBalance){
     toast("未填抵扣金额");return null}
L.sentN=(0);
void((L.targets).forEach(__fsp2469(L)));
render();
flushSave();
revealId("memberPromos");
toast("已给 "+L.sentN+" 位"+L.mpi.level+"发券，结账选会员即可抵扣")
}
function __fsc2478(L){
L.sent=(sendMemberSms(L.targets,
     "{姓名} {店名}「"+L.mpi.name+"」："+(L.mpi.desc||"报手机号"),L.mpi.name));
render();
toast(L.sent?"活动短信已进入发送队列 "+L.sent+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录")
}
function __fsc2482(L){
ensureMemberCfg();
ensureMarketingCfg();
L.mpi=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
if(!L.mpi.on){toast("活动已关闭，先启用再发");return null}
if(L.mpi.type==="签到有礼"||L.mpi.type==="抽奖活动"){
    showModal("<h2>"+esc(L.mpi.name)+"</h2>"
     +'<label class="f"><span>会员</span><select id="mp-act-member">'
     +S.members.map(function(m){return '<option value="'+m.id+'">'
       +esc(m.name)+" "+esc(maskPhone(m.phone||""))+"</option>"}).join("")
     +"</select></label>"
     +(L.mpi.type==="抽奖活动"
       ?'<label class="f"><span>本次消费金额</span><input id="mp-draw-amt" type="number" min="0"></label>'
       :"")
     +'<div class="foot"><button class="btn" data-act="close">取消</button>'
     +'<button class="btn pri big" data-act="'
     +(L.mpi.type==="签到有礼"?"mp-signin-do":"mp-draw-do")
     +'" data-id="'+L.mpi.id+'">'
     +(L.mpi.type==="签到有礼"?"签到":"大转盘抽奖")+"</button></div>");
    return null}
L.targets=(S.members.filter(function(m){
    return memberPromoAudienceOk(L.mpi,m)&&!m.blacklist&&m.cardStatus!=="注销"
     &&(L.mpi.type!=="沉睡唤醒"
      ||memDaysSince(memBillStats(m).last||m.joinedAt)>=(L.mpi.wakeDays||S.memberRules.wakeDays||30))}));
if(!L.targets.length){toast("这个等级还没有会员");return null}
}
function __fsc2483(L){
if(["发券活动","券包","开卡礼","沉睡唤醒","圈人发券","评价有礼"].indexOf(L.mpi.type)>=0){var __fshs2476=[__fsc2474],__fso2475=null;for(var __fsi2477=0;__fsi2477<__fshs2476.length;__fsi2477++){__fso2475=__fshs2476[__fsi2477](L);if(__fso2475)break}if(__fso2475){if(__fso2475.__r)return __fso2475;}}else{var __fshs2480=[__fsc2478],__fso2479=null;for(var __fsi2481=0;__fsi2481<__fshs2480.length;__fsi2481++){__fso2479=__fshs2480[__fsi2481](L);if(__fso2479)break}if(__fso2479){if(__fso2479.__r)return __fso2479;}}
return null
}
function __fsh2468(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2482,__fsc2483];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2485(L){
ensureMemberCfg();
ensureMarketingCfg();
L.sp=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
L.sm=(memberById(($("#mp-act-member")||{}).value));
if(!L.sp||!L.sm)return null
L.sr=(mpSignin(L.sp,L.sm));
closeModal();
render();
flushSave();
revealId("memberPromos");
toast(L.sr.ok?L.sm.name+" 签到成功，连续 "+L.sr.streak+" 天"
     +(L.sr.granted?"，奖励已到账":""):L.sr.msg);
return null
}
function __fsh2484(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2485];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2487(L){
ensureMemberCfg();
ensureMarketingCfg();
L.dp=(S.memberPromos.filter(function(p){return p.id===L.id})[0]);
L.dm=(memberById(($("#mp-act-member")||{}).value));
L.damt=(parseFloat(($("#mp-draw-amt")||{}).value)||0);
if(!L.dp||!L.dm)return null
if(L.dp.amt>0&&L.damt<L.dp.amt){toast("消费满 "+L.dp.amt+" 才能抽奖");return null}
if(!mpLimitOk(L.dp,L.dm)){toast("已达活动限次/名额/预算");return null}
L.prizes=((L.dp.prizes||"").split(/[,，、]/).map(function(x){
     return x.trim()}).filter(Boolean).slice(0,8));
if(!L.prizes.length){toast("先在活动设置里填抽奖奖项");return null}
L.prize=(L.prizes[Math.floor(Math.random()*L.prizes.length)]);
issueCouponTo(L.dm,{name:L.dp.name+"·"+L.prize,amount:L.dp.gift||0,threshold:0},
    "抽奖活动");
mpRecordUse(L.dp,L.dm,0,L.damt);
closeModal();
render();
flushSave();
revealId("memberPromos");
toast(L.dm.name+" 抽中："+L.prize);
return null
}
function __fsh2486(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2487];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2489(L){
L.gn=(($("#mpg-new-name").value||"").trim());
L.gr=(parseFloat($("#mpg-new-rate").value)||0);
if(!L.gn){toast("填分组名字");return null}
if(!(L.gr>0&&L.gr<10)){toast("折扣填 0 到 10 之间，如 8");return null}
if(mpGroups().some(function(g){return g.name===L.gn})){toast("已有同名分组");return null}
L.ng=({id:uid("mpg"),name:L.gn,rate:L.gr,dishIds:S.dishes.map(function(d){return d.id})});
window._mpEditGroup=L.ng.id;
mpGroups().push(L.ng);
window._mpPreviewGroup=L.ng.id;
log("会员价分组","新建 "+L.gn+" "+L.gr+"折");
save();
render();
revealId("memberPrice");
toast("已新建分组："+L.gn+" "+L.gr+"折");
return null
}
function __fsh2488(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2489];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2491(L){
L.gg=(mpGroups().filter(function(g){return g.id===L.id})[0]);
if(!L.gg)return null
L.gn2=(($("#mpg-name-"+L.id).value||"").trim());L.gr2=(parseFloat($("#mpg-rate-"+L.id).value)||0);
if(!L.gn2){toast("填分组名字");return null}
if(!(L.gr2>0&&L.gr2<10)){toast("折扣填 0 到 10 之间，如 8");return null}
L.gg.name=L.gn2;
L.gg.rate=L.gr2;
window._mpPreviewGroup=L.id;
log("会员价分组","改 "+L.gn2+" "+L.gr2+"折");
save();
render();
revealId("memberPrice");
toast("分组已保存："+L.gn2+" "+L.gr2+"折");
return null
}
function __fsh2490(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2491];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2493(L){
L.gd=(mpGroups().filter(function(g){return g.id===L.id})[0]);
if(!L.gd)return null
L.cnt=(S.members.filter(function(m){return m.mpGroupId===L.id}).length);
if(!confirm("删除分组「"+L.gd.name+"」？"+(L.cnt?L.cnt+" 个会员将改为不分组，结账用逐道会员价。":"")))return null
S.memberRules.priceGroups=mpGroups().filter(function(g){return g.id!==L.id});
S.members.forEach(function(m){if(m.mpGroupId===L.id)m.mpGroupId=""});
if(window._mpPreviewGroup===L.id)window._mpPreviewGroup="";
log("会员价分组","删除 "+L.gd.name);
save();
render();
revealId("memberPrice");
toast("分组已删除："+L.gd.name);
return null
}
function __fsh2492(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2493];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2495(L){
window._mpEditGroup=L.id;
window._mpPreviewGroup=L.id;
render();
revealId("memberPrice");
return null
}
function __fsh2494(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2495];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2497(L){
L.gc=(mpGroups().filter(function(g){return g.id===L.id})[0]);
if(!L.gc)return null
L.cn=(L.gc.name+"副本");L.ci=(2);
while(mpGroups().some(function(g){return g.name===L.cn})){L.cn=L.gc.name+"副本"+L.ci;L.ci++}
L.nc=({id:uid("mpg"),name:L.cn,rate:L.gc.rate,
    dishIds:Array.isArray(L.gc.dishIds)?L.gc.dishIds.slice():S.dishes.map(function(d){return d.id})});
mpGroups().push(L.nc);
window._mpEditGroup=L.nc.id;
window._mpPreviewGroup=L.nc.id;
log("会员价分组","复制 "+L.gc.name+" → "+L.cn);
save();
render();
revealId("memberPrice");
toast("已复制分组："+L.cn+"，改名字折扣勾选再保存");
return null
}
function __fsh2496(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2497];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2499(L){
window._mpPreviewGroup=L.id;
render();
revealId("memberPrice");
return null
}
function __fsh2498(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2499];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMpAct=Object.create(null);
__T_handleMpAct["mp-focus"]=function(Lup,act,el,id){return __fsh2447(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-edit"]=function(Lup,act,el,id){return __fsh2449(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-edit-cancel"]=function(Lup,act,el,id){return __fsh2451(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-copy"]=function(Lup,act,el,id){return __fsh2453(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-copy-text"]=function(Lup,act,el,id){return __fsh2455(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-add"]=function(Lup,act,el,id){return __fsh2457(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-toggle"]=function(Lup,act,el,id){return __fsh2464(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-del"]=function(Lup,act,el,id){return __fsh2466(Lup,this,arguments,act,el,id)};
__T_handleMpAct["mp-issue"]=function(Lup,act,el,id){return __fsh2468(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-signin-do"]=function(Lup,act,el,id){return __fsh2484(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-draw-do"]=function(Lup,act,el,id){return __fsh2486(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-add"]=function(Lup,act,el,id){return __fsh2488(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-save"]=function(Lup,act,el,id){return __fsh2490(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-del"]=function(Lup,act,el,id){return __fsh2492(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-dishes"]=function(Lup,act,el,id){return __fsh2494(Lup,this,arguments,act,el,id)};__T_handleMpAct["mp-group-copy"]=function(Lup,act,el,id){return __fsh2496(Lup,this,arguments,act,el,id)};
__T_handleMpAct["mp-group-preview"]=function(Lup,act,el,id){return __fsh2498(Lup,this,arguments,act,el,id)};
function handleMpAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleMpAct,L.act)?__T_handleMpAct[L.act]:__T_handleMpAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：账单模块动作（原 switch 内 bill- 分支原样搬出） */
function __fsc2398(L){
billF={from:$("#bf-from").value,to:$("#bf-to").value,table:$("#bf-table").value.trim(),pay:$("#bf-pay").value,shift:($("#bf-shift")||{}).value||"全部班次"};
billLimit=50;
billDbQuery(billF.from,billF.to);
render();
return null
}
function __fsh2397(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2398];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2400(L){
L._bd=(parseInt(L.el.getAttribute("data-v"),10)||0);
L._bt=(new Date());
L._bf=(new Date(Date.now()-(L._bd-1)*864e5));
L._fmt=(function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")});
billF.from=L._fmt(L._bf);
billF.to=L._fmt(L._bt);
billF.shift="全部班次";
billLimit=50;
billDbQuery(billF.from,billF.to);
render();
return null
}
function __fsh2399(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2400];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2402(L){
billLimit+=50;
render();
return null
}
function __fsh2401(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2402];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2404(L){
billF={from:"",to:"",table:"",pay:"全部",shift:"全部班次"};
billLimit=50;
billDbQuery("","");
render();
return null
}
function __fsh2403(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2404];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2406(L){
billDetail(S.bills.filter(function(b){return b.id===L.id})[0]);
return null
}
function __fsh2405(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2406];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2408(L){
invoiceModal(S.bills.filter(function(b){return b.id===L.id})[0]);
return null
}
function __fsh2407(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2408];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2410(L){
L._ib=(S.bills.filter(function(b){return b.id===L.id})[0]);
L._ir=(invoiceIssue(L._ib,{title:($("#inv-m-title")||{}).value,
    taxNo:($("#inv-m-tax")||{}).value,email:($("#inv-m-email")||{}).value}));
toast(L._ir.msg);
if(L._ir.ok){save();closeModal();render()}
return null
}
function __fsh2409(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2410];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2412(L){
L._rb=(S.bills.filter(function(b){return b.id===L.id})[0]);
L._rr=(invoiceRed(L._rb,null,(($("#inv-red-reason")||{}).value||"").trim()||"手动红冲"));
toast(L._rr.msg);
if(L._rr.ok){save();closeModal();render()}
return null
}
function __fsh2411(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2412];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2414(L){
L._bp=(S.bills.filter(function(b){return b.id===L.id})[0]);
if(L._bp){L._bp.reprintCount=(L._bp.reprintCount||0)+1;L._bp.reprintAt=localToday()+" "+nowT();
    log("补打账单",L._bp.id+" "+L._bp.label+" 第"+L._bp.reprintCount+"次 "+L._bp.reprintAt);save();
    L.__up._rt=("【补打 第"+L._bp.reprintCount+"次 "+L._bp.reprintAt+"】\n"+receiptText(L._bp));
    _printNowText=L.__up._rt;
    ensurePrintRecords();
    L.__up._orig=((S.printRecords||[]).filter(function(r){
      return r.kind==="前台"&&(r.title||"").indexOf(L._bp.id)>=0})[0]);
    window._reprintPrinterId=L.__up._orig?L.__up._orig.printerId:"";
    showModal("<h2>补打预览 · "+L._bp.id+"</h2>"+receiptHtml(L.__up._rt)
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn teal big" data-act="print-now">打印补打单</button></div>');renderQrs()}
return null
}
function __fsh2413(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2414];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2416(L){
L.b=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.b){toast("账单不存在");return null}
if(isDayLocked(billBizDate(L.b))&&!isBossRole()){toast(billBizDate(L.b)+" 已日结锁定，退菜改账要老板权限");return null}
if(L.b.voided||L.b.refunded){toast("这单已退单，不能再退菜");return null}
L._idx=(parseInt(L.el.getAttribute("data-idx"),10));L.bi=((L.b.items||[])[L._idx]);
if(!L.bi){toast("这道菜不存在");return null}
if(L.bi.status==="returned"){toast("这道菜已经退过了，不能重复退");return null}
if(isGiftItem(L.bi)){toast("赠菜不能退菜退款");return null}
applyBillVoid(L.b,[{idx:L._idx,qty:L.bi.qty}],function(){billDetail(L.b)});
return null
}
function __fsh2415(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2416];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2418(L){
billVoidModal(S.bills.filter(function(x){return x.id===L.id})[0]);
return null
}
function __fsh2417(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2418];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2420(L){
L.bp=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.bp){toast("账单不存在");return null}
L.sel=(billVoidSel(L.bp));
if(!L.sel.length){toast("先勾选要退的菜品");return null}
applyBillVoid(L.bp,L.sel);
return null
}
function __fsh2419(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2420];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2422(L){
L.ba=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.ba){toast("账单不存在");return null}
applyBillVoid(L.ba,null);
return null
}
function __fsh2421(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2422];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2427(L){
L.__up.__up.b3._refunding=false;
L.__up.__up.b3._refundPending=false;
L.__up.__up.b3._refundSupAuthed=false;
delete L.__up.__up.b3._pendingRefundKey;
L.__up.__up.b3.refunded=true;
L.__up.__up.b3.voided=true;
couponReturnOnRefund(L.__up.__up.b3);
L.__up.__up.b3.refundAmt=Math.round(((L.__up.__up.b3.refundAmt||0)+L.__up.__up._rfAmt)*100)/100;
L.__up.__up.b3.voidedAmt=Math.round(((L.__up.__up.b3.voidedAmt||0)+L.__up.__up._rfAmt)*100)/100;
if(!Array.isArray(L.__up.__up.b3.refundPays))L.__up.__up.b3.refundPays=[];
if(Array.isArray(L.__up.__up.b3.comboPays)&&L.__up.__up.b3.comboPays.length&&L.__up.__up._rfChannel>0){
     L._cs3=(L.__up.__up.b3.comboPays.reduce(function(a,cp){
      return a+(cp.amount||0)},0));L._cd3=(0);
     L.__up.__up.b3.comboPays.forEach(function(cp,ci){
      var _a3=ci===L.__up.__up.b3.comboPays.length-1
       ?Math.round((L.__up.__up._rfChannel-L._cd3)*100)/100
       :(L._cs3>0?Math.round(L.__up.__up._rfChannel*(cp.amount||0)/L._cs3*100)/100:0);
      L._cd3=Math.round((L._cd3+_a3)*100)/100;
      if(_a3>0)L.__up.__up.b3.refundPays.push({method:cp.method,amount:_a3})})}
    else if(L.__up.__up._rfChannel>0)
     L.__up.__up.b3.refundPays.push({method:L.__up.__up.b3.method||"现金",amount:L.__up.__up._rfChannel});
if(L.__up.__up._rfCalc.refundBal>0)
     L.__up.__up.b3.refundPays.push({method:"会员余额",amount:L.__up.__up._rfCalc.refundBal});
}
function __fsc2428(L){
if(L.__up.__up._rfCalc.refundDeposit>0){
     L.__up.__up.b3.refundPays.push({method:"押金",amount:L.__up.__up._rfCalc.refundDeposit});
     L.__up.__up.b3._rbDep=Math.round(((L.__up.__up.b3._rbDep||0)
      +L.__up.__up._rfCalc.refundDeposit)*100)/100;
     depositLedgerAdd("退押金",L.__up.__up._rfCalc.refundDeposit,
      L.__up.__up.b3.depositMethod||"现金",L.__up.__up.b3.depositTradeNo||"","已退",
      {billId:L.__up.__up.b3.id,tableId:L.__up.__up.b3.tableId||"",table:L.__up.__up.b3.label||""},
      "整单退款退押金抵扣部分")}
if(L.__up.__up._rfCalc.refundPrepaid>0){
     L.__up.__up.b3.refundPays.push({method:"预付抵扣",
      amount:L.__up.__up._rfCalc.refundPrepaid});
     L.__up.__up.b3._rbPrepaid=Math.round(((L.__up.__up.b3._rbPrepaid||0)
      +L.__up.__up._rfCalc.refundPrepaid)*100)/100;
     L._pa3=(L.__up.__up.b3.prepaidAcctId?prepaidAcctById(L.__up.__up.b3.prepaidAcctId):null);
     if(L._pa3){L._pa3.balance=Math.round(
       ((+L._pa3.balance||0)+L.__up.__up._rfCalc.refundPrepaid)*100)/100;
      prepaidLedgerAdd("退款退预付",L._pa3,L.__up.__up._rfCalc.refundPrepaid,
       "预付抵扣","","已退",L.__up.__up.b3.id,"整单退款退回预付款账户")}
     else L.__up.__up.b3.prepaidRestorePending=Math.round(
      ((L.__up.__up.b3.prepaidRestorePending||0)+L.__up.__up._rfCalc.refundPrepaid)*100)/100}
L.__up.__up.b3.paid=0;
L.__up.__up.b3.subtotal=0;
L.__up.__up.b3._u=Date.now();
invoiceRed(L.__up.__up.b3,null,"整单退款红冲");
billStockRestore(L.__up.__up.b3,null,"退款回库");
billMemberRollback(L.__up.__up.b3,1,"整单退款");
save();
billDetail(L.__up.__up.b3);
toast("已原路退款 "+money(L.__up.__up._rfChannel)+" 到客人账户"
     +(L.__up.__up._rfCalc.refundBal>0?"，退会员余额 "+money(L.__up.__up._rfCalc.refundBal):""))
}
function __fsd2426(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc2427,__fsc2428];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp2425(L){return (function (){return __fsd2426(L,this,arguments)})}
function __fsp2424(L){return ((L._rfChannel>0?refundBillReal(L.b3,L._rfChannel,"整单退款",
     L.b3._pendingRefundKey):Promise.resolve()).then(__fsp2425(L)))}
function __fsp2429(L){return (function(e){L.b3._refunding=false;L.b3._refundSupAuthed=false;
     if(e&&e.pending){L.b3._refundPending=true;save();
      toast("退款待确认，没退单："+(e.message||e)
       +"。稍后再点退款用同一退款单号查确认，不要现金另退")}
     else toast("退款失败："+(e.message||e))})}
function __fsc2430(L){
L.b3=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.b3)return null
if(isDayLocked(billBizDate(L.b3))&&!isBossRole()){toast(billBizDate(L.b3)+" 已日结锁定，退款改账要老板权限");return null}
if(L.b3.refunded||L.b3.voided||L.b3._refunding||L.b3._voiding){
    toast("这单已经退款/退单，不能重复退款");return null}
L._rfCalc=(billVoidRefundCalc(L.b3,null));
L._rfAmt=(L._rfCalc.refund);L._rfChannel=(L._rfCalc.refundChannel);
if(!refundSupGate(L.b3,Math.round((L._rfAmt+(L._rfCalc.creditCut||0))*100)/100,
     function(){var _rb=document.createElement("button");
      _rb.setAttribute("data-act","bill-refund");_rb.setAttribute("data-id",L.id);
      _rb.style.display="none";document.body.appendChild(_rb);_rb.click();
      if(_rb.parentNode)_rb.parentNode.removeChild(_rb)}))return null
L.b3._refunding=true;
if(!L.b3._pendingRefundKey)L.b3._pendingRefundKey=L.b3.id+"-R"+Date.now().toString(36)
    +Math.random().toString(36).slice(2,7);
flushSave();
toast("正在真支付原路退款 "+money(L._rfChannel)
    +(L._rfCalc.refundBal>0?"，退会员余额 "+money(L._rfCalc.refundBal):"")
    +(L._rfCalc.refundDeposit>0?"，退押金 "+money(L._rfCalc.refundDeposit):"")
    +"…");
void(__fsp2424(L).catch(__fsp2429(L)));
return null
}
function __fsh2423(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2430];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2432(L){
L._selPhone=((($("#bra-phone")||{}).value)||"");
L._rr=(smsCodeSend("reverse:"+L.id,billReverseAuthPhone(L._selPhone),"反结账授权验证码"));
if(L._rr.ok||L._rr.pending)log("反结账验证码发送",L.id+" "+maskPhone(billReverseAuthPhone(L._selPhone)));
toast(L._rr.msg);
return null
}
function __fsh2431(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2432];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2434(L){
L.bra=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.bra)return null
L._mgr=((($("#bra-mgr")||{}).value||"").trim());
L._code2=((($("#bra-code")||{}).value||"").trim());
L._mgrSet=((S.checkoutCfg||{}).managerCode||"");
if(L._code2){L.__up._ck2=(smsCodeCheck("reverse:"+L.id,L._code2));
    if(!L.__up._ck2.ok){toast(L.__up._ck2.msg);return null}}
   else if(L._mgrSet){
    if(L._mgr!==L._mgrSet){toast("店长授权码不对，或发短信验证码授权");return null}}
   else if(!isBossRole()){
    toast("还没设店长授权码，也没用验证码，不能反结账。先在结账参数设店长授权码");return null}
L.bra._reverseAuthed=true;
}
function __fsc2435(L){
log("反结账授权",L.bra.id+" "+(L._code2?("短信验证码 "+maskPhone((($("#bra-phone")||{}).value)||"")):"店长授权码"));
closeModal();
L._rb=(document.querySelector('[data-act="bill-reverse"][data-id="'+L.id+'"]'));
if(!L._rb){L._rb=document.createElement("button");L._rb.setAttribute("data-act","bill-reverse");
    L._rb.setAttribute("data-id",L.id);L._rb.style.display="none";document.body.appendChild(L._rb)}
L._rb.click();
return null
}
function __fsh2433(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2434,__fsc2435];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2437(L){
L._ta=($("#brr-reason"));
if(L._ta)L._ta.value=L.el.getAttribute("data-r");
return null
}
function __fsh2436(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2437];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2439(L){
L.brb=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.brb)return null
L._reason=((($("#brr-reason")||{}).value||"").trim());
if(!L._reason){toast("先写反结账原因");return null}
L.brb._reverseReason=L._reason;
closeModal();
L._rb2=(document.querySelector('[data-act="bill-reverse"][data-id="'+L.id+'"]'));
if(!L._rb2){L._rb2=document.createElement("button");L._rb2.setAttribute("data-act","bill-reverse");
    L._rb2.setAttribute("data-id",L.id);L._rb2.style.display="none";document.body.appendChild(L._rb2)}
L._rb2.click();
return null
}
function __fsh2438(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2439];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2441(L){
L.brp=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.brp)return null
L.brp._reverseTableId=L.el.getAttribute("data-t");
closeModal();
L._rb3=(document.querySelector('[data-act="bill-reverse"][data-id="'+L.id+'"]'));
if(!L._rb3){L._rb3=document.createElement("button");L._rb3.setAttribute("data-act","bill-reverse");
    L._rb3.setAttribute("data-id",L.id);L._rb3.style.display="none";document.body.appendChild(L._rb3)}
L._rb3.click();
return null
}
function __fsh2440(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2441];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2443(L){
L.b3=(S.bills.filter(function(x){return x.id===L.id})[0]);
if(!L.b3)return null
if(!L.b3._reverseReason){billReverseReasonModal(L.b3);return null}
if(!L.b3._reverseAuthed){billReverseAuthModal(L.b3);return null}
if(L.b3.refunded||L.b3.voided){toast("已退款/退单账单不能反结账");return null}
if(L.b3.payTradeNo){toast("真支付账单不能直接反结账，先退款原路退回再处理");return null}
if(invoiceNetForBill(L.b3.id)>0.005){toast("这单已开票，先在账单里红冲发票再反结账");return null}
if(isDayLocked(billBizDate(L.b3))&&!isBossRole()){toast(billBizDate(L.b3)+" 已日结锁定，反结账改账要老板权限");return null}
L._isFast=(L.b3.ctx==="fast");L.target=(null);
}
function __fsc2444(L){
if(!L._isFast){
    L.__up._orig=((L.b3._reverseTableId?S.tables.filter(function(x){return x.id===L.b3._reverseTableId})[0]:null)
     ||(L.b3.tableId?S.tables.filter(function(x){return x.id===L.b3.tableId})[0]:null)
     ||S.tables.filter(function(x){return x.name===L.b3.label})[0]);
    if(L.__up._orig&&(L.__up._orig.status==="free"||L.__up._orig.status==="paid"
     ||(L.__up._orig.status==="busy"&&!(L.__up._orig.order||[]).length)))L.target=L.__up._orig;
    else{billReversePickTableModal(L.b3);return null}}
   else if(S.fastCart.length){toast("快餐购物车有未结订单，先处理再反结账");return null}
L.b3._reverseAuthed=false;
delete L.b3._reverseTableId;
}
function __fsc2445(L){
if(L.target){L.target.status="busy";L.target.order=L.b3.items.filter(function(i){return i.status!=="returned"});
    L.target._reverseCount=(L.b3.reverseCount||0)+1;
    L.target.people=L.b3.people||2;L.target.memberId=L.b3.memberId||(billMemberOf(L.b3)?billMemberOf(L.b3).id:"");L.target.memberOwners=Array.isArray(L.b3.memberOwners)?L.b3.memberOwners:[];L.target.deposit=L.b3.split?(L.b3.depositUsed||0):(L.b3.deposit||0);L.target.openedAt=nowT();L.target.openedAtISO=new Date().toISOString();L.target.paidAt="";L.target.autoClearAt=0;L.target.prebillAt="";L.target.prebillSig="";curTable=L.target.id;view="biz"}
   else{S.fastCart=L.b3.items.filter(function(i){return i.status!=="returned"});S._fastReverseCount=(L.b3.reverseCount||0)+1;view="fast"}
couponReturnOnRefund(L.b3);
billStockRestore(L.b3,null,"反结账回库");
billMemberRollback(L.b3,1,"反结账");
(L.target?L.target.order:S.fastCart).forEach(function(i){delete i._stkMoves});
if(L.b3.depositRefund>0)depositLedgerAdd("收押金",L.b3.depositRefund,
    L.b3.depositMethod||"现金",L.b3.depositTradeNo||"","已收",
    {billId:L.b3.id,tableId:L.target?L.target.id:(L.b3.tableId||""),table:L.target?L.target.name:(L.b3.label||"")},
    "反结账收回退押金");
}
function __fsc2446(L){
if(L.b3.depositUsed>0)depositLedgerAdd("押金转桌",L.b3.depositUsed,
    L.b3.depositMethod||"现金",L.b3.depositTradeNo||"","待抵扣",
    {billId:L.b3.id,tableId:L.target?L.target.id:(L.b3.tableId||""),table:L.target?L.target.name:(L.b3.label||"")},
    "反结账押金恢复待抵扣");
if(L.target){L.target.depositMethod=L.b3.depositMethod||L.target.depositMethod||"现金";
    L.target.depositTradeNo=L.b3.depositTradeNo||L.target.depositTradeNo||""}
S.bills.splice(S.bills.indexOf(L.b3),1);
log("反结账",L.b3.id+" "+L.b3.label+(L.target&&L.target.name!==L.b3.label?" 恢复到 "+L.target.name:"")+" 原因："+(L.b3._reverseReason||""));
render();
toast(L.target?("已反结账，订单恢复到 "+L.target.name+"，可重新结账"):"已反结账，订单恢复，可重新结账");
return null
}
function __fsh2442(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2443,__fsc2444,__fsc2445,__fsc2446];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleBillAct=Object.create(null);
__T_handleBillAct["bill-filter"]=function(Lup,act,el,id){return __fsh2397(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-range"]=function(Lup,act,el,id){return __fsh2399(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-more"]=function(Lup,act,el,id){return __fsh2401(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-all"]=function(Lup,act,el,id){return __fsh2403(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-detail"]=function(Lup,act,el,id){return __fsh2405(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-invoice"]=function(Lup,act,el,id){return __fsh2407(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-invoice-issue"]=function(Lup,act,el,id){return __fsh2409(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-invoice-red"]=function(Lup,act,el,id){return __fsh2411(Lup,this,arguments,act,el,id)};
__T_handleBillAct["bill-reprint"]=function(Lup,act,el,id){return __fsh2413(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-return-dish"]=function(Lup,act,el,id){return __fsh2415(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-void"]=function(Lup,act,el,id){return __fsh2417(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-void-part"]=function(Lup,act,el,id){return __fsh2419(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-void-all"]=function(Lup,act,el,id){return __fsh2421(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-refund"]=function(Lup,act,el,id){return __fsh2423(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse-code"]=function(Lup,act,el,id){return __fsh2431(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse-auth-do"]=function(Lup,act,el,id){return __fsh2433(Lup,this,arguments,act,el,id)};
__T_handleBillAct["bill-reverse-reason-pick"]=function(Lup,act,el,id){return __fsh2436(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse-reason-do"]=function(Lup,act,el,id){return __fsh2438(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse-table-pick"]=function(Lup,act,el,id){return __fsh2440(Lup,this,arguments,act,el,id)};__T_handleBillAct["bill-reverse"]=function(Lup,act,el,id){return __fsh2442(Lup,this,arguments,act,el,id)};
function handleBillAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleBillAct,L.act)?__T_handleBillAct[L.act]:__T_handleBillAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：支付模块动作（原 switch 内 pay- 分支原样搬出） */
function __fsc2361(L){
co.method=L.el.getAttribute("data-p");
$$("#co-pays .btn").forEach(function(b){b.classList.toggle("pri",b===L.el)});
coPayNoteUpdate();
coRecalc();
return null
}
function __fsh2360(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2361];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2363(L){
L.pn=(L.el.getAttribute("data-name"));
if(payListEnsure().some(function(x){return x.name===L.pn})){toast("已有「"+L.pn+"」，在上面启用就行");return null}
S.settings.payList.push({name:L.pn,on:true});
payListSyncFlags();
save();
render();
toast("已新增支付方式："+L.pn+"，结账页能选了");
return null
}
function __fsh2362(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2363];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2365(L){
L.cn=((($("#pay-custom-name")||{}).value||"").trim());
if(!L.cn){toast("先填支付方式名称");return null}
if(payListEnsure().some(function(x){return x.name===L.cn})){toast("已有「"+L.cn+"」");return null}
S.settings.payList.push({name:L.cn,on:true});
payListSyncFlags();
save();
render();
toast("已新增支付方式："+L.cn+"，结账页能选了");
return null
}
function __fsh2364(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2365];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2367(L){
L.pi=(parseInt(L.el.getAttribute("data-i"),10));L.pj=(L.act==="pay-up"?L.pi-1:L.pi+1);L.L9=(payListEnsure());
if(L.pj<0||L.pj>=L.L9.length)return null
L.tmp9=(L.L9[L.pi]);
L.L9[L.pi]=L.L9[L.pj];
L.L9[L.pj]=L.tmp9;
save();
render();
return null
}
function __fsh2366(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2367];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2369(L){
L.ei=(parseInt(L.el.getAttribute("data-i"),10));L.ex=(payListEnsure()[L.ei]);
if(!L.ex)return null
showModal('<h2>编辑支付方式</h2><label class="f"><span>名称</span>'
    +'<input id="pay-edit-name" value="'+esc(L.ex.name)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn red" data-act="pay-del" data-i="'+L.ei+'">删除</button>'
    +'<button class="btn pri big" data-act="pay-edit-save" data-i="'+L.ei+'">保存</button></div>');
return null
}
function __fsh2368(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2369];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2371(L){
L.si=(parseInt(L.el.getAttribute("data-i"),10));L.sn=((($("#pay-edit-name")||{}).value||"").trim());L.sx=(payListEnsure()[L.si]);
if(!L.sx||!L.sn){toast("名称不能为空");return null}
if(payListEnsure().some(function(x,j){return j!==L.si&&x.name===L.sn})){toast("已有「"+L.sn+"」");return null}
L.sx.name=L.sn;
payListSyncFlags();
save();
closeModal();
render();
toast("支付方式已改名为："+L.sn);
return null
}
function __fsh2370(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2371];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2373(L){
L.di=(parseInt(L.el.getAttribute("data-i"),10));L.dx=(payListEnsure()[L.di]);
if(!L.dx)return null
S.settings.payList.splice(L.di,1);
payListSyncFlags();
save();
closeModal();
render();
toast("已删除支付方式："+L.dx.name);
return null
}
function __fsh2372(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2373];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2375(L){
payListSyncFlags();
S.settings.tableware=$("#sys-tableware").checked;
S.settings.tablewarePrice=parseFloat($("#sys-tableware-price").value)||0;
render();
toast("支付设置已保存"+(S.settings.tableware?"，餐具 "+money(S.settings.tablewarePrice)+"/人":""));
return null
}
function __fsh2374(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2375];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2377(L){
if(!payAdminOk()){toast("支付设置仅老板/店长可改");return null}
L.pg=(ensurePayCfg());
L._pgCand=(payCfgCandidate({enabled:$("#pg-enabled").checked,
    mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value,
    rate:$("#pg-rate").value.trim()||"3.8"}));
L._pgVal=(payCfgValidate(L._pgCand));
if(!L._pgVal.ok){toast(L._pgVal.msg+"，正式配置没改");return null}
L._pgOld=((L.pg.enabled?"开通":"关闭")+" "+L.pg.mode+" 商户号 "
    +(L.pg.mchId||"未填")+" 接口 "+(L.pg.apiUrl||"未填")+" 签名 "+L.pg.signType);
L.pg.enabled=L._pgCand.enabled;
L.pg.mode=L._pgCand.mode;
L.pg.apiUrl=L._pgCand.apiUrl;
L.pg.mchId=L._pgCand.mchId;
L.pg.secret=L._pgCand.secret;
L.pg.signType=L._pgCand.signType;
L.pg.rate=L._pgCand.rate;
log("真支付设置",L._pgOld+" → "+(L.pg.enabled?"开通":"关闭")+" "+L.pg.mode
    +" 商户号 "+(L.pg.mchId||"未填")+" 接口 "+(L.pg.apiUrl||"未填")
    +" 签名 "+L.pg.signType+($("#pg-secret").value.trim()?" 密钥已更新":"")
    +(L._pgVal.warn?"（"+L._pgVal.warn+"）":""));
save();
render();
toast(L.pg.enabled?(payReady()?"真支付已开通，结账扫付款码到账才结账"
     :"真支付还没配全："+(L.pg.mode==="cloud"?"云端模式要先云端登录":"填接口地址和商户号"))
    :"真支付已关闭，微信/支付宝按线下已收款记账");
return null
}
function __fsh2376(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2377];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2379(L){
L._prt=((($("#pay-recon-text")||{}).value||"").trim());
if(!L._prt){toast("先导入平台账单 CSV，或把账单内容粘贴到框里再对账");return null}
L._prr=(payReconcileCsv(L._prt));
if(!L._prr.ok){toast("对账没跑成："+L._prr.error);return null}
render();
toast("平台对账完成：账单 "+L._prr.total+" 笔，对上 "+L._prr.matched
    +" 笔，差异 "+L._prr.diffCount+" 笔"+(L._prr.diffCount?"，看下方差异清单":""));
return null
}
function __fsh2378(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2379];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2381(L){
if(!payAdminOk()){toast("支付设置仅老板/店长可改");return null}
L.pgm=($("#pg-msg"));
L.pg2=(payCfgCandidate({enabled:true,mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value}));
L._pgVal2=(payCfgValidate(L.pg2));
if(!L._pgVal2.ok){if(L.pgm)L.pgm.textContent=L._pgVal2.msg;toast(L._pgVal2.msg);return null}
if(L.pgm)L.pgm.textContent="正在测试接口…";
payReq("/query",{mchId:L.pg2.mchId,outTradeNo:"TEST"+Date.now(),tradeNo:""},L.pg2)
   .then(function(d){var msg="接口能连通，返回 status="+(d.status||d.tradeStatus||"（无）")
      +"。保存设置并打开开通后即可真收款。";
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)})
   .catch(function(e){var msg="接口测试没通："+(e.message||e);
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)});
return null
}
function __fsh2380(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2381];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2383(L){
L.ac=($("#co-auth-code"));
payCreate(L.ac?L.ac.value.trim():"");
return null
}
function __fsh2382(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2383];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2385(L){
payCreate("");
return null
}
function __fsh2384(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2385];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2387(L){
if(co&&co._payOrder){co._payOrder.deadline=Date.now()+60000;
    payPanelStatus("正在查询付款状态…");payPoll(true)}
   else payPanelStatus("还没下单，先扫客人付款码或生成收款码",true);
return null
}
function __fsh2386(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2387];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2389(L){
L.ppName=((($("#pp-name")||{}).value||"").trim());
L.ppPhone=((($("#pp-phone")||{}).value||"").trim());
L.ppAmt=(Math.round((parseFloat(($("#pp-amount")||{}).value)||0)*100)/100);
L.ppMethod=(($("#pp-method")||{}).value||"现金");
L.ppTrade=((($("#pp-trade")||{}).value||"").trim());
if(!L.ppName){toast("填客户姓名");return null}
if(!(L.ppAmt>0)){toast("填预付金额");return null}
}
function __fsc2390(L){
L.ppAcct=(prepaidAccounts().filter(function(a){
    return L.ppPhone&&a.phone===L.ppPhone&&(!a.status||a.status==="正常")})[0]);
if(!L.ppAcct){L.ppAcct={id:uid("ppa"),name:L.ppName,phone:L.ppPhone,
     balance:0,status:"正常",memberId:"",createdAt:today()+" "+nowT()};
    prepaidAccounts().unshift(L.ppAcct)}
L.ppAcct.name=L.ppName;
L.ppAcct.method=L.ppMethod;
L.ppAcct.tradeNo=L.ppTrade;
L.ppAcct.balance=Math.round(((+L.ppAcct.balance||0)+L.ppAmt)*100)/100;
prepaidLedgerAdd("收预付",L.ppAcct,L.ppAmt,L.ppMethod,L.ppTrade,"已收","",
    "预付款收款");
log("收预付款",L.ppName+" "+money(L.ppAmt)+" "+L.ppMethod);
save();
render();
toast(L.ppName+" 预付款已收 "+money(L.ppAmt)+"，余额 "+money(L.ppAcct.balance));
return null
}
function __fsh2388(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2389,__fsc2390];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2392(L){
L.prAcct=(prepaidAcctById(L.id));
if(!L.prAcct)return null
showModal("<h2>退预付 · "+esc(L.prAcct.name)+"</h2>"
    +'<p class="muted">余额 '+money(L.prAcct.balance||0)
    +(L.prAcct.method?" · 原收款 "+esc(L.prAcct.method):"")
    +(L.prAcct.tradeNo?" · 交易号 "+esc(L.prAcct.tradeNo):"")+"</p>"
    +'<label class="f"><span>退款金额（元）</span>'
    +'<input id="pp-refund-amt" type="number" min="0" step="0.01" value="'
    +(L.prAcct.balance||0)+'"></label>'
    +'<label class="f"><span>退款方式</span><select id="pp-refund-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(L.prAcct.method||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="pp-refund-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="prepaid-acct-refund-do" data-id="'
    +esc(L.prAcct.id)+'">确认退预付</button></div>');
return null
}
function __fsh2391(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2392];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2394(L){
L.prA=(prepaidAcctById(L.id));
if(!L.prA)return null
L.prAmt=(Math.round((parseFloat(($("#pp-refund-amt")||{}).value)||0)*100)/100);
L.prMethod=(($("#pp-refund-method")||{}).value||"现金");
L.prTrade=((($("#pp-refund-trade")||{}).value||"").trim());
if(!(L.prAmt>0)){toast("填退款金额");return null}
if(L.prAmt>(+L.prA.balance||0)+0.005){
    toast("退款超过预付余额 "+money(L.prA.balance||0));return null}
L.prA.balance=Math.round(((+L.prA.balance||0)-L.prAmt)*100)/100;
prepaidLedgerAdd("退预付",L.prA,L.prAmt,L.prMethod,L.prTrade,"已退","",
    "预付款退款");
log("退预付款",L.prA.name+" "+money(L.prAmt)+" "+L.prMethod);
save();
closeModal();
render();
toast(L.prA.name+" 已退预付 "+money(L.prAmt)
    +"（"+L.prMethod+"），余额 "+money(L.prA.balance));
return null
}
function __fsh2393(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2394];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2396(L){
payPanelCancel();
return null
}
function __fsh2395(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2396];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handlePayAct=Object.create(null);
__T_handlePayAct["pay-method"]=function(Lup,act,el,id){return __fsh2360(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-add"]=function(Lup,act,el,id){return __fsh2362(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-add-custom"]=function(Lup,act,el,id){return __fsh2364(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-down"]=function(Lup,act,el,id){return __fsh2366(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-edit"]=function(Lup,act,el,id){return __fsh2368(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-edit-save"]=function(Lup,act,el,id){return __fsh2370(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-del"]=function(Lup,act,el,id){return __fsh2372(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-save"]=function(Lup,act,el,id){return __fsh2374(Lup,this,arguments,act,el,id)};
__T_handlePayAct["pay-gateway-save"]=function(Lup,act,el,id){return __fsh2376(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-recon-run"]=function(Lup,act,el,id){return __fsh2378(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-gateway-test"]=function(Lup,act,el,id){return __fsh2380(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-auth-submit"]=function(Lup,act,el,id){return __fsh2382(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-qr-create"]=function(Lup,act,el,id){return __fsh2384(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-query-now"]=function(Lup,act,el,id){return __fsh2386(Lup,this,arguments,act,el,id)};__T_handlePayAct["prepaid-acct-add"]=function(Lup,act,el,id){return __fsh2388(Lup,this,arguments,act,el,id)};__T_handlePayAct["prepaid-acct-refund"]=function(Lup,act,el,id){return __fsh2391(Lup,this,arguments,act,el,id)};
__T_handlePayAct["prepaid-acct-refund-do"]=function(Lup,act,el,id){return __fsh2393(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-panel-cancel"]=function(Lup,act,el,id){return __fsh2395(Lup,this,arguments,act,el,id)};__T_handlePayAct["pay-up"]=__T_handlePayAct["pay-down"];
function handlePayAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handlePayAct,L.act)?__T_handlePayAct[L.act]:__T_handlePayAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
