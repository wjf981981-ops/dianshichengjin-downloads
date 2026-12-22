/* split-deep2: modules/cashier/23-actions-d.js 第1992-2605行 (part 4/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：杂项运营模块动作（原 switch 内分支原样搬出） */
function __fsc3996(L){
bulkOpen(L.id);
return null
}
function __fsh3995(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3996];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3998(L){
bulkSel(L.id);
return null
}
function __fsh3997(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3998];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4000(L){
bulkDo();
return null
}
function __fsh3999(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4000];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4002(L){
clockGuardAckTz();
render();
toast("已确认使用当前时区，营业日按此时区算");
return null
}
function __fsh4001(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4002];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4004(L){
if(flushSave())toast("保存成功");else toast("保存失败：还没保存上，按横幅其他办法处理");
return null
}
function __fsh4003(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4004];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4006(L){
L._cd=(new Date());
download(S.store.name+"-本窗口未保存备份-"+L._cd.getFullYear()+String(L._cd.getMonth()+1).padStart(2,"0")
    +String(L._cd.getDate()).padStart(2,"0")+"-"+String(L._cd.getHours()).padStart(2,"0")
    +String(L._cd.getMinutes()).padStart(2,"0")+".json",
    JSON.stringify(backupPayload("conflict-window"),null,2),"application/json");
toast("本窗口备份已导出（不含会员），保存冲突还没解决");
return null
}
function __fsh4005(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4006];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4008(L){
if(!confirm("重新加载最新数据？本窗口还没保存的数据会丢，先导出本窗口备份更稳妥。"))return null
location.reload();
return null
}
function __fsh4007(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4008];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4010(L){
if(!confirm("强制覆盖保存？另一窗口保存的新数据会被本窗口盖掉。"))return null
_forceSaveOnce=true;
if(flushSave())toast("已强制覆盖保存");else toast("保存失败：强制覆盖也没保存上");
return null
}
function __fsh4009(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4010];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4012(L){
if(L.t){L.__up.un=(linkMembers(L.t).map(function(x){return x.name}).join("、"));
   releaseLinks(L.t);log("解除联台",L.t.name+" / "+L.__up.un);render();toast("已解除联台："+L.__up.un)}
return null
}
function __fsh4011(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4012];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4014(L){
L.pt=(tableById(L.id));
if(L.pt)resCompleteForTable(L.pt,null);
if(L.pt){L.pt.paidAt="";L.pt.status="free";L.pt.order=[];L.pt.people=0;L.pt.deposit=0;L.pt.memberId="";L.pt.memberOwners=[];L.pt.openedAt="";L.pt.openedAtISO="";L.pt.prebillAt="";L.pt.prebillSig="";L.pt.buffetCare=[];L.pt.buffetSvc=[];L.pt.buffetPatrol=[];L.pt.buffetRating=""}
if(L.pt&&selTableId===L.pt.id)selTableId="";
closeModal();
render();
toast((L.pt?L.pt.name+" ":"")+"已清台，空闲");
return null
}
function __fsh4013(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4014];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4016(L){
sentViewTable="";
render();
viewTop();
return null
}
function __fsh4015(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4016];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4018(L){
toast(invoiceChannelReady()
   ?"通道配置齐全，待服务商联调后真开具":"通道未接通：填服务商、接口地址、AppKey、密钥后联调");
return null
}
function __fsh4017(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4018];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4020(L){
creditRepayModal(L.id);
return null
}
function __fsh4019(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4020];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4022(L){
L._dueV=(($("#cr-due")||{}).value);
if(L._dueV){L.__up._db=((S.bills||[]).filter(function(x){return x.id===L.id})[0]);
   if(L.__up._db&&L.__up._db.creditDue!==L._dueV){L.__up._db.creditDue=L._dueV;save()}}
L._cr=(repayCredit(L.id,
   parseFloat(($("#cr-amt")||{}).value),($("#cr-method")||{}).value,
   L.el.getAttribute("data-key")||""));
if(!L._cr.ok){toast(L._cr.msg);return null}
closeModal();
render();
toast("挂账还款已落账 "+money(L._cr.rec.amount)+"（"+L._cr.rec.method+"）"
   +(L._cr.settled?"，已结清，额度释放":"，还欠 "+money(L._cr.owed)));
return null
}
function __fsh4021(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4022];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4024(L){
tpPreviewUpdate();
return null
}
function __fsh4023(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4024];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4026(L){
ensureDayClose();
S.settings.dayCloseShow=$("#dc-show").checked;
S.settings.dayCloseMode=$("#dc-mode").value==="auto"?"auto":"manual";
S.settings.dayCloseTime=$("#dc-time").value||"23:30";
S.settings.bizDayCutoff=$("#dc-cutoff").value||"00:00";
log("日结设置",(S.settings.dayCloseShow?"显示入口":"关闭显示")+" · "
    +(S.settings.dayCloseMode==="auto"?"自动日结 "+S.settings.dayCloseTime:"手动日结"));
save();
render();
L._dcWarn=((S.settings.dayCloseMode==="auto"
     &&bizMinOf(S.settings.dayCloseTime)>=0
     &&bizMinOf(S.settings.dayCloseTime)<720)
    ?"；提醒：自动日结时间较早，只会锁已结束且有账的营业日，不锁当日和空日":"");
toast("日结设置已保存："+(S.settings.dayCloseShow?"显示入口":"入口已关闭")+" · "
    +(S.settings.dayCloseMode==="auto"?"自动日结 "+S.settings.dayCloseTime:"手动日结")
    +L._dcWarn);
checkAutoDayClose();
return null
}
function __fsh4025(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4026];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4028(L){
ensureDelivery();
L._gv=(function(id){var e=$("#"+id);return e?e.value.trim():""});
L._gn=(function(id){return Math.max(0,parseFloat(L._gv(id))||0)});
S.delivery.self={on:$("#sd-on").checked,pickup:$("#sd-pickup").checked,
 preorder:$("#sd-preorder").checked,autoAccept:$("#sd-auto").checked,
 channel:L._gv("sd-channel"),provider:L._gv("sd-provider"),mode:L._gv("sd-mode"),
 rangeType:L._gv("sd-range-type"),area:L._gv("sd-area"),
 feeType:L._gv("sd-fee-type"),feeTier:L._gv("sd-fee-tier"),
 notice:L._gv("sd-notice"),seqPrefix:L._gv("sd-seq-prefix")||"WM",
 rejectMin:L._gn("sd-reject-min"),aheadMin:L._gn("sd-ahead-min"),
 printMode:L._gv("sd-print"),
 weekDays:$$(".sd-week").filter(function(c){return c.checked})
  .map(function(c){return c.value}),
 minAmt:L._gn("sd-min"),fee:L._gn("sd-fee"),freeAmt:L._gn("sd-free"),
 packFee:L._gn("sd-pack"),rangeKm:L._gn("sd-range"),
 hours:L._gv("sd-hours"),etaMin:L._gn("sd-eta")};
save();
render();
revealId("dlSelf");
toast("配送设置已保存");
return null
}
function __fsh4027(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4028];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4030(L){
impReadModalState();
impModal();
return null
}
function __fsh4029(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4030];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4032(L){
impReadModalState();
impApply();
return null
}
function __fsh4031(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4032];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4034(L){
ensureStockCfg();
L.whn=($("#wh-new").value.trim());
if(!L.whn){toast("填仓库名");return null}
if(S.warehouses.indexOf(L.whn)>=0){toast("已有这个仓库");return null}
S.warehouses.push(L.whn);
save();
render();
toast("仓库已新增："+L.whn);
return null
}
function __fsh4033(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4034];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4036(L){
ensureStockCfg();
L.whOld=(L.id);
if(S.warehouses.indexOf(L.whOld)<0){toast("仓库不存在");return null}
L.whNew=((prompt("仓库新名字",L.whOld)||"").trim());
if(!L.whNew||L.whNew===L.whOld)return null
if(S.warehouses.indexOf(L.whNew)>=0){toast("已有这个仓库");return null}
S.warehouses=S.warehouses.map(function(w){
    return w===L.whOld?L.whNew:w});
S.inventory.forEach(function(i){
    if(i.warehouse===L.whOld)i.warehouse=L.whNew;
    (i.batches||[]).forEach(function(b){
     if(b.wh===L.whOld)b.wh=L.whNew})});
(S.stockLedger||[]).concat(S.stockLedgerArchive||[])
    .forEach(function(x){if(x.wh===L.whOld)x.wh=L.whNew});
}
function __fsc4037(L){
(S.transfers||[]).forEach(function(t){
    if(t.from===L.whOld)t.from=L.whNew;
    if(t.to===L.whOld)t.to=L.whNew});
(S.inboundDocs||[]).forEach(function(d){
    if(d.warehouse===L.whOld)d.warehouse=L.whNew});
(S.purchaseOrders||[]).forEach(function(p){
    (p.acceptances||[]).forEach(function(a){
     if(a.wh===L.whOld)a.wh=L.whNew})});
log("仓库改名",L.whOld+" → "+L.whNew);
save();
render();
toast("仓库已改名："+L.whOld+" → "+L.whNew);
return null
}
function __fsh4035(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4036,__fsc4037];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4039(L){
ensureStockCfg();
L.whDel=(L.id);
if(S.warehouses.indexOf(L.whDel)<0){toast("仓库不存在");return null}
if(S.warehouses.length<=1){toast("至少保留一个仓库");return null}
L.whUsed=(S.inventory.filter(function(i){
    return invWhQty(i,L.whDel)>0}));
if(L.whUsed.length){
    toast(L.whDel+" 还有 "+L.whUsed.length+" 种原料库存（"
     +L.whUsed.slice(0,3).map(function(i){
       return i.name+" "+invWhQty(i,L.whDel)+i.unit}).join("、")
     +"），先调拨或出库清仓再删");return null}
if(!confirm("删除仓库「"+L.whDel+"」？空仓删除，历史流水保留原仓名。"))return null
S.warehouses=S.warehouses.filter(function(w){return w!==L.whDel});
L.whFallback=(S.warehouses[0]);
S.inventory.forEach(function(i){
    if(i.warehouse===L.whDel)i.warehouse=L.whFallback;
    (i.batches||[]).forEach(function(b){
     if(b.wh===L.whDel)b.wh=L.whFallback})});
(S.inboundDocs||[]).forEach(function(d){
    if(d.status!=="已过账"&&d.warehouse===L.whDel)
     d.warehouse=L.whFallback});
log("删除仓库",L.whDel);
save();
render();
toast("仓库已删除："+L.whDel);
return null
}
function __fsh4038(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4039];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4041(L){
ensureReserveCfg();
L.found=([]);
S.custFiles.forEach(function(c){
   var lab=custRiskLabel(c)[0];
   if(lab==="黑名单")L.found.push(c.name+" 黑名单（信用"+c.credit+"，爽约"+c.noShow+"）");
   else if(lab==="关注")L.found.push(c.name+" 关注（信用"+c.credit+"，取消"+c.cancelCount+"）")});
S.reservations.filter(function(r){return r.status==="待到店"}).forEach(function(r){
   var c=custByPhoneOrName(r.phone,r.name);
   if(c&&custRiskLabel(c)[0]==="黑名单"&&r.depositStatus!=="已收")
    L.found.push(r.name+" 黑名单待到店未收押金 "+r.date+" "+r.table);
   if(r.banquet&&r.banquet!=="散客"&&r.depositStatus!=="已收")
    L.found.push(r.name+" "+r.banquet+" 押金未收 "+r.date+" "+r.table);
   if(r.signUnit&&r.signStatus==="待结")
    L.found.push(r.signUnit+" 签单待结 "+money(r.estAmount))});
S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:"全店扫描",phone:"",
   type:"风控扫描",detail:L.found.length?L.found.join("；"):"无风险",
   action:L.found.length?"逐项处置：收押金/回访/对账":"继续保持"});
render();
toast(L.found.length?"风控扫描发现 "+L.found.length+" 项，已记入风控记录"
   :"风控扫描完成，无风险");
return null
}
function __fsh4040(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4041];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4043(L){
L.sg=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.sg)return null
L.sg.signStatus="已结清";
log("签单结清",L.sg.signUnit+" "+L.sg.name);
render();
toast(L.sg.signUnit+" 签单已结清");
return null
}
function __fsh4042(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4043];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4045(L){
ensureReserveCfg();
L.slotName=(L.el.getAttribute("data-v"));
L.bookedN=({});
S.reservations.filter(function(r){return r.status==="待到店"&&r.date===resDate})
   .forEach(function(r){L.bookedN[r.name]=1});
L.targets=(S.custFiles.filter(function(c){
   return (c.level==="高价值"||c.level==="重要")&&!L.bookedN[c.name]
    &&custRiskLabel(c)[0]!=="黑名单"}).slice(0,6));
L.targets.forEach(function(c){
   smsEnqueue({time:today()+" "+nowT(),phone:c.phone||"未留电话",name:c.name,
    text:c.name+"您好，"+resDate+" "+L.slotName+" "+(S.store.name||"本店")
     +"包间还有空位，为您优先留座，订座报手机号即可，恭候光临。",
    kind:"闲钟邀约",status:"已加入发送队列"});
   S.reserveTasks.unshift({id:uid("rt"),title:"闲钟邀约"+c.name+"（"+resDate+" "+L.slotName+"）",
    type:"闲钟邀约",cust:c.name,due:resDate,owner:c.owner,priority:"高",done:false});
   c.lastFollow=today()});
render();
toast(L.targets.length?"已邀约 "+L.targets.length+" 位老客 · "+L.slotName+" 闲钟"
   :"暂无可邀约老客");
return null
}
function __fsh4044(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4045];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4047(L){
joinMemberModal();
return null
}
function __fsh4046(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4047];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4049(L){
joinDone=null;
render();
return null
}
function __fsh4048(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4049];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4051(L){
L.jp=($("#join-phone").value.trim());L.jn=($("#join-name").value.trim());
if(!/^1\d{10}$/.test(L.jp)){toast("填 手机号");return null}
L.ex=(S.members.filter(function(m){return m.phone===L.jp})[0]);
if(L.ex){joinDone={m:L.ex,existing:true};render();return null}
ensureMemberCfg();
L.sc0=(memSchemeOn());
}
function __fsc4052(L){
L.nm=({id:uid("m"),name:L.jn||("顾客"+L.jp.slice(-4)),phone:L.jp,
    level:L.sc0&&L.sc0.level?L.sc0.level:memberLevelsSorted()[0].name,
    balance:0,totalSpent:0,points:0,
    cardNo:newCardNo(),cardStatus:"正常",
    birthday:($("#join-birthday")||{}).value||"",
    gender:($("#join-gender")||{}).value||"",
    note:(($("#join-note")||{}).value||"").trim(),
    cardFee:(memberLevelsSorted().filter(function(l){
     return l.name===(L.sc0&&L.sc0.level?L.sc0.level:memberLevelsSorted()[0].name)})[0]||{}).cardFee||0,
    source:"扫码办会员",joinedAt:today(),storeId:S.currentStoreId||"",
    coupon:null,coupons:[],tags:[],cards:[],cardType:"个人卡"});
S.members.unshift(L.nm);
}
function __fsc4053(L){
if(L.nm.cardFee>0)memberLedger(L.nm,"开卡费",L.nm.cardFee,0,"扫码办会员");
L.scGift=(memApplySchemeGift(L.nm,"扫码办会员"));
mpApplyOpenGift(L.nm);
L.openGift=(S.promos&&S.promos.filter(function(p){
    return p.type==="开卡礼"&&promoActiveNow(p)})[0]);
if(L.openGift)mktIssueCoupon(L.openGift,L.nm,"开卡礼");
log("扫码办会员",L.nm.name+" "+L.jp+" "+L.nm.cardNo);
announce("reserve","新会员 "+L.nm.name+" 扫码办会员成功");
joinDone={m:L.nm,existing:false};
render();
toast(L.scGift?"办会员成功，"+L.scGift.name+"赠送已自动到账":"办会员成功");
return null
}
function __fsh4050(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4051,__fsc4052,__fsc4053];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4055(L){
ensureMemberCfg();
L.asM=(memberById(($("#as-member")||{}).value));
if(!L.asM){toast("先选会员");return null}
if(L.asM.blacklist||L.asM.cardStatus==="注销"){toast("该会员黑名单/已注销，不能售卡");return null}
L.asKind=(($("#as-kind")||{}).value||"次卡");
L.asName=((($("#as-name")||{}).value||"").trim()||L.asKind);
L.asPrice=(parseFloat(($("#as-price")||{}).value)||0);
}
function __fsc4056(L){
L.asAmt=(parseFloat(($("#as-amount")||{}).value)||0);
L.asDisc=(parseFloat(($("#as-disc")||{}).value)||0);
L.asTh=(parseFloat(($("#as-th")||{}).value)||0);
L.asUses=(parseInt(($("#as-uses")||{}).value,10)||1);
L.asValid=(parseInt(($("#as-valid")||{}).value,10)||0);
L.asPay=(($("#as-pay")||{}).value||"微信");
}
function __fsc4057(L){
if((L.asKind==="礼品卡"||L.asKind==="储值卡")&&!(L.asAmt>0)){
    toast("填礼品卡/储值卡面额（要大于 0）");return null}
if(!(L.asPrice>0)){
    L.__up._asSig=(L.asM.id+"|"+L.asKind+"|"+L.asName+"|"+L.asAmt);
    if(window._asFreeSig!==L.__up._asSig||Date.now()-(window._asFreeAt||0)>8000){
     window._asFreeSig=L.__up._asSig;window._asFreeAt=Date.now();
     toast("售价 0 元是免费发卡，确认的话 8 秒内再点一次售卖发卡");return null}
    window._asFreeSig=""}
L.asV=(function(i){return (document.getElementById(i)||{}).value||""});
L.asN=(function(i){return parseFloat(L.asV(i))||0});
L.asSellStart=(L.asV("as-sellstart"));L.asSellEnd=(L.asV("as-sellend"));
if(L.asSellStart&&localToday()<L.asSellStart){toast("还没到售卖开始日期");return null}
}
function __fsc4058(L){
if(L.asSellEnd&&localToday()>L.asSellEnd){toast("已过售卖结束日期");return null}
L.asStock=(L.asN("as-stock"));
if(!S.assetStock)S.assetStock={};
L.asStockKey=(L.asKind+"|"+L.asName);
if(L.asStock>0){
    if(S.assetStock[L.asStockKey]==null)S.assetStock[L.asStockKey]=L.asStock;
    if(S.assetStock[L.asStockKey]<=0){toast("库存不足");return null}
    S.assetStock[L.asStockKey]--}
L.asDish=(dishById(L.asV("as-dish")));
L.asExtra=({dishId:L.asV("as-dish"),dishName:L.asDish?L.asDish.name:"",
    cat:L.asV("as-cat"),channels:L.asV("as-channels"),
    storeScope:L.asV("as-store")||"全部",
    timeFrom:L.asV("as-tfrom"),timeTo:L.asV("as-tto"),weekdays:L.asV("as-wd").trim(),
    dailyLimit:L.asN("as-dailylimit"),transferable:L.asV("as-transfer")==="1",
    refundRule:L.asV("as-refund")||"proportional",stock:L.asStock,
    sellStart:L.asSellStart,sellEnd:L.asSellEnd,
    renewPrice:L.asN("as-renewprice"),remindDays:L.asN("as-reminddays"),
    color:L.asV("as-color")||"#a97c3f",
    cycle:L.asV("as-cycle"),cycleUses:L.asN("as-cycleuses")});
}
function __fsc4059(L){
if(L.asKind==="礼品卡"||L.asKind==="储值卡"){
    L.asM.balance=Math.round((L.asM.balance+L.asAmt)*100)/100;
    /* 赠送余额只计面额超出售价的部分，售价部分是本金 */
    L.asM.giftBalance=Math.round(((L.asM.giftBalance||0)
     +Math.max(0,L.asAmt-L.asPrice))*100)/100;
    memberLedger(L.asM,"礼品卡",L.asAmt,0,"售卖礼品卡 售价"+L.asPrice+" "+L.asPay)}
   else if(L.asKind==="券包"){
    for(L.ai=(0);L.ai<L.asUses;L.ai++)
     issueCouponTo(L.asM,{name:L.asName+" 满"+L.asTh+"减"+L.asAmt,
      amount:L.asAmt,threshold:L.asTh},"券包");
    memberLedger(L.asM,"券包",0,0,"售卖券包 "+L.asUses+"张 售价"+L.asPrice+" "+L.asPay)}
   else{
    L.asM.cards=L.asM.cards||[];
    L.asM.cards.push(Object.assign({id:uid("card"),kind:L.asKind,name:L.asName,
     amount:L.asAmt,threshold:L.asTh,discount:L.asDisc,
     usesLeft:L.asExtra.cycleUses>0?L.asExtra.cycleUses:L.asUses,
     totalUses:L.asUses,validDays:L.asValid,
     expireAt:L.asValid?addDaysStr(today(),L.asValid):"",status:"正常",
     price:L.asPrice,method:L.asPay,createdAt:today()},L.asExtra));
    memberLedger(L.asM,"权益卡",0,0,"售卖"+L.asKind+" "+L.asName+" 售价"+L.asPrice+" "+L.asPay)}
log("会员资产售卖",L.asM.name+" "+L.asKind+" 售价"+L.asPrice);
render();
revealId("memberAssets");
toast(L.asM.name+" 已办理"+L.asKind+"「"+L.asName+"」售价 "+money(L.asPrice));
return null
}
function __fsh4054(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4055,__fsc4056,__fsc4057,__fsc4058,__fsc4059];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4061(L){
impTplRead();
save();
render();
toast("导入模板设置已保存");
return null
}
function __fsh4060(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4061];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4063(L){
L.itt=(impTplRead());
L.ii=(L.itt.order.indexOf(L.id));L.jj=(L.act==="imp-tpl-up"?L.ii-1:L.ii+1);
if(L.ii>=0&&L.jj>=0&&L.jj<L.itt.order.length){
    L.__up.tmp=(L.itt.order[L.ii]);L.itt.order[L.ii]=L.itt.order[L.jj];L.itt.order[L.jj]=L.__up.tmp}
save();
render();
L.ie=(document.getElementById("memberImportExport"));
if(L.ie)L.ie.scrollIntoView({behavior:"smooth",block:"start"});
return null
}
function __fsh4062(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4063];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4065(L){
L.cu1=(ensureCleanup());
L.cu1.enabled=$("#cl-enabled").checked;
L.cu1.keepDays=parseInt($("#cl-days").value,10)||30;
save();
render();
toast(L.cu1.enabled?"自动清理已开，保留 "+L.cu1.keepDays+" 天":"自动清理已关");
return null
}
function __fsh4064(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4065];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4067(L){
L.ec1=(ensureExpiryCfg());
L.ec1.remind30=$("#ec-remind30").checked;
L.ec1.remind7=$("#ec-remind7").checked;
L.ec1.remind1=$("#ec-remind1").checked;
L.ec1.autoDisable=$("#ec-auto").checked;
L.ec1.graceDays=parseInt($("#ec-grace").value,10)||0;
L._ecs=(currentStore());
if(L._ecs&&(L._ecs.license||L._ecs.licRequired))L.ec1.autoDisable=true;
S.storeAccounts.forEach(function(x){x.remindLoggedFor=""});
log("到期设置","提醒"+[L.ec1.remind30?"30天":"",L.ec1.remind7?"7天":"",
     L.ec1.remind1?"1天":""].filter(Boolean).join("/")
    +" 自动停用"+(L.ec1.autoDisable?"开":"关")+" 宽限"+L.ec1.graceDays+"天");
save();
render();
toast(L.ec1.autoDisable
     ?"已保存：到期"+(L.ec1.graceDays?"宽限 "+L.ec1.graceDays+" 天后":"次日")+"自动停用"
     :"已保存：到期只提醒，不自动停用");
return null
}
function __fsh4066(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4067];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4069(L){
L.cu2=(ensureCleanup());
L.cu2.keepDays=parseInt(($("#cl-days")||{}).value,10)||L.cu2.keepDays||30;
runCleanup(true);
return null
}
function __fsh4068(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4069];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMiscOpsAct=Object.create(null);
__T_handleMiscOpsAct["bulk-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3995(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["bulk-sel"]=function(Lup,act,el,id,ctx,t,e){return __fsh3997(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["bulk-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3999(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["clock-guard-ack"]=function(Lup,act,el,id,ctx,t,e){return __fsh4001(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["save-conflict-retry"]=function(Lup,act,el,id,ctx,t,e){return __fsh4003(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["save-conflict-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh4005(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["save-conflict-reload"]=function(Lup,act,el,id,ctx,t,e){return __fsh4007(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["save-conflict-force"]=function(Lup,act,el,id,ctx,t,e){return __fsh4009(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMiscOpsAct["unlink"]=function(Lup,act,el,id,ctx,t,e){return __fsh4011(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["paid-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh4013(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["sent-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4015(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["invoice-channel-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh4017(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["credit-repay"]=function(Lup,act,el,id,ctx,t,e){return __fsh4019(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["credit-repay-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh4021(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["tp-preview"]=function(Lup,act,el,id,ctx,t,e){return __fsh4023(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["dayclose-settings-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4025(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMiscOpsAct["self-delivery-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4027(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-refresh"]=function(Lup,act,el,id,ctx,t,e){return __fsh4029(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh4031(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["warehouse-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4033(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["warehouse-rename"]=function(Lup,act,el,id,ctx,t,e){return __fsh4035(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["warehouse-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh4038(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["risk-scan"]=function(Lup,act,el,id,ctx,t,e){return __fsh4040(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["sign-settle"]=function(Lup,act,el,id,ctx,t,e){return __fsh4042(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMiscOpsAct["idle-invite"]=function(Lup,act,el,id,ctx,t,e){return __fsh4044(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["join-fab"]=function(Lup,act,el,id,ctx,t,e){return __fsh4046(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["join-again"]=function(Lup,act,el,id,ctx,t,e){return __fsh4048(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["join-submit"]=function(Lup,act,el,id,ctx,t,e){return __fsh4050(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["asset-sell"]=function(Lup,act,el,id,ctx,t,e){return __fsh4054(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-tpl-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4060(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-tpl-down"]=function(Lup,act,el,id,ctx,t,e){return __fsh4062(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["cleanup-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4064(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMiscOpsAct["expiry-cfg-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh4066(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["cleanup-now"]=function(Lup,act,el,id,ctx,t,e){return __fsh4068(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMiscOpsAct["imp-tpl-up"]=__T_handleMiscOpsAct["imp-tpl-down"];
function handleMiscOpsAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleMiscOpsAct,L.act)?__T_handleMiscOpsAct[L.act]:__T_handleMiscOpsAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：会员卡等级模块动作（原 switch 内分支原样搬出） */
function __fsc3919(L){
ensureMemberCfg();
L.names=({});L.bad=("");
S.memberLevels.forEach(function(l){
    var nm=($("#lv-name-"+l.id)||{}).value;nm=(nm||"").trim();
    if(!nm)L.bad="等级名不能为空";else if(L.names[nm])L.bad="等级名重复："+nm;
    L.names[nm]=1});
if(L.bad){toast(L.bad);return null}
}
function __fsc3920(L){
S.memberLevels.forEach(function(l){
    var nm=$("#lv-name-"+l.id).value.trim();
    if(nm!==l.name){S.members.forEach(function(m){if(m.level===l.name)m.level=nm});
     S.memberPromos.forEach(function(p){if(p.level===l.name)p.level=nm});l.name=nm}
    l.threshold=Math.max(0,parseFloat($("#lv-th-"+l.id).value)||0);
    l.discount=Math.min(100,Math.max(10,Math.round((parseFloat($("#lv-disc-"+l.id).value)||10)*10)));
    l.pointsRate=Math.max(0,parseFloat($("#lv-rate-"+l.id).value)||0);
    l.cardFee=Math.max(0,parseFloat(($("#lv-cardfee-"+l.id)||{}).value)||0);
    l.perk=""});
S.memberRules.autoUpgrade=$("#lv-auto").checked;
S.memberRules.priceMode=$("#lv-price-mode").value;
S.memberRules.pointsExchange=Math.max(1,parseInt($("#lv-pts-ex").value,10)||100);
S.memberRules.pointsExchangeAmt=Math.max(0,parseFloat($("#lv-pts-amt").value)||0);
if($("#lv-downgrade"))S.memberRules.downgradeMode=$("#lv-downgrade").value;
}
function __fsc3921(L){
if($("#lv-valid-days"))S.memberRules.levelValidDays=
    Math.max(0,parseInt($("#lv-valid-days").value,10)||0);
if($("#lv-keep-days"))S.memberRules.keepDays=
    Math.max(0,parseInt($("#lv-keep-days").value,10)||0);
log("会员等级设置",S.memberLevels.map(function(l){return l.name}).join("/"));
render();
toast("会员等级已保存");
return null
}
function __fsh3918(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3919,__fsc3920,__fsc3921];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3923(L){
ensureMemberCfg();
L.ln=($("#nl-name").value.trim());
if(!L.ln){toast("填等级名");L.__up._nln=($("#nl-name"));if(L.__up._nln)L.__up._nln.focus();return null}
if(S.memberLevels.some(function(l){return l.name===L.ln})){toast("已有这个等级");return null}
S.memberLevels.push({id:uid("lv"),name:L.ln,
    threshold:Math.max(0,parseFloat($("#nl-th").value)||0),
    discount:Math.min(100,Math.max(10,Math.round((parseFloat($("#nl-disc").value)||10)*10))),
    pointsRate:Math.max(0,parseFloat($("#nl-rate").value)||1),
    cardFee:Math.max(0,parseFloat(($("#nl-cardfee")||{}).value)||0),
    perk:""});
render();
revealId("memberLevels");
["nl-name","nl-th","nl-disc","nl-rate","nl-cardfee"].forEach(function(i){
    var e=document.getElementById(i);if(e)e.value=""});
toast("已新增等级 "+L.ln);
return null
}
function __fsh3922(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3923];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3925(L){
ensureMemberCfg();
if(S.memberLevels.length<=1){toast("至少保留一个等级");return null}
L.dl=(S.memberLevels.filter(function(l){return l.id===L.id})[0]);
L.dn=(S.members.filter(function(m){return m.level===L.dl.name}).length);
if(L.dn){toast(L.dl.name+"还有 "+L.dn+" 位会员");return null}
S.memberLevels=S.memberLevels.filter(function(l){return l.id!==L.id});
render();
toast("已删除等级 "+L.dl.name);
return null
}
function __fsh3924(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3925];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3927(L){
showModal("<h2>按累计消费重算全部会员等级？</h2>"
    +"<p>每位会员按累计消费落到对应等级，可能升级也可能降级。手动送的等级会被覆盖。</p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="level-apply-all-do">确认重算</button></div>');
return null
}
function __fsh3926(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3927];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3929(L){
ensureMemberCfg();
L.changed=(0);
S.members.forEach(function(m){var lv=memberLevelsSorted(),best=lv[0];
    lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
    if(best.name!==m.level){memberLedger(m,"等级重算",0,0,m.level+" → "+best.name);
     m.level=best.name;L.changed++}});
closeModal();
render();
toast("等级重算完成，"+L.changed+" 位会员等级有变化");
return null
}
function __fsh3928(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3929];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3931(L){
L.bap=(memberById(L.id));
if(!L.bap)return null
baMemberId=L.id;
L.baq2=($("#ba-q"));
if(L.baq2)L.baq2.value="";
L.bal2=($("#ba-pick-list"));
if(L.bal2)L.bal2.innerHTML="";
L.bac=(document.querySelector(".modal .ba-cur"));
if(L.bac)L.bac.innerHTML='<span>'+esc(L.bap.name)+' · 当前储值余额</span><b>'
    +money(L.bap.balance)+"</b><span>"+esc(L.bap.level)+" · "+esc(maskPhone(L.bap.phone))
    +" · 卡号 "+esc(L.bap.cardNo||"")+"</span>";
$$(".modal .foot button[data-id]").forEach(function(b){
    b.setAttribute("data-id",L.id)});
L.bat=($("#ba-target"));
if(L.bat)L.bat.value=L.bap.balance;
L.barl=($("#ba-refund-ledger"));
if(L.barl)L.barl.innerHTML=baRefundOptionsHtml(L.bap);
baRefresh();
return null
}
function __fsh3930(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3931];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3933(L){
baMode=L.el.getAttribute("data-v");
L.seg=(L.el.parentNode);
if(L.seg)Array.prototype.forEach.call(L.seg.children,function(b){
    b.classList.toggle("on",b===L.el)});
$("#ba-delta-f").style.display=baMode==="delta"?"":"none";
$("#ba-target-f").style.display=baMode==="target"?"":"none";
baRefresh();
return null
}
function __fsh3932(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3933];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3935(L){
baMode="delta";
L.seg2=(document.querySelector(".ba-seg"));
if(L.seg2)Array.prototype.forEach.call(L.seg2.children,function(b,i){
    b.classList.toggle("on",i===0)});
$("#ba-delta-f").style.display="";
$("#ba-target-f").style.display="none";
$("#ba-amt").value=L.el.getAttribute("data-v");
baRefresh();
return null
}
function __fsh3934(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3935];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3937(L){
baMode="target";
L.seg3=(document.querySelector(".ba-seg"));
if(L.seg3)Array.prototype.forEach.call(L.seg3.children,function(b,i){
    b.classList.toggle("on",i===1)});
$("#ba-delta-f").style.display="none";
$("#ba-target-f").style.display="";
$("#ba-target").value=0;
baRefresh();
return null
}
function __fsh3936(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3937];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3939(L){
$("#ba-note").value=L.el.getAttribute("data-v");
return null
}
function __fsh3938(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3939];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3941(L){
L.mbc=(memberById(L.id));
if(!L.mbc)return null
L._by=(new Date().getFullYear());
if((L.mbc.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
     &&String(c.issuedAt||"").slice(0,4)===String(L._by)})){
    render();revealId("memberBirthday");
    toast(L.mbc.name+" 今年生日券已发过，不重复发");return null}
issueCouponTo(L.mbc,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");
render();
revealId("memberBirthday");
toast("已给 "+L.mbc.name+" 发生日券满100减20");
return null
}
function __fsh3940(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3943(L){
L._bd=(($("#bday-date")||{}).value);
if(!L._bd){toast("先选生日日期");return null}
window._bdayDate=L._bd;
render();
revealId("memberBirthday");
toast(L._bd+" 生日会员 "+birthdayMembersOn(L._bd).length+" 人");
return null
}
function __fsh3942(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3943];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3945(L){
window._bdayDate=localToday();
render();
revealId("memberBirthday");
return null
}
function __fsh3944(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3945];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3947(L){
L._qd=(birthdayQueryDate());L._bl=(birthdayMembersOn(L._qd));
if(!L._bl.length){toast(L._qd+" 没有生日会员，不导出空表");return null}
csvDownload("生日会员-"+L._qd+".csv",[["姓名","等级","手机号","卡号","生日","余额","积分"]]
    .concat(L._bl.map(function(m){return[m.name,m.level,m.phone,m.cardNo||"",
     String(m.birthday||"").slice(-5),m.balance,m.points]})));
toast("生日会员已导出 "+L._bl.length+" 人");
return null
}
function __fsh3946(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3947];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3949(L){
L._qd2=(birthdayQueryDate());L._bl2=(birthdayMembersOn(L._qd2));
if(!L._bl2.length){toast(L._qd2+" 没有生日会员，不打印空单");return null}
enqueuePrint("生日会员","生日会员 "+L._qd2+" 共"+L._bl2.length+"人\n"
    +L._bl2.map(function(m){return m.name+" "+m.level+" "+m.phone
     +" 生日"+String(m.birthday||"").slice(-5)}).join("\n"),
    "前台","",{ticketType:"report"});
toast("生日会员已送打印 "+L._bl2.length+" 人");
return null
}
function __fsh3948(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3949];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3951(L){
ensureMemberCfg();
L.bsoon=(birthdayMembersOn(birthdayQueryDate()));
if(!L.bsoon.length){toast(birthdayQueryDate()+" 没有生日会员");return null}
L._by2=(String(new Date().getFullYear()));L._bNew=(0);L._bSkip=(0);
L.bsoon.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
      &&String(c.issuedAt||"").slice(0,4)===L._by2})){L._bSkip++;return}
    issueCouponTo(m,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");L._bNew++});
render();
revealId("memberBirthday");
toast("生日券新发 "+L._bNew+" 人"+(L._bSkip?"，已发过跳过 "+L._bSkip+" 人":""));
return null
}
function __fsh3950(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3951];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3953(L){
ensureMemberCfg();
L.bsoon2=(birthdayMembersOn(birthdayQueryDate()));
if(!L.bsoon2.length){toast(birthdayQueryDate()+" 没有生日会员");return null}
L.bs=(sendMemberSms(L.bsoon2,
    "{姓名} {店名} 生日券已到账，报手机号使用","生日祝福"));
render();
revealId("memberBirthday");
toast(L.bs?"生日短信已进入发送队列 "+L.bs+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");
return null
}
function __fsh3952(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3953];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3955(L){
ensureReserveCfg();
L.ivCust=($("#iv-cust").value.trim());
if(!L.ivCust){toast("填受邀客人");return null}
lastInvite={cust:L.ivCust,event:$("#iv-event").value,date:$("#iv-date").value||resDate,
   time:$("#iv-time").value||"18:30",table:$("#iv-table").value,
   by:$("#iv-by").value.trim()||"店长"};
S.inviteLogs.unshift({id:uid("iv"),cust:L.ivCust,event:lastInvite.event,
   date:lastInvite.date,time:lastInvite.time,table:lastInvite.table,
   template:lastInvite.event,status:"已生成",by:lastInvite.by});
render();
toast(L.ivCust+" "+lastInvite.event+"邀请函已生成");
return null
}
function __fsh3954(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3955];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3957(L){
L.ivTx=($("#iv-text"));
if(!L.ivTx)return null
L.ivTx.select();
if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(L.ivTx.value).then(function(){toast("邀请函文字已复制，可粘贴发微信")},
    function(){toast("已选中邀请函文字，长按复制")});
  else toast("已选中邀请函文字，长按复制");
return null
}
function __fsh3956(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3957];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3959(L){
if(!lastInvite)return null
L.ivt2=(inviteTextOf(lastInvite));
download(lastInvite.cust+"-"+lastInvite.event+"邀请函.txt",
   L.ivt2.title+"\n\n"+L.ivt2.body,"text/plain;charset=utf-8");
toast("邀请函已下载");
return null
}
function __fsh3958(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3959];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3961(L){
if(!lastInvite)return null
L.ivc=(custByPhoneOrName("",lastInvite.cust));
smsEnqueue({time:today()+" "+nowT(),
   phone:L.ivc?L.ivc.phone:"未留电话",name:lastInvite.cust,
   text:lastInvite.cust+"您好，诚邀您参加 "+lastInvite.date+" "+lastInvite.time
    +" "+lastInvite.event+"（"+lastInvite.table+"），邀请函已生成，恭候光临。",
   kind:"邀请函",status:"已加入发送队列"});
L.lastLog=(S.inviteLogs[0]);
if(L.lastLog)L.lastLog.status="已发送";
render();
toast("邀请函短信已加入队列");
return null
}
function __fsh3960(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3961];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3963(L){
window._ptsRuleOpen=!window._ptsRuleOpen;
render();
revealId("memberPacks");
return null
}
function __fsh3962(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3963];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3965(L){
ensureMemberCfg();
S.memberRules.pointsValidDays=parseInt(($("#mr-points-days")||{}).value,10)||0;
S.memberRules.pointsWarnDays=parseInt(($("#mr-points-warn")||{}).value,10)||0;
S.memberRules.ptsExMin=Math.max(0,parseInt(($("#mr-pts-min")||{}).value,10)||0);
S.memberRules.ptsExDailyTimes=Math.max(0,parseInt(($("#mr-pts-dtimes")||{}).value,10)||0);
S.memberRules.ptsExDailyPoints=Math.max(0,parseInt(($("#mr-pts-dpoints")||{}).value,10)||0);
S.memberRules.ptsDishPerYuan=Math.max(1,parseInt(($("#mr-pts-dishrate")||{}).value,10)||10);
}
function __fsc3966(L){
S.memberRules.ptsExBalance=!!($("#mr-pts-balance")||{}).checked;
S.memberRules.ptsExCoupon=!!($("#mr-pts-coupon")||{}).checked;
S.memberRules.ptsExDish=!!($("#mr-pts-dish")||{}).checked;
S.memberRules.ptsExGift=!!($("#mr-pts-gift")||{}).checked;
}
function __fsc3967(L){
(S.pointsGifts||[]).forEach(function(g){
    var gv=function(k){return ($("#pg-"+k+"-"+g.id)||{}).value};
    g.on=!!($("#pg-on-"+g.id)||{}).checked;
    g.name=(gv("name")||g.name).trim()||g.name;
    g.points=Math.max(1,parseInt(gv("points"),10)||g.points||1);
    g.cash=Math.max(0,parseFloat(gv("cash"))||0);
    g.stock=Math.max(0,parseInt(gv("stock"),10)||0);
    g.perLimit=Math.max(0,parseInt(gv("limit"),10)||0)});
render();
flushSave();
toast("积分规则已保存");
return null
}
function __fsh3964(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3965,__fsc3966,__fsc3967];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3969(L){
ensureMemberCfg();
S.pointsGifts.push({id:uid("pg"),name:"新礼品",points:200,cash:0,stock:10,perLimit:1,on:true});
render();
revealId("memberPacks");
toast("礼品已新建，填好点保存积分规则");
return null
}
function __fsh3968(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3969];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3971(L){
ensureMemberCfg();
S.pointsGifts=S.pointsGifts.filter(function(g){return g.id!==L.id});
render();
revealId("memberPacks");
toast("礼品已删除");
return null
}
function __fsh3970(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3971];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3973(L){
ensureMemberCfg();
memPointsExpireCheck(true);
revealId("memberPacks");
return null
}
function __fsh3972(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3973];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3975(L){
if(!memCardUsable(L.cuC)){
      toast(L.cuC.status==="冻结"?"这张卡已冻结，不能核销"
       :L.cuC.status==="注销"?"这张卡已注销，不能核销"
       :L.cuC.status==="已退款"?"这张卡已退款，不能核销"
       :(L.cuC.expireAt&&localToday()>L.cuC.expireAt)?"这张卡已过期，不能核销"
       :"这张卡次数已用完");render();return null}
if(L.cuC.storeScope&&L.cuC.storeScope!=="全部"
        &&L.cuC.storeScope!==S.currentStoreId){
      toast("这张卡仅限指定门店使用，本店不能核销");render();return null}
if(L.cuC.dailyLimit>0&&L.cuC.dailyUsed
      &&L.cuC.dailyUsed.date===localToday()&&L.cuC.dailyUsed.n>=L.cuC.dailyLimit){
      toast("今日已达限用次数");render();return null}
if(cardRecordUse(L.cuC)){
      memberLedger(L.cuM,"权益卡核销",0,0,(L.cuC.kind||"")+" "+L.cuC.name+" 核销 剩余"+L.cuC.usesLeft);
      toast(L.cuM.name+" 已核销一次，剩余 "+L.cuC.usesLeft+" 次")}
     else toast("这张卡次数已用完")
}
function __fsc3979(L){
ensureMemberCfg();
L.cuM=(memberById(L.id));L.cuC=(L.cuM&&(L.cuM.cards||[]).filter(function(c){
    return c.id===L.el.getAttribute("data-card")})[0]);
if(L.cuM&&L.cuC){var __fshs3977=[__fsc3975],__fso3976=null;for(var __fsi3978=0;__fsi3978<__fshs3977.length;__fsi3978++){__fso3976=__fshs3977[__fsi3978](L);if(__fso3976)break}if(__fso3976){if(__fso3976.__r)return __fso3976;}}
render();
return null
}
function __fsh3974(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3979];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3981(L){
ensureMemberCfg();
L.ctM=(memberById(L.id));L.ctC=(L.ctM&&(L.ctM.cards||[]).filter(function(c){
    return c.id===L.el.getAttribute("data-card")})[0]);
if(L.ctC)L.ctC.status=L.ctC.status==="冻结"?"正常":"冻结";
render();
toast("卡状态已更新");
return null
}
function __fsh3980(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3981];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3983(L){
ensureMemberCfg();
L.cdM=(memberById(L.id));
if(L.cdM)L.cdM.cards=(L.cdM.cards||[]).filter(function(c){
    return c.id!==L.el.getAttribute("data-card")});
render();
toast("卡已退卡删除");
return null
}
function __fsh3982(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3983];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3985(L){
ensureMemberCfg();
L.tfM=(memberById(L.id));L.tfC=(L.tfM&&(L.tfM.cards||[]).filter(function(c){
     return c.id===L.el.getAttribute("data-card")})[0]);
if(!L.tfC)return null
if(!L.tfC.transferable){toast("这张卡不可转赠");return null}
showModal("<h2>转赠 "+esc(L.tfC.name)+"</h2>"
    +'<label class="f"><span>转给会员</span><select id="card-tf-member">'
    +S.members.filter(function(m){return m.id!==L.tfM.id}).map(function(m){
      return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))
       +"</option>"}).join("")+"</select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="card-transfer-do" data-id="'+L.tfM.id
    +'" data-card="'+L.tfC.id+'">确认转赠</button></div>');
return null
}
function __fsh3984(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3985];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3987(L){
ensureMemberCfg();
L.tdM=(memberById(L.id));L.tdTo=(memberById(($("#card-tf-member")||{}).value));
L.tdC=(L.tdM&&(L.tdM.cards||[]).filter(function(c){
     return c.id===L.el.getAttribute("data-card")})[0]);
if(L.tdM&&L.tdTo&&L.tdC&&L.tdC.transferable){
    L.tdM.cards=L.tdM.cards.filter(function(c){return c.id!==L.tdC.id});
    L.tdTo.cards=L.tdTo.cards||[];L.tdTo.cards.push(L.tdC);
    memberLedger(L.tdM,"权益卡转赠",0,0,L.tdC.name+" 转给 "+L.tdTo.name);
    memberLedger(L.tdTo,"权益卡转入",0,0,L.tdC.name+" 来自 "+L.tdM.name);
    closeModal();render();flushSave();
    toast("已转赠给 "+L.tdTo.name)}
return null
}
function __fsh3986(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3987];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3989(L){
ensureMemberCfg();
L.rfM=(memberById(L.id));L.rfC=(L.rfM&&(L.rfM.cards||[]).filter(function(c){
     return c.id===L.el.getAttribute("data-card")})[0]);
if(!L.rfM||!L.rfC)return null
if(L.rfC.status==="已退款"){toast("这张卡已退款，不能重复退款");return null}
if(L.rfC.status==="注销"){toast("这张卡已注销，不能退款");return null}
if(L.rfC.refundRule==="none"){toast("这张卡不可退款");return null}
L.rfAmt=(0);
}
function __fsc3990(L){
if(L.rfC.refundRule==="full"){
    if((L.rfC.usesLeft||0)<(L.rfC.totalUses||L.rfC.usesLeft||0)){
     toast("已使用过，不能全额退");return null}
    L.rfAmt=L.rfC.price||0}
   else L.rfAmt=(L.rfC.totalUses>0)
    ?Math.round((L.rfC.price||0)*(L.rfC.usesLeft||0)/L.rfC.totalUses*100)/100
    :(L.rfC.price||0);
if(!(L.rfAmt>0)){toast("这张卡剩余可退金额为0，不能退款");return null}
L.rfC.status="已退款";
L.rfC.usesLeft=0;
L.rfM.balance=Math.round((L.rfM.balance+L.rfAmt)*100)/100;
memberLedger(L.rfM,"权益卡退款",L.rfAmt,0,L.rfC.name+" 退到余额");
render();
flushSave();
toast("已退款 "+L.rfAmt+" 到余额");
return null
}
function __fsh3988(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3989,__fsc3990];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3992(L){
ensureMemberCfg();
L.rnM=(memberById(L.id));L.rnC=(L.rnM&&(L.rnM.cards||[]).filter(function(c){
     return c.id===L.el.getAttribute("data-card")})[0]);
if(!L.rnM||!L.rnC)return null
L.rnPrice=(L.rnC.renewPrice>0?L.rnC.renewPrice:(L.rnC.price||0));
L.rnC.expireAt=addDaysStr(L.rnC.expireAt&&L.rnC.expireAt>today()
     ?L.rnC.expireAt:today(),L.rnC.validDays||180);
L.rnC.usesLeft=(L.rnC.usesLeft||0)+(L.rnC.totalUses||0);
if(L.rnC.status==="已退款")L.rnC.status="正常";
memberLedger(L.rnM,"权益卡续卡",0,0,L.rnC.name+" 续卡价 "+L.rnPrice
    +" 有效期至 "+L.rnC.expireAt);
render();
flushSave();
toast("续卡成功，有效期至 "+L.rnC.expireAt);
return null
}
function __fsh3991(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3992];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3994(L){
ensureMemberCfg();
L.lvChanged=(0);
S.members.forEach(function(m){
    var before=m.level;applyAutoLevel(m);
    if(m.level!==before)L.lvChanged++});
render();
revealId("memberLevels");
L._lvWhy=("（降级方式："+({keep:"保级",expire:"到期降级"}[S.memberRules.downgradeMode]||"按累计消费")
    +"，自动升级"+(S.memberRules.autoUpgrade===false?"关":"开")+"）");
toast(L.lvChanged?("升降级检查完成，"+L.lvChanged+" 位会员等级变动")
    :"升降级检查完成，等级无变动"+L._lvWhy);
return null
}
function __fsh3993(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3994];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCardLevelAct=Object.create(null);
__T_handleCardLevelAct["level-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3918(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3922(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3924(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-apply-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3926(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-apply-all-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3928(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["ba-pick-member"]=function(Lup,act,el,id,ctx,t,e){return __fsh3930(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["ba-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh3932(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["ba-quick"]=function(Lup,act,el,id,ctx,t,e){return __fsh3934(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCardLevelAct["ba-zero"]=function(Lup,act,el,id,ctx,t,e){return __fsh3936(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["ba-reason"]=function(Lup,act,el,id,ctx,t,e){return __fsh3938(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-coupon"]=function(Lup,act,el,id,ctx,t,e){return __fsh3940(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-search"]=function(Lup,act,el,id,ctx,t,e){return __fsh3942(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-today"]=function(Lup,act,el,id,ctx,t,e){return __fsh3944(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3946(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3948(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["birthday-coupon-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3950(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCardLevelAct["birthday-sms-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh3952(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["invite-create"]=function(Lup,act,el,id,ctx,t,e){return __fsh3954(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["invite-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh3956(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["invite-download"]=function(Lup,act,el,id,ctx,t,e){return __fsh3958(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["invite-sms"]=function(Lup,act,el,id,ctx,t,e){return __fsh3960(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["points-rule-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3962(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["points-rule-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3964(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["points-gift-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3968(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCardLevelAct["points-gift-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3970(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["points-expire-clean"]=function(Lup,act,el,id,ctx,t,e){return __fsh3972(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-use"]=function(Lup,act,el,id,ctx,t,e){return __fsh3974(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3980(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3982(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-transfer"]=function(Lup,act,el,id,ctx,t,e){return __fsh3984(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-transfer-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3986(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["card-refund"]=function(Lup,act,el,id,ctx,t,e){return __fsh3988(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCardLevelAct["card-renew"]=function(Lup,act,el,id,ctx,t,e){return __fsh3991(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCardLevelAct["level-downgrade-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh3993(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleCardLevelAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCardLevelAct,L.act)?__T_handleCardLevelAct[L.act]:__T_handleCardLevelAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
