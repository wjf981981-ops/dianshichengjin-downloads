/* ---------- 收银屏装饰（左分类/中商品/右收银单） ---------- */
function rtDecorate(){
 document.body.classList.toggle("rt-on",rtOn());
 if(!rtOn())return;
 rtIsolate();
 if(typeof view==="undefined"||view!=="fast")return;
 /* 堂食/外带不适用：零售页不留类型键/叫号 */
 document.querySelectorAll('[data-act="fast-type"],[data-act="fast-call-open"]')
  .forEach(function(b){rtHideEl(b)});
 var main=document.querySelector("#view .order-main");
 if(main&&!main.querySelector(".rt-scanbar")){
  var bar=document.createElement("div");
  bar.className="rt-scanbar";
  bar.innerHTML='<input id="rt-scan" class="grow" autocomplete="off"'
   +' placeholder="扫条码 / 输条码回车（3*条码 改数量）" aria-label="条码输入">'
   +'<button class="btn pri big" data-rt-act="scan-go">扫码入单</button>'
   +'<button class="btn big" data-act="retail-price">查价</button>'
   +'<span class="badge b-busy">扫码枪未接通</span>';
  main.insertBefore(bar,main.firstChild)}
 /* 分类/商品隔离 */
 var catReset=false;
 document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&rtCatHidden(c)){rtHideEl(b);
   if(b.classList.contains("on"))catReset=true}});
 document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(!d)return;
  if(rtCatHidden(d.cat)){rtHideEl(b);return}
  if(!b.querySelector(".rt-code")){
   var s=document.createElement("span");s.className="rt-code muted";
   s.textContent=(d.barcode?String(d.barcode):"未绑条码")
    +(d.member!=null&&d.member<d.price?" · 会员 "+money(d.member):"")
    +(d.weighed?" · 称重":"");
   b.appendChild(s)}});
 if(catReset&&typeof fastCat!=="undefined"){fastCat="";render();return}
 var card=document.querySelector("#view .card.cart");
 if(!card||card.querySelector(".rt-mem"))return;
 /* 称重面板标未接通 */
 card.querySelectorAll("b").forEach(function(b){
  if(b.textContent.trim()==="零售 · 称重条码"
   &&!b.parentElement.querySelector(".rt-scale-badge")){
   var sp=document.createElement("span");
   sp.className="badge b-busy rt-scale-badge";
   sp.textContent="电子秤未接通 · 手动输重";
   b.parentElement.appendChild(sp)}});
 var h3=card.querySelector("h3");
 var mem=document.createElement("div");mem.innerHTML=rtMemBarHtml();
 var memEl=mem.firstChild;
 if(h3&&h3.nextSibling)card.insertBefore(memEl,h3.nextSibling);
 else card.appendChild(memEl);
 /* 购物袋 / 促销行（替代堂食外带） */
 var c=rtCfg(),bags=rtBags(S.fastCart||[]),best=rtPromoBest();
 var bp=document.createElement("div");bp.className="rt-bagpromo";
 bp.innerHTML='<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b>购物袋</b>'
  +[["小",c.bagSmall],["中",c.bagMid],["大",c.bagLarge]].map(function(x){
    return '<button class="btn" data-rt-act="bag" data-s="'+x[0]+'">'
     +x[0]+" "+money(x[1])+'</button>'}).join("")
  +(bags.n?'<span class="badge b-free">已加 '+bags.n+' 个 · '+money(bags.amt)+'</span>':"")
  +'</div><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px">'
  +'<b>促销</b>'
  +(best?'<span class="badge b-res">'+esc(best.promo.name)+' 预计 -'+money(best.off)+'</span>'
        :'<span class="muted">暂无可用促销</span>')
  +'<button class="btn" data-rt-act="promo-open">促销</button>'
  +(rtHeated(S.fastCart||[])?'<span class="badge b-busy">加热 '
    +rtHeated(S.fastCart||[])+' 件</span>':"")
  +'</div>';
 card.insertBefore(bp,memEl.nextSibling);
 /* 订单行：条码/会员价/改价标 + 改量/改价 */
 var rows=card.querySelectorAll(".cart-item"),m=rtMember();
 rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  var d=it.dishId?dishById(it.dishId):null;
  var meta=[];
  if(d&&d.barcode)meta.push(String(d.barcode));
  if(m&&d&&d.member!=null&&d.member<it.price)meta.push("会员价 "+money(d.member));
  if(it.weight)meta.push(it.weight+"斤");
  if(meta.length){
   var md=document.createElement("div");md.className="muted";
   md.textContent=meta.join(" · ");nm.appendChild(md)}
  if(it.retailPriceChange){
   var pc=document.createElement("div");pc.className="rt-pricechg";
   pc.textContent="改价 "+money(it.retailPriceChange.from)+"→"
    +money(it.retailPriceChange.to)+" · "+it.retailPriceChange.reason;
   nm.appendChild(pc)}
  if(it.status!=="returned"&&!isGiftItem(it)){
   var ops=document.createElement("div");ops.className="row rt-lineops";
   ops.innerHTML='<button class="btn" data-rt-act="qty-open" data-k="'+esc(it.key)+'">改量</button>'
    +'<button class="btn" data-rt-act="price-open" data-k="'+esc(it.key)+'">改价</button>';
   nm.appendChild(ops)}
 });
 /* 底部：退货/换货直达（只零售）+ 零售规则 */
 var foot=document.createElement("div");foot.className="rt-foot";
 foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-rt-act="return-open">退货 · 输单号</button>'
  +'<button class="btn big" data-rt-act="exchange-open">换货 · 输单号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">零售规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px;align-items:center">'
  +'<label>购物袋 小 <input id="rt-bag-s" type="number" min="0" step="0.1" value="'+c.bagSmall+'" style="width:76px"></label>'
  +'<label>中 <input id="rt-bag-m" type="number" min="0" step="0.1" value="'+c.bagMid+'" style="width:76px"></label>'
  +'<label>大 <input id="rt-bag-l" type="number" min="0" step="0.1" value="'+c.bagLarge+'" style="width:76px"></label>'
  +'<label class="row" style="gap:6px"><input id="rt-price-boss" type="checkbox"'
  +(c.priceBossOnly?" checked":"")+'>改价要店长权限</label>'
  +'<button class="btn" data-rt-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-rt-act="seed-open">一键套用零售分类</button></div>'
  +'<div class="muted" style="margin-top:6px">扫码枪未接通 · 电子秤未接通 · 真支付走现有结账通道</div>'
  +'</details>';
 card.appendChild(foot)}

/* ---------- 退货 / 换货直达（只零售，输单号/手机号） ---------- */
function rtFindBills(q){
 q=String(q||"").trim();
 var todayBills=(S.bills||[]).filter(function(b){
  return billBizDate(b)===today()});
 if(!q)return todayBills.slice(0,8);
 var hit=(S.bills||[]).filter(function(b){
  return b.id===q||String(b.id).slice(-6)===q
   ||(b.memberPhone&&b.memberPhone===q)
   ||(b.seqNo!=null&&String(b.seqNo)===q)});
 if(hit.length)return hit.slice(0,8);
 return todayBills.filter(function(b){
  return String(b.id).indexOf(q)>=0
   ||(b.memberPhone||"").indexOf(q)>=0
   ||(b.memberName||"").indexOf(q)>=0}).slice(0,8)}
function rtBillRowsHtml(bills,mode){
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
   +'</div>'}).join("")}
function rtReturnOpen(){
 showModal("<h2>退货 · 输单号</h2>"
  +'<div class="row"><input id="rt-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-rt-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退货原因</span>'
  +'<select id="rt-ret-reason">'
  +["质量","破损","买错","过期","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="rtRetRes" style="margin-top:6px">'
  +rtBillRowsHtml(rtFindBills(""),"return")+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("rt-ret-q");if(inp)inp.focus()}
function rtExchangeOpen(){
 showModal("<h2>换货 · 输单号</h2>"
  +'<div class="row"><input id="rt-ex-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-rt-act="exchange-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>换货原因</span>'
  +'<select id="rt-ex-reason">'
  +["破损","质量","买错规格","过期","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="rtExRes" style="margin-top:6px">'
  +rtBillRowsHtml(rtFindBills(""),"exchange")+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("rt-ex-q");if(inp)inp.focus()}
var _rtExchange=null;
function rtExchangePick(billId,idx){
 var b=(S.bills||[]).filter(function(x){return x.id===billId})[0];
 if(!b||!b.items[idx])return;
 var reason=(document.getElementById("rt-ex-reason")||{}).value||"其他";
 _rtExchange={billId:billId,idx:idx,reason:reason};
 var old=b.items[idx];
 showModal("<h2>换货 · "+esc(old.name)+"</h2>"
  +'<div class="muted">原商品 '+esc(old.name)+' x'+old.qty+' · '
  +money(old.price*old.qty)+' · 原因 '+esc(reason)+'</div>'
  +'<div class="row" style="margin-top:12px"><input id="rt-ex-new-q" class="grow"'
  +' autocomplete="off" placeholder="扫/输换成商品条码或商品名" style="height:52px;font-size:19px">'
  +'<button class="btn pri big" data-rt-act="exchange-new-search">查找</button></div>'
  +'<div id="rtExNewRes" style="margin-top:10px"></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true);
 var inp=document.getElementById("rt-ex-new-q");if(inp)inp.focus()}
function rtExchangeNewSearch(){
 var q=((document.getElementById("rt-ex-new-q")||{}).value||"").trim();
 var box=document.getElementById("rtExNewRes");if(!box)return;
 var d=rtFindDish(q);
 var list=d?[d]:S.dishes.filter(function(x){
  return x.name.indexOf(q)>=0
   ||(x.barcode&&String(x.barcode).indexOf(q)>=0)}).slice(0,10);
 var b=(S.bills||[]).filter(function(x){return x.id===_rtExchange.billId})[0];
 var old=b?b.items[_rtExchange.idx]:null;
 box.innerHTML=list.length?list.map(function(x){
  var diff=old?rtR2(x.price-old.price):0;
  return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:center">'
   +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.cat||"")
   +(x.barcode?" · "+esc(x.barcode):"")+'</span></span>'
   +'<b class="money">'+money(x.price)+'</b>'
   +'<span class="badge '+(diff>0?"b-busy":diff<0?"b-free":"b-res")+'">'
   +(diff>0?"补差价 "+money(diff):diff<0?"退差价 "+money(-diff):"等价换")
   +'</span>'
   +'<button class="btn pri" data-rt-act="exchange-do" data-id="'+x.id+'"'
   +(x.soldout?" disabled":"")+'>'+(x.soldout?"已售罄":"确认换货")+'</button></div>'}).join("")
  :'<div class="muted">没找到这个商品</div>'}
function rtExchangeDo(newDishId){
 if(!_rtExchange)return;
 var b=(S.bills||[]).filter(function(x){return x.id===_rtExchange.billId})[0];
 var nd=dishById(newDishId);
 if(!b||!nd)return;
 var idx=_rtExchange.idx,old=b.items[idx];
 if(!old||old.status==="returned"){toast("这件已退，不能再换");return}
 var reason=_rtExchange.reason;
 var diff=rtR2(nd.price*old.qty-old.price*old.qty);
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
 _rtExchange=null}

/* ---------- 交班零售汇总 ---------- */
function rtSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var items=0,bags=0,bagAmt=0,heated=0,memberOrders=0,promoOff=0,amt=0;
 var priceChg=0,priceChgAmt=0;
 bills.forEach(function(b){
  amt=rtR2(amt+(b.paid||0));
  if(b.memberId||b.memberPhone)memberOrders++;
  promoOff=rtR2(promoOff+(b.promoOff||0));
  var r=b.retail||{};
  items+=r.items!=null?r.items:rtCount(b.items||[]);
  bags+=r.bags!=null?r.bags:rtBags(b.items||[]).n;
  bagAmt=rtR2(bagAmt+(r.bagAmt!=null?r.bagAmt:rtBags(b.items||[]).amt));
  heated+=r.heated!=null?r.heated:rtHeated(b.items||[]);
  (r.priceChanges||[]).forEach(function(p){
   priceChg++;priceChgAmt=rtR2(priceChgAmt+((p.to-p.from)*(p.qty||1)))})});
 var returns=(S.bills||[]).filter(function(b){
  return billBizDate(b)===today()&&(b.voided||(b.refundAmt||0)>0)});
 var exchanges=(S.retailExchanges||[]).filter(function(x){
  return x.date===today()});
 return{orders:bills.length,amt:amt,items:items,bags:bags,bagAmt:bagAmt,
  heated:heated,memberOrders:memberOrders,promoOff:promoOff,
  priceChg:priceChg,priceChgAmt:priceChgAmt,
  returns:returns.length,
  returnAmt:rtR2(returns.reduce(function(s,b){return s+(b.refundAmt||b.voidedAmt||0)},0)),
  exchanges:exchanges.length,
  exchangeDiff:rtR2(exchanges.reduce(function(s,x){return s+(x.diff||0)},0)),
  holds:(S.holds||[]).length}}
function rtSummaryHtml(){
 var s=rtSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card rt-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">零售交班检查</h3>'
  +row("零售 "+s.orders+" 单 · "+s.items+" 件",money(s.amt))
  +row("会员单 "+s.memberOrders+" 单 · 促销抵扣",money(s.promoOff))
  +row("购物袋 "+s.bags+" 个",money(s.bagAmt))
  +row("加热 "+s.heated+" 件 · 改价 "+s.priceChg+" 次",money(s.priceChgAmt))
  +row("退货 "+s.returns+" 单",money(s.returnAmt))
  +row("换货 "+s.exchanges+" 笔 · 差价",money(s.exchangeDiff))
  +row("挂单 "+s.holds+" 单",s.holds?'<span style="color:#b42318">交班前确认</span>':"无")
  +'</div>'}

