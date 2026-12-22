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
