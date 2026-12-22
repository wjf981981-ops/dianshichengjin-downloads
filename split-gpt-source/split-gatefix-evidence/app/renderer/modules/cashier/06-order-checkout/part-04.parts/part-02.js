 var coMem=memberById(co.memberId);
 if(coMem){ensureMemberCfg();
  (c.memberCouponUsed||[]).forEach(function(mu){
   var mcUsed=mu.isCard?{id:mu.id,cardId:mu.cardId,name:mu.name,isCard:true}
    :(coMem.coupons||[]).filter(function(x){return x.id===mu.id})[0];
   if(!mcUsed)return;
    if(mcUsed.isCard){
     var usedCard=(coMem.cards||[]).filter(function(x){return x.id===mcUsed.cardId})[0];
     if(usedCard&&cardRecordUse(usedCard))
      memberLedger(coMem,"权益卡核销",-mu.amt,0,
       mcUsed.name+" · "+bill.id+" · 剩"+usedCard.usesLeft+"次");
     else{bill.cardOverUse=true;
      bill.couponAnomaly="权益卡次数不足仍抵扣（"+mcUsed.name+"），请核对";
      memberLedger(coMem,"权益卡核销异常",-mu.amt,0,
       mcUsed.name+" · "+bill.id+" 次数不足/已达限用，账单已标记异常")}}
    else if(mcUsed.used&&mcUsed.usedBillId&&mcUsed.usedBillId!==bill.id){
     /* 选券后另一台已核销同一张券: 本单抵扣已发生, 标记异常不覆盖首单记录 */
     bill.couponDup=true;
     bill.couponAnomaly="同一优惠券重复核销（券 "+mcUsed.id+"，首单 "+mcUsed.usedBillId+"），请核对";
     memberLedger(coMem,"用券异常",-mu.amt,0,
      mcUsed.name+" · "+bill.id+" 重复核销，首单 "+mcUsed.usedBillId)}
    else{mcUsed.used=true;mcUsed.usedAt=today();
     mcUsed.usedStoreId=S.currentStoreId||"";
     mcUsed.usedAmt=mu.amt;mcUsed.usedBillId=bill.id;
    if(!Array.isArray(S.couponUseLog))S.couponUseLog=[];
    S.couponUseLog.unshift({time:today()+" "+nowT(),name:mcUsed.name,
     type:mcUsed.type||"优惠券",member:coMem.name,phone:coMem.phone||"",
     amount:mu.amt,billId:bill.id,source:mcUsed.source||"",
     usedStoreId:S.currentStoreId||"",homeStoreId:coMem.storeId||""});
    S.couponUseLog=S.couponUseLog.slice(0,2000);
    var _tpl=S.coupons.filter(function(x){return x.id===mcUsed.tplId})[0];
    if(_tpl)_tpl.used=(_tpl.used||0)+1;
    memberLedger(coMem,"用券",-mu.amt,0,mcUsed.name+" · "+bill.id)}});
  if(c.balUsed){var principal=Math.max(0,coMem.balance-(coMem.giftBalance||0));
   if(coMem.consumeOrder==="principalFirst"){
    var fromGift=Math.max(0,c.balUsed-principal);
    coMem.giftBalance=Math.max(0,(coMem.giftBalance||0)-fromGift)}
   else coMem.giftBalance=Math.max(0,(coMem.giftBalance||0)-c.balUsed);
   coMem.balance-=c.balUsed;coMem.balanceUsedOnce=true;
   memberLedger(coMem,"储值消费",-c.balUsed,0,"结账抵扣 · "+bill.id)}
  if(c.pointsUsed){coMem.points=Math.max(0,(coMem.points||0)-c.pointsUsed);
   memberLedger(coMem,"积分抵扣",0,-c.pointsUsed,"结账抵扣 "+money(c.pointsAmt)+" · "+bill.id)}
  if(c.memberPromoAmt){
   memberLedger(coMem,"会员活动",0,0,
    "「"+c.memberPromoName+"」结账抵扣 "+money(c.memberPromoAmt)+" · "+bill.id);
   var usedMp=S.memberPromos.filter(function(p){return p.id===c.memberPromoId})[0];
   if(usedMp){mpRecordUse(usedMp,coMem,c.memberPromoAmt,c.payable);
    if(usedMp.giftPoints>0){coMem.points=(coMem.points||0)+usedMp.giftPoints;
     grantRecord({kind:"points",memberId:coMem.id,
      amount:usedMp.giftPoints,name:usedMp.name});
     memberLedger(coMem,"活动赠积分",0,usedMp.giftPoints,
      "「"+usedMp.name+"」· "+bill.id)}
    if(usedMp.type==="拉新有礼"&&usedMp.inviterGift>0&&coMem.invitedByPhone){
     var inviter=S.members.filter(function(x){
       return x.phone===coMem.invitedByPhone&&x.id!==coMem.id})[0];
     if(inviter){issueCouponTo(inviter,{name:usedMp.name+"邀请奖励",
       amount:usedMp.inviterGift,threshold:0},"拉新有礼");
      log("拉新有礼","邀请人 "+inviter.name+" 得 "+usedMp.inviterGift+" 券")}}}
   log("会员活动",coMem.name+" 「"+c.memberPromoName+"」抵 "+money(c.memberPromoAmt)+" · "+bill.id)}
  var bNote=birthdayPromoNote(coMem);
  if(bNote&&!c.memberPromoAmt)
   memberLedger(coMem,"生日礼",0,0,bNote+" · "+bill.id);
  var lv=levelOf(coMem),dbl=doublePointsPromo(coMem);
  var dblRate=mpPointsRate(dbl);
  var _consumeAmt=Math.round((c.payable+(c.balUsed||0)+(c.pointsAmt||0))*100)/100;
  bill.consumeAmt=_consumeAmt;
  var pts=Math.floor(_consumeAmt*lv.pointsRate*dblRate);
  bill.pointsEarned=pts;
  /* 并台多会员: 积分/累计消费按各桌归属金额比例分配, 主会员拿余数对齐总额 */
  var _owners=(bill.memberOwners||[]).filter(function(o){
    return memberById(o.memberId)});
  var _ptsPrimary=pts,_consumePrimary=_consumeAmt;
  if(_owners.length>1&&_owners.some(function(o){return o.memberId===coMem.id})){
   var _ownTotal=_owners.reduce(function(a,o){return a+(+o.amt||0)},0);
   bill.memberPointsAlloc=[];
   _owners.forEach(function(o){
    if(o.memberId===coMem.id)return;
    var _share=_ownTotal>0?(+o.amt||0)/_ownTotal:1/_owners.length;
    var _amtShare=Math.round(_consumeAmt*_share*100)/100;
    var _ptsShare=Math.floor(pts*_share);
    _amtShare=Math.min(_amtShare,Math.max(0,_consumePrimary));
    _ptsShare=Math.min(_ptsShare,Math.max(0,_ptsPrimary));
    _consumePrimary=Math.round((_consumePrimary-_amtShare)*100)/100;
    _ptsPrimary-=_ptsShare;
    var _om=memberById(o.memberId);
    _om.points=(_om.points||0)+_ptsShare;
    _om.totalSpent=Math.round(((_om.totalSpent||0)+_amtShare)*100)/100;
    _om.lastVisit=today();
    memberLedger(_om,"并台消费积分",0,_ptsShare,
     bill.id+" 并台归属 "+(o.tableName||"")+" 累计消费+"+money(_amtShare));
    var _upO=applyAutoLevel(_om);
    if(_upO)memberLedger(_om,"升级",0,0,"升级为"+_upO);
    bill.memberPointsAlloc.push({memberId:o.memberId,tableName:o.tableName||"",
     consumeAmt:_amtShare,points:_ptsShare})});
   bill.memberPointsAlloc.unshift({memberId:coMem.id,tableName:"",
    consumeAmt:_consumePrimary,points:_ptsPrimary})}
  coMem.points+=_ptsPrimary;bill.memberBalance=coMem.balance;bill.memberPoints=coMem.points;
  coMem.totalSpent=Math.round(((coMem.totalSpent||0)+_consumePrimary)*100)/100;
  coMem.lastVisit=today();
  memberLedger(coMem,"消费积分",0,_ptsPrimary,
   bill.id+" "+coMem.level+" "+lv.pointsRate+"倍"+(dbl?" 活动"+dblRate+"倍":"")
   +(c.memberSave?" 会员价省"+money(c.memberSave):""));
  var upTo=applyAutoLevel(coMem);
  if(upTo)memberLedger(coMem,"升级",0,0,"升级为"+upTo);
  mpCheckoutGrants(coMem,c.sub,c.payable,co.ctx);
  _grantCtx=null;
  log("会员消费",coMem.name+" "+coMem.phone+" 积分+"+_ptsPrimary+(upTo?" 升级"+upTo:""))}
 _grantCtx=null;
 var checkoutArea="";
 if(co.ctx==="table"){var t=coTable();
  if(t){checkoutArea=co.area||t.area||"";
   if(splitRemaining.length){
    var _paidKeys={};c.items.forEach(function(i){_paidKeys[i.key]=1});
    t.order=t.order.filter(function(i){return !_paidKeys[i.key]});
    /* 只扣本次实际抵扣的押金, 剩余留桌供后续结账抵扣 */
    t.deposit=Math.round(Math.max(0,(+t.deposit||co.deposit||0)-(c.depositUsed||0))*100)/100;
    t.prebillAt="";t.prebillSig="";
    curTable=t.id;view="biz";
    toast("分单结账成功，还剩 "+splitRemaining.length+" 道菜留在 "+t.name
     +(t.deposit?"，押金抵扣 "+money(c.depositUsed||0)+"，剩余押金 "+money(t.deposit)+" 留桌":""))}
   else{
    resCompleteForTable(t,bill.paid);
    [t].concat(linkMembers(t)).forEach(function(x){x.paidAt=nowT();x.prebillAt="";x.prebillSig=""});
    releaseLinks(t);
    if(bizSettings().autoClearTable&&!(+bizSettings().autoClearDelayMin>0)){t.status="free";t.order=[];t.people=0;t.deposit=0;t.openedAt="";t.openedAtISO="";t.memberId="";t.memberOwners=[];t.autoClearAt=0}
    else{t.status="paid";t.autoClearAt=(bizSettings().autoClearTable&&+bizSettings().autoClearDelayMin>0)?Date.now()+bizSettings().autoClearDelayMin*60000:0}
    curTable=null;view="biz"}}}
  else if(co.ctx==="fast"){S.fastCart=splitRemaining;
   var qn=S.seq.queue++;
   S.queue.push({num:qn,label:fastLabel()+(isRetailMode()?"取货":bizModeName()==="奶茶"?"取茶":bizModeName()==="咖啡"?"取咖":"取餐"),
    time:nowT(),status:"waiting",billId:bill.id,
    name:bill.memberName||"",phone:bill.memberPhone||"",
    items:bill.items.filter(function(i){return i.status!=="returned"})
     .map(function(i){return i.name+" x"+i.qty}).join("、")});
  bill.queueNum=qn;view="fast"}
 else if(co.ctx==="hold"){if(co.holdId)S.holds=S.holds.filter(function(h){return h.id!==co.holdId});view="holds"}
 coReleaseCheckoutClaims();
 closeModal();render();flushSave();
 playClickSound("pay");clickVibrate("pay");
 if(bill.creditAmt>0&&bill.paid<=0)
  announce("pay","挂账成功，应收 "+bill.creditAmt.toFixed(2)+" 元");
 else announce("pay","收款到账 "+bill.paid.toFixed(2)+" 元，"+bill.method+"支付");
 /* 结账确认后直接自动打印结账单到前台打印机（按桌台区域绑定），不再弹小票预览让收银员选打印/关闭 */
 var pj=(bizSettings().autoPrintBill&&printOn)
  ?enqueuePrint("结账单 "+bill.id,receiptText(bill),"前台",checkoutArea,
    {auto:true,copies:printCopies,drawer:drawerOn}):null;
 if(co.ctx==="fast"&&voiceCallCfg().printQr){
  var mkInfo={num:bill.queueNum,billId:bill.id,name:bill.memberName||"",
   phone:bill.memberPhone||"",
   items:bill.items.filter(function(i){return i.status!=="returned"})
    .map(function(i){return i.name+" x"+i.qty+(i.note?"（"+i.note+"）":"")}).join("\n")};
  enqueuePrint("制作单 "+bill.queueNum+"号",
   "制作单\n取餐号："+bill.queueNum+" 号\n"+nowT()
   +(mkInfo.name?"\n客户："+mkInfo.name+(mkInfo.phone?" "+mkInfo.phone:""):"")
   +"\n------------------------------\n"+mkInfo.items
   +"\n------------------------------\n"+callQrPayload(mkInfo)
   +"\n扫二维码自动叫号","厨房","")}
 var _smsEntry=checkoutSms(bill);
  var doneMsg=co.ctx==="fast"?("收款成功，取餐号 "+bill.queueNum+" 号")
  :(bill.creditAmt>0?("结账成功，实收 "+money(bill.paid)+"，挂账应收 "
    +money(bill.creditAmt)+"（"+(bill.sign||bill.method)+"）")
   :("结账成功 "+money(bill.paid)+"（"+bill.method+"）"));
 if(splitRemaining.length&&co.ctx==="table")doneMsg="分单结账成功 "+money(bill.paid);
 if(bill.depositRefund>0)doneMsg+="，应退押金 "+money(bill.depositRefund);
 if(bill.change>0)doneMsg+="，找零 "+money(bill.change);
 if(_smsEntry)doneMsg+=_smsEntry.status==="发送成功"?"，消费短信已发送":"，消费短信"+_smsEntry.status;
  toast(!pj?doneMsg+"，结账单未打印（打印开关已关）"
  :pj.skipped?doneMsg+"，结账单未打印（单据设置已关自动打印）"
  :doneMsg+"，结账单已送打印机（"+pj.printerName+"），打印结果看提示");
}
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

