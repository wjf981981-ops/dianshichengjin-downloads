/* split-deep2: modules/staff/02-login-cloud-kds.js 第953-1746行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function syncBucketOf(id,n){var h=0x811c9dc5,str=String(id||"");
 for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}
 h^=h>>>16;h=Math.imul(h,0x45d9f3b)>>>0;h^=h>>>16;return (h>>>0)%n}
/* 记录级合并(客户端): 桌台菜品/账单/挂单等按记录并集, 并发加菜不丢、结账不复活 */
function syncRecHash(o){var c={};Object.keys(o||{}).forEach(function(k){
  if(k==="_u"||k==="_dq")return;c[k]=o[k]});return syncHash(JSON.stringify(c))}
function __fsp106207(__fsL106206){return (S.tables||[])}
function __fsc106210(__fsL106206){
if(!__fsL106206.t||__fsL106206.t.id==null)return {__r:1,v:undefined};
__fsL106206.prev=(__fsL106206.__up.st.tables[__fsL106206.t.id]||{items:{}});__fsL106206.curItems=({});
(__fsL106206.t.order||[]).forEach(function(it){if(!it||it.key==null)return;
   var h=syncRecHash(it),pi=__fsL106206.prev.items[it.key];
   if(!pi||pi.h!==h){it._dq=pi?(+it.qty||0)-(+pi.qty||0):0;it._u=__fsL106206.__up.nowMs}
   else it._dq=0;
   __fsL106206.curItems[it.key]={h:h,qty:+it.qty||0}});
if(!__fsL106206.t._gone)__fsL106206.t._gone={};
}
function __fsc106211(__fsL106206){
Object.keys(__fsL106206.prev.items).forEach(function(k){
   if(!__fsL106206.curItems[k]&&!__fsL106206.t._gone[k])__fsL106206.t._gone[k]=__fsL106206.__up.nowMs});
__fsL106206.th=(syncRecHash(Object.assign({},__fsL106206.t,{order:undefined})));
if(__fsL106206.prev.h!==__fsL106206.th)__fsL106206.t._u=__fsL106206.__up.nowMs;
__fsL106206.__up.st.tables[__fsL106206.t.id]={h:__fsL106206.th,items:__fsL106206.curItems}
}
function __fsd106209(Lup,__this,__args,t){var __fsL106206={__up:Lup,__this:__this,__args:__args};__fsL106206.t=t;var __hs=[__fsc106210,__fsc106211];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106206);if(__o&&__o.__r)return __o.v}}
function __fsp106208(__fsL106206){return (function (t){return __fsd106209(__fsL106206,this,arguments,t)})}
function __fsc106212(__fsL106206){
__fsL106206.nowMs=(Date.now());__fsL106206.st=(__fsL106206.meta._rec||(__fsL106206.meta._rec={tables:{},holds:{},queue:{},reservations:{}}));
void(__fsp106207(__fsL106206).forEach(__fsp106208(__fsL106206)));
[["holds",S.holds],["queue",S.queue],["reservations",S.reservations]].forEach(function(pair){
  var name=pair[0],arr=pair[1]||[],prev=__fsL106206.st[name]||{},cur={};
  arr.forEach(function(r){if(!r||r.id==null)return;var h=syncRecHash(r);
   if(!prev[r.id]||prev[r.id].h!==h)r._u=__fsL106206.nowMs;cur[r.id]={h:h}});
  Object.keys(prev).forEach(function(id){
   if(!cur[id]&&!prev[id].del)cur[id]={h:"",del:__fsL106206.nowMs};
   else if(!cur[id])cur[id]=prev[id]});
  __fsL106206.st[name]=cur});
__fsL106206.meta._rec=__fsL106206.st
}
function syncStampRecords(meta){var __fsL106206={__this:this,__args:arguments};__fsL106206.meta=meta;var __hs=[__fsc106212];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106206);if(__o&&__o.__r)return __o.v}}
function syncTombstones(name,meta){
 var st=(meta._rec||{})[name]||{},out=[];
 Object.keys(st).forEach(function(id){if(st[id].del)out.push({id:id,_del:1,_u:st[id].del})});
 return out}

/* 会员基准快照: 除余额四字段外带券已用集合与权益卡次数,
   云同步合并券/卡时才能三方判断, 不被整对象覆盖吞掉核销 */
function __fsc106214(__fsL106213){
__fsL106213.b=({balance:+__fsL106213.m.balance||0,giftBalance:+__fsL106213.m.giftBalance||0,
  points:+__fsL106213.m.points||0,totalSpent:+__fsL106213.m.totalSpent||0,usedCouponIds:[],cards:{}});
(__fsL106213.m.coupons||[]).forEach(function(c){if(c&&c.id!=null&&c.used)__fsL106213.b.usedCouponIds.push(String(c.id))});
}
function __fsc106215(__fsL106213){
(__fsL106213.m.cards||[]).forEach(function(c){if(c&&c.id!=null)__fsL106213.b.cards[String(c.id)]={
  usesLeft:(typeof c.usesLeft==="number"?c.usesLeft:null),
  cycleKey:c.cycleKey||"",
  dailyDate:(c.dailyUsed&&c.dailyUsed.date)||"",
  dailyN:(c.dailyUsed&&+c.dailyUsed.n)||0}});
return {__r:1,v:(__fsL106213.b)};
}
function syncMemberBase(m){var __fsL106213={__this:this,__args:arguments};__fsL106213.m=m;var __hs=[__fsc106214,__fsc106215];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106213);if(__o&&__o.__r)return __o.v}}
/* 同一张会员券出现在多张有效账单 = 重复核销: 最早一单正常,
   后面的账单标记异常(不删账单不改金额, 留给老板核对) */
function __fsc106217(__fsL106216){
if(!Array.isArray(__fsL106216.bills))return {__r:1,v:(0)};
__fsL106216.byCoupon=({});__fsL106216.flagged=(0);
__fsL106216.bills.forEach(function(b){if(!b||b.voided||b.refunded)return;
  var ids=(b.memberCouponIds&&b.memberCouponIds.length)?b.memberCouponIds
   :(b.memberCouponId?[{id:b.memberCouponId}]:[]);
  ids.forEach(function(x){var cid=(x&&x.id)||x;
   if(!cid||(x&&x.isCard)||String(cid).indexOf("card:")===0)return;
   (__fsL106216.byCoupon[cid]=__fsL106216.byCoupon[cid]||[]).push(b)})});
}
function __fsc106218(__fsL106216){
Object.keys(__fsL106216.byCoupon).forEach(function(cid){
  var list=__fsL106216.byCoupon[cid].slice().sort(function(a,b){
   var ka=String(a.date||"")+" "+String(a.time||""),kb=String(b.date||"")+" "+String(b.time||"");
   return ka<kb?-1:ka>kb?1:(+a._u||0)-(+b._u||0)});
  var seen={};list=list.filter(function(b){
   if(seen[b.id])return false;seen[b.id]=1;return true});
  list.slice(1).forEach(function(b){
   if(!b.couponDup){b.couponDup=true;__fsL106216.flagged++}
   /* T436 重复核销自动退单: 后单作废不计营业额, 优惠额记应追回, 留审计 */
   b.voided=true;b.voidReason="同一优惠券重复核销自动退单（券 "+cid+"）";
   b.couponRefundDue=Math.round((+(b.couponAmt||b.coupon||b.discountAmt)||0)*100)/100;
   b.couponAnomaly="同一优惠券重复核销已自动退单（券 "+cid+"，首单 "+list[0].id
    +"，应追回优惠 "+b.couponRefundDue+" 元）"})});
return {__r:1,v:(__fsL106216.flagged)};
}
function flagDupCouponBills(bills){var __fsL106216={__this:this,__args:arguments};__fsL106216.bills=bills;var __hs=[__fsc106217,__fsc106218];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106216);if(__o&&__o.__r)return __o.v}}
function markCardOverUseBill(cardId){
 try{var list=(window.S&&S.bills||[]).filter(function(b){
   return b&&!b.voided&&!b.refunded&&(b.memberCouponIds||[]).some(function(x){
    return x&&(x.cardId===cardId||x.id==="card:"+cardId)})});
  list.sort(function(a,b){return String(a.date||"")+String(a.time||"")
   <String(b.date||"")+String(b.time||"")?-1:1});
  var last=list[list.length-1];
  if(last){last.cardOverUse=true;
   /* T437 超额补偿: 超额单记应补偿次数/金额, 异常单不计权益核销 */
   last.cardCompensationDue=1;
   last.couponAnomaly="权益卡次数超额核销（卡 "+cardId+"），已记应补偿1次，请向顾客补次数或退款"}}catch(e){}}
/* 云同步会员合并: 优惠券逐张三方合并(已用优先, 退款退券不被覆盖),
   权益卡 usesLeft/dailyUsed 按基准增量合并, 超扣钳0并标记异常 */
function __fsc106220(__fsL106219){
__fsL106219.clone=function clone(o){return JSON.parse(JSON.stringify(o))};
}
function __fsc106224(__fsL106219){
__fsL106219.pair=(__fsL106219.__up.cMap[__fsL106219.k]);__fsL106219.lc=(__fsL106219.pair.local);__fsL106219.rc=(__fsL106219.pair.remote);
if(!__fsL106219.lc)return {__r:1,v:(__fsL106219.__up.clone(__fsL106219.rc))};
if(!__fsL106219.rc)return {__r:1,v:(__fsL106219.__up.clone(__fsL106219.lc))};
__fsL106219.baseUsed=((__fsL106219.__up.base&&Array.isArray(__fsL106219.__up.base.usedCouponIds))
   ?__fsL106219.__up.base.usedCouponIds.indexOf(__fsL106219.k)>=0:null);__fsL106219.pick=(null);
if(__fsL106219.baseUsed!==null){
   __fsL106219.lCh=(!!__fsL106219.lc.used!==__fsL106219.baseUsed);__fsL106219.rCh=(!!__fsL106219.rc.used!==__fsL106219.baseUsed);
   if(__fsL106219.lCh&&!__fsL106219.rCh)__fsL106219.pick=__fsL106219.lc;else if(__fsL106219.rCh&&!__fsL106219.lCh)__fsL106219.pick=__fsL106219.rc;
   else if(!__fsL106219.lCh&&!__fsL106219.rCh)__fsL106219.pick=__fsL106219.rc}
}
function __fsc106225(__fsL106219){
if(!__fsL106219.pick){
   if(__fsL106219.lc.used&&__fsL106219.rc.used){
    __fsL106219.pick=String(__fsL106219.lc.usedAt||"")<=String(__fsL106219.rc.usedAt||"")?__fsL106219.lc:__fsL106219.rc;
    __fsL106219.out=(__fsL106219.__up.clone(__fsL106219.pick));
    if(__fsL106219.lc.usedBillId&&__fsL106219.rc.usedBillId&&__fsL106219.lc.usedBillId!==__fsL106219.rc.usedBillId){
     __fsL106219.out.dupUse=true;
     __fsL106219.out.dupAnomaly="同一优惠券两台同时核销（"+__fsL106219.lc.usedBillId+" / "+__fsL106219.rc.usedBillId+"）"}
    return {__r:1,v:(__fsL106219.out)};}
   __fsL106219.pick=__fsL106219.lc.used?__fsL106219.lc:__fsL106219.rc}
return {__r:1,v:(__fsL106219.__up.clone(__fsL106219.pick))};
}
function __fsd106223(Lup,__this,__args,k){var __fsL106219={__up:Lup,__this:__this,__args:__args};__fsL106219.k=k;var __hs=[__fsc106224,__fsc106225];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106219);if(__o&&__o.__r)return __o.v}}
function __fsp106222(__fsL106219){return (function (k){return __fsd106223(__fsL106219,this,arguments,k)})}
function __fsp106221(__fsL106219){return ((__fsL106219.cOrder).map(__fsp106222(__fsL106219)))}
function __fsc106229(__fsL106219){
if(__fsL106219.lc.cycleKey!==__fsL106219.bc.cycleKey&&__fsL106219.rc.cycleKey===__fsL106219.bc.cycleKey){
     __fsL106219.out.usesLeft=__fsL106219.lc.usesLeft;__fsL106219.out.cycleKey=__fsL106219.lc.cycleKey}
    else if(__fsL106219.rc.cycleKey!==__fsL106219.bc.cycleKey&&__fsL106219.lc.cycleKey===__fsL106219.bc.cycleKey){
     __fsL106219.out.usesLeft=__fsL106219.rc.usesLeft;__fsL106219.out.cycleKey=__fsL106219.rc.cycleKey}
    else __fsL106219.out.usesLeft=Math.min(__fsL106219.lc.usesLeft,__fsL106219.rc.usesLeft)
}
function __fsc106231(__fsL106219){
if(__fsL106219.bc&&typeof __fsL106219.bc.usesLeft==="number"){
    if(__fsL106219.lc.usesLeft===__fsL106219.rc.usesLeft&&__fsL106219.lc.usesLeft>__fsL106219.bc.usesLeft)
     __fsL106219.out.usesLeft=__fsL106219.lc.usesLeft; /* 两边同值增加=同一次重置/续卡, 不叠加 */
    else{__fsL106219.mergedUses=(__fsL106219.rc.usesLeft+(__fsL106219.lc.usesLeft-__fsL106219.bc.usesLeft));
     if(__fsL106219.mergedUses<0){__fsL106219.out.usesLeft=0;__fsL106219.out._overUsed=true;
      __fsL106219.out._overAnomaly="权益卡次数超额核销（合并后应为 "+__fsL106219.mergedUses+" 次，已钳制为0）";
      markCardOverUseBill(__fsL106219.k)}
     else __fsL106219.out.usesLeft=__fsL106219.mergedUses}}
   else __fsL106219.out.usesLeft=Math.min(__fsL106219.lc.usesLeft,__fsL106219.rc.usesLeft)
}
function __fsc106233(__fsL106219){
if(__fsL106219.bc&&typeof __fsL106219.bc.usesLeft==="number"
      &&__fsL106219.lc.cycleKey!==__fsL106219.rc.cycleKey&&__fsL106219.bc.cycleKey){var __fso106230=__fsc106229(__fsL106219);if(__fso106230&&(__fso106230.__r||__fso106230.__b||__fso106230.__c))return __fso106230;}else{var __fso106232=__fsc106231(__fsL106219);if(__fso106232&&(__fso106232.__r||__fso106232.__b||__fso106232.__c))return __fso106232;}
}
function __fsc106235(__fsL106219){
__fsL106219.pair=(__fsL106219.__up.kMap[__fsL106219.k]);__fsL106219.lc=(__fsL106219.pair.local);__fsL106219.rc=(__fsL106219.pair.remote);
if(!__fsL106219.lc)return {__r:1,v:(__fsL106219.__up.clone(__fsL106219.rc))};
if(!__fsL106219.rc)return {__r:1,v:(__fsL106219.__up.clone(__fsL106219.lc))};
__fsL106219.out=(__fsL106219.__up.clone(__fsL106219.rc));__fsL106219.bc=((__fsL106219.__up.base&&__fsL106219.__up.base.cards)?__fsL106219.__up.base.cards[__fsL106219.k]:null);
if(typeof __fsL106219.lc.usesLeft==="number"&&typeof __fsL106219.rc.usesLeft==="number"){var __fso106234=__fsc106233(__fsL106219);if(__fso106234&&(__fso106234.__r||__fso106234.__b||__fso106234.__c))return __fso106234;}
__fsL106219.ld=(__fsL106219.lc.dailyUsed);__fsL106219.rd=(__fsL106219.rc.dailyUsed);
}
function __fsc106236(__fsL106219){
if(__fsL106219.ld&&__fsL106219.rd){
   if(__fsL106219.ld.date===__fsL106219.rd.date){
    __fsL106219.bn=((__fsL106219.bc&&__fsL106219.bc.dailyDate===__fsL106219.ld.date)?__fsL106219.bc.dailyN:null);
    __fsL106219.out.dailyUsed={date:__fsL106219.ld.date,n:__fsL106219.bn===null
     ?Math.max(+__fsL106219.ld.n||0,+__fsL106219.rd.n||0)
     :Math.max(0,(+__fsL106219.rd.n||0)+((+__fsL106219.ld.n||0)-__fsL106219.bn))}}
   else __fsL106219.out.dailyUsed=__fsL106219.__up.clone(String(__fsL106219.ld.date||"")>String(__fsL106219.rd.date||"")?__fsL106219.ld:__fsL106219.rd)}
  else if(__fsL106219.ld&&!__fsL106219.rd)__fsL106219.out.dailyUsed=__fsL106219.__up.clone(__fsL106219.ld);
return {__r:1,v:(__fsL106219.out)};
}
function __fsd106228(Lup,__this,__args,k){var __fsL106219={__up:Lup,__this:__this,__args:__args};__fsL106219.k=k;var __hs=[__fsc106235,__fsc106236];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106219);if(__o&&__o.__r)return __o.v}}
function __fsp106227(__fsL106219){return (function (k){return __fsd106228(__fsL106219,this,arguments,k)})}
function __fsp106226(__fsL106219){return ((__fsL106219.kOrder).map(__fsp106227(__fsL106219)))}
function __fsc106237(__fsL106219){
__fsL106219.cMap=({});__fsL106219.cOrder=([]);
[__fsL106219.ex.coupons||[],__fsL106219.r.coupons||[]].forEach(function(arr,side){
  arr.forEach(function(c){if(!c)return;
   var k=c.id!=null?String(c.id):"__noid_"+side+"_"+__fsL106219.cOrder.length;
   if(!__fsL106219.cMap[k]){__fsL106219.cMap[k]={};__fsL106219.cOrder.push(k)}
   __fsL106219.cMap[k][side===0?"local":"remote"]=c})});
void((__fsL106219.mergedM.coupons = __fsp106221(__fsL106219)));
__fsL106219.kMap=({});__fsL106219.kOrder=([]);
[__fsL106219.ex.cards||[],__fsL106219.r.cards||[]].forEach(function(arr,side){
  arr.forEach(function(c){if(!c)return;
   var k=c.id!=null?String(c.id):"__noid_"+side+"_"+__fsL106219.kOrder.length;
   if(!__fsL106219.kMap[k]){__fsL106219.kMap[k]={};__fsL106219.kOrder.push(k)}
   __fsL106219.kMap[k][side===0?"local":"remote"]=c})});
void((__fsL106219.mergedM.cards = __fsp106226(__fsL106219)));
return {__r:1,v:(__fsL106219.mergedM)};
}
function mergeMemberCouponsCards(mergedM,ex,r,base){var __fsL106219={__this:this,__args:arguments};__fsL106219.mergedM=mergedM;__fsL106219.ex=ex;__fsL106219.r=r;__fsL106219.base=base;var __hs=[__fsc106220,__fsc106237];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106219);if(__o&&__o.__r)return __o.v}}

function __fsp106241(__fsL106238){return ((__fsL106238.ex.order||[]).concat(__fsL106238.r.order||[]))}
function __fsp106242(__fsL106238){return (function(it){
    if(!it||it.key==null)return;
    if(!__fsL106238.items[it.key]){__fsL106238.items[it.key]=it;__fsL106238.iorder.push(it.key)}
    else if((+it._u||0)>=(+__fsL106238.items[it.key]._u||0)){
     var keepQty=__fsL106238.items[it.key].qty;__fsL106238.items[it.key]=it;
     if(typeof it._dq==="number"&&it._dq!==0&&(+it._u||0)>(+__fsL106238.ex._u||0))
      __fsL106238.items[it.key].qty=Math.max(0,(+keepQty||0)+it._dq)}})}
function __fsc106243(__fsL106238){
__fsL106238.gone=(Object.assign({},__fsL106238.ex._gone||{}));
Object.keys(__fsL106238.r._gone||{}).forEach(function(k){__fsL106238.gone[k]=Math.max(__fsL106238.gone[k]||0,__fsL106238.r._gone[k])});
__fsL106238.items=({});__fsL106238.iorder=([]);
void(__fsp106241(__fsL106238).forEach(__fsp106242(__fsL106238)));
__fsL106238.merged=(Object.assign({},__fsL106238.ex,__fsL106238.r));
__fsL106238.merged._gone=__fsL106238.gone;
__fsL106238.merged.order=__fsL106238.iorder.map(function(k){return __fsL106238.items[k]})
    .filter(function(it){return !(__fsL106238.gone[it.key]&&(+it._u||0)<=__fsL106238.gone[it.key])});
}
function __fsc106244(__fsL106238){
if(__fsL106238.merged.order.some(function(i){return i.status!=="returned"}))__fsL106238.merged.status="busy";
   else if(!__fsL106238.merged.order.length&&(+__fsL106238.r._u||0)>=(+__fsL106238.ex._u||0)){__fsL106238.merged.status=__fsL106238.r.status;
    if(__fsL106238.r.status!=="busy"){__fsL106238.merged.openedAt=__fsL106238.r.openedAt||"";__fsL106238.merged.openedAtISO=__fsL106238.r.openedAtISO||""}}
__fsL106238.merged.people=Math.max(+__fsL106238.ex.people||0,+__fsL106238.r.people||0);
__fsL106238.merged._u=Math.max(+__fsL106238.ex._u||0,+__fsL106238.r._u||0);
__fsL106238.__up.map[__fsL106238.r.id]=__fsL106238.merged;
return {__r:1,v:undefined};
}
function __fsc106246(__fsL106238){
__fsL106238._bw=((+__fsL106238.r._u||0)>=(+__fsL106238.ex._u||0)?Object.assign({},__fsL106238.r):Object.assign({},__fsL106238.ex));
__fsL106238._cp=(Math.max(+__fsL106238.ex.creditPaid||0,+__fsL106238.r.creditPaid||0));
if(__fsL106238._cp>0){__fsL106238._bw.creditPaid=__fsL106238._cp;
    if((__fsL106238._bw.creditAmt||0)>0&&__fsL106238._cp>=__fsL106238._bw.creditAmt-0.001)__fsL106238._bw.creditSettled=true}
if((__fsL106238.r.refunded||__fsL106238.r.voided)&&!(__fsL106238.ex.refunded||__fsL106238.ex.voided))__fsL106238._bw=Object.assign({},__fsL106238.r,{creditPaid:__fsL106238._cp});
}
function __fsc106247(__fsL106238){
if((__fsL106238.ex.refunded||__fsL106238.ex.voided)&&!(__fsL106238.r.refunded||__fsL106238.r.voided))__fsL106238._bw=Object.assign({},__fsL106238.ex,{creditPaid:__fsL106238._cp});
__fsL106238.__up.map[__fsL106238.r.id]=__fsL106238._bw;
return {__r:1,v:undefined};
}
function __fsc106249(__fsL106238){
__fsL106238.mergedM=(Object.assign({},__fsL106238.ex,__fsL106238.r));__fsL106238.base=(null);
try{__fsL106238.base=(syncMeta()._mbase||{})[__fsL106238.r.id]}catch(e){}
if(!__fsL106238.base&&(__fsL106238.r._base||__fsL106238.ex._base))__fsL106238.base=__fsL106238.r._base||__fsL106238.ex._base;
}
function __fsc106250(__fsL106238){
if(__fsL106238.base){
    ["balance","giftBalance","points","totalSpent"].forEach(function(f){
     if(typeof __fsL106238.base[f]==="number"&&typeof __fsL106238.ex[f]==="number"&&typeof __fsL106238.r[f]==="number"){
      var _raw=Math.round((__fsL106238.r[f]+(__fsL106238.ex[f]-__fsL106238.base[f]))*100)/100;
      /* 两笔都扣: 增量叠加不丢一笔; 合并为负=透支, 钳0并标记待核,
         不能静默吞掉超扣部分(余额100两笔各扣80 -> 0 + 透支60标记) */
      if(_raw<0&&f!=="totalSpent"){__fsL106238.mergedM._overdraft=__fsL106238.mergedM._overdraft||{};
       __fsL106238.mergedM._overdraft[f]=-_raw;
       __fsL106238.mergedM._overdraftAnomaly="会员"+({balance:"余额",giftBalance:"赠送余额",
        points:"积分"}[f]||f)+"多机并发超扣 "+(-_raw)+"，已钳制为0，请核对账单"}
      __fsL106238.mergedM[f]=Math.max(0,_raw)}})}
   else if((+__fsL106238.ex._balAt||0)>(+__fsL106238.r._balAt||0)){
    /* 无基线(新设备首拉/清缓存): 本机余额变动更新则保留本机,
       不让云端旧值覆盖本机刚充的储值; 云端更新时仍以云端为准 */
    ["balance","giftBalance","points","totalSpent"].forEach(function(f){
     if(typeof __fsL106238.ex[f]==="number")__fsL106238.mergedM[f]=__fsL106238.ex[f]})}
}
function __fsc106251(__fsL106238){
if((__fsL106238.mergedM.giftBalance||0)>__fsL106238.mergedM.balance)
     __fsL106238.mergedM.giftBalance=__fsL106238.mergedM.balance;
mergeMemberCouponsCards(__fsL106238.mergedM,__fsL106238.ex,__fsL106238.r,__fsL106238.base);
delete __fsL106238.mergedM._base;
__fsL106238.mergedM._balAt=Math.max(+__fsL106238.ex._balAt||0,+__fsL106238.r._balAt||0);
__fsL106238.mergedM._u=Math.max(+__fsL106238.ex._u||0,+__fsL106238.r._u||0);
__fsL106238.__up.map[__fsL106238.r.id]=__fsL106238.mergedM;
return {__r:1,v:undefined};
}
function __fsc106253(__fsL106238){
if(!__fsL106238.r)return {__r:1,v:undefined};
if(__fsL106238.r.id==null){__fsL106238.__up.noId.push(__fsL106238.r);return {__r:1,v:undefined};}
__fsL106238.ex=(__fsL106238.__up.map[__fsL106238.r.id]);
if(!__fsL106238.ex){if(!__fsL106238.r._del){__fsL106238.__up.map[__fsL106238.r.id]=__fsL106238.r;__fsL106238.__up.order.push(__fsL106238.r.id)}return {__r:1,v:undefined};}
if(__fsL106238.r._del){if((+__fsL106238.r._u||0)>=(+__fsL106238.ex._u||0)){delete __fsL106238.__up.map[__fsL106238.r.id];
    __fsL106238.__up.order=__fsL106238.__up.order.filter(function(x){return x!==__fsL106238.r.id})}return {__r:1,v:undefined};}
if(JSON.stringify(__fsL106238.ex)===JSON.stringify(__fsL106238.r)&&__fsL106238.__up.key!=="members")return {__r:1,v:undefined};
}
function __fsc106254(__fsL106238){
if(__fsL106238.__up.key==="tables"){var __fso106245=__fsc106243(__fsL106238);if(!__fso106245)__fso106245=__fsc106244(__fsL106238);if(__fso106245&&(__fso106245.__r||__fso106245.__b||__fso106245.__c))return __fso106245;}
if(__fsL106238.__up.key==="creditPayments"){
   /* 还款流水并集: 同 idemKey 是同一笔重试只留一条, 不同 idemKey 两笔都留,
      超还由 creditNormalizeBills 封顶 creditPaid 并标记 creditOverpaid */
   __fsL106238._win=((+__fsL106238.r._u||0)>=(+__fsL106238.ex._u||0)?__fsL106238.r:__fsL106238.ex);__fsL106238.__up.map[__fsL106238.r.id]=__fsL106238._win;return {__r:1,v:undefined};}
}
function __fsc106255(__fsL106238){
if(__fsL106238.__up.key==="bills"){var __fso106248=__fsc106246(__fsL106238);if(!__fso106248)__fso106248=__fsc106247(__fsL106238);if(__fso106248&&(__fso106248.__r||__fso106248.__b||__fso106248.__c))return __fso106248;}
if((__fsL106238.r.refunded||__fsL106238.r.voided)&&!(__fsL106238.ex.refunded||__fsL106238.ex.voided)){__fsL106238.__up.map[__fsL106238.r.id]=__fsL106238.r;return {__r:1,v:undefined};}
}
function __fsc106256(__fsL106238){
if((__fsL106238.ex.refunded||__fsL106238.ex.voided)&&!(__fsL106238.r.refunded||__fsL106238.r.voided))return {__r:1,v:undefined};
if(__fsL106238.__up.key==="members"){var __fso106252=__fsc106249(__fsL106238);if(!__fso106252)__fso106252=__fsc106250(__fsL106238);if(!__fso106252)__fso106252=__fsc106251(__fsL106238);if(__fso106252&&(__fso106252.__r||__fso106252.__b||__fso106252.__c))return __fso106252;}
}
function __fsc106257(__fsL106238){
if((+__fsL106238.r._u||0)>=(+__fsL106238.ex._u||0))__fsL106238.__up.map[__fsL106238.r.id]=__fsL106238.r
}
function __fsd106240(Lup,__this,__args,r){var __fsL106238={__up:Lup,__this:__this,__args:__args};__fsL106238.r=r;var __hs=[__fsc106253,__fsc106254,__fsc106255,__fsc106256,__fsc106257];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106238);if(__o&&__o.__r)return __o.v}}
function __fsp106239(__fsL106238){return (function (r){return __fsd106240(__fsL106238,this,arguments,r)})}
function __fsc106258(__fsL106238){
if(!Array.isArray(__fsL106238.inArr))return {__r:1,v:(__fsL106238.localArr)};
__fsL106238.map=({});__fsL106238.order=([]);__fsL106238.noId=([]);
(__fsL106238.localArr||[]).forEach(function(r){if(r&&r.id!=null){__fsL106238.map[r.id]=r;__fsL106238.order.push(r.id)}
  else if(r)__fsL106238.noId.push(r)});
void((__fsL106238.inArr).forEach(__fsp106239(__fsL106238)));
__fsL106238.out=(__fsL106238.order.map(function(id){return __fsL106238.map[id]}).filter(Boolean));
if(__fsL106238.key==="creditPayments"){__fsL106238._seenIk=({});
  __fsL106238.out=__fsL106238.out.filter(function(r){if(!r.idemKey)return true;
   if(__fsL106238._seenIk[r.idemKey])return false;__fsL106238._seenIk[r.idemKey]=1;return true})}
}
function __fsc106259(__fsL106238){
if(__fsL106238.key==="bills"){__fsL106238.seenCk=({});
  __fsL106238.out.slice().sort(function(a,b){return (+a._u||0)-(+b._u||0)}).forEach(function(b){
   if(!b.checkoutKey||b.voided)return;
   if(b.split&&String(b.checkoutKey).indexOf("|split|")<0)return;
   if(__fsL106238.seenCk[b.checkoutKey]){b.voided=true;b.dupCheckout=true}
    else __fsL106238.seenCk[b.checkoutKey]=b.id});
   flagDupCouponBills(__fsL106238.out)}
__fsL106238._seenJson=({});
__fsL106238.out.forEach(function(r){__fsL106238._seenJson[JSON.stringify(r)]=1});
__fsL106238.noId.forEach(function(r){var j=JSON.stringify(r);
   if(!__fsL106238._seenJson[j]){__fsL106238._seenJson[j]=1;__fsL106238.out.push(r)}});
return {__r:1,v:(__fsL106238.out)};
}
function syncMergeLocal(key,localArr,inArr){var __fsL106238={__this:this,__args:arguments};__fsL106238.key=key;__fsL106238.localArr=localArr;__fsL106238.inArr=inArr;var __hs=[__fsc106258,__fsc106259];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106238);if(__o&&__o.__r)return __o.v}}
var _syncPendingMeta=null,_syncRetryN=0,_syncRetryTimer=null;
/* 超1.4MB分片: payload字符串切1MB片, key=原key~序号,
   payload={__dscjChunk,of,i,total,gen,data}; gen=整包哈希+长度防新旧代混拼。
   旧版客户端不认~key自动忽略, 新版拉取拼回原doc再走原合并。 */
var SYNC_CHUNK_MAX=1000000,_syncChunkCache={},_syncPendingMemberRows={};
function syncPushDoc(docs,meta,key,payload,nowS){
 var h=syncHash(payload),m=meta[key]||{version:0,hash:"",updated_at:0};
 if(m.hash===h)return false;
 m={version:(m.version||0)+1,hash:h,updated_at:nowS};meta[key]=m;
 if(payload.length<=1400000){
  docs.push({key:key,version:m.version,updated_at:nowS,
   payload:JSON.parse(payload)});return true}
 var total=Math.ceil(payload.length/SYNC_CHUNK_MAX),gen=h+"-"+payload.length;
 for(var i=0;i<total;i++){
  var data=payload.slice(i*SYNC_CHUNK_MAX,(i+1)*SYNC_CHUNK_MAX);
  var ck=key+"~"+i,ch=syncHash(data),cm=meta[ck]||{version:0,hash:"",updated_at:0};
  if(cm.hash!==ch||cm.gen!==gen){
   cm={version:(cm.version||0)+1,hash:ch,updated_at:nowS,gen:gen};meta[ck]=cm;
   docs.push({key:ck,version:cm.version,updated_at:nowS,
    payload:{__dscjChunk:1,of:key,i:i,total:total,gen:gen,data:data}})}}
 return true}
function __fsc106261(__fsL106260){
__fsL106260.plain=([]);__fsL106260.groups=({});
(__fsL106260.docs||[]).forEach(function(doc){
  var p=doc&&doc.payload;
  if(p&&p.__dscjChunk&&p.of!=null)_syncChunkCache[doc.key]=doc;
  else __fsL106260.plain.push(doc)});
Object.keys(_syncChunkCache).forEach(function(ck){
  var doc=_syncChunkCache[ck],p=doc.payload;
  var gk=p.of+"|"+p.gen;
  if(!__fsL106260.groups[gk])__fsL106260.groups[gk]={of:p.of,total:p.total,parts:{},
   updated_at:0,version:0,device_id:doc.device_id};
  var g=__fsL106260.groups[gk];g.parts[p.i]=p.data;
  if((doc.updated_at||0)>=g.updated_at){
   g.updated_at=doc.updated_at||0;g.device_id=doc.device_id}
  g.version=Math.max(g.version,doc.version||0)});
__fsL106260.byOf=({});
Object.keys(__fsL106260.groups).forEach(function(gk){
  var g=__fsL106260.groups[gk];
  g.complete=Object.keys(g.parts).length>=g.total;
  if(!__fsL106260.byOf[g.of])__fsL106260.byOf[g.of]=[];
  __fsL106260.byOf[g.of].push(g)});
__fsL106260.incompleteNewer=(false);
}
function __fsc106262(__fsL106260){
Object.keys(__fsL106260.byOf).forEach(function(of){
  var gs=__fsL106260.byOf[of].sort(function(a,b){return b.updated_at-a.updated_at});
  var newest=gs[0];
  if(!newest.complete){__fsL106260.incompleteNewer=true;return}
  if(__fsL106260.plain.some(function(doc){return doc.key===of
   &&(doc.updated_at||0)>=newest.updated_at}))return;
  var str="";for(__fsL106260.i=(0);__fsL106260.i<newest.total;__fsL106260.i++)str+=newest.parts[__fsL106260.i]||"";
  try{__fsL106260.plain.push({key:of,version:newest.version,
   updated_at:newest.updated_at,device_id:newest.device_id,
   payload:JSON.parse(str)})}catch(e){__fsL106260.incompleteNewer=true}});
__fsL106260.plain.sort(function(a,b){return (a.updated_at||0)-(b.updated_at||0)});
__fsL106260.plain._chunkIncomplete=__fsL106260.incompleteNewer;
return {__r:1,v:(__fsL106260.plain)};
}
function syncReassembleChunks(docs){var __fsL106260={__this:this,__args:arguments};__fsL106260.docs=docs;var __hs=[__fsc106261,__fsc106262];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106260);if(__o&&__o.__r)return __o.v}}
function __fsc106266(__fsL106263){
if(S[__fsL106263.k]===undefined)return {__r:1,v:undefined};
if(SYNC_BIG_BUCKETS[__fsL106263.k]&&Array.isArray(S[__fsL106263.k])){
   if(__fsL106263.__up.bigTruncated)return {__r:1,v:undefined};
   __fsL106263.n=(SYNC_BIG_BUCKETS[__fsL106263.k]);__fsL106263.buckets=([]);
   for(__fsL106263.b=(0);__fsL106263.b<__fsL106263.n;__fsL106263.b++)__fsL106263.buckets.push([]);
   S[__fsL106263.k].forEach(function(o){if(o&&o.id!=null){
     if(__fsL106263.k==="members"&&__fsL106263.__up.meta._mbase&&__fsL106263.__up.meta._mbase[o.id]){
      o=Object.assign({},o,{_base:__fsL106263.__up.meta._mbase[o.id]})}
     __fsL106263.buckets[syncBucketOf(o.id,__fsL106263.n)].push(o)}});
   __fsL106263.buckets.forEach(function(rows,b){
    var key=__fsL106263.k+"#"+b,payload=JSON.stringify(syncStrip(rows));
    if(syncPushDoc(__fsL106263.__up.docs,__fsL106263.__up.meta,key,payload,__fsL106263.__up.nowS)&&__fsL106263.k==="members")
     _syncPendingMemberRows[key]=JSON.parse(payload)});
   return {__r:1,v:undefined};}
__fsL106263.srcVal=(S[__fsL106263.k]);
}
function __fsc106267(__fsL106263){
if((__fsL106263.k==="holds"||__fsL106263.k==="queue"||__fsL106263.k==="reservations")&&Array.isArray(__fsL106263.srcVal))
   __fsL106263.srcVal=__fsL106263.srcVal.concat(syncTombstones(__fsL106263.k,__fsL106263.__up.meta));
__fsL106263.payload=(JSON.stringify(syncStrip(__fsL106263.srcVal)));
syncPushDoc(__fsL106263.__up.docs,__fsL106263.__up.meta,__fsL106263.k,__fsL106263.payload,__fsL106263.__up.nowS)
}
function __fsd106265(Lup,__this,__args,k){var __fsL106263={__up:Lup,__this:__this,__args:__args};__fsL106263.k=k;var __hs=[__fsc106266,__fsc106267];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106263);if(__o&&__o.__r)return __o.v}}
function __fsp106264(__fsL106263){return (function (k){return __fsd106265(__fsL106263,this,arguments,k)})}
function __fsc106268(__fsL106263){
try{S.kds=buildKdsDoc()}catch(e){}
__fsL106263.meta=(syncMeta());__fsL106263.docs=([]);__fsL106263.nowS=(Math.floor(Date.now()/1000));
try{syncStampRecords(__fsL106263.meta)}catch(e){}
__fsL106263.bigTruncated=(!!(S._bigData&&S._bigData.truncated));
void((SYNC_DOC_KEYS).forEach(__fsp106264(__fsL106263)));
__fsL106263.rep=(syncReportToday());__fsL106263.rp=(JSON.stringify(__fsL106263.rep));__fsL106263.rh=(syncHash(__fsL106263.rp));__fsL106263.rm=(__fsL106263.meta.report_today||{version:0,hash:""});
if(__fsL106263.rm.hash!==__fsL106263.rh){__fsL106263.rm={version:(__fsL106263.rm.version||0)+1,hash:__fsL106263.rh,updated_at:__fsL106263.nowS};__fsL106263.meta.report_today=__fsL106263.rm;
  __fsL106263.docs.push({key:"report_today",version:__fsL106263.rm.version,updated_at:__fsL106263.nowS,payload:__fsL106263.rep})}
_syncPendingMeta=__fsL106263.meta;
return {__r:1,v:(__fsL106263.docs)};
}
function syncCollect(){var __fsL106263={__this:this,__args:arguments};var __hs=[__fsc106268];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106263);if(__o&&__o.__r)return __o.v}}
function __fsc106274(__fsL106269){
__fsL106269.meta=(_syncPendingMeta||syncMeta());
if(!__fsL106269.meta._mbase)__fsL106269.meta._mbase={};
__fsL106269._acc=({});
(__fsL106269.d.accepted||[]).forEach(function(a){__fsL106269._acc[a.key]=1});
Object.keys(_syncPendingMemberRows).forEach(function(bk){
   var parts=__fsL106269.__up.docs.filter(function(doc){
    return doc.key===bk||doc.key.indexOf(bk+"~")===0});
   if(!parts.length||!parts.every(function(doc){return __fsL106269._acc[doc.key]}))return;
   (_syncPendingMemberRows[bk]||[]).forEach(function(m){
    if(m&&m.id!=null)__fsL106269.meta._mbase[m.id]=syncMemberBase(m)});
   delete _syncPendingMemberRows[bk]});
(__fsL106269.d.accepted||[]).forEach(function(a){if(__fsL106269.meta[a.key]){
   __fsL106269.meta[a.key].version=a.version;__fsL106269.meta[a.key].updated_at=a.updated_at}});
__fsL106269.busy=((__fsL106269.d.rejected||[]).filter(function(x){return x.reason==="busy_retry"}));
}
function __fsc106275(__fsL106269){
if(!__fsL106269.busy.length){syncSaveMeta(__fsL106269.meta);_syncPendingMeta=null;_syncRetryN=0}
syncMsg="云同步完成 "+new Date().toLocaleTimeString("zh-CN",{hour12:false})
   +"（上传 "+(__fsL106269.d.accepted||[]).length+" 项"
   +((__fsL106269.d.rejected||[]).length?"，冲突拒绝 "+__fsL106269.d.rejected.length+" 项以云端最新为准":"")+"）";
if((__fsL106269.d.rejected||[]).length)syncPull(true);
if(__fsL106269.busy.length)throw new Error("busy_retry")
}
function __fsd106273(Lup,__this,__args,d){var __fsL106269={__up:Lup,__this:__this,__args:__args};__fsL106269.d=d;var __hs=[__fsc106274,__fsc106275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106269);if(__o&&__o.__r)return __o.v}}
function __fsp106272(__fsL106269){return (function (d){return __fsd106273(__fsL106269,this,arguments,d)})}
function __fsp106271(__fsL106269){return ((cloudReq("/api/sync/push",{relay:true,method:"POST",body:{device_id:cloudDeviceId(),docs:__fsL106269.docs}})).then(__fsp106272(__fsL106269)))}
function __fsp106276(__fsL106269){return (function(){
  /* push 失败不提交 meta, 同批数据保留, 退避重试(5/15/30/60秒), 联网恢复自动补推 */
  syncMsg="云同步失败，自动重试中（本地营业不受影响）";
  _syncRetryN=Math.min(_syncRetryN+1,6);
  if(_syncRetryTimer)clearTimeout(_syncRetryTimer);
  _syncRetryTimer=setTimeout(function(){syncNow()},
   [5000,15000,30000,60000,60000,60000][_syncRetryN-1]||60000)})}
function __fsp106270(__fsL106269){return (__fsp106271(__fsL106269).catch(__fsp106276(__fsL106269)))}
function __fsc106277(__fsL106269){
if(testMode||_syncBusy||!cloudToken()||!window.S)return {__r:1,v:(Promise.resolve())};
__fsL106269.docs=(syncCollect());
if(!__fsL106269.docs.length){if(_syncPendingMeta){syncSaveMeta(_syncPendingMeta);_syncPendingMeta=null}
  return {__r:1,v:(Promise.resolve())};}
_syncBusy=true;
return {__r:1,v:(__fsp106270(__fsL106269).then((function(){_syncBusy=false})))};
}
function syncPush(){var __fsL106269={__this:this,__args:arguments};var __hs=[__fsc106277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106269);if(__o&&__o.__r)return __o.v}}
try{window.addEventListener("online",function(){syncNow()})}catch(e){}
function __fsc106284(__fsL106278){
if(S._bigData&&S._bigData.truncated&&__fsL106278.bm[1]!=="stockLedger")return {__r:1,v:undefined};
__fsL106278.field=(__fsL106278.bm[1]);
if(!Array.isArray(S[__fsL106278.field]))S[__fsL106278.field]=[];
__fsL106278.before=(JSON.stringify(S[__fsL106278.field]));
S[__fsL106278.field]=syncMergeLocal(__fsL106278.field,S[__fsL106278.field],__fsL106278.doc.payload);
if(__fsL106278.field==="members"){if(!__fsL106278.__up.meta._mbase)__fsL106278.__up.meta._mbase={};
     /* 基准=云端已知值(拉到的原值), 不是合并后本机值: 合并值还没上传,
        若拿它当基准, 下次上传被拒再拉取时本机增量会被算成零而丢失;
        不在本桶的会员基准不动, 其未上传增量不被这次拉取吞掉 */
     (__fsL106278.doc.payload||[]).forEach(function(m){if(m&&m.id!=null&&!m._del)__fsL106278.__up.meta._mbase[m.id]=
      syncMemberBase(m)})}
__fsL106278.touched=(JSON.stringify(S[__fsL106278.field])!==__fsL106278.before);
__fsL106278.__up.meta[__fsL106278.doc.key]={version:__fsL106278.doc.version,updated_at:__fsL106278.doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(__fsL106278.doc.payload)))};
if(__fsL106278.touched&&__fsL106278.__up.changed.indexOf(__fsL106278.field)<0)__fsL106278.__up.changed.push(__fsL106278.field);
return {__r:1,v:undefined};
}
function __fsc106286(__fsL106278){
if(__fsL106278.doc.key==="kds_status"){if(__fsL106278.doc.device_id!==cloudDeviceId())kdsApplyStatus(__fsL106278.doc.payload);return {__r:1,v:undefined};}
if(__fsL106278.doc.key==="report_today")return {__r:1,v:undefined};
__fsL106278.bm=(/^(members|bills|memberLedger|stockLedger)#(\d+)$/.exec(__fsL106278.doc.key||""));
if(__fsL106278.bm){var __fso106285=__fsc106284(__fsL106278);if(__fso106285&&(__fso106285.__r||__fso106285.__b||__fso106285.__c))return __fso106285;}
if(SYNC_DOC_KEYS.indexOf(__fsL106278.doc.key)<0)return {__r:1,v:undefined};
__fsL106278.m=(__fsL106278.__up.meta[__fsL106278.doc.key]||{version:0,updated_at:0});
}
function __fsc106287(__fsL106278){
if(["tables","holds","queue","bills","members","memberLedger","coupons","reservations","creditPayments",
      "stockLedger","purchaseOrders","transfers","countSheets","semiJobs","inboundDocs","issueSheets",
      "suppliers","recipes","warehouses","dayCloses","handovers","couponVerifyLog","groupBuyLog",
      "retailExchanges","custFiles","pointsGifts","invoiceRecords","payRecords","waitCall",
      "reserveTasks","rechargePending","transferShortages","memberCardSchemes"].indexOf(__fsL106278.doc.key)>=0
      &&Array.isArray(__fsL106278.doc.payload)){
    __fsL106278.before2=(JSON.stringify(S[__fsL106278.doc.key]||[]));
    S[__fsL106278.doc.key]=syncMergeLocal(__fsL106278.doc.key,S[__fsL106278.doc.key]||[],__fsL106278.doc.payload);
    __fsL106278.__up.meta[__fsL106278.doc.key]={version:__fsL106278.doc.version,updated_at:__fsL106278.doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(S[__fsL106278.doc.key])))};
    if(JSON.stringify(S[__fsL106278.doc.key])!==__fsL106278.before2)__fsL106278.__up.changed.push(__fsL106278.doc.key);
    return {__r:1,v:undefined};}
if(__fsL106278.doc.updated_at>=__fsL106278.m.updated_at&&__fsL106278.doc.device_id!==cloudDeviceId()){
    S[__fsL106278.doc.key]=__fsL106278.doc.payload;
    __fsL106278.__up.meta[__fsL106278.doc.key]={version:__fsL106278.doc.version,updated_at:__fsL106278.doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(__fsL106278.doc.payload)))};
    __fsL106278.__up.changed.push(__fsL106278.doc.key)}
}
function __fsd106283(Lup,__this,__args,doc){var __fsL106278={__up:Lup,__this:__this,__args:__args};__fsL106278.doc=doc;var __hs=[__fsc106286,__fsc106287];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106278);if(__o&&__o.__r)return __o.v}}
function __fsp106282(__fsL106278){return (function (doc){return __fsd106283(__fsL106278,this,arguments,doc)})}
function __fsc106288(__fsL106278){
__fsL106278.meta=(syncMeta());__fsL106278.changed=([]);
__fsL106278._allDocs=(syncReassembleChunks(__fsL106278.d.docs||[]));
if(__fsL106278._allDocs._chunkIncomplete&&!__fsL106278.__up.force)
   setTimeout(function(){syncPull(true)},300);
void((__fsL106278._allDocs).forEach(__fsp106282(__fsL106278)));
syncSaveMeta(__fsL106278.meta);
try{localStorage.setItem("dscj_sync_cursor",String(__fsL106278.d.cursor||__fsL106278.__up.since))}catch(e){}
if(__fsL106278.changed.length){try{ledgerArchiveOverflow("memberLedger","memberLedgerArchive",30000)}catch(e){}
  save();render();toast("已同步云端最新数据："+__fsL106278.changed.join("、"))}
}
function __fsd106281(Lup,__this,__args,d){var __fsL106278={__up:Lup,__this:__this,__args:__args};__fsL106278.d=d;var __hs=[__fsc106288];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106278);if(__o&&__o.__r)return __o.v}}
function __fsp106280(__fsL106278){return (function (d){return __fsd106281(__fsL106278,this,arguments,d)})}
function __fsp106279(__fsL106278){return ((cloudReq("/api/sync/pull?since="+__fsL106278.since,{relay:true})).then(__fsp106280(__fsL106278)))}
function __fsc106289(__fsL106278){
if(testMode||!cloudToken()||!window.S)return {__r:1,v:(Promise.resolve())};
__fsL106278.since=(0);
try{__fsL106278.since=__fsL106278.force?0:(+localStorage.getItem("dscj_sync_cursor")||0)}catch(e){}
return {__r:1,v:(__fsp106279(__fsL106278).catch((function(){})))};
}
function syncPull(force){var __fsL106278={__this:this,__args:arguments};__fsL106278.force=force;var __hs=[__fsc106289];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106278);if(__o&&__o.__r)return __o.v}}
function syncNow(){return syncPush().then(function(){return syncPull(false)})}
setInterval(function(){relayPoll()},8000);
/* 客人扫码办会员：云端申请自动拉回本机建会员（同手机号不重复），赠送按会员卡方案 */
var _joinBusy=false;
function __fsc106297(__fsL106290){
__fsL106290.__up.ids.push(__fsL106290.ap.id);
if((S.members||[]).some(function(m){return m.phone===__fsL106290.ap.phone}))return {__r:1,v:undefined};
ensureMemberCfg();
__fsL106290.sc0=(typeof memSchemeOn==="function"?memSchemeOn():null);
__fsL106290.nm=({id:uid("m"),name:__fsL106290.ap.name||("顾客"+String(__fsL106290.ap.phone).slice(-4)),phone:__fsL106290.ap.phone,
    level:__fsL106290.sc0&&__fsL106290.sc0.level?__fsL106290.sc0.level:memberLevelsSorted()[0].name,
    balance:0,totalSpent:0,points:0,cardNo:newCardNo(),cardStatus:"正常",
    birthday:__fsL106290.ap.birthday||"",
    gender:__fsL106290.ap.gender==="先生"?"男":__fsL106290.ap.gender==="女士"?"女":(__fsL106290.ap.gender||""),
    note:__fsL106290.ap.note||"",
    cardFee:(memberLevelsSorted().filter(function(l){
     return l.name===(__fsL106290.sc0&&__fsL106290.sc0.level?__fsL106290.sc0.level:memberLevelsSorted()[0].name)})[0]||{}).cardFee||0,
    source:"扫码办会员",
    joinedAt:today(),storeId:S.currentStoreId||"",coupon:null,coupons:[],tags:[],cards:[],cardType:"个人卡"});
S.members.unshift(__fsL106290.nm);
__fsL106290.__up.added++;
}
function __fsc106298(__fsL106290){
if(__fsL106290.nm.cardFee>0)try{memberLedger(__fsL106290.nm,"开卡费",__fsL106290.nm.cardFee,0,"扫码办会员")}catch(e){}
try{memApplySchemeGift(__fsL106290.nm,"扫码办会员")}catch(e){}
try{mpApplyOpenGift(__fsL106290.nm)}catch(e){}
__fsL106290.og=(S.promos&&S.promos.filter(function(x){return x.type==="开卡礼"&&promoActiveNow(x)})[0]);
if(__fsL106290.og)try{mktIssueCoupon(__fsL106290.og,__fsL106290.nm,"开卡礼")}catch(e){}
log("扫码办会员",__fsL106290.nm.name+" "+__fsL106290.nm.phone+" "+__fsL106290.nm.cardNo);
try{announce("reserve","新会员 "+__fsL106290.nm.name+" 扫码办会员成功")}catch(e){}
}
function __fsd106296(Lup,__this,__args,ap){var __fsL106290={__up:Lup,__this:__this,__args:__args};__fsL106290.ap=ap;var __hs=[__fsc106297,__fsc106298];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106290);if(__o&&__o.__r)return __o.v}}
function __fsp106295(__fsL106290){return (function (ap){return __fsd106296(__fsL106290,this,arguments,ap)})}
function __fsc106299(__fsL106290){
__fsL106290.apps=(__fsL106290.d.applications||[]);
if(!__fsL106290.apps.length)return {__r:1,v:undefined};
__fsL106290.ids=([]);__fsL106290.added=(0);
void((__fsL106290.apps).forEach(__fsp106295(__fsL106290)));
if(__fsL106290.added){save();render();toast("新会员 "+__fsL106290.added+" 人已自动开通")}
return {__r:1,v:(cloudReq("/api/member/applications/ack",{relay:true,method:"POST",body:{ids:__fsL106290.ids}}))};
}
function __fsd106294(Lup,__this,__args,d){var __fsL106290={__up:Lup,__this:__this,__args:__args};__fsL106290.d=d;var __hs=[__fsc106299];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106290);if(__o&&__o.__r)return __o.v}}
function __fsp106293(__fsL106290){return (function (d){return __fsd106294(__fsL106290,this,arguments,d)})}
function __fsp106292(__fsL106290){return ((cloudReq("/api/member/applications",{relay:true})).then(__fsp106293(__fsL106290)))}
function __fsp106291(__fsL106290){return (__fsp106292(__fsL106290).catch((function(){})))}
function __fsc106300(__fsL106290){
if(testMode||_joinBusy||!cloudToken()||!window.S)return {__r:1,v:undefined};
_joinBusy=true;
void(__fsp106291(__fsL106290).then((function(){_joinBusy=false})));
}
function memberJoinPoll(){var __fsL106290={__this:this,__args:arguments};var __hs=[__fsc106300];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106290);if(__o&&__o.__r)return __o.v}}
setInterval(function(){memberJoinPoll()},15000);
/* 客人小程序预订/排队：云端申请自动拉回本机 */
var _guestReqBusy=false;
function __fsc106308(__fsL106301){
if(S.reservations.some(function(x){return x.guestReqId===__fsL106301.r.id}))return {__r:1,v:undefined};
__fsL106301.dt=(String(__fsL106301.r.at||"").split("T"));
S.reservations.unshift({id:uid("r"),guestReqId:__fsL106301.r.id,
     name:__fsL106301.r.name,phone:__fsL106301.r.phone,date:__fsL106301.dt[0]||localToday(),
     time:(__fsL106301.dt[1]||"18:30").slice(0,5),people:__fsL106301.r.people||2,
     table:"",banquet:"散客",source:"小程序预订",deposit:0,
     depositStatus:"未收",status:"待到店",note:__fsL106301.r.note||"",flow:"待确认"});
__fsL106301.__up.added++;
log("小程序预订",__fsL106301.r.name+" "+__fsL106301.r.phone+" "+(__fsL106301.r.people||2)+"人");
try{announce("reserve","新预订 "+__fsL106301.r.name)}catch(e){}
}
function __fsc106310(__fsL106301){
if(__fsL106301.r.type==="queue"){
    if(S.waitCall.some(function(x){return x.guestReqId===__fsL106301.r.id}))return {__r:1,v:undefined};
    __fsL106301.wt=({id:uid("wc"),guestReqId:__fsL106301.r.id,num:S.seq.waitCall++,
     name:__fsL106301.r.name,phone:__fsL106301.r.phone,people:__fsL106301.r.people||2,time:"",
     note:__fsL106301.r.note||"",status:"waiting",createdAt:nowT(),alerted:false});
    S.waitCall.push(__fsL106301.wt);__fsL106301.__up.added++;
    log("小程序排队",__fsL106301.wt.num+"号 "+__fsL106301.r.name+" "+__fsL106301.wt.people+"人");
    try{announce("reserve","新排队 "+__fsL106301.wt.num+"号 "+__fsL106301.r.name)}catch(e){}}
}
function __fsc106312(__fsL106301){
__fsL106301.__up.ids.push(__fsL106301.r.id);
if(__fsL106301.r.type==="reserve"){var __fso106309=__fsc106308(__fsL106301);if(__fso106309&&(__fso106309.__r||__fso106309.__b||__fso106309.__c))return __fso106309;}else{var __fso106311=__fsc106310(__fsL106301);if(__fso106311&&(__fso106311.__r||__fso106311.__b||__fso106311.__c))return __fso106311;}
}
function __fsd106307(Lup,__this,__args,r){var __fsL106301={__up:Lup,__this:__this,__args:__args};__fsL106301.r=r;var __hs=[__fsc106312];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106301);if(__o&&__o.__r)return __o.v}}
function __fsp106306(__fsL106301){return (function (r){return __fsd106307(__fsL106301,this,arguments,r)})}
function __fsc106313(__fsL106301){
__fsL106301.reqs=(__fsL106301.d.requests||[]);
if(!__fsL106301.reqs.length)return {__r:1,v:undefined};
__fsL106301.ids=([]);__fsL106301.added=(0);
if(!Array.isArray(S.reservations))S.reservations=[];
if(!Array.isArray(S.waitCall))S.waitCall=[];
if(!S.seq)S.seq={};
if(!S.seq.waitCall)S.seq.waitCall=1;
void((__fsL106301.reqs).forEach(__fsp106306(__fsL106301)));
if(__fsL106301.added){save();render();toast("小程序新申请 "+__fsL106301.added+" 条已收到")}
return {__r:1,v:(cloudReq("/api/guest/requests/ack",{relay:true,method:"POST",body:{ids:__fsL106301.ids}}))};
}
function __fsd106305(Lup,__this,__args,d){var __fsL106301={__up:Lup,__this:__this,__args:__args};__fsL106301.d=d;var __hs=[__fsc106313];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106301);if(__o&&__o.__r)return __o.v}}
function __fsp106304(__fsL106301){return (function (d){return __fsd106305(__fsL106301,this,arguments,d)})}
function __fsp106303(__fsL106301){return ((cloudReq("/api/guest/requests",{relay:true})).then(__fsp106304(__fsL106301)))}
function __fsp106302(__fsL106301){return (__fsp106303(__fsL106301).catch((function(){})))}
function __fsc106314(__fsL106301){
if(testMode||_guestReqBusy||!cloudToken()||!window.S)return {__r:1,v:undefined};
_guestReqBusy=true;
void(__fsp106302(__fsL106301).then((function(){_guestReqBusy=false})));
}
function guestReqPoll(){var __fsL106301={__this:this,__args:arguments};var __hs=[__fsc106314];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106301);if(__o&&__o.__r)return __o.v}}
setInterval(function(){guestReqPoll()},15000);
setTimeout(function(){guestReqPoll()},7000);
setTimeout(function(){memberJoinPoll()},6000);
setTimeout(function(){try{rechargeRecoverPending()}catch(e){}
 try{if(typeof memPointsExpireCheck==="function")memPointsExpireCheck(false)}catch(e){}},5000);
setInterval(function(){try{rechargeRecoverPending()}catch(e){}
 try{var _pd=localToday();
  if(window._pointsExpireDay!==_pd){window._pointsExpireDay=_pd;
   if(typeof memPointsExpireCheck==="function")memPointsExpireCheck(false)}}catch(e){}},60000);

setInterval(function(){syncNow()},30000);
setTimeout(function(){relayPoll();syncNow()},4000);
function cloudLoginHtml(){
 var a=cloudAccount();
 if(a&&cloudToken()){
  return '<div class="card" style="max-width:640px"><h3>云端账号</h3>'
   +'<p class="muted"><b>'+esc(a.display_name||a.phone||"")+'</b> · '+esc(maskPhone(a.phone||""))
   +' · '+esc(cloudRoleName(a.role))
   +(a.store_id?' · 门店 '+esc(a.store_id):"")
   +(a.group_id?' · 集团 '+esc(a.group_id):"")+'</p>'
   +'<div class="row"><button class="btn danger" data-act="cloud-logout">退出云端账号</button></div></div>'}
 return '<div class="card" style="max-width:640px"><h3>云端账号登录</h3>'
  +'<div class="cols"><label class="f"><span>手机号</span>'
  +'<input id="cloud-login-phone" type="tel" placeholder="手机号" aria-label="云端账号手机号"></label>'
  +'<label class="f"><span>密码</span>'
  +'<input id="cloud-login-pass" type="password" placeholder="密码" aria-label="云端账号密码"></label></div>'
  +'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap"><button class="btn pri big" data-act="cloud-login">云端登录</button>'
  +'<span class="cloud-login-msg" role="status" style="font-weight:800;font-size:15px"></span></div></div>'}
var termF="all",termQ="",opPerson="全部",opType="全部";
var tqArea="全部",tqPicked=null,tqGenerated=false,tqPrintMode=false;
var mergeMode="",mergeSel=[],pendingLink=null,pickMode="",selTableId="",expandedTableId="",lastTableClick={id:"",at:0};
/* 桌台展开查看：鼠标拿走就恢复原样（选中保留，再点一次仍进入） */
document.addEventListener("mouseout",function(e){
 var card=e.target&&e.target.closest?e.target.closest('.table-card.expanded[data-act="table"]'):null;
 if(!card)return;
 if(e.relatedTarget&&card.contains(e.relatedTarget))return;
 card.classList.remove("expanded");card.classList.remove("expand-left");
 if(expandedTableId===card.getAttribute("data-id"))expandedTableId=""});
var memQ={open:"",table:"",waiter:"",co:""},pendingMemberId="",waiterMemberId="";
var ICONS={
 home:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 9.8V20h11V9.8"/><path d="M10 20v-5h4v5"/>',
 biz:'<path d="M4.5 17.5h15"/><path d="M5.5 17.5a6.5 6.5 0 0 1 13 0"/><path d="M12 11V9"/><circle cx="12" cy="7.2" r="1.3"/><path d="M3 20.5h18"/>',
 fast:'<path d="M13 3 5.2 13H10l-1 8 7.8-10H12l1-8z"/>',
 bills:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8.5h5M9.5 12.5h5"/>',
 holds:'<path d="M7 4h10v16l-5-3.6L7 20z"/>',
 call:'<path d="M4 10.2v3.6h2.8L14 19V5l-7.2 5.2H4z"/><path d="M17.2 9.2a4.2 4.2 0 0 1 0 5.6"/>',
 data:'<path d="M6 20v-6M12 20V5M18 20v-9"/><path d="M3.5 20.5h17"/>',
 finance:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11M9 9.2c.6-1 1.7-1.5 3-1.5 1.7 0 3 .9 3 2.2 0 3-6 1.6-6 4.3 0 1.3 1.3 2.2 3 2.2 1.3 0 2.4-.5 3-1.5"/>',
 reports:'<path d="M5 3.5h11L19.5 7v13.5h-14.5z"/><path d="M15.5 3.5V7.5h4"/><path d="M8.5 17v-4M12 17V9.5M15.5 17v-6"/>',
 marketing:'<path d="M4 4.5h6.8L20 13.7a2 2 0 0 1 0 2.8l-3.5 3.5a2 2 0 0 1-2.8 0L4.5 11V4.5z"/><circle cx="8.3" cy="8.3" r="1.5"/>',
 members:'<circle cx="9.5" cy="8.2" r="3.4"/><path d="M4 20c.6-3.1 2.7-4.8 5.5-4.8s4.9 1.7 5.5 4.8"/><path d="M15.8 5.4a3.4 3.4 0 0 1 0 5.9M17.3 15.5c1.6.7 2.6 2.2 2.9 4.5"/>',
 stock:'<path d="M4 8.2 12 4l8 4.2v7.6L12 20l-8-4.2z"/><path d="M4 8.2 12 12.4l8-4.2M12 12.4V20"/>',
 printers:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7.5" rx="2"/><path d="M7 13h10v7H7z"/>',
 scale:'<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M7.5 9h9"/><path d="M8 15.5h.01M12 15.5h.01M16 15.5h.01" stroke-width="2.6"/>',
 devices:'<path d="M9 3.5v5M15 3.5v5"/><path d="M6.5 8.5h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 17.5v3"/>',
 drawer:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/><path d="M9.5 14h5"/>',
 display:'<rect x="3.5" y="5" width="17" height="11" rx="2"/><path d="M7 9h6M7 12.5h10"/><path d="M9 20h6M12 16v4"/>',
 bigscreen:'<rect x="2.5" y="4.5" width="19" height="12" rx="2"/><path d="M6 8.5h7M6 12h12"/><path d="M9 20.5h6M12 16.5v4"/>',
 caller:'<path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
 cardreader:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17"/><path d="M6.5 14.5h4"/>',
 facepay:'<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="9.5" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="10" r=".9" fill="currentColor" stroke="none"/><path d="M9 14.5c.8.9 1.8 1.3 3 1.3s2.2-.4 3-1.3"/>',
 alitouch:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M10.5 17.8h3"/><path d="M9.8 10.2a3.2 3.2 0 0 1 4.4 0M8.2 7.8a5.6 5.6 0 0 1 7.6 0"/>',
 aiscale:'<rect x="4" y="6" width="16" height="13" rx="2.5"/><path d="M7.5 10h6"/><path d="M8 15.5h.01M12 15.5h.01" stroke-width="2.6"/><path d="M17.8 3.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 kds:'<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M6.5 8.5h7M6.5 12h4.5"/><path d="m15.5 12.8 1.8 1.8 3.2-3.6"/><path d="M9 20.5h6M12 17v3.5"/>',
 kiosk:'<rect x="6" y="3.5" width="12" height="13" rx="2"/><path d="M9 7.5h6M9 11h6"/><path d="M12 16.5V20M8.5 20.5h7"/>',
 queue:'<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M13.5 6v2M13.5 11v2M13.5 16v2"/>',
 dianbao:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 6h3M9.8 11h4.4M9.8 14.5h4.4"/><path d="M3.5 8.5a6 6 0 0 1 2-3.2M20.5 8.5a6 6 0 0 0-2-3.2"/>',
 callerid:'<path d="M5.5 4h4l1.5 4.5L8.8 10a12 12 0 0 0 5.2 5.2l1.5-2.2L20 14.5v4a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 6.2 2 2 0 0 1 5.5 4z"/>',
 robot:'<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 8V4.5"/><circle cx="12" cy="4" r="1.2"/><circle cx="9.3" cy="12.5" r="1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.5" r="1" fill="currentColor" stroke="none"/><path d="M9.5 15.8h5M3.5 12.5v3M20.5 12.5v3"/>',
 lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15" r="1.4"/><path d="M12 16.4v1.6"/>',
 sensor:'<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><circle cx="12" cy="17.5" r="1.6"/><path d="M12 15.9V8"/>',
 monitor:'<rect x="3" y="7" width="13" height="10" rx="2.5"/><path d="m16 10.5 5-2.8v8.6l-5-2.8"/><circle cx="9.5" cy="12" r="2.4"/>',
 camera:'<rect x="3" y="7" width="13" height="10" rx="2.5"/><path d="m16 10.5 5-2.8v8.6l-5-2.8"/><circle cx="9.5" cy="12" r="2.4"/>',
 paybox:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M10.5 7h3"/><circle cx="12" cy="12.5" r="2.6"/><path d="M10.8 17.5h2.4"/>',
 miniapp:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 5.5h3M9.8 10h4.4M9.8 13.5h2.8"/><circle cx="12" cy="18.2" r=".9" fill="currentColor" stroke="none"/>',
 store:'<path d="M4.5 9.5 5.8 5h12.4l1.3 4.5"/><path d="M4.5 9.5a2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 4.6 0 2.6 2.6 0 0 0 5.2 0"/><path d="M6.2 12.4V20h11.6v-7.6"/><path d="M10 20v-4.6h4V20"/>',
 system:'<path d="M4.5 7.5H14M18.5 7.5h1M4.5 12h3M11.5 12h8M4.5 16.5h10.5M19.5 16.5h0"/><circle cx="16.2" cy="7.5" r="2"/><circle cx="9.3" cy="12" r="2"/><circle cx="17.2" cy="16.5" r="2"/>',
 reserve:'<rect x="4" y="6" width="16" height="14" rx="2.5"/><path d="M4 10.5h16M8.2 4v4M15.8 4v4"/>',
 boss:'<path d="M11.5 4.5 13.2 9.8 18.5 11.5 13.2 13.2 11.5 18.5 9.8 13.2 4.5 11.5 9.8 9.8z"/><path d="M18.8 16.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
 smart:'<path d="M11.5 4.5 13.2 9.8 18.5 11.5 13.2 13.2 11.5 18.5 9.8 13.2 4.5 11.5 9.8 9.8z"/><path d="M18.8 16.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
 waiter:'<path d="M3.5 10.5a13 13 0 0 1 17 0M6.2 14a8.6 8.6 0 0 1 11.6 0M9 17.4a4.4 4.4 0 0 1 6 0"/><circle cx="12" cy="20" r="1.15" fill="currentColor" stroke="none"/>',
 group:'<path d="M4 21V8l5-3v16"/><path d="M9 21V11l6-3v13"/><path d="M15 21V13l5-2v10"/><path d="M2.5 21h19"/><path d="M6.5 9h.01M6.5 13h.01M12 12h.01M12 16h.01M17.5 15h.01" stroke-width="2.4"/>',
 apply:'<rect x="6" y="4" width="12" height="17" rx="2.5"/><path d="M9.5 4.5a2.5 2.5 0 0 1 5 0"/><path d="M9.5 10.5h5M9.5 14h3.2"/><path d="m14.6 17.6 1.6 1.6 2.8-3"/>',
 tools:'<path d="M14.7 6.3a4.2 4.2 0 0 0-5.6 5L4 16.4V20h3.6l5.1-5.1a4.2 4.2 0 0 0 5-5.6l-2.9 2.9-2.4-.7-.7-2.4 3-2.8z"/>',
 receipt:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3"/>',
 calc:'<rect x="6" y="3.5" width="12" height="17" rx="2.5"/><path d="M9 7.5h6"/><path d="M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01" stroke-width="2.6"/>',
 shot:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.6"/>',
 remote:'<rect x="3.5" y="5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 17v3.5"/><path d="M8.5 11.2a5 5 0 0 1 7 0M10.4 13.6a2.4 2.4 0 0 1 3.2 0"/><circle cx="12" cy="15.4" r=".9" fill="currentColor" stroke="none"/>',
 ime:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M6.5 13.5h.01M17 13.5h.01" stroke-width="2.4"/><path d="M9.5 13.8h5"/>',
 zip:'<path d="M12 3.5v13M7.5 12 12 16.5 16.5 12"/><path d="M4.5 20.5h15"/>',
 ip:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7.5" rx="2"/><path d="M7 13h10v7H7z"/><circle cx="17.2" cy="11.7" r=".9" fill="currentColor" stroke="none"/>',
 chrome:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/><path d="M12 8.4h7.6M8.9 14.2 5.2 19M15.1 14.2 11.4 20.3"/>',
 music:'<path d="M9.5 18.5V6l10-2v12.5"/><circle cx="6.8" cy="18.5" r="2.7"/><circle cx="16.8" cy="16.5" r="2.7"/>',
 wechat:'<path d="M8.8 5.5C5.6 5.5 3 7.8 3 10.7c0 1.6.9 3.1 2.3 4L4.6 17l2.6-1.3c.5.2 1 .2 1.6.2"/><path d="M21 14.6c0-2.7-2.5-4.9-5.5-4.9S10 11.9 10 14.6s2.5 4.9 5.5 4.9c.5 0 1-.1 1.5-.2l2.4 1.2-.7-2.1c1.4-.8 2.3-2.2 2.3-3.8z"/><path d="M13.4 13.4h.01M17.6 13.4h.01" stroke-width="2.5"/>',
 driver:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>',
 net:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>',
 qrgen:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M13.5 13.5h3v3h-3zM20 16.5v3.5h-3.5M13.5 20h.01" stroke-width="2"/>',
 barcode:'<path d="M5 5v14M8.2 5v14M11 5v14M13 5v14M16.4 5v14M19 5v14" stroke-width="1.9"/>',
 note:'<path d="M6 3.5h9L19.5 8v12.5h-13.5z"/><path d="M14.5 3.5V8.5h5M9 12.5h6M9 16h4.5"/>',
 links:'<path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 1 0-6.4-6.4l-1.5 1.5"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 1 0 6.4 6.4l1.5-1.5"/>',
 sysinfo:'<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/><path d="M12 8v4.2M12 14.8h.01" stroke-width="2.2"/>',
 cache:'<path d="M4.5 6.5h15M9.5 6V4h5v2M6.5 6.5l1 13h9l1-13"/><path d="M10 10.5v5.5M14 10.5v5.5"/>',
 logexp:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8h5M9.5 11.5h5"/><path d="M12 17.5v-4M10.2 15.3 12 13.5l1.8 1.8"/>',
 weather:'<circle cx="8" cy="8" r="3.2"/><path d="M8 2.5v1.6M2.5 8h1.6M4.1 4.1l1.2 1.2M11.9 4.1l-1.2 1.2"/><path d="M10.5 20.5h7.2a3.6 3.6 0 0 0 .6-7.1 5 5 0 0 0-9.6 1.2 3.3 3.3 0 0 0 1.8 5.9z"/>',
 bakery:'<path d="M4 21h16M5 21v-6.5A2.5 2.5 0 0 1 7.5 12h9A2.5 2.5 0 0 1 19 14.5V21"/><path d="M5 16.5c1.8 1.6 3.4 1.6 5 0s3.2-1.6 5 0 2.6 1.4 4 .4"/><path d="M12 12V8.5"/><circle cx="12" cy="6" r="1.6"/>',
 security:'<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4.5"/>',
 chat:'<path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.6"/>',
 supply:'<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
 delivery:'<path d="M3 17h4l2-6h6l3 4h3"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M9 6h5l2 5"/>',
 service:'<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="2"/><rect x="17" y="13" width="4" height="6" rx="2"/><path d="M19 19a3 3 0 0 1-3 3h-3"/>',
 people:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2a5 5 0 0 1 5 4.8"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[k]||ICONS.home)+'</svg>'}
var NAV=[["home","首页","🏠",""],["boss","老板AI管家","✨",""],["biz","营业","🍽️","F2"],["fast","快餐","🍔",""],["bills","账单查询","🧾",""],
 ["holds","挂单","📌",""],["call","等位","📣","F5"],["delivery","外卖","🛵",""],["reports","报表","📊",""],["finance","财务","💰",""],
 ["marketing","营销活动","🎁",""],["members","会员","👥","F7"],["stock","库存","📦",""],
 ["printers","打印","🖨️",""],["devices","设备","🔌",""],["monitor","网络监控","📹",""],["group","集团管理","🏢",""],["chat","通讯中心","💬",""],["security","安全防护","🛡️",""],["apply","申请开通","📝",""],["store","店面设置","🏪",""],["miniapp","小程序","📱",""],["system","系统设置","⚙️",""],["reserve","预订","📅","F6"],["bakery","烘焙","🎂",""],["smart","智能中心","🤖",""],["service","客服","🎧",""],["tools","工具","🧰","F9"]];
/* ---------- 业态术语：按版本自动改叫法，切回餐饮版自动恢复 ----------
   零售=商品/临时商品/赠送/退货；奶茶=饮品；酒吧=酒水；烧烤做法=烤法；
   中餐/快餐/火锅/正餐+快餐用菜品原叫法。版本选择区 data-no-term 豁免，
   选项名（快餐等）保持原样才能切换。 */
function bizModeName(){try{return (S&&S.store&&S.store.mode)||""}catch(e){return ""}}
function isRetailMode(){return bizModeName()==="零售"}
function retailHide(){return isRetailMode()?' style="display:none"':""}
function fastLabel(){var m=bizModeName();
 return (m==="零售"||m==="奶茶"||m==="咖啡")?m:(m==="烘焙"?"烘焙收银":"快餐")}
var MODE_TERMS={
 "快餐":[["退菜","退单"],["上菜","出餐"]],
 "零售":[["临时菜","临时商品"],["预点菜","预订商品"],["菜品","商品"],["菜名","商品名"],
  ["特价菜","特价商品"],["点菜","选购"],["加菜","加购"],["赠菜","赠送"],["退菜","退货"],
  ["搜菜","搜商品"],["上菜","出货"],["道菜","件商品"],["里的菜就是","里的商品就是"],
  ["你的菜和","你的商品和"],["没有的菜","没有的商品"],["口味、做法、图片","口味、图片"],
  ["统一菜单","统一商品"],["演示菜单","演示商品目录"],["点餐","选购"],["用餐中","选购中"],
  ["快餐取餐","零售取货"],["取餐号","取货号"],["取餐","取货"],["快餐","零售"],
  ["堂食桌台","零售"],["堂食","零售"],["后厨","仓库"],["桌码","柜台码"],["桌台","柜台"],
  ["服务员","店员"],["沽清","售罄"],["做法","规格"]],
 "奶茶":[["临时菜","临时饮品"],["预点菜","预订饮品"],["菜品","饮品"],["菜名","饮品名"],
  ["特价菜","特价饮品"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜饮品"],["上菜","出杯"],["道菜","杯饮品"],["里的菜就是","里的饮品就是"],
  ["你的菜和","你的饮品和"],["没有的菜","没有的饮品"],["口味、做法、图片","口味、图片"],
  ["点餐","点单"],["快餐取餐","奶茶取茶"],["取餐号","取茶号"],["取餐","取茶"],
  ["快餐","奶茶"],["后厨","吧台"],["沽清","售罄"],["口味","甜度冰量"],["做法","杯型"]],
 "咖啡":[["临时菜","临时饮品"],["预点菜","预订饮品"],["菜品","饮品"],["菜名","饮品名"],
  ["特价菜","特价饮品"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜饮品"],["上菜","出杯"],["道菜","杯饮品"],["点餐","点单"],
  ["快餐取餐","咖啡取咖"],["取餐号","取咖号"],["取餐","取咖"],
  ["快餐","咖啡"],["后厨","吧台"],["沽清","售罄"],["口味","糖度温度"],["做法","杯型做法"]],
 "酒吧":[["临时菜","临时酒水"],["预点菜","预订酒水"],["菜品","酒水"],["菜名","酒水名"],
  ["特价菜","特价酒水"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜酒水"],["上菜","上酒"],["道菜","瓶酒水"],["里的菜就是","里的酒水就是"],
  ["你的菜和","你的酒水和"],["没有的菜","没有的酒水"],["点餐","点单"],
  ["后厨","吧台"],["沽清","售罄"],["口味","喝法"],["做法","存酒"]],
 "烧烤":[["做法","烤法"]],
 "烘焙":[["临时菜","临时产品"],["菜品","产品"],["菜名","产品名"],["点菜","选购"],
  ["加菜","加购"],["赠菜","赠送"],["退菜","退货"],["搜菜","搜产品"],
  ["上菜","出炉"],["做法","规格"],["后厨","烘焙间"],["口味","甜度"],
  ["快餐","烘焙收银"],["取餐号","取货号"],["取餐","取货"]]};
var MODE_UNIT={"零售":"件","奶茶":"杯","咖啡":"杯","酒吧":"瓶"};
function modeTerms(){return MODE_TERMS[bizModeName()]||null}
function retailText(t){var terms=modeTerms();
 if(!terms||typeof t!=="string")return t;
 terms.forEach(function(x){if(t.indexOf(x[0])>=0)t=t.split(x[0]).join(x[1])});
 var unit=MODE_UNIT[bizModeName()];
 if(unit)t=t.replace(/(\d)\s*道(?=$|[：:，,、）)\s])/g,"$1 "+unit);
 return t}
function retailQueryAlt(q){var terms=modeTerms();if(!terms)return q;
 var rev=terms.slice().sort(function(a,b){return b[1].length-a[1].length});
 rev.forEach(function(x){if(q.indexOf(x[1])>=0)q=q.split(x[1]).join(x[0])});
 return q}
var TERM_RE=/菜|道|快餐|做法|口味|取餐|点餐|堂食|后厨|桌台|桌码|服务员|沽清|用餐|菜单/;
function __fsc106316(__fsL106315){
__fsL106315.root=__fsL106315.root||document.body;
if(!__fsL106315.root||!__fsL106315.root.querySelectorAll)return {__r:1,v:undefined};
__fsL106315.terms=(modeTerms());
}
function __fsc106317(__fsL106315){
if(__fsL106315.terms){
  __fsL106315.walker=(document.createTreeWalker(__fsL106315.root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
   var par=n.parentNode;if(!par)return NodeFilter.FILTER_REJECT;
   var tag=par.nodeName;
   if(tag==="SCRIPT"||tag==="STYLE"||tag==="TEXTAREA")return NodeFilter.FILTER_REJECT;
   if(tag==="OPTION"&&!par.hasAttribute("value"))return NodeFilter.FILTER_REJECT;
   if(par.closest&&par.closest("[data-no-term]"))return NodeFilter.FILTER_REJECT;
   return TERM_RE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}}));
  __fsL106315.nodes=([]);while(__fsL106315.walker.nextNode())__fsL106315.nodes.push(__fsL106315.walker.currentNode);
  __fsL106315.nodes.forEach(function(n){var v=retailText(n.nodeValue);
   if(v!==n.nodeValue)n.nodeValue=v})}
}
function __fsc106318(__fsL106315){
Array.prototype.forEach.call(
  __fsL106315.root.querySelectorAll("[placeholder],[title],[aria-label],[alt]"),function(el){
   if(el.closest&&el.closest("[data-no-term]"))return;
   ["placeholder","title","aria-label","alt"].forEach(function(attr){
    var cur=el.getAttribute(attr);if(cur==null)return;
    var key="termOrig"+attr.replace(/-([a-z])/g,function(m,c){return c.toUpperCase()});
    if(el.dataset[key]==null){if(!TERM_RE.test(cur))return;el.dataset[key]=cur}
    var want=__fsL106315.terms?retailText(el.dataset[key]):el.dataset[key];
    if(cur!==want)el.setAttribute(attr,want)})})
}
function applyRetailTerms(root){var __fsL106315={__this:this,__args:arguments};__fsL106315.root=root;var __hs=[__fsc106316,__fsc106317,__fsc106318];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106315);if(__o&&__o.__r)return __o.v}}
var _termQueued=false;
function queueRetailTerms(){if(_termQueued||!modeTerms())return;_termQueued=true;
 setTimeout(function(){_termQueued=false;applyRetailTerms(document.body)},0)}
if(window.MutationObserver&&document.body){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++){
   var t=muts[i].target;
   if(t&&t.id!=="clock"&&!(t.closest&&t.closest("#clock"))){
    queueRetailTerms();return}}}).observe(document.body,{childList:true,subtree:true})}
function toast(msg){var t=$("#toast");
 /* 写失败时界面不报成功: 保存没落盘, 成功类提示改成未保存警告 */
 if(window._saveFailed&&/成功|已保存|保存完成|备份完成|恢复完成|导入成功/.test(String(msg||""))
  &&!/未保存|没保存|失败/.test(String(msg||"")))
  msg="⚠数据未保存成功："+msg+"（先按顶部横幅处理保存）";
 t.textContent=(typeof translateText==="function"&&typeof S!=="undefined"&&S&&S.uiLang&&S.uiLang!=="zh")
  ?translateText(retailText(msg),S.uiLang):retailText(msg);t.style.display="block";
 clearTimeout(t._h);t._h=setTimeout(function(){t.style.display="none"},2600);
 try{var m=String(msg||"");
  if(/失败|错误|不够|不见了|没找到|不能|没开|未开|填客人|先填|请填|要填/.test(m))
   window._catSurpriseUntil=Date.now()+2600;
  else if(/成功|完成|到账|已保存|已切换|已打扮|已去掉|已选|已开|已关|好了/.test(m))
   window._catHappyUntil=Date.now()+2600;
  if(typeof applyCat==="function")applyCat()}catch(e){}}
/* 钱类硬伤: 负数/零/极大值输入全拦截。合法负数字段(增减调整/盘点差异/min<0)
   放行; 零只拦 min>0 与储值额等必须>0的字段(赠送额/库存等0是合法值)。
   失焦(change)拦截并清空+提示, 保存类按钮点击再扫一遍同容器可见数字框,
   防绕过失焦直接保存落账。极大值上限: 一般1千万/积分1亿/套餐额10万。 */
function numGuardAllowNeg(el){
 var id=el.id||"";
 if(el.min!==""&&el.min!=null&&parseFloat(el.min)<0)return true;
 return id==="ba-amt"||id==="pa-pts"||/(^|[-_])(diff|delta)([-_]|$)/.test(id)}
function numGuardCap(el){
 var id=el.id||"";
 if(/^pk-(amt|gift)-/.test(id))return 100000;
 if(/^pk-points-/.test(id))return 1000000;
 if(/points|pts|积分/.test(id))return 100000000;
 return 10000000}
function numGuardZeroBad(el){
 if(/^pk-amt-/.test(el.id||""))return true;
 return el.min!==""&&el.min!=null&&parseFloat(el.min)>0}
function __fsc106320(__fsL106319){
if(!__fsL106319.el||__fsL106319.el.type!=="number"||__fsL106319.el.disabled||__fsL106319.el.readOnly)return {__r:1,v:("")};
if(__fsL106319.el.dataset&&__fsL106319.el.dataset.numInvalid)return {__r:1,v:("刚才填的数字不对，先改对再保存")};
if(__fsL106319.el.value===""||__fsL106319.el.value==null)
  return {__r:1,v:(numGuardZeroBad(__fsL106319.el)?"这一项要填大于0的数字":"")};
__fsL106319.v=(parseFloat(__fsL106319.el.value));
if(!isFinite(__fsL106319.v))return {__r:1,v:("数字填得不对")};
__fsL106319.cap=(numGuardCap(__fsL106319.el));
if(__fsL106319.el.max!==""&&__fsL106319.el.max!=null&&isFinite(parseFloat(__fsL106319.el.max)))
  __fsL106319.cap=Math.min(__fsL106319.cap,parseFloat(__fsL106319.el.max));
}
function __fsc106321(__fsL106319){
if(__fsL106319.v>__fsL106319.cap)return {__r:1,v:("数字太大了（最多 "+__fsL106319.cap+"），检查是不是多填了0")};
if(__fsL106319.v<0&&!numGuardAllowNeg(__fsL106319.el))return {__r:1,v:("不能填负数")};
if(__fsL106319.v<0&&__fsL106319.v<-__fsL106319.cap)return {__r:1,v:("数字太大了，检查是不是多填了0")};
if(__fsL106319.v===0&&numGuardZeroBad(__fsL106319.el))return {__r:1,v:("这一项要大于0，不能填0")};
if(__fsL106319.el.min!==""&&__fsL106319.el.min!=null&&__fsL106319.v<parseFloat(__fsL106319.el.min))
  return {__r:1,v:("不能小于 "+__fsL106319.el.min)};
return {__r:1,v:("")};
}
function numGuardBad(el){var __fsL106319={__this:this,__args:arguments};__fsL106319.el=el;var __hs=[__fsc106320,__fsc106321];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106319);if(__o&&__o.__r)return __o.v}}
document.addEventListener("input",function(e){
 var el=e.target;
 if(el&&el.type==="number"&&el.dataset)delete el.dataset.numInvalid},true);
document.addEventListener("change",function(e){
 var el=e.target;
 if(!el||el.type!=="number")return;
 var bad=numGuardBad(el);
 if(bad){el.value="";if(el.dataset)el.dataset.numInvalid="1";
  e.stopPropagation();
  try{toast(bad+"，已清空没保存")}catch(_e){}}},true);
function __fsc106323(__fsL106322){
__fsL106322.btn=(__fsL106322.e.target&&__fsL106322.e.target.closest?__fsL106322.e.target.closest("button"):null);
if(!__fsL106322.btn)return {__r:1,v:undefined};
__fsL106322.act=(__fsL106322.btn.getAttribute("data-act")||"");
if(!/(save|confirm|submit|-do$|add|create)/.test(__fsL106322.act)
  &&!/保存|确认|提交/.test(__fsL106322.btn.textContent||""))return {__r:1,v:undefined};
if(/(close|cancel|go|back|del|toggle)/.test(__fsL106322.act))return {__r:1,v:undefined};
__fsL106322.scope=(__fsL106322.btn.closest("#modalBox")||document.querySelector("#view")||document);
__fsL106322.inps=(__fsL106322.scope.querySelectorAll('input[type="number"]'));
}
function __fsc106324(__fsL106322){
for(__fsL106322.i=(0);__fsL106322.i<__fsL106322.inps.length;__fsL106322.i++){__fsL106322.el=(__fsL106322.inps[__fsL106322.i]);
  if(!__fsL106322.el.getClientRects||!__fsL106322.el.getClientRects().length)continue;
  __fsL106322.bad=(numGuardBad(__fsL106322.el));
  if(__fsL106322.bad){__fsL106322.e.preventDefault();__fsL106322.e.stopPropagation();
   try{toast(__fsL106322.bad+"，先改对再保存")}catch(_e){}
   try{__fsL106322.el.focus();__fsL106322.el.select()}catch(_e){}
   return {__r:1,v:undefined};}}
}
document.addEventListener("click",function (e){var __fsL106322={__this:this,__args:arguments};__fsL106322.e=e;var __hs=[__fsc106323,__fsc106324];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106322);if(__o&&__o.__r)return __o.v}},true);
/* safeQr 已前移至 01-core-state.js(拆分提升) */
function safeLink(v){return /^https?:\/\//i.test(v||"")?v:""}
function logScrub(v){return String(v==null?"":v)
 .replace(/1[3-9]\d{9}/g,function(m){return m.slice(0,3)+"****"+m.slice(7)})
 .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi,"$1***")
 .replace(/\bsecret[-_\w]*/gi,"***").replace(/\b[0-9a-f]{40,}\b/gi,"***")}
function log(act,detail){if(!Array.isArray(S.logs))S.logs=[];
 S.logs.unshift({id:uid("log"),t:new Date().toLocaleString("zh-CN",{hour12:false}),act:logScrub(act),detail:logScrub(detail||"")});
 /* 主表留最新500(与清理上限一致), 更旧归档不删, 追查可查全量(审计53) */
 if(typeof archiveOverflow==="function")archiveOverflow("logs","logsArchive",500)}
function tableById(id){return S.tables.filter(function(t){return t.id===id})[0]}
/* split-gpt: dishById 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function isGiftItem(i){return !!i&&(i.gift===true||i.status==="gift")}
function orderTotal(order){return order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+i.price*i.qty},0)}
function showModal(html,wide,cls){/* 圆X与自带返回/关闭重复,全系统去掉;没自带出口的弹窗补←返回,不用圆X */if(!window._mustChangePass&&html.indexOf('data-act="close"')<0&&html.indexOf("← 返回")<0&&html.indexOf(">返回<")<0&&html.indexOf(">关闭<")<0)html='<div class="row" style="margin-bottom:12px"><button class="btn" data-act="go-back" style="font-weight:800">← 返回</button></div>'+html;var b=$("#modalBox");b.className="modal"+(wide?" wide":"")+(cls?" "+cls:"");b.innerHTML=html;b.scrollTop=0;applyRetailTerms(b);try{applyUiLang()}catch(e){}$("#mask").classList.add("show");try{renderQrs()}catch(e){}try{requestAnimationFrame(fitTableCards)}catch(e){}}
function __fsc106326(__fsL106325){
if(window._mustChangePass){toast("先改默认密码，改完才能关");return {__r:1,v:undefined};}
if(typeof coJoinReturn!=="undefined"&&coJoinReturn
  &&document.getElementById("mb-name")
  &&typeof coJoinRestore==="function"){coJoinRestore("");return {__r:1,v:undefined};}
}
function __fsc106327(__fsL106325){
if(typeof co!=="undefined"&&co&&!co._done&&document.getElementById("co-pay-panel")
  &&(co._payBusy||co._payOrder||co._payVerified)){
  try{toast("真支付处理中，先查付款状态或取消支付，不能直接关窗，避免已付未记账")}catch(e){}
  return {__r:1,v:undefined};}
try{if(typeof payStopPoll==="function")payStopPoll()}catch(e){}
}
function __fsc106328(__fsL106325){
try{if(typeof cxEndCall==="function"&&window._cxInCall)cxEndCall()}catch(e){}
try{voiceStop()}catch(e){}
try{callScanStop()}catch(e){}
try{couponScanStop()}catch(e){}
try{cardScanStop()}catch(e){}
$("#mask").classList.remove("show");
$("#modalBox").innerHTML=""
}
function closeModal(){var __fsL106325={__this:this,__args:arguments};var __hs=[__fsc106326,__fsc106327,__fsc106328];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106325);if(__o&&__o.__r)return __o.v}}
$("#mask").addEventListener("click",function(e){if(e.target===this)closeModal()});
var _chipAt=0;
