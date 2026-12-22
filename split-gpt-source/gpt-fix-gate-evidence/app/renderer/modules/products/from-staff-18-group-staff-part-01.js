/* split-gpt products 抽取: 原 modules/staff/18-group-staff/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function doGiftDish(ctx,key){
 var o4=orderOf(ctx),it4=o4.filter(function(i){return i.key===key})[0];
 var t=curTable?tableById(curTable):null;
 if(it4&&it4.status==="returned"){toast("已退菜不能改赠菜");return}
 if(it4){if(isGiftItem(it4)){it4.status=it4.prevStatus||"new";delete it4.prevStatus;delete it4.gift}
   else{it4.prevStatus=it4.status;it4.status="gift";it4.gift=true}log("赠菜",it4.name);
  if(isGiftItem(it4)){opLog((t&&t.waiter)||"收银台（老板）",
   t&&t.waiter?"服务员":"老板","赠菜",ctx==="pre"?"预订预点菜":t?t.name:fastLabel(),
   it4.price*it4.qty,"赠"+it4.name+" x"+it4.qty);
   if(t){var gtc=ensureTicketCfg("gift");
    if(gtc.enabled&&gtc.autoPrint)
     printStationTickets(t,[it4],"gift","赠菜单")}}}render()}
function __fsc105272(__fsL105271){
__fsL105271._wasNew=(__fsL105271.it5.status==="new");
if(__fsL105271._wasNew&&__fsL105271.reason==null){
   showModal("<h2>删除待下单菜品</h2>"
    +'<p class="muted">'+esc(__fsL105271.it5.name)+" x"+__fsL105271.it5.qty+"，"+money(__fsL105271.it5.price*__fsL105271.it5.qty)
    +'。待下单还没送厨，删了不打退菜单，确认删除吗？</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="return-new-do" data-ctx="'+esc(__fsL105271.ctx)
    +'" data-k="'+esc(__fsL105271.key)+'" data-from="'+(__fsL105271.fromList?"return-list":"")+'">确认删除</button></div>');
   return {__r:1,v:undefined};}
if(__fsL105271.reason==="__del__")__fsL105271.reason="";
if(!__fsL105271._wasNew&&__fsL105271.reason==null){returnReasonModal("退菜 · "+__fsL105271.it5.name,
   __fsL105271.it5.name+" x"+__fsL105271.it5.qty+"，已送厨，"+money(__fsL105271.it5.price*__fsL105271.it5.qty),
   "return-reason-do",'data-ctx="'+esc(__fsL105271.ctx)+'" data-k="'+esc(__fsL105271.key)+'" data-from="'+(__fsL105271.fromList?"return-list":"")+'"');return {__r:1,v:undefined};}
__fsL105271.reason=String(__fsL105271.reason||"").trim();
__fsL105271._retCopy=(Object.assign({},__fsL105271.it5,{status:"returned",returnReason:__fsL105271.reason,returnedQty:__fsL105271.it5.qty||0}));
if(__fsL105271._wasNew){__fsL105271.o5.splice(__fsL105271.o5.indexOf(__fsL105271.it5),1);__fsL105271._retMsg="已删除"}else{__fsL105271.it5.status="returned";__fsL105271.it5.returnReason=__fsL105271.reason;
   __fsL105271.it5.returnedQty=Math.round(((__fsL105271.it5.returnedQty||0)+(__fsL105271.it5.qty||0))*1000)/1000}
log("退菜",__fsL105271.it5.name+" "+money(__fsL105271.it5.price*__fsL105271.it5.qty)+(__fsL105271.reason?"（"+__fsL105271.reason+"）":""));
}
function __fsc105273(__fsL105271){
opLog((__fsL105271.t&&__fsL105271.t.waiter)||"收银台（老板）",__fsL105271.t&&__fsL105271.t.waiter?"服务员":"老板","退菜",
   __fsL105271.ctx==="pre"?"预订预点菜":__fsL105271.t?__fsL105271.t.name:fastLabel(),__fsL105271.it5.price*__fsL105271.it5.qty,"退"+__fsL105271.it5.name+" x"+__fsL105271.it5.qty+(__fsL105271.reason?"（"+__fsL105271.reason+"）":""));
if(__fsL105271.reason)__fsL105271._retMsg="已退菜（"+__fsL105271.reason+"）";
if(__fsL105271.t&&!__fsL105271._wasNew){__fsL105271.rtc=(ensureTicketCfg("return"));
   if(__fsL105271.rtc.enabled&&__fsL105271.rtc.autoPrint){__fsL105271._rj=(printStationTickets(__fsL105271.t,[__fsL105271._retCopy],"return","退菜单",__fsL105271.reason?"退菜原因："+__fsL105271.reason:""));
    __fsL105271._retMsg=__fsL105271._rj&&__fsL105271._rj.printerName&&__fsL105271._rj.printerName!=="无打印机"?"已退菜，退菜单已送打印机（"+__fsL105271._rj.printerName+"）":"已退菜，退菜单没找到本区域打印机，已进补打队列"}
   else __fsL105271._retMsg="已退菜，退菜单自动打印已关闭，未出票"}
}
function __fsc105275(__fsL105271){
__fsL105271.o5=(orderOf(__fsL105271.ctx));__fsL105271.it5=(__fsL105271.o5.filter(function(i){return i.key===__fsL105271.key})[0]);
__fsL105271.t=(curTable?tableById(curTable):null);
if(__fsL105271.it5&&__fsL105271.it5.status==="returned"){toast("这道菜已经退过了");return {__r:1,v:undefined};}
if(__fsL105271.it5&&isGiftItem(__fsL105271.it5)){toast("赠菜不能退菜套现，先取消赠菜");return {__r:1,v:undefined};}
__fsL105271._retMsg=("已退菜");
if(__fsL105271.it5){var __fso105274=__fsc105272(__fsL105271);if(!__fso105274)__fso105274=__fsc105273(__fsL105271);if(__fso105274&&(__fso105274.__r||__fso105274.__b||__fso105274.__c))return __fso105274;}
render();
toast(__fsL105271._retMsg);
}
function __fsc105276(__fsL105271){
if(__fsL105271.fromList&&__fsL105271.t){
  __fsL105271.left=((__fsL105271.t.order||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)}));
  if(__fsL105271.left.length){__fsL105271.rb=(document.querySelector('[data-act="return-list"]'));if(__fsL105271.rb)__fsL105271.rb.click()}
  else closeModal()}
}
function doReturnDish(ctx,key,fromList,reason){var __fsL105271={__this:this,__args:arguments};__fsL105271.ctx=ctx;__fsL105271.key=key;__fsL105271.fromList=fromList;__fsL105271.reason=reason;var __hs=[__fsc105275,__fsc105276];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105271);if(__o&&__o.__r)return __o.v}}
