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
