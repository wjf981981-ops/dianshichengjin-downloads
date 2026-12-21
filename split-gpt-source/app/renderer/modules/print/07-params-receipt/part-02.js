/* split-deep2: modules/print/07-params-receipt.js 第800-1213行 (part 2/2), 须按 loader 顺序加载, 函数体逐字未改 */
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
