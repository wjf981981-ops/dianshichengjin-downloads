/* split-deep2: modules/finance/11-reports-data.js 第1448-2180行 (part 3/6), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc353(L){
L.storeName=function storeName(id){var x=L.stores.filter(function(a){return a.id===id})[0];
   return x?(x.storeName||x.name||id):(id||"本店")};
L.inStoreM=function inStoreM(x){
   if(L.storeF==="all")return true;
   if(L.storeF==="current")return !x||!x.storeId||x.storeId===S.currentStoreId;
   return x&&x.storeId===L.storeF};
L.inLvM=function inLvM(x){return L.lvF==="全部"||(x&&x.level===L.lvF)};
L.passM=function passM(x){return L.inLvM(x)&&L.inStoreM(x)};
L.ledOf=function ledOf(types){return L.led.filter(function(x){
   return types.indexOf(x.type)>=0})};
L.sumAmt=function sumAmt(list){return list.reduce(function(a,x){
   return a+(x.amount||0)},0)};
}
function __fsc354(L){
L.sumPts=function sumPts(list){return list.reduce(function(a,x){
   return a+(x.points||0)},0)};
L.lastOf=function lastOf(m){var l=m.lastVisit||"";
   if(L.lastBill[m.phone]&&L.lastBill[m.phone]>l)l=L.lastBill[m.phone];return l};
L.daysSince=function daysSince(ds){if(!ds)return 9999;
   return Math.floor((new Date(localToday()+"T00:00:00")
    -new Date(ds+"T00:00:00"))/86400000)};
}
function __fsp355(L){return (L.ms.slice().sort(function(a,b){
    return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,200))}
function __fsp356(L){return (function(m){
     var dm=L.dishTop[m.phone]||{};
     var top=Object.keys(dm).sort(function(a,b){
      return dm[b]-dm[a]})[0]||"";
     var n=L.billCnt[m.phone]||0;
     return [m.name,m.phone,m.level,m.source||"未填来源",n,
      L.inCnt[m.phone]||0,m.totalSpent||L.billAmtAll[m.phone]||0,
      n?(L.billAmtAll[m.phone]||0)/n:0,m.balance||0,m.points||0,
      top,L.storeName(m.storeId||S.currentStoreId),L.lastOf(m)||"",
      (typeof memSegment==="function"?memSegment(m):"")]})}
function __fsc357(L){
L.dishTop=({});
S.bills.forEach(function(b){
    if(!b.memberPhone||b.voided)return;
    if(!L.dishTop[b.memberPhone])L.dishTop[b.memberPhone]={};
    (b.items||[]).forEach(function(i){
     if(i.status==="returned")return;
     L.dishTop[b.memberPhone][i.name]
      =(L.dishTop[b.memberPhone][i.name]||0)+(i.qty||1)})});
L.inCnt=({});
L.mbills.forEach(function(b){
    L.inCnt[b.memberPhone]=(L.inCnt[b.memberPhone]||0)+1});
L.rows=(__fsp355(L).map(__fsp356(L)));
return {__r:1,v:({cols:["会员","手机号","等级","来源渠道","消费次数",
     "期内次数","累计消费","客单价","储值余额","积分","常吃菜",
     "常去门店","最近消费","分群"],rows:L.rows,total:null,
    note:"按累计消费排序，最多显示200人；常去门店为会员归属门店。"})}
}
function __fsp361(L){return (L.ms.slice().sort(function(a,b){
    return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,500))}
function __fsp362(L){return (function(m){
     return [m.name,m.phone,m.level,m.cardNo||"",m.cardStatus||"正常",
      m.source||"未填来源",L.storeName(m.storeId||S.currentStoreId),
      m.joinedAt||"",String(m.birthday||"").slice(-5),
      m.balance||0,m.giftBalance||0,m.points||0,m.totalSpent||0,
      L.lastOf(m)||"",(m.tags||[]).join("、")]})}
function __fsc363(L){
L.rows=(__fsp361(L).map(__fsp362(L)));
return {__r:1,v:({cols:["姓名","手机号","等级","会员卡号","卡状态","来源",
     "门店","开卡日期","生日","储值余额","赠送余额","积分",
     "累计消费","最近消费","标签"],rows:L.rows,
    total:["合计",L.ms.length+" 人","","","","","","","",
     L.balTotal,L.giftBal,L.ptsTotal,
     L.ms.reduce(function(a,m){return a+(m.totalSpent||0)},0),"",""],
    note:L.ms.length>500?"最多显示500人，合计为全部筛选会员。":null})}
}
function __fsp369(L){return (L.b.time||"")}
function __fsp370(L){return (L.b.memberName||"")}
function __fsp371(L){return (L.b.paid||0)}
function __fsp372(L){return (L.b.method||"")}
function __fsp373(L){return (L.__up.ctxName[L.b.ctx||"table"]||L.b.ctx||"堂食")}
function __fsp374(L){return ((L.b.coupon||0)+(L.b.promoOff||0)+(L.b.memberPromoOff||0)+(L.b.discAmt||0))}
function __fsp375(L){return (L.b.balUsed||0)}
function __fsp376(L){return (L.b.pointsAmt||0)}
function __fsc377(L){
L.mem=(L.__up.byPhone[L.b.memberPhone]);
return {__r:1,v:([(L.b.date),__fsp369(L),(L.b.id),__fsp370(L),(L.b.memberPhone),(L.mem?L.mem.level:""),__fsp371(L),__fsp372(L),__fsp373(L),__fsp374(L),__fsp375(L),__fsp376(L)])};
}
function __fsd368(Lup,__this,__args,b){var L={__up:Lup,__this:__this,__args:__args};L.b=b;var __hs=[__fsc377];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp367(L){return (function (b){return __fsd368(L,this,arguments,b)})}
function __fsc378(L){
L.sorted=(L.mbills.slice().sort(function(a,b){
    return (b.date+b.time)<(a.date+a.time)?-1:1}));
L.ctxName=({table:"堂食",fast:"快餐/自提",hold:"挂单"});
L.rows=((L.sorted.slice(0,500)).map(__fsp367(L)));
return {__r:1,v:({cols:["日期","时间","账单号","会员","手机号","等级",
     "消费金额","支付方式","渠道","优惠抵扣","储值抵扣","积分抵扣"],
    rows:L.rows,
    total:["合计","","",L.mbills.length+" 单","","",L.mAmt,"","",
     L.mbills.reduce(function(a,b){return a+(b.coupon||0)+(b.promoOff||0)
      +(b.memberPromoOff||0)+(b.discAmt||0)},0),
     L.mbills.reduce(function(a,b){return a+(b.balUsed||0)},0),
     L.mbills.reduce(function(a,b){return a+(b.pointsAmt||0)},0)],
    note:L.mbills.length>500?"最多显示500单，合计为筛选范围全部会员交易。":null})}
}
function __fsp384(L){return (L.mem.coupons||[])}
function __fsp385(L){return (function(c){
     var k=c.type||"满减券";
     if(!L.__up.m[k])L.__up.m[k]={issued:0,used:0,expired:0,unused:0,amt:0};
     if(c.issuedAt&&repInRange(String(c.issuedAt).slice(0,10)))
      L.__up.m[k].issued++;
     if(c.used&&c.usedAt
      &&repInRange(String(c.usedAt).slice(0,10))){
      L.__up.m[k].used++;L.__up.m[k].amt+=c.amount||0}
     if(!c.used&&c.expireAt&&c.expireAt<localToday())L.__up.m[k].expired++;
     else if(!c.used)L.__up.m[k].unused++})}
function __fsc386(L){
void(__fsp384(L).forEach(__fsp385(L)));
}
function __fsd383(Lup,__this,__args,mem){var L={__up:Lup,__this:__this,__args:__args};L.mem=mem;var __hs=[__fsc386];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp382(L){return (function (mem){return __fsd383(L,this,arguments,mem)})}
function __fsc387(L){
L.m=({});
(S.coupons||[]).forEach(function(c){
    var k=c.type||"满减券";
    if(!L.m[k])L.m[k]={issued:0,used:0,expired:0,unused:0,amt:0}});
void((L.ms).forEach(__fsp382(L)));
L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].issued,L.m[k].used,
     L.m[k].issued?L.m[k].used/L.m[k].issued*100:0,
     L.m[k].expired,L.m[k].unused,L.m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]}));
return {__r:1,v:({cols:["券类型","期内发放","期内核销","核销率",
     "过期未用","未用可用","核销抵扣金额"],rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),
     L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[1]},0)
      ?L.rows.reduce(function(a,r){return a+r[2]},0)
       /L.rows.reduce(function(a,r){return a+r[1]},0)*100:0,
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0)]})}
}
function __fsp393(L){return (L.mem.cards||[])}
function __fsc396(L){
L.k=(L.c.kind||"权益卡");
if(!L.__up.__up.m[L.k])L.__up.__up.m[L.k]={n:0,sold:0,soldAmt:0,left:0,usedN:0,
      expired:0,soon:0,off:0};
L.__up.__up.m[L.k].n++;
L.__up.__up.m[L.k].left+=L.c.usesLeft||0;
if(L.c.totalUses)L.__up.__up.m[L.k].usedN+=Math.max(0,L.c.totalUses-(L.c.usesLeft||0));
L.bought=(L.c.boughtAt||L.c.createdAt||"");
if(L.bought&&repInRange(String(L.bought).slice(0,10))){
      L.__up.__up.m[L.k].sold++;L.__up.__up.m[L.k].soldAmt+=L.c.price||0}
}
function __fsc397(L){
if(L.c.expireAt&&L.c.expireAt<localToday()&&(L.c.usesLeft||0)>0)
      L.__up.__up.m[L.k].expired++;
     else if(L.c.expireAt&&L.__up.__up.daysSince(L.c.expireAt)>=-30
      &&(L.c.usesLeft||0)>0)L.__up.__up.m[L.k].soon++;
if(L.c.status==="冻结"||L.c.status==="已退款"||L.c.status==="注销")
      L.__up.__up.m[L.k].off++
}
function __fsd395(Lup,__this,__args,c){var L={__up:Lup,__this:__this,__args:__args};L.c=c;var __hs=[__fsc396,__fsc397];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp394(L){return (function (c){return __fsd395(L,this,arguments,c)})}
function __fsc398(L){
void(__fsp393(L).forEach(__fsp394(L)));
}
function __fsd392(Lup,__this,__args,mem){var L={__up:Lup,__this:__this,__args:__args};L.mem=mem;var __hs=[__fsc398];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp391(L){return (function (mem){return __fsd392(L,this,arguments,mem)})}
function __fsc399(L){
L.m=({});
void((L.ms).forEach(__fsp391(L)));
L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.m[k].sold,L.m[k].soldAmt,L.m[k].usedN,L.m[k].left,
     L.m[k].soon,L.m[k].expired,L.m[k].off]})
    .sort(function(a,b){return b[1]-a[1]}));
return {__r:1,v:({cols:["卡种","持卡数","期内售卡","售卡金额","已用次数",
     "剩余次数","30天内到期","已过期未用","冻结/退款/注销"],
    rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),
     L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0),
     L.rows.reduce(function(a,r){return a+r[7]},0),
     L.rows.reduce(function(a,r){return a+r[8]},0)]})}
}
function __fsp403(L){return (S.members||[])}
function __fsc406(L){
if(L.__up.lvF!=="全部"&&L.mem.level!==L.__up.lvF)return {__r:1,v:undefined}
L.home=(L.mem.storeId||S.currentStoreId);
}
function __fsc407(L){
(L.mem.coupons||[]).forEach(function(c){
     if(!c.used||!c.usedAt
      ||!repInRange(String(c.usedAt).slice(0,10)))return;
     var usedStore=c.usedStoreId||L.home;
     if(L.__up.storeF!=="all"&&L.__up.storeF!=="current"
      &&L.home!==L.__up.storeF&&usedStore!==L.__up.storeF)return;
     var k=L.home+"|"+usedStore;
     if(!L.__up.m[k])L.__up.m[k]={home:L.home,usedStore:usedStore,n:0,amt:0,
      cross:0,crossAmt:0};
     var amt=c.usedAmt!=null?c.usedAmt:(c.amount||0);
     L.__up.m[k].n++;L.__up.m[k].amt+=amt;
     if(usedStore!==L.home){
      L.__up.m[k].cross++;L.__up.m[k].crossAmt+=amt}})
}
function __fsd405(Lup,__this,__args,mem){var L={__up:Lup,__this:__this,__args:__args};L.mem=mem;var __hs=[__fsc406,__fsc407];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp404(L){return (function (mem){return __fsd405(L,this,arguments,mem)})}
function __fsc408(L){
L.m=({});
void(__fsp403(L).forEach(__fsp404(L)));
L.rows=(Object.keys(L.m).sort().map(function(k){
    var x=L.m[k];
    return [L.storeName(x.home),L.storeName(x.usedStore),x.n,x.amt,
     x.cross,x.crossAmt,
     x.cross?"跨店核销，待门店间结算":"本店券本店核销"]}));
L.cardLed=(L.ledOf(["权益卡核销"]));
return {__r:1,v:({cols:["发券门店（会员归属）","核销门店","核销张数",
     "核销抵扣金额","其中跨店张数","跨店抵扣金额","结算"],rows:L.rows,
    total:["合计","",L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),""],
    note:""
     +"期内权益卡核销 "+L.cardLed.length+" 次，抵扣 "
     +money(Math.abs(L.sumAmt(L.cardLed)))
     +" · 门店间结算需云端对账"})}
}
function __fsc412(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
ensureMemberCfg();
if(["来源渠道吸粉表","会员卡年费记录表","会员日变动表","会员卡消费监控表","开卡充值业绩表","优惠券订单抵用表"].indexOf(L.sub)>=0){
   L._ms=(S.members);
   L._mb=(L.cur.filter(function(b){return b.memberPhone}));
   L._led=(allMemberLedger().filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))}));
   return {__r:1,v:(memRepExtra(L.sub,L._ms,L._mb,L._led,L.cur))}}
L.lvF=(memRepLevel||"全部");
L.storeF=((typeof memRepStore!=="undefined"&&memRepStore)||"current");
L.stores=(S.storeAccounts||[]);
L.curStore=(L.stores.filter(function(x){return x.id===S.currentStoreId})[0]||null);
L.byPhone=({});L.byId=({});
S.members.forEach(function(x){L.byPhone[x.phone]=x;L.byId[x.id]=x});
L.ms=(S.members.filter(L.passM));
L.mbills=(L.cur.filter(function(b){return b.memberPhone
   &&(L.lvF==="全部"&&L.storeF==="all"||L.passM(L.byPhone[b.memberPhone]))}));
L.mAmt=(L.mbills.reduce(function(a,b){return a+(b.paid||0)},0));
}
function __fsc413(L){
L.led=(allMemberLedger().filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))
    &&(L.lvF==="全部"&&L.storeF==="all"||L.passM(L.byId[x.memberId]||L.byPhone[x.phone]))}));
L.lastBill=({});L.billCnt=({});L.billAmtAll=({});
S.bills.forEach(function(b){
   if(!b.memberPhone||b.voided)return;
   if(!L.lastBill[b.memberPhone]||b.date>L.lastBill[b.memberPhone])
    L.lastBill[b.memberPhone]=b.date;
   L.billCnt[b.memberPhone]=(L.billCnt[b.memberPhone]||0)+1;
   L.billAmtAll[b.memberPhone]=(L.billAmtAll[b.memberPhone]||0)+(b.paid||0)});
}
function __fsc414(L){
L.wake=((S.memberRules&&S.memberRules.wakeDays)||30);
L.balTotal=(L.ms.reduce(function(a,m){return a+(m.balance||0)},0));
L.giftBal=(L.ms.reduce(function(a,m){return a+(m.giftBalance||0)},0));
L.ptsTotal=(L.ms.reduce(function(a,m){return a+(m.points||0)},0));
L.newMs=(L.ms.filter(function(m){
   return m.joinedAt&&repInRange(m.joinedAt)}));
L.spendPhones=({});
L.mbills.forEach(function(b){L.spendPhones[b.memberPhone]=1});
L.activeN=(Object.keys(L.spendPhones).length);
}
function __fsc415(L){
if(L.sub==="会员概览"){
   L.sleepN=(L.ms.filter(function(m){
    return L.daysSince(L.lastOf(m)||m.joinedAt)>=L.wake}).length);
   L.lostN=(L.ms.filter(function(m){
    return L.daysSince(L.lastOf(m)||m.joinedAt)>=90}).length);
   L.neverN=(L.ms.filter(function(m){return !L.billCnt[m.phone]}).length);
   L.tableBills=(L.cur.filter(function(b){
    return (b.ctx||"table")==="table"}));
   L.memTable=(L.mbills.filter(function(b){
    return (b.ctx||"table")==="table"}));
   L.unusedC=(L.ms.reduce(function(a,m){
    return a+(m.coupons||[]).filter(function(c){return !c.used}).length},0));
   L.cardLeft=(L.ms.reduce(function(a,m){
    return a+(m.cards||[]).reduce(function(s,c){
     return s+(c.usesLeft||0)},0)},0));
   L.potential=((S.reservations||[]).filter(function(r){
    return r.phone&&!L.byPhone[r.phone]}).length);
   L.rows=([
    ["会员总数",L.ms.length+" 人"],
    ["期内新增会员",L.newMs.length+" 人"],
    ["期内活跃会员",L.activeN+" 人"],
    ["活跃占比",L.ms.length?(L.activeN/L.ms.length*100).toFixed(1)+"%":"—"],
    ["沉睡会员（"+L.wake+"天未到店）",L.sleepN+" 人"],
    ["流失预警（90天未到店）",L.lostN+" 人"],
    ["从未消费会员",L.neverN+" 人"],
    ["潜在顾客（预订未入会）",L.potential+" 人"],
    ["会员订单数",L.mbills.length+" 单"],
    ["会员订单占比",L.cur.length?(L.mbills.length/L.cur.length*100).toFixed(1)+"%":"—"],
    ["会员开台数",L.memTable.length+" 台"],
    ["会员开台占比",L.tableBills.length?(L.memTable.length/L.tableBills.length*100).toFixed(1)+"%":"—"],
    ["会员实收",money(L.mAmt)],
    ["会员消费占比",L.rev?(L.mAmt/L.rev*100).toFixed(1)+"%":"—"],
    ["会员客单价",L.mbills.length?money(L.mAmt/L.mbills.length):"—"],
    ["储值余额合计",money(L.balTotal)],
    ["其中赠送余额",money(L.giftBal)],
    ["其中本金余额",money(L.balTotal-L.giftBal)],
    ["积分合计",L.ptsTotal+" 分"],
    ["未用优惠券",L.unusedC+" 张"],
    ["权益卡剩余次数",L.cardLeft+" 次"]]);
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,
    note:(L.storeF==="all"?"全部门店为本机已同步会员数据，其他门店实时数据需云端同步。"
      :L.storeF==="current"?"本店："+(L.curStore?(L.curStore.storeName||L.curStore.name||""):"")
      :"门店："+L.storeName(L.storeF)+"（本机已同步数据）")})}}
}
function __fsc416(L){
if(L.sub==="分门店对比"){
   L.rows=(L.stores.map(function(x){
    var sm=S.members.filter(function(m){
     return (m.storeId||S.currentStoreId)===x.id&&L.inLvM(m)});
    var sNew=sm.filter(function(m){
     return m.joinedAt&&repInRange(m.joinedAt)}).length;
    var sPhones={};sm.forEach(function(m){sPhones[m.phone]=1});
    var sBills=L.cur.filter(function(b){
     return b.memberPhone&&sPhones[b.memberPhone]});
    var sAmt=sBills.reduce(function(a,b){return a+(b.paid||0)},0);
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",x.groupId?"集团门店":"单店",
     isCur?"本店":"",sm.length,sNew,
     sm.reduce(function(a,m){return a+(m.balance||0)},0),
     sm.reduce(function(a,m){return a+(m.points||0)},0),
     sBills.length,sAmt,
     isCur?"本店真数据":(sm.length?"本机已同步会员":"需云端同步")]}));
   if(!L.rows.length)L.rows=[[L.curStore?(L.curStore.storeName||"本店"):"本店",
    "单店","本店",L.ms.length,L.newMs.length,L.balTotal,L.ptsTotal,
    L.mbills.length,L.mAmt,"本店真数据"]];
   return {__r:1,v:({cols:["门店","类型","","会员数","期内新增","储值余额",
     "积分合计","会员订单","会员实收","数据"],
    rows:L.rows,
    total:["合计","","",L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0),
     L.rows.reduce(function(a,r){return a+r[7]},0),
     L.rows.reduce(function(a,r){return a+r[8]},0),""],
    note:"其他门店未同步 · 需云端同步"})}}
}
function __fsc417(L){
if(L.sub==="会员入会报表"){
   L.span=(dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :dataRange);
   L.weekly=(L.span>62);
   function bucket(ds){
    if(!L.weekly)return ds;
    var d=new Date(ds+"T00:00:00");
    d.setDate(d.getDate()-((d.getDay()+6)%7));
    return fmtLocalDate(d)}
   L.startDs=(dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1));
   if(L.span>3650)L.startDs=L.newMs.length
    ?L.newMs.map(function(m){return m.joinedAt}).sort()[0]:localToday();
   L.before=(L.ms.filter(function(m){
    return m.joinedAt&&m.joinedAt<L.startDs}).length);
   L.cnt=({});
   L.newMs.forEach(function(m){
    var k=bucket(m.joinedAt);L.cnt[k]=(L.cnt[k]||0)+1});
   L.keys=([]);L.d0=(new Date(bucket(L.startDs)+"T00:00:00"));L.d1=(new Date(localToday()+"T00:00:00"));L.guard=(0);
   while(L.d0<=L.d1&&L.guard<400){L.keys.push(fmtLocalDate(L.d0));
    L.d0.setDate(L.d0.getDate()+(L.weekly?7:1));L.guard++}
   L.run=(L.before);
   L.rows=(L.keys.map(function(k){L.run+=L.cnt[k]||0;
    return [(L.weekly?k+" 当周":k),L.cnt[k]||0,L.run]}));
   return {__r:1,v:({cols:[L.weekly?"周（周一起）":"日期","新增会员","累计会员"],
    rows:L.rows,
    total:["合计",L.newMs.length,L.before+L.newMs.length],
    note:"无开卡日期不计入"})}}
}
function __fsc418(L){
if(L.sub==="新增会员"){
   L.rows=(L.newMs.slice().sort(function(a,b){
    return a.joinedAt<b.joinedAt?1:-1}).map(function(x){
    return [x.name,x.phone,x.level,x.joinedAt,x.source||"未填来源",
     L.storeName(x.storeId||S.currentStoreId),x.balance||0,x.points||0]}));
   return {__r:1,v:({cols:["姓名","手机号","等级","开卡日期","来源","门店",
     "储值余额","积分"],rows:L.rows,
    total:["合计",L.rows.length+" 人","","","","",
     L.rows.reduce(function(a,r){return a+r[6]},0),
     L.rows.reduce(function(a,r){return a+r[7]},0)]})}}
}
function __fsc419(L){
if(L.sub==="来源渠道"){
   L.m=({});
   L.ms.forEach(function(x){
    var k=x.source||"未填来源";
    if(!L.m[k])L.m[k]={n:0,newN:0,spent:0,bal:0,amt:0};
    L.m[k].n++;L.m[k].spent+=x.totalSpent||0;L.m[k].bal+=x.balance||0;
    if(x.joinedAt&&repInRange(x.joinedAt))L.m[k].newN++});
   L.mbills.forEach(function(b){
    var mem=L.byPhone[b.memberPhone];
    var k=mem?(mem.source||"未填来源"):"未记录";
    if(!L.m[k])L.m[k]={n:0,newN:0,spent:0,bal:0,amt:0};
    L.m[k].amt+=b.paid||0});
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.ms.length?L.m[k].n/L.ms.length*100:0,L.m[k].newN,
     L.m[k].spent,L.m[k].bal,L.m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]}));
   return {__r:1,v:({cols:["来源渠道","会员数","占比","期内新增","累计消费",
     "储值余额","期内会员实收"],rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),100,
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0)]})}}
}
function __fsc420(L){
if(L.sub==="开卡排行"){
   L.rows=(L.stores.map(function(x){
    var sm=S.members.filter(function(m){
     return (m.storeId||S.currentStoreId)===x.id&&L.inLvM(m)});
    var sNew=sm.filter(function(m){
     return m.joinedAt&&repInRange(m.joinedAt)}).length;
    return [x.storeName||x.name||"",sNew,sm.length,
     x.id===S.currentStoreId?"本店真数据":"本机已同步"]})
    .sort(function(a,b){return b[1]-a[1]}));
   if(!L.rows.length)L.rows=[["本店",L.newMs.length,L.ms.length,"本店真数据"]];
   L.rows=L.rows.map(function(r,i){return [i+1].concat(r)});
   return {__r:1,v:({cols:["排名","门店","期内开卡","累计会员","数据"],
    rows:L.rows,
    total:["","合计",L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0),""],
    note:"其他门店未同步 · 需云端同步"})}}
}
