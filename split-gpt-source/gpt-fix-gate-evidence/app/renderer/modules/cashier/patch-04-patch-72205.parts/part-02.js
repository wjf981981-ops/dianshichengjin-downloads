function __fsc100031(__fsL100001){
__fsL100001.fc2ComboCfgSave=function fc2ComboCfgSave(dishId){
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
 if(d.comboGroups.length)__fsL100001.fc2ComboOpen(d);else __fsL100001.fc2ComboLegacy(d)};
__fsL100001.fc2Member=function fc2Member(){return S.fastMemberId?memberById(S.fastMemberId):null};
__fsL100001.fc2MemBarHtml=function fc2MemBarHtml(){
 var m=__fsL100001.fc2Member();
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
  +'</div><div id="fc2MemRes"></div></div>'};
__fsL100001.fc2Decorate=function fc2Decorate(){return __fsd100017(__fsL100001,this,arguments)};
}
function __fsc100032(__fsL100001){
__fsL100001.fc2QueuePanelHtml=function fc2QueuePanelHtml(){
 if(!__fsL100001.fc2On())return"";
 __fsL100001.fc2EnsureDay();
 var list=__fsL100001.fc2Pending().slice().sort(function(a,b){return a.num-b.num});
 var c=__fsL100001.fc2Cfg(),now=Date.now();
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
   +__fsL100001.fc2StateText(q.state)+'</span>'
   +'<span class="muted">'+esc(q.time||"")+(mins?" · "+mins+"分钟":"")
   +(over?" · 超时":"")+'</span>'
   +'<span class="grow"></span>'+btns
   +(q.items?'<div class="muted" style="width:100%">'+esc(q.items)+'</div>':"")
   +'</div>'}).join("");
 return h+'</div>'};
}
function __fsc100033(__fsL100001){
__fsL100001.fc2ScreenHtml=function fc2ScreenHtml(){
 __fsL100001.fc2SyncQueue();
 var making=__fsL100001.fc2Pending().filter(function(q){return q.state==="making"});
 var ready=__fsL100001.fc2Pending().filter(function(q){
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
  +'<div class="fc2-screen-foot">KDS未接通 · 出餐状态由收银端维护</div>'};
__fsL100001.fc2ScreenOpen=function fc2ScreenOpen(){
 __fsL100001.fc2ScreenClose();
 var el=document.createElement("div");
 el.id="fc2Screen";el.className="fc2-screen";
 el.innerHTML=__fsL100001.fc2ScreenHtml();
 document.body.appendChild(el);
 __fsL100001._fc2ScreenTimer=setInterval(function(){
  var s=document.getElementById("fc2Screen");
  if(!s){__fsL100001.fc2ScreenClose();return}
  s.innerHTML=__fsL100001.fc2ScreenHtml()},2000)};
__fsL100001.fc2ScreenClose=function fc2ScreenClose(){
 if(__fsL100001._fc2ScreenTimer){clearInterval(__fsL100001._fc2ScreenTimer);__fsL100001._fc2ScreenTimer=null}
 var s=document.getElementById("fc2Screen");if(s)s.remove()};
__fsL100001.fc2VoidOpen=function fc2VoidOpen(){
 showModal("<h2>退单 · 输取餐号</h2>"
  +'<div class="row"><input id="fc2-void-num" class="grow" inputmode="numeric"'
  +' placeholder="取餐号（如 3 或 外3）" style="height:56px;font-size:22px">'
  +'<button class="btn pri big" data-fc2-act="void-search">查找</button></div>'
  +'<div id="fc2VoidRes" style="margin-top:12px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("fc2-void-num");if(inp)inp.focus()};
__fsL100001.fc2VoidSearch=function fc2VoidSearch(){return __fsd100021(__fsL100001,this,arguments)};
}
function __fsc100034(__fsL100001){
__fsL100001.fc2FastSummary=function fc2FastSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var by={"堂食":{n:0,amt:0},"外带":{n:0,amt:0},"自取":{n:0,amt:0}};
 var addN=0,addAmt=0;
 bills.forEach(function(b){
  var t=by[b.orderType]?b.orderType:"堂食";
  by[t].n++;by[t].amt=__fsL100001.fc2R2(by[t].amt+(b.paid||0));
  if(b.addOnAmt>0){addN++;addAmt=__fsL100001.fc2R2(addAmt+b.addOnAmt)}});
 var pend=__fsL100001.fc2Pending();
 return{by:by,orders:bills.length,addN:addN,addAmt:addAmt,
  addRate:bills.length?Math.round(addN/bills.length*100):0,
  unpicked:pend.length,
  making:pend.filter(function(q){return q.state==="making"}).length,
  holds:(S.holds||[]).length}};
__fsL100001.fc2SummaryHtml=function fc2SummaryHtml(){
 var s=__fsL100001.fc2FastSummary();
 return '<div class="card" style="margin:10px 0"><h3 style="margin:0 0 8px">快餐交班检查</h3>'
  +["堂食","外带","自取"].map(function(t){
   return '<div class="cc-row"><span>'+t+' '+s.by[t].n+' 单</span><b>'
    +money(s.by[t].amt)+'</b></div>'}).join("")
  +'<div class="cc-row"><span>加购 '+s.addN+' 单 · 加购率 '+s.addRate+'%</span><b>'
  +money(s.addAmt)+'</b></div>'
  +'<div class="cc-row"><span>未取餐 '+s.unpicked+' 单（制作中 '+s.making
  +' 单）· 挂单 '+s.holds+' 单</span><b>'
  +(s.unpicked?'<span style="color:#b42318">交班前确认</span>':"无")+'</b></div></div>'};
}
function __fsc100037(__fsL100001){
__fsL100001.actEl=(__fsL100001.e.target.closest?__fsL100001.e.target.closest("[data-act]"):null);
__fsL100001.act=(__fsL100001.actEl?__fsL100001.actEl.getAttribute("data-act"):"");
if(__fsL100001.act==="done-num"){
   __fsL100001.e.stopPropagation();__fsL100001.e.preventDefault();
   __fsL100001.dn=(parseInt(__fsL100001.actEl.getAttribute("data-num"),10));
   (S.queue||[]).forEach(function(q){
    if(q.num===__fsL100001.dn){q.state="done";q.status="done";q.doneAt=Date.now()}});
   save();render();toast(__fsL100001.dn+" 号已取餐");return {__r:1,v:undefined};}
}
function __fsc100038(__fsL100001){
if(__fsL100001.act==="call-num"||__fsL100001.act==="pass-num"||__fsL100001.act==="recall"){
   __fsL100001.cn=(parseInt(__fsL100001.actEl.getAttribute("data-num"),10));
   setTimeout(function(){
    (S.queue||[]).forEach(function(q){
     if(q.num!==__fsL100001.cn)return;
     if(__fsL100001.act==="call-num"||__fsL100001.act==="recall"){
      if(q.state!=="done"){q.state="called";q.calledAtTs=Date.now()}}
     if(__fsL100001.act==="pass-num")q.state="passed"});
    save();
    var scr=document.getElementById("fc2Screen");
    if(scr)scr.innerHTML=__fsL100001.__up.fc2ScreenHtml()},0)}
}
function __fsc100039(__fsL100001){
if(__fsL100001.act==="fast-hold"){
   __fsL100001.snap=({type:__fsL100001.__up.fc2Type(),memberId:S.fastMemberId||"",
    note:S.fastNote||"",holds:(S.holds||[]).map(function(h){return h.id})});
   setTimeout(function(){
    var nh=(S.holds||[]).filter(function(h){
     return __fsL100001.snap.holds.indexOf(h.id)<0&&h.fast})[0];
    if(nh){nh.orderType=__fsL100001.snap.type;nh.memberId=__fsL100001.snap.memberId;
     nh.fastNote=__fsL100001.snap.note;S.fastMemberId="";save()}},0)}
}
function __fsc100040(__fsL100001){
if(__fsL100001.act==="hold-resume"){
   __fsL100001.hid=(__fsL100001.actEl.getAttribute("data-id"));
   __fsL100001.hd=((S.holds||[]).filter(function(h){return h.id===__fsL100001.hid})[0]);
   if(__fsL100001.hd&&__fsL100001.hd.fast)setTimeout(function(){
    if(__fsL100001.hd.orderType)S.fastOrderType=__fsL100001.hd.orderType;
    if(__fsL100001.hd.memberId)S.fastMemberId=__fsL100001.hd.memberId;
    if(__fsL100001.hd.fastNote!=null)S.fastNote=__fsL100001.hd.fastNote;
    save();render()},0)}
}
function __fsc100042(__fsL100001){
S.fastCart=[];
S.fastMemberId="";
__fsL100001.__up._fc2StripClosed=false;
save();
closeModal();
render();
toast("订单已清空")
}
function __fsc100044(__fsL100001){
__fsL100001.__up._fc2StripClosed=true;
render()
}
function __fsc100046(__fsL100001){
__fsL100001.__up.fc2AddOnAdd(__fsL100001.el.getAttribute("data-id"),
  __fsL100001.el.getAttribute("data-where"));
}
function __fsc100048(__fsL100001){
__fsL100001.gi=(+__fsL100001.el.getAttribute("data-g"));__fsL100001.oi=(+__fsL100001.el.getAttribute("data-o"));
__fsL100001.g=(__fsL100001.__up.fc2ComboCalc().groups[__fsL100001.gi]);__fsL100001.sel=(__fsL100001.__up._fc2Combo.sel[__fsL100001.gi]||[]);
if(__fsL100001.g.multi){__fsL100001.ix=(__fsL100001.sel.indexOf(__fsL100001.oi));
   if(__fsL100001.ix>=0)__fsL100001.sel.splice(__fsL100001.ix,1);else __fsL100001.sel.push(__fsL100001.oi)}
  else __fsL100001.sel=(__fsL100001.sel.indexOf(__fsL100001.oi)>=0&&!__fsL100001.g.required)?[]:[__fsL100001.oi];
__fsL100001.__up._fc2Combo.sel[__fsL100001.gi]=__fsL100001.sel;
__fsL100001.__up.fc2ComboRender()
}
function __fsc100050(__fsL100001){
__fsL100001.__up._fc2Combo.qty=Math.max(1,Math.min(99,__fsL100001.__up._fc2Combo.qty+(+__fsL100001.el.getAttribute("data-d"))));
__fsL100001.__up.fc2ComboRender()
}
function __fsc100052(__fsL100001){
__fsL100001.__up.fc2ComboAdd();
}
function __fsc100054(__fsL100001){
__fsL100001.d=(dishById(__fsL100001.el.getAttribute("data-id")));
__fsL100001.noteEl=(document.getElementById("fc2-combo-note"));
__fsL100001.parts=([]);
__fsL100001.its=((__fsL100001.d.comboItems||[]).map(function(id){
   var x=dishById(id);return x?x.name:""}).filter(Boolean));
if(__fsL100001.its.length)__fsL100001.parts.push("套餐明细："+__fsL100001.its.join("、"));
__fsL100001.fx=((__fsL100001.d.comboFixed||[]).map(function(id){
   var x=dishById(id);return x?x.name:""}).filter(Boolean));
if(__fsL100001.fx.length)__fsL100001.parts.push("固定配菜："+__fsL100001.fx.join("、"));
if(__fsL100001.noteEl&&__fsL100001.noteEl.value.trim())__fsL100001.parts.push(__fsL100001.noteEl.value.trim());
addToOrder(S.fastCart,__fsL100001.d,1,__fsL100001.parts.join("；"),0,null,null);
save();
closeModal();
render();
toast(__fsL100001.d.name+" 已加入")
}
function __fsc100056(__fsL100001){
__fsL100001.cid=(__fsL100001.el.getAttribute("data-id")||(__fsL100001.__up._fc2Combo&&__fsL100001.__up._fc2Combo.dishId));
__fsL100001.__up.fc2ComboCfgOpen(__fsL100001.cid)
}
function __fsc100058(__fsL100001){
__fsL100001.__up.fc2ComboCfgSave(__fsL100001.el.getAttribute("data-id"));
}
function __fsc100060(__fsL100001){
S.fastMemberId=__fsL100001.el.getAttribute("data-id");
save();
render();
__fsL100001.m=(__fsL100001.__up.fc2Member());
if(__fsL100001.m)toast("已绑会员："+__fsL100001.m.name)
}
function __fsc100062(__fsL100001){
S.fastMemberId="";
save();
render()
}
function __fsc100064(__fsL100001){
__fsL100001.__up.fc2ScreenOpen();
}
function __fsc100066(__fsL100001){
__fsL100001.__up.fc2ScreenClose();
}
function __fsc100068(__fsL100001){
__fsL100001.__up.fc2VoidOpen();
}
function __fsc100070(__fsL100001){
__fsL100001.__up.fc2VoidSearch();
}
function __fsc100072(__fsL100001){
__fsL100001.reason=((document.getElementById("fc2-void-reason")||{}).value||"");
S._fc2VoidReason=__fsL100001.reason;
save();
__fsL100001.bill=((S.bills||[]).filter(function(b){
   return b.id===__fsL100001.el.getAttribute("data-id")})[0]);
if(__fsL100001.bill)billVoidModal(__fsL100001.bill)
}
function __fsc100074(__fsL100001){
__fsL100001.rn=(parseInt(__fsL100001.el.getAttribute("data-num"),10));
(S.queue||[]).forEach(function(q){
   if(q.num===__fsL100001.rn&&q.state==="making"){
    q.state="ready";q.readyAt=Date.now()}});
save();
render();
toast(__fsL100001.rn+" 号已出餐，可叫号")
}
function __fsc100076(__fsL100001){
if(__fsL100001.a==="queue-done"){
  __fsL100001.qn2=(parseInt(__fsL100001.el.getAttribute("data-num"),10));
  (S.queue||[]).forEach(function(q){
   if(q.num===__fsL100001.qn2){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(__fsL100001.qn2+" 号已取餐")}
 else if(__fsL100001.a==="queue-search"){
  __fsL100001.qv=(parseInt(String((document.getElementById("fc2-q-search")||{}).value||"")
   .replace(/[^0-9]/g,""),10));
  __fsL100001.row=(document.getElementById("fc2-q-"+__fsL100001.qv));
  if(__fsL100001.row){__fsL100001.row.scrollIntoView({behavior:"smooth",block:"center"});
   __fsL100001.row.classList.add("fc2-highlight");
   setTimeout(function(){__fsL100001.row.classList.remove("fc2-highlight")},2000)}
  else toast("待取餐里没有 "+__fsL100001.qv+" 号")}
 else if(__fsL100001.a==="cfg-save"){
  __fsL100001.c=(__fsL100001.__up.fc2Cfg());
  __fsL100001.c.packMode=(document.getElementById("fc2-pack-mode")||{}).value||"perItem";
  __fsL100001.c.stationPrint=!!(document.getElementById("fc2-station-print")||{}).checked;
  __fsL100001.c.addOnOn=!!(document.getElementById("fc2-addon-on")||{}).checked;
  save();render();toast("快餐规则已保存")}
}
function __fsc100078(__fsL100001){
if(__fsL100001.a==="queue-ready"){var __fso100075=__fsc100074(__fsL100001);if(__fso100075&&(__fso100075.__r||__fso100075.__b||__fso100075.__c))return __fso100075;}else{var __fso100077=__fsc100076(__fsL100001);if(__fso100077&&(__fso100077.__r||__fso100077.__b||__fso100077.__c))return __fso100077;}
}
function __fsc100080(__fsL100001){
if(__fsL100001.a==="void-go"){var __fso100073=__fsc100072(__fsL100001);if(__fso100073&&(__fso100073.__r||__fso100073.__b||__fso100073.__c))return __fso100073;}else{var __fso100079=__fsc100078(__fsL100001);if(__fso100079&&(__fso100079.__r||__fso100079.__b||__fso100079.__c))return __fso100079;}
}
function __fsc100082(__fsL100001){
if(__fsL100001.a==="void-search"){var __fso100071=__fsc100070(__fsL100001);if(__fso100071&&(__fso100071.__r||__fso100071.__b||__fso100071.__c))return __fso100071;}else{var __fso100081=__fsc100080(__fsL100001);if(__fso100081&&(__fso100081.__r||__fso100081.__b||__fso100081.__c))return __fso100081;}
}
function __fsc100084(__fsL100001){
if(__fsL100001.a==="void-open"){var __fso100069=__fsc100068(__fsL100001);if(__fso100069&&(__fso100069.__r||__fso100069.__b||__fso100069.__c))return __fso100069;}else{var __fso100083=__fsc100082(__fsL100001);if(__fso100083&&(__fso100083.__r||__fso100083.__b||__fso100083.__c))return __fso100083;}
}
function __fsc100086(__fsL100001){
if(__fsL100001.a==="screen-close"){var __fso100067=__fsc100066(__fsL100001);if(__fso100067&&(__fso100067.__r||__fso100067.__b||__fso100067.__c))return __fso100067;}else{var __fso100085=__fsc100084(__fsL100001);if(__fso100085&&(__fso100085.__r||__fso100085.__b||__fso100085.__c))return __fso100085;}
}
function __fsc100088(__fsL100001){
if(__fsL100001.a==="screen-open"){var __fso100065=__fsc100064(__fsL100001);if(__fso100065&&(__fso100065.__r||__fso100065.__b||__fso100065.__c))return __fso100065;}else{var __fso100087=__fsc100086(__fsL100001);if(__fso100087&&(__fso100087.__r||__fso100087.__b||__fso100087.__c))return __fso100087;}
}
function __fsc100090(__fsL100001){
if(__fsL100001.a==="mem-clear"){var __fso100063=__fsc100062(__fsL100001);if(__fso100063&&(__fso100063.__r||__fso100063.__b||__fso100063.__c))return __fso100063;}else{var __fso100089=__fsc100088(__fsL100001);if(__fso100089&&(__fso100089.__r||__fso100089.__b||__fso100089.__c))return __fso100089;}
}
function __fsc100092(__fsL100001){
if(__fsL100001.a==="mem-pick"){var __fso100061=__fsc100060(__fsL100001);if(__fso100061&&(__fso100061.__r||__fso100061.__b||__fso100061.__c))return __fso100061;}else{var __fso100091=__fsc100090(__fsL100001);if(__fso100091&&(__fso100091.__r||__fso100091.__b||__fso100091.__c))return __fso100091;}
}
function __fsc100094(__fsL100001){
if(__fsL100001.a==="combo-cfg-save"){var __fso100059=__fsc100058(__fsL100001);if(__fso100059&&(__fso100059.__r||__fso100059.__b||__fso100059.__c))return __fso100059;}else{var __fso100093=__fsc100092(__fsL100001);if(__fso100093&&(__fso100093.__r||__fso100093.__b||__fso100093.__c))return __fso100093;}
}
function __fsc100096(__fsL100001){
if(__fsL100001.a==="combo-cfg"){var __fso100057=__fsc100056(__fsL100001);if(__fso100057&&(__fso100057.__r||__fso100057.__b||__fso100057.__c))return __fso100057;}else{var __fso100095=__fsc100094(__fsL100001);if(__fso100095&&(__fso100095.__r||__fso100095.__b||__fso100095.__c))return __fso100095;}
}
function __fsc100098(__fsL100001){
if(__fsL100001.a==="combo-legacy-add"){var __fso100055=__fsc100054(__fsL100001);if(__fso100055&&(__fso100055.__r||__fso100055.__b||__fso100055.__c))return __fso100055;}else{var __fso100097=__fsc100096(__fsL100001);if(__fso100097&&(__fso100097.__r||__fso100097.__b||__fso100097.__c))return __fso100097;}
}
function __fsc100100(__fsL100001){
if(__fsL100001.a==="combo-add"){var __fso100053=__fsc100052(__fsL100001);if(__fso100053&&(__fso100053.__r||__fso100053.__b||__fso100053.__c))return __fso100053;}else{var __fso100099=__fsc100098(__fsL100001);if(__fso100099&&(__fso100099.__r||__fso100099.__b||__fso100099.__c))return __fso100099;}
}
function __fsc100102(__fsL100001){
if(__fsL100001.a==="combo-qty"){var __fso100051=__fsc100050(__fsL100001);if(__fso100051&&(__fso100051.__r||__fso100051.__b||__fso100051.__c))return __fso100051;}else{var __fso100101=__fsc100100(__fsL100001);if(__fso100101&&(__fso100101.__r||__fso100101.__b||__fso100101.__c))return __fso100101;}
}
function __fsc100104(__fsL100001){
if(__fsL100001.a==="combo-opt"){var __fso100049=__fsc100048(__fsL100001);if(__fso100049&&(__fso100049.__r||__fso100049.__b||__fso100049.__c))return __fso100049;}else{var __fso100103=__fsc100102(__fsL100001);if(__fso100103&&(__fso100103.__r||__fso100103.__b||__fso100103.__c))return __fso100103;}
}
function __fsc100106(__fsL100001){
if(__fsL100001.a==="addon-add"){var __fso100047=__fsc100046(__fsL100001);if(__fso100047&&(__fso100047.__r||__fso100047.__b||__fso100047.__c))return __fso100047;}else{var __fso100105=__fsc100104(__fsL100001);if(__fso100105&&(__fso100105.__r||__fso100105.__b||__fso100105.__c))return __fso100105;}
}
function __fsc100108(__fsL100001){
if(__fsL100001.a==="addon-close"){var __fso100045=__fsc100044(__fsL100001);if(__fso100045&&(__fso100045.__r||__fso100045.__b||__fso100045.__c))return __fso100045;}else{var __fso100107=__fsc100106(__fsL100001);if(__fso100107&&(__fso100107.__r||__fso100107.__b||__fso100107.__c))return __fso100107;}
}
function __fsc100110(__fsL100001){
__fsL100001.el=(__fsL100001.e.target.closest?__fsL100001.e.target.closest("[data-fc2-act]"):null);
if(__fsL100001.__up.fc2On()){var __fso100041=__fsc100037(__fsL100001);if(!__fso100041)__fso100041=__fsc100038(__fsL100001);if(!__fso100041)__fso100041=__fsc100039(__fsL100001);if(!__fso100041)__fso100041=__fsc100040(__fsL100001);if(__fso100041&&(__fso100041.__r||__fso100041.__b||__fso100041.__c))return __fso100041;}
if(!__fsL100001.el)return {__r:1,v:undefined};
__fsL100001.a=(__fsL100001.el.getAttribute("data-fc2-act"));
__fsL100001.e.stopPropagation();
__fsL100001.e.preventDefault();
}
function __fsc100111(__fsL100001){
if(__fsL100001.a==="clear-do"){var __fso100043=__fsc100042(__fsL100001);if(__fso100043&&(__fso100043.__r||__fso100043.__b||__fso100043.__c))return __fso100043;}else{var __fso100109=__fsc100108(__fsL100001);if(__fso100109&&(__fso100109.__r||__fso100109.__b||__fso100109.__c))return __fso100109;}
}
function __fsd100036(Lup,__this,__args,e){var __fsL100001={__up:Lup,__this:__this,__args:__args};__fsL100001.e=e;var __hs=[__fsc100110,__fsc100111];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsp100035(__fsL100001){return (function (e){return __fsd100036(__fsL100001,this,arguments,e)})}
function __fsc100114(__fsL100001){
__fsL100001.type=(__fsL100001.__up.fc2Type());
co.fc2OrderType=__fsL100001.type;
if(S.fastMemberId&&memberById(S.fastMemberId)&&!co.memberId){
    co.memberId=S.fastMemberId;
    __fsL100001.hb=(document.getElementById("memBar-co"));
    if(__fsL100001.hb)__fsL100001.hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    __fsL100001.discEl=(document.getElementById("co-disc"));
    if(__fsL100001.discEl)__fsL100001.discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    __fsL100001.cw=(document.getElementById("co-coupon-wrap"));
    if(__fsL100001.cw)__fsL100001.cw.innerHTML=coCouponHtml()}
__fsL100001.fee=(__fsL100001.__up.fc2PackFee(__fsL100001.order));
__fsL100001.pk=(document.getElementById("co-pack"));
if(__fsL100001.pk){__fsL100001.pk.value=__fsL100001.fee;co._packAuto=__fsL100001.fee;
    __fsL100001.lab=(__fsL100001.pk.closest("label"));
    if(__fsL100001.lab&&!__fsL100001.lab.querySelector(".fc2-pack-hint")){
     __fsL100001.hint=(document.createElement("span"));
     __fsL100001.hint.className="muted fc2-pack-hint";
     __fsL100001.hint.textContent=__fsL100001.type==="堂食"?"堂食不收打包费":__fsL100001.type+"打包费";
     __fsL100001.lab.appendChild(__fsL100001.hint)}}
["co-service-pct","co-tableware"].forEach(function(id){
    var el=document.getElementById(id);
    if(el){el.value=0;var l=el.closest("label");if(l)l.style.display="none"}});
__fsL100001.head=(document.querySelector("#modalBox .co-head h2"));
}
function __fsc100115(__fsL100001){
if(__fsL100001.head&&__fsL100001.head.textContent.indexOf(__fsL100001.type)<0)
    __fsL100001.head.textContent=__fsL100001.head.textContent+" · "+__fsL100001.type;
if(__fsL100001.__up.fc2Cfg().checkoutAddOn&&__fsL100001.__up._fc2CoShownCart!==__fsL100001.order){
    __fsL100001.strip=(__fsL100001.__up.fc2AddOnStripHtml("checkout"));
    if(__fsL100001.strip){
     __fsL100001.__up._fc2CoShownCart=__fsL100001.order;
     __fsL100001.col=(document.querySelector("#modalBox .co-col"));
     if(__fsL100001.col)__fsL100001.col.insertAdjacentHTML("afterbegin",__fsL100001.strip)}}
if(typeof coRecalc==="function")coRecalc();
}
function __fsc100117(__fsL100001){
if(__fsL100001.__up.fc2On()&&__fsL100001.ctx==="fast"&&typeof co!=="undefined"&&co){var __fso100116=__fsc100114(__fsL100001);if(!__fso100116)__fso100116=__fsc100115(__fsL100001);if(__fso100116&&(__fso100116.__r||__fso100116.__b||__fso100116.__c))return __fso100116;}
}
function __fsc100120(__fsL100001){
console.error("fc2 checkout",__fsL100001.e)
}
function __fsc100122(__fsL100001){
__fsL100001.r=(__fsL100001.__up._checkoutModal.apply(__fsL100001.__this,__fsL100001.__args));
try{var __fso100118=__fsc100117(__fsL100001);if(__fso100118&&(__fso100118.__r||__fso100118.__b||__fso100118.__c))return __fso100118;}catch(__fse100119){__fsL100001.e=__fse100119;var __fso100121=__fsc100120(__fsL100001);if(__fso100121&&(__fso100121.__r||__fso100121.__b||__fso100121.__c))return __fso100121;}
return {__r:1,v:(__fsL100001.r)};
}
function __fsd100113(Lup,__this,__args,order,ctx,label,deposit,tableId,holdId){var __fsL100001={__up:Lup,__this:__this,__args:__args};__fsL100001.order=order;__fsL100001.ctx=ctx;__fsL100001.label=label;__fsL100001.deposit=deposit;__fsL100001.tableId=tableId;__fsL100001.holdId=holdId;var __hs=[__fsc100122];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100001);if(__o&&__o.__r)return __o.v}}
function __fsp100112(__fsL100001){return (function (order,ctx,label,deposit,tableId,holdId){return __fsd100113(__fsL100001,this,arguments,order,ctx,label,deposit,tableId,holdId)})}
function __fsc100125(__fsL100001){
__fsL100001.bill=(S.bills[0]);
__fsL100001.bill.orderType=__fsL100001.type;
__fsL100001.bill.queueLabel=__fsL100001.__up.fc2Label(__fsL100001.bill.queueNum,__fsL100001.type);
__fsL100001.bill.addOnAmt=__fsL100001.__up.fc2R2((__fsL100001.bill.items||[]).reduce(function(s,i){
    return s+(i.addOn&&i.status!=="returned"?i.price*i.qty:0)},0));
__fsL100001.q=((S.queue||[]).filter(function(x){return x.billId===__fsL100001.bill.id})[0]);
if(__fsL100001.q){__fsL100001.q.orderType=__fsL100001.type;__fsL100001.q.numLabel=__fsL100001.bill.queueLabel;
    __fsL100001.q.state="making";__fsL100001.q.createdAt=Date.now();__fsL100001.q.bizDate=today();
    __fsL100001.q.itemsDetail=(__fsL100001.bill.items||[]).filter(function(i){
     return i.status!=="returned"}).map(function(i){
      return{name:i.name,qty:i.qty,
       children:i.children||[]}})}
}
