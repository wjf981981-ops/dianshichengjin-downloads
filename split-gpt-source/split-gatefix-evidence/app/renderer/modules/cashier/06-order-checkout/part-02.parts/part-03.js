function coCalc(){
 var ccfg=ensureCheckoutCfg(),pcfg=ensurePriceCfg();
 var items=coItems();
 var sub=orderTotal(items);
 function val(id){var el=document.getElementById(id);
  var v=el?parseFloat(el.value):0;return isFinite(v)?v:0}
 var disc=val("co-disc")||100;disc=disc<1?100:Math.min(100,disc);/* 负折扣无效按不打折，防钳成1% */
 var m=memberById(co.memberId);
 ensureMemberCfg();
 var mode=S.memberRules.priceMode||"both";
 var memberSave=(m&&mode!=="level"&&!co.noMemberPrice)?memberPriceSave(items,m):0;
 /* 参与范围：菜品可设不参与折扣/券/积分/服务费 */
 function partSub(flag){
  return items.filter(function(i){
   if(i.status==="returned"||isGiftItem(i))return false;
   var d=dishById(i.dishId);return !d||d[flag]!==false})
  .reduce(function(a,i){return a+i.price*i.qty},0)}
 var discBase=Math.max(0,partSub("discountable")-memberSave);
 var noDiscBase=Math.max(0,sub-memberSave-discBase);
 var amt=discBase*disc/100+noDiscBase;
 var discAmt=Math.min(Math.max(0,amt),Math.max(0,val("co-disc-amt")));amt-=discAmt;
 var servicePct=Math.min(100,Math.max(0,val("co-service-pct")));
 var serviceFee=Math.round(partSub("serviceable")*servicePct)/100;
 var taxPct=Math.min(100,Math.max(0,val("co-tax-pct")));
 var taxFee=pcfg.taxIncluded?0:Math.round(sub*taxPct)/100;
 var tablewareFee=Math.max(0,val("co-tableware")),packFee=Math.max(0,val("co-pack")),
  deliveryFee=Math.max(0,val("co-delivery")),tipFee=Math.max(0,val("co-tip")),otherFee=Math.max(0,val("co-other"));
 amt+=serviceFee+taxFee+tablewareFee+packFee+deliveryFee+tipFee+otherFee;
 var couponRaw=Math.max(0,val("co-coupon-amt"));
 var coupon=Math.max(0,Math.min(couponRaw,partSub("couponable")+serviceFee,Math.max(0,amt)));
 amt-=coupon;
 ensureMarketingCfg();
 var promoSel=$("#co-promo");
 var promoCalc=mktCheckoutCalc(promoSel?promoSel.value:"",sub,items,coupon,
  memberSave,deliveryFee,Math.floor(val("co-points")));
 var promoOff=Math.min(promoCalc.off,Math.max(0,amt));
 amt-=promoOff;
 var crossBlocked=memberCrossBlocked(m);
 var mcList=coMemberCoupons(),mc=mcList[0]||null,memberCouponAmt=0,memberCouponReason="",memberCouponUsed=[];
 var _promoNoStack=promoOff>0&&mcList.some(function(x){return !x.isCard})
  &&promoCalc.list.some(function(x){
   var _pp=S.promos.filter(function(q){return q.id===x.id})[0];
   return _pp&&(!S.mktRules.stackCoupon||!_pp.stackCoupon)});
 if(_promoNoStack){
  var _curMk=marketForTable(coMarketTable(),nowT());
  var _bothBound=_curMk&&promoCalc.list.some(function(x){
    return marketBindingsFor("promos",x.id).some(function(mk){
     return mk.id===_curMk.id})})
   &&mcList.some(function(x){return marketBindingsFor("coupons",x.tplId||"").some(function(mk){
     return mk.id===_curMk.id})});
  if(_bothBound)_promoNoStack=false}
 var _noStackCouponUsed=false;
 if(mcList.length&&_promoNoStack)memberCouponReason="会员券未抵：活动与优惠券叠加未开启，本单只抵了活动。要一起抵，去营销活动→活动规则打开「活动可与优惠券叠加」，并在该活动里打开「可与优惠券叠加」";
 else if(mcList.length&&crossBlocked)memberCouponReason="跨店通用未开启";
 else mcList.forEach(function(mc1){
  if(_noStackCouponUsed&&!mc1.isCard){
   if(!memberCouponReason)memberCouponReason=mc1.name
    +"：本单已用不可叠加券，不能再叠加其他优惠券";
   return}
  var _ck=mc1.isCard?cardCheck(mc1.card,items,sub,co.ctx)
   :couponCheck(mc1,items,sub,co.ctx,coupon+promoOff+discAmt+memberCouponAmt);
  if(_ck.ok&&amt>0){var _a=Math.min(_ck.amt,Math.max(0,amt));
   _a=Math.round(_a*100)/100;
   if(_a>0){memberCouponAmt=Math.round((memberCouponAmt+_a)*100)/100;amt-=_a;
    memberCouponUsed.push({id:mc1.id,name:mc1.name,amt:_a,isCard:!!mc1.isCard,cardId:mc1.cardId||""});
    if(!mc1.isCard&&(mc1.stackable===false
     ||(((S.coupons||[]).filter(function(x){return x.id===mc1.tplId})[0]||{})
       .stackable===false)))_noStackCouponUsed=true}}
  else if(!memberCouponReason)memberCouponReason=mc1.name+"："+_ck.reason});
 window.__mpDeliveryFee=deliveryFee;
 var mpOff=_noStackCouponUsed?{off:0,promo:null}
  :memberPromoOffFor(m,sub,items,co.ctx,coupon+promoOff+discAmt+memberCouponAmt),
  memberPromoAmt=0;
 if(mpOff.off>0){memberPromoAmt=Math.min(mpOff.off,Math.max(0,amt));
  amt-=memberPromoAmt}
 /* 桌台类型包间费+最低消费补差：消费(优惠后、积分/押金/余额抵扣前)
    不满低消补到低消，包间费另计；分单不重复收(整桌口径待分单合并) */
 var roomFee=0,minTopup=0,tableMin=0,tableTypeName="";
 if(co.ctx==="table"&&!co.splitOn&&sub>0){
  var _tblFee=coTable();
  var _tyFee=_tblFee?(S.types||[]).filter(function(x){
   return x.name===_tblFee.type})[0]:null;
  if(_tyFee){tableTypeName=_tyFee.name||"";
   roomFee=Math.max(0,Math.round((parseFloat(_tyFee.fee)||0)*100)/100);
   tableMin=Math.max(0,parseFloat(_tyFee.min)||0);
   if(tableMin>0)minTopup=Math.round(
    Math.max(0,tableMin-Math.max(0,amt))*100)/100;
   amt=Math.round((Math.max(0,amt)+roomFee+minTopup)*100)/100}}
 var pointsWanted=Math.floor(val("co-points")),pointsUsed=0,pointsAmt=0;
 if(m&&!crossBlocked&&ccfg.allowPoints&&pointsWanted>0){
  var maxByPct=Math.floor(Math.max(0,amt)*(ccfg.pointsMaxPct||50)/100
   *(ccfg.pointsPerYuan||100));
  pointsUsed=Math.min(pointsWanted,m.points||0,maxByPct);
  pointsAmt=Math.round(pointsUsed/(ccfg.pointsPerYuan||100)*100)/100;
  amt-=pointsAmt}
 var prepaidRaw=Math.max(0,val("co-prepaid")),prepaid=0,
  prepaidAcctId=($("#co-prepaid-acct")||{}).value||"",
  prepaidError="";
 if(prepaidRaw>0){
  if(!ccfg.allowPrepaid)prepaidError="预付抵扣未开启，不能抵扣";
  else{var _ppV=prepaidValidate(
    prepaidAcctId?prepaidAcctById(prepaidAcctId):null,
    prepaidRaw,co.memberId||"");
   if(!_ppV.ok)prepaidError=_ppV.error;
   else prepaid=Math.min(prepaidRaw,Math.max(0,amt))}}
 amt-=prepaid;
 var depositUsed=Math.min(Math.max(0,co.deposit||0),Math.max(0,amt));
 depositUsed=Math.round(depositUsed*100)/100;
 var depositRefund=Math.round((Math.max(0,co.deposit||0)-depositUsed)*100)/100;
 /* 分单结账还有菜留在桌上: 只扣本次实际抵扣, 剩余押金留桌不退不清零 */
 var _splitRemain=!!(co.splitOn&&co.ctx==="table"&&(co.order||[]).some(function(i){
   return i.status!=="returned"&&(co.splitKeys||[]).indexOf(i.key)<0}));
 var depositRemain=_splitRemain?depositRefund:0;
 if(_splitRemain)depositRefund=0;
 amt-=depositUsed;
 var balUsed=0,giftUsed=0;
 if(m&&!crossBlocked&&(!m.cardStatus||m.cardStatus==="正常")&&($("#co-use-balance")||{}).checked){
  balUsed=Math.min(Math.max(0,m.balance||0),Math.max(0,amt));
  if(m.firstUsePct>0&&!m.balanceUsedOnce)
   balUsed=Math.min(balUsed,Math.round(Math.max(0,amt)*m.firstUsePct)/100);
  /* 记录本单余额抵扣里赠送/本金各多少，退款按原比例退回 */
  var _principal=Math.max(0,(m.balance||0)-(m.giftBalance||0));
  giftUsed=m.consumeOrder==="principalFirst"
   ?Math.max(0,balUsed-_principal)
   :Math.min(m.giftBalance||0,balUsed);
  giftUsed=Math.round(giftUsed*100)/100;
  amt-=balUsed;co.member=m}
 var beforeRound=Math.max(0,amt),roundOff=0;
 var rmEl=$("#co-round-mode"),rm=rmEl?rmEl.value:"biz";
 if(rm==="biz")rm=bizSettings().roundMode;
 if(rm==="floorJiao")amt=Math.floor(amt*10)/10;
 else if(rm==="roundJiao")amt=Math.round(amt*10)/10;
 else if(rm==="floorYuan")amt=Math.floor(amt);
 amt=Math.max(0,decRound(amt,2));
 roundOff=decRound(beforeRound-amt,2);
 var isFree=co.method==="免单";
 if(isFree){amt=0;balUsed=0;giftUsed=0;pointsUsed=0;pointsAmt=0;
  prepaid=0;prepaidAcctId="";prepaidError="";depositUsed=0;
  depositRefund=_splitRemain?0:Math.max(0,co.deposit||0);
  depositRemain=_splitRemain?Math.max(0,co.deposit||0):0;
  memberCouponAmt=0;memberCouponUsed=[];coupon=0;roomFee=0;minTopup=0}
 var aaN=Math.max(1,parseInt(val("co-aa"),10)||1);
 var _aaFen=Math.round(amt*100),
  _aaBase=aaN>1?Math.floor(_aaFen/aaN):_aaFen,
  _aaRem=aaN>1?_aaFen-_aaBase*aaN:0;
 var comboOn=!!($("#co-combo-on")||{}).checked,comboPays=[];
 if(comboOn){[1,2,3].forEach(function(n){
   var mm=document.getElementById("co-combo-m"+n),aa=val("co-combo-a"+n);
   if(mm&&aa>0){var _ex=comboPays.filter(function(x){return x.method===mm.value})[0];
    if(_ex)_ex.amount=Math.round((_ex.amount+aa)*100)/100;
    else comboPays.push({method:mm.value,amount:Math.round(aa*100)/100})}})}
 return{sub:sub,items:items,disc:disc,discAmt:discAmt,discOff:Math.round(discBase*(1-disc/100)*100)/100,
  coupon:coupon+memberCouponAmt,memberCouponAmt:memberCouponAmt,memberCouponReason:memberCouponReason,memberCouponUsed:memberCouponUsed,
  promoOff:promoOff,promoId:promoCalc.id,promoList:promoCalc.list,
  promoName:promoCalc.name,memberSave:memberSave,
  memberPromoAmt:memberPromoAmt,
  memberPromoId:mpOff.promo?mpOff.promo.id:"",
  memberPromoName:mpOff.promo?mpOff.promo.name:"",
  balUsed:balUsed,giftUsed:giftUsed,serviceFee:serviceFee,servicePct:servicePct,
  taxFee:taxFee,taxPct:taxPct,tablewareFee:tablewareFee,packFee:packFee,
  deliveryFee:deliveryFee,tipFee:tipFee,otherFee:otherFee,
  roomFee:roomFee,minTopup:minTopup,tableMin:tableMin,tableType:tableTypeName,
  pointsUsed:pointsUsed,pointsAmt:pointsAmt,prepaid:prepaid,prepaidAcctId:prepaid>0?prepaidAcctId:"",prepaidError:prepaidError,depositUsed:depositUsed,depositRefund:depositRefund,depositRemain:depositRemain,
  roundOff:roundOff,roundMode:rm,aaN:aaN,
  aaEach:aaN>1?(_aaBase+(_aaRem>0?1:0))/100:amt,
  aaRest:aaN>1?_aaBase/100:amt,aaRemN:_aaRem,
  comboOn:comboOn,comboPays:comboPays,
  comboSum:Math.round(comboPays.reduce(function(a,x){return a+x.amount},0)*100)/100,
  pointsBase:partSub("pointsable"),payable:amt};
}
function memberPriceSave(order,member){var s=0;
 order.forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);if(!d||d.member==null)return;
  var mp=mpDishPrice(d,member);var unit=i.weight?(d.price-mp)*i.weight:(d.price-mp);
  if(unit>0)s+=unit*i.qty});
 return Math.round(s*100)/100}
function cardCycleKey(card,at){var d=at?new Date(at):new Date();
 if(isNaN(d.getTime()))d=new Date();
 if(card.cycle==="monthly")return d.getFullYear()+"-"+(d.getMonth()+1);
 if(card.cycle==="weekly"){
  var onejan=new Date(d.getFullYear(),0,1);
  return d.getFullYear()+"-W"+Math.ceil((((d-onejan)/86400000)
   +onejan.getDay()+1)/7)}
 return ""}
function cardCycleReset(card){
 if(!card||!card.cycle||!(card.cycleUses>0))return;
 var key=cardCycleKey(card);
 if(card.cycleKey!==key){card.cycleKey=key;card.usesLeft=card.cycleUses}}
function memCardUsable(card){cardCycleReset(card);
 return card&&card.status!=="冻结"&&card.status!=="注销"
  &&card.status!=="已退款"
  &&(card.usesLeft==null||card.usesLeft>0)
  &&(!card.expireAt||localToday()<=card.expireAt)}
function cardCheck(card,items,sub,ctx){
 if(!memCardUsable(card))return{ok:false,amt:0,reason:"卡不可用"};
 if(card.storeScope&&card.storeScope!=="全部"
  &&card.storeScope!==S.currentStoreId)
  return{ok:false,amt:0,reason:"仅限指定门店使用"};
 if(card.dailyLimit>0&&card.dailyUsed
  &&card.dailyUsed.date===localToday()
  &&card.dailyUsed.n>=card.dailyLimit)
  return{ok:false,amt:0,reason:"今日已达限用次数"};
 return couponCheck({threshold:card.threshold||0,channels:card.channels||"",
  weekdays:card.weekdays||"",timeFrom:card.timeFrom||"",
  timeTo:card.timeTo||"",dishId:card.dishId||"",dishName:card.dishName||"",
  cat:card.cat||"",amount:card.amount||0,
  type:card.discount>0&&card.discount<10?"折扣券":"满减券",
  discountRate:card.discount||0,maxOff:card.maxOff||0,
  expireAt:card.expireAt||""},items,sub,ctx,0)}
function cardRecordUse(card){
 /* 原子核销: 次数已用完/今日限用已满时拒绝, 不再扣成负数或超限 */
 if(!card)return false;
 if(card.usesLeft!=null&&card.usesLeft<=0)return false;
 if(card.dailyLimit>0&&card.dailyUsed
    &&card.dailyUsed.date===localToday()
    &&card.dailyUsed.n>=card.dailyLimit)return false;
 if(card.usesLeft!=null)card.usesLeft=Math.max(0,card.usesLeft-1);
 if(!card.dailyUsed||card.dailyUsed.date!==localToday())
  card.dailyUsed={date:localToday(),n:0};
 card.dailyUsed.n++;card._lastUseAt=Date.now();return true}
function couponCheck(c,items,sub,ctx,otherOff,table){
 if(!c)return{ok:false,amt:0,reason:""};
 var _mkc=couponMarketCheck(c,table===undefined?coMarketTable():table);
 if(!_mkc.ok)return{ok:false,amt:0,reason:_mkc.reason};
 if(!grpStoreOk(c))return{ok:false,amt:0,reason:"本店不可用"};
 var _cpLvl=c.level||(((S.coupons||[]).filter(function(x){
   return x.id===c.tplId})[0]||{}).level)||"";
 if(_cpLvl&&_cpLvl!=="全部会员"&&_cpLvl!=="全部"){
  var _cpMem=(typeof co!=="undefined"&&co&&co.memberId)
   ?memberById(co.memberId):null;
  if(!_cpMem||_cpMem.level!==_cpLvl)
   return{ok:false,amt:0,reason:"仅限"+_cpLvl+"会员使用"}}
 if(sub<(c.threshold||0))return{ok:false,amt:0,reason:"未满"+c.threshold+"元"};
 var chName=ctx==="fast"?"自提":ctx==="delivery"?"外卖":"堂食";
 if(c.channels&&c.channels.split(",").indexOf(chName)<0)
  return{ok:false,amt:0,reason:"仅限"+c.channels+"使用"};
 var td=localToday();
 if(c.effectiveAt&&td<c.effectiveAt)return{ok:false,amt:0,reason:c.effectiveAt+"起可用"};
 if(c.expireAt&&td>c.expireAt)return{ok:false,amt:0,reason:"已过期"};
 if(c.weekdays){var wd=String(new Date().getDay());
  if(c.weekdays.split(",").indexOf(wd)<0)return{ok:false,amt:0,reason:"今天不可用"}}
 if(c.timeFrom||c.timeTo){var hm=nowT().slice(0,5);
  if(!inTimeWindow(hm,c.timeFrom||"",c.timeTo||""))
   return{ok:false,amt:0,reason:"不在可用时段 "+(c.timeFrom||"")+"-"+(c.timeTo||"")}}
 if(c.stackable===false&&otherOff>0)
  return{ok:false,amt:0,reason:"不可与其他优惠叠加"};
 var amt=0;
 if(c.type==="菜品券"||c.type==="兑换券"||c.dishId||c.cat){
  var line=0;
  (items||[]).forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);
   if(c.dishId&&i.dishId!==c.dishId)return;
   if(!c.dishId&&c.cat&&(!d||d.cat!==c.cat))return;
   line+=i.price*i.qty});
  if(line<=0)return{ok:false,amt:0,reason:"未点"+(c.dishName||c.cat||"指定菜品")};
  amt=c.amount>0?Math.min(c.amount,line):line;
 }else if(c.type==="折扣券"&&(c.discountRate>0&&c.discountRate<10)){
  amt=Math.round(sub*(1-c.discountRate/10)*100)/100;
  if(c.maxOff>0)amt=Math.min(amt,c.maxOff);
 }else amt=c.amount||0;
 amt=Math.round(amt*100)/100;
 return{ok:amt>0,amt:amt,reason:amt>0?"":"无抵扣金额"}}
function billReverseLeaders(){
 var out=[],seen={};
 function add(name,phone,title){
  phone=String(phone||"").replace(/[^0-9]/g,"");
  if(phone.length<11||seen[phone])return;seen[phone]=1;
  out.push({name:name||"领导",phone:phone,title:title||""})}
 try{(cxEnsure().people||[]).forEach(function(p){
  var r=personRole(p);
  if(/店长|经理|老板|总经理|主管|领导/.test((p.title||"")+" "+(r?r.name:"")))
   add(p.name,p.phone||p.mobile||p.tel,p.title||(r?r.name:""))})}catch(e){}
 var a=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 add("老板",a&&(a.phone||a.account),"老板");
 add("门店",S.store.phone,"门店");
 return out}
function billReverseAuthPhone(sel){
 var leaders=billReverseLeaders();
 if(sel){var f=leaders.filter(function(x){return x.phone===sel})[0];
  if(f)return f.phone}
 return leaders.length?leaders[0].phone:""}
function billReverseReasonModal(b){
 var reasons=["结错桌台","金额错误","支付方式错误","优惠/折扣漏用","会员漏选","菜品错误需改单","客人要求加菜","重复结账","发票问题","误操作","其他"];
 showModal("<h2>反结账原因</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · "+esc(b.label)+" · "+money(b.paid)+"。写明原因才能反结账，原因记入操作日志。</p>"
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin:10px 0">'
  +reasons.map(function(r){return '<button class="btn" data-act="bill-reverse-reason-pick" data-r="'+esc(r)+'">'+esc(r)+"</button>"}).join("")
  +"</div>"
  +'<label class="f"><span>反结账原因（必填，可手写补充）</span><textarea id="brr-reason" rows="3" placeholder="点上面常用原因，或直接写"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="bill-reverse-reason-do" data-id="'+b.id+'">确认反结账</button></div>')}
function billReverseAuthModal(b){
 var leaders=billReverseLeaders(),phone=billReverseAuthPhone(),mgr=(S.checkoutCfg||{}).managerCode||"";
 showModal("<h2>反结账授权</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · "+esc(b.label)+" · "+money(b.paid)
  +"。店长授权码或短信验证码，任一通过才能反结账。"
  +(phone?" 选领导手机号发验证码授权":" 还没绑领导手机号（人员里填店长/经理手机号）")
  +(mgr?"":" 店长授权码还没设置（结账参数里设）")+"</p>"
  +'<label class="f"><span>店长授权码</span><input id="bra-mgr" type="password" autocomplete="off"></label>'
  +(leaders.length?'<label class="f"><span>领导手机号</span><select id="bra-phone" aria-label="领导手机号">'
   +leaders.map(function(x){return '<option value="'+x.phone+'">'+esc(x.name)
    +(x.title?"（"+esc(x.title)+"）":"")+" "+esc(maskPhone(x.phone))+"</option>"}).join("")
   +"</select></label>":"")
  +'<div class="row"><input id="bra-code" class="grow" inputmode="numeric" placeholder="短信验证码" aria-label="短信验证码">'
  +'<button class="btn" data-act="bill-reverse-code" data-id="'+b.id+'">发送验证码</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="bill-reverse-auth-do" data-id="'+b.id+'">授权并反结账</button></div>')}
