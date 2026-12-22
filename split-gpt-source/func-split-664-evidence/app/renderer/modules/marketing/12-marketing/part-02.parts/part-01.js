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
function __fsc502(L){
L.shown=(S.promos.filter(function(p){
     if(mktFilterCat!=="全部"&&promoCat(p)!==mktFilterCat)return false;
     if(mktFilterStatus==="已启用"&&!p.on)return false;
     if(mktFilterStatus==="已关闭"&&p.on)return false;
     if(mktFilterStatus==="进行中"&&!promoActiveNow(p))return false;
     return true}));
if(!L.shown.length)return {__r:1,v:('<p class="muted">这个分类下暂无活动，点下面活动模板一键创建。</p>')}
}
function __fsc503(L){
return {__r:1,v:(L.shown.map(function(p){var active=promoActiveNow(p),pst=promoState(p);
    var budgetPct=p.budget?Math.min(100,Math.round((p.used*(p.amount||10))/p.budget*100)):0;
    return '<div class="promo-card"'+(p.on?"":' style="opacity:.62"')+'><div class="row" style="align-items:flex-start">'
     +'<div class="grow"><b style="font-size:17px">'+esc(p.name)+'</b>'
     +'<div class="mp-meta"><span class="badge">'+esc(promoCat(p))+'</span>'
     +'<span class="badge">'+esc(p.type)+'</span>'
     +'<span class="badge '+pst.cls+'">'+pst.label+"</span></div>"
     +'<div class="muted" style="font-size:13px;margin-top:2px">'+esc(pst.reason)+"</div></div>"
     +mktSwitchHtml(p.on,"promo-toggle",p.id)+"</div>"
     +'<p class="muted" style="margin:0">'+esc(promoRuleShort(p))+"</p>"
     +'<div class="info-grid" style="margin:12px 0 4px">'
     +'<div><div class="l">参与次数</div><div class="v">'+(p.used||0)+'</div></div>'
     +'<div><div class="l">领取/发放</div><div class="v">'+(p.claimed||0)+'</div></div>'
     +'<div><div class="l">售卖</div><div class="v">'+(p.sold||0)+'</div></div>'
     +'<div><div class="l">累计让利</div><div class="v">'+money(p.discountTotal||0)+'</div></div>'
     +'<div><div class="l">带动营收</div><div class="v">'+money(p.revenue||0)+'</div></div>'
     +'<div><div class="l">剩余限量</div><div class="v">'+(promoStockLeft(p)===null?"不限":promoStockLeft(p))+'</div></div>'
     +'<div><div class="l">活动预算</div><div class="v">'+(p.budget?money(p.budget):"不限")+"</div></div></div>"
     +(p.budget?'<div class="occ-track"><div class="occ-fill" style="width:'+budgetPct+'%"></div></div>'
       +'<div class="muted" style="margin-top:5px">预算已用约 '+budgetPct+"%</div>":"")
     +'<div class="row" style="margin-top:12px">'

     +promoActionBtn(p)
     +'<button class="btn" data-act="promo-edit" data-id="'+p.id+'">编辑</button>'
     +'<button class="btn" data-act="promo-copy" data-id="'+p.id+'">复制活动</button>'
     +'<button class="btn" data-act="promo-copy-text" data-id="'+p.id+'">复制内容</button>'
     +'<button class="btn" data-act="promo-poster" data-id="'+p.id+'">海报文案</button>'
     +'<button class="mini red" data-act="promo-del" data-id="'+p.id+'">删除</button>'
     +"</div></div>"}).join(""))}
}
function __fsd501(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc502,__fsc503];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp500(L){return (function (){return __fsd501(L,this,arguments)})}
function __fsp499(L){return (__fsp500(L)())}
function __fsp498(L){return ((('<div class="card" id="mktList" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">活动列表</h3>'
  +'<span class="badge b-free">已启用 '+S.promos.filter(function(p){return p.on}).length+' 个 · 进行中 '+L.onPromos.length+' 个</span>'
  +'<span class="badge b-gray">已关闭 '+S.promos.filter(function(p){return !p.on}).length+' 个</span>'
  +'<span class="muted">共 '+S.promos.length+' 个</span>'
  +'<span class="grow"></span>'+bulkBtn("promo")+'<button class="btn pri big" data-act="promo-focus">＋ 新建活动</button></div>'
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap">'
  +["全部"].concat(PROMO_CATS).map(function(cat){
    return '<button class="chip'+(mktFilterCat===cat?" on":"")
     +'" data-act="promo-filter-cat" data-id="'+cat+'">'
     +(cat==="全部"?"全部分类":cat)
     +(cat==="全部"?"":" "+S.promos.filter(function(p){return promoCat(p)===cat}).length)
     +"</button>"}).join("")
  +'<span style="width:14px"></span>'
  +["全部","已启用","已关闭","进行中"].map(function(st){
    return '<button class="chip'+(mktFilterStatus===st?" on":"")
     +'" data-act="promo-filter-status" data-id="'+st+'">'
     +(st==="全部"?"全部状态":st)+"</button>"}).join("")
  +"</div>"
  +'<div class="promo-grid" style="margin-top:16px">') + __fsp499(L)))}
function __fsp497(L){return ((__fsp498(L) + ("</div></div>")))}
function __fsp593(L){return ('<div class="card" id="mktCoupon" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">优惠券</h3>'
  +'<span class="badge b-free">已启用 '+S.coupons.filter(function(c){return c.on}).length+' 种</span>'
  +'<span class="badge b-gray">已关闭 '+S.coupons.filter(function(c){return !c.on}).length+' 种</span>'
  +'<span class="badge">库存 '+L.couponStock+' 张</span>'
  +'<span class="grow"></span>'+bulkBtn("coupon")+'<button class="btn pri big" data-act="coupon-focus">＋ 新建优惠券</button></div>'
  +''
  +S.coupons.map(function(c){var rate=c.issued?Math.round(c.used/c.issued*100):0;
    return '<div class="mp-row"'+(c.on?"":' style="opacity:.62"')+'><div class="mp-main"><b>'+esc(c.name)+"</b>"
     +'<div class="mp-meta"><span class="badge">'+esc(c.type)+"</span>"
     +'<span class="badge">'+(c.threshold?"满"+c.threshold+"减"+c.amount:"无门槛减"+c.amount)+"</span>"
     +'<span class="badge">有效期'+c.days+"天</span>"
     +'<span class="badge">库存 '+c.stock+" 张</span>"
     +'<span class="badge">已发 '+c.issued+" · 已用 "+c.used+" · 核销率 "+rate+"%</span>"
     +'<span class="badge '+(c.on?"b-free":"b-gray")+'">'+(c.on?"已启用":"已关闭")+"</span>"
     +(c.dishName?'<span class="badge">'+esc(c.dishName)+"</span>":"")
     +(c.cat?'<span class="badge">'+esc(c.cat)+"</span>":"")
     +(c.channels?'<span class="badge">'+esc(c.channels)+"</span>":"")
     +(c.level&&c.level!=="全部会员"?'<span class="badge">仅'+esc(c.level)+"</span>":"")
     +(c.price?'<span class="badge">售价'+money(c.price)+"</span>":"")
     +(c.grabStart?'<span class="badge">'+esc(c.grabStart)+"开抢</span>":"")
     +(c.desc?'<span class="badge">'+esc(c.desc)+"</span>":"")+"</div>"
     +(c.on?"":'<div class="muted" style="font-size:13px">已关闭：不能发券，已发出的结账也不能用</div>')
     +"</div>"
     +mktSwitchHtml(c.on,"coupon-toggle",c.id)
     +'<button class="btn" data-act="coupon-issue" data-id="'+c.id+'"'+(c.on?"":" disabled")+'>发给全部会员</button>'
     +'<button class="btn" data-act="coupon-issue-level" data-id="'+c.id+'"'+(c.on?"":" disabled")+'>按等级发</button>'
     +'<button class="btn" data-act="coupon-issue-target" data-id="'+c.id+'"'+(c.on?"":" disabled")+'>指定会员发</button>'
     +'<button class="btn" data-act="coupon-qr" data-id="'+c.id+'">扫码领券</button>'
     +'<button class="btn" data-act="coupon-edit" data-id="'+c.id+'">编辑</button>'
     +'<button class="btn" data-act="coupon-restock" data-id="'+c.id+'">补库存+100</button>'
     +'<button class="btn" data-act="coupon-copy" data-id="'+c.id+'">复制优惠券</button>'
     +'<button class="btn" data-act="coupon-copy-text" data-id="'+c.id+'">复制内容</button>'
     +'<button class="mini red" data-act="coupon-del" data-id="'+c.id+'">删除</button></div>'}).join("")
  +'<div class="mp-form" style="margin-top:16px">'
  +(function(){window._cd=couponDraft||{};return ""})()
  +'<label class="f wide"><span>券名</span><input id="cp-name" placeholder="如 满100减15" value="'+esc((couponDraft||{}).name||"")+'"></label>'
  +'<label class="f"><span>券类型</span><select id="cp-type">'
  +["满减券","菜品券","代金券","礼品券","折扣券","兑换券","新客券","生日券","外卖券","团购券","现金券"].map(function(t){
    return "<option"+((couponDraft||{}).type===t?" selected":"")+">"+t+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>可用会员等级</span><select id="cp-level">'
  +["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}))
    .map(function(t){return "<option"+(((couponDraft||{}).level||"全部会员")===t
     ?" selected":"")+">"+esc(t)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>使用门槛</span><input id="cp-th" type="number" placeholder="如 100" value="'+((couponDraft||{}).threshold!=null?(couponDraft||{}).threshold:"")+'"></label>'
  +'<label class="f"><span>抵扣金额（元）</span><input id="cp-amt" type="number" placeholder="如 15" value="'+((couponDraft||{}).amount!=null?(couponDraft||{}).amount:"")+'"></label>'
  +'<label class="f"><span>发行库存（张）</span><input id="cp-stock" type="number" placeholder="如 200" value="')}
function __fsp594(L){return ((couponDraft||{}).stock!=null?(couponDraft||{}).stock:"")}
function __fsp592(L){return ((__fsp593(L) + __fsp594(L)))}
function __fsp591(L){return ((__fsp592(L) + ('"></label>')))}
function __fsp590(L){return ((__fsp591(L) + ('<label class="f"><span>有效期（天）</span><input id="cp-days" type="number" placeholder="如 30" value="')))}
function __fsp595(L){return ((couponDraft||{}).days!=null?(couponDraft||{}).days:"")}
function __fsp589(L){return ((__fsp590(L) + __fsp595(L)))}
function __fsp588(L){return ((__fsp589(L) + ('"></label>')))}
function __fsp587(L){return ((__fsp588(L) + ('<label class="f"><span>每人限领（张）</span><input id="cp-limit" type="number" placeholder="如 1" value="')))}
function __fsp596(L){return ((couponDraft||{}).perLimit!=null?(couponDraft||{}).perLimit:"")}
function __fsp586(L){return ((__fsp587(L) + __fsp596(L)))}
function __fsp585(L){return ((__fsp586(L) + ('"></label>')))}
function __fsp584(L){return ((__fsp585(L) + ('<label class="f"><span>折扣率（折，折扣券填）</span><input id="cp-rate" type="number" step="0.1" value="')))}
function __fsp597(L){return ((couponDraft||{}).discountRate||0)}
function __fsp583(L){return ((__fsp584(L) + __fsp597(L)))}
function __fsp582(L){return ((__fsp583(L) + ('"></label>')))}
function __fsp581(L){return ((__fsp582(L) + ('<label class="f"><span>最高抵扣（元，0不限）</span><input id="cp-maxoff" type="number" value="')))}
function __fsp598(L){return ((couponDraft||{}).maxOff||0)}
function __fsp580(L){return ((__fsp581(L) + __fsp598(L)))}
function __fsp579(L){return ((__fsp580(L) + ('"></label>')))}
function __fsp578(L){return ((__fsp579(L) + ('<label class="f"><span>适用菜品（菜品券选）</span><select id="cp-dish"><option value="">不限菜品</option>')))}
function __fsp599(L){return (S.dishes.map(function(d){return '<option value="'+d.id+'"'
    +((couponDraft||{}).dishId===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join(""))}
function __fsp577(L){return ((__fsp578(L) + __fsp599(L)))}
function __fsp576(L){return ((__fsp577(L) + ("</select></label>")))}
function __fsp575(L){return ((__fsp576(L) + ('<label class="f"><span>适用分类</span><select id="cp-cat"><option value="">全部分类</option>')))}
function __fsp600(L){return (Array.from(new Set(S.dishes.map(function(d){return d.cat}).filter(Boolean)))
    .map(function(x){return "<option"+((couponDraft||{}).cat===x?" selected":"")
     +">"+esc(x)+"</option>"}).join(""))}
function __fsp574(L){return ((__fsp575(L) + __fsp600(L)))}
function __fsp573(L){return ((__fsp574(L) + ("</select></label>")))}
function __fsp601(L){return (multiPickHtml("cp-chan-pick","适用渠道",["堂食","外卖","自提"],
    ((couponDraft||{}).channels?(couponDraft||{}).channels.split(",")
     :["堂食","外卖","自提"]),'<span style="display:none">'
    +["堂食","外卖","自提"].map(function(x){
      return '<input type="checkbox" class="cp-chan" value="'+x+'"'
       +(!(couponDraft||{}).channels
         ||(couponDraft||{}).channels.split(",").indexOf(x)>=0?" checked":"")
       +'>'}).join("")
    +"</span>"))}
function __fsp572(L){return ((__fsp573(L) + __fsp601(L)))}
function __fsp571(L){return ((__fsp572(L) + ('<label class="f"><span>可用时段起</span><input id="cp-tfrom" type="time" value="')))}
function __fsp602(L){return (esc((couponDraft||{}).timeFrom||""))}
function __fsp570(L){return ((__fsp571(L) + __fsp602(L)))}
function __fsp569(L){return ((__fsp570(L) + ('"></label>')))}
function __fsp568(L){return ((__fsp569(L) + ('<label class="f"><span>可用时段止</span><input id="cp-tto" type="time" value="')))}
function __fsp603(L){return (esc((couponDraft||{}).timeTo||""))}
function __fsp567(L){return ((__fsp568(L) + __fsp603(L)))}
function __fsp566(L){return ((__fsp567(L) + ('"></label>')))}
function __fsp604(L){return (multiPickHtml("cp-wd-pick","可用星期",
    [["1","周一"],["2","周二"],["3","周三"],["4","周四"],["5","周五"],["6","周六"],["0","周日"]],
    ((couponDraft||{}).weekdays?(couponDraft||{}).weekdays.split(",")
     :["1","2","3","4","5","6","0"]),'<span style="display:none">'
    +[["1"],["2"],["3"],["4"],["5"],["6"],["0"]].map(function(x){
      return '<input type="checkbox" class="cp-wd" value="'+x[0]+'"'
       +(!(couponDraft||{}).weekdays
         ||(couponDraft||{}).weekdays.split(",").indexOf(x[0])>=0?" checked":"")
       +'>'}).join("")
    +"</span>",true))}
function __fsp565(L){return ((__fsp566(L) + __fsp604(L)))}
function __fsp564(L){return ((__fsp565(L) + ('<label class="f"><span>每单限用（张）</span><input id="cp-perorder" type="number" value="')))}
function __fsp605(L){return ((couponDraft||{}).perOrderLimit||0)}
function __fsp563(L){return ((__fsp564(L) + __fsp605(L)))}
function __fsp562(L){return ((__fsp563(L) + ('"></label>')))}
function __fsp561(L){return ((__fsp562(L) + ('<label class="f"><span>领取后几天生效</span><input id="cp-delay" type="number" value="')))}
function __fsp606(L){return ((couponDraft||{}).delayDays||0)}
function __fsp560(L){return ((__fsp561(L) + __fsp606(L)))}
function __fsp559(L){return ((__fsp560(L) + ('"></label>')))}
function __fsp558(L){return ((__fsp559(L) + ('<label class="f"><span>过期前提醒（天）</span><input id="cp-remind" type="number" value="')))}
function __fsp607(L){return ((couponDraft||{}).expireRemindDays||0)}
function __fsp557(L){return ((__fsp558(L) + __fsp607(L)))}
function __fsp556(L){return ((__fsp557(L) + ('"></label>')))}
function __fsp555(L){return ((__fsp556(L) + ('<label class="f"><span>同手机号限领（张）</span><input id="cp-phonelimit" type="number" value="')))}
function __fsp608(L){return ((couponDraft||{}).phoneLimit||0)}
function __fsp554(L){return ((__fsp555(L) + __fsp608(L)))}
function __fsp553(L){return ((__fsp554(L) + ('"></label>')))}
function __fsp552(L){return ((__fsp553(L) + ('<label class="f"><span>售价（元，付费买券填）</span><input id="cp-price" type="number" value="')))}
function __fsp609(L){return ((couponDraft||{}).price||0)}
function __fsp551(L){return ((__fsp552(L) + __fsp609(L)))}
function __fsp550(L){return ((__fsp551(L) + ('"></label>')))}
function __fsp549(L){return ((__fsp550(L) + ('<label class="f"><span>限时抢券开抢时间</span><input id="cp-grab" type="datetime-local" value="')))}
function __fsp610(L){return (esc((couponDraft||{}).grabStart||""))}
function __fsp548(L){return ((__fsp549(L) + __fsp610(L)))}
function __fsp547(L){return ((__fsp548(L) + ('"></label>')))}
function __fsp546(L){return ((__fsp547(L) + ('<label class="f"><span>抢券每日限量（0不限）</span><input id="cp-grablimit" type="number" value="')))}
function __fsp611(L){return ((couponDraft||{}).grabDailyLimit||0)}
function __fsp545(L){return ((__fsp546(L) + __fsp611(L)))}
function __fsp544(L){return ((__fsp545(L) + ('"></label>')))}
function __fsp543(L){return ((__fsp544(L) + ('<label class="f wide"><span>使用说明</span><input id="cp-desc" placeholder="" value="')))}
function __fsp612(L){return (esc((couponDraft||{}).desc||""))}
function __fsp542(L){return ((__fsp543(L) + __fsp612(L)))}
function __fsp541(L){return ((__fsp542(L) + ('"></label>')))}
function __fsp540(L){return ((__fsp541(L) + ("</div>")))}
function __fsp539(L){return ((__fsp540(L) + ('<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">')))}
function __fsp538(L){return ((__fsp539(L) + ('<label class="switch"><input type="checkbox" id="cp-stack"')))}
function __fsp613(L){return ((couponDraft||{}).stackable===false?"":" checked")}
function __fsp537(L){return ((__fsp538(L) + __fsp613(L)))}
function __fsp536(L){return ((__fsp537(L) + ('> 可与其他优惠叠加</label>')))}
function __fsp535(L){return ((__fsp536(L) + ('<label class="switch"><input type="checkbox" id="cp-refund"')))}
function __fsp614(L){return ((couponDraft||{}).refundReturn===false?"":" checked")}
function __fsp534(L){return ((__fsp535(L) + __fsp614(L)))}
function __fsp533(L){return ((__fsp534(L) + ('> 退款退券</label>')))}
function __fsp532(L){return ((__fsp533(L) + ('<label class="switch"><input type="checkbox" id="cp-transfer"')))}
function __fsp615(L){return ((couponDraft||{}).transferable?" checked":"")}
function __fsp531(L){return ((__fsp532(L) + __fsp615(L)))}
function __fsp530(L){return ((__fsp531(L) + ('> 可转赠</label>')))}
function __fsp529(L){return ((__fsp530(L) + ('<label class="switch"><input type="checkbox" id="cp-on"')))}
function __fsp616(L){return ((couponDraft||{}).on?" checked":"")}
function __fsp528(L){return ((__fsp529(L) + __fsp616(L)))}
function __fsp527(L){return ((__fsp528(L) + ('> 新建后立即启用</label></div>')))}
function __fsp526(L){return ((__fsp527(L) + ('<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="coupon-add">')))}
function __fsp525(L){return ((__fsp526(L) + (couponDraft?(couponDraft._editId?"保存修改":"保存复制的优惠券"):"新建优惠券")))}
function __fsp524(L){return ((__fsp525(L) + ('</button>')))}
function __fsp523(L){return ((__fsp524(L) + (couponDraft?'<button class="btn big" data-act="coupon-copy-cancel">'
    +(couponDraft._editId?"取消编辑":"取消复制")+'</button>':"")))}
function __fsp522(L){return ((__fsp523(L) + ('</div>')))}
function __fsp521(L){return ((__fsp522(L) + ('<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--line)">')))}
function __fsp520(L){return ((__fsp521(L) + ('<h3 style="margin:0 0 6px;font-size:18px">会员优惠券导入</h3>')))}
function __fsp519(L){return ((__fsp520(L) + ('<p class="muted">按手机号或会员卡号把券发到会员账户（二选一填一项即可）；找不到会员的行跳过并列出，重复导入默认跳过（预览里可改照样发）。同手机号多个会员时发给先查到的那个；手机号和卡号都填时必须对应同一会员。</p>')))}
function __fsp518(L){return ((__fsp519(L) + ('<div class="row" style="flex-wrap:wrap;gap:8px"><b>选已有优惠券发名单</b>')))}
function __fsp517(L){return ((__fsp518(L) + ('<select id="cimp-tpl" aria-label="选已有优惠券">')))}
function __fsp617(L){return (S.coupons.length?S.coupons.map(function(c){
     return '<option value="'+c.id+'">'+esc(c.type)+" · "+esc(c.name)
      +"（库存 "+(c.stock||0)+(c.on?"":" · 已关闭")+"）</option>"}).join("")
    :'<option value="">暂无优惠券，先新建</option>')}
function __fsp516(L){return ((__fsp517(L) + __fsp617(L)))}
function __fsp515(L){return ((__fsp516(L) + ('</select>')))}
function __fsp514(L){return ((__fsp515(L) + ('<button class="btn" data-act="coupon-phones-template">下载名单模板 CSV</button>')))}
function __fsp513(L){return ((__fsp514(L) + ('<button class="btn teal" data-act="coupon-phones-template-xlsx">下载名单模板 Excel</button>')))}
function __fsp512(L){return ((__fsp513(L) + ('<label class="btn pri big">导入手机号/卡号名单（Excel/CSV）')))}
function __fsp511(L){return ((__fsp512(L) + ('<input type="file" id="coupon-phones-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>')))}
function __fsp510(L){return ((__fsp511(L) + ('<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px"><b>逐行填券信息导入</b>')))}
function __fsp509(L){return ((__fsp510(L) + ('<span class="muted">手机号或会员卡号二选一必填，并填优惠券名称；类型/面额/门槛/有效期至/张数选填，券名与已有券相同且不填面额时按已有券规则发。</span>')))}
function __fsp508(L){return ((__fsp509(L) + ('<button class="btn" data-act="coupon-import-template">下载模板 CSV</button>')))}
function __fsp507(L){return ((__fsp508(L) + ('<button class="btn teal" data-act="coupon-import-template-xlsx">下载模板 Excel</button>')))}
function __fsp506(L){return ((__fsp507(L) + ('<label class="btn pri big">导入会员优惠券（Excel/CSV）')))}
function __fsp505(L){return ((__fsp506(L) + ('<input type="file" id="member-coupon-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>')))}
function __fsp504(L){return ((__fsp505(L) + ('</div></div>')))}
function __fsp651(L){return ('<div class="card" id="mktCouponOps"><h3>券包 · 会员权益包</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>券包名</span><input id="pack-name" value="'+esc(L.mx.packName||"会员权益包")+'"></label>'
  +'<label class="f"><span>包内券1</span><select id="pack-c1">'+L.tplOpts(L.mx.packC1)+"</select></label>"
  +'<label class="f"><span>包内券2</span><select id="pack-c2"><option value="">无</option>'+L.tplOpts(L.mx.packC2)+"</select></label>"
  +'<label class="f"><span>包内券3</span><select id="pack-c3"><option value="">无</option>'+L.tplOpts(L.mx.packC3)+"</select></label>"
  +'<label class="f"><span>发给会员</span><select id="pack-member"><option value="all">全部会员</option>'+L.memOpts()+"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-pack-issue">整包发放</button></div>'
  +'<h3 style="margin-top:22px">积分兑券 · 集点兑券 · 付费买券 · 限时抢券</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>会员</span><select id="ex-member">'+L.memOpts()+"</select></label>"
  +'<label class="f"><span>兑换券</span><select id="ex-coupon">'+L.tplOpts(L.mx.exCoupon)+"</select></label>"
  +'<label class="f"><span>所需积分</span><input id="ex-points" type="number" value="'+(L.mx.exPoints||500)+'"></label>'
  +'<label class="f"><span>所需集点</span><input id="ex-stamps" type="number" value="'+(L.mx.exStamps||8)+'"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">'
  +'<button class="btn" data-act="coupon-points-exchange">积分兑券</button>'
  +'<button class="btn" data-act="coupon-stamp-exchange">集点兑券</button>'
  +'<button class="btn" data-act="coupon-buy">付费买券</button>'
  +'<button class="btn" data-act="coupon-grab">限时抢券</button></div>'
  +'<h3 style="margin-top:22px">团购活动</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>团购券</span><select id="gb-coupon">'+L.tplOpts(L.mx.gbCoupon)+"</select></label>"
  +'<label class="f"><span>售价（实收）</span><input id="gb-price" type="number" value="'+(L.mx.gbPrice||79)+'"></label>'
  +'<label class="f"><span>面额（抵扣）</span><input id="gb-face" type="number" value="'+(L.mx.gbFace||100)+'"></label>'
  +'<label class="f"><span>购买会员</span><select id="gb-member">'+L.memOpts()+"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="groupbuy-sell">售卖团购券</button>'
  +'<span class="badge">累计实收 '+money(L.mx.gbRevenue||0)+'</span>'
  +'<span class="badge">累计优惠 '+money(L.mx.gbOff||0)+'</span>'
  +'<span class="badge">已售 '+(L.mx.gbSold||0)+' 张</span></div>'
  +'<h3 style="margin-top:22px">膨胀大礼包</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>基础券</span><select id="inflate-coupon">'+L.tplOpts(L.mx.inflateCoupon)+"</select></label>"
  +'<label class="f"><span>每助力1人膨胀（元）</span><input id="inflate-step" type="number" value="'+(L.mx.inflateStep||5)+'"></label>'
  +'<label class="f"><span>最高膨胀到（元）</span><input id="inflate-max" type="number" value="'+(L.mx.inflateMax||50)+'"></label>'
  +'<label class="f"><span>领取会员</span><select id="inflate-member">'+L.memOpts()+"</select></label>"
  +'<label class="f"><span>已助力人数</span><input id="inflate-helpers" type="number" value="0"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-inflate">按助力发膨胀券</button></div>'
  +'<h3 style="margin-top:22px">群发礼品</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>礼品券</span><select id="gift-coupon">'+L.tplOpts(L.mx.giftCoupon)+"</select></label>"
  +'<label class="f"><span>群发人群</span><select id="gift-audience"><option value="all">全部会员</option>'
  +memberLevelsSorted().map(function(l){return '<option value="level:'+esc(l.name)+'">'+esc(l.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-gift-blast">群发礼品券</button></div>'
  +'<h3 style="margin-top:22px">限时领券 · 累计赠券 · 低价换购 · 自动加菜</h3>'
  +'<div class="mp-form">'
  +pickChecks("mx-claim-wd","限时领券星期",weekdayOpts(),L.mx.claimWd||"2",true)
  +'<label class="f"><span>限时领券每日限量</span><input id="mx-claim-limit" type="number" value="'+(L.mx.claimLimit||90)+'"></label>'
  +'<label class="f"><span>累计消费满（元）赠券</span><input id="mx-acc-th" type="number" value="')}
function __fsp652(L){return (L.mx.accTh||1000)}
function __fsp650(L){return ((__fsp651(L) + __fsp652(L)))}
function __fsp649(L){return ((__fsp650(L) + ('"></label>')))}
function __fsp648(L){return ((__fsp649(L) + ('<label class="f"><span>累计赠券</span><select id="mx-acc-coupon">')))}
function __fsp647(L){return ((__fsp648(L) + (L.tplOpts(L.mx.accCoupon))))}
function __fsp646(L){return ((__fsp647(L) + ("</select></label>")))}
function __fsp645(L){return ((__fsp646(L) + ('<label class="f"><span>低价换购菜品</span><select id="mx-swap-dish"><option value="">未设置</option>')))}
function __fsp644(L){return ((__fsp645(L) + (S.dishes.map(function(d){return '<option value="'+d.id+'"'+(L.mx.swapDish===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join(""))))}
function __fsp643(L){return ((__fsp644(L) + ("</select></label>")))}
function __fsp642(L){return ((__fsp643(L) + ('<label class="f"><span>换购价（元）</span><input id="mx-swap-price" type="number" value="')))}
function __fsp653(L){return (L.mx.swapPrice||9.9)}
function __fsp641(L){return ((__fsp642(L) + __fsp653(L)))}
function __fsp640(L){return ((__fsp641(L) + ('"></label>')))}
function __fsp639(L){return ((__fsp640(L) + ('<label class="f"><span>满额可换购（元）</span><input id="mx-swap-th" type="number" value="')))}
function __fsp654(L){return (L.mx.swapTh||100)}
function __fsp638(L){return ((__fsp639(L) + __fsp654(L)))}
function __fsp637(L){return ((__fsp638(L) + ('"></label>')))}
function __fsp636(L){return ((__fsp637(L) + ('<label class="f"><span>自动加菜</span><select id="mx-auto-dish"><option value="">未设置</option>')))}
function __fsp635(L){return ((__fsp636(L) + (S.dishes.map(function(d){return '<option value="'+d.id+'"'+(L.mx.autoDish===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join(""))))}
function __fsp634(L){return ((__fsp635(L) + ("</select></label>")))}
function __fsp633(L){return ((__fsp634(L) + ('<label class="f"><span>自动加菜方式</span><select id="mx-auto-mode">')))}
function __fsp632(L){return ((__fsp633(L) + (["按人数","按桌台"].map(function(x){return '<option'+(L.mx.autoMode===x?" selected":"")+">"+x+"</option>"}).join(""))))}
function __fsp631(L){return ((__fsp632(L) + ("</select></label>")))}
function __fsp630(L){return ((__fsp631(L) + ("</div>")))}
function __fsp629(L){return ((__fsp630(L) + ('<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">')))}
function __fsp628(L){return ((__fsp629(L) + ('<label class="switch"><input type="checkbox" id="mx-auto-reducible"')))}
function __fsp627(L){return ((__fsp628(L) + (L.mx.autoReducible?" checked":"")))}
function __fsp626(L){return ((__fsp627(L) + ('> 自动加菜可减</label>')))}
function __fsp625(L){return ((__fsp626(L) + ('<label class="switch"><input type="checkbox" id="mx-best-coupon"')))}
function __fsp624(L){return ((__fsp625(L) + (L.mx.bestCoupon!==false?" checked":"")))}
function __fsp623(L){return ((__fsp624(L) + ('> 支付自动最优核销优惠券</label></div>')))}
function __fsp622(L){return ((__fsp623(L) + ('<div class="row" style="margin-top:12px"><button class="btn pri" data-act="mkt-extra-save">保存</button></div>')))}
function __fsp621(L){return ((__fsp622(L) + ('<h3 style="margin-top:22px">平台商家券核销</h3>')))}
function __fsp620(L){return ((__fsp621(L) + ('<div class="row" style="gap:8px;flex-wrap:wrap">')))}
function __fsp619(L){return ((__fsp620(L) + (["美团","大众点评","抖音","快手","微信","支付宝","小红书","视频号"].map(function(x){
    return '<span class="badge b-gray">'+x+'商家券 · 未授权</span>'}).join(""))))}
function __fsp618(L){return ((__fsp619(L) + ("</div></div>")))}
function __fsp657(L){return ('<div class="card" id="mktReport" style="scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0">活动效果复盘</h3><span class="grow"></span>'
  +'<button class="btn" data-act="mkt-export">导出活动报表 Excel</button></div>'
  +'<div class="kpi" style="margin-top:14px">'
  +'<div class="card"><div class="l">活动参与总次数</div><div class="v">'+L.usedTotal+'</div></div>'
  +'<div class="card"><div class="l">活动带动营收</div><div class="v">'+money(S.promos.reduce(function(n,p){return n+(p.revenue||0)},0))+'</div></div>'
  +'<div class="card"><div class="l">优惠券发放 / 核销</div><div class="v">'+L.issuedAll+" / "+L.usedAll+'</div>'
  +'<div class="s">核销率 '+(L.issuedAll?Math.round(L.usedAll/L.issuedAll*100):0)+'%</div></div>'
  +'<div class="card"><div class="l">团购累计核销</div><div class="v">'+S.groupBuyLog.length+' 单</div>'
  +'<div class="s">抵扣合计 '+money(S.groupBuyLog.reduce(function(n,g){return n+g.amount},0))+"</div></div></div>"
  +S.promos.slice().sort(function(a,b){return (b.used||0)-(a.used||0)}).slice(0,10).map(function(p){
    return '<div class="bar-row"><div class="bl">'+esc(p.name)+'</div>'
     +'<div class="bar" style="width:'+Math.max(3,Math.round((p.used||0)/L.maxUsed*420))+'px"></div>'
     +"<b>"+(p.used||0)+" 次</b><span class=\"muted\">营收 "+money(p.revenue||0)
     +" · 让利 "+money(p.discountTotal||0)+"</span></div>"}).join("")
  +'<h4 style="margin:20px 0 8px">全部活动效果</h4>'
  +'<div style="overflow-x:auto"><table><tr><th>活动</th><th>分类/类型</th><th>状态</th>'
  +'<th>参与</th><th>领取/发放</th><th>售卖</th><th>转化率</th><th>让利</th>'
  +'<th>带动营收</th><th>预算</th><th>剩余限量</th></tr>')}
function __fsp658(L){return (S.promos.map(function(p){var pst3=promoState(p);
    return "<tr><td><b>"+esc(p.name)+"</b></td><td>"+esc(promoCat(p))+" · "
     +esc(p.type)+"</td><td>"+pst3.label+"</td><td>"+(p.used||0)+"</td><td>"
     +(p.claimed||0)+"</td><td>"+(p.sold||0)+"</td><td>"
     +(p.claimed?Math.round((p.used||0)/p.claimed*100)+"%":"—")+"</td>"
     +'<td class="money">'+money(p.discountTotal||0)+"</td>"
     +'<td class="money">'+money(p.revenue||0)+"</td><td>"
     +(p.budget?money(p.budget):"不限")+"</td><td>"
     +(promoStockLeft(p)===null?"不限":promoStockLeft(p))+"</td></tr>"}).join(""))}
function __fsp656(L){return ((__fsp657(L) + __fsp658(L)))}
function __fsp655(L){return ((__fsp656(L) + ("</table></div></div>")))}
function __fsc659(L){
ensureMarketingCfg();
if(mktFilterStatus===null)mktFilterStatus="已启用";
L.onPromos=(S.promos.filter(promoActiveNow));
L.couponStock=(S.coupons.reduce(function(n,c){return n+(c.stock||0)},0));
L.todayGroup=(S.groupBuyLog.filter(function(g){return g.date===localToday()}).length);
L.usedTotal=(S.promos.reduce(function(n,p){return n+(p.used||0)},0));
L.h=('<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+L.onPromos.length+' 个</div><div class="l">进行中活动</div></div>'
  +'<div><div class="v">'+S.promos.length+' 个</div><div class="l">全部活动</div></div>'
  +'<div><div class="v">'+S.coupons.length+' 种 · '+L.couponStock+' 张</div><div class="l">优惠券库存</div></div>'
  +'<div><div class="v">'+L.todayGroup+' 单</div><div class="l">今日团购核销</div></div>'
  +'<div><div class="v">'+L.usedTotal+' 次</div><div class="l">活动累计参与</div></div>'
  +"</div>"
  +"</div>");
void((L.h += __fsp497(L)));
L.ep=(S.promos.filter(function(p){return p.id===promoEditId})[0]
  ||promoDraft||{});
L.h+='<div class="card" id="mktNew" style="scroll-margin-top:175px"><h3>'
  +(promoEditId?"编辑活动 · "+esc(L.ep.name||"")
    :promoDraft?"复制活动 · 改好保存":"新建活动")+"</h3>"
  +promoFormHtml(L.ep)
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="promo-add">'
  +(promoEditId?"保存活动修改":promoDraft?"保存复制的活动":"新建并启用活动")+"</button>"
  +((promoEditId||promoDraft)?'<button class="btn big" data-act="promo-new-reset">取消</button>':"")
  +'</div></div>';
L.h+='<div class="card" id="mktTpl" style="scroll-margin-top:175px"><h3>活动模板 · '
  +PROMO_DEFS.length+' 种</h3>'
  +PROMO_CATS.map(function(cat){
    return '<h4 style="margin:20px 0 10px">'+cat+'</h4><div class="tpl-grid">'
     +PROMO_DEFS.map(function(d,i){return[d,i]})
      .filter(function(x){return x[0][1]===cat})
      .map(function(x){var d=x[0],i=x[1];
       return '<div class="tpl-card" style="cursor:default;text-align:left">'
        +"<b>"+esc(d[0])+"</b><span>"+esc(d[3])+"</span>"
        +'<span class="muted" style="font-size:13px">'+esc(d[7])+"</span>"
        +'<div class="row" style="margin-top:10px">'
        +'<button class="btn pri" data-act="promo-tpl" data-id="'+i+'">一键创建并启用</button>'
        +'<button class="btn" data-act="promo-tpl-fill" data-id="'+i+'">改规则再建</button>'
        +"</div></div>"}).join("")
     +"</div>"}).join("")
  +"</div>";
void((L.h += __fsp504(L)));
if(!S.mktExtra)S.mktExtra={};
L.mx=(S.mktExtra);
L.tplOpts=(function(sel){return S.coupons.filter(function(c){return c.on}).map(function(c){
  return '<option value="'+c.id+'"'+(sel===c.id?" selected":"")+'>'+esc(c.type)+" · "+esc(c.name)+"</option>"}).join("")});
L.memOpts=(function(){return S.members.map(function(m){
  return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))+"（积分"+(m.points||0)+"）</option>"}).join("")});
void((L.h += __fsp618(L)));
L.useLog=(S.couponUseLog||[]);
L.expiring=([]);
}
function __fsc660(L){
S.members.forEach(function(m){(m.coupons||[]).forEach(function(c){
  if(c.used||!c.expireAt)return;
  var days=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
  if(days>=0&&days<=(c.expireRemindDays||3))
   L.expiring.push({m:m,c:c,days:days})})});
L.h+='<div class="card" id="mktCouponLog"><div class="row"><h3 style="margin:0">优惠券核销记录</h3>'
  +'<span class="grow"></span><button class="btn" data-act="coupon-log-export">导出核销记录 CSV</button></div>'
  +(L.useLog.length?L.useLog.slice(0,30).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
      +'<div class="mp-meta"><span class="badge">'+esc(x.type||"")+"</span>"
      +'<span class="badge">'+esc(x.member)+" "+esc(maskPhone(x.phone||""))+"</span>"
      +'<span class="badge">抵 '+money(x.amount)+"</span>"
      +'<span class="badge">'+esc(x.billId||"")+"</span>"
      +'<span class="badge">'+esc(x.time)+"</span></div></div></div>"}).join("")
    :'<p class="muted">暂无核销记录</p>')
  +'<h3 style="margin-top:22px">过期提醒</h3>'
  +(L.expiring.length?L.expiring.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.c.name)+"</b>"
      +'<div class="mp-meta"><span class="badge">'+esc(x.m.name)+" "+esc(maskPhone(x.m.phone||""))+"</span>"
      +'<span class="badge">'+x.days+"天后过期（"+esc(x.c.expireAt)+"）</span></div></div></div>"}).join("")
    :'<p class="muted">暂无临期券</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="coupon-expire-sms">短信提醒临期券</button></div>'
  +'<h3 style="margin-top:22px">券转赠</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>转出券</span><select id="transfer-coupon">'
  +S.members.map(function(m){return (m.coupons||[]).filter(function(c){return !c.used&&c.transferable})
     .map(function(c){return '<option value="'+m.id+"|"+c.id+'">'+esc(m.name)+" · "+esc(c.name)+"</option>"}).join("")}).join("")
  +"</select></label>"
  +'<label class="f"><span>接收会员手机号</span><input id="transfer-phone" placeholder=""></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-transfer">转赠</button></div>'
  +"</div>";
}
function __fsc661(L){
if(!S.mktExtra)S.mktExtra={};
L.wx=(S.mktExtra);
L.h+='<div class="card" id="mktWecom"><div class="row"><h3 style="margin:0">企微运营</h3>'
  +'<span class="badge b-gray">企业微信未授权</span></div>'
  +'<div class="mp-form" style="margin-top:12px">'
  +'<label class="f"><span>企业ID</span><input id="wecom-corp" value="'+esc(L.wx.wecomCorp||"")+'"></label>'
  +'<label class="f"><span>应用ID</span><input id="wecom-agent" value="'+esc(L.wx.wecomAgent||"")+'"></label>'
  +'<label class="f"><span>客户群名称</span><input id="wecom-group" value="'+esc(L.wx.wecomGroup||"")+'"></label>'
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="wecom-welcome"'+(L.wx.wecomWelcome?" checked":"")+'> 入群欢迎语</label>'
  +'<label class="switch"><input type="checkbox" id="wecom-tag"'+(L.wx.wecomTag?" checked":"")+'> 消费自动打标签</label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="wecom-save">保存企微设置</button></div>'
  +'<h3 style="margin-top:22px">短信营销</h3>'
  +'<div class="mp-form">'
  +'<label class="f wide"><span>短信内容</span><input id="smsm-text" value="'+esc(L.wx.smsText||"")+'" placeholder=""></label>'
  +'<label class="f"><span>发送人群</span><select id="smsm-aud"><option value="all">全部会员</option>'
  +memberLevelsSorted().map(function(l){return '<option value="level:'+esc(l.name)+'">'+esc(l.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="sms-marketing-send">群发短信</button>'
  +'<span class="badge b-gray">短信通道未接通</span></div>'
  +'<h3 style="margin-top:22px">评价管理</h3>'
  +((S.reviews||[]).length?(S.reviews||[]).slice(0,20).map(function(r){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(r.platform||"")+" · "
      +esc(r.name||"")+" "+"★".repeat(r.stars||5)+"</b>"
      +'<div class="mp-meta"><span>'+esc(r.text||"")+"</span>"
      +(r.reply?'<span class="badge">已回复：'+esc(r.reply)+"</span>":"")+"</div></div>"
      +'<input id="rv-reply-'+r.id+'" placeholder="回复内容" style="width:180px">'
      +'<button class="btn" data-act="review-reply" data-id="'+r.id+'">回复</button></div>'}).join("")
    :'<p class="muted">暂无评价</p>')
  +'<div class="mp-form" style="margin-top:12px">'
  +'<label class="f"><span>平台</span><select id="rv2-platform">'
  +["美团","大众点评","抖音","小红书"].map(function(x){return "<option>"+x+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>评价人</span><input id="rv2-name"></label>'
  +'<label class="f"><span>星级</span><input id="rv2-stars" type="number" value="5" min="1" max="5"></label>'
  +'<label class="f wide"><span>评价内容</span><input id="rv2-text"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="review-add">录入评价</button></div>'
  +"</div>";
L._vlog=((S.couponVerifyLog||[]).slice());
}
function __fsc662(L){
S.groupBuyLog.forEach(function(g){
  if(!L._vlog.some(function(v){return v.code===g.code&&v.date===g.date}))
   L._vlog.push({platform:g.platform,name:g.name||"",code:g.code,amount:g.amount,
    status:"已核销",unverified:!!g.unverified,source:g.source||"",date:g.date,time:g.time})});
L.h+='<div class="card" id="mktGroup" style="scroll-margin-top:175px"><h3>团购验券</h3>'
  +'<div class="row">'
  +S.groupChannels.map(function(g,i){return '<label class="switch" style="padding:4px 0">'
    +'<input type="checkbox" id="gc-on-'+i+'"'+(g.on?" checked":"")+"> "+esc(g.name)
    +' 抽佣 <input type="number" id="gc-rate-'+i+'" value="'+g.rate+'" style="width:64px;min-height:36px"> %</label>'}).join("")
  +'<button class="btn" data-act="group-channel-save">保存平台设置</button></div>'
  +'<div class="row" style="margin-top:12px"><select id="tg-platform" aria-label="团购平台">'
  +S.groupChannels.filter(function(g){return g.on}).map(function(g){
    return "<option>"+esc(g.name)+"</option>"}).join("")
  +"<option>自有券</option></select>"
  +'<input id="tg-code" placeholder="券码：扫码枪扫这里或手动输" class="grow">'
  +'<input id="tg-amt" type="number" placeholder="抵扣金额" style="width:160px">'
  +'<button class="btn teal big" data-act="verify-coupon2">验券核销</button>'
  +'<button class="btn teal big" data-act="coupon-scan-cam" data-ctx="marketing">📷 扫码验券</button>'
  +'<button class="btn big" data-act="coupon-scan-gun" data-ctx="marketing">扫码枪验券</button></div>'
  +'<p class="muted">摄像头扫二维码/条码、扫码枪扫入、手动输券码，三种都能验；扫到自动查券核销。结账时也能扫，核销金额自动抵扣结账。</p>'
  +'<div id="tg-result"></div><div id="tg-scan"></div>'
  +'<h4 style="margin:14px 0 6px">验券记录</h4>'
  +(L._vlog.length?L._vlog.slice(0,12).map(function(g){
     var ok=g.status!=="核销失败";
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(g.platform||"团购验券")
      +(g.name?" · "+esc(g.name):"")+" · "+esc(g.code)+"</b>"
      +'<div class="muted">'+g.date+" "+g.time
      +(ok?" · 抵扣 "+money(g.amount):" · "+esc(g.reason||"核销失败"))
      +(g.source?" · "+esc(g.source):"")+"</div></div>"
      +(g.unverified?'<span class="badge b-pending">人工核对</span>':"")
      +'<span class="badge '+(ok?"b-free":"b-off")+'">'+(ok?"已核销":"核销失败")+"</span></div>"}).join("")
    :'<p class="muted">暂无验券记录</p>')
  +"</div>";
L.h+='<div class="card" id="mktPlan" style="scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0">营销方案</h3>'
  +'<span class="badge b-free">已启用 '+PLAN_TEMPLATES.filter(function(t){return planState(t).on}).length+' 个</span>'
  +'<span class="badge b-gray">已关闭 '+PLAN_TEMPLATES.filter(function(t){return !planState(t).on}).length+' 个</span></div>'
  +'<p class="muted">点开关启用才生效，关闭配套活动立即失效、结账不再抵扣。</p>'
  +'<div class="tpl-grid">'
  +PLAN_TEMPLATES.map(function(t,i){var pst2=planState(t);
    return '<div class="tpl-card" style="cursor:default;text-align:left'+(pst2.on?"":";opacity:.62")+'">'
    +'<div class="row" style="align-items:flex-start"><b class="grow">'+esc(t[0])+"</b>"
    +'<span class="badge '+(pst2.on?"b-free":"b-gray")+'">'+(pst2.on?"已启用":"已关闭")+"</span></div>"
    +'<span style="margin-top:8px">'+esc(t[1])+"</span>"
    +'<span style="margin-top:6px">'+t[2].map(function(a){return esc(a[0])}).join(" + ")+"</span>"
    +(pst2.started?'<span class="muted" style="margin-top:6px">配套活动 '+pst2.onCount+"/"+pst2.list.length
      +" 已启用 · "+pst2.activeCount+" 个进行中</span>":"")
    +'<div style="margin-top:10px">'+mktSwitchHtml(pst2.on,"promo-plan",i)+"</div></div>"}).join("")
  +"</div></div>";
L.maxUsed=(Math.max(1,Math.max.apply(null,S.promos.map(function(p){return p.used||0}).concat([1]))));
L.issuedAll=(S.coupons.reduce(function(n,c){return n+c.issued},0));
L.usedAll=(S.coupons.reduce(function(n,c){return n+c.used},0));
void((L.h += __fsp655(L)));
L.r=(S.mktRules);
L.h+='<div class="card" id="mktRules" style="scroll-margin-top:175px"><h3>活动规则与渠道设置</h3>'
  +'<div class="cols"><div>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-member"'+(L.r.stackMember?" checked":"")+'> 活动可与会员价/等级折扣叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-coupon"'+(L.r.stackCoupon?" checked":"")+'> 活动可与优惠券叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-group"'+(L.r.stackGroup?" checked":"")+'> 活动可与团购券叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-asset"'+(L.r.stackAsset?" checked":"")+'> 活动与资产活动同享（券/积分/储值），关=互斥</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-dish"'+(L.r.stackDish?" checked":"")+'> 活动与菜品活动同享，关=互斥</label>'
  +'<label class="switch"><input type="checkbox" id="mr-budget-warn"'+(L.r.budgetWarn?" checked":"")+'> 预算用完提醒</label>'
  +'<label class="switch"><input type="checkbox" id="mr-auto"'+(L.r.autoOnline?" checked":"")+'> 按日期上下线</label>'
  +'<label class="f" style="margin-top:10px"><span>单笔活动最高减免（元）</span>'
  +'<input id="mr-maxoff" type="number" value="'+(L.r.maxOff||0)+'"></label>'
  +'<label class="f"><span>活动到期提醒（天）</span>'
  +'<input id="mr-remind" type="number" value="'+(L.r.remindDays||3)+'"></label></div>'
  +"<div>"+multiPickHtml("mr-chan-pick","投放渠道开关",MKT_CHANNELS,
    MKT_CHANNELS.filter(function(c){return S.mktChannels[c]}),
    '<span style="display:none">'+MKT_CHANNELS.map(function(c){
      return '<input type="checkbox" class="mr-chan" data-c="'+c+'" value="'+c+'"'
       +(S.mktChannels[c]?" checked":"")+">"}).join("")+"</span>")
  +"</div></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="mkt-rules-save">保存活动规则</button>'
  +'</div></div>';
return {__r:1,v:(L.h)}
}
function vMarketing(){var L={__this:this,__args:arguments};var __hs=[__fsc659,__fsc660,__fsc661,__fsc662];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
