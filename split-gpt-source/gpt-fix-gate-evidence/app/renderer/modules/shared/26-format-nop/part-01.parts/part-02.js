function __fsc106018(__fsL106000){
if(__fsL106000.act==="bakery-tail"){
  __fsL106000.bb=(ensureBakery());
  __fsL106000.r=(__fsL106000.bb.reservations.filter(function(x){return x.id===__fsL106000.el.getAttribute("data-id")})[0]);
  if(!__fsL106000.r)return {__r:1,v:undefined};
  __fsL106000.tail=(Math.round(Math.max(0,(__fsL106000.r.amount||0)-(__fsL106000.r.deposit||0))*100)/100);
  if(__fsL106000.tail<=0){toast("这单已付清");return {__r:1,v:undefined};}
  if(__fsL106000.r.tailInCart){toast("尾款已在收银里");return {__r:1,v:undefined};}
  S.fastCart.push({key:uid("i"),dishId:"",name:__fsL106000.r.cake+" "+__fsL106000.r.size+"尾款",price:__fsL106000.tail,qty:1,
   note:"烘焙预订 "+__fsL106000.r.customer+" 取货 "+__fsL106000.r.pickupDate+" "+__fsL106000.r.pickupTime+" · 订金已收 "+money(__fsL106000.r.deposit||0),
   status:"new"});
  __fsL106000.r.tailInCart=true;
  log("烘焙尾款入收银",__fsL106000.r.customer+" "+__fsL106000.r.cake+" "+money(__fsL106000.tail));
  save();view="fast";curTable=null;render();
  toast(__fsL106000.r.cake+"尾款 "+money(__fsL106000.tail)+" 已入收银，结账收款");return {__r:1,v:undefined};}
}
document.addEventListener("click",function (e){var __fsL106000={__this:this,__args:arguments};__fsL106000.e=e;var __hs=[__fsc106009,__fsc106010,__fsc106011,__fsc106012,__fsc106013,__fsc106014,__fsc106015,__fsc106016,__fsc106017,__fsc106018];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106000);if(__o&&__o.__r)return __o.v}});
/* ===== NOP整合层（2026-12-19）：N单独页 + O左栏短名 + P简易库存酒水绑定 =====
   原则：不回退前面；所有页面级块登记左栏子项，一次只显一页（单页内长滚合规）；
   左栏只留短名，全名/说明进 data-tip（悬停/长按由既有 tooltip 显示）+ title 兜底。 */
function stockMode(){try{return (S.gap&&S.gap.stockMode)==="简易库存"?"简易库存":"标准库存"}catch(e){return "标准库存"}}
function isSimpleStock(){return stockMode()==="简易库存"}
var STOCK_CATS_SIMPLE=[["入库",[["buy","入库"]]],["出库",[["transfer","出库"]]],
 ["盘点",[["count","盘点"]]],["库存查询",[["list","库存查询"]]],
 ["报表",[["rep:库存总览","报表"]]]];
var STK_REP_SIMPLE=["库存总览","进销存汇总","入库明细","出库明细","盘点盈亏","损耗报废",
 "低库存预警","临期批次","库存盘点表","商品进销存汇总表","操作记录"];
function drinkCat(d){return /酒水|饮料|饮品|甜品饮品/.test(String((d&&d.cat)||""))}
/* split-gpt: dishSimpleDeductOn 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: drinkBindDishes 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function drinkUnboundCount(){
 return drinkBindDishes(false).filter(function(d){
  return dishSimpleDeductOn(d)&&!(d.simpleInvId&&invById(d.simpleInvId))}).length}
function __fsp106020(__fsL106019){return (__fsL106019.items||[])}
function __fsc106023(__fsL106019){
if(!dishSimpleDeductOn(__fsL106019.dish))return {__r:1,v:undefined};
__fsL106019.inv=(__fsL106019.dish.simpleInvId?invById(__fsL106019.dish.simpleInvId):null);
if(!__fsL106019.inv)return {__r:1,v:undefined};
__fsL106019.__up.moves.push({dishId:__fsL106019.dish.id,dishName:__fsL106019.it.name,invId:__fsL106019.inv.id,invName:__fsL106019.inv.name,
    qty:r3((__fsL106019.dish.simpleQty||1)*(__fsL106019.it.qty||1)),gift:isGiftItem(__fsL106019.it),
    mode:"simple",itemIdx:__fsL106019.idx,restored:0});
}
function __fsc106025(__fsL106019){
__fsL106019.card=(costCardOf(__fsL106019.dish));
if(!__fsL106019.card.has){
    if(isRetailMode()&&!isGiftItem(__fsL106019.it)){__fsL106019.rinv=(retailInvOf(__fsL106019.dish));
     if(__fsL106019.rinv){__fsL106019.rq=(__fsL106019.it.weight?__fsL106019.it.weight*__fsL106019.it.qty:__fsL106019.it.qty);
      __fsL106019.rate=(unitRate(__fsL106019.it.weight?"斤":(__fsL106019.dish.unit||__fsL106019.rinv.unit),__fsL106019.rinv.unit,__fsL106019.rinv));
      if(__fsL106019.rate==null)__fsL106019.rate=1;
      __fsL106019.rdq=(r3(__fsL106019.rq*__fsL106019.rate));
      if(__fsL106019.rdq>0)__fsL106019.__up.moves.push({dishId:__fsL106019.dish.id,dishName:__fsL106019.it.name,invId:__fsL106019.rinv.id,
       invName:__fsL106019.rinv.name,qty:__fsL106019.rdq,gift:false,mode:"standard",itemIdx:__fsL106019.idx,restored:0})}}
    return {__r:1,v:undefined};}
__fsL106019.servings=((__fsL106019.it.qty||1)*(__fsL106019.it.weight?__fsL106019.it.weight:1));
__fsL106019.card.items.forEach(function(x){
    if(!x.bound||!x.inv)return;
    var dq=r3(ccEffQty(x)*__fsL106019.servings);
    if(dq<=0)return;
    __fsL106019.__up.moves.push({dishId:__fsL106019.dish.id,dishName:__fsL106019.it.name,invId:x.inv.id,
     invName:x.inv.name,qty:dq,gift:isGiftItem(__fsL106019.it),mode:"standard",
     itemIdx:__fsL106019.idx,restored:0})})
}
function __fsc106027(__fsL106019){
if(!__fsL106019.it||__fsL106019.it.status==="returned")return {__r:1,v:undefined};
if(__fsL106019.it._stkMoves)return {__r:1,v:undefined};
__fsL106019.dish=(dishById(__fsL106019.it.dishId)
   ||S.dishes.filter(function(d){return d.name===__fsL106019.it.name})[0]);
if(!__fsL106019.dish)return {__r:1,v:undefined};
}
function __fsc106028(__fsL106019){
if(isSimpleStock()){var __fso106024=__fsc106023(__fsL106019);if(__fso106024&&(__fso106024.__r||__fso106024.__b||__fso106024.__c))return __fso106024;}else{var __fso106026=__fsc106025(__fsL106019);if(__fso106026&&(__fso106026.__r||__fso106026.__b||__fso106026.__c))return __fso106026;}
}
function __fsd106022(Lup,__this,__args,it,idx){var __fsL106019={__up:Lup,__this:__this,__args:__args};__fsL106019.it=it;__fsL106019.idx=idx;var __hs=[__fsc106027,__fsc106028];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106019);if(__o&&__o.__r)return __o.v}}
function __fsp106021(__fsL106019){return (function (it,idx){return __fsd106022(__fsL106019,this,arguments,it,idx)})}
function __fsc106029(__fsL106019){
ensureStockCfg();
if(!S.stockRules.autoDeduct)return {__r:1,v:([])};
__fsL106019.moves=([]);
void(__fsp106020(__fsL106019).forEach(__fsp106021(__fsL106019)));
return {__r:1,v:(__fsL106019.moves)};
}
function planStockMoves(items){var __fsL106019={__this:this,__args:arguments};__fsL106019.items=items;var __hs=[__fsc106029];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106019);if(__o&&__o.__r)return __o.v}}
function __fsc106031(__fsL106030){
__fsL106030.low=([]);
(__fsL106030.moves||[]).forEach(function(m){
  var inv=invById(m.invId);if(!inv||!(m.qty>0))return;
  var _alloc=[];
  var amt=invConsume(inv,m.qty,false,
   {excludeExpired:true,alloc:_alloc});
  m.batchAlloc=_alloc;
  m.amt=r2(amt);
  stockLedgerAdd("售出扣减",inv,-m.qty,
   (m.mode==="simple"?"简易出库 ":"")+m.dishName+" · "+__fsL106030.ctx
   +(m.gift?" · 赠送":""),-amt);
  if(__fsL106030.items&&__fsL106030.items[m.itemIdx]){
   var it=__fsL106030.items[m.itemIdx];
   if(!Array.isArray(it._stkMoves))it._stkMoves=[];
   it._stkMoves.push({dishId:m.dishId,dishName:m.dishName,invId:m.invId,
    invName:m.invName,qty:m.qty,amt:m.amt,gift:!!m.gift,mode:m.mode,
    itemIdx:m.itemIdx,restored:0,
    batchAlloc:JSON.parse(JSON.stringify(m.batchAlloc||[]))})}
  if(inv.qty<=inv.warn)__fsL106030.low.push(inv.name+"剩"+inv.qty+inv.unit);
  if(S.stockRules.autoSoldout&&inv.qty<=0){
   var d=dishById(m.dishId);
   if(d&&!d.soldout){d.soldout=true;d._autoSoldout=true}}});
}
function __fsc106032(__fsL106030){
if(__fsL106030.low.length&&S.stockRules.warnVoice&&bizSettings().stockWarn)
  try{announce("stock","库存预警，"+__fsL106030.low.join("、")+"，请及时补货")}catch(e){}
return {__r:1,v:(__fsL106030.moves)};
}
function execStockMoves(moves,items,ctx){var __fsL106030={__this:this,__args:arguments};__fsL106030.moves=moves;__fsL106030.items=items;__fsL106030.ctx=ctx;var __hs=[__fsc106031,__fsc106032];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106030);if(__o&&__o.__r)return __o.v}}
function stockShortagesPlan(items){
 var need={};
 planStockMoves(items).forEach(function(m){
  var inv=invById(m.invId);if(!inv)return;
  if(!need[m.invId])need[m.invId]={inv:inv,qty:0};
  need[m.invId].qty=r3(need[m.invId].qty+m.qty)});
 return Object.keys(need).map(function(k){return need[k]})
  .filter(function(n){return n.qty>invAvailQty(n.inv)+0.0001})}
/* 入库后自动沽清恢复：包装 invAdd */
var _invAdd0=invAdd;
invAdd=function(i,qty,price,expire,wh){
 var r=_invAdd0(i,qty,price,expire,wh);
 try{if(i.qty>0)(S.dishes||[]).forEach(function(d){
  if(d._autoSoldout&&d.simpleInvId===i.id){d.soldout=false;d._autoSoldout=false}})}catch(e){}
 return r};
/* 送单扣扫描：已送单未扣行补扣（扫码同步进来也补）；结账扣模式不扫 */
function __fsc106034(__fsL106033){
ensureStockCfg();
if(!S.stockRules.autoDeduct||S.stockRules.deductAt!=="send")return {__r:1,v:undefined};
__fsL106033.pools=([]);
(S.tables||[]).forEach(function(t){if(t.order&&t.order.length)
   __fsL106033.pools.push({items:t.order,label:(t.name||t.id||"桌台")+"桌"})});
(S.holds||[]).forEach(function(h){if(h.items&&h.items.length)
   __fsL106033.pools.push({items:h.items,label:"挂单"})});
__fsL106033.did=(false);
}
function __fsc106035(__fsL106033){
__fsL106033.pools.forEach(function(p){
   var sent=p.items.filter(function(it){
    return it.status==="sent"&&!it._stkMoves});
   if(!sent.length)return;
   if(!S.stockRules.allowNegative){
    var short=stockShortagesPlan(sent);
    if(short.length){
     var nowMs=Date.now();
     if(!window._stkShortToastAt||nowMs-window._stkShortToastAt>60000){
      window._stkShortToastAt=nowMs;
      toast("库存不够，送单先不扣料："+short.map(function(n){
       return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit+"、这单要 "+n.qty+n.inv.unit
      }).join("；")+"。补入库后自动扣，或开「允许负库存」")}
     return}}
   var moves=planStockMoves(sent);
   /* plan 的 itemIdx 相对 sent；exec 挂回 sent 行即可（同一对象引用） */
   execStockMoves(moves,sent,"送单扣 "+p.label);
   sent.forEach(function(it){if(!it._stkMoves)it._stkMoves=[]});
   __fsL106033.did=true});
if(__fsL106033.did)save();
}
function __fsc106039(__fsL106033){
try{var __fso106036=__fsc106034(__fsL106033);if(!__fso106036)__fso106036=__fsc106035(__fsL106033);if(__fso106036&&(__fso106036.__r||__fso106036.__b||__fso106036.__c))return __fso106036;}catch(__fse106037){__fsL106033.e=__fse106037;var __fso106038=undefined(__fsL106033);if(__fso106038&&(__fso106038.__r||__fso106038.__b||__fso106038.__c))return __fso106038;}
}
function sendDeductScan(){var __fsL106033={__this:this,__args:arguments};var __hs=[__fsc106039];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106033);if(__o&&__o.__r)return __o.v}}
/* 结账扣/快照：包装 finishCheckoutNow */
var _finish0=finishCheckoutNow;
function __fsc106041(__fsL106040){
ensureStockCfg();
__fsL106040.items=([]);
try{__fsL106040.items=coItems()}catch(e){}
__fsL106040.beforeBills=((S.bills||[]).length);
__fsL106040.auto=(!!S.stockRules.autoDeduct);
__fsL106040.sendMode=(S.stockRules.deductAt==="send");
__fsL106040.plan=((__fsL106040.auto&&(isSimpleStock()||__fsL106040.sendMode))?planStockMoves(__fsL106040.items):[]);
__fsL106040.existing=([]);
__fsL106040.items.forEach(function(it){(it._stkMoves||[]).forEach(function(m){
  __fsL106040.existing.push(JSON.parse(JSON.stringify(m)))})});
if(__fsL106040.auto&&!S.stockRules.allowNegative&&(isSimpleStock()||__fsL106040.sendMode)){
  __fsL106040.short=(stockShortagesPlan(__fsL106040.items));
  if(__fsL106040.short.length){toast("库存不够，结账先停一下："+__fsL106040.short.map(function(n){
    return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit+"、这单要 "+n.qty+n.inv.unit
   }).join("；")+"。补入库再结，或去库存基础设置开「允许负库存」");return {__r:1,v:undefined};}}
__fsL106040.suppress=(__fsL106040.auto&&(isSimpleStock()||__fsL106040.sendMode));
}
function __fsc106042(__fsL106040){
if(__fsL106040.suppress)S.stockRules.autoDeduct=false;
try{_finish0()}finally{if(__fsL106040.suppress)S.stockRules.autoDeduct=true}
if((S.bills||[]).length>__fsL106040.beforeBills){
  __fsL106040.bill=(S.bills[0]);
  __fsL106040.bill.stockMode=stockMode();
  if(__fsL106040.auto&&(isSimpleStock()||__fsL106040.sendMode)){
   execStockMoves(__fsL106040.plan,__fsL106040.items,"结账扣 "+__fsL106040.bill.id);
   __fsL106040.bill.stockMoves=__fsL106040.existing.concat(__fsL106040.plan.map(function(m){
    return {dishId:m.dishId,dishName:m.dishName,invId:m.invId,invName:m.invName,
     qty:m.qty,amt:m.amt||0,gift:!!m.gift,mode:m.mode,itemIdx:m.itemIdx,restored:0,
     batchAlloc:m.batchAlloc||[]}}));
   __fsL106040.bill.stockDeducted=true;
  }else if(__fsL106040.auto){
   /* 标准结账扣：原逻辑已扣，快照按计划记（恢复按快照，不按现成本卡重算） */
   __fsL106040.stdPlan=(planStockMoves(__fsL106040.items));
   __fsL106040._recorded=(Array.isArray(__fsL106040.bill.stockMoves)?__fsL106040.bill.stockMoves:[]);
   __fsL106040.bill.stockMoves=__fsL106040.existing.concat(__fsL106040._recorded.length?__fsL106040._recorded
    :__fsL106040.stdPlan.map(function(m){
    return {dishId:m.dishId,dishName:m.dishName,invId:m.invId,invName:m.invName,
     qty:m.qty,amt:0,gift:!!m.gift,mode:m.mode,itemIdx:m.itemIdx,restored:0,
     batchAlloc:m.batchAlloc||[]}}));
   __fsL106040.bill.stockDeducted=true;
  }else{__fsL106040.bill.stockMoves=[];__fsL106040.bill.stockDeducted=false}
  save()}
}
finishCheckoutNow=function (){var __fsL106040={__this:this,__args:arguments};var __hs=[__fsc106041,__fsc106042];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106040);if(__o&&__o.__r)return __o.v}};
/* 退菜/退款/反结账恢复：优先账单快照（部分退按比例、累计不超扣） */
var _restore0=billStockRestore;
function __fsc106044(__fsL106043){
if(!__fsL106043.items){ /* 无快照整单回库只做一次, 重复调用不重复增库存 */
   if(__fsL106043.b._stkRestoredWhole)return {__r:1,v:undefined};
   __fsL106043.b._stkRestoredWhole=true;return {__r:1,v:(_restore0(__fsL106043.b,__fsL106043.items,__fsL106043.label))};}
if(!__fsL106043.b._stkRestoredServings)__fsL106043.b._stkRestoredServings={};
__fsL106043._clamped=([]);
__fsL106043.items.forEach(function(ri){
   if(ri._idx==null){__fsL106043._clamped.push(ri);return}
   var _orig=(__fsL106043.b.items||[])[ri._idx];
   var _already=__fsL106043.b._stkRestoredServings[ri._idx]||0;
   var _total=__fsL106043.b._stkOrigServings&&__fsL106043.b._stkOrigServings[ri._idx]!=null
    ?__fsL106043.b._stkOrigServings[ri._idx]:(_orig?_orig.qty:ri.qty);
   if(!__fsL106043.b._stkOrigServings)__fsL106043.b._stkOrigServings={};
   __fsL106043.b._stkOrigServings[ri._idx]=_total;
   var _allow=Math.max(0,Math.min(ri.qty||0,_total-_already));
   if(_allow<=0)return;
   __fsL106043.b._stkRestoredServings[ri._idx]=_already+_allow;
   __fsL106043._clamped.push(Object.assign({},ri,{qty:_allow}))});
if(!__fsL106043._clamped.length)return {__r:1,v:undefined};
return {__r:1,v:(_restore0(__fsL106043.b,__fsL106043._clamped,__fsL106043.label))};
}
function __fsc106048(__fsL106043){
__fsL106043.orig=((__fsL106043.__up.b.items||[])[__fsL106043.ri._idx]);
__fsL106043.total=(__fsL106043.__up.b._stkOrigServings[__fsL106043.ri._idx]!=null
    ?__fsL106043.__up.b._stkOrigServings[__fsL106043.ri._idx]
    :((__fsL106043.orig?__fsL106043.orig.qty:__fsL106043.ri.qty)||0)+(__fsL106043.orig?__fsL106043.orig.returnedQty||0:0));
__fsL106043.__up.b._stkOrigServings[__fsL106043.ri._idx]=__fsL106043.total;
__fsL106043.already=(__fsL106043.__up.b._stkRestoredServings[__fsL106043.ri._idx]||0);
__fsL106043.allow=(__fsL106043.total>0?Math.max(0,Math.min(__fsL106043.ri.qty||0,__fsL106043.total-__fsL106043.already)):0);
if(__fsL106043.allow<=0)return {__r:1,v:undefined};
__fsL106043.__up.b._stkRestoredServings[__fsL106043.ri._idx]=__fsL106043.already+__fsL106043.allow;
__fsL106043.frac=(__fsL106043.allow/__fsL106043.total);__fsL106043.lastRet=(__fsL106043.already+__fsL106043.allow>=__fsL106043.total);
}
function __fsc106049(__fsL106043){
__fsL106043.__up.b.stockMoves.forEach(function(m){
    if(m.itemIdx!==__fsL106043.ri._idx)return;
    var left=r3((m.qty||0)-(m.restored||0));if(left<=0)return;
    var dq=__fsL106043.lastRet?left:Math.min(left,r3(m.qty*__fsL106043.frac));if(dq<=0)return;
    var inv=invById(m.invId);if(!inv)return;
    var _rr=invRestoreMove(inv,m,dq);
    m.restored=r3((m.restored||0)+dq);
    if(_rr.untraced>0)__fsL106043.__up.b.stockRestorePending=
     (__fsL106043.__up.b.stockRestorePending||"")+m.dishName
     +" 回库无批次追溯 "+_rr.untraced+" 进待检;";
    stockLedgerAdd("退菜回库",inv,dq,
     (__fsL106043.__up.label||"退款回库")+" "+m.dishName+(m.gift?" · 赠送":"")+" · "+__fsL106043.__up.b.id
     +(_rr.untraced>0?"（无批次追溯部分进待检）":""),
     _rr.amt)})
}
function __fsd106047(Lup,__this,__args,ri){var __fsL106043={__up:Lup,__this:__this,__args:__args};__fsL106043.ri=ri;var __hs=[__fsc106048,__fsc106049];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106043);if(__o&&__o.__r)return __o.v}}
function __fsp106046(__fsL106043){return (function (ri){return __fsd106047(__fsL106043,this,arguments,ri)})}
function __fsc106050(__fsL106043){
if(!__fsL106043.b._stkRestoredServings)__fsL106043.b._stkRestoredServings={};
if(!__fsL106043.b._stkOrigServings)__fsL106043.b._stkOrigServings={};
void((__fsL106043.items).forEach(__fsp106046(__fsL106043)));
if(__fsL106043.b.stockMoves.some(function(m){return m.itemIdx==null}))
   __fsL106043.b.stockRestorePending=(__fsL106043.b.stockRestorePending||"")
    +"部分扣料无菜品级对应(itemIdx缺失)未自动回库,待人工核对;";
return {__r:1,v:undefined};
}
function __fsc106052(__fsL106043){
if(!__fsL106043.b||__fsL106043.b.stockDeducted===false)return {__r:1,v:undefined};
if(__fsL106043.items&&__fsL106043.items.length){ /* 同一批 retItems 直调两次只回一次 */
  __fsL106043.items=__fsL106043.items.filter(function(i){return !i._stockRestored});
  if(!__fsL106043.items.length)return {__r:1,v:undefined};
  __fsL106043.items.forEach(function(i){i._stockRestored=true})}
if(!Array.isArray(__fsL106043.b.stockMoves)||!__fsL106043.b.stockMoves.length){var __fso106045=__fsc106044(__fsL106043);if(__fso106045&&(__fso106045.__r||__fso106045.__b||__fso106045.__c))return __fso106045;}
ensureStockCfg();
}
function __fsc106053(__fsL106043){
if(__fsL106043.items&&__fsL106043.items.length&&__fsL106043.items.every(function(i){return i._idx!=null})
  &&__fsL106043.b.stockMoves.some(function(m){return m.itemIdx!=null})){var __fso106051=__fsc106050(__fsL106043);if(__fso106051&&(__fso106051.__r||__fso106051.__b||__fso106051.__c))return __fso106051;}
__fsL106043._actTot=((__fsL106043.b.items||[]).filter(function(i){
   return i.status!=="returned"})
  .reduce(function(n,i){return n+(i.qty||1)},0));
__fsL106043._retTot=((__fsL106043.items||[]).reduce(function(n,i){
  return n+(i.qty||1)},0));
}
function __fsc106054(__fsL106043){
__fsL106043._isWhole=(!__fsL106043.items||!__fsL106043.items.length
  ||(__fsL106043._actTot>0&&__fsL106043._retTot>=__fsL106043._actTot-0.0001));
if(!__fsL106043._isWhole){
  /* 旧账单扣料无itemIdx: 比例回库多次退会超量/错菜, 不静默恢复 */
  __fsL106043.b.stockRestorePending=(__fsL106043.b.stockRestorePending||"")
   +"退菜无菜品级扣料对应(itemIdx缺失)未自动回库,待人工核对;";
  if(typeof log==="function")log("退菜回库待核",__fsL106043.b.id
   +" 无菜品级扣料对应,部分退未自动回库,待人工核对");
  return {__r:1,v:undefined};}
}
function __fsc106055(__fsL106043){
__fsL106043.b.stockMoves.forEach(function(m){
  var left=r3((m.qty||0)-(m.restored||0));
  if(left<=0)return;
  var inv=invById(m.invId);if(!inv)return;
  var _rr2=invRestoreMove(inv,m,left);
  m.restored=r3((m.restored||0)+left);
  if(_rr2.untraced>0)__fsL106043.b.stockRestorePending=
   (__fsL106043.b.stockRestorePending||"")+m.dishName
   +" 回库无批次追溯 "+_rr2.untraced+" 进待检;";
  stockLedgerAdd("退菜回库",inv,left,
   (__fsL106043.label||"退款回库")+" "+m.dishName+(m.gift?" · 赠送":"")+" · "+__fsL106043.b.id
   +(_rr2.untraced>0?"（无批次追溯部分进待检）":""),
   _rr2.amt)})
}
billStockRestore=function (b,items,label){var __fsL106043={__this:this,__args:arguments};__fsL106043.b=b;__fsL106043.items=items;__fsL106043.label=label;var __hs=[__fsc106052,__fsc106053,__fsc106054,__fsc106055];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106043);if(__o&&__o.__r)return __o.v}};
/* 未结账退菜恢复：行已送单扣过的，按行快照恢复（退菜动作后扫描状态变化） */
function returnedRestoreScan(){
 try{
  var pools=[];
  (S.tables||[]).forEach(function(t){if(t.order)pools.push(t.order)});
  (S.holds||[]).forEach(function(h){if(h.items)pools.push(h.items)});
  var did=false;
  pools.forEach(function(items){items.forEach(function(it){
   if(it.status!=="returned"||!it._stkMoves||!it._stkMoves.length)return;
   it._stkMoves.forEach(function(m){
    var left=r3((m.qty||0)-(m.restored||0));if(left<=0)return;
    var inv=invById(m.invId);if(!inv)return;
    var _rr3=invRestoreMove(inv,m,left);
    m.restored=m.qty;
    stockLedgerAdd("退菜回库",inv,left,
     "退菜回库 "+m.dishName+(m.gift?" · 赠送":"")
     +(_rr3.untraced>0?"（无批次追溯部分进待检）":""),_rr3.amt);
    did=true})})});
  if(did)save();
 }catch(e){}}

/* ---------- O：左栏短名 ---------- */
var RAIL_SHORT={
 "人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）":"员工设置",
 "统一菜单与价格 · 勾选适用门店":"统一菜单价格",
 "统一菜单与菜谱 · 勾选适用门店":"统一菜谱",
 "统一库存与采购 · 勾选适用门店":"统一库存采购",
 "门店档案与管控力度":"门店档案","近 7 天热卖菜品":"热卖菜品",
 "门店调拨(验货)":"调拨验货","调拨退货(验货)":"退货验货",
 "综合入库(扣税)":"扣税入库","原料供应商定价表":"供应商定价",
 "供应商商城首页图片":"商城图片",
 "部门进销存汇总表":"部门进销存","部门进销存数量表":"进销存数量",
 "部门进销存明细表":"进销存明细","部门进销存统计表":"进销存统计",
 "供应商供货汇总表":"供货汇总","供应商供货类别汇总表":"供货类别汇总",
 "原料收发存明细表":"收发存明细","原料价格变动表":"价格变动",
 "原料采购警戒表":"采购警戒","部门上下限警戒表":"上下限警戒",
 "成本卡查看表":"成本卡表","门店成本分析表":"门店成本",
 "门店日成本分析(采销比)":"日成本分析","类别成本一览分析表":"类别成本分析",
 "菜品销售成本分析表":"销售成本分析","供应商进货品项汇总表":"进货品项汇总",
 "供应商验货校验表":"验货校验","原料定价变动表":"定价变动",
 "原料区间明细表":"区间明细","供应商对账报表":"供应商对账表",
 "半成品加工分析表":"加工分析","商品进销存汇总表":"商品进销存",
 "桌台消费毛利分析表":"桌台毛利分析","储值券积分核销明细":"券积分核销",
 "手动新增会员（开卡）":"新增会员","活动规则与渠道设置":"活动规则",
 "厅面楼层价 / 各客菜 / 品项恢复":"楼层价恢复",
 "客户集团管理账号":"集团账号","动态清理无用数据":"动态清理",
 "系统品牌 🔒 已锁定":"系统品牌","超轻版 / 标准版":"版本模式",
 "到期提醒与自动停用":"到期停用","时间（顶栏时钟）":"顶栏时钟",
 "毛玻璃 / 透明风格（模块 · 按键 · 图标）":"毛玻璃风格",
 "定制品牌参数归档":"品牌归档","备打与品项关联反查":"备打反查",
 "平台未绑定 / 未授权":"平台绑定","外卖菜品上下架 · 外卖价":"上下架外卖价",
 "接单匹配失败明细":"匹配失败","外卖菜品绑定前台":"绑定前台",
 "扫制作单叫号":"扫单叫号",
 "堂食 / 外卖 / 自提占比 · 今日":"堂食外卖占比",
 "预订 · 等位 · 叫号 · 挂单":"预订等位叫号","库存 · 损耗 · 打印":"库存损耗打印",
 "客人 / 店面分网段（VLAN）":"分网段规划","账龄·负债":"账龄负债",
 "小程序授权":"授权","小程序参数":"参数","小程序界面模板":"界面模板",
 "小程序订阅模板":"订阅模板","小程序图片":"图片","小程序色系装修":"色系装修",
 "小程序Loading":"Loading","小程序事件中心":"事件中心",
 "小程序活动管理":"活动管理","小程序分享设置":"分享设置",
 "小程序领取活动":"领取活动","小程序底部菜单":"底部菜单",
 "小程序中转页":"中转页","小程序会员中心":"会员中心",
 "小程序优惠券活动":"优惠券活动","小程序集点":"集点",
 "小程序界面装修":"界面装修","小程序图文页面":"图文页面",
 "小程序排队介绍":"排队介绍","小程序抽奖活动":"抽奖活动","小程序商城":"商城"};
var RAIL_SHORT_BY_ID={"dlSelf":"自营外卖设置","dlPlat-self":"自营外卖概览"};
var RAIL_TIP={
 "员工档案":"添加人员，逐人改工号、号码、联系方式、密码与折扣·抹零权限。",
 "人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）":
  "逐人改工号、登录号码、联系方式、密码和折扣·抹零上限。",
 "角色设置（职务默认权限，可再改）":"各职务默认能看哪些模块、能做哪些操作，可再改。",
 "沉睡唤醒 · 黑名单 · 家庭/企业卡":"沉睡会员唤醒、黑名单、家庭/企业卡都在这张卡里。",
 "厅面楼层价 / 各客菜 / 品项恢复":"厅面楼层价格系数、各客菜、已删品项恢复。",
 "集团统一设置（勾选适用门店）":"统一设置只对勾选的门店生效。"};
function railFull(s){return String(s||"").replace(/\s+/g," ").trim()}
function __fsc106057(__fsL106056){
if(__fsL106056.id&&RAIL_SHORT_BY_ID[__fsL106056.id])return {__r:1,v:(RAIL_SHORT_BY_ID[__fsL106056.id])};
__fsL106056.f=(railFull(__fsL106056.s));
if(RAIL_SHORT[__fsL106056.f])return {__r:1,v:(RAIL_SHORT[__fsL106056.f])};
if(/老板AI管家免费试用/.test(__fsL106056.f))return {__r:1,v:("AI管家试用")};
if(/还没有账号/.test(__fsL106056.f))return {__r:1,v:("申请开通")};
if(__fsL106056.f==="waitNowBar"||/正在叫号/.test(__fsL106056.f))return {__r:1,v:("叫号")};
if(/^未连接/.test(__fsL106056.f))return {__r:1,v:("消息")};
if(/^开始日期/.test(__fsL106056.f))return {__r:1,v:("账单查询")};
if(/^单号\s*时间/.test(__fsL106056.f))return {__r:1,v:("账单列表")};
if(/^[a-zA-Z][\w-]*$/.test(__fsL106056.f))return {__r:1,v:("页面")};
__fsL106056.m=__fsL106056.m;
if((__fsL106056.m=__fsL106056.f.match(/^打印机（\d+ 台）$/)))return {__r:1,v:("打印机列表")};
}
function __fsc106058(__fsL106056){
if((__fsL106056.m=__fsL106056.f.match(/^打印记录（\d+ 条）$/)))return {__r:1,v:("打印记录列表")};
if((__fsL106056.m=__fsL106056.f.match(/^菜品设置（\d+ 道）$/)))return {__r:1,v:("菜品列表")};
if(/^菜品分类设置（/.test(__fsL106056.f))return {__r:1,v:("菜品分类")};
if(/^桌台设置 · 桌台管理（/.test(__fsL106056.f))return {__r:1,v:("桌台管理")};
if(/^店面接入设备（/.test(__fsL106056.f))return {__r:1,v:("接入设备")};
if(/^AP网络情况（/.test(__fsL106056.f))return {__r:1,v:("AP网络")};
if(/^网络监控设置向导（/.test(__fsL106056.f))return {__r:1,v:("设置向导")};
if(/^单据编辑 · /.test(__fsL106056.f))return {__r:1,v:(railShort(__fsL106056.f.replace(/^单据编辑 · /,""))+"编辑")};
__fsL106056.x=(__fsL106056.f.replace(/（[^）]*）\s*$/,"").replace(/\([^)]*\)\s*$/,"").trim());
__fsL106056.x=(__fsL106056.x.split(/\s*[·/]\s*/)[0]||__fsL106056.x).trim();
return {__r:1,v:(__fsL106056.x||__fsL106056.f)};
}
function railShort(s,id){var __fsL106056={__this:this,__args:arguments};__fsL106056.s=s;__fsL106056.id=id;var __hs=[__fsc106057,__fsc106058];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106056);if(__o&&__o.__r)return __o.v}}
function railTipOf(full,dataFull){
 var f=railFull(full),d=railFull(dataFull||full);
 return RAIL_TIP[f]||RAIL_TIP[d]||(railShort(d)!==f?f:"")}
function railAttrs(full,dataFull){
 var f=railFull(full),d=railFull(dataFull||full),tip=railTipOf(f,d);
 return ' data-full="'+esc(d)+'" aria-label="'+esc(f)+'"'
  +(tip?' data-tip="'+esc(tip)+'" title="'+esc(tip)+'"':"")}
function railSetAttrs(el,full,id){
 var f=railFull(full),tip=railTipOf(f,f);
 el.setAttribute("data-full",f);el.setAttribute("aria-label",f);
 if(tip){el.setAttribute("data-tip",tip);el.setAttribute("title",tip)}}
function railLabel(full,id){
 return '<span class="rail-label">'+esc(railShort(full,id))+"</span>"}
