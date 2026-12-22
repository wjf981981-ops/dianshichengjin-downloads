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
