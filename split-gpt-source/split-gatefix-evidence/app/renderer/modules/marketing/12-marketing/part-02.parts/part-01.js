/* split-deep2: modules/marketing/12-marketing.js 第801-1555行 (part 2/2), 须按 loader 顺序加载, 函数体逐字未改 */
function pickSelect(id,label,opts,cur,wide){
 return '<label class="f'+(wide?" wide":"")+'"><span>'+label+'</span><select id="'+id+'">'
  +opts.map(function(o){var v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;
    return '<option value="'+esc(v)+'"'+(String(cur==null?"":cur)===String(v)?" selected":"")
     +">"+esc(t)+"</option>"}).join("")
  +"</select></label>"}
function weekdayOpts(){return [["0","周日"],["1","周一"],["2","周二"],["3","周三"],["4","周四"],["5","周五"],["6","周六"]]}
function storePickOpts(){return (S.storeAccounts||[]).map(function(x){
 return [x.id,(x.storeName||x.name||x.id)+(x.id===S.currentStoreId?"（本门店）":"")]})}
function tagPickOpts(){
 var seen={},out=[["","不限标签"]];
 ["高价值","常客","学生","企业","沉睡","新客","生日月"].forEach(function(t){seen[t]=1;out.push([t,t])});
 (S.members||[]).forEach(function(m){(m.tags||[]).forEach(function(t){
  if(t&&!seen[t]){seen[t]=1;out.push([t,t])}})});
 return out}
document.addEventListener("change",function(e){
 var t=e.target;
 if(!t||!t.classList||!t.classList.contains("pick-check"))return;
 var hid=document.getElementById(t.getAttribute("data-target"));if(!hid)return;
 var vals=[];
 document.querySelectorAll('.pick-check[data-target="'+t.getAttribute("data-target")+'"]')
  .forEach(function(c){if(c.checked)vals.push(c.value)});
 hid.value=vals.join(",");
 if(hid.id==="tb-skip-custom"&&typeof tbPreviewRefresh==="function")tbPreviewRefresh()});
function promoFormHtml(ep){
 function num(id,label,val,step){
  return '<label class="f"><span>'+label+'</span><input id="'+id
   +'" type="number" min="0" step="'+(step||"0.01")+'" value="'+(val||0)+'"></label>'}
 function txt(id,label,val,ph,wide){
  return '<label class="f'+(wide?" wide":"")+'"><span>'+label+'</span><input id="'
   +id+'" placeholder="'+(ph||"")+'" value="'+esc(val||"")+'"></label>'}
 function sel(id,label,opts,val){
  return '<label class="f"><span>'+label+'</span><select id="'+id+'">'
   +opts.map(function(t){return '<option'+(val===t?" selected":"")+">"
     +esc(t)+"</option>"}).join("")+"</select></label>"}
 function sw(id,label,on){
  return '<label class="switch"><input type="checkbox" id="'+id+'"'
   +(on?" checked":"")+"> "+label+"</label>"}
 var typeOpts=PROMO_TYPES.slice();
 if(ep.type&&typeOpts.indexOf(ep.type)<0)typeOpts.unshift(ep.type);
 var h='<div class="mp-form">'
  +txt("pm-name","活动名",ep.name,"",true)
  +'<label class="f"><span>活动类型（'+PROMO_DEFS.length+'种）</span><select id="pm-type">'+'<option value="">先选活动类型</option>'
  +PROMO_CATS.map(function(cat){
    return '<optgroup label="'+cat+'">'
     +PROMO_DEFS.filter(function(d){return d[1]===cat}).map(function(d){
       return '<option'+(ep.type===d[0]?" selected":"")+">"+d[0]+"</option>"}).join("")
     +"</optgroup>"}).join("")
  +(ep.type&&!PROMO_DEFS.some(function(d){return d[0]===ep.type})
    ?'<option selected>'+esc(ep.type)+"</option>":"")
  +"</select></label>"
  +sel("pm-scope","适用菜品范围",["全场"].concat(S.cats)
    .concat(["酒水除外","包间","外卖"]),ep.scope||"全场")
  +pickChecks("pm-dishes","指定菜品（不选=按范围）",(S.dishes||[]).map(function(d){return d.name}),ep.dishNames,true)
  +"</div>"
  +'<h4 style="margin:18px 0 0">规则</h4><div class="mp-form" style="margin-top:8px">'
  +num("pm-th","满额门槛（元）",ep.threshold)
  +num("pm-amt","减免/赠送/券面金额（元）",ep.amount)
  +num("pm-disc","折扣（折，0=不用）",ep.discount,"0.1")
  +num("pm-cap","最高减免上限（元，0=不限）",ep.cap)
  +num("pm-need","达成数量（份/次/人/天/点/积分）",ep.needQty,"1")
  +pickChecks("pm-gift","赠品/奖品",(S.dishes||[]).map(function(d){return d.name}).concat(["优惠券","积分","饮料","小菜"]),ep.giftName,true)
  +num("pm-giftqty","发券张数",ep.giftQty||1,"1")
  +num("pm-coupon-th","赠券使用门槛（元）",ep.couponThreshold)
  +num("pm-points","赠积分",ep.points,"1")
  +num("pm-price","售价（秒杀/预售/卡/券包/换购价）",ep.salePrice)
  +num("pm-uses","卡可用次数",ep.cardUses,"1")
  +num("pm-valid","券/卡有效期（天）",ep.validDays||30,"1")
  +txt("pm-code","口令（口令领券用）",ep.code,"如 好吃")
  +"</div>"
  +'<h4 style="margin:18px 0 0">时间 · 人群 · 门店渠道</h4><div class="mp-form" style="margin-top:8px">'
  +'<label class="f"><span>开始日期</span><input id="pm-start" type="date" value="'
  +esc(ep.start||daysFromNow(0))+'"></label>'
  +'<label class="f"><span>结束日期</span><input id="pm-end" type="date" value="'
  +esc(ep.end||daysFromNow(90))+'"></label>'
  +'<label class="f"><span>每日开始时间</span><input id="pm-tf" type="time" value="'
  +esc(ep.timeFrom||"")+'"></label>'
  +'<label class="f"><span>每日结束时间</span><input id="pm-tt" type="time" value="'
  +esc(ep.timeTo||"")+'"></label>'
  +pickChecks("pm-wd","适用星期（不选=每天）",weekdayOpts(),ep.weekdays,true)
  +sel("pm-audience","适用人群",PROMO_AUDIENCES,ep.audience||"全部顾客")
  +sel("pm-level","指定等级",[""].concat(memberLevelsSorted().map(function(l){return l.name})),ep.level||"")
  +pickSelect("pm-tag","指定标签",tagPickOpts(),ep.tag||"")
  +sel("pm-rfm","RFM人群",["","重要价值","重要保持","重要发展","一般会员","沉睡会员","流失预警","新客"],ep.rfm||"")
  +pickChecks("pm-store","适用门店（不选=全部门店）",storePickOpts(),(Array.isArray(ep.storeIds)&&ep.storeIds.length?ep.storeIds.join(","):(ep.storeScope&&ep.storeScope!=="全部门店"&&ep.storeScope!=="全部"&&ep.storeScope!=="本门店"?ep.storeScope:(ep.storeScope==="本门店"?(S.currentStoreId||""):""))),true)
  +pickChecks("pm-channel","投放渠道",MKT_CHANNELS.concat(["美团团购","大众点评","快手团购","饿了么外卖"].filter(function(c){return MKT_CHANNELS.indexOf(c)<0})),ep.channel||"堂食,扫码点餐,微信小程序",true)
  +"</div>"
  +'<h4 style="margin:18px 0 0">限量 · 预算 · 叠加</h4><div class="mp-form" style="margin-top:8px">'
  +num("pm-budget","活动预算（元，0=不限）",ep.budget)
  +num("pm-limit","每人限参与次数（0=不限）",ep.perLimit,"1")
  +num("pm-stock","总限量（份/张，0=不限）",ep.stockLimit,"1")
  +num("pm-daily","每日限量（0=不限）",ep.dailyLimit,"1")
  +"</div>"
  +'<div class="cols" style="margin-top:10px"><div>'
  +sw("pm-stack-promo","可与其它活动叠加",ep.stackPromo)
  +sw("pm-stack-coupon","可与优惠券叠加",ep.stackCoupon)
  +sw("pm-stack-member","可与会员价/等级折扣叠加",ep.stackMember!==false)
  +'</div><div>'
  +sw("pm-stack-asset","与资产活动同享（券/积分/储值），关=互斥",ep.stackAsset!==false)
  +sw("pm-stack-dish","与菜品活动同享，关=互斥",ep.stackDish!==false)
  +sw("pm-auto","结账自动生效（不用收银员选）",ep.autoApply)
  +sw("pm-chan-strict","仅限所选渠道生效",ep.channelStrict)
  +"</div></div>"
  +'<label class="f wide" style="margin-top:10px"><span>活动说明</span>'
  +'<input id="pm-desc" value="'+esc(ep.desc||"")+'"></label>'
  +sw("pm-on","启用这个活动（关掉保存后结账不算）",
    ep.on==null?!promoEditId:ep.on);
 return h}
function mktMemberOptions(includeAll){
 return (includeAll?'<option value="__all">全部适用会员</option>':"")
  +S.members.filter(function(m){return !m.blacklist&&m.cardStatus!=="注销"})
   .map(function(m){return '<option value="'+m.id+'">'+esc(m.name)+" · "
    +esc(maskPhone(m.phone))+" · "+esc(m.level)+" · 余额"+money(m.balance)
    +" · 积分"+(m.points||0)+"</option>"}).join("")}
function mktPromoAction(p){
 ensureMemberCfg();ensureMarketingCfg();
 if(!p.on){toast("活动已关闭，先启用");return}
 var mode=promoMode(p);
 if(mode==="recharge"){
  if(!S.members.length){toast("先在会员页开卡");return}
  var mpb=document.createElement("button");
  mpb.setAttribute("data-act","member-recharge");
  mpb.setAttribute("data-id",S.members[0].id);
  mpb.style.display="none";document.body.appendChild(mpb);
  mpb.click();mpb.remove();return}
 var includeAll=(mode==="claim"||mode==="coupon");
 showModal("<h2>"+esc(p.name)+"</h2>"
  +'<p class="muted">'+esc(promoRuleText(p))+"</p>"
  +'<label class="f"><span>会员</span><select id="pa-member">'
  +mktMemberOptions(includeAll)+"</select></label>"
  +(p.type==="口令领券"
    ?'<label class="f"><span>口令</span><input id="pa-code" placeholder="输入口令"></label>':"")
  +((mode==="card"||mode==="sell")
    ?'<div class="cols"><label class="f"><span>收款金额（元）</span>'
     +'<input id="pa-price" type="number" min="0" step="0.01" value="'
     +(p.salePrice||0)+'"></label>'
     +'<label class="f"><span>收款方式</span><select id="pa-pay">'
     +"<option>微信</option><option>支付宝</option><option>现金</option><option>刷卡</option>"
     +"</select></label></div>":"")
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="promo-action-do" data-id="'+p.id+'">确认</button></div>')}
function mktPromoActionDo(p){
 ensureMemberCfg();ensureMarketingCfg();
 if(!promoActiveNow(p)){toast("活动不在生效时间/限量已满");return}
 var mode=promoMode(p),sel=($("#pa-member")||{}).value;
 var targets=sel==="__all"
  ?S.members.filter(function(m){return promoAudienceOk(p,m)
     &&!m.blacklist&&m.cardStatus!=="注销"})
  :[memberById(sel)].filter(Boolean);
 if(!targets.length){toast("先选会员");return}
 var m=targets[0];
 function stockCheck(n){
  if(p.stockLimit&&(p.used||0)+(p.claimed||0)+n>p.stockLimit){
   toast("活动限量只剩 "+promoStockLeft(p)+" 份");return false}
  if(p.dailyLimit&&promoDailyLeft(p)<n){
   toast("今日限量只剩 "+promoDailyLeft(p)+" 份");return false}
  return true}
 function touchUsed(n){
  p.used=(p.used||0)+(n||1);
  if(p.todayDate!==localToday()){p.todayDate=localToday();p.todayUsed=0}
  p.todayUsed=(p.todayUsed||0)+(n||1)}
 if(mode==="claim"||mode==="coupon"){
  if(!stockCheck(targets.length*(p.giftQty||1)))return;
  var done=0;
  targets.forEach(function(mm){
   if(p.perLimit&&(mm.coupons||[]).filter(function(c){
     return c.promoId===p.id}).length>=p.perLimit*(p.giftQty||1))return;
   mktIssueCoupon(p,mm,p.type,p.type==="未来券包");
   if(p.points>0){mm.points+=p.points;
    memberLedger(mm,"活动积分",0,p.points,"「"+p.name+"」赠积分")}
   done++});
  if(!done){toast("这些会员已达每人限领次数");return}
  touchUsed(done);log("活动发券",p.name+" "+done+"人");
  closeModal();render();revealId("mktList");
  toast("已给 "+done+" 位会员发券："+p.name);return}
 if(mode==="game"){
  if(p.type==="口令领券"){
   if((($("#pa-code")||{}).value||"").trim()!==(p.code||"")){
    toast("口令不对");return}
   if(!stockCheck(p.giftQty||1))return;
   mktIssueCoupon(p,m,"口令领券");touchUsed(1);
   closeModal();render();toast("口令正确，券已到 "+m.name+" 账户");return}
  if(["抽奖","摇奖","下单抽抽乐"].indexOf(p.type)>=0){
   if(p.type==="下单抽抽乐"){
    if(!(m.lotteryChances>0)){toast(m.name+" 没有抽抽乐机会，结账后自动得");return}
    m.lotteryChances--}
   var prizes=(p.giftName||"满100减20券,谢谢参与")
    .split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
   var prize=prizes[Math.floor(Math.random()*prizes.length)];
   touchUsed(1);
   if(/谢谢参与|未中奖/.test(prize)){
    memberLedger(m,"抽奖",0,0,"「"+p.name+"」"+prize);
    closeModal();render();toast(m.name+" 抽到："+prize);return}
   var ptsM=prize.match(/(\d+)\s*积分/);
   if(ptsM){m.points+=parseInt(ptsM[1],10);
    memberLedger(m,"抽奖",0,parseInt(ptsM[1],10),"「"+p.name+"」中奖 "+prize)}
   else{var amtM=prize.match(/减\s*(\d+(?:\.\d+)?)/);
    var thM=prize.match(/满\s*(\d+(?:\.\d+)?)/);
    var c=issueCouponTo(m,{name:prize,amount:amtM?parseFloat(amtM[1]):(p.amount||10),
     threshold:thM?parseFloat(thM[1]):(p.couponThreshold||0)},p.type);
    c.promoId=p.id;if(p.validDays)c.expireAt=daysFromNow(p.validDays);
    p.claimed=(p.claimed||0)+1}
   log("活动抽奖",m.name+" 「"+p.name+"」"+prize);
   closeModal();render();toast(m.name+" 抽到："+prize+"，已到账");return}
  /* 助力/邀请/砍价/签到/储值助力 */
  m.promoProgress=m.promoProgress||{};
  m.promoProgress[p.id]=(m.promoProgress[p.id]||0)+1;
  var prog=m.promoProgress[p.id],need=p.needQty||1;
  touchUsed(1);
  if(prog<need){
   memberLedger(m,"活动进度",0,0,"「"+p.name+"」进度 "+prog+"/"+need);
   closeModal();render();
   toast(p.name+" 进度 "+prog+"/"+need+"，还差 "+(need-prog));return}
  m.promoProgress[p.id]=0;
  if(p.type==="储值助力返现"){
   m.balance+=p.amount||0;m.giftBalance=(m.giftBalance||0)+(p.amount||0);
   memberLedger(m,"储值返现",p.amount||0,0,"「"+p.name+"」助力返现");
   closeModal();render();toast("助力达成，返现 "+money(p.amount)+" 已到 "+m.name+" 余额");return}
  if(!stockCheck(p.giftQty||1))return;
  mktIssueCoupon(p,m,p.type);
  if(p.type==="邀请裂变"||p.type==="老带新")p.claimed=(p.claimed||0)+1;
  closeModal();render();
  toast(p.name+" 已达成，券已到 "+m.name+" 账户"
   +((p.type==="邀请裂变"||p.type==="老带新")?"（新客到店再发一份）":""));return}
 if(mode==="points"){
  if(p.type==="积分商城"){
   var cost=p.needQty||500;
   if((m.points||0)<cost){toast(m.name+" 积分不足 "+cost+"（当前 "+(m.points||0)+"）");return}
   m.points-=cost;
   memberLedger(m,"积分兑换",0,-cost,"积分商城兑换「"+p.name+"」");
   mktIssueCoupon(p,m,"积分商城");touchUsed(1);
   closeModal();render();toast("已用 "+cost+" 积分兑换，券已到 "+m.name+" 账户");return}
  m.stamps=m.stamps||{};m.stamps[p.id]=(m.stamps[p.id]||0)+1;touchUsed(1);
  if(m.stamps[p.id]>=(p.needQty||8)){m.stamps[p.id]=0;
   mktIssueCoupon(p,m,"集满兑换");
   closeModal();render();toast("集满了，兑换券已到 "+m.name+" 账户");return}
  memberLedger(m,"集点",0,0,"「"+p.name+"」集点 "+m.stamps[p.id]+"/"+(p.needQty||8));
  closeModal();render();
  toast(m.name+" 集点 "+m.stamps[p.id]+"/"+(p.needQty||8));return}
 if(mode==="card"||mode==="sell"){
  var price=parseFloat(($("#pa-price")||{}).value)||0;
  var pay=($("#pa-pay")||{}).value||"微信";
  if(!stockCheck(1))return;
  m.cards=m.cards||[];
  if(p.type==="礼品卡"){
   var code="LPK"+String(Math.floor(10000000+Math.random()*90000000));
   m.cards.push({id:uid("card"),kind:"礼品卡",name:p.name,code:code,
    amount:p.amount||0,usesLeft:1,expireAt:daysFromNow(p.validDays||365),
    status:"正常",price:price,pay:pay,boughtAt:today()});
   m.balance+=p.amount||0;
   memberLedger(m,"礼品卡",p.amount||0,0,p.name+" 卡号"+code+" · "+pay+"收款"+money(price));
  }else if(p.type==="券包"){
   mktIssueCoupon(p,m,"券包");
   memberLedger(m,"券包",0,0,p.name+" · "+pay+"收款"+money(price));
  }else if(p.type==="售卖团购券"||p.type==="预售"){
   var c2=mktIssueCoupon(p,m,p.type);
   memberLedger(m,p.type,0,0,p.name+" · "+pay+"收款"+money(price));
  }else{
   m.cards.push({id:uid("card"),kind:p.type,name:p.name,
    amount:p.amount||0,discount:p.discount||0,
    threshold:p.couponThreshold||0,usesLeft:p.cardUses||1,
    expireAt:daysFromNow(p.validDays||30),status:"正常",
    price:price,pay:pay,boughtAt:today()});
   memberLedger(m,"权益卡",0,0,p.name+" · "+pay+"收款"+money(price));
  }
  p.sold=(p.sold||0)+1;p.revenue=(p.revenue||0)+price;touchUsed(1);
  log("活动售卖",p.name+" → "+m.name+" "+money(price)+" "+pay);
  closeModal();render();revealId("mktList");
  toast("已售卖："+p.name+" → "+m.name+"，结账选会员可用");return}
 toast("这个活动结账时自动生效")}
function vMarketing(){
 ensureMarketingCfg();
 if(mktFilterStatus===null)mktFilterStatus="已启用";
 var onPromos=S.promos.filter(promoActiveNow);
 var couponStock=S.coupons.reduce(function(n,c){return n+(c.stock||0)},0);
 var todayGroup=S.groupBuyLog.filter(function(g){return g.date===localToday()}).length;
 var usedTotal=S.promos.reduce(function(n,p){return n+(p.used||0)},0);
 var h='<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+onPromos.length+' 个</div><div class="l">进行中活动</div></div>'
  +'<div><div class="v">'+S.promos.length+' 个</div><div class="l">全部活动</div></div>'
  +'<div><div class="v">'+S.coupons.length+' 种 · '+couponStock+' 张</div><div class="l">优惠券库存</div></div>'
  +'<div><div class="v">'+todayGroup+' 单</div><div class="l">今日团购核销</div></div>'
  +'<div><div class="v">'+usedTotal+' 次</div><div class="l">活动累计参与</div></div>'
  +"</div>"
  +"</div>";
