/* 点食成金补丁层 patch-20-dscj-checkout-dish-dialog-js.js（原 index.html 80238 行，须在主脚本后按序加载） */
function __fsc102383(__fsL102381){
if(!__fsL102381.__up.perm("op_giftDish","赠菜"))return {__r:1,v:undefined};
__fsL102381.s=(__fsL102381.__up.needSel());
if(!__fsL102381.s.length)return {__r:1,v:undefined};
__fsL102381.tg=(__fsL102381.s.filter(function(i){return __fsL102381.on?!isGiftItem(i):isGiftItem(i)}));
if(!__fsL102381.tg.length){toast(__fsL102381.on?"勾选的已经是赠菜":"勾选的不是赠菜，不用取消");return {__r:1,v:undefined};}
__fsL102381.t=(__fsL102381.__up.tbl());
__fsL102381.tg.forEach(function(i){
   if(__fsL102381.on){i.prevStatus=i.status;i.status="gift";i.gift=true}
   else{i.status=i.prevStatus||"new";delete i.prevStatus;delete i.gift}
   if(typeof log==="function")log(__fsL102381.on?"赠菜":"取消赠菜",i.name);
   if(__fsL102381.on&&typeof opLog==="function")opLog((__fsL102381.t&&__fsL102381.t.waiter)||"收银台（老板）",__fsL102381.t&&__fsL102381.t.waiter?"服务员":"老板",
    "赠菜",__fsL102381.t?__fsL102381.t.name:co.label,i.price*i.qty,"赠"+i.name+" x"+i.qty)});
}
function __fsc102384(__fsL102381){
if(__fsL102381.on&&__fsL102381.t){__fsL102381.gtc=(ensureTicketCfg("gift"));
   if(__fsL102381.gtc.enabled&&__fsL102381.gtc.autoPrint)printStationTickets(__fsL102381.t,__fsL102381.tg,"gift","赠菜单")}
__fsL102381.__up.refreshCheckout();
__fsL102381.__up.refreshDialog();
toast((__fsL102381.on?"已赠送 ":"已取消赠送 ")+__fsL102381.tg.length+" 道"
   +(__fsL102381.s.length>__fsL102381.tg.length?"；跳过 "+(__fsL102381.s.length-__fsL102381.tg.length)+" 道":""))
}
function __fsd102382(Lup,__this,__args,on){var __fsL102381={__up:Lup,__this:__this,__args:__args};__fsL102381.on=on;var __hs=[__fsc102383,__fsc102384];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102381);if(__o&&__o.__r)return __o.v}}
function __fsc102386(__fsL102381){
__fsL102381.s=(__fsL102381.all?__fsL102381.__up.dishItems().filter(function(i){return i.status!=="returned"&&!isGiftItem(i)})
   :__fsL102381.__up.selItems().filter(function(i){return !isGiftItem(i)}));
if(!__fsL102381.s.length){toast("没有可退的菜");return {__r:1,v:undefined};}
__fsL102381.sent=(__fsL102381.s.filter(function(i){return i.status!=="new"}));
__fsL102381.reason=("");
if(__fsL102381.sent.length){__fsL102381.reason=String((document.getElementById("cod-ret-reason")||{}).value||"").trim();
   if(!__fsL102381.reason){toast("必须输入退菜原因");
    __fsL102381.ri=(document.getElementById("cod-ret-reason"));if(__fsL102381.ri)__fsL102381.ri.focus();return {__r:1,v:undefined};}}
__fsL102381.amt=(Math.round(__fsL102381.s.reduce(function(a,i){return a+i.price*i.qty},0)*100)/100);
__fsL102381.copies=(__fsL102381.sent.map(function(i){return Object.assign({},i,{status:"returned",returnReason:__fsL102381.reason,returnedQty:i.qty||0})}));
__fsL102381.t=(__fsL102381.__up.tbl());
__fsL102381.s.forEach(function(i){
   if(i.status==="new"){var ix=co.order.indexOf(i);if(ix>=0)co.order.splice(ix,1)}
   else{i.status="returned";i.returnReason=__fsL102381.reason;
    i.returnedQty=Math.round(((i.returnedQty||0)+(i.qty||0))*1000)/1000}
   delete __fsL102381.__up.checked[i.key]});
}
function __fsc102387(__fsL102381){
if(typeof log==="function")log(__fsL102381.all?"整单退菜":"退菜",
   ((__fsL102381.t&&tableLabel(__fsL102381.t))||co.label)+" "+__fsL102381.s.map(function(i){return i.name+"x"+i.qty}).join("、")
   +" "+money(__fsL102381.amt)+(__fsL102381.reason?"（"+__fsL102381.reason+"）":""));
if(typeof opLog==="function")opLog((__fsL102381.t&&__fsL102381.t.waiter)||"收银台（老板）",__fsL102381.t&&__fsL102381.t.waiter?"服务员":"老板",
   "退菜",__fsL102381.t?__fsL102381.t.name:co.label,__fsL102381.amt,(__fsL102381.all?"整单退菜 ":"退")+__fsL102381.s.map(function(i){return i.name+" x"+i.qty}).join("、")
   +(__fsL102381.reason?"（"+__fsL102381.reason+"）":""));
__fsL102381.msg=((__fsL102381.sent.length?"已退菜 ":"已删除 ")+__fsL102381.s.length+" 道 "+money(__fsL102381.amt));
}
function __fsc102388(__fsL102381){
if(__fsL102381.copies.length&&__fsL102381.t){__fsL102381.rtc=(ensureTicketCfg("return"));
   if(__fsL102381.rtc.enabled&&__fsL102381.rtc.autoPrint){
    __fsL102381.rj=(printStationTickets(__fsL102381.t,__fsL102381.copies,"return","退菜单",__fsL102381.reason?"退菜原因："+__fsL102381.reason:""));
    __fsL102381.msg=__fsL102381.rj&&__fsL102381.rj.printerName&&__fsL102381.rj.printerName!=="无打印机"
     ?"已退菜，退菜单已送打印机（"+__fsL102381.rj.printerName+"）":"已退菜，退菜单没找到本区域打印机，已进补打队列"}
   else __fsL102381.msg="已退菜，退菜单自动打印已关闭，未出票"}
__fsL102381.__up.refreshCheckout();
if(__fsL102381.__up.emptyCheck())return {__r:1,v:undefined};
__fsL102381.__up.refreshDialog();
toast(__fsL102381.msg)
}
function __fsd102385(Lup,__this,__args,all){var __fsL102381={__up:Lup,__this:__this,__args:__args};__fsL102381.all=all;var __hs=[__fsc102386,__fsc102387,__fsc102388];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102381);if(__o&&__o.__r)return __o.v}}
function __fsc102390(__fsL102381){
__fsL102381.tg=(__fsL102381.__up.selItems().filter(function(i){return !isGiftItem(i)}));
if(!__fsL102381.tg.length){toast("先勾选要打折的菜品");return {__r:1,v:undefined};}
__fsL102381.t=(__fsL102381.__up.tbl());
if(__fsL102381.clear){__fsL102381.tg.forEach(function(i){if(i.itemDisc&&i.origPrice)i.price=i.origPrice;
    delete i.itemDisc;delete i.discReason});
   if(typeof log==="function")log("取消折扣",((__fsL102381.t&&tableLabel(__fsL102381.t))||co.label)+" "+__fsL102381.tg.length+"道");
   __fsL102381.__up.refreshCheckout();__fsL102381.__up.refreshDialog();toast("已取消折扣，恢复原价");return {__r:1,v:undefined};}
__fsL102381.vv=(parseFloat((document.getElementById("cod-disc-v")||{}).value));
if(isNaN(__fsL102381.vv)||__fsL102381.vv<=0||__fsL102381.vv>10){toast("输入几折，如 8 就是 8 折");
   __fsL102381.vi=(document.getElementById("cod-disc-v"));if(__fsL102381.vi)__fsL102381.vi.focus();return {__r:1,v:undefined};}
}
function __fsc102391(__fsL102381){
__fsL102381.reason=(String((document.getElementById("cod-disc-reason")||{}).value||"").trim());
if(!__fsL102381.reason){toast("必须输入折扣理由");
   __fsL102381.ri=(document.getElementById("cod-disc-reason"));if(__fsL102381.ri)__fsL102381.ri.focus();return {__r:1,v:undefined};}
__fsL102381.amt=(0);
__fsL102381.tg.forEach(function(i){var orig=i.origPrice||i.price;
   __fsL102381.amt+=Math.round(orig*i.qty*(1-__fsL102381.vv/10)*100)/100});
if(typeof discRoundCheck==="function"){
   __fsL102381.msg=(discRoundCheck(__fsL102381.vv*10,Math.round(__fsL102381.amt*100)/100,0,0));
   if(__fsL102381.msg){toast(__fsL102381.msg);return {__r:1,v:undefined};}}
__fsL102381.tg.forEach(function(i){if(!i.origPrice)i.origPrice=i.price;
   if(__fsL102381.vv>=10){i.price=i.origPrice;delete i.itemDisc}
   else{i.itemDisc=__fsL102381.vv;i.discReason=__fsL102381.reason;i.price=Math.round(i.origPrice*__fsL102381.vv/10*100)/100}});
try{if(!S.settings)S.settings={};
   __fsL102381.rs=(Array.isArray(S.settings.discReasons)?S.settings.discReasons:[]);
   S.settings.discReasons=[__fsL102381.reason].concat(__fsL102381.rs.filter(function(r){return r!==__fsL102381.reason})).slice(0,20)}catch(e){}
}
function __fsc102392(__fsL102381){
if(typeof opLog==="function")opLog((__fsL102381.t&&__fsL102381.t.waiter)||"收银台（老板）",__fsL102381.t&&__fsL102381.t.waiter?"服务员":"老板",
   "打折",__fsL102381.t?__fsL102381.t.name:co.label,Math.round(__fsL102381.amt*100)/100,__fsL102381.tg.length+"道 "+__fsL102381.vv+"折 理由："+__fsL102381.reason);
if(typeof log==="function")log("折扣",((__fsL102381.t&&tableLabel(__fsL102381.t))||co.label)+" "+__fsL102381.tg.length+"道 "+__fsL102381.vv+"折 理由："+__fsL102381.reason);
__fsL102381.__up.refreshCheckout();
__fsL102381.__up.refreshDialog();
toast(__fsL102381.tg.length+" 道已打 "+__fsL102381.vv+" 折")
}
function __fsd102389(Lup,__this,__args,clear){var __fsL102381={__up:Lup,__this:__this,__args:__args};__fsL102381.clear=clear;var __hs=[__fsc102390,__fsc102391,__fsc102392];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102381);if(__o&&__o.__r)return __o.v}}
function __fsc102393(__fsL102381){
__fsL102381.items=function items(){return (typeof co!=="undefined"&&co&&co.order)?co.order:[]};
__fsL102381.dishItems=function dishItems(){return __fsL102381.items().filter(function(i){return !(typeof cartFeeLine==="function"&&cartFeeLine(i))})};
__fsL102381.selItems=function selItems(){return __fsL102381.dishItems().filter(function(i){return __fsL102381.checked[i.key]&&i.status!=="returned"})};
__fsL102381.tbl=function tbl(){return (typeof co!=="undefined"&&co&&co.tableId&&typeof tableById==="function")?tableById(co.tableId):null};
__fsL102381.perm=function perm(op,name){if(typeof permCan==="function"&&!permCan(op)){toast("当前职务「"+currentRoleName()+"」没有"+name+"权限");return false}return true};
__fsL102381.rowHtml=function rowHtml(i){var ret=i.status==="returned";
  return '<div class="row co-item-row" data-k="'+esc(i.key)+'" title="点击操作这道菜"'+(ret?' style="opacity:.55"':"")
  +'><span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
  +(ret?' <span class="muted">已退</span>':(isGiftItem(i)?' <span class="muted">赠菜</span>':""))
  +(i.pack?' <span style="color:#1b7a43;font-weight:800">打包</span>':"")
  +(i.itemDisc?' <span class="muted">'+i.itemDisc+'折</span>':"")
  +'</span><span class="money">'+money(i.price*i.qty)+'</span></div>'};
}
function __fsc102394(__fsL102381){
__fsL102381.refreshCheckout=function refreshCheckout(){
  var box=document.getElementById("co-items-list");if(box)box.innerHTML=__fsL102381.items().map(__fsL102381.rowHtml).join("");
  if(typeof co!=="undefined"&&co){
   co.splitKeys=(co.splitKeys||[]).filter(function(k){return __fsL102381.items().some(function(i){return i.key===k&&i.status!=="returned"})});
   var sl=document.getElementById("co-split-list");
   if(sl){sl.innerHTML=__fsL102381.items().filter(function(i){return i.status!=="returned"}).map(function(i){
     return '<label class="row" style="padding:6px 0"><input type="checkbox" class="co-split-item" value="'+esc(i.key)+'"'
      +((co.splitKeys||[]).indexOf(i.key)>=0?" checked":"")+' style="width:22px;height:22px">'
      +'<span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+"</span>":"")
      +'</span><span class="money">'+money(i.price*i.qty)+"</span></label>"}).join("");
    sl.querySelectorAll(".co-split-item").forEach(function(el){el.addEventListener("change",function(){
     co.splitKeys=[].slice.call(sl.querySelectorAll(".co-split-item")).filter(function(x){return x.checked})
      .map(function(x){return x.value});coRecalc()})})}
   if(typeof coOrderFingerprint==="function")co.orderPrint=coOrderFingerprint(co.order);
   co.knownKeys={};co.order.forEach(function(i){co.knownKeys[i.key]=1})}
  save();if(typeof coRecalc==="function")coRecalc()};
__fsL102381.emptyCheck=function emptyCheck(){
  var left=__fsL102381.dishItems().filter(function(i){return i.status!=="returned"});
  if(left.length)return false;
  __fsL102381.closeDialog();if(typeof closeModal==="function")closeModal();
  if(typeof render==="function")render();
  toast("本桌菜品已全部退掉，结账已关闭");return true};
}
function __fsc102395(__fsL102381){
__fsL102381.listHtml=function listHtml(){
  return __fsL102381.dishItems().map(function(i){var ret=i.status==="returned";
   return '<label class="cod-row"'+(ret?' style="opacity:.5"':"")+'>'
    +'<input type="checkbox" class="cod-pick" data-k="'+esc(i.key)+'"'
    +(__fsL102381.checked[i.key]&&!ret?" checked":"")+(ret?" disabled":"")+'>'
    +'<b class="grow">'+esc(i.name)+'</b><span class="muted">x'+i.qty+" · "+cartStateText(i)
    +(i.pack?" · 打包":"")+(i.itemDisc?" · "+i.itemDisc+"折":"")+'</span>'
    +'<span class="money">'+money(i.price*i.qty)+'</span></label>'}).join("")};
__fsL102381.syncHead=function syncHead(){
  var picks=[].slice.call(document.querySelectorAll("#co-dish-mask .cod-pick:not(:disabled)"));
  var on=picks.filter(function(b){return b.checked}).length;
  var all=document.getElementById("cod-all"),cnt=document.getElementById("cod-count");
  if(all){all.checked=picks.length>0&&on===picks.length;all.indeterminate=on>0&&on<picks.length}
  if(cnt)cnt.textContent="已选 "+on+" 道"+(on?"（"+cartMixText(__fsL102381.selItems())+"）":"")};
__fsL102381.refreshDialog=function refreshDialog(){
  var l=document.getElementById("cod-list");if(l)l.innerHTML=__fsL102381.listHtml();
  var sub=document.getElementById("cod-sub");if(sub){sub.innerHTML="";sub.style.display="none"}
  __fsL102381.syncHead()};
__fsL102381.closeDialog=function closeDialog(){var m=document.getElementById("co-dish-mask");if(m)m.remove();__fsL102381.checked={}};
__fsL102381.openDialog=function openDialog(key){
  __fsL102381.closeDialog();__fsL102381.checked={};if(key)__fsL102381.checked[key]=1;
  var m=document.createElement("div");m.id="co-dish-mask";
  m.innerHTML='<div class="cod-panel"><h2 style="margin:0 0 6px">菜品操作 · '+esc((typeof co!=="undefined"&&co&&co.label)||"")+'</h2>'
   +'<label class="cod-row" style="border-bottom:2px solid #c9a86a;font-weight:900">'
   +'<input type="checkbox" id="cod-all"><span class="grow">全部</span>'
   +'<span class="muted" id="cod-count"></span></label>'
   +'<div class="cod-list" id="cod-list">'+__fsL102381.listHtml()+'</div>'
   +'<div class="cod-ops">'
   +'<button class="btn red" data-cod="return">退菜</button>'
   +'<button class="btn" data-cod="pack">打包</button>'
   +'<button class="btn" data-cod="gift">赠送</button>'
   +'<button class="btn" data-cod="ungift">取消赠送</button>'
   +'<button class="btn" data-cod="disc">打折</button>'
   +'<button class="btn red" data-cod="return-all">整单退菜</button>'
   +'</div><div class="cod-sub" id="cod-sub" style="display:none"></div>'
   +'<div class="foot" style="margin-top:14px"><button class="btn big" data-cod="close">关闭</button></div></div>';
  document.body.appendChild(m);__fsL102381.syncHead()};
}
function __fsc102396(__fsL102381){
__fsL102381.subHtml=function subHtml(html){var sub=document.getElementById("cod-sub");
  if(sub){sub.innerHTML=html;sub.style.display=""}return sub};
__fsL102381.needSel=function needSel(){var s=__fsL102381.selItems();if(!s.length)toast("先勾选菜品");return s};
__fsL102381.doPack=function doPack(){
  var s=__fsL102381.needSel();if(!s.length)return;
  var on=!s.every(function(i){return i.pack});
  s.forEach(function(i){if(on)i.pack=true;else delete i.pack});
  if(typeof log==="function")log(on?"打包":"取消打包",((__fsL102381.tbl()&&tableLabel(__fsL102381.tbl()))||co.label)+" "+s.length+"道");
  __fsL102381.refreshCheckout();__fsL102381.refreshDialog();
  toast((on?"已打包 ":"已取消打包 ")+s.length+" 道（"+cartMixText(s)+"）")};
__fsL102381.doGift=function doGift(on){return __fsd102382(__fsL102381,this,arguments,on)};
}
function __fsc102397(__fsL102381){
__fsL102381.returnPanel=function returnPanel(all){
  if(!__fsL102381.perm("op_returnDish","退菜"))return;
  var s=all?__fsL102381.dishItems().filter(function(i){return i.status!=="returned"&&!isGiftItem(i)}):__fsL102381.needSel();
  if(!s.length){toast(all?"本桌没有可退的菜":"先勾选菜品");return}
  var giftN=all?__fsL102381.dishItems().filter(function(i){return i.status!=="returned"&&isGiftItem(i)}).length
   :s.filter(function(i){return isGiftItem(i)}).length;
  var tg=s.filter(function(i){return !isGiftItem(i)});
  if(!tg.length){toast("赠菜不能退菜，先取消赠送");return}
  var sent=tg.filter(function(i){return i.status!=="new"});
  var amt=Math.round(tg.reduce(function(a,i){return a+i.price*i.qty},0)*100)/100;
  __fsL102381.subHtml('<p class="muted" style="margin:0 0 8px">'+(all?"整单退菜":"退菜")+"："+tg.length+" 道 "
   +money(amt)+"（"+cartMixText(tg)+"）"
   +(giftN?"；赠菜 "+giftN+" 道不在退菜里":"")
   +(sent.length?"。已下单退菜打退菜单，原因必填":"。待下单还没送厨，删了不打退菜单")+'</p>'
   +(sent.length?'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">'
     +(typeof RETURN_REASONS!=="undefined"?RETURN_REASONS:[]).map(function(r){
       return '<button class="btn" data-cod="reason-fill" data-v="'+esc(r)+'">'+esc(r)+'</button>'}).join("")
     +'</div><label class="f"><span>退菜原因（必须输入）</span>'
     +'<input id="cod-ret-reason" type="text" maxlength="60" placeholder="点上面常用原因，或直接写"></label>':"")
   +'<div class="foot" style="margin-top:10px"><button class="btn" data-cod="sub-close">取消</button>'
   +'<button class="btn danger big" data-cod="'+(all?"return-all-do":"return-do")+'">'
   +(sent.length?"确认退菜":"确认删除")+'</button></div>');
  var ri=document.getElementById("cod-ret-reason");if(ri)ri.focus()};
__fsL102381.doReturn=function doReturn(all){return __fsd102385(__fsL102381,this,arguments,all)};
__fsL102381.discPanel=function discPanel(){
  if(!__fsL102381.perm("op_discount","折扣"))return;
  var s=__fsL102381.needSel();if(!s.length)return;
  var tg=s.filter(function(i){return !isGiftItem(i)});
  if(!tg.length){toast("勾选的都是赠菜，本来不收费、不能打折");return}
  var reasons=[];try{reasons=(S.settings&&Array.isArray(S.settings.discReasons))?S.settings.discReasons:[]}catch(e){}
  __fsL102381.subHtml('<p class="muted" style="margin:0 0 8px">单品打折：已勾选 '+s.length+" 道（"+cartMixText(s)
   +"），其中 "+tg.length+" 道打折"
   +(s.length>tg.length?"；赠菜 "+(s.length-tg.length)+" 道不打折":"")+'</p>'
   +'<label class="f"><span>几折（自由输入，8=8折，8.8=8.8折）</span>'
   +'<input id="cod-disc-v" type="number" step="0.1" min="0" max="10" placeholder="输入几折" style="height:56px;font-size:24px;text-align:center"></label>'
   +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">'
   +[9.5,9,8.5,8,7.5,7].map(function(v){
     return '<button class="btn" data-cod="disc-fill" data-v="'+v+'">'+v+'折</button>'}).join("")+'</div>'
   +'<label class="f" style="margin-top:12px"><span>折扣理由（必须输入）</span>'
   +'<input id="cod-disc-reason" type="text" maxlength="60" placeholder="输入理由，确认后自动保存"></label>'
   +(reasons.length?'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">'
     +reasons.map(function(r){return '<button class="btn" data-cod="disc-reason-fill" data-v="'+esc(r)+'">'+esc(r)+'</button>'}).join("")
     +'</div>':"")
   +'<div class="foot" style="margin-top:10px"><button class="btn" data-cod="disc-clear">取消折扣</button>'
   +'<button class="btn" data-cod="sub-close">取消</button>'
   +'<button class="btn pri big" data-cod="disc-do">确认折扣</button></div>');
  var v=document.getElementById("cod-disc-v");if(v)v.focus()};
__fsL102381.doDisc=function doDisc(clear){return __fsd102389(__fsL102381,this,arguments,clear)};
}
function __fsc102400(__fsL102381){
__fsL102381.__up.closeDialog();
}
function __fsc102402(__fsL102381){
__fsL102381.__up.refreshDialog();
}
function __fsc102404(__fsL102381){
__fsL102381.__up.doPack();
}
function __fsc102406(__fsL102381){
__fsL102381.__up.doGift(true);
}
function __fsc102408(__fsL102381){
__fsL102381.__up.doGift(false);
}
function __fsc102410(__fsL102381){
__fsL102381.__up.returnPanel(false);
}
function __fsc102412(__fsL102381){
__fsL102381.__up.returnPanel(true);
}
function __fsc102414(__fsL102381){
__fsL102381.__up.doReturn(false);
}
function __fsc102416(__fsL102381){
__fsL102381.__up.doReturn(true);
}
function __fsc102418(__fsL102381){
if(__fsL102381.act==="disc")__fsL102381.__up.discPanel();
   else if(__fsL102381.act==="disc-do")__fsL102381.__up.doDisc(false);
   else if(__fsL102381.act==="disc-clear")__fsL102381.__up.doDisc(true);
   else if(__fsL102381.act==="reason-fill"){__fsL102381.ri=(document.getElementById("cod-ret-reason"));
    if(__fsL102381.ri){__fsL102381.ri.value=__fsL102381.btn.getAttribute("data-v")||"";__fsL102381.ri.focus()}}
   else if(__fsL102381.act==="disc-fill"){__fsL102381.vi=(document.getElementById("cod-disc-v"));
    if(__fsL102381.vi){__fsL102381.vi.value=__fsL102381.btn.getAttribute("data-v")||"";__fsL102381.vi.focus()}}
   else if(__fsL102381.act==="disc-reason-fill"){__fsL102381.di=(document.getElementById("cod-disc-reason"));
    if(__fsL102381.di){__fsL102381.di.value=__fsL102381.btn.getAttribute("data-v")||"";__fsL102381.di.focus()}}
}
function __fsc102420(__fsL102381){
if(__fsL102381.act==="return-all-do"){var __fso102417=__fsc102416(__fsL102381);if(__fso102417&&(__fso102417.__r||__fso102417.__b||__fso102417.__c))return __fso102417;}else{var __fso102419=__fsc102418(__fsL102381);if(__fso102419&&(__fso102419.__r||__fso102419.__b||__fso102419.__c))return __fso102419;}
}
function __fsc102422(__fsL102381){
if(__fsL102381.act==="return-do"){var __fso102415=__fsc102414(__fsL102381);if(__fso102415&&(__fso102415.__r||__fso102415.__b||__fso102415.__c))return __fso102415;}else{var __fso102421=__fsc102420(__fsL102381);if(__fso102421&&(__fso102421.__r||__fso102421.__b||__fso102421.__c))return __fso102421;}
}
function __fsc102424(__fsL102381){
if(__fsL102381.act==="return-all"){var __fso102413=__fsc102412(__fsL102381);if(__fso102413&&(__fso102413.__r||__fso102413.__b||__fso102413.__c))return __fso102413;}else{var __fso102423=__fsc102422(__fsL102381);if(__fso102423&&(__fso102423.__r||__fso102423.__b||__fso102423.__c))return __fso102423;}
}
function __fsc102426(__fsL102381){
if(__fsL102381.act==="return"){var __fso102411=__fsc102410(__fsL102381);if(__fso102411&&(__fso102411.__r||__fso102411.__b||__fso102411.__c))return __fso102411;}else{var __fso102425=__fsc102424(__fsL102381);if(__fso102425&&(__fso102425.__r||__fso102425.__b||__fso102425.__c))return __fso102425;}
}
function __fsc102428(__fsL102381){
if(__fsL102381.act==="ungift"){var __fso102409=__fsc102408(__fsL102381);if(__fso102409&&(__fso102409.__r||__fso102409.__b||__fso102409.__c))return __fso102409;}else{var __fso102427=__fsc102426(__fsL102381);if(__fso102427&&(__fso102427.__r||__fso102427.__b||__fso102427.__c))return __fso102427;}
}
function __fsc102430(__fsL102381){
if(__fsL102381.act==="gift"){var __fso102407=__fsc102406(__fsL102381);if(__fso102407&&(__fso102407.__r||__fso102407.__b||__fso102407.__c))return __fso102407;}else{var __fso102429=__fsc102428(__fsL102381);if(__fso102429&&(__fso102429.__r||__fso102429.__b||__fso102429.__c))return __fso102429;}
}
function __fsc102432(__fsL102381){
if(__fsL102381.act==="pack"){var __fso102405=__fsc102404(__fsL102381);if(__fso102405&&(__fso102405.__r||__fso102405.__b||__fso102405.__c))return __fso102405;}else{var __fso102431=__fsc102430(__fsL102381);if(__fso102431&&(__fso102431.__r||__fso102431.__b||__fso102431.__c))return __fso102431;}
}
function __fsc102434(__fsL102381){
if(__fsL102381.act==="sub-close"){var __fso102403=__fsc102402(__fsL102381);if(__fso102403&&(__fso102403.__r||__fso102403.__b||__fso102403.__c))return __fso102403;}else{var __fso102433=__fsc102432(__fsL102381);if(__fso102433&&(__fso102433.__r||__fso102433.__b||__fso102433.__c))return __fso102433;}
}
function __fsc102436(__fsL102381){
if(__fsL102381.act==="close"){var __fso102401=__fsc102400(__fsL102381);if(__fso102401&&(__fso102401.__r||__fso102401.__b||__fso102401.__c))return __fso102401;}else{var __fso102435=__fsc102434(__fsL102381);if(__fso102435&&(__fso102435.__r||__fso102435.__b||__fso102435.__c))return __fso102435;}
}
function __fsc102439(__fsL102381){
toast("操作失败："+__fsL102381.err.message)
}
function __fsc102441(__fsL102381){
__fsL102381.row=(__fsL102381.e.target.closest?__fsL102381.e.target.closest(".modal.co-modal .co-item-row"):null);
if(__fsL102381.row&&!document.getElementById("co-dish-mask")){
   __fsL102381.e.preventDefault();__fsL102381.e.stopPropagation();
   __fsL102381.__up.openDialog(__fsL102381.row.getAttribute("data-k"));return {__r:1,v:undefined};}
__fsL102381.btn=(__fsL102381.e.target.closest?__fsL102381.e.target.closest("#co-dish-mask [data-cod]"):null);
if(__fsL102381.e.target.id==="co-dish-mask"){__fsL102381.__up.closeDialog();return {__r:1,v:undefined};}
if(!__fsL102381.btn)return {__r:1,v:undefined};
__fsL102381.e.preventDefault();
__fsL102381.e.stopPropagation();
__fsL102381.act=(__fsL102381.btn.getAttribute("data-cod"));
}
function __fsc102442(__fsL102381){
try{var __fso102437=__fsc102436(__fsL102381);if(__fso102437&&(__fso102437.__r||__fso102437.__b||__fso102437.__c))return __fso102437;}catch(__fse102438){__fsL102381.err=__fse102438;var __fso102440=__fsc102439(__fsL102381);if(__fso102440&&(__fso102440.__r||__fso102440.__b||__fso102440.__c))return __fso102440;}
}
function __fsd102399(Lup,__this,__args,e){var __fsL102381={__up:Lup,__this:__this,__args:__args};__fsL102381.e=e;var __hs=[__fsc102441,__fsc102442];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102381);if(__o&&__o.__r)return __o.v}}
function __fsp102398(__fsL102381){return (function (e){return __fsd102399(__fsL102381,this,arguments,e)})}
function __fsc102443(__fsL102381){
__fsL102381.checked=({});
void((document).addEventListener(("click"),__fsp102398(__fsL102381),(true)));
document.addEventListener("change",function(e){
  if(e.target.id==="cod-all"){
   var on=e.target.checked;__fsL102381.checked={};
   if(on)__fsL102381.dishItems().forEach(function(i){if(i.status!=="returned")__fsL102381.checked[i.key]=1});
   var l=document.getElementById("cod-list");if(l)l.innerHTML=__fsL102381.listHtml();__fsL102381.syncHead();return}
  if(e.target.classList&&e.target.classList.contains("cod-pick")){
   var k=e.target.getAttribute("data-k");
   if(e.target.checked)__fsL102381.checked[k]=1;else delete __fsL102381.checked[k];
   __fsL102381.syncHead()}
 },true);
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&document.getElementById("co-dish-mask")){
   e.preventDefault();e.stopPropagation();__fsL102381.closeDialog()}},true);
}
(function (){var __fsL102381={__this:this,__args:arguments};var __hs=[__fsc102393,__fsc102394,__fsc102395,__fsc102396,__fsc102397,__fsc102443];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102381);if(__o&&__o.__r)return __o.v}})();
