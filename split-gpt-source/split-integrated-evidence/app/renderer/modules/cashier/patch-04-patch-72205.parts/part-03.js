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

