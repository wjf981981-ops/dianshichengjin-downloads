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
function ticketFieldOfLine(line,tc){
 var t=String(line||"").trim();if(!t)return "";
 var st=(typeof S!=="undefined"&&S.store)||{};
 if(st.name&&t===st.name)return "showStore";
 if(st.address&&t===st.address)return "showAddr";
 /* 自定义内容后按自定义文字认字段，排序/字号不失效 */
 if(tc&&tc.fieldCfg){
  var cks=Object.keys(tc.fieldCfg);
  for(var ci=0;ci<cks.length;ci++){
   var ctxt=String((tc.fieldCfg[cks[ci]]||{}).text||"").trim();
   if(ctxt&&t.indexOf(ctxt)===0)return cks[ci]}}
 var rules=[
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
  ["showAmount",/^菜名\s/],["showWeight",/称重|重量[:：]/]];
 for(var i=0;i<rules.length;i++)if(rules[i][1].test(t))return rules[i][0];
 return ""}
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
function classifyTicket(title,kind){
 var t=String(title||"");
 if(/测试页/.test(t))return "test";
 if(/客看单/.test(t))return "guest";
 if(/消费清单/.test(t))return "consume";
 if(/厨房总单/.test(t))return "kitchenTotal";
 if(/堂口单/.test(t))return "station";
 if(/交接单/.test(t))return "shift";
 if(/关账单/.test(t))return "daily";
 if(/结账单/.test(t))return "bill";
 if(/预结单|对账单/.test(t))return "prebill";
 if(/催菜/.test(t))return "urge";
 if(/外卖单/.test(t))return "delivery";
 if(/退菜/.test(t))return "return";
 if(/赠菜/.test(t))return "gift";
 if(/转台|并台|联台/.test(t))return "move";
 if(/后厨单|厨打/.test(t))return "kitchen";
 if(/制作单/.test(t))return "making";
 if(/等位|号码/.test(t))return "wait";
 if(/储值/.test(t))return "stored";
 if(/会员/.test(t))return "member";
 if(/日结/.test(t))return "daily";
 if(/交班|交接/.test(t))return "shift";
 if(/预订/.test(t))return "reserve";
 if(/条码|标签/.test(t))return "label";
 if(/报表/.test(t))return "report";
 if(kind==="厨房")return "kitchen";
 if(kind==="标签")return "label";
 return "other"}
function ticketSepLine(cfg,paper){
 var ch=cfg.separator||"-";if(ch==="none")return "";
 var cols=(paper||cfg.paper)==="58"?32:48;
 var out="";while(out.length<cols)out+=ch;return out.slice(0,cols)}
/* 打印前按单据参数加工文本：标题/页眉/广告/页脚/分隔线/重打标记/中英标题 */
function applyTicketText(title,content,type,opts){
 opts=opts||{};var cfg=ensureTicketCfg(type);
 var lines=String(content||title||"").split("\n");
 lines=applyTicketFieldSeq(applyTicketFieldText(lines,cfg),cfg);
 var sep=ticketSepLine(cfg);
 lines=lines.map(function(l){return /^-{6,}$/.test(l.trim())?sep:l})
  .filter(function(l,i,arr){return !(l===""&&arr[i-1]==="")});
 if(cfg.titleCustom){
  var label=ticketLabel(type).split("/")[0];
  for(var i=0;i<Math.min(3,lines.length);i++){
   if(lines[i].indexOf(label)>=0){lines[i]=lines[i].replace(label,cfg.titleCustom);break}}}
 if(cfg.lang==="zh-en"){
  var en={bill:"RECEIPT",prebill:"PRE-BILL",kitchen:"KITCHEN",making:"ORDER",
   wait:"QUEUE",daily:"DAILY",shift:"SHIFT",report:"REPORT",label:"LABEL"}[type];
  if(en&&lines.length)lines[0]=lines[0]+" / "+en}
 var head=[];
 if(cfg.headerText&&lines.indexOf(cfg.headerText)<0)head.push(cfg.headerText);
 if(head.length)lines=head.concat(lines);
 var tail=[];
 if(opts.reprint&&cfg.showReprintMark)tail.push("（重打）");
 if(cfg.adText)tail.push(cfg.adText);
 if(cfg.footerText&&lines.indexOf(cfg.footerText)<0)tail.push(cfg.footerText);
 if(tail.length){if(sep)lines.push(sep);lines=lines.concat(tail)}
 return lines.join("\n")}
function ticketSampleText(type){
 var cfg=ensureTicketCfg(type),cols=tkCols(cfg);
 var title=cfg.titleCustom||ticketLabel(type).split("/")[0];
 var demoItems=[
  {name:"招牌水煮鱼",qty:1,price:88,basePrice:98,priceLabel:"活动价",
   note:"微辣 不要香菜",status:"sent",dishId:""},
  {name:"回锅肉",qty:2,price:42,basePrice:42,note:"少盐",status:"sent",dishId:""},
  {name:"米饭",qty:3,price:3,basePrice:3,status:"sent",dishId:""},
  {name:"冰粉",qty:1,price:12,basePrice:12,status:"gift",dishId:""}];
 if(type==="kitchen"||type==="making"||type==="station"||type==="kitchenTotal"){
  var fakeT={name:"A1桌",people:3,waiter:"小王",memberId:"",area:"大厅",
   order:demoItems};
  return kitchenTicketText(fakeT,demoItems,type,cfg.station||"热菜")}
 if(type==="wait")
  return waitTicketText({num:8,name:"郑先生",people:4,phone:"13800002222",
   createdAt:nowT()},2);
 if(type==="label")
  return labelTicketText({name:"回锅肉",spec:"微辣",price:42,
   shelfDays:2,barcode:"690000000001"},"A1桌");
 if(type==="delivery")
  return deliveryTicketText({no:"WM1001",platform:"meituan",date:today(),
   time:nowT(),status:"制作中",customer:"张先生",phone:"13800002222",
   address:"鞍山市铁东区示例路1号",items:demoItems,deliveryFee:3,
   packFee:2,note:"不要香菜",rider:"王师傅",riderPhone:"13900003333"});
 if(type==="return"||type==="gift"||type==="urge"){
  var fakeT2={name:"A1桌",people:3,waiter:"小王",memberId:"",area:"大厅",
   order:demoItems};
  return kitchenTicketText(fakeT2,demoItems.slice(0,2),type,"热菜")}
 if(type==="move"){
  var fromT={name:"A1桌",people:3,waiter:"小王"};
  var destT={name:"A2桌",people:3,waiter:"小王"};
  return moveTicketText(fromT,destT,false,demoItems)}
 if(type==="guest"||type==="consume"||type==="prebill"){
  var gt={name:"A1桌",people:3,waiter:"小王",memberId:"",deposit:50,
   openedAt:"11:30",order:demoItems,area:"大厅"};
  return guestTicketText(gt,type)}
 if(type==="report")return salesDataText();
 if(type==="shift"||type==="daily"){
  var st={date:today(),gross:12860,paid:11980,orders:86,avg:139.3,
   pays:[{name:"微信",n:40,amt:5600},{name:"支付宝",n:22,amt:3100},
    {name:"现金",n:18,amt:2480},{name:"会员余额",n:6,amt:800}],
   cashAmt:2480,cashN:18,voidedN:1,voidedAmt:128,busy:5,holds:2,
   pendingAmt:860};
  return type==="shift"
   ?handoverText(st,{from:"罗夏",to:"小王",reserve:500,counted:2980})
   :dailyText(st,null)}
 var demoBill={id:"B1001",date:today(),time:nowT(),label:"A1桌",people:3,
  openedAt:"11:30",waiter:"小王",cashier:"罗夏",seqNo:"LS000001",
  items:demoItems,subtotal:181,discount:90,discAmt:16.1,coupon:15,
  promoName:"满150减20",promoOff:0,serviceFee:0,deposit:50,
  payable:99.9,paid:99.9,method:"微信",received:100,change:0.1,
  memberName:"张先生",memberPhone:"13800002222",memberCardNo:"M1001",
  pointsEarned:99,memberBalance:320};
 return receiptText(demoBill,false)}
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
function mkRowHtml(m){
 m=m||{};
 try{ensureMarketingCfg()}catch(e){}
 try{ensureMemberCfg()}catch(e){}
 var areas=(S.areas||[]).map(function(a){return[a,a+"（整片）"]});
 var tables=(S.tables||[]).map(function(t){return[t.id,t.name+(t.area?" · "+t.area:""),t.area||"未分区域"]});
 var promos=(S.promos||[]).map(function(x){return[x.id,x.name,"营销活动"]})
  .concat((S.memberPromos||[]).map(function(x){return[x.id,x.name,"会员活动"]}));
 var coupons=(S.coupons||[]).map(function(x){return[x.id,x.name+(x.type?" · "+x.type:""),x.type||"优惠券"]});
 var recharge=(S.rechargePacks||[]).map(function(x){
   return[x.id,(x.name||("充"+x.amt+"送"+x.gift))+"（储值套餐）"]})
  .concat((S.memberPromos||[]).filter(function(x){return /储值|充值/.test(x.type||"")})
   .map(function(x){return[x.id,x.name+"（"+x.type+"）"]}));
 var groups=(S.promos||[]).filter(function(x){return /团购/.test((x.type||"")+(x.name||""))})
   .map(function(x){return[x.id,x.name+"（团购活动）"]})
  .concat((S.coupons||[]).filter(function(x){return /团购/.test((x.type||"")+(x.name||""))})
   .map(function(x){return[x.id,x.name+"（团购券）"]}));
 var nBind=(m.areas||[]).length+(m.tables||[]).length+(m.promos||[]).length
  +(m.coupons||[]).length+(m.dishes||[]).length+(m.groupBuys||[]).length+(m.recharge||[]).length;
 return '<div class="mk-row" data-mkid="'+esc(m.id||"")+'"><div class="mk-main">'
 +'<label class="f"><span>市别名称</span><input class="mk-r-name" value="'+esc(m.name||"")+'" placeholder="如 夜宵"></label>'
 +'<label class="f"><span>开始时间</span><input class="mk-r-start" type="time" value="'+esc(m.start||"")+'"></label>'
 +'<label class="f"><span>结束时间</span><input class="mk-r-end" type="time" value="'+esc(m.end||"")+'"></label>'
 +'<label class="switch"><input type="checkbox" class="mk-r-on" '+(m.on===false?"":"checked")+'> 启用</label>'
 +'<button class="btn" data-act="market-del" title="删掉这个市别">删</button></div>'
 +'<details class="mk-bind"><summary>绑定（桌台/区域/营销活动/会员活动/储值活动/优惠券/套餐菜品/团购）'
 +(nBind?' · 已绑 '+nBind+' 项':"")+'</summary>'
 +mkBindGroup("绑定区域（整片桌台按这个市别）","mk-b-area",areas,m.areas)
 +mkBindGroup("绑定桌台","mk-b-table",tables,m.tables)
 +mkBindGroup("绑定营销活动/会员活动（只在这个市别生效）","mk-b-promo",promos,m.promos)
 +mkBindGroup("绑定储值活动（储值套餐/充值赠送，只在这个市别生效）","mk-b-recharge",recharge,m.recharge)
 +mkBindGroup("绑定优惠券（只在这个市别可用）","mk-b-coupon",coupons,m.coupons)
 +mkDishBindGroup(m)
 +'<label class="f" style="max-width:320px"><span>绑定菜品其他时段</span>'
 +'<select class="mk-r-dishmode"><option value="grey"'
 +(m.dishMode==="hide"?"":" selected")+'>置灰显示</option>'
 +'<option value="hide"'+(m.dishMode==="hide"?" selected":"")+'>隐藏</option></select></label>'
 +mkBindGroup("绑定团购（团购套餐/团购券核销校验市别）","mk-b-group",groups,m.groupBuys)
 +'</details></div>'}
