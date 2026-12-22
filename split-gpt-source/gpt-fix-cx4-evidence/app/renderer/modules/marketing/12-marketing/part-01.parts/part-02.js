function ensureMarketingCfg(){var __fsL103981={__this:this,__args:arguments};var __hs=[__fsc103992,__fsc103993,__fsc103994,__fsc103995];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103981);if(__o&&__o.__r)return __o.v}}
function __fsp103997(__fsL103996){return (__fsL103996.x.scope||"全场")}
function __fsp103998(__fsL103996){return (__fsL103996.x.channel||"堂食,扫码点餐,微信小程序")}
function __fsp103999(__fsL103996){return (__fsL103996.d[4]||0)}
function __fsp104000(__fsL103996){return (__fsL103996.d[5]||0)}
function __fsp104001(__fsL103996){return (__fsL103996.d[6]||0)}
function __fsp104002(__fsL103996){return (__fsL103996.x.cap||0)}
function __fsp104003(__fsL103996){return (__fsL103996.x.weekdays||"")}
function __fsp104004(__fsL103996){return (__fsL103996.x.timeFrom||"")}
function __fsp104005(__fsL103996){return (__fsL103996.x.timeTo||"")}
function __fsp104006(__fsL103996){return (__fsL103996.x.audience||"全部顾客")}
function __fsp104007(__fsL103996){return (__fsL103996.x.dishNames||"")}
function __fsp104008(__fsL103996){return (__fsL103996.x.code||"")}
function __fsp104009(__fsL103996){return (__fsL103996.x.need||0)}
function __fsp104010(__fsL103996){return (__fsL103996.x.gift||"")}
function __fsp104011(__fsL103996){return (__fsL103996.x.giftQty||1)}
function __fsp104012(__fsL103996){return (__fsL103996.x.points||0)}
function __fsp104013(__fsL103996){return (__fsL103996.x.price||0)}
function __fsp104014(__fsL103996){return (__fsL103996.x.uses||0)}
function __fsp104015(__fsL103996){return (__fsL103996.x.valid||30)}
function __fsp104016(__fsL103996){return (__fsL103996.x.th2||0)}
function __fsp104017(__fsL103996){return (__fsL103996.x.stock||0)}
function __fsp104018(__fsL103996){return (__fsL103996.x.daily||0)}
function __fsc104019(__fsL103996){
__fsL103996.x=(__fsL103996.d[8]||{});
return {__r:1,v:(({id:(uid("p")),name:(__fsL103996.d[3]),type:(__fsL103996.d[0]),desc:(__fsL103996.d[7]),scope:__fsp103997(__fsL103996),channel:__fsp103998(__fsL103996),threshold:__fsp103999(__fsL103996),amount:__fsp104000(__fsL103996),discount:__fsp104001(__fsL103996),cap:__fsp104002(__fsL103996),budget:(2000),perLimit:(1),on:(true),weekdays:__fsp104003(__fsL103996),start:(daysFromNow(0)),end:(daysFromNow(90)),timeFrom:__fsp104004(__fsL103996),timeTo:__fsp104005(__fsL103996),used:(0),claimed:(0),views:(0),revenue:(0),audience:__fsp104006(__fsL103996),level:(""),tag:(""),rfm:(""),dishNames:__fsp104007(__fsL103996),storeScope:("全部门店"),code:__fsp104008(__fsL103996),needQty:__fsp104009(__fsL103996),giftName:__fsp104010(__fsL103996),giftQty:__fsp104011(__fsL103996),points:__fsp104012(__fsL103996),salePrice:__fsp104013(__fsL103996),cardUses:__fsp104014(__fsL103996),validDays:__fsp104015(__fsL103996),couponThreshold:__fsp104016(__fsL103996),stockLimit:__fsp104017(__fsL103996),dailyLimit:__fsp104018(__fsL103996),discountTotal:(0),sold:(0),progress:(0),todayUsed:(0),todayDate:(""),stackPromo:(false),stackCoupon:(true),stackMember:(true),stackAsset:(true),stackDish:(true),autoApply:(false),channelStrict:(false)}))};
}
function promoFromDef(d){var __fsL103996={__this:this,__args:arguments};__fsL103996.d=d;var __hs=[__fsc104019];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103996);if(__o&&__o.__r)return __o.v}}
function promoStockLeft(p){
 if(p.stockLimit)return Math.max(0,p.stockLimit-(p.used||0)-(p.claimed||0));
 return null}
function promoDailyLeft(p){
 if(!p.dailyLimit)return null;
 var used=p.todayDate===localToday()?(p.todayUsed||0):0;
 return Math.max(0,p.dailyLimit-used)}
function __fsc104021(__fsL104020){
ensureMarketingCfg();
if(!__fsL104020.p.on)return {__r:1,v:(false)};
if(!promoMarketOk(__fsL104020.p,__fsL104020.table||null))return {__r:1,v:(false)};
__fsL104020.t=(localToday());
if(__fsL104020.p.start&&__fsL104020.t<__fsL104020.p.start)return {__r:1,v:(false)};
if(__fsL104020.p.end&&__fsL104020.t>__fsL104020.p.end)return {__r:1,v:(false)};
if(__fsL104020.p.weekdays){__fsL104020.wd=(String(new Date().getDay()));
  if(__fsL104020.p.weekdays.split(",").indexOf(__fsL104020.wd)<0)return {__r:1,v:(false)};}
}
function __fsc104022(__fsL104020){
if(__fsL104020.p.timeFrom||__fsL104020.p.timeTo){if(!inTimeWindow(nowT().slice(0,5),__fsL104020.p.timeFrom||"",__fsL104020.p.timeTo||""))return {__r:1,v:(false)};}
__fsL104020.sl=(promoStockLeft(__fsL104020.p));
if(__fsL104020.sl!==null&&__fsL104020.sl<=0)return {__r:1,v:(false)};
__fsL104020.dl=(promoDailyLeft(__fsL104020.p));
if(__fsL104020.dl!==null&&__fsL104020.dl<=0)return {__r:1,v:(false)};
return {__r:1,v:(true)};
}
function promoActiveNow(p,table){var __fsL104020={__this:this,__args:arguments};__fsL104020.p=p;__fsL104020.table=table;var __hs=[__fsc104021,__fsc104022];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104020);if(__o&&__o.__r)return __o.v}}
function __fsc104024(__fsL104023){
if(!grpStoreOk(__fsL104023.p))return {__r:1,v:(false)};
__fsL104023.a=(__fsL104023.p.audience||"全部顾客");
if(__fsL104023.a==="全部顾客"||__fsL104023.a==="学生"||__fsL104023.a==="老人"||__fsL104023.a==="企业")return {__r:1,v:(true)};
if(__fsL104023.a==="非会员")return {__r:1,v:(!__fsL104023.m)};
if(!__fsL104023.m)return {__r:1,v:(false)};
if(__fsL104023.m.blacklist||__fsL104023.m.cardStatus==="注销")return {__r:1,v:(false)};
if(__fsL104023.a==="会员")return {__r:1,v:(true)};
}
function __fsc104025(__fsL104023){
if(__fsL104023.a==="储值会员")return {__r:1,v:((__fsL104023.m.balance||0)>0)};
if(__fsL104023.a==="生日会员")return {__r:1,v:(!!__fsL104023.m.birthday&&String(__fsL104023.m.birthday).slice(-5)===localToday().slice(5))};
if(__fsL104023.a==="新客")return {__r:1,v:(__fsL104023.m.joinedAt===today()
  ||!S.bills.some(function(b){return b.memberPhone===__fsL104023.m.phone&&!b.voided}))};
if(__fsL104023.a==="老客")return {__r:1,v:(S.bills.some(function(b){return b.memberPhone===__fsL104023.m.phone&&!b.voided}))};
}
function __fsc104026(__fsL104023){
if(__fsL104023.a==="沉睡会员"){__fsL104023.last=(__fsL104023.m.lastVisit||__fsL104023.m.joinedAt||"");
  if(!__fsL104023.last)return {__r:1,v:(true)};
  return {__r:1,v:((new Date(localToday())-new Date(__fsL104023.last))/86400000>=((S.memberRules||{}).wakeDays||30))};}
if(__fsL104023.a==="指定等级")return {__r:1,v:(!__fsL104023.p.level||__fsL104023.m.level===__fsL104023.p.level)};
if(__fsL104023.a==="指定标签")return {__r:1,v:(!__fsL104023.p.tag||(__fsL104023.m.tags||[]).indexOf(__fsL104023.p.tag)>=0)};
}
function __fsc104027(__fsL104023){
if(__fsL104023.a==="RFM人群")return {__r:1,v:(!__fsL104023.p.rfm||(typeof memSegment==="function"&&memSegment(__fsL104023.m)===__fsL104023.p.rfm))};
return {__r:1,v:(true)};
}
function promoAudienceOk(p,m){var __fsL104023={__this:this,__args:arguments};__fsL104023.p=p;__fsL104023.m=m;var __hs=[__fsc104024,__fsc104025,__fsc104026,__fsc104027];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104023);if(__o&&__o.__r)return __o.v}}
function promoMatchItems(p,items){
 items=(items||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)});
 var names=(p.dishNames||"").split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
 if(names.length)return items.filter(function(i){return names.indexOf(i.name)>=0});
 if(p.scope&&p.scope!=="全场"&&p.scope!=="酒水除外"&&p.scope!=="包间"&&p.scope!=="外卖")
  return items.filter(function(i){var d=dishById(i.dishId);return d&&d.cat===p.scope});
 if(p.scope==="酒水除外")return items.filter(function(i){
  var d=dishById(i.dishId);return !d||d.cat!=="甜品饮品"});
 return items}
function promoUnits(items){
 var u=[];items.forEach(function(i){for(var k=0;k<(i.qty||1);k++)u.push(i.price)});
 return u.sort(function(a,b){return b-a})}
function __fsc104029(__fsL104028){
if(!__fsL104028.p.threshold||!__fsL104028.p.amount)return {__r:1,v:(0)};
__fsL104028.off=Math.floor(__fsL104028.sub/__fsL104028.p.threshold)*__fsL104028.p.amount
}
function __fsc104031(__fsL104028){
__fsL104028.df=(__fsL104028.ctx.deliveryFee||0);
if(!__fsL104028.df)return {__r:1,v:(0)};
__fsL104028.off=Math.min(__fsL104028.p.amount||__fsL104028.df,__fsL104028.df)
}
function __fsc104033(__fsL104028){
if(__fsL104028.units.length<2)return {__r:1,v:(__fsL104028.p.amount&&!__fsL104028.items.length?__fsL104028.p.amount:0)};
for(__fsL104028.i=1;__fsL104028.i<__fsL104028.units.length;__fsL104028.i+=2)__fsL104028.off+=__fsL104028.units[__fsL104028.i]*0.5
}
function __fsc104035(__fsL104028){
if(__fsL104028.units.length<2)return {__r:1,v:(0)};
__fsL104028.d2=(__fsL104028.p.discount>0&&__fsL104028.p.discount<10?__fsL104028.p.discount:7);
for(__fsL104028.j=1;__fsL104028.j<__fsL104028.units.length;__fsL104028.j+=2)__fsL104028.off+=__fsL104028.units[__fsL104028.j]*(1-__fsL104028.d2/10)
}
function __fsc104037(__fsL104028){
if(__fsL104028.units.length<2)return {__r:1,v:(__fsL104028.p.amount&&!__fsL104028.items.length?__fsL104028.p.amount:0)};
for(__fsL104028.k=1;__fsL104028.k<__fsL104028.units.length;__fsL104028.k+=2)__fsL104028.off+=__fsL104028.units[__fsL104028.k]
}
function __fsc104039(__fsL104028){
__fsL104028.need=(__fsL104028.p.needQty||2);
if(__fsL104028.units.length<=__fsL104028.need)return {__r:1,v:(0)};
__fsL104028.off=__fsL104028.units[__fsL104028.units.length-1]*Math.floor(__fsL104028.units.length/(__fsL104028.need+1))
}
function __fsc104041(__fsL104028){
__fsL104028.n=(__fsL104028.p.needQty||3);
if(__fsL104028.units.length<__fsL104028.n||!__fsL104028.p.salePrice)return {__r:1,v:(0)};
__fsL104028.groups=(Math.floor(__fsL104028.units.length/__fsL104028.n));__fsL104028.sum=(0);
for(__fsL104028.g=0;__fsL104028.g<__fsL104028.groups*__fsL104028.n;__fsL104028.g++)__fsL104028.sum+=__fsL104028.units[__fsL104028.g];
__fsL104028.off=Math.max(0,__fsL104028.sum-__fsL104028.groups*__fsL104028.p.salePrice)
}
function __fsc104043(__fsL104028){
if(!__fsL104028.p.giftName&&!__fsL104028.p.amount)return {__r:1,v:(0)};
__fsL104028.giftDish=(S.dishes.filter(function(x){return x.name===__fsL104028.p.giftName})[0]);
__fsL104028.off=__fsL104028.giftDish?Math.max(0,__fsL104028.giftDish.price-(__fsL104028.p.salePrice||0)):(__fsL104028.p.amount||0)
}
function __fsc104045(__fsL104028){
if(__fsL104028.items.length&&!__fsL104028.matched.length)return {__r:1,v:(0)};
__fsL104028.gd=(S.dishes.filter(function(x){return x.name===__fsL104028.p.giftName})[0]);
__fsL104028.off=__fsL104028.gd?__fsL104028.gd.price:(__fsL104028.p.amount||0)
}
function __fsc104047(__fsL104028){
if(__fsL104028.items.length&&!__fsL104028.matched.length)return {__r:1,v:(0)};
__fsL104028.qty=(__fsL104028.matched.reduce(function(a,x){return a+(x.qty||1)},0));
if(__fsL104028.p.salePrice&&__fsL104028.matched.length)
   __fsL104028.off=__fsL104028.matched.reduce(function(a,x){
    return a+Math.max(0,x.price-__fsL104028.p.salePrice)*(x.qty||1)},0);
  else __fsL104028.off=(__fsL104028.p.amount||0)*Math.max(1,__fsL104028.items.length?__fsL104028.qty:1);
if(__fsL104028.p.stockLimit)__fsL104028.off=Math.min(__fsL104028.off,(__fsL104028.p.amount||0)*Math.max(1,promoStockLeft(__fsL104028.p)||1))
}
function __fsc104049(__fsL104028){
if(__fsL104028.p.discount>0&&__fsL104028.p.discount<10)__fsL104028.off=__fsL104028.base*(1-__fsL104028.p.discount/10);
 else if(__fsL104028.p.amount>0)__fsL104028.off=__fsL104028.p.amount;
}
function __fsc104051(__fsL104028){
if(__fsL104028.mode==="dish"){var __fso104048=__fsc104047(__fsL104028);if(__fso104048&&(__fso104048.__r||__fso104048.__b||__fso104048.__c))return __fso104048;}else{var __fso104050=__fsc104049(__fsL104028);if(__fso104050&&(__fso104050.__r||__fso104050.__b||__fso104050.__c))return __fso104050;}
}
function __fsc104053(__fsL104028){
if(__fsL104028.p.type==="买赠指定菜"){var __fso104046=__fsc104045(__fsL104028);if(__fso104046&&(__fso104046.__r||__fso104046.__b||__fso104046.__c))return __fso104046;}else{var __fso104052=__fsc104051(__fsL104028);if(__fso104052&&(__fso104052.__r||__fso104052.__b||__fso104052.__c))return __fso104052;}
}
function __fsc104055(__fsL104028){
if(__fsL104028.p.type==="低价换购"||__fsL104028.p.type==="换购"){var __fso104044=__fsc104043(__fsL104028);if(__fso104044&&(__fso104044.__r||__fso104044.__b||__fso104044.__c))return __fso104044;}else{var __fso104054=__fsc104053(__fsL104028);if(__fso104054&&(__fso104054.__r||__fso104054.__b||__fso104054.__c))return __fso104054;}
}
function __fsc104057(__fsL104028){
if(__fsL104028.p.type==="N件X元"){var __fso104042=__fsc104041(__fsL104028);if(__fso104042&&(__fso104042.__r||__fso104042.__b||__fso104042.__c))return __fso104042;}else{var __fso104056=__fsc104055(__fsL104028);if(__fso104056&&(__fso104056.__r||__fso104056.__b||__fso104056.__c))return __fso104056;}
}
function __fsc104059(__fsL104028){
if(__fsL104028.p.type==="买赠自己"){var __fso104040=__fsc104039(__fsL104028);if(__fso104040&&(__fso104040.__r||__fso104040.__b||__fso104040.__c))return __fso104040;}else{var __fso104058=__fsc104057(__fsL104028);if(__fso104058&&(__fso104058.__r||__fso104058.__b||__fso104058.__c))return __fso104058;}
}
function __fsc104061(__fsL104028){
if(__fsL104028.p.type==="买一送一"||__fsL104028.p.type==="买赠高低价"){var __fso104038=__fsc104037(__fsL104028);if(__fso104038&&(__fso104038.__r||__fso104038.__b||__fso104038.__c))return __fso104038;}else{var __fso104060=__fsc104059(__fsL104028);if(__fso104060&&(__fso104060.__r||__fso104060.__b||__fso104060.__c))return __fso104060;}
}
function __fsc104063(__fsL104028){
if(__fsL104028.p.type==="第二份打折"){var __fso104036=__fsc104035(__fsL104028);if(__fso104036&&(__fso104036.__r||__fso104036.__b||__fso104036.__c))return __fso104036;}else{var __fso104062=__fsc104061(__fsL104028);if(__fso104062&&(__fso104062.__r||__fso104062.__b||__fso104062.__c))return __fso104062;}
}
function __fsc104065(__fsL104028){
if(__fsL104028.p.type==="第二份半价"||__fsL104028.p.type==="第二件半价"){var __fso104034=__fsc104033(__fsL104028);if(__fso104034&&(__fso104034.__r||__fso104034.__b||__fso104034.__c))return __fso104034;}else{var __fso104064=__fsc104063(__fsL104028);if(__fso104064&&(__fso104064.__r||__fso104064.__b||__fso104064.__c))return __fso104064;}
}
function __fsc104067(__fsL104028){
if(__fsL104028.p.type==="免配送费"){var __fso104032=__fsc104031(__fsL104028);if(__fso104032&&(__fso104032.__r||__fso104032.__b||__fso104032.__c))return __fso104032;}else{var __fso104066=__fsc104065(__fsL104028);if(__fso104066&&(__fso104066.__r||__fso104066.__b||__fso104066.__c))return __fso104066;}
}
function __fsc104069(__fsL104028){
__fsL104028.ctx=__fsL104028.ctx||{};
if(!promoActiveNow(__fsL104028.p,__fsL104028.ctx.table===undefined?coMarketTable():__fsL104028.ctx.table))return {__r:1,v:(0)};
__fsL104028.mode=(promoMode(__fsL104028.p));
if(__fsL104028.mode!=="off"&&__fsL104028.mode!=="dish")return {__r:1,v:(0)};
__fsL104028.ctx=__fsL104028.ctx||{};
__fsL104028.m=(__fsL104028.ctx.member||null);
if(!__fsL104028.ctx.member&&typeof co!=="undefined"&&co&&co.memberId)__fsL104028.m=memberById(co.memberId);
if(!promoAudienceOk(__fsL104028.p,__fsL104028.m))return {__r:1,v:(0)};
}
function __fsc104070(__fsL104028){
if(__fsL104028.p.type==="新客立减"&&__fsL104028.m&&!promoAudienceOk({audience:"新客"},__fsL104028.m))return {__r:1,v:(0)};
if((__fsL104028.p.type==="会员价"||__fsL104028.p.type==="会员日"||__fsL104028.p.type==="生日礼")&&!__fsL104028.m)return {__r:1,v:(0)};
}
function __fsc104071(__fsL104028){
if((__fsL104028.p.type==="储值会员价"||__fsL104028.p.type==="小额储值折扣"||__fsL104028.p.type==="储值免单")
  &&(!__fsL104028.m||(__fsL104028.m.balance||0)<=0))return {__r:1,v:(0)};
if(__fsL104028.p.type==="生日礼"&&!promoAudienceOk({audience:"生日会员"},__fsL104028.m))return {__r:1,v:(0)};
__fsL104028.items=(__fsL104028.ctx.items||(typeof co!=="undefined"&&co?coItems():[]));
__fsL104028.matched=(promoMatchItems(__fsL104028.p,__fsL104028.items));
}
function __fsc104072(__fsL104028){
__fsL104028._scopeLimited=((__fsL104028.p.dishNames&&String(__fsL104028.p.dishNames).trim())
  ||(__fsL104028.p.scope&&__fsL104028.p.scope!=="全场"&&__fsL104028.p.scope!=="包间"&&__fsL104028.p.scope!=="外卖"));
if(__fsL104028.items.length&&__fsL104028._scopeLimited&&!__fsL104028.matched.length)return {__r:1,v:(0)};
}
function __fsc104073(__fsL104028){
if(__fsL104028.m&&__fsL104028.p.perLimit>0&&((__fsL104028.m.promoCounts||{})[__fsL104028.p.id]||0)>=__fsL104028.p.perLimit)return {__r:1,v:(0)};
if(__fsL104028.p.budget>0&&(__fsL104028.p.discountTotal||0)>=__fsL104028.p.budget)return {__r:1,v:(0)};
__fsL104028.matchSub=(__fsL104028.items.length?__fsL104028.matched.reduce(function(a,i){return a+i.price*i.qty},0):__fsL104028.sub);
__fsL104028.base=((__fsL104028.p.scope&&__fsL104028.p.scope!=="全场"&&__fsL104028.items.length)?__fsL104028.matchSub:__fsL104028.sub);
if(__fsL104028.p.threshold&&__fsL104028.sub<__fsL104028.p.threshold)return {__r:1,v:(0)};
__fsL104028.off=(0);__fsL104028.units=(promoUnits(__fsL104028.matched));__fsL104028.i=__fsL104028.i;__fsL104028.j=__fsL104028.j;__fsL104028.k=__fsL104028.k;__fsL104028.g=__fsL104028.g;
}
function __fsc104074(__fsL104028){
if(__fsL104028.p.type==="每满减"){var __fso104030=__fsc104029(__fsL104028);if(__fso104030&&(__fso104030.__r||__fso104030.__b||__fso104030.__c))return __fso104030;}else{var __fso104068=__fsc104067(__fsL104028);if(__fso104068&&(__fso104068.__r||__fso104068.__b||__fso104068.__c))return __fso104068;}
if(__fsL104028.p.type==="储值免单")__fsL104028.off=Math.min(__fsL104028.sub,__fsL104028.p.cap||__fsL104028.sub);
}
function __fsc104075(__fsL104028){
if(__fsL104028.p.cap&&__fsL104028.off>__fsL104028.p.cap)__fsL104028.off=__fsL104028.p.cap;
if(__fsL104028.p.budget>0)__fsL104028.off=Math.min(__fsL104028.off,Math.max(0,
  Math.round((__fsL104028.p.budget-(__fsL104028.p.discountTotal||0))*100)/100));
return {__r:1,v:(Math.round(Math.min(Math.max(0,__fsL104028.off),__fsL104028.sub)*100)/100)};
}
function promoSaving(p,sub,ctx){var __fsL104028={__this:this,__args:arguments};__fsL104028.p=p;__fsL104028.sub=sub;__fsL104028.ctx=ctx;var __hs=[__fsc104069,__fsc104070,__fsc104071,__fsc104072,__fsc104073,__fsc104074,__fsc104075];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104028);if(__o&&__o.__r)return __o.v}}
function __fsc104078(__fsL104076){
__fsL104076.off=(promoSaving(__fsL104076.p,__fsL104076.__up.sub,__fsL104076.__up.ctx));
if(__fsL104076.off<=0)return {__r:1,v:(false)};
if(__fsL104076.__up.couponAmt>0&&(!S.mktRules.stackCoupon||!__fsL104076.p.stackCoupon))return {__r:1,v:(false)};
if(__fsL104076.__up.memberSave>0&&(!S.mktRules.stackMember||!__fsL104076.p.stackMember))return {__r:1,v:(false)};
if((__fsL104076.__up.couponAmt>0||__fsL104076.__up.pointsWanted>0)&&(!S.mktRules.stackAsset||!__fsL104076.p.stackAsset))return {__r:1,v:(false)};
}
function __fsc104079(__fsL104076){
if(__fsL104076.__up.list.length&&(!__fsL104076.p.stackPromo||S.mktRules.stackDish===false))return {__r:1,v:(false)};
if(__fsL104076.__up.couponAmt>0&&S.mktRules.stackGroup===false
   &&co&&co._pendingCoupon&&co._pendingCoupon.platform)return {__r:1,v:(false)};
if(S.mktRules.maxOff)__fsL104076.off=Math.min(__fsL104076.off,Math.max(0,S.mktRules.maxOff-__fsL104076.__up.total));
__fsL104076.off=Math.min(__fsL104076.off,Math.max(0,__fsL104076.__up.sub-__fsL104076.__up.total));
if(__fsL104076.off<=0)return {__r:1,v:(false)};
__fsL104076.__up.list.push({id:__fsL104076.p.id,name:__fsL104076.p.name,off:Math.round(__fsL104076.off*100)/100});
__fsL104076.__up.total+=__fsL104076.off;
return {__r:1,v:(true)};
}
function __fsd104077(Lup,__this,__args,p){var __fsL104076={__up:Lup,__this:__this,__args:__args};__fsL104076.p=p;var __hs=[__fsc104078,__fsc104079];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104076);if(__o&&__o.__r)return __o.v}}
function __fsc104080(__fsL104076){
__fsL104076.tryAdd=function tryAdd(p){return __fsd104077(__fsL104076,this,arguments,p)};
}
function __fsc104081(__fsL104076){
ensureMarketingCfg();
__fsL104076.m=((typeof co!=="undefined"&&co&&co.memberId)?memberById(co.memberId):null);
__fsL104076.ctx=({items:__fsL104076.items,member:__fsL104076.m,deliveryFee:__fsL104076.deliveryFee||0,table:coMarketTable()});
__fsL104076.list=([]);__fsL104076.total=(0);
__fsL104076.sel=(S.promos.filter(function(p){return p.id===__fsL104076.selId})[0]);
if(__fsL104076.sel)__fsL104076.tryAdd(__fsL104076.sel);
if(!__fsL104076.sel||__fsL104076.sel.stackPromo){
  S.promos.filter(function(p){return p.autoApply&&(!__fsL104076.sel||p.id!==__fsL104076.sel.id)})
   .forEach(function(p){__fsL104076.tryAdd(p)})}
return {__r:1,v:({off:Math.round(__fsL104076.total*100)/100,list:__fsL104076.list,
  name:__fsL104076.list.map(function(x){return x.name}).join("+"),
  id:__fsL104076.list.length?__fsL104076.list[0].id:""})};
}
function mktCheckoutCalc(selId,sub,items,couponAmt,memberSave,deliveryFee,pointsWanted){var __fsL104076={__this:this,__args:arguments};__fsL104076.selId=selId;__fsL104076.sub=sub;__fsL104076.items=items;__fsL104076.couponAmt=couponAmt;__fsL104076.memberSave=memberSave;__fsL104076.deliveryFee=deliveryFee;__fsL104076.pointsWanted=pointsWanted;var __hs=[__fsc104080,__fsc104081];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104076);if(__o&&__o.__r)return __o.v}}
function mktIssueCoupon(p,m,source,startTomorrow){
 var n=Math.max(1,p.giftQty||1),last=null;
 for(var i=0;i<n;i++){
  last=issueCouponTo(m,{name:p.name,amount:p.amount||0,
   threshold:p.couponThreshold||0},source||p.type);
  if(p.validDays)last.expireAt=daysFromNow(p.validDays+(startTomorrow?1:0));
  if(startTomorrow)last.startAt=daysFromNow(1);
  last.promoId=p.id}
 p.claimed=(p.claimed||0)+n;
 return last}
function __fsc104085(__fsL104082){
__fsL104082.__up.m.promoCounts=__fsL104082.__up.m.promoCounts||{};
__fsL104082.__up.m.promoCounts[__fsL104082.p.id]=(__fsL104082.__up.m.promoCounts[__fsL104082.p.id]||0)+1;
if(__fsL104082.__up.m.promoCounts[__fsL104082.p.id]>=(__fsL104082.p.needQty||3)){
     __fsL104082.__up.m.promoCounts[__fsL104082.p.id]=0;mktIssueCoupon(__fsL104082.p,__fsL104082.__up.m,"累计次数赠券");
     __fsL104082.p.used=(__fsL104082.p.used||0)+1;promoStatRecord("promo",__fsL104082.p,0,0,1);
     log("活动送券",__fsL104082.__up.m.name+" 「"+__fsL104082.p.name+"」")}
}
function __fsc104087(__fsL104082){
if(__fsL104082.p.type==="累计金额赠券"){
    if((__fsL104082.__up.m.totalSpent||0)+__fsL104082.__up.c.payable>=(__fsL104082.p.threshold||0)
     &&!(__fsL104082.__up.m.promoDone||{})[__fsL104082.p.id]){
     __fsL104082.__up.m.promoDone=__fsL104082.__up.m.promoDone||{};__fsL104082.__up.m.promoDone[__fsL104082.p.id]=today();
     mktIssueCoupon(__fsL104082.p,__fsL104082.__up.m,"累计金额赠券");__fsL104082.p.used=(__fsL104082.p.used||0)+1;
     promoStatRecord("promo",__fsL104082.p,0,0,1);
     log("活动送券",__fsL104082.__up.m.name+" 「"+__fsL104082.p.name+"」")}}
   else if(__fsL104082.__up.c.sub>=(__fsL104082.p.threshold||0)){
    mktIssueCoupon(__fsL104082.p,__fsL104082.__up.m,__fsL104082.p.type,__fsL104082.p.type==="未来券包");
    __fsL104082.p.used=(__fsL104082.p.used||0)+1;__fsL104082.p.revenue=(__fsL104082.p.revenue||0)+__fsL104082.__up.c.payable;
    promoStatRecord("promo",__fsL104082.p,0,__fsL104082.__up.c.payable,1);
    log("活动送券",__fsL104082.__up.m.name+" 「"+__fsL104082.p.name+"」· "+__fsL104082.__up.bill.id)}
}
function __fsc104089(__fsL104082){
if(__fsL104082.p.type==="累计次数赠券"){var __fso104086=__fsc104085(__fsL104082);if(__fso104086&&(__fso104086.__r||__fso104086.__b||__fso104086.__c))return __fso104086;}else{var __fso104088=__fsc104087(__fsL104082);if(__fso104088&&(__fso104088.__r||__fso104088.__b||__fso104088.__c))return __fso104088;}
}
function __fsc104091(__fsL104082){
if(__fsL104082.p.type==="集点"){
   __fsL104082.__up.m.stamps=__fsL104082.__up.m.stamps||{};__fsL104082.__up.m.stamps[__fsL104082.p.id]=(__fsL104082.__up.m.stamps[__fsL104082.p.id]||0)+1;
   grantRecord({kind:"stamps",memberId:__fsL104082.__up.m.id,promoId:__fsL104082.p.id,amount:1,name:__fsL104082.p.name});
   __fsL104082.p.used=(__fsL104082.p.used||0)+1;promoStatRecord("promo",__fsL104082.p,0,0,1);
   memberLedger(__fsL104082.__up.m,"集点",0,0,"「"+__fsL104082.p.name+"」集点 "
    +__fsL104082.__up.m.stamps[__fsL104082.p.id]+"/"+(__fsL104082.p.needQty||8)+" · "+__fsL104082.__up.bill.id);
   if(__fsL104082.__up.m.stamps[__fsL104082.p.id]>=(__fsL104082.p.needQty||8)){
    __fsL104082.__up.m.stamps[__fsL104082.p.id]=0;mktIssueCoupon(__fsL104082.p,__fsL104082.__up.m,"集满兑换");
    log("集点兑换",__fsL104082.__up.m.name+" 「"+__fsL104082.p.name+"」")}}
  else if(__fsL104082.p.type==="下单抽抽乐"&&__fsL104082.__up.c.sub>=(__fsL104082.p.threshold||0)){
   __fsL104082.__up.m.lotteryChances=(__fsL104082.__up.m.lotteryChances||0)+1;__fsL104082.p.used=(__fsL104082.p.used||0)+1;
   promoStatRecord("promo",__fsL104082.p,0,0,1);
    grantRecord({kind:"lottery",memberId:__fsL104082.__up.m.id,promoId:__fsL104082.p.id,amount:1,name:__fsL104082.p.name});
   memberLedger(__fsL104082.__up.m,"抽抽乐",0,0,"「"+__fsL104082.p.name+"」得抽奖机会1次 · "+__fsL104082.__up.bill.id)}
}
function __fsc104093(__fsL104082){
if(!promoActiveNow(__fsL104082.p,marketTableObj(__fsL104082.__up.bill.tableId||__fsL104082.__up.bill.label))
   ||!promoAudienceOk(__fsL104082.p,__fsL104082.__up.m))return {__r:1,v:undefined};
__fsL104082.mode=(promoMode(__fsL104082.p));
}
function __fsc104094(__fsL104082){
if(__fsL104082.mode==="coupon"||__fsL104082.p.type==="评价有礼"){var __fso104090=__fsc104089(__fsL104082);if(__fso104090&&(__fso104090.__r||__fso104090.__b||__fso104090.__c))return __fso104090;}else{var __fso104092=__fsc104091(__fsL104082);if(__fso104092&&(__fso104092.__r||__fso104092.__b||__fso104092.__c))return __fso104092;}
}
function __fsc104095(__fsL104082){
if(__fsL104082.p.points>0&&(__fsL104082.mode==="off"||__fsL104082.mode==="dish")
   &&(__fsL104082.__up.c.promoList||[]).some(function(x){return x.id===__fsL104082.p.id})){
   __fsL104082.__up.m.points+=__fsL104082.p.points;
   grantRecord({kind:"points",memberId:__fsL104082.__up.m.id,amount:__fsL104082.p.points,name:__fsL104082.p.name});
   memberLedger(__fsL104082.__up.m,"活动积分",0,__fsL104082.p.points,"「"+__fsL104082.p.name+"」赠积分 · "+__fsL104082.__up.bill.id)}
}
function __fsd104084(Lup,__this,__args,p){var __fsL104082={__up:Lup,__this:__this,__args:__args};__fsL104082.p=p;var __hs=[__fsc104093,__fsc104094,__fsc104095];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104082);if(__o&&__o.__r)return __o.v}}
function __fsp104083(__fsL104082){return (function (p){return __fsd104084(__fsL104082,this,arguments,p)})}
