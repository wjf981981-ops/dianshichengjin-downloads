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
