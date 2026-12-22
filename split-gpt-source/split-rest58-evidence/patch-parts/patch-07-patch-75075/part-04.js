/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!rtOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 if(act==="fast-hold"){
  var snap={memberId:S.retailMemberId||"",note:S.fastNote||"",
   promoId:S.retailPromoId||"",
   holds:(S.holds||[]).map(function(h){return h.id})};
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.memberId=snap.memberId;nh.fastNote=snap.note;
    nh.retailPromoId=snap.promoId;nh.retail=true;
    S.retailMemberId="";S.retailPromoId="";save()}},0)}
 if(act==="hold-resume"){
  var hid=actEl.getAttribute("data-id");
  var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
  if(hd&&hd.fast)setTimeout(function(){
   if(hd.memberId)S.retailMemberId=hd.memberId;
   if(hd.fastNote!=null)S.fastNote=hd.fastNote;
   if(hd.retailPromoId)S.retailPromoId=hd.retailPromoId;
   save();render()},0)}
 if(act==="retail-scan"){
  e.stopPropagation();e.preventDefault();
  var inp=document.getElementById("rt-scan")
   ||document.getElementById("fastSearch");
  if(inp){inp.focus();inp.select()}
  toast("扫条码，或输条码回车");return}
 var el=e.target.closest?e.target.closest("[data-rt-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-rt-act");
 e.stopPropagation();e.preventDefault();
 if(a==="scan-go"){
  var v=(document.getElementById("rt-scan")||{}).value||"";
  rtScanAdd(v);
  var si=document.getElementById("rt-scan");if(si)si.value=""}
 else if(a==="scan-pick"){
  var d=dishById(el.getAttribute("data-id"));
  closeModal();
  if(d&&d.weighed&&typeof weighModal==="function")weighModal(d,"fast");
  else if(d){addToOrder(S.fastCart,d,1,"",0,null,
   typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
   save();render();toast(d.name+" 已加入")}}
 else if(a==="seed-open")rtSeedOpen();
 else if(a==="seed-apply")rtSeedApply();
 else if(a==="mem-pick"){S.retailMemberId=el.getAttribute("data-id");
  save();render();
  var m=rtMember();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.retailMemberId="";save();render()}
 else if(a==="bag")rtBagAdd(el.getAttribute("data-s")||"中");
 else if(a==="promo-open")rtPromoOpen();
 else if(a==="promo-seed")rtPromoSeed();
 else if(a==="promo-pick"){S.retailPromoId=el.getAttribute("data-id");
  save();closeModal();render();toast("促销已选，结账自动抵扣")}
 else if(a==="qty-open")rtQtyOpen(el.getAttribute("data-k"));
 else if(a==="qty-step"){
  var cur=parseInt((document.getElementById("rt-qty-in")||{}).value,10)||_rtLine.qty;
  _rtLine.qty=Math.max(1,Math.min(rtCfg().qtyMax,cur+(+el.getAttribute("data-d"))));
  rtQtyRender()}
 else if(a==="qty-set"){_rtLine.qty=+el.getAttribute("data-n");rtQtyRender()}
 else if(a==="qty-do")rtQtyDo();
 else if(a==="price-open")rtPriceOpen(el.getAttribute("data-k"));
 else if(a==="price-do")rtPriceDo();
 else if(a==="return-open")rtReturnOpen();
 else if(a==="return-search"){
  var q=(document.getElementById("rt-ret-q")||{}).value||"";
  document.getElementById("rtRetRes").innerHTML=rtBillRowsHtml(rtFindBills(q),"return")}
 else if(a==="return-pick"||a==="return-all"){
  var reason=(document.getElementById("rt-ret-reason")||{}).value||"其他";
  S._rtVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(b){
   return b.id===el.getAttribute("data-id")})[0];
  if(bill)billVoidModal(bill)}
 else if(a==="exchange-open")rtExchangeOpen();
 else if(a==="exchange-search"){
  var q2=(document.getElementById("rt-ex-q")||{}).value||"";
  document.getElementById("rtExRes").innerHTML=rtBillRowsHtml(rtFindBills(q2),"exchange")}
 else if(a==="exchange-pick")
  rtExchangePick(el.getAttribute("data-id"),parseInt(el.getAttribute("data-idx"),10));
 else if(a==="exchange-new-search")rtExchangeNewSearch();
 else if(a==="exchange-do")rtExchangeDo(el.getAttribute("data-id"));
 else if(a==="cfg-save"){
  var c=rtCfg();
  c.bagSmall=Math.max(0,parseFloat((document.getElementById("rt-bag-s")||{}).value)||0);
  c.bagMid=Math.max(0,parseFloat((document.getElementById("rt-bag-m")||{}).value)||0);
  c.bagLarge=Math.max(0,parseFloat((document.getElementById("rt-bag-l")||{}).value)||0);
  c.priceBossOnly=!!(document.getElementById("rt-price-boss")||{}).checked;
  if(typeof modeCfg==="function")modeCfg().bagPrice=c.bagMid;
  save();render();toast("零售规则已保存")}
},true);
document.addEventListener("keydown",function(e){
 if(!rtOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="rt-scan"){
  e.preventDefault();e.stopPropagation();
  var v=e.target.value;e.target.value="";rtScanAdd(v)}
 else if(e.target.id==="rt-ret-q"){
  e.preventDefault();
  document.getElementById("rtRetRes").innerHTML
   =rtBillRowsHtml(rtFindBills(e.target.value),"return")}
 else if(e.target.id==="rt-ex-q"){
  e.preventDefault();
  document.getElementById("rtExRes").innerHTML
   =rtBillRowsHtml(rtFindBills(e.target.value),"exchange")}
 else if(e.target.id==="rt-ex-new-q"){
  e.preventDefault();rtExchangeNewSearch()}
},true);

