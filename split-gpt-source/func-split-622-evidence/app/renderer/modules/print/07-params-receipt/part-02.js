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
function __fsc104842(__fsL104841){
__fsL104841.list.sort(function(a,c){return c.price-a.price});
}
function __fsc104844(__fsL104841){
__fsL104841.list=__fsL104841.list.map(function(x,i){return[x,i]}).sort(function(A,C){
  var da=dishById(A[0].dishId),dc=dishById(C[0].dishId);
  var ca=(da&&da.cat)||A[0].cat||"其他",cb=(dc&&dc.cat)||C[0].cat||"其他";
  var ia=(S.cats||[]).indexOf(ca),ib=(S.cats||[]).indexOf(cb);
  if(ia<0)ia=999;if(ib<0)ib=999;
  return ia-ib||A[1]-C[1]}).map(function(x){return x[0]});
}
function __fsc104846(__fsL104841){
if(__fsL104841.tc.sortItems==="cat"||__fsL104841.tc.groupCat!==false){var __fso104845=__fsc104844(__fsL104841);if(__fso104845&&(__fso104845.__r||__fso104845.__b||__fso104845.__c))return __fso104845;}
}
function __fsc104848(__fsL104841){
__fsL104841.list=((__fsL104841.items||[]).slice());
if(__fsL104841.tc.sortItems==="price"){var __fso104843=__fsc104842(__fsL104841);if(__fso104843&&(__fso104843.__r||__fso104843.__b||__fso104843.__c))return __fso104843;}else{var __fso104847=__fsc104846(__fsL104841);if(__fso104847&&(__fso104847.__r||__fso104847.__b||__fso104847.__c))return __fso104847;}
return {__r:1,v:(__fsL104841.list)};
}
function tkSortItems(items,tc){var __fsL104841={__this:this,__args:arguments};__fsL104841.items=items;__fsL104841.tc=tc;var __hs=[__fsc104848];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104841);if(__o&&__o.__r)return __o.v}}
/* 前台客看单/消费清单：桌台当前消费，菜名数量单价金额齐全 */
function __fsc104850(__fsL104849){
__fsL104849.type=__fsL104849.type||"guest";
__fsL104849.tc=(ensureTicketCfg(__fsL104849.type));__fsL104849.cols=(tkCols(__fsL104849.tc));
__fsL104849.title=(__fsL104849.tc.titleCustom||ticketLabel(__fsL104849.type).split("/")[0]);
__fsL104849.m=(__fsL104849.t.memberId?memberById(__fsL104849.t.memberId):null);
__fsL104849.meta=([]);
if(__fsL104849.tc.showTable)__fsL104849.meta.push(["桌台："+tableLabel(__fsL104849.t),
  __fsL104849.tc.showPeople&&__fsL104849.t.people?"人数："+__fsL104849.t.people+"人":""]);
if(__fsL104849.tc.showOpenedAt&&(__fsL104849.t.openedAtISO||__fsL104849.t.openedAt))__fsL104849.meta.push(["开台："+fmtOpenedAt(__fsL104849.t.openedAtISO||__fsL104849.t.openedAt,today()),
  __fsL104849.tc.showTime?"打印："+nowT():""]);
if(__fsL104849.tc.showWaiter&&__fsL104849.t.waiter)__fsL104849.meta.push(["服务员："+__fsL104849.t.waiter,""]);
__fsL104849.items=(tkSortItems(__fsL104849.t.order.filter(function(i){
  return !__fsL104849.tc.hideReturned||i.status!=="returned"}),__fsL104849.tc));
__fsL104849.items=tkMergeItems(__fsL104849.items,__fsL104849.tc.mergeSame);
__fsL104849.lines=(tkHead(__fsL104849.tc,__fsL104849.title,__fsL104849.meta,false));
__fsL104849.lines=__fsL104849.lines.concat(tkItemLines(__fsL104849.items,__fsL104849.tc,{isMember:!!__fsL104849.m,forceCols:true,dualPrice:true,groupCat:true}));
__fsL104849.lines.push(tkSep(__fsL104849.tc));
__fsL104849.retail=(0);__fsL104849.charged=(0);
}
function __fsc104851(__fsL104849){
__fsL104849.items.forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
  var up=tkUnitPrice(i,!!__fsL104849.m);__fsL104849.retail+=up.retail*i.qty;__fsL104849.charged+=up.unit*i.qty});
__fsL104849.retail=Math.round(__fsL104849.retail*100)/100;
__fsL104849.charged=Math.round(__fsL104849.charged*100)/100;
__fsL104849.lines=__fsL104849.lines.concat(tkKV("原价合计",tkNum(__fsL104849.retail),__fsL104849.cols));
if(__fsL104849.retail>__fsL104849.charged)__fsL104849.lines=__fsL104849.lines.concat(
  tkKV(__fsL104849.m?"会员价优惠":"活动价优惠","-"+tkNum(__fsL104849.retail-__fsL104849.charged),__fsL104849.cols));
if(__fsL104849.tc.showDeposit&&__fsL104849.t.deposit)__fsL104849.lines=__fsL104849.lines.concat(
  tkKV("已付押金","-"+tkNum(__fsL104849.t.deposit),__fsL104849.cols));
__fsL104849.lines=__fsL104849.lines.concat(tkKV("应收",
  tkNum(Math.max(0,__fsL104849.charged-(__fsL104849.t.deposit||0))),__fsL104849.cols));
if(__fsL104849.tc.showMember&&__fsL104849.m){__fsL104849.lines.push("会员："+__fsL104849.m.name
  +(__fsL104849.m.cardNo?" 卡号"+__fsL104849.m.cardNo:""));
  if(__fsL104849.m.cardFee>0)__fsL104849.lines.push("开卡费："+money(__fsL104849.m.cardFee)
   +(__fsL104849.m.cardFeeMethod?"（"+__fsL104849.m.cardFeeMethod+"）":""))}
if(__fsL104849.t.wholeNote)__fsL104849.lines.push("整单备注："+__fsL104849.t.wholeNote);
__fsL104849.lines=__fsL104849.lines.concat(tkFoot(__fsL104849.tc));
return {__r:1,v:(applyTicketText(__fsL104849.title,__fsL104849.lines.join("\n"),__fsL104849.type,{}))};
}
function guestTicketText(t,type){var __fsL104849={__this:this,__args:arguments};__fsL104849.t=t;__fsL104849.type=type;var __hs=[__fsc104850,__fsc104851];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104849);if(__o&&__o.__r)return __o.v}}
function maskPhone(ph){ph=String(ph||"");
 return ph.length>=7?ph.slice(0,3)+"****"+ph.slice(-4):ph}
/* 后厨堂口单/厨房总单：一菜一纸、同品合并/拆分可选 */
function __fsc104853(__fsL104852){
__fsL104852.type=__fsL104852.type||"kitchen";
__fsL104852.tc=(ensureTicketCfg(__fsL104852.type));__fsL104852.cols=(tkCols(__fsL104852.tc));
__fsL104852.title=(__fsL104852.tc.titleCustom||ticketLabel(__fsL104852.type).split("/")[0]);
__fsL104852.m=(__fsL104852.t.memberId?memberById(__fsL104852.t.memberId):null);
__fsL104852.meta=([]);
if(__fsL104852.tc.showTable)__fsL104852.meta.push(["桌台："+tableLabel(__fsL104852.t),
  __fsL104852.tc.showPeople&&__fsL104852.t.people?"人数："+__fsL104852.t.people+"人":""]);
__fsL104852.meta.push(["下单："+nowT(),__fsL104852.station?"档口："+__fsL104852.station:""]);
if(__fsL104852.tc.showWaiter&&__fsL104852.t.waiter)__fsL104852.meta.push(["服务员："+__fsL104852.t.waiter,""]);
if(__fsL104852.tc.showMember&&__fsL104852.m)__fsL104852.meta.push(["客户："+__fsL104852.m.name+(__fsL104852.m.phone?" "+maskPhone(__fsL104852.m.phone):""),""]);
__fsL104852.lines=(tkHead(__fsL104852.tc,__fsL104852.title,__fsL104852.meta,true));
__fsL104852.list=(tkMergeItems((__fsL104852.items||[]).filter(function(i){return !isTablewareItem(i)}),__fsL104852.tc.mergeSame));
}
function __fsc104854(__fsL104852){
__fsL104852.list.forEach(function(i,idx){
  if(idx>0)__fsL104852.lines.push(tkSep(__fsL104852.tc));
  var tag=isGiftItem(i)?"（赠）":i.status==="returned"?"（退）"
   :i.waitCall?"（等叫）":i.slow?"（缓上）":i.called?"（叫起）":i.pack?"（打包）":"";
  tkWrap(i.name+tag,__fsL104852.cols-8).forEach(function(l,j){
   __fsL104852.lines.push(j===0?tkPadR(l,__fsL104852.cols-8)+tkPadL("x"+i.qty,8):"  "+l)});
  if(i.waitCall)__fsL104852.lines.push("  ★等叫：先别做，等叫起再做");
  if(__fsL104852.tc.showWeight&&i.weight)__fsL104852.lines.push("  称重 "+i.weight+"斤");
  if(__fsL104852.tc.showTaste&&i.taste)__fsL104852.lines.push("  口味："+i.taste);
  if(__fsL104852.tc.showNote&&i.note&&i.note!==i.taste)__fsL104852.lines.push("  "+i.note);
  if(__fsL104852.tc.showAmount)__fsL104852.lines.push(tkKV("金额",money(i.price*i.qty),__fsL104852.cols))});
__fsL104852.lines.push(tkSep(__fsL104852.tc));
__fsL104852.lines.push(tkKV("共 "+__fsL104852.list.reduce(function(a,i){return a+i.qty},0)+" 份",
  today()+" "+nowT(),__fsL104852.cols)[0]);
return {__r:1,v:(applyTicketText(__fsL104852.title,__fsL104852.lines.join("\n"),__fsL104852.type,{}))};
}
function kitchenTicketText(t,items,type,station){var __fsL104852={__this:this,__args:arguments};__fsL104852.t=t;__fsL104852.items=items;__fsL104852.type=type;__fsL104852.station=station;var __hs=[__fsc104853,__fsc104854];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104852);if(__o&&__o.__r)return __o.v}}
function __fsc104856(__fsL104855){
__fsL104855.payload=function payload(){var tm=__fsL104855.t.memberId?memberById(__fsL104855.t.memberId):null;
  return voiceCallCfg().printQr?callQrPayload({table:__fsL104855.t.name,
   name:(tm&&tm.name)||"",phone:(tm&&tm.phone)||"",
   people:__fsL104855.t.people||"",
   items:__fsL104855.items.map(function(i){return i.name+" x"+i.qty}).join("、")}):""};
}
function __fsc104857(__fsL104855){
__fsL104855.items=(__fsL104855.items||[]).filter(function(i){return !isTablewareItem(i)});
if(!__fsL104855.items.length)return {__r:1,v:({skipped:true,reason:"tableware",
  printerName:"餐具不打后厨",title:"",ticketType:"kitchen"})};
__fsL104855.ps=(ensurePrintSettings());__fsL104855.last=(null);
__fsL104855.qr=(__fsL104855.payload());__fsL104855.qrTail=(__fsL104855.qr?"\n"+__fsL104855.qr+"\n扫二维码自动叫号":"");
__fsL104855.totalCfg=(ensureTicketCfg("kitchenTotal"));
__fsL104855.stCfg=(ensureTicketCfg("station"));
__fsL104855.wantTotal=(!__fsL104855.ps.splitKitchen);
if(__fsL104855.wantTotal&&__fsL104855.totalCfg.enabled&&__fsL104855.totalCfg.autoPrint)
  __fsL104855.last=enqueuePrint(tableLabel(__fsL104855.t)+" 厨房总单",
   kitchenTicketText(__fsL104855.t,__fsL104855.items,"kitchenTotal","")+__fsL104855.qrTail,
   "厨房",__fsL104855.t.area,{auto:true,ticketType:"kitchenTotal"});
}
function __fsc104858(__fsL104855){
if(!__fsL104855.last&&__fsL104855.stCfg.enabled&&__fsL104855.stCfg.autoPrint){
  __fsL104855.groups=({});
  if(__fsL104855.ps.splitKitchen)__fsL104855.items.forEach(function(i){
   var d=dishById(i.dishId),cat=(d&&(d.station||d.cat))||"其他";
   (__fsL104855.groups[cat]=__fsL104855.groups[cat]||[]).push(i)});
  else __fsL104855.groups[""]=__fsL104855.items.slice();
  Object.keys(__fsL104855.groups).forEach(function(cat){
   var list=__fsL104855.groups[cat];
   if(__fsL104855.stCfg.oneDishPerPaper)
    tkMergeItems(list,__fsL104855.stCfg.mergeSame).forEach(function(i){
     __fsL104855.last=enqueuePrint(tableLabel(__fsL104855.t)+" 堂口单 "+i.name,
      kitchenTicketText(__fsL104855.t,[i],"station",cat)+__fsL104855.qrTail,
      "厨房",__fsL104855.t.area,{auto:true,ticketType:"station",cat:cat})});
   else __fsL104855.last=enqueuePrint(tableLabel(__fsL104855.t)+" 堂口单",
    kitchenTicketText(__fsL104855.t,list,"station",cat)+__fsL104855.qrTail,
    "厨房",__fsL104855.t.area,{auto:true,ticketType:"station",cat:cat})})}
if(!__fsL104855.last)__fsL104855.last=enqueuePrint(tableLabel(__fsL104855.t)+" 后厨单",
  kitchenTicketText(__fsL104855.t,__fsL104855.items,"kitchen","")+__fsL104855.qrTail,
  "厨房",__fsL104855.t.area,{auto:true,ticketType:"kitchen"});
return {__r:1,v:(__fsL104855.last)};
}
function printKitchenTickets(t,items){var __fsL104855={__this:this,__args:arguments};__fsL104855.t=t;__fsL104855.items=items;var __hs=[__fsc104856,__fsc104857,__fsc104858];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104855);if(__o&&__o.__r)return __o.v}}
/* 退菜/催菜/赠菜/叫起票按档口路由：分档口时每档口一张、打到绑该档口的
   打印机（cat 路由同送单堂口单）；不分档口整张一张。 */
function __fsc104860(__fsL104859){
__fsL104859.items=(__fsL104859.items||[]).filter(function(i){return !isTablewareItem(i)});
if(!__fsL104859.t||!__fsL104859.items.length)return {__r:1,v:({skipped:true,printerName:"",jobs:[]})};
__fsL104859.ps=(ensurePrintSettings());__fsL104859.groups=({});
if(__fsL104859.ps.splitKitchen)__fsL104859.items.forEach(function(i){
  var d=dishById(i.dishId),cat=(d&&(d.station||d.cat))||i.cat||"其他";
  (__fsL104859.groups[cat]=__fsL104859.groups[cat]||[]).push(i)});
 else __fsL104859.groups[""]=__fsL104859.items.slice();
__fsL104859.jobs=([]);__fsL104859.names=([]);
}
function __fsc104861(__fsL104859){
Object.keys(__fsL104859.groups).forEach(function(cat){
  var content=kitchenTicketText(__fsL104859.t,__fsL104859.groups[cat],__fsL104859.type,cat)
   +(__fsL104859.note?"\n"+__fsL104859.note:"");
  var job=enqueuePrint(tableLabel(__fsL104859.t)+" "+__fsL104859.word+(cat?" · "+cat:""),
   content,"厨房",__fsL104859.t.area,
   {auto:true,ticketType:__fsL104859.type,cat:cat||undefined});
  __fsL104859.jobs.push(job);
  if(job&&job.printerName&&__fsL104859.names.indexOf(job.printerName)<0)
   __fsL104859.names.push(job.printerName)});
return {__r:1,v:({jobs:__fsL104859.jobs,printerName:__fsL104859.names.join("、"),
  stations:Object.keys(__fsL104859.groups).filter(Boolean),
  skipped:__fsL104859.jobs.length&&__fsL104859.jobs.every(function(j){return j&&j.skipped})})};
}
function printStationTickets(t,items,type,word,note){var __fsL104859={__this:this,__args:arguments};__fsL104859.t=t;__fsL104859.items=items;__fsL104859.type=type;__fsL104859.word=word;__fsL104859.note=note;var __hs=[__fsc104860,__fsc104861];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104859);if(__o&&__o.__r)return __o.v}}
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
function __fsc104863(__fsL104862){
__fsL104862.type=__fsL104862.type||"bill";
__fsL104862.st=(S.store);__fsL104862.url=(memberJoinUrl());__fsL104862.cfg=(ensureReceiptCfg());__fsL104862.tc=(ensureTicketCfg(__fsL104862.type));
__fsL104862.callQr=("");
__fsL104862.body=String(__fsL104862.body||"").split("\n").filter(function(line){
  if(line.indexOf("DSCJ1|CALL|")===0){__fsL104862.callQr=line.trim();return false}
  if(line==="扫二维码自动叫号")return false;
  return true}).join("\n");
__fsL104862.qrSize=(__fsL104862.tc.qrSize||__fsL104862.cfg.qrSize||118);
__fsL104862.qr=(!__fsL104862.tc.showQr?"":safeQr(__fsL104862.st.qr)?'<img loading="lazy" decoding="async" class="rc-qr" style="width:'+__fsL104862.qrSize+'px;height:'+__fsL104862.qrSize+'px" src="'+esc(safeQr(__fsL104862.st.qr))+'" alt="扫码办会员二维码">'
  :(__fsL104862.url?'<div class="rc-qr" data-qr="'+esc(__fsL104862.url)+'" data-size="'+__fsL104862.qrSize+'" style="width:'+__fsL104862.qrSize+'px;height:'+__fsL104862.qrSize+'px"></div>':""));
__fsL104862.phoneTxt=(ticketFieldCfg(__fsL104862.tc,"showPhone").text.trim());
__fsL104862.addrTxt=(ticketFieldCfg(__fsL104862.tc,"showAddr").text.trim());
__fsL104862.storeTxt=(ticketFieldCfg(__fsL104862.tc,"showStore").text.trim());
__fsL104862.contact=([__fsL104862.tc.showPhone&&__fsL104862.st.phone?(__fsL104862.phoneTxt||"电话")+" "+__fsL104862.st.phone:"",
  __fsL104862.tc.showAddr&&__fsL104862.st.address?(__fsL104862.addrTxt||__fsL104862.st.address):""].filter(Boolean).join(" · "));
__fsL104862.bodyHtml=(__fsL104862.body.split("\n").map(function(line){
  var fsz=ticketLineFontSize(line,__fsL104862.tc);
  var escLine=esc(line)||" ";
  return fsz?'<span style="font-size:'+fsz+'px">'+escLine+"</span>":escLine}).join("\n"));
}
function __fsc104864(__fsL104862){
__fsL104862.header=(__fsL104862.tc.headerText||__fsL104862.cfg.header);__fsL104862.footer=(__fsL104862.tc.footerText||__fsL104862.cfg.footer);
__fsL104862.qrBlock=(__fsL104862.qr?'<div class="rc-foot">'+__fsL104862.qr+'<div class="rc-qr-cap">扫码办会员</div></div>':"");
}
function __fsc104865(__fsL104862){
return {__r:1,v:('<div class="receipt" style="max-width:'+(__fsL104862.tc.paper==="58"?"300px":"380px")
  +';padding:'+Math.max(10,(__fsL104862.tc.marginMm||2)*7)+'px '+(__fsL104862.tc.paper==="58"?"16px":"24px")+'">'
  +(__fsL104862.tc.qrPos==="head"?__fsL104862.qrBlock:"")
  +'<div class="rc-head" style="text-align:'+(__fsL104862.tc.align==="center"?"center":"center")+'">'
  +(__fsL104862.tc.showLogo&&safeQr(__fsL104862.st.logo)?'<img loading="lazy" decoding="async" class="rc-logo" style="width:'+(__fsL104862.tc.logoSize||58)+'px;height:'+(__fsL104862.tc.logoSize||58)+'px" src="'+esc(safeQr(__fsL104862.st.logo))+'" alt="店铺店标">':"")
  +(__fsL104862.tc.showStore?'<div class="rc-name" style="font-size:'+(ticketFieldSize(__fsL104862.tc,"showStore")||__fsL104862.tc.titleFont||20)+'px'+(__fsL104862.tc.boldTitle?";font-weight:800":"")+'">'+esc(__fsL104862.storeTxt||__fsL104862.st.name)+"</div>":"")
  +(__fsL104862.header?'<div class="rc-contact">'+esc(__fsL104862.header)+"</div>":"")
  +(__fsL104862.contact?'<div class="rc-contact">'+esc(__fsL104862.contact)+"</div>":"")
  +'</div><div class="rc-body" style="font-size:'+(__fsL104862.tc.font||__fsL104862.cfg.font||14)+'px;line-height:'+(__fsL104862.tc.lineHeight||1.6)
  +';text-align:'+(__fsL104862.tc.align==="center"?"center":"left")+'">'+__fsL104862.bodyHtml+"</div>"
   +(__fsL104862.callQr?'<div class="rc-callqr"><div class="rc-qr" data-qr="'+esc(__fsL104862.callQr)
     +'" data-size="'+Math.max(96,__fsL104862.qrSize)+'" style="width:'+Math.max(96,__fsL104862.qrSize)+'px;height:'+Math.max(96,__fsL104862.qrSize)+'px"></div><div class="rc-qr-cap">扫码自动叫号</div></div>':"")
   +((__fsL104862.footer||__fsL104862.tc.adText)?'<div class="rc-foot">'
    +(__fsL104862.footer?'<div class="rc-qr-cap" style="margin:0 0 6px">'+esc(__fsL104862.footer)+"</div>":"")
    +(__fsL104862.tc.adText?'<div class="rc-qr-cap" style="margin:0">'+esc(__fsL104862.tc.adText)+"</div>":"")
    +"</div>":"")
   +(__fsL104862.tc.qrPos!=="head"?__fsL104862.qrBlock:"")
   +(__fsL104862.tc.showTail&&receiptTailLines().length?'<div class="rc-foot" style="border-top:1px dashed var(--line);margin-top:10px;padding-top:10px">'
    +receiptTailLines().map(function(l,i){
      return '<div class="rc-qr-cap" style="margin:2px 0'+(i===0?";font-weight:700;font-size:15px":"")+'">'+esc(l)+"</div>"}).join("")
    +"</div>":"")
  +"</div>")};
}
function receiptHtml(body,type){var __fsL104862={__this:this,__args:arguments};__fsL104862.body=body;__fsL104862.type=type;var __hs=[__fsc104863,__fsc104864,__fsc104865];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104862);if(__o&&__o.__r)return __o.v}}
function __fsc104867(__fsL104866){
__fsL104866.fee=function fee(label,v){if(v)__fsL104866.sec.fees=__fsL104866.sec.fees.concat(tkKV(label,tkNum(v),__fsL104866.cols))};
__fsL104866.off=function off(label,v){if(v)__fsL104866.sec.discount=__fsL104866.sec.discount.concat(
  tkKV(label,"-"+tkNum(v),__fsL104866.cols))};
}
function __fsc104868(__fsL104866){
__fsL104866.sec.member.push(__fsL104866.sep);
__fsL104866.sec.member.push("会员:"+(__fsL104866.b.memberName||"")
   +(__fsL104866.b.memberCardNo?" 卡号"+__fsL104866.b.memberCardNo:"")
   +(!__fsL104866.b.memberCardNo&&__fsL104866.b.memberPhone?" "+__fsL104866.b.memberPhone:""));
__fsL104866.mp=([]);
if(__fsL104866.tc.showBalance&&__fsL104866.b.memberBalance!=null)
   __fsL104866.mp.push("余额:"+tkNum(__fsL104866.b.memberBalance));
if(__fsL104866.tc.showPoints&&__fsL104866.b.memberPoints!=null)__fsL104866.mp.push("积分:"+__fsL104866.b.memberPoints);
if(__fsL104866.tc.showPoints&&__fsL104866.b.pointsEarned)__fsL104866.mp.push("本次+"+__fsL104866.b.pointsEarned);
if(__fsL104866.mp.length)__fsL104866.sec.member.push(__fsL104866.mp.join(" "));
__fsL104866._cfm=(__fsL104866.b.memberId?memberById(__fsL104866.b.memberId):null);
__fsL104866._cf=(__fsL104866.b.cardFee!=null?__fsL104866.b.cardFee:(__fsL104866._cfm?__fsL104866._cfm.cardFee:0));
if(__fsL104866._cf>0)__fsL104866.sec.member.push("开卡费："+money(__fsL104866._cf)
   +((__fsL104866._cfm&&__fsL104866._cfm.cardFeeMethod)?"（"+__fsL104866._cfm.cardFeeMethod+"）":""))
}
function __fsc104870(__fsL104866){
__fsL104866.st=(S.store);__fsL104866.cfg=(ensureReceiptCfg());__fsL104866.tc=(ensureTicketCfg("bill"));
__fsL104866.cols=(tkCols(__fsL104866.tc));__fsL104866.sep=(tkSep(__fsL104866.tc));
__fsL104866.sec=({head:[],items:[],fees:[],discount:[],pay:[],member:[],foot:[]});
__fsL104866.title=(__fsL104866.tc.titleCustom||"结账单");
__fsL104866.isMember=(!!(__fsL104866.b.memberName||__fsL104866.b.memberPhone));
__fsL104866.meta=([]);
if(__fsL104866.tc.showBillNo)__fsL104866.meta.push(["单号:"+__fsL104866.b.id,
  __fsL104866.tc.showTable&&__fsL104866.b.label?"桌台:"+__fsL104866.b.label:""]);
 else if(__fsL104866.tc.showTable&&__fsL104866.b.label)__fsL104866.meta.push(["桌台:"+__fsL104866.b.label,""]);
if(__fsL104866.tc.showPeople&&__fsL104866.b.people||__fsL104866.tc.showCashier&&__fsL104866.b.cashier)
  __fsL104866.meta.push([__fsL104866.tc.showPeople&&__fsL104866.b.people?"人数:"+__fsL104866.b.people+"人":"",
   __fsL104866.tc.showCashier&&__fsL104866.b.cashier?"收银:"+__fsL104866.b.cashier:""]);
}
function __fsc104871(__fsL104866){
if(__fsL104866.tc.showWaiter&&__fsL104866.b.waiter||__fsL104866.tc.showSeq&&__fsL104866.b.seqNo)
  __fsL104866.meta.push([__fsL104866.tc.showWaiter&&__fsL104866.b.waiter?"服务员:"+__fsL104866.b.waiter:"",
   __fsL104866.tc.showSeq&&__fsL104866.b.seqNo?"流水:"+__fsL104866.b.seqNo:""]);
if(__fsL104866.tc.showOpenedAt&&__fsL104866.b.openedAt)
  __fsL104866.meta.push(["开台:"+fmtOpenedAt(__fsL104866.b.openedAt,__fsL104866.b.date),""]);
if(__fsL104866.tc.showTime)__fsL104866.meta.push(["结账:"+(__fsL104866.b.date?__fsL104866.b.date+" ":"")+(__fsL104866.b.time||""),""]);
__fsL104866.sec.head=tkHead(__fsL104866.tc,__fsL104866.title,__fsL104866.meta,__fsL104866.skipHead);
__fsL104866.items=((__fsL104866.b.items||[]).slice());
if(__fsL104866.tc.hideReturned)__fsL104866.items=__fsL104866.items.filter(function(i){return i.status!=="returned"});
__fsL104866.items=tkSortItems(__fsL104866.items,__fsL104866.tc);
__fsL104866.items=tkMergeItems(__fsL104866.items,__fsL104866.tc.mergeSame);
__fsL104866.sec.items=tkItemLines(__fsL104866.items,__fsL104866.tc,{isMember:__fsL104866.isMember,forceCols:true,dualPrice:true,groupCat:true});
__fsL104866.retail=(0);__fsL104866.charged=(0);
}
function __fsc104872(__fsL104866){
__fsL104866.items.forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var up=tkUnitPrice(i,__fsL104866.isMember);
  __fsL104866.retail+=up.retail*i.qty;__fsL104866.charged+=up.unit*i.qty});
__fsL104866.retail=Math.round(__fsL104866.retail*100)/100;
__fsL104866.charged=Math.round(__fsL104866.charged*100)/100;
__fsL104866.sec.items.push(__fsL104866.sep);
__fsL104866.sec.items=__fsL104866.sec.items.concat(tkKV("原价合计",tkNum(__fsL104866.retail),__fsL104866.cols));
if(__fsL104866.retail>__fsL104866.charged)__fsL104866.sec.items=__fsL104866.sec.items.concat(tkKV(
  __fsL104866.isMember?"会员价优惠":"活动价优惠",
  "-"+tkNum(__fsL104866.retail-__fsL104866.charged),__fsL104866.cols));
 else if(__fsL104866.charged>__fsL104866.retail)__fsL104866.sec.items=__fsL104866.sec.items.concat(
  tkKV("规格加价",tkNum(__fsL104866.charged-__fsL104866.retail),__fsL104866.cols));
if(__fsL104866.tc.showServiceFee)__fsL104866.fee("服务费",__fsL104866.b.serviceFee);
if(__fsL104866.tc.showTax)__fsL104866.fee("税费",__fsL104866.b.taxFee);
if(__fsL104866.tc.showTableware)__fsL104866.fee("餐具费",__fsL104866.b.tablewareFee);
if(__fsL104866.tc.showPackFee)__fsL104866.fee("打包费",__fsL104866.b.packFee);
__fsL104866.fee("配送费",__fsL104866.b.deliveryFee);
__fsL104866.fee("小费",__fsL104866.b.tipFee);
__fsL104866.fee("其他费用",__fsL104866.b.otherFee);
__fsL104866.fee("包间费",__fsL104866.b.roomFee);
__fsL104866.fee("低消补差",__fsL104866.b.minTopup);
}
function __fsc104873(__fsL104866){
if(__fsL104866.tc.showDiscount&&__fsL104866.b.discount<100&&__fsL104866.b.discAmt)
  __fsL104866.off("折扣 "+(__fsL104866.b.discount/10)+"折",__fsL104866.b.discAmt);
 else if(__fsL104866.tc.showDiscount&&__fsL104866.b.discAmt)__fsL104866.off("折扣金额",__fsL104866.b.discAmt);
 else if(__fsL104866.tc.showDiscount&&__fsL104866.b.discount<100)
  __fsL104866.sec.discount.push("折扣 "+(__fsL104866.b.discount/10)+"折");
if(__fsL104866.tc.showCoupon)__fsL104866.off("优惠券抵扣",__fsL104866.b.coupon);
if(__fsL104866.tc.showPromo)__fsL104866.off("活动抵扣"+(__fsL104866.b.promoName?"（"+__fsL104866.b.promoName+"）":""),__fsL104866.b.promoOff);
__fsL104866.off("会员活动"+(__fsL104866.b.memberPromoName?"（"+__fsL104866.b.memberPromoName+"）":""),
  __fsL104866.b.memberPromoOff);
if(__fsL104866.b.pointsUsed)__fsL104866.off("积分抵扣 "+__fsL104866.b.pointsUsed+"分",__fsL104866.b.pointsAmt);
if(__fsL104866.tc.showDeposit)__fsL104866.off("押金抵扣",__fsL104866.b.depositUsed!=null?__fsL104866.b.depositUsed:__fsL104866.b.deposit);
__fsL104866.off("预付抵扣",__fsL104866.b.prepaid);
__fsL104866.off("会员余额抵扣",__fsL104866.b.balUsed);
__fsL104866.off("抹零",__fsL104866.b.roundOff);
}
function __fsc104874(__fsL104866){
if(__fsL104866.sec.fees.length||__fsL104866.sec.discount.length)__fsL104866.sec.pay.push(__fsL104866.sep);
__fsL104866.payable=(__fsL104866.b.payable!=null?__fsL104866.b.payable:__fsL104866.b.paid);
if(__fsL104866.tc.showPaid)
  __fsL104866.sec.pay=__fsL104866.sec.pay.concat(tkKV("应收",tkNum(__fsL104866.payable),__fsL104866.cols));
if(__fsL104866.tc.showPayMethod&&__fsL104866.b.method&&!(__fsL104866.b.comboPays&&__fsL104866.b.comboPays.length))
  __fsL104866.sec.pay=__fsL104866.sec.pay.concat(tkKV(
   /支付$|现金$|刷卡$|余额$/.test(__fsL104866.b.method)?__fsL104866.b.method:__fsL104866.b.method+"支付",
   tkNum(isCreditMethod(__fsL104866.b.method)?creditAmtOf(__fsL104866.b):__fsL104866.b.paid),__fsL104866.cols));
if(__fsL104866.b.comboPays&&__fsL104866.b.comboPays.length)
  __fsL104866.b.comboPays.forEach(function(cp){
   __fsL104866.sec.pay=__fsL104866.sec.pay.concat(tkKV(cp.method,tkNum(cp.amount),__fsL104866.cols))});
if(__fsL104866.tc.showPaid)
  __fsL104866.sec.pay=__fsL104866.sec.pay.concat(tkKV("实收",tkNum(__fsL104866.b.paid),__fsL104866.cols));
}
function __fsc104875(__fsL104866){
if(creditAmtOf(__fsL104866.b)>0){
  __fsL104866.sec.pay=__fsL104866.sec.pay.concat(tkKV("挂账应收"+(__fsL104866.b.sign?"（"+__fsL104866.b.sign+"）":""),
   tkNum(creditAmtOf(__fsL104866.b)),__fsL104866.cols));
  if((__fsL104866.b.creditPaid||0)>0)__fsL104866.sec.pay=__fsL104866.sec.pay.concat(
   tkKV("已还款",tkNum(__fsL104866.b.creditPaid),__fsL104866.cols));
  __fsL104866.sec.pay=__fsL104866.sec.pay.concat(tkKV(__fsL104866.b.creditSettled?"挂账已结清":"未结清应收",
   tkNum(creditOwedOf(__fsL104866.b)),__fsL104866.cols))}
if(__fsL104866.tc.showChange){
  if(__fsL104866.b.received&&Math.abs(__fsL104866.b.received-__fsL104866.b.paid)>0.005)
   __fsL104866.sec.pay=__fsL104866.sec.pay.concat(tkKV("收款",tkNum(__fsL104866.b.received),__fsL104866.cols));
  __fsL104866.sec.pay=__fsL104866.sec.pay.concat(tkKV("找零",tkNum(__fsL104866.b.change||0),__fsL104866.cols))}
if(__fsL104866.b.aaN>1)__fsL104866.sec.pay=__fsL104866.sec.pay.concat(
  tkKV("AA分摊 "+__fsL104866.b.aaN+"人",__fsL104866.b.aaRemN>0
   ?("前"+__fsL104866.b.aaRemN+"人每人 "+money(__fsL104866.b.aaEach||0)+"，其余每人 "
     +money(__fsL104866.b.aaRest||0))
   :("每人 "+money(__fsL104866.b.aaEach||0)),__fsL104866.cols));
if(__fsL104866.b.freeReason)__fsL104866.sec.pay.push("免单原因："+__fsL104866.b.freeReason);
}
function __fsc104876(__fsL104866){
if(__fsL104866.tc.showInvoice&&__fsL104866.b.invoice&&__fsL104866.b.invoice.on){
  __fsL104866.sec.pay.push("发票抬头："+(__fsL104866.b.invoice.title||""));
  if(__fsL104866.b.invoice.taxNo)__fsL104866.sec.pay.push("税号："+__fsL104866.b.invoice.taxNo);
  __fsL104866.invQr=(__fsL104866.b.invoice.qrUrl||__fsL104866.st.invoiceQr||"");
  if(__fsL104866.invQr)__fsL104866.sec.pay.push("扫码开发票："+__fsL104866.invQr)}
if(__fsL104866.tc.showTradeNo&&__fsL104866.b.payTradeNo)
  tkWrap("交易号："+__fsL104866.b.payTradeNo,__fsL104866.cols).forEach(function(l){__fsL104866.sec.pay.push(l)});
if(__fsL104866.b.refunded)__fsL104866.sec.pay.push("（已退款）");
}
function __fsc104877(__fsL104866){
if(__fsL104866.b.queueNum){__fsL104866.sec.pay.push(tkCenter("取餐号："+__fsL104866.b.queueNum+" 号",__fsL104866.cols));
  if(voiceCallCfg().printQr){
   __fsL104866.sec.pay.push(callQrPayload({num:__fsL104866.b.queueNum,billId:__fsL104866.b.id,
    name:__fsL104866.b.memberName||"",phone:__fsL104866.b.memberPhone||"",
    items:(__fsL104866.b.items||[]).filter(function(i){return i.status!=="returned"})
     .map(function(i){return i.name+" x"+i.qty}).join("、")}));
   __fsL104866.sec.pay.push("扫二维码自动叫号")}}
if(__fsL104866.tc.showMember&&__fsL104866.isMember){var __fso104869=__fsc104868(__fsL104866);if(__fso104869&&(__fso104869.__r||__fso104869.__b||__fso104869.__c))return __fso104869;}
if(__fsL104866.b.note)tkWrap("备注："+__fsL104866.b.note,__fsL104866.cols).forEach(function(l){__fsL104866.sec.foot.push(l)});
}
function __fsc104878(__fsL104866){
__fsL104866.order=(String(__fsL104866.tc.fieldOrder||"head,items,fees,discount,pay,member,foot")
  .split(",").map(function(x){return x.trim()}).filter(function(x){return __fsL104866.sec[x]}));
["head","items","fees","discount","pay","member","foot"].forEach(function(k){
  if(__fsL104866.order.indexOf(k)<0)__fsL104866.order.push(k)});
__fsL104866.lines=([]);
__fsL104866.order.forEach(function(k){__fsL104866.lines=__fsL104866.lines.concat(__fsL104866.sec[k])});
__fsL104866.url=(memberJoinUrl());
if(__fsL104866.tc.showQr&&__fsL104866.url)__fsL104866.lines.push("扫码办会员："+__fsL104866.url);
if(__fsL104866.tc.showBarcode&&__fsL104866.b.id)__fsL104866.lines.push("条码："+__fsL104866.b.id);
__fsL104866.lines=__fsL104866.lines.concat(tkFoot(__fsL104866.tc));
__fsL104866.tail=(__fsL104866.tc.showTail?receiptTailLines():[]);
if(__fsL104866.tail.length){__fsL104866.lines.push(__fsL104866.sep);
  __fsL104866.tail.forEach(function(l){__fsL104866.lines.push(tkCenter(l,__fsL104866.cols))})}
return {__r:1,v:(applyTicketText(__fsL104866.title,__fsL104866.lines.join("\n"),"bill",{}))};
}
function receiptText(b,skipHead){var __fsL104866={__this:this,__args:arguments};__fsL104866.b=b;__fsL104866.skipHead=skipHead;var __hs=[__fsc104867,__fsc104870,__fsc104871,__fsc104872,__fsc104873,__fsc104874,__fsc104875,__fsc104876,__fsc104877,__fsc104878];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104866);if(__o&&__o.__r)return __o.v}}
var _printNowText="";
function receiptModal(b){
 _printNowText=receiptText(b);
 showModal("<h2>小票预览</h2>"+receiptHtml(receiptText(b,true))
 +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
 +'<button class="btn teal" data-act="print-now">打印小票</button></div>');
 renderQrs();
}
