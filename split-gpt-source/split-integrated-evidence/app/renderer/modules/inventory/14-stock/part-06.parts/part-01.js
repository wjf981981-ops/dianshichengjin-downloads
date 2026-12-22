/* split-deep2: modules/inventory/14-stock.js 第3276-4083行 (part 6/6), 须按 loader 顺序加载, 函数体逐字未改 */
function vStock(){
 ensureStockCfg();
 var low=S.inventory.filter(function(i){return i.qty<=i.warn});
 var expiring=S.inventory.filter(function(i){
  return stockExpireDays(i)<=S.stockRules.expireDays});
 var totalVal=S.inventory.reduce(function(n,i){
  return n+i.qty*(i.cost||0)},0);
 var lossVal=S.inventory.reduce(function(n,i){
  return n+(i.loss||0)*(i.cost||0)},0);
 var pendingPO=S.purchaseOrders.filter(function(p){
  return p.status==="待到货"||p.status==="部分到货"});
 var unpaid=S.purchaseOrders.filter(function(p){
  return (p.status==="已到货"||p.status==="部分到货")
   &&p.payStatus!=="已付"})
  .reduce(function(n,p){return n+poReceivedAmount(p)},0);
 var ccSet=S.dishes.filter(function(d){return costCardOf(d).has}).length;
 var h=(["list","buy","transfer","count","cost","sup","loss","ledger","settle"].indexOf(stockTab)<0)?"":'<div class="hero hero-row" style="margin-bottom:14px">' 
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+S.inventory.length+' 种</div><div class="l">原料种类</div></div>'
  +'<div><div class="v">'+money(totalVal)+'</div><div class="l">库存总值</div></div>'
  +'<div><div class="v">'+low.length+' 项</div><div class="l">低库存预警</div></div>'
  +'<div><div class="v">'+expiring.length+' 项</div><div class="l">临期/过期</div></div>'
  +'<div><div class="v">'+pendingPO.length+' 单</div><div class="l">待到货采购</div></div>'
  +'<div><div class="v">'+ccSet+'/'+S.dishes.length+' 道</div><div class="l">已设成本卡</div></div>'
  +"</div>"
  +'<div class="row" style="margin-top:22px">'
  +'<button class="btn pri big" data-act="stk-sbi-open" style="font-size:19px;padding:16px 30px">＋ 新建入库单</button>'
  +'<button class="btn pri big" data-act="po-gen">一键生成补货单</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="cost" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">成本卡</button>'
  +'<button class="btn big" data-act="cnt-quick" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">一键盘点</button>'
  +'<button class="btn pri big" data-act="stk-sbi-open">批量快速入库</button>'
  +'<button class="btn big" data-act="stk-scan-go" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">扫码入库</button>'
  +'<button class="btn big" data-act="stock-export" style="background:rgba(255,255,255,.55);color:var(--hero-fg,#4a3512);border:1px solid rgba(169,124,63,.75);font-weight:800">导出库存表</button>'
  +"</div></div>";
 h+='<div class="mod-layout">'+stockJump()+'<div class="mod-main'+(stockTab==="set"?" stk-set-main":"")+'">'
  +openTabsHtml("stock",stockTab==="report"?(window._stkRepSet==="chain"?"crep:":"rep:")+(repSubByCat.stock||"库存总览"):stockTab,"stock-tab");
 if(stockTab==="flow"){
  var _flow=[["建原料分类","list","三级分类"],["期初库存","inv-opening","期初入库单"],
   ["采购入库","buy","建单 · 验收审核"],
   ["成本卡绑菜","cost","绑原料用量"],["自动扣库存","set","自动扣开关"],
   ["部门领料","transfer","领料出库"],["原料报损","loss","报废登记"],["盘点","count","实盘对齐"],
   ["库存报表","rep:库存总览","进销存 · 预警"]];
  h+='<div class="card"><div class="stk-flow">'
   +_flow.map(function(x,i){
     return (i?'<div class="stk-flow-arrow">→</div>':"")
      +'<button class="stk-flow-node" data-act="stock-tab" data-v="'+x[1]+'">'
      +'<span class="n">'+(i+1)+'</span><b>'+x[0]+"</b>"
      +(x[2]?"<span>"+x[2]+"</span>":"")+"</button>"}).join("")
   +"</div></div>";
 }
 if(STK2_TABS.indexOf(stockTab)>=0){h+=stk2Html(stockTab)}
 if(stockTab==="list"){
  var catVal={};S.inventory.forEach(function(i){
   invCatMigrate(i);
   catVal[i.cat1]=(catVal[i.cat1]||0)+i.qty*(i.cost||0)});
  var maxCat=Math.max(1,Math.max.apply(null,
   Object.keys(catVal).map(function(k){return catVal[k]}).concat([1])));
  h+='<div class="card"><h3>库存总览</h3>'
   +Object.keys(catVal).map(function(c){
     var n=S.inventory.filter(function(i){return i.cat1===c}).length;
     return '<div class="bar-row"><div class="bl">'+c+"（"+n+'种）</div>'
      +'<div class="bar" style="width:'
      +Math.max(3,Math.round(catVal[c]/maxCat*420))+'px"></div>'
      +"<b>"+money(catVal[c])+"</b></div>"}).join("")
   +(low.length?'<p class="muted" style="margin-top:12px"><b style="color:#c93b32">补货建议：</b>'
     +low.map(function(i){return esc(i.name)+" 补 "+Math.max(1,invSuggest(i))
       +esc(i.unit)+"（"+esc(i.supplier||"未设供应商")+"）"}).join("；")
     +"</p>":"")
   +(expiring.length?'<p class="muted"><b style="color:#c93b32">临期提醒：</b>'
     +expiring.map(function(i){var ed=stockExpireDays(i);
       return esc(i.name)+" "+i.qty+esc(i.unit)
        +(ed<0?" 已过期":" 剩"+ed+"天到期")}).join("；")+"</p>":"")
   +"</div>";
  var list=S.inventory.filter(function(i){
   invCatMigrate(i);
   if(stockCat!=="全部"&&i.cat1!==stockCat)return false;
   if(stockCat2!=="全部"&&i.cat2!==stockCat2)return false;
   if(stockCat3!=="全部"&&i.cat3!==stockCat3)return false;
   if(stockStatus==="低库存"&&i.qty>i.warn)return false;
   if(stockStatus==="已断货"&&i.qty>0)return false;
   if(stockStatus==="临期"&&stockExpireDays(i)>S.stockRules.expireDays)return false;
   if(stockStatus==="超储"&&!(i.maxQty>0&&i.qty>i.maxQty))return false;
   if(stockStatus==="正常"&&stockState(i)[0]!=="正常")return false;
   if(stockQ&&i.name.indexOf(stockQ)<0
    &&(i.supplier||"").indexOf(stockQ)<0
    &&(i.barcode||"").indexOf(stockQ)<0)return false;
   return true});
  h+='<div class="card" id="stkList" style="border:1.5px solid var(--primary)">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">原料库存</h3>'
   +'<span class="badge b-free">'+list.length+" / "+S.inventory.length+" 种</span>"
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
   +(list.length?list.map(function(i){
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
 if(stockTab==="cost"){
  var lowNames=low.map(function(i){return i.name});
  var affected=S.recipes.filter(function(r){
   return r.items.some(function(x){
    return lowNames.indexOf(x.name)>=0})});
  var ccList=S.dishes.map(function(d){
    return {d:d,card:costCardOf(d),calc:costCardCalc(d)}})
   .filter(function(x){
    if(ccCat!=="全部"&&x.d.cat!==ccCat)return false;
    if(ccQ&&x.d.name.indexOf(ccQ)<0)return false;
    if(ccFilter==="已设"&&!x.card.has)return false;
    if(ccFilter==="未设"&&x.card.has)return false;
    if(ccFilter==="毛利低于50%"&&!(x.card.has&&x.calc.margin<50))return false;
    return true})
   .sort(function(a,b){
    if(ccFilter==="毛利低于50%")return a.calc.margin-b.calc.margin;
    if(ccCat==="全部"&&a.d.cat!==b.d.cat)
     return String(a.d.cat)<String(b.d.cat)?-1:1;
    return (b.card.has?1:0)-(a.card.has?1:0)});
  var ccMargins=S.dishes.map(function(d){return costCardCalc(d)})
   .filter(function(c){return c.has});
  var avgMargin=ccMargins.length?Math.round(ccMargins.reduce(
   function(n,c){return n+c.margin},0)/ccMargins.length*10)/10:0;
  h+='<div class="card" id="stkRecipe" style="border:1.5px solid var(--primary)">'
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
   +'<p class="muted">已设 '+ccSet+" / "+S.dishes.length+" 道"
   +(ccMargins.length?" · 已设菜品平均毛利率 "+avgMargin+"%":"")
   +" · 点一道菜设置成本卡：原料用量、单价、损耗、调料、人工</p>"
   +(affected.length?'<div class="tq-warn">原料低库存关联菜品：'
     +affected.map(function(r){
       var d=S.dishes.filter(function(x){return x.name===r.dish})[0];
       return esc(r.dish)+(d?(d.soldout?"（已沽清）"
         :' <button class="mini" data-act="dish-soldout" data-id="'
          +d.id+'">一键沽清</button>'):"")}).join("、")
     +"</div>":"")
   +(ccList.length?(function(){var lastCat="";
     return ccList.map(function(x){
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
