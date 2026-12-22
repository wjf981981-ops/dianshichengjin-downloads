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
