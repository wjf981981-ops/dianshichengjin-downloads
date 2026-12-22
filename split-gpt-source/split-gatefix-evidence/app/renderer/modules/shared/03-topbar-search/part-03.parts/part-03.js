function winTabsSync(){
 var bar=document.getElementById("winTabs");if(!bar)return;
 if(!_winScrollBound){_winScrollBound=true;
  var ve=viewEl();
  if(ve)ve.addEventListener("scroll",function(){
   var t=_winTabs.filter(function(x){return x.key===_winActive})[0];
   if(t)t.scroll=ve.scrollTop},{passive:true});
  bar.addEventListener("wheel",function(e){
   if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
    bar.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
 /* 窗口标签只留在库存里，其他模块不显示（罗夏 2026-12-19） */
 if(view!=="stock"){
  _winTabs=_winTabs.filter(function(t){
   return t.key==="home|"||t.key.indexOf("stock|")===0});
  _winActive="";bar.className="";bar.innerHTML="";return}
 var cur=winCur();
 if(!cur){_winTabs=[];_winActive="";winTabsRender();return}
 if(!_winTabs.some(function(t){return t.key==="home|"}))
  _winTabs.unshift({key:"home|",label:"工作台",mod:"工作台",
   restore:{view:"home"},pin:true,scroll:0});
 var ex=_winTabs.filter(function(t){return t.key===cur.key})[0];
 if(ex){ex.label=cur.label;ex.mod=cur.mod;ex.restore=cur.restore}
 else{
  _winTabs.push({key:cur.key,label:cur.label,mod:cur.mod,
   restore:cur.restore,pin:false,scroll:0});
  while(_winTabs.length>12){
   var di=_winTabs.findIndex(function(t){
    return !t.pin&&t.key!==cur.key&&t.key!=="home|"});
   if(di<0)break;_winTabs.splice(di,1)}}
 _winActive=cur.key;
 winTabsRender()}
function winTabGo(t){
 if(!t)return;
 var cur=_winTabs.filter(function(x){return x.key===_winActive})[0];
 if(cur&&viewEl())cur.scroll=viewEl().scrollTop;
 var r=t.restore||{};
 view=r.view||"home";
 curTable=(view==="biz"&&r.curTable)?r.curTable:null;
 if(view!=="biz"){mergeMode="";mergeSel=[]}
 if(r.stockTab&&typeof stockTab!=="undefined"){stockTab=r.stockTab;
  if(r.stkRep&&typeof repSubByCat!=="undefined")repSubByCat.stock=r.stkRep;
  if(r.stkRepSet)window._stkRepSet=r.stkRepSet}
 if(r.grpTab&&typeof grpTab!=="undefined"){grpTab=r.grpTab;
  if(r.grpRep&&typeof repSubByCat!=="undefined")repSubByCat.group=r.grpRep}
 if(r.resSel){window._resSel=r.resSel;
  if(r.resGroup)window._resGroupOpen=r.resGroup}
 if(r.deviceTab&&typeof deviceTab!=="undefined")deviceTab=r.deviceTab;
 if(r.foldCat){if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=r.foldCat}
 if(r.foldKey){if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=r.foldKey}
 render();
 if(viewEl())viewEl().scrollTop=t.scroll||0;
 winTabsSync()}
function winTabClose(key){
 var i=_winTabs.findIndex(function(t){return t.key===key});
 if(i<0||key==="home|")return;
 var wasActive=key===_winActive;
 _winTabs.splice(i,1);
 if(wasActive){
  var next=_winTabs[Math.min(i,_winTabs.length-1)]||_winTabs[0];
  winTabGo(next)}
 else winTabsRender()}
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-win-act]");
 if(el){
  var key=el.getAttribute("data-win-key");
  var t=_winTabs.filter(function(x){return x.key===key})[0];
  var act=el.getAttribute("data-win-act");
  if(act==="close"){e.preventDefault();e.stopPropagation();winTabClose(key);return}
  if(act==="pin"){e.preventDefault();e.stopPropagation();
   if(t&&key!=="home|"){t.pin=!t.pin;
    _winTabs.sort(function(a,b){
     return (b.pin?1:0)-(a.pin?1:0)
      ||(a.key==="home|"?-1:b.key==="home|"?1:0)});
    winTabsRender()}return}
  if(act==="tab"&&key!==_winActive){winTabGo(t);return}
  return}
 /* 左栏分类/子项、预订页等点击不走 render，点完补同步一次标签 */
 setTimeout(function(){try{winTabsSync()}catch(_e){}},40)},true);

/* 桌台卡文字真自适应：cqi 缩放后再按实际字长逐行量宽，长桌号/长信息自动再缩小，
   一行显示、不换行、不出卡右边缘、不用省略号切字（罗夏 2026-12-19） */
function fitTableCards(){
 try{
  var _fmin=5;
  var shrink=function(el,avail){
   if(!el||!(avail>20))return;
   el.style.fontSize="";
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){c.style.fontSize=""});
   var w=el.scrollWidth;if(!(w>avail+1))return;
   var fs=parseFloat(getComputedStyle(el).fontSize)||14;
   var nf=Math.max(_fmin,Math.floor(fs*avail/w*10)/10);
   el.style.fontSize=nf+"px";
   if(el.scrollWidth>avail+1&&nf>_fmin-0.5){nf=Math.max(_fmin-0.5,Math.floor(nf*avail/el.scrollWidth*10)/10);el.style.fontSize=nf+"px"}
   el.querySelectorAll(".badge,.money,.tbl-amt,b,span").forEach(function(c){
    if(c.closest(".tbl-scroll")&&!c.closest(".island-static"))return;
    var cfs=parseFloat(getComputedStyle(c).fontSize)||fs;
    c.style.fontSize=Math.max(_fmin,Math.floor(cfs*avail/w*10)/10)+"px"})};
  document.querySelectorAll(".grid-tables .table-card,.res-table").forEach(function(card){
   var cs=getComputedStyle(card);
   var inner=card.clientWidth-parseFloat(cs.paddingLeft||0)-parseFloat(cs.paddingRight||0);
   if(!(inner>30))return;
   card.querySelectorAll(".tbl-info-text,.tbl-scroll").forEach(function(x){x.style.fontSize=""});
   var head=card.querySelector(".tbl-head");
   if(head){
    var shape=head.querySelector(".shape"),name=head.querySelector(".tbl-name");
    if(shape){shape.style.width="";shape.style.height="";shape.style.fontSize=""}
    if(name){
     var gap=parseFloat(getComputedStyle(head).gap||0)||0;
     var avail=inner-(shape?shape.offsetWidth+gap:0);
     shrink(name,avail);
     if(shape&&name.scrollWidth>avail+1){
      var sw=Math.max(20,Math.floor(shape.offsetWidth*avail/Math.max(1,name.scrollWidth)));
      shape.style.width=sw+"px";shape.style.height=sw+"px";
      shape.style.fontSize=Math.max(10,Math.floor(sw*0.48))+"px";
      shrink(name,inner-sw-gap)}}}
   card.querySelectorAll(".tbl-body>div:not(.tbl-info-text):not(.tbl-expand-extra),.tbl-body>.muted,.tbl-body>.money,.rt-sub,.rt-detail,.rt-pre,.tbl-checkout span").forEach(function(el){
    if(el.classList.contains("tbl-scroll")){shrink(el,inner);return}
    shrink(el,inner)});
   /* 预订卡首行：桌号+状态徽标一行不出边 */
   if(card.classList.contains("res-table")){
    var b=card.querySelector("b"),bd=card.querySelector(".badge");
    if(b&&bd&&b.parentElement===card){
     var tot=b.offsetWidth+bd.offsetWidth+8;
     if(tot>inner){var r=inner/tot;
      [b,bd].forEach(function(el){var fs=parseFloat(getComputedStyle(el).fontSize)||14;
       el.style.fontSize=Math.max(_fmin,Math.floor(fs*r*10)/10)+"px"})}}}}
  )
 }catch(e){}}
if(!window._tblFitResize){window._tblFitResize=1;
 var _tfr=null;window.addEventListener("resize",function(){
  clearTimeout(_tfr);_tfr=setTimeout(fitTableCards,120)})}
