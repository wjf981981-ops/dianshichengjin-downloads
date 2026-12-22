function __fsc105798(__fsL105795){
__fsL105795.h3=(__fsL105795.card.querySelector("h3"));
if(!__fsL105795.h3&&(view==="store"||view==="group"))return {__r:1,v:undefined};
if(!__fsL105795.h3){/* 没标题的设置卡也补一个可点标题，不许漏折 */
   __fsL105795.fb=(__fsL105795.card.querySelector("b,strong"));
   __fsL105795.ft=(__fsL105795.fb?(__fsL105795.fb.textContent||"").trim():"");
   if(__fsL105795.ft.length>24)__fsL105795.ft="";
   __fsL105795.h3=document.createElement("h3");__fsL105795.h3.textContent=__fsL105795.ft||"设置";
   __fsL105795.card.insertBefore(__fsL105795.h3,__fsL105795.card.firstChild)}
__fsL105795.headEl=(__fsL105795.h3);
if(__fsL105795.h3.parentElement&&__fsL105795.h3.parentElement!==__fsL105795.card
   &&__fsL105795.h3.parentElement.parentElement===__fsL105795.card
   &&/(^| )row( |$)/.test(__fsL105795.h3.parentElement.className||""))
   __fsL105795.headEl=__fsL105795.h3.parentElement;
__fsL105795.body=(document.createElement("div"));
__fsL105795.body.className="fold-body";
__fsL105795.n=(__fsL105795.headEl.nextSibling);__fsL105795.moved=(0);
}
function __fsc105799(__fsL105795){
while(__fsL105795.n){__fsL105795.nx=(__fsL105795.n.nextSibling);__fsL105795.body.appendChild(__fsL105795.n);__fsL105795.moved++;__fsL105795.n=__fsL105795.nx}
if(!__fsL105795.moved)return {__r:1,v:undefined};
__fsL105795.card.appendChild(__fsL105795.body);
__fsL105795.title=((__fsL105795.h3.textContent||"").trim());
__fsL105795.base=(__fsL105795.title.replace(/[0-9０-９]/g,"").trim());
__fsL105795.__up.seen[__fsL105795.base]=(__fsL105795.__up.seen[__fsL105795.base]||0)+1;
__fsL105795.key=(foldKey(__fsL105795.card,__fsL105795.title,__fsL105795.__up.seen[__fsL105795.base]-1));
__fsL105795.card._foldKey=__fsL105795.key;
__fsL105795.card.classList.add("fold-card");
__fsL105795.h3.classList.add("fold-head");
__fsL105795.mv=(document.createElement("span"));
__fsL105795.mv.className="fold-move";
__fsL105795.mv.innerHTML='<span data-fold-move="-1" title="上移">↑</span>'
   +'<span data-fold-move="1" title="下移">↓</span>';
__fsL105795.h3.appendChild(__fsL105795.mv);
__fsL105795.open=(true);
setFold(__fsL105795.card,__fsL105795.open);
__fsL105795.__up.made++
}
function __fsd105797(Lup,__this,__args,card,ci){var __fsL105795={__up:Lup,__this:__this,__args:__args};__fsL105795.card=card;__fsL105795.ci=ci;var __hs=[__fsc105798,__fsc105799];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105795);if(__o&&__o.__r)return __o.v}}
function __fsp105796(__fsL105795){return (function (card,ci){return __fsd105797(__fsL105795,this,arguments,card,ci)})}
function __fsc105800(__fsL105795){
__fsL105795._openG=(window._resGroupOpen||"日常预订");
__fsL105795._resSecGroup=({resNew:"日常预订",resList:"日常预订",resCal:"日常预订",
   resMap:"日常预订",resIdle:"日常预订",resConflict:"日常预订",resRemind:"客户管理",resCust:"客户管理",resMoney:"押金签单",
   resSalesMgr:"销售管理",resSales:"销售管理",resTask:"任务中心",
   resRisk:"客户管理",resBanquetBook:"宴会管理",resBanquetMenu:"宴会管理",resBanquetSched:"宴会管理",resBanquetFollow:"宴会管理",resInvite:"通知触达",
   resCall:"通知触达",resSms:"通知触达",resReport:"预订报表",resTableCfg:"预订设置",resCfg:"预订设置"});
$$('[id^="gapPanel-"]',__fsL105795.root).forEach(function(pn){
   var k=pn.id.replace("gapPanel-","");
   var want=k==="deposit"?"客户管理":k==="warn"?"预订设置":null;
   pn.style.display=want&&want===__fsL105795._openG?"":"none"});
__fsL105795._resSel=(window._resSel||"resMap");
if(__fsL105795._resSel==="resFront")__fsL105795._resSel=window._resSel="resMap";
$$(".res-sec",__fsL105795.root).forEach(function(sec){
   sec.style.display=sec.id===__fsL105795._resSel?"":"none";/* 页面隔离：点哪个只显哪个，日历/桌台情况各自独立 */
   if(sec.id===__fsL105795._resSel&&sec.classList.contains("fold-card"))
    setFold(sec,true)});
}
function __fsc105801(__fsL105795){
$$(".card.fold-card",__fsL105795.root).forEach(function(c){
   if(c.classList.contains("res-sec"))return;
   if(c.closest(".res-sec")){c.style.display="";setFold(c,true);return}
   var t=(c.querySelector(".fold-head")||{}).textContent||"";
   t=t.replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   if(/订金审核/.test(t)){c.style.display=(__fsL105795._resSel==="resReport"
     &&typeof reserveAccess==="function"&&reserveAccess())?"":"none";return}
   if(t.indexOf("收费模块")===0){
    /* 付费墙只在收费页出现一次，不与桌台情况/日历同屏常驻串页 */
    c.style.display=(__fsL105795._resSel==="resMap"||__fsL105795._resSel==="resCal")?"none":"";
    setFold(c,true);return}
   c.style.display="none"})
}
function __fsc105803(__fsL105795){
__fsL105795._rep2=(document.getElementById("repSec-member"));
if(__fsL105795._rep2){__fsL105795._rep2._foldCat="报表";
    __fsL105795._rep2.style.display=__fsL105795._sel==="报表"?"":"none";
    __fsL105795._mr3=(document.getElementById("memberReport"));
    if(__fsL105795._mr3&&__fsL105795._mr3.parentNode===__fsL105795.root)__fsL105795.root.insertBefore(__fsL105795._rep2,__fsL105795._mr3)}
__fsL105795._mr2=(document.getElementById("memberReport"));
if(__fsL105795._mr2)__fsL105795._mr2.style.display="none";
__fsL105795._rch2=(document.getElementById("memberRecharge"));
if(__fsL105795._rch2)__fsL105795._rch2.style.display=((__fsL105795._showCard&&__fsL105795._showCard.id==="memberPacks")
    ||window._rcInlineMemberId)?"":"none";
__fsL105795._repSubsBox=(__fsL105795.rail.querySelector('[data-fold-subs="报表"]'));
__fsL105795._repSubs=((window._repPickData&&window._repPickData.member
     &&window._repPickData.member.subs)||[]);
}
function __fsc105804(__fsL105795){
if(__fsL105795._repSubsBox&&__fsL105795._repSubs.length){
    __fsL105795._mGroups=((typeof repGroupsFor==="function")
     ?repGroupsFor("member","会员报表",__fsL105795._repSubs):[["会员报表",__fsL105795._repSubs]]);
    __fsL105795._repSubsBox.innerHTML=__fsL105795._mGroups.map(function(g){
     return '<div class="rail-group-head" style="font-weight:800;color:#7a5a24;padding:8px 4px 2px">'
      +esc(g[0])+"</div>"
      +g[1].map(function(x){
       return '<button class="cat-sub'+((repSubByCat.member||__fsL105795._repSubs[0])===x?" on":"")
        +'" data-act="rep-sub" data-cat="member" data-v="'
        +esc(x)+'"'+railAttrs(x)+">"+railLabel(x)+"</button>"}).join("")}).join("")}
}
function __fsc105806(__fsL105795){
__fsL105795.rail=(document.createElement("div"));
__fsL105795.rail.className="fold-rail";
__fsL105795.catCards=({});
if(view==="finance")FOLD_CATEGORIES.finance.forEach(function(x){__fsL105795.catCards[x[0]]=[]});
$$(".card.fold-card",__fsL105795.root).forEach(function(c){
   var t=(c.querySelector(".fold-head")||{}).textContent||"";
   t=t.replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   var cat=c.closest("#customInSystem")?"自定义系统":foldCategoryOf(t);
   c._foldCat=cat;c._foldTitle=t;
   (__fsL105795.catCards[cat]=__fsL105795.catCards[cat]||[]).push(c)});
__fsL105795._co=((FOLD_CATEGORIES[view]||[]).map(function(x){return x[0]}));
Object.keys(__fsL105795.catCards).sort(function(a,b){return __fsL105795._co.indexOf(a)-__fsL105795._co.indexOf(b)})
   .forEach(function(cat){
   var cards=__fsL105795.catCards[cat];
   var singleSame=cards.length===1
    &&railShort(cat)===railShort(cards[0]._foldTitle||"",cards[0].id);
   var b=document.createElement("button");b.className="btn fold-cat-btn";
   b.innerHTML=railLabel(cat);
   railSetAttrs(b,singleSame?cards[0]._foldTitle:cat);
   b.setAttribute("data-fold-cat",cat);
   __fsL105795.rail.appendChild(b);
   var subs=document.createElement("div");subs.className="cat-subs fold-cat-subs";
   subs.style.display="flex";subs.setAttribute("data-fold-subs",cat);
   if(!singleSame)cards.forEach(function(c){
    var sb=document.createElement("button");sb.className="cat-sub";
    sb.innerHTML=railLabel(c._foldTitle||"设置",c.id);
    railSetAttrs(sb,c._foldTitle||"设置",c.id);
    sb.setAttribute("data-fold-rail",c._foldKey);
    subs.appendChild(sb)});
   __fsL105795.rail.appendChild(subs)});
__fsL105795.root.insertBefore(__fsL105795.rail,__fsL105795.root.firstChild);
__fsL105795._sel=((window._foldCatSel||{})[view]);
__fsL105795._cats=(Object.keys(__fsL105795.catCards).sort(function(a,b){
   return __fsL105795._co.indexOf(a)-__fsL105795._co.indexOf(b)}));
}
function __fsc105807(__fsL105795){
if(!__fsL105795._sel||__fsL105795._cats.indexOf(__fsL105795._sel)<0)
   __fsL105795._sel=(view==="delivery"&&__fsL105795._cats.indexOf("订单处理")>=0)?"订单处理":__fsL105795._cats[0];
if(!window._foldCatSel)window._foldCatSel={};
window._foldCatSel[view]=__fsL105795._sel;
__fsL105795._selCards=($$(".card.fold-card",__fsL105795.root).filter(function(c){return c._foldCat===__fsL105795._sel}));
__fsL105795._keepKey=((window._foldSelKey||{})[view]);
__fsL105795._showCard=(__fsL105795._selCards.filter(function(c){return c._foldKey===__fsL105795._keepKey})[0]||__fsL105795._selCards[0]);
$$(".card.fold-card",__fsL105795.root).forEach(function(c){
   var _t=(c.querySelector("h3")||{}).textContent||"";
   c.style.display=((view==="members"||view==="finance")&&__fsL105795._sel==="报表")
    ?"none":(c===__fsL105795._showCard?"":"none");
   if(_t.indexOf("收费模块")===0&&c===__fsL105795._showCard)setFold(c,true)});
}
function __fsc105808(__fsL105795){
if(__fsL105795._showCard&&!((view==="members"||view==="finance")&&__fsL105795._sel==="报表"))
   setFold(__fsL105795._showCard,true);
Array.prototype.forEach.call(__fsL105795.rail.querySelectorAll(".fold-cat-btn"),
   function(b){var on=b.getAttribute("data-fold-cat")===__fsL105795._sel;
    b.classList.toggle("on",on);
    var ar=b.querySelector(".fold-cat-arrow");
    if(ar)ar.textContent=on?"▾":"▸"});
Array.prototype.forEach.call(__fsL105795.rail.querySelectorAll(".fold-cat-subs"),
   function(d){d.style.display=d.getAttribute("data-fold-subs")===__fsL105795._sel?"flex":"none"});
Array.prototype.forEach.call(__fsL105795.rail.querySelectorAll(".cat-sub[data-fold-rail]"),
   function(b){b.classList.toggle("on",
    !!__fsL105795._showCard&&b.getAttribute("data-fold-rail")===__fsL105795._showCard._foldKey)});
}
function __fsc105809(__fsL105795){
$$(".card",__fsL105795.root).forEach(function(c){
   if(c.classList.contains("fold-card"))return;
   if(c.id==="repSec-member"||c.id==="repSec-finance")return;
   var t=((c.querySelector("h3")||{}).textContent||"")
    .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   if(!t)return;
   var cc=c.closest("#customInSystem")?"自定义系统":foldCategoryOf(t);
   c.setAttribute("data-foldcat",cc);
   c.style.display=((view==="members"||view==="finance")&&__fsL105795._sel==="报表")
    ?"none":((cc===__fsL105795._sel&&!__fsL105795._selCards.length)?"":"none")});
}
function __fsc105810(__fsL105795){
if(view==="finance"){
   __fsL105795._finRep=(document.getElementById("repSec-finance"));
   if(__fsL105795._finRep){__fsL105795._finRep._foldCat="报表";
    __fsL105795._finRep.style.display=__fsL105795._sel==="报表"?"":"none"}
   __fsL105795._finSubs=({"报表":(window._repPickData&&window._repPickData.finance
     &&window._repPickData.finance.subs||[]).map(function(x){
      return '<button class="cat-sub" data-act="rep-sub" data-cat="finance" data-v="'
       +esc(x)+'"'+railAttrs(x)+">"+railLabel(x)+"</button>"}).join(""),
    "资金往来":'<button class="cat-sub" data-nop-page="gapPanel-cashin"'+railAttrs("缴款")+">"+railLabel("缴款")+"</button>"
     +'<button class="cat-sub" data-nop-page="gapPanel-fin"'+railAttrs("账龄·负债")+">"+railLabel("账龄·负债")+"</button>"
     +'<button class="cat-sub" data-nop-page="gap3Panel-voucher"'+railAttrs("财务凭证导出")+">"+railLabel("财务凭证导出")+"</button>",
    "成本分析":'<button class="cat-sub" data-nop-page="opsPanel-kpi"'+railAttrs("成本三条线")+">"+railLabel("成本三条线")+"</button>"});
   Object.keys(__fsL105795._finSubs).forEach(function(k){
    var bx=__fsL105795.rail.querySelector('[data-fold-subs="'+k+'"]');
    if(bx&&__fsL105795._finSubs[k])bx.innerHTML=__fsL105795._finSubs[k]});
  }
}
function __fsc105811(__fsL105795){
if(view==="members"){var __fso105805=__fsc105803(__fsL105795);if(!__fso105805)__fso105805=__fsc105804(__fsL105795);if(__fso105805&&(__fso105805.__r||__fso105805.__b||__fso105805.__c))return __fso105805;}
}
function __fsc105813(__fsL105795){
__fsL105795._subsBox=(__fsL105795._selSub.parentElement);
if(__fsL105795._subsBox===__fsL105795._rail){
      __fsL105795._nb2=(__fsL105795._selSub.nextElementSibling);
      if(!(__fsL105795._nb2&&__fsL105795._nb2.classList&&__fsL105795._nb2.classList.contains("cat-subs"))){
       __fsL105795._nb2=document.createElement("div");__fsL105795._nb2.className="cat-subs";
       __fsL105795._rail.insertBefore(__fsL105795._nb2,__fsL105795._selSub.nextSibling)}
      __fsL105795._subsBox=__fsL105795._nb2}
__fsL105795._have=(Array.prototype.map.call(
      __fsL105795._subsBox.querySelectorAll(".cat-sub"),
      function(b){return b.getAttribute("data-full")
       ||(b.textContent||"").trim()}));
__fsL105795._anchor=(__fsL105795._subsBox.contains(__fsL105795._selSub)?__fsL105795._selSub:null);
__fsL105795._titles.forEach(function(t){
      if(__fsL105795._have.indexOf(t)>=0)return;
      var nb=document.createElement("button");
      nb.className="cat-sub";nb.innerHTML=railLabel(t);
      railSetAttrs(nb,t);
      nb.setAttribute("data-card-pick",t);
      nb.setAttribute("data-card-tab",__fsL105795._tabKey);
      if(__fsL105795._selSub.getAttribute("data-act")){
       nb.setAttribute("data-act",__fsL105795._selSub.getAttribute("data-act"));
       nb.setAttribute("data-v",__fsL105795._selSub.getAttribute("data-v")||"")}
      if(__fsL105795._anchor)__fsL105795._subsBox.insertBefore(nb,__fsL105795._anchor.nextSibling);
      else __fsL105795._subsBox.appendChild(nb);
      __fsL105795._anchor=nb});
}
function __fsc105814(__fsL105795){
Array.prototype.forEach.call(__fsL105795._subsBox.querySelectorAll(".cat-sub"),
      function(b){
       var t=b.getAttribute("data-full")||(b.textContent||"").trim();
       if(__fsL105795._titles.indexOf(t)>=0)
        b.classList.toggle("on",t===__fsL105795._pick)});
if(__fsL105795._selSub.classList.contains("rail-merged")){
      __fsL105795._st=(__fsL105795._selSub.getAttribute("data-full")||"");
      if(__fsL105795._titles.indexOf(__fsL105795._st)>=0)
       __fsL105795._selSub.classList.toggle("on",__fsL105795._st===__fsL105795._pick)}
if(__fsL105795._pick!==__fsL105795._titles[0]&&__fsL105795._selSub
      &&__fsL105795._titles.indexOf(__fsL105795._selSub.getAttribute("data-full")||"")<0)
      __fsL105795._selSub.classList.remove("on")
}
function __fsc105816(__fsL105795){
__fsL105795._selSub=(__fsL105795._rail.querySelector(".cat-sub.on"));
__fsL105795._tabKey=(view+"|"+(__fsL105795._selSub?__fsL105795._selSub.getAttribute("data-v"):""));
if(!window._cardPick)window._cardPick={};
if(window._cardPickPending&&__fsL105795._titles.indexOf(window._cardPickPending)>=0)
     window._cardPick[__fsL105795._tabKey]=window._cardPickPending;
window._cardPickPending=null;
__fsL105795._pick=(window._cardPick[__fsL105795._tabKey]);
if(__fsL105795._titles.indexOf(__fsL105795._pick)<0)__fsL105795._pick=__fsL105795._titles[0];
window._cardPick[__fsL105795._tabKey]=__fsL105795._pick;
__fsL105795._cards.forEach(function(c,i){
     c.style.display=__fsL105795._titles[i]===__fsL105795._pick?"":"none";setFold(c,true)});
if(__fsL105795._selSub){var __fso105815=__fsc105813(__fsL105795);if(!__fso105815)__fso105815=__fsc105814(__fsL105795);if(__fso105815&&(__fso105815.__r||__fso105815.__b||__fso105815.__c))return __fso105815;}
}
function __fsc105818(__fsL105795){
__fsL105795._cards=($$(".card.fold-card",__fsL105795._main).filter(function(c){
    return !c.parentElement.closest(".card.fold-card")
     &&!c.hasAttribute("data-keep-visible")}));
__fsL105795._titles=(__fsL105795._cards.map(function(c){
    return ((c.querySelector(".fold-head")||{}).textContent||"")
     .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()}));
if(__fsL105795._cards.length>1&&__fsL105795._titles.every(function(t){return t})){var __fso105817=__fsc105816(__fsL105795);if(__fso105817&&(__fso105817.__r||__fso105817.__b||__fso105817.__c))return __fso105817;}
}
function __fsc105820(__fsL105795){
__fsL105795._rail=(__fsL105795.root.querySelector(".mod-layout>.cat-rail"));
__fsL105795._main=(__fsL105795.root.querySelector(".mod-layout>.mod-main"));
if(__fsL105795._rail&&__fsL105795._main){var __fso105819=__fsc105818(__fsL105795);if(__fso105819&&(__fso105819.__r||__fso105819.__b||__fso105819.__c))return __fso105819;}
}
function __fsc105824(__fsL105795){
__fsL105795.rec=(__fsL105795.__up._cpCache[__fsL105795.hl]);
__fsL105795.headBtn=(__fsL105795.__up._cpBtns.filter(function(b){
     return __fsL105795.__up._cpIsHead(b)&&__fsL105795.__up._cpLabel(b)===__fsL105795.hl})[0]);
if(!__fsL105795.headBtn)return {__r:1,v:undefined};
__fsL105795.box=(__fsL105795.headBtn.nextElementSibling);
if(!(__fsL105795.box&&__fsL105795.box.classList&&__fsL105795.box.classList.contains("cat-subs"))){
     __fsL105795.box=document.createElement("div");__fsL105795.box.className="cat-subs";
     __fsL105795.__up._cpRail.insertBefore(__fsL105795.box,__fsL105795.headBtn.nextSibling)}
__fsL105795.anchor=(__fsL105795.box?Array.prototype.filter.call(
      __fsL105795.box.querySelectorAll(".cat-sub"),function(b){
       return __fsL105795.__up._cpLabel(b)===__fsL105795.rec.selLabel})[0]:__fsL105795.headBtn);
if(__fsL105795.box&&!__fsL105795.anchor)__fsL105795.anchor=null;
}
function __fsc105825(__fsL105795){
__fsL105795.rec.titles.forEach(function(t){
     var exists=Array.prototype.some.call(
      (__fsL105795.box||__fsL105795.__up._cpRail).querySelectorAll(".cat-sub"),function(b){
       return __fsL105795.__up._cpLabel(b)===t
        &&(!__fsL105795.box||b.closest(".cat-subs")===__fsL105795.box)
        &&(__fsL105795.box||__fsL105795.__up._cpHeadOf(b)===__fsL105795.headBtn)});
     if(exists)return;
     var nb=document.createElement("button");
     nb.className="cat-sub";nb.innerHTML=railLabel(t);
     railSetAttrs(nb,t);
     nb.setAttribute("data-card-pick",t);
     nb.setAttribute("data-card-tab",__fsL105795.rec.tabKey);
     if(__fsL105795.rec.act){nb.setAttribute("data-act",__fsL105795.rec.act);
      nb.setAttribute("data-v",__fsL105795.rec.v)}
     if(__fsL105795.anchor&&__fsL105795.box.contains(__fsL105795.anchor))
      __fsL105795.box.insertBefore(nb,__fsL105795.anchor.nextSibling);
     else __fsL105795.box.appendChild(nb);
     __fsL105795.anchor=nb})
}
function __fsd105823(Lup,__this,__args,hl){var __fsL105795={__up:Lup,__this:__this,__args:__args};__fsL105795.hl=hl;var __hs=[__fsc105824,__fsc105825];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105795);if(__o&&__o.__r)return __o.v}}
function __fsp105822(__fsL105795){return (function (hl){return __fsd105823(__fsL105795,this,arguments,hl)})}
function __fsc105826(__fsL105795){
if(!window._cardPickSubs)window._cardPickSubs={};
__fsL105795._cpCache=(window._cardPickSubs[view]
    ||(window._cardPickSubs[view]={}));
__fsL105795._cpBtns=(Array.prototype.slice.call(__fsL105795._cpRail.querySelectorAll("button")));
__fsL105795._cpIsHead=(function(b){return !(b.classList.contains("cat-sub")
     &&!b.classList.contains("rail-merged"))});
__fsL105795._cpLabel=(function(b){return b.getAttribute("data-full")
     ||railFull(b.textContent)});
__fsL105795._cpHeadOf=(function(b){
    for(__fsL105795.i=(__fsL105795._cpBtns.indexOf(b));__fsL105795.i>=0;__fsL105795.i--)
     if(__fsL105795._cpIsHead(__fsL105795._cpBtns[__fsL105795.i]))return __fsL105795._cpBtns[__fsL105795.i];return null});
}
function __fsc105827(__fsL105795){
if(typeof __fsL105795._cards!=="undefined"&&__fsL105795._cards.length>1
    &&typeof __fsL105795._titles!=="undefined"&&__fsL105795._titles.every(function(t){return t})){
    __fsL105795._cpSel=(__fsL105795._cpRail.querySelector(".cat-sub.on"));
    __fsL105795._cpHead=(__fsL105795._cpSel?__fsL105795._cpHeadOf(__fsL105795._cpSel):null);
    if(__fsL105795._cpSel&&__fsL105795._cpHead)
     __fsL105795._cpCache[__fsL105795._cpLabel(__fsL105795._cpHead)]={titles:__fsL105795._titles.slice(),
      act:__fsL105795._cpSel.getAttribute("data-act")||"",
      v:__fsL105795._cpSel.getAttribute("data-v")||"",
      tabKey:view+"|"+(__fsL105795._cpSel.getAttribute("data-v")||""),
      selLabel:__fsL105795._cpLabel(__fsL105795._cpSel)}}
void((Object.keys(__fsL105795._cpCache)).forEach(__fsp105822(__fsL105795)));
}
function __fsc105829(__fsL105795){
__fsL105795._cpRail=(__fsL105795.root.querySelector(".mod-layout>.cat-rail"));
if(__fsL105795._cpRail&&view!=="miniapp"&&view!=="reserve"){var __fso105828=__fsc105826(__fsL105795);if(!__fso105828)__fso105828=__fsc105827(__fsL105795);if(__fso105828&&(__fso105828.__r||__fso105828.__b||__fso105828.__c))return __fso105828;}
}
function __fsc105833(__fsL105795){
if(view==="devices"||view==="tools")return {__r:1,v:undefined};
if(!FOLD_VIEWS[view])return {__r:1,v:undefined};
__fsL105795.root=($("#view"));
if(!__fsL105795.root)return {__r:1,v:undefined};
__fsL105795.cards=($$(".card",__fsL105795.root).filter(function(c){
  if(c.id&&c.id.indexOf("repSec-")===0)return false;
  if(c.id==="mini2Card"||c.id==="dbCard")return false;
  return Array.prototype.some.call(c.children,function(x){
   return x.tagName==="H3"||(x.classList&&x.classList.contains("row")
    &&x.querySelector(":scope > h3"))})}));
__fsL105795.seen=({});__fsL105795.made=(0);
void((__fsL105795.cards).forEach(__fsp105796(__fsL105795)));
}
function __fsc105834(__fsL105795){
if(S.foldOrder&&Array.isArray(S.foldOrder[view])){
  __fsL105795.ord=(S.foldOrder[view]);
  __fsL105795.byKey=({});
  $$(".card.fold-card",__fsL105795.root).forEach(function(c){__fsL105795.byKey[c._foldKey]=c});
  __fsL105795.ord.forEach(function(k){if(__fsL105795.byKey[k])(view==="miniapp"
   ?(__fsL105795.root.querySelector(".miniapp-main")||__fsL105795.root):__fsL105795.root).appendChild(__fsL105795.byKey[k])})}
if(view==="reserve"){var __fso105802=__fsc105800(__fsL105795);if(!__fso105802)__fso105802=__fsc105801(__fsL105795);if(__fso105802&&(__fso105802.__r||__fso105802.__b||__fso105802.__c))return __fso105802;}
}
function __fsc105835(__fsL105795){
if(__fsL105795.made&&FOLD_CATEGORIES[view]&&!__fsL105795.root.querySelector(":scope > .cat-rail")&&!__fsL105795.root.querySelector(":scope > .res-menu-tabs")&&!__fsL105795.root.querySelector(":scope > .mod-layout")){var __fso105812=__fsc105806(__fsL105795);if(!__fso105812)__fso105812=__fsc105807(__fsL105795);if(!__fso105812)__fso105812=__fsc105808(__fsL105795);if(!__fso105812)__fso105812=__fsc105809(__fsL105795);if(!__fso105812)__fso105812=__fsc105810(__fsL105795);if(!__fso105812)__fso105812=__fsc105811(__fsL105795);if(__fso105812&&(__fso105812.__r||__fso105812.__b||__fso105812.__c))return __fso105812;}
}
function __fsc105836(__fsL105795){
if(__fsL105795.made&&view!=="miniapp"&&view!=="reserve"){var __fso105821=__fsc105820(__fsL105795);if(__fso105821&&(__fso105821.__r||__fso105821.__b||__fso105821.__c))return __fso105821;}
}
function __fsc105837(__fsL105795){
try{var __fso105830=__fsc105829(__fsL105795);if(__fso105830&&(__fso105830.__r||__fso105830.__b||__fso105830.__c))return __fso105830;}catch(__fse105831){__fsL105795._cpErr=__fse105831;var __fso105832=undefined(__fsL105795);if(__fso105832&&(__fso105832.__r||__fso105832.__b||__fso105832.__c))return __fso105832;}
}
function collapseSettingCards(){var __fsL105795={__this:this,__args:arguments};var __hs=[__fsc105833,__fsc105834,__fsc105835,__fsc105836,__fsc105837];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105795);if(__o&&__o.__r)return __o.v}}


