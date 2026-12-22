function handleReportDataAct(act,el,id,ctx,t,e){
 switch(act){
 case "today-reset":{if(!S.theme)S.theme={};
   S.theme.today={show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322};S.theme.userColor20261219=1;S.theme.beigeFix20261219v2=1;
   save();render();toast("今日营业数据已恢复默认");break}
 case "data-range":{var drm=el.getAttribute("data-v");
   dataRangeMode=drm;
   var _now=new Date();
   dataRange=drm==="month"?parseInt(localToday().slice(8),10)
    :drm==="week"?((_now.getDay()+6)%7)+1
    :drm==="year"?Math.floor((_now-new Date(_now.getFullYear(),0,1))/86400000)+1
    :drm==="all"?3650:parseInt(drm,10)||1;
   render();toast("已按"+repRangeLabel()+"统计");break}
 case "data-filter":{
   dataPayF=($("#data-pay-f")||{}).value||"";
   dataCtxF=($("#data-ctx-f")||{}).value||"";
   render();toast("报表已按筛选统计");break}
 case "data-filter-clear":dataPayF="";dataCtxF="";render();break;
 case "data-custom":{var df=($("#data-from")||{}).value||"",
    dt=($("#data-to")||{}).value||"";
   if(!df||!dt){toast("先选开始和结束日期");break}
   if(dt<df){var tmp=df;df=dt;dt=tmp}
   dataFrom=df;dataTo=dt;dataRangeMode="custom";render();
   toast("已按 "+df+" 至 "+dt+" 查询");break}
 case "data-report-export":{var dr=window._dataReport;
   if(!dr){toast("先打开营业报表再导出");break}
   var rrows=[["营业报表",dr.label],["实收营业额",Math.round(dr.rev*100)/100],
    ["挂账应收（不计实收）",Math.round((dr.creditOwed||0)*100)/100],
    ["订单",dr.orders],["客单价",Math.round(dr.avg*100)/100],
    ["日报明细","订单","实收营业额","挂账应收","客单价","优惠让利","退单"]];
   dr.dayRows.forEach(function(d){rrows.push([d.date,d.n,
    Math.round(d.rev*100)/100,Math.round((d.credit||0)*100)/100,
    Math.round((d.n?d.rev/d.n:0)*100)/100,
    Math.round(d.disc*100)/100,d.vn])});
   rrows.push(["月报汇总","订单","营业额","客单价","退单"]);
   dr.monthRows.forEach(function(m){rrows.push([m.month,m.n,
    Math.round(m.rev*100)/100,Math.round((m.n?m.rev/m.n:0)*100)/100,m.vn])});
   rrows.push(["支付汇总","笔数","金额","退款笔数","退款金额","退单","退单金额"]);
   Object.keys(dr.payMap).forEach(function(k){var p=dr.payMap[k],
    rf=dr.refundMap[k]||{n:0,amt:0},vd=dr.voidMap[k]||{n:0,amt:0};
    rrows.push([k,p.n,Math.round(p.amt*100)/100,rf.n,
     Math.round(rf.amt*100)/100,vd.n,Math.round(vd.amt*100)/100])});
   rrows.push(["折扣与让利","金额"]);
   dr.discRows.forEach(function(r){rrows.push([r[0],
    typeof r[1]==="number"?Math.round(r[1]*100)/100:r[1]])});
   rrows.push(["销售排行","分类","销量","销售额","成本","毛利率%"]);
   dr.dishes.forEach(function(d){rrows.push([d.name,d.cat,d.qty,
    Math.round(d.rev*100)/100,Math.round(d.cost*100)/100,d.margin.toFixed(1)])});
   rrows.push(["分类销售","销量","销售额"]);
   dr.cats.forEach(function(c){rrows.push([c.name,c.qty,
    Math.round(c.rev*100)/100])});
   rrows.push(["退菜份数",dr.retN],["退菜金额",Math.round(dr.retAmt*100)/100],
    ["赠菜份数",dr.giftN],["赠菜金额",Math.round(dr.giftAmt*100)/100],
    ["分时营业额","订单","金额"]);
   Object.keys(dr.hourMap).sort().forEach(function(hh){
    rrows.push([hh+":00",dr.hourMap[hh].n,
     Math.round(dr.hourMap[hh].amt*100)/100])});
   rrows.push(["财务利润"],["实收营业额",Math.round(dr.rev*100)/100],
    ["菜品原价合计",Math.round(dr.itemRev*100)/100],
    ["食材成本",Math.round(dr.itemCost*100)/100],
    ["毛利",Math.round(dr.grossProfit*100)/100],
    ["库存损耗金额",Math.round(dr.lossAmt*100)/100],
    ["采购入库金额",Math.round(dr.purchaseAmt*100)/100],
    ["利润测算",Math.round(dr.netProfit*100)/100],
    ["员工交班","交班人","接班人","订单","实收","现金","差额"]);
   dr.handovers.forEach(function(x){rrows.push([x.date+" "+(x.time||""),
    x.from||"",x.to||"",x.orders||0,x.paid||0,x.cashAmt||0,x.diff||0])});
   rrows.push(["收银业绩","结账单数","结账金额"]);
   dr.cashierRows.forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.amt*100)/100])});
   rrows.push(["服务员业绩","订单","营业额"]);
   dr.waiterRows.forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.amt*100)/100])});
   rrows.push(["周报汇总","订单","营业额","客单价","退单"]);
   (dr.weekRows||[]).forEach(function(w){rrows.push([w.week,w.n,
    Math.round(w.rev*100)/100,Math.round((w.n?w.rev/w.n:0)*100)/100,w.vn])});
   rrows.push(["年报汇总","订单","营业额","客单价","退单"]);
   (dr.yearRows||[]).forEach(function(y){rrows.push([y.year,y.n,
    Math.round(y.rev*100)/100,Math.round((y.n?y.rev/y.n:0)*100)/100,y.vn])});
   rrows.push(["市别报表","订单","营业额"]);
   (dr.shiftRows||[]).forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.rev*100)/100])});
   rrows.push(["渠道占比","订单","金额"]);
   (dr.chanRows||[]).forEach(function(r){rrows.push([r[0],r[1],
    Math.round(r[2]*100)/100])});
   rrows.push(["翻台率(次/桌/天)",(dr.turnRate||0).toFixed(2)],
    ["人均消费",Math.round((dr.perCapita||0)*100)/100],
    ["就餐人数",dr.peopleSum||0],
    ["座位利用率%",(dr.seatRate||0).toFixed(1)],
    ["去年同期营业额",Math.round((dr.yoyRev||0)*100)/100],
    ["反结账记录次数",dr.reverseN||0],["滞销菜品","分类","销量","销售额"]);
   (dr.lowSale||[]).forEach(function(d){rrows.push([d.name,d.cat,d.qty,
    Math.round(d.rev*100)/100])});
   rrows.push(["零销量菜品",(dr.zeroSale||[]).map(function(d){
     return d.name}).join("、")]);
   impDownloadXlsx(rrows,"营业报表-"+today()+".xlsx","营业报表");
   toast("营业报表已导出（"+dr.label+"，只含统计）");break}
 case "rep-cat":{window.__repCat=el.getAttribute("data-v");render();break}
 case "rep-sub":{var _rcat=el.getAttribute("data-cat"),_rv=el.getAttribute("data-v");
   repSubByCat[_rcat]=_rv;
   if(["member","finance","stock"].indexOf(_rcat)>=0){
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel[_rcat==="member"?"members":_rcat]="报表"}
   if(_rcat==="biz"){var _rc3=(window._repCatsBiz||[]).filter(function(c){
       return c[1].indexOf(_rv)>=0})[0];
    var _cur3=(window._repCatsBiz||[]).filter(function(c){
       return c[0]===window.__repCat&&c[1].indexOf(_rv)>=0})[0];
    var _pick3=_cur3||_rc3;
    if(_pick3){window.__repCat=_pick3[0];catOpen["rep:biz"]=_pick3[0]}}
   render();toast("已切换到"+_rv);break}
 case "rep-jump":{var _rj=el.getAttribute("data-v");
   repSubByCat.biz=_rj;
   var _rc2=(window._repCatsBiz||[]).filter(function(c){
     return c[1].indexOf(_rj)>=0})[0];
   if(_rc2){window.__repCat=_rc2[0];catOpen["rep:biz"]=_rc2[0]}
   render();revealId("repSec-biz");break}
 case "rep-fav":{if(!Array.isArray(S.repFavorites))S.repFavorites=[];
   var _fk=el.getAttribute("data-cat")+":"+el.getAttribute("data-v");
   var _fi=S.repFavorites.indexOf(_fk);
   if(_fi>=0)S.repFavorites.splice(_fi,1);
   else S.repFavorites.push(_fk);
   save();render();break}
 case "memrep-level-rep":memRepLevel=id;render();
   revealId("repSec-member");break;
 case "memrep-store-rep":memRepStore=id;render();
   revealId("repSec-member");break;
 case "rep-sort":{var _rid=el.getAttribute("data-v");
   var _ci=parseInt(el.getAttribute("data-i"),10);
   var _cur=repSortById[_rid];
   repSortById[_rid]={i:_ci,dir:(_cur&&_cur.i===_ci)?-_cur.dir:-1};
   render();toast("已按该列"+(repSortById[_rid].dir>0?"升序":"降序")+"排序");break}
 case "rep-export":{var _rt=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rt){toast("先打开报表再导出");break}
   if(/RFM|消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员名单|会员列表/.test(_rt.title)
    ||(_rt.cols||[]).some(function(c){return /手机号|会员电话/.test(c)})){
    toast("含会员手机号的报表商家端不导出，只能打印");break}
   if(_rt.title!==el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点导出");render();break}
   var _rows=[[S.store.name||"",_rt.title],["日期范围",_rt.range],
    ["生成时间",today()+" "+nowT()],["序号"].concat(_rt.cols)]
    .concat(_rt.rows.map(function(r,i){return [i+1].concat(r)}))
    .concat(_rt.total?[[""].concat(_rt.total)]:[]);
   impDownloadXlsx(_rows,_rt.title+"-"+today()+".xlsx",_rt.title,{titleRows:3,headerRow:3});
   toast(_rt.title+"已导出");break}
 case "rep-print":{var _rp=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rp){toast("先打开报表再打印");break}
   if(_rp.title!==el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点打印");render();break}
   var _paper=ensureTicketCfg("report").paper||"80";
   showModal("<h2>打印预览 · "+esc(_rp.title)+"</h2>"
    +'<div class="row" style="gap:8px;margin-bottom:10px">'
    +["80","58"].map(function(p){
       return '<button class="btn'+(p===_paper?" pri":"")
        +'" data-act="rep-print-paper" data-v="'+el.getAttribute("data-v")
        +'" data-paper="'+p+'">'+p+"mm 热敏纸</button>"}).join("")
    +"</div>"+receiptHtml(repThermalText(_rp,_paper),"report")
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rep-print-do" data-v="'
    +el.getAttribute("data-v")+'" data-paper="'+_paper+'">按 '+_paper+'mm 打印</button></div>',true);
   break}
 case "rep-print-paper":{
   ensureTicketCfg("report").paper=el.getAttribute("data-paper");save();
   var _b=document.querySelector('[data-act="rep-print"][data-v="'
     +el.getAttribute("data-v")+'"]');if(_b)_b.click();break}
 case "rep-print-do":{var _rp2=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rp2){toast("先打开报表再打印");break}
   var _pp=el.getAttribute("data-paper")||"80";
   ensureTicketCfg("report").paper=_pp;save();closeModal();
   var _job=enqueuePrint(_rp2.title,repThermalText(_rp2,_pp),"前台","",
     {ticketType:"report"});
   toast(_job&&_job.status==="failed"
     ?"打印失败，已进补打队列（打印机设置里可补打）"
     :"报表已按 "+_pp+"mm 送打印："+_rp2.title);break}
 case "data-refresh":render();toast("实时数据已刷新");break;
 case "data-table":dataTableModal(tableById(id));break;
 case "data-table-order":{var dt=tableById(id);if(!dt)break;
   closeModal();view="biz";curTable=dt.link||dt.id;render();viewTop();break}
 case "data-table-open":{var dt2=tableById(id);if(!dt2)break;
   view="biz";curTable=null;render();openTableModal(dt2);break}
 case "export-csv":{
   var _expBills=repBills(false).concat(repBills(true));
   csvDownload("账单导出.csv",[["单号","流水号","日期","营业日","时间","桌台","渠道","状态","收银员","会员","会员卡号","手机号","菜品明细","原价","优惠","应收","实收","退款","支付方式","组合明细","余额抵扣","积分抵扣","挂账","实收现金","找零","交易号"]]
    .concat(_expBills.map(function(b){
     return [b.id,b.seqNo||"",b.date,billBizDate(b),b.time,b.label,b.ctx||"table",
      b.voided?"已作废":"正常",b.cashier||"",b.memberName||"",b.memberCardNo||"",
      b.memberPhone||"",
      (b.items||[]).map(function(i){return i.name+"×"+i.qty}).join("；"),
      b.subtotal!=null?b.subtotal:"",(Math.round(((b.discAmt||0)+(b.coupon||0)
       +(b.promoOff||0)+(b.memberSave||0))*100)/100),
      b.payable!=null?b.payable:b.paid,b.paid,b.refundAmt||0,b.method,
      (b.comboPays||[]).map(function(x){return x.method+x.amount}).join("；"),
      b.balUsed||0,b.pointsAmt||0,creditAmtOf(b),b.received||0,b.change||0,
      b.payTradeNo||b.payOutTradeNo||""]})));
   toast("账单已导出 Excel（按当前筛选 "+_expBills.length+" 单）");break}
 case "daily-report":dailyModal();break;
 case "daily-print":printDaily();break;
 case "today-print-pick":todayPrintPickModal();break;
 case "today-print-do":{
   var sel=[].slice.call(document.querySelectorAll(".tp-item:checked"))
    .map(function(x){return x.value});
   if(!sel.length){toast("至少勾选一项");break}
   closeModal();
   enqueuePrint("营业数据",todayPrintText(sel),"前台","",{ticketType:"report"});
   break}
 case "biz-report-print":printBizReportToday();break;
 case "biz-report-range-print":{
   var rtxt=window._bizReportText||bizReportText(dayStats(today()),"今日 "+today());
   enqueuePrint("营业报表",rtxt,"前台","");break}
 case "daily-lock":{
   if(dayCloseOf(today())){closeModal();render();
    toast("今日已日结，一天只日结一次；要补打日结单到打印记录里重打");break}
   if(unsettledModal("daily"))break;
   var drec=lockDayClose(false);
   autoBackupOnHandover("日结自动备份");
   printDaily();
   closeModal();render();
   toast("日结完成，日结单已打印，实收 "+money(drec.snapshot.paid));break}
 case "daily-unlock":{
   if(el.getAttribute("data-confirm")!=="1"){
    el.setAttribute("data-confirm","1");el.textContent="再点一次确认解锁";
    toast("解锁后当天账单可改，再点一次确认");break}
   ensureDayClose();
   S.dayCloses=S.dayCloses.filter(function(x){return x.date!==today()});
   S.dayLockedDates=(S.dayLockedDates||[]).filter(function(d){return d!==today()});
   log("解锁日结",today());save();closeModal();render();
   toast("今日日结已解锁");break}
case "finance-extra-save":{if(!S.financeExtra)S.financeExtra={};
var fx2=S.financeExtra;
if($("#split-name")){fx2.splitName=$("#split-name").value.trim();
 fx2.splitPct=parseFloat($("#split-pct").value)||0;
 fx2.splitCycle=$("#split-cycle").value;fx2.splitOn=$("#split-on").checked}
if($("#inv-taxno")){fx2.taxNo=$("#inv-taxno").value.trim();
 fx2.invTitle=$("#inv-title").value.trim();
 fx2.taxRate=parseFloat($("#inv-rate").value)||0;
 fx2.eReceipt=$("#ereceipt-on").checked;fx2.eInvoice=$("#einv-on").checked;
 ensureInvoiceCfg();var _ch=fx2.invoiceChannel;
 if($("#invch-provider")){_ch.provider=$("#invch-provider").value;
  _ch.type=$("#invch-type").value;_ch.apiUrl=$("#invch-url").value.trim();
  _ch.appKey=$("#invch-key").value.trim();
  if($("#invch-secret").value.trim())_ch.appSecret=$("#invch-secret").value.trim();
  _ch.auto=$("#invch-auto").checked}}
save();render();toast("已保存");break}
 case "memrep-range":memRepRange=id;render();revealId("memberReport");break;
 case "memrep-level":memRepLevel=id;render();revealId("memberReport");break;
 case "inbound-export":{
   var rows=[["入库单号","状态","供应商","时间","原料","数量","单位","单价","金额","单据金额"]];
   (S.inboundDocs||[]).forEach(function(d){
    (d.lines||d.draftLines||[]).forEach(function(x){
     rows.push([d.no,d.status||"",d.supplier||"",d.postedAt||d.updatedAt||"",
      x.name,x.qty,x.unit||"",x.price||0,x.amount||0,d.total||0])})});
   impDownloadXlsx(rows,"入库单列表.xlsx");toast("入库单列表已导出Excel");break}
 case "inbound-doc-export":{var _ed=(S.inboundDocs||[]).filter(function(d){
    return d.id===id})[0];if(!_ed)break;
   var rows2=[["入库单号",_ed.no],["状态",_ed.status||""],
    ["供应商",_ed.supplier||""],["时间",_ed.postedAt||_ed.updatedAt||""],
    ["原料","数量","单位","单价","金额"]];
   (_ed.lines||_ed.draftLines||[]).forEach(function(x){
    rows2.push([x.name,x.qty,x.unit||"",x.price||0,x.amount||0])});
   rows2.push(["合计","","","",_ed.total||0]);
   impDownloadXlsx(rows2,_ed.no+".xlsx");toast("入库单已导出Excel");break}
 case "ledger-export-xlsx":{ensureStockCfg();
   var rows3=[["单号","时间","类型","原料","数量","金额","备注"]];
   (S.stockLedger||[]).forEach(function(x){
    rows3.push([x.no||"",x.time||"",x.type||"",x.name||x.itemName||"",
     x.qty||0,x.amount||x.amt||0,x.note||""])});
   impDownloadXlsx(rows3,"出入库单据.xlsx");toast("出入库单据已导出Excel");break}
 case "cost-card":costCardModal(id);break;
 case "count-view":countSheetModal(id);break;
 case "loss-export":{ensureStockCfg();
   var lossRows=[["报损单号","时间","原料","数量","单位","金额","原因"]];
   S.stockLedger.filter(function(x){return x.type==="损耗"})
    .forEach(function(x){var inv=invByName(x.name);
     lossRows.push([x.no||"",x.time,x.name,-x.qty,x.unit||"",
      x.amt!=null?-x.amt:r2(-x.qty*(inv?inv.cost||0:0)),x.note||""])});
   csvDownload("报损单-"+today()+".csv",lossRows);
   toast("报损单已导出 "+(lossRows.length-1)+" 笔");break}
 case "loss-open":{var lossId=$("#loss-item").value;
   var lossBtn=document.createElement("button");
   lossBtn.setAttribute("data-act","stock-move");
   lossBtn.setAttribute("data-kind","loss");
   lossBtn.setAttribute("data-id",lossId);
   document.body.appendChild(lossBtn);lossBtn.click();
   lossBtn.remove();break}
 case "ledger-filter":ledgerQ=$("#led-q").value.trim();
   ledgerType=$("#led-type").value;
   ledgerFrom=($("#led-from")||{}).value||"";
   ledgerTo=($("#led-to")||{}).value||"";
   ledgerBy=($("#led-by")||{}).value||"全部";
   ledgerWh=($("#led-wh")||{}).value||"全部";
   ledgerN=50;render();break;
 case "ledger-more":ledgerN+=50;render();break;
 case "recon-export":{ensureStockCfg();
   var rcsv="供应商,账期,采购单数,累计采购,已退货,已付,未付应付,待供应商退款\n"
    +supplierRecon().map(function(x){
      return[x.s.name,x.s.terms||"",x.n,x.bought,x.returned,
       x.paid,x.owe,x.refundDue||0].map(function(v){
        return csvCell(v)
       }).join(",")}).join("\n");
   impDownloadXlsxFromCsv(rcsv,"供应商对账单-"+today()+".xlsx");
   toast("对账单已导出");break}
 case "stkrep-range":stkRepRange=id;render();revealId("stkReport2");break;
 case "ledger-export":{ensureStockCfg();
   var ledRows=ledgerFiltered();
   var lcsv2="单号,时间,类型,原料,数量,单位,金额,操作人,仓库,说明,结余\n"
    +ledRows.map(function(x){
      var invE=invById(x.invId)||invByName(x.name);
      return[x.no||"",x.time,x.type,x.name,x.qty,x.unit,
       x.amt!=null?x.amt:r2(x.qty*(invE?invE.cost||0:0)),
       x.by||"",x.wh||(invE?invE.warehouse:"")||"",x.note,x.balance]
       .map(csvCell).join(",")}).join("\n");
   impDownloadXlsxFromCsv(lcsv2,"出入库流水-"+today()+".xlsx");
   toast("流水已导出 "+ledRows.length+" 条");break}
 case "biz-set-save":{
   var _bz=bizSettings();
   _bz.openTime=$("#bz-open").value||"09:00";
   _bz.closeTime=$("#bz-close").value||"22:00";
   _bz.serviceFeePct=Math.max(0,parseFloat($("#bz-fee").value)||0);
   _bz.roundMode=$("#bz-round").value;
   _bz.defaultPeople=Math.max(1,parseInt($("#bz-people").value,10)||2);
   _bz.defaultDeposit=Math.max(0,parseFloat($("#bz-deposit").value)||0);
   _bz.reserveRemindMin=Math.max(0,parseInt($("#bz-reserve").value,10)||0);
   _bz.autoClearTable=$("#bz-clear").checked;
   _bz.autoPrintBill=$("#bz-print").checked;
   _bz.stockWarn=$("#bz-stock").checked;
   _bz.showWaitTopBtn=$("#bz-waittop").checked;
   log("营业设置","保存营业设置 服务费"+_bz.serviceFeePct+"%");
   save();render();toast("营业设置已保存");break}
 case "ana-range":anaRange=parseInt(el.getAttribute("data-v"),10)||7;render();break;
 case "today-biz-toggle":{todayBizOpen=!todayBizOpen;var tsAside=document.querySelector(".today-side");if(tsAside){tsAside.classList.toggle("open",todayBizOpen);el.setAttribute("aria-expanded",todayBizOpen?"true":"false")}break}
 }
}
