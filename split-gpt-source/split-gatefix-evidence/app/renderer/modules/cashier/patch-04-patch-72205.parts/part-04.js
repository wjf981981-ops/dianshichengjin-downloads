/* ---------- 点击处理（capture，先于原 dispatcher） ---------- */
document.addEventListener("click",function(e){
 var el=e.target.closest?e.target.closest("[data-fc2-act]"):null;
 if(fc2On()){
  var actEl=e.target.closest?e.target.closest("[data-act]"):null;
  var act=actEl?actEl.getAttribute("data-act"):"";
  if(act==="done-num"){
   e.stopPropagation();e.preventDefault();
   var dn=parseInt(actEl.getAttribute("data-num"),10);
   (S.queue||[]).forEach(function(q){
    if(q.num===dn){q.state="done";q.status="done";q.doneAt=Date.now()}});
   save();render();toast(dn+" 号已取餐");return}
  if(act==="call-num"||act==="pass-num"||act==="recall"){
   var cn=parseInt(actEl.getAttribute("data-num"),10);
   setTimeout(function(){
    (S.queue||[]).forEach(function(q){
     if(q.num!==cn)return;
     if(act==="call-num"||act==="recall"){
      if(q.state!=="done"){q.state="called";q.calledAtTs=Date.now()}}
     if(act==="pass-num")q.state="passed"});
    save();
    var scr=document.getElementById("fc2Screen");
    if(scr)scr.innerHTML=fc2ScreenHtml()},0)}
  if(act==="fast-hold"){
   var snap={type:fc2Type(),memberId:S.fastMemberId||"",
    note:S.fastNote||"",holds:(S.holds||[]).map(function(h){return h.id})};
   setTimeout(function(){
    var nh=(S.holds||[]).filter(function(h){
     return snap.holds.indexOf(h.id)<0&&h.fast})[0];
    if(nh){nh.orderType=snap.type;nh.memberId=snap.memberId;
     nh.fastNote=snap.note;S.fastMemberId="";save()}},0)}
  if(act==="hold-resume"){
   var hid=actEl.getAttribute("data-id");
   var hd=(S.holds||[]).filter(function(h){return h.id===hid})[0];
   if(hd&&hd.fast)setTimeout(function(){
    if(hd.orderType)S.fastOrderType=hd.orderType;
    if(hd.memberId)S.fastMemberId=hd.memberId;
    if(hd.fastNote!=null)S.fastNote=hd.fastNote;
    save();render()},0)}
 }
 if(!el)return;
 var a=el.getAttribute("data-fc2-act");
 e.stopPropagation();e.preventDefault();
 if(a==="clear-do"){S.fastCart=[];S.fastMemberId="";_fc2StripClosed=false;
  save();closeModal();render();toast("订单已清空")}
 else if(a==="addon-close"){_fc2StripClosed=true;render()}
 else if(a==="addon-add")fc2AddOnAdd(el.getAttribute("data-id"),
  el.getAttribute("data-where"));
 else if(a==="combo-opt"){
  var gi=+el.getAttribute("data-g"),oi=+el.getAttribute("data-o");
  var g=fc2ComboCalc().groups[gi],sel=_fc2Combo.sel[gi]||[];
  if(g.multi){var ix=sel.indexOf(oi);
   if(ix>=0)sel.splice(ix,1);else sel.push(oi)}
  else sel=(sel.indexOf(oi)>=0&&!g.required)?[]:[oi];
  _fc2Combo.sel[gi]=sel;fc2ComboRender()}
 else if(a==="combo-qty"){
  _fc2Combo.qty=Math.max(1,Math.min(99,_fc2Combo.qty+(+el.getAttribute("data-d"))));
  fc2ComboRender()}
 else if(a==="combo-add")fc2ComboAdd();
 else if(a==="combo-legacy-add"){
  var d=dishById(el.getAttribute("data-id"));
  var noteEl=document.getElementById("fc2-combo-note");
  var parts=[];
  var its=(d.comboItems||[]).map(function(id){
   var x=dishById(id);return x?x.name:""}).filter(Boolean);
  if(its.length)parts.push("套餐明细："+its.join("、"));
  var fx=(d.comboFixed||[]).map(function(id){
   var x=dishById(id);return x?x.name:""}).filter(Boolean);
  if(fx.length)parts.push("固定配菜："+fx.join("、"));
  if(noteEl&&noteEl.value.trim())parts.push(noteEl.value.trim());
  addToOrder(S.fastCart,d,1,parts.join("；"),0,null,null);
  save();closeModal();render();toast(d.name+" 已加入")}
 else if(a==="combo-cfg"){
  var cid=el.getAttribute("data-id")||(_fc2Combo&&_fc2Combo.dishId);
  fc2ComboCfgOpen(cid)}
 else if(a==="combo-cfg-save")fc2ComboCfgSave(el.getAttribute("data-id"));
 else if(a==="mem-pick"){S.fastMemberId=el.getAttribute("data-id");
  save();render();
  var m=fc2Member();if(m)toast("已绑会员："+m.name)}
 else if(a==="mem-clear"){S.fastMemberId="";save();render()}
 else if(a==="screen-open")fc2ScreenOpen();
 else if(a==="screen-close")fc2ScreenClose();
 else if(a==="void-open")fc2VoidOpen();
 else if(a==="void-search")fc2VoidSearch();
 else if(a==="void-go"){
  var reason=(document.getElementById("fc2-void-reason")||{}).value||"";
  S._fc2VoidReason=reason;save();
  var bill=(S.bills||[]).filter(function(b){
   return b.id===el.getAttribute("data-id")})[0];
  if(bill)billVoidModal(bill)}
 else if(a==="queue-ready"){
  var rn=parseInt(el.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===rn&&q.state==="making"){
    q.state="ready";q.readyAt=Date.now()}});
  save();render();toast(rn+" 号已出餐，可叫号")}
 else if(a==="queue-done"){
  var qn2=parseInt(el.getAttribute("data-num"),10);
  (S.queue||[]).forEach(function(q){
   if(q.num===qn2){q.state="done";q.status="done";q.doneAt=Date.now()}});
  save();render();toast(qn2+" 号已取餐")}
 else if(a==="queue-search"){
  var qv=parseInt(String((document.getElementById("fc2-q-search")||{}).value||"")
   .replace(/[^0-9]/g,""),10);
  var row=document.getElementById("fc2-q-"+qv);
  if(row){row.scrollIntoView({behavior:"smooth",block:"center"});
   row.classList.add("fc2-highlight");
   setTimeout(function(){row.classList.remove("fc2-highlight")},2000)}
  else toast("待取餐里没有 "+qv+" 号")}
 else if(a==="cfg-save"){
  var c=fc2Cfg();
  c.packMode=(document.getElementById("fc2-pack-mode")||{}).value||"perItem";
  c.stationPrint=!!(document.getElementById("fc2-station-print")||{}).checked;
  c.addOnOn=!!(document.getElementById("fc2-addon-on")||{}).checked;
  save();render();toast("快餐规则已保存")}
},true);

