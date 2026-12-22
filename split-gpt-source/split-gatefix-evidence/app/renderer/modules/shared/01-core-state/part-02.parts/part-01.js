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
