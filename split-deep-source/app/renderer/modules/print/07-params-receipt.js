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
function mkDishBindGroup(m){
 var sel=m.dishes||[];
 var h='<div class="mk-bind-group"><h4>绑定套餐/菜品（只在这个市别可点，可改市别价）</h4>';
 if(!(S.dishes||[]).length)return h+'<span class="mk-bind-empty">暂无可绑的</span></div></div>';
 var rows=(S.dishes||[]).map(function(d){
  var mv=m.id&&d.marketPrices&&d.marketPrices[m.id]>0?d.marketPrices[m.id]
   :(m.id&&d[m.id+"Price"]>0?d[m.id+"Price"]:"");
  return '<div class="mk-bind-item mk-dish-item"'
   +(sel.indexOf(d.id)>=0?"":' style="display:none"')
   +'><label class="mk-dish-check">'
   +'<input type="checkbox" class="mk-b-dish" value="'+esc(d.id)+'"'
   +(sel.indexOf(d.id)>=0?" checked":"")+'> <span><b>'
   +esc((d.combo?"套餐 · ":"")+d.name)+'</b><small>'
   +esc(d.cat||"")+(d.cat?" · ":"")+'原价 '+money(d.price)+'</small></span></label>'
   +'<label class="mk-dish-price"><span>市别价</span>'
   +'<input type="number" class="mk-dish-price-input" data-dish-id="'+esc(d.id)
   +'" min="0" step="0.01" inputmode="decimal" value="'+mv
   +'" placeholder="同原价" aria-label="'+esc(d.name)+'市别价"></label></div>'}).join("");
 var items=(S.dishes||[]).map(function(d){
  return [d.id,(d.combo?"套餐 · ":"")+d.name+" · 原价 "+money(d.price),d.cat||"其他"]});
 return h+multiPickHtml("mkdish-"+(++_multiSeq),"绑定套餐/菜品",items,sel,"",
  false,false,'<div class="mk-dish-list">'+rows+"</div>")+"</div>"}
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
function dishMarketState(d,table){
 if(!d)return{ok:true,mode:"",markets:[],cur:null,reason:""};
 var chk=marketBindCheck(["dishes"],[d.id],table);
 if(chk.ok)return{ok:true,mode:"",markets:chk.markets,cur:chk.cur,reason:""};
 return{ok:false,mode:chk.markets[0].dishMode==="hide"?"hide":"grey",
  markets:chk.markets,cur:chk.cur,reason:chk.reason}}
function marketNow(table){
 var c=ensurePriceCfg();if(!c.marketOn)return null;
 return marketForTable(table,nowT())}
function dishActivityOn(d){
 var c=ensurePriceCfg();
 if(!c.activityOn||!(d.activityPrice>0))return false;
 var t=today();
 if(d.activityStart&&t<d.activityStart)return false;
 if(d.activityEnd&&t>d.activityEnd)return false;
 return true}
/* 当前应卖价：活动价 > 市别价 > 原价（规格价在选规格时定） */
function dishPriceNow(d,table){
 if(!d)return{price:0,label:""};
 if(dishActivityOn(d))return{price:d.activityPrice,label:"活动价"};
 if(isRetailMode()&&d.nearOff>0&&d.nearOff<100){
  var _st=retailBatchState(d);
  if(_st&&_st.near)return{price:Math.round(d.price*d.nearOff)/100,label:"临期特价"}}
 if(table===undefined){var _ct=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
  table=_ct||null}
 var m=marketNow(table);
 if(m){var mp=(d.marketPrices&&d.marketPrices[m.id]>0)?d.marketPrices[m.id]
   :(d[m.id+"Price"]>0?d[m.id+"Price"]:0);
  if(mp>0)return{price:mp,label:m.name+"价"}}
 return{price:d.price,label:""}}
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
function dishHasSpec(d){
 var c=ensurePriceCfg();
 return c.specOn&&d&&(d.specSmall>0||d.specMid>0||d.specLarge>0)}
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
function tkHead(tc,title,meta,skipStore){
 var st=S.store,cfg=ensureReceiptCfg(),cols=tkCols(tc),lines=[];
 var storeLines=[],titleLines=[];
 if(!skipStore&&tc.showStore)tkWrap(st.name,cols).forEach(function(l){
  storeLines.push(tkAlignLine(l,cols,tc.storeAlign||"center"))});
 tkWrap(title,cols).forEach(function(l){
  titleLines.push(tkAlignLine(l,cols,tc.titleAlign||"center"))});
 var titleFirst=tc.titlePos==="top"||tc.storePos==="afterTitle";
 if(titleFirst)lines=lines.concat(titleLines,storeLines);
 else lines=lines.concat(storeLines,titleLines);
 if(!skipStore){
  var hd=tc.headerText||cfg.header;
  if(hd)tkWrap(hd,cols).forEach(function(l){lines.push(tkCenter(l,cols))});
  if(tc.showPhone&&st.phone)lines.push(tkCenter("电话 "+st.phone,cols));
  if(tc.showAddr&&st.address)tkWrap(st.address,cols).forEach(function(l){
   lines.push(tkCenter(l,cols))})}
 lines.push(tkSep(tc));
 (meta||[]).forEach(function(p){
  tkKV2(p[0],p[1],cols).forEach(function(l){lines.push(l)})});
 if(meta&&meta.length)lines.push(tkSep(tc));
 return lines}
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
function tkItemLines(items,tc,opts){
 opts=opts||{};var cols=tkCols(tc);
 var showQty=opts.forceCols||tc.showQty!==false;
 var showPrice=opts.forceCols||tc.showUnitPrice!==false;
 var showAmt=opts.forceCols||tc.showAmount!==false;
 var dual=!!opts.dualPrice;
 var qtyW=showQty?(cols===32?4:6):0;
 var priceW=showPrice?(dual?(cols===32?6:8):(cols===32?7:9)):0;
 var memW=dual&&showPrice?(cols===32?6:8):0;
 var amtW=showAmt?(dual?(cols===32?6:8):(cols===32?8:10)):0;
 var nameW=cols-qtyW-priceW-memW-amtW;
 var lines=[tkPadR("菜名",nameW)
  +(showQty?tkPadL("数量",qtyW):"")
  +(showPrice?tkPadL(dual?"零售价":"单价",priceW):"")
  +(dual&&showPrice?tkPadL("会员价",memW):"")
  +(showAmt?tkPadL("金额",amtW):"")];
 var _lastCat=null;
 (items||[]).forEach(function(i){
  if(opts.groupCat){var _d0=dishById(i.dishId),_cat=(_d0&&_d0.cat)||i.cat||"其他";
   if(_cat!==_lastCat){_lastCat=_cat;lines.push("【"+_cat+"】")}}
  var up=tkUnitPrice(i,opts.isMember);
  var tag=isGiftItem(i)?"（赠）":i.status==="returned"?"（退）":i.waitCall?"（等叫）":i.slow?"（缓上）":i.called?"（叫起）":i.pack?"（打包）":"";
  var amt=isGiftItem(i)?0:up.unit*(i.qty||0);
  if(isGiftItem(i))amt=null;
  if(i.status==="returned")amt=-Math.abs(amt);
  var qtyTxt=String(Math.round((i.qty||0)*100)/100);
  var nameLines=tkWrap(i.name+tag,nameW);
  var dsh=dishById(i.dishId);
  var memUnit=(dsh&&dsh.member!=null)
   ?(i.weight?Math.round(dsh.member*i.weight*100)/100:dsh.member):up.unit;
  if(opts.isMember)memUnit=up.unit;
  lines.push(tkPadR(nameLines[0],nameW)
   +(showQty?tkPadL(qtyTxt,qtyW):"")
   +(showPrice?tkPadL(dual?tkNum(up.retail):money(up.unit),priceW):"")
   +(dual&&showPrice?tkPadL(tkNum(memUnit),memW):"")
   +(showAmt?tkPadL(amt==null?"赠送":(dual?tkNum(amt):money(amt)),amtW):""));
  nameLines.slice(1).forEach(function(l){lines.push("  "+l)});
  var subs=[];
  if(!dual&&up.save>0&&!isGiftItem(i)&&i.status!=="returned")
   subs.push((up.label||"优惠价")+" 原价"+money(up.retail)
    +" 省"+money(up.save*(i.qty||0)));
  if(dual&&up.label&&up.label!=="会员价"
   &&!isGiftItem(i)&&i.status!=="returned")
   subs.push(up.label+" 省"+tkNum(up.save*(i.qty||0)));
  else if(up.label&&up.label!=="会员价")subs.push(up.label);
  if(tc.showWeight&&i.weight&&i.name.indexOf("斤")<0)
   subs.push("称重 "+i.weight+"斤");
  if(tc.showTaste&&i.taste)subs.push("口味："+i.taste);
  if(i.waitCall)subs.push("★等叫：先别做，等叫起再做");
  if(i.pack)subs.push("★打包");
   if(tc.showNote&&i.note&&i.note!==i.taste)subs.push(i.note);
  subs.forEach(function(s){
   tkWrap(s,cols-2).forEach(function(l){lines.push("  "+l)})})});
 return lines}
function tkMergeItems(items,merge){
 if(!merge)return (items||[]).slice();
 var out=[],by={};
 (items||[]).forEach(function(i){
  var k=i.name+"|"+i.price+"|"+(i.note||"")+"|"+(i.taste||"")
   +"|"+(i.status||"")+"|"+(isGiftItem(i)?"gift":"")+"|"+(i.waitCall?"wait":"")+"|"+(i.pack?"pack":"")+"|"+(i.weight||"");
  if(by[k])by[k].qty+=i.qty;
  else{var cp=Object.assign({},i);by[k]=cp;out.push(cp)}});
 return out}
function tkSortItems(items,tc){
 var list=(items||[]).slice();
 if(tc.sortItems==="price")list.sort(function(a,c){return c.price-a.price});
 else if(tc.sortItems==="cat"||tc.groupCat!==false)list=list.map(function(x,i){return[x,i]}).sort(function(A,C){
  var da=dishById(A[0].dishId),dc=dishById(C[0].dishId);
  var ca=(da&&da.cat)||A[0].cat||"其他",cb=(dc&&dc.cat)||C[0].cat||"其他";
  var ia=(S.cats||[]).indexOf(ca),ib=(S.cats||[]).indexOf(cb);
  if(ia<0)ia=999;if(ib<0)ib=999;
  return ia-ib||A[1]-C[1]}).map(function(x){return x[0]});
 return list}
/* 前台客看单/消费清单：桌台当前消费，菜名数量单价金额齐全 */
function guestTicketText(t,type){
 type=type||"guest";var tc=ensureTicketCfg(type),cols=tkCols(tc);
 var title=tc.titleCustom||ticketLabel(type).split("/")[0];
 var m=t.memberId?memberById(t.memberId):null;
 var meta=[];
 if(tc.showTable)meta.push(["桌台："+tableLabel(t),
  tc.showPeople&&t.people?"人数："+t.people+"人":""]);
 if(tc.showOpenedAt&&(t.openedAtISO||t.openedAt))meta.push(["开台："+fmtOpenedAt(t.openedAtISO||t.openedAt,today()),
  tc.showTime?"打印："+nowT():""]);
 if(tc.showWaiter&&t.waiter)meta.push(["服务员："+t.waiter,""]);
 var items=tkSortItems(t.order.filter(function(i){
  return !tc.hideReturned||i.status!=="returned"}),tc);
 items=tkMergeItems(items,tc.mergeSame);
 var lines=tkHead(tc,title,meta,false);
 lines=lines.concat(tkItemLines(items,tc,{isMember:!!m,forceCols:true,dualPrice:true,groupCat:true}));
 lines.push(tkSep(tc));
 var retail=0,charged=0;
 items.forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
  var up=tkUnitPrice(i,!!m);retail+=up.retail*i.qty;charged+=up.unit*i.qty});
 retail=Math.round(retail*100)/100;charged=Math.round(charged*100)/100;
 lines=lines.concat(tkKV("原价合计",tkNum(retail),cols));
 if(retail>charged)lines=lines.concat(
  tkKV(m?"会员价优惠":"活动价优惠","-"+tkNum(retail-charged),cols));
 if(tc.showDeposit&&t.deposit)lines=lines.concat(
  tkKV("已付押金","-"+tkNum(t.deposit),cols));
 lines=lines.concat(tkKV("应收",
  tkNum(Math.max(0,charged-(t.deposit||0))),cols));
 if(tc.showMember&&m){lines.push("会员："+m.name
  +(m.cardNo?" 卡号"+m.cardNo:""));
  if(m.cardFee>0)lines.push("开卡费："+money(m.cardFee)
   +(m.cardFeeMethod?"（"+m.cardFeeMethod+"）":""))}
 if(t.wholeNote)lines.push("整单备注："+t.wholeNote);
 lines=lines.concat(tkFoot(tc));
 return applyTicketText(title,lines.join("\n"),type,{})}
function maskPhone(ph){ph=String(ph||"");
 return ph.length>=7?ph.slice(0,3)+"****"+ph.slice(-4):ph}
/* 后厨堂口单/厨房总单：一菜一纸、同品合并/拆分可选 */
function kitchenTicketText(t,items,type,station){
 type=type||"kitchen";var tc=ensureTicketCfg(type),cols=tkCols(tc);
 var title=tc.titleCustom||ticketLabel(type).split("/")[0];
 var m=t.memberId?memberById(t.memberId):null;
 var meta=[];
 if(tc.showTable)meta.push(["桌台："+tableLabel(t),
  tc.showPeople&&t.people?"人数："+t.people+"人":""]);
 meta.push(["下单："+nowT(),station?"档口："+station:""]);
 if(tc.showWaiter&&t.waiter)meta.push(["服务员："+t.waiter,""]);
 if(tc.showMember&&m)meta.push(["客户："+m.name+(m.phone?" "+maskPhone(m.phone):""),""]);
 var lines=tkHead(tc,title,meta,true);
 var list=tkMergeItems((items||[]).filter(function(i){return !isTablewareItem(i)}),tc.mergeSame);
 list.forEach(function(i,idx){
  if(idx>0)lines.push(tkSep(tc));
  var tag=isGiftItem(i)?"（赠）":i.status==="returned"?"（退）"
   :i.waitCall?"（等叫）":i.slow?"（缓上）":i.called?"（叫起）":i.pack?"（打包）":"";
  tkWrap(i.name+tag,cols-8).forEach(function(l,j){
   lines.push(j===0?tkPadR(l,cols-8)+tkPadL("x"+i.qty,8):"  "+l)});
  if(i.waitCall)lines.push("  ★等叫：先别做，等叫起再做");
  if(tc.showWeight&&i.weight)lines.push("  称重 "+i.weight+"斤");
  if(tc.showTaste&&i.taste)lines.push("  口味："+i.taste);
  if(tc.showNote&&i.note&&i.note!==i.taste)lines.push("  "+i.note);
  if(tc.showAmount)lines.push(tkKV("金额",money(i.price*i.qty),cols))});
 lines.push(tkSep(tc));
 lines.push(tkKV("共 "+list.reduce(function(a,i){return a+i.qty},0)+" 份",
  today()+" "+nowT(),cols)[0]);
 return applyTicketText(title,lines.join("\n"),type,{})}
function printKitchenTickets(t,items){
 items=(items||[]).filter(function(i){return !isTablewareItem(i)});
 if(!items.length)return{skipped:true,reason:"tableware",
  printerName:"餐具不打后厨",title:"",ticketType:"kitchen"};
 var ps=ensurePrintSettings(),last=null;
 function payload(){var tm=t.memberId?memberById(t.memberId):null;
  return voiceCallCfg().printQr?callQrPayload({table:t.name,
   name:(tm&&tm.name)||"",phone:(tm&&tm.phone)||"",
   people:t.people||"",
   items:items.map(function(i){return i.name+" x"+i.qty}).join("、")}):""}
 var qr=payload(),qrTail=qr?"\n"+qr+"\n扫二维码自动叫号":"";
 /* 默认只出一种：不分档口只出厨房总单，分档口只出堂口单，不再总单+堂口重复出单。
    首选单据被关掉时才用另一种兜底 */
 var totalCfg=ensureTicketCfg("kitchenTotal");
 var stCfg=ensureTicketCfg("station");
 var wantTotal=!ps.splitKitchen;
 if(wantTotal&&totalCfg.enabled&&totalCfg.autoPrint)
  last=enqueuePrint(tableLabel(t)+" 厨房总单",
   kitchenTicketText(t,items,"kitchenTotal","")+qrTail,
   "厨房",t.area,{auto:true,ticketType:"kitchenTotal"});
 if(!last&&stCfg.enabled&&stCfg.autoPrint){
  var groups={};
  if(ps.splitKitchen)items.forEach(function(i){
   var d=dishById(i.dishId),cat=(d&&(d.station||d.cat))||"其他";
   (groups[cat]=groups[cat]||[]).push(i)});
  else groups[""]=items.slice();
  Object.keys(groups).forEach(function(cat){
   var list=groups[cat];
   if(stCfg.oneDishPerPaper)
    tkMergeItems(list,stCfg.mergeSame).forEach(function(i){
     last=enqueuePrint(tableLabel(t)+" 堂口单 "+i.name,
      kitchenTicketText(t,[i],"station",cat)+qrTail,
      "厨房",t.area,{auto:true,ticketType:"station",cat:cat})});
   else last=enqueuePrint(tableLabel(t)+" 堂口单",
    kitchenTicketText(t,list,"station",cat)+qrTail,
    "厨房",t.area,{auto:true,ticketType:"station",cat:cat})})}
 if(!last)last=enqueuePrint(tableLabel(t)+" 后厨单",
  kitchenTicketText(t,items,"kitchen","")+qrTail,
  "厨房",t.area,{auto:true,ticketType:"kitchen"});
 return last}
/* 退菜/催菜/赠菜/叫起票按档口路由：分档口时每档口一张、打到绑该档口的
   打印机（cat 路由同送单堂口单）；不分档口整张一张。 */
function printStationTickets(t,items,type,word,note){
 items=(items||[]).filter(function(i){return !isTablewareItem(i)});
 if(!t||!items.length)return{skipped:true,printerName:"",jobs:[]};
 var ps=ensurePrintSettings(),groups={};
 if(ps.splitKitchen)items.forEach(function(i){
  var d=dishById(i.dishId),cat=(d&&(d.station||d.cat))||i.cat||"其他";
  (groups[cat]=groups[cat]||[]).push(i)});
 else groups[""]=items.slice();
 var jobs=[],names=[];
 Object.keys(groups).forEach(function(cat){
  var content=kitchenTicketText(t,groups[cat],type,cat)
   +(note?"\n"+note:"");
  var job=enqueuePrint(tableLabel(t)+" "+word+(cat?" · "+cat:""),
   content,"厨房",t.area,
   {auto:true,ticketType:type,cat:cat||undefined});
  jobs.push(job);
  if(job&&job.printerName&&names.indexOf(job.printerName)<0)
   names.push(job.printerName)});
 return{jobs:jobs,printerName:names.join("、"),
  stations:Object.keys(groups).filter(Boolean),
  skipped:jobs.length&&jobs.every(function(j){return j&&j.skipped})}}
/* 转台/合台单：展示菜品 / 不展示菜品两种样式 */
function moveTicketText(fromT,destT,wasBusy,items){
 var tc=ensureTicketCfg("move"),cols=tkCols(tc);
 var title=tc.titleCustom||(wasBusy?"合台单":"转台单");
 var meta=[["原桌台："+fromT.name,"新桌台："+destT.name],
  ["时间："+today()+" "+nowT(),
   tc.showPeople&&destT.people?"人数："+destT.people+"人":""]];
 if(tc.showWaiter&&destT.waiter)meta.push(["服务员："+destT.waiter,""]);
 var lines=tkHead(tc,title,meta,false);
 var list=(items||[]).filter(function(i){return i.status!=="returned"});
 if(tc.moveShowItems!==false&&list.length){
  lines=lines.concat(tkItemLines(tkMergeItems(list,tc.mergeSame),tc,
   {forceCols:true}));
  lines.push(tkSep(tc));
  lines=lines.concat(tkKV("菜品合计",
   money(list.reduce(function(a,i){
    return a+(isGiftItem(i)?0:i.price*i.qty)},0)),cols))}
 else lines.push("共 "+list.reduce(function(a,i){return a+i.qty},0)
  +" 份菜品随桌转移");
 lines=lines.concat(tkFoot(tc,false));
 return applyTicketText(title,lines.join("\n"),"move",{})}

/* 等位号票 */
function waitTicketText(w,ahead){
 var tc=ensureTicketCfg("wait"),cols=tkCols(tc);
 var title=tc.titleCustom||"等位号票";
 var lines=tkHead(tc,title,[],false);
 lines.push("",tkCenter(w.num+" 号",cols),"");
 lines.push(tkCenter((w.name||"客人")+" · "+(w.people||2)+"人",cols));
 if(w.phone)lines.push(tkCenter("电话 "+w.phone,cols));
 lines.push(tkSep(tc));
 lines=lines.concat(tkKV("取号时间",localToday()+" "+(w.createdAt||nowT()),cols));
 if(w.time)lines=lines.concat(tkKV("预约时间",w.time,cols));
 lines=lines.concat(tkKV("前面还有",ahead+" 组",cols));
 if(w.note)tkWrap("备注："+w.note,cols).forEach(function(l){lines.push(l)});
 lines.push(tkCenter("请留意叫号，叫到号请到前台入座",cols));
 lines=lines.concat(tkFoot(tc,false));
 return applyTicketText(title,lines.join("\n"),"wait",{})}
/* 外卖单 */
function deliveryTicketText(o){
 var tc=ensureTicketCfg("delivery"),cols=tkCols(tc);
 var title=tc.titleCustom||"外卖单";
 var meta=[["单号:"+o.no,"平台:"+dlPlatformName(o.platform)],
  ["下单:"+(o.date||"")+" "+(o.time||""),"状态:"+(o.status||"")],
  ["顾客:"+(o.customer||"客人"),o.phone?"电话:"+o.phone:""]];
 var lines=tkHead(tc,title,meta,false);
 if(o.address)tkWrap("地址："+o.address,cols).forEach(function(l){
  lines.push(l)});
 lines.push(tkSep(tc));
 var items=tkMergeItems(o.items||[],tc.mergeSame);
 lines=lines.concat(tkItemLines(items,tc,{forceCols:true,dualPrice:true,groupCat:true}));
 lines.push(tkSep(tc));
 var sub=items.reduce(function(a,i){return a+i.price*i.qty},0);
 lines=lines.concat(tkKV("菜品合计",tkNum(sub),cols));
 if(o.packFee)lines=lines.concat(tkKV("打包费",tkNum(o.packFee),cols));
 lines=lines.concat(tkKV("配送费",tkNum(o.deliveryFee||0),cols));
 if(o.discount)lines=lines.concat(tkKV("优惠","-"+tkNum(o.discount),cols));
 lines=lines.concat(tkKV("应收",tkNum(dlOrderTotal(o)),cols));
 if(o.payMethod)lines.push("支付方式："+o.payMethod);
 if(o.note)tkWrap("备注："+o.note,cols).forEach(function(l){lines.push(l)});
 if(o.rider)lines.push("骑手："+o.rider+" "+(o.riderPhone||""));
 lines=lines.concat(tkFoot(tc));
 return applyTicketText(title,lines.join("\n"),"delivery",{})}
/* 标签：菜名/规格/价格/桌台/时间/保质期/条码 */
function labelTicketText(i,tableName){
 var tc=ensureTicketCfg("label"),cols=tkCols(tc);
 var lines=[];
 tkWrap(i.name,cols).forEach(function(l){lines.push(tkCenter(l,cols))});
 if(i.spec||i.note)lines.push(tkCenter(i.spec||i.note,cols));
 lines.push(tkCenter(money(i.price),cols));
 var meta=[];
 if(tableName)meta.push("桌台:"+tableName);
 meta.push(today()+" "+nowT());
 lines.push(tkCenter(meta.join("  "),cols));
 if(i.shelfDays)lines.push(tkCenter("保质期 "+i.shelfDays+"天",cols));
 if(tc.showBarcode)lines.push(tkCenter("条码:"+(i.barcode||i.dishId||""),cols));
 return applyTicketText("标签",lines.join("\n"),"label",{})}
function receiptHtml(body,type){
 type=type||"bill";
 var st=S.store,url=memberJoinUrl(),cfg=ensureReceiptCfg(),tc=ensureTicketCfg(type);
 var callQr="";
 body=String(body||"").split("\n").filter(function(line){
  if(line.indexOf("DSCJ1|CALL|")===0){callQr=line.trim();return false}
  if(line==="扫二维码自动叫号")return false;
  return true}).join("\n");
 var qrSize=tc.qrSize||cfg.qrSize||118;
 var qr=!tc.showQr?"":safeQr(st.qr)?'<img loading="lazy" decoding="async" class="rc-qr" style="width:'+qrSize+'px;height:'+qrSize+'px" src="'+esc(safeQr(st.qr))+'" alt="扫码办会员二维码">'
  :(url?'<div class="rc-qr" data-qr="'+esc(url)+'" data-size="'+qrSize+'" style="width:'+qrSize+'px;height:'+qrSize+'px"></div>':"");
 var phoneTxt=ticketFieldCfg(tc,"showPhone").text.trim();
 var addrTxt=ticketFieldCfg(tc,"showAddr").text.trim();
 var storeTxt=ticketFieldCfg(tc,"showStore").text.trim();
 var contact=[tc.showPhone&&st.phone?(phoneTxt||"电话")+" "+st.phone:"",
  tc.showAddr&&st.address?(addrTxt||st.address):""].filter(Boolean).join(" · ");
 var bodyHtml=body.split("\n").map(function(line){
  var fsz=ticketLineFontSize(line,tc);
  var escLine=esc(line)||" ";
  return fsz?'<span style="font-size:'+fsz+'px">'+escLine+"</span>":escLine}).join("\n");
 var header=tc.headerText||cfg.header,footer=tc.footerText||cfg.footer;
 var qrBlock=(qr?'<div class="rc-foot">'+qr+'<div class="rc-qr-cap">扫码办会员</div></div>':"");
 return '<div class="receipt" style="max-width:'+(tc.paper==="58"?"300px":"380px")
  +';padding:'+Math.max(10,(tc.marginMm||2)*7)+'px '+(tc.paper==="58"?"16px":"24px")+'">'
  +(tc.qrPos==="head"?qrBlock:"")
  +'<div class="rc-head" style="text-align:'+(tc.align==="center"?"center":"center")+'">'
  +(tc.showLogo&&safeQr(st.logo)?'<img loading="lazy" decoding="async" class="rc-logo" style="width:'+(tc.logoSize||58)+'px;height:'+(tc.logoSize||58)+'px" src="'+esc(safeQr(st.logo))+'" alt="店铺店标">':"")
  +(tc.showStore?'<div class="rc-name" style="font-size:'+(ticketFieldSize(tc,"showStore")||tc.titleFont||20)+'px'+(tc.boldTitle?";font-weight:800":"")+'">'+esc(storeTxt||st.name)+"</div>":"")
  +(header?'<div class="rc-contact">'+esc(header)+"</div>":"")
  +(contact?'<div class="rc-contact">'+esc(contact)+"</div>":"")
  +'</div><div class="rc-body" style="font-size:'+(tc.font||cfg.font||14)+'px;line-height:'+(tc.lineHeight||1.6)
  +';text-align:'+(tc.align==="center"?"center":"left")+'">'+bodyHtml+"</div>"
   +(callQr?'<div class="rc-callqr"><div class="rc-qr" data-qr="'+esc(callQr)
     +'" data-size="'+Math.max(96,qrSize)+'" style="width:'+Math.max(96,qrSize)+'px;height:'+Math.max(96,qrSize)+'px"></div><div class="rc-qr-cap">扫码自动叫号</div></div>':"")
   +((footer||tc.adText)?'<div class="rc-foot">'
    +(footer?'<div class="rc-qr-cap" style="margin:0 0 6px">'+esc(footer)+"</div>":"")
    +(tc.adText?'<div class="rc-qr-cap" style="margin:0">'+esc(tc.adText)+"</div>":"")
    +"</div>":"")
   +(tc.qrPos!=="head"?qrBlock:"")
   +(tc.showTail&&receiptTailLines().length?'<div class="rc-foot" style="border-top:1px dashed var(--line);margin-top:10px;padding-top:10px">'
    +receiptTailLines().map(function(l,i){
      return '<div class="rc-qr-cap" style="margin:2px 0'+(i===0?";font-weight:700;font-size:15px":"")+'">'+esc(l)+"</div>"}).join("")
    +"</div>":"")
  +"</div>"}
function receiptText(b,skipHead){
 var st=S.store,cfg=ensureReceiptCfg(),tc=ensureTicketCfg("bill");
 var cols=tkCols(tc),sep=tkSep(tc);
 var sec={head:[],items:[],fees:[],discount:[],pay:[],member:[],foot:[]};
 var title=tc.titleCustom||"结账单";
 var isMember=!!(b.memberName||b.memberPhone);
 var meta=[];
 if(tc.showBillNo)meta.push(["单号:"+b.id,
  tc.showTable&&b.label?"桌台:"+b.label:""]);
 else if(tc.showTable&&b.label)meta.push(["桌台:"+b.label,""]);
 if(tc.showPeople&&b.people||tc.showCashier&&b.cashier)
  meta.push([tc.showPeople&&b.people?"人数:"+b.people+"人":"",
   tc.showCashier&&b.cashier?"收银:"+b.cashier:""]);
 if(tc.showWaiter&&b.waiter||tc.showSeq&&b.seqNo)
  meta.push([tc.showWaiter&&b.waiter?"服务员:"+b.waiter:"",
   tc.showSeq&&b.seqNo?"流水:"+b.seqNo:""]);
 if(tc.showOpenedAt&&b.openedAt)
  meta.push(["开台:"+fmtOpenedAt(b.openedAt,b.date),""]);
 if(tc.showTime)meta.push(["结账:"+(b.date?b.date+" ":"")+(b.time||""),""]);
 sec.head=tkHead(tc,title,meta,skipHead);
 var items=(b.items||[]).slice();
 if(tc.hideReturned)items=items.filter(function(i){return i.status!=="returned"});
 items=tkSortItems(items,tc);
 items=tkMergeItems(items,tc.mergeSame);
 /* 结账单四列必须齐全：菜名/数量/单价/金额，表头写清 */
 sec.items=tkItemLines(items,tc,{isMember:isMember,forceCols:true,dualPrice:true,groupCat:true});
 var retail=0,charged=0;
 items.forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var up=tkUnitPrice(i,isMember);
  retail+=up.retail*i.qty;charged+=up.unit*i.qty});
 retail=Math.round(retail*100)/100;charged=Math.round(charged*100)/100;
 sec.items.push(sep);
 sec.items=sec.items.concat(tkKV("原价合计",tkNum(retail),cols));
 if(retail>charged)sec.items=sec.items.concat(tkKV(
  isMember?"会员价优惠":"活动价优惠",
  "-"+tkNum(retail-charged),cols));
 else if(charged>retail)sec.items=sec.items.concat(
  tkKV("规格加价",tkNum(charged-retail),cols));
 function fee(label,v){if(v)sec.fees=sec.fees.concat(tkKV(label,tkNum(v),cols))}
 if(tc.showServiceFee)fee("服务费",b.serviceFee);
 if(tc.showTax)fee("税费",b.taxFee);
 if(tc.showTableware)fee("餐具费",b.tablewareFee);
 if(tc.showPackFee)fee("打包费",b.packFee);
 fee("配送费",b.deliveryFee);fee("小费",b.tipFee);fee("其他费用",b.otherFee);
  fee("包间费",b.roomFee);fee("低消补差",b.minTopup);
 function off(label,v){if(v)sec.discount=sec.discount.concat(
  tkKV(label,"-"+tkNum(v),cols))}
 if(tc.showDiscount&&b.discount<100&&b.discAmt)
  off("折扣 "+(b.discount/10)+"折",b.discAmt);
 else if(tc.showDiscount&&b.discAmt)off("折扣金额",b.discAmt);
 else if(tc.showDiscount&&b.discount<100)
  sec.discount.push("折扣 "+(b.discount/10)+"折");
 if(tc.showCoupon)off("优惠券抵扣",b.coupon);
 if(tc.showPromo)off("活动抵扣"+(b.promoName?"（"+b.promoName+"）":""),b.promoOff);
 off("会员活动"+(b.memberPromoName?"（"+b.memberPromoName+"）":""),
  b.memberPromoOff);
 if(b.pointsUsed)off("积分抵扣 "+b.pointsUsed+"分",b.pointsAmt);
 if(tc.showDeposit)off("押金抵扣",b.depositUsed!=null?b.depositUsed:b.deposit);
 off("预付抵扣",b.prepaid);
 off("会员余额抵扣",b.balUsed);
 off("抹零",b.roundOff);
 if(sec.fees.length||sec.discount.length)sec.pay.push(sep);
 var payable=b.payable!=null?b.payable:b.paid;
 if(tc.showPaid)
  sec.pay=sec.pay.concat(tkKV("应收",tkNum(payable),cols));
 if(tc.showPayMethod&&b.method&&!(b.comboPays&&b.comboPays.length))
  sec.pay=sec.pay.concat(tkKV(
   /支付$|现金$|刷卡$|余额$/.test(b.method)?b.method:b.method+"支付",
   tkNum(isCreditMethod(b.method)?creditAmtOf(b):b.paid),cols));
 if(b.comboPays&&b.comboPays.length)
  b.comboPays.forEach(function(cp){
   sec.pay=sec.pay.concat(tkKV(cp.method,tkNum(cp.amount),cols))});
 if(tc.showPaid)
  sec.pay=sec.pay.concat(tkKV("实收",tkNum(b.paid),cols));
 if(creditAmtOf(b)>0){
  sec.pay=sec.pay.concat(tkKV("挂账应收"+(b.sign?"（"+b.sign+"）":""),
   tkNum(creditAmtOf(b)),cols));
  if((b.creditPaid||0)>0)sec.pay=sec.pay.concat(
   tkKV("已还款",tkNum(b.creditPaid),cols));
  sec.pay=sec.pay.concat(tkKV(b.creditSettled?"挂账已结清":"未结清应收",
   tkNum(creditOwedOf(b)),cols))}
 if(tc.showChange){
  if(b.received&&Math.abs(b.received-b.paid)>0.005)
   sec.pay=sec.pay.concat(tkKV("收款",tkNum(b.received),cols));
  sec.pay=sec.pay.concat(tkKV("找零",tkNum(b.change||0),cols))}
 if(b.aaN>1)sec.pay=sec.pay.concat(
  tkKV("AA分摊 "+b.aaN+"人",b.aaRemN>0
   ?("前"+b.aaRemN+"人每人 "+money(b.aaEach||0)+"，其余每人 "
     +money(b.aaRest||0))
   :("每人 "+money(b.aaEach||0)),cols));
 if(b.freeReason)sec.pay.push("免单原因："+b.freeReason);
 if(tc.showInvoice&&b.invoice&&b.invoice.on){
  sec.pay.push("发票抬头："+(b.invoice.title||""));
  if(b.invoice.taxNo)sec.pay.push("税号："+b.invoice.taxNo);
  var invQr=b.invoice.qrUrl||st.invoiceQr||"";
  if(invQr)sec.pay.push("扫码开发票："+invQr)}
 if(tc.showTradeNo&&b.payTradeNo)
  tkWrap("交易号："+b.payTradeNo,cols).forEach(function(l){sec.pay.push(l)});
 if(b.refunded)sec.pay.push("（已退款）");
 if(b.queueNum){sec.pay.push(tkCenter("取餐号："+b.queueNum+" 号",cols));
  if(voiceCallCfg().printQr){
   sec.pay.push(callQrPayload({num:b.queueNum,billId:b.id,
    name:b.memberName||"",phone:b.memberPhone||"",
    items:(b.items||[]).filter(function(i){return i.status!=="returned"})
     .map(function(i){return i.name+" x"+i.qty}).join("、")}));
   sec.pay.push("扫二维码自动叫号")}}
 if(tc.showMember&&isMember){
  sec.member.push(sep);
  sec.member.push("会员:"+(b.memberName||"")
   +(b.memberCardNo?" 卡号"+b.memberCardNo:"")
   +(!b.memberCardNo&&b.memberPhone?" "+b.memberPhone:""));
  var mp=[];
  if(tc.showBalance&&b.memberBalance!=null)
   mp.push("余额:"+tkNum(b.memberBalance));
  if(tc.showPoints&&b.memberPoints!=null)mp.push("积分:"+b.memberPoints);
  if(tc.showPoints&&b.pointsEarned)mp.push("本次+"+b.pointsEarned);
  if(mp.length)sec.member.push(mp.join(" "));
  var _cfm=b.memberId?memberById(b.memberId):null;
  var _cf=b.cardFee!=null?b.cardFee:(_cfm?_cfm.cardFee:0);
  if(_cf>0)sec.member.push("开卡费："+money(_cf)
   +((_cfm&&_cfm.cardFeeMethod)?"（"+_cfm.cardFeeMethod+"）":""))}
 if(b.note)tkWrap("备注："+b.note,cols).forEach(function(l){sec.foot.push(l)});
 var order=String(tc.fieldOrder||"head,items,fees,discount,pay,member,foot")
  .split(",").map(function(x){return x.trim()}).filter(function(x){return sec[x]});
 ["head","items","fees","discount","pay","member","foot"].forEach(function(k){
  if(order.indexOf(k)<0)order.push(k)});
 var lines=[];
 order.forEach(function(k){lines=lines.concat(sec[k])});
 var url=memberJoinUrl();
 if(tc.showQr&&url)lines.push("扫码办会员："+url);
 if(tc.showBarcode&&b.id)lines.push("条码："+b.id);
 lines=lines.concat(tkFoot(tc));
 var tail=tc.showTail?receiptTailLines():[];
 if(tail.length){lines.push(sep);
  tail.forEach(function(l){lines.push(tkCenter(l,cols))})}
 return applyTicketText(title,lines.join("\n"),"bill",{});
}
var _printNowText="";
function receiptModal(b){
 _printNowText=receiptText(b);
 showModal("<h2>小票预览</h2>"+receiptHtml(receiptText(b,true))
 +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
 +'<button class="btn teal" data-act="print-now">打印小票</button></div>');
 renderQrs();
}
