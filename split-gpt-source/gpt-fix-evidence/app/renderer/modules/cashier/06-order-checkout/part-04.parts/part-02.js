function __fsc101411(__fsL101310){
if(__fsL101310.c.comboOn&&__fsL101310.c.comboPays.some(function(x){
   return x.method==="签单"||x.method==="挂账"})
  &&__fsL101310.ccfg.creditNeedName&&!(($("#co-sign")||{}).value||"").trim()){
  toast("组合支付含签单/挂账，要填签单/挂账人/单位");return {__r:1,v:undefined};}
if(__fsL101310.c.comboOn&&Math.abs(__fsL101310.c.comboSum-__fsL101310.c.payable)>=0.01){
  toast("组合支付合计 "+money(__fsL101310.c.comboSum)+" 不等于应收 "+money(__fsL101310.c.payable)+"，改对再确认");return {__r:1,v:undefined};}
__fsL101310._recEl=($("#co-received"));
if(__fsL101310._recEl&&__fsL101310._recEl.dataset&&__fsL101310._recEl.dataset.numInvalid){
  toast("实收金额不对，先改对再确认");return {__r:1,v:undefined};}
}
function __fsc101412(__fsL101310){
__fsL101310.received=(parseFloat((__fsL101310._recEl||{}).value)||0);
if(!isFinite(__fsL101310.received)||__fsL101310.received<0||__fsL101310.received>10000000){
  toast("实收金额不对");return {__r:1,v:undefined};}
__fsL101310.received=Math.round(__fsL101310.received*100)/100;
__fsL101310.cashDue=(coCashDue(__fsL101310.c));
if(__fsL101310._recEl&&__fsL101310.cashDue>0&&__fsL101310.received<__fsL101310.cashDue){
  if(__fsL101310.received>0){toast("现金实收不够现金应收 "+money(__fsL101310.cashDue)+"，先收够再确认");return {__r:1,v:undefined};}
  if(__fsL101310.ccfg.cashRequireReceived){
   toast("现金应收 "+money(__fsL101310.cashDue)+"，实收还没填，先填实收金额再确认");return {__r:1,v:undefined};}
  __fsL101310.received=__fsL101310.cashDue}
if(__fsL101310.cashDue<=0)__fsL101310.received=coReceivedExact(__fsL101310.c);
__fsL101310.printOn=(($("#co-print-on")||{}).checked!==false);
}
function __fsc101413(__fsL101310){
__fsL101310.printCopies=(Math.min(9,Math.max(1,parseInt(($("#co-print-copies")||{}).value,10)||1)));
__fsL101310.drawerOn=(($("#co-drawer-on")||{}).checked!==false);
__fsL101310.splitRemaining=(co.splitOn?co.order.filter(function(i){
  return co.splitKeys.indexOf(i.key)<0&&i.status!=="returned"}):[]);
__fsL101310.tbl0=(coTable());
__fsL101310._openHM=(/T/.test(String(co.openedAt||""))?String(co.openedAt).slice(11,16):String(co.openedAt||nowT()).slice(0,5));
__fsL101310.mkBill=(marketForTable(__fsL101310.tbl0,__fsL101310._openHM||nowT()));
__fsL101310.bill=(({id:(newBillId()),_u:(Date.now()),ts:(Date.now()),tz:(clockGuardTz()),tzOffset:(-new Date().getTimezoneOffset()),date:(localToday()>today()?localToday():today()),bizDate:(today()),time:(nowT()),label:(co.label),ctx:(co.ctx),tableId:(__fsL101310.tbl0?__fsL101310.tbl0.id:""),tableArea:__fsp101311(__fsL101310),checkoutKey:__fsp101312(__fsL101310),splitItemKeys:(co.splitOn?splitItemKeysOf(__fsL101310.c.items):[]),marketId:(__fsL101310.mkBill?__fsL101310.mkBill.id:""),marketName:(__fsL101310.mkBill?__fsL101310.mkBill.name:"其他时段"),items:(JSON.parse(JSON.stringify(__fsL101310.c.items))),subtotal:(__fsL101310.c.sub),discount:(__fsL101310.c.disc),coupon:(__fsL101310.c.coupon),discAmt:__fsp101313(__fsL101310),memberSave:__fsp101314(__fsL101310),promoName:__fsp101315(__fsL101310),promoOff:__fsp101316(__fsL101310),promoId:__fsp101317(__fsL101310),promoList:__fsp101318(__fsL101310),memberPromoName:__fsp101319(__fsL101310),memberPromoOff:__fsp101320(__fsL101310),memberPromoId:__fsp101321(__fsL101310),roomFee:__fsp101322(__fsL101310),minTopup:__fsp101323(__fsL101310),tableMin:__fsp101324(__fsL101310),tableType:__fsp101325(__fsL101310),deposit:__fsp101326(__fsL101310),depositRemain:__fsp101327(__fsL101310),memberOwners:(__fsL101310.tbl0?tableMemberOwners(__fsL101310.tbl0):[]),balUsed:(__fsL101310.c.balUsed),giftUsed:__fsp101328(__fsL101310),serviceFee:__fsp101329(__fsL101310),taxFee:__fsp101330(__fsL101310),tablewareFee:__fsp101331(__fsL101310),packFee:__fsp101332(__fsL101310),deliveryFee:__fsp101333(__fsL101310),tipFee:__fsp101334(__fsL101310),otherFee:__fsp101335(__fsL101310),pointsUsed:__fsp101336(__fsL101310),pointsAmt:__fsp101337(__fsL101310),prepaid:__fsp101338(__fsL101310),prepaidAcctId:__fsp101339(__fsL101310),prepaidAcctName:__fsp101340(__fsL101310),depositMethod:__fsp101341(__fsL101310),depositTradeNo:__fsp101342(__fsL101310),roundOff:__fsp101343(__fsL101310),payable:(__fsL101310.c.payable),payableTotal:__fsp101344(__fsL101310),creditAmt:__fsp101345(__fsL101310),creditPaid:(0),creditSettled:(false),_depInPaid:(1),_balInPaid:(1),paid:__fsp101346(__fsL101310),method:__fsp101347(__fsL101310),comboPays:__fsp101348(__fsL101310),received:(__fsL101310.received),change:(__fsL101310.cashDue>0?Math.max(0,Math.round((__fsL101310.received-__fsL101310.cashDue)*100)/100):0),depositUsed:__fsp101349(__fsL101310),depositRefund:__fsp101350(__fsL101310),aaN:__fsp101351(__fsL101310),aaEach:__fsp101352(__fsL101310),aaRest:__fsp101353(__fsL101310),aaRemN:__fsp101354(__fsL101310),split:(!!co.splitOn),people:__fsp101355(__fsL101310),waiter:__fsp101356(__fsL101310),openedAt:__fsp101357(__fsL101310),cashier:__fsp101358(__fsL101310),shift:(currentShiftLabel()),shiftNo:(shiftNoToday()),seqNo:(newBillSeqNo()),freeReason:__fsp101359(__fsL101310),note:__fsp101360(__fsL101310),invoice:__fsp101361(__fsL101310),sign:__fsp101362(__fsL101310),payTradeNo:(co._payVerified?co._payVerified.tradeNo:""),payOutTradeNo:(co._payVerified?co._payVerified.outTradeNo:""),payChannel:(co._payVerified?"真支付":"线下"),memberCouponId:__fsp101363(__fsL101310),memberCouponIds:__fsp101364(__fsL101310),memberCouponAmt:__fsp101365(__fsL101310),storeId:__fsp101366(__fsL101310),memberCouponUsedStoreId:__fsp101367(__fsL101310),memberId:__fsp101368(__fsL101310),stockDeducted:__fsp101369(__fsL101310),memberPhone:(memberById(co.memberId)?memberById(co.memberId).phone:""),memberName:(memberById(co.memberId)?memberById(co.memberId).name:""),memberCardNo:__fsp101370(__fsL101310),reverseCount:__fsp101371(__fsL101310),voided:(false)}));
if(__fsL101310.tbl0)__fsL101310.tbl0._reverseCount=0;
if(co.ctx==="fast")S._fastReverseCount=0;
co._done=true;
S.bills.unshift(__fsL101310.bill);
}
function __fsc101414(__fsL101310){
if(__fsL101310.bill.prepaid>0&&__fsL101310.bill.prepaidAcctId){
  __fsL101310._ppUse=(prepaidAcctById(__fsL101310.bill.prepaidAcctId));
  if(__fsL101310._ppUse){__fsL101310._ppUse.balance=Math.round(
    Math.max(0,(+__fsL101310._ppUse.balance||0)-__fsL101310.bill.prepaid)*100)/100;
   prepaidLedgerAdd("预付核销",__fsL101310._ppUse,__fsL101310.bill.prepaid,
    __fsL101310._ppUse.method||"",__fsL101310._ppUse.tradeNo||"","已核销",__fsL101310.bill.id,
    "结账抵扣 "+__fsL101310.bill.label)}}
if(__fsL101310.bill.depositUsed>0)
  depositLedgerAdd("押金抵扣",__fsL101310.bill.depositUsed,__fsL101310.bill.depositMethod,
   __fsL101310.bill.depositTradeNo,"已抵扣",
   {billId:__fsL101310.bill.id,tableId:__fsL101310.bill.tableId,name:__fsL101310.bill.memberName||"",
    table:__fsL101310.bill.label},"结账押金抵扣");
if(__fsL101310.bill.depositRefund>0)
  depositLedgerAdd("退押金",__fsL101310.bill.depositRefund,__fsL101310.bill.depositMethod,
   __fsL101310.bill.depositTradeNo,"已退",
   {billId:__fsL101310.bill.id,tableId:__fsL101310.bill.tableId,name:__fsL101310.bill.memberName||"",
    table:__fsL101310.bill.label},"结账退剩余押金");
billF={from:today(),to:today(),table:"",pay:"全部",shift:"全部班次"};
billLimit=50;
if(__fsL101310.bill.invoice&&__fsL101310.bill.invoice.on)invoiceIssue(__fsL101310.bill,{});
}
function __fsc101415(__fsL101310){
if(co._payVerified)payRecordUpdate(co._payVerified.outTradeNo,
  {status:"已支付已记账",billId:__fsL101310.bill.id});
if(co._pendingCoupon){__fsL101310._pc=(co._pendingCoupon);co._pendingCoupon=null;
  try{couponRedeem(__fsL101310._pc,"checkout")}catch(e){}}
log("结账",__fsL101310.bill.id+" "+__fsL101310.bill.label+" "+money(__fsL101310.bill.paid)+" "+__fsL101310.bill.method);
__fsL101310.coWaiter=(co.waiter||"");
opLog(__fsL101310.coWaiter||"收银台（老板）",__fsL101310.coWaiter?"服务员":"老板","结账",
  co.ctx==="table"?__fsL101310.bill.label:(co.ctx==="fast"?fastLabel():"挂单"),__fsL101310.bill.paid,
  __fsL101310.bill.method+"结账 · "+__fsL101310.bill.id+(__fsL101310.bill.discount<100?" · 折扣"+__fsL101310.bill.discount+"%":""));
ensureMarketingCfg();
ensureStockCfg();
__fsL101310.bill.grants=[];
_grantCtx={bill:__fsL101310.bill};
mktAfterCheckout(__fsL101310.bill,__fsL101310.c);
if(S.stockRules.autoDeduct){var __fso101378=__fsc101377(__fsL101310);if(__fso101378&&(__fso101378.__r||__fso101378.__b||__fso101378.__c))return __fso101378;}
__fsL101310.coMem=(memberById(co.memberId));
}
function __fsc101416(__fsL101310){
if(__fsL101310.coMem){var __fso101391=__fsc101387(__fsL101310);if(!__fso101391)__fso101391=__fsc101388(__fsL101310);if(!__fso101391)__fso101391=__fsc101389(__fsL101310);if(!__fso101391)__fso101391=__fsc101390(__fsL101310);if(__fso101391&&(__fso101391.__r||__fso101391.__b||__fso101391.__c))return __fso101391;}
_grantCtx=null;
__fsL101310.checkoutArea=("");
}
function __fsc101417(__fsL101310){
if(co.ctx==="table"){var __fso101393=__fsc101392(__fsL101310);if(__fso101393&&(__fso101393.__r||__fso101393.__b||__fso101393.__c))return __fso101393;}else{var __fso101395=__fsc101394(__fsL101310);if(__fso101395&&(__fso101395.__r||__fso101395.__b||__fso101395.__c))return __fso101395;}
coReleaseCheckoutClaims();
closeModal();
render();
flushSave();
playClickSound("pay");
clickVibrate("pay");
if(__fsL101310.bill.creditAmt>0&&__fsL101310.bill.paid<=0)
  announce("pay","挂账成功，应收 "+__fsL101310.bill.creditAmt.toFixed(2)+" 元");
 else announce("pay","收款到账 "+__fsL101310.bill.paid.toFixed(2)+" 元，"+__fsL101310.bill.method+"支付");
__fsL101310.pj=((bizSettings().autoPrintBill&&__fsL101310.printOn)
  ?enqueuePrint("结账单 "+__fsL101310.bill.id,receiptText(__fsL101310.bill),"前台",__fsL101310.checkoutArea,
    {auto:true,copies:__fsL101310.printCopies,drawer:__fsL101310.drawerOn}):null);
}
function __fsc101418(__fsL101310){
if(co.ctx==="fast"&&voiceCallCfg().printQr){
  __fsL101310.mkInfo=({num:__fsL101310.bill.queueNum,billId:__fsL101310.bill.id,name:__fsL101310.bill.memberName||"",
   phone:__fsL101310.bill.memberPhone||"",
   items:__fsL101310.bill.items.filter(function(i){return i.status!=="returned"})
    .map(function(i){return i.name+" x"+i.qty+(i.note?"（"+i.note+"）":"")}).join("\n")});
  enqueuePrint("制作单 "+__fsL101310.bill.queueNum+"号",
   "制作单\n取餐号："+__fsL101310.bill.queueNum+" 号\n"+nowT()
   +(__fsL101310.mkInfo.name?"\n客户："+__fsL101310.mkInfo.name+(__fsL101310.mkInfo.phone?" "+__fsL101310.mkInfo.phone:""):"")
   +"\n------------------------------\n"+__fsL101310.mkInfo.items
   +"\n------------------------------\n"+callQrPayload(__fsL101310.mkInfo)
   +"\n扫二维码自动叫号","厨房","")}
__fsL101310._smsEntry=(checkoutSms(__fsL101310.bill));
__fsL101310.doneMsg=(co.ctx==="fast"?("收款成功，取餐号 "+__fsL101310.bill.queueNum+" 号")
  :(__fsL101310.bill.creditAmt>0?("结账成功，实收 "+money(__fsL101310.bill.paid)+"，挂账应收 "
    +money(__fsL101310.bill.creditAmt)+"（"+(__fsL101310.bill.sign||__fsL101310.bill.method)+"）")
   :("结账成功 "+money(__fsL101310.bill.paid)+"（"+__fsL101310.bill.method+"）")));
if(__fsL101310.splitRemaining.length&&co.ctx==="table")__fsL101310.doneMsg="分单结账成功 "+money(__fsL101310.bill.paid);
if(__fsL101310.bill.depositRefund>0)__fsL101310.doneMsg+="，应退押金 "+money(__fsL101310.bill.depositRefund);
if(__fsL101310.bill.change>0)__fsL101310.doneMsg+="，找零 "+money(__fsL101310.bill.change);
if(__fsL101310._smsEntry)__fsL101310.doneMsg+=__fsL101310._smsEntry.status==="发送成功"?"，消费短信已发送":"，消费短信"+__fsL101310._smsEntry.status;
toast(!__fsL101310.pj?__fsL101310.doneMsg+"，结账单未打印（打印开关已关）"
  :__fsL101310.pj.skipped?__fsL101310.doneMsg+"，结账单未打印（单据设置已关自动打印）"
  :__fsL101310.doneMsg+"，结账单已送打印机（"+__fsL101310.pj.printerName+"），打印结果看提示");
}
function finishCheckoutNow(){var __fsL101310={__this:this,__args:arguments};var __hs=[__fsc101396,__fsc101397,__fsc101398,__fsc101399,__fsc101400,__fsc101401,__fsc101402,__fsc101403,__fsc101404,__fsc101405,__fsc101406,__fsc101407,__fsc101408,__fsc101409,__fsc101410,__fsc101411,__fsc101412,__fsc101413,__fsc101414,__fsc101415,__fsc101416,__fsc101417,__fsc101418];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101310);if(__o&&__o.__r)return __o.v}}
function memberJoinUrl(){
 var link=((S.store.orderLink||"").trim()||(S.store.memberLink||"").trim());
 if(link)return link.split("#")[0]+"#join";
 var acc=(S.storeAccounts||[]).filter(function(x){return x.id===S.currentStoreId})[0];
 return "JOIN:"+(acc&&acc.merchantId?acc.merchantId:S.store.name)}
/* 扫码抽奖营销：商家设置奖品文案视频定位并发布云端，不单独生成桌贴码；
   客人扫已有桌码进点餐页，页内抽奖入口领文案自愿发布，确认后抽奖领券码，记录同步回本机，
   手机号是会员的自动发券进卡包，非会员凭券码结账核销。 */
function lotteryCfg(){if(!S.store.lottery)S.store.lottery={enabled:true,title:"扫码抽奖",
 copies:"这家店太好吃了，推荐大家来尝尝！\n打卡这家宝藏小店，味道绝了！",
 video_url:"",location:"",douyin_account:"",
 prizes:[{name:"满100减15券",threshold:100,amount:15,weight:60,stock:200,days:30},
 {name:"满200减40券",threshold:200,amount:40,weight:30,stock:50,days:30},
 {name:"免单券",threshold:0,amount:100,weight:2,stock:3,days:15},
 {name:"满50减5券",threshold:50,amount:5,weight:100,stock:500,days:30}]};
 return S.store.lottery}
function lotteryHtml(){var L=lotteryCfg(),recs=S.lotteryRecords||[];
 var h='<div class="card" id="mktLottery" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
 +'<div class="row"><h3 style="margin:0;font-size:19px">扫码抽奖 · 领券</h3>'
 +'<label class="row" style="gap:6px"><input type="checkbox" id="lot-on" '+(L.enabled?"checked":"")+'>开启</label>'
 +'<span class="grow"></span><span class="muted">已抽 '+recs.length+' 人</span></div>'
 +'<div class="grid2" style="margin-top:12px">'
 +'<label class="f"><span>活动标题</span><input id="lot-title" value="'+esc(L.title)+'"></label>'
 +'<label class="f"><span>宣传账号</span><input id="lot-dy" value="'+esc(L.douyin_account||"")+'" placeholder="@店名"></label>'
 +'<label class="f"><span>门店定位</span><input id="lot-loc" value="'+esc(L.location||"")+'" placeholder="店名 + 地址"></label>'
 +'<label class="f"><span>视频素材链接</span><input id="lot-video" value="'+esc(L.video_url||"")+'" placeholder="mp4 直链或视频页链接"></label></div>'
 +'<label class="f"><span>宣传文案（一行一条，客人随机领一条）</span><textarea id="lot-copies" rows="3">'+esc(L.copies||"")+'</textarea></label>'
 +'<h4 style="margin:14px 0 8px">奖品</h4>'
 +(L.prizes||[]).map(function(p,i){
   return '<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">'
   +'<input id="lot-pn-'+i+'" value="'+esc(p.name)+'" style="flex:2;min-width:140px" aria-label="奖品名">'
   +'<label>满<input id="lot-pt-'+i+'" type="number" value="'+(p.threshold||0)+'" style="width:76px"></label>'
   +'<label>减<input id="lot-pa-'+i+'" type="number" value="'+(p.amount||0)+'" style="width:76px"></label>'
   +'<label>权重<input id="lot-pw-'+i+'" type="number" value="'+(p.weight||1)+'" style="width:70px"></label>'
   +'<label>库存<input id="lot-ps-'+i+'" type="number" value="'+(p.stock==null?"":p.stock)+'" placeholder="不限" style="width:80px"></label>'
   +'<label>有效天<input id="lot-pd-'+i+'" type="number" value="'+(p.days||30)+'" style="width:70px"></label></div>'}).join("")
 +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
 +'<button class="btn pri big" data-lottery-act="publish">保存并发布</button>'
 +'<button class="btn big" data-lottery-act="sync">同步抽奖记录</button>'
 +'</div>'
 +'<p class="muted">扫点餐码进抽奖</p>'
 +'<div class="row" style="margin-top:14px"><input id="lot-redeem" placeholder="券码核销" style="max-width:220px">'
 +'<button class="btn" data-lottery-act="redeem">核销</button></div>'
 +(recs.length?'<table class="tbl" style="margin-top:12px"><thead><tr><th>手机号</th><th>奖品</th><th>券码</th><th>状态</th><th>日期</th></tr></thead><tbody>'
   +recs.slice(0,20).map(function(r){return '<tr><td>'+esc(maskPhone(r.phone))+'</td><td>'+esc(r.prize_name)
     +'</td><td>'+esc(r.coupon_code)+'</td><td>'+(r.status==="used"?"已核销":"未使用")
     +(r.issuedLocal?" · 已发会员卡包":"")+'</td><td>'+esc(r.day||"")+'</td></tr>'}).join("")
   +'</tbody></table>':"")
 +'</div>';
 return h}
function lotteryCollect(){var L=lotteryCfg();
 L.enabled=$("#lot-on").checked;L.title=$("#lot-title").value.trim()||"扫码抽奖";
 L.douyin_account=$("#lot-dy").value.trim();L.location=$("#lot-loc").value.trim();
 L.video_url=$("#lot-video").value.trim();L.copies=$("#lot-copies").value;
 L.prizes=(L.prizes||[]).map(function(p,i){var sv=$("#lot-ps-"+i).value;
  return{name:$("#lot-pn-"+i).value.trim()||p.name,
   threshold:parseFloat($("#lot-pt-"+i).value)||0,amount:parseFloat($("#lot-pa-"+i).value)||0,
   weight:parseFloat($("#lot-pw-"+i).value)||0,stock:sv===""?null:parseInt(sv,10),
   days:parseInt($("#lot-pd-"+i).value,10)||30}}).filter(function(p){return p.weight>0});
 return L}
function lotteryPublish(){var L=lotteryCollect();save();
 if(!cloudToken()){toast("先云端登录再发布扫码抽奖");return}
 cloudReq("/api/lottery/campaign",{relay:true,method:"POST",body:{
  enabled:L.enabled,title:L.title,store_name:S.store.name,copies:L.copies,
  video_url:L.video_url,location:L.location,douyin_account:L.douyin_account,prizes:L.prizes}})
 .then(function(){delete S.store.lotteryCode;save();render();revealId("mktLottery");
  toast("扫码抽奖已发布，客人扫桌码在点餐页抽奖")})
 .catch(function(e){toast("发布失败："+e.message)})}
function lotterySync(){if(!cloudToken()){toast("先云端登录再同步");return}
 cloudReq("/api/lottery/records",{relay:true}).then(function(d){
  var old={};(S.lotteryRecords||[]).forEach(function(r){old[r.coupon_code]=r});
  var issued=0;
  S.lotteryRecords=(d.records||[]).map(function(r){
   var prev=old[r.coupon_code];r.issuedLocal=!!(prev&&prev.issuedLocal);
   if(!r.issuedLocal&&r.status==="unused"){
    var m=(S.members||[]).filter(function(x){return x.phone===r.phone})[0];
    if(m&&typeof issueCouponTo==="function"){
     issueCouponTo(m,{name:r.prize_name,amount:r.amount,threshold:r.threshold,days:r.days},"扫码抽奖");
     r.issuedLocal=true;issued++}}
   return r});
  save();render();revealId("mktLottery");
  toast("抽奖记录 "+S.lotteryRecords.length+" 条"+(issued?"，已发会员卡包 "+issued+" 张":""))})
 .catch(function(e){toast("同步失败："+e.message)})}
function lotteryRedeem(){var code=($("#lot-redeem").value||"").trim().toUpperCase();
 if(!code){toast("填券码");return}
 if(!cloudToken()){toast("先云端登录再核销");return}
 cloudReq("/api/lottery/redeem",{relay:true,method:"POST",body:{coupon_code:code}})
 .then(function(d){toast("已核销："+d.record.prize_name+" "+d.record.phone);lotterySync()})
 .catch(function(e){toast("核销失败："+e.message)})}
document.addEventListener("click",function(e){
 var b=e.target.closest?e.target.closest("[data-lottery-act]"):null;if(!b)return;
 e.stopPropagation();var act=b.getAttribute("data-lottery-act");
 if(act==="publish")lotteryPublish();
 else if(act==="sync")lotterySync();
 else if(act==="redeem")lotteryRedeem();
},true);
/* 扫码抽奖已并入「小程序」模块，营销页不再重复放 */

function renderQrs(){
 $$("[data-qr]:not([data-done])").forEach(function(el){
  if(el.getAttribute("data-done"))return;
  var text=el.getAttribute("data-qr");if(!text)return;
  var size=parseInt(el.getAttribute("data-size"),10)||176;
  try{if(window.QRCode){new QRCode(el,{text:text,width:size,height:size,
    colorDark:el.getAttribute("data-dark")||"#000000",colorLight:"#ffffff",
    correctLevel:QRCode.CorrectLevel.M});el.setAttribute("data-done","1")}
   else el.innerHTML='<div class="muted" style="word-break:break-all">'+esc(text)+"</div>"}
  catch(e){try{new QRCode(el,{text:text,width:size,height:size,
     colorDark:el.getAttribute("data-dark")||"#000000",colorLight:"#ffffff",
     correctLevel:QRCode.CorrectLevel.L});el.setAttribute("data-done","1")}
   catch(e2){el.innerHTML='<div class="muted" style="word-break:break-all">'+esc(text)+"</div>"}}})}
/* 单据编辑：纸宽/字号/页眉页脚/显示开关，恢复默认一键还原格式 */
var RECEIPT_DEF={paper:"80",font:14,header:"",footer:"谢谢光临，欢迎再来",
 showLogo:true,showQr:true,showPhone:true,showAddr:true,showTail:true,
 logoSize:58,qrSize:118,lineHeight:1.6,marginMm:2,align:"left",adText:""};
function receiptTailLines(){
 var cfg=ensureReceiptCfg();if(cfg.showTail===false)return[];
 var st=S.store,sb=S.sysBrand||{name:"点食成金",sub:"收银点餐系统"};
 var hc=hqContact();
 var maint=hc.maint
  ||(hc.phone?"维护电话 "+hc.phone+(hc.wechat?" / 微信 "+hc.wechat:""):"")
  ||(S.settings&&S.settings.serviceMeeting?"微信会议 "+S.settings.serviceMeeting:"");
 var lines=[st.name];
 if(st.phone)lines.push("电话 "+st.phone);
 lines.push((sb.name||"点食成金")+(sb.sub||"收银点餐系统"));
 lines.push("系统维护："+(maint||"联系系统内客服"));
 return lines}
function ensureReceiptCfg(){
 if(!S.receiptCfg)S.receiptCfg=Object.assign({},RECEIPT_DEF);
 Object.keys(RECEIPT_DEF).forEach(function(k){
  if(S.receiptCfg[k]===undefined)S.receiptCfg[k]=RECEIPT_DEF[k]});
 return S.receiptCfg}

