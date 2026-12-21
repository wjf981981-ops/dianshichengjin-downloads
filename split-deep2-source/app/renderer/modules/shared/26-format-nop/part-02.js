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
function nopSingle(){
 var root=document.getElementById("view");if(!root)return;
 if(NOP_SKIP_VIEWS[view])return;
 /* cols 包装：里面多张 fold 卡只显选中一张，包装跟随显隐（修空页） */
 $$("#view .cols").forEach(function(cols){
  var cards=Array.prototype.filter.call(cols.children,function(c){
   return c.classList&&c.classList.contains("card")});
  if(cards.length<2)return;
  var vis=cards.filter(function(c){return c.style.display!=="none"});
  if(vis.length>1){
   var keep=vis.filter(function(c){return c.classList.contains("fold-card")})[0]||vis[0];
   /* 同页并排卡（boss/报表小卡）不拆：只有 fold 卡才单显 */
   if(cards.every(function(c){return c.classList.contains("fold-card")})){
    cards.forEach(function(c){c.style.display=c===keep?"":"none"})}}});
 var rail=root.querySelector(":scope > .fold-rail,:scope > .cat-rail,"
  +":scope > .res-menu-tabs,.mod-layout > .cat-rail,.miniapp-rail");
 var mainWrap=root.querySelector(":scope > .mod-layout,:scope > .miniapp-layout,"
  +":scope > .biz-layout,:scope > .finance-full");
 /* 收集顶层页面块 */
 var blocks=[];
 Array.prototype.forEach.call(root.children,function(el){
  if(el===rail)return;
  if(el.classList.contains("fold-rail")||el.classList.contains("cat-rail")
   ||el.classList.contains("res-menu-tabs")||el.classList.contains("nop-rail"))return;
  if(el.classList.contains("open-tabs")||el.id==="nopCustomTop")return;
  blocks.push(el)});
 /* 嵌套漏面板先登记（finance-full 内等），再判单块 */
 root.querySelectorAll('[id^="gapPanel-"],[id^="gap2Panel-"],[id^="gap3Panel-"],[id^="opsPanel-"]')
  .forEach(function(el){
   if(blocks.indexOf(el)>=0)return;
   if(el.closest(".mod-main,.fold-card,#customInSystem,[id^='repSec-']"))return;
   root.appendChild(el);blocks.push(el)});
 if(blocks.length<2){
  var cis=document.getElementById("customInSystem");
  if(cis&&view==="system"){
   var sel=(window._foldCatSel||{}).system;
   cis.style.display=sel==="自定义系统"?"":"none"}
  return}
 /* 分组：hero/kpi/工具行/sec-title/tile-bar/tabs/cx-tabs 归「总览」组；
    cx-wrap/cx-panel 与其 tabs 同组；其余每块一页 */
 var groups=[];var byKey={};
 function group(key,title,els){
  if(!byKey[key]){byKey[key]={key:key,title:title,els:[]};groups.push(byKey[key])}
  else if(byKey[key].title==="主页"&&title&&title!=="主页")byKey[key].title=title;
  els.forEach(function(e){byKey[key].els.push(e)});return byKey[key]}
 blocks.forEach(function(el,i){
  var cl=el.classList;
  if(view==="reserve"&&(cl.contains("hero")||cl.contains("res-sec"))){
   group("__main","主页",[el]);return}
  if(view==="boss"&&(cl.contains("hero")||cl.contains("blurred"))){
   group("__main","主页",[el]);return}
  if(view==="delivery"&&cl.contains("hero")){group("__main","主页",[el]);return}
  if(cl.contains("hero")||cl.contains("recharge-hero")||cl.contains("kpi")
   ||cl.contains("sec-title")||cl.contains("tile-bar")
   ||(cl.contains("row")&&el.querySelector("button"))
   ||cl.contains("cx-tabs")||cl.contains("cx-kpis")
   ||cl.contains("rep-hero-compact")){
   if(view==="stock"&&cl.contains("hero")){
    group("__overview","总览",[el]);return}
   if(view==="chat"||view==="security"){
    group("__main",view==="chat"?"消息":"安全防护",[el]);return}
   if(view==="reports"){group("__main","报表",[el]);return}
   if(view==="reserve"&&cl.contains("hero")){
    group("__overview","总览",[el]);return}
   /* 只有标题的 hero/sec-title/标题行不是总览页：并入主页，
      否则点「总览」只剩标题且含左栏的主区被藏（人员/客服/设备空白） */
   var _ovReal=cl.contains("kpi")||cl.contains("cx-kpis")
    ||cl.contains("cx-tabs")||cl.contains("tile-bar")
    ||cl.contains("rep-hero-compact")
    ||!!el.querySelector(".hero-stats,.kpi")
    ||(cl.contains("hero")&&railFull(el.textContent).length>24);
   if(!_ovReal){group("__main","主页",[el]);return}
   group("__overview","总览",[el]);return}
  if(el===mainWrap||cl.contains("mod-layout")||cl.contains("biz-layout")
   ||cl.contains("finance-full")||cl.contains("cx-wrap")
   ||cl.contains("cx-panel")||cl.contains("module-grid")){
   group("__main",nopTitleOf(el)==="页面"?"主页":nopTitleOf(el),[el]);return}
  if(el.id==="customInSystem"){
   group("__custom","自定义系统",[el]);return}
  if(cl.contains("card")&&cl.contains("fold-card")){
   group("__main","主页",[el]);return}
  if(el.id&&el.id.indexOf("repSec-")===0){
   group(view==="reports"?"__main":el.id,"报表",[el]);return}
  if(cl.contains("cols")){
   group("__main","主页",[el]);return}
  if(view==="bills"&&!(el.id&&/^(gap|ops)/.test(el.id))){
   group("__main","账单列表",[el]);return}
  if(view==="chat"&&/^未连接/.test(railFull(el.textContent))){
   group("__main","消息",[el]);return}
  group(nopBlockKey(el,i),nopTitleOf(el),[el])});
 /* 同名组去重合并（客服两个「总览」等）：同标题只留一组 */
 (function(){var seenT={},merged=[];
  groups.forEach(function(g){
   var t=railShort(g.title);
   if(g.key!=="__main"&&seenT[t]){
    seenT[t].els=seenT[t].els.concat(g.els);
    delete byKey[g.key];return}
   if(!seenT[t])seenT[t]=g;merged.push(g)});
  groups=merged})();
 if(groups.length<2)return;
 /* 当前选择：_nopSel[view]；默认 __main（内容页），无 main 则第一组 */
 if(!window._nopSel)window._nopSel={};
 var sel=window._nopSel[view];
 if(!sel||!byKey[sel])sel=byKey.__main?"__main":groups[0].key;
 /* fold/cat 切换后回到 main 页（除非刚点了 nop 子项） */
 if(window._nopKeep!==view){sel=byKey.__main?"__main":groups[0].key;
  window._nopSel[view]=sel}
 var _fcat=(window._foldCatSel||{})[view];
 if(view==="system"&&_fcat==="自定义系统"&&byKey.__custom)sel="__custom";
 else if(_fcat==="报表"){
  var _rep=groups.filter(function(g){return g.key.indexOf("repSec-")===0})[0];
  if(_rep)sel=_rep.key}
 if(sel==="__main"&&byKey.__main
  &&window._nopExplicit!==view+"|__main"){
  var _mainVis=byKey.__main.els.some(function(el){
   if(el.style.display==="none")return false;
   var cards=el.querySelectorAll?el.querySelectorAll(".card"):[];
   if(cards.length)return Array.prototype.some.call(cards,function(c){
    return c.style.display!=="none"&&c.offsetParent!==null});
   return el.offsetParent!==null&&el.getBoundingClientRect().height>0});
  if(!_mainVis){
   var _extra=groups.filter(function(g){return g.key!=="__main"})[0];
   if(_extra)sel=_extra.key}}
 window._nopSel[view]=sel;
 groups.forEach(function(g){
  g.els.forEach(function(el){
   if(g.key===sel){
    if(el.id==="customInSystem"){
     var csel=(window._foldCatSel||{}).system;
     el.style.display=csel==="自定义系统"?"":"none";
     if(csel!=="自定义系统"&&sel==="__custom"){
      /* 点了自定义子项但分类不对：切分类 */
      if(!window._foldCatSel)window._foldCatSel={};
      window._foldCatSel.system="自定义系统";el.style.display=""}
    }else if(el.style.display==="none"&&el.classList.contains("fold-card")){
     /* fold 卡显隐归 fold 机制，不强显 */
    }else if(el.id==="memberRecharge"){
     /* 会员储值卡显隐归会员 fold 逻辑（只跟储值页），不强显置顶 */
    }else if(view==="reserve"&&el.classList.contains("res-sec")
     &&el.id!==(window._resSel==="resFront"?"resMap":(window._resSel||"resMap"))
     ){
     el.style.display="none";/* 页面隔离：预订只显所点子页 */
    }else el.style.removeProperty("display");
   }else if(rail&&el.contains&&el.contains(rail)){
     /* 左栏在主区包装里：切到别的单独页也不能让左栏消失 */
     el.style.removeProperty("display");
     var _mm=el.querySelector(":scope > .mod-main");
     if(_mm)_mm.style.display="none";
    }else el.style.display="none"})});
  if(sel==="__main"&&byKey.__main)byKey.__main.els.forEach(function(el){
   var _mm2=el.querySelector&&el.querySelector(":scope > .mod-main");
   if(_mm2&&_mm2.style.display==="none")_mm2.style.removeProperty("display")});
 /* 左栏登记：有 rail 就把非 main 组补成子项；无 rail 建 nop-rail */
 var extra=groups.filter(function(g){return g.key!=="__main"});
 if(!extra.length)return;
 if(rail){
  /* 总览是页首 hero/KPI，登记到左栏最上面，不能追加到末尾落进最后一类（如异常日志） */
  var _ov=extra.filter(function(g){return g.key==="__overview"});
  var _rest=extra.filter(function(g){return g.key!=="__overview"});
  var _btn=function(g){return '<button class="cat-sub'+(sel===g.key?" on":"")
    +'" data-nop-page="'+esc(g.key)+'"'+railAttrs(g.title)+">"
    +railLabel(g.title)+"</button>"};
  if(_ov.length){
   var tbox=rail.querySelector('[data-nop-box="top"]');
   if(!tbox){tbox=document.createElement("div");
    tbox.className="cat-subs fold-cat-subs";tbox.setAttribute("data-nop-box","top");
    tbox.style.display="flex"}
   var _firstCat=rail.querySelector(".fold-cat-btn,.cat-btn");
   if(_firstCat)rail.insertBefore(tbox,_firstCat);else rail.insertBefore(tbox,rail.firstChild);
   tbox.innerHTML=_ov.map(_btn).join("")}
  if(_rest.length){
   /* 附加组归类：报表组与左栏报表分类重复的不登记；
      能归到已有分类的进该分类子项，不堆在最后一类下面 */
   var _catNames=Array.prototype.map.call(
    rail.querySelectorAll(".fold-cat-btn,.cat-btn"),function(b){
     return b.getAttribute("data-fold-cat")
      ||(b.getAttribute("data-full")||b.textContent||"").replace(/[▾▸]/g,"").trim()});
   var _MOVE={"购物卡·礼品包":"等级权益","购物卡":"等级权益",
    "储值方案推荐":"日常办理","缴款":"资金往来","账龄·负债":"资金往来",
    "财务凭证导出":"资金往来","成本三条线":"成本分析",
    "推广员裂变":"推广触达","暗号口令":"活动管理","营销方案":"活动管理",
    "巡店":"门店管理","督导整改":"门店管理","选址测算":"门店管理",
    "多商户美食城":"门店管理","AI管家试用":"AI管家","开闭店清单":"经营建议"};
   var _left=[];
   _rest.forEach(function(g){
    var _t=railShort(g.title);
    if(g.key.indexOf("repSec-")===0
     &&_catNames.some(function(n){return n.indexOf("报表")>=0}))return;
    if(_catNames.indexOf(_t)>=0)return;
    var _target=_MOVE[g.title]||_MOVE[_t];
    var _tbox=_target?rail.querySelector(
     '[data-fold-subs="'+_target+'"]'):null;
    if(_tbox){
     var _old=_tbox.querySelector('[data-nop-page="'+g.key+'"]');
     if(_old)_old.remove();
     _tbox.insertAdjacentHTML("beforeend",_btn(g));
    }else _left.push(g)});
   var box=rail.querySelector('[data-nop-box="1"]');
   if(_left.length){
    if(!box){box=document.createElement("div");
     box.className="cat-subs fold-cat-subs";box.setAttribute("data-nop-box","1");
     box.style.display="flex";rail.appendChild(box)}
    box.innerHTML=_left.map(_btn).join("");
   }else if(box)box.innerHTML=""}
 }else{
  var nr=document.createElement("div");nr.className="nop-rail cat-rail";
  nr.innerHTML=groups.map(function(g){
   return '<button class="cat-btn'+(sel===g.key?" on":"")
    +'" data-nop-page="'+esc(g.key)+'"'+railAttrs(g.title)+">"
    +railLabel(g.title)+"</button>"}).join("");
  root.insertBefore(nr,root.firstChild);
  root.classList.add("nop-has-rail");
 }
}
/* 自定义系统：回主界面顶部按键（顶部常驻） */
function nopCustomTop(){
 var root=document.getElementById("view");if(!root)return;
 var inCustom=view==="system"&&(window._foldCatSel||{}).system==="自定义系统";
 var old=document.getElementById("nopCustomTop");
 if(!inCustom){if(old)old.remove();return}
 if(old)return;
 var bar=document.createElement("div");bar.id="nopCustomTop";
 bar.className="nop-custom-top";
 bar.innerHTML='<button class="btn pri big" data-nop-act="custom-home-top">'
  +'回主界面顶部</button>';
 var cis=document.getElementById("customInSystem");
 if(cis&&cis.parentNode)cis.parentNode.insertBefore(bar,cis);
 else root.insertBefore(bar,root.firstChild);
}
/* 库存 post：简易隐藏复杂入口、档位按钮、报表白名单、隐藏页守卫 */
function nopStockPost(){
 if(view!=="stock")return;
 var simple=isSimpleStock();
 var root=document.getElementById("view");if(!root)return;
 /* hero 档位按钮常驻（防简易困死） */
 var hero=root.querySelector(".hero");
 if(hero&&!hero.querySelector("[data-nop-act='stock-mode-go']")){
  var b=document.createElement("button");
  b.className="btn big";b.setAttribute("data-nop-act","stock-mode-go");
  b.textContent="库存档位："+stockMode()+"（点此切换）";
  var row=hero.querySelector(".row")||hero;row.appendChild(b)}
 var _main0=root.querySelector(".mod-main");
 if(_main0&&stockTab!=="set"&&stockTab!=="drink-bind"
  &&!_main0.querySelector("[data-nop-act='stock-mode-go']")){
  var _mb=document.createElement("button");
  _mb.className="btn big";_mb.setAttribute("data-nop-act","stock-mode-go");
  _mb.textContent="库存档位："+stockMode()+"（点此切换）";
  _mb.style.margin="0 0 14px";_main0.insertBefore(_mb,_main0.firstChild)}
 if(simple){
  /* hero 藏成本卡按钮与已设成本卡统计 */
  $$("#view .hero button").forEach(function(x){
   if(railFull(x.textContent)==="成本卡")x.style.display="none"});
  $$("#view .hero-stats > div").forEach(function(x){
   if(/已设成本卡|待到货采购/.test(x.textContent))x.style.display="none"});
  /* 设置页复杂卡隐藏（只露自动扣/必需卡） */
  ["stkCostMgmt","stkAcct","stkPeriod"].forEach(function(id){
   var e=document.getElementById(id);if(e)e.style.display="none"});
  $$("#view button").forEach(function(x){
   if(/导出成本卡/.test(x.textContent))x.style.display="none"});
  /* 简易左栏恰五项：双名插入/总览子项不进左栏 */
  $$("#view .cat-rail [data-card-pick],#view .cat-rail [data-nop-box]").forEach(function(x){
   x.style.display="none"});
  /* 报表左栏白名单 */
  $$("#view .cat-rail .cat-sub").forEach(function(x){
   var full=x.getAttribute("data-full")||railFull(x.textContent);
   var v=x.getAttribute("data-v")||"";
   if(v.indexOf("rep:")===0&&STK_REP_SIMPLE.indexOf(v.slice(4))<0)
    x.style.display="none";
   if(v.indexOf("crep:")===0)x.style.display="none"});
  /* 库存查询顶部基础设置兜底 */
  if(stockTab==="list"&&!root.querySelector("[data-nop-act='stock-set-go']")){
   var main=root.querySelector(".mod-main");
   if(main){var bb=document.createElement("button");
    bb.className="btn pri big";bb.setAttribute("data-nop-act","stock-set-go");
    bb.textContent="基础设置（档位/酒水绑定/自动扣）";
    bb.style.margin="0 0 14px";main.insertBefore(bb,main.firstChild)}}
 }
 /* 酒水绑定页渲染（stockTab=drink-bind 时 mod-main 换成绑定页） */
 if(stockTab==="drink-bind")nopDrinkBindRender();
}
function nopDrinkBindRender(){
 var main=document.querySelector("#view .mod-main");if(!main)return;
 if(main.querySelector("#drinkBindCard"))return;
 var showAll=!!window._drinkShowAll;
 var q=(window._drinkQ||"").trim();
 var dishes=drinkBindDishes(showAll).filter(function(d){
  return !q||d.name.indexOf(q)>=0});
 var unbound=drinkUnboundCount();
 var cats=[];drinkBindDishes(showAll).forEach(function(d){
  if(cats.indexOf(d.cat)<0)cats.push(d.cat)});
 var invOpts=function(sel){
  return '<option value="">选库存品项…</option>'
   +S.inventory.filter(function(i){return i.enabled!==false}).map(function(i){
    return '<option value="'+i.id+'"'+(i.id===sel?" selected":"")+">"
     +esc(i.name)+"（剩 "+i.qty+esc(i.unit)+"）</option>"}).join("")};
 var rows=dishes.map(function(d){
  var on=dishSimpleDeductOn(d);
  var inv=d.simpleInvId?invById(d.simpleInvId):null;
  var bad=on&&!inv;
  return '<div class="drink-row'+(bad?" drink-bad":"")+(on?"":" drink-off")
   +'" data-dish="'+d.id+'">'
   +'<input type="checkbox" class="drink-check" data-id="'+d.id
   +'" aria-label="勾选 '+esc(d.name)+'">'
   +'<div class="drink-name"><b>'+esc(d.name)+'</b><span class="muted"> '
   +esc(d.cat)+" · "+money(d.price)+"</span>"
   +(d.weighed?'<span class="muted"> 称重菜按份扣</span>':"")+"</div>"
   +'<label class="switch drink-switch"><input type="checkbox" class="drink-on"'
   +' data-id="'+d.id+'"'+(on?" checked":"")+"> 扣</label>"
   +'<select class="drink-inv" data-id="'+d.id+'" aria-label="绑定品项"'
   +(on?"":" disabled")+">"+invOpts(d.simpleInvId||"")+"</select>"
   +'<label class="drink-qty">每份扣 <input type="number" class="drink-qty-in"'
   +' data-id="'+d.id+'" min="0.01" step="0.5" value="'+(d.simpleQty||1)
   +'"'+(on?"":" disabled")+"> "+esc(inv?inv.unit:"瓶/件")+"</label>"
   +'<span class="badge '+(bad?"b-busy":on?"b-free":"b-off")+'">'
   +(bad?(d.simpleInvId?"品项已删":"未绑定"):on?"已绑定":"不扣")+"</span>"
   +'<span class="muted">剩 '+(inv?inv.qty+esc(inv.unit):"—")+"</span></div>"}).join("");
 main.innerHTML='<div class="card" id="drinkBindCard"><h3>酒水绑定</h3>'
  +(S.stockRules.autoDeduct?""
   :'<p class="drink-warn">总开关已关，现在卖出不扣库存（先绑好再开开关）</p>')
  +'<div class="row" style="flex-wrap:wrap;gap:8px">'
  +'<input id="drink-q" placeholder="搜菜名" value="'+esc(q)+'" style="width:200px">'
  +'<button class="btn" data-nop-act="drink-search">搜索</button>'
  +'<label class="switch"><input type="checkbox" id="drink-showall"'
  +(showAll?" checked":"")+"> 显示全部菜品</label>"
  +'<button class="btn pri" data-nop-act="drink-autobind">批量同名自动绑</button>'
  +'<span class="badge '+(unbound?"b-busy":"b-free")+'">未绑定 '+unbound+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-nop-act="stock-set-go">回基础设置</button>'
  +'<button class="btn pri big" data-nop-act="drink-save">保存绑定</button></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px">'
  +'<label class="switch"><input type="checkbox" id="drink-checkall"> 全选（当前列表）</label>'
  +'<button class="btn" data-nop-act="drink-batch-on">批量开扣</button>'
  +'<button class="btn" data-nop-act="drink-batch-off">批量关扣</button>'
  +'<button class="btn" data-nop-act="drink-batch-bind">勾选同名绑定</button>'
  +cats.map(function(c){
   return '<button class="btn" data-nop-act="drink-cat-on" data-v="'+esc(c)+'">'
    +esc(c)+"整批开扣</button>"
    +'<button class="btn" data-nop-act="drink-cat-off" data-v="'+esc(c)+'">'
    +esc(c)+"整批关扣</button>"}).join("")
  +"</div>"
  +(rows||'<p class="muted">没有酒水菜品，勾「显示全部菜品」再绑</p>')
  +"</div>";
}
/* 基础设置自动扣卡（注入设置页顶部） */
function nopAutoCardHtml(){
 ensureStockCfg();
 var r=S.stockRules,simple=isSimpleStock(),unbound=drinkUnboundCount();
 var ccSet=S.dishes.filter(function(d){return costCardOf(d).has}).length;
 var filt=window._deductFilter||"全部";
 var recs=S.stockLedger.filter(function(x){
  if(filt==="扣减")return x.type==="售出扣减"&&!/赠送/.test(x.note||"");
  if(filt==="恢复")return x.type==="退菜回库";
  if(filt==="赠送")return x.type==="售出扣减"&&/赠送/.test(x.note||"");
  return x.type==="售出扣减"||x.type==="退菜回库"}).slice(0,50);
 return '<div class="card" id="stkAutoDeduct"><h3>自动扣库存</h3>'
  +'<div class="cols"><div>'
  +'<label class="f"><span>库存档位</span><select id="nop-stock-mode">'
  +["标准库存","简易库存"].map(function(o){
   return "<option"+(stockMode()===o?" selected":"")+">"+o+"</option>"}).join("")
  +"</select></label>"
  +'<p class="muted">简易：整进整出 · 标准：成本卡扣料</p>'
  +'<label class="switch"><input type="checkbox" id="nop-auto"'
  +(r.autoDeduct?" checked":"")+"> 售出自动扣库存（总开关，关了全不扣）</label>"
  +'<div class="row" style="gap:16px;margin:10px 0"><span>扣减时机</span>'
  +'<label class="switch"><input type="radio" name="nop-deduct-at" value="checkout"'
  +(r.deductAt!=="send"?" checked":"")+"> 结账扣</label>"
  +'<label class="switch"><input type="radio" name="nop-deduct-at" value="send"'
  +(r.deductAt==="send"?" checked":"")+"> 送单扣</label></div>"
  +'<label class="switch"><input type="checkbox" id="nop-neg"'
  +(r.allowNegative?" checked":"")+"> 允许负库存</label>"
  +'<label class="switch"><input type="checkbox" id="nop-soldout"'
  +(r.autoSoldout?" checked":"")+"> 断货自动沽清（补货自动恢复）</label>"
  +'<label class="switch"><input type="checkbox" id="nop-voice"'
  +(r.warnVoice?" checked":"")+"> 低库存语音播报</label>"
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap;gap:8px">'
  +'<button class="btn pri big" data-nop-act="auto-save">保存自动扣设置</button>'
  +'<button class="btn big" data-nop-act="drink-go">酒水绑定'
  +(unbound?"（未绑定 "+unbound+"）":"")+"</button>"
  +(simple?"":'<button class="btn big" data-act="stock-tab" data-v="cost">成本卡绑定（已设 '
   +ccSet+"/"+S.dishes.length+"）</button>")
  +"</div></div>"
  +"<div><b>扣减记录</b>"
  +'<div class="row" style="gap:6px;margin:8px 0;flex-wrap:wrap">'
  +["全部","扣减","恢复","赠送"].map(function(f){
   return '<button class="btn'+(filt===f?" pri":"")
    +'" data-nop-act="deduct-filter" data-v="'+f+'">'+f+"</button>"}).join("")
  +"</div>"
  +(recs.length?recs.map(function(x){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b> "
    +x.qty+esc(x.unit||"")+'<div class="muted">'+esc(x.time)+" · "
    +esc(x.type)+" · "+esc(x.note||"")+"</div></div><b>"
    +money(Math.abs(x.amt||0))+"</b></div>"}).join("")
   :'<p class="muted">暂无扣减记录</p>')
  +"</div></div></div>"}
function nopPost(){
 try{returnedRestoreScan()}catch(e){}
 try{nopStockPost()}catch(e){console.error(e)}
 try{if(view==="biz"){
  var _sh=document.getElementById("gapPanel-share");
  if(_sh)_sh.style.display="none";
  var _sb=document.getElementById("nopBizShareBtn");
  if(_sb)_sb.remove();
 }}catch(e){}
 try{nopSingle()}catch(e){console.error(e)}
 try{var _vr=document.getElementById("view");
  if(_vr&&!_vr.querySelector(":scope > .nop-rail"))
   _vr.classList.remove("nop-has-rail")}catch(e){}
 try{nopRailShorten()}catch(e){console.error(e)}
 try{nopCustomTop()}catch(e){console.error(e)}
 /* 设置页注入自动扣卡（单页：它就是基础设置第一页内容顶部） */
 try{
  if(view==="stock"&&stockTab==="set"){
   var main=document.querySelector("#view .mod-main");
   if(main&&!document.getElementById("stkAutoDeduct")){
    var d=document.createElement("div");d.innerHTML=nopAutoCardHtml();
    main.insertBefore(d.firstChild,main.firstChild);
    /* 双名子项补「自动扣库存」由既有机制下次渲染处理；此处确保可见 */
   }
   var ac=document.getElementById("stkAutoDeduct");
   if(ac)ac.style.display="";
  }}catch(e){console.error(e)}
 /* 左栏锚点：刚点中的按钮拉回点击时屏幕位置，重渲染/收起组都不窜 */
 try{railAnchorRefix()}catch(e){}
}
