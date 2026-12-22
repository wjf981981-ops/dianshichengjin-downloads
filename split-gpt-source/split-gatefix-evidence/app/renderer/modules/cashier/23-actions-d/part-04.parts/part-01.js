/* split-deep2: modules/cashier/23-actions-d.js 第1992-2605行 (part 4/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：杂项运营模块动作（原 switch 内分支原样搬出） */
function handleMiscOpsAct(act,el,id,ctx,t,e){
 switch(act){
 case "bulk-open":bulkOpen(id);break;
 case "bulk-sel":bulkSel(id);break;
 case "bulk-do":bulkDo();break;
 case "clock-guard-ack":{clockGuardAckTz();render();
   toast("已确认使用当前时区，营业日按此时区算");break}
 case "save-conflict-retry":{
   if(flushSave())toast("保存成功");else toast("保存失败：还没保存上，按横幅其他办法处理");
   break}
 case "save-conflict-export":{
   var _cd=new Date();
   download(S.store.name+"-本窗口未保存备份-"+_cd.getFullYear()+String(_cd.getMonth()+1).padStart(2,"0")
    +String(_cd.getDate()).padStart(2,"0")+"-"+String(_cd.getHours()).padStart(2,"0")
    +String(_cd.getMinutes()).padStart(2,"0")+".json",
    JSON.stringify(backupPayload("conflict-window"),null,2),"application/json");
   toast("本窗口备份已导出（不含会员），保存冲突还没解决");break}
 case "save-conflict-reload":{
   if(!confirm("重新加载最新数据？本窗口还没保存的数据会丢，先导出本窗口备份更稳妥。"))break;
   location.reload();break}
 case "save-conflict-force":{
   if(!confirm("强制覆盖保存？另一窗口保存的新数据会被本窗口盖掉。"))break;
   _forceSaveOnce=true;
   if(flushSave())toast("已强制覆盖保存");else toast("保存失败：强制覆盖也没保存上");
   break}
 case "unlink":{if(t){var un=linkMembers(t).map(function(x){return x.name}).join("、");
   releaseLinks(t);log("解除联台",t.name+" / "+un);render();toast("已解除联台："+un)}break}
 case "paid-clear":{var pt=tableById(id);if(pt)resCompleteForTable(pt,null);if(pt){pt.paidAt="";pt.status="free";pt.order=[];pt.people=0;pt.deposit=0;pt.memberId="";pt.memberOwners=[];pt.openedAt="";pt.openedAtISO="";pt.prebillAt="";pt.prebillSig="";pt.buffetCare=[];pt.buffetSvc=[];pt.buffetPatrol=[];pt.buffetRating=""}
   if(pt&&selTableId===pt.id)selTableId="";
   closeModal();render();toast((pt?pt.name+" ":"")+"已清台，空闲");break}
 case "sent-add":sentViewTable="";render();viewTop();break;
 case "invoice-channel-test":toast(invoiceChannelReady()
   ?"通道配置齐全，待服务商联调后真开具":"通道未接通：填服务商、接口地址、AppKey、密钥后联调");break;
 case "credit-repay":creditRepayModal(id);break;
 case "credit-repay-do":{var _dueV=($("#cr-due")||{}).value;
  if(_dueV){var _db=(S.bills||[]).filter(function(x){return x.id===id})[0];
   if(_db&&_db.creditDue!==_dueV){_db.creditDue=_dueV;save()}}
  var _cr=repayCredit(id,
   parseFloat(($("#cr-amt")||{}).value),($("#cr-method")||{}).value,
   el.getAttribute("data-key")||"");
  if(!_cr.ok){toast(_cr.msg);break}
  closeModal();render();
  toast("挂账还款已落账 "+money(_cr.rec.amount)+"（"+_cr.rec.method+"）"
   +(_cr.settled?"，已结清，额度释放":"，还欠 "+money(_cr.owed)));break}
 case "tp-preview":tpPreviewUpdate();break;
 case "dayclose-settings-save":{
   ensureDayClose();
   S.settings.dayCloseShow=$("#dc-show").checked;
   S.settings.dayCloseMode=$("#dc-mode").value==="auto"?"auto":"manual";
   S.settings.dayCloseTime=$("#dc-time").value||"23:30";
   S.settings.bizDayCutoff=$("#dc-cutoff").value||"00:00";
   log("日结设置",(S.settings.dayCloseShow?"显示入口":"关闭显示")+" · "
    +(S.settings.dayCloseMode==="auto"?"自动日结 "+S.settings.dayCloseTime:"手动日结"));
   save();render();
   var _dcWarn=(S.settings.dayCloseMode==="auto"
     &&bizMinOf(S.settings.dayCloseTime)>=0
     &&bizMinOf(S.settings.dayCloseTime)<720)
    ?"；提醒：自动日结时间较早，只会锁已结束且有账的营业日，不锁当日和空日":"";
   toast("日结设置已保存："+(S.settings.dayCloseShow?"显示入口":"入口已关闭")+" · "
    +(S.settings.dayCloseMode==="auto"?"自动日结 "+S.settings.dayCloseTime:"手动日结")
    +_dcWarn);
   checkAutoDayClose();break}
case "self-delivery-save":{ensureDelivery();
var _gv=function(id){var e=$("#"+id);return e?e.value.trim():""};
var _gn=function(id){return Math.max(0,parseFloat(_gv(id))||0)};
S.delivery.self={on:$("#sd-on").checked,pickup:$("#sd-pickup").checked,
 preorder:$("#sd-preorder").checked,autoAccept:$("#sd-auto").checked,
 channel:_gv("sd-channel"),provider:_gv("sd-provider"),mode:_gv("sd-mode"),
 rangeType:_gv("sd-range-type"),area:_gv("sd-area"),
 feeType:_gv("sd-fee-type"),feeTier:_gv("sd-fee-tier"),
 notice:_gv("sd-notice"),seqPrefix:_gv("sd-seq-prefix")||"WM",
 rejectMin:_gn("sd-reject-min"),aheadMin:_gn("sd-ahead-min"),
 printMode:_gv("sd-print"),
 weekDays:$$(".sd-week").filter(function(c){return c.checked})
  .map(function(c){return c.value}),
 minAmt:_gn("sd-min"),fee:_gn("sd-fee"),freeAmt:_gn("sd-free"),
 packFee:_gn("sd-pack"),rangeKm:_gn("sd-range"),
 hours:_gv("sd-hours"),etaMin:_gn("sd-eta")};
save();render();revealId("dlSelf");toast("配送设置已保存");break}
 case "imp-refresh":impReadModalState();impModal();break;
 case "imp-confirm":impReadModalState();impApply();break;
 case "warehouse-add":{ensureStockCfg();
   var whn=$("#wh-new").value.trim();
   if(!whn){toast("填仓库名");break}
   if(S.warehouses.indexOf(whn)>=0){toast("已有这个仓库");break}
   S.warehouses.push(whn);save();render();
   toast("仓库已新增："+whn);break}
 case "warehouse-rename":{ensureStockCfg();
   var whOld=id;
   if(S.warehouses.indexOf(whOld)<0){toast("仓库不存在");break}
   var whNew=(prompt("仓库新名字",whOld)||"").trim();
   if(!whNew||whNew===whOld)break;
   if(S.warehouses.indexOf(whNew)>=0){toast("已有这个仓库");break}
   S.warehouses=S.warehouses.map(function(w){
    return w===whOld?whNew:w});
   S.inventory.forEach(function(i){
    if(i.warehouse===whOld)i.warehouse=whNew;
    (i.batches||[]).forEach(function(b){
     if(b.wh===whOld)b.wh=whNew})});
   (S.stockLedger||[]).concat(S.stockLedgerArchive||[])
    .forEach(function(x){if(x.wh===whOld)x.wh=whNew});
   (S.transfers||[]).forEach(function(t){
    if(t.from===whOld)t.from=whNew;
    if(t.to===whOld)t.to=whNew});
   (S.inboundDocs||[]).forEach(function(d){
    if(d.warehouse===whOld)d.warehouse=whNew});
   (S.purchaseOrders||[]).forEach(function(p){
    (p.acceptances||[]).forEach(function(a){
     if(a.wh===whOld)a.wh=whNew})});
   log("仓库改名",whOld+" → "+whNew);save();render();
   toast("仓库已改名："+whOld+" → "+whNew);break}
 case "warehouse-del":{ensureStockCfg();
   var whDel=id;
   if(S.warehouses.indexOf(whDel)<0){toast("仓库不存在");break}
   if(S.warehouses.length<=1){toast("至少保留一个仓库");break}
   var whUsed=S.inventory.filter(function(i){
    return invWhQty(i,whDel)>0});
   if(whUsed.length){
    toast(whDel+" 还有 "+whUsed.length+" 种原料库存（"
     +whUsed.slice(0,3).map(function(i){
       return i.name+" "+invWhQty(i,whDel)+i.unit}).join("、")
     +"），先调拨或出库清仓再删");break}
   if(!confirm("删除仓库「"+whDel+"」？空仓删除，历史流水保留原仓名。"))break;
   S.warehouses=S.warehouses.filter(function(w){return w!==whDel});
   var whFallback=S.warehouses[0];
   S.inventory.forEach(function(i){
    if(i.warehouse===whDel)i.warehouse=whFallback;
    (i.batches||[]).forEach(function(b){
     if(b.wh===whDel)b.wh=whFallback})});
   (S.inboundDocs||[]).forEach(function(d){
    if(d.status!=="已过账"&&d.warehouse===whDel)
     d.warehouse=whFallback});
   log("删除仓库",whDel);save();render();
   toast("仓库已删除："+whDel);break}
 case "risk-scan":{
  ensureReserveCfg();var found=[];
  S.custFiles.forEach(function(c){
   var lab=custRiskLabel(c)[0];
   if(lab==="黑名单")found.push(c.name+" 黑名单（信用"+c.credit+"，爽约"+c.noShow+"）");
   else if(lab==="关注")found.push(c.name+" 关注（信用"+c.credit+"，取消"+c.cancelCount+"）")});
  S.reservations.filter(function(r){return r.status==="待到店"}).forEach(function(r){
   var c=custByPhoneOrName(r.phone,r.name);
   if(c&&custRiskLabel(c)[0]==="黑名单"&&r.depositStatus!=="已收")
    found.push(r.name+" 黑名单待到店未收押金 "+r.date+" "+r.table);
   if(r.banquet&&r.banquet!=="散客"&&r.depositStatus!=="已收")
    found.push(r.name+" "+r.banquet+" 押金未收 "+r.date+" "+r.table);
   if(r.signUnit&&r.signStatus==="待结")
    found.push(r.signUnit+" 签单待结 "+money(r.estAmount))});
  S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:"全店扫描",phone:"",
   type:"风控扫描",detail:found.length?found.join("；"):"无风险",
   action:found.length?"逐项处置：收押金/回访/对账":"继续保持"});
  render();toast(found.length?"风控扫描发现 "+found.length+" 项，已记入风控记录"
   :"风控扫描完成，无风险");break}
 case "sign-settle":{
  var sg=S.reservations.filter(function(x){return x.id===id})[0];if(!sg)break;
  sg.signStatus="已结清";log("签单结清",sg.signUnit+" "+sg.name);
  render();toast(sg.signUnit+" 签单已结清");break}
 case "idle-invite":{
  ensureReserveCfg();
  var slotName=el.getAttribute("data-v");
  var bookedN={};
  S.reservations.filter(function(r){return r.status==="待到店"&&r.date===resDate})
   .forEach(function(r){bookedN[r.name]=1});
  var targets=S.custFiles.filter(function(c){
   return (c.level==="高价值"||c.level==="重要")&&!bookedN[c.name]
    &&custRiskLabel(c)[0]!=="黑名单"}).slice(0,6);
  targets.forEach(function(c){
   smsEnqueue({time:today()+" "+nowT(),phone:c.phone||"未留电话",name:c.name,
    text:c.name+"您好，"+resDate+" "+slotName+" "+(S.store.name||"本店")
     +"包间还有空位，为您优先留座，订座报手机号即可，恭候光临。",
    kind:"闲钟邀约",status:"已加入发送队列"});
   S.reserveTasks.unshift({id:uid("rt"),title:"闲钟邀约"+c.name+"（"+resDate+" "+slotName+"）",
    type:"闲钟邀约",cust:c.name,due:resDate,owner:c.owner,priority:"高",done:false});
   c.lastFollow=today()});
  render();toast(targets.length?"已邀约 "+targets.length+" 位老客 · "+slotName+" 闲钟"
   :"暂无可邀约老客");break}
   case "join-fab":joinMemberModal();break;
 case "join-again":joinDone=null;render();break;
 case "join-submit":{var jp=$("#join-phone").value.trim(),jn=$("#join-name").value.trim();
   if(!/^1\d{10}$/.test(jp)){toast("填 手机号");break}
   var ex=S.members.filter(function(m){return m.phone===jp})[0];
   if(ex){joinDone={m:ex,existing:true};render();break}
   ensureMemberCfg();
   var sc0=memSchemeOn();
   var nm={id:uid("m"),name:jn||("顾客"+jp.slice(-4)),phone:jp,
    level:sc0&&sc0.level?sc0.level:memberLevelsSorted()[0].name,
    balance:0,totalSpent:0,points:0,
    cardNo:newCardNo(),cardStatus:"正常",
    birthday:($("#join-birthday")||{}).value||"",
    gender:($("#join-gender")||{}).value||"",
    note:(($("#join-note")||{}).value||"").trim(),
    cardFee:(memberLevelsSorted().filter(function(l){
     return l.name===(sc0&&sc0.level?sc0.level:memberLevelsSorted()[0].name)})[0]||{}).cardFee||0,
    source:"扫码办会员",joinedAt:today(),storeId:S.currentStoreId||"",
    coupon:null,coupons:[],tags:[],cards:[],cardType:"个人卡"};
   S.members.unshift(nm);
   if(nm.cardFee>0)memberLedger(nm,"开卡费",nm.cardFee,0,"扫码办会员");
   var scGift=memApplySchemeGift(nm,"扫码办会员");
   mpApplyOpenGift(nm);
   var openGift=S.promos&&S.promos.filter(function(p){
    return p.type==="开卡礼"&&promoActiveNow(p)})[0];
   if(openGift)mktIssueCoupon(openGift,nm,"开卡礼");
   log("扫码办会员",nm.name+" "+jp+" "+nm.cardNo);
   announce("reserve","新会员 "+nm.name+" 扫码办会员成功");
   joinDone={m:nm,existing:false};render();
   toast(scGift?"办会员成功，"+scGift.name+"赠送已自动到账":"办会员成功");break}
 case "asset-sell":{ensureMemberCfg();
   var asM=memberById(($("#as-member")||{}).value);
   if(!asM){toast("先选会员");break}
   if(asM.blacklist||asM.cardStatus==="注销"){toast("该会员黑名单/已注销，不能售卡");break}
   var asKind=($("#as-kind")||{}).value||"次卡";
   var asName=(($("#as-name")||{}).value||"").trim()||asKind;
   var asPrice=parseFloat(($("#as-price")||{}).value)||0;
   var asAmt=parseFloat(($("#as-amount")||{}).value)||0;
   var asDisc=parseFloat(($("#as-disc")||{}).value)||0;
   var asTh=parseFloat(($("#as-th")||{}).value)||0;
   var asUses=parseInt(($("#as-uses")||{}).value,10)||1;
   var asValid=parseInt(($("#as-valid")||{}).value,10)||0;
   var asPay=($("#as-pay")||{}).value||"微信";
   if((asKind==="礼品卡"||asKind==="储值卡")&&!(asAmt>0)){
    toast("填礼品卡/储值卡面额（要大于 0）");break}
   if(!(asPrice>0)){
    var _asSig=asM.id+"|"+asKind+"|"+asName+"|"+asAmt;
    if(window._asFreeSig!==_asSig||Date.now()-(window._asFreeAt||0)>8000){
     window._asFreeSig=_asSig;window._asFreeAt=Date.now();
     toast("售价 0 元是免费发卡，确认的话 8 秒内再点一次售卖发卡");break}
    window._asFreeSig=""}
   var asV=function(i){return (document.getElementById(i)||{}).value||""};
   var asN=function(i){return parseFloat(asV(i))||0};
   var asSellStart=asV("as-sellstart"),asSellEnd=asV("as-sellend");
   if(asSellStart&&localToday()<asSellStart){toast("还没到售卖开始日期");break}
   if(asSellEnd&&localToday()>asSellEnd){toast("已过售卖结束日期");break}
   var asStock=asN("as-stock");
   if(!S.assetStock)S.assetStock={};
   var asStockKey=asKind+"|"+asName;
   if(asStock>0){
    if(S.assetStock[asStockKey]==null)S.assetStock[asStockKey]=asStock;
    if(S.assetStock[asStockKey]<=0){toast("库存不足");break}
    S.assetStock[asStockKey]--}
   var asDish=dishById(asV("as-dish"));
   var asExtra={dishId:asV("as-dish"),dishName:asDish?asDish.name:"",
    cat:asV("as-cat"),channels:asV("as-channels"),
    storeScope:asV("as-store")||"全部",
    timeFrom:asV("as-tfrom"),timeTo:asV("as-tto"),weekdays:asV("as-wd").trim(),
    dailyLimit:asN("as-dailylimit"),transferable:asV("as-transfer")==="1",
    refundRule:asV("as-refund")||"proportional",stock:asStock,
    sellStart:asSellStart,sellEnd:asSellEnd,
    renewPrice:asN("as-renewprice"),remindDays:asN("as-reminddays"),
    color:asV("as-color")||"#a97c3f",
    cycle:asV("as-cycle"),cycleUses:asN("as-cycleuses")};
   if(asKind==="礼品卡"||asKind==="储值卡"){
    asM.balance=Math.round((asM.balance+asAmt)*100)/100;
    /* 赠送余额只计面额超出售价的部分，售价部分是本金 */
    asM.giftBalance=Math.round(((asM.giftBalance||0)
     +Math.max(0,asAmt-asPrice))*100)/100;
    memberLedger(asM,"礼品卡",asAmt,0,"售卖礼品卡 售价"+asPrice+" "+asPay)}
   else if(asKind==="券包"){
    for(var ai=0;ai<asUses;ai++)
     issueCouponTo(asM,{name:asName+" 满"+asTh+"减"+asAmt,
      amount:asAmt,threshold:asTh},"券包");
    memberLedger(asM,"券包",0,0,"售卖券包 "+asUses+"张 售价"+asPrice+" "+asPay)}
   else{
    asM.cards=asM.cards||[];
    asM.cards.push(Object.assign({id:uid("card"),kind:asKind,name:asName,
     amount:asAmt,threshold:asTh,discount:asDisc,
     usesLeft:asExtra.cycleUses>0?asExtra.cycleUses:asUses,
     totalUses:asUses,validDays:asValid,
     expireAt:asValid?addDaysStr(today(),asValid):"",status:"正常",
     price:asPrice,method:asPay,createdAt:today()},asExtra));
    memberLedger(asM,"权益卡",0,0,"售卖"+asKind+" "+asName+" 售价"+asPrice+" "+asPay)}
   log("会员资产售卖",asM.name+" "+asKind+" 售价"+asPrice);
   render();revealId("memberAssets");
   toast(asM.name+" 已办理"+asKind+"「"+asName+"」售价 "+money(asPrice));break}
 case "imp-tpl-save":impTplRead();save();render();toast("导入模板设置已保存");break;
 case "imp-tpl-up":case "imp-tpl-down":{var itt=impTplRead();
   var ii=itt.order.indexOf(id),jj=act==="imp-tpl-up"?ii-1:ii+1;
   if(ii>=0&&jj>=0&&jj<itt.order.length){
    var tmp=itt.order[ii];itt.order[ii]=itt.order[jj];itt.order[jj]=tmp}
   save();render();
   var ie=document.getElementById("memberImportExport");
   if(ie)ie.scrollIntoView({behavior:"smooth",block:"start"});break}
 case "cleanup-save":{
   var cu1=ensureCleanup();
   cu1.enabled=$("#cl-enabled").checked;
   cu1.keepDays=parseInt($("#cl-days").value,10)||30;
   save();render();
   toast(cu1.enabled?"自动清理已开，保留 "+cu1.keepDays+" 天":"自动清理已关");
   break}
 case "expiry-cfg-save":{
   var ec1=ensureExpiryCfg();
   ec1.remind30=$("#ec-remind30").checked;
   ec1.remind7=$("#ec-remind7").checked;
   ec1.remind1=$("#ec-remind1").checked;
   ec1.autoDisable=$("#ec-auto").checked;
   ec1.graceDays=parseInt($("#ec-grace").value,10)||0;
   var _ecs=currentStore();
   if(_ecs&&(_ecs.license||_ecs.licRequired))ec1.autoDisable=true;
   S.storeAccounts.forEach(function(x){x.remindLoggedFor=""});
   log("到期设置","提醒"+[ec1.remind30?"30天":"",ec1.remind7?"7天":"",
     ec1.remind1?"1天":""].filter(Boolean).join("/")
    +" 自动停用"+(ec1.autoDisable?"开":"关")+" 宽限"+ec1.graceDays+"天");
   save();render();
   toast(ec1.autoDisable
     ?"已保存：到期"+(ec1.graceDays?"宽限 "+ec1.graceDays+" 天后":"次日")+"自动停用"
     :"已保存：到期只提醒，不自动停用");
   break}
 case "cleanup-now":{
   var cu2=ensureCleanup();
   cu2.keepDays=parseInt(($("#cl-days")||{}).value,10)||cu2.keepDays||30;
   runCleanup(true);break}
 }
}
/* 巨型事件分发拆分第二轮：会员卡等级模块动作（原 switch 内分支原样搬出） */
