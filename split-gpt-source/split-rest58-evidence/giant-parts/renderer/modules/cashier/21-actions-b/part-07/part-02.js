 case "member-recharge":{ensureMemberCfg();
   var mm=memberById(id);if(!mm){toast("先办会员，办完才能储值");joinMemberModal();break}
   var rp2=rechargePromo(mm);rcMode="fixed";rcMemberId=id;
   window._rcToken=uid("rct");window._rcTokenUsed="";
   showModal("<h2>储值充值</h2>"
    +'<input id="rc-member-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="rc-member-list">'+rcPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(mm.name)+'</span><span>储值余额</span><b>'+money(mm.balance-(mm.giftBalance||0))+"</b>"
    +"<span>赠送余额 "+money(mm.giftBalance||0)+" · 积分 "+mm.points
    +" · "+esc(mm.level)+" · 卡号 "+esc(mm.cardNo)+"</span></div>"
    +(rp2?'<p class="muted">进行中活动「'+esc(rp2.name)+"」：充 "+rp2.amt+" 送 "+rp2.gift
      +"，赠送金额和积分已自动算好，可改。</p>"
      :'<p class="muted">暂无进行中的充值活动，赠送金额和赠送积分可手动填。</p>')
    +'<div class="ba-seg"><button class="on" data-act="rc-mode" data-v="fixed">固定储值</button>'
    +'<button data-act="rc-mode" data-v="custom">自定义储值</button></div>'
    +'<div class="rc-tiers" id="rc-tiers">'+(function(){
     var _rcAmts=Array.from(new Set((S.rechargePacks||[])
      .filter(function(pk){return packOk(pk,mm)}).map(function(pk){return pk.amt})))
      .sort(function(a,b){return a-b});
     window._rcFirstAmt=_rcAmts.length?_rcAmts[0]:500;
     if(!_rcAmts.length)return '<p class="muted">暂无可用储值套餐，用自定义储值</p>';
     return _rcAmts.map(function(v){
      var g=rcGiftFor(v,mm),pt=rcPointsFor(mm,v);
      return '<button class="rc-tier" data-act="rc-tier" data-v="'+v+'"><b>充 '+v+"</b>"
       +"<span>赠送金额 "+g+" · 赠送积分 "+pt+" 分<br>到账 "+(v+g)+"</span></button>"}).join("")})()+"</div>"
    +'<label class="f" id="rc-custom-f" style="display:none"><span>自定义储值金额（元）</span>'
    +'<input id="rc-amt" type="number" min="0" step="0.01" placeholder="填实收储值金额，如 500" value="'+(window._rcFirstAmt||500)+'"></label>'
    +'<div class="cols"><label class="f"><span>赠送金额（元）</span>'
    +'<input id="rc-gift" type="number" min="0" step="0.01" placeholder="赠送金额，可改" value="'+rcGiftFor(window._rcFirstAmt||500,mm)+'"></label>'
    +'<label class="f"><span>赠送积分</span>'
    +'<input id="rc-points" type="number" min="0" step="1" placeholder="赠送积分，可改" value="'+rcPointsFor(mm,window._rcFirstAmt||500)+'"></label>'
    +'<label class="f"><span>收款方式（微信/支付宝扫码）</span><select id="rc-method">'
    +payMethodOptionsHtml()+'</select></label></div>'
    +'<label class="f"><span>助力/推荐人手机号（没有可不填）</span><input id="rc-inviter" placeholder="填推荐人手机号"></label>'
     +commissionFieldHtml("rc-commission",mm.commissionPerson)
    +'<div class="ba-preview" id="rc-preview"></div>'
    +'<p class="muted" id="rc-pay-note"></p>'
    +'<label class="f"><span>微信/支付宝扫码：扫客人付款码（不扫则出示收款码给客人扫）</span>'
    +'<input id="rc-auth" inputmode="numeric" '
    +'placeholder="扫客人微信/支付宝付款码" aria-label="储值付款码"></label>'
    +'<div id="rc-pay-qr" style="text-align:center;margin-top:8px"></div>'
    +'<p id="rc-pay-status" style="font-weight:800"></p>'
    +'<div class="foot"><button class="btn" data-act="member-balance-adjust" data-id="'+id+'">调整储值金额</button>'
    +'<button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-recharge-do" data-id="'+id+'">确认储值</button></div>',true,"mem-pick-modal");
   var rmq=$("#rc-member-q");if(rmq)rmq.addEventListener("input",function(){
    $("#rc-member-list").innerHTML=rcPickHtml(rmq.value)});
   $("#rc-amt").addEventListener("input",function(){rcMode="custom";rcAuto();rcRefresh()});
   ["#rc-gift","#rc-points"].forEach(function(sel){
    $(sel).addEventListener("input",rcRefresh)});
   var rcNote=function(){var el=$("#rc-pay-note");if(!el)return;
    var m=$("#rc-method").value;
    el.innerHTML=isOnlinePayMethod(m)
     ?(payReady()?"微信/支付宝扫码：确认储值后扫客人付款码或出示收款码，<b>到账才入余额</b>。"
       :"微信/支付宝扫码：确认后按<b>线下已收款</b>入账。")
     :""};
   $("#rc-method").addEventListener("change",rcNote);rcNote();
   rcRefresh();break}
 case "member-recharge-do":{ensureMemberCfg();var mm2=memberById(id);if(!mm2){toast("先办会员，办完才能储值");break}
   if(window._rcToken&&window._rcTokenUsed===window._rcToken){
    toast("这笔储值已提交，不要重复点");break}
   if(mm2._recharging){toast("储值处理中，不要重复点");break}
   var _pendExist=rechargePendingList().filter(function(p){
    return p.memberId===mm2.id
     &&["待支付","待查单","已支付未入账"].indexOf(p.status)>=0})[0];
   if(_pendExist){toast("该会员有储值单待查单（"+_pendExist.outTradeNo
     +"），先补单查清，不要新单号重复收款");
    rechargeRecoverPending();break}
   var ramt=parseFloat($("#rc-amt").value)||0;
   if(ramt<=0){toast("填储值金额");break}
   var gift=Math.min(Math.max(0,parseFloat($("#rc-gift").value)||0),
     Math.max(0,rcGiftFor(ramt,mm2)||0)),
    rpts=Math.min(Math.max(0,parseInt($("#rc-points").value,10)||0),
     Math.max(0,rcPointsFor(mm2,ramt)||0)),rp3=rechargePromo(mm2),
    rcMethod=$("#rc-method").value,rcModeSnap=rcMode,
     rcCommission=(($("#rc-commission")||{}).value||"").trim()||mm2.commissionPerson||loginPersonName()||"经理",
     rcInviterPhone=(($("#rc-inviter")||{}).value||"").trim()
      ||mm2.invitedByPhone||"";
   if(window._rcToken)window._rcTokenUsed=window._rcToken;
   mm2._recharging=true;
   var online=isOnlinePayMethod(rcMethod)&&payReady();
   var rcPending={id:uid("rcp"),memberId:mm2.id,memberName:mm2.name,
    outTradeNo:online?("DSCJ"+Date.now().toString(36).toUpperCase()
     +Math.random().toString(36).slice(2,8).toUpperCase()):"",
    ramt:ramt,gift:gift,rpts:rpts,method:rcMethod,modeSnap:rcModeSnap,
    commission:rcCommission,inviterPhone:rcInviterPhone,
    promoId:rp3?rp3.id:"",status:online?"待支付":"已支付未入账",
    createdAt:Date.now()};
   rechargePendingList().unshift(rcPending);
   flushSave();
   var applyRecharge=function(info){
    mm2._recharging=false;
    if(info&&info.amountMismatch){
     rcPending.status="金额异常待核对";flushSave();
     toast("渠道到账金额与储值金额不一致，已冻结待核对，不要重复收款");return}
    var tradeNo=info?(info.tradeNo||""):"";
    if(rcPending.status!=="已入账"){
     rcPending.status="已支付未入账";rcPending.tradeNo=tradeNo;flushSave();
     rechargeApplyPending(rcPending,tradeNo)}
    printMemberTicket(mm2,"会员储值单",ramt,gift,rpts,rcMethod,rcCommission);
    log("会员储值",mm2.name+" 提成人 "+rcCommission+" +"+ramt+(gift?" 赠"+gift:"")+(rpts?" 积分+"+rpts:""));
    window._rcInlineMemberId=null;
    closeModal();render();flushSave();
    toast("储值成功 "+money(ramt)+(gift?"，赠送 "+money(gift):"")
     +(rpts?"，积分 +"+rpts:"")+"，余额 "+money(mm2.balance))};
   if(online){
    var rcStatus=function(msg){var el=$("#rc-pay-status");
     if(el)el.textContent=msg};
    payCollect(ramt,rcMethod,"会员储值 "+mm2.name,
     ($("#rc-auth").value||"").trim(),
     function(d,code){var box=$("#rc-pay-qr");if(!box)return;
      box.innerHTML=(d.codeUrl||d.qrCode)
       ?'<div data-qr="'+esc(d.codeUrl||d.qrCode)+'" data-size="200" '
        +'style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
        +'<p class="muted">客人扫码付款，到账自动入余额</p>'
       :'<img src="'+esc(d.qrImageUrl)+'" alt="储值收款二维码" style="width:200px;border-radius:12px">';
      renderQrs()},
     rcStatus,
     {outTradeNo:rcPending.outTradeNo,
      pending:{memberId:mm2.id,kind:"recharge"}})
    .then(function(info){applyRecharge(info)})
    .catch(function(e){mm2._recharging=false;
     if(e&&e.code==="pay_timeout"){
      rcPending.status="待查单";flushSave();
      rcStatus("储值待查单：单号 "+rcPending.outTradeNo
       +"，先查原单不要重复收款");
      toast("储值待查单，不要重复收款，系统会自动按原单号补单")}
     else if(e&&e.code==="pay_failed"){
      rcPending.status="支付失败";flushSave();
      if(window._rcToken)window._rcTokenUsed="";
      rcStatus("储值收款失败："+(e.message||e));
      toast("储值没收款成功，余额没变："+(e.message||e))}
     else{
      rcPending.status="待查单";flushSave();
      rcStatus("储值结果不确定，已冻结原单号待查单");
      toast("储值结果不确定，不要重复收款，系统会自动补单")}});
   }else applyRecharge(null);
   break}
 case "member-recharge-pick":{ensureMemberCfg();
   if(!S.members.length){toast("先办会员，办完才能储值");joinMemberModal();break}
   var rpb=document.createElement("button");
   rpb.setAttribute("data-act","member-recharge");
   rpb.setAttribute("data-id",S.members[0].id);
   rpb.style.display="none";document.body.appendChild(rpb);
   rpb.click();rpb.remove();break}
 case "member-balance-pick":{ensureMemberCfg();
   if(!S.members.length){toast("先在会员页开卡");break}
   var bpb=document.createElement("button");
   bpb.setAttribute("data-act","member-balance-adjust");
   bpb.setAttribute("data-id",S.members[0].id);
   bpb.style.display="none";document.body.appendChild(bpb);
   bpb.click();bpb.remove();break}
 case "member-balance-adjust":{ensureMemberCfg();
   var mba=memberById(id);if(!mba)break;
   baMode="delta";baMemberId=id;
   showModal("<h2>储值调整</h2>"
    +'<input id="ba-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="ba-pick-list">'+baPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(mba.name)+' · 当前储值余额</span><b>'+money(mba.balance)+"</b>"
    +"<span>"+esc(mba.level)+" · "+esc(maskPhone(mba.phone))+" · 卡号 "+esc(mba.cardNo||"")+"</span></div>"
    +'<div class="ba-seg"><button class="on" data-act="ba-mode" data-v="delta">按增减调整</button>'
    +'<button data-act="ba-mode" data-v="target">直接改成</button></div>'
    +'<label class="f" id="ba-delta-f"><span>增减金额（元，正数增加、负数扣减/退款）</span>'
    +'<input id="ba-amt" type="number" step="0.01" placeholder="如 100 或 -50"></label>'
    +'<label class="f" id="ba-target-f" style="display:none"><span>调整后余额（元）</span>'
    +'<input id="ba-target" type="number" step="0.01" min="0" value="'+mba.balance+'"></label>'
    +'<div class="ba-quick">'+[50,100,500,-50,-100].map(function(v){
      return '<button class="btn" data-act="ba-quick" data-v="'+v+'">'
       +(v>0?"+":"")+v+"</button>"}).join("")
    +'<button class="btn" data-act="ba-zero">清零</button></div>'
    +'<label class="f"><span>调整原因（必填，记入流水）</span>'
    +'<input id="ba-note" placeholder="如 录入错误更正 / 储值退款"></label>'
    +'<label class="f"><span>储值退款选原充值流水（退款必填，按原笔规则核销）</span>'
    +'<select id="ba-refund-ledger">'+baRefundOptionsHtml(mba)+'</select></label>'
    +'<div class="ba-quick">'+["录入错误更正","储值退款","赠送补偿","活动补发"].map(function(r){
      return '<button class="btn" data-act="ba-reason" data-v="'+r+'">'+r+"</button>"}).join("")+"</div>"
    +'<div class="ba-preview" id="ba-preview">调整后余额 '+money(mba.balance)+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-balance-adjust-do" data-id="'+id+'">确认调整</button></div>',true,"mem-pick-modal");
   var baq=$("#ba-q");if(baq)baq.addEventListener("input",function(){
    $("#ba-pick-list").innerHTML=baPickHtml(baq.value)});
   ["#ba-amt","#ba-target"].forEach(function(sel){
    var inp=$(sel);if(inp)inp.addEventListener("input",baRefresh)});
   var _barl=$("#ba-refund-ledger");
   if(_barl)_barl.addEventListener("change",baRefresh);
   break}
 case "member-balance-adjust-do":{ensureMemberCfg();var mbd=memberById(id);if(!mbd)break;
   var bamt=baDelta(mbd);
   if(bamt===null||!bamt){toast("填调整金额");break}
   var baNote=$("#ba-note").value.trim();
   if(!baNote){toast("填调整原因");break}
   var baBefore=mbd.balance,baAfter=baRound(baBefore+bamt),baGiftClaw=0;
   if(bamt<0&&baNote.indexOf("退款")>=0){
    if(baMode==="target"){toast("储值退款用按增减调整，填退本金负数并选原充值流水");break}
    var _rl=(($("#ba-refund-ledger")||{}).value||"");
    if(!_rl){toast("储值退款先选原充值流水，按原笔规则核销");break}
    var _rr=rechargeRefundByLedger(mbd,_rl,-bamt,baNote);
    if(!_rr.ok){toast(_rr.error);break}
    log("储值退款",mbd.name+" "+mbd.phone+" 退本金 "+money(_rr.cash)
     +" 赠送扣回 "+money(_rr.giftClaw)
     +(_rr.grantBal?" 活动奖励回收 "+money(_rr.grantBal):"")
     +"（"+money(baBefore)+" → "+money(mbd.balance)+"）"+baNote);
    closeModal();render();
    toast(mbd.name+" 已退本金 "+money(_rr.cash)
     +(_rr.giftClaw?"，赠送扣回 "+money(_rr.giftClaw):"")
     +"，余额 "+money(mbd.balance));break}
   if(baAfter<0){toast("余额不足，不能扣这么多");break}
   mbd.balance=baAfter;
   if((mbd.giftBalance||0)>mbd.balance)mbd.giftBalance=mbd.balance;
   memberLedger(mbd,"储值调整",baRound(baAfter-baBefore),0,baNote
    +(baGiftClaw>0?" · 退本金 "+money(-bamt)+" 赠送扣回 "+money(baGiftClaw):"")
    +" · "+money(baBefore)+" → "+money(baAfter));
   log("储值调整",mbd.name+" "+mbd.phone+" "+(bamt>0?"+":"")+bamt
    +"（"+money(baBefore)+" → "+money(baAfter)+"）"+baNote);
   closeModal();render();
   toast(mbd.name+" 储值已调整为 "+money(mbd.balance));break}
 case "member-points":{ensureMemberCfg();ensureMarketingCfg();var mm3=memberById(id);if(!mm3)break;
   if(mm3.blacklist||mm3.cardStatus==="注销"||mm3.cardStatus==="冻结"){toast("该会员状态异常，不能兑换");break}
   var exPromo=memberPromoFor(mm3,"积分兑换日");
   var ex=exPromo&&exPromo.amt>0?exPromo.amt:S.memberRules.pointsExchange;
   var exAmt=exPromo&&exPromo.gift>0?exPromo.gift:S.memberRules.pointsExchangeAmt;
   var mr=S.memberRules;
   var types=[];
   if(mr.ptsExBalance!==false)types.push(["balance","兑余额（"+ex+"分="+money(exAmt)+"）"]);
   if(mr.ptsExCoupon!==false)types.push(["coupon","兑优惠券"]);
   if(mr.ptsExDish!==false)types.push(["dish","兑菜品（发兑换券）"]);
   if(mr.ptsExGift!==false)types.push(["gift","兑礼品（可积分+现金）"]);
   if(!types.length){toast("积分兑换都关了，先在积分规则里开启");break}
   var cats={};(S.dishes||[]).filter(function(d){return d.on!==false}).forEach(function(d){
    (cats[d.cat||"其他"]=cats[d.cat||"其他"]||[]).push(d)});
   showModal("<h2>积分兑换 · "+esc(mm3.name)+"</h2>"
    +"<p>当前积分 <b>"+mm3.points+"</b> · 余额 "+money(mm3.balance||0)
    +(mr.ptsExMin?" · 门槛 "+mr.ptsExMin+" 分":"")
    +(mr.ptsExDailyTimes?" · 每日限 "+mr.ptsExDailyTimes+" 次":"")
    +(mr.ptsExDailyPoints?" · 每日限 "+mr.ptsExDailyPoints+" 分":"")+"</p>"
    +'<label class="f"><span>兑换方式</span><select id="px-type" onchange="pxSync()">'
    +types.map(function(t){return '<option value="'+t[0]+'">'+t[1]+"</option>"}).join("")
    +"</select></label>"
    +'<label class="f"><span>数量</span><input id="px-qty" type="number" min="1" value="1"></label>'
    +'<label class="f" id="px-row-coupon"><span>优惠券</span><select id="px-coupon">'
    +((S.coupons||[]).filter(function(c){return c.on}).map(function(c){
      return '<option value="'+c.id+'">'+esc(c.name)+"（库存 "+(c.stock||0)+"）</option>"}).join("")
     ||'<option value="">暂无启用优惠券</option>')
    +"</select></label>"
    +'<label class="f" id="px-row-dish"><span>菜品（按分类）</span><select id="px-dish">'
    +Object.keys(cats).map(function(cat){
      return '<optgroup label="'+esc(cat)+'">'+cats[cat].map(function(d){
       return '<option value="'+d.id+'">'+esc(d.name)+" "+money(d.price)
        +" · "+Math.ceil((d.price||0)*(mr.ptsDishPerYuan||10))+"分</option>"}).join("")+"</optgroup>"}).join("")
    +"</select></label>"
    +'<label class="f" id="px-row-gift"><span>礼品</span><select id="px-gift">'
    +(S.pointsGifts||[]).filter(function(g){return g.on}).map(function(g){
      return '<option value="'+g.id+'">'+esc(g.name)+" · "+g.points+"分"
       +(g.cash?" + "+money(g.cash):"")+"（库存 "+(g.stock||0)
       +(g.perLimit?" · 每人限"+g.perLimit:"")+"）</option>"}).join("")
    +"</select></label>"
    +'<label class="f" id="px-row-pay"><span>加现金收款方式</span><select id="px-pay">'
    +"<option>微信</option><option>支付宝</option><option>现金</option><option>刷卡</option></select>"
    +'<label style="display:flex;gap:8px;align-items:center;margin-top:8px">'
    +'<input type="checkbox" id="px-cash-confirm" style="width:20px;height:20px">'
    +'已收现金补差（礼品加现金时必勾）</label></label>'
    +'<label class="f"><span>备注</span><input id="px-note" placeholder=""></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-points-do" data-id="'+id+'">确认兑换</button></div>');
   pxSync();
   break}
