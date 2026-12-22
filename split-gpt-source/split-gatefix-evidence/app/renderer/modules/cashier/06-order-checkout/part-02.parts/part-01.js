/* split-deep2: modules/cashier/06-order-checkout.js 第801-1588行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function tpRowHtml(p){
 p=p||{};
 var img=p.img||"",isData=!!safeQr(img);
 return '<div class="tp-row" data-tpid="'+esc(p.id||"")+'">'
 +'<label class="f tp-c-name"><span>名称</span><input class="tp-r-name" value="'+esc(p.name||"")+'" placeholder="如 时令小炒"></label>'
 +'<label class="f"><span>价格（元）</span><input class="tp-r-price" type="number" min="0" step="0.01" value="'+(p.price||0)+'"></label>'
 +'<label class="f"><span>会员价（不填同价）</span><input class="tp-r-member" type="number" min="0" step="0.01" placeholder="同价格" value="'+(p.member>0?p.member:"")+'"></label>'
 +'<label class="f"><span>分类</span><select class="tp-r-cat">'+tpCatOptions(p.cat||S.settings.tempCat)+'</select></label>'
 +'<label class="f"><span>口味</span><input class="tp-r-taste" value="'+esc(p.taste||"")+'" placeholder="微辣"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><input class="tp-r-method" value="'+esc(p.method||"")+'" placeholder="炒"></label>'
 +'<label class="f tp-c-img"><span>图片（上传或图片地址）</span><span class="tp-img-cell">'
 +'<img class="tp-thumb tp-r-preview" alt="" src="'+esc(isData?img:"")+'" style="'+(isData?"":"display:none")+'">'
 +'<label class="btn">上传<input type="file" class="tp-r-img-file" accept="image/*" style="display:none"></label>'
 +'<input type="hidden" class="tp-r-img" value="'+esc(isData?img:"")+'">'
 +'<input type="text" class="tp-r-img-url" value="'+esc(isData?"":img)+'" placeholder="https://… 图片地址">'
 +'</span></label>'
 +'<button class="btn" data-act="temp-preset-del" title="删掉这个预设">删</button>'
 +'</div>'}
function tpPickHtml(){
 var list=tempPresets().filter(function(p){return p.name});
 if(!list.length)return "";
 return '<h3 style="margin:0 0 10px">预设临时菜</h3><div class="tp-pick">'
 +list.map(function(p){
   var img=safeQr(p.img);
   return '<label class="tp-pick-item">'
   +'<input type="checkbox" class="tp-pick-check" value="'+esc(p.id)+'">'
   +(img?'<img src="'+esc(img)+'" alt="">':"")
   +'<span class="grow"><b>'+esc(p.name)+'</b><br><span class="muted">'
   +money(p.price||0)+(p.member>0&&p.member!==p.price?" · 会员 "+money(p.member):"")
   +(p.cat?" · "+esc(p.cat):"")
   +([p.taste,p.method].filter(Boolean).length?" · "+esc([p.taste,p.method].filter(Boolean).join(" · ")):"")
   +'</span></span>'
   +'<input type="number" class="tp-pick-qty" min="1" value="1" aria-label="'+esc(p.name)+'数量">'
   +'</label>'}).join("")
 +'</div><h3 style="margin:0 0 10px">手动添加</h3>'}
/* split-gpt: tempDishModal 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* ---------- 结账 ---------- */
var co=null; /* 结账上下文 */
var coJoinReturn=null; /* 结账里办会员：办完/取消回结账，不丢已填内容 */
function coJoinMemberOpen(){
 if(!co)return;
 if(co._payBusy||co._payOrder||co._payVerified){
  toast("真支付处理中，先查付款状态或取消支付，再办会员");return}
 var snap={};
 $$("#modalBox input[id],#modalBox select[id],#modalBox textarea[id]").forEach(function(el){
  snap[el.id]={v:el.value,c:!!el.checked}});
 coJoinReturn={order:co.order,ctx:co.ctx,label:co.label,deposit:co.deposit,
  tableId:co.tableId,holdId:co.holdId,memberId:co.memberId,method:co.method,
  pendingCoupon:co._pendingCoupon||null,
  couponResult:($("#co-coupon-result")||{}).innerHTML||"",
  splitChecked:$$(".co-split-item").filter(function(x){return x.checked})
   .map(function(x){return x.value}),snap:snap};
 joinMemberModal();
 var cb=$('#modalBox [data-act="close"]');
 if(cb){cb.setAttribute("data-act","co-join-cancel");cb.textContent="返回结账"}}
function coJoinRestore(newMemberId){
 var r=coJoinReturn;if(!r)return false;
 coJoinReturn=null;
 checkoutModal(r.order,r.ctx,r.label,r.deposit,r.tableId,r.holdId);
 if(!co)return true;
 co.memberId=newMemberId||r.memberId||"";
 if(r.tableId&&co.memberId){var _t=tableById(r.tableId);
  if(_t)_t.memberId=co.memberId}
 var ps=$("#co-promo"),keepPromo=r.snap["co-promo"]?r.snap["co-promo"].v:"";
 if(ps){ps.innerHTML=coPromoOptions(orderTotal(coItems()));ps.value=keepPromo}
 Object.keys(r.snap).forEach(function(id){
  if(id==="co-promo")return;
  var el=document.getElementById(id);if(!el)return;
  if(el.type==="checkbox"||el.type==="radio")el.checked=r.snap[id].c;
  else el.value=r.snap[id].v});
 $$(".co-split-item").forEach(function(el){
  el.checked=r.splitChecked.indexOf(el.value)>=0});
 co.splitOn=!!($("#co-split-on")&&$("#co-split-on").checked);
 co.splitKeys=r.splitChecked.slice();
 var sl=$("#co-split-list");if(sl)sl.style.display=co.splitOn?"block":"none";
 var cr=$("#co-combo-rows");
 if(cr)cr.style.display=($("#co-combo-on")&&$("#co-combo-on").checked)?"block":"none";
 co._pendingCoupon=r.pendingCoupon;
 var cres=$("#co-coupon-result");if(cres)cres.innerHTML=r.couponResult;
 var hb=$("#memBar-co");if(hb)hb.innerHTML=memBarInner("co",co.memberId);
 var cw=$("#co-coupon-wrap");if(cw)cw.innerHTML=coCouponHtml();
 if(newMemberId&&memberById(newMemberId)){
  ensureMemberCfg();
  var discEl=$("#co-disc");
  if(discEl)discEl.value=S.memberRules.priceMode!=="memberPrice"
   ?levelOf(memberById(newMemberId)).discount:100}
 if(r.method){co.method=r.method;
  $$('#co-pays [data-act="pay-method"]').forEach(function(b){
   b.classList.toggle("pri",b.getAttribute("data-p")===r.method)});
  coPayNoteUpdate()}
 coRecalc();save();return true}
function coTable(){return co&&co.tableId?tableById(co.tableId):null}
function coOrderFingerprint(order){return (order||[]).map(function(i){
 return [i.key,i.dishId,i.name,i.price,i.qty,i.status,i.note||"",i.weight||0].join(":")}).join("|")}
function coPeople(){return co?(co.people||0):0}
function coItems(){
 if(!co)return[];
 if(co.splitOn)return co.order.filter(function(i){
  return (co.splitKeys||[]).indexOf(i.key)>=0});
 return co.order}
/* 全结口径：结账窗开着时加菜/退菜/改量（扫码新单、另一终端），
   不锁单、不漏结——按最新订单全结，应收/明细/活动/分单列表同步刷新。
   真支付已发起/已付时不走这里（金额已冻结，仍按原单核对）。 */
function coSyncOrderChange(){
 if(!co||co._done||co._payVerified||co._payOrder||co._payBusy)return false;
 if(coOrderFingerprint(co.order)===co.orderPrint)return false;
 repairOrderKeys(co.order);
 var known=co.knownKeys||{};
 var added=co.order.filter(function(i){return !known[i.key]&&i.status!=="returned"});
 var newItems=co.order.filter(function(i){return i.status==="new"});
 if(co.tableId&&newItems.length){var _st=coTable();
  newItems.forEach(function(i){i.status="sent"});
  if(_st){opLog(_st.waiter||"收银台（老板）",_st.waiter?"服务员":"老板","点菜",_st.name,
   newItems.reduce(function(a,i){return a+i.price*i.qty},0),
   "结账中加菜自动送单 "+newItems.map(function(i){return i.name+"x"+i.qty}).join("、"));
   printKitchenTickets(_st,newItems)}}
 if(co.splitOn){added.forEach(function(i){
   if((co.splitKeys||[]).indexOf(i.key)<0)co.splitKeys.push(i.key)});
  var sl=$("#co-split-list");
  if(sl){sl.innerHTML=co.order.filter(function(i){return i.status!=="returned"})
   .map(function(i){
    return '<label class="row" style="padding:6px 0"><input type="checkbox" class="co-split-item" value="'+esc(i.key)+'"'
     +((co.splitKeys||[]).indexOf(i.key)>=0?" checked":"")+' style="width:22px;height:22px">'
     +'<span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+"</span>":"")
     +'</span><span class="money">'+money(i.price*i.qty)+"</span></label>"}).join("");
   $$(".co-split-item").forEach(function(el){el.addEventListener("change",function(){
    co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
     .map(function(x){return x.value});coRecalc()})})}}
 co.knownKeys={};co.order.forEach(function(i){co.knownKeys[i.key]=1});
 var pcfg=ensurePriceCfg();
 if(pcfg.packOn){var packNow=0;co.order.forEach(function(i){
   if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);if(d&&d.packFee>0)packNow+=d.packFee*i.qty});
  packNow=Math.round(packNow*100)/100;
  var pkEl=document.getElementById("co-pack");
  if(pkEl&&co._packAuto!=null)
   pkEl.value=Math.max(0,Math.round(((parseFloat(pkEl.value)||0)+packNow-co._packAuto)*100)/100);
  co._packAuto=packNow}
 co.orderPrint=coOrderFingerprint(co.order);
 var head=document.getElementById("co-sub-head");
 if(head)head.textContent=money(orderTotal(coItems()));
 var cps=$("#co-promo");
 if(cps){var pv=cps.value;cps.innerHTML=coPromoOptions(orderTotal(coItems()));
  if([].some.call(cps.options,function(o){return o.value===pv}))cps.value=pv}
 var cw=$("#co-coupon-wrap");if(cw)cw.innerHTML=coCouponHtml();
 save();
 toast("订单有变化，已按最新订单全结，菜品合计 "+money(orderTotal(coItems())));
 return true}
function coClaimMemberLock(){
 /* 会员维度结账锁: 同会员在两桌同时用余额/积分/券, 第二台认领失败拦截,
    防两笔都按同一余额抵扣; 锁键复用云端 checkout_claims(5分钟过期) */
 if(!co||!co.memberId||testMode||!cloudToken())return;
 var mid=co.memberId;
 cloudReq("/api/checkout/claim",{relay:true,method:"POST",
  body:{checkout_key:"member|"+mid,table_id:co.tableId||"",device_id:cloudDeviceId()}})
 .then(function(){if(co&&co.memberId===mid)co._memberLockConflict=false})
 .catch(function(e){if(co&&co.memberId===mid
   &&String(e&&e.message||e).indexOf("checkout_locked")>=0){
   co._memberLockConflict=true;
   toast("这位会员正在另一台终端结账，余额/积分/券先别重复抵扣")}}) }
function coSplitClaimSig(keys){return splitItemKeysOf(keys||[]).slice().sort().join(",")}
function coSplitGate(){
 /* 分单确认前门禁: 勾选的菜必须已逐菜云端认领成功且与当前勾选一致,
    认领中/被别台占/改过勾选没重认领都拦, 不再绕过整桌锁冲突 */
 if(!co||!co.splitOn||!co.checkoutKey||testMode||!cloudToken())return "";
 var sig=coSplitClaimSig(co.splitKeys||[]);
 if(!sig)return "分单结账先勾选要结的菜";
 if(co._splitLockSig===sig)return "勾选的菜有正在另一台终端结账的，先别重复结这几道菜，刷新核对桌台";
 if(co._splitClaimSig!==sig)return "正在确认这几道菜没被别的终端结走，稍等一下再确认收款";
 return ""}
function coClaimSplitItems(){
 if(!co||!co.checkoutKey||testMode||!cloudToken())return Promise.resolve(false);
 var target=co,sig=coSplitClaimSig(co.splitKeys||[]);
 if(!sig){target._splitClaimSig="";target._splitLockSig="";return Promise.resolve(false)}
 if(target._splitClaimSig===sig&&Date.now()-(target._splitClaimAt||0)<240000)
  return Promise.resolve(true)
 return cloudReq("/api/checkout/claim",{relay:true,method:"POST",
  body:{checkout_key:target.checkoutKey,table_id:target.tableId||"",
   device_id:cloudDeviceId(),split:true,
   item_keys:splitItemKeysOf(target.splitKeys||[])}})
 .then(function(){target._splitClaimSig=sig;target._splitClaimAt=Date.now();
   if(target._splitLockSig===sig)target._splitLockSig="";return true})
 .catch(function(e){
   if(String(e&&e.message||e).indexOf("checkout_locked")>=0){
    target._splitLockSig=sig;
    if(co===target)toast("勾选的菜有正在另一台终端结账的，先别重复结这几道菜")}
   return false})}
function coClaimWholeTable(){
 if(!co||!co.checkoutKey||testMode||!cloudToken())return Promise.resolve(false);
 var target=co;
 return cloudReq("/api/checkout/claim",{relay:true,method:"POST",
  body:{checkout_key:target.checkoutKey,table_id:target.tableId||"",
   device_id:cloudDeviceId()}})
 .then(function(){target._lockConflict=false;return true})
 .catch(function(e){
   if(String(e&&e.message||e).indexOf("checkout_locked")>=0){
    target._lockConflict=true;
    if(co===target)toast("这桌正在另一台终端结账，先别重复结账")}
   return false})}
function coSyncSplitClaimMode(){
 /* 开分单: 放整桌键改逐菜认领(别台可并行结不重叠的菜);
    关分单: 放逐菜键改回整桌认领 */
 if(!co||!co.checkoutKey||testMode||!cloudToken())return;
 if(co.splitOn&&!co._splitModeClaimed){co._splitModeClaimed=true;
  var target=co;
  cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:target.checkoutKey,device_id:cloudDeviceId()}})
  .catch(function(){}).then(function(){
   if(co===target&&target.splitOn)coClaimSplitItems()})}
 else if(!co.splitOn&&co._splitModeClaimed){co._splitModeClaimed=false;
  co._splitClaimSig="";co._splitLockSig="";
  var ik=splitItemKeysOf(co.splitKeys||[]),target2=co;
  var rel=ik.length?cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:target2.checkoutKey,device_id:cloudDeviceId(),
    split:true,item_keys:ik}}).catch(function(){}):Promise.resolve();
  rel.then(function(){if(co===target2&&!target2.splitOn)coClaimWholeTable()})}
 else if(co.splitOn)coClaimSplitItems()}
function coReleaseCheckoutClaims(){
 /* 结完/取消分单释放本机认领: 整桌键+逐菜键+会员锁, 不等5分钟过期挡别台 */
 if(!co||testMode||!cloudToken())return Promise.resolve(false);
 var jobs=[],dev=cloudDeviceId();
 if(co.checkoutKey){
  jobs.push(cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:co.checkoutKey,device_id:dev}}).catch(function(){}));
  var ik=splitItemKeysOf(co.splitKeys||[]);
  if(ik.length)jobs.push(cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:co.checkoutKey,device_id:dev,split:true,item_keys:ik}}).catch(function(){}))}
 if(co.memberId)jobs.push(cloudReq("/api/checkout/release",{relay:true,method:"POST",
  body:{checkout_key:"member|"+co.memberId,device_id:dev}}).catch(function(){}));
 return Promise.all(jobs).then(function(){return true})}
function dbUnavailableBlock(){/*auditD-db*/
 var u=window._dbUnavailable||window.__dscjDbUnavailable||(window.dscjDb&&window.dscjDb.unavailable);
 if(!u)return false;
 toast("本机数据库未恢复（"+u+"），已阻断结账。先恢复备份/重启软件确认数据，再营业");return true}
