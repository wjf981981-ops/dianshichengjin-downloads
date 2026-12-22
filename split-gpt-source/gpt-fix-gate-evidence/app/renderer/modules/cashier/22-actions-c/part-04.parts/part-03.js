function __fsc3193(L){
memRepStore=L.id;
render();
revealId("repSec-member");
return null
}
function __fsh3192(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3193];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3195(L){
L._rid=(L.el.getAttribute("data-v"));
L._ci=(parseInt(L.el.getAttribute("data-i"),10));
L._cur=(repSortById[L._rid]);
repSortById[L._rid]={i:L._ci,dir:(L._cur&&L._cur.i===L._ci)?-L._cur.dir:-1};
render();
toast("已按该列"+(repSortById[L._rid].dir>0?"升序":"降序")+"排序");
return null
}
function __fsh3194(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3195];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3197(L){
L._rt=((window._repTables||{})[L.el.getAttribute("data-v")]);
if(!L._rt){toast("先打开报表再导出");return null}
if(/RFM|消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员名单|会员列表/.test(L._rt.title)
    ||(L._rt.cols||[]).some(function(c){return /手机号|会员电话/.test(c)})){
    toast("含会员手机号的报表商家端不导出，只能打印");return null}
if(L._rt.title!==L.el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点导出");render();return null}
L._rows=([[S.store.name||"",L._rt.title],["日期范围",L._rt.range],
    ["生成时间",today()+" "+nowT()],["序号"].concat(L._rt.cols)]
    .concat(L._rt.rows.map(function(r,i){return [i+1].concat(r)}))
    .concat(L._rt.total?[[""].concat(L._rt.total)]:[]));
impDownloadXlsx(L._rows,L._rt.title+"-"+today()+".xlsx",L._rt.title,{titleRows:3,headerRow:3});
toast(L._rt.title+"已导出");
return null
}
function __fsh3196(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3197];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3199(L){
L._rp=((window._repTables||{})[L.el.getAttribute("data-v")]);
if(!L._rp){toast("先打开报表再打印");return null}
if(L._rp.title!==L.el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点打印");render();return null}
L._paper=(ensureTicketCfg("report").paper||"80");
showModal("<h2>打印预览 · "+esc(L._rp.title)+"</h2>"
    +'<div class="row" style="gap:8px;margin-bottom:10px">'
    +["80","58"].map(function(p){
       return '<button class="btn'+(p===L._paper?" pri":"")
        +'" data-act="rep-print-paper" data-v="'+L.el.getAttribute("data-v")
        +'" data-paper="'+p+'">'+p+"mm 热敏纸</button>"}).join("")
    +"</div>"+receiptHtml(repThermalText(L._rp,L._paper),"report")
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rep-print-do" data-v="'
    +L.el.getAttribute("data-v")+'" data-paper="'+L._paper+'">按 '+L._paper+'mm 打印</button></div>',true);
return null
}
function __fsh3198(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3199];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3201(L){
ensureTicketCfg("report").paper=L.el.getAttribute("data-paper");
save();
L._b=(document.querySelector('[data-act="rep-print"][data-v="'
     +L.el.getAttribute("data-v")+'"]'));
if(L._b)L._b.click();
return null
}
function __fsh3200(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3201];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3203(L){
L._rp2=((window._repTables||{})[L.el.getAttribute("data-v")]);
if(!L._rp2){toast("先打开报表再打印");return null}
L._pp=(L.el.getAttribute("data-paper")||"80");
ensureTicketCfg("report").paper=L._pp;
save();
closeModal();
L._job=(enqueuePrint(L._rp2.title,repThermalText(L._rp2,L._pp),"前台","",
     {ticketType:"report"}));
toast(L._job&&L._job.status==="failed"
     ?"打印失败，已进补打队列（打印机设置里可补打）"
     :"报表已按 "+L._pp+"mm 送打印："+L._rp2.title);
return null
}
function __fsh3202(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3203];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3205(L){
render();
toast("实时数据已刷新");
return null
}
function __fsh3204(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3205];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3207(L){
dataTableModal(tableById(L.id));
return null
}
function __fsh3206(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3207];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3209(L){
L.dt=(tableById(L.id));
if(!L.dt)return null
closeModal();
view="biz";
curTable=L.dt.link||L.dt.id;
render();
viewTop();
return null
}
function __fsh3208(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3209];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3211(L){
L.dt2=(tableById(L.id));
if(!L.dt2)return null
view="biz";
curTable=null;
render();
openTableModal(L.dt2);
return null
}
function __fsh3210(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3211];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp3217(L){return (L.b.seqNo||"")}
function __fsp3218(L){return (L.b.ctx||"table")}
function __fsp3219(L){return (L.b.cashier||"")}
function __fsp3220(L){return (L.b.memberName||"")}
function __fsp3221(L){return (L.b.memberCardNo||"")}
function __fsp3222(L){return (L.b.memberPhone||"")}
function __fsp3223(L){return ((L.b.items||[]).map(function(i){return i.name+"×"+i.qty}).join("；"))}
function __fsp3224(L){return (Math.round(((L.b.discAmt||0)+(L.b.coupon||0)
       +(L.b.promoOff||0)+(L.b.memberSave||0))*100)/100)}
function __fsp3225(L){return (L.b.refundAmt||0)}
function __fsp3226(L){return ((L.b.comboPays||[]).map(function(x){return x.method+x.amount}).join("；"))}
function __fsp3227(L){return (L.b.balUsed||0)}
function __fsp3228(L){return (L.b.pointsAmt||0)}
function __fsp3229(L){return (L.b.received||0)}
function __fsp3230(L){return (L.b.change||0)}
function __fsp3231(L){return (L.b.payTradeNo||L.b.payOutTradeNo||"")}
function __fsc3232(L){
return {__r:1,v:([(L.b.id),__fsp3217(L),(L.b.date),(billBizDate(L.b)),(L.b.time),(L.b.label),__fsp3218(L),(L.b.voided?"已作废":"正常"),__fsp3219(L),__fsp3220(L),__fsp3221(L),__fsp3222(L),__fsp3223(L),(L.b.subtotal!=null?L.b.subtotal:""),__fsp3224(L),(L.b.payable!=null?L.b.payable:L.b.paid),(L.b.paid),__fsp3225(L),(L.b.method),__fsp3226(L),__fsp3227(L),__fsp3228(L),(creditAmtOf(L.b)),__fsp3229(L),__fsp3230(L),__fsp3231(L)])};
}
function __fsd3216(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc3232];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp3215(L){return (function (b){return __fsd3216(L,this,arguments,b)})}
function __fsp3214(L){return ((L._expBills).map(__fsp3215(L)))}
function __fsp3213(L){return (([["单号","流水号","日期","营业日","时间","桌台","渠道","状态","收银员","会员","会员卡号","手机号","菜品明细","原价","优惠","应收","实收","退款","支付方式","组合明细","余额抵扣","积分抵扣","挂账","实收现金","找零","交易号"]]).concat(__fsp3214(L)))}
function __fsc3233(L){
L._expBills=(repBills(false).concat(repBills(true)));
void((csvDownload)(("账单导出.csv"),__fsp3213(L)));
toast("账单已导出 Excel（按当前筛选 "+L._expBills.length+" 单）");
return null
}
function __fsh3212(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3233];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3235(L){
dailyModal();
return null
}
function __fsh3234(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3235];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3237(L){
printDaily();
return null
}
function __fsh3236(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3237];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3239(L){
todayPrintPickModal();
return null
}
function __fsh3238(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3239];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3241(L){
L.sel=([].slice.call(document.querySelectorAll(".tp-item:checked"))
    .map(function(x){return x.value}));
if(!L.sel.length){toast("至少勾选一项");return null}
closeModal();
enqueuePrint("营业数据",todayPrintText(L.sel),"前台","",{ticketType:"report"});
return null
}
function __fsh3240(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3241];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3243(L){
printBizReportToday();
return null
}
function __fsh3242(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3243];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3245(L){
L.rtxt=(window._bizReportText||bizReportText(dayStats(today()),"今日 "+today()));
enqueuePrint("营业报表",L.rtxt,"前台","");
return null
}
function __fsh3244(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3245];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3247(L){
if(dayCloseOf(today())){closeModal();render();
    toast("今日已日结，一天只日结一次；要补打日结单到打印记录里重打");return null}
if(unsettledModal("daily"))return null
L.drec=(lockDayClose(false));
autoBackupOnHandover("日结自动备份");
printDaily();
closeModal();
render();
toast("日结完成，日结单已打印，实收 "+money(L.drec.snapshot.paid));
return null
}
function __fsh3246(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3247];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3249(L){
if(L.el.getAttribute("data-confirm")!=="1"){
    L.el.setAttribute("data-confirm","1");L.el.textContent="再点一次确认解锁";
    toast("解锁后当天账单可改，再点一次确认");return null}
ensureDayClose();
S.dayCloses=S.dayCloses.filter(function(x){return x.date!==today()});
S.dayLockedDates=(S.dayLockedDates||[]).filter(function(d){return d!==today()});
log("解锁日结",today());
save();
closeModal();
render();
toast("今日日结已解锁");
return null
}
function __fsh3248(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3249];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3251(L){
if(!S.financeExtra)S.financeExtra={};
L.fx2=(S.financeExtra);
if($("#split-name")){L.fx2.splitName=$("#split-name").value.trim();
 L.fx2.splitPct=parseFloat($("#split-pct").value)||0;
 L.fx2.splitCycle=$("#split-cycle").value;L.fx2.splitOn=$("#split-on").checked}
if($("#inv-taxno")){L.fx2.taxNo=$("#inv-taxno").value.trim();
 L.fx2.invTitle=$("#inv-title").value.trim();
 L.fx2.taxRate=parseFloat($("#inv-rate").value)||0;
 L.fx2.eReceipt=$("#ereceipt-on").checked;L.fx2.eInvoice=$("#einv-on").checked;
 ensureInvoiceCfg();L.__up._ch=(L.fx2.invoiceChannel);
 if($("#invch-provider")){L.__up._ch.provider=$("#invch-provider").value;
  L.__up._ch.type=$("#invch-type").value;L.__up._ch.apiUrl=$("#invch-url").value.trim();
  L.__up._ch.appKey=$("#invch-key").value.trim();
  if($("#invch-secret").value.trim())L.__up._ch.appSecret=$("#invch-secret").value.trim();
  L.__up._ch.auto=$("#invch-auto").checked}}
save();
render();
toast("已保存");
return null
}
function __fsh3250(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3251];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3253(L){
memRepRange=L.id;
render();
revealId("memberReport");
return null
}
function __fsh3252(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3253];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3255(L){
memRepLevel=L.id;
render();
revealId("memberReport");
return null
}
function __fsh3254(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3255];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3257(L){
L.rows=([["入库单号","状态","供应商","时间","原料","数量","单位","单价","金额","单据金额"]]);
(S.inboundDocs||[]).forEach(function(d){
    (d.lines||d.draftLines||[]).forEach(function(x){
     L.rows.push([d.no,d.status||"",d.supplier||"",d.postedAt||d.updatedAt||"",
      x.name,x.qty,x.unit||"",x.price||0,x.amount||0,d.total||0])})});
impDownloadXlsx(L.rows,"入库单列表.xlsx");
toast("入库单列表已导出Excel");
return null
}
function __fsh3256(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3257];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3259(L){
L._ed=((S.inboundDocs||[]).filter(function(d){
    return d.id===L.id})[0]);
if(!L._ed)return null
L.rows2=([["入库单号",L._ed.no],["状态",L._ed.status||""],
    ["供应商",L._ed.supplier||""],["时间",L._ed.postedAt||L._ed.updatedAt||""],
    ["原料","数量","单位","单价","金额"]]);
(L._ed.lines||L._ed.draftLines||[]).forEach(function(x){
    L.rows2.push([x.name,x.qty,x.unit||"",x.price||0,x.amount||0])});
L.rows2.push(["合计","","","",L._ed.total||0]);
impDownloadXlsx(L.rows2,L._ed.no+".xlsx");
toast("入库单已导出Excel");
return null
}
function __fsh3258(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3259];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3261(L){
ensureStockCfg();
L.rows3=([["单号","时间","类型","原料","数量","金额","备注"]]);
(S.stockLedger||[]).forEach(function(x){
    L.rows3.push([x.no||"",x.time||"",x.type||"",x.name||x.itemName||"",
     x.qty||0,x.amount||x.amt||0,x.note||""])});
impDownloadXlsx(L.rows3,"出入库单据.xlsx");
toast("出入库单据已导出Excel");
return null
}
function __fsh3260(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3261];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3263(L){
costCardModal(L.id);
return null
}
function __fsh3262(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3263];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3265(L){
countSheetModal(L.id);
return null
}
function __fsh3264(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3265];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3267(L){
ensureStockCfg();
L.lossRows=([["报损单号","时间","原料","数量","单位","金额","原因"]]);
S.stockLedger.filter(function(x){return x.type==="损耗"})
    .forEach(function(x){var inv=invByName(x.name);
     L.lossRows.push([x.no||"",x.time,x.name,-x.qty,x.unit||"",
      x.amt!=null?-x.amt:r2(-x.qty*(inv?inv.cost||0:0)),x.note||""])});
csvDownload("报损单-"+today()+".csv",L.lossRows);
toast("报损单已导出 "+(L.lossRows.length-1)+" 笔");
return null
}
function __fsh3266(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3267];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3269(L){
L.lossId=($("#loss-item").value);
L.lossBtn=(document.createElement("button"));
L.lossBtn.setAttribute("data-act","stock-move");
L.lossBtn.setAttribute("data-kind","loss");
L.lossBtn.setAttribute("data-id",L.lossId);
document.body.appendChild(L.lossBtn);
L.lossBtn.click();
L.lossBtn.remove();
return null
}
function __fsh3268(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3269];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3271(L){
ledgerQ=$("#led-q").value.trim();
ledgerType=$("#led-type").value;
ledgerFrom=($("#led-from")||{}).value||"";
ledgerTo=($("#led-to")||{}).value||"";
ledgerBy=($("#led-by")||{}).value||"全部";
ledgerWh=($("#led-wh")||{}).value||"全部";
ledgerN=50;
render();
return null
}
function __fsh3270(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3271];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3273(L){
ledgerN+=50;
render();
return null
}
function __fsh3272(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3273];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3275(L){
ensureStockCfg();
L.rcsv=("供应商,账期,采购单数,累计采购,已退货,已付,未付应付,待供应商退款\n"
    +supplierRecon().map(function(x){
      return[x.s.name,x.s.terms||"",x.n,x.bought,x.returned,
       x.paid,x.owe,x.refundDue||0].map(function(v){
        return csvCell(v)
       }).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.rcsv,"供应商对账单-"+today()+".xlsx");
toast("对账单已导出");
return null
}
function __fsh3274(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3277(L){
stkRepRange=L.id;
render();
revealId("stkReport2");
return null
}
function __fsh3276(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3279(L){
ensureStockCfg();
L.ledRows=(ledgerFiltered());
L.lcsv2=("单号,时间,类型,原料,数量,单位,金额,操作人,仓库,说明,结余\n"
    +L.ledRows.map(function(x){
      var invE=invById(x.invId)||invByName(x.name);
      return[x.no||"",x.time,x.type,x.name,x.qty,x.unit,
       x.amt!=null?x.amt:r2(x.qty*(invE?invE.cost||0:0)),
       x.by||"",x.wh||(invE?invE.warehouse:"")||"",x.note,x.balance]
       .map(csvCell).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.lcsv2,"出入库流水-"+today()+".xlsx");
toast("流水已导出 "+L.ledRows.length+" 条");
return null
}
function __fsh3278(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3279];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3281(L){
L._bz=(bizSettings());
L._bz.openTime=$("#bz-open").value||"09:00";
L._bz.closeTime=$("#bz-close").value||"22:00";
L._bz.serviceFeePct=Math.max(0,parseFloat($("#bz-fee").value)||0);
L._bz.roundMode=$("#bz-round").value;
L._bz.defaultPeople=Math.max(1,parseInt($("#bz-people").value,10)||2);
L._bz.defaultDeposit=Math.max(0,parseFloat($("#bz-deposit").value)||0);
L._bz.reserveRemindMin=Math.max(0,parseInt($("#bz-reserve").value,10)||0);
L._bz.autoClearTable=$("#bz-clear").checked;
L._bz.autoPrintBill=$("#bz-print").checked;
L._bz.stockWarn=$("#bz-stock").checked;
L._bz.showWaitTopBtn=$("#bz-waittop").checked;
log("营业设置","保存营业设置 服务费"+L._bz.serviceFeePct+"%");
save();
render();
toast("营业设置已保存");
return null
}
function __fsh3280(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3281];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3283(L){
anaRange=parseInt(L.el.getAttribute("data-v"),10)||7;
render();
return null
}
function __fsh3282(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3283];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3285(L){
todayBizOpen=!todayBizOpen;
L.tsAside=(document.querySelector(".today-side"));
if(L.tsAside){L.tsAside.classList.toggle("open",todayBizOpen);L.el.setAttribute("aria-expanded",todayBizOpen?"true":"false")}
return null
}
function __fsh3284(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleReportDataAct=Object.create(null);
__T_handleReportDataAct["today-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh3169(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-range"]=function(Lup,act,el,id,ctx,t,e){return __fsh3171(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-filter"]=function(Lup,act,el,id,ctx,t,e){return __fsh3173(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-filter-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3175(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh3177(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-report-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3179(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh3182(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-sub"]=function(Lup,act,el,id,ctx,t,e){return __fsh3184(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["rep-jump"]=function(Lup,act,el,id,ctx,t,e){return __fsh3186(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-fav"]=function(Lup,act,el,id,ctx,t,e){return __fsh3188(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["memrep-level-rep"]=function(Lup,act,el,id,ctx,t,e){return __fsh3190(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["memrep-store-rep"]=function(Lup,act,el,id,ctx,t,e){return __fsh3192(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-sort"]=function(Lup,act,el,id,ctx,t,e){return __fsh3194(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3196(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3198(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["rep-print-paper"]=function(Lup,act,el,id,ctx,t,e){return __fsh3200(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["rep-print-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3202(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-refresh"]=function(Lup,act,el,id,ctx,t,e){return __fsh3204(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-table"]=function(Lup,act,el,id,ctx,t,e){return __fsh3206(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-table-order"]=function(Lup,act,el,id,ctx,t,e){return __fsh3208(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["data-table-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3210(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["export-csv"]=function(Lup,act,el,id,ctx,t,e){return __fsh3212(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["daily-report"]=function(Lup,act,el,id,ctx,t,e){return __fsh3234(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["daily-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3236(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["today-print-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh3238(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["today-print-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3240(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["biz-report-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3242(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["biz-report-range-print"]=function(Lup,act,el,id,ctx,t,e){return __fsh3244(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["daily-lock"]=function(Lup,act,el,id,ctx,t,e){return __fsh3246(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["daily-unlock"]=function(Lup,act,el,id,ctx,t,e){return __fsh3248(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["finance-extra-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3250(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["memrep-range"]=function(Lup,act,el,id,ctx,t,e){return __fsh3252(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["memrep-level"]=function(Lup,act,el,id,ctx,t,e){return __fsh3254(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["inbound-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3256(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["inbound-doc-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3258(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["ledger-export-xlsx"]=function(Lup,act,el,id,ctx,t,e){return __fsh3260(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["cost-card"]=function(Lup,act,el,id,ctx,t,e){return __fsh3262(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["count-view"]=function(Lup,act,el,id,ctx,t,e){return __fsh3264(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["loss-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3266(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["loss-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3268(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleReportDataAct["ledger-filter"]=function(Lup,act,el,id,ctx,t,e){return __fsh3270(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["ledger-more"]=function(Lup,act,el,id,ctx,t,e){return __fsh3272(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["recon-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3274(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["stkrep-range"]=function(Lup,act,el,id,ctx,t,e){return __fsh3276(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["ledger-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh3278(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["biz-set-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3280(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["ana-range"]=function(Lup,act,el,id,ctx,t,e){return __fsh3282(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleReportDataAct["today-biz-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3284(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleReportDataAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleReportDataAct,L.act)?__T_handleReportDataAct[L.act]:__T_handleReportDataAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
