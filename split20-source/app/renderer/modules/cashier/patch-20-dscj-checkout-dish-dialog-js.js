/* 点食成金补丁层 patch-20-dscj-checkout-dish-dialog-js.js（原 index.html 80238 行，须在主脚本后按序加载） */
(function(){
 var checked={};
 function items(){return (typeof co!=="undefined"&&co&&co.order)?co.order:[]}
 function dishItems(){return items().filter(function(i){return !(typeof cartFeeLine==="function"&&cartFeeLine(i))})}
 function selItems(){return dishItems().filter(function(i){return checked[i.key]&&i.status!=="returned"})}
 function tbl(){return (typeof co!=="undefined"&&co&&co.tableId&&typeof tableById==="function")?tableById(co.tableId):null}
 function perm(op,name){if(typeof permCan==="function"&&!permCan(op)){toast("当前职务「"+currentRoleName()+"」没有"+name+"权限");return false}return true}
 function rowHtml(i){var ret=i.status==="returned";
  return '<div class="row co-item-row" data-k="'+esc(i.key)+'" title="点击操作这道菜"'+(ret?' style="opacity:.55"':"")
  +'><span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
  +(ret?' <span class="muted">已退</span>':(isGiftItem(i)?' <span class="muted">赠菜</span>':""))
  +(i.pack?' <span style="color:#1b7a43;font-weight:800">打包</span>':"")
  +(i.itemDisc?' <span class="muted">'+i.itemDisc+'折</span>':"")
  +'</span><span class="money">'+money(i.price*i.qty)+'</span></div>'}
 function refreshCheckout(){
  var box=document.getElementById("co-items-list");if(box)box.innerHTML=items().map(rowHtml).join("");
  if(typeof co!=="undefined"&&co){
   co.splitKeys=(co.splitKeys||[]).filter(function(k){return items().some(function(i){return i.key===k&&i.status!=="returned"})});
   var sl=document.getElementById("co-split-list");
   if(sl){sl.innerHTML=items().filter(function(i){return i.status!=="returned"}).map(function(i){
     return '<label class="row" style="padding:6px 0"><input type="checkbox" class="co-split-item" value="'+esc(i.key)+'"'
      +((co.splitKeys||[]).indexOf(i.key)>=0?" checked":"")+' style="width:22px;height:22px">'
      +'<span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+"</span>":"")
      +'</span><span class="money">'+money(i.price*i.qty)+"</span></label>"}).join("");
    sl.querySelectorAll(".co-split-item").forEach(function(el){el.addEventListener("change",function(){
     co.splitKeys=[].slice.call(sl.querySelectorAll(".co-split-item")).filter(function(x){return x.checked})
      .map(function(x){return x.value});coRecalc()})})}
   if(typeof coOrderFingerprint==="function")co.orderPrint=coOrderFingerprint(co.order);
   co.knownKeys={};co.order.forEach(function(i){co.knownKeys[i.key]=1})}
  save();if(typeof coRecalc==="function")coRecalc()}
 function emptyCheck(){
  var left=dishItems().filter(function(i){return i.status!=="returned"});
  if(left.length)return false;
  closeDialog();if(typeof closeModal==="function")closeModal();
  if(typeof render==="function")render();
  toast("本桌菜品已全部退掉，结账已关闭");return true}
 function listHtml(){
  return dishItems().map(function(i){var ret=i.status==="returned";
   return '<label class="cod-row"'+(ret?' style="opacity:.5"':"")+'>'
    +'<input type="checkbox" class="cod-pick" data-k="'+esc(i.key)+'"'
    +(checked[i.key]&&!ret?" checked":"")+(ret?" disabled":"")+'>'
    +'<b class="grow">'+esc(i.name)+'</b><span class="muted">x'+i.qty+" · "+cartStateText(i)
    +(i.pack?" · 打包":"")+(i.itemDisc?" · "+i.itemDisc+"折":"")+'</span>'
    +'<span class="money">'+money(i.price*i.qty)+'</span></label>'}).join("")}
 function syncHead(){
  var picks=[].slice.call(document.querySelectorAll("#co-dish-mask .cod-pick:not(:disabled)"));
  var on=picks.filter(function(b){return b.checked}).length;
  var all=document.getElementById("cod-all"),cnt=document.getElementById("cod-count");
  if(all){all.checked=picks.length>0&&on===picks.length;all.indeterminate=on>0&&on<picks.length}
  if(cnt)cnt.textContent="已选 "+on+" 道"+(on?"（"+cartMixText(selItems())+"）":"")}
 function refreshDialog(){
  var l=document.getElementById("cod-list");if(l)l.innerHTML=listHtml();
  var sub=document.getElementById("cod-sub");if(sub){sub.innerHTML="";sub.style.display="none"}
  syncHead()}
 function closeDialog(){var m=document.getElementById("co-dish-mask");if(m)m.remove();checked={}}
 function openDialog(key){
  closeDialog();checked={};if(key)checked[key]=1;
  var m=document.createElement("div");m.id="co-dish-mask";
  m.innerHTML='<div class="cod-panel"><h2 style="margin:0 0 6px">菜品操作 · '+esc((typeof co!=="undefined"&&co&&co.label)||"")+'</h2>'
   +'<label class="cod-row" style="border-bottom:2px solid #c9a86a;font-weight:900">'
   +'<input type="checkbox" id="cod-all"><span class="grow">全部</span>'
   +'<span class="muted" id="cod-count"></span></label>'
   +'<div class="cod-list" id="cod-list">'+listHtml()+'</div>'
   +'<div class="cod-ops">'
   +'<button class="btn red" data-cod="return">退菜</button>'
   +'<button class="btn" data-cod="pack">打包</button>'
   +'<button class="btn" data-cod="gift">赠送</button>'
   +'<button class="btn" data-cod="ungift">取消赠送</button>'
   +'<button class="btn" data-cod="disc">打折</button>'
   +'<button class="btn red" data-cod="return-all">整单退菜</button>'
   +'</div><div class="cod-sub" id="cod-sub" style="display:none"></div>'
   +'<div class="foot" style="margin-top:14px"><button class="btn big" data-cod="close">关闭</button></div></div>';
  document.body.appendChild(m);syncHead()}
 function subHtml(html){var sub=document.getElementById("cod-sub");
  if(sub){sub.innerHTML=html;sub.style.display=""}return sub}
 function needSel(){var s=selItems();if(!s.length)toast("先勾选菜品");return s}
 function doPack(){
  var s=needSel();if(!s.length)return;
  var on=!s.every(function(i){return i.pack});
  s.forEach(function(i){if(on)i.pack=true;else delete i.pack});
  if(typeof log==="function")log(on?"打包":"取消打包",((tbl()&&tableLabel(tbl()))||co.label)+" "+s.length+"道");
  refreshCheckout();refreshDialog();
  toast((on?"已打包 ":"已取消打包 ")+s.length+" 道（"+cartMixText(s)+"）")}
 function doGift(on){
  if(!perm("op_giftDish","赠菜"))return;
  var s=needSel();if(!s.length)return;
  var tg=s.filter(function(i){return on?!isGiftItem(i):isGiftItem(i)});
  if(!tg.length){toast(on?"勾选的已经是赠菜":"勾选的不是赠菜，不用取消");return}
  var t=tbl();
  tg.forEach(function(i){
   if(on){i.prevStatus=i.status;i.status="gift";i.gift=true}
   else{i.status=i.prevStatus||"new";delete i.prevStatus;delete i.gift}
   if(typeof log==="function")log(on?"赠菜":"取消赠菜",i.name);
   if(on&&typeof opLog==="function")opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板",
    "赠菜",t?t.name:co.label,i.price*i.qty,"赠"+i.name+" x"+i.qty)});
  if(on&&t){var gtc=ensureTicketCfg("gift");
   if(gtc.enabled&&gtc.autoPrint)printStationTickets(t,tg,"gift","赠菜单")}
  refreshCheckout();refreshDialog();
  toast((on?"已赠送 ":"已取消赠送 ")+tg.length+" 道"
   +(s.length>tg.length?"；跳过 "+(s.length-tg.length)+" 道":""))}
 function returnPanel(all){
  if(!perm("op_returnDish","退菜"))return;
  var s=all?dishItems().filter(function(i){return i.status!=="returned"&&!isGiftItem(i)}):needSel();
  if(!s.length){toast(all?"本桌没有可退的菜":"先勾选菜品");return}
  var giftN=all?dishItems().filter(function(i){return i.status!=="returned"&&isGiftItem(i)}).length
   :s.filter(function(i){return isGiftItem(i)}).length;
  var tg=s.filter(function(i){return !isGiftItem(i)});
  if(!tg.length){toast("赠菜不能退菜，先取消赠送");return}
  var sent=tg.filter(function(i){return i.status!=="new"});
  var amt=Math.round(tg.reduce(function(a,i){return a+i.price*i.qty},0)*100)/100;
  subHtml('<p class="muted" style="margin:0 0 8px">'+(all?"整单退菜":"退菜")+"："+tg.length+" 道 "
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
  var ri=document.getElementById("cod-ret-reason");if(ri)ri.focus()}
 function doReturn(all){
  var s=all?dishItems().filter(function(i){return i.status!=="returned"&&!isGiftItem(i)})
   :selItems().filter(function(i){return !isGiftItem(i)});
  if(!s.length){toast("没有可退的菜");return}
  var sent=s.filter(function(i){return i.status!=="new"});
  var reason="";
  if(sent.length){reason=String((document.getElementById("cod-ret-reason")||{}).value||"").trim();
   if(!reason){toast("必须输入退菜原因");
    var ri=document.getElementById("cod-ret-reason");if(ri)ri.focus();return}}
  var amt=Math.round(s.reduce(function(a,i){return a+i.price*i.qty},0)*100)/100;
  var copies=sent.map(function(i){return Object.assign({},i,{status:"returned",returnReason:reason,returnedQty:i.qty||0})});
  var t=tbl();
  s.forEach(function(i){
   if(i.status==="new"){var ix=co.order.indexOf(i);if(ix>=0)co.order.splice(ix,1)}
   else{i.status="returned";i.returnReason=reason;
    i.returnedQty=Math.round(((i.returnedQty||0)+(i.qty||0))*1000)/1000}
   delete checked[i.key]});
  if(typeof log==="function")log(all?"整单退菜":"退菜",
   ((t&&tableLabel(t))||co.label)+" "+s.map(function(i){return i.name+"x"+i.qty}).join("、")
   +" "+money(amt)+(reason?"（"+reason+"）":""));
  if(typeof opLog==="function")opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板",
   "退菜",t?t.name:co.label,amt,(all?"整单退菜 ":"退")+s.map(function(i){return i.name+" x"+i.qty}).join("、")
   +(reason?"（"+reason+"）":""));
  var msg=(sent.length?"已退菜 ":"已删除 ")+s.length+" 道 "+money(amt);
  if(copies.length&&t){var rtc=ensureTicketCfg("return");
   if(rtc.enabled&&rtc.autoPrint){
    var rj=printStationTickets(t,copies,"return","退菜单",reason?"退菜原因："+reason:"");
    msg=rj&&rj.printerName&&rj.printerName!=="无打印机"
     ?"已退菜，退菜单已送打印机（"+rj.printerName+"）":"已退菜，退菜单没找到本区域打印机，已进补打队列"}
   else msg="已退菜，退菜单自动打印已关闭，未出票"}
  refreshCheckout();
  if(emptyCheck())return;
  refreshDialog();toast(msg)}
 function discPanel(){
  if(!perm("op_discount","折扣"))return;
  var s=needSel();if(!s.length)return;
  var tg=s.filter(function(i){return !isGiftItem(i)});
  if(!tg.length){toast("勾选的都是赠菜，本来不收费、不能打折");return}
  var reasons=[];try{reasons=(S.settings&&Array.isArray(S.settings.discReasons))?S.settings.discReasons:[]}catch(e){}
  subHtml('<p class="muted" style="margin:0 0 8px">单品打折：已勾选 '+s.length+" 道（"+cartMixText(s)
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
  var v=document.getElementById("cod-disc-v");if(v)v.focus()}
 function doDisc(clear){
  var tg=selItems().filter(function(i){return !isGiftItem(i)});
  if(!tg.length){toast("先勾选要打折的菜品");return}
  var t=tbl();
  if(clear){tg.forEach(function(i){if(i.itemDisc&&i.origPrice)i.price=i.origPrice;
    delete i.itemDisc;delete i.discReason});
   if(typeof log==="function")log("取消折扣",((t&&tableLabel(t))||co.label)+" "+tg.length+"道");
   refreshCheckout();refreshDialog();toast("已取消折扣，恢复原价");return}
  var vv=parseFloat((document.getElementById("cod-disc-v")||{}).value);
  if(isNaN(vv)||vv<=0||vv>10){toast("输入几折，如 8 就是 8 折");
   var vi=document.getElementById("cod-disc-v");if(vi)vi.focus();return}
  var reason=String((document.getElementById("cod-disc-reason")||{}).value||"").trim();
  if(!reason){toast("必须输入折扣理由");
   var ri=document.getElementById("cod-disc-reason");if(ri)ri.focus();return}
  var amt=0;tg.forEach(function(i){var orig=i.origPrice||i.price;
   amt+=Math.round(orig*i.qty*(1-vv/10)*100)/100});
  if(typeof discRoundCheck==="function"){
   var msg=discRoundCheck(vv*10,Math.round(amt*100)/100,0,0);
   if(msg){toast(msg);return}}
  tg.forEach(function(i){if(!i.origPrice)i.origPrice=i.price;
   if(vv>=10){i.price=i.origPrice;delete i.itemDisc}
   else{i.itemDisc=vv;i.discReason=reason;i.price=Math.round(i.origPrice*vv/10*100)/100}});
  try{if(!S.settings)S.settings={};
   var rs=Array.isArray(S.settings.discReasons)?S.settings.discReasons:[];
   S.settings.discReasons=[reason].concat(rs.filter(function(r){return r!==reason})).slice(0,20)}catch(e){}
  if(typeof opLog==="function")opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板",
   "打折",t?t.name:co.label,Math.round(amt*100)/100,tg.length+"道 "+vv+"折 理由："+reason);
  if(typeof log==="function")log("折扣",((t&&tableLabel(t))||co.label)+" "+tg.length+"道 "+vv+"折 理由："+reason);
  refreshCheckout();refreshDialog();toast(tg.length+" 道已打 "+vv+" 折")}
 document.addEventListener("click",function(e){
  var row=e.target.closest?e.target.closest(".modal.co-modal .co-item-row"):null;
  if(row&&!document.getElementById("co-dish-mask")){
   e.preventDefault();e.stopPropagation();
   openDialog(row.getAttribute("data-k"));return}
  var btn=e.target.closest?e.target.closest("#co-dish-mask [data-cod]"):null;
  if(e.target.id==="co-dish-mask"){closeDialog();return}
  if(!btn)return;
  e.preventDefault();e.stopPropagation();
  var act=btn.getAttribute("data-cod");
  try{
   if(act==="close")closeDialog();
   else if(act==="sub-close")refreshDialog();
   else if(act==="pack")doPack();
   else if(act==="gift")doGift(true);
   else if(act==="ungift")doGift(false);
   else if(act==="return")returnPanel(false);
   else if(act==="return-all")returnPanel(true);
   else if(act==="return-do")doReturn(false);
   else if(act==="return-all-do")doReturn(true);
   else if(act==="disc")discPanel();
   else if(act==="disc-do")doDisc(false);
   else if(act==="disc-clear")doDisc(true);
   else if(act==="reason-fill"){var ri=document.getElementById("cod-ret-reason");
    if(ri){ri.value=btn.getAttribute("data-v")||"";ri.focus()}}
   else if(act==="disc-fill"){var vi=document.getElementById("cod-disc-v");
    if(vi){vi.value=btn.getAttribute("data-v")||"";vi.focus()}}
   else if(act==="disc-reason-fill"){var di=document.getElementById("cod-disc-reason");
    if(di){di.value=btn.getAttribute("data-v")||"";di.focus()}}
  }catch(err){toast("操作失败："+err.message)}
 },true);
 document.addEventListener("change",function(e){
  if(e.target.id==="cod-all"){
   var on=e.target.checked;checked={};
   if(on)dishItems().forEach(function(i){if(i.status!=="returned")checked[i.key]=1});
   var l=document.getElementById("cod-list");if(l)l.innerHTML=listHtml();syncHead();return}
  if(e.target.classList&&e.target.classList.contains("cod-pick")){
   var k=e.target.getAttribute("data-k");
   if(e.target.checked)checked[k]=1;else delete checked[k];
   syncHead()}
 },true);
 document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&document.getElementById("co-dish-mask")){
   e.preventDefault();e.stopPropagation();closeDialog()}},true);
})();
