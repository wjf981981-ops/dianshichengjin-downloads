/* split-deep2: modules/print/07-params-receipt.js 第2-799行 (part 1/2), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 07-params-receipt.js：参数/退款预付押金判断/票据排版（原 index.html 19118-20296 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ===== 参数补全核心：每张单据 / 价格 / 结账 / 打印 全参数 =====
   单据按类型各存一份参数（S.ticketCfg[type]），打印时按类型套用：
   份数、自动打印、标题、页眉页脚广告、字段显隐、分隔线、二维码、
   切纸蜂鸣钱箱、字号行距边距都进真打印字节；预览同步。 */
var TICKET_TYPES=[
 ["bill","结账单","前台"],["guest","客看单","前台"],
 ["prebill","预结单/对账单","前台"],["query","查询单","前台"],["consume","消费清单","前台"],
 ["station","堂口单","厨房"],["kitchenTotal","厨房总单","厨房"],
 ["kitchen","后厨单","厨房"],["making","制作单","厨房"],
 ["return","退菜单","厨房"],["gift","赠菜单","厨房"],
 ["urge","催菜单","厨房"],["waitcall","等叫单","厨房"],["slow","缓上单","厨房"],
 ["delivery","外卖单","前台"],
 ["move","转台/合台单","前台"],["wait","等位号票","前台"],
 ["member","会员消费单","前台"],["stored","储值单","前台"],
 ["daily","关账单/日结单","前台"],["shift","交接单/交班单","前台"],
 ["report","营业报表","前台"],["reserve","预订单","前台"],
 ["label","标签","标签"],["test","测试页","前台"],["other","其他单据","前台"]];
function ticketLabel(type){
 var hit=TICKET_TYPES.filter(function(x){return x[0]===type})[0];
 return hit?hit[1]:"其他单据"}
function ticketDef(type){
 var kind=(TICKET_TYPES.filter(function(x){return x[0]===type})[0]||[])[2]||"前台";
 var d={enabled:true,autoPrint:true,copies:1,printerKind:kind,
  paper:type==="label"?"58":"80",font:type==="kitchen"?16:14,titleFont:20,
  boldTitle:true,boldAmount:true,lineHeight:1.6,marginMm:2,align:"left",
  separator:"-",titleCustom:"",headerText:"",footerText:"",adText:"",storeAlign:"center",titleAlign:"center",storePos:"top",titlePos:"afterStore",
  lang:"zh",showStore:true,showLogo:true,logoSize:58,showPhone:true,
  showAddr:true,showTail:true,showQr:type==="bill"||type==="prebill"||type==="guest"||type==="consume",
  qrSize:118,qrPos:"foot",showBarcode:false,showBillNo:true,showTable:true,
  showPeople:true,showTime:true,showOpenedAt:true,showWaiter:true,
  showCashier:true,showMember:true,showPoints:true,showBalance:true,
  showUnitPrice:type!=="kitchen"&&type!=="making",showQty:true,
  showAmount:["kitchen","making","station","kitchenTotal","return","gift","urge"].indexOf(type)<0,showNote:true,showTaste:true,
  showWeight:true,showDiscount:true,showCoupon:true,showPromo:true,
  showServiceFee:true,showTax:true,showTableware:true,showPackFee:true,
  showDeposit:true,showPaid:true,showChange:true,showPayMethod:true,
  showTradeNo:true,showInvoice:true,showStation:true,showReprintMark:true,
  showSeq:true,fieldOrder:"head,items,fees,discount,pay,member,foot",
  cut:"full",feedLines:3,beepTimes:type==="kitchen"?2:0,drawer:type==="bill",
  sortItems:"order",mergeSame:true,hideReturned:false,hideGiftPrice:true,
  station:"",delaySec:0,printerId:"",oneDishPerPaper:false,
  moveShowItems:true,fieldCfg:{},fieldSeq:[]};
 return d}
function ensureTicketCfg(type){
 type=type||"bill";
 if(!S.ticketCfg)S.ticketCfg={};
 if(!S.ticketCfg[type])S.ticketCfg[type]={};
 var c=S.ticketCfg[type],def=ticketDef(type);
 Object.keys(def).forEach(function(k){if(c[k]===undefined)c[k]=def[k]});
 /* 全局单据编辑的纸宽字号页眉页脚作为结账单初始值，之后各单独立 */
 return c}
/* 单据字段：每字段可调显隐/字号/内容(自定义文字)/上下排序，每张单独立存 */
var TICKET_FIELDS=[
 ["showStore","店名"],["showLogo","店标"],["showPhone","电话"],["showAddr","地址"],
 ["showTail","尾部店名+系统维护"],["showBillNo","单号"],["showSeq","流水号"],
 ["showTable","桌号"],["showPeople","人数"],["showTime","时间"],
 ["showOpenedAt","开台时间"],["showWaiter","服务员"],["showCashier","收银员"],
 ["showMember","会员"],["showPoints","会员积分"],["showBalance","会员余额"],
 ["showUnitPrice","单价"],["showQty","数量"],["showAmount","金额"],
 ["showNote","口味做法备注"],["showTaste","口味"],["showWeight","称重重量"],
 ["showDiscount","折扣优惠"],["showCoupon","优惠券"],["showPromo","活动抵扣"],
 ["showServiceFee","服务费"],["showTax","税费"],["showTableware","餐具费"],
 ["showPackFee","打包费"],["showDeposit","押金"],["showPaid","应收实收"],
 ["showChange","找零"],["showPayMethod","支付方式"],["showTradeNo","交易号"],
 ["showInvoice","发票"],["showStation","档口"],["showReprintMark","重打标记"]];
function ticketFieldSeq(tc){
 var keys=TICKET_FIELDS.map(function(x){return x[0]});
 var seq=(tc&&Array.isArray(tc.fieldSeq))?tc.fieldSeq.filter(function(k){return keys.indexOf(k)>=0}):[];
 keys.forEach(function(k){if(seq.indexOf(k)<0)seq.push(k)});
 return seq}
function ticketFieldCfg(tc,key){
 var f=(tc&&tc.fieldCfg&&tc.fieldCfg[key])||{};
 return {size:parseInt(f.size,10)||0,text:String(f.text||"")}}
function ticketFieldSize(tc,key){
 var sz=ticketFieldCfg(tc,key).size;
 return sz?Math.min(36,Math.max(10,sz)):0}
/* 按行内容认字段：字号/内容/排序都靠它定位到具体行 */
function __fsc104813(__fsL104812){
__fsL104812.t=(String(__fsL104812.line||"").trim());
if(!__fsL104812.t)return {__r:1,v:("")};
__fsL104812.st=((typeof S!=="undefined"&&S.store)||{});
if(__fsL104812.st.name&&__fsL104812.t===__fsL104812.st.name)return {__r:1,v:("showStore")};
if(__fsL104812.st.address&&__fsL104812.t===__fsL104812.st.address)return {__r:1,v:("showAddr")};
}
function __fsc104814(__fsL104812){
if(__fsL104812.tc&&__fsL104812.tc.fieldCfg){
  __fsL104812.cks=(Object.keys(__fsL104812.tc.fieldCfg));
  for(__fsL104812.ci=(0);__fsL104812.ci<__fsL104812.cks.length;__fsL104812.ci++){
   __fsL104812.ctxt=(String((__fsL104812.tc.fieldCfg[__fsL104812.cks[__fsL104812.ci]]||{}).text||"").trim());
   if(__fsL104812.ctxt&&__fsL104812.t.indexOf(__fsL104812.ctxt)===0)return {__r:1,v:(__fsL104812.cks[__fsL104812.ci])};}}
__fsL104812.rules=([
  ["showReprintMark",/^（重打）/],["showBillNo",/^单号[:：]/],
  ["showSeq",/流水[:：]/],["showTable",/桌台[:：]|桌号[:：]|^桌[:：]/],
  ["showPeople",/人数[:：]/],["showOpenedAt",/^开台[:：]/],
  ["showTime",/^(结账|下单|打印|时间|日期)[:：]/],
  ["showWaiter",/服务员[:：]/],["showCashier",/收银[:：]|收银员[:：]/],
  ["showPhone",/^电话\s|^电话[:：]/],["showMember",/^会员[:：]/],
  ["showBalance",/余额[:：]/],["showPoints",/积分[:：]|本次\+/],
  ["showNote",/^备注[:：]/],["showTradeNo",/^交易号[:：]/],
  ["showInvoice",/^发票|^税号[:：]|扫码开发票/],
  ["showStation",/^档口[:：]/],["showDeposit",/^押金/],
  ["showServiceFee",/^服务费/],["showTax",/^税费/],
  ["showTableware",/^餐具费/],["showPackFee",/^打包费/],
  ["showCoupon",/^优惠券/],["showPromo",/^活动抵扣|^会员活动/],
  ["showDiscount",/^折扣|^会员价优惠|^活动价优惠|^规格加价/],
  ["showChange",/^找零|^收款\s/],
  ["showPayMethod",/(微信|支付宝|现金|刷卡|会员余额|签单|挂账|团购验券|免单)(支付)?\s+-?[\d.]+\s*$/],
  ["showPaid",/^(应收|实收|实付金额|应付合计|合计|原价合计)/],
  ["showAmount",/^菜名\s/],["showWeight",/称重|重量[:：]/]]);
for(__fsL104812.i=(0);__fsL104812.i<__fsL104812.rules.length;__fsL104812.i++)if(__fsL104812.rules[__fsL104812.i][1].test(__fsL104812.t))return {__r:1,v:(__fsL104812.rules[__fsL104812.i][0])};
return {__r:1,v:("")};
}
function ticketFieldOfLine(line,tc){var __fsL104812={__this:this,__args:arguments};__fsL104812.line=line;__fsL104812.tc=tc;var __hs=[__fsc104813,__fsc104814];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104812);if(__o&&__o.__r)return __o.v}}
function ticketFieldsOfLine(line,tc){
 var t=String(line||"").trim(),out=[];
 var st=(typeof S!=="undefined"&&S.store)||{};
 if(st.name&&t===st.name)out.push("showStore");
 if(st.address&&t===st.address)out.push("showAddr");
 var primary=ticketFieldOfLine(line,tc);
 if(primary&&out.indexOf(primary)<0)out.push(primary);
 [["showSeq",/流水[:：]/],["showTable",/桌台[:：]|桌号[:：]/],
  ["showCashier",/收银[:：]/],["showPeople",/人数[:：]/],
  ["showBalance",/余额[:：]/],["showPoints",/积分[:：]/]].forEach(function(r){
  if(r[1].test(t)&&out.indexOf(r[0])<0)out.push(r[0])});
 return out}
function ticketLineFontSize(line,tc){
 var best=0;
 ticketFieldsOfLine(line,tc).forEach(function(k){
  best=Math.max(best,ticketFieldSize(tc,k))});
 return best}
/* 字段自定义内容：替换该字段行的默认文字（店名/地址整行换，其余换标签） */
function applyTicketFieldText(lines,tc){
 var st=(typeof S!=="undefined"&&S.store)||{};
 return lines.map(function(line){
  var out=line;
  TICKET_FIELDS.forEach(function(x){
   var key=x[0],label=x[1];
   var txt=ticketFieldCfg(tc,key).text.trim();if(!txt)return;
   if(key==="showStore"){if(st.name&&out.trim()===st.name)out=out.replace(st.name,txt);return}
   if(key==="showAddr"){if(st.address&&out.trim()===st.address)out=out.replace(st.address,txt);return}
   var cands=[label,label.replace("会员积分","积分"),label.replace("会员余额","余额"),
    label.replace("应收实收","应收"),label.replace("应收实收","实收"),
    label.replace("口味做法备注","备注"),label.replace("折扣优惠","折扣"),
    label.replace("优惠券","优惠券抵扣"),label.replace("流水号","流水"),
    label.replace("桌号","桌台"),label.replace("收银员","收银")];
   for(var i2=0;i2<cands.length;i2++){
    if(cands[i2]&&out.indexOf(cands[i2])>=0){out=out.replace(cands[i2],txt);break}}});
  return out})}
/* 字段上下排序：只在字段行原有位置之间换序，菜品/分隔线不动，不乱版式 */
function applyTicketFieldSeq(lines,tc){
 var seq=ticketFieldSeq(tc);
 var def=TICKET_FIELDS.map(function(x){return x[0]});
 if(seq.join(",")===def.join(","))return lines;
 var slots=[],rows=[];
 lines.forEach(function(line,i){
  var key=ticketFieldOfLine(line,tc);
  if(key){slots.push(i);rows.push({key:key,line:line,rank:seq.indexOf(key),i:i})}});
 rows.sort(function(a,b){return a.rank-b.rank||a.i-b.i});
 var out=lines.slice();
 slots.forEach(function(slot,j){out[slot]=rows[j].line});
 return out}
function __fsc104816(__fsL104815){
__fsL104815.t=(String(__fsL104815.title||""));
if(/测试页/.test(__fsL104815.t))return {__r:1,v:("test")};
if(/客看单/.test(__fsL104815.t))return {__r:1,v:("guest")};
if(/消费清单/.test(__fsL104815.t))return {__r:1,v:("consume")};
if(/厨房总单/.test(__fsL104815.t))return {__r:1,v:("kitchenTotal")};
if(/堂口单/.test(__fsL104815.t))return {__r:1,v:("station")};
if(/交接单/.test(__fsL104815.t))return {__r:1,v:("shift")};
if(/关账单/.test(__fsL104815.t))return {__r:1,v:("daily")};
if(/结账单/.test(__fsL104815.t))return {__r:1,v:("bill")};
if(/预结单|对账单/.test(__fsL104815.t))return {__r:1,v:("prebill")};
if(/催菜/.test(__fsL104815.t))return {__r:1,v:("urge")};
if(/外卖单/.test(__fsL104815.t))return {__r:1,v:("delivery")};
}
function __fsc104817(__fsL104815){
if(/退菜/.test(__fsL104815.t))return {__r:1,v:("return")};
if(/赠菜/.test(__fsL104815.t))return {__r:1,v:("gift")};
if(/转台|并台|联台/.test(__fsL104815.t))return {__r:1,v:("move")};
if(/后厨单|厨打/.test(__fsL104815.t))return {__r:1,v:("kitchen")};
if(/制作单/.test(__fsL104815.t))return {__r:1,v:("making")};
if(/等位|号码/.test(__fsL104815.t))return {__r:1,v:("wait")};
if(/储值/.test(__fsL104815.t))return {__r:1,v:("stored")};
if(/会员/.test(__fsL104815.t))return {__r:1,v:("member")};
if(/日结/.test(__fsL104815.t))return {__r:1,v:("daily")};
if(/交班|交接/.test(__fsL104815.t))return {__r:1,v:("shift")};
if(/预订/.test(__fsL104815.t))return {__r:1,v:("reserve")};
if(/条码|标签/.test(__fsL104815.t))return {__r:1,v:("label")};
}
function __fsc104818(__fsL104815){
if(/报表/.test(__fsL104815.t))return {__r:1,v:("report")};
if(__fsL104815.kind==="厨房")return {__r:1,v:("kitchen")};
if(__fsL104815.kind==="标签")return {__r:1,v:("label")};
return {__r:1,v:("other")};
}
function classifyTicket(title,kind){var __fsL104815={__this:this,__args:arguments};__fsL104815.title=title;__fsL104815.kind=kind;var __hs=[__fsc104816,__fsc104817,__fsc104818];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104815);if(__o&&__o.__r)return __o.v}}
function ticketSepLine(cfg,paper){
 var ch=cfg.separator||"-";if(ch==="none")return "";
 var cols=(paper||cfg.paper)==="58"?32:48;
 var out="";while(out.length<cols)out+=ch;return out.slice(0,cols)}
/* 打印前按单据参数加工文本：标题/页眉/广告/页脚/分隔线/重打标记/中英标题 */
function __fsc104820(__fsL104819){
__fsL104819.opts=__fsL104819.opts||{};
__fsL104819.cfg=(ensureTicketCfg(__fsL104819.type));
__fsL104819.lines=(String(__fsL104819.content||__fsL104819.title||"").split("\n"));
__fsL104819.lines=applyTicketFieldSeq(applyTicketFieldText(__fsL104819.lines,__fsL104819.cfg),__fsL104819.cfg);
__fsL104819.sep=(ticketSepLine(__fsL104819.cfg));
__fsL104819.lines=__fsL104819.lines.map(function(l){return /^-{6,}$/.test(l.trim())?__fsL104819.sep:l})
  .filter(function(l,i,arr){return !(l===""&&arr[i-1]==="")});
if(__fsL104819.cfg.titleCustom){
  __fsL104819.label=(ticketLabel(__fsL104819.type).split("/")[0]);
  for(__fsL104819.i=(0);__fsL104819.i<Math.min(3,__fsL104819.lines.length);__fsL104819.i++){
   if(__fsL104819.lines[__fsL104819.i].indexOf(__fsL104819.label)>=0){__fsL104819.lines[__fsL104819.i]=__fsL104819.lines[__fsL104819.i].replace(__fsL104819.label,__fsL104819.cfg.titleCustom);break}}}
if(__fsL104819.cfg.lang==="zh-en"){
  __fsL104819.en=({bill:"RECEIPT",prebill:"PRE-BILL",kitchen:"KITCHEN",making:"ORDER",
   wait:"QUEUE",daily:"DAILY",shift:"SHIFT",report:"REPORT",label:"LABEL"}[__fsL104819.type]);
  if(__fsL104819.en&&__fsL104819.lines.length)__fsL104819.lines[0]=__fsL104819.lines[0]+" / "+__fsL104819.en}
__fsL104819.head=([]);
if(__fsL104819.cfg.headerText&&__fsL104819.lines.indexOf(__fsL104819.cfg.headerText)<0)__fsL104819.head.push(__fsL104819.cfg.headerText);
}
function __fsc104821(__fsL104819){
if(__fsL104819.head.length)__fsL104819.lines=__fsL104819.head.concat(__fsL104819.lines);
__fsL104819.tail=([]);
if(__fsL104819.opts.reprint&&__fsL104819.cfg.showReprintMark)__fsL104819.tail.push("（重打）");
if(__fsL104819.cfg.adText)__fsL104819.tail.push(__fsL104819.cfg.adText);
if(__fsL104819.cfg.footerText&&__fsL104819.lines.indexOf(__fsL104819.cfg.footerText)<0)__fsL104819.tail.push(__fsL104819.cfg.footerText);
if(__fsL104819.tail.length){if(__fsL104819.sep)__fsL104819.lines.push(__fsL104819.sep);__fsL104819.lines=__fsL104819.lines.concat(__fsL104819.tail)}
return {__r:1,v:(__fsL104819.lines.join("\n"))};
}
function applyTicketText(title,content,type,opts){var __fsL104819={__this:this,__args:arguments};__fsL104819.title=title;__fsL104819.content=content;__fsL104819.type=type;__fsL104819.opts=opts;var __hs=[__fsc104820,__fsc104821];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104819);if(__o&&__o.__r)return __o.v}}
function __fsc104823(__fsL104822){
__fsL104822.cfg=(ensureTicketCfg(__fsL104822.type));__fsL104822.cols=(tkCols(__fsL104822.cfg));
__fsL104822.title=(__fsL104822.cfg.titleCustom||ticketLabel(__fsL104822.type).split("/")[0]);
__fsL104822.demoItems=([
  {name:"招牌水煮鱼",qty:1,price:88,basePrice:98,priceLabel:"活动价",
   note:"微辣 不要香菜",status:"sent",dishId:""},
  {name:"回锅肉",qty:2,price:42,basePrice:42,note:"少盐",status:"sent",dishId:""},
  {name:"米饭",qty:3,price:3,basePrice:3,status:"sent",dishId:""},
  {name:"冰粉",qty:1,price:12,basePrice:12,status:"gift",dishId:""}]);
if(__fsL104822.type==="kitchen"||__fsL104822.type==="making"||__fsL104822.type==="station"||__fsL104822.type==="kitchenTotal"){
  __fsL104822.fakeT=({name:"A1桌",people:3,waiter:"小王",memberId:"",area:"大厅",
   order:__fsL104822.demoItems});
  return {__r:1,v:(kitchenTicketText(__fsL104822.fakeT,__fsL104822.demoItems,__fsL104822.type,__fsL104822.cfg.station||"热菜"))};}
if(__fsL104822.type==="wait")
  return {__r:1,v:(waitTicketText({num:8,name:"郑先生",people:4,phone:"13800002222",
   createdAt:nowT()},2))};
if(__fsL104822.type==="label")
  return {__r:1,v:(labelTicketText({name:"回锅肉",spec:"微辣",price:42,
   shelfDays:2,barcode:"690000000001"},"A1桌"))};
if(__fsL104822.type==="delivery")
  return {__r:1,v:(deliveryTicketText({no:"WM1001",platform:"meituan",date:today(),
   time:nowT(),status:"制作中",customer:"张先生",phone:"13800002222",
   address:"鞍山市铁东区示例路1号",items:__fsL104822.demoItems,deliveryFee:3,
   packFee:2,note:"不要香菜",rider:"王师傅",riderPhone:"13900003333"}))};
if(__fsL104822.type==="return"||__fsL104822.type==="gift"||__fsL104822.type==="urge"){
  __fsL104822.fakeT2=({name:"A1桌",people:3,waiter:"小王",memberId:"",area:"大厅",
   order:__fsL104822.demoItems});
  return {__r:1,v:(kitchenTicketText(__fsL104822.fakeT2,__fsL104822.demoItems.slice(0,2),__fsL104822.type,"热菜"))};}
}
function __fsc104824(__fsL104822){
if(__fsL104822.type==="move"){
  __fsL104822.fromT=({name:"A1桌",people:3,waiter:"小王"});
  __fsL104822.destT=({name:"A2桌",people:3,waiter:"小王"});
  return {__r:1,v:(moveTicketText(__fsL104822.fromT,__fsL104822.destT,false,__fsL104822.demoItems))};}
if(__fsL104822.type==="guest"||__fsL104822.type==="consume"||__fsL104822.type==="prebill"){
  __fsL104822.gt=({name:"A1桌",people:3,waiter:"小王",memberId:"",deposit:50,
   openedAt:"11:30",order:__fsL104822.demoItems,area:"大厅"});
  return {__r:1,v:(guestTicketText(__fsL104822.gt,__fsL104822.type))};}
if(__fsL104822.type==="report")return {__r:1,v:(salesDataText())};
if(__fsL104822.type==="shift"||__fsL104822.type==="daily"){
  __fsL104822.st=({date:today(),gross:12860,paid:11980,orders:86,avg:139.3,
   pays:[{name:"微信",n:40,amt:5600},{name:"支付宝",n:22,amt:3100},
    {name:"现金",n:18,amt:2480},{name:"会员余额",n:6,amt:800}],
   cashAmt:2480,cashN:18,voidedN:1,voidedAmt:128,busy:5,holds:2,
   pendingAmt:860});
  return {__r:1,v:(__fsL104822.type==="shift"
   ?handoverText(__fsL104822.st,{from:"罗夏",to:"小王",reserve:500,counted:2980})
   :dailyText(__fsL104822.st,null))};}
__fsL104822.demoBill=({id:"B1001",date:today(),time:nowT(),label:"A1桌",people:3,
  openedAt:"11:30",waiter:"小王",cashier:"罗夏",seqNo:"LS000001",
  items:__fsL104822.demoItems,subtotal:181,discount:90,discAmt:16.1,coupon:15,
  promoName:"满150减20",promoOff:0,serviceFee:0,deposit:50,
  payable:99.9,paid:99.9,method:"微信",received:100,change:0.1,
  memberName:"张先生",memberPhone:"13800002222",memberCardNo:"M1001",
  pointsEarned:99,memberBalance:320});
return {__r:1,v:(receiptText(__fsL104822.demoBill,false))};
}
function ticketSampleText(type){var __fsL104822={__this:this,__args:arguments};__fsL104822.type=type;var __hs=[__fsc104823,__fsc104824];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104822);if(__o&&__o.__r)return __o.v}}
/* ---- 价格参数（全局） ---- */
function mkBindGroup(title,cls,items,sel){
 sel=sel||[];
 var h='<div class="mk-bind-group"><h4>'+title+"</h4>";
 if(!items.length)return h+'<span class="mk-bind-empty">暂无可绑的</span></div>';
 var hidden='<span style="display:none">'+items.map(function(it){
  return '<input type="checkbox" class="'+cls+'" value="'+esc(it[0])+'"'
   +(sel.indexOf(it[0])>=0?" checked":"")+">"}).join("")+"</span>";
 return h+multiPickHtml("mkbind-"+cls+"-"+(++_multiSeq),title,items,sel,hidden)
  +"</div>"}
/* split-gpt: mkDishBindGroup 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function __fsc104826(__fsL104825){
__fsL104825.m=__fsL104825.m||{};
try{ensureMarketingCfg()}catch(e){}
try{ensureMemberCfg()}catch(e){}
__fsL104825.areas=((S.areas||[]).map(function(a){return[a,a+"（整片）"]}));
__fsL104825.tables=((S.tables||[]).map(function(t){return[t.id,t.name+(t.area?" · "+t.area:""),t.area||"未分区域"]}));
__fsL104825.promos=((S.promos||[]).map(function(x){return[x.id,x.name,"营销活动"]})
  .concat((S.memberPromos||[]).map(function(x){return[x.id,x.name,"会员活动"]})));
__fsL104825.coupons=((S.coupons||[]).map(function(x){return[x.id,x.name+(x.type?" · "+x.type:""),x.type||"优惠券"]}));
}
function __fsc104827(__fsL104825){
__fsL104825.recharge=((S.rechargePacks||[]).map(function(x){
   return[x.id,(x.name||("充"+x.amt+"送"+x.gift))+"（储值套餐）"]})
  .concat((S.memberPromos||[]).filter(function(x){return /储值|充值/.test(x.type||"")})
   .map(function(x){return[x.id,x.name+"（"+x.type+"）"]})));
__fsL104825.groups=((S.promos||[]).filter(function(x){return /团购/.test((x.type||"")+(x.name||""))})
   .map(function(x){return[x.id,x.name+"（团购活动）"]})
  .concat((S.coupons||[]).filter(function(x){return /团购/.test((x.type||"")+(x.name||""))})
   .map(function(x){return[x.id,x.name+"（团购券）"]})));
}
function __fsc104828(__fsL104825){
__fsL104825.nBind=((__fsL104825.m.areas||[]).length+(__fsL104825.m.tables||[]).length+(__fsL104825.m.promos||[]).length
  +(__fsL104825.m.coupons||[]).length+(__fsL104825.m.dishes||[]).length+(__fsL104825.m.groupBuys||[]).length+(__fsL104825.m.recharge||[]).length);
return {__r:1,v:('<div class="mk-row" data-mkid="'+esc(__fsL104825.m.id||"")+'"><div class="mk-main">'
 +'<label class="f"><span>市别名称</span><input class="mk-r-name" value="'+esc(__fsL104825.m.name||"")+'" placeholder="如 夜宵"></label>'
 +'<label class="f"><span>开始时间</span><input class="mk-r-start" type="time" value="'+esc(__fsL104825.m.start||"")+'"></label>'
 +'<label class="f"><span>结束时间</span><input class="mk-r-end" type="time" value="'+esc(__fsL104825.m.end||"")+'"></label>'
 +'<label class="switch"><input type="checkbox" class="mk-r-on" '+(__fsL104825.m.on===false?"":"checked")+'> 启用</label>'
 +'<button class="btn" data-act="market-del" title="删掉这个市别">删</button></div>'
 +'<details class="mk-bind"><summary>绑定（桌台/区域/营销活动/会员活动/储值活动/优惠券/套餐菜品/团购）'
 +(__fsL104825.nBind?' · 已绑 '+__fsL104825.nBind+' 项':"")+'</summary>'
 +mkBindGroup("绑定区域（整片桌台按这个市别）","mk-b-area",__fsL104825.areas,__fsL104825.m.areas)
 +mkBindGroup("绑定桌台","mk-b-table",__fsL104825.tables,__fsL104825.m.tables)
 +mkBindGroup("绑定营销活动/会员活动（只在这个市别生效）","mk-b-promo",__fsL104825.promos,__fsL104825.m.promos)
 +mkBindGroup("绑定储值活动（储值套餐/充值赠送，只在这个市别生效）","mk-b-recharge",__fsL104825.recharge,__fsL104825.m.recharge)
 +mkBindGroup("绑定优惠券（只在这个市别可用）","mk-b-coupon",__fsL104825.coupons,__fsL104825.m.coupons)
 +mkDishBindGroup(__fsL104825.m)
 +'<label class="f" style="max-width:320px"><span>绑定菜品其他时段</span>'
 +'<select class="mk-r-dishmode"><option value="grey"'
 +(__fsL104825.m.dishMode==="hide"?"":" selected")+'>置灰显示</option>'
 +'<option value="hide"'+(__fsL104825.m.dishMode==="hide"?" selected":"")+'>隐藏</option></select></label>'
 +mkBindGroup("绑定团购（团购套餐/团购券核销校验市别）","mk-b-group",__fsL104825.groups,__fsL104825.m.groupBuys)
 +'</details></div>')};
}
function mkRowHtml(m){var __fsL104825={__this:this,__args:arguments};__fsL104825.m=m;var __hs=[__fsc104826,__fsc104827,__fsc104828];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104825);if(__o&&__o.__r)return __o.v}}
function ensurePriceCfg(){
 if(!S.priceCfg)S.priceCfg={};
 var c=S.priceCfg,def={decimals:2,activityOn:true,groupOn:true,specOn:true,
  marketOn:false,lunchStart:"10:30",lunchEnd:"14:00",dinnerStart:"17:00",
  dinnerEnd:"21:00",nightStart:"21:00",nightEnd:"02:00",
  packOn:true,packPer:"item",taxRate:0,taxIncluded:true,
  minQtyOn:true,maxQtyOn:true,priceOrder:"activity-market-spec-base",
  memberStack:true,roundPrice:"none",showMemberPrice:true,showBasePrice:true};
 Object.keys(def).forEach(function(k){if(c[k]===undefined)c[k]=def[k]});
 /* 市别列表：报表和市别价共用一份，可增删改时段和启停；旧午/晚/夜时段迁移进来 */
 if(!Array.isArray(c.markets)||!c.markets.length){
  c.markets=[
   {id:"lunch",name:"午市",start:c.lunchStart,end:c.lunchEnd,on:true},
   {id:"dinner",name:"晚市",start:c.dinnerStart,end:c.dinnerEnd,on:true},
   {id:"night",name:"夜市",start:c.nightStart,end:c.nightEnd,on:true}]}
 c.markets.forEach(function(m){
  if(!m.id)m.id=uid("mk");if(m.on===undefined)m.on=true;
  if(!m.start)m.start="00:00";if(!m.end)m.end="23:59";
  ["tables","areas","promos","coupons","dishes","groupBuys","recharge"].forEach(function(k){
   if(!Array.isArray(m[k]))m[k]=[]});
  if(m.dishMode!=="hide")m.dishMode="grey"});
 return c}
function marketList(){return ensurePriceCfg().markets}
function marketAt(hm){
 hm=String(hm||"").slice(0,5);if(!/^\d{2}:\d{2}$/.test(hm))return null;
 var list=marketList();
 for(var i=0;i<list.length;i++){var m=list[i];if(!m.on)continue;
  var hit=m.start<=m.end?(hm>=m.start&&hm<m.end):(hm>=m.start||hm<m.end);
  if(hit)return m}
 return null}
function marketNameAt(hm){var m=marketAt(hm);return m?m.name:"其他时段"}
/* 市别绑定：单桌绑定 > 区域绑定 > 按时间；停用的市别不生效，
   同一桌台/区域绑了多个市别时按列表顺序第一个启用的生效 */
function marketTableObj(t){
 if(!t)return null;
 if(typeof t==="object")return t;
 return (S.tables||[]).filter(function(x){return x.id===t||x.name===t})[0]||null}
function marketBoundForTable(t){
 t=marketTableObj(t);if(!t)return null;
 var list=marketList(),i;
 for(i=0;i<list.length;i++){var m=list[i];
  if(m.on&&(m.tables||[]).indexOf(t.id)>=0)return m}
 for(i=0;i<list.length;i++){var m2=list[i];
  if(m2.on&&t.area&&(m2.areas||[]).indexOf(t.area)>=0)return m2}
 return null}
function marketForTable(t,hm){
 return marketBoundForTable(t)||marketAt(hm||nowT())}
function marketNameForBill(b){
 if(!b)return"其他时段";
 if(b.marketName)return b.marketName;
 var t=(b.ctx==="table"||!b.ctx)?marketTableObj(b.tableId||b.label):null;
 var _ohm=/T/.test(String(b.openedAt||""))?String(b.openedAt).slice(11,16):String(b.openedAt||b.time||"12:00").slice(0,5);var m=marketForTable(t,_ohm||"12:00");
 return m?m.name:"其他时段"}
function coMarketTable(){
 if(typeof co!=="undefined"&&co&&co.tableId)return tableById(co.tableId);
 return null}
function ctxMarketTable(ctx){
 if(ctx==="table")return (typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
 if(ctx==="pre")return preMarketTable();
 return null}
function preMarketTable(){
 var r=(typeof preRes==="function")?preRes():null;
 var nm=r?r.table:((typeof rvDraftForm!=="undefined"&&rvDraftForm)?rvDraftForm.table:"");
 return nm?marketTableObj(nm):null}
function marketBindingsFor(kind,id){
 return marketList().filter(function(m){
  return m.on&&(m[kind]||[]).indexOf(id)>=0})}
function marketBindCheck(kinds,ids,table){
 var bound=[];
 (kinds||[]).forEach(function(k){(ids||[]).forEach(function(id){
  if(!id)return;
  marketBindingsFor(k,id).forEach(function(m){
   if(bound.indexOf(m)<0)bound.push(m)})})});
 if(!bound.length)return{ok:true,markets:[],cur:null,reason:""};
 var cur=marketForTable(table,nowT());
 if(cur&&bound.some(function(m){return m.id===cur.id}))
  return{ok:true,markets:bound,cur:cur,reason:""};
 var names=bound.map(function(m){
  return m.name+"（"+m.start+"-"+m.end+"）"}).join("、");
 return{ok:false,markets:bound,cur:cur,
  reason:"仅限"+names+"可用，现在是"+(cur?cur.name:"其他时段")}}
function promoMarketOk(p,table){
 if(!p)return true;
 return marketBindCheck(["promos","groupBuys","recharge"],[p.id],table).ok}
function couponMarketCheck(c,table){
 if(!c)return{ok:true,markets:[],cur:null,reason:""};
 var ids=[c.id,c.tplId];
 var tpl=(S.coupons||[]).filter(function(x){
  return (c.tplId&&x.id===c.tplId)||x.name===c.name})[0];
 if(tpl)ids.push(tpl.id);
 return marketBindCheck(["coupons","groupBuys"],ids,table)}
/* split-gpt: dishMarketState 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function marketNow(table){
 var c=ensurePriceCfg();if(!c.marketOn)return null;
 return marketForTable(table,nowT())}
/* split-gpt: dishActivityOn 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* 当前应卖价：活动价 > 市别价 > 原价（规格价在选规格时定） */
/* split-gpt: dishPriceNow 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* 菜品设置快速改价：列表里直接改价格/会员价，失焦或回车保存 */
document.addEventListener("change",function(e){
 var el=e.target;
 if(!el.classList||!el.classList.contains("dish-quick-price"))return;
 var d=dishById(el.getAttribute("data-id")),kind=el.getAttribute("data-kind");
 if(!d||(kind!=="price"&&kind!=="member"))return;
 var old=kind==="price"?d.price:d.member;
 if(typeof permCan==="function"&&!permCan("op_price")){
  el.value=old;toast("没有改价权限");return}
 var raw=String(el.value).trim(),nv=parseFloat(raw);
 if(raw===""&&kind==="member")nv=d.price;
 if(validPrice(nv)==null){el.value=old;
  toast("价格填 0 到 "+PRICE_MAX+" 之间的数");return}
 nv=Math.round(nv*100)/100;
 if(nv===old){el.value=nv;return}
 d[kind]=nv;el.value=nv;
 opLog("收银台（老板）","老板","改价","—",nv,
  d.name+(kind==="member"?" 会员价 ":" 价格 ")+money(old)+" → "+money(nv));
 flushSave();toast(d.name+(kind==="member"?"会员价":"价格")+"已改 "+money(nv))});
document.addEventListener("keydown",function(e){
 if(e.key==="Enter"&&e.target.classList
  &&e.target.classList.contains("dish-quick-price")){
  e.preventDefault();e.target.blur()}});
/* 市别绑定菜品填了市别价：自动勾选该菜并打开启用市别价，保存即生效 */
document.addEventListener("change",function(e){
 var el=e.target;
 if(!el.classList||!el.classList.contains("mk-dish-price-input"))return;
 if(!(parseFloat(el.value)>0))return;
 var item=el.closest(".mk-dish-item"),cb=item&&item.querySelector(".mk-b-dish");
 if(cb)cb.checked=true;
 var on=document.getElementById("mk-market-on");if(on)on.checked=true});
/* split-gpt: dishHasSpec 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* ---- 结账参数（全局） ---- */
document.addEventListener("change",function(e){
 var el=e.target;if(!el.getAttribute||el.getAttribute("data-pay-toggle")===null)return;
 var i=parseInt(el.getAttribute("data-pay-toggle"),10),x=payListEnsure()[i];
 if(!x)return;x.on=el.checked;payListSyncFlags();save();render();
 toast(x.name+(x.on?" 已启用，结账页能选":" 已停用，结账页不出现"))});
function payListEnsure(){
 if(!S.settings)S.settings={};
 var cc=(S.checkoutCfg||{});
 if(!Array.isArray(S.settings.payList)||!S.settings.payList.length){
  S.settings.payList=[
   {name:"微信",on:S.settings.payWechat!==false},
   {name:"支付宝",on:S.settings.payAlipay!==false},
   {name:"现金",on:S.settings.payCash!==false},
   {name:"刷卡",on:S.settings.payCard!==false},
   {name:"签单",on:cc.allowCredit!==false},
   {name:"挂账",on:cc.allowCredit!==false},
   {name:"团购验券",on:true},
   {name:"会员余额",on:false},
   {name:"免单",on:cc.allowFree!==false},
   {name:"抖音团购",on:false},{name:"美团团购",on:false},
   {name:"储值卡",on:false},{name:"代金券",on:false},
   {name:"云闪付",on:false},{name:"银行卡转账",on:false}]}
 ["抖音团购","美团团购","储值卡","代金券","云闪付","银行卡转账","会员余额"].forEach(function(n){
  if(!S.settings.payList.some(function(x){return x.name===n}))
   S.settings.payList.push({name:n,on:false})});
 return S.settings.payList}
function payListSyncFlags(){
 var L=payListEnsure(),m={};L.forEach(function(x){m[x.name]=!!x.on});
 S.settings.payWechat=!!m["微信"];S.settings.payAlipay=!!m["支付宝"];
 S.settings.payCash=!!m["现金"];S.settings.payCard=!!m["刷卡"]}
function payNamesOn(){return payListEnsure().filter(function(x){return x.on})
 .map(function(x){return x.name})}
/* 支付方式下拉：只列已开通的，同步支付设置 */
function payMethodOptionsHtml(sel){
 var names=payNamesOn();if(!names.length)names=["现金"];
 return names.map(function(n){return '<option value="'+esc(n)+'"'
  +(n===sel?" selected":"")+">"+esc(n)+"</option>"}).join("")}
function ensureCheckoutCfg(){
 if(!S.checkoutCfg)S.checkoutCfg={};
 var c=S.checkoutCfg,def={allowCombo:true,allowSplit:true,allowAA:true,
  allowFree:true,allowCredit:true,allowPoints:true,pointsPerYuan:100,
  pointsMaxPct:50,allowPrepaid:false,allowInvoice:true,
  minDiscount:0,managerCode:"",freeNeedReason:true,creditNeedName:true,creditLimit:0,
  cashRequireReceived:false,defaultPrint:true,defaultCopies:1,
  defaultDrawer:true,roundDefault:"biz",serviceFeeBase:"subtotal",
  payMethods:"微信,支付宝,现金,刷卡,签单,挂账,团购验券,会员余额,免单"};
 Object.keys(def).forEach(function(k){if(c[k]===undefined)c[k]=def[k]});
 return c}
/* ---- 审计C: 退款状态/预付/押金/分单/回库纯判断 ---- */
function refundChannelStatusOk(d){
 if(!d)return false;
 /* refundStatus 字段语义就是退款状态, success 可认; 通用 status/tradeStatus
    的 success 是原支付成功(查单常回), 当退款成功会假落账钱没退, 不认 */
 var rs=String(d.refundStatus||"").toLowerCase();
 if(rs)return rs==="refunded"||rs==="refund_success"||rs==="success"
  ||rs==="succeeded"||rs==="refund_succeeded";
 var s=String((d.status||d.tradeStatus||d.payStatus||d.state)||"")
  .toLowerCase();
 return s==="refunded"||s==="refund_success"||s==="refund_succeeded"}
function refundResponseFen(d){
 if(!d)return null;
 var v=d.refundAmountFen!=null?d.refundAmountFen
  :d.refundFen!=null?d.refundFen
  :d.refund_amount_fen!=null?d.refund_amount_fen:null;
 if(v!=null&&isFinite(+v))return Math.round(+v);
 v=d.refundAmount!=null?d.refundAmount
  :d.refund_amount!=null?d.refund_amount:null;
 if(v!=null&&isFinite(+v))return Math.round(+v*100);
 return null}
function prepaidValidate(acct,amt,memberId){
 amt=Math.round((+amt||0)*100)/100;
 if(!(amt>0))return{ok:true,amt:0};
 if(!acct)return{ok:false,error:"预付抵扣先选预付款账户，没选不抵扣"};
 if(acct.status&&acct.status!=="正常")
  return{ok:false,error:"预付款账户已"+acct.status+"，不能抵扣"};
 if(acct.memberId&&memberId&&acct.memberId!==memberId)
  return{ok:false,error:"这个预付款账户不是当前会员的，不能抵扣"};
 if(amt>(+acct.balance||0)+0.005)
  return{ok:false,error:"预付余额不足：余额 "+money(acct.balance||0)
   +"，本次抵扣 "+money(amt)};
 return{ok:true,amt:amt}}
function splitItemKeysOf(items){var seen={},out=[];
 (items||[]).forEach(function(i){var k=i&&(i.key||i);
  if(k&&!seen[k]){seen[k]=1;out.push(k)}});return out}
function splitCheckoutKey(base,items){
 return (base||"split")+"|split|"
  +splitItemKeysOf(items).slice().sort().join(",")}
function splitKeysOverlap(a,b){var seen={};
 (a||[]).forEach(function(k){seen[k]=1});
 return (b||[]).some(function(k){return !!seen[k]})}
function depositCashNetCalc(list,date,fromTime){
 var net=0;(list||[]).forEach(function(x){
  if(!x||x.method!=="现金"||x.bizDate!==date)return;
  if(fromTime&&String(x.time||"").slice(11)<=fromTime)return;
  if(x.kind==="收押金"&&x.status==="已收")net+=(+x.amount||0);
  else if(x.kind==="退押金"&&x.status==="已退")net-=(+x.amount||0)});
 return Math.round(net*100)/100}
function prepaidCashNetCalc(list,date,fromTime){
 var net=0;(list||[]).forEach(function(x){
  if(!x||x.method!=="现金"||x.bizDate!==date)return;
  if(fromTime&&String(x.time||"").slice(11)<=fromTime)return;
  if(x.kind==="收预付"&&x.status==="已收")net+=(+x.amount||0);
  else if(x.kind==="退预付"&&x.status==="已退")net-=(+x.amount||0)});
 return Math.round(net*100)/100}
function restoreAllocPlan(alloc,dq){
 var parts=[],left=Math.round((+dq||0)*1000)/1000;
 (alloc||[]).forEach(function(a){
  if(left<=0.0001||!a)return;
  var avail=Math.round(((+a.qty||0)-(+a.restored||0))*1000)/1000;
  if(avail<=0)return;
  var take=Math.min(avail,left);
  a.restored=Math.round(((+a.restored||0)+take)*1000)/1000;
  left=Math.round((left-take)*1000)/1000;
  parts.push({batchId:a.batchId||"",qty:take,price:+a.price||0,
   expire:a.expire||"",inAt:a.inAt||"",wh:a.wh||"",
   quarantine:!!a.quarantine,untraced:!!a.untraced})});
 return{parts:parts,untraced:Math.max(0,left)}}
/* ---- 预付款账户/流水 ---- */
function prepaidAccounts(){
 if(!Array.isArray(S.prepaidAccounts))S.prepaidAccounts=[];
 return S.prepaidAccounts}
function prepaidAcctById(id){
 return prepaidAccounts().filter(function(a){return a.id===id})[0]||null}
function prepaidLedgerAdd(kind,acct,amount,method,tradeNo,status,billId,note){
 if(!Array.isArray(S.prepaidLedger))S.prepaidLedger=[];
 var rec={id:uid("pp"),time:today()+" "+nowT(),bizDate:today(),
  shift:typeof currentShiftLabel==="function"?currentShiftLabel():"",
  cashier:typeof loginPersonName==="function"?loginPersonName():"",
  kind:kind,acctId:acct?acct.id:"",name:acct?acct.name:"",
  phone:acct?acct.phone||"":"",amount:Math.round((+amount||0)*100)/100,
  balanceAfter:acct?Math.round((+acct.balance||0)*100)/100:null,
  method:method||"",tradeNo:tradeNo||"",status:status||"",
  billId:billId||"",note:note||""};
 S.prepaidLedger.unshift(rec);return rec}
/* ---- 押金流水 ---- */
function depositLedgerAdd(kind,amount,method,tradeNo,status,ref,note){
 if(!Array.isArray(S.depositLedger))S.depositLedger=[];
 ref=ref||{};
 var rec={id:uid("dep"),time:today()+" "+nowT(),bizDate:today(),
  shift:typeof currentShiftLabel==="function"?currentShiftLabel():"",
  cashier:typeof loginPersonName==="function"?loginPersonName():"",
  kind:kind,amount:Math.round((+amount||0)*100)/100,
  method:method||"现金",tradeNo:tradeNo||"",status:status||"",
  resId:ref.resId||"",tableId:ref.tableId||"",billId:ref.billId||"",
  name:ref.name||"",table:ref.table||"",note:note||""};
 S.depositLedger.unshift(rec);return rec}
/* 清台退押金: 营业中桌押金清零前必须记退押金流水(进交班现金净额);
   已结账(paid)桌押金已在结账时抵扣/退剩余, 清台不再重复退 */
function depositRefundOnClear(t,note){
 if(!t||t.status==="paid")return 0;
 var amt=Math.round((+t.deposit||0)*100)/100;
 if(!(amt>0))return 0;
 depositLedgerAdd("退押金",amt,t.depositMethod||"现金",t.depositTradeNo||"","已退",
  {tableId:t.id||"",table:t.name||""},note||"清台退押金");
 return amt}
/* 押金转桌: 转/并/联/拆台押金只换桌不流动现金, 记审计流水(待抵扣, 不进交班现金) */
function depositTransferLedger(fromT,toT,amt,note){
 amt=Math.round((+amt||0)*100)/100;
 if(!(amt>0)||!fromT||!toT)return 0;
 depositLedgerAdd("押金转桌",amt,fromT.depositMethod||"现金",fromT.depositTradeNo||"","待抵扣",
  {tableId:toT.id||"",table:toT.name||""},
  (note||"押金转桌")+" "+(fromT.name||"")+"→"+(toT.name||""));
 return amt}
/* ---- 打印设置（全局） ---- */
function ensurePrintSettings(){
 var c=ensurePrintCfg();
 var def={autoRetry:true,retrySec:30,maxRetries:5,faultVoice:true,
  faultModal:false,failover:true,recordKeep:300,queueKeepDays:7,
  splitKitchen:false,mergeSameDish:true,sortKitchen:"order",
  mobilePrint:true,cloudPrintUrl:"",cloudPrintToken:"",
  defaultFront:"",defaultKitchen:"",backupFront:"",backupKitchen:"",
  heartbeatSec:60,autoReconnect:true,printDelaySec:0,labelW:40,labelH:30};
 Object.keys(def).forEach(function(k){if(c[k]===undefined)c[k]=def[k]});
 return c}

/* ===== 票据排版引擎（客如云式正式小票）：80mm=48列 / 58mm=32列，汉字占2列 ===== */
function tkCols(tc){return (tc&&tc.paper)==="58"?32:48}
function tkW(s){s=String(s==null?"":s);var w=0;
 for(var i=0;i<s.length;i++){var ch=s.charAt(i);
  w+=(s.charCodeAt(i)>0xFF||ch==="¥"||ch==="￥")?2:1}return w}
function tkPadR(s,w){s=String(s==null?"":s);var d=w-tkW(s);
 return d>0?s+new Array(d+1).join(" "):s}
function tkPadL(s,w){s=String(s==null?"":s);var d=w-tkW(s);
 return d>0?new Array(d+1).join(" ")+s:s}
function tkCenter(s,cols){s=String(s==null?"":s);var d=cols-tkW(s);
 return d>0?new Array(Math.floor(d/2)+1).join(" ")+s:s}
function tkWrap(s,w){s=String(s==null?"":s);var out=[],cur="",cw=0;
 for(var i=0;i<s.length;i++){var ch=s.charAt(i),c=tkW(ch);
  if(cw+c>w&&cur){out.push(cur);cur="";cw=0}cur+=ch;cw+=c}
 if(cur||!out.length)out.push(cur);return out}
function tkKV(label,value,cols){value=String(value==null?"":value);
 if(tkW(label)+tkW(value)+1>cols)
  return tkWrap(label,cols).concat([tkPadL(value,cols)]);
 return [tkPadR(label,cols-tkW(value))+value]}
function tkKV2(a,b,cols){a=String(a||"");b=String(b||"");
 if(!b)return a?[a]:[];if(!a)return [b];
 var half=Math.floor(cols/2);
 if(tkW(a)>=half||tkW(b)>cols-half)return [a,b];
 return [tkPadR(a,half)+b]}
function tkNum(n){var dec=2;
 try{if(typeof S!=="undefined"&&S&&S.priceCfg&&S.priceCfg.decimals!==undefined)
  dec=Math.max(0,Math.min(2,parseInt(S.priceCfg.decimals,10)||0))}catch(e){}
 return (Math.round((+n||0)*100)/100).toFixed(dec)}
function tkSep(tc){return ticketSepLine(tc)||new Array(tkCols(tc)+1).join("-")}
/* 票头：店名居中 / 页眉 / 电话地址居中 / 单据名居中 / 元信息两列 / 分隔线 */
function tkAlignLine(l,cols,align){
 if(align==="left")return l;
 if(align==="right")return tkPadL(l,cols);
 return tkCenter(l,cols)}
function __fsc104830(__fsL104829){
__fsL104829.st=(S.store);__fsL104829.cfg=(ensureReceiptCfg());__fsL104829.cols=(tkCols(__fsL104829.tc));__fsL104829.lines=([]);
__fsL104829.storeLines=([]);__fsL104829.titleLines=([]);
if(!__fsL104829.skipStore&&__fsL104829.tc.showStore)tkWrap(__fsL104829.st.name,__fsL104829.cols).forEach(function(l){
  __fsL104829.storeLines.push(tkAlignLine(l,__fsL104829.cols,__fsL104829.tc.storeAlign||"center"))});
tkWrap(__fsL104829.title,__fsL104829.cols).forEach(function(l){
  __fsL104829.titleLines.push(tkAlignLine(l,__fsL104829.cols,__fsL104829.tc.titleAlign||"center"))});
__fsL104829.titleFirst=(__fsL104829.tc.titlePos==="top"||__fsL104829.tc.storePos==="afterTitle");
if(__fsL104829.titleFirst)__fsL104829.lines=__fsL104829.lines.concat(__fsL104829.titleLines,__fsL104829.storeLines);
 else __fsL104829.lines=__fsL104829.lines.concat(__fsL104829.storeLines,__fsL104829.titleLines);
}
function __fsc104831(__fsL104829){
if(!__fsL104829.skipStore){
  __fsL104829.hd=(__fsL104829.tc.headerText||__fsL104829.cfg.header);
  if(__fsL104829.hd)tkWrap(__fsL104829.hd,__fsL104829.cols).forEach(function(l){__fsL104829.lines.push(tkCenter(l,__fsL104829.cols))});
  if(__fsL104829.tc.showPhone&&__fsL104829.st.phone)__fsL104829.lines.push(tkCenter("电话 "+__fsL104829.st.phone,__fsL104829.cols));
  if(__fsL104829.tc.showAddr&&__fsL104829.st.address)tkWrap(__fsL104829.st.address,__fsL104829.cols).forEach(function(l){
   __fsL104829.lines.push(tkCenter(l,__fsL104829.cols))})}
__fsL104829.lines.push(tkSep(__fsL104829.tc));
(__fsL104829.meta||[]).forEach(function(p){
  tkKV2(p[0],p[1],__fsL104829.cols).forEach(function(l){__fsL104829.lines.push(l)})});
if(__fsL104829.meta&&__fsL104829.meta.length)__fsL104829.lines.push(tkSep(__fsL104829.tc));
return {__r:1,v:(__fsL104829.lines)};
}
function tkHead(tc,title,meta,skipStore){var __fsL104829={__this:this,__args:arguments};__fsL104829.tc=tc;__fsL104829.title=title;__fsL104829.meta=meta;__fsL104829.skipStore=skipStore;var __hs=[__fsc104830,__fsc104831];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104829);if(__o&&__o.__r)return __o.v}}
function tkFoot(tc,thanks){
 var st=S.store,cols=tkCols(tc),lines=[tkSep(tc)];
 if(thanks!==false)lines.push(tkCenter("谢谢惠顾，欢迎再来",cols));
 if(tc.showPhone&&st.phone)lines.push(tkCenter("电话 "+st.phone,cols));
 if(tc.showAddr&&st.address)tkWrap(st.address,cols).forEach(function(l){
  lines.push(tkCenter(l,cols))});
 return lines}
/* 菜品实际单价：会员结账显示会员价，活动/团购价即成交价，原价另行标注 */
function tkUnitPrice(i,isMember){
 var d=dishById(i.dishId),retail=i.basePrice!=null?i.basePrice:i.price;
 var unit=i.price,label=i.priceLabel||"";
 if(isMember&&d&&d.member!=null){
  var mp=i.weight?Math.round(d.member*i.weight*100)/100:d.member;
  if(mp<unit){unit=mp;label="会员价"}}
 return {unit:unit,retail:retail,label:label,
  save:Math.max(0,Math.round((retail-unit)*100)/100)}}
/* 菜品表：菜名/数量/单价/金额四列对齐，规格做法备注缩进，赠退标注 */
function __fsp104833(__fsL104832){return (__fsL104832.items||[])}
function __fsc104836(__fsL104832){
if(__fsL104832.__up.opts.groupCat){__fsL104832._d0=(dishById(__fsL104832.i.dishId));__fsL104832._cat=((__fsL104832._d0&&__fsL104832._d0.cat)||__fsL104832.i.cat||"其他");
   if(__fsL104832._cat!==__fsL104832.__up._lastCat){__fsL104832.__up._lastCat=__fsL104832._cat;__fsL104832.__up.lines.push("【"+__fsL104832._cat+"】")}}
__fsL104832.up=(tkUnitPrice(__fsL104832.i,__fsL104832.__up.opts.isMember));
__fsL104832.tag=(isGiftItem(__fsL104832.i)?"（赠）":__fsL104832.i.status==="returned"?"（退）":__fsL104832.i.waitCall?"（等叫）":__fsL104832.i.slow?"（缓上）":__fsL104832.i.called?"（叫起）":__fsL104832.i.pack?"（打包）":"");
__fsL104832.amt=(isGiftItem(__fsL104832.i)?0:__fsL104832.up.unit*(__fsL104832.i.qty||0));
if(isGiftItem(__fsL104832.i))__fsL104832.amt=null;
if(__fsL104832.i.status==="returned")__fsL104832.amt=-Math.abs(__fsL104832.amt);
__fsL104832.qtyTxt=(String(Math.round((__fsL104832.i.qty||0)*100)/100));
__fsL104832.nameLines=(tkWrap(__fsL104832.i.name+__fsL104832.tag,__fsL104832.__up.nameW));
__fsL104832.dsh=(dishById(__fsL104832.i.dishId));
__fsL104832.memUnit=((__fsL104832.dsh&&__fsL104832.dsh.member!=null)
   ?(__fsL104832.i.weight?Math.round(__fsL104832.dsh.member*__fsL104832.i.weight*100)/100:__fsL104832.dsh.member):__fsL104832.up.unit);
if(__fsL104832.__up.opts.isMember)__fsL104832.memUnit=__fsL104832.up.unit;
__fsL104832.__up.lines.push(tkPadR(__fsL104832.nameLines[0],__fsL104832.__up.nameW)
   +(__fsL104832.__up.showQty?tkPadL(__fsL104832.qtyTxt,__fsL104832.__up.qtyW):"")
   +(__fsL104832.__up.showPrice?tkPadL(__fsL104832.__up.dual?tkNum(__fsL104832.up.retail):money(__fsL104832.up.unit),__fsL104832.__up.priceW):"")
   +(__fsL104832.__up.dual&&__fsL104832.__up.showPrice?tkPadL(tkNum(__fsL104832.memUnit),__fsL104832.__up.memW):"")
   +(__fsL104832.__up.showAmt?tkPadL(__fsL104832.amt==null?"赠送":(__fsL104832.__up.dual?tkNum(__fsL104832.amt):money(__fsL104832.amt)),__fsL104832.__up.amtW):""));
__fsL104832.nameLines.slice(1).forEach(function(l){__fsL104832.__up.lines.push("  "+l)});
__fsL104832.subs=([]);
}
function __fsc104837(__fsL104832){
if(!__fsL104832.__up.dual&&__fsL104832.up.save>0&&!isGiftItem(__fsL104832.i)&&__fsL104832.i.status!=="returned")
   __fsL104832.subs.push((__fsL104832.up.label||"优惠价")+" 原价"+money(__fsL104832.up.retail)
    +" 省"+money(__fsL104832.up.save*(__fsL104832.i.qty||0)));
}
function __fsc104838(__fsL104832){
if(__fsL104832.__up.dual&&__fsL104832.up.label&&__fsL104832.up.label!=="会员价"
   &&!isGiftItem(__fsL104832.i)&&__fsL104832.i.status!=="returned")
   __fsL104832.subs.push(__fsL104832.up.label+" 省"+tkNum(__fsL104832.up.save*(__fsL104832.i.qty||0)));
  else if(__fsL104832.up.label&&__fsL104832.up.label!=="会员价")__fsL104832.subs.push(__fsL104832.up.label);
if(__fsL104832.__up.tc.showWeight&&__fsL104832.i.weight&&__fsL104832.i.name.indexOf("斤")<0)
   __fsL104832.subs.push("称重 "+__fsL104832.i.weight+"斤");
}
function __fsc104839(__fsL104832){
if(__fsL104832.__up.tc.showTaste&&__fsL104832.i.taste)__fsL104832.subs.push("口味："+__fsL104832.i.taste);
if(__fsL104832.i.waitCall)__fsL104832.subs.push("★等叫：先别做，等叫起再做");
if(__fsL104832.i.pack)__fsL104832.subs.push("★打包");
if(__fsL104832.__up.tc.showNote&&__fsL104832.i.note&&__fsL104832.i.note!==__fsL104832.i.taste)__fsL104832.subs.push(__fsL104832.i.note);
__fsL104832.subs.forEach(function(s){
   tkWrap(s,__fsL104832.__up.cols-2).forEach(function(l){__fsL104832.__up.lines.push("  "+l)})})
}
function __fsd104835(Lup,__this,__args,i){var __fsL104832={__up:Lup,__this:__this,__args:__args};__fsL104832.i=i;var __hs=[__fsc104836,__fsc104837,__fsc104838,__fsc104839];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104832);if(__o&&__o.__r)return __o.v}}
function __fsp104834(__fsL104832){return (function (i){return __fsd104835(__fsL104832,this,arguments,i)})}
function __fsc104840(__fsL104832){
__fsL104832.opts=__fsL104832.opts||{};
__fsL104832.cols=(tkCols(__fsL104832.tc));
__fsL104832.showQty=(__fsL104832.opts.forceCols||__fsL104832.tc.showQty!==false);
__fsL104832.showPrice=(__fsL104832.opts.forceCols||__fsL104832.tc.showUnitPrice!==false);
__fsL104832.showAmt=(__fsL104832.opts.forceCols||__fsL104832.tc.showAmount!==false);
__fsL104832.dual=(!!__fsL104832.opts.dualPrice);
__fsL104832.qtyW=(__fsL104832.showQty?(__fsL104832.cols===32?4:6):0);
__fsL104832.priceW=(__fsL104832.showPrice?(__fsL104832.dual?(__fsL104832.cols===32?6:8):(__fsL104832.cols===32?7:9)):0);
__fsL104832.memW=(__fsL104832.dual&&__fsL104832.showPrice?(__fsL104832.cols===32?6:8):0);
__fsL104832.amtW=(__fsL104832.showAmt?(__fsL104832.dual?(__fsL104832.cols===32?6:8):(__fsL104832.cols===32?8:10)):0);
__fsL104832.nameW=(__fsL104832.cols-__fsL104832.qtyW-__fsL104832.priceW-__fsL104832.memW-__fsL104832.amtW);
__fsL104832.lines=([tkPadR("菜名",__fsL104832.nameW)
  +(__fsL104832.showQty?tkPadL("数量",__fsL104832.qtyW):"")
  +(__fsL104832.showPrice?tkPadL(__fsL104832.dual?"零售价":"单价",__fsL104832.priceW):"")
  +(__fsL104832.dual&&__fsL104832.showPrice?tkPadL("会员价",__fsL104832.memW):"")
  +(__fsL104832.showAmt?tkPadL("金额",__fsL104832.amtW):"")]);
__fsL104832._lastCat=(null);
void(__fsp104833(__fsL104832).forEach(__fsp104834(__fsL104832)));
return {__r:1,v:(__fsL104832.lines)};
}
function tkItemLines(items,tc,opts){var __fsL104832={__this:this,__args:arguments};__fsL104832.items=items;__fsL104832.tc=tc;__fsL104832.opts=opts;var __hs=[__fsc104840];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104832);if(__o&&__o.__r)return __o.v}}
