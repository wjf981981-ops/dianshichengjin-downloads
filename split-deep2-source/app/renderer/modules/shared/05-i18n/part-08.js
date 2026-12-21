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
function transferDishModal(){
 var t=curTable?tableById(curTable):null;
 if(t&&t.link)t=tableById(t.link);
 if(!t){toast("先选桌台");return}
 var items=(t.order||[]).map(function(it,i){return{it:it,i:i}})
  .filter(function(x){return x.it.status!=="returned"&&!x.it.tableware&&!x.it.buffet&&!x.it.buffetOver&&!x.it.tea&&!x.it.seasoning});
 if(!items.length){toast("本桌还没点菜，不能转菜");return}
 var targets=S.tables.filter(function(x){return x.id!==t.id&&!x.link&&x.status!=="reserved"});
 if(!targets.length){toast("没有可转到的桌台");return}
 window._splitTo=(targets.filter(function(x){return x.status==="busy"})[0]||targets[0]).id;
 showModal("<h2>转菜 · "+esc(tableLabel(t))+"</h2>"
  +'<label class="row" style="gap:8px;padding:8px 0;font-weight:700"><input type="checkbox" data-act="transfer-all">整桌转菜（全部菜品整份转走）</label>'
  +'<div class="muted" style="margin:8px 0">勾选要转走的菜，可改数量'
  +(cartSelKeys(t).length?'（已勾选：'+cartMixText(cartSelItems(t))+'）':'')
  +'。待下单直接转，已下单/已上菜转走会打转菜单告知后厨；已退菜不转</div>'
  +items.map(function(x){
    return '<div class="row" style="gap:8px;padding:6px 0;align-items:center">'
     +'<label class="row" style="gap:8px;flex:1"><input type="checkbox" class="transfer-item" data-i="'+x.i+'"'
     +(cartSelKeys(t).indexOf(x.it.key)>=0?" checked":"")+'>'
     +esc(x.it.name)+" ×"+x.it.qty+" "+money(x.it.price*x.it.qty)+' <span class="muted">'+cartStateText(x.it)+'</span></label>'
     +'<input type="number" class="transfer-qty" data-i="'+x.i+'" value="'+x.it.qty
     +'" min="1" max="'+x.it.qty+'" style="width:76px" aria-label="转菜数量"></div>'}).join("")
  +'<div class="muted" style="margin:10px 0 8px">点选转到的桌台</div>'
  +'<div class="grid-tables" style="max-height:30vh;overflow:auto">'
  +targets.map(function(x){return '<button class="table-card '+x.status
    +(window._splitTo===x.id?" sel picked":"")
    +'" data-act="split-to-card" data-id="'+x.id+'" style="min-height:80px">'
    +(window._splitTo===x.id?'<span class="tbl-picked-badge">✓ 已选</span>':"")
    +'<div class="tbl-head">'+shapeHtml(x)+'<b class="tbl-name">'+esc(x.name)+"</b></div>"
    +'<div class="tbl-body"><div class="muted">'+esc(x.area||"")+" · "+(x.status==="busy"?"营业中":"空闲")+"</div></div></button>"}).join("")
  +"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="transfer-dish-do" data-id="'+t.id+'">确认转菜</button></div>')}
function tablePickAction(pmode,tb){
 var mtb=tb&&tb.link?tableById(tb.link):tb;
 if(!mtb){render();return}
 selTableId=tb.id;expandedTableId="";
 if(pmode==="lock"){mtb.locked=!mtb.locked;
  log(mtb.locked?"锁台":"解锁",tableLabel(mtb));save();render();
  toast(tableLabel(mtb)+(mtb.locked?" 已锁台":" 已解锁"));return}
 if(pmode==="clear"){
  if(mtb.status!=="busy"&&!mtb.paidAt){toast(mtb.name+" 是空闲桌，不用清台");render();return}
  if(mtb.order.filter(function(i){return i.status==="sent"}).length&&orderTotal(mtb.order)>0){
   toast(mtb.name+" 有未结账菜品，先结账或退菜");render();return}
  render();
  showModal("<h2>清台 · "+esc(tableLabel(mtb))+"</h2>"
   +'<p class="muted">清台后变空闲，订单清空。</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="table-clear-do" data-id="'+mtb.id+'">确认清台</button></div>');
  return}
 if(pmode==="split"){
  if(mtb.status!=="busy"){toast(mtb.name+" 不在营业中，不能拆台");render();return}
  var free=S.tables.filter(function(x){return x.status==="free"&&!x.link&&x.id!==mtb.id});
  if(!free.length){toast("没有空桌可拆");render();return}
  render();
  window._splitTo=free[0].id;
  showModal("<h2>拆台 · "+esc(tableLabel(mtb))+"</h2>"
   +'<div class="muted" style="margin:8px 0">点选拆到的空桌</div>'
   +'<div class="grid-tables" style="max-height:30vh;overflow:auto">'
   +free.map(function(x){return '<button class="table-card free'
     +(window._splitTo===x.id?" sel picked":"")
     +'" data-act="split-to-card" data-id="'+x.id+'" style="min-height:80px">'
     +(window._splitTo===x.id?'<span class="tbl-picked-badge">✓ 已选</span>':"")
     +'<div class="tbl-head">'+shapeHtml(x)+'<b class="tbl-name">'+esc(x.name)+"</b></div>"
     +'<div class="tbl-body"><div class="muted">'+esc(x.area||"")+" · 空闲</div></div></button>"}).join("")
   +"</div>"
   +'<div class="muted" style="margin:8px 0">勾选要拆走的菜</div>'
   +(mtb.order||[]).map(function(it,i){
     return '<label class="row" style="gap:8px;padding:6px 0"><input type="checkbox" class="split-item" data-i="'+i+'">'
      +esc(it.name)+" ×"+it.qty+" "+money(it.price*it.qty)+"</label>"}).join("")
   +'<div class="row" style="gap:8px;padding:8px 0;flex-wrap:wrap;align-items:center"><label>新桌人数 <input type="number" id="split-people" min="1" max="'+Math.max(1,(mtb.people||2)-1)+'" value="'+Math.max(1,Math.floor((mtb.people||2)/2))+'" style="width:72px"></label>'
   +(mtb.deposit?'<label>押金 '+money(mtb.deposit)+' <select id="split-deposit-mode"><option value="ratio">按菜金额比例分</option><option value="stay">全部留原桌</option><option value="move">全部转新桌</option><option value="manual">手动金额</option></select></label><label>转新桌押金 <input type="number" id="split-deposit-amt" min="0" max="'+mtb.deposit+'" step="0.01" value="0" style="width:92px"></label>':"")
   +(mtb.memberId?'<label class="row" style="gap:6px"><input type="checkbox" id="split-member-copy">会员归属复制到新桌</label>':"")
   +"</div>"
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="table-split-do" data-id="'+mtb.id+'">确认拆台</button></div>');
  return}
 if(mtb.status!=="busy"){toast(mtb.name+" 不在营业中");render();return}
 if(!(mtb.order||[]).some(function(i){return i.status!=="returned"})){
  toast(mtb.name+" 还没点菜");render();return}
 if(pmode==="checkout"){
  render();checkoutModal(mtb.order,"table",tableLabel(mtb),mtb.deposit,mtb.id)}
 else{
  enqueuePrint("预结单 "+tableLabel(mtb),guestTicketText(mtb,"prebill"),
   "前台",mtb.area,{ticketType:"prebill"});
  mtb.prebillAt=nowT();mtb.prebillSig=orderSig(mtb.order);
  log("预结单",tableLabel(mtb));save();render();
  toast(tableLabel(mtb)+" 预结单已送打印机，桌台变色提醒结账")}}
var tblPickSel=[];
function tblCardHtml(t,mode){
 var sel=tblPickSel.indexOf(t.id)>=0;
 var dis=(mode==="merge"&&t.status!=="busy")||(mode==="split"&&t.status!=="busy")
  ||((mode==="checkout"||mode==="prebill")&&t.status!=="busy")
  ||(mode==="clear"&&t.status!=="busy"&&!t.paidAt)
  ||(mode==="link"&&t.status==="reserved")||!!t.link
  ||((mode==="merge"||mode==="link")&&(t.locked||linkMembers(t).length));
 return '<button class="table-card '+t.status+(sel?" sel picked":"")+(dis?" dim":"")
  +'" data-act="tbl-pick-card" data-m="'+mode+'" data-id="'+t.id+'"'
  +(dis?' aria-disabled="true"':"")+' style="min-height:104px">'
  +(sel?'<span class="tbl-picked-badge">✓ 已选</span>':"")
  +(t.locked?'<span class="tbl-picked-badge" style="left:auto;right:8px;background:#c62828;color:#fff">🔒 已锁</span>':"")
  +'<div class="tbl-head">'+shapeHtml(t)+'<b class="tbl-name">'+esc(t.name)+"</b></div>"
  +'<div class="tbl-body"><div class="muted">'+esc(t.area||"")+" · "
  +(t.status==="busy"?"营业中":t.status==="reserved"?"预订":"空闲")
  +(t.paidAt?" · 已结账完":"")+"</div>"
  +((t.order||[]).length?'<div class="muted">'+t.order.length+"道菜 "
    +money(orderTotal(t.order))+"</div>":"")
  +"</div></button>"}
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
function vSent(t){
 var sent=(t.order||[]).filter(function(i){return i.status==="sent"});
 var news=(t.order||[]).filter(function(i){return i.status==="new"});
 var batches={};sent.forEach(function(i){var b=i.sendBatch||1;(batches[b]=batches[b]||[]).push(i)});
 var h='<div class="row" style="margin-bottom:12px"><button class="btn" data-act="back-tables">← 返回桌台</button>'
  +'<b style="font-size:21px">'+esc(tableLabel(t))+' · 已点菜品</b>'
  +'<span class="muted">'+t.people+'人 · 服务员 '+esc(t.waiter)+' · '+esc(t.openedAt)+' 开台</span><span class="grow"></span>'
  +'<button class="btn teal big" data-act="sent-add">＋ 继续加菜</button></div>';
 Object.keys(batches).sort(function(a,b){return a-b}).forEach(function(b){
  var items=batches[b],bt=items[0].sentAt||"";
  h+='<div class="card" style="margin-bottom:12px"><h3>第'+b+'批送单'+(bt?' · '+esc(bt):"")+'</h3>'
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
 if(!sent.length)h+='<div class="card"><p class="muted">还没有已送单的菜品</p></div>';
 if(news.length)h+='<div class="card" style="margin-bottom:12px"><h3>待送单（未送厨）</h3>'
  +news.map(function(i){return '<div class="row" style="padding:6px 0"><span class="grow">'+esc(i.name)+(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")+'</span><span>x'+i.qty+'</span><span class="money" style="width:90px;text-align:right">'+money(i.price*i.qty)+'</span><button class="mini red" data-act="return-dish" data-ctx="table" data-k="'+esc(i.key)+'" style="background:#fee4e2;color:#b42318;border:1px solid #f5b5b0;font-weight:800">删除</button></div>'}).join("")+'</div>';
 h+='<div class="card"><div class="row"><span style="font-size:18px">合计</span><span class="grow"></span>'
  +'<span class="money" style="font-size:24px">'+money(orderTotal(t.order))+'</span></div>'
  +'<div class="row order-main-actions" style="margin-top:12px">'
  +'<button class="btn teal big grow" data-act="sent-add">继续加菜</button>'
  +'<button class="btn pri big grow checkout-main" data-act="checkout">结账 <small>F4</small></button>'
  +'<button class="btn prebill big grow prebill-small" data-act="print-bill" title="预结单 Ctrl+P">预结单<small>Ctrl+P</small></button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn grow" data-act="urge">催菜 <small>Ctrl+U</small></button>'
  +'<button class="btn grow" data-act="table-wait">'
  +((function(){var _e=(t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)&&!cartServed(i)});return _e.length&&_e.every(function(i){return i.waitCall})})()?"取消全单等叫":"全单等叫")+'</button>'
  +'<button class="btn grow" data-act="move-table">转台/并台</button>'
  +'<button class="btn grow" data-act="print-query">查询单</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn grow" data-act="transfer-dish">转菜</button>'
  +'<button class="btn grow" data-act="gift-list">赠菜</button>'
  +'<button class="btn grow red" data-act="return-all">整单退菜</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn grow red" data-act="return-list">退菜</button>'
  +'<button class="btn grow" data-act="table-people" data-id="'+t.id+'">修改人数</button>'
  +(t.wholeNote?'<span class="muted">整单备注：'+esc(t.wholeNote)+'</span>':"")
  +'</div></div>';
 return h;
}
function vBiz(){
 if(curTable&&tableById(curTable))return sentViewTable===curTable?vSent(tableById(curTable)):vOrder(tableById(curTable));
 var areas=["全部","已开台"].concat(S.areas.filter(function(a){return a!=="已开台"}));
 var list=S.tables.filter(function(t){return areaF==="全部"
  ||(areaF==="已开台"?t.status==="busy":t.area===areaF)});
 var busy=S.tables.filter(function(t){return t.status==="busy"}).length;
 var todayRes=resOfDay(localToday()).length;
 var _tc=todayCfg();
 var h='<div class="biz-layout"'+(_tc.show
   ?' style="grid-template-columns:minmax(0,1fr) '+_tc.w+'px"'
   :' style="grid-template-columns:minmax(0,1fr)"')+'><div class="biz-main">'
  +storeHero()+cxSosBannerHtml()+modeStripHtml()+dualOrderBarHtml("biz")
  /* 区域行在上、结账行在下（老公2026-12-21） */
  +'<div class="tabs" style="margin-bottom:12px">'+areas.map(function(a){return '<button data-act="area" data-a="'+esc(a)+'" class="'+(areaF===a?"on":"")+'">'+esc(a)+(a==="已开台"?"（"+busy+"）":"")+"</button>"}).join("")+"</div>"
  +'<div class="row tbl-ops-row" style="margin-bottom:12px"><b style="font-size:16px">桌台</b><span class="muted">营业中 '+busy+' / 共 '+S.tables.length+' 桌</span>'
  +(selTableId&&tableById(selTableId)?'<span class="badge b-res" id="selTableName">已选 '+esc(tableById(selTableId).name)+'</span>':'<span class="badge" id="selTableName" style="display:none"></span>')
  +'<span class="grow"></span>'+fastCallBtnHtml()
  +'<button class="btn big tbl-co-front" data-act="tbl-pick-open" data-m="checkout">结账</button>'
  +'<button class="btn prebill" data-act="tbl-pick-open" data-m="prebill">预结单</button>'
  +'<button class="btn'+(mergeMode==="merge"?" pri":"")+'" data-act="tbl-pick-open" data-m="merge">并台</button>'
  +'<button class="btn'+(pickMode==="split"?" pri":"")+'" data-act="tbl-pick-open" data-m="split">拆台</button>'
  +'<button class="btn'+(mergeMode==="link"?" pri":"")+'" data-act="tbl-pick-open" data-m="link">联台</button>'
  +'<button class="btn'+(pickMode==="clear"?" pri":"")+'" data-act="tbl-pick-open" data-m="clear">清台</button>'
  +'<button class="btn'+(pickMode==="lock"?" pri":"")+'" data-act="tbl-pick-open" data-m="lock">锁台</button>'
  +(reserveAccess()?'<button class="btn pri" data-act="fd-go">前台迎宾'+(todayRes?"（今日"+todayRes+"单）":"")+'</button>':"")
  +'<button class="btn'+(S.holds.length?" holds-on":"")+'" data-act="go" data-v="holds">挂单（'+S.holds.length+'）</button>'
  +'</div>';
 if(mergeMode){
  var selNames=mergeSel.map(function(id,i){var x=tableById(id);
   return x?esc(x.name)+(i===0?"（主桌）":""):""}).filter(Boolean).join("、");
  h+='<div class="mode-bar"><span>'+(mergeMode==="merge"?"并台：点选营业中的桌，订单合并到主桌":"联台：点选要联的桌，一起开台结账")
   +(selNames?" · 已选 "+selNames:"")+'</span><span class="grow"></span>'
   +'<button class="btn pri" data-act="table-mode-ok">确认'+(mergeMode==="merge"?"并台":"联台")+'</button>'
   +'<button class="btn" data-act="table-mode-cancel">取消</button></div>'}
 if(pickMode){
  h+='<div class="mode-bar"><span>'
   +(pickMode==="checkout"?"结账：单击选桌，直接打开结账"
    :pickMode==="prebill"?"预结单：单击选桌，直接打印预结单"
    :pickMode==="split"?"拆台：单击选营业中的桌，再选菜拆到空桌"
    :pickMode==="lock"?"锁台：单击选桌，锁定/解锁"
    :"清台：单击选桌")+'</span><span class="grow"></span>'
   +'<button class="btn" data-act="table-pick-cancel">取消</button></div>'}
 var todayPending={};
 resOfDay(localToday()).forEach(function(r){if(!todayPending[r.table])todayPending[r.table]=r});
 h+='<div class="neon-legend" aria-label="桌台颜色说明">'
  +'<span><i style="background:var(--tblbg-free,#F5EFE6);box-shadow:inset 0 0 0 1px #cdbb92"></i>空闲</span>'
  +'<span><i style="background:var(--tblbg-busy,#ef4444)"></i>占用</span>'
  +'<span><i style="background:var(--tblbg-prebill,#fbcfe8)"></i>已打预结单</span>'
  +'<span><i style="background:var(--tblbg-paid,#22c55e)"></i>已结账</span>'
  +'<span><i style="background:var(--tblbg-reserved,#3b82f6)"></i>预订</span>'
  +'<span><i style="background:#8b5cf6"></i>挂单</span>'
  +'</div>';
 if(!list.length)h+='<div class="card" style="text-align:center;padding:34px 18px"><b style="font-size:16px">'
  +(areaF==="已开台"?"暂无已开台桌台":"这个区域暂无桌台")+'</b></div>';
 h+='<div class="grid-tables tbl-'+tableLayoutCfg().size+'" style="'+tableGridStyle()+'">'+list.map(function(t){
  var ms=linkMembers(t),main=t.link?tableById(t.link):null;
  var selIdx=mergeSel.indexOf(t.id);
  var dim=(mergeMode&&selIdx<0&&(t.link||ms.length
   ||(mergeMode==="merge"&&t.status!=="busy")||(mergeMode==="link"&&t.status==="reserved")))
   ||(pickMode&&pickMode!=="lock"&&t.status!=="busy"&&!(pickMode==="clear"&&t.paidAt));
  var r=todayPending[t.name];
  return '<button class="table-card '+t.status+" neon-"+tableNeonState(t,r)+(selIdx>=0?" sel":"")+(selTableId===t.id?" picked":"")+(expandedTableId===t.id?" expanded":"")+(dim?" dim":"")+'" data-act="table" data-id="'+t.id+'"'+cardZoomStyle("table",t.id)+' aria-pressed="'+(selTableId===t.id)+'" title="点一次横向展开，再点一次进入">'
   +(selIdx>=0?'<span class="sel-num">'+(selIdx+1)+"</span>":"")
   +(selTableId===t.id?'<span class="tbl-picked-badge">✓ 已选</span>':"")
   +(t.locked?'<span class="tbl-picked-badge" style="left:auto;right:8px;background:#c62828;color:#fff">🔒 已锁</span>':"")
   +'<div class="tbl-head">'+shapeHtml(t)+''
   +'<b class="tbl-name">'+esc(t.name)+'</b></div>'
   +'<div class="tbl-body">'+tableFieldsHtml(t,r,{ms:ms,main:main,headName:1})+'</div>'
   +(function(){var xm=t.memberId?memberById(t.memberId):null;
     var xinfo=[t.area||"",t.type||"",t.seats?t.seats+"人桌":"",t.status==="busy"?(t.people||0)+"人 · "+money(orderTotal(t.order||[]))+(t.openedAt?" · "+t.openedAt+"开台":"")+(t.waiter?" · "+t.waiter:"")+(xm?" · 会员"+xm.name:""):"空闲"].filter(Boolean).join(" · ");
     var xbtn=t.status==="busy"
       ?'<span class="tbl-x-btn" data-act="table-enter" data-id="'+t.id+'" role="button">进点菜</span><span class="tbl-x-btn plain" data-act="table-checkout" data-id="'+t.id+'" role="button">结账</span>'
       :(t.status==="reserved"||r?'<span class="tbl-x-btn" data-act="table-enter" data-id="'+t.id+'" role="button">查看预订</span>'
       :'<span class="tbl-x-btn" data-act="open-now" data-id="'+t.id+'" role="button">开台</span>');
     return '<div class="tbl-expand-extra"><div class="tbl-x-info">'+esc(xinfo)+'</div>'+xbtn+'</div>'})()
   +(!mergeMode&&!pickMode&&!t.link&&t.status==="busy"
     &&tableNeonState(t,r)==="prebill"
     &&(t.order||[]).some(function(i){return i.status!=="returned"})
     ?'<span class="tbl-checkout" data-act="table-checkout" data-id="'+t.id
       +'" role="button" aria-label="'+esc(t.name)+' 直接结账"><span>直接结账</span></span>':"")
   +"</button>"}).join("")+"</div>";
 return h+"</div>"+todayBizHtml()+"</div>"+fastCallDrawerHtml();
}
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
function syncPerPersonFees(t){
 if(!t||!Array.isArray(t.order))return;
 var c=gapCfg(),people=Math.max(0,parseInt(t.people,10)||0);
 function upsert(flag,key,name,price,qty,note,create){
  var line=t.order.filter(function(i){return i[flag]&&i.status!=="returned"})[0];
  if(!create||!(price>0)||!(qty>0)){
   if(line)t.order=t.order.filter(function(i){return i!==line});
   return}
  if(!line){
   if(t.order.some(function(i){return i[flag]&&i.status==="returned"}))return;
   line={key:key,dishId:"",name:name,price:price,autoPrice:price,
    qty:qty,note:note,status:"sent"};
   line[flag]=true;t.order.unshift(line);return}
  line.qty=qty;line.name=name;line.note=note;
  if(line.autoPrice==null||line.price===line.autoPrice)line.price=price;
  line.autoPrice=price}
 var isBuffet=S.store.mode==="自助餐"
  ||t.order.some(function(i){return i.buffet&&i.status!=="returned"});
 var mins=+c.buffetMinutes||120;
 upsert("buffet","buffet","自助餐",+c.buffetPrice||98,people,
  "按人收费 · 限时"+mins+"分钟",isBuffet);
 var overUnits=0;
 if(isBuffet&&t.openedAtISO){
  var elMin=(Date.now()-new Date(t.openedAtISO).getTime())/60000;
  if(elMin>mins)overUnits=Math.ceil((elMin-mins)/30)}
 upsert("buffetOver","buffet-over","自助餐超时",
  (+c.buffetOverPer30||0)*overUnits,people,
  "超时"+overUnits+"个30分钟/人",isBuffet&&overUnits>0);
 upsert("tea","tea","茶位费",+c.teaPrice||0,people,
  "开台按人数添加",!!c.teaOn);
 /* 调料费按开台人数：改人数自动同步数量，差一人差一份 */
 upsert("seasoning","seasoning","调料费",+c.seasoningPrice||0,people,
  "开台按人数添加",!!c.seasoningOn)}
function openTableModal(t){
 var grp=(pendingLink&&pendingLink.main===t.id)
  ?[t].concat(pendingLink.members.map(tableById).filter(Boolean)):[t];
 var ppl=grp.reduce(function(n,x){return n+(x.people||0)},0)
  ||bizSettings().defaultPeople
  ||grp.reduce(function(n,x){return n+(x.seats||0)},0)||2;
 var dep=grp.reduce(function(n,x){return n+(x.deposit||0)},0)
  ||bizSettings().defaultDeposit||0;
 pendingMemberId=t.memberId||"";memQ.open="";
 showModal("<h2>开台 · "+grp.map(function(x){return esc(x.name)}).join("+")
  +(grp.length>1?"（联台）":"")+"</h2>"
 +memBarHtml("open",pendingMemberId)
 +'<label class="f"><span>就餐人数</span><input id="ot-people" type="number" value="'+ppl+'" min="1"></label>'
 +'<label class="f"><span>服务员</span><input id="ot-waiter" value="'+esc(t.waiter||"")+'" placeholder="服务员姓名"></label>'
 +'<label class="f"><span>押金（元）</span><input id="ot-deposit" type="number" value="'+dep+'" min="0"></label>'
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
 +(tableNeonState(t)==="paid"?'<button class="btn" data-act="paid-clear" data-id="'+t.id+'">清台（变空闲）</button>':"")
 +'<button class="btn" data-act="reserve" data-id="'+t.id+'">设为预订</button>'
 +'<button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="open-table" data-id="'+t.id+'">开台点菜</button></div>');
}
