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
function __fsc102086(__fsL102085){
__fsL102085.r=(coJoinReturn);
if(!__fsL102085.r)return {__r:1,v:(false)};
coJoinReturn=null;
checkoutModal(__fsL102085.r.order,__fsL102085.r.ctx,__fsL102085.r.label,__fsL102085.r.deposit,__fsL102085.r.tableId,__fsL102085.r.holdId);
if(!co)return {__r:1,v:(true)};
co.memberId=__fsL102085.newMemberId||__fsL102085.r.memberId||"";
if(__fsL102085.r.tableId&&co.memberId){__fsL102085._t=(tableById(__fsL102085.r.tableId));
  if(__fsL102085._t)__fsL102085._t.memberId=co.memberId}
__fsL102085.ps=($("#co-promo"));__fsL102085.keepPromo=(__fsL102085.r.snap["co-promo"]?__fsL102085.r.snap["co-promo"].v:"");
if(__fsL102085.ps){__fsL102085.ps.innerHTML=coPromoOptions(orderTotal(coItems()));__fsL102085.ps.value=__fsL102085.keepPromo}
Object.keys(__fsL102085.r.snap).forEach(function(id){
  if(id==="co-promo")return;
  var el=document.getElementById(id);if(!el)return;
  if(el.type==="checkbox"||el.type==="radio")el.checked=__fsL102085.r.snap[id].c;
  else el.value=__fsL102085.r.snap[id].v});
$$(".co-split-item").forEach(function(el){
  el.checked=__fsL102085.r.splitChecked.indexOf(el.value)>=0});
}
function __fsc102087(__fsL102085){
co.splitOn=!!($("#co-split-on")&&$("#co-split-on").checked);
co.splitKeys=__fsL102085.r.splitChecked.slice();
__fsL102085.sl=($("#co-split-list"));
if(__fsL102085.sl)__fsL102085.sl.style.display=co.splitOn?"block":"none";
__fsL102085.cr=($("#co-combo-rows"));
if(__fsL102085.cr)__fsL102085.cr.style.display=($("#co-combo-on")&&$("#co-combo-on").checked)?"block":"none";
co._pendingCoupon=__fsL102085.r.pendingCoupon;
__fsL102085.cres=($("#co-coupon-result"));
if(__fsL102085.cres)__fsL102085.cres.innerHTML=__fsL102085.r.couponResult;
__fsL102085.hb=($("#memBar-co"));
if(__fsL102085.hb)__fsL102085.hb.innerHTML=memBarInner("co",co.memberId);
__fsL102085.cw=($("#co-coupon-wrap"));
if(__fsL102085.cw)__fsL102085.cw.innerHTML=coCouponHtml();
if(__fsL102085.newMemberId&&memberById(__fsL102085.newMemberId)){
  ensureMemberCfg();
  __fsL102085.discEl=($("#co-disc"));
  if(__fsL102085.discEl)__fsL102085.discEl.value=S.memberRules.priceMode!=="memberPrice"
   ?levelOf(memberById(__fsL102085.newMemberId)).discount:100}
if(__fsL102085.r.method){co.method=__fsL102085.r.method;
  $$('#co-pays [data-act="pay-method"]').forEach(function(b){
   b.classList.toggle("pri",b.getAttribute("data-p")===__fsL102085.r.method)});
  coPayNoteUpdate()}
coRecalc();
save();
return {__r:1,v:(true)};
}
function coJoinRestore(newMemberId){var __fsL102085={__this:this,__args:arguments};__fsL102085.newMemberId=newMemberId;var __hs=[__fsc102086,__fsc102087];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102085);if(__o&&__o.__r)return __o.v}}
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
function __fsc102089(__fsL102088){
if(!co||co._done||co._payVerified||co._payOrder||co._payBusy)return {__r:1,v:(false)};
if(coOrderFingerprint(co.order)===co.orderPrint)return {__r:1,v:(false)};
repairOrderKeys(co.order);
__fsL102088.known=(co.knownKeys||{});
__fsL102088.added=(co.order.filter(function(i){return !__fsL102088.known[i.key]&&i.status!=="returned"}));
__fsL102088.newItems=(co.order.filter(function(i){return i.status==="new"}));
if(co.tableId&&__fsL102088.newItems.length){__fsL102088._st=(coTable());
  __fsL102088.newItems.forEach(function(i){i.status="sent"});
  if(__fsL102088._st){opLog(__fsL102088._st.waiter||"收银台（老板）",__fsL102088._st.waiter?"服务员":"老板","点菜",__fsL102088._st.name,
   __fsL102088.newItems.reduce(function(a,i){return a+i.price*i.qty},0),
   "结账中加菜自动送单 "+__fsL102088.newItems.map(function(i){return i.name+"x"+i.qty}).join("、"));
   printKitchenTickets(__fsL102088._st,__fsL102088.newItems)}}
}
function __fsc102090(__fsL102088){
if(co.splitOn){__fsL102088.added.forEach(function(i){
   if((co.splitKeys||[]).indexOf(i.key)<0)co.splitKeys.push(i.key)});
  __fsL102088.sl=($("#co-split-list"));
  if(__fsL102088.sl){__fsL102088.sl.innerHTML=co.order.filter(function(i){return i.status!=="returned"})
   .map(function(i){
    return '<label class="row" style="padding:6px 0"><input type="checkbox" class="co-split-item" value="'+esc(i.key)+'"'
     +((co.splitKeys||[]).indexOf(i.key)>=0?" checked":"")+' style="width:22px;height:22px">'
     +'<span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+"</span>":"")
     +'</span><span class="money">'+money(i.price*i.qty)+"</span></label>"}).join("");
   $$(".co-split-item").forEach(function(el){el.addEventListener("change",function(){
    co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
     .map(function(x){return x.value});coRecalc()})})}}
co.knownKeys={};
co.order.forEach(function(i){co.knownKeys[i.key]=1});
__fsL102088.pcfg=(ensurePriceCfg());
}
function __fsc102091(__fsL102088){
if(__fsL102088.pcfg.packOn){__fsL102088.packNow=(0);co.order.forEach(function(i){
   if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);if(d&&d.packFee>0)__fsL102088.packNow+=d.packFee*i.qty});
  __fsL102088.packNow=Math.round(__fsL102088.packNow*100)/100;
  __fsL102088.pkEl=(document.getElementById("co-pack"));
  if(__fsL102088.pkEl&&co._packAuto!=null)
   __fsL102088.pkEl.value=Math.max(0,Math.round(((parseFloat(__fsL102088.pkEl.value)||0)+__fsL102088.packNow-co._packAuto)*100)/100);
  co._packAuto=__fsL102088.packNow}
co.orderPrint=coOrderFingerprint(co.order);
__fsL102088.head=(document.getElementById("co-sub-head"));
if(__fsL102088.head)__fsL102088.head.textContent=money(orderTotal(coItems()));
__fsL102088.cps=($("#co-promo"));
if(__fsL102088.cps){__fsL102088.pv=(__fsL102088.cps.value);__fsL102088.cps.innerHTML=coPromoOptions(orderTotal(coItems()));
  if([].some.call(__fsL102088.cps.options,function(o){return o.value===__fsL102088.pv}))__fsL102088.cps.value=__fsL102088.pv}
__fsL102088.cw=($("#co-coupon-wrap"));
if(__fsL102088.cw)__fsL102088.cw.innerHTML=coCouponHtml();
save();
toast("订单有变化，已按最新订单全结，菜品合计 "+money(orderTotal(coItems())));
return {__r:1,v:(true)};
}
function coSyncOrderChange(){var __fsL102088={__this:this,__args:arguments};var __hs=[__fsc102089,__fsc102090,__fsc102091];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102088);if(__o&&__o.__r)return __o.v}}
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
function __fsc102093(__fsL102092){
if(!co||!co.checkoutKey||testMode||!cloudToken())return {__r:1,v:(Promise.resolve(false))};
__fsL102092.target=(co);__fsL102092.sig=(coSplitClaimSig(co.splitKeys||[]));
if(!__fsL102092.sig){__fsL102092.target._splitClaimSig="";__fsL102092.target._splitLockSig="";return {__r:1,v:(Promise.resolve(false))};}
if(__fsL102092.target._splitClaimSig===__fsL102092.sig&&Date.now()-(__fsL102092.target._splitClaimAt||0)<240000)
  return {__r:1,v:(Promise.resolve(true))};
}
function __fsc102094(__fsL102092){
return {__r:1,v:(cloudReq("/api/checkout/claim",{relay:true,method:"POST",
  body:{checkout_key:__fsL102092.target.checkoutKey,table_id:__fsL102092.target.tableId||"",
   device_id:cloudDeviceId(),split:true,
   item_keys:splitItemKeysOf(__fsL102092.target.splitKeys||[])}})
 .then(function(){__fsL102092.target._splitClaimSig=__fsL102092.sig;__fsL102092.target._splitClaimAt=Date.now();
   if(__fsL102092.target._splitLockSig===__fsL102092.sig)__fsL102092.target._splitLockSig="";return true})
 .catch(function(e){
   if(String(e&&e.message||e).indexOf("checkout_locked")>=0){
    __fsL102092.target._splitLockSig=__fsL102092.sig;
    if(co===__fsL102092.target)toast("勾选的菜有正在另一台终端结账的，先别重复结这几道菜")}
   return false}))};
}
function coClaimSplitItems(){var __fsL102092={__this:this,__args:arguments};var __hs=[__fsc102093,__fsc102094];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102092);if(__o&&__o.__r)return __o.v}}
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
function __fsc102096(__fsL102095){
if(!co||!co.checkoutKey||testMode||!cloudToken())return {__r:1,v:undefined};
}
function __fsc102097(__fsL102095){
if(co.splitOn&&!co._splitModeClaimed){co._splitModeClaimed=true;
  __fsL102095.target=(co);
  cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:__fsL102095.target.checkoutKey,device_id:cloudDeviceId()}})
  .catch(function(){}).then(function(){
   if(co===__fsL102095.target&&__fsL102095.target.splitOn)coClaimSplitItems()})}
 else if(!co.splitOn&&co._splitModeClaimed){co._splitModeClaimed=false;
  co._splitClaimSig="";co._splitLockSig="";
  __fsL102095.ik=(splitItemKeysOf(co.splitKeys||[]));__fsL102095.target2=(co);
  __fsL102095.rel=(__fsL102095.ik.length?cloudReq("/api/checkout/release",{relay:true,method:"POST",
   body:{checkout_key:__fsL102095.target2.checkoutKey,device_id:cloudDeviceId(),
    split:true,item_keys:__fsL102095.ik}}).catch(function(){}):Promise.resolve());
  __fsL102095.rel.then(function(){if(co===__fsL102095.target2&&!__fsL102095.target2.splitOn)coClaimWholeTable()})}
 else if(co.splitOn)coClaimSplitItems()
}
function coSyncSplitClaimMode(){var __fsL102095={__this:this,__args:arguments};var __hs=[__fsc102096,__fsc102097];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102095);if(__o&&__o.__r)return __o.v}}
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
function __fsc102099(__fsL102098){
__fsL102098.numF=function numF(id,label,val,step){
  return '<label class="f"><span>'+label+'</span><input id="'+id
   +'" type="number" min="0" step="'+(step||"0.01")+'" value="'+val+'"></label>'};
}
function __fsp102101(__fsL102098){return (__fsL102098.deposit||0)}
function __fsp102102(__fsL102098){return (__fsL102098.tableId||"")}
function __fsp102103(__fsL102098){return (__fsL102098.holdId||"")}
function __fsp102104(__fsL102098){return (__fsL102098._bt?(__fsL102098._bt.people||0):0)}
function __fsp102105(__fsL102098){return (__fsL102098._bt?(__fsL102098._bt.waiter||""):"")}
function __fsp102106(__fsL102098){return (__fsL102098._bt?(__fsL102098._bt.area||""):"")}
function __fsp102107(__fsL102098){return (__fsL102098._bt?(__fsL102098._bt.openedAtISO||__fsL102098._bt.openedAt||""):"")}
function __fsp102108(__fsL102098){return ((__fsL102098.ctx==="table"&&__fsL102098.tableId)?(__fsL102098.tableId+"|"+(__fsL102098._bt?(__fsL102098._bt.openedAtISO||__fsL102098._bt.openedAt||""):"")):"")}
function __fsp102109(__fsL102098){return (__fsL102098._bt?(__fsL102098._bt.memberId||""):"")}
function __fsp102110(__fsL102098){return (!!(__fsL102098._bt&&__fsL102098._bt.noMemberPrice))}
function __fsp102100(__fsL102098){return (({order:(__fsL102098.order),ctx:(__fsL102098.ctx),label:(__fsL102098.label),deposit:__fsp102101(__fsL102098),splitOn:(false),splitKeys:([]),tableId:__fsp102102(__fsL102098),holdId:__fsp102103(__fsL102098),people:__fsp102104(__fsL102098),waiter:__fsp102105(__fsL102098),area:__fsp102106(__fsL102098),openedAt:__fsp102107(__fsL102098),checkoutKey:__fsp102108(__fsL102098),orderPrint:(coOrderFingerprint(__fsL102098.order)),knownKeys:((function(){var k={};__fsL102098.order.forEach(function(i){k[i.key]=1});return k})()),memberId:__fsp102109(__fsL102098),noMemberPrice:__fsp102110(__fsL102098)}))}
function __fsp102131(__fsL102098){return ('<div class="co-head"><button class="btn big" data-act="close" style="min-height:56px;padding:10px 22px;font-size:19px;font-weight:800">← 返回</button><h2>结账 · '+esc(__fsL102098.label)+'</h2><span class="grow"></span>'

 +(__fsL102098.people?'<span>人数 '+__fsL102098.people+" 人</span>":"")
 +(__fsL102098.deposit?'<span>已收押金 <span class="money">'+money(__fsL102098.deposit)+"</span></span>":"")
 +'</div><div class="co-layout"><section class="co-col">'
 +__fsL102098.itemsHtml
 +__fsL102098.splitHtml
 +'<div class="co-detail" id="co-detail"></div>'

 +(__fsL102098.ccfg.allowAA?'<div class="row"><label class="f" style="margin:0"><span>AA分摊人数</span>'
   +'<input id="co-aa" type="number" min="1" value="1" style="width:110px"></label>'
   +'<span class="muted" id="co-aa-note"></span></div>':"")
 +'<div class="row co-join-bar"><button class="btn pri big grow" data-act="co-join-member">办会员</button></div>'
 +'</section><section class="co-col">'
 +memBarHtml("co",co.memberId)
 +(__fsL102098._bt?memberOwnersNoteHtml(__fsL102098._bt):"")
 +'<div id="co-coupon-wrap" style="margin-bottom:12px"></div>'
 +'<div class="param-sec">支付方式</div>'
 +'<div class="row" id="co-pays">'+__fsL102098.pays.map(function(p,i){var pk={"现金":"1","微信":"2","支付宝":"3","刷卡":"4","会员支付":"5","挂账":"6","免单":"7"}[p];
     return '<button class="btn big'+(i===0?" pri":"")+'" data-act="pay-method" data-p="'+p+'">'+p+(pk?' <small>'+pk+'</small>':"")+"</button>"}).join("")+"</div>"
 +'<p class="muted" id="co-pay-note" style="margin:10px 0 0"></p>'
 +'<div id="co-pay-panel" style="display:none;margin-top:12px"></div>'
 +(__fsL102098.ccfg.allowCombo?'<div class="co-detail"><label class="switch"><input type="checkbox" id="co-combo-on"> 组合支付（两种以上方式拼着付，合计要等于应收）</label>'
   +'<div id="co-combo-rows" style="display:none;margin-top:10px">'
   +[1,2,3].map(function(n){
      return '<div class="row" style="margin-bottom:8px"><select id="co-combo-m'+n+'" aria-label="组合支付方式'+n+'">'
       +__fsL102098.pays.filter(function(m){return ["免单","团购验券","抖音团购","美团团购",
          "会员余额","储值卡","代金券"].indexOf(m)<0}).map(function(m){
          return "<option>"+m+"</option>"}).join("")
       +'</select><input id="co-combo-a'+n+'" class="grow" type="number" min="0" step="0.01" value="0" aria-label="组合支付金额'+n+'"></div>'}).join("")
   +'<div class="muted" id="co-combo-note"></div></div></div>':"")
 +'<div class="row" style="margin-top:12px"><button class="btn" id="co-off-toggle" type="button">优惠 ▸</button><button class="btn" id="co-fee-toggle" type="button">费用 ▸</button>'
 +(__fsL102098.ccfg.allowInvoice?'<button class="btn" id="co-invoice-toggle" type="button">发票 ▸</button>':"")
 +'</div><div class="cols" id="co-off-body" style="display:none;margin-top:8px">'
 +'<label class="f"><span>折扣（%）</span><input id="co-disc" type="number" value="'
 +(co.memberId&&memberById(co.memberId)&&(S.memberRules||{}).priceMode!=="memberPrice"?levelOf(memberById(co.memberId)).discount:100)
 +'" min="1" max="100"></label>'
 +__fsL102098.numF("co-disc-amt","折扣金额（元）",0)
 +'<label class="f"><span>优惠券/团购券码</span><input id="co-coupon" placeholder="券码：扫码枪扫这里或手动输"></label>'
 +'<label class="f"><span>券平台</span><select id="co-coupon-platform" aria-label="券平台">'
 +["美团团购","大众点评","抖音团购","自有券","其他团购"].map(function(x){return "<option>"+x+"</option>"}).join("")+"</select></label>"
 +__fsL102098.numF("co-coupon-amt","券/团购核销抵扣（元）",0)
 +'<label class="f"><span>营销活动抵扣</span><select id="co-promo">'
 +coPromoOptions(__fsL102098.sub)+"</select></label>"
 +(__fsL102098.ccfg.allowPoints?__fsL102098.numF("co-points","积分抵扣（分）",0,"1"):"")
 +(__fsL102098.ccfg.allowPrepaid?'<label class="f"><span>预付款账户</span>'
   +'<select id="co-prepaid-acct"><option value="">选预付款账户</option>'
   +prepaidAccounts().filter(function(a){
     return (+a.balance||0)>0&&(!a.status||a.status==="正常")})
    .map(function(a){return '<option value="'+esc(a.id)+'">'
     +esc(a.name)+(a.phone?" "+esc(a.phone):"")
     +" · 余额 "+money(a.balance)+"</option>"}).join("")
   +"</select></label>"+__fsL102098.numF("co-prepaid","预付抵扣（元）",0):"")
 +"</div>"
 +'<div class="cols" id="co-fee-body" style="display:none;margin-top:8px">'
 +__fsL102098.numF("co-service-pct","服务费（%）",bizSettings().serviceFeePct||0,"0.5")
 +__fsL102098.numF("co-tax-pct","税费（%）",__fsL102098.pcfg.taxRate||0,"0.5")
 +__fsL102098.numF("co-tableware","餐具费（元）",__fsL102098.tablewareAuto)
 +__fsL102098.numF("co-pack","打包费（元）",Math.round(__fsL102098.packAuto*100)/100)
 +__fsL102098.numF("co-delivery","配送费（元）",0)
 +__fsL102098.numF("co-tip","小费（元）",0)
 +__fsL102098.numF("co-other","其他费用（元）",0)
 +"</div>"
 +(__fsL102098.ccfg.allowInvoice?'<div class="cols" id="co-invoice-body" style="display:none;margin-top:8px">'
   +'<label class="switch"><input type="checkbox" id="co-invoice-on"> 开具发票</label>'
   +'<label class="f"><span>发票抬头</span><input id="co-invoice-title" placeholder="公司/个人"></label>'
   +'<label class="f"><span>税号</span><input id="co-invoice-tax" placeholder="税号"></label>'
   +'<label class="f"><span>发票邮箱</span><input id="co-invoice-email" placeholder="邮箱"></label></div>':"")
 +'<div id="co-coupon-result"></div><div id="co-coupon-scan"></div>'
 +'<div class="row" style="margin-top:12px"><button class="btn teal" data-act="verify-coupon">验券核销 <small>Ctrl+Shift+V</small></button>'
 +'<button class="btn teal" data-act="coupon-scan-cam" data-ctx="checkout">📷 扫码验券</button>'
 +'<button class="btn" data-act="coupon-scan-gun" data-ctx="checkout">扫码枪验券</button>'
 +'<label class="f" style="margin:0"><span>抹零方式</span><select id="co-round-mode" aria-label="抹零方式">'
 +[["biz","按营业设置"],["none","不抹零"],["floorYuan","抹到元"],["floorJiao","抹到角"],["roundJiao","四舍五入到角"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(__fsL102098.ccfg.roundDefault===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
 +"</select></label>"
 +'</div>'
 +'<div class="cols" style="margin-top:12px">'
 +__fsL102098.numF("co-received","实收（现金）",0)
 +'<label class="f"><span>签单/挂账人/单位</span><input id="co-sign" placeholder="签单/挂账人/单位"></label>'
 +'<label class="f"><span>免单原因</span><input id="co-free-reason" placeholder="免单时必填"></label>'
 +'<label class="f"><span>结账备注</span><input id="co-note" placeholder="备注" value="')}
function __fsp102132(__fsL102098){return (esc(co.ctx==="fast"?((S.fastOrderType||"堂食")+(S.fastNote?" · "+S.fastNote:"")+(bizModeName()==="奶茶"?" · "+((S.milkSpec||{}).sweet||"五分糖")+" "+((S.milkSpec||{}).ice||"少冰"):"")):""))}
function __fsp102130(__fsL102098){return ((__fsp102131(__fsL102098) + __fsp102132(__fsL102098)))}
function __fsp102129(__fsL102098){return ((__fsp102130(__fsL102098) + ('"></label>')))}
function __fsp102128(__fsL102098){return ((__fsp102129(__fsL102098) + ('<label class="f"><span>店长授权码（超折扣时）</span><input id="co-manager-code" type="password" placeholder="授权码"></label></div>')))}
function __fsp102127(__fsL102098){return ((__fsp102128(__fsL102098) + ('<div class="row"><span>找零</span><b class="money" id="co-change">0.00</b>')))}
function __fsp102126(__fsL102098){return ((__fsp102127(__fsL102098) + ('<button class="btn" data-act="co-cash" data-v="exact">刚好</button>')))}
function __fsp102125(__fsL102098){return ((__fsp102126(__fsL102098) + ('<button class="btn" data-act="co-cash" data-v="100">100</button>')))}
function __fsp102124(__fsL102098){return ((__fsp102125(__fsL102098) + ('<button class="btn" data-act="co-cash" data-v="50">50</button>')))}
function __fsp102123(__fsL102098){return ((__fsp102124(__fsL102098) + ('<span class="grow"></span><button class="btn" data-act="co-recalc">重新计算</button></div>')))}
function __fsp102122(__fsL102098){return ((__fsp102123(__fsL102098) + ('<div class="param-sec">打印</div><div class="row" style="flex-wrap:wrap;gap:14px">')))}
function __fsp102121(__fsL102098){return ((__fsp102122(__fsL102098) + ('<label class="switch"><input type="checkbox" id="co-print-on"')))}
function __fsp102133(__fsL102098){return (__fsL102098.ccfg.defaultPrint&&__fsL102098.tcfg.autoPrint?" checked":"")}
function __fsp102120(__fsL102098){return ((__fsp102121(__fsL102098) + __fsp102133(__fsL102098)))}
function __fsp102119(__fsL102098){return ((__fsp102120(__fsL102098) + ('> 结账打印结账单</label>')))}
function __fsp102118(__fsL102098){return ((__fsp102119(__fsL102098) + ('<label class="f" style="margin:0"><span>打印份数</span><input id="co-print-copies" type="number" min="1" max="9" value="')))}
function __fsp102134(__fsL102098){return (__fsL102098.ccfg.defaultCopies||__fsL102098.tcfg.copies||1)}
function __fsp102117(__fsL102098){return ((__fsp102118(__fsL102098) + __fsp102134(__fsL102098)))}
function __fsp102116(__fsL102098){return ((__fsp102117(__fsL102098) + ('" style="width:90px"></label>')))}
function __fsp102115(__fsL102098){return ((__fsp102116(__fsL102098) + ('<label class="switch"><input type="checkbox" id="co-drawer-on"')))}
function __fsp102114(__fsL102098){return ((__fsp102115(__fsL102098) + (__fsL102098.ccfg.defaultDrawer?" checked":"")))}
function __fsp102113(__fsL102098){return ((__fsp102114(__fsL102098) + ('> 弹钱箱</label></div>')))}
function __fsp102112(__fsL102098){return ((__fsp102113(__fsL102098) + ('</section></div><div class="foot co-foot"><button class="btn" data-act="close">取消 <small>Esc</small></button>')))}
function __fsp102111(__fsL102098){return ((__fsp102112(__fsL102098) + ('<button class="btn pri big" id="co-confirm-btn" data-act="co-confirm">确认收款并打印结账单 <small>Enter</small></button></div>')))}
function __fsc102135(__fsL102098){
ensurePayCfg();
__fsL102098._pr=(payRecordsAll().filter(function(r){
   return (r.status==="已支付未记账"||r.status==="待支付"||r.status==="待查单")
    &&((co.tableId&&r.tableId===co.tableId)||(co.holdId&&r.holdId===co.holdId)
     ||(!co.tableId&&!co.holdId&&r.label===co.label))})[0]);
}
function __fsc102136(__fsL102098){
if(__fsL102098._pr&&__fsL102098._pr.status==="已支付未记账"){
   co._payAmount=__fsL102098._pr.amount;co.method=__fsL102098._pr.method==="alipay"?"支付宝":"微信";
   co._payVerified={tradeNo:__fsL102098._pr.tradeNo||"",outTradeNo:__fsL102098._pr.outTradeNo,
    method:__fsL102098._pr.method,methodName:co.method,amount:__fsL102098._pr.amount,
    amountFen:__fsL102098._pr.amountFen||Math.round(__fsL102098._pr.amount*100)};
   co._payFreeze={amountFen:co._payVerified.amountFen,amount:__fsL102098._pr.amount,
    methodName:co.method,tableId:co.tableId,holdId:co.holdId,
    memberId:co.memberId,splitKeys:[],orderPrint:co.orderPrint,bizDate:today()};
   $$("#co-pays .btn").forEach(function(b){
    b.classList.toggle("pri",b.getAttribute("data-p")===co.method)});
   coSetPayFrozen(true);
   __fsL102098._pn=($("#co-pay-note"));if(__fsL102098._pn)__fsL102098._pn.innerHTML="已恢复真支付到账 "
    +money(__fsL102098._pr.amount)+"（单号 "+esc(__fsL102098._pr.outTradeNo)
    +"），金额已冻结，核对无误点确认记账，不要重复收款。";
   __fsL102098._cb=($("#co-confirm-btn"));if(__fsL102098._cb){__fsL102098._cb.disabled=false;__fsL102098._cb.textContent="确认记账（已真支付）"}}
  else if(__fsL102098._pr){
   __fsL102098._pn2=($("#co-pay-note"));if(__fsL102098._pn2)__fsL102098._pn2.innerHTML="有一笔待查单真支付 "
    +money(__fsL102098._pr.amount)+"（单号 "+esc(__fsL102098._pr.outTradeNo)
    +"），先在真支付记录里查单确认，不要重复收款。";
   __fsL102098._cb2=($("#co-confirm-btn"));if(__fsL102098._cb2)__fsL102098._cb2.disabled=true}
}
function __fsc102140(__fsL102098){
if(dbUnavailableBlock())return {__r:1,v:undefined};
if(__fsL102098.tableId){__fsL102098._feeT=(tableById(__fsL102098.tableId));if(__fsL102098._feeT)syncPerPersonFees(__fsL102098._feeT)}
if(!__fsL102098.order.filter(function(i){return i.status!=="returned"}).length){toast("订单为空");return {__r:1,v:undefined};}
__fsL102098._newItems=(__fsL102098.order.filter(function(i){return i.status==="new"}));
if(__fsL102098.tableId&&__fsL102098._newItems.length){__fsL102098._st=(tableById(__fsL102098.tableId));
  __fsL102098._newItems.forEach(function(i){i.status="sent"});
  if(__fsL102098._st){opLog(__fsL102098._st.waiter||"收银台（老板）",__fsL102098._st.waiter?"服务员":"老板","点菜",__fsL102098._st.name,
   __fsL102098._newItems.reduce(function(a,i){return a+i.price*i.qty},0),
   "结账自动送单 "+__fsL102098._newItems.map(function(i){return i.name+"x"+i.qty}).join("、"));
   printKitchenTickets(__fsL102098._st,__fsL102098._newItems);save()}
  toast("未送厨菜已自动送单，后厨打印中")}
__fsL102098.ccfg=(ensureCheckoutCfg());__fsL102098.pcfg=(ensurePriceCfg());__fsL102098.tcfg=(ensureTicketCfg("bill"));
repairOrderKeys(__fsL102098.order);
__fsL102098._bt=(__fsL102098.tableId?tableById(__fsL102098.tableId):null);
void((co = __fsp102100(__fsL102098)));
memQ.co="";
}
function __fsc102141(__fsL102098){
if(co.checkoutKey&&!testMode&&cloudToken()){
  cloudReq("/api/checkout/claim",{relay:true,method:"POST",
   body:{checkout_key:co.checkoutKey,table_id:co.tableId,device_id:cloudDeviceId()}})
  .then(function(){if(co)co._lockConflict=false})
  .catch(function(e){if(co&&String(e&&e.message||e).indexOf("checkout_locked")>=0){
    co._lockConflict=true;toast("这桌正在另一台终端结账，先别重复结账")}}) }
coClaimMemberLock();
__fsL102098.sub=(orderTotal(__fsL102098.order));
__fsL102098.pays=(payNamesOn().filter(function(x){return x!=="会员余额"&&x!=="会员支付"}));
if(!__fsL102098.pays.length)__fsL102098.pays=["现金"];
__fsL102098.pays.splice(__fsL102098.pays.indexOf("免单")>=0?__fsL102098.pays.indexOf("免单"):__fsL102098.pays.length,0,"会员支付");
__fsL102098.people=(coPeople());
__fsL102098.packAuto=(0);
}
