function collapseSettingCards(){
 if(view==="devices"||view==="tools")return;
 if(!FOLD_VIEWS[view])return;
 var root=$("#view");if(!root)return;
 var cards=$$(".card",root).filter(function(c){
  if(c.id&&c.id.indexOf("repSec-")===0)return false;
  if(c.id==="mini2Card"||c.id==="dbCard")return false;
  return Array.prototype.some.call(c.children,function(x){
   return x.tagName==="H3"||(x.classList&&x.classList.contains("row")
    &&x.querySelector(":scope > h3"))})});
 var seen={},made=0;
 cards.forEach(function(card,ci){
  var h3=card.querySelector("h3");
  if(!h3&&(view==="store"||view==="group"))return;/* KPI/数据卡不折叠不补假标题 */
  if(!h3){/* 没标题的设置卡也补一个可点标题，不许漏折 */
   var fb=card.querySelector("b,strong");
   var ft=fb?(fb.textContent||"").trim():"";
   if(ft.length>24)ft="";
   h3=document.createElement("h3");h3.textContent=ft||"设置";
   card.insertBefore(h3,card.firstChild)}
  var headEl=h3;
  if(h3.parentElement&&h3.parentElement!==card
   &&h3.parentElement.parentElement===card
   &&/(^| )row( |$)/.test(h3.parentElement.className||""))
   headEl=h3.parentElement;
  var body=document.createElement("div");body.className="fold-body";
  var n=headEl.nextSibling,moved=0;
  while(n){var nx=n.nextSibling;body.appendChild(n);moved++;n=nx}
  if(!moved)return;
  card.appendChild(body);
  var title=(h3.textContent||"").trim();
  var base=title.replace(/[0-9０-９]/g,"").trim();
  seen[base]=(seen[base]||0)+1;
  var key=foldKey(card,title,seen[base]-1);
  card._foldKey=key;card.classList.add("fold-card");
  h3.classList.add("fold-head");
  var mv=document.createElement("span");mv.className="fold-move";
  mv.innerHTML='<span data-fold-move="-1" title="上移">↑</span>'
   +'<span data-fold-move="1" title="下移">↓</span>';
  h3.appendChild(mv);
  var open=true;/* 直接显示，不折叠 */
  setFold(card,open);made++});
 if(S.foldOrder&&Array.isArray(S.foldOrder[view])){
  var ord=S.foldOrder[view];
  var byKey={};
  $$(".card.fold-card",root).forEach(function(c){byKey[c._foldKey]=c});
  ord.forEach(function(k){if(byKey[k])(view==="miniapp"
   ?(root.querySelector(".miniapp-main")||root):root).appendChild(byKey[k])})}
 if(view==="reserve"){
  var _openG=window._resGroupOpen||"日常预订";
  var _resSecGroup={resNew:"日常预订",resList:"日常预订",resCal:"日常预订",
   resMap:"日常预订",resIdle:"日常预订",resConflict:"日常预订",resRemind:"客户管理",resCust:"客户管理",resMoney:"押金签单",
   resSalesMgr:"销售管理",resSales:"销售管理",resTask:"任务中心",
   resRisk:"客户管理",resBanquetBook:"宴会管理",resBanquetMenu:"宴会管理",resBanquetSched:"宴会管理",resBanquetFollow:"宴会管理",resInvite:"通知触达",
   resCall:"通知触达",resSms:"通知触达",resReport:"预订报表",resTableCfg:"预订设置",resCfg:"预订设置"};
  $$('[id^="gapPanel-"]',root).forEach(function(pn){
   var k=pn.id.replace("gapPanel-","");
   var want=k==="deposit"?"客户管理":k==="warn"?"预订设置":null;
   pn.style.display=want&&want===_openG?"":"none"});
  var _resSel=window._resSel||"resMap";if(_resSel==="resFront")_resSel=window._resSel="resMap";/* 旧迎宾页已并入桌台情况 */
  $$(".res-sec",root).forEach(function(sec){
   sec.style.display=sec.id===_resSel?"":"none";/* 页面隔离：点哪个只显哪个，日历/桌台情况各自独立 */
   if(sec.id===_resSel&&sec.classList.contains("fold-card"))
    setFold(sec,true)});
  $$(".card.fold-card",root).forEach(function(c){
   if(c.classList.contains("res-sec"))return;
   if(c.closest(".res-sec")){c.style.display="";setFold(c,true);return}
   var t=(c.querySelector(".fold-head")||{}).textContent||"";
   t=t.replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   if(/订金审核/.test(t)){c.style.display=(_resSel==="resReport"
     &&typeof reserveAccess==="function"&&reserveAccess())?"":"none";return}
   if(t.indexOf("收费模块")===0){
    /* 付费墙只在收费页出现一次，不与桌台情况/日历同屏常驻串页 */
    c.style.display=(_resSel==="resMap"||_resSel==="resCal")?"none":"";
    setFold(c,true);return}
   c.style.display="none"}) }
 if(made&&FOLD_CATEGORIES[view]&&!root.querySelector(":scope > .cat-rail")&&!root.querySelector(":scope > .res-menu-tabs")&&!root.querySelector(":scope > .mod-layout")){
  var rail=document.createElement("div");rail.className="fold-rail";
  var catCards={};
  if(view==="finance")FOLD_CATEGORIES.finance.forEach(function(x){catCards[x[0]]=[]});
  $$(".card.fold-card",root).forEach(function(c){
   var t=(c.querySelector(".fold-head")||{}).textContent||"";
   t=t.replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   var cat=c.closest("#customInSystem")?"自定义系统":foldCategoryOf(t);
   c._foldCat=cat;c._foldTitle=t;
   (catCards[cat]=catCards[cat]||[]).push(c)});
  var _co=(FOLD_CATEGORIES[view]||[]).map(function(x){return x[0]});
  Object.keys(catCards).sort(function(a,b){return _co.indexOf(a)-_co.indexOf(b)})
   .forEach(function(cat){
   var cards=catCards[cat];
   var singleSame=cards.length===1
    &&railShort(cat)===railShort(cards[0]._foldTitle||"",cards[0].id);
   var b=document.createElement("button");b.className="btn fold-cat-btn";
   b.innerHTML=railLabel(cat);
   railSetAttrs(b,singleSame?cards[0]._foldTitle:cat);
   b.setAttribute("data-fold-cat",cat);
   rail.appendChild(b);
   var subs=document.createElement("div");subs.className="cat-subs fold-cat-subs";
   subs.style.display="flex";subs.setAttribute("data-fold-subs",cat);
   if(!singleSame)cards.forEach(function(c){
    var sb=document.createElement("button");sb.className="cat-sub";
    sb.innerHTML=railLabel(c._foldTitle||"设置",c.id);
    railSetAttrs(sb,c._foldTitle||"设置",c.id);
    sb.setAttribute("data-fold-rail",c._foldKey);
    subs.appendChild(sb)});
   rail.appendChild(subs)});
  root.insertBefore(rail,root.firstChild);
  var _sel=(window._foldCatSel||{})[view];
  var _cats=Object.keys(catCards).sort(function(a,b){
   return _co.indexOf(a)-_co.indexOf(b)});
  if(!_sel||_cats.indexOf(_sel)<0)
   _sel=(view==="delivery"&&_cats.indexOf("订单处理")>=0)?"订单处理":_cats[0];
  if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=_sel;
  var _selCards=$$(".card.fold-card",root).filter(function(c){return c._foldCat===_sel});
  /* 点选后重渲染停在刚才那张单独页，不跳回分类第一张 */
  var _keepKey=(window._foldSelKey||{})[view];
  var _showCard=_selCards.filter(function(c){return c._foldKey===_keepKey})[0]||_selCards[0];
  $$(".card.fold-card",root).forEach(function(c){
   var _t=(c.querySelector("h3")||{}).textContent||"";
   c.style.display=((view==="members"||view==="finance")&&_sel==="报表")
    ?"none":(c===_showCard?"":"none");
   if(_t.indexOf("收费模块")===0&&c===_showCard)setFold(c,true)});
  if(_showCard&&!((view==="members"||view==="finance")&&_sel==="报表"))
   setFold(_showCard,true);
  Array.prototype.forEach.call(rail.querySelectorAll(".fold-cat-btn"),
   function(b){var on=b.getAttribute("data-fold-cat")===_sel;
    b.classList.toggle("on",on);
    var ar=b.querySelector(".fold-cat-arrow");
    if(ar)ar.textContent=on?"▾":"▸"});
  Array.prototype.forEach.call(rail.querySelectorAll(".fold-cat-subs"),
   function(d){d.style.display=d.getAttribute("data-fold-subs")===_sel?"flex":"none"});
  Array.prototype.forEach.call(rail.querySelectorAll(".cat-sub[data-fold-rail]"),
   function(b){b.classList.toggle("on",
    !!_showCard&&b.getAttribute("data-fold-rail")===_showCard._foldKey)});
  $$(".card",root).forEach(function(c){
   if(c.classList.contains("fold-card"))return;
   if(c.id==="repSec-member"||c.id==="repSec-finance")return;
   var t=((c.querySelector("h3")||{}).textContent||"")
    .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim();
   if(!t)return;
   var cc=c.closest("#customInSystem")?"自定义系统":foldCategoryOf(t);
   c.setAttribute("data-foldcat",cc);
   c.style.display=((view==="members"||view==="finance")&&_sel==="报表")
    ?"none":((cc===_sel&&!_selCards.length)?"":"none")});
  if(view==="finance"){
   var _finRep=document.getElementById("repSec-finance");
   if(_finRep){_finRep._foldCat="报表";
    _finRep.style.display=_sel==="报表"?"":"none"}
   var _finSubs={"报表":(window._repPickData&&window._repPickData.finance
     &&window._repPickData.finance.subs||[]).map(function(x){
      return '<button class="cat-sub" data-act="rep-sub" data-cat="finance" data-v="'
       +esc(x)+'"'+railAttrs(x)+">"+railLabel(x)+"</button>"}).join(""),
    "资金往来":'<button class="cat-sub" data-nop-page="gapPanel-cashin"'+railAttrs("缴款")+">"+railLabel("缴款")+"</button>"
     +'<button class="cat-sub" data-nop-page="gapPanel-fin"'+railAttrs("账龄·负债")+">"+railLabel("账龄·负债")+"</button>"
     +'<button class="cat-sub" data-nop-page="gap3Panel-voucher"'+railAttrs("财务凭证导出")+">"+railLabel("财务凭证导出")+"</button>",
    "成本分析":'<button class="cat-sub" data-nop-page="opsPanel-kpi"'+railAttrs("成本三条线")+">"+railLabel("成本三条线")+"</button>"};
   Object.keys(_finSubs).forEach(function(k){
    var bx=rail.querySelector('[data-fold-subs="'+k+'"]');
    if(bx&&_finSubs[k])bx.innerHTML=_finSubs[k]});
  }
  if(view==="members"){
   var _rep2=document.getElementById("repSec-member");
   if(_rep2){_rep2._foldCat="报表";
    _rep2.style.display=_sel==="报表"?"":"none";
    var _mr3=document.getElementById("memberReport");
    if(_mr3&&_mr3.parentNode===root)root.insertBefore(_rep2,_mr3)}
   var _mr2=document.getElementById("memberReport");
   if(_mr2)_mr2.style.display="none";
   var _rch2=document.getElementById("memberRecharge");
   /* 储值卡只跟储值页（储值套餐）或开卡后储值时出现，不置顶混排 */
   if(_rch2)_rch2.style.display=((_showCard&&_showCard.id==="memberPacks")
    ||window._rcInlineMemberId)?"":"none";
   var _repSubsBox=rail.querySelector('[data-fold-subs="报表"]');
   var _repSubs=(window._repPickData&&window._repPickData.member
     &&window._repPickData.member.subs)||[];
   if(_repSubsBox&&_repSubs.length){
    var _mGroups=(typeof repGroupsFor==="function")
     ?repGroupsFor("member","会员报表",_repSubs):[["会员报表",_repSubs]];
    _repSubsBox.innerHTML=_mGroups.map(function(g){
     return '<div class="rail-group-head" style="font-weight:800;color:#7a5a24;padding:8px 4px 2px">'
      +esc(g[0])+"</div>"
      +g[1].map(function(x){
       return '<button class="cat-sub'+((repSubByCat.member||_repSubs[0])===x?" on":"")
        +'" data-act="rep-sub" data-cat="member" data-v="'
        +esc(x)+'"'+railAttrs(x)+">"+railLabel(x)+"</button>"}).join("")}).join("")}}
}
 /* 双名菜单：一个菜单里有两张带名字的卡，两个名字都列到同一分类下面，
    点哪个只显示哪个，内容直接显示（罗夏 2026-12-19） */
 if(made&&view!=="miniapp"&&view!=="reserve"){
  var _rail=root.querySelector(".mod-layout>.cat-rail");
  var _main=root.querySelector(".mod-layout>.mod-main");
  if(_rail&&_main){
   var _cards=$$(".card.fold-card",_main).filter(function(c){
    return !c.parentElement.closest(".card.fold-card")
     &&!c.hasAttribute("data-keep-visible")});
   var _titles=_cards.map(function(c){
    return ((c.querySelector(".fold-head")||{}).textContent||"")
     .replace(/点开 ▾|收起 ▴|↑|↓/g,"").trim()});
   if(_cards.length>1&&_titles.every(function(t){return t})){
    var _selSub=_rail.querySelector(".cat-sub.on");
    var _tabKey=view+"|"+(_selSub?_selSub.getAttribute("data-v"):"");
    if(!window._cardPick)window._cardPick={};
    if(window._cardPickPending&&_titles.indexOf(window._cardPickPending)>=0)
     window._cardPick[_tabKey]=window._cardPickPending;
    window._cardPickPending=null;
    var _pick=window._cardPick[_tabKey];
    if(_titles.indexOf(_pick)<0)_pick=_titles[0];
    window._cardPick[_tabKey]=_pick;
    _cards.forEach(function(c,i){
     c.style.display=_titles[i]===_pick?"":"none";setFold(c,true)});
    /* 缺的名字补进当前分类下面（紧跟当前子项），已有的名字就是它本身 */
    if(_selSub){
     var _subsBox=_selSub.parentElement;
     /* 合并大类（子项即大类）卡名子项进子项盒，组边界距才拉得开 */
     if(_subsBox===_rail){
      var _nb2=_selSub.nextElementSibling;
      if(!(_nb2&&_nb2.classList&&_nb2.classList.contains("cat-subs"))){
       _nb2=document.createElement("div");_nb2.className="cat-subs";
       _rail.insertBefore(_nb2,_selSub.nextSibling)}
      _subsBox=_nb2}
     var _have=Array.prototype.map.call(
      _subsBox.querySelectorAll(".cat-sub"),
      function(b){return b.getAttribute("data-full")
       ||(b.textContent||"").trim()});
     var _anchor=_subsBox.contains(_selSub)?_selSub:null;
     _titles.forEach(function(t){
      if(_have.indexOf(t)>=0)return;
      var nb=document.createElement("button");
      nb.className="cat-sub";nb.innerHTML=railLabel(t);
      railSetAttrs(nb,t);
      nb.setAttribute("data-card-pick",t);
      nb.setAttribute("data-card-tab",_tabKey);
      if(_selSub.getAttribute("data-act")){
       nb.setAttribute("data-act",_selSub.getAttribute("data-act"));
       nb.setAttribute("data-v",_selSub.getAttribute("data-v")||"")}
      if(_anchor)_subsBox.insertBefore(nb,_anchor.nextSibling);
      else _subsBox.appendChild(nb);
      _anchor=nb});
     Array.prototype.forEach.call(_subsBox.querySelectorAll(".cat-sub"),
      function(b){
       var t=b.getAttribute("data-full")||(b.textContent||"").trim();
       if(_titles.indexOf(t)>=0)
        b.classList.toggle("on",t===_pick)});
     if(_selSub.classList.contains("rail-merged")){
      var _st=_selSub.getAttribute("data-full")||"";
      if(_titles.indexOf(_st)>=0)
       _selSub.classList.toggle("on",_st===_pick)}
     if(_pick!==_titles[0]&&_selSub
      &&_titles.indexOf(_selSub.getAttribute("data-full")||"")<0)
      _selSub.classList.remove("on")}}}}
 /* 双名子项稳定缓存（门禁2026-12-20）：卡名子项只在当前页插入，
    切到下面分类时上面子项消失会把点中按钮顶上去。记住每组卡名，
    以后每页都补齐，左栏结构稳定、点中按钮不动；点缓存子项切回原页 */
 try{
  var _cpRail=root.querySelector(".mod-layout>.cat-rail");
  if(_cpRail&&view!=="miniapp"&&view!=="reserve"){
   if(!window._cardPickSubs)window._cardPickSubs={};
   var _cpCache=window._cardPickSubs[view]
    ||(window._cardPickSubs[view]={});
   var _cpBtns=Array.prototype.slice.call(_cpRail.querySelectorAll("button"));
   var _cpIsHead=function(b){return !(b.classList.contains("cat-sub")
     &&!b.classList.contains("rail-merged"))};
   var _cpLabel=function(b){return b.getAttribute("data-full")
     ||railFull(b.textContent)};
   var _cpHeadOf=function(b){
    for(var i=_cpBtns.indexOf(b);i>=0;i--)
     if(_cpIsHead(_cpBtns[i]))return _cpBtns[i];return null};
   if(typeof _cards!=="undefined"&&_cards.length>1
    &&typeof _titles!=="undefined"&&_titles.every(function(t){return t})){
    var _cpSel=_cpRail.querySelector(".cat-sub.on");
    var _cpHead=_cpSel?_cpHeadOf(_cpSel):null;
    if(_cpSel&&_cpHead)
     _cpCache[_cpLabel(_cpHead)]={titles:_titles.slice(),
      act:_cpSel.getAttribute("data-act")||"",
      v:_cpSel.getAttribute("data-v")||"",
      tabKey:view+"|"+(_cpSel.getAttribute("data-v")||""),
      selLabel:_cpLabel(_cpSel)}}
   Object.keys(_cpCache).forEach(function(hl){
    var rec=_cpCache[hl];
    var headBtn=_cpBtns.filter(function(b){
     return _cpIsHead(b)&&_cpLabel(b)===hl})[0];
    if(!headBtn)return;
    var box=headBtn.nextElementSibling;
    if(!(box&&box.classList&&box.classList.contains("cat-subs"))){
     box=document.createElement("div");box.className="cat-subs";
     _cpRail.insertBefore(box,headBtn.nextSibling)}
    var anchor=box?Array.prototype.filter.call(
      box.querySelectorAll(".cat-sub"),function(b){
       return _cpLabel(b)===rec.selLabel})[0]:headBtn;
    if(box&&!anchor)anchor=null;
    rec.titles.forEach(function(t){
     var exists=Array.prototype.some.call(
      (box||_cpRail).querySelectorAll(".cat-sub"),function(b){
       return _cpLabel(b)===t
        &&(!box||b.closest(".cat-subs")===box)
        &&(box||_cpHeadOf(b)===headBtn)});
     if(exists)return;
     var nb=document.createElement("button");
     nb.className="cat-sub";nb.innerHTML=railLabel(t);
     railSetAttrs(nb,t);
     nb.setAttribute("data-card-pick",t);
     nb.setAttribute("data-card-tab",rec.tabKey);
     if(rec.act){nb.setAttribute("data-act",rec.act);
      nb.setAttribute("data-v",rec.v)}
     if(anchor&&box.contains(anchor))
      box.insertBefore(nb,anchor.nextSibling);
     else box.appendChild(nb);
     anchor=nb})});
  }
 }catch(_cpErr){}
}


