/* split-deep2: modules/shared/01-core-state.js 第788-1571行 (part 2/3), 须按 loader 顺序加载, 函数体逐字未改 */
function sendMemberSms(members,content,kind){ensureMemberCfg();
 var n=0;
 members.forEach(function(m){
  var entry=smsEnqueue({time:today()+" "+nowT(),memberId:m.id,
   phone:m.phone||"",name:m.name,
   text:content.replace(/\{姓名\}/g,m.name).replace(/\{店名\}/g,S.store.name)
    .replace(/\{等级\}/g,m.level).replace(/\{积分\}/g,m.points)
    .replace(/\{余额\}/g,money(m.balance)),
   kind:kind||"会员短信"});
  if(m.id)memberLedger(m,"短信",0,0,(kind||"会员短信")+" · "+entry.status
   +(entry.failReason?"（"+entry.failReason+"）":"")
   +" · 扣"+entry.billed+"条");
  if(entry.status==="发送成功"||String(entry.status).indexOf("待发送")===0)n++});
 S.smsQueue=S.smsQueue.slice(0,1000);
 log("会员短信",(kind||"会员短信")+" "+n+" 人");
 return n}

/* 提成人：办卡/储值可选经理等人员，默认当前登录人，小票必打提成人 */
function commissionPeople(){var out=[],seen={};
 function add(n){n=String(n||"").trim();if(n&&!seen[n]){seen[n]=1;out.push(n)}}
 try{add(loginPersonName())}catch(e){}
 try{(cxEnsure().people||[]).forEach(function(x){add(x&&x.name)})}catch(e){}
 (S.staff||S.employees||[]).forEach(function(x){add(x&&x.name)});
 if(!out.length)out.push("经理");return out}
function commissionFieldHtml(id,cur){var people=commissionPeople();
 cur=cur||people[0];
 return '<label class="f"><span>提成人</span><select id="'+id+'" aria-label="提成人">'
  +people.map(function(n){return '<option'+(n===cur?" selected":"")+'>'+esc(n)+"</option>"}).join("")
  +"</select></label>"}
function printMemberTicket(m,title,amt,gift,pts,method,commission){
 commission=commission||m.commissionPerson||loginPersonName()||"经理";
 var lines=[S.store.name,title,"------------------------------",
  "会员："+m.name+"  "+(m.level||""),
  "卡号："+(m.cardNo||"")+(m.phone?"  手机："+maskPhone(m.phone):""),
  "日期："+today()+" "+nowT()];
 if(amt)lines.push((title.indexOf("储值")>=0?"储值金额：":"开卡储值：")+money(amt));
 if(m.cardFee>0&&title.indexOf("储值")<0)lines.push("开卡费："+money(m.cardFee)+(m.cardFeeMethod?"（"+m.cardFeeMethod+"）":""));
 if(gift)lines.push("赠送金额："+money(gift));
 if(pts)lines.push("赠送积分："+pts);
 if(method)lines.push("收款方式："+method);
 lines.push("余额："+money(m.balance||0)+"  积分："+(m.points||0));
 lines.push("提成人："+commission);
 lines.push("操作人："+(loginPersonName()||commission));
 lines.push("------------------------------","谢谢光临，欢迎再来");
 return enqueuePrint(title+" "+m.name,lines.join("\n"),"前台","",
  {auto:true,ticketType:title.indexOf("储值")>=0?"stored":"member"})}
/* 结账短信：会员结账后自动排队发送；通道未接通如实标待发送，不假装收到 */
function checkoutSms(bill){try{
 if(S.settings&&S.settings.smsCheckout===false)return null;
 var phone=bill.memberPhone||"";
 if(!/^1[3-9]\d{9}$/.test(String(phone).replace(/[\s-]/g,"")))return null;
 var m=bill.memberId?memberById(bill.memberId):null;
 var text="【"+S.store.name+"】您本次消费"+money(bill.paid)+"（"+bill.method+"）"
  +(bill.label?"，"+bill.label:"")+"，单号"+bill.id
  +(m?"，余额"+money(m.balance||0)+"，积分"+(m.points||0):"")+"。谢谢光临！";
 var entry=smsEnqueue({time:today()+" "+nowT(),memberId:bill.memberId||"",
  phone:phone,name:bill.memberName||"",text:text,kind:"结账短信",billId:bill.id});
 if(m)memberLedger(m,"短信",0,0,"结账短信 · "+entry.status
  +(entry.failReason?"（"+entry.failReason+"）":""));
 return entry}catch(e){return null}}
function billDbQuery(from,to){try{
 if(!(window.dscjDb&&window.dscjDb.bigPage))return 0;
 var key=testMode?"pcpos_test_v1":"pcpos_v1";
 var fromTs=from?new Date(from+"T00:00:00").getTime():0;
 var toTs=to?new Date(to+"T23:59:59").getTime():Date.now();
 var have={};(S.bills||[]).forEach(function(b){have[b.id]=b});var added=0;
 var _totalAll=0,_fetchedAll=0;
 [false,true].forEach(function(arch){
  var offset=0,total=null,guard=0;
  while(guard++<200){
   var r=window.dscjDb.bigPage(key,"bills",{archive:arch,fromTs:fromTs,toTs:toTs,limit:1000,offset:offset});
   if(!r||!r.ok)break;
   if(total==null){total=(typeof r.total==="number")?r.total:(r.rows||[]).length;_totalAll+=total}
   var rows=r.rows||[];_fetchedAll+=rows.length;
   rows.forEach(function(b){
    if(b&&b.id&&!have[b.id]){S.bills.push(b);have[b.id]=b;added++}});
   offset+=rows.length;
   if(!rows.length||offset>=total)break}});
 window._billDbQueryInfo={total:_totalAll,fetched:_fetchedAll,added:added,from:from||"",to:to||""};
 if(_fetchedAll<_totalAll){try{toast("账单共 "+_totalAll+" 单，只取到 "+_fetchedAll+" 单，还有 "+(_totalAll-_fetchedAll)+" 单没取全，报表/导出会少单，请缩小日期范围再查")}catch(e){}}
 if(added)S.bills.sort(function(a,b){
  return String(b.date||"")+String(b.time||"")<String(a.date||"")+String(a.time||"")?-1:1});
 return added}catch(e){return 0}}
function birthdayInDays(m){if(!m.birthday)return null;
 var p=String(m.birthday).slice(-5).split("-");if(p.length!==2)return null;
 var now=new Date(),y=now.getFullYear();
 var d=new Date(y,parseInt(p[0],10)-1,parseInt(p[1],10));
 var t0=new Date(y,now.getMonth(),now.getDate());
 if(d<t0)d=new Date(y+1,parseInt(p[0],10)-1,parseInt(p[1],10));
 return Math.round((d-t0)/86400000)}
function memberLevelsSorted(){ensureMemberCfg();
 return S.memberLevels.slice().sort(function(a,b){return a.threshold-b.threshold})}
/* 商家已有等级：会员里实际存在的等级（没有会员的等级不在会员查询下拉里出现） */
function existingMemberLevels(){var has={};
 (S.members||[]).forEach(function(m){if(m&&m.level)has[m.level]=1});
 return memberLevelsSorted().filter(function(l){return has[l.name]})}
function levelOf(m){var lv=memberLevelsSorted();
 return lv.filter(function(l){return l.name===(m&&m.level)})[0]||lv[0]}
function nextLevelOf(m){var lv=memberLevelsSorted(),cur=levelOf(m);
 for(var i=0;i<lv.length;i++)if(lv[i].threshold>cur.threshold)return lv[i];return null}
function memberPromoActive(p,table){if(!p.on)return false;
 if(!promoMarketOk(p,table||null))return false;
 var t=localToday();
 if(!S.mktRules||S.mktRules.autoOnline!==false){
  if(p.start&&t<p.start)return false;if(p.end&&t>p.end)return false}
 if(p.channelStrict&&p.channel&&S.mktChannels
  &&S.mktChannels[p.channel]===false)return false;
 if(p.weekdays&&p.weekdays.split(",").indexOf(String(new Date().getDay()))<0)
  return false;
 if(p.cycleType==="monthly"&&p.cycleDay>0
  &&new Date().getDate()!==p.cycleDay)return false;
 if(p.cycleType==="weekly"&&p.cycleDay!=null&&p.cycleDay!==""
  &&new Date().getDay()!==p.cycleDay)return false;
 return true}
function storeRecOf(id){return (S.storeAccounts||[]).filter(function(x){
 return x.id===id})[0]||null}
function groupStoreIdsOf(storeId){var rec=storeRecOf(storeId);
 if(!rec||!rec.groupId)return[];
 return (S.storeAccounts||[]).filter(function(x){
  return x.groupId===rec.groupId}).map(function(x){return x.id})}
function grpStoreOk(item){if(!item)return true;
 if(Array.isArray(item.storeIds)&&item.storeIds.length)
  return item.storeIds.indexOf(S.currentStoreId)>=0;
 if(Array.isArray(item.storeIds)&&!item.storeIds.length)return true;/* 不选门店=全部门店(含本店)，新建活动默认生效 */
 /* 未设适用门店=集团旗下全店；当前店不在任何集团（或与集团无关）不生效。
    本机无集团门店时（单店）本店活动照常生效 */
 var cur=storeRecOf(S.currentStoreId);
 if(cur&&cur.groupId)return true;
 var hasGroupStores=(S.storeAccounts||[]).some(function(x){return x.groupId});
 if(cur&&!cur.groupId&&hasGroupStores)return false;
 return true}
function memberCrossBlocked(m){
 if(!m||!m.storeId||!S.currentStoreId||m.storeId===S.currentStoreId)
  return false;
 if(S.memberRules&&S.memberRules.crossStore===false)return true;
 var home=storeRecOf(m.storeId),cur=storeRecOf(S.currentStoreId);
 if(!home||!cur||!home.groupId||home.groupId!==cur.groupId)return true;
 var g=(S.groups||[]).filter(function(x){return x.id===cur.groupId})[0];
 if(g){
  if(g.sync&&g.sync.member===false)return true;
  var sel=g.syncStores&&g.syncStores.member;
  if(Array.isArray(sel)&&(sel.indexOf(m.storeId)<0
   ||sel.indexOf(S.currentStoreId)<0))return true}
 return false}
function memberPromoAudienceOk(p,m){
 if(!grpStoreOk(p))return false;
 if(!m)return false;
 if(p.level&&p.level!=="全部会员"&&p.level!==m.level)return false;
 if(p.tag&&memAutoTags(m).indexOf(p.tag)<0)return false;
 if(p.rfm&&typeof memSegment==="function"&&memSegment(m)!==p.rfm)return false;
 if(Array.isArray(p.storeIds)&&p.storeIds.length&&p.storeIds.indexOf(S.currentStoreId)<0)return false;if(p.storeScope&&p.storeScope!=="全部"&&p.storeScope!=="全部门店"&&p.storeScope!==S.currentStoreId&&!(Array.isArray(p.storeIds)&&p.storeIds.length))return false;
 if(p.balanceMin>0&&(m.balance||0)<p.balanceMin)return false;
 if(p.cardType&&p.cardType!=="全部"&&(m.cardType||"个人卡")!==p.cardType)return false;
 if(p.segName&&(m.tags||[]).indexOf(p.segName)<0
  &&!(typeof memSegment==="function"&&memSegment(m)===p.segName))return false;
 return true}
function memberPromoFor(m,type,table){ensureMemberCfg();
 return S.memberPromos.filter(function(p){return p.type===type&&memberPromoActive(p,table)
  &&memberPromoAudienceOk(p,m)})[0]}
function mpTimeOk(p){if(!p.timeFrom&&!p.timeTo)return true;
 var hm=nowT().slice(0,5);
 return inTimeWindow(hm,p.timeFrom||"",p.timeTo||"")}
function mpChannelOk(p,ctx){if(!p.channels)return true;
 var ch=ctx==="fast"?"自提":ctx==="delivery"?"外卖":"堂食";
 return p.channels.split(",").indexOf(ch)>=0}
function mpLimitOk(p,m){
 if(p.quota>0&&(p.used||0)>=p.quota)return false;
 if(p.budget>0&&(p.offTotal||0)>=p.budget)return false;
 if(m&&p.perLimit>0&&((m.promoCounts||{})[p.id]||0)>=p.perLimit)return false;
 if(m&&p.dailyLimit>0){var d=(m.promoDaily||{})[p.id];
  if(d&&d.date===localToday()&&d.n>=p.dailyLimit)return false}
 return true}
function mpRecordUse(p,m,off,revenue){if(!p)return;
 promoStatRecord("mpromo",p,off,revenue,1);
 p.used=(p.used||0)+1;
 p.offTotal=Math.round(((p.offTotal||0)+(off||0))*100)/100;
 p.revenue=Math.round(((p.revenue||0)+(revenue||0))*100)/100;
 if(m){if(!m.promoCounts)m.promoCounts={};
  m.promoCounts[p.id]=(m.promoCounts[p.id]||0)+1;
  if(!m.promoDaily)m.promoDaily={};
  var d=m.promoDaily[p.id];
  if(!d||d.date!==localToday())d=m.promoDaily[p.id]={date:localToday(),n:0};
  d.n++}}
function mpLineBase(p,items){
 if(!p.dishId&&!p.cat)return null;
 var line=0;
 (items||[]).forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);
  if(p.dishId&&i.dishId!==p.dishId)return;
  if(p.cat&&(!d||d.cat!==p.cat))return;
  line+=i.price*i.qty});
 return line}
function mpBirthdayDiff(m){if(!m||!m.birthday)return null;
 var now=new Date(),b=String(m.birthday).slice(-5).split("-");
 if(b.length<2)return null;
 var bd=new Date(now.getFullYear(),parseInt(b[0],10)-1,parseInt(b[1],10));
 var t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 return Math.round((t0-bd)/86400000)}
function mpBirthdayOk(p,m){var diff=mpBirthdayDiff(m);if(diff==null)return false;
 var ahead=p.birthdayAwardAhead||0;
 if(p.birthdayRange==="month"){
  var now=new Date(),b=String(m.birthday).slice(-5).split("-");
  if(now.getMonth()+1!==parseInt(b[0],10)){
   /* 提前发奖跨到上月末 */
   if(!(ahead>0&&diff<0&&diff>=-ahead))return false}
  return true}
 if(p.birthdayRange==="week"){
  var now2=new Date(),bd=new Date(now2.getFullYear(),
   parseInt(String(m.birthday).slice(-5).split("-")[0],10)-1,
   parseInt(String(m.birthday).slice(-5).split("-")[1],10));
  var dow=(bd.getDay()+6)%7;
  var mon=new Date(bd);mon.setDate(bd.getDate()-dow-ahead);
  var sun=new Date(bd);sun.setDate(bd.getDate()+(6-dow));
  var t0=new Date(now2.getFullYear(),now2.getMonth(),now2.getDate());
  return t0>=mon&&t0<=sun}
 return diff>=-(p.birthdayBefore||0)-ahead&&diff<=(p.birthdayAfter||0)}
function mpPointsRate(p){return p?(p.pointsRate>0?p.pointsRate:(p.gift>0?p.gift:2)):1}
function doublePointsPromo(m){var p=memberPromoFor(m,"会员日双倍积分",coMarketTable());
 return p&&mpTimeOk(p)&&mpLimitOk(p,m)?p:null}
function rechargePromo(m){
 var p=memberPromoFor(m,"充值赠送")||memberPromoFor(m,"储值套餐");
 if(!p)return null;
 var hasTier=(p.tiers||[]).some(function(t){return t.amt>0&&t.gift>0});
 return (hasTier||(p.amt>0&&p.gift>0))&&mpLimitOk(p,m)?p:null}
/* 会员活动结账自动抵扣：专享满减/自定义/会员日折扣/权益卡/拉新有礼（新会员首单）/
   生日礼（生日窗口内），等级、日期、星期、时段、渠道、菜品/分类、满额、限次、
   名额、预算、叠加都对上才抵，多个同时符合取抵得最多的一个 */
function memberPromoOffFor(m,sub,items,ctx,otherOff){
 if(!m)return{off:0,promo:null};
 ensureMemberCfg();
 var cands=[];
 S.memberPromos.forEach(function(p){
  if(!memberPromoActive(p,coMarketTable()))return;
  if(!memberPromoAudienceOk(p,m))return;
  if(!mpTimeOk(p)||!mpChannelOk(p,ctx))return;
  if(!mpLimitOk(p,m))return;
  if(p.stackable===false&&(otherOff||0)>0)return;
  if(p.amt>0&&sub<p.amt&&p.type!=="小额储值当餐折扣")return;
  var typeOk=p.type==="会员专享满减"||p.type==="自定义"
   ||p.type==="会员日折扣"||p.type==="权益卡"||p.type==="满折"
   ||p.type==="买2赠1"||p.type==="第二件半价"||p.type==="N件X元"
   ||p.type==="低价换购"||p.type==="储值免单"
   ||p.type==="小额储值当餐折扣"||p.type==="免配送费"
   ||p.type==="首单有礼"&&!S.bills.some(function(b){
      return b.memberPhone===m.phone&&!b.voided})
   ||p.type==="节日有礼"||p.type==="推荐有礼"&&m.joinedAt===today()
     &&!S.bills.some(function(b){return b.memberPhone===m.phone&&!b.voided})
   ||(p.type==="拉新有礼"&&m.joinedAt===today()
     &&!S.bills.some(function(b){return b.memberPhone===m.phone&&!b.voided}))
   ||(p.type==="生日礼"&&mpBirthdayOk(p,m));
  if(!typeOk)return;
  var line=mpLineBase(p,items);
  if(line!=null&&line<=0)return;
  var rewardBase=p.rewardScope?Math.max(0,sub-(otherOff||0)):sub;
  if(p.amt>0&&rewardBase<p.amt)return;
  var base=line!=null?line:rewardBase,off=0;
  var units=[];
  (items||[]).forEach(function(i){
   if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);
   if(p.dishId&&i.dishId!==p.dishId)return;
   if(p.cat&&(!d||d.cat!==p.cat))return;
   for(var u=0;u<i.qty;u++)units.push(i.price)});
  units.sort(function(a,b){return b-a});
  if(p.type==="买2赠1"){
   var groups=Math.floor(units.length/3);
   for(var g=0;g<groups;g++)
    off+=p.giftPriceMode==="high"?units[g*3]:units[g*3+2]}
  else if(p.type==="第二件半价"){
   for(var g2=1;g2<units.length;g2+=2)off+=units[g2]*0.5}
  else if(p.type==="N件X元"&&p.nQty>0&&p.nPrice>0){
   var ng=Math.floor(units.length/p.nQty);
   for(var g3=0;g3<ng;g3++){
    var sum=0;for(var k=0;k<p.nQty;k++)sum+=units[g3*p.nQty+k];
    off+=Math.max(0,sum-p.nPrice)}}
  else if(p.type==="低价换购"){
   var swap=(items||[]).filter(function(i){
     return i.dishId===p.giftDishId&&i.status!=="returned"})[0];
   if(!swap)return;
   off=Math.max(0,swap.price-(p.swapPrice||0))}
  else if(p.type==="储值免单"){
   var todayRecharge=allMemberLedger().filter(function(x){
     return x.memberId===m.id&&x.type==="储值"
      &&String(x.time).slice(0,10)===localToday()})
    .reduce(function(a,x){return a+(x.amount||0)},0);
   if(todayRecharge<sub*(p.rechargeMultiple||3))return;
   off=sub}
  else if(p.type==="小额储值当餐折扣"){
   var todayRecharge2=allMemberLedger().filter(function(x){
     return x.memberId===m.id&&x.type==="储值"
      &&String(x.time).slice(0,10)===localToday()})
    .reduce(function(a,x){return a+(x.amount||0)},0);
   if(todayRecharge2<(p.amt||0))return;
   off=p.discountRate>0&&p.discountRate<10
    ?Math.round(base*(1-p.discountRate/10)*100)/100:(p.gift||0)}
  else if(p.type==="免配送费"){
   if(ctx!=="delivery")return;
   off=Math.min(p.gift>0?p.gift:1e9,(window.__mpDeliveryFee||0));
   if(off<=0)return}
 else if(p.type==="N件X元")base=(p.nQty||"N")+"件 "+(p.nPrice||"X")+"，结账自动抵扣";
 else if(p.type==="消费有礼"||p.type==="节日有礼"||p.type==="首单有礼"
  ||p.type==="结账推送券包")
  base=({single:"单次满 "+(p.amt||0),every:"每满 "+(p.amt||0),
    accum:"累计满 "+(p.amt||0),count:"消费满 "+(p.condCount||1)+" 次"})[p.condType||"single"]
   +" 赠"+[p.giftPoints>0?p.giftPoints+"积分":"",
     p.giftBalance>0?"余额 "+p.giftBalance:"",
     p.giftGrowth>0?p.giftGrowth+"成长值":"",
     (p.couponName||p.gift>0)?(p.couponQty||1)+"张"
      +(p.couponName?"「"+p.couponName+"」":""+p.gift+"券"):""]
    .filter(Boolean).join("+")+"，结账自动到账";
 else if(p.type==="签到有礼")base="连续签到满 "+(p.signDays||1)+" 天赠"
  +((p.couponName||p.gift>0)?(p.couponName?"「"+p.couponName+"」":""+p.gift+"券"):"礼品");
 else if(p.type==="抽奖活动")base="消费满 "+(p.amt||0)+" 可抽奖，奖项："+(p.prizes||"");
 else if(p.type==="储值有礼")base="储值满 "+(p.amt||0)+" 赠"
  +(p.couponName?"「"+p.couponName+"」":""+p.gift+"券")+"，储值自动到账";
 else if(p.type==="储值助力返现")base="邀请好友储值，双方返现储值额 "
  +(p.cashbackPct||0)+"% 到赠送余额";
 else if(p.type==="充值送会员")base="储值满 "+(p.amt||0)+" 送"
  +(p.giftLevel||"")+"等级"+(p.giftLevelDays?" "+p.giftLevelDays+"天":"");
 else if(p.type==="储值分销")base="推荐会员储值，推荐人得佣金储值额 "
  +(p.commissionPct||0)+"% 到赠送余额";
 else if(p.type==="评价有礼")base="评价后赠"
  +((p.couponName||p.gift>0)?(p.couponName?"「"+p.couponName+"」":""+p.gift+"券"):"礼品");
 else if(p.discountRate>0&&p.discountRate<10)
   off=Math.round(base*(1-p.discountRate/10)*100)/100;
  else off=((p.type==="拉新有礼"||p.type==="推荐有礼")&&p.inviteeGift>0)
   ?p.inviteeGift:(p.gift||0);
  if(line!=null)off=Math.min(off,line);
  if(p.maxOff>0)off=Math.min(off,p.maxOff);
  if(p.budget>0)off=Math.min(off,Math.round((p.budget-(p.offTotal||0))*100)/100);
  off=Math.round(off*100)/100;
  if(off>0)cands.push({off:off,promo:p})});
 cands.sort(function(a,b){return b.off-a.off});
 return cands.length?cands[0]:{off:0,promo:null}}
function mpGrantCombo(p,m,times,source){
 times=Math.max(1,times||1);var granted=0;
 for(var t=0;t<times;t++){
  if(!mpLimitOk(p,m))break;
  var qty=Math.max(1,p.couponQty||1),tpl=null;
  if(p.couponId)tpl=(S.coupons||[]).filter(function(c){return c.id===p.couponId})[0];
  if(tpl)for(var i=0;i<qty;i++){
   var c=issueCouponTo(m,tpl,source||p.name);
   if(p.packGapDays>0&&i>0){c.expireAt=couponDatePlus((tpl.days||30)+p.packGapDays*i)}
   tpl.stock=Math.max(0,(tpl.stock||0)-1);tpl.issued=(tpl.issued||0)+1}
  else if(p.gift>0&&(p.type==="消费有礼"||p.type==="节日有礼"
    ||p.type==="首单有礼"||p.type==="结账推送券包"||p.type==="签到有礼"
    ||p.type==="评价有礼"||p.type==="抽奖活动"))
   for(var j=0;j<qty;j++){
    var c2=issueCouponTo(m,{name:p.name,amount:p.gift,threshold:p.amt||0},
     source||p.name);
    if(p.packGapDays>0&&j>0)c2.expireAt=couponDatePlus(30+p.packGapDays*j)}
  if(p.giftPoints>0){m.points=(m.points||0)+p.giftPoints;
   grantRecord({kind:"points",memberId:m.id,amount:p.giftPoints,name:p.name});
   memberLedger(m,"活动赠积分",0,p.giftPoints,p.name)}
  if(p.giftBalance>0){m.balance+=p.giftBalance;
   m.giftBalance=(m.giftBalance||0)+p.giftBalance;
   grantRecord({kind:"balance",memberId:m.id,amount:p.giftBalance,name:p.name});
   memberLedger(m,"活动赠余额",p.giftBalance,0,p.name)}
  if(p.giftGrowth>0){m.growth=(m.growth||0)+p.giftGrowth;
   grantRecord({kind:"growth",memberId:m.id,amount:p.giftGrowth,name:p.name});
   memberLedger(m,"活动赠成长值",0,0,p.name+" +"+p.giftGrowth+"成长值")}
  mpRecordUse(p,m,(p.giftBalance||0),0);granted++}
 return granted}
function mpCheckoutGrants(m,sub,payable,ctx){
 ensureMemberCfg();ensureMarketingCfg();
 S.memberPromos.forEach(function(p){
  if(["消费有礼","节日有礼","首单有礼","结账推送券包"].indexOf(p.type)<0)return;
  if(!memberPromoActive(p)||!memberPromoAudienceOk(p,m))return;
  if(!mpTimeOk(p)||!mpChannelOk(p,ctx)||!mpLimitOk(p,m))return;
  if(p.type==="首单有礼"&&S.bills.some(function(b){
    return b.memberPhone===m.phone&&!b.voided}))return;
  var base=p.rewardScope?payable:sub,times=0;
  if(!m.promoProgress)m.promoProgress={};
  var prog=m.promoProgress[p.id]||(m.promoProgress[p.id]={amt:0,n:0});
  if(p.condType==="every"&&p.amt>0)times=Math.floor(base/p.amt);
  else if(p.condType==="accum"&&p.amt>0){
   prog.amt+=base;times=Math.floor(prog.amt/p.amt);
   if(times>0)prog.amt-=times*p.amt}
  else if(p.condType==="count"){
   prog.n++;var need=p.condCount||1;
   times=Math.floor(prog.n/need);if(times>0)prog.n-=times*need}
  else times=(p.amt<=0||base>=p.amt)?1:0;
  /* 阶梯返券：多阶梯只返最高档 */
  var tiers=(p.tiers||[]).filter(function(t){return t.amt>0&&t.gift>0&&base>=t.amt})
   .sort(function(a,b){return b.amt-a.amt});
  if(tiers.length&&times>0){
   issueCouponTo(m,{name:p.name,amount:tiers[0].gift,threshold:0},p.name);
   mpRecordUse(p,m,0,payable);times=0}
  if(times>0){var g=mpGrantCombo(p,m,times,p.name);
   if(g){var rec=S.memberPromos.filter(function(x){return x.id===p.id})[0];
    if(rec){rec.revenue=Math.round(((rec.revenue||0)+payable)*100)/100;
     promoStatRecord("mpromo",rec,0,payable,0)}
    log("会员活动",m.name+"「"+p.name+"」赠送已到账")}}})}
function mpSignin(p,m){
 if(!m.signin)m.signin={last:"",streak:0,total:0};
 var t=localToday();
 if(m.signin.last===t)return{ok:false,msg:"今天已签到"};
 var y=new Date();y.setDate(y.getDate()-1);
 var yStr=fmtLocalDate(y);
 m.signin.streak=(m.signin.last===yStr)?m.signin.streak+1:1;
 m.signin.last=t;m.signin.total++;
 memberLedger(m,"签到",0,0,p.name+" 连续"+m.signin.streak+"天");
 var need=p.signDays||1,granted=0;
 if(m.signin.streak%need===0)granted=mpGrantCombo(p,m,1,"签到有礼");
 return{ok:true,streak:m.signin.streak,granted:granted}}
function birthdayPromoNote(m){
 var p=memberPromoFor(m,"生日礼");
 if(!p||!mpBirthdayOk(p,m))return "";
 return p.desc||("生日礼：赠"+(p.giftDishName||"冰粉")+"一份")}
function mpApplyOpenGift(m){ensureMemberCfg();ensureMarketingCfg();
 var p=memberPromoFor(m,"开卡礼");
 if(!p||!mpLimitOk(p,m))return null;
 var qty=Math.max(1,p.couponQty||1),tpl=null;
 if(p.couponId)tpl=(S.coupons||[]).filter(function(c){return c.id===p.couponId})[0];
 if(tpl){for(var i=0;i<qty;i++){issueCouponTo(m,tpl,"开卡礼");
   tpl.stock=Math.max(0,(tpl.stock||0)-1);tpl.issued=(tpl.issued||0)+1}}
 else if(p.gift>0)for(var j=0;j<qty;j++)
  issueCouponTo(m,{name:p.name,amount:p.gift,threshold:p.amt||0},"开卡礼");
 if(p.giftPoints>0){m.points=(m.points||0)+p.giftPoints;
  memberLedger(m,"开卡礼积分",0,p.giftPoints,p.name)}
 if(p.openBalance>0){m.balance+=p.openBalance;
  m.giftBalance=(m.giftBalance||0)+p.openBalance;
  memberLedger(m,"开卡礼余额",p.openBalance,0,p.name)}
 mpRecordUse(p,m,(tpl?0:p.gift*qty)+(p.openBalance||0),0);
 return p}
/* 储值：固定档位 / 自定义，赠送金额按充值活动算，积分按等级倍数算，均可手改 */
var rcMode="fixed",rcMemberId=null;
function rcGiftFor(amt,m){ensureMemberCfg();
 var p=rechargePromo(m),g=0;
 if(p){var tiers=(p.tiers||[]).filter(function(t){return t.amt>0&&t.gift>0&&amt>=t.amt})
   .sort(function(a,b){return b.amt-a.amt});
  if(tiers.length)g=tiers[0].gift;
  else if(p.amt>0)g=Math.floor(amt/p.amt)*p.gift;
  if(p.budget>0)g=Math.min(g,Math.max(0,p.budget-(p.offTotal||0)))}
 (S.rechargePacks||[]).filter(function(pk){return packOk(pk,m)})
  .forEach(function(pk){
   var times=pk.multipleRule>0
    ?Math.min(pk.multipleRule,Math.floor(amt/pk.amt))
    :(pk.autoMatchDown===false?(amt===pk.amt?1:0):Math.floor(amt/pk.amt));
   if(times<=0)return;
   var pg=pk.giftMode==="ratio"
    ?Math.round(amt*(pk.giftRatio||0))/100
    :times*pk.gift;
   g=Math.max(g,pg)});
 return Math.round(g*100)/100}
function packOk(pk,m){if(!pk.on)return false;
 if(!marketBindCheck(["recharge"],[pk.id],null).ok)return false;
 var t=localToday();
 if(pk.start&&t<pk.start)return false;
 if(pk.end&&t>pk.end)return false;
 if(pk.showCycle==="monthly"&&pk.showDay>0&&new Date().getDate()!==pk.showDay)return false;
 if(pk.showCycle==="weekly"&&pk.showDay!=null&&pk.showDay!==""
  &&new Date().getDay()!==pk.showDay)return false;
 if(pk.level&&pk.level!=="全部会员"&&m&&pk.level!==m.level)return false;
 if(!pk.storeUniversal&&pk.storeScope&&pk.storeScope!=="全部"
  &&pk.storeScope!==S.currentStoreId)return false;
 if(m&&pk.perLimit>0&&((m.packCounts||{})[pk.id]||0)>=pk.perLimit)return false;
 if(m&&pk.maxRechargeTimes>0&&(m.rechargeTimes||0)>=pk.maxRechargeTimes)return false;
 if(m&&pk.firstRechargeOnly&&(m.rechargeTimes||0)>0)return false;
 return true}
function rcPackFor(amt,m){ensureMemberCfg();
 var list=(S.rechargePacks||[]).filter(function(pk){
   return packOk(pk,m)&&amt>=pk.amt})
  .sort(function(a,b){return (a.sort||0)-(b.sort||0)||b.amt-a.amt});
 return list.filter(function(pk){return pk.amt===amt})[0]||list[0]||null}
function rcPointsFor(m,amt){var pk=rcPackFor(amt,m);
 if(pk&&pk.pointsMode==="ratio")return Math.floor(amt*(pk.pointsRatio||0));
 if(pk&&pk.amt===amt)return pk.points||0;/* 套餐档:设置页写多少给多少 */
 return Math.floor(amt*((m&&levelOf(m).pointsRate)||1))}/* 自定义:等级倍数 */
function rcAuto(){var a=parseFloat($("#rc-amt").value)||0,m=memberById(rcMemberId);
 $("#rc-gift").value=rcGiftFor(a,m);$("#rc-points").value=rcPointsFor(m,a)}
function rcRefresh(){var m=memberById(rcMemberId);if(!m)return;
 var amt=parseFloat($("#rc-amt").value)||0,
  gift=Math.max(0,parseFloat($("#rc-gift").value)||0),
  pts=Math.max(0,parseInt($("#rc-points").value,10)||0);
 $$("[data-act='rc-mode']").forEach(function(b){
  b.classList.toggle("on",b.getAttribute("data-v")===rcMode)});
 $$(".rc-tier").forEach(function(b){
  b.classList.toggle("on",rcMode==="fixed"&&parseFloat(b.getAttribute("data-v"))===amt)});
 $("#rc-tiers").style.display=rcMode==="fixed"?"":"none";
 $("#rc-custom-f").style.display=rcMode==="custom"?"":"none";
 $("#rc-preview").textContent="实付 "+money(amt)+" · 赠送金额 "+money(gift)
  +" · 到账 "+money(amt+gift)+" · 赠送积分 "+pts+" 分 → 储值后余额 "
  +money(m.balance+amt+gift)+"（赠送余额 "+money((m.giftBalance||0)+gift)
  +"）· 积分 "+(m.points+pts)}
function applyAutoLevel(m){ensureMemberCfg();
 var lv=memberLevelsSorted(),best=lv[0];
 lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
 var cur=levelOf(m);
 if(best.threshold>cur.threshold){
  if(!S.memberRules.autoUpgrade)return "";
  m.level=best.name;m.levelSince=today();
  m.levelExpireAt=S.memberRules.levelValidDays
   ?daysFromNow(S.memberRules.levelValidDays):"";
  m.keepLevelUntil="";
  log("会员升级",m.name+" "+cur.name+" → "+best.name
   +"（累计消费 "+money(m.totalSpent)+"）");
  return best.name}
 if(best.threshold<cur.threshold){
  if(S.memberRules.downgradeMode==="keep")return "";
  if(m.keepLevelUntil&&localToday()<=m.keepLevelUntil)return "";
  if(S.memberRules.downgradeMode==="expire"
   &&(!m.levelExpireAt||localToday()<=m.levelExpireAt))return "";
  m.level=best.name;m.levelSince=today();
  memberLedger(m,"等级降级",0,0,cur.name+" → "+best.name);
  log("会员降级",m.name+" "+cur.name+" → "+best.name);
  return ""}
 return ""}
/* 全部模块（逐模块停用按这张表） */
var ALL_MODULES=[["biz","营业"],["fast","快餐"],["bills","账单查询"],["holds","挂单"],["call","等位"],
 ["delivery","外卖"],["reports","报表"],["marketing","营销活动"],["members","会员"],["stock","库存"],["printers","打印"],["devices","设备"],["reserve","预订"],["smart","智能中心"],["waiter","服务员点餐"],["service","客服"],
 ["store","店面设置"],["miniapp","小程序"],["system","系统设置"],["tools","工具"],["custom","自定义系统"],["monitor","网络监控"],["chat","通讯中心"],["group","集团管理（含供应链）"],["security","安全防护"]];
/* ---------- 终端监控：所有手机点菜终端（服务员手机 + 客人扫码手机） ---------- */
function opClockAgo(min){var d=new Date(Date.now()-min*60000);
 return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
function defaultTerminals(){return [
 {id:uid("tm"),code:"ZD-01",person:"小王",role:"服务员",account:"服务员账号 · 小王",device:"iPhone 13",os:"iOS · 点餐App v2.6.1",area:"一楼大厅",table:"A1",status:"ordering",activity:"A1 点菜中",cartCount:3,cartAmount:126,lastSeenSec:6,loginAt:"10:02",network:"店内WiFi",signal:"强",battery:82,ip:"192.168.1.31",todayOrders:14,todayAmount:1860},
 {id:uid("tm"),code:"ZD-02",person:"小李",role:"服务员",account:"服务员账号 · 小李",device:"华为 nova 12",os:"鸿蒙 · 点餐App v2.6.1",area:"二楼包间",table:"B1包间",status:"ordering",activity:"B1包间 加菜中",cartCount:5,cartAmount:342,lastSeenSec:11,loginAt:"10:05",network:"店内WiFi",signal:"强",battery:67,ip:"192.168.1.32",todayOrders:9,todayAmount:2415},
 {id:uid("tm"),code:"ZD-03",person:"小张",role:"服务员",account:"服务员账号 · 小张",device:"小米 14",os:"安卓 · 点餐App v2.6.0",area:"露台区",table:"C2",status:"idle",activity:"在线空闲",cartCount:0,cartAmount:0,lastSeenSec:24,loginAt:"10:08",network:"5G",signal:"中",battery:54,ip:"192.168.1.33",todayOrders:7,todayAmount:932},
 {id:uid("tm"),code:"ZD-04",person:"小刘",role:"服务员",account:"服务员账号 · 小刘",device:"OPPO Reno 11",os:"安卓 · 点餐App v2.5.8",area:"二楼包间",table:"B3包间",status:"offline",activity:"离线 · B3包间",cartCount:2,cartAmount:88,lastSeenSec:1560,loginAt:"09:47",network:"店内WiFi",signal:"弱",battery:12,ip:"192.168.1.34",todayOrders:6,todayAmount:1104},
 {id:uid("tm"),code:"ZD-05",person:"陈店长",role:"店长",account:"店长账号 · 陈店长",device:"iPhone 15 Pro",os:"iOS · 点餐App v2.6.1",area:"全店",table:"",status:"idle",activity:"在线巡台",cartCount:0,cartAmount:0,lastSeenSec:18,loginAt:"09:30",network:"店内WiFi",signal:"强",battery:91,ip:"192.168.1.30",todayOrders:3,todayAmount:486},
 {id:uid("tm"),code:"ZD-06",person:"A1 桌客人",role:"客人扫码",account:"扫码点餐 · A1",device:"客人手机",os:"微信小程序扫码",area:"一楼大厅",table:"A1",status:"ordering",activity:"扫码加菜中",cartCount:2,cartAmount:46,lastSeenSec:9,loginAt:"11:18",network:"客人流量/WiFi",signal:"—",battery:0,ip:"扫码会话",todayOrders:1,todayAmount:119},
 {id:uid("tm"),code:"ZD-07",person:"B2包间客人",role:"客人扫码",account:"扫码点餐 · B2包间",device:"客人手机",os:"微信小程序扫码",area:"二楼包间",table:"B2包间",status:"ordering",activity:"扫码点菜中",cartCount:6,cartAmount:428,lastSeenSec:14,loginAt:"11:26",network:"客人流量/WiFi",signal:"—",battery:0,ip:"扫码会话",todayOrders:1,todayAmount:0},
 {id:uid("tm"),code:"ZD-08",person:"A5 桌客人",role:"客人扫码",account:"扫码点餐 · A5",device:"客人手机",os:"微信小程序扫码",area:"一楼大厅",table:"A5",status:"idle",activity:"扫码在线",cartCount:0,cartAmount:0,lastSeenSec:47,loginAt:"11:31",network:"客人流量/WiFi",signal:"—",battery:0,ip:"扫码会话",todayOrders:0,todayAmount:0},
 {id:uid("tm"),code:"ZD-09",person:"小赵",role:"服务员",account:"服务员账号 · 小赵",device:"vivo S18",os:"安卓 · 点餐App v2.6.1",area:"一楼大厅",table:"",status:"offline",activity:"离线",cartCount:0,cartAmount:0,lastSeenSec:7200,loginAt:"—",network:"—",signal:"—",battery:0,ip:"—",todayOrders:0,todayAmount:0}]}
function ensureTerminals(){
 if((!Array.isArray(S.terminals)||!S.terminals.length)&&!S._demoClearedV1)S.terminals=defaultTerminals();
 if(!Array.isArray(S.terminals))S.terminals=[];
 S.terminals.forEach(function(x,i){
  x.id=x.id||uid("tm");x.code=x.code||("ZD-"+(i+1<10?"0":"")+(i+1));
  x.person=x.person||"未命名终端";x.role=x.role||"服务员";
  x.status=["ordering","idle","offline"].indexOf(x.status)>=0?x.status:"idle";
  x.cartCount=x.cartCount||0;x.cartAmount=x.cartAmount||0;
  x.lastSeenSec=x.lastSeenSec||0;x.todayOrders=x.todayOrders||0;x.todayAmount=x.todayAmount||0;
  x.battery=x.battery||0;x.activity=String(x.activity||"").split("，")[0];
  if(x.loggedIn===undefined)x.loggedIn=!!(x.loginAt&&x.loginAt!=="—");
  if(!x.lastActiveAt)x.lastActiveAt=x.loggedIn
    ?opClockAgo(Math.round((x.lastSeenSec||0)/60)):"昨天 21:46"});
 return S.terminals}
/* ---------- 账号操作记录：所有人 登录/退出/开台/点菜/退菜/赠菜/结账/改价 ---------- */
var OP_TYPES=["登录","退出","开台","点菜","退菜","赠菜","结账","改价"];
function defaultAccountOps(){
 function r(min,person,role,type,table,amount,detail){
  return{id:uid("op"),time:opClockAgo(min)+":"+("0"+(min*7%60)).slice(-2),
   person:person,role:role,type:type,table:table||"—",amount:amount||0,detail:detail||""}}
 return [
  r(2,"小王","服务员","点菜","A1",126,"手机点菜 3 件"),
  r(3,"A1 桌客人","客人扫码","点菜","A1",46,"扫码加菜 2 件"),
  r(5,"小李","服务员","点菜","B1包间",342,"手机加菜 5 件"),
  r(8,"B2包间客人","客人扫码","点菜","B2包间",428,"扫码点菜 6 件"),
  r(12,"陈店长","店长","改价","—",88,"招牌水煮鱼 85 → 88"),
  r(15,"小王","服务员","赠菜","A1",10,"赠冰粉 x1"),
  r(19,"小李","服务员","退菜","B1包间",14,"退凉拌黄瓜 x1"),
  r(24,"小张","服务员","结账","C1",268,"微信支付结账"),
  r(26,"小刘","服务员","点菜","B3包间",88,"手机点菜 2 件后离线"),
  r(31,"小张","服务员","开台","C2",100,"开台 4 人，押金 100"),
  r(38,"收银台（老板）","老板","结账","A2",356,"支付宝结账"),
  r(44,"A5 桌客人","客人扫码","登录","A5",0,"扫码进入点餐"),
  r(52,"小刘","服务员","登录","—",0,"手机登录点餐App"),
  r(68,"小张","服务员","登录","—",0,"手机登录点餐App"),
  r(74,"小李","服务员","登录","—",0,"手机登录点餐App"),
  r(80,"小王","服务员","登录","—",0,"手机登录点餐App"),
  r(96,"陈店长","店长","登录","—",0,"手机登录点餐App"),
  r(105,"收银台（老板）","老板","登录","—",0,"电脑收银台登录"),
  r(118,"小赵","服务员","退出","—",0,"退出登录")]}
function ensureAccountOps(){
 if((!Array.isArray(S.accountOps)||!S.accountOps.length)&&!S._demoClearedV1)S.accountOps=defaultAccountOps();
 if(!Array.isArray(S.accountOps))S.accountOps=[];
 return S.accountOps}
function opLog(person,role,type,table,amount,detail){
 var _now=new Date();
 ensureAccountOps().unshift({id:uid("op"),ts:_now.getTime(),
  date:_now.getFullYear()+"-"+("0"+(_now.getMonth()+1)).slice(-2)+"-"+("0"+_now.getDate()).slice(-2),
  time:_now.toTimeString().slice(0,8),
  person:person||"收银台（老板）",role:role||"",type:type,
  table:table||"—",amount:amount||0,detail:detail||""});
 S.accountOps=S.accountOps.slice(0,500);
 var _ca={"开台":"开台","点菜":"送单","退菜":"退菜","赠菜":"赠菜",
  "结账":"结账","改价":"改价","登录":"登录"}[type];
 if(_ca&&typeof cloudAudit==="function")
  cloudAudit(_ca,(person||"")+" "+(detail||"")
   +(table&&table!=="—"?" 桌台"+table:"")+(amount?" "+money(amount):""))}
function personLabel(name){
 var no=(typeof empNoByName==="function")?empNoByName(name):"";
 return name+(no?"（工号 "+no+"）":"")}
function opTypeBadge(type){
 var cls={"登录":"b-free","退出":"b-off","开台":"b-res","点菜":"b-busy",
  "退菜":"b-off","赠菜":"b-pending","结账":"b-ok","改价":"b-risk"}[type]||"b-res";
 return '<span class="badge '+cls+'">'+esc(type)+'</span>'}
function accountOpsHtml(){
 var ops=ensureAccountOps();
 var persons=[];ops.forEach(function(o){if(persons.indexOf(o.person)<0)persons.push(o.person)});
 var types=OP_TYPES.slice();
 ops.forEach(function(o){if(types.indexOf(o.type)<0)types.push(o.type)});
 var show=ops.filter(function(o){
  if(opPerson!=="全部"&&o.person!==opPerson)return false;
  if(opType!=="全部"&&o.type!==opType)return false;
  return true});
 var h='<h3 id="accountOps" style="margin:26px 0 8px">账号操作记录</h3>'
  +''
  +'<div class="tabs" style="margin:12px 0 8px">'
  +["全部"].concat(persons).map(function(pn){
     var n=pn==="全部"?ops.length:ops.filter(function(o){return o.person===pn}).length;
     return '<button data-act="op-person" data-v="'+esc(pn)+'" class="'
      +(opPerson===pn?"on":"")+'" aria-pressed="'+(opPerson===pn)+'">'
      +(pn==="全部"?"全部人":esc(pn))+" "+n+'</button>'}).join("")
  +'</div><div class="tabs" style="margin-bottom:8px">'
  +["全部"].concat(types).map(function(tp){
     return '<button data-act="op-type" data-v="'+esc(tp)+'" class="'
      +(opType===tp?"on":"")+'" aria-pressed="'+(opType===tp)+'">'
      +(tp==="全部"?"全部类型":esc(tp))+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin:10px 0"><button class="btn pri" data-act="cloud-audit-load">拉云端日志</button>'
  +(cloudAuditMsg?'<span class="muted">'+esc(cloudAuditMsg)+'</span>':"")+'</div>'
  +(cloudAuditItems?cloudAuditItems.slice(0,50).map(function(o){
     var det=o.detail||"";try{var pd=JSON.parse(det);
      det=typeof pd==="string"?pd:Object.keys(pd).map(function(k){
       return k+":"+pd[k]}).join(" ")}catch(e){}
     return '<div class="op-row"><time>'
      +esc(o.created_at?new Date(o.created_at*1000).toLocaleString("zh-CN",{hour12:false}):"")+'</time>'
      +opTypeBadge(o.action||"")+'<span class="muted grow">'+esc(det)+'</span></div>'}).join("")
    :"")
  +'<p class="muted">共 '+show.length+' 条'
  +(opPerson!=="全部"?" · 只看 "+esc(opPerson):"")
  +(opType!=="全部"?" · 类型 "+esc(opType):"")
  +(show.length>30?"，显示最近 30 条":"")+'</p>';
 if(!show.length)h+='<p class="muted">暂无操作记录</p>';
 else h+=show.slice(0,30).map(function(o){
   return '<div class="op-row"><time>'+esc((o.date?o.date+" ":"")+(o.time||""))+'</time>'
    +'<span class="op-person">'+esc(personLabel(o.person))+'</span>'
    +(o.role?'<span class="badge b-res">'+esc(o.role)+'</span>':"")
    +opTypeBadge(o.type)
    +'<span>桌台 <b>'+esc(o.table||"—")+'</b></span>'
    +'<span class="money">'+(o.amount?money(o.amount):"—")+'</span>'
    +'<span class="muted grow">'+esc(o.detail||"")+'</span></div>'}).join("");
 return h}
function seed(){
 var dishes=[
  ["招牌水煮鱼","招牌菜",88,79],["毛血旺","招牌菜",68,61],["辣子鸡","招牌菜",58,52],["回锅肉","热菜",42,38],
  ["麻婆豆腐","热菜",28,25],["鱼香肉丝","热菜",38,34],["宫保鸡丁","热菜",36,32],["干煸豆角","热菜",26,23],
  ["蒜蓉西兰花","素菜",22,20],["清炒时蔬","素菜",18,16],["凉拌黄瓜","凉菜",14,12],["夫妻肺片","凉菜",38,34],
  ["口水鸡","凉菜",36,32],["番茄蛋汤","汤类",20,18],["酸辣汤","汤类",22,20],["米饭","主食",3,3],
  ["担担面","主食",16,14],["手工水饺","主食",24,21],["冰粉","甜品饮品",10,9],["酸梅汤","甜品饮品",12,10],
  ["可乐","甜品饮品",6,6],["鲜榨橙汁","甜品饮品",18,16]
 ].map(function(d,i){return{id:"d"+i,name:d[0],cat:d[1],price:d[2],member:d[3],cost:Math.round(d[2]*0.35*10)/10,soldout:false,stock:99}});
 dishes.push({id:"dw",name:"现称活鱼（称重）",cat:"招牌菜",price:68,member:61,cost:30,soldout:false,stock:20,weighed:true,unit:"斤"});
 dishes.push({id:"dc1",name:"双人套餐（固定+随机）",cat:"套餐",price:128,member:115,cost:52,soldout:false,stock:99,combo:"固定主菜：招牌水煮鱼；随机配菜抽1道；饮品2选1"});
 dishes.push({id:"dc2",name:"四人家庭套餐",cat:"套餐",price:238,member:214,cost:98,soldout:false,stock:99,combo:"固定4菜1汤+主食4份，可加价换菜"});
 var areas=["一楼大厅","二楼包间","露台区","吧台区"];
 var types=[{name:"散台",shape:"⬜",seats:4,min:0,fee:0},{name:"圆桌",shape:"⭕",seats:8,min:0,fee:0},
  {name:"包间",shape:"🚪",seats:10,min:300,fee:30},{name:"卡座",shape:"🛋️",seats:4,min:0,fee:0},
  {name:"吧台",shape:"🍸",seats:2,min:0,fee:0},{name:"雅间",shape:"🏮",seats:6,min:200,fee:20}];
 var tables=[];
 for(var i=1;i<=8;i++)tables.push(mkTable("A"+i,"一楼大厅",i%3?"散台":"圆桌"));
 for(var j=1;j<=4;j++)tables.push(mkTable("B"+j+"包间","二楼包间","包间"));
 for(var k=1;k<=3;k++)tables.push(mkTable("C"+k,"露台区","卡座"));
 for(var m=1;m<=3;m++)tables.push(mkTable("吧"+m,"吧台区","吧台"));
 function mkTable(n,a,t){var ty=types.filter(function(x){return x.name===t})[0];
  return{id:uid("t"),name:n,area:a,type:t,seats:ty.seats,status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]};}
 tables[0].status="busy";tables[0].people=3;tables[0].waiter="小王";tables[0].openedAt=nowT();tables[0].openedAtISO=new Date().toISOString();tables[0].deposit=100;
 tables[0].order=[item(dishes[0],1,"sent"),item(dishes[4],1,"sent"),item(dishes[15],3,"sent")];
 tables[8].status="reserved";
 function item(d,q,st){return{key:uid("i"),dishId:d.id,name:d.name,price:d.price,qty:q,note:"",status:st||"new"}}
 return{
  store:{name:"川香小馆",phone:"",address:"",mode:"正餐+快餐",modeChosen:false,slogan:"",logo:"",qr:"",memberLink:"",orderLink:"",joinPoints:100,joinCoupon:10,joinCouponThreshold:50,
   tableQr:{template:"blackgold",size:"standard",title:"扫码点餐",sub:"",showSlogan:false,showPerk:true,showPhone:false}},
  areas:areas,types:types,tables:tables,
  cats:["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐"],
  dishes:dishes,bills:[],holds:[],queue:[],fastCart:[],
  members:[{id:uid("m"),name:"张先生",phone:"138****8888",level:"金卡",balance:520,points:1260,totalSpent:3680,cardNo:"100001",cardStatus:"正常",birthday:"12-20",source:"手动添加",joinedAt:"",coupon:null,coupons:[]},
           {id:uid("m"),name:"李女士",phone:"139****6666",level:"银卡",balance:180,points:430,totalSpent:1420,cardNo:"100002",cardStatus:"正常",birthday:"12-18",source:"扫码自助",joinedAt:"",coupon:null,coupons:[]}],
  memberLevels:defaultMemberLevels(),memberPromos:defaultMemberPromos(),memberLedger:[],
  memberRules:{autoUpgrade:true,priceMode:"both",pointsExchange:100,pointsExchangeAmt:10},
  smsAccount:{balance:386,totalRecharged:1000,totalUsed:614},smsQueue:[],smsRecharges:smsSeedRecharges(),
  coupons:[{id:uid("c"),name:"满100减15",amount:15,threshold:100,stock:200,on:false},
           {id:uid("c"),name:"新客立减10",amount:10,threshold:50,stock:500,on:false}],
  promos:[{id:uid("p"),name:"工作日午市8.8折",type:"时段特惠",desc:"周一至周五 11:00-14:00 全场8.8折",scope:"全场",channel:"堂食,扫码点餐",weekdays:"1,2,3,4,5",timeFrom:"11:00",timeTo:"14:00",discount:8.8,budget:3000,on:false},
          {id:uid("p"),name:"生日赠冰粉",type:"赠品活动",desc:"会员生日当天赠冰粉一份",scope:"甜品饮品",channel:"堂食",amount:10,budget:1000,on:false}],
  inventory:[{id:uid("s"),name:"草鱼",qty:18,unit:"条",warn:5},{id:uid("s"),name:"五花肉",qty:12,unit:"斤",warn:5},
   {id:uid("s"),name:"干辣椒",qty:3,unit:"斤",warn:5},{id:uid("s"),name:"豆腐",qty:30,unit:"块",warn:10},
   {id:uid("s"),name:"米饭原料大米",qty:40,unit:"斤",warn:10}],
  printers:[{id:uid("pr"),name:"收银台打印机",kind:"收银",ip:"192.168.1.101",port:9100,on:true},
            {id:uid("pr"),name:"后厨热菜打印机",kind:"后厨",ip:"192.168.1.102",port:9100,on:true},
            {id:uid("pr"),name:"凉菜打印机",kind:"凉菜",ip:"192.168.1.103",port:9100,on:false},
            {id:uid("pr"),name:"标签打印机",kind:"标签",ip:"192.168.1.104",port:9100,on:true}],
  account:{role:"merchant",groupId:""},applications:[],terminals:defaultTerminals(),accountOps:defaultAccountOps(),
 groups:[{id:"g1",name:"川香餐饮集团",contact:"王总",phone:"13800002222",pass:"",status:"active",expire:"2027-12-31",
  sync:{menu:true,member:true,marketing:true,stock:false},
  syncStores:{menu:["st1","st2"],member:["st1","st2"],marketing:["st1","st2"],stock:["st1","st2"]}}],
 storeAccounts:[
  {id:"st1",storeName:"川香小馆（总店）",type:"集团门店",groupId:"g1",phone:"13800002222",status:"active",expire:"2027-12-31",openedAt:""},
  {id:"st2",storeName:"川香小馆（二店）",type:"集团门店",groupId:"g1",phone:"13800003333",status:"active",expire:"2026-12-31",openedAt:""},
  {id:"st3",storeName:"老街面馆",type:"单店",groupId:"",phone:"13700004444",status:"active",expire:"2027-06-30",openedAt:""}],wechat:{miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]},bossAI:{chargeOn:true,price:299,period:"年",trialDays:7,trialStart:"",unlocked:false,unlockCode:""},logs:[],seq:{bill:1001,queue:1,hold:1},reservations:[{id:uid("r"),name:"王先生",phone:"137****2222",date:localToday(),time:"18:30",people:6,table:"B1包间",note:"生日宴",status:"待到店"},{id:uid("r"),name:"赵女士",phone:"136****3333",date:localToday(),time:"19:00",people:4,table:"A3",note:"靠窗",status:"待到店"}],theme:{primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",bgOpacity:0.35,bgBlur:0},
  settings:{screenKb:"auto",tableClickMode:"double",tempDish:true,tempCat:"热菜",tempPrice:0,tableware:true,tablewarePrice:2,
   payWechat:true,payAlipay:true,payCash:true,payCard:true,scaleBrand:"顶尖",scaleConn:"USB",scaleUnit:"斤",scaleAuto:true,scaleStable:true,scaleTare:true,bizVersion:"both",
   dayCloseShow:true,dayCloseMode:"manual",dayCloseTime:"23:30",bizDayCutoff:"00:00",
   serviceLink:"",serviceMeeting:"",serviceQr:"",discountMax:30,printerBase:"192.168.1.200",
   voice:{on:true,volume:1,rate:0.92,pitch:1,type:"meadow",lang:"zh-CN",recordings:[],activeRecordingId:"",
    events:{pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true,print:true}}}
 };
}
/* 测试账号只进测试店：测试数据单独存 pcpos_test_v1，和真实客户店数据完全隔离，不能当后门进真实店 */
var testMode=false;
try{testMode=sessionStorage.getItem("dscj_test_mode")==="1"}catch(e){}
var S;
/* 部分损坏自愈：JSON合法但缺字段/类型错时补默认，不白屏、不丢已有数据 */
function __fsc4548(L){
L.d=(seed());
for(L.k in L.d){L.dv=(L.d[L.k]);L.v=(L.st[L.k]);
  if(Array.isArray(L.dv)){if(!Array.isArray(L.v))L.st[L.k]=[];
   else L.st[L.k]=L.v.filter(function(x){return x!==null&&x!==undefined})}
  else if(L.dv&&typeof L.dv==="object"){
   if(!L.v||typeof L.v!=="object"||Array.isArray(L.v))L.st[L.k]=L.dv;
   else for(L.k2 in L.dv)if(L.v[L.k2]===undefined)L.v[L.k2]=L.dv[L.k2]}
  else if(L.v===undefined)L.st[L.k]=L.dv}
}
function __fsc4549(L){
L.st.tables=L.st.tables.filter(function(x){return x&&typeof x==="object"});
L.st.dishes=L.st.dishes.filter(function(x){return x&&typeof x==="object"});
if(!L.st.storeAccounts.length&&!L.st._demoClearedV1&&!L.st.afterFullReset&&!L.st.formalBiz)L.st.storeAccounts=L.d.storeAccounts;
if(!L.st.storeAccounts.some(function(x){return x.id===L.st.currentStoreId}))L.st.currentStoreId=(L.st.storeAccounts[0]||{}).id;
return {__r:1,v:(L.st)}
}
function repairState(st){var L={__this:this,__args:arguments};L.st=st;var __hs=[__fsc4548,__fsc4549];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 加载取新: SQLite 与 localStorage 比 rev/_updatedAt, 谁新用谁。
   数据库写失败回退浏览器存储后重启, 绝不读旧库回退丢最新营业数据。 */
function _pickNewerState(dbPayload,dbRev,lsPayload){
 function metaOf(raw){if(!raw)return null;try{var o=JSON.parse(raw);
   if(!o||typeof o!=="object"||o.__dscjIdbStub)return null;
   return{rev:o._rev||o.rev||0,at:o._updatedAt||0}}catch(e){return null}}
 var dm=metaOf(dbPayload),lm=metaOf(lsPayload);
 var dRev=Math.max(dbRev||0,dm?dm.rev:0),lRev=lm?lm.rev:0;
 if(lsPayload&&lm&&(!dbPayload||lRev>dRev||(lRev===dRev&&lm.at>(dm?dm.at:0))))
  return{source:"ls",payload:lsPayload,rev:lRev,dbRev:dRev};
 if(dbPayload)return{source:"db",payload:dbPayload,rev:dRev,dbRev:dRev};
 if(lsPayload&&lm)return{source:"ls",payload:lsPayload,rev:lRev,dbRev:dRev};
 return{source:"none",payload:null,rev:0,dbRev:dRev}}
/* 单号高水位: 恢复旧备份/导入旧备份后 seq 只升不降, 已开出的单号绝不重发 */
function _raiseSeq(st,keep){
 if(!st||typeof st!=="object")return st;
 if(!st.seq||typeof st.seq!=="object")st.seq={};
 var hw={};
 try{if(typeof localStorage!=="undefined")
  hw=JSON.parse(localStorage.getItem("dscj_seq_highwater")||"{}")||{}}catch(e){}
 ["bill","queue","hold","waitCall"].forEach(function(k){
  var v=parseInt(st.seq[k],10)||0;
  if(keep&&(parseInt(keep[k],10)||0)>v)v=parseInt(keep[k],10)||0;
  if((parseInt(hw[k],10)||0)>v)v=parseInt(hw[k],10)||0;
  st.seq[k]=v});
 var maxBill=0;
 (Array.isArray(st.bills)?st.bills:[]).forEach(function(b){
  var m=/(\d+)$/.exec(String((b&&b.id)||""));
  if(m)maxBill=Math.max(maxBill,parseInt(m[1],10)||0)});
 if(st.seq.bill<=maxBill)st.seq.bill=maxBill+1;
 if(!st.seq.bill)st.seq.bill=1001;
 if(!st.seq.queue)st.seq.queue=1;
 if(!st.seq.hold)st.seq.hold=1;
 if(!st.seq.waitCall)st.seq.waitCall=1;
 return st}
function _seqHighWaterSave(){
 try{if(typeof localStorage==="undefined"||!S||!S.seq)return;
  var hw={};try{hw=JSON.parse(localStorage.getItem("dscj_seq_highwater")||"{}")||{}}catch(e){}
  ["bill","queue","hold","waitCall"].forEach(function(k){
   hw[k]=Math.max(parseInt(hw[k],10)||0,parseInt(S.seq[k],10)||0)});
  localStorage.setItem("dscj_seq_highwater",JSON.stringify(hw))}catch(e){}}
var _dbMode=false,_dbMigrated=false,_dbRev=0,_dbFallback=false;
try{var _rawS=null,_dbKey=testMode?"pcpos_test_v1":"pcpos_v1";
 if(window.dscjDb){try{var _dl=window.dscjDb.load(_dbKey);
  if(_dl&&_dl.ok){_dbMode=true;_dbRev=_dl.rev||0;
   var _pick=_pickNewerState(_dl.payload||null,_dl.rev||0,localStorage.getItem(_dbKey));
   _rawS=_pick.payload;_dbRev=_pick.dbRev||0;
   if(_pick.source==="ls"){_dbMigrated=true;_dbFallback=true}}
  else if(_dl&&_dl.corruptFields&&_dl.corruptFields.length){window._dbCorruptFields=_dl.corruptFields;window._dbUnavailable="数据库字段损坏";
   setTimeout(function(){try{toast("数据库字段损坏（"+_dl.corruptFields.join("、")+"），已停止用残缺数据营业，请恢复备份或联系维护")}catch(_e){}},800)}}catch(_de){_dbMode=false}}
 if(!_dbMode&&window.__dscjPreload&&window.__dscjPreload.key===_dbKey){
  if(window.__dscjPreload.state)S=window.__dscjPreload.state;
  else _rawS=window.__dscjPreload.payload}
 if(!_dbMode&&!S&&!_rawS){var _lr=localStorage.getItem(_dbKey);
  try{if(_lr&&JSON.parse(_lr).__dscjIdbStub)_lr=null}catch(_e){}
  _rawS=_lr}
 S=S||(_rawS?JSON.parse(_rawS):seed());if(!S||typeof S!=="object"||Array.isArray(S)||!S.store||typeof S.store!=="object"||!Array.isArray(S.tables)||!Array.isArray(S.dishes))throw new Error("bad state");S=repairState(S);_raiseSeq(S,null)}catch(e){try{if(_rawS)localStorage.setItem("pcpos_corrupt_"+Date.now(),_rawS)}catch(_e){}S=seed();setTimeout(function(){try{toast("本机数据损坏，已隔离备份并用新数据打开，请导入备份恢复")}catch(_e){}},800)}
var _saveT=null;
var _writerId="w"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
var _lastRev=(S&&S._rev)||0,_saveConflict=false,_forceSaveOnce=false;
var _saveWarnAt=0;
function _clearSaveBanners(){
 ["save-conflict-banner","save-fail-banner"].forEach(function(id){
  var b=document.getElementById(id);if(b)b.remove()})}
