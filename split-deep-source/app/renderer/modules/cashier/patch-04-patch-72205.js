/* 点食成金补丁层 patch-04-patch-72205.js（原 index.html 72205 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 快餐第2-5批补丁层 FC2（2026-12-20 通宵副本）
   规格：快餐业态规格.md §2/§6 第2-5批
   原则：只包装（wrap）原函数、只在快餐业态生效；中餐/奶茶/咖啡/零售零改动。
   学头部快餐布局流程，不抄 logo/素材/文案。
   未接通如实标：KDS 硬件未接通（出餐状态由收银端维护）、真支付走现有结账通道。
   ============================================================ */
(function(){
"use strict";
if(window.__fc2)return;window.__fc2=1;
/* 主脚本是 text/plain 块、IDB 预载后异步执行：等主脚本就绪再包装，避免抢跑被覆盖 */
function fc2Boot(){

/* ---------- 基础 ---------- */
function fc2On(){try{return typeof isFastFoodMode==="function"&&isFastFoodMode()}catch(e){return false}}
function fc2Cfg(){
 if(!S.fastCfg||typeof S.fastCfg!=="object")S.fastCfg={};
 var c=S.fastCfg;
 if(!c.packMode)c.packMode="perItem";       /* perItem按菜packFee / perOrder每单 / none免收 */
 if(c.packFeePerOrder==null)c.packFeePerOrder=1;
 if(c.queueStart==null)c.queueStart=1;
 if(c.timeoutMin==null)c.timeoutMin=15;
 if(c.addOnOn==null)c.addOnOn=true;
 if(c.checkoutAddOn==null)c.checkoutAddOn=true;
 if(c.stationPrint==null)c.stationPrint=false;
 return c}
function fc2Type(){
 var t=S.fastOrderType||"堂食";
 if(t==="打包")t="外带";
 if(["堂食","外带","自取"].indexOf(t)<0)t="堂食";
 return t}
function fc2StationOf(d){
 if(!d)return"厨房";
 if(d.station)return d.station;
 var m={"炸鸡小食":"炸区","加购小食":"炸区","主食":"主食区","披萨意面":"主食区",
  "人气套餐":"主食区","儿童餐":"主食区","饮料":"饮料区","甜品":"饮料区"};
 return m[d.cat]||"厨房"}
function fc2Label(num,type){
 return ((type==="外带"||type==="自取")?"外":"")+num}
function fc2R2(n){return Math.round((+n||0)*100)/100}

/* 取餐号每日重置（营业日 today() 跟随 bizDayCutoff）；跨日未取餐转异常清单不静默丢 */
function fc2EnsureDay(){
 if(!fc2On())return;
 var c=fc2Cfg(),td=today();
 if(S.fastOrderType==="打包")S.fastOrderType="外带";
 if(S.fastQueueDay&&S.fastQueueDay!==td){
  var pending=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)>=0});
  if(pending.length){
   if(!Array.isArray(S.fastQueueAnomaly))S.fastQueueAnomaly=[];
   pending.forEach(function(q){S.fastQueueAnomaly.unshift(
    {day:S.fastQueueDay,num:q.num,numLabel:q.numLabel||String(q.num),
     orderType:q.orderType||"",billId:q.billId||"",items:q.items||"",
     state:q.state||q.status,at:Date.now()})});
   S.fastQueueAnomaly=S.fastQueueAnomaly.slice(0,200);
   log("取餐号跨日","未取餐 "+pending.length+" 单转异常清单，取餐号重置")}
  S.queue=(S.queue||[]).filter(function(q){
   return ["waiting","called","passed"].indexOf(q.status)<0});
  S.seq.queue=c.queueStart||1;
 }
 if(S.fastQueueDay!==td){S.fastQueueDay=td;save()}
 fc2SyncQueue()}
function fc2SyncQueue(){
 (S.queue||[]).forEach(function(q){
  if(!q.state)q.state=q.status==="called"?"called":
   q.status==="passed"?"passed":q.status==="done"?"done":"making";
  if(q.status==="called"&&q.state!=="done"&&q.state!=="void")q.state="called";
  if(q.status==="passed"&&q.state!=="done"&&q.state!=="void")q.state="passed";
  if(!q.numLabel)q.numLabel=fc2Label(q.num,q.orderType);
  if(!q.createdAt&&q.time){var p=String(q.time).split(":");
   var d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);q.createdAt=d.getTime()}
 })}
function fc2Pending(){
 fc2SyncQueue();
 return (S.queue||[]).filter(function(q){
  return ["making","ready","called","passed"].indexOf(q.state)>=0})}
function fc2StateText(s){
 return {making:"制作中",ready:"已出餐·可叫号",called:"已叫号",
  passed:"过号",done:"已取餐",void:"已退单"}[s]||s}

/* ---------- 第3批：打包费规则（堂食永不收；外带/自取按规则） ---------- */
function fc2PackFee(order){
 var c=fc2Cfg(),type=fc2Type();
 if(type==="堂食")return 0;
 var items=(order||[]).filter(function(i){
  return i.status!=="returned"&&!isGiftItem(i)});
 if(!items.length||c.packMode==="none")return 0;
 if(c.packMode==="perOrder")return fc2R2(c.packFeePerOrder);
 var s=0;items.forEach(function(i){
  var d=dishById(i.dishId);if(d&&d.packFee>0)s+=d.packFee*i.qty});
 return fc2R2(s)}

/* ---------- 第2批：加购推荐池 ---------- */
var _fc2StripClosed=false,_fc2CoShownCart=null;
function fc2AddOnPool(){
 if(!fc2Cfg().addOnOn)return[];
 var cart=S.fastCart||[];
 if(!cart.length)return[];
 var inCart={};cart.forEach(function(i){inCart[i.dishId]=1});
 var catsIn={};cart.forEach(function(i){
  var d=dishById(i.dishId);if(d)catsIn[d.cat]=1});
 var hasCombo=cart.some(function(i){return i.children&&i.children.length});
 var prio=[];
 if(!catsIn["饮料"])prio.push("饮料");
 if(hasCombo||!catsIn["加购小食"])prio.push("加购小食");
 ["炸鸡小食","甜品","饮料","加购小食"].forEach(function(c){
  if(prio.indexOf(c)<0)prio.push(c)});
 var pool=S.dishes.filter(function(d){
  return !d.soldout&&!d.combo&&!d.weighed&&!inCart[d.id]
   &&prio.indexOf(d.cat)>=0&&d.price>0});
 pool.sort(function(a,b){
  var pa=prio.indexOf(a.cat),pb=prio.indexOf(b.cat);
  return pa!==pb?pa-pb:a.price-b.price});
 return pool.slice(0,6)}
function fc2AddOnStripHtml(where){
 var pool=fc2AddOnPool();
 if(!pool.length)return"";
 return '<div class="fc2-addon" data-where="'+where+'">'
  +'<div class="row" style="align-items:center"><b>加购</b><span class="grow"></span>'
  +(where==="cart"?'<button class="mini" data-fc2-act="addon-close">收起</button>':"")
  +'</div><div class="fc2-addon-row">'
  +pool.map(function(d){
   return '<div class="fc2-addon-card"><div class="fc2-addon-name">'+esc(d.name)+'</div>'
    +'<div class="row" style="align-items:center"><span class="money">'+money(d.price)+'</span>'
    +'<span class="grow"></span>'
    +'<button class="btn pri fc2-plus" data-fc2-act="addon-add" data-id="'+d.id
    +'" data-where="'+where+'" aria-label="加购 '+esc(d.name)+'">＋</button></div></div>'
  }).join("")+'</div></div>'}
function fc2AddOnAdd(dishId,where){
 var d=dishById(dishId);if(!d||d.soldout)return;
 addToOrder(S.fastCart,d,1,"加购",0,null,null);
 var it=S.fastCart.filter(function(i){
  return i.dishId===d.id&&i.note==="加购"&&i.status==="new"})[0];
 if(it)it.addOn=true;
 if(!S.fastAddOnStats)S.fastAddOnStats={added:0,amt:0};
 S.fastAddOnStats.added++;S.fastAddOnStats.amt=fc2R2(S.fastAddOnStats.amt+d.price);
 save();
 if(where==="checkout"&&typeof co!=="undefined"&&co){
  var head=document.getElementById("co-sub-head");
  if(head)head.textContent=money(orderTotal(coItems()));
  var strip=document.querySelector('#modalBox .fc2-addon[data-where="checkout"]');
  if(strip){var html=fc2AddOnStripHtml("checkout");
   if(html)strip.outerHTML=html;else strip.remove()}
  if(typeof coRecalc==="function")coRecalc();
  toast(d.name+" 已加购，合计 "+money(orderTotal(S.fastCart)));
 }else if(where==="combo"){
  fc2ComboRender();toast(d.name+" 已加购");
 }else{render();toast(d.name+" 已加购，合计 "+money(orderTotal(S.fastCart)))}}

/* ---------- 第2批：套餐分步选配 ---------- */
var _fc2Combo=null;
function fc2ComboGroups(d){
 return (Array.isArray(d.comboGroups)?d.comboGroups:[])
  .filter(function(g){return g&&Array.isArray(g.options)&&g.options.length})}
function fc2OptDish(o){return o.dishId?dishById(o.dishId):null}
function fc2OptName(o){var d=fc2OptDish(o);return d?d.name:(o.name||"")}
function fc2OptSold(o){var d=fc2OptDish(o);return !!(d&&d.soldout)}
function fc2ComboOpen(d){
 var groups=fc2ComboGroups(d);
 _fc2Combo={dishId:d.id,qty:1,sel:{}};
 groups.forEach(function(g,gi){
  _fc2Combo.sel[gi]=[];
  g.options.forEach(function(o,oi){
   if(o.def&&!fc2OptSold(o))_fc2Combo.sel[gi].push(oi)});
  if(g.required&&!g.multi&&!_fc2Combo.sel[gi].length){
   for(var oi=0;oi<g.options.length;oi++)
    if(!fc2OptSold(g.options[oi])){_fc2Combo.sel[gi]=[oi];break}}
 });
 fc2ComboRender()}
function fc2ComboCalc(){
 var d=dishById(_fc2Combo.dishId),groups=fc2ComboGroups(d);
 var delta=0,missing=[],children=[],summary=[];
 groups.forEach(function(g,gi){
  var sel=_fc2Combo.sel[gi]||[];
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(oi){
   var o=g.options[oi];if(!o)return;
   delta+=+o.delta||0;
   var od=fc2OptDish(o);
   children.push({dishId:o.dishId||"",name:fc2OptName(o),qty:1,
    priceDelta:+o.delta||0,group:g.name,station:fc2StationOf(od)});
   summary.push(fc2OptName(o))})});
 return{d:d,groups:groups,delta:fc2R2(delta),missing:missing,
  children:children,summary:summary,
  unit:fc2R2(d.price+delta),total:fc2R2((d.price+delta)*_fc2Combo.qty)}}
function fc2ComboRender(){
 if(!_fc2Combo)return;
 var c=fc2ComboCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +(safeQr(d.img)?'<img src="'+esc(safeQr(d.img))+'" alt="'+esc(d.name)
   +'" style="width:100%;height:150px;object-fit:cover;border-radius:14px;margin-bottom:12px">':"");
 c.groups.forEach(function(g,gi){
  h+='<div class="fc2-group"><div class="row" style="align-items:center"><b>'
   +esc(g.name)+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="fc2-opts">'
   +g.options.map(function(o,oi){
    var on=(_fc2Combo.sel[gi]||[]).indexOf(oi)>=0,sold=fc2OptSold(o);
    return '<button class="fc2-opt'+(on?" on":"")+'" data-fc2-act="combo-opt"'
     +' data-g="'+gi+'" data-o="'+oi+'"'+(sold?" disabled":"")+'>'
     +'<span>'+esc(fc2OptName(o))+'</span>'
     +'<span class="fc2-opt-delta">'+(sold?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):+o.delta<0?"－"+money(-o.delta):"含"))
     +'</span></button>'}).join("")
   +'</div></div>'});
 h+=fc2AddOnStripHtml("combo");
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>数量</span><button class="btn big" data-fc2-act="combo-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+_fc2Combo.qty+'</b>'
  +'<button class="btn big" data-fc2-act="combo-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="fc2-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><button class="btn" data-fc2-act="combo-cfg">配置选配组</button>'
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-add"'
  +(c.missing.length?" disabled":"")+'>加入订单 '+money(c.total)+'</button></div>';
 showModal(h,true)}
function fc2ComboAdd(){
 var c=fc2ComboCalc();
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var note=c.children.map(function(x){return x.group+"："+x.name}).join("；");
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"套餐选配",
  qty:_fc2Combo.qty,note:note,status:"new",weight:0,
  children:c.children,comboCfg:true});
 _fc2Combo=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))}
/* 旧套餐（未配选配组）：快餐下线随机配菜，固定内容入单 + 配置入口 */
function fc2ComboLegacy(d){
 var fixed=(d.comboFixed||[]).map(function(id){return dishById(id)}).filter(Boolean);
 var items=(d.comboItems||[]).map(function(id){return dishById(id)}).filter(Boolean);
 showModal("<h2>"+esc(d.name)+"</h2>"
  +'<div class="card"><b>套餐明细</b>'
  +(items.length?items.map(function(x){
    return '<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'
     +esc(x.name)+'</span><span>x1</span></div>'}).join(""):"")
  +(d.combo?String(d.combo).split(/[；;]/).map(function(seg){
    return seg.trim()?'<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'
     +esc(seg.trim())+'</span></div>':""}).join(""):"")
  +(fixed.length?'<div class="muted" style="margin-top:6px">固定配菜：'
    +esc(fixed.map(function(x){return x.name}).join("、"))+'</div>':"")
  +(!items.length&&!d.combo&&!fixed.length
    ?'<div style="margin-top:6px">按套餐内容出餐</div>':"")
  +'</div>'
  +'<label class="f"><span>备注</span><input id="fc2-combo-note" placeholder=""></label>'
  +'<div class="foot"><button class="btn" data-fc2-act="combo-cfg" data-id="'+d.id+'">配置选配组</button>'
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-legacy-add" data-id="'+d.id+'">加入订单 '
  +money(d.price)+'</button></div>',true)}
/* 选配组编辑（最小版：主品/小食/饮料/加购 四组，勾选+差价+默认） */
function fc2ComboCfgOpen(dishId){
 var d=dishById(dishId);if(!d)return;
 var cur={};
 fc2ComboGroups(d).forEach(function(g){
  g.options.forEach(function(o){if(o.dishId)cur[o.dishId]=
   {group:g.name,delta:o.delta||0,def:!!o.def}})});
 var list=S.dishes.filter(function(x){
  return x.id!==d.id&&!x.combo&&(FAST_CATS.indexOf(x.cat)>=0
   ||(d.comboItems||[]).indexOf(x.id)>=0)}).slice(0,80);
 var gn=["主品","小食","饮料","加购"];
 showModal("<h2>配置选配组 · "+esc(d.name)+"</h2>"
  +'<div class="muted" style="margin-bottom:8px">主品/小食/饮料为必选单选，加购为可选多选；差价为在套餐价上加收。</div>'
  +'<div style="max-height:52vh;overflow-y:auto">'
  +list.map(function(x){
   var c=cur[x.id]||{};
   return '<div class="row fc2-cfg-row" data-dish="'+x.id+'" style="align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #eee3cd">'
    +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.cat)
    +' '+money(x.price)+'</span></span>'
    +'<select class="fc2-cfg-g" aria-label="'+esc(x.name)+'分组">'
    +'<option value="">不选</option>'
    +gn.map(function(g){return '<option'+(c.group===g?" selected":"")+'>'+g+'</option>'}).join("")
    +'</select>'
    +'<label>差价<input class="fc2-cfg-d" type="number" step="0.5" value="'+(c.delta||0)
    +'" style="width:76px"></label>'
    +'<label><input class="fc2-cfg-def" type="checkbox"'+(c.def?" checked":"")+'>默认</label>'
    +'</div>'}).join("")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-cfg-save" data-id="'+d.id+'">保存选配组</button></div>',true)}
function fc2ComboCfgSave(dishId){
 var d=dishById(dishId);if(!d)return;
 var gn=["主品","小食","饮料","加购"],groups={};
 gn.forEach(function(g){groups[g]={name:g,required:g!=="加购",
  multi:g==="加购",options:[]}});
 document.querySelectorAll(".fc2-cfg-row").forEach(function(row){
  var g=row.querySelector(".fc2-cfg-g").value;if(!g)return;
  groups[g].options.push({dishId:row.getAttribute("data-dish"),
   delta:parseFloat(row.querySelector(".fc2-cfg-d").value)||0,
   def:row.querySelector(".fc2-cfg-def").checked})});
 d.comboGroups=gn.map(function(g){return groups[g]})
  .filter(function(g){return g.options.length});
 save();toast(d.name+" 选配组已保存（"+d.comboGroups.length+" 组）");
 if(d.comboGroups.length)fc2ComboOpen(d);else fc2ComboLegacy(d)}

/* ---------- 第3批：会员条 ---------- */
function fc2Member(){return S.fastMemberId?memberById(S.fastMemberId):null}
function fc2MemBarHtml(){
 var m=fc2Member();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="fc2-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-fc2-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="fc2-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="fc2MemInput(this.value)">'
  +'</div><div id="fc2MemRes"></div></div>'}
window.fc2MemInput=function(v){
 var box=document.getElementById("fc2MemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-fc2-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

/* ---------- 点单屏装饰（render 后注入，只快餐） ---------- */
function fc2Decorate(){
 if(!fc2On()||typeof view==="undefined"||view!=="fast")return;
 fc2EnsureDay();
 if(!(S.fastCart||[]).length)_fc2StripClosed=false;
 /* 打包 → 外带 */
 document.querySelectorAll('[data-act="fast-type"]').forEach(function(b){
  if(b.getAttribute("data-t")==="打包"){
   b.setAttribute("data-t","外带");b.textContent="外带"}
  b.classList.toggle("pri",b.getAttribute("data-t")===fc2Type())});
 var card=document.querySelector("#view .card.cart");
 if(!card||card.querySelector(".fc2-mem"))return;
 var h3=card.querySelector("h3");
 var mem=document.createElement("div");mem.innerHTML=fc2MemBarHtml();
 var memEl=mem.firstChild;
 if(h3&&h3.nextSibling)card.insertBefore(memEl,h3.nextSibling);
 else card.appendChild(memEl);
 /* 子项展开 + 会员价行 */
 var rows=card.querySelectorAll(".cart-item"),m=fc2Member();
 rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.children&&it.children.length){
   row.classList.add("fc2-has-children");
   nm.querySelectorAll(".muted").forEach(function(md){
    if(it.note&&md.textContent===it.note)md.style.display="none"});
   var cd=document.createElement("div");cd.className="fc2-children";
   cd.innerHTML=it.children.map(function(ch){
    return '<span class="fc2-child">└ '+esc(ch.group?ch.group+"：":"")
     +esc(ch.name)+(ch.priceDelta>0?' <span class="muted">＋'+money(ch.priceDelta)
     +'</span>':"")+'</span>'}).join("");
   row.appendChild(cd)}
  if(it.addOn){var ab=document.createElement("span");
   ab.className="badge b-res";ab.textContent="加购";nm.appendChild(ab)}
  if(m){var d=dishById(it.dishId);
   if(d&&d.member!=null&&d.member<it.price){
    var mp=document.createElement("div");mp.className="muted";
    mp.textContent="会员价 "+money(d.member);nm.appendChild(mp)}}
 });
 /* 加购条 + 打包费行：插到合计行前 */
 var totalRow=null;
 card.querySelectorAll(":scope > .row").forEach(function(r){
  if(!totalRow&&r.textContent.indexOf("合计")>=0)totalRow=r});
 var pack=fc2PackFee(S.fastCart||[]);
 var inject="";
 if(!_fc2StripClosed)inject+=fc2AddOnStripHtml("cart");
 if(fc2Type()!=="堂食"&&(S.fastCart||[]).length)
  inject+='<div class="row fc2-packrow"><span>'+fc2Type()+'打包费</span>'
   +'<span class="grow"></span><span class="money">'+money(pack)+'</span></div>'
   +(pack>0?'<div class="row"><span>应收预估（含打包费）</span><span class="grow"></span>'
     +'<b class="money">'+money(fc2R2(orderTotal(S.fastCart||[])+pack))+'</b></div>':"");
 if(inject){
  var wrap=document.createElement("div");wrap.innerHTML=inject;
  while(wrap.firstChild){
   if(totalRow)card.insertBefore(wrap.firstChild,totalRow);
   else card.appendChild(wrap.firstChild)}}
 /* 底部功能：取餐屏 / 退单直达 / 规则 */
 var foot=document.createElement("div");foot.className="fc2-foot";
 var c=fc2Cfg();
 foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-fc2-act="screen-open">取餐屏</button>'
  +'<button class="btn big" data-fc2-act="void-open">退单 · 输取餐号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">快餐规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px">'
  +'<label>打包费 <select id="fc2-pack-mode">'
  +[["perItem","外带按菜品打包费"],["perOrder","外带每单 "+money(c.packFeePerOrder)],
    ["none","免收"]].map(function(o){
    return '<option value="'+o[0]+'"'+(c.packMode===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")
  +'</select></label>'
  +'<label><input type="checkbox" id="fc2-station-print"'+(c.stationPrint?" checked":"")
  +'> 分档打印制作单</label>'
  +'<label><input type="checkbox" id="fc2-addon-on"'+(c.addOnOn?" checked":"")
  +'> 加购推荐</label>'
  +'<button class="btn" data-fc2-act="cfg-save">保存规则</button></div>'
  +'<div class="muted" style="margin-top:6px">取餐号每日重置 · 外带号带「外」 · KDS未接通，出餐状态在叫号面板维护</div>'
  +'</details>';
 card.appendChild(foot)}

/* ---------- 第4批：出餐状态面板（叫号抽屉内） ---------- */
function fc2QueuePanelHtml(){
 if(!fc2On())return"";
 fc2EnsureDay();
 var list=fc2Pending().slice().sort(function(a,b){return a.num-b.num});
 var c=fc2Cfg(),now=Date.now();
 var h='<div class="fc2-queue"><div class="row" style="align-items:center">'
  +'<b style="font-size:17px">出餐状态</b>'
  +'<span class="badge b-busy">KDS未接通 · 收银端维护</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-fc2-act="screen-open">取餐屏</button></div>'
  +'<div class="row" style="margin-top:8px"><input id="fc2-q-search" class="grow"'
  +' inputmode="numeric" placeholder="按取餐号查找">'
  +'<button class="btn" data-fc2-act="queue-search">查找</button></div>';
 if(!list.length)h+='<div class="muted" style="padding:10px 0">暂无待取餐订单</div>';
 h+=list.map(function(q){
  var over=q.createdAt&&(now-q.createdAt)>c.timeoutMin*60000
   &&q.state!=="done";
  var mins=q.createdAt?Math.floor((now-q.createdAt)/60000):0;
  var btns="";
  if(q.state==="making")
   btns='<button class="btn pri" data-fc2-act="queue-ready" data-num="'+q.num+'">出餐完成</button>';
  if(q.state==="ready")
   btns='<button class="btn pri" data-act="call-num" data-num="'+q.num+'">叫号</button>'
    +'<button class="btn" data-fc2-act="queue-done" data-num="'+q.num+'">已取餐</button>';
  if(q.state==="called")
   btns='<button class="btn teal" data-act="recall" data-num="'+q.num+'">重叫</button>'
    +'<button class="btn" data-act="pass-num" data-num="'+q.num+'">过号</button>'
    +'<button class="btn pri" data-fc2-act="queue-done" data-num="'+q.num+'">已取餐</button>';
  if(q.state==="passed")
   btns='<button class="btn pri" data-act="call-num" data-num="'+q.num+'">重叫</button>'
    +'<button class="btn" data-fc2-act="queue-done" data-num="'+q.num+'">已取餐</button>';
  return '<div class="fc2-qrow'+(over?" fc2-over":"")+'" id="fc2-q-'+q.num+'">'
   +'<b class="fc2-qnum">'+esc(q.numLabel||q.num)+' 号</b>'
   +'<span class="badge '+(q.orderType&&q.orderType!=="堂食"?"b-busy":"b-free")+'">'
   +esc(q.orderType||"堂食")+'</span>'
   +'<span class="badge '+(q.state==="ready"?"b-free":q.state==="called"?"b-res":"b-busy")+'">'
   +fc2StateText(q.state)+'</span>'
   +'<span class="muted">'+esc(q.time||"")+(mins?" · "+mins+"分钟":"")
   +(over?" · 超时":"")+'</span>'
   +'<span class="grow"></span>'+btns
   +(q.items?'<div class="muted" style="width:100%">'+esc(q.items)+'</div>':"")
   +'</div>'}).join("");
 return h+'</div>'}

/* ---------- 第4批：顾客取餐屏（双栏大屏） ---------- */
var _fc2ScreenTimer=null;
function fc2ScreenHtml(){
 fc2SyncQueue();
 var making=fc2Pending().filter(function(q){return q.state==="making"});
 var ready=fc2Pending().filter(function(q){
  return q.state==="ready"||q.state==="called"||q.state==="passed"});
 function chip(q,flash){
  return '<div class="fc2-screen-num'+(flash?" fc2-flash":"")+'">'
   +esc(q.numLabel||q.num)
   +(q.orderType&&q.orderType!=="堂食"
     ?'<span class="fc2-screen-type">'+esc(q.orderType)+'</span>':"")
   +'</div>'}
 return '<div class="fc2-screen-head"><b>'+esc((S.store&&S.store.name)||"")+'</b>'
  +'<span class="grow"></span><span id="fc2Clock">'+nowT()+'</span>'
  +'<button class="btn" data-fc2-act="screen-close">关闭</button></div>'
  +'<div class="fc2-screen-cols">'
  +'<section><h2>制作中</h2><div class="fc2-screen-grid">'
  +(making.length?making.map(function(q){return chip(q,false)}).join("")
    :'<div class="fc2-screen-empty">—</div>')
  +'</div></section>'
  +'<section class="fc2-screen-ready"><h2>请取餐</h2><div class="fc2-screen-grid">'
  +(ready.length?ready.map(function(q){
     return chip(q,q.state==="called")}).join("")
    :'<div class="fc2-screen-empty">—</div>')
  +'</div></section></div>'
  +'<div class="fc2-screen-foot">KDS未接通 · 出餐状态由收银端维护</div>'}
function fc2ScreenOpen(){
 fc2ScreenClose();
 var el=document.createElement("div");
 el.id="fc2Screen";el.className="fc2-screen";
 el.innerHTML=fc2ScreenHtml();
 document.body.appendChild(el);
 _fc2ScreenTimer=setInterval(function(){
  var s=document.getElementById("fc2Screen");
  if(!s){fc2ScreenClose();return}
  s.innerHTML=fc2ScreenHtml()},2000)}
function fc2ScreenClose(){
 if(_fc2ScreenTimer){clearInterval(_fc2ScreenTimer);_fc2ScreenTimer=null}
 var s=document.getElementById("fc2Screen");if(s)s.remove()}

/* ---------- 第5批：退单取餐号直达 ---------- */
function fc2VoidOpen(){
 showModal("<h2>退单 · 输取餐号</h2>"
  +'<div class="row"><input id="fc2-void-num" class="grow" inputmode="numeric"'
  +' placeholder="取餐号（如 3 或 外3）" style="height:56px;font-size:22px">'
  +'<button class="btn pri big" data-fc2-act="void-search">查找</button></div>'
  +'<div id="fc2VoidRes" style="margin-top:12px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("fc2-void-num");if(inp)inp.focus()}
function fc2VoidSearch(){
 var raw=(document.getElementById("fc2-void-num")||{}).value||"";
 var num=parseInt(String(raw).replace(/[^0-9]/g,""),10);
 var box=document.getElementById("fc2VoidRes");if(!box)return;
 fc2SyncQueue();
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
  +'<b style="font-size:22px">'+esc(bill.queueLabel||fc2Label(bill.queueNum,bill.orderType))
  +' 号</b><span class="badge b-free">'+esc(bill.orderType||"堂食")+'</span>'
  +'<span class="badge b-busy">'+fc2StateText(state)+'</span>'
  +'<span class="grow"></span><b class="money">'+money(bill.paid)+'</b></div>'
  +'<div class="muted" style="margin:6px 0">'+esc(bill.id)+' · '+esc(bill.time||"")
  +' · '+esc(bill.method||"")+(bill.voided?" · 已退单":"")+'</div>'
  +(bill.items||[]).filter(function(i){return i.status!=="returned"})
   .map(function(i){return '<div class="row"><span class="grow">'+esc(i.name)
    +(i.children&&i.children.length?'<span class="muted">（'
      +esc(i.children.map(function(ch){return ch.name}).join("、"))+'）</span>':"")
    +'</span><span>x'+i.qty+'</span><span class="money" style="width:80px;text-align:right">'
    +money(i.price*i.qty)+'</span></div>'}).join("")
  +(bill.voided?'<div class="fc2-missing">这单已经退单，不能重复退</div>'
    :needBoss?'<div class="fc2-missing">已出餐/已取餐的单退单要店长权限，请店长登录后退</div>'
    :'<label class="f" style="margin-top:10px"><span>退单原因</span>'
     +'<select id="fc2-void-reason">'
     +["做错","客人不要","质量","其他"].map(function(r){
       return "<option>"+r+"</option>"}).join("")+'</select></label>'
     +'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-fc2-act="void-go" data-id="'+bill.id+'">去退单（整单/勾选）</button></div>')
  +'</div>'}

/* ---------- 第5批：交班快餐汇总 ---------- */
function fc2FastSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var by={"堂食":{n:0,amt:0},"外带":{n:0,amt:0},"自取":{n:0,amt:0}};
 var addN=0,addAmt=0;
 bills.forEach(function(b){
  var t=by[b.orderType]?b.orderType:"堂食";
  by[t].n++;by[t].amt=fc2R2(by[t].amt+(b.paid||0));
  if(b.addOnAmt>0){addN++;addAmt=fc2R2(addAmt+b.addOnAmt)}});
 var pend=fc2Pending();
 return{by:by,orders:bills.length,addN:addN,addAmt:addAmt,
  addRate:bills.length?Math.round(addN/bills.length*100):0,
  unpicked:pend.length,
  making:pend.filter(function(q){return q.state==="making"}).length,
  holds:(S.holds||[]).length}}
function fc2SummaryHtml(){
 var s=fc2FastSummary();
 return '<div class="card" style="margin:10px 0"><h3 style="margin:0 0 8px">快餐交班检查</h3>'
  +["堂食","外带","自取"].map(function(t){
   return '<div class="cc-row"><span>'+t+' '+s.by[t].n+' 单</span><b>'
    +money(s.by[t].amt)+'</b></div>'}).join("")
  +'<div class="cc-row"><span>加购 '+s.addN+' 单 · 加购率 '+s.addRate+'%</span><b>'
  +money(s.addAmt)+'</b></div>'
  +'<div class="cc-row"><span>未取餐 '+s.unpicked+' 单（制作中 '+s.making
  +' 单）· 挂单 '+s.holds+' 单</span><b>'
  +(s.unpicked?'<span style="color:#b42318">交班前确认</span>':"无")+'</b></div></div>'}

/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 var el=e.target.closest?e.target.closest("[data-fc2-act]"):null;
 if(fc2On()){
  var actEl=e.target.closest?e.target.closest("[data-act]"):null;
  var act=actEl?actEl.getAttribute("data-act"):"";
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
    var scr=document.getElementById("fc2Screen");
    if(scr)scr.innerHTML=fc2ScreenHtml()},0)}
  if(act==="fast-hold"){
   var snap={type:fc2Type(),memberId:S.fastMemberId||"",
    note:S.fastNote||"",holds:(S.holds||[]).map(function(h){return h.id})};
   setTimeout(function(){
    var nh=(S.holds||[]).filter(function(h){
     return snap.holds.indexOf(h.id)<0&&h.fast})[0];
    if(nh){nh.orderType=snap.type;nh.memberId=snap.memberId;
     nh.fastNote=snap.note;S.fastMemberId="";save()}},0)}
  if(act==="hold-resume"){
   var hid=actEl.getAttribute("data-id");
   var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
   if(hd&&hd.fast)setTimeout(function(){
    if(hd.orderType)S.fastOrderType=hd.orderType;
    if(hd.memberId)S.fastMemberId=hd.memberId;
    if(hd.fastNote!=null)S.fastNote=hd.fastNote;
    save();render()},0)}
 }
 if(!el)return;
 var a=el.getAttribute("data-fc2-act");
 e.stopPropagation();e.preventDefault();
 if(a==="clear-do"){S.fastCart=[];S.fastMemberId="";_fc2StripClosed=false;
  save();closeModal();render();toast("订单已清空")}
 else if(a==="addon-close"){_fc2StripClosed=true;render()}
 else if(a==="addon-add")fc2AddOnAdd(el.getAttribute("data-id"),
  el.getAttribute("data-where"));
 else if(a==="combo-opt"){
  var gi=+el.getAttribute("data-g"),oi=+el.getAttribute("data-o");
  var g=fc2ComboCalc().groups[gi],sel=_fc2Combo.sel[gi]||[];
  if(g.multi){var ix=sel.indexOf(oi);
   if(ix>=0)sel.splice(ix,1);else sel.push(oi)}
  else sel=(sel.indexOf(oi)>=0&&!g.required)?[]:[oi];
  _fc2Combo.sel[gi]=sel;fc2ComboRender()}
 else if(a==="combo-qty"){
  _fc2Combo.qty=Math.max(1,Math.min(99,_fc2Combo.qty+(+el.getAttribute("data-d"))));
  fc2ComboRender()}
 else if(a==="combo-add")fc2ComboAdd();
 else if(a==="combo-legacy-add"){
  var d=dishById(el.getAttribute("data-id"));
  var noteEl=document.getElementById("fc2-combo-note");
  var parts=[];
  var its=(d.comboItems||[]).map(function(id){
   var x=dishById(id);return x?x.name:""}).filter(Boolean);
  if(its.length)parts.push("套餐明细："+its.join("、"));
  var fx=(d.comboFixed||[]).map(function(id){
   var x=dishById(id);return x?x.name:""}).filter(Boolean);
  if(fx.length)parts.push("固定配菜："+fx.join("、"));
  if(noteEl&&noteEl.value.trim())parts.push(noteEl.value.trim());
  addToOrder(S.fastCart,d,1,parts.join("；"),0,null,null);
  save();closeModal();render();toast(d.name+" 已加入")}
 else if(a==="combo-cfg"){
  var cid=el.getAttribute("data-id")||(_fc2Combo&&_fc2Combo.dishId);
  fc2ComboCfgOpen(cid)}
 else if(a==="combo-cfg-save")fc2ComboCfgSave(el.getAttribute("data-id"));
 else if(a==="mem-pick"){S.fastMemberId=el.getAttribute("data-id");
  save();render();
  var m=fc2Member();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.fastMemberId="";save();render()}
 else if(a==="screen-open")fc2ScreenOpen();
 else if(a==="screen-close")fc2ScreenClose();
 else if(a==="void-open")fc2VoidOpen();
 else if(a==="void-search")fc2VoidSearch();
 else if(a==="void-go"){
  var reason=(document.getElementById("fc2-void-reason")||{}).value||"";
  S._fc2VoidReason=reason;save();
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
  var qv=parseInt(String((document.getElementById("fc2-q-search")||{}).value||"")
   .replace(/[^0-9]/g,""),10);
  var row=document.getElementById("fc2-q-"+qv);
  if(row){row.scrollIntoView({behavior:"smooth",block:"center"});
   row.classList.add("fc2-highlight");
   setTimeout(function(){row.classList.remove("fc2-highlight")},2000)}
  else toast("待取餐里没有 "+qv+" 号")}
 else if(a==="cfg-save"){
  var c=fc2Cfg();
  c.packMode=(document.getElementById("fc2-pack-mode")||{}).value||"perItem";
  c.stationPrint=!!(document.getElementById("fc2-station-print")||{}).checked;
  c.addOnOn=!!(document.getElementById("fc2-addon-on")||{}).checked;
  save();render();toast("快餐规则已保存")}
},true);

/* ---------- 包装原函数 ---------- */
var _render=window.render;
window.render=function(){var r=_render.apply(this,arguments);
 try{fc2Decorate()}catch(e){console.error("fc2Decorate",e)}return r};

var _comboModal=window.comboModal;
window.comboModal=function(d,ctx){
 if(fc2On()&&ctx==="fast"){
  if(fc2ComboGroups(d).length)fc2ComboOpen(d);
  else fc2ComboLegacy(d);
  return}
 return _comboModal.apply(this,arguments)};

var _checkoutModal=window.checkoutModal;
window.checkoutModal=function(order,ctx,label,deposit,tableId,holdId){
 var r=_checkoutModal.apply(this,arguments);
 try{
  if(fc2On()&&ctx==="fast"&&typeof co!=="undefined"&&co){
   var type=fc2Type();co.fc2OrderType=type;
   /* 会员条带入结账 */
   if(S.fastMemberId&&memberById(S.fastMemberId)&&!co.memberId){
    co.memberId=S.fastMemberId;
    var hb=document.getElementById("memBar-co");
    if(hb)hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    var discEl=document.getElementById("co-disc");
    if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    var cw=document.getElementById("co-coupon-wrap");
    if(cw)cw.innerHTML=coCouponHtml()}
   /* 打包费按堂食/外带规则；服务费/餐具费快餐隐藏并清零 */
   var fee=fc2PackFee(order);
   var pk=document.getElementById("co-pack");
   if(pk){pk.value=fee;co._packAuto=fee;
    var lab=pk.closest("label");
    if(lab&&!lab.querySelector(".fc2-pack-hint")){
     var hint=document.createElement("span");
     hint.className="muted fc2-pack-hint";
     hint.textContent=type==="堂食"?"堂食不收打包费":type+"打包费";
     lab.appendChild(hint)}}
   ["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
   var head=document.querySelector("#modalBox .co-head h2");
   if(head&&head.textContent.indexOf(type)<0)
    head.textContent=head.textContent+" · "+type;
   /* 结账前加购推荐：每单只出现一次，可关（加购推荐总开关） */
   if(fc2Cfg().checkoutAddOn&&_fc2CoShownCart!==order){
    var strip=fc2AddOnStripHtml("checkout");
    if(strip){
     _fc2CoShownCart=order;
     var col=document.querySelector("#modalBox .co-col");
     if(col)col.insertAdjacentHTML("afterbegin",strip)}}
   if(typeof coRecalc==="function")coRecalc();
  }
 }catch(e){console.error("fc2 checkout",e)}
 return r};

var _finish=window.finishCheckoutNow;
window.finishCheckoutNow=function(){
 var isFast=fc2On()&&typeof co!=="undefined"&&co&&co.ctx==="fast";
 var type=isFast?fc2Type():"",before=isFast?(S.bills||[]).length:0;
 var beforeId=isFast&&S.bills[0]?S.bills[0].id:"";
 if(isFast)fc2EnsureDay();
 var r=_finish.apply(this,arguments);
 try{
  if(isFast&&(S.bills||[]).length>before&&S.bills[0]
   &&S.bills[0].id!==beforeId){
   var bill=S.bills[0];
   bill.orderType=type;
   bill.queueLabel=fc2Label(bill.queueNum,type);
   bill.addOnAmt=fc2R2((bill.items||[]).reduce(function(s,i){
    return s+(i.addOn&&i.status!=="returned"?i.price*i.qty:0)},0));
   var q=(S.queue||[]).filter(function(x){return x.billId===bill.id})[0];
   if(q){q.orderType=type;q.numLabel=bill.queueLabel;
    q.state="making";q.createdAt=Date.now();q.bizDate=today();
    q.itemsDetail=(bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,
       children:i.children||[]}})}
   /* 分档打印（商家开才打；原制作单开关 printQr 不受影响） */
   if(fc2Cfg().stationPrint&&typeof enqueuePrint==="function"){
    var bySt={};
    (bill.items||[]).filter(function(i){return i.status!=="returned"})
     .forEach(function(i){
      if(i.children&&i.children.length)
       i.children.forEach(function(ch){
        var st=ch.station||"厨房";
        (bySt[st]=bySt[st]||[]).push(ch.name+" x"+(ch.qty*i.qty))});
      else{var st2=fc2StationOf(dishById(i.dishId));
       (bySt[st2]=bySt[st2]||[]).push(i.name+" x"+i.qty)}});
    Object.keys(bySt).forEach(function(st){
     enqueuePrint("制作单 "+bill.queueLabel+"号·"+st,
      "制作单 · "+st+"\n取餐号："+bill.queueLabel+" 号（"+type+"）\n"+nowT()
      +"\n------------------------------\n"+bySt[st].join("\n")
      +"\n------------------------------","厨房","")})}
   S.fastMemberId="";_fc2StripClosed=false;_fc2CoShownCart=null;
   save();render();
   /* 支付成功页：取餐号大字，3秒自动回点单屏 */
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
 }catch(e){console.error("fc2 finish",e)}
 return r};

var _fastCallHtml=window.fastCallHtml;
window.fastCallHtml=function(){
 var h=_fastCallHtml.apply(this,arguments);
 try{if(fc2On())h+=fc2QueuePanelHtml()}catch(e){console.error("fc2 call",e)}
 return h};

var _unsettled=window.unsettledModal;
window.unsettledModal=function(kind){
 if(fc2On()){
  var s=fc2FastSummary(),u=unsettledList();
  if(s.unpicked>0||u.busy.length||u.holds.length){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">未取餐 <b>'+s.unpicked+' 单</b>（制作中 '
    +s.making+' 单）、挂单 <b>'+u.holds.length+' 单</b>'
    +(u.busy.length?'、未结桌台 <b>'+u.busy.length+' 桌</b>':"")+'。</p>'
    +fc2SummaryHtml()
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
  if(fc2On()){
   var foot=document.querySelector("#modalBox .foot");
   if(foot)foot.insertAdjacentHTML("beforebegin",fc2SummaryHtml())}
 }catch(e){console.error("fc2 handover",e)}
 return r};

var _handoverText=window.handoverText;
window.handoverText=function(st,extra){
 var txt=_handoverText.apply(this,arguments);
 try{
  if(fc2On()){
   var s=fc2FastSummary();
   txt+="\n快餐堂食 "+s.by["堂食"].n+"单 "+money(s.by["堂食"].amt)
    +"\n快餐外带 "+s.by["外带"].n+"单 "+money(s.by["外带"].amt)
    +(s.by["自取"].n?"\n快餐自取 "+s.by["自取"].n+"单 "+money(s.by["自取"].amt):"")
    +"\n加购 "+s.addN+"单 "+money(s.addAmt)+"（加购率 "+s.addRate+"%）"
    +"\n未取餐 "+s.unpicked+"单（制作中 "+s.making+"单） 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};

var _receiptText=window.receiptText;
window.receiptText=function(b,skipHead){
 var txt=_receiptText.apply(this,arguments);
 try{
  if(b&&b.orderType&&b.queueNum){
   var label=b.queueLabel||fc2Label(b.queueNum,b.orderType);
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
    if(S._fc2VoidReason){b.voidReason=S._fc2VoidReason;S._fc2VoidReason=""}
    (S.queue||[]).forEach(function(q){
     if(q.billId===b.id){q.state="void";q.status="void"}});
    save();
    var scr=document.getElementById("fc2Screen");
    if(scr)scr.innerHTML=fc2ScreenHtml()}
  }catch(e){}
 },50);
 return r};

/* ---------- 样式（黑金/米色体系） ---------- */
var st=document.createElement("style");
st.textContent=
".fc2-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".fc2-mem input{min-height:44px;font-size:16px}"
+".fc2-has-children{flex-wrap:wrap}"
+".fc2-children{flex:1 1 100%;order:5;display:flex;flex-wrap:wrap;gap:4px 16px;margin:0 0 2px 14px;color:#6b5a34;font-size:14px}"
+".fc2-addon{border:1.5px dashed #c9a86a;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fffdf6}"
+".fc2-addon-row{display:flex;gap:10px;overflow-x:auto;padding:8px 2px 2px}"
+".fc2-addon-card{flex:0 0 128px;border:1px solid #e3d3ab;border-radius:10px;padding:8px;background:#fff}"
+".fc2-addon-name{font-weight:700;min-height:40px}"
+".fc2-plus{width:48px;height:48px;font-size:24px;line-height:1}"
+".fc2-packrow{margin-top:8px}"
+".fc2-group{margin:14px 0}"
+".fc2-opts{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}"
+".fc2-opt{min-height:56px;min-width:128px;padding:10px 14px;border-radius:12px;border:2px solid #d8c491;background:#fffdf6;font-size:17px;font-weight:700;display:flex;justify-content:space-between;gap:12px;align-items:center;cursor:pointer}"
+".fc2-opt.on{background:#2b2416;color:#e8c877;border-color:#c9a45c}"
+".fc2-opt:disabled{opacity:.45;cursor:not-allowed}"
+".fc2-opt-delta{font-size:14px;font-weight:750}"
+".fc2-missing{color:#b42318;font-weight:700;margin-top:10px}"
+".fc2-queue{margin-top:14px;border:1.5px solid #c9a86a;border-radius:14px;padding:14px;background:#fffdf6}"
+".fc2-qrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 6px;border-bottom:1px solid #eee3cd}"
+".fc2-qrow .btn{min-height:48px}"
+".fc2-qnum{font-size:22px}"
+".fc2-over{background:#fee4e2;border-radius:10px}"
+".fc2-highlight{outline:3px solid #c9a45c;border-radius:10px}"
+".fc2-screen{position:fixed;inset:0;z-index:2000;background:#141519;color:#f5efe6;display:flex;flex-direction:column;padding:22px 28px}"
+".fc2-screen-head{display:flex;align-items:center;gap:16px;font-size:26px;font-weight:800}"
+".fc2-screen-head .grow{flex:1}"
+".fc2-screen-cols{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:18px;min-height:0}"
+".fc2-screen-cols section{border:2px solid #c9a45c;border-radius:18px;padding:18px;overflow-y:auto}"
+".fc2-screen-cols h2{margin:0 0 16px;font-size:36px;color:#e8c877;text-align:center}"
+".fc2-screen-ready{background:#1d1a12}"
+".fc2-screen-grid{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}"
+".fc2-screen-num{font-size:64px;font-weight:800;line-height:1.1;padding:14px 26px;border:2px solid #c9a45c;border-radius:16px;background:#2b2416;color:#f5efe6}"
+".fc2-screen-type{font-size:24px;color:#e8c877;margin-left:10px}"
+".fc2-screen-empty{font-size:48px;color:#8a7a52}"
+".fc2-screen-foot{text-align:center;color:#a5936b;margin-top:14px;font-size:15px}"
+"@keyframes fc2flash{0%,100%{background:#2b2416;color:#f5efe6}50%{background:#c9a45c;color:#141519}}"
+".fc2-flash{animation:fc2flash 1s infinite}";
document.head.appendChild(st);

/* 暴露给无头测试/合并核查 */
window.FC2={cfg:fc2Cfg,type:fc2Type,packFee:fc2PackFee,pool:fc2AddOnPool,
 pending:fc2Pending,summary:fc2FastSummary,ensureDay:fc2EnsureDay,
 screenOpen:fc2ScreenOpen,voidOpen:fc2VoidOpen,comboOpen:fc2ComboOpen};
try{fc2Decorate()}catch(e){}
}
var _fc2Tries=0,_fc2Iv=setInterval(function(){
 _fc2Tries++;
 if(window.__dscjMainRan&&typeof window.S!=="undefined"
  &&typeof window.render==="function"
  &&typeof window.comboModal==="function"
  &&typeof window.finishCheckoutNow==="function"){
  clearInterval(_fc2Iv);
  try{fc2Boot()}catch(e){console.error("fc2 boot",e)}}
 else if(_fc2Tries>200)clearInterval(_fc2Iv);
},100);
})();
