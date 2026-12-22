/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!bkOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 if(act==="fast-hold"){
  var snap={memberId:S.bakeryMemberId||"",note:S.fastNote||"",
   holds:(S.holds||[]).map(function(h){return h.id})};
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.memberId=snap.memberId;nh.fastNote=snap.note;
    nh.bakery=true;S.bakeryMemberId="";save()}},0)}
 if(act==="hold-resume"){
  var hid=actEl.getAttribute("data-id");
  var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
  if(hd&&hd.fast)setTimeout(function(){
   if(hd.memberId)S.bakeryMemberId=hd.memberId;
   if(hd.fastNote!=null)S.fastNote=hd.fastNote;
   save();render()},0)}
 /* 产品格点击：称重弹手动输重、饮品弹规格、过期批次拦截 */
 if(act==="add-fast"&&actEl){
  var d0=dishById(actEl.getAttribute("data-id"));
  if(d0&&(d0.weighed||bkIsDrinkDish(d0)||bkExpiredOnly(d0))){
   e.stopPropagation();e.preventDefault();
   if(bkExpiredOnly(d0)){toast(d0.name+" 批次已过期，不能售卖，先下架");return}
   if(d0.weighed)bkWeighOpen(d0);else bkDrinkOpen(d0);
   return}}
 var el=e.target.closest?e.target.closest("[data-bk-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-bk-act");
 e.stopPropagation();e.preventDefault();
 if(a==="plu-go"){
  var v=(document.getElementById("bk-plu")||{}).value||"";
  bkPluAdd(v);
  var pi=document.getElementById("bk-plu");if(pi)pi.value=""}
 else if(a==="seed-open")bkSeedOpen();
 else if(a==="seed-apply")bkSeedApply();
 else if(a==="mem-pick"){S.bakeryMemberId=el.getAttribute("data-id");
  save();render();
  var m=bkMember();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.bakeryMemberId="";save();render()}
 else if(a==="weigh-quick"){
  _bkWeigh.jin=parseFloat(el.getAttribute("data-v"))||0.5;bkWeighRender()}
 else if(a==="weigh-do")bkWeighDo();
 else if(a==="pair-add"){
  var pd=dishById(el.getAttribute("data-id"));if(pd)bkDrinkOpen(pd)}
 else if(a==="drink-opt"){
  var g=el.getAttribute("data-g"),val=el.getAttribute("data-v");
  if(g==="温度")_bkDrink.temp=val;
  else if(g==="甜度")_bkDrink.sweet=val;
  else if(g==="杯型")_bkDrink.size=val;
  bkDrinkRender()}
 else if(a==="drink-do")bkDrinkDo();
 else if(a==="cake-open")bkCakeOpen();
 else if(a==="cake-save")bkCakeSave();
 else if(a==="bookings-open")bkBookingsOpen();
 else if(a==="res-tail"){
  var r1=bkData().reservations.filter(function(r){
   return r.id===el.getAttribute("data-id")})[0];
  if(r1)bkResTailAdd(r1)}
 else if(a==="res-next"||a==="res-cancel"){
  var r2=bkData().reservations.filter(function(r){
   return r.id===el.getAttribute("data-id")})[0];
  if(r2){
   if(a==="res-cancel")r2.status="已取消";
   else r2.status=r2.status==="待制作"?"制作中"
    :r2.status==="制作中"?"待取货":"已取货";
   if(typeof log==="function")log("蛋糕预订",r2.customer+" "+r2.cake+" → "+r2.status);
   save();render();
   if(view==="bakery")closeModal();else bkBookingsOpen();
   toast(r2.cake+"："+r2.status)}}
 else if(a==="batch-open")bkBatchOpen();
 else if(a==="batch-register")bkBatchRegister();
 else if(a==="batch-add")bkBatchAdd(el.getAttribute("data-id"));
 else if(a==="batch-sold"||a==="batch-del"){
  var b=bkData();
  if(a==="batch-sold"){
   var bs=b.batches.filter(function(x){return x.id===el.getAttribute("data-id")})[0];
   if(bs){bs.status="已售完";toast(bs.item+" 已售完")}}
  else{b.batches=b.batches.filter(function(x){
   return x.id!==el.getAttribute("data-id")});toast("批次已下架")}
  save();bkBatchOpen();render()}
 else if(a==="return-open")bkReturnOpen();
 else if(a==="return-search"){
  var q=(document.getElementById("bk-ret-q")||{}).value||"";
  document.getElementById("bkRetRes").innerHTML=bkBillRowsHtml(bkFindBills(q))}
 else if(a==="return-pick"||a==="return-all"){
  var reason=(document.getElementById("bk-ret-reason")||{}).value||"其他";
  S._bkVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(x){
   return x.id===el.getAttribute("data-id")})[0];
  if(bill)billVoidModal(bill)}
 else if(a==="cfg-save"){
  var c=bkCfg();
  c.nearHours=Math.max(1,parseFloat((document.getElementById("bk-near-hours")||{}).value)||6);
  c.nearDisc=Math.min(10,Math.max(1,parseFloat((document.getElementById("bk-near-disc")||{}).value)||7));
  c.depositPct=Math.min(100,Math.max(0,parseFloat((document.getElementById("bk-dep-pct")||{}).value)||0));
  save();render();toast("烘焙规则已保存")}
},true);
document.addEventListener("keydown",function(e){
 if(!bkOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="bk-plu"){
  e.preventDefault();e.stopPropagation();
  var v=e.target.value;e.target.value="";bkPluAdd(v)}
 else if(e.target.id==="bk-ret-q"){
  e.preventDefault();
  document.getElementById("bkRetRes").innerHTML
   =bkBillRowsHtml(bkFindBills(e.target.value))}
 else if(e.target.id==="bk-weigh-jin"||e.target.id==="bk-weigh-gram"){
  e.preventDefault();bkWeighDo()}
},true);

