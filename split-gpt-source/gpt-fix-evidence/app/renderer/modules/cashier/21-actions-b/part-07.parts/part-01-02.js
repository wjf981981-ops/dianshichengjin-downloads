function __fsc130(L){
ensureMemberCfg();
L.mm=(memberById(L.id));
if(!L.mm){toast("先办会员，办完才能储值");joinMemberModal();return null}
L.rp2=(rechargePromo(L.mm));
rcMode="fixed";
rcMemberId=L.id;
window._rcToken=uid("rct");
window._rcTokenUsed="";
showModal("<h2>储值充值</h2>"
    +'<input id="rc-member-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="rc-member-list">'+rcPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(L.mm.name)+'</span><span>储值余额</span><b>'+money(L.mm.balance-(L.mm.giftBalance||0))+"</b>"
    +"<span>赠送余额 "+money(L.mm.giftBalance||0)+" · 积分 "+L.mm.points
    +" · "+esc(L.mm.level)+" · 卡号 "+esc(L.mm.cardNo)+"</span></div>"
    +(L.rp2?'<p class="muted">进行中活动「'+esc(L.rp2.name)+"」：充 "+L.rp2.amt+" 送 "+L.rp2.gift
      +"，赠送金额和积分已自动算好，可改。</p>"
      :'<p class="muted">暂无进行中的充值活动，赠送金额和赠送积分可手动填。</p>')
    +'<div class="ba-seg"><button class="on" data-act="rc-mode" data-v="fixed">固定储值</button>'
    +'<button data-act="rc-mode" data-v="custom">自定义储值</button></div>'
    +'<div class="rc-tiers" id="rc-tiers">'+(function(){
     var _rcAmts=Array.from(new Set((S.rechargePacks||[])
      .filter(function(pk){return packOk(pk,L.mm)}).map(function(pk){return pk.amt})))
      .sort(function(a,b){return a-b});
     window._rcFirstAmt=_rcAmts.length?_rcAmts[0]:500;
     if(!_rcAmts.length)return '<p class="muted">暂无可用储值套餐，用自定义储值</p>';
     return _rcAmts.map(function(v){
      var g=rcGiftFor(v,L.mm),pt=rcPointsFor(L.mm,v);
      return '<button class="rc-tier" data-act="rc-tier" data-v="'+v+'"><b>充 '+v+"</b>"
       +"<span>赠送金额 "+g+" · 赠送积分 "+pt+" 分<br>到账 "+(v+g)+"</span></button>"}).join("")})()+"</div>"
    +'<label class="f" id="rc-custom-f" style="display:none"><span>自定义储值金额（元）</span>'
    +'<input id="rc-amt" type="number" min="0" step="0.01" placeholder="填实收储值金额，如 500" value="'+(window._rcFirstAmt||500)+'"></label>'
    +'<div class="cols"><label class="f"><span>赠送金额（元）</span>'
    +'<input id="rc-gift" type="number" min="0" step="0.01" placeholder="赠送金额，可改" value="'+rcGiftFor(window._rcFirstAmt||500,L.mm)+'"></label>'
    +'<label class="f"><span>赠送积分</span>'
    +'<input id="rc-points" type="number" min="0" step="1" placeholder="赠送积分，可改" value="'+rcPointsFor(L.mm,window._rcFirstAmt||500)+'"></label>'
    +'<label class="f"><span>收款方式（微信/支付宝扫码）</span><select id="rc-method">'
    +payMethodOptionsHtml()+'</select></label></div>'
    +'<label class="f"><span>助力/推荐人手机号（没有可不填）</span><input id="rc-inviter" placeholder="填推荐人手机号"></label>'
     +commissionFieldHtml("rc-commission",L.mm.commissionPerson)
    +'<div class="ba-preview" id="rc-preview"></div>'
    +'<p class="muted" id="rc-pay-note"></p>'
    +'<label class="f"><span>微信/支付宝扫码：扫客人付款码（不扫则出示收款码给客人扫）</span>'
    +'<input id="rc-auth" inputmode="numeric" '
    +'placeholder="扫客人微信/支付宝付款码" aria-label="储值付款码"></label>'
    +'<div id="rc-pay-qr" style="text-align:center;margin-top:8px"></div>'
    +'<p id="rc-pay-status" style="font-weight:800"></p>'
    +'<div class="foot"><button class="btn" data-act="member-balance-adjust" data-id="'+L.id+'">调整储值金额</button>'
    +'<button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-recharge-do" data-id="'+L.id+'">确认储值</button></div>',true,"mem-pick-modal");
L.rmq=($("#rc-member-q"));
if(L.rmq)L.rmq.addEventListener("input",function(){
    $("#rc-member-list").innerHTML=rcPickHtml(L.rmq.value)});
$("#rc-amt").addEventListener("input",function(){rcMode="custom";rcAuto();rcRefresh()});
["#rc-gift","#rc-points"].forEach(function(sel){
    $(sel).addEventListener("input",rcRefresh)});
L.rcNote=(function(){var el=$("#rc-pay-note");if(!el)return;
    var m=$("#rc-method").value;
    el.innerHTML=isOnlinePayMethod(m)
     ?(payReady()?"微信/支付宝扫码：确认储值后扫客人付款码或出示收款码，<b>到账才入余额</b>。"
       :"微信/支付宝扫码：确认后按<b>线下已收款</b>入账。")
     :""});
$("#rc-method").addEventListener("change",L.rcNote);
L.rcNote();
rcRefresh();
return null
}
function __fsh129(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc130];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc132(L){
L.rcStatus=(function(msg){var el=$("#rc-pay-status");
     if(el)el.textContent=msg});
}
function __fsc133(L){
payCollect(L.ramt,L.rcMethod,"会员储值 "+L.mm2.name,
     ($("#rc-auth").value||"").trim(),
     function(d,code){var box=$("#rc-pay-qr");if(!box)return;
      box.innerHTML=(d.codeUrl||d.qrCode)
       ?'<div data-qr="'+esc(d.codeUrl||d.qrCode)+'" data-size="200" '
        +'style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
        +'<p class="muted">客人扫码付款，到账自动入余额</p>'
       :'<img src="'+esc(d.qrImageUrl)+'" alt="储值收款二维码" style="width:200px;border-radius:12px">';
      renderQrs()},
     L.rcStatus,
     {outTradeNo:L.rcPending.outTradeNo,
      pending:{memberId:L.mm2.id,kind:"recharge"}})
    .then(function(info){L.applyRecharge(info)})
    .catch(function(e){L.mm2._recharging=false;
     if(e&&e.code==="pay_timeout"){
      L.rcPending.status="待查单";flushSave();
      L.rcStatus("储值待查单：单号 "+L.rcPending.outTradeNo
       +"，先查原单不要重复收款");
      toast("储值待查单，不要重复收款，系统会自动按原单号补单")}
     else if(e&&e.code==="pay_failed"){
      L.rcPending.status="支付失败";flushSave();
      if(window._rcToken)window._rcTokenUsed="";
      L.rcStatus("储值收款失败："+(e.message||e));
      toast("储值没收款成功，余额没变："+(e.message||e))}
     else{
      L.rcPending.status="待查单";flushSave();
      L.rcStatus("储值结果不确定，已冻结原单号待查单");
      toast("储值结果不确定，不要重复收款，系统会自动补单")}});
}
function __fsc137(L){
L.applyRecharge(null);
}
function __fsc141(L){
ensureMemberCfg();
L.mm2=(memberById(L.id));
if(!L.mm2){toast("先办会员，办完才能储值");return null}
if(window._rcToken&&window._rcTokenUsed===window._rcToken){
    toast("这笔储值已提交，不要重复点");return null}
if(L.mm2._recharging){toast("储值处理中，不要重复点");return null}
L._pendExist=(rechargePendingList().filter(function(p){
    return p.memberId===L.mm2.id
     &&["待支付","待查单","已支付未入账"].indexOf(p.status)>=0})[0]);
if(L._pendExist){toast("该会员有储值单待查单（"+L._pendExist.outTradeNo
     +"），先补单查清，不要新单号重复收款");
    rechargeRecoverPending();return null}
L.ramt=(parseFloat($("#rc-amt").value)||0);
if(L.ramt<=0){toast("填储值金额");return null}
}
function __fsc142(L){
L.gift=(Math.min(Math.max(0,parseFloat($("#rc-gift").value)||0),
     Math.max(0,rcGiftFor(L.ramt,L.mm2)||0)));L.rpts=(Math.min(Math.max(0,parseInt($("#rc-points").value,10)||0),
     Math.max(0,rcPointsFor(L.mm2,L.ramt)||0)));L.rp3=(rechargePromo(L.mm2));L.rcMethod=($("#rc-method").value);L.rcModeSnap=(rcMode);L.rcCommission=((($("#rc-commission")||{}).value||"").trim()||L.mm2.commissionPerson||loginPersonName()||"经理");L.rcInviterPhone=((($("#rc-inviter")||{}).value||"").trim()
      ||L.mm2.invitedByPhone||"");
}
function __fsc143(L){
if(window._rcToken)window._rcTokenUsed=window._rcToken;
L.mm2._recharging=true;
L.online=(isOnlinePayMethod(L.rcMethod)&&payReady());
L.rcPending=({id:uid("rcp"),memberId:L.mm2.id,memberName:L.mm2.name,
    outTradeNo:L.online?("DSCJ"+Date.now().toString(36).toUpperCase()
     +Math.random().toString(36).slice(2,8).toUpperCase()):"",
    ramt:L.ramt,gift:L.gift,rpts:L.rpts,method:L.rcMethod,modeSnap:L.rcModeSnap,
    commission:L.rcCommission,inviterPhone:L.rcInviterPhone,
    promoId:L.rp3?L.rp3.id:"",status:L.online?"待支付":"已支付未入账",
    createdAt:Date.now()});
rechargePendingList().unshift(L.rcPending);
flushSave();
L.applyRecharge=(function(info){
    L.mm2._recharging=false;
    if(info&&info.amountMismatch){
     L.rcPending.status="金额异常待核对";flushSave();
     toast("渠道到账金额与储值金额不一致，已冻结待核对，不要重复收款");return}
    var tradeNo=info?(info.tradeNo||""):"";
    if(L.rcPending.status!=="已入账"){
     L.rcPending.status="已支付未入账";L.rcPending.tradeNo=tradeNo;flushSave();
     rechargeApplyPending(L.rcPending,tradeNo)}
    printMemberTicket(L.mm2,"会员储值单",L.ramt,L.gift,L.rpts,L.rcMethod,L.rcCommission);
    log("会员储值",L.mm2.name+" 提成人 "+L.rcCommission+" +"+L.ramt+(L.gift?" 赠"+L.gift:"")+(L.rpts?" 积分+"+L.rpts:""));
    window._rcInlineMemberId=null;
    closeModal();render();flushSave();
    toast("储值成功 "+money(L.ramt)+(L.gift?"，赠送 "+money(L.gift):"")
     +(L.rpts?"，积分 +"+L.rpts:"")+"，余额 "+money(L.mm2.balance))});
}
function __fsc144(L){
if(L.online){var __fshs135=[__fsc132,__fsc133],__fso134=null;for(var __fsi136=0;__fsi136<__fshs135.length;__fsi136++){__fso134=__fshs135[__fsi136](L);if(__fso134)break}if(__fso134){if(__fso134.__r)return __fso134;}}else{var __fshs139=[__fsc137],__fso138=null;for(var __fsi140=0;__fsi140<__fshs139.length;__fsi140++){__fso138=__fshs139[__fsi140](L);if(__fso138)break}if(__fso138){if(__fso138.__r)return __fso138;}}
return null
}
function __fsh131(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc141,__fsc142,__fsc143,__fsc144];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc146(L){
ensureMemberCfg();
if(!S.members.length){toast("先办会员，办完才能储值");joinMemberModal();return null}
L.rpb=(document.createElement("button"));
L.rpb.setAttribute("data-act","member-recharge");
L.rpb.setAttribute("data-id",S.members[0].id);
L.rpb.style.display="none";
document.body.appendChild(L.rpb);
L.rpb.click();
L.rpb.remove();
return null
}
function __fsh145(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc146];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc148(L){
ensureMemberCfg();
if(!S.members.length){toast("先在会员页开卡");return null}
L.bpb=(document.createElement("button"));
L.bpb.setAttribute("data-act","member-balance-adjust");
L.bpb.setAttribute("data-id",S.members[0].id);
L.bpb.style.display="none";
document.body.appendChild(L.bpb);
L.bpb.click();
L.bpb.remove();
return null
}
function __fsh147(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc148];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc150(L){
ensureMemberCfg();
L.mba=(memberById(L.id));
if(!L.mba)return null
baMode="delta";
baMemberId=L.id;
showModal("<h2>储值调整</h2>"
    +'<input id="ba-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="ba-pick-list">'+baPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(L.mba.name)+' · 当前储值余额</span><b>'+money(L.mba.balance)+"</b>"
    +"<span>"+esc(L.mba.level)+" · "+esc(maskPhone(L.mba.phone))+" · 卡号 "+esc(L.mba.cardNo||"")+"</span></div>"
    +'<div class="ba-seg"><button class="on" data-act="ba-mode" data-v="delta">按增减调整</button>'
    +'<button data-act="ba-mode" data-v="target">直接改成</button></div>'
    +'<label class="f" id="ba-delta-f"><span>增减金额（元，正数增加、负数扣减/退款）</span>'
    +'<input id="ba-amt" type="number" step="0.01" placeholder="如 100 或 -50"></label>'
    +'<label class="f" id="ba-target-f" style="display:none"><span>调整后余额（元）</span>'
    +'<input id="ba-target" type="number" step="0.01" min="0" value="'+L.mba.balance+'"></label>'
    +'<div class="ba-quick">'+[50,100,500,-50,-100].map(function(v){
      return '<button class="btn" data-act="ba-quick" data-v="'+v+'">'
       +(v>0?"+":"")+v+"</button>"}).join("")
    +'<button class="btn" data-act="ba-zero">清零</button></div>'
    +'<label class="f"><span>调整原因（必填，记入流水）</span>'
    +'<input id="ba-note" placeholder="如 录入错误更正 / 储值退款"></label>'
    +'<label class="f"><span>储值退款选原充值流水（退款必填，按原笔规则核销）</span>'
    +'<select id="ba-refund-ledger">'+baRefundOptionsHtml(L.mba)+'</select></label>'
    +'<div class="ba-quick">'+["录入错误更正","储值退款","赠送补偿","活动补发"].map(function(r){
      return '<button class="btn" data-act="ba-reason" data-v="'+r+'">'+r+"</button>"}).join("")+"</div>"
    +'<div class="ba-preview" id="ba-preview">调整后余额 '+money(L.mba.balance)+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-balance-adjust-do" data-id="'+L.id+'">确认调整</button></div>',true,"mem-pick-modal");
L.baq=($("#ba-q"));
if(L.baq)L.baq.addEventListener("input",function(){
    $("#ba-pick-list").innerHTML=baPickHtml(L.baq.value)});
["#ba-amt","#ba-target"].forEach(function(sel){
    var inp=$(sel);if(inp)inp.addEventListener("input",baRefresh)});
L._barl=($("#ba-refund-ledger"));
if(L._barl)L._barl.addEventListener("change",baRefresh);
return null
}
function __fsh149(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc150];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc152(L){
ensureMemberCfg();
L.mbd=(memberById(L.id));
if(!L.mbd)return null
L.bamt=(baDelta(L.mbd));
if(L.bamt===null||!L.bamt){toast("填调整金额");return null}
L.baNote=($("#ba-note").value.trim());
if(!L.baNote){toast("填调整原因");return null}
L.baBefore=(L.mbd.balance);L.baAfter=(baRound(L.baBefore+L.bamt));L.baGiftClaw=(0);
if(L.bamt<0&&L.baNote.indexOf("退款")>=0){
    if(baMode==="target"){toast("储值退款用按增减调整，填退本金负数并选原充值流水");return null}
    L.__up._rl=(($("#ba-refund-ledger")||{}).value||"");
    if(!L.__up._rl){toast("储值退款先选原充值流水，按原笔规则核销");return null}
    L.__up._rr=(rechargeRefundByLedger(L.mbd,L.__up._rl,-L.bamt,L.baNote));
    if(!L.__up._rr.ok){toast(L.__up._rr.error);return null}
    log("储值退款",L.mbd.name+" "+L.mbd.phone+" 退本金 "+money(L.__up._rr.cash)
     +" 赠送扣回 "+money(L.__up._rr.giftClaw)
     +(L.__up._rr.grantBal?" 活动奖励回收 "+money(L.__up._rr.grantBal):"")
     +"（"+money(L.baBefore)+" → "+money(L.mbd.balance)+"）"+L.baNote);
    closeModal();render();
    toast(L.mbd.name+" 已退本金 "+money(L.__up._rr.cash)
     +(L.__up._rr.giftClaw?"，赠送扣回 "+money(L.__up._rr.giftClaw):"")
     +"，余额 "+money(L.mbd.balance));return null}
if(L.baAfter<0){toast("余额不足，不能扣这么多");return null}
L.mbd.balance=L.baAfter;
}
function __fsc153(L){
if((L.mbd.giftBalance||0)>L.mbd.balance)L.mbd.giftBalance=L.mbd.balance;
memberLedger(L.mbd,"储值调整",baRound(L.baAfter-L.baBefore),0,L.baNote
    +(L.baGiftClaw>0?" · 退本金 "+money(-L.bamt)+" 赠送扣回 "+money(L.baGiftClaw):"")
    +" · "+money(L.baBefore)+" → "+money(L.baAfter));
log("储值调整",L.mbd.name+" "+L.mbd.phone+" "+(L.bamt>0?"+":"")+L.bamt
    +"（"+money(L.baBefore)+" → "+money(L.baAfter)+"）"+L.baNote);
closeModal();
render();
toast(L.mbd.name+" 储值已调整为 "+money(L.mbd.balance));
return null
}
function __fsh151(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc152,__fsc153];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc155(L){
ensureMemberCfg();
ensureMarketingCfg();
L.mm3=(memberById(L.id));
if(!L.mm3)return null
if(L.mm3.blacklist||L.mm3.cardStatus==="注销"||L.mm3.cardStatus==="冻结"){toast("该会员状态异常，不能兑换");return null}
L.exPromo=(memberPromoFor(L.mm3,"积分兑换日"));
L.ex=(L.exPromo&&L.exPromo.amt>0?L.exPromo.amt:S.memberRules.pointsExchange);
L.exAmt=(L.exPromo&&L.exPromo.gift>0?L.exPromo.gift:S.memberRules.pointsExchangeAmt);
L.mr=(S.memberRules);
L.types=([]);
if(L.mr.ptsExBalance!==false)L.types.push(["balance","兑余额（"+L.ex+"分="+money(L.exAmt)+"）"]);
if(L.mr.ptsExCoupon!==false)L.types.push(["coupon","兑优惠券"]);
if(L.mr.ptsExDish!==false)L.types.push(["dish","兑菜品（发兑换券）"]);
if(L.mr.ptsExGift!==false)L.types.push(["gift","兑礼品（可积分+现金）"]);
if(!L.types.length){toast("积分兑换都关了，先在积分规则里开启");return null}
L.cats=({});
}
function __fsc156(L){
(S.dishes||[]).filter(function(d){return d.on!==false}).forEach(function(d){
    (L.cats[d.cat||"其他"]=L.cats[d.cat||"其他"]||[]).push(d)});
showModal("<h2>积分兑换 · "+esc(L.mm3.name)+"</h2>"
    +"<p>当前积分 <b>"+L.mm3.points+"</b> · 余额 "+money(L.mm3.balance||0)
    +(L.mr.ptsExMin?" · 门槛 "+L.mr.ptsExMin+" 分":"")
    +(L.mr.ptsExDailyTimes?" · 每日限 "+L.mr.ptsExDailyTimes+" 次":"")
    +(L.mr.ptsExDailyPoints?" · 每日限 "+L.mr.ptsExDailyPoints+" 分":"")+"</p>"
    +'<label class="f"><span>兑换方式</span><select id="px-type" onchange="pxSync()">'
    +L.types.map(function(t){return '<option value="'+t[0]+'">'+t[1]+"</option>"}).join("")
    +"</select></label>"
    +'<label class="f"><span>数量</span><input id="px-qty" type="number" min="1" value="1"></label>'
    +'<label class="f" id="px-row-coupon"><span>优惠券</span><select id="px-coupon">'
    +((S.coupons||[]).filter(function(c){return c.on}).map(function(c){
      return '<option value="'+c.id+'">'+esc(c.name)+"（库存 "+(c.stock||0)+"）</option>"}).join("")
     ||'<option value="">暂无启用优惠券</option>')
    +"</select></label>"
    +'<label class="f" id="px-row-dish"><span>菜品（按分类）</span><select id="px-dish">'
    +Object.keys(L.cats).map(function(cat){
      return '<optgroup label="'+esc(cat)+'">'+L.cats[cat].map(function(d){
       return '<option value="'+d.id+'">'+esc(d.name)+" "+money(d.price)
        +" · "+Math.ceil((d.price||0)*(L.mr.ptsDishPerYuan||10))+"分</option>"}).join("")+"</optgroup>"}).join("")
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
    +'<button class="btn pri big" data-act="member-points-do" data-id="'+L.id+'">确认兑换</button></div>');
pxSync();
return null
}
function __fsh154(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc155,__fsc156];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc158(L){
if(!(L.ex>0)||!(L.exAmt>=0)){toast("积分兑换规则没设对，先在会员规则里设置");return null}
L.cost=L.ex*L.qty;
L.label=L.qty+" 份余额 "+money(L.exAmt*L.qty)
}
function __fsc162(L){
L.tpl=(S.coupons||[]).filter(function(c){return c.id===$("#px-coupon").value})[0];
if(!L.tpl){toast("选优惠券");return null}
L.cost=(L.tpl.pointsCost>0?L.tpl.pointsCost:L.ex)*L.qty;
L.label=L.qty+" 张「"+L.tpl.name+"」"
}
function __fsc166(L){
L.dish=(S.dishes||[]).filter(function(d){return d.id===$("#px-dish").value})[0];
if(!L.dish){toast("选菜品");return null}
L.cost=Math.ceil((L.dish.price||0)*(L.mr.ptsDishPerYuan||10))*L.qty;
L.label=L.qty+" 份「"+L.dish.name+"」兑换券"
}
function __fsc170(L){
if(L.pxType==="gift"){
    L.gift=(S.pointsGifts||[]).filter(function(g){return g.id===$("#px-gift").value})[0];
    if(!L.gift){toast("选礼品");return null}
    if((L.gift.stock||0)<L.qty){toast("礼品库存不足（剩 "+(L.gift.stock||0)+"）");return null}
    L.__up.had=((L.mm3.pointsGiftCounts||{})[L.gift.id]||0);
    if(L.gift.perLimit>0&&L.__up.had+L.qty>L.gift.perLimit){
     toast("每人限兑 "+L.gift.perLimit+"，已兑 "+L.__up.had);return null}
    L.cost=(L.gift.points||0)*L.qty;L.cashDue=Math.round((L.gift.cash||0)*L.qty*100)/100;
    L.label=L.qty+" 份礼品「"+L.gift.name+"」"+(L.cashDue?" + 现金 "+money(L.cashDue):"")}
}
function __fsc174(L){
if(L.pxType==="dish"){var __fshs168=[__fsc166],__fso167=null;for(var __fsi169=0;__fsi169<__fshs168.length;__fsi169++){__fso167=__fshs168[__fsi169](L);if(__fso167)break}if(__fso167){if(__fso167.__r)return __fso167;}}else{var __fshs172=[__fsc170],__fso171=null;for(var __fsi173=0;__fsi173<__fshs172.length;__fsi173++){__fso171=__fshs172[__fsi173](L);if(__fso171)break}if(__fso171){if(__fso171.__r)return __fso171;}}
}
function __fsc178(L){
if(L.pxType==="coupon"){var __fshs164=[__fsc162],__fso163=null;for(var __fsi165=0;__fsi165<__fshs164.length;__fsi165++){__fso163=__fshs164[__fsi165](L);if(__fso163)break}if(__fso163){if(__fso163.__r)return __fso163;}}else{var __fshs176=[__fsc174],__fso175=null;for(var __fsi177=0;__fsi177<__fshs176.length;__fsi177++){__fso175=__fshs176[__fsi177](L);if(__fso175)break}if(__fso175){if(__fso175.__r)return __fso175;}}
}
function __fsc182(L){
L.mm3.balance=r2((L.mm3.balance||0)+L.exAmt*L.qty);
memberLedger(L.mm3,"积分兑换",L.exAmt*L.qty,-L.cost,
     (L.exPromo?"「"+L.exPromo.name+"」":"")+L.cost+"积分兑换"+money(L.exAmt*L.qty)+"余额"
     +(L.note?" · "+L.note:""));
if(L.exPromo)L.exPromo.used=(L.exPromo.used||0)+L.qty
}
function __fsc186(L){
if(L.pxType==="coupon"){
    memberLedger(L.mm3,"积分兑券",0,-L.cost,L.label+(L.note?" · "+L.note:""))}
   else if(L.pxType==="dish"){
    for(L.di=(0);L.di<L.qty;L.di++)issueCouponTo(L.mm3,{name:L.dish.name+"兑换券",
     type:"兑换券",amount:L.dish.price||0,threshold:0,dishId:L.dish.id,
     dishName:L.dish.name,days:30},"积分兑菜");
    memberLedger(L.mm3,"积分兑菜",0,-L.cost,L.label+(L.note?" · "+L.note:""))}
   else if(L.pxType==="gift"){
    L.gift.stock-=L.qty;
    if(!L.mm3.pointsGiftCounts)L.mm3.pointsGiftCounts={};
    L.mm3.pointsGiftCounts[L.gift.id]=((L.mm3.pointsGiftCounts[L.gift.id]||0)+L.qty);
    memberLedger(L.mm3,"积分兑礼",0,-L.cost,L.label
     +(L.cashDue?" · "+($("#px-pay")||{}).value+"收款":"")+(L.note?" · "+L.note:""));
    log("积分兑礼",L.mm3.name+" "+L.label+(L.cashDue?" "+($("#px-pay")||{}).value:""))}
}
