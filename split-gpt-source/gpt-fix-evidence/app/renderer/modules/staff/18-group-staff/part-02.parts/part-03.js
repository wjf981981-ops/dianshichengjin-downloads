function __fsc106591(__fsL106473){
if(__fsL106473.__up.o.v==="on"){var __fso106532=__fsc106531(__fsL106473);if(__fso106532&&(__fso106532.__r||__fso106532.__b||__fso106532.__c))return __fso106532;}else{var __fso106590=__fsc106589(__fsL106473);if(__fso106590&&(__fso106590.__r||__fso106590.__b||__fso106590.__c))return __fso106590;}
}
function __fsc106593(__fsL106473){
if(__fsL106473.__up.o.v==="warn")__fsL106473.d.warn=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="maxqty")__fsL106473.d.maxQty=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="warehouse")__fsL106473.d.warehouse=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="supplier")__fsL106473.d.supplier=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="unit")__fsL106473.d.unit=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="cost-pct")__fsL106473.d.cost=__fsL106473.__up.pct(__fsL106473.d.cost,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="location")__fsL106473.d.location=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="delete"){
    if((__fsL106473.d.qty||0)>0)__fsL106473.ok=false;else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106595(__fsL106473){
if(__fsL106473.__up.o.v==="terms")__fsL106473.d.terms=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="cats")__fsL106473.d.cats=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="delete"){
    __fsL106473.used=((S.inventory||[]).some(function(i){return i.supplier===__fsL106473.d.name}));
    __fsL106473.pend=((S.purchaseOrders||[]).some(function(p){
     return p.supplier===__fsL106473.d.name&&(p.status==="待到货"||p.status==="部分到货")}));
    if(__fsL106473.used||__fsL106473.pend)__fsL106473.ok=false;else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106597(__fsL106473){
if(__fsL106473.__up.o.v==="on")__fsL106473.d.on=true;
   else if(__fsL106473.__up.o.v==="off")__fsL106473.d.on=false;
   else if(__fsL106473.__up.o.v==="paper")__fsL106473.d.paper=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="interface")__fsL106473.d.interface=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="kind"){__fsL106473.d.kind=__fsL106473.__up.val;__fsL106473.d.cat=__fsL106473.__up.val}
   else if(__fsL106473.__up.o.v==="areas")__fsL106473.d.areas=__fsL106473.__up.val?[__fsL106473.__up.val]:[];
   else if(__fsL106473.__up.o.v==="fault"){__fsL106473.d.fault=__fsL106473.__up.val;__fsL106473.d.on=__fsL106473.__up.val!=="离线"}
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106599(__fsL106473){
__fsL106473.dv=(ensureDevices());
if(__fsL106473.d==="scale")__fsL106473.ok=false;
   else if(__fsL106473.__up.o.v==="on"){if(!__fsL106473.dv[__fsL106473.d])__fsL106473.ok=false;else __fsL106473.dv[__fsL106473.d].on=true}
   else if(__fsL106473.__up.o.v==="off"){if(!__fsL106473.dv[__fsL106473.d])__fsL106473.ok=false;else __fsL106473.dv[__fsL106473.d].on=false}
   else if(__fsL106473.__up.o.v==="iface"){
    if(!__fsL106473.dv[__fsL106473.d]||(DEV_IFACES[__fsL106473.d]||[]).indexOf(__fsL106473.__up.val)<0)__fsL106473.ok=false;
    else __fsL106473.dv[__fsL106473.d].iface=__fsL106473.__up.val}
}
function __fsc106601(__fsL106473){
__fsL106473.d.store=__fsL106473.__up.val;
}
function __fsc106603(__fsL106473){
__fsL106473.d.dept=__fsL106473.__up.val;
}
function __fsc106605(__fsL106473){
__fsL106473.d.title=__fsL106473.__up.val;
}
function __fsc106607(__fsL106473){
__fsL106473.d.roleId=__fsL106473.__up.val;
}
function __fsc106609(__fsL106473){
if(__fsL106473.d.id==="me")__fsL106473.ok=false;else __fsL106473.d.admin=true
}
function __fsc106611(__fsL106473){
if(__fsL106473.__up.o.v==="admin-off"){if(__fsL106473.d.id==="me")__fsL106473.ok=false;else __fsL106473.d.admin=false}
   else if(__fsL106473.__up.o.v==="discMin"){if(__fsL106473.__up.val<1||__fsL106473.__up.val>100)__fsL106473.ok=false;else __fsL106473.d.discMin=__fsL106473.__up.val}
   else if(__fsL106473.__up.o.v==="discAmt"){if(__fsL106473.__up.val<0)__fsL106473.ok=false;else __fsL106473.d.discAmt=__fsL106473.__up.val}
   else if(__fsL106473.__up.o.v==="roundAmt"){if(__fsL106473.__up.val<0)__fsL106473.ok=false;else __fsL106473.d.roundAmt=__fsL106473.__up.val}
   else if(__fsL106473.__up.o.v==="delete"){
    if(__fsL106473.d.id==="me")__fsL106473.ok=false;else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106613(__fsL106473){
if(__fsL106473.__up.o.v==="admin-on"){var __fso106610=__fsc106609(__fsL106473);if(__fso106610&&(__fso106610.__r||__fso106610.__b||__fso106610.__c))return __fso106610;}else{var __fso106612=__fsc106611(__fsL106473);if(__fso106612&&(__fso106612.__r||__fso106612.__b||__fso106612.__c))return __fso106612;}
}
function __fsc106615(__fsL106473){
if(__fsL106473.__up.o.v==="role"){var __fso106608=__fsc106607(__fsL106473);if(__fso106608&&(__fso106608.__r||__fso106608.__b||__fso106608.__c))return __fso106608;}else{var __fso106614=__fsc106613(__fsL106473);if(__fso106614&&(__fso106614.__r||__fso106614.__b||__fso106614.__c))return __fso106614;}
}
function __fsc106617(__fsL106473){
if(__fsL106473.__up.o.v==="title"){var __fso106606=__fsc106605(__fsL106473);if(__fso106606&&(__fso106606.__r||__fso106606.__b||__fso106606.__c))return __fso106606;}else{var __fso106616=__fsc106615(__fsL106473);if(__fso106616&&(__fso106616.__r||__fso106616.__b||__fso106616.__c))return __fso106616;}
}
function __fsc106619(__fsL106473){
if(__fsL106473.__up.o.v==="dept"){var __fso106604=__fsc106603(__fsL106473);if(__fso106604&&(__fso106604.__r||__fso106604.__b||__fso106604.__c))return __fso106604;}else{var __fso106618=__fsc106617(__fsL106473);if(__fso106618&&(__fso106618.__r||__fso106618.__b||__fso106618.__c))return __fso106618;}
}
function __fsc106621(__fsL106473){
if(__fsL106473.__up.o.v==="store"){var __fso106602=__fsc106601(__fsL106473);if(__fso106602&&(__fso106602.__r||__fso106602.__b||__fso106602.__c))return __fso106602;}else{var __fso106620=__fsc106619(__fsL106473);if(__fso106620&&(__fso106620.__r||__fso106620.__b||__fso106620.__c))return __fso106620;}
}
function __fsc106623(__fsL106473){
if(__fsL106473.__up.o.v==="mod-on"||__fsL106473.__up.o.v==="op-on")__fsL106473.d.perms[__fsL106473.__up.val]=true;
   else if(__fsL106473.__up.o.v==="mod-off"||__fsL106473.__up.o.v==="op-off")__fsL106473.d.perms[__fsL106473.__up.val]=false;
   else if(__fsL106473.__up.o.v==="delete"){
    if(__fsL106473.d.builtin)__fsL106473.ok=false;else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106625(__fsL106473){
if(__fsL106473.__up.o.v==="on"){if(__fsL106473.d.id===S.currentStoreId)__fsL106473.ok=false;
    else if(typeof openStoreAcct==="function")openStoreAcct(__fsL106473.d);else __fsL106473.d.status="active"}
   else if(__fsL106473.__up.o.v==="off"){if(__fsL106473.d.id===S.currentStoreId)__fsL106473.ok=false;
    else if(typeof closeStoreAcct==="function")closeStoreAcct(__fsL106473.d);else __fsL106473.d.status="disabled"}
   else if(__fsL106473.__up.o.v==="expire")__fsL106473.d.expire=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="remove"){if(__fsL106473.d.id===S.currentStoreId)__fsL106473.ok=false;else __fsL106473.d.groupId=""}
}
function __fsc106627(__fsL106473){
if(__fsL106473.__up.kind==="reserve"){
   if(__fsL106473.__up.o.v==="status")__fsL106473.d.status=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="sales")__fsL106473.d.sales=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="delete"){
    if(__fsL106473.d.status!=="已取消"&&__fsL106473.d.status!=="爽约")__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d.id)}}
}
function __fsc106629(__fsL106473){
if(__fsL106473.__up.kind==="storeacct"){var __fso106626=__fsc106625(__fsL106473);if(__fso106626&&(__fso106626.__r||__fso106626.__b||__fso106626.__c))return __fso106626;}else{var __fso106628=__fsc106627(__fsL106473);if(__fso106628&&(__fso106628.__r||__fso106628.__b||__fso106628.__c))return __fso106628;}
}
function __fsc106631(__fsL106473){
if(__fsL106473.__up.kind==="role"){var __fso106624=__fsc106623(__fsL106473);if(__fso106624&&(__fso106624.__r||__fso106624.__b||__fso106624.__c))return __fso106624;}else{var __fso106630=__fsc106629(__fsL106473);if(__fso106630&&(__fso106630.__r||__fso106630.__b||__fso106630.__c))return __fso106630;}
}
function __fsc106633(__fsL106473){
if(__fsL106473.__up.kind==="people"){var __fso106622=__fsc106621(__fsL106473);if(__fso106622&&(__fso106622.__r||__fso106622.__b||__fso106622.__c))return __fso106622;}else{var __fso106632=__fsc106631(__fsL106473);if(__fso106632&&(__fso106632.__r||__fso106632.__b||__fso106632.__c))return __fso106632;}
}
function __fsc106635(__fsL106473){
if(__fsL106473.__up.kind==="device"){var __fso106600=__fsc106599(__fsL106473);if(__fso106600&&(__fso106600.__r||__fso106600.__b||__fso106600.__c))return __fso106600;}else{var __fso106634=__fsc106633(__fsL106473);if(__fso106634&&(__fso106634.__r||__fso106634.__b||__fso106634.__c))return __fso106634;}
}
function __fsc106637(__fsL106473){
if(__fsL106473.__up.kind==="printer"){var __fso106598=__fsc106597(__fsL106473);if(__fso106598&&(__fso106598.__r||__fso106598.__b||__fso106598.__c))return __fso106598;}else{var __fso106636=__fsc106635(__fsL106473);if(__fso106636&&(__fso106636.__r||__fso106636.__b||__fso106636.__c))return __fso106636;}
}
function __fsc106639(__fsL106473){
if(__fsL106473.__up.kind==="supplier"){var __fso106596=__fsc106595(__fsL106473);if(__fso106596&&(__fso106596.__r||__fso106596.__b||__fso106596.__c))return __fso106596;}else{var __fso106638=__fsc106637(__fsL106473);if(__fso106638&&(__fso106638.__r||__fso106638.__b||__fso106638.__c))return __fso106638;}
}
function __fsc106641(__fsL106473){
if(__fsL106473.__up.kind==="stock"){var __fso106594=__fsc106593(__fsL106473);if(__fso106594&&(__fso106594.__r||__fso106594.__b||__fso106594.__c))return __fso106594;}else{var __fso106640=__fsc106639(__fsL106473);if(__fso106640&&(__fso106640.__r||__fso106640.__b||__fso106640.__c))return __fso106640;}
}
function __fsc106643(__fsL106473){
if(__fsL106473.__up.kind==="mpromo"||__fsL106473.__up.kind==="promo"||__fsL106473.__up.kind==="pack"||__fsL106473.__up.kind==="coupon"){var __fso106592=__fsc106591(__fsL106473);if(__fso106592&&(__fso106592.__r||__fso106592.__b||__fso106592.__c))return __fso106592;}else{var __fso106642=__fsc106641(__fsL106473);if(__fso106642&&(__fso106642.__r||__fso106642.__b||__fso106642.__c))return __fso106642;}
}
function __fsc106645(__fsL106473){
if(__fsL106473.__up.kind==="level"){var __fso106530=__fsc106529(__fsL106473);if(__fso106530&&(__fso106530.__r||__fso106530.__b||__fso106530.__c))return __fso106530;}else{var __fso106644=__fsc106643(__fsL106473);if(__fso106644&&(__fso106644.__r||__fso106644.__b||__fso106644.__c))return __fso106644;}
}
function __fsc106647(__fsL106473){
if(__fsL106473.__up.kind==="member"){var __fso106528=__fsc106527(__fsL106473);if(__fso106528&&(__fso106528.__r||__fso106528.__b||__fso106528.__c))return __fso106528;}else{var __fso106646=__fsc106645(__fsL106473);if(__fso106646&&(__fso106646.__r||__fso106646.__b||__fso106646.__c))return __fso106646;}
}
function __fsc106649(__fsL106473){
if(__fsL106473.__up.kind==="temp"){var __fso106514=__fsc106513(__fsL106473);if(__fso106514&&(__fso106514.__r||__fso106514.__b||__fso106514.__c))return __fso106514;}else{var __fso106648=__fsc106647(__fsL106473);if(__fso106648&&(__fso106648.__r||__fso106648.__b||__fso106648.__c))return __fso106648;}
}
function __fsc106651(__fsL106473){
if(__fsL106473.__up.kind==="market"){var __fso106512=__fsc106511(__fsL106473);if(__fso106512&&(__fso106512.__r||__fso106512.__b||__fso106512.__c))return __fso106512;}else{var __fso106650=__fsc106649(__fsL106473);if(__fso106650&&(__fso106650.__r||__fso106650.__b||__fso106650.__c))return __fso106650;}
}
function __fsc106653(__fsL106473){
if(__fsL106473.__up.kind==="type"){var __fso106510=__fsc106509(__fsL106473);if(__fso106510&&(__fso106510.__r||__fso106510.__b||__fso106510.__c))return __fso106510;}else{var __fso106652=__fsc106651(__fsL106473);if(__fso106652&&(__fso106652.__r||__fso106652.__b||__fso106652.__c))return __fso106652;}
}
function __fsc106655(__fsL106473){
if(__fsL106473.__up.kind==="area"){var __fso106508=__fsc106507(__fsL106473);if(__fso106508&&(__fso106508.__r||__fso106508.__b||__fso106508.__c))return __fso106508;}else{var __fso106654=__fsc106653(__fsL106473);if(__fso106654&&(__fso106654.__r||__fso106654.__b||__fso106654.__c))return __fso106654;}
}
function __fsc106657(__fsL106473){
if(__fsL106473.__up.kind==="table"){var __fso106506=__fsc106505(__fsL106473);if(__fso106506&&(__fso106506.__r||__fso106506.__b||__fso106506.__c))return __fso106506;}else{var __fso106656=__fsc106655(__fsL106473);if(__fso106656&&(__fso106656.__r||__fso106656.__b||__fso106656.__c))return __fso106656;}
}
function __fsc106659(__fsL106473){
if(__fsL106473.__up.kind==="cat"){var __fso106504=__fsc106503(__fsL106473);if(__fso106504&&(__fso106504.__r||__fso106504.__b||__fso106504.__c))return __fso106504;}else{var __fso106658=__fsc106657(__fsL106473);if(__fso106658&&(__fso106658.__r||__fso106658.__b||__fso106658.__c))return __fso106658;}
}
function __fsc106661(__fsL106473){
__fsL106473.d=(__fsL106473.x.obj);__fsL106473.ok=(true);
if(__fsL106473.__up.kind==="dish"){var __fso106502=__fsc106501(__fsL106473);if(__fso106502&&(__fso106502.__r||__fso106502.__b||__fso106502.__c))return __fso106502;}else{var __fso106660=__fsc106659(__fsL106473);if(__fso106660&&(__fso106660.__r||__fso106660.__b||__fso106660.__c))return __fso106660;}
if(__fsL106473.ok)__fsL106473.__up.done++;else __fsL106473.__up.skip++
}
function __fsd106476(Lup,__this,__args,x){var __fsL106473={__up:Lup,__this:__this,__args:__args};__fsL106473.x=x;var __hs=[__fsc106661];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106473);if(__o&&__o.__r)return __o.v}}
function __fsp106475(__fsL106473){return (function (x){return __fsd106476(__fsL106473,this,arguments,x)})}
function __fsc106662(__fsL106473){
S.dishes=S.dishes.filter(function(d){return __fsL106473.delIds.indexOf(d.id)<0});
}
function __fsc106664(__fsL106473){
S.cats=S.cats.filter(function(c){return __fsL106473.delIds.indexOf(c)<0});
S.comboCats=(S.comboCats||[]).filter(function(c){return __fsL106473.delIds.indexOf(c)<0})
}
function __fsc106666(__fsL106473){
S.tables=S.tables.filter(function(t){return __fsL106473.delIds.indexOf(t.id)<0});
}
function __fsc106668(__fsL106473){
S.areas=S.areas.filter(function(a){return __fsL106473.delIds.indexOf(a)<0});
(S.printers||[]).forEach(function(pr){
    pr.areas=(pr.areas||[]).filter(function(a){return __fsL106473.delIds.indexOf(a)<0})})
}
function __fsc106670(__fsL106473){
S.types=S.types.filter(function(t){return __fsL106473.delIds.indexOf(t.name)<0});
}
function __fsc106672(__fsL106473){
__fsL106473.pc=(ensurePriceCfg());
__fsL106473.pc.markets=__fsL106473.pc.markets.filter(function(m){return __fsL106473.delIds.indexOf(m.id)<0})
}
function __fsc106674(__fsL106473){
S.settings.tempPresets=tempPresets().filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
}
function __fsc106676(__fsL106473){
S.memberLevels=S.memberLevels.filter(function(l){return __fsL106473.delIds.indexOf(l.id)<0});
}
function __fsc106678(__fsL106473){
if(__fsL106473.kind==="mpromo"){S.memberPromos=S.memberPromos.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
   if(__fsL106473.delIds.indexOf(mpEditId)>=0)mpEditId=""}
  else if(__fsL106473.kind==="pack")S.rechargePacks=S.rechargePacks.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
  else if(__fsL106473.kind==="promo"){S.promos=S.promos.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
   if(__fsL106473.delIds.indexOf(promoEditId)>=0)promoEditId=""}
  else if(__fsL106473.kind==="coupon")S.coupons=S.coupons.filter(function(c){return __fsL106473.delIds.indexOf(c.id)<0});
  else if(__fsL106473.kind==="stock")S.inventory=S.inventory.filter(function(i){return __fsL106473.delIds.indexOf(i.id)<0});
  else if(__fsL106473.kind==="supplier")S.suppliers=S.suppliers.filter(function(s){return __fsL106473.delIds.indexOf(s.id)<0});
  else if(__fsL106473.kind==="printer")S.printers=S.printers.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
  else if(__fsL106473.kind==="people"){__fsL106473.cx=(cxEnsure());
   __fsL106473.cx.people=__fsL106473.cx.people.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0})}
  else if(__fsL106473.kind==="role")S.staffRoles=S.staffRoles.filter(function(r){return __fsL106473.delIds.indexOf(r.id)<0});
  else if(__fsL106473.kind==="reserve")S.reservations=S.reservations.filter(function(r){return __fsL106473.delIds.indexOf(r.id)<0})
}
function __fsc106680(__fsL106473){
if(__fsL106473.kind==="level"){var __fso106677=__fsc106676(__fsL106473);if(__fso106677&&(__fso106677.__r||__fso106677.__b||__fso106677.__c))return __fso106677;}else{var __fso106679=__fsc106678(__fsL106473);if(__fso106679&&(__fso106679.__r||__fso106679.__b||__fso106679.__c))return __fso106679;}
}
function __fsc106682(__fsL106473){
if(__fsL106473.kind==="temp"){var __fso106675=__fsc106674(__fsL106473);if(__fso106675&&(__fso106675.__r||__fso106675.__b||__fso106675.__c))return __fso106675;}else{var __fso106681=__fsc106680(__fsL106473);if(__fso106681&&(__fso106681.__r||__fso106681.__b||__fso106681.__c))return __fso106681;}
}
function __fsc106684(__fsL106473){
if(__fsL106473.kind==="market"){var __fso106673=__fsc106672(__fsL106473);if(__fso106673&&(__fso106673.__r||__fso106673.__b||__fso106673.__c))return __fso106673;}else{var __fso106683=__fsc106682(__fsL106473);if(__fso106683&&(__fso106683.__r||__fso106683.__b||__fso106683.__c))return __fso106683;}
}
function __fsc106686(__fsL106473){
if(__fsL106473.kind==="type"){var __fso106671=__fsc106670(__fsL106473);if(__fso106671&&(__fso106671.__r||__fso106671.__b||__fso106671.__c))return __fso106671;}else{var __fso106685=__fsc106684(__fsL106473);if(__fso106685&&(__fso106685.__r||__fso106685.__b||__fso106685.__c))return __fso106685;}
}
function __fsc106688(__fsL106473){
if(__fsL106473.kind==="area"){var __fso106669=__fsc106668(__fsL106473);if(__fso106669&&(__fso106669.__r||__fso106669.__b||__fso106669.__c))return __fso106669;}else{var __fso106687=__fsc106686(__fsL106473);if(__fso106687&&(__fso106687.__r||__fso106687.__b||__fso106687.__c))return __fso106687;}
}
function __fsc106690(__fsL106473){
if(__fsL106473.kind==="table"){var __fso106667=__fsc106666(__fsL106473);if(__fso106667&&(__fso106667.__r||__fso106667.__b||__fso106667.__c))return __fso106667;}else{var __fso106689=__fsc106688(__fsL106473);if(__fso106689&&(__fso106689.__r||__fso106689.__b||__fso106689.__c))return __fso106689;}
}
function __fsc106692(__fsL106473){
if(__fsL106473.kind==="cat"){var __fso106665=__fsc106664(__fsL106473);if(__fso106665&&(__fso106665.__r||__fso106665.__b||__fso106665.__c))return __fso106665;}else{var __fso106691=__fsc106690(__fsL106473);if(__fso106691&&(__fso106691.__r||__fso106691.__b||__fso106691.__c))return __fso106691;}
}
function __fsc106694(__fsL106473){
if(__fsL106473.kind==="dish"){var __fso106663=__fsc106662(__fsL106473);if(__fso106663&&(__fso106663.__r||__fso106663.__b||__fso106663.__c))return __fso106663;}else{var __fso106693=__fsc106692(__fsL106473);if(__fso106693&&(__fso106693.__r||__fso106693.__b||__fso106693.__c))return __fso106693;}
}
function __fsc106696(__fsL106473){
__fsL106473.kind=(_bulkKind);__fsL106473.C=(bulkCfg(__fsL106473.kind));
__fsL106473.sel=(document.getElementById("bulk-op"));
if(!__fsL106473.sel)return {__r:1,v:undefined};
__fsL106473.o=(__fsL106473.C.ops.filter(function(x){return x.v===__fsL106473.sel.value})[0]);
if(!__fsL106473.o)return {__r:1,v:undefined};
if(__fsL106473.C.perm&&typeof permCan==="function"&&!permCan(__fsL106473.C.perm)){
  toast("当前职务「"+currentRoleName()+"」没有这个权限，请店长在人员角色里勾选");return {__r:1,v:undefined};}
if((__fsL106473.kind==="people"||__fsL106473.kind==="storeacct")&&typeof grpCtx==="function"&&!grpCtx().logged){
  toast("登录集团账号后才能批量改");return {__r:1,v:undefined};}
__fsL106473.ids=([].slice.call(document.querySelectorAll(".bulk-item:checked")).map(function(c){return c.value}));
if(!__fsL106473.ids.length){toast("先勾选要批量设置的"+__fsL106473.C.title);return {__r:1,v:undefined};}
if(__fsL106473.o.danger&&!document.getElementById("bulk-confirm").checked){
  toast("先勾「我确认批量执行这个操作」");return {__r:1,v:undefined};}
__fsL106473.val=("");
}
function __fsc106697(__fsL106473){
if(__fsL106473.o.field==="sel")__fsL106473.val=document.getElementById("bulk-val-sel").value;
 else if(__fsL106473.o.field==="num"){__fsL106473.val=parseFloat(document.getElementById("bulk-val-num").value);
  if(isNaN(__fsL106473.val)){toast("填数值");return {__r:1,v:undefined};}}
 else if(__fsL106473.o.field==="text")__fsL106473.val=document.getElementById("bulk-val-text").value.trim();
 else if(__fsL106473.o.field==="date"){__fsL106473.val=document.getElementById("bulk-val-date").value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(__fsL106473.val)){toast("选日期");return {__r:1,v:undefined};}}
__fsL106473.items=(__fsL106473.C.items.filter(function(x){return __fsL106473.ids.indexOf(x.id)>=0}));
__fsL106473.done=(0);__fsL106473.skip=(0);__fsL106473.delIds=([]);
void((__fsL106473.items).forEach(__fsp106475(__fsL106473)));
if(__fsL106473.delIds.length){var __fso106695=__fsc106694(__fsL106473);if(__fso106695&&(__fso106695.__r||__fso106695.__b||__fso106695.__c))return __fso106695;}
log("批量设置",__fsL106473.C.title+" · "+__fsL106473.o.label+" · 成功"+__fsL106473.done+"个"+(__fsL106473.skip?" · 跳过"+__fsL106473.skip+"个":""));
closeModal();
render();
toast("批量设置完成："+__fsL106473.C.title+" "+__fsL106473.o.label+" 成功 "+__fsL106473.done+" 个"+(__fsL106473.skip?"，跳过 "+__fsL106473.skip+" 个":""))
}
function bulkDo(){var __fsL106473={__this:this,__args:arguments};var __hs=[__fsc106474,__fsc106696,__fsc106697];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106473);if(__o&&__o.__r)return __o.v}}

var PERM_ACT_MAP={"return-dish":"op_returnDish","return-all":"op_returnDish","return-list":"op_returnDish","return-reason-do":"op_returnDish","return-new-do":"op_returnDish","return-all-new-do":"op_returnDish","return-all-reason-do":"op_returnDish","gift":"op_giftDish","gift-list":"op_giftDish","bill-return-dish":"op_returnDish",
 "bill-refund":"op_refund","dl-refund":"op_refund","dl-refund-save":"op_refund",
 "bill-reverse":"op_reverse","bill-void":"op_refund",
 "bill-void-part":"op_refund","bill-void-all":"op_refund",
 "credit-repay":"op_checkout","credit-repay-do":"op_checkout",
 "batch-price":"op_price","batch-price-do":"op_price",
 "dish-save":"op_price","dish-edit":"op_price","dish-del":"op_price",
 "co-confirm":"op_checkout","checkout":"op_checkout","table-checkout":"op_checkout",
 "add-dish":"op_order","add-fast":"op_order","add-pre":"op_order",
 "qty":"op_order","send-order":"op_order","hold-save":"op_order",
 "gift-dish":"op_giftDish","dish-gift":"op_giftDish",
 "item-price":"op_price","item-disc":"op_discount","item-qty":"op_order","temp-add":"op_order",
 "reserve-export":"op_reportView","export-csv":"op_reportView","printer-del":"op_financeOp",
 "dl-report-export":"op_reportView","grp-report-export":"op_reportView",
 "grp-report-print":"op_reportView","rep-export":"op_reportView",
 "rep-print":"op_reportView","data-report-export":"op_reportView",
 "member-report-export":"op_reportView","mkt-export":"op_reportView",
 "res-rep-export":"op_reportView","res-rep-detail-export":"op_reportView",
 "gap-deposit":"op_refund","gap-guest-list":"op_reserveOp",
 "gap-dish-restore":"op_price","gap-cache":"op_financeOp",
 "gap-save-biz":"op_financeOp","gap-save-dish":"op_financeOp",
 "gap-save-level":"op_financeOp","gap-save-pay":"op_financeOp",
 "gap-save-print":"op_financeOp","gap-save-stockmode":"op_financeOp",
 "level-del":"op_memberOp","pack-del":"op_memberOp","pack-copy":"op_memberOp","pack-copy-text":"op_memberOp","pack-add":"op_memberOp","pack-save":"op_memberOp","pack-toggle":"op_memberOp","pack-clear-closed":"op_memberOp","card-del":"op_memberOp",
 "card-refund":"op_memberOp","card-renew":"op_memberOp",
 "co-join-member":"op_memberOp","member-recharge-do":"op_memberOp","member-balance-adjust-do":"op_memberOp",
 "member-points-adjust-do":"op_memberOp","member-points":"op_memberOp",
 "coupon-issue":"op_marketingOp","coupon-add":"op_marketingOp","coupon-edit":"op_marketingOp",
 "coupon-del":"op_marketingOp","promo-save":"op_marketingOp",
 "cnt-submit":"op_stockOp","stock-in":"op_stockOp","stock-out":"op_stockOp",
 "res-save":"op_reserveOp","res-cancel":"op_reserveOp",
 "cust-add":"op_customer","role-add":"op_people","role-del":"op_people",
 "staff-save":"op_people","finance-save":"op_financeOp",
 "daily-lock":"op_financeOp","daily-unlock":"op_financeOp","drawer-open":"op_checkout"};
function permActKey(act){
 if(act==="role-preview-exit")return "";
 if(PERM_ACT_MAP[act])return PERM_ACT_MAP[act];
 if(/^(stk|stock|cnt|cc)-/.test(act))return "op_stockOp";
 if(/^(member-view|member-coupons|mem-pick|mem-clear|mem-box-)/.test(act))return "op_memberView";
  if(/^(member|mb|rc|ba)-/.test(act))return "op_memberOp";
 if(/^(coupon|promo|mkt|mp)-/.test(act))return "op_marketingOp";
 if(/^(res|cust)-/.test(act))return "op_reserveOp";
 if(/^(dl)-/.test(act))return "op_order";
 if(/^(kds)-/.test(act))return "op_kds";
 if(/^(rep|data)-/.test(act))return "op_reportView";
 if(/^backup-/.test(act))return "op_financeOp";
 if(/^(grp-person|grp-sync|role-)/.test(act))return "op_people";
 if(act==="clear-table")return "op_checkout";
 if(/^(store-save|sys-.*-save)$/.test(act))return "op_financeOp";
 return ""}
