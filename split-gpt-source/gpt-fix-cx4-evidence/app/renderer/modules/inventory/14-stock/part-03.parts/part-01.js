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
function __fsc103810(__fsL103809){
if(!__fsL103809.tr)return {__r:1,v:(0)};
__fsL103809.short=(r3((__fsL103809.tr.qty||0)-(__fsL103809.tr.receivedQty!=null?__fsL103809.tr.receivedQty:__fsL103809.tr.qty)));
if(__fsL103809.short<=0.0001)return {__r:1,v:(0)};
if(__fsL103809.tr.shortageStatus&&__fsL103809.tr.shortageStatus!=="待查")return {__r:1,v:(0)};
if(["退回本店","报损","待查"].indexOf(__fsL103809.handle)<0)__fsL103809.handle="待查";
__fsL103809.item=(invById(__fsL103809.tr.invId)||invByName(__fsL103809.tr.name));
if(__fsL103809.handle!=="待查"&&!__fsL103809.item)__fsL103809.handle="待查";
__fsL103809.unitCost=(__fsL103809.tr.qty>0&&(__fsL103809.tr.amt||0)>0?__fsL103809.tr.amt/__fsL103809.tr.qty:(__fsL103809.item?__fsL103809.item.cost||0:0));
__fsL103809.shortAmt=(r2(__fsL103809.short*__fsL103809.unitCost));
__fsL103809.tr.shortageQty=__fsL103809.short;
__fsL103809.tr.shortageAmt=__fsL103809.shortAmt;
__fsL103809.tr.shortageHandle=__fsL103809.handle;
__fsL103809.tr.shortageStatus=__fsL103809.handle==="待查"?"待查":__fsL103809.handle==="退回本店"?"已退回本店":"已报损";
}
function __fsc103811(__fsL103809){
if(!Array.isArray(S.transferShortages))S.transferShortages=[];
__fsL103809.rec=(S.transferShortages.filter(function(x){
  return x.transferId===__fsL103809.tr.id})[0]);
if(!__fsL103809.rec){__fsL103809.rec={id:uid("ts"),transferId:__fsL103809.tr.id,no:__fsL103809.tr.no,invId:__fsL103809.tr.invId,
   name:__fsL103809.tr.name,qty:__fsL103809.short,unit:__fsL103809.tr.unit,amt:__fsL103809.shortAmt,
   from:__fsL103809.tr.from,to:__fsL103809.tr.to,time:localToday()+" "+nowT()};
  S.transferShortages.unshift(__fsL103809.rec)}
__fsL103809.rec.qty=__fsL103809.short;
__fsL103809.rec.amt=__fsL103809.shortAmt;
__fsL103809.rec.handle=__fsL103809.handle;
__fsL103809.rec.status=__fsL103809.tr.shortageStatus;
__fsL103809.rec.handledAt=localToday()+" "+nowT();
if(__fsL103809.handle==="退回本店"&&__fsL103809.item){
  if(Array.isArray(__fsL103809.tr.batchAlloc)&&__fsL103809.tr.batchAlloc.length){
   __fsL103809._rr=(invRestoreMove(__fsL103809.item,{batchAlloc:__fsL103809.tr.batchAlloc},__fsL103809.short));
   __fsL103809.shortAmt=__fsL103809._rr.amt;__fsL103809.tr.shortageAmt=__fsL103809.shortAmt;__fsL103809.rec.amt=__fsL103809.shortAmt}
  else invAdd(__fsL103809.item,__fsL103809.short,__fsL103809.unitCost,__fsL103809.item.expire,__fsL103809.tr.from);
  stockLedgerAdd("入库",__fsL103809.item,__fsL103809.short,"调拨短收退回 "+__fsL103809.tr.no+" · "+__fsL103809.tr.to
   +" → "+__fsL103809.tr.from,__fsL103809.shortAmt,{wh:__fsL103809.tr.from,batchAlloc:__fsL103809.tr.batchAlloc})}
 else if(__fsL103809.handle==="报损"&&__fsL103809.item){
  if(Array.isArray(__fsL103809.tr.batchAlloc)&&__fsL103809.tr.batchAlloc.length)
   restoreAllocPlan(__fsL103809.tr.batchAlloc,__fsL103809.short);
  __fsL103809.item.loss=r3((__fsL103809.item.loss||0)+__fsL103809.short);
  stockLedgerAdd("入库",__fsL103809.item,__fsL103809.short,"调拨短收冲回 "+__fsL103809.tr.no
   +"（差额转报损，不重复扣库存）",__fsL103809.shortAmt,{wh:__fsL103809.tr.from});
  stockLedgerAdd("损耗",__fsL103809.item,-__fsL103809.short,"调拨短收报损 "+__fsL103809.tr.no,-__fsL103809.shortAmt,
   {wh:__fsL103809.tr.from})}
log("调拨短收",__fsL103809.tr.no+" 调出 "+__fsL103809.tr.qty+__fsL103809.tr.unit+" 实收 "
  +__fsL103809.tr.receivedQty+__fsL103809.tr.unit+" 差 "+__fsL103809.short+__fsL103809.tr.unit+" · "+__fsL103809.tr.shortageStatus);
return {__r:1,v:(__fsL103809.short)};
}
function transferShortageApply(tr,handle){var __fsL103809={__this:this,__args:arguments};__fsL103809.tr=tr;__fsL103809.handle=handle;var __hs=[__fsc103810,__fsc103811];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103809);if(__o&&__o.__r)return __o.v}}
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
function monthEndOf(month){
 var y=+month.slice(0,4),m=+month.slice(5,7);
 return month+"-"+String(new Date(y,m,0).getDate()).padStart(2,"0")}
function prevMonthOf(month){
 var y=+month.slice(0,4),m=+month.slice(5,7)-1;
 if(m<1){m=12;y--}
 return y+"-"+String(m).padStart(2,"0")}
/* 未到月底的月结只能暂估：不作下月期初，月底后重算转正式 */
function stockCloseProvisional(month){
 return month>=localToday().slice(0,7)}
function stockCloseTarget(){
 ensureStockCfg();
 var cur=localToday().slice(0,7),prev=prevMonthOf(cur);
 var prevFinal=(S.stockCloses||[]).some(function(c){
  return c.month===prev&&!c.provisional});
 var prevActive=(S.stockLedger||[]).concat(S.stockLedgerArchive||[])
   .some(function(x){return String(x.time||"").slice(0,7)===prev})
  ||(S.stockCloses||[]).some(function(c){return c.month<prev&&!c.provisional})
  ||(S.stockOpening&&String(S.stockOpening.date||"").slice(0,7)<=prev);
 /* 上月还没正式月结先结上月（期末按月末倒推），本月只能暂估 */
 if(!prevFinal&&prevActive)return{month:prev,provisional:false};
 return{month:cur,provisional:true}}
function __fsc103815(__fsL103812){
if(String(__fsL103812.x.time||"").slice(0,7)!==__fsL103812.__up.month)return {__r:1,v:undefined};
__fsL103812.inv=(invByName(__fsL103812.x.name));
__fsL103812.amt=(__fsL103812.x.amt!=null?__fsL103812.x.amt:__fsL103812.x.qty*(__fsL103812.inv?__fsL103812.inv.cost||0:0));
}
function __fsc103816(__fsL103812){
if(/入库|退料|退菜回库|销售退货|验货单据/.test(__fsL103812.x.type)&&__fsL103812.x.type!=="入库反审核")__fsL103812.__up.inAmt+=__fsL103812.amt;
  else if(__fsL103812.x.type==="售出扣减"){__fsL103812.__up.outAmt+=-__fsL103812.amt;__fsL103812.__up.cogs+=-__fsL103812.amt}
  else if(__fsL103812.x.type==="领料出库"){__fsL103812.__up.outAmt+=-__fsL103812.amt;__fsL103812.__up.issueAmt+=-__fsL103812.amt}
  else if(/出库|外销单|委外加工|门店调拨|调拨退货/.test(__fsL103812.x.type))__fsL103812.__up.outAmt+=-__fsL103812.amt;
  else if(__fsL103812.x.type==="损耗")__fsL103812.__up.lossAmt+=-__fsL103812.amt;
  else if(__fsL103812.x.type==="采购退货"){__fsL103812.__up.lossAmt+=-__fsL103812.amt;
   /* 退货按采购价计应付、库存按加权成本出，差额进调整项保持月结恒等 */
   if(__fsL103812.x.costAmt!=null)__fsL103812.__up.adjAmt+=(-__fsL103812.amt-__fsL103812.x.costAmt)}
  else if(__fsL103812.x.type==="盘点调整"||__fsL103812.x.type==="导入更新")__fsL103812.__up.adjAmt+=__fsL103812.amt
}
function __fsd103814(Lup,__this,__args,x){var __fsL103812={__up:Lup,__this:__this,__args:__args};__fsL103812.x=x;var __hs=[__fsc103815,__fsc103816];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103812);if(__o&&__o.__r)return __o.v}}
function __fsp103813(__fsL103812){return (function (x){return __fsd103814(__fsL103812,this,arguments,x)})}
