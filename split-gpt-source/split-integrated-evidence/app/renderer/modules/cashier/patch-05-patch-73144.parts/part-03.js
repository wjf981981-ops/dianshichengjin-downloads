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

