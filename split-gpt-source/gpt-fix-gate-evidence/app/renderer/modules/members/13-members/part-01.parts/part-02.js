function __fsp104348(__fsL104127){return (__fsL104127.ep.rechargeMultiple||"")}
function __fsp104219(__fsL104127){return ((__fsp104220(__fsL104127) + __fsp104348(__fsL104127)))}
function __fsp104218(__fsL104127){return ((__fsp104219(__fsL104127) + ('"></label>')))}
function __fsp104217(__fsL104127){return ((__fsp104218(__fsL104127) + ('<label class="f"><span>适用门店</span><select id="mp-store"><option value="全部">全部门店</option>')))}
function __fsp104349(__fsL104127){return ((S.storeAccounts||[]).map(function(x){return '<option value="'+x.id+'"'
    +(__fsL104127.ep.storeScope===x.id?" selected":"")+">"+esc(x.storeName||x.name||x.id)+"</option>"}).join(""))}
function __fsp104216(__fsL104127){return ((__fsp104217(__fsL104127) + __fsp104349(__fsL104127)))}
function __fsp104215(__fsL104127){return ((__fsp104216(__fsL104127) + ("</select></label>")))}
function __fsp104214(__fsL104127){return ((__fsp104215(__fsL104127) + ('<label class="f"><span>储值余额限制（元）</span><input id="mp-balmin" type="number" min="0" value="')))}
function __fsp104350(__fsL104127){return (__fsL104127.ep.balanceMin||"")}
function __fsp104213(__fsL104127){return ((__fsp104214(__fsL104127) + __fsp104350(__fsL104127)))}
function __fsp104212(__fsL104127){return ((__fsp104213(__fsL104127) + ('"></label>')))}
function __fsp104211(__fsL104127){return ((__fsp104212(__fsL104127) + ('<label class="f"><span>奖励范围</span><select id="mp-rewardscope">')))}
function __fsp104210(__fsL104127){return ((__fsp104211(__fsL104127) + ('<option value=""')))}
function __fsp104209(__fsL104127){return ((__fsp104210(__fsL104127) + (__fsL104127.ep.rewardScope?"":" selected")))}
function __fsp104208(__fsL104127){return ((__fsp104209(__fsL104127) + ('>整单金额</option>')))}
function __fsp104207(__fsL104127){return ((__fsp104208(__fsL104127) + ('<option value="cash"')))}
function __fsp104206(__fsL104127){return ((__fsp104207(__fsL104127) + (__fsL104127.ep.rewardScope==="cash"?" selected":"")))}
function __fsp104205(__fsL104127){return ((__fsp104206(__fsL104127) + ('>现金消费（不含券/积分抵扣）</option>')))}
function __fsp104204(__fsL104127){return ((__fsp104205(__fsL104127) + ('<option value="cashBalance"')))}
function __fsp104203(__fsL104127){return ((__fsp104204(__fsL104127) + (__fsL104127.ep.rewardScope==="cashBalance"?" selected":"")))}
function __fsp104202(__fsL104127){return ((__fsp104203(__fsL104127) + ('>现金+储值消费</option></select></label>')))}
function __fsp104201(__fsL104127){return ((__fsp104202(__fsL104127) + ('<label class="f"><span>按卡类别</span><select id="mp-cardtype">')))}
function __fsp104351(__fsL104127){return (["全部","个人卡","企业卡","家庭卡"].map(function(o){
    return "<option"+((__fsL104127.ep.cardType||"全部")===o?" selected":"")+">"+o+"</option>"}).join(""))}
function __fsp104200(__fsL104127){return ((__fsp104201(__fsL104127) + __fsp104351(__fsL104127)))}
function __fsp104199(__fsL104127){return ((__fsp104200(__fsL104127) + ("</select></label>")))}
function __fsp104198(__fsL104127){return ((__fsp104199(__fsL104127) + ('<label class="f"><span>分群客群（标签/客群名）</span><input id="mp-seg" value="')))}
function __fsp104352(__fsL104127){return (esc(__fsL104127.ep.segName||""))}
function __fsp104197(__fsL104127){return ((__fsp104198(__fsL104127) + __fsp104352(__fsL104127)))}
function __fsp104196(__fsL104127){return ((__fsp104197(__fsL104127) + ('"></label>')))}
function __fsp104195(__fsL104127){return ((__fsp104196(__fsL104127) + ('<label class="f"><span>权益包每张间隔天数</span><input id="mp-packgap" type="number" min="0" value="')))}
function __fsp104353(__fsL104127){return (__fsL104127.ep.packGapDays||"")}
function __fsp104194(__fsL104127){return ((__fsp104195(__fsL104127) + __fsp104353(__fsL104127)))}
function __fsp104193(__fsL104127){return ((__fsp104194(__fsL104127) + ('"></label>')))}
function __fsp104192(__fsL104127){return ((__fsp104193(__fsL104127) + (pickChecks("mp-prizes","抽奖奖项（最多选8个）",["免单","8折券","满100减20券","满50减10券","赠招牌菜","赠凉菜","赠饮料","100积分","谢谢参与"],__fsL104127.ep.prizes,true))))}
function __fsp104191(__fsL104127){return ((__fsp104192(__fsL104127) + ('<label class="f"><span>充值送等级</span><select id="mp-giftlevel"><option value="">不送</option>')))}
function __fsp104190(__fsL104127){return ((__fsp104191(__fsL104127) + (memberLevelsSorted().map(function(l){return "<option"
    +(__fsL104127.ep.giftLevel===l.name?" selected":"")+">"+esc(l.name)+"</option>"}).join(""))))}
function __fsp104189(__fsL104127){return ((__fsp104190(__fsL104127) + ("</select></label>")))}
function __fsp104188(__fsL104127){return ((__fsp104189(__fsL104127) + ('<label class="f"><span>送等级期限（天）</span><input id="mp-giftleveldays" type="number" min="0" value="')))}
function __fsp104354(__fsL104127){return (__fsL104127.ep.giftLevelDays||"")}
function __fsp104187(__fsL104127){return ((__fsp104188(__fsL104127) + __fsp104354(__fsL104127)))}
function __fsp104186(__fsL104127){return ((__fsp104187(__fsL104127) + ('"></label>')))}
function __fsp104185(__fsL104127){return ((__fsp104186(__fsL104127) + ('<label class="f"><span>助力返现比例（%）</span><input id="mp-cashback" type="number" min="0" value="')))}
function __fsp104355(__fsL104127){return (__fsL104127.ep.cashbackPct||"")}
function __fsp104184(__fsL104127){return ((__fsp104185(__fsL104127) + __fsp104355(__fsL104127)))}
function __fsp104183(__fsL104127){return ((__fsp104184(__fsL104127) + ('"></label>')))}
function __fsp104182(__fsL104127){return ((__fsp104183(__fsL104127) + ('<label class="f"><span>分销佣金比例（%）</span><input id="mp-commission" type="number" min="0" value="')))}
function __fsp104356(__fsL104127){return (__fsL104127.ep.commissionPct||"")}
function __fsp104181(__fsL104127){return ((__fsp104182(__fsL104127) + __fsp104356(__fsL104127)))}
function __fsp104180(__fsL104127){return ((__fsp104181(__fsL104127) + ('"></label>')))}
function __fsp104179(__fsL104127){return ((__fsp104180(__fsL104127) + ('<label class="f wide"><span>活动说明</span><input id="mp-desc" aria-label="活动说明" placeholder="" value="')))}
function __fsp104357(__fsL104127){return (esc(__fsL104127.ep.desc||""))}
function __fsp104178(__fsL104127){return ((__fsp104179(__fsL104127) + __fsp104357(__fsL104127)))}
function __fsp104177(__fsL104127){return ((__fsp104178(__fsL104127) + ('"></label>')))}
function __fsp104176(__fsL104127){return ((__fsp104177(__fsL104127) + ("</div>")))}
function __fsp104175(__fsL104127){return ((__fsp104176(__fsL104127) + ('<div class="row" style="margin-top:14px"><label class="switch"><input type="checkbox" id="mp-on"')))}
function __fsp104358(__fsL104127){return ((mpDraft&&mpDraft.on===false)?"":" checked")}
function __fsp104174(__fsL104127){return ((__fsp104175(__fsL104127) + __fsp104358(__fsL104127)))}
function __fsp104173(__fsL104127){return ((__fsp104174(__fsL104127) + ('> 启用这个活动</label><button class="btn pri big" data-act="mp-add">')))}
function __fsp104172(__fsL104127){return ((__fsp104173(__fsL104127) + (mpEditId?"保存会员活动修改":mpDraft?"保存复制的会员活动":"新建会员活动")))}
function __fsp104171(__fsL104127){return ((__fsp104172(__fsL104127) + ('</button>')))}
function __fsp104170(__fsL104127){return ((__fsp104171(__fsL104127) + (mpEditId?'<button class="btn big" data-act="mp-edit-cancel">取消编辑</button>':"")))}
function __fsc104359(__fsL104127){
__fsL104127.ep=(S.memberPromos.filter(function(x){return x.id===mpEditId})[0]||mpDraft||{});
return {__r:1,v:((__fsp104170(__fsL104127) + ('<span class="muted">保存后生效</span></div>')))};
}
function __fsd104169(Lup,__this,__args){var __fsL104127={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc104359];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104127);if(__o&&__o.__r)return __o.v}}
function __fsp104168(__fsL104127){return (function (){return __fsd104169(__fsL104127,this,arguments)})}
function __fsp104167(__fsL104127){return (__fsp104168(__fsL104127)())}
function __fsp104129(__fsL104127){return ((__fsp104130(__fsL104127) + __fsp104167(__fsL104127)))}
function __fsc104360(__fsL104127){
ensureMemberCfg();
__fsL104127.onN=(S.memberPromos.filter(memberPromoActive).length);
__fsL104127.lvNames=(["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name})));
__fsL104127.h=((__fsp104129(__fsL104127) + ('</div>')));
__fsL104127.bdays=(S.members.filter(function(m){
   var d=mpBirthdayDiff(m);return d!=null&&d>=-7&&d<=0}));
__fsL104127.expCoupons=([]);
S.members.forEach(function(m){(m.coupons||[]).forEach(function(c){
   if(!c.used&&c.expireAt){var dd=Math.round(
     (new Date(c.expireAt)-new Date(localToday()))/86400000);
    if(dd>=0&&dd<=7)__fsL104127.expCoupons.push({m:m,c:c,dd:dd})}})});
__fsL104127.expLevels=(S.members.filter(function(m){
   if(!m.levelExpireAt)return false;
   var dd=Math.round((new Date(m.levelExpireAt)-new Date(localToday()))/86400000);
   return dd>=0&&dd<=30}));
__fsL104127.wakeList=(S.members.filter(function(m){
   return memDaysSince(memBillStats(m).last||m.joinedAt)>=(S.memberRules.wakeDays||30)}));
}
function __fsc104361(__fsL104127){
__fsL104127.hv=(S.members.slice().sort(function(a,b){
   return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,5));
__fsL104127.h+='<div class="card" id="memberHelper" style="margin-top:16px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">业务小能手</h3>'
  +'<span class="badge b-gray">企业微信未授权</span></div>'
  +'<div class="mp-meta" style="margin-top:10px">'
  +'<span class="badge">7天内生日 '+__fsL104127.bdays.length+" 人</span>"
  +'<span class="badge">7天内券到期 '+__fsL104127.expCoupons.length+" 张</span>"
  +'<span class="badge">30天内等级到期 '+__fsL104127.expLevels.length+" 人</span>"
  +'<span class="badge">到店提醒（沉睡） '+__fsL104127.wakeList.length+" 人</span>"
  +'<span class="badge">权益卡到期提醒 '
  +S.members.reduce(function(n,m){return n+(m.cards||[]).filter(function(c){
     if(!c.expireAt||c.status==="已退款")return false;
     var dd=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
     return dd>=0&&dd<=(c.remindDays!=null?c.remindDays:7)}).length},0)
  +" 张</span></div>"
  +__fsL104127.bdays.slice(0,10).map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">生日 '+esc(String(m.birthday).slice(-5))
     +" · "+esc(maskPhone(m.phone||""))+"</div></div>"
     +'<span class="badge b-free">生日提醒</span></div>'}).join("")
  +__fsL104127.expCoupons.slice(0,10).map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.m.name)
     +'</b><div class="muted">「'+esc(x.c.name)+"」"+x.dd+"天后到期</div></div>"
     +'<span class="badge b-res">券到期</span></div>'}).join("")
  +__fsL104127.expLevels.slice(0,10).map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">'+esc(m.level)+"等级 "+esc(m.levelExpireAt)
     +"到期</div></div>"
     +'<span class="badge b-res">会员到期</span></div>'}).join("")
  +'<h3 style="margin:16px 0 8px;font-size:17px">高价值会员洞察</h3>'
  +__fsL104127.hv.map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">累计消费 '+(m.totalSpent||0)
     +" · 消费 "+__fsL104127.freq(m)+" · 常吃 "+esc(__fsL104127.favDish(m))
     +" · 成长值 "+(m.growth||0)+"</div></div>"
     +'<span class="badge">'+esc(m.level)+"</span></div>"}).join("")
  +"</div>";
return {__r:1,v:(__fsL104127.h)};
}
function memberPromosHtml(){var __fsL104127={__this:this,__args:arguments};var __hs=[__fsc104128,__fsc104360,__fsc104361];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104127);if(__o&&__o.__r)return __o.v}}
var memSearchQ="",memLevelF="全部等级",memCardF="全部状态";
var memPage=1;var MEM_PAGE_SIZE=50;
var memRepRange="30",memRepLevel="全部",memRepStore="current";
function memRepFrom(){
 var t=localToday();
 if(memRepRange==="today")return t;
 if(memRepRange==="7")return daysAgo(6);
 if(memRepRange==="30")return daysAgo(29);
 if(memRepRange==="month")return t.slice(0,8)+"01";
 return "0000-01-01"}
function memRepLabel(){
 return {today:"今日","7":"近7天","30":"近30天",month:"本月",all:"全部"}[memRepRange]||"近30天"}
function __fsc104363(__fsL104362){
__fsL104362.inLv=function inLv(m){return !__fsL104362.lvOn||(m&&m.level===memRepLevel)};
__fsL104362.ledSum=function ledSum(type,f){return __fsL104362.led.filter(function(x){return x.type===type})
  .reduce(function(s,x){return s+f(x)},0)};
__fsL104362.mdOf=function mdOf(m){return (m.birthday||"").slice(5)};
__fsL104362.daysToBirth=function daysToBirth(m){
  if(!m.birthday)return 999;
  var md=m.birthday.slice(5),y=+__fsL104362.todayStr.slice(0,4);
  var d1=new Date(y+"-"+md+"T00:00:00");
  if(d1.getTime()<__fsL104362.nowMs)d1=new Date((y+1)+"-"+md+"T00:00:00");
  return Math.round((d1.getTime()-__fsL104362.nowMs)/86400000)};
}
function __fsc104364(__fsL104362){
ensureMemberCfg();
__fsL104362.from=(memRepFrom());__fsL104362.todayStr=(localToday());
__fsL104362.lvOn=(memRepLevel!=="全部");
__fsL104362.ms=(S.members.filter(function(m){return !__fsL104362.lvOn||m.level===memRepLevel}));
__fsL104362.byId=({});__fsL104362.byPhone=({});
S.members.forEach(function(m){__fsL104362.byId[m.id]=m;__fsL104362.byPhone[m.phone]=m});
__fsL104362.led=(allMemberLedger().filter(function(x){
  return String(x.time||"").slice(0,10)>=__fsL104362.from&&__fsL104362.inLv(__fsL104362.byId[x.memberId]||__fsL104362.byPhone[x.phone])}));
__fsL104362.rechargeN=(__fsL104362.led.filter(function(x){return x.type==="储值"}).length);
__fsL104362.rechargeAmt=(__fsL104362.ledSum("储值",function(x){return x.amount||0}));
__fsL104362.giftAmt=(__fsL104362.ledSum("储值赠送",function(x){return x.amount||0}));
__fsL104362.balSpend=(-__fsL104362.ledSum("储值消费",function(x){return x.amount||0}));
__fsL104362.balAdj=(__fsL104362.ledSum("储值调整",function(x){return x.amount||0}));
__fsL104362.balTotal=(__fsL104362.ms.reduce(function(s,m){return s+(m.balance||0)},0));
__fsL104362.giftBal=(__fsL104362.ms.reduce(function(s,m){return s+(m.giftBalance||0)},0));
__fsL104362.balPeople=(__fsL104362.ms.filter(function(m){return (m.balance||0)>0}).length);
}
function __fsc104365(__fsL104362){
__fsL104362.bills=(S.bills.filter(function(b){
  return !b.voided&&billBizDate(b)>=__fsL104362.from&&b.memberPhone&&__fsL104362.inLv(__fsL104362.byPhone[b.memberPhone])}));
__fsL104362.allBills=(S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=__fsL104362.from}));
__fsL104362.spendAmt=(__fsL104362.bills.reduce(function(s,b){return s+(b.paid||0)},0));
__fsL104362.allAmt=(__fsL104362.allBills.reduce(function(s,b){return s+(b.paid||0)},0));
__fsL104362.spendMap=({});
__fsL104362.bills.forEach(function(b){
  if(!__fsL104362.spendMap[b.memberPhone])__fsL104362.spendMap[b.memberPhone]={name:b.memberName||"会员",phone:b.memberPhone,n:0,amt:0};
  __fsL104362.spendMap[b.memberPhone].n++;__fsL104362.spendMap[b.memberPhone].amt+=b.paid||0});
__fsL104362.spenders=(Object.keys(__fsL104362.spendMap).map(function(k){return __fsL104362.spendMap[k]})
  .sort(function(a,b){return b.amt-a.amt}));
__fsL104362.repeatN=(__fsL104362.spenders.filter(function(x){return x.n>=2}).length);
__fsL104362.ptsIn=(__fsL104362.led.filter(function(x){return (x.points||0)>0})
  .reduce(function(s,x){return s+x.points},0));
__fsL104362.ptsOut=(-__fsL104362.led.filter(function(x){return (x.points||0)<0})
  .reduce(function(s,x){return s+x.points},0));
__fsL104362.ptsExchange=(-__fsL104362.ledSum("积分兑换",function(x){return x.points||0}));
}
function __fsc104366(__fsL104362){
__fsL104362.ptsDeduct=(-__fsL104362.ledSum("积分抵扣",function(x){return x.points||0}));
__fsL104362.ptsTotal=(__fsL104362.ms.reduce(function(s,m){return s+(m.points||0)},0));
__fsL104362.ptsPeople=(__fsL104362.ms.filter(function(m){return (m.points||0)>0}).length);
__fsL104362.levels=(memberLevelsSorted().map(function(l){
  var lm=S.members.filter(function(m){return m.level===l.name});
  var spent=lm.reduce(function(s,m){return s+(m.totalSpent||0)},0);
  return{name:l.name,n:lm.length,
   pct:S.members.length?lm.length/S.members.length*100:0,
   spent:spent,avg:lm.length?spent/lm.length:0,
   bal:lm.reduce(function(s,m){return s+(m.balance||0)},0),
   cardFee:lm.reduce(function(s,m){return s+(m.cardFee||0)},0)}}));
__fsL104362.cardFeeN=(__fsL104362.led.filter(function(x){return x.type==="开卡费"}).length);
__fsL104362.cardFeeAmt=(__fsL104362.ledSum("开卡费",function(x){return x.amount||0}));
__fsL104362.upgradeN=(__fsL104362.led.filter(function(x){return x.type==="升级"}).length);
__fsL104362.newN=(__fsL104362.ms.filter(function(m){return (m.joinedAt||"")>=__fsL104362.from}).length);
__fsL104362.month=(__fsL104362.todayStr.slice(0,7));__fsL104362.md=(__fsL104362.todayStr.slice(5));
__fsL104362.birthMonth=(__fsL104362.ms.filter(function(m){return (m.birthday||"").slice(5,7)===__fsL104362.month.slice(5)})
  .sort(function(a,b){return __fsL104362.mdOf(a)<__fsL104362.mdOf(b)?-1:1}));
__fsL104362.nowMs=(new Date(__fsL104362.todayStr+"T00:00:00").getTime());
__fsL104362.in30=(__fsL104362.ms.filter(function(m){return __fsL104362.daysToBirth(m)<=30})
  .sort(function(a,b){return __fsL104362.daysToBirth(a)-__fsL104362.daysToBirth(b)}));
__fsL104362.lastBill=({});
}
function __fsc104367(__fsL104362){
S.bills.forEach(function(b){
  if(b.memberPhone&&!b.voided&&(!__fsL104362.lastBill[b.memberPhone]||b.date>__fsL104362.lastBill[b.memberPhone]))
   __fsL104362.lastBill[b.memberPhone]=b.date});
__fsL104362.churn=(__fsL104362.ms.map(function(m){
  var last=m.lastVisit||__fsL104362.lastBill[m.phone]||m.joinedAt||"";
  var days=last?Math.floor((__fsL104362.nowMs-new Date(last+"T00:00:00").getTime())/86400000):9999;
  return{m:m,last:last,days:days,never:!(m.totalSpent>0)&&!__fsL104362.lastBill[m.phone]}})
  .sort(function(a,b){return b.days-a.days}));
return {__r:1,v:({from:__fsL104362.from,label:memRepLabel(),level:memRepLevel,ms:__fsL104362.ms,led:__fsL104362.led,
  rechargeN:__fsL104362.rechargeN,rechargeAmt:__fsL104362.rechargeAmt,giftAmt:__fsL104362.giftAmt,balSpend:__fsL104362.balSpend,
  balAdj:__fsL104362.balAdj,balTotal:__fsL104362.balTotal,giftBal:__fsL104362.giftBal,balPeople:__fsL104362.balPeople,
  bills:__fsL104362.bills,spendAmt:__fsL104362.spendAmt,allAmt:__fsL104362.allAmt,spenders:__fsL104362.spenders,repeatN:__fsL104362.repeatN,
  ptsIn:__fsL104362.ptsIn,ptsOut:__fsL104362.ptsOut,ptsExchange:__fsL104362.ptsExchange,ptsDeduct:__fsL104362.ptsDeduct,
  ptsTotal:__fsL104362.ptsTotal,ptsPeople:__fsL104362.ptsPeople,levels:__fsL104362.levels,upgradeN:__fsL104362.upgradeN,newN:__fsL104362.newN,
  cardFeeN:__fsL104362.cardFeeN,cardFeeAmt:__fsL104362.cardFeeAmt,
  birthMonth:__fsL104362.birthMonth,in30:__fsL104362.in30,churn:__fsL104362.churn,
  churn30:__fsL104362.churn.filter(function(x){return x.days>=30}).length,
  churn60:__fsL104362.churn.filter(function(x){return x.days>=60}).length,
  churn90:__fsL104362.churn.filter(function(x){return x.days>=90}).length,
  neverN:__fsL104362.churn.filter(function(x){return x.never}).length,
  unused:__fsL104362.ms.reduce(function(s,m){
   return s+(m.coupons||[]).filter(function(c){return !c.used}).length},0)})};
}
function memberReportData(){var __fsL104362={__this:this,__args:arguments};var __hs=[__fsc104363,__fsc104364,__fsc104365,__fsc104366,__fsc104367];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104362);if(__o&&__o.__r)return __o.v}}
function __fsc104369(__fsL104368){
__fsL104368.kpi=function kpi(l,v,s){return '<div class="card"><div class="l">'+l+'</div><div class="v">'+v
  +'</div><div class="s">'+s+"</div></div>"};
__fsL104368.sec=function sec(t){return '<h3 style="margin:24px 0 8px">'+t+"</h3>"};
}
function __fsp104371(__fsL104368){return ('<div class="card" id="memberReport" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员报表</h3>'
  +'<span class="muted">'+__fsL104368.d.label+(__fsL104368.d.level!=="全部"?" · "+esc(__fsL104368.d.level):"")+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="member-report-export">导出会员报表 Excel</button>'
  +'<button class="btn" data-act="member-report-print">打印会员报表</button></div>'
  +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
  +[["today","今日"],["7","近7天"],["30","近30天"],["month","本月"],["all","全部"]]
   .map(function(r){return '<button class="chip'+(memRepRange===r[0]?" on":"")
    +'" data-act="memrep-range" data-id="'+r[0]+'">'+r[1]+"</button>"}).join("")
  +'<span style="width:14px"></span>'
  +["全部"].concat(memberLevelsSorted().map(function(l){return l.name}))
   .map(function(n){return '<button class="chip'+(memRepLevel===n?" on":"")
    +'" data-act="memrep-level" data-id="'+esc(n)+'">'+esc(n)+"</button>"}).join("")
  +"</div>"
  +'<div class="kpi" style="margin-top:16px">'
  +__fsL104368.kpi("会员人数",__fsL104368.d.ms.length+" 人",__fsL104368.d.label+"新增 "+__fsL104368.d.newN+" 人 · 升级 "+__fsL104368.d.upgradeN+" 人")
  +__fsL104368.kpi("储值余额合计",money(__fsL104368.d.balTotal),"其中赠送 "+money(__fsL104368.d.giftBal)+" · "+__fsL104368.d.balPeople+" 人有余额")
  +__fsL104368.kpi(__fsL104368.d.label+"储值到账",money(__fsL104368.d.rechargeAmt+__fsL104368.d.giftAmt),
   "充值 "+__fsL104368.d.rechargeN+" 笔 "+money(__fsL104368.d.rechargeAmt)+" · 赠送 "+money(__fsL104368.d.giftAmt))
  +__fsL104368.kpi(__fsL104368.d.label+"会员消费",money(__fsL104368.d.spendAmt),
   __fsL104368.d.bills.length+" 单 · 占全部营业额 "+(__fsL104368.d.allAmt?(__fsL104368.d.spendAmt/__fsL104368.d.allAmt*100).toFixed(1):0)+"%")
  +__fsL104368.kpi("积分余额合计",__fsL104368.d.ptsTotal+" 分",__fsL104368.d.ptsPeople+" 人有积分 · 未用券 "+__fsL104368.d.unused+" 张")
  +__fsL104368.kpi(__fsL104368.d.label+"开卡费",money(__fsL104368.d.cardFeeAmt),"开卡 "+__fsL104368.d.cardFeeN+" 笔")
  +__fsL104368.kpi("流失预警",__fsL104368.d.churn30+" 人","30天未到店 · 60天 "+__fsL104368.d.churn60+" 人 · 90天 "+__fsL104368.d.churn90+" 人")
  +"</div>"
  +__fsL104368.sec("储值报表 · "+__fsL104368.d.label)
  +'<div class="info-grid">'
  +[["充值笔数",__fsL104368.d.rechargeN+" 笔"],["充值金额",money(__fsL104368.d.rechargeAmt)],
    ["赠送金额",money(__fsL104368.d.giftAmt)],["储值消费",money(__fsL104368.d.balSpend)],
    ["储值调整净额",money(__fsL104368.d.balAdj)],["期末余额合计",money(__fsL104368.d.balTotal)],
    ["赠送余额",money(__fsL104368.d.giftBal)],["有余额人数",__fsL104368.d.balPeople+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +__fsL104368.sec("消费报表 · "+__fsL104368.d.label)
  +'<div class="info-grid">'
  +[["会员订单",__fsL104368.d.bills.length+" 单"],["会员消费额",money(__fsL104368.d.spendAmt)],
    ["客单价",__fsL104368.d.bills.length?money(__fsL104368.d.spendAmt/__fsL104368.d.bills.length):"—"],
    ["消费会员",__fsL104368.d.spenders.length+" 人"],
    ["复购会员（2单以上）",__fsL104368.d.repeatN+" 人"],
    ["复购率",__fsL104368.d.spenders.length?(__fsL104368.d.repeatN/__fsL104368.d.spenders.length*100).toFixed(0)+"%":"—"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +(__fsL104368.d.spenders.length?'<table style="margin-top:10px"><tr><th>消费排行</th><th>手机号</th><th>订单</th><th>消费额</th></tr>'
   +__fsL104368.d.spenders.slice(0,10).map(function(x,i){
     return "<tr><td><b>"+(i+1)+". "+esc(x.name)+"</b></td><td class=\"rep-phone\">"+esc(x.phone||"")
      +"</td><td>"+x.n+' 单</td><td class="money">'+money(x.amt)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">'+__fsL104368.d.label+'暂无会员消费</p>')
  +__fsL104368.sec("积分报表 · "+__fsL104368.d.label)
  +'<div class="info-grid">'
  +[["发放积分",__fsL104368.d.ptsIn+" 分"],["消耗积分",__fsL104368.d.ptsOut+" 分"],
    ["其中积分兑换",__fsL104368.d.ptsExchange+" 分"],["其中积分抵扣",__fsL104368.d.ptsDeduct+" 分"],
    ["净增积分",(__fsL104368.d.ptsIn-__fsL104368.d.ptsOut)+" 分"],["积分余额合计",__fsL104368.d.ptsTotal+" 分"],
    ["有积分人数",__fsL104368.d.ptsPeople+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +__fsL104368.sec("等级报表")
  +'<table><tr><th>等级</th><th>人数</th><th>占比</th><th>累计消费</th><th>人均累计</th><th>储值余额</th><th>开卡费</th></tr>'
  +__fsL104368.d.levels.map(function(l){
    return "<tr><td><b>"+esc(l.name)+"</b></td><td>"+l.n+" 人</td><td>"
     +l.pct.toFixed(1)+'%</td><td class="money">'+money(l.spent)
     +'</td><td class="money">'+money(l.avg)+'</td><td class="money">'
     +money(l.bal)+'</td><td class="money">'+money(l.cardFee||0)+"</td></tr>"}).join("")
  +"</table>"
  +'<p class="muted">'+__fsL104368.d.label+"升级 "+__fsL104368.d.upgradeN+" 人 · 新增会员 "+__fsL104368.d.newN+" 人</p>"
  +__fsL104368.sec("生日报表")
  +'<p>本月生日 <b>'+__fsL104368.d.birthMonth.length+'</b> 人 · 未来30天生日 <b>'+__fsL104368.d.in30.length+"</b> 人</p>"
  +(__fsL104368.d.in30.length?'<table><tr><th>会员</th><th>生日</th><th>等级</th><th>余额</th><th>积分</th></tr>'
   +__fsL104368.d.in30.slice(0,15).map(function(m){
     return "<tr><td><b>"+esc(m.name)+"</b></td><td>"+esc((m.birthday||"").slice(5))
      +"</td><td>"+esc(m.level)+'</td><td class="money">'+money(m.balance||0)
      +"</td><td>"+(m.points||0)+" 分</td></tr>"}).join("")+"</table>"
   :'<p class="muted">未来30天暂无会员生日</p>')
  +__fsL104368.sec("流失报表")
  +'<div class="info-grid">'
  +[["30天未到店",__fsL104368.d.churn30+" 人"],["60天未到店",__fsL104368.d.churn60+" 人"],
    ["90天未到店",__fsL104368.d.churn90+" 人"],["从未消费",__fsL104368.d.neverN+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +(__fsL104368.d.churn30?'<table style="margin-top:10px"><tr><th>会员</th><th>等级</th><th>上次到店</th><th>未到店</th><th>累计消费</th><th>余额</th></tr>'
   +__fsL104368.d.churn.filter(function(x){return x.days>=30}).slice(0,15).map(function(x){
     return "<tr><td><b>"+esc(x.m.name)+"</b></td><td>"+esc(x.m.level)+"</td><td>"
      +esc(x.last||"—")+"</td><td>"+x.days+' 天</td><td class="money">'
      +money(x.m.totalSpent||0)+'</td><td class="money">'+money(x.m.balance||0)
      +"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无30天未到店的会员</p>')
  +__fsL104368.sec("最近会员流水 · "+__fsL104368.d.label))}
function __fsp104372(__fsL104368){return (__fsL104368.d.led.length?__fsL104368.d.led.slice(0,15).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.type)+" · "+esc(x.name)
      +"</b><div class=\"muted\">"+esc(x.time)+(x.note?" · "+esc(x.note):"")
      +"</div></div>"
      +((x.amount||0)?'<span class="money">'+((x.amount>0)?"+":"")+money(x.amount)+"</span>":"")
      +((x.points||0)?'<span class="badge b-res">'+((x.points>0)?"+":"")+x.points+" 分</span>":"")
      +"</div>"}).join("")
   :'<p class="muted">'+__fsL104368.d.label+"暂无会员流水</p>")}
function __fsp104370(__fsL104368){return ((__fsp104371(__fsL104368) + __fsp104372(__fsL104368)))}
function __fsc104373(__fsL104368){
__fsL104368.d=(memberReportData());
__fsL104368.h=((__fsp104370(__fsL104368) + ("</div>")));
return {__r:1,v:(__fsL104368.h)};
}
function memberReportHtml(){var __fsL104368={__this:this,__args:arguments};var __hs=[__fsc104369,__fsc104373];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104368);if(__o&&__o.__r)return __o.v}}
function mpGroups(){ensureMemberCfg();if(!Array.isArray(S.memberRules.priceGroups))S.memberRules.priceGroups=[];return S.memberRules.priceGroups}
function mpGroupOf(m){if(!m||!m.mpGroupId)return null;return mpGroups().filter(function(g){return g.id===m.mpGroupId})[0]||null}
/* split-gpt: mpDishPrice 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function mpGroupOptions(sel){return '<option value="">不分组（逐道会员价）</option>'+mpGroups().map(function(g){
 return '<option value="'+esc(g.id)+'"'+(g.id===sel?" selected":"")+">"+esc(g.name)+" "+g.rate+"折</option>"}).join("")}
function mpgSelCount(){var n=document.querySelectorAll(".mpg-dish:checked").length;
 var c=document.getElementById("mpg-sel-count");if(c)c.textContent="已选 "+n+"/"+document.querySelectorAll(".mpg-dish").length+" 道"}
/* split-gpt: mpgDishFilter 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function memberPriceFilter(src){
 var q=((document.getElementById("mp-search")||{}).value||"").trim();
 var bc=document.getElementById("mp-cat"),fc=document.getElementById("mp-filter-cat");
 var cat=(src==="batch"?(bc||{}).value:(fc||{}).value)||"全部";
 if(bc)bc.value=cat;if(fc)fc.value=cat;window._mpCat=cat;
 var n=0,shown={};
 document.querySelectorAll("#memberPrice tr[data-mp-name]").forEach(function(tr){
  var ok=(cat==="全部"||tr.getAttribute("data-mp-cat")===cat)
   &&(!q||tr.getAttribute("data-mp-name").indexOf(q)>=0);
  tr.style.display=ok?"":"none";if(ok){n++;shown[tr.getAttribute("data-mp-cat")]=1}});
 var c=document.getElementById("mp-count");
 if(c)c.textContent="显示 "+n+" 道菜"}
function memberPriceHtml(){
 var cats=["全部"].concat(S.cats);
 var mpCat=(window._mpCat&&cats.indexOf(window._mpCat)>=0)?window._mpCat:"全部";
 var mpShown=S.dishes.filter(function(d){return mpCat==="全部"||d.cat===mpCat}).length;
 var h='<div class="card" id="memberPrice" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员价设置</h3>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="member-price-save">保存会员价</button></div>'
  +'<div class="row" style="margin:6px 0 14px"><b>批量设置</b>'
  +'<select id="mp-cat" aria-label="批量分类" onchange="memberPriceFilter(\'batch\')">'+cats.map(function(c){
    return "<option"+(c===mpCat?" selected":"")+">"+esc(c)+"</option>"}).join("")+"</select>"
  +'<span>会员价 = 原价 ×</span><input id="mp-rate" type="number" step="0.1" value="9" style="width:90px"><span>折</span>'
  +'<button class="btn" data-act="member-price-batch">批量生成</button></div>'
  +'<p class="muted" style="margin:0 0 10px">批量按分类打折生成，或下面搜菜逐道填会员价。</p>'
  +(function(){var gs=mpGroups();var pv=window._mpPreviewGroup||"";
    return '<div style="border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 12px">'
    +'<div class="row"><b style="font-size:17px">会员价分组</b><span class="muted">每组一个名字一个折扣，会员选了组结账按组折扣算</span></div>'
    +(gs.length?gs.map(function(g){var cnt=S.members.filter(function(m){return m.mpGroupId===g.id}).length;
      return '<div class="row" style="margin-top:10px;flex-wrap:wrap"><input id="mpg-name-'+g.id+'" value="'+esc(g.name)+'" style="width:170px" aria-label="分组名字">'
      +'<input id="mpg-rate-'+g.id+'" type="number" step="0.1" min="0.1" max="9.9" value="'+g.rate+'" style="width:90px" aria-label="分组折扣"><span>折</span>'
      +'<span class="muted">'+cnt+' 个会员</span>'
      +'<button class="btn" data-act="mp-group-save" data-id="'+g.id+'">保存</button>'
      +'<button class="btn" data-act="mp-group-preview" data-id="'+g.id+'">看这组菜价</button>'
      +'<button class="btn" data-act="mp-group-dishes" data-id="'+g.id+'">选打折菜（'+(Array.isArray(g.dishIds)?g.dishIds.length:S.dishes.length)+'/'+S.dishes.length+'）</button>'
      +'<button class="btn" data-act="mp-group-copy" data-id="'+g.id+'">复制分组</button>'
      +'<button class="btn red" data-act="mp-group-del" data-id="'+g.id+'">删除</button></div>'}).join("")
     :'<p class="muted" style="margin:8px 0 0">还没有分组，如老客户组 8 折、员工组 7 折。</p>')
    +(function(){var eg=gs.filter(function(g){return g.id===window._mpEditGroup})[0];if(!eg)return "";
      var sel=Array.isArray(eg.dishIds)?eg.dishIds:S.dishes.map(function(d){return d.id});
      return '<div style="border:1.5px solid #c9a45c;border-radius:12px;padding:12px 14px;margin-top:12px;background:#fffaf0">'
      +'<div class="row" style="flex-wrap:wrap"><b>'+esc(eg.name)+' '+eg.rate+'折 · 选打折菜</b>'
      +'<span class="muted" id="mpg-sel-count">已选 '+sel.length+'/'+S.dishes.length+' 道</span><span class="grow"></span>'
      +'<button class="btn" data-act="mpg-all">全部菜全选</button>'
      +'<button class="btn" data-act="mpg-invert">反选</button>'
      +'<button class="btn" data-act="mpg-none">清空</button>'
      +'<button class="btn pri" data-act="mpg-dishes-save" data-id="'+eg.id+'">保存勾选</button></div>'
      +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><input id="mpg-search" placeholder="搜菜名批量勾" style="width:220px" oninput="mpgDishFilter()">'
      +'<button class="btn" data-act="mpg-search-check">搜到的全勾上</button>'
      +S.cats.map(function(cat){return '<span><button class="mini" data-act="mpg-cat-all" data-v="'+esc(cat)+'">全选'+esc(cat)+'</button>'
        +'<button class="mini" data-act="mpg-cat-none" data-v="'+esc(cat)+'">取消'+esc(cat)+'</button></span>'}).join("")
      +'</div><div id="mpg-dish-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px;margin-top:12px;max-height:340px;overflow:auto">'
      +S.dishes.map(function(d){return '<label data-mpg-name="'+esc(d.name)+'" data-mpg-cat="'+esc(d.cat)+'" style="display:flex;gap:8px;align-items:center;padding:7px 9px;border:1px solid var(--line);border-radius:9px;background:#fff">'
        +'<input type="checkbox" class="mpg-dish" value="'+d.id+'"'+(sel.indexOf(d.id)>=0?" checked":"")+' onchange="mpgSelCount()" style="width:20px;height:20px">'
        +'<span><b>'+esc(d.name)+'</b> <span class="muted">'+esc(d.cat)+' '+money(d.price)+'</span></span></label>'}).join("")
      +'</div></div>'})()
    +'<div class="row" style="margin-top:12px;flex-wrap:wrap"><input id="mpg-new-name" placeholder="新分组名字，如 老客户组" style="width:200px">'
    +'<input id="mpg-new-rate" type="number" step="0.1" min="0.1" max="9.9" placeholder="折扣，如 8" style="width:120px"><span>折</span>'
    +'<button class="btn pri" data-act="mp-group-add">新建分组</button></div></div>'})()
  +(window._mpMsg?'<div id="mp-msg" style="margin:0 0 12px;padding:12px 14px;border:2px solid #c9a45c;border-radius:10px;background:#fff3cf;color:#3a2a08;font-weight:700">'
   +esc(window._mpMsg)+"</div>":"")
  +'<div class="row" style="margin:0 0 12px;flex-wrap:wrap">'
  +'<input id="mp-search" placeholder="搜菜名" aria-label="搜菜名" oninput="memberPriceFilter()" style="width:240px">'
  +'<select id="mp-filter-cat" aria-label="分类筛选" onchange="memberPriceFilter()">'
  +cats.map(function(c){return "<option>"+esc(c)+"</option>"}).join("")+"</select>"
  +'<span class="muted" id="mp-count">显示 '+S.dishes.length+' 道菜</span></div>'
  +'<table><tr><th>菜名</th><th>分类</th><th>原价</th><th>会员价</th><th>会员省</th>'
  +(window._mpPreviewGroup?'<th>'+esc((mpGroups().filter(function(g){return g.id===window._mpPreviewGroup})[0]||{}).name||"分组")+'价</th>':"")+'</tr>'
  +(function(){var order=S.cats.slice();
    S.dishes.forEach(function(d){if(order.indexOf(d.cat)<0)order.push(d.cat)});
    return order.map(function(cat){
     var list=S.dishes.filter(function(d){return d.cat===cat});
     if(!list.length)return "";
     var gshow=(mpCat==="全部"||mpCat===cat);
     return list.map(function(d){var _chg=window._mpChanged&&window._mpChanged[d.id];
       var st=(_chg?"background:#ffe9b0;color:#d92d20;font-weight:800;":"")+(gshow?"":"display:none");
       return '<tr data-mp-name="'+esc(d.name)+'" data-mp-cat="'+esc(d.cat)+'"'
        +(st?' style="'+st+'"':"")+'><td>'+esc(d.name)+"</td><td>"+esc(d.cat)+"</td><td>"
        +money(d.price)+(d.weighed?"/"+esc(d.unit||"斤"):"")+"</td><td>"
        +'<input id="mprice-'+d.id+'" type="number" step="0.1" min="0" value="'+d.member
        +'" style="width:120px'+(_chg?";color:#d92d20;font-weight:800":"")+'" aria-label="'+esc(d.name)+'会员价"></td><td>'
        +(d.price>d.member?money(d.price-d.member):"—")+"</td>"
        +(window._mpPreviewGroup?(function(){var g=mpGroups().filter(function(x){return x.id===window._mpPreviewGroup})[0];
           return "<td>"+(g&&(!Array.isArray(g.dishIds)||g.dishIds.indexOf(d.id)>=0)?money(Math.round(d.price*g.rate*10)/100):"—")+"</td>"})():"")
        +"</tr>"}).join("")}).join("")})()
  +"</table></div>";
 return h;
}
var memDetailTx="全部";
