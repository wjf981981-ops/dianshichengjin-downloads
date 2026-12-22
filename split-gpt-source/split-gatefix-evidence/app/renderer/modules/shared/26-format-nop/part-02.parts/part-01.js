/* split-deep2: modules/shared/26-format-nop.js 第783-1499行 (part 2/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 兜底：任何左栏按钮（后插入/页签等）统一短名+说明，去同栏重复短名（保留首个） */
function nopRailShorten(){
 var rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
 rails.forEach(function(rail){
  try{railSpacerApply(rail)}catch(_e){}
  var seen={};
  Array.prototype.forEach.call(rail.querySelectorAll("button"),function(b){
   if(b.classList.contains("menu-plus"))return;
   var full=b.getAttribute("data-full")||railFull(b.textContent);
   if(!full)return;
   var _fk=b.getAttribute("data-fold-rail")||"";
   var _fid=_fk.indexOf("||")>=0?_fk.split("||")[1].split("|")[0]:"";
   var short=railShort(full,_fid);
   var label=b.querySelector(".rail-label");
   if(!label){
    /* 只改纯文字按钮；带图标/计数徽标的不动结构，只加说明 */
    if(b.children.length===0)b.innerHTML=railLabel(full,_fid);
    else if(b.children.length===1&&b.children[0].tagName==="SPAN"
     &&railFull(b.children[0].textContent)===full)
     b.children[0].outerHTML=railLabel(full,_fid);
   }else if(railFull(label.textContent)!==short
    &&/[一-鿿]/.test(full))label.textContent=short;
   if(!b.getAttribute("data-full"))railSetAttrs(b,full);
   var key=short+"|"+(b.getAttribute("data-act")||"")+"|"
    +(b.getAttribute("data-v")||b.getAttribute("data-fold-rail")
      ||b.getAttribute("data-fold-cat")||b.getAttribute("data-card-pick")||"");
   var dupKey=short;
   if(seen[dupKey]&&seen[dupKey]!==b
    &&b.classList.contains("cat-sub")
    &&seen[dupKey].classList.contains("cat-btn")
    &&railFull(seen[dupKey].getAttribute("data-full")||"")===full){
    b.style.display="none";b.setAttribute("data-nop-dup","1")}
   else if(!seen[dupKey])seen[dupKey]=b;
  });
  /* 附加子项稳定缓存（门禁2026-12-20）：总览/附加组子项随当前页出现消失，
     消失会把下面点中按钮顶上去。记住后每页补齐，左栏结构稳定 */
  try{
   if(!window._nopSubCache)window._nopSubCache={};
   var _ncKey=(typeof view!=="undefined"?view:"")+"|"+rail.className;
   var _nc=window._nopSubCache[_ncKey]||(window._nopSubCache[_ncKey]={});
   Array.prototype.forEach.call(
    rail.querySelectorAll(".cat-sub[data-nop-page]"),function(b){
     var _box=b.closest("[data-nop-box]");
     var _fold=b.closest("[data-fold-subs]");
     _nc[b.getAttribute("data-nop-page")]={
      label:b.getAttribute("data-full")||railFull(b.textContent),
      box:_box?_box.getAttribute("data-nop-box"):null,
      fold:_fold?_fold.getAttribute("data-fold-subs"):null}});
   Object.keys(_nc).forEach(function(k){
    if(rail.querySelector('[data-nop-page="'+k.replace(/"/g,"")+'"]'))return;
    var rec=_nc[k];
    var nb=document.createElement("button");
    nb.className="cat-sub";nb.innerHTML=railLabel(rec.label);
    railSetAttrs(nb,rec.label);
    nb.setAttribute("data-nop-page",k);
    if(rec.box==="top"){
     var tbox=rail.querySelector('[data-nop-box="top"]');
     if(!tbox){tbox=document.createElement("div");
      tbox.className="cat-subs fold-cat-subs";
      tbox.setAttribute("data-nop-box","top");tbox.style.display="flex";
      var _fc=rail.querySelector(".fold-cat-btn,.cat-btn");
      if(_fc)rail.insertBefore(tbox,_fc);
      else rail.insertBefore(tbox,rail.firstChild)}
     tbox.style.display="flex";tbox.appendChild(nb);
    }else if(rec.fold){
     var fb=rail.querySelector('[data-fold-subs="'+rec.fold.replace(/"/g,"")+'"]');
     if(fb)fb.appendChild(nb);
    }else{
     var bbox=rail.querySelector('[data-nop-box="1"]');
     if(!bbox){bbox=document.createElement("div");
      bbox.className="cat-subs fold-cat-subs";
      bbox.setAttribute("data-nop-box","1");bbox.style.display="flex";
      rail.appendChild(bbox)}
     bbox.appendChild(nb)}});
  }catch(_ncErr){}
  /* 多组同时展开（门禁2026-12-20：点下面分类，上面展开组不收回，
     点中按钮原地不动；再点已展开大类只收起自己，左栏可滚） */
  if(!window._railAcc)window._railAcc={};
  var _railIdx=Array.prototype.indexOf.call(rails,rail);
  var _groups=[],_curG=null;
  Array.prototype.forEach.call(rail.querySelectorAll("button"),function(b){
   var isSub=(b.classList.contains("cat-sub")&&!b.classList.contains("rail-merged"))
    ||b.getAttribute("data-act")==="res-jump";
   if(!isSub){_curG={head:b,subs:[],key:(typeof view!=="undefined"?view:"")+"|"+_railIdx+"|"+railFull(b.textContent)};
    _groups.push(_curG)}
   else if(_curG)_curG.subs.push(b)});
  _groups.forEach(function(g){
   /* 初始只展开选中大类：子项 .on 只是默认选中项（如会员报表默认报表），
      不能把未选中的大类也撑开，不然点它反而收起 */
   if(!(g.key in window._railAcc))
    window._railAcc[g.key]=g.head.classList.contains("on")});
  /* 多组同开不收回别组：每组开合只由自己的 _railAcc 决定 */
  _groups.forEach(function(g){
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
   /* 点击只走下面 document 委托一处，不再给每个按钮绑监听，
      两处都切换会互相抵消、还延迟60ms才动，看着像乱跳 */
 });
 /* 顶部窗口标签短名 */
 $$(".open-tabs button").forEach(function(b){
  var full=b.getAttribute("data-full")||railFull(b.textContent);
  if(full&&b.children.length===0){b.innerHTML=railLabel(full);railSetAttrs(b,full)}});
}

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
function railAnchorFix(rail,btn,anchorTop){
 try{if(!rail||!btn||!btn.getClientRects().length)return;
  railSpacerApply(rail);
  /* rect 是 zoom 后视觉像素，scrollTop 是布局像素：补偿量先除 zoom，
     不然每次锚定都多滚约一成，按钮残留 -2~-11px 位移 */
  var _zoom=btn.offsetHeight?btn.getBoundingClientRect().height/btn.offsetHeight:1;
  if(!_zoom||_zoom<0.5||_zoom>2)_zoom=1;
  for(var pass=0;pass<3;pass++){
   var d=btn.getBoundingClientRect().top-anchorTop;
   if(Math.abs(d)<=1)break;
   window._railFixing=Date.now();
   if(d<0){var can=Math.min(rail.scrollTop,-d/_zoom);
    if(can>0)rail.scrollTop-=can}
   else{var max=rail.scrollHeight-rail.clientHeight;
    var can2=Math.min(Math.max(0,max-rail.scrollTop),d/_zoom);
    if(can2>0)rail.scrollTop+=can2}}
  /* 收起自己时栏内容变矮、scrollTop 被钳制，点中按钮会被顶下去：
     栏底临时补等高占位把滚动量找回来，按钮原地不动；
     用户往上滚到占位不再需要时自动撤掉，不留常驻空白 */
  var _d2=btn.getBoundingClientRect().top-anchorTop;
  if(_d2>1&&rail.scrollTop>=rail.scrollHeight-rail.clientHeight-1){
   var _need=Math.ceil(_d2/_zoom);
   var _sp=rail.querySelector(":scope > .rail-collapse-spacer");
   if(!_sp){_sp=document.createElement("div");
    _sp.className="rail-collapse-spacer";
    _sp.style.cssText="flex:none;width:100%;height:0";
    rail.appendChild(_sp)}
   _sp.style.height=((parseFloat(_sp.style.height)||0)+_need)+"px";
   rail.scrollTop+=_need;
   if(!rail._spacerWatch){rail._spacerWatch=1;
    rail.addEventListener("scroll",function(){
     var sp2=rail.querySelector(":scope > .rail-collapse-spacer");
     if(!sp2)return;
     var h2=parseFloat(sp2.style.height)||0;
     if(rail.scrollTop<=rail.scrollHeight-rail.clientHeight-h2+1)sp2.remove();
    },{passive:true})}}
  if(!window._railScroll)window._railScroll={};
  window._railScroll[railSpacerKey(rail)]
   ={key:btn.textContent,top:rail.scrollTop,left:rail.scrollLeft};
  window._railAnchorScrollTop=rail.scrollTop;
 }catch(e){}}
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
 document.addEventListener("click",function(e){
  var _btn=e.target.closest&&e.target.closest(".fold-rail button,.cat-rail button,.res-menu-tabs>button,.miniapp-rail button,.nop-rail button");
  if(!_btn)return;
  var rail=_btn.closest(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
  if(!rail)return;
  var rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
  var idx=Array.prototype.indexOf.call(rails,rail);
  if(!window._railAcc)window._railAcc={};
  var _prefix=(typeof view!=="undefined"?view:"")+"|"+idx+"|";
  /* 找点中按钮所属大分类（子项往前找最近大分类） */
  var _all=Array.prototype.slice.call(rail.querySelectorAll("button")),head=null;
  for(var _i=_all.indexOf(_btn);_i>=0;_i--){
   var _b=_all[_i];
   if(!((_b.classList.contains("cat-sub")&&!_b.classList.contains("rail-merged"))
    ||_b.getAttribute("data-act")==="res-jump")){head=_b;break}}
  if(!head)return;
  var key=_prefix+railFull(head.textContent);
  var _isSub=_btn!==head;
  if(!(key in window._railAcc))window._railAcc[key]=head.classList.contains("on");
  /* 多组同时展开：只切换点中组，别组不动，点中按钮原地不动；
     点大分类可收起自己，点子项所属组保持展开 */
  var _willOpen=_isSub?true:!window._railAcc[key];
  window._railAcc[key]=_willOpen;
  if(!window._railScroll)window._railScroll={};
  window._railScroll[(typeof view!=="undefined"?view:"")+"|"+rail.className]
   ={key:head.textContent,top:rail.scrollTop,left:rail.scrollLeft};
  window._railKeepUntil=Date.now()+3000;
  /* 锚点是点中按钮本身（子项也一样），不是所属大分类 */
  var _anchorTop=(window._railAnchor&&window._railAnchor.key===railFull(_btn.textContent)
    &&Date.now()<window._railAnchor.until)
   ?window._railAnchor.top:_btn.getBoundingClientRect().top;
  window._railAnchor={key:railFull(_btn.textContent),
   idx:_all.indexOf(_btn),top:_anchorTop,
   view:(typeof view!=="undefined"?view:""),until:Date.now()+3000};
  /* 清掉旧占位残留再收起/展开，不留大空档 */
  try{var _spc=railSpacerGet(rail);_spc.shift=0;_spc.before=null;
   railSpacerSet(rail,0,0)}catch(_e){}
  try{nopRailShorten()}catch(_e){}
  /* 重渲染后点中按钮锚定原位（只滚栏补偿；收起钳制见 railAnchorFix） */
  try{railAnchorFix(rail,_btn,_anchorTop)}catch(_e){}
  setTimeout(railAnchorRefix,80);setTimeout(railAnchorRefix,200);setTimeout(railAnchorRefix,250);setTimeout(railAnchorRefix,350);setTimeout(railAnchorRefix,500);setTimeout(railAnchorRefix,400);setTimeout(railAnchorRefix,650);setTimeout(railAnchorRefix,900);setTimeout(railAnchorRefix,1200);
 },true)}

/* ---------- N：单独页收口 ---------- */
function nopTitleOf(el){
 var h=el.querySelector(":scope > h3,:scope > .row > h3,h3,.sec-title b,.sec-title");
 var t=h?railFull(h.textContent).replace(/↑|↓/g,""):"";
 if(t)return t.slice(0,40);
 if(el.classList.contains("hero")||el.classList.contains("recharge-hero"))return "总览";
 if(el.classList.contains("kpi"))return "数据总览";
 if(el.classList.contains("module-grid"))return "客服入口";
 if(el.classList.contains("tool-grid"))return "工具列表";
 if(el.classList.contains("cx-wrap")||el.classList.contains("cx-panel"))return "消息";
 if(el.id==="waitNowBar")return "叫号";
 if(/正在叫号/.test(railFull(el.textContent)))return "叫号";
 if(/^未连接/.test(railFull(el.textContent)))return "消息";
 if(el.id&&!/^[a-zA-Z][\w-]*$/.test(el.id))return el.id;
 var _tx=railFull(el.textContent);
 if(/老板AI管家免费试用/.test(_tx))return "AI管家试用";
 return _tx.slice(0,12)||"页面"}
function nopBlockKey(el,i){
 return el.id||(el.className||"").toString().split(" ")[0]+"|"+nopTitleOf(el)+"|"+i}
var NOP_SKIP_VIEWS={home:1,login:1,join:1,apply:1,fast:1,holds:1,tools:1,miniapp:1,biz:1,remote:1};
