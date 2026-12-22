function __fsc1607(L){
L.h+='<div class="order-side"><div class="card cart"><div class="cart-scroll">'
  +'<div class="cart-sel-head"><h3>本桌订单</h3><span class="grow"></span>'
  +'<label class="cart-sel-all"><input type="checkbox" id="cartSelAll" onchange="cartSelAllToggle(this)"'
  +(L._selAll>0&&L._selN===L._selAll?" checked":"")+(L._selN>0&&L._selN<L._selAll?' data-partial="1"':"")
  +'>全选</label><span class="muted" id="cartSelCount">已选 '+L._selN+' 道'+(L._selN?'（'+cartMixText(cartSelItems(L.t))+'）':'')+'</span></div>'
  +cartHtml(L.t.order,"table")+modeOpsHtml("table",L.t)
  +'<div class="row" style="margin-top:12px"><span>合计</span><span class="grow"></span><span class="money" style="font-size:22px">'+money(orderTotal(L.t.order))+"</span></div>"
  +'<div class="row" style="margin-top:10px;gap:8px"><span>整单备注</span><input id="wholeNote" style="flex:1;min-width:0" placeholder="如 免辣 / 少盐 / 生日 / 打包" value="'+esc(L.t.wholeNote||"")+'" oninput="wholeNoteInput(this.value)"></div>'
  +'</div>'
  +'<div class="row order-main-actions" style="margin-top:12px"><button class="btn teal big grow" data-act="send-order">'+esc(btnLabel("sendOrder"))+'</button>'
  +'<button class="btn pri big grow checkout-main" data-act="checkout">'+esc(btnLabel("checkout"))+' <small>F4</small></button>'
  +'<button class="btn prebill big grow prebill-small" data-act="print-bill" title="预结单 Ctrl+P">预结单<small>Ctrl+P</small></button></div>'
  +'</div><div class="cart-rail-wrap"><div class="cart-rail">'
  +L._railOpsHtml
  +'<button class="btn" data-act="transfer-dish">转菜</button>'
  +'<button class="btn" data-act="gift-list">赠菜</button>'
  +'<button class="btn red" data-act="return-all">整单退菜</button>'
  +'<button class="btn" data-act="hold-table">挂单<small>Ctrl+S</small></button>'
  +'<button class="btn red" data-act="return-list" title="退菜：选一道菜退掉">退菜</button>'
  +'<button class="btn" data-act="print-query">查询单</button>'
  +'<button class="btn" data-act="urge">催菜<small>Ctrl+U</small></button>'
  +'<button class="btn" data-act="pack-order" title="打包：勾选菜打包，没勾整桌打包，再点取消">打包</button>'
  +'<button class="btn" data-act="disc-order" title="折扣：勾选菜品单品打折">折扣</button>'
  +'<button class="btn" data-act="reprint-order" title="补打：可选补打后厨单、客看单">补打</button>'
  +'<button class="btn" data-act="table-wait" title="全单等叫：本桌菜后厨先别做，等叫起再做">'
  +((function(){var _e=(L.t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)&&!cartServed(i)});return _e.length&&_e.every(function(i){return i.waitCall})})()?"取消全单等叫":"全单等叫")+'</button>' 
  +'<button class="btn" data-act="move-table" title="转台 Ctrl+Shift+T · 合台 Ctrl+Shift+M">转台/并台<small>Ctrl+Shift+T</small></button>'
  +(linkMembers(L.t).length?'<button class="btn" data-act="unlink">解除联台</button>':"")
  +'</div><button class="btn cart-rail-more" data-act="cart-rail-more" data-id="'+L.t.id+'">更多</button></div></div></div>';
return {__r:1,v:(L.h+fastCallDrawerHtml())}
}
function vOrder(t){var L={__this:this,__args:arguments};L.t=t;var __hs=[__fsc1606,__fsc1607];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1605(L){
if(!Array.isArray(L.order))return {__r:1,v:(L.order)}
L.seen=({});
L.order.forEach(function(i){if(!i||typeof i!=="object")return;
  if(!i.key||!/^[A-Za-z0-9_|\-]+$/.test(i.key)||L.seen[i.key])i.key=uid("i");L.seen[i.key]=1});
return {__r:1,v:(L.order)}
}
function repairOrderKeys(order){var L={__this:this,__args:arguments};L.order=order;var __hs=[__fsc1605];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1604(L){
try{
 (S.tables||[]).forEach(function(t){repairOrderKeys(t.order)});
 repairOrderKeys(S.fastCart);
 (S.holds||[]).forEach(function(h){repairOrderKeys(h.items)});
 (S.reservations||[]).forEach(function(r){repairOrderKeys(r.preItems)});
}catch(e){}
}
function repairAllOrderKeys(){var L={__this:this,__args:arguments};var __hs=[__fsc1604];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc102054(__fsL102053){
__fsL102053.qty=__fsL102053.qty||1;
if(__fsL102053.d.remainQty!=null){
  if(__fsL102053.d.remainQty<=0){__fsL102053.d.soldout=true;__fsL102053.d.soldoutByQty=true;toast(__fsL102053.d.name+" 已沽清");return {__r:1,v:undefined};}
  if(__fsL102053.qty>__fsL102053.d.remainQty){toast(__fsL102053.d.name+" 只剩 "+__fsL102053.d.remainQty+" 份");__fsL102053.qty=__fsL102053.d.remainQty}
  __fsL102053.d.remainQty-=__fsL102053.qty;if(__fsL102053.d.remainQty<=0){__fsL102053.d.remainQty=0;__fsL102053.d.soldout=true;__fsL102053.d.soldoutByQty=true}}
__fsL102053.pcfg=(ensurePriceCfg());
if(__fsL102053.pcfg.minQtyOn&&__fsL102053.d.minQty>1&&__fsL102053.qty<__fsL102053.d.minQty)__fsL102053.qty=__fsL102053.d.minQty;
if(__fsL102053.table===undefined){__fsL102053._ct=((typeof curTable!=="undefined"&&curTable)?tableById(curTable):null);
  __fsL102053.table=(__fsL102053._ct&&__fsL102053.order===__fsL102053._ct.order)?__fsL102053._ct:null}
__fsL102053.pn=(dishPriceNow(__fsL102053.d,__fsL102053.table));
__fsL102053.unit=(__fsL102053.spec?__fsL102053.spec.price:__fsL102053.pn.price);
__fsL102053.label=(__fsL102053.spec?__fsL102053.spec.label:__fsL102053.pn.label);
}
function __fsc102055(__fsL102053){
__fsL102053.key=(__fsL102053.d.id+"|"+(__fsL102053.note||"")+"|"+(__fsL102053.weight||"")+"|"+(__fsL102053.label||""));
repairOrderKeys(__fsL102053.order);
}
function __fsc102056(__fsL102053){
__fsL102053.ex=(__fsL102053.order.filter(function(i){return i.dishId===__fsL102053.d.id&&(i.note||"")===(__fsL102053.note||"")
   &&(i.weight||0)===(__fsL102053.weight||0)&&(i.priceLabel||"")===(__fsL102053.label||"")&&i.status==="new"&&!isGiftItem(i)})[0]);
}
function __fsc102057(__fsL102053){
if(!__fsL102053.ex&&__fsL102053.order.some(function(i){return i.key===__fsL102053.key}))__fsL102053.key=__fsL102053.key+"|"+uid("i");
if(__fsL102053.ex){
  __fsL102053.nq=(__fsL102053.ex.qty+__fsL102053.qty);
  if(__fsL102053.pcfg.maxQtyOn&&__fsL102053.d.maxQty>0&&__fsL102053.nq>__fsL102053.d.maxQty){
   toast(__fsL102053.d.name+" 每单限购 "+__fsL102053.d.maxQty+" 份");__fsL102053.nq=__fsL102053.d.maxQty}
  __fsL102053.ex.qty=__fsL102053.nq;return {__r:1,v:undefined};}
if(__fsL102053.pcfg.maxQtyOn&&__fsL102053.d.maxQty>0&&__fsL102053.qty>__fsL102053.d.maxQty){
  toast(__fsL102053.d.name+" 每单限购 "+__fsL102053.d.maxQty+" 份");__fsL102053.qty=__fsL102053.d.maxQty}
}
function __fsc102058(__fsL102053){
__fsL102053.order.push({key:__fsL102053.key,dishId:__fsL102053.d.id,
  name:__fsL102053.d.name+(__fsL102053.spec?"（"+__fsL102053.spec.label+"）":"")+(__fsL102053.weight?"（"+__fsL102053.weight+"斤）":""),
  price:(__fsL102053.spec&&__fsL102053.spec.exactPrice)?__fsL102053.unit:(__fsL102053.weight?Math.round(__fsL102053.unit*__fsL102053.weight*100)/100:__fsL102053.unit),
  basePrice:__fsL102053.d.price,priceLabel:__fsL102053.label||"",
  qty:__fsL102053.qty,note:__fsL102053.note||"",status:"new",weight:__fsL102053.weight||0});
}
function addToOrder(order,d,qty,note,weight,spec,table){var __fsL102053={__this:this,__args:arguments};__fsL102053.order=order;__fsL102053.d=d;__fsL102053.qty=qty;__fsL102053.note=note;__fsL102053.weight=weight;__fsL102053.spec=spec;__fsL102053.table=table;var __hs=[__fsc102054,__fsc102055,__fsc102056,__fsc102057,__fsc102058];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102053);if(__o&&__o.__r)return __o.v}}
function specModal(d,ctx){
 var specs=[["小份",d.specSmall],["中份",d.specMid],["大份",d.specLarge]]
  .filter(function(x){return x[1]>0});
 showModal("<h2>"+esc(d.name)+" · 选规格</h2>"
  +'<div class="row" style="flex-wrap:wrap">'
  +specs.map(function(x){
    return '<button class="btn big grow" data-act="spec-add" data-id="'+d.id
     +'" data-ctx="'+ctx+'" data-label="'+x[0]+'" data-price="'+x[1]+'">'
     +x[0]+" "+money(x[1])+"</button>"}).join("")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>')}
/* ---------- 预订预点菜：和开台点菜同一套选菜，存到预订单上，到店自动带入 ---------- */
function selA(v,cur){return v===cur?" selected":""}
function preRes(){return preOrderCtx&&preOrderCtx.resId
 ?S.reservations.filter(function(r){return r.id===preOrderCtx.resId})[0]:null}
function parsePreOrderText(text){
 var items=[];
 String(text||"").split(/[、,，]/).forEach(function(part){
  part=part.trim();if(!part)return;
  var m=part.match(/^(.+?)(?:×|x|\*)(\d+)?$/i);
  var dname=m?m[1].trim():part,qty=m&&m[2]?parseInt(m[2],10):1;
  var dish=S.dishes.filter(function(d){return d.name===dname})[0];
  if(dish)addToOrder(items,dish,qty,"");
  else items.push({key:uid("pre"),dishId:"",name:dname,price:0,qty:qty,
   note:"菜单里没有这道菜",status:"new",weight:0})});
 return items}
function ensurePreItems(r){
 if(!Array.isArray(r.preItems))r.preItems=parsePreOrderText(r.preOrder);
 return r.preItems}
function preItems(){
 if(preOrderCtx&&!preOrderCtx.draft){var r=preRes();if(r)return ensurePreItems(r)}
 return rvDraftPre}
function preOrderText(items){
 return (items||[]).filter(function(i){return i.status!=="returned"})
  .map(function(i){return i.name.replace(/（[\d.]+斤）$/,"")+"×"+i.qty
   +(isGiftItem(i)?"（赠）":"")}).join("、")}
function syncPreOrder(r){
 if(!r)return;var items=ensurePreItems(r);
 r.preOrder=preOrderText(items);
 r.preAmount=Math.round(orderTotal(items)*100)/100}
function openPreOrder(resId,from){
 var r=S.reservations.filter(function(x){return x.id===resId})[0];if(!r)return;
 ensurePreItems(r);syncPreOrder(r);
 preOrderCtx={resId:resId,from:from||(view==="biz"?"biz":"reserve")};
 catF="全部";dishQ="";dishLimit=48;
 view="reserve";render();viewTop()}
/* 已预订桌台点开：不开台，先看预订信息和预点菜品，再选预点菜/到店开台/现在开台 */
function todayResOfTable(name){
 return resOfDay(localToday()).filter(function(r){return r.table===name})}
function __fsp102060(__fsL102059){return (["门店",(S.store&&S.store.name)||"本店"])}
function __fsp102061(__fsL102059){return (["接单人",(__fsL102059.main.sales||"小王")+" · "+(__fsL102059.main.source||"电话")+" · 我接过ta "+__fsL102059._mine+" 单"])}
function __fsp102062(__fsL102059){return (["客人",__fsL102059.main.name+" "+(__fsL102059.main.gender||"")+(__fsL102059.main.phone?" · "+__fsL102059.main.phone:"")])}
function __fsp102063(__fsL102059){return (["客户维护人",(__fsL102059._dc&&__fsL102059._dc.owner)||__fsL102059.main.sales||"店长"])}
function __fsp102064(__fsL102059){return (["餐单类型 / 宴会",(__fsL102059.main.menuType||"普通用餐")+" · "+(__fsL102059.main.banquet||"散客")])}
function __fsp102065(__fsL102059){return (["已安排桌 / 摆台",__fsL102059.tname+" · 摆台 "+(__fsL102059.main.tableCount||1)+" 桌"])}
function __fsp102066(__fsL102059){return (["订金",__fsL102059.main.deposit?money(__fsL102059.main.deposit)+" · "+(__fsL102059.main.depositStatus||"未收"):"未收"])}
function __fsp102067(__fsL102059){return (["餐标 / 预估",(__fsL102059.main.people?money(Math.round((__fsL102059.main.estAmount||0)/__fsL102059.main.people))+"/人":"—")
   +" · 预估 "+(__fsL102059.main.estAmount?money(__fsL102059.main.estAmount):"—")])}
function __fsc102068(__fsL102059){
__fsL102059.list=(__fsL102059.r?[__fsL102059.r]:(__fsL102059.t?todayResOfTable(__fsL102059.t.name):[]));
__fsL102059.main=(__fsL102059.list[0]||null);
__fsL102059.tname=(__fsL102059.t?__fsL102059.t.name:(__fsL102059.main?__fsL102059.main.table:""));
__fsL102059.head=('<h2>'+esc(__fsL102059.tname)+' <span class="badge b-free">空闲</span>'
  +' <span class="badge b-res">已预订</span></h2>');
if(!__fsL102059.main){
  showModal(__fsL102059.head
   +'<p class="muted">这桌已设为预订，还没登记客人信息。登记后点开就能看预订信息、预点菜品。</p>'
   +'<div class="foot">'
   +(__fsL102059.t?'<button class="btn" data-act="reserve" data-id="'+__fsL102059.t.id+'">取消预订</button>'
      +'<button class="btn" data-act="open-now" data-id="'+__fsL102059.t.id+'">现在开台</button>':"")
   +'<button class="btn" data-act="close">关闭</button>'
   +'<button class="btn pri big" data-act="reserve-register" data-name="'+esc(__fsL102059.tname)+'">登记预订信息</button>'
   +'</div>');return {__r:1,v:undefined};}
ensurePreItems(__fsL102059.main);
syncPreOrder(__fsL102059.main);
__fsL102059.items=(ensurePreItems(__fsL102059.main).filter(function(i){return i.status!=="returned"}));
__fsL102059._dc=(resCustOf(__fsL102059.main));
__fsL102059._mine=(S.reservations.filter(function(x){return x.sales===__fsL102059.main.sales
   &&((__fsL102059.main.phone&&x.phone===__fsL102059.main.phone)||x.name===__fsL102059.main.name)}).length);
__fsL102059.info=([__fsp102060(__fsL102059),__fsp102061(__fsL102059),__fsp102062(__fsL102059),(["客户标签",custTagLabel(__fsL102059._dc,__fsL102059.main)]),__fsp102063(__fsL102059),(["最近消费",custHistText(__fsL102059._dc,__fsL102059.main)]),(["到店时间",__fsL102059.main.date+" "+__fsL102059.main.time+" · "+__fsL102059.main.people+"人 · "
   +(typeof marketNameAt==="function"?marketNameAt(__fsL102059.main.time):"")]),__fsp102064(__fsL102059),__fsp102065(__fsL102059),(["核餐 / 客到",(__fsL102059.main.checkStatus==="已确认"?"核餐：已确认":"未核餐")
   +" · "+(__fsL102059.main.guestArrived?"客已到":"未客到")]),__fsp102066(__fsL102059),__fsp102067(__fsL102059)]);
if(__fsL102059.main.unit||__fsL102059.main.signUnit)__fsL102059.info.push(["客户单位",(__fsL102059.main.unit||__fsL102059.main.signUnit)
   +(__fsL102059.main.dept?" · "+__fsL102059.main.dept:"")+(__fsL102059.main.title?" · "+__fsL102059.main.title:"")]);
if(__fsL102059.main.signUnit)__fsL102059.info.push(["签单",__fsL102059.main.signUnit+" · "+(__fsL102059.main.signStatus||"")]);
if(__fsL102059.main.note)__fsL102059.info.push(["备注",__fsL102059.main.note]);
__fsL102059.h=(__fsL102059.head+'<div class="info-grid">'
  +__fsL102059.info.map(function(x){return '<div><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>'}).join("")
  +'</div><h3 style="margin:14px 0 8px">预点菜品'
  +(__fsL102059.items.length?"（"+__fsL102059.items.reduce(function(n,i){return n+i.qty},0)+" 份 · "+money(orderTotal(__fsL102059.items))+"）":"")
  +'</h3>'
  +(__fsL102059.items.length?__fsL102059.items.map(function(i){
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(i.name)+'</b> × '+i.qty
      +(isGiftItem(i)?' <span class="badge b-res">赠菜</span>':"")
      +(i.note?'<br><span class="muted">'+esc(i.note)+'</span>':"")+'</span>'
      +'<span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")
    :'<p class="muted">还没预点菜，点下面「预点菜」像开台一样选菜，到店自动带入这桌订单。</p>'));
if(__fsL102059.list.length>1)__fsL102059.h+='<h3 style="margin:14px 0 8px">这桌还有 '+ (__fsL102059.list.length-1) +' 单预订</h3>'
  +__fsL102059.list.slice(1).map(function(x){
    ensurePreItems(x);syncPreOrder(x);
    return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
     +'<span class="grow"><b>'+esc(x.time)+" "+esc(x.name)+'</b> '+x.people+'人'
     +(x.preOrder?'<br><span class="muted">预点菜 '+esc(x.preOrder)+" · "+money(x.preAmount)+'</span>':"")
     +'</span><button class="mini" data-act="reserve-info" data-id="'+x.id+'">看信息</button>'
     +'<button class="mini" data-act="reserve-preorder" data-id="'+x.id+'">预点菜</button></div>'}).join("");
}
function __fsc102069(__fsL102059){
__fsL102059.h+='<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:14px">'
  +(__fsL102059.main.phone?'<a class="btn" href="tel:'+esc(__fsL102059.main.phone)+'">📞 '+esc(__fsL102059.main.phone)+'</a>':"")
  +'<button class="btn" data-act="reserve-sms" data-id="'+__fsL102059.main.id+'">发短信（未接通·入队列）</button>'
  +(__fsL102059.main.status==="待到店"&&__fsL102059.main.checkStatus!=="已确认"
    ?'<button class="btn pri" data-act="res-check" data-id="'+__fsL102059.main.id+'">核餐</button>':"")
  +'<button class="btn" data-act="res-custfile" data-id="'+__fsL102059.main.id+'">客户档案</button>'
  +'<button class="btn" data-act="reserve-invite" data-id="'+__fsL102059.main.id+'">邀请函</button>'
  +'<button class="btn" data-act="res-history" data-id="'+__fsL102059.main.id+'">历史订单</button>'
  +'<button class="btn" data-act="res-edit-time" data-id="'+__fsL102059.main.id+'">修改订单时间</button>'
  +'</div><div class="foot">'
  +(__fsL102059.main.status==="待到店"&&!__fsL102059.main.guestArrived
    ?'<button class="btn teal big" data-act="res-guest-arrive" data-id="'+__fsL102059.main.id+'">客到</button>':"")
  +(__fsL102059.main.status==="待到店"
    ?'<button class="btn danger" data-act="reserve-cancel" data-id="'+__fsL102059.main.id+'">撤单</button>'
     +'<button class="btn" data-act="res-move-table" data-id="'+__fsL102059.main.id+'">调桌</button>':"")
  +(__fsL102059.t?'<button class="btn" data-act="open-now" data-id="'+__fsL102059.t.id+'">现在开台</button>':"")
  +'<button class="btn" data-act="close">关闭</button>'
  +(__fsL102059.main.date===localToday()
    ?'<button class="btn teal big" data-act="reserve-arrive" data-id="'+__fsL102059.main.id+'">客人到店 · 开台</button>':"")
  +'<button class="btn pri big" data-act="reserve-preorder" data-id="'+__fsL102059.main.id+'">'
  +(__fsL102059.items.length?"继续预点菜":"预点菜")+'</button></div>';
showModal(__fsL102059.h,true,"res-info-modal")
}
function reservedInfoModal(t,r){var __fsL102059={__this:this,__args:arguments};__fsL102059.t=t;__fsL102059.r=r;var __hs=[__fsc102068,__fsc102069];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102059);if(__o&&__o.__r)return __o.v}}
function __fsp102072(__fsL102070){return (rvDraftForm||{})}
function __fsp102074(__fsL102070){return (($("#rv-gender")||{}).value||"")}
function __fsp102075(__fsL102070){return (($("#rv-unit")||{}).value||"")}
function __fsp102076(__fsL102070){return (($("#rv-dept")||{}).value||"")}
function __fsp102077(__fsL102070){return (($("#rv-title")||{}).value||"")}
function __fsp102078(__fsL102070){return (($("#rv-custlevel")||{}).value||"")}
function __fsp102079(__fsL102070){return (($("#rv-menutype")||{}).value||"")}
function __fsp102080(__fsL102070){return (($("#rv-tablecount")||{}).value||"1")}
function __fsp102073(__fsL102070){return (({name:($("#rv-name").value),phone:($("#rv-phone").value),date:($("#rv-date").value),time:($("#rv-time").value),people:($("#rv-people").value),table:($("#rv-table").value),banquet:($("#rv-banquet").value),source:($("#rv-source").value),sales:($("#rv-sales").value),deposit:($("#rv-deposit").value),depositStatus:($("#rv-deposit-status").value),est:($("#rv-est").value),sign:($("#rv-sign").value),note:($("#rv-note").value),gender:__fsp102074(__fsL102070),unit:__fsp102075(__fsL102070),dept:__fsp102076(__fsL102070),title:__fsp102077(__fsL102070),custLevel:__fsp102078(__fsL102070),menuType:__fsp102079(__fsL102070),tableCount:__fsp102080(__fsL102070)}))}
function __fsp102071(__fsL102070){return ((Object).assign(({}),__fsp102072(__fsL102070),__fsp102073(__fsL102070)))}
function __fsc102081(__fsL102070){
if(!$("#rv-name"))return {__r:1,v:undefined};
void((rvDraftForm = __fsp102071(__fsL102070)));
}
function captureRvForm(){var __fsL102070={__this:this,__args:arguments};var __hs=[__fsc102081];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102070);if(__o&&__o.__r)return __o.v}}
function __fsc1603(L){
L.draft=(!!(preOrderCtx&&preOrderCtx.draft));L.r=(L.draft?null:preRes());
if(!L.draft&&!L.r){preOrderCtx=null;return {__r:1,v:(vReserve())}}
L.items=(preItems());
if(L.r)syncPreOrder(L.r);
L.f=(rvDraftForm||{});
L.title=(L.draft?"预点菜 · "+(L.f.table||"新预订"):"预点菜 · "+L.r.table+" "+L.r.name);
L.sub=(L.draft?((L.f.date||resDate)+" "+(L.f.time||"")+" "+(L.f.people||"")+"人 · 选完回去点「添加预订」一起保存")
  :(L.r.date+" "+L.r.time+" "+L.r.people+"人 · "+(L.r.banquet||"散客")
   +(L.r.phone?" · "+L.r.phone:"")+(L.r.note?" · "+L.r.note:"")
   +" · 到店接待自动带入这桌订单"));
L.cats=(S.cats.slice());
if(L.cats.indexOf("全部")<0){L._ai=(L.cats.indexOf("套餐"));L.cats.splice(L._ai>=0?L._ai+1:L.cats.length,0,"全部")}
L.h=('<div class="row" style="margin-bottom:12px">'
  +'<button class="btn" data-act="pre-back">← 返回'
  +(preOrderCtx&&preOrderCtx.from==="biz"?"桌台":"预订")+'</button>'
  +'<b>'+esc(L.title)+"</b>"
  +'<span class="badge b-res">已预订</span>'
  +'<span class="muted">'+esc(L.sub)+"</span>"
  +'<span class="grow"></span><button class="voice" id="voiceBtn" data-act="voice" data-ctx="pre">AI语音点餐</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish" data-ctx="pre">＋ 临时菜</button>':"")+"</div>");
L.h+='<div class="orderwrap"><div class="order-main">'
  +dishSearchUnitHtml("dish",dishQ,'<input id="dishSearch" class="grow dish-search-big" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(dishQ)+'" oninput="dishSearchInput(this.value)">','<button class="btn" data-act="search-dish">搜索</button>')
  +'<div class="cats">'+L.cats.map(function(c){return '<button data-act="cat" data-c="'+esc(c)+'" class="'+(catF===c?"on":"")+'">'+esc(c)+(catF===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(catF,dishQ,"add-pre",preMarketTable())+"</div>";
L.h+='<div class="order-side"><div class="card cart"><h3>预点菜清单</h3>'+cartHtml(L.items,"pre")
  +'<div class="row" style="margin-top:12px"><span>预点菜合计</span><span class="grow"></span>'
  +'<span class="money" style="font-size:22px">'+money(orderTotal(L.items))+"</span></div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big grow" data-act="pre-back">'
  +(L.draft?"选好了，回去填预订":"保存预点菜")+"</button></div>"
  +'<div class="row" style="margin-top:10px">'
  +(L.items.length?'<button class="btn grow" data-act="pre-clear">清空预点菜</button>':"")
  +(L.r?'<button class="btn grow" data-act="pre-new-res">这桌再加一单预订</button>':"")
  +"</div></div></div></div>";
return {__r:1,v:(L.h)}
}
function vPreOrder(){var L={__this:this,__args:arguments};var __hs=[__fsc1603];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 预订电话接口：来电显示弹屏，点接预订把号码姓名带进预订表单 */
function __fsc102083(__fsL102082){
ensureReserveCfg();
__fsL102082.cust=(__fsL102082.phone?custByPhoneOrName(__fsL102082.phone,""):null);
__fsL102082.member=(__fsL102082.phone?(S.members||[]).filter(function(m){return m.phone===__fsL102082.phone})[0]:null);
__fsL102082.lab=(custRiskLabel(__fsL102082.cust));
__fsL102082.pend=(S.reservations.filter(function(r){return r.status==="待到店"
   &&((__fsL102082.phone&&r.phone===__fsL102082.phone)||(__fsL102082.cust&&r.name===__fsL102082.cust.name))})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})[0]);
__fsL102082.lastRes=(__fsL102082.cust?S.reservations.filter(function(r){
   return r.name===__fsL102082.cust.name||(__fsL102082.cust.phone&&r.phone===__fsL102082.cust.phone)})
  .sort(function(a,b){return a.date<b.date?1:-1})[0]:null);
}
function __fsc102084(__fsL102082){
showModal('<h2>📞 来电显示 · 接预订</h2><div class="call-card">'
  +'<div class="info-grid">'
  +'<div><div class="l">来电号码</div><div class="v" style="font-size:22px">'+esc(__fsL102082.phone||"未知号码")+"</div></div>"
  +'<div><div class="l">客户</div><div class="v">'+esc(__fsL102082.cust?__fsL102082.cust.name:__fsL102082.member?__fsL102082.member.name:"新客人")+"</div></div>"
  +(__fsL102082.cust?'<div><div class="l">等级/归属</div><div class="v">'+esc(__fsL102082.cust.level)+" · "+esc(__fsL102082.cust.owner)+"</div></div>"
    +'<div><div class="l">信用/风控</div><div class="v">'+__fsL102082.cust.credit+" 分 · "+__fsL102082.lab[0]+"</div></div>"
    +'<div><div class="l">累计消费/到店</div><div class="v">'+money(__fsL102082.cust.totalSpent)+" · "+__fsL102082.cust.visitCount+" 次</div></div>"
    +'<div><div class="l">最近到店</div><div class="v">'+esc(__fsL102082.cust.lastVisit||"—")+"</div></div>":"")
  +(__fsL102082.member?'<div><div class="l">会员</div><div class="v">'+esc(__fsL102082.member.level)+" · 余额 "+money(__fsL102082.member.balance)+"</div></div>":"")
  +(__fsL102082.pend?'<div><div class="l">待到店预订</div><div class="v">'+esc(__fsL102082.pend.date)+" "+esc(__fsL102082.pend.time)+" "
    +esc(__fsL102082.pend.table)+" "+__fsL102082.pend.people+"人</div></div>":"")
  +"</div>"
  +(__fsL102082.cust?'<p class="muted">忌口：'+esc(__fsL102082.cust.taboo||"—")+" · 偏好："+esc(__fsL102082.cust.pref||"—")
    +(__fsL102082.cust.company?" · 单位："+esc(__fsL102082.cust.company):"")
    +(__fsL102082.lastRes?"<br>最近预订："+esc(__fsL102082.lastRes.date)+" "+esc(__fsL102082.lastRes.time)+" "
      +esc(__fsL102082.lastRes.table)+" "+esc(__fsL102082.lastRes.banquet||"")+"（"+esc(__fsL102082.lastRes.status)+"）":"")
    +(__fsL102082.pend&&__fsL102082.pend.preOrder?"<br>已预点菜："+esc(__fsL102082.pend.preOrder)+" · "+money(__fsL102082.pend.preAmount):"")
    +(__fsL102082.lab[0]==="黑名单"?"<br><b>风控提示：黑名单客户，订座必须先收押金。</b>":"")
    +"</p>":'<p class="muted">新客人，接预订保存后自动建客户档案。</p>')
  +'<div class="foot"><button class="btn" data-act="close">挂断</button>'
  +'<button class="btn" data-act="call-miss" data-id="'+(__fsL102082.cust?__fsL102082.cust.id:"")+'" data-phone="'+esc(__fsL102082.phone||"")+'">未接</button>'
  +(__fsL102082.pend?'<button class="btn" data-act="reserve-preorder" data-id="'+__fsL102082.pend.id+'">给已订桌预点菜</button>':"")
  +'<button class="btn pri big" data-act="call-book" data-id="'+(__fsL102082.cust?__fsL102082.cust.id:"")+'" data-phone="'+esc(__fsL102082.phone||"")+'">接预订</button>'
  +"</div></div>")
}
function incomingCallModal(phone){var __fsL102082={__this:this,__args:arguments};__fsL102082.phone=phone;var __hs=[__fsc102083,__fsc102084];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102082);if(__o&&__o.__r)return __o.v}}
function comboModal(d,ctx){
 var sides=S.dishes.filter(function(x){return x.cat==="素菜"||x.cat==="凉菜"});
 var pick=sides[Math.floor(Math.random()*sides.length)];
 var fixed=(d.comboSideMode==="fixed")?(d.comboFixed||[]).map(function(id){return dishById(id)}).filter(Boolean):[];
 showModal("<h2>"+esc(d.name)+"</h2>"
 +(safeQr(d.img)?'<img src="'+esc(safeQr(d.img))+'" alt="'+esc(d.name)
   +'" style="width:100%;height:160px;object-fit:cover;border-radius:14px;margin-bottom:12px">':"")
 +'<div class="card"><b>套餐明细'+(d.comboType?" · "+esc(d.comboType):"")+'</b>'
 +((d.comboItems||[]).length
   ?'<div style="margin-top:6px"><span class="muted">固定菜品</span>'
    +(d.comboItems||[]).map(function(id){var x=dishById(id);return x?'<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'+esc(x.name)+'</span><span class="muted">'+esc(x.cat||"")+'</span><span>x1</span></div>':""}).join("")+'</div>'
   :"")
 +(d.combo?'<div style="margin-top:6px">'+String(d.combo).split(/[；;]/).map(function(seg){return seg.trim()?'<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'+esc(seg.trim())+'</span></div>':""}).join("")+'</div>':'<div style="margin-top:6px">按套餐内容出餐</div>')
 +((d.taste||d.method)?'<div class="muted" style="margin-top:6px">'
   +esc([d.taste,d.method].filter(Boolean).join(" · "))+"</div>":"")+'</div>'
 +(fixed.length
   ?'<div class="card"><b>固定配菜</b><div id="comboPick" data-fixed="1" style="font-size:17px;margin:6px 0">'+esc(fixed.map(function(x){return x.name}).join("、"))+'</div></div>'
   :'<div class="card"><b>随机配菜</b><div id="comboPick" style="font-size:17px;margin:6px 0">'+esc(pick?pick.name:"")+'</div>'
   +'<button class="btn" data-act="combo-reroll">重新抽选</button> </div>')
 +'<label class="f"><span>加价换菜 / 备注</span><input id="combo-note" placeholder=""></label>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="combo-add" data-id="'+d.id+'" data-ctx="'+ctx+'">加入订单 '+money(d.price)+"</button></div>");
}
function weighModal(d,ctx){
 var unit=scaleUnit(),init=0;
 showModal("<h2>称重 · "+esc(d.name)+"</h2><p class='muted'>电子秤："+esc(S.settings.scaleBrand)+" · "+esc(S.settings.scaleConn)+"</p>"
 +'<div class="callnum" id="scaleRead" style="font-size:52px">0.00 '+unit+'</div>'
 +'<div class="row" style="justify-content:center;margin:10px 0"><button class="btn teal" data-act="scale-auto">自动取重</button>'
 +(S.settings.scaleTare?'<button class="btn" data-act="scale-zero">去皮/清零</button>':"")+'</div>'
 +'<label class="f"><span>重量（'+unit+'）</span><input id="weigh-kg" type="number" min="0" step="0.01" inputmode="decimal" value="'+init.toFixed(unit==="克"?0:2)+'"></label>'
 +'<p>单价 '+money(d.price)+'/斤，应收 <b class="money" id="weighAmt" data-price="'+d.price+'">'+money(0)+"</b></p>"
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="weigh-add" data-id="'+d.id+'" data-ctx="'+ctx+'">确认加入</button></div>');
}
function tdRowHtml(first){
 return '<div class="td-row">'
 +'<label class="f td-c-name"><span>名称</span><input class="td-r-name" '+(first?'id="td-name" ':'')+'placeholder="如 客人自带鱼加工"></label>'
 +'<label class="f"><span>价格（元）</span><input class="td-r-price" '+(first?'id="td-price" ':'')+'type="number" min="0" step="0.01" value="'+(S.settings.tempPrice||0)+'"></label>'
 +'<label class="f"><span>会员价（不填同价）</span><input class="td-r-member" '+(first?'id="td-member" ':'')+'type="number" min="0" step="0.01" placeholder="同价格"></label>'
 +'<label class="f"><span>数量</span><input class="td-r-qty" '+(first?'id="td-qty" ':'')+'type="number" min="1" value="1"></label>'
 +(first?'<span></span>':'<button class="btn" data-act="temp-row-del" title="删掉这一道">删</button>')
 +'</div>'}
/* 临时菜预设模板：可预设多个，点菜时勾选多选一次加入 */
function tempPresets(){
 if(!Array.isArray(S.settings.tempPresets))S.settings.tempPresets=[];
 return S.settings.tempPresets}
function tpCatOptions(sel){
 var cats=S.cats.slice();
 if(sel&&cats.indexOf(sel)<0)cats.push(sel);
 return cats.map(function(c){
  return "<option "+(sel===c?"selected":"")+">"+esc(c)+"</option>"}).join("")}
