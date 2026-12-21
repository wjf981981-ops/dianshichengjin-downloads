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
function tempDishModal(ctx){
 window._tdImg="";
 var tastes=["原味","微辣","中辣","特辣","麻辣","酸甜","咸鲜","清淡","蒜香","酱香","孜然","黑椒"];
 var methods=["炒","爆炒","红烧","清蒸","水煮","干锅","凉拌","炖","烤","炸","煎","焖","卤"];
 showModal("<h2>临时菜 · 随意添加</h2>"
 +tpPickHtml()
 +'<div id="td-rows">'+tdRowHtml(true)+'</div>'
 +'<div class="row" style="margin-bottom:16px"><button class="btn" data-act="temp-row-add">＋ 再加一道临时菜</button></div>'
 +'<div class="cols">'
 +'<label class="f"><span>分类</span><select id="td-cat">'
 +S.cats.map(function(c){return "<option "+(S.settings.tempCat===c?"selected":"")+">"+esc(c)+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"><span>新分类（填了就用新的）</span><input id="td-cat-new" placeholder="如 时令菜"></label>'
 +'<label class="f"><span>口味</span><select id="td-taste"><option value="">不选</option>'
 +tastes.map(function(t){return "<option "+(S.settings.tempTaste===t?"selected":"")+">"+t+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"><span>自定义口味（填了优先）</span><input id="td-taste-new" placeholder="如 少盐多醋"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><select id="td-method"><option value="">不选</option>'
 +methods.map(function(m){return "<option "+(S.settings.tempMethod===m?"selected":"")+">"+m+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"'+retailHide()+'><span>做法说明</span><input id="td-method-note" placeholder="如 大火收汁、不要香菜"></label>'
 +'</div>'
 +'<label class="f"><span>图片（上传或填图片地址）</span>'
 +'<span class="row"><label class="btn">上传图片<input type="file" id="td-img" accept="image/*" style="display:none"></label>'
 +'<img id="td-img-preview" alt="临时菜图片预览" style="display:none;width:96px;height:64px;object-fit:cover;border-radius:10px">'
 +'<input id="td-img-url" class="grow" placeholder="https://… 图片地址"></span></label>'
 +'<label class="switch"><input type="checkbox" id="td-save"> 存为正式菜品（下次直接点）</label>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="temp-add" data-ctx="'+ctx+'">全部加入订单</button></div>',true);
}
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
function checkoutModal(order,ctx,label,deposit,tableId,holdId){
 if(dbUnavailableBlock())return;
 if(tableId){var _feeT=tableById(tableId);if(_feeT)syncPerPersonFees(_feeT)}
 if(!order.filter(function(i){return i.status!=="returned"}).length){toast("订单为空");return}
 var _newItems=order.filter(function(i){return i.status==="new"});
 if(tableId&&_newItems.length){var _st=tableById(tableId);
  _newItems.forEach(function(i){i.status="sent"});
  if(_st){opLog(_st.waiter||"收银台（老板）",_st.waiter?"服务员":"老板","点菜",_st.name,
   _newItems.reduce(function(a,i){return a+i.price*i.qty},0),
   "结账自动送单 "+_newItems.map(function(i){return i.name+"x"+i.qty}).join("、"));
   printKitchenTickets(_st,_newItems);save()}
  toast("未送厨菜已自动送单，后厨打印中")}
 var ccfg=ensureCheckoutCfg(),pcfg=ensurePriceCfg(),tcfg=ensureTicketCfg("bill");
 repairOrderKeys(order);
 var _bt=tableId?tableById(tableId):null;
 co={order:order,ctx:ctx,label:label,deposit:deposit||0,splitOn:false,splitKeys:[],
  tableId:tableId||"",holdId:holdId||"",people:_bt?(_bt.people||0):0,
  waiter:_bt?(_bt.waiter||""):"",area:_bt?(_bt.area||""):"",
  openedAt:_bt?(_bt.openedAtISO||_bt.openedAt||""):"",
  checkoutKey:(ctx==="table"&&tableId)?(tableId+"|"+(_bt?(_bt.openedAtISO||_bt.openedAt||""):"")):"",
  orderPrint:coOrderFingerprint(order),
  knownKeys:(function(){var k={};order.forEach(function(i){k[i.key]=1});return k})(),
  memberId:_bt?(_bt.memberId||""):"",noMemberPrice:!!(_bt&&_bt.noMemberPrice)};
 memQ.co="";
 if(co.checkoutKey&&!testMode&&cloudToken()){
  cloudReq("/api/checkout/claim",{relay:true,method:"POST",
   body:{checkout_key:co.checkoutKey,table_id:co.tableId,device_id:cloudDeviceId()}})
  .then(function(){if(co)co._lockConflict=false})
  .catch(function(e){if(co&&String(e&&e.message||e).indexOf("checkout_locked")>=0){
    co._lockConflict=true;toast("这桌正在另一台终端结账，先别重复结账")}}) }
 coClaimMemberLock();
 var sub=orderTotal(order);
 var pays=payNamesOn().filter(function(x){return x!=="会员余额"&&x!=="会员支付"});
 if(!pays.length)pays=["现金"];
 pays.splice(pays.indexOf("免单")>=0?pays.indexOf("免单"):pays.length,0,"会员支付");
 var people=coPeople();
 var packAuto=0;
 if(pcfg.packOn)order.forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);
  if(d&&d.packFee>0)packAuto+=d.packFee*i.qty});
 co._packAuto=Math.round(packAuto*100)/100;
 var hasTablewareLine=order.some(function(i){return i.name==="餐具"&&i.status!=="returned"});
 var tablewareAuto=(S.settings.tableware&&people&&!hasTablewareLine)
  ?Math.round(people*(S.settings.tablewarePrice||0)*100)/100:0;
 function numF(id,label,val,step){
  return '<label class="f"><span>'+label+'</span><input id="'+id
   +'" type="number" min="0" step="'+(step||"0.01")+'" value="'+val+'"></label>'}
 var splitHtml="";
 if(ccfg.allowSplit&&(ctx==="table"||ctx==="fast")){
  splitHtml='<div class="co-detail"><label class="switch"><input type="checkbox" id="co-split-on"> 分单结账（勾选先结的菜，剩下的留在桌上/购物车）</label>'
   +'<div class="co-split-list" id="co-split-list" style="display:none">'
   +order.filter(function(i){return i.status!=="returned"}).map(function(i){
      return '<label class="row" style="padding:6px 0"><input type="checkbox" class="co-split-item" value="'+esc(i.key)+'" checked style="width:22px;height:22px">'
       +'<span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+"</span>":"")
       +'</span><span class="money">'+money(i.price*i.qty)+"</span></label>"}).join("")
   +"</div></div>"}
 var itemsHtml='<div class="param-sec">菜品明细</div><div class="co-detail co-items" id="co-items-list">'+order.map(function(i){var ret=i.status==="returned";return '<div class="row co-item-row" data-k="'+esc(i.key)+'" title="点击操作这道菜"'+(ret?' style="opacity:.55"':"")+'><span class="grow"><b>'+esc(i.name)+'</b> x'+i.qty+(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")+(ret?' <span class="muted">已退</span>':(isGiftItem(i)?' <span class="muted">赠菜</span>':""))+(i.pack?' <span style="color:#1b7a43;font-weight:800">打包</span>':"")+(i.itemDisc?' <span class="muted">'+i.itemDisc+'折</span>':"")+'</span><span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")+'</div>';
 showModal('<div class="co-head"><button class="btn big" data-act="close" style="min-height:56px;padding:10px 22px;font-size:19px;font-weight:800">← 返回</button><h2>结账 · '+esc(label)+'</h2><span class="grow"></span>'

 +(people?'<span>人数 '+people+" 人</span>":"")
 +(deposit?'<span>已收押金 <span class="money">'+money(deposit)+"</span></span>":"")
 +'</div><div class="co-layout"><section class="co-col">'
 +itemsHtml
 +splitHtml
 +'<div class="co-detail" id="co-detail"></div>'

 +(ccfg.allowAA?'<div class="row"><label class="f" style="margin:0"><span>AA分摊人数</span>'
   +'<input id="co-aa" type="number" min="1" value="1" style="width:110px"></label>'
   +'<span class="muted" id="co-aa-note"></span></div>':"")
 +'<div class="row co-join-bar"><button class="btn pri big grow" data-act="co-join-member">办会员</button></div>'
 +'</section><section class="co-col">'
 +memBarHtml("co",co.memberId)
 +(_bt?memberOwnersNoteHtml(_bt):"")
 +'<div id="co-coupon-wrap" style="margin-bottom:12px"></div>'
 +'<div class="param-sec">支付方式</div>'
 +'<div class="row" id="co-pays">'+pays.map(function(p,i){var pk={"现金":"1","微信":"2","支付宝":"3","刷卡":"4","会员支付":"5","挂账":"6","免单":"7"}[p];
     return '<button class="btn big'+(i===0?" pri":"")+'" data-act="pay-method" data-p="'+p+'">'+p+(pk?' <small>'+pk+'</small>':"")+"</button>"}).join("")+"</div>"
 +'<p class="muted" id="co-pay-note" style="margin:10px 0 0"></p>'
 +'<div id="co-pay-panel" style="display:none;margin-top:12px"></div>'
 +(ccfg.allowCombo?'<div class="co-detail"><label class="switch"><input type="checkbox" id="co-combo-on"> 组合支付（两种以上方式拼着付，合计要等于应收）</label>'
   +'<div id="co-combo-rows" style="display:none;margin-top:10px">'
   +[1,2,3].map(function(n){
      return '<div class="row" style="margin-bottom:8px"><select id="co-combo-m'+n+'" aria-label="组合支付方式'+n+'">'
       +pays.filter(function(m){return ["免单","团购验券","抖音团购","美团团购",
          "会员余额","储值卡","代金券"].indexOf(m)<0}).map(function(m){
          return "<option>"+m+"</option>"}).join("")
       +'</select><input id="co-combo-a'+n+'" class="grow" type="number" min="0" step="0.01" value="0" aria-label="组合支付金额'+n+'"></div>'}).join("")
   +'<div class="muted" id="co-combo-note"></div></div></div>':"")
 +'<div class="row" style="margin-top:12px"><button class="btn" id="co-off-toggle" type="button">优惠 ▸</button><button class="btn" id="co-fee-toggle" type="button">费用 ▸</button>'
 +(ccfg.allowInvoice?'<button class="btn" id="co-invoice-toggle" type="button">发票 ▸</button>':"")
 +'</div><div class="cols" id="co-off-body" style="display:none;margin-top:8px">'
 +'<label class="f"><span>折扣（%）</span><input id="co-disc" type="number" value="'
 +(co.memberId&&memberById(co.memberId)&&(S.memberRules||{}).priceMode!=="memberPrice"?levelOf(memberById(co.memberId)).discount:100)
 +'" min="1" max="100"></label>'
 +numF("co-disc-amt","折扣金额（元）",0)
 +'<label class="f"><span>优惠券/团购券码</span><input id="co-coupon" placeholder="券码：扫码枪扫这里或手动输"></label>'
 +'<label class="f"><span>券平台</span><select id="co-coupon-platform" aria-label="券平台">'
 +["美团团购","大众点评","抖音团购","自有券","其他团购"].map(function(x){return "<option>"+x+"</option>"}).join("")+"</select></label>"
 +numF("co-coupon-amt","券/团购核销抵扣（元）",0)
 +'<label class="f"><span>营销活动抵扣</span><select id="co-promo">'
 +coPromoOptions(sub)+"</select></label>"
 +(ccfg.allowPoints?numF("co-points","积分抵扣（分）",0,"1"):"")
 +(ccfg.allowPrepaid?'<label class="f"><span>预付款账户</span>'
   +'<select id="co-prepaid-acct"><option value="">选预付款账户</option>'
   +prepaidAccounts().filter(function(a){
     return (+a.balance||0)>0&&(!a.status||a.status==="正常")})
    .map(function(a){return '<option value="'+esc(a.id)+'">'
     +esc(a.name)+(a.phone?" "+esc(a.phone):"")
     +" · 余额 "+money(a.balance)+"</option>"}).join("")
   +"</select></label>"+numF("co-prepaid","预付抵扣（元）",0):"")
 +"</div>"
 +'<div class="cols" id="co-fee-body" style="display:none;margin-top:8px">'
 +numF("co-service-pct","服务费（%）",bizSettings().serviceFeePct||0,"0.5")
 +numF("co-tax-pct","税费（%）",pcfg.taxRate||0,"0.5")
 +numF("co-tableware","餐具费（元）",tablewareAuto)
 +numF("co-pack","打包费（元）",Math.round(packAuto*100)/100)
 +numF("co-delivery","配送费（元）",0)
 +numF("co-tip","小费（元）",0)
 +numF("co-other","其他费用（元）",0)
 +"</div>"
 +(ccfg.allowInvoice?'<div class="cols" id="co-invoice-body" style="display:none;margin-top:8px">'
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
   .map(function(o){return '<option value="'+o[0]+'"'+(ccfg.roundDefault===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
 +"</select></label>"
 +'</div>'
 +'<div class="cols" style="margin-top:12px">'
 +numF("co-received","实收（现金）",0)
 +'<label class="f"><span>签单/挂账人/单位</span><input id="co-sign" placeholder="签单/挂账人/单位"></label>'
 +'<label class="f"><span>免单原因</span><input id="co-free-reason" placeholder="免单时必填"></label>'
 +'<label class="f"><span>结账备注</span><input id="co-note" placeholder="备注" value="'+esc(co.ctx==="fast"?((S.fastOrderType||"堂食")+(S.fastNote?" · "+S.fastNote:"")+(bizModeName()==="奶茶"?" · "+((S.milkSpec||{}).sweet||"五分糖")+" "+((S.milkSpec||{}).ice||"少冰"):"")):"")+'"></label>'
 +'<label class="f"><span>店长授权码（超折扣时）</span><input id="co-manager-code" type="password" placeholder="授权码"></label></div>'
 +'<div class="row"><span>找零</span><b class="money" id="co-change">0.00</b>'
 +'<button class="btn" data-act="co-cash" data-v="exact">刚好</button>'
 +'<button class="btn" data-act="co-cash" data-v="100">100</button>'
 +'<button class="btn" data-act="co-cash" data-v="50">50</button>'
 +'<span class="grow"></span><button class="btn" data-act="co-recalc">重新计算</button></div>'
 +'<div class="param-sec">打印</div><div class="row" style="flex-wrap:wrap;gap:14px">'
 +'<label class="switch"><input type="checkbox" id="co-print-on"'+(ccfg.defaultPrint&&tcfg.autoPrint?" checked":"")+'> 结账打印结账单</label>'
 +'<label class="f" style="margin:0"><span>打印份数</span><input id="co-print-copies" type="number" min="1" max="9" value="'+(ccfg.defaultCopies||tcfg.copies||1)+'" style="width:90px"></label>'
 +'<label class="switch"><input type="checkbox" id="co-drawer-on"'+(ccfg.defaultDrawer?" checked":"")+'> 弹钱箱</label></div>'
 +'</section></div><div class="foot co-foot"><button class="btn" data-act="close">取消 <small>Esc</small></button>'
 +'<button class="btn pri big" id="co-confirm-btn" data-act="co-confirm">确认收款并打印结账单 <small>Enter</small></button></div>',true,"co-modal");
 co.method=pays[0];coPayNoteUpdate();setTimeout(function(){var r=$('#co-received');if(r){r.focus();r.select()}},60);
 var cw=$("#co-coupon-wrap");if(cw)cw.innerHTML=coCouponHtml();
 coRecalc();
 var cps=$("#co-promo");if(cps)cps.addEventListener("change",coRecalc);
 [["co-off-toggle","co-off-body","优惠"],["co-invoice-toggle","co-invoice-body","发票"],["co-fee-toggle","co-fee-body","费用"]].forEach(function(pr){
  var t=document.getElementById(pr[0]);if(!t)return;
  t.addEventListener("click",function(){var bd=document.getElementById(pr[1]);
   var open=bd&&bd.style.display!=="none";if(bd)bd.style.display=open?"none":"";
   t.textContent=pr[2]+(open?" ▸":" ▾")})});
 var _ivt=null;
 if(_ivt)_ivt.addEventListener("click",function(){var b=document.getElementById("co-invoice-body");
  var open=b&&b.style.display!=="none";if(b)b.style.display=open?"none":"";
  _ivt.textContent=open?"发票 ▸":"发票 ▾"});
 ["co-disc","co-disc-amt","co-coupon-amt","co-received","co-points","co-prepaid",
  "co-service-pct","co-tax-pct","co-tableware","co-pack","co-delivery","co-tip",
  "co-other","co-aa","co-combo-a1","co-combo-a2","co-combo-a3"].forEach(function(id){
  var el=document.getElementById(id);if(el)el.addEventListener("input",function(){
    if(id==="co-received"&&co)co._receivedManual=true;coRecalc()})});
 ["co-round-mode","co-use-balance","co-split-on","co-combo-on"].forEach(function(id){
  var el=document.getElementById(id);if(el)el.addEventListener("change",function(){
   if(id==="co-split-on"){co.splitOn=el.checked;
    var sl=$("#co-split-list");if(sl)sl.style.display=el.checked?"block":"none";
    co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
     .map(function(x){return x.value})}
   if(id==="co-combo-on"){var cr=$("#co-combo-rows");
    if(cr)cr.style.display=el.checked?"block":"none"}
   coRecalc()})});
 $$(".co-split-item").forEach(function(el){el.addEventListener("change",function(){
  co.splitKeys=$$(".co-split-item").filter(function(x){return x.checked})
   .map(function(x){return x.value});coRecalc()})});
 /* 恢复同桌/同挂单已付未记账或待查单真支付，避免重复收款 */
 try{ensurePayCfg();var _pr=payRecordsAll().filter(function(r){
   return (r.status==="已支付未记账"||r.status==="待支付"||r.status==="待查单")
    &&((co.tableId&&r.tableId===co.tableId)||(co.holdId&&r.holdId===co.holdId)
     ||(!co.tableId&&!co.holdId&&r.label===co.label))})[0];
  if(_pr&&_pr.status==="已支付未记账"){
   co._payAmount=_pr.amount;co.method=_pr.method==="alipay"?"支付宝":"微信";
   co._payVerified={tradeNo:_pr.tradeNo||"",outTradeNo:_pr.outTradeNo,
    method:_pr.method,methodName:co.method,amount:_pr.amount,
    amountFen:_pr.amountFen||Math.round(_pr.amount*100)};
   co._payFreeze={amountFen:co._payVerified.amountFen,amount:_pr.amount,
    methodName:co.method,tableId:co.tableId,holdId:co.holdId,
    memberId:co.memberId,splitKeys:[],orderPrint:co.orderPrint,bizDate:today()};
   $$("#co-pays .btn").forEach(function(b){
    b.classList.toggle("pri",b.getAttribute("data-p")===co.method)});
   coSetPayFrozen(true);
   var _pn=$("#co-pay-note");if(_pn)_pn.innerHTML="已恢复真支付到账 "
    +money(_pr.amount)+"（单号 "+esc(_pr.outTradeNo)
    +"），金额已冻结，核对无误点确认记账，不要重复收款。";
   var _cb=$("#co-confirm-btn");if(_cb){_cb.disabled=false;_cb.textContent="确认记账（已真支付）"}}
  else if(_pr){
   var _pn2=$("#co-pay-note");if(_pn2)_pn2.innerHTML="有一笔待查单真支付 "
    +money(_pr.amount)+"（单号 "+esc(_pr.outTradeNo)
    +"），先在真支付记录里查单确认，不要重复收款。";
   var _cb2=$("#co-confirm-btn");if(_cb2)_cb2.disabled=true}
 }catch(e){}
}
function coPromoOptions(sub){ensureMarketingCfg();
 var ctx={items:(typeof co!=="undefined"&&co?coItems():[]),table:coMarketTable(),
  member:(typeof co!=="undefined"&&co&&co.memberId)?memberById(co.memberId):null,
  deliveryFee:parseFloat((document.getElementById("co-delivery")||{}).value)||0};
 var list=S.promos.filter(function(p){return promoSaving(p,sub,ctx)>0});
 if(!list.length)return '<option value="">暂无活动</option>';
 return '<option value="">不用活动抵扣</option>'+list.map(function(p){
  return '<option value="'+p.id+'">'+esc(p.name)+"（"+esc(p.type)
   +"，减 "+money(promoSaving(p,sub,ctx))+"）</option>"}).join("")}
function coCalc(){
 var ccfg=ensureCheckoutCfg(),pcfg=ensurePriceCfg();
 var items=coItems();
 var sub=orderTotal(items);
 function val(id){var el=document.getElementById(id);
  var v=el?parseFloat(el.value):0;return isFinite(v)?v:0}
 var disc=val("co-disc")||100;disc=disc<1?100:Math.min(100,disc);/* 负折扣无效按不打折，防钳成1% */
 var m=memberById(co.memberId);
 ensureMemberCfg();
 var mode=S.memberRules.priceMode||"both";
 var memberSave=(m&&mode!=="level"&&!co.noMemberPrice)?memberPriceSave(items,m):0;
 /* 参与范围：菜品可设不参与折扣/券/积分/服务费 */
 function partSub(flag){
  return items.filter(function(i){
   if(i.status==="returned"||isGiftItem(i))return false;
   var d=dishById(i.dishId);return !d||d[flag]!==false})
  .reduce(function(a,i){return a+i.price*i.qty},0)}
 var discBase=Math.max(0,partSub("discountable")-memberSave);
 var noDiscBase=Math.max(0,sub-memberSave-discBase);
 var amt=discBase*disc/100+noDiscBase;
 var discAmt=Math.min(Math.max(0,amt),Math.max(0,val("co-disc-amt")));amt-=discAmt;
 var servicePct=Math.min(100,Math.max(0,val("co-service-pct")));
 var serviceFee=Math.round(partSub("serviceable")*servicePct)/100;
 var taxPct=Math.min(100,Math.max(0,val("co-tax-pct")));
 var taxFee=pcfg.taxIncluded?0:Math.round(sub*taxPct)/100;
 var tablewareFee=Math.max(0,val("co-tableware")),packFee=Math.max(0,val("co-pack")),
  deliveryFee=Math.max(0,val("co-delivery")),tipFee=Math.max(0,val("co-tip")),otherFee=Math.max(0,val("co-other"));
 amt+=serviceFee+taxFee+tablewareFee+packFee+deliveryFee+tipFee+otherFee;
 var couponRaw=Math.max(0,val("co-coupon-amt"));
 var coupon=Math.max(0,Math.min(couponRaw,partSub("couponable")+serviceFee,Math.max(0,amt)));
 amt-=coupon;
 ensureMarketingCfg();
 var promoSel=$("#co-promo");
 var promoCalc=mktCheckoutCalc(promoSel?promoSel.value:"",sub,items,coupon,
  memberSave,deliveryFee,Math.floor(val("co-points")));
 var promoOff=Math.min(promoCalc.off,Math.max(0,amt));
 amt-=promoOff;
 var crossBlocked=memberCrossBlocked(m);
 var mcList=coMemberCoupons(),mc=mcList[0]||null,memberCouponAmt=0,memberCouponReason="",memberCouponUsed=[];
 var _promoNoStack=promoOff>0&&mcList.some(function(x){return !x.isCard})
  &&promoCalc.list.some(function(x){
   var _pp=S.promos.filter(function(q){return q.id===x.id})[0];
   return _pp&&(!S.mktRules.stackCoupon||!_pp.stackCoupon)});
 if(_promoNoStack){
  var _curMk=marketForTable(coMarketTable(),nowT());
  var _bothBound=_curMk&&promoCalc.list.some(function(x){
    return marketBindingsFor("promos",x.id).some(function(mk){
     return mk.id===_curMk.id})})
   &&mcList.some(function(x){return marketBindingsFor("coupons",x.tplId||"").some(function(mk){
     return mk.id===_curMk.id})});
  if(_bothBound)_promoNoStack=false}
 var _noStackCouponUsed=false;
 if(mcList.length&&_promoNoStack)memberCouponReason="会员券未抵：活动与优惠券叠加未开启，本单只抵了活动。要一起抵，去营销活动→活动规则打开「活动可与优惠券叠加」，并在该活动里打开「可与优惠券叠加」";
 else if(mcList.length&&crossBlocked)memberCouponReason="跨店通用未开启";
 else mcList.forEach(function(mc1){
  if(_noStackCouponUsed&&!mc1.isCard){
   if(!memberCouponReason)memberCouponReason=mc1.name
    +"：本单已用不可叠加券，不能再叠加其他优惠券";
   return}
  var _ck=mc1.isCard?cardCheck(mc1.card,items,sub,co.ctx)
   :couponCheck(mc1,items,sub,co.ctx,coupon+promoOff+discAmt+memberCouponAmt);
  if(_ck.ok&&amt>0){var _a=Math.min(_ck.amt,Math.max(0,amt));
   _a=Math.round(_a*100)/100;
   if(_a>0){memberCouponAmt=Math.round((memberCouponAmt+_a)*100)/100;amt-=_a;
    memberCouponUsed.push({id:mc1.id,name:mc1.name,amt:_a,isCard:!!mc1.isCard,cardId:mc1.cardId||""});
    if(!mc1.isCard&&(mc1.stackable===false
     ||(((S.coupons||[]).filter(function(x){return x.id===mc1.tplId})[0]||{})
       .stackable===false)))_noStackCouponUsed=true}}
  else if(!memberCouponReason)memberCouponReason=mc1.name+"："+_ck.reason});
 window.__mpDeliveryFee=deliveryFee;
 var mpOff=_noStackCouponUsed?{off:0,promo:null}
  :memberPromoOffFor(m,sub,items,co.ctx,coupon+promoOff+discAmt+memberCouponAmt),
  memberPromoAmt=0;
 if(mpOff.off>0){memberPromoAmt=Math.min(mpOff.off,Math.max(0,amt));
  amt-=memberPromoAmt}
 /* 桌台类型包间费+最低消费补差：消费(优惠后、积分/押金/余额抵扣前)
    不满低消补到低消，包间费另计；分单不重复收(整桌口径待分单合并) */
 var roomFee=0,minTopup=0,tableMin=0,tableTypeName="";
 if(co.ctx==="table"&&!co.splitOn&&sub>0){
  var _tblFee=coTable();
  var _tyFee=_tblFee?(S.types||[]).filter(function(x){
   return x.name===_tblFee.type})[0]:null;
  if(_tyFee){tableTypeName=_tyFee.name||"";
   roomFee=Math.max(0,Math.round((parseFloat(_tyFee.fee)||0)*100)/100);
   tableMin=Math.max(0,parseFloat(_tyFee.min)||0);
   if(tableMin>0)minTopup=Math.round(
    Math.max(0,tableMin-Math.max(0,amt))*100)/100;
   amt=Math.round((Math.max(0,amt)+roomFee+minTopup)*100)/100}}
 var pointsWanted=Math.floor(val("co-points")),pointsUsed=0,pointsAmt=0;
 if(m&&!crossBlocked&&ccfg.allowPoints&&pointsWanted>0){
  var maxByPct=Math.floor(Math.max(0,amt)*(ccfg.pointsMaxPct||50)/100
   *(ccfg.pointsPerYuan||100));
  pointsUsed=Math.min(pointsWanted,m.points||0,maxByPct);
  pointsAmt=Math.round(pointsUsed/(ccfg.pointsPerYuan||100)*100)/100;
  amt-=pointsAmt}
 var prepaidRaw=Math.max(0,val("co-prepaid")),prepaid=0,
  prepaidAcctId=($("#co-prepaid-acct")||{}).value||"",
  prepaidError="";
 if(prepaidRaw>0){
  if(!ccfg.allowPrepaid)prepaidError="预付抵扣未开启，不能抵扣";
  else{var _ppV=prepaidValidate(
    prepaidAcctId?prepaidAcctById(prepaidAcctId):null,
    prepaidRaw,co.memberId||"");
   if(!_ppV.ok)prepaidError=_ppV.error;
   else prepaid=Math.min(prepaidRaw,Math.max(0,amt))}}
 amt-=prepaid;
 var depositUsed=Math.min(Math.max(0,co.deposit||0),Math.max(0,amt));
 depositUsed=Math.round(depositUsed*100)/100;
 var depositRefund=Math.round((Math.max(0,co.deposit||0)-depositUsed)*100)/100;
 /* 分单结账还有菜留在桌上: 只扣本次实际抵扣, 剩余押金留桌不退不清零 */
 var _splitRemain=!!(co.splitOn&&co.ctx==="table"&&(co.order||[]).some(function(i){
   return i.status!=="returned"&&(co.splitKeys||[]).indexOf(i.key)<0}));
 var depositRemain=_splitRemain?depositRefund:0;
 if(_splitRemain)depositRefund=0;
 amt-=depositUsed;
 var balUsed=0,giftUsed=0;
 if(m&&!crossBlocked&&(!m.cardStatus||m.cardStatus==="正常")&&($("#co-use-balance")||{}).checked){
  balUsed=Math.min(Math.max(0,m.balance||0),Math.max(0,amt));
  if(m.firstUsePct>0&&!m.balanceUsedOnce)
   balUsed=Math.min(balUsed,Math.round(Math.max(0,amt)*m.firstUsePct)/100);
  /* 记录本单余额抵扣里赠送/本金各多少，退款按原比例退回 */
  var _principal=Math.max(0,(m.balance||0)-(m.giftBalance||0));
  giftUsed=m.consumeOrder==="principalFirst"
   ?Math.max(0,balUsed-_principal)
   :Math.min(m.giftBalance||0,balUsed);
  giftUsed=Math.round(giftUsed*100)/100;
  amt-=balUsed;co.member=m}
 var beforeRound=Math.max(0,amt),roundOff=0;
 var rmEl=$("#co-round-mode"),rm=rmEl?rmEl.value:"biz";
 if(rm==="biz")rm=bizSettings().roundMode;
 if(rm==="floorJiao")amt=Math.floor(amt*10)/10;
 else if(rm==="roundJiao")amt=Math.round(amt*10)/10;
 else if(rm==="floorYuan")amt=Math.floor(amt);
 amt=Math.max(0,decRound(amt,2));
 roundOff=decRound(beforeRound-amt,2);
 var isFree=co.method==="免单";
 if(isFree){amt=0;balUsed=0;giftUsed=0;pointsUsed=0;pointsAmt=0;
  prepaid=0;prepaidAcctId="";prepaidError="";depositUsed=0;
  depositRefund=_splitRemain?0:Math.max(0,co.deposit||0);
  depositRemain=_splitRemain?Math.max(0,co.deposit||0):0;
  memberCouponAmt=0;memberCouponUsed=[];coupon=0;roomFee=0;minTopup=0}
 var aaN=Math.max(1,parseInt(val("co-aa"),10)||1);
 var _aaFen=Math.round(amt*100),
  _aaBase=aaN>1?Math.floor(_aaFen/aaN):_aaFen,
  _aaRem=aaN>1?_aaFen-_aaBase*aaN:0;
 var comboOn=!!($("#co-combo-on")||{}).checked,comboPays=[];
 if(comboOn){[1,2,3].forEach(function(n){
   var mm=document.getElementById("co-combo-m"+n),aa=val("co-combo-a"+n);
   if(mm&&aa>0){var _ex=comboPays.filter(function(x){return x.method===mm.value})[0];
    if(_ex)_ex.amount=Math.round((_ex.amount+aa)*100)/100;
    else comboPays.push({method:mm.value,amount:Math.round(aa*100)/100})}})}
 return{sub:sub,items:items,disc:disc,discAmt:discAmt,discOff:Math.round(discBase*(1-disc/100)*100)/100,
  coupon:coupon+memberCouponAmt,memberCouponAmt:memberCouponAmt,memberCouponReason:memberCouponReason,memberCouponUsed:memberCouponUsed,
  promoOff:promoOff,promoId:promoCalc.id,promoList:promoCalc.list,
  promoName:promoCalc.name,memberSave:memberSave,
  memberPromoAmt:memberPromoAmt,
  memberPromoId:mpOff.promo?mpOff.promo.id:"",
  memberPromoName:mpOff.promo?mpOff.promo.name:"",
  balUsed:balUsed,giftUsed:giftUsed,serviceFee:serviceFee,servicePct:servicePct,
  taxFee:taxFee,taxPct:taxPct,tablewareFee:tablewareFee,packFee:packFee,
  deliveryFee:deliveryFee,tipFee:tipFee,otherFee:otherFee,
  roomFee:roomFee,minTopup:minTopup,tableMin:tableMin,tableType:tableTypeName,
  pointsUsed:pointsUsed,pointsAmt:pointsAmt,prepaid:prepaid,prepaidAcctId:prepaid>0?prepaidAcctId:"",prepaidError:prepaidError,depositUsed:depositUsed,depositRefund:depositRefund,depositRemain:depositRemain,
  roundOff:roundOff,roundMode:rm,aaN:aaN,
  aaEach:aaN>1?(_aaBase+(_aaRem>0?1:0))/100:amt,
  aaRest:aaN>1?_aaBase/100:amt,aaRemN:_aaRem,
  comboOn:comboOn,comboPays:comboPays,
  comboSum:Math.round(comboPays.reduce(function(a,x){return a+x.amount},0)*100)/100,
  pointsBase:partSub("pointsable"),payable:amt};
}
function memberPriceSave(order,member){var s=0;
 order.forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);if(!d||d.member==null)return;
  var mp=mpDishPrice(d,member);var unit=i.weight?(d.price-mp)*i.weight:(d.price-mp);
  if(unit>0)s+=unit*i.qty});
 return Math.round(s*100)/100}
function cardCycleKey(card,at){var d=at?new Date(at):new Date();
 if(isNaN(d.getTime()))d=new Date();
 if(card.cycle==="monthly")return d.getFullYear()+"-"+(d.getMonth()+1);
 if(card.cycle==="weekly"){
  var onejan=new Date(d.getFullYear(),0,1);
  return d.getFullYear()+"-W"+Math.ceil((((d-onejan)/86400000)
   +onejan.getDay()+1)/7)}
 return ""}
function cardCycleReset(card){
 if(!card||!card.cycle||!(card.cycleUses>0))return;
 var key=cardCycleKey(card);
 if(card.cycleKey!==key){card.cycleKey=key;card.usesLeft=card.cycleUses}}
function memCardUsable(card){cardCycleReset(card);
 return card&&card.status!=="冻结"&&card.status!=="注销"
  &&card.status!=="已退款"
  &&(card.usesLeft==null||card.usesLeft>0)
  &&(!card.expireAt||localToday()<=card.expireAt)}
function cardCheck(card,items,sub,ctx){
 if(!memCardUsable(card))return{ok:false,amt:0,reason:"卡不可用"};
 if(card.storeScope&&card.storeScope!=="全部"
  &&card.storeScope!==S.currentStoreId)
  return{ok:false,amt:0,reason:"仅限指定门店使用"};
 if(card.dailyLimit>0&&card.dailyUsed
  &&card.dailyUsed.date===localToday()
  &&card.dailyUsed.n>=card.dailyLimit)
  return{ok:false,amt:0,reason:"今日已达限用次数"};
 return couponCheck({threshold:card.threshold||0,channels:card.channels||"",
  weekdays:card.weekdays||"",timeFrom:card.timeFrom||"",
  timeTo:card.timeTo||"",dishId:card.dishId||"",dishName:card.dishName||"",
  cat:card.cat||"",amount:card.amount||0,
  type:card.discount>0&&card.discount<10?"折扣券":"满减券",
  discountRate:card.discount||0,maxOff:card.maxOff||0,
  expireAt:card.expireAt||""},items,sub,ctx,0)}
function cardRecordUse(card){
 /* 原子核销: 次数已用完/今日限用已满时拒绝, 不再扣成负数或超限 */
 if(!card)return false;
 if(card.usesLeft!=null&&card.usesLeft<=0)return false;
 if(card.dailyLimit>0&&card.dailyUsed
    &&card.dailyUsed.date===localToday()
    &&card.dailyUsed.n>=card.dailyLimit)return false;
 if(card.usesLeft!=null)card.usesLeft=Math.max(0,card.usesLeft-1);
 if(!card.dailyUsed||card.dailyUsed.date!==localToday())
  card.dailyUsed={date:localToday(),n:0};
 card.dailyUsed.n++;card._lastUseAt=Date.now();return true}
function couponCheck(c,items,sub,ctx,otherOff,table){
 if(!c)return{ok:false,amt:0,reason:""};
 var _mkc=couponMarketCheck(c,table===undefined?coMarketTable():table);
 if(!_mkc.ok)return{ok:false,amt:0,reason:_mkc.reason};
 if(!grpStoreOk(c))return{ok:false,amt:0,reason:"本店不可用"};
 var _cpLvl=c.level||(((S.coupons||[]).filter(function(x){
   return x.id===c.tplId})[0]||{}).level)||"";
 if(_cpLvl&&_cpLvl!=="全部会员"&&_cpLvl!=="全部"){
  var _cpMem=(typeof co!=="undefined"&&co&&co.memberId)
   ?memberById(co.memberId):null;
  if(!_cpMem||_cpMem.level!==_cpLvl)
   return{ok:false,amt:0,reason:"仅限"+_cpLvl+"会员使用"}}
 if(sub<(c.threshold||0))return{ok:false,amt:0,reason:"未满"+c.threshold+"元"};
 var chName=ctx==="fast"?"自提":ctx==="delivery"?"外卖":"堂食";
 if(c.channels&&c.channels.split(",").indexOf(chName)<0)
  return{ok:false,amt:0,reason:"仅限"+c.channels+"使用"};
 var td=localToday();
 if(c.effectiveAt&&td<c.effectiveAt)return{ok:false,amt:0,reason:c.effectiveAt+"起可用"};
 if(c.expireAt&&td>c.expireAt)return{ok:false,amt:0,reason:"已过期"};
 if(c.weekdays){var wd=String(new Date().getDay());
  if(c.weekdays.split(",").indexOf(wd)<0)return{ok:false,amt:0,reason:"今天不可用"}}
 if(c.timeFrom||c.timeTo){var hm=nowT().slice(0,5);
  if(!inTimeWindow(hm,c.timeFrom||"",c.timeTo||""))
   return{ok:false,amt:0,reason:"不在可用时段 "+(c.timeFrom||"")+"-"+(c.timeTo||"")}}
 if(c.stackable===false&&otherOff>0)
  return{ok:false,amt:0,reason:"不可与其他优惠叠加"};
 var amt=0;
 if(c.type==="菜品券"||c.type==="兑换券"||c.dishId||c.cat){
  var line=0;
  (items||[]).forEach(function(i){if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);
   if(c.dishId&&i.dishId!==c.dishId)return;
   if(!c.dishId&&c.cat&&(!d||d.cat!==c.cat))return;
   line+=i.price*i.qty});
  if(line<=0)return{ok:false,amt:0,reason:"未点"+(c.dishName||c.cat||"指定菜品")};
  amt=c.amount>0?Math.min(c.amount,line):line;
 }else if(c.type==="折扣券"&&(c.discountRate>0&&c.discountRate<10)){
  amt=Math.round(sub*(1-c.discountRate/10)*100)/100;
  if(c.maxOff>0)amt=Math.min(amt,c.maxOff);
 }else amt=c.amount||0;
 amt=Math.round(amt*100)/100;
 return{ok:amt>0,amt:amt,reason:amt>0?"":"无抵扣金额"}}
function billReverseLeaders(){
 var out=[],seen={};
 function add(name,phone,title){
  phone=String(phone||"").replace(/[^0-9]/g,"");
  if(phone.length<11||seen[phone])return;seen[phone]=1;
  out.push({name:name||"领导",phone:phone,title:title||""})}
 try{(cxEnsure().people||[]).forEach(function(p){
  var r=personRole(p);
  if(/店长|经理|老板|总经理|主管|领导/.test((p.title||"")+" "+(r?r.name:"")))
   add(p.name,p.phone||p.mobile||p.tel,p.title||(r?r.name:""))})}catch(e){}
 var a=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 add("老板",a&&(a.phone||a.account),"老板");
 add("门店",S.store.phone,"门店");
 return out}
function billReverseAuthPhone(sel){
 var leaders=billReverseLeaders();
 if(sel){var f=leaders.filter(function(x){return x.phone===sel})[0];
  if(f)return f.phone}
 return leaders.length?leaders[0].phone:""}
function billReverseReasonModal(b){
 var reasons=["结错桌台","金额错误","支付方式错误","优惠/折扣漏用","会员漏选","菜品错误需改单","客人要求加菜","重复结账","发票问题","误操作","其他"];
 showModal("<h2>反结账原因</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · "+esc(b.label)+" · "+money(b.paid)+"。写明原因才能反结账，原因记入操作日志。</p>"
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin:10px 0">'
  +reasons.map(function(r){return '<button class="btn" data-act="bill-reverse-reason-pick" data-r="'+esc(r)+'">'+esc(r)+"</button>"}).join("")
  +"</div>"
  +'<label class="f"><span>反结账原因（必填，可手写补充）</span><textarea id="brr-reason" rows="3" placeholder="点上面常用原因，或直接写"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="bill-reverse-reason-do" data-id="'+b.id+'">确认反结账</button></div>')}
function billReverseAuthModal(b){
 var leaders=billReverseLeaders(),phone=billReverseAuthPhone(),mgr=(S.checkoutCfg||{}).managerCode||"";
 showModal("<h2>反结账授权</h2>"
  +'<p class="muted">账单 '+esc(b.id)+" · "+esc(b.label)+" · "+money(b.paid)
  +"。店长授权码或短信验证码，任一通过才能反结账。"
  +(phone?" 选领导手机号发验证码授权":" 还没绑领导手机号（人员里填店长/经理手机号）")
  +(mgr?"":" 店长授权码还没设置（结账参数里设）")+"</p>"
  +'<label class="f"><span>店长授权码</span><input id="bra-mgr" type="password" autocomplete="off"></label>'
  +(leaders.length?'<label class="f"><span>领导手机号</span><select id="bra-phone" aria-label="领导手机号">'
   +leaders.map(function(x){return '<option value="'+x.phone+'">'+esc(x.name)
    +(x.title?"（"+esc(x.title)+"）":"")+" "+esc(maskPhone(x.phone))+"</option>"}).join("")
   +"</select></label>":"")
  +'<div class="row"><input id="bra-code" class="grow" inputmode="numeric" placeholder="短信验证码" aria-label="短信验证码">'
  +'<button class="btn" data-act="bill-reverse-code" data-id="'+b.id+'">发送验证码</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="bill-reverse-auth-do" data-id="'+b.id+'">授权并反结账</button></div>')}
