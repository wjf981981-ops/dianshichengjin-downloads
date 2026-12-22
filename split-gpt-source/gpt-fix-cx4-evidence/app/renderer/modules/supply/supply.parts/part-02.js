function spPurchaseHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="purchase-new">＋ 新建采购单</button>'
  +'<span class="muted">采购流程：比价选供应商 → 审批 → 下单 → 到货验收 → 入库（生成批次效期）。</span></div>';
 h+='<div class="cx-panel" style="padding:16px;margin-bottom:14px"><h3 style="margin:0 0 10px">采购比价表</h3>'
  +'<div class="cx-scroll"><table class="cx-table"><tr><th>货品</th><th>规格</th>'
  +sp.suppliers.map(function(s){return "<th>"+esc(s.name)+"</th>"}).join("")
  +"<th>最低价供应商</th></tr>"
  +sp.items.filter(function(i){return !i.semi}).map(function(i){
   var best=spBestPrice(i);
   return "<tr><td><b>"+esc(i.name)+'</b></td><td class="muted">'+esc(i.spec)+"</td>"
    +sp.suppliers.map(function(s){
      var p=(i.prices||[]).filter(function(x){return x.supplierId===s.id})[0];
      if(!p)return '<td class="muted">—</td>';
      var isBest=best&&best.supplierId===s.id;
      return "<td>"+(isBest?'<b style="color:#157347">':"")+money(p.price)+"/"+esc(i.unit)
       +(isBest?" 最低</b>":"")+"</td>"}).join("")
    +"<td>"+(best?esc(spSupplier(best.supplierId).name):"—")+"</td></tr>"}).join("")
  +"</table></div></div>";
 h+='<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>采购单</th><th>供应商</th><th>货品</th><th>金额</th><th>预计到货</th><th>状态</th><th>操作</th></tr>'
  +sp.purchases.map(function(p){
   var btns="";
   if(p.status==="待审批")btns='<button class="btn pri" data-sact="pu-approve" data-v="'+p.id+'">审批通过</button>'
    +'<button class="btn" data-sact="pu-reject" data-v="'+p.id+'">驳回</button>';
   else if(p.status==="已批准")btns='<button class="btn pri" data-sact="pu-order" data-v="'+p.id+'">下单给供应商</button>';
   else if(p.status==="已下单")btns='<button class="btn pri" data-sact="pu-arrive" data-v="'+p.id+'">到货验收</button>';
   else if(p.status==="已到货")btns='<button class="btn pri" data-sact="pu-inbound" data-v="'+p.id+'">入库</button>';
   return "<tr><td><b>"+esc(p.no)+'</b><br><span class="muted">'+esc(p.t)+"</span></td>"
    +"<td>"+esc(spSupplier(p.supplierId).name)+"</td>"
    +'<td class="muted" style="max-width:280px">'+p.items.map(function(x){
      var i=spItem(x.itemId);return i.name+" "+x.qty+i.unit+"×"+money(x.price)}).join("、")+"</td>"
    +"<td><b>"+money(p.total)+"</b></td><td>"+esc(p.eta||"—")+"</td>"
    +"<td>"+spStTag(p.status)+"</td>"
    +'<td><span class="row" style="flex-wrap:wrap">'+btns+"</span></td></tr>"}).join("")
  +"</table></div></div>";
 return h}
function spWarehouseHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<input id="spQ" placeholder="搜货品" value="'+esc(spQ)+'" style="flex:1;min-width:180px">'
  +'<button class="btn pri" data-sact="item-new">＋ 货品档案</button>'
  +'<button class="btn" data-sact="wh-new">＋ 新建仓库</button></div>';
 sp.warehouses.forEach(function(w){
  var rows=sp.items.filter(function(i){
   return (!spQ||i.name.indexOf(spQ)>=0)&&spStock(i.id,w.id,true)>0});
  h+='<div class="cx-group-h"><b>'+esc(w.name)+'</b><span class="muted">'+esc(w.kind)
   +(w.centralUse?" · 中央"+esc(w.centralUse)+"仓":"")
   +" · "+rows.length+" 种货品</span></div>";
  if(!rows.length){h+='<div class="cx-panel cx-empty" style="padding:16px">此仓暂无库存</div>';return}
  h+='<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
   +'<table class="cx-table"><tr><th>货品</th><th>规格</th><th>储存</th><th>库存</th><th>批次</th><th>最近效期</th><th>状态</th></tr>'
   +rows.map(function(i){
    var bs=sp.batches.filter(function(b){return b.itemId===i.id&&b.whId===w.id&&b.qty>0});
    var qty=spStock(i.id,w.id,true);
    var nearest=bs.map(function(b){return b.expDate}).sort()[0]||"—";
    var low=w.kind!=="门店仓"&&qty<=i.warn;
    return "<tr><td><b>"+esc(i.name)+"</b>"+(i.semi?' <span class="cx-st doing">中央厨房</span>':"")
     +'</td><td class="muted">'+esc(i.spec)+"</td><td>"+esc(i.cold)+"</td>"
     +"<td><b>"+qty+" "+esc(i.unit)+"</b></td><td>"+bs.length+" 批</td><td>"+nearest+"</td>"
     +"<td>"+(low?'<span class="cx-st bad">低于预警 '+i.warn+"</span>"
       :'<span class="cx-st done">正常</span>')+"</td></tr>"}).join("")
   +"</table></div></div>"});
 return h}
function spBatchHtml(){
 var sp=spEnsure();
 var list=sp.batches.filter(function(b){return b.qty>0})
  .sort(function(a,b){return a.expDate.localeCompare(b.expDate)});
 var h='<p class="muted" style="margin:0 0 12px">按效期排序，先进先出：出库自动先扣效期最近的批次。'
  +'红色已过期，黄色 3 天内到期。</p>'
  +'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>货品</th><th>仓库</th><th>数量</th><th>生产日期</th><th>到期日期</th><th>剩余天数</th><th>来源</th><th>操作</th></tr>'
  +list.map(function(b){var i=spItem(b.itemId);
   var days=Math.round((new Date(b.expDate)-new Date(localToday()))/86400000);
   var tag=days<0?'<span class="cx-st bad">已过期</span>'
    :days<=3?'<span class="cx-st wait">'+days+" 天</span>"
    :'<span class="cx-st done">'+days+" 天</span>";
   return "<tr><td><b>"+esc(i.name)+'</b> <span class="muted">'+esc(i.cold)+"</span></td>"
    +"<td>"+esc(spWh(b.whId).name)+"</td><td>"+b.qty+esc(i.unit)+"</td>"
    +"<td>"+b.prodDate+"</td><td>"+b.expDate+"</td><td>"+tag+"</td>"
    +'<td class="muted">'+esc(b.source||"")
    +(b.supBatch?" · 供应商批次 "+esc(b.supBatch):"")
    +(b.supplierId?" · "+esc(spSupplier(b.supplierId).name):"")+"</td>"
    +'<td><button class="btn" data-sact="batch-scrap" data-v="'+b.id+'">报损</button></td></tr>'}).join("")
  +"</table></div></div>";
 var scraps=sp.scraps||[];
 h+='<div class="cx-panel" style="padding:8px 16px;margin-top:14px"><h3 style="margin:8px 0">报损记录</h3>'
  +(scraps.length?'<div class="cx-scroll"><table class="cx-table"><tr><th>时间</th><th>货品</th><th>仓库</th><th>数量</th><th>金额</th><th>原因</th><th>操作人</th></tr>'
   +scraps.map(function(r){var ri=spItem(r.itemId);
    return "<tr><td>"+esc(r.t)+"</td><td><b>"+esc(ri.name)+"</b></td><td>"+esc(spWh(r.whId).name)
     +"</td><td>"+r.qty+esc(r.unit||ri.unit)+"</td><td>"+money(r.amount)+"</td><td>"
     +esc(r.reason)+(r.note?" · "+esc(r.note):"")+"</td><td>"+esc(r.by||"")+"</td></tr>"}).join("")
   +"</table></div>":'<div class="cx-empty">暂无报损记录</div>')+"</div>";
 return h}
function spLogisticsHtml(){
 var sp=spEnsure();
 var active=sp.orders.filter(function(o){
  return ["已确认","备货中","配送中"].indexOf(o.status)>=0});
 var done=sp.orders.filter(function(o){return o.status==="已签收"});
 var h='<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">待配送/配送中</div><div class="v">'+active.length+' 单</div><div class="s">冷链车厢温度全程记录</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">已签收</div><div class="v">'+done.length+' 单</div><div class="s">签收差异留痕</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">冷链要求</div><div class="v" style="font-size:20px;padding-top:6px">冷藏 0~4℃ · 冷冻 -18℃</div><div class="s">超温自动提醒</div></div></div>';
 function card(o){
  var cold=o.items.some(function(x){return spItem(x.itemId).cold!=="常温"});
  return '<div class="cx-panel" style="padding:16px;margin-bottom:12px">'
   +'<div class="row"><b class="grow">'+esc(o.store)+" · "+esc(o.no)+"</b>"
   +(cold?'<span class="cx-st doing">冷链</span>':"")+spStTag(o.status)+"</div>"
   +'<div class="muted" style="margin:6px 0">'+esc(spOrderItemsText(o))
   +(o.driver?"<br>司机 "+esc(o.driver)+" · "+esc(o.vehicle)
     +(o.temp?" · 车厢温度 "+esc(o.temp):""):"")+"</div>"
   +'<div style="border-left:3px solid var(--border);padding-left:14px;margin:10px 0">'
   +(o.timeline||[]).map(function(t){
     return '<div style="margin-bottom:7px"><b>'+esc(t.text)+'</b> '
      +'<span class="muted">'+esc(t.t)+"</span></div>"}).join("")+"</div>"
   +'<div class="row" style="flex-wrap:wrap">'
   +(o.status==="已确认"?'<button class="btn pri" data-sact="order-pick" data-v="'+o.id+'">开始备货</button>':"")
   +(o.status==="备货中"?'<button class="btn pri" data-sact="order-ship" data-v="'+o.id+'">发车配送</button>':"")
   +(o.status==="配送中"?'<button class="btn" data-sact="order-temp" data-v="'+o.id+'">记录车厢温度</button>'
     +'<button class="btn pri" data-sact="order-sign" data-v="'+o.id+'">门店签收</button>'
     +'<button class="btn" data-sact="order-cancel" data-v="'+o.id+'">异常终止·退回中央仓</button>':"")
   +"</div></div>"}
 h+=active.length?active.map(card).join("")
  :'<div class="cx-panel cx-empty">暂无在途配送，门店订货确认后在这里跟踪物流</div>';
 if(done.length)h+='<div class="cx-group-h"><b>已签收</b></div>'+done.map(card).join("");
 return h}
function spTransferHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="transfer-new">＋ 库存调拨</button>'
  +'<span class="muted">门店之间、门店与中央仓之间调货，调出扣库存、签收入库存。</span></div>';
 if(!sp.transfers.length)return h+'<div class="cx-panel cx-empty">暂无调拨单</div>';
 return h+'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>调拨单</th><th>调出</th><th>调入</th><th>货品</th><th>状态</th><th>操作</th></tr>'
  +sp.transfers.map(function(t){
   return "<tr><td><b>"+esc(t.no)+'</b><br><span class="muted">'+esc(t.t)+"</span></td>"
    +"<td>"+esc(spWh(t.fromWh).name)+"</td><td>"+esc(spWh(t.toWh).name)+"</td>"
    +'<td class="muted">'+t.items.map(function(x){var i=spItem(x.itemId);
      return i.name+" "+x.qty+i.unit}).join("、")+"</td>"
    +"<td>"+spStTag(t.status)+"</td><td>"
    +(t.status==="待确认"?'<button class="btn pri" data-sact="tr-out" data-v="'+t.id+'">确认调出</button>'
       +'<button class="btn" data-sact="tr-cancel" data-v="'+t.id+'">取消调拨</button>'
      :t.status==="已调出"?'<button class="btn pri" data-sact="tr-in" data-v="'+t.id+'">签收入库</button>'
       +'<button class="btn" data-sact="tr-cancel" data-v="'+t.id+'">撤销调拨·退回</button>'
      :'<span class="muted">—</span>')
    +"</td></tr>"}).join("")+"</table></div></div>"}
function spSuppliersHtml(){
 var sp=spEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="supplier-new">＋ 新增供应商</button>'
  +'<span class="muted">资质审核通过才能采购；证照临期自动提醒；绩效按准时、合格、价格、服务打分。</span></div>';
 h+='<div class="cx-people" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">'
  +sp.suppliers.map(function(s){
   var sc=s.score||{};var avg=Math.round(((sc.ontime||0)+(sc.quality||0)
    +(sc.price||0)+(sc.service||0))/4);
   var licDays=Math.round((new Date(s.licExpire)-new Date(localToday()))/86400000);
   var qual=s.qualStatus==="已审核"&&licDays<0?"已过期":s.qualStatus;
   var unpaid=sp.bills.filter(function(b){return b.supplierId===s.id})
    .reduce(function(n,b){return n+(b.amount-b.paid)},0);
   return '<div class="cx-panel" style="padding:16px"><div class="row"><b class="grow" style="font-size:16px">'
    +esc(s.name)+"</b>"+spStTag(qual)+"</div>"
    +'<div class="muted" style="margin:6px 0;line-height:1.7">'
    +esc(s.cat)+" · "+esc(s.contact)+" "+esc(maskPhone(s.phone))+"<br>"
    +"营业执照 "+esc(s.license||"未上传")+"<br>"
    +"食品经营许可证 "+esc(s.foodLic||"未上传")+"<br>"
    +"证照到期 "+esc(s.licExpire)
    +(licDays<0?' <span class="cx-st bad">已过期</span>'
      :licDays<=30?' <span class="cx-st wait">'+licDays+" 天后到期</span>":"")
    +"<br>账期 "+s.terms+" 天 · 未付 "+money(unpaid)+"</div>"
    +'<div class="row" style="flex-wrap:wrap;gap:6px">'
    +'<span class="cx-st '+(avg>=90?"done":avg>=80?"wait":"bad")+'">绩效 '+avg+" 分</span>"
    +'<span class="cx-st grey">准时 '+(sc.ontime||0)+"</span>"
    +'<span class="cx-st grey">合格 '+(sc.quality||0)+"</span>"
    +'<span class="cx-st grey">价格 '+(sc.price||0)+"</span>"
    +'<span class="cx-st grey">服务 '+(sc.service||0)+"</span></div>"
    +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
    +(qual!=="已审核"?'<button class="btn pri" data-sact="supplier-qual" data-v="'+s.id+'">资质审核通过</button>':"")
    +'<button class="btn" data-sact="supplier-edit" data-v="'+s.id+'">编辑资质绩效</button>'
    +'<button class="btn" data-sact="supplier-bill" data-v="'+s.id+'">看对账</button>'
    +"</div></div>"}).join("")+"</div>";
 return h}
function spFinanceHtml(){
 var sp=spEnsure();
 var totalUnpaid=sp.bills.reduce(function(n,b){return n+(b.amount-b.paid)},0);
 var h='<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">应付未付合计</div><div class="v">'+money(totalUnpaid)+'</div><div class="s">按账期排付款</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">对账单</div><div class="v">'+sp.bills.length+' 张</div><div class="s">待对账 '+sp.bills.filter(function(b){return b.status==="待对账"}).length+' 张</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">已付款记录</div><div class="v">'+sp.payments.length+' 笔</div><div class="s">合计 '+money(sp.payments.reduce(function(n,p){return n+p.amount},0))+"</div></div></div>";
 h+='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-sact="bill-gen">按已入库采购生成对账单</button></div>';
 h+='<div class="cx-panel" style="padding:8px 16px;margin-bottom:14px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>供应商</th><th>账期</th><th>应付</th><th>已付</th><th>未付</th><th>发票</th><th>状态</th><th>操作</th></tr>'
  +sp.bills.map(function(b){
   return "<tr><td><b>"+esc(spSupplier(b.supplierId).name)+"</b></td><td>"+esc(b.period)+"</td>"
    +"<td>"+money(b.amount)+"</td><td>"+money(b.paid)+"</td>"
    +"<td><b>"+money(b.amount-b.paid)+"</b></td><td>"+esc(b.invoice)+"</td>"
    +"<td>"+spStTag(b.status)+"</td><td>"
    +'<span class="row" style="flex-wrap:wrap">'
    +(b.status==="待对账"?'<button class="btn pri" data-sact="bill-confirm" data-v="'+b.id+'">确认对账</button>':"")
    +(b.amount>b.paid&&b.status!=="待对账"?'<button class="btn pri" data-sact="bill-pay" data-v="'+b.id+'">付款</button>':"")
    +(b.invoice==="未开票"?'<button class="btn" data-sact="bill-invoice" data-v="'+b.id+'">登记发票</button>':"")
    +"</span></td></tr>"}).join("")+"</table></div></div>";
 h+='<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 10px">付款记录</h3>'
  +(sp.payments.length?sp.payments.map(function(p){
    return '<div class="row" style="margin-bottom:8px"><span class="grow">'
     +esc(spSupplier(p.supplierId).name)+" · "+esc(p.method)+'</span><b>'+money(p.amount)
     +'</b><span class="muted">'+esc(p.t)+"</span></div>"}).join("")
   :'<div class="cx-empty">暂无付款记录</div>')+"</div>";
 return h}
/* ---------- 供应链弹窗 ---------- */
function spItemOptions(sel,semiOnly){
 return spEnsure().items.filter(function(i){return semiOnly?i.semi:true})
  .map(function(i){return '<option value="'+i.id+'"'+(i.id===sel?" selected":"")+">"
   +esc(i.name)+"（"+esc(i.spec)+" · "+esc(i.cold)+" · 中央仓 "
   +spStock(i.id,spCentralWh(i))+esc(i.unit)+"）</option>"}).join("")}
function spRowsHtml(kind){
 var rows=window._spRows||[{itemId:"",qty:1}];
 return rows.map(function(r,i){
  return '<div class="cx-itemrow"><select id="sp-row-item-'+i+'">'
   +spItemOptions(r.itemId,kind==="prod")+'</select>'
   +'<input type="number" id="sp-row-qty-'+i+'" value="'+r.qty+'" min="0" step="any" placeholder="数量">'
   +'<button class="btn" data-sact="row-del" data-v="'+i+'" data-k="'+kind+'">删</button></div>'}).join("")
  +'<button class="btn" data-sact="row-add" data-k="'+kind+'">＋ 加一行货品</button>'}
function spReadRows(){
 var rows=[],i=0;
 while($("#sp-row-item-"+i)){
  var qty=parseFloat($("#sp-row-qty-"+i).value)||0;
  if(qty>0)rows.push({itemId:$("#sp-row-item-"+i).value,qty:qty});
  i++}
 return rows}
function spModalOrder(){
 window._spRows=[{itemId:"i11",qty:20},{itemId:"i10",qty:2}];
 showModal("<h2>门店订货</h2>"
  +'<div class="cx-form"><label class="f"><span>订货门店</span><select id="od-store">'
  +cxStores().map(function(s){return "<option>"+esc(s)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>送达日期</span><input type="date" id="od-date" value="'+spDateAdd(1)+'"></label></div>'
  +'<p class="muted" style="margin:12px 0 6px">订货货品（中央厨房统一配送）</p>'
  +'<div id="spRows">'+spRowsHtml("order")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="order-save">提交订货单</button></div>',true)}
function spModalPurchase(){
 window._spRows=[{itemId:"i3",qty:20}];
 var sp=spEnsure();
 showModal("<h2>新建采购单（比价）</h2>"
  +'<div class="cx-form"><label class="f"><span>供应商</span><select id="pu-supplier">'
  +sp.suppliers.map(function(s){
    var qual=s.qualStatus==="已审核"&&s.licExpire>=localToday();
    return '<option value="'+s.id+'"'+(qual?"":" disabled")+">"+esc(s.name)
     +(qual?"":"（资质未审核/已过期，不能采购）")+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>预计到货</span><input type="date" id="pu-eta" value="'+spDateAdd(2)+'"></label>'
  +'<label class="f"><span>入库仓库</span><select id="pu-wh">'
  +sp.warehouses.filter(function(w){return w.kind!=="门店仓"})
   .map(function(w){return '<option value="'+w.id+'">'+esc(w.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<p class="muted" style="margin:12px 0 6px">采购货品（价格按该供应商报价自动带出，比价表里绿色为最低价）</p>'
  +'<div id="spRows">'+spRowsHtml("purchase")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="purchase-save">提交采购审批</button></div>',true)}
function spModalArrive(pu){
 showModal("<h2>到货验收 · "+esc(pu.no)+"</h2>"
  +pu.items.map(function(x,idx){var i=spItem(x.itemId);
   return '<p class="muted" style="margin:10px 0 4px"><b>'+esc(i.name)
    +'</b> 订货 '+x.qty+esc(i.unit)+'</p><div class="cx-form">'
    +'<label class="f"><span>实际到货</span><input type="number" id="ar-arr-'+idx+'" value="'+x.qty+'" min="0" step="any"></label>'
    +'<label class="f"><span>合格数量</span><input type="number" id="ar-ok-'+idx+'" value="'+x.qty+'" min="0" step="any"></label>'
    +'<label class="f"><span>拒收数量</span><input type="number" id="ar-rej-'+idx+'" value="0" min="0" step="any"></label>'
    +'<label class="f"><span>实际单价</span><input type="number" id="ar-price-'+idx+'" value="'+x.price+'" min="0" step="any"></label>'
    +'<label class="f"><span>实际生产日期</span><input type="date" id="ar-prod-'+idx+'" value="'+localToday()+'"></label>'
    +'<label class="f"><span>实际到期日期（留空按保质期）</span><input type="date" id="ar-exp-'+idx+'" value=""></label>'
    +'<label class="f"><span>供应商批次号</span><input id="ar-batch-'+idx+'" placeholder="供应商批次号"></label></div>'}).join("")
  +'<div class="cx-form"><label class="f"><span>验收人</span><input id="ar-by" placeholder="验收人姓名"></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="pu-arrive-save" data-v="'+pu.id+'">确认验收</button></div>',true)}
function spModalProd(pr){
 var sp=spEnsure();
 var selStores=pr?(pr.stores||[]):cxStores();
 showModal("<h2>"+(pr?"修改生产计划":"中央厨房生产计划")+"</h2>"
  +'<div class="cx-form"><label class="f"><span>出品（半成品）</span><select id="pr-item">'
  +spItemOptions(pr?pr.itemId:"i10",true)+"</select></label>"
  +'<label class="f"><span>计划量</span><input type="number" id="pr-qty" value="'
  +(pr?pr.qty:10)+'" min="0" step="any"></label>'
  +'<label class="f"><span>生产日期</span><input type="date" id="pr-date" value="'
  +esc(pr?pr.date||localToday():localToday())+'"></label></div>'
  +multiPickHtml("pr-store-pick","配送门店",cxStores(),selStores,
    '<span style="display:none">'+cxStores().map(function(s){
      return '<input type="checkbox" name="pr-store" value="'+esc(s)+'"'
       +(selStores.indexOf(s)>=0?" checked":"")+">"}).join("")
     +"</span>")
  +'<p class="muted">完成入库时按货品档案配方自动扣中央仓原料；无配方的半成品不能生产。配送门店至少选一家。</p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="prod-save" data-v="'
  +(pr?pr.id:"")+'">'+(pr?"保存修改":"保存生产计划")+"</button></div>",true)}
function spModalTransfer(){
 window._spRows=[{itemId:"i10",qty:1}];
 var sp=spEnsure();
 function whOpts(sel){return sp.warehouses.map(function(w){
  return '<option value="'+w.id+'"'+(w.id===sel?" selected":"")+">"+esc(w.name)+"</option>"}).join("")}
 showModal("<h2>库存调拨</h2>"
  +'<div class="cx-form"><label class="f"><span>调出仓库</span><select id="tr-from">'
  +whOpts("whs0")+'</select></label>'
  +'<label class="f"><span>调入仓库</span><select id="tr-to">'
  +whOpts(sp.warehouses.length>4?"whs1":"whc")+"</select></label></div>"
  +'<p class="muted" style="margin:12px 0 6px">调拨货品</p>'
  +'<div id="spRows">'+spRowsHtml("transfer")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="transfer-save">提交调拨单</button></div>',true)}
function spModalItem(){
 var sp=spEnsure();
 showModal("<h2>货品档案</h2>"
  +'<div class="cx-form">'
  +'<label class="f"><span>货品名称</span><input id="it-name" placeholder="如：牛腩"></label>'
  +'<label class="f"><span>规格</span><input id="it-spec" placeholder="如：整块 5斤"></label>'
  +'<label class="f"><span>单位</span><input id="it-unit" value="斤"></label>'
  +'<label class="f"><span>分类</span><input id="it-cat" value="肉类"></label>'
  +'<label class="f"><span>储存方式（冷链）</span><select id="it-cold">'
  +"<option>常温</option><option>冷藏</option><option>冷冻</option></select></label>"
  +'<label class="f"><span>保质期（天）</span><input type="number" id="it-shelf" value="30" min="1"></label>'
  +'<label class="f"><span>库存预警线</span><input type="number" id="it-warn" value="10" min="0"></label>'
  +'<label class="f"><span>供应商</span><select id="it-supplier">'
  +sp.suppliers.map(function(s){return '<option value="'+s.id+'">'+esc(s.name)+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>采购价</span><input type="number" id="it-price" value="10" min="0" step="any"></label>'
  +'<label class="f"><span>中央厨房半成品</span><select id="it-semi">'
  +'<option value="">否</option><option value="1">是</option></select></label>'
  +'<label class="f"><span>配方（每单位用量，半成品必填）</span><input id="it-recipe" placeholder="如：干辣椒:1.5,菜籽油:0.3"></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="item-save">保存货品</button></div>',true)}
function spModalWh(){
 showModal("<h2>新建仓库</h2>"
  +'<div class="cx-form"><label class="f"><span>仓库名称</span><input id="wh-name" placeholder="如：二店冷藏仓"></label>'
  +'<label class="f"><span>类型</span><select id="wh-kind">'
  +"<option>中央仓</option><option>冷藏仓</option><option>冷冻仓</option><option>门店仓</option></select></label>"
  +'<label class="f"><span>所属门店</span><select id="wh-store"><option>中央厨房</option>'
  +cxStores().map(function(s){return "<option>"+esc(s)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>中央仓用途（生产配送按此仓）</span><select id="wh-central">'
  +'<option value="">不指定</option><option>常温</option><option>冷藏</option><option>冷冻</option></select></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="wh-save">保存仓库</button></div>',true)}
function spModalSupplier(s){
 s=s||{name:"",contact:"",phone:"",cat:"",license:"",foodLic:"",
  licExpire:spDateAdd(365),qualStatus:"待审核",terms:30,
  score:{ontime:90,quality:90,price:90,service:90}};
 showModal("<h2>"+(s.id?"供应商资质绩效":"新增供应商")+"</h2>"
  +'<div class="cx-form">'
  +'<label class="f"><span>供应商名称</span><input id="su-name" value="'+esc(s.name)+'"></label>'
  +'<label class="f"><span>联系人</span><input id="su-contact" value="'+esc(s.contact)+'"></label>'
  +'<label class="f"><span>电话</span><input id="su-phone" value="'+esc(s.phone)+'"></label>'
  +'<label class="f"><span>供应品类</span><input id="su-cat" value="'+esc(s.cat)+'"></label>'
  +'<label class="f"><span>营业执照号</span><input id="su-license" value="'+esc(s.license)+'"></label>'
  +'<label class="f"><span>食品经营许可证</span><input id="su-foodlic" value="'+esc(s.foodLic)+'"></label>'
  +'<label class="f"><span>证照到期日</span><input type="date" id="su-expire" value="'+esc(s.licExpire)+'"></label>'
  +'<label class="f"><span>账期（天）</span><input type="number" id="su-terms" value="'+s.terms+'" min="0"></label>'
  +'<label class="f"><span>绩效 · 准时率</span><input type="number" id="su-ontime" value="'+s.score.ontime+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 合格率</span><input type="number" id="su-quality" value="'+s.score.quality+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 价格</span><input type="number" id="su-price" value="'+s.score.price+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 服务</span><input type="number" id="su-service" value="'+s.score.service+'" min="0" max="100"></label>'
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="supplier-save" data-v="'+(s.id||"")+'">保存供应商</button></div>',true)}
function spOrderById(id){return spEnsure().orders.filter(function(o){return o.id===id})[0]}
function spModalShip(o){
 var cold=o.items.some(function(x){return spItem(x.itemId).cold!=="常温"});
 showModal("<h2>发车配送 · "+esc(o.store)+"</h2>"
  +'<p class="muted">'+o.items.map(function(x){var i=spItem(x.itemId);
    var have=spStock(x.itemId,spCentralWh(i));
    return esc(i.name)+" 订 "+x.qty+esc(i.unit)+" · 中央仓可用 "+have+esc(i.unit)
     +(have<x.qty?"（不足，按实际发车量）":"")}).join("<br>")+"</p>"
  +'<div class="cx-form"><label class="f"><span>司机</span><input id="sh-driver" value="刘师傅"></label>'
  +'<label class="f"><span>车辆</span><input id="sh-vehicle" value="川C·冷链 8821"></label>'
  +(cold?'<label class="f"><span>车厢温度（冷链）</span><input id="sh-temp" value="3.2℃"></label>':"")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="order-ship-save" data-v="'+o.id+'">确认发车</button></div>',true)}
function spModalSign(o){
 showModal("<h2>门店签收 · "+esc(o.store)+"</h2>"
  +'<div class="cx-form">'
  +o.items.map(function(x,idx){var i=spItem(x.itemId);
    var sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
    return '<label class="f"><span>'+esc(i.name)+' 实收（订 '+x.qty
     +' · 发车 '+sent+esc(i.unit)+'）</span>'
     +'<input type="number" id="sg-got-'+idx+'" value="'+sent
     +'" min="0" max="'+sent+'" step="any"></label>'}).join("")
  +'<label class="f"><span>短收差额去向</span><select id="sg-short-act">'
  +'<option value="pending">待查挂账（稍后处理）</option>'
  +'<option value="return">退回中央仓</option>'
  +'<option value="scrap">报损处理</option></select></label>'
  +'<label class="f"><span>签收人</span><input id="sg-by" placeholder="店长/收货人姓名"></label>'
  +'<label class="f"><span>差异说明（无差异留空）</span><input id="sg-diff" placeholder="如：蔬菜包少1包，已拍照"></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="order-sign-save" data-v="'+o.id+'">确认签收入库</button></div>',true)}
function spModalTrack(o){
 showModal("<h2>物流跟踪 · "+esc(o.no)+"</h2>"
  +'<p class="muted">'+esc(o.store)+" · "+esc(spOrderItemsText(o))
  +(o.driver?"<br>司机 "+esc(o.driver)+" · "+esc(o.vehicle)
    +(o.temp?" · 车厢温度 "+esc(o.temp):""):"")+"</p>"
  +'<div style="border-left:3px solid var(--border);padding-left:16px;margin:14px 0">'
  +(o.timeline||[]).map(function(t){
    return '<div style="margin-bottom:10px"><b>'+esc(t.text)+'</b><br>'
     +'<span class="muted">'+esc(t.t)+"</span></div>"}).join("")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
