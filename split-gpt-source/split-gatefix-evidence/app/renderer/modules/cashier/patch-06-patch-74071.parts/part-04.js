/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 if(!cfOn())return;
 var actEl=e.target.closest?e.target.closest("[data-act]"):null;
 var act=actEl?actEl.getAttribute("data-act"):"";
 /* 点饮品 → 一屏选配（轻食甜品/咖啡套餐/称重走原流程直接入单） */
 if(act==="add-fast"){
  var d=dishById(actEl.getAttribute("data-id"));
  if(d&&!d.weighed&&!d.combo&&CF_DRINK_CATS.indexOf(d.cat)>=0){
   e.stopPropagation();e.preventDefault();
   if(d.soldout){toast(d.name+" 已售罄");return}
   cfSpecOpen(d.id,"");return}}
 /* 购物车点饮品名 → 改规格（原口味面板会双重计价，咖啡不用） */
 if(act==="cart-toggle"){
  var line=(S.fastCart||[]).filter(function(i){
   return i.key===actEl.getAttribute("data-k")})[0];
  if(line&&line.coffeeSpec){
   e.stopPropagation();e.preventDefault();
   cfSpecOpen(line.dishId,line.key);return}}
 if(act==="done-num"){
  e.stopPropagation();e.preventDefault();
  var dn=parseInt(actEl.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===dn){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(dn+" 号已取咖");return}
 if(act==="call-num"||act==="pass-num"||act==="recall"){
  var cn=parseInt(actEl.getAttribute("data-num"),10);
  setTimeout(function(){
   (S.queue||[]).forEach(function(q){
    if(q.num!==cn)return;
    if(act==="call-num"||act==="recall"){
     if(q.state!=="done"){q.state="called";q.calledAtTs=Date.now()}}
    if(act==="pass-num")q.state="passed"});
   save();
   var scr=document.getElementById("cfScreen");
   if(scr)scr.innerHTML=cfScreenHtml()},0)}
 if(act==="fast-hold"){
  var snap={type:cfType(),memberId:S.coffeeMemberId||"",pickupMin:cfPickupMin(),
   note:S.fastNote||"",holds:(S.holds||[]).map(function(h){return h.id})};
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.orderType=snap.type;nh.memberId=snap.memberId;
    nh.fastNote=snap.note;nh.pickupMin=snap.pickupMin;S.coffeeMemberId="";S.coffeePickupMin=0;save()}},0)}
 if(act==="hold-resume"){
  var hid=actEl.getAttribute("data-id");
  var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
  if(hd&&hd.fast)setTimeout(function(){
   if(hd.orderType)S.fastOrderType=hd.orderType;
   if(hd.memberId)S.coffeeMemberId=hd.memberId;
   if(hd.fastNote!=null)S.fastNote=hd.fastNote;
   if(hd.pickupMin!=null)S.coffeePickupMin=hd.pickupMin;
   save();render()},0)}
 var el=e.target.closest?e.target.closest("[data-cf-act]"):null;
 if(!el)return;
 var a=el.getAttribute("data-cf-act");
 e.stopPropagation();e.preventDefault();
 if(a==="spec-opt"){
  var gk=el.getAttribute("data-g"),n=el.getAttribute("data-n");
  var g=cfGroups().filter(function(x){return x.key===gk})[0];
  if(g.multi){var arr=_cfSpec.sel[gk]||[],ix=arr.indexOf(n);
   if(ix>=0)arr.splice(ix,1);else arr.push(n);
   _cfSpec.sel[gk]=arr}
  else _cfSpec.sel[gk]=(_cfSpec.sel[gk]===n)?"":n; /* 再点取消→必选未选禁用加入 */
  cfSpecRender()}
 else if(a==="spec-qty"){
  _cfSpec.qty=Math.max(1,Math.min(99,_cfSpec.qty+(+el.getAttribute("data-d"))));
  cfSpecRender()}
 else if(a==="spec-add")cfSpecAdd();
 else if(a==="spec-edit"){
  var l2=(S.fastCart||[]).filter(function(i){
   return i.key===el.getAttribute("data-k")})[0];
  if(l2)cfSpecOpen(l2.dishId,l2.key)}
 else if(a==="seed-open")cfSeedOpen();
 else if(a==="seed-apply")cfSeedApply();
 else if(a==="addon-sold"){
  var ad=cfCfg().addons[+el.getAttribute("data-i")];
  if(ad){ad.soldout=!ad.soldout;save();render();
   toast(ad.name+(ad.soldout?" 已沽清，选配里禁用":" 已恢复"))}}
 else if(a==="mem-pick"){S.coffeeMemberId=el.getAttribute("data-id");
  save();render();
  var m=cfMember();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.coffeeMemberId="";save();render()}
 else if(a==="pickup"){S.coffeePickupMin=+el.getAttribute("data-m")||0;
  save();render();
  toast(S.coffeePickupMin?"预约取咖：预计 "+cfTimeLabel(cfPickupAt()):"现在取咖")}
 else if(a==="label-open")cfLabelOpen(parseInt(el.getAttribute("data-num"),10));
 else if(a==="screen-open")cfScreenOpen();
 else if(a==="screen-close")cfScreenClose();
 else if(a==="void-open")cfVoidOpen();
 else if(a==="void-search")cfVoidSearch();
 else if(a==="void-go"){
  var reason=(document.getElementById("cf-void-reason")||{}).value||"";
  S._cfVoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(b){
   return b.id===el.getAttribute("data-id")})[0];
  if(bill)billVoidModal(bill)}
 else if(a==="queue-ready"){
  var rn=parseInt(el.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===rn&&q.state==="making"){
    q.state="ready";q.readyAt=Date.now()}});
  save();render();toast(rn+" 号已出杯，可叫号")}
 else if(a==="queue-done"){
  var qn2=parseInt(el.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===qn2){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(qn2+" 号已取咖")}
 else if(a==="queue-search"){
  var qv=parseInt(String((document.getElementById("cf-q-search")||{}).value||"")
   .replace(/[^0-9]/g,""),10);
  var row=document.getElementById("cf-q-"+qv);
  if(row){row.scrollIntoView({behavior:"smooth",block:"center"});
   row.classList.add("cf-highlight");
   setTimeout(function(){row.classList.remove("cf-highlight")},2000)}
  else toast("待取咖里没有 "+qv+" 号")}
 else if(a==="cfg-save"){
  var c=cfCfg();
  c.packMode=(document.getElementById("cf-pack-mode")||{}).value||"perCupDish";
  save();render();toast("咖啡规则已保存")}
},true);
/* 原备注面板的咖啡 chip 在咖啡下禁用（防双重计价），规格走改规格 */
document.addEventListener("click",function(e){
 if(!cfOn())return;
 var chip=e.target.closest?e.target.closest('[data-mact="tea-note"]'):null;
 if(chip&&chip.closest("#modalBox")){
  e.stopPropagation();e.preventDefault();
  toast("咖啡规格在订单行点「改规格」调整")}
},true);

