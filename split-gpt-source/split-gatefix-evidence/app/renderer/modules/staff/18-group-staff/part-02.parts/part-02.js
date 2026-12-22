function bulkDo(){
 var kind=_bulkKind,C=bulkCfg(kind);
 var sel=document.getElementById("bulk-op");if(!sel)return;
 var o=C.ops.filter(function(x){return x.v===sel.value})[0];if(!o)return;
 if(C.perm&&typeof permCan==="function"&&!permCan(C.perm)){
  toast("当前职务「"+currentRoleName()+"」没有这个权限，请店长在人员角色里勾选");return}
 if((kind==="people"||kind==="storeacct")&&typeof grpCtx==="function"&&!grpCtx().logged){
  toast("登录集团账号后才能批量改");return}
 var ids=[].slice.call(document.querySelectorAll(".bulk-item:checked")).map(function(c){return c.value});
 if(!ids.length){toast("先勾选要批量设置的"+C.title);return}
 if(o.danger&&!document.getElementById("bulk-confirm").checked){
  toast("先勾「我确认批量执行这个操作」");return}
 var val="";
 if(o.field==="sel")val=document.getElementById("bulk-val-sel").value;
 else if(o.field==="num"){val=parseFloat(document.getElementById("bulk-val-num").value);
  if(isNaN(val)){toast("填数值");return}}
 else if(o.field==="text")val=document.getElementById("bulk-val-text").value.trim();
 else if(o.field==="date"){val=document.getElementById("bulk-val-date").value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(val)){toast("选日期");return}}
 var items=C.items.filter(function(x){return ids.indexOf(x.id)>=0});
 var done=0,skip=0,delIds=[];
 function pct(old,p){return Math.max(0,Math.round((old||0)*(1+p/100)*100)/100)}
 items.forEach(function(x){
  var d=x.obj,ok=true;
  if(kind==="dish"){
   if(o.v==="soldout-on")d.soldout=true;
   else if(o.v==="soldout-off")d.soldout=false;
   else if(o.v==="cat")d.cat=val;
   else if(o.v==="station")d.station=val;
   else if(o.v==="price-pct"){d.price=pct(d.price,val);if(d.member)d.member=pct(d.member,val)}
   else if(o.v==="price-add"){d.price=Math.max(0,Math.round(((d.price||0)+val)*100)/100);
    if(d.member)d.member=Math.max(0,Math.round(((d.member||0)+val)*100)/100)}
   else if(o.v==="member-pct")d.member=pct(d.member||d.price,val);
   else if(o.v==="member-disc")d.member=Math.round((d.price||0)*val/10*100)/100;
   else if(o.v==="pack-fee")d.packFee=Math.max(0,val);
   else if(o.v==="addon-fee")d.addonFee=Math.max(0,val);
   else if(o.v==="unit")d.unit=val;
   else if(o.v==="taste")d.taste=val;
   else if(o.v==="method")d.method=val;
   else if(o.v==="flag-on")d[val]=true;
   else if(o.v==="flag-off")d[val]=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="cat"){
   if(o.v==="combo-on"){if(!Array.isArray(S.comboCats))S.comboCats=[];
    if(S.comboCats.indexOf(d)<0)S.comboCats.push(d)}
   else if(o.v==="combo-off")S.comboCats=(S.comboCats||[]).filter(function(c){return c!==d});
   else if(o.v==="delete"){
    if((S.dishes||[]).some(function(x2){return x2.cat===d}))ok=false;
    else delIds.push(d)}}
  else if(kind==="table"){
   if(o.v==="area")d.area=val;
   else if(o.v==="type"){d.type=val;
    var ty=(S.types||[]).filter(function(t){return t.name===val})[0];
    if(ty)d.seats=ty.seats}
   else if(o.v==="seats")d.seats=Math.max(1,Math.round(val));
   else if(o.v==="delete"){
    if(d.status!=="free"||(d.order&&d.order.length))ok=false;
    else delIds.push(d.id)}}
  else if(kind==="area"){
   if(o.v==="merge"){
    if(d===val)ok=false;
    else{(S.tables||[]).forEach(function(t){if(t.area===d)t.area=val});
     (S.printers||[]).forEach(function(pr){
      pr.areas=bulkUniq((pr.areas||[]).map(function(a){return a===d?val:a}))});
     delIds.push(d)}}
   else if(o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.area===d}))ok=false;
    else delIds.push(d)}}
  else if(kind==="type"){
   if(o.v==="seats"){d.seats=Math.max(1,Math.round(val));
    (S.tables||[]).forEach(function(t){if(t.type===d.name)t.seats=d.seats})}
   else if(o.v==="min")d.min=Math.max(0,val);
   else if(o.v==="fee")d.fee=Math.max(0,val);
   else if(o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.type===d.name}))ok=false;
    else delIds.push(d.name)}}
  else if(kind==="market"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="temp"){
   if(o.v==="cat")d.cat=val;
   else if(o.v==="price-pct"){d.price=pct(d.price,val);if(d.member)d.member=pct(d.member,val)}
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="member"){
   if(o.v==="level")d.level=val;
   else if(o.v==="status")d.cardStatus=val;
   else if(o.v==="tag-add"){if(!val)ok=false;
    else{d.tags=d.tags||[];if(d.tags.indexOf(val)<0)d.tags.push(val)}}
   else if(o.v==="tag-del"){if(!val)ok=false;
    else d.tags=(d.tags||[]).filter(function(t){return t!==val})}
   else if(o.v==="channel")d.channel=val;
   else if(o.v==="cardtype")d.cardType=val;
   else if(o.v==="black-on"){d.blacklist=true;d.blackReason=val||d.blackReason||""}
   else if(o.v==="black-off"){d.blacklist=false;d.blackReason=""}}
  else if(kind==="level"){
   if(o.v==="discount")d.discount=Math.max(1,Math.min(100,Math.round(val*10)));
   else if(o.v==="rate")d.pointsRate=Math.max(0,val);
   else if(o.v==="delete"){
    if(S.memberLevels.length-delIds.length<=1)ok=false;
    else if((S.members||[]).some(function(m){return m.level===d.name}))ok=false;
    else delIds.push(d.id)}}
  else if(kind==="mpromo"||kind==="promo"||kind==="pack"||kind==="coupon"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="level")d.level=val;
   else if(o.v==="channels")d.channels=val;
   else if(o.v==="channel")d.channel=val;
   else if(o.v==="audience")d.audience=val;
   else if(o.v==="start")d.start=val;
   else if(o.v==="end")d.end=val;
   else if(o.v==="budget")d.budget=Math.max(0,val);
   else if(o.v==="perlimit")d.perLimit=Math.max(0,Math.round(val));
   else if(o.v==="dailylimit")d.dailyLimit=Math.max(0,Math.round(val));
   else if(o.v==="quota")d.quota=Math.max(0,Math.round(val));
   else if(o.v==="stack-on")d.stackable=true;
   else if(o.v==="stack-off")d.stackable=false;
   else if(o.v==="giftratio"){d.giftRatio=Math.max(0,val);d.giftMode="ratio"}
   else if(o.v==="pointsratio"){d.pointsRatio=Math.max(0,val);d.pointsMode="ratio"}
   else if(o.v==="tag")d.tag=val;
   else if(o.v==="stock-add")d.stock=Math.max(0,(d.stock||0)+Math.round(val));
   else if(o.v==="stock-set")d.stock=Math.max(0,Math.round(val));
   else if(o.v==="days")d.days=Math.max(1,Math.round(val));
   else if(o.v==="cat")d.cat=val;
   else if(o.v==="refund-on")d.refundReturn=true;
   else if(o.v==="refund-off")d.refundReturn=false;
   else if(o.v==="transfer-on")d.transferable=true;
   else if(o.v==="transfer-off")d.transferable=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="stock"){
   if(o.v==="warn")d.warn=Math.max(0,val);
   else if(o.v==="maxqty")d.maxQty=Math.max(0,val);
   else if(o.v==="warehouse")d.warehouse=val;
   else if(o.v==="supplier")d.supplier=val;
   else if(o.v==="unit")d.unit=val;
   else if(o.v==="cost-pct")d.cost=pct(d.cost,val);
   else if(o.v==="location")d.location=val;
   else if(o.v==="delete"){
    if((d.qty||0)>0)ok=false;else delIds.push(d.id)}}
  else if(kind==="supplier"){
   if(o.v==="terms")d.terms=val;
   else if(o.v==="cats")d.cats=val;
   else if(o.v==="delete"){
    var used=(S.inventory||[]).some(function(i){return i.supplier===d.name});
    var pend=(S.purchaseOrders||[]).some(function(p){
     return p.supplier===d.name&&(p.status==="待到货"||p.status==="部分到货")});
    if(used||pend)ok=false;else delIds.push(d.id)}}
  else if(kind==="printer"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="paper")d.paper=val;
   else if(o.v==="interface")d.interface=val;
   else if(o.v==="kind"){d.kind=val;d.cat=val}
   else if(o.v==="areas")d.areas=val?[val]:[];
   else if(o.v==="fault"){d.fault=val;d.on=val!=="离线"}
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="device"){
   var dv=ensureDevices();
   if(d==="scale")ok=false;
   else if(o.v==="on"){if(!dv[d])ok=false;else dv[d].on=true}
   else if(o.v==="off"){if(!dv[d])ok=false;else dv[d].on=false}
   else if(o.v==="iface"){
    if(!dv[d]||(DEV_IFACES[d]||[]).indexOf(val)<0)ok=false;
    else dv[d].iface=val}}
  else if(kind==="people"){
   if(o.v==="store")d.store=val;
   else if(o.v==="dept")d.dept=val;
   else if(o.v==="title")d.title=val;
   else if(o.v==="role")d.roleId=val;
   else if(o.v==="admin-on"){if(d.id==="me")ok=false;else d.admin=true}
   else if(o.v==="admin-off"){if(d.id==="me")ok=false;else d.admin=false}
   else if(o.v==="discMin"){if(val<1||val>100)ok=false;else d.discMin=val}
   else if(o.v==="discAmt"){if(val<0)ok=false;else d.discAmt=val}
   else if(o.v==="roundAmt"){if(val<0)ok=false;else d.roundAmt=val}
   else if(o.v==="delete"){
    if(d.id==="me")ok=false;else delIds.push(d.id)}}
  else if(kind==="role"){
   if(o.v==="mod-on"||o.v==="op-on")d.perms[val]=true;
   else if(o.v==="mod-off"||o.v==="op-off")d.perms[val]=false;
   else if(o.v==="delete"){
    if(d.builtin)ok=false;else delIds.push(d.id)}}
  else if(kind==="storeacct"){
   if(o.v==="on"){if(d.id===S.currentStoreId)ok=false;
    else if(typeof openStoreAcct==="function")openStoreAcct(d);else d.status="active"}
   else if(o.v==="off"){if(d.id===S.currentStoreId)ok=false;
    else if(typeof closeStoreAcct==="function")closeStoreAcct(d);else d.status="disabled"}
   else if(o.v==="expire")d.expire=val;
   else if(o.v==="remove"){if(d.id===S.currentStoreId)ok=false;else d.groupId=""}}
  else if(kind==="reserve"){
   if(o.v==="status")d.status=val;
   else if(o.v==="sales")d.sales=val;
   else if(o.v==="delete"){
    if(d.status!=="已取消"&&d.status!=="爽约")ok=false;
    else delIds.push(d.id)}}
  if(ok)done++;else skip++});
 if(delIds.length){
  if(kind==="dish")S.dishes=S.dishes.filter(function(d){return delIds.indexOf(d.id)<0});
  else if(kind==="cat"){S.cats=S.cats.filter(function(c){return delIds.indexOf(c)<0});
   S.comboCats=(S.comboCats||[]).filter(function(c){return delIds.indexOf(c)<0})}
  else if(kind==="table")S.tables=S.tables.filter(function(t){return delIds.indexOf(t.id)<0});
  else if(kind==="area"){S.areas=S.areas.filter(function(a){return delIds.indexOf(a)<0});
   (S.printers||[]).forEach(function(pr){
    pr.areas=(pr.areas||[]).filter(function(a){return delIds.indexOf(a)<0})})}
  else if(kind==="type")S.types=S.types.filter(function(t){return delIds.indexOf(t.name)<0});
  else if(kind==="market"){var pc=ensurePriceCfg();
   pc.markets=pc.markets.filter(function(m){return delIds.indexOf(m.id)<0})}
  else if(kind==="temp")S.settings.tempPresets=tempPresets().filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="level")S.memberLevels=S.memberLevels.filter(function(l){return delIds.indexOf(l.id)<0});
  else if(kind==="mpromo"){S.memberPromos=S.memberPromos.filter(function(p){return delIds.indexOf(p.id)<0});
   if(delIds.indexOf(mpEditId)>=0)mpEditId=""}
  else if(kind==="pack")S.rechargePacks=S.rechargePacks.filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="promo"){S.promos=S.promos.filter(function(p){return delIds.indexOf(p.id)<0});
   if(delIds.indexOf(promoEditId)>=0)promoEditId=""}
  else if(kind==="coupon")S.coupons=S.coupons.filter(function(c){return delIds.indexOf(c.id)<0});
  else if(kind==="stock")S.inventory=S.inventory.filter(function(i){return delIds.indexOf(i.id)<0});
  else if(kind==="supplier")S.suppliers=S.suppliers.filter(function(s){return delIds.indexOf(s.id)<0});
  else if(kind==="printer")S.printers=S.printers.filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="people"){var cx=cxEnsure();
   cx.people=cx.people.filter(function(p){return delIds.indexOf(p.id)<0})}
  else if(kind==="role")S.staffRoles=S.staffRoles.filter(function(r){return delIds.indexOf(r.id)<0});
  else if(kind==="reserve")S.reservations=S.reservations.filter(function(r){return delIds.indexOf(r.id)<0})}
 log("批量设置",C.title+" · "+o.label+" · 成功"+done+"个"+(skip?" · 跳过"+skip+"个":""));
 closeModal();render();
 toast("批量设置完成："+C.title+" "+o.label+" 成功 "+done+" 个"+(skip?"，跳过 "+skip+" 个":""))}

var PERM_ACT_MAP={"return-dish":"op_returnDish","return-all":"op_returnDish","return-list":"op_returnDish","return-reason-do":"op_returnDish","return-new-do":"op_returnDish","return-all-new-do":"op_returnDish","return-all-reason-do":"op_returnDish","gift":"op_giftDish","gift-list":"op_giftDish","bill-return-dish":"op_returnDish",
 "bill-refund":"op_refund","dl-refund":"op_refund","dl-refund-save":"op_refund",
 "bill-reverse":"op_reverse","bill-void":"op_refund",
 "bill-void-part":"op_refund","bill-void-all":"op_refund",
 "credit-repay":"op_checkout","credit-repay-do":"op_checkout",
 "batch-price":"op_price","batch-price-do":"op_price",
 "dish-save":"op_price","dish-edit":"op_price","dish-del":"op_price",
 "co-confirm":"op_checkout","checkout":"op_checkout","table-checkout":"op_checkout",
 "add-dish":"op_order","add-fast":"op_order","add-pre":"op_order",
 "qty":"op_order","send-order":"op_order","hold-save":"op_order",
 "gift-dish":"op_giftDish","dish-gift":"op_giftDish",
 "item-price":"op_price","item-disc":"op_discount","item-qty":"op_order","temp-add":"op_order",
 "reserve-export":"op_reportView","export-csv":"op_reportView","printer-del":"op_financeOp",
 "dl-report-export":"op_reportView","grp-report-export":"op_reportView",
 "grp-report-print":"op_reportView","rep-export":"op_reportView",
 "rep-print":"op_reportView","data-report-export":"op_reportView",
 "member-report-export":"op_reportView","mkt-export":"op_reportView",
 "res-rep-export":"op_reportView","res-rep-detail-export":"op_reportView",
 "gap-deposit":"op_refund","gap-guest-list":"op_reserveOp",
 "gap-dish-restore":"op_price","gap-cache":"op_financeOp",
 "gap-save-biz":"op_financeOp","gap-save-dish":"op_financeOp",
 "gap-save-level":"op_financeOp","gap-save-pay":"op_financeOp",
 "gap-save-print":"op_financeOp","gap-save-stockmode":"op_financeOp",
 "level-del":"op_memberOp","pack-del":"op_memberOp","pack-copy":"op_memberOp","pack-copy-text":"op_memberOp","pack-add":"op_memberOp","pack-save":"op_memberOp","pack-toggle":"op_memberOp","pack-clear-closed":"op_memberOp","card-del":"op_memberOp",
 "card-refund":"op_memberOp","card-renew":"op_memberOp",
 "co-join-member":"op_memberOp","member-recharge-do":"op_memberOp","member-balance-adjust-do":"op_memberOp",
 "member-points-adjust-do":"op_memberOp","member-points":"op_memberOp",
 "coupon-issue":"op_marketingOp","coupon-add":"op_marketingOp","coupon-edit":"op_marketingOp",
 "coupon-del":"op_marketingOp","promo-save":"op_marketingOp",
 "cnt-submit":"op_stockOp","stock-in":"op_stockOp","stock-out":"op_stockOp",
 "res-save":"op_reserveOp","res-cancel":"op_reserveOp",
 "cust-add":"op_customer","role-add":"op_people","role-del":"op_people",
 "staff-save":"op_people","finance-save":"op_financeOp",
 "daily-lock":"op_financeOp","daily-unlock":"op_financeOp","drawer-open":"op_checkout"};
function permActKey(act){
 if(act==="role-preview-exit")return "";
 if(PERM_ACT_MAP[act])return PERM_ACT_MAP[act];
 if(/^(stk|stock|cnt|cc)-/.test(act))return "op_stockOp";
 if(/^(member-view|member-coupons|mem-pick|mem-clear|mem-box-)/.test(act))return "op_memberView";
  if(/^(member|mb|rc|ba)-/.test(act))return "op_memberOp";
 if(/^(coupon|promo|mkt|mp)-/.test(act))return "op_marketingOp";
 if(/^(res|cust)-/.test(act))return "op_reserveOp";
 if(/^(dl)-/.test(act))return "op_order";
 if(/^(kds)-/.test(act))return "op_kds";
 if(/^(rep|data)-/.test(act))return "op_reportView";
 if(/^backup-/.test(act))return "op_financeOp";
 if(/^(grp-person|grp-sync|role-)/.test(act))return "op_people";
 if(act==="clear-table")return "op_checkout";
 if(/^(store-save|sys-.*-save)$/.test(act))return "op_financeOp";
 return ""}
