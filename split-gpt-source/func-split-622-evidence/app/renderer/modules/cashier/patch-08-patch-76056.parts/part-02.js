function __fsc100609(__fsL100575){
__fsL100575.bfAllPending=function bfAllPending(){
 var out=[];
 (S.tables||[]).forEach(function(t){
  __fsL100575.bfPendingSvc(t).forEach(function(r){out.push({t:t,r:r})})});
 return out.sort(function(a,b){return (a.r.ts||0)-(b.r.ts||0)})};
__fsL100575.bfWaitList=function bfWaitList(){
 return (S.waitCall||[]).filter(function(q){
  return q.status==="waiting"||q.status==="called"})};
__fsL100575.bfWaitSize=function bfWaitSize(people){
 people=parseInt(people,10)||2;
 return people<=2?"小桌":people<=4?"中桌":"大桌"};
__fsL100575.bfElapsedMin=function bfElapsedMin(t){
 return t.openedAtISO?Math.max(0,Math.floor((Date.now()-new Date(t.openedAtISO).getTime())/60000)):0};
__fsL100575.bfOverUnits=function bfOverUnits(t){
 var mins=+(typeof gapCfg==="function"?gapCfg().buffetMinutes:120)||120;
 var el=__fsL100575.bfElapsedMin(t);
 return el>mins?Math.ceil((el-mins)/30):0};
__fsL100575.bfRemoveLines=function bfRemoveLines(t,pred){
 /* 原地删除，绝不换 t.order 数组引用：结账防串桌校验认数组身份 */
 for(__fsL100575.i=(t.order.length-1);__fsL100575.i>=0;__fsL100575.i--)
  if(pred(t.order[__fsL100575.i]))t.order.splice(__fsL100575.i,1)};
__fsL100575.bfSyncBilling=function bfSyncBilling(t){return __fsd100577(__fsL100575,this,arguments,t)};
__fsL100575.bfSyncBase=function bfSyncBase(t){return __fsd100582(__fsL100575,this,arguments,t)};
__fsL100575.bfSyncTable=function bfSyncTable(t){__fsL100575.bfSyncBilling(t);__fsL100575.bfSyncBase(t)};
__fsL100575.bfCatHidden=function bfCatHidden(cat){
 if(__fsL100575.BF_OTHER_CATS.indexOf(cat)>=0)return true;
 if(S.buffetSeeded&&__fsL100575.BF_CN_CATS.indexOf(cat)>=0)return true;
 return false};
}
function __fsc100610(__fsL100575){
__fsL100575.bfHideEl=function bfHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-bf-hidden","1")}};
__fsL100575.bfIsolate=function bfIsolate(){
 if(!__fsL100575.bfOn())return;
 if(__fsL100575.BF_HIDE_VIEWS.indexOf(view)>=0){view="biz";curTable=null;render();return}
 document.querySelectorAll('[data-act="go"]').forEach(function(b){
  if(__fsL100575.BF_HIDE_VIEWS.indexOf(b.getAttribute("data-v")||"")>=0)__fsL100575.bfHideEl(b)});
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(__fsL100575.BF_HIDE_RE.test(head)
    &&!/菜品|桌台|会员|店名|日结|结账|临时|经营|证件|市别|区域|套餐/.test(head))
    __fsL100575.bfHideEl(card)})}
};
}
function __fsc100611(__fsL100575){
__fsL100575.bfSeedPlan=function bfSeedPlan(){
 var newCats=[],newDishes=[];
 __fsL100575.BF_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="bf-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}};
__fsL100575.bfSeedOpen=function bfSeedOpen(){
 var p=__fsL100575.bfSeedPlan();
 showModal("<h2>一键套用自助/火锅分类</h2>"
  +'<div class="card"><div>分类：'+__fsL100575.BF_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、菜品 <b>'
  +p.newDishes.length+'</b> 道（示例价，可在店面设置改；支持整份/半份加菜）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、菜品、价格一律不覆盖、不删除；'
  +'套用后点菜页只显示自助/火锅分类，其他业态数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bf-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)};
__fsL100575.bfSeedApply=function bfSeedApply(){
 var p=__fsL100575.bfSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,__fsL100575.bfR2(d.price*0.9)),cost:Math.round(d.price*0.45*10)/10,
   soldout:false,stock:99})});
 S.buffetSeeded=true;
 if(typeof catF!=="undefined")catF="";
 save();closeModal();render();
 toast("自助/火锅分类已套用：新增分类 "+p.newCats.length+"、菜品 "+p.newDishes.length)};
__fsL100575.bfCall=function bfCall(t,name){
 if(!t)return false;
 var svc=__fsL100575.bfSvc(t);
 if(svc.some(function(r){return !r.done&&r.name===name})){
  toast(name+" 已在待办里，服务员马上来");return false}
 svc.push({id:uid("svc"),name:name,at:nowT(),ts:Date.now(),done:false});
 if(typeof log==="function")log("服务呼叫",tableLabel(t)+" "+name);
 save();render();toast("已呼叫："+name+"（本机登记，服务铃未接通）");
 return true};
}
function __fsc100612(__fsL100575){
__fsL100575.bfSvcDone=function bfSvcDone(tid,id){
 var t=(S.tables||[]).filter(function(x){return x.id===tid})[0];
 if(!t)return;
 var r=__fsL100575.bfSvc(t).filter(function(x){return x.id===id})[0];
 if(r&&!r.done){r.done=true;r.doneAt=nowT();r.doneTs=Date.now();
  if(typeof log==="function")log("服务完成",tableLabel(t)+" "+r.name)}
 save();render()};
__fsL100575.bfWaitAhead=function bfWaitAhead(q){
 return __fsL100575.bfWaitList().filter(function(x){
  return x.status==="waiting"&&x.num<q.num
   &&__fsL100575.bfWaitSize(x.people)===__fsL100575.bfWaitSize(q.people)}).length};
__fsL100575.bfWaitEta=function bfWaitEta(q){
 if(q.status==="called")return 0;
 return __fsL100575.bfWaitAhead(q)*__fsL100575.bfCfg().waitAvgMin};
}
function __fsc100613(__fsL100575){
__fsL100575.bfWaitCall=function bfWaitCall(id){
 var q=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
 if(!q)return;
 q.status="called";q.alerted=true;q.calledAt=Date.now();
 q.bfCalledCount=(q.bfCalledCount||0)+1;
 if(typeof announce==="function")
  announce("call","请 "+q.num+" 号 "+q.name+" 入座");
 if(typeof log==="function")log("等位叫号",q.num+"号 "+q.name);
 save();render();toast("已叫 "+q.num+" 号 "+q.name+"（叫号器未验证，走系统语音）")};
__fsL100575.bfWaitPass=function bfWaitPass(id){
 var q=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
 if(!q)return;
 q.status="waiting";q.bfPassed=(q.bfPassed||0)+1;q.bfPassedAt=nowT();
 if(typeof log==="function")log("等位过号顺延",q.num+"号 "+q.name);
 save();render();toast(q.num+" 号过号，已顺延保留号码")};
}
function __fsc100614(__fsL100575){
__fsL100575.bfWaitSeat=function bfWaitSeat(id){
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
 t.bfPlan={type:__fsL100575.bfIsBuffet()?"head":"single",pkgId:"",qty:1};
 t.bfBase=null;t.bfRounds=[];
 q.status="seated";q.bfSeatedTable=t.name;q.bfSeatedAt=nowT();
 if(typeof syncPerPersonFees==="function")syncPerPersonFees(t);
 __fsL100575.bfSyncTable(t);
 curTable=t.id;view="biz";
 if(typeof log==="function")log("等位入座",q.num+"号 "+q.name+" → "+t.name);
 save();render();
 toast(q.num+" 号 "+q.name+" 已入座 "+t.name+"（"+people+"人）");
 return t};
}
function __fsc100615(__fsL100575){
__fsL100575.bfWaitBoardHtml=function bfWaitBoardHtml(){
 var list=__fsL100575.bfWaitList().slice().sort(function(a,b){
  return ((a.bfPassed?1:0)-(b.bfPassed?1:0))||a.num-b.num});
 var pend=__fsL100575.bfAllPending();
 var h='<div class="card bf-board"><div class="row" style="align-items:center;flex-wrap:wrap;gap:8px">'
  +'<b style="font-size:17px">'+(__fsL100575.bfIsBuffet()?"自助餐":"火锅")+' · 等位与服务</b>'
  +'<span class="badge b-res">等位 '+list.length+' 组</span>'
  +'<span class="badge '+(pend.length?"b-busy":"b-free")+'">服务待办 '+pend.length+' 件</span>'
  +'<span class="badge b-busy">服务铃未接通 · 等位短信未接通</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="wait-open">等位取号</button>'
  +'<button class="btn big" data-bf-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big" data-bf-act="seed-open">一键套用分类</button></div>';
 if(list.length)h+='<div style="margin-top:10px">'+list.map(function(q){
   var eta=__fsL100575.bfWaitEta(q);
   return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:center;flex-wrap:wrap;gap:8px">'
    +'<b style="font-size:18px">'+q.num+' 号</b><span>'+esc(q.name||"客人")+' · '
    +(q.people||2)+'人 · '+__fsL100575.bfWaitSize(q.people)
    +(q.phone?' · '+esc(maskPhone(q.phone)):"")+'</span>'
    +(q.status==="called"?'<span class="badge b-busy">已叫号</span>'
      :'<span class="muted">前面 '+__fsL100575.bfWaitAhead(q)+' 组 · 预计约 '+eta+' 分钟</span>')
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
    +(waitMin>=__fsL100575.bfCfg().svcWarnMin?' <span class="badge" style="background:#fee4e2;color:#b42318">超时</span>':"")
    +'</span><button class="btn pri" data-bf-act="svc-done" data-tid="'+x.t.id
    +'" data-id="'+x.r.id+'">完成</button></div>'}).join("")+'</div>';
 h+='<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><span class="muted">等位区服务</span>'
  +__fsL100575.BF_WAIT_CARE.map(function(n){
   var on=(S.buffetWaitCare||[]).indexOf(n)>=0;
   return '<button class="btn'+(on?" pri":"")+'" data-bf-act="wait-care" data-n="'+n+'">'
    +(on?"✓ ":"")+n+'</button>'}).join("")+'</div></div>';
 return h};
__fsL100575.bfAddDishes=function bfAddDishes(){
 var q=__fsL100575._bfAddQ.trim();
 return (S.dishes||[]).filter(function(d){
  if(__fsL100575.bfCatHidden(d.cat))return false;
  if(q&&d.name.indexOf(q)<0)return false;
  return true}).slice(0,24)};
}
function __fsc100616(__fsL100575){
__fsL100575.bfAddDish=function bfAddDish(t,dishId,half){
 var d=dishById(dishId);if(!d||!t)return;
 if(d.soldout){toast(d.name+" 已沽清");return}
 var price=half?__fsL100575.bfR2(d.price/2):d.price;
 var name=d.name+(half?"（半份）":"");
 var ex=t.order.filter(function(i){
  return i.dishId===d.id&&i.name===name&&i.status==="new"&&i.price===price})[0];
 if(ex)ex.qty++;
 else t.order.push({key:uid("i"),dishId:d.id,name:name,price:price,
  basePrice:d.price,qty:1,note:"加菜"+(half?" · 半份":""),status:"new",
  weight:0,bfAdd:true,bfHalf:!!half});
 save();render();toast(name+" "+money(price)+" 已加入，点送单下厨")};
__fsL100575.bfAddListHtml=function bfAddListHtml(){
 var list=__fsL100575.bfAddDishes();
 if(!list.length)return '<span class="muted">没找到菜品，先一键套用分类或去店面设置加菜</span>';
 return list.map(function(d){
  return '<button class="btn bf-add-btn" data-bf-act="add-dish" data-id="'+d.id+'"'
   +(d.soldout?" disabled":"")+'>'+esc(d.name)+' '
   +money(__fsL100575._bfHalf?__fsL100575.bfR2(d.price/2):d.price)
   +(d.soldout?" · 已沽清":"")+'</button>'}).join("")};
__fsL100575.bfChip=function bfChip(act,name,on,extra){
 return '<button class="btn'+(on?" pri":"")+'" style="min-height:44px" data-bf-act="'
  +act+'" data-n="'+esc(name)+'" '+(extra||"")+' aria-pressed="'+!!on+'">'
  +(on?"✓ ":"")+esc(name)+'</button>'};
__fsL100575.bfPanelHtml=function bfPanelHtml(t){return __fsd100586(__fsL100575,this,arguments,t)};
__fsL100575.bfFindBills=function bfFindBills(q){return __fsd100589(__fsL100575,this,arguments,q)};
}
function __fsc100617(__fsL100575){
__fsL100575.bfBillRowsHtml=function bfBillRowsHtml(bills){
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
   +'</div>'}).join("")};
__fsL100575.bfReturnOpen=function bfReturnOpen(){
 showModal("<h2>退单 · 输单号</h2>"
  +'<div class="row"><input id="bf-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号 / 桌号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-bf-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退单原因</span>'
  +'<select id="bf-ret-reason">'
  +["客人取消","点错菜","菜品问题","重复结账","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="bfRetRes" style="margin-top:6px">'+__fsL100575.bfBillRowsHtml(__fsL100575.bfFindBills(""))+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("bf-ret-q");if(inp)inp.focus()};
__fsL100575.bfSummary=function bfSummary(){return __fsd100592(__fsL100575,this,arguments)};
__fsL100575.bfSummaryHtml=function bfSummaryHtml(){
 var s=__fsL100575.bfSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card bf-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">'
  +(__fsL100575.bfIsBuffet()?"自助餐":"火锅")+'交班检查</h3>'
  +row(s.orders+" 单 · "+s.heads+" 人（付费 "+s.paying+"）· 人均 "+money(s.perHead),money(s.amt))
  +row("锅底 "+s.baseN+" 锅 · 蘸料",money(s.baseAmt)+" · "+money(s.dipAmt))
  +row("套餐 "+s.pkgN+" 份 · 超时费",money(s.pkgAmt)+" · "+money(s.overAmt))
  +row("加菜 "+s.rounds+" 轮 · 服务完成 "+s.svcDone+"/"+s.svcTotal+"（"+s.svcRate+"%）",
       "待办 "+s.pendingSvc+" 件")
  +row("等位中 "+s.waiting+" 组 · 已入座 "+s.seated+" 组","营业中 "+s.busy+" 桌")
  +row("退单 "+s.returns+" 单",money(s.returnAmt))
  +'</div>'};
__fsL100575.bfDecorate=function bfDecorate(){return __fsd100599(__fsL100575,this,arguments)};
}
function __fsc100620(__fsL100575){
__fsL100575.__up.bfSeedOpen();
}
function __fsc100622(__fsL100575){
__fsL100575.__up.bfSeedApply();
}
function __fsc100624(__fsL100575){
__fsL100575.__up.bfReturnOpen();
}
function __fsc100626(__fsL100575){
__fsL100575.q=((document.getElementById("bf-ret-q")||{}).value||"");
document.getElementById("bfRetRes").innerHTML=__fsL100575.__up.bfBillRowsHtml(__fsL100575.__up.bfFindBills(__fsL100575.q))
}
function __fsc100628(__fsL100575){
__fsL100575.reason=((document.getElementById("bf-ret-reason")||{}).value||"其他");
S._bfVoidReason=__fsL100575.reason;
save();
__fsL100575.bill=((S.bills||[]).filter(function(b){
   return b.id===__fsL100575.el.getAttribute("data-id")})[0]);
if(__fsL100575.bill&&typeof billVoidModal==="function")billVoidModal(__fsL100575.bill)
}
function __fsc100630(__fsL100575){
__fsL100575.__up.bfWaitCall(__fsL100575.el.getAttribute("data-id"));
}
function __fsc100632(__fsL100575){
__fsL100575.__up.bfWaitPass(__fsL100575.el.getAttribute("data-id"));
}
function __fsc100634(__fsL100575){
__fsL100575.__up.bfWaitSeat(__fsL100575.el.getAttribute("data-id"));
}
function __fsc100636(__fsL100575){
if(!Array.isArray(S.buffetWaitCare))S.buffetWaitCare=[];
__fsL100575.wn=(__fsL100575.el.getAttribute("data-n"));__fsL100575.wi=(S.buffetWaitCare.indexOf(__fsL100575.wn));
if(__fsL100575.wi>=0)S.buffetWaitCare.splice(__fsL100575.wi,1);else S.buffetWaitCare.push(__fsL100575.wn);
save();
render()
}
function __fsc100638(__fsL100575){
__fsL100575.__up.bfSvcDone(__fsL100575.el.getAttribute("data-tid"),__fsL100575.el.getAttribute("data-id"));
}
function __fsc100640(__fsL100575){
toast("先选一桌再操作")
}
function __fsc100642(__fsL100575){
__fsL100575.b1=(__fsL100575.__up.bfBase(__fsL100575.t));
__fsL100575.b1.pot=__fsL100575.el.getAttribute("data-n");
__fsL100575.b1.flavors=__fsL100575.b1.flavors.slice(0,__fsL100575.__up.bfPotSlots(__fsL100575.b1.pot));
__fsL100575.__up.bfSyncBase(__fsL100575.t);
save();
render()
}
function __fsc100644(__fsL100575){
__fsL100575.b2=(__fsL100575.__up.bfBase(__fsL100575.t));__fsL100575.fn=(__fsL100575.el.getAttribute("data-n"));__fsL100575.fi=(__fsL100575.b2.flavors.indexOf(__fsL100575.fn));
if(__fsL100575.fi>=0)__fsL100575.b2.flavors.splice(__fsL100575.fi,1);
  else if(__fsL100575.b2.flavors.length>=__fsL100575.__up.bfPotSlots(__fsL100575.b2.pot)){
   toast(__fsL100575.b2.pot+" 最多选 "+__fsL100575.__up.bfPotSlots(__fsL100575.b2.pot)+" 种锅底，先取消一种");return {__r:1,v:undefined};}
  else __fsL100575.b2.flavors.push(__fsL100575.fn);
__fsL100575.__up.bfSyncBase(__fsL100575.t);
save();
render()
}
function __fsc100646(__fsL100575){
__fsL100575.__up.bfBase(__fsL100575.t).spice=__fsL100575.el.getAttribute("data-n");
__fsL100575.__up.bfSyncBase(__fsL100575.t);
save();
render()
}
function __fsc100648(__fsL100575){
__fsL100575.b3=(__fsL100575.__up.bfBase(__fsL100575.t));__fsL100575.an=(__fsL100575.el.getAttribute("data-n"));__fsL100575.ai=(__fsL100575.b3.avoid.indexOf(__fsL100575.an));
if(__fsL100575.ai>=0)__fsL100575.b3.avoid.splice(__fsL100575.ai,1);else __fsL100575.b3.avoid.push(__fsL100575.an);
__fsL100575.__up.bfSyncBase(__fsL100575.t);
save();
render()
}
function __fsc100650(__fsL100575){
__fsL100575.b4=(__fsL100575.__up.bfBase(__fsL100575.t));
__fsL100575.b4.dipOn=true;
__fsL100575.b4.dipPeople=Math.max(1,parseInt((document.getElementById("bf-dip-people")||{}).value,10)||__fsL100575.__up.bfHeadTotal(__fsL100575.t)||1);
__fsL100575.__up.bfSyncBase(__fsL100575.t);
save();
render();
toast("蘸料 "+__fsL100575.b4.dipPeople+" 人已入单")
}
function __fsc100652(__fsL100575){
__fsL100575.plan=(__fsL100575.__up.bfPlan(__fsL100575.t));
__fsL100575.plan.type=__fsL100575.el.getAttribute("data-t");
if(__fsL100575.plan.type==="pkg"&&!__fsL100575.plan.pkgId)__fsL100575.plan.pkgId=__fsL100575.__up.bfIsBuffet()?"bf-pkg-dinner":"bf-pkg-duo";
__fsL100575.__up.bfSyncBilling(__fsL100575.t);
save();
render()
}
function __fsc100654(__fsL100575){
__fsL100575.__up.bfPlan(__fsL100575.t).type="pkg";
__fsL100575.__up.bfPlan(__fsL100575.t).pkgId=__fsL100575.el.getAttribute("data-id");
__fsL100575.__up.bfSyncBilling(__fsL100575.t);
save();
render()
}
function __fsc100656(__fsL100575){
__fsL100575.pl=(__fsL100575.__up.bfPlan(__fsL100575.t));
__fsL100575.pl.qty=Math.max(1,__fsL100575.pl.qty+(+__fsL100575.el.getAttribute("data-d")));
__fsL100575.__up.bfSyncBilling(__fsL100575.t);
save();
render()
}
function __fsc100658(__fsL100575){
__fsL100575.heads=(__fsL100575.__up.bfHeads(__fsL100575.t));__fsL100575.k=(__fsL100575.el.getAttribute("data-k"));
__fsL100575.heads[__fsL100575.k]=Math.max(0,__fsL100575.heads[__fsL100575.k]+(+__fsL100575.el.getAttribute("data-d")));
if(typeof syncPerPersonFees==="function")syncPerPersonFees(__fsL100575.t);
__fsL100575.__up.bfSyncTable(__fsL100575.t);
save();
render()
}
function __fsc100660(__fsL100575){
if(__fsL100575.a==="half"){__fsL100575.__up._bfHalf=__fsL100575.el.getAttribute("data-v")==="1";render()}
 else if(__fsL100575.a==="add-dish")__fsL100575.__up.bfAddDish(__fsL100575.t,__fsL100575.el.getAttribute("data-id"),__fsL100575.__up._bfHalf);
 else if(__fsL100575.a==="call")__fsL100575.__up.bfCall(__fsL100575.t,__fsL100575.el.getAttribute("data-n"));
 else if(__fsL100575.a==="care"){
  __fsL100575.__up.bfSvc(__fsL100575.t);
  __fsL100575.cn=(__fsL100575.el.getAttribute("data-n"));__fsL100575.ci=(__fsL100575.t.buffetCare.indexOf(__fsL100575.cn));
  if(__fsL100575.ci>=0)__fsL100575.t.buffetCare.splice(__fsL100575.ci,1);else __fsL100575.t.buffetCare.push(__fsL100575.cn);
  save();render()}
 else if(__fsL100575.a==="cfg-save"){
  __fsL100575.cfg=(__fsL100575.__up.bfCfg());
  function num(id,old){var v=parseFloat((document.getElementById(id)||{}).value);
   return isFinite(v)&&v>=0?v:old}
  __fsL100575.cfg.adult=num("bf-cfg-adult",__fsL100575.cfg.adult);
  __fsL100575.cfg.child=num("bf-cfg-child",__fsL100575.cfg.child);
  __fsL100575.cfg.senior=num("bf-cfg-senior",__fsL100575.cfg.senior);
  __fsL100575.cfg.waitAvgMin=Math.max(1,num("bf-cfg-wait",__fsL100575.cfg.waitAvgMin));
  __fsL100575.cfg.pkgs.forEach(function(p,i){p.price=num("bf-cfg-pkg-"+i,p.price)});
  if(typeof gapCfg==="function"){
   gapCfg().buffetPrice=__fsL100575.cfg.adult;
   gapCfg().buffetMinutes=num("bf-cfg-mins",gapCfg().buffetMinutes);
   gapCfg().buffetOverPer30=num("bf-cfg-over",gapCfg().buffetOverPer30)}
  if(typeof modeCfg==="function")modeCfg().dipPrice=num("bf-cfg-dip",modeCfg().dipPrice);
  if(typeof syncPerPersonFees==="function")syncPerPersonFees(__fsL100575.t);
  __fsL100575.__up.bfSyncTable(__fsL100575.t);save();render();toast("规则已保存")}
}
function __fsc100662(__fsL100575){
if(__fsL100575.a==="head"){var __fso100659=__fsc100658(__fsL100575);if(__fso100659&&(__fso100659.__r||__fso100659.__b||__fso100659.__c))return __fso100659;}else{var __fso100661=__fsc100660(__fsL100575);if(__fso100661&&(__fso100661.__r||__fso100661.__b||__fso100661.__c))return __fso100661;}
}
function __fsc100664(__fsL100575){
if(__fsL100575.a==="pkg-qty"){var __fso100657=__fsc100656(__fsL100575);if(__fso100657&&(__fso100657.__r||__fso100657.__b||__fso100657.__c))return __fso100657;}else{var __fso100663=__fsc100662(__fsL100575);if(__fso100663&&(__fso100663.__r||__fso100663.__b||__fso100663.__c))return __fso100663;}
}
function __fsc100666(__fsL100575){
if(__fsL100575.a==="pkg"){var __fso100655=__fsc100654(__fsL100575);if(__fso100655&&(__fso100655.__r||__fso100655.__b||__fso100655.__c))return __fso100655;}else{var __fso100665=__fsc100664(__fsL100575);if(__fso100665&&(__fso100665.__r||__fso100665.__b||__fso100665.__c))return __fso100665;}
}
function __fsc100668(__fsL100575){
if(__fsL100575.a==="plan"){var __fso100653=__fsc100652(__fsL100575);if(__fso100653&&(__fso100653.__r||__fso100653.__b||__fso100653.__c))return __fso100653;}else{var __fso100667=__fsc100666(__fsL100575);if(__fso100667&&(__fso100667.__r||__fso100667.__b||__fso100667.__c))return __fso100667;}
}
function __fsc100670(__fsL100575){
if(__fsL100575.a==="dip-apply"){var __fso100651=__fsc100650(__fsL100575);if(__fso100651&&(__fso100651.__r||__fso100651.__b||__fso100651.__c))return __fso100651;}else{var __fso100669=__fsc100668(__fsL100575);if(__fso100669&&(__fso100669.__r||__fso100669.__b||__fso100669.__c))return __fso100669;}
}
function __fsc100672(__fsL100575){
if(__fsL100575.a==="avoid"){var __fso100649=__fsc100648(__fsL100575);if(__fso100649&&(__fso100649.__r||__fso100649.__b||__fso100649.__c))return __fso100649;}else{var __fso100671=__fsc100670(__fsL100575);if(__fso100671&&(__fso100671.__r||__fso100671.__b||__fso100671.__c))return __fso100671;}
}
function __fsc100674(__fsL100575){
if(__fsL100575.a==="spice"){var __fso100647=__fsc100646(__fsL100575);if(__fso100647&&(__fso100647.__r||__fso100647.__b||__fso100647.__c))return __fso100647;}else{var __fso100673=__fsc100672(__fsL100575);if(__fso100673&&(__fso100673.__r||__fso100673.__b||__fso100673.__c))return __fso100673;}
}
function __fsc100676(__fsL100575){
if(__fsL100575.a==="flavor"){var __fso100645=__fsc100644(__fsL100575);if(__fso100645&&(__fso100645.__r||__fso100645.__b||__fso100645.__c))return __fso100645;}else{var __fso100675=__fsc100674(__fsL100575);if(__fso100675&&(__fso100675.__r||__fso100675.__b||__fso100675.__c))return __fso100675;}
}
function __fsc100678(__fsL100575){
if(__fsL100575.a==="pot"){var __fso100643=__fsc100642(__fsL100575);if(__fso100643&&(__fso100643.__r||__fso100643.__b||__fso100643.__c))return __fso100643;}else{var __fso100677=__fsc100676(__fsL100575);if(__fso100677&&(__fso100677.__r||__fso100677.__b||__fso100677.__c))return __fso100677;}
}
function __fsc100680(__fsL100575){
if(!__fsL100575.t){var __fso100641=__fsc100640(__fsL100575);if(__fso100641&&(__fso100641.__r||__fso100641.__b||__fso100641.__c))return __fso100641;}else{var __fso100679=__fsc100678(__fsL100575);if(__fso100679&&(__fso100679.__r||__fso100679.__b||__fso100679.__c))return __fso100679;}
}
function __fsc100682(__fsL100575){
if(__fsL100575.a==="svc-done"){var __fso100639=__fsc100638(__fsL100575);if(__fso100639&&(__fso100639.__r||__fso100639.__b||__fso100639.__c))return __fso100639;}else{var __fso100681=__fsc100680(__fsL100575);if(__fso100681&&(__fso100681.__r||__fso100681.__b||__fso100681.__c))return __fso100681;}
}
