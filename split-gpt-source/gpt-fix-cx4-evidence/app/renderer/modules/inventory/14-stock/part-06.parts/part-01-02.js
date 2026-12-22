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
