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
