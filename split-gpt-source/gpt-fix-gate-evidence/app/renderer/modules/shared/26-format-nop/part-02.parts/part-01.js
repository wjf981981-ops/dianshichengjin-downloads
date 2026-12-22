/* split-deep2: modules/shared/26-format-nop.js 第783-1499行 (part 2/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 兜底：任何左栏按钮（后插入/页签等）统一短名+说明，去同栏重复短名（保留首个） */
function __fsc106064(__fsL106059){
if(__fsL106059.b.classList.contains("menu-plus"))return {__r:1,v:undefined};
__fsL106059.full=(__fsL106059.b.getAttribute("data-full")||railFull(__fsL106059.b.textContent));
if(!__fsL106059.full)return {__r:1,v:undefined};
__fsL106059._fk=(__fsL106059.b.getAttribute("data-fold-rail")||"");
__fsL106059._fid=(__fsL106059._fk.indexOf("||")>=0?__fsL106059._fk.split("||")[1].split("|")[0]:"");
__fsL106059.short=(railShort(__fsL106059.full,__fsL106059._fid));
__fsL106059.label=(__fsL106059.b.querySelector(".rail-label"));
if(!__fsL106059.label){
    /* 只改纯文字按钮；带图标/计数徽标的不动结构，只加说明 */
    if(__fsL106059.b.children.length===0)__fsL106059.b.innerHTML=railLabel(__fsL106059.full,__fsL106059._fid);
    else if(__fsL106059.b.children.length===1&&__fsL106059.b.children[0].tagName==="SPAN"
     &&railFull(__fsL106059.b.children[0].textContent)===__fsL106059.full)
     __fsL106059.b.children[0].outerHTML=railLabel(__fsL106059.full,__fsL106059._fid);
   }else if(railFull(__fsL106059.label.textContent)!==__fsL106059.short
    &&/[一-鿿]/.test(__fsL106059.full))__fsL106059.label.textContent=__fsL106059.short;
if(!__fsL106059.b.getAttribute("data-full"))railSetAttrs(__fsL106059.b,__fsL106059.full);
}
function __fsc106065(__fsL106059){
__fsL106059.key=(__fsL106059.short+"|"+(__fsL106059.b.getAttribute("data-act")||"")+"|"
    +(__fsL106059.b.getAttribute("data-v")||__fsL106059.b.getAttribute("data-fold-rail")
      ||__fsL106059.b.getAttribute("data-fold-cat")||__fsL106059.b.getAttribute("data-card-pick")||""));
__fsL106059.dupKey=(__fsL106059.short);
if(__fsL106059.__up.seen[__fsL106059.dupKey]&&__fsL106059.__up.seen[__fsL106059.dupKey]!==__fsL106059.b
    &&__fsL106059.b.classList.contains("cat-sub")
    &&__fsL106059.__up.seen[__fsL106059.dupKey].classList.contains("cat-btn")
    &&railFull(__fsL106059.__up.seen[__fsL106059.dupKey].getAttribute("data-full")||"")===__fsL106059.full){
    __fsL106059.b.style.display="none";__fsL106059.b.setAttribute("data-nop-dup","1")}
   else if(!__fsL106059.__up.seen[__fsL106059.dupKey])__fsL106059.__up.seen[__fsL106059.dupKey]=__fsL106059.b;
}
function __fsd106063(Lup,__this,__args,b){var __fsL106059={__up:Lup,__this:__this,__args:__args};__fsL106059.b=b;var __hs=[__fsc106064,__fsc106065];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106059);if(__o&&__o.__r)return __o.v}}
function __fsp106062(__fsL106059){return (function (b){return __fsd106063(__fsL106059,this,arguments,b)})}
function __fsc106066(__fsL106059){
try{railSpacerApply(__fsL106059.rail)}catch(_e){}
__fsL106059.seen=({});
void((Array.prototype.forEach).call((__fsL106059.rail.querySelectorAll("button")),__fsp106062(__fsL106059)));
try{
   if(!window._nopSubCache)window._nopSubCache={};
   __fsL106059._ncKey=((typeof view!=="undefined"?view:"")+"|"+__fsL106059.rail.className);
   __fsL106059._nc=(window._nopSubCache[__fsL106059._ncKey]||(window._nopSubCache[__fsL106059._ncKey]={}));
   Array.prototype.forEach.call(
    __fsL106059.rail.querySelectorAll(".cat-sub[data-nop-page]"),function(b){
     var _box=b.closest("[data-nop-box]");
     var _fold=b.closest("[data-fold-subs]");
     __fsL106059._nc[b.getAttribute("data-nop-page")]={
      label:b.getAttribute("data-full")||railFull(b.textContent),
      box:_box?_box.getAttribute("data-nop-box"):null,
      fold:_fold?_fold.getAttribute("data-fold-subs"):null}});
   Object.keys(__fsL106059._nc).forEach(function(k){
    if(__fsL106059.rail.querySelector('[data-nop-page="'+k.replace(/"/g,"")+'"]'))return;
    var rec=__fsL106059._nc[k];
    var nb=document.createElement("button");
    nb.className="cat-sub";nb.innerHTML=railLabel(rec.label);
    railSetAttrs(nb,rec.label);
    nb.setAttribute("data-nop-page",k);
    if(rec.box==="top"){
     var tbox=__fsL106059.rail.querySelector('[data-nop-box="top"]');
     if(!tbox){tbox=document.createElement("div");
      tbox.className="cat-subs fold-cat-subs";
      tbox.setAttribute("data-nop-box","top");tbox.style.display="flex";
      var _fc=__fsL106059.rail.querySelector(".fold-cat-btn,.cat-btn");
      if(_fc)__fsL106059.rail.insertBefore(tbox,_fc);
      else __fsL106059.rail.insertBefore(tbox,__fsL106059.rail.firstChild)}
     tbox.style.display="flex";tbox.appendChild(nb);
    }else if(rec.fold){
     var fb=__fsL106059.rail.querySelector('[data-fold-subs="'+rec.fold.replace(/"/g,"")+'"]');
     if(fb)fb.appendChild(nb);
    }else{
     var bbox=__fsL106059.rail.querySelector('[data-nop-box="1"]');
     if(!bbox){bbox=document.createElement("div");
      bbox.className="cat-subs fold-cat-subs";
      bbox.setAttribute("data-nop-box","1");bbox.style.display="flex";
      __fsL106059.rail.appendChild(bbox)}
     bbox.appendChild(nb)}});
  }catch(_ncErr){}
if(!window._railAcc)window._railAcc={};
__fsL106059._railIdx=(Array.prototype.indexOf.call(__fsL106059.__up.rails,__fsL106059.rail));
__fsL106059._groups=([]);__fsL106059._curG=(null);
}
function __fsc106067(__fsL106059){
Array.prototype.forEach.call(__fsL106059.rail.querySelectorAll("button"),function(b){
   var isSub=(b.classList.contains("cat-sub")&&!b.classList.contains("rail-merged"))
    ||b.getAttribute("data-act")==="res-jump";
   if(!isSub){__fsL106059._curG={head:b,subs:[],key:(typeof view!=="undefined"?view:"")+"|"+__fsL106059._railIdx+"|"+railFull(b.textContent)};
    __fsL106059._groups.push(__fsL106059._curG)}
   else if(__fsL106059._curG)__fsL106059._curG.subs.push(b)});
__fsL106059._groups.forEach(function(g){
   /* 初始只展开选中大类：子项 .on 只是默认选中项（如会员报表默认报表），
      不能把未选中的大类也撑开，不然点它反而收起 */
   if(!(g.key in window._railAcc))
    window._railAcc[g.key]=g.head.classList.contains("on")});
}
function __fsc106068(__fsL106059){
__fsL106059._groups.forEach(function(g){
   var open=!!window._railAcc[g.key];
   if(g.subs.length)g.head.setAttribute("aria-expanded",open?"true":"false");
   else g.head.removeAttribute("aria-expanded");
   g.subs.forEach(function(x){
    if(!x.getAttribute("data-nop-dup"))x.style.display=open?"":"none"});
   /* 子项容器跟组一起收：里面还有入会/资产等分组头，只藏按钮会露头 */
   var _boxes=[];
   g.subs.forEach(function(x){
    var bx=x.closest&&x.closest(".fold-cat-subs,.cat-subs");
    if(bx&&_boxes.indexOf(bx)<0)_boxes.push(bx)});
   var _next=g.head.nextElementSibling;
   if(_next&&_next.classList&&(_next.classList.contains("fold-cat-subs")
    ||_next.classList.contains("cat-subs"))&&_boxes.indexOf(_next)<0)
    _boxes.push(_next);
   _boxes.forEach(function(bx){
    var _bxOpen=open&&Array.prototype.some.call(
     bx.querySelectorAll("button"),function(x){return x.style.display!=="none"});
    bx.style.display=_bxOpen?"flex":"none"})});
}
function __fsd106061(Lup,__this,__args,rail){var __fsL106059={__up:Lup,__this:__this,__args:__args};__fsL106059.rail=rail;var __hs=[__fsc106066,__fsc106067,__fsc106068];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106059);if(__o&&__o.__r)return __o.v}}
function __fsp106060(__fsL106059){return (function (rail){return __fsd106061(__fsL106059,this,arguments,rail)})}
function __fsc106069(__fsL106059){
__fsL106059.rails=($$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail"));
void((__fsL106059.rails).forEach(__fsp106060(__fsL106059)));
$$(".open-tabs button").forEach(function(b){
  var full=b.getAttribute("data-full")||railFull(b.textContent);
  if(full&&b.children.length===0){b.innerHTML=railLabel(full);railSetAttrs(b,full)}});
}
function nopRailShorten(){var __fsL106059={__this:this,__args:arguments};var __hs=[__fsc106069];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106059);if(__o&&__o.__r)return __o.v}}

/* 左栏保位（老公2026-12-20 17:32：中间距离这么大，不要大空档）：
   只靠滚动补偿锚定点中按钮，绝不用等高占位/整栏移位换不动；
   按钮紧凑连续排列，组间只有正常间距。补偿不足时按钮随收起上移，
   这是只开一组手风琴的自然结果，不留空白。 */
function railSpacerKey(rail){return (typeof view!=="undefined"?view:"")+"|"+rail.className}
function railSpacerGet(rail){
 if(!window._railSpacer)window._railSpacer={};
 var k=railSpacerKey(rail);
 if(!window._railSpacer[k])window._railSpacer[k]={top:0,bottom:0};
 return window._railSpacer[k]}
function railSpacerApply(rail){
 /* 清掉旧版占位残留（重渲染/旧状态），不新增任何占位 */
 try{var sp=railSpacerGet(rail);sp.top=0;sp.bottom=0;sp.shift=0;sp.before=null;
  rail.querySelectorAll(".rail-spacer-top,.rail-spacer-bottom")
   .forEach(function(el){el.remove()});
  if(rail.style.marginTop)rail.style.marginTop="";
 }catch(e){}}
function railSpacerSet(rail,top,bottom){railSpacerApply(rail)}
function __fsc106071(__fsL106070){
if(!__fsL106070.rail||!__fsL106070.btn||!__fsL106070.btn.getClientRects().length)return {__r:1,v:undefined};
railSpacerApply(__fsL106070.rail);
__fsL106070._zoom=(__fsL106070.btn.offsetHeight?__fsL106070.btn.getBoundingClientRect().height/__fsL106070.btn.offsetHeight:1);
if(!__fsL106070._zoom||__fsL106070._zoom<0.5||__fsL106070._zoom>2)__fsL106070._zoom=1;
for(__fsL106070.pass=(0);__fsL106070.pass<3;__fsL106070.pass++){
   __fsL106070.d=(__fsL106070.btn.getBoundingClientRect().top-__fsL106070.anchorTop);
   if(Math.abs(__fsL106070.d)<=1)break;
   window._railFixing=Date.now();
   if(__fsL106070.d<0){__fsL106070.can=(Math.min(__fsL106070.rail.scrollTop,-__fsL106070.d/__fsL106070._zoom));
    if(__fsL106070.can>0)__fsL106070.rail.scrollTop-=__fsL106070.can}
   else{__fsL106070.max=(__fsL106070.rail.scrollHeight-__fsL106070.rail.clientHeight);
    __fsL106070.can2=(Math.min(Math.max(0,__fsL106070.max-__fsL106070.rail.scrollTop),__fsL106070.d/__fsL106070._zoom));
    if(__fsL106070.can2>0)__fsL106070.rail.scrollTop+=__fsL106070.can2}}
__fsL106070._d2=(__fsL106070.btn.getBoundingClientRect().top-__fsL106070.anchorTop);
}
function __fsc106072(__fsL106070){
if(__fsL106070._d2>1&&__fsL106070.rail.scrollTop>=__fsL106070.rail.scrollHeight-__fsL106070.rail.clientHeight-1){
   __fsL106070._need=(Math.ceil(__fsL106070._d2/__fsL106070._zoom));
   __fsL106070._sp=(__fsL106070.rail.querySelector(":scope > .rail-collapse-spacer"));
   if(!__fsL106070._sp){__fsL106070._sp=document.createElement("div");
    __fsL106070._sp.className="rail-collapse-spacer";
    __fsL106070._sp.style.cssText="flex:none;width:100%;height:0";
    __fsL106070.rail.appendChild(__fsL106070._sp)}
   __fsL106070._sp.style.height=((parseFloat(__fsL106070._sp.style.height)||0)+__fsL106070._need)+"px";
   __fsL106070.rail.scrollTop+=__fsL106070._need;
   if(!__fsL106070.rail._spacerWatch){__fsL106070.rail._spacerWatch=1;
    __fsL106070.rail.addEventListener("scroll",function(){
     var sp2=__fsL106070.rail.querySelector(":scope > .rail-collapse-spacer");
     if(!sp2)return;
     var h2=parseFloat(sp2.style.height)||0;
     if(__fsL106070.rail.scrollTop<=__fsL106070.rail.scrollHeight-__fsL106070.rail.clientHeight-h2+1)sp2.remove();
    },{passive:true})}}
if(!window._railScroll)window._railScroll={};
window._railScroll[railSpacerKey(__fsL106070.rail)]
   ={key:__fsL106070.btn.textContent,top:__fsL106070.rail.scrollTop,left:__fsL106070.rail.scrollLeft};
window._railAnchorScrollTop=__fsL106070.rail.scrollTop;
}
function __fsc106076(__fsL106070){
try{var __fso106073=__fsc106071(__fsL106070);if(!__fso106073)__fso106073=__fsc106072(__fsL106070);if(__fso106073&&(__fso106073.__r||__fso106073.__b||__fso106073.__c))return __fso106073;}catch(__fse106074){__fsL106070.e=__fse106074;var __fso106075=undefined(__fsL106070);if(__fso106075&&(__fso106075.__r||__fso106075.__b||__fso106075.__c))return __fso106075;}
}
function railAnchorFix(rail,btn,anchorTop){var __fsL106070={__this:this,__args:arguments};__fsL106070.rail=rail;__fsL106070.btn=btn;__fsL106070.anchorTop=anchorTop;var __hs=[__fsc106076];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106070);if(__o&&__o.__r)return __o.v}}
function railAnchorRefix(){
 try{var ra=window._railAnchor;
  if(!ra||ra.view!==view||Date.now()>=ra.until)return;
  var rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.nop-rail")
   .filter(function(r){return r.getClientRects().length});
  for(var i=0;i<rails.length;i++){
   var btns=Array.prototype.slice.call(rails[i].querySelectorAll("button"));
   var b=null;
   if(ra.idx!=null&&btns[ra.idx]&&railFull(btns[ra.idx].textContent)===ra.key)b=btns[ra.idx];
   if(!b)b=btns.filter(function(x){return x.getClientRects().length
     &&railFull(x.textContent)===ra.key})[0];
   if(b){railSpacerApply(rails[i]);railAnchorFix(rails[i],b,ra.top);return}}
 }catch(e){}}
/* 左栏滚轮（老公2026-12-20实机：自定义左栏滚轮滚不动，只能停在当前显示）：
   原生滚动在实机被 zoom/覆盖层/串滚吃掉，显式用滚轮驱动左栏本身；
   deltaMode 按行/页归一，栏能滚的方向才接管，到顶到底不串滚主区。 */
if(!window._railWheelDelegated){window._railWheelDelegated=1;
 document.addEventListener("wheel",function(e){
  var t=e.target;
  var rail=t&&t.closest?t.closest(".fold-rail,.cat-rail,.res-menu-tabs,.miniapp-rail,.nop-rail,.fast-cats,.mini2-menu"):null;
  if(!rail)return;
  if(t.closest&&t.closest("input,select,textarea"))return;
  var dy=e.deltaY||0;
  if(e.deltaMode===1)dy*=33;else if(e.deltaMode===2)dy*=rail.clientHeight;
  /* 滚动隔离（老公2026-12-20「隔离」）：滚轮在左栏上只动左栏，
     左栏不满栏/到顶到底也不串滚主区，一律拦截 */
  e.preventDefault();e.stopPropagation();
  /* 用户自己滚左栏：锚点作废，不许事后把按钮拽回去 */
  window._railAnchor=null;window._railKeepUntil=0;
  if(!dy)return;
  var max=rail.scrollHeight-rail.clientHeight;
  if(max<=0)return;
  var next=Math.max(0,Math.min(max,rail.scrollTop+dy));
  if(next!==rail.scrollTop)rail.scrollTop=next;
 },{passive:false,capture:true})}
/* 左栏手风琴委托：按钮重渲染后旧监听失效，委托到 document 保展开/收起 */
function __fsc106078(__fsL106077){
__fsL106077._btn=(__fsL106077.e.target.closest&&__fsL106077.e.target.closest(".fold-rail button,.cat-rail button,.res-menu-tabs>button,.miniapp-rail button,.nop-rail button"));
if(!__fsL106077._btn)return {__r:1,v:undefined};
__fsL106077.rail=(__fsL106077._btn.closest(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail"));
if(!__fsL106077.rail)return {__r:1,v:undefined};
__fsL106077.rails=($$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail"));
__fsL106077.idx=(Array.prototype.indexOf.call(__fsL106077.rails,__fsL106077.rail));
if(!window._railAcc)window._railAcc={};
__fsL106077._prefix=((typeof view!=="undefined"?view:"")+"|"+__fsL106077.idx+"|");
__fsL106077._all=(Array.prototype.slice.call(__fsL106077.rail.querySelectorAll("button")));__fsL106077.head=(null);
for(__fsL106077._i=(__fsL106077._all.indexOf(__fsL106077._btn));__fsL106077._i>=0;__fsL106077._i--){
   __fsL106077._b=(__fsL106077._all[__fsL106077._i]);
   if(!((__fsL106077._b.classList.contains("cat-sub")&&!__fsL106077._b.classList.contains("rail-merged"))
    ||__fsL106077._b.getAttribute("data-act")==="res-jump")){__fsL106077.head=__fsL106077._b;break}}
if(!__fsL106077.head)return {__r:1,v:undefined};
__fsL106077.key=(__fsL106077._prefix+railFull(__fsL106077.head.textContent));
__fsL106077._isSub=(__fsL106077._btn!==__fsL106077.head);
if(!(__fsL106077.key in window._railAcc))window._railAcc[__fsL106077.key]=__fsL106077.head.classList.contains("on");
__fsL106077._willOpen=(__fsL106077._isSub?true:!window._railAcc[__fsL106077.key]);
window._railAcc[__fsL106077.key]=__fsL106077._willOpen;
if(!window._railScroll)window._railScroll={};
window._railScroll[(typeof view!=="undefined"?view:"")+"|"+__fsL106077.rail.className]
   ={key:__fsL106077.head.textContent,top:__fsL106077.rail.scrollTop,left:__fsL106077.rail.scrollLeft};
window._railKeepUntil=Date.now()+3000;
}
function __fsc106079(__fsL106077){
__fsL106077._anchorTop=((window._railAnchor&&window._railAnchor.key===railFull(__fsL106077._btn.textContent)
    &&Date.now()<window._railAnchor.until)
   ?window._railAnchor.top:__fsL106077._btn.getBoundingClientRect().top);
window._railAnchor={key:railFull(__fsL106077._btn.textContent),
   idx:__fsL106077._all.indexOf(__fsL106077._btn),top:__fsL106077._anchorTop,
   view:(typeof view!=="undefined"?view:""),until:Date.now()+3000};
try{__fsL106077._spc=(railSpacerGet(__fsL106077.rail));__fsL106077._spc.shift=0;__fsL106077._spc.before=null;
   railSpacerSet(__fsL106077.rail,0,0)}catch(_e){}
try{nopRailShorten()}catch(_e){}
try{railAnchorFix(__fsL106077.rail,__fsL106077._btn,__fsL106077._anchorTop)}catch(_e){}
setTimeout(railAnchorRefix,80);
setTimeout(railAnchorRefix,200);
setTimeout(railAnchorRefix,250);
setTimeout(railAnchorRefix,350);
setTimeout(railAnchorRefix,500);
setTimeout(railAnchorRefix,400);
setTimeout(railAnchorRefix,650);
setTimeout(railAnchorRefix,900);
setTimeout(railAnchorRefix,1200);
}
if(!window._railAccDelegated){window._railAccDelegated=1;
 /* 按下左栏按钮先记滚动位置+保位标记，重渲染后原地不动 */
 document.addEventListener("pointerdown",function(e){
  var b=e.target.closest&&e.target.closest(".cat-rail button,.fold-rail button,.res-menu-tabs button,.nop-rail button");
  if(!b)return;
  var rail=b.closest(".cat-rail,.fold-rail,.res-menu-tabs,.nop-rail");
  if(!rail)return;
  if(!window._railScroll)window._railScroll={};
  window._railScroll[(typeof view!=="undefined"?view:"")+"|"+rail.className]
   ={key:b.textContent,top:rail.scrollTop,left:rail.scrollLeft};
  window._railKeepUntil=Date.now()+3000;
  window._railAnchor={key:railFull(b.textContent),
   idx:Array.prototype.indexOf.call(rail.querySelectorAll("button"),b),
   top:b.getBoundingClientRect().top,
   view:(typeof view!=="undefined"?view:""),until:Date.now()+3000};
 },true);
 document.addEventListener("click",function (e){var __fsL106077={__this:this,__args:arguments};__fsL106077.e=e;var __hs=[__fsc106078,__fsc106079];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106077);if(__o&&__o.__r)return __o.v}},true)}

/* ---------- N：单独页收口 ---------- */
function __fsc106081(__fsL106080){
__fsL106080.h=(__fsL106080.el.querySelector(":scope > h3,:scope > .row > h3,h3,.sec-title b,.sec-title"));
__fsL106080.t=(__fsL106080.h?railFull(__fsL106080.h.textContent).replace(/↑|↓/g,""):"");
if(__fsL106080.t)return {__r:1,v:(__fsL106080.t.slice(0,40))};
if(__fsL106080.el.classList.contains("hero")||__fsL106080.el.classList.contains("recharge-hero"))return {__r:1,v:("总览")};
if(__fsL106080.el.classList.contains("kpi"))return {__r:1,v:("数据总览")};
if(__fsL106080.el.classList.contains("module-grid"))return {__r:1,v:("客服入口")};
if(__fsL106080.el.classList.contains("tool-grid"))return {__r:1,v:("工具列表")};
if(__fsL106080.el.classList.contains("cx-wrap")||__fsL106080.el.classList.contains("cx-panel"))return {__r:1,v:("消息")};
if(__fsL106080.el.id==="waitNowBar")return {__r:1,v:("叫号")};
if(/正在叫号/.test(railFull(__fsL106080.el.textContent)))return {__r:1,v:("叫号")};
if(/^未连接/.test(railFull(__fsL106080.el.textContent)))return {__r:1,v:("消息")};
}
function __fsc106082(__fsL106080){
if(__fsL106080.el.id&&!/^[a-zA-Z][\w-]*$/.test(__fsL106080.el.id))return {__r:1,v:(__fsL106080.el.id)};
__fsL106080._tx=(railFull(__fsL106080.el.textContent));
if(/老板AI管家免费试用/.test(__fsL106080._tx))return {__r:1,v:("AI管家试用")};
return {__r:1,v:(__fsL106080._tx.slice(0,12)||"页面")};
}
function nopTitleOf(el){var __fsL106080={__this:this,__args:arguments};__fsL106080.el=el;var __hs=[__fsc106081,__fsc106082];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106080);if(__o&&__o.__r)return __o.v}}
function nopBlockKey(el,i){
 return el.id||(el.className||"").toString().split(" ")[0]+"|"+nopTitleOf(el)+"|"+i}
var NOP_SKIP_VIEWS={home:1,login:1,join:1,apply:1,fast:1,holds:1,tools:1,miniapp:1,biz:1,remote:1};
function __fsc106084(__fsL106083){
__fsL106083.group=function group(key,title,els){
  if(!__fsL106083.byKey[key]){__fsL106083.byKey[key]={key:key,title:title,els:[]};__fsL106083.groups.push(__fsL106083.byKey[key])}
  else if(__fsL106083.byKey[key].title==="主页"&&title&&title!=="主页")__fsL106083.byKey[key].title=title;
  els.forEach(function(e){__fsL106083.byKey[key].els.push(e)});return __fsL106083.byKey[key]};
}
function __fsc106087(__fsL106083){
if(view==="stock"&&__fsL106083.cl.contains("hero")){
    __fsL106083.__up.group("__overview","总览",[__fsL106083.el]);return {__r:1,v:undefined};}
if(view==="chat"||view==="security"){
    __fsL106083.__up.group("__main",view==="chat"?"消息":"安全防护",[__fsL106083.el]);return {__r:1,v:undefined};}
if(view==="reports"){__fsL106083.__up.group("__main","报表",[__fsL106083.el]);return {__r:1,v:undefined};}
if(view==="reserve"&&__fsL106083.cl.contains("hero")){
    __fsL106083.__up.group("__overview","总览",[__fsL106083.el]);return {__r:1,v:undefined};}
}
function __fsc106088(__fsL106083){
__fsL106083._ovReal=(__fsL106083.cl.contains("kpi")||__fsL106083.cl.contains("cx-kpis")
    ||__fsL106083.cl.contains("cx-tabs")||__fsL106083.cl.contains("tile-bar")
    ||__fsL106083.cl.contains("rep-hero-compact")
    ||!!__fsL106083.el.querySelector(".hero-stats,.kpi")
    ||(__fsL106083.cl.contains("hero")&&railFull(__fsL106083.el.textContent).length>24));
if(!__fsL106083._ovReal){__fsL106083.__up.group("__main","主页",[__fsL106083.el]);return {__r:1,v:undefined};}
__fsL106083.__up.group("__overview","总览",[__fsL106083.el]);
return {__r:1,v:undefined};
}
function __fsc106090(__fsL106083){
__fsL106083.cl=(__fsL106083.el.classList);
if(view==="reserve"&&(__fsL106083.cl.contains("hero")||__fsL106083.cl.contains("res-sec"))){
   __fsL106083.__up.group("__main","主页",[__fsL106083.el]);return {__r:1,v:undefined};}
if(view==="boss"&&(__fsL106083.cl.contains("hero")||__fsL106083.cl.contains("blurred"))){
   __fsL106083.__up.group("__main","主页",[__fsL106083.el]);return {__r:1,v:undefined};}
if(view==="delivery"&&__fsL106083.cl.contains("hero")){__fsL106083.__up.group("__main","主页",[__fsL106083.el]);return {__r:1,v:undefined};}
}
function __fsc106118(__fsL106117){
__fsL106117.__fso106089=(__fsc106087(__fsL106117.__fsL106083));
if(!__fsL106117.__fso106089)__fsL106117.__fso106089=__fsc106088(__fsL106117.__fsL106083);
if(__fsL106117.__fso106089&&(__fsL106117.__fso106089.__r||__fsL106117.__fso106089.__b||__fsL106117.__fso106089.__c))return {__r:1,v:(__fsL106117.__fso106089)};
}
function __fsc106120(__fsL106117){
if(__fsL106117.__fsL106083.cl.contains("hero")||__fsL106117.__fsL106083.cl.contains("recharge-hero")||__fsL106117.__fsL106083.cl.contains("kpi")
   ||__fsL106117.__fsL106083.cl.contains("sec-title")||__fsL106117.__fsL106083.cl.contains("tile-bar")
   ||(__fsL106117.__fsL106083.cl.contains("row")&&__fsL106117.__fsL106083.el.querySelector("button"))
   ||__fsL106117.__fsL106083.cl.contains("cx-tabs")||__fsL106117.__fsL106083.cl.contains("cx-kpis")
   ||__fsL106117.__fsL106083.cl.contains("rep-hero-compact")){var __fso106119=__fsc106118(__fsL106117);if(__fso106119&&(__fso106119.__r||__fso106119.__b||__fso106119.__c))return __fso106119;}
}
function __fsc106091(__fsL106083){var __fsL106117={__this:this,__args:arguments};__fsL106117.__fsL106083=__fsL106083;var __hs=[__fsc106120];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106117);if(__o&&__o.__r)return __o.v}}
function __fsc106092(__fsL106083){
if(__fsL106083.el===__fsL106083.__up.mainWrap||__fsL106083.cl.contains("mod-layout")||__fsL106083.cl.contains("biz-layout")
   ||__fsL106083.cl.contains("finance-full")||__fsL106083.cl.contains("cx-wrap")
   ||__fsL106083.cl.contains("cx-panel")||__fsL106083.cl.contains("module-grid")){
   __fsL106083.__up.group("__main",nopTitleOf(__fsL106083.el)==="页面"?"主页":nopTitleOf(__fsL106083.el),[__fsL106083.el]);return {__r:1,v:undefined};}
if(__fsL106083.el.id==="customInSystem"){
   __fsL106083.__up.group("__custom","自定义系统",[__fsL106083.el]);return {__r:1,v:undefined};}
if(__fsL106083.cl.contains("card")&&__fsL106083.cl.contains("fold-card")){
   __fsL106083.__up.group("__main","主页",[__fsL106083.el]);return {__r:1,v:undefined};}
if(__fsL106083.el.id&&__fsL106083.el.id.indexOf("repSec-")===0){
   __fsL106083.__up.group(view==="reports"?"__main":__fsL106083.el.id,"报表",[__fsL106083.el]);return {__r:1,v:undefined};}
}
function __fsc106093(__fsL106083){
if(__fsL106083.cl.contains("cols")){
   __fsL106083.__up.group("__main","主页",[__fsL106083.el]);return {__r:1,v:undefined};}
if(view==="bills"&&!(__fsL106083.el.id&&/^(gap|ops)/.test(__fsL106083.el.id))){
   __fsL106083.__up.group("__main","账单列表",[__fsL106083.el]);return {__r:1,v:undefined};}
if(view==="chat"&&/^未连接/.test(railFull(__fsL106083.el.textContent))){
   __fsL106083.__up.group("__main","消息",[__fsL106083.el]);return {__r:1,v:undefined};}
__fsL106083.__up.group(nopBlockKey(__fsL106083.el,__fsL106083.i),nopTitleOf(__fsL106083.el),[__fsL106083.el])
}
function __fsd106086(Lup,__this,__args,el,i){var __fsL106083={__up:Lup,__this:__this,__args:__args};__fsL106083.el=el;__fsL106083.i=i;var __hs=[__fsc106090,__fsc106091,__fsc106092,__fsc106093];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106083);if(__o&&__o.__r)return __o.v}}
function __fsp106085(__fsL106083){return (function (el,i){return __fsd106086(__fsL106083,this,arguments,el,i)})}
