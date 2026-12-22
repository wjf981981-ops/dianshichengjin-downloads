/* split-deep2: modules/inventory/14-stock.js 第2298-3045行 (part 4/6), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc103841(__fsL103840){
stk2Ensure();
__fsL103840.z=(S.stk2);
if(STK2_DOCS[__fsL103840.tab])return {__r:1,v:(stk2DocHtml(__fsL103840.tab))};
if(__fsL103840.tab==="req-new"||__fsL103840.tab==="req-hist"||__fsL103840.tab==="req-tpl"||__fsL103840.tab==="req-warn"
  ||__fsL103840.tab==="po-new"||__fsL103840.tab==="po-hist"||__fsL103840.tab==="po-tpl"||__fsL103840.tab==="po-forecast"
  ||__fsL103840.tab==="po-bid"||__fsL103840.tab==="po-contract")return {__r:1,v:(stk2PurchaseHtml(__fsL103840.tab))};
if(__fsL103840.tab.indexOf("price-")===0)return {__r:1,v:(stk2PriceHtml(__fsL103840.tab))};
}
function __fsc103842(__fsL103840){
if(__fsL103840.tab.indexOf("acct-")===0)return {__r:1,v:(stk2AcctHtml(__fsL103840.tab))};
if(__fsL103840.tab.indexOf("exp-")===0)return {__r:1,v:(stk2ExpHtml(__fsL103840.tab))};
if(__fsL103840.tab.indexOf("mall-")===0)return {__r:1,v:(stk2MallHtml(__fsL103840.tab))};
if(__fsL103840.tab==="inv-auto-out"){
  __fsL103840.rows=(S.stockLedger.filter(function(x){return x.type==="售出扣减"})
   .slice(0,50).map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b> "
     +x.qty+esc(x.unit||"")+'<div class="muted">'+esc(x.time)+" "
     +esc(x.note||"")+"</div></div><b>"+money(Math.abs(x.amt||0))+"</b></div>"}).join(""));
  return {__r:1,v:('<div class="card"><h3>自动扣库存</h3>'
   +'<p class="muted">已收拢到基础设置一处：档位、总开关、送单扣/结账扣、酒水绑定、扣减记录都在那里。</p>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stock-tab" data-v="set">去基础设置</button></div></div>')};}
if(__fsL103840.tab==="inv-semi"){
  return {__r:1,v:('<div class="card"><h3>半成品加工</h3>'
   +'<div class="row"><button class="btn pri big" data-act="semi-open">＋ 新建半成品加工</button>'
   +'<button class="btn" data-act="stock-tab" data-v="inv-semi-in">半成品入库</button></div></div>'
   +stk2ListHtml("加工单据",__fsL103840.z.docs.filter(function(d){
     return d.tab==="inv-semi-in"}).map(function(d){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+"</b> "
      +esc(d.time)+'<div class="muted">'+d.items.map(function(x){
        return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div></div>"}).join("")))};}
}
function __fsc103843(__fsL103840){
if(__fsL103840.tab==="inv-multi"||__fsL103840.tab==="inv-multi-tpl"){
  if(__fsL103840.tab==="inv-multi-tpl")return {__r:1,v:(stk2TplHtml(__fsL103840.tab,"一对多加工模板","multiTpls","stk2-multi-apply"))};
  __fsL103840.pref=(window._stk2Pref&&window._stk2Pref.tab==="inv-multi"
   ?window._stk2Pref:null);
  return {__r:1,v:('<div class="card"><h3>一对多加工</h3>'
   +'<div class="mp-form"><label class="f"><span>主原料</span><select id="s2-main">'
   +stk2ItemOpts(__fsL103840.pref?__fsL103840.pref.main:"")+'</select></label>'
   +'<label class="f"><span>主原料数量</span><input id="s2-main-qty" type="number" step="0.1" value="'
   +(__fsL103840.pref?__fsL103840.pref.mainQty||1:1)+'"></label></div><b>产出</b>'
   +stk2RowsHtml(__fsL103840.pref?__fsL103840.pref.items:null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-multi-save">保存加工（扣主原料、加产出）</button></div></div>')};}
if(__fsL103840.tab==="inv-spot"){
  return {__r:1,v:('<div class="card"><h3>抽盘单</h3><b>抽盘原料与实盘数</b>'
   +stk2RowsHtml(null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-spot-save">保存抽盘（按实盘调整库存）</button></div></div>'
   +stk2ListHtml("抽盘记录",__fsL103840.z.docs.filter(function(d){
     return d.tab==="inv-spot"}).map(function(d){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+"</b> "
      +esc(d.time)+'<div class="muted">'+esc(d.note||"")+"</div></div></div>"}).join("")))};}
if(__fsL103840.tab==="inv-sup-check"){
  return {__r:1,v:('<div class="card"><h3>供应商验货单据</h3>'
   +'<label class="f"><span>供应商</span><select id="s2-extra">'
   +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
   +"</select></label><b>合格数量（合格入库）</b>"+stk2RowsHtml(null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-doc-save" data-v="inv-sup-check">验货合格入库</button></div></div>')};}
if(__fsL103840.tab==="inv-sale-import"){
  return {__r:1,v:('<div class="card"><h3>销售单据导入</h3>'
   +'<p class="muted">文件每行：原料名,数量,单价。导入后按销售出库扣减库存。</p>'
   +'<label class="btn teal">选择 Excel/CSV 文件<input type="file" id="stk2-sale-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
   +'<label class="f" style="margin-top:14px"><span>或粘贴销售明细</span>'
   +'<textarea id="s2-sale-text" rows="6" placeholder="草鱼,2,18&#10;五花肉,5,12"></textarea></label>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-sale-import">导入并扣减</button></div></div>')};}
if(__fsL103840.tab==="inv-pick"){
  __fsL103840.pend=(__fsL103840.z.reqs.filter(function(r){return r.status!=="已转采购"}));
  return {__r:1,v:(stk2ListHtml("分拣配送（待分拣申购 "+__fsL103840.pend.length+" 单）",
   __fsL103840.pend.map(function(r){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(r.no)+"</b> "
     +esc(r.dept||"")+'<div class="muted">'+r.items.map(function(x){
       return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
     +'<button class="btn pri" data-act="stk2-pick-done" data-id="'+r.id+'">分拣完成配送</button></div>'}).join(""),
   "暂无待分拣申购单")
   +stk2ListHtml("配送记录",__fsL103840.z.pick.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
      +esc(x.time)+'<div class="muted">'+esc(x.dept||"")+" 已配送</div></div></div>"}).join("")))};}
}
function __fsc103844(__fsL103840){
if(__fsL103840.tab==="inv-trace"){
  return {__r:1,v:('<div class="card"><h3>溯源承诺书</h3>'
   +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-tr-sup">'
   +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
   +'</select></label><label class="f"><span>原料</span><select id="s2-tr-item">'
   +stk2ItemOpts("")+'</select></label>'
   +'<label class="f"><span>承诺内容</span><input id="s2-tr-text" value="来源可溯、检疫合格、批次效期真实"></label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-trace-save">保存承诺书</button></div></div>'
   +stk2ListHtml("承诺书（扫码查看码）",__fsL103840.z.trace.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.item)+"</b> "
      +esc(x.supplier)+'<div class="muted">'+esc(x.text)+" · 查看码 "
      +esc(x.code)+"</div></div></div>"}).join("")))};}
if(__fsL103840.tab==="inv-qc"){
  return {__r:1,v:('<div class="card"><h3>质检抽检</h3>'
   +'<div class="mp-form"><label class="f"><span>原料</span><select id="s2-qc-item">'
   +stk2ItemOpts("")+'</select></label>'
   +'<label class="f"><span>抽检数量</span><input id="s2-qc-qty" type="number" step="0.1" value="1"></label>'
   +'<label class="f"><span>结果</span><select id="s2-qc-result"><option>合格</option><option>不合格退货</option><option>不合格报损</option></select></label>'
   +'<label class="f"><span>备注</span><input id="s2-qc-note"></label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-qc-save">保存抽检</button></div></div>'
   +stk2ListHtml("抽检记录",__fsL103840.z.qc.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.item)+"</b> "
      +esc(x.result)+'<div class="muted">'+esc(x.time)+" 抽检 "+x.qty+" "
      +esc(x.note||"")+"</div></div></div>"}).join("")))};}
return {__r:1,v:('<div class="card"><h3>'+esc(__fsL103840.tab)+'</h3><p class="muted">暂无内容</p></div>')};
}
function stk2Html(tab){var __fsL103840={__this:this,__args:arguments};__fsL103840.tab=tab;var __hs=[__fsc103841,__fsc103842,__fsc103843,__fsc103844];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103840);if(__o&&__o.__r)return __o.v}}
function __fsc103846(__fsL103845){
__fsL103845.z=(stk2Ensure());
if(__fsL103845.tab==="req-new"){
  __fsL103845.pref=(window._stk2Pref&&window._stk2Pref.tab==="req-new"
   ?window._stk2Pref:null);
  return {__r:1,v:('<div class="card"><h3>新增申购单</h3>'
   +'<div class="mp-form"><label class="f"><span>申购部门</span><select id="s2-req-dept">'
   +(S.stockDepts||[]).map(function(d){return "<option>"+esc(d)+"</option>"}).join("")
   +'</select></label><label class="f"><span>期望到货</span><input id="s2-req-date" type="date" value="'+daysAgo(-1)+'"></label>'
   +'<label class="f"><span>备注</span><input id="s2-req-note"></label></div>'
   +stk2RowsHtml(__fsL103845.pref?__fsL103845.pref.items:null)
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-req-save">保存申购单</button></div></div>')};}
if(__fsL103845.tab==="req-hist")return {__r:1,v:(stk2ListHtml("历史申购单（"+__fsL103845.z.reqs.length+"）",
  __fsL103845.z.reqs.map(function(r){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(r.no)+"</b> "
    +esc(r.dept||"")+" "+esc(r.status)+'<div class="muted">'+esc(r.time)
    +" 期望 "+esc(r.date||"")+" · "+r.items.map(function(x){
      return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
    +(r.status!=="已转采购"
      ?'<button class="btn pri" data-act="stk2-req-to-po" data-id="'+r.id+'">转采购</button>':"")
    +'<button class="mini red" data-act="stk2-req-del" data-id="'+r.id+'">删除</button></div>'}).join("")))};
if(__fsL103845.tab==="req-tpl")return {__r:1,v:(stk2TplHtml(__fsL103845.tab,"申购模板","reqTpls","stk2-req-apply"))};
if(__fsL103845.tab==="po-tpl")return {__r:1,v:(stk2TplHtml(__fsL103845.tab,"采购模板","poTpls","stk2-po-apply"))};
if(__fsL103845.tab==="po-new")return {__r:1,v:('<div class="card"><h3>新建采购</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-act="po-open">＋ 新建采购</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="req-hist">选择申购单</button>'
  +'<button class="btn big" data-act="stock-tab" data-v="po-tpl">选择模板</button></div>'
  +'<p class="muted">新建采购里可带入申购单、添加原料、套用模板、填到货日期。</p></div>'
  +stk2PurchaseHtml("po-hist"))};
}
function __fsc103847(__fsL103845){
if(__fsL103845.tab==="po-hist")return {__r:1,v:(stk2ListHtml("历史采购单（"+S.purchaseOrders.length+"）",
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
    +(p.payStatus==="已付"?"已付":"付款")+"</button></div>"}).join("")))};
}
function __fsc103848(__fsL103845){
if(__fsL103845.tab==="req-warn"||__fsL103845.tab==="po-forecast"){
  __fsL103845.low=(S.inventory.filter(function(i){
   return i.enabled!==false&&(i.qty||0)<=(i.warn||0)*2}));
  __fsL103845.title=(__fsL103845.tab==="req-warn"?"申购预警表":"预估订货");
  return {__r:1,v:('<div class="card"><h3>'+__fsL103845.title+"（"+__fsL103845.low.length+" 项）</h3>"
   +(__fsL103845.low.length?__fsL103845.low.map(function(i){
     var sug=Math.max(1,Math.ceil((i.warn||0)*2-(i.qty||0)));
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+"</b>"
      +'<div class="muted">库存 '+i.qty+esc(i.unit||"")+" 安全 "+(i.warn||0)
      +" 建议申购 "+sug+esc(i.unit||"")+" · "+esc(i.supplier||"")+"</div></div>"
      +'<button class="btn pri" data-act="stk2-warn-req" data-id="'+esc(i.id)+'">生成申购</button></div>'}).join("")
    :'<p class="muted">暂无预警原料</p>')
   +(__fsL103845.low.length?'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-warn-all">全部生成申购单</button></div>':"")
   +"</div>")};}
}
function __fsc103849(__fsL103845){
if(__fsL103845.tab==="po-bid")return {__r:1,v:('<div class="card"><h3>招投标</h3>'
  +'<div class="mp-form"><label class="f"><span>招标原料</span><select id="s2-bid-item">'
  +stk2ItemOpts("")+'</select></label>'
  +'<label class="f"><span>数量</span><input id="s2-bid-qty" type="number" step="0.1" value="10"></label>'
  +'<label class="f"><span>投标供应商</span><select id="s2-bid-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>投标价</span><input id="s2-bid-price" type="number" step="0.01"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-bid-save">保存投标</button></div></div>'
  +stk2ListHtml("投标记录（最低价可中标定价）",__fsL103845.z.bids.map(function(b){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(b.item)+"</b> "
     +esc(b.supplier)+'<div class="muted">'+esc(b.time)+" 数量 "+b.qty
     +" 投标价 "+money(b.price)+" "+esc(b.status||"")+"</div></div>"
     +'<button class="btn pri" data-act="stk2-bid-award" data-id="'+b.id+'">中标定价</button></div>'}).join("")))};
if(__fsL103845.tab==="po-contract")return {__r:1,v:('<div class="card"><h3>合同管理</h3>'
  +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-ct-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>合同名</span><input id="s2-ct-name"></label>'
  +'<label class="f"><span>开始</span><input id="s2-ct-start" type="date" value="'+localToday()+'"></label>'
  +'<label class="f"><span>结束</span><input id="s2-ct-end" type="date"></label>'
  +'<label class="f"><span>金额</span><input id="s2-ct-amt" type="number" step="0.01"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-contract-save">保存合同</button></div></div>'
  +stk2ListHtml("合同（"+__fsL103845.z.contracts.length+"）",__fsL103845.z.contracts.map(function(c){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(c.name)+"</b> "
     +esc(c.supplier)+'<div class="muted">'+esc(c.start)+" 至 "+esc(c.end)
     +" · "+money(c.amount||0)+"</div></div>"
     +'<button class="mini red" data-act="stk2-contract-del" data-id="'+c.id+'">删除</button></div>'}).join("")))};
return {__r:1,v:("")};
}
function stk2PurchaseHtml(tab){var __fsL103845={__this:this,__args:arguments};__fsL103845.tab=tab;var __hs=[__fsc103846,__fsc103847,__fsc103848,__fsc103849];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103845);if(__o&&__o.__r)return __o.v}}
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
function __fsc103851(__fsL103850){
__fsL103850.inA=(S.stockLedger.filter(function(x){return /入库/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0));
__fsL103850.outA=(S.stockLedger.filter(function(x){return /出库|领料|扣减/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0));
}
function __fsc103852(__fsL103850){
return {__r:1,v:('<div class="card"><h3>'
   +(__fsL103850.tab==="acct-close"?"月结":__fsL103850.tab==="acct-reopen"?"反月结":"会计期核算")+'</h3>'
   +'<div class="mp-row"><div class="mp-main"><b>当前会计期 '+esc(__fsL103850.per.name||"")+"</b>"
   +'<div class="muted">'+esc(__fsL103850.per.start||"")+" 至 "+esc(__fsL103850.per.end||"")+" · "
   +(__fsL103850.per.closed?"已结账锁定":"未结账")+"</div></div></div>"
   +'<div class="mp-row"><div class="mp-main">入库金额</div><b>'+money(__fsL103850.inA)+"</b></div>"
   +'<div class="mp-row"><div class="mp-main">出库金额</div><b>'+money(__fsL103850.outA)+"</b></div>"
   +'<div class="row" style="margin-top:14px;gap:8px">'
   +(__fsL103850.per.closed
     ?'<button class="btn pri big" data-act="stk-period-reopen">反月结</button>'
     :'<button class="btn pri big" data-act="stk-period-close">月结</button>')
   +'<button class="btn big" data-act="stock-tab" data-v="set">会计期设置</button></div></div>'
   +stk2ListHtml("月结记录",(S.stockCloses||[]).map(function(c){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(c.period||c.month||"")+"</b>"
      +'<div class="muted">入库 '+money(c.inAmt||0)+" 出库 "+money(c.outAmt||0)
      +" 期末 "+money(c.endVal||0)+"</div></div></div>"}).join("")))};
}
function __fsc103854(__fsL103850){
__fsL103850.z=(stk2Ensure());__fsL103850.per=(S.stockPeriod||{});
if(__fsL103850.tab==="acct-period"||__fsL103850.tab==="acct-close"||__fsL103850.tab==="acct-reopen"){var __fso103853=__fsc103851(__fsL103850);if(!__fso103853)__fso103853=__fsc103852(__fsL103850);if(__fso103853&&(__fso103853.__r||__fso103853.__b||__fso103853.__c))return __fso103853;}
}
function __fsc103855(__fsL103850){
if(__fsL103850.tab==="acct-opening"||__fsL103850.tab==="acct-count-price"){
  __fsL103850.isOpen=(__fsL103850.tab==="acct-opening");
  return {__r:1,v:('<div class="card"><h3>'+(__fsL103850.isOpen?"期初台账调整表":"盘点单价调整")+'</h3>'
   +S.inventory.map(function(i){
     return '<div class="row" style="margin-top:8px;gap:8px"><b style="min-width:140px">'
      +esc(i.name)+"</b>"
      +(__fsL103850.isOpen?'<span>期初数量</span><input class="s2-open-qty" data-id="'+i.id
        +'" type="number" step="0.1" value="'+(i.qty||0)+'" style="width:110px">':"")
      +'<span>单价</span><input class="s2-open-price" data-id="'+i.id
      +'" type="number" step="0.01" value="'+(i.cost||0)+'" style="width:110px">'
      +"<span>"+esc(i.unit||"")+"</span></div>"}).join("")
   +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-acct-save" data-v="'+__fsL103850.tab+'">保存调整</button></div></div>')};}
if(__fsL103850.tab==="acct-invoice")return {__r:1,v:('<div class="card"><h3>发票管理</h3>'
  +'<div class="mp-form"><label class="f"><span>供应商</span><select id="s2-inv-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>发票号</span><input id="s2-inv-no"></label>'
  +'<label class="f"><span>金额</span><input id="s2-inv-amt" type="number" step="0.01"></label>'
  +'<label class="f"><span>日期</span><input id="s2-inv-date" type="date" value="'+localToday()+'"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-invoice-save">保存发票</button></div></div>'
  +stk2ListHtml("发票（"+__fsL103850.z.invoices.length+"）",__fsL103850.z.invoices.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
     +esc(x.supplier)+'<div class="muted">'+esc(x.date)+" "+money(x.amount)
     +"</div></div><button class=\"mini red\" data-act=\"stk2-invoice-del\" data-id=\""
     +x.id+'">删除</button></div>'}).join("")))};
if(__fsL103850.tab==="acct-aging"){
  __fsL103850.buckets=({"0-30天":0,"31-60天":0,"61-90天":0,"90天以上":0});
  __fsL103850.rows=(S.purchaseOrders.filter(function(p){
   return p.payStatus!=="已付"&&(p.status==="已到货"||p.status==="部分到货")})
   .map(function(p){
    var days=Math.max(0,Math.round((new Date(localToday())
     -new Date(String(p.createdAt||localToday()).slice(0,10)))/86400000));
    var amt=typeof poReceivedAmount==="function"?poReceivedAmount(p):0;
    var bk=days<=30?"0-30天":days<=60?"31-60天":days<=90?"61-90天":"90天以上";
    __fsL103850.buckets[bk]+=amt;
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(p.no||p.id)+"</b> "
     +esc(p.supplier||"")+'<div class="muted">账龄 '+days+" 天 · "+bk
     +"</div></div><b>"+money(amt)+"</b></div>"}));
  return {__r:1,v:(stk2ListHtml("账龄分析",Object.keys(__fsL103850.buckets).map(function(k){
    return '<div class="mp-row"><div class="mp-main"><b>'+k+"</b></div><b>"
     +money(__fsL103850.buckets[k])+"</b></div>"}).join("")+__fsL103850.rows.join(""),
   "暂无未付采购单"))};}
return {__r:1,v:("")};
}
function stk2AcctHtml(tab){var __fsL103850={__this:this,__args:arguments};__fsL103850.tab=tab;var __hs=[__fsc103854,__fsc103855];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103850);if(__o&&__o.__r)return __o.v}}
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
function __fsc103859(__fsL103856){
__fsL103856.inv=(invByName(__fsL103856.x.name));
if(!__fsL103856.inv)return {__r:1,v:undefined};
__fsL103856.amt=(__fsL103856.__up.cfg.dir*__fsL103856.x.qty*__fsL103856.x.price);
}
function __fsc103860(__fsL103856){
if(__fsL103856.__up.cfg.dir>0)invAdd(__fsL103856.inv,__fsL103856.x.qty,__fsL103856.x.price>0?__fsL103856.x.price:(__fsL103856.inv.cost||0),__fsL103856.inv.expire);
  else if(__fsL103856.__up.cfg.dir<0)__fsL103856.amt=-invConsume(__fsL103856.inv,__fsL103856.x.qty);
  else if(__fsL103856.__up.tab==="inv-move"&&__fsL103856.__up.extra){
   __fsL103856.fromWh=(__fsL103856.inv.warehouse||"后厨仓");__fsL103856.mvAlloc=([]);__fsL103856.mvAmt=(null);__fsL103856.mvFrom=("");
   if(__fsL103856.fromWh!==__fsL103856.__up.extra){
    __fsL103856.mvAmt=invMoveWh(__fsL103856.inv,__fsL103856.fromWh,__fsL103856.__up.extra,__fsL103856.x.qty,{alloc:__fsL103856.mvAlloc});
    if(__fsL103856.mvAmt!=null)__fsL103856.mvFrom=__fsL103856.fromWh;
    else{__fsL103856.whs=(S.warehouses.filter(function(w){
      return w!==__fsL103856.__up.extra&&invWhQty(__fsL103856.inv,w)>=__fsL103856.x.qty}));
     if(__fsL103856.whs.length){__fsL103856.mvAlloc=[];
      __fsL103856.mvAmt=invMoveWh(__fsL103856.inv,__fsL103856.whs[0],__fsL103856.__up.extra,__fsL103856.x.qty,{alloc:__fsL103856.mvAlloc});
      if(__fsL103856.mvAmt!=null)__fsL103856.mvFrom=__fsL103856.whs[0]}}}
   if(__fsL103856.mvAmt!=null){__fsL103856.x.batchAlloc=__fsL103856.mvAlloc;__fsL103856.x.fromWh=__fsL103856.mvFrom;
    __fsL103856.x.toWh=__fsL103856.__up.extra;__fsL103856.amt=__fsL103856.mvAmt}
   __fsL103856.inv.warehouse=__fsL103856.__up.extra}
}
function __fsc103861(__fsL103856){
stockLedgerAdd(__fsL103856.__up.cfg.name,__fsL103856.inv,__fsL103856.__up.cfg.dir*__fsL103856.x.qty,
   (__fsL103856.__up.extra?__fsL103856.__up.extra+" ":"")+(__fsL103856.__up.note||""),Math.round(__fsL103856.amt*100)/100,
   {no:__fsL103856.__up.doc.no,docId:__fsL103856.__up.doc.id,batchAlloc:__fsL103856.x.batchAlloc})
}
function __fsd103858(Lup,__this,__args,x){var __fsL103856={__up:Lup,__this:__this,__args:__args};__fsL103856.x=x;var __hs=[__fsc103859,__fsc103860,__fsc103861];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103856);if(__o&&__o.__r)return __o.v}}
function __fsp103857(__fsL103856){return (function (x){return __fsd103858(__fsL103856,this,arguments,x)})}
function __fsc103862(__fsL103856){
__fsL103856.cfg=(STK2_DOCS[__fsL103856.tab]||{name:__fsL103856.tab,dir:1});
__fsL103856.total=(__fsL103856.items.reduce(function(a,x){return a+x.qty*x.price},0));
if(__fsL103856.tax)__fsL103856.total=__fsL103856.total*(1-__fsL103856.tax/100);
__fsL103856.doc=({id:uid("sd"),tab:__fsL103856.tab,name:__fsL103856.cfg.name,
  no:"KC"+localToday().replace(/-/g,"")+String(stk2Ensure().docs.length+1).padStart(3,"0"),
  time:localToday()+" "+nowT(),extra:__fsL103856.extra||"",note:__fsL103856.note||"",
  items:__fsL103856.items,total:Math.round(__fsL103856.total*100)/100,dir:__fsL103856.cfg.dir});
void((__fsL103856.items).forEach(__fsp103857(__fsL103856)));
stk2Ensure().docs.unshift(__fsL103856.doc);
return {__r:1,v:(__fsL103856.doc)};
}
function stk2ApplyDoc(tab,items,extra,note,tax){var __fsL103856={__this:this,__args:arguments};__fsL103856.tab=tab;__fsL103856.items=items;__fsL103856.extra=extra;__fsL103856.note=note;__fsL103856.tax=tax;var __hs=[__fsc103862];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103856);if(__o&&__o.__r)return __o.v}}
function stockLockedBlock(){
 if(typeof stockPeriodLocked==="function"&&stockPeriodLocked(localToday())){
  toast("会计期已结账锁定，不能改单据；先反月结");return true}
 return false}
function __fsc103864(__fsL103863){
__fsL103863.val=function val(sel){var e=$(sel);return e?e.value.trim():""};
__fsL103863.num=function num(sel){return parseFloat(__fsL103863.val(sel))||0};
}
function __fsc103865(__fsL103863){
__fsL103863.d=(__fsL103863.z.docs.filter(function(x){return x.id===__fsL103863.id})[0]);
if(!__fsL103863.d)return {__r:1,v:undefined};
__fsL103863._mvBad=(__fsL103863.d.items.some(function(x){
   if(__fsL103863.d.dir!==0||!x.batchAlloc||!x.fromWh)return false;
   var inv0=invByName(x.name);
   return !inv0||invUndoMoveWh(inv0,x.batchAlloc,
    x.toWh||__fsL103863.d.extra,x.fromWh,{checkOnly:true})==null}));
if(__fsL103863._mvBad){toast("移入批次已被用掉，这张移库单删不了");return {__r:1,v:undefined};}
}
function __fsc103866(__fsL103863){
__fsL103863.d.items.forEach(function(x){var inv=invByName(x.name);if(!inv)return;
   if(__fsL103863.d.dir>0)invConsume(inv,x.qty);
   else if(__fsL103863.d.dir<0)invAdd(inv,x.qty,x.price>0?x.price:(inv.cost||0),inv.expire);
   else if(x.batchAlloc&&x.fromWh)
    invUndoMoveWh(inv,x.batchAlloc,x.toWh||__fsL103863.d.extra,x.fromWh);
   stockLedgerAdd(__fsL103863.d.name+"删除回滚",inv,-__fsL103863.d.dir*x.qty,__fsL103863.d.no,
    -__fsL103863.d.dir*x.qty*x.price,{no:__fsL103863.d.no,docId:__fsL103863.d.id})});
__fsL103863.z.docs=__fsL103863.z.docs.filter(function(x){return x.id!==__fsL103863.id});
__fsL103863.z.deletedDocs.unshift({no:__fsL103863.d.no,name:__fsL103863.d.name,time:localToday()+" "+nowT(),
   total:__fsL103863.d.total,by:loginPersonName()||""});
save();
render();
toast("已删除回滚 "+__fsL103863.d.no);
return {__r:1,v:undefined};
}
function __fsc103868(__fsL103863){
__fsL103863.low=(S.inventory.filter(function(i){
   return i.enabled!==false&&(i.qty||0)<=(i.warn||0)*2
    &&(__fsL103863.act==="stk2-warn-all"||i.id===__fsL103863.id)}));
__fsL103863.items4=(__fsL103863.low.map(function(i){
   return {name:i.name,qty:Math.max(1,Math.ceil((i.warn||0)*2-(i.qty||0))),
    unit:i.unit,price:i.cost||0}}));
if(!__fsL103863.items4.length){toast("暂无预警原料");return {__r:1,v:undefined};}
__fsL103863.z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(__fsL103863.z.reqs.length+1).padStart(3,"0"),
   dept:(S.stockDepts||[])[0]||"",date:daysAgo(-1),note:"申购预警生成",
   items:__fsL103863.items4,status:"待采购",time:localToday()+" "+nowT()});
save();
stockTab="req-hist";
render();
toast("已生成申购单 "+__fsL103863.items4.length+" 项");
return {__r:1,v:undefined};
}
function __fsc103870(__fsL103863){
ensureStockCfg();
__fsL103863.z=(stk2Ensure());
__fsL103863.v=(__fsL103863.el.getAttribute("data-v")||"");
if(["stk2-doc-save","stk2-doc-del","stk2-multi-save","stk2-spot-save",
  "stk2-sale-import","stk2-qc-save","stk2-acct-save"].indexOf(__fsL103863.act)>=0
  &&stockLockedBlock())return {__r:1,v:undefined};
if(__fsL103863.act==="stk2-row-add"){
  __fsL103863.rows=(__fsL103863.el.closest(".card").querySelector(".stk2-rows"));
  __fsL103863.rows.insertAdjacentHTML("beforeend",stk2RowHtml({}));return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-row-del"){__fsL103863.el.closest(".stk2-row").remove();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-doc-save"){
  __fsL103863.items=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.items.length){toast("填原料和数量");return {__r:1,v:undefined};}
  __fsL103863.doc=(stk2ApplyDoc(__fsL103863.v,__fsL103863.items,__fsL103863.val("#s2-extra"),__fsL103863.val("#s2-note"),__fsL103863.num("#s2-tax")));
  window._stk2Pref=null;save();render();
  toast(__fsL103863.doc.name+"已过账 "+__fsL103863.doc.no+" "+money(__fsL103863.doc.total));return {__r:1,v:undefined};}
}
function __fsc103871(__fsL103863){
if(__fsL103863.act==="stk2-doc-del"){var __fso103867=__fsc103865(__fsL103863);if(!__fso103867)__fso103867=__fsc103866(__fsL103863);if(__fso103867&&(__fso103867.__r||__fso103867.__b||__fso103867.__c))return __fso103867;}
if(__fsL103863.act==="stk2-req-save"){
  __fsL103863.items2=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.items2.length){toast("填申购原料和数量");return {__r:1,v:undefined};}
  __fsL103863.z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(__fsL103863.z.reqs.length+1).padStart(3,"0"),
   dept:__fsL103863.val("#s2-req-dept"),date:__fsL103863.val("#s2-req-date"),
   note:__fsL103863.val("#s2-req-note"),items:__fsL103863.items2,status:"待采购",
   time:localToday()+" "+nowT()});
  window._stk2Pref=null;save();stockTab="req-hist";render();
  toast("申购单已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-req-del"){__fsL103863.z.reqs=__fsL103863.z.reqs.filter(function(x){return x.id!==__fsL103863.id});
  save();render();toast("申购单已删除");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-req-to-po"){
  __fsL103863.r=(__fsL103863.z.reqs.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.r)return {__r:1,v:undefined};
  poModal({items:__fsL103863.r.items,reqId:__fsL103863.r.id,arrive:__fsL103863.r.date});return {__r:1,v:undefined};}
}
function __fsc103872(__fsL103863){
if(__fsL103863.act==="stk2-po-req"){
  __fsL103863.rid=(__fsL103863.val("#po-req-pick"));
  __fsL103863.r2=(__fsL103863.z.reqs.filter(function(x){return x.id===__fsL103863.rid})[0]);
  if(!__fsL103863.r2){toast("先选择申购单");return {__r:1,v:undefined};}
  closeModal();poModal({items:__fsL103863.r2.items,reqId:__fsL103863.r2.id,arrive:__fsL103863.r2.date});return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-po-tpl"){
  __fsL103863.t=(__fsL103863.z.poTpls.filter(function(x){return x.id===__fsL103863.val("#po-tpl-pick")})[0]);
  if(!__fsL103863.t){toast("先选择模板");return {__r:1,v:undefined};}
  closeModal();poModal({items:__fsL103863.t.items});return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-tpl-save"){
  __fsL103863.name=(__fsL103863.val("#s2-tpl-name"));if(!__fsL103863.name){toast("填模板名");return {__r:1,v:undefined};}
  __fsL103863.items3=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.items3.length){toast("填模板原料");return {__r:1,v:undefined};}
  if(!__fsL103863.z[__fsL103863.v])__fsL103863.z[__fsL103863.v]=[];
  __fsL103863.z[__fsL103863.v].unshift({id:uid("tp"),name:__fsL103863.name,items:__fsL103863.items3});
  save();render();toast("模板已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-tpl-del"){__fsL103863.z[__fsL103863.v]=__fsL103863.z[__fsL103863.v].filter(function(x){return x.id!==__fsL103863.id});
  save();render();toast("模板已删除");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-req-apply"){
  __fsL103863.t2=(__fsL103863.z.reqTpls.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.t2)return {__r:1,v:undefined};
  window._stk2Pref={tab:"req-new",items:__fsL103863.t2.items};
  stockTab="req-new";render();toast("已套用申购模板 "+__fsL103863.t2.name);return {__r:1,v:undefined};}
}
function __fsc103873(__fsL103863){
if(__fsL103863.act==="stk2-po-apply"){
  __fsL103863.t3=(__fsL103863.z.poTpls.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.t3)return {__r:1,v:undefined};
  poModal({items:__fsL103863.t3.items});return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-price-apply"){
  __fsL103863.t4=(__fsL103863.z.priceTpls.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.t4)return {__r:1,v:undefined};
  __fsL103863.t4.items.forEach(function(x){var inv=invByName(x.name);
   if(inv&&x.price>0){inv.cost=x.price;
    __fsL103863.z.prices.unshift({id:uid("pr"),item:x.name,supplier:inv.supplier||"",
     price:x.price,kind:"定价",date:localToday()})}});
  save();stockTab="price-cur";render();toast("定价模板已套用");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-multi-apply"){
  __fsL103863.t5=((__fsL103863.z.multiTpls||[]).filter(function(x){return x.id===__fsL103863.id})[0]);
  if(!__fsL103863.t5)return {__r:1,v:undefined};
  window._stk2Pref={tab:"inv-multi",items:__fsL103863.t5.items,
   main:__fsL103863.t5.items[0]?__fsL103863.t5.items[0].name:"",mainQty:1};
  stockTab="inv-multi";render();toast("已套用一对多加工模板");return {__r:1,v:undefined};}
}
function __fsc103874(__fsL103863){
if(__fsL103863.act==="stk2-warn-req"||__fsL103863.act==="stk2-warn-all"){var __fso103869=__fsc103868(__fsL103863);if(__fso103869&&(__fso103869.__r||__fso103869.__b||__fso103869.__c))return __fso103869;}
if(__fsL103863.act==="stk2-bid-save"){
  if(!__fsL103863.num("#s2-bid-price")){toast("填投标价");return {__r:1,v:undefined};}
  __fsL103863.z.bids.unshift({id:uid("bd"),item:__fsL103863.val("#s2-bid-item"),
   qty:__fsL103863.num("#s2-bid-qty"),supplier:__fsL103863.val("#s2-bid-sup"),
   price:__fsL103863.num("#s2-bid-price"),status:"投标中",time:localToday()});
  save();render();toast("投标已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-bid-award"){
  __fsL103863.b=(__fsL103863.z.bids.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.b)return {__r:1,v:undefined};
  __fsL103863.b.status="已中标";__fsL103863.inv2=(invByName(__fsL103863.b.item));
  if(__fsL103863.inv2){__fsL103863.inv2.cost=__fsL103863.b.price;__fsL103863.inv2.supplier=__fsL103863.b.supplier}
  __fsL103863.z.prices.unshift({id:uid("pr"),item:__fsL103863.b.item,supplier:__fsL103863.b.supplier,
   price:__fsL103863.b.price,kind:"定价",date:localToday()});
  save();render();toast("已中标定价 "+__fsL103863.b.item+" "+money(__fsL103863.b.price));return {__r:1,v:undefined};}
}
function __fsc103875(__fsL103863){
if(__fsL103863.act==="stk2-contract-save"){
  if(!__fsL103863.val("#s2-ct-name")){toast("填合同名");return {__r:1,v:undefined};}
  __fsL103863.z.contracts.unshift({id:uid("ct"),supplier:__fsL103863.val("#s2-ct-sup"),
   name:__fsL103863.val("#s2-ct-name"),start:__fsL103863.val("#s2-ct-start"),
   end:__fsL103863.val("#s2-ct-end"),amount:__fsL103863.num("#s2-ct-amt")});
  save();render();toast("合同已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-contract-del"){
  __fsL103863.z.contracts=__fsL103863.z.contracts.filter(function(x){return x.id!==__fsL103863.id});
  save();render();toast("合同已删除");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-price-save"){
  if(!__fsL103863.num("#s2-pr-price")){toast("填价格");return {__r:1,v:undefined};}
  __fsL103863.rec=({id:uid("pr"),item:__fsL103863.val("#s2-pr-item"),
   supplier:__fsL103863.val("#s2-pr-sup"),price:__fsL103863.num("#s2-pr-price"),kind:__fsL103863.v,
   date:__fsL103863.val("#s2-pr-date")||localToday()});
  __fsL103863.z.prices.unshift(__fsL103863.rec);
  if(__fsL103863.v==="定价"){__fsL103863.inv3=(invByName(__fsL103863.rec.item));
   if(__fsL103863.inv3){__fsL103863.inv3.cost=__fsL103863.rec.price;__fsL103863.inv3.supplier=__fsL103863.rec.supplier}}
  save();render();toast(__fsL103863.v+"已保存 "+__fsL103863.rec.item+" "+money(__fsL103863.rec.price));return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-quote-adopt"){
  __fsL103863.q=(__fsL103863.z.prices.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.q)return {__r:1,v:undefined};
  __fsL103863.q.kind="定价";__fsL103863.inv4=(invByName(__fsL103863.q.item));
  if(__fsL103863.inv4){__fsL103863.inv4.cost=__fsL103863.q.price;__fsL103863.inv4.supplier=__fsL103863.q.supplier}
  save();render();toast("已采用报价定价");return {__r:1,v:undefined};}
}
function __fsc103876(__fsL103863){
if(__fsL103863.act==="stk2-price-cur-save"){
  $$(".s2-cur-price").forEach(function(inp){
   var inv5=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   var p=parseFloat(inp.value)||0;
   if(inv5&&p!==inv5.cost){inv5.cost=p;
    __fsL103863.z.prices.unshift({id:uid("pr"),item:inv5.name,
     supplier:inv5.supplier||"",price:p,kind:"定价",date:localToday()})}});
  save();render();toast("当前价格已保存");return {__r:1,v:undefined};}
}
function __fsc103877(__fsL103863){
if(__fsL103863.act==="stk2-acct-save"){
  $$(".s2-open-price").forEach(function(inp){
   var inv6=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(inv6)inv6.cost=parseFloat(inp.value)||0});
  if(__fsL103863.v==="acct-opening")$$(".s2-open-qty").forEach(function(inp){
   var inv7=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(!inv7)return;var nq=parseFloat(inp.value)||0;
   if(nq!==inv7.qty){var diff=nq-inv7.qty;
    if(diff>0)invAdd(inv7,diff,inv7.cost||0,inv7.expire);
    else invConsume(inv7,-diff);
    stockLedgerAdd("期初台账调整",inv7,diff,"期初台账调整表",
     diff*(inv7.cost||0))}});
  save();render();toast("调整已保存");return {__r:1,v:undefined};}
}
function __fsc103878(__fsL103863){
if(__fsL103863.act==="stk2-invoice-save"){
  if(!__fsL103863.val("#s2-inv-no")){toast("填发票号");return {__r:1,v:undefined};}
  __fsL103863.z.invoices.unshift({id:uid("iv"),supplier:__fsL103863.val("#s2-inv-sup"),
   no:__fsL103863.val("#s2-inv-no"),amount:__fsL103863.num("#s2-inv-amt"),
   date:__fsL103863.val("#s2-inv-date")||localToday()});
  save();render();toast("发票已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-invoice-del"){
  __fsL103863.z.invoices=__fsL103863.z.invoices.filter(function(x){return x.id!==__fsL103863.id});
  save();render();toast("发票已删除");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-auto-save"){
  S.stockRules.autoDeduct=$("#s2-auto").checked;
  save();render();toast("销售自动出库设置已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-multi-save"){
  __fsL103863.main=(invByName(__fsL103863.val("#s2-main")));__fsL103863.mq=(__fsL103863.num("#s2-main-qty"));
  __fsL103863.outs=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.main||!__fsL103863.mq||!__fsL103863.outs.length){toast("填主原料、数量和产出");return {__r:1,v:undefined};}
  __fsL103863.mainAmt=(invConsume(__fsL103863.main,__fsL103863.mq));
  stockLedgerAdd("一对多加工出库",__fsL103863.main,-__fsL103863.mq,"一对多加工",-__fsL103863.mainAmt);
  __fsL103863.outs.forEach(function(x){var inv8=invByName(x.name);if(!inv8)return;
   invAdd(inv8,x.qty,x.price>0?x.price:(inv8.cost||0),inv8.expire);
   stockLedgerAdd("一对多加工入库",inv8,x.qty,"一对多加工",
    x.qty*x.price)});
  __fsL103863.z.docs.unshift({id:uid("sd"),tab:"inv-multi",name:"一对多加工",
   no:"JG"+localToday().replace(/-/g,"")+String(__fsL103863.z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:__fsL103863.main.name,note:"主原料 "+__fsL103863.mq,
   items:__fsL103863.outs,total:__fsL103863.outs.reduce(function(a,x){return a+x.qty*x.price},0),dir:1});
  window._stk2Pref=null;save();render();toast("一对多加工已过账");return {__r:1,v:undefined};}
}
function __fsc103879(__fsL103863){
if(__fsL103863.act==="stk2-spot-save"){
  __fsL103863.items5=(stk2ReadRows(__fsL103863.el.closest(".card")));
  if(!__fsL103863.items5.length){toast("填抽盘原料和实盘数");return {__r:1,v:undefined};}
  __fsL103863.notes=([]);
  __fsL103863.items5.forEach(function(x){var inv9=invByName(x.name);if(!inv9)return;
   var diff=Math.round((x.qty-(inv9.qty||0))*100)/100;
   if(diff>0)invAdd(inv9,diff,inv9.cost||0,inv9.expire);
   else if(diff<0)invConsume(inv9,-diff);
   __fsL103863.notes.push(x.name+" 实盘"+x.qty+" 差"+diff);
   stockLedgerAdd("抽盘调整",inv9,diff,"抽盘单",diff*(inv9.cost||0))});
  __fsL103863.z.docs.unshift({id:uid("sd"),tab:"inv-spot",name:"抽盘单",
   no:"CP"+localToday().replace(/-/g,"")+String(__fsL103863.z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:"",note:__fsL103863.notes.join("、"),
   items:__fsL103863.items5,total:0,dir:0});
  save();render();toast("抽盘已保存，库存已调整");return {__r:1,v:undefined};}
}
function __fsc103880(__fsL103863){
if(__fsL103863.act==="stk2-sale-import"){
  __fsL103863.lines=(__fsL103863.val("#s2-sale-text").split(/\n/).map(function(l){
   return l.split(/[,，\t]/)}).filter(function(c){return c.length>=2}));
  __fsL103863.items6=([]);
  __fsL103863.lines.forEach(function(c){var inv10=invByName((c[0]||"").trim());
   var q=parseFloat(c[1])||0;
   if(inv10&&q>0)__fsL103863.items6.push({name:inv10.name,qty:q,unit:inv10.unit,
    price:parseFloat(c[2])||inv10.cost||0})});
  if(!__fsL103863.items6.length){toast("没有可导入的销售明细（原料名要和库存一致）");return {__r:1,v:undefined};}
  __fsL103863.doc2=(stk2ApplyDoc("inv-sale-out",__fsL103863.items6,"","销售单据导入",0));
  save();render();toast("销售单据已导入扣减 "+__fsL103863.items6.length+" 项 "+__fsL103863.doc2.no);return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-pick-done"){
  __fsL103863.r3=(__fsL103863.z.reqs.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.r3)return {__r:1,v:undefined};
  __fsL103863.r3.status="已分拣配送";
  __fsL103863.z.pick.unshift({no:__fsL103863.r3.no,dept:__fsL103863.r3.dept,time:localToday()+" "+nowT()});
  save();render();toast("分拣完成，已配送 "+__fsL103863.r3.no);return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-trace-save"){
  __fsL103863.z.trace.unshift({id:uid("tr"),supplier:__fsL103863.val("#s2-tr-sup"),
   item:__fsL103863.val("#s2-tr-item"),text:__fsL103863.val("#s2-tr-text"),
   code:"TRACE-"+uid("").slice(0,8).toUpperCase(),time:localToday()});
  save();render();toast("溯源承诺书已保存");return {__r:1,v:undefined};}
}
function __fsc103881(__fsL103863){
if(__fsL103863.act==="stk2-qc-save"){
  __fsL103863.inv11=(invByName(__fsL103863.val("#s2-qc-item")));__fsL103863.qq=(__fsL103863.num("#s2-qc-qty"));
  __fsL103863.res=(__fsL103863.val("#s2-qc-result"));
  if(__fsL103863.inv11&&__fsL103863.res!=="合格"&&__fsL103863.qq>0){
   __fsL103863.qcAmt=(invConsume(__fsL103863.inv11,__fsL103863.qq));
   stockLedgerAdd(__fsL103863.res,__fsL103863.inv11,-__fsL103863.qq,__fsL103863.val("#s2-qc-note"),-__fsL103863.qcAmt)}
  __fsL103863.z.qc.unshift({id:uid("qc"),item:__fsL103863.val("#s2-qc-item"),qty:__fsL103863.qq,
   result:__fsL103863.res,note:__fsL103863.val("#s2-qc-note"),time:localToday()+" "+nowT()});
  save();render();toast("质检抽检已保存："+__fsL103863.res);return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-set-save"){
  __fsL103863.z.expSet={approver:__fsL103863.val("#s2-exp-approver"),limit:__fsL103863.num("#s2-exp-limit")};
  save();render();toast("报销设置已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-type-add"){
  if(!__fsL103863.val("#s2-exp-type-new")){toast("填费用类型");return {__r:1,v:undefined};}
  __fsL103863.z.expTypes.push(__fsL103863.val("#s2-exp-type-new"));save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-type-save"){
  __fsL103863.inp=(document.querySelector('.s2-exp-type[data-i="'+__fsL103863.id+'"]'));
  if(__fsL103863.inp&&__fsL103863.inp.value.trim())__fsL103863.z.expTypes[+__fsL103863.id]=__fsL103863.inp.value.trim();
  save();render();toast("费用类型已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-type-del"){__fsL103863.z.expTypes.splice(+__fsL103863.id,1);
  save();render();return {__r:1,v:undefined};}
}
function __fsc103882(__fsL103863){
if(__fsL103863.act==="stk2-exp-save"){
  if(!__fsL103863.num("#s2-exp-amt")){toast("填报销金额");return {__r:1,v:undefined};}
  if(__fsL103863.z.expSet.limit>0&&__fsL103863.num("#s2-exp-amt")>__fsL103863.z.expSet.limit){
   toast("超过单笔限额 "+money(__fsL103863.z.expSet.limit));return {__r:1,v:undefined};}
  __fsL103863.z.expenses.unshift({id:uid("ex"),
   no:"BX"+localToday().replace(/-/g,"")+String(__fsL103863.z.expenses.length+1).padStart(3,"0"),
   who:__fsL103863.val("#s2-exp-who"),kind:__fsL103863.val("#s2-exp-kind"),
   amount:__fsL103863.num("#s2-exp-amt"),note:__fsL103863.val("#s2-exp-note"),
   status:"待审核",time:localToday()+" "+nowT()});
  save();render();toast("报销单已提交待审核");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-exp-approve"||__fsL103863.act==="stk2-exp-reject"){
  __fsL103863.e2=(__fsL103863.z.expenses.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.e2)return {__r:1,v:undefined};
  if(__fsL103863.act==="stk2-exp-approve"){
   if(__fsL103863.z.petty<__fsL103863.e2.amount){toast("备用金不足，先充值");return {__r:1,v:undefined};}
   __fsL103863.z.petty=Math.round((__fsL103863.z.petty-__fsL103863.e2.amount)*100)/100;
   __fsL103863.z.pettyLog.unshift({time:localToday()+" "+nowT(),
    note:"报销 "+__fsL103863.e2.no,amount:-__fsL103863.e2.amount});
   __fsL103863.e2.status="已审核已付"}
  else __fsL103863.e2.status="已退回";
  save();render();toast("报销单 "+__fsL103863.e2.status);return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-petty-save"){
  if(!__fsL103863.num("#s2-petty-amt")){toast("填充值金额");return {__r:1,v:undefined};}
  __fsL103863.z.petty=Math.round((__fsL103863.z.petty+__fsL103863.num("#s2-petty-amt"))*100)/100;
  __fsL103863.z.pettyLog.unshift({time:localToday()+" "+nowT(),note:"备用金充值",
   amount:__fsL103863.num("#s2-petty-amt")});
  save();render();toast("备用金已充值，余额 "+money(__fsL103863.z.petty));return {__r:1,v:undefined};}
}
function __fsc103883(__fsL103863){
if(__fsL103863.act==="stk2-exp-export"){
  __fsL103863.rows=([["报销单号","报销人","费用类型","金额","状态","时间","事由"]]
   .concat(__fsL103863.z.expenses.map(function(x){
    return [x.no,x.who,x.kind,x.amount,x.status,x.time,x.note||""]})));
  impDownloadXlsx(__fsL103863.rows,"报销明细表.xlsx");toast("报销明细已导出");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-store-save"){
  if(!__fsL103863.val("#s2-mall-name")){toast("填商城门店名");return {__r:1,v:undefined};}
  __fsL103863.z.mallStores.unshift({id:uid("ms"),name:__fsL103863.val("#s2-mall-name"),
   group:__fsL103863.val("#s2-mall-group"),supplier:__fsL103863.val("#s2-mall-sup")});
  save();render();toast("商城门店已保存（本地）");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-store-del"){
  __fsL103863.z.mallStores=__fsL103863.z.mallStores.filter(function(x){return x.id!==__fsL103863.id});
  save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-group-add"){
  if(!__fsL103863.val("#s2-mall-g-new")){toast("填分组名");return {__r:1,v:undefined};}
  __fsL103863.z.mallGroups.push(__fsL103863.val("#s2-mall-g-new"));save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-group-save"){
  __fsL103863.gi=(document.querySelector('.s2-mall-g[data-i="'+__fsL103863.id+'"]'));
  if(__fsL103863.gi&&__fsL103863.gi.value.trim())__fsL103863.z.mallGroups[+__fsL103863.id]=__fsL103863.gi.value.trim();
  save();render();toast("分组已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-group-del"){__fsL103863.z.mallGroups.splice(+__fsL103863.id,1);
  save();render();return {__r:1,v:undefined};}
}
function __fsc103884(__fsL103863){
if(__fsL103863.act==="stk2-mall-img-save"){
  if(!window._stk2MallImg){toast("先上传图片");return {__r:1,v:undefined};}
  __fsL103863.z.mallImgs.unshift({id:uid("mi"),title:__fsL103863.val("#s2-mall-img-title"),
   supplier:__fsL103863.val("#s2-mall-img-sup"),img:window._stk2MallImg});
  window._stk2MallImg=null;save();render();
  toast("首页图片已保存（本地）");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-mall-img-del"){
  __fsL103863.z.mallImgs=__fsL103863.z.mallImgs.filter(function(x){return x.id!==__fsL103863.id});
  save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-seller-add"){
  if(!__fsL103863.val("#s2-seller-name")){toast("填外销人名");return {__r:1,v:undefined};}
  __fsL103863.z.sellers.unshift({id:uid("se"),name:__fsL103863.val("#s2-seller-name"),
   phone:__fsL103863.val("#s2-seller-phone")});
  save();render();toast("外销人已保存");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-seller-del"){
  __fsL103863.z.sellers=__fsL103863.z.sellers.filter(function(x){return x.id!==__fsL103863.id});
  save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-replace-save"){
  if(!__fsL103863.val("#s2-rep-from")||!__fsL103863.val("#s2-rep-to")){toast("选原原料和替换原料");return {__r:1,v:undefined};}
  __fsL103863.z.replace.unshift({id:uid("rp"),from:__fsL103863.val("#s2-rep-from"),
   to:__fsL103863.val("#s2-rep-to"),rate:__fsL103863.num("#s2-rep-rate")||1});
  save();render();toast("替换方案已保存");return {__r:1,v:undefined};}
}
function __fsc103885(__fsL103863){
if(__fsL103863.act==="stk2-replace-apply"){
  __fsL103863.rp=(__fsL103863.z.replace.filter(function(x){return x.id===__fsL103863.id})[0]);if(!__fsL103863.rp)return {__r:1,v:undefined};
  __fsL103863.n=(0);
  S.dishes.forEach(function(d){
   if(d.costCard&&d.costCard.items)d.costCard.items.forEach(function(x){
    if(x.name===__fsL103863.rp.from){x.name=__fsL103863.rp.to;x.invId="";
     x.qty=Math.round((x.qty||0)*__fsL103863.rp.rate*1000)/1000;__fsL103863.n++}})});
  save();render();toast("已替换成本卡原料 "+__fsL103863.n+" 处");return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-replace-del"){
  __fsL103863.z.replace=__fsL103863.z.replace.filter(function(x){return x.id!==__fsL103863.id});
  save();render();return {__r:1,v:undefined};}
if(__fsL103863.act==="stk2-count-tpl-apply"){
  stockTab="count";render();toast("已套用盘点单模板，去盘点");return {__r:1,v:undefined};}
}
function stk2Act(act,el,id){var __fsL103863={__this:this,__args:arguments};__fsL103863.act=act;__fsL103863.el=el;__fsL103863.id=id;var __hs=[__fsc103864,__fsc103870,__fsc103871,__fsc103872,__fsc103873,__fsc103874,__fsc103875,__fsc103876,__fsc103877,__fsc103878,__fsc103879,__fsc103880,__fsc103881,__fsc103882,__fsc103883,__fsc103884,__fsc103885];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103863);if(__o&&__o.__r)return __o.v}}
