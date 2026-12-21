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
function processPrintJob(job,alertUser){
if(job.cancelled||job.status==="cancelled")return false;
if(_printSending[job.id])return false;
var pr=S.printers.filter(function(x){return x.id===job.printerId})[0];
var ps2=ensurePrintSettings();
if(pr&&ps2.failover&&(!pr.on||(pr.fault&&pr.fault!=="正常"))){
var bak2=printerFor(job.kind,job.area,{cat:job.cat||""});
if(bak2&&bak2.id!==pr.id&&bak2.on&&bak2.fault==="正常"){
log("打印故障自动切换",job.title+" "+pr.name+" → "+bak2.name);
job.printerId=bak2.id;job.printerName=(bak2.code?bak2.code+" ":"")+bak2.name;
pr=bak2}}
 if(!pr)return printJobFail(job,null,"打印机不存在，先到打印页添加打印机",alertUser);
 if(!pr.on)return printJobFail(job,pr,"这台打印机已断开（打印页点连接）",alertUser);
 if(pr.fault&&pr.fault!=="正常")
  return printJobFail(job,pr,"打印机状态："+pr.fault,alertUser);
 _printSending[job.id]=true;job.status="sending";
 var bytes;
 try{bytes=escposBytes(job,pr)}catch(e){
  delete _printSending[job.id];
  return printJobFail(job,pr,(e&&e.message)||"单据生成失败",alertUser)}
 /* 同一打印机串行发送: 多份/多单并发会交错字节、乱序、USB/蓝牙分片串单 */
 var chainKey=pr.id||job.printerName;
 var prev=_printChains[chainKey]||Promise.resolve();
 var run=prev.then(function(){
  if(job.cancelled||job.status==="cancelled"){
   delete _printSending[job.id];throw {cancelled:true}}
  return sendToPrinter(pr,bytes,job.title,job.content||job.title)});
 _printChains[chainKey]=run.then(function(){},function(){});
 run.then(function(channel){
  if(job.cancelled){delete _printSending[job.id];return}
  delete _printSending[job.id];
  job.status="done";job.doneAt=nowT();job.lastError="";job.channel=channel;
  var srec=printRecordOf(job);
  srec.status=job.retries>0?"已补打成功":"成功";
  srec.retries=job.retries;srec.lastError="";srec.doneAt=printRecTime();
  srec.printerName=job.printerName;srec.channel=channel;
  S.printFaults.forEach(function(f){if(f.jobId===job.id)f.resolved=true});
  S.printQueue=S.printQueue.filter(function(j){return j.status!=="done"})
   .concat(S.printQueue.filter(function(j){return j.status==="done"}).slice(0,10));
  log("打印成功",job.title+" · "+job.printerName+" · "+channel);
  save();renderNav();
  toast(/未确认/.test(channel)
   ?"已发送未确认，请看小票是否出来："+job.title+"（"+channel+"）"
   :"打印成功："+job.title+"（"+job.printerName+" · "+channel+"）");
  if(job.retries>0)announce("print","补打成功，"+job.title+"已打印");
  if(view==="printers")render()})
 .catch(function(e){
  delete _printSending[job.id];
  if(e&&e.cancelled)return;
  if(job.cancelled)return;
  printJobFail(job,pr,(e&&e.message)||"打印发送失败",alertUser,!!(e&&e.ambiguous))});
 return true}
function printFaultModal(job){
 showModal("<h2>打印故障</h2>"
  +'<div class="card" style="border:1px solid rgba(201,59,50,.45);background:rgba(201,59,50,.05);margin:0">'
  +'<b style="font-size:17px;color:#c93b32">'+esc(job.lastError)+"</b>"
  +'<p style="margin:10px 0 4px">'+esc(job.title)+" → "+esc(job.printerName)+"</p>"
  +'<p class="muted">单据已保留在补打队列，不会丢；接好打印机后自动重试补打（已重试 '
  +job.retries+' 次）。</p></div>'
  +'<div class="foot"><button class="btn" data-act="print-queue-go">去打印设置接打印机</button>'
  +'<button class="btn" data-act="print-fault-modal-close">关闭</button>'
  +'<button class="btn pri big" data-act="print-retry" data-id="'+job.id+'">立即重试补打</button></div>')}
setInterval(function(){
 var dueChanged=false;
 (S.waitCall||[]).forEach(function(q){
  if(q.status==="waiting"&&q.time&&!q.alerted&&q.time<=nowT()){
   q.alerted=true;dueChanged=true;
   announce("call","等位时间到，请 "+q.num+" 号 "+q.name+" 入座");
   toast("等位时间到："+q.num+" 号 "+q.name+"（预约 "+q.time+"）")}});
 if(dueChanged){save();if(view==="call"||view==="biz")render()}
 (S.printQueue||[]).filter(function(j){
var ps3=ensurePrintSettings();
return ps3.autoRetry&&j.status==="failed"&&!j.noAutoRetry
&&j.retries<(ps3.maxRetries||5)&&j.nextRetry&&Date.now()>=j.nextRetry})
 .forEach(function(j){processPrintJob(j,false)})},5000);
function testPrintContent(pr){
 return S.store.name+"\n测试页\n------------------------------\n"
  +"打印机："+(pr.code?pr.code+" ":"")+pr.name+"\n"
  +"通道："+printerChannelLabel(pr)+"\n"
  +"时间："+today()+" "+nowT()+"\n"
  +"中文测试：回锅肉 x2  84.00\n"
  +"能看到这张，说明真打印已接通。\n"
  +"------------------------------\n谢谢光临，欢迎再来"}
function enqueueTestPrint(pr){
 var tj={id:uid("pj"),title:"测试页",content:testPrintContent(pr),
  kind:printerCat(pr.kind).cat,area:"",printerId:pr.id,
  printerName:(pr.code?pr.code+" ":"")+pr.name,status:"queued",retries:0,
  createdAt:nowT(),lastError:"",nextRetry:0,forceAlert:true};
 S.printQueue.unshift(tj);printRecordOf(tj);save();
 toast("正在发送测试页到 "+pr.name+"（"+printerChannelLabel(pr)+"）…");
 processPrintJob(tj,true);
 return tj}
function openCashDrawer(){
 /* T476: 钱箱权限门禁: 须结账权限 + 设备设置启用钱箱 + 允许手动开箱 */
 if(typeof permCan==="function"&&!permCan("op_checkout")){
  log("开钱箱被拦","当前职务没有结账权限");toast("当前职务没有开钱箱权限（需结账权限）");return}
 var _dw=(typeof ensureDevices==="function")?ensureDevices().drawer:null;
 if(_dw&&_dw.on===false){toast("钱箱已在设备设置里停用");return}
 if(_dw&&_dw.manual===false){log("开钱箱被拦","设备设置不允许手动开箱");toast("设备设置不允许手动开箱");return}
 var pr=printerFor("前台","");
 if(!pr){toast("没有前台打印机，钱箱接在前台打印机上");return}
 if(printerChannel(pr)==="driver"){
  toast("Windows驱动通道弹不了钱箱，把前台打印机改成 USB直连或网口打印助手");return}
 sendToPrinter(pr,[0x1B,0x70,0x00,0x19,0xFA],"开钱箱","")
 .then(function(ch){log("开钱箱",pr.name+" · "+ch);toast("钱箱已弹开（"+pr.name+"）")})
 .catch(function(e){toast("钱箱没弹开："+(e.message||e))})}
function bindPrinterUsb(pr){
 if(!(navigator.usb&&navigator.usb.requestDevice))
  return Promise.reject(new Error("此浏览器不支持 USB 绑定，用 Chrome 或本地版打开"));
 return navigator.usb.requestDevice({filters:[{}]}).then(function(dev){
  _usbDevs[pr.id]=dev;
  pr.usbVendorId=dev.vendorId;pr.usbProductId=dev.productId;
  pr.serial=dev.serialNumber||pr.serial||"";
  pr.channel="usb";pr.interface="USB";
  if(dev.productName&&!pr.model)pr.model=dev.productName;
  pr.brand="";ensurePrinterMeta(pr);
  log("绑定USB打印机",pr.name+" · "+(dev.manufacturerName||"")+" "+(dev.productName||""));
  return dev})}
function bindPrinterBt(pr){
 if(!(navigator.bluetooth&&navigator.bluetooth.requestDevice))
  return Promise.reject(new Error("此浏览器不支持蓝牙绑定，用 Chrome 或本地版打开"));
 return navigator.bluetooth.requestDevice({acceptAllDevices:true,
  optionalServices:BT_SERVICES}).then(function(dev){
  _btDevs[pr.id]=dev;
  pr.btId=dev.id;pr.btName=dev.name||"蓝牙打印机";
  pr.channel="bt";pr.interface="蓝牙";
  if(dev.name&&!pr.model)pr.model=dev.name;
  pr.brand="";ensurePrinterMeta(pr);
  log("绑定蓝牙打印机",pr.name+" · "+pr.btName);
  return dev})}
function bindPrinterSerial(pr){
 if(!(navigator.serial&&navigator.serial.requestPort))
  return Promise.reject(new Error("此浏览器不支持串口绑定，用 Chrome 或本地版打开"));
 return navigator.serial.requestPort().then(function(port){
  _serialPorts[pr.id]=port;delete _serialOpen[pr.id];
  var info=port.getInfo?port.getInfo():{};
  pr.serialVendorId=info.usbVendorId||0;
  pr.serialProductId=info.usbProductId||0;
  pr.channel="serial";pr.interface="串口";
  log("绑定串口打印机",pr.name);
  return port})}
function printChannelCardHtml(){
 var cfg=ensurePrintCfg();
 var sup=function(ok){return ok?'<span class="badge b-free">可用</span>'
  :'<span class="badge b-res">不支持</span>'};
 return '<div class="card" id="printChannelCard"><h3>真打印通道</h3>'
  +'<p class="muted">小票是真发到打印机的：USB直连、蓝牙、串口在打印机「编辑」里绑定一次；'
  +'网口打印机走本机打印助手转发到 9100；装了 Windows 驱动的选 Windows驱动。'
  +'发不出去进补打队列报错，不假装成功。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'
  +'<span>本地版直连 '+sup(!!nativePrintFn())+'</span>'
  +'<span>USB直连 '+sup(!!(navigator.usb&&navigator.usb.requestDevice))+'</span>'
  +'<span>蓝牙 '+sup(!!(navigator.bluetooth&&navigator.bluetooth.requestDevice))+'</span>'
  +'<span>串口 '+sup(!!(navigator.serial&&navigator.serial.requestPort))+'</span></div>'
  +'<div class="cols"><label class="f"><span>打印助手地址（网口打印机用）</span>'
  +'<input id="pa-url" value="'+esc(cfg.agentUrl)+'" placeholder="http://127.0.0.1:18080" aria-label="打印助手地址"></label>'
  +'<label class="f"><span>打印助手口令（助手设了才填）</span>'
  +'<input id="pa-token" type="password" value="'+esc(cfg.agentToken)+'" aria-label="打印助手口令"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="print-agent-save">保存打印通道</button>'
  +'<button class="btn" data-act="print-agent-test">测试打印助手连接</button>'
  +'<button class="btn teal" data-act="drawer-open">弹开钱箱 <small>Ctrl+K</small></button>'
  +'<span class="muted" id="pa-msg"></span></div></div>'}
function printerEditChannelHtml(pr){
 var cats=S.cats||[];
 return '<h3 style="margin:16px 0 8px">真打印通道</h3>'
  +'<p class="muted">当前：'+esc(printerChannelLabel(pr))+'</p>'
  +'<div class="param-grid">'
  +'<label class="f"><span>通道</span><select id="pe-channel" aria-label="打印通道">'
  +PRINT_CHANNELS.map(function(x){
    return '<option value="'+x[0]+'"'+((pr.channel||"auto")===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")
  +'</select></label>'
  +tf("pe-paper","纸宽",pr.paper||"80","sel",[["80","80mm"],["58","58mm"]])
  +tf("pe-paper-type","纸型",pr.paperType||"热敏","sel",
    [["热敏","热敏纸"],["标签","标签纸"],["针式","针式/复写"]])
  +tf("pe-baud","串口波特率",pr.baud||9600,"sel",
    [9600,19200,38400,57600,115200].map(function(b){return[b,b]}))
  +tf("pe-com","串口 COM 口",pr.com||"COM1","sel",
    ["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8"].map(function(c){return[c,c]}))
  +tf("pe-data-bits","数据位",pr.dataBits||8,"sel",[[8,8],[7,7]])
  +tf("pe-stop-bits","停止位",pr.stopBits||1,"sel",[[1,1],[2,2]])
  +tf("pe-parity","校验位",pr.parity||"无","sel",
    [["无","无校验"],["奇","奇校验"],["偶","偶校验"]])
  +tf("pe-flow","流控",pr.flow||"无","sel",
    [["无","无"],["硬件","硬件 RTS/CTS"],["软件","软件 XON/XOFF"]])
  +tf("pe-density","打印浓度（1-8，部分机型支持）",pr.density||4,"number")
  +tf("pe-speed","打印速度（mm/s，记录用）",pr.speed||"", "number")
  +tf("pe-cut-mode","切纸方式",pr.cutMode||"full","sel",
    [["full","全切"],["partial","半切"],["none","不切纸"]])
  +tf("pe-beep","蜂鸣次数（留空跟单据）",pr.beepTimes==null?"":pr.beepTimes,"number")
  +tf("pe-drawer-pin","钱箱引脚",pr.drawerPin||0,"sel",[[0,"引脚2（常用）"],[1,"引脚5"]])
  +tf("pe-cloud-id","云打印设备号",pr.cloudId||"")
  +tf("pe-wifi-ssid","WiFi 名称（SSID）",pr.wifiSsid||"")
  +tf("pe-bt-mac","蓝牙 MAC/名称",pr.btMac||pr.btName||"")
  +"</div>"
  +'<div class="param-sec">绑定分类 / 档口（后厨分单时打到这台）</div>'
  +(cats.length?multiPickHtml("pe-cat-pick","绑定分类 / 档口",cats,pr.cats||[],
     '<span style="display:none">'+cats.map(function(c){
       return '<input type="checkbox" class="pe-cat" value="'+esc(c)+'"'
        +((pr.cats||[]).indexOf(c)>=0?" checked":"")+">"}).join("")+"</span>")
    :'<span class="muted">暂无菜品分类</span>')
  +'<div class="param-switches">'
  +tsw("pe-cut","打印后自动切纸",pr.cut!==false)
  +tsw("pe-drawer","结账单弹钱箱",!!pr.drawer)
  +tsw("pe-default","设为默认打印机",!!pr.isDefault)
  +tsw("pe-backup","设为备用打印机（故障自动切）",!!pr.isBackup)
  +tsw("pe-auto-reconnect","断线自动重连",pr.autoReconnect!==false)
  +"</div>"
  +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
  +'<button class="btn" data-act="printer-bind-usb" data-id="'+pr.id+'">绑定USB打印机</button>'
  +'<button class="btn" data-act="printer-bind-bt" data-id="'+pr.id+'">绑定蓝牙打印机</button>'
  +'<button class="btn" data-act="printer-bind-serial" data-id="'+pr.id+'">绑定串口打印机</button>'
  +'<span class="muted">绑定后自动打一张测试页验证</span></div>'}
/* ---------- 真支付：聚合支付接口 / 云端代签 ----------
   结账选微信/支付宝且真支付已开通：扫客人付款码或出示收款码，
   通道确认到账才结账；退款走通道原路退。没开通时如实标注线下记账。 */
function ensurePayCfg(){
 if(!S.payCfg)S.payCfg={};
 var c=S.payCfg;
 if(c.enabled===undefined)c.enabled=false;
 if(!c.mode)c.mode="provider";
 if(c.apiUrl===undefined)c.apiUrl="";
 if(c.mchId===undefined)c.mchId="";
 if(c.secret===undefined)c.secret="";
 if(!c.signType)c.signType="md5";
 if(c.rate===undefined)c.rate="3.8";
 if(!c.timeoutSec)c.timeoutSec=120;
 if(!Array.isArray(S.payRecords))S.payRecords=[];
 return c}
function md5hex(input){
 var str=unescape(encodeURIComponent(input)),bytes=[];
 for(var i=0;i<str.length;i++)bytes.push(str.charCodeAt(i)&0xFF);
 var origLen=bytes.length;bytes.push(0x80);
 while(bytes.length%64!==56)bytes.push(0);
 var bitLen=origLen*8;
 for(var i=0;i<8;i++)bytes.push(Math.floor(bitLen/Math.pow(2,8*i))&0xFF);
 var S7=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
  5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
  4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
  6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
 var K=[];for(var i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);
 var a0=0x67452301,b0=0xEFCDAB89,c0=0x98BADCFE,d0=0x10325476;
 function rol(x,n){return (x<<n)|(x>>>(32-n))}
 for(var chunk=0;chunk<bytes.length;chunk+=64){
  var M=[];for(var i=0;i<16;i++){var j=chunk+i*4;
   M[i]=bytes[j]|(bytes[j+1]<<8)|(bytes[j+2]<<16)|(bytes[j+3]<<24)}
  var A=a0,B=b0,C=c0,D=d0;
  for(var i=0;i<64;i++){var F,g;
   if(i<16){F=(B&C)|(~B&D);g=i}
   else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}
   else if(i<48){F=B^C^D;g=(3*i+5)%16}
   else{F=C^(B|~D);g=(7*i)%16}
   var tmp=D;D=C;C=B;
   B=(B+rol((A+F+K[i]+M[g])>>>0,S7[i]))>>>0;A=tmp}
  a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0}
 function hexLE(n){var s="";for(var i=0;i<4;i++){var b=(n>>>(8*i))&0xFF;
  s+=(b<16?"0":"")+b.toString(16)}return s}
 return hexLE(a0)+hexLE(b0)+hexLE(c0)+hexLE(d0)}
function isOnlinePayMethod(m){
 return m==="微信"||m==="支付宝"||m==="微信扫码"}
function payMethodCode(m){return m==="支付宝"?"alipay":"wechat"}
function payReady(){
 var c=ensurePayCfg();
 if(!c.enabled)return false;
 if(c.mode==="cloud")return !!cloudToken();
 return !!(c.apiUrl&&c.mchId)}
function payLocalSecret(c){return c&&c.secret&&c.secret!=="__DSCJ_SECRET_SAVED__"?c.secret:""}
/* 资金合规: 支付配置先校验后落账。保存/测试都先组候选配置校验,
   校验不过正式配置一个字段都不动(旧逻辑先改字段再校验 https,
   校验失败时商户号/密钥已在内存里变了, 下次任意 save 就落账;
   测试按钮更是直接改正式配置, 没保存也换了收款主体且无审计日志)。 */
function payCfgValidate(c){
 if(!c||typeof c!=="object")return{ok:false,msg:"支付配置不对"};
 if(c.rate!==""&&c.rate!=null){
  var _rate=parseFloat(c.rate);
  if(!isFinite(_rate)||_rate<0||_rate>100)
   return{ok:false,msg:"费率不对（千分之 0-100），改对再保存"}}
 if(c.enabled&&c.mode!=="cloud"){
  if(!c.apiUrl||!/^https:\/\//i.test(c.apiUrl))
   return{ok:false,msg:"支付接口必须是 https 地址，付款码不能明文发送"};
  if(!String(c.mchId||"").trim())
   return{ok:false,msg:"开通真支付要填商户号，没商户号不能开通"};
  if(c.signType!=="md5"&&c.signType!=="none")
   return{ok:false,msg:"签名方式不对"};
  if(c.signType==="md5"&&!c.secret)
   return{ok:false,msg:"MD5 签名要填接口密钥，没密钥收款会被拦下"}}
 if(c.enabled&&c.signType==="none"&&c.mode!=="cloud")
  return{ok:true,warn:"不签名：通道响应无法验签，只适合接口自带鉴权或专线，"
   +"确认服务商就是这么对接的再开通"};
 return{ok:true}}
function payCfgCandidate(typed){
 var c=Object.assign({},ensurePayCfg(),typed||{});
 if(!typed||!typed.secret)c.secret=ensurePayCfg().secret;
 return c}
function paySign(params,secretOpt){
 var c=ensurePayCfg();
 var keys=Object.keys(params).filter(function(k){
  return k!=="sign"&&params[k]!==""&&params[k]!==undefined&&params[k]!==null
 }).sort();
 var str=keys.map(function(k){return k+"="+params[k]}).join("&")
  +"&key="+(secretOpt!=null?secretOpt:payLocalSecret(c));
 return md5hex(str).toUpperCase()}
function payVerifyResponse(d,cfgOpt){
 if(!d||typeof d!=="object")return "";
 var c=cfgOpt||ensurePayCfg();
 var mch=d.mchId||d.merchantId||d.mch_id||"";
 if(mch&&c.mchId&&String(mch)!==String(c.mchId))
  return "支付响应商户号不符（"+mch+"），已拦下不落账";
 var cur=d.currency||d.currencyCode||d.feeType||"";
 if(cur&&!/^(CNY|RMB|156)$/i.test(String(cur)))
  return "支付响应币种不符（"+cur+"，本店只收人民币），已拦下不落账";
 if(c.signType==="md5"&&payLocalSecret(c)&&!d.sign)
  return "支付响应缺签名，已拦下不落账，联系服务商核对（服务商确不签响应时，把签名方式改「不签名」再收款）";
 if(d.sign&&c.signType==="md5"&&payLocalSecret(c)
   &&String(d.sign).toUpperCase()!==paySign(d,payLocalSecret(c)))
  return "支付响应签名不对，已拦下不落账，联系服务商核对";
 return ""}
function payStatusOf(d){
 var s=String((d&&(d.status||d.tradeStatus||d.payStatus))||"").toLowerCase();
 if(s==="paid"||s==="success"||s==="1"||s==="true")return "paid";
 if(s==="failed"||s==="fail"||s==="closed"||s==="cancelled"||s==="canceled")
  return "failed";
 if(s==="refunded"||s==="refund")return "refunded";
 return "pending"}
function payReq(path,body,cfgOpt){
 var c=cfgOpt||ensurePayCfg();
 var payload=Object.assign({},body||{});
 if(c.mode==="cloud"){
  if(!cloudToken())return Promise.reject(new Error("云端支付要先云端登录"));
  return cloudReq("/api/pay"+path,{method:"POST",body:payload})
   .then(function(d){var _f=typeof payBizFailMsg==="function"?payBizFailMsg(d):"";
    if(_f)throw new Error(_f);
    var _v=payVerifyResponse(d,c);if(_v)throw new Error(_v);
    /* 云端响应带签名必须验(旧逻辑云端分支不验, 假签名也落账);
       不带签名仍放行: 云端代签响应是否签名未定, 靠云端登录态+https */
    if(c.signType==="md5"&&d&&d.sign&&!payLocalSecret(c)){
     if(window.dscjPay&&dscjPay.verify)
      return dscjPay.verify(d).then(function(v){
       if(!v||!v.ok||!v.verified)
        throw new Error("支付响应签名不对，已拦下不落账，联系服务商核对");
       return d});
     throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对")}
    return d})}
 var url=String(c.apiUrl||"").replace(/\/+$/,"");
 if(!url)return Promise.reject(new Error("没填支付接口地址"));
 if(!/^https:\/\//i.test(url))
  return Promise.reject(new Error("支付接口必须是 https 地址，付款码不能明文发送"));
 if(c.signType==="md5"&&payLocalSecret(c))
  payload.sign=paySign(payload,payLocalSecret(c));
 else if(c.signType==="md5"&&window.dscjPay&&dscjPay.sign){
  return dscjPay.sign(payload).then(function(r){
   if(!r||!r.ok||!r.sign)throw new Error("支付签名失败："+((r&&r.error)||"主进程未配置密钥"));
   payload.sign=r.sign;return payReqSend(url,path,payload,c)});
 }
 if(c.signType==="md5")
  return Promise.reject(new Error("支付密钥未配置或主进程签名不可用，已拦下没发通道，联系服务商核对密钥"));
 return payReqSend(url,path,payload,c)}
function payReqSend(url,path,payload,c){
 var ctrl=window.AbortController?new AbortController():null;
 var timer=setTimeout(function(){if(ctrl)ctrl.abort()},15000);
 return fetch(url+path,{method:"POST",
  headers:{"Content-Type":"application/json"},
  signal:ctrl?ctrl.signal:undefined,body:JSON.stringify(payload)})
 .then(function(r){clearTimeout(timer);
  return r.text().then(function(t){var d={};
   try{d=t?JSON.parse(t):{}}catch(e){}
   var _bizFail=typeof payBizFailMsg==="function"?payBizFailMsg(d):"";
   if(!r.ok||_bizFail)
    throw new Error(_bizFail||d.message||d.msg||d.error||("支付接口返回 HTTP "+r.status));
   var _verr=payVerifyResponse(d,c);if(_verr)throw new Error(_verr);
   if(c.signType==="md5"&&!payLocalSecret(c)&&d.sign&&window.dscjPay&&dscjPay.verify)
    return dscjPay.verify(d).then(function(v){
     if(!v||!v.ok||!v.verified)throw new Error("支付响应签名不对，已拦下不落账，联系服务商核对");
     return d});
   if(c.signType==="md5"&&!payLocalSecret(c)&&!d.sign)
    throw new Error("支付响应缺签名，已拦下不落账，联系服务商核对");
   if(c.signType==="md5"&&!payLocalSecret(c)&&d.sign&&!(window.dscjPay&&dscjPay.verify))
    throw new Error("支付响应签名无法验证，已拦下不落账，联系服务商核对");
   return d})})
 .catch(function(e){clearTimeout(timer);
  if(e.name==="AbortError")throw new Error("支付接口超时，检查网络后重试");
  if(e instanceof TypeError)
   throw new Error("支付接口连不上，检查接口地址和网络");
  throw e})}
function payRecordAdd(rec){
 ensurePayCfg();
 var r=Object.assign({id:uid("pay"),time:localToday()+" "+nowT(),
  bizDate:today()},rec);
 S.payRecords.unshift(r);
 /* 未完成永不截断(待支付/待查单/已支付未记账/异常待核对, 补单靠它);
    已完成主表留最新200, 更旧归档不删(审计新51) */
 var _pend=["待支付","待查单","已支付未记账","金额异常待核对","单号异常待核对","退款待确认"];
 var _keep=S.payRecords.filter(function(x){return _pend.indexOf(x.status)>=0});
 var _rest=S.payRecords.filter(function(x){return _keep.indexOf(x)<0});
 if(_rest.length>200){
  var _over=_rest.splice(200);
  if(!Array.isArray(S.payRecordsArchive))S.payRecordsArchive=[];
  var _seen={};S.payRecordsArchive.forEach(function(x){
   if(x&&x.id!=null)_seen[x.id]=1});
  _over.reverse().forEach(function(x){
   if(x&&x.id!=null&&_seen[x.id])return;
   if(x&&x.id!=null)_seen[x.id]=1;S.payRecordsArchive.push(x)})}
 S.payRecords=_keep.concat(_rest);
 save();return r}
function payRecordUpdate(outTradeNo,patch){
 ensurePayCfg();var r=payRecordsAll().filter(function(x){
  return x.outTradeNo===outTradeNo})[0];
 if(r)Object.assign(r,patch||{});save();return r}
function payResponseFen(d){
 if(!d)return null;
 var v=d.amountFen!=null?d.amountFen:d.totalFen!=null?d.totalFen
  :d.payAmountFen!=null?d.payAmountFen:null;
 if(v!=null&&isFinite(+v))return Math.round(+v);
 v=d.amount!=null?d.amount:d.totalAmount!=null?d.totalAmount
  :d.payAmount!=null?d.payAmount:null;
 if(v!=null&&isFinite(+v))return Math.round(+v*100);
 return null}
function coSetPayFrozen(on){
 var box=document.getElementById("modalBox");if(!box)return;
 box.querySelectorAll("input,select,button").forEach(function(el){
  if(el.closest&&el.closest("#co-pay-panel"))return;
  if(on){if(el.dataset.payFrozen==null)el.dataset.payFrozen=el.disabled?"1":"0";
   el.disabled=true}
  else if(el.dataset.payFrozen!=null){
   el.disabled=el.dataset.payFrozen==="1";delete el.dataset.payFrozen}})}
function coPayNoteUpdate(){
 var note=$("#co-pay-note"),btn=$("#co-confirm-btn");
 if(!note||!co)return;
 var online=isOnlinePayMethod(co.method),c=ensurePayCfg();
 if(online&&payReady()){
  note.innerHTML="微信/支付宝扫码：确认后扫客人付款码，或出示收款码，<b>付款成功才结账</b>。";
  if(btn)btn.innerHTML="发起真支付收款 <small>Enter</small>"}
 else if(online){
  note.innerHTML="微信/支付宝：确认后按<b>线下已收款</b>记账。";
  if(btn)btn.innerHTML="确认收款并打印结账单 <small>Enter</small>"}
 else{note.textContent="";
  if(btn)btn.innerHTML="确认收款并打印结账单 <small>Enter</small>"}}
function finishCheckout(){
 if(dbUnavailableBlock())return;
 if(!co||co._done||co._finishing)return;
 co._finishing=true;
 try{return finishCheckoutInner()}finally{if(co)co._finishing=false}}
function finishCheckoutInner(){
 if(co&&(co._payClosing||co._payCancelWanted)){
  toast("正在关单确认，确认前先别改其他支付方式结账");return}
 if(co&&co._payOrder&&!co._payVerified){
  toast("已有真支付单，先查付款状态或取消支付关单确认，再结账");return}
 var c=coCalc();
 var _badItem=c.items.filter(function(i){return i.status!=="returned"
   &&(!(i.qty>0)||i.qty>9999||!(i.price>=0)||i.price>1000000)})[0];
 if(_badItem){toast("菜品数量或价格不对（"+_badItem.name+" ×"+_badItem.qty
   +"），改对再结账");return}
 if(!(c.payable>=0)||c.payable>10000000){
  toast("应收金额异常（"+money(c.payable)+"），超过单笔上限，核对订单再结账");return}
 if(co._payVerified){finishCheckoutNow();return}
 if(c.comboOn&&payReady()&&c.comboPays.some(function(x){
   return isOnlinePayMethod(x.method)})){
  toast("真支付已开通，组合支付里的微信/支付宝不能按线下记账。改单笔真支付，或组合里只用现金/刷卡/签单");return}
 if(c.comboOn||co.method==="免单"||co.method==="挂账"||co.method==="签单"){
  finishCheckoutNow();return}
 if(isOnlinePayMethod(co.method)&&payReady()&&!co._payVerified
  &&c.payable>0){startRealPay();return}
 finishCheckoutNow()}
var _payPollTimer=null;
function payPanelStatus(msg,isErr){
 var el=$("#co-pay-status");
 if(el){el.innerHTML=esc(msg);
  el.style.color=isErr?"#c93b32":""}}
function startRealPay(){
 if(!co||co._payBusy||co._payOrder||co._payVerified){
  payPanelStatus("已有真支付单，先查付款状态，不要重复收款",true);return}
 coSyncOrderChange(); /* 全结：先并入结账中加的菜再冻结金额 */
 var c=coCalc();
 co._payAmount=c.payable;co._payOrder=null;
 co._payFreeze={amountFen:Math.round(c.payable*100),amount:c.payable,
  methodName:co.method,tableId:co.tableId||"",holdId:co.holdId||"",
  memberId:co.memberId||"",splitKeys:(co.splitKeys||[]).slice(),
  orderPrint:co.orderPrint,bizDate:today()};
 var panel=$("#co-pay-panel"),btn=$("#co-confirm-btn");
 if(!panel){toast("结账窗口不见了，重新点结账");return}
 if(btn)btn.disabled=true;
 panel.style.display="block";coSetPayFrozen(true);
 panel.innerHTML='<div class="card" style="margin:0;border:1px solid var(--primary)">'
  +'<div class="row"><b style="font-size:17px">真支付收款 · '+esc(co.method)+'</b>'
  +'<span class="grow"></span><b class="money" style="font-size:26px">'
  +money(c.payable)+"</b></div>"
  +'<p class="muted">扫码枪扫客人付款码（微信/支付宝都行，自动识别），或生成收款码让客人扫。付款成功自动结账。</p>'
  +'<div class="row"><input id="co-auth-code" class="grow" inputmode="numeric" '
  +'placeholder="扫客人付款码，或手动输入付款码数字" aria-label="客人付款码" '
  +'style="font-size:18px;letter-spacing:1px">'
  +'<button class="btn pri big" data-act="pay-auth-submit">扫码收款</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn big" data-act="pay-qr-create">生成收款码让客人扫</button>'
  +'<button class="btn" data-act="pay-query-now">查询付款状态</button>'
  +'<button class="btn danger" data-act="pay-panel-cancel">取消支付</button></div>'
  +'<div id="co-pay-qr" style="text-align:center;margin-top:10px"></div>'
  +'<p id="co-pay-status" style="margin-top:10px;font-weight:800">等客人付款…</p>'
  +"</div>";
 var input=$("#co-auth-code");
 if(input){input.focus();
  input.addEventListener("keydown",function(e){
   if(e.key==="Enter"){e.preventDefault();payCreate(input.value.trim())}})}}
function payStopPoll(){if(_payPollTimer){clearTimeout(_payPollTimer);
 _payPollTimer=null}}
function payPanelCancel(){
 if(!co)return;
 if(co._payClosing){
  payPanelStatus("正在关单确认，确认前先别改其他支付方式…",true);return}
 if(co._payBusy&&!co._payOrder){
  /* 下单请求在途: 等结果回来再关单, 期间不放行改其他支付方式 */
  co._payCancelWanted=true;
  payPanelStatus("正在下单，等下单结果后关单确认，先别改其他支付方式",true);
  return}
 payStopPoll();
 var ctx=co,order=co._payOrder;
 function finishCancel(msg){
  if(co!==ctx)return;
  ctx._payOrder=null;ctx._payBusy=false;ctx._payClosing=false;
  ctx._payCancelWanted=false;ctx._payFreeze=null;
  var panel=$("#co-pay-panel"),btn=$("#co-confirm-btn");
  if(panel){panel.style.display="none";panel.innerHTML=""}
  if(btn)btn.disabled=false;
  coSetPayFrozen(false);coPayNoteUpdate();toast(msg)}
 if(!order||order.done){
  finishCancel("已取消真支付，可改现金或重新发起");return}
 ctx._payClosing=true;
 payPanelStatus("正在关单确认，确认前先别改其他支付方式…");
 var c=ensurePayCfg();
 payReq("/query",{mchId:c.mchId,currency:"CNY",
  outTradeNo:order.outTradeNo,tradeNo:order.tradeNo||""})
 .then(function(d){
  if(co!==ctx)return null;
  if(payStatusOf(d)==="paid"){
   ctx._payClosing=false;ctx._payCancelWanted=false;
   payPanelStatus("客人已付款，不能取消，按已付款结账",true);
   paySuccess(d);return null}
  return payReq("/close",{mchId:c.mchId,
   outTradeNo:order.outTradeNo,tradeNo:order.tradeNo||""})})
 .then(function(d){
  if(!d||co!==ctx)return;
  var st=String((d&&(d.status||d.tradeStatus||d.state))||"")
   .toLowerCase();
  if(st&&!/^(closed|cancelled|canceled|success|failed|fail)$/.test(st))
   throw new Error("关单状态 "+st+" 未确认");
  order.done=true;
  payRecordUpdate(order.outTradeNo,{status:"已关单",
   note:"取消支付关单确认"});
  finishCancel("已关单确认，可改现金或重新发起")})
 .catch(function(e){
  if(co!==ctx)return;
  ctx._payClosing=false;
  payPanelStatus("关单没确认："+(e.message||e)
   +"。先点查询付款状态，不要改其他支付方式结账，单号 "
   +order.outTradeNo,true);
  toast("关单没确认，不要改其他支付方式结账，先查付款状态");
  payPoll(false)})}
function payCreate(authCode){
 if(!co||co._payBusy||co._payOrder||co._payVerified){
  payPanelStatus("已有真支付单，先查付款状态，不要重复收款",true);return}
 var ctx=co;
 if(!ctx._payFreeze||Math.round(coCalc().payable*100)!==ctx._payFreeze.amountFen
  ||coOrderFingerprint(ctx.order)!==ctx._payFreeze.orderPrint){
  payPanelStatus("应收或订单已变化，已停止收款。取消支付后重新结账核对",true);return}
 var c=ensurePayCfg();
 var method=payMethodCode(co.method);
 if(authCode){
  if(/^1[0-5]\d{16}$/.test(authCode))method="wechat";
  else if(/^2[5-9]\d{14,22}$/.test(authCode))method="alipay";
  else{payPanelStatus("付款码不对：微信付款码 18 位以 10-15 开头，支付宝 25-30 开头，重新扫",true);return}
  co.method=method==="alipay"?"支付宝":"微信";
  if(co._payFreeze)co._payFreeze.methodName=co.method;
  $$("#co-pays .btn").forEach(function(b){
   b.classList.toggle("pri",b.getAttribute("data-p")===co.method)})}
 var outTradeNo="DSCJ"+Date.now().toString(36).toUpperCase()
  +Math.random().toString(36).slice(2,8).toUpperCase();
 co._payBusy=true;co._payPendingNo=outTradeNo;
 payRecordAdd({outTradeNo:outTradeNo,tradeNo:"",method:method,
  amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
  status:"待支付",label:ctx.label,tableId:ctx.tableId||"",
  holdId:ctx.holdId||"",ctx:ctx.ctx});
 payPanelStatus(authCode?"正在扣款…":"正在生成收款码…");
 payReq("/create",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,
  amountFen:Math.round(co._payAmount*100),method:method,
  authCode:authCode||"",subject:S.store.name+" "+co.label,
  storeName:S.store.name})
 .then(function(d){
  ctx._payBusy=false;
  if(co!==ctx){payRecordUpdate(outTradeNo,{status:"待支付",
   tradeNo:d.tradeNo||d.transactionId||"",note:"结账窗口已切换，待恢复查单"});return}
  if(ctx._payCancelWanted&&payStatusOf(d)!=="paid"){
   ctx._payOrder={outTradeNo:outTradeNo,
    tradeNo:d.tradeNo||d.transactionId||"",amount:ctx._payAmount,
    amountFen:ctx._payFreeze.amountFen,method:method,
    methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
   payRecordUpdate(outTradeNo,{tradeNo:ctx._payOrder.tradeNo,
    status:"待支付"});
   payPanelCancel();return}
  co._payOrder={outTradeNo:outTradeNo,tradeNo:d.tradeNo||d.transactionId||"",
   amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
   method:method,methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
  payRecordUpdate(outTradeNo,{tradeNo:co._payOrder.tradeNo,status:"待支付"});
  var qrBox=$("#co-pay-qr");
  if(qrBox&&(d.codeUrl||d.qrCode)){
   qrBox.innerHTML='<div data-qr="'+esc(d.codeUrl||d.qrCode)
    +'" data-size="220" style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
    +'<p class="muted">客人用'+(method==="alipay"?"支付宝":"微信")+'扫这个码付款</p>';
   renderQrs()}
  else if(qrBox&&d.qrImageUrl){
   qrBox.innerHTML='<img src="'+esc(d.qrImageUrl)+'" alt="收款二维码" style="width:220px;border-radius:12px">'}
  if(payStatusOf(d)==="paid"){payPoll(true);return}
  payPanelStatus(authCode?"已提交扣款，等通道确认…":"收款码已生成，等客人付款…");
  payPoll(false)})
 .catch(function(e){
  ctx._payBusy=false;
  /* 响应丢失不等于没扣款：先按商户单号查单，查不到/未付才允许重试 */
  payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,tradeNo:""})
  .then(function(d){
   if(payStatusOf(d)==="paid"){
    if(co===ctx){ctx._payOrder={outTradeNo:outTradeNo,
      tradeNo:d.tradeNo||d.transactionId||"",amount:ctx._payAmount,
      amountFen:ctx._payFreeze.amountFen,method:method,
      methodName:ctx.method,deadline:Date.now()+c.timeoutSec*1000};
     paySuccess(d)}
    else payRecordUpdate(outTradeNo,{status:"已支付未记账",
      tradeNo:d.tradeNo||d.transactionId||""});
    return}
   payRecordUpdate(outTradeNo,{status:"下单失败",note:e.message||""});
   if(co===ctx&&ctx._payCancelWanted){ctx._payCancelWanted=false;
    payPanelCancel()}
   else if(co===ctx)payPanelStatus("下单失败且查单未付款："+(e.message||e)
    +"。可重试，或取消改现金。",true)})
  .catch(function(){
   payRecordUpdate(outTradeNo,{status:"待查单",note:e.message||""});
   if(co===ctx){ctx._payOrder={outTradeNo:outTradeNo,tradeNo:"",
     amount:ctx._payAmount,amountFen:ctx._payFreeze.amountFen,
     method:method,methodName:ctx.method,
     deadline:Date.now()+c.timeoutSec*1000};
    if(ctx._payCancelWanted){ctx._payCancelWanted=false;
     payPanelCancel()}
    else payPanelStatus("下单结果不确定，已冻结金额。先点查询付款状态，不要重复扫码收款。",true)}})})}
function payPoll(immediate){
 payStopPoll();
 if(!co||!co._payOrder)return;
 var order=co._payOrder,c=ensurePayCfg();
 function query(){
  if(!co||co._payOrder!==order||order.done)return;
  payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:order.outTradeNo,
   tradeNo:order.tradeNo||""})
  .then(function(d){
   if(!co||co._payOrder!==order||order.done)return;
   var st=payStatusOf(d);
   if(st==="paid"){paySuccess(d);return}
   if(st==="failed"){
    order.done=true;
    payRecordUpdate(order.outTradeNo,{tradeNo:order.tradeNo,
     status:"支付失败",note:d.message||d.msg||""});
    payPanelStatus("支付失败："+(d.message||d.msg||"客人取消或余额不足")
     +"。可重新扫码，或取消改现金。",true);
    co._payOrder=null;return}
   if(Date.now()>order.deadline){
    payPanelStatus("还没查到到账，先点「查询付款状态」核对，不要重复收款；"
     +"确认没付再取消重来。",true);return}
   _payPollTimer=setTimeout(query,2500)})
  .catch(function(e){
   if(!co||co._payOrder!==order||order.done)return;
   if(e&&/商户号不符|币种不符|签名不对/.test(e.message||"")){
    order.done=true;
    payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
     note:e.message});
    payPanelStatus(e.message+"。不要重复收款，联系服务商按单号核对 "
     +order.outTradeNo,true);return}
   if(Date.now()>order.deadline){
    payPanelStatus("查单超时，点「查询付款状态」再核对，不要重复收款。",true);
    return}
   _payPollTimer=setTimeout(query,3000)})}
 if(immediate)query();
 else _payPollTimer=setTimeout(query,2000)}
function paySuccess(d){
 if(!co||!co._payOrder)return;
 var order=co._payOrder;
 var _verr2=payVerifyResponse(d);
 if(_verr2){payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:_verr2});
  payPanelStatus(_verr2+"。不要重复收款，联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 var fen=payResponseFen(d);
 if(fen==null){
  payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:"渠道响应缺金额字段，冻结金额分 "+order.amountFen});
  payPanelStatus("渠道响应没有金额，已停止自动结账，不要重复收款。联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 if(fen!==order.amountFen){
  payRecordUpdate(order.outTradeNo,{status:"金额异常待核对",
   note:"渠道金额分 "+fen+"，冻结金额分 "+order.amountFen});
  payPanelStatus("渠道到账金额与冻结应收不一致，已停止自动结账，不要重复收款。联系服务商按单号核对 "
   +order.outTradeNo,true);return}
 if(d.outTradeNo&&d.outTradeNo!==order.outTradeNo){
  payRecordUpdate(order.outTradeNo,{status:"单号异常待核对",
   note:"渠道单号 "+d.outTradeNo});
  payPanelStatus("渠道单号不一致，已停止自动结账，不要重复收款。",true);return}
 order.done=true;payStopPoll();
 var tradeNo=d.tradeNo||d.transactionId||order.tradeNo||"";
 co._payVerified={tradeNo:tradeNo,outTradeNo:order.outTradeNo,
  method:order.method,methodName:order.methodName||co.method,
  amount:order.amount,amountFen:order.amountFen};
 co.method=co._payVerified.methodName;
 payRecordUpdate(order.outTradeNo,{tradeNo:tradeNo,
  status:"已支付未记账"});
 log("真支付到账",co.label+" "+money(order.amount)+" "+co.method
  +(tradeNo?" 交易号 "+tradeNo:""));
 if(!$("#co-pay-panel")){
  toast("真支付已到账 "+money(order.amount)+"，结账窗口已关，重新结账确认记账");
  return}
 toast("真支付到账 "+money(order.amount)+"（"+co.method+"）");
 finishCheckoutNow()}
function payBizFailMsg(d){
 if(!d||typeof d!=="object")return "";
 if(d.ok===false||d.success===false)return d.message||d.msg||d.error||"支付接口业务失败";
 var code=d.code!=null?d.code:(d.errCode!=null?d.errCode:d.resultCode);
 if(code!=null&&code!==""&&!(code===0||code==="0"||code===200||code==="200"
   ||/^(success|ok)$/i.test(String(code))))
  return d.message||d.msg||d.error||("支付接口业务失败 code="+code);
 var st=String(d.status||d.state||d.result||"").toLowerCase();
 if(/^(refund_fail|refund_failed)$/.test(st))
  return d.message||d.msg||d.error||("支付接口状态 "+st);
 return ""}
/* 资金合规: 整单退款与退单同口径过退单上限, 超限主管授权。
   旧 bill-refund 入口不查 limitCheck, 退菜上限可被整单退款绕过。 */
function refundSupGate(b,amt,retry){
 if(!b||b._refundSupAuthed)return true;
 var msg=(typeof limitCheck==="function")?limitCheck("retAmt",amt,"退款"):"";
 if(!msg)return true;
 supAuthModal("退款超限",msg+"。本单退 "+money(amt),function(){
  if(typeof authLog==="function")authLog("退款超限",b.id+" 退 "+money(amt));
  b._refundSupAuthed=true;if(retry)retry()});
 return false}
function refundBillReal(b,amount,reason,refundKey){
 var c=ensurePayCfg();
 amount=Math.round((+amount||0)*100)/100;
 var _refundMax=Math.max(0,Math.round((+b.paid||0)*100)/100);
 if(!(amount>0)||amount>_refundMax+0.005)
  return Promise.reject(new Error("退款金额 "+money(amount)
   +" 超过这单可退金额 "+money(_refundMax)+"，已拦下没发通道"));
 if(!b.payTradeNo&&!b.payOutTradeNo)
  return Promise.reject(new Error("这单不是真支付，没有交易号可原路退"));
 if(!payReady())
  return Promise.reject(new Error("真支付未开通或配置被改，先在系统设置→真支付恢复配置再退款"));
 var _outRefundNo=refundKey||b._pendingRefundKey
  ||(b.id+"-R"+Math.round(amount*100));
 function _refundRecord(status,note){
  /* 同一退款单号只留一笔流水: 重试不重复记, 成功覆盖待确认 */
  var _ex=(typeof payRecordsAll==="function"?payRecordsAll():[])
   .filter(function(x){return x&&x.outRefundNo===_outRefundNo})[0];
  if(_ex){_ex.status=status;_ex.note=note;_ex.amount=-amount;save();return}
  payRecordAdd({outTradeNo:b.payOutTradeNo||"",tradeNo:b.payTradeNo||"",
   outRefundNo:_outRefundNo,
   method:payMethodCode(b.method),amount:-amount,status:status,
   label:b.label,note:note})}
 function _refundMismatch(d){
  if(!d||typeof d!=="object")return "";
  var _rn=d.outRefundNo||d.refundNo||d.out_refund_no||"";
  if(_rn&&String(_rn)!==String(_outRefundNo))
   return "通道退款单号 "+_rn+" 与本单 "+_outRefundNo+" 不符";
  if(d.outTradeNo&&b.payOutTradeNo
    &&String(d.outTradeNo)!==String(b.payOutTradeNo))
   return "通道商户单号 "+d.outTradeNo+" 与原单不符";
  var _fen=refundResponseFen(d);
  if(_fen!=null&&_fen!==Math.round(amount*100))
   return "通道退款金额 "+money(_fen/100)+" 与应退 "+money(amount)+" 不符";
  return ""}
 function _refundOk(d){
  var _mm=_refundMismatch(d);
  if(_mm)return _refundPending(d,_mm);
  _refundRecord("已退款",(reason||"")+" 退款单号 "+_outRefundNo);
  log("真支付退款",b.id+" "+money(amount)+" "+(reason||"")
   +" 退款单号 "+_outRefundNo);
  return d}
 function _refundPending(d,why){
  _refundRecord("退款待确认","退款单号 "+_outRefundNo
   +(why?" "+why:" 通道状态 "
    +String((d&&(d.refundStatus||d.status))||"无")));
  var e=new Error(why?why+"，已停下没落账，退款单号 "+_outRefundNo
   :"通道退款状态未确认（"
   +String((d&&(d.refundStatus||d.status))||"无状态")
   +"），退款单号 "+_outRefundNo);
  e.pending=true;throw e}
 return payReq("/refund",{mchId:c.mchId,currency:"CNY",
  outTradeNo:b.payOutTradeNo||"",tradeNo:b.payTradeNo||"",
  outRefundNo:_outRefundNo,refundKey:_outRefundNo,
  amountFen:Math.round(amount*100),reason:reason||"退款"})
 .then(function(d){
  var _fail=payBizFailMsg(d);
  if(_fail)throw new Error(_fail); /* 业务失败不能当退款成功落账 */
  if(refundChannelStatusOk(d))return _refundOk(d);
  if(/refund_fail|refund_failed/.test(
     String((d&&d.refundStatus)||"").toLowerCase())
    ||(payStatusOf(d)==="failed"
     &&/refund_fail|refund_failed|failed|fail/.test(
      String((d&&(d.refundStatus||d.status))||"").toLowerCase())))
   throw new Error(d.message||d.msg||"通道退款失败，没落账");
  /* pending/paid/无状态不算退款成功: 查一次单, 查到明确退款成功才落账 */
  return payReq("/query",{mchId:c.mchId,currency:"CNY",
   outTradeNo:b.payOutTradeNo||"",tradeNo:b.payTradeNo||"",
   outRefundNo:_outRefundNo})
  .then(function(q){
   if(refundChannelStatusOk(q))return _refundOk(q);
   return _refundPending(q)})
  .catch(function(e){if(e&&e.pending)throw e;
   return _refundPending(d)})})}
/* ---------- 储值待处理补单 ----------
   在线储值发起前先落 S.rechargePending(单号/会员/金额/赠送/积分)并 flush,
   支付成功先标已支付未入账再入账; 崩溃/关窗/超时后重启扫描:
   已支付未入账直接补入, 待查单按原单号查通道, 不新单号重复收款。
   入账以 pending 状态+流水单号双重幂等。 */
function rechargePendingList(){
 if(!Array.isArray(S.rechargePending))S.rechargePending=[];
 return S.rechargePending}
function rechargeApplyPending(p,tradeNo){
 if(!p||p.status==="已入账")return false;
 ensureMemberCfg();
 var mm2=memberById(p.memberId);
 if(!mm2){p.status="会员不存在待核对";flushSave();return false}
 var outNo=p.outTradeNo||"";
 var already=allMemberLedger()
  .some(function(x){return x&&x.type==="储值"&&outNo
   &&String(x.note||"").indexOf(outNo)>=0});
 if(already){p.status="已入账";p.appliedAt=Date.now();flushSave();return false}
 var ramt=+p.ramt||0,gift=+p.gift||0,rpts=+p.rpts||0;
 var _ledBefore={},_couponBefore={};
 (S.memberLedger||[]).forEach(function(x){_ledBefore[x.id]=1});
 (mm2.coupons||[]).forEach(function(c){_couponBefore[c.id]=1});
 var rp3=p.promoId?(S.memberPromos||[]).filter(function(x){
  return x.id===p.promoId})[0]:null;
 mm2.balance=Math.round(((mm2.balance||0)+ramt+gift)*100)/100;
 mm2.giftBalance=Math.round(((mm2.giftBalance||0)+gift)*100)/100;
 mm2.points=(mm2.points||0)+rpts;
 var _rcEntry=memberLedger(mm2,"储值",ramt,rpts,(p.method||"")
  +(p.modeSnap==="fixed"?"固定储值":"自定义储值")
  +(outNo?" · 储值单 "+outNo:"")
  +(tradeNo?" · 真支付交易号 "+tradeNo:"")
  +(rpts?" · 赠送积分 "+rpts:""));
 if(gift)memberLedger(mm2,"储值赠送",gift,0,
  (rp3?rp3.name+" 储值赠送":"储值赠送"));
 if(rp3&&gift>0)mpRecordUse(rp3,mm2,gift,ramt);
 mm2.rechargeTimes=(mm2.rechargeTimes||0)+1;
 var pkUsed=rcPackFor(ramt,mm2);
 if(pkUsed&&ramt>=pkUsed.amt){
  if(!mm2.packCounts)mm2.packCounts={};
  mm2.packCounts[pkUsed.id]=(mm2.packCounts[pkUsed.id]||0)+1;
  mm2.consumeOrder=pkUsed.consumeOrder||"giftFirst";
  if(pkUsed.firstUsePct>0)mm2.firstUsePct=pkUsed.firstUsePct;
  if(pkUsed.giftDays>0)mm2.giftExpireAt=couponDatePlus(pkUsed.giftDays);
  if(pkUsed.balanceValidDays>0)
   mm2.balanceExpireAt=couponDatePlus(pkUsed.balanceValidDays);
  mm2.lastPackRefundRule=pkUsed.refundRule||"proportional";
  mm2.lastPackInvoice=pkUsed.invoice!==false;
  if(pkUsed.couponId){var pkTpl=(S.coupons||[]).filter(function(c){
     return c.id===pkUsed.couponId})[0];
   if(pkTpl)for(var ci=0;ci<(pkUsed.couponQty||1);ci++){
    issueCouponTo(mm2,pkTpl,pkUsed.name||"储值套餐");
    pkTpl.stock=Math.max(0,(pkTpl.stock||0)-1);
    pkTpl.issued=(pkTpl.issued||0)+1}}
  if(pkUsed.giftDishName)
   memberLedger(mm2,"储值赠菜",0,0,(pkUsed.name||"储值套餐")
    +" 赠"+pkUsed.giftDishName);
  memberLedger(mm2,"储值套餐",0,0,(pkUsed.name||("充"+pkUsed.amt+"送"+pkUsed.gift))
   +(pkUsed.invoice===false?" · 不可开发票":" · 可开发票")
   +(pkUsed.giftDays>0?" · 赠送额"+pkUsed.giftDays+"天有效":""))}
 /* 原笔快照: 退款按这笔的套餐规则/赠送核销, 不套最近套餐 */
 var _pkSnap=(pkUsed&&ramt>=pkUsed.amt)?pkUsed:null;
 p.packId=_pkSnap?_pkSnap.id:"";
 p.refundRule=_pkSnap?(_pkSnap.refundRule||"proportional"):"proportional";
 if(_rcEntry){_rcEntry.pendingId=p.id;_rcEntry.packId=p.packId;
  _rcEntry.refundRule=p.refundRule;_rcEntry.giftAmt=gift;
  _rcEntry.refundedPrincipal=0;_rcEntry.giftClawed=0}
 var rcInviter=p.inviterPhone?S.members.filter(function(x){
   return x.phone===p.inviterPhone&&x.id!==mm2.id})[0]:null;
 (S.memberPromos||[]).forEach(function(pr){
  if(!memberPromoActive(pr)||!memberPromoAudienceOk(pr,mm2)
   ||!mpLimitOk(pr,mm2))return;
  if(pr.type==="储值有礼"&&ramt>=(pr.amt||0)){
   mpGrantCombo(pr,mm2,1,"储值有礼")}
  else if(pr.type==="充值送会员"&&ramt>=(pr.amt||0)&&pr.giftLevel){
   mm2.level=pr.giftLevel;
   if(pr.giftLevelDays>0)
    mm2.levelExpireAt=couponDatePlus(pr.giftLevelDays);
   memberLedger(mm2,"充值送会员",0,0,pr.name+" 送"+pr.giftLevel
    +(pr.giftLevelDays?" "+pr.giftLevelDays+"天":""));
   mpRecordUse(pr,mm2,0,ramt)}
  else if(pr.type==="储值助力返现"&&rcInviter&&pr.cashbackPct>0){
   var cb=Math.round(ramt*pr.cashbackPct)/100;
   [mm2,rcInviter].forEach(function(x){
    x.balance=Math.round(((x.balance||0)+cb)*100)/100;
    x.giftBalance=Math.round(((x.giftBalance||0)+cb)*100)/100;
    memberLedger(x,"储值助力返现",cb,0,pr.name)});
   mpRecordUse(pr,mm2,cb*2,ramt)}
  else if(pr.type==="储值分销"&&rcInviter&&pr.commissionPct>0){
   var cm=Math.round(ramt*pr.commissionPct)/100;
   rcInviter.balance=Math.round(((rcInviter.balance||0)+cm)*100)/100;
   rcInviter.giftBalance=Math.round(((rcInviter.giftBalance||0)+cm)*100)/100;
   memberLedger(rcInviter,"储值分销佣金",cm,0,pr.name+" · "+mm2.name+"储值");
   mpRecordUse(pr,mm2,cm,ramt)}});
 if(p.commission)mm2.commissionPerson=p.commission;
 /* 活动奖励逐笔关联: 本笔产生的新流水/新券记到 pending 与原流水,
    退款时按比例回收, 不留奖励白拿 */
 p.grantLedgerIds=(S.memberLedger||[]).filter(function(x){
  return !_ledBefore[x.id]&&x!==_rcEntry}).map(function(x){return x.id});
 p.grantCouponIds=(mm2.coupons||[]).filter(function(c){
  return !_couponBefore[c.id]}).map(function(c){return c.id});
 if(_rcEntry){_rcEntry.grantLedgerIds=p.grantLedgerIds.slice();
  _rcEntry.grantCouponIds=p.grantCouponIds.slice()}
 p.status="已入账";p.tradeNo=tradeNo||p.tradeNo||"";
 p.appliedAt=Date.now();
 if(outNo)payRecordUpdate(outNo,{status:"已支付",tradeNo:p.tradeNo});
 flushSave();
 return true}
var _rcRecoverBusy=false;
function rechargeRecoverPending(){
 if(_rcRecoverBusy||!window.S)return Promise.resolve(0);
 var list=rechargePendingList().filter(function(p){
  return p&&["待支付","待查单","已支付未入账"].indexOf(p.status)>=0});
 if(!list.length)return Promise.resolve(0);
 _rcRecoverBusy=true;
 var done=0,chain=Promise.resolve();
 list.forEach(function(p){
  chain=chain.then(function(){
   if(p.status==="已支付未入账"){
    if(rechargeApplyPending(p,p.tradeNo))done++;
    return}
   if(!payReady()||!p.outTradeNo)return;
   var c=ensurePayCfg();
   return payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:p.outTradeNo,
    tradeNo:p.tradeNo||""}).then(function(q){
    var st=payStatusOf(q);
    if(st==="paid"){
     var fen=typeof payResponseFen==="function"?payResponseFen(q):null;
     if(fen==null||fen!==Math.round((+p.ramt||0)*100)){
      p.status="金额异常待核对";p.note=fen==null?"渠道响应缺金额字段":"渠道金额分 "+fen;flushSave();return}
     p.status="已支付未入账";p.tradeNo=q.tradeNo||q.transactionId||"";
     payRecordUpdate(p.outTradeNo,{status:"已支付未入账",tradeNo:p.tradeNo});
     flushSave();
     if(rechargeApplyPending(p,p.tradeNo))done++}
    else if(st==="failed"){
     p.status="支付失败";
     payRecordUpdate(p.outTradeNo,{status:"支付失败"});flushSave()}
   }).catch(function(){})})});
 return chain.then(function(){
  _rcRecoverBusy=false;
  var left=rechargePendingList().filter(function(p){
   return p&&["待支付","待查单","已支付未入账","金额异常待核对"]
    .indexOf(p.status)>=0}).length;
  if(done){try{render()}catch(e){}
   toast("储值补单完成 "+done+" 笔，已入会员余额")}
  else if(left)toast("有 "+left+" 笔储值待查单，先查原单号不要重复收款");
  return done}).catch(function(){_rcRecoverBusy=false;return done})}
function payCollect(amount,method,label,authCode,onQr,onStatus,opts){
 opts=opts||{};
 var c=ensurePayCfg();
 var code=payMethodCode(method);
 if(authCode){
  if(/^1[0-5]\d{16}$/.test(authCode))code="wechat";
  else if(/^2[5-9]\d{14,22}$/.test(authCode))code="alipay";
  else return Promise.reject(new Error("付款码不对，重新扫客人付款码"))}
 /* 单号由调用方预生成并先落待处理记录: 崩溃/超时重试复用同一单号查单,
    不生成新单号让客人付两次 */
 var outTradeNo=opts.outTradeNo||("DSCJ"+Date.now().toString(36).toUpperCase()
  +Math.random().toString(36).slice(2,8).toUpperCase());
 var amountFen=Math.round(amount*100);
 ensurePayCfg();
 if(!payRecordsAll().some(function(x){return x.outTradeNo===outTradeNo}))
  payRecordAdd(Object.assign({outTradeNo:outTradeNo,tradeNo:"",method:code,
   amount:amount,amountFen:amountFen,status:"待支付",label:label},
   opts.pending||{}));
 else payRecordUpdate(outTradeNo,{status:"待支付"});
 flushSave();
 if(onStatus)onStatus(authCode?"正在扣款…":"正在生成收款码…");
 var deadline=Date.now()+c.timeoutSec*1000,tradeNo="";
 function errWith(code2,msg){var e=new Error(msg);e.code=code2;
  e.outTradeNo=outTradeNo;return e}
 function paidResolve(q,resolve){
  var fen=typeof payResponseFen==="function"?payResponseFen(q):null;
  if(fen==null||fen!==amountFen){
   payRecordUpdate(outTradeNo,{status:"金额异常待核对",
    note:fen==null?("渠道响应缺金额字段，应收分 "+amountFen):("渠道金额分 "+fen+"，应收分 "+amountFen)});flushSave();
   resolve({tradeNo:q.tradeNo||q.transactionId||tradeNo,
    outTradeNo:outTradeNo,method:code,amountMismatch:true});return}
  var tn=q.tradeNo||q.transactionId||tradeNo;
  /* 先落已支付未入账再让调用方入账: 两者之间崩溃, 重启可补单 */
  payRecordUpdate(outTradeNo,{tradeNo:tn,
   status:opts.pending?"已支付未入账":"已支付"});
  flushSave();
  resolve({tradeNo:tn,outTradeNo:outTradeNo,method:code})}
 function queryLoop(resolve,reject){
  payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,tradeNo:tradeNo})
  .then(function(q){
   var st=payStatusOf(q);
   if(st==="paid"){paidResolve(q,resolve);return}
   if(st==="failed"){
    payRecordUpdate(outTradeNo,{tradeNo:tradeNo,status:"支付失败"});
    flushSave();
    reject(errWith("pay_failed",q.message||q.msg||"客人取消或余额不足"));return}
   if(Date.now()>deadline){
    payRecordUpdate(outTradeNo,{status:"待查单"});flushSave();
    reject(errWith("pay_timeout","还没查到到账，先核对客人是否已付，不要重复收款"));return}
   if(onStatus)onStatus("等客人付款…");
   setTimeout(function(){queryLoop(resolve,reject)},2500)})
  .catch(function(){
   if(Date.now()>deadline){
    payRecordUpdate(outTradeNo,{status:"待查单"});flushSave();
    reject(errWith("pay_timeout","查单超时，先核对客人是否已付"));return}
   setTimeout(function(){queryLoop(resolve,reject)},3000)})}
 return payReq("/create",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,
  amountFen:amountFen,method:code,authCode:authCode||"",
  subject:S.store.name+" "+label,storeName:S.store.name})
 .then(function(d){
  tradeNo=d.tradeNo||d.transactionId||"";
  payRecordUpdate(outTradeNo,{tradeNo:tradeNo,status:"待支付"});
  if(onQr&&(d.codeUrl||d.qrCode||d.qrImageUrl))onQr(d,code);
  return new Promise(function(resolve,reject){
   if(payStatusOf(d)==="paid")queryLoop(resolve,reject);
   else setTimeout(function(){queryLoop(resolve,reject)},2000)})})
 .catch(function(e){
  /* 建单响应丢失不等于没扣款: 先按原单号查单再决定 */
  return new Promise(function(resolve,reject){
   payReq("/query",{mchId:c.mchId,currency:"CNY",outTradeNo:outTradeNo,tradeNo:""})
   .then(function(q){
    if(payStatusOf(q)==="paid"){paidResolve(q,resolve);return}
    if(payStatusOf(q)==="failed"){
     payRecordUpdate(outTradeNo,{status:"支付失败",note:e.message||""});
     flushSave();reject(errWith("pay_failed",e.message||"支付失败"));return}
    payRecordUpdate(outTradeNo,{status:"待查单",note:e.message||""});
    flushSave();
    reject(errWith("pay_timeout","下单结果不确定，已按原单号冻结，先查单不要重复收款"))})
   .catch(function(){
    payRecordUpdate(outTradeNo,{status:"待查单",note:e.message||""});
    flushSave();
    reject(errWith("pay_timeout","下单结果不确定，已按原单号冻结，先查单不要重复收款"))})})})}
/* T181 平台对账: 真平台自动下载未接通(无真通道), 先做平台账单 CSV 导入与本地
   payRecords 按商户单号/平台交易号+金额(分)逐笔比对, 差异清单列出, 不静默 */
function payReconSplitLine(line,delim){
 var out=[],cur="",q=false;
 for(var i=0;i<line.length;i++){var ch=line[i];
  if(q){if(ch==='"'){if(line[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
  else if(ch==='"')q=true;
  else if(ch===delim){out.push(cur.trim());cur=""}
  else cur+=ch}
 out.push(cur.trim());return out}
function payReconParseCsv(text){
 var lines=String(text||"").replace(/^\uFEFF/,"").split(/\r?\n/)
  .filter(function(x){return x.trim()});
 if(!lines.length)return{rows:[],error:"账单内容是空的"};
 var delim=lines[0].indexOf("\t")>=0?"\t":lines[0].indexOf(";")>=0&&lines[0].indexOf(",")<0?";":",";
 var head=payReconSplitLine(lines[0],delim).map(function(h){
  return h.replace(/^"|"$/g,"").trim()});
 var alias={outTradeNo:["outTradeNo","out_trade_no","商户订单号","商户单号","订单号","outtradeno"],
  tradeNo:["tradeNo","trade_no","transactionId","transaction_id","平台交易号","交易号","微信订单号","支付宝交易号","tradeno"],
  amountFen:["amountFen","amount_fen","金额分","amountfen"],
  amount:["amount","金额","交易金额","实收金额","totalAmount","total_amount","订单金额"],
  status:["status","状态","交易状态","支付状态"]};
 var col={};
 Object.keys(alias).forEach(function(k){
  col[k]=head.findIndex(function(h){
   return alias[k].some(function(a){return a.toLowerCase()===h.toLowerCase()})})});
 var hasHead=col.outTradeNo>=0||col.tradeNo>=0||col.amount>=0||col.amountFen>=0;
 if(!hasHead)col={outTradeNo:0,tradeNo:1,amount:2,status:3,amountFen:-1};
 var rows=[];
 lines.slice(hasHead?1:0).forEach(function(line,li){
  var f=payReconSplitLine(line,delim);
  var get=function(k){return col[k]>=0?(f[col[k]]||""):""};
  var fen=null;
  if(get("amountFen")!==""&&isFinite(+get("amountFen")))fen=Math.round(+get("amountFen"));
  else if(get("amount")!==""&&isFinite(parseFloat(String(get("amount")).replace(/[¥,元\s]/g,""))))
   fen=Math.round(parseFloat(String(get("amount")).replace(/[¥,元\s]/g,""))*100);
  rows.push({line:li+(hasHead?2:1),outTradeNo:get("outTradeNo"),
   tradeNo:get("tradeNo"),amountFen:fen,status:get("status")})});
 return{rows:rows,error:""}}
function payReconLocalFen(r){
 if(r.amountFen!=null&&isFinite(+r.amountFen))return Math.round(+r.amountFen);
 return Math.round((+r.amount||0)*100)}
function payReconStatusKind(s){
 s=String(s||"").toLowerCase();
 if(/退款|refunded|refund/.test(s))return"refund";
 if(/失败|关闭|取消|fail|closed|cancel/.test(s))return"failed";
 if(/已支付|支付成功|已到账|paid|success/.test(s))return"paid";
 if(/待支付|待查单|pending|processing/.test(s))return"pending";
 return""}
function payReconcileCsv(text){
 if(typeof payAdminOk==="function"&&!payAdminOk())
  return{ok:false,error:"平台对账仅老板/店长可做"};
 var parsed=payReconParseCsv(text);
 if(parsed.error)return{ok:false,error:parsed.error};
 var locals=payRecordsAll().slice();
 /* 同一商户单号可有多条流水(收款+退款), 逐条匹配不能按单号覆盖;
    旧逻辑 byOut 覆盖+金额取绝对值+不看状态: 平台已退款/失败/重复行
    金额相同全算对上, 对账形同虚设。 */
 var diffs=[],matched=0,seenLocal={};
 function locKey(r){return r.id!=null?String(r.id)
  :(r.outTradeNo||"")+"|"+(r.tradeNo||"")+"|"+(r.status||"")+"|"+payReconLocalFen(r)}
 parsed.rows.forEach(function(pr){
  if(!pr.outTradeNo&&!pr.tradeNo){
   diffs.push({kind:"平台行缺单号",line:pr.line,detail:"第"+pr.line+"行没有商户单号也没有平台交易号，无法比对"});return}
  var prKind=payReconStatusKind(pr.status);
  var cands=locals.filter(function(r){
   return (pr.outTradeNo&&String(r.outTradeNo||"")===pr.outTradeNo)
    ||(pr.tradeNo&&String(r.tradeNo||"")===pr.tradeNo)});
  if(!cands.length){diffs.push({kind:"平台有本地无",outTradeNo:pr.outTradeNo,
    tradeNo:pr.tradeNo,amountFen:pr.amountFen,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 本地没有记录，查是否漏记账/别店单"});return}
  var unused=cands.filter(function(r){return!seenLocal[locKey(r)]});
  if(!unused.length){
   diffs.push({kind:"平台重复行",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    amountFen:pr.amountFen,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 重复出现，本地只有 "
     +cands.length+" 条流水，查是否重复收款/账单重复导入"});return}
  var loc=unused.filter(function(r){
    return prKind&&payReconStatusKind(r.status)===prKind})[0]||unused[0];
  seenLocal[locKey(loc)]=1;
  var bad=false,locKind=payReconStatusKind(loc.status);
  if(pr.outTradeNo&&loc.outTradeNo&&pr.outTradeNo!==String(loc.outTradeNo)){
   diffs.push({kind:"商户单号不一致",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台商户单号 "+pr.outTradeNo+" ≠ 本地 "+loc.outTradeNo});bad=true}
  if(pr.tradeNo&&loc.tradeNo&&pr.tradeNo!==String(loc.tradeNo)){
   diffs.push({kind:"平台交易号不一致",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台交易号 "+pr.tradeNo+" ≠ 本地 "+loc.tradeNo});bad=true}
  if(prKind&&locKind&&prKind!==locKind){
   diffs.push({kind:"状态不一致",outTradeNo:pr.outTradeNo||loc.outTradeNo,
    tradeNo:pr.tradeNo||loc.tradeNo,
    detail:"平台状态「"+(pr.status||"")+"」≠ 本地状态「"+(loc.status||"")
     +"」，单号 "+(pr.outTradeNo||loc.outTradeNo)+" 逐笔核对"});bad=true}
  if(pr.amountFen==null){
   diffs.push({kind:"平台行缺金额",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 没有金额，无法核金额"});bad=true}
  else{
   var lf=payReconLocalFen(loc);
   /* 退款行平台金额可正可负, 两边都是退款才比绝对值; 其余带符号比 */
   var amtOk=(prKind==="refund"&&locKind==="refund")
    ?Math.abs(pr.amountFen)===Math.abs(lf):pr.amountFen===lf;
   if(!amtOk){
    diffs.push({kind:"金额不一致",outTradeNo:pr.outTradeNo||loc.outTradeNo,
     tradeNo:pr.tradeNo||loc.tradeNo,amountFen:pr.amountFen,localFen:lf,
     detail:"平台 "+money(pr.amountFen/100)+" 元 ≠ 本地 "+money(lf/100)
      +" 元（差 "+money((pr.amountFen-lf)/100)+" 元）"});bad=true}}
  if(!bad)matched++});
 locals.forEach(function(r){
  if(seenLocal[locKey(r)])return;
  if(["已支付","已退款","已支付未记账"].indexOf(r.status)<0)return;
  diffs.push({kind:"本地有平台无",outTradeNo:r.outTradeNo||"",tradeNo:r.tradeNo||"",
   localFen:payReconLocalFen(r),
   detail:"本地单 "+(r.outTradeNo||r.tradeNo)+"（"+r.status+" "+money(payReconLocalFen(r)/100)
    +" 元）平台账单里没有，查账单日期范围/是否未到账"})});
 var res={ok:true,at:localToday()+" "+nowT(),total:parsed.rows.length,
  matched:matched,diffCount:diffs.length,diffs:diffs.slice(0,500)};
 S.payReconLast={at:res.at,total:res.total,matched:matched,
  diffCount:diffs.length,diffs:diffs.slice(0,200)};
 log("平台对账","导入平台账单 "+res.total+" 笔，对上 "+matched+" 笔，差异 "+diffs.length+" 笔");
 save();return res}
function payReconHtml(){
 var r=S.payReconLast;if(!r)return "";
 return '<div id="payReconBox" style="margin-top:10px;border:1.5px solid '
  +(r.diffCount?"#c93b32":"#00a870")+';border-radius:12px;padding:10px 14px">'
  +'<b>上次对账 '+esc(r.at)+'：平台账单 '+r.total+' 笔，对上 '+r.matched
  +' 笔，差异 '+r.diffCount+' 笔</b>'
  +(r.diffs&&r.diffs.length?r.diffs.map(function(d){
    return '<div style="padding:4px 0;border-top:1px solid var(--line)"><span class="badge b-busy">'
     +esc(d.kind)+'</span> '+esc(d.detail||"")+'</div>'}).join("")
   :'<div class="muted">没有差异，平台与本地逐笔对上。</div>')
  +(r.diffCount>(r.diffs||[]).length?'<div class="muted">差异太多，只列前 '
    +(r.diffs||[]).length+' 笔，共 '+r.diffCount+' 笔</div>':"")
  +'</div>'}
function payAdminOk(){try{var r=currentRoleName();
 return r==="集团总经理"||r==="老板"||r==="店长"}catch(e){return false}}/*auditD-pay*/
function payGatewayCardHtml(){
 var c=ensurePayCfg();
 var ready=payReady();
 if(!payAdminOk())return '<div class="card" id="payGatewayCard"><h3>真支付（微信 / 支付宝）</h3>'
  +'<p class="muted">当前状态：<b>'+(ready?"已开通":"未开通")+'</b> · 支付设置仅老板/店长可查看修改</p></div>';
 return '<div class="card" id="payGatewayCard"><h3>真支付（微信 / 支付宝）</h3>'
  +'<p class="muted">开通后结账扫客人付款码或出示收款码，通道确认到账才结账，'
  +'退款原路退回。费率按服务商给的填（千分之几），只做记录。'
  +(ready?'当前状态：<b style="color:#00a870">已开通</b>'
    :'当前状态：<b>未开通</b>，结账微信/支付宝按线下已收款记账')+"</p>"
  +'<label class="switch"><input type="checkbox" id="pg-enabled"'
  +(c.enabled?" checked":"")+'> 开通真支付</label>'
  +'<div class="cols"><label class="f"><span>通道</span>'
  +'<select id="pg-mode" aria-label="支付通道">'
  +'<option value="provider"'+(c.mode==="provider"?" selected":"")+'>聚合支付服务商接口</option>'
  +'<option value="cloud"'+(c.mode==="cloud"?" selected":"")+'>点食成金云端代签（云端开通商户）</option>'
  +'</select></label>'
  +'<label class="f"><span>服务商接口地址</span><input id="pg-url" value="'
  +esc(c.apiUrl)+'" placeholder="https://服务商接口域名" aria-label="支付接口地址"></label>'
  +'<label class="f"><span>商户号</span><input id="pg-mch" value="'
  +esc(c.mchId)+'" placeholder="服务商给的商户号" aria-label="支付商户号"></label>'
  +'<label class="f"><span>接口密钥</span><input id="pg-secret" type="password" value="" '
  +'placeholder="'+(c.secret?"已保存，不回显；要改才填新的":"服务商给的密钥")
  +'" aria-label="支付接口密钥" autocomplete="off"></label>'
  +'<label class="f"><span>签名方式</span><select id="pg-sign" aria-label="支付签名方式">'
  +'<option value="md5"'+(c.signType==="md5"?" selected":"")+'>MD5（参数排序+key， 大写）</option>'
  +'<option value="none"'+(c.signType==="none"?" selected":"")+'>不签名（接口自带鉴权）</option>'
  +'</select></label>'
  +'<label class="f"><span>费率（千分之）</span><input id="pg-rate" type="number" step="0.1" min="0" value="'
  +esc(c.rate)+'" aria-label="支付费率"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="pay-gateway-save">保存真支付设置</button>'
  +'<button class="btn" data-act="pay-gateway-test">测试接口连接</button>'
  +'<span class="muted" id="pg-msg"></span></div>'
  +'<p class="muted" style="margin-top:10px">接口约定（给服务商/云端对接）：'
  +'POST 接口地址/create 下单（mchId、outTradeNo、amountFen 分、method wechat/alipay、'
  +'authCode 付款码可空、subject、sign），返回 tradeNo、codeUrl 收款码、status；'
  +'POST /query 查单返回 status=paid/pending/failed；POST /refund 退款；POST /close 关单。'
  +'云端代签模式由云端保管微信/支付宝商户证书签名，本机不存证书，要先云端登录。</p>'
  +(S.payRecords.length
   ?'<h3 style="margin-top:16px">真支付记录</h3>'
    +S.payRecords.slice(0,8).map(function(r){
      return '<div class="row" style="padding:7px 0;border-top:1px solid var(--line)">'
       +'<span class="badge '+(r.status==="已支付"?"b-free"
         :r.status==="已退款"?"b-res":"b-busy")+'">'+esc(r.status)+"</span>"
       +'<span class="grow">'+esc(r.label||"")+" · "
       +(r.method==="alipay"?"支付宝":"微信")+" · "+esc(r.time)
       +(r.tradeNo?'<br><span class="muted">交易号 '+esc(r.tradeNo)+"</span>":"")
       +'</span><b class="money">'+money(r.amount)+"</b></div>"}).join("")
   :'<p class="muted" style="margin-top:10px">暂无真支付记录，开通后每笔到账/退款都记在这里。</p>')
  +'<h3 style="margin-top:16px">平台账单对账</h3>'
  +'<p class="muted">真平台自动下载账单还没接通（要真通道开通后对接）；现在从服务商/微信/支付宝商户后台下载账单 CSV 导入这里，'
  +'按商户单号/平台交易号和金额与本地真支付记录逐笔比对，差异逐条列出。CSV 要有表头：商户订单号,平台交易号,金额,状态（金额单位元；也认 amountFen 分）。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px"><label class="btn pri">导入平台账单 CSV'
  +'<input type="file" id="pay-recon-file" accept=".csv,.tsv,.txt" style="display:none"></label>'
  +'<button class="btn" data-act="pay-recon-run">用下面粘贴的内容对账</button></div>'
  +'<label class="f" style="margin-top:8px"><span>或粘贴平台账单 CSV 内容</span>'
  +'<textarea id="pay-recon-text" rows="4" placeholder="商户订单号,平台交易号,金额,状态"></textarea></label>'
  +payReconHtml()
  +"</div>"}

/* ---------- 工具模块：计算器/截图/向日葵远程/输入法/解压/IP修改/浏览器/音乐/微信/驱动 ----------
   网页里能真做的（计算器、截图、改打印机IP记录）直接做；
   本地 exe（向日葵/搜狗/7-Zip/Chrome/酷狗/微信/驱动）网页不能直接启动，给官方打开/下载入口，不假装已启动。 */
var toolSel="",calcExpr="",calcHist=[],ipSelId="",shotUrl="",remotePass="";
var netBusy=false,netResults=null,qrGen={type:"text",text:"",size:320,label:"",done:""},
 barGen={type:"ean13",code:"690123456789",label:"",done:"",copies:12,size:50},
 barPrintMode=false,notePrintMode=false,
 noteSelId="",logKind="all",wxBusy=false,wxData=null,wxErr="",cacheInfo=null,
 diskInfo=null,diskBusy=false,diskErr=false;
function toolCopy(txt,msg){
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(txt).then(function(){toast(msg||"已复制")},
   function(){toast("复制没成功，手动选文字复制")});
 else toast("复制失败")}
function toolDownloadUrl(url,name){
 var a=document.createElement("a");a.href=url;a.download=name;
 document.body.appendChild(a);a.click();a.remove()}
var TOOLS=[
 ["receipt","单据","结账单/预结单/后厨单等每张单据，字段大小内容排序",""],
 ["calc","计算器","加减乘除、百分比，带历史记录",""],
 ["shot","截图","截当前页面，保存成图片",""],
 ["remote","远程协助","向日葵远程，填识别码给客服","向日葵"],
 ["ime","输入法","搜狗 / 微软拼音 / 系统触摸输入法",""],
 ["zip","解压软件","7-Zip 解 zip / rar / 7z",""],
 ["ip","IP修改","改打印机 IP、网关，同步打印设置",""],
 ["chrome","Google浏览器","Chrome 下载入口、打开网址",""],
 ["music","音乐","连接酷狗音乐听歌","酷狗"],
 ["wechat","微信","微信电脑版下载、扫码登录",""],
 ["driver","驱动","打印机驱动按品牌下载安装",""],
 ["net","网络测试","测外网通不通、延迟多少，附 连通测试 命令",""],
 ["qrgen","二维码生成","网址 / WiFi / 电话生成二维码下载",""],
 ["barcode","条码生成","EAN-13 / Code39 条码生成打印下载",""],
 ["note","记事本","交接班、采购清单，随手记随手存",""],
 ["links","常用网址","商家后台一键打开，可自己加",""],
 ["sysinfo","系统信息","本系统存储剩余容量、浏览器、屏幕、网络一览",""],
 ["cache","清理缓存","清浏览器缓存，不动营业数据",""],
 ["logexp","日志导出","操作日志、账号记录导出文件",""],
 ["weather","天气","查城市实时天气和未来7天",""],
 ["softcenter","软件中心","酷狗/搜狗/向日葵/微信/浏览器/解压/Office 一键安装",""],
 ["dianbao","点菜宝","各品牌点菜宝对接、基站设置",""]];
function toolLink(url,label,pri){
 return '<a class="btn'+(pri?" pri":"")+'" href="'+esc(safeLink(url)||"#")+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>'}
function vTools(){
 if(toolSel==="barcode"&&barPrintMode)return barcodePrintHtml();
 if(toolSel==="note"&&notePrintMode)return notePrintHtml();
 /* 点哪个工具直接进入那个工具界面，不在下面再选一次 */
 var cur=TOOLS.filter(function(t){return t[0]===toolSel})[0];
 if(cur){
  return '<div class="sec-title"><b>工具 · '+cur[1]+'</b></div>'
   +'<div class="row" style="margin-bottom:14px">'
   +'<button class="btn big" data-act="tool-back">← 返回工具列表</button></div>'
   +'<div class="card" id="toolDetail">'+toolDetailHtml()+'</div>'}
 return '<div class="sec-title"><b>工具</b></div>'
  +'<div class="tool-grid">'+TOOLS.map(function(t){
    return '<button class="tool-card" data-act="tool-open" data-v="'+t[0]
     +'"><span class="tag">'+t[3]+'</span>'
     +'<div class="mic">'+icon(t[0])+'</div><b>'+t[1]+'</b></button>'}).join("")
  +'</div>'}
/* ----- 计算器：自己写解析，不用 eval ----- */
function calcEval(src){
 var s=String(src||"").replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/\s/g,"");
 if(!s)return null;
 var i=0;
 function peek(){return s.charAt(i)}
 function parseExpr(){var v=parseTerm();
  while(peek()==="+"||peek()==="-"){var op=s.charAt(i++);var r=parseTerm();
   if(v==null||r==null)return null;v=op==="+"?v+r:v-r}
  return v}
 function parseTerm(){var v=parseFactor();
  while(peek()==="*"||peek()==="/"){var op=s.charAt(i++);var r=parseFactor();
   if(v==null||r==null)return null;
   if(op==="/"){if(r===0)return null;v=v/r}else v=v*r}
  return v}
 function parseFactor(){
  if(peek()==="-"){i++;var n=parseFactor();return n==null?null:-n}
  if(peek()==="+"){i++;return parseFactor()}
  var v;
  if(peek()==="("){i++;v=parseExpr();if(peek()!==")")return null;i++}
  else{var m=s.slice(i).match(/^\d*\.?\d+/);if(!m)return null;i+=m[0].length;v=parseFloat(m[0])}
  while(peek()==="%"){i++;v=v/100}
  return v}
 var out=parseExpr();
 if(out==null||i!==s.length||!isFinite(out))return null;
 return out}
function calcFmt(n){
 if(n==null||!isFinite(n))return "—";
 var r=Math.round(n*1e10)/1e10;
 if(Math.abs(r)>=1e15||(r!==0&&Math.abs(r)<1e-9))return String(r);
 return r.toLocaleString("zh-CN",{maximumFractionDigits:10})}
function calcHtml(){
 var res=calcEval(calcExpr);
 var keys=["C","⌫","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","±","0",".","="];
 return '<h3>计算器</h3><div class="calc-wrap"><div>'
  +'<div class="calc-box"><div class="calc-screen">'
  +'<div class="calc-expr">'+esc(calcExpr||"0")+'</div>'
  +'<div class="calc-res">'+(calcExpr?calcFmt(res):"0")+'</div></div>'
  +'<div class="calc-keys">'+keys.map(function(k){
     var cls=k==="="?" eq":("C⌫%÷×−+±".indexOf(k)>=0?" op":"");
     return '<button class="calc-key'+cls+'" data-act="calc-key" data-v="'+k+'" aria-label="计算器 '+k+'">'+k+'</button>'}).join("")
  +'</div></div>'
  +'<div class="row" style="margin-top:14px"><button class="btn pri" data-act="calc-copy">复制结果</button>'
  +'<button class="btn" data-act="calc-clear">清空</button></div></div>'
  +'<div><h3 style="margin-bottom:8px">计算记录</h3>'
  +(calcHist.length?'<div class="calc-hist">'+calcHist.map(function(x){
      return '<div><span class="grow">'+esc(x.expr)+' = <b>'+esc(x.res)+'</b></span>'
       +'<button class="mini" data-act="calc-hist" data-v="'+esc(x.res.replace(/,/g,""))+'">用这个数</button></div>'}).join("")
     +'</div><div class="row" style="margin-top:12px"><button class="btn" data-act="calc-hist-clear">清记录</button></div>'
    :'<p class="muted">暂无记录</p>')
  +'<p class="muted" style="margin-top:14px"></p>'
  +'</div></div>'}
function calcPress(k){
 if(k==="C"){calcExpr=""}
 else if(k==="⌫"){calcExpr=calcExpr.slice(0,-1)}
 else if(k==="="){var r=calcEval(calcExpr);
  if(r==null){toast("这个式子算不出来，检查一下");return}
  calcHist.unshift({expr:calcExpr,res:calcFmt(r)});calcHist=calcHist.slice(0,30);
  calcExpr=String(Math.round(r*1e10)/1e10)}
 else if(k==="±"){
  var m=calcExpr.match(/(\d*\.?\d+%?)$/);
  if(m){var before=calcExpr.slice(0,calcExpr.length-m[0].length);
   calcExpr=before.endsWith("(-")&&calcExpr.endsWith(")")
    ?before.slice(0,-2)+m[0].slice(0,-1)
    :before+"(-"+m[0]+")"}
  else if(!calcExpr)calcExpr="(-"}
 else if("÷×−+%".indexOf(k)>=0){
  if(!calcExpr&&k!=="−")return;
  if(/[÷×−+%]$/.test(calcExpr))calcExpr=calcExpr.slice(0,-1);
  calcExpr+=k}
 else if(k==="."){
  var seg=calcExpr.split(/[÷×−+()%]/).pop();
  if(seg.indexOf(".")>=0)return;
  calcExpr+=(seg===""?"0.":".")}
 else{ /* 数字 */
  if(calcExpr==="0")calcExpr=k;else calcExpr+=k}
 render()}
/* ----- 截图：全屏/区域框选，保存后列表可删 -----
   电脑版存「图片/点食成金截图」文件夹（主进程），网页版存本机列表并下载一份。 */
var shotListCache=null,shotListDir="",shotListLoading=false;
function shotName(){
 var d=new Date(),pad=function(n){return (n<10?"0":"")+n};
 return "点食成金截图-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())
  +"-"+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())
  +"-"+Math.floor(Math.random()*900+100)+".png"}
function shotWebList(){
 try{var a=JSON.parse(localStorage.getItem("dscj-shots")||"[]");return Array.isArray(a)?a:[]}
 catch(e){return[]}}
function shotWebSaveList(a){
 try{localStorage.setItem("dscj-shots",JSON.stringify(a.slice(0,12)));return true}
 catch(e){return false}}
function shotRefreshList(){
 if(shotListLoading)return;shotListLoading=true;
 var done=function(items,dir){shotListLoading=false;shotListCache=items;shotListDir=dir||"";
  if(view==="tools"&&toolSel==="shot")render()};
 if(window.dscjTools&&dscjTools.shotList){
  dscjTools.shotList().then(function(r){
   done(r&&r.ok?(r.items||[]):[],r&&r.dir||"")}).catch(function(){done([],"")});
 }else done(shotWebList(),"本机浏览器（下载的图片在下载文件夹）")}
function shotHtml(){
 if(shotListCache===null&&!shotListLoading)setTimeout(shotRefreshList,0);
 var items=shotListCache||[];
 return '<h3>截图</h3>'
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="tool-shot">全屏截图</button>'
  +'<button class="btn big" data-act="tool-shot-region">区域截图</button>'
  +(shotUrl?'<button class="btn" data-act="tool-shot-copy">复制截图</button>':"")
  +((window.dscjTools&&dscjTools.shotOpenFolder)
    ?'<button class="btn" data-act="tool-shot-folder">打开截图文件夹</button>':"")
  +'</div>'
  +(shotListDir?'<p class="muted" style="margin-top:10px">保存位置：'+esc(shotListDir)+'</p>':"")
  +(shotUrl?'<div class="shot-preview"><img src="'+shotUrl+'" alt="刚截的页面截图预览"></div>':"")
  +'<h3 style="margin-top:18px">我的截图'+(items.length?"（"+items.length+" 张）":"")+'</h3>'
  +(items.length
   ?'<div class="shot-list">'+items.map(function(it){
      return '<div class="shot-item">'
       +(it.dataUrl?'<img src="'+it.dataUrl+'" alt="'+esc(it.name)+'">':"")
       +'<div class="shot-meta"><b>'+esc(it.name)+'</b>'
       +(it.size?'<span class="muted">'+Math.max(1,Math.round(it.size/1024))+" KB</span>":"")
       +'</div><div class="row">'
       +(it.dataUrl?'<a class="btn" href="'+it.dataUrl+'" download="'+esc(it.name)+'">保存一份</a>':"")
       +'<button class="btn danger" data-act="tool-shot-del" data-v="'+esc(it.name)+'">删除</button>'
       +'</div></div>'}).join("")+'</div>'
   :'<p class="muted">暂无截图</p>')
}
function shotSave(canvas){
 shotUrl=canvas.toDataURL("image/png");
 var name=shotName();
 if(window.dscjTools&&dscjTools.shotSave){
  dscjTools.shotSave(shotUrl,name).then(function(r){
   if(r&&r.ok){shotListCache=null;render();toast("截图已保存："+r.path)}
   else{toolDownloadUrl(shotUrl,name);render();toast("截图已下载保存")}
  }).catch(function(){toolDownloadUrl(shotUrl,name);render();toast("截图已下载保存")});
  return}
 var a=shotWebList();
 a.unshift({name:name,size:Math.round(shotUrl.length*3/4),mtime:Date.now(),dataUrl:shotUrl});
 if(!shotWebSaveList(a)){a=a.slice(0,4);shotWebSaveList(a)}
 shotListCache=null;
 toolDownloadUrl(shotUrl,name);
 render();toast("截图已保存，列表里可删除")}
function shotDelete(name){
 if(window.dscjTools&&dscjTools.shotDelete){
  dscjTools.shotDelete(name).then(function(r){
   shotListCache=null;
   if(shotUrl&&shotListCache===null)shotUrl="";
   render();toast(r&&r.ok?"截图已删除":"删除没成功")})
  .catch(function(){toast("删除没成功")});
  return}
 var a=shotWebList().filter(function(it){return it.name!==name});
 shotWebSaveList(a);shotListCache=null;shotUrl="";
 render();toast("截图已删除")}
/* 区域框选：在刚截的全屏图上拖框，确定后裁剪保存 */
function shotRegionPick(fullCanvas){
 var url=fullCanvas.toDataURL("image/png");
 var ov=document.createElement("div");ov.id="shotRegionOv";
 ov.style.cssText="position:fixed;inset:0;z-index:99999;background:#111;cursor:crosshair;touch-action:none";
 ov.innerHTML='<img alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none">'
  +'<div id="shotRegionBox" style="position:absolute;border:2px solid #e3c98f;background:rgba(227,201,143,.18);display:none;pointer-events:none"></div>'
  +'<div style="position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:rgba(20,18,12,.92);padding:10px 14px;border-radius:14px">'
  +'<span style="color:#fff3cf;font-size:16px">拖动框选要截的区域</span>'
  +'<button class="btn pri" id="shotRegionOk" disabled>确定截图</button>'
  +'<button class="btn" id="shotRegionCancel">取消</button></div>';
 ov.querySelector("img").src=url;
 document.body.appendChild(ov);
 var box=ov.querySelector("#shotRegionBox"),ok=ov.querySelector("#shotRegionOk");
 var start=null,rect=null;
 function pos(e){var t=e.touches&&e.touches[0]?e.touches[0]:e;return{x:t.clientX,y:t.clientY}}
 function down(e){if(e.target.tagName==="BUTTON")return;start=pos(e);rect=null;
  box.style.display="block";ok.disabled=true;e.preventDefault()}
 function move(e){if(!start)return;var p=pos(e);
  rect={x:Math.min(start.x,p.x),y:Math.min(start.y,p.y),
   w:Math.abs(p.x-start.x),h:Math.abs(p.y-start.y)};
  box.style.left=rect.x+"px";box.style.top=rect.y+"px";
  box.style.width=rect.w+"px";box.style.height=rect.h+"px";e.preventDefault()}
 function up(){if(rect&&rect.w>8&&rect.h>8)ok.disabled=false;start=null}
 ov.addEventListener("mousedown",down);ov.addEventListener("mousemove",move);
 ov.addEventListener("mouseup",up);
 ov.addEventListener("touchstart",down,{passive:false});
 ov.addEventListener("touchmove",move,{passive:false});
 ov.addEventListener("touchend",up);
 ov.querySelector("#shotRegionCancel").onclick=function(){ov.remove();toast("已取消区域截图")};
 ok.onclick=function(){
  if(!rect)return;
  var sx=fullCanvas.width/window.innerWidth,sy=fullCanvas.height/window.innerHeight;
  var cv=document.createElement("canvas");
  cv.width=Math.max(1,Math.round(rect.w*sx));cv.height=Math.max(1,Math.round(rect.h*sy));
  cv.getContext("2d").drawImage(fullCanvas,
   rect.x*sx,rect.y*sy,rect.w*sx,rect.h*sy,0,0,cv.width,cv.height);
  ov.remove();shotSave(cv)}}
function shotFallback(region){
 try{
  var w=Math.min(document.documentElement.scrollWidth,2560);
  var hgt=Math.min(document.documentElement.scrollHeight,4000);
  var clone=document.documentElement.cloneNode(true);
  clone.setAttribute("xmlns","http://www.w3.org/1999/xhtml");
  /* 去掉外链图片/脚本，避免画布被污染导致截图失败 */
  clone.querySelectorAll("img,script,link,iframe,video,canvas").forEach(function(n){n.remove()});
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+hgt+'">'
   +'<foreignObject width="100%" height="100%">'
   +new XMLSerializer().serializeToString(clone)+'</foreignObject></svg>';
  var img=new Image();
  img.onload=function(){
   var cv=document.createElement("canvas");cv.width=w;cv.height=hgt;
   var cx=cv.getContext("2d");cx.fillStyle="#e7e2d5";cx.fillRect(0,0,w,hgt);
   try{cx.drawImage(img,0,0);if(region)shotRegionPick(cv);else shotSave(cv)}
   catch(e){toast("这个浏览器不让网页截图，按 Win+Shift+S 截屏")}
   URL.revokeObjectURL(img.src)};
  img.onerror=function(){toast("截图没成功，按 Win+Shift+S 截屏")};
  img.src=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
 }catch(e){toast("截图没成功，按 Win+Shift+S 截屏")}}
var shotToken=0;
function toolShot(region){
 var my=++shotToken,done=false;
 toast(region?"正在准备区域截图":"正在截图");
 var deliver=function(cv){if(region)shotRegionPick(cv);else shotSave(cv)};
 if(window.dscjTools&&dscjTools.capture){dscjTools.capture().then(function(r){
   if(done)return;done=true;
   if(r&&r.ok&&r.dataUrl){var img=new Image();img.onload=function(){
     var cv=document.createElement("canvas");cv.width=img.width;cv.height=img.height;
     cv.getContext("2d").drawImage(img,0,0);deliver(cv)};
     img.onerror=function(){shotFallback(region)};img.src=r.dataUrl}
   else shotFallback(region)}).catch(function(){if(!done){done=true;shotFallback(region)}});return}
 setTimeout(function(){if(!done&&my===shotToken){done=true;shotFallback(region)}},15000);
 if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia){
  navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"browser"},audio:false})
  .then(function(stream){
   if(done){stream.getTracks().forEach(function(t){t.stop()});return}
   done=true;
   var v=document.createElement("video");v.muted=true;v.srcObject=stream;
   v.onloadedmetadata=function(){v.play().then(function(){
    setTimeout(function(){
     var scale=Math.min(1,2560/v.videoWidth);
     var cv=document.createElement("canvas");
     cv.width=Math.round(v.videoWidth*scale);cv.height=Math.round(v.videoHeight*scale);
     cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height);
     stream.getTracks().forEach(function(t){t.stop()});
     deliver(cv)},350)}).catch(function(){
      stream.getTracks().forEach(function(t){t.stop()});shotFallback(region)})};
  }).catch(function(){if(!done){done=true;shotFallback(region)}});
 }else if(!done){done=true;shotFallback(region)}}
/* ----- 远程协助：向日葵 ----- */
function remoteHtml(){
 var code=S.settings.sunloginCode||"";
 return '<h3>远程协助</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://sunlogin.oray.com/download","向日葵下载",true)
  +'<button class="btn" data-act="go" data-v="service">客服</button></div>'
  +'<div class="grid2" style="margin-top:16px">'
  +'<label class="f"><span>本机识别码</span>'
  +'<input id="tool-remote-code" type="tel" aria-label="本机识别码" value="'+esc(code)+'" placeholder="" inputmode="numeric"></label>'
  +'<label class="f"><span>验证码</span>'
  +'<input id="tool-remote-pass" aria-label="验证码" value="'+esc(remotePass)+'" placeholder="验证码"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="tool-remote-copy">保存识别码</button>'
  +(code?'<span class="badge b-free">已保存识别码 '+esc(code)+'</span>':"")+'</div>'}
/* ----- 输入法 ----- */
function imeHtml(){
 var cur=S.settings.ime||"pinyin";
 return '<h3>输入法</h3>'
  +'<div class="drv-grid">'
  +'<div class="drv-card"><b>搜狗输入法</b>'
  +'<div class="row" style="margin-top:12px">'+toolLink("https://shurufa.sogou.com/","搜狗输入法下载",true)+'</div></div>'
  +'<div class="drv-card"><b>微软拼音</b></div>'
  +'</div>'
  +'<h3 style="margin-top:8px">触摸输入法</h3>'
  +''
  +'<div class="row" style="margin-top:12px"><select id="ime-default" aria-label="默认输入法">'
  +[["pinyin","中文 · 全拼"],["shuangpin","中文 · 双拼"],["wubi","中文 · 五笔"],["hand","中文 · 手写"]].map(function(l){
     return '<option value="'+l[0]+'" '+(cur===l[0]?"selected":"")+">"+l[1]+"</option>"}).join("")
  +'</select><button class="btn pri" data-act="ime-save">保存默认输入法</button>'
  +'<label class="f" style="margin:0"><span>屏幕键盘</span>'
  +'<select id="screen-kb-mode" aria-label="屏幕键盘">'
  +[["auto","自动（触摸屏弹出）"],["on","总是弹出"],["off","关闭（用系统键盘）"]].map(function(o){
     return '<option value="'+o[0]+'" '+(kbScreenMode()===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<input id="ime-test-num" type="number" min="0" step="0.01" placeholder="金额" aria-label="金额小键盘测试" style="width:150px">'
  +'<input id="ime-test" class="grow" placeholder="输入" aria-label="输入法测试"></div>'}
/* ----- 解压 ----- */
function zipHtml(){
 return '<h3>解压软件</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://www.7-zip.org/download.html","7-Zip 下载",true)+'</div>'
}
/* ----- IP修改：改打印机 IP ----- */
function ipPrinter(){
 return S.printers.filter(function(p){return p.id===ipSelId})[0]||S.printers[0]}
function ipHtml(){
 if(!S.printers.length)
  return '<h3>IP修改 · 打印机</h3><p class="muted">暂无打印机</p>'
   +'<div class="row"><button class="btn pri" data-act="go" data-v="printers">打印</button></div>';
 var pr=ipPrinter();ipSelId=pr.id;
 var parts=ipParts(pr.ip)||[192,168,1,101];
 var gw=pr.gateway||(parts[0]+"."+parts[1]+"."+parts[2]+".1");
 return '<h3>IP修改 · 打印机</h3>'
  +''
  +'<div class="grid2" style="margin-top:14px">'
  +'<label class="f"><span>选打印机</span><select id="tool-ip-printer" aria-label="选打印机">'
  +S.printers.map(function(p){
     return '<option value="'+p.id+'" '+(p.id===pr.id?"selected":"")+">"
      +esc((p.code?p.code+" ":"")+p.name+"（"+p.kind+"）· 现在 "+p.ip)+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>当前状态</span><input aria-label="当前状态" value="'+esc(pr.name)+" · "+esc(pr.kind)+" · "
  +(pr.on?"已连接":"未连接")+" · 端口 "+pr.port+'" readonly></label>'
  +'<label class="f"><span>新 IP 地址</span><input id="tool-ip-new" type="tel" aria-label="新 IP 地址" value="'+esc(pr.ip)
  +'" placeholder="" inputmode="decimal"></label>'
  +'<label class="f"><span>网关</span><input id="tool-ip-gw" type="tel" aria-label="网关" value="'+esc(gw)
  +'" placeholder="" inputmode="decimal"></label>'
  +'<label class="f"><span>子网掩码</span><input id="tool-ip-mask" type="tel" aria-label="子网掩码" value="'+esc(pr.mask||"255.255.255.0")+'"></label>'
  +'<label class="f"><span>端口</span><input id="tool-ip-port" aria-label="端口" type="number" value="'+pr.port+'"></label>'
  +'</div>'
  +'<div class="row"><button class="btn pri big" data-act="tool-ip-save">保存新 IP</button>'
  +'<button class="btn" data-act="printer-test" data-id="'+pr.id+'">测试打印</button>'
  +'<button class="btn" data-act="go" data-v="printers">打印</button></div>'
  +'<p class="muted" style="margin-top:14px"></p>'
  +'<h3 style="margin-top:20px">全部打印机 IP</h3>'
  +'<table class="ip-table"><tr><th>编号</th><th>名称</th><th>归类</th><th>IP : 端口</th><th>网关</th><th></th></tr>'
  +S.printers.map(function(p){
     var pp=ipParts(p.ip)||[192,168,1,1];
     return '<tr><td><b>'+esc(p.code||"未编号")+'</b></td><td>'+esc(p.name)+'</td><td>'
      +esc(p.cat||printerCat(p.kind).cat)+" · "+esc(p.kind)+'</td><td>'+esc(p.ip)+":"+p.port+'</td><td>'
      +esc(p.gateway||(pp[0]+"."+pp[1]+"."+pp[2]+".1"))+'</td>'
      +'<td><button class="mini" data-act="tool-ip-pick" data-id="'+p.id+'">改这台</button></td></tr>'}).join("")
  +'</table>'}
/* ----- 浏览器 / 音乐 / 微信 ----- */
function chromeHtml(){
 return '<h3>Google浏览器</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://www.google.com/chrome/","Chrome 下载",true)+'</div>'
  +'<div class="row"><input id="tool-url" class="grow" placeholder="网址" aria-label="网址">'
  +'<button class="btn pri" data-act="tool-open-url">打开网址</button></div>'
}
function musicHtml(){
 return '<h3>音乐</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://www.kugou.com","酷狗音乐",true)+'</div>'
}
function wechatHtml(){
 return '<h3>微信</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://www.wechat.com/en/","微信下载",true)
  +'<button class="btn" data-act="go" data-v="service">联系客服</button></div>'
}
/* ----- 驱动 ----- */
function driverHtml(){
 return '<h3>驱动</h3>'
  +''
  +'<div class="drv-grid">'
  +'<div class="drv-card"><b>芯烨 Xprinter</b>'
  +'<div class="row" style="margin-top:12px">'+toolLink("https://www.xprinter.net/Driver_Download.html","芯烨下载",true)+'</div></div>'
  +'<div class="drv-card"><b>佳博 Gprinter</b>'
  +'<div class="row" style="margin-top:12px">'+toolLink("https://www.gprinter.net/tmqd/","佳博下载",true)+'</div></div>'
  +'<div class="drv-card"><b>得力 Deli</b>'
  +'<div class="row" style="margin-top:12px">'+toolLink("https://nbdeli.com/services/download.html","得力下载",true)+'</div></div>'
  +'<div class="drv-card"><b>爱普生 Epson</b></div>'
  +'</div>'
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="tool-open" data-v="zip">解压软件</button>'
  +'<button class="btn" data-act="tool-open" data-v="ip">IP修改</button>'
  +'<button class="btn" data-act="go" data-v="printers">打印</button></div>'}
/* ----- 网络测试：全部实测，不编数 -----
   外网目标每个连测 4 次，报每次延迟/平均/丢包；DNS 用阿里/腾讯 DoH 真查
   www.baidu.com 解析；公网IP真查 api.ipify.org。浏览器估算值单独标注。
   https 页面测局域网 http 地址会被浏览器拦截（混合内容），明说测不了，
   不把拦截说成设备离线；本地版（http/file）可直接测。 */
function lanBlocked(url){
 return location.protocol==="https:"&&/^http:\/\//i.test(String(url||""))}
function netTargets(){
 return [["百度","https://www.baidu.com/"],
  ["向日葵官网","https://sunlogin.oray.com/"],
  ["点食成金云端",CLOUD_API+"/"]]}
var netPublicIp="",netTestedAt="";
function netProbeTimes(url,tries){
 return new Promise(function(resolve){
  var times=[],n=0;
  var step=function(){
   if(n>=tries){resolve(times);return}
   n++;var t0=Date.now(),done=false;
   var ctrl=window.AbortController?new AbortController():null;
   var timer=setTimeout(function(){
    if(!done){done=true;if(ctrl)ctrl.abort();step()}},4000);
   fetch(url+(url.indexOf("?")>=0?"&":"?")+"_t="+t0+"_"+n,
    {mode:"no-cors",cache:"no-store",signal:ctrl?ctrl.signal:undefined})
   .then(function(){if(!done){done=true;clearTimeout(timer);
     times.push(Date.now()-t0);step()}})
   .catch(function(){if(!done){done=true;clearTimeout(timer);step()}})};
  step()})}
function netDnsProbe(name,url){
 var t0=Date.now();
 var ctrl=window.AbortController?new AbortController():null;
 var timer=setTimeout(function(){if(ctrl)ctrl.abort()},6000);
 return fetch(url,{cache:"no-store",headers:{"Accept":"application/dns-json"},
  signal:ctrl?ctrl.signal:undefined})
  .then(function(r){return r.json()})
  .then(function(j){clearTimeout(timer);
   var ans=(j&&j.Answer)||[];
   return{name:name,url:"查 www.baidu.com 解析",tries:1,
    times:j&&j.Status===0&&ans.length?[Date.now()-t0]:[],
    note:j&&j.Status===0?("解析成功，"+ans.length+" 条记录"
      +(ans[0]&&ans[0].data?"，如 "+ans[0].data:"")):"解析失败"}})
  .catch(function(){clearTimeout(timer);
   return{name:name,url:"查 www.baidu.com 解析",tries:1,times:[],
    note:"连不上或超时"}})}
function netResultsHtml(){
 if(!netResults)return "";
 return netResults.map(function(r){
  var okN=r.times.length,loss=Math.round((r.tries-okN)/r.tries*100);
  var avg=okN?Math.round(r.times.reduce(function(t,v){return t+v},0)/okN):0;
  return '<div class="net-row"><span class="badge '
   +(okN===r.tries?"b-free":okN?"b-busy":"b-off")+'">'
   +(okN===r.tries?"通":okN?"部分通":"不通")+'</span><b>'+esc(r.name)+'</b>'
   +'<span class="muted grow">'+esc(r.note||r.url)+'</span>'
   +(okN?'<span class="ms">'+r.times.join(" / ")+' ms · 平均 '+avg
     +' ms · 丢包 '+loss+'%</span>'
     :'<span class="muted">丢包 100%</span>')+'</div>'}).join("")}
function netHtml(){
 var c=navigator.connection||{};
 var gwIp="";
 if(S.printers.length){var pp=ipParts(S.printers[0].ip);
  if(pp)gwIp=pp[0]+"."+pp[1]+"."+pp[2]+".1"}
 var cmds="ping "+(gwIp||"192.168.1.1")+"          （测路由器通不通）\n"
  +S.printers.map(function(p){return "ping "+p.ip+"          （测"+p.name+"）"}).join("\n")
  +(S.printers.length?"\n":"")+"ping www.baidu.com     （测外网和 DNS）\n"
  +"ipconfig               （看本机 IP 和网关）";
 return '<h3>网络测试（实测）</h3>'
  +'<div class="info-grid">'
  +'<div><span>本机状态</span><b>'+(navigator.onLine?"已联网":"离线（网线/WiFi 断了）")+'</b></div>'
  +'<div><span>网络类型（浏览器提供）</span><b>'
  +esc(c.effectiveType||c.type||"未提供")+'</b></div>'
  +'<div><span>下行速度（浏览器估算）</span><b>'
  +(c.downlink?c.downlink+" Mbps":"未提供")+'</b></div>'
  +'<div><span>延迟（浏览器估算）</span><b>'
  +(c.rtt!=null?c.rtt+" ms":"未提供")+'</b></div>'
  +'<div><span>本机公网IP（实查）</span><b>'
  +esc(netPublicIp||"点开始测试查询")+'</b></div>'
  +'<div><span>上次实测</span><b>'+esc(netTestedAt||"还没测")+'</b></div>'
  +'</div>'
  +'<div class="row" style="margin:14px 0"><button class="btn pri big" data-act="tool-net-run"'
  +(netBusy?" disabled":"")+">"+(netBusy?"正在实测…":"开始实测外网")+'</button>'
  +'<input id="tool-net-host" class="grow" placeholder="网址" aria-label="要测试的网址">'
  +'<button class="btn" data-act="tool-net-custom"'+(netBusy?" disabled":"")+'>测这个网址</button></div>'
  +(netBusy?'<p class="muted">每个目标连测 4 次，正在测…</p>':netResultsHtml())
  +'<h3 style="margin-top:22px">局域网测试（路由器 / 打印机）</h3>'
  +'<p class="muted">'
  +(location.protocol==="https:"
    ?"当前是 https 页面，浏览器拦截局域网 http 地址，网页里测不了路由器和打印机（不是设备离线）。复制下面命令到电脑 cmd 里测；本地版可直接在「网络监控」里一键测。"
    :"在「网络监控」里可一键测每个设备 IP；也可复制下面命令到电脑 cmd 里测。")
  +'</p>'
  +'<div class="tool-code">'+esc(cmds)+'</div>'
  +'<div class="row"><button class="btn" data-act="tool-net-copy">复制 连通测试 命令</button>'
  +'<button class="btn" data-act="tool-open" data-v="ip">IP修改</button>'
  +'<button class="btn" data-act="go" data-v="monitor">网络监控实测</button></div>'}
function netRun(list){
 if(netBusy)return;netBusy=true;netResults=null;render();
 var jobs=list.map(function(t){
  return netProbeTimes(t[1],4).then(function(times){
   return{name:t[0],url:t[1],tries:4,times:times}})});
 jobs.push(netDnsProbe("阿里DNS解析",
  "https://dns.alidns.com/resolve?name=www.baidu.com&type=A"));
 jobs.push(netDnsProbe("腾讯DNS解析",
  "https://doh.pub/dns-query?name=www.baidu.com&type=A"));
 var ipJob=fetch("https://api.ipify.org?format=json",{cache:"no-store"})
  .then(function(r){return r.json()})
  .then(function(j){netPublicIp=j.ip||"查不到"})
  .catch(function(){netPublicIp="查不到（外网不通）"});
 Promise.all(jobs.concat([ipJob])).then(function(rs){
  netBusy=false;netResults=rs.slice(0,jobs.length);
  netTestedAt=localToday()+" "+nowT();
  var okN=netResults.filter(function(r){return r.times.length}).length;
  log("网络实测",okN+"/"+netResults.length+" 通，公网IP "+netPublicIp);
  if((view==="tools"&&toolSel==="net")||view==="monitor")render();
  toast(okN===netResults.length?"网络正常，"+okN+" 项实测全通"
   :"有 "+(netResults.length-okN)+" 项不通，看实测结果")})}
/* ----- 二维码生成：用系统内置二维码库，离线也能生 ----- */
function qrGenContent(){
 if(qrGen.type==="wifi"){
  var ssid=($("#qr-wifi-ssid")||{}).value||"",pw=($("#qr-wifi-pass")||{}).value||"";
  var enc=function(s){return s.replace(/([\\;,:"])/g,"\\$1")};
  return ssid.trim()?"WIFI:T:WPA;S:"+enc(ssid.trim())+";P:"+enc(pw)+";;":""}
 if(qrGen.type==="tel"){
  var ph=(($("#qr-tel")||{}).value||"").trim();
  return ph?"tel:"+ph:""}
 return (qrGen.text||"").trim()}
function qrGenHtml(){
 var presets=[];
 if(S.store.orderLink)presets.push(["店铺扫码点餐链接",S.store.orderLink]);
 if(S.store.memberLink)presets.push(["扫码办会员链接",S.store.memberLink]);
 return '<h3>二维码生成</h3>'
  +''
  +'<div class="tool-split"><div>'
  +'<label class="f"><span>二维码类型</span><select id="qr-type" aria-label="二维码类型">'
  +[["text","网址 / 文字"],["wifi","店内 WiFi（扫码连网）"],["tel","电话（扫码拨号）"]].map(function(t){
     return '<option value="'+t[0]+'" '+(qrGen.type===t[0]?"selected":"")+">"+t[1]+"</option>"}).join("")
  +'</select></label>'
  +(qrGen.type==="wifi"
    ?'<label class="f"><span>WiFi 名称</span><input id="qr-wifi-ssid" placeholder="" aria-label="WiFi 名称"></label>'
     +'<label class="f"><span>WiFi 密码</span><input id="qr-wifi-pass" placeholder="WiFi 密码" aria-label="WiFi 密码"></label>'
    :qrGen.type==="tel"
    ?'<label class="f"><span>电话号码</span><input id="qr-tel" type="tel" placeholder="" aria-label="电话号码"></label>'
    :'<label class="f"><span>网址或文字</span><textarea id="qr-text" rows="3" placeholder="" aria-label="网址或文字">'
     +esc(qrGen.text)+'</textarea></label>'
     +(presets.length?'<div class="row" style="margin-bottom:12px">'
       +presets.map(function(p){
          return '<button class="mini" data-act="tool-qr-preset" data-v="'+esc(p[1])+'">用'+esc(p[0])+'</button>'}).join("")
       +'</div>':""))
  +'<div class="grid2"><label class="f"><span>图片大小</span><select id="qr-size" aria-label="图片大小">'
  +[[240,"小 240px"],[320,"中 320px"],[512,"大 512px（打印贴桌）"]].map(function(s){
     return '<option value="'+s[0]+'" '+(qrGen.size===s[0]?"selected":"")+">"+s[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>码下文字</span><input id="qr-label" value="'+esc(qrGen.label)
  +'" placeholder="" aria-label="码下文字"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="tool-qr-make">生成二维码</button>'
  +(qrGen.done?'<button class="btn" data-act="tool-qr-download">下载图片 PNG</button>'
    +'<button class="btn" data-act="tool-qr-copy">复制内容</button>':"")
  +'</div></div>'
  +'<div><div class="qrgen-box" id="qrGenBox">'
  +(qrGen.done?'<div><div data-qr="'+esc(qrGen.done)+'" data-size="'+qrGen.size+'"></div>'
     +(qrGen.label?'<div style="margin-top:12px;font-weight:700;font-size:17px;color:#191b20">'
       +esc(qrGen.label)+'</div>':"")+'</div>'
    :'<p class="muted">暂无二维码</p>')
  +'</div>'
  +(qrGen.done?'<p class="muted" style="margin-top:10px;word-break:break-all">内容：'+esc(qrGen.done)+'</p>':"")
  +'</div></div>'}
/* ----- 条码生成：EAN-13（商品码）/ Code39（货号标签） ----- */
var EAN_L=["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"],
 EAN_G=["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"],
 EAN_R=["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"],
 EAN_P=["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
function ean13Bits(code){
 var d=String(code||"").replace(/\D/g,"");
 if(d.length===12){
  var sum=0;for(var i=0;i<12;i++)sum+=parseInt(d[i],10)*(i%2?3:1);
  d+=String((10-sum%10)%10)}
 if(d.length!==13)return null;
 var sum2=0;for(var j=0;j<12;j++)sum2+=parseInt(d[j],10)*(j%2?3:1);
 if((10-sum2%10)%10!==parseInt(d[12],10))return{err:"校验位不对，正确校验位是 "+((10-sum2%10)%10)};
 var bits="101",par=EAN_P[parseInt(d[0],10)];
 for(var k=1;k<=6;k++)bits+=(par[k-1]==="L"?EAN_L:EAN_G)[parseInt(d[k],10)];
 bits+="01010";
 for(var m=7;m<=12;m++)bits+=EAN_R[parseInt(d[m],10)];
 return{bits:bits+"101",code:d}}
var C39={"0":"NNNWWNWNN","1":"WNNWNNNNW","2":"NNWWNNNNW","3":"WNWWNNNNN","4":"NNNWWNNNW",
 "5":"WNNWWNNNN","6":"NNWWWNNNN","7":"NNNWNNWNW","8":"WNNWNNWNN","9":"NNWWNNWNN",
 "A":"WNNNNWNNW","B":"NNWNNWNNW","C":"WNWNNWNNN","D":"NNNNWWNNW","E":"WNNNWWNNN",
 "F":"NNWNWWNNN","G":"NNNNNWWNW","H":"WNNNNWWNN","I":"NNWNNWWNN","J":"NNNNWWWNN",
 "K":"WNNNNNNWW","L":"NNWNNNNWW","M":"WNWNNNNWN","N":"NNNNWNNWW","O":"WNNNWNNWN",
 "P":"NNWNWNNWN","Q":"NNNNNNWWW","R":"WNNNNNWWN","S":"NNWNNNWWN","T":"NNNNWNWWN",
 "U":"WWNNNNNNW","V":"NWWNNNNNW","W":"WWWNNNNNN","X":"NWNNWNNNW","Y":"WWNNWNNNN",
 "Z":"NWWNWNNNN","-":"NWNNNNWNW",".":"WWNNNNWNN"," ":"NWWNNNWNN","$":"NWNWNWNNN",
 "/":"NWNWNNNWN","+":"NWNNNWNWN","%":"NNNWNWNWN","*":"NWNNWNWNN"};
function code39Bits(code){
 var s=String(code||"").toUpperCase().trim();
 if(!s)return null;
 for(var i=0;i<s.length;i++)if(!C39[s[i]])
  return{err:"字符「"+s[i]+"」不能用，Code39 只支持大写字母、数字和 - . $ / + % 空格"};
 var full="*"+s+"*",bits="";
 for(var j=0;j<full.length;j++){
  var pat=C39[full[j]];
  for(var k=0;k<9;k++){
   var w=pat[k]==="W"?3:1;
   bits+=Array(w+1).join(k%2?"0":"1")}
  bits+="0"}
 return{bits:bits,code:s}}
function barcodeResult(){
 return barGen.type==="ean13"?ean13Bits(barGen.code):code39Bits(barGen.code)}
function barcodeSvg(res,label){
 var unit=3,quiet=12*unit,h=110;
 var w=res.bits.length*unit+quiet*2;
 var rects="";
 for(var i=0;i<res.bits.length;i++)
  if(res.bits[i]==="1")rects+='<rect x="'+(quiet+i*unit)+'" y="8" width="'+unit+'" height="'+h+'" fill="#111"/>';
 return '<svg viewBox="0 0 '+w+' '+(h+52)+'" width="'+Math.min(w,640)+'" role="img" aria-label="条码 '+esc(res.code)+'">'
  +'<rect width="'+w+'" height="'+(h+52)+'" fill="#fff"/>'+rects
  +'<text x="'+(w/2)+'" y="'+(h+32)+'" text-anchor="middle" font-size="21" letter-spacing="3" fill="#111" font-family="Consolas,monospace">'
  +esc(res.code)+'</text>'
  +(label?'<text x="'+(w/2)+'" y="'+(h+50)+'" text-anchor="middle" font-size="14" fill="#555">'
    +esc(label)+'</text>':"")+'</svg>'}
function barcodeHtml(){
 var res=barGen.done?barcodeResult():null;
 return '<h3>条码生成</h3>'
  +''
  +'<div class="tool-split"><div>'
  +'<label class="f"><span>条码类型</span><select id="bar-type" aria-label="条码类型">'
  +[["ean13","EAN-13 商品码（13 位数字）"],["code39","Code39 货号码（字母+数字）"]].map(function(t){
     return '<option value="'+t[0]+'" '+(barGen.type===t[0]?"selected":"")+">"+t[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>'+(barGen.type==="ean13"?"条码数字（12 或 13 位）":"货号（大写字母/数字）")
  +'</span><input id="bar-code" value="'+esc(barGen.code)+'" placeholder="'
  +(barGen.type==="ean13"?"如 690123456789":"如 SKU-001")+'" aria-label="条码内容"></label>'
  +'<label class="f"><span>标签文字</span><input id="bar-label" value="'
  +esc(barGen.label)+'" placeholder="" aria-label="标签文字"></label>'
  +'<div class="grid2"><label class="f"><span>打印份数</span>'
  +'<input id="bar-copies" type="number" min="1" max="200" value="'+barGen.copies
  +'" aria-label="打印份数"></label>'
  +'<label class="f"><span>标签大小</span><select id="bar-size" aria-label="标签大小">'
  +[[40,"小标签 40mm"],[50,"标准 50mm"],[60,"大标签 60mm"]].map(function(s){
     return '<option value="'+s[0]+'" '+(barGen.size===s[0]?"selected":"")+">"+s[1]+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="tool-bar-make">生成条码</button>'
  +'<button class="btn teal big" data-act="tool-bar-print">🖨 打印条码</button>'
  +(res&&res.bits?'<button class="btn" data-act="tool-bar-download">下载图片 PNG</button>':"")
  +'</div>'
  +(res&&res.err?'<p style="color:#c93b32;font-weight:800;margin-top:12px">'+esc(res.err)+'</p>':"")
  +'</div><div><div class="barcode-box">'
  +(res&&res.bits?barcodeSvg(res,barGen.label)
    :'<p class="muted">暂无条码</p>')
  +'</div></div></div>'}
function barReadInputs(){
 var c=$("#bar-code");if(c)barGen.code=c.value.trim();
 var l=$("#bar-label");if(l)barGen.label=l.value.trim();
 var n=$("#bar-copies");
 if(n)barGen.copies=Math.max(1,Math.min(200,parseInt(n.value,10)||1));
 var s=$("#bar-size");
 if(s)barGen.size=[40,50,60].indexOf(parseInt(s.value,10))>=0?parseInt(s.value,10):50}
/* 条码打印版：整页标签预览，可发标签打印机，也可 Ctrl+P 整页打印贴商品 */
function barcodePrintHtml(){
 var res=barcodeResult();
 if(!res||!res.bits){barPrintMode=false;return barcodeHtml()}
 var pr=printerFor("标签");
 var labels="";
 for(var i=0;i<barGen.copies;i++)
  labels+='<div class="bar-label">'+barcodeSvg(res,barGen.label)+'</div>';
 return '<div class="row no-print" style="margin-bottom:14px">'
  +'<button class="btn" data-act="tool-bar-print-back">← 返回条码生成</button>'
  +'<b>条码打印 · '+esc(res.code)+' · '+barGen.copies+' 张</b>'
  +'<span class="muted">整页打印按 Ctrl+P</span></div>'
  +'<div class="card no-print" style="margin-bottom:16px"><div class="row" style="align-items:flex-end">'
  +'<label class="f" style="margin:0"><span>打印份数</span>'
  +'<input id="bar-copies" type="number" min="1" max="200" value="'+barGen.copies
  +'" aria-label="打印份数" style="width:110px"></label>'
  +'<label class="f" style="margin:0"><span>标签大小</span>'
  +'<select id="bar-size" aria-label="标签大小">'
  +[[40,"小标签 40mm"],[50,"标准 50mm"],[60,"大标签 60mm"]].map(function(s){
     return '<option value="'+s[0]+'" '+(barGen.size===s[0]?"selected":"")+">"+s[1]+"</option>"}).join("")
  +'</select></label>'
  +'<button class="btn pri big" data-act="tool-bar-print-send">🖨 发送到标签打印机</button>'
  +'<button class="btn" data-act="tool-bar-download">下载图片 PNG</button>'
  +(pr?'<span class="muted">目标：'+esc((pr.code?pr.code+" ":"")+pr.name)
    +(pr.ip?" · "+esc(pr.ip):"")+'</span>':"")
  +'</div></div>'
  +'<div class="bar-sheet" style="grid-template-columns:repeat(auto-fill,'
  +barGen.size+'mm)">'+labels+'</div>'}
/* ----- 记事本 ----- */
function noteCur(){
 return S.toolNotes.filter(function(n){return n.id===noteSelId})[0]||S.toolNotes[0]}
function noteHtml(){
 var cur=noteCur();if(cur)noteSelId=cur.id;
 return '<h3>记事本</h3>'
  +''
  +'<div class="tool-split"><div>'
  +'<div class="row" style="margin-bottom:12px"><button class="btn pri" data-act="tool-note-new">＋ 新建记事</button>'
  +'<span class="muted">共 '+S.toolNotes.length+' 条</span></div>'
  +'<div class="note-list">'
  +(S.toolNotes.length?S.toolNotes.map(function(n){
     return '<button class="note-item'+(cur&&n.id===cur.id?" on":"")
      +'" data-act="tool-note-open" data-id="'+n.id+'"><b>'+esc(n.title||"无标题")+'</b>'
      +'<span>'+esc((n.body||"").slice(0,36)||"（空）")+(n.updated?" · "+esc(n.updated):"")
      +'</span></button>'}).join("")
    :'<p class="muted">暂无记事</p>')
  +'</div></div>'
  +(cur?'<div><label class="f"><span>标题</span><input id="note-title" value="'
     +esc(cur.title)+'" placeholder="" aria-label="记事标题"></label>'
     +'<label class="f"><span>内容</span><textarea id="note-body" class="tool-area" '
     +'placeholder="" aria-label="记事内容">'+esc(cur.body)+'</textarea></label>'
     +'<div class="row"><button class="btn pri big" data-act="tool-note-save">保存</button>'
     +'<button class="btn teal big" data-act="tool-note-print">🖨 打印记事</button>'
     +'<button class="btn" data-act="tool-note-copy">复制全文</button>'
     +'<button class="btn" data-act="tool-note-export">导出 txt</button>'
     +'<button class="btn danger" data-act="tool-note-del">删除这条</button>'
     +(cur.updated?'<span class="muted">上次保存 '+esc(cur.updated)+'</span>':"")
     +'</div></div>'
    :'<div></div>')
  +'</div>'}
/* 记事打印版：整页预览，可发收银台打印机，也可 Ctrl+P 整页打印 */
function notePrintHtml(){
 var cur=noteCur();
 if(!cur){notePrintMode=false;return noteHtml()}
 var pr=printerFor("前台");
 return '<div class="row no-print" style="margin-bottom:14px">'
  +'<button class="btn" data-act="tool-note-print-back">← 返回记事本</button>'
  +'<b>记事打印 · '+esc(cur.title||"无标题")+'</b>'
  +'<span class="muted">整页打印按 Ctrl+P</span></div>'
  +'<div class="row no-print" style="margin-bottom:16px">'
  +'<button class="btn pri big" data-act="tool-note-print-send">🖨 发送到收银台打印机</button>'
  +'<button class="btn" data-act="tool-note-export">导出 txt</button>'
  +(pr?'<span class="muted">目标：'+esc((pr.code?pr.code+" ":"")+pr.name)
    +(pr.ip?" · "+esc(pr.ip):"")+'</span>':"")
  +'</div>'
  +'<div class="note-sheet"><h2>'+esc(cur.title||"无标题")+'</h2>'
  +'<div class="note-meta">'+esc(S.store.name||"")
  +(cur.updated?" · "+esc(cur.updated):"")+'</div>'
  +'<div class="note-body-print">'+esc(cur.body||"（空）")+'</div></div>'}
/* ----- 常用网址 ----- */
function linksHtml(){
 return '<h3>常用网址</h3>'
  +''
  +'<div class="link-grid">'
  +S.toolLinks.map(function(l){
     return '<div class="link-card"><b>'+esc(l.name)+'</b>'
      +(l.note?'<div class="muted" style="margin-bottom:4px">'+esc(l.note)+'</div>':"")
      +'<div class="url">'+esc(l.url)+'</div>'
      +'<div class="row"><a class="btn pri" href="'+esc(safeLink(l.url)||"#")+'" target="_blank" rel="noopener">打开 ↗</a>'
      +'<button class="mini" data-act="tool-link-copy" data-id="'+l.id+'">复制网址</button>'
      +'<button class="mini red" data-act="tool-link-del" data-id="'+l.id+'">删除</button>'
      +'</div></div>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:8px">添加网址</h3>'
  +'<div class="grid2">'
  +'<label class="f"><span>名称</span><input id="link-name" placeholder="" aria-label="网址名称"></label>'
  +'<label class="f"><span>网址</span><input id="link-url" placeholder="" aria-label="网址"></label>'
  +'<label class="f"><span>备注</span><input id="link-note" placeholder="" aria-label="备注"></label>'
  +'</div><div class="row"><button class="btn pri" data-act="tool-link-add">添加常用网址</button></div>'}
/* ----- 系统信息 ----- */
function fmtBytes(n){
 if(n==null||!isFinite(n))return "—";
 var u=["B","KB","MB","GB","TB"],i=0,v=n;
 while(v>=1024&&i<u.length-1){v/=1024;i++}
 return (v>=100?Math.round(v):Math.round(v*10)/10)+" "+u[i]}
/* 硬盘剩余：网页读不到整机硬盘，读浏览器给本系统的存储额度（总量/已用/剩余） */
function ensureDiskInfo(force){
 if(diskBusy||(diskInfo&&!force)||(diskErr&&!force))return;
 if(!navigator.storage||!navigator.storage.estimate){diskErr=true;return}
 diskBusy=true;
 navigator.storage.estimate().then(function(est){
  diskBusy=false;diskErr=false;
  diskInfo={quota:est.quota||0,usage:est.usage||0,
   free:Math.max(0,(est.quota||0)-(est.usage||0))};
  if(view==="tools"&&toolSel==="sysinfo")render()})
 .catch(function(){diskBusy=false;diskErr=true;
  if(view==="tools"&&toolSel==="sysinfo")render()})}
function sysInfoRows(){
 var ua=navigator.userAgent;
 var browser=/Edg\//.test(ua)?"Edge":/Chrome\//.test(ua)?"Chrome"
  :/Firefox\//.test(ua)?"Firefox":/Safari\//.test(ua)?"Safari":"其他浏览器";
 var bv=(ua.match(/(?:Edg|Chrome|Firefox|Version)\/([\d.]+)/)||[])[1]||"";
 var os=/Windows NT 10/.test(ua)?"Windows 10/11":/Windows NT 6\.1/.test(ua)?"Windows 7"
  :/Windows/.test(ua)?"Windows":/Mac OS X/.test(ua)?"macOS"
  :/Android/.test(ua)?"安卓":/iPhone|iPad/.test(ua)?"iOS":"其他系统";
 var c=navigator.connection||{};
 var dataKB=0;try{dataKB=Math.round(JSON.stringify(S).length/102.4)/10}catch(e){}
 var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
 return [["店铺",(S.store.name||"")+"（"+(S.store.mode||"")+"）"],
  ["系统",((S.sysBrand||{}).name||"点食成金")+" "+((S.sysBrand||{}).sub||"收银点餐系统")],
  ["电脑系统",os],["浏览器",browser+(bv?" "+bv:"")],
  ["屏幕分辨率",screen.width+" × "+screen.height],
  ["窗口大小",window.innerWidth+" × "+window.innerHeight],
  ["触摸屏",(navigator.maxTouchPoints>0?"支持（"+navigator.maxTouchPoints+" 点触控）":"不支持")],
  ["CPU 线程数",navigator.hardwareConcurrency||"未提供"],
  ["内存（约）",navigator.deviceMemory?navigator.deviceMemory+" GB":"未提供"],
  ["本系统存储剩余容量",diskInfo?fmtBytes(diskInfo.free)+"（共 "+fmtBytes(diskInfo.quota)
    +"，已用 "+fmtBytes(diskInfo.usage)+"）"
    :diskBusy?"正在读取…":diskErr?"未提供":"正在读取…"],
  ["网络状态",(navigator.onLine?"已联网":"离线")+(c.effectiveType?" · "+c.effectiveType:"")],
  ["语言 / 时区",navigator.language+(tz?" · "+tz:"")],
  ["当前时间",new Date().toLocaleString("zh-CN",{hour12:false})],
  ["桌台 / 菜品",S.tables.length+" 桌 · "+S.dishes.length+" 道菜"],
  ["账单 / 会员",S.bills.length+" 单 · "+S.members.length+" 位会员"],
  ["打印机",S.printers.length+" 台（"+S.printers.filter(function(p){return p.on}).length+" 台已连接）"],
  ["本机数据量","约 "+dataKB+" KB（存在这台电脑浏览器里）"]]}
function sysInfoHtml(){
 ensureDiskInfo();
 var pct=diskInfo&&diskInfo.quota
  ?Math.min(100,Math.round(diskInfo.usage/diskInfo.quota*1000)/10):0;
 var low=diskInfo&&diskInfo.quota&&diskInfo.free/diskInfo.quota<0.1;
 return '<h3>系统信息</h3>'
  +''
  +'<div style="background:var(--surface2);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin-bottom:16px">'
  +'<div class="row" style="justify-content:space-between;align-items:baseline">'
  +'<span style="font-weight:700">本系统存储剩余容量</span>'
  +'<b style="font-size:26px;color:'+(low?"#c93b32":"var(--primary)")+'">'
  +(diskInfo?fmtBytes(diskInfo.free):diskErr?"未提供":"正在读取…")+'</b></div>'
  +(diskInfo?'<div style="height:12px;border-radius:99px;background:rgba(127,127,127,.22);overflow:hidden;margin:10px 0 8px">'
     +'<div style="height:100%;width:'+Math.max(pct,0.5)+'%;border-radius:99px;background:'
     +(low?"#c93b32":"linear-gradient(90deg,#b98a45,#e3c98f)")+'"></div></div>'
     +'<div class="muted">共 '+fmtBytes(diskInfo.quota)+' · 已用 '+fmtBytes(diskInfo.usage)
     +'（'+pct+'%）'+(low?' · <b style="color:#c93b32">剩余不足 10%，尽快清理</b>':"")+'</div>'
    :'<div class="muted" style="margin-top:6px">共 — · 已用 —</div>')
  +'</div>'
  +'<div class="info-grid">'
  +sysInfoRows().map(function(r){
     return '<div><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join("")
  +'</div>'
  +'<p class="muted" style="margin-top:10px">上面是浏览器给本系统的存储额度；整机硬盘剩余容量看 Windows「此电脑」。</p>'
  +'<div class="row" style="margin-top:14px"><button class="btn pri" data-act="tool-sys-copy">复制系统信息</button>'
  +'<button class="btn" data-act="tool-disk-refresh">刷新存储容量</button>'
  +'<button class="btn" data-act="tool-open" data-v="remote">远程协助</button>'
  +'<button class="btn" data-act="tool-open" data-v="net">去网络测试</button></div>'}
/* ----- 清理缓存：只清浏览器缓存和临时状态，绝不动营业数据 ----- */
function cacheHtml(){
 var dataKB=0;try{dataKB=Math.round(JSON.stringify(S).length/102.4)/10}catch(e){}
 return '<h3>清理缓存</h3>'

  +'<div class="info-grid">'
  +'<div><span>营业数据</span><b>约 '+dataKB+' KB · '+S.bills.length+' 单账单</b></div>'
  +'<div><span>浏览器缓存</span><b>'+(cacheInfo?esc(cacheInfo):"—")+'</b></div>'
  +'<div><span>计算器记录</span><b>'+calcHist.length+' 条</b></div>'
  +'<div><span>截图预览</span><b>'+(shotUrl?"有 1 张":"无")+'</b></div>'
  +'</div>'
  +'<div class="row" style="margin:14px 0"><button class="btn pri big" data-act="tool-cache-clear">清理缓存</button>'
  +'<button class="btn" data-act="go" data-v="system">系统设置</button></div>'
}
/* ----- 日志导出 ----- */
function logRows(){
 var rows=[];
 if(logKind==="all"||logKind==="sys")
  logsAll().forEach(function(l){
   rows.push({t:l.t,kind:"系统日志",who:"",act:l.act,detail:l.detail||""})});
 if(logKind==="all"||logKind==="ops")
  ensureAccountOps().forEach(function(o){
   rows.push({t:today()+" "+o.time,kind:"账号操作",who:o.person+(o.role?"（"+o.role+"）":""),
    act:o.type,detail:"桌台 "+(o.table||"—")+(o.amount?" · "+money(o.amount):"")
     +(o.detail?" · "+o.detail:"")})});
 if(logKind==="all"||logKind==="print")
  (S.printFaults||[]).forEach(function(f){
   rows.push({t:f.t||"",kind:"打印故障",who:f.printer||"",
    act:f.type||"打印故障",
    detail:(f.title||"")+(f.resolved?"（已补打恢复）":"（待处理）")})});
 return rows}
function logExpHtml(){
 var rows=logRows();
 return '<h3>日志导出</h3>'
  +''
  +'<div class="tabs" style="margin:12px 0">'
  +[["all","全部日志"],["sys","系统日志"],["ops","账号操作记录"],["print","打印故障"]].map(function(t){
     return '<button data-act="tool-log-kind" data-v="'+t[0]+'" class="'
      +(logKind===t[0]?"on":"")+'" aria-pressed="'+(logKind===t[0])+'">'+t[1]+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin-bottom:8px"><span class="muted">共 '+rows.length+' 条'
  +(rows.length>30?"，下面显示最近 30 条，导出是全部":"")+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri" data-act="tool-log-txt">导出 txt</button>'
  +'<button class="btn" data-act="tool-log-csv">导出 CSV</button>'
  +'<button class="btn" data-act="tool-log-copy">复制日志</button></div>'
  +(rows.length?rows.slice(0,30).map(function(r){
     return '<div class="log-row"><span class="muted">'+esc(r.t)+'</span>'
      +'<span class="badge b-res">'+esc(r.kind)+'</span>'
      +(r.who?'<b>'+esc(r.who)+'</b>':"")
      +'<b>'+esc(r.act)+'</b><span class="muted grow">'+esc(r.detail)+'</span></div>'}).join("")
    :'<p class="muted">暂无日志</p>')}
/* ----- 天气：Open-Meteo 实时预报，查不到给中国天气网入口 ----- */
var WX_CODE={0:"晴",1:"晴间多云",2:"多云",3:"阴",45:"雾",48:"雾凇",51:"毛毛雨",53:"毛毛雨",
 55:"毛毛雨",56:"冻毛毛雨",57:"冻毛毛雨",61:"小雨",63:"中雨",65:"大雨",66:"冻雨",67:"冻雨",
 71:"小雪",73:"中雪",75:"大雪",77:"雪粒",80:"阵雨",81:"阵雨",82:"暴雨",85:"阵雪",86:"阵雪",
 95:"雷阵雨",96:"雷阵雨伴冰雹",99:"雷阵雨伴冰雹"};
function wxText(code){return WX_CODE[code]||"—"}
function weatherHtml(){
 var city=S.settings.weatherCity||"鞍山";
 var h='<h3>天气</h3>'
  +''
  +'<div class="row" style="margin:14px 0"><input id="wx-city" class="grow" value="'+esc(city)
  +'" placeholder="城市" aria-label="城市">'
  +'<button class="btn pri big" data-act="tool-wx-query"'+(wxBusy?" disabled":"")+">"
  +(wxBusy?"查询中…":"查天气")+'</button>'
  +toolLink("https://www.weather.com.cn/","中国天气网")+'</div>';
 if(wxErr)h+='<p style="color:#c93b32;font-weight:800">'+esc(wxErr)+'</p>';
 if(wxData){
  var c=wxData.current,d=wxData.daily;
  h+='<div class="wx-now"><div><div class="muted">'+esc(wxData.place)+' · '+wxText(c.weather_code)
   +'</div><div class="wx-temp">'+Math.round(c.temperature_2m)+'°C</div></div>'
   +'<div class="info-grid" style="flex:1;min-width:260px">'
   +'<div><span>体感温度</span><b>'+Math.round(c.apparent_temperature)+'°C</b></div>'
   +'<div><span>湿度</span><b>'+Math.round(c.relative_humidity_2m)+'%</b></div>'
   +'<div><span>风速</span><b>'+Math.round(c.wind_speed_10m)+' km/h</b></div>'
   +'<div><span>今日最高 / 最低</span><b>'+Math.round(d.temperature_2m_max[0])+'° / '
   +Math.round(d.temperature_2m_min[0])+'°</b></div>'
   +'</div></div>'
   +'<div class="wx-days">'
   +d.time.map(function(day,i){
      var dt=new Date(day+"T00:00:00");
      var wk=["周日","周一","周二","周三","周四","周五","周六"][dt.getDay()];
      return '<div class="wx-day"><span>'+(i===0?"今天":wk)+' '+(dt.getMonth()+1)+"/"+dt.getDate()
       +'</span><b>'+wxText(d.weather_code[i])+'</b>'
       +'<span>'+Math.round(d.temperature_2m_min[i])+'° ~ '+Math.round(d.temperature_2m_max[i])+'°</span>'
       +'<span>降水概率 '+(d.precipitation_probability_max[i]==null?"—"
          :d.precipitation_probability_max[i]+"%")+'</span></div>'}).join("")
   +'</div>'
   +'<p class="muted" style="margin-top:12px">'+esc(wxData.at)
   +'</p>';
 }else if(!wxBusy&&!wxErr)
  h+='<p class="muted">'+esc(city)+'</p>';
 return h}
function wxQuery(city){
 if(wxBusy)return;
 city=(city||"").trim()||"鞍山";
 S.settings.weatherCity=city;flushSave();
 wxBusy=true;wxErr="";render();
 /* 同名小地方很多（如鞍山在重庆也有村）：取人口最多的；都没有人口数据时加「市」再查一次 */
 var geo=function(name){
  return fetch("https://geocoding-api.open-meteo.com/v1/search?name="
   +encodeURIComponent(name)+"&count=10&language=zh&format=json")
  .then(function(r){return r.json()})
  .then(function(g){
   var rs=(g.results||[]).filter(function(x){return x.country_code==="CN"});
   if(!rs.length)rs=g.results||[];
   rs.sort(function(a,b){return (b.population||0)-(a.population||0)});
   return rs[0]||null})};
 geo(city).then(function(p){
  if(p&&p.population)return p;
  if(/市$/.test(city))return p;
  return geo(city+"市").then(function(p2){return p2||p})})
 .then(function(p){
  if(!p)throw new Error("没找到「"+city+"」，换个城市名试试，如 鞍山");
  return fetch("https://api.open-meteo.com/v1/forecast?latitude="+p.latitude
   +"&longitude="+p.longitude
   +"&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"
   +"&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
   +"&timezone=auto&forecast_days=7")
  .then(function(r){return r.json()})
  .then(function(f){
   wxData={place:p.name+(p.admin1&&p.admin1!==p.name?" · "+p.admin1:""),
    current:f.current,daily:f.daily,at:new Date().toLocaleString("zh-CN",{hour12:false})}})})
 .then(function(){wxBusy=false;
  if(view==="tools"&&toolSel==="weather")render()})
 .catch(function(e){wxBusy=false;
  wxErr=(e&&e.message&&e.message.indexOf("没找到")===0)?e.message
   :"天气没查到（网络不通或服务忙），稍后再试，或点上面中国天气网看";
  if(view==="tools"&&toolSel==="weather")render()})}

/* ----- 点菜宝：各品牌对接配置 + 基站设置 + 设备登记 ----- */
var DB_BRANDS=[
 ["self","本系统服务员点餐","安卓点菜宝/手机连店内 WiFi，打开服务员点餐就能点菜下单，不用基站","不用开通，设备连上店内 WiFi 即可"],
 ["meituan","美团点菜宝","走美团/客如云云接口，订单同步到本系统","向美团开通门店接口，填门店ID和密钥"],
 ["keruyun","客如云点菜宝","走客如云云接口，菜单桌台订单同步","向客如云开通接口，填门店ID和密钥"],
 ["erweihuo","二维火点菜宝","走二维火云接口或安卓版直连 WiFi","向二维火开通接口，填门店ID和密钥"],
 ["hualala","哗啦啦点菜宝","走哗啦啦云接口，订单和会员同步","向哗啦啦开通接口，填门店ID和密钥"],
 ["aoqiwei","奥琦玮点菜宝","走奥琦玮云接口，连锁门店统一菜单","向奥琦玮开通接口，填门店ID和密钥"],
 ["tiancai","天财商龙点菜宝","走天财云接口或局域网直连收银台","向天财开通接口，或填收银台局域网地址"],
 ["kemai","科脉点菜宝","走科脉云接口或局域网直连","向科脉开通接口，填门店ID和密钥"],
 ["yinbao","银豹点菜宝","走银豹云接口，订单同步","向银豹开通接口，填门店ID和密钥"],
 ["sixun","思迅点菜宝","走思迅云接口或局域网直连","向思迅开通接口，填门店ID和密钥"],
 ["meiwei","美味不用等","等位和点菜数据同步","向美味不用等开通接口，填门店ID和密钥"],
 ["candao","餐道点菜宝","走餐道云接口，外卖堂食一起同步","向餐道开通接口，填门店ID和密钥"],
 ["lemeng","乐檬点菜宝","走乐檬云接口","向乐檬开通接口，填门店ID和密钥"],
 ["zhangbei","掌贝点菜宝","走掌贝云接口","向掌贝开通接口，填门店ID和密钥"],
 ["weimob","微盟智慧餐饮","走微盟云接口，小程序订单同步","向微盟开通接口，填门店ID和密钥"],
 ["youzan","有赞点菜宝","走有赞云接口","向有赞开通接口，填门店ID和密钥"],
 ["jiabo","佳博点菜宝","RF433 基站或 WiFi 版直连，基站接本机串口/网口","在下面基站设置里填基站 IP 或串口"],
 ["boyu","博宇点菜宝","RF433 基站接本机串口，频道和点菜宝一致","在下面基站设置里选串口和频道"],
 ["android","通用安卓点菜宝","连店内 WiFi，打开服务员点餐或装点菜应用","不用开通，连上 WiFi 即可"],
 ["rf433","通用 RF433 点菜宝","基站接本机串口/网口，点菜宝和基站同频道","在下面基站设置里填串口/IP 和频道"]];
var dbBrandSel="self";
function ensureDianbao(){
 if(!S.dianbao)S.dianbao={};
 var d=S.dianbao;
 if(!d.base)d.base={type:"wifi",ssid:"",ip:"192.168.1.10",port:8899,
  channel:"1",com:"COM3",baud:"9600",power:"高"};
 if(!d.brands)d.brands={};
 if(!Array.isArray(d.devices))d.devices=[];
 return d}

/* 点菜宝通用协议：市面基本就这几类——RF433/串口帧、WiFi TCP JSON、HTTP 接口。
   帧格式：AA 55 | 长度 | 设备号 | 命令 | 数据… | 校验（异或/累加）| 0D 0A */
var DB_CMDS=[["01","开台"],["02","点菜下单"],["03","加菜"],["04","退菜"],
 ["05","催菜"],["06","结账"],["07","叫服务员"],["08","查账单"],
 ["09","转台"],["0A","并台"],["0B","等位取号"],["0C","心跳"]];
function dbCmdName(c){
 var hit=DB_CMDS.filter(function(x){return x[0]===c})[0];
 return hit?hit[1]:"未知命令"}
function dbHexBytes(hex){
 var clean=String(hex||"").replace(/[^0-9a-fA-F]/g,"");
 if(clean.length%2)clean+="0";
 var out=[];
 for(var i=0;i<clean.length;i+=2)out.push(parseInt(clean.slice(i,i+2),16));
 return out}
function dbBytesHex(bytes){
 return bytes.map(function(b){
  return b.toString(16).toUpperCase().padStart(2,"0")}).join(" ")}
function dbChecksum(bytes,mode){
 var v=0;
 bytes.forEach(function(b){v=mode==="sum"?(v+b)&255:v^b});
 return v}
function dbBuildFrame(dev,cmd,dataHex,mode){
 var data=dbHexBytes(dataHex||"");
 var body=[dev&255,parseInt(cmd,16)].concat(data);
 var frame=[0xAA,0x55,body.length+1].concat(body);
 frame.push(dbChecksum(frame.slice(2),mode));
 frame.push(0x0D,0x0A);
 return frame}
function dbParseFrame(hex,mode){
 var b=dbHexBytes(hex);
 if(b.length<7)return{ok:false,msg:"帧太短，至少要有帧头、长度、设备号、命令、校验和帧尾"};
 if(b[0]!==0xAA||b[1]!==0x55)return{ok:false,msg:"帧头不对，应是 AA 55"};
 var len=b[2];
 if(b.length<len+5)return{ok:false,msg:"长度不够，长度位是 "+len+"，实际字节 "+b.length};
 var dev=b[3],cmd=b[4].toString(16).toUpperCase().padStart(2,"0");
 var data=b.slice(5,2+len);
 var chk=b[2+len];
 var calc=dbChecksum(b.slice(2,2+len),mode);
 var tailOk=b[3+len]===0x0D&&b[4+len]===0x0A;
 return{ok:chk===calc&&tailOk,dev:dev,cmd:cmd,cmdName:dbCmdName(cmd),
  data:dbBytesHex(data),chkOk:chk===calc,tailOk:tailOk,
  msg:(chk===calc?"校验对":"校验不对，算出 "+calc.toString(16).toUpperCase().padStart(2,"0"))
   +(tailOk?"，帧尾对":"，帧尾不对，应是 0D 0A")}}
function dbOrderJson(table,items,waiter){
 return JSON.stringify({cmd:"order",table:table,waiter:waiter||"",
  items:items,ts:Date.now()},null,2)}
function dianbaoHtml(){
 var d=ensureDianbao(),b=d.base;
 var brand=DB_BRANDS.filter(function(x){return x[0]===dbBrandSel})[0]||DB_BRANDS[0];
 var cfg=d.brands[brand[0]]||{};
 var h='<h3>点菜宝</h3>'
  +'<p class="muted">市面上点菜宝分三种接法：安卓点菜宝连店内 WiFi 直接用本系统服务员点餐；'
  +'品牌点菜宝走品牌云接口，在下面选品牌填开通资料；老式 RF433 点菜宝走基站，在基站设置里填串口或 IP。</p>'
  +'<div class="row" style="margin-bottom:14px"><button class="btn pri big" data-act="go" data-v="waiter">打开服务员点餐（点菜宝用）</button></div>'
  +'<h3 style="margin-top:6px">基站设置</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>基站类型</span><select id="db-base-type" aria-label="基站类型">'
  +[["wifi","WiFi 无线基站（AP）"],["lan","网口基站"],["rf433","RF433 基站（串口）"],["bt","蓝牙基站"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(b.type===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>WiFi 名称（SSID）</span><input id="db-base-ssid" value="'+esc(b.ssid||"")+'" placeholder="店内 WiFi 名称" aria-label="基站WiFi名称"></label>'
  +'<label class="f"><span>基站 IP</span><input id="db-base-ip" value="'+esc(b.ip||"")+'" placeholder="192.168.1.10" aria-label="基站IP"></label>'
  +'<label class="f"><span>端口</span><input id="db-base-port" type="number" value="'+(b.port||8899)+'" aria-label="基站端口"></label>'
  +'<label class="f"><span>频道 / 信道</span><select id="db-base-channel" aria-label="基站频道">'
  +["1","2","3","4","5","6","7","8","9","10","11","自动"].map(function(c){
    return '<option'+(String(b.channel)===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>串口</span><select id="db-base-com" aria-label="基站串口">'
  +["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8"].map(function(c){
    return '<option'+(b.com===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>波特率</span><select id="db-base-baud" aria-label="基站波特率">'
  +["4800","9600","19200","38400","57600","115200"].map(function(c){
    return '<option'+(String(b.baud)===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>发射功率</span><select id="db-base-power" aria-label="基站功率">'
  +["低","中","高"].map(function(c){
    return '<option'+(b.power===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="db-base-save">保存基站设置</button>'
  +'<button class="btn big" data-act="db-base-test">测试基站连接</button>'
  +'<span class="muted" id="db-base-msg">'+esc(window._dbBaseMsg||"")+"</span></div>"
  +'<h3 style="margin-top:22px">品牌对接</h3>'
  +'<div class="row" style="flex-wrap:wrap;margin-bottom:12px">'
  +DB_BRANDS.map(function(x){
    var on=d.brands[x[0]]&&(d.brands[x[0]].storeId||d.brands[x[0]].appId);
    return '<button class="btn'+(dbBrandSel===x[0]?" pri":"")+'" data-act="db-brand-pick" data-v="'+x[0]+'">'
     +esc(x[1])+(on?" · 已配置":"")+"</button>"}).join("")
  +'</div>'
  +'<div class="card" style="margin:0"><b style="font-size:16px">'+esc(brand[1])+"</b>"
  +'<p class="muted" style="margin:8px 0">'+esc(brand[2])+"。"+esc(brand[3])+"。</p>"
  +'<div class="cols">'
  +'<label class="f"><span>门店ID</span><input id="db-brand-store" value="'+esc(cfg.storeId||"")+'" placeholder="品牌给的门店ID" aria-label="点菜宝门店ID"></label>'
  +'<label class="f"><span>AppID / 账号</span><input id="db-brand-app" value="'+esc(cfg.appId||"")+'" placeholder="品牌给的 AppID 或账号" aria-label="点菜宝AppID"></label>'
  +'<label class="f"><span>密钥 / 密码</span><input id="db-brand-key" type="password" value="'+esc(cfg.key||"")+'" placeholder="品牌给的密钥" aria-label="点菜宝密钥"></label>'
  +'<label class="f"><span>服务器地址</span><input id="db-brand-server" value="'+esc(cfg.server||"")+'" placeholder="品牌接口地址或收银台局域网地址" aria-label="点菜宝服务器地址"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="db-brand-save">保存对接配置</button>'
  +'<span class="muted">'+((cfg.storeId||cfg.appId)?"已配置，保存后按品牌接口同步订单":"还没配置，填开通资料后保存")+"</span></div></div>"
  +'<h3 style="margin-top:22px">协议对接（各品牌基本通用）</h3>'
  +'<p class="muted">点菜宝协议市面上基本就四类，命令都差不多：开台、点菜、加菜、退菜、催菜、结账、叫服务员。'
  +'老式走 RF433/串口帧，安卓走 WiFi 的 TCP JSON 或 HTTP 接口。下面能生成和解析报文，拿真机发一帧贴进来就能验。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>协议类型</span><select id="db-proto" aria-label="点菜宝协议">'
  +'<option value="rf433">RF433 / 串口帧（AA55）</option>'
  +'<option value="tcp">WiFi TCP JSON</option>'
  +'<option value="http">HTTP 接口</option></select></label>'
  +'<label class="f"><span>校验方式</span><select id="db-chk" aria-label="点菜宝校验">'
  +'<option value="xor">异或校验</option><option value="sum">累加校验</option></select></label>'
  +'<label class="f"><span>设备号</span><input id="db-devnum" type="number" value="1" min="1" max="255" aria-label="点菜宝设备号"></label>'
  +'<label class="f"><span>命令</span><select id="db-cmd" aria-label="点菜宝命令">'
  +DB_CMDS.map(function(c){return '<option value="'+c[0]+'">'+c[0]+" "+c[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>数据（十六进制，如桌号人数 01 04）</span><input id="db-data" value="01 04" aria-label="点菜宝数据"></label>'
  +'</div>'
  +'<div class="row"><button class="btn pri" data-act="db-frame-build">生成报文</button>'
  +'<button class="btn" data-act="db-json-build">生成点菜 JSON</button></div>'
  +'<label class="f" style="margin-top:12px"><span>报文（可粘贴真机发来的帧解析）</span>'
  +'<textarea id="db-frame" rows="4" aria-label="点菜宝报文" placeholder="AA 55 …">'+esc(window._dbFrame||"")+"</textarea></label>"
  +'<div class="row"><button class="btn pri" data-act="db-frame-parse">解析报文</button>'
  +'<span class="muted" id="db-frame-msg">'+esc(window._dbFrameMsg||"")+"</span></div>"
  +'<p class="muted" style="margin-top:10px">命令表：'
  +DB_CMDS.map(function(c){return c[0]+" "+c[1]}).join(" · ")
  +'。HTTP 接口：POST /api/order，报文 {cmd:"order",table:"A1",waiter:"小王",items:[{dish:"回锅肉",qty:1}]}，'
  +'开台 cmd=open、加菜 cmd=add、退菜 cmd=return、催菜 cmd=urge、结账 cmd=pay、叫服务员 cmd=call。</p>'
  +'<h3 style="margin-top:22px">我的点菜宝</h3>'
  +(d.devices.length?d.devices.map(function(dev){
     var bn=(DB_BRANDS.filter(function(x){return x[0]===dev.brand})[0]||[])[1]||dev.brand;
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<b>'+esc(dev.no)+'</b><span>'+esc(bn)+'</span>'
      +(dev.waiter?'<span class="muted">服务员 '+esc(dev.waiter)+"</span>":"")
      +'<span class="badge b-free">已登记</span><span class="grow"></span>'
      +'<button class="btn" data-act="go" data-v="waiter">点菜</button>'
      +'<button class="btn danger" data-act="db-dev-del" data-id="'+dev.id+'">删除</button></div>'}).join("")
   :'<p class="muted">还没有登记点菜宝，在下面加一台。</p>')
  +'<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>点菜宝编号</span><input id="db-dev-no" placeholder="如 1号机" aria-label="点菜宝编号"></label>'
  +'<label class="f"><span>品牌</span><select id="db-dev-brand" aria-label="点菜宝品牌">'
  +DB_BRANDS.map(function(x){return '<option value="'+x[0]+'">'+esc(x[1])+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>服务员</span><input id="db-dev-waiter" placeholder="谁拿这台" aria-label="点菜宝服务员"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="db-dev-add">添加点菜宝</button></div>';
 return h}

function softCenterHtml(){
 var items=[
  ["酷狗音乐","店里放歌","open","https://www.kugou.com/download/","打开官网下载"],
  ["搜狗输入法","打字输入","open","https://pinyin.sogou.com/","打开官网下载"],
  ["向日葵远程","远程协助","open","https://sunlogin.oray.com/download","打开官网下载"],
  ["离线万能驱动包","打印机驱动不用联网预装","universal","","一键预装"],
  ["微信","微信电脑版","soft","wechat","一键下载安装"],
  ["谷歌浏览器","Chrome","soft","chrome","一键下载安装"],
  ["解压缩软件 7-Zip","免费，解 zip/rar/7z，已内置","soft","7zip","一键安装（内置）"],
  ["Office 办公（WPS 免费版）","Word/Excel 兼容，老版微软 Office 不免费，用免费 WPS","soft","wps","一键下载安装"]];
 return '<h3>软件中心</h3><p class="muted">点安装自动下载官网安装包并打开安装；标内置的不用联网。</p>'
  +items.map(function(it){
    var act=it[2]==="soft"?'data-act="soft-install" data-v="'+it[3]+'"'
      :it[2]==="universal"?'data-act="driver-universal"'
      :'data-act="driver-open" data-url="'+it[3]+'"';
    return '<div class="row" style="justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)">'
     +'<div><b style="font-size:17px">'+it[0]+'</b><div class="muted">'+it[1]+'</div></div>'
     +'<button class="btn pri big" '+act+'>'+it[4]+'</button></div>'}).join("")}
function toolDetailHtml(){
 return {receipt:receiptSettingsHtml,calc:calcHtml,shot:shotHtml,remote:remoteHtml,ime:imeHtml,zip:zipHtml,
  ip:ipHtml,chrome:chromeHtml,music:musicHtml,wechat:wechatHtml,driver:driverHtml,
  net:netHtml,qrgen:qrGenHtml,barcode:barcodeHtml,note:noteHtml,links:linksHtml,
  sysinfo:sysInfoHtml,cache:cacheHtml,logexp:logExpHtml,weather:weatherHtml,dianbao:dianbaoHtml,softcenter:softCenterHtml}[toolSel]()
  ||calcHtml()}
/* 小票单据设置：放在打印页首，不在系统设置 */
var ticketEditType="bill";
function tf(id,label,val,type,opts){
 if(type==="sel")return '<label class="f"><span>'+label+'</span><select id="'+id+'" aria-label="'+label+'">'
  +opts.map(function(o){return '<option value="'+o[0]+'"'+(String(val)===String(o[0])?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>";
 return '<label class="f"><span>'+label+'</span><input id="'+id+'" aria-label="'+label
  +'" type="'+(type||"text")+'" value="'+esc(val==null?"":val)+'"></label>'}
function tsw(id,label,on){
 return '<label class="switch"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+"> "+label+"</label>"}
function receiptSettingsHtml(){
 var cfg=ensureReceiptCfg(),type=ticketEditType,tc=ensureTicketCfg(type);
 var groups=[["前台","前台单据"],["厨房","后厨单据"],["标签","标签单据"]];
 var fieldGrp={showStore:"店面",showLogo:"店面",showPhone:"店面",showAddr:"店面",showTail:"店面",
  showBillNo:"单据",showSeq:"单据",showTable:"单据",showPeople:"单据",showTime:"单据",
  showOpenedAt:"单据",showWaiter:"单据",showCashier:"单据",showStation:"单据",showReprintMark:"单据",
  showUnitPrice:"菜品",showQty:"菜品",showAmount:"菜品",showNote:"菜品",showTaste:"菜品",showWeight:"菜品",
  showMember:"会员",showPoints:"会员",showBalance:"会员"};
 function sec(title,sub,body,open){
  return '<details class="rcpt-sec"'+(open?" open":"")+'><summary>'+title
   +(sub?'<small>'+sub+"</small>":"")+"</summary>"
   +'<div class="rcpt-body">'+body+"</div></details>"}
 function actions(){
  return '<div class="rcpt-actions"><button class="btn pri big" data-act="receipt-save">保存'
   +ticketLabel(type)+'设置</button>'
   +'<button class="btn" data-act="receipt-preview">预览单据</button>'
   +'<button class="btn" data-act="ticket-test-print">测试打印</button>'
   +'<button class="btn" data-act="receipt-reset">恢复默认</button></div>'}
 var storeBody='<div class="param-grid">'
  +tf("rp-name","店名",S.store.name)+tf("rp-phone","联系电话",S.store.phone)
  +tf("rp-addr","店铺地址",S.store.address)
  +'<label class="f"><span>系统维护联系方式（总部维护，商家不可改）</span><input id="rp-maint" disabled style="opacity:.55;background:#eee" value="'+esc(hqContact().maint||("维护电话 "+hqContact().phone))+'"></label>' 
  +'</div><div class="row" style="margin-top:12px">'
  +'<label class="btn">上传店标<input type="file" id="rp-logo" accept="image/*" style="display:none"></label>'
  +(safeQr(S.store.logo)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(S.store.logo))+'" alt="店铺店标" style="width:44px;height:44px;object-fit:contain;border-radius:10px"><button class="btn" data-act="rp-logo-clear">去掉店标</button>':"")
  +'<label class="btn">上传二维码<input type="file" id="rp-qr" accept="image/*" style="display:none"></label>'
  +(safeQr(S.store.qr)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(S.store.qr))+'" alt="单据二维码" style="width:44px;height:44px;object-fit:contain;border-radius:10px"><button class="btn" data-act="rp-qr-clear">改回自动生成</button>':"")
  +"</div>";
 var layoutBody='<div class="param-grid">'
  +tf("tk-paper","纸宽",tc.paper,"sel",[["80","80mm"],["58","58mm"]])
  +tf("tk-font","正文字号",tc.font,"sel",[12,13,14,15,16,18,20].map(function(n){return[n,n+"px"]}))
  +tf("tk-title-font","标题字号",tc.titleFont,"sel",[16,18,20,22,24,28].map(function(n){return[n,n+"px"]}))
  +tf("tk-line-height","行距",tc.lineHeight,"number")
  +tf("tk-margin","边距（mm）",tc.marginMm,"number")
  +tf("tk-align","对齐",tc.align,"sel",[["left","左对齐"],["center","居中"]])
  +tf("tk-separator","分隔线",tc.separator,"sel",[["-","虚线 -"],["=","双线 ="],["*","星线 *"],["·","点线 ·"],["none","无分隔线"]])
  +tf("tk-lang","语言",tc.lang,"sel",[["zh","中文"],["zh-en","中英双语标题"]])
  +'</div><div class="param-sec">菜品排列</div><div class="param-grid">'
  +tf("tk-sort","菜品排序",tc.sortItems,"sel",[["order","下单顺序"],["cat","按分类"],["price","按价格"]])
  +tf("tk-merge-mode","相同菜品",tc.mergeSame?"merge":"split","sel",
    [["merge","合并成一行"],["split","逐行分开"]])
  +tf("tk-field-order","版块顺序",tc.fieldOrder,"sel",
    [["head,items,fees,discount,pay,member,foot","标准顺序"],
     ["head,member,items,fees,discount,pay,foot","会员在菜品前"],
     ["head,items,discount,fees,pay,member,foot","优惠在费用前"],
     ["head,items,fees,discount,member,pay,foot","会员在支付前"]])
  +'</div><div class="param-switches">'
  +tsw("tk-bold-title","标题加粗",tc.boldTitle)+tsw("tk-bold-amount","金额加粗",tc.boldAmount)
  +tsw("tk-hide-returned","隐藏已退菜",tc.hideReturned)
  +tsw("tk-hide-gift-price","赠菜不显价",tc.hideGiftPrice)+"</div>";
 var titleBody='<div class="param-grid">'
  +tf("tk-title","单据标题",tc.titleCustom)
  +tf("tk-header","页眉文字",tc.headerText)
  +tf("tk-footer","页脚文字",tc.footerText)
  +tf("tk-ad","广告语",tc.adText)
  +tf("tk-store-align","店名位置",tc.storeAlign||"center","sel",[["left","靠左"],["center","居中"],["right","靠右"]])
  +tf("tk-title-align","单据名称位置",tc.titleAlign||"center","sel",[["left","靠左"],["center","居中"],["right","靠右"]])
  +tf("tk-title-pos","店名/单据名顺序",tc.titlePos||"afterStore","sel",[["afterStore","店名在上，单据名在下"],["top","单据名在上，店名在下"]])
  +"</div>";
 var fieldBody='<div class="rcpt-field-head"><span>显示字段</span><span>字号</span><span>显示内容</span><span>排序</span></div>'
  +'<div class="rcpt-fields">'
  +ticketFieldSeq(tc).map(function(key){
    var label=(TICKET_FIELDS.filter(function(x){return x[0]===key})[0]||[])[1]||key;
    var fc=ticketFieldCfg(tc,key);
    return '<div class="rcpt-field-row">'
     +'<span>'+tsw("tk-"+key,label,tc[key])
     +'<span class="rcpt-grp">'+(fieldGrp[key]||"金额")+"</span></span>"
     +'<select id="tkf-size-'+key+'" aria-label="'+label+'字号">'
     +[0,12,14,16,18,20,24,28,32].map(function(n){
       return '<option value="'+n+'"'+(fc.size===n?" selected":"")+">"
        +(n?n+"px":"跟随正文")+"</option>"}).join("")
     +"</select>"
     +'<input type="text" id="tkf-text-'+key+'" aria-label="'+label+'内容" placeholder="留空用默认" value="'+esc(fc.text)+'">'
     +'<span class="rcpt-move"><button class="btn" data-act="ticket-field-up" data-v="'+key+'" aria-label="'+label+'上移">↑</button>'
     +'<button class="btn" data-act="ticket-field-down" data-v="'+key+'" aria-label="'+label+'下移">↓</button></span>'
     +"</div>"}).join("")
  +"</div>";
 var qrBody='<div class="param-switches">'
  +tsw("tk-showQr","显示二维码",tc.showQr)+tsw("tk-showBarcode","显示条码（单号）",tc.showBarcode)
  +'</div><div class="param-grid">'
  +tf("tk-qr-size","二维码大小（px）",tc.qrSize,"number")
  +tf("tk-logo-size","店标大小（px）",tc.logoSize,"number")
  +tf("tk-qr-pos","二维码位置",tc.qrPos,"sel",[["foot","尾部"],["head","头部"]])
  +"</div>";
 var stationOpts=[["","不指定"],["前台","前台"],["厨房","厨房"],["凉菜","凉菜"],["吧台","吧台"],["面点","面点"],["烧烤","烧烤"],["酒水","酒水"]];
 if(tc.station&&!stationOpts.some(function(o){return o[0]===tc.station}))
  stationOpts.push([tc.station,tc.station]);
 var printBody='<div class="param-switches">'
  +tsw("tk-enabled","启用这张单据",tc.enabled)
  +tsw("tk-auto","自动打印",tc.autoPrint)
  +tsw("tk-one-dish","一菜一纸",tc.oneDishPerPaper)
  +tsw("tk-move-items","转台合台展示菜品",tc.moveShowItems!==false)
  +tsw("tk-drawer","打印后弹钱箱",tc.drawer)
  +'</div><div class="param-grid">'
  +tf("tk-printer-kind","打印机类别",tc.printerKind,"sel",
    [["前台","前台"],["厨房","厨房"],["凉菜","凉菜"],["吧台","吧台"],["标签","标签"],["跟随","跟随下单区域"]])
  +'<label class="f"><span>指定打印机</span>'
  +'<select id="tk-printer-id" aria-label="指定打印机">'
  +'<option value="">按类别自动选</option>'
  +S.printers.map(function(pr){
    return '<option value="'+pr.id+'"'+(tc.printerId===pr.id?" selected":"")
     +">"+esc((pr.code?pr.code+" ":"")+pr.name)+"</option>"}).join("")
  +"</select></label>"
  +tf("tk-station","档口",tc.station,"sel",stationOpts)
  +tf("tk-copies","打印份数",tc.copies,"number")
  +tf("tk-cut","切纸",tc.cut,"sel",[["full","全切"],["partial","半切"],["none","不切纸"]])
  +tf("tk-feed","走纸行数",tc.feedLines,"number")
  +tf("tk-beep","蜂鸣次数",tc.beepTimes,"number")
  +tf("tk-delay","延迟打印（秒）",tc.delaySec,"number")
  +"</div>";
 var h='<div class="card" id="receiptCard">'
  +'<h3>单据编辑 · '+ticketLabel(type)+'</h3>'
  +'<div class="rcpt-head"><span class="sp"></span>'+actions()+"</div>"
  +'<div class="rcpt-groups">'
  +groups.map(function(g){
    return '<div class="rcpt-group"><span>'+g[1]+'</span>'
     +'<div class="ticket-tabs" role="group" aria-label="'+g[1]+'">'
     +TICKET_TYPES.filter(function(x){return x[2]===g[0]}).map(function(x){
       return '<button data-act="ticket-tab" data-v="'+x[0]+'" class="'+(type===x[0]?"on":"")+'">'+x[1]+"</button>"}).join("")
     +"</div></div>"}).join("")
  +"</div>"
  +'<div class="rcpt-layout"><div class="rcpt-main">'
  +sec("店面信息","所有单据共用",storeBody)
  +sec("纸张版式",tc.paper+"mm · 正文"+tc.font+"px",layoutBody)
  +sec("标题 · 页眉页脚","",titleBody)
  +sec("字段设置","显示 · 字号 · 内容 · 排序",fieldBody)
  +sec("二维码 · 条码","",qrBody)
  +sec("打印动作",tc.copies+"份 · "+tc.printerKind,printBody)
  +actions()
  +'</div><div class="rcpt-preview"><h4>预览 · '+ticketLabel(type)+"</h4>"
  +receiptHtml(ticketSampleText(type),type)
  +"</div></div></div>";
 return h}
/* 打印助手令牌: 电脑版主进程 IPC dscj-print-agent-token 生成,
   手机/副机借打印时填此令牌。桥名多路兼容, 网页版无桥如实提示。 */
function printAgentTokenFetch(){
 if(window._printAgentToken)return Promise.resolve(window._printAgentToken);
 var tries=[];
 try{
  [window.dscjPrint,window.electronAPI,window.PCPosNative,window.dscjTools]
   .forEach(function(b){if(!b)return;
    ["agentToken","printAgentToken","getPrintAgentToken"].forEach(function(fn){
     if(typeof b[fn]==="function")tries.push(function(){return b[fn]()})});
    if(typeof b.invoke==="function")
     tries.push(function(){return b.invoke("dscj-print-agent-token")})});
 }catch(e){}
 var chain=Promise.reject(new Error("no-bridge"));
 tries.forEach(function(t){
  chain=chain.catch(function(){return t()}).then(function(r){
   var tok=r&&(r.token||r);
   if(typeof tok==="string"&&tok){window._printAgentToken=tok;return tok}
   throw new Error("empty")})});
 return chain.catch(function(){return ""})}
function printAgentTokenRowHtml(){
 var tok=window._printAgentToken||"";
 if(!tok&&!window._printAgentTokenAsked){
  window._printAgentTokenAsked=1;
  printAgentTokenFetch().then(function(t){
   var el=document.getElementById("ps-agent-token");
   if(el)el.value=t||"电脑版才有令牌（网页版没有）";
   var cp=document.getElementById("ps-agent-token-copy");
   if(cp)cp.disabled=!t})}
 return '<div class="param-sec">打印助手令牌</div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<label class="f" style="flex:1;min-width:260px"><span>本机打印助手令牌（手机/副机借打印时填这个）</span>'
  +'<input id="ps-agent-token" readonly value="'
  +esc(tok||"正在读取…")+'" aria-label="打印助手令牌"></label>'
  +'<button class="btn pri" id="ps-agent-token-copy" data-act="print-agent-token-copy"'
  +(tok?"":" disabled")+'>复制令牌</button>'
  +'<button class="btn" data-act="print-agent-token-refresh">重新读取</button></div>'
  +'<p class="muted">令牌由电脑版自动生成，不要发给外人；换电脑后令牌会变，副机要重新填。</p>'}
function printSettingsCardHtml(){
 var ps=ensurePrintSettings();
 function prOpts(sel){
  return '<option value="">不指定</option>'+S.printers.map(function(pr){
   return '<option value="'+pr.id+'"'+(sel===pr.id?" selected":"")+">"
    +esc((pr.code?pr.code+" ":"")+pr.name)+"</option>"}).join("")}
 return '<div class="card" id="printSettingsCard"><h3>打印设置</h3>'
  +'<div class="param-sec">打印机 · 单据 · 区域绑定</div>'
  +'<p class="muted">单据打印机/份数/切纸在「单据编辑」设；'
  +'区域/档口绑定在打印机列表/编辑里</p>'
  +'<div class="param-grid">'
  +'<label class="f"><span>默认前台打印机</span><select id="ps-default-front" aria-label="默认前台打印机">'+prOpts(ps.defaultFront)+"</select></label>"
  +'<label class="f"><span>默认厨房打印机</span><select id="ps-default-kitchen" aria-label="默认厨房打印机">'+prOpts(ps.defaultKitchen)+"</select></label>"
  +'<label class="f"><span>备用前台打印机</span><select id="ps-backup-front" aria-label="备用前台打印机">'+prOpts(ps.backupFront)+"</select></label>"
  +'<label class="f"><span>备用厨房打印机</span><select id="ps-backup-kitchen" aria-label="备用厨房打印机">'+prOpts(ps.backupKitchen)+"</select></label>"
  +"</div>"
  +'<div class="param-sec">故障 · 重打 · 记录</div><div class="param-grid">'
  +tf("ps-retry-sec","自动重试间隔（秒）",ps.retrySec,"number")
  +tf("ps-max-retries","最多自动重试次数",ps.maxRetries,"number")
  +tf("ps-record-keep","打印记录保留条数",ps.recordKeep,"number")
  +tf("ps-delay","打印延迟（秒）",ps.printDelaySec,"number")
  +tf("ps-heartbeat","打印机巡检间隔（秒）",ps.heartbeatSec,"number")
  +tf("ps-label-w","标签宽（mm）",ps.labelW,"number")
  +tf("ps-label-h","标签高（mm）",ps.labelH,"number")
  +"</div><div class=\"param-switches\">"
  +tsw("ps-auto-retry","失败自动重试补打",ps.autoRetry)
  +tsw("ps-failover","故障自动切备用打印机",ps.failover)
  +tsw("ps-fault-voice","故障语音播报",ps.faultVoice)
  +tsw("ps-fault-modal","故障弹窗提醒",ps.faultModal)
  +tsw("ps-split-kitchen","后厨按分类/档口分单打印",ps.splitKitchen)
  +tsw("ps-auto-reconnect","断线自动重连",ps.autoReconnect)+"</div>"
  +'<p class="muted">巡检记录最后检测时间 · 网页版以实际打印为准</p>' 
  +'<div class="param-sec">移动打印 · 云打印</div><div class="param-grid">'
  +tf("ps-cloud-url","云打印接口地址（预留，填了才走云打印）",ps.cloudPrintUrl)
  +'<label class="f"><span>云打印口令</span><input id="ps-cloud-token" type="password" value="'+esc(ps.cloudPrintToken||"")+'" aria-label="云打印口令"></label>'
  +"</div><div class=\"param-switches\">"
  +tsw("ps-mobile","允许手机/平板移动打印（同一账号下单出单）",ps.mobilePrint)+"</div>"
  +'<p class="muted">手机/扫码下单从本机打印机出单；'
  +'云打印未填接口进补打队列</p>'
  +printAgentTokenRowHtml()
  +'<div class="row"><button class="btn pri big" data-act="print-settings-save">保存打印设置</button></div></div>'}
/* 打印记录列表：筛选/搜索/查看内容/重打/导出 */
var printRecF="全部",printRecQ="";
function printRecBadge(st){
 return st==="成功"?'<span class="badge b-free">成功</span>'
  :st==="已补打成功"?'<span class="badge b-res">已补打成功</span>'
  :st==="失败待补打"?'<span class="badge" style="background:rgba(201,59,50,.1);color:#c93b32">失败待补打</span>'
  :st==="已取消"?'<span class="badge b-risk">已取消</span>'
  :'<span class="badge b-busy">'+esc(st||"待打印")+'</span>'}
function printRecFiltered(){
 ensurePrintRecords();
 return S.printRecords.filter(function(r){
  if(printRecF!=="全部"&&r.status!==printRecF)return false;
  if(printRecQ&&((r.title||"")+(r.printerName||"")+(r.area||"")+(r.content||""))
   .indexOf(printRecQ)<0)return false;
  return true})}
function printRecListHtml(){
 var list=printRecFiltered();
 if(!list.length)return '<div class="muted">暂无打印记录，下单、预结单、结账、测试打印后都会记在这里。</div>';
 return '<table><tr><th>时间</th><th>单据</th><th>打印机</th><th>状态</th><th>操作</th></tr>'
  +list.slice(0,50).map(function(r){
   var inQueue=(S.printQueue||[]).some(function(j){return j.id===r.jobId&&j.status!=="done"});
   return "<tr><td>"+esc(r.doneAt||r.createdAt||"")+"</td>"
    +"<td><b>"+esc(r.title)+"</b>"
    +((r.kind||r.area)?'<br><span class="muted">'+esc([r.kind,r.area].filter(Boolean).join(" · "))+"</span>":"")
    +(r.lastError?'<br><span style="color:#c93b32">'+esc(r.lastError)
      +(r.retries?" · 已重试 "+r.retries+" 次":"")+"</span>"
      :r.retries?'<br><span class="muted">重试 '+r.retries+" 次后成功</span>":"")
    +"</td><td>"+esc(r.printerName||"—")+"</td>"
    +"<td>"+printRecBadge(r.status)+"</td>"
    +'<td><button class="mini" data-act="print-rec-view" data-id="'+r.id+'">查看</button> '
    +(r.status==="失败待补打"&&inQueue
      ?'<button class="mini" data-act="print-retry" data-id="'+r.jobId+'">立即补打</button> '
      :'<button class="mini" data-act="print-rec-reprint" data-id="'+r.id+'">重打</button> ')
    +'<button class="mini red" data-act="print-rec-del" data-id="'+r.id+'">删记录</button>'
    +"</td></tr>"}).join("")
  +"</table>"
  +(list.length>50?'<p class="muted">只显示最近 50 条，共 '+list.length+' 条，导出 CSV 看全部。</p>':"")}
function printRecordsCardHtml(){
 ensurePrintRecords();
 var all=S.printRecords;
 var n=function(st){return all.filter(function(r){return r.status===st}).length};
 return '<div class="card" id="printRecordsCard"><h3>打印记录（'+all.length+' 条）</h3>'
  +'<p class="muted">成功 '+n("成功")+' · 已补打成功 '+n("已补打成功")
  +' · 失败待补打 '+n("失败待补打")+' · 已取消 '+n("已取消")+'</p>'
  +'<div class="row" style="margin-bottom:12px"><div class="tabs" style="margin:0">'
  +["全部","成功","已补打成功","失败待补打","已取消"].map(function(f){
    return '<button data-act="print-rec-filter" data-v="'+f+'" class="'
     +(printRecF===f?"on":"")+'">'+f+"</button>"}).join("")
  +'</div><input id="printRecQ" class="grow" placeholder="搜单据 / 打印机 / 内容" value="'
  +esc(printRecQ)+'" aria-label="搜索打印记录">'
  +'<button class="btn" data-act="print-rec-export">导出 CSV</button>'
  +(all.length?'<button class="btn" data-act="print-rec-clear">清空记录</button>':"")
  +'</div><div id="printRecList">'+printRecListHtml()+"</div></div>"}
function vPrinters(){
 var base=S.settings.printerBase||"192.168.1.200";
 var bp=ipParts(base)||[192,168,1,200];
 var prefix=bp[0]+"."+bp[1]+"."+bp[2]+".";
 var seen={},conflicts=0;
 S.printers.forEach(function(pr){if(seen[pr.ip])conflicts++;seen[pr.ip]=(seen[pr.ip]||0)+1});
 var h='<div class="card"><h3>打印故障提示</h3>'
  +'<label class="switch"><input type="checkbox" id="pf-alert-on"'
  +((!S.settings||S.settings.printFaultAlert!==false)?" checked":"")
  +'> 营业界面显示打印故障提示</label> '
  +'<button class="btn pri" data-act="print-fault-alert-save">保存</button></div>';
 h+=receiptSettingsHtml();
 h+=printSettingsCardHtml();
 h+=printChannelCardHtml();
 h+='<div class="card"><h3>打印机号段</h3>'
  +'<p class="muted">前台 '+prefix+bp[3]+' 起 · 厨房 '+prefix+(bp[3]+10)
  +' 起 · 凉菜 '+prefix+(bp[3]+20)+' 起 · 吧台 '+prefix+(bp[3]+30)+' 起 · 标签 '+prefix+(bp[3]+40)
  +' 起</p>'
  +'<div class="row"><label>号段起点 <input id="pr-base" value="'+esc(base)+'" style="width:170px" aria-label="号段起点"></label>'
  +'<button class="btn pri" data-act="printer-scan">扫描分配号段</button>'
  +(conflicts?'<button class="btn danger" data-act="printer-fix">修复 '+conflicts+' 处 IP 冲突</button>'
    :'<span class="badge b-free">无 IP 冲突</span>')
  +"</div>";
 /* 号段占用图 */
 var byIp={};S.printers.forEach(function(pr){byIp[pr.ip]=pr});
 h+='<div class="row" style="margin-top:16px;gap:6px">';
 for(var last=bp[3];last<=Math.min(254,bp[3]+49);last++){
  var ip=prefix+last,pr2=byIp[ip];
  h+='<span class="badge '+(pr2?"b-busy":"b-free")+'" title="'+esc(pr2?pr2.name+"（"+(pr2.cat||printerCat(pr2.kind).cat)+"）":"空闲")
   +'" style="min-width:52px;text-align:center;font-weight:800;'+(pr2?"background:#fde8e5;color:#c0392b;box-shadow:inset 0 0 0 1.5px #e5736b":"background:#e6f6ec;color:#1e7d4f;box-shadow:inset 0 0 0 1.5px #57b47e")+'">.'+last+(pr2?" "+esc(pr2.code||printerCat(pr2.kind).code):"")+"</span>"}
 h+="</div></div>";
 h+=printerSearchCardHtml();
 var cover=S.areas.map(function(a){
  var bound=S.printers.filter(function(pr){return (pr.areas||[]).indexOf(a)>=0});
  return esc(a)+" → "+(bound.length?bound.map(function(pr){return esc(pr.name)}).join("、"):"全部区域打印机")}).join(" · ");
 h+='<div class="card"><div class="row"><h3 style="margin:0">打印机（'+S.printers.length+' 台）</h3><span class="grow"></span>'+bulkBtn("printer")+'</div>'
  +'<p class="muted">绑定区域'
  +(cover?"<br>"+cover:"")+"</p>"
  +'<table><tr><th>编号</th><th>名称</th><th>归类</th><th>绑定桌台区域</th><th>IP : 端口</th><th>状态</th><th>操作</th></tr>'
  +S.printers.map(function(pr){
   var dup=seen[pr.ip]>1;
   return "<tr><td><b>"+esc(pr.code||"未编号")+"</b></td><td>"+esc(pr.name)+'<br><span class="muted">'+esc(printerMetaText(pr))+'</span><br><span class="muted">真打印：'+esc(printerChannelLabel(pr))+"</span></td><td>"
    +'<span class="badge b-res">'+esc(pr.cat||printerCat(pr.kind).cat)+"</span> "+esc(pr.kind)+"</td>"
    +'<td style="min-width:240px"><div class="bind-chips">'
    +'<button class="bind-chip'+(!(pr.areas||[]).length?" on":"")+'" data-act="printer-area-all" data-id="'+pr.id+'">全部区域</button>'
    +S.areas.map(function(a){
       return '<button class="bind-chip'+((pr.areas||[]).indexOf(a)>=0?" on":"")
        +'" data-act="printer-area" data-id="'+pr.id+'" data-a="'+esc(a)+'">'+esc(a)+" "
        +S.tables.filter(function(x){return x.area===a}).length+"桌</button>"}).join("")
    +"</div></td><td"
    +(dup?' style="color:#c93b32;font-weight:700"':"")+">"+esc(pr.ip)+":"+pr.port+(dup?"（冲突）":"")+"</td><td>"
    +'<span class="badge '+(pr.on?"b-free":"b-res")+'">'+(pr.on?"已连接":"未连接")+"</span></td><td>"
    +'<select data-printer-fault="'+pr.id+'" aria-label="打印机状态" style="min-height:34px;padding:4px 8px">'
    +["正常","缺纸","卡纸","离线","网络不通"].map(function(f){
       return '<option '+(pr.fault===f?"selected":"")+">"+f+"</option>"}).join("")+"</select> "
    +'<button class="mini" data-act="printer-assign" data-id="'+pr.id+'">重新分配</button>'
    +'<button class="mini" data-act="printer-edit" data-id="'+pr.id+'">编辑</button>'
    +'<button class="mini" data-act="printer-test" data-id="'+pr.id+'">测试打印</button>'
    +'<button class="mini" data-act="printer-driver" data-id="'+pr.id+'">驱动</button>'
    +'<button class="mini" data-act="printer-toggle" data-id="'+pr.id+'">'+(pr.on?"断开":"连接")+"</button>"
    +'<button class="mini red" data-act="printer-del" data-id="'+pr.id+'">删除</button></td></tr>'}).join("")
  +"</table>"
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap"><input id="pr-name" placeholder="打印机名" class="grow">'
  +'<select id="pr-kind" aria-label="打印机类型"><option>收银</option><option>前台</option><option>后厨</option><option>厨房</option><option>凉菜</option><option>吧台</option><option>标签</option></select>'
  +'<select id="pr-interface" aria-label="打印机接口"><option>网口</option><option>USB</option><option>蓝牙</option><option>WiFi</option><option>串口</option></select>'
  +'<select id="pr-paper" aria-label="纸宽"><option value="80">80mm</option><option value="58">58mm</option></select>'
  +'<input id="pr-ip" placeholder="IP 留空自动分配号段" class="grow">'
  +'<button class="btn pri" data-act="printer-add">添加打印机</button></div>'
  +'</div>';
 var pending=S.printQueue.filter(function(j){return j.status!=="done"});
 var doneJobs=S.printQueue.filter(function(j){return j.status==="done"});
 h+='<div class="card"><h3>补打队列</h3>'
  +(pending.length?pending.map(function(j){
     return '<div class="row" style="padding:11px 0;border-bottom:1px solid var(--line)">'
      +'<span class="badge" style="background:rgba(201,59,50,.1);color:#c93b32">'+esc(j.lastError||"待打印")+"</span>"
      +'<div class="grow"><b>'+esc(j.title)+'</b><div class="muted">'+esc(j.printerName)+" · "+j.createdAt
      +" "+(j.area?" · "+esc(j.area):"")+" 入队 · 已重试 "+j.retries+" 次 · 自动重试中</div></div>"
      +'<button class="btn pri" data-act="print-retry" data-id="'+j.id+'">立即补打</button>'
      +'<button class="btn" data-act="print-cancel" data-id="'+j.id+'">取消任务</button></div>'}).join("")
    :'<div class="muted">暂无待补打</div>')
  +(doneJobs.length?'<p class="muted" style="margin-top:12px">最近打印成功：'
     +doneJobs.slice(0,5).map(function(j){return esc(j.title)+" "+esc(j.doneAt||"")}).join(" · ")+"</p>":"")
  +"</div>";
 h+=printRecordsCardHtml();
 h+='<div class="card"><h3>打印故障记录</h3>'
  +(S.printFaults.length?'<table><tr><th>时间</th><th>单据</th><th>打印机</th><th>故障</th><th>状态</th></tr>'
    +S.printFaults.slice(0,20).map(function(f){return "<tr><td>"+esc(f.t)+"</td><td>"+esc(f.title)
      +"</td><td>"+esc(f.printer)+"</td><td>"+esc(f.type)+"</td><td>"
      +'<span class="badge '+(f.resolved?"b-free":"b-busy")+'">'+(f.resolved?"已补打恢复":"待处理")+"</span></td></tr>"}).join("")
    +"</table>":'<div class="muted">暂无故障记录</div>')
  +"</div>";
 return h;
}
