document.addEventListener("keydown",function(e){
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==="Escape"){closeModal();verClose();kbHide();return}
 var typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
 var modalOpen=$("#mask")&&$("#mask").classList.contains("show");
 if(e.key==="/"&&!typing&&!(view==="tools"&&toolSel==="calc")){e.preventDefault();var s=$("#dishSearch");if(s)s.focus();return}
 if(e.ctrlKey&&e.key==="Enter"&&curTable&&!typing&&!modalOpen&&!e.repeat){var b=$('[data-act="send-order"]');if(b)b.click();return}
 if(view==="tools"&&toolSel==="calc"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  var ck={"*":"×","/":"÷","-":"−","+":"+","%":"%",".":".","Enter":"=","=":"=","Backspace":"⌫"}[e.key];
  if(/^[0-9]$/.test(e.key))ck=e.key;
  if(ck){e.preventDefault();calcPress(ck);return}}
 /* 小键盘：结账输实收算找零；点菜 +加菜 -减菜 *数量 Enter确认 /搜索 */
 var npCode=e.code||"",npDigit=/^Numpad[0-9]$/.test(npCode)?npCode.slice(6):null;
 var npKey=npDigit!==null?npDigit:{"NumpadAdd":"+","NumpadSubtract":"-","NumpadMultiply":"*","NumpadDivide":"/","NumpadDecimal":".","NumpadEnter":"Enter"}[npCode];
 if(npKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  var coRec=document.getElementById("co-received");
  if(modalOpen&&coRec){
   if(npKey==="Enter"){e.preventDefault();var cb2=document.getElementById("co-confirm-btn");if(cb2)cb2.click();return}
   if(/^[0-9.]$/.test(npKey)){
    e.preventDefault();coRec.focus();
     if(!(npKey==="."&&coRec.value.indexOf(".")>=0))
      coRec.value=((coRec.value==="0"||(typeof co!=="undefined"&&co&&!co._receivedManual))&&npKey!=="."?"":coRec.value)+npKey;
    coRec.dispatchEvent(new Event("input",{bubbles:true}));return}
   if(npKey==="+"||npKey==="-"){
    e.preventDefault();var cur=parseFloat(coRec.value)||0;
    coRec.value=Math.max(0,cur+(npKey==="+"?100:-100));
    coRec.dispatchEvent(new Event("input",{bubbles:true}));return}}
  if(!typing&&!modalOpen){
   if(npKey==="/"){e.preventDefault();var ds=$("#dishSearch");if(ds){ds.focus();ds.select()}return}
   var qtyBtns=$$('[data-act="qty"]');
   var lastPlus=qtyBtns.filter(function(b){return b.getAttribute("data-d")==="1"}).pop();
   var lastMinus=qtyBtns.filter(function(b){return b.getAttribute("data-d")==="-1"}).pop();
   if(/^[0-9]$/.test(npKey)){window._npBuf=((window._npBuf||"")+npKey).slice(-3);
    toast("数量 "+window._npBuf+"，按 * 设为最后一道菜数量，Enter 送单");return}
   if(npKey==="+"&&lastPlus){e.preventDefault();window._npBuf="";lastPlus.click();return}
   if(npKey==="-"&&lastMinus){e.preventDefault();window._npBuf="";lastMinus.click();return}
   if(npKey==="*"&&lastPlus){e.preventDefault();
    var want=parseInt(window._npBuf||"0",10);window._npBuf="";
    if(want>0){var curQ=parseInt(lastPlus.parentElement.querySelector("b").textContent,10)||1;
     var diff=want-curQ,btn=diff>0?lastPlus:lastMinus;
     for(var qi=0;qi<Math.abs(diff)&&qi<99;qi++)btn.click();
     toast("最后一道菜数量已设为 "+want)}return}
   if(npKey==="Enter"){var sb=$('[data-act="send-order"]');
    if(sb){e.preventDefault();window._npBuf="";sb.click();return}}}}
 /* 快捷键同行全套：F1帮助 F2桌台 F3点餐 F4结账 F5等位 F6预订 F7会员 F8交班 F9计算器 F10锁屏 */
 if(/^F([1-9]|10)$/.test(e.key)&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  e.preventDefault();if(e.repeat||modalOpen)return;
  if(storeLocked()){toast(lockedMsg());return}
  if(e.key==="F1"){
   showModal("<h2>快捷键帮助</h2><div style=\"line-height:2;font-size:15px;max-height:62vh;overflow:auto\">"
    +"<b>功能键</b><br>F1 帮助 · F2 桌台 · F3 点餐 · F4 结账 · F5 等位 · F6 预订 · F7 会员 · F8 交班 · F9 计算器 · F10 锁屏<br>"
    +"<b>营业点菜</b><br>Ctrl+O 开台 · Ctrl+Shift+T 转台 · Ctrl+Shift+M 合台 · Ctrl+S 挂单 · Ctrl+N 临时菜<br>"
    +"Ctrl+R 退菜 · Ctrl+G 赠菜 · Ctrl+U 催菜 · Ctrl+J 叫起 · Ctrl+Shift+H 缓上<br>"
    +"Ctrl+Q 改数量 · Ctrl+Shift+J 改价 · Ctrl+Shift+D 单品折扣 · Ctrl+P 打印预结单 · Ctrl+Shift+S 沽清<br>"
    +"<b>结账</b><br>1现金 2微信 3支付宝 4刷卡 5会员余额 6挂账 7免单 · Enter确认收款 · Esc关闭 · 小键盘输实收<br>"
    +"Ctrl+D 整单折扣 · Ctrl+0 抹零 · Ctrl+Shift+F 服务费 · Ctrl+Shift+I 发票 · Ctrl+Shift+V 验券 · Ctrl+K 开钱箱<br>"
    +"<b>账单会员报表</b><br>Ctrl+B 查账单 · Ctrl+Shift+P 补打 · Ctrl+Shift+R 退单 · Ctrl+Shift+X 退单 · Ctrl+Shift+Z 反结账<br>"
    +"Ctrl+Shift+C 储值 · Ctrl+Shift+A 开卡 · Ctrl+E 报表导出<br>"
    +"<b>小键盘点菜</b><br>数字输数量 · *设数量 · +加菜 · -减菜 · Enter送单 · /搜菜 · Ctrl+Enter下单到后厨</div>"
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>',true);
   return}
  if(e.key==="F2"){view="biz";curTable=null;render();return}
  if(e.key==="F3"){
   view="biz";render();
   if(!curTable)toast("先选一张桌台点餐");return}
  if(e.key==="F4"){
   var cob=$('[data-act="checkout"]')||$('[data-act="fast-checkout"]');
   if(cob)cob.click();else toast("先选桌台点菜，再按 F4 结账");return}
  if(e.key==="F8"){handoverModal();return}
  if(e.key==="F9"){view="tools";toolSel="calc";curTable=null;render();return}
  if(e.key==="F10"){
   if(typeof secEnsure==="function"&&secEnsure().pinHash)secLockScreen();
   else toast("先在安全防护里设置锁屏密码，再按 F10 锁屏");return}
  var fmap={F5:"call",F6:"reserve",F7:"members"};
  if(fmap[e.key]){
   if(bizVersion()==="dine"&&fmap[e.key]==="call"){toast("快餐版未开启");return}
   view=fmap[e.key];curTable=null;render();return}}
 /* Ctrl组合全场景 */
 if(e.ctrlKey&&!e.altKey&&!e.metaKey&&(/^[a-z0-9]$/i.test(e.key))){
  var ck=e.key.toLowerCase(),sh=e.shiftKey;
  var known=sh?/^[tmhdfvirxczaspj]$/.test(ck):/^[nrgpsoubkqje0d]$/.test(ck);
  if(known){
   e.preventDefault();if(e.repeat)return;
   if(storeLocked()){toast(lockedMsg());return}
   var inCo=modalOpen&&document.getElementById("co-received");
   var clickAct=function(act,last){var bs=$$('[data-act="'+act+'"]');
    if(!bs.length&&["return-dish","gift","item-call","item-slow","item-qty","item-price","item-disc"].indexOf(act)>=0){
     var cartNames=$$('[data-act="cart-toggle"]');
     if(cartNames.length){(last?cartNames[cartNames.length-1]:cartNames[0]).click();
      bs=$$('[data-act="'+act+'"]')}}
    if(!bs.length)return false;(last?bs[bs.length-1]:bs[0]).click();return true};
   var focusCo=function(id,msg){
    if(inCo){var el=document.getElementById(id);
     if(el){el.focus();if(el.select)el.select();return true}
     toast(msg);return true}
    if(modalOpen)return false;
    var cob2=$('[data-act="checkout"]')||$('[data-act="fast-checkout"]');
    if(cob2){cob2.click();setTimeout(function(){
      var el2=document.getElementById(id);
      if(el2){el2.focus();if(el2.select)el2.select()}else toast(msg)},120);
     return true}
    toast("先选桌台点菜开结账，再用这个快捷键");return true};
   if(!sh&&ck==="n"){if(modalOpen)return;
    if(!clickAct("temp-dish")&&!clickAct("temp-dish-fast"))
     toast("点菜界面按 Ctrl+N 加临时菜");return}
   if(!sh&&(ck==="r"||ck==="g")){if(modalOpen)return;
    if(!clickAct(ck==="r"?"return-dish":"gift",true))
     toast(ck==="r"?"订单里没有可退的菜":"订单里没有可赠的菜");return}
   if(!sh&&ck==="p"){if(modalOpen)return;
    if(!clickAct("print-bill"))toast("点菜界面按 Ctrl+P 打印预结单");return}
   if(!sh&&ck==="s"){if(modalOpen)return;
    if(!clickAct("hold-table")&&!clickAct("fast-hold"))
     toast("点菜界面按 Ctrl+S 挂单");return}
   if(!sh&&ck==="o"){if(modalOpen)return;
    view="biz";curTable=null;render();
    var free=S.tables.filter(function(x){return x.status==="free"})[0];
    if(free){var card=$('[data-act="table"][data-id="'+free.id+'"]');
     if(card)card.click();else toast("点一张空闲桌开台")}
    else toast("没有空闲桌台");return}
   if(sh&&(ck==="t"||ck==="m")){if(modalOpen)return;
    if(!clickAct("move-table"))
     toast("先进入营业桌点菜，再按 Ctrl+Shift+"+(ck==="t"?"T 转台":"M 合台（选营业桌并台）"));
    return}
   if(!sh&&ck==="u"){if(modalOpen)return;
    if(!clickAct("urge"))toast("点菜界面按 Ctrl+U 催菜");return}
   if(!sh&&ck==="j"){if(modalOpen)return;
    if(!clickAct("item-call",true))toast("订单里没有可叫起的菜");return}
   if(sh&&ck==="h"){if(modalOpen)return;
    if(!clickAct("item-slow",true))toast("订单里没有可缓上的菜");return}
   if(!sh&&ck==="q"){if(modalOpen)return;
    if(!clickAct("item-qty",true))toast("订单里没有菜可改数量");return}
   if(sh&&ck==="j"){if(modalOpen)return;
    if(!clickAct("item-price",true))toast("订单里没有菜可改价");return}
   if(sh&&ck==="d"){if(modalOpen)return;
    if(!clickAct("item-disc",true))toast("订单里没有菜可单品折扣");return}
   if(!sh&&ck==="d"){focusCo("co-disc","结账界面填折扣（%）");return}
   if(!sh&&ck==="0"){
    if(inCo){var rm=document.getElementById("co-round-mode");
     if(rm){var modes=["biz","none","floorYuan","floorJiao","roundJiao"];
      rm.value=modes[(modes.indexOf(rm.value)+1)%modes.length];
      rm.dispatchEvent(new Event("change",{bubbles:true}));
      toast("抹零方式："+rm.options[rm.selectedIndex].text)}return}
    focusCo("co-round-mode","结账界面选抹零方式");return}
   if(sh&&ck==="f"){focusCo("co-service-pct","结账界面填服务费（%）");return}
   if(sh&&ck==="i"){
    if(inCo){var iv=document.getElementById("co-invoice-on");
     if(iv){iv.checked=!iv.checked;
      iv.dispatchEvent(new Event("change",{bubbles:true}));
      if(iv.checked){var it2=document.getElementById("co-invoice-title");
       if(it2)it2.focus()}
      toast(iv.checked?"已开具发票，填抬头":"已取消发票")}
     else toast("发票未开启，在结账参数里打开");return}
    focusCo("co-invoice-title","结账界面开发票");return}
   if(sh&&ck==="v"){
    if(inCo){var cp=document.getElementById("co-coupon");
     if(cp&&cp.value.trim())clickAct("verify-coupon");
     else if(cp){cp.focus();toast("输入券码后再按 Ctrl+Shift+V 验券")}
     else toast("结账界面验券");return}
    if(modalOpen)return;
    if(!clickAct("verify-coupon2"))toast("结账界面按 Ctrl+Shift+V 验券");return}
   if(!sh&&ck==="k"){
    if(clickAct("drawer-open"))return;
    if(typeof openCashDrawer==="function"){openCashDrawer();return}
    toast("钱箱未接通，在设备设置里配置");return}
   if(!sh&&ck==="b"){if(modalOpen)return;
    view="bills";curTable=null;render();return}
   if(sh&&ck==="p"){if(modalOpen)return;
    if(clickAct("print-retry")||clickAct("bill-reprint"))return;
    view="printers";curTable=null;render();
    toast("打印记录里点补打");return}
   if(sh&&(ck==="r"||ck==="x"||ck==="z")){if(modalOpen)return;
    var act2=ck==="z"?"bill-reverse":"bill-void";
    if(clickAct(act2))return;
    view="bills";curTable=null;render();
    toast(ck==="z"?"账单里点反结账":"账单里点退单");return}
   if(sh&&ck==="c"){if(modalOpen)return;
    if(clickAct("member-recharge"))return;
    view="members";curTable=null;render();
    toast("会员列表里点储值");return}
   if(sh&&ck==="a"){if(modalOpen)return;
    var mbn=document.getElementById("mb-name");
    if(!mbn){view="members";curTable=null;render();
     mbn=document.getElementById("mb-name")}
    if(mbn){mbn.scrollIntoView({block:"center"});mbn.focus();
     toast("填姓名手机号开卡")}
    else toast("会员页开卡");return}
   if(sh&&ck==="s"){if(modalOpen)return;
    if(clickAct("batch-soldout"))return;
    view="store";curTable=null;render();
    toast("菜品设置里批量沽清/恢复");return}
   if(!sh&&ck==="e"){if(modalOpen)return;
    if(clickAct("rep-export")||clickAct("export-csv"))return;
    view="reports";curTable=null;render();
    toast("报表里点导出 CSV");return}
  }}
 /* 结账界面：主键盘1现金2微信3支付宝4刷卡5会员余额6挂账7免单，Enter确认，Esc关闭(上)，小键盘输实收 */
 if(modalOpen&&document.getElementById("co-received")){
  var ae=document.activeElement;
  var inOther=ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&ae.id!=="co-received";
  if(e.key==="Enter"&&!inOther&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();var ccb=document.getElementById("co-confirm-btn");
   if(ccb)ccb.click();return}
  var dm=/^Digit([1-7])$/.exec(e.code||"");
  if(dm&&!inOther&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   e.preventDefault();
   var payMap={"1":"现金","2":"微信","3":"支付宝","4":"刷卡","6":"挂账","7":"免单"};
   if(dm[1]==="5"){
    var ub=document.getElementById("co-use-balance");
    if(ub){ub.checked=!ub.checked;
     ub.dispatchEvent(new Event("change",{bubbles:true}));
     toast(ub.checked?"已用会员余额抵扣":"已取消会员余额抵扣")}
    return}
   var pb=$$('#co-pays [data-act="pay-method"]').filter(function(b){
     return b.getAttribute("data-p")===payMap[dm[1]]})[0];
   if(pb)pb.click();else toast(payMap[dm[1]]+"未开启，在结账参数里打开");
   return}}
});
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
