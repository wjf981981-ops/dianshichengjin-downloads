function __fsc103040(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="o"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    view="biz";curTable=null;render();
    __fsL103024.free=(S.tables.filter(function(x){return x.status==="free"})[0]);
    if(__fsL103024.free){__fsL103024.card=($('[data-act="table"][data-id="'+__fsL103024.free.id+'"]'));
     if(__fsL103024.card)__fsL103024.card.click();else toast("点一张空闲桌开台")}
    else toast("没有空闲桌台");return {__r:1,v:undefined};}
if(__fsL103024.sh&&(__fsL103024.ck==="t"||__fsL103024.ck==="m")){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("move-table"))
     toast("先进入营业桌点菜，再按 Ctrl+Shift+"+(__fsL103024.ck==="t"?"T 转台":"M 合台（选营业桌并台）"));
    return {__r:1,v:undefined};}
}
function __fsc103041(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="u"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("urge"))toast("点菜界面按 Ctrl+U 催菜");return {__r:1,v:undefined};}
if(!__fsL103024.sh&&__fsL103024.ck==="j"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-call",true))toast("订单里没有可叫起的菜");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="h"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-slow",true))toast("订单里没有可缓上的菜");return {__r:1,v:undefined};}
}
function __fsc103042(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="q"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-qty",true))toast("订单里没有菜可改数量");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="j"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-price",true))toast("订单里没有菜可改价");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="d"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-disc",true))toast("订单里没有菜可单品折扣");return {__r:1,v:undefined};}
}
function __fsc103043(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="d"){__fsL103024.focusCo("co-disc","结账界面填折扣（%）");return {__r:1,v:undefined};}
if(!__fsL103024.sh&&__fsL103024.ck==="0"){
    if(__fsL103024.inCo){__fsL103024.rm=(document.getElementById("co-round-mode"));
     if(__fsL103024.rm){__fsL103024.modes=(["biz","none","floorYuan","floorJiao","roundJiao"]);
      __fsL103024.rm.value=__fsL103024.modes[(__fsL103024.modes.indexOf(__fsL103024.rm.value)+1)%__fsL103024.modes.length];
      __fsL103024.rm.dispatchEvent(new Event("change",{bubbles:true}));
      toast("抹零方式："+__fsL103024.rm.options[__fsL103024.rm.selectedIndex].text)}return {__r:1,v:undefined};}
    __fsL103024.focusCo("co-round-mode","结账界面选抹零方式");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="f"){__fsL103024.focusCo("co-service-pct","结账界面填服务费（%）");return {__r:1,v:undefined};}
}
function __fsc103044(__fsL103024){
if(__fsL103024.sh&&__fsL103024.ck==="i"){
    if(__fsL103024.inCo){__fsL103024.iv=(document.getElementById("co-invoice-on"));
     if(__fsL103024.iv){__fsL103024.iv.checked=!__fsL103024.iv.checked;
      __fsL103024.iv.dispatchEvent(new Event("change",{bubbles:true}));
      if(__fsL103024.iv.checked){__fsL103024.it2=(document.getElementById("co-invoice-title"));
       if(__fsL103024.it2)__fsL103024.it2.focus()}
      toast(__fsL103024.iv.checked?"已开具发票，填抬头":"已取消发票")}
     else toast("发票未开启，在结账参数里打开");return {__r:1,v:undefined};}
    __fsL103024.focusCo("co-invoice-title","结账界面开发票");return {__r:1,v:undefined};}
}
function __fsc103045(__fsL103024){
if(__fsL103024.sh&&__fsL103024.ck==="v"){
    if(__fsL103024.inCo){__fsL103024.cp=(document.getElementById("co-coupon"));
     if(__fsL103024.cp&&__fsL103024.cp.value.trim())__fsL103024.clickAct("verify-coupon");
     else if(__fsL103024.cp){__fsL103024.cp.focus();toast("输入券码后再按 Ctrl+Shift+V 验券")}
     else toast("结账界面验券");return {__r:1,v:undefined};}
    if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("verify-coupon2"))toast("结账界面按 Ctrl+Shift+V 验券");return {__r:1,v:undefined};}
if(!__fsL103024.sh&&__fsL103024.ck==="k"){
    if(__fsL103024.clickAct("drawer-open"))return {__r:1,v:undefined};
    if(typeof openCashDrawer==="function"){openCashDrawer();return {__r:1,v:undefined};}
    toast("钱箱未接通，在设备设置里配置");return {__r:1,v:undefined};}
}
function __fsc103046(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="b"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    view="bills";curTable=null;render();return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="p"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(__fsL103024.clickAct("print-retry")||__fsL103024.clickAct("bill-reprint"))return {__r:1,v:undefined};
    view="printers";curTable=null;render();
    toast("打印记录里点补打");return {__r:1,v:undefined};}
}
function __fsc103047(__fsL103024){
if(__fsL103024.sh&&(__fsL103024.ck==="r"||__fsL103024.ck==="x"||__fsL103024.ck==="z")){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    __fsL103024.act2=(__fsL103024.ck==="z"?"bill-reverse":"bill-void");
    if(__fsL103024.clickAct(__fsL103024.act2))return {__r:1,v:undefined};
    view="bills";curTable=null;render();
    toast(__fsL103024.ck==="z"?"账单里点反结账":"账单里点退单");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="c"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(__fsL103024.clickAct("member-recharge"))return {__r:1,v:undefined};
    view="members";curTable=null;render();
    toast("会员列表里点储值");return {__r:1,v:undefined};}
}
function __fsc103048(__fsL103024){
if(__fsL103024.sh&&__fsL103024.ck==="a"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    __fsL103024.mbn=(document.getElementById("mb-name"));
    if(!__fsL103024.mbn){view="members";curTable=null;render();
     __fsL103024.mbn=document.getElementById("mb-name")}
    if(__fsL103024.mbn){__fsL103024.mbn.scrollIntoView({block:"center"});__fsL103024.mbn.focus();
     toast("填姓名手机号开卡")}
    else toast("会员页开卡");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="s"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(__fsL103024.clickAct("batch-soldout"))return {__r:1,v:undefined};
    view="store";curTable=null;render();
    toast("菜品设置里批量沽清/恢复");return {__r:1,v:undefined};}
}
function __fsc103049(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="e"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(__fsL103024.clickAct("rep-export")||__fsL103024.clickAct("export-csv"))return {__r:1,v:undefined};
    view="reports";curTable=null;render();
    toast("报表里点导出 CSV");return {__r:1,v:undefined};}
}
function __fsc103051(__fsL103024){
__fsL103024.ck=(__fsL103024.e.key.toLowerCase());__fsL103024.sh=(__fsL103024.e.shiftKey);
__fsL103024.known=(__fsL103024.sh?/^[tmhdfvirxczaspj]$/.test(__fsL103024.ck):/^[nrgpsoubkqje0d]$/.test(__fsL103024.ck));
}
function __fsc103065(__fsL103064){
__fsL103064.__fso103050=(__fsc103036(__fsL103064.__fsL103024));
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103037(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103038(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103039(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103040(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103041(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103042(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103043(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103044(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103045(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103046(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103047(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103048(__fsL103064.__fsL103024);
}
function __fsc103066(__fsL103064){
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103049(__fsL103064.__fsL103024);
if(__fsL103064.__fso103050&&(__fsL103064.__fso103050.__r||__fsL103064.__fso103050.__b||__fsL103064.__fso103050.__c))return {__r:1,v:(__fsL103064.__fso103050)};
}
function __fsc103068(__fsL103064){
if(__fsL103064.__fsL103024.known){var __fso103067=__fsc103065(__fsL103064);if(!__fso103067)__fso103067=__fsc103066(__fsL103064);if(__fso103067&&(__fso103067.__r||__fso103067.__b||__fso103067.__c))return __fso103067;}
}
function __fsc103052(__fsL103024){var __fsL103064={__this:this,__args:arguments};__fsL103064.__fsL103024=__fsL103024;var __hs=[__fsc103068];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103064);if(__o&&__o.__r)return __o.v}}
function __fsc103054(__fsL103024){
__fsL103024.ae=(document.activeElement);
__fsL103024.inOther=(__fsL103024.ae&&/INPUT|TEXTAREA|SELECT/.test(__fsL103024.ae.tagName)&&__fsL103024.ae.id!=="co-received");
if(__fsL103024.e.key==="Enter"&&!__fsL103024.inOther&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.metaKey){
   __fsL103024.e.preventDefault();__fsL103024.ccb=(document.getElementById("co-confirm-btn"));
   if(__fsL103024.ccb)__fsL103024.ccb.click();return {__r:1,v:undefined};}
__fsL103024.dm=(/^Digit([1-7])$/.exec(__fsL103024.e.code||""));
}
function __fsc103055(__fsL103024){
if(__fsL103024.dm&&!__fsL103024.inOther&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.altKey&&!__fsL103024.e.metaKey){
   __fsL103024.e.preventDefault();
   __fsL103024.payMap=({"1":"现金","2":"微信","3":"支付宝","4":"刷卡","6":"挂账","7":"免单"});
   if(__fsL103024.dm[1]==="5"){
    __fsL103024.ub=(document.getElementById("co-use-balance"));
    if(__fsL103024.ub){__fsL103024.ub.checked=!__fsL103024.ub.checked;
     __fsL103024.ub.dispatchEvent(new Event("change",{bubbles:true}));
     toast(__fsL103024.ub.checked?"已用会员余额抵扣":"已取消会员余额抵扣")}
    return {__r:1,v:undefined};}
   __fsL103024.pb=($$('#co-pays [data-act="pay-method"]').filter(function(b){
     return b.getAttribute("data-p")===__fsL103024.payMap[__fsL103024.dm[1]]})[0]);
   if(__fsL103024.pb)__fsL103024.pb.click();else toast(__fsL103024.payMap[__fsL103024.dm[1]]+"未开启，在结账参数里打开");
   return {__r:1,v:undefined};}
}
function __fsc103057(__fsL103024){
if(__fsL103024.e.isComposing||__fsL103024.e.keyCode===229)return {__r:1,v:undefined};
if(__fsL103024.e.key==="Escape"){closeModal();verClose();kbHide();return {__r:1,v:undefined};}
__fsL103024.typing=(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
__fsL103024.modalOpen=($("#mask")&&$("#mask").classList.contains("show"));
if(__fsL103024.e.key==="/"&&!__fsL103024.typing&&!(view==="tools"&&toolSel==="calc")){__fsL103024.e.preventDefault();__fsL103024.s=($("#dishSearch"));if(__fsL103024.s)__fsL103024.s.focus();return {__r:1,v:undefined};}
}
function __fsc103058(__fsL103024){
if(__fsL103024.e.ctrlKey&&__fsL103024.e.key==="Enter"&&curTable&&!__fsL103024.typing&&!__fsL103024.modalOpen&&!__fsL103024.e.repeat){__fsL103024.b=($('[data-act="send-order"]'));if(__fsL103024.b)__fsL103024.b.click();return {__r:1,v:undefined};}
}
function __fsc103059(__fsL103024){
if(view==="tools"&&toolSel==="calc"&&!__fsL103024.typing&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.metaKey&&!__fsL103024.e.altKey){
  __fsL103024.ck=({"*":"×","/":"÷","-":"−","+":"+","%":"%",".":".","Enter":"=","=":"=","Backspace":"⌫"}[__fsL103024.e.key]);
  if(/^[0-9]$/.test(__fsL103024.e.key))__fsL103024.ck=__fsL103024.e.key;
  if(__fsL103024.ck){__fsL103024.e.preventDefault();calcPress(__fsL103024.ck);return {__r:1,v:undefined};}}
__fsL103024.npCode=(__fsL103024.e.code||"");__fsL103024.npDigit=(/^Numpad[0-9]$/.test(__fsL103024.npCode)?__fsL103024.npCode.slice(6):null);
__fsL103024.npKey=(__fsL103024.npDigit!==null?__fsL103024.npDigit:{"NumpadAdd":"+","NumpadSubtract":"-","NumpadMultiply":"*","NumpadDivide":"/","NumpadDecimal":".","NumpadEnter":"Enter"}[__fsL103024.npCode]);
}
function __fsc103060(__fsL103024){
if(__fsL103024.npKey&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.altKey&&!__fsL103024.e.metaKey){var __fso103032=__fsc103030(__fsL103024);if(!__fso103032)__fso103032=__fsc103031(__fsL103024);if(__fso103032&&(__fso103032.__r||__fso103032.__b||__fso103032.__c))return __fso103032;}
}
function __fsc103061(__fsL103024){
if(/^F([1-9]|10)$/.test(__fsL103024.e.key)&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.altKey&&!__fsL103024.e.metaKey){var __fso103035=__fsc103033(__fsL103024);if(!__fso103035)__fso103035=__fsc103034(__fsL103024);if(__fso103035&&(__fso103035.__r||__fso103035.__b||__fso103035.__c))return __fso103035;}
}
function __fsc103062(__fsL103024){
if(__fsL103024.e.ctrlKey&&!__fsL103024.e.altKey&&!__fsL103024.e.metaKey&&(/^[a-z0-9]$/i.test(__fsL103024.e.key))){var __fso103053=__fsc103051(__fsL103024);if(!__fso103053)__fso103053=__fsc103052(__fsL103024);if(__fso103053&&(__fso103053.__r||__fso103053.__b||__fso103053.__c))return __fso103053;}
}
function __fsc103063(__fsL103024){
if(__fsL103024.modalOpen&&document.getElementById("co-received")){var __fso103056=__fsc103054(__fsL103024);if(!__fso103056)__fso103056=__fsc103055(__fsL103024);if(__fso103056&&(__fso103056.__r||__fso103056.__b||__fso103056.__c))return __fso103056;}
}
document.addEventListener("keydown",function (e){var __fsL103024={__this:this,__args:arguments};__fsL103024.e=e;var __hs=[__fsc103057,__fsc103058,__fsc103059,__fsc103060,__fsc103061,__fsc103062,__fsc103063];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103024);if(__o&&__o.__r)return __o.v}});
/* 帧率检测：跑不动自动降特效，保最低配置不卡顿 */
setTimeout(function(){
 if(document.hidden||!window.requestAnimationFrame)return;
 var frames=0,start=performance.now();
 function probeFps(now){
  frames++;
  if(now-start<1200){requestAnimationFrame(probeFps);return}
  if(frames<30&&S.theme.perfMode!=="full"){
   window._fpsLow=true;applyTheme();
   log("流畅模式","检测到帧率低，已自动关动态毛玻璃降特效");save()}}
 requestAnimationFrame(probeFps)},1800);
window.addEventListener("hashchange",function(){
 if(location.hash==="#join"){view="join";render()}
 else if(location.hash==="#apply"&&view!=="apply"){view="apply";applyDoneId="";render()}});
/* 磁贴拖动移动组合排列：模块磁贴 + 快捷按键磁贴 */
var _dragTile=null,_dragBtn=false;
function dragCard(e){return e.target.closest&&e.target.closest("[data-tile],[data-btile],[data-decor-comp]")}
document.addEventListener("dragstart",function(e){
 if(storeLocked()){e.preventDefault();return}
 var card=dragCard(e);
 if(!card)return;
 _dragBtn=card.hasAttribute("data-btile");
 _dragTile=card.hasAttribute("data-decor-comp")
  ?"decor:"+card.getAttribute("data-decor-comp")
  :_dragBtn?card.getAttribute("data-btile"):card.getAttribute("data-tile");
 card.classList.add("dragging");
 try{e.dataTransfer.effectAllowed="move";
  e.dataTransfer.setData("text/plain",_dragTile)}catch(err){}});
document.addEventListener("dragover",function(e){
 if(!_dragTile)return;
 var card=dragCard(e);
 if(!card)return;
 if(String(_dragTile).indexOf("decor:")===0){
  if(!card.hasAttribute("data-decor-comp"))return}
 else if(card.hasAttribute("data-btile")!==_dragBtn
  ||card.hasAttribute("data-decor-comp"))return;
 e.preventDefault();
  $$("[data-tile],[data-btile],[data-decor-comp]").forEach(function(c){
  var k=c.hasAttribute("data-decor-comp")?"decor:"+c.getAttribute("data-decor-comp")
   :c.hasAttribute("data-btile")?c.getAttribute("data-btile"):c.getAttribute("data-tile");
  c.classList.toggle("drag-over",c===card&&k!==_dragTile)});
 if(String(_dragTile).indexOf("decor:")===0&&view==="miniapp"){
  var _ord=decorCurComps(ensureMiniDecor()).slice();
  var _from=_ord.findIndex(function(c){return c.id===String(_dragTile).slice(6)});
  var _to=_ord.findIndex(function(c){return c.id===card.getAttribute("data-decor-comp")});
  if(_from>=0&&_to>=0&&_from!==_to){
   var _mv2=_ord.splice(_from,1)[0];_ord.splice(_to,0,_mv2);
   window._miniLiveComps=_ord;miniPhoneRefresh()}}});
document.addEventListener("drop",function(e){
 if(!_dragTile)return;
 var card=dragCard(e);
 if(!card)return;
 if(String(_dragTile).indexOf("decor:")===0){
  if(!card.hasAttribute("data-decor-comp"))return;
  e.preventDefault();
  readMiniDecor();
  var dord=decorCurComps(ensureMiniDecor());
  var dfrom=dord.findIndex(function(c){return c.id===String(_dragTile).slice(6)});
  var dto=dord.findIndex(function(c){return c.id===card.getAttribute("data-decor-comp")});
  if(dfrom>=0&&dto>=0&&dfrom!==dto){
   var _mv3=dord.splice(dfrom,1)[0];dord.splice(dto,0,_mv3);save();
   scheduleMiniAutoPublish()}
  window._miniLiveComps=null;_dragTile=null;render();return}
 if(card.hasAttribute("data-btile")!==_dragBtn
  ||card.hasAttribute("data-decor-comp"))return;
 e.preventDefault();
 var target=_dragBtn?card.getAttribute("data-btile"):card.getAttribute("data-tile");
 var layout=_dragBtn?S.buttonLayout:S.moduleLayout;
 if(target!==_dragTile&&layout){
  var ord=layout.order;
  var from=ord.indexOf(_dragTile),to=ord.indexOf(target);
  if(from>=0&&to>=0){ord.splice(from,1);ord.splice(to,0,_dragTile);save()}}
 _dragTile=null;render()});
document.addEventListener("dragend",function(){
 _dragTile=null;window._miniLiveComps=null;
 if(view==="miniapp")miniPhoneRefresh();
 $$("[data-tile],[data-btile],[data-decor-comp]").forEach(function(c){
  c.classList.remove("dragging","drag-over")})});
/* 自动日结定时检查 + 桌台计时动态刷新（动态关了不刷，省电） */
ensureDayClose();
setInterval(checkAutoDayClose,30000);
setInterval(checkBackupMailSchedule,60000);
setTimeout(checkBackupMailSchedule,5000);
setInterval(checkCleanupSchedule,3600000);
setTimeout(checkCleanupSchedule,6000);
setTimeout(checkAutoDayClose,1500);
setInterval(function(){
 if(S.theme.dynFx===false||document.hidden)return;
 if(view!=="biz"||curTable)return;
 $$(".tbl-time[data-opened]").forEach(function(el){
  el.textContent="已用 "+elapsedText(el.getAttribute("data-opened"))})},30000);
/* 预订到提醒时段（提前 2 小时）自动刷新桌台：空闲桌亮起预订提醒，不用手动刷新；
   已开台的桌不带预订灵动岛，来人了就取消 */
var _reserveDueSig=null;
setInterval(function(){
 if(document.hidden)return;
 var sig=resOfDay(localToday()).filter(reserveDue)
  .map(function(r){return r.id}).join(",");
 if(_reserveDueSig===null){_reserveDueSig=sig;return}
 if(sig===_reserveDueSig)return;
 if($("#mask").classList.contains("show"))return;
 _reserveDueSig=sig;
 if(view==="biz"&&!curTable)render()},30000);
/* ================= 通讯中心：连锁店群聊私聊 / 头衔资料 / 分组建群 / 管理员 /
   集团消息 / 任务 / 已读未读 / @人 / 公告置顶 / 文件 / 考勤 / 审批 / 排班 /
   紧急呼叫 / 语音视频通话 ================= */
var cxTab="chat",cxConv="",cxQ="",cxMemMedia={},cxCall=null,cxRec=null;
var CX_COLORS=["#a97c3f","#8a5a2b","#5b7553","#3f5f7a","#7a4a63","#9a4a2f","#4a6b6b","#6b5b95"];
function cxStores(){return (S.storeAccounts||[]).map(function(x){return x.storeName})}
function cxSeedPeople(){
 var gname=(S.groups&&S.groups[0]&&S.groups[0].name)||"餐饮集团";
 var people=[{id:"me",name:"罗夏",nick:"罗夏",store:gname+"总部",dept:"集团总部",title:"集团总经理",
   phone:"",sign:"集团大小事，群里说。",avatar:"",color:"#141519",online:true,admin:true}];
 var roles=[["店长","门店管理"],["前厅主管","前厅"],["后厨主管","后厨"],["收银员","前厅"],["服务员","前厅"],["厨师","后厨"]];
 var names=[["李建国","王小梅","张大厨","刘芳","陈强","赵磊"],["周敏","吴刚","郑师傅","孙丽","钱进","冯雪"],["何勇","褚兰","卫东","蒋欣","沈括","韩梅"]];
 var signs=["把服务做到客人心里","出品稳定是底线","有事直接@我","今日事今日毕","微笑服务每一天","后厨卫生第一"];
 cxStores().forEach(function(st,si){
  roles.forEach(function(r,ri){
   people.push({id:"p"+si+"_"+ri,name:(names[si]&&names[si][ri])||("员工"+(si+1)+"-"+(ri+1)),
    nick:"",store:st,dept:r[1],title:r[0],phone:"13"+(si+8)+"0000"+(1000+si*100+ri*7),
    sign:signs[ri],avatar:"",color:CX_COLORS[(si*3+ri)%CX_COLORS.length],
    online:ri<4,admin:ri===0})})});
 people.push({id:"hq1",name:"王总",nick:"王总",store:gname+"总部",dept:"集团总部",title:"运营总监",
  phone:"13800002222",sign:"盯数据，抓执行。",avatar:"",color:"#8a5a2b",online:true,admin:true});
 people.push({id:"hq2",name:"林财务",nick:"小林",store:gname+"总部",dept:"财务部",title:"财务主管",
  phone:"13900005555",sign:"对账找我，月底别拖。",avatar:"",color:"#3f5f7a",online:true,admin:false});
 people.push({id:"hq3",name:"高采购",nick:"老高",store:gname+"总部",dept:"供应链部",title:"采购经理",
  phone:"13700006666",sign:"中央厨房配送我负责。",avatar:"",color:"#5b7553",online:false,admin:false});
 return people}
