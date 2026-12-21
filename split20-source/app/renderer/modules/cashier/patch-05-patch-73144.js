/* 点食成金补丁层 patch-05-patch-73144.js（原 index.html 73144 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 奶茶业态补丁层 MT（2026-12-20 通宵副本）
   原则：只包装（wrap）原函数 + render 后装饰，只在奶茶业态生效；
   中餐/快餐/咖啡/零售零改动；隔离只藏入口不删数据。
   学头部奶茶（蜜雪冰城类）布局流程：左分类/中饮品/右订单、
   点饮品一屏选杯型温度糖度加料、叫号取餐；不抄 logo/素材/品名。
   未接通如实标：KDS/制茶屏硬件未接通（出餐状态收银端维护）、
   真支付走现有结账通道、取餐屏为同机全屏页。
   ============================================================ */
(function(){
"use strict";
if(window.__mt)return;window.__mt=1;
/* 主脚本 text/plain 块 IDB 预载后异步执行：等就绪再包装（同快餐 FC2） */
function mtBoot(){

/* ---------- 基础 ---------- */
function mtOn(){try{return typeof bizModeName==="function"&&bizModeName()==="奶茶"}catch(e){return false}}
function mtR2(n){return Math.round((+n||0)*100)/100}
var MT_ADDONS_DEF=[["珍珠",3],["椰果",3],["布丁",3],["奶盖",4],["芋圆",3],["红豆",3]];
function mtCfg(){
 if(!S.milkCfg||typeof S.milkCfg!=="object")S.milkCfg={};
 var c=S.milkCfg;
 if(!c.packMode)c.packMode="perCupDish"; /* perCupDish按饮品packFee / perOrder每单 / perCup每杯 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.packFeePerCup==null)c.packFeePerCup=0.5;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(!Array.isArray(c.addons)||!c.addons.length)
  c.addons=MT_ADDONS_DEF.map(function(a){return{name:a[0],delta:a[1],soldout:false}});
 if(!c.defaults)c.defaults={cup:"中杯",temp:"少冰",sugar:"五分糖"};
 return c}
function mtType(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t}
function mtLabel(num,type){return ((type==="外带"||type==="自取")?"外":"")+num}
function mtCups(order){return (order||[]).filter(function(i){
 return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+(i.qty||0)},0)}
function mtPackFee(order){
 var c=mtCfg(),type=mtType();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return mtR2(c.packFeePerOrder);
 if(c.packMode==="perCup")return mtR2(c.packFeePerCup*mtCups(order));
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return mtR2(s)}

/* ---------- 隔离：他业态入口只藏不删 ---------- */
var MT_HIDE_VIEWS=["biz","reserve","call","bakery"];
var MT_HIDE_RE=/桌台|桌码|等位|预订|烘焙|换货|咖啡|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁/;
var MT_COFFEE_CATS=["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"];
var MT_OTHER_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料"].concat(MT_COFFEE_CATS);
function mtCatHidden(cat){
 if(MT_COFFEE_CATS.indexOf(cat)>=0)return true;      /* 咖啡与奶茶严格分开 */
 if(S.milkSeeded&&MT_OTHER_CATS.indexOf(cat)>=0)return true;
 return false}
function mtHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-mt-hidden","1")}}
function mtIsolate(){
 if(!mtOn())return;
 /* 误入他业态页（桌台/预订/等位/烘焙）直接回点单 */
 if(MT_HIDE_VIEWS.indexOf(view)>=0){view="fast";render();return}
 /* 顶栏 + 首页磁贴 + 页内 go 入口 */
 document.querySelectorAll('[data-act="go"],[data-act="go-people"]').forEach(function(b){
  var v=b.getAttribute("data-v")||"";
  if(MT_HIDE_VIEWS.indexOf(v)>=0)mtHideEl(b)});
 document.querySelectorAll("button,a").forEach(function(b){
  var t=(b.textContent||"").trim();
  if(t.length<=16&&/^(等位取号|等位|预订|烘焙|桌台|换货)/.test(t))mtHideEl(b)});
 /* 店面设置：藏桌台/区域/市别/茶位/开台等卡片与左侧索引（数据不删） */
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(MT_HIDE_RE.test(head))mtHideEl(card)});
  document.querySelectorAll("#view button,#view a").forEach(function(b){
   var t=(b.textContent||"").trim();
   if(t.length<=14&&MT_HIDE_RE.test(t)&&!/饮品|会员|店名|日结|结账|临时|经营|证件/.test(t))
    mtHideEl(b)})}
}
/* 搜索隔离：过滤他业态/咖啡条目 */
var _globalSearchIndex=window.globalSearchIndex;
if(typeof _globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=_globalSearchIndex.apply(this,arguments);
  if(!mtOn())return idx;
  return idx.filter(function(x){
   if(MT_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   if(MT_HIDE_RE.test((x.name||"")+" "+(x.sub||"")))return false;
   return true})};

/* ---------- 取餐号每日重置 + 出餐状态机 ---------- */
function mtEnsureDay(){
 if(!mtOn())return;
 var c=mtCfg(),td=today();
 if(S.fastOrderType==="打包")S.fastOrderType="外带";
 if(S.milkQueueDay&&S.milkQueueDay!==td){
  var pending=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0});
  if(pending.length){
   if(!Array.isArray(S.milkQueueAnomaly))S.milkQueueAnomaly=[];
   pending.forEach(function(q){S.milkQueueAnomaly.unshift(
    {day:S.milkQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.milkQueueAnomaly=S.milkQueueAnomaly.slice(0,200);
   log("取餐号跨日","奶茶未取餐 "+pending.length+" 单转异常清单，取餐号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=c.queueStart||1;
 }
 if(S.milkQueueDay!==td){S.milkQueueDay=td;save()}
 mtSyncQueue()}
function mtSyncQueue(){
 (S.queue||[]).forEach(function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=mtLabel(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function mtPending(){mtSyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})}
function mtStateText(s){return {making:"制作中",ready:"已出餐·可叫号",
 called:"已叫号",passed:"过号",done:"已取餐",void:"已退单"}[s]||s}

/* ---------- 规格选配（一屏：杯型/温度/糖度必选 + 加料多选） ---------- */
function mtGroups(){
 var mc=(typeof modeCfg==="function")?modeCfg():{teaLarge:3};
 return [
  {key:"cup",name:"杯型",required:true,multi:false,options:[
   {name:"中杯",delta:0},{name:"大杯",delta:mc.teaLarge||3},
   {name:"超大杯",delta:(mc.teaLarge||3)*2}]},
  {key:"temp",name:"温度",required:true,multi:false,options:[
   {name:"正常冰",delta:0},{name:"少冰",delta:0},{name:"去冰",delta:0},
   {name:"温热",delta:0},{name:"热饮",delta:0}]},
  {key:"sugar",name:"糖度",required:true,multi:false,options:[
   {name:"全糖",delta:0},{name:"七分糖",delta:0},{name:"五分糖",delta:0},
   {name:"三分糖",delta:0},{name:"无糖",delta:0}]},
  {key:"addons",name:"加料",required:false,multi:true,
   options:mtCfg().addons.map(function(a){
    return{name:"加"+a.name,raw:a.name,delta:+a.delta||0,soldout:!!a.soldout}})}
 ]}
var _mtSpec=null;
function mtSpecOpen(dishId,editKey){
 var d=dishById(dishId);if(!d)return;
 var line=editKey?(S.fastCart||[]).filter(function(i){return i.key===editKey})[0]:null;
 var def=mtCfg().defaults||{};
 _mtSpec={dishId:dishId,editKey:editKey||"",qty:line?line.qty:1,
  sel:{cup:line&&line.milkSpec?line.milkSpec.cup:(def.cup||""),
       temp:line&&line.milkSpec?line.milkSpec.temp:(def.temp||""),
       sugar:line&&line.milkSpec?line.milkSpec.sugar:(def.sugar||""),
       addons:line&&line.milkSpec?(line.milkSpec.addons||[]).slice():[]}};
 mtSpecRender()}
function mtSpecCalc(){
 var d=dishById(_mtSpec.dishId),groups=mtGroups(),delta=0,missing=[],summary=[];
 groups.forEach(function(g){
  var sel=g.multi?(_mtSpec.sel[g.key]||[]):(_mtSpec.sel[g.key]?[_mtSpec.sel[g.key]]:[]);
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(n){
   var o=g.options.filter(function(x){return x.name===n})[0];
   if(o){delta+=+o.delta||0;summary.push(o.name)}})});
 return{d:d,groups:groups,delta:mtR2(delta),missing:missing,summary:summary,
  unit:mtR2(d.price+delta),total:mtR2((d.price+delta)*_mtSpec.qty)}}
function mtSpecRender(){
 if(!_mtSpec)return;
 var c=mtSpecCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +'<div class="muted">'+esc(d.cat||"")+" · "+money(d.price)
  +(d.member!=null&&d.member<d.price?" · 会员价 "+money(d.member):"")+"</div>"
  +(d.soldout?'<div class="mt-missing">这杯已售罄（沽清），不能加入</div>':"");
 c.groups.forEach(function(g){
  h+='<div class="mt-group"><div class="row" style="align-items:center"><b>'
   +g.name+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="mt-opts">'
   +g.options.map(function(o){
    var on=g.multi?(_mtSpec.sel[g.key]||[]).indexOf(o.name)>=0
                   :_mtSpec.sel[g.key]===o.name;
    return '<button class="mt-opt'+(on?" on":"")+'" data-mt-act="spec-opt"'
     +' data-g="'+g.key+'" data-n="'+esc(o.name)+'"'
     +(o.soldout?" disabled":"")+'>'
     +'<span>'+esc(o.name)+'</span>'
     +'<span class="mt-opt-delta">'+(o.soldout?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):"含"))+'</span></button>'}).join("")
   +'</div></div>'});
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>杯数</span><button class="btn big" data-mt-act="spec-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+_mtSpec.qty+'</b>'
  +'<button class="btn big" data-mt-act="spec-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="mt-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><span class="grow"></span>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-mt-act="spec-add"'
  +((c.missing.length||d.soldout)?" disabled":"")+'>'
  +(_mtSpec.editKey?"保存规格":"加入订单")+" "+money(c.total)+'</button></div>';
 showModal(h,true)}
function mtSpecNote(){var s=_mtSpec.sel;
 return [s.cup,s.temp,s.sugar].concat(s.addons||[]).filter(Boolean).join(" ")}
function mtSpecAdd(){
 var c=mtSpecCalc();
 if(c.d.soldout){toast(c.d.name+" 已售罄");return}
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var groups=mtGroups();
 var cupDelta=0,addonDelta=0;
 groups.forEach(function(g){
  var sel=g.multi?(_mtSpec.sel[g.key]||[]):[_mtSpec.sel[g.key]];
  sel.forEach(function(n){var o=g.options.filter(function(x){return x.name===n})[0];
   if(!o)return;
   if(g.key==="cup")cupDelta+=+o.delta||0;
   if(g.key==="addons")addonDelta+=+o.delta||0})});
 var spec={cup:_mtSpec.sel.cup,temp:_mtSpec.sel.temp,sugar:_mtSpec.sel.sugar,
  addons:(_mtSpec.sel.addons||[]).slice()};
 var note=mtSpecNote();
 if(_mtSpec.editKey){
  var line=(S.fastCart||[]).filter(function(i){return i.key===_mtSpec.editKey})[0];
  if(line){line.price=c.unit;line.qty=_mtSpec.qty;line.note=note;
   line.milkSpec=spec;line._cupInPrice=cupDelta;line._addonInPrice=addonDelta;
   line.basePrice=c.d.price}
  _mtSpec=null;save();closeModal();render();toast("规格已改："+note);
  return}
 /* 每杯独立一行：同单多杯不同规格互不合并 */
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"奶茶规格",
  qty:_mtSpec.qty,note:note,status:"new",weight:0,milkSpec:spec,
  _cupInPrice:cupDelta,_addonInPrice:addonDelta});
 _mtSpec=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))}

/* ---------- 种子分类一键套用（只补缺失，不覆盖商家数据） ---------- */
var MT_SEED=[
 ["经典奶茶",[["珍珠奶茶",8],["椰果奶茶",8],["红豆奶茶",9],["布丁奶茶",9],["黑糖珍珠奶茶",12]]],
 ["鲜果茶",[["柠檬水",6],["百香果茶",10],["杨枝甘露",14],["草莓果茶",12],["青提果茶",12]]],
 ["纯茶",[["四季春茶",7],["茉莉绿茶",7],["红茶",6]]],
 ["奶盖茶",[["芝士奶盖红茶",13],["芝士奶盖绿茶",13]]],
 ["冰淇淋",[["冰淇淋",3],["圣代",6]]],
 ["小吃",[["爆米花",6],["薯条",8]]]];
function mtSeedPlan(){
 var newCats=[],newDishes=[];
 MT_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="mt-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}}
function mtSeedOpen(){
 var p=mtSeedPlan();
 showModal("<h2>一键套用奶茶分类</h2>"
  +'<div class="card"><div>分类：'+MT_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、饮品 <b>'
  +p.newDishes.length+'</b> 杯（示例价，会员价=原价-1，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、饮品、价格一律不覆盖、不删除；'
  +'套用后点单页只显示奶茶分类，其他业态菜品数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-mt-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)}
function mtSeedApply(){
 var p=mtSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,d.price-1),cost:Math.round(d.price*0.3*10)/10,
   soldout:false,stock:99})});
 S.milkSeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("奶茶分类已套用：新增分类 "+p.newCats.length+"、饮品 "+p.newDishes.length)}

/* ---------- 会员条 ---------- */
function mtMember(){return S.milkMemberId?memberById(S.milkMemberId):null}
function mtMemBarHtml(){
 var m=mtMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="mt-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-mt-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="mt-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="mtMemInput(this.value)">'
  +'</div><div id="mtMemRes"></div></div>'}
window.mtMemInput=function(v){
 var box=document.getElementById("mtMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-mt-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

/* ---------- 点单屏装饰（左分类/中饮品/右订单沿用原三栏） ---------- */
function mtDecorate(){
 document.body.classList.toggle("mt-on",mtOn());
 if(!mtOn())return;
 mtIsolate();
 if(typeof view==="undefined"||view!=="fast")return;
 mtEnsureDay();
 /* 打包 → 外带 */
 document.querySelectorAll('[data-act="fast-type"]').forEach(function(b){
  if(b.getAttribute("data-t")==="打包"){
   b.setAttribute("data-t","外带");b.textContent="外带"}
  b.classList.toggle("pri",b.getAttribute("data-t")===mtType())});
 /* 分类隔离：咖啡分类永不混入；套用种子后他业态分类隐藏 */
 var catReset=false;
 document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&mtCatHidden(c)){mtHideEl(b);
   if(b.classList.contains("on"))catReset=true}});
 document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(d&&mtCatHidden(d.cat))mtHideEl(b)});
 if(catReset&&typeof fastCat!=="undefined"){fastCat="";render();return}
 var card=document.querySelector("#view .card.cart");
 if(!card||card.querySelector(".mt-mem"))return;
 /* 原购物车备注式规格面板隐藏：规格以选配弹层为准，避免双重计价 */
 card.querySelectorAll('[data-mact="tea-note"]').forEach(function(chip){
  var el=chip;
  while(el&&el.parentElement&&el.parentElement!==card)el=el.parentElement;
  if(el)mtHideEl(el)});
 var h3=card.querySelector("h3");
 var mem=document.createElement("div");mem.innerHTML=mtMemBarHtml();
 var memEl=mem.firstChild;
 if(h3&&h3.nextSibling)card.insertBefore(memEl,h3.nextSibling);
 else card.appendChild(memEl);
 /* 订单行：规格展示 + 改规格 + 会员价 */
 var rows=card.querySelectorAll(".cart-item"),m=mtMember();
 rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.milkSpec){
   nm.querySelectorAll(".muted").forEach(function(md){
    if(it.note&&md.textContent===it.note)md.style.display="none"});
   var sp=document.createElement("div");sp.className="mt-spec-line";
   sp.textContent=it.note||"";
   nm.appendChild(sp);
   var eb=document.createElement("button");
   eb.className="btn mt-edit-spec";eb.textContent="改规格";
   eb.setAttribute("data-mt-act","spec-edit");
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
 var pack=mtPackFee(S.fastCart||[]);
 if(mtType()!=="堂食"&&(S.fastCart||[]).length){
  var wrap=document.createElement("div");
  wrap.innerHTML='<div class="row mt-packrow"><span>'+mtType()+'打包费</span>'
   +'<span class="grow"></span><span class="money">'+money(pack)+'</span></div>'
   +(pack>0?'<div class="row"><span>应收预估（含打包费）</span><span class="grow"></span>'
     +'<b class="money">'+money(mtR2(orderTotal(S.fastCart||[])+pack))+'</b></div>':"");
  while(wrap.firstChild){
   if(totalRow)card.insertBefore(wrap.firstChild,totalRow);
   else card.appendChild(wrap.firstChild)}}
 /* 底部：取餐屏 / 退单直达 / 奶茶规则（含种子套用、加料沽清） */
 var foot=document.createElement("div");foot.className="mt-foot";
 var c=mtCfg();
 foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-mt-act="screen-open">取餐屏</button>'
  +'<button class="btn big" data-mt-act="void-open">退单 · 输取餐号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">奶茶规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px">'
  +'<label>打包费 <select id="mt-pack-mode">'
  +[["perCupDish","外带按饮品打包费"],["perOrder","外带每单 "+money(c.packFeePerOrder)],
    ["perCup","外带每杯 "+money(c.packFeePerCup)],["none","免收"]].map(function(o){
    return '<option value="'+o[0]+'"'+(c.packMode===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")
  +'</select></label>'
  +'<button class="btn" data-mt-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-mt-act="seed-open">一键套用奶茶分类</button></div>'
  +'<div style="margin-top:10px"><b>加料沽清</b>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:6px">'
  +c.addons.map(function(a,i){
    return '<button class="btn'+(a.soldout?" danger":"")+'" data-mt-act="addon-sold" data-i="'+i+'">'
     +esc(a.name)+" ＋"+money(a.delta)+(a.soldout?" · 已售罄":"")+'</button>'}).join("")
  +'</div></div>'
  +'<div class="muted" style="margin-top:6px">取餐号每日重置 · 外带号带「外」 · KDS未接通，出餐状态在叫号面板维护</div>'
  +'</details>';
 card.appendChild(foot)}

/* ---------- 出餐状态面板（叫号抽屉内） ---------- */
function mtQueuePanelHtml(){
 if(!mtOn())return"";
 mtEnsureDay();
 var list=mtPending().slice().sort(function(a,b){return a.num-b.num});
 var c=mtCfg(),now=Date.now();
 var h='<div class="mt-queue"><div class="row" style="align-items:center">'
  +'<b style="font-size:17px">出餐状态</b>'
  +'<span class="badge b-busy">KDS未接通 · 收银端维护</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-mt-act="screen-open">取餐屏</button></div>'
  +'<div class="row" style="margin-top:8px"><input id="mt-q-search" class="grow"'
  +' inputmode="numeric" placeholder="按取餐号查找">'
  +'<button class="btn" data-mt-act="queue-search">查找</button></div>';
 if(!list.length)h+='<div class="muted" style="padding:10px 0">暂无待取餐订单</div>';
 h+=list.map(function(q){
  var over=q.createdAt&&(now-q.createdAt)>c.timeoutMin*60000&&q.state!=="done";
  var mins=q.createdAt?Math.floor((now-q.createdAt)/60000):0;
  var btns="";
  if(q.state==="making")
   btns='<button class="btn pri" data-mt-act="queue-ready" data-num="'+q.num+'">出餐完成</button>';
  if(q.state==="ready")
   btns='<button class="btn pri" data-act="call-num" data-num="'+q.num+'">叫号</button>'
    +'<button class="btn" data-mt-act="queue-done" data-num="'+q.num+'">已取餐</button>';
  if(q.state==="called")
   btns='<button class="btn teal" data-act="recall" data-num="'+q.num+'">重叫</button>'
    +'<button class="btn" data-act="pass-num" data-num="'+q.num+'">过号</button>'
    +'<button class="btn pri" data-mt-act="queue-done" data-num="'+q.num+'">已取餐</button>';
  if(q.state==="passed")
   btns='<button class="btn pri" data-act="call-num" data-num="'+q.num+'">重叫</button>'
    +'<button class="btn" data-mt-act="queue-done" data-num="'+q.num+'">已取餐</button>';
  return '<div class="mt-qrow'+(over?" mt-over":"")+'" id="mt-q-'+q.num+'">'
   +'<b class="mt-qnum">'+esc(q.numLabel||q.num)+' 号</b>'
   +'<span class="badge '+(q.orderType&&q.orderType!=="堂食"?"b-busy":"b-free")+'">'
   +esc(q.orderType||"堂食")+'</span>'
   +'<span class="badge '+(q.state==="ready"?"b-free":q.state==="called"?"b-res":"b-busy")+'">'
   +mtStateText(q.state)+'</span>'
   +'<span class="muted">'+esc(q.time||"")+(mins?" · "+mins+"分钟":"")
   +(over?" · 超时":"")+'</span>'
   +'<span class="grow"></span>'+btns
   +(q.items?'<div class="muted" style="width:100%">'+esc(q.items)+'</div>':"")
   +'</div>'}).join("");
 return h+'</div>'}

/* ---------- 顾客取餐屏（双栏大屏） ---------- */
var _mtScreenTimer=null;
function mtScreenHtml(){
 mtSyncQueue();
 var making=mtPending().filter(function(q){return q.state==="making"});
 var ready=mtPending().filter(function(q){
  return q.state==="ready"||q.state==="called"||q.state==="passed"});
 function chip(q,flash){
  return '<div class="mt-screen-num'+(flash?" mt-flash":"")+'">'
   +esc(q.numLabel||q.num)
   +(q.orderType&&q.orderType!=="堂食"
     ?'<span class="mt-screen-type">'+esc(q.orderType)+'</span>':"")
   +'</div>'}
 return '<div class="mt-screen-head"><b>'+esc((S.store&&S.store.name)||"")+'</b>'
  +'<span class="grow"></span><span id="mtClock">'+nowT()+'</span>'
  +'<button class="btn" data-mt-act="screen-close">关闭</button></div>'
  +'<div class="mt-screen-cols">'
  +'<section><h2>制作中</h2><div class="mt-screen-grid">'
  +(making.length?making.map(function(q){return chip(q,false)}).join("")
    :'<div class="mt-screen-empty">—</div>')
  +'</div></section>'
  +'<section class="mt-screen-ready"><h2>请取餐</h2><div class="mt-screen-grid">'
  +(ready.length?ready.map(function(q){return chip(q,q.state==="called")}).join("")
    :'<div class="mt-screen-empty">—</div>')
  +'</div></section></div>'
  +'<div class="mt-screen-foot">KDS未接通 · 出餐状态由收银端维护</div>'}
function mtScreenOpen(){
 mtScreenClose();
 var el=document.createElement("div");
 el.id="mtScreen";el.className="mt-screen";
 el.innerHTML=mtScreenHtml();
 document.body.appendChild(el);
 _mtScreenTimer=setInterval(function(){
  var s=document.getElementById("mtScreen");
  if(!s){mtScreenClose();return}
  s.innerHTML=mtScreenHtml()},2000)}
function mtScreenClose(){
 if(_mtScreenTimer){clearInterval(_mtScreenTimer);_mtScreenTimer=null}
 var s=document.getElementById("mtScreen");if(s)s.remove()}

/* ---------- 退单取餐号直达 ---------- */
function mtVoidOpen(){
 showModal("<h2>退单 · 输取餐号</h2>"
  +'<div class="row"><input id="mt-void-num" class="grow" inputmode="numeric"'
  +' placeholder="取餐号（如 3 或 外3）" style="height:56px;font-size:22px">'
  +'<button class="btn pri big" data-mt-act="void-search">查找</button></div>'
  +'<div id="mtVoidRes" style="margin-top:12px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("mt-void-num");if(inp)inp.focus()}
function mtVoidSearch(){
 var raw=(document.getElementById("mt-void-num")||{}).value||"";
 var num=parseInt(String(raw).replace(/[^0-9]/g,""),10);
 var box=document.getElementById("mtVoidRes");if(!box)return;
 mtSyncQueue();
 var q=(S.queue||[]).filter(function(x){return x.num===num})[0];
 var bill=q&&q.billId?(S.bills||[]).filter(function(b){return b.id===q.billId})[0]:null;
 if(!bill)bill=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&b.queueNum===num&&billBizDate(b)===today()})[0];
 if(!bill){box.innerHTML='<div class="muted">今天没有取餐号 '
  +esc(raw||"")+' 的订单，核对号码再查</div>';return}
 var state=q?q.state:(bill.voided?"void":"done");
 var served=["ready","called","passed","done"].indexOf(state)>=0;
 var needBoss=served&&!isBossRole();
 box.innerHTML='<div class="card"><div class="row" style="align-items:center">'
  +'<b style="font-size:22px">'+esc(bill.queueLabel||mtLabel(bill.queueNum,bill.orderType))
  +' 号</b><span class="badge b-free">'+esc(bill.orderType||"堂食")+'</span>'
  +'<span class="badge b-busy">'+mtStateText(state)+'</span>'
  +'<span class="grow"></span><b class="money">'+money(bill.paid)+'</b></div>'
  +'<div class="muted" style="margin:6px 0">'+esc(bill.id)+' · '+esc(bill.time||"")
  +' · '+esc(bill.method||"")+(bill.voided?" · 已退单":"")+'</div>'
  +(bill.items||[]).filter(function(i){return i.status!=="returned"})
   .map(function(i){return '<div class="row"><span class="grow">'+esc(i.name)
    +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
    +'</span><span>x'+i.qty+'</span><span class="money" style="width:80px;text-align:right">'
    +money(i.price*i.qty)+'</span></div>'}).join("")
  +(bill.voided?'<div class="mt-missing">这单已经退单，不能重复退</div>'
    :needBoss?'<div class="mt-missing">已出餐/已取餐的单退单要店长权限，请店长登录后退</div>'
    :'<label class="f" style="margin-top:10px"><span>退单原因</span>'
     +'<select id="mt-void-reason">'
     +["做错","客人不要","质量","其他"].map(function(r){
       return "<option>"+r+"</option>"}).join("")+'</select></label>'
     +'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-mt-act="void-go" data-id="'+bill.id+'">去退单（整单/勾选）</button></div>')
  +'</div>'}

/* ---------- 交班奶茶汇总 ---------- */
function mtSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var by={"堂食":{n:0,amt:0},"外带":{n:0,amt:0},"自取":{n:0,amt:0}};
 var cups=0,addonAmt=0;
 bills.forEach(function(b){
  var t=by[b.orderType]?b.orderType:"堂食";
  by[t].n++;by[t].amt=mtR2(by[t].amt+(b.paid||0));
  cups+=b.milkCups||mtCups(b.items||[]);
  addonAmt=mtR2(addonAmt+(b.milkAddonAmt||0))});
 var pend=mtPending();
 return{by:by,orders:bills.length,cups:cups,addonAmt:addonAmt,
  unpicked:pend.length,
  making:pend.filter(function(q){return q.state==="making"}).length,
  holds:(S.holds||[]).length}}
function mtSummaryHtml(){
 var s=mtSummary();
 return '<div class="card mt-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">奶茶交班检查</h3>'
  +["堂食","外带","自取"].map(function(t){
   return '<div class="cc-row"><span>'+t+' '+s.by[t].n+' 单</span><b>'
    +money(s.by[t].amt)+'</b></div>'}).join("")
  +'<div class="cc-row"><span>今日出杯 '+s.cups+' 杯 · 加料金额</span><b>'
  +money(s.addonAmt)+'</b></div>'
  +'<div class="cc-row"><span>未取餐 '+s.unpicked+' 单（制作中 '+s.making
  +' 单）· 挂单 '+s.holds+' 单</span><b>'
  +(s.unpicked?'<span style="color:#b42318">交班前确认</span>':"无")+'</b></div></div>'}

/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!mtOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 /* 点饮品 → 一屏选配（称重/套餐走原流程） */
 if(act==="add-fast"){
  var d=dishById(actEl.getAttribute("data-id"));
  if(d&&!d.weighed&&!d.combo){
   e.stopPropagation();e.preventDefault();
   if(d.soldout){toast(d.name+" 已售罄");return}
   mtSpecOpen(d.id,"");return}}
 /* 购物车点饮品名 → 改规格（原口味面板会双重计价，奶茶不用） */
 if(act==="cart-toggle"){
  var line=(S.fastCart||[]).filter(function(i){
   return i.key===actEl.getAttribute("data-k")})[0];
  if(line&&line.milkSpec){
   e.stopPropagation();e.preventDefault();
   mtSpecOpen(line.dishId,line.key);return}}
 if(act==="done-num"){
  e.stopPropagation();e.preventDefault();
  var dn=parseInt(actEl.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===dn){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(dn+" 号已取餐");return}
 if(act==="call-num"||act==="pass-num"||act==="recall"){
  var cn=parseInt(actEl.getAttribute("data-num"),10);
  setTimeout(function(){
   (S.queue||[]).forEach(function(q){
    if(q.num!==cn)return;
    if(act==="call-num"||act==="recall"){
     if(q.state!=="done"){q.state="called";q.calledAtTs=Date.now()}}
    if(act==="pass-num")q.state="passed"});
   save();
   var scr=document.getElementById("mtScreen");
   if(scr)scr.innerHTML=mtScreenHtml()},0)}
 if(act==="fast-hold"){
  var snap={type:mtType(),memberId:S.milkMemberId||"",
   note:S.fastNote||"",holds:(S.holds||[]).map(function(h){return h.id})};
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.orderType=snap.type;nh.memberId=snap.memberId;
    nh.fastNote=snap.note;S.milkMemberId="";save()}},0)}
 if(act==="hold-resume"){
  var hid=actEl.getAttribute("data-id");
  var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
  if(hd&&hd.fast)setTimeout(function(){
   if(hd.orderType)S.fastOrderType=hd.orderType;
   if(hd.memberId)S.milkMemberId=hd.memberId;
   if(hd.fastNote!=null)S.fastNote=hd.fastNote;
   save();render()},0)}
 var el=e.target.closest?e.target.closest("[data-mt-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-mt-act");
 e.stopPropagation();e.preventDefault();
 if(a==="spec-opt"){
  var gk=el.getAttribute("data-g"),n=el.getAttribute("data-n");
  var g=mtGroups().filter(function(x){return x.key===gk})[0];
  if(g.multi){var arr=_mtSpec.sel[gk]||[],ix=arr.indexOf(n);
   if(ix>=0)arr.splice(ix,1);else arr.push(n);
   _mtSpec.sel[gk]=arr}
  else _mtSpec.sel[gk]=(_mtSpec.sel[gk]===n)?"":n; /* 再点取消→必选未选禁用加入 */
  mtSpecRender()}
 else if(a==="spec-qty"){
  _mtSpec.qty=Math.max(1,Math.min(99,_mtSpec.qty+(+el.getAttribute("data-d"))));
  mtSpecRender()}
 else if(a==="spec-add")mtSpecAdd();
 else if(a==="spec-edit"){
  var l2=(S.fastCart||[]).filter(function(i){
   return i.key===el.getAttribute("data-k")})[0];
  if(l2)mtSpecOpen(l2.dishId,l2.key)}
 else if(a==="seed-open")mtSeedOpen();
 else if(a==="seed-apply")mtSeedApply();
 else if(a==="addon-sold"){
  var ad=mtCfg().addons[+el.getAttribute("data-i")];
  if(ad){ad.soldout=!ad.soldout;save();render();
   toast(ad.name+(ad.soldout?" 已沽清，选配里禁用":" 已恢复"))}}
 else if(a==="mem-pick"){S.milkMemberId=el.getAttribute("data-id");
  save();render();
  var m=mtMember();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.milkMemberId="";save();render()}
 else if(a==="screen-open")mtScreenOpen();
 else if(a==="screen-close")mtScreenClose();
 else if(a==="void-open")mtVoidOpen();
 else if(a==="void-search")mtVoidSearch();
 else if(a==="void-go"){
  var reason=(document.getElementById("mt-void-reason")||{}).value||"";
  S._mtVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(b){
   return b.id===el.getAttribute("data-id")})[0];
  if(bill)billVoidModal(bill)}
 else if(a==="queue-ready"){
  var rn=parseInt(el.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===rn&&q.state==="making"){
    q.state="ready";q.readyAt=Date.now()}});
  save();render();toast(rn+" 号已出餐，可叫号")}
 else if(a==="queue-done"){
  var qn2=parseInt(el.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===qn2){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(qn2+" 号已取餐")}
 else if(a==="queue-search"){
  var qv=parseInt(String((document.getElementById("mt-q-search")||{}).value||"")
   .replace(/[^0-9]/g,""),10);
  var row=document.getElementById("mt-q-"+qv);
  if(row){row.scrollIntoView({behavior:"smooth",block:"center"});
   row.classList.add("mt-highlight");
   setTimeout(function(){row.classList.remove("mt-highlight")},2000)}
  else toast("待取餐里没有 "+qv+" 号")}
 else if(a==="cfg-save"){
  var c=mtCfg();
  c.packMode=(document.getElementById("mt-pack-mode")||{}).value||"perCupDish";
  save();render();toast("奶茶规则已保存")}
},true);
/* 原备注面板的茶饮 chip 在奶茶下禁用（防双重计价），规格走改规格 */
document.addEventListener("click",function(e){
 if(!mtOn())return;
 var chip=e.target.closest?e.target.closest('[data-mact="tea-note"]'):null;
 if(chip&&chip.closest("#modalBox")){
  e.stopPropagation();e.preventDefault();
  toast("奶茶规格在订单行点「改规格」调整")}
},true);

/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{mtDecorate()}catch(e){console.error("mtDecorate",e)}return r};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(mtOn()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   var type=mtType();co.mtOrderType=type;
   if(S.milkMemberId&&memberById(S.milkMemberId)&&!co.memberId){
    co.memberId=S.milkMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   var fee=mtPackFee(order);
   var pk=document.getElementById("co-pack");
   if(pk){pk.value=fee;co._packAuto=fee;
    var lab=pk.closest("label");
    if(lab&&!lab.querySelector(".mt-pack-hint")){
     var hint=document.createElement("span");
     hint.className="muted mt-pack-hint";
     hint.textContent=type==="堂食"?"堂食不收打包费":type+"打包费";
     lab.appendChild(hint)}}
   ["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(type)<0)
    head.textContent=head.textContent+" · "+type;
   var noteEl=document.getElementById("co-note");
   if(noteEl)noteEl.value=type+(S.fastNote?" · "+S.fastNote:"");
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("mt checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isMt=mtOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var type=isMt?mtType():"",before=isMt?(S.bills||[]).length:0;
 var beforeId=isMt&&S.bills[0]?S.bills[0].id:"";
 if(isMt)mtEnsureDay();
 var r=_finish.apply(this,arguments);
 try{
  if(isMt&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0];
   bill.orderType=type;
   bill.queueLabel=mtLabel(bill.queueNum,type);
   bill.milkCups=mtCups(bill.items||[]);
   bill.milkAddonAmt=mtR2((bill.items||[]).reduce(function(s,i){
    return s+(i.status!=="returned"?(i._addonInPrice||0)*i.qty:0)},0));
   var q=(S.queue||[]).filter(function(x){return x.billId===bill.id})[0];
   if(q){q.orderType=type;q.numLabel=bill.queueLabel;
    q.state="making";q.createdAt=Date.now();q.bizDate=today();
    q.itemsDetail=(bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,note:i.note||""}})}
   S.milkMemberId="";
   save();render();
   showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · '+esc(type)+'</div>'
    +'<div style="font-size:84px;font-weight:800;line-height:1.2">'
    +esc(bill.queueLabel)+' 号</div>'
    +'<div style="font-size:18px">实收 '+money(bill.paid)+' · '+esc(bill.method||"")
    +(bill.change>0?' · 找零 '+money(bill.change):"")+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
   setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功")>=0
     &&mb.textContent.indexOf(bill.queueLabel+" 号")>=0)closeModal()},3000);
  }
 }catch(e){console.error("mt finish",e)}
 return r};

var _fastCallHtml=window.fastCallHtml;
window.fastCallHtml=function(){
 var h=_fastCallHtml.apply(this,arguments);
 try{if(mtOn())h+=mtQueuePanelHtml()}catch(e){console.error("mt call",e)}
 return h};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(mtOn()){
  var s=mtSummary(),u=unsettledList();
  if(s.unpicked>0||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取餐 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>。</p>'
    +mtSummaryHtml()
    +'<p>'+(isDaily
      ?"日结后取餐号重置；未取餐单会转异常清单。先处理未取餐和挂单，再日结。"
      :"未取餐和挂单可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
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
  if(mtOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",mtSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",mtSummaryHtml())}}
 }catch(e){console.error("mt handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(mtOn()){
   var s=mtSummary();
   txt+="\n奶茶堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n奶茶外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n奶茶自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n出杯 "+s.cups+"杯 加料金额 "+money(s.addonAmt)
    +"\n未取餐 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&b.orderType&&b.queueNum){
   var label=b.queueLabel||mtLabel(b.queueNum,b.orderType);
   txt=txt.replace("取餐号："+b.queueNum+" 号",
    "取餐号："+label+" 号（"+b.orderType+"）")}
 }catch(e){}
 return txt};

var _applyVoid=window.applyBillVoid;
window.applyBillVoid=function(b,sel,after){
 var r=_applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&b.voided&&b.queueNum){
    if(S._mtVoidReason){b.voidReason=S._mtVoidReason;S._mtVoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("mtScreen");
    if(scr)scr.innerHTML=mtScreenHtml()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
"body.mt-on [data-act=go][data-v=biz],body.mt-on [data-act=go][data-v=reserve],"
+"body.mt-on [data-act=go][data-v=call],body.mt-on [data-act=go][data-v=bakery]"
+"{display:none!important}"
+"@media(min-width:1101px){body.mt-on #view .order-main{display:grid;grid-template-columns:152px minmax(0,1fr);column-gap:16px;align-items:start}"
+"body.mt-on #view .order-main>.cats{grid-column:1;grid-row:1/span 4;flex-direction:column;flex-wrap:nowrap;position:sticky;top:0}"
+"body.mt-on #view .order-main>.cats button{width:100%;min-height:52px;font-size:16px;text-align:left}"
+"body.mt-on #view .order-main>.row,body.mt-on #view .order-main>.dishes{grid-column:2}}"
+".mt-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".mt-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".mt-mem input{min-height:44px;font-size:16px}"
+".mt-spec-line{color:#6b5a34;font-size:14px;margin-top:2px}"
+".mt-edit-spec{margin-top:6px;min-height:40px}"
+".mt-packrow{margin-top:8px}"
+".mt-group{margin:14px 0}"
+".mt-opts{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}"
+".mt-opt{min-height:56px;min-width:128px;padding:10px 14px;border-radius:12px;border:2px solid #d8c491;background:#fffdf6;font-size:17px;font-weight:700;display:flex;justify-content:space-between;gap:12px;align-items:center;cursor:pointer}"
+".mt-opt.on{background:#2b2416;color:#e8c877;border-color:#c9a45c}"
+".mt-opt:disabled{opacity:.45;cursor:not-allowed}"
+".mt-opt-delta{font-size:14px;font-weight:750}"
+".mt-missing{color:#b42318;font-weight:700;margin-top:10px}"
+".mt-queue{margin-top:14px;border:1.5px solid #c9a86a;border-radius:14px;padding:14px;background:#fffdf6}"
+".mt-qrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 6px;border-bottom:1px solid #eee3cd}"
+".mt-qrow .btn{min-height:48px}"
+".mt-qnum{font-size:22px}"
+".mt-over{background:#fee4e2;border-radius:10px}"
+".mt-highlight{outline:3px solid #c9a45c;border-radius:10px}"
+".mt-screen{position:fixed;inset:0;z-index:2000;background:#141519;color:#f5efe6;display:flex;flex-direction:column;padding:22px 28px}"
+".mt-screen-head{display:flex;align-items:center;gap:16px;font-size:26px;font-weight:800}"
+".mt-screen-head .grow{flex:1}"
+".mt-screen-cols{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:18px;min-height:0}"
+".mt-screen-cols section{border:2px solid #c9a45c;border-radius:18px;padding:18px;overflow-y:auto}"
+".mt-screen-cols h2{margin:0 0 16px;font-size:36px;color:#e8c877;text-align:center}"
+".mt-screen-ready{background:#1d1a12}"
+".mt-screen-grid{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}"
+".mt-screen-num{font-size:64px;font-weight:800;line-height:1.1;padding:14px 26px;border:2px solid #c9a45c;border-radius:16px;background:#2b2416;color:#f5efe6}"
+".mt-screen-type{font-size:24px;color:#e8c877;margin-left:10px}"
+".mt-screen-empty{font-size:48px;color:#8a7a52}"
+".mt-screen-foot{text-align:center;color:#a5936b;margin-top:14px;font-size:15px}"
+"@keyframes mtflash{0%,100%{background:#2b2416;color:#f5efe6}50%{background:#c9a45c;color:#141519}}"
+".mt-flash{animation:mtflash 1s infinite}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.MT={cfg:mtCfg,type:mtType,packFee:mtPackFee,pending:mtPending,
 summary:mtSummary,ensureDay:mtEnsureDay,screenOpen:mtScreenOpen,
 voidOpen:mtVoidOpen,specOpen:mtSpecOpen,seedPlan:mtSeedPlan,
 seedApply:mtSeedApply,catHidden:mtCatHidden};
try{mtDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("mt-on",mtOn());
  if(mtOn()&&typeof view!=="undefined"&&view==="store")mtIsolate();
 }catch(e){}
},1000);
}
var _mtTries=0,_mtIv=setInterval(function(){
 _mtTries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.checkoutModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_mtIv);
  try{mtBoot()}catch(e){console.error("mt boot",e)}}
 else if(_mtTries>200)clearInterval(_mtIv);
},100);
})();
