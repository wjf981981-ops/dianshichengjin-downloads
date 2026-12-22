/* ---------- 会员条 ---------- */
function rtMember(){return S.retailMemberId?memberById(S.retailMemberId):null}
function rtMemBarHtml(){
 var m=rtMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="rt-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-rt-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="rt-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="rtMemInput(this.value)">'
  +'</div><div id="rtMemRes"></div></div>'}
window.rtMemInput=function(v){
 var box=document.getElementById("rtMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-rt-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

/* ---------- 促销（复用原营销活动引擎 promoSaving） ---------- */
function rtPromoBest(){
 try{
  if(typeof promoSaving!=="function"||!Array.isArray(S.promos))return null;
  var sub=orderTotal(S.fastCart||[]);
  if(sub<=0)return null;
  var ctx={items:S.fastCart||[],member:rtMember(),table:null,deliveryFee:0};
  var best=null;
  S.promos.forEach(function(p){
   var off=promoSaving(p,sub,ctx);
   if(off>0&&(!best||off>best.off))best={promo:p,off:off}});
  if(S.retailPromoId){
   var sel=S.promos.filter(function(p){return p.id===S.retailPromoId})[0];
   if(sel){var so=promoSaving(sel,sub,ctx);
    if(so>0)return{promo:sel,off:so,selected:true}}}
  return best}catch(e){return null}}
function rtPromoOpen(){
 var sub=orderTotal(S.fastCart||[]);
 var ctx={items:S.fastCart||[],member:rtMember(),table:null,deliveryFee:0};
 var list=(S.promos||[]).filter(function(p){
  return typeof promoActiveNow!=="function"||promoActiveNow(p,null)});
 var hasSeed=(S.promos||[]).some(function(p){return p.id==="rt-promo-30-5"});
 showModal("<h2>促销</h2>"
  +(list.length?list.map(function(p){
    var off=(typeof promoSaving==="function"&&sub>0)?promoSaving(p,sub,ctx):0;
    return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:center">'
     +'<span class="grow"><b>'+esc(p.name)+'</b> <span class="muted">'+esc(p.type||"")
     +(p.threshold?" · 满"+money(p.threshold):"")
     +(p.amount?" 减"+money(p.amount):"")+'</span></span>'
     +(off>0?'<b class="money">-'+money(off)+'</b>'
       +'<button class="btn pri" data-rt-act="promo-pick" data-id="'+p.id+'">用这个</button>'
       :'<span class="muted">未达条件</span>')
     +'</div>'}).join("")
   :'<div class="muted">暂无进行中促销</div>')
  +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +(hasSeed?"":'<button class="btn pri big" data-rt-act="promo-seed">开满30减5</button>')
  +'</div>',true)}
function rtPromoSeed(){
 if(!Array.isArray(S.promos))S.promos=[];
 if(S.promos.some(function(p){return p.id==="rt-promo-30-5"}))return;
 S.promos.push({id:"rt-promo-30-5",name:"零售满30减5",type:"满减",
  desc:"满30减5",scope:"全场",channel:"自提",threshold:30,amount:5,
  discount:0,on:true,autoApply:false,stackCoupon:false,stackMember:true,
  stackAsset:true,stackDish:true,audience:"全部顾客",storeScope:"全部门店"});
 S.retailPromoId="rt-promo-30-5";
 save();closeModal();render();toast("促销已开：满30减5")}

/* ---------- 条码/扫码输入（扫码枪硬件未接通：键盘楔入/手动回车） ---------- */
function rtFindDish(q){
 q=String(q||"").trim();if(!q)return null;
 return S.dishes.filter(function(x){
   return x.barcode&&String(x.barcode)===q})[0]
  ||S.dishes.filter(function(x){return x.name===q})[0]||null}
function rtScanAdd(raw){
 var q=String(raw||"").trim();if(!q)return;
 var qty=1,m=q.match(/^(\d+)\s*[*xX]\s*(.+)$/)||q.match(/^(.+?)\s*[*xX]\s*(\d+)$/);
 if(m&&!/^\d{13}$/.test(q)){
  if(/^\d+$/.test(m[1])){qty=parseInt(m[1],10);q=m[2].trim()}
  else{qty=parseInt(m[2],10);q=m[1].trim()}
  qty=Math.max(1,Math.min(rtCfg().qtyMax,qty||1))}
 /* 称重条码走原解析（PLU+重量/金额） */
 if(typeof parseWeighBarcode==="function"&&parseWeighBarcode(q)){
  if(typeof fastScanAdd==="function"){fastScanAdd(q);rtScanFocus();return}}
 var d=rtFindDish(q);
 if(!d){
  var cands=S.dishes.filter(function(x){
   return x.name.indexOf(q)>=0
    ||(x.barcode&&String(x.barcode).indexOf(q)>=0)}).slice(0,12);
  if(cands.length===1)d=cands[0];
  else if(cands.length>1){rtScanCandidates(q,cands);return}
  else{toast("没找到这个条码/商品："+q);rtScanFocus(true);return}}
 if(d.soldout){toast(d.name+" 已售罄");return}
 if(typeof retailGuard==="function"&&!retailGuard(d))return;
 if(d.weighed&&typeof weighModal==="function"){weighModal(d,"fast");return}
 if(d.combo&&typeof comboModal==="function"){comboModal(d,"fast");return}
 addToOrder(S.fastCart,d,qty,"",0,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();render();toast(d.name+" x"+qty+" 已加入");rtScanFocus()}
function rtScanCandidates(q,cands){
 showModal("<h2>选商品 · "+esc(q)+"</h2>"
  +cands.map(function(d){
   return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:center">'
    +'<span class="grow"><b>'+esc(d.name)+'</b> <span class="muted">'+esc(d.cat||"")
    +(d.barcode?" · "+esc(d.barcode):"")+'</span></span>'
    +'<b class="money">'+money(d.price)+'</b>'
    +'<button class="btn pri" data-rt-act="scan-pick" data-id="'+d.id+'"'
    +(d.soldout?" disabled":"")+'>'+(d.soldout?"已售罄":"加入")+'</button></div>'}).join("")
  +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true)}
function rtScanFocus(select){
 setTimeout(function(){
  var inp=document.getElementById("rt-scan");
  if(inp){inp.focus();if(select)inp.select()}},60)}

/* ---------- 数量 / 改价（权限） ---------- */
var _rtLine=null;
function rtLine(key){return (S.fastCart||[]).filter(function(i){
 return i.key===key})[0]||null}
function rtQtyOpen(key){
 var it=rtLine(key);if(!it)return;_rtLine={key:key,qty:it.qty};
 rtQtyRender()}
function rtQtyRender(){
 var it=rtLine(_rtLine.key);if(!it)return;
 showModal("<h2>改数量 · "+esc(it.name)+"</h2>"
  +'<div class="row" style="align-items:center;gap:12px;justify-content:center;margin:16px 0">'
  +'<button class="btn big" data-rt-act="qty-step" data-d="-1" style="min-width:64px;font-size:24px">−</button>'
  +'<input id="rt-qty-in" type="number" min="1" max="'+rtCfg().qtyMax+'" value="'+_rtLine.qty
  +'" aria-label="数量" style="width:120px;height:64px;font-size:28px;text-align:center">'
  +'<button class="btn big" data-rt-act="qty-step" data-d="1" style="min-width:64px;font-size:24px">＋</button></div>'
  +'<div class="row" style="justify-content:center;gap:8px">'
  +[1,2,3,5,10].map(function(n){
    return '<button class="btn big" data-rt-act="qty-set" data-n="'+n+'">'+n+'</button>'}).join("")
  +'</div><div class="muted" style="text-align:center;margin-top:10px">'
  +money(it.price)+' × '+_rtLine.qty+' = <b class="money">'
  +money(rtR2(it.price*_rtLine.qty))+'</b></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-rt-act="qty-do">确认数量</button></div>')}
function rtQtyDo(){
 var it=rtLine(_rtLine.key);if(!it)return;
 var v=parseInt((document.getElementById("rt-qty-in")||{}).value,10);
 if(!(v>0)){toast("数量填 1 以上");return}
 it.qty=Math.min(rtCfg().qtyMax,v);
 save();closeModal();render();toast(it.name+" 数量 "+it.qty)}
function rtPriceOpen(key){
 var it=rtLine(key);if(!it)return;_rtLine={key:key};
 var can=rtCanPrice();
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
  +'<button class="btn pri big" data-rt-act="price-do"'+(can?"":" disabled")+'>确认改价</button></div>')}
function rtPriceDo(){
 if(!rtCanPrice()){toast("没有改价权限，请店长登录");return}
 var it=rtLine(_rtLine.key);if(!it)return;
 var v=parseFloat((document.getElementById("rt-price-in")||{}).value);
 if(!(v>=0)||!isFinite(v)){toast("新单价填 0 或正数");return}
 v=rtR2(v);
 var reason=(document.getElementById("rt-price-reason")||{}).value||"其他";
 var from=it.price;
 it.retailPriceChange={from:from,to:v,reason:reason,
  by:(typeof loginPersonName==="function"&&loginPersonName())||"",
  at:new Date().toLocaleString("zh-CN",{hour12:false})};
 it.price=v;it.priceLabel="改价·"+reason;
 log("零售改价",it.name+" "+money(from)+"→"+money(v)+" · "+reason);
 save();closeModal();render();
 toast(it.name+" 已改价 "+money(v)+"（"+reason+"）")}

/* ---------- 购物袋（小/中/大） ---------- */
function rtBagAdd(size){
 var c=rtCfg();
 var price=size==="小"?c.bagSmall:size==="大"?c.bagLarge:c.bagMid;
 var name="购物袋（"+size+"）";
 var ex=(S.fastCart||[]).filter(function(i){
  return i.name===name&&i.status==="new"&&i.price===price})[0];
 if(ex)ex.qty++;
 else S.fastCart.push({key:uid("i"),dishId:"",name:name,price:price,
  basePrice:price,qty:1,note:"购物袋",status:"new",weight:0,retailBag:size});
 save();render();toast(name+" "+money(price)+" 已加入")}

