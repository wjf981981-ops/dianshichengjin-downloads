function __fsc2247(L){
L._rv=(L.el.getAttribute("data-v"));
if(typeof reserveAccess==="function"&&!reserveAccess()&&L._rv!=="resCal"&&L._rv!=="resMap"){
    toast("预订是收费模块，先试用或解锁");return null}
window._resSel=L._rv;
render();
L._rt=(document.getElementById(L._rv));
if(L._rt)L._rt.scrollIntoView({block:"start"});else viewTop();
return null
}
function __fsh2246(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2247];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2249(L){
resStatusF=L.el.getAttribute("data-v");
render();
return null
}
function __fsh2248(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2249];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2251(L){
resAllDates=!resAllDates;
render();
return null
}
function __fsh2250(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2251];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2253(L){
resRep.range=L.el.getAttribute("data-v");
render();
L.rrEl=(document.getElementById("resReport"));
if(L.rrEl)L.rrEl.scrollIntoView({block:"start"});
return null
}
function __fsh2252(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2253];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2255(L){
resRep.from=$("#rr-from").value;
resRep.to=$("#rr-to").value;
resRep.status=$("#rr-status").value;
resRep.banquet=$("#rr-banquet").value;
resRep.source=$("#rr-source").value;
resRep.sales=$("#rr-sales").value;
if(resRep.from&&resRep.to)resRep.range="custom";
render();
L.rqEl=(document.getElementById("resReport"));
if(L.rqEl)L.rqEl.scrollIntoView({block:"start"});
toast("预订报表已查询："+resRepData().list.length+" 单");
return null
}
function __fsh2254(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2255];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2257(L){
resRep={range:"month",from:"",to:"",status:"全部",banquet:"全部",source:"全部",sales:"全部"};
render();
L.rsEl=(document.getElementById("resReport"));
if(L.rsEl)L.rsEl.scrollIntoView({block:"start"});
toast("预订报表已重置为本月");
return null
}
function __fsh2256(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2257];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2259(L){
L.rd1=(resRepData());
impDownloadXlsxFromCsv(resRepSummaryCsv(L.rd1),"预订报表-"+L.rd1.bounds.label+"-"+today()+".xlsx");
toast("预订报表已导出："+L.rd1.list.length+" 单");
return null
}
function __fsh2258(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2259];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2261(L){
L.rd2=(resRepData());
impDownloadXlsxFromCsv(resRepDetailCsv(L.rd2.list),"预订明细-"+L.rd2.bounds.label+"-"+today()+".xlsx");
toast("预订明细已导出："+L.rd2.list.length+" 单");
return null
}
function __fsh2260(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2261];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2263(L){
L.rd3=(resRepData());L.rtxt=(resRepPrintText(L.rd3));
L.rj=(enqueuePrint("预订报表",L.rtxt,"前台",""));
showModal("<h2>预订报表</h2>"+receiptHtml(L.rtxt)
   +'<p class="muted" style="text-align:center">打印：'+esc(L.rj.printerName)+"</p>"
   +'<div class="foot"><button class="btn pri" data-act="close">好的</button></div>',true);
return null
}
function __fsh2262(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2263];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2265(L){
ensureReserveCfg();
L.rdC=(resConflicts());
render();
L.rde=(document.getElementById("resConflict"));
if(L.rde)L.rde.scrollIntoView({block:"start"});
toast(L.rdC.length?("查重发现 "+L.rdC.length+" 处："+L.rdC[0].type+" "+L.rdC[0].text)
    :"查重完成，无撞单/重复/重叠");
return null
}
function __fsh2264(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2265];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2267(L){
ensureReserveCfg();
L.raSales=(salesManagers());
if(!L.raSales.length){toast("先在人员里配销售经理");return null}
L.raLoad=({});
L.raSales.forEach(function(n){
    L.raLoad[n]=S.custFiles.filter(function(c){return c.owner===n}).length});
L.raN=(0);L.raSeen=({});
S.custFiles.forEach(function(c){
    var dupPhone=c.phone&&c.phone.indexOf("*")<0&&L.raSeen[c.phone];
    if(dupPhone){c.owner=L.raSeen[c.phone].owner;L.raN++;return}
    if(c.phone)L.raSeen[c.phone]=c;
    if(!c.owner||L.raSales.indexOf(c.owner)<0){
     var pick=L.raSales.slice().sort(function(a,b){return L.raLoad[a]-L.raLoad[b]})[0];
     c.owner=pick;L.raLoad[pick]++;L.raN++}});
S.reservations.forEach(function(r){
    if(r.status!=="待到店")return;
    var rc=custByPhoneOrName(r.phone,r.name);
    if(rc&&rc.owner&&r.sales!==rc.owner){r.sales=rc.owner;L.raN++}});
log("自动分配销售","调整 "+L.raN+" 处，客户不重叠");
save();
render();
toast("自动分配完成，调整 "+L.raN+" 处，销售客户不重叠");
return null
}
function __fsh2266(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2267];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2269(L){
ensureReserveCfg();
L.rfN=(0);
S.reservations.filter(function(r){
    return r.status==="待到店"&&r.banquet&&r.banquet!=="散客"}).forEach(function(r){
    if(!r.flow)r.flow="待确认";
    RES_FLOW.slice(0,5).forEach(function(stage,idx){
     var title=r.name+" "+r.banquet+" "+stage;
     if(!S.reserveTasks.some(function(t){return t.title===title})){
      S.reserveTasks.unshift({id:uid("rt"),title:title,type:"宴会流程",
       cust:r.name,due:addDaysStr(r.date,idx-4),owner:r.sales,
       priority:idx<2?"高":"普通",done:false});L.rfN++}})});
save();
render();
toast("宴会任务流已生成 "+L.rfN+" 条");
return null
}
function __fsh2268(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2269];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2271(L){
ensureReserveCfg();
L.rfn=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L.rfn){L.__up.fi=(RES_FLOW.indexOf(L.rfn.flow||"待确认"));
    L.rfn.flow=RES_FLOW[Math.min(RES_FLOW.length-1,L.__up.fi+1)];
    log("宴会流程",L.rfn.name+" "+L.rfn.banquet+" → "+L.rfn.flow);
    save();render();toast(L.rfn.name+" 宴会流程："+L.rfn.flow)}
return null
}
function __fsh2270(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2271];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2273(L){
ensureReserveCfg();
L.riSlots=(idleSlots(today()));
L.riIdle=(L.riSlots.reduce(function(n,s){return n+s.idleRooms.length},0));
L.riCust=(S.custFiles.filter(function(c){
    return custValueTier(c)[0].indexOf("S级")===0
     ||custValueTier(c)[0].indexOf("A级")===0}));
L.riCust.forEach(function(c){
    smsEnqueue({time:today()+" "+nowT(),phone:c.phone,name:c.name,
     text:c.name+"您好，"+S.store.name+"今日还有包间空档，"
      +"按您偏好"+(c.pref||"")+"为您留位，欢迎订座。",
     kind:"闲钟邀约"});
    S.inviteLogs.unshift({id:uid("iv"),cust:c.name,event:"闲钟邀约",
     date:today(),time:nowT(),table:"",template:"闲钟",status:"已发送",by:c.owner})});
save();
render();
toast("闲置包间 "+L.riIdle+" 间，已邀约 "+L.riCust.length+" 位高价值客户");
return null
}
function __fsh2272(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2273];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2275(L){
ensureReserveCfg();
L.rft=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L.rft){S.reserveTasks.unshift({id:uid("rt"),
     title:"远期宴会跟进 "+L.rft.name+" "+L.rft.banquet+" "+L.rft.date,
     type:"远期宴会",cust:L.rft.name,due:addDaysStr(L.rft.date,-14),
     owner:L.rft.sales,priority:"高",done:false});
    save();render();toast("远期宴会跟进任务已生成，提前14天提醒")}
return null
}
function __fsh2274(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2277(L){
ensureReserveCfg();
L.rrFrom=(($("#res-leaver")||{}).value||"");L.rrTo=(($("#res-receiver")||{}).value||"");
if(!L.rrFrom||!L.rrTo||L.rrFrom===L.rrTo){toast("离职和接收不能是同一人");return null}
L.rrC=(0);L.rrR=(0);L.rrT=(0);
S.custFiles.forEach(function(c){if(c.owner===L.rrFrom){c.owner=L.rrTo;L.rrC++}});
S.reservations.forEach(function(r){
    if(r.sales===L.rrFrom&&r.status==="待到店"){r.sales=L.rrTo;L.rrR++}});
S.reserveTasks.forEach(function(t){
    if(t.owner===L.rrFrom&&!t.done){t.owner=L.rrTo;L.rrT++}});
S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),
    leaver:L.rrFrom,receiver:L.rrTo,count:L.rrC,
    detail:"客户"+L.rrC+"位 · 待到店预订"+L.rrR+"单 · 任务"+L.rrT+"条"});
log("离职回收",L.rrFrom+" → "+L.rrTo);
save();
render();
toast("回收完成：客户"+L.rrC+"、预订"+L.rrR+"、任务"+L.rrT+" → "+L.rrTo);
return null
}
function __fsh2276(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2279(L){
ensureReserveCfg();
if(!Array.isArray(S.resWaitlist))S.resWaitlist=[];
L.wlName=((($("#wl-name")||{}).value||"").trim());
if(!L.wlName){toast("填候补客人姓名");return null}
S.resWaitlist.push({id:uid("wl"),name:L.wlName,
    phone:(($("#wl-phone")||{}).value||"").trim(),
    date:($("#wl-date")||{}).value||today(),
    time:($("#wl-time")||{}).value||"18:30",
    people:parseInt(($("#wl-people")||{}).value,10)||2});
save();
render();
toast(L.wlName+" 已加入候补第 "+S.resWaitlist.length+" 位");
return null
}
function __fsh2278(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2279];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2281(L){
S.resWaitlist=(S.resWaitlist||[]).filter(function(w){return w.id!==L.id});
save();
render();
toast("候补已删除");
return null
}
function __fsh2280(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2281];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2283(L){
ensureReserveCfg();
L.wp=((S.resWaitlist||[]).filter(function(w){return w.id===L.id})[0]);
if(!L.wp)return null
L.wpFree=(function(t){return !resClash(L.wp.date,L.wp.time,t.name,"散客")});
L.wpTable=(S.tables.filter(function(t){
    return L.wpFree(t)&&(t.seats||4)>=L.wp.people})[0]
    ||S.tables.filter(function(t){return L.wpFree(t)})[0]);
if(!L.wpTable){toast("当天没有空桌，继续候补");return null}
S.reservations.unshift({id:uid("r"),name:L.wp.name,phone:L.wp.phone,
    date:L.wp.date,time:L.wp.time,people:L.wp.people,table:L.wpTable.name,
    banquet:"散客",source:"候补转预订",sales:salesMgrCurrent(),
    deposit:0,depositStatus:"未收",preOrder:"",preAmount:0,
    estAmount:L.wp.people*85,signUnit:"",signStatus:"",status:"待到店",
    note:"候补转预订，自动分桌 "+L.wpTable.name,flow:"待确认"});
S.resWaitlist=S.resWaitlist.filter(function(w){return w.id!==L.id});
log("候补转预订",L.wp.name+" → "+L.wpTable.name);
save();
render();
toast(L.wp.name+" 已转预订，自动分桌 "+L.wpTable.name);
return null
}
function __fsh2282(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2283];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2285(L){
ensureReserveCfg();
L.rsc=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rsc)return null
showModal("<h2>改期 · "+esc(L.rsc.name)+"</h2>"
    +'<div class="cols"><label class="f"><span>新日期</span>'
    +'<input id="rsc-date" type="date" value="'+esc(L.rsc.date)+'"></label>'
    +'<label class="f"><span>新时间</span><input id="rsc-time" type="time" value="'
    +esc(L.rsc.time)+'"></label>'
    +'<label class="f"><span>桌台</span><select id="rsc-table">'
    +S.tables.map(function(t){
      return '<option'+(t.name===L.rsc.table?" selected":"")+">"+esc(t.name)+"</option>"}).join("")
    +'</select></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="res-reschedule-do" data-id="'+L.id+'">确认改期</button></div>');
return null
}
function __fsh2284(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2287(L){
ensureReserveCfg();
L.rsd=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rsd)return null
L.nd=(($("#rsc-date")||{}).value||L.rsd.date);
L.nt=(($("#rsc-time")||{}).value||L.rsd.time);
L.ntab=(($("#rsc-table")||{}).value||L.rsd.table);
L.clash=(resClash(L.nd,L.nt,L.ntab,L.rsd.banquet,L.id));
if(L.clash){toast("改期撞单："+L.nd+" "+L.ntab+" 已有 "+L.clash.name+" "
     +L.clash.time+"（占用"+resDurationMin(L.clash)+"分钟），换时间或桌台");return null}
log("预订改期",L.rsd.name+" "+L.rsd.date+" "+L.rsd.time+" → "+L.nd+" "+L.nt+" "+L.ntab);
L.rsd.date=L.nd;
L.rsd.time=L.nt;
L.rsd.table=L.ntab;
L.rsd.flow="待确认";
smsEnqueue({time:today()+" "+nowT(),phone:L.rsd.phone,name:L.rsd.name,
    text:L.rsd.name+"您好，您的预订已改到 "+L.nd+" "+L.nt+" "+L.ntab+"，恭候光临。",
    kind:"改期通知"});
closeModal();
save();
render();
toast("已改期到 "+L.nd+" "+L.nt+" "+L.ntab+"，短信已发");
return null
}
function __fsh2286(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2287];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2289(L){
ensureReserveCfg();
L.rdr=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rdr||!L.rdr.deposit)return null
if(L.rdr.depositStatus==="已退"){toast("定金已退过，不能重复退");return null}
if(L.rdr.depositStatus==="抵扣"){toast("定金已抵扣消费，不能再退");return null}
if(L.rdr.depositStatus!=="已收"){toast("定金还没收，不能退");return null}
showModal("<h2>退押金 · "+esc(L.rdr.name)+"</h2>"
    +'<p class="muted">押金 '+money(L.rdr.deposit)
    +(L.rdr.depositMethod?" · 原收款 "+esc(L.rdr.depositMethod):"")
    +(L.rdr.depositTradeNo?" · 交易号 "+esc(L.rdr.depositTradeNo):"")+"</p>"
    +'<label class="f"><span>退款方式</span><select id="rdr-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(L.rdr.depositMethod||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="rdr-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="res-deposit-refund-do" data-id="'
    +esc(L.rdr.id)+'">确认已退押金</button></div>');
return null
}
function __fsh2288(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2289];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2291(L){
ensureReserveCfg();
L.rdr2=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rdr2||!L.rdr2.deposit)return null
if(L.rdr2.depositStatus!=="已收"){toast("定金状态已变，不能重复退");return null}
L.rdrMethod=(($("#rdr-method")||{}).value||"现金");
L.rdrTrade=((($("#rdr-trade")||{}).value||"").trim());
L.rdrOrig=(L.rdrMethod===(L.rdr2.depositMethod||"")
    &&L.rdrTrade&&L.rdr2.depositTradeNo&&L.rdrTrade===L.rdr2.depositTradeNo);
log("退定金",L.rdr2.name+" "+money(L.rdr2.deposit)+" "+L.rdrMethod);
L.rdr2.depositStatus="已退";
L.rdr2.depositRefundMethod=L.rdrMethod;
L.rdr2.depositRefundTradeNo=L.rdrTrade;
depositLedgerAdd("退押金",L.rdr2.deposit,L.rdrMethod,L.rdrTrade,"已退",
    {resId:L.rdr2.id,name:L.rdr2.name,table:L.rdr2.table},"预订押金退款");
smsEnqueue({time:today()+" "+nowT(),phone:L.rdr2.phone,name:L.rdr2.name,
    text:L.rdr2.name+"您好，您的预订定金 "+money(L.rdr2.deposit)
     +(L.rdrOrig?" 已原路退回。":L.rdrMethod==="现金"
       ?" 已现金退还。":" 已通过"+L.rdrMethod+"退回。"),
    kind:"定金退款"});
save();
closeModal();
render();
toast(L.rdr2.name+" 定金 "+money(L.rdr2.deposit)+" 已退（"
    +L.rdrMethod+"）");
return null
}
function __fsh2290(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2291];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2293(L){
ensureReserveCfg();
L.rct=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rct)return null
showModal("<h2>宴会合同 · "+esc(L.rct.name)+"</h2>"
    +'<pre style="white-space:pre-wrap;line-height:1.8;font-size:15px">'
    +esc(resContractText(L.rct))+"</pre>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="res-contract-dl" data-id="'+L.id+'">下载合同</button></div>',true);
return null
}
function __fsh2292(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2293];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2295(L){
ensureReserveCfg();
L.rcd=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L.rcd)download(L.rcd.name+"-宴会合同.txt",resContractText(L.rcd),"text/plain");
toast("宴会合同已下载");
return null
}
function __fsh2294(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2295];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleResAct=Object.create(null);
__T_handleResAct["res-tbl-bg-all"]=function(Lup,act,el,id){return __fsh2204(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-border-all"]=function(Lup,act,el,id){return __fsh2206(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-bg-mode"]=function(Lup,act,el,id){return __fsh2208(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-border-mode"]=function(Lup,act,el,id){return __fsh2210(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-layout"]=function(Lup,act,el,id){return __fsh2212(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-size-reset"]=function(Lup,act,el,id){return __fsh2214(Lup,this,arguments,act,el,id)};__T_handleResAct["res-island-mode"]=function(Lup,act,el,id){return __fsh2216(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-field-down"]=function(Lup,act,el,id){return __fsh2218(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-tbl-sync-custom"]=function(Lup,act,el,id){return __fsh2220(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-reset"]=function(Lup,act,el,id){return __fsh2222(Lup,this,arguments,act,el,id)};__T_handleResAct["res-groupby"]=function(Lup,act,el,id){return __fsh2224(Lup,this,arguments,act,el,id)};__T_handleResAct["res-check"]=function(Lup,act,el,id){return __fsh2226(Lup,this,arguments,act,el,id)};__T_handleResAct["res-guest-arrive"]=function(Lup,act,el,id){return __fsh2228(Lup,this,arguments,act,el,id)};__T_handleResAct["res-detail"]=function(Lup,act,el,id){return __fsh2230(Lup,this,arguments,act,el,id)};__T_handleResAct["res-custfile"]=function(Lup,act,el,id){return __fsh2232(Lup,this,arguments,act,el,id)};__T_handleResAct["res-history"]=function(Lup,act,el,id){return __fsh2234(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-edit-time"]=function(Lup,act,el,id){return __fsh2236(Lup,this,arguments,act,el,id)};__T_handleResAct["res-edit-time-save"]=function(Lup,act,el,id){return __fsh2238(Lup,this,arguments,act,el,id)};__T_handleResAct["res-move-table"]=function(Lup,act,el,id){return __fsh2240(Lup,this,arguments,act,el,id)};__T_handleResAct["res-move-save"]=function(Lup,act,el,id){return __fsh2242(Lup,this,arguments,act,el,id)};__T_handleResAct["res-group"]=function(Lup,act,el,id){return __fsh2244(Lup,this,arguments,act,el,id)};__T_handleResAct["res-jump"]=function(Lup,act,el,id){return __fsh2246(Lup,this,arguments,act,el,id)};__T_handleResAct["res-status"]=function(Lup,act,el,id){return __fsh2248(Lup,this,arguments,act,el,id)};__T_handleResAct["res-alldates"]=function(Lup,act,el,id){return __fsh2250(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-rep-range"]=function(Lup,act,el,id){return __fsh2252(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-query"]=function(Lup,act,el,id){return __fsh2254(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-reset"]=function(Lup,act,el,id){return __fsh2256(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-export"]=function(Lup,act,el,id){return __fsh2258(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-detail-export"]=function(Lup,act,el,id){return __fsh2260(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-print"]=function(Lup,act,el,id){return __fsh2262(Lup,this,arguments,act,el,id)};__T_handleResAct["res-deep-dup"]=function(Lup,act,el,id){return __fsh2264(Lup,this,arguments,act,el,id)};__T_handleResAct["res-auto-assign"]=function(Lup,act,el,id){return __fsh2266(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-flow-gen"]=function(Lup,act,el,id){return __fsh2268(Lup,this,arguments,act,el,id)};__T_handleResAct["res-flow-next"]=function(Lup,act,el,id){return __fsh2270(Lup,this,arguments,act,el,id)};__T_handleResAct["res-idle-invite-all"]=function(Lup,act,el,id){return __fsh2272(Lup,this,arguments,act,el,id)};__T_handleResAct["res-far-task"]=function(Lup,act,el,id){return __fsh2274(Lup,this,arguments,act,el,id)};__T_handleResAct["res-reclaim2"]=function(Lup,act,el,id){return __fsh2276(Lup,this,arguments,act,el,id)};__T_handleResAct["res-wait-add"]=function(Lup,act,el,id){return __fsh2278(Lup,this,arguments,act,el,id)};__T_handleResAct["res-wait-del"]=function(Lup,act,el,id){return __fsh2280(Lup,this,arguments,act,el,id)};__T_handleResAct["res-wait-promote"]=function(Lup,act,el,id){return __fsh2282(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-reschedule"]=function(Lup,act,el,id){return __fsh2284(Lup,this,arguments,act,el,id)};__T_handleResAct["res-reschedule-do"]=function(Lup,act,el,id){return __fsh2286(Lup,this,arguments,act,el,id)};__T_handleResAct["res-deposit-refund"]=function(Lup,act,el,id){return __fsh2288(Lup,this,arguments,act,el,id)};__T_handleResAct["res-deposit-refund-do"]=function(Lup,act,el,id){return __fsh2290(Lup,this,arguments,act,el,id)};__T_handleResAct["res-contract"]=function(Lup,act,el,id){return __fsh2292(Lup,this,arguments,act,el,id)};__T_handleResAct["res-contract-dl"]=function(Lup,act,el,id){return __fsh2294(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-field-up"]=__T_handleResAct["res-tbl-field-down"];
function handleResAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleResAct,L.act)?__T_handleResAct[L.act]:__T_handleResAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
