function returnReasonModal(title,desc,act,attrs){
 showModal("<h2>"+esc(title)+"</h2>"
  +'<p class="muted">'+esc(desc)+'。选一个原因，或手写补充，原因会记到这道菜和操作日志里。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin:10px 0">'
  +RETURN_REASONS.map(function(r){return '<button class="btn" data-act="return-reason-pick" data-r="'+esc(r)+'">'+esc(r)+"</button>"}).join("")
  +"</div>"
  +'<label class="f"><span>退菜原因（必填，可手写）</span><textarea id="ret-reason" rows="2" placeholder="点上面常用原因，或直接写"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="'+act+'" '+attrs+'>确认退菜</button></div>')}
/* split-gpt: doReturnDish 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function doReturnAll(t,reason){
 if(!t)return;
 var items=(t.order||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)
  &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee});
 if(!items.length){toast("本桌没有可退的菜");return}
 var amt=Math.round(items.reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0)*100)/100;
 var sentItems=items.filter(function(i){return i.status!=="new"});
 var newItems=items.filter(function(i){return i.status==="new"});
 if(!sentItems.length&&reason==null){
  showModal("<h2>整单删除待下单菜品</h2>"
   +'<p class="muted">共 '+newItems.length+" 道待下单，"+money(amt)
   +'。还没送厨，删了不打退菜单，确认整单删除吗？</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn danger big" data-act="return-all-new-do">确认整单删除</button></div>');
  return}
 if(sentItems.length&&reason==null){returnReasonModal("整单退菜 · "+tableLabel(t),
   "共"+items.length+"道 "+money(amt)+"（"+cartMixText(items)
   +"）；待下单直接删除，已下单/已上菜退菜打退菜单；赠菜不在整单退菜里","return-all-reason-do","");return}
 if(reason==="__del__")reason="";
 reason=String(reason||"").trim();
 var copies=sentItems.map(function(i){return Object.assign({},i,{status:"returned",returnReason:reason,returnedQty:i.qty||0})});
 items.forEach(function(i){
  if(i.status==="new")t.order.splice(t.order.indexOf(i),1);
  else{i.status="returned";i.returnReason=reason;
   i.returnedQty=Math.round(((i.returnedQty||0)+(i.qty||0))*1000)/1000}});
 log("整单退菜",tableLabel(t)+" "+items.map(function(i){return i.name+"x"+i.qty}).join("、")+" "+money(amt)+(reason?"（"+reason+"）":""));
 opLog(t.waiter||"收银台（老板）",t.waiter?"服务员":"老板","退菜",t.name,amt,
  "整单退菜 "+items.map(function(i){return i.name+"x"+i.qty}).join("、")+(reason?"（"+reason+"）":""));
 var msg="已整单退菜 "+money(amt);
 if(copies.length){var rtc=ensureTicketCfg("return");
  if(rtc.enabled&&rtc.autoPrint){var rj=printStationTickets(t,copies,"return","退菜单",reason?"退菜原因："+reason:"");
   msg=rj&&rj.printerName&&rj.printerName!=="无打印机"?"已整单退菜，退菜单已送打印机（"+rj.printerName+"）":"已整单退菜，退菜单没找到本区域打印机，已进补打队列"}
  else msg="已整单退菜，退菜单自动打印已关闭，未出票"}
 save();render();toast(msg)}
/* ---------- 批量设置：数量多的列表统一勾选批量改 ---------- */
function bulkBtn(kind){return '<button class="btn" data-act="bulk-open" data-id="'+kind+'">批量设置</button>'}
function bulkUniq(a){var o=[];(a||[]).forEach(function(x){if(x!=null&&x!==""&&o.indexOf(x)<0)o.push(x)});return o}
function bulkOpts(a){return bulkUniq(a).map(function(x){return Array.isArray(x)?x:[x,x]})}
