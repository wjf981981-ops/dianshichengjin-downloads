/* split-deep2: modules/inventory/14-stock.js 第2298-3045行 (part 4/6), 须按 loader 顺序加载, 函数体逐字未改 */
function stk2Html(tab){
 stk2Ensure();var z=S.stk2;
 if(STK2_DOCS[tab])return stk2DocHtml(tab);
 if(tab==="req-new"||tab==="req-hist"||tab==="req-tpl"||tab==="req-warn"
  ||tab==="po-new"||tab==="po-hist"||tab==="po-tpl"||tab==="po-forecast"
  ||tab==="po-bid"||tab==="po-contract")return stk2PurchaseHtml(tab);
 if(tab.indexOf("price-")===0)return stk2PriceHtml(tab);
 if(tab.indexOf("acct-")===0)return stk2AcctHtml(tab);
 if(tab.indexOf("exp-")===0)return stk2ExpHtml(tab);
 if(tab.indexOf("mall-")===0)return stk2MallHtml(tab);
 if(tab==="inv-auto-out"){
  var rows=S.stockLedger.filter(function(x){return x.type==="售出扣减"})
   .slice(0,50).map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b> "
     +x.qty+esc(x.unit||"")+'<div class="muted">'+esc(x.time)+" "
     +esc(x.note||"")+"</div></div><b>"+money(Math.abs(x.amt||0))+"</b></div>"}).join("");
  return '<div class="card"><h3>自动扣库存</h3>'
   +'<p class="muted">已收拢到基础设置一处：档位、总开关、送单扣/结账扣、酒水绑定、扣减记录都在那里。</p>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stock-tab" data-v="set">去基础设置</button></div></div>'}
 if(tab==="inv-semi"){
  return '<div class="card"><h3>半成品加工</h3>'
   +'<div class="row"><button class="btn pri big" data-act="semi-open">＋ 新建半成品加工</button>'
   +'<button class="btn" data-act="stock-tab" data-v="inv-semi-in">半成品入库</button></div></div>'
   +stk2ListHtml("加工单据",z.docs.filter(function(d){
     return d.tab==="inv-semi-in"}).map(function(d){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+"</b> "
      +esc(d.time)+'<div class="muted">'+d.items.map(function(x){
        return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div></div>"}).join(""))}
 if(tab==="inv-multi"||tab==="inv-multi-tpl"){
  if(tab==="inv-multi-tpl")return stk2TplHtml(tab,"一对多加工模板","multiTpls","stk2-multi-apply");
  var pref=window._stk2Pref&&window._stk2Pref.tab==="inv-multi"
   ?window._stk2Pref:null;
  return '<div class="card"><h3>一对多加工</h3>'
   +'<div class="mp-form"><label class="f"><span>主原料</span><select id="s2-main">'
   +stk2ItemOpts(pref?pref.main:"")+'</select></label>'
   +'<label class="f"><span>主原料数量</span><input id="s2-main-qty" type="number" step="0.1" value="'
   +(pref?pref.mainQty||1:1)+'"></label></div><b>产出</b>'
   +stk2RowsHtml(pref?pref.items:null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-multi-save">保存加工（扣主原料、加产出）</button></div></div>'}
 if(tab==="inv-spot"){
  return '<div class="card"><h3>抽盘单</h3><b>抽盘原料与实盘数</b>'
   +stk2RowsHtml(null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-spot-save">保存抽盘（按实盘调整库存）</button></div></div>'
   +stk2ListHtml("抽盘记录",z.docs.filter(function(d){
     return d.tab==="inv-spot"}).map(function(d){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+"</b> "
      +esc(d.time)+'<div class="muted">'+esc(d.note||"")+"</div></div></div>"}).join(""))}
 if(tab==="inv-sup-check"){
  return '<div class="card"><h3>供应商验货单据</h3>'
   +'<label class="f"><span>供应商</span><select id="s2-extra">'
   +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
   +"</select></label><b>合格数量（合格入库）</b>"+stk2RowsHtml(null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-doc-save" data-v="inv-sup-check">验货合格入库</button></div></div>'}
 if(tab==="inv-sale-import"){
  return '<div class="card"><h3>销售单据导入</h3>'
   +'<p class="muted">文件每行：原料名,数量,单价。导入后按销售出库扣减库存。</p>'
   +'<label class="btn teal">选择 Excel/CSV 文件<input type="file" id="stk2-sale-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
   +'<label class="f" style="margin-top:14px"><span>或粘贴销售明细</span>'
   +'<textarea id="s2-sale-text" rows="6" placeholder="草鱼,2,18&#10;五花肉,5,12"></textarea></label>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-sale-import">导入并扣减</button></div></div>'}
 if(tab==="inv-pick"){
  var pend=z.reqs.filter(function(r){return r.status!=="已转采购"});
  return stk2ListHtml("分拣配送（待分拣申购 "+pend.length+" 单）",
   pend.map(function(r){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(r.no)+"</b> "
     +esc(r.dept||"")+'<div class="muted">'+r.items.map(function(x){
       return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
     +'<button class="btn pri" data-act="stk2-pick-done" data-id="'+r.id+'">分拣完成配送</button></div>'}).join(""),
   "暂无待分拣申购单")
   +stk2ListHtml("配送记录",z.pick.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
      +esc(x.time)+'<div class="muted">'+esc(x.dept||"")+" 已配送</div></div></div>"}).join(""))}
 if(tab==="inv-trace"){
  return '<div class="card"><h3>溯源承诺书</h3>'
   +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-tr-sup">'
   +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
   +'</select></label><label class="f"><span>原料</span><select id="s2-tr-item">'
   +stk2ItemOpts("")+'</select></label>'
   +'<label class="f"><span>承诺内容</span><input id="s2-tr-text" value="来源可溯、检疫合格、批次效期真实"></label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-trace-save">保存承诺书</button></div></div>'
   +stk2ListHtml("承诺书（扫码查看码）",z.trace.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.item)+"</b> "
      +esc(x.supplier)+'<div class="muted">'+esc(x.text)+" · 查看码 "
      +esc(x.code)+"</div></div></div>"}).join(""))}
 if(tab==="inv-qc"){
  return '<div class="card"><h3>质检抽检</h3>'
   +'<div class="mp-form"><label class="f"><span>原料</span><select id="s2-qc-item">'
   +stk2ItemOpts("")+'</select></label>'
   +'<label class="f"><span>抽检数量</span><input id="s2-qc-qty" type="number" step="0.1" value="1"></label>'
   +'<label class="f"><span>结果</span><select id="s2-qc-result"><option>合格</option><option>不合格退货</option><option>不合格报损</option></select></label>'
   +'<label class="f"><span>备注</span><input id="s2-qc-note"></label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-qc-save">保存抽检</button></div></div>'
   +stk2ListHtml("抽检记录",z.qc.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.item)+"</b> "
      +esc(x.result)+'<div class="muted">'+esc(x.time)+" 抽检 "+x.qty+" "
      +esc(x.note||"")+"</div></div></div>"}).join(""))}
 return '<div class="card"><h3>'+esc(tab)+'</h3><p class="muted">暂无内容</p></div>'}
function stk2PurchaseHtml(tab){
 var z=stk2Ensure();
 if(tab==="req-new"){
  var pref=window._stk2Pref&&window._stk2Pref.tab==="req-new"
   ?window._stk2Pref:null;
  return '<div class="card"><h3>新增申购单</h3>'
   +'<div class="mp-form"><label class="f"><span>申购部门</span><select id="s2-req-dept">'
   +(S.stockDepts||[]).map(function(d){return "<option>"+esc(d)+"</option>"}).join("")
   +'</select></label><label class="f"><span>期望到货</span><input id="s2-req-date" type="date" value="'+daysAgo(-1)+'"></label>'
   +'<label class="f"><span>备注</span><input id="s2-req-note"></label></div>'
   +stk2RowsHtml(pref?pref.items:null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-req-save">保存申购单</button></div></div>'}
 if(tab==="req-hist")return stk2ListHtml("历史申购单（"+z.reqs.length+"）",
  z.reqs.map(function(r){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(r.no)+"</b> "
    +esc(r.dept||"")+" "+esc(r.status)+'<div class="muted">'+esc(r.time)
    +" 期望 "+esc(r.date||"")+" · "+r.items.map(function(x){
      return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
    +(r.status!=="已转采购"
      ?'<button class="btn pri" data-act="stk2-req-to-po" data-id="'+r.id+'">转采购</button>':"")
    +'<button class="mini red" data-act="stk2-req-del" data-id="'+r.id+'">删除</button></div>'}).join(""));
 if(tab==="req-tpl")return stk2TplHtml(tab,"申购模板","reqTpls","stk2-req-apply");
 if(tab==="po-tpl")return stk2TplHtml(tab,"采购模板","poTpls","stk2-po-apply");
 if(tab==="po-new")return '<div class="card"><h3>新建采购</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-act="po-open">＋ 新建采购</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="req-hist">选择申购单</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="po-tpl">选择模板</button></div>'
  +'<p class="muted">新建采购里可带入申购单、添加原料、套用模板、填到货日期。</p></div>'
  +stk2PurchaseHtml("po-hist");
 if(tab==="po-hist")return stk2ListHtml("历史采购单（"+S.purchaseOrders.length+"）",
  S.purchaseOrders.map(function(p){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(p.no||p.id)+"</b> "
    +esc(p.supplier||"")+" "+esc(p.status||"")
    +'<div class="muted">'+esc(p.createdAt||"")
    +(p.arriveDate?" 到货 "+esc(p.arriveDate):"")+" · "
    +(p.items||[]).map(function(x){
      return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
    +((p.status==="待到货"||p.status==="部分到货")
      ?'<button class="btn pri" data-act="po-receive-open" data-id="'+p.id+'">到货入库</button>':"")
    +((p.status==="待到货"||p.status==="申请待审批")
      ?'<button class="btn" data-act="po-edit" data-id="'+p.id+'">修改</button>':"")
    +'<button class="btn" data-act="po-pay" data-id="'+p.id+'">'
    +(p.payStatus==="已付"?"已付":"付款")+"</button></div>"}).join(""));
 if(tab==="req-warn"||tab==="po-forecast"){
  var low=S.inventory.filter(function(i){
   return i.enabled!==false&&(i.qty||0)<=(i.warn||0)*2});
  var title=tab==="req-warn"?"申购预警表":"预估订货";
  return '<div class="card"><h3>'+title+"（"+low.length+" 项）</h3>"
   +(low.length?low.map(function(i){
     var sug=Math.max(1,Math.ceil((i.warn||0)*2-(i.qty||0)));
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+"</b>"
      +'<div class="muted">库存 '+i.qty+esc(i.unit||"")+" 安全 "+(i.warn||0)
      +" 建议申购 "+sug+esc(i.unit||"")+" · "+esc(i.supplier||"")+"</div></div>"
      +'<button class="btn pri" data-act="stk2-warn-req" data-id="'+esc(i.id)+'">生成申购</button></div>'}).join("")
    :'<p class="muted">暂无预警原料</p>')
   +(low.length?'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-warn-all">全部生成申购单</button></div>':"")
   +"</div>"}
 if(tab==="po-bid")return '<div class="card"><h3>招投标</h3>'
  +'<div class="mp-form"><label class="f"><span>招标原料</span><select id="s2-bid-item">'
  +stk2ItemOpts("")+'</select></label>'
  +'<label class="f"><span>数量</span><input id="s2-bid-qty" type="number" step="0.1" value="10"></label>'
  +'<label class="f"><span>投标供应商</span><select id="s2-bid-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>投标价</span><input id="s2-bid-price" type="number" step="0.01"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-bid-save">保存投标</button></div></div>'
  +stk2ListHtml("投标记录（最低价可中标定价）",z.bids.map(function(b){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(b.item)+"</b> "
     +esc(b.supplier)+'<div class="muted">'+esc(b.time)+" 数量 "+b.qty
     +" 投标价 "+money(b.price)+" "+esc(b.status||"")+"</div></div>"
     +'<button class="btn pri" data-act="stk2-bid-award" data-id="'+b.id+'">中标定价</button></div>'}).join(""));
 if(tab==="po-contract")return '<div class="card"><h3>合同管理</h3>'
  +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-ct-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>合同名</span><input id="s2-ct-name"></label>'
  +'<label class="f"><span>开始</span><input id="s2-ct-start" type="date" value="'+localToday()+'"></label>'
  +'<label class="f"><span>结束</span><input id="s2-ct-end" type="date"></label>'
  +'<label class="f"><span>金额</span><input id="s2-ct-amt" type="number" step="0.01"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-contract-save">保存合同</button></div></div>'
  +stk2ListHtml("合同（"+z.contracts.length+"）",z.contracts.map(function(c){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(c.name)+"</b> "
     +esc(c.supplier)+'<div class="muted">'+esc(c.start)+" 至 "+esc(c.end)
     +" · "+money(c.amount||0)+"</div></div>"
     +'<button class="mini red" data-act="stk2-contract-del" data-id="'+c.id+'">删除</button></div>'}).join(""));
 return ""}
function stk2PriceHtml(tab){
 var z=stk2Ensure();
 if(tab==="price-new"||tab==="price-quote"){
  var form='<div class="card"><h3>'+(tab==="price-new"?"新建定价":"供应商报价")+'</h3>'
   +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-pr-sup">'
   +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
   +'</select></label><label class="f"><span>原料</span><select id="s2-pr-item">'
   +stk2ItemOpts("")+'</select></label>'
   +'<label class="f"><span>'+(tab==="price-new"?"定价":"报价")+'</span><input id="s2-pr-price" type="number" step="0.01"></label>'
   +'<label class="f"><span>生效日期</span><input id="s2-pr-date" type="date" value="'+localToday()+'"></label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-price-save" data-v="'
   +(tab==="price-new"?"定价":"报价")+'">保存</button></div></div>';
  if(tab==="price-new")return form;
  var byItem={};z.prices.filter(function(x){return x.kind==="报价"})
   .forEach(function(x){(byItem[x.item]=byItem[x.item]||[]).push(x)});
  return form+stk2ListHtml("报价比价",Object.keys(byItem).map(function(k){
   var list=byItem[k].slice().sort(function(a,b){return a.price-b.price});
   return list.map(function(x,i){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(k)+"</b> "
     +esc(x.supplier)+(i===0?' <span class="badge b-free">最低</span>':"")
     +'<div class="muted">'+esc(x.date)+" 报价 "+money(x.price)+"</div></div>"
     +'<button class="btn pri" data-act="stk2-quote-adopt" data-id="'+x.id+'">采用定价</button></div>'}).join("")}).join(""))}
 if(tab==="price-cur")return '<div class="card"><h3>当前价格</h3>'
  +S.inventory.map(function(i){
   return '<div class="row" style="margin-top:8px;gap:8px"><b style="min-width:140px">'
    +esc(i.name)+'</b><span class="muted">'+esc(i.supplier||"")+"</span>"
    +'<input class="s2-cur-price" data-id="'+esc(i.id)+'" type="number" step="0.01" value="'
    +(i.cost||0)+'" style="width:130px"><span>'+esc(i.unit||"")+"</span></div>"}).join("")
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-price-cur-save">保存当前价格</button></div></div>';
 if(tab==="price-hist")return stk2ListHtml("历史定价（"+z.prices.length+"）",
  z.prices.map(function(x){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.item)+"</b> "
    +esc(x.supplier)+" "+esc(x.kind)+'<div class="muted">'+esc(x.date)
    +" "+money(x.price)+"</div></div></div>"}).join(""));
 if(tab==="price-tpl")return stk2TplHtml(tab,"定价模板","priceTpls","stk2-price-apply");
 if(tab==="price-table"){
  var sups=S.suppliers.map(function(x){return x.name});
  var rows=S.inventory.map(function(i){
   return "<tr><td>"+esc(i.name)+"</td><td>"+money(i.cost||0)+"</td>"
    +sups.map(function(sn){
      var p=z.prices.filter(function(x){
       return x.item===i.name&&x.supplier===sn})
       .sort(function(a,b){return String(b.date).localeCompare(String(a.date))})[0];
      return "<td>"+(p?money(p.price):"—")+"</td>"}).join("")+"</tr>"}).join("");
  return '<div class="card"><h3>原料供应商定价表</h3><div style="overflow-x:auto;overflow-y:hidden">'
   +'<table class="rep-table"><thead><tr><th>原料</th><th>当前价</th>'
   +sups.map(function(sn){return "<th>"+esc(sn)+"</th>"}).join("")
   +"</tr></thead><tbody>"+rows+"</tbody></table></div></div>"}
 return ""}
function stk2AcctHtml(tab){
 var z=stk2Ensure(),per=S.stockPeriod||{};
 if(tab==="acct-period"||tab==="acct-close"||tab==="acct-reopen"){
  var inA=S.stockLedger.filter(function(x){return /入库/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  var outA=S.stockLedger.filter(function(x){return /出库|领料|扣减/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
  return '<div class="card"><h3>'
   +(tab==="acct-close"?"月结":tab==="acct-reopen"?"反月结":"会计期核算")+'</h3>'
   +'<div class="mp-row"><div class="mp-main"><b>当前会计期 '+esc(per.name||"")+"</b>"
   +'<div class="muted">'+esc(per.start||"")+" 至 "+esc(per.end||"")+" · "
   +(per.closed?"已结账锁定":"未结账")+"</div></div></div>"
   +'<div class="mp-row"><div class="mp-main">入库金额</div><b>'+money(inA)+"</b></div>"
   +'<div class="mp-row"><div class="mp-main">出库金额</div><b>'+money(outA)+"</b></div>"
   +'<div class="row" style="margin-top:14px;gap:8px">'
   +(per.closed
     ?'<button class="btn pri big" data-act="stk-period-reopen">反月结</button>'
     :'<button class="btn pri big" data-act="stk-period-close">月结</button>')
   +'<button class="btn big" data-act="stock-tab" data-v="set">会计期设置</button></div></div>'
   +stk2ListHtml("月结记录",(S.stockCloses||[]).map(function(c){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(c.period||c.month||"")+"</b>"
      +'<div class="muted">入库 '+money(c.inAmt||0)+" 出库 "+money(c.outAmt||0)
      +" 期末 "+money(c.endVal||0)+"</div></div></div>"}).join(""))}
 if(tab==="acct-opening"||tab==="acct-count-price"){
  var isOpen=tab==="acct-opening";
  return '<div class="card"><h3>'+(isOpen?"期初台账调整表":"盘点单价调整")+'</h3>'
   +S.inventory.map(function(i){
     return '<div class="row" style="margin-top:8px;gap:8px"><b style="min-width:140px">'
      +esc(i.name)+"</b>"
      +(isOpen?'<span>期初数量</span><input class="s2-open-qty" data-id="'+i.id
        +'" type="number" step="0.1" value="'+(i.qty||0)+'" style="width:110px">':"")
      +'<span>单价</span><input class="s2-open-price" data-id="'+i.id
      +'" type="number" step="0.01" value="'+(i.cost||0)+'" style="width:110px">'
      +"<span>"+esc(i.unit||"")+"</span></div>"}).join("")
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-acct-save" data-v="'+tab+'">保存调整</button></div></div>'}
 if(tab==="acct-invoice")return '<div class="card"><h3>发票管理</h3>'
  +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-inv-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>发票号</span><input id="s2-inv-no"></label>'
  +'<label class="f"><span>金额</span><input id="s2-inv-amt" type="number" step="0.01"></label>'
  +'<label class="f"><span>日期</span><input id="s2-inv-date" type="date" value="'+localToday()+'"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-invoice-save">保存发票</button></div></div>'
  +stk2ListHtml("发票（"+z.invoices.length+"）",z.invoices.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
     +esc(x.supplier)+'<div class="muted">'+esc(x.date)+" "+money(x.amount)
     +"</div></div><button class=\"mini red\" data-act=\"stk2-invoice-del\" data-id=\""
     +x.id+'">删除</button></div>'}).join(""));
 if(tab==="acct-aging"){
  var buckets={"0-30天":0,"31-60天":0,"61-90天":0,"90天以上":0};
  var rows=S.purchaseOrders.filter(function(p){
   return p.payStatus!=="已付"&&(p.status==="已到货"||p.status==="部分到货")})
   .map(function(p){
    var days=Math.max(0,Math.round((new Date(localToday())
     -new Date(String(p.createdAt||localToday()).slice(0,10)))/86400000));
    var amt=typeof poReceivedAmount==="function"?poReceivedAmount(p):0;
    var bk=days<=30?"0-30天":days<=60?"31-60天":days<=90?"61-90天":"90天以上";
    buckets[bk]+=amt;
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(p.no||p.id)+"</b> "
     +esc(p.supplier||"")+'<div class="muted">账龄 '+days+" 天 · "+bk
     +"</div></div><b>"+money(amt)+"</b></div>"});
  return stk2ListHtml("账龄分析",Object.keys(buckets).map(function(k){
    return '<div class="mp-row"><div class="mp-main"><b>'+k+"</b></div><b>"
     +money(buckets[k])+"</b></div>"}).join("")+rows.join(""),
   "暂无未付采购单")}
 return ""}
function stk2ExpHtml(tab){
 var z=stk2Ensure();
 if(tab==="exp-set")return '<div class="card"><h3>报销设置</h3>'
  +'<div class="mp-form"><label class="f"><span>审批人</span><input id="s2-exp-approver" value="'
  +esc(z.expSet.approver||"")+'"></label>'
  +'<label class="f"><span>单笔限额（0不限）</span><input id="s2-exp-limit" type="number" step="1" value="'
  +(z.expSet.limit||0)+'"></label></div>'
  +'<div class="mp-row"><div class="mp-main">备用金余额</div><b>'+money(z.petty)+"</b></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-exp-set-save">保存报销设置</button></div></div>';
 if(tab==="exp-types")return '<div class="card"><h3>费用类型</h3>'
  +z.expTypes.map(function(t,i){
    return '<div class="row" style="margin-top:8px;gap:8px"><input class="s2-exp-type" data-i="'+i
     +'" value="'+esc(t)+'" style="width:220px">'
     +'<button class="btn" data-act="stk2-exp-type-save" data-id="'+i+'">保存</button>'
     +'<button class="mini red" data-act="stk2-exp-type-del" data-id="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px;gap:8px"><input id="s2-exp-type-new" placeholder="新费用类型" style="width:220px">'
  +'<button class="btn pri" data-act="stk2-exp-type-add">＋ 新增类型</button></div></div>';
 if(tab==="exp-list")return '<div class="card"><h3>新建报销单</h3>'
  +'<div class="mp-form"><label class="f"><span>报销人</span><input id="s2-exp-who" value="'
  +esc(loginPersonName()||"")+'"></label>'
  +'<label class="f"><span>费用类型</span><select id="s2-exp-kind">'
  +z.expTypes.map(function(t){return "<option>"+esc(t)+"</option>"}).join("")
  +'</select></label><label class="f"><span>金额</span><input id="s2-exp-amt" type="number" step="0.01"></label>'
  +'<label class="f"><span>事由</span><input id="s2-exp-note"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-exp-save">提交报销单</button></div></div>'
  +stk2ExpList(z.expenses);
 if(tab==="exp-audit")return stk2ListHtml("报销单审核（待审 "
  +z.expenses.filter(function(x){return x.status==="待审核"}).length+"）",
  z.expenses.filter(function(x){return x.status==="待审核"}).map(function(x){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
    +esc(x.who)+" "+esc(x.kind)+'<div class="muted">'+esc(x.time)+" "
    +esc(x.note||"")+"</div></div><b>"+money(x.amount)+"</b>"
    +'<button class="btn pri" data-act="stk2-exp-approve" data-id="'+x.id+'">审核通过</button>'
    +'<button class="mini red" data-act="stk2-exp-reject" data-id="'+x.id+'">退回</button></div>'}).join(""),
  "暂无待审报销单");
 if(tab==="exp-petty")return '<div class="card"><h3>备用金充值</h3>'
  +'<div class="mp-row"><div class="mp-main">备用金余额</div><b>'+money(z.petty)+"</b></div>"
  +'<label class="f"><span>充值金额</span><input id="s2-petty-amt" type="number" step="0.01"></label>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-petty-save">充值</button></div></div>'
  +stk2ListHtml("备用金流水",z.pettyLog.map(function(x){
    return '<div class="mp-row"><div class="mp-main">'+esc(x.time)+" "+esc(x.note||"")
     +"</div><b>"+money(x.amount)+"</b></div>"}).join(""));
 if(tab==="exp-detail")return '<div class="card"><h3>报销明细表</h3>'
  +'<div class="row"><button class="btn" data-act="stk2-exp-export">导出 Excel</button></div></div>'
  +stk2ExpList(z.expenses);
 return ""}
function stk2ExpList(list){
 return stk2ListHtml("报销单（"+list.length+"）",list.map(function(x){
  return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
   +esc(x.who)+" "+esc(x.kind)+" "+esc(x.status)
   +'<div class="muted">'+esc(x.time)+" "+esc(x.note||"")+"</div></div><b>"
   +money(x.amount)+"</b></div>"}).join(""))}
function stk2MallHtml(tab){
 var z=stk2Ensure();
 if(tab==="mall-stores")return '<div class="card"><h3>商城门店</h3>'
  +'<div class="mp-form"><label class="f"><span>门店名</span><input id="s2-mall-name"></label>'
  +'<label class="f"><span>分组</span><select id="s2-mall-group">'
  +z.mallGroups.map(function(g){return "<option>"+esc(g)+"</option>"}).join("")
  +'</select></label><label class="f"><span>供应商</span><select id="s2-mall-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label></div><div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="stk2-mall-store-save">保存商城门店</button></div>'
  +'<p class="muted">本地设置已保存；商城真交易未接通。</p></div>'
  +stk2ListHtml("商城门店（"+z.mallStores.length+"）",z.mallStores.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
     +'<div class="muted">'+esc(x.group)+" · "+esc(x.supplier)+"</div></div>"
     +'<button class="mini red" data-act="stk2-mall-store-del" data-id="'+x.id+'">删除</button></div>'}).join(""));
 if(tab==="mall-groups")return '<div class="card"><h3>商城门店分组</h3>'
  +z.mallGroups.map(function(g,i){
    return '<div class="row" style="margin-top:8px;gap:8px"><input class="s2-mall-g" data-i="'+i
     +'" value="'+esc(g)+'" style="width:220px">'
     +'<button class="btn" data-act="stk2-mall-group-save" data-id="'+i+'">保存</button>'
     +'<button class="mini red" data-act="stk2-mall-group-del" data-id="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px;gap:8px"><input id="s2-mall-g-new" placeholder="新分组" style="width:220px">'
  +'<button class="btn pri" data-act="stk2-mall-group-add">＋ 新增分组</button></div></div>';
 if(tab==="mall-imgs")return '<div class="card"><h3>供应商商城首页图片</h3>'
  +'<div class="mp-form"><label class="f"><span>标题</span><input id="s2-mall-img-title"></label>'
  +'<label class="f"><span>供应商</span><select id="s2-mall-img-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label></div>'
  +'<label class="btn teal">上传图片<input type="file" id="stk2-mall-img-file" accept="image/*" style="display:none"></label>'
  +'<div id="s2-mall-img-prev" style="margin-top:12px"></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-mall-img-save">保存图片</button></div>'
  +'<p class="muted">本地保存；商城真交易未接通。</p></div>'
  +stk2ListHtml("首页图片（"+z.mallImgs.length+"）",z.mallImgs.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.title||"图片")+"</b>"
     +'<div class="muted">'+esc(x.supplier)+"</div>"
     +(x.img?'<img src="'+x.img+'" style="max-width:220px;border-radius:8px">':"")
     +'</div><button class="mini red" data-act="stk2-mall-img-del" data-id="'+x.id+'">删除</button></div>'}).join(""));
 return ""}
function stk2ApplyDoc(tab,items,extra,note,tax){
 var cfg=STK2_DOCS[tab]||{name:tab,dir:1};
 var total=items.reduce(function(a,x){return a+x.qty*x.price},0);
 if(tax)total=total*(1-tax/100);
 var doc={id:uid("sd"),tab:tab,name:cfg.name,
  no:"KC"+localToday().replace(/-/g,"")+String(stk2Ensure().docs.length+1).padStart(3,"0"),
  time:localToday()+" "+nowT(),extra:extra||"",note:note||"",
  items:items,total:Math.round(total*100)/100,dir:cfg.dir};
 items.forEach(function(x){
  var inv=invByName(x.name);if(!inv)return;
  var amt=cfg.dir*x.qty*x.price;
  if(cfg.dir>0)invAdd(inv,x.qty,x.price>0?x.price:(inv.cost||0),inv.expire);
  else if(cfg.dir<0)amt=-invConsume(inv,x.qty);
  else if(tab==="inv-move"&&extra){
   var fromWh=inv.warehouse||"后厨仓",mvAlloc=[],mvAmt=null,mvFrom="";
   if(fromWh!==extra){
    mvAmt=invMoveWh(inv,fromWh,extra,x.qty,{alloc:mvAlloc});
    if(mvAmt!=null)mvFrom=fromWh;
    else{var whs=S.warehouses.filter(function(w){
      return w!==extra&&invWhQty(inv,w)>=x.qty});
     if(whs.length){mvAlloc=[];
      mvAmt=invMoveWh(inv,whs[0],extra,x.qty,{alloc:mvAlloc});
      if(mvAmt!=null)mvFrom=whs[0]}}}
   if(mvAmt!=null){x.batchAlloc=mvAlloc;x.fromWh=mvFrom;
    x.toWh=extra;amt=mvAmt}
   inv.warehouse=extra}
  stockLedgerAdd(cfg.name,inv,cfg.dir*x.qty,
   (extra?extra+" ":"")+(note||""),Math.round(amt*100)/100,
   {no:doc.no,docId:doc.id,batchAlloc:x.batchAlloc})});
 stk2Ensure().docs.unshift(doc);return doc}
function stockLockedBlock(){
 if(typeof stockPeriodLocked==="function"&&stockPeriodLocked(localToday())){
  toast("会计期已结账锁定，不能改单据；先反月结");return true}
 return false}
function stk2Act(act,el,id){
 ensureStockCfg();var z=stk2Ensure();var v=el.getAttribute("data-v")||"";
 if(["stk2-doc-save","stk2-doc-del","stk2-multi-save","stk2-spot-save",
  "stk2-sale-import","stk2-qc-save","stk2-acct-save"].indexOf(act)>=0
  &&stockLockedBlock())return;
 function val(sel){var e=$(sel);return e?e.value.trim():""}
 function num(sel){return parseFloat(val(sel))||0}
 if(act==="stk2-row-add"){
  var rows=el.closest(".card").querySelector(".stk2-rows");
  rows.insertAdjacentHTML("beforeend",stk2RowHtml({}));return}
 if(act==="stk2-row-del"){el.closest(".stk2-row").remove();return}
 if(act==="stk2-doc-save"){
  var items=stk2ReadRows(el.closest(".card"));
  if(!items.length){toast("填原料和数量");return}
  var doc=stk2ApplyDoc(v,items,val("#s2-extra"),val("#s2-note"),num("#s2-tax"));
  window._stk2Pref=null;save();render();
  toast(doc.name+"已过账 "+doc.no+" "+money(doc.total));return}
 if(act==="stk2-doc-del"){
  var d=z.docs.filter(function(x){return x.id===id})[0];if(!d)return;
  var _mvBad=d.items.some(function(x){
   if(d.dir!==0||!x.batchAlloc||!x.fromWh)return false;
   var inv0=invByName(x.name);
   return !inv0||invUndoMoveWh(inv0,x.batchAlloc,
    x.toWh||d.extra,x.fromWh,{checkOnly:true})==null});
  if(_mvBad){toast("移入批次已被用掉，这张移库单删不了");return}
  d.items.forEach(function(x){var inv=invByName(x.name);if(!inv)return;
   if(d.dir>0)invConsume(inv,x.qty);
   else if(d.dir<0)invAdd(inv,x.qty,x.price>0?x.price:(inv.cost||0),inv.expire);
   else if(x.batchAlloc&&x.fromWh)
    invUndoMoveWh(inv,x.batchAlloc,x.toWh||d.extra,x.fromWh);
   stockLedgerAdd(d.name+"删除回滚",inv,-d.dir*x.qty,d.no,
    -d.dir*x.qty*x.price,{no:d.no,docId:d.id})});
  z.docs=z.docs.filter(function(x){return x.id!==id});
  z.deletedDocs.unshift({no:d.no,name:d.name,time:localToday()+" "+nowT(),
   total:d.total,by:loginPersonName()||""});
  save();render();toast("已删除回滚 "+d.no);return}
 if(act==="stk2-req-save"){
  var items2=stk2ReadRows(el.closest(".card"));
  if(!items2.length){toast("填申购原料和数量");return}
  z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(z.reqs.length+1).padStart(3,"0"),
   dept:val("#s2-req-dept"),date:val("#s2-req-date"),
   note:val("#s2-req-note"),items:items2,status:"待采购",
   time:localToday()+" "+nowT()});
  window._stk2Pref=null;save();stockTab="req-hist";render();
  toast("申购单已保存");return}
 if(act==="stk2-req-del"){z.reqs=z.reqs.filter(function(x){return x.id!==id});
  save();render();toast("申购单已删除");return}
 if(act==="stk2-req-to-po"){
  var r=z.reqs.filter(function(x){return x.id===id})[0];if(!r)return;
  poModal({items:r.items,reqId:r.id,arrive:r.date});return}
 if(act==="stk2-po-req"){
  var rid=val("#po-req-pick");
  var r2=z.reqs.filter(function(x){return x.id===rid})[0];
  if(!r2){toast("先选择申购单");return}
  closeModal();poModal({items:r2.items,reqId:r2.id,arrive:r2.date});return}
 if(act==="stk2-po-tpl"){
  var t=z.poTpls.filter(function(x){return x.id===val("#po-tpl-pick")})[0];
  if(!t){toast("先选择模板");return}
  closeModal();poModal({items:t.items});return}
 if(act==="stk2-tpl-save"){
  var name=val("#s2-tpl-name");if(!name){toast("填模板名");return}
  var items3=stk2ReadRows(el.closest(".card"));
  if(!items3.length){toast("填模板原料");return}
  if(!z[v])z[v]=[];
  z[v].unshift({id:uid("tp"),name:name,items:items3});
  save();render();toast("模板已保存");return}
 if(act==="stk2-tpl-del"){z[v]=z[v].filter(function(x){return x.id!==id});
  save();render();toast("模板已删除");return}
 if(act==="stk2-req-apply"){
  var t2=z.reqTpls.filter(function(x){return x.id===id})[0];if(!t2)return;
  window._stk2Pref={tab:"req-new",items:t2.items};
  stockTab="req-new";render();toast("已套用申购模板 "+t2.name);return}
 if(act==="stk2-po-apply"){
  var t3=z.poTpls.filter(function(x){return x.id===id})[0];if(!t3)return;
  poModal({items:t3.items});return}
 if(act==="stk2-price-apply"){
  var t4=z.priceTpls.filter(function(x){return x.id===id})[0];if(!t4)return;
  t4.items.forEach(function(x){var inv=invByName(x.name);
   if(inv&&x.price>0){inv.cost=x.price;
    z.prices.unshift({id:uid("pr"),item:x.name,supplier:inv.supplier||"",
     price:x.price,kind:"定价",date:localToday()})}});
  save();stockTab="price-cur";render();toast("定价模板已套用");return}
 if(act==="stk2-multi-apply"){
  var t5=(z.multiTpls||[]).filter(function(x){return x.id===id})[0];
  if(!t5)return;
  window._stk2Pref={tab:"inv-multi",items:t5.items,
   main:t5.items[0]?t5.items[0].name:"",mainQty:1};
  stockTab="inv-multi";render();toast("已套用一对多加工模板");return}
 if(act==="stk2-warn-req"||act==="stk2-warn-all"){
  var low=S.inventory.filter(function(i){
   return i.enabled!==false&&(i.qty||0)<=(i.warn||0)*2
    &&(act==="stk2-warn-all"||i.id===id)});
  var items4=low.map(function(i){
   return {name:i.name,qty:Math.max(1,Math.ceil((i.warn||0)*2-(i.qty||0))),
    unit:i.unit,price:i.cost||0}});
  if(!items4.length){toast("暂无预警原料");return}
  z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(z.reqs.length+1).padStart(3,"0"),
   dept:(S.stockDepts||[])[0]||"",date:daysAgo(-1),note:"申购预警生成",
   items:items4,status:"待采购",time:localToday()+" "+nowT()});
  save();stockTab="req-hist";render();
  toast("已生成申购单 "+items4.length+" 项");return}
 if(act==="stk2-bid-save"){
  if(!num("#s2-bid-price")){toast("填投标价");return}
  z.bids.unshift({id:uid("bd"),item:val("#s2-bid-item"),
   qty:num("#s2-bid-qty"),supplier:val("#s2-bid-sup"),
   price:num("#s2-bid-price"),status:"投标中",time:localToday()});
  save();render();toast("投标已保存");return}
 if(act==="stk2-bid-award"){
  var b=z.bids.filter(function(x){return x.id===id})[0];if(!b)return;
  b.status="已中标";var inv2=invByName(b.item);
  if(inv2){inv2.cost=b.price;inv2.supplier=b.supplier}
  z.prices.unshift({id:uid("pr"),item:b.item,supplier:b.supplier,
   price:b.price,kind:"定价",date:localToday()});
  save();render();toast("已中标定价 "+b.item+" "+money(b.price));return}
 if(act==="stk2-contract-save"){
  if(!val("#s2-ct-name")){toast("填合同名");return}
  z.contracts.unshift({id:uid("ct"),supplier:val("#s2-ct-sup"),
   name:val("#s2-ct-name"),start:val("#s2-ct-start"),
   end:val("#s2-ct-end"),amount:num("#s2-ct-amt")});
  save();render();toast("合同已保存");return}
 if(act==="stk2-contract-del"){
  z.contracts=z.contracts.filter(function(x){return x.id!==id});
  save();render();toast("合同已删除");return}
 if(act==="stk2-price-save"){
  if(!num("#s2-pr-price")){toast("填价格");return}
  var rec={id:uid("pr"),item:val("#s2-pr-item"),
   supplier:val("#s2-pr-sup"),price:num("#s2-pr-price"),kind:v,
   date:val("#s2-pr-date")||localToday()};
  z.prices.unshift(rec);
  if(v==="定价"){var inv3=invByName(rec.item);
   if(inv3){inv3.cost=rec.price;inv3.supplier=rec.supplier}}
  save();render();toast(v+"已保存 "+rec.item+" "+money(rec.price));return}
 if(act==="stk2-quote-adopt"){
  var q=z.prices.filter(function(x){return x.id===id})[0];if(!q)return;
  q.kind="定价";var inv4=invByName(q.item);
  if(inv4){inv4.cost=q.price;inv4.supplier=q.supplier}
  save();render();toast("已采用报价定价");return}
 if(act==="stk2-price-cur-save"){
  $$(".s2-cur-price").forEach(function(inp){
   var inv5=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   var p=parseFloat(inp.value)||0;
   if(inv5&&p!==inv5.cost){inv5.cost=p;
    z.prices.unshift({id:uid("pr"),item:inv5.name,
     supplier:inv5.supplier||"",price:p,kind:"定价",date:localToday()})}});
  save();render();toast("当前价格已保存");return}
 if(act==="stk2-acct-save"){
  $$(".s2-open-price").forEach(function(inp){
   var inv6=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(inv6)inv6.cost=parseFloat(inp.value)||0});
  if(v==="acct-opening")$$(".s2-open-qty").forEach(function(inp){
   var inv7=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(!inv7)return;var nq=parseFloat(inp.value)||0;
   if(nq!==inv7.qty){var diff=nq-inv7.qty;
    if(diff>0)invAdd(inv7,diff,inv7.cost||0,inv7.expire);
    else invConsume(inv7,-diff);
    stockLedgerAdd("期初台账调整",inv7,diff,"期初台账调整表",
     diff*(inv7.cost||0))}});
  save();render();toast("调整已保存");return}
 if(act==="stk2-invoice-save"){
  if(!val("#s2-inv-no")){toast("填发票号");return}
  z.invoices.unshift({id:uid("iv"),supplier:val("#s2-inv-sup"),
   no:val("#s2-inv-no"),amount:num("#s2-inv-amt"),
   date:val("#s2-inv-date")||localToday()});
  save();render();toast("发票已保存");return}
 if(act==="stk2-invoice-del"){
  z.invoices=z.invoices.filter(function(x){return x.id!==id});
  save();render();toast("发票已删除");return}
 if(act==="stk2-auto-save"){
  S.stockRules.autoDeduct=$("#s2-auto").checked;
  save();render();toast("销售自动出库设置已保存");return}
 if(act==="stk2-multi-save"){
  var main=invByName(val("#s2-main")),mq=num("#s2-main-qty");
  var outs=stk2ReadRows(el.closest(".card"));
  if(!main||!mq||!outs.length){toast("填主原料、数量和产出");return}
  var mainAmt=invConsume(main,mq);
  stockLedgerAdd("一对多加工出库",main,-mq,"一对多加工",-mainAmt);
  outs.forEach(function(x){var inv8=invByName(x.name);if(!inv8)return;
   invAdd(inv8,x.qty,x.price>0?x.price:(inv8.cost||0),inv8.expire);
   stockLedgerAdd("一对多加工入库",inv8,x.qty,"一对多加工",
    x.qty*x.price)});
  z.docs.unshift({id:uid("sd"),tab:"inv-multi",name:"一对多加工",
   no:"JG"+localToday().replace(/-/g,"")+String(z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:main.name,note:"主原料 "+mq,
   items:outs,total:outs.reduce(function(a,x){return a+x.qty*x.price},0),dir:1});
  window._stk2Pref=null;save();render();toast("一对多加工已过账");return}
 if(act==="stk2-spot-save"){
  var items5=stk2ReadRows(el.closest(".card"));
  if(!items5.length){toast("填抽盘原料和实盘数");return}
  var notes=[];
  items5.forEach(function(x){var inv9=invByName(x.name);if(!inv9)return;
   var diff=Math.round((x.qty-(inv9.qty||0))*100)/100;
   if(diff>0)invAdd(inv9,diff,inv9.cost||0,inv9.expire);
   else if(diff<0)invConsume(inv9,-diff);
   notes.push(x.name+" 实盘"+x.qty+" 差"+diff);
   stockLedgerAdd("抽盘调整",inv9,diff,"抽盘单",diff*(inv9.cost||0))});
  z.docs.unshift({id:uid("sd"),tab:"inv-spot",name:"抽盘单",
   no:"CP"+localToday().replace(/-/g,"")+String(z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:"",note:notes.join("、"),
   items:items5,total:0,dir:0});
  save();render();toast("抽盘已保存，库存已调整");return}
 if(act==="stk2-sale-import"){
  var lines=val("#s2-sale-text").split(/\n/).map(function(l){
   return l.split(/[,，\t]/)}).filter(function(c){return c.length>=2});
  var items6=[];
  lines.forEach(function(c){var inv10=invByName((c[0]||"").trim());
   var q=parseFloat(c[1])||0;
   if(inv10&&q>0)items6.push({name:inv10.name,qty:q,unit:inv10.unit,
    price:parseFloat(c[2])||inv10.cost||0})});
  if(!items6.length){toast("没有可导入的销售明细（原料名要和库存一致）");return}
  var doc2=stk2ApplyDoc("inv-sale-out",items6,"","销售单据导入",0);
  save();render();toast("销售单据已导入扣减 "+items6.length+" 项 "+doc2.no);return}
 if(act==="stk2-pick-done"){
  var r3=z.reqs.filter(function(x){return x.id===id})[0];if(!r3)return;
  r3.status="已分拣配送";
  z.pick.unshift({no:r3.no,dept:r3.dept,time:localToday()+" "+nowT()});
  save();render();toast("分拣完成，已配送 "+r3.no);return}
 if(act==="stk2-trace-save"){
  z.trace.unshift({id:uid("tr"),supplier:val("#s2-tr-sup"),
   item:val("#s2-tr-item"),text:val("#s2-tr-text"),
   code:"TRACE-"+uid("").slice(0,8).toUpperCase(),time:localToday()});
  save();render();toast("溯源承诺书已保存");return}
 if(act==="stk2-qc-save"){
  var inv11=invByName(val("#s2-qc-item")),qq=num("#s2-qc-qty");
  var res=val("#s2-qc-result");
  if(inv11&&res!=="合格"&&qq>0){
   var qcAmt=invConsume(inv11,qq);
   stockLedgerAdd(res,inv11,-qq,val("#s2-qc-note"),-qcAmt)}
  z.qc.unshift({id:uid("qc"),item:val("#s2-qc-item"),qty:qq,
   result:res,note:val("#s2-qc-note"),time:localToday()+" "+nowT()});
  save();render();toast("质检抽检已保存："+res);return}
 if(act==="stk2-exp-set-save"){
  z.expSet={approver:val("#s2-exp-approver"),limit:num("#s2-exp-limit")};
  save();render();toast("报销设置已保存");return}
 if(act==="stk2-exp-type-add"){
  if(!val("#s2-exp-type-new")){toast("填费用类型");return}
  z.expTypes.push(val("#s2-exp-type-new"));save();render();return}
 if(act==="stk2-exp-type-save"){
  var inp=document.querySelector('.s2-exp-type[data-i="'+id+'"]');
  if(inp&&inp.value.trim())z.expTypes[+id]=inp.value.trim();
  save();render();toast("费用类型已保存");return}
 if(act==="stk2-exp-type-del"){z.expTypes.splice(+id,1);
  save();render();return}
 if(act==="stk2-exp-save"){
  if(!num("#s2-exp-amt")){toast("填报销金额");return}
  if(z.expSet.limit>0&&num("#s2-exp-amt")>z.expSet.limit){
   toast("超过单笔限额 "+money(z.expSet.limit));return}
  z.expenses.unshift({id:uid("ex"),
   no:"BX"+localToday().replace(/-/g,"")+String(z.expenses.length+1).padStart(3,"0"),
   who:val("#s2-exp-who"),kind:val("#s2-exp-kind"),
   amount:num("#s2-exp-amt"),note:val("#s2-exp-note"),
   status:"待审核",time:localToday()+" "+nowT()});
  save();render();toast("报销单已提交待审核");return}
 if(act==="stk2-exp-approve"||act==="stk2-exp-reject"){
  var e2=z.expenses.filter(function(x){return x.id===id})[0];if(!e2)return;
  if(act==="stk2-exp-approve"){
   if(z.petty<e2.amount){toast("备用金不足，先充值");return}
   z.petty=Math.round((z.petty-e2.amount)*100)/100;
   z.pettyLog.unshift({time:localToday()+" "+nowT(),
    note:"报销 "+e2.no,amount:-e2.amount});
   e2.status="已审核已付"}
  else e2.status="已退回";
  save();render();toast("报销单 "+e2.status);return}
 if(act==="stk2-petty-save"){
  if(!num("#s2-petty-amt")){toast("填充值金额");return}
  z.petty=Math.round((z.petty+num("#s2-petty-amt"))*100)/100;
  z.pettyLog.unshift({time:localToday()+" "+nowT(),note:"备用金充值",
   amount:num("#s2-petty-amt")});
  save();render();toast("备用金已充值，余额 "+money(z.petty));return}
 if(act==="stk2-exp-export"){
  var rows=[["报销单号","报销人","费用类型","金额","状态","时间","事由"]]
   .concat(z.expenses.map(function(x){
    return [x.no,x.who,x.kind,x.amount,x.status,x.time,x.note||""]}));
  impDownloadXlsx(rows,"报销明细表.xlsx");toast("报销明细已导出");return}
 if(act==="stk2-mall-store-save"){
  if(!val("#s2-mall-name")){toast("填商城门店名");return}
  z.mallStores.unshift({id:uid("ms"),name:val("#s2-mall-name"),
   group:val("#s2-mall-group"),supplier:val("#s2-mall-sup")});
  save();render();toast("商城门店已保存（本地）");return}
 if(act==="stk2-mall-store-del"){
  z.mallStores=z.mallStores.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-mall-group-add"){
  if(!val("#s2-mall-g-new")){toast("填分组名");return}
  z.mallGroups.push(val("#s2-mall-g-new"));save();render();return}
 if(act==="stk2-mall-group-save"){
  var gi=document.querySelector('.s2-mall-g[data-i="'+id+'"]');
  if(gi&&gi.value.trim())z.mallGroups[+id]=gi.value.trim();
  save();render();toast("分组已保存");return}
 if(act==="stk2-mall-group-del"){z.mallGroups.splice(+id,1);
  save();render();return}
 if(act==="stk2-mall-img-save"){
  if(!window._stk2MallImg){toast("先上传图片");return}
  z.mallImgs.unshift({id:uid("mi"),title:val("#s2-mall-img-title"),
   supplier:val("#s2-mall-img-sup"),img:window._stk2MallImg});
  window._stk2MallImg=null;save();render();
  toast("首页图片已保存（本地）");return}
 if(act==="stk2-mall-img-del"){
  z.mallImgs=z.mallImgs.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-seller-add"){
  if(!val("#s2-seller-name")){toast("填外销人名");return}
  z.sellers.unshift({id:uid("se"),name:val("#s2-seller-name"),
   phone:val("#s2-seller-phone")});
  save();render();toast("外销人已保存");return}
 if(act==="stk2-seller-del"){
  z.sellers=z.sellers.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-replace-save"){
  if(!val("#s2-rep-from")||!val("#s2-rep-to")){toast("选原原料和替换原料");return}
  z.replace.unshift({id:uid("rp"),from:val("#s2-rep-from"),
   to:val("#s2-rep-to"),rate:num("#s2-rep-rate")||1});
  save();render();toast("替换方案已保存");return}
 if(act==="stk2-replace-apply"){
  var rp=z.replace.filter(function(x){return x.id===id})[0];if(!rp)return;
  var n=0;
  S.dishes.forEach(function(d){
   if(d.costCard&&d.costCard.items)d.costCard.items.forEach(function(x){
    if(x.name===rp.from){x.name=rp.to;x.invId="";
     x.qty=Math.round((x.qty||0)*rp.rate*1000)/1000;n++}})});
  save();render();toast("已替换成本卡原料 "+n+" 处");return}
 if(act==="stk2-replace-del"){
  z.replace=z.replace.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-count-tpl-apply"){
  stockTab="count";render();toast("已套用盘点单模板，去盘点");return}
}
