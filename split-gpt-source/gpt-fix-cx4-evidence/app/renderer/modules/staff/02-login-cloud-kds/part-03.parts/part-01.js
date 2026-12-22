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
