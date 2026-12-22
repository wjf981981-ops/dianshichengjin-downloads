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

