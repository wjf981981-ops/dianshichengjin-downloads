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
function stockCloseCalc(month){
 ensureStockCfg();
 var inAmt=0,outAmt=0,lossAmt=0,adjAmt=0,cogs=0,issueAmt=0;
 S.stockLedger.forEach(function(x){
  if(String(x.time||"").slice(0,7)!==month)return;
  var inv=invByName(x.name);
  var amt=x.amt!=null?x.amt:x.qty*(inv?inv.cost||0:0);
  if(/入库|退料|退菜回库|销售退货|验货单据/.test(x.type)&&x.type!=="入库反审核")inAmt+=amt;
  else if(x.type==="售出扣减"){outAmt+=-amt;cogs+=-amt}
  else if(x.type==="领料出库"){outAmt+=-amt;issueAmt+=-amt}
  else if(/出库|外销单|委外加工|门店调拨|调拨退货/.test(x.type))outAmt+=-amt;
  else if(x.type==="损耗")lossAmt+=-amt;
  else if(x.type==="采购退货"){lossAmt+=-amt;
   /* 退货按采购价计应付、库存按加权成本出，差额进调整项保持月结恒等 */
   if(x.costAmt!=null)adjAmt+=(-amt-x.costAmt)}
  else if(x.type==="盘点调整"||x.type==="导入更新")adjAmt+=amt});
 var closing=S.inventory.reduce(function(n,i){
  return n+i.qty*(i.cost||0)},0);
 /* 结已结束的月份：期末取月末值，当前库存倒回月末后流水 */
 if(month<localToday().slice(0,7)){
  var mend=monthEndOf(month);
  (S.stockLedger||[]).concat(S.stockLedgerArchive||[]).forEach(function(x){
   if(String(x.time||"").slice(0,10)<=mend)return;
   var inv2=invByName(x.name);
   var dAmt=x.type==="采购退货"
     ?-(x.costAmt!=null?x.costAmt:-(x.amt||0))
     :(x.amt!=null?x.amt:(x.qty||0)*(inv2?inv2.cost||0:0));
   closing-=dAmt})}
 var prev=(S.stockCloses||[]).filter(function(c){
   return c.month===prevMonthOf(month)&&!c.provisional})
  .sort(function(a,b){return a.month<b.month?1:-1})[0];
 var opening;
 if(prev)opening=prev.closing;
 else if(S.stockOpening&&String(S.stockOpening.date||"").slice(0,7)===month)
  opening=S.stockOpening.total||0;
 else opening=closing-(inAmt-outAmt-lossAmt+adjAmt);
 return {month:month,provisional:stockCloseProvisional(month),
  status:stockCloseProvisional(month)?"暂估（未到月底，可重算）":"已月结",
  opening:r2(opening),inAmt:r2(inAmt),
  outAmt:r2(outAmt),issueAmt:r2(issueAmt),lossAmt:r2(lossAmt),
  adjAmt:r2(adjAmt),closing:r2(closing),cogs:r2(cogs),
  openingFrom:prev?"上月月结期末"
   :(S.stockOpening&&String(S.stockOpening.date||"").slice(0,7)===month
     ?"期初建账":"按流水倒推")}}
function poReceivedAmount(p){
 /* 分批验收改价：按每批实际验收价累计（acceptances），再减已退货额；
    无验收记录的旧单按净实收×单价 */
 if(Array.isArray(p.acceptances)&&p.acceptances.length){
  var sum=0;
  p.acceptances.forEach(function(a){(a.items||[]).forEach(function(x){
   sum+=(x.ok||0)*(x.price||0)})});
  return Math.round((sum-(p.returnAmt||0))*100)/100}
 return (p.items||[]).reduce(function(n,x){
  return n+(x.receivedQty||0)*(x.price||0)},0)}
/* 供应商比价：每家只取最新一次报价（按到货/下单时间，取消驳回不算） */
function supplierLatestPrices(){
 ensureStockCfg();var map={};
 S.purchaseOrders.forEach(function(po){
  if(po.status==="已取消"||po.status==="已驳回")return;
  var at=String(po.receivedAt||po.createdAt||"");
  (po.items||[]).forEach(function(x){
   if(!(x.price>0))return;
   if(!map[x.name])map[x.name]={};
   var old=map[x.name][po.supplier];
   if(!old||at>old.at)map[x.name][po.supplier]={price:x.price,at:at,no:po.no||""}})});
 return map}
/* 理论 vs 实际：理论=售出扣减（已含成本卡标准损耗/出成率）；
   实际=售出扣减+额外登记损耗+盘点净亏。登记损耗里「操作损耗」已含在理论里、
   「盘点差异」已含在盘点调整里，这两类不再重复计入实际，避免双算 */
function stockTheoAct(from){
 ensureStockCfg();var theo={},act={};
 S.stockLedger.forEach(function(x){
  if(String(x.time||"").slice(0,10)<from)return;
  var key=x.invId||x.name;
  if(x.type==="售出扣减"){theo[key]=(theo[key]||0)-x.qty;
   act[key]=(act[key]||0)-x.qty}
  else if(x.type==="损耗"){
   if(x.note==="操作损耗"||x.note==="盘点差异")return;
   act[key]=(act[key]||0)-x.qty}
  else if(x.type==="盘点调整")act[key]=(act[key]||0)-x.qty});
 var keys={};Object.keys(theo).forEach(function(k){keys[k]=1});
 Object.keys(act).forEach(function(k){keys[k]=1});
 return Object.keys(keys).map(function(k){
  var inv=invById(k)||invByName(k);
  var t=r2(theo[k]||0),a=r2(act[k]||0),diff=r2(a-t);
  return {name:inv?inv.name:k,unit:inv?inv.unit:"",
   theo:t,act:a,diff:diff,
   rate:t?Math.round(diff/t*1000)/10:null,
   amt:r2(diff*(inv?inv.cost||0:0))}})
  .filter(function(r){return r.theo||r.act})
  .sort(function(a,b){return Math.abs(b.amt)-Math.abs(a.amt)})}
/* 流水筛选：类型/关键词/日期范围/操作人/仓库，列表与导出共用同一口径 */
function ledgerFiltered(){
 ensureStockCfg();
 return S.stockLedger.filter(function(x){
  if(ledgerType!=="全部"&&x.type!==ledgerType)return false;
  var d=String(x.time||"").slice(0,10);
  if(ledgerFrom&&d<ledgerFrom)return false;
  if(ledgerTo&&d>ledgerTo)return false;
  if(ledgerBy!=="全部"&&(x.by||"")!==ledgerBy)return false;
  if(ledgerWh!=="全部"){
   var inv=invById(x.invId)||invByName(x.name);
   if((x.wh||(inv?inv.warehouse:"")||"")!==ledgerWh)return false}
  if(ledgerQ&&x.name.indexOf(ledgerQ)<0
   &&(x.note||"").indexOf(ledgerQ)<0
   &&(x.no||"").indexOf(ledgerQ)<0
   &&(x.by||"").indexOf(ledgerQ)<0)return false;
  return true})}
function supplierRecon(){
 ensureStockCfg();
 return S.suppliers.map(function(s){
  var pos=S.purchaseOrders.filter(function(p){
   return p.supplier===s.name
    &&(p.status==="已到货"||p.status==="部分到货")});
  var bought=pos.reduce(function(t,p){
   return t+poReceivedAmount(p)},0);
  var paid=pos.reduce(function(t,p){
    return t+(p.payAmt!=null?p.payAmt
     :(p.payStatus==="已付"?poReceivedAmount(p):0))},0);
  var returned=pos.reduce(function(t,p){
   return t+(p.returnAmt||0)},0);
  var pending=S.purchaseOrders.filter(function(p){
   return p.supplier===s.name&&p.status==="待到货"}).length;
  var refundDue=pos.reduce(function(t,p){
   var pd=p.payAmt!=null?p.payAmt
    :(p.payStatus==="已付"?poReceivedAmount(p):0);
   return t+Math.max(0,pd-poReceivedAmount(p))},0);
  return {s:s,n:pos.length,pending:pending,bought:r2(bought),
   paid:r2(paid),owe:r2(Math.max(0,bought-paid)),returned:r2(returned),
   refundDue:r2(refundDue)}})}

var catOpen={};
function railIcon(n){
 var m=[["查询|总览|档案","🔎"],["采购|入库|订货","📦"],["出库|领料|调拨|配送","🚚"],["盘点","🧮"],
 ["成本|财务|工资|提成|账","💰"],["报表|分析|建议","📊"],["设置|维护","⚙️"],["员工|人员|账号|权限","👥"],
 ["排班|考勤|预订|日历","🗓️"],["操作|记录|日志","📝"],["门店|店面|桌台","🏪"],["菜单|菜谱|菜品","🍽️"],
 ["营销|活动|优惠|团购","🎟️"],["会员|客户|等级","💎"],["库存|供应","📦"],["通讯|消息|通知","💬"],
 ["主题|配色|品牌|店名","🎨"],["布局|排列|磁贴","🧩"],["音效|语音","🔊"],["名字|头像|表情","😊"],
 ["打印","🖨️"],["设备|网络","📡"],["销售|宴会","🎉"],["安全|加密","🔒"],["工具","🛠️"],["蛋糕|现烤|烘焙","🎂"],["称重","⚖️"]];
 for(var i=0;i<m.length;i++)if(new RegExp(m[i][0]).test(n))return m[i][1];
 return "◆"}
function openTabsHtml(key,cur,act){
 return "";/* 重复快捷行已去（老公2026-12-20）：只留上面页面头标签，左栏分类仍在 */}
function catRailHtml(key,cats,cur,act,curCat){
 if(!window._openTabs)window._openTabs={};
 var _lbl=null;
 cats.forEach(function(c){c[1].forEach(function(x){
  if(x[0]===cur)_lbl=x[1]})});
 if(_lbl){var _tabs=window._openTabs[key]
   ||(window._openTabs[key]=[]);
  if(!_tabs.some(function(t){return t.v===cur})){
   _tabs.push({v:cur,label:_lbl});
   if(_tabs.length>8)_tabs.shift()}}
 var open=null;
 cats.forEach(function(c){c[1].forEach(function(x){
   if(x[0]===cur&&(!curCat||curCat===c[0]))open=c[0]})});
 /* 去掉展开：每个分类下面的子项直接全列，点哪个进哪个 */
 return '<div class="cat-rail'+(key==="stock"?" cat-rail-stock":"")+'">'+cats.map(function(c){
  var subs=c[1],onCat=open===c[0];
  if(subs.length===1){var x=subs[0];
   return '<button class="cat-btn cat-sub rail-merged'+(onCat?" on":"")
    +'" data-act="'+act+'" data-v="'+x[0]+'"'
    +(key.indexOf("rep:")===0?' data-cat="'+key.slice(4)+'"':"")
    +railAttrs(x[1]===c[0]?x[1]:c[0]+" · "+x[1],x[1])+">"
    +railLabel(x[1])+"</button>"}
  return '<button class="cat-btn'+(onCat?" on":"")
   +'" data-act="cat-toggle" data-k="'+key+'" data-v="'+c[0]+'"'
   +railAttrs(c[0])+">"+railLabel(c[0])+"</button>"
   +'<div class="cat-subs">'+subs.map(function(x){
     return '<button class="cat-sub'+(cur===x[0]&&(!curCat||curCat===c[0])?" on":"")
      +'" data-act="'+act+'" data-v="'+x[0]+'"'
      +(key.indexOf("rep:")===0?' data-cat="'+key.slice(4)+'"':"")
      +railAttrs(x[1])+">"+railLabel(x[1])+"</button>"}).join("")+"</div>"
 }).join("")+'</div>'}
var STK_REP_MAIN=["部门进销存汇总表","部门进销存数量表","部门进销存明细表","部门进销存统计表","部门入库汇总","固定资产一览表","收料汇总表","单据明细表","供应商供货汇总表","供应商供货类别汇总表","重点原料监控表","原料收发存明细表","原料价格变动表","原料明细表","原料采购警戒表","部门上下限警戒表","原料报损表","成本卡查看表","门店成本分析表","门店日成本分析(采销比)","退货出库表","库存盘点表","抽盘统计表","外销单统计表","单据删除历史表","外销统计汇总表","原料损益表","成本一览分析表","理论库存表","抽盘原料损益表","类别成本一览分析表","供应商验货校验表","原料定价变动表","原料区间明细表","外销明细表","供应商对账报表","调拨出库表","半成品加工分析表","商品进销存汇总表","操作记录","部门损益表","库存总览","进销存汇总","入库明细","出库明细","领料明细","盘点盈亏","损耗报废","菜品成本毛利","原料消耗排行","低库存预警","临期批次","供应商对账","采购汇总","月结报表"];
var STK_REP_CHAIN=["菜品销售成本分析表","菜品利润测算表","门店调拨表","门店退货表","门店交易记录","门店抽盘分析表","供应商进货品项汇总表"];
var STOCK_CATS=[["库存流程图",[["flow","库存流程图"]]],
 ["设置",[["set","基础设置"]]],
 ["采购管理",[["req-new","新增申购单"],["req-hist","历史申购单"],["req-tpl","申购模板"],["po-new","新建采购"],["po-hist","历史采购单"],["po-tpl","采购模板"],["req-warn","申购预警表"],["po-forecast","预估订货"],["po-bid","招投标"],["po-contract","合同管理"],["sup","供应商"]]],
 ["定价管理",[["price-new","新建定价"],["price-quote","供应商报价"],["price-cur","当前价格"],["price-hist","历史定价"],["price-tpl","定价模板"],["price-table","原料供应商定价表"]]],
 ["连锁物流单据",[["chain-transfer","门店调拨"],["chain-check","门店调拨(验货)"],["chain-return","调拨退货(验货)"]]],
 ["库存管理",[["list","原料库存"],["inv-opening","期初入库"],["buy","采购入库"],["inv-comp-tax","综合入库(扣税)"],["transfer","部门领料"],["count","库存盘点"],["inv-comp","综合入库"],["inv-move","移库单"],["inv-dept-transfer","部门调拨"],["inv-po-return","采购退货"],["inv-dept-return","部门退料"],["inv-sale-out","销售出库"],["inv-ext-sale","外销单"],["inv-sale-return","销售退货"],["loss","原料报损"],["inv-semi-in","半成品入库"],["inv-semi","半成品加工"],["inv-multi","一对多加工"],["inv-multi-tpl","一对多加工模板"],["inv-other-out","其它出库"],["inv-other-in","其它入库"],["inv-close-out","交账补出库"],["inv-spot","抽盘单"],["inv-sup-check","供应商验货单据"],["inv-sale-import","销售单据导入"],["inv-outsource","委外加工"],["inv-pick","分拣配送"],["inv-trace","溯源承诺书"],["inv-qc","质检抽检"],["cost","成本卡"],["ledger","出入库流水"]]],
 ["账务管理",[["acct-period","会计期核算"],["acct-close","月结"],["acct-reopen","反月结"],["acct-opening","期初台账调整表"],["acct-count-price","盘点单价调整"],["acct-invoice","发票管理"],["acct-aging","账龄分析"],["settle","对账月结"]]],
 ["库存报表",STK_REP_MAIN.filter(function(x){
   return /库存|进销存|盘点|抽盘|警戒|预警|临期|批次|收发存|理论库存|重点原料|原料明细|区间明细/.test(x)
    &&!/成本|供应商|价格|定价|采购警戒/.test(x)}).map(function(x){return ["rep:"+x,x]})],
 ["出入库报表",STK_REP_MAIN.filter(function(x){
   return /入库|出库|领料|损耗|报损|损益|退货|调拨|外销|收料|单据明细/.test(x)
    &&!/进销存|成本|抽盘/.test(x)}).map(function(x){return ["rep:"+x,x]})],
 ["成本采购报表",STK_REP_MAIN.filter(function(x){
   return /成本|毛利|采购|供应商|对账|定价|价格|加工分析|消耗排行|月结/.test(x)})
   .map(function(x){return ["rep:"+x,x]})],
 ["报表分析",STK_REP_MAIN.filter(function(x){
   return !(/库存|进销存|盘点|抽盘|警戒|预警|临期|批次|收发存|理论库存|重点原料|原料明细|区间明细/.test(x)
    &&!/成本|供应商|价格|定价/.test(x))
    &&!(/入库|出库|领料|损耗|报损|损益|退货|调拨|外销|收料|单据明细/.test(x)
    &&!/进销存|成本/.test(x))
    &&!/成本|毛利|采购|供应商|对账|定价|价格|加工分析|消耗排行|月结/.test(x)})
   .map(function(x){return ["rep:"+x,x]})],
 ["连锁报表分析",STK_REP_CHAIN.map(function(x){return ["crep:"+x,x]})],
 ["报销管理",[["exp-set","报销设置"],["exp-types","费用类型"],["exp-list","报销单"],["exp-audit","报销单审核"],["exp-petty","备用金充值"],["exp-detail","报销明细表"]]],
 ["商城",[["mall-stores","商城门店"],["mall-groups","商城门店分组"],["mall-imgs","供应商商城首页图片"]]]];
window.stockCatNow=function(){
 for(var i=0;i<STOCK_CATS.length;i++)
  if(STOCK_CATS[i][1].some(function(x){return x[0]===stockTab}))
   return STOCK_CATS[i][0];
 return ""};
window._gapPlace=function(){
 var v=document.getElementById("view");if(!v)return;
 var rail=v.querySelector(".fold-rail,.cat-rail,.res-menu-tabs");
 var catMap={store:{"gapPanel-cfg":"营业规则","gapPanel-cert":"营业规则",
   "gapPanel-area":"菜品设置","gap2Panel-must":"点餐设置",
   "gap2Panel-mode":"营业规则","gapPanel-autoclear":"营业规则","gap2Panel-fixed":"菜品设置",
   "gap3Panel-swap":"菜品设置","gap3Panel-push":"菜品设置"},
  members:{"gap2Panel-card":"等级权益","gap3Panel-stored":"日常办理"},
  marketing:{"gap2Panel-code":"活动管理","gap3Panel-promo":"推广触达"},
  stock:{"gapPanel-qc":"库存管理","gapPanel-sup":"采购管理",
   "gapPanel-reorder":"采购管理","gap2Panel-cold":"库存管理",
   "gap3Panel-fresh":"库存管理","gap3Panel-report":"报表分析",
   "opsPanel-prep":"库存管理"},
  devices:{"gap3Panel-nfc":"收银设备","gap3Panel-tag":"收银设备"},
  service:{"gap3Panel-review":"客服入口","opsPanel-complaint":"客诉处理"},
  group:{"gapPanel-patrol":"门店管理","opsPanel-rectify":"门店管理",
   "opsPanel-site":"门店管理","gap3Panel-stall":"门店管理"},
  system:{"gap2Panel-reason":"系统维护","gap2Panel-round":"支付设置"},
  people:{"gapPanel-piece":"提成工资","opsPanel-shift":"排班考勤",
   "opsPanel-train":"员工档案","opsPanel-meeting":"操作记录"},
  finance:{"gapPanel-cashin":"资金往来","gapPanel-fin":"资金往来",
   "opsPanel-kpi":"成本分析","gap3Panel-voucher":"资金往来"}};
 var sel=(window._foldCatSel||{})[view];
 var cats=(typeof FOLD_CATEGORIES!=="undefined"&&FOLD_CATEGORIES[view])||null;
 if(!sel&&rail&&cats&&cats.length&&view==="store")sel=cats[0][0];
 v.querySelectorAll('[id^="gapPanel-"],[id^="gap2Panel-"],[id^="gap3Panel-"],[id^="opsPanel-"]')
  .forEach(function(el){
   if(rail&&el.parentElement===v)el.style.marginLeft="240px";
   var m=(catMap[view]||{})[el.id];
   if(m){el.setAttribute("data-foldcat",m);
    var _nopSel=(window._nopSel||{})[view];
    el.style.display=(_nopSel===el.id||(view==="people"&&sel===m))?"":"none"}
   else if(rail)el.style.display=(window._nopSel||{})[view]===el.id?"":"none"});
 /* 通用漏卡过滤:顶层卡/横幅/cols包装不属当前分类一律隐藏 */
 if(rail&&sel&&cats){
  Array.prototype.forEach.call(v.children,function(el){
   if(el.classList.contains("fold-bar")||el.classList.contains("fold-rail")||el.classList.contains("hero")||el.classList.contains("tabs")||el.classList.contains("res-menu-tabs")||el.classList.contains("sec-title")||el.classList.contains("module-grid")||el.classList.contains("mod-layout")||el.classList.contains("biz-layout")||el.classList.contains("finance-full"))return;
   if(el.classList.contains("fold-card"))return;
   if(el.classList.contains("blurred"))return;/* boss 模糊预览整块，内卡各自按分类显隐 */
   if(el.querySelector&&el.querySelector(".fold-card"))return;
   if(el.id==="memberRecharge")return;/* 储值卡只跟储值页，不按标题归大类置顶 */
   if(el.id&&el.id.indexOf("repSec-")===0)return;
   var m=el.getAttribute&&el.getAttribute("data-foldcat");
   if(!m){
    var title=((el.querySelector(".sec-title,.fold-head,h1,h2,h3")||{}).textContent||el.textContent||"").trim().slice(0,60);
    for(var i=0;i<cats.length;i++){try{if(new RegExp(cats[i][1]).test(title)){m=cats[i][0];break}}catch(e){}}
    if(m)el.setAttribute("data-foldcat",m)}
   if(m)el.style.display=(sel===m)?"":"none"})}};
function stockJump(){return catRailHtml("stock",isSimpleStock()?STOCK_CATS_SIMPLE:STOCK_CATS,stockTab==="report"?(window._stkRepSet==="chain"?"crep:":"rep:")+(repSubByCat.stock||"库存总览"):stockTab,"stock-tab")}
/* ---------- 库存综合结构（菜么么+客如云+奥琦玮综合，黑金自有样子） ---------- */
function stk2Ensure(){
 if(!S.stk2)S.stk2={};
 var d={reqs:[],reqTpls:[],poTpls:[],prices:[],priceTpls:[],docs:[],
  expenses:[],expTypes:["房租","水电","人工","维修","办公","差旅","其他"],
  expSet:{approver:"",limit:0},petty:0,pettyLog:[],mallStores:[],
  mallGroups:["默认分组"],mallImgs:[],sellers:[],countTpls:[],
  replace:[],fixed:[],deletedDocs:[],bids:[],contracts:[],invoices:[],
  qc:[],trace:[],pick:[],outsource:[],multiTpls:[]};
 Object.keys(d).forEach(function(k){if(S.stk2[k]==null)S.stk2[k]=d[k]});
 return S.stk2}
function stk2ItemOpts(sel){
 return S.inventory.filter(function(i){return i.enabled!==false})
  .map(function(i){return "<option"+(i.name===sel?" selected":"")+">"
   +esc(i.name)+"</option>"}).join("")}
function stk2RowHtml(x){
 x=x||{};var inv=invByName(x.name)||{};
 return '<div class="cc-row stk2-row" style="grid-template-columns:minmax(140px,1.4fr) 110px 110px 34px">'
  +'<select class="s2-name" aria-label="原料" onchange="stk2RowPick(this)">'+stk2ItemOpts(x.name)+"</select>"
  +'<input class="s2-qty" type="number" step="0.1" min="0" aria-label="数量" value="'+(x.qty||1)+'">'
  +'<input class="s2-price" type="number" step="0.01" min="0" aria-label="单价" value="'
  +(x.price!=null?x.price:(inv.cost||0))+'">'
  +'<button class="mini red" data-act="stk2-row-del" aria-label="删行">✕</button></div>'}
function stk2RowsHtml(items){
 return '<div class="cc-row cc-head" style="grid-template-columns:minmax(140px,1.4fr) 110px 110px 34px">'
  +"<span>原料</span><span>数量</span><span>单价（元）</span><span></span></div>"
  +'<div class="stk2-rows">'
  +((items&&items.length)?items.map(stk2RowHtml).join(""):stk2RowHtml({}))
  +'</div><div class="row" style="margin-top:10px">'
  +'<button class="btn" data-act="stk2-row-add">＋ 添加原料</button></div>'}
function stk2RowPick(sel){var inv=invByName(sel.value);if(!inv)return;
 var row=sel.closest(".stk2-row");if(!row)return;
 var pr=row.querySelector(".s2-price");if(pr)pr.value=inv.cost||0}
function stk2ReadRows(scope){
 var out=[];
 (scope||document).querySelectorAll(".stk2-row").forEach(function(r){
  var nm=r.querySelector(".s2-name").value;
  var q=parseFloat(r.querySelector(".s2-qty").value)||0;
  var p=parseFloat(r.querySelector(".s2-price").value)||0;
  var inv=invByName(nm);
  if(inv&&q>0)out.push({name:nm,qty:q,unit:inv.unit,price:p})});
 return out}
var STK2_DOCS={
 "chain-transfer":{name:"门店调拨",dir:-1,extra:"store",extraLabel:"调入门店"},
 "chain-check":{name:"门店调拨(验货)",dir:1,extra:"store",extraLabel:"调出门店"},
 "chain-return":{name:"调拨退货(验货)",dir:-1,extra:"store",extraLabel:"退回门店"},
 "inv-opening":{name:"期初入库",dir:1},
 "inv-comp-tax":{name:"综合入库(扣税)",dir:1,tax:true,extra:"supplier",extraLabel:"供应商"},
 "inv-comp":{name:"综合入库",dir:1,extra:"supplier",extraLabel:"供应商"},
 "inv-move":{name:"移库单",dir:0,extra:"warehouse",extraLabel:"调入仓库"},
 "inv-dept-transfer":{name:"部门调拨",dir:0,extra:"dept",extraLabel:"调入部门"},
 "inv-po-return":{name:"采购退货",dir:-1,extra:"supplier",extraLabel:"供应商"},
 "inv-dept-return":{name:"部门退料",dir:1,extra:"dept",extraLabel:"退料部门"},
 "inv-sale-out":{name:"销售出库",dir:-1},
 "inv-ext-sale":{name:"外销单",dir:-1,extra:"seller",extraLabel:"外销人"},
 "inv-sale-return":{name:"销售退货",dir:1},
 "inv-semi-in":{name:"半成品入库",dir:1},
 "inv-other-out":{name:"其它出库",dir:-1},
 "inv-other-in":{name:"其它入库",dir:1},
 "inv-close-out":{name:"交账补出库",dir:-1},
 "inv-outsource":{name:"委外加工",dir:-1,extra:"supplier",extraLabel:"委外加工方"},
 "inv-sup-check":{name:"供应商验货单据",dir:1,extra:"supplier",extraLabel:"供应商"}};
