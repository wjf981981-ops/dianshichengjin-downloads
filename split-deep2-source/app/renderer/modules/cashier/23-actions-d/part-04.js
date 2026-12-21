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
function handleCardLevelAct(act,el,id,ctx,t,e){
 switch(act){
 case "level-save":{ensureMemberCfg();var names={},bad="";
   S.memberLevels.forEach(function(l){
    var nm=($("#lv-name-"+l.id)||{}).value;nm=(nm||"").trim();
    if(!nm)bad="等级名不能为空";else if(names[nm])bad="等级名重复："+nm;
    names[nm]=1});
   if(bad){toast(bad);break}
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
   if($("#lv-valid-days"))S.memberRules.levelValidDays=
    Math.max(0,parseInt($("#lv-valid-days").value,10)||0);
   if($("#lv-keep-days"))S.memberRules.keepDays=
    Math.max(0,parseInt($("#lv-keep-days").value,10)||0);
   log("会员等级设置",S.memberLevels.map(function(l){return l.name}).join("/"));
   render();toast("会员等级已保存");break}
 case "level-add":{ensureMemberCfg();var ln=$("#nl-name").value.trim();
   if(!ln){toast("填等级名");var _nln=$("#nl-name");if(_nln)_nln.focus();break}
   if(S.memberLevels.some(function(l){return l.name===ln})){toast("已有这个等级");break}
   S.memberLevels.push({id:uid("lv"),name:ln,
    threshold:Math.max(0,parseFloat($("#nl-th").value)||0),
    discount:Math.min(100,Math.max(10,Math.round((parseFloat($("#nl-disc").value)||10)*10))),
    pointsRate:Math.max(0,parseFloat($("#nl-rate").value)||1),
    cardFee:Math.max(0,parseFloat(($("#nl-cardfee")||{}).value)||0),
    perk:""});
   render();revealId("memberLevels");
   ["nl-name","nl-th","nl-disc","nl-rate","nl-cardfee"].forEach(function(i){
    var e=document.getElementById(i);if(e)e.value=""});
   toast("已新增等级 "+ln);break}
 case "level-del":{ensureMemberCfg();
   if(S.memberLevels.length<=1){toast("至少保留一个等级");break}
   var dl=S.memberLevels.filter(function(l){return l.id===id})[0];
   var dn=S.members.filter(function(m){return m.level===dl.name}).length;
   if(dn){toast(dl.name+"还有 "+dn+" 位会员");break}
   S.memberLevels=S.memberLevels.filter(function(l){return l.id!==id});
   render();toast("已删除等级 "+dl.name);break}
 case "level-apply-all":
   showModal("<h2>按累计消费重算全部会员等级？</h2>"
    +"<p>每位会员按累计消费落到对应等级，可能升级也可能降级。手动送的等级会被覆盖。</p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="level-apply-all-do">确认重算</button></div>');break;
 case "level-apply-all-do":{ensureMemberCfg();var changed=0;
   S.members.forEach(function(m){var lv=memberLevelsSorted(),best=lv[0];
    lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
    if(best.name!==m.level){memberLedger(m,"等级重算",0,0,m.level+" → "+best.name);
     m.level=best.name;changed++}});
   closeModal();render();toast("等级重算完成，"+changed+" 位会员等级有变化");break}
 case "ba-pick-member":{var bap=memberById(id);if(!bap)break;
   baMemberId=id;
   var baq2=$("#ba-q");if(baq2)baq2.value="";
   var bal2=$("#ba-pick-list");if(bal2)bal2.innerHTML="";
   var bac=document.querySelector(".modal .ba-cur");
   if(bac)bac.innerHTML='<span>'+esc(bap.name)+' · 当前储值余额</span><b>'
    +money(bap.balance)+"</b><span>"+esc(bap.level)+" · "+esc(maskPhone(bap.phone))
    +" · 卡号 "+esc(bap.cardNo||"")+"</span>";
   $$(".modal .foot button[data-id]").forEach(function(b){
    b.setAttribute("data-id",id)});
   var bat=$("#ba-target");if(bat)bat.value=bap.balance;
   var barl=$("#ba-refund-ledger");
   if(barl)barl.innerHTML=baRefundOptionsHtml(bap);
   baRefresh();break}
 case "ba-mode":{baMode=el.getAttribute("data-v");
   var seg=el.parentNode;if(seg)Array.prototype.forEach.call(seg.children,function(b){
    b.classList.toggle("on",b===el)});
   $("#ba-delta-f").style.display=baMode==="delta"?"":"none";
   $("#ba-target-f").style.display=baMode==="target"?"":"none";
   baRefresh();break}
 case "ba-quick":{baMode="delta";
   var seg2=document.querySelector(".ba-seg");
   if(seg2)Array.prototype.forEach.call(seg2.children,function(b,i){
    b.classList.toggle("on",i===0)});
   $("#ba-delta-f").style.display="";$("#ba-target-f").style.display="none";
   $("#ba-amt").value=el.getAttribute("data-v");baRefresh();break}
 case "ba-zero":{baMode="target";
   var seg3=document.querySelector(".ba-seg");
   if(seg3)Array.prototype.forEach.call(seg3.children,function(b,i){
    b.classList.toggle("on",i===1)});
   $("#ba-delta-f").style.display="none";$("#ba-target-f").style.display="";
   $("#ba-target").value=0;baRefresh();break}
 case "ba-reason":$("#ba-note").value=el.getAttribute("data-v");break;
 case "birthday-coupon":{var mbc=memberById(id);if(!mbc)break;
   var _by=new Date().getFullYear();
   if((mbc.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
     &&String(c.issuedAt||"").slice(0,4)===String(_by)})){
    render();revealId("memberBirthday");
    toast(mbc.name+" 今年生日券已发过，不重复发");break}
   issueCouponTo(mbc,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");
   render();revealId("memberBirthday");
   toast("已给 "+mbc.name+" 发生日券满100减20");break}
 case "birthday-search":{var _bd=($("#bday-date")||{}).value;
   if(!_bd){toast("先选生日日期");break}
   window._bdayDate=_bd;render();revealId("memberBirthday");
   toast(_bd+" 生日会员 "+birthdayMembersOn(_bd).length+" 人");break}
 case "birthday-today":{window._bdayDate=localToday();render();revealId("memberBirthday");break}
 case "birthday-export":{var _qd=birthdayQueryDate(),_bl=birthdayMembersOn(_qd);
   if(!_bl.length){toast(_qd+" 没有生日会员，不导出空表");break}
   csvDownload("生日会员-"+_qd+".csv",[["姓名","等级","手机号","卡号","生日","余额","积分"]]
    .concat(_bl.map(function(m){return[m.name,m.level,m.phone,m.cardNo||"",
     String(m.birthday||"").slice(-5),m.balance,m.points]})));
   toast("生日会员已导出 "+_bl.length+" 人");break}
 case "birthday-print":{var _qd2=birthdayQueryDate(),_bl2=birthdayMembersOn(_qd2);
   if(!_bl2.length){toast(_qd2+" 没有生日会员，不打印空单");break}
   enqueuePrint("生日会员","生日会员 "+_qd2+" 共"+_bl2.length+"人\n"
    +_bl2.map(function(m){return m.name+" "+m.level+" "+m.phone
     +" 生日"+String(m.birthday||"").slice(-5)}).join("\n"),
    "前台","",{ticketType:"report"});
   toast("生日会员已送打印 "+_bl2.length+" 人");break}
 case "birthday-coupon-all":{ensureMemberCfg();
   var bsoon=birthdayMembersOn(birthdayQueryDate());
   if(!bsoon.length){toast(birthdayQueryDate()+" 没有生日会员");break}
   var _by2=String(new Date().getFullYear()),_bNew=0,_bSkip=0;
   bsoon.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
      &&String(c.issuedAt||"").slice(0,4)===_by2})){_bSkip++;return}
    issueCouponTo(m,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");_bNew++});
   render();revealId("memberBirthday");
   toast("生日券新发 "+_bNew+" 人"+(_bSkip?"，已发过跳过 "+_bSkip+" 人":""));break}
 case "birthday-sms-all":{ensureMemberCfg();
   var bsoon2=birthdayMembersOn(birthdayQueryDate());
   if(!bsoon2.length){toast(birthdayQueryDate()+" 没有生日会员");break}
   var bs=sendMemberSms(bsoon2,
    "{姓名} {店名} 生日券已到账，报手机号使用","生日祝福");
   render();revealId("memberBirthday");
   toast(bs?"生日短信已进入发送队列 "+bs+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "invite-create":{
  ensureReserveCfg();
  var ivCust=$("#iv-cust").value.trim();if(!ivCust){toast("填受邀客人");break}
  lastInvite={cust:ivCust,event:$("#iv-event").value,date:$("#iv-date").value||resDate,
   time:$("#iv-time").value||"18:30",table:$("#iv-table").value,
   by:$("#iv-by").value.trim()||"店长"};
  S.inviteLogs.unshift({id:uid("iv"),cust:ivCust,event:lastInvite.event,
   date:lastInvite.date,time:lastInvite.time,table:lastInvite.table,
   template:lastInvite.event,status:"已生成",by:lastInvite.by});
  render();toast(ivCust+" "+lastInvite.event+"邀请函已生成");break}
 case "invite-copy":{
  var ivTx=$("#iv-text");if(!ivTx)break;
  ivTx.select();
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(ivTx.value).then(function(){toast("邀请函文字已复制，可粘贴发微信")},
    function(){toast("已选中邀请函文字，长按复制")});
  else toast("已选中邀请函文字，长按复制");
  break}
 case "invite-download":{
  if(!lastInvite)break;var ivt2=inviteTextOf(lastInvite);
  download(lastInvite.cust+"-"+lastInvite.event+"邀请函.txt",
   ivt2.title+"\n\n"+ivt2.body,"text/plain;charset=utf-8");
  toast("邀请函已下载");break}
 case "invite-sms":{
  if(!lastInvite)break;
  var ivc=custByPhoneOrName("",lastInvite.cust);
  smsEnqueue({time:today()+" "+nowT(),
   phone:ivc?ivc.phone:"未留电话",name:lastInvite.cust,
   text:lastInvite.cust+"您好，诚邀您参加 "+lastInvite.date+" "+lastInvite.time
    +" "+lastInvite.event+"（"+lastInvite.table+"），邀请函已生成，恭候光临。",
   kind:"邀请函",status:"已加入发送队列"});
  var lastLog=S.inviteLogs[0];if(lastLog)lastLog.status="已发送";
  render();toast("邀请函短信已加入队列");break}
 case "points-rule-toggle":
   window._ptsRuleOpen=!window._ptsRuleOpen;render();
   revealId("memberPacks");break;
 case "points-rule-save":{ensureMemberCfg();
   S.memberRules.pointsValidDays=parseInt(($("#mr-points-days")||{}).value,10)||0;
   S.memberRules.pointsWarnDays=parseInt(($("#mr-points-warn")||{}).value,10)||0;
   S.memberRules.ptsExMin=Math.max(0,parseInt(($("#mr-pts-min")||{}).value,10)||0);
   S.memberRules.ptsExDailyTimes=Math.max(0,parseInt(($("#mr-pts-dtimes")||{}).value,10)||0);
   S.memberRules.ptsExDailyPoints=Math.max(0,parseInt(($("#mr-pts-dpoints")||{}).value,10)||0);
   S.memberRules.ptsDishPerYuan=Math.max(1,parseInt(($("#mr-pts-dishrate")||{}).value,10)||10);
   S.memberRules.ptsExBalance=!!($("#mr-pts-balance")||{}).checked;
   S.memberRules.ptsExCoupon=!!($("#mr-pts-coupon")||{}).checked;
   S.memberRules.ptsExDish=!!($("#mr-pts-dish")||{}).checked;
   S.memberRules.ptsExGift=!!($("#mr-pts-gift")||{}).checked;
   (S.pointsGifts||[]).forEach(function(g){
    var gv=function(k){return ($("#pg-"+k+"-"+g.id)||{}).value};
    g.on=!!($("#pg-on-"+g.id)||{}).checked;
    g.name=(gv("name")||g.name).trim()||g.name;
    g.points=Math.max(1,parseInt(gv("points"),10)||g.points||1);
    g.cash=Math.max(0,parseFloat(gv("cash"))||0);
    g.stock=Math.max(0,parseInt(gv("stock"),10)||0);
    g.perLimit=Math.max(0,parseInt(gv("limit"),10)||0)});
   render();flushSave();toast("积分规则已保存");break}
 case "points-gift-add":{ensureMemberCfg();
   S.pointsGifts.push({id:uid("pg"),name:"新礼品",points:200,cash:0,stock:10,perLimit:1,on:true});
   render();revealId("memberPacks");toast("礼品已新建，填好点保存积分规则");break}
 case "points-gift-del":{ensureMemberCfg();
   S.pointsGifts=S.pointsGifts.filter(function(g){return g.id!==id});
   render();revealId("memberPacks");toast("礼品已删除");break}
 case "points-expire-clean":{ensureMemberCfg();
   memPointsExpireCheck(true);revealId("memberPacks");break}
 case "card-use":{ensureMemberCfg();
   var cuM=memberById(id),cuC=cuM&&(cuM.cards||[]).filter(function(c){
    return c.id===el.getAttribute("data-card")})[0];
   if(cuM&&cuC){
     /* 人工核销与正常结账同一套完整检查: 冻结/注销/已退款/过期/次数/门店/限用 */
     if(!memCardUsable(cuC)){
      toast(cuC.status==="冻结"?"这张卡已冻结，不能核销"
       :cuC.status==="注销"?"这张卡已注销，不能核销"
       :cuC.status==="已退款"?"这张卡已退款，不能核销"
       :(cuC.expireAt&&localToday()>cuC.expireAt)?"这张卡已过期，不能核销"
       :"这张卡次数已用完");render();break}
     if(cuC.storeScope&&cuC.storeScope!=="全部"
        &&cuC.storeScope!==S.currentStoreId){
      toast("这张卡仅限指定门店使用，本店不能核销");render();break}
     if(cuC.dailyLimit>0&&cuC.dailyUsed
      &&cuC.dailyUsed.date===localToday()&&cuC.dailyUsed.n>=cuC.dailyLimit){
      toast("今日已达限用次数");render();break}
     if(cardRecordUse(cuC)){
      memberLedger(cuM,"权益卡核销",0,0,(cuC.kind||"")+" "+cuC.name+" 核销 剩余"+cuC.usesLeft);
      toast(cuM.name+" 已核销一次，剩余 "+cuC.usesLeft+" 次")}
     else toast("这张卡次数已用完")}
   render();break}
 case "card-toggle":{ensureMemberCfg();
   var ctM=memberById(id),ctC=ctM&&(ctM.cards||[]).filter(function(c){
    return c.id===el.getAttribute("data-card")})[0];
   if(ctC)ctC.status=ctC.status==="冻结"?"正常":"冻结";
   render();toast("卡状态已更新");break}
 case "card-del":{ensureMemberCfg();
   var cdM=memberById(id);
   if(cdM)cdM.cards=(cdM.cards||[]).filter(function(c){
    return c.id!==el.getAttribute("data-card")});
   render();toast("卡已退卡删除");break}
 case "card-transfer":{ensureMemberCfg();
   var tfM=memberById(id),tfC=tfM&&(tfM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!tfC)break;
   if(!tfC.transferable){toast("这张卡不可转赠");break}
   showModal("<h2>转赠 "+esc(tfC.name)+"</h2>"
    +'<label class="f"><span>转给会员</span><select id="card-tf-member">'
    +S.members.filter(function(m){return m.id!==tfM.id}).map(function(m){
      return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))
       +"</option>"}).join("")+"</select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="card-transfer-do" data-id="'+tfM.id
    +'" data-card="'+tfC.id+'">确认转赠</button></div>');break}
 case "card-transfer-do":{ensureMemberCfg();
   var tdM=memberById(id),tdTo=memberById(($("#card-tf-member")||{}).value);
   var tdC=tdM&&(tdM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(tdM&&tdTo&&tdC&&tdC.transferable){
    tdM.cards=tdM.cards.filter(function(c){return c.id!==tdC.id});
    tdTo.cards=tdTo.cards||[];tdTo.cards.push(tdC);
    memberLedger(tdM,"权益卡转赠",0,0,tdC.name+" 转给 "+tdTo.name);
    memberLedger(tdTo,"权益卡转入",0,0,tdC.name+" 来自 "+tdM.name);
    closeModal();render();flushSave();
    toast("已转赠给 "+tdTo.name)}break}
 case "card-refund":{ensureMemberCfg();
   var rfM=memberById(id),rfC=rfM&&(rfM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!rfM||!rfC)break;
   if(rfC.status==="已退款"){toast("这张卡已退款，不能重复退款");break}
   if(rfC.status==="注销"){toast("这张卡已注销，不能退款");break}
   if(rfC.refundRule==="none"){toast("这张卡不可退款");break}
   var rfAmt=0;
   if(rfC.refundRule==="full"){
    if((rfC.usesLeft||0)<(rfC.totalUses||rfC.usesLeft||0)){
     toast("已使用过，不能全额退");break}
    rfAmt=rfC.price||0}
   else rfAmt=(rfC.totalUses>0)
    ?Math.round((rfC.price||0)*(rfC.usesLeft||0)/rfC.totalUses*100)/100
    :(rfC.price||0);
   if(!(rfAmt>0)){toast("这张卡剩余可退金额为0，不能退款");break}
   rfC.status="已退款";rfC.usesLeft=0;
   rfM.balance=Math.round((rfM.balance+rfAmt)*100)/100;
   memberLedger(rfM,"权益卡退款",rfAmt,0,rfC.name+" 退到余额");
   render();flushSave();toast("已退款 "+rfAmt+" 到余额");break}
 case "card-renew":{ensureMemberCfg();
   var rnM=memberById(id),rnC=rnM&&(rnM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!rnM||!rnC)break;
   var rnPrice=rnC.renewPrice>0?rnC.renewPrice:(rnC.price||0);
   rnC.expireAt=addDaysStr(rnC.expireAt&&rnC.expireAt>today()
     ?rnC.expireAt:today(),rnC.validDays||180);
   rnC.usesLeft=(rnC.usesLeft||0)+(rnC.totalUses||0);
   if(rnC.status==="已退款")rnC.status="正常";
   memberLedger(rnM,"权益卡续卡",0,0,rnC.name+" 续卡价 "+rnPrice
    +" 有效期至 "+rnC.expireAt);
   render();flushSave();
   toast("续卡成功，有效期至 "+rnC.expireAt);break}
 case "level-downgrade-check":{ensureMemberCfg();
   var lvChanged=0;
   S.members.forEach(function(m){
    var before=m.level;applyAutoLevel(m);
    if(m.level!==before)lvChanged++});
   render();revealId("memberLevels");
   var _lvWhy="（降级方式："+({keep:"保级",expire:"到期降级"}[S.memberRules.downgradeMode]||"按累计消费")
    +"，自动升级"+(S.memberRules.autoUpgrade===false?"关":"开")+"）";
   toast(lvChanged?("升降级检查完成，"+lvChanged+" 位会员等级变动")
    :"升降级检查完成，等级无变动"+_lvWhy);break}
 }
}
