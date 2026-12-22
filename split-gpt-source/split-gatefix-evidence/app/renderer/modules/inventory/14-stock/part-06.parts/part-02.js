 if(stockTab==="buy"){
  var _pendDocs=(S.inboundDocs||[]).filter(function(d){return d.status==="待审核"});
  h+='<div class="card" id="stkAudit"><div class="row"><h3 style="margin:0;font-size:19px">入库单列表</h3>'
   +'<span class="badge b-busy">待审核 '+_pendDocs.length+' 单</span>'
   +'<span class="badge">共 '+(S.inboundDocs||[]).length+' 单</span><span class="grow"></span>'
   +'<button class="btn" data-act="inbound-export">导出Excel</button>'
   +'<button class="btn pri big" data-act="po-open">＋ 新建采购</button></div>'
   +(_pendDocs.length?_pendDocs.map(function(d){
     return '<div class="mp-row" id="doc-'+d.id+'"><div class="mp-main"><b>'+esc(d.no)+" · "+esc(d.supplier||"")+'</b>'
      +'<div class="muted">'+esc(d.updatedAt||"")+" · "+(d.lines||[]).map(function(x){
        return esc(x.name)+" "+x.qty+esc(x.unit||"")+" × "+money(x.price||0)}).join("、")
      +" · 金额 "+money(d.total||0)+'</div></div>'
      +'<button class="btn" data-act="inbound-doc-export" data-id="'+d.id+'">导出Excel</button>'
      +'<button class="btn pri" data-act="stk-sbi-approve" data-id="'+d.id+'">审核</button>'
      +'<button class="btn" data-act="stk-sbi-edit" data-id="'+d.id+'">编辑</button>'
      +'</div>'}).join("")
    :'<p class="muted">暂无待审核入库单</p>')
   +(S.inboundDocs||[]).filter(function(d){return d.status==="已过账"}).slice(0,10).map(function(d){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+" · 已审核入库</b>"
      +'<div class="muted">'+esc(d.postedAt||d.updatedAt||"")+" · 金额 "+money(d.total||0)+'</div></div>'
      +'<button class="btn" data-act="inbound-doc-export" data-id="'+d.id+'">导出Excel</button>'
      +'<button class="btn" data-act="stk-sbi-reverse" data-id="'+d.id+'">反审核</button></div>'}).join("")
   +'</div>';
  h+='<div class="card" id="stkBuy">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">采购补货</h3>'
   +'<span class="badge b-busy">待到货 '+pendingPO.length+" 单</span>"
   +'<span class="badge">未付应付 '+money(unpaid)+"</span>"
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="po-gen">按低库存生成补货单</button>'
   +'<button class="btn pri big" data-act="po-open">＋ 新建采购</button></div>'
   +(S.purchaseOrders.length?S.purchaseOrders.map(function(p){
     var amt=poAmount(p);
     var badge=p.status==="已到货"?"b-free"
      :(p.status==="已取消"||p.status==="已驳回")?"b-off":"b-busy";
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(p.no)
      +" · "+esc(p.supplier)+"</b>"
      +'<div class="muted">'+p.createdAt+" · "
      +p.items.map(function(x){return esc(x.name)+" "
        +(x.receivedQty!=null?x.receivedQty+"/":"")+x.qty+esc(x.unit||"")
        +" × "+money(x.price||0)}).join("、")
      +" · 金额 "+money(amt)
      +(p.returnAmt?" · 已退货 "+money(p.returnAmt):"")
      +((p.refundDue||0)>0?" · 待供应商退款 "+money(p.refundDue):"")
      +(p.receivedAt?" · 到货 "+p.receivedAt:"")+"</div></div>"
      +'<span class="badge '+badge+'">'+p.status+"</span>"
      +((p.status==="已到货"||p.status==="部分到货")
        ?'<span class="badge '+(p.payStatus==="已付"?"b-free":"b-busy")+'">'
         +esc(p.payStatus||"未付")+"</span>":"")
      +(p.status==="申请待审批"
        ?'<button class="btn pri" data-act="po-approve" data-id="'+p.id+'">批准采购</button>'
         +'<button class="btn" data-act="po-reject" data-id="'+p.id+'">驳回</button>':"")
      +(p.status==="待到货"||p.status==="部分到货"
        ?'<button class="btn pri" data-act="po-receive-open" data-id="'+p.id+'">到货入库</button>':"")
      +(p.status==="已到货"||p.status==="部分到货"
        ?'<button class="btn" data-act="po-return-open" data-id="'+p.id+'">采购退货</button>'
         +'<button class="btn" data-act="po-pay" data-id="'+p.id+'">'
         +(p.payStatus==="已付"?"付款记录":"付款")+"</button>":"")
      +(p.status==="待到货"||p.status==="申请待审批"
        ?'<button class="btn" data-act="po-edit" data-id="'+p.id+'">修改</button>':"")
      +(p.status==="待到货"
        ?'<button class="btn" data-act="po-cancel" data-id="'+p.id+'">取消订单</button>'
        :p.status==="部分到货"
         ?'<button class="btn" data-act="po-cancel" data-id="'+p.id+'">关闭剩余</button>':"")
      +(p.status==="已到货"||p.status==="部分到货"?""
        :'<button class="mini red" data-act="po-del" data-id="'+p.id+'">删除</button>')
      +"</div>"}).join("")
    :'<p class="muted">暂无采购单</p>')
   +(function(){
     var priceMap=supplierLatestPrices();
     var names=Object.keys(priceMap).filter(function(n){
      return Object.keys(priceMap[n]).length>1});
     return names.length?'<h3 style="margin:22px 0 6px">采购比价（每家最新价）</h3>'
      +names.map(function(n){
        var sups=Object.keys(priceMap[n]).sort(function(a,b){
         return priceMap[n][a].price-priceMap[n][b].price});
        var low=priceMap[n][sups[0]];
        return '<div class="mp-row"><div class="mp-main"><b>'+esc(n)
         +'</b><div class="muted">'
         +sups.map(function(sup){return esc(sup)+" "
           +money(priceMap[n][sup].price)
           +(priceMap[n][sup].at?"（"+esc(priceMap[n][sup].at.slice(0,10))+"）":"")}).join(" · ")
         +" · 最低 "+esc(sups[0])+" "+money(low.price)+"</div></div>"
         +'<button class="btn pri" data-act="po-compare-order" data-name="'
         +esc(n)+'" data-supplier="'+esc(sups[0])+'" data-price="'
         +low.price+'">按最低价下单</button></div>'}).join("")
      :""})()
   +"</div>";
 }
 if(stockTab==="sup"){
  h+='<div class="card" id="stkSup">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">供应商</h3>'
   +'<span class="badge">未付应付合计 '+money(unpaid)+"</span>"
   +'<span class="grow"></span>'
   +bulkBtn("supplier")
   +'<button class="btn pri big" data-act="supplier-open">＋ 新增供应商</button></div>'
   +'<div class="promo-grid" style="margin-top:14px">'
   +(S.suppliers.length?S.suppliers.map(function(s){
     var n=S.inventory.filter(function(i){
      return i.supplier===s.name}).length;
     var owe=S.purchaseOrders.filter(function(p){
       return p.supplier===s.name
        &&(p.status==="已到货"||p.status==="部分到货")
        &&p.payStatus!=="已付"})
      .reduce(function(t,p){return t+poReceivedAmount(p)},0);
     var bought=S.purchaseOrders.filter(function(p){
       return p.supplier===s.name
        &&(p.status==="已到货"||p.status==="部分到货")})
      .reduce(function(t,p){return t+poReceivedAmount(p)},0);
     return '<div class="promo-card"><b style="font-size:16.5px">'
      +esc(s.name)+"</b>"
      +'<p class="muted" style="margin:8px 0">联系人 '+esc(s.contact||"")
      +" · "+esc(maskPhone(s.phone||""))
      +(s.address?"<br>地址："+esc(s.address):"")
      +"<br>供应品类："+esc(s.cats||"")+" · 账期："+esc(s.terms||"")
      +"<br>在供原料 "+n+" 种 · 累计采购 "+money(bought)
      +" · 未付应付 "+money(owe)+"</p>"
      +'<div class="row">'
      +(s.phone?'<a class="btn" href="tel:'+esc(maskPhone(s.phone))+'">拨打电话</a>':"")
      +'<button class="btn" data-act="supplier-open" data-id="'+s.id+'">编辑</button>'
      +'<button class="mini red" data-act="supplier-del" data-id="'+s.id+'">删除</button>'
      +"</div></div>"}).join("")
    :'<p class="muted">暂无供应商</p>')
   +"</div></div>";
 }
 if(stockTab==="count"){h+=cntTabHtml()}
 if(stockTab==="loss"){
  var lossLedger=S.stockLedger.filter(function(x){
   return x.type==="损耗"});
  var byReason={},byItem={};
  lossLedger.forEach(function(x){
   var inv=invByName(x.name),
    amt=x.amt!=null?-x.amt:-x.qty*(inv?inv.cost||0:0);
   byReason[x.note||"其他"]=(byReason[x.note||"其他"]||0)+amt;
   byItem[x.name]=(byItem[x.name]||0)+amt});
  h+='<div class="card" id="stkLoss">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">损耗管理</h3>'
   +'<span class="grow"></span>'
   +'<select id="loss-item" aria-label="损耗原料">'
   +S.inventory.map(function(i){
     return '<option value="'+i.id+'">'+esc(i.name)
      +"（剩"+i.qty+esc(i.unit)+"）</option>"}).join("")+"</select>"
   +'<button class="btn" data-act="loss-export">导出报损单 CSV</button>'
   +'<button class="btn pri" data-act="loss-open">登记损耗</button></div>'
   +'<div class="kpi" style="margin-top:14px">'
   +'<div class="card"><div class="l">累计损耗金额</div><div class="v">'
   +money(lossVal)+"</div></div>"
   +'<div class="card"><div class="l">损耗登记笔数</div><div class="v">'
   +lossLedger.length+" 笔</div></div>"
   +'<div class="card"><div class="l">损耗率（损耗/库存值）</div><div class="v">'
   +(totalVal?Math.round(lossVal/totalVal*1000)/10:0)+"%</div></div></div>"
   +(Object.keys(byReason).length
     ?"<h3>按原因</h3>"+Object.keys(byReason).sort(function(a,b){
        return byReason[b]-byReason[a]}).map(function(k){
        return '<div class="mp-row"><div class="mp-main"><b>'+esc(k)
         +'</b></div><b>'+money(byReason[k])+"</b></div>"}).join("")
     :"")
   +(Object.keys(byItem).length
     ?"<h3>按原料</h3>"+Object.keys(byItem).sort(function(a,b){
        return byItem[b]-byItem[a]}).map(function(k){
        var inv=invByName(k);
        return '<div class="mp-row"><div class="mp-main"><b>'+esc(k)+"</b>"
         +'<div class="muted">累计损耗 '+(inv?inv.loss||0:0)
         +(inv?esc(inv.unit):"")+"</div></div><b>"+money(byItem[k])+"</b>"
         +(inv?'<button class="btn" data-act="stock-move" data-kind="loss" data-id="'
           +inv.id+'">再登记损耗</button>':"")
         +"</div>"}).join("")
     :'<p class="muted">暂无损耗登记</p>')
   +'<h3 style="margin-top:22px">报损单记录</h3>'
   +(lossLedger.length?'<div class="rep-wrap"><table class="rep-table">'
     +"<tr><th>单号</th><th>时间</th><th>原料</th><th>数量</th><th>金额</th><th>原因</th></tr>"
     +lossLedger.slice(0,50).map(function(x){
       var inv2=invByName(x.name);
       return "<tr><td>"+esc(x.no||"")+"</td><td>"+esc(x.time)+"</td><td><b>"
        +esc(x.name)+"</b></td><td>"+(-x.qty)+esc(x.unit||"")+"</td><td>"
        +money(x.amt!=null?-x.amt:-x.qty*(inv2?inv2.cost||0:0))
        +"</td><td>"+esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
    :'<p class="muted">还没有报损单</p>')
   +"</div>";
 }
 if(stockTab==="ledger"){
  var types=["全部","入库","采购入库","出库","领料出库","售出扣减","损耗",
   "盘点调整","调拨出库","调拨入库","采购退货","新增原料","导入更新","期初库存"];
  var rows=ledgerFiltered();
  var ledBys=["全部"];S.stockLedger.forEach(function(x){
   if(x.by&&ledBys.indexOf(x.by)<0)ledBys.push(x.by)});
  var ledAmt=rows.reduce(function(n,x){
   var invL=invById(x.invId)||invByName(x.name);
   return n+(x.amt!=null?x.amt:x.qty*(invL?invL.cost||0:0))},0);
  h+='<div class="card" id="stkLedger">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">出入库流水</h3>'
   +'<span class="muted">共 '+rows.length+" 条 · 金额合计 "+money(ledAmt)+"</span>"
   +'<span class="grow"></span>'
   +'<input id="led-q" placeholder="搜原料/单号/说明/操作人" value="'+esc(ledgerQ)+'" style="width:190px">'
   +'<select id="led-type" aria-label="流水类型">'
   +types.map(function(t){
     return "<option"+(ledgerType===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></div>"
   +'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">'
   +'<label>从 <input id="led-from" type="date" value="'+esc(ledgerFrom)+'"></label>'
   +'<label>到 <input id="led-to" type="date" value="'+esc(ledgerTo)+'"></label>'
   +'<select id="led-by" aria-label="操作人">'
   +ledBys.map(function(t){
     return "<option"+(ledgerBy===t?" selected":"")+">"+esc(t)+"</option>"}).join("")
   +"</select>"
   +'<select id="led-wh" aria-label="仓库">'
   +["全部"].concat(S.warehouses).map(function(t){
     return "<option"+(ledgerWh===t?" selected":"")+">"+esc(t)+"</option>"}).join("")
   +"</select>"
   +'<button class="btn pri" data-act="ledger-filter">筛选</button>'
   +'<button class="btn" data-act="ledger-export">导出流水 Excel</button>'
   +'<button class="btn" data-act="ledger-export-xlsx">导出Excel</button></div>'
   +(rows.length?rows.slice(0,ledgerN).map(function(x){
     var invR=invById(x.invId)||invByName(x.name);
     var amtR=x.amt!=null?x.amt:r2(x.qty*(invR?invR.cost||0:0));
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.type)
      +" · "+esc(x.name)+" "+(x.qty>0?"+":"")+x.qty+esc(x.unit)+"</b>"
      +'<div class="muted">'+x.time+(x.no?" · 单号 "+esc(x.no):"")
      +(x.by?" · 操作人 "+esc(x.by):"")
      +((x.wh||(invR?invR.warehouse:""))?" · 仓库 "+esc(x.wh||invR.warehouse):"")
      +(x.note?" · "+esc(x.note):"")+" · 结余 "+x.balance+esc(x.unit)
      +"</div></div>"
      +'<b style="color:'+(amtR<0?"#c93b32":"inherit")+'">'
      +(amtR>0?"+":"")+money(amtR)+"</b></div>"}).join("")
    :'<p class="muted">暂无流水</p>')
   +(rows.length>ledgerN
     ?'<div class="row" style="margin-top:14px"><button class="btn big" data-act="ledger-more">查看更多（还剩 '
      +(rows.length-ledgerN)+" 条）</button></div>":"")
   +'<h3 style="margin:22px 0 6px">操作日志</h3>'
   +((S.logs||[]).slice(0,20).map(function(l){
     return '<div class="mp-row"><div class="mp-main"><b>'
      +esc(l.act)+'</b><div class="muted">'+esc(l.t)+" · "
      +esc(l.detail||"")+"</div></div></div>"}).join("")
    ||'<p class="muted">暂无操作日志</p>')
   +"</div>";
 }
 if(stockTab==="report"){
  var stkFrom=stkRepRange==="today"?localToday()
   :stkRepRange==="7"?daysAgo(6):stkRepRange==="30"?daysAgo(29)
   :stkRepRange==="month"?localToday().slice(0,8)+"01":"0000-01-01";
  var stkLabel={today:"今日","7":"近7天","30":"近30天",month:"本月",all:"全部"}[stkRepRange];
  var moves={},stkInAmt=0,stkOutAmt=0,stkDeductAmt=0,stkLossAmt=0,stkRetAmt=0;
  S.stockLedger.forEach(function(x){
   if(x.type==="期初库存")return;
   if(String(x.time||"").slice(0,10)<stkFrom)return;
   var inv0=invByName(x.name);
   var amt0=x.amt!=null?Math.abs(x.amt):Math.abs(x.qty||0)*(inv0?inv0.cost||0:0);
   if(x.type==="入库"||x.type==="采购入库")stkInAmt+=amt0;
   else if(x.type==="出库"||x.type==="领料出库")stkOutAmt+=amt0;
   else if(x.type==="售出扣减")stkDeductAmt+=amt0;
   else if(x.type==="损耗")stkLossAmt+=amt0;
   else if(x.type==="采购退货")stkRetAmt+=amt0;
   if(!moves[x.name])moves[x.name]={inn:0,out:0,loss:0,adj:0};
   var m=moves[x.name];
   if(x.type==="入库"||x.type==="采购入库"||x.type==="新增原料")m.inn+=x.qty;
   else if(x.type==="出库"||x.type==="领料出库"||x.type==="售出扣减")m.out+=-x.qty;
   else if(x.type==="损耗"||x.type==="采购退货")m.loss+=-x.qty;
   else if(x.type==="盘点调整"||x.type==="导入更新")m.adj+=x.qty});
  var catVal2={},catVal3={};S.inventory.forEach(function(i){
   invCatMigrate(i);
   catVal2[i.cat1]=(catVal2[i.cat1]||0)+i.qty*(i.cost||0);
   var p3=invCatPath(i);
   catVal3[p3]=(catVal3[p3]||0)+i.qty*(i.cost||0)});
  var maxCat2=Math.max(1,Math.max.apply(null,
   Object.keys(catVal2).map(function(k){return catVal2[k]}).concat([1])));
  var stale=S.inventory.filter(function(i){
   return i.qty>0&&!(moves[i.name]&&moves[i.name].out>0)});
  var stkDishRev=0,stkDishCost=0;
  S.bills.forEach(function(b){
   if(b.voided||billBizDate(b)<stkFrom)return;
   (b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i)||i.tableware||i.name==="餐具")return;
    var d=dishById(i.dishId)||S.dishes.filter(function(x){return x.name===i.name})[0];
    stkDishRev+=i.price*i.qty;
    var dc=d?costCardCalc(d):null;
    stkDishCost+=((dc&&dc.has)?dc.total
     :(d&&d.cost!=null?d.cost:i.price*0.35))*(i.weight?i.weight*i.qty:i.qty)})});
  window._stkReport={label:stkLabel,moves:moves,inAmt:stkInAmt,outAmt:stkOutAmt,
   deductAmt:stkDeductAmt,lossAmt:stkLossAmt,retAmt:stkRetAmt,
   dishRev:stkDishRev,dishCost:stkDishCost,totalVal:totalVal};
  h+=repSectionHtml("stock","库存报表",
   window._stkRepSet==="chain"?STK_REP_CHAIN:STK_REP_MAIN);
 }

