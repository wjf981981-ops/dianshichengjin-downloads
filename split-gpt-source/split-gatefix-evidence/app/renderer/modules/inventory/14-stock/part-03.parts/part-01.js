/* split-deep2: modules/inventory/14-stock.js 第1571-2297行 (part 3/6), 须按 loader 顺序加载, 函数体逐字未改 */
function cntEntryHtml(sh){
 var items=cntItems(sh),o=cntSummary(sh),st=cntStatus(sh);
 var rows=items.map(function(x,idx){
  var d=cntDiff(x);
  if(cntRecountOnly&&!(d!=null&&d!==0))return "";
  return '<tr id="cnt-row-'+idx+'"'+(x.actual==null?' class="cnt-uncounted"':"")+">"
   +"<td><b>"+esc(x.name)+"</b></td>"
   +"<td>"+esc([x.cat1,x.cat2,x.cat3].filter(Boolean).join("/"))+"</td>"
   +"<td>"+esc(x.unit)+"</td>"
   +(sh.blind?"":"<td>"+x.book+esc(x.unit)+"</td>")
   +'<td><input class="cnt-input" id="cnt-in-'+idx+'" type="number" step="0.1" min="0" '
   +'placeholder="实盘数" value="'+(x.actual==null?"":x.actual)
   +'" oninput="cntInput('+idx+',this)" aria-label="'+esc(x.name)+'实盘数量"></td>'
   +(cntRecountOnly
     ?'<td><input class="cnt-input" id="cnt-re-'+idx+'" type="number" step="0.1" min="0" '
      +'placeholder="复盘数" value="'+(x.recount==null?"":x.recount)
      +'" aria-label="'+esc(x.name)+'复盘数量"></td>':"")
   +'<td id="cnt-diff-'+idx+'">'+cntDiffText(x)+"</td>"
   +'<td><select class="cnt-reason" onchange="cntReason('+idx+',this)" aria-label="差异原因">'
   +'<option value="">选原因</option>'
   +CNT_REASONS.map(function(r){
     return '<option'+(x.reason===r?" selected":"")+">"+r+"</option>"}).join("")
   +"</select></td>"
   +'<td><input class="cnt-note" placeholder="备注" value="'+esc(x.note||"")
   +'" onchange="cntNote('+idx+',this)" aria-label="差异备注"></td></tr>'}).join("");
 return '<div class="card" id="cntEntry">'
  +'<div class="row"><h3 style="margin:0;font-size:20px">盘点单 '+esc(sh.no)+"</h3>"
  +'<span class="badge '+(st==="待审核"?"b-busy":"b-res")+'">'+st+"</span>"
  +(sh.blind?'<span class="badge b-gray">盲盘</span>':"")
  +(sh.audit?'<span class="badge b-gray">要审核</span>':"")
  +'<span class="muted">范围 '+esc(cntScopeLabel(sh))+" · 盘点人 "
  +esc(sh.counter||"未填")+" · 建单 "+esc(sh.createdAt||sh.time||"")+"</span>"
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="cnt-new-toggle">新建盘点单</button></div>'
  +'<div id="cntSummary" style="margin-top:14px">'+cntSummaryHtml(sh,o)+"</div>"
  +'<div class="row" style="margin:14px 0">'
  +'<input id="cnt-scan" placeholder="扫码 / 输条码 / 原料名定位" style="width:320px;font-size:18px;padding:12px">'
  +'<button class="btn big" data-act="cnt-scan">定位原料</button>'
  +'<button class="btn big" data-act="cnt-fill-book">未盘按账面</button>'
  +'<button class="btn big" data-act="cnt-save-draft">保存草稿</button>'
  +'<button class="btn big" data-act="cnt-recount-toggle">'
  +(cntRecountOnly?"看全部":"复盘差异项")+"</button>"
  +(cntRecountOnly
    ?'<button class="btn big" data-act="cnt-recount-apply">应用复盘数</button>':"")
  +"</div>"
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>原料</th><th>分类</th><th>单位</th>'
  +(sh.blind?"":"<th>账面</th>")+"<th>实盘</th>"
  +(cntRecountOnly?"<th>复盘</th>":"")
  +"<th>差异</th><th>差异原因</th><th>备注</th></tr>"
  +(rows||'<tr><td colspan="9">没有要盘的原料</td></tr>')
  +"</table></div>"
  +'<div class="row" style="margin-top:16px">'
  +(st==="待审核"
    ?'<button class="btn pri big" data-act="cnt-approve">审核确认调整库存</button>'
     +'<button class="btn big" data-act="cnt-back-draft">退回继续盘</button>'
    :'<button class="btn pri big" data-act="cnt-submit">'
     +(sh.audit?"提交审核":"确认调整库存")+"</button>")
  +'<button class="btn big" data-act="cnt-export" data-id="'+sh.id+'">导出 CSV</button>'
  +'<button class="btn big" data-act="cnt-print" data-id="'+sh.id+'">打印盘点单</button>'
  +'<button class="mini red" data-act="cnt-void" data-id="'+sh.id+'">作废这张单</button>'
  +"</div></div>"}
function cntRecordsHtml(){
 var list=(S.countSheets||[]).filter(function(sh){
  if(cntRecStatus!=="全部"&&cntStatus(sh)!==cntRecStatus)return false;
  if(cntRecQ&&sh.no.indexOf(cntRecQ)<0
   &&(sh.counter||"").indexOf(cntRecQ)<0)return false;
  return true});
 return '<div class="card"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">盘点单记录</h3><span class="grow"></span>'
  +'<input id="cnt-rec-q" placeholder="单号 / 盘点人" value="'+esc(cntRecQ)+'">'
  +'<select id="cnt-rec-status">'
  +["全部","草稿","待审核","已确认","已作废"].map(function(t){
    return "<option"+(cntRecStatus===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select><button class="btn" data-act="cnt-rec-search">查询</button></div>'
  +(list.length?'<div class="rep-wrap" style="margin-top:12px"><table class="rep-table">'
   +"<tr><th>单号</th><th>状态</th><th>时间</th><th>范围</th><th>盘点人</th>"
   +"<th>应盘</th><th>差异</th><th>净差异金额</th><th>操作</th></tr>"
   +list.map(function(sh){
     var o=cntSummary(sh),st=cntStatus(sh);
     return "<tr><td><b>"+esc(sh.no)+"</b></td><td>"+st+"</td><td>"
      +esc(sh.confirmedAt||sh.createdAt||sh.time||"")+"</td><td>"
      +esc(cntScopeLabel(sh))+"</td><td>"+esc(sh.counter||"")+"</td><td>"
      +o.scope+" 项</td><td>"+o.diffN+" 项（盈"+o.gainN+"/亏"+o.lossN+"）</td><td>"
      +money(o.diffVal)+"</td><td>"
      +((st==="草稿"||st==="待审核")
        ?'<button class="btn" data-act="cnt-open" data-id="'+sh.id+'">继续盘点</button> ':"")
      +'<button class="btn" data-act="count-view" data-id="'+sh.id+'">查看</button> '
      +'<button class="btn" data-act="cnt-export" data-id="'+sh.id+'">导出</button> '
      +'<button class="btn" data-act="cnt-print" data-id="'+sh.id+'">打印</button>'
      +((st==="草稿"||st==="已作废")
        ?' <button class="mini red" data-act="cnt-del" data-id="'+sh.id+'">删除</button>':"")
      +"</td></tr>"}).join("")+"</table></div>"
   :'<p class="muted" style="margin-top:12px">还没有盘点单</p>')
  +"</div>"}
function cntReportHtml(){
 var byCat={},tot={gainN:0,gainVal:0,lossN:0,lossVal:0,diffVal:0};
 (S.countSheets||[]).forEach(function(sh){
  if(cntStatus(sh)!=="已确认")return;
  cntItems(sh).forEach(function(x){
   var d=cntDiff(x);if(d==null||d===0)return;
   var key=(x.cat1||"未分类")+"/"+(x.cat2||"其他");
   if(!byCat[key])byCat[key]={gainN:0,gainVal:0,lossN:0,lossVal:0,diffVal:0};
   var v=d*(x.cost||0),g=byCat[key];
   g.diffVal+=v;tot.diffVal+=v;
   if(d>0){g.gainN++;g.gainVal+=v;tot.gainN++;tot.gainVal+=v}
   else{g.lossN++;g.lossVal+=v;tot.lossN++;tot.lossVal+=v}})});
 var keys=Object.keys(byCat).sort();
 return '<div class="card"><h3 style="margin:0 0 12px;font-size:19px">盘点报表 · 盘盈盘亏按分类</h3>'
  +(keys.length?'<div class="rep-wrap"><table class="rep-table">'
   +"<tr><th>分类</th><th>盘盈项</th><th>盘盈金额</th><th>盘亏项</th>"
   +"<th>盘亏金额</th><th>净差异</th></tr>"
   +keys.map(function(k){var g=byCat[k];
     return "<tr><td>"+esc(k)+"</td><td>"+g.gainN+"</td><td>"+money(g.gainVal)
      +"</td><td>"+g.lossN+"</td><td>"+money(g.lossVal)+"</td><td>"
      +money(g.diffVal)+"</td></tr>"}).join("")
   +'<tr class="rep-total"><td>合计</td><td>'+tot.gainN+"</td><td>"
   +money(tot.gainVal)+"</td><td>"+tot.lossN+"</td><td>"+money(tot.lossVal)
   +"</td><td>"+money(tot.diffVal)+"</td></tr></table></div>"
   :'<p class="muted">还没有已确认的盘点差异</p>')
  +"</div>"}
function cntTabHtml(){
 ensureStockCfg();
 var due=cntDueInfo(),active=cntActiveSheet();
 var h='<div class="card" id="stkCount"><div class="row">'
  +'<h3 style="margin:0;font-size:20px">盘点</h3>'
  +'<span class="badge '+(due.overdue?"b-off":"b-free")+'">'+esc(due.text)+"</span>"
  +'<span class="grow"></span><span class="muted">盘点周期</span>'
  +'<select id="cnt-cycle">'
  +["每日","每周","每半月","每月"].map(function(t){
    return "<option"+(due.cycle===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select><button class="btn" data-act="cnt-cycle-save">保存周期</button></div></div>';
 if(!active||cntShowNew)h+=cntNewFormHtml();
 if(active)h+=cntEntryHtml(active);
 h+=cntRecordsHtml()+cntReportHtml();
 return h}
function cntExportRows(sh){
 var o=cntSummary(sh);
 var rows=[["盘点单",sh.no],["状态",cntStatus(sh)],
  ["范围",cntScopeLabel(sh)],["盘点人",sh.counter||""],
  ["建单时间",sh.createdAt||sh.time||""],
  ["确认时间",sh.confirmedAt||""],["审核人",sh.approver||""],
  ["应盘",o.scope],["已盘",o.counted],["未盘",o.uncounted],
  ["盘盈",o.gainN+" 项 "+o.gainVal],["盘亏",o.lossN+" 项 "+o.lossVal],
  ["净差异金额",o.diffVal],["差异率",o.diffRate+"%"],
  ["原料","一级分类","二级分类","三级分类","单位","账面","实盘",
   "差异","差异金额","差异率","原因","备注"]];
 cntItems(sh).forEach(function(x){
  var d=cntDiff(x);
  rows.push([x.name,x.cat1||"",x.cat2||"",x.cat3||"",x.unit,x.book,
   x.actual==null?"未盘":x.actual,d==null?"":d,
   d==null?"":r2(d*(x.cost||0)),
   d!=null&&x.book?Math.round(d/x.book*1000)/10+"%":"",
   x.reason||"",x.note||""])});
 return rows}
function countSheetModal(id){
 var sh=cntSheetById(id);if(!sh)return;
 var o=cntSummary(sh),hideBook=sh.blind&&cntStatus(sh)!=="已确认";
 showModal("<h2>盘点单 · "+esc(sh.no)+"</h2>"
  +'<p class="muted">'+cntStatus(sh)+" · 范围 "+esc(cntScopeLabel(sh))
  +" · 盘点人 "+esc(sh.counter||"未填")
  +(sh.approver?" · 审核人 "+esc(sh.approver):"")
  +" · 应盘 "+o.scope+" 项 · 已盘 "+o.counted+" · 未盘 "+o.uncounted
  +" · 盘盈 "+o.gainN+" 项 "+money(o.gainVal)
  +" · 盘亏 "+o.lossN+" 项 "+money(o.lossVal)
  +" · 净差异 "+money(o.diffVal)+"</p>"
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>原料</th><th>分类</th>'
  +"<th>单位</th>"+(hideBook?"":"<th>账面</th>")+"<th>实盘</th><th>差异</th>"
  +"<th>原因</th><th>备注</th></tr>"
  +cntItems(sh).map(function(x){
    return "<tr><td><b>"+esc(x.name)+"</b></td><td>"
     +esc([x.cat1,x.cat2,x.cat3].filter(Boolean).join("/"))+"</td><td>"
     +esc(x.unit)+"</td>"+(hideBook?"":"<td>"+x.book+"</td>")
     +"<td>"+(x.actual==null?"未盘":x.actual)+"</td><td>"+cntDiffText(x)
     +"</td><td>"+esc(x.reason||"")+"</td><td>"+esc(x.note||"")
     +"</td></tr>"}).join("")
  +"</table></div>"
  +'<div class="foot"><button class="btn" data-act="cnt-export" data-id="'+sh.id
  +'">导出 CSV</button><button class="btn" data-act="cnt-print" data-id="'+sh.id
  +'">打印</button><button class="btn pri big" data-act="close">关闭</button></div>',true)}
/* 调拨单 / 对账月结 / 追溯召回 */

/* 半成品加工：领原料加工成半成品入库，算出成率和单位成本 */
function semiRowHtml(){
 return '<div class="cc-row semi-item" style="grid-template-columns:minmax(140px,1.4fr) 110px 90px 34px">'
  +'<select class="semi-name" aria-label="加工原料">'
  +S.inventory.map(function(i){
    return '<option value="'+i.id+'">'+esc(i.name)
     +"（剩"+i.qty+esc(i.unit)+"）</option>"}).join("")
  +"</select>"
  +'<input class="semi-qty" type="number" step="0.1" min="0" aria-label="领用数量" value="1">'
  +'<span class="muted semi-unit"></span>'
  +'<button class="mini red" data-act="semi-row-del" aria-label="删这一行">✕</button></div>'}
function semiModal(){
 ensureStockCfg();
 showModal("<h2>半成品加工</h2>"
  +'<div class="mp-form">'
  +'<label class="f"><span>半成品名</span><input id="semi-name" placeholder="如 秘制红油 / 腌制牛肉片"></label>'
  +'<label class="f"><span>产出数量</span><input id="semi-out" type="number" step="0.1" min="0" value="1"></label>'
  +'<label class="f"><span>产出单位</span><input id="semi-unit" placeholder="斤/份/瓶" value="斤"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="semi-shelf" type="number" value="3"></label>'
  +"</div>"
  +'<h3 style="margin:16px 0 4px">领用原料</h3>'
  +'<div id="semiRows">'+semiRowHtml()+"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="semi-row-add">＋ 加一种原料</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="semi-save">加工入库</button></div>',true)}
/* 跨店调拨短收差异：调出已扣全量，实收少于调出时差额必须有去向。
   退回本店=差额回原仓；报损=冲回调拨出库再记损耗（净流水0，不重复扣库存）；
   待查=只记差异单，后续在调拨单上处理。已处理完的重复调用不重复入账。 */
function transferShortageApply(tr,handle){
 if(!tr)return 0;
 var short=r3((tr.qty||0)-(tr.receivedQty!=null?tr.receivedQty:tr.qty));
 if(short<=0.0001)return 0;
 if(tr.shortageStatus&&tr.shortageStatus!=="待查")return 0;
 if(["退回本店","报损","待查"].indexOf(handle)<0)handle="待查";
 var item=invById(tr.invId)||invByName(tr.name);
 if(handle!=="待查"&&!item)handle="待查";
 var unitCost=tr.qty>0&&(tr.amt||0)>0?tr.amt/tr.qty:(item?item.cost||0:0);
 var shortAmt=r2(short*unitCost);
 tr.shortageQty=short;tr.shortageAmt=shortAmt;
 tr.shortageHandle=handle;
 tr.shortageStatus=handle==="待查"?"待查":handle==="退回本店"?"已退回本店":"已报损";
 if(!Array.isArray(S.transferShortages))S.transferShortages=[];
 var rec=S.transferShortages.filter(function(x){
  return x.transferId===tr.id})[0];
 if(!rec){rec={id:uid("ts"),transferId:tr.id,no:tr.no,invId:tr.invId,
   name:tr.name,qty:short,unit:tr.unit,amt:shortAmt,
   from:tr.from,to:tr.to,time:localToday()+" "+nowT()};
  S.transferShortages.unshift(rec)}
 rec.qty=short;rec.amt=shortAmt;rec.handle=handle;
 rec.status=tr.shortageStatus;rec.handledAt=localToday()+" "+nowT();
 if(handle==="退回本店"&&item){
  if(Array.isArray(tr.batchAlloc)&&tr.batchAlloc.length){
   var _rr=invRestoreMove(item,{batchAlloc:tr.batchAlloc},short);
   shortAmt=_rr.amt;tr.shortageAmt=shortAmt;rec.amt=shortAmt}
  else invAdd(item,short,unitCost,item.expire,tr.from);
  stockLedgerAdd("入库",item,short,"调拨短收退回 "+tr.no+" · "+tr.to
   +" → "+tr.from,shortAmt,{wh:tr.from,batchAlloc:tr.batchAlloc})}
 else if(handle==="报损"&&item){
  if(Array.isArray(tr.batchAlloc)&&tr.batchAlloc.length)
   restoreAllocPlan(tr.batchAlloc,short);
  item.loss=r3((item.loss||0)+short);
  stockLedgerAdd("入库",item,short,"调拨短收冲回 "+tr.no
   +"（差额转报损，不重复扣库存）",shortAmt,{wh:tr.from});
  stockLedgerAdd("损耗",item,-short,"调拨短收报损 "+tr.no,-shortAmt,
   {wh:tr.from})}
 log("调拨短收",tr.no+" 调出 "+tr.qty+tr.unit+" 实收 "
  +tr.receivedQty+tr.unit+" 差 "+short+tr.unit+" · "+tr.shortageStatus);
 return short}
function transferModal(){
 ensureStockCfg();
 showModal("<h2>新建调拨单</h2>"
  +'<label class="f"><span>原料</span><select id="tr-item">'
  +S.inventory.map(function(i){
    return '<option value="'+i.id+'">'+esc(i.name)
     +"（共 "+i.qty+esc(i.unit)+" · "+esc(invWhDist(i))
     +"）</option>"}).join("")+"</select></label>"
  +'<div class="mp-form">'
  +'<label class="f"><span>调出仓库</span><select id="tr-from">'
  +S.warehouses.map(function(w){return "<option>"+esc(w)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>调到</span><select id="tr-kind">'
  +"<option>本店仓库</option><option>其他门店</option></select></label>"
  +'<label class="f"><span>调入仓库（本店）</span><select id="tr-to-wh">'
  +S.warehouses.map(function(w){return "<option>"+esc(w)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>调入门店（其他门店）</span>'
  +'<select id="tr-to-store">'+(S.storeAccounts||[]).filter(function(x){return x.id!==S.currentStoreId}).map(function(x){return '<option value="'+esc(x.storeName||x.name||x.id)+'">'+esc(x.storeName||x.name||x.id)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>调拨数量</span><input id="tr-qty" type="number" step="0.1" min="0" value="1"></label>'
  +'<label class="f"><span>备注</span><input id="tr-note" placeholder="如 宴会备料"></label>'
  +"</div>"
  +'<p class="muted">本店仓库之间调拨立刻扣调出仓、加调入仓；调到其他门店先扣本店库存，对方签收记实收数。</p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="transfer-save">确认调拨</button></div>',true)}
/* 门店领料：后厨/吧台/门店领原料，多行一张领料单，真扣库存 */
function issueRowHtml(){
 return '<div class="cc-row issue-item" style="grid-template-columns:minmax(160px,1.6fr) 130px 90px 34px">'
  +'<select class="issue-name" aria-label="领料原料">'
  +S.inventory.map(function(i){
    return '<option value="'+i.id+'">'+esc(i.name)
     +"（剩 "+i.qty+esc(i.unit)+"）</option>"}).join("")
  +"</select>"
  +'<input class="issue-qty" type="number" step="0.1" min="0" value="1" aria-label="领料数量">'
  +'<span class="muted issue-unit"></span>'
  +'<button class="mini red" data-act="issue-row-del" aria-label="删这一行">✕</button></div>'}
function issueModal(){
 ensureStockCfg();
 showModal("<h2>新建领料单</h2>"
  +'<div class="mp-form">'
  +'<label class="f"><span>领料部门 / 门店</span>'
  +'<select id="issue-dept">'+(S.stockDepts||["后厨","前厅","吧台"]).concat((S.storeAccounts||[]).map(function(x){return x.storeName||x.name||x.id})).map(function(d){return "<option>"+esc(d)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>领料人</span><input id="issue-by" value="'
  +esc(loginPersonName()||"")+'"></label>'
  +'<label class="f"><span>备注</span><input id="issue-note" placeholder="如 晚市备料"></label>'
  +"</div><h3 style=\"margin:16px 0 4px\">领什么</h3>"
  +'<div id="issueRows">'+issueRowHtml()+"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="issue-row-add">＋ 加一种原料</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="issue-save">确认领料出库</button></div>',true)}
/* 期初建账：新店开业把现有库存一次录清，记期初流水，不算当月入库 */
function openingModal(){
 ensureStockCfg();
 var op=S.stockOpening||{};
 showModal("<h2>期初库存建账</h2>"
  +'<p class="muted">新店开业或刚用系统时，把店里现有原料数量和成本一次填清。'
  +(op.date?"上次建账 "+esc(op.date)+"，再保存会按新数重置并留日志。":"")
  +"保存后记「期初库存」流水，不算当月采购入库。</p>"
  +'<label class="f"><span>建账日期</span><input id="op-date" type="date" value="'
  +esc(op.date||localToday())+'"></label>'
  +'<div class="rep-wrap" style="margin-top:12px;max-height:52vh;overflow-y:auto">'
  +'<table class="rep-table"><tr><th>原料</th><th>分类</th><th>单位</th>'
  +"<th>期初数量</th><th>成本价</th><th>仓库</th></tr>"
  +S.inventory.map(function(i){
    invCatMigrate(i);
    return "<tr><td><b>"+esc(i.name)+"</b></td><td>"+esc(invCatPath(i))
     +"</td><td>"+esc(i.unit)+"</td>"
     +'<td><input class="cnt-input" id="op-qty-'+i.id
     +'" type="number" step="0.1" min="0" value="'+i.qty+'"></td>'
     +'<td><input class="cnt-input" id="op-cost-'+i.id
     +'" type="number" step="0.01" min="0" value="'+(i.cost||0)+'"></td>'
     +"<td>"+esc(i.warehouse||"后厨仓")+"</td></tr>"}).join("")
  +"</table></div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="opening-save">保存期初建账</button></div>',true)}
function stockPeriodLocked(dateStr){
 ensureStockCfg();var p=S.stockPeriod;
 if(!p||!p.closed)return false;
 var d=String(dateStr||localToday()).slice(0,10);
 return d>=p.start&&d<=p.end}
function stockDocLocked(doc){
 var d=doc?String(doc.postedAt||doc.updatedAt||localToday()).slice(0,10):localToday();
 return stockPeriodLocked(d)||stockPeriodLocked(localToday())}
function stockCatTreeFull(){
 if(!S.stockCatTree||!S.stockCatTree._full){
  var t=stockCatTree();t._full=1;S.stockCatTree=t}
 return S.stockCatTree}
