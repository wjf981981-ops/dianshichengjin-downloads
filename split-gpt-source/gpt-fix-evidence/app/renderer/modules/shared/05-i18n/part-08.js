/* split-deep2: modules/shared/05-i18n.js 第2527-2884行 (part 8/8), 须按 loader 顺序加载, 函数体逐字未改 */
function splitStkMovesForTransfer(it,moveQty){
 if(!it||!Array.isArray(it._stkMoves))return null;
 var orig=it.qty||1;
 if(moveQty>=orig){var all=JSON.parse(JSON.stringify(it._stkMoves));it._stkMoves=[];return all}
 var moved=it._stkMoves.map(function(m){
  var c=JSON.parse(JSON.stringify(m));
  c.qty=Math.round((m.qty||0)*moveQty/orig*1000)/1000;
  c.restored=Math.round((m.restored||0)*moveQty/orig*1000)/1000;
  if(m.amt!=null)c.amt=Math.round((m.amt||0)*moveQty/orig*100)/100;
  return c});
 it._stkMoves=it._stkMoves.map(function(m,i){
  var c=JSON.parse(JSON.stringify(m));
  c.qty=Math.round(((m.qty||0)-moved[i].qty)*1000)/1000;
  c.restored=Math.round(((m.restored||0)-moved[i].restored)*1000)/1000;
  if(m.amt!=null)c.amt=Math.round(((m.amt||0)-(moved[i].amt||0))*100)/100;
  return c});
 return moved}
function mergeStkMovesInto(dst,moves){
 if(!dst||!Array.isArray(moves)||!moves.length)return;
 if(!Array.isArray(dst._stkMoves))dst._stkMoves=[];
 moves.forEach(function(m){dst._stkMoves.push(JSON.parse(JSON.stringify(m)))})}
/* split-gpt: transferDishModal 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function __fsc105912(__fsL105911){
__fsL105911.mtb=(__fsL105911.tb&&__fsL105911.tb.link?tableById(__fsL105911.tb.link):__fsL105911.tb);
if(!__fsL105911.mtb){render();return {__r:1,v:undefined};}
selTableId=__fsL105911.tb.id;
expandedTableId="";
if(__fsL105911.pmode==="lock"){__fsL105911.mtb.locked=!__fsL105911.mtb.locked;
  log(__fsL105911.mtb.locked?"锁台":"解锁",tableLabel(__fsL105911.mtb));save();render();
  toast(tableLabel(__fsL105911.mtb)+(__fsL105911.mtb.locked?" 已锁台":" 已解锁"));return {__r:1,v:undefined};}
if(__fsL105911.pmode==="clear"){
  if(__fsL105911.mtb.status!=="busy"&&!__fsL105911.mtb.paidAt){toast(__fsL105911.mtb.name+" 是空闲桌，不用清台");render();return {__r:1,v:undefined};}
  if(__fsL105911.mtb.order.filter(function(i){return i.status==="sent"}).length&&orderTotal(__fsL105911.mtb.order)>0){
   toast(__fsL105911.mtb.name+" 有未结账菜品，先结账或退菜");render();return {__r:1,v:undefined};}
  render();
  showModal("<h2>清台 · "+esc(tableLabel(__fsL105911.mtb))+"</h2>"
   +'<p class="muted">清台后变空闲，订单清空。</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="table-clear-do" data-id="'+__fsL105911.mtb.id+'">确认清台</button></div>');
  return {__r:1,v:undefined};}
}
function __fsc105913(__fsL105911){
if(__fsL105911.pmode==="split"){
  if(__fsL105911.mtb.status!=="busy"){toast(__fsL105911.mtb.name+" 不在营业中，不能拆台");render();return {__r:1,v:undefined};}
  __fsL105911.free=(S.tables.filter(function(x){return x.status==="free"&&!x.link&&x.id!==__fsL105911.mtb.id}));
  if(!__fsL105911.free.length){toast("没有空桌可拆");render();return {__r:1,v:undefined};}
  render();
  window._splitTo=__fsL105911.free[0].id;
  showModal("<h2>拆台 · "+esc(tableLabel(__fsL105911.mtb))+"</h2>"
   +'<div class="muted" style="margin:8px 0">点选拆到的空桌</div>'
   +'<div class="grid-tables" style="max-height:30vh;overflow:auto">'
   +__fsL105911.free.map(function(x){return '<button class="table-card free'
     +(window._splitTo===x.id?" sel picked":"")
     +'" data-act="split-to-card" data-id="'+x.id+'" style="min-height:80px">'
     +(window._splitTo===x.id?'<span class="tbl-picked-badge">✓ 已选</span>':"")
     +'<div class="tbl-head">'+shapeHtml(x)+'<b class="tbl-name">'+esc(x.name)+"</b></div>"
     +'<div class="tbl-body"><div class="muted">'+esc(x.area||"")+" · 空闲</div></div></button>"}).join("")
   +"</div>"
   +'<div class="muted" style="margin:8px 0">勾选要拆走的菜</div>'
   +(__fsL105911.mtb.order||[]).map(function(it,i){
     return '<label class="row" style="gap:8px;padding:6px 0"><input type="checkbox" class="split-item" data-i="'+i+'">'
      +esc(it.name)+" ×"+it.qty+" "+money(it.price*it.qty)+"</label>"}).join("")
   +'<div class="row" style="gap:8px;padding:8px 0;flex-wrap:wrap;align-items:center"><label>新桌人数 <input type="number" id="split-people" min="1" max="'+Math.max(1,(__fsL105911.mtb.people||2)-1)+'" value="'+Math.max(1,Math.floor((__fsL105911.mtb.people||2)/2))+'" style="width:72px"></label>'
   +(__fsL105911.mtb.deposit?'<label>押金 '+money(__fsL105911.mtb.deposit)+' <select id="split-deposit-mode"><option value="ratio">按菜金额比例分</option><option value="stay">全部留原桌</option><option value="move">全部转新桌</option><option value="manual">手动金额</option></select></label><label>转新桌押金 <input type="number" id="split-deposit-amt" min="0" max="'+__fsL105911.mtb.deposit+'" step="0.01" value="0" style="width:92px"></label>':"")
   +(__fsL105911.mtb.memberId?'<label class="row" style="gap:6px"><input type="checkbox" id="split-member-copy">会员归属复制到新桌</label>':"")
   +"</div>"
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="table-split-do" data-id="'+__fsL105911.mtb.id+'">确认拆台</button></div>');
  return {__r:1,v:undefined};}
if(__fsL105911.mtb.status!=="busy"){toast(__fsL105911.mtb.name+" 不在营业中");render();return {__r:1,v:undefined};}
if(!(__fsL105911.mtb.order||[]).some(function(i){return i.status!=="returned"})){
  toast(__fsL105911.mtb.name+" 还没点菜");render();return {__r:1,v:undefined};}
}
function __fsc105914(__fsL105911){
if(__fsL105911.pmode==="checkout"){
  render();checkoutModal(__fsL105911.mtb.order,"table",tableLabel(__fsL105911.mtb),__fsL105911.mtb.deposit,__fsL105911.mtb.id)}
 else{
  enqueuePrint("预结单 "+tableLabel(__fsL105911.mtb),guestTicketText(__fsL105911.mtb,"prebill"),
   "前台",__fsL105911.mtb.area,{ticketType:"prebill"});
  __fsL105911.mtb.prebillAt=nowT();__fsL105911.mtb.prebillSig=orderSig(__fsL105911.mtb.order);
  log("预结单",tableLabel(__fsL105911.mtb));save();render();
  toast(tableLabel(__fsL105911.mtb)+" 预结单已送打印机，桌台变色提醒结账")}
}
function tablePickAction(pmode,tb){var __fsL105911={__this:this,__args:arguments};__fsL105911.pmode=pmode;__fsL105911.tb=tb;var __hs=[__fsc105912,__fsc105913,__fsc105914];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105911);if(__o&&__o.__r)return __o.v}}
var tblPickSel=[];
function __fsp105916(__fsL105915){return ((__fsL105915.mode==="merge"&&__fsL105915.t.status!=="busy")||(__fsL105915.mode==="split"&&__fsL105915.t.status!=="busy")
  ||((__fsL105915.mode==="checkout"||__fsL105915.mode==="prebill")&&__fsL105915.t.status!=="busy")
  ||(__fsL105915.mode==="clear"&&__fsL105915.t.status!=="busy"&&!__fsL105915.t.paidAt)
  ||(__fsL105915.mode==="link"&&__fsL105915.t.status==="reserved")||!!__fsL105915.t.link)}
function __fsp105917(__fsL105915){return ((__fsL105915.mode==="merge"||__fsL105915.mode==="link")&&(__fsL105915.t.locked||linkMembers(__fsL105915.t).length))}
function __fsc105918(__fsL105915){
__fsL105915.sel=(tblPickSel.indexOf(__fsL105915.t.id)>=0);
__fsL105915.dis=((__fsp105916(__fsL105915) || __fsp105917(__fsL105915)));
return {__r:1,v:('<button class="table-card '+__fsL105915.t.status+(__fsL105915.sel?" sel picked":"")+(__fsL105915.dis?" dim":"")
  +'" data-act="tbl-pick-card" data-m="'+__fsL105915.mode+'" data-id="'+__fsL105915.t.id+'"'
  +(__fsL105915.dis?' aria-disabled="true"':"")+' style="min-height:104px">'
  +(__fsL105915.sel?'<span class="tbl-picked-badge">✓ 已选</span>':"")
  +(__fsL105915.t.locked?'<span class="tbl-picked-badge" style="left:auto;right:8px;background:#c62828;color:#fff">🔒 已锁</span>':"")
  +'<div class="tbl-head">'+shapeHtml(__fsL105915.t)+'<b class="tbl-name">'+esc(__fsL105915.t.name)+"</b></div>"
  +'<div class="tbl-body"><div class="muted">'+esc(__fsL105915.t.area||"")+" · "
  +(__fsL105915.t.status==="busy"?"营业中":__fsL105915.t.status==="reserved"?"预订":"空闲")
  +(__fsL105915.t.paidAt?" · 已结账完":"")+"</div>"
  +((__fsL105915.t.order||[]).length?'<div class="muted">'+__fsL105915.t.order.length+"道菜 "
    +money(orderTotal(__fsL105915.t.order))+"</div>":"")
  +"</div></button>")};
}
function tblCardHtml(t,mode){var __fsL105915={__this:this,__args:arguments};__fsL105915.t=t;__fsL105915.mode=mode;var __hs=[__fsc105918];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105915);if(__o&&__o.__r)return __o.v}}
function tablePickModalKeep(mode){tablePickModal(mode,true)}
function tablePickModal(mode,keepSel){
 if(!keepSel)tblPickSel=[];
 var titles={checkout:"结账 · 点选桌台",prebill:"预结单 · 点选桌台",
  merge:"并台 · 点选营业中的桌（第一桌为主桌）",split:"拆台 · 点选营业中的桌",
  link:"联台 · 点选桌台（第一桌为主桌）",clear:"清台 · 点选营业中/已结账的桌",
  lock:"锁台 · 点选桌台（再点解锁）"};
 showModal("<h2>"+titles[mode]+"</h2>"
  +'<div class="grid-tables" style="max-height:56vh;overflow:auto">'
  +S.tables.map(function(t){return tblCardHtml(t,mode)}).join("")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +((mode==="merge"||mode==="link")
    ?'<span class="muted" id="tblPickCount">已选 '+tblPickSel.length+' 桌，至少选 2 桌</span>'
      +'<button class="btn pri big" id="tblPickOk" data-act="tbl-pick-ok" data-m="'+mode+'"'
      +(tblPickSel.length<2?" disabled":"")+'>确认'
      +(mode==="merge"?"并台":"联台")+"</button>":"")
  +"</div>",true)}
var sentViewTable="";
function __fsc4562(L){
L.sent=((L.t.order||[]).filter(function(i){return i.status==="sent"}));
L.news=((L.t.order||[]).filter(function(i){return i.status==="new"}));
L.batches=({});
L.sent.forEach(function(i){var b=i.sendBatch||1;(L.batches[b]=L.batches[b]||[]).push(i)});
L.h=('<div class="row" style="margin-bottom:12px"><button class="btn" data-act="back-tables">← 返回桌台</button>'
  +'<b style="font-size:21px">'+esc(tableLabel(L.t))+' · 已点菜品</b>'
  +'<span class="muted">'+L.t.people+'人 · 服务员 '+esc(L.t.waiter)+' · '+esc(L.t.openedAt)+' 开台</span><span class="grow"></span>'
  +'<button class="btn teal big" data-act="sent-add">＋ 继续加菜</button></div>');
Object.keys(L.batches).sort(function(a,b){return a-b}).forEach(function(b){
  var items=L.batches[b],bt=items[0].sentAt||"";
  L.h+='<div class="card" style="margin-bottom:12px"><h3>第'+b+'批送单'+(bt?' · '+esc(bt):"")+'</h3>'
   +items.map(function(i){
     var st=i.waitCall?'<span class="badge" style="background:#e0e7ff;color:#3730a3">等叫</span>'
       :i.called?'<span class="badge b-free">已叫起</span>'
       :i.slow?'<span class="badge b-pending">缓上</span>':'<span class="badge b-free">已送厨</span>';
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid #e5d9bd"><b class="grow" style="font-size:17px">'+esc(i.name)
      +(i.note?' <span class="muted" style="font-size:14px">'+esc(i.note)+'</span>':"")+'</b>'+st
      +'<span>x'+i.qty+'</span><span class="muted">'+money(i.price)+'/份</span>'
      +'<span class="money" style="width:90px;text-align:right">'+money(i.price*i.qty)+'</span>'
      +'<button class="mini" data-act="item-call" data-ctx="table" data-k="'+esc(i.key)+'">叫起</button>'
      +'<button class="mini red" data-act="return-dish" data-ctx="table" data-k="'+esc(i.key)+'" title="退菜 Ctrl+R" style="background:#fee4e2;color:#b42318;border:1px solid #f5b5b0;font-weight:800">退菜</button></div>'}).join("")
   +'</div>'});
if(!L.sent.length)L.h+='<div class="card"><p class="muted">还没有已送单的菜品</p></div>';
if(L.news.length)L.h+='<div class="card" style="margin-bottom:12px"><h3>待送单（未送厨）</h3>'
  +L.news.map(function(i){return '<div class="row" style="padding:6px 0"><span class="grow">'+esc(i.name)+(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")+'</span><span>x'+i.qty+'</span><span class="money" style="width:90px;text-align:right">'+money(i.price*i.qty)+'</span><button class="mini red" data-act="return-dish" data-ctx="table" data-k="'+esc(i.key)+'" style="background:#fee4e2;color:#b42318;border:1px solid #f5b5b0;font-weight:800">删除</button></div>'}).join("")+'</div>';
L.h+='<div class="card"><div class="row"><span style="font-size:18px">合计</span><span class="grow"></span>'
  +'<span class="money" style="font-size:24px">'+money(orderTotal(L.t.order))+'</span></div>'
  +'<div class="row order-main-actions" style="margin-top:12px">'
  +'<button class="btn teal big grow" data-act="sent-add">继续加菜</button>'
  +'<button class="btn pri big grow checkout-main" data-act="checkout">结账 <small>F4</small></button>'
  +'<button class="btn prebill big grow prebill-small" data-act="print-bill" title="预结单 Ctrl+P">预结单<small>Ctrl+P</small></button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn grow" data-act="urge">催菜 <small>Ctrl+U</small></button>'
  +'<button class="btn grow" data-act="table-wait">'
  +((function(){var _e=(L.t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)&&!cartServed(i)});return _e.length&&_e.every(function(i){return i.waitCall})})()?"取消全单等叫":"全单等叫")+'</button>'
  +'<button class="btn grow" data-act="move-table">转台/并台</button>'
  +'<button class="btn grow" data-act="print-query">查询单</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn grow" data-act="transfer-dish">转菜</button>'
  +'<button class="btn grow" data-act="gift-list">赠菜</button>'
  +'<button class="btn grow red" data-act="return-all">整单退菜</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn grow red" data-act="return-list">退菜</button>'
  +'<button class="btn grow" data-act="table-people" data-id="'+L.t.id+'">修改人数</button>'
  +(L.t.wholeNote?'<span class="muted">整单备注：'+esc(L.t.wholeNote)+'</span>':"")
  +'</div></div>';
return {__r:1,v:(L.h)}
}
function vSent(t){var L={__this:this,__args:arguments};L.t=t;var __hs=[__fsc4562];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4559(L){
L.ms=(linkMembers(L.t));L.main=(L.t.link?tableById(L.t.link):null);
L.selIdx=(mergeSel.indexOf(L.t.id));
L.dim=((mergeMode&&L.selIdx<0&&(L.t.link||L.ms.length
   ||(mergeMode==="merge"&&L.t.status!=="busy")||(mergeMode==="link"&&L.t.status==="reserved")))
   ||(pickMode&&pickMode!=="lock"&&L.t.status!=="busy"&&!(pickMode==="clear"&&L.t.paidAt)));
L.r=(L.__up.todayPending[L.t.name]);
}
function __fsc4560(L){
return {__r:1,v:('<button class="table-card '+L.t.status+" neon-"+tableNeonState(L.t,L.r)+(L.selIdx>=0?" sel":"")+(selTableId===L.t.id?" picked":"")+(expandedTableId===L.t.id?" expanded":"")+(L.dim?" dim":"")+'" data-act="table" data-id="'+L.t.id+'"'+cardZoomStyle("table",L.t.id)+' aria-pressed="'+(selTableId===L.t.id)+'" title="点一次横向展开，再点一次进入">'
   +(L.selIdx>=0?'<span class="sel-num">'+(L.selIdx+1)+"</span>":"")
   +(selTableId===L.t.id?'<span class="tbl-picked-badge">✓ 已选</span>':"")
   +(L.t.locked?'<span class="tbl-picked-badge" style="left:auto;right:8px;background:#c62828;color:#fff">🔒 已锁</span>':"")
   +'<div class="tbl-head">'+shapeHtml(L.t)+''
   +'<b class="tbl-name">'+esc(L.t.name)+'</b></div>'
   +'<div class="tbl-body">'+tableFieldsHtml(L.t,L.r,{ms:L.ms,main:L.main,headName:1})+'</div>'
   +(function(){var xm=L.t.memberId?memberById(L.t.memberId):null;
     var xinfo=[L.t.area||"",L.t.type||"",L.t.seats?L.t.seats+"人桌":"",L.t.status==="busy"?(L.t.people||0)+"人 · "+money(orderTotal(L.t.order||[]))+(L.t.openedAt?" · "+L.t.openedAt+"开台":"")+(L.t.waiter?" · "+L.t.waiter:"")+(xm?" · 会员"+xm.name:""):"空闲"].filter(Boolean).join(" · ");
     var xbtn=L.t.status==="busy"
       ?'<span class="tbl-x-btn" data-act="table-enter" data-id="'+L.t.id+'" role="button">进点菜</span><span class="tbl-x-btn plain" data-act="table-checkout" data-id="'+L.t.id+'" role="button">结账</span>'
       :(L.t.status==="reserved"||L.r?'<span class="tbl-x-btn" data-act="table-enter" data-id="'+L.t.id+'" role="button">查看预订</span>'
       :'<span class="tbl-x-btn" data-act="open-now" data-id="'+L.t.id+'" role="button">开台</span>');
     return '<div class="tbl-expand-extra"><div class="tbl-x-info">'+esc(xinfo)+'</div>'+xbtn+'</div>'})()
   +(!mergeMode&&!pickMode&&!L.t.link&&L.t.status==="busy"
     &&tableNeonState(L.t,L.r)==="prebill"
     &&(L.t.order||[]).some(function(i){return i.status!=="returned"})
     ?'<span class="tbl-checkout" data-act="table-checkout" data-id="'+L.t.id
       +'" role="button" aria-label="'+esc(L.t.name)+' 直接结账"><span>直接结账</span></span>':"")
   +"</button>")}
}
function __fsd4558(Lup,__this,__args,t){var L={__up:Lup,__this:__this,__args:__args};L.t=t;var __hs=[__fsc4559,__fsc4560];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4557(L){return (function (t){return __fsd4558(L,this,arguments,t)})}
function __fsp4556(L){return ((L.list).map(__fsp4557(L)))}
function __fsp4555(L){return (__fsp4556(L).join(("")))}
function __fsp4554(L){return ((('<div class="grid-tables tbl-'+tableLayoutCfg().size+'" style="'+tableGridStyle()+'">') + __fsp4555(L)))}
function __fsp4553(L){return ((__fsp4554(L) + ("</div>")))}
function __fsc4561(L){
if(curTable&&tableById(curTable))return {__r:1,v:(sentViewTable===curTable?vSent(tableById(curTable)):vOrder(tableById(curTable)))}
L.areas=(["全部","已开台"].concat(S.areas.filter(function(a){return a!=="已开台"})));
L.list=(S.tables.filter(function(t){return areaF==="全部"
  ||(areaF==="已开台"?t.status==="busy":t.area===areaF)}));
L.busy=(S.tables.filter(function(t){return t.status==="busy"}).length);
L.todayRes=(resOfDay(localToday()).length);
L._tc=(todayCfg());
L.h=('<div class="biz-layout"'+(L._tc.show
   ?' style="grid-template-columns:minmax(0,1fr) '+L._tc.w+'px"'
   :' style="grid-template-columns:minmax(0,1fr)"')+'><div class="biz-main">'
  +storeHero()+cxSosBannerHtml()+modeStripHtml()+dualOrderBarHtml("biz")
  /* 区域行在上、结账行在下（老公2026-12-21） */
  +'<div class="tabs" style="margin-bottom:12px">'+L.areas.map(function(a){return '<button data-act="area" data-a="'+esc(a)+'" class="'+(areaF===a?"on":"")+'">'+esc(a)+(a==="已开台"?"（"+L.busy+"）":"")+"</button>"}).join("")+"</div>"
  +'<div class="row tbl-ops-row" style="margin-bottom:12px"><b style="font-size:16px">桌台</b><span class="muted">营业中 '+L.busy+' / 共 '+S.tables.length+' 桌</span>'
  +(selTableId&&tableById(selTableId)?'<span class="badge b-res" id="selTableName">已选 '+esc(tableById(selTableId).name)+'</span>':'<span class="badge" id="selTableName" style="display:none"></span>')
  +'<span class="grow"></span>'+fastCallBtnHtml()
  +'<button class="btn big tbl-co-front" data-act="tbl-pick-open" data-m="checkout">结账</button>'
  +'<button class="btn prebill" data-act="tbl-pick-open" data-m="prebill">预结单</button>'
  +'<button class="btn'+(mergeMode==="merge"?" pri":"")+'" data-act="tbl-pick-open" data-m="merge">并台</button>'
  +'<button class="btn'+(pickMode==="split"?" pri":"")+'" data-act="tbl-pick-open" data-m="split">拆台</button>'
  +'<button class="btn'+(mergeMode==="link"?" pri":"")+'" data-act="tbl-pick-open" data-m="link">联台</button>'
  +'<button class="btn'+(pickMode==="clear"?" pri":"")+'" data-act="tbl-pick-open" data-m="clear">清台</button>'
  +'<button class="btn'+(pickMode==="lock"?" pri":"")+'" data-act="tbl-pick-open" data-m="lock">锁台</button>'
  +(reserveAccess()?'<button class="btn pri" data-act="fd-go">前台迎宾'+(L.todayRes?"（今日"+L.todayRes+"单）":"")+'</button>':"")
  +'<button class="btn'+(S.holds.length?" holds-on":"")+'" data-act="go" data-v="holds">挂单（'+S.holds.length+'）</button>'
  +'</div>');
if(mergeMode){
  L.selNames=(mergeSel.map(function(id,i){var x=tableById(id);
   return x?esc(x.name)+(i===0?"（主桌）":""):""}).filter(Boolean).join("、"));
  L.h+='<div class="mode-bar"><span>'+(mergeMode==="merge"?"并台：点选营业中的桌，订单合并到主桌":"联台：点选要联的桌，一起开台结账")
   +(L.selNames?" · 已选 "+L.selNames:"")+'</span><span class="grow"></span>'
   +'<button class="btn pri" data-act="table-mode-ok">确认'+(mergeMode==="merge"?"并台":"联台")+'</button>'
   +'<button class="btn" data-act="table-mode-cancel">取消</button></div>'}
if(pickMode){
  L.h+='<div class="mode-bar"><span>'
   +(pickMode==="checkout"?"结账：单击选桌，直接打开结账"
    :pickMode==="prebill"?"预结单：单击选桌，直接打印预结单"
    :pickMode==="split"?"拆台：单击选营业中的桌，再选菜拆到空桌"
    :pickMode==="lock"?"锁台：单击选桌，锁定/解锁"
    :"清台：单击选桌")+'</span><span class="grow"></span>'
   +'<button class="btn" data-act="table-pick-cancel">取消</button></div>'}
L.todayPending=({});
resOfDay(localToday()).forEach(function(r){if(!L.todayPending[r.table])L.todayPending[r.table]=r});
L.h+='<div class="neon-legend" aria-label="桌台颜色说明">'
  +'<span><i style="background:var(--tblbg-free,#F5EFE6);box-shadow:inset 0 0 0 1px #cdbb92"></i>空闲</span>'
  +'<span><i style="background:var(--tblbg-busy,#ef4444)"></i>占用</span>'
  +'<span><i style="background:var(--tblbg-prebill,#fbcfe8)"></i>已打预结单</span>'
  +'<span><i style="background:var(--tblbg-paid,#22c55e)"></i>已结账</span>'
  +'<span><i style="background:var(--tblbg-reserved,#3b82f6)"></i>预订</span>'
  +'<span><i style="background:#8b5cf6"></i>挂单</span>'
  +'</div>';
if(!L.list.length)L.h+='<div class="card" style="text-align:center;padding:34px 18px"><b style="font-size:16px">'
  +(areaF==="已开台"?"暂无已开台桌台":"这个区域暂无桌台")+'</b></div>';
void((L.h += __fsp4553(L)));
return {__r:1,v:(L.h+"</div>"+todayBizHtml()+"</div>"+fastCallDrawerHtml())}
}
function vBiz(){var L={__this:this,__args:arguments};var __hs=[__fsc4561];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function isTablewareItem(i){return !!(i&&(i.tableware||i.name==="餐具"))}
function addTableware(t,people,on){
 var price=S.settings.tablewarePrice||0;
 t.order=t.order.filter(function(i){return i.key!=="tableware"});
 if(on&&price>0&&people>0)t.order.unshift({key:"tableware",dishId:"",name:"餐具",
  price:price,qty:people,note:"开台自动添加",status:"new",tableware:true})}
/* 自助餐按人收费+超时加收 / 茶位费：配置在 S.gap.cfg（店面设置经营补全里改），
   开台入单、人数变化与结账/预结时按 openedAtISO 同步；行不可退菜改量，改价保留人工价 */
function gapCfg(){
 if(!S.gap)S.gap={};
 if(!S.gap.cfg)S.gap.cfg={};
 var c=S.gap.cfg,d={teaOn:false,teaPrice:3,seasoningOn:false,seasoningPrice:10,buffetPrice:98,buffetMinutes:120,buffetOverPer30:20};
 Object.keys(d).forEach(function(k){if(c[k]==null)c[k]=d[k]});
 return c}
function __fsc105920(__fsL105919){
__fsL105919.upsert=function upsert(flag,key,name,price,qty,note,create){
  var line=__fsL105919.t.order.filter(function(i){return i[flag]&&i.status!=="returned"})[0];
  if(!create||!(price>0)||!(qty>0)){
   if(line)__fsL105919.t.order=__fsL105919.t.order.filter(function(i){return i!==line});
   return}
  if(!line){
   if(__fsL105919.t.order.some(function(i){return i[flag]&&i.status==="returned"}))return;
   line={key:key,dishId:"",name:name,price:price,autoPrice:price,
    qty:qty,note:note,status:"sent"};
   line[flag]=true;__fsL105919.t.order.unshift(line);return}
  line.qty=qty;line.name=name;line.note=note;
  if(line.autoPrice==null||line.price===line.autoPrice)line.price=price;
  line.autoPrice=price};
}
function __fsc105921(__fsL105919){
if(!__fsL105919.t||!Array.isArray(__fsL105919.t.order))return {__r:1,v:undefined};
__fsL105919.c=(gapCfg());__fsL105919.people=(Math.max(0,parseInt(__fsL105919.t.people,10)||0));
__fsL105919.isBuffet=(S.store.mode==="自助餐"
  ||__fsL105919.t.order.some(function(i){return i.buffet&&i.status!=="returned"}));
__fsL105919.mins=(+__fsL105919.c.buffetMinutes||120);
__fsL105919.upsert("buffet","buffet","自助餐",+__fsL105919.c.buffetPrice||98,__fsL105919.people,
  "按人收费 · 限时"+__fsL105919.mins+"分钟",__fsL105919.isBuffet);
__fsL105919.overUnits=(0);
if(__fsL105919.isBuffet&&__fsL105919.t.openedAtISO){
  __fsL105919.elMin=((Date.now()-new Date(__fsL105919.t.openedAtISO).getTime())/60000);
  if(__fsL105919.elMin>__fsL105919.mins)__fsL105919.overUnits=Math.ceil((__fsL105919.elMin-__fsL105919.mins)/30)}
__fsL105919.upsert("buffetOver","buffet-over","自助餐超时",
  (+__fsL105919.c.buffetOverPer30||0)*__fsL105919.overUnits,__fsL105919.people,
  "超时"+__fsL105919.overUnits+"个30分钟/人",__fsL105919.isBuffet&&__fsL105919.overUnits>0);
}
function __fsc105922(__fsL105919){
__fsL105919.upsert("tea","tea","茶位费",+__fsL105919.c.teaPrice||0,__fsL105919.people,
  "开台按人数添加",!!__fsL105919.c.teaOn);
__fsL105919.upsert("seasoning","seasoning","调料费",+__fsL105919.c.seasoningPrice||0,__fsL105919.people,
  "开台按人数添加",!!__fsL105919.c.seasoningOn)
}
function syncPerPersonFees(t){var __fsL105919={__this:this,__args:arguments};__fsL105919.t=t;var __hs=[__fsc105920,__fsc105921,__fsc105922];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105919);if(__o&&__o.__r)return __o.v}}
function __fsc105924(__fsL105923){
__fsL105923.grp=((pendingLink&&pendingLink.main===__fsL105923.t.id)
  ?[__fsL105923.t].concat(pendingLink.members.map(tableById).filter(Boolean)):[__fsL105923.t]);
__fsL105923.ppl=(__fsL105923.grp.reduce(function(n,x){return n+(x.people||0)},0)
  ||bizSettings().defaultPeople
  ||__fsL105923.grp.reduce(function(n,x){return n+(x.seats||0)},0)||2);
__fsL105923.dep=(__fsL105923.grp.reduce(function(n,x){return n+(x.deposit||0)},0)
  ||bizSettings().defaultDeposit||0);
pendingMemberId=__fsL105923.t.memberId||"";
memQ.open="";
}
function __fsc105925(__fsL105923){
showModal("<h2>开台 · "+__fsL105923.grp.map(function(x){return esc(x.name)}).join("+")
  +(__fsL105923.grp.length>1?"（联台）":"")+"</h2>"
 +memBarHtml("open",pendingMemberId)
 +'<label class="f"><span>就餐人数</span><input id="ot-people" type="number" value="'+__fsL105923.ppl+'" min="1"></label>'
 +'<label class="f"><span>服务员</span><input id="ot-waiter" value="'+esc(__fsL105923.t.waiter||"")+'" placeholder="服务员姓名"></label>'
 +'<label class="f"><span>押金（元）</span><input id="ot-deposit" type="number" value="'+__fsL105923.dep+'" min="0"></label>'
 +'<label class="f"><span>押金方式</span><select id="ot-deposit-method"><option>现金</option><option>微信</option><option>支付宝</option><option>刷卡</option></select></label>'
 +'<label class="f"><span>押金交易号</span><input id="ot-deposit-trade" placeholder="交易号"></label>'
 +'<label class="switch"><input type="checkbox" id="ot-tableware" '
  +(S.settings.tableware?"checked":"")+'> 餐具 '
 +money(S.settings.tablewarePrice||0)+'/人</label>'
  +(S.store.mode==="自助餐"?'<p class="muted">自助餐 '+money(gapCfg().buffetPrice||98)
    +'/人 · 限时'+(gapCfg().buffetMinutes||120)+'分钟，超时每30分钟加收'
    +money(gapCfg().buffetOverPer30||0)+'/人，开台按人数自动入单</p>':"")
  +(gapCfg().teaOn?'<p class="muted">茶位费 '+money(gapCfg().teaPrice||0)
    +'/人，开台按人数自动入单</p>':"")
  +(gapCfg().seasoningOn?'<p class="muted">调料费 '+money(gapCfg().seasoningPrice||0)
    +'/人，开台按人数自动入单，改人数自动同步</p>':"")
 +'<div class="foot">'
 +(tableNeonState(__fsL105923.t)==="paid"?'<button class="btn" data-act="paid-clear" data-id="'+__fsL105923.t.id+'">清台（变空闲）</button>':"")
 +'<button class="btn" data-act="reserve" data-id="'+__fsL105923.t.id+'">设为预订</button>'
 +'<button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="open-table" data-id="'+__fsL105923.t.id+'">开台点菜</button></div>');
}
function openTableModal(t){var __fsL105923={__this:this,__args:arguments};__fsL105923.t=t;var __hs=[__fsc105924,__fsc105925];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105923);if(__o&&__o.__r)return __o.v}}
