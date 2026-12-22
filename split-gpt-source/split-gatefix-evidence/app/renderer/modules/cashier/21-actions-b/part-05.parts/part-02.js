function handleResAct(act,el,id){
 switch(act){
 case "res-tbl-bg-all":{var rbgAllV=el.getAttribute("data-v");
   ["free","busy","prebill","reserved","paid"].forEach(function(k){
    reserveTableCfg().bg[k].mode=rbgAllV});
   applyTheme();save();render();
   toast(rbgAllV==="rainbow"?"预订桌台背景已全部彩虹":"预订桌台背景已全部单色");break}
 case "res-tbl-border-all":{var rbdAllV=el.getAttribute("data-v");
   ["free","busy","prebill","reserved","paid"].forEach(function(k){
    reserveTableCfg().border[k]=rbdAllV});
   applyTheme();save();render();
   toast(rbdAllV==="rainbow"?"预订桌台边框已全部彩虹边":"预订桌台边框已全部颜色边");break}
 case "res-tbl-bg-mode":{var rbgK=el.getAttribute("data-k"),rbgV=el.getAttribute("data-v");
   reserveTableCfg().bg[rbgK].mode=rbgV;applyTheme();save();render();
   toast("预订桌台背景已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[rbgK]||rbgK)
    +" · "+({rainbow:"彩虹",solid:"单色",none:"无"}[rbgV]||rbgV));break}
 case "res-tbl-border-mode":{var rbdK=el.getAttribute("data-k"),rbdV=el.getAttribute("data-v");
   reserveTableCfg().border[rbdK]=rbdV;applyTheme();save();render();
   toast("预订桌台边框已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[rbdK]||rbdK)
    +" · "+({rainbow:"彩虹边",solid:"颜色边",none:"无边"}[rbdV]||rbdV));break}
 case "res-tbl-layout":{var rlk=el.getAttribute("data-k");
   reserveTableCfg().layout[rlk]=el.getAttribute("data-v");
   save();render();toast("预订桌台卡排列已保存");break}
 case "res-tbl-size-reset":{var rlc=reserveTableCfg().layout;
   rlc.cardW=0;rlc.cardH=0;save();render();toast("预订桌台卡已恢复自动大小");break}
 case "res-island-mode":{reserveTableCfg().island.mode=el.getAttribute("data-v");
   applyTheme();save();render();toast("预订灵动岛颜色模式已切换并保存");break}
 case "res-tbl-field-up":case "res-tbl-field-down":{
   var rcfgF=reserveTableFieldsCfg(),ridxF=-1;
   rcfgF.forEach(function(f,i){if(f.k===el.getAttribute("data-k"))ridxF=i});
   var rtoF=ridxF+(act==="res-tbl-field-up"?-1:1);
   if(ridxF>=0&&rtoF>=0&&rtoF<rcfgF.length){
    var rtmpF=rcfgF[ridxF];rcfgF[ridxF]=rcfgF[rtoF];rcfgF[rtoF]=rtmpF;
    save();render()}break}
 case "res-tbl-sync-custom":{delete S.theme.reserveTable;
   reserveTableCfg();applyTheme();save();render();
   toast("预订桌台设置已同步自定义桌台设置");break}
 case "res-tbl-reset":{S.theme.reserveTable={
    bg:JSON.parse(JSON.stringify(TABLE_BG_DEF)),
    border:Object.assign({},TABLE_BORDER_DEF),
    neon:Object.assign({},TABLE_NEON_DEF),neonOn:true,fontSize:17,
    textAuto:true,textColor:"#ffffff",
    layout:{dir:"row",cols:0,rows:0,size:"m",cardW:0,cardH:0},
    showGraphic:true,showSeats:true,
    island:{on:false,free:false,reserved:false,busy:false,speed:12,
     mode:"classic",colors:islandCustomColors()}};
   applyTheme();save();render();toast("预订桌台设置已恢复默认");break}
 case "res-groupby":window._resGroupBy=el.getAttribute("data-v");render();break;
 case "res-check":{ensureReserveCfg();
   var _rc=S.reservations.filter(function(x){return x.id===id})[0];if(!_rc)break;
   _rc.checkStatus="已确认";_rc.checkTime=today()+" "+nowT();
   log("核餐",_rc.name+" "+_rc.date+" "+_rc.time+" "+_rc.table);
   closeModal();render();toast(_rc.name+" 核餐：已确认");break}
 case "res-guest-arrive":{ensureReserveCfg();
   var _ga=S.reservations.filter(function(x){return x.id===id})[0];if(!_ga)break;
   _ga.guestArrived=true;_ga.guestArrivedAt=today()+" "+nowT();
   if(_ga.checkStatus!=="已确认"){_ga.checkStatus="已确认";_ga.checkTime=_ga.guestArrivedAt}
   announce("reserve","预订客人 "+_ga.name+" 已到店，请接待到 "+_ga.table);
   log("客到",_ga.name+" "+_ga.table);closeModal();render();
   toast(_ga.name+" 客已到，看板变紫色，点到店开台入座");break}
 case "res-detail":{ensureReserveCfg();
   var _rd=S.reservations.filter(function(x){return x.id===id})[0];if(!_rd)break;
   reservedInfoModal(S.tables.filter(function(x){return x.name===_rd.table})[0]||null,_rd);break}
 case "res-custfile":closeModal();window._resGroupOpen="客户管理";
   window._resSel="resCust";view="reserve";render();break;
 case "res-history":{ensureReserveCfg();
   var _rh=S.reservations.filter(function(x){return x.id===id})[0];if(!_rh)break;
   var _hist=S.reservations.filter(function(x){
     return (_rh.phone&&x.phone===_rh.phone)||x.name===_rh.name})
    .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1});
   showModal("<h2>历史订单 · "+esc(_rh.name)+"</h2>"
    +(_hist.length?_hist.map(function(x){
      return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
       +"<span class=\"grow\"><b>"+esc(x.date)+" "+esc(x.time)+"</b> "+esc(x.table)
       +" "+x.people+"人 "+esc(x.banquet||"")+"<br><span class=\"muted\">"
       +esc(x.status)+" · 预估 "+money(x.estAmount||0)+" · 接单 "+esc(x.sales||"")
       +(x.preOrder?" · 预点菜 "+esc(x.preOrder):"")+"</span></span></div>"}).join("")
     :'<p class="muted">暂无历史订单</p>')
    +'<div class="foot"><button class="btn" data-act="res-detail" data-id="'+_rh.id+'">返回详情</button>'
    +'<button class="btn pri" data-act="close">关闭</button></div>',true);break}
 case "res-edit-time":{var _et=S.reservations.filter(function(x){return x.id===id})[0];if(!_et)break;
   showModal("<h2>修改订单时间 · "+esc(_et.name)+"</h2>"
    +'<label class="f"><span>日期</span><input id="ret-date" type="date" value="'+esc(_et.date)+'"></label>'
    +'<label class="f"><span>时间</span><input id="ret-time" type="time" value="'+esc(_et.time)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="res-detail" data-id="'+_et.id+'">取消</button>'
    +'<button class="btn pri big" data-act="res-edit-time-save" data-id="'+_et.id+'">保存</button></div>');break}
 case "res-edit-time-save":{var _es=S.reservations.filter(function(x){return x.id===id})[0];if(!_es)break;
   var _nd=$("#ret-date").value,_nt=$("#ret-time").value;
   var _clash=S.reservations.filter(function(x){return x.id!==_es.id&&x.status==="待到店"
     &&x.date===_nd&&x.table===_es.table&&x.time===_nt})[0];
   if(_clash){toast("防撞单："+_clash.name+" 已订这个时间这桌");break}
   _es.date=_nd;_es.time=_nt;_es.checkStatus="未核餐";_es.guestArrived=false;
   log("修改预订时间",_es.name+" "+_nd+" "+_nt);closeModal();render();
   toast(_es.name+" 已改到 "+_nd+" "+_nt+"，需重新核餐");break}
 case "res-move-table":{var _mt=S.reservations.filter(function(x){return x.id===id})[0];if(!_mt)break;
   var _freeT=S.tables.filter(function(x){return x.status!=="busy"&&!x.link
     &&!S.reservations.some(function(y){return y.id!==_mt.id&&y.status==="待到店"
       &&y.date===_mt.date&&y.table===x.name&&y.time===_mt.time})});
   showModal("<h2>调桌 · "+esc(_mt.name)+"（现 "+esc(_mt.table)+"）</h2>"
    +'<div class="grid-tables" style="max-height:50vh;overflow:auto">'
    +_freeT.map(function(x){return '<button class="table-card free" data-act="res-move-save" data-id="'
      +_mt.id+'" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+'</b><div class="muted">'
      +esc(x.area||"")+" · "+(x.seats||"")+"人桌</div></button>"}).join("")
    +'</div><div class="foot"><button class="btn" data-act="res-detail" data-id="'+_mt.id+'">取消</button></div>',true);break}
 case "res-move-save":{var _ms=S.reservations.filter(function(x){return x.id===id})[0];if(!_ms)break;
   var _old=_ms.table;_ms.table=el.getAttribute("data-name");
   var _ot=S.tables.filter(function(x){return x.name===_old})[0];
   if(_ot&&_ot.status==="reserved"&&!S.reservations.some(function(y){
     return y.status==="待到店"&&y.date===localToday()&&y.table===_old}))_ot.status="free";
   var _nt2=S.tables.filter(function(x){return x.name===_ms.table})[0];
   if(_nt2&&_nt2.status==="free"&&_ms.date===localToday())_nt2.status="reserved";
   log("预订调桌",_ms.name+" "+_old+"→"+_ms.table);closeModal();render();
   toast(_ms.name+" 已调桌 "+_old+" → "+_ms.table);break}
 case "res-group":{var rg=el.getAttribute("data-v");
   window._resGroupOpen=rg;
   var _rgFirst={日常预订:"resMap",客户管理:"resRemind",押金签单:"resMoney",销售管理:"resSalesMgr",任务中心:"resTask",
    宴会管理:"resBanquetBook",通知触达:"resInvite",预订报表:"resReport",
    设置:"resCfg",预订设置:"resCfg"}[rg];
   if(_rgFirst)window._resSel=_rgFirst;
   render();
   if(typeof reserveAccess==="function"&&!reserveAccess())
    toast(rg+"：预订是收费模块，先免费试用或付费解锁");
   break}
 case "res-jump":{var _rv=el.getAttribute("data-v");
   if(typeof reserveAccess==="function"&&!reserveAccess()&&_rv!=="resCal"&&_rv!=="resMap"){
    toast("预订是收费模块，先试用或解锁");break}
   window._resSel=_rv;render();
   var _rt=document.getElementById(_rv);
   if(_rt)_rt.scrollIntoView({block:"start"});else viewTop();break}
 case "res-status":resStatusF=el.getAttribute("data-v");render();break;
 case "res-alldates":resAllDates=!resAllDates;render();break;
 case "res-rep-range":
  resRep.range=el.getAttribute("data-v");render();
  var rrEl=document.getElementById("resReport");if(rrEl)rrEl.scrollIntoView({block:"start"});
  break;
 case "res-rep-query":{
  resRep.from=$("#rr-from").value;resRep.to=$("#rr-to").value;
  resRep.status=$("#rr-status").value;resRep.banquet=$("#rr-banquet").value;
  resRep.source=$("#rr-source").value;resRep.sales=$("#rr-sales").value;
  if(resRep.from&&resRep.to)resRep.range="custom";
  render();var rqEl=document.getElementById("resReport");
  if(rqEl)rqEl.scrollIntoView({block:"start"});
  toast("预订报表已查询："+resRepData().list.length+" 单");break}
 case "res-rep-reset":
  resRep={range:"month",from:"",to:"",status:"全部",banquet:"全部",source:"全部",sales:"全部"};
  render();var rsEl=document.getElementById("resReport");
  if(rsEl)rsEl.scrollIntoView({block:"start"});toast("预订报表已重置为本月");break;
 case "res-rep-export":{
  var rd1=resRepData();
  impDownloadXlsxFromCsv(resRepSummaryCsv(rd1),"预订报表-"+rd1.bounds.label+"-"+today()+".xlsx");
  toast("预订报表已导出："+rd1.list.length+" 单");break}
 case "res-rep-detail-export":{
  var rd2=resRepData();
  impDownloadXlsxFromCsv(resRepDetailCsv(rd2.list),"预订明细-"+rd2.bounds.label+"-"+today()+".xlsx");
  toast("预订明细已导出："+rd2.list.length+" 单");break}
 case "res-rep-print":{
  var rd3=resRepData(),rtxt=resRepPrintText(rd3);
  var rj=enqueuePrint("预订报表",rtxt,"前台","");
  showModal("<h2>预订报表</h2>"+receiptHtml(rtxt)
   +'<p class="muted" style="text-align:center">打印：'+esc(rj.printerName)+"</p>"
   +'<div class="foot"><button class="btn pri" data-act="close">好的</button></div>',true);
  break}
 case "res-deep-dup":{ensureReserveCfg();
   var rdC=resConflicts();
   render();var rde=document.getElementById("resConflict");
   if(rde)rde.scrollIntoView({block:"start"});
   toast(rdC.length?("查重发现 "+rdC.length+" 处："+rdC[0].type+" "+rdC[0].text)
    :"查重完成，无撞单/重复/重叠");break}
 case "res-auto-assign":{ensureReserveCfg();
   var raSales=salesManagers();if(!raSales.length){toast("先在人员里配销售经理");break}
   var raLoad={};raSales.forEach(function(n){
    raLoad[n]=S.custFiles.filter(function(c){return c.owner===n}).length});
   var raN=0,raSeen={};
   S.custFiles.forEach(function(c){
    var dupPhone=c.phone&&c.phone.indexOf("*")<0&&raSeen[c.phone];
    if(dupPhone){c.owner=raSeen[c.phone].owner;raN++;return}
    if(c.phone)raSeen[c.phone]=c;
    if(!c.owner||raSales.indexOf(c.owner)<0){
     var pick=raSales.slice().sort(function(a,b){return raLoad[a]-raLoad[b]})[0];
     c.owner=pick;raLoad[pick]++;raN++}});
   S.reservations.forEach(function(r){
    if(r.status!=="待到店")return;
    var rc=custByPhoneOrName(r.phone,r.name);
    if(rc&&rc.owner&&r.sales!==rc.owner){r.sales=rc.owner;raN++}});
   log("自动分配销售","调整 "+raN+" 处，客户不重叠");
   save();render();toast("自动分配完成，调整 "+raN+" 处，销售客户不重叠");break}
 case "res-flow-gen":{ensureReserveCfg();
   var rfN=0;
   S.reservations.filter(function(r){
    return r.status==="待到店"&&r.banquet&&r.banquet!=="散客"}).forEach(function(r){
    if(!r.flow)r.flow="待确认";
    RES_FLOW.slice(0,5).forEach(function(stage,idx){
     var title=r.name+" "+r.banquet+" "+stage;
     if(!S.reserveTasks.some(function(t){return t.title===title})){
      S.reserveTasks.unshift({id:uid("rt"),title:title,type:"宴会流程",
       cust:r.name,due:addDaysStr(r.date,idx-4),owner:r.sales,
       priority:idx<2?"高":"普通",done:false});rfN++}})});
   save();render();toast("宴会任务流已生成 "+rfN+" 条");break}
 case "res-flow-next":{ensureReserveCfg();
   var rfn=S.reservations.filter(function(x){return x.id===id})[0];
   if(rfn){var fi=RES_FLOW.indexOf(rfn.flow||"待确认");
    rfn.flow=RES_FLOW[Math.min(RES_FLOW.length-1,fi+1)];
    log("宴会流程",rfn.name+" "+rfn.banquet+" → "+rfn.flow);
    save();render();toast(rfn.name+" 宴会流程："+rfn.flow)}break}
 case "res-idle-invite-all":{ensureReserveCfg();
   var riSlots=idleSlots(today());
   var riIdle=riSlots.reduce(function(n,s){return n+s.idleRooms.length},0);
   var riCust=S.custFiles.filter(function(c){
    return custValueTier(c)[0].indexOf("S级")===0
     ||custValueTier(c)[0].indexOf("A级")===0});
   riCust.forEach(function(c){
    smsEnqueue({time:today()+" "+nowT(),phone:c.phone,name:c.name,
     text:c.name+"您好，"+S.store.name+"今日还有包间空档，"
      +"按您偏好"+(c.pref||"")+"为您留位，欢迎订座。",
     kind:"闲钟邀约"});
    S.inviteLogs.unshift({id:uid("iv"),cust:c.name,event:"闲钟邀约",
     date:today(),time:nowT(),table:"",template:"闲钟",status:"已发送",by:c.owner})});
   save();render();
   toast("闲置包间 "+riIdle+" 间，已邀约 "+riCust.length+" 位高价值客户");break}
 case "res-far-task":{ensureReserveCfg();
   var rft=S.reservations.filter(function(x){return x.id===id})[0];
   if(rft){S.reserveTasks.unshift({id:uid("rt"),
     title:"远期宴会跟进 "+rft.name+" "+rft.banquet+" "+rft.date,
     type:"远期宴会",cust:rft.name,due:addDaysStr(rft.date,-14),
     owner:rft.sales,priority:"高",done:false});
    save();render();toast("远期宴会跟进任务已生成，提前14天提醒")}break}
 case "res-reclaim2":{ensureReserveCfg();
   var rrFrom=($("#res-leaver")||{}).value||"",rrTo=($("#res-receiver")||{}).value||"";
   if(!rrFrom||!rrTo||rrFrom===rrTo){toast("离职和接收不能是同一人");break}
   var rrC=0,rrR=0,rrT=0;
   S.custFiles.forEach(function(c){if(c.owner===rrFrom){c.owner=rrTo;rrC++}});
   S.reservations.forEach(function(r){
    if(r.sales===rrFrom&&r.status==="待到店"){r.sales=rrTo;rrR++}});
   S.reserveTasks.forEach(function(t){
    if(t.owner===rrFrom&&!t.done){t.owner=rrTo;rrT++}});
   S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),
    leaver:rrFrom,receiver:rrTo,count:rrC,
    detail:"客户"+rrC+"位 · 待到店预订"+rrR+"单 · 任务"+rrT+"条"});
   log("离职回收",rrFrom+" → "+rrTo);
   save();render();toast("回收完成：客户"+rrC+"、预订"+rrR+"、任务"+rrT+" → "+rrTo);break}
 case "res-wait-add":{ensureReserveCfg();
   if(!Array.isArray(S.resWaitlist))S.resWaitlist=[];
   var wlName=(($("#wl-name")||{}).value||"").trim();
   if(!wlName){toast("填候补客人姓名");break}
   S.resWaitlist.push({id:uid("wl"),name:wlName,
    phone:(($("#wl-phone")||{}).value||"").trim(),
    date:($("#wl-date")||{}).value||today(),
    time:($("#wl-time")||{}).value||"18:30",
    people:parseInt(($("#wl-people")||{}).value,10)||2});
   save();render();toast(wlName+" 已加入候补第 "+S.resWaitlist.length+" 位");break}
 case "res-wait-del":
   S.resWaitlist=(S.resWaitlist||[]).filter(function(w){return w.id!==id});
   save();render();toast("候补已删除");break;
 case "res-wait-promote":{ensureReserveCfg();
   var wp=(S.resWaitlist||[]).filter(function(w){return w.id===id})[0];
   if(!wp)break;
   var wpFree=function(t){return !resClash(wp.date,wp.time,t.name,"散客")};
   var wpTable=S.tables.filter(function(t){
    return wpFree(t)&&(t.seats||4)>=wp.people})[0]
    ||S.tables.filter(function(t){return wpFree(t)})[0];
   if(!wpTable){toast("当天没有空桌，继续候补");break}
   S.reservations.unshift({id:uid("r"),name:wp.name,phone:wp.phone,
    date:wp.date,time:wp.time,people:wp.people,table:wpTable.name,
    banquet:"散客",source:"候补转预订",sales:salesMgrCurrent(),
    deposit:0,depositStatus:"未收",preOrder:"",preAmount:0,
    estAmount:wp.people*85,signUnit:"",signStatus:"",status:"待到店",
    note:"候补转预订，自动分桌 "+wpTable.name,flow:"待确认"});
   S.resWaitlist=S.resWaitlist.filter(function(w){return w.id!==id});
   log("候补转预订",wp.name+" → "+wpTable.name);
   save();render();toast(wp.name+" 已转预订，自动分桌 "+wpTable.name);break}
 case "res-reschedule":{ensureReserveCfg();
   var rsc=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rsc)break;
   showModal("<h2>改期 · "+esc(rsc.name)+"</h2>"
    +'<div class="cols"><label class="f"><span>新日期</span>'
    +'<input id="rsc-date" type="date" value="'+esc(rsc.date)+'"></label>'
    +'<label class="f"><span>新时间</span><input id="rsc-time" type="time" value="'
    +esc(rsc.time)+'"></label>'
    +'<label class="f"><span>桌台</span><select id="rsc-table">'
    +S.tables.map(function(t){
      return '<option'+(t.name===rsc.table?" selected":"")+">"+esc(t.name)+"</option>"}).join("")
    +'</select></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="res-reschedule-do" data-id="'+id+'">确认改期</button></div>');break}
 case "res-reschedule-do":{ensureReserveCfg();
   var rsd=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rsd)break;
   var nd=($("#rsc-date")||{}).value||rsd.date;
   var nt=($("#rsc-time")||{}).value||rsd.time;
   var ntab=($("#rsc-table")||{}).value||rsd.table;
   var clash=resClash(nd,nt,ntab,rsd.banquet,id);
   if(clash){toast("改期撞单："+nd+" "+ntab+" 已有 "+clash.name+" "
     +clash.time+"（占用"+resDurationMin(clash)+"分钟），换时间或桌台");break}
   log("预订改期",rsd.name+" "+rsd.date+" "+rsd.time+" → "+nd+" "+nt+" "+ntab);
   rsd.date=nd;rsd.time=nt;rsd.table=ntab;rsd.flow="待确认";
   smsEnqueue({time:today()+" "+nowT(),phone:rsd.phone,name:rsd.name,
    text:rsd.name+"您好，您的预订已改到 "+nd+" "+nt+" "+ntab+"，恭候光临。",
    kind:"改期通知"});
   closeModal();save();render();toast("已改期到 "+nd+" "+nt+" "+ntab+"，短信已发");break}
 case "res-deposit-refund":{ensureReserveCfg();
   var rdr=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rdr||!rdr.deposit)break;
   if(rdr.depositStatus==="已退"){toast("定金已退过，不能重复退");break}
   if(rdr.depositStatus==="抵扣"){toast("定金已抵扣消费，不能再退");break}
   if(rdr.depositStatus!=="已收"){toast("定金还没收，不能退");break}
   showModal("<h2>退押金 · "+esc(rdr.name)+"</h2>"
    +'<p class="muted">押金 '+money(rdr.deposit)
    +(rdr.depositMethod?" · 原收款 "+esc(rdr.depositMethod):"")
    +(rdr.depositTradeNo?" · 交易号 "+esc(rdr.depositTradeNo):"")+"</p>"
    +'<label class="f"><span>退款方式</span><select id="rdr-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(rdr.depositMethod||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="rdr-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="res-deposit-refund-do" data-id="'
    +esc(rdr.id)+'">确认已退押金</button></div>');
   break}
