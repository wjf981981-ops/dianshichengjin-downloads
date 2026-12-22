 if(stockTab==="transfer"){
  h+='<div class="card" id="stkTransfer">'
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
 if(stockTab==="settle"){
  var recon=supplierRecon();
  var month=localToday().slice(0,7);
  var cur=stockCloseCalc(month);
  h+='<div class="card" id="stkSettle">'
   +'<div class="row"><h3 style="margin:0;font-size:19px">应付对账</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="recon-export">导出对账单 CSV</button></div>'
   +(recon.length?recon.map(function(x){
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
   +'<p class="muted">本月（'+month+'）实时算：期初库存值（'
   +esc(cur.openingFrom||"")+'）'
   +money(cur.opening)+" + 入库 "+money(cur.inAmt)
   +" - 出库扣减成本 "+money(cur.outAmt)
   +(cur.issueAmt?"（含领料 "+money(cur.issueAmt)+"）":"")
   +" - 损耗退货 "+money(cur.lossAmt)
   +(cur.adjAmt?" + 盘点/价差调整 "+money(cur.adjAmt):"")
   +" = 期末库存值 "+money(cur.closing)
   +" · 本月成本结转（售出扣料）"+money(cur.cogs)+"</p>"
   +'<div class="row"><button class="btn pri big" data-act="stock-close-do">'
   +(function(){var tg=stockCloseTarget();
     return tg.provisional?"生成本月暂估月结单（未到月底）"
      :"生成"+tg.month+"月结单"})()+'</button>'
   +'<button class="btn" data-act="stock-close-export">导出月结单 CSV</button></div>'
   +((S.stockCloses||[]).length?S.stockCloses.map(function(c){
     var stale=c.month===month
      &&Math.abs((c.closing||0)-cur.closing)>0.01;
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
 if(stockTab==="set"){
  var r=S.stockRules;
  h+='<div class="card" id="stkReport"><h3>库存设置</h3>'
   +'<div class="cols"><div>'
   +'<label class="switch"><input type="checkbox" id="sr-neg"'
   +(r.allowNegative?" checked":"")+'> 允许负库存（卖超了先记负数，后补入库）</label>'
   +'<p class="muted">关：库存不够停住结账 · 开：记负数</p>'
   +'<label class="switch"><input type="checkbox" id="sr-voice"'
   +(r.warnVoice?" checked":"")+'> 低库存语音播报提醒</label>'
   +'<label class="switch"><input type="checkbox" id="sr-soldout"'
   +(r.autoSoldout?" checked":"")+'> 断货自动沽清关联菜品</label>'
   +'<label class="f" style="margin-top:10px"><span>临期预警天数</span>'
   +'<input id="sr-expire" type="number" value="'+r.expireDays+'"></label>'
   +'<label class="f"><span>计价方法（出库成本）</span><select id="sr-cost">'
   +["加权平均","先进先出","批次","后进先出"].map(function(t){
     return "<option"+(r.costMode===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>盘点周期</span><select id="sr-cycle">'
   +["每日","每周","每半月","每月"].map(function(t){
     return "<option"+(r.countCycle===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>采购审批金额线（超过要批准，0=不审批）</span>'
   +'<input id="sr-approve" type="number" step="100" value="'
   +(r.approveAmt==null?1000:r.approveAmt)+'"></label>'
   +'<label class="f"><span>损耗审批金额线（0=不审批）</span>'
   +'<input id="sr-lossapprove" type="number" step="50" value="'
   +(r.lossApproveAmt||0)+'"></label>'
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
  var _per=S.stockPeriod;
  h+='<div class="card" id="stkPeriod"><h3>会计期</h3>'
   +'<div class="row"><b>当前会计期：'+esc(_per.name)+'</b>'
   +'<span class="badge '+(_per.closed?"b-off":"b-free")+'">'
   +(_per.closed?"已结账锁定":"未结账")+'</span></div>'
   +'<div class="mp-form" style="margin-top:12px">'
   +'<label class="f"><span>会计期名称</span><input id="per-name" value="'+esc(_per.name)+'"></label>'
   +'<label class="f"><span>开始日期</span><input id="per-start" type="date" value="'+esc(_per.start)+'"></label>'
   +'<label class="f"><span>结束日期</span><input id="per-end" type="date" value="'+esc(_per.end)+'"></label></div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri" data-act="stk-period-save">保存会计期</button>'
   +(_per.closed
     ?'<button class="btn" data-act="stk-period-reopen">反月结</button>'
     :'<button class="btn pri big" data-act="stk-period-close">月结</button>')
   +"</div></div>";
  h+='<div class="card" id="stkDepts"><h3>部门设置</h3>'
   +(S.stockDepts||[]).map(function(d,i){
     return '<div class="row" style="margin-top:8px">'
      +'<input class="stk-dept-name" data-i="'+i+'" value="'+esc(d)+'" style="width:220px">'
      +'<button class="btn" data-act="stk-dept-save" data-id="'+i+'">保存</button>'
      +'<button class="mini red" data-act="stk-dept-del" data-id="'+i+'">删除</button></div>'}).join("")
   +'<div class="row" style="margin-top:14px"><input id="stk-dept-new" placeholder="新部门名" style="width:220px">'
   +'<button class="btn pri" data-act="stk-dept-add">＋ 新增部门</button></div></div>';
  h+='<div class="card" id="stkSetSup"><div class="row"><h3 style="margin:0">供应商</h3>'
   +'<span class="grow"></span><button class="btn pri" data-act="supplier-open">＋ 新增供应商</button></div>'
   +((S.suppliers||[]).length?S.suppliers.map(function(su){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(su.name)+'</b>'
      +'<div class="muted">联系人 '+esc(su.contact||"")+" · "+esc(maskPhone(su.phone||""))
      +(su.address?" · 地址 "+esc(su.address):"")+'</div></div>'
      +'<button class="btn" data-act="supplier-open" data-id="'+su.id+'">编辑</button>'
      +'<button class="mini red" data-act="supplier-del" data-id="'+su.id+'">删除</button></div>'}).join("")
    :'<p class="muted">暂无供应商</p>')+"</div>";
  var _tree=stockCatTree();
  if(!window._catSel)window._catSel={};
  var _cs=window._catSel;
  if(!_tree[_cs.c1])_cs.c1=Object.keys(_tree)[0];
  if(!_tree[_cs.c1][_cs.c2])_cs.c2=Object.keys(_tree[_cs.c1])[0];
  if((_tree[_cs.c1][_cs.c2]||[]).indexOf(_cs.c3)<0)_cs.c3=(_tree[_cs.c1][_cs.c2]||[])[0];
  function catCol(level,items,sel){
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
    +"</div>"}
  h+='<div class="card" id="stkCats"><h3>原料类别</h3>'
   +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
   +catCol("一级分类",Object.keys(_tree),_cs.c1)
   +catCol("二级分类",Object.keys(_tree[_cs.c1]||{}),_cs.c2)
   +catCol("三级分类",_tree[_cs.c1][_cs.c2]||[],_cs.c3)
   +"</div></div>";
  h+='<div class="card" id="stkAddItem"><div class="row"><h3 style="margin:0">原料添加</h3>'
   +'<span class="grow"></span>'
   +'<button class="btn pri big" data-act="stock-add-open">＋ 新增原料</button></div></div>';
  h+='<div class="card" id="stkEnable"><h3>原料启用</h3>'
   +S.inventory.map(function(i){
     var on=i.enabled!==false;
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+'</b>'
      +'<div class="muted">'+esc(invCatPath(i))+" · 库存 "+i.qty+esc(i.unit)+'</div></div>'
      +'<span class="badge '+(on?"b-free":"b-off")+'">'+(on?"启用":"停用")+'</span>'
      +'<button class="btn" data-act="stk-item-enable" data-id="'+esc(i.id)+'">'
      +(on?"停用":"启用")+'</button></div>'}).join("")
   +"</div>";
  h+='<div class="card" id="stkAcct"><h3>核算中心</h3>'
   +'<label class="f"><span>计价方法（出库成本）</span><select id="acct-cost">'
   +["加权平均","先进先出","批次","后进先出"].map(function(t){
     return "<option"+(r.costMode===t?" selected":"")+">"+t+"</option>"}).join("")
   +"</select></label>"
   +'<label class="switch"><input type="checkbox" id="acct-neg"'
   +(r.allowNegative?" checked":"")+'> 允许负库存</label>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri big" data-act="stk-acct-save">保存核算设置</button></div></div>';
  h+='<div class="card" id="stkKinds"><h3>原料种类（'+S.inventory.length+' 种）</h3>'
   +S.inventory.map(function(i){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)+'</b>'
      +'<div class="muted">'+esc(invCatPath(i))+" · "+esc(i.unit||"")
      +(i.spec?" · 规格 "+esc(i.spec):"")+" · 库存 "+i.qty+esc(i.unit||"")
      +(i.enabled===false?" · 已停用":"")+'</div></div></div>'}).join("")
   +"</div>";
  h+='<div class="card" id="stkImport"><h3>原料导入</h3>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn" data-act="stock-template-xlsx">下载导入模板 Excel</button>'
   +'<button class="btn" data-act="stock-template">下载导入模板 CSV</button>'
   +'<label class="btn teal">导入原料（Excel/CSV）'
   +'<input type="file" id="stock-import-file2" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
   +"</div></div>";
  h+='<div class="card" id="stkExport"><h3>原料导出</h3>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn pri" data-act="stk-export-xlsx">导出原料 Excel</button>'
   +'<button class="btn" data-act="stock-export">导出原料 Excel</button>'
   +"</div></div>";
  h+=stkSetExtraHtml();
 }
 return h+"</div></div>";
}
