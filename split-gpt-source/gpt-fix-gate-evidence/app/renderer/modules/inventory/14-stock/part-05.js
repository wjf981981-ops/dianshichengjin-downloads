/* split-deep2: modules/inventory/14-stock.js 第3046-3275行 (part 5/6), 须按 loader 顺序加载, 函数体逐字未改 */
function stkSetExtraHtml(){
 var z=stk2Ensure();
 var low=S.inventory.filter(function(i){return (i.qty||0)<=(i.warn||0)}).length;
 var h='<div class="card" id="stkWork"><h3>工作台</h3>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+S.inventory.length+' 种</div><div class="l">原料种类</div></div>'
  +'<div><div class="v">'+low+' 项</div><div class="l">低库存</div></div>'
  +'<div><div class="v">'+z.reqs.filter(function(r){
    return r.status==="待采购"}).length+' 单</div><div class="l">待采购申购</div></div>'
  +'<div><div class="v">'+S.purchaseOrders.filter(function(p){
    return p.status==="待到货"}).length+' 单</div><div class="l">待到货采购</div></div></div>'
  +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
  +'<button class="btn pri" data-act="stock-tab" data-v="req-new">新增申购单</button>'
  +'<button class="btn pri" data-act="po-open">新建采购</button>'
  +'<button class="btn" data-act="stock-tab" data-v="buy">采购入库</button>'
  +'<button class="btn" data-act="stock-tab" data-v="count">库存盘点</button>'
  +'<button class="btn" data-act="stock-tab" data-v="rep:库存总览">库存报表</button>'
  +"</div></div>";
 var cc=S.dishes.filter(function(d){return costCardOf(d).has}).length;
 h+='<div class="card" id="stkCostMgmt"><h3>成本卡管理</h3>'
  +'<div class="mp-row"><div class="mp-main">已设成本卡菜品</div><b>'
  +cc+" / "+S.dishes.length+' 道</b></div>'
  +'<div class="row" style="margin-top:12px;gap:8px">'
  +'<button class="btn pri big" data-act="stock-tab" data-v="cost">打开成本卡</button>'
  +'<button class="btn" data-act="cc-export">导出成本卡 Excel</button></div></div>';
 h+='<div class="card" id="stkSellers"><h3>外销人管理</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<input id="s2-seller-name" placeholder="外销人名" style="width:200px">'
  +'<input id="s2-seller-phone" placeholder="电话" style="width:180px">'
  +'<button class="btn pri" data-act="stk2-seller-add">＋ 新增外销人</button></div>'
  +z.sellers.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
     +'<div class="muted">'+esc(maskPhone(x.phone||""))+"</div></div>"
     +'<button class="mini red" data-act="stk2-seller-del" data-id="'+x.id+'">删除</button></div>'}).join("")
  +"</div>";
 h+='<div class="card" id="stkCountTpl"><h3>盘点单模板</h3>'
  +'<label class="f"><span>模板名</span><input id="s2-tpl-name"></label>'
  +stk2RowsHtml(null)
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-tpl-save" data-v="countTpls">保存盘点单模板</button></div>'
  +(z.countTpls||[]).map(function(t){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(t.name)+"</b>"
     +'<div class="muted">'+t.items.map(function(x){
       return esc(x.name)}).join("、")+"</div></div>"
     +'<button class="btn pri" data-act="stk2-count-tpl-apply" data-id="'+t.id+'">套用盘点</button>'
     +'<button class="mini red" data-act="stk2-tpl-del" data-v="countTpls" data-id="'+t.id+'">删除</button></div>'}).join("")
  +"</div>";
 h+='<div class="card" id="stkReplace"><h3>替换方案</h3>'
  +'<div class="mp-form"><label class="f"><span>原原料</span><select id="s2-rep-from">'
  +stk2ItemOpts("")+'</select></label>'
  +'<label class="f"><span>替换为</span><select id="s2-rep-to">'
  +stk2ItemOpts("")+'</select></label>'
  +'<label class="f"><span>换算比例</span><input id="s2-rep-rate" type="number" step="0.1" value="1"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-replace-save">保存替换方案</button></div>'
  +z.replace.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.from)
     +" → "+esc(x.to)+'</b><div class="muted">比例 '+x.rate+"</div></div>"
     +'<button class="btn pri" data-act="stk2-replace-apply" data-id="'+x.id+'">替换成本卡</button>'
     +'<button class="mini red" data-act="stk2-replace-del" data-id="'+x.id+'">删除</button></div>'}).join("")
  +"</div>";
 return h}
function stkRepSum(rows,idxs){
 return idxs.map(function(i){
  return rows.reduce(function(a,r){return a+(+r[i]||0)},0)})}
function __fsc103887(__fsL103886){
__fsL103886.invOf=function invOf(n){return S.inventory.filter(function(i){return i.name===n})[0]};
__fsL103886.ledRows=function ledRows(re){
  return __fsL103886.led.filter(function(x){return re.test(x.type||"")})
   .map(function(x){return [x.time||"",x.type||"",x.name||"",
    Math.abs(x.qty||0),x.unit||"",Math.abs(x.amt||0),x.note||""]})};
__fsL103886.ledTable=function ledTable(re){
  var rows=__fsL103886.ledRows(re);
  return {cols:["时间","类型","原料","数量","单位","金额","备注"],rows:rows,
   total:["累计","","",stkRepSum(rows,[3])[0],"",stkRepSum(rows,[5])[0],""]}};
}
function __fsc103888(__fsL103886){
__fsL103886.byItem=function byItem(re){
  var m={};__fsL103886.led.filter(function(x){return re.test(x.type||"")})
   .forEach(function(x){var k=x.name||"未命名";
    if(!m[k])m[k]={qty:0,amt:0,n:0};
    m[k].qty+=Math.abs(x.qty||0);m[k].amt+=Math.abs(x.amt||0);m[k].n++});
  return Object.keys(m).map(function(k){var inv=__fsL103886.invOf(k);
   return [k,inv?inv.cat||"":"",inv?inv.unit||"":"",m[k].n,m[k].qty,m[k].amt]})
   .sort(function(a,b){return b[5]-a[5]})};
__fsL103886.itemTable=function itemTable(re){
  var rows=__fsL103886.byItem(re);
  return {cols:["原料","分类","单位","单次数","数量","金额"],rows:rows,
   total:["累计","","",stkRepSum(rows,[3])[0],stkRepSum(rows,[4])[0],
    stkRepSum(rows,[5])[0]]}};
}
function __fsp103889(__fsL103886){return (S.inventory.filter(function(i){
   return (i.qty||0)<=(i.warn||0)*2||(i.maxQty&&(i.qty||0)>i.maxQty)}))}
function __fsp103890(__fsL103886){return (function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
    i.warn||0,i.maxQty||0,(i.qty||0)<=(i.warn||0)?"低于下限":"高于上限",
    i.supplier||""]})}
function __fsc103891(__fsL103886){
__fsL103886.rows=(__fsp103889(__fsL103886).map(__fsp103890(__fsL103886)));
return {__r:1,v:({cols:["原料","分类","单位","当前库存","下限","上限","状态","供应商"],
   rows:__fsL103886.rows,total:["累计","","",stkRepSum(__fsL103886.rows,[3])[0],"","",
    __fsL103886.rows.length+" 项预警",""]})};
}
function __fsc103893(__fsL103886){
stk2Ensure();
__fsL103886.z=(S.stk2);
if(/部门进销存/.test(__fsL103886.sub)||__fsL103886.sub==="部门损益表"||__fsL103886.sub==="部门入库汇总"){
  __fsL103886.depts=(S.stockDepts||["后厨"]);
  __fsL103886.rows=(__fsL103886.depts.map(function(d){
   var dl=__fsL103886.led.filter(function(x){
    return String(x.note||"").indexOf(d)>=0||x.dept===d});
   var inn=dl.filter(function(x){return /入库|退料/.test(x.type||"")})
    .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
   var out=dl.filter(function(x){return /出库|领料|扣减/.test(x.type||"")})
    .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
   var loss=dl.filter(function(x){return /损耗|报损/.test(x.type||"")})
    .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
   return [d,dl.length,inn,out,loss,inn-out-loss]}));
  return {__r:1,v:({cols:["部门","单据数","入库金额","出库金额","损耗金额","结余金额"],
   rows:__fsL103886.rows,total:["累计",stkRepSum(__fsL103886.rows,[1])[0],stkRepSum(__fsL103886.rows,[2])[0],
    stkRepSum(__fsL103886.rows,[3])[0],stkRepSum(__fsL103886.rows,[4])[0],stkRepSum(__fsL103886.rows,[5])[0]]})};}
}
function __fsc103894(__fsL103886){
if(__fsL103886.sub==="固定资产一览表"){
  __fsL103886.rows=((__fsL103886.z.fixed||[]).map(function(x){
   return [x.name||"",x.qty||0,x.amount||0,x.date||""]}));
  if(!__fsL103886.rows.length)__fsL103886.rows=S.inventory.filter(function(i){
   return /餐具|耗材|设备/.test(i.cat||"")}).map(function(i){
   return [i.name,i.qty||0,(i.qty||0)*(i.cost||0),i.expire||""]});
  return {__r:1,v:({cols:["资产/原料","数量","金额","日期/效期"],rows:__fsL103886.rows,
   total:["累计",stkRepSum(__fsL103886.rows,[1])[0],stkRepSum(__fsL103886.rows,[2])[0],""]})};}
}
function __fsc103895(__fsL103886){
if(__fsL103886.sub==="收料汇总表"||__fsL103886.sub==="供应商供货汇总表"
  ||__fsL103886.sub==="供应商进货品项汇总表")return {__r:1,v:(__fsL103886.itemTable(/入库|验货/))};
if(__fsL103886.sub==="供应商供货类别汇总表"){
  __fsL103886.m=({});__fsL103886.led.filter(function(x){return /入库/.test(x.type||"")})
   .forEach(function(x){var inv=__fsL103886.invOf(x.name);
    var k=((inv&&inv.supplier)||"未记录供应商")+" / "+((inv&&inv.cat)||"其他");
    if(!__fsL103886.m[k])__fsL103886.m[k]={qty:0,amt:0,n:0};
    __fsL103886.m[k].qty+=Math.abs(x.qty||0);__fsL103886.m[k].amt+=Math.abs(x.amt||0);__fsL103886.m[k].n++});
  __fsL103886.rows=(Object.keys(__fsL103886.m).map(function(k){
   return [k,__fsL103886.m[k].n,__fsL103886.m[k].qty,__fsL103886.m[k].amt]}));
  return {__r:1,v:({cols:["供应商 / 类别","单次数","数量","金额"],rows:__fsL103886.rows,
   total:["累计",stkRepSum(__fsL103886.rows,[1])[0],stkRepSum(__fsL103886.rows,[2])[0],
    stkRepSum(__fsL103886.rows,[3])[0]]})};}
}
function __fsc103896(__fsL103886){
if(__fsL103886.sub==="单据明细表"||__fsL103886.sub==="原料收发存明细表"
  ||__fsL103886.sub==="原料区间明细表"||__fsL103886.sub==="操作记录")return {__r:1,v:(__fsL103886.ledTable(/./))};
if(__fsL103886.sub==="重点原料监控表"||__fsL103886.sub==="原料采购警戒表"
  ||__fsL103886.sub==="部门上下限警戒表"){var __fso103892=__fsc103891(__fsL103886);if(__fso103892&&(__fso103892.__r||__fso103892.__b||__fso103892.__c))return __fso103892;}
}
function __fsc103897(__fsL103886){
if(__fsL103886.sub==="原料价格变动表"||__fsL103886.sub==="原料定价变动表"){
  __fsL103886.rows=(__fsL103886.z.prices.map(function(x){
   return [x.date,x.item,x.supplier,x.kind,x.price]}));
  return {__r:1,v:({cols:["日期","原料","供应商","类型","价格"],rows:__fsL103886.rows,
   total:["累计","","","",__fsL103886.rows.length+" 条"]})};}
if(__fsL103886.sub==="原料明细表"||__fsL103886.sub==="理论库存表"){
  __fsL103886.rows=(S.inventory.map(function(i){
   return [i.name,i.cat||"",i.unit||"",i.qty||0,i.cost||0,
    (i.qty||0)*(i.cost||0),i.supplier||"",i.expire||""]})
   .sort(function(a,b){return b[5]-a[5]}));
  return {__r:1,v:({cols:["原料","分类","单位","库存数量","成本价","库存金额","供应商","效期"],
   rows:__fsL103886.rows,total:["累计","","",stkRepSum(__fsL103886.rows,[3])[0],"",
    stkRepSum(__fsL103886.rows,[5])[0],"",""]})};}
}
function __fsc103898(__fsL103886){
if(__fsL103886.sub==="原料报损表")return {__r:1,v:(__fsL103886.itemTable(/损耗|报损|报废/))};
if(__fsL103886.sub==="成本卡查看表"){
  __fsL103886.rows=(S.dishes.map(function(d){var c=costCardCalc(d);
   return [d.name,d.cat||"",d.price||0,c.has?c.total:0,
    c.has?(d.price||0)-c.total:0,c.has?"已设":"未设"]}));
  return {__r:1,v:({cols:["菜品","分类","售价","成本卡成本","毛利","成本卡"],rows:__fsL103886.rows,
   total:["累计","",stkRepSum(__fsL103886.rows,[2])[0],stkRepSum(__fsL103886.rows,[3])[0],
    stkRepSum(__fsL103886.rows,[4])[0],__fsL103886.rows.filter(function(r){
     return r[5]==="已设"}).length+" 道已设"]})};}
}
function __fsc103899(__fsL103886){
if(__fsL103886.sub==="门店成本分析表"||__fsL103886.sub==="成本一览分析表"
  ||__fsL103886.sub==="类别成本一览分析表"||__fsL103886.sub==="菜品销售成本分析表"
  ||__fsL103886.sub==="菜品利润测算表"){
  __fsL103886.ds=(repDishAgg(__fsL103886.cur));
  if(__fsL103886.sub==="类别成本一览分析表"){
   __fsL103886.m2=({});__fsL103886.ds.forEach(function(d){var k=d.cat||"其他";
    if(!__fsL103886.m2[k])__fsL103886.m2[k]={qty:0,rev:0,cost:0};
    __fsL103886.m2[k].qty+=d.qty;__fsL103886.m2[k].rev+=d.rev;__fsL103886.m2[k].cost+=d.cost});
   __fsL103886.rows=(Object.keys(__fsL103886.m2).map(function(k){
    return [k,__fsL103886.m2[k].qty,__fsL103886.m2[k].rev,__fsL103886.m2[k].cost,__fsL103886.m2[k].rev-__fsL103886.m2[k].cost]}));
   return {__r:1,v:({cols:["分类","销量","销售额","成本金额","毛利金额"],rows:__fsL103886.rows,
    total:["累计",stkRepSum(__fsL103886.rows,[1])[0],stkRepSum(__fsL103886.rows,[2])[0],
     stkRepSum(__fsL103886.rows,[3])[0],stkRepSum(__fsL103886.rows,[4])[0]]})};}
  __fsL103886.rows=(__fsL103886.ds.map(function(d){
   return [d.name,d.cat,d.qty,d.rev,d.cost,d.rev-d.cost,
    d.rev?(d.rev-d.cost)/d.rev*100:0]}).sort(function(a,b){return b[5]-a[5]}));
  return {__r:1,v:({cols:["菜品","分类","销量","销售额","成本金额","毛利金额","毛利率"],
   rows:__fsL103886.rows,total:["累计","",stkRepSum(__fsL103886.rows,[2])[0],
    stkRepSum(__fsL103886.rows,[3])[0],stkRepSum(__fsL103886.rows,[4])[0],
    stkRepSum(__fsL103886.rows,[5])[0],0]})};}
if(__fsL103886.sub==="门店日成本分析(采销比)"){
  __fsL103886.rev=(__fsL103886.cur.reduce(function(a,b){return a+(b.paid||0)},0));
  __fsL103886.purch=(__fsL103886.led.filter(function(x){return /入库/.test(x.type||"")})
   .reduce(function(a,x){return a+Math.abs(x.amt||0)},0));
  __fsL103886.rows=([[repRangeLabel(),__fsL103886.rev,__fsL103886.purch,__fsL103886.rev?__fsL103886.purch/__fsL103886.rev*100:0]]);
  return {__r:1,v:({cols:["期间","销售额","采购入库金额","采销比"],rows:__fsL103886.rows,
   total:["累计",__fsL103886.rev,__fsL103886.purch,__fsL103886.rev?__fsL103886.purch/__fsL103886.rev*100:0]})};}
}
function __fsc103900(__fsL103886){
if(__fsL103886.sub==="退货出库表")return {__r:1,v:(__fsL103886.ledTable(/退货/))};
if(__fsL103886.sub==="库存盘点表"||__fsL103886.sub==="抽盘统计表"||__fsL103886.sub==="抽盘原料损益表"
  ||__fsL103886.sub==="门店抽盘分析表")return {__r:1,v:(__fsL103886.ledTable(/盘点|抽盘/))};
if(__fsL103886.sub==="外销单统计表"||__fsL103886.sub==="外销统计汇总表"
  ||__fsL103886.sub==="外销明细表")return {__r:1,v:(__fsL103886.ledTable(/外销/))};
if(__fsL103886.sub==="单据删除历史表"){
  __fsL103886.rows=(__fsL103886.z.deletedDocs.map(function(x){
   return [x.time,x.no,x.name,x.total,x.by||""]}));
  return {__r:1,v:({cols:["删除时间","单号","单据","金额","经办人"],rows:__fsL103886.rows,
   total:["累计","","",stkRepSum(__fsL103886.rows,[3])[0],""]})};}
if(__fsL103886.sub==="原料损益表"){
  __fsL103886.rows=(__fsL103886.byItem(/损耗|报损|盘点|抽盘/));
  return {__r:1,v:({cols:["原料","分类","单位","单次数","损益数量","损益金额"],
   rows:__fsL103886.rows,total:["累计","","",stkRepSum(__fsL103886.rows,[3])[0],
    stkRepSum(__fsL103886.rows,[4])[0],stkRepSum(__fsL103886.rows,[5])[0]]})};}
if(__fsL103886.sub==="供应商验货校验表")return {__r:1,v:(__fsL103886.ledTable(/验货/))};
}
function __fsc103901(__fsL103886){
if(__fsL103886.sub==="供应商对账报表"){
  __fsL103886.m3=({});S.purchaseOrders.forEach(function(p){
   var k=p.supplier||"未记录供应商";
   if(!__fsL103886.m3[k])__fsL103886.m3[k]={n:0,amt:0,paid:0};
   var a=typeof poReceivedAmount==="function"?poReceivedAmount(p):0;
   __fsL103886.m3[k].n++;__fsL103886.m3[k].amt+=a;__fsL103886.m3[k].paid+=p.payAmt!=null?p.payAmt:(p.payStatus==="已付"?a:0)});
  __fsL103886.rows=(Object.keys(__fsL103886.m3).map(function(k){
   return [k,__fsL103886.m3[k].n,__fsL103886.m3[k].amt,__fsL103886.m3[k].paid,__fsL103886.m3[k].amt-__fsL103886.m3[k].paid]}));
  return {__r:1,v:({cols:["供应商","采购单数","采购金额","已付金额","未付金额"],
   rows:__fsL103886.rows,total:["累计",stkRepSum(__fsL103886.rows,[1])[0],
    stkRepSum(__fsL103886.rows,[2])[0],stkRepSum(__fsL103886.rows,[3])[0],
    stkRepSum(__fsL103886.rows,[4])[0]]})};}
if(__fsL103886.sub==="调拨出库表"||__fsL103886.sub==="门店调拨表")return {__r:1,v:(__fsL103886.ledTable(/调拨/))};
if(__fsL103886.sub==="门店退货表")return {__r:1,v:(__fsL103886.ledTable(/调拨退货|退货/))};
if(__fsL103886.sub==="半成品加工分析表")return {__r:1,v:(__fsL103886.ledTable(/半成品|加工/))};
}
function __fsc103902(__fsL103886){
if(__fsL103886.sub==="商品进销存汇总表"){
  __fsL103886.rows=(S.inventory.filter(function(i){
   return /酒水|饮料|零售|商品/.test((i.cat||"")+(i.cat1||""))})
   .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
    i.cost||0,(i.qty||0)*(i.cost||0)]}));
  return {__r:1,v:({cols:["商品","分类","单位","库存数量","成本价","库存金额"],
   rows:__fsL103886.rows,total:["累计","","",stkRepSum(__fsL103886.rows,[3])[0],"",
    stkRepSum(__fsL103886.rows,[5])[0]]})};}
}
function __fsc103903(__fsL103886){
if(__fsL103886.sub==="门店交易记录"){
  __fsL103886.rows=(__fsL103886.cur.map(function(b){
   return [b.date||"",b.id||"",b.label||"",b.method||"",b.paid||0]}));
  return {__r:1,v:({cols:["日期","单号","桌台","支付方式","实收金额"],rows:__fsL103886.rows,
   total:["累计","","","",stkRepSum(__fsL103886.rows,[4])[0]]})};}
return {__r:1,v:({cols:["项目","数量","金额"],rows:[],total:["累计",0,0]})};
}
function stkRepExtra(sub,led,cur){var __fsL103886={__this:this,__args:arguments};__fsL103886.sub=sub;__fsL103886.led=led;__fsL103886.cur=cur;var __hs=[__fsc103887,__fsc103888,__fsc103893,__fsc103894,__fsc103895,__fsc103896,__fsc103897,__fsc103898,__fsc103899,__fsc103900,__fsc103901,__fsc103902,__fsc103903];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103886);if(__o&&__o.__r)return __o.v}}
var STK2_TABS=["req-new","req-hist","req-tpl","req-warn","po-new","po-hist","po-tpl","po-forecast","po-bid","po-contract","price-new","price-quote","price-cur","price-hist","price-tpl","price-table","chain-transfer","chain-check","chain-return","inv-opening","inv-comp-tax","inv-comp","inv-move","inv-dept-transfer","inv-po-return","inv-dept-return","inv-sale-out","inv-ext-sale","inv-sale-return","inv-semi-in","inv-auto-out","inv-semi","inv-multi","inv-multi-tpl","inv-other-out","inv-other-in","inv-close-out","inv-spot","inv-sup-check","inv-sale-import","inv-outsource","inv-pick","inv-trace","inv-qc","acct-period","acct-close","acct-reopen","acct-opening","acct-count-price","acct-invoice","acct-aging","exp-set","exp-types","exp-list","exp-audit","exp-petty","exp-detail","mall-stores","mall-groups","mall-imgs"];
