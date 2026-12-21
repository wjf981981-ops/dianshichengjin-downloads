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

/* ---------- 隔离：他业态入口只藏不删 ---------- */
var BF_HIDE_VIEWS=["fast","bakery"];
var BF_HIDE_RE=/快餐|叫号取餐|取餐号|奶茶|珍珠|椰果|芋圆|奶盖|咖啡|拿铁|美式|零售|称重条码|扫码入单|烘焙|面包蛋糕|存酒|开瓶费|串类|烧烤/;
var BF_CATS=["涮肉","海鲜水产","丸滑","菌菇蔬菜","豆制品","主食小吃","饮品甜品","套餐"];
var BF_OTHER_CATS=["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃",
 "经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐",
 "饮料酒水","零食糖果","方便食品","熟食便当","面包甜品","冷藏冷冻","日用百货","称重生鲜",
 "烘焙","面包蛋糕","零售","串类","人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食"];
var BF_CN_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","酒水","锅底","蘸料"];
function bfCatHidden(cat){
 if(BF_OTHER_CATS.indexOf(cat)>=0)return true;
 if(S.buffetSeeded&&BF_CN_CATS.indexOf(cat)>=0)return true;
 return false}
function bfHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-bf-hidden","1")}}
function bfIsolate(){
 if(!bfOn())return;
 if(BF_HIDE_VIEWS.indexOf(view)>=0){view="biz";curTable=null;render();return}
 document.querySelectorAll('[data-act="go"]').forEach(function(b){
  if(BF_HIDE_VIEWS.indexOf(b.getAttribute("data-v")||"")>=0)bfHideEl(b)});
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(BF_HIDE_RE.test(head)
    &&!/菜品|桌台|会员|店名|日结|结账|临时|经营|证件|市别|区域|套餐/.test(head))
    bfHideEl(card)})}
}
var _globalSearchIndex=window.globalSearchIndex;
if(typeof _globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=_globalSearchIndex.apply(this,arguments);
  if(!bfOn())return idx;
  return idx.filter(function(x){
   if(BF_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   var s=(x.name||"")+" "+(x.sub||"");
   if(/等位|预订|锅底|自助|套餐|蘸料/.test(s))return true;
   if(BF_HIDE_RE.test(s))return false;
   return true})};

/* ---------- 种子分类菜品一键套用（只补缺失，不覆盖商家数据） ---------- */
var BF_SEED=[
 ["涮肉",[["肥牛卷",38],["羊肉卷",36],["五花肉片",28],["乌鸡卷",32],["毛肚",42],["鸭肠",32]]],
 ["海鲜水产",[["虾滑",36],["基围虾",48],["鱿鱼须",32],["巴沙鱼片",28]]],
 ["丸滑",[["牛肉丸",26],["鱼丸",22],["蟹柳",24],["午餐肉",22]]],
 ["菌菇蔬菜",[["菌菇拼盘",28],["蔬菜拼盘",22],["娃娃菜",12],["土豆片",10],["藕片",12],["金针菇",14]]],
 ["豆制品",[["老豆腐",10],["油豆皮",12],["腐竹",14],["冻豆腐",10]]],
 ["主食小吃",[["手工面",12],["年糕",12],["小酥肉",26],["红糖糍粑",18]]],
 ["饮品甜品",[["酸梅汤",12],["鲜榨橙汁",18],["冰粉",10],["水果拼盘",22]]]];
function bfSeedPlan(){
 var newCats=[],newDishes=[];
 BF_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="bf-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}}
function bfSeedOpen(){
 var p=bfSeedPlan();
 showModal("<h2>一键套用自助/火锅分类</h2>"
  +'<div class="card"><div>分类：'+BF_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、菜品 <b>'
  +p.newDishes.length+'</b> 道（示例价，可在店面设置改；支持整份/半份加菜）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、菜品、价格一律不覆盖、不删除；'
  +'套用后点菜页只显示自助/火锅分类，其他业态数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bf-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)}
function bfSeedApply(){
 var p=bfSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,bfR2(d.price*0.9)),cost:Math.round(d.price*0.45*10)/10,
   soldout:false,stock:99})});
 S.buffetSeeded=true;
 if(typeof catF!=="undefined")catF="";
 save();closeModal();render();
 toast("自助/火锅分类已套用：新增分类 "+p.newCats.length+"、菜品 "+p.newDishes.length)}

/* ---------- 服务呼叫（与原自助面板共用 t.buffetSvc，火锅同样可用） ---------- */
var BF_CALLS=["加汤加水","换骨碟","撤空盘","补蘸料","补餐具","补纸巾",
 "桌面清理","打包盒","叫服务员","儿童座椅","围裙","生日服务","帮忙拍照"];
var BF_CARE=["热毛巾","围裙","发绳","眼镜布","手机袋","儿童座椅","儿童餐具","老人关怀","孕妇关怀","生日客人"];
var BF_WAIT_CARE=["小吃饮料","美甲","棋牌充电","儿童区","等位热毛巾"];
function bfCall(t,name){
 if(!t)return false;
 var svc=bfSvc(t);
 if(svc.some(function(r){return !r.done&&r.name===name})){
  toast(name+" 已在待办里，服务员马上来");return false}
 svc.push({id:uid("svc"),name:name,at:nowT(),ts:Date.now(),done:false});
 if(typeof log==="function")log("服务呼叫",tableLabel(t)+" "+name);
 save();render();toast("已呼叫："+name+"（本机登记，服务铃未接通）");
 return true}
function bfSvcDone(tid,id){
 var t=(S.tables||[]).filter(function(x){return x.id===tid})[0];
 if(!t)return;
 var r=bfSvc(t).filter(function(x){return x.id===id})[0];
 if(r&&!r.done){r.done=true;r.doneAt=nowT();r.doneTs=Date.now();
  if(typeof log==="function")log("服务完成",tableLabel(t)+" "+r.name)}
 save();render()}

/* ---------- 等位：分桌型 / 预计等待 / 叫号过号 / 入座直达开台 ---------- */
function bfWaitAhead(q){
 return bfWaitList().filter(function(x){
  return x.status==="waiting"&&x.num<q.num
   &&bfWaitSize(x.people)===bfWaitSize(q.people)}).length}
function bfWaitEta(q){
 if(q.status==="called")return 0;
 return bfWaitAhead(q)*bfCfg().waitAvgMin}
function bfWaitCall(id){
 var q=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
 if(!q)return;
 q.status="called";q.alerted=true;q.calledAt=Date.now();
 q.bfCalledCount=(q.bfCalledCount||0)+1;
 if(typeof announce==="function")
  announce("call","请 "+q.num+" 号 "+q.name+" 入座");
 if(typeof log==="function")log("等位叫号",q.num+"号 "+q.name);
 save();render();toast("已叫 "+q.num+" 号 "+q.name+"（叫号器未验证，走系统语音）")}
function bfWaitPass(id){
 var q=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
 if(!q)return;
 q.status="waiting";q.bfPassed=(q.bfPassed||0)+1;q.bfPassedAt=nowT();
 if(typeof log==="function")log("等位过号顺延",q.num+"号 "+q.name);
 save();render();toast(q.num+" 号过号，已顺延保留号码")}
function bfWaitSeat(id){
 var q=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
 if(!q)return null;
 var people=parseInt(q.people,10)||2;
 var free=(S.tables||[]).filter(function(t){return t.status==="free"});
 var t=free.filter(function(x){return (x.seats||0)>=people})[0]||free[0];
 if(!t){toast("暂无空桌，等翻台再入座");return null}
 t.status="busy";t.order=[];t.people=people;t.waiter=t.waiter||"";
 t.deposit=0;t.paidAt="";t.prebillAt="";t.prebillSig="";
 t.openedAt=nowT();t.openedAtISO=new Date().toISOString();
 t.buffetCare=[];t.buffetSvc=[];t.buffetPatrol=[];t.buffetRating="";
 t.bfHeads={adult:people,child:0,senior:0,free:0};
 t.bfPlan={type:bfIsBuffet()?"head":"single",pkgId:"",qty:1};
 t.bfBase=null;t.bfRounds=[];
 q.status="seated";q.bfSeatedTable=t.name;q.bfSeatedAt=nowT();
 if(typeof syncPerPersonFees==="function")syncPerPersonFees(t);
 bfSyncTable(t);
 curTable=t.id;view="biz";
 if(typeof log==="function")log("等位入座",q.num+"号 "+q.name+" → "+t.name);
 save();render();
 toast(q.num+" 号 "+q.name+" 已入座 "+t.name+"（"+people+"人）");
 return t}
function bfWaitBoardHtml(){
 var list=bfWaitList().slice().sort(function(a,b){
  return ((a.bfPassed?1:0)-(b.bfPassed?1:0))||a.num-b.num});
 var pend=bfAllPending();
 var h='<div class="card bf-board"><div class="row" style="align-items:center;flex-wrap:wrap;gap:8px">'
  +'<b style="font-size:17px">'+(bfIsBuffet()?"自助餐":"火锅")+' · 等位与服务</b>'
  +'<span class="badge b-res">等位 '+list.length+' 组</span>'
  +'<span class="badge '+(pend.length?"b-busy":"b-free")+'">服务待办 '+pend.length+' 件</span>'
  +'<span class="badge b-busy">服务铃未接通 · 等位短信未接通</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="wait-open">等位取号</button>'
  +'<button class="btn big" data-bf-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big" data-bf-act="seed-open">一键套用分类</button></div>';
 if(list.length)h+='<div style="margin-top:10px">'+list.map(function(q){
   var eta=bfWaitEta(q);
   return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:center;flex-wrap:wrap;gap:8px">'
    +'<b style="font-size:18px">'+q.num+' 号</b><span>'+esc(q.name||"客人")+' · '
    +(q.people||2)+'人 · '+bfWaitSize(q.people)
    +(q.phone?' · '+esc(maskPhone(q.phone)):"")+'</span>'
    +(q.status==="called"?'<span class="badge b-busy">已叫号</span>'
      :'<span class="muted">前面 '+bfWaitAhead(q)+' 组 · 预计约 '+eta+' 分钟</span>')
    +(q.bfPassed?'<span class="badge b-res">过号顺延 '+q.bfPassed+' 次</span>':"")
    +'<span class="grow"></span>'
    +'<button class="btn" data-bf-act="wait-call" data-id="'+q.id+'">叫号</button>'
    +'<button class="btn" data-bf-act="wait-pass" data-id="'+q.id+'">过号顺延</button>'
    +'<button class="btn pri" data-bf-act="wait-seat" data-id="'+q.id+'">入座开台</button>'
    +'</div>'}).join("")+'</div>';
 else h+='<div class="muted" style="margin-top:8px">暂无等位客人</div>';
 if(pend.length)h+='<div style="margin-top:10px"><b>全桌服务待办</b>'
  +pend.map(function(x){
   var waitMin=Math.max(0,Math.floor((Date.now()-(x.r.ts||Date.now()))/60000));
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
    +'<span class="grow"><b>'+esc(tableLabel(x.t))+'</b> · '+esc(x.r.name)
    +' <span class="muted">'+esc(x.r.at||"")+' 呼叫 · 已等 '+waitMin+' 分钟</span>'
    +(waitMin>=bfCfg().svcWarnMin?' <span class="badge" style="background:#fee4e2;color:#b42318">超时</span>':"")
    +'</span><button class="btn pri" data-bf-act="svc-done" data-tid="'+x.t.id
    +'" data-id="'+x.r.id+'">完成</button></div>'}).join("")+'</div>';
 h+='<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><span class="muted">等位区服务</span>'
  +BF_WAIT_CARE.map(function(n){
   var on=(S.buffetWaitCare||[]).indexOf(n)>=0;
   return '<button class="btn'+(on?" pri":"")+'" data-bf-act="wait-care" data-n="'+n+'">'
    +(on?"✓ ":"")+n+'</button>'}).join("")+'</div></div>';
 return h}

/* ---------- 加菜：整份/半份 + 轮次 ---------- */
var _bfHalf=false,_bfAddQ="";
function bfAddDishes(){
 var q=_bfAddQ.trim();
 return (S.dishes||[]).filter(function(d){
  if(bfCatHidden(d.cat))return false;
  if(q&&d.name.indexOf(q)<0)return false;
  return true}).slice(0,24)}
function bfAddDish(t,dishId,half){
 var d=dishById(dishId);if(!d||!t)return;
 if(d.soldout){toast(d.name+" 已沽清");return}
 var price=half?bfR2(d.price/2):d.price;
 var name=d.name+(half?"（半份）":"");
 var ex=t.order.filter(function(i){
  return i.dishId===d.id&&i.name===name&&i.status==="new"&&i.price===price})[0];
 if(ex)ex.qty++;
 else t.order.push({key:uid("i"),dishId:d.id,name:name,price:price,
  basePrice:d.price,qty:1,note:"加菜"+(half?" · 半份":""),status:"new",
  weight:0,bfAdd:true,bfHalf:!!half});
 save();render();toast(name+" "+money(price)+" 已加入，点送单下厨")}
window.bfAddInput=function(v){
 _bfAddQ=String(v||"");
 var box=document.getElementById("bfAddRes");
 if(box)box.innerHTML=bfAddListHtml()};
function bfAddListHtml(){
 var list=bfAddDishes();
 if(!list.length)return '<span class="muted">没找到菜品，先一键套用分类或去店面设置加菜</span>';
 return list.map(function(d){
  return '<button class="btn bf-add-btn" data-bf-act="add-dish" data-id="'+d.id+'"'
   +(d.soldout?" disabled":"")+'>'+esc(d.name)+' '
   +money(_bfHalf?bfR2(d.price/2):d.price)
   +(d.soldout?" · 已沽清":"")+'</button>'}).join("")}

/* ---------- 本桌面板：锅底 / 计费 / 加菜 / 服务 / 规则 ---------- */
function bfChip(act,name,on,extra){
 return '<button class="btn'+(on?" pri":"")+'" style="min-height:44px" data-bf-act="'
  +act+'" data-n="'+esc(name)+'" '+(extra||"")+' aria-pressed="'+!!on+'">'
  +(on?"✓ ":"")+esc(name)+'</button>'}
function bfPanelHtml(t){
 var cfg=bfCfg(),plan=bfPlan(t),heads=bfHeads(t),b=bfBase(t);
 var g=(typeof gapCfg==="function")?gapCfg():{};
 var mins=+g.buffetMinutes||120,el=bfElapsedMin(t),left=mins-el,over=bfOverUnits(t);
 var dipPrice=(typeof modeCfg==="function")?+modeCfg().dipPrice||6:6;
 var pend=bfPendingSvc(t);
 var rounds=Array.isArray(t.bfRounds)?t.bfRounds:[];
 var h='<div class="bf-panel"><div class="row" style="align-items:center;flex-wrap:wrap;gap:8px">'
  +'<b style="font-size:17px">'+(bfIsBuffet()?"自助餐":"火锅")+' · 锅底计费加菜服务</b>'
  +'<span class="badge b-res">'+heads.adult+'成人'
  +(heads.child?" "+heads.child+"儿童":"")+(heads.senior?" "+heads.senior+"老人":"")
  +(heads.free?" "+heads.free+"幼儿":"")+' · 共'+bfHeadTotal(t)+'人</span>'
  +'<span class="badge '+(left>=0?"b-free":"b-busy")+'">已用'+el+'分钟 · '
  +(left>=0?"还剩"+left+"分钟":"超时"+(-left)+"分钟")+'</span>'
  +'<span class="badge b-busy">服务铃未接通</span></div>';
 /* 锅底选配 */
 h+='<div class="bf-sec"><b>锅底选配</b> <span class="muted">拼锅按所选锅底均价入单</span>'
  +'<div class="row bf-wrap">'+BF_POTS.map(function(p){
    return bfChip("pot",p[0],b.pot===p[0])}).join("")+'</div>'
  +'<div class="row bf-wrap">'+BF_BASES.map(function(x){
    return bfChip("flavor",x[0],b.flavors.indexOf(x[0])>=0,
     'data-p="'+x[1]+'"')}).join("")
   .replace(/<\/button>/g,function(m){return m})+'</div>'
  +'<div class="muted" style="margin-top:4px">'
  +BF_BASES.map(function(x){return x[0]+" "+money(x[1])}).join(" · ")+'</div>'
  +'<div class="row bf-wrap"><span>辣度</span>'
  +["不辣","微辣","中辣","特辣"].map(function(n){
    return bfChip("spice",n,b.spice===n)}).join("")
  +'<span>忌口</span>'
  +["不要香菜","不要葱","免葱姜蒜"].map(function(n){
    return bfChip("avoid",n,b.avoid.indexOf(n)>=0)}).join("")+'</div>'
  +'<div class="row bf-wrap"><label class="row" style="gap:6px"><input type="checkbox"'
  +' data-bf-change="dip-on"'+(b.dipOn?" checked":"")+'>蘸料</label>'
  +'<input id="bf-dip-people" type="number" min="1" style="width:76px" value="'
  +b.dipPeople+'" aria-label="蘸料人数"><span>人 × '+money(dipPrice)+'/人</span>'
  +'<button class="btn" data-bf-act="dip-apply">蘸料入单</button>'
  +(b.flavors.length?'<span class="badge b-free">已选 '+esc(b.pot)+' '
    +esc(b.flavors.join("+"))+' '+money(bfBaseAmt(t))+'</span>'
    :'<span class="muted">还没选锅底</span>')
  +'</div></div>';
 /* 按人头 / 套餐计费 */
 h+='<div class="bf-sec"><b>计费</b>'
  +'<div class="row bf-wrap">'
  +bfChip("plan","按人头",plan.type==="head",'data-t="head"')
  +bfChip("plan","按套餐",plan.type==="pkg",'data-t="pkg"')
  +(bfIsBuffet()?'':'<button class="btn'+(plan.type==="single"?" pri":"")
    +'" style="min-height:44px" data-bf-act="plan" data-t="single">单点</button>')
  +'</div>';
 if(plan.type==="head"){
  h+=[["adult","成人",cfg.adult],["child","儿童",cfg.child],
      ["senior","老人",cfg.senior],["free","幼儿免单",0]].map(function(x){
   return '<div class="row" style="margin-top:8px;align-items:center;gap:10px">'
    +'<span style="min-width:92px">'+x[1]+' '+money(x[2])+'/人</span>'
    +'<button class="btn big" data-bf-act="head" data-k="'+x[0]+'" data-d="-1">−</button>'
    +'<b style="min-width:44px;text-align:center;font-size:19px">'+heads[x[0]]+' 人</b>'
    +'<button class="btn big" data-bf-act="head" data-k="'+x[0]+'" data-d="1">＋</button>'
    +'<span class="muted">'+money(bfR2(x[2]*heads[x[0]]))+'</span></div>'}).join("")
   +'<div class="muted" style="margin-top:6px">限时 '+mins+' 分钟，超时每30分钟加收 '
   +money(g.buffetOverPer30||0)+'/付费人'
   +(over?' · 本桌已超时 '+over+' 个30分钟':'')+'；改人数自动同步计费行。</div>';
 }else if(plan.type==="pkg"){
  h+='<div class="row bf-wrap">'+cfg.pkgs.map(function(p){
    return '<button class="btn'+(plan.pkgId===p.id?" pri":"")
     +'" style="min-height:48px" data-bf-act="pkg" data-id="'+p.id+'">'
     +esc(p.name)+' '+money(p.price)+(p.per==="person"?"/人":"/桌")+'</button>'}).join("")
   +'</div>'
   +(function(){var p=bfPkg(plan.pkgId);if(!p)return '<div class="muted">选一个套餐入单</div>';
     return '<div class="row bf-wrap"><span>'+esc(p.name)+' · '+esc(p.desc||"")+'</span>'
      +(p.per==="table"
        ?'<button class="btn big" data-bf-act="pkg-qty" data-d="-1">−</button>'
         +'<b style="min-width:60px;text-align:center">'+plan.qty+' 套</b>'
         +'<button class="btn big" data-bf-act="pkg-qty" data-d="1">＋</button>'
        :'<span>按付费人数 '+bfPayingHeads(t)+' 人计</span>')
      +'</div>'})()
   +'<div class="row bf-wrap"><span>人数</span>'
   +[["adult","成人"],["child","儿童"],["senior","老人"],["free","幼儿"]].map(function(x){
     return '<span>'+x[1]+'</span><button class="btn" data-bf-act="head" data-k="'
      +x[0]+'" data-d="-1">−</button><b>'+heads[x[0]]+'</b>'
      +'<button class="btn" data-bf-act="head" data-k="'+x[0]+'" data-d="1">＋</button>'}).join("")
   +'</div>';
 }else{
  h+='<div class="muted" style="margin-top:6px">单点计费：锅底+蘸料+菜品入单结算；切按人头/套餐即按档位收费。</div>'
   +'<div class="row bf-wrap"><span>人数</span>'
   +'<button class="btn" data-bf-act="head" data-k="adult" data-d="-1">−</button>'
   +'<b>'+heads.adult+' 人</b>'
   +'<button class="btn" data-bf-act="head" data-k="adult" data-d="1">＋</button></div>';
 }
 h+='</div>';
 /* 加菜 */
 h+='<div class="bf-sec"><b>加菜</b> <span class="muted">已送 '
  +rounds.length+' 轮'
  +(rounds.length?' · 上轮 '+esc(rounds[rounds.length-1].at||"")+" "
    +esc(rounds[rounds.length-1].items||""):"")+'</span>'
  +'<div class="row bf-wrap"><input class="grow" autocomplete="off"'
  +' placeholder="搜加菜菜名" aria-label="搜加菜" value="'+esc(_bfAddQ)+'"'
  +' oninput="bfAddInput(this.value)">'
  +'<button class="btn'+(!_bfHalf?" pri":"")+'" data-bf-act="half" data-v="0">整份</button>'
  +'<button class="btn'+(_bfHalf?" pri":"")+'" data-bf-act="half" data-v="1">半份</button></div>'
  +'<div id="bfAddRes" class="row bf-wrap">'+bfAddListHtml()+'</div>'
  +'<div class="muted" style="margin-top:4px">点菜加入本桌订单，点「送单」下厨并记一轮加菜；后厨打印走现有打印队列。</div></div>';
 /* 服务呼叫：火锅全套 chips；自助与上方计时服务面板共用待办 */
 h+='<div class="bf-sec"><b>服务呼叫</b> <span class="muted">本机登记待办，服务铃/手环未接通</span>';
 if(!bfIsBuffet())
  h+='<div class="row bf-wrap">'+BF_CALLS.map(function(n){
    return bfChip("call",n,false)}).join("")+'</div>'
   +'<div class="row bf-wrap"><span class="muted">入座关怀</span>'
   +BF_CARE.map(function(n){
     return bfChip("care",n,(t.buffetCare||[]).indexOf(n)>=0)}).join("")+'</div>';
 else
  h+='<div class="muted" style="margin-top:4px">呼叫按钮在上方「计时与服务」面板，与这里共用同一份待办。</div>';
 h+='<div style="margin-top:8px"><b>本桌待办 '+pend.length+' 件</b>'
  +(pend.length?pend.map(function(r){
    var waitMin=Math.max(0,Math.floor((Date.now()-(r.ts||Date.now()))/60000));
    return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
     +'<span class="grow"><b>'+esc(r.name)+'</b> <span class="muted">'
     +esc(r.at||"")+' 呼叫 · 已等 '+waitMin+' 分钟</span>'
     +(waitMin>=cfg.svcWarnMin?' <span class="badge" style="background:#fee4e2;color:#b42318">超时</span>':"")
     +'</span><button class="btn pri" data-bf-act="svc-done" data-tid="'+t.id
     +'" data-id="'+r.id+'">完成</button></div>'}).join("")
   :'<div class="muted">暂无待办</div>')
  +'</div></div>';
 /* 退单 / 种子 / 规则 */
 h+='<div class="row bf-wrap" style="margin-top:12px">'
  +'<button class="btn big grow" data-bf-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big grow" data-bf-act="seed-open">一键套用分类</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">'
  +(bfIsBuffet()?"自助":"火锅")+'规则</summary>'
  +'<div class="row bf-wrap" style="margin-top:8px">'
  +'<label>成人 <input id="bf-cfg-adult" type="number" min="0" step="1" value="'+cfg.adult+'" style="width:80px"></label>'
  +'<label>儿童 <input id="bf-cfg-child" type="number" min="0" step="1" value="'+cfg.child+'" style="width:80px"></label>'
  +'<label>老人 <input id="bf-cfg-senior" type="number" min="0" step="1" value="'+cfg.senior+'" style="width:80px"></label>'
  +'<label>限时分钟 <input id="bf-cfg-mins" type="number" min="0" step="10" value="'+mins+'" style="width:80px"></label>'
  +'<label>超时/30分 <input id="bf-cfg-over" type="number" min="0" step="1" value="'+(g.buffetOverPer30||0)+'" style="width:80px"></label>'
  +'<label>蘸料/人 <input id="bf-cfg-dip" type="number" min="0" step="0.5" value="'+dipPrice+'" style="width:80px"></label>'
  +'<label>等位均等分钟/组 <input id="bf-cfg-wait" type="number" min="1" step="1" value="'+cfg.waitAvgMin+'" style="width:80px"></label>'
  +'</div><div class="row bf-wrap">'
  +cfg.pkgs.map(function(p,i){
    return '<label>'+esc(p.name)+' <input id="bf-cfg-pkg-'+i
     +'" type="number" min="0" step="1" value="'+p.price+'" style="width:84px"></label>'}).join("")
  +'<button class="btn pri" data-bf-act="cfg-save">保存规则</button></div>'
  +'<div class="muted" style="margin-top:6px">服务铃/手环未接通 · 等位短信未接通 · '
  +'叫号器未验证走语音 · 真支付走现有结账通道</div></details></div>';
 return h}

/* ---------- 退单直达（输单号/后6位/手机号/桌号） ---------- */
function bfFindBills(q){
 q=String(q||"").trim();
 var todayBills=(S.bills||[]).filter(function(b){
  return typeof billBizDate!=="function"||billBizDate(b)===today()});
 if(!q)return todayBills.slice(0,8);
 var hit=(S.bills||[]).filter(function(b){
  return b.id===q||String(b.id).slice(-6)===q
   ||(b.memberPhone&&b.memberPhone===q)
   ||(b.tableName&&b.tableName===q)
   ||(b.label&&b.label===q)});
 if(hit.length)return hit.slice(0,8);
 return todayBills.filter(function(b){
  return String(b.id).indexOf(q)>=0
   ||(b.memberPhone||"").indexOf(q)>=0
   ||(b.memberName||"").indexOf(q)>=0
   ||(b.tableName||"").indexOf(q)>=0}).slice(0,8)}
function bfBillRowsHtml(bills){
 if(!bills.length)return '<div class="muted">没找到账单，核对单号再查</div>';
 return bills.map(function(b){
  return '<div class="card" style="margin-top:10px"><div class="row" style="align-items:center;flex-wrap:wrap;gap:8px">'
   +'<b>'+esc(b.id)+'</b><span class="muted">'+esc(b.time||"")+' · '
   +esc(b.method||"")+(b.tableName?" · "+esc(b.tableName):"")
   +(b.memberName?" · "+esc(b.memberName):"")+'</span>'
   +'<span class="grow"></span><b class="money">'+money(b.paid)+'</b>'
   +(b.voided?'<span class="badge" style="background:#fee4e2;color:#b42318">已退单</span>':"")
   +'</div>'
   +(b.items||[]).map(function(i){
     return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow">'+esc(i.name)
      +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
      +(i.status==="returned"?' <span class="muted">已退</span>':"")
      +'</span><span>x'+i.qty+'</span>'
      +'<span class="money" style="width:80px;text-align:right">'+money(i.price*i.qty)+'</span></div>'}).join("")
   +(b.voided?"":'<div class="row" style="margin-top:10px">'
     +'<button class="btn danger big grow" data-bf-act="return-all" data-id="'+b.id
     +'">整单退单</button></div>')
   +'</div>'}).join("")}
function bfReturnOpen(){
 showModal("<h2>退单 · 输单号</h2>"
  +'<div class="row"><input id="bf-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号 / 桌号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-bf-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退单原因</span>'
  +'<select id="bf-ret-reason">'
  +["客人取消","点错菜","菜品问题","重复结账","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="bfRetRes" style="margin-top:6px">'+bfBillRowsHtml(bfFindBills(""))+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("bf-ret-q");if(inp)inp.focus()}

/* ---------- 交班汇总 ---------- */
function bfSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="table"
   &&(typeof billBizDate!=="function"||billBizDate(b)===today())&&!b.voided
   &&(b.buffet||(b.items||[]).some(function(i){
     return i.bfBill||i.bfBase||i.buffet||i.key==="hotpot-base"}))});
 var amt=0,heads=0,paying=0,baseN=0,baseAmt=0,pkgN=0,pkgAmt=0,overAmt=0,
     dipAmt=0,rounds=0,svcDone=0,svcTotal=0;
 bills.forEach(function(b){
  amt=bfR2(amt+(b.paid||0));
  var x=b.buffet||{};
  heads+=x.heads||0;paying+=x.payingHeads||0;
  rounds+=x.rounds||0;svcDone+=x.svcDone||0;svcTotal+=x.svcTotal||0;
  (b.items||[]).forEach(function(i){
   if(i.status==="returned")return;
   if(i.key==="hotpot-base"||i.bfBase){baseN+=i.qty;baseAmt=bfR2(baseAmt+i.price*i.qty)}
   if(i.key==="bf-pkg"){pkgN+=i.qty;pkgAmt=bfR2(pkgAmt+i.price*i.qty)}
   if(i.key==="buffet-over"||i.buffetOver)overAmt=bfR2(overAmt+i.price*i.qty);
   if(i.key==="hotpot-dip"||i.bfDip)dipAmt=bfR2(dipAmt+i.price*i.qty)})});
 var returns=(S.bills||[]).filter(function(b){
  return (typeof billBizDate!=="function"||billBizDate(b)===today())
   &&(b.voided||(b.refundAmt||0)>0)});
 var waitToday=(S.waitCall||[]).filter(function(q){return q.bfSeatedAt||q.status!=="seated"});
 var seated=(S.waitCall||[]).filter(function(q){return q.status==="seated"}).length;
 return{orders:bills.length,amt:amt,heads:heads,paying:paying,
  perHead:paying?bfR2(amt/paying):0,baseN:baseN,baseAmt:baseAmt,
  pkgN:pkgN,pkgAmt:pkgAmt,overAmt:overAmt,dipAmt:dipAmt,rounds:rounds,
  svcDone:svcDone,svcTotal:svcTotal,
  svcRate:svcTotal?Math.round(svcDone/svcTotal*100):100,
  returns:returns.length,
  returnAmt:bfR2(returns.reduce(function(s,b){
   return s+(b.refundAmt||b.voidedAmt||0)},0)),
  waiting:bfWaitList().length,seated:seated,
  pendingSvc:bfAllPending().length,
  busy:(S.tables||[]).filter(function(t){return t.status==="busy"}).length}}
function bfSummaryHtml(){
 var s=bfSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card bf-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">'
  +(bfIsBuffet()?"自助餐":"火锅")+'交班检查</h3>'
  +row(s.orders+" 单 · "+s.heads+" 人（付费 "+s.paying+"）· 人均 "+money(s.perHead),money(s.amt))
  +row("锅底 "+s.baseN+" 锅 · 蘸料",money(s.baseAmt)+" · "+money(s.dipAmt))
  +row("套餐 "+s.pkgN+" 份 · 超时费",money(s.pkgAmt)+" · "+money(s.overAmt))
  +row("加菜 "+s.rounds+" 轮 · 服务完成 "+s.svcDone+"/"+s.svcTotal+"（"+s.svcRate+"%）",
       "待办 "+s.pendingSvc+" 件")
  +row("等位中 "+s.waiting+" 组 · 已入座 "+s.seated+" 组","营业中 "+s.busy+" 桌")
  +row("退单 "+s.returns+" 单",money(s.returnAmt))
  +'</div>'}

/* ---------- 装饰 ---------- */
function bfDecorate(){
 document.body.classList.toggle("bf-on",bfOn());
 if(!bfOn())return;
 bfIsolate();
 if(typeof view==="undefined")return;
 /* 点菜页：分类/菜品隔离 + 本桌面板 */
 if(view==="biz"&&bfTable()){
  var t=bfTable();bfSyncTable(t);
  var catReset=false;
  document.querySelectorAll('[data-act="cat"]').forEach(function(b){
   var c=b.getAttribute("data-c");
   if(c&&c!=="全部"&&bfCatHidden(c)){bfHideEl(b);
    if(b.classList.contains("on"))catReset=true}});
  document.querySelectorAll('[data-act="add-dish"]').forEach(function(b){
   var d=dishById(b.getAttribute("data-id"));
   if(d&&bfCatHidden(d.cat))bfHideEl(b)});
  if(catReset&&typeof catF!=="undefined"){catF="";render();return}
  var card=document.querySelector("#view .card.cart");
  if(card&&!card.querySelector(".bf-panel")){
   /* 原火锅锅底面板与 BF 锅底选配重复，藏原面板（数据行兼容） */
   card.querySelectorAll("div").forEach(function(div){
    var bb=div.querySelector(":scope > .row > b");
    if(bb&&bb.textContent.trim()==="火锅 · 锅底蘸料")bfHideEl(div)});
   var wrap=document.createElement("div");
   wrap.innerHTML=bfPanelHtml(t);
   var panel=wrap.firstChild;
   var anchor=null;
   card.querySelectorAll("div").forEach(function(div){
    if(anchor)return;
    var bb=div.querySelector(":scope > .row > b");
    if(bb&&/计时与服务/.test(bb.textContent))anchor=div});
   if(anchor)card.insertBefore(panel,anchor);
   else card.appendChild(panel);
  }
 }
 /* 桌台页 / 等位页：等位与服务看板 */
 if((view==="biz"&&!bfTable())||view==="call"){
  var host=document.querySelector("#view .biz-main")||document.querySelector("#view");
  if(host&&!host.querySelector(".bf-board")){
   var w=document.createElement("div");w.innerHTML=bfWaitBoardHtml();
   host.insertBefore(w.firstChild,host.firstChild)}
 }
}

/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!bfOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 if(act==="send-order"){
  var t0=bfTable();
  if(t0){
   var news=(t0.order||[]).filter(function(i){return i.status==="new"&&!i.bfBill&&!i.bfBase&&!i.bfDip});
   if(news.length){
    var snap={tid:t0.id,keys:news.map(function(i){return i.key}),
     items:news.map(function(i){return i.name+"x"+i.qty}).join("、"),
     amt:bfR2(news.reduce(function(s,i){return s+i.price*i.qty},0))};
    setTimeout(function(){
     var tt=(S.tables||[]).filter(function(x){return x.id===snap.tid})[0];
     if(!tt)return;
     var sent=tt.order.filter(function(i){
      return snap.keys.indexOf(i.key)>=0&&i.status==="sent"});
     if(sent.length){
      if(!Array.isArray(tt.bfRounds))tt.bfRounds=[];
      tt.bfRounds.push({n:tt.bfRounds.length+1,at:nowT(),
       items:snap.items,amt:snap.amt});
      save()}},0)}}}
 var el=e.target.closest?e.target.closest("[data-bf-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-bf-act");
 e.stopPropagation();e.preventDefault();
 var t=bfTable();
 if(a==="seed-open")bfSeedOpen();
 else if(a==="seed-apply")bfSeedApply();
 else if(a==="return-open")bfReturnOpen();
 else if(a==="return-search"){
  var q=(document.getElementById("bf-ret-q")||{}).value||"";
  document.getElementById("bfRetRes").innerHTML=bfBillRowsHtml(bfFindBills(q))}
 else if(a==="return-all"){
  var reason=(document.getElementById("bf-ret-reason")||{}).value||"其他";
  S._bfVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(b){
   return b.id===el.getAttribute("data-id")})[0];
  if(bill&&typeof billVoidModal==="function")billVoidModal(bill)}
 else if(a==="wait-call")bfWaitCall(el.getAttribute("data-id"));
 else if(a==="wait-pass")bfWaitPass(el.getAttribute("data-id"));
 else if(a==="wait-seat")bfWaitSeat(el.getAttribute("data-id"));
 else if(a==="wait-care"){
  if(!Array.isArray(S.buffetWaitCare))S.buffetWaitCare=[];
  var wn=el.getAttribute("data-n"),wi=S.buffetWaitCare.indexOf(wn);
  if(wi>=0)S.buffetWaitCare.splice(wi,1);else S.buffetWaitCare.push(wn);
  save();render()}
 else if(a==="svc-done")bfSvcDone(el.getAttribute("data-tid"),el.getAttribute("data-id"));
 else if(!t){toast("先选一桌再操作")}
 else if(a==="pot"){var b1=bfBase(t);b1.pot=el.getAttribute("data-n");
  b1.flavors=b1.flavors.slice(0,bfPotSlots(b1.pot));
  bfSyncBase(t);save();render()}
 else if(a==="flavor"){
  var b2=bfBase(t),fn=el.getAttribute("data-n"),fi=b2.flavors.indexOf(fn);
  if(fi>=0)b2.flavors.splice(fi,1);
  else if(b2.flavors.length>=bfPotSlots(b2.pot)){
   toast(b2.pot+" 最多选 "+bfPotSlots(b2.pot)+" 种锅底，先取消一种");return}
  else b2.flavors.push(fn);
  bfSyncBase(t);save();render()}
 else if(a==="spice"){bfBase(t).spice=el.getAttribute("data-n");
  bfSyncBase(t);save();render()}
 else if(a==="avoid"){
  var b3=bfBase(t),an=el.getAttribute("data-n"),ai=b3.avoid.indexOf(an);
  if(ai>=0)b3.avoid.splice(ai,1);else b3.avoid.push(an);
  bfSyncBase(t);save();render()}
 else if(a==="dip-apply"){
  var b4=bfBase(t);b4.dipOn=true;
  b4.dipPeople=Math.max(1,parseInt((document.getElementById("bf-dip-people")||{}).value,10)||bfHeadTotal(t)||1);
  bfSyncBase(t);save();render();toast("蘸料 "+b4.dipPeople+" 人已入单")}
 else if(a==="plan"){
  var plan=bfPlan(t);plan.type=el.getAttribute("data-t");
  if(plan.type==="pkg"&&!plan.pkgId)plan.pkgId=bfIsBuffet()?"bf-pkg-dinner":"bf-pkg-duo";
  bfSyncBilling(t);save();render()}
 else if(a==="pkg"){bfPlan(t).type="pkg";bfPlan(t).pkgId=el.getAttribute("data-id");
  bfSyncBilling(t);save();render()}
 else if(a==="pkg-qty"){
  var pl=bfPlan(t);pl.qty=Math.max(1,pl.qty+(+el.getAttribute("data-d")));
  bfSyncBilling(t);save();render()}
 else if(a==="head"){
  var heads=bfHeads(t),k=el.getAttribute("data-k");
  heads[k]=Math.max(0,heads[k]+(+el.getAttribute("data-d")));
  if(typeof syncPerPersonFees==="function")syncPerPersonFees(t);
  bfSyncTable(t);save();render()}
 else if(a==="half"){_bfHalf=el.getAttribute("data-v")==="1";render()}
 else if(a==="add-dish")bfAddDish(t,el.getAttribute("data-id"),_bfHalf);
 else if(a==="call")bfCall(t,el.getAttribute("data-n"));
 else if(a==="care"){
  bfSvc(t);
  var cn=el.getAttribute("data-n"),ci=t.buffetCare.indexOf(cn);
  if(ci>=0)t.buffetCare.splice(ci,1);else t.buffetCare.push(cn);
  save();render()}
 else if(a==="cfg-save"){
  var cfg=bfCfg();
  function num(id,old){var v=parseFloat((document.getElementById(id)||{}).value);
   return isFinite(v)&&v>=0?v:old}
  cfg.adult=num("bf-cfg-adult",cfg.adult);
  cfg.child=num("bf-cfg-child",cfg.child);
  cfg.senior=num("bf-cfg-senior",cfg.senior);
  cfg.waitAvgMin=Math.max(1,num("bf-cfg-wait",cfg.waitAvgMin));
  cfg.pkgs.forEach(function(p,i){p.price=num("bf-cfg-pkg-"+i,p.price)});
  if(typeof gapCfg==="function"){
   gapCfg().buffetPrice=cfg.adult;
   gapCfg().buffetMinutes=num("bf-cfg-mins",gapCfg().buffetMinutes);
   gapCfg().buffetOverPer30=num("bf-cfg-over",gapCfg().buffetOverPer30)}
  if(typeof modeCfg==="function")modeCfg().dipPrice=num("bf-cfg-dip",modeCfg().dipPrice);
  if(typeof syncPerPersonFees==="function")syncPerPersonFees(t);
  bfSyncTable(t);save();render();toast("规则已保存")}
},true);
document.addEventListener("change",function(e){
 if(!bfOn()||!e.target||e.target.getAttribute("data-bf-change")!=="dip-on")return;
 var t=bfTable();if(!t)return;
 bfBase(t).dipOn=!!e.target.checked;
 bfSyncBase(t);save();render();
},true);
document.addEventListener("keydown",function(e){
 if(!bfOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="bf-ret-q"){
  e.preventDefault();
  document.getElementById("bfRetRes").innerHTML
   =bfBillRowsHtml(bfFindBills(e.target.value))}
},true);

/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{bfDecorate()}catch(e){console.error("bfDecorate",e)}return r};

if(typeof window.syncPerPersonFees==="function"){
 var _syncFees=window.syncPerPersonFees;
 window.syncPerPersonFees=function(t){
  var r=_syncFees.apply(this,arguments);
  try{if(bfOn())bfSyncTable(t)}catch(e){console.error("bf sync",e)}
  return r};
}

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var t=tableId?(S.tables||[]).filter(function(x){return x.id===tableId})[0]:null;
 if(bfOn()&&t)try{bfSyncTable(t)}catch(e){}
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(bfOn()&&ctx==="table"&&t){
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(bfMode())<0)
    head.textContent=head.textContent+" · "+bfMode();
   var plan=bfPlan(t),heads=bfHeads(t),b=bfBase(t);
   var noteEl=document.getElementById("co-note");
   if(noteEl&&!noteEl.value){
    var p=plan.type==="pkg"?bfPkg(plan.pkgId):null;
    noteEl.value=[bfMode(),
     plan.type==="head"?"按人头 "+bfHeadTotal(t)+"人"
      :p?p.name:"单点",
     b.flavors.length?b.pot+" "+b.flavors.join("+"):"",
     b.dipOn?"蘸料x"+b.dipPeople:"",
     bfOverUnits(t)?"超时"+bfOverUnits(t)+"个30分钟":""]
     .filter(Boolean).join(" · ")}
  }
 }catch(e){console.error("bf checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isBf=bfOn()&&typeof co!=="undefined"&&co&&co.ctx==="table";
 var t=isBf?(S.tables||[]).filter(function(x){return x.id===co.tableId})[0]:null;
 var snap=t?{mode:bfMode(),heads:bfHeadTotal(t),payingHeads:bfPayingHeads(t),
  planType:bfPlan(t).type,pkgId:bfPlan(t).pkgId||"",
  base:bfBase(t).flavors.join("+"),pot:bfBase(t).pot,
  rounds:Array.isArray(t.bfRounds)?t.bfRounds.length:0,
  svcDone:bfSvc(t).filter(function(r){return r.done}).length,
  svcTotal:bfSvc(t).length,rating:t.buffetRating||"",
  care:(t.buffetCare||[]).slice()}:null;
 var before=isBf?(S.bills||[]).length:0;
 var beforeId=isBf&&S.bills[0]?S.bills[0].id:"";
 var r=_finish.apply(this,arguments);
 try{
  if(isBf&&snap&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   S.bills[0].buffet=snap;
   if(t&&!S.bills[0].tableName)S.bills[0].tableName=t.name;
   save()}
 }catch(e){console.error("bf finish",e)}
 return r};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(!bfOn())return _unsettled.apply(this,arguments);
 var r=_unsettled.apply(this,arguments);
 try{
  var s=bfSummary();
  if(r){
   var foot=document.querySelector("#modalBox .foot");
   if(foot&&!document.querySelector("#modalBox .bf-summary"))
    foot.insertAdjacentHTML("beforebegin",bfSummaryHtml());
   return r}
  if(s.pendingSvc>0||s.waiting>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">服务待办 <b>'+s.pendingSvc+' 件</b>、等位 <b>'
    +s.waiting+' 组</b>。</p>'
    +bfSummaryHtml()
    +'<p>'+(isDaily?"先处理服务待办和等位，再日结。"
      :"待办和等位会带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
 }catch(e){console.error("bf unsettled",e)}
 return r};

var _handoverModal=window.handoverModal;
window.handoverModal=function(){
 var r=_handoverModal.apply(this,arguments);
 try{
  if(bfOn()&&!document.querySelector("#modalBox .bf-summary")){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",bfSummaryHtml())}
 }catch(e){console.error("bf handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(bfOn()){
   var s=bfSummary();
   txt+="\n"+bfMode()+" "+s.orders+"单 "+s.heads+"人 人均"+money(s.perHead)
    +" "+money(s.amt)
    +"\n锅底 "+s.baseN+"锅 "+money(s.baseAmt)+" 蘸料 "+money(s.dipAmt)
    +" 套餐 "+s.pkgN+"份 "+money(s.pkgAmt)+" 超时费 "+money(s.overAmt)
    +"\n加菜 "+s.rounds+"轮 服务完成 "+s.svcDone+"/"+s.svcTotal
    +" 待办 "+s.pendingSvc+"件 等位 "+s.waiting+"组"
    +"\n退单 "+s.returns+"单 "+money(s.returnAmt)}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&b.buffet){
   var x=b.buffet;
   var extra=x.mode+" "+x.heads+"人"
    +(x.base?" · "+x.pot+" "+x.base:"")
    +(x.rounds?" · 加菜"+x.rounds+"轮":"");
   if(txt.indexOf(extra)<0)txt=txt.replace(/\n(?=[^\n]*$)/,"\n"+extra+"\n");
   if(b.voidReason&&txt.indexOf("退单原因")<0)
    txt+="\n退单原因："+b.voidReason}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._bfVoidReason){
    b.voidReason=S._bfVoidReason;S._bfVoidReason="";save()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.bf-on [data-act=go][data-v=fast],body.bf-on [data-act=go][data-v=bakery]{display:none!important}"
+".bf-panel{margin-top:14px;padding:14px;border:2px solid #c9a86a;border-radius:14px;background:#fffdf6}"
+".bf-board{border:2px solid #c9a86a;background:#fffdf6}"
+".bf-sec{margin-top:14px}"
+".bf-sec>b{font-size:16px}"
+".bf-wrap{flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center}"
+".bf-add-btn{min-height:46px;font-size:15px}"
+".bf-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.BF={cfg:bfCfg,syncTable:bfSyncTable,summary:bfSummary,
 seedPlan:bfSeedPlan,seedApply:bfSeedApply,catHidden:bfCatHidden,
 heads:bfHeads,plan:bfPlan,base:bfBase,baseAmt:bfBaseAmt,
 call:bfCall,svcDone:bfSvcDone,waitSeat:bfWaitSeat,waitCall:bfWaitCall,
 waitPass:bfWaitPass,waitEta:bfWaitEta,findBills:bfFindBills,
 returnOpen:bfReturnOpen,addDish:bfAddDish};
try{bfDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("bf-on",bfOn());
  if(bfOn()&&typeof view!=="undefined"&&view==="store")bfIsolate();
 }catch(e){}
},1000);
}
var _bfTries=0,_bfIv=setInterval(function(){
 _bfTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_bfIv);
  try{bfBoot()}catch(e){console.error("bf boot",e)}}
 else if(_bfTries>200)clearInterval(_bfIv);
},100);
})();
