/* 点食成金补丁层 patch-08-patch-76056.js（原 index.html 76056 行，须在主脚本后按序加载） */
/* ============================================================
   点食成金 · 自助/火锅业态补丁层 BF（2026-12-20 通宵副本）
   基线：~/workspace/.dscj-build/app/index.html 当前源码 v1.0.78
   （已含 FC2/MT/CF/RT 补丁，BF 叠最外层）。
   原则：纯追加 script，只包装原函数 + render 后装饰，
   只在自助餐/火锅业态（bizModeName() 为「自助餐」或「火锅」）
   生效；其他业态零改动。隔离只藏入口不删数据。
   学海底捞式服务流程（等位关怀/入座关怀/服务呼叫待办/巡台/
   满意度/锅底拼锅/按人头套餐），不抄任何品牌 logo/素材/品名，
   种子均为通用名、示例价。
   复用原引擎：自助计时与服务面板、syncPerPersonFees 按人收费、
   S.waitCall 等位、送单/退菜、billVoidModal 退单、交班/日结检查。
   未接通如实标：服务铃/手环硬件未接通（本机登记待办）、
   等位短信未接通、叫号器硬件未验证（走系统语音）、
   真支付走现有结账通道、后厨打印走现有打印队列。
   ============================================================ */
function __fsc100578(__fsL100575){
__fsL100575.push=function push(key,name,price,qty,note){
  if(!(qty>0)||__fsL100575.returned[key])return;
  __fsL100575.want.push({key:key,dishId:"",name:name,price:price,qty:qty,note:note||"",
   status:"sent",bfBill:true})};
}
function __fsc100579(__fsL100575){
if(!__fsL100575.__up.bfOn()||!__fsL100575.t||!Array.isArray(__fsL100575.t.order))return {__r:1,v:undefined};
__fsL100575.plan=(__fsL100575.__up.bfPlan(__fsL100575.t));__fsL100575.cfg=(__fsL100575.__up.bfCfg());__fsL100575.heads=(__fsL100575.__up.bfHeads(__fsL100575.t));
__fsL100575.returned=({});
__fsL100575.t.order.forEach(function(i){if(i.status==="returned")__fsL100575.returned[i.key]=1});
if(__fsL100575.plan.type!=="single"||!__fsL100575.__up.bfIsBuffet())
  __fsL100575.__up.bfRemoveLines(__fsL100575.t,function(i){return i.key==="buffet"&&i.status!=="returned"});
__fsL100575.want=([]);
if(__fsL100575.plan.type==="head"){
  __fsL100575.mins=(+(typeof gapCfg==="function"?gapCfg().buffetMinutes:120)||120);
  __fsL100575.push("bf-head-adult","成人自助",__fsL100575.cfg.adult,__fsL100575.heads.adult,"按人收费 · 限时"+__fsL100575.mins+"分钟");
  __fsL100575.push("bf-head-child","儿童自助",__fsL100575.cfg.child,__fsL100575.heads.child,"按人收费 · 儿童价");
  __fsL100575.push("bf-head-senior","老人自助",__fsL100575.cfg.senior,__fsL100575.heads.senior,"按人收费 · 老人价");
  __fsL100575.push("bf-head-free","幼儿免单",0,__fsL100575.heads.free,"免单 · 不收费");
 }else if(__fsL100575.plan.type==="pkg"){
  __fsL100575.pk=(__fsL100575.__up.bfPkg(__fsL100575.plan.pkgId));
  if(__fsL100575.pk)__fsL100575.push("bf-pkg",__fsL100575.pk.name,__fsL100575.pk.price,
   __fsL100575.pk.per==="person"?Math.max(1,__fsL100575.__up.bfPayingHeads(__fsL100575.t)):__fsL100575.plan.qty,
   (__fsL100575.pk.per==="person"?"套餐按人":"整桌套餐 · "+__fsL100575.pk.people+"人")+(__fsL100575.pk.desc?" · "+__fsL100575.pk.desc:""));
 }
__fsL100575.cur=(__fsL100575.t.order.filter(function(i){
  return __fsL100575.__up.BF_BILL_KEYS.indexOf(i.key)>=0&&i.status!=="returned"}));
}
function __fsc100580(__fsL100575){
__fsL100575.same=(__fsL100575.cur.length===__fsL100575.want.length&&__fsL100575.want.every(function(w){
  var c=__fsL100575.cur.filter(function(i){return i.key===w.key})[0];
  return c&&c.name===w.name&&c.price===w.price&&c.qty===w.qty}));
if(!__fsL100575.same){
  __fsL100575.__up.bfRemoveLines(__fsL100575.t,function(i){
   return __fsL100575.__up.BF_BILL_KEYS.indexOf(i.key)>=0&&i.status!=="returned"});
  __fsL100575.want.forEach(function(w){__fsL100575.t.order.push(w)})}
__fsL100575.over=(__fsL100575.t.order.filter(function(i){
  return i.key==="buffet-over"&&i.status!=="returned"})[0]);
if(__fsL100575.over&&__fsL100575.plan.type!=="single"){
  __fsL100575.units=(__fsL100575.__up.bfOverUnits(__fsL100575.t));
  if(!__fsL100575.units)__fsL100575.__up.bfRemoveLines(__fsL100575.t,function(i){
   return i.key==="buffet-over"&&i.status!=="returned"});
  else{
   __fsL100575.per=(+(typeof gapCfg==="function"?gapCfg().buffetOverPer30:20)||0);
   __fsL100575.over.price=__fsL100575.per*__fsL100575.units;__fsL100575.over.autoPrice=__fsL100575.per*__fsL100575.units;
   __fsL100575.over.qty=Math.max(1,__fsL100575.__up.bfPayingHeads(__fsL100575.t));
   __fsL100575.over.note="超时"+__fsL100575.units+"个30分钟/人"}}
}
function __fsc100581(__fsL100575){
if(__fsL100575.__up.bfHeadTotal(__fsL100575.t)>0)__fsL100575.t.people=__fsL100575.__up.bfHeadTotal(__fsL100575.t);
}
function __fsd100577(Lup,__this,__args,t){var __fsL100575={__up:Lup,__this:__this,__args:__args};__fsL100575.t=t;var __hs=[__fsc100578,__fsc100579,__fsc100580,__fsc100581];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsc100583(__fsL100575){
if(!__fsL100575.__up.bfOn()||!__fsL100575.t||!Array.isArray(__fsL100575.t.order))return {__r:1,v:undefined};
__fsL100575.b=(__fsL100575.__up.bfBase(__fsL100575.t));
__fsL100575.baseLine=(__fsL100575.t.order.filter(function(i){
  return i.key==="hotpot-base"&&i.status!=="returned"})[0]);
__fsL100575.wantName=(__fsL100575.b.flavors.join("+"));
__fsL100575.wantNote=(__fsL100575.b.pot+" · "+__fsL100575.b.spice+(__fsL100575.b.avoid.length?" · "+__fsL100575.b.avoid.join("、"):""));
}
function __fsc100584(__fsL100575){
if(__fsL100575.b.flavors.length){
  if(!__fsL100575.baseLine)__fsL100575.t.order.push({key:"hotpot-base",dishId:"",name:__fsL100575.wantName,
   price:__fsL100575.__up.bfBaseAmt(__fsL100575.t),qty:1,status:"new",modeFee:true,bfBase:true,note:__fsL100575.wantNote});
  else if(__fsL100575.baseLine.bfBase&&(__fsL100575.baseLine.name!==__fsL100575.wantName
   ||__fsL100575.baseLine.price!==__fsL100575.__up.bfBaseAmt(__fsL100575.t)||__fsL100575.baseLine.note!==__fsL100575.wantNote)){
   __fsL100575.baseLine.name=__fsL100575.wantName;__fsL100575.baseLine.price=__fsL100575.__up.bfBaseAmt(__fsL100575.t);__fsL100575.baseLine.note=__fsL100575.wantNote}
 }else if(__fsL100575.baseLine&&__fsL100575.baseLine.bfBase)
  __fsL100575.__up.bfRemoveLines(__fsL100575.t,function(i){
   return i.key==="hotpot-base"&&i.status!=="returned"&&i.bfBase});
__fsL100575.dipLine=(__fsL100575.t.order.filter(function(i){
  return i.key==="hotpot-dip"&&i.status!=="returned"})[0]);
__fsL100575.dipPrice=((typeof modeCfg==="function")?+modeCfg().dipPrice||6:6);
}
function __fsc100585(__fsL100575){
__fsL100575.dipQty=(Math.max(1,parseInt(__fsL100575.b.dipPeople,10)||1));
if(__fsL100575.b.dipOn){
  if(!__fsL100575.dipLine)__fsL100575.t.order.push({key:"hotpot-dip",dishId:"",name:"蘸料",
   price:__fsL100575.dipPrice,qty:__fsL100575.dipQty,status:"new",modeFee:true,bfDip:true,note:"蘸料按人"});
  else if(__fsL100575.dipLine.bfDip){__fsL100575.dipLine.price=__fsL100575.dipPrice;__fsL100575.dipLine.qty=__fsL100575.dipQty}
 }else if(__fsL100575.dipLine&&__fsL100575.dipLine.bfDip)
  __fsL100575.__up.bfRemoveLines(__fsL100575.t,function(i){
   return i.key==="hotpot-dip"&&i.status!=="returned"&&i.bfDip});
}
function __fsd100582(Lup,__this,__args,t){var __fsL100575={__up:Lup,__this:__this,__args:__args};__fsL100575.t=t;var __hs=[__fsc100583,__fsc100584,__fsc100585];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsc100587(__fsL100575){
__fsL100575.cfg=(__fsL100575.__up.bfCfg());__fsL100575.plan=(__fsL100575.__up.bfPlan(__fsL100575.t));__fsL100575.heads=(__fsL100575.__up.bfHeads(__fsL100575.t));__fsL100575.b=(__fsL100575.__up.bfBase(__fsL100575.t));
__fsL100575.g=((typeof gapCfg==="function")?gapCfg():{});
__fsL100575.mins=(+__fsL100575.g.buffetMinutes||120);__fsL100575.el=(__fsL100575.__up.bfElapsedMin(__fsL100575.t));__fsL100575.left=(__fsL100575.mins-__fsL100575.el);__fsL100575.over=(__fsL100575.__up.bfOverUnits(__fsL100575.t));
__fsL100575.dipPrice=((typeof modeCfg==="function")?+modeCfg().dipPrice||6:6);
__fsL100575.pend=(__fsL100575.__up.bfPendingSvc(__fsL100575.t));
__fsL100575.rounds=(Array.isArray(__fsL100575.t.bfRounds)?__fsL100575.t.bfRounds:[]);
__fsL100575.h=('<div class="bf-panel"><div class="row" style="align-items:center;flex-wrap:wrap;gap:8px">'
  +'<b style="font-size:17px">'+(__fsL100575.__up.bfIsBuffet()?"自助餐":"火锅")+' · 锅底计费加菜服务</b>'
  +'<span class="badge b-res">'+__fsL100575.heads.adult+'成人'
  +(__fsL100575.heads.child?" "+__fsL100575.heads.child+"儿童":"")+(__fsL100575.heads.senior?" "+__fsL100575.heads.senior+"老人":"")
  +(__fsL100575.heads.free?" "+__fsL100575.heads.free+"幼儿":"")+' · 共'+__fsL100575.__up.bfHeadTotal(__fsL100575.t)+'人</span>'
  +'<span class="badge '+(__fsL100575.left>=0?"b-free":"b-busy")+'">已用'+__fsL100575.el+'分钟 · '
  +(__fsL100575.left>=0?"还剩"+__fsL100575.left+"分钟":"超时"+(-__fsL100575.left)+"分钟")+'</span>'
  +'<span class="badge b-busy">服务铃未接通</span></div>');
__fsL100575.h+='<div class="bf-sec"><b>锅底选配</b> <span class="muted">拼锅按所选锅底均价入单</span>'
  +'<div class="row bf-wrap">'+__fsL100575.__up.BF_POTS.map(function(p){
    return __fsL100575.__up.bfChip("pot",p[0],__fsL100575.b.pot===p[0])}).join("")+'</div>'
  +'<div class="row bf-wrap">'+__fsL100575.__up.BF_BASES.map(function(x){
    return __fsL100575.__up.bfChip("flavor",x[0],__fsL100575.b.flavors.indexOf(x[0])>=0,
     'data-p="'+x[1]+'"')}).join("")
   .replace(/<\/button>/g,function(m){return m})+'</div>'
  +'<div class="muted" style="margin-top:4px">'
  +__fsL100575.__up.BF_BASES.map(function(x){return x[0]+" "+money(x[1])}).join(" · ")+'</div>'
  +'<div class="row bf-wrap"><span>辣度</span>'
  +["不辣","微辣","中辣","特辣"].map(function(n){
    return __fsL100575.__up.bfChip("spice",n,__fsL100575.b.spice===n)}).join("")
  +'<span>忌口</span>'
  +["不要香菜","不要葱","免葱姜蒜"].map(function(n){
    return __fsL100575.__up.bfChip("avoid",n,__fsL100575.b.avoid.indexOf(n)>=0)}).join("")+'</div>'
  +'<div class="row bf-wrap"><label class="row" style="gap:6px"><input type="checkbox"'
  +' data-bf-change="dip-on"'+(__fsL100575.b.dipOn?" checked":"")+'>蘸料</label>'
  +'<input id="bf-dip-people" type="number" min="1" style="width:76px" value="'
  +__fsL100575.b.dipPeople+'" aria-label="蘸料人数"><span>人 × '+money(__fsL100575.dipPrice)+'/人</span>'
  +'<button class="btn" data-bf-act="dip-apply">蘸料入单</button>'
  +(__fsL100575.b.flavors.length?'<span class="badge b-free">已选 '+esc(__fsL100575.b.pot)+' '
    +esc(__fsL100575.b.flavors.join("+"))+' '+money(__fsL100575.__up.bfBaseAmt(__fsL100575.t))+'</span>'
    :'<span class="muted">还没选锅底</span>')
  +'</div></div>';
__fsL100575.h+='<div class="bf-sec"><b>计费</b>'
  +'<div class="row bf-wrap">'
  +__fsL100575.__up.bfChip("plan","按人头",__fsL100575.plan.type==="head",'data-t="head"')
  +__fsL100575.__up.bfChip("plan","按套餐",__fsL100575.plan.type==="pkg",'data-t="pkg"')
  +(__fsL100575.__up.bfIsBuffet()?'':'<button class="btn'+(__fsL100575.plan.type==="single"?" pri":"")
    +'" style="min-height:44px" data-bf-act="plan" data-t="single">单点</button>')
  +'</div>';
if(__fsL100575.plan.type==="head"){
  __fsL100575.h+=[["adult","成人",__fsL100575.cfg.adult],["child","儿童",__fsL100575.cfg.child],
      ["senior","老人",__fsL100575.cfg.senior],["free","幼儿免单",0]].map(function(x){
   return '<div class="row" style="margin-top:8px;align-items:center;gap:10px">'
    +'<span style="min-width:92px">'+x[1]+' '+money(x[2])+'/人</span>'
    +'<button class="btn big" data-bf-act="head" data-k="'+x[0]+'" data-d="-1">−</button>'
    +'<b style="min-width:44px;text-align:center;font-size:19px">'+__fsL100575.heads[x[0]]+' 人</b>'
    +'<button class="btn big" data-bf-act="head" data-k="'+x[0]+'" data-d="1">＋</button>'
    +'<span class="muted">'+money(__fsL100575.__up.bfR2(x[2]*__fsL100575.heads[x[0]]))+'</span></div>'}).join("")
   +'<div class="muted" style="margin-top:6px">限时 '+__fsL100575.mins+' 分钟，超时每30分钟加收 '
   +money(__fsL100575.g.buffetOverPer30||0)+'/付费人'
   +(__fsL100575.over?' · 本桌已超时 '+__fsL100575.over+' 个30分钟':'')+'；改人数自动同步计费行。</div>';
 }else if(__fsL100575.plan.type==="pkg"){
  __fsL100575.h+='<div class="row bf-wrap">'+__fsL100575.cfg.pkgs.map(function(p){
    return '<button class="btn'+(__fsL100575.plan.pkgId===p.id?" pri":"")
     +'" style="min-height:48px" data-bf-act="pkg" data-id="'+p.id+'">'
     +esc(p.name)+' '+money(p.price)+(p.per==="person"?"/人":"/桌")+'</button>'}).join("")
   +'</div>'
   +(function(){var p=__fsL100575.__up.bfPkg(__fsL100575.plan.pkgId);if(!p)return '<div class="muted">选一个套餐入单</div>';
     return '<div class="row bf-wrap"><span>'+esc(p.name)+' · '+esc(p.desc||"")+'</span>'
      +(p.per==="table"
        ?'<button class="btn big" data-bf-act="pkg-qty" data-d="-1">−</button>'
         +'<b style="min-width:60px;text-align:center">'+__fsL100575.plan.qty+' 套</b>'
         +'<button class="btn big" data-bf-act="pkg-qty" data-d="1">＋</button>'
        :'<span>按付费人数 '+__fsL100575.__up.bfPayingHeads(__fsL100575.t)+' 人计</span>')
      +'</div>'})()
   +'<div class="row bf-wrap"><span>人数</span>'
   +[["adult","成人"],["child","儿童"],["senior","老人"],["free","幼儿"]].map(function(x){
     return '<span>'+x[1]+'</span><button class="btn" data-bf-act="head" data-k="'
      +x[0]+'" data-d="-1">−</button><b>'+__fsL100575.heads[x[0]]+'</b>'
      +'<button class="btn" data-bf-act="head" data-k="'+x[0]+'" data-d="1">＋</button>'}).join("")
   +'</div>';
 }else{
  __fsL100575.h+='<div class="muted" style="margin-top:6px">单点计费：锅底+蘸料+菜品入单结算；切按人头/套餐即按档位收费。</div>'
   +'<div class="row bf-wrap"><span>人数</span>'
   +'<button class="btn" data-bf-act="head" data-k="adult" data-d="-1">−</button>'
   +'<b>'+__fsL100575.heads.adult+' 人</b>'
   +'<button class="btn" data-bf-act="head" data-k="adult" data-d="1">＋</button></div>';
 }
__fsL100575.h+='</div>';
}
function __fsc100588(__fsL100575){
__fsL100575.h+='<div class="bf-sec"><b>加菜</b> <span class="muted">已送 '
  +__fsL100575.rounds.length+' 轮'
  +(__fsL100575.rounds.length?' · 上轮 '+esc(__fsL100575.rounds[__fsL100575.rounds.length-1].at||"")+" "
    +esc(__fsL100575.rounds[__fsL100575.rounds.length-1].items||""):"")+'</span>'
  +'<div class="row bf-wrap"><input class="grow" autocomplete="off"'
  +' placeholder="搜加菜菜名" aria-label="搜加菜" value="'+esc(__fsL100575.__up._bfAddQ)+'"'
  +' oninput="bfAddInput(this.value)">'
  +'<button class="btn'+(!__fsL100575.__up._bfHalf?" pri":"")+'" data-bf-act="half" data-v="0">整份</button>'
  +'<button class="btn'+(__fsL100575.__up._bfHalf?" pri":"")+'" data-bf-act="half" data-v="1">半份</button></div>'
  +'<div id="bfAddRes" class="row bf-wrap">'+__fsL100575.__up.bfAddListHtml()+'</div>'
  +'<div class="muted" style="margin-top:4px">点菜加入本桌订单，点「送单」下厨并记一轮加菜；后厨打印走现有打印队列。</div></div>';
__fsL100575.h+='<div class="bf-sec"><b>服务呼叫</b> <span class="muted">本机登记待办，服务铃/手环未接通</span>';
if(!__fsL100575.__up.bfIsBuffet())
  __fsL100575.h+='<div class="row bf-wrap">'+__fsL100575.__up.BF_CALLS.map(function(n){
    return __fsL100575.__up.bfChip("call",n,false)}).join("")+'</div>'
   +'<div class="row bf-wrap"><span class="muted">入座关怀</span>'
   +__fsL100575.__up.BF_CARE.map(function(n){
     return __fsL100575.__up.bfChip("care",n,(__fsL100575.t.buffetCare||[]).indexOf(n)>=0)}).join("")+'</div>';
 else
  __fsL100575.h+='<div class="muted" style="margin-top:4px">呼叫按钮在上方「计时与服务」面板，与这里共用同一份待办。</div>';
__fsL100575.h+='<div style="margin-top:8px"><b>本桌待办 '+__fsL100575.pend.length+' 件</b>'
  +(__fsL100575.pend.length?__fsL100575.pend.map(function(r){
    var waitMin=Math.max(0,Math.floor((Date.now()-(r.ts||Date.now()))/60000));
    return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
     +'<span class="grow"><b>'+esc(r.name)+'</b> <span class="muted">'
     +esc(r.at||"")+' 呼叫 · 已等 '+waitMin+' 分钟</span>'
     +(waitMin>=__fsL100575.cfg.svcWarnMin?' <span class="badge" style="background:#fee4e2;color:#b42318">超时</span>':"")
     +'</span><button class="btn pri" data-bf-act="svc-done" data-tid="'+__fsL100575.t.id
     +'" data-id="'+r.id+'">完成</button></div>'}).join("")
   :'<div class="muted">暂无待办</div>')
  +'</div></div>';
__fsL100575.h+='<div class="row bf-wrap" style="margin-top:12px">'
  +'<button class="btn big grow" data-bf-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big grow" data-bf-act="seed-open">一键套用分类</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">'
  +(__fsL100575.__up.bfIsBuffet()?"自助":"火锅")+'规则</summary>'
  +'<div class="row bf-wrap" style="margin-top:8px">'
  +'<label>成人 <input id="bf-cfg-adult" type="number" min="0" step="1" value="'+__fsL100575.cfg.adult+'" style="width:80px"></label>'
  +'<label>儿童 <input id="bf-cfg-child" type="number" min="0" step="1" value="'+__fsL100575.cfg.child+'" style="width:80px"></label>'
  +'<label>老人 <input id="bf-cfg-senior" type="number" min="0" step="1" value="'+__fsL100575.cfg.senior+'" style="width:80px"></label>'
  +'<label>限时分钟 <input id="bf-cfg-mins" type="number" min="0" step="10" value="'+__fsL100575.mins+'" style="width:80px"></label>'
  +'<label>超时/30分 <input id="bf-cfg-over" type="number" min="0" step="1" value="'+(__fsL100575.g.buffetOverPer30||0)+'" style="width:80px"></label>'
  +'<label>蘸料/人 <input id="bf-cfg-dip" type="number" min="0" step="0.5" value="'+__fsL100575.dipPrice+'" style="width:80px"></label>'
  +'<label>等位均等分钟/组 <input id="bf-cfg-wait" type="number" min="1" step="1" value="'+__fsL100575.cfg.waitAvgMin+'" style="width:80px"></label>'
  +'</div><div class="row bf-wrap">'
  +__fsL100575.cfg.pkgs.map(function(p,i){
    return '<label>'+esc(p.name)+' <input id="bf-cfg-pkg-'+i
     +'" type="number" min="0" step="1" value="'+p.price+'" style="width:84px"></label>'}).join("")
  +'<button class="btn pri" data-bf-act="cfg-save">保存规则</button></div>'
  +'<div class="muted" style="margin-top:6px">服务铃/手环未接通 · 等位短信未接通 · '
  +'叫号器未验证走语音 · 真支付走现有结账通道</div></details></div>';
return {__r:1,v:(__fsL100575.h)};
}
function __fsd100586(Lup,__this,__args,t){var __fsL100575={__up:Lup,__this:__this,__args:__args};__fsL100575.t=t;var __hs=[__fsc100587,__fsc100588];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsc100590(__fsL100575){
__fsL100575.q=String(__fsL100575.q||"").trim();
__fsL100575.todayBills=((S.bills||[]).filter(function(b){
  return typeof billBizDate!=="function"||billBizDate(b)===today()}));
if(!__fsL100575.q)return {__r:1,v:(__fsL100575.todayBills.slice(0,8))};
__fsL100575.hit=((S.bills||[]).filter(function(b){
  return b.id===__fsL100575.q||String(b.id).slice(-6)===__fsL100575.q
   ||(b.memberPhone&&b.memberPhone===__fsL100575.q)
   ||(b.tableName&&b.tableName===__fsL100575.q)
   ||(b.label&&b.label===__fsL100575.q)}));
}
function __fsc100591(__fsL100575){
if(__fsL100575.hit.length)return {__r:1,v:(__fsL100575.hit.slice(0,8))};
return {__r:1,v:(__fsL100575.todayBills.filter(function(b){
  return String(b.id).indexOf(__fsL100575.q)>=0
   ||(b.memberPhone||"").indexOf(__fsL100575.q)>=0
   ||(b.memberName||"").indexOf(__fsL100575.q)>=0
   ||(b.tableName||"").indexOf(__fsL100575.q)>=0}).slice(0,8))};
}
function __fsd100589(Lup,__this,__args,q){var __fsL100575={__up:Lup,__this:__this,__args:__args};__fsL100575.q=q;var __hs=[__fsc100590,__fsc100591];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsc100595(__fsL100575){
__fsL100575.__up.amt=__fsL100575.__up.__up.bfR2(__fsL100575.__up.amt+(__fsL100575.b.paid||0));
__fsL100575.x=(__fsL100575.b.buffet||{});
__fsL100575.__up.heads+=__fsL100575.x.heads||0;
__fsL100575.__up.paying+=__fsL100575.x.payingHeads||0;
__fsL100575.__up.rounds+=__fsL100575.x.rounds||0;
__fsL100575.__up.svcDone+=__fsL100575.x.svcDone||0;
__fsL100575.__up.svcTotal+=__fsL100575.x.svcTotal||0;
}
function __fsc100596(__fsL100575){
(__fsL100575.b.items||[]).forEach(function(i){
   if(i.status==="returned")return;
   if(i.key==="hotpot-base"||i.bfBase){__fsL100575.__up.baseN+=i.qty;__fsL100575.__up.baseAmt=__fsL100575.__up.__up.bfR2(__fsL100575.__up.baseAmt+i.price*i.qty)}
   if(i.key==="bf-pkg"){__fsL100575.__up.pkgN+=i.qty;__fsL100575.__up.pkgAmt=__fsL100575.__up.__up.bfR2(__fsL100575.__up.pkgAmt+i.price*i.qty)}
   if(i.key==="buffet-over"||i.buffetOver)__fsL100575.__up.overAmt=__fsL100575.__up.__up.bfR2(__fsL100575.__up.overAmt+i.price*i.qty);
   if(i.key==="hotpot-dip"||i.bfDip)__fsL100575.__up.dipAmt=__fsL100575.__up.__up.bfR2(__fsL100575.__up.dipAmt+i.price*i.qty)})
}
function __fsd100594(Lup,__this,__args,b){var __fsL100575={__up:Lup,__this:__this,__args:__args};__fsL100575.b=b;var __hs=[__fsc100595,__fsc100596];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsp100593(__fsL100575){return (function (b){return __fsd100594(__fsL100575,this,arguments,b)})}
function __fsc100597(__fsL100575){
__fsL100575.bills=((S.bills||[]).filter(function(b){
  return b.ctx==="table"
   &&(typeof billBizDate!=="function"||billBizDate(b)===today())&&!b.voided
   &&(b.buffet||(b.items||[]).some(function(i){
     return i.bfBill||i.bfBase||i.buffet||i.key==="hotpot-base"}))}));
__fsL100575.amt=(0);__fsL100575.heads=(0);__fsL100575.paying=(0);__fsL100575.baseN=(0);__fsL100575.baseAmt=(0);__fsL100575.pkgN=(0);__fsL100575.pkgAmt=(0);__fsL100575.overAmt=(0);__fsL100575.dipAmt=(0);__fsL100575.rounds=(0);__fsL100575.svcDone=(0);__fsL100575.svcTotal=(0);
void((__fsL100575.bills).forEach(__fsp100593(__fsL100575)));
}
function __fsc100598(__fsL100575){
__fsL100575.returns=((S.bills||[]).filter(function(b){
  return (typeof billBizDate!=="function"||billBizDate(b)===today())
   &&(b.voided||(b.refundAmt||0)>0)}));
__fsL100575.waitToday=((S.waitCall||[]).filter(function(q){return q.bfSeatedAt||q.status!=="seated"}));
__fsL100575.seated=((S.waitCall||[]).filter(function(q){return q.status==="seated"}).length);
return {__r:1,v:({orders:__fsL100575.bills.length,amt:__fsL100575.amt,heads:__fsL100575.heads,paying:__fsL100575.paying,
  perHead:__fsL100575.paying?__fsL100575.__up.bfR2(__fsL100575.amt/__fsL100575.paying):0,baseN:__fsL100575.baseN,baseAmt:__fsL100575.baseAmt,
  pkgN:__fsL100575.pkgN,pkgAmt:__fsL100575.pkgAmt,overAmt:__fsL100575.overAmt,dipAmt:__fsL100575.dipAmt,rounds:__fsL100575.rounds,
  svcDone:__fsL100575.svcDone,svcTotal:__fsL100575.svcTotal,
  svcRate:__fsL100575.svcTotal?Math.round(__fsL100575.svcDone/__fsL100575.svcTotal*100):100,
  returns:__fsL100575.returns.length,
  returnAmt:__fsL100575.__up.bfR2(__fsL100575.returns.reduce(function(s,b){
   return s+(b.refundAmt||b.voidedAmt||0)},0)),
  waiting:__fsL100575.__up.bfWaitList().length,seated:__fsL100575.seated,
  pendingSvc:__fsL100575.__up.bfAllPending().length,
  busy:(S.tables||[]).filter(function(t){return t.status==="busy"}).length})};
}
function __fsd100592(Lup,__this,__args){var __fsL100575={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100597,__fsc100598];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsc100600(__fsL100575){
__fsL100575.t=(__fsL100575.__up.bfTable());
__fsL100575.__up.bfSyncTable(__fsL100575.t);
__fsL100575.catReset=(false);
document.querySelectorAll('[data-act="cat"]').forEach(function(b){
   var c=b.getAttribute("data-c");
   if(c&&c!=="全部"&&__fsL100575.__up.bfCatHidden(c)){__fsL100575.__up.bfHideEl(b);
    if(b.classList.contains("on"))__fsL100575.catReset=true}});
document.querySelectorAll('[data-act="add-dish"]').forEach(function(b){
   var d=dishById(b.getAttribute("data-id"));
   if(d&&__fsL100575.__up.bfCatHidden(d.cat))__fsL100575.__up.bfHideEl(b)});
if(__fsL100575.catReset&&typeof catF!=="undefined"){catF="";render();return {__r:1,v:undefined};}
__fsL100575.card=(document.querySelector("#view .card.cart"));
}
function __fsc100601(__fsL100575){
if(__fsL100575.card&&!__fsL100575.card.querySelector(".bf-panel")){
   /* 原火锅锅底面板与 BF 锅底选配重复，藏原面板（数据行兼容） */
   __fsL100575.card.querySelectorAll("div").forEach(function(div){
    var bb=div.querySelector(":scope > .row > b");
    if(bb&&bb.textContent.trim()==="火锅 · 锅底蘸料")__fsL100575.__up.bfHideEl(div)});
   __fsL100575.wrap=(document.createElement("div"));
   __fsL100575.wrap.innerHTML=__fsL100575.__up.bfPanelHtml(__fsL100575.t);
   __fsL100575.panel=(__fsL100575.wrap.firstChild);
   __fsL100575.anchor=(null);
   __fsL100575.card.querySelectorAll("div").forEach(function(div){
    if(__fsL100575.anchor)return;
    var bb=div.querySelector(":scope > .row > b");
    if(bb&&/计时与服务/.test(bb.textContent))__fsL100575.anchor=div});
   if(__fsL100575.anchor)__fsL100575.card.insertBefore(__fsL100575.panel,__fsL100575.anchor);
   else __fsL100575.card.appendChild(__fsL100575.panel);
  }
}
function __fsc100603(__fsL100575){
document.body.classList.toggle("bf-on",__fsL100575.__up.bfOn());
if(!__fsL100575.__up.bfOn())return {__r:1,v:undefined};
__fsL100575.__up.bfIsolate();
if(typeof view==="undefined")return {__r:1,v:undefined};
if(view==="biz"&&__fsL100575.__up.bfTable()){var __fso100602=__fsc100600(__fsL100575);if(!__fso100602)__fso100602=__fsc100601(__fsL100575);if(__fso100602&&(__fso100602.__r||__fso100602.__b||__fso100602.__c))return __fso100602;}
}
function __fsc100604(__fsL100575){
if((view==="biz"&&!__fsL100575.__up.bfTable())||view==="call"){
  __fsL100575.host=(document.querySelector("#view .biz-main")||document.querySelector("#view"));
  if(__fsL100575.host&&!__fsL100575.host.querySelector(".bf-board")){
   __fsL100575.w=(document.createElement("div"));__fsL100575.w.innerHTML=__fsL100575.__up.bfWaitBoardHtml();
   __fsL100575.host.insertBefore(__fsL100575.w.firstChild,__fsL100575.host.firstChild)}
 }
}
function __fsd100599(Lup,__this,__args){var __fsL100575={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100603,__fsc100604];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100575);if(__o&&__o.__r)return __o.v}}
function __fsc100605(__fsL100575){
__fsL100575.bfMode=function bfMode(){try{return typeof bizModeName==="function"?bizModeName():""}catch(e){return ""}};
__fsL100575.bfOn=function bfOn(){var m=__fsL100575.bfMode();return m==="自助餐"||m==="火锅"};
__fsL100575.bfIsBuffet=function bfIsBuffet(){return __fsL100575.bfMode()==="自助餐"};
__fsL100575.bfR2=function bfR2(n){return Math.round((+n||0)*100)/100};
}
function __fsc100606(__fsL100575){
__fsL100575.bfCfg=function bfCfg(){
 if(!S.buffetCfg||typeof S.buffetCfg!=="object")S.buffetCfg={};
 var c=S.buffetCfg,g=(typeof gapCfg==="function")?gapCfg():{};
 if(c.adult==null)c.adult=+g.buffetPrice||98;
 if(c.child==null)c.child=49;
 if(c.senior==null)c.senior=68;
 if(c.waitAvgMin==null)c.waitAvgMin=12;
 if(c.svcWarnMin==null)c.svcWarnMin=5;
 if(!Array.isArray(c.pkgs)||!c.pkgs.length)
  c.pkgs=__fsL100575.BF_PKGS_DEF.map(function(p){return{id:p.id,name:p.name,price:p.price,per:p.per,people:p.people,desc:p.desc}});
 return c};
__fsL100575.bfPkg=function bfPkg(id){return __fsL100575.bfCfg().pkgs.filter(function(p){return p.id===id})[0]||null};
}
function __fsc100607(__fsL100575){
__fsL100575.bfTable=function bfTable(){return (typeof curTable!=="undefined"&&curTable&&typeof tableById==="function")
 ?tableById(curTable):null};
__fsL100575.bfHeads=function bfHeads(t){
 if(!t.bfHeads||typeof t.bfHeads!=="object")
  t.bfHeads={adult:Math.max(0,parseInt(t.people,10)||0),child:0,senior:0,free:0};
 ["adult","child","senior","free"].forEach(function(k){
  t.bfHeads[k]=Math.max(0,parseInt(t.bfHeads[k],10)||0)});
 return t.bfHeads};
__fsL100575.bfHeadTotal=function bfHeadTotal(t){var h=__fsL100575.bfHeads(t);return h.adult+h.child+h.senior+h.free};
__fsL100575.bfPayingHeads=function bfPayingHeads(t){var h=__fsL100575.bfHeads(t);return h.adult+h.child+h.senior};
__fsL100575.bfPlan=function bfPlan(t){
 if(!t.bfPlan||typeof t.bfPlan!=="object")
  t.bfPlan={type:__fsL100575.bfIsBuffet()?"head":"single",pkgId:"",qty:1};
 if(!t.bfPlan.qty||t.bfPlan.qty<1)t.bfPlan.qty=1;
 return t.bfPlan};
__fsL100575.bfPotSlots=function bfPotSlots(pot){
 var x=__fsL100575.BF_POTS.filter(function(p){return p[0]===pot})[0];return x?x[1]:1};
__fsL100575.bfBasePrice=function bfBasePrice(name){
 var x=__fsL100575.BF_BASES.filter(function(b){return b[0]===name})[0];return x?x[1]:0};
}
function __fsc100608(__fsL100575){
__fsL100575.bfBase=function bfBase(t){
 if(!t.bfBase||typeof t.bfBase!=="object"){
  var line=(t.order||[]).filter(function(i){return i.key==="hotpot-base"})[0];
  t.bfBase={pot:"单锅",flavors:line?[line.name]:[],spice:"微辣",avoid:[],
   dipOn:false,dipPeople:Math.max(1,parseInt(t.people,10)||2)}}
 if(!Array.isArray(t.bfBase.flavors))t.bfBase.flavors=[];
 if(!Array.isArray(t.bfBase.avoid))t.bfBase.avoid=[];
 return t.bfBase};
__fsL100575.bfBaseAmt=function bfBaseAmt(t){
 var b=__fsL100575.bfBase(t);if(!b.flavors.length)return 0;
 var sum=b.flavors.reduce(function(s,n){return s+__fsL100575.bfBasePrice(n)},0);
 return __fsL100575.bfR2(sum/b.flavors.length)};
__fsL100575.bfSvc=function bfSvc(t){
 if(!Array.isArray(t.buffetSvc))t.buffetSvc=[];
 if(!Array.isArray(t.buffetCare))t.buffetCare=[];
 if(!Array.isArray(t.buffetPatrol))t.buffetPatrol=[];
 return t.buffetSvc};
__fsL100575.bfPendingSvc=function bfPendingSvc(t){return __fsL100575.bfSvc(t).filter(function(r){return !r.done})};
}
