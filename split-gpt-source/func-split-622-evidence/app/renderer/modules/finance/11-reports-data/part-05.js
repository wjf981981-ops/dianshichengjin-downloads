/* split-deep2: modules/finance/11-reports-data.js 第2968-3138行 (part 5/6), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc4364(L){
L.tag=function tag(list,fn){return list.map(function(b){
  var c=Object.assign({},b);c._k=fn(b);return c})};
L.aggTable=function aggTable(fn,keyName){
  return repAggRows(L.tag(L.cur,fn),L.tag(L.prev,fn),L.tag(L.yoy,fn),keyName)};
}
function __fsc4365(L){
creditNormalizeBills();
L.cur=(repBills(false));L.voided=(repBills(true));
L.prev=(repPrevBills());L.yoy=(repYoyBills());
L.rev=(L.cur.reduce(function(a,b){return a+(b.paid||0)},0));
L.R=({cur:L.cur,voided:L.voided,prev:L.prev,yoy:L.yoy,rev:L.rev,tag:L.tag,aggTable:L.aggTable});
if(L.cat==="biz")return {__r:1,v:(repBizTable(L.sub,L.R))}
if(L.cat==="member")return {__r:1,v:(repMemberTable(L.sub,L.R))}
if(L.cat==="stock")return {__r:1,v:(repStockTable(L.sub,L.R))}
if(L.cat==="finance")return {__r:1,v:(repFinanceTable(L.sub,L.R))}
if(L.cat==="staff")return {__r:1,v:(repStaffTable(L.sub,L.R))}
if(L.cat==="reserve")return {__r:1,v:(repReserveTable(L.sub,L.R))}
if(L.cat==="delivery")return {__r:1,v:(repDeliveryTable(L.sub,L.R))}
if(L.cat==="marketing")return {__r:1,v:(repMarketingTable(L.sub,L.R))}
if(L.cat==="group")return {__r:1,v:(repGroupTable(L.sub,L.R))}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repBuildTable(cat,sub){var L={__this:this,__args:arguments};L.cat=cat;L.sub=sub;var __hs=[__fsc4364,__fsc4365];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
var REP_BIZ_SUBS=["综合营业日报","营业综合指标","当前营业数据","账单查询","收银明细",
 "收银汇总","日报","周报","月报","年报","时段报表","市别报表",
 "渠道占比","桌台翻台","桌台区域","菜品排行","分类销售","滞销菜品","ABC菜单工程","常点菜","菜单汰换",
 "营收科目","结账科目","优惠科目","会员卡营收","团购核销","发票",
 "押金签单挂账","抹零","服务费餐具费","未结账单","取消单",
 "操作日志报表","档口出品","口味做法","套餐","称重","临时菜","沽清",
 "等位","预订到店率","营业时段汇总","单品时段","桌台时段",
 "支付渠道手续费","储值券积分核销明细","预付押金流水","开票税额","异常账单"];

/* ---------- 报表模块：只放营业类报表（员工不显示） ---------- */
function __fsc4361(L){
L.t0=(today());
L.tb=(S.bills.filter(function(b){return !b.voided&&billBizDate(b)===L.t0}));
L.tRev=(L.tb.reduce(function(a,b){return a+(b.paid||0)},0));
L.tCredit=(L.tb.reduce(function(a,b){return a+creditOwedOf(b)},0));
L.h=('<div class="card rep-hero-compact" style="margin:0 0 8px;padding:12px 16px">'
  +'<div class="row" style="gap:28px;flex-wrap:wrap;align-items:center">'
  +'<b style="font-size:17px">报表 · 营业类</b>'
  +'<span>今日实收营业额 <b style="font-size:18px">'+money(L.tRev)+'</b></span>'
  +'<span>今日订单 <b style="font-size:18px">'+L.tb.length+' 单</b></span>'
  +'<span>今日客单价 <b style="font-size:18px">'+(L.tb.length?money(L.tRev/L.tb.length):"—")+'</b></span>'
  +'<span>今日挂账应收（不计实收） <b style="font-size:18px">'+money(L.tCredit)+'</b></span>'
  +'</div></div>');
L._yd=(S.bills.filter(function(b){return !b.voided
   &&billBizDate(b)===daysAgo(1)}));
L._ydRev=(L._yd.reduce(function(a,b){return a+(b.paid||0)},0));
L._retN=(0);L._giftN=(0);
L.tb.forEach(function(b){(b.items||[]).forEach(function(i){
  if(i.status==="returned")L._retN+=i.qty||0;
  if(isGiftItem(i))L._giftN+=i.qty||0})});
L._voidN=(S.bills.filter(function(b){return b.voided
   &&billBizDate(b)===L.t0}).length);
L.h+='<div class="row" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;align-items:center">'
  +'<span class="badge">环比昨日 '+(L._ydRev
    ?Math.round((L.tRev-L._ydRev)/L._ydRev*100)+"%":"—")+'</span>'
  +'<button class="btn" data-act="rep-jump" data-v="退菜明细表">退菜 '+L._retN+'</button>'
  +'<button class="btn" data-act="rep-jump" data-v="赠送明细表">赠菜 '+L._giftN+'</button>'
  +'<button class="btn" data-act="rep-jump" data-v="反结算表">反结算 '+L._voidN+'</button>'
  +'<span class="muted">筛选</span>'
  +'<select id="data-pay-f" aria-label="按支付方式筛选" onchange="dataPayF=this.value;render()"><option value="">全部支付方式</option>'
  +Object.keys(S.bills.reduce(function(m,b){if(b.method)m[b.method]=1;return m},{}))
    .map(function(k){return '<option value="'+esc(k)+'"'
     +(dataPayF===k?" selected":"")+">"+esc(k)+"</option>"}).join("")
  +'</select><select id="data-ctx-f" aria-label="按渠道筛选" onchange="dataCtxF=this.value;render()">'
  +[["","全部渠道"],["table","堂食桌台"],["fast","快餐/自提"],["hold","挂单结账"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +(dataCtxF===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select><button class="btn" data-act="data-filter">查询</button>'
  +((dataPayF||dataCtxF)?'<button class="btn" data-act="data-filter-clear">清除筛选</button>':"")
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="go" data-v="data">营业数据总览</button></div>';
}
function __fsc4362(L){
L._favs=((S.repFavorites||[]).filter(function(x){
   return x.indexOf("biz:")===0}).map(function(x){return x.slice(4)}).filter(function(x){return ["日报","运营基础数据","支付明细表","统计类型销售排行","做法销售表","菜品销售趋势","预订类型统计表"].indexOf(x)<0}));
L.REP_CATS=([["常用菜单",L._favs.length?L._favs
     :["营业审计表","日营业分析表","品项销售排行"]],
   ["营业汇总",["综合营业日报","营业综合指标","当前营业数据","周报","月报","年报","时段报表","市别报表","渠道占比","营业时段汇总","营业基础数据"]],
   ["经营分析报表",["日营业分析表","桌台消费毛利分析表","厅面销售汇总表","沽清汇总表","第三方配送单表","外卖明细表","外卖品项销售表","桌标日营业汇总","门店月度分析表"]],
   ["数据分析平台",["经营诊断表"]],
   ["基础营业报表",["营业审计表","班次审计表","营业明细查询","退菜分析表","退菜明细表","反结算表","反结算明细表","赠送明细表"]],
   ["品项分析报表",["品项类型销售排行","品项销售排行","套餐销售排行","品项做法表","品项规格排行"]],
   ["预订报表",["客户经理统计","预订报表","预订类型报表","客户统计类型","预点菜配菜表"]],
   ["订金管理报表",["订金管理","押金签单挂账","预付押金流水"]],
   ["收银账单",["账单查询","收银明细","收银汇总","营收科目","结账科目","未结账单","会员卡营收","服务费餐具费","抹零"]],
   ["财务报表",["发票","开票税额","支付渠道手续费"]],
   ["菜品销售",["菜品排行","分类销售","滞销菜品","ABC菜单工程","常点菜","菜单汰换","档口出品","口味做法","套餐","单品时段"]],
   ["桌台等位",["桌台翻台","桌台区域","桌台时段","等位","预订到店率"]],
   ["优惠核销",["优惠科目","优惠情况汇总表","单品折扣表","验券汇总表","团购核销","储值券积分核销明细"]],
   ["异常",["取消单","异常账单","异常审计"]],
   ["日志",["操作日志报表"]]]);
window._repCatsBiz=L.REP_CATS;
L.rc=(window.__repCat||"常用菜单");
L._rcOk=(L.REP_CATS.filter(function(c){return c[0]===L.rc
   &&c[1].indexOf(repSubByCat.biz)>=0})[0]);
if(!L._rcOk){L._rcBySub=(L.REP_CATS.filter(function(c){
     return c[1].indexOf(repSubByCat.biz)>=0})[0]);
   if(L._rcBySub)L.rc=window.__repCat=L._rcBySub[0]}
L.rsubs=((L.REP_CATS.filter(function(c){return c[0]===L.rc})[0]||L.REP_CATS[0])[1]);
L._tb=(S.bills.filter(function(b){return !b.voided}));
L._rev=(L._tb.reduce(function(a,b){return a+(b.paid||0)},0));
L._dishMap=({});
L._tb.forEach(function(b){(b.items||[]).forEach(function(i){
  L._dishMap[i.name]=(L._dishMap[i.name]||0)+i.qty})});
L._top=(Object.keys(L._dishMap).sort(function(a,b){return L._dishMap[b]-L._dishMap[a]})[0]||"—");
L._hourMap=({});
}
function __fsc4363(L){
L._tb.forEach(function(b){var hh=String(b.time||"").slice(0,2);
  L._hourMap[hh]=(L._hourMap[hh]||0)+(b.paid||0)});
L._peak=(Object.keys(L._hourMap).sort(function(a,b){return L._hourMap[b]-L._hourMap[a]})[0]||"—");
L._memRev=(L._tb.filter(function(b){return b.memberPhone})
  .reduce(function(a,b){return a+(b.paid||0)},0));
L._diag=("");
if(L.rc==="数据分析平台")L._diag='<div class="card" id="repDiag"><h3>经营诊断</h3><div class="kpi">'
  +'<div class="card"><div class="l">累计营业额</div><div class="v">'+money(L._rev)+"</div></div>"
  +'<div class="card"><div class="l">客单价</div><div class="v">'+(L._tb.length?money(L._rev/L._tb.length):"—")+"</div></div>"
  +'<div class="card"><div class="l">销冠菜品</div><div class="v">'+esc(L._top)+"</div></div>"
  +'<div class="card"><div class="l">高峰时段</div><div class="v">'+esc(L._peak)+":00</div></div>"
  +'<div class="card"><div class="l">会员消费占比</div><div class="v">'
  +(L._rev?Math.round(L._memRev/L._rev*100):0)+"%</div></div>"
  +'<div class="card"><div class="l">券抵扣合计</div><div class="v">'
  +money(L._tb.reduce(function(a,b){return a+(b.memberCouponAmt||0)},0))+"</div></div>"
  +"</div></div>";
L.h+=repSectionHtml("biz",L.rc,L.rsubs,L._diag);
return {__r:1,v:(L.h)}
}
function vReports(){var L={__this:this,__args:arguments};var __hs=[__fsc4361,__fsc4362,__fsc4363];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4360(L){
if(!S.financeExtra)S.financeExtra={};
L.fx=(S.financeExtra);
return {__r:1,v:('<div class="finance-full"><div class="card" id="finSplit"><div class="row"><h3 style="margin:0">分账设置</h3>'
  +'<span class="badge b-gray">支付通道未接通</span></div>'
  +'<div class="mp-form" style="margin-top:12px">'
  +'<label class="f"><span>分账接收方</span><input id="split-name" value="'+esc(L.fx.splitName||"")+'"></label>'
  +'<label class="f"><span>分账比例（%）</span><input id="split-pct" type="number" value="'+(L.fx.splitPct||0)+'"></label>'
  +'<label class="f"><span>结算周期</span><select id="split-cycle">'
  +["T+1","T+7","月结"].map(function(x){return "<option"+(L.fx.splitCycle===x?" selected":"")+">"+x+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="gap:16px;margin-top:10px">'
  +'<label class="switch"><input type="checkbox" id="split-on"'+(L.fx.splitOn?" checked":"")+'> 开启分账</label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="finance-extra-save">保存分账</button></div></div>'
  +'<div class="card" id="finEReceipt"><h3>电子小票 · 扫码开发票</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>开票税号</span><input id="inv-taxno" value="'+esc(L.fx.taxNo||"")+'"></label>'
  +'<label class="f"><span>发票抬头</span><input id="inv-title" value="'+esc(L.fx.invTitle||"")+'"></label>'
  +'<label class="f"><span>税率（%）</span><input id="inv-rate" type="number" value="'+(L.fx.taxRate==null?6:L.fx.taxRate)+'"></label>'
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="ereceipt-on"'+(L.fx.eReceipt?" checked":"")+'> 电子小票</label>'
  +'<label class="switch"><input type="checkbox" id="einv-on"'+(L.fx.eInvoice?" checked":"")+'> 扫码开发票</label>'
  +'<span class="badge b-gray">'+(invoiceChannelReady()?"通道已配置待联调":"税务通道未接通")+'</span></div>'
  +(function(){var ch=ensureInvoiceCfg().invoiceChannel;
    var _recs=S.invoiceRecords||[];
    var _net=_recs.reduce(function(a,r){return a+(r.amount||0)},0);
    return '<div class="mp-form" style="margin-top:12px">'
    +'<label class="f"><span>电子发票服务商</span><select id="invch-provider">'
    +[["","未接通"],["乐企","乐企"],["航信","航信"],["百望","百望"],["诺诺","诺诺"],["自定义","自定义"]]
      .map(function(x){return '<option value="'+x[0]+'"'+(ch.provider===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>发票类型</span><select id="invch-type">'
    +["数电普通发票","数电专用发票","增值税普通发票","增值税专用发票"]
      .map(function(x){return "<option"+(ch.type===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>接口地址</span><input id="invch-url" value="'+esc(ch.apiUrl||"")+'" placeholder="服务商接口地址"></label>'
    +'<label class="f"><span>AppKey</span><input id="invch-key" value="'+esc(ch.appKey||"")+'"></label>'
    +'<label class="f"><span>接口密钥</span><input id="invch-secret" type="password" value="" placeholder="'
    +(ch.appSecret?"已保存，不回显；要改才填新的":"服务商给的密钥")+'"></label></div>'
    +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
    +'<label class="switch"><input type="checkbox" id="invch-auto"'+(ch.auto?" checked":"")+'> 结账勾选后自动登记开票</label>'
    +'<span class="muted">发票记录 '+_recs.length+' 条 · 已开票净额 '+money(_net)+' · 一单一发票，红冲在账单里</span></div>'})()
  +'<div class="row" style="margin-top:12px;gap:10px"><button class="btn pri" data-act="finance-extra-save">保存</button>'
  +'<button class="btn" data-act="invoice-channel-test">测试通道</button></div></div>'
  +repSectionHtml("finance","财务报表",
  ["利润表","现金流量表","支付汇总","应收挂账","应付账款","费用支出",
   "税费汇总","发票汇总","工资成本","食材成本率","毛利分析","日结交班",
   "退款汇总","优惠汇总","储值负债","收入构成"])+"</div>")}
}
function vFinance(){var L={__this:this,__args:arguments};var __hs=[__fsc4360];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
