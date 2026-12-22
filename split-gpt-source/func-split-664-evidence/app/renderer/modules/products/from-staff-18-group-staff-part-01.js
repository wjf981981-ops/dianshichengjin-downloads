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
function doReturnDish(ctx,key,fromList,reason){
 var o5=orderOf(ctx),it5=o5.filter(function(i){return i.key===key})[0];
 var t=curTable?tableById(curTable):null;
 if(it5&&it5.status==="returned"){toast("这道菜已经退过了");return}
 if(it5&&isGiftItem(it5)){toast("赠菜不能退菜套现，先取消赠菜");return}
 var _retMsg="已退菜";
 if(it5){var _wasNew=it5.status==="new";
  if(_wasNew&&reason==null){
   showModal("<h2>删除待下单菜品</h2>"
    +'<p class="muted">'+esc(it5.name)+" x"+it5.qty+"，"+money(it5.price*it5.qty)
    +'。待下单还没送厨，删了不打退菜单，确认删除吗？</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="return-new-do" data-ctx="'+esc(ctx)
    +'" data-k="'+esc(key)+'" data-from="'+(fromList?"return-list":"")+'">确认删除</button></div>');
   return}
  if(reason==="__del__")reason="";
  if(!_wasNew&&reason==null){returnReasonModal("退菜 · "+it5.name,
   it5.name+" x"+it5.qty+"，已送厨，"+money(it5.price*it5.qty),
   "return-reason-do",'data-ctx="'+esc(ctx)+'" data-k="'+esc(key)+'" data-from="'+(fromList?"return-list":"")+'"');return}
  reason=String(reason||"").trim();
  var _retCopy=Object.assign({},it5,{status:"returned",returnReason:reason,returnedQty:it5.qty||0});
  if(_wasNew){o5.splice(o5.indexOf(it5),1);_retMsg="已删除"}else{it5.status="returned";it5.returnReason=reason;
   it5.returnedQty=Math.round(((it5.returnedQty||0)+(it5.qty||0))*1000)/1000}
  log("退菜",it5.name+" "+money(it5.price*it5.qty)+(reason?"（"+reason+"）":""));
  opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板","退菜",
   ctx==="pre"?"预订预点菜":t?t.name:fastLabel(),it5.price*it5.qty,"退"+it5.name+" x"+it5.qty+(reason?"（"+reason+"）":""));
  if(reason)_retMsg="已退菜（"+reason+"）";
  if(t&&!_wasNew){var rtc=ensureTicketCfg("return");
   if(rtc.enabled&&rtc.autoPrint){var _rj=printStationTickets(t,[_retCopy],"return","退菜单",reason?"退菜原因："+reason:"");
    _retMsg=_rj&&_rj.printerName&&_rj.printerName!=="无打印机"?"已退菜，退菜单已送打印机（"+_rj.printerName+"）":"已退菜，退菜单没找到本区域打印机，已进补打队列"}
   else _retMsg="已退菜，退菜单自动打印已关闭，未出票"}}
 render();toast(_retMsg);
 if(fromList&&t){
  var left=(t.order||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)});
  if(left.length){var rb=document.querySelector('[data-act="return-list"]');if(rb)rb.click()}
  else closeModal()}}
