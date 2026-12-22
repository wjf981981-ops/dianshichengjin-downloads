function __fsc100309(__fsL100273){
__fsL100273.cfSeedPlan=function cfSeedPlan(){
 var newCats=[],newDishes=[];
 __fsL100273.CF_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="cf-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}};
__fsL100273.cfSeedOpen=function cfSeedOpen(){
 var p=__fsL100273.cfSeedPlan();
 showModal("<h2>一键套用咖啡分类</h2>"
  +'<div class="card"><div>分类：'+__fsL100273.CF_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、饮品 <b>'
  +p.newDishes.length+'</b> 杯（示例价，会员价=原价-2，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、饮品、价格一律不覆盖、不删除；'
  +'套用后点单页只显示咖啡分类，其他业态菜品数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cf-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)};
__fsL100273.cfSeedApply=function cfSeedApply(){
 var p=__fsL100273.cfSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,d.price-2),cost:Math.round(d.price*0.3*10)/10,
   soldout:false,stock:99})});
 S.coffeeSeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("咖啡分类已套用：新增分类 "+p.newCats.length+"、饮品 "+p.newDishes.length)};
__fsL100273.cfMember=function cfMember(){return S.coffeeMemberId?memberById(S.coffeeMemberId):null};
}
function __fsc100310(__fsL100273){
__fsL100273.cfMemBarHtml=function cfMemBarHtml(){
 var m=__fsL100273.cfMember();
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
  +'</div><div id="cfMemRes"></div></div>'};
__fsL100273.cfDecorate=function cfDecorate(){return __fsd100291(__fsL100273,this,arguments)};
}
function __fsc100311(__fsL100273){
__fsL100273.cfQueuePanelHtml=function cfQueuePanelHtml(){
 if(!__fsL100273.cfOn())return"";
 __fsL100273.cfEnsureDay();
 var list=__fsL100273.cfPending().slice().sort(function(a,b){return a.num-b.num});
 var c=__fsL100273.cfCfg(),now=Date.now();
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
   +__fsL100273.cfStateText(q.state)+'</span>'
   +'<span class="muted">'+esc(q.time||"")+(mins?" · "+mins+"分钟":"")
   +(q.pickupLabel?" · 预约 "+esc(q.pickupLabel):"")
   +(over?" · 超时":"")+'</span>'
   +'<button class="btn" data-cf-act="label-open" data-num="'+q.num+'">杯贴</button>'
   +'<span class="grow"></span>'+btns
   +(q.items?'<div class="muted" style="width:100%">'+esc(q.items)+'</div>':"")
   +'</div>'}).join("");
 return h+'</div>'};
}
function __fsc100312(__fsL100273){
__fsL100273.cfScreenHtml=function cfScreenHtml(){
 __fsL100273.cfSyncQueue();
 var making=__fsL100273.cfPending().filter(function(q){return q.state==="making"});
 var ready=__fsL100273.cfPending().filter(function(q){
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
  +'<div class="cf-screen-foot">KDS未接通 · 出杯状态由收银端维护</div>'};
__fsL100273.cfScreenOpen=function cfScreenOpen(){
 __fsL100273.cfScreenClose();
 var el=document.createElement("div");
 el.id="cfScreen";el.className="cf-screen";
 el.innerHTML=__fsL100273.cfScreenHtml();
 document.body.appendChild(el);
 __fsL100273._cfScreenTimer=setInterval(function(){
  var s=document.getElementById("cfScreen");
  if(!s){__fsL100273.cfScreenClose();return}
  s.innerHTML=__fsL100273.cfScreenHtml()},2000)};
__fsL100273.cfScreenClose=function cfScreenClose(){
 if(__fsL100273._cfScreenTimer){clearInterval(__fsL100273._cfScreenTimer);__fsL100273._cfScreenTimer=null}
 var s=document.getElementById("cfScreen");if(s)s.remove()};
__fsL100273.cfLabelOpen=function cfLabelOpen(num){return __fsd100296(__fsL100273,this,arguments,num)};
__fsL100273.cfVoidOpen=function cfVoidOpen(){
 showModal("<h2>退单 · 输取咖号</h2>"
  +'<div class="row"><input id="cf-void-num" class="grow" inputmode="numeric"'
  +' placeholder="取咖号（如 3 或 外3）" style="height:56px;font-size:22px">'
  +'<button class="btn pri big" data-cf-act="void-search">查找</button></div>'
  +'<div id="cfVoidRes" style="margin-top:12px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("cf-void-num");if(inp)inp.focus()};
__fsL100273.cfVoidSearch=function cfVoidSearch(){return __fsd100299(__fsL100273,this,arguments)};
}
function __fsc100313(__fsL100273){
__fsL100273.cfSummary=function cfSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var by={"堂食":{n:0,amt:0},"外带":{n:0,amt:0},"自取":{n:0,amt:0}};
 var cups=0,addonAmt=0;
 bills.forEach(function(b){
  var t=by[b.orderType]?b.orderType:"堂食";
  by[t].n++;by[t].amt=__fsL100273.cfR2(by[t].amt+(b.paid||0));
  cups+=b.coffeeCups||__fsL100273.cfCups(b.items||[]);
  addonAmt=__fsL100273.cfR2(addonAmt+(b.coffeeAddonAmt||0))});
 var pend=__fsL100273.cfPending();
 return{by:by,orders:bills.length,cups:cups,addonAmt:addonAmt,
  unpicked:pend.length,
  making:pend.filter(function(q){return q.state==="making"}).length,
  holds:(S.holds||[]).length}};
__fsL100273.cfSummaryHtml=function cfSummaryHtml(){
 var s=__fsL100273.cfSummary();
 return '<div class="card cf-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">咖啡交班检查</h3>'
  +["堂食","外带","自取"].map(function(t){
   return '<div class="cc-row"><span>'+t+' '+s.by[t].n+' 单</span><b>'
    +money(s.by[t].amt)+'</b></div>'}).join("")
  +'<div class="cc-row"><span>今日出杯 '+s.cups+' 杯 · 规格加料金额</span><b>'
  +money(s.addonAmt)+'</b></div>'
  +'<div class="cc-row"><span>未取咖 '+s.unpicked+' 单（制作中 '+s.making
  +' 单）· 挂单 '+s.holds+' 单</span><b>'
  +(s.unpicked?'<span style="color:#b42318">交班前确认</span>':"无")+'</b></div></div>'};
}
function __fsc100316(__fsL100273){
__fsL100273.gk=(__fsL100273.el.getAttribute("data-g"));__fsL100273.n=(__fsL100273.el.getAttribute("data-n"));
__fsL100273.g=(__fsL100273.__up.cfGroups().filter(function(x){return x.key===__fsL100273.gk})[0]);
if(__fsL100273.g.multi){__fsL100273.arr=(__fsL100273.__up._cfSpec.sel[__fsL100273.gk]||[]);__fsL100273.ix=(__fsL100273.arr.indexOf(__fsL100273.n));
   if(__fsL100273.ix>=0)__fsL100273.arr.splice(__fsL100273.ix,1);else __fsL100273.arr.push(__fsL100273.n);
   __fsL100273.__up._cfSpec.sel[__fsL100273.gk]=__fsL100273.arr}
  else __fsL100273.__up._cfSpec.sel[__fsL100273.gk]=(__fsL100273.__up._cfSpec.sel[__fsL100273.gk]===__fsL100273.n)?"":__fsL100273.n;
__fsL100273.__up.cfSpecRender()
}
function __fsc100318(__fsL100273){
__fsL100273.__up._cfSpec.qty=Math.max(1,Math.min(99,__fsL100273.__up._cfSpec.qty+(+__fsL100273.el.getAttribute("data-d"))));
__fsL100273.__up.cfSpecRender()
}
function __fsc100320(__fsL100273){
__fsL100273.__up.cfSpecAdd();
}
function __fsc100322(__fsL100273){
__fsL100273.l2=((S.fastCart||[]).filter(function(i){
   return i.key===__fsL100273.el.getAttribute("data-k")})[0]);
if(__fsL100273.l2)__fsL100273.__up.cfSpecOpen(__fsL100273.l2.dishId,__fsL100273.l2.key)
}
function __fsc100324(__fsL100273){
__fsL100273.__up.cfSeedOpen();
}
function __fsc100326(__fsL100273){
__fsL100273.__up.cfSeedApply();
}
function __fsc100328(__fsL100273){
__fsL100273.ad=(__fsL100273.__up.cfCfg().addons[+__fsL100273.el.getAttribute("data-i")]);
if(__fsL100273.ad){__fsL100273.ad.soldout=!__fsL100273.ad.soldout;save();render();
   toast(__fsL100273.ad.name+(__fsL100273.ad.soldout?" 已沽清，选配里禁用":" 已恢复"))}
}
function __fsc100330(__fsL100273){
S.coffeeMemberId=__fsL100273.el.getAttribute("data-id");
save();
render();
__fsL100273.m=(__fsL100273.__up.cfMember());
if(__fsL100273.m)toast("已绑会员："+__fsL100273.m.name)
}
function __fsc100332(__fsL100273){
S.coffeeMemberId="";
save();
render()
}
function __fsc100334(__fsL100273){
S.coffeePickupMin=+__fsL100273.el.getAttribute("data-m")||0;
save();
render();
toast(S.coffeePickupMin?"预约取咖：预计 "+__fsL100273.__up.cfTimeLabel(__fsL100273.__up.cfPickupAt()):"现在取咖")
}
function __fsc100336(__fsL100273){
__fsL100273.__up.cfLabelOpen(parseInt(__fsL100273.el.getAttribute("data-num"),10));
}
function __fsc100338(__fsL100273){
__fsL100273.__up.cfScreenOpen();
}
function __fsc100340(__fsL100273){
__fsL100273.__up.cfScreenClose();
}
function __fsc100342(__fsL100273){
__fsL100273.__up.cfVoidOpen();
}
function __fsc100344(__fsL100273){
__fsL100273.__up.cfVoidSearch();
}
function __fsc100346(__fsL100273){
__fsL100273.reason=((document.getElementById("cf-void-reason")||{}).value||"");
S._cfVoidReason=__fsL100273.reason;
save();
__fsL100273.bill=((S.bills||[]).filter(function(b){
   return b.id===__fsL100273.el.getAttribute("data-id")})[0]);
if(__fsL100273.bill)billVoidModal(__fsL100273.bill)
}
function __fsc100348(__fsL100273){
__fsL100273.rn=(parseInt(__fsL100273.el.getAttribute("data-num"),10));
(S.queue||[]).forEach(function(q){
   if(q.num===__fsL100273.rn&&q.state==="making"){
    q.state="ready";q.readyAt=Date.now()}});
save();
render();
toast(__fsL100273.rn+" 号已出杯，可叫号")
}
function __fsc100350(__fsL100273){
if(__fsL100273.a==="queue-done"){
  __fsL100273.qn2=(parseInt(__fsL100273.el.getAttribute("data-num"),10));
  (S.queue||[]).forEach(function(q){
   if(q.num===__fsL100273.qn2){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(__fsL100273.qn2+" 号已取咖")}
 else if(__fsL100273.a==="queue-search"){
  __fsL100273.qv=(parseInt(String((document.getElementById("cf-q-search")||{}).value||"")
   .replace(/[^0-9]/g,""),10));
  __fsL100273.row=(document.getElementById("cf-q-"+__fsL100273.qv));
  if(__fsL100273.row){__fsL100273.row.scrollIntoView({behavior:"smooth",block:"center"});
   __fsL100273.row.classList.add("cf-highlight");
   setTimeout(function(){__fsL100273.row.classList.remove("cf-highlight")},2000)}
  else toast("待取咖里没有 "+__fsL100273.qv+" 号")}
 else if(__fsL100273.a==="cfg-save"){
  __fsL100273.c=(__fsL100273.__up.cfCfg());
  __fsL100273.c.packMode=(document.getElementById("cf-pack-mode")||{}).value||"perCupDish";
  save();render();toast("咖啡规则已保存")}
}
function __fsc100352(__fsL100273){
if(__fsL100273.a==="queue-ready"){var __fso100349=__fsc100348(__fsL100273);if(__fso100349&&(__fso100349.__r||__fso100349.__b||__fso100349.__c))return __fso100349;}else{var __fso100351=__fsc100350(__fsL100273);if(__fso100351&&(__fso100351.__r||__fso100351.__b||__fso100351.__c))return __fso100351;}
}
function __fsc100354(__fsL100273){
if(__fsL100273.a==="void-go"){var __fso100347=__fsc100346(__fsL100273);if(__fso100347&&(__fso100347.__r||__fso100347.__b||__fso100347.__c))return __fso100347;}else{var __fso100353=__fsc100352(__fsL100273);if(__fso100353&&(__fso100353.__r||__fso100353.__b||__fso100353.__c))return __fso100353;}
}
function __fsc100356(__fsL100273){
if(__fsL100273.a==="void-search"){var __fso100345=__fsc100344(__fsL100273);if(__fso100345&&(__fso100345.__r||__fso100345.__b||__fso100345.__c))return __fso100345;}else{var __fso100355=__fsc100354(__fsL100273);if(__fso100355&&(__fso100355.__r||__fso100355.__b||__fso100355.__c))return __fso100355;}
}
function __fsc100358(__fsL100273){
if(__fsL100273.a==="void-open"){var __fso100343=__fsc100342(__fsL100273);if(__fso100343&&(__fso100343.__r||__fso100343.__b||__fso100343.__c))return __fso100343;}else{var __fso100357=__fsc100356(__fsL100273);if(__fso100357&&(__fso100357.__r||__fso100357.__b||__fso100357.__c))return __fso100357;}
}
function __fsc100360(__fsL100273){
if(__fsL100273.a==="screen-close"){var __fso100341=__fsc100340(__fsL100273);if(__fso100341&&(__fso100341.__r||__fso100341.__b||__fso100341.__c))return __fso100341;}else{var __fso100359=__fsc100358(__fsL100273);if(__fso100359&&(__fso100359.__r||__fso100359.__b||__fso100359.__c))return __fso100359;}
}
function __fsc100362(__fsL100273){
if(__fsL100273.a==="screen-open"){var __fso100339=__fsc100338(__fsL100273);if(__fso100339&&(__fso100339.__r||__fso100339.__b||__fso100339.__c))return __fso100339;}else{var __fso100361=__fsc100360(__fsL100273);if(__fso100361&&(__fso100361.__r||__fso100361.__b||__fso100361.__c))return __fso100361;}
}
function __fsc100364(__fsL100273){
if(__fsL100273.a==="label-open"){var __fso100337=__fsc100336(__fsL100273);if(__fso100337&&(__fso100337.__r||__fso100337.__b||__fso100337.__c))return __fso100337;}else{var __fso100363=__fsc100362(__fsL100273);if(__fso100363&&(__fso100363.__r||__fso100363.__b||__fso100363.__c))return __fso100363;}
}
function __fsc100366(__fsL100273){
if(__fsL100273.a==="pickup"){var __fso100335=__fsc100334(__fsL100273);if(__fso100335&&(__fso100335.__r||__fso100335.__b||__fso100335.__c))return __fso100335;}else{var __fso100365=__fsc100364(__fsL100273);if(__fso100365&&(__fso100365.__r||__fso100365.__b||__fso100365.__c))return __fso100365;}
}
function __fsc100368(__fsL100273){
if(__fsL100273.a==="mem-clear"){var __fso100333=__fsc100332(__fsL100273);if(__fso100333&&(__fso100333.__r||__fso100333.__b||__fso100333.__c))return __fso100333;}else{var __fso100367=__fsc100366(__fsL100273);if(__fso100367&&(__fso100367.__r||__fso100367.__b||__fso100367.__c))return __fso100367;}
}
function __fsc100370(__fsL100273){
if(__fsL100273.a==="mem-pick"){var __fso100331=__fsc100330(__fsL100273);if(__fso100331&&(__fso100331.__r||__fso100331.__b||__fso100331.__c))return __fso100331;}else{var __fso100369=__fsc100368(__fsL100273);if(__fso100369&&(__fso100369.__r||__fso100369.__b||__fso100369.__c))return __fso100369;}
}
function __fsc100372(__fsL100273){
if(__fsL100273.a==="addon-sold"){var __fso100329=__fsc100328(__fsL100273);if(__fso100329&&(__fso100329.__r||__fso100329.__b||__fso100329.__c))return __fso100329;}else{var __fso100371=__fsc100370(__fsL100273);if(__fso100371&&(__fso100371.__r||__fso100371.__b||__fso100371.__c))return __fso100371;}
}
function __fsc100374(__fsL100273){
if(__fsL100273.a==="seed-apply"){var __fso100327=__fsc100326(__fsL100273);if(__fso100327&&(__fso100327.__r||__fso100327.__b||__fso100327.__c))return __fso100327;}else{var __fso100373=__fsc100372(__fsL100273);if(__fso100373&&(__fso100373.__r||__fso100373.__b||__fso100373.__c))return __fso100373;}
}
function __fsc100376(__fsL100273){
if(__fsL100273.a==="seed-open"){var __fso100325=__fsc100324(__fsL100273);if(__fso100325&&(__fso100325.__r||__fso100325.__b||__fso100325.__c))return __fso100325;}else{var __fso100375=__fsc100374(__fsL100273);if(__fso100375&&(__fso100375.__r||__fso100375.__b||__fso100375.__c))return __fso100375;}
}
function __fsc100378(__fsL100273){
if(__fsL100273.a==="spec-edit"){var __fso100323=__fsc100322(__fsL100273);if(__fso100323&&(__fso100323.__r||__fso100323.__b||__fso100323.__c))return __fso100323;}else{var __fso100377=__fsc100376(__fsL100273);if(__fso100377&&(__fso100377.__r||__fso100377.__b||__fso100377.__c))return __fso100377;}
}
function __fsc100380(__fsL100273){
if(__fsL100273.a==="spec-add"){var __fso100321=__fsc100320(__fsL100273);if(__fso100321&&(__fso100321.__r||__fso100321.__b||__fso100321.__c))return __fso100321;}else{var __fso100379=__fsc100378(__fsL100273);if(__fso100379&&(__fso100379.__r||__fso100379.__b||__fso100379.__c))return __fso100379;}
}
function __fsc100382(__fsL100273){
if(__fsL100273.a==="spec-qty"){var __fso100319=__fsc100318(__fsL100273);if(__fso100319&&(__fso100319.__r||__fso100319.__b||__fso100319.__c))return __fso100319;}else{var __fso100381=__fsc100380(__fsL100273);if(__fso100381&&(__fso100381.__r||__fso100381.__b||__fso100381.__c))return __fso100381;}
}
function __fsc100384(__fsL100273){
if(!__fsL100273.__up.cfOn())return {__r:1,v:undefined};
__fsL100273.actEl=(__fsL100273.e.target.closest?__fsL100273.e.target.closest("[data-act]"):null);
__fsL100273.act=(__fsL100273.actEl?__fsL100273.actEl.getAttribute("data-act"):"");
if(__fsL100273.act==="add-fast"){
  __fsL100273.d=(dishById(__fsL100273.actEl.getAttribute("data-id")));
  if(__fsL100273.d&&!__fsL100273.d.weighed&&!__fsL100273.d.combo&&__fsL100273.__up.CF_DRINK_CATS.indexOf(__fsL100273.d.cat)>=0){
   __fsL100273.e.stopPropagation();__fsL100273.e.preventDefault();
   if(__fsL100273.d.soldout){toast(__fsL100273.d.name+" 已售罄");return {__r:1,v:undefined};}
   __fsL100273.__up.cfSpecOpen(__fsL100273.d.id,"");return {__r:1,v:undefined};}}
if(__fsL100273.act==="cart-toggle"){
  __fsL100273.line=((S.fastCart||[]).filter(function(i){
   return i.key===__fsL100273.actEl.getAttribute("data-k")})[0]);
  if(__fsL100273.line&&__fsL100273.line.coffeeSpec){
   __fsL100273.e.stopPropagation();__fsL100273.e.preventDefault();
   __fsL100273.__up.cfSpecOpen(__fsL100273.line.dishId,__fsL100273.line.key);return {__r:1,v:undefined};}}
}
function __fsc100385(__fsL100273){
if(__fsL100273.act==="done-num"){
  __fsL100273.e.stopPropagation();__fsL100273.e.preventDefault();
  __fsL100273.dn=(parseInt(__fsL100273.actEl.getAttribute("data-num"),10));
  (S.queue||[]).forEach(function(q){
   if(q.num===__fsL100273.dn){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(__fsL100273.dn+" 号已取咖");return {__r:1,v:undefined};}
}
function __fsc100386(__fsL100273){
if(__fsL100273.act==="call-num"||__fsL100273.act==="pass-num"||__fsL100273.act==="recall"){
  __fsL100273.cn=(parseInt(__fsL100273.actEl.getAttribute("data-num"),10));
  setTimeout(function(){
   (S.queue||[]).forEach(function(q){
    if(q.num!==__fsL100273.cn)return;
    if(__fsL100273.act==="call-num"||__fsL100273.act==="recall"){
     if(q.state!=="done"){q.state="called";q.calledAtTs=Date.now()}}
    if(__fsL100273.act==="pass-num")q.state="passed"});
   save();
   var scr=document.getElementById("cfScreen");
   if(scr)scr.innerHTML=__fsL100273.__up.cfScreenHtml()},0)}
}
function __fsc100387(__fsL100273){
if(__fsL100273.act==="fast-hold"){
  __fsL100273.snap=({type:__fsL100273.__up.cfType(),memberId:S.coffeeMemberId||"",pickupMin:__fsL100273.__up.cfPickupMin(),
   note:S.fastNote||"",holds:(S.holds||[]).map(function(h){return h.id})});
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return __fsL100273.snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.orderType=__fsL100273.snap.type;nh.memberId=__fsL100273.snap.memberId;
    nh.fastNote=__fsL100273.snap.note;nh.pickupMin=__fsL100273.snap.pickupMin;S.coffeeMemberId="";S.coffeePickupMin=0;save()}},0)}
}
function __fsc100388(__fsL100273){
if(__fsL100273.act==="hold-resume"){
  __fsL100273.hid=(__fsL100273.actEl.getAttribute("data-id"));
  __fsL100273.hd=((S.holds||[]).filter(function(h){return h.id===__fsL100273.hid})[0]);
  if(__fsL100273.hd&&__fsL100273.hd.fast)setTimeout(function(){
   if(__fsL100273.hd.orderType)S.fastOrderType=__fsL100273.hd.orderType;
   if(__fsL100273.hd.memberId)S.coffeeMemberId=__fsL100273.hd.memberId;
   if(__fsL100273.hd.fastNote!=null)S.fastNote=__fsL100273.hd.fastNote;
   if(__fsL100273.hd.pickupMin!=null)S.coffeePickupMin=__fsL100273.hd.pickupMin;
   save();render()},0)}
__fsL100273.el=(__fsL100273.e.target.closest?__fsL100273.e.target.closest("[data-cf-act]"):null);
if(!__fsL100273.el)return {__r:1,v:undefined};
__fsL100273.a=(__fsL100273.el.getAttribute("data-cf-act"));
__fsL100273.e.stopPropagation();
__fsL100273.e.preventDefault();
}
function __fsc100389(__fsL100273){
if(__fsL100273.a==="spec-opt"){var __fso100317=__fsc100316(__fsL100273);if(__fso100317&&(__fso100317.__r||__fso100317.__b||__fso100317.__c))return __fso100317;}else{var __fso100383=__fsc100382(__fsL100273);if(__fso100383&&(__fso100383.__r||__fso100383.__b||__fso100383.__c))return __fso100383;}
}
function __fsd100315(Lup,__this,__args,e){var __fsL100273={__up:Lup,__this:__this,__args:__args};__fsL100273.e=e;var __hs=[__fsc100384,__fsc100385,__fsc100386,__fsc100387,__fsc100388,__fsc100389];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsp100314(__fsL100273){return (function (e){return __fsd100315(__fsL100273,this,arguments,e)})}
function __fsc100392(__fsL100273){
__fsL100273.type=(__fsL100273.__up.cfType());
co.cfOrderType=__fsL100273.type;
if(S.coffeeMemberId&&memberById(S.coffeeMemberId)&&!co.memberId){
    co.memberId=S.coffeeMemberId;
    __fsL100273.hb=(document.getElementById("memBar-co"));
    if(__fsL100273.hb)__fsL100273.hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    __fsL100273.discEl=(document.getElementById("co-disc"));
    if(__fsL100273.discEl)__fsL100273.discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    __fsL100273.cw=(document.getElementById("co-coupon-wrap"));
    if(__fsL100273.cw)__fsL100273.cw.innerHTML=coCouponHtml()}
__fsL100273.fee=(__fsL100273.__up.cfPackFee(__fsL100273.order));
__fsL100273.pk=(document.getElementById("co-pack"));
if(__fsL100273.pk){__fsL100273.pk.value=__fsL100273.fee;co._packAuto=__fsL100273.fee;
    __fsL100273.lab=(__fsL100273.pk.closest("label"));
    if(__fsL100273.lab&&!__fsL100273.lab.querySelector(".cf-pack-hint")){
     __fsL100273.hint=(document.createElement("span"));
     __fsL100273.hint.className="muted cf-pack-hint";
     __fsL100273.hint.textContent=__fsL100273.type==="堂食"?"堂食不收打包费":__fsL100273.type+"打包费";
     __fsL100273.lab.appendChild(__fsL100273.hint)}}
["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
__fsL100273.head=(document.querySelector("#modalBox .co-head h2"));
}
function __fsc100393(__fsL100273){
if(__fsL100273.head&&__fsL100273.head.textContent.indexOf(__fsL100273.type)<0)
    __fsL100273.head.textContent=__fsL100273.head.textContent+" · "+__fsL100273.type;
__fsL100273.noteEl=(document.getElementById("co-note"));
if(__fsL100273.noteEl)__fsL100273.noteEl.value=__fsL100273.type
    +(__fsL100273.__up.cfPickupMin()?" · 预约取咖 "+__fsL100273.__up.cfTimeLabel(__fsL100273.__up.cfPickupAt()):"")
    +(S.fastNote?" · "+S.fastNote:"");
if(typeof coRecalc==="function")coRecalc();
}
function __fsc100395(__fsL100273){
if(__fsL100273.__up.cfOn()&&__fsL100273.ctx==="fast"&&typeof co!=="undefined"&&co){var __fso100394=__fsc100392(__fsL100273);if(!__fso100394)__fso100394=__fsc100393(__fsL100273);if(__fso100394&&(__fso100394.__r||__fso100394.__b||__fso100394.__c))return __fso100394;}
}
function __fsc100398(__fsL100273){
console.error("cf checkout",__fsL100273.e)
}
function __fsc100400(__fsL100273){
__fsL100273.r=(__fsL100273.__up._checkoutModal.apply(__fsL100273.__this,__fsL100273.__args));
try{var __fso100396=__fsc100395(__fsL100273);if(__fso100396&&(__fso100396.__r||__fso100396.__b||__fso100396.__c))return __fso100396;}catch(__fse100397){__fsL100273.e=__fse100397;var __fso100399=__fsc100398(__fsL100273);if(__fso100399&&(__fso100399.__r||__fso100399.__b||__fso100399.__c))return __fso100399;}
return {__r:1,v:(__fsL100273.r)};
}
function __fsd100391(Lup,__this,__args,order,ctx,label,deposit,tableId,holdId){var __fsL100273={__up:Lup,__this:__this,__args:__args};__fsL100273.order=order;__fsL100273.ctx=ctx;__fsL100273.label=label;__fsL100273.deposit=deposit;__fsL100273.tableId=tableId;__fsL100273.holdId=holdId;var __hs=[__fsc100400];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100273);if(__o&&__o.__r)return __o.v}}
function __fsp100390(__fsL100273){return (function (order,ctx,label,deposit,tableId,holdId){return __fsd100391(__fsL100273,this,arguments,order,ctx,label,deposit,tableId,holdId)})}
