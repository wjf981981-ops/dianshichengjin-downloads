/* 点食成金补丁层 patch-18-dscj-cart-rail-drag-js.js（原 index.html 79890 行，须在主脚本后按序加载） */
function __fsc102346(__fsL102344){
__fsL102344.dy=(__fsL102344.y-__fsL102344.d.startY);
__fsL102344.first=(__fsL102344.d.rects[0]);__fsL102344.last=(__fsL102344.d.rects[__fsL102344.d.rects.length-1]);__fsL102344.mine=(__fsL102344.d.rects[__fsL102344.d.from]);
__fsL102344.dy=Math.max(__fsL102344.first.top-__fsL102344.mine.top,Math.min(__fsL102344.last.bottom-__fsL102344.mine.bottom,__fsL102344.dy));
__fsL102344.d.dy=__fsL102344.dy;
__fsL102344.d.btn.style.transform="translateY("+__fsL102344.dy+"px)";
__fsL102344.center=(__fsL102344.mine.top+__fsL102344.mine.height/2+__fsL102344.dy);__fsL102344.to=(__fsL102344.d.from);
__fsL102344.d.rects.forEach(function(r,i){
   if(i<__fsL102344.d.from&&__fsL102344.center<r.top+r.height/2&&__fsL102344.to>i)__fsL102344.to=i;
   if(i>__fsL102344.d.from&&__fsL102344.center>r.top+r.height/2&&__fsL102344.to<i)__fsL102344.to=i});
__fsL102344.d.to=__fsL102344.to;
__fsL102344.shift=(__fsL102344.mine.height+__fsL102344.d.gap);
}
function __fsc102347(__fsL102344){
__fsL102344.d.btns.forEach(function(b,i){
   if(b===__fsL102344.d.btn)return;
   var t=0;
   if(__fsL102344.d.from<__fsL102344.to&&i>__fsL102344.d.from&&i<=__fsL102344.to)t=-__fsL102344.shift;
   if(__fsL102344.d.from>__fsL102344.to&&i>=__fsL102344.to&&i<__fsL102344.d.from)t=__fsL102344.shift;
   b.style.transform=t?"translateY("+t+"px)":""})
}
function __fsd102345(Lup,__this,__args,d,y){var __fsL102344={__up:Lup,__this:__this,__args:__args};__fsL102344.d=d;__fsL102344.y=y;var __hs=[__fsc102346,__fsc102347];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102344);if(__o&&__o.__r)return __o.v}}
function __fsc102348(__fsL102344){
__fsL102344.loadOrder=function loadOrder(){try{var o=JSON.parse(localStorage.getItem(__fsL102344.KEY)||"null");
  if(o&&typeof o==="object")return{dish:Array.isArray(o.dish)?o.dish:[],whole:Array.isArray(o.whole)?o.whole:[]}}catch(e){}
  return{dish:[],whole:[]}};
__fsL102344.saveOrder=function saveOrder(o){try{localStorage.setItem(__fsL102344.KEY,JSON.stringify(o))}catch(e){}};
__fsL102344.btnId=function btnId(b){var a=b.getAttribute("data-act")||"";var k=b.getAttribute("data-kind");
  return k?a+":"+k:a};
__fsL102344.segments=function segments(rail){
  var kids=[].slice.call(rail.children),sep=null,i;
  for(i=0;i<kids.length;i++)if(kids[i].classList&&kids[i].classList.contains("cart-rail-sep"))sep=kids[i];
  if(!sep)return[{name:"whole",btns:kids.filter(function(x){return x.tagName==="BUTTON"}),anchor:null}];
  var dish=[],whole=[],seen=false;
  kids.forEach(function(x){if(x===sep){seen=true;return}
   if(x.tagName!=="BUTTON")return;(seen?whole:dish).push(x)});
  return[{name:"dish",btns:dish,anchor:sep},{name:"whole",btns:whole,anchor:null}]};
}
function __fsc102349(__fsL102344){
__fsL102344.applyOrder=function applyOrder(rail){
  if(!rail||rail.getAttribute("data-rail-dragging")==="1")return;
  var order=__fsL102344.loadOrder();
  __fsL102344.segments(rail).forEach(function(seg){
   var saved=order[seg.name];if(!saved.length)return;
   var rank={};saved.forEach(function(id,i){rank[id]=i});
   var sorted=seg.btns.slice().sort(function(a,b){
    var ra=rank[__fsL102344.btnId(a)],rb=rank[__fsL102344.btnId(b)];
    if(ra==null&&rb==null)return seg.btns.indexOf(a)-seg.btns.indexOf(b);
    if(ra==null)return 1;if(rb==null)return -1;return ra-rb});
   var same=sorted.every(function(b,i){return b===seg.btns[i]});
   if(same)return;
   sorted.forEach(function(b){if(seg.anchor)rail.insertBefore(b,seg.anchor);else rail.appendChild(b)});
  })};
__fsL102344.applyAll=function applyAll(){document.querySelectorAll("#view .cart-rail").forEach(__fsL102344.applyOrder)};
__fsL102344.segOf=function segOf(btn){var rail=btn.closest(".cart-rail");if(!rail)return null;
  var segs=__fsL102344.segments(rail);
  for(__fsL102344.i=(0);__fsL102344.i<segs.length;__fsL102344.i++)if(segs[__fsL102344.i].btns.indexOf(btn)>=0)
   return{rail:rail,name:segs[__fsL102344.i].name,btns:segs[__fsL102344.i].btns,anchor:segs[__fsL102344.i].anchor};
  return null};
}
function __fsc102350(__fsL102344){
__fsL102344.beginDrag=function beginDrag(d){
  d.active=true;d.btn.classList.add("rail-dragging");
  d.rail.setAttribute("data-rail-dragging","1");
  document.body.classList.add("rail-drag-on");
  d.btns.forEach(function(b){if(b!==d.btn)b.classList.add("rail-shift")});
  try{d.btn.setPointerCapture(d.pointerId)}catch(e){}
  if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}};
__fsL102344.moveDrag=function moveDrag(d,y){return __fsd102345(__fsL102344,this,arguments,d,y)};
__fsL102344.endDrag=function endDrag(d,commit){
  clearTimeout(d.timer);
  d.btn.classList.remove("rail-dragging");
  d.btn.style.transform="";
  d.btns.forEach(function(b){b.classList.remove("rail-shift");b.style.transform=""});
  d.rail.removeAttribute("data-rail-dragging");
  document.body.classList.remove("rail-drag-on");
  if(d.active&&commit&&d.to!==d.from){
   var order=d.btns.slice();order.splice(d.from,1);order.splice(d.to,0,d.btn);
   order.forEach(function(b){if(d.anchor)d.rail.insertBefore(b,d.anchor);else d.rail.appendChild(b)});
   var saved=__fsL102344.loadOrder();
   /* 保存整组顺序；当前没出现的按钮（如口味未配置）保留原相对位置在后面，不丢失 */
   var ids=order.map(__fsL102344.btnId);
   (saved[d.name]||[]).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id)});
   saved[d.name]=ids;__fsL102344.saveOrder(saved);
   __fsL102344.suppressClickUntil=Date.now()+400;
  }else if(d.active){__fsL102344.suppressClickUntil=Date.now()+400}
  __fsL102344.drag=null};
}
function __fsc102351(__fsL102344){
__fsL102344.finish=function finish(e,commit){
  if(!__fsL102344.drag||e.pointerId!==__fsL102344.drag.pointerId)return;
  if(__fsL102344.drag.active)e.preventDefault();
  __fsL102344.endDrag(__fsL102344.drag,commit)};
__fsL102344.railTargets=function railTargets(t,skipGift){
  var sel=(typeof cartSelKeys==="function")?cartSelKeys(t):[];
  return (t.order||[]).filter(function(i){
   return i.status!=="returned"&&!(typeof cartFeeLine==="function"&&cartFeeLine(i))
    &&(!skipGift||!(typeof isGiftItem==="function"&&isGiftItem(i)))
    &&(!sel.length||sel.indexOf(i.key)>=0)})};
__fsL102344.railTable=function railTable(){
  return (typeof tableById==="function"&&typeof curTable!=="undefined")?tableById(curTable):null};
}
function __fsc102354(__fsL102344){
__fsL102344.t3=(__fsL102344.__up.railTable());
if(!__fsL102344.t3)return {__r:1,v:undefined};
if(typeof permCan==="function"&&!permCan("op_discount")){
     toast("当前职务「"+currentRoleName()+"」没有折扣权限");return {__r:1,v:undefined};}
__fsL102344.sel3=((typeof cartSelKeys==="function")?cartSelKeys(__fsL102344.t3).length:0);
if(!__fsL102344.sel3){toast("先勾选要打折的菜品");return {__r:1,v:undefined};}
__fsL102344.tg3=(__fsL102344.__up.railTargets(__fsL102344.t3,true));
if(__fsL102344.dd.getAttribute("data-act")==="disc-order-clear"){
     __fsL102344.tg3.forEach(function(i){if(i.itemDisc&&i.origPrice)i.price=i.origPrice;delete i.itemDisc;delete i.discReason});
     if(typeof log==="function")log("取消折扣",tableLabel(__fsL102344.t3)+" "+__fsL102344.tg3.length+"道");
     closeModal();save();render();toast("已取消折扣，恢复原价");return {__r:1,v:undefined};}
__fsL102344.vv=(parseFloat((document.getElementById("disc-order-v")||{}).value));
}
function __fsc102355(__fsL102344){
if(isNaN(__fsL102344.vv)||__fsL102344.vv<=0||__fsL102344.vv>10){toast("输入几折，如 8 就是 8 折");
     __fsL102344.vi=(document.getElementById("disc-order-v"));if(__fsL102344.vi)__fsL102344.vi.focus();return {__r:1,v:undefined};}
__fsL102344.reason=(String((document.getElementById("disc-order-reason")||{}).value||"").trim());
if(!__fsL102344.reason){toast("必须输入折扣理由");
     __fsL102344.ri=(document.getElementById("disc-order-reason"));if(__fsL102344.ri)__fsL102344.ri.focus();return {__r:1,v:undefined};}
__fsL102344.amt=(0);
__fsL102344.tg3.forEach(function(i){
     var orig=i.origPrice||i.price;__fsL102344.amt+=Math.round(orig*i.qty*(1-__fsL102344.vv/10)*100)/100});
if(typeof discRoundCheck==="function"){
     __fsL102344.msg=(discRoundCheck(__fsL102344.vv*10,Math.round(__fsL102344.amt*100)/100,0,0));
     if(__fsL102344.msg){toast(__fsL102344.msg);return {__r:1,v:undefined};}}
}
function __fsc102356(__fsL102344){
__fsL102344.tg3.forEach(function(i){
     if(!i.origPrice)i.origPrice=i.price;
     if(__fsL102344.vv>=10){i.price=i.origPrice;delete i.itemDisc}
     else{i.itemDisc=__fsL102344.vv;i.discReason=__fsL102344.reason;i.price=Math.round(i.origPrice*__fsL102344.vv/10*100)/100}});
try{if(!S.settings)S.settings={};
     __fsL102344.rs=(Array.isArray(S.settings.discReasons)?S.settings.discReasons:[]);
     __fsL102344.rs=[__fsL102344.reason].concat(__fsL102344.rs.filter(function(r){return r!==__fsL102344.reason})).slice(0,20);
     S.settings.discReasons=__fsL102344.rs}catch(err){}
if(typeof opLog==="function")opLog((__fsL102344.t3.waiter)||"收银台（老板）",__fsL102344.t3.waiter?"服务员":"老板","打折",
     __fsL102344.t3.name,Math.round(__fsL102344.amt*100)/100,__fsL102344.tg3.length+"道 "+__fsL102344.vv+"折 理由："+__fsL102344.reason);
if(typeof log==="function")log("折扣",tableLabel(__fsL102344.t3)+" "+__fsL102344.tg3.length+"道 "+__fsL102344.vv+"折 理由："+__fsL102344.reason);
closeModal();
save();
render();
toast(__fsL102344.tg3.length+" 道已打 "+__fsL102344.vv+" 折");
}
function __fsc102359(__fsL102344){
toast("折扣失败："+__fsL102344.err.message)
}
function __fsc102361(__fsL102344){
__fsL102344.e.preventDefault();
__fsL102344.e.stopPropagation();
try{var __fso102357=__fsc102354(__fsL102344);if(!__fso102357)__fso102357=__fsc102355(__fsL102344);if(!__fso102357)__fso102357=__fsc102356(__fsL102344);if(__fso102357&&(__fso102357.__r||__fso102357.__b||__fso102357.__c))return __fso102357;}catch(__fse102358){__fsL102344.err=__fse102358;var __fso102360=__fsc102359(__fsL102344);if(__fso102360&&(__fso102360.__r||__fso102360.__b||__fso102360.__c))return __fso102360;}
return {__r:1,v:undefined};
}
function __fsc102363(__fsL102344){
__fsL102344.pk=(__fsL102344.e.target.closest?__fsL102344.e.target.closest('[data-act="pack-order"]'):null);
if(__fsL102344.pk){__fsL102344.e.preventDefault();__fsL102344.e.stopPropagation();
   try{__fsL102344.t=(__fsL102344.__up.railTable());if(!__fsL102344.t){toast("先开台点菜");return {__r:1,v:undefined};}
    __fsL102344.targets=(__fsL102344.__up.railTargets(__fsL102344.t,false));
    if(!__fsL102344.targets.length){toast("没有可打包的菜");return {__r:1,v:undefined};}
    __fsL102344.on=(!__fsL102344.targets.every(function(i){return i.pack}));
    __fsL102344.targets.forEach(function(i){if(__fsL102344.on)i.pack=true;else delete i.pack});
    if(typeof log==="function")log(__fsL102344.on?"打包":"取消打包",tableLabel(__fsL102344.t)+" "+__fsL102344.targets.length+"道");
    save();render();
    toast((__fsL102344.on?("已打包 "+__fsL102344.targets.length+" 道"):("已取消打包 "+__fsL102344.targets.length+" 道"))
     +"（"+cartMixText(__fsL102344.targets)+"）");
   }catch(err){toast("打包失败："+err.message)}
   return {__r:1,v:undefined};}
__fsL102344.dc=(__fsL102344.e.target.closest?__fsL102344.e.target.closest('[data-act="disc-order"]'):null);
}
function __fsc102364(__fsL102344){
if(__fsL102344.dc){__fsL102344.e.preventDefault();__fsL102344.e.stopPropagation();
   __fsL102344.t2=(__fsL102344.__up.railTable());if(!__fsL102344.t2){toast("先开台点菜");return {__r:1,v:undefined};}
   __fsL102344.selN=((typeof cartSelKeys==="function")?cartSelKeys(__fsL102344.t2).length:0);
   if(!__fsL102344.selN){toast("先勾选要打折的菜品");return {__r:1,v:undefined};}
   __fsL102344.tg=(__fsL102344.__up.railTargets(__fsL102344.t2,true));
   if(!__fsL102344.tg.length){toast("勾选的菜不能打折");return {__r:1,v:undefined};}
   __fsL102344.reasons=([]);
   try{__fsL102344.reasons=(S.settings&&Array.isArray(S.settings.discReasons))?S.settings.discReasons:[]}catch(err){}
   showModal("<h2>折扣 · "+esc(tableLabel(__fsL102344.t2))+"</h2>"
    +'<p class="muted">已勾选 '+__fsL102344.selN+' 道（'+(typeof cartMixText==="function"?cartMixText(cartSelItems(__fsL102344.t2)):"")
    +'），其中 '+__fsL102344.tg.length+' 道单品打折'
    +(__fsL102344.selN>__fsL102344.tg.length?'；赠菜 '+(__fsL102344.selN-__fsL102344.tg.length)+' 道本来不收费、不打折':'')
    +'。待下单、已下单、已上菜都能打折；已退菜不打折</p>'
    +'<label class="f"><span>几折（自由输入，8=8折，8.8=8.8折）</span>'
    +'<input id="disc-order-v" type="number" step="0.1" min="0" max="10" placeholder="输入几折" style="height:56px;font-size:24px;text-align:center"></label>'
    +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">'
    +[9.5,9,8.5,8,7.5,7].map(function(v){
      return '<button class="btn" data-act="disc-order-fill" data-v="'+v+'">'+v+'折</button>'}).join("")
    +'</div>'
    +'<label class="f" style="margin-top:14px"><span>折扣理由（必须输入）</span>'
    +'<input id="disc-order-reason" type="text" maxlength="60" placeholder="输入理由，确认后自动保存"></label>'
    +(__fsL102344.reasons.length?'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">'
      +__fsL102344.reasons.map(function(r){
        return '<button class="btn" data-act="disc-reason-fill" data-v="'+esc(r)+'">'+esc(r)+'</button>'}).join("")
      +'</div>':"")
    +'<div class="foot"><button class="btn" data-act="disc-order-clear">取消折扣</button>'
    +'<button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="disc-order-do">确认折扣</button></div>');
   setTimeout(function(){var v=document.getElementById("disc-order-v");if(v)v.focus()},60);
   return {__r:1,v:undefined};}
__fsL102344.df=(__fsL102344.e.target.closest?__fsL102344.e.target.closest('[data-act="disc-order-fill"],[data-act="disc-reason-fill"]'):null);
if(__fsL102344.df){__fsL102344.e.preventDefault();__fsL102344.e.stopPropagation();
   __fsL102344.inp=(document.getElementById(__fsL102344.df.getAttribute("data-act")==="disc-order-fill"
    ?"disc-order-v":"disc-order-reason"));
   if(__fsL102344.inp){__fsL102344.inp.value=__fsL102344.df.getAttribute("data-v")||"";__fsL102344.inp.focus()}
   return {__r:1,v:undefined};}
__fsL102344.dd=(__fsL102344.e.target.closest?__fsL102344.e.target.closest('[data-act="disc-order-do"],[data-act="disc-order-clear"]'):null);
}
function __fsc102365(__fsL102344){
if(__fsL102344.dd){var __fso102362=__fsc102361(__fsL102344);if(__fso102362&&(__fso102362.__r||__fso102362.__b||__fso102362.__c))return __fso102362;}
}
function __fsd102353(Lup,__this,__args,e){var __fsL102344={__up:Lup,__this:__this,__args:__args};__fsL102344.e=e;var __hs=[__fsc102363,__fsc102364,__fsc102365];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102344);if(__o&&__o.__r)return __o.v}}
function __fsp102352(__fsL102344){return (function (e){return __fsd102353(__fsL102344,this,arguments,e)})}
function __fsc102368(__fsL102344){
__fsL102344.t2=(__fsL102344.__up.railTable());
if(!__fsL102344.t2)return {__r:1,v:undefined};
__fsL102344.sel=((typeof cartSelKeys==="function")?cartSelKeys(__fsL102344.t2):[]);
__fsL102344.items=((__fsL102344.t2.order||[]).filter(function(i){
     return cartSentLike(i)&&(!__fsL102344.sel.length||__fsL102344.sel.indexOf(i.key)>=0)}));
__fsL102344.skipNew=(__fsL102344.sel.length?cartSelItems(__fsL102344.t2).filter(function(i){return !cartSentLike(i)}).length:0);
if(!__fsL102344.items.length){toast(__fsL102344.skipNew?"勾选的都是待下单，还没送厨不能补打后厨单，先点送单":"没有已下单的菜可补打后厨单");return {__r:1,v:undefined};}
__fsL102344.ps=((typeof ensurePrintSettings==="function")?ensurePrintSettings():{});
__fsL102344.groups=({});
if(__fsL102344.ps.splitKitchen)__fsL102344.items.forEach(function(i){
     var d=(typeof dishById==="function")?dishById(i.dishId):null;
     var cat=(d&&(d.station||d.cat))||i.cat||"其他";
     (__fsL102344.groups[cat]=__fsL102344.groups[cat]||[]).push(i)});
    else __fsL102344.groups[""]=__fsL102344.items.slice();
__fsL102344.names=([]);
}
function __fsc102369(__fsL102344){
Object.keys(__fsL102344.groups).forEach(function(cat){
     var job=enqueuePrint(tableLabel(__fsL102344.t2)+" 补打后厨单"+(cat?" · "+cat:""),
      kitchenTicketText(__fsL102344.t2,__fsL102344.groups[cat],"kitchen",cat)+"\n补打",
      "厨房",__fsL102344.t2.area,{ticketType:"kitchen",cat:cat||undefined});
     if(job&&job.printerName&&__fsL102344.names.indexOf(job.printerName)<0)__fsL102344.names.push(job.printerName)});
if(typeof log==="function")log("补打后厨单",tableLabel(__fsL102344.t2)+" "+__fsL102344.items.length+"道");
closeModal();
toast((__fsL102344.names.length&&__fsL102344.names[0]!=="无打印机"
     ?"补打后厨单已送打印机（"+__fsL102344.names.join("、")+"）"
     :"补打后厨单没找到打印机，已进补打队列")
     +(__fsL102344.skipNew?"；待下单 "+__fsL102344.skipNew+" 道还没送厨、没补打":""));
}
function __fsc102372(__fsL102344){
toast("补打失败："+__fsL102344.err.message)
}
function __fsc102374(__fsL102344){
__fsL102344.e.preventDefault();
__fsL102344.e.stopPropagation();
try{var __fso102370=__fsc102368(__fsL102344);if(!__fso102370)__fso102370=__fsc102369(__fsL102344);if(__fso102370&&(__fso102370.__r||__fso102370.__b||__fso102370.__c))return __fso102370;}catch(__fse102371){__fsL102344.err=__fse102371;var __fso102373=__fsc102372(__fsL102344);if(__fso102373&&(__fso102373.__r||__fso102373.__b||__fso102373.__c))return __fso102373;}
return {__r:1,v:undefined};
}
function __fsc102376(__fsL102344){
__fsL102344.rp=(__fsL102344.e.target.closest?__fsL102344.e.target.closest('[data-act="reprint-order"]'):null);
if(__fsL102344.rp){__fsL102344.e.preventDefault();__fsL102344.e.stopPropagation();
   __fsL102344.t=(__fsL102344.__up.railTable());if(!__fsL102344.t){toast("先开台点菜");return {__r:1,v:undefined};}
   showModal("<h2>补打 · "+esc(tableLabel(__fsL102344.t))+"</h2>"
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
    +'<button class="btn big" data-act="reprint-kitchen">补打后厨单</button>'
    +'<button class="btn big" data-act="reprint-guest">补打客看单</button>'
    +'</div><div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   return {__r:1,v:undefined};}
__fsL102344.rk=(__fsL102344.e.target.closest?__fsL102344.e.target.closest('[data-act="reprint-kitchen"]'):null);
if(__fsL102344.rk){var __fso102375=__fsc102374(__fsL102344);if(__fso102375&&(__fso102375.__r||__fso102375.__b||__fso102375.__c))return __fso102375;}
__fsL102344.rg=(__fsL102344.e.target.closest?__fsL102344.e.target.closest('[data-act="reprint-guest"]'):null);
}
function __fsc102377(__fsL102344){
if(__fsL102344.rg){__fsL102344.e.preventDefault();__fsL102344.e.stopPropagation();
   try{__fsL102344.t3=(__fsL102344.__up.railTable());if(!__fsL102344.t3)return {__r:1,v:undefined};
    if(typeof syncPerPersonFees==="function")syncPerPersonFees(__fsL102344.t3);
    __fsL102344.job2=(enqueuePrint("补打客看单 "+tableLabel(__fsL102344.t3),
     guestTicketText(__fsL102344.t3,"guest"),"前台",__fsL102344.t3.area||"",{ticketType:"guest"}));
    if(typeof log==="function")log("补打客看单",tableLabel(__fsL102344.t3));
    closeModal();
    toast(__fsL102344.job2&&__fsL102344.job2.printerName&&__fsL102344.job2.printerName!=="无打印机"
     ?"补打客看单已送打印机（"+__fsL102344.job2.printerName+"）"
     :"补打客看单没找到打印机，已进补打队列");
   }catch(err){toast("补打失败："+err.message)}
   return {__r:1,v:undefined};}
}
function __fsd102367(Lup,__this,__args,e){var __fsL102344={__up:Lup,__this:__this,__args:__args};__fsL102344.e=e;var __hs=[__fsc102376,__fsc102377];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102344);if(__o&&__o.__r)return __o.v}}
function __fsp102366(__fsL102344){return (function (e){return __fsd102367(__fsL102344,this,arguments,e)})}
function __fsc102378(__fsL102344){
__fsL102344.KEY=("dscj-cart-rail-order");
__fsL102344.applying=(false);
new MutationObserver(function(){if(__fsL102344.applying)return;__fsL102344.applying=true;
  try{__fsL102344.applyAll()}catch(e){}__fsL102344.applying=false})
  .observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
__fsL102344.applyAll();
__fsL102344.drag=(null);__fsL102344.suppressClickUntil=(0);
document.addEventListener("pointerdown",function(e){
  var btn=e.target.closest?e.target.closest("#view .cart-rail button"):null;
  if(!btn||e.button>0&&e.pointerType==="mouse")return;
  var seg=__fsL102344.segOf(btn);if(!seg||seg.btns.length<2)return;
  var rects=seg.btns.map(function(b){var r=b.getBoundingClientRect();
   return{top:r.top,bottom:r.bottom,height:r.height}});
  var gap=seg.btns.length>1?Math.max(0,rects[1].top-rects[0].bottom):8;
  __fsL102344.drag={btn:btn,rail:seg.rail,name:seg.name,btns:seg.btns,anchor:seg.anchor,
   from:seg.btns.indexOf(btn),to:seg.btns.indexOf(btn),rects:rects,gap:gap,
   startY:e.clientY,dy:0,active:false,pointerId:e.pointerId,pointerType:e.pointerType,timer:0};
  var d=__fsL102344.drag;
  /* 触摸/笔：按住350ms进入拖动，短滑仍是竖栏滚动；鼠标：按住移动即拖 */
  if(e.pointerType!=="mouse")d.timer=setTimeout(function(){if(__fsL102344.drag===d)__fsL102344.beginDrag(d)},350);
 },true);
}
function __fsc102379(__fsL102344){
document.addEventListener("pointermove",function(e){
  if(!__fsL102344.drag||e.pointerId!==__fsL102344.drag.pointerId)return;
  if(!__fsL102344.drag.active){
   if(Math.abs(e.clientY-__fsL102344.drag.startY)>10){
    if(__fsL102344.drag.pointerType==="mouse")__fsL102344.beginDrag(__fsL102344.drag);
    else{clearTimeout(__fsL102344.drag.timer);__fsL102344.drag=null;return} /* 触摸滑动=滚竖栏，不抢 */
   }else return}
  e.preventDefault();
  __fsL102344.moveDrag(__fsL102344.drag,e.clientY);
  /* 拖到竖栏上下边自动滚动 */
  var rr=__fsL102344.drag.rail.getBoundingClientRect();
  if(e.clientY<rr.top+46)__fsL102344.drag.rail.scrollTop-=12;
  else if(e.clientY>rr.bottom-46)__fsL102344.drag.rail.scrollTop+=12;
 },true);
document.addEventListener("touchmove",function(e){
  if(__fsL102344.drag&&__fsL102344.drag.active)e.preventDefault()}, {passive:false,capture:true});
document.addEventListener("pointerup",function(e){__fsL102344.finish(e,true)},true);
document.addEventListener("pointercancel",function(e){__fsL102344.finish(e,false)},true);
document.addEventListener("click",function(e){
  if(Date.now()<__fsL102344.suppressClickUntil&&e.target.closest&&e.target.closest("#view .cart-rail button")){
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}},true);
}
function __fsc102380(__fsL102344){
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
   try{localStorage.removeItem(__fsL102344.KEY)}catch(err){}
   if(typeof closeModal==="function")try{closeModal()}catch(err){}
   if(typeof render==="function")render();
   if(typeof toast==="function")toast("竖栏已恢复默认顺序")}
 },true);
void((document).addEventListener(("click"),__fsp102352(__fsL102344),(true)));
void((document).addEventListener(("click"),__fsp102366(__fsL102344),(true)));
document.addEventListener("contextmenu",function(e){
  if(e.target.closest&&e.target.closest("#view .cart-rail button"))e.preventDefault()},true);
}
(function (){var __fsL102344={__this:this,__args:arguments};var __hs=[__fsc102348,__fsc102349,__fsc102350,__fsc102351,__fsc102378,__fsc102379,__fsc102380];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102344);if(__o&&__o.__r)return __o.v}})();
