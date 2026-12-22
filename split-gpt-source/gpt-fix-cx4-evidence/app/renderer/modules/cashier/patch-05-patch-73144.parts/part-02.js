function __fsc100172(__fsL100141){
__fsL100141.mtQueuePanelHtml=function mtQueuePanelHtml(){
 if(!__fsL100141.mtOn())return"";
 __fsL100141.mtEnsureDay();
 var list=__fsL100141.mtPending().slice().sort(function(a,b){return a.num-b.num});
 var c=__fsL100141.mtCfg(),now=Date.now();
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
   +__fsL100141.mtStateText(q.state)+'</span>'
   +'<span class="muted">'+esc(q.time||"")+(mins?" · "+mins+"分钟":"")
   +(over?" · 超时":"")+'</span>'
   +'<span class="grow"></span>'+btns
   +(q.items?'<div class="muted" style="width:100%">'+esc(q.items)+'</div>':"")
   +'</div>'}).join("");
 return h+'</div>'};
}
function __fsc100173(__fsL100141){
__fsL100141.mtScreenHtml=function mtScreenHtml(){
 __fsL100141.mtSyncQueue();
 var making=__fsL100141.mtPending().filter(function(q){return q.state==="making"});
 var ready=__fsL100141.mtPending().filter(function(q){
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
  +'<div class="mt-screen-foot">KDS未接通 · 出餐状态由收银端维护</div>'};
__fsL100141.mtScreenOpen=function mtScreenOpen(){
 __fsL100141.mtScreenClose();
 var el=document.createElement("div");
 el.id="mtScreen";el.className="mt-screen";
 el.innerHTML=__fsL100141.mtScreenHtml();
 document.body.appendChild(el);
 __fsL100141._mtScreenTimer=setInterval(function(){
  var s=document.getElementById("mtScreen");
  if(!s){__fsL100141.mtScreenClose();return}
  s.innerHTML=__fsL100141.mtScreenHtml()},2000)};
__fsL100141.mtScreenClose=function mtScreenClose(){
 if(__fsL100141._mtScreenTimer){clearInterval(__fsL100141._mtScreenTimer);__fsL100141._mtScreenTimer=null}
 var s=document.getElementById("mtScreen");if(s)s.remove()};
__fsL100141.mtVoidOpen=function mtVoidOpen(){
 showModal("<h2>退单 · 输取餐号</h2>"
  +'<div class="row"><input id="mt-void-num" class="grow" inputmode="numeric"'
  +' placeholder="取餐号（如 3 或 外3）" style="height:56px;font-size:22px">'
  +'<button class="btn pri big" data-mt-act="void-search">查找</button></div>'
  +'<div id="mtVoidRes" style="margin-top:12px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("mt-void-num");if(inp)inp.focus()};
__fsL100141.mtVoidSearch=function mtVoidSearch(){return __fsd100159(__fsL100141,this,arguments)};
}
function __fsc100174(__fsL100141){
__fsL100141.mtSummary=function mtSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var by={"堂食":{n:0,amt:0},"外带":{n:0,amt:0},"自取":{n:0,amt:0}};
 var cups=0,addonAmt=0;
 bills.forEach(function(b){
  var t=by[b.orderType]?b.orderType:"堂食";
  by[t].n++;by[t].amt=__fsL100141.mtR2(by[t].amt+(b.paid||0));
  cups+=b.milkCups||__fsL100141.mtCups(b.items||[]);
  addonAmt=__fsL100141.mtR2(addonAmt+(b.milkAddonAmt||0))});
 var pend=__fsL100141.mtPending();
 return{by:by,orders:bills.length,cups:cups,addonAmt:addonAmt,
  unpicked:pend.length,
  making:pend.filter(function(q){return q.state==="making"}).length,
  holds:(S.holds||[]).length}};
__fsL100141.mtSummaryHtml=function mtSummaryHtml(){
 var s=__fsL100141.mtSummary();
 return '<div class="card mt-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">奶茶交班检查</h3>'
  +["堂食","外带","自取"].map(function(t){
   return '<div class="cc-row"><span>'+t+' '+s.by[t].n+' 单</span><b>'
    +money(s.by[t].amt)+'</b></div>'}).join("")
  +'<div class="cc-row"><span>今日出杯 '+s.cups+' 杯 · 加料金额</span><b>'
  +money(s.addonAmt)+'</b></div>'
  +'<div class="cc-row"><span>未取餐 '+s.unpicked+' 单（制作中 '+s.making
  +' 单）· 挂单 '+s.holds+' 单</span><b>'
  +(s.unpicked?'<span style="color:#b42318">交班前确认</span>':"无")+'</b></div></div>'};
}
function __fsc100177(__fsL100141){
__fsL100141.gk=(__fsL100141.el.getAttribute("data-g"));__fsL100141.n=(__fsL100141.el.getAttribute("data-n"));
__fsL100141.g=(__fsL100141.__up.mtGroups().filter(function(x){return x.key===__fsL100141.gk})[0]);
if(__fsL100141.g.multi){__fsL100141.arr=(__fsL100141.__up._mtSpec.sel[__fsL100141.gk]||[]);__fsL100141.ix=(__fsL100141.arr.indexOf(__fsL100141.n));
   if(__fsL100141.ix>=0)__fsL100141.arr.splice(__fsL100141.ix,1);else __fsL100141.arr.push(__fsL100141.n);
   __fsL100141.__up._mtSpec.sel[__fsL100141.gk]=__fsL100141.arr}
  else __fsL100141.__up._mtSpec.sel[__fsL100141.gk]=(__fsL100141.__up._mtSpec.sel[__fsL100141.gk]===__fsL100141.n)?"":__fsL100141.n;
__fsL100141.__up.mtSpecRender()
}
function __fsc100179(__fsL100141){
__fsL100141.__up._mtSpec.qty=Math.max(1,Math.min(99,__fsL100141.__up._mtSpec.qty+(+__fsL100141.el.getAttribute("data-d"))));
__fsL100141.__up.mtSpecRender()
}
function __fsc100181(__fsL100141){
__fsL100141.__up.mtSpecAdd();
}
function __fsc100183(__fsL100141){
__fsL100141.l2=((S.fastCart||[]).filter(function(i){
   return i.key===__fsL100141.el.getAttribute("data-k")})[0]);
if(__fsL100141.l2)__fsL100141.__up.mtSpecOpen(__fsL100141.l2.dishId,__fsL100141.l2.key)
}
function __fsc100185(__fsL100141){
__fsL100141.__up.mtSeedOpen();
}
function __fsc100187(__fsL100141){
__fsL100141.__up.mtSeedApply();
}
function __fsc100189(__fsL100141){
__fsL100141.ad=(__fsL100141.__up.mtCfg().addons[+__fsL100141.el.getAttribute("data-i")]);
if(__fsL100141.ad){__fsL100141.ad.soldout=!__fsL100141.ad.soldout;save();render();
   toast(__fsL100141.ad.name+(__fsL100141.ad.soldout?" 已沽清，选配里禁用":" 已恢复"))}
}
function __fsc100191(__fsL100141){
S.milkMemberId=__fsL100141.el.getAttribute("data-id");
save();
render();
__fsL100141.m=(__fsL100141.__up.mtMember());
if(__fsL100141.m)toast("已绑会员："+__fsL100141.m.name)
}
function __fsc100193(__fsL100141){
S.milkMemberId="";
save();
render()
}
function __fsc100195(__fsL100141){
__fsL100141.__up.mtScreenOpen();
}
function __fsc100197(__fsL100141){
__fsL100141.__up.mtScreenClose();
}
function __fsc100199(__fsL100141){
__fsL100141.__up.mtVoidOpen();
}
function __fsc100201(__fsL100141){
__fsL100141.__up.mtVoidSearch();
}
function __fsc100203(__fsL100141){
__fsL100141.reason=((document.getElementById("mt-void-reason")||{}).value||"");
S._mtVoidReason=__fsL100141.reason;
save();
__fsL100141.bill=((S.bills||[]).filter(function(b){
   return b.id===__fsL100141.el.getAttribute("data-id")})[0]);
if(__fsL100141.bill)billVoidModal(__fsL100141.bill)
}
function __fsc100205(__fsL100141){
__fsL100141.rn=(parseInt(__fsL100141.el.getAttribute("data-num"),10));
(S.queue||[]).forEach(function(q){
   if(q.num===__fsL100141.rn&&q.state==="making"){
    q.state="ready";q.readyAt=Date.now()}});
save();
render();
toast(__fsL100141.rn+" 号已出餐，可叫号")
}
function __fsc100207(__fsL100141){
if(__fsL100141.a==="queue-done"){
  __fsL100141.qn2=(parseInt(__fsL100141.el.getAttribute("data-num"),10));
  (S.queue||[]).forEach(function(q){
   if(q.num===__fsL100141.qn2){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(__fsL100141.qn2+" 号已取餐")}
 else if(__fsL100141.a==="queue-search"){
  __fsL100141.qv=(parseInt(String((document.getElementById("mt-q-search")||{}).value||"")
   .replace(/[^0-9]/g,""),10));
  __fsL100141.row=(document.getElementById("mt-q-"+__fsL100141.qv));
  if(__fsL100141.row){__fsL100141.row.scrollIntoView({behavior:"smooth",block:"center"});
   __fsL100141.row.classList.add("mt-highlight");
   setTimeout(function(){__fsL100141.row.classList.remove("mt-highlight")},2000)}
  else toast("待取餐里没有 "+__fsL100141.qv+" 号")}
 else if(__fsL100141.a==="cfg-save"){
  __fsL100141.c=(__fsL100141.__up.mtCfg());
  __fsL100141.c.packMode=(document.getElementById("mt-pack-mode")||{}).value||"perCupDish";
  save();render();toast("奶茶规则已保存")}
}
function __fsc100209(__fsL100141){
if(__fsL100141.a==="queue-ready"){var __fso100206=__fsc100205(__fsL100141);if(__fso100206&&(__fso100206.__r||__fso100206.__b||__fso100206.__c))return __fso100206;}else{var __fso100208=__fsc100207(__fsL100141);if(__fso100208&&(__fso100208.__r||__fso100208.__b||__fso100208.__c))return __fso100208;}
}
function __fsc100211(__fsL100141){
if(__fsL100141.a==="void-go"){var __fso100204=__fsc100203(__fsL100141);if(__fso100204&&(__fso100204.__r||__fso100204.__b||__fso100204.__c))return __fso100204;}else{var __fso100210=__fsc100209(__fsL100141);if(__fso100210&&(__fso100210.__r||__fso100210.__b||__fso100210.__c))return __fso100210;}
}
function __fsc100213(__fsL100141){
if(__fsL100141.a==="void-search"){var __fso100202=__fsc100201(__fsL100141);if(__fso100202&&(__fso100202.__r||__fso100202.__b||__fso100202.__c))return __fso100202;}else{var __fso100212=__fsc100211(__fsL100141);if(__fso100212&&(__fso100212.__r||__fso100212.__b||__fso100212.__c))return __fso100212;}
}
function __fsc100215(__fsL100141){
if(__fsL100141.a==="void-open"){var __fso100200=__fsc100199(__fsL100141);if(__fso100200&&(__fso100200.__r||__fso100200.__b||__fso100200.__c))return __fso100200;}else{var __fso100214=__fsc100213(__fsL100141);if(__fso100214&&(__fso100214.__r||__fso100214.__b||__fso100214.__c))return __fso100214;}
}
function __fsc100217(__fsL100141){
if(__fsL100141.a==="screen-close"){var __fso100198=__fsc100197(__fsL100141);if(__fso100198&&(__fso100198.__r||__fso100198.__b||__fso100198.__c))return __fso100198;}else{var __fso100216=__fsc100215(__fsL100141);if(__fso100216&&(__fso100216.__r||__fso100216.__b||__fso100216.__c))return __fso100216;}
}
function __fsc100219(__fsL100141){
if(__fsL100141.a==="screen-open"){var __fso100196=__fsc100195(__fsL100141);if(__fso100196&&(__fso100196.__r||__fso100196.__b||__fso100196.__c))return __fso100196;}else{var __fso100218=__fsc100217(__fsL100141);if(__fso100218&&(__fso100218.__r||__fso100218.__b||__fso100218.__c))return __fso100218;}
}
function __fsc100221(__fsL100141){
if(__fsL100141.a==="mem-clear"){var __fso100194=__fsc100193(__fsL100141);if(__fso100194&&(__fso100194.__r||__fso100194.__b||__fso100194.__c))return __fso100194;}else{var __fso100220=__fsc100219(__fsL100141);if(__fso100220&&(__fso100220.__r||__fso100220.__b||__fso100220.__c))return __fso100220;}
}
function __fsc100223(__fsL100141){
if(__fsL100141.a==="mem-pick"){var __fso100192=__fsc100191(__fsL100141);if(__fso100192&&(__fso100192.__r||__fso100192.__b||__fso100192.__c))return __fso100192;}else{var __fso100222=__fsc100221(__fsL100141);if(__fso100222&&(__fso100222.__r||__fso100222.__b||__fso100222.__c))return __fso100222;}
}
function __fsc100225(__fsL100141){
if(__fsL100141.a==="addon-sold"){var __fso100190=__fsc100189(__fsL100141);if(__fso100190&&(__fso100190.__r||__fso100190.__b||__fso100190.__c))return __fso100190;}else{var __fso100224=__fsc100223(__fsL100141);if(__fso100224&&(__fso100224.__r||__fso100224.__b||__fso100224.__c))return __fso100224;}
}
function __fsc100227(__fsL100141){
if(__fsL100141.a==="seed-apply"){var __fso100188=__fsc100187(__fsL100141);if(__fso100188&&(__fso100188.__r||__fso100188.__b||__fso100188.__c))return __fso100188;}else{var __fso100226=__fsc100225(__fsL100141);if(__fso100226&&(__fso100226.__r||__fso100226.__b||__fso100226.__c))return __fso100226;}
}
function __fsc100229(__fsL100141){
if(__fsL100141.a==="seed-open"){var __fso100186=__fsc100185(__fsL100141);if(__fso100186&&(__fso100186.__r||__fso100186.__b||__fso100186.__c))return __fso100186;}else{var __fso100228=__fsc100227(__fsL100141);if(__fso100228&&(__fso100228.__r||__fso100228.__b||__fso100228.__c))return __fso100228;}
}
function __fsc100231(__fsL100141){
if(__fsL100141.a==="spec-edit"){var __fso100184=__fsc100183(__fsL100141);if(__fso100184&&(__fso100184.__r||__fso100184.__b||__fso100184.__c))return __fso100184;}else{var __fso100230=__fsc100229(__fsL100141);if(__fso100230&&(__fso100230.__r||__fso100230.__b||__fso100230.__c))return __fso100230;}
}
function __fsc100233(__fsL100141){
if(__fsL100141.a==="spec-add"){var __fso100182=__fsc100181(__fsL100141);if(__fso100182&&(__fso100182.__r||__fso100182.__b||__fso100182.__c))return __fso100182;}else{var __fso100232=__fsc100231(__fsL100141);if(__fso100232&&(__fso100232.__r||__fso100232.__b||__fso100232.__c))return __fso100232;}
}
function __fsc100235(__fsL100141){
if(__fsL100141.a==="spec-qty"){var __fso100180=__fsc100179(__fsL100141);if(__fso100180&&(__fso100180.__r||__fso100180.__b||__fso100180.__c))return __fso100180;}else{var __fso100234=__fsc100233(__fsL100141);if(__fso100234&&(__fso100234.__r||__fso100234.__b||__fso100234.__c))return __fso100234;}
}
function __fsc100237(__fsL100141){
if(!__fsL100141.__up.mtOn())return {__r:1,v:undefined};
__fsL100141.actEl=(__fsL100141.e.target.closest?__fsL100141.e.target.closest("[data-act]"):null);
__fsL100141.act=(__fsL100141.actEl?__fsL100141.actEl.getAttribute("data-act"):"");
if(__fsL100141.act==="add-fast"){
  __fsL100141.d=(dishById(__fsL100141.actEl.getAttribute("data-id")));
  if(__fsL100141.d&&!__fsL100141.d.weighed&&!__fsL100141.d.combo){
   __fsL100141.e.stopPropagation();__fsL100141.e.preventDefault();
   if(__fsL100141.d.soldout){toast(__fsL100141.d.name+" 已售罄");return {__r:1,v:undefined};}
   __fsL100141.__up.mtSpecOpen(__fsL100141.d.id,"");return {__r:1,v:undefined};}}
if(__fsL100141.act==="cart-toggle"){
  __fsL100141.line=((S.fastCart||[]).filter(function(i){
   return i.key===__fsL100141.actEl.getAttribute("data-k")})[0]);
  if(__fsL100141.line&&__fsL100141.line.milkSpec){
   __fsL100141.e.stopPropagation();__fsL100141.e.preventDefault();
   __fsL100141.__up.mtSpecOpen(__fsL100141.line.dishId,__fsL100141.line.key);return {__r:1,v:undefined};}}
}
function __fsc100238(__fsL100141){
if(__fsL100141.act==="done-num"){
  __fsL100141.e.stopPropagation();__fsL100141.e.preventDefault();
  __fsL100141.dn=(parseInt(__fsL100141.actEl.getAttribute("data-num"),10));
  (S.queue||[]).forEach(function(q){
   if(q.num===__fsL100141.dn){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(__fsL100141.dn+" 号已取餐");return {__r:1,v:undefined};}
}
function __fsc100239(__fsL100141){
if(__fsL100141.act==="call-num"||__fsL100141.act==="pass-num"||__fsL100141.act==="recall"){
  __fsL100141.cn=(parseInt(__fsL100141.actEl.getAttribute("data-num"),10));
  setTimeout(function(){
   (S.queue||[]).forEach(function(q){
    if(q.num!==__fsL100141.cn)return;
    if(__fsL100141.act==="call-num"||__fsL100141.act==="recall"){
     if(q.state!=="done"){q.state="called";q.calledAtTs=Date.now()}}
    if(__fsL100141.act==="pass-num")q.state="passed"});
   save();
   var scr=document.getElementById("mtScreen");
   if(scr)scr.innerHTML=__fsL100141.__up.mtScreenHtml()},0)}
}
function __fsc100240(__fsL100141){
if(__fsL100141.act==="fast-hold"){
  __fsL100141.snap=({type:__fsL100141.__up.mtType(),memberId:S.milkMemberId||"",
   note:S.fastNote||"",holds:(S.holds||[]).map(function(h){return h.id})});
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return __fsL100141.snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.orderType=__fsL100141.snap.type;nh.memberId=__fsL100141.snap.memberId;
    nh.fastNote=__fsL100141.snap.note;S.milkMemberId="";save()}},0)}
}
function __fsc100241(__fsL100141){
if(__fsL100141.act==="hold-resume"){
  __fsL100141.hid=(__fsL100141.actEl.getAttribute("data-id"));
  __fsL100141.hd=((S.holds||[]).filter(function(h){return h.id===__fsL100141.hid})[0]);
  if(__fsL100141.hd&&__fsL100141.hd.fast)setTimeout(function(){
   if(__fsL100141.hd.orderType)S.fastOrderType=__fsL100141.hd.orderType;
   if(__fsL100141.hd.memberId)S.milkMemberId=__fsL100141.hd.memberId;
   if(__fsL100141.hd.fastNote!=null)S.fastNote=__fsL100141.hd.fastNote;
   save();render()},0)}
__fsL100141.el=(__fsL100141.e.target.closest?__fsL100141.e.target.closest("[data-mt-act]"):null);
if(!__fsL100141.el)return {__r:1,v:undefined};
__fsL100141.a=(__fsL100141.el.getAttribute("data-mt-act"));
__fsL100141.e.stopPropagation();
__fsL100141.e.preventDefault();
}
function __fsc100242(__fsL100141){
if(__fsL100141.a==="spec-opt"){var __fso100178=__fsc100177(__fsL100141);if(__fso100178&&(__fso100178.__r||__fso100178.__b||__fso100178.__c))return __fso100178;}else{var __fso100236=__fsc100235(__fsL100141);if(__fso100236&&(__fso100236.__r||__fso100236.__b||__fso100236.__c))return __fso100236;}
}
function __fsd100176(Lup,__this,__args,e){var __fsL100141={__up:Lup,__this:__this,__args:__args};__fsL100141.e=e;var __hs=[__fsc100237,__fsc100238,__fsc100239,__fsc100240,__fsc100241,__fsc100242];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsp100175(__fsL100141){return (function (e){return __fsd100176(__fsL100141,this,arguments,e)})}
function __fsc100245(__fsL100141){
__fsL100141.type=(__fsL100141.__up.mtType());
co.mtOrderType=__fsL100141.type;
if(S.milkMemberId&&memberById(S.milkMemberId)&&!co.memberId){
    co.memberId=S.milkMemberId;
    __fsL100141.hb=(document.getElementById("memBar-co"));
    if(__fsL100141.hb)__fsL100141.hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    __fsL100141.discEl=(document.getElementById("co-disc"));
    if(__fsL100141.discEl)__fsL100141.discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    __fsL100141.cw=(document.getElementById("co-coupon-wrap"));
    if(__fsL100141.cw)__fsL100141.cw.innerHTML=coCouponHtml()}
__fsL100141.fee=(__fsL100141.__up.mtPackFee(__fsL100141.order));
__fsL100141.pk=(document.getElementById("co-pack"));
if(__fsL100141.pk){__fsL100141.pk.value=__fsL100141.fee;co._packAuto=__fsL100141.fee;
    __fsL100141.lab=(__fsL100141.pk.closest("label"));
    if(__fsL100141.lab&&!__fsL100141.lab.querySelector(".mt-pack-hint")){
     __fsL100141.hint=(document.createElement("span"));
     __fsL100141.hint.className="muted mt-pack-hint";
     __fsL100141.hint.textContent=__fsL100141.type==="堂食"?"堂食不收打包费":__fsL100141.type+"打包费";
     __fsL100141.lab.appendChild(__fsL100141.hint)}}
["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
__fsL100141.head=(document.querySelector("#modalBox .co-head h2"));
}
function __fsc100246(__fsL100141){
if(__fsL100141.head&&__fsL100141.head.textContent.indexOf(__fsL100141.type)<0)
    __fsL100141.head.textContent=__fsL100141.head.textContent+" · "+__fsL100141.type;
__fsL100141.noteEl=(document.getElementById("co-note"));
if(__fsL100141.noteEl)__fsL100141.noteEl.value=__fsL100141.type+(S.fastNote?" · "+S.fastNote:"");
if(typeof coRecalc==="function")coRecalc();
}
function __fsc100248(__fsL100141){
if(__fsL100141.__up.mtOn()&&__fsL100141.ctx==="fast"&&typeof co!=="undefined"&&co){var __fso100247=__fsc100245(__fsL100141);if(!__fso100247)__fso100247=__fsc100246(__fsL100141);if(__fso100247&&(__fso100247.__r||__fso100247.__b||__fso100247.__c))return __fso100247;}
}
function __fsc100251(__fsL100141){
console.error("mt checkout",__fsL100141.e)
}
function __fsc100253(__fsL100141){
__fsL100141.r=(__fsL100141.__up._checkoutModal.apply(__fsL100141.__this,__fsL100141.__args));
try{var __fso100249=__fsc100248(__fsL100141);if(__fso100249&&(__fso100249.__r||__fso100249.__b||__fso100249.__c))return __fso100249;}catch(__fse100250){__fsL100141.e=__fse100250;var __fso100252=__fsc100251(__fsL100141);if(__fso100252&&(__fso100252.__r||__fso100252.__b||__fso100252.__c))return __fso100252;}
return {__r:1,v:(__fsL100141.r)};
}
function __fsd100244(Lup,__this,__args,order,ctx,label,deposit,tableId,holdId){var __fsL100141={__up:Lup,__this:__this,__args:__args};__fsL100141.order=order;__fsL100141.ctx=ctx;__fsL100141.label=label;__fsL100141.deposit=deposit;__fsL100141.tableId=tableId;__fsL100141.holdId=holdId;var __hs=[__fsc100253];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsp100243(__fsL100141){return (function (order,ctx,label,deposit,tableId,holdId){return __fsd100244(__fsL100141,this,arguments,order,ctx,label,deposit,tableId,holdId)})}
function __fsc100256(__fsL100141){
__fsL100141.bill=(S.bills[0]);
__fsL100141.bill.orderType=__fsL100141.type;
__fsL100141.bill.queueLabel=__fsL100141.__up.mtLabel(__fsL100141.bill.queueNum,__fsL100141.type);
__fsL100141.bill.milkCups=__fsL100141.__up.mtCups(__fsL100141.bill.items||[]);
__fsL100141.bill.milkAddonAmt=__fsL100141.__up.mtR2((__fsL100141.bill.items||[]).reduce(function(s,i){
    return s+(i.status!=="returned"?(i._addonInPrice||0)*i.qty:0)},0));
__fsL100141.q=((S.queue||[]).filter(function(x){return x.billId===__fsL100141.bill.id})[0]);
if(__fsL100141.q){__fsL100141.q.orderType=__fsL100141.type;__fsL100141.q.numLabel=__fsL100141.bill.queueLabel;
    __fsL100141.q.state="making";__fsL100141.q.createdAt=Date.now();__fsL100141.q.bizDate=today();
    __fsL100141.q.itemsDetail=(__fsL100141.bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,note:i.note||""}})}
S.milkMemberId="";
save();
render();
showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · '+esc(__fsL100141.type)+'</div>'
    +'<div style="font-size:84px;font-weight:800;line-height:1.2">'
    +esc(__fsL100141.bill.queueLabel)+' 号</div>'
    +'<div style="font-size:18px">实收 '+money(__fsL100141.bill.paid)+' · '+esc(__fsL100141.bill.method||"")
    +(__fsL100141.bill.change>0?' · 找零 '+money(__fsL100141.bill.change):"")+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功")>=0
     &&mb.textContent.indexOf(__fsL100141.bill.queueLabel+" 号")>=0)closeModal()},3000);
}
function __fsc100258(__fsL100141){
if(__fsL100141.isMt&&(S.bills||[]).length>__fsL100141.before&&S.bills[0]
   &&S.bills[0].id!==__fsL100141.beforeId){var __fso100257=__fsc100256(__fsL100141);if(__fso100257&&(__fso100257.__r||__fso100257.__b||__fso100257.__c))return __fso100257;}
}
function __fsc100261(__fsL100141){
console.error("mt finish",__fsL100141.e)
}
function __fsc100263(__fsL100141){
__fsL100141.isMt=(__fsL100141.__up.mtOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast");
__fsL100141.type=(__fsL100141.isMt?__fsL100141.__up.mtType():"");__fsL100141.before=(__fsL100141.isMt?(S.bills||[]).length:0);
__fsL100141.beforeId=(__fsL100141.isMt&&S.bills[0]?S.bills[0].id:"");
if(__fsL100141.isMt)__fsL100141.__up.mtEnsureDay();
__fsL100141.r=(__fsL100141.__up._finish.apply(__fsL100141.__this,__fsL100141.__args));
}
function __fsc100264(__fsL100141){
try{var __fso100259=__fsc100258(__fsL100141);if(__fso100259&&(__fso100259.__r||__fso100259.__b||__fso100259.__c))return __fso100259;}catch(__fse100260){__fsL100141.e=__fse100260;var __fso100262=__fsc100261(__fsL100141);if(__fso100262&&(__fso100262.__r||__fso100262.__b||__fso100262.__c))return __fso100262;}
return {__r:1,v:(__fsL100141.r)};
}
function __fsd100255(Lup,__this,__args){var __fsL100141={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100263,__fsc100264];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100141);if(__o&&__o.__r)return __o.v}}
function __fsp100254(__fsL100141){return (function (){return __fsd100255(__fsL100141,this,arguments)})}
function __fsc100265(__fsL100141){
__fsL100141.MT_ADDONS_DEF=([["珍珠",3],["椰果",3],["布丁",3],["奶盖",4],["芋圆",3],["红豆",3]]);
__fsL100141.MT_HIDE_VIEWS=(["biz","reserve","call","bakery"]);
__fsL100141.MT_HIDE_RE=(/桌台|桌码|等位|预订|烘焙|换货|咖啡|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁/);
__fsL100141.MT_COFFEE_CATS=(["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"]);
__fsL100141.MT_OTHER_CATS=(["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料"].concat(__fsL100141.MT_COFFEE_CATS));
__fsL100141._globalSearchIndex=(window.globalSearchIndex);
if(typeof __fsL100141._globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=__fsL100141._globalSearchIndex.apply(this,arguments);
  if(!__fsL100141.mtOn())return idx;
  return idx.filter(function(x){
   if(__fsL100141.MT_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   if(__fsL100141.MT_HIDE_RE.test((x.name||"")+" "+(x.sub||"")))return false;
   return true})};
__fsL100141._mtSpec=(null);
__fsL100141.MT_SEED=([
 ["经典奶茶",[["珍珠奶茶",8],["椰果奶茶",8],["红豆奶茶",9],["布丁奶茶",9],["黑糖珍珠奶茶",12]]],
 ["鲜果茶",[["柠檬水",6],["百香果茶",10],["杨枝甘露",14],["草莓果茶",12],["青提果茶",12]]],
 ["纯茶",[["四季春茶",7],["茉莉绿茶",7],["红茶",6]]],
 ["奶盖茶",[["芝士奶盖红茶",13],["芝士奶盖绿茶",13]]],
 ["冰淇淋",[["冰淇淋",3],["圣代",6]]],
 ["小吃",[["爆米花",6],["薯条",8]]]]);
}
