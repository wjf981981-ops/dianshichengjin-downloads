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
