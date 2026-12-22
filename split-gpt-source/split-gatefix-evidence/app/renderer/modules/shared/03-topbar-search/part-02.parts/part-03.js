function jigDragMove(x,y){
 var d=_jig.drag;if(!d)return;
 var dx=x-d.sx,dy=y-d.sy;
 if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true;
 var items=jigItems(d.mode);
 for(var i=0;i<items.length;i++){
  var sib=items[i];if(sib===d.el)continue;
  var r=sib.getBoundingClientRect();
  if(!r.width||y<r.top-16||y>r.bottom+16)continue;
  var after=!!(d.el.compareDocumentPosition(sib)&Node.DOCUMENT_POSITION_FOLLOWING);
  if(x<r.left+r.width/2&&!after){sib.parentNode.insertBefore(d.el,sib);break}
  if(x>=r.left+r.width/2&&after){
   sib.parentNode.insertBefore(d.el,sib.nextSibling);break}}
 d.el.style.transform="";
 var cur=d.el.getBoundingClientRect();
 d.el.style.transform="translate("+(d.ox+dx-cur.left)+"px,"+(d.oy+dy-cur.top)+"px) scale(1.04)"}
function jigEndDrag(){
 var d=_jig.drag;if(!d)return;
 d.el.classList.remove("jig-dragging");d.el.style.transform="";
 _jig.drag=null;jigSync();
 if(d.moved)_jig.suppress=Date.now()+350}
function jigStartResize(mode,el,x,y,pointerId){
 var start=1;
 if(mode==="tile"){
  var sizes=["s","m","l","w"];
  var cur=(S.moduleLayout&&S.moduleLayout.sizes[jigKey(mode,el)])||"m";
  start=Math.max(0,sizes.indexOf(cur))}
 else if(mode==="top")start=(topLayoutCfg().sizes[jigKey(mode,el)])||1;
 else start=(S.cardSizes&&S.cardSizes[mode]&&S.cardSizes[mode][jigKey(mode,el)])||1;
 _jig.resize={mode:mode,el:el,id:pointerId,sx:x,sy:y,start:start}}
function jigResizeMove(x,y){
 var rz=_jig.resize;if(!rz)return;
 var key=jigKey(rz.mode,rz.el);
 if(rz.mode==="tile"){
  var sizes=["s","m","l","w"],names=["小","中","大","整行"];
  var idx=Math.max(0,Math.min(3,rz.start+Math.round((x-rz.sx)/70)));
  sizes.forEach(function(sz){rz.el.classList.remove("tile-"+sz)});
  rz.el.classList.add("tile-"+sizes[idx]);
  if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
  if(!S.moduleLayout.sizes)S.moduleLayout.sizes={};
  S.moduleLayout.sizes[key]=sizes[idx];
  jigLabel("大小："+names[idx]);return}
 var scale=Math.max(.6,Math.min(1.8,rz.start+((x-rz.sx)+(y-rz.sy))/240));
 scale=Math.round(scale*100)/100;
 rz.el.style.zoom=scale===1?"":scale;
 if(rz.mode==="top")topLayoutCfg().sizes[key]=scale;
 else{
  if(!S.cardSizes)S.cardSizes={dish:{},table:{}};
  if(!S.cardSizes[rz.mode])S.cardSizes[rz.mode]={};
  S.cardSizes[rz.mode][key]=scale}
 jigLabel("大小："+Math.round(scale*100)+"%")}
function jigEndResize(){
 if(!_jig.resize)return;
 _jig.resize=null;save();_jig.suppress=Date.now()+350;
 var names={top:"顶部菜单",tile:"主界面模块",dish:"菜品卡",table:"桌台卡"};
 jigLabel(names[_jig.mode]+" · 按住拖动换位置 · 拖右下角改大小")}
document.addEventListener("pointerdown",function(e){
 if(e.button!==undefined&&e.button!==0)return;
 if(_jig.mode){
  if(e.target.closest&&e.target.closest("#jiggleBar,#menuPinPop"))return;
  var handle=e.target.closest&&e.target.closest(".jig-resize");
  if(handle){
   var host=handle.parentNode;
   e.preventDefault();e.stopPropagation();
   jigStartResize(_jig.mode,host,e.clientX,e.clientY,e.pointerId);return}
  var hit=jigItemOf(e);
  if(hit&&hit.mode===_jig.mode){
   if(e.target.closest&&e.target.closest(".tile-tools"))return;
   e.preventDefault();
   jigEnsureHandles();
   jigStartDrag(hit.mode,hit.el,e.clientX,e.clientY,e.pointerId);return}
  _jig.suppress=Date.now()+400;
  jigExit(true);return}
 if(e.target.closest&&e.target.closest("input,textarea,select"))return;
 var cand=jigItemOf(e);if(!cand)return;
 if(cand.mode==="top"&&jigKey("top",cand.el)==="sp")return;
 _jig.lp={mode:cand.mode,el:cand.el,x:e.clientX,y:e.clientY,id:e.pointerId,
  timer:setTimeout(function(){
   var lp=_jig.lp;_jig.lp=null;if(!lp)return;
   jigEnter(lp.mode);
   jigStartDrag(lp.mode,lp.el,lp.x,lp.y,lp.id);
   _jig.lpPop=setTimeout(function(){
    if(_jig.drag&&!_jig.drag.moved&&_jig.drag.el===lp.el){
     jigEndDrag();_md.suppress=Date.now()+600;
     menuShowPin(lp.el,lp.mode,lp.x,lp.y)}},700)},800)}});
document.addEventListener("pointermove",function(e){
 if(_jig.lp&&e.pointerId===_jig.lp.id){
  if(Math.abs(e.clientX-_jig.lp.x)+Math.abs(e.clientY-_jig.lp.y)>14){
   clearTimeout(_jig.lp.timer);_jig.lp=null}
  return}
 if(_jig.resize&&e.pointerId===_jig.resize.id){
  e.preventDefault();jigResizeMove(e.clientX,e.clientY);return}
 if(_jig.drag&&e.pointerId===_jig.drag.id){
  e.preventDefault();jigDragMove(e.clientX,e.clientY)}},{passive:false});
document.addEventListener("touchmove",function(e){
 if(_jig.drag||_jig.resize)e.preventDefault()},{passive:false});
function jigPointerEnd(e){
 clearTimeout(_jig.lpPop);
 if(_jig.lp&&e.pointerId===_jig.lp.id){clearTimeout(_jig.lp.timer);_jig.lp=null}
 if(_jig.resize&&e.pointerId===_jig.resize.id)jigEndResize();
 if(_jig.drag&&e.pointerId===_jig.drag.id)jigEndDrag()}
document.addEventListener("pointerup",jigPointerEnd);
document.addEventListener("pointercancel",jigPointerEnd);
document.addEventListener("click",function(e){
 if(e.target.closest&&e.target.closest("#jiggleBar,#menuPinPop"))return;
 if(Date.now()<_jig.suppress){e.preventDefault();e.stopPropagation();return}
 if(_jig.mode){
  if(e.target.closest&&e.target.closest("#jiggleBar,.tile-tools"))return;
  var hit=jigItemOf(e);
  if(hit&&hit.mode===_jig.mode&&Date.now()<_jig.suppress){
   e.preventDefault();e.stopPropagation()}
  else if(hit&&hit.mode===_jig.mode&&_jig.mode==="top"){jigExit(true)}
  else if(hit&&hit.mode===_jig.mode){
   e.preventDefault();e.stopPropagation()}}},true);
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&_jig.mode)jigExit(true)});

/* ---------- 菜单/入口按键统一拖动排序 ----------
   所有菜单栏(.tabs/.cx-tabs/.ticket-tabs/.assist-tabs/.mem-jump/.grp-entries)
   和入口按键行(.row 里全是入口类按键)是同一个拖动池:
   菜单项与功能按键混在一起按住拖换位,长按松手弹出「置顶」。
   纯操作按键(确认/取消/删除/结账等)不拖。顺序存 S.menuOrders,
   预订菜单存 S.reserveMenuOrder(区块跟随),首页磁贴/顶部走原有长按抖动+置顶。 */
var _md={drag:null,lp:null,suppress:0,pinFor:null,sortKey:null};
var TOP_NAV_MODS=[["biz","营业"],["reserve","预订"],["call","等位"],["delivery","外卖"],
 ["members","会员"],["marketing","营销活动"],["store","店面设置"],["miniapp","小程序"],["stock","库存"],
 ["finance","财务"],["reports","报表"],["people","人员"],["group","集团管理"],
 ["smart","智能中心"],["devices","设备"],["printers","打印"],["tools","工具"],
 ["chat","通讯中心"],["system","系统设置"]];
function isFastFoodMode(){return bizModeName()==="快餐"}
function modeNavAllowed(v){var m=S.store.mode||"";var fast=["快餐","奶茶","咖啡","零售"].indexOf(m)>=0;
 if(m==="快餐"&&["biz","reserve","call","bakery"].indexOf(v)>=0)return false;
 if(fast&&["reserve","call"].indexOf(v)>=0)return false;
 if(m==="零售"&&v==="delivery")return false;
 if(["中餐","自助餐"].indexOf(m)>=0&&v==="delivery")return true;
 return true}
function topNavCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.topNav)S.theme.topNav={};
 var c=S.theme.topNav;
 if(c.show===undefined)c.show=true;
 if(!c.w)c.w=0;if(!c.h)c.h=48;if(!c.fs)c.fs=14;
 if(!c.fg)c.fg="#111111";if(!c.bg)c.bg="#ffffff";
 if(!Array.isArray(c.hidden))c.hidden=[];
 return c}
function hexLum(hex){
 var m=/^#?([0-9a-f]{6})$/i.exec(hex||"");if(!m)return 1;
 var n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 function f(v){v=v/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
 return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)}
function topNavFixContrast(c){
 var lb=hexLum(c.bg),lf=hexLum(c.fg);
 var ratio=(Math.max(lb,lf)+0.05)/(Math.min(lb,lf)+0.05);
 if(ratio>=4.5)return false;
 c.fg=lb<0.25?"#e8cf9e":(lb<0.6?"#ffffff":"#111111");
 return true}
/* split-gpt: menuPoolEls 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function menuPureOp(b){
 var a=(b.getAttribute("data-act")||"")+" "+(b.textContent||"").trim();
 return /(cancel|close|confirm|delete|remove|checkout|submit|logout|exit)/i.test(b.getAttribute("data-act")||"")
  ||/^(取消|确认|关闭|删除|确定|结账确认)$/.test((b.textContent||"").trim())}
function menuItemKey(b){
 return b.getAttribute("data-menu-id")
  ||[(b.getAttribute("data-act")||""),(b.getAttribute("data-v")||b.getAttribute("data-a")||""),
     (b.textContent||"").trim().replace(/\s+/g," ").slice(0,24)].join("|")}
/* split-gpt: menuPoolKey 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: menuPoolItems 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
