/* 点食成金补丁层 patch-08-patch-76056.js（原 index.html 76056 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 自助/火锅业态补丁层 BF（2026-12-20 通宵副本）
   基线：~/workspace/.dscj-build/app/index.html 当前源码 v1.0.78
   （已含 FC2/MT/CF/RT 补丁，BF 叠最外层）。
   原则：纯追加 script，只包装原函数 + render 后装饰，
   只在自助餐/火锅业态（bizModeName() 为「自助餐」或「火锅」）
   生效；其他业态零改动。隔离只藏入口不删数据。
   学海底捞式服务流程（等位关怀/入座关怀/服务呼叫待办/巡台/
   满意度/锅底拼锅/按人头套餐），不抄任何品牌 logo/素材/品名，
   种子均为通用名、示例价。
   复用原引擎：自助计时与服务面板、syncPerPersonFees 按人收费、
   S.waitCall 等位、送单/退菜、billVoidModal 退单、交班/日结检查。
   未接通如实标：服务铃/手环硬件未接通（本机登记待办）、
   等位短信未接通、叫号器硬件未验证（走系统语音）、
   真支付走现有结账通道、后厨打印走现有打印队列。
   ============================================================ */
(function(){
"use strict";
if(window.__bf)return;window.__bf=1;
/* 主脚本 text/plain 块 IDB 预载后异步执行：等就绪再包装（同 FC2/MT/CF/RT） */
function bfBoot(){

/* ---------- 基础 ---------- */
function bfMode(){try{return typeof bizModeName==="function"?bizModeName():""}catch(e){return ""}}
function bfOn(){var m=bfMode();return m==="自助餐"||m==="火锅"}
function bfIsBuffet(){return bfMode()==="自助餐"}
function bfR2(n){return Math.round((+n||0)*100)/100}
var BF_PKGS_DEF=[
 {id:"bf-pkg-lunch",name:"午市自助套餐",price:78,per:"person",people:1,desc:"午市按人"},
 {id:"bf-pkg-dinner",name:"晚市自助套餐",price:98,per:"person",people:1,desc:"晚市按人"},
 {id:"bf-pkg-duo",name:"双人火锅套餐",price:168,per:"table",people:2,desc:"整桌2人"},
 {id:"bf-pkg-quad",name:"四人火锅套餐",price:298,per:"table",people:4,desc:"整桌4人"}];
function bfCfg(){
 if(!S.buffetCfg||typeof S.buffetCfg!=="object")S.buffetCfg={};
 var c=S.buffetCfg,g=(typeof gapCfg==="function")?gapCfg():{};
 if(c.adult==null)c.adult=+g.buffetPrice||98;
 if(c.child==null)c.child=49;
 if(c.senior==null)c.senior=68;
 if(c.waitAvgMin==null)c.waitAvgMin=12;
 if(c.svcWarnMin==null)c.svcWarnMin=5;
 if(!Array.isArray(c.pkgs)||!c.pkgs.length)
  c.pkgs=BF_PKGS_DEF.map(function(p){return{id:p.id,name:p.name,price:p.price,per:p.per,people:p.people,desc:p.desc}});
 return c}
function bfPkg(id){return bfCfg().pkgs.filter(function(p){return p.id===id})[0]||null}
function bfTable(){return (typeof curTable!=="undefined"&&curTable&&typeof tableById==="function")
 ?tableById(curTable):null}
function bfHeads(t){
 if(!t.bfHeads||typeof t.bfHeads!=="object")
  t.bfHeads={adult:Math.max(0,parseInt(t.people,10)||0),child:0,senior:0,free:0};
 ["adult","child","senior","free"].forEach(function(k){
  t.bfHeads[k]=Math.max(0,parseInt(t.bfHeads[k],10)||0)});
 return t.bfHeads}
function bfHeadTotal(t){var h=bfHeads(t);return h.adult+h.child+h.senior+h.free}
function bfPayingHeads(t){var h=bfHeads(t);return h.adult+h.child+h.senior}
function bfPlan(t){
 if(!t.bfPlan||typeof t.bfPlan!=="object")
  t.bfPlan={type:bfIsBuffet()?"head":"single",pkgId:"",qty:1};
 if(!t.bfPlan.qty||t.bfPlan.qty<1)t.bfPlan.qty=1;
 return t.bfPlan}
var BF_BASES=[["清汤锅",38],["麻辣锅",48],["番茄锅",42],["菌汤锅",45],
 ["酸辣锅",45],["骨汤锅",42],["冬阴功锅",48],["寿喜烧锅",45]];
var BF_POTS=[["单锅",1],["鸳鸯锅",2],["三拼锅",3],["四宫格",4]];
function bfPotSlots(pot){
 var x=BF_POTS.filter(function(p){return p[0]===pot})[0];return x?x[1]:1}
function bfBasePrice(name){
 var x=BF_BASES.filter(function(b){return b[0]===name})[0];return x?x[1]:0}
function bfBase(t){
 if(!t.bfBase||typeof t.bfBase!=="object"){
  var line=(t.order||[]).filter(function(i){return i.key==="hotpot-base"})[0];
  t.bfBase={pot:"单锅",flavors:line?[line.name]:[],spice:"微辣",avoid:[],
   dipOn:false,dipPeople:Math.max(1,parseInt(t.people,10)||2)}}
 if(!Array.isArray(t.bfBase.flavors))t.bfBase.flavors=[];
 if(!Array.isArray(t.bfBase.avoid))t.bfBase.avoid=[];
 return t.bfBase}
function bfBaseAmt(t){
 var b=bfBase(t);if(!b.flavors.length)return 0;
 var sum=b.flavors.reduce(function(s,n){return s+bfBasePrice(n)},0);
 return bfR2(sum/b.flavors.length)}
function bfSvc(t){
 if(!Array.isArray(t.buffetSvc))t.buffetSvc=[];
 if(!Array.isArray(t.buffetCare))t.buffetCare=[];
 if(!Array.isArray(t.buffetPatrol))t.buffetPatrol=[];
 return t.buffetSvc}
function bfPendingSvc(t){return bfSvc(t).filter(function(r){return !r.done})}
function bfAllPending(){
 var out=[];
 (S.tables||[]).forEach(function(t){
  bfPendingSvc(t).forEach(function(r){out.push({t:t,r:r})})});
 return out.sort(function(a,b){return (a.r.ts||0)-(b.r.ts||0)})}
function bfWaitList(){
 return (S.waitCall||[]).filter(function(q){
  return q.status==="waiting"||q.status==="called"})}
function bfWaitSize(people){
 people=parseInt(people,10)||2;
 return people<=2?"小桌":people<=4?"中桌":"大桌"}
function bfElapsedMin(t){
 return t.openedAtISO?Math.max(0,Math.floor((Date.now()-new Date(t.openedAtISO).getTime())/60000)):0}
function bfOverUnits(t){
 var mins=+(typeof gapCfg==="function"?gapCfg().buffetMinutes:120)||120;
 var el=bfElapsedMin(t);
 return el>mins?Math.ceil((el-mins)/30):0}

/* ---------- 计费同步：人头档位 / 套餐，替代原单档自助行防重复收费 ---------- */
var BF_BILL_KEYS=["bf-head-adult","bf-head-child","bf-head-senior","bf-head-free","bf-pkg"];
function bfRemoveLines(t,pred){
 /* 原地删除，绝不换 t.order 数组引用：结账防串桌校验认数组身份 */
 for(var i=t.order.length-1;i>=0;i--)
  if(pred(t.order[i]))t.order.splice(i,1)}
function bfSyncBilling(t){
 if(!bfOn()||!t||!Array.isArray(t.order))return;
 var plan=bfPlan(t),cfg=bfCfg(),heads=bfHeads(t);
 var returned={};
 t.order.forEach(function(i){if(i.status==="returned")returned[i.key]=1});
 /* BF 计费接管时移除原单档「自助餐」行，避免与人头/套餐重复收费 */
 if(plan.type!=="single"||!bfIsBuffet())
  bfRemoveLines(t,function(i){return i.key==="buffet"&&i.status!=="returned"});
 var want=[];
 function push(key,name,price,qty,note){
  if(!(qty>0)||returned[key])return;
  want.push({key:key,dishId:"",name:name,price:price,qty:qty,note:note||"",
   status:"sent",bfBill:true})}
 if(plan.type==="head"){
  var mins=+(typeof gapCfg==="function"?gapCfg().buffetMinutes:120)||120;
  push("bf-head-adult","成人自助",cfg.adult,heads.adult,"按人收费 · 限时"+mins+"分钟");
  push("bf-head-child","儿童自助",cfg.child,heads.child,"按人收费 · 儿童价");
  push("bf-head-senior","老人自助",cfg.senior,heads.senior,"按人收费 · 老人价");
  push("bf-head-free","幼儿免单",0,heads.free,"免单 · 不收费");
 }else if(plan.type==="pkg"){
  var pk=bfPkg(plan.pkgId);
  if(pk)push("bf-pkg",pk.name,pk.price,
   pk.per==="person"?Math.max(1,bfPayingHeads(t)):plan.qty,
   (pk.per==="person"?"套餐按人":"整桌套餐 · "+pk.people+"人")+(pk.desc?" · "+pk.desc:""));
 }
 var cur=t.order.filter(function(i){
  return BF_BILL_KEYS.indexOf(i.key)>=0&&i.status!=="returned"});
 var same=cur.length===want.length&&want.every(function(w){
  var c=cur.filter(function(i){return i.key===w.key})[0];
  return c&&c.name===w.name&&c.price===w.price&&c.qty===w.qty});
 if(!same){
  bfRemoveLines(t,function(i){
   return BF_BILL_KEYS.indexOf(i.key)>=0&&i.status!=="returned"});
  want.forEach(function(w){t.order.push(w)})}
 /* 超时行按整分钟校正（原引擎浮点分钟在整30分钟边界会多算一档），
    数量跟付费人数 */
 var over=t.order.filter(function(i){
  return i.key==="buffet-over"&&i.status!=="returned"})[0];
 if(over&&plan.type!=="single"){
  var units=bfOverUnits(t);
  if(!units)bfRemoveLines(t,function(i){
   return i.key==="buffet-over"&&i.status!=="returned"});
  else{
   var per=+(typeof gapCfg==="function"?gapCfg().buffetOverPer30:20)||0;
   over.price=per*units;over.autoPrice=per*units;
   over.qty=Math.max(1,bfPayingHeads(t));
   over.note="超时"+units+"个30分钟/人"}}
 if(bfHeadTotal(t)>0)t.people=bfHeadTotal(t);
}
/* ---------- 锅底同步：拼锅均价入单（key 与原火锅面板兼容） ---------- */
function bfSyncBase(t){
 if(!bfOn()||!t||!Array.isArray(t.order))return;
 var b=bfBase(t);
 var baseLine=t.order.filter(function(i){
  return i.key==="hotpot-base"&&i.status!=="returned"})[0];
 var wantName=b.flavors.join("+");
 var wantNote=b.pot+" · "+b.spice+(b.avoid.length?" · "+b.avoid.join("、"):"");
 if(b.flavors.length){
  if(!baseLine)t.order.push({key:"hotpot-base",dishId:"",name:wantName,
   price:bfBaseAmt(t),qty:1,status:"new",modeFee:true,bfBase:true,note:wantNote});
  else if(baseLine.bfBase&&(baseLine.name!==wantName
   ||baseLine.price!==bfBaseAmt(t)||baseLine.note!==wantNote)){
   baseLine.name=wantName;baseLine.price=bfBaseAmt(t);baseLine.note=wantNote}
 }else if(baseLine&&baseLine.bfBase)
  bfRemoveLines(t,function(i){
   return i.key==="hotpot-base"&&i.status!=="returned"&&i.bfBase});
 var dipLine=t.order.filter(function(i){
  return i.key==="hotpot-dip"&&i.status!=="returned"})[0];
 var dipPrice=(typeof modeCfg==="function")?+modeCfg().dipPrice||6:6;
 var dipQty=Math.max(1,parseInt(b.dipPeople,10)||1);
 if(b.dipOn){
  if(!dipLine)t.order.push({key:"hotpot-dip",dishId:"",name:"蘸料",
   price:dipPrice,qty:dipQty,status:"new",modeFee:true,bfDip:true,note:"蘸料按人"});
  else if(dipLine.bfDip){dipLine.price=dipPrice;dipLine.qty=dipQty}
 }else if(dipLine&&dipLine.bfDip)
  bfRemoveLines(t,function(i){
   return i.key==="hotpot-dip"&&i.status!=="returned"&&i.bfDip});
}
function bfSyncTable(t){bfSyncBilling(t);bfSyncBase(t)}

