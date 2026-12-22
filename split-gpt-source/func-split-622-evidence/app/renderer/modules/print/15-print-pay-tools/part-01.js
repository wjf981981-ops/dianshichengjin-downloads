/* split-deep2: modules/print/15-print-pay-tools.js 第2-779行 (part 1/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 15-print-pay-tools.js：打印/真支付/工具（原 index.html 39765-43177 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 打印 ---------- */
/* 打印机号段：前台/厨房/标签分类池，顺序分配防冲突 */
var PRINTER_CATS=[
 {keys:["收银","前台"],cat:"前台",code:"F",offset:0},
 {keys:["后厨","厨房","热菜"],cat:"厨房",code:"K",offset:10},
 {keys:["凉菜"],cat:"凉菜",code:"C",offset:20},
 {keys:["吧台"],cat:"吧台",code:"B",offset:30},
 {keys:["标签"],cat:"标签",code:"L",offset:40}];
function printerCat(kind){
 for(var i=0;i<PRINTER_CATS.length;i++)
  if(PRINTER_CATS[i].keys.indexOf(kind)>=0)return PRINTER_CATS[i];
 return{cat:kind||"其他",code:"P",offset:50}}
function ipParts(ip){var m=String(ip||"").match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
 return m?[+m[1],+m[2],+m[3],+m[4]]:null}
function autoAssignPrinters(onlyConflicts){
 var base=ipParts(S.settings.printerBase)||[192,168,1,200];
 var prefix=base[0]+"."+base[1]+"."+base[2]+".";
 var used={},counters={},changed=[];
 S.printers.forEach(function(pr){if(!onlyConflicts)return;
  if(!pr.ip||used[pr.ip])pr._conflict=true;else{used[pr.ip]=pr;pr._conflict=false}});
 S.printers.forEach(function(pr){
  var c=printerCat(pr.kind);
  counters[c.code]=(counters[c.code]||0)+1;
  pr.code="PRN-"+c.code+(counters[c.code]<10?"0":"")+counters[c.code];
  pr.cat=c.cat;
  if(onlyConflicts&&!pr._conflict)return;
  var last=base[3]+c.offset;
  while(last<=254&&used[prefix+last])last++;
  if(last>254)return;
  var newIp=prefix+last;
  if(pr.ip!==newIp)changed.push(pr.name+" "+(pr.ip||"未分配")+" → "+newIp);
  pr.ip=newIp;used[newIp]=pr;pr._conflict=false});
 return changed}
/* 搜索打印机 · 自动加入 · 识别品牌/接口/驱动：
   网口按号段池逐个探测 9100，有响应且不在列表的自动加入（待测试确认）；
   USB/蓝牙用浏览器真识别（WebUSB/WebBluetooth，需点选设备授权）；
   品牌按名称/型号关键词识别，驱动给对应品牌官网下载入口 */
var PRINTER_BRANDS=[
 {brand:"芯烨 Xprinter",keys:["芯烨","xprinter","xp-","xp_"],driver:"https://www.xprinter.net/Driver_Download.html"},
 {brand:"佳博 Gprinter",keys:["佳博","gprinter","gp-","gp_"],driver:"https://www.gprinter.net/tmqd/"},
 {brand:"得力 Deli",keys:["得力","deli"],driver:"https://nbdeli.com/services/download.html"},
 {brand:"爱普生 Epson",keys:["爱普生","epson","tm-","tm_"],driver:""},
 {brand:"商米 Sunmi",keys:["商米","sunmi"],driver:""},
 {brand:"汉印 HPRT",keys:["汉印","hprt"],driver:""},
 {brand:"研科 Ykprint",keys:["研科","ykprint"],driver:""},
 {brand:"容大 Rongta",keys:["容大","rongta"],driver:""}];
function recognizeBrand(text){
 var t=String(text||"").toLowerCase();
 for(var i=0;i<PRINTER_BRANDS.length;i++)
  for(var j=0;j<PRINTER_BRANDS[i].keys.length;j++)
   if(t.indexOf(PRINTER_BRANDS[i].keys[j])>=0)return PRINTER_BRANDS[i];
 return null}
function ensurePrinterMeta(pr){
 if(!pr.interface)pr.interface=pr.ip?"网口":"USB";
 if(!pr.brand){
  var hit=recognizeBrand((pr.name||"")+" "+(pr.model||""));
  pr.brand=hit?hit.brand:""}
 if(!pr.driver){
  var b=PRINTER_BRANDS.filter(function(x){return x.brand===pr.brand})[0];
  pr.driver=b&&b.driver?"官网驱动可下载":pr.brand?"待装驱动":"待识别品牌"}
 return pr}
function printerMetaText(pr){
 ensurePrinterMeta(pr);
 return [pr.brand||"品牌待识别",pr.model||"",pr.interface+(pr.ip?" "+pr.ip+":"+(pr.port||9100):""),
  pr.driver].filter(Boolean).join(" · ")}
function __fsp104880(__fsL104879){return (__fsL104879.dev.name||("新打印机 "+(__fsL104879.dev.ip||__fsL104879.dev.interface||"")))}
function __fsp104881(__fsL104879){return (__fsL104879.dev.kind||"前台")}
function __fsp104882(__fsL104879){return (__fsL104879.dev.ip||"")}
function __fsp104883(__fsL104879){return (__fsL104879.dev.port||9100)}
function __fsp104884(__fsL104879){return (__fsL104879.dev.interface||(__fsL104879.dev.ip?"网口":"USB"))}
function __fsp104885(__fsL104879){return (__fsL104879.dev.model||"")}
function __fsp104886(__fsL104879){return (__fsL104879.dev.serial||"")}
function __fsp104887(__fsL104879){return (__fsL104879.dev.channel||"auto")}
function __fsp104888(__fsL104879){return (__fsL104879.dev.usbVendorId||0)}
function __fsp104889(__fsL104879){return (__fsL104879.dev.usbProductId||0)}
function __fsp104890(__fsL104879){return (__fsL104879.dev.btId||"")}
function __fsp104891(__fsL104879){return (__fsL104879.dev.btName||"")}
function __fsc104892(__fsL104879){
__fsL104879.ex=(S.printers.filter(function(pr){
  return (__fsL104879.dev.ip&&pr.ip===__fsL104879.dev.ip)||(__fsL104879.dev.serial&&pr.serial&&pr.serial===__fsL104879.dev.serial)
   ||(__fsL104879.dev.btId&&pr.btId===__fsL104879.dev.btId)})[0]);
if(__fsL104879.ex){["channel","usbVendorId","usbProductId","btId","btName"].forEach(function(k){
   if(__fsL104879.dev[k]!==undefined)__fsL104879.ex[k]=__fsL104879.dev[k]});
  if(__fsL104879.dev.interface)__fsL104879.ex.interface=__fsL104879.dev.interface;
  ensurePrinterMeta(__fsL104879.ex);return {__r:1,v:({printer:__fsL104879.ex,added:false})};}
__fsL104879.pr=(({id:(uid("pr")),name:__fsp104880(__fsL104879),kind:__fsp104881(__fsL104879),ip:__fsp104882(__fsL104879),port:__fsp104883(__fsL104879),on:(true),areas:([]),interface:__fsp104884(__fsL104879),model:__fsp104885(__fsL104879),serial:__fsp104886(__fsL104879),brand:(""),driver:(""),fault:("正常"),discoveredAt:(printRecTime()),channel:__fsp104887(__fsL104879),usbVendorId:__fsp104888(__fsL104879),usbProductId:__fsp104889(__fsL104879),btId:__fsp104890(__fsL104879),btName:__fsp104891(__fsL104879)}));
ensurePrinterMeta(__fsL104879.pr);
S.printers.push(__fsL104879.pr);
autoAssignPrinters(true);
log("搜索打印机自动加入",__fsL104879.pr.name+" · "+printerMetaText(__fsL104879.pr));
return {__r:1,v:({printer:__fsL104879.pr,added:true})};
}
function addDiscoveredPrinter(dev){var __fsL104879={__this:this,__args:arguments};__fsL104879.dev=dev;var __hs=[__fsc104892];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104879);if(__o&&__o.__r)return __o.v}}
var printerSearch={running:false,msg:"",results:[]};
function printerSearchCandidates(){
 var base=ipParts(S.settings.printerBase)||[192,168,1,200];
 var prefix=base[0]+"."+base[1]+"."+base[2]+".",ips={},out=[];
 S.printers.forEach(function(pr){if(pr.ip&&!ips[pr.ip]){ips[pr.ip]=1;out.push(pr.ip)}});
 [0,10,20,30,40].forEach(function(off){
  for(var i=0;i<5;i++){var last=base[3]+off+i;
   if(last<=254&&!ips[prefix+last]){ips[prefix+last]=1;out.push(prefix+last)}}});
 return out}
function probePrinterIp(ip){
 return new Promise(function(resolve){
  var done=false,ctrl=window.AbortController?new AbortController():null;
  var timer=setTimeout(function(){
   if(!done){done=true;if(ctrl)ctrl.abort();resolve(false)}},900);
  fetch("http://"+ip+":9100/",{mode:"no-cors",cache:"no-store",
   signal:ctrl?ctrl.signal:undefined})
  .then(function(){if(!done){done=true;clearTimeout(timer);resolve(true)}})
  .catch(function(){if(!done){done=true;clearTimeout(timer);resolve(false)}})})}
function searchNetworkPrinters(){
 if(printerSearch.running)return;
 var ips=printerSearchCandidates();
 printerSearch={running:true,results:[],
  msg:"正在搜索网口打印机（号段池 "+ips.length+" 个地址，逐个探测 9100）…"};
 render();
 if(location.protocol==="https:"){
  printerSearch.running=false;
  printerSearch.msg="当前是 https 页面，浏览器拦截局域网探测，网口搜索测不了。"
   +"用 USB/蓝牙识别（下面按钮），或在本机本地版打开再搜网口；"
   +"已在列表的打印机已自动识别品牌/接口/驱动。";
  S.printers.forEach(ensurePrinterMeta);save();render();return}
 var idx=0,found=0,added=0;
 function next(){
  if(idx>=ips.length){
   printerSearch.running=false;
   printerSearch.msg="搜索完成：探测 "+ips.length+" 个地址，有响应 "+found
    +" 台，新自动加入 "+added+" 台。无响应的不加入，加入的请点测试打印确认。";
   save();render();
   toast("搜索打印机完成，新加入 "+added+" 台");return}
  var batch=ips.slice(idx,idx+5);idx+=batch.length;
  Promise.all(batch.map(function(ip){
   return probePrinterIp(ip).then(function(ok){
    if(!ok)return;
    found++;
    var r=addDiscoveredPrinter({name:"网口打印机 "+ip,ip:ip,port:9100,
     interface:"网口",kind:"前台"});
    if(r.added)added++;
    printerSearch.results.push({ip:ip,added:r.added,
     text:(r.added?"新发现，已自动加入：":"已在列表：")+r.printer.name
      +" · "+printerMetaText(r.printer)})})}))
  .then(function(){
   printerSearch.msg="正在搜索…已探测 "+Math.min(idx,ips.length)+"/"+ips.length
    +"，有响应 "+found+" 台，新加入 "+added+" 台";
   if(view==="printers")render();
   next()})}
 next()}
function printerSearchCardHtml(){
 var usbOk=!!(navigator.usb&&navigator.usb.requestDevice);
 var btOk=!!(navigator.bluetooth&&navigator.bluetooth.requestDevice);
 return '<div class="card" id="printerSearchCard"><h3>搜索打印机（自动加入 · 识别驱动）</h3>'
  +'<p class="muted">网口探测9100 · USB/蓝牙点选绑定</p>'
  +'<div class="row"><button class="btn pri big" data-act="printer-search"'
  +(printerSearch.running?" disabled":"")+'>'
  +(printerSearch.running?"搜索中…":"搜索网口打印机")+'</button>'
  +'<button class="btn big" data-act="printer-search-usb">识别 USB 打印机</button>'
  +'<button class="btn big" data-act="printer-search-bt">识别蓝牙打印机</button>'
  +'<span class="muted">'+(usbOk?"USB 识别可用":"此浏览器不支持 USB 识别，用 Chrome 打开")
  +" · "+(btOk?"蓝牙识别可用":"此浏览器不支持蓝牙识别")+'</span></div>'
  +(printerSearch.msg?'<p style="margin-top:12px">'+esc(printerSearch.msg)+"</p>":"")
  +(printerSearch.results.length?printerSearch.results.map(function(r){
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="badge '+(r.added?"b-free":"b-res")+'">'+(r.added?"已自动加入":"已在列表")+'</span>'
      +'<span class="grow">'+esc(r.text)+"</span></div>"}).join(""):"")
  +"</div>"}
/* 报表/会员等填满：首次打开补齐近14天账单、会员、流水、预订、库存、挂单排队，
   报表每个板块都有数据；开始营业清零后不再回填（demoFillV1 标记保留） */
function __fsc104894(__fsL104893){
__fsL104893.rnd=function rnd(){__fsL104893.seedN=(__fsL104893.seedN*1103515245+12345)%2147483648;return __fsL104893.seedN/2147483648};
__fsL104893.pick=function pick(a){return a[Math.floor(__fsL104893.rnd()*a.length)]};
__fsL104893.ri=function ri(a,b){return a+Math.floor(__fsL104893.rnd()*(b-a+1))};
__fsL104893.menu0=function menu0(){var d=S.dishes.filter(function(x){return x.name==="回锅肉"})[0];
  return d?d.id:""};
}
function __fsc104895(__fsL104893){
__fsL104893.methods=(["微信","微信","微信","支付宝","支付宝","现金","刷卡","团购验券","微信扫码","签单"]);
__fsL104893.menu=(S.dishes.filter(function(d){return !d.weighed&&!d.combo}));
__fsL104893.newBills=([]);
for(__fsL104893.d=(13);__fsL104893.d>=0;__fsL104893.d--){
   __fsL104893.date=(__fsL104893.d===0?today():daysAgo(__fsL104893.d));
   __fsL104893.n=(__fsL104893.d===0?__fsL104893.ri(9,13):__fsL104893.ri(10,17));
   for(__fsL104893.k=(0);__fsL104893.k<__fsL104893.n;__fsL104893.k++){
    __fsL104893.dinner=(__fsL104893.rnd()<0.62);
    __fsL104893._th=(__fsL104893.dinner?__fsL104893.ri(17,21):__fsL104893.ri(10,13));
    if(__fsL104893.d===0){__fsL104893._nowH=(new Date().getHours());
     if(__fsL104893._th>__fsL104893._nowH)__fsL104893._th=Math.max(8,__fsL104893._nowH-1)}
    __fsL104893.time=(__fsL104893._th+":"+String(__fsL104893.ri(0,59)).padStart(2,"0"));
    __fsL104893.table=(__fsL104893.pick(S.tables));
    __fsL104893.itemN=(__fsL104893.ri(2,5));__fsL104893.items=([]);__fsL104893.usedDish=({});
    for(__fsL104893.j=(0);__fsL104893.j<__fsL104893.itemN;__fsL104893.j++){
     __fsL104893.dish=(__fsL104893.pick(__fsL104893.menu));
     if(__fsL104893.usedDish[__fsL104893.dish.id])continue;__fsL104893.usedDish[__fsL104893.dish.id]=1;
     __fsL104893.items.push({key:uid("i"),dishId:__fsL104893.dish.id,name:__fsL104893.dish.name,price:__fsL104893.dish.price,
      qty:__fsL104893.dish.name==="米饭"?__fsL104893.ri(2,4):__fsL104893.ri(1,2),note:"",status:"sent"})}
    if(!__fsL104893.items.length)continue;
    __fsL104893.sub=(__fsL104893.items.reduce(function(a,i){return a+i.price*i.qty},0));
    __fsL104893.disc=(__fsL104893.rnd()<0.18?__fsL104893.pick([88,90,95]):100);
    __fsL104893.coupon=(__fsL104893.rnd()<0.12?15:0);
    __fsL104893.promoOff=(__fsL104893.rnd()<0.1?Math.round(__fsL104893.sub*0.12):0);
    __fsL104893.paid=(Math.max(1,Math.round((__fsL104893.sub*__fsL104893.disc/100-__fsL104893.coupon-__fsL104893.promoOff)*100)/100));
    __fsL104893.mem=(__fsL104893.rnd()<0.45?__fsL104893.pick(S.members):null);
    __fsL104893.method=(__fsL104893.pick(__fsL104893.methods));
    __fsL104893.newBills.push({id:"B"+(S.seq.bill++),date:__fsL104893.date,time:__fsL104893.time,
     label:__fsL104893.table.name,ctx:"table",items:__fsL104893.items,subtotal:__fsL104893.sub,discount:__fsL104893.disc,
     coupon:__fsL104893.coupon,promoName:__fsL104893.promoOff?"工作日午市8.8折":"",promoOff:__fsL104893.promoOff,
     deposit:0,balUsed:0,paid:__fsL104893.paid,method:__fsL104893.method,
     sign:__fsL104893.method==="签单"?"川香餐饮集团":"",voided:false,
     cashier:__fsL104893.pick(["罗夏","小王","小李"]),
     memberPhone:__fsL104893.mem?__fsL104893.mem.phone:"",memberName:__fsL104893.mem?__fsL104893.mem.name:""});
    if(__fsL104893.mem){__fsL104893.mem.totalSpent=(__fsL104893.mem.totalSpent||0)+__fsL104893.paid;
     __fsL104893.mem.points=(__fsL104893.mem.points||0)+Math.floor(__fsL104893.paid);
     if(__fsL104893.d<3)__fsL104893.mem.lastVisit=__fsL104893.date}}}
__fsL104893.newBills.sort(function(a,b){return (b.date+b.time)<(a.date+a.time)?-1:1});
S.bills=__fsL104893.newBills.concat(S.bills);
}
function __fsc104896(__fsL104893){
if(!S.memberLedger.length){
   __fsL104893.newBills.filter(function(b){return b.memberName}).slice(0,36).forEach(function(b){
    var m=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
    if(!m)return;
    S.memberLedger.push({id:uid("ml"),time:b.date+" "+b.time,memberId:m.id,
     name:m.name,phone:m.phone,type:"消费积分",amount:0,
     points:Math.floor(b.paid),note:b.id+" "+b.label+" "+b.method,
     balanceAfter:m.balance,pointsAfter:m.points})});
   S.members.slice(0,6).forEach(function(m,i){
    S.memberLedger.push({id:uid("ml"),time:daysAgo(i+1)+" 10:2"+i,memberId:m.id,
     name:m.name,phone:m.phone,type:"储值充值",amount:500,points:0,
     note:"充500送50",balanceAfter:m.balance,pointsAfter:m.points});
    if(i%2===0)S.memberLedger.push({id:uid("ml"),time:daysAgo(i+2)+" 09:1"+i,
     memberId:m.id,name:m.name,phone:m.phone,type:"发券",amount:0,points:0,
     note:"满100减15（满100减15）· 老会员回头券",
     balanceAfter:m.balance,pointsAfter:m.points})});
   S.memberLedger.sort(function(a,b){return a.time<b.time?1:-1})}
}
function __fsc104898(__fsL104893){
if(S.demoFillV1||S._demoClearedV1||S.afterFullReset||S.formalBiz)return {__r:1,v:undefined};
S.demoFillV1=true;
if(!S.dishes.length||!S.tables.length)return {__r:1,v:undefined};
__fsL104893.seedN=(20261217);
__fsL104893.extraMembers=([
  ["王小明","137****2211","钻石",1280,5620,9860,"12-19","扫码自助"],
  ["刘女士","136****3344","金卡",760,2140,5210,"12-22","手动添加"],
  ["陈先生","135****5566","金卡",430,1680,3980,"01-05","扫码自助"],
  ["赵小红","138****7788","银卡",260,860,2130,"12-25","美团引流"],
  ["周先生","139****9900","银卡",150,620,1640,"02-14","手动添加"],
  ["吴女士","137****1122","银卡",320,540,1320,"12-18","扫码自助"],
  ["郑先生","136****4433","普通",80,210,640,"03-08","扫码自助"],
  ["孙女士","135****6655","普通",120,180,520,"12-20","抖音引流"],
  ["钱先生","138****8877","普通",0,96,310,"04-01","手动添加"],
  ["冯女士","139****0099","普通",200,340,890,"12-21","扫码自助"]]);
__fsL104893.extraMembers.forEach(function(x,i){
  if(S.members.some(function(m){return m.phone===x[1]}))return;
  S.members.push({id:uid("m"),name:x[0],phone:x[1],level:x[2],balance:x[3],
   giftBalance:Math.round(x[3]*0.15),points:x[4],totalSpent:x[5],
   cardNo:String(100000+i+3),cardStatus:"正常",
   birthday:x[6],source:x[7],joinedAt:daysAgo(__fsL104893.ri(20,180)),
   lastVisit:daysAgo(__fsL104893.ri(0,9)),coupon:null,
   coupons:i%3===0?[{id:uid("mc"),name:"满100减15",amount:15,threshold:100,
    used:false,issuedAt:daysAgo(__fsL104893.ri(1,10)),source:"老会员回头券"}]:[]})});
}
function __fsc104899(__fsL104893){
if(S.bills.length<20){var __fso104897=__fsc104895(__fsL104893);if(!__fso104897)__fso104897=__fsc104896(__fsL104893);if(__fso104897&&(__fso104897.__r||__fso104897.__b||__fso104897.__c))return __fso104897;}
if(S.reservations.length<8){
  [["陈先生","135****5566",-3,"18:00",8,"B2包间","商务宴请","已到店"],
   ["刘女士","136****3344",-2,"12:00",4,"A5","散客","已到店"],
   ["周先生","139****9900",-1,"19:00",6,"B1包间","生日宴","已到店"],
   ["吴女士","137****1122",-1,"18:30",2,"C1","散客","已取消"],
   ["王小明","137****2211",1,"18:30",10,"B3包间","公司聚餐","待到店"],
   ["赵小红","138****7788",2,"12:30",4,"A2","散客","待到店"],
   ["冯女士","139****0099",3,"19:00",6,"B4包间","满月酒","待到店"]]
  .forEach(function(x){
   S.reservations.push({id:uid("r"),name:x[0],phone:x[1],
    date:x[2]===0?today():daysAgo(-x[2]),time:x[3],people:x[4],table:x[5],
    banquet:x[6],status:x[7],source:"电话",sales:__fsL104893.pick(["小王","小李","小张"]),
    deposit:x[6]==="散客"?0:500,depositStatus:x[6]==="散客"?"未收":"已收",
    estAmount:x[4]*120,note:"",preOrder:"",preAmount:0,preItems:[]})})}
[["花椒",6,"斤",3,0.5],["生姜",9,"斤",4,0.3],["大葱",14,"斤",6,0.8],
  ["食用油",22,"升",8,0],["鸡蛋",60,"个",20,2],["青椒",11,"斤",5,0.6],
  ["土豆",25,"斤",10,0],["酸菜",8,"斤",4,0.2]].forEach(function(x){
  if(S.inventory.some(function(i){return i.name===x[0]}))return;
  S.inventory.push({id:uid("s"),name:x[0],qty:x[1],unit:x[2],warn:x[3],loss:x[4]})});
if(!S.holds.length)S.holds.push(
  {id:uid("h"),label:"A6 挂单",time:nowT(),tableId:"",deposit:0,memberId:"",
   items:[{key:uid("i"),dishId:__fsL104893.menu0(),name:"回锅肉",price:42,qty:1,note:"",status:"sent"},
    {key:uid("i"),dishId:"",name:"米饭",price:3,qty:2,note:"",status:"sent"}]},
  {id:uid("h"),label:"快餐挂单 1",time:nowT(),fast:true,
   items:[{key:uid("i"),dishId:"",name:"担担面",price:16,qty:2,note:"",status:"sent"}]});
if(!Array.isArray(S.waitCall))S.waitCall=[];
if(!S.waitCall.length){
  S.waitCall.push({id:uid("wc"),num:S.seq.waitCall++,name:"郑先生",phone:"136****4433",
   people:4,time:"",status:"waiting",createdAt:nowT(),alerted:false},
   {id:uid("wc"),num:S.seq.waitCall++,name:"孙女士",phone:"135****6655",
    people:2,time:"",status:"waiting",createdAt:nowT(),alerted:false})}
if(!S.queue.length)S.queue.push(
  {num:S.seq.queue++,label:"取餐",time:nowT(),status:"waiting",billId:""},
  {num:S.seq.queue++,label:"取餐",time:nowT(),status:"called",billId:""});
}
function __fsc104900(__fsL104893){
if(!S.logs.length){
  S.logs=[{t:today()+" 11:20",act:"开台",detail:"A1 3人"},
   {t:today()+" 11:42",act:"结账",detail:"A2 微信支付"},
   {t:today()+" 12:05",act:"会员消费",detail:"张先生 积分+128"},
   {t:today()+" 12:18",act:"预订",detail:"赵女士 19:00 A3 4人"},
   {t:today()+" 12:30",act:"打印成功",detail:"后厨单 · 后厨热菜打印机"}]}
}
function fillReportsMembers(){var __fsL104893={__this:this,__args:arguments};var __hs=[__fsc104894,__fsc104898,__fsc104899,__fsc104900];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104893);if(__o&&__o.__r)return __o.v}}
/* ---------- 打印队列：故障弹窗+语音、自动重试补打、防丢单 ---------- */
/* 绑定桌台区域：pr.areas 为空=全部区域；该区域绑了打印机优先打绑定的，
   没绑则打全部区域的，再没有才打同类任意一台，不丢单 */
function __fsp104905(__fsL104901){return ((__fsL104901.pr.id===__fsL104901.__up.bakId||__fsL104901.pr.isBackup)&&__fsL104901.pr.on&&__fsL104901.pr.fault==="正常"
&&(!__fsL104901.__up.area||!(__fsL104901.pr.areas||[]).length||(__fsL104901.pr.areas||[]).indexOf(__fsL104901.__up.area)>=0))}
function __fsp104906(__fsL104901){return (!__fsL104901.__up.opts.cat||!(__fsL104901.pr.cats||[]).length||(__fsL104901.pr.cats||[]).indexOf(__fsL104901.__up.opts.cat)>=0)}
function __fsc104907(__fsL104901){
return {__r:1,v:((__fsp104905(__fsL104901) && __fsp104906(__fsL104901)))};
}
function __fsd104904(Lup,__this,__args,pr){var __fsL104901={__up:Lup,__this:__this,__args:__args};__fsL104901.pr=pr;var __hs=[__fsc104907];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104901);if(__o&&__o.__r)return __o.v}}
function __fsp104903(__fsL104901){return (function (pr){return __fsd104904(__fsL104901,this,arguments,pr)})}
function __fsp104902(__fsL104901){return ((S.printers).filter(__fsp104903(__fsL104901)))}
function __fsc104908(__fsL104901){
__fsL104901.bakId=(__fsL104901.kind==="厨房"?__fsL104901.ps.backupKitchen:__fsL104901.ps.backupFront);
__fsL104901.bak=(__fsp104902(__fsL104901)[(0)]);
if(__fsL104901.bak)return {__r:1,v:(__fsL104901.bak)};
}
function __fsc104910(__fsL104901){
__fsL104901.opts=__fsL104901.opts||{};
__fsL104901.ps=(ensurePrintSettings());
__fsL104901.pool=(S.printers.filter(function(pr){
return!__fsL104901.kind||printerCat(pr.kind).cat===__fsL104901.kind||pr.kind===__fsL104901.kind}));
if(__fsL104901.opts.cat){
__fsL104901.byCat=(__fsL104901.pool.filter(function(pr){
return (pr.cats||[]).indexOf(__fsL104901.opts.cat)>=0}));
if(__fsL104901.byCat.length)__fsL104901.pool=__fsL104901.byCat}
if(__fsL104901.area){
__fsL104901.bound=(__fsL104901.pool.filter(function(pr){return (pr.areas||[]).indexOf(__fsL104901.area)>=0}));
__fsL104901.open=(__fsL104901.pool.filter(function(pr){return!(pr.areas||[]).length}));
if(__fsL104901.bound.length)__fsL104901.pool=__fsL104901.bound;else if(__fsL104901.open.length)__fsL104901.pool=__fsL104901.open;else return {__r:1,v:(null)};}
__fsL104901.defId=(__fsL104901.kind==="厨房"?__fsL104901.ps.defaultKitchen:__fsL104901.ps.defaultFront);
__fsL104901.defPr=(__fsL104901.pool.filter(function(pr){return pr.id===__fsL104901.defId||pr.isDefault})[0]);
}
function __fsc104911(__fsL104901){
if(__fsL104901.defPr&&__fsL104901.defPr.on&&__fsL104901.defPr.fault==="正常")return {__r:1,v:(__fsL104901.defPr)};
__fsL104901.ok=(__fsL104901.pool.filter(function(pr){return pr.on&&pr.fault==="正常"})[0]);
if(__fsL104901.ok)return {__r:1,v:(__fsL104901.ok)};
if(__fsL104901.ps.failover){var __fso104909=__fsc104908(__fsL104901);if(__fso104909&&(__fso104909.__r||__fso104909.__b||__fso104909.__c))return __fso104909;}
return {__r:1,v:(__fsL104901.pool[0]||(__fsL104901.area?null:S.printers[0]))};
}
function printerFor(kind,area,opts){var __fsL104901={__this:this,__args:arguments};__fsL104901.kind=kind;__fsL104901.area=area;__fsL104901.opts=opts;var __hs=[__fsc104910,__fsc104911];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104901);if(__o&&__o.__r)return __o.v}}
/* 打印记录：每一单都记（成功/失败待补打/已补打成功/已取消），可查看内容、重打、导出；
   旧的补打队列和故障记录自动回填进来，不丢历史 */
function printRecTime(){return new Date().toLocaleString("zh-CN",{hour12:false})}
function __fsp104913(__fsL104912){return (S.printQueue||[])}
function __fsp104917(__fsL104912){return (__fsL104912.j.title||"打印单据")}
function __fsp104918(__fsL104912){return (__fsL104912.j.content||"")}
function __fsp104919(__fsL104912){return (__fsL104912.j.kind||"")}
function __fsp104920(__fsL104912){return (__fsL104912.j.area||"")}
function __fsp104921(__fsL104912){return (__fsL104912.j.cat||"")}
function __fsp104922(__fsL104912){return (__fsL104912.j.ticketType||"")}
function __fsp104923(__fsL104912){return (__fsL104912.j.copies||1)}
function __fsp104924(__fsL104912){return (__fsL104912.j.printerId||"")}
function __fsp104925(__fsL104912){return (__fsL104912.j.printerName||"")}
function __fsp104926(__fsL104912){return (__fsL104912.j.retries||0)}
function __fsp104927(__fsL104912){return (__fsL104912.j.lastError||"")}
function __fsp104928(__fsL104912){return (__fsL104912.j.createdAt||"")}
function __fsp104929(__fsL104912){return (__fsL104912.j.doneAt||"")}
function __fsp104916(__fsL104912){return (({id:(uid("pr")),jobId:(__fsL104912.j.id),title:__fsp104917(__fsL104912),content:__fsp104918(__fsL104912),kind:__fsp104919(__fsL104912),area:__fsp104920(__fsL104912),cat:__fsp104921(__fsL104912),ticketType:__fsp104922(__fsL104912),copies:__fsp104923(__fsL104912),drawer:(__fsL104912.j.drawer),printerId:__fsp104924(__fsL104912),printerName:__fsp104925(__fsL104912),status:(__fsL104912.j.status==="done"?"成功":"失败待补打"),retries:__fsp104926(__fsL104912),lastError:__fsp104927(__fsL104912),createdAt:__fsp104928(__fsL104912),doneAt:__fsp104929(__fsL104912)}))}
function __fsc104930(__fsL104912){
__fsL104912.__up.seen[__fsL104912.j.id]=1;
void((S.printRecords).push(__fsp104916(__fsL104912)));
}
function __fsd104915(Lup,__this,__args,j){var __fsL104912={__up:Lup,__this:__this,__args:__args};__fsL104912.j=j;var __hs=[__fsc104930];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104912);if(__o&&__o.__r)return __o.v}}
function __fsp104914(__fsL104912){return (function (j){return __fsd104915(__fsL104912,this,arguments,j)})}
function __fsc104931(__fsL104912){
if(!Array.isArray(S.printRecords))S.printRecords=[];
if(S.printRecords.length)return {__r:1,v:(S.printRecords)};
__fsL104912.seen=({});
void(__fsp104913(__fsL104912).forEach(__fsp104914(__fsL104912)));
(S.printFaults||[]).forEach(function(f){
  if(f.jobId&&__fsL104912.seen[f.jobId])return;
  if(f.jobId)__fsL104912.seen[f.jobId]=1;
  S.printRecords.push({id:uid("pr"),jobId:f.jobId||"",title:f.title||"打印单据",
   content:"",kind:"",area:"",printerId:"",printerName:f.printer||"",
   status:f.resolved?"已补打成功":"失败待补打",
   retries:0,lastError:f.type||"",createdAt:f.t||"",doneAt:""})});
return {__r:1,v:(S.printRecords)};
}
function ensurePrintRecords(){var __fsL104912={__this:this,__args:arguments};var __hs=[__fsc104931];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104912);if(__o&&__o.__r)return __o.v}}
function printRecordOf(job){
 ensurePrintRecords();
 var rec=S.printRecords.filter(function(r){return r.jobId===job.id})[0];
 if(!rec){
  var pr=S.printers.filter(function(x){return x.id===job.printerId})[0];
  rec={id:uid("pr"),jobId:job.id,title:job.title||"打印单据",
   content:job.content||"",kind:job.kind||(pr?printerCat(pr.kind).cat:""),
   area:job.area||"",cat:job.cat||"",ticketType:job.ticketType||"",
   copies:job.copies||1,drawer:job.drawer,printerId:job.printerId||"",
   printerName:job.printerName||"",status:"待打印",
   retries:job.retries||0,lastError:"",createdAt:printRecTime(),doneAt:""};
  S.printRecords.unshift(rec);
  S.printRecords=S.printRecords.slice(0,ensurePrintSettings().recordKeep||300)}
 return rec}
/* ---------- 真打印：ESC/POS 字节真发到打印机 ----------
   通道：本地版桥接 printRaw / USB直连(WebUSB) / 蓝牙(WebBluetooth) /
   串口(Web Serial) / 网口打印助手(本机HTTP转发9100) / Windows驱动。
   发不出去就进补打队列如实报错，绝不假装打印成功。 */
function ensurePrintCfg(){
 if(!S.printCfg)S.printCfg={};
 var c=S.printCfg;
 if(c.agentUrl===undefined)c.agentUrl="http://127.0.0.1:18080";
 if(c.agentToken===undefined)c.agentToken="";
 return c}
var _usbDevs={},_btDevs={},_serialPorts={},_serialOpen={},
 _printSending={},_printFaultShown={};
var _gbkMap=null;
function gbkMap(){if(_gbkMap)return _gbkMap;_gbkMap={};
 try{var dec=new TextDecoder("gbk");
  for(var lead=0x81;lead<=0xFE;lead++){var bytes=[];
   for(var t=0x40;t<=0xFE;t++){if(t===0x7F)continue;bytes.push(lead,t,0x7C)}
   var s=dec.decode(new Uint8Array(bytes)).split("|"),idx=0;
   for(var t2=0x40;t2<=0xFE;t2++){if(t2===0x7F)continue;var ch=s[idx++];
    if(ch&&ch.length===1&&ch!=="\uFFFD"&&!_gbkMap[ch])_gbkMap[ch]=[lead,t2]}}}
 catch(e){}
 return _gbkMap}
function gbkBytes(str){var m=gbkMap(),out=[];
 for(var i=0;i<str.length;i++){var ch=str.charAt(i),c=str.charCodeAt(i);
  if(c<0x80)out.push(c);
  else if(ch==="¥"||ch==="￥")out.push(0xA3,0xA4);
  else if(ch==="€")out.push(0x80);
  else if(m[ch])out.push(m[ch][0],m[ch][1]);
  else out.push(0x3F)}
 return out}
function charW(ch){if(ch==="¥"||ch==="￥")return 2;
 return ch.charCodeAt(0)>0xFF?2:1}
function wrapLine(line,cols){var out=[],cur="",w=0;
 for(var i=0;i<line.length;i++){var ch=line.charAt(i),cw=charW(ch);
  if(w+cw>cols&&cur){out.push(cur);cur="";w=0}
  cur+=ch;w+=cw}
 out.push(cur);return out}
function escposQr(out,data,qrSize){var d=gbkBytes(data);
 out.push(0x1D,0x28,0x6B,0x04,0x00,0x31,0x41,0x32,0x00);
 out.push(0x1D,0x28,0x6B,0x03,0x00,0x31,0x43,Math.min(12,Math.max(3,Math.round((qrSize||118)/20))));
 out.push(0x1D,0x28,0x6B,0x03,0x00,0x31,0x45,0x31);
 var len=d.length+3;
 out.push(0x1D,0x28,0x6B,len&0xFF,(len>>8)&0xFF,0x31,0x50,0x30);
 d.forEach(function(b){out.push(b)});
 out.push(0x1D,0x28,0x6B,0x03,0x00,0x31,0x51,0x30,0x0A)}
function __fsc104935(__fsL104932){
__fsL104932.line=(__fsL104932.raw.replace(/[\x00-\x08\x0B-\x1F\x7F]/g,"").replace(/\s+$/,""));
__fsL104932._bcm=(__fsL104932.line.trim().match(/^条码[:：]\s*([A-Za-z0-9\-]{4,32})$/));
if(__fsL104932._bcm){
   __fsL104932._bc=(__fsL104932._bcm[1]);
   __fsL104932.__up.out.push(0x1B,0x61,0x01,0x1D,0x48,0x02,0x1D,0x77,0x02,0x1D,0x68,0x50);
   if(/^\d{12,13}$/.test(__fsL104932._bc)){
    __fsL104932._ean=(__fsL104932._bc.slice(0,12));
    __fsL104932.__up.out.push(0x1D,0x6B,0x43,12);
    for(__fsL104932._bi=(0);__fsL104932._bi<12;__fsL104932._bi++)__fsL104932.__up.out.push(__fsL104932._ean.charCodeAt(__fsL104932._bi));
   }else{
    __fsL104932._c128=("{B"+__fsL104932._bc);
    __fsL104932.__up.out.push(0x1D,0x6B,0x49,__fsL104932._c128.length);
    for(__fsL104932._bj=(0);__fsL104932._bj<__fsL104932._c128.length;__fsL104932._bj++)__fsL104932.__up.out.push(__fsL104932._c128.charCodeAt(__fsL104932._bj)&0x7F);
   }
   __fsL104932.__up.out.push(0x0A,0x1B,0x61,0x00);return {__r:1,v:undefined};}
__fsL104932.qr=(null);
if(__fsL104932.line.indexOf("DSCJ1|CALL|")===0)__fsL104932.qr=__fsL104932.line.trim();
  else{__fsL104932.um=(__fsL104932.line.match(/https?:\/\/\S+/));
   if(__fsL104932.um&&(__fsL104932.line.indexOf("扫码")>=0||__fsL104932.line.trim()===__fsL104932.um[0]))__fsL104932.qr=__fsL104932.um[0]}
if(__fsL104932.qr){
   __fsL104932.label=(__fsL104932.line.replace(/https?:\/\/\S+/,"").replace(/[:：]\s*$/,"").trim());
   if(__fsL104932.label&&__fsL104932.label.indexOf("DSCJ1")<0){
    __fsL104932.__up.out.push(0x1B,0x61,0x01);
    gbkBytes(__fsL104932.label).forEach(function(b){__fsL104932.__up.out.push(b)});__fsL104932.__up.out.push(0x0A)}
   __fsL104932.__up.out.push(0x1B,0x61,0x01);escposQr(__fsL104932.__up.out,__fsL104932.qr,__fsL104932.__up.tc.qrSize);
   __fsL104932.__up.out.push(0x1B,0x61,0x00);return {__r:1,v:undefined};}
if(/^-{6,}$/.test(__fsL104932.line.trim())){
   gbkBytes(new Array(__fsL104932.__up.cols+1).join("-")).forEach(function(b){__fsL104932.__up.out.push(b)});
   __fsL104932.__up.out.push(0x0A);return {__r:1,v:undefined};}
__fsL104932.fSize=(ticketLineFontSize(__fsL104932.line,__fsL104932.__up.tc));
__fsL104932.fMag=(__fsL104932.fSize>=28?0x22:__fsL104932.fSize>=20?0x11:__fsL104932.fSize>=16?0x01:0);
}
function __fsc104936(__fsL104932){
__fsL104932.isHead=(__fsL104932.idx===0&&__fsL104932.line.trim()&&__fsL104932.line.length<=18);
__fsL104932.isBold=(__fsL104932.__up.tc.boldAmount&&/^(实付金额|应收金额|实收|合计|原价合计|优惠后菜品金额|应付合计|取餐号|等位号码|找零|今日实收|现金差额)/.test(__fsL104932.line.trim()));
if(__fsL104932.__up.tc.align==="center")__fsL104932.__up.out.push(0x1B,0x61,0x01);
if(__fsL104932.isHead)__fsL104932.__up.out.push(0x1B,0x61,0x01,0x1B,0x45,0x01,0x1D,0x21,0x11);
  else if(__fsL104932.isBold)__fsL104932.__up.out.push(0x1B,0x45,0x01);
if(__fsL104932.fMag&&!__fsL104932.isHead)__fsL104932.__up.out.push(0x1D,0x21,__fsL104932.fMag);
wrapLine(__fsL104932.line,(__fsL104932.isHead||__fsL104932.fMag>=0x11)?Math.floor(__fsL104932.__up.cols/2):__fsL104932.__up.cols).forEach(function(seg){
   gbkBytes(seg).forEach(function(b){__fsL104932.__up.out.push(b)});__fsL104932.__up.out.push(0x0A)});
if(__fsL104932.fMag&&!__fsL104932.isHead)__fsL104932.__up.out.push(0x1D,0x21,0x00);
}
function __fsc104937(__fsL104932){
if(__fsL104932.isHead)__fsL104932.__up.out.push(0x1D,0x21,0x00,0x1B,0x45,0x00,0x1B,0x61,0x00);
  else if(__fsL104932.isBold)__fsL104932.__up.out.push(0x1B,0x45,0x00)
}
function __fsd104934(Lup,__this,__args,raw,idx){var __fsL104932={__up:Lup,__this:__this,__args:__args};__fsL104932.raw=raw;__fsL104932.idx=idx;var __hs=[__fsc104935,__fsc104936,__fsc104937];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104932);if(__o&&__o.__r)return __o.v}}
function __fsp104933(__fsL104932){return (function (raw,idx){return __fsd104934(__fsL104932,this,arguments,raw,idx)})}
function __fsc104938(__fsL104932){
__fsL104932.tc=(ensureTicketCfg(__fsL104932.job.ticketType||classifyTicket(__fsL104932.job.title,__fsL104932.job.kind)));
__fsL104932.paper=((__fsL104932.pr&&__fsL104932.pr.paper)||__fsL104932.tc.paper||ensureReceiptCfg().paper||"80");
__fsL104932.cols=(__fsL104932.paper==="58"?32:48);
__fsL104932.out=([0x1B,0x40,0x1C,0x26,0x1B,0x74,0x00]);
__fsL104932.ls=(Math.round(24*(__fsL104932.tc.lineHeight||1.6)/1.6));
__fsL104932.out.push(0x1B,0x33,Math.min(80,Math.max(16,__fsL104932.ls)));
__fsL104932.marginDots=(Math.round((__fsL104932.tc.marginMm||0)*8));
__fsL104932.out.push(0x1D,0x4C,__fsL104932.marginDots&0xFF,(__fsL104932.marginDots>>8)&0xFF);
if(__fsL104932.pr&&__fsL104932.pr.density)__fsL104932.out.push(0x1D,0x28,0x4B,0x02,0x00,0x31,0x44,
Math.min(8,Math.max(1,parseInt(__fsL104932.pr.density,10)||4)));
__fsL104932.lines=(String(__fsL104932.job.content||__fsL104932.job.title||"")
  .replace(/[\x00-\x08\x0B-\x1F\x7F]/g,"").split("\n"));
void((__fsL104932.lines).forEach(__fsp104933(__fsL104932)));
__fsL104932.feed=(Math.min(10,Math.max(0,__fsL104932.tc.feedLines==null?3:__fsL104932.tc.feedLines)));
}
function __fsc104939(__fsL104932){
for(__fsL104932.fi=(0);__fsL104932.fi<__fsL104932.feed;__fsL104932.fi++)__fsL104932.out.push(0x0A);
__fsL104932.beeps=(Math.min(5,Math.max(0,parseInt(__fsL104932.tc.beepTimes,10)||0)));
if(__fsL104932.pr&&__fsL104932.pr.beepTimes!=null&&__fsL104932.pr.beepTimes!=="")__fsL104932.beeps=Math.min(5,Math.max(0,parseInt(__fsL104932.pr.beepTimes,10)||0));
if(__fsL104932.beeps)__fsL104932.out.push(0x1B,0x42,__fsL104932.beeps,0x02);
__fsL104932.wantDrawer=(__fsL104932.job.drawer!=null?__fsL104932.job.drawer:__fsL104932.tc.drawer);
}
function __fsc104940(__fsL104932){
if(__fsL104932.pr&&__fsL104932.pr.drawer&&__fsL104932.wantDrawer&&(__fsL104932.job.kind==="前台"||/结账单/.test(__fsL104932.job.title||"")))
__fsL104932.out.push(0x1B,0x70,(__fsL104932.pr.drawerPin||0),0x19,0xFA);
__fsL104932.cutMode=((__fsL104932.pr&&__fsL104932.pr.cutMode)||__fsL104932.tc.cut||"full");
}
function __fsc104941(__fsL104932){
if(__fsL104932.cutMode!=="none"&&(!__fsL104932.pr||__fsL104932.pr.cut!==false))
__fsL104932.out.push(0x1D,0x56,__fsL104932.cutMode==="partial"?0x01:0x42,0x00);
__fsL104932.out.push(0x1B,0x32);
return {__r:1,v:(__fsL104932.out)};
}
function escposBytes(job,pr){var __fsL104932={__this:this,__args:arguments};__fsL104932.job=job;__fsL104932.pr=pr;var __hs=[__fsc104938,__fsc104939,__fsc104940,__fsc104941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104932);if(__o&&__o.__r)return __o.v}}
function bytesToB64(bytes){var s="";
 for(var i=0;i<bytes.length;i+=8192)
  s+=String.fromCharCode.apply(null,bytes.slice(i,i+8192));
 return btoa(s)}
function nativePrintFn(){
 if(window.PCPosNative&&typeof window.PCPosNative.printRaw==="function")
  return function(p){return window.PCPosNative.printRaw(p)};
 if(window.electronAPI&&typeof window.electronAPI.printRaw==="function")
  return function(p){return window.electronAPI.printRaw(p)};
 if(window.api&&typeof window.api.printRaw==="function")
  return function(p){return window.api.printRaw(p)};
 return null}
function printerChannel(pr){
 if(!pr)return "agent";
 if(pr.channel&&pr.channel!=="auto")return pr.channel;
 if(nativePrintFn())return "native";
 var iface=pr.interface||(pr.ip?"网口":"USB");
 if(iface==="USB")return "usb";
 if(iface==="蓝牙")return "bt";
 if(iface==="串口")return "serial";
 return "agent"}
var PRINT_CHANNELS=[["auto","自动识别"],["native","本地版直连"],
["usb","USB直连"],["bt","蓝牙"],["serial","串口"],
["agent","网口·打印助手"],["driver","Windows驱动"],["cloud","云打印"]];
function printerChannelLabel(pr){
 var ch=printerChannel(pr);
 var name=(PRINT_CHANNELS.filter(function(x){return x[0]===ch})[0]||[])[1]||ch;
 var bound=ch==="usb"?(pr.usbVendorId?"已绑定":"未绑定")
  :ch==="bt"?(pr.btName||(pr.btId?"已绑定":"未绑定"))
  :ch==="serial"?(pr.serialVendorId?"已绑定":"未绑定")
  :ch==="agent"?((pr.ip||"")+" "+ensurePrintCfg().agentUrl)
  :"";
 return name+(bound?" · "+bound:"")}
function __fsc104943(__fsL104942){
__fsL104942.fn=(nativePrintFn());
if(!__fsL104942.fn)return {__r:1,v:(Promise.reject(new Error(
  "本地版没有提供打印桥接 printRaw，换 USB直连/网口打印助手/Windows驱动通道")))};
__fsL104942.r=__fsL104942.r;
try{__fsL104942.r=__fsL104942.fn({title:__fsL104942.title,text:__fsL104942.text,dataBase64:bytesToB64(__fsL104942.bytes),
  printer:{name:__fsL104942.pr.name,ip:__fsL104942.pr.ip||"",port:__fsL104942.pr.port||9100,
   interface:__fsL104942.pr.interface||"",kind:__fsL104942.pr.kind||""}})}
 catch(e){return {__r:1,v:(Promise.reject(new Error("本地版打印失败："+(e.message||e))))};}
}
function __fsc104944(__fsL104942){
return {__r:1,v:(Promise.resolve(__fsL104942.r).then(function(v){
  if(v===false||(v&&v.ok===false))throw new Error("本地版打印失败："
   +((v&&(v.error||v.message))||"检查打印机开机和连接"));
  var label="本地版直连";
  if(v&&v.confirmed===false)label+="·已发送未确认";
  if(v&&v.drawerBlocked)label+="·钱箱未开(无权限)";
  return label}))};
}
function sendNative(pr,bytes,title,text){var __fsL104942={__this:this,__args:arguments};__fsL104942.pr=pr;__fsL104942.bytes=bytes;__fsL104942.title=title;__fsL104942.text=text;var __hs=[__fsc104943,__fsc104944];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104942);if(__o&&__o.__r)return __o.v}}
function usbFind(pr){
 if(_usbDevs[pr.id])return Promise.resolve(_usbDevs[pr.id]);
 if(!(navigator.usb&&navigator.usb.getDevices))
  return Promise.reject(new Error("此浏览器不支持 USB 直连，用 Chrome 或本地版打开"));
 return navigator.usb.getDevices().then(function(list){
  var dev=list.filter(function(d){
   return (!pr.usbVendorId||d.vendorId===pr.usbVendorId)
    &&(!pr.usbProductId||d.productId===pr.usbProductId)
    &&(!pr.serial||!d.serialNumber||d.serialNumber===pr.serial)})[0];
  if(!dev)throw new Error("USB 打印机未绑定或没插好：到打印页点这台「编辑 → 绑定USB打印机」选一次，以后自动连");
  _usbDevs[pr.id]=dev;return dev})}
function sendUsb(pr,bytes){
 return usbFind(pr).then(function(dev){
  var chain=dev.opened?Promise.resolve():dev.open();
  return chain.then(function(){
   if(dev.configuration===null)return dev.selectConfiguration(1);
  }).then(function(){
   var iface=null,alt=null,ep=null;
   dev.configuration.interfaces.forEach(function(it){
    it.alternates.forEach(function(al){
     al.endpoints.forEach(function(e){
      if(e.direction==="out"&&e.type==="bulk"&&!ep){iface=it;alt=al;ep=e}})})});
   if(!ep)throw new Error("这台 USB 设备没有打印输出口，确认绑定的是热敏打印机");
   var claim=iface.claimed?Promise.resolve()
    :dev.claimInterface(iface.interfaceNumber);
   return claim.then(function(){
    if(alt.alternateSetting)
     return dev.selectAlternateInterface(iface.interfaceNumber,alt.alternateSetting);
   }).then(function(){
    var u8=new Uint8Array(bytes),off=0;
    function next(){if(off>=u8.length)return Promise.resolve();
     var part=u8.slice(off,off+16384);off+=part.length;
     return dev.transferOut(ep.endpointNumber,part).then(function(r){
      if(r.status!=="ok")throw new Error("USB 发送状态 "+r.status);
      return next()})}
    return next()})});
 }).then(function(){return "USB直连"})
 .catch(function(e){delete _usbDevs[pr.id];
  throw new Error(e.message&&/未绑定|不支持|输出口/.test(e.message)
   ?e.message:"USB 打印失败："+(e.message||e)+"（检查开机、USB线、纸）")})}
var BT_SERVICES=[0x18F0,0xFF00,0xFFE0,0x180A];
function btFind(pr){
 if(_btDevs[pr.id])return Promise.resolve(_btDevs[pr.id]);
 if(!(navigator.bluetooth&&navigator.bluetooth.getDevices))
  return Promise.reject(new Error("蓝牙打印机未绑定：到打印页点这台「编辑 → 绑定蓝牙打印机」选一次"));
 return navigator.bluetooth.getDevices().then(function(list){
  var dev=list.filter(function(d){return pr.btId&&d.id===pr.btId})[0]
   ||list.filter(function(d){return pr.btName&&d.name===pr.btName})[0];
  if(!dev)throw new Error("蓝牙打印机未绑定或不在附近：到打印页点这台「编辑 → 绑定蓝牙打印机」重新选");
  _btDevs[pr.id]=dev;return dev})}
function sendBt(pr,bytes){
 return btFind(pr).then(function(dev){
  return dev.gatt.connect().then(function(server){
   var idx=0;
   function trySvc(){
    if(idx>=BT_SERVICES.length)
     throw new Error("这台蓝牙设备没有打印服务，确认是蓝牙热敏打印机");
    return server.getPrimaryService(BT_SERVICES[idx++])
     .then(function(svc){return svc.getCharacteristics()})
     .then(function(chars){
      var ch=chars.filter(function(c){
       return c.properties&&(c.properties.write
        ||c.properties.writeWithoutResponse)})[0];
      if(!ch)return trySvc();
      var u8=new Uint8Array(bytes),off=0;
      function next(){if(off>=u8.length)return Promise.resolve();
       var part=u8.slice(off,off+100);off+=part.length;
       var w=ch.properties.write&&ch.writeValueWithResponse
        ?ch.writeValueWithResponse(part):ch.writeValue(part);
       return w.then(function(){
        return new Promise(function(r){setTimeout(r,12)}).then(next)})}
      return next()})
     .catch(function(e){
      if(e.message&&/没有打印服务/.test(e.message))throw e;
      return trySvc()})}
   return trySvc()});
 }).then(function(){return "蓝牙"})
 .catch(function(e){throw new Error(e.message&&/未绑定|没有打印服务/.test(e.message)
  ?e.message:"蓝牙打印失败："+(e.message||e)+"（检查开机、蓝牙、距离）")})}
function serialFind(pr){
 if(_serialPorts[pr.id])return Promise.resolve(_serialPorts[pr.id]);
 if(!(navigator.serial&&navigator.serial.getPorts))
  return Promise.reject(new Error("此浏览器不支持串口打印，用 Chrome 或本地版打开"));
 return navigator.serial.getPorts().then(function(list){
  var port=list.filter(function(p){var info=p.getInfo?p.getInfo():{};
   return (!pr.serialVendorId||info.usbVendorId===pr.serialVendorId)
    &&(!pr.serialProductId||info.usbProductId===pr.serialProductId)})[0];
  if(!port)throw new Error("串口打印机未绑定：到打印页点这台「编辑 → 绑定串口打印机」选一次");
  _serialPorts[pr.id]=port;return port})}
function sendSerial(pr,bytes){
 return serialFind(pr).then(function(port){
  var open=_serialOpen[pr.id]?Promise.resolve()
   :port.open({baudRate:pr.baud||9600}).then(function(){_serialOpen[pr.id]=true});
  return open.then(function(){
   var writer=port.writable.getWriter();
   return writer.write(new Uint8Array(bytes)).then(function(){
    writer.releaseLock()})});
 }).then(function(){return "串口"})
 .catch(function(e){delete _serialOpen[pr.id];
  throw new Error(e.message&&/未绑定|不支持/.test(e.message)
   ?e.message:"串口打印失败："+(e.message||e)+"（检查串口线和波特率）")})}
function __fsc104946(__fsL104945){
__fsL104945.cfg=(ensurePrintCfg());
__fsL104945.url=(String(__fsL104945.cfg.agentUrl||"").replace(/\/+$/,""));
if(!__fsL104945.url)return {__r:1,v:(Promise.reject(new Error(
  "没填打印助手地址：到打印页「真打印通道」填本机打印助手地址")))};
if(!__fsL104945.pr.ip)return {__r:1,v:(Promise.reject(new Error(
  "这台打印机没填 IP，网口打印要先填打印机 IP")))};
__fsL104945.ctrl=(window.AbortController?new AbortController():null);
__fsL104945.timer=(setTimeout(function(){if(__fsL104945.ctrl)__fsL104945.ctrl.abort()},4000));
__fsL104945.headers=({"Content-Type":"application/json"});
if(__fsL104945.cfg.agentToken)__fsL104945.headers["X-Print-Token"]=__fsL104945.cfg.agentToken;
}
function __fsc104947(__fsL104945){
return {__r:1,v:(fetch(__fsL104945.url+"/print",{method:"POST",headers:__fsL104945.headers,
  signal:__fsL104945.ctrl?__fsL104945.ctrl.signal:undefined,
  body:JSON.stringify({ip:__fsL104945.pr.ip,port:__fsL104945.pr.port||9100,title:__fsL104945.title,
   printerName:__fsL104945.pr.name,dataBase64:bytesToB64(__fsL104945.bytes),text:__fsL104945.text})})
 .then(function(r){clearTimeout(__fsL104945.timer);
  return r.text().then(function(t){var d={};
   try{d=t?JSON.parse(t):{}}catch(e){}
   if(!r.ok||d.ok===false)
    throw new Error("打印助手返回失败："+(d.error||d.message||("HTTP "+r.status))
     +"（检查打印机 "+__fsL104945.pr.ip+":"+(__fsL104945.pr.port||9100)+" 开机、网线、纸）");
   var label="网口·打印助手";
   if(d.confirmed===false)label+="·已发送未确认";
   if(d.drawerBlocked)label+="·钱箱未开(无权限)";
   return label})})
 .catch(function(e){clearTimeout(__fsL104945.timer);
  if(e.message&&/打印助手返回失败/.test(e.message))throw e;
  /* 超时/断连时助手可能已出单: 标 ambiguous 禁自动重试防重复出单 */
  var err=new Error("打印助手没回结果，可能已出单，先看打印机有没有这张单，"
   +"没有再手动补打（检查打印机后补打）");
  err.ambiguous=true;throw err}))};
}
function sendAgent(pr,bytes,title,text){var __fsL104945={__this:this,__args:arguments};__fsL104945.pr=pr;__fsL104945.bytes=bytes;__fsL104945.title=title;__fsL104945.text=text;var __hs=[__fsc104946,__fsc104947];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104945);if(__o&&__o.__r)return __o.v}}
function sendDriver(pr,bytes,title,text){
 if(window.electronAPI&&typeof window.electronAPI.printDriver==="function"){
  return window.electronAPI.printDriver({title:title,text:text,
   printer:{name:pr.name,paper:pr.paper||"80"}}).then(function(v){
   if(v&&v.ok===false)throw new Error("Windows驱动打印失败："+(v.error||"检查打印机和驱动"));
   return "Windows驱动"+(v&&v.confirmed===false?"·已发送未确认":"")})}
 return new Promise(function(resolve,reject){
  var paper=(pr&&pr.paper)||ensureReceiptCfg().paper||"80";
  var ifr=document.createElement("iframe");
  ifr.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  var body=String(text||title||"").split("\n").filter(function(l){
   return l.indexOf("DSCJ1|CALL|")!==0}).join("\n");
  ifr.srcdoc="<!doctype html><html><head><meta charset=utf-8><style>"
   +"@page{size:"+(paper==="58"?"58mm":"80mm")+" auto;margin:0}"
   +"body{margin:0;padding:2mm;font-family:monospace;font-size:12px;"
   +"line-height:1.5;white-space:pre-wrap;word-break:break-all}"
   +"</style></head><body>"+esc(body)+"<script>/*ios-pwa-guide*/(function(){try{var ua=navigator.userAgent;if(!/iphone|ipad/i.test(ua))return;if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)return;if(localStorage.getItem('iosPwaGuideOff')==='1')return;var d=document.createElement('div');d.id='iosPwaGuide';d.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99999;background:#141519;color:#f5efe6;border:1px solid #c9a86a;border-radius:14px;padding:12px 44px 12px 14px;font-size:14px;line-height:1.5;box-shadow:0 10px 30px rgba(0,0,0,.35)';d.innerHTML='点 Safari 分享按钮，再点「添加到主屏幕」，即可全屏使用。<button aria-label=\"关闭\" style=\"position:absolute;right:8px;top:8px;width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:#e8cf93;font-size:18px\">×</button>';d.querySelector('button').onclick=function(){localStorage.setItem('iosPwaGuideOff','1');d.remove()};document.body.appendChild(d)}catch(e){}})();<\/script></body></html>";
  ifr.onload=function(){
   try{ifr.contentWindow.focus();ifr.contentWindow.print();
    resolve("Windows驱动·已发送未确认")}
   catch(e){reject(new Error("Windows 打印窗口没打开，用本地版或 Chrome 打开再试"))}
   setTimeout(function(){ifr.remove()},60000)};
  document.body.appendChild(ifr)})}
function sendCloudPrint(pr,bytes,title,text){
var cfg=ensurePrintSettings(),url=(cfg.cloudPrintUrl||"").trim();
if(!url)return Promise.reject(new Error(
"云打印接口还没填：到打印页「打印设置」填云打印接口地址和这台的云设备号"));
if(!pr.cloudId)return Promise.reject(new Error(
"这台打印机没填云设备号：点「编辑」填云打印设备号"));
var headers={"Content-Type":"application/json"};
if(cfg.cloudPrintToken)headers["X-Print-Token"]=cfg.cloudPrintToken;
var ctrl=window.AbortController?new AbortController():null;
var timer=setTimeout(function(){if(ctrl)ctrl.abort()},8000);
return fetch(url,{method:"POST",headers:headers,signal:ctrl?ctrl.signal:undefined,
body:JSON.stringify({deviceId:pr.cloudId,title:title,text:text,
dataBase64:bytesToB64(bytes),printerName:pr.name})})
.then(function(r){return r.text().then(function(t){
var d={};try{d=t?JSON.parse(t):{}}catch(e){}
if(!r.ok||d.ok===false)throw new Error("云打印返回失败："
+(d.error||d.message||("HTTP "+r.status)));
return "云打印"})})
.then(function(v){clearTimeout(timer);return v})
.catch(function(e){clearTimeout(timer);
if(e.message&&/云打印返回失败/.test(e.message))throw e;
var err=new Error("云打印没回结果，可能已出单，先看打印机有没有这张单，没有再手动补打");
err.ambiguous=true;throw err})}
function sendToPrinter(pr,bytes,title,text){
 var ch=printerChannel(pr);
 if(ch==="native")return sendNative(pr,bytes,title,text);
 if(ch==="usb")return sendUsb(pr,bytes);
 if(ch==="bt")return sendBt(pr,bytes);
 if(ch==="serial")return sendSerial(pr,bytes);
 if(ch==="driver")return sendDriver(pr,bytes,title,text);
if(ch==="cloud")return sendCloudPrint(pr,bytes,title,text);
 return sendAgent(pr,bytes,title,text)}
function __fsc104949(__fsL104948){
__fsL104948.opts=__fsL104948.opts||{};
__fsL104948.title=retailText(__fsL104948.title);
__fsL104948.content=retailText(__fsL104948.content||"");
__fsL104948.type=(__fsL104948.opts.ticketType||classifyTicket(__fsL104948.title,__fsL104948.kind));
__fsL104948.tc=(ensureTicketCfg(__fsL104948.type));__fsL104948.ps=(ensurePrintSettings());
if(__fsL104948.opts.auto&&(!__fsL104948.tc.enabled||!__fsL104948.tc.autoPrint)){
return {__r:1,v:({skipped:true,printerName:"未打印（"+ticketLabel(__fsL104948.type)+"自动打印已关）",
title:__fsL104948.title,ticketType:__fsL104948.type})};}
__fsL104948.useKind=(__fsL104948.tc.printerKind&&__fsL104948.tc.printerKind!=="跟随"&&!__fsL104948.opts.keepKind
?__fsL104948.tc.printerKind:(__fsL104948.kind||"前台"));
}
function __fsc104950(__fsL104948){
__fsL104948.pr=(__fsL104948.opts.printerId
?(S.printers.filter(function(x){return x.id===__fsL104948.opts.printerId})[0]
  ||printerFor(__fsL104948.useKind,__fsL104948.area,__fsL104948.opts))
:(__fsL104948.tc.printerId?S.printers.filter(function(x){
  return x.id===__fsL104948.tc.printerId&&(!__fsL104948.area||!(x.areas||[]).length||(x.areas||[]).indexOf(__fsL104948.area)>=0)})[0]:null)
||printerFor(__fsL104948.useKind,__fsL104948.area,__fsL104948.opts));
__fsL104948.copies=(Math.min(9,Math.max(1,parseInt(
__fsL104948.opts.copies!=null?__fsL104948.opts.copies:__fsL104948.tc.copies,10)||1)));
__fsL104948.finalContent=(applyTicketText(__fsL104948.title,__fsL104948.content,__fsL104948.type,__fsL104948.opts));
__fsL104948.first=(null);
}
function __fsc104951(__fsL104948){
for(__fsL104948.ci=(0);__fsL104948.ci<__fsL104948.copies;__fsL104948.ci++){
__fsL104948.job=({id:uid("pj"),title:__fsL104948.title+(__fsL104948.copies>1?"（第"+(__fsL104948.ci+1)+"/"+__fsL104948.copies+"份）":""),
content:__fsL104948.finalContent,kind:__fsL104948.useKind,area:__fsL104948.area||"",
ticketType:__fsL104948.type,cat:__fsL104948.opts.cat||"",drawer:__fsL104948.opts.drawer,copies:__fsL104948.copies,copyIndex:__fsL104948.ci+1,
printerId:__fsL104948.pr?__fsL104948.pr.id:"",printerName:__fsL104948.pr?((__fsL104948.pr.code?__fsL104948.pr.code+" ":"")+__fsL104948.pr.name):"无打印机",
status:"queued",retries:0,createdAt:nowT(),lastError:"",nextRetry:0,
forceAlert:__fsL104948.opts.forceAlert,reprint:!!__fsL104948.opts.reprint});
S.printQueue.unshift(__fsL104948.job);printRecordOf(__fsL104948.job);
if(!__fsL104948.first)__fsL104948.first=__fsL104948.job;
(function(j){
var delay=((__fsL104948.ps.printDelaySec||0)+(__fsL104948.tc.delaySec||0))*1000;
if(delay>0)setTimeout(function(){processPrintJob(j,true)},delay);
else processPrintJob(j,true)})(__fsL104948.job)}
save();
return {__r:1,v:(__fsL104948.first)};
}
function enqueuePrint(title,content,kind,area,opts){var __fsL104948={__this:this,__args:arguments};__fsL104948.title=title;__fsL104948.content=content;__fsL104948.kind=kind;__fsL104948.area=area;__fsL104948.opts=opts;var __hs=[__fsc104949,__fsc104950,__fsc104951];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104948);if(__o&&__o.__r)return __o.v}}
function printJobFail(job,pr,msg,alertUser,ambiguous){
 job.status="failed";job.retries++;job.lastError=msg;
 if(ambiguous)job.noAutoRetry=true;
 /* 补打队列封顶：离线一周失败单无限堆积会撑爆存档，只留最近200个待补打 */
 if(S.printQueue.length>220){var _keep=0;
  S.printQueue=S.printQueue.filter(function(j){
   if(j.status==="done")return false;
   return ++_keep<=200})}
 job.nextRetry=Date.now()+(ensurePrintSettings().retrySec||30)*1000;
 var frec=printRecordOf(job);
 frec.status="失败待补打";frec.retries=job.retries;frec.lastError=msg;
 frec.printerName=job.printerName;frec.updatedAt=printRecTime();
 S.printFaults.unshift({id:uid("pf"),t:new Date().toLocaleString("zh-CN",{hour12:false}),
  printer:job.printerName,type:msg,jobId:job.id,title:job.title,resolved:false});
 S.printFaults=S.printFaults.slice(0,100);
 log("打印故障",job.title+" · "+job.printerName+" · "+msg);
 if(ensurePrintSettings().faultVoice)
announce("print","打印故障，"+job.printerName+"，单据已保留在补打队列，请检查打印机");
 save();renderNav();
 var key=pr?pr.id:job.printerName;
 if(alertUser&&ensurePrintSettings().faultModal&&(job.forceAlert||!_printFaultShown[key])){
  _printFaultShown[key]=true;printFaultModal(job)}
 else if(job.retries>=(ensurePrintSettings().maxRetries||5))
toast("打印仍失败："+job.title+"，已停止自动重试，到打印页补打");
 else toast("打印失败已进补打队列："+job.title+"（"+msg+"）");
 if(view==="printers")render();
 return false}
var _printChains={};
