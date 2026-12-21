/* 点食成金补丁层 patch-06-patch-74071.js（原 index.html 74071 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 咖啡业态补丁层 CF（2026-12-20 通宵副本，基线 1.0.76）
   原则：只包装（wrap）原函数 + render 后装饰，只在咖啡业态生效；
   中餐/快餐/奶茶/零售零改动（与基线内 FC2/MT 补丁并存，各管各业态）；
   隔离只藏入口不删数据，咖啡与奶茶严格分开。
   学瑞幸/星巴克布局流程：左分类/中饮品/右订单、点饮品一屏选
   杯型温度糖度浓度奶类加料、堂食/外带/自取、预约取咖、叫号取咖、
   杯贴标签；不抄 logo/素材/品牌品名，种子均为通用名。
   未接通如实标：KDS/吧台屏硬件未接通（出杯状态收银端维护）、
   杯贴为预览（标签打印机未接通）、真支付走现有结账通道、
   取咖屏为同机全屏页。
   ============================================================ */
(function(){
"use strict";
if(window.__cf)return;window.__cf=1;
/* 主脚本 text/plain 块 IDB 预载后异步执行：等就绪再包装（同快餐 FC2） */
function cfBoot(){

/* ---------- 基础 ---------- */
function cfOn(){try{return typeof bizModeName==="function"&&bizModeName()==="咖啡"}catch(e){return false}}
function cfR2(n){return Math.round((+n||0)*100)/100}
var CF_ADDONS_DEF=[["奶油",3],["焦糖糖浆",2],["香草糖浆",2],["榛果糖浆",2]];
function cfCfg(){
 if(!S.coffeeCfg||typeof S.coffeeCfg!=="object")S.coffeeCfg={};
 var c=S.coffeeCfg;
 if(!c.packMode)c.packMode="perCupDish"; /* perCupDish按饮品packFee / perOrder每单 / perCup每杯 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.packFeePerCup==null)c.packFeePerCup=0.5;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(!Array.isArray(c.addons)||!c.addons.length)
  c.addons=CF_ADDONS_DEF.map(function(a){return{name:a[0],delta:a[1],soldout:false}});
 if(!c.defaults)c.defaults={cup:"中杯",temp:"热",sugar:"无糖",strength:"标准浓度",milk:"牛奶"};
 return c}
function cfType(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t}
function cfLabel(num,type){return ((type==="外带"||type==="自取")?"外":"")+num}
function cfPickupMin(){return +S.coffeePickupMin||0}
function cfPickupAt(){var m=cfPickupMin();return m?Date.now()+m*60000:0}
function cfTimeLabel(ts){if(!ts)return"";var d=new Date(ts);
 return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
function cfCups(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+(i.qty||0)},0)}
function cfPackFee(order){
 var c=cfCfg(),type=cfType();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return cfR2(c.packFeePerOrder);
 if(c.packMode==="perCup")return cfR2(c.packFeePerCup*cfCups(order));
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return cfR2(s)}

/* ---------- 隔离：他业态入口只藏不删 ---------- */
var CF_HIDE_VIEWS=["biz","reserve","call","bakery"];
var CF_HIDE_RE=/桌台|桌码|等位|预订|烘焙|换货|奶茶|珍珠|椰果|布丁|芋圆|奶盖|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁/;
var CF_CATS=["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"];
var CF_DRINK_CATS=["经典咖啡","奶咖","特调咖啡","非咖啡"];
var CF_MILK_CATS=["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃"];
var CF_OTHER_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料"].concat(CF_MILK_CATS);
function cfCatHidden(cat){
 if(CF_MILK_CATS.indexOf(cat)>=0)return true;       /* 咖啡与奶茶严格分开 */
 if(S.coffeeSeeded&&CF_OTHER_CATS.indexOf(cat)>=0)return true;
 return false}
function cfHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-cf-hidden","1")}}
function cfIsolate(){
 if(!cfOn())return;
 /* 误入他业态页（桌台/预订/等位/烘焙）直接回点单 */
 if(CF_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return}
 /* 顶栏 + 首页磁贴 + 页内 go 入口 */
 document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(CF_HIDE_VIEWS.indexOf(v)>=0)cfHideEl(b)});
 document.querySelectorAll("button,a").forEach(function(b){
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|预订|烘焙|桌台|换货)/.test(t))cfHideEl(b)});
 /* 店面设置：藏桌台/区域/市别/茶位/开台等卡片与左侧索引（数据不删） */
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(CF_HIDE_RE.test(head))cfHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&CF_HIDE_RE.test(t)&&!/饮品|会员|店名|日结|结账|临时|经营|证件/.test(t))
    cfHideEl(b)})}
}
/* 搜索隔离：过滤他业态/咖啡条目 */
var _globalSearchIndex=window.globalSearchIndex;
if(typeof _globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=_globalSearchIndex.apply(this,arguments);
  if(!cfOn())return idx;
  return idx.filter(function(x){
   if(CF_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   if(CF_HIDE_RE.test((x.name||"")+" "+(x.sub||"")))return false;
   return true})};

/* ---------- 取咖号每日重置 + 出杯状态机 ---------- */
function cfEnsureDay(){
 if(!cfOn())return;
 var c=cfCfg(),td=today();
 if(S.fastOrderType==="打包")S.fastOrderType="外带";
 if(S.coffeeQueueDay&&S.coffeeQueueDay!==td){
  var pending=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0});
  if(pending.length){
   if(!Array.isArray(S.coffeeQueueAnomaly))S.coffeeQueueAnomaly=[];
   pending.forEach(function(q){S.coffeeQueueAnomaly.unshift(
    {day:S.coffeeQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.coffeeQueueAnomaly=S.coffeeQueueAnomaly.slice(0,200);
   log("取咖号跨日","咖啡未取咖 "+pending.length+" 单转异常清单，取咖号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=c.queueStart||1;
 }
 if(S.coffeeQueueDay!==td){S.coffeeQueueDay=td;save()}
 cfSyncQueue()}
function cfSyncQueue(){
 (S.queue||[]).forEach(function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=cfLabel(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function cfPending(){cfSyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})}
function cfStateText(s){return {making:"制作中",ready:"已出杯·可叫号",
 called:"已叫号",passed:"过号",done:"已取咖",void:"已退单"}[s]||s}

/* ---------- 规格选配（一屏：杯型/温度/糖度必选 + 加料多选） ---------- */
function cfGroups(){
 return [
  {key:"cup",name:"杯型",required:true,multi:false,options:[
   {name:"中杯",delta:0},{name:"大杯",delta:3},{name:"超大杯",delta:6}]},
  {key:"temp",name:"温度",required:true,multi:false,options:[
   {name:"热",delta:0},{name:"温热",delta:0},{name:"正常冰",delta:0},
   {name:"少冰",delta:0},{name:"去冰",delta:0}]},
  {key:"sugar",name:"糖度",required:true,multi:false,options:[
   {name:"无糖",delta:0},{name:"少糖",delta:0},{name:"标准糖",delta:0},
   {name:"多糖",delta:0}]},
  {key:"strength",name:"浓度",required:true,multi:false,options:[
   {name:"标准浓度",delta:0},{name:"加一份浓缩",delta:5},{name:"低因",delta:0}]},
  {key:"milk",name:"奶类",required:true,multi:false,options:[
   {name:"牛奶",delta:0},{name:"燕麦奶",delta:3},{name:"豆奶",delta:3},
   {name:"去奶",delta:0}]},
  {key:"addons",name:"加料",required:false,multi:true,
   options:cfCfg().addons.map(function(a){
    return{name:"加"+a.name,raw:a.name,delta:+a.delta||0,soldout:!!a.soldout}})}
 ]}
var _cfSpec=null;
function cfSpecOpen(dishId,editKey){
 var d=dishById(dishId);if(!d)return;
 var line=editKey?(S.fastCart||[]).filter(function(i){return i.key===editKey})[0]:null;
 var def=cfCfg().defaults||{};
 _cfSpec={dishId:dishId,editKey:editKey||"",qty:line?line.qty:1,
  sel:{cup:line&&line.coffeeSpec?line.coffeeSpec.cup:(def.cup||""),
       temp:line&&line.coffeeSpec?line.coffeeSpec.temp:(def.temp||""),
       sugar:line&&line.coffeeSpec?line.coffeeSpec.sugar:(def.sugar||""),
       strength:line&&line.coffeeSpec?line.coffeeSpec.strength:(def.strength||""),
       milk:line&&line.coffeeSpec?line.coffeeSpec.milk:(def.milk||""),
       addons:line&&line.coffeeSpec?(line.coffeeSpec.addons||[]).slice():[]}};
 cfSpecRender()}
function cfSpecCalc(){
 var d=dishById(_cfSpec.dishId),groups=cfGroups(),delta=0,missing=[],summary=[];
 groups.forEach(function(g){
  var sel=g.multi?(_cfSpec.sel[g.key]||[]):(_cfSpec.sel[g.key]?[_cfSpec.sel[g.key]]:[]);
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(n){
   var o=g.options.filter(function(x){return x.name===n})[0];
   if(o){delta+=+o.delta||0;summary.push(o.name)}})});
 return{d:d,groups:groups,delta:cfR2(delta),missing:missing,summary:summary,
  unit:cfR2(d.price+delta),total:cfR2((d.price+delta)*_cfSpec.qty)}}
function cfSpecRender(){
 if(!_cfSpec)return;
 var c=cfSpecCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +'<div class="muted">'+esc(d.cat||"")+" · "+money(d.price)
  +(d.member!=null&&d.member<d.price?" · 会员价 "+money(d.member):"")+"</div>"
  +(d.soldout?'<div class="cf-missing">这杯已售罄（沽清），不能加入</div>':"");
 c.groups.forEach(function(g){
  h+='<div class="cf-group"><div class="row" style="align-items:center"><b>'
   +g.name+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="cf-opts">'
   +g.options.map(function(o){
    var on=g.multi?(_cfSpec.sel[g.key]||[]).indexOf(o.name)>=0
                   :_cfSpec.sel[g.key]===o.name;
    return '<button class="cf-opt'+(on?" on":"")+'" data-cf-act="spec-opt"'
     +' data-g="'+g.key+'" data-n="'+esc(o.name)+'"'
     +(o.soldout?" disabled":"")+'>'
     +'<span>'+esc(o.name)+'</span>'
     +'<span class="cf-opt-delta">'+(o.soldout?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):"含"))+'</span></button>'}).join("")
   +'</div></div>'});
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>杯数</span><button class="btn big" data-cf-act="spec-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+_cfSpec.qty+'</b>'
  +'<button class="btn big" data-cf-act="spec-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="cf-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><span class="grow"></span>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cf-act="spec-add"'
  +((c.missing.length||d.soldout)?" disabled":"")+'>'
  +(_cfSpec.editKey?"保存规格":"加入订单")+" "+money(c.total)+'</button></div>';
 showModal(h,true)}
function cfSpecNote(){var s=_cfSpec.sel;
 return [s.cup,s.temp,s.sugar,s.strength,s.milk].concat(s.addons||[]).filter(Boolean).join(" ")}
function cfSpecAdd(){
 var c=cfSpecCalc();
 if(c.d.soldout){toast(c.d.name+" 已售罄");return}
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var groups=cfGroups();
 var cupDelta=0,addonDelta=0;
 groups.forEach(function(g){
  var sel=g.multi?(_cfSpec.sel[g.key]||[]):[_cfSpec.sel[g.key]];
  sel.forEach(function(n){var o=g.options.filter(function(x){return x.name===n})[0];
   if(!o)return;
   if(g.key==="cup")cupDelta+=+o.delta||0;
   else addonDelta+=+o.delta||0})});
 var spec={cup:_cfSpec.sel.cup,temp:_cfSpec.sel.temp,sugar:_cfSpec.sel.sugar,
  strength:_cfSpec.sel.strength,milk:_cfSpec.sel.milk,
  addons:(_cfSpec.sel.addons||[]).slice()};
 var note=cfSpecNote();
 if(_cfSpec.editKey){
  var line=(S.fastCart||[]).filter(function(i){return i.key===_cfSpec.editKey})[0];
  if(line){line.price=c.unit;line.qty=_cfSpec.qty;line.note=note;
   line.coffeeSpec=spec;line._cupInPrice=cupDelta;line._addonInPrice=addonDelta;
   line.basePrice=c.d.price}
  _cfSpec=null;save();closeModal();render();toast("规格已改："+note);
  return}
 /* 每杯独立一行：同单多杯不同规格互不合并 */
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"咖啡规格",
  qty:_cfSpec.qty,note:note,status:"new",weight:0,coffeeSpec:spec,
  _cupInPrice:cupDelta,_addonInPrice:addonDelta});
 _cfSpec=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))}

/* ---------- 种子分类一键套用（只补缺失，不覆盖商家数据） ---------- */
var CF_SEED=[
 ["经典咖啡",[["美式咖啡",15],["浓缩咖啡",12],["冷萃咖啡",18],["手冲咖啡",25]]],
 ["奶咖",[["拿铁",18],["卡布奇诺",18],["澳白",20],["摩卡",20],["焦糖玛奇朵",22]]],
 ["特调咖啡",[["椰香拿铁",18],["厚乳拿铁",18],["燕麦拿铁",20],["桂花拿铁",20],["香橙美式",16],["气泡美式",16]]],
 ["非咖啡",[["抹茶拿铁",18],["热可可",16],["柠檬气泡水",12],["鲜榨橙汁",15]]],
 ["轻食甜品",[["可颂",12],["贝果",13],["巴斯克蛋糕",22],["提拉米苏",24]]],
 ["咖啡套餐",[["咖啡可颂套餐",25],["双杯拿铁套餐",32]]]];
function cfSeedPlan(){
 var newCats=[],newDishes=[];
 CF_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="cf-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}}
function cfSeedOpen(){
 var p=cfSeedPlan();
 showModal("<h2>一键套用咖啡分类</h2>"
  +'<div class="card"><div>分类：'+CF_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、饮品 <b>'
  +p.newDishes.length+'</b> 杯（示例价，会员价=原价-2，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、饮品、价格一律不覆盖、不删除；'
  +'套用后点单页只显示咖啡分类，其他业态菜品数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cf-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)}
function cfSeedApply(){
 var p=cfSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,d.price-2),cost:Math.round(d.price*0.3*10)/10,
   soldout:false,stock:99})});
 S.coffeeSeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("咖啡分类已套用：新增分类 "+p.newCats.length+"、饮品 "+p.newDishes.length)}

/* ---------- 会员条 ---------- */
function cfMember(){return S.coffeeMemberId?memberById(S.coffeeMemberId):null}
function cfMemBarHtml(){
 var m=cfMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="cf-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-cf-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="cf-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="cfMemInput(this.value)">'
  +'</div><div id="cfMemRes"></div></div>'}
window.cfMemInput=function(v){
 var box=document.getElementById("cfMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-cf-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

/* ---------- 点单屏装饰（左分类/中饮品/右订单沿用原三栏） ---------- */
function cfDecorate(){
 document.body.classList.toggle("cf-on",cfOn());
 if(!cfOn())return;
 cfIsolate();
 if(typeof view==="undefined"||view!=="fast")return;
 cfEnsureDay();
 /* 打包 → 外带 */
 document.querySelectorAll('[data-act="fast-type"]').forEach(function(b){
  if(b.getAttribute("data-t")==="打包"){
   b.setAttribute("data-t","外带");b.textContent="外带"}
  b.classList.toggle("pri",b.getAttribute("data-t")===cfType())});
 /* 分类隔离：奶茶分类永不混入；套用种子后他业态分类隐藏 */
 var catReset=false;
 document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&cfCatHidden(c)){cfHideEl(b);
   if(b.classList.contains("on"))catReset=true}});
 document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(d&&cfCatHidden(d.cat))cfHideEl(b)});
 if(catReset&&typeof fastCat!=="undefined"){fastCat="";render();return}
 var card=document.querySelector("#view .card.cart");
 if(!card||card.querySelector(".cf-mem"))return;
 /* 原购物车备注式规格面板隐藏：规格以选配弹层为准，避免双重计价 */
 card.querySelectorAll('[data-mact="tea-note"]').forEach(function(chip){
  var el=chip;
  while(el&&el.parentElement&&el.parentElement!==card)el=el.parentElement;
  if(el)cfHideEl(el)});
 var h3=card.querySelector("h3");
 var mem=document.createElement("div");mem.innerHTML=cfMemBarHtml();
 var memEl=mem.firstChild;
 if(h3&&h3.nextSibling)card.insertBefore(memEl,h3.nextSibling);
 else card.appendChild(memEl);
 /* 堂食/外带/自取三键（原咖啡页没有，补丁补齐）+ 预约取咖 */
 var typeWrap=document.createElement("div");
 typeWrap.innerHTML='<div class="cf-type" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">'
  +["堂食","外带","自取"].map(function(x){
   return '<button class="btn big'+(cfType()===x?" pri":"")+'" data-act="fast-type" data-t="'+x+'">'+x+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">'
  +'<span class="muted">预约取咖</span>'
  +[[0,"现在取"],[15,"15分钟后"],[30,"30分钟后"],[60,"1小时后"]].map(function(o){
   return '<button class="btn'+(cfPickupMin()===o[0]?" pri":"")+'" data-cf-act="pickup" data-m="'+o[0]+'">'+o[1]+'</button>'}).join("")
  +(cfPickupMin()?'<span class="badge b-res">预计 '+cfTimeLabel(cfPickupAt())+' 取咖</span>':"")
  +'</div>';
 var anchor=memEl.nextSibling;
 while(typeWrap.firstChild){
  if(anchor)card.insertBefore(typeWrap.firstChild,anchor);
  else card.appendChild(typeWrap.firstChild)}
 /* 订单行：规格展示 + 改规格 + 会员价 */
 var rows=card.querySelectorAll(".cart-item"),m=cfMember();
 rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.coffeeSpec){
   nm.querySelectorAll(".muted").forEach(function(md){
    if(it.note&&md.textContent===it.note)md.style.display="none"});
   var sp=document.createElement("div");sp.className="cf-spec-line";
   sp.textContent=it.note||"";
   nm.appendChild(sp);
   var eb=document.createElement("button");
   eb.className="btn cf-edit-spec";eb.textContent="改规格";
   eb.setAttribute("data-cf-act","spec-edit");
   eb.setAttribute("data-k",it.key);
   nm.appendChild(eb)}
  if(m){var d=dishById(it.dishId);
   if(d&&d.member!=null&&d.member<it.price){
    var mp=document.createElement("div");mp.className="muted";
    mp.textContent="会员价 "+money(d.member);nm.appendChild(mp)}}
 });
 /* 打包费行 */
 var totalRow=null;
 card.querySelectorAll(":scope > .row").forEach(function(r){
  if(!totalRow&&r.textContent.indexOf("合计")>=0)totalRow=r});
 var pack=cfPackFee(S.fastCart||[]);
 if(cfType()!=="堂食"&&(S.fastCart||[]).length){
  var wrap=document.createElement("div");
  wrap.innerHTML='<div class="row cf-packrow"><span>'+cfType()+'打包费</span>'
   +'<span class="grow"></span><span class="money">'+money(pack)+'</span></div>'
   +(pack>0?'<div class="row"><span>应收预估（含打包费）</span><span class="grow"></span>'
     +'<b class="money">'+money(cfR2(orderTotal(S.fastCart||[])+pack))+'</b></div>':"");
  while(wrap.firstChild){
   if(totalRow)card.insertBefore(wrap.firstChild,totalRow);
   else card.appendChild(wrap.firstChild)}}
 /* 底部：取咖屏 / 退单直达 / 咖啡规则（含种子套用、加料沽清） */
 var foot=document.createElement("div");foot.className="cf-foot";
 var c=cfCfg();
 foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-cf-act="screen-open">取咖屏</button>'
  +'<button class="btn big" data-cf-act="void-open">退单 · 输取咖号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">咖啡规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px">'
  +'<label>打包费 <select id="cf-pack-mode">'
  +[["perCupDish","外带按饮品打包费"],["perOrder","外带每单 "+money(c.packFeePerOrder)],
    ["perCup","外带每杯 "+money(c.packFeePerCup)],["none","免收"]].map(function(o){
    return '<option value="'+o[0]+'"'+(c.packMode===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")
  +'</select></label>'
  +'<button class="btn" data-cf-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-cf-act="seed-open">一键套用咖啡分类</button></div>'
  +'<div style="margin-top:10px"><b>加料沽清</b>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:6px">'
  +c.addons.map(function(a,i){
    return '<button class="btn'+(a.soldout?" danger":"")+'" data-cf-act="addon-sold" data-i="'+i+'">'
     +esc(a.name)+" ＋"+money(a.delta)+(a.soldout?" · 已售罄":"")+'</button>'}).join("")
  +'</div></div>'
  +'<div class="muted" style="margin-top:6px">取咖号每日重置 · 外带号带「外」 · KDS未接通，出杯状态在叫号面板维护 · 杯贴为预览，标签打印机未接通</div>'
  +'</details>';
 card.appendChild(foot)}

/* ---------- 出杯状态面板（叫号抽屉内） ---------- */
function cfQueuePanelHtml(){
 if(!cfOn())return"";
 cfEnsureDay();
 var list=cfPending().slice().sort(function(a,b){return a.num-b.num});
 var c=cfCfg(),now=Date.now();
 var h='<div class="cf-queue"><div class="row" style="align-items:center">'
  +'<b style="font-size:17px">出杯状态</b>'
  +'<span class="badge b-busy">KDS未接通 · 收银端维护</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-cf-act="screen-open">取咖屏</button></div>'
  +'<div class="row" style="margin-top:8px"><input id="cf-q-search" class="grow"'
  +' inputmode="numeric" placeholder="按取咖号查找">'
  +'<button class="btn" data-cf-act="queue-search">查找</button></div>';
 if(!list.length)h+='<div class="muted" style="padding:10px 0">暂无待取咖订单</div>';
 h+=list.map(function(q){
  var over=q.createdAt&&(now-q.createdAt)>c.timeoutMin*60000&&q.state!=="done";
  var mins=q.createdAt?Math.floor((now-q.createdAt)/60000):0;
  var btns="";
  if(q.state==="making")
   btns='<button class="btn pri" data-cf-act="queue-ready" data-num="'+q.num+'">出杯完成</button>';
  if(q.state==="ready")
   btns='<button class="btn pri" data-act="call-num" data-num="'+q.num+'">叫号</button>'
    +'<button class="btn" data-cf-act="queue-done" data-num="'+q.num+'">已取咖</button>';
  if(q.state==="called")
   btns='<button class="btn teal" data-act="recall" data-num="'+q.num+'">重叫</button>'
    +'<button class="btn" data-act="pass-num" data-num="'+q.num+'">过号</button>'
    +'<button class="btn pri" data-cf-act="queue-done" data-num="'+q.num+'">已取咖</button>';
  if(q.state==="passed")
   btns='<button class="btn pri" data-act="call-num" data-num="'+q.num+'">重叫</button>'
    +'<button class="btn" data-cf-act="queue-done" data-num="'+q.num+'">已取咖</button>';
  return '<div class="cf-qrow'+(over?" cf-over":"")+'" id="cf-q-'+q.num+'">'
   +'<b class="cf-qnum">'+esc(q.numLabel||q.num)+' 号</b>'
   +'<span class="badge '+(q.orderType&&q.orderType!=="堂食"?"b-busy":"b-free")+'">'
   +esc(q.orderType||"堂食")+'</span>'
   +'<span class="badge '+(q.state==="ready"?"b-free":q.state==="called"?"b-res":"b-busy")+'">'
   +cfStateText(q.state)+'</span>'
   +'<span class="muted">'+esc(q.time||"")+(mins?" · "+mins+"分钟":"")
   +(q.pickupLabel?" · 预约 "+esc(q.pickupLabel):"")
   +(over?" · 超时":"")+'</span>'
   +'<button class="btn" data-cf-act="label-open" data-num="'+q.num+'">杯贴</button>'
   +'<span class="grow"></span>'+btns
   +(q.items?'<div class="muted" style="width:100%">'+esc(q.items)+'</div>':"")
   +'</div>'}).join("");
 return h+'</div>'}

/* ---------- 顾客取咖屏（双栏大屏） ---------- */
var _cfScreenTimer=null;
function cfScreenHtml(){
 cfSyncQueue();
 var making=cfPending().filter(function(q){return q.state==="making"});
 var ready=cfPending().filter(function(q){
  return q.state==="ready"||q.state==="called"||q.state==="passed"});
 function chip(q,flash){
  return '<div class="cf-screen-num'+(flash?" cf-flash":"")+'">'
   +esc(q.numLabel||q.num)
   +(q.orderType&&q.orderType!=="堂食"
     ?'<span class="cf-screen-type">'+esc(q.orderType)+'</span>':"")
   +'</div>'}
 return '<div class="cf-screen-head"><b>'+esc((S.store&&S.store.name)||"")+'</b>'
  +'<span class="grow"></span><span id="cfClock">'+nowT()+'</span>'
  +'<button class="btn" data-cf-act="screen-close">关闭</button></div>'
  +'<div class="cf-screen-cols">'
  +'<section><h2>制作中</h2><div class="cf-screen-grid">'
  +(making.length?making.map(function(q){return chip(q,false)}).join("")
    :'<div class="cf-screen-empty">—</div>')
  +'</div></section>'
  +'<section class="cf-screen-ready"><h2>请取咖</h2><div class="cf-screen-grid">'
  +(ready.length?ready.map(function(q){return chip(q,q.state==="called")}).join("")
    :'<div class="cf-screen-empty">—</div>')
  +'</div></section></div>'
  +'<div class="cf-screen-foot">KDS未接通 · 出杯状态由收银端维护</div>'}
function cfScreenOpen(){
 cfScreenClose();
 var el=document.createElement("div");
 el.id="cfScreen";el.className="cf-screen";
 el.innerHTML=cfScreenHtml();
 document.body.appendChild(el);
 _cfScreenTimer=setInterval(function(){
  var s=document.getElementById("cfScreen");
  if(!s){cfScreenClose();return}
  s.innerHTML=cfScreenHtml()},2000)}
function cfScreenClose(){
 if(_cfScreenTimer){clearInterval(_cfScreenTimer);_cfScreenTimer=null}
 var s=document.getElementById("cfScreen");if(s)s.remove()}

/* ---------- 杯贴标签预览（标签打印机未接通） ---------- */
function cfLabelOpen(num){
 cfSyncQueue();
 var q=(S.queue||[]).filter(function(x){return x.num===num})[0];
 var bill=q&&q.billId?(S.bills||[]).filter(function(b){return b.id===q.billId})[0]:null;
 var items=q&&q.itemsDetail?q.itemsDetail:(bill?(bill.items||[])
  .filter(function(i){return i.status!=="returned"})
  .map(function(i){return{name:i.name,qty:i.qty,note:i.note||""}}):[]);
 var label=q?(q.numLabel||q.num):num;
 var type=q?(q.orderType||"堂食"):(bill?bill.orderType||"堂食":"堂食");
 var pickup=q?q.pickupLabel:(bill?bill.pickupLabel:"");
 var cups=[];
 items.forEach(function(i){for(var k=0;k<(i.qty||1);k++)cups.push(i)});
 showModal("<h2>杯贴预览 · "+esc(label)+" 号</h2>"
  +'<div class="muted">标签打印机未接通，以下为每杯一张的杯贴内容预览</div>'
  +(cups.length?cups.map(function(i,idx){
    return '<div class="cf-label"><div class="row" style="align-items:center">'
     +'<b style="font-size:26px">'+esc(label)+' 号</b>'
     +'<span class="badge '+(type!=="堂食"?"b-busy":"b-free")+'">'+esc(type)+'</span>'
     +(pickup?'<span class="badge b-res">预约 '+esc(pickup)+'</span>':"")
     +'<span class="grow"></span><span class="muted">'+(idx+1)+"/"+cups.length+'</span></div>'
     +'<div style="font-size:20px;font-weight:700;margin-top:6px">'+esc(i.name)+'</div>'
     +(i.note?'<div class="muted" style="font-size:16px">'+esc(i.note)+'</div>':"")
     +'<div class="muted">'+esc((S.store&&S.store.name)||"")+' · '+esc(q?q.time||"":bill?bill.time||"":"")+'</div></div>'}).join("")
   :'<div class="muted" style="margin-top:10px">这单没有明细</div>')
  +'<div class="foot"><button class="btn pri big" data-act="close">关闭</button></div>',true)}

/* ---------- 退单取咖号直达 ---------- */
function cfVoidOpen(){
 showModal("<h2>退单 · 输取咖号</h2>"
  +'<div class="row"><input id="cf-void-num" class="grow" inputmode="numeric"'
  +' placeholder="取咖号（如 3 或 外3）" style="height:56px;font-size:22px">'
  +'<button class="btn pri big" data-cf-act="void-search">查找</button></div>'
  +'<div id="cfVoidRes" style="margin-top:12px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("cf-void-num");if(inp)inp.focus()}
function cfVoidSearch(){
 var raw=(document.getElementById("cf-void-num")||{}).value||"";
 var num=parseInt(String(raw).replace(/[^0-9]/g,""),10);
 var box=document.getElementById("cfVoidRes");if(!box)return;
 cfSyncQueue();
 var q=(S.queue||[]).filter(function(x){return x.num===num})[0];
 var bill=q&&q.billId?(S.bills||[]).filter(function(b){return b.id===q.billId})[0]:null;
 if(!bill)bill=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&b.queueNum===num&&billBizDate(b)===today()})[0];
 if(!bill){box.innerHTML='<div class="muted">今天没有取咖号 '
  +esc(raw||"")+' 的订单，核对号码再查</div>';return}
 var state=q?q.state:(bill.voided?"void":"done");
 var served=["ready","called","passed","done"].indexOf(state)>=0;
 var needBoss=served&&!isBossRole();
 box.innerHTML='<div class="card"><div class="row" style="align-items:center">'
  +'<b style="font-size:22px">'+esc(bill.queueLabel||cfLabel(bill.queueNum,bill.orderType))
  +' 号</b><span class="badge b-free">'+esc(bill.orderType||"堂食")+'</span>'
  +'<span class="badge b-busy">'+cfStateText(state)+'</span>'
  +'<span class="grow"></span><b class="money">'+money(bill.paid)+'</b></div>'
  +'<div class="muted" style="margin:6px 0">'+esc(bill.id)+' · '+esc(bill.time||"")
  +' · '+esc(bill.method||"")+(bill.voided?" · 已退单":"")+'</div>'
  +(bill.items||[]).filter(function(i){return i.status!=="returned"})
   .map(function(i){return '<div class="row"><span class="grow">'+esc(i.name)
    +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
    +'</span><span>x'+i.qty+'</span><span class="money" style="width:80px;text-align:right">'
    +money(i.price*i.qty)+'</span></div>'}).join("")
  +(bill.voided?'<div class="cf-missing">这单已经退单，不能重复退</div>'
    :needBoss?'<div class="cf-missing">已出杯/已取咖的单退单要店长权限，请店长登录后退</div>'
    :'<label class="f" style="margin-top:10px"><span>退单原因</span>'
     +'<select id="cf-void-reason">'
     +["做错","客人不要","质量","其他"].map(function(r){
       return "<option>"+r+"</option>"}).join("")+'</select></label>'
     +'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-cf-act="void-go" data-id="'+bill.id+'">去退单（整单/勾选）</button></div>')
  +'</div>'}

/* ---------- 交班咖啡汇总 ---------- */
function cfSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var by={"堂食":{n:0,amt:0},"外带":{n:0,amt:0},"自取":{n:0,amt:0}};
 var cups=0,addonAmt=0;
 bills.forEach(function(b){
  var t=by[b.orderType]?b.orderType:"堂食";
  by[t].n++;by[t].amt=cfR2(by[t].amt+(b.paid||0));
  cups+=b.coffeeCups||cfCups(b.items||[]);
  addonAmt=cfR2(addonAmt+(b.coffeeAddonAmt||0))});
 var pend=cfPending();
 return{by:by,orders:bills.length,cups:cups,addonAmt:addonAmt,
  unpicked:pend.length,
  making:pend.filter(function(q){return q.state==="making"}).length,
  holds:(S.holds||[]).length}}
function cfSummaryHtml(){
 var s=cfSummary();
 return '<div class="card cf-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">咖啡交班检查</h3>'
  +["堂食","外带","自取"].map(function(t){
   return '<div class="cc-row"><span>'+t+' '+s.by[t].n+' 单</span><b>'
    +money(s.by[t].amt)+'</b></div>'}).join("")
  +'<div class="cc-row"><span>今日出杯 '+s.cups+' 杯 · 规格加料金额</span><b>'
  +money(s.addonAmt)+'</b></div>'
  +'<div class="cc-row"><span>未取咖 '+s.unpicked+' 单（制作中 '+s.making
  +' 单）· 挂单 '+s.holds+' 单</span><b>'
  +(s.unpicked?'<span style="color:#b42318">交班前确认</span>':"无")+'</b></div></div>'}

/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!cfOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 /* 点饮品 → 一屏选配（轻食甜品/咖啡套餐/称重走原流程直接入单） */
 if(act==="add-fast"){
  var d=dishById(actEl.getAttribute("data-id"));
  if(d&&!d.weighed&&!d.combo&&CF_DRINK_CATS.indexOf(d.cat)>=0){
   e.stopPropagation();e.preventDefault();
   if(d.soldout){toast(d.name+" 已售罄");return}
   cfSpecOpen(d.id,"");return}}
 /* 购物车点饮品名 → 改规格（原口味面板会双重计价，咖啡不用） */
 if(act==="cart-toggle"){
  var line=(S.fastCart||[]).filter(function(i){
   return i.key===actEl.getAttribute("data-k")})[0];
  if(line&&line.coffeeSpec){
   e.stopPropagation();e.preventDefault();
   cfSpecOpen(line.dishId,line.key);return}}
 if(act==="done-num"){
  e.stopPropagation();e.preventDefault();
  var dn=parseInt(actEl.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===dn){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(dn+" 号已取咖");return}
 if(act==="call-num"||act==="pass-num"||act==="recall"){
  var cn=parseInt(actEl.getAttribute("data-num"),10);
  setTimeout(function(){
   (S.queue||[]).forEach(function(q){
    if(q.num!==cn)return;
    if(act==="call-num"||act==="recall"){
     if(q.state!=="done"){q.state="called";q.calledAtTs=Date.now()}}
    if(act==="pass-num")q.state="passed"});
   save();
   var scr=document.getElementById("cfScreen");
   if(scr)scr.innerHTML=cfScreenHtml()},0)}
 if(act==="fast-hold"){
  var snap={type:cfType(),memberId:S.coffeeMemberId||"",pickupMin:cfPickupMin(),
   note:S.fastNote||"",holds:(S.holds||[]).map(function(h){return h.id})};
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.orderType=snap.type;nh.memberId=snap.memberId;
    nh.fastNote=snap.note;nh.pickupMin=snap.pickupMin;S.coffeeMemberId="";S.coffeePickupMin=0;save()}},0)}
 if(act==="hold-resume"){
  var hid=actEl.getAttribute("data-id");
  var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
  if(hd&&hd.fast)setTimeout(function(){
   if(hd.orderType)S.fastOrderType=hd.orderType;
   if(hd.memberId)S.coffeeMemberId=hd.memberId;
   if(hd.fastNote!=null)S.fastNote=hd.fastNote;
   if(hd.pickupMin!=null)S.coffeePickupMin=hd.pickupMin;
   save();render()},0)}
 var el=e.target.closest?e.target.closest("[data-cf-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-cf-act");
 e.stopPropagation();e.preventDefault();
 if(a==="spec-opt"){
  var gk=el.getAttribute("data-g"),n=el.getAttribute("data-n");
  var g=cfGroups().filter(function(x){return x.key===gk})[0];
  if(g.multi){var arr=_cfSpec.sel[gk]||[],ix=arr.indexOf(n);
   if(ix>=0)arr.splice(ix,1);else arr.push(n);
   _cfSpec.sel[gk]=arr}
  else _cfSpec.sel[gk]=(_cfSpec.sel[gk]===n)?"":n; /* 再点取消→必选未选禁用加入 */
  cfSpecRender()}
 else if(a==="spec-qty"){
  _cfSpec.qty=Math.max(1,Math.min(99,_cfSpec.qty+(+el.getAttribute("data-d"))));
  cfSpecRender()}
 else if(a==="spec-add")cfSpecAdd();
 else if(a==="spec-edit"){
  var l2=(S.fastCart||[]).filter(function(i){
   return i.key===el.getAttribute("data-k")})[0];
  if(l2)cfSpecOpen(l2.dishId,l2.key)}
 else if(a==="seed-open")cfSeedOpen();
 else if(a==="seed-apply")cfSeedApply();
 else if(a==="addon-sold"){
  var ad=cfCfg().addons[+el.getAttribute("data-i")];
  if(ad){ad.soldout=!ad.soldout;save();render();
   toast(ad.name+(ad.soldout?" 已沽清，选配里禁用":" 已恢复"))}}
 else if(a==="mem-pick"){S.coffeeMemberId=el.getAttribute("data-id");
  save();render();
  var m=cfMember();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.coffeeMemberId="";save();render()}
 else if(a==="pickup"){S.coffeePickupMin=+el.getAttribute("data-m")||0;
  save();render();
  toast(S.coffeePickupMin?"预约取咖：预计 "+cfTimeLabel(cfPickupAt()):"现在取咖")}
 else if(a==="label-open")cfLabelOpen(parseInt(el.getAttribute("data-num"),10));
 else if(a==="screen-open")cfScreenOpen();
 else if(a==="screen-close")cfScreenClose();
 else if(a==="void-open")cfVoidOpen();
 else if(a==="void-search")cfVoidSearch();
 else if(a==="void-go"){
  var reason=(document.getElementById("cf-void-reason")||{}).value||"";
  S._cfVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(b){
   return b.id===el.getAttribute("data-id")})[0];
  if(bill)billVoidModal(bill)}
 else if(a==="queue-ready"){
  var rn=parseInt(el.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===rn&&q.state==="making"){
    q.state="ready";q.readyAt=Date.now()}});
  save();render();toast(rn+" 号已出杯，可叫号")}
 else if(a==="queue-done"){
  var qn2=parseInt(el.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===qn2){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(qn2+" 号已取咖")}
 else if(a==="queue-search"){
  var qv=parseInt(String((document.getElementById("cf-q-search")||{}).value||"")
   .replace(/[^0-9]/g,""),10);
  var row=document.getElementById("cf-q-"+qv);
  if(row){row.scrollIntoView({behavior:"smooth",block:"center"});
   row.classList.add("cf-highlight");
   setTimeout(function(){row.classList.remove("cf-highlight")},2000)}
  else toast("待取咖里没有 "+qv+" 号")}
 else if(a==="cfg-save"){
  var c=cfCfg();
  c.packMode=(document.getElementById("cf-pack-mode")||{}).value||"perCupDish";
  save();render();toast("咖啡规则已保存")}
},true);
/* 原备注面板的咖啡 chip 在咖啡下禁用（防双重计价），规格走改规格 */
document.addEventListener("click",function(e){
 if(!cfOn())return;
 var chip=e.target.closest?e.target.closest('[data-mact="tea-note"]'):null;
 if(chip&&chip.closest("#modalBox")){
  e.stopPropagation();e.preventDefault();
  toast("咖啡规格在订单行点「改规格」调整")}
},true);

/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{cfDecorate()}catch(e){console.error("cfDecorate",e)}return r};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(cfOn()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   var type=cfType();co.cfOrderType=type;
   if(S.coffeeMemberId&&memberById(S.coffeeMemberId)&&!co.memberId){
    co.memberId=S.coffeeMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   var fee=cfPackFee(order);
   var pk=document.getElementById("co-pack");
   if(pk){pk.value=fee;co._packAuto=fee;
    var lab=pk.closest("label");
    if(lab&&!lab.querySelector(".cf-pack-hint")){
     var hint=document.createElement("span");
     hint.className="muted cf-pack-hint";
     hint.textContent=type==="堂食"?"堂食不收打包费":type+"打包费";
     lab.appendChild(hint)}}
   ["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(type)<0)
    head.textContent=head.textContent+" · "+type;
   var noteEl=document.getElementById("co-note");
   if(noteEl)noteEl.value=type
    +(cfPickupMin()?" · 预约取咖 "+cfTimeLabel(cfPickupAt()):"")
    +(S.fastNote?" · "+S.fastNote:"");
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("cf checkout",e)}
 return r};

var _cfPending=null; /* 结账内自动打印早于落账字段写入，小票先用暂存类型/预约 */
var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isMt=cfOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var type=isMt?cfType():"",pickupAt=isMt?cfPickupAt():0,before=isMt?(S.bills||[]).length:0;
 var beforeId=isMt&&S.bills[0]?S.bills[0].id:"";
 if(isMt){cfEnsureDay();_cfPending={type:type,pickupLabel:pickupAt?cfTimeLabel(pickupAt):""}}
 var r=_finish.apply(this,arguments);
 try{
  if(isMt&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0];
   bill.orderType=type;
   bill.queueLabel=cfLabel(bill.queueNum,type);
   bill.pickupAt=pickupAt;bill.pickupLabel=pickupAt?cfTimeLabel(pickupAt):"";
   bill.coffeeCups=cfCups(bill.items||[]);
   bill.coffeeAddonAmt=cfR2((bill.items||[]).reduce(function(s,i){
    return s+(i.status!=="returned"?(i._addonInPrice||0)*i.qty:0)},0));
   var q=(S.queue||[]).filter(function(x){return x.billId===bill.id})[0];
   if(q){q.orderType=type;q.numLabel=bill.queueLabel;
    q.state="making";q.createdAt=Date.now();q.bizDate=today();
    q.pickupAt=pickupAt;q.pickupLabel=bill.pickupLabel;
    q.itemsDetail=(bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,note:i.note||""}})}
   S.coffeeMemberId="";S.coffeePickupMin=0;
   save();render();
   showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · '+esc(type)+'</div>'
    +'<div style="font-size:84px;font-weight:800;line-height:1.2">'
    +esc(bill.queueLabel)+' 号</div>'
    +(bill.pickupLabel?'<div style="font-size:19px;font-weight:700">预约取咖 '+esc(bill.pickupLabel)+'</div>':"")
    +'<div style="font-size:18px">实收 '+money(bill.paid)+' · '+esc(bill.method||"")
    +(bill.change>0?' · 找零 '+money(bill.change):"")+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
   setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功")>=0
     &&mb.textContent.indexOf(bill.queueLabel+" 号")>=0)closeModal()},3000);
  }
 }catch(e){console.error("cf finish",e)}
 return r};

var _fastCallHtml=window.fastCallHtml;
window.fastCallHtml=function(){
 var h=_fastCallHtml.apply(this,arguments);
 try{if(cfOn())h+=cfQueuePanelHtml()}catch(e){console.error("cf call",e)}
 return h};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(cfOn()){
  var s=cfSummary(),u=unsettledList();
  if(s.unpicked>0||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取咖 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>。</p>'
    +cfSummaryHtml()
    +'<p>'+(isDaily
      ?"日结后取咖号重置；未取咖单会转异常清单。先处理未取咖和挂单，再日结。"
      :"未取咖和挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
  return false}
 return _unsettled.apply(this,arguments)};

var _handoverModal=window.handoverModal;
window.handoverModal=function(){
 var r=_handoverModal.apply(this,arguments);
 try{
  if(cfOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",cfSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",cfSummaryHtml())}}
 }catch(e){console.error("cf handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(cfOn()){
   var s=cfSummary();
   txt+="\n咖啡堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n咖啡外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n咖啡自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n出杯 "+s.cups+"杯 规格加料金额 "+money(s.addonAmt)
    +"\n未取咖 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&b.queueNum&&(b.coffeeCups!=null||cfOn())){
   var otype=b.orderType||(_cfPending?_cfPending.type:"");
   var label=b.queueLabel||cfLabel(b.queueNum,otype);
   txt=txt.replace("取餐号："+b.queueNum+" 号",
     "取咖号："+label+" 号"+(otype?"（"+otype+"）":""))
    .replace("取餐号："+label+" 号","取咖号："+label+" 号");
   var pl=b.pickupLabel||(_cfPending?_cfPending.pickupLabel:"");
   if(pl&&txt.indexOf("预约取咖")<0)
    txt=txt.replace("取咖号："+label+" 号",
     "取咖号："+label+" 号\n预约取咖："+pl)}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&b.voided&&b.queueNum){
    if(S._cfVoidReason){b.voidReason=S._cfVoidReason;S._cfVoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("cfScreen");
    if(scr)scr.innerHTML=cfScreenHtml()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.cf-on [data-act=go][data-v=biz],body.cf-on [data-act=go][data-v=reserve],"
+"body.cf-on [data-act=go][data-v=call],body.cf-on [data-act=go][data-v=bakery]"
+"{display:none!important}"
+"@media(min-width:1101px){body.cf-on #view .order-main{display:grid;grid-template-columns:152px minmax(0,1fr);column-gap:16px;align-items:start}"
+"body.cf-on #view .order-main>.cats{grid-column:1;grid-row:1/span 4;flex-direction:column;flex-wrap:nowrap;position:sticky;top:0}"
+"body.cf-on #view .order-main>.cats button{width:100%;min-height:52px;font-size:16px;text-align:left}"
+"body.cf-on #view .order-main>.row,body.cf-on #view .order-main>.dishes{grid-column:2}}"
+".cf-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".cf-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".cf-mem input{min-height:44px;font-size:16px}"
+".cf-spec-line{color:#6b5a34;font-size:14px;margin-top:2px}"
+".cf-edit-spec{margin-top:6px;min-height:40px}"
+".cf-packrow{margin-top:8px}"
+".cf-group{margin:14px 0}"
+".cf-opts{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}"
+".cf-opt{min-height:56px;min-width:128px;padding:10px 14px;border-radius:12px;border:2px solid #d8c491;background:#fffdf6;font-size:17px;font-weight:700;display:flex;justify-content:space-between;gap:12px;align-items:center;cursor:pointer}"
+".cf-opt.on{background:#2b2416;color:#e8c877;border-color:#c9a45c}"
+".cf-opt:disabled{opacity:.45;cursor:not-allowed}"
+".cf-opt-delta{font-size:14px;font-weight:750}"
+".cf-missing{color:#b42318;font-weight:700;margin-top:10px}"
+".cf-queue{margin-top:14px;border:1.5px solid #c9a86a;border-radius:14px;padding:14px;background:#fffdf6}"
+".cf-qrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 6px;border-bottom:1px solid #eee3cd}"
+".cf-qrow .btn{min-height:48px}"
+".cf-qnum{font-size:22px}"
+".cf-over{background:#fee4e2;border-radius:10px}"
+".cf-highlight{outline:3px solid #c9a45c;border-radius:10px}"
+".cf-screen{position:fixed;inset:0;z-index:2000;background:#141519;color:#f5efe6;display:flex;flex-direction:column;padding:22px 28px}"
+".cf-screen-head{display:flex;align-items:center;gap:16px;font-size:26px;font-weight:800}"
+".cf-screen-head .grow{flex:1}"
+".cf-screen-cols{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:18px;min-height:0}"
+".cf-screen-cols section{border:2px solid #c9a45c;border-radius:18px;padding:18px;overflow-y:auto}"
+".cf-screen-cols h2{margin:0 0 16px;font-size:36px;color:#e8c877;text-align:center}"
+".cf-screen-ready{background:#1d1a12}"
+".cf-screen-grid{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}"
+".cf-screen-num{font-size:64px;font-weight:800;line-height:1.1;padding:14px 26px;border:2px solid #c9a45c;border-radius:16px;background:#2b2416;color:#f5efe6}"
+".cf-screen-type{font-size:24px;color:#e8c877;margin-left:10px}"
+".cf-screen-empty{font-size:48px;color:#8a7a52}"
+".cf-screen-foot{text-align:center;color:#a5936b;margin-top:14px;font-size:15px}"
+"@keyframes cfflash{0%,100%{background:#2b2416;color:#f5efe6}50%{background:#c9a45c;color:#141519}}"
+".cf-flash{animation:cfflash 1s infinite}"
+".cf-label{border:2px dashed #c9a86a;border-radius:14px;padding:14px 16px;margin-top:12px;background:#fffdf6}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.CF={cfg:cfCfg,type:cfType,packFee:cfPackFee,pending:cfPending,
 summary:cfSummary,ensureDay:cfEnsureDay,screenOpen:cfScreenOpen,
 voidOpen:cfVoidOpen,specOpen:cfSpecOpen,seedPlan:cfSeedPlan,labelOpen:cfLabelOpen,
 seedApply:cfSeedApply,catHidden:cfCatHidden};
try{cfDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("cf-on",cfOn());
  if(cfOn()&&typeof view!=="undefined"&&view==="store")cfIsolate();
 }catch(e){}
},1000);
}
var _cfTries=0,_cfIv=setInterval(function(){
 _cfTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_cfIv);
  try{cfBoot()}catch(e){console.error("cf boot",e)}}
 else if(_cfTries>200)clearInterval(_cfIv);
},100);
})();
