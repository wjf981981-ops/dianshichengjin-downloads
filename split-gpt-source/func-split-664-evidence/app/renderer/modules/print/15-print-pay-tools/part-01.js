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
function ensurePrintRecords(){
 if(!Array.isArray(S.printRecords))S.printRecords=[];
 if(S.printRecords.length)return S.printRecords;
 var seen={};
 (S.printQueue||[]).forEach(function(j){
  seen[j.id]=1;
  S.printRecords.push({id:uid("pr"),jobId:j.id,title:j.title||"打印单据",
   content:j.content||"",kind:j.kind||"",area:j.area||"",
   cat:j.cat||"",ticketType:j.ticketType||"",copies:j.copies||1,
   drawer:j.drawer,printerId:j.printerId||"",printerName:j.printerName||"",
   status:j.status==="done"?"成功":"失败待补打",
   retries:j.retries||0,lastError:j.lastError||"",
   createdAt:j.createdAt||"",doneAt:j.doneAt||""})});
 (S.printFaults||[]).forEach(function(f){
  if(f.jobId&&seen[f.jobId])return;
  if(f.jobId)seen[f.jobId]=1;
  S.printRecords.push({id:uid("pr"),jobId:f.jobId||"",title:f.title||"打印单据",
   content:"",kind:"",area:"",printerId:"",printerName:f.printer||"",
   status:f.resolved?"已补打成功":"失败待补打",
   retries:0,lastError:f.type||"",createdAt:f.t||"",doneAt:""})});
 return S.printRecords}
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
function escposBytes(job,pr){
var tc=ensureTicketCfg(job.ticketType||classifyTicket(job.title,job.kind));
var paper=(pr&&pr.paper)||tc.paper||ensureReceiptCfg().paper||"80";
var cols=paper==="58"?32:48;
var out=[0x1B,0x40,0x1C,0x26,0x1B,0x74,0x00];
/* 行距 / 左边距 / 浓度（部分机型支持，不支持的自动忽略） */
var ls=Math.round(24*(tc.lineHeight||1.6)/1.6);
out.push(0x1B,0x33,Math.min(80,Math.max(16,ls)));
var marginDots=Math.round((tc.marginMm||0)*8);
out.push(0x1D,0x4C,marginDots&0xFF,(marginDots>>8)&0xFF);
if(pr&&pr.density)out.push(0x1D,0x28,0x4B,0x02,0x00,0x31,0x44,
Math.min(8,Math.max(1,parseInt(pr.density,10)||4)));
 /* T469 内容控制符过滤: ESC/GS/DLE等指令字节一律剥掉, 防内容注入打印机指令(开钱箱/切纸) */
 var lines=String(job.content||job.title||"")
  .replace(/[\x00-\x08\x0B-\x1F\x7F]/g,"").split("\n");
 lines.forEach(function(raw,idx){
  var line=raw.replace(/[\x00-\x08\x0B-\x1F\x7F]/g,"").replace(/\s+$/,"");
  /* T472: 条码行发真 ESC/POS 条码指令(GS k), 不是只有文字: 12/13位数字走EAN-13,
     其余走CODE128({B); GS H=2条码下印号码, GS w模块宽2, GS h高80 */
  var _bcm=line.trim().match(/^条码[:：]\s*([A-Za-z0-9\-]{4,32})$/);
  if(_bcm){
   var _bc=_bcm[1];
   out.push(0x1B,0x61,0x01,0x1D,0x48,0x02,0x1D,0x77,0x02,0x1D,0x68,0x50);
   if(/^\d{12,13}$/.test(_bc)){
    var _ean=_bc.slice(0,12);
    out.push(0x1D,0x6B,0x43,12);
    for(var _bi=0;_bi<12;_bi++)out.push(_ean.charCodeAt(_bi));
   }else{
    var _c128="{B"+_bc;
    out.push(0x1D,0x6B,0x49,_c128.length);
    for(var _bj=0;_bj<_c128.length;_bj++)out.push(_c128.charCodeAt(_bj)&0x7F);
   }
   out.push(0x0A,0x1B,0x61,0x00);return}
  var qr=null;
  if(line.indexOf("DSCJ1|CALL|")===0)qr=line.trim();
  else{var um=line.match(/https?:\/\/\S+/);
   if(um&&(line.indexOf("扫码")>=0||line.trim()===um[0]))qr=um[0]}
  if(qr){
   var label=line.replace(/https?:\/\/\S+/,"").replace(/[:：]\s*$/,"").trim();
   if(label&&label.indexOf("DSCJ1")<0){
    out.push(0x1B,0x61,0x01);
    gbkBytes(label).forEach(function(b){out.push(b)});out.push(0x0A)}
   out.push(0x1B,0x61,0x01);escposQr(out,qr,tc.qrSize);
   out.push(0x1B,0x61,0x00);return}
  if(/^-{6,}$/.test(line.trim())){
   gbkBytes(new Array(cols+1).join("-")).forEach(function(b){out.push(b)});
   out.push(0x0A);return}
  var fSize=ticketLineFontSize(line,tc);
  var fMag=fSize>=28?0x22:fSize>=20?0x11:fSize>=16?0x01:0;
  var isHead=idx===0&&line.trim()&&line.length<=18;
var isBold=tc.boldAmount&&/^(实付金额|应收金额|实收|合计|原价合计|优惠后菜品金额|应付合计|取餐号|等位号码|找零|今日实收|现金差额)/.test(line.trim());
if(tc.align==="center")out.push(0x1B,0x61,0x01);
  if(isHead)out.push(0x1B,0x61,0x01,0x1B,0x45,0x01,0x1D,0x21,0x11);
  else if(isBold)out.push(0x1B,0x45,0x01);
  if(fMag&&!isHead)out.push(0x1D,0x21,fMag);
  wrapLine(line,(isHead||fMag>=0x11)?Math.floor(cols/2):cols).forEach(function(seg){
   gbkBytes(seg).forEach(function(b){out.push(b)});out.push(0x0A)});
  if(fMag&&!isHead)out.push(0x1D,0x21,0x00);
  if(isHead)out.push(0x1D,0x21,0x00,0x1B,0x45,0x00,0x1B,0x61,0x00);
  else if(isBold)out.push(0x1B,0x45,0x00)});
 var feed=Math.min(10,Math.max(0,tc.feedLines==null?3:tc.feedLines));
for(var fi=0;fi<feed;fi++)out.push(0x0A);
var beeps=Math.min(5,Math.max(0,parseInt(tc.beepTimes,10)||0));
if(pr&&pr.beepTimes!=null&&pr.beepTimes!=="")beeps=Math.min(5,Math.max(0,parseInt(pr.beepTimes,10)||0));
if(beeps)out.push(0x1B,0x42,beeps,0x02);
var wantDrawer=job.drawer!=null?job.drawer:tc.drawer;
if(pr&&pr.drawer&&wantDrawer&&(job.kind==="前台"||/结账单/.test(job.title||"")))
out.push(0x1B,0x70,(pr.drawerPin||0),0x19,0xFA);
var cutMode=(pr&&pr.cutMode)||tc.cut||"full";
if(cutMode!=="none"&&(!pr||pr.cut!==false))
out.push(0x1D,0x56,cutMode==="partial"?0x01:0x42,0x00);
out.push(0x1B,0x32);
return out}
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
function sendNative(pr,bytes,title,text){
 var fn=nativePrintFn();
 if(!fn)return Promise.reject(new Error(
  "本地版没有提供打印桥接 printRaw，换 USB直连/网口打印助手/Windows驱动通道"));
 var r;
 try{r=fn({title:title,text:text,dataBase64:bytesToB64(bytes),
  printer:{name:pr.name,ip:pr.ip||"",port:pr.port||9100,
   interface:pr.interface||"",kind:pr.kind||""}})}
 catch(e){return Promise.reject(new Error("本地版打印失败："+(e.message||e)))}
 return Promise.resolve(r).then(function(v){
  if(v===false||(v&&v.ok===false))throw new Error("本地版打印失败："
   +((v&&(v.error||v.message))||"检查打印机开机和连接"));
  var label="本地版直连";
  if(v&&v.confirmed===false)label+="·已发送未确认";
  if(v&&v.drawerBlocked)label+="·钱箱未开(无权限)";
  return label})}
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
function sendAgent(pr,bytes,title,text){
 var cfg=ensurePrintCfg();
 var url=String(cfg.agentUrl||"").replace(/\/+$/,"");
 if(!url)return Promise.reject(new Error(
  "没填打印助手地址：到打印页「真打印通道」填本机打印助手地址"));
 if(!pr.ip)return Promise.reject(new Error(
  "这台打印机没填 IP，网口打印要先填打印机 IP"));
 var ctrl=window.AbortController?new AbortController():null;
 var timer=setTimeout(function(){if(ctrl)ctrl.abort()},4000);
 var headers={"Content-Type":"application/json"};
 if(cfg.agentToken)headers["X-Print-Token"]=cfg.agentToken;
 return fetch(url+"/print",{method:"POST",headers:headers,
  signal:ctrl?ctrl.signal:undefined,
  body:JSON.stringify({ip:pr.ip,port:pr.port||9100,title:title,
   printerName:pr.name,dataBase64:bytesToB64(bytes),text:text})})
 .then(function(r){clearTimeout(timer);
  return r.text().then(function(t){var d={};
   try{d=t?JSON.parse(t):{}}catch(e){}
   if(!r.ok||d.ok===false)
    throw new Error("打印助手返回失败："+(d.error||d.message||("HTTP "+r.status))
     +"（检查打印机 "+pr.ip+":"+(pr.port||9100)+" 开机、网线、纸）");
   var label="网口·打印助手";
   if(d.confirmed===false)label+="·已发送未确认";
   if(d.drawerBlocked)label+="·钱箱未开(无权限)";
   return label})})
 .catch(function(e){clearTimeout(timer);
  if(e.message&&/打印助手返回失败/.test(e.message))throw e;
  /* 超时/断连时助手可能已出单: 标 ambiguous 禁自动重试防重复出单 */
  var err=new Error("打印助手没回结果，可能已出单，先看打印机有没有这张单，"
   +"没有再手动补打（检查打印机后补打）");
  err.ambiguous=true;throw err})}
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
function enqueuePrint(title,content,kind,area,opts){
opts=opts||{};
title=retailText(title);content=retailText(content||"");
var type=opts.ticketType||classifyTicket(title,kind);
var tc=ensureTicketCfg(type),ps=ensurePrintSettings();
if(opts.auto&&(!tc.enabled||!tc.autoPrint)){
return{skipped:true,printerName:"未打印（"+ticketLabel(type)+"自动打印已关）",
title:title,ticketType:type}}
var useKind=tc.printerKind&&tc.printerKind!=="跟随"&&!opts.keepKind
?tc.printerKind:(kind||"前台");
var pr=opts.printerId
?(S.printers.filter(function(x){return x.id===opts.printerId})[0]
  ||printerFor(useKind,area,opts))
:(tc.printerId?S.printers.filter(function(x){
  return x.id===tc.printerId&&(!area||!(x.areas||[]).length||(x.areas||[]).indexOf(area)>=0)})[0]:null)
||printerFor(useKind,area,opts);
var copies=Math.min(9,Math.max(1,parseInt(
opts.copies!=null?opts.copies:tc.copies,10)||1));
var finalContent=applyTicketText(title,content,type,opts);
var first=null;
for(var ci=0;ci<copies;ci++){
var job={id:uid("pj"),title:title+(copies>1?"（第"+(ci+1)+"/"+copies+"份）":""),
content:finalContent,kind:useKind,area:area||"",
ticketType:type,cat:opts.cat||"",drawer:opts.drawer,copies:copies,copyIndex:ci+1,
printerId:pr?pr.id:"",printerName:pr?((pr.code?pr.code+" ":"")+pr.name):"无打印机",
status:"queued",retries:0,createdAt:nowT(),lastError:"",nextRetry:0,
forceAlert:opts.forceAlert,reprint:!!opts.reprint};
S.printQueue.unshift(job);printRecordOf(job);
if(!first)first=job;
(function(j){
var delay=((ps.printDelaySec||0)+(tc.delaySec||0))*1000;
if(delay>0)setTimeout(function(){processPrintJob(j,true)},delay);
else processPrintJob(j,true)})(job)}
save();
return first}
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
