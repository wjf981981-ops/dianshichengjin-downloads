/* split-deep2: modules/cashier/21-actions-b.js 第2411-3094行 (part 5/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：预订模块动作（原 switch 内 reserve 分支原样搬出） */
function handleReserveAct(act,el,id){
 switch(act){
 case "reserve-info":{var rit=S.reservations.filter(function(x){return x.id===id})[0];
   if(rit)reservedInfoModal(S.tables.filter(function(x){return x.name===rit.table})[0]||null,rit);
   break}
 case "reserve-register":{var rgn=el.getAttribute("data-name")||"";
   closeModal();view="reserve";curTable=null;
   rvDraftForm=Object.assign({},rvDraftForm||{},{table:rgn,date:localToday()});
   render();
   var rgEl=document.getElementById("resNew");
   if(rgEl)rgEl.scrollIntoView({block:"start"});
   toast("已选 "+rgn+"，填客人信息，可预点菜，再点添加预订");break}
 case "reserve":{var rt=tableById(id);rt.status=rt.status==="reserved"?"free":"reserved";rt.paidAt="";rt.prebillAt="";rt.prebillSig="";
   closeModal();render();toast(rt.name+(rt.status==="reserved"?" 已设为预订":" 已取消预订"));break}
 case "reserve-form-cancel":rvDraftForm=null;rvDraftPre=[];render();toast("已取消，表单清空");break;
 case "reserve-add-sms":window._rvSms=1;/* fallthrough */
 case "reserve-add":{ensureReserveCfg();
  var rn=$("#rv-name").value.trim();if(!rn){toast("填客人姓名");break}
  var rphone=$("#rv-phone").value.trim(),rtime=$("#rv-time").value,rtab=$("#rv-table").value;
  var rdate=($("#rv-date")&&$("#rv-date").value)||resDate;
  var rpeople=parseInt($("#rv-people").value,10)||2;
  var rdeposit=parseFloat($("#rv-deposit").value)||0;
  var rdepStatus=$("#rv-deposit-status").value;
  var rbanquet=$("#rv-banquet").value,rsales=$("#rv-sales").value.trim()||"小王";
  var dup=resClash(rdate,rtime,rtab,rbanquet)
   ||S.reservations.filter(function(x){return x.status==="待到店"&&x.date===rdate
    &&x.time===rtime&&rphone&&x.phone===rphone})[0];
  if(dup){toast("防撞单："+dup.name+" 已订 "+rdate+" "+dup.time+" "+dup.table
   +"（"+resMealPeriod(dup.time)+"占用"+resDurationMin(dup)
   +"分钟），时段重叠，请换时间或桌台");break}
  var existCust=custByPhoneOrName(rphone,rn);
  if(existCust&&custRiskLabel(existCust)[0]==="黑名单"&&!(rdeposit>0&&rdepStatus==="已收")){
   toast("风控拦截："+rn+" 是黑名单客户（爽约 "+existCust.noShow+" 次，信用 "+existCust.credit
    +" 分），必须先收押金并选「已收」才能订座");break}
  var newRes={id:uid("r"),name:rn,phone:rphone,date:rdate,time:rtime,people:rpeople,
   table:rtab,banquet:rbanquet,source:$("#rv-source").value,sales:rsales,
   deposit:rdeposit,depositStatus:rdeposit>0?rdepStatus:"未收",
   preOrder:preOrderText(rvDraftPre),
   preAmount:Math.round(orderTotal(rvDraftPre)*100)/100,
   preItems:JSON.parse(JSON.stringify(rvDraftPre)),
   estAmount:parseFloat($("#rv-est").value)||rpeople*85,
   signUnit:$("#rv-sign").value.trim(),
   signStatus:$("#rv-sign").value.trim()?"待结":"",
   durationMin:resDurationMin({banquet:rbanquet}),
   gender:($("#rv-gender")||{}).value||"",unit:($("#rv-unit")||{}).value||"",
   dept:($("#rv-dept")||{}).value||"",title:($("#rv-title")||{}).value||"",
   custLevel:($("#rv-custlevel")||{}).value||"普通",
   menuType:($("#rv-menutype")||{}).value||"普通用餐",
   tableCount:parseInt(($("#rv-tablecount")||{}).value,10)||1,
   checkStatus:"未核餐",guestArrived:false,
   note:$("#rv-note").value.trim(),status:"待到店"};
  if(newRes.tableCount>1&&newRes.table){var mainTb=tableByName(newRes.table);
   var extra=S.tables.filter(function(x){return x.name!==newRes.table&&x.status==="free"
    &&(!mainTb||x.area===mainTb.area)
    &&!S.reservations.some(function(o){return o.date===newRes.date&&o.status==="待到店"&&resTablesOf(o).indexOf(x.name)>=0})})
    .slice(0,newRes.tableCount-1).map(function(x){return x.name});
   newRes.tables=[newRes.table].concat(extra);
   if(extra.length<newRes.tableCount-1)setTimeout(function(){toast("摆台桌数不足：只排到 "+newRes.tables.length+" 桌，其余请调桌补排")},600)}
  newRes.depositMethod=($("#rv-deposit-method")||{}).value||"现金";
  newRes.depositTradeNo=(($("#rv-deposit-trade")||{}).value||"").trim();
  S.reservations.push(newRes);
  if(newRes.deposit>0&&newRes.depositStatus==="已收")
   depositLedgerAdd("收押金",newRes.deposit,newRes.depositMethod,
    newRes.depositTradeNo,"已收",
    {resId:newRes.id,name:rn,table:rtab},"预订押金");
  resTablesOf(newRes).forEach(function(tn){var xt=tableByName(tn);
   if(xt&&xt.status==="free"&&newRes.date===localToday())xt.status="reserved"});
  var rt2=S.tables.filter(function(x){return x.name===rtab})[0];
  if(rt2&&rt2.status==="free"&&rdate===localToday())rt2.status="reserved";
  if(existCust){existCust.owner=existCust.owner||rsales;
   if(rphone&&!existCust.phone)existCust.phone=rphone;
   if(newRes.gender)existCust.gender=newRes.gender;
   if(newRes.unit)existCust.company=newRes.unit;
   if(newRes.dept)existCust.dept=newRes.dept;
   if(newRes.title)existCust.title=newRes.title;
   if(newRes.custLevel)existCust.level=newRes.custLevel}
  else S.custFiles.unshift({id:uid("cf"),name:rn,phone:rphone,company:newRes.signUnit,
   title:"",level:rbanquet==="散客"?"普通":"重要",tags:rbanquet,anniversary:"",
   taboo:"",pref:rtab,owner:rsales,lastVisit:"",credit:90,noShow:0,cancelCount:0,
   visitCount:0,totalSpent:0,risk:"正常",source:newRes.source,lastFollow:""});
  if(S.reserveCfg.autoTask&&rbanquet!=="散客")
   S.reserveTasks.unshift({id:uid("rt"),title:"确认"+rn+rbanquet+"菜单布置押金（"+rdate+" "+rtab+"）",
    type:"确认菜单",cust:rn,due:rdate,owner:rsales,priority:"高",done:false});
  if((S.reserveCfg.autoSms||window._rvSms)&&rphone)
   smsEnqueue({time:today()+" "+nowT(),phone:rphone,name:rn,
    text:rn+"您好，您预订的 "+rdate+" "+rtime+" "+rpeople+"人 "+rtab+"（"+rbanquet+"）已确认"
     +(rdeposit>0?"，押金 "+money(rdeposit)+" "+newRes.depositStatus:"")
     +(newRes.preOrder?"，预点菜："+newRes.preOrder:"")+"，恭候光临。",
    kind:"预订确认",status:"已加入发送队列"});
  log("新增预订",rn+" "+rdate+" "+rtime+" "+rtab+" "+rbanquet+" 销售"+rsales);
  if(rvDraftForm&&rvDraftForm.fromCall)
   S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:rphone,name:rn,
    result:"已订座",note:"来电接预订 "+rdate+" "+rtime+" "+rtab
     +(newRes.preOrder?"，预点菜 "+newRes.preOrder:""),owner:rsales});
  rvDraftPre=[];rvDraftForm=null;var _smsFlag=window._rvSms;window._rvSms=0;
  resDate=rdate;resMonth=rdate.slice(0,7);resStatusF="全部";
  render();toast("预订已添加："+rdate+" "+rtime+" "+rtab+" "+rbanquet
   +(newRes.preOrder?"，预点菜 "+newRes.preOrder:"")
   +(_smsFlag?"；短信未真接通，已加入发送队列":""));break}
 case "reserve-trial":S.reservePay.trialStart=today();render();
  toast("预订系统免费试用已开通 "+S.reservePay.trialDays+" 天");break;
 case "reserve-pay":{
  var rp2=S.reservePay;
  showModal('<h2>预订系统付费解锁</h2><p class="muted">'+rp2.price+"/"+esc(rp2.period)
  +'，扫码付款后输入解锁码开通。</p>'
  +(safeQr(S.store.qr)?'<div class="qr-box"><img src="'+esc(safeQr(S.store.qr))+'" alt="收款码" style="width:180px"></div>'
  :'<p class="muted">收款码未配置</p>')
  +'<label class="f"><span>解锁码</span><input id="rp-code" aria-label="预订解锁码" placeholder="解锁码"></label>'
  +'<div class="row" style="margin-top:14px;justify-content:flex-end">'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri" data-act="reserve-unlock">确认解锁</button></div>');
  break}
 case "reserve-unlock":
  if(S.reservePay.code&&($("#rp-code").value||"").trim()===S.reservePay.code){
   S.reservePay.unlocked=true;closeModal();render();toast("预订系统已解锁")}
  else toast(S.reservePay.code?"解锁码不对":"未开通");break;
 case "reserve-sms":{
  var rs=S.reservations.filter(function(x){return x.id===id})[0];if(!rs)break;
  smsEnqueue({time:today()+" "+nowT(),phone:rs.phone||"未留电话",name:rs.name,
   text:rs.name+"您好，您预订的 "+rs.date+" "+rs.time+" "+rs.people+"人 "+rs.table
    +"（"+(rs.banquet||"散客")+"）已确认"
    +(rs.deposit>0?"，押金 "+money(rs.deposit)+" "+rs.depositStatus:"")
    +(rs.preOrder?"，预点菜："+rs.preOrder:"")+"，恭候光临。",
   kind:"预订确认",status:"已加入发送队列"});
  render();toast("短信未真接通，已加入发送队列（不会真发出去）");break}
 case "reserve-dupcheck":{
  ensureReserveCfg();var dups=[];
  var _pend=S.reservations.filter(function(x){return x.status==="待到店"});
  for(var _i=0;_i<_pend.length;_i++)for(var _j=_i+1;_j<_pend.length;_j++){
   var _a=_pend[_i],_b=_pend[_j];
   if(resOverlap(_a,_b))dups.push(_a.name+" "+_a.date+" "+_a.time+" "+_a.table
    +" 与 "+_b.name+" "+_b.time);
   else if(_a.date===_b.date&&_a.time===_b.time&&_a.phone&&_a.phone===_b.phone)
    dups.push(_a.name+" "+_a.date+" "+_a.time+" 同客人重复")}
  toast(dups.length?"查重发现撞单："+dups.join("；"):"查重完成，无撞单");break}
 case "reserve-deposit":{
  ensureReserveCfg();
  var rd=S.reservations.filter(function(x){return x.id===id})[0];if(!rd)break;
  if(rd.depositStatus==="已收"){toast(rd.name+" 押金已收过，不能重复收");break}
  if(!rd.deposit)rd.deposit=(rd.banquet&&rd.banquet!=="散客")
   ?S.reserveCfg.banquetDeposit:S.reserveCfg.depositPerTable;
  showModal("<h2>收押金 · "+esc(rd.name)+"</h2>"
   +'<label class="f"><span>押金金额（元）</span>'
   +'<input id="rd-amt" type="number" min="0" step="0.01" value="'
   +(rd.deposit||0)+'"></label>'
   +'<label class="f"><span>收款方式</span><select id="rd-method">'
   +["现金","微信","支付宝","刷卡"].map(function(m){
     return "<option>"+m+"</option>"}).join("")+"</select></label>"
   +'<label class="f"><span>交易号</span>'
   +'<input id="rd-trade" placeholder="交易号"></label>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="reserve-deposit-do" data-id="'
   +esc(rd.id)+'">确认收押金</button></div>');
  break}
 case "reserve-deposit-do":{
  ensureReserveCfg();
  var rd2=S.reservations.filter(function(x){return x.id===id})[0];
  if(!rd2)break;
  if(rd2.depositStatus==="已收"){toast(rd2.name+" 押金已收过，不能重复收");break}
  var rdAmt=Math.round((parseFloat(($("#rd-amt")||{}).value)||0)*100)/100;
  if(!(rdAmt>0)){toast("填押金金额");break}
  rd2.deposit=rdAmt;rd2.depositStatus="已收";
  rd2.depositMethod=($("#rd-method")||{}).value||"现金";
  rd2.depositTradeNo=(($("#rd-trade")||{}).value||"").trim();
  depositLedgerAdd("收押金",rdAmt,rd2.depositMethod,
   rd2.depositTradeNo,"已收",
   {resId:rd2.id,name:rd2.name,table:rd2.table},"预订押金");
  log("收预订押金",rd2.name+" "+rd2.table+" "+money(rdAmt)
   +" "+rd2.depositMethod);
  save();closeModal();render();
  toast(rd2.name+" 押金已收 "+money(rdAmt)+"（"+rd2.depositMethod
   +"），到店自动抵扣");break}
 case "reserve-preorder":case "reserve-preorder-save":
  closeModal();openPreOrder(id);break;
 case "reserve-preorder-draft":{
  captureRvForm();preOrderCtx={draft:true};catF="全部";dishQ="";dishLimit=48;
  render();viewTop();break}
 case "reserve-invite":{
  ensureReserveCfg();
  var ri=S.reservations.filter(function(x){return x.id===id})[0];if(!ri)break;
  lastInvite={cust:ri.name,event:ri.banquet||"散客",date:ri.date,time:ri.time,
   table:ri.table,by:ri.sales||"店长"};
  S.inviteLogs.unshift({id:uid("iv"),cust:ri.name,event:lastInvite.event,date:ri.date,
   time:ri.time,table:ri.table,template:lastInvite.event,status:"已生成",by:lastInvite.by});
  render();
  var ivEl=document.getElementById("resInvite");
  if(ivEl)ivEl.scrollIntoView({block:"start"});
  toast(ri.name+" 邀请函已生成，在邀请函区预览复制");break}
 case "reserve-cfg-save":{
  ensureReserveCfg();var rcfg=S.reserveCfg;
  rcfg.depositPerTable=parseFloat($("#rc-deposit").value)||0;
  rcfg.banquetDeposit=parseFloat($("#rc-banquet-deposit").value)||0;
  rcfg.noShowLimit=parseInt($("#rc-noshow").value,10)||2;
  rcfg.creditMin=parseInt($("#rc-credit").value,10)||60;
  rcfg.cancelFreeHours=parseInt($("#rc-cancel-hours").value,10)||4;
  rcfg.commissionRate=parseFloat($("#rc-commission").value)||0;
  rcfg.autoSms=$("#rc-auto-sms").checked;
  rcfg.autoTask=$("#rc-auto-task").checked;
  rcfg.idlePush=$("#rc-idle-push").checked;
  render();toast("预订设置已保存");break}
 case "reserve-export":{
  ensureReserveCfg();
  var rcsv="日期,时间,客人,电话,人数,桌台,宴会,来源,销售,押金,押金状态,预点菜,预点金额,预估消费,签单单位,签单状态,状态,备注\n"
   +S.reservations.map(function(r){
     return [r.date,r.time,r.name,r.phone,r.people,r.table,r.banquet,r.source,r.sales,
      r.deposit,r.depositStatus,r.preOrder,r.preAmount,r.estAmount,r.signUnit,
      r.signStatus,r.status,r.note].map(csvCell).join(",")}).join("\n")
   +"\n\n客户,电话,公司,等级,标签,累计消费,到店次数,信用分,爽约,取消,风控,归属,最近到店\n"
   +S.custFiles.map(function(c){
     return [c.name,c.phone,c.company,c.level,c.tags,c.totalSpent,c.visitCount,c.credit,
      c.noShow,c.cancelCount,custRiskLabel(c)[0],c.owner,c.lastVisit].map(csvCell).join(",")}).join("\n")
   +"\n\n销售,订台单数,订台额,到店营收,押金已收,爽约,名下客户,目标,完成率,预估提成\n"
   +salesStaffList().map(function(n){var x=salesStats(n);
     return [x.name,x.total,x.bookAmt,x.arrivedAmt,x.deposit,x.noshow,x.custs,
      x.target,x.rate+"%",x.commission].map(csvCell).join(",")}).join("\n");
  impDownloadXlsxFromCsv(rcsv,"预订客情报表-"+today()+".xlsx");
  toast("预订客情报表已导出");break}
 case "reserve-pick":{var pn=el.getAttribute("data-name"),pst=el.getAttribute("data-st");
   var ptb=S.tables.filter(function(x){return x.name===pn})[0]||null;
   if(pst==="reserved"){
    var prr=id?S.reservations.filter(function(x){return x.id===id})[0]:null;
    reservedInfoModal(ptb,prr);
    break}
   if(pst==="busy"&&ptb){
    var _items=(ptb.order||[]).filter(function(i){return i.status!=="returned"});
    showModal("<h2>"+esc(pn)+' <span class="badge b-busy">占用中</span></h2>'
     +'<div class="info-grid">'
     +'<div><span>人数</span><b>'+(ptb.people||0)+'人</b></div>'
     +'<div><span>服务员</span><b>'+esc(ptb.waiter||"—")+'</b></div>'
     +'<div><span>开台时间</span><b>'+esc(ptb.openedAt||"—")+'</b></div>'
     +'<div><span>当前金额</span><b>'+money(orderTotal(ptb.order||[]))+'</b></div></div>'
     +'<h3 style="margin:14px 0 8px">本桌订单（'+_items.length+' 项）</h3>'
     +(_items.length?_items.map(function(i){
        return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
         +'<span class="grow"><b>'+esc(i.name)+'</b> × '+i.qty
         +(i.note?'<br><span class="muted">'+esc(i.note)+'</span>':"")+'</span>'
         +'<span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")
       :'<p class="muted">还没点菜。</p>')
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn pri big" data-act="reserve-busy-go" data-id="'+ptb.id+'">去这桌点菜 / 结账</button></div>');
    break}
   rvDraftForm=Object.assign({},rvDraftForm||{},{table:pn,date:resDate});
   window._resGroupOpen="日常预订";window._resSel="resNew";render();
   setTimeout(function(){var nb2=document.getElementById("resNew");
    if(nb2)nb2.scrollIntoView({block:"start"});
    var nm=document.getElementById("rv-name");if(nm)nm.focus()},60);
   toast("已选 "+pn+"，填客人信息，可预点菜，再点添加预订");break}
 case "reserve-busy-go":{closeModal();curTable=id;sentViewTable=null;view="biz";render();break}
 case "reserve-arrive":{
  closeModal();ensureReserveCfg();
  var rr=S.reservations.filter(function(x){return x.id===id})[0];if(!rr)break;
  if(rr.status!=="待到店"){toast("这条预订已是"+rr.status+"，不能重复到店");break}
  if(rr.date!==localToday()){toast("这条预订是 "+rr.date+"，不是今天，不能提前开台");break}
  var atab=S.tables.filter(function(x){return x.name===rr.table})[0];
  if(!atab||atab.status==="busy"){
   var _free=S.tables.filter(function(x){return x.status!=="busy"&&!x.link});
   if(!_free.length){toast("没有空桌，先指定桌台再核销");break}
   showModal("<h2>指定桌台核销 · "+esc(rr.name)+"</h2><p class=\"muted\">订单金额 "+money(rr.preAmount||rr.estAmount||0)+"，选桌台后到店核销开台。</p>"
    +'<div class="grid-tables" style="max-height:50vh;overflow:auto">'
    +_free.map(function(x){return '<button class="table-card free" data-act="reserve-assign-arrive" data-id="'+rr.id+'" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+"</b><div class=\"muted\">"+esc(x.area||"")+" · 空闲</div></button>"}).join("")
    +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>');break}
  rr.status="已核销";rr.verifiedAt=today()+" "+nowT();rr.guestArrived=true;rr.guestArrivedAt=rr.verifiedAt;if(rr.checkStatus!=="已确认")rr.checkStatus="已确认";
  var opened=false;
  if(atab&&atab.status!=="busy"){
   atab.status="busy";atab.resId=rr.id;atab.people=rr.people;atab.waiter=rr.sales||"小王";
   atab.openedAt=nowT();atab.openedAtISO=new Date().toISOString();
   if(rr.depositStatus==="已收"){atab.deposit=rr.deposit;
    atab.depositMethod=rr.depositMethod||"现金";
    atab.depositTradeNo=rr.depositTradeNo||"";
    atab.depositResId=rr.id;rr.depositStatus="抵扣";
    depositLedgerAdd("押金转桌",rr.deposit,atab.depositMethod,
     atab.depositTradeNo,"待抵扣",
     {resId:rr.id,tableId:atab.id,name:rr.name,table:atab.name},
     "到店押金转桌待抵扣")}
    ensurePreItems(rr).forEach(function(i){
     if(i.status==="returned")return;
     atab.order.push({key:uid("i"),dishId:i.dishId||"",name:i.name,price:i.price,
      qty:i.qty,note:(i.note?i.note+" · ":"")+"预点菜",
      status:isGiftItem(i)?"gift":"new",weight:i.weight||0})});
   syncPerPersonFees(atab);opened=true}
  var acust=custByPhoneOrName(rr.phone,rr.name);
  if(acust){acust.lastVisit=today();acust.visitCount=(acust.visitCount||0)+1;
   acust.totalSpent=(acust.totalSpent||0)+(rr.estAmount||0);
   acust.credit=Math.min(100,(acust.credit||90)+2)}
  announce("reserve","预订客人 "+rr.name+" 已到店，请接待到 "+rr.table);
  render();toast(rr.name+" 已到店"+(opened?"，已自动开台 "+rr.table
   +(rr.preOrder?" 并带入预点菜":"")+(atab&&atab.deposit?"，押金抵扣 "+money(atab.deposit):"")
   :"，已播报"));break}
 case "reserve-assign-arrive":{
  var _rr=S.reservations.filter(function(x){return x.id===id})[0];
  if(_rr){_rr.table=el.getAttribute("data-name");
   document.querySelectorAll('[data-act="reserve-arrive"]');save();
   var _b=document.createElement("button");_b.setAttribute("data-act","reserve-arrive");_b.setAttribute("data-id",id);
   closeModal();document.body.appendChild(_b);_b.click();_b.remove()}break}
 case "reserve-cancel":case "reserve-noshow":{
  closeModal();ensureReserveCfg();
  var rc=S.reservations.filter(function(x){return x.id===id})[0];if(!rc)break;
  if(rc.status!=="待到店"){toast("这条预订已是"+rc.status+"，不能重复处理");break}
  var isNo=act==="reserve-noshow";
  rc.status=isNo?"爽约":"已取消";if(!isNo){rc.cancelReason="未到店当天撤销";rc.cancelledAt=today()+" "+nowT()}
  var ccust=custByPhoneOrName(rc.phone,rc.name);
  if(ccust){
   if(isNo){ccust.noShow=(ccust.noShow||0)+1;
    ccust.credit=Math.max(0,(ccust.credit||90)-15);
    if(ccust.noShow>=S.reserveCfg.noShowLimit
     ||ccust.credit<S.reserveCfg.creditMin)ccust.risk="黑名单"}
   else{ccust.cancelCount=(ccust.cancelCount||0)+1;
    ccust.credit=Math.max(0,(ccust.credit||90)-5)}}
  S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:rc.name,phone:rc.phone,
   type:isNo?"爽约":"取消预订",
   detail:rc.date+" "+rc.time+" "+rc.table+" "+rc.people+"人"
    +(ccust?"，信用分现 "+ccust.credit:""),
   action:isNo?"下次订座先收押金，已生成回访任务":"押金按取消规则处理"});
  if(isNo)S.reserveTasks.unshift({id:uid("rt"),
   title:"回访爽约客户"+rc.name+"，下次订座先收押金",type:"风控回访",
   cust:rc.name,due:today(),owner:rc.sales||"店长",priority:"高",done:false});
  var ctab=S.tables.filter(function(x){return x.name===rc.table})[0];
  if(ctab&&ctab.status==="reserved"&&rc.date===localToday()
   &&!S.reservations.some(function(x){
     return x.status==="待到店"&&x.date===localToday()&&x.table===rc.table}))
   ctab.status="free";
  render();toast(rc.name+(isNo?" 已记爽约，信用分已扣":" 预订已取消"));break}
 case "reserve-del":
  S.reservations=S.reservations.filter(function(x){return x.id!==id});
  render();toast("预订记录已删除");break;
 }
}
/* 巨型事件分发拆分：预订客情模块动作（原 switch 内 res- 分支原样搬出） */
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
 case "res-deposit-refund-do":{ensureReserveCfg();
   var rdr2=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rdr2||!rdr2.deposit)break;
   if(rdr2.depositStatus!=="已收"){toast("定金状态已变，不能重复退");break}
   var rdrMethod=($("#rdr-method")||{}).value||"现金";
   var rdrTrade=(($("#rdr-trade")||{}).value||"").trim();
   var rdrOrig=rdrMethod===(rdr2.depositMethod||"")
    &&rdrTrade&&rdr2.depositTradeNo&&rdrTrade===rdr2.depositTradeNo;
   log("退定金",rdr2.name+" "+money(rdr2.deposit)+" "+rdrMethod);
   rdr2.depositStatus="已退";rdr2.depositRefundMethod=rdrMethod;
   rdr2.depositRefundTradeNo=rdrTrade;
   depositLedgerAdd("退押金",rdr2.deposit,rdrMethod,rdrTrade,"已退",
    {resId:rdr2.id,name:rdr2.name,table:rdr2.table},"预订押金退款");
   smsEnqueue({time:today()+" "+nowT(),phone:rdr2.phone,name:rdr2.name,
    text:rdr2.name+"您好，您的预订定金 "+money(rdr2.deposit)
     +(rdrOrig?" 已原路退回。":rdrMethod==="现金"
       ?" 已现金退还。":" 已通过"+rdrMethod+"退回。"),
    kind:"定金退款"});
   save();closeModal();render();
   toast(rdr2.name+" 定金 "+money(rdr2.deposit)+" 已退（"
    +rdrMethod+"）");break}
 case "res-contract":{ensureReserveCfg();
   var rct=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rct)break;
   showModal("<h2>宴会合同 · "+esc(rct.name)+"</h2>"
    +'<pre style="white-space:pre-wrap;line-height:1.8;font-size:15px">'
    +esc(resContractText(rct))+"</pre>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="res-contract-dl" data-id="'+id+'">下载合同</button></div>',true);break}
 case "res-contract-dl":{ensureReserveCfg();
   var rcd=S.reservations.filter(function(x){return x.id===id})[0];
   if(rcd)download(rcd.name+"-宴会合同.txt",resContractText(rcd),"text/plain");
   toast("宴会合同已下载");break}
 }
}
