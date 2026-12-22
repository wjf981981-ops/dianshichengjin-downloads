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
function addDiscoveredPrinter(dev){
 /* dev:{name,model,ip,port,interface,serial,kind} 已在列表返回 existing，新发现自动加入 */
 var ex=S.printers.filter(function(pr){
  return (dev.ip&&pr.ip===dev.ip)||(dev.serial&&pr.serial&&pr.serial===dev.serial)
   ||(dev.btId&&pr.btId===dev.btId)})[0];
 if(ex){["channel","usbVendorId","usbProductId","btId","btName"].forEach(function(k){
   if(dev[k]!==undefined)ex[k]=dev[k]});
  if(dev.interface)ex.interface=dev.interface;
  ensurePrinterMeta(ex);return{printer:ex,added:false}}
 var pr={id:uid("pr"),name:dev.name||("新打印机 "+(dev.ip||dev.interface||"")),
  kind:dev.kind||"前台",ip:dev.ip||"",port:dev.port||9100,on:true,areas:[],
  interface:dev.interface||(dev.ip?"网口":"USB"),model:dev.model||"",
  serial:dev.serial||"",brand:"",driver:"",fault:"正常",discoveredAt:printRecTime(),
  channel:dev.channel||"auto",usbVendorId:dev.usbVendorId||0,
  usbProductId:dev.usbProductId||0,btId:dev.btId||"",btName:dev.btName||""};
 ensurePrinterMeta(pr);
 S.printers.push(pr);autoAssignPrinters(true);
 log("搜索打印机自动加入",pr.name+" · "+printerMetaText(pr));
 return{printer:pr,added:true}}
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
function fillReportsMembers(){
 if(S.demoFillV1||S._demoClearedV1||S.afterFullReset||S.formalBiz)return;
 S.demoFillV1=true;
 if(!S.dishes.length||!S.tables.length)return;
 var seedN=20261217;
 function rnd(){seedN=(seedN*1103515245+12345)%2147483648;return seedN/2147483648}
 function pick(a){return a[Math.floor(rnd()*a.length)]}
 function ri(a,b){return a+Math.floor(rnd()*(b-a+1))}
 /* 会员补到 12 位：等级/余额/积分/生日/来源/券齐全 */
 var extraMembers=[
  ["王小明","137****2211","钻石",1280,5620,9860,"12-19","扫码自助"],
  ["刘女士","136****3344","金卡",760,2140,5210,"12-22","手动添加"],
  ["陈先生","135****5566","金卡",430,1680,3980,"01-05","扫码自助"],
  ["赵小红","138****7788","银卡",260,860,2130,"12-25","美团引流"],
  ["周先生","139****9900","银卡",150,620,1640,"02-14","手动添加"],
  ["吴女士","137****1122","银卡",320,540,1320,"12-18","扫码自助"],
  ["郑先生","136****4433","普通",80,210,640,"03-08","扫码自助"],
  ["孙女士","135****6655","普通",120,180,520,"12-20","抖音引流"],
  ["钱先生","138****8877","普通",0,96,310,"04-01","手动添加"],
  ["冯女士","139****0099","普通",200,340,890,"12-21","扫码自助"]];
 extraMembers.forEach(function(x,i){
  if(S.members.some(function(m){return m.phone===x[1]}))return;
  S.members.push({id:uid("m"),name:x[0],phone:x[1],level:x[2],balance:x[3],
   giftBalance:Math.round(x[3]*0.15),points:x[4],totalSpent:x[5],
   cardNo:String(100000+i+3),cardStatus:"正常",
   birthday:x[6],source:x[7],joinedAt:daysAgo(ri(20,180)),
   lastVisit:daysAgo(ri(0,9)),coupon:null,
   coupons:i%3===0?[{id:uid("mc"),name:"满100减15",amount:15,threshold:100,
    used:false,issuedAt:daysAgo(ri(1,10)),source:"老会员回头券"}]:[]})});
 /* 近14天账单：报表趋势/支付/时段/桌台/菜品/分类/会员排行全有数据 */
 if(S.bills.length<20){
  var methods=["微信","微信","微信","支付宝","支付宝","现金","刷卡","团购验券","微信扫码","签单"];
  var menu=S.dishes.filter(function(d){return !d.weighed&&!d.combo});
  var newBills=[];
  for(var d=13;d>=0;d--){
   var date=d===0?today():daysAgo(d);
   var n=d===0?ri(9,13):ri(10,17);
   for(var k=0;k<n;k++){
    var dinner=rnd()<0.62;
    var _th=dinner?ri(17,21):ri(10,13);
    if(d===0){var _nowH=new Date().getHours();
     if(_th>_nowH)_th=Math.max(8,_nowH-1)}
    var time=_th+":"+String(ri(0,59)).padStart(2,"0");
    var table=pick(S.tables);
    var itemN=ri(2,5),items=[],usedDish={};
    for(var j=0;j<itemN;j++){
     var dish=pick(menu);
     if(usedDish[dish.id])continue;usedDish[dish.id]=1;
     items.push({key:uid("i"),dishId:dish.id,name:dish.name,price:dish.price,
      qty:dish.name==="米饭"?ri(2,4):ri(1,2),note:"",status:"sent"})}
    if(!items.length)continue;
    var sub=items.reduce(function(a,i){return a+i.price*i.qty},0);
    var disc=rnd()<0.18?pick([88,90,95]):100;
    var coupon=rnd()<0.12?15:0;
    var promoOff=rnd()<0.1?Math.round(sub*0.12):0;
    var paid=Math.max(1,Math.round((sub*disc/100-coupon-promoOff)*100)/100);
    var mem=rnd()<0.45?pick(S.members):null;
    var method=pick(methods);
    newBills.push({id:"B"+(S.seq.bill++),date:date,time:time,
     label:table.name,ctx:"table",items:items,subtotal:sub,discount:disc,
     coupon:coupon,promoName:promoOff?"工作日午市8.8折":"",promoOff:promoOff,
     deposit:0,balUsed:0,paid:paid,method:method,
     sign:method==="签单"?"川香餐饮集团":"",voided:false,
     cashier:pick(["罗夏","小王","小李"]),
     memberPhone:mem?mem.phone:"",memberName:mem?mem.name:""});
    if(mem){mem.totalSpent=(mem.totalSpent||0)+paid;
     mem.points=(mem.points||0)+Math.floor(paid);
     if(d<3)mem.lastVisit=date}}}
  newBills.sort(function(a,b){return (b.date+b.time)<(a.date+a.time)?-1:1});
  S.bills=newBills.concat(S.bills);
  /* 会员流水：消费积分 + 储值充值 + 发券 */
  if(!S.memberLedger.length){
   newBills.filter(function(b){return b.memberName}).slice(0,36).forEach(function(b){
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
   S.memberLedger.sort(function(a,b){return a.time<b.time?1:-1})}}
 /* 预订补齐：已到店/取消/未来待到店，预订报表和客情都有数 */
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
    banquet:x[6],status:x[7],source:"电话",sales:pick(["小王","小李","小张"]),
    deposit:x[6]==="散客"?0:500,depositStatus:x[6]==="散客"?"未收":"已收",
    estAmount:x[4]*120,note:"",preOrder:"",preAmount:0,preItems:[]})})}
 /* 库存补齐 + 损耗 */
 [["花椒",6,"斤",3,0.5],["生姜",9,"斤",4,0.3],["大葱",14,"斤",6,0.8],
  ["食用油",22,"升",8,0],["鸡蛋",60,"个",20,2],["青椒",11,"斤",5,0.6],
  ["土豆",25,"斤",10,0],["酸菜",8,"斤",4,0.2]].forEach(function(x){
  if(S.inventory.some(function(i){return i.name===x[0]}))return;
  S.inventory.push({id:uid("s"),name:x[0],qty:x[1],unit:x[2],warn:x[3],loss:x[4]})});
 /* 挂单/排队/叫号各有数 */
 if(!S.holds.length)S.holds.push(
  {id:uid("h"),label:"A6 挂单",time:nowT(),tableId:"",deposit:0,memberId:"",
   items:[{key:uid("i"),dishId:menu0(),name:"回锅肉",price:42,qty:1,note:"",status:"sent"},
    {key:uid("i"),dishId:"",name:"米饭",price:3,qty:2,note:"",status:"sent"}]},
  {id:uid("h"),label:"快餐挂单 1",time:nowT(),fast:true,
   items:[{key:uid("i"),dishId:"",name:"担担面",price:16,qty:2,note:"",status:"sent"}]});
 function menu0(){var d=S.dishes.filter(function(x){return x.name==="回锅肉"})[0];
  return d?d.id:""}
 if(!Array.isArray(S.waitCall))S.waitCall=[];
 if(!S.waitCall.length){
  S.waitCall.push({id:uid("wc"),num:S.seq.waitCall++,name:"郑先生",phone:"136****4433",
   people:4,time:"",status:"waiting",createdAt:nowT(),alerted:false},
   {id:uid("wc"),num:S.seq.waitCall++,name:"孙女士",phone:"135****6655",
    people:2,time:"",status:"waiting",createdAt:nowT(),alerted:false})}
 if(!S.queue.length)S.queue.push(
  {num:S.seq.queue++,label:"取餐",time:nowT(),status:"waiting",billId:""},
  {num:S.seq.queue++,label:"取餐",time:nowT(),status:"called",billId:""});
 if(!S.logs.length){
  S.logs=[{t:today()+" 11:20",act:"开台",detail:"A1 3人"},
   {t:today()+" 11:42",act:"结账",detail:"A2 微信支付"},
   {t:today()+" 12:05",act:"会员消费",detail:"张先生 积分+128"},
   {t:today()+" 12:18",act:"预订",detail:"赵女士 19:00 A3 4人"},
   {t:today()+" 12:30",act:"打印成功",detail:"后厨单 · 后厨热菜打印机"}]}
}
/* ---------- 打印队列：故障弹窗+语音、自动重试补打、防丢单 ---------- */
/* 绑定桌台区域：pr.areas 为空=全部区域；该区域绑了打印机优先打绑定的，
   没绑则打全部区域的，再没有才打同类任意一台，不丢单 */
function printerFor(kind,area,opts){
opts=opts||{};
var ps=ensurePrintSettings();
var pool=S.printers.filter(function(pr){
return!kind||printerCat(pr.kind).cat===kind||pr.kind===kind});
if(opts.cat){
var byCat=pool.filter(function(pr){
return (pr.cats||[]).indexOf(opts.cat)>=0});
if(byCat.length)pool=byCat}
if(area){
var bound=pool.filter(function(pr){return (pr.areas||[]).indexOf(area)>=0});
var open=pool.filter(function(pr){return!(pr.areas||[]).length});
if(bound.length)pool=bound;else if(open.length)pool=open;else return null}
var defId=kind==="厨房"?ps.defaultKitchen:ps.defaultFront;
var defPr=pool.filter(function(pr){return pr.id===defId||pr.isDefault})[0];
if(defPr&&defPr.on&&defPr.fault==="正常")return defPr;
var ok=pool.filter(function(pr){return pr.on&&pr.fault==="正常"})[0];
if(ok)return ok;
if(ps.failover){
var bakId=kind==="厨房"?ps.backupKitchen:ps.backupFront;
var bak=S.printers.filter(function(pr){
return (pr.id===bakId||pr.isBackup)&&pr.on&&pr.fault==="正常"
&&(!area||!(pr.areas||[]).length||(pr.areas||[]).indexOf(area)>=0)
&&(!opts.cat||!(pr.cats||[]).length||(pr.cats||[]).indexOf(opts.cat)>=0)})[0];
if(bak)return bak}
return pool[0]||(area?null:S.printers[0])}
/* 打印记录：每一单都记（成功/失败待补打/已补打成功/已取消），可查看内容、重打、导出；
   旧的补打队列和故障记录自动回填进来，不丢历史 */
function printRecTime(){return new Date().toLocaleString("zh-CN",{hour12:false})}
