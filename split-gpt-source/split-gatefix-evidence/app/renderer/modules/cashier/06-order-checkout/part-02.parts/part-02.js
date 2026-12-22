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
