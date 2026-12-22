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
function __fsc105450(__fsL105449){
if(!(window.dscjDb&&window.dscjDb.bigPage))return {__r:1,v:(0)};
__fsL105449.key=(testMode?"pcpos_test_v1":"pcpos_v1");
__fsL105449.fromTs=(__fsL105449.from?new Date(__fsL105449.from+"T00:00:00").getTime():0);
__fsL105449.toTs=(__fsL105449.to?new Date(__fsL105449.to+"T23:59:59").getTime():Date.now());
__fsL105449.have=({});
(S.bills||[]).forEach(function(b){__fsL105449.have[b.id]=b});
__fsL105449.added=(0);
__fsL105449._totalAll=(0);__fsL105449._fetchedAll=(0);
}
function __fsc105451(__fsL105449){
[false,true].forEach(function(arch){
  var offset=0,total=null,guard=0;
  while(guard++<200){
   var r=window.dscjDb.bigPage(__fsL105449.key,"bills",{archive:arch,fromTs:__fsL105449.fromTs,toTs:__fsL105449.toTs,limit:1000,offset:offset});
   if(!r||!r.ok)break;
   if(total==null){total=(typeof r.total==="number")?r.total:(r.rows||[]).length;__fsL105449._totalAll+=total}
   var rows=r.rows||[];__fsL105449._fetchedAll+=rows.length;
   rows.forEach(function(b){
    if(b&&b.id&&!__fsL105449.have[b.id]){S.bills.push(b);__fsL105449.have[b.id]=b;__fsL105449.added++}});
   offset+=rows.length;
   if(!rows.length||offset>=total)break}});
}
function __fsc105452(__fsL105449){
window._billDbQueryInfo={total:__fsL105449._totalAll,fetched:__fsL105449._fetchedAll,added:__fsL105449.added,from:__fsL105449.from||"",to:__fsL105449.to||""};
if(__fsL105449._fetchedAll<__fsL105449._totalAll){try{toast("账单共 "+__fsL105449._totalAll+" 单，只取到 "+__fsL105449._fetchedAll+" 单，还有 "+(__fsL105449._totalAll-__fsL105449._fetchedAll)+" 单没取全，报表/导出会少单，请缩小日期范围再查")}catch(e){}}
if(__fsL105449.added)S.bills.sort(function(a,b){
  return String(b.date||"")+String(b.time||"")<String(a.date||"")+String(a.time||"")?-1:1});
return {__r:1,v:(__fsL105449.added)};
}
function __fsc105455(__fsL105449){
return {__r:1,v:(0)};
}
function __fsc105457(__fsL105449){
try{var __fso105453=__fsc105450(__fsL105449);if(!__fso105453)__fso105453=__fsc105451(__fsL105449);if(!__fso105453)__fso105453=__fsc105452(__fsL105449);if(__fso105453&&(__fso105453.__r||__fso105453.__b||__fso105453.__c))return __fso105453;}catch(__fse105454){__fsL105449.e=__fse105454;var __fso105456=__fsc105455(__fsL105449);if(__fso105456&&(__fso105456.__r||__fso105456.__b||__fso105456.__c))return __fso105456;}
}
function billDbQuery(from,to){var __fsL105449={__this:this,__args:arguments};__fsL105449.from=from;__fsL105449.to=to;var __hs=[__fsc105457];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105449);if(__o&&__o.__r)return __o.v}}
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
function __fsc105459(__fsL105458){
if(!__fsL105458.p.on)return {__r:1,v:(false)};
if(!promoMarketOk(__fsL105458.p,__fsL105458.table||null))return {__r:1,v:(false)};
__fsL105458.t=(localToday());
if(!S.mktRules||S.mktRules.autoOnline!==false){
  if(__fsL105458.p.start&&__fsL105458.t<__fsL105458.p.start)return {__r:1,v:(false)};if(__fsL105458.p.end&&__fsL105458.t>__fsL105458.p.end)return {__r:1,v:(false)};}
}
function __fsc105460(__fsL105458){
if(__fsL105458.p.channelStrict&&__fsL105458.p.channel&&S.mktChannels
  &&S.mktChannels[__fsL105458.p.channel]===false)return {__r:1,v:(false)};
if(__fsL105458.p.weekdays&&__fsL105458.p.weekdays.split(",").indexOf(String(new Date().getDay()))<0)
  return {__r:1,v:(false)};
if(__fsL105458.p.cycleType==="monthly"&&__fsL105458.p.cycleDay>0
  &&new Date().getDate()!==__fsL105458.p.cycleDay)return {__r:1,v:(false)};
}
function __fsc105461(__fsL105458){
if(__fsL105458.p.cycleType==="weekly"&&__fsL105458.p.cycleDay!=null&&__fsL105458.p.cycleDay!==""
  &&new Date().getDay()!==__fsL105458.p.cycleDay)return {__r:1,v:(false)};
return {__r:1,v:(true)};
}
function memberPromoActive(p,table){var __fsL105458={__this:this,__args:arguments};__fsL105458.p=p;__fsL105458.table=table;var __hs=[__fsc105459,__fsc105460,__fsc105461];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105458);if(__o&&__o.__r)return __o.v}}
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
function __fsc105463(__fsL105462){
if(!__fsL105462.m||!__fsL105462.m.storeId||!S.currentStoreId||__fsL105462.m.storeId===S.currentStoreId)
  return {__r:1,v:(false)};
if(S.memberRules&&S.memberRules.crossStore===false)return {__r:1,v:(true)};
__fsL105462.home=(storeRecOf(__fsL105462.m.storeId));__fsL105462.cur=(storeRecOf(S.currentStoreId));
if(!__fsL105462.home||!__fsL105462.cur||!__fsL105462.home.groupId||__fsL105462.home.groupId!==__fsL105462.cur.groupId)return {__r:1,v:(true)};
__fsL105462.g=((S.groups||[]).filter(function(x){return x.id===__fsL105462.cur.groupId})[0]);
}
function __fsc105464(__fsL105462){
if(__fsL105462.g){
  if(__fsL105462.g.sync&&__fsL105462.g.sync.member===false)return {__r:1,v:(true)};
  __fsL105462.sel=(__fsL105462.g.syncStores&&__fsL105462.g.syncStores.member);
  if(Array.isArray(__fsL105462.sel)&&(__fsL105462.sel.indexOf(__fsL105462.m.storeId)<0
   ||__fsL105462.sel.indexOf(S.currentStoreId)<0))return {__r:1,v:(true)};}
return {__r:1,v:(false)};
}
function memberCrossBlocked(m){var __fsL105462={__this:this,__args:arguments};__fsL105462.m=m;var __hs=[__fsc105463,__fsc105464];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105462);if(__o&&__o.__r)return __o.v}}
function __fsc105466(__fsL105465){
if(!grpStoreOk(__fsL105465.p))return {__r:1,v:(false)};
if(!__fsL105465.m)return {__r:1,v:(false)};
if(__fsL105465.p.level&&__fsL105465.p.level!=="全部会员"&&__fsL105465.p.level!==__fsL105465.m.level)return {__r:1,v:(false)};
if(__fsL105465.p.tag&&memAutoTags(__fsL105465.m).indexOf(__fsL105465.p.tag)<0)return {__r:1,v:(false)};
if(__fsL105465.p.rfm&&typeof memSegment==="function"&&memSegment(__fsL105465.m)!==__fsL105465.p.rfm)return {__r:1,v:(false)};
}
function __fsc105467(__fsL105465){
if(Array.isArray(__fsL105465.p.storeIds)&&__fsL105465.p.storeIds.length&&__fsL105465.p.storeIds.indexOf(S.currentStoreId)<0)return {__r:1,v:(false)};
if(__fsL105465.p.storeScope&&__fsL105465.p.storeScope!=="全部"&&__fsL105465.p.storeScope!=="全部门店"&&__fsL105465.p.storeScope!==S.currentStoreId&&!(Array.isArray(__fsL105465.p.storeIds)&&__fsL105465.p.storeIds.length))return {__r:1,v:(false)};
if(__fsL105465.p.balanceMin>0&&(__fsL105465.m.balance||0)<__fsL105465.p.balanceMin)return {__r:1,v:(false)};
}
function __fsc105468(__fsL105465){
if(__fsL105465.p.cardType&&__fsL105465.p.cardType!=="全部"&&(__fsL105465.m.cardType||"个人卡")!==__fsL105465.p.cardType)return {__r:1,v:(false)};
if(__fsL105465.p.segName&&(__fsL105465.m.tags||[]).indexOf(__fsL105465.p.segName)<0
  &&!(typeof memSegment==="function"&&memSegment(__fsL105465.m)===__fsL105465.p.segName))return {__r:1,v:(false)};
return {__r:1,v:(true)};
}
function memberPromoAudienceOk(p,m){var __fsL105465={__this:this,__args:arguments};__fsL105465.p=p;__fsL105465.m=m;var __hs=[__fsc105466,__fsc105467,__fsc105468];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105465);if(__o&&__o.__r)return __o.v}}
function memberPromoFor(m,type,table){ensureMemberCfg();
 return S.memberPromos.filter(function(p){return p.type===type&&memberPromoActive(p,table)
  &&memberPromoAudienceOk(p,m)})[0]}
function mpTimeOk(p){if(!p.timeFrom&&!p.timeTo)return true;
 var hm=nowT().slice(0,5);
 return inTimeWindow(hm,p.timeFrom||"",p.timeTo||"")}
function mpChannelOk(p,ctx){if(!p.channels)return true;
 var ch=ctx==="fast"?"自提":ctx==="delivery"?"外卖":"堂食";
 return p.channels.split(",").indexOf(ch)>=0}
function __fsc105470(__fsL105469){
if(__fsL105469.p.quota>0&&(__fsL105469.p.used||0)>=__fsL105469.p.quota)return {__r:1,v:(false)};
if(__fsL105469.p.budget>0&&(__fsL105469.p.offTotal||0)>=__fsL105469.p.budget)return {__r:1,v:(false)};
if(__fsL105469.m&&__fsL105469.p.perLimit>0&&((__fsL105469.m.promoCounts||{})[__fsL105469.p.id]||0)>=__fsL105469.p.perLimit)return {__r:1,v:(false)};
}
function __fsc105471(__fsL105469){
if(__fsL105469.m&&__fsL105469.p.dailyLimit>0){__fsL105469.d=((__fsL105469.m.promoDaily||{})[__fsL105469.p.id]);
  if(__fsL105469.d&&__fsL105469.d.date===localToday()&&__fsL105469.d.n>=__fsL105469.p.dailyLimit)return {__r:1,v:(false)};}
return {__r:1,v:(true)};
}
function mpLimitOk(p,m){var __fsL105469={__this:this,__args:arguments};__fsL105469.p=p;__fsL105469.m=m;var __hs=[__fsc105470,__fsc105471];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105469);if(__o&&__o.__r)return __o.v}}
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
function __fsp105479(__fsL105472){return (__fsL105472.p.type==="会员专享满减"||__fsL105472.p.type==="自定义"
   ||__fsL105472.p.type==="会员日折扣"||__fsL105472.p.type==="权益卡"||__fsL105472.p.type==="满折"
   ||__fsL105472.p.type==="买2赠1"||__fsL105472.p.type==="第二件半价"||__fsL105472.p.type==="N件X元"
   ||__fsL105472.p.type==="低价换购"||__fsL105472.p.type==="储值免单"
   ||__fsL105472.p.type==="小额储值当餐折扣"||__fsL105472.p.type==="免配送费")}
function __fsp105480(__fsL105472){return (__fsL105472.p.type==="首单有礼"&&!S.bills.some(function(b){
      return b.memberPhone===__fsL105472.__up.m.phone&&!b.voided}))}
function __fsp105478(__fsL105472){return ((__fsp105479(__fsL105472) || __fsp105480(__fsL105472)))}
function __fsp105477(__fsL105472){return ((__fsp105478(__fsL105472) || (__fsL105472.p.type==="节日有礼")))}
function __fsp105481(__fsL105472){return (__fsL105472.p.type==="推荐有礼"&&__fsL105472.__up.m.joinedAt===today()
     &&!S.bills.some(function(b){return b.memberPhone===__fsL105472.__up.m.phone&&!b.voided}))}
function __fsp105476(__fsL105472){return ((__fsp105477(__fsL105472) || __fsp105481(__fsL105472)))}
function __fsp105482(__fsL105472){return (__fsL105472.p.type==="拉新有礼"&&__fsL105472.__up.m.joinedAt===today()
     &&!S.bills.some(function(b){return b.memberPhone===__fsL105472.__up.m.phone&&!b.voided}))}
function __fsp105475(__fsL105472){return ((__fsp105476(__fsL105472) || __fsp105482(__fsL105472)))}
function __fsp105483(__fsL105472){return (__fsL105472.p.type==="生日礼"&&mpBirthdayOk(__fsL105472.p,__fsL105472.__up.m))}
function __fsc105484(__fsL105472){
__fsL105472.groups=(Math.floor(__fsL105472.units.length/3));
for(__fsL105472.g=(0);__fsL105472.g<__fsL105472.groups;__fsL105472.g++)
    __fsL105472.off+=__fsL105472.p.giftPriceMode==="high"?__fsL105472.units[__fsL105472.g*3]:__fsL105472.units[__fsL105472.g*3+2]
}
function __fsc105486(__fsL105472){
for(__fsL105472.g2=(1);__fsL105472.g2<__fsL105472.units.length;__fsL105472.g2+=2)__fsL105472.off+=__fsL105472.units[__fsL105472.g2]*0.5
}
function __fsc105488(__fsL105472){
__fsL105472.ng=(Math.floor(__fsL105472.units.length/__fsL105472.p.nQty));
for(__fsL105472.g3=(0);__fsL105472.g3<__fsL105472.ng;__fsL105472.g3++){
    __fsL105472.sum=(0);for(__fsL105472.k=(0);__fsL105472.k<__fsL105472.p.nQty;__fsL105472.k++)__fsL105472.sum+=__fsL105472.units[__fsL105472.g3*__fsL105472.p.nQty+__fsL105472.k];
    __fsL105472.off+=Math.max(0,__fsL105472.sum-__fsL105472.p.nPrice)}
}
function __fsc105490(__fsL105472){
__fsL105472.swap=((__fsL105472.__up.items||[]).filter(function(i){
     return i.dishId===__fsL105472.p.giftDishId&&i.status!=="returned"})[0]);
if(!__fsL105472.swap)return {__r:1,v:undefined};
__fsL105472.off=Math.max(0,__fsL105472.swap.price-(__fsL105472.p.swapPrice||0))
}
function __fsc105492(__fsL105472){
__fsL105472.todayRecharge=(allMemberLedger().filter(function(x){
     return x.memberId===__fsL105472.__up.m.id&&x.type==="储值"
      &&String(x.time).slice(0,10)===localToday()})
    .reduce(function(a,x){return a+(x.amount||0)},0));
if(__fsL105472.todayRecharge<__fsL105472.__up.sub*(__fsL105472.p.rechargeMultiple||3))return {__r:1,v:undefined};
__fsL105472.off=__fsL105472.__up.sub
}
function __fsc105494(__fsL105472){
__fsL105472.todayRecharge2=(allMemberLedger().filter(function(x){
     return x.memberId===__fsL105472.__up.m.id&&x.type==="储值"
      &&String(x.time).slice(0,10)===localToday()})
    .reduce(function(a,x){return a+(x.amount||0)},0));
if(__fsL105472.todayRecharge2<(__fsL105472.p.amt||0))return {__r:1,v:undefined};
__fsL105472.off=__fsL105472.p.discountRate>0&&__fsL105472.p.discountRate<10
    ?Math.round(__fsL105472.base*(1-__fsL105472.p.discountRate/10)*100)/100:(__fsL105472.p.gift||0)
}
function __fsc105496(__fsL105472){
if(__fsL105472.__up.ctx!=="delivery")return {__r:1,v:undefined};
__fsL105472.off=Math.min(__fsL105472.p.gift>0?__fsL105472.p.gift:1e9,(window.__mpDeliveryFee||0));
if(__fsL105472.off<=0)return {__r:1,v:undefined};
}
function __fsc105498(__fsL105472){
__fsL105472.base=(__fsL105472.p.nQty||"N")+"件 "+(__fsL105472.p.nPrice||"X")+"，结账自动抵扣";
}
function __fsc105500(__fsL105472){
__fsL105472.base=({single:"单次满 "+(__fsL105472.p.amt||0),every:"每满 "+(__fsL105472.p.amt||0),
    accum:"累计满 "+(__fsL105472.p.amt||0),count:"消费满 "+(__fsL105472.p.condCount||1)+" 次"})[__fsL105472.p.condType||"single"]
   +" 赠"+[__fsL105472.p.giftPoints>0?__fsL105472.p.giftPoints+"积分":"",
     __fsL105472.p.giftBalance>0?"余额 "+__fsL105472.p.giftBalance:"",
     __fsL105472.p.giftGrowth>0?__fsL105472.p.giftGrowth+"成长值":"",
     (__fsL105472.p.couponName||__fsL105472.p.gift>0)?(__fsL105472.p.couponQty||1)+"张"
      +(__fsL105472.p.couponName?"「"+__fsL105472.p.couponName+"」":""+__fsL105472.p.gift+"券"):""]
    .filter(Boolean).join("+")+"，结账自动到账";
}
function __fsc105502(__fsL105472){
__fsL105472.base="连续签到满 "+(__fsL105472.p.signDays||1)+" 天赠"
  +((__fsL105472.p.couponName||__fsL105472.p.gift>0)?(__fsL105472.p.couponName?"「"+__fsL105472.p.couponName+"」":""+__fsL105472.p.gift+"券"):"礼品");
}
function __fsc105504(__fsL105472){
__fsL105472.base="消费满 "+(__fsL105472.p.amt||0)+" 可抽奖，奖项："+(__fsL105472.p.prizes||"");
}
function __fsc105506(__fsL105472){
__fsL105472.base="储值满 "+(__fsL105472.p.amt||0)+" 赠"
  +(__fsL105472.p.couponName?"「"+__fsL105472.p.couponName+"」":""+__fsL105472.p.gift+"券")+"，储值自动到账";
}
function __fsc105508(__fsL105472){
__fsL105472.base="邀请好友储值，双方返现储值额 "
  +(__fsL105472.p.cashbackPct||0)+"% 到赠送余额";
}
function __fsc105510(__fsL105472){
if(__fsL105472.p.type==="充值送会员")__fsL105472.base="储值满 "+(__fsL105472.p.amt||0)+" 送"
  +(__fsL105472.p.giftLevel||"")+"等级"+(__fsL105472.p.giftLevelDays?" "+__fsL105472.p.giftLevelDays+"天":"");
 else if(__fsL105472.p.type==="储值分销")__fsL105472.base="推荐会员储值，推荐人得佣金储值额 "
  +(__fsL105472.p.commissionPct||0)+"% 到赠送余额";
 else if(__fsL105472.p.type==="评价有礼")__fsL105472.base="评价后赠"
  +((__fsL105472.p.couponName||__fsL105472.p.gift>0)?(__fsL105472.p.couponName?"「"+__fsL105472.p.couponName+"」":""+__fsL105472.p.gift+"券"):"礼品");
 else if(__fsL105472.p.discountRate>0&&__fsL105472.p.discountRate<10)
   __fsL105472.off=Math.round(__fsL105472.base*(1-__fsL105472.p.discountRate/10)*100)/100;
  else __fsL105472.off=((__fsL105472.p.type==="拉新有礼"||__fsL105472.p.type==="推荐有礼")&&__fsL105472.p.inviteeGift>0)
   ?__fsL105472.p.inviteeGift:(__fsL105472.p.gift||0);
}
function __fsc105512(__fsL105472){
if(__fsL105472.p.type==="储值助力返现"){var __fso105509=__fsc105508(__fsL105472);if(__fso105509&&(__fso105509.__r||__fso105509.__b||__fso105509.__c))return __fso105509;}else{var __fso105511=__fsc105510(__fsL105472);if(__fso105511&&(__fso105511.__r||__fso105511.__b||__fso105511.__c))return __fso105511;}
}
function __fsc105514(__fsL105472){
if(__fsL105472.p.type==="储值有礼"){var __fso105507=__fsc105506(__fsL105472);if(__fso105507&&(__fso105507.__r||__fso105507.__b||__fso105507.__c))return __fso105507;}else{var __fso105513=__fsc105512(__fsL105472);if(__fso105513&&(__fso105513.__r||__fso105513.__b||__fso105513.__c))return __fso105513;}
}
function __fsc105516(__fsL105472){
if(__fsL105472.p.type==="抽奖活动"){var __fso105505=__fsc105504(__fsL105472);if(__fso105505&&(__fso105505.__r||__fso105505.__b||__fso105505.__c))return __fso105505;}else{var __fso105515=__fsc105514(__fsL105472);if(__fso105515&&(__fso105515.__r||__fso105515.__b||__fso105515.__c))return __fso105515;}
}
function __fsc105518(__fsL105472){
if(__fsL105472.p.type==="签到有礼"){var __fso105503=__fsc105502(__fsL105472);if(__fso105503&&(__fso105503.__r||__fso105503.__b||__fso105503.__c))return __fso105503;}else{var __fso105517=__fsc105516(__fsL105472);if(__fso105517&&(__fso105517.__r||__fso105517.__b||__fso105517.__c))return __fso105517;}
}
function __fsc105520(__fsL105472){
if(__fsL105472.p.type==="消费有礼"||__fsL105472.p.type==="节日有礼"||__fsL105472.p.type==="首单有礼"
  ||__fsL105472.p.type==="结账推送券包"){var __fso105501=__fsc105500(__fsL105472);if(__fso105501&&(__fso105501.__r||__fso105501.__b||__fso105501.__c))return __fso105501;}else{var __fso105519=__fsc105518(__fsL105472);if(__fso105519&&(__fso105519.__r||__fso105519.__b||__fso105519.__c))return __fso105519;}
}
function __fsc105522(__fsL105472){
if(__fsL105472.p.type==="N件X元"){var __fso105499=__fsc105498(__fsL105472);if(__fso105499&&(__fso105499.__r||__fso105499.__b||__fso105499.__c))return __fso105499;}else{var __fso105521=__fsc105520(__fsL105472);if(__fso105521&&(__fso105521.__r||__fso105521.__b||__fso105521.__c))return __fso105521;}
}
function __fsc105524(__fsL105472){
if(__fsL105472.p.type==="免配送费"){var __fso105497=__fsc105496(__fsL105472);if(__fso105497&&(__fso105497.__r||__fso105497.__b||__fso105497.__c))return __fso105497;}else{var __fso105523=__fsc105522(__fsL105472);if(__fso105523&&(__fso105523.__r||__fso105523.__b||__fso105523.__c))return __fso105523;}
}
function __fsc105526(__fsL105472){
if(__fsL105472.p.type==="小额储值当餐折扣"){var __fso105495=__fsc105494(__fsL105472);if(__fso105495&&(__fso105495.__r||__fso105495.__b||__fso105495.__c))return __fso105495;}else{var __fso105525=__fsc105524(__fsL105472);if(__fso105525&&(__fso105525.__r||__fso105525.__b||__fso105525.__c))return __fso105525;}
}
function __fsc105528(__fsL105472){
if(__fsL105472.p.type==="储值免单"){var __fso105493=__fsc105492(__fsL105472);if(__fso105493&&(__fso105493.__r||__fso105493.__b||__fso105493.__c))return __fso105493;}else{var __fso105527=__fsc105526(__fsL105472);if(__fso105527&&(__fso105527.__r||__fso105527.__b||__fso105527.__c))return __fso105527;}
}
function __fsc105530(__fsL105472){
if(__fsL105472.p.type==="低价换购"){var __fso105491=__fsc105490(__fsL105472);if(__fso105491&&(__fso105491.__r||__fso105491.__b||__fso105491.__c))return __fso105491;}else{var __fso105529=__fsc105528(__fsL105472);if(__fso105529&&(__fso105529.__r||__fso105529.__b||__fso105529.__c))return __fso105529;}
}
function __fsc105532(__fsL105472){
if(__fsL105472.p.type==="N件X元"&&__fsL105472.p.nQty>0&&__fsL105472.p.nPrice>0){var __fso105489=__fsc105488(__fsL105472);if(__fso105489&&(__fso105489.__r||__fso105489.__b||__fso105489.__c))return __fso105489;}else{var __fso105531=__fsc105530(__fsL105472);if(__fso105531&&(__fso105531.__r||__fso105531.__b||__fso105531.__c))return __fso105531;}
}
function __fsc105534(__fsL105472){
if(__fsL105472.p.type==="第二件半价"){var __fso105487=__fsc105486(__fsL105472);if(__fso105487&&(__fso105487.__r||__fso105487.__b||__fso105487.__c))return __fso105487;}else{var __fso105533=__fsc105532(__fsL105472);if(__fso105533&&(__fso105533.__r||__fso105533.__b||__fso105533.__c))return __fso105533;}
}
function __fsc105536(__fsL105472){
if(!memberPromoActive(__fsL105472.p,coMarketTable()))return {__r:1,v:undefined};
if(!memberPromoAudienceOk(__fsL105472.p,__fsL105472.__up.m))return {__r:1,v:undefined};
if(!mpTimeOk(__fsL105472.p)||!mpChannelOk(__fsL105472.p,__fsL105472.__up.ctx))return {__r:1,v:undefined};
if(!mpLimitOk(__fsL105472.p,__fsL105472.__up.m))return {__r:1,v:undefined};
if(__fsL105472.p.stackable===false&&(__fsL105472.__up.otherOff||0)>0)return {__r:1,v:undefined};
if(__fsL105472.p.amt>0&&__fsL105472.__up.sub<__fsL105472.p.amt&&__fsL105472.p.type!=="小额储值当餐折扣")return {__r:1,v:undefined};
__fsL105472.typeOk=((__fsp105475(__fsL105472) || __fsp105483(__fsL105472)));
}
function __fsc105537(__fsL105472){
if(!__fsL105472.typeOk)return {__r:1,v:undefined};
__fsL105472.line=(mpLineBase(__fsL105472.p,__fsL105472.__up.items));
if(__fsL105472.line!=null&&__fsL105472.line<=0)return {__r:1,v:undefined};
__fsL105472.rewardBase=(__fsL105472.p.rewardScope?Math.max(0,__fsL105472.__up.sub-(__fsL105472.__up.otherOff||0)):__fsL105472.__up.sub);
if(__fsL105472.p.amt>0&&__fsL105472.rewardBase<__fsL105472.p.amt)return {__r:1,v:undefined};
__fsL105472.base=(__fsL105472.line!=null?__fsL105472.line:__fsL105472.rewardBase);__fsL105472.off=(0);
__fsL105472.units=([]);
}
function __fsc105538(__fsL105472){
(__fsL105472.__up.items||[]).forEach(function(i){
   if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);
   if(__fsL105472.p.dishId&&i.dishId!==__fsL105472.p.dishId)return;
   if(__fsL105472.p.cat&&(!d||d.cat!==__fsL105472.p.cat))return;
   for(__fsL105472.u=(0);__fsL105472.u<i.qty;__fsL105472.u++)__fsL105472.units.push(i.price)});
__fsL105472.units.sort(function(a,b){return b-a});
}
function __fsc105539(__fsL105472){
if(__fsL105472.p.type==="买2赠1"){var __fso105485=__fsc105484(__fsL105472);if(__fso105485&&(__fso105485.__r||__fso105485.__b||__fso105485.__c))return __fso105485;}else{var __fso105535=__fsc105534(__fsL105472);if(__fso105535&&(__fso105535.__r||__fso105535.__b||__fso105535.__c))return __fso105535;}
if(__fsL105472.line!=null)__fsL105472.off=Math.min(__fsL105472.off,__fsL105472.line);
if(__fsL105472.p.maxOff>0)__fsL105472.off=Math.min(__fsL105472.off,__fsL105472.p.maxOff);
}
function __fsc105540(__fsL105472){
if(__fsL105472.p.budget>0)__fsL105472.off=Math.min(__fsL105472.off,Math.round((__fsL105472.p.budget-(__fsL105472.p.offTotal||0))*100)/100);
__fsL105472.off=Math.round(__fsL105472.off*100)/100;
if(__fsL105472.off>0)__fsL105472.__up.cands.push({off:__fsL105472.off,promo:__fsL105472.p})
}
function __fsd105474(Lup,__this,__args,p){var __fsL105472={__up:Lup,__this:__this,__args:__args};__fsL105472.p=p;var __hs=[__fsc105536,__fsc105537,__fsc105538,__fsc105539,__fsc105540];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105472);if(__o&&__o.__r)return __o.v}}
function __fsp105473(__fsL105472){return (function (p){return __fsd105474(__fsL105472,this,arguments,p)})}
function __fsc105541(__fsL105472){
if(!__fsL105472.m)return {__r:1,v:({off:0,promo:null})};
ensureMemberCfg();
__fsL105472.cands=([]);
void((S.memberPromos).forEach(__fsp105473(__fsL105472)));
__fsL105472.cands.sort(function(a,b){return b.off-a.off});
return {__r:1,v:(__fsL105472.cands.length?__fsL105472.cands[0]:{off:0,promo:null})};
}
function memberPromoOffFor(m,sub,items,ctx,otherOff){var __fsL105472={__this:this,__args:arguments};__fsL105472.m=m;__fsL105472.sub=sub;__fsL105472.items=items;__fsL105472.ctx=ctx;__fsL105472.otherOff=otherOff;var __hs=[__fsc105541];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105472);if(__o&&__o.__r)return __o.v}}
function __fsc105543(__fsL105542){
for(__fsL105542.i=(0);__fsL105542.i<__fsL105542.qty;__fsL105542.i++){
   __fsL105542.c=(issueCouponTo(__fsL105542.m,__fsL105542.tpl,__fsL105542.source||__fsL105542.p.name));
   if(__fsL105542.p.packGapDays>0&&__fsL105542.i>0){__fsL105542.c.expireAt=couponDatePlus((__fsL105542.tpl.days||30)+__fsL105542.p.packGapDays*__fsL105542.i)}
   __fsL105542.tpl.stock=Math.max(0,(__fsL105542.tpl.stock||0)-1);__fsL105542.tpl.issued=(__fsL105542.tpl.issued||0)+1}
}
function __fsc105545(__fsL105542){
for(__fsL105542.j=(0);__fsL105542.j<__fsL105542.qty;__fsL105542.j++){
    __fsL105542.c2=(issueCouponTo(__fsL105542.m,{name:__fsL105542.p.name,amount:__fsL105542.p.gift,threshold:__fsL105542.p.amt||0},
     __fsL105542.source||__fsL105542.p.name));
    if(__fsL105542.p.packGapDays>0&&__fsL105542.j>0)__fsL105542.c2.expireAt=couponDatePlus(30+__fsL105542.p.packGapDays*__fsL105542.j)}
}
function __fsc105547(__fsL105542){
if(__fsL105542.p.gift>0&&(__fsL105542.p.type==="消费有礼"||__fsL105542.p.type==="节日有礼"
    ||__fsL105542.p.type==="首单有礼"||__fsL105542.p.type==="结账推送券包"||__fsL105542.p.type==="签到有礼"
    ||__fsL105542.p.type==="评价有礼"||__fsL105542.p.type==="抽奖活动")){var __fso105546=__fsc105545(__fsL105542);if(__fso105546&&(__fso105546.__r||__fso105546.__b||__fso105546.__c))return __fso105546;}
}
function __fsc105549(__fsL105542){
if(!mpLimitOk(__fsL105542.p,__fsL105542.m))return {__b:1};
__fsL105542.qty=(Math.max(1,__fsL105542.p.couponQty||1));__fsL105542.tpl=(null);
if(__fsL105542.p.couponId)__fsL105542.tpl=(S.coupons||[]).filter(function(c){return c.id===__fsL105542.p.couponId})[0];
}
function __fsc105550(__fsL105542){
if(__fsL105542.tpl){var __fso105544=__fsc105543(__fsL105542);if(__fso105544&&(__fso105544.__r||__fso105544.__b||__fso105544.__c))return __fso105544;}else{var __fso105548=__fsc105547(__fsL105542);if(__fso105548&&(__fso105548.__r||__fso105548.__b||__fso105548.__c))return __fso105548;}
if(__fsL105542.p.giftPoints>0){__fsL105542.m.points=(__fsL105542.m.points||0)+__fsL105542.p.giftPoints;
   grantRecord({kind:"points",memberId:__fsL105542.m.id,amount:__fsL105542.p.giftPoints,name:__fsL105542.p.name});
   memberLedger(__fsL105542.m,"活动赠积分",0,__fsL105542.p.giftPoints,__fsL105542.p.name)}
}
function __fsc105551(__fsL105542){
if(__fsL105542.p.giftBalance>0){__fsL105542.m.balance+=__fsL105542.p.giftBalance;
   __fsL105542.m.giftBalance=(__fsL105542.m.giftBalance||0)+__fsL105542.p.giftBalance;
   grantRecord({kind:"balance",memberId:__fsL105542.m.id,amount:__fsL105542.p.giftBalance,name:__fsL105542.p.name});
   memberLedger(__fsL105542.m,"活动赠余额",__fsL105542.p.giftBalance,0,__fsL105542.p.name)}
if(__fsL105542.p.giftGrowth>0){__fsL105542.m.growth=(__fsL105542.m.growth||0)+__fsL105542.p.giftGrowth;
   grantRecord({kind:"growth",memberId:__fsL105542.m.id,amount:__fsL105542.p.giftGrowth,name:__fsL105542.p.name});
   memberLedger(__fsL105542.m,"活动赠成长值",0,0,__fsL105542.p.name+" +"+__fsL105542.p.giftGrowth+"成长值")}
mpRecordUse(__fsL105542.p,__fsL105542.m,(__fsL105542.p.giftBalance||0),0);
__fsL105542.granted++
}
function __fsc105553(__fsL105542){
__fsL105542.times=Math.max(1,__fsL105542.times||1);
__fsL105542.granted=(0);
for(__fsL105542.t=(0);__fsL105542.t<__fsL105542.times;__fsL105542.t++){var __fso105552=__fsc105549(__fsL105542);if(!__fso105552)__fso105552=__fsc105550(__fsL105542);if(!__fso105552)__fso105552=__fsc105551(__fsL105542);if(__fso105552){if(__fso105552.__b)break;if(__fso105552.__c)continue;if(__fso105552.__r)return __fso105552}}
return {__r:1,v:(__fsL105542.granted)};
}
function mpGrantCombo(p,m,times,source){var __fsL105542={__this:this,__args:arguments};__fsL105542.p=p;__fsL105542.m=m;__fsL105542.times=times;__fsL105542.source=source;var __hs=[__fsc105553];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105542);if(__o&&__o.__r)return __o.v}}
function __fsc105557(__fsL105554){
if(["消费有礼","节日有礼","首单有礼","结账推送券包"].indexOf(__fsL105554.p.type)<0)return {__r:1,v:undefined};
if(!memberPromoActive(__fsL105554.p)||!memberPromoAudienceOk(__fsL105554.p,__fsL105554.__up.m))return {__r:1,v:undefined};
if(!mpTimeOk(__fsL105554.p)||!mpChannelOk(__fsL105554.p,__fsL105554.__up.ctx)||!mpLimitOk(__fsL105554.p,__fsL105554.__up.m))return {__r:1,v:undefined};
if(__fsL105554.p.type==="首单有礼"&&S.bills.some(function(b){
    return b.memberPhone===__fsL105554.__up.m.phone&&!b.voided}))return {__r:1,v:undefined};
__fsL105554.base=(__fsL105554.p.rewardScope?__fsL105554.__up.payable:__fsL105554.__up.sub);__fsL105554.times=(0);
if(!__fsL105554.__up.m.promoProgress)__fsL105554.__up.m.promoProgress={};
__fsL105554.prog=(__fsL105554.__up.m.promoProgress[__fsL105554.p.id]||(__fsL105554.__up.m.promoProgress[__fsL105554.p.id]={amt:0,n:0}));
}
function __fsc105558(__fsL105554){
if(__fsL105554.p.condType==="every"&&__fsL105554.p.amt>0)__fsL105554.times=Math.floor(__fsL105554.base/__fsL105554.p.amt);
  else if(__fsL105554.p.condType==="accum"&&__fsL105554.p.amt>0){
   __fsL105554.prog.amt+=__fsL105554.base;__fsL105554.times=Math.floor(__fsL105554.prog.amt/__fsL105554.p.amt);
   if(__fsL105554.times>0)__fsL105554.prog.amt-=__fsL105554.times*__fsL105554.p.amt}
  else if(__fsL105554.p.condType==="count"){
   __fsL105554.prog.n++;__fsL105554.need=(__fsL105554.p.condCount||1);
   __fsL105554.times=Math.floor(__fsL105554.prog.n/__fsL105554.need);if(__fsL105554.times>0)__fsL105554.prog.n-=__fsL105554.times*__fsL105554.need}
  else __fsL105554.times=(__fsL105554.p.amt<=0||__fsL105554.base>=__fsL105554.p.amt)?1:0;
__fsL105554.tiers=((__fsL105554.p.tiers||[]).filter(function(t){return t.amt>0&&t.gift>0&&__fsL105554.base>=t.amt})
   .sort(function(a,b){return b.amt-a.amt}));
}
function __fsc105559(__fsL105554){
if(__fsL105554.tiers.length&&__fsL105554.times>0){
   issueCouponTo(__fsL105554.__up.m,{name:__fsL105554.p.name,amount:__fsL105554.tiers[0].gift,threshold:0},__fsL105554.p.name);
   mpRecordUse(__fsL105554.p,__fsL105554.__up.m,0,__fsL105554.__up.payable);__fsL105554.times=0}
if(__fsL105554.times>0){__fsL105554.g=(mpGrantCombo(__fsL105554.p,__fsL105554.__up.m,__fsL105554.times,__fsL105554.p.name));
   if(__fsL105554.g){__fsL105554.rec=(S.memberPromos.filter(function(x){return x.id===__fsL105554.p.id})[0]);
    if(__fsL105554.rec){__fsL105554.rec.revenue=Math.round(((__fsL105554.rec.revenue||0)+__fsL105554.__up.payable)*100)/100;
     promoStatRecord("mpromo",__fsL105554.rec,0,__fsL105554.__up.payable,0)}
    log("会员活动",__fsL105554.__up.m.name+"「"+__fsL105554.p.name+"」赠送已到账")}}
}
function __fsd105556(Lup,__this,__args,p){var __fsL105554={__up:Lup,__this:__this,__args:__args};__fsL105554.p=p;var __hs=[__fsc105557,__fsc105558,__fsc105559];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105554);if(__o&&__o.__r)return __o.v}}
function __fsp105555(__fsL105554){return (function (p){return __fsd105556(__fsL105554,this,arguments,p)})}
function __fsc105560(__fsL105554){
ensureMemberCfg();
ensureMarketingCfg();
void((S.memberPromos).forEach(__fsp105555(__fsL105554)));
}
function mpCheckoutGrants(m,sub,payable,ctx){var __fsL105554={__this:this,__args:arguments};__fsL105554.m=m;__fsL105554.sub=sub;__fsL105554.payable=payable;__fsL105554.ctx=ctx;var __hs=[__fsc105560];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105554);if(__o&&__o.__r)return __o.v}}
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
function __fsc105562(__fsL105561){
ensureMemberCfg();
ensureMarketingCfg();
__fsL105561.p=(memberPromoFor(__fsL105561.m,"开卡礼"));
if(!__fsL105561.p||!mpLimitOk(__fsL105561.p,__fsL105561.m))return {__r:1,v:(null)};
__fsL105561.qty=(Math.max(1,__fsL105561.p.couponQty||1));__fsL105561.tpl=(null);
if(__fsL105561.p.couponId)__fsL105561.tpl=(S.coupons||[]).filter(function(c){return c.id===__fsL105561.p.couponId})[0];
if(__fsL105561.tpl){for(__fsL105561.i=(0);__fsL105561.i<__fsL105561.qty;__fsL105561.i++){issueCouponTo(__fsL105561.m,__fsL105561.tpl,"开卡礼");
   __fsL105561.tpl.stock=Math.max(0,(__fsL105561.tpl.stock||0)-1);__fsL105561.tpl.issued=(__fsL105561.tpl.issued||0)+1}}
 else if(__fsL105561.p.gift>0)for(__fsL105561.j=(0);__fsL105561.j<__fsL105561.qty;__fsL105561.j++)
  issueCouponTo(__fsL105561.m,{name:__fsL105561.p.name,amount:__fsL105561.p.gift,threshold:__fsL105561.p.amt||0},"开卡礼");
}
function __fsc105563(__fsL105561){
if(__fsL105561.p.giftPoints>0){__fsL105561.m.points=(__fsL105561.m.points||0)+__fsL105561.p.giftPoints;
  memberLedger(__fsL105561.m,"开卡礼积分",0,__fsL105561.p.giftPoints,__fsL105561.p.name)}
if(__fsL105561.p.openBalance>0){__fsL105561.m.balance+=__fsL105561.p.openBalance;
  __fsL105561.m.giftBalance=(__fsL105561.m.giftBalance||0)+__fsL105561.p.openBalance;
  memberLedger(__fsL105561.m,"开卡礼余额",__fsL105561.p.openBalance,0,__fsL105561.p.name)}
mpRecordUse(__fsL105561.p,__fsL105561.m,(__fsL105561.tpl?0:__fsL105561.p.gift*__fsL105561.qty)+(__fsL105561.p.openBalance||0),0);
return {__r:1,v:(__fsL105561.p)};
}
function mpApplyOpenGift(m){var __fsL105561={__this:this,__args:arguments};__fsL105561.m=m;var __hs=[__fsc105562,__fsc105563];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105561);if(__o&&__o.__r)return __o.v}}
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
function __fsc105565(__fsL105564){
if(!__fsL105564.pk.on)return {__r:1,v:(false)};
if(!marketBindCheck(["recharge"],[__fsL105564.pk.id],null).ok)return {__r:1,v:(false)};
__fsL105564.t=(localToday());
if(__fsL105564.pk.start&&__fsL105564.t<__fsL105564.pk.start)return {__r:1,v:(false)};
if(__fsL105564.pk.end&&__fsL105564.t>__fsL105564.pk.end)return {__r:1,v:(false)};
if(__fsL105564.pk.showCycle==="monthly"&&__fsL105564.pk.showDay>0&&new Date().getDate()!==__fsL105564.pk.showDay)return {__r:1,v:(false)};
}
function __fsc105566(__fsL105564){
if(__fsL105564.pk.showCycle==="weekly"&&__fsL105564.pk.showDay!=null&&__fsL105564.pk.showDay!==""
  &&new Date().getDay()!==__fsL105564.pk.showDay)return {__r:1,v:(false)};
if(__fsL105564.pk.level&&__fsL105564.pk.level!=="全部会员"&&__fsL105564.m&&__fsL105564.pk.level!==__fsL105564.m.level)return {__r:1,v:(false)};
if(!__fsL105564.pk.storeUniversal&&__fsL105564.pk.storeScope&&__fsL105564.pk.storeScope!=="全部"
  &&__fsL105564.pk.storeScope!==S.currentStoreId)return {__r:1,v:(false)};
}
function __fsc105567(__fsL105564){
if(__fsL105564.m&&__fsL105564.pk.perLimit>0&&((__fsL105564.m.packCounts||{})[__fsL105564.pk.id]||0)>=__fsL105564.pk.perLimit)return {__r:1,v:(false)};
if(__fsL105564.m&&__fsL105564.pk.maxRechargeTimes>0&&(__fsL105564.m.rechargeTimes||0)>=__fsL105564.pk.maxRechargeTimes)return {__r:1,v:(false)};
}
function __fsc105568(__fsL105564){
if(__fsL105564.m&&__fsL105564.pk.firstRechargeOnly&&(__fsL105564.m.rechargeTimes||0)>0)return {__r:1,v:(false)};
return {__r:1,v:(true)};
}
function packOk(pk,m){var __fsL105564={__this:this,__args:arguments};__fsL105564.pk=pk;__fsL105564.m=m;var __hs=[__fsc105565,__fsc105566,__fsc105567,__fsc105568];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105564);if(__o&&__o.__r)return __o.v}}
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
function __fsc105572(__fsL105569){
__fsL105569.x.id=__fsL105569.x.id||uid("tm");
__fsL105569.x.code=__fsL105569.x.code||("ZD-"+(__fsL105569.i+1<10?"0":"")+(__fsL105569.i+1));
__fsL105569.x.person=__fsL105569.x.person||"未命名终端";
__fsL105569.x.role=__fsL105569.x.role||"服务员";
__fsL105569.x.status=["ordering","idle","offline"].indexOf(__fsL105569.x.status)>=0?__fsL105569.x.status:"idle";
__fsL105569.x.cartCount=__fsL105569.x.cartCount||0;
__fsL105569.x.cartAmount=__fsL105569.x.cartAmount||0;
__fsL105569.x.lastSeenSec=__fsL105569.x.lastSeenSec||0;
__fsL105569.x.todayOrders=__fsL105569.x.todayOrders||0;
__fsL105569.x.todayAmount=__fsL105569.x.todayAmount||0;
__fsL105569.x.battery=__fsL105569.x.battery||0;
__fsL105569.x.activity=String(__fsL105569.x.activity||"").split("，")[0];
}
function __fsc105573(__fsL105569){
if(__fsL105569.x.loggedIn===undefined)__fsL105569.x.loggedIn=!!(__fsL105569.x.loginAt&&__fsL105569.x.loginAt!=="—");
if(!__fsL105569.x.lastActiveAt)__fsL105569.x.lastActiveAt=__fsL105569.x.loggedIn
    ?opClockAgo(Math.round((__fsL105569.x.lastSeenSec||0)/60)):"昨天 21:46"
}
function __fsd105571(Lup,__this,__args,x,i){var __fsL105569={__up:Lup,__this:__this,__args:__args};__fsL105569.x=x;__fsL105569.i=i;var __hs=[__fsc105572,__fsc105573];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105569);if(__o&&__o.__r)return __o.v}}
function __fsp105570(__fsL105569){return (function (x,i){return __fsd105571(__fsL105569,this,arguments,x,i)})}
function __fsc105574(__fsL105569){
if((!Array.isArray(S.terminals)||!S.terminals.length)&&!S._demoClearedV1)S.terminals=defaultTerminals();
if(!Array.isArray(S.terminals))S.terminals=[];
void((S.terminals).forEach(__fsp105570(__fsL105569)));
return {__r:1,v:(S.terminals)};
}
function ensureTerminals(){var __fsL105569={__this:this,__args:arguments};var __hs=[__fsc105574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105569);if(__o&&__o.__r)return __o.v}}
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
function __fsc105576(__fsL105575){
__fsL105575.metaOf=function metaOf(raw){if(!raw)return null;try{var o=JSON.parse(raw);
   if(!o||typeof o!=="object"||o.__dscjIdbStub)return null;
   return{rev:o._rev||o.rev||0,at:o._updatedAt||0}}catch(e){return null}};
}
function __fsc105577(__fsL105575){
__fsL105575.dm=(__fsL105575.metaOf(__fsL105575.dbPayload));__fsL105575.lm=(__fsL105575.metaOf(__fsL105575.lsPayload));
__fsL105575.dRev=(Math.max(__fsL105575.dbRev||0,__fsL105575.dm?__fsL105575.dm.rev:0));__fsL105575.lRev=(__fsL105575.lm?__fsL105575.lm.rev:0);
if(__fsL105575.lsPayload&&__fsL105575.lm&&(!__fsL105575.dbPayload||__fsL105575.lRev>__fsL105575.dRev||(__fsL105575.lRev===__fsL105575.dRev&&__fsL105575.lm.at>(__fsL105575.dm?__fsL105575.dm.at:0))))
  return {__r:1,v:({source:"ls",payload:__fsL105575.lsPayload,rev:__fsL105575.lRev,dbRev:__fsL105575.dRev})};
if(__fsL105575.dbPayload)return {__r:1,v:({source:"db",payload:__fsL105575.dbPayload,rev:__fsL105575.dRev,dbRev:__fsL105575.dRev})};
if(__fsL105575.lsPayload&&__fsL105575.lm)return {__r:1,v:({source:"ls",payload:__fsL105575.lsPayload,rev:__fsL105575.lRev,dbRev:__fsL105575.dRev})};
return {__r:1,v:({source:"none",payload:null,rev:0,dbRev:__fsL105575.dRev})};
}
function _pickNewerState(dbPayload,dbRev,lsPayload){var __fsL105575={__this:this,__args:arguments};__fsL105575.dbPayload=dbPayload;__fsL105575.dbRev=dbRev;__fsL105575.lsPayload=lsPayload;var __hs=[__fsc105576,__fsc105577];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105575);if(__o&&__o.__r)return __o.v}}
/* 单号高水位: 恢复旧备份/导入旧备份后 seq 只升不降, 已开出的单号绝不重发 */
function __fsc105579(__fsL105578){
if(!__fsL105578.st||typeof __fsL105578.st!=="object")return {__r:1,v:(__fsL105578.st)};
if(!__fsL105578.st.seq||typeof __fsL105578.st.seq!=="object")__fsL105578.st.seq={};
__fsL105578.hw=({});
try{if(typeof localStorage!=="undefined")
  __fsL105578.hw=JSON.parse(localStorage.getItem("dscj_seq_highwater")||"{}")||{}}catch(e){}
}
function __fsc105580(__fsL105578){
["bill","queue","hold","waitCall"].forEach(function(k){
  var v=parseInt(__fsL105578.st.seq[k],10)||0;
  if(__fsL105578.keep&&(parseInt(__fsL105578.keep[k],10)||0)>v)v=parseInt(__fsL105578.keep[k],10)||0;
  if((parseInt(__fsL105578.hw[k],10)||0)>v)v=parseInt(__fsL105578.hw[k],10)||0;
  __fsL105578.st.seq[k]=v});
__fsL105578.maxBill=(0);
(Array.isArray(__fsL105578.st.bills)?__fsL105578.st.bills:[]).forEach(function(b){
  var m=/(\d+)$/.exec(String((b&&b.id)||""));
  if(m)__fsL105578.maxBill=Math.max(__fsL105578.maxBill,parseInt(m[1],10)||0)});
}
function __fsc105581(__fsL105578){
if(__fsL105578.st.seq.bill<=__fsL105578.maxBill)__fsL105578.st.seq.bill=__fsL105578.maxBill+1;
if(!__fsL105578.st.seq.bill)__fsL105578.st.seq.bill=1001;
if(!__fsL105578.st.seq.queue)__fsL105578.st.seq.queue=1;
if(!__fsL105578.st.seq.hold)__fsL105578.st.seq.hold=1;
if(!__fsL105578.st.seq.waitCall)__fsL105578.st.seq.waitCall=1;
return {__r:1,v:(__fsL105578.st)};
}
function _raiseSeq(st,keep){var __fsL105578={__this:this,__args:arguments};__fsL105578.st=st;__fsL105578.keep=keep;var __hs=[__fsc105579,__fsc105580,__fsc105581];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105578);if(__o&&__o.__r)return __o.v}}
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
