function __fsc100450(__fsL100420){
__fsL100420.rtQtyDo=function rtQtyDo(){
 var it=__fsL100420.rtLine(__fsL100420._rtLine.key);if(!it)return;
 var v=parseInt((document.getElementById("rt-qty-in")||{}).value,10);
 if(!(v>0)){toast("数量填 1 以上");return}
 it.qty=Math.min(__fsL100420.rtCfg().qtyMax,v);
 save();closeModal();render();toast(it.name+" 数量 "+it.qty)};
__fsL100420.rtPriceOpen=function rtPriceOpen(key){
 var it=__fsL100420.rtLine(key);if(!it)return;__fsL100420._rtLine={key:key};
 var can=__fsL100420.rtCanPrice();
 showModal("<h2>改价 · "+esc(it.name)+"</h2>"
  +'<div class="row" style="align-items:center;gap:10px">'
  +'<span>原价 <b class="money">'+money(it.basePrice!=null?it.basePrice:it.price)+'</b></span>'
  +'<span>现价 <b class="money">'+money(it.price)+'</b></span>'
  +(can?'<span class="badge b-free">店长权限</span>'
       :'<span class="badge" style="background:#fee4e2;color:#b42318">需店长权限</span>')
  +'</div>'
  +'<label class="f" style="margin-top:12px"><span>新单价（元）</span>'
  +'<input id="rt-price-in" type="number" min="0" step="0.01" value="'+it.price
  +'" aria-label="新单价" style="height:56px;font-size:24px"'+(can?"":" disabled")+'></label>'
  +'<label class="f"><span>改价原因</span><select id="rt-price-reason"'+(can?"":" disabled")+'>'
  +["临期","破损","标价错误","促销","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +(can?"":'<div class="rt-missing">当前账号没有改价权限，请店长登录后改价</div>')
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-rt-act="price-do"'+(can?"":" disabled")+'>确认改价</button></div>')};
}
function __fsc100451(__fsL100420){
__fsL100420.rtPriceDo=function rtPriceDo(){
 if(!__fsL100420.rtCanPrice()){toast("没有改价权限，请店长登录");return}
 var it=__fsL100420.rtLine(__fsL100420._rtLine.key);if(!it)return;
 var v=parseFloat((document.getElementById("rt-price-in")||{}).value);
 if(!(v>=0)||!isFinite(v)){toast("新单价填 0 或正数");return}
 v=__fsL100420.rtR2(v);
 var reason=(document.getElementById("rt-price-reason")||{}).value||"其他";
 var from=it.price;
 it.retailPriceChange={from:from,to:v,reason:reason,
  by:(typeof loginPersonName==="function"&&loginPersonName())||"",
  at:new Date().toLocaleString("zh-CN",{hour12:false})};
 it.price=v;it.priceLabel="改价·"+reason;
 log("零售改价",it.name+" "+money(from)+"→"+money(v)+" · "+reason);
 save();closeModal();render();
 toast(it.name+" 已改价 "+money(v)+"（"+reason+"）")};
}
function __fsc100452(__fsL100420){
__fsL100420.rtBagAdd=function rtBagAdd(size){
 var c=__fsL100420.rtCfg();
 var price=size==="小"?c.bagSmall:size==="大"?c.bagLarge:c.bagMid;
 var name="购物袋（"+size+"）";
 var ex=(S.fastCart||[]).filter(function(i){
  return i.name===name&&i.status==="new"&&i.price===price})[0];
 if(ex)ex.qty++;
 else S.fastCart.push({key:uid("i"),dishId:"",name:name,price:price,
  basePrice:price,qty:1,note:"购物袋",status:"new",weight:0,retailBag:size});
 save();render();toast(name+" "+money(price)+" 已加入")};
__fsL100420.rtDecorate=function rtDecorate(){return __fsd100428(__fsL100420,this,arguments)};
__fsL100420.rtFindBills=function rtFindBills(q){return __fsd100436(__fsL100420,this,arguments,q)};
__fsL100420.rtBillRowsHtml=function rtBillRowsHtml(bills,mode){
 if(!bills.length)return '<div class="muted">没找到账单，核对单号再查</div>';
 return bills.map(function(b){
  return '<div class="card" style="margin-top:10px"><div class="row" style="align-items:center">'
   +'<b>'+esc(b.id)+'</b><span class="muted">'+esc(b.time||"")+' · '
   +esc(b.method||"")+(b.memberName?" · "+esc(b.memberName):"")+'</span>'
   +'<span class="grow"></span><b class="money">'+money(b.paid)+'</b>'
   +(b.voided?'<span class="badge" style="background:#fee4e2;color:#b42318">已退单</span>':"")
   +'</div>'
   +(b.items||[]).map(function(i,idx){
     var dis=i.status==="returned"||isGiftItem(i)||b.voided;
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
      +'<span class="grow">'+esc(i.name)
      +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
      +(i.status==="returned"?' <span class="muted">已退</span>':"")
      +'</span><span>x'+i.qty+'</span>'
      +'<span class="money" style="width:80px;text-align:right">'+money(i.price*i.qty)+'</span>'
      +(dis?"":mode==="exchange"
        ?'<button class="btn" data-rt-act="exchange-pick" data-id="'+b.id
         +'" data-idx="'+idx+'">换这件</button>'
        :'<button class="btn" data-rt-act="return-pick" data-id="'+b.id
         +'" data-idx="'+idx+'">退这件</button>')
      +'</div>'}).join("")
   +(b.voided?"":mode==="return"
     ?'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
      +' data-rt-act="return-all" data-id="'+b.id+'">整单退货</button></div>'
     :"")
   +'</div>'}).join("")};
__fsL100420.rtReturnOpen=function rtReturnOpen(){
 showModal("<h2>退货 · 输单号</h2>"
  +'<div class="row"><input id="rt-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-rt-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退货原因</span>'
  +'<select id="rt-ret-reason">'
  +["质量","破损","买错","过期","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="rtRetRes" style="margin-top:6px">'
  +__fsL100420.rtBillRowsHtml(__fsL100420.rtFindBills(""),"return")+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("rt-ret-q");if(inp)inp.focus()};
__fsL100420.rtExchangeOpen=function rtExchangeOpen(){
 showModal("<h2>换货 · 输单号</h2>"
  +'<div class="row"><input id="rt-ex-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-rt-act="exchange-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>换货原因</span>'
  +'<select id="rt-ex-reason">'
  +["破损","质量","买错规格","过期","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="rtExRes" style="margin-top:6px">'
  +__fsL100420.rtBillRowsHtml(__fsL100420.rtFindBills(""),"exchange")+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("rt-ex-q");if(inp)inp.focus()};
}
function __fsc100453(__fsL100420){
__fsL100420.rtExchangePick=function rtExchangePick(billId,idx){
 var b=(S.bills||[]).filter(function(x){return x.id===billId})[0];
 if(!b||!b.items[idx])return;
 var reason=(document.getElementById("rt-ex-reason")||{}).value||"其他";
 __fsL100420._rtExchange={billId:billId,idx:idx,reason:reason};
 var old=b.items[idx];
 showModal("<h2>换货 · "+esc(old.name)+"</h2>"
  +'<div class="muted">原商品 '+esc(old.name)+' x'+old.qty+' · '
  +money(old.price*old.qty)+' · 原因 '+esc(reason)+'</div>'
  +'<div class="row" style="margin-top:12px"><input id="rt-ex-new-q" class="grow"'
  +' autocomplete="off" placeholder="扫/输换成商品条码或商品名" style="height:52px;font-size:19px">'
  +'<button class="btn pri big" data-rt-act="exchange-new-search">查找</button></div>'
  +'<div id="rtExNewRes" style="margin-top:10px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true);
 var inp=document.getElementById("rt-ex-new-q");if(inp)inp.focus()};
}
function __fsc100454(__fsL100420){
__fsL100420.rtExchangeNewSearch=function rtExchangeNewSearch(){
 var q=((document.getElementById("rt-ex-new-q")||{}).value||"").trim();
 var box=document.getElementById("rtExNewRes");if(!box)return;
 var d=__fsL100420.rtFindDish(q);
 var list=d?[d]:S.dishes.filter(function(x){
  return x.name.indexOf(q)>=0
   ||(x.barcode&&String(x.barcode).indexOf(q)>=0)}).slice(0,10);
 var b=(S.bills||[]).filter(function(x){return x.id===__fsL100420._rtExchange.billId})[0];
 var old=b?b.items[__fsL100420._rtExchange.idx]:null;
 box.innerHTML=list.length?list.map(function(x){
  var diff=old?__fsL100420.rtR2(x.price-old.price):0;
  return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:center">'
   +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.cat||"")
   +(x.barcode?" · "+esc(x.barcode):"")+'</span></span>'
   +'<b class="money">'+money(x.price)+'</b>'
   +'<span class="badge '+(diff>0?"b-busy":diff<0?"b-free":"b-res")+'">'
   +(diff>0?"补差价 "+money(diff):diff<0?"退差价 "+money(-diff):"等价换")
   +'</span>'
   +'<button class="btn pri" data-rt-act="exchange-do" data-id="'+x.id+'"'
   +(x.soldout?" disabled":"")+'>'+(x.soldout?"已售罄":"确认换货")+'</button></div>'}).join("")
  :'<div class="muted">没找到这个商品</div>'};
}
function __fsc100455(__fsL100420){
__fsL100420.rtExchangeDo=function rtExchangeDo(newDishId){
 if(!__fsL100420._rtExchange)return;
 var b=(S.bills||[]).filter(function(x){return x.id===__fsL100420._rtExchange.billId})[0];
 var nd=dishById(newDishId);
 if(!b||!nd)return;
 var idx=__fsL100420._rtExchange.idx,old=b.items[idx];
 if(!old||old.status==="returned"){toast("这件已退，不能再换");return}
 var reason=__fsL100420._rtExchange.reason;
 var diff=__fsL100420.rtR2(nd.price*old.qty-old.price*old.qty);
 var rec={id:uid("ex"),date:today(),time:nowT(),billId:b.id,
  oldName:old.name,oldPrice:old.price,qty:old.qty,
  newName:nd.name,newPrice:nd.price,diff:diff,reason:reason,
  by:(typeof loginPersonName==="function"&&loginPersonName())||""};
 if(!Array.isArray(S.retailExchanges))S.retailExchanges=[];
 S.retailExchanges.unshift(rec);
 S.retailExchanges=S.retailExchanges.slice(0,500);
 S._rtVoidReason="换货·"+reason;
 /* 原商品走原退货引擎回库/退款，新商品入收银单结账，差价自然结算 */
 applyBillVoid(b,[{idx:idx,qty:old.qty}],function(refund){
  b.voidReason="换货·"+reason;
  b.exchangeId=rec.id;
  addToOrder(S.fastCart,nd,old.qty,"换货·"+reason,0,null,
   typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
  save();render();
  showModal("<h2>换货已登记</h2>"
   +'<div class="card"><div>'+esc(old.name)+' → <b>'+esc(nd.name)+'</b> x'+old.qty+'</div>'
   +'<div style="margin-top:8px">原因 '+esc(reason)+' · 原商品已退 '
   +money(refund||0)+'</div>'
   +'<div style="margin-top:8px;font-size:19px">'
   +(diff>0?"补差价 <b class=\"money\">"+money(diff)+"</b>，新商品已入收银单结账"
     :diff<0?"退差价 <b class=\"money\">"+money(-diff)+"</b>，新商品已入收银单结账"
     :"等价换，新商品已入收银单结账")
   +'</div></div>'
   +'<div class="foot"><button class="btn pri big" data-act="close">去收银单</button></div>',true);
  toast("换货："+old.name+" → "+nd.name)});
 __fsL100420._rtExchange=null};
__fsL100420.rtSummary=function rtSummary(){return __fsd100439(__fsL100420,this,arguments)};
__fsL100420.rtSummaryHtml=function rtSummaryHtml(){
 var s=__fsL100420.rtSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card rt-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">零售交班检查</h3>'
  +row("零售 "+s.orders+" 单 · "+s.items+" 件",money(s.amt))
  +row("会员单 "+s.memberOrders+" 单 · 促销抵扣",money(s.promoOff))
  +row("购物袋 "+s.bags+" 个",money(s.bagAmt))
  +row("加热 "+s.heated+" 件 · 改价 "+s.priceChg+" 次",money(s.priceChgAmt))
  +row("退货 "+s.returns+" 单",money(s.returnAmt))
  +row("换货 "+s.exchanges+" 笔 · 差价",money(s.exchangeDiff))
  +row("挂单 "+s.holds+" 单",s.holds?'<span style="color:#b42318">交班前确认</span>':"无")
  +'</div>'};
}
function __fsc100458(__fsL100420){
__fsL100420.v=((document.getElementById("rt-scan")||{}).value||"");
__fsL100420.__up.rtScanAdd(__fsL100420.v);
__fsL100420.si=(document.getElementById("rt-scan"));
if(__fsL100420.si)__fsL100420.si.value=""
}
function __fsc100460(__fsL100420){
__fsL100420.d=(dishById(__fsL100420.el.getAttribute("data-id")));
closeModal();
if(__fsL100420.d&&__fsL100420.d.weighed&&typeof weighModal==="function")weighModal(__fsL100420.d,"fast");
  else if(__fsL100420.d){addToOrder(S.fastCart,__fsL100420.d,1,"",0,null,
   typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
   save();render();toast(__fsL100420.d.name+" 已加入")}
}
function __fsc100462(__fsL100420){
__fsL100420.__up.rtSeedOpen();
}
function __fsc100464(__fsL100420){
__fsL100420.__up.rtSeedApply();
}
function __fsc100466(__fsL100420){
S.retailMemberId=__fsL100420.el.getAttribute("data-id");
save();
render();
__fsL100420.m=(__fsL100420.__up.rtMember());
if(__fsL100420.m)toast("已绑会员："+__fsL100420.m.name)
}
function __fsc100468(__fsL100420){
S.retailMemberId="";
save();
render()
}
function __fsc100470(__fsL100420){
__fsL100420.__up.rtBagAdd(__fsL100420.el.getAttribute("data-s")||"中");
}
function __fsc100472(__fsL100420){
__fsL100420.__up.rtPromoOpen();
}
function __fsc100474(__fsL100420){
__fsL100420.__up.rtPromoSeed();
}
function __fsc100476(__fsL100420){
S.retailPromoId=__fsL100420.el.getAttribute("data-id");
save();
closeModal();
render();
toast("促销已选，结账自动抵扣")
}
function __fsc100478(__fsL100420){
__fsL100420.__up.rtQtyOpen(__fsL100420.el.getAttribute("data-k"));
}
function __fsc100480(__fsL100420){
__fsL100420.cur=(parseInt((document.getElementById("rt-qty-in")||{}).value,10)||__fsL100420.__up._rtLine.qty);
__fsL100420.__up._rtLine.qty=Math.max(1,Math.min(__fsL100420.__up.rtCfg().qtyMax,__fsL100420.cur+(+__fsL100420.el.getAttribute("data-d"))));
__fsL100420.__up.rtQtyRender()
}
function __fsc100482(__fsL100420){
__fsL100420.__up._rtLine.qty=+__fsL100420.el.getAttribute("data-n");
__fsL100420.__up.rtQtyRender()
}
function __fsc100484(__fsL100420){
__fsL100420.__up.rtQtyDo();
}
function __fsc100486(__fsL100420){
__fsL100420.__up.rtPriceOpen(__fsL100420.el.getAttribute("data-k"));
}
function __fsc100488(__fsL100420){
__fsL100420.__up.rtPriceDo();
}
function __fsc100490(__fsL100420){
__fsL100420.__up.rtReturnOpen();
}
function __fsc100492(__fsL100420){
__fsL100420.q=((document.getElementById("rt-ret-q")||{}).value||"");
document.getElementById("rtRetRes").innerHTML=__fsL100420.__up.rtBillRowsHtml(__fsL100420.__up.rtFindBills(__fsL100420.q),"return")
}
function __fsc100494(__fsL100420){
__fsL100420.reason=((document.getElementById("rt-ret-reason")||{}).value||"其他");
S._rtVoidReason=__fsL100420.reason;
save();
__fsL100420.bill=((S.bills||[]).filter(function(b){
   return b.id===__fsL100420.el.getAttribute("data-id")})[0]);
if(__fsL100420.bill)billVoidModal(__fsL100420.bill)
}
function __fsc100496(__fsL100420){
__fsL100420.__up.rtExchangeOpen();
}
function __fsc100498(__fsL100420){
__fsL100420.q2=((document.getElementById("rt-ex-q")||{}).value||"");
document.getElementById("rtExRes").innerHTML=__fsL100420.__up.rtBillRowsHtml(__fsL100420.__up.rtFindBills(__fsL100420.q2),"exchange")
}
function __fsc100500(__fsL100420){
if(__fsL100420.a==="exchange-pick")
  __fsL100420.__up.rtExchangePick(__fsL100420.el.getAttribute("data-id"),parseInt(__fsL100420.el.getAttribute("data-idx"),10));
 else if(__fsL100420.a==="exchange-new-search")__fsL100420.__up.rtExchangeNewSearch();
 else if(__fsL100420.a==="exchange-do")__fsL100420.__up.rtExchangeDo(__fsL100420.el.getAttribute("data-id"));
 else if(__fsL100420.a==="cfg-save"){
  __fsL100420.c=(__fsL100420.__up.rtCfg());
  __fsL100420.c.bagSmall=Math.max(0,parseFloat((document.getElementById("rt-bag-s")||{}).value)||0);
  __fsL100420.c.bagMid=Math.max(0,parseFloat((document.getElementById("rt-bag-m")||{}).value)||0);
  __fsL100420.c.bagLarge=Math.max(0,parseFloat((document.getElementById("rt-bag-l")||{}).value)||0);
  __fsL100420.c.priceBossOnly=!!(document.getElementById("rt-price-boss")||{}).checked;
  if(typeof modeCfg==="function")modeCfg().bagPrice=__fsL100420.c.bagMid;
  save();render();toast("零售规则已保存")}
}
function __fsc100502(__fsL100420){
if(__fsL100420.a==="exchange-search"){var __fso100499=__fsc100498(__fsL100420);if(__fso100499&&(__fso100499.__r||__fso100499.__b||__fso100499.__c))return __fso100499;}else{var __fso100501=__fsc100500(__fsL100420);if(__fso100501&&(__fso100501.__r||__fso100501.__b||__fso100501.__c))return __fso100501;}
}
function __fsc100504(__fsL100420){
if(__fsL100420.a==="exchange-open"){var __fso100497=__fsc100496(__fsL100420);if(__fso100497&&(__fso100497.__r||__fso100497.__b||__fso100497.__c))return __fso100497;}else{var __fso100503=__fsc100502(__fsL100420);if(__fso100503&&(__fso100503.__r||__fso100503.__b||__fso100503.__c))return __fso100503;}
}
function __fsc100506(__fsL100420){
if(__fsL100420.a==="return-pick"||__fsL100420.a==="return-all"){var __fso100495=__fsc100494(__fsL100420);if(__fso100495&&(__fso100495.__r||__fso100495.__b||__fso100495.__c))return __fso100495;}else{var __fso100505=__fsc100504(__fsL100420);if(__fso100505&&(__fso100505.__r||__fso100505.__b||__fso100505.__c))return __fso100505;}
}
function __fsc100508(__fsL100420){
if(__fsL100420.a==="return-search"){var __fso100493=__fsc100492(__fsL100420);if(__fso100493&&(__fso100493.__r||__fso100493.__b||__fso100493.__c))return __fso100493;}else{var __fso100507=__fsc100506(__fsL100420);if(__fso100507&&(__fso100507.__r||__fso100507.__b||__fso100507.__c))return __fso100507;}
}
function __fsc100510(__fsL100420){
if(__fsL100420.a==="return-open"){var __fso100491=__fsc100490(__fsL100420);if(__fso100491&&(__fso100491.__r||__fso100491.__b||__fso100491.__c))return __fso100491;}else{var __fso100509=__fsc100508(__fsL100420);if(__fso100509&&(__fso100509.__r||__fso100509.__b||__fso100509.__c))return __fso100509;}
}
function __fsc100512(__fsL100420){
if(__fsL100420.a==="price-do"){var __fso100489=__fsc100488(__fsL100420);if(__fso100489&&(__fso100489.__r||__fso100489.__b||__fso100489.__c))return __fso100489;}else{var __fso100511=__fsc100510(__fsL100420);if(__fso100511&&(__fso100511.__r||__fso100511.__b||__fso100511.__c))return __fso100511;}
}
function __fsc100514(__fsL100420){
if(__fsL100420.a==="price-open"){var __fso100487=__fsc100486(__fsL100420);if(__fso100487&&(__fso100487.__r||__fso100487.__b||__fso100487.__c))return __fso100487;}else{var __fso100513=__fsc100512(__fsL100420);if(__fso100513&&(__fso100513.__r||__fso100513.__b||__fso100513.__c))return __fso100513;}
}
function __fsc100516(__fsL100420){
if(__fsL100420.a==="qty-do"){var __fso100485=__fsc100484(__fsL100420);if(__fso100485&&(__fso100485.__r||__fso100485.__b||__fso100485.__c))return __fso100485;}else{var __fso100515=__fsc100514(__fsL100420);if(__fso100515&&(__fso100515.__r||__fso100515.__b||__fso100515.__c))return __fso100515;}
}
function __fsc100518(__fsL100420){
if(__fsL100420.a==="qty-set"){var __fso100483=__fsc100482(__fsL100420);if(__fso100483&&(__fso100483.__r||__fso100483.__b||__fso100483.__c))return __fso100483;}else{var __fso100517=__fsc100516(__fsL100420);if(__fso100517&&(__fso100517.__r||__fso100517.__b||__fso100517.__c))return __fso100517;}
}
function __fsc100520(__fsL100420){
if(__fsL100420.a==="qty-step"){var __fso100481=__fsc100480(__fsL100420);if(__fso100481&&(__fso100481.__r||__fso100481.__b||__fso100481.__c))return __fso100481;}else{var __fso100519=__fsc100518(__fsL100420);if(__fso100519&&(__fso100519.__r||__fso100519.__b||__fso100519.__c))return __fso100519;}
}
function __fsc100522(__fsL100420){
if(__fsL100420.a==="qty-open"){var __fso100479=__fsc100478(__fsL100420);if(__fso100479&&(__fso100479.__r||__fso100479.__b||__fso100479.__c))return __fso100479;}else{var __fso100521=__fsc100520(__fsL100420);if(__fso100521&&(__fso100521.__r||__fso100521.__b||__fso100521.__c))return __fso100521;}
}
function __fsc100524(__fsL100420){
if(__fsL100420.a==="promo-pick"){var __fso100477=__fsc100476(__fsL100420);if(__fso100477&&(__fso100477.__r||__fso100477.__b||__fso100477.__c))return __fso100477;}else{var __fso100523=__fsc100522(__fsL100420);if(__fso100523&&(__fso100523.__r||__fso100523.__b||__fso100523.__c))return __fso100523;}
}
function __fsc100526(__fsL100420){
if(__fsL100420.a==="promo-seed"){var __fso100475=__fsc100474(__fsL100420);if(__fso100475&&(__fso100475.__r||__fso100475.__b||__fso100475.__c))return __fso100475;}else{var __fso100525=__fsc100524(__fsL100420);if(__fso100525&&(__fso100525.__r||__fso100525.__b||__fso100525.__c))return __fso100525;}
}
function __fsc100528(__fsL100420){
if(__fsL100420.a==="promo-open"){var __fso100473=__fsc100472(__fsL100420);if(__fso100473&&(__fso100473.__r||__fso100473.__b||__fso100473.__c))return __fso100473;}else{var __fso100527=__fsc100526(__fsL100420);if(__fso100527&&(__fso100527.__r||__fso100527.__b||__fso100527.__c))return __fso100527;}
}
function __fsc100530(__fsL100420){
if(__fsL100420.a==="bag"){var __fso100471=__fsc100470(__fsL100420);if(__fso100471&&(__fso100471.__r||__fso100471.__b||__fso100471.__c))return __fso100471;}else{var __fso100529=__fsc100528(__fsL100420);if(__fso100529&&(__fso100529.__r||__fso100529.__b||__fso100529.__c))return __fso100529;}
}
function __fsc100532(__fsL100420){
if(__fsL100420.a==="mem-clear"){var __fso100469=__fsc100468(__fsL100420);if(__fso100469&&(__fso100469.__r||__fso100469.__b||__fso100469.__c))return __fso100469;}else{var __fso100531=__fsc100530(__fsL100420);if(__fso100531&&(__fso100531.__r||__fso100531.__b||__fso100531.__c))return __fso100531;}
}
function __fsc100534(__fsL100420){
if(__fsL100420.a==="mem-pick"){var __fso100467=__fsc100466(__fsL100420);if(__fso100467&&(__fso100467.__r||__fso100467.__b||__fso100467.__c))return __fso100467;}else{var __fso100533=__fsc100532(__fsL100420);if(__fso100533&&(__fso100533.__r||__fso100533.__b||__fso100533.__c))return __fso100533;}
}
function __fsc100536(__fsL100420){
if(__fsL100420.a==="seed-apply"){var __fso100465=__fsc100464(__fsL100420);if(__fso100465&&(__fso100465.__r||__fso100465.__b||__fso100465.__c))return __fso100465;}else{var __fso100535=__fsc100534(__fsL100420);if(__fso100535&&(__fso100535.__r||__fso100535.__b||__fso100535.__c))return __fso100535;}
}
function __fsc100538(__fsL100420){
if(__fsL100420.a==="seed-open"){var __fso100463=__fsc100462(__fsL100420);if(__fso100463&&(__fso100463.__r||__fso100463.__b||__fso100463.__c))return __fso100463;}else{var __fso100537=__fsc100536(__fsL100420);if(__fso100537&&(__fso100537.__r||__fso100537.__b||__fso100537.__c))return __fso100537;}
}
function __fsc100540(__fsL100420){
if(__fsL100420.a==="scan-pick"){var __fso100461=__fsc100460(__fsL100420);if(__fso100461&&(__fso100461.__r||__fso100461.__b||__fso100461.__c))return __fso100461;}else{var __fso100539=__fsc100538(__fsL100420);if(__fso100539&&(__fso100539.__r||__fso100539.__b||__fso100539.__c))return __fso100539;}
}
function __fsc100542(__fsL100420){
if(!__fsL100420.__up.rtOn())return {__r:1,v:undefined};
__fsL100420.actEl=(__fsL100420.e.target.closest?__fsL100420.e.target.closest("[data-act]"):null);
__fsL100420.act=(__fsL100420.actEl?__fsL100420.actEl.getAttribute("data-act"):"");
if(__fsL100420.act==="fast-hold"){
  __fsL100420.snap=({memberId:S.retailMemberId||"",note:S.fastNote||"",
   promoId:S.retailPromoId||"",
   holds:(S.holds||[]).map(function(h){return h.id})});
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return __fsL100420.snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.memberId=__fsL100420.snap.memberId;nh.fastNote=__fsL100420.snap.note;
    nh.retailPromoId=__fsL100420.snap.promoId;nh.retail=true;
    S.retailMemberId="";S.retailPromoId="";save()}},0)}
}
function __fsc100543(__fsL100420){
if(__fsL100420.act==="hold-resume"){
  __fsL100420.hid=(__fsL100420.actEl.getAttribute("data-id"));
  __fsL100420.hd=((S.holds||[]).filter(function(h){return h.id===__fsL100420.hid})[0]);
  if(__fsL100420.hd&&__fsL100420.hd.fast)setTimeout(function(){
   if(__fsL100420.hd.memberId)S.retailMemberId=__fsL100420.hd.memberId;
   if(__fsL100420.hd.fastNote!=null)S.fastNote=__fsL100420.hd.fastNote;
   if(__fsL100420.hd.retailPromoId)S.retailPromoId=__fsL100420.hd.retailPromoId;
   save();render()},0)}
if(__fsL100420.act==="retail-scan"){
  __fsL100420.e.stopPropagation();__fsL100420.e.preventDefault();
  __fsL100420.inp=(document.getElementById("rt-scan")
   ||document.getElementById("fastSearch"));
  if(__fsL100420.inp){__fsL100420.inp.focus();__fsL100420.inp.select()}
  toast("扫条码，或输条码回车");return {__r:1,v:undefined};}
__fsL100420.el=(__fsL100420.e.target.closest?__fsL100420.e.target.closest("[data-rt-act]"):null);
if(!__fsL100420.el)return {__r:1,v:undefined};
__fsL100420.a=(__fsL100420.el.getAttribute("data-rt-act"));
__fsL100420.e.stopPropagation();
__fsL100420.e.preventDefault();
}
function __fsc100544(__fsL100420){
if(__fsL100420.a==="scan-go"){var __fso100459=__fsc100458(__fsL100420);if(__fso100459&&(__fso100459.__r||__fso100459.__b||__fso100459.__c))return __fso100459;}else{var __fso100541=__fsc100540(__fsL100420);if(__fso100541&&(__fso100541.__r||__fso100541.__b||__fso100541.__c))return __fso100541;}
}
function __fsd100457(Lup,__this,__args,e){var __fsL100420={__up:Lup,__this:__this,__args:__args};__fsL100420.e=e;var __hs=[__fsc100542,__fsc100543,__fsc100544];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100420);if(__o&&__o.__r)return __o.v}}
function __fsp100456(__fsL100420){return (function (e){return __fsd100457(__fsL100420,this,arguments,e)})}
function __fsc100547(__fsL100420){
if(S.retailMemberId&&memberById(S.retailMemberId)&&!co.memberId){
    co.memberId=S.retailMemberId;
    __fsL100420.hb=(document.getElementById("memBar-co"));
    if(__fsL100420.hb)__fsL100420.hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    __fsL100420.discEl=(document.getElementById("co-disc"));
    if(__fsL100420.discEl)__fsL100420.discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    __fsL100420.cw=(document.getElementById("co-coupon-wrap"));
    if(__fsL100420.cw)__fsL100420.cw.innerHTML=coCouponHtml()}
["co-service-pct","co-tableware","co-pack","co-delivery","co-tip"]
    .forEach(function(id){
     var el=document.getElementById(id);
     if(el){el.value=0;var l=el.closest("label");
      if(l)l.style.display="none"}});
__fsL100420.head=(document.querySelector("#modalBox .co-head h2"));
if(__fsL100420.head&&__fsL100420.head.textContent.indexOf("零售")<0)
    __fsL100420.head.textContent=__fsL100420.head.textContent+" · 零售";
__fsL100420.bags=(__fsL100420.__up.rtBags(__fsL100420.order));__fsL100420.best=(__fsL100420.__up.rtPromoBest());
__fsL100420.noteEl=(document.getElementById("co-note"));
if(__fsL100420.noteEl)__fsL100420.noteEl.value=["零售",
    __fsL100420.bags.n?"购物袋x"+__fsL100420.bags.n:"",
    __fsL100420.__up.rtHeated(__fsL100420.order)?"加热x"+__fsL100420.__up.rtHeated(__fsL100420.order):"",
    __fsL100420.best?__fsL100420.best.promo.name:"",
    S.fastNote||""].filter(Boolean).join(" · ");
__fsL100420.promoSel=(document.getElementById("co-promo"));
}
function __fsc100548(__fsL100420){
if(__fsL100420.promoSel&&__fsL100420.best){
    __fsL100420.has=([].some.call(__fsL100420.promoSel.options,function(o){
     return o.value===__fsL100420.best.promo.id}));
    if(__fsL100420.has)__fsL100420.promoSel.value=__fsL100420.best.promo.id}
if(typeof coRecalc==="function")coRecalc();
}
function __fsc100550(__fsL100420){
if(__fsL100420.__up.rtOn()&&__fsL100420.ctx==="fast"&&typeof co!=="undefined"&&co){var __fso100549=__fsc100547(__fsL100420);if(!__fso100549)__fso100549=__fsc100548(__fsL100420);if(__fso100549&&(__fso100549.__r||__fso100549.__b||__fso100549.__c))return __fso100549;}
}
