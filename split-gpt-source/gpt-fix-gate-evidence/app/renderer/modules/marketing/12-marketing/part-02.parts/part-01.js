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
function __fsc101253(__fsL101252){
__fsL101252.num=function num(id,label,val,step){
  return '<label class="f"><span>'+label+'</span><input id="'+id
   +'" type="number" min="0" step="'+(step||"0.01")+'" value="'+(val||0)+'"></label>'};
__fsL101252.txt=function txt(id,label,val,ph,wide){
  return '<label class="f'+(wide?" wide":"")+'"><span>'+label+'</span><input id="'
   +id+'" placeholder="'+(ph||"")+'" value="'+esc(val||"")+'"></label>'};
__fsL101252.sel=function sel(id,label,opts,val){
  return '<label class="f"><span>'+label+'</span><select id="'+id+'">'
   +opts.map(function(t){return '<option'+(val===t?" selected":"")+">"
     +esc(t)+"</option>"}).join("")+"</select></label>"};
__fsL101252.sw=function sw(id,label,on){
  return '<label class="switch"><input type="checkbox" id="'+id+'"'
   +(on?" checked":"")+"> "+label+"</label>"};
}
function __fsp101279(__fsL101252){return ('<div class="mp-form">'
  +__fsL101252.txt("pm-name","活动名",__fsL101252.ep.name,"",true)
  +'<label class="f"><span>活动类型（'+PROMO_DEFS.length+'种）</span><select id="pm-type">'+'<option value="">先选活动类型</option>'
  +PROMO_CATS.map(function(cat){
    return '<optgroup label="'+cat+'">'
     +PROMO_DEFS.filter(function(d){return d[1]===cat}).map(function(d){
       return '<option'+(__fsL101252.ep.type===d[0]?" selected":"")+">"+d[0]+"</option>"}).join("")
     +"</optgroup>"}).join("")
  +(__fsL101252.ep.type&&!PROMO_DEFS.some(function(d){return d[0]===__fsL101252.ep.type})
    ?'<option selected>'+esc(__fsL101252.ep.type)+"</option>":"")
  +"</select></label>"
  +__fsL101252.sel("pm-scope","适用菜品范围",["全场"].concat(S.cats)
    .concat(["酒水除外","包间","外卖"]),__fsL101252.ep.scope||"全场")
  +pickChecks("pm-dishes","指定菜品（不选=按范围）",(S.dishes||[]).map(function(d){return d.name}),__fsL101252.ep.dishNames,true)
  +"</div>"
  +'<h4 style="margin:18px 0 0">规则</h4><div class="mp-form" style="margin-top:8px">'
  +__fsL101252.num("pm-th","满额门槛（元）",__fsL101252.ep.threshold)
  +__fsL101252.num("pm-amt","减免/赠送/券面金额（元）",__fsL101252.ep.amount)
  +__fsL101252.num("pm-disc","折扣（折，0=不用）",__fsL101252.ep.discount,"0.1")
  +__fsL101252.num("pm-cap","最高减免上限（元，0=不限）",__fsL101252.ep.cap)
  +__fsL101252.num("pm-need","达成数量（份/次/人/天/点/积分）",__fsL101252.ep.needQty,"1")
  +pickChecks("pm-gift","赠品/奖品",(S.dishes||[]).map(function(d){return d.name}).concat(["优惠券","积分","饮料","小菜"]),__fsL101252.ep.giftName,true)
  +__fsL101252.num("pm-giftqty","发券张数",__fsL101252.ep.giftQty||1,"1")
  +__fsL101252.num("pm-coupon-th","赠券使用门槛（元）",__fsL101252.ep.couponThreshold)
  +__fsL101252.num("pm-points","赠积分",__fsL101252.ep.points,"1")
  +__fsL101252.num("pm-price","售价（秒杀/预售/卡/券包/换购价）",__fsL101252.ep.salePrice)
  +__fsL101252.num("pm-uses","卡可用次数",__fsL101252.ep.cardUses,"1")
  +__fsL101252.num("pm-valid","券/卡有效期（天）",__fsL101252.ep.validDays||30,"1")
  +__fsL101252.txt("pm-code","口令（口令领券用）",__fsL101252.ep.code,"如 好吃")
  +"</div>"
  +'<h4 style="margin:18px 0 0">时间 · 人群 · 门店渠道</h4><div class="mp-form" style="margin-top:8px">'
  +'<label class="f"><span>开始日期</span><input id="pm-start" type="date" value="'
  +esc(__fsL101252.ep.start||daysFromNow(0))+'"></label>'
  +'<label class="f"><span>结束日期</span><input id="pm-end" type="date" value="'
  +esc(__fsL101252.ep.end||daysFromNow(90))+'"></label>'
  +'<label class="f"><span>每日开始时间</span><input id="pm-tf" type="time" value="'
  +esc(__fsL101252.ep.timeFrom||"")+'"></label>'
  +'<label class="f"><span>每日结束时间</span><input id="pm-tt" type="time" value="'
  +esc(__fsL101252.ep.timeTo||"")+'"></label>'
  +pickChecks("pm-wd","适用星期（不选=每天）",weekdayOpts(),__fsL101252.ep.weekdays,true)
  +__fsL101252.sel("pm-audience","适用人群",PROMO_AUDIENCES,__fsL101252.ep.audience||"全部顾客")
  +__fsL101252.sel("pm-level","指定等级",[""].concat(memberLevelsSorted().map(function(l){return l.name})),__fsL101252.ep.level||""))}
function __fsp101280(__fsL101252){return (pickSelect("pm-tag","指定标签",tagPickOpts(),__fsL101252.ep.tag||""))}
function __fsp101278(__fsL101252){return ((__fsp101279(__fsL101252) + __fsp101280(__fsL101252)))}
function __fsp101281(__fsL101252){return (__fsL101252.sel("pm-rfm","RFM人群",["","重要价值","重要保持","重要发展","一般会员","沉睡会员","流失预警","新客"],__fsL101252.ep.rfm||""))}
function __fsp101277(__fsL101252){return ((__fsp101278(__fsL101252) + __fsp101281(__fsL101252)))}
function __fsp101282(__fsL101252){return (pickChecks("pm-store","适用门店（不选=全部门店）",storePickOpts(),(Array.isArray(__fsL101252.ep.storeIds)&&__fsL101252.ep.storeIds.length?__fsL101252.ep.storeIds.join(","):(__fsL101252.ep.storeScope&&__fsL101252.ep.storeScope!=="全部门店"&&__fsL101252.ep.storeScope!=="全部"&&__fsL101252.ep.storeScope!=="本门店"?__fsL101252.ep.storeScope:(__fsL101252.ep.storeScope==="本门店"?(S.currentStoreId||""):""))),true))}
function __fsp101276(__fsL101252){return ((__fsp101277(__fsL101252) + __fsp101282(__fsL101252)))}
function __fsp101283(__fsL101252){return (pickChecks("pm-channel","投放渠道",MKT_CHANNELS.concat(["美团团购","大众点评","快手团购","饿了么外卖"].filter(function(c){return MKT_CHANNELS.indexOf(c)<0})),__fsL101252.ep.channel||"堂食,扫码点餐,微信小程序",true))}
function __fsp101275(__fsL101252){return ((__fsp101276(__fsL101252) + __fsp101283(__fsL101252)))}
function __fsp101274(__fsL101252){return ((__fsp101275(__fsL101252) + ("</div>")))}
function __fsp101273(__fsL101252){return ((__fsp101274(__fsL101252) + ('<h4 style="margin:18px 0 0">限量 · 预算 · 叠加</h4><div class="mp-form" style="margin-top:8px">')))}
function __fsp101272(__fsL101252){return ((__fsp101273(__fsL101252) + (__fsL101252.num("pm-budget","活动预算（元，0=不限）",__fsL101252.ep.budget))))}
function __fsp101271(__fsL101252){return ((__fsp101272(__fsL101252) + (__fsL101252.num("pm-limit","每人限参与次数（0=不限）",__fsL101252.ep.perLimit,"1"))))}
function __fsp101270(__fsL101252){return ((__fsp101271(__fsL101252) + (__fsL101252.num("pm-stock","总限量（份/张，0=不限）",__fsL101252.ep.stockLimit,"1"))))}
function __fsp101269(__fsL101252){return ((__fsp101270(__fsL101252) + (__fsL101252.num("pm-daily","每日限量（0=不限）",__fsL101252.ep.dailyLimit,"1"))))}
function __fsp101268(__fsL101252){return ((__fsp101269(__fsL101252) + ("</div>")))}
function __fsp101267(__fsL101252){return ((__fsp101268(__fsL101252) + ('<div class="cols" style="margin-top:10px"><div>')))}
function __fsp101266(__fsL101252){return ((__fsp101267(__fsL101252) + (__fsL101252.sw("pm-stack-promo","可与其它活动叠加",__fsL101252.ep.stackPromo))))}
function __fsp101265(__fsL101252){return ((__fsp101266(__fsL101252) + (__fsL101252.sw("pm-stack-coupon","可与优惠券叠加",__fsL101252.ep.stackCoupon))))}
function __fsp101264(__fsL101252){return ((__fsp101265(__fsL101252) + (__fsL101252.sw("pm-stack-member","可与会员价/等级折扣叠加",__fsL101252.ep.stackMember!==false))))}
function __fsp101263(__fsL101252){return ((__fsp101264(__fsL101252) + ('</div><div>')))}
function __fsp101262(__fsL101252){return ((__fsp101263(__fsL101252) + (__fsL101252.sw("pm-stack-asset","与资产活动同享（券/积分/储值），关=互斥",__fsL101252.ep.stackAsset!==false))))}
function __fsp101261(__fsL101252){return ((__fsp101262(__fsL101252) + (__fsL101252.sw("pm-stack-dish","与菜品活动同享，关=互斥",__fsL101252.ep.stackDish!==false))))}
function __fsp101260(__fsL101252){return ((__fsp101261(__fsL101252) + (__fsL101252.sw("pm-auto","结账自动生效（不用收银员选）",__fsL101252.ep.autoApply))))}
function __fsp101259(__fsL101252){return ((__fsp101260(__fsL101252) + (__fsL101252.sw("pm-chan-strict","仅限所选渠道生效",__fsL101252.ep.channelStrict))))}
function __fsp101258(__fsL101252){return ((__fsp101259(__fsL101252) + ("</div></div>")))}
function __fsp101257(__fsL101252){return ((__fsp101258(__fsL101252) + ('<label class="f wide" style="margin-top:10px"><span>活动说明</span>')))}
function __fsp101256(__fsL101252){return ((__fsp101257(__fsL101252) + ('<input id="pm-desc" value="')))}
function __fsp101284(__fsL101252){return (esc(__fsL101252.ep.desc||""))}
function __fsp101255(__fsL101252){return ((__fsp101256(__fsL101252) + __fsp101284(__fsL101252)))}
function __fsp101254(__fsL101252){return ((__fsp101255(__fsL101252) + ('"></label>')))}
function __fsc101285(__fsL101252){
__fsL101252.typeOpts=(PROMO_TYPES.slice());
if(__fsL101252.ep.type&&__fsL101252.typeOpts.indexOf(__fsL101252.ep.type)<0)__fsL101252.typeOpts.unshift(__fsL101252.ep.type);
__fsL101252.h=((__fsp101254(__fsL101252) + (__fsL101252.sw("pm-on","启用这个活动（关掉保存后结账不算）",
    __fsL101252.ep.on==null?!promoEditId:__fsL101252.ep.on))));
return {__r:1,v:(__fsL101252.h)};
}
function promoFormHtml(ep){var __fsL101252={__this:this,__args:arguments};__fsL101252.ep=ep;var __hs=[__fsc101253,__fsc101285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101252);if(__o&&__o.__r)return __o.v}}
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
function __fsc101287(__fsL101286){
__fsL101286.stockCheck=function stockCheck(n){
  if(__fsL101286.p.stockLimit&&(__fsL101286.p.used||0)+(__fsL101286.p.claimed||0)+n>__fsL101286.p.stockLimit){
   toast("活动限量只剩 "+promoStockLeft(__fsL101286.p)+" 份");return false}
  if(__fsL101286.p.dailyLimit&&promoDailyLeft(__fsL101286.p)<n){
   toast("今日限量只剩 "+promoDailyLeft(__fsL101286.p)+" 份");return false}
  return true};
__fsL101286.touchUsed=function touchUsed(n){
  __fsL101286.p.used=(__fsL101286.p.used||0)+(n||1);
  if(__fsL101286.p.todayDate!==localToday()){__fsL101286.p.todayDate=localToday();__fsL101286.p.todayUsed=0}
  __fsL101286.p.todayUsed=(__fsL101286.p.todayUsed||0)+(n||1)};
}
function __fsc101288(__fsL101286){
if(__fsL101286.p.type==="口令领券"){
   if((($("#pa-code")||{}).value||"").trim()!==(__fsL101286.p.code||"")){
    toast("口令不对");return {__r:1,v:undefined};}
   if(!__fsL101286.stockCheck(__fsL101286.p.giftQty||1))return {__r:1,v:undefined};
   mktIssueCoupon(__fsL101286.p,__fsL101286.m,"口令领券");__fsL101286.touchUsed(1);
   closeModal();render();toast("口令正确，券已到 "+__fsL101286.m.name+" 账户");return {__r:1,v:undefined};}
}
function __fsc101289(__fsL101286){
if(["抽奖","摇奖","下单抽抽乐"].indexOf(__fsL101286.p.type)>=0){
   if(__fsL101286.p.type==="下单抽抽乐"){
    if(!(__fsL101286.m.lotteryChances>0)){toast(__fsL101286.m.name+" 没有抽抽乐机会，结账后自动得");return {__r:1,v:undefined};}
    __fsL101286.m.lotteryChances--}
   __fsL101286.prizes=((__fsL101286.p.giftName||"满100减20券,谢谢参与")
    .split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean));
   __fsL101286.prize=(__fsL101286.prizes[Math.floor(Math.random()*__fsL101286.prizes.length)]);
   __fsL101286.touchUsed(1);
   if(/谢谢参与|未中奖/.test(__fsL101286.prize)){
    memberLedger(__fsL101286.m,"抽奖",0,0,"「"+__fsL101286.p.name+"」"+__fsL101286.prize);
    closeModal();render();toast(__fsL101286.m.name+" 抽到："+__fsL101286.prize);return {__r:1,v:undefined};}
   __fsL101286.ptsM=(__fsL101286.prize.match(/(\d+)\s*积分/));
   if(__fsL101286.ptsM){__fsL101286.m.points+=parseInt(__fsL101286.ptsM[1],10);
    memberLedger(__fsL101286.m,"抽奖",0,parseInt(__fsL101286.ptsM[1],10),"「"+__fsL101286.p.name+"」中奖 "+__fsL101286.prize)}
   else{__fsL101286.amtM=(__fsL101286.prize.match(/减\s*(\d+(?:\.\d+)?)/));
    __fsL101286.thM=(__fsL101286.prize.match(/满\s*(\d+(?:\.\d+)?)/));
    __fsL101286.c=(issueCouponTo(__fsL101286.m,{name:__fsL101286.prize,amount:__fsL101286.amtM?parseFloat(__fsL101286.amtM[1]):(__fsL101286.p.amount||10),
     threshold:__fsL101286.thM?parseFloat(__fsL101286.thM[1]):(__fsL101286.p.couponThreshold||0)},__fsL101286.p.type));
    __fsL101286.c.promoId=__fsL101286.p.id;if(__fsL101286.p.validDays)__fsL101286.c.expireAt=daysFromNow(__fsL101286.p.validDays);
    __fsL101286.p.claimed=(__fsL101286.p.claimed||0)+1}
   log("活动抽奖",__fsL101286.m.name+" 「"+__fsL101286.p.name+"」"+__fsL101286.prize);
   closeModal();render();toast(__fsL101286.m.name+" 抽到："+__fsL101286.prize+"，已到账");return {__r:1,v:undefined};}
__fsL101286.m.promoProgress=__fsL101286.m.promoProgress||{};
__fsL101286.m.promoProgress[__fsL101286.p.id]=(__fsL101286.m.promoProgress[__fsL101286.p.id]||0)+1;
}
function __fsc101290(__fsL101286){
__fsL101286.prog=(__fsL101286.m.promoProgress[__fsL101286.p.id]);__fsL101286.need=(__fsL101286.p.needQty||1);
__fsL101286.touchUsed(1);
if(__fsL101286.prog<__fsL101286.need){
   memberLedger(__fsL101286.m,"活动进度",0,0,"「"+__fsL101286.p.name+"」进度 "+__fsL101286.prog+"/"+__fsL101286.need);
   closeModal();render();
   toast(__fsL101286.p.name+" 进度 "+__fsL101286.prog+"/"+__fsL101286.need+"，还差 "+(__fsL101286.need-__fsL101286.prog));return {__r:1,v:undefined};}
__fsL101286.m.promoProgress[__fsL101286.p.id]=0;
if(__fsL101286.p.type==="储值助力返现"){
   __fsL101286.m.balance+=__fsL101286.p.amount||0;__fsL101286.m.giftBalance=(__fsL101286.m.giftBalance||0)+(__fsL101286.p.amount||0);
   memberLedger(__fsL101286.m,"储值返现",__fsL101286.p.amount||0,0,"「"+__fsL101286.p.name+"」助力返现");
   closeModal();render();toast("助力达成，返现 "+money(__fsL101286.p.amount)+" 已到 "+__fsL101286.m.name+" 余额");return {__r:1,v:undefined};}
if(!__fsL101286.stockCheck(__fsL101286.p.giftQty||1))return {__r:1,v:undefined};
mktIssueCoupon(__fsL101286.p,__fsL101286.m,__fsL101286.p.type);
if(__fsL101286.p.type==="邀请裂变"||__fsL101286.p.type==="老带新")__fsL101286.p.claimed=(__fsL101286.p.claimed||0)+1;
closeModal();
render();
}
function __fsc101291(__fsL101286){
toast(__fsL101286.p.name+" 已达成，券已到 "+__fsL101286.m.name+" 账户"
   +((__fsL101286.p.type==="邀请裂变"||__fsL101286.p.type==="老带新")?"（新客到店再发一份）":""));
return {__r:1,v:undefined};
}
function __fsc101293(__fsL101286){
__fsL101286.code=("LPK"+String(Math.floor(10000000+Math.random()*90000000)));
__fsL101286.m.cards.push({id:uid("card"),kind:"礼品卡",name:__fsL101286.p.name,code:__fsL101286.code,
    amount:__fsL101286.p.amount||0,usesLeft:1,expireAt:daysFromNow(__fsL101286.p.validDays||365),
    status:"正常",price:__fsL101286.price,pay:__fsL101286.pay,boughtAt:today()});
__fsL101286.m.balance+=__fsL101286.p.amount||0;
memberLedger(__fsL101286.m,"礼品卡",__fsL101286.p.amount||0,0,__fsL101286.p.name+" 卡号"+__fsL101286.code+" · "+__fsL101286.pay+"收款"+money(__fsL101286.price));
}
function __fsc101295(__fsL101286){
if(__fsL101286.p.type==="券包"){
   mktIssueCoupon(__fsL101286.p,__fsL101286.m,"券包");
   memberLedger(__fsL101286.m,"券包",0,0,__fsL101286.p.name+" · "+__fsL101286.pay+"收款"+money(__fsL101286.price));
  }else if(__fsL101286.p.type==="售卖团购券"||__fsL101286.p.type==="预售"){
   __fsL101286.c2=(mktIssueCoupon(__fsL101286.p,__fsL101286.m,__fsL101286.p.type));
   memberLedger(__fsL101286.m,__fsL101286.p.type,0,0,__fsL101286.p.name+" · "+__fsL101286.pay+"收款"+money(__fsL101286.price));
  }else{
   __fsL101286.m.cards.push({id:uid("card"),kind:__fsL101286.p.type,name:__fsL101286.p.name,
    amount:__fsL101286.p.amount||0,discount:__fsL101286.p.discount||0,
    threshold:__fsL101286.p.couponThreshold||0,usesLeft:__fsL101286.p.cardUses||1,
    expireAt:daysFromNow(__fsL101286.p.validDays||30),status:"正常",
    price:__fsL101286.price,pay:__fsL101286.pay,boughtAt:today()});
   memberLedger(__fsL101286.m,"权益卡",0,0,__fsL101286.p.name+" · "+__fsL101286.pay+"收款"+money(__fsL101286.price));
  }
}
function __fsc101297(__fsL101286){
__fsL101286.price=(parseFloat(($("#pa-price")||{}).value)||0);
__fsL101286.pay=(($("#pa-pay")||{}).value||"微信");
if(!__fsL101286.stockCheck(1))return {__r:1,v:undefined};
__fsL101286.m.cards=__fsL101286.m.cards||[];
}
function __fsc101298(__fsL101286){
if(__fsL101286.p.type==="礼品卡"){var __fso101294=__fsc101293(__fsL101286);if(__fso101294&&(__fso101294.__r||__fso101294.__b||__fso101294.__c))return __fso101294;}else{var __fso101296=__fsc101295(__fsL101286);if(__fso101296&&(__fso101296.__r||__fso101296.__b||__fso101296.__c))return __fso101296;}
__fsL101286.p.sold=(__fsL101286.p.sold||0)+1;
__fsL101286.p.revenue=(__fsL101286.p.revenue||0)+__fsL101286.price;
__fsL101286.touchUsed(1);
log("活动售卖",__fsL101286.p.name+" → "+__fsL101286.m.name+" "+money(__fsL101286.price)+" "+__fsL101286.pay);
closeModal();
render();
revealId("mktList");
toast("已售卖："+__fsL101286.p.name+" → "+__fsL101286.m.name+"，结账选会员可用");
return {__r:1,v:undefined};
}
function __fsc101300(__fsL101286){
ensureMemberCfg();
ensureMarketingCfg();
if(!promoActiveNow(__fsL101286.p)){toast("活动不在生效时间/限量已满");return {__r:1,v:undefined};}
__fsL101286.mode=(promoMode(__fsL101286.p));__fsL101286.sel=(($("#pa-member")||{}).value);
__fsL101286.targets=(__fsL101286.sel==="__all"
  ?S.members.filter(function(m){return promoAudienceOk(__fsL101286.p,m)
     &&!m.blacklist&&m.cardStatus!=="注销"})
  :[memberById(__fsL101286.sel)].filter(Boolean));
if(!__fsL101286.targets.length){toast("先选会员");return {__r:1,v:undefined};}
__fsL101286.m=(__fsL101286.targets[0]);
}
function __fsc101301(__fsL101286){
if(__fsL101286.mode==="claim"||__fsL101286.mode==="coupon"){
  if(!__fsL101286.stockCheck(__fsL101286.targets.length*(__fsL101286.p.giftQty||1)))return {__r:1,v:undefined};
  __fsL101286.done=(0);
  __fsL101286.targets.forEach(function(mm){
   if(__fsL101286.p.perLimit&&(mm.coupons||[]).filter(function(c){
     return c.promoId===__fsL101286.p.id}).length>=__fsL101286.p.perLimit*(__fsL101286.p.giftQty||1))return;
   mktIssueCoupon(__fsL101286.p,mm,__fsL101286.p.type,__fsL101286.p.type==="未来券包");
   if(__fsL101286.p.points>0){mm.points+=__fsL101286.p.points;
    memberLedger(mm,"活动积分",0,__fsL101286.p.points,"「"+__fsL101286.p.name+"」赠积分")}
   __fsL101286.done++});
  if(!__fsL101286.done){toast("这些会员已达每人限领次数");return {__r:1,v:undefined};}
  __fsL101286.touchUsed(__fsL101286.done);log("活动发券",__fsL101286.p.name+" "+__fsL101286.done+"人");
  closeModal();render();revealId("mktList");
  toast("已给 "+__fsL101286.done+" 位会员发券："+__fsL101286.p.name);return {__r:1,v:undefined};}
}
function __fsc101302(__fsL101286){
if(__fsL101286.mode==="game"){var __fso101292=__fsc101288(__fsL101286);if(!__fso101292)__fso101292=__fsc101289(__fsL101286);if(!__fso101292)__fso101292=__fsc101290(__fsL101286);if(!__fso101292)__fso101292=__fsc101291(__fsL101286);if(__fso101292&&(__fso101292.__r||__fso101292.__b||__fso101292.__c))return __fso101292;}
}
function __fsc101303(__fsL101286){
if(__fsL101286.mode==="points"){
  if(__fsL101286.p.type==="积分商城"){
   __fsL101286.cost=(__fsL101286.p.needQty||500);
   if((__fsL101286.m.points||0)<__fsL101286.cost){toast(__fsL101286.m.name+" 积分不足 "+__fsL101286.cost+"（当前 "+(__fsL101286.m.points||0)+"）");return {__r:1,v:undefined};}
   __fsL101286.m.points-=__fsL101286.cost;
   memberLedger(__fsL101286.m,"积分兑换",0,-__fsL101286.cost,"积分商城兑换「"+__fsL101286.p.name+"」");
   mktIssueCoupon(__fsL101286.p,__fsL101286.m,"积分商城");__fsL101286.touchUsed(1);
   closeModal();render();toast("已用 "+__fsL101286.cost+" 积分兑换，券已到 "+__fsL101286.m.name+" 账户");return {__r:1,v:undefined};}
  __fsL101286.m.stamps=__fsL101286.m.stamps||{};__fsL101286.m.stamps[__fsL101286.p.id]=(__fsL101286.m.stamps[__fsL101286.p.id]||0)+1;__fsL101286.touchUsed(1);
  if(__fsL101286.m.stamps[__fsL101286.p.id]>=(__fsL101286.p.needQty||8)){__fsL101286.m.stamps[__fsL101286.p.id]=0;
   mktIssueCoupon(__fsL101286.p,__fsL101286.m,"集满兑换");
   closeModal();render();toast("集满了，兑换券已到 "+__fsL101286.m.name+" 账户");return {__r:1,v:undefined};}
  memberLedger(__fsL101286.m,"集点",0,0,"「"+__fsL101286.p.name+"」集点 "+__fsL101286.m.stamps[__fsL101286.p.id]+"/"+(__fsL101286.p.needQty||8));
  closeModal();render();
  toast(__fsL101286.m.name+" 集点 "+__fsL101286.m.stamps[__fsL101286.p.id]+"/"+(__fsL101286.p.needQty||8));return {__r:1,v:undefined};}
}
function __fsc101304(__fsL101286){
if(__fsL101286.mode==="card"||__fsL101286.mode==="sell"){var __fso101299=__fsc101297(__fsL101286);if(!__fso101299)__fso101299=__fsc101298(__fsL101286);if(__fso101299&&(__fso101299.__r||__fso101299.__b||__fso101299.__c))return __fso101299;}
toast("这个活动结账时自动生效")
}
function mktPromoActionDo(p){var __fsL101286={__this:this,__args:arguments};__fsL101286.p=p;var __hs=[__fsc101287,__fsc101300,__fsc101301,__fsc101302,__fsc101303,__fsc101304];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101286);if(__o&&__o.__r)return __o.v}}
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
