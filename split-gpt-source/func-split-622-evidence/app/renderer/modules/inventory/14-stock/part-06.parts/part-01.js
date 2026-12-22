/* split-deep2: modules/inventory/14-stock.js 第3276-4083行 (part 6/6), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc31(L){
invCatMigrate(L.i);
if(stockCat!=="全部"&&L.i.cat1!==stockCat)return {__r:1,v:(false)}
if(stockCat2!=="全部"&&L.i.cat2!==stockCat2)return {__r:1,v:(false)}
if(stockCat3!=="全部"&&L.i.cat3!==stockCat3)return {__r:1,v:(false)}
if(stockStatus==="低库存"&&L.i.qty>L.i.warn)return {__r:1,v:(false)}
if(stockStatus==="已断货"&&L.i.qty>0)return {__r:1,v:(false)}
if(stockStatus==="临期"&&stockExpireDays(L.i)>S.stockRules.expireDays)return {__r:1,v:(false)}
}
function __fsc32(L){
if(stockStatus==="超储"&&!(L.i.maxQty>0&&L.i.qty>L.i.maxQty))return {__r:1,v:(false)}
if(stockStatus==="正常"&&stockState(L.i)[0]!=="正常")return {__r:1,v:(false)}
if(stockQ&&L.i.name.indexOf(stockQ)<0
    &&(L.i.supplier||"").indexOf(stockQ)<0
    &&(L.i.barcode||"").indexOf(stockQ)<0)return {__r:1,v:(false)}
return {__r:1,v:(true)}
}
function __fsd30(Lup,__this,__args,i){var L={__up:Lup,__this:__this,__args:__args};L.i=i;var __hs=[__fsc31,__fsc32];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp29(L){return (function (i){return __fsd30(L,this,arguments,i)})}
function __fsc33(L){
L.catVal=({});
S.inventory.forEach(function(i){
   invCatMigrate(i);
   L.catVal[i.cat1]=(L.catVal[i.cat1]||0)+i.qty*(i.cost||0)});
L.maxCat=(Math.max(1,Math.max.apply(null,
   Object.keys(L.catVal).map(function(k){return L.catVal[k]}).concat([1]))));
L.h+='<div class="card"><h3>库存总览</h3>'
   +Object.keys(L.catVal).map(function(c){
     var n=S.inventory.filter(function(i){return i.cat1===c}).length;
     return '<div class="bar-row"><div class="bl">'+c+"（"+n+'种）</div>'
      +'<div class="bar" style="width:'
      +Math.max(3,Math.round(L.catVal[c]/L.maxCat*420))+'px"></div>'
      +"<b>"+money(L.catVal[c])+"</b></div>"}).join("")
   +(L.low.length?'<p class="muted" style="margin-top:12px"><b style="color:#c93b32">补货建议：</b>'
     +L.low.map(function(i){return esc(i.name)+" 补 "+Math.max(1,invSuggest(i))
       +esc(i.unit)+"（"+esc(i.supplier||"未设供应商")+"）"}).join("；")
     +"</p>":"")
   +(L.expiring.length?'<p class="muted"><b style="color:#c93b32">临期提醒：</b>'
     +L.expiring.map(function(i){var ed=stockExpireDays(i);
       return esc(i.name)+" "+i.qty+esc(i.unit)
        +(ed<0?" 已过期":" 剩"+ed+"天到期")}).join("；")+"</p>":"")
   +"</div>";
L.list=((S.inventory).filter(__fsp29(L)));
}
function __fsc34(L){
L.h+='<div class="card" id="stkList" style="border:1.5px solid var(--primary)">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">原料库存</h3>'
   +'<span class="badge b-free">'+L.list.length+" / "+S.inventory.length+" 种</span>"
   +'<span class="grow"></span>'
   +'<input id="stk-q" placeholder="搜原料/供应商/条码" value="'+esc(stockQ)+'" style="width:200px">'
   +'<select id="stk-status" aria-label="库存状态">'
   +["全部","低库存","已断货","临期","超储","正常"].map(function(s){
     return "<option"+(stockStatus===s?" selected":"")+">"+s+"</option>"}).join("")
   +"</select>"
   +'<button class="btn pri" data-act="stock-filter">筛选</button>'
   +bulkBtn("stock")
   +'<button class="btn pri" data-act="stock-add-open">＋ 新增原料</button>'
   +'<button class="btn" data-act="opening-open">期初建账</button>'
   +'<button class="btn" data-act="stock-export">导出当前库存</button>'
   +'<button class="btn" data-act="ledger-export">导出出入库流水</button>'
   +'<button class="btn" data-act="stock-template">下载导入模板 CSV</button>'
   +'<button class="btn" data-act="stock-template-xlsx">下载导入模板 Excel</button>'
   +'<label class="btn teal">导入库存（Excel/CSV）'
   +'<input type="file" id="stock-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
   +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
   +'<input id="stk-scan" placeholder="扫码入库：扫条码或输原料名，回车直接入库" style="width:360px;font-size:18px;padding:12px">'
   +'<button class="btn pri big" data-act="stk-scan-in">扫码入库</button>'
   +'<button class="btn pri big" data-act="stk-sbi-open">批量快速入库</button></div>'
   +'<p class="muted">导入前预览 · 导出库存/流水</p>'
   +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
   +'<b>三级分类</b>'
   +'<select id="stk-cat1" aria-label="一级分类">'
   +'<option'+(stockCat==="全部"?" selected":"")+'>全部</option>'
   +stockCatOptions(1,null,null,stockCat)+"</select>"
   +'<select id="stk-cat2" aria-label="二级分类">'
   +'<option'+(stockCat2==="全部"?" selected":"")+'>全部</option>'
   +(stockCat==="全部"?"":stockCatOptions(2,stockCat,null,stockCat2))
   +"</select>"
   +'<select id="stk-cat3" aria-label="三级分类">'
   +'<option'+(stockCat3==="全部"?" selected":"")+'>全部</option>'
   +(stockCat==="全部"||stockCat2==="全部"?""
     :stockCatOptions(3,stockCat,stockCat2,stockCat3))
   +"</select>"
   +'<button class="btn pri" data-act="stock-cat-filter">按分类筛选</button>'
   +"</div>"
   +'<div class="promo-grid">'
   +(L.list.length?L.list.map(function(i){
     var st=stockState(i),ed=stockExpireDays(i),daily=invDailyUse(i);
     var days=daily>0?Math.floor(i.qty/daily):null;
     return '<div class="promo-card"><div class="row" style="align-items:flex-start">'
      +'<div class="grow"><b style="font-size:17px">'+esc(i.name)+"</b>"
      +'<div class="mp-meta"><span class="badge">'+esc(invCatPath(i))+"</span>"
      +'<span class="badge '+st[1]+'">'+st[0]+"</span>"
      +(i.maxQty>0&&i.qty>i.maxQty?'<span class="badge b-busy">超储</span>':"")
      +'<span class="badge">'+esc(i.warehouse||"后厨仓")+"</span>"
      +(i.location?'<span class="badge">'+esc(i.location)+"</span>":"")
      +"</div></div>"
      +'<div style="text-align:right"><b style="font-size:22px'
      +(i.qty<=i.warn?";color:#c93b32":"")+'">'+i.qty+"</b> "+esc(i.unit)
      +'<div class="muted">预警线 '+i.warn+"</div></div></div>"
      +'<p class="muted" style="margin:10px 0 0">成本 '+money(i.cost||0)
      +"/"+esc(i.unit)+" · 库存值 "+money(i.qty*(i.cost||0))
      +" · 累计损耗 "+(i.loss||0)+esc(i.unit)
      +(days!=null?" · 还能用约 "+days+" 天":"")
      +"<br>供应商："+esc(i.supplier||"未设置")
      +(i.buyUnit&&i.buyUnit!==i.unit?" · 采购单位 "+esc(i.buyUnit)
        +"（1"+esc(i.buyUnit)+"="+i.buyRate+esc(i.unit)+"）":"")
      +(i.barcode?"<br>条码："+esc(i.barcode):"")
      +(i.expire?"<br>最早到期 "+i.expire
        +(ed<0?"（已过期）":ed<=S.stockRules.expireDays?"（剩"+ed+"天）":""):"")
      +" · "+((i.batches||[]).length)+" 个批次"
      +(i.qty<=i.warn?"<br>建议补货 "+Math.max(1,invSuggest(i))+esc(i.unit):"")
      +"</p>"
      +'<div class="row" style="margin-top:12px">'
      +'<button class="btn pri" data-act="stock-move" data-kind="in" data-id="'+esc(i.id)+'">入库</button>'
      +'<button class="btn" data-act="stock-move" data-kind="out" data-id="'+esc(i.id)+'">出库</button>'
      +'<button class="btn" data-act="stock-move" data-kind="loss" data-id="'+esc(i.id)+'">损耗</button>'
      +'<button class="btn" data-act="stock-batches" data-id="'+esc(i.id)+'">批次</button>'
      +'<button class="btn" data-act="stock-edit" data-id="'+esc(i.id)+'">编辑</button>'
      +'<button class="mini red" data-act="stock-del" data-id="'+esc(i.id)+'">删除</button>'
      +"</div></div>"}).join("")
     :'<p class="muted">暂无原料</p>')
   +"</div></div>";
}
function __fsp38(L){return (S.dishes.map(function(d){
    return {d:d,card:costCardOf(d),calc:costCardCalc(d)}})
   .filter(function(x){
    if(ccCat!=="全部"&&x.d.cat!==ccCat)return false;
    if(ccQ&&x.d.name.indexOf(ccQ)<0)return false;
    if(ccFilter==="已设"&&!x.card.has)return false;
    if(ccFilter==="未设"&&x.card.has)return false;
    if(ccFilter==="毛利低于50%"&&!(x.card.has&&x.calc.margin<50))return false;
    return true}))}
function __fsp39(L){return (function(a,b){
    if(ccFilter==="毛利低于50%")return a.calc.margin-b.calc.margin;
    if(ccCat==="全部"&&a.d.cat!==b.d.cat)
     return String(a.d.cat)<String(b.d.cat)?-1:1;
    return (b.card.has?1:0)-(a.card.has?1:0)})}
function __fsc40(L){
L.lowNames=(L.low.map(function(i){return i.name}));
L.affected=(S.recipes.filter(function(r){
   return r.items.some(function(x){
    return L.lowNames.indexOf(x.name)>=0})}));
L.ccList=(__fsp38(L).sort(__fsp39(L)));
L.ccMargins=(S.dishes.map(function(d){return costCardCalc(d)})
   .filter(function(c){return c.has}));
L.avgMargin=(L.ccMargins.length?Math.round(L.ccMargins.reduce(
   function(n,c){return n+c.margin},0)/L.ccMargins.length*10)/10:0);
L.h+='<div class="card" id="stkRecipe" style="border:1.5px solid var(--primary)">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">成本卡</h3>'
   +'<span class="badge '+(S.stockRules.autoDeduct?"b-free":"b-off")+'">'
   +(S.stockRules.autoDeduct?"售出自动扣料已开启":"售出自动扣料已关闭")+"</span>"
   +'<span class="grow"></span>'
   +'<input id="cc-q" placeholder="搜菜名" value="'+esc(ccQ)+'" style="width:150px">'
   +'<select id="cc-filter" aria-label="成本卡状态">'
   +["全部","已设","未设","毛利低于50%"].map(function(s){
     return "<option"+(ccFilter===s?" selected":"")+">"+s+"</option>"}).join("")
   +"</select>"
   +'<button class="btn pri" data-act="cc-filter-btn">筛选</button>'
   +'<button class="btn" data-act="cc-export">导出成本卡</button></div>'
   +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
   +'<b>先选分类</b>'
   +["全部"].concat(S.dishes.reduce(function(a,d){
      if(d.cat&&a.indexOf(d.cat)<0)a.push(d.cat);return a},[]))
    .map(function(cat){
     var inCat=S.dishes.filter(function(d){return cat==="全部"||d.cat===cat});
     var setN=inCat.filter(function(d){return costCardOf(d).has}).length;
     return '<button class="chip'+(ccCat===cat?" on":"")
      +'" data-act="cc-cat" data-id="'+esc(cat)+'">'+esc(cat)
      +" "+setN+"/"+inCat.length+"</button>"}).join("")
   +"</div>"
   +'<p class="muted">已设 '+L.ccSet+" / "+S.dishes.length+" 道"
   +(L.ccMargins.length?" · 已设菜品平均毛利率 "+L.avgMargin+"%":"")
   +" · 点一道菜设置成本卡：原料用量、单价、损耗、调料、人工</p>"
   +(L.affected.length?'<div class="tq-warn">原料低库存关联菜品：'
     +L.affected.map(function(r){
       var d=S.dishes.filter(function(x){return x.name===r.dish})[0];
       return esc(r.dish)+(d?(d.soldout?"（已沽清）"
         :' <button class="mini" data-act="dish-soldout" data-id="'
          +d.id+'">一键沽清</button>'):"")}).join("、")
     +"</div>":"")
   +(L.ccList.length?(function(){var lastCat="";
     return L.ccList.map(function(x){
     var d=x.d,c=x.calc;
     var head="";
     if(ccCat==="全部"&&d.cat!==lastCat){lastCat=d.cat;
      head='<h3 style="margin:20px 0 4px">'+esc(d.cat||"其他")+"</h3>"}
     return head+'<div class="mp-row"><div class="mp-main"><b>'+esc(d.name)+"</b> "
      +(x.card.has?'<span class="badge b-free">已设成本卡</span>'
        :'<span class="badge b-busy">未设成本卡</span>')
      +(x.card.has&&c.margin<50?' <span class="badge b-off">毛利偏低</span>':"")
      +'<div class="muted">售价 '+money(d.price)
      +" · 每份成本 "+money(c.total)
      +(x.card.has?"（原料 "+money(c.material)
        +(c.seasoning+c.labor+c.other>0?" + 调料人工其他 "
          +money(c.seasoning+c.labor+c.other):"")+"）"
        :"（手填成本价）")
      +" · 毛利率 "+c.margin+"% · 成本率 "+c.costRate+"%"
      +(x.calc.unbound?' <span class="badge b-off">'
        +x.calc.unbound+' 种原料未绑定</span>':"")
      +(x.card.items.length?"<br>每份用："+x.card.items.map(function(it){
         return (it.bound?esc(it.name)
           :'<b style="color:#c93b32">'+esc(it.name)+' 未绑定</b>')
          +" 净"+it.qty+esc(it.unit)
          +(it.loss?" 损耗"+it.loss+"%":"")
          +(it.yield&&it.yield!==100?" 出成率"+it.yield+"%":"")
          +" 扣"+(Math.round(ccEffQty(it)*1000)/1000)
          +(it.inv?esc(it.inv.unit):"")
          +" 单价"+money(it.price)+"/"+esc(it.unit)
          +(it.priceLock!=null?"（锁定价）":"（跟随库存价）")
          +(it.inv?"（剩"+it.inv.qty+"）":"")}).join("、"):"")
      +"</div></div>"
      +'<button class="btn pri" data-act="cost-card" data-id="'+d.id+'">'
      +(x.card.has?"修改成本卡":"设置成本卡")+"</button></div>"}).join("")})()
    :'<p class="muted">没有符合的菜品</p>')
   +"</div>";
}
function __fsc44(L){
L._pendDocs=((S.inboundDocs||[]).filter(function(d){return d.status==="待审核"}));
L.h+='<div class="card" id="stkAudit"><div class="row"><h3 style="margin:0;font-size:19px">入库单列表</h3>'
   +'<span class="badge b-busy">待审核 '+L._pendDocs.length+' 单</span>'
   +'<span class="badge">共 '+(S.inboundDocs||[]).length+' 单</span><span class="grow"></span>'
   +'<button class="btn" data-act="inbound-export">导出Excel</button>'
   +'<button class="btn pri big" data-act="po-open">＋ 新建采购</button></div>'
   +(L._pendDocs.length?L._pendDocs.map(function(d){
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
}
function __fsc45(L){
L.h+='<div class="card" id="stkBuy">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">采购补货</h3>'
   +'<span class="badge b-busy">待到货 '+L.pendingPO.length+" 单</span>"
   +'<span class="badge">未付应付 '+money(L.unpaid)+"</span>"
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
function __fsc51(L){
if(L.x.type==="期初库存")return {__r:1,v:undefined}
if(String(L.x.time||"").slice(0,10)<L.__up.stkFrom)return {__r:1,v:undefined}
L.inv0=(invByName(L.x.name));
L.amt0=(L.x.amt!=null?Math.abs(L.x.amt):Math.abs(L.x.qty||0)*(L.inv0?L.inv0.cost||0:0));
if(L.x.type==="入库"||L.x.type==="采购入库")L.__up.stkInAmt+=L.amt0;
   else if(L.x.type==="出库"||L.x.type==="领料出库")L.__up.stkOutAmt+=L.amt0;
   else if(L.x.type==="售出扣减")L.__up.stkDeductAmt+=L.amt0;
   else if(L.x.type==="损耗")L.__up.stkLossAmt+=L.amt0;
   else if(L.x.type==="采购退货")L.__up.stkRetAmt+=L.amt0;
}
function __fsc52(L){
if(!L.__up.moves[L.x.name])L.__up.moves[L.x.name]={inn:0,out:0,loss:0,adj:0};
L.m=(L.__up.moves[L.x.name]);
if(L.x.type==="入库"||L.x.type==="采购入库"||L.x.type==="新增原料")L.m.inn+=L.x.qty;
   else if(L.x.type==="出库"||L.x.type==="领料出库"||L.x.type==="售出扣减")L.m.out+=-L.x.qty;
   else if(L.x.type==="损耗"||L.x.type==="采购退货")L.m.loss+=-L.x.qty;
   else if(L.x.type==="盘点调整"||L.x.type==="导入更新")L.m.adj+=L.x.qty
}
function __fsd50(Lup,__this,__args,x){var L={__up:Lup,__this:__this,__args:__args};L.x=x;var __hs=[__fsc51,__fsc52];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp49(L){return (function (x){return __fsd50(L,this,arguments,x)})}
function __fsc53(L){
L.stkFrom=(stkRepRange==="today"?localToday()
   :stkRepRange==="7"?daysAgo(6):stkRepRange==="30"?daysAgo(29)
   :stkRepRange==="month"?localToday().slice(0,8)+"01":"0000-01-01");
L.stkLabel=({today:"今日","7":"近7天","30":"近30天",month:"本月",all:"全部"}[stkRepRange]);
L.moves=({});L.stkInAmt=(0);L.stkOutAmt=(0);L.stkDeductAmt=(0);L.stkLossAmt=(0);L.stkRetAmt=(0);
void((S.stockLedger).forEach(__fsp49(L)));
L.catVal2=({});L.catVal3=({});
S.inventory.forEach(function(i){
   invCatMigrate(i);
   L.catVal2[i.cat1]=(L.catVal2[i.cat1]||0)+i.qty*(i.cost||0);
   var p3=invCatPath(i);
   L.catVal3[p3]=(L.catVal3[p3]||0)+i.qty*(i.cost||0)});
L.maxCat2=(Math.max(1,Math.max.apply(null,
   Object.keys(L.catVal2).map(function(k){return L.catVal2[k]}).concat([1]))));
L.stale=(S.inventory.filter(function(i){
   return i.qty>0&&!(L.moves[i.name]&&L.moves[i.name].out>0)}));
L.stkDishRev=(0);L.stkDishCost=(0);
}
function __fsc54(L){
S.bills.forEach(function(b){
   if(b.voided||billBizDate(b)<L.stkFrom)return;
   (b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i)||i.tableware||i.name==="餐具")return;
    var d=dishById(i.dishId)||S.dishes.filter(function(x){return x.name===i.name})[0];
    L.stkDishRev+=i.price*i.qty;
    var dc=d?costCardCalc(d):null;
    L.stkDishCost+=((dc&&dc.has)?dc.total
     :(d&&d.cost!=null?d.cost:i.price*0.35))*(i.weight?i.weight*i.qty:i.qty)})});
window._stkReport={label:L.stkLabel,moves:L.moves,inAmt:L.stkInAmt,outAmt:L.stkOutAmt,
   deductAmt:L.stkDeductAmt,lossAmt:L.stkLossAmt,retAmt:L.stkRetAmt,
   dishRev:L.stkDishRev,dishCost:L.stkDishCost,totalVal:L.totalVal};
L.h+=repSectionHtml("stock","库存报表",
   window._stkRepSet==="chain"?STK_REP_CHAIN:STK_REP_MAIN);
}
function __fsc58(L){
L.r=(S.stockRules);
L.h+='<div class="card" id="stkReport"><h3>库存设置</h3>'
   +'<div class="cols"><div>'
   +'<label class="switch"><input type="checkbox" id="sr-neg"'
   +(L.r.allowNegative?" checked":"")+'> 允许负库存（卖超了先记负数，后补入库）</label>'
   +'<p class="muted">关：库存不够停住结账 · 开：记负数</p>'
   +'<label class="switch"><input type="checkbox" id="sr-voice"'
   +(L.r.warnVoice?" checked":"")+'> 低库存语音播报提醒</label>'
   +'<label class="switch"><input type="checkbox" id="sr-soldout"'
   +(L.r.autoSoldout?" checked":"")+'> 断货自动沽清关联菜品</label>'
   +'<label class="f" style="margin-top:10px"><span>临期预警天数</span>'
   +'<input id="sr-expire" type="number" value="'+L.r.expireDays+'"></label>'
   +'<label class="f"><span>计价方法（出库成本）</span><select id="sr-cost">'
   +["加权平均","先进先出","批次","后进先出"].map(function(t){
     return "<option"+(L.r.costMode===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>盘点周期</span><select id="sr-cycle">'
   +["每日","每周","每半月","每月"].map(function(t){
     return "<option"+(L.r.countCycle===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>采购审批金额线（超过要批准，0=不审批）</span>'
   +'<input id="sr-approve" type="number" step="100" value="'
   +(L.r.approveAmt==null?1000:L.r.approveAmt)+'"></label>'
   +'<label class="f"><span>损耗审批金额线（0=不审批）</span>'
   +'<input id="sr-lossapprove" type="number" step="50" value="'
   +(L.r.lossApproveAmt||0)+'"></label>'
   +'<button class="btn pri big" data-act="stock-rules-save">保存库存设置</button></div>'
   +"<div><b>导入 / 导出</b>"
   +'<p class="muted">导入前预览 · 导出库存/流水</p>'
   +'<div class="row" style="margin:12px 0">'
   +'<button class="btn" data-act="stock-export">导出当前库存 Excel</button>'
   +'<button class="btn" data-act="ledger-export">导出出入库流水 Excel</button>'
   +'<button class="btn" data-act="cc-export">导出成本卡 Excel</button>'
   +'<button class="btn" data-act="opening-open">期初库存建账</button>'
   +'<button class="btn" data-act="stock-template">下载导入模板 CSV</button>'
   +'<button class="btn" data-act="stock-template-xlsx">下载导入模板 Excel</button>'
   +'<label class="btn teal">导入库存（Excel/CSV）'
   +'<input type="file" id="stock-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
   +"</div></div></div>";
L._per=(S.stockPeriod);
L.h+='<div class="card" id="stkPeriod"><h3>会计期</h3>'
   +'<div class="row"><b>当前会计期：'+esc(L._per.name)+'</b>'
   +'<span class="badge '+(L._per.closed?"b-off":"b-free")+'">'
   +(L._per.closed?"已结账锁定":"未结账")+'</span></div>'
   +'<div class="mp-form" style="margin-top:12px">'
   +'<label class="f"><span>会计期名称</span><input id="per-name" value="'+esc(L._per.name)+'"></label>'
   +'<label class="f"><span>开始日期</span><input id="per-start" type="date" value="'+esc(L._per.start)+'"></label>'
   +'<label class="f"><span>结束日期</span><input id="per-end" type="date" value="'+esc(L._per.end)+'"></label></div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri" data-act="stk-period-save">保存会计期</button>'
   +(L._per.closed
     ?'<button class="btn" data-act="stk-period-reopen">反月结</button>'
     :'<button class="btn pri big" data-act="stk-period-close">月结</button>')
   +"</div></div>";
L.h+='<div class="card" id="stkDepts"><h3>部门设置</h3>'
   +(S.stockDepts||[]).map(function(d,i){
     return '<div class="row" style="margin-top:8px">'
      +'<input class="stk-dept-name" data-i="'+i+'" value="'+esc(d)+'" style="width:220px">'
      +'<button class="btn" data-act="stk-dept-save" data-id="'+i+'">保存</button>'
      +'<button class="mini red" data-act="stk-dept-del" data-id="'+i+'">删除</button></div>'}).join("")
   +'<div class="row" style="margin-top:14px"><input id="stk-dept-new" placeholder="新部门名" style="width:220px">'
   +'<button class="btn pri" data-act="stk-dept-add">＋ 新增部门</button></div></div>';
L.h+='<div class="card" id="stkSetSup"><div class="row"><h3 style="margin:0">供应商</h3>'
   +'<span class="grow"></span><button class="btn pri" data-act="supplier-open">＋ 新增供应商</button></div>'
   +((S.suppliers||[]).length?S.suppliers.map(function(su){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(su.name)+'</b>'
      +'<div class="muted">联系人 '+esc(su.contact||"")+" · "+esc(maskPhone(su.phone||""))
      +(su.address?" · 地址 "+esc(su.address):"")+'</div></div>'
      +'<button class="btn" data-act="supplier-open" data-id="'+su.id+'">编辑</button>'
      +'<button class="mini red" data-act="supplier-del" data-id="'+su.id+'">删除</button></div>'}).join("")
    :'<p class="muted">暂无供应商</p>')+"</div>";
L._tree=(stockCatTree());
if(!window._catSel)window._catSel={};
L._cs=(window._catSel);
if(!L._tree[L._cs.c1])L._cs.c1=Object.keys(L._tree)[0];
if(!L._tree[L._cs.c1][L._cs.c2])L._cs.c2=Object.keys(L._tree[L._cs.c1])[0];
if((L._tree[L._cs.c1][L._cs.c2]||[]).indexOf(L._cs.c3)<0)L._cs.c3=(L._tree[L._cs.c1][L._cs.c2]||[])[0];
}
function __fsc59(L){
L.catCol=function catCol(level,items,sel){
   return '<div style="flex:1;min-width:200px"><b>'+level+'</b>'
    +items.map(function(x){
      return '<div class="row" style="margin-top:6px;gap:4px">'
       +'<button class="btn'+(x===sel?" pri":"")+'" data-act="stk-cat-pick" data-lv="'+level
       +'" data-v="'+esc(x)+'" style="flex:1;text-align:left">'+esc(x)+'</button>'
       +'<button class="mini" data-act="stk-cat-up" data-lv="'+level+'" data-v="'+esc(x)+'">↑</button>'
       +'<button class="mini" data-act="stk-cat-down" data-lv="'+level+'" data-v="'+esc(x)+'">↓</button></div>'}).join("")
    +'<div class="row" style="margin-top:10px;gap:4px"><input id="stk-cat-new-'+level+'" placeholder="新增'+level+'" style="flex:1;min-width:0">'
    +'<button class="btn pri" data-act="stk-cat-add" data-lv="'+level+'">新增</button></div>'
    +(sel?'<div class="row" style="margin-top:6px;gap:4px"><input id="stk-cat-ren-'+level+'" value="'+esc(sel)+'" style="flex:1;min-width:0">'
     +'<button class="btn" data-act="stk-cat-rename" data-lv="'+level+'">改名保存</button>'
     +'<button class="mini red" data-act="stk-cat-del" data-lv="'+level+'">删除</button></div>':"")
    +"</div>"};
L.h+='<div class="card" id="stkCats"><h3>原料类别</h3>'
   +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
   +L.catCol("一级分类",Object.keys(L._tree),L._cs.c1)
   +L.catCol("二级分类",Object.keys(L._tree[L._cs.c1]||{}),L._cs.c2)
   +L.catCol("三级分类",L._tree[L._cs.c1][L._cs.c2]||[],L._cs.c3)
   +"</div></div>";
L.h+='<div class="card" id="stkAddItem"><div class="row"><h3 style="margin:0">原料添加</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn pri big" data-act="stock-add-open">＋ 新增原料</button></div></div>';
L.h+='<div class="card" id="stkEnable"><h3>原料启用</h3>'
   +S.inventory.map(function(i){
     var on=i.enabled!==false;
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+'</b>'
      +'<div class="muted">'+esc(invCatPath(i))+" · 库存 "+i.qty+esc(i.unit)+'</div></div>'
      +'<span class="badge '+(on?"b-free":"b-off")+'">'+(on?"启用":"停用")+'</span>'
      +'<button class="btn" data-act="stk-item-enable" data-id="'+esc(i.id)+'">'
      +(on?"停用":"启用")+'</button></div>'}).join("")
   +"</div>";
L.h+='<div class="card" id="stkAcct"><h3>核算中心</h3>'
   +'<label class="f"><span>计价方法（出库成本）</span><select id="acct-cost">'
   +["加权平均","先进先出","批次","后进先出"].map(function(t){
     return "<option"+(L.r.costMode===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="switch"><input type="checkbox" id="acct-neg"'
   +(L.r.allowNegative?" checked":"")+'> 允许负库存</label>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri big" data-act="stk-acct-save">保存核算设置</button></div></div>';
L.h+='<div class="card" id="stkKinds"><h3>原料种类（'+S.inventory.length+' 种）</h3>'
   +S.inventory.map(function(i){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+'</b>'
      +'<div class="muted">'+esc(invCatPath(i))+" · "+esc(i.unit||"")
      +(i.spec?" · 规格 "+esc(i.spec):"")+" · 库存 "+i.qty+esc(i.unit||"")
      +(i.enabled===false?" · 已停用":"")+'</div></div></div>'}).join("")
   +"</div>";
L.h+='<div class="card" id="stkImport"><h3>原料导入</h3>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn" data-act="stock-template-xlsx">下载导入模板 Excel</button>'
   +'<button class="btn" data-act="stock-template">下载导入模板 CSV</button>'
   +'<label class="btn teal">导入原料（Excel/CSV）'
   +'<input type="file" id="stock-import-file2" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
   +"</div></div>";
L.h+='<div class="card" id="stkExport"><h3>原料导出</h3>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn pri" data-act="stk-export-xlsx">导出原料 Excel</button>'
   +'<button class="btn" data-act="stock-export">导出原料 Excel</button>'
   +"</div></div>";
L.h+=stkSetExtraHtml();
}
function __fsc63(L){
ensureStockCfg();
L.low=(S.inventory.filter(function(i){return i.qty<=i.warn}));
L.expiring=(S.inventory.filter(function(i){
  return stockExpireDays(i)<=S.stockRules.expireDays}));
L.totalVal=(S.inventory.reduce(function(n,i){
  return n+i.qty*(i.cost||0)},0));
L.lossVal=(S.inventory.reduce(function(n,i){
  return n+(i.loss||0)*(i.cost||0)},0));
L.pendingPO=(S.purchaseOrders.filter(function(p){
  return p.status==="待到货"||p.status==="部分到货"}));
L.unpaid=(S.purchaseOrders.filter(function(p){
  return (p.status==="已到货"||p.status==="部分到货")
   &&p.payStatus!=="已付"})
  .reduce(function(n,p){return n+poReceivedAmount(p)},0));
L.ccSet=(S.dishes.filter(function(d){return costCardOf(d).has}).length);
L.h=((["list","buy","transfer","count","cost","sup","loss","ledger","settle"].indexOf(stockTab)<0)?"":'<div class="hero hero-row" style="margin-bottom:14px">' 
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+S.inventory.length+' 种</div><div class="l">原料种类</div></div>'
  +'<div><div class="v">'+money(L.totalVal)+'</div><div class="l">库存总值</div></div>'
  +'<div><div class="v">'+L.low.length+' 项</div><div class="l">低库存预警</div></div>'
  +'<div><div class="v">'+L.expiring.length+' 项</div><div class="l">临期/过期</div></div>'
  +'<div><div class="v">'+L.pendingPO.length+' 单</div><div class="l">待到货采购</div></div>'
  +'<div><div class="v">'+L.ccSet+'/'+S.dishes.length+' 道</div><div class="l">已设成本卡</div></div>'
  +"</div>"
  +'<div class="row" style="margin-top:22px">'
  +'<button class="btn pri big" data-act="stk-sbi-open" style="font-size:19px;padding:16px 30px">＋ 新建入库单</button>'
  +'<button class="btn pri big" data-act="po-gen">一键生成补货单</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="cost" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">成本卡</button>'
  +'<button class="btn big" data-act="cnt-quick" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">一键盘点</button>'
  +'<button class="btn pri big" data-act="stk-sbi-open">批量快速入库</button>'
  +'<button class="btn big" data-act="stk-scan-go" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">扫码入库</button>'
  +'<button class="btn big" data-act="stock-export" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">导出库存表</button>'
  +"</div></div>");
L.h+='<div class="mod-layout">'+stockJump()+'<div class="mod-main'+(stockTab==="set"?" stk-set-main":"")+'">'
  +openTabsHtml("stock",stockTab==="report"?(window._stkRepSet==="chain"?"crep:":"rep:")+(repSubByCat.stock||"库存总览"):stockTab,"stock-tab");
if(stockTab==="flow"){
  L._flow=([["建原料分类","list","三级分类"],["期初库存","inv-opening","期初入库单"],
   ["采购入库","buy","建单 · 验收审核"],
   ["成本卡绑菜","cost","绑原料用量"],["自动扣库存","set","自动扣开关"],
   ["部门领料","transfer","领料出库"],["原料报损","loss","报废登记"],["盘点","count","实盘对齐"],
   ["库存报表","rep:库存总览","进销存 · 预警"]]);
  L.h+='<div class="card"><div class="stk-flow">'
   +L._flow.map(function(x,i){
     return (i?'<div class="stk-flow-arrow">→</div>':"")
      +'<button class="stk-flow-node" data-act="stock-tab" data-v="'+x[1]+'">'
      +'<span class="n">'+(i+1)+'</span><b>'+x[0]+"</b>"
      +(x[2]?"<span>"+x[2]+"</span>":"")+"</button>"}).join("")
   +"</div></div>";
 }
if(STK2_TABS.indexOf(stockTab)>=0){L.h+=stk2Html(stockTab)}
}
function __fsc64(L){
if(stockTab==="list"){var __fshs36=[__fsc33,__fsc34],__fso35=null;for(var __fsi37=0;__fsi37<__fshs36.length;__fsi37++){__fso35=__fshs36[__fsi37](L);if(__fso35)break}if(__fso35){if(__fso35.__r)return __fso35;}}
if(stockTab==="cost"){var __fshs42=[__fsc40],__fso41=null;for(var __fsi43=0;__fsi43<__fshs42.length;__fsi43++){__fso41=__fshs42[__fsi43](L);if(__fso41)break}if(__fso41){if(__fso41.__r)return __fso41;}}
}
function __fsc65(L){
if(stockTab==="buy"){var __fshs47=[__fsc44,__fsc45],__fso46=null;for(var __fsi48=0;__fsi48<__fshs47.length;__fsi48++){__fso46=__fshs47[__fsi48](L);if(__fso46)break}if(__fso46){if(__fso46.__r)return __fso46;}}
}
function __fsc66(L){
if(stockTab==="sup"){
  L.h+='<div class="card" id="stkSup">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">供应商</h3>'
   +'<span class="badge">未付应付合计 '+money(L.unpaid)+"</span>"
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
if(stockTab==="count"){L.h+=cntTabHtml()}
}
function __fsc67(L){
if(stockTab==="loss"){
  L.lossLedger=(S.stockLedger.filter(function(x){
   return x.type==="损耗"}));
  L.byReason=({});L.byItem=({});
  L.lossLedger.forEach(function(x){
   var inv=invByName(x.name),
    amt=x.amt!=null?-x.amt:-x.qty*(inv?inv.cost||0:0);
   L.byReason[x.note||"其他"]=(L.byReason[x.note||"其他"]||0)+amt;
   L.byItem[x.name]=(L.byItem[x.name]||0)+amt});
  L.h+='<div class="card" id="stkLoss">'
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
   +money(L.lossVal)+"</div></div>"
   +'<div class="card"><div class="l">损耗登记笔数</div><div class="v">'
   +L.lossLedger.length+" 笔</div></div>"
   +'<div class="card"><div class="l">损耗率（损耗/库存值）</div><div class="v">'
   +(L.totalVal?Math.round(L.lossVal/L.totalVal*1000)/10:0)+"%</div></div></div>"
   +(Object.keys(L.byReason).length
     ?"<h3>按原因</h3>"+Object.keys(L.byReason).sort(function(a,b){
        return L.byReason[b]-L.byReason[a]}).map(function(k){
        return '<div class="mp-row"><div class="mp-main"><b>'+esc(k)
         +'</b></div><b>'+money(L.byReason[k])+"</b></div>"}).join("")
     :"")
   +(Object.keys(L.byItem).length
     ?"<h3>按原料</h3>"+Object.keys(L.byItem).sort(function(a,b){
        return L.byItem[b]-L.byItem[a]}).map(function(k){
        var inv=invByName(k);
        return '<div class="mp-row"><div class="mp-main"><b>'+esc(k)+"</b>"
         +'<div class="muted">累计损耗 '+(inv?inv.loss||0:0)
         +(inv?esc(inv.unit):"")+"</div></div><b>"+money(L.byItem[k])+"</b>"
         +(inv?'<button class="btn" data-act="stock-move" data-kind="loss" data-id="'
           +inv.id+'">再登记损耗</button>':"")
         +"</div>"}).join("")
     :'<p class="muted">暂无损耗登记</p>')
   +'<h3 style="margin-top:22px">报损单记录</h3>'
   +(L.lossLedger.length?'<div class="rep-wrap"><table class="rep-table">'
     +"<tr><th>单号</th><th>时间</th><th>原料</th><th>数量</th><th>金额</th><th>原因</th></tr>"
     +L.lossLedger.slice(0,50).map(function(x){
       var inv2=invByName(x.name);
       return "<tr><td>"+esc(x.no||"")+"</td><td>"+esc(x.time)+"</td><td><b>"
        +esc(x.name)+"</b></td><td>"+(-x.qty)+esc(x.unit||"")+"</td><td>"
        +money(x.amt!=null?-x.amt:-x.qty*(inv2?inv2.cost||0:0))
        +"</td><td>"+esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
    :'<p class="muted">还没有报损单</p>')
   +"</div>";
 }
}
function __fsc68(L){
if(stockTab==="ledger"){
  L.types=(["全部","入库","采购入库","出库","领料出库","售出扣减","损耗",
   "盘点调整","调拨出库","调拨入库","采购退货","新增原料","导入更新","期初库存"]);
  L.rows=(ledgerFiltered());
  L.ledBys=(["全部"]);S.stockLedger.forEach(function(x){
   if(x.by&&L.ledBys.indexOf(x.by)<0)L.ledBys.push(x.by)});
  L.ledAmt=(L.rows.reduce(function(n,x){
   var invL=invById(x.invId)||invByName(x.name);
   return n+(x.amt!=null?x.amt:x.qty*(invL?invL.cost||0:0))},0));
  L.h+='<div class="card" id="stkLedger">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">出入库流水</h3>'
   +'<span class="muted">共 '+L.rows.length+" 条 · 金额合计 "+money(L.ledAmt)+"</span>"
   +'<span class="grow"></span>'
   +'<input id="led-q" placeholder="搜原料/单号/说明/操作人" value="'+esc(ledgerQ)+'" style="width:190px">'
   +'<select id="led-type" aria-label="流水类型">'
   +L.types.map(function(t){
     return "<option"+(ledgerType===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></div>"
   +'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">'
   +'<label>从 <input id="led-from" type="date" value="'+esc(ledgerFrom)+'"></label>'
   +'<label>到 <input id="led-to" type="date" value="'+esc(ledgerTo)+'"></label>'
   +'<select id="led-by" aria-label="操作人">'
   +L.ledBys.map(function(t){
     return "<option"+(ledgerBy===t?" selected":"")+">"+esc(t)+"</option>"}).join("")
   +"</select>"
   +'<select id="led-wh" aria-label="仓库">'
   +["全部"].concat(S.warehouses).map(function(t){
     return "<option"+(ledgerWh===t?" selected":"")+">"+esc(t)+"</option>"}).join("")
   +"</select>"
   +'<button class="btn pri" data-act="ledger-filter">筛选</button>'
   +'<button class="btn" data-act="ledger-export">导出流水 Excel</button>'
   +'<button class="btn" data-act="ledger-export-xlsx">导出Excel</button></div>'
   +(L.rows.length?L.rows.slice(0,ledgerN).map(function(x){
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
   +(L.rows.length>ledgerN
     ?'<div class="row" style="margin-top:14px"><button class="btn big" data-act="ledger-more">查看更多（还剩 '
      +(L.rows.length-ledgerN)+" 条）</button></div>":"")
   +'<h3 style="margin:22px 0 6px">操作日志</h3>'
   +((S.logs||[]).slice(0,20).map(function(l){
     return '<div class="mp-row"><div class="mp-main"><b>'
      +esc(l.act)+'</b><div class="muted">'+esc(l.t)+" · "
      +esc(l.detail||"")+"</div></div></div>"}).join("")
    ||'<p class="muted">暂无操作日志</p>')
   +"</div>";
 }
}
function __fsc69(L){
if(stockTab==="report"){var __fshs56=[__fsc53,__fsc54],__fso55=null;for(var __fsi57=0;__fsi57<__fshs56.length;__fsi57++){__fso55=__fshs56[__fsi57](L);if(__fso55)break}if(__fso55){if(__fso55.__r)return __fso55;}}
}
function __fsc70(L){
if(stockTab==="transfer"){
  L.h+='<div class="card" id="stkTransfer">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">调拨领料</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="go" data-v="supply">中央厨房 / 要货配送</button>'
   +'<button class="btn" data-act="semi-open">半成品加工</button>'
   +'<button class="btn pri big" data-act="transfer-open">＋ 新建调拨单</button></div>'
   +'<div class="promo-grid" style="margin-top:14px">'
   +S.warehouses.map(function(w){
     var items=S.inventory.filter(function(i){return invWhQty(i,w)>0});
     var val=items.reduce(function(t,i){
      return t+invWhQty(i,w)*(i.cost||0)},0);
     return '<div class="promo-card"><b style="font-size:16.5px">'
      +esc(w)+'</b><p class="muted" style="margin:8px 0">'
      +items.length+" 种原料 · 库存值 "+money(val)
      +(items.length?"<br>"+items.slice(0,6).map(function(i){
         return esc(i.name)+" "+invWhQty(i,w)+esc(i.unit)}).join("、")
        +(items.length>6?" 等":""):"")
      +'</p><div class="row" style="gap:8px">'
      +'<button class="btn" data-act="warehouse-rename" data-id="'
      +esc(w)+'">改名</button>'
      +'<button class="btn" data-act="warehouse-del" data-id="'
      +esc(w)+'">删除仓库</button></div></div>'}).join("")
   +"</div>"
   +'<div class="row" style="margin-top:14px">'
   +'<input id="wh-new" placeholder="新仓库名，如 酒水仓" style="width:190px">'
   +'<button class="btn" data-act="warehouse-add">新增仓库</button></div>'
   +'<h3 style="margin:22px 0 6px">调拨单</h3>'
   +((S.transfers||[]).length?S.transfers.map(function(t){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(t.no)
      +" · "+esc(t.name)+" "+t.qty+esc(t.unit)+"</b>"
      +'<div class="muted">'+t.time+" · 从 "+esc(t.from)
      +" 调到 "+esc(t.to)+(t.amt?" · "+money(t.amt):"")
      +(t.signer?" · 签收 "+esc(t.signer)+" 实收 "+t.receivedQty+esc(t.unit)
        +" "+esc(t.signedAt||""):"")
      +(t.shortageQty>0?" · 短收 "+t.shortageQty+esc(t.unit)
        +"（"+esc(t.shortageStatus||"待查")+"）":"")
      +(t.note?" · "+esc(t.note):"")+"</div></div>"
      +'<span class="badge '+(t.status==="已签收"?"b-free":"b-busy")+'">'
      +t.status+"</span>"
      +(t.status==="已调出"
        ?'<button class="btn pri" data-act="transfer-sign" data-id="'+t.id+'">对方签收</button>'
         +'<button class="btn" data-act="transfer-undo" data-id="'+t.id+'">撤销调拨</button>'
        :t.status==="已到仓"
         ?'<button class="btn" data-act="transfer-undo" data-id="'+t.id+'">撤销调拨</button>':"")
      +(t.shortageStatus==="待查"
        ?'<button class="btn pri" data-act="transfer-shortage" data-id="'+t.id+'">处理短收</button>':"")
      +"</div>"}).join("")
    :'<p class="muted">暂无调拨单</p>')
   +'<div class="row" style="margin-top:22px"><h3 style="margin:0">门店领料</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn pri big" data-act="issue-open">＋ 新建领料单</button></div>'
   +((S.issueSheets||[]).length?S.issueSheets.map(function(t){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(t.no)
      +" · "+esc(t.dept||"")+"</b>"
      +'<div class="muted">'+t.time+" · 领料人 "+esc(t.by||"")
      +" · "+t.items.map(function(x){return esc(x.name)+" "+x.qty
        +esc(x.unit)}).join("、")
      +(t.note?" · "+esc(t.note):"")+"</div></div>"
      +"<b>"+money(t.amt||0)+"</b></div>"}).join("")
    :'<p class="muted">暂无领料单</p>')
   +'<h3 style="margin:22px 0 6px">半成品加工记录</h3>'
   +((S.semiJobs||[]).length?S.semiJobs.map(function(j){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(j.no)
      +" · "+esc(j.name)+" "+j.outQty+esc(j.unit)+"</b>"
      +'<div class="muted">'+j.time+" · 领用 "
      +j.items.map(function(x){return esc(x.name)+" "+x.qty
        +esc(x.unit)}).join("、")
      +" · 出成率 "+j.yieldRate+"% · 单位成本 "
      +money(j.unitCost)+"/"+esc(j.unit)+"</div></div></div>"}).join("")
    :'<p class="muted">暂无半成品加工</p>')
   +"</div>";
 }
}
function __fsc71(L){
if(stockTab==="settle"){
  L.recon=(supplierRecon());
  L.month=(localToday().slice(0,7));
  L.cur=(stockCloseCalc(L.month));
  L.h+='<div class="card" id="stkSettle">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">应付对账</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="recon-export">导出对账单 CSV</button></div>'
   +(L.recon.length?L.recon.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'
      +esc(x.s.name)+"</b>"
      +'<div class="muted">账期 '+esc(x.s.terms||"")
      +" · 采购单 "+x.n+" 张 · 累计采购 "+money(x.bought)
      +" · 已退货 "+money(x.returned)
      +" · 已付 "+money(x.paid)
      +(x.refundDue>0?" · 待供应商退款 "+money(x.refundDue):"")
      +"</div></div>"
      +'<b style="color:'+(x.owe>0?"#c93b32":"inherit")+'">未付 '
      +money(x.owe)+"</b></div>"}).join("")
    :'<p class="muted">暂无供应商</p>')
   +'<h3 style="margin:24px 0 6px">月结 / 成本结转</h3>'
   +'<p class="muted">本月（'+L.month+'）实时算：期初库存值（'
   +esc(L.cur.openingFrom||"")+'）'
   +money(L.cur.opening)+" + 入库 "+money(L.cur.inAmt)
   +" - 出库扣减成本 "+money(L.cur.outAmt)
   +(L.cur.issueAmt?"（含领料 "+money(L.cur.issueAmt)+"）":"")
   +" - 损耗退货 "+money(L.cur.lossAmt)
   +(L.cur.adjAmt?" + 盘点/价差调整 "+money(L.cur.adjAmt):"")
   +" = 期末库存值 "+money(L.cur.closing)
   +" · 本月成本结转（售出扣料）"+money(L.cur.cogs)+"</p>"
   +'<div class="row"><button class="btn pri big" data-act="stock-close-do">'
   +(function(){var tg=stockCloseTarget();
     return tg.provisional?"生成本月暂估月结单（未到月底）"
      :"生成"+tg.month+"月结单"})()+'</button>'
   +'<button class="btn" data-act="stock-close-export">导出月结单 CSV</button></div>'
   +((S.stockCloses||[]).length?S.stockCloses.map(function(c){
     var stale=c.month===L.month
      &&Math.abs((c.closing||0)-L.cur.closing)>0.01;
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(c.no)
      +" · "+esc(c.month)+"</b>"
      +(c.provisional?' <span class="badge b-busy">暂估，未到月底可重算，不作下月期初</span>':"")
      +(stale?' <span class="badge b-busy">生成后库存又变动，重新生成</span>':"")
      +'<div class="muted">'+c.time+" · 期初 "+money(c.opening)
      +" · 入库 "+money(c.inAmt)+" · 成本结转 "+money(c.cogs)
      +" · 损耗 "+money(c.lossAmt)+" · 期末 "+money(c.closing)
      +"</div></div>"
      +'<button class="btn" data-act="stock-close-undo" data-id="'+c.id+'">反月结</button></div>'}).join("")
    :'<p class="muted">还没有月结单</p>')
   +"</div>";
 }
if(stockTab==="set"){var __fshs61=[__fsc58,__fsc59],__fso60=null;for(var __fsi62=0;__fsi62<__fshs61.length;__fsi62++){__fso60=__fshs61[__fsi62](L);if(__fso60)break}if(__fso60){if(__fso60.__r)return __fso60;}}
return {__r:1,v:(L.h+"</div></div>")}
}
function vStock(){var L={__this:this,__args:arguments};var __hs=[__fsc63,__fsc64,__fsc65,__fsc66,__fsc67,__fsc68,__fsc69,__fsc70,__fsc71];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
