/* 点食成金补丁层 patch-18-dscj-cart-rail-drag-js.js（原 index.html 79890 行，须在主脚本后按序加载） */
(function(){
 var KEY="dscj-cart-rail-order";
 function loadOrder(){try{var o=JSON.parse(localStorage.getItem(KEY)||"null");
  if(o&&typeof o==="object")return{dish:Array.isArray(o.dish)?o.dish:[],whole:Array.isArray(o.whole)?o.whole:[]}}catch(e){}
  return{dish:[],whole:[]}}
 function saveOrder(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
 function btnId(b){var a=b.getAttribute("data-act")||"";var k=b.getAttribute("data-kind");
  return k?a+":"+k:a}
 /* 竖栏分两组：分隔线以上=点中菜的操作，以下=整单按钮；无分隔线时只有整单组。组内换位不串组 */
 function segments(rail){
  var kids=[].slice.call(rail.children),sep=null,i;
  for(i=0;i<kids.length;i++)if(kids[i].classList&&kids[i].classList.contains("cart-rail-sep"))sep=kids[i];
  if(!sep)return[{name:"whole",btns:kids.filter(function(x){return x.tagName==="BUTTON"}),anchor:null}];
  var dish=[],whole=[],seen=false;
  kids.forEach(function(x){if(x===sep){seen=true;return}
   if(x.tagName!=="BUTTON")return;(seen?whole:dish).push(x)});
  return[{name:"dish",btns:dish,anchor:sep},{name:"whole",btns:whole,anchor:null}]}
 function applyOrder(rail){
  if(!rail||rail.getAttribute("data-rail-dragging")==="1")return;
  var order=loadOrder();
  segments(rail).forEach(function(seg){
   var saved=order[seg.name];if(!saved.length)return;
   var rank={};saved.forEach(function(id,i){rank[id]=i});
   var sorted=seg.btns.slice().sort(function(a,b){
    var ra=rank[btnId(a)],rb=rank[btnId(b)];
    if(ra==null&&rb==null)return seg.btns.indexOf(a)-seg.btns.indexOf(b);
    if(ra==null)return 1;if(rb==null)return -1;return ra-rb});
   var same=sorted.every(function(b,i){return b===seg.btns[i]});
   if(same)return;
   sorted.forEach(function(b){if(seg.anchor)rail.insertBefore(b,seg.anchor);else rail.appendChild(b)});
  })}
 function applyAll(){document.querySelectorAll("#view .cart-rail").forEach(applyOrder)}
 var applying=false;
 new MutationObserver(function(){if(applying)return;applying=true;
  try{applyAll()}catch(e){}applying=false})
  .observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
 applyAll();
 /* ---- 拖动 ---- */
 var drag=null,suppressClickUntil=0;
 function segOf(btn){var rail=btn.closest(".cart-rail");if(!rail)return null;
  var segs=segments(rail);
  for(var i=0;i<segs.length;i++)if(segs[i].btns.indexOf(btn)>=0)
   return{rail:rail,name:segs[i].name,btns:segs[i].btns,anchor:segs[i].anchor};
  return null}
 function beginDrag(d){
  d.active=true;d.btn.classList.add("rail-dragging");
  d.rail.setAttribute("data-rail-dragging","1");
  document.body.classList.add("rail-drag-on");
  d.btns.forEach(function(b){if(b!==d.btn)b.classList.add("rail-shift")});
  try{d.btn.setPointerCapture(d.pointerId)}catch(e){}
  if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}}
 function moveDrag(d,y){
  var dy=y-d.startY;
  var first=d.rects[0],last=d.rects[d.rects.length-1],mine=d.rects[d.from];
  dy=Math.max(first.top-mine.top,Math.min(last.bottom-mine.bottom,dy));
  d.dy=dy;d.btn.style.transform="translateY("+dy+"px)";
  var center=mine.top+mine.height/2+dy,to=d.from;
  d.rects.forEach(function(r,i){
   if(i<d.from&&center<r.top+r.height/2&&to>i)to=i;
   if(i>d.from&&center>r.top+r.height/2&&to<i)to=i});
  d.to=to;
  var shift=mine.height+d.gap;
  d.btns.forEach(function(b,i){
   if(b===d.btn)return;
   var t=0;
   if(d.from<to&&i>d.from&&i<=to)t=-shift;
   if(d.from>to&&i>=to&&i<d.from)t=shift;
   b.style.transform=t?"translateY("+t+"px)":""})}
 function endDrag(d,commit){
  clearTimeout(d.timer);
  d.btn.classList.remove("rail-dragging");
  d.btn.style.transform="";
  d.btns.forEach(function(b){b.classList.remove("rail-shift");b.style.transform=""});
  d.rail.removeAttribute("data-rail-dragging");
  document.body.classList.remove("rail-drag-on");
  if(d.active&&commit&&d.to!==d.from){
   var order=d.btns.slice();order.splice(d.from,1);order.splice(d.to,0,d.btn);
   order.forEach(function(b){if(d.anchor)d.rail.insertBefore(b,d.anchor);else d.rail.appendChild(b)});
   var saved=loadOrder();
   /* 保存整组顺序；当前没出现的按钮（如口味未配置）保留原相对位置在后面，不丢失 */
   var ids=order.map(btnId);
   (saved[d.name]||[]).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id)});
   saved[d.name]=ids;saveOrder(saved);
   suppressClickUntil=Date.now()+400;
  }else if(d.active){suppressClickUntil=Date.now()+400}
  drag=null}
 document.addEventListener("pointerdown",function(e){
  var btn=e.target.closest?e.target.closest("#view .cart-rail button"):null;
  if(!btn||e.button>0&&e.pointerType==="mouse")return;
  var seg=segOf(btn);if(!seg||seg.btns.length<2)return;
  var rects=seg.btns.map(function(b){var r=b.getBoundingClientRect();
   return{top:r.top,bottom:r.bottom,height:r.height}});
  var gap=seg.btns.length>1?Math.max(0,rects[1].top-rects[0].bottom):8;
  drag={btn:btn,rail:seg.rail,name:seg.name,btns:seg.btns,anchor:seg.anchor,
   from:seg.btns.indexOf(btn),to:seg.btns.indexOf(btn),rects:rects,gap:gap,
   startY:e.clientY,dy:0,active:false,pointerId:e.pointerId,pointerType:e.pointerType,timer:0};
  var d=drag;
  /* 触摸/笔：按住350ms进入拖动，短滑仍是竖栏滚动；鼠标：按住移动即拖 */
  if(e.pointerType!=="mouse")d.timer=setTimeout(function(){if(drag===d)beginDrag(d)},350);
 },true);
 document.addEventListener("pointermove",function(e){
  if(!drag||e.pointerId!==drag.pointerId)return;
  if(!drag.active){
   if(Math.abs(e.clientY-drag.startY)>10){
    if(drag.pointerType==="mouse")beginDrag(drag);
    else{clearTimeout(drag.timer);drag=null;return} /* 触摸滑动=滚竖栏，不抢 */
   }else return}
  e.preventDefault();
  moveDrag(drag,e.clientY);
  /* 拖到竖栏上下边自动滚动 */
  var rr=drag.rail.getBoundingClientRect();
  if(e.clientY<rr.top+46)drag.rail.scrollTop-=12;
  else if(e.clientY>rr.bottom-46)drag.rail.scrollTop+=12;
 },true);
 document.addEventListener("touchmove",function(e){
  if(drag&&drag.active)e.preventDefault()}, {passive:false,capture:true});
 function finish(e,commit){
  if(!drag||e.pointerId!==drag.pointerId)return;
  if(drag.active)e.preventDefault();
  endDrag(drag,commit)}
 document.addEventListener("pointerup",function(e){finish(e,true)},true);
 document.addEventListener("pointercancel",function(e){finish(e,false)},true);
 document.addEventListener("click",function(e){
  if(Date.now()<suppressClickUntil&&e.target.closest&&e.target.closest("#view .cart-rail button")){
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}},true);

 /* 竖栏「更多」：真实操作面板（修改人数/预结单/查询单/恢复竖栏默认顺序） */
 document.addEventListener("click",function(e){
  var more=e.target.closest?e.target.closest('[data-act="cart-rail-more"]'):null;
  if(more){e.preventDefault();e.stopPropagation();
   var tid=more.getAttribute("data-id")||"";
   if(typeof showModal==="function")showModal("<h2>更多</h2>"
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +'<button class="btn big" data-act="table-people" data-id="'+tid+'">修改人数</button>'
    +'<button class="btn big" data-act="print-bill">预结单</button>'
    +'<button class="btn big" data-act="print-query">查询单</button>'
    +'<button class="btn big" data-act="cart-rail-reset">恢复竖栏默认顺序</button>'
    +'</div><div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   return}
  var reset=e.target.closest?e.target.closest('[data-act="cart-rail-reset"]'):null;
  if(reset){e.preventDefault();e.stopPropagation();
   try{localStorage.removeItem(KEY)}catch(err){}
   if(typeof closeModal==="function")try{closeModal()}catch(err){}
   if(typeof render==="function")render();
   if(typeof toast==="function")toast("竖栏已恢复默认顺序")}
 },true);

 /* 竖栏「打包/折扣」：勾选菜优先，没勾整桌。打包菜行显示打包标，单据带★打包；
    折扣复用单品折扣计价（origPrice/itemDisc）与折扣权限，合计自动变 */
 function railTargets(t,skipGift){
  var sel=(typeof cartSelKeys==="function")?cartSelKeys(t):[];
  return (t.order||[]).filter(function(i){
   return i.status!=="returned"&&!(typeof cartFeeLine==="function"&&cartFeeLine(i))
    &&(!skipGift||!(typeof isGiftItem==="function"&&isGiftItem(i)))
    &&(!sel.length||sel.indexOf(i.key)>=0)})}
 function railTable(){
  return (typeof tableById==="function"&&typeof curTable!=="undefined")?tableById(curTable):null}
 document.addEventListener("click",function(e){
  var pk=e.target.closest?e.target.closest('[data-act="pack-order"]'):null;
  if(pk){e.preventDefault();e.stopPropagation();
   try{var t=railTable();if(!t){toast("先开台点菜");return}
    var targets=railTargets(t,false);
    if(!targets.length){toast("没有可打包的菜");return}
    var on=!targets.every(function(i){return i.pack});
    targets.forEach(function(i){if(on)i.pack=true;else delete i.pack});
    if(typeof log==="function")log(on?"打包":"取消打包",tableLabel(t)+" "+targets.length+"道");
    save();render();
    toast((on?("已打包 "+targets.length+" 道"):("已取消打包 "+targets.length+" 道"))
     +"（"+cartMixText(targets)+"）");
   }catch(err){toast("打包失败："+err.message)}
   return}
  var dc=e.target.closest?e.target.closest('[data-act="disc-order"]'):null;
  if(dc){e.preventDefault();e.stopPropagation();
   var t2=railTable();if(!t2){toast("先开台点菜");return}
   var selN=(typeof cartSelKeys==="function")?cartSelKeys(t2).length:0;
   if(!selN){toast("先勾选要打折的菜品");return}
   var tg=railTargets(t2,true);
   if(!tg.length){toast("勾选的菜不能打折");return}
   var reasons=[];
   try{reasons=(S.settings&&Array.isArray(S.settings.discReasons))?S.settings.discReasons:[]}catch(err){}
   showModal("<h2>折扣 · "+esc(tableLabel(t2))+"</h2>"
    +'<p class="muted">已勾选 '+selN+' 道（'+(typeof cartMixText==="function"?cartMixText(cartSelItems(t2)):"")
    +'），其中 '+tg.length+' 道单品打折'
    +(selN>tg.length?'；赠菜 '+(selN-tg.length)+' 道本来不收费、不打折':'')
    +'。待下单、已下单、已上菜都能打折；已退菜不打折</p>'
    +'<label class="f"><span>几折（自由输入，8=8折，8.8=8.8折）</span>'
    +'<input id="disc-order-v" type="number" step="0.1" min="0" max="10" placeholder="输入几折" style="height:56px;font-size:24px;text-align:center"></label>'
    +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">'
    +[9.5,9,8.5,8,7.5,7].map(function(v){
      return '<button class="btn" data-act="disc-order-fill" data-v="'+v+'">'+v+'折</button>'}).join("")
    +'</div>'
    +'<label class="f" style="margin-top:14px"><span>折扣理由（必须输入）</span>'
    +'<input id="disc-order-reason" type="text" maxlength="60" placeholder="输入理由，确认后自动保存"></label>'
    +(reasons.length?'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">'
      +reasons.map(function(r){
        return '<button class="btn" data-act="disc-reason-fill" data-v="'+esc(r)+'">'+esc(r)+'</button>'}).join("")
      +'</div>':"")
    +'<div class="foot"><button class="btn" data-act="disc-order-clear">取消折扣</button>'
    +'<button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="disc-order-do">确认折扣</button></div>');
   setTimeout(function(){var v=document.getElementById("disc-order-v");if(v)v.focus()},60);
   return}
  var df=e.target.closest?e.target.closest('[data-act="disc-order-fill"],[data-act="disc-reason-fill"]'):null;
  if(df){e.preventDefault();e.stopPropagation();
   var inp=document.getElementById(df.getAttribute("data-act")==="disc-order-fill"
    ?"disc-order-v":"disc-order-reason");
   if(inp){inp.value=df.getAttribute("data-v")||"";inp.focus()}
   return}
  var dd=e.target.closest?e.target.closest('[data-act="disc-order-do"],[data-act="disc-order-clear"]'):null;
  if(dd){e.preventDefault();e.stopPropagation();
   try{var t3=railTable();if(!t3)return;
    if(typeof permCan==="function"&&!permCan("op_discount")){
     toast("当前职务「"+currentRoleName()+"」没有折扣权限");return}
    var sel3=(typeof cartSelKeys==="function")?cartSelKeys(t3).length:0;
    if(!sel3){toast("先勾选要打折的菜品");return}
    var tg3=railTargets(t3,true);
    if(dd.getAttribute("data-act")==="disc-order-clear"){
     tg3.forEach(function(i){if(i.itemDisc&&i.origPrice)i.price=i.origPrice;delete i.itemDisc;delete i.discReason});
     if(typeof log==="function")log("取消折扣",tableLabel(t3)+" "+tg3.length+"道");
     closeModal();save();render();toast("已取消折扣，恢复原价");return}
    var vv=parseFloat((document.getElementById("disc-order-v")||{}).value);
    if(isNaN(vv)||vv<=0||vv>10){toast("输入几折，如 8 就是 8 折");
     var vi=document.getElementById("disc-order-v");if(vi)vi.focus();return}
    var reason=String((document.getElementById("disc-order-reason")||{}).value||"").trim();
    if(!reason){toast("必须输入折扣理由");
     var ri=document.getElementById("disc-order-reason");if(ri)ri.focus();return}
    var amt=0;tg3.forEach(function(i){
     var orig=i.origPrice||i.price;amt+=Math.round(orig*i.qty*(1-vv/10)*100)/100});
    if(typeof discRoundCheck==="function"){
     var msg=discRoundCheck(vv*10,Math.round(amt*100)/100,0,0);
     if(msg){toast(msg);return}}
    tg3.forEach(function(i){
     if(!i.origPrice)i.origPrice=i.price;
     if(vv>=10){i.price=i.origPrice;delete i.itemDisc}
     else{i.itemDisc=vv;i.discReason=reason;i.price=Math.round(i.origPrice*vv/10*100)/100}});
    try{if(!S.settings)S.settings={};
     var rs=Array.isArray(S.settings.discReasons)?S.settings.discReasons:[];
     rs=[reason].concat(rs.filter(function(r){return r!==reason})).slice(0,20);
     S.settings.discReasons=rs}catch(err){}
    if(typeof opLog==="function")opLog((t3.waiter)||"收银台（老板）",t3.waiter?"服务员":"老板","打折",
     t3.name,Math.round(amt*100)/100,tg3.length+"道 "+vv+"折 理由："+reason);
    if(typeof log==="function")log("折扣",tableLabel(t3)+" "+tg3.length+"道 "+vv+"折 理由："+reason);
    closeModal();save();render();
    toast(tg3.length+" 道已打 "+vv+" 折");
   }catch(err){toast("折扣失败："+err.message)}
   return}
 },true);

 /* 竖栏「补打」：点开可选补打后厨单 / 客看单，走原打印队列 */
 document.addEventListener("click",function(e){
  var rp=e.target.closest?e.target.closest('[data-act="reprint-order"]'):null;
  if(rp){e.preventDefault();e.stopPropagation();
   var t=railTable();if(!t){toast("先开台点菜");return}
   showModal("<h2>补打 · "+esc(tableLabel(t))+"</h2>"
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +'<button class="btn big" data-act="reprint-kitchen">补打后厨单</button>'
    +'<button class="btn big" data-act="reprint-guest">补打客看单</button>'
    +'</div><div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   return}
  var rk=e.target.closest?e.target.closest('[data-act="reprint-kitchen"]'):null;
  if(rk){e.preventDefault();e.stopPropagation();
   try{var t2=railTable();if(!t2)return;
    var sel=(typeof cartSelKeys==="function")?cartSelKeys(t2):[];
    var items=(t2.order||[]).filter(function(i){
     return cartSentLike(i)&&(!sel.length||sel.indexOf(i.key)>=0)});
    var skipNew=sel.length?cartSelItems(t2).filter(function(i){return !cartSentLike(i)}).length:0;
    if(!items.length){toast(skipNew?"勾选的都是待下单，还没送厨不能补打后厨单，先点送单":"没有已下单的菜可补打后厨单");return}
    var ps=(typeof ensurePrintSettings==="function")?ensurePrintSettings():{};
    var groups={};
    if(ps.splitKitchen)items.forEach(function(i){
     var d=(typeof dishById==="function")?dishById(i.dishId):null;
     var cat=(d&&(d.station||d.cat))||i.cat||"其他";
     (groups[cat]=groups[cat]||[]).push(i)});
    else groups[""]=items.slice();
    var names=[];
    Object.keys(groups).forEach(function(cat){
     var job=enqueuePrint(tableLabel(t2)+" 补打后厨单"+(cat?" · "+cat:""),
      kitchenTicketText(t2,groups[cat],"kitchen",cat)+"\n补打",
      "厨房",t2.area,{ticketType:"kitchen",cat:cat||undefined});
     if(job&&job.printerName&&names.indexOf(job.printerName)<0)names.push(job.printerName)});
    if(typeof log==="function")log("补打后厨单",tableLabel(t2)+" "+items.length+"道");
    closeModal();
    toast((names.length&&names[0]!=="无打印机"
     ?"补打后厨单已送打印机（"+names.join("、")+"）"
     :"补打后厨单没找到打印机，已进补打队列")
     +(skipNew?"；待下单 "+skipNew+" 道还没送厨、没补打":""));
   }catch(err){toast("补打失败："+err.message)}
   return}
  var rg=e.target.closest?e.target.closest('[data-act="reprint-guest"]'):null;
  if(rg){e.preventDefault();e.stopPropagation();
   try{var t3=railTable();if(!t3)return;
    if(typeof syncPerPersonFees==="function")syncPerPersonFees(t3);
    var job2=enqueuePrint("补打客看单 "+tableLabel(t3),
     guestTicketText(t3,"guest"),"前台",t3.area||"",{ticketType:"guest"});
    if(typeof log==="function")log("补打客看单",tableLabel(t3));
    closeModal();
    toast(job2&&job2.printerName&&job2.printerName!=="无打印机"
     ?"补打客看单已送打印机（"+job2.printerName+"）"
     :"补打客看单没找到打印机，已进补打队列");
   }catch(err){toast("补打失败："+err.message)}
   return}
 },true);
 document.addEventListener("contextmenu",function(e){
  if(e.target.closest&&e.target.closest("#view .cart-rail button"))e.preventDefault()},true);
})();
