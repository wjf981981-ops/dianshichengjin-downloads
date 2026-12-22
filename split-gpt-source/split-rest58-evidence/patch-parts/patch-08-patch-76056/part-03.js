/* ---------- 本桌面板：锅底 / 计费 / 加菜 / 服务 / 规则 ---------- */
function bfChip(act,name,on,extra){
 return '<button class="btn'+(on?" pri":"")+'" style="min-height:44px" data-bf-act="'
  +act+'" data-n="'+esc(name)+'" '+(extra||"")+' aria-pressed="'+!!on+'">'
  +(on?"✓ ":"")+esc(name)+'</button>'}
function bfPanelHtml(t){
 var cfg=bfCfg(),plan=bfPlan(t),heads=bfHeads(t),b=bfBase(t);
 var g=(typeof gapCfg==="function")?gapCfg():{};
 var mins=+g.buffetMinutes||120,el=bfElapsedMin(t),left=mins-el,over=bfOverUnits(t);
 var dipPrice=(typeof modeCfg==="function")?+modeCfg().dipPrice||6:6;
 var pend=bfPendingSvc(t);
 var rounds=Array.isArray(t.bfRounds)?t.bfRounds:[];
 var h='<div class="bf-panel"><div class="row" style="align-items:center;flex-wrap:wrap;gap:8px">'
  +'<b style="font-size:17px">'+(bfIsBuffet()?"自助餐":"火锅")+' · 锅底计费加菜服务</b>'
  +'<span class="badge b-res">'+heads.adult+'成人'
  +(heads.child?" "+heads.child+"儿童":"")+(heads.senior?" "+heads.senior+"老人":"")
  +(heads.free?" "+heads.free+"幼儿":"")+' · 共'+bfHeadTotal(t)+'人</span>'
  +'<span class="badge '+(left>=0?"b-free":"b-busy")+'">已用'+el+'分钟 · '
  +(left>=0?"还剩"+left+"分钟":"超时"+(-left)+"分钟")+'</span>'
  +'<span class="badge b-busy">服务铃未接通</span></div>';
 /* 锅底选配 */
 h+='<div class="bf-sec"><b>锅底选配</b> <span class="muted">拼锅按所选锅底均价入单</span>'
  +'<div class="row bf-wrap">'+BF_POTS.map(function(p){
    return bfChip("pot",p[0],b.pot===p[0])}).join("")+'</div>'
  +'<div class="row bf-wrap">'+BF_BASES.map(function(x){
    return bfChip("flavor",x[0],b.flavors.indexOf(x[0])>=0,
     'data-p="'+x[1]+'"')}).join("")
   .replace(/<\/button>/g,function(m){return m})+'</div>'
  +'<div class="muted" style="margin-top:4px">'
  +BF_BASES.map(function(x){return x[0]+" "+money(x[1])}).join(" · ")+'</div>'
  +'<div class="row bf-wrap"><span>辣度</span>'
  +["不辣","微辣","中辣","特辣"].map(function(n){
    return bfChip("spice",n,b.spice===n)}).join("")
  +'<span>忌口</span>'
  +["不要香菜","不要葱","免葱姜蒜"].map(function(n){
    return bfChip("avoid",n,b.avoid.indexOf(n)>=0)}).join("")+'</div>'
  +'<div class="row bf-wrap"><label class="row" style="gap:6px"><input type="checkbox"'
  +' data-bf-change="dip-on"'+(b.dipOn?" checked":"")+'>蘸料</label>'
  +'<input id="bf-dip-people" type="number" min="1" style="width:76px" value="'
  +b.dipPeople+'" aria-label="蘸料人数"><span>人 × '+money(dipPrice)+'/人</span>'
  +'<button class="btn" data-bf-act="dip-apply">蘸料入单</button>'
  +(b.flavors.length?'<span class="badge b-free">已选 '+esc(b.pot)+' '
    +esc(b.flavors.join("+"))+' '+money(bfBaseAmt(t))+'</span>'
    :'<span class="muted">还没选锅底</span>')
  +'</div></div>';
 /* 按人头 / 套餐计费 */
 h+='<div class="bf-sec"><b>计费</b>'
  +'<div class="row bf-wrap">'
  +bfChip("plan","按人头",plan.type==="head",'data-t="head"')
  +bfChip("plan","按套餐",plan.type==="pkg",'data-t="pkg"')
  +(bfIsBuffet()?'':'<button class="btn'+(plan.type==="single"?" pri":"")
    +'" style="min-height:44px" data-bf-act="plan" data-t="single">单点</button>')
  +'</div>';
 if(plan.type==="head"){
  h+=[["adult","成人",cfg.adult],["child","儿童",cfg.child],
      ["senior","老人",cfg.senior],["free","幼儿免单",0]].map(function(x){
   return '<div class="row" style="margin-top:8px;align-items:center;gap:10px">'
    +'<span style="min-width:92px">'+x[1]+' '+money(x[2])+'/人</span>'
    +'<button class="btn big" data-bf-act="head" data-k="'+x[0]+'" data-d="-1">−</button>'
    +'<b style="min-width:44px;text-align:center;font-size:19px">'+heads[x[0]]+' 人</b>'
    +'<button class="btn big" data-bf-act="head" data-k="'+x[0]+'" data-d="1">＋</button>'
    +'<span class="muted">'+money(bfR2(x[2]*heads[x[0]]))+'</span></div>'}).join("")
   +'<div class="muted" style="margin-top:6px">限时 '+mins+' 分钟，超时每30分钟加收 '
   +money(g.buffetOverPer30||0)+'/付费人'
   +(over?' · 本桌已超时 '+over+' 个30分钟':'')+'；改人数自动同步计费行。</div>';
 }else if(plan.type==="pkg"){
  h+='<div class="row bf-wrap">'+cfg.pkgs.map(function(p){
    return '<button class="btn'+(plan.pkgId===p.id?" pri":"")
     +'" style="min-height:48px" data-bf-act="pkg" data-id="'+p.id+'">'
     +esc(p.name)+' '+money(p.price)+(p.per==="person"?"/人":"/桌")+'</button>'}).join("")
   +'</div>'
   +(function(){var p=bfPkg(plan.pkgId);if(!p)return '<div class="muted">选一个套餐入单</div>';
     return '<div class="row bf-wrap"><span>'+esc(p.name)+' · '+esc(p.desc||"")+'</span>'
      +(p.per==="table"
        ?'<button class="btn big" data-bf-act="pkg-qty" data-d="-1">−</button>'
         +'<b style="min-width:60px;text-align:center">'+plan.qty+' 套</b>'
         +'<button class="btn big" data-bf-act="pkg-qty" data-d="1">＋</button>'
        :'<span>按付费人数 '+bfPayingHeads(t)+' 人计</span>')
      +'</div>'})()
   +'<div class="row bf-wrap"><span>人数</span>'
   +[["adult","成人"],["child","儿童"],["senior","老人"],["free","幼儿"]].map(function(x){
     return '<span>'+x[1]+'</span><button class="btn" data-bf-act="head" data-k="'
      +x[0]+'" data-d="-1">−</button><b>'+heads[x[0]]+'</b>'
      +'<button class="btn" data-bf-act="head" data-k="'+x[0]+'" data-d="1">＋</button>'}).join("")
   +'</div>';
 }else{
  h+='<div class="muted" style="margin-top:6px">单点计费：锅底+蘸料+菜品入单结算；切按人头/套餐即按档位收费。</div>'
   +'<div class="row bf-wrap"><span>人数</span>'
   +'<button class="btn" data-bf-act="head" data-k="adult" data-d="-1">−</button>'
   +'<b>'+heads.adult+' 人</b>'
   +'<button class="btn" data-bf-act="head" data-k="adult" data-d="1">＋</button></div>';
 }
 h+='</div>';
 /* 加菜 */
 h+='<div class="bf-sec"><b>加菜</b> <span class="muted">已送 '
  +rounds.length+' 轮'
  +(rounds.length?' · 上轮 '+esc(rounds[rounds.length-1].at||"")+" "
    +esc(rounds[rounds.length-1].items||""):"")+'</span>'
  +'<div class="row bf-wrap"><input class="grow" autocomplete="off"'
  +' placeholder="搜加菜菜名" aria-label="搜加菜" value="'+esc(_bfAddQ)+'"'
  +' oninput="bfAddInput(this.value)">'
  +'<button class="btn'+(!_bfHalf?" pri":"")+'" data-bf-act="half" data-v="0">整份</button>'
  +'<button class="btn'+(_bfHalf?" pri":"")+'" data-bf-act="half" data-v="1">半份</button></div>'
  +'<div id="bfAddRes" class="row bf-wrap">'+bfAddListHtml()+'</div>'
  +'<div class="muted" style="margin-top:4px">点菜加入本桌订单，点「送单」下厨并记一轮加菜；后厨打印走现有打印队列。</div></div>';
 /* 服务呼叫：火锅全套 chips；自助与上方计时服务面板共用待办 */
 h+='<div class="bf-sec"><b>服务呼叫</b> <span class="muted">本机登记待办，服务铃/手环未接通</span>';
 if(!bfIsBuffet())
  h+='<div class="row bf-wrap">'+BF_CALLS.map(function(n){
    return bfChip("call",n,false)}).join("")+'</div>'
   +'<div class="row bf-wrap"><span class="muted">入座关怀</span>'
   +BF_CARE.map(function(n){
     return bfChip("care",n,(t.buffetCare||[]).indexOf(n)>=0)}).join("")+'</div>';
 else
  h+='<div class="muted" style="margin-top:4px">呼叫按钮在上方「计时与服务」面板，与这里共用同一份待办。</div>';
 h+='<div style="margin-top:8px"><b>本桌待办 '+pend.length+' 件</b>'
  +(pend.length?pend.map(function(r){
    var waitMin=Math.max(0,Math.floor((Date.now()-(r.ts||Date.now()))/60000));
    return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
     +'<span class="grow"><b>'+esc(r.name)+'</b> <span class="muted">'
     +esc(r.at||"")+' 呼叫 · 已等 '+waitMin+' 分钟</span>'
     +(waitMin>=cfg.svcWarnMin?' <span class="badge" style="background:#fee4e2;color:#b42318">超时</span>':"")
     +'</span><button class="btn pri" data-bf-act="svc-done" data-tid="'+t.id
     +'" data-id="'+r.id+'">完成</button></div>'}).join("")
   :'<div class="muted">暂无待办</div>')
  +'</div></div>';
 /* 退单 / 种子 / 规则 */
 h+='<div class="row bf-wrap" style="margin-top:12px">'
  +'<button class="btn big grow" data-bf-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big grow" data-bf-act="seed-open">一键套用分类</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">'
  +(bfIsBuffet()?"自助":"火锅")+'规则</summary>'
  +'<div class="row bf-wrap" style="margin-top:8px">'
  +'<label>成人 <input id="bf-cfg-adult" type="number" min="0" step="1" value="'+cfg.adult+'" style="width:80px"></label>'
  +'<label>儿童 <input id="bf-cfg-child" type="number" min="0" step="1" value="'+cfg.child+'" style="width:80px"></label>'
  +'<label>老人 <input id="bf-cfg-senior" type="number" min="0" step="1" value="'+cfg.senior+'" style="width:80px"></label>'
  +'<label>限时分钟 <input id="bf-cfg-mins" type="number" min="0" step="10" value="'+mins+'" style="width:80px"></label>'
  +'<label>超时/30分 <input id="bf-cfg-over" type="number" min="0" step="1" value="'+(g.buffetOverPer30||0)+'" style="width:80px"></label>'
  +'<label>蘸料/人 <input id="bf-cfg-dip" type="number" min="0" step="0.5" value="'+dipPrice+'" style="width:80px"></label>'
  +'<label>等位均等分钟/组 <input id="bf-cfg-wait" type="number" min="1" step="1" value="'+cfg.waitAvgMin+'" style="width:80px"></label>'
  +'</div><div class="row bf-wrap">'
  +cfg.pkgs.map(function(p,i){
    return '<label>'+esc(p.name)+' <input id="bf-cfg-pkg-'+i
     +'" type="number" min="0" step="1" value="'+p.price+'" style="width:84px"></label>'}).join("")
  +'<button class="btn pri" data-bf-act="cfg-save">保存规则</button></div>'
  +'<div class="muted" style="margin-top:6px">服务铃/手环未接通 · 等位短信未接通 · '
  +'叫号器未验证走语音 · 真支付走现有结账通道</div></details></div>';
 return h}

/* ---------- 退单直达（输单号/后6位/手机号/桌号） ---------- */
function bfFindBills(q){
 q=String(q||"").trim();
 var todayBills=(S.bills||[]).filter(function(b){
  return typeof billBizDate!=="function"||billBizDate(b)===today()});
 if(!q)return todayBills.slice(0,8);
 var hit=(S.bills||[]).filter(function(b){
  return b.id===q||String(b.id).slice(-6)===q
   ||(b.memberPhone&&b.memberPhone===q)
   ||(b.tableName&&b.tableName===q)
   ||(b.label&&b.label===q)});
 if(hit.length)return hit.slice(0,8);
 return todayBills.filter(function(b){
  return String(b.id).indexOf(q)>=0
   ||(b.memberPhone||"").indexOf(q)>=0
   ||(b.memberName||"").indexOf(q)>=0
   ||(b.tableName||"").indexOf(q)>=0}).slice(0,8)}
function bfBillRowsHtml(bills){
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
   +'</div>'}).join("")}
function bfReturnOpen(){
 showModal("<h2>退单 · 输单号</h2>"
  +'<div class="row"><input id="bf-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号 / 桌号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-bf-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退单原因</span>'
  +'<select id="bf-ret-reason">'
  +["客人取消","点错菜","菜品问题","重复结账","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="bfRetRes" style="margin-top:6px">'+bfBillRowsHtml(bfFindBills(""))+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("bf-ret-q");if(inp)inp.focus()}

/* ---------- 交班汇总 ---------- */
function bfSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="table"
   &&(typeof billBizDate!=="function"||billBizDate(b)===today())&&!b.voided
   &&(b.buffet||(b.items||[]).some(function(i){
     return i.bfBill||i.bfBase||i.buffet||i.key==="hotpot-base"}))});
 var amt=0,heads=0,paying=0,baseN=0,baseAmt=0,pkgN=0,pkgAmt=0,overAmt=0,
     dipAmt=0,rounds=0,svcDone=0,svcTotal=0;
 bills.forEach(function(b){
  amt=bfR2(amt+(b.paid||0));
  var x=b.buffet||{};
  heads+=x.heads||0;paying+=x.payingHeads||0;
  rounds+=x.rounds||0;svcDone+=x.svcDone||0;svcTotal+=x.svcTotal||0;
  (b.items||[]).forEach(function(i){
   if(i.status==="returned")return;
   if(i.key==="hotpot-base"||i.bfBase){baseN+=i.qty;baseAmt=bfR2(baseAmt+i.price*i.qty)}
   if(i.key==="bf-pkg"){pkgN+=i.qty;pkgAmt=bfR2(pkgAmt+i.price*i.qty)}
   if(i.key==="buffet-over"||i.buffetOver)overAmt=bfR2(overAmt+i.price*i.qty);
   if(i.key==="hotpot-dip"||i.bfDip)dipAmt=bfR2(dipAmt+i.price*i.qty)})});
 var returns=(S.bills||[]).filter(function(b){
  return (typeof billBizDate!=="function"||billBizDate(b)===today())
   &&(b.voided||(b.refundAmt||0)>0)});
 var waitToday=(S.waitCall||[]).filter(function(q){return q.bfSeatedAt||q.status!=="seated"});
 var seated=(S.waitCall||[]).filter(function(q){return q.status==="seated"}).length;
 return{orders:bills.length,amt:amt,heads:heads,paying:paying,
  perHead:paying?bfR2(amt/paying):0,baseN:baseN,baseAmt:baseAmt,
  pkgN:pkgN,pkgAmt:pkgAmt,overAmt:overAmt,dipAmt:dipAmt,rounds:rounds,
  svcDone:svcDone,svcTotal:svcTotal,
  svcRate:svcTotal?Math.round(svcDone/svcTotal*100):100,
  returns:returns.length,
  returnAmt:bfR2(returns.reduce(function(s,b){
   return s+(b.refundAmt||b.voidedAmt||0)},0)),
  waiting:bfWaitList().length,seated:seated,
  pendingSvc:bfAllPending().length,
  busy:(S.tables||[]).filter(function(t){return t.status==="busy"}).length}}
function bfSummaryHtml(){
 var s=bfSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card bf-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">'
  +(bfIsBuffet()?"自助餐":"火锅")+'交班检查</h3>'
  +row(s.orders+" 单 · "+s.heads+" 人（付费 "+s.paying+"）· 人均 "+money(s.perHead),money(s.amt))
  +row("锅底 "+s.baseN+" 锅 · 蘸料",money(s.baseAmt)+" · "+money(s.dipAmt))
  +row("套餐 "+s.pkgN+" 份 · 超时费",money(s.pkgAmt)+" · "+money(s.overAmt))
  +row("加菜 "+s.rounds+" 轮 · 服务完成 "+s.svcDone+"/"+s.svcTotal+"（"+s.svcRate+"%）",
       "待办 "+s.pendingSvc+" 件")
  +row("等位中 "+s.waiting+" 组 · 已入座 "+s.seated+" 组","营业中 "+s.busy+" 桌")
  +row("退单 "+s.returns+" 单",money(s.returnAmt))
  +'</div>'}

/* ---------- 装饰 ---------- */
function bfDecorate(){
 document.body.classList.toggle("bf-on",bfOn());
 if(!bfOn())return;
 bfIsolate();
 if(typeof view==="undefined")return;
 /* 点菜页：分类/菜品隔离 + 本桌面板 */
 if(view==="biz"&&bfTable()){
  var t=bfTable();bfSyncTable(t);
  var catReset=false;
  document.querySelectorAll('[data-act="cat"]').forEach(function(b){
   var c=b.getAttribute("data-c");
   if(c&&c!=="全部"&&bfCatHidden(c)){bfHideEl(b);
    if(b.classList.contains("on"))catReset=true}});
  document.querySelectorAll('[data-act="add-dish"]').forEach(function(b){
   var d=dishById(b.getAttribute("data-id"));
   if(d&&bfCatHidden(d.cat))bfHideEl(b)});
  if(catReset&&typeof catF!=="undefined"){catF="";render();return}
  var card=document.querySelector("#view .card.cart");
  if(card&&!card.querySelector(".bf-panel")){
   /* 原火锅锅底面板与 BF 锅底选配重复，藏原面板（数据行兼容） */
   card.querySelectorAll("div").forEach(function(div){
    var bb=div.querySelector(":scope > .row > b");
    if(bb&&bb.textContent.trim()==="火锅 · 锅底蘸料")bfHideEl(div)});
   var wrap=document.createElement("div");
   wrap.innerHTML=bfPanelHtml(t);
   var panel=wrap.firstChild;
   var anchor=null;
   card.querySelectorAll("div").forEach(function(div){
    if(anchor)return;
    var bb=div.querySelector(":scope > .row > b");
    if(bb&&/计时与服务/.test(bb.textContent))anchor=div});
   if(anchor)card.insertBefore(panel,anchor);
   else card.appendChild(panel);
  }
 }
 /* 桌台页 / 等位页：等位与服务看板 */
 if((view==="biz"&&!bfTable())||view==="call"){
  var host=document.querySelector("#view .biz-main")||document.querySelector("#view");
  if(host&&!host.querySelector(".bf-board")){
   var w=document.createElement("div");w.innerHTML=bfWaitBoardHtml();
   host.insertBefore(w.firstChild,host.firstChild)}
 }
}

