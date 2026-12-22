/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!bfOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 if(act==="send-order"){
  var t0=bfTable();
  if(t0){
   var news=(t0.order||[]).filter(function(i){return i.status==="new"&&!i.bfBill&&!i.bfBase&&!i.bfDip});
   if(news.length){
    var snap={tid:t0.id,keys:news.map(function(i){return i.key}),
     items:news.map(function(i){return i.name+"x"+i.qty}).join("、"),
     amt:bfR2(news.reduce(function(s,i){return s+i.price*i.qty},0))};
    setTimeout(function(){
     var tt=(S.tables||[]).filter(function(x){return x.id===snap.tid})[0];
     if(!tt)return;
     var sent=tt.order.filter(function(i){
      return snap.keys.indexOf(i.key)>=0&&i.status==="sent"});
     if(sent.length){
      if(!Array.isArray(tt.bfRounds))tt.bfRounds=[];
      tt.bfRounds.push({n:tt.bfRounds.length+1,at:nowT(),
       items:snap.items,amt:snap.amt});
      save()}},0)}}}
 var el=e.target.closest?e.target.closest("[data-bf-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-bf-act");
 e.stopPropagation();e.preventDefault();
 var t=bfTable();
 if(a==="seed-open")bfSeedOpen();
 else if(a==="seed-apply")bfSeedApply();
 else if(a==="return-open")bfReturnOpen();
 else if(a==="return-search"){
  var q=(document.getElementById("bf-ret-q")||{}).value||"";
  document.getElementById("bfRetRes").innerHTML=bfBillRowsHtml(bfFindBills(q))}
 else if(a==="return-all"){
  var reason=(document.getElementById("bf-ret-reason")||{}).value||"其他";
  S._bfVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(b){
   return b.id===el.getAttribute("data-id")})[0];
  if(bill&&typeof billVoidModal==="function")billVoidModal(bill)}
 else if(a==="wait-call")bfWaitCall(el.getAttribute("data-id"));
 else if(a==="wait-pass")bfWaitPass(el.getAttribute("data-id"));
 else if(a==="wait-seat")bfWaitSeat(el.getAttribute("data-id"));
 else if(a==="wait-care"){
  if(!Array.isArray(S.buffetWaitCare))S.buffetWaitCare=[];
  var wn=el.getAttribute("data-n"),wi=S.buffetWaitCare.indexOf(wn);
  if(wi>=0)S.buffetWaitCare.splice(wi,1);else S.buffetWaitCare.push(wn);
  save();render()}
 else if(a==="svc-done")bfSvcDone(el.getAttribute("data-tid"),el.getAttribute("data-id"));
 else if(!t){toast("先选一桌再操作")}
 else if(a==="pot"){var b1=bfBase(t);b1.pot=el.getAttribute("data-n");
  b1.flavors=b1.flavors.slice(0,bfPotSlots(b1.pot));
  bfSyncBase(t);save();render()}
 else if(a==="flavor"){
  var b2=bfBase(t),fn=el.getAttribute("data-n"),fi=b2.flavors.indexOf(fn);
  if(fi>=0)b2.flavors.splice(fi,1);
  else if(b2.flavors.length>=bfPotSlots(b2.pot)){
   toast(b2.pot+" 最多选 "+bfPotSlots(b2.pot)+" 种锅底，先取消一种");return}
  else b2.flavors.push(fn);
  bfSyncBase(t);save();render()}
 else if(a==="spice"){bfBase(t).spice=el.getAttribute("data-n");
  bfSyncBase(t);save();render()}
 else if(a==="avoid"){
  var b3=bfBase(t),an=el.getAttribute("data-n"),ai=b3.avoid.indexOf(an);
  if(ai>=0)b3.avoid.splice(ai,1);else b3.avoid.push(an);
  bfSyncBase(t);save();render()}
 else if(a==="dip-apply"){
  var b4=bfBase(t);b4.dipOn=true;
  b4.dipPeople=Math.max(1,parseInt((document.getElementById("bf-dip-people")||{}).value,10)||bfHeadTotal(t)||1);
  bfSyncBase(t);save();render();toast("蘸料 "+b4.dipPeople+" 人已入单")}
 else if(a==="plan"){
  var plan=bfPlan(t);plan.type=el.getAttribute("data-t");
  if(plan.type==="pkg"&&!plan.pkgId)plan.pkgId=bfIsBuffet()?"bf-pkg-dinner":"bf-pkg-duo";
  bfSyncBilling(t);save();render()}
 else if(a==="pkg"){bfPlan(t).type="pkg";bfPlan(t).pkgId=el.getAttribute("data-id");
  bfSyncBilling(t);save();render()}
 else if(a==="pkg-qty"){
  var pl=bfPlan(t);pl.qty=Math.max(1,pl.qty+(+el.getAttribute("data-d")));
  bfSyncBilling(t);save();render()}
 else if(a==="head"){
  var heads=bfHeads(t),k=el.getAttribute("data-k");
  heads[k]=Math.max(0,heads[k]+(+el.getAttribute("data-d")));
  if(typeof syncPerPersonFees==="function")syncPerPersonFees(t);
  bfSyncTable(t);save();render()}
 else if(a==="half"){_bfHalf=el.getAttribute("data-v")==="1";render()}
 else if(a==="add-dish")bfAddDish(t,el.getAttribute("data-id"),_bfHalf);
 else if(a==="call")bfCall(t,el.getAttribute("data-n"));
 else if(a==="care"){
  bfSvc(t);
  var cn=el.getAttribute("data-n"),ci=t.buffetCare.indexOf(cn);
  if(ci>=0)t.buffetCare.splice(ci,1);else t.buffetCare.push(cn);
  save();render()}
 else if(a==="cfg-save"){
  var cfg=bfCfg();
  function num(id,old){var v=parseFloat((document.getElementById(id)||{}).value);
   return isFinite(v)&&v>=0?v:old}
  cfg.adult=num("bf-cfg-adult",cfg.adult);
  cfg.child=num("bf-cfg-child",cfg.child);
  cfg.senior=num("bf-cfg-senior",cfg.senior);
  cfg.waitAvgMin=Math.max(1,num("bf-cfg-wait",cfg.waitAvgMin));
  cfg.pkgs.forEach(function(p,i){p.price=num("bf-cfg-pkg-"+i,p.price)});
  if(typeof gapCfg==="function"){
   gapCfg().buffetPrice=cfg.adult;
   gapCfg().buffetMinutes=num("bf-cfg-mins",gapCfg().buffetMinutes);
   gapCfg().buffetOverPer30=num("bf-cfg-over",gapCfg().buffetOverPer30)}
  if(typeof modeCfg==="function")modeCfg().dipPrice=num("bf-cfg-dip",modeCfg().dipPrice);
  if(typeof syncPerPersonFees==="function")syncPerPersonFees(t);
  bfSyncTable(t);save();render();toast("规则已保存")}
},true);
document.addEventListener("change",function(e){
 if(!bfOn()||!e.target||e.target.getAttribute("data-bf-change")!=="dip-on")return;
 var t=bfTable();if(!t)return;
 bfBase(t).dipOn=!!e.target.checked;
 bfSyncBase(t);save();render();
},true);
document.addEventListener("keydown",function(e){
 if(!bfOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="bf-ret-q"){
  e.preventDefault();
  document.getElementById("bfRetRes").innerHTML
   =bfBillRowsHtml(bfFindBills(e.target.value))}
},true);

