function promoSaving(p,sub,ctx){
 ctx=ctx||{};
 if(!promoActiveNow(p,ctx.table===undefined?coMarketTable():ctx.table))return 0;
 var mode=promoMode(p);
 if(mode!=="off"&&mode!=="dish")return 0;
 ctx=ctx||{};
 var m=ctx.member||null;
 if(!ctx.member&&typeof co!=="undefined"&&co&&co.memberId)m=memberById(co.memberId);
 if(!promoAudienceOk(p,m))return 0;
 if(p.type==="新客立减"&&m&&!promoAudienceOk({audience:"新客"},m))return 0;
 if((p.type==="会员价"||p.type==="会员日"||p.type==="生日礼")&&!m)return 0;
 if((p.type==="储值会员价"||p.type==="小额储值折扣"||p.type==="储值免单")
  &&(!m||(m.balance||0)<=0))return 0;
 if(p.type==="生日礼"&&!promoAudienceOk({audience:"生日会员"},m))return 0;
 var items=ctx.items||(typeof co!=="undefined"&&co?coItems():[]);
 var matched=promoMatchItems(p,items);
 /* 范围限定（指定菜/分类如套餐）：没有匹配菜品不抵扣，金额型也不能绕过 */
 var _scopeLimited=(p.dishNames&&String(p.dishNames).trim())
  ||(p.scope&&p.scope!=="全场"&&p.scope!=="包间"&&p.scope!=="外卖");
 if(items.length&&_scopeLimited&&!matched.length)return 0;
 /* 每人限参与：按会员已参与次数拦截（mktAfterCheckout 落账时计数） */
 if(m&&p.perLimit>0&&((m.promoCounts||{})[p.id]||0)>=p.perLimit)return 0;
 /* 活动预算：已让利达到预算不再抵 */
 if(p.budget>0&&(p.discountTotal||0)>=p.budget)return 0;
 var matchSub=items.length?matched.reduce(function(a,i){return a+i.price*i.qty},0):sub;
 var base=(p.scope&&p.scope!=="全场"&&items.length)?matchSub:sub;
 if(p.threshold&&sub<p.threshold)return 0;
 var off=0,units=promoUnits(matched),i,j,k,g;
 if(p.type==="每满减"){
  if(!p.threshold||!p.amount)return 0;
  off=Math.floor(sub/p.threshold)*p.amount}
 else if(p.type==="免配送费"){
  var df=ctx.deliveryFee||0;if(!df)return 0;
  off=Math.min(p.amount||df,df)}
 else if(p.type==="第二份半价"||p.type==="第二件半价"){
  if(units.length<2)return p.amount&&!items.length?p.amount:0;
  for(i=1;i<units.length;i+=2)off+=units[i]*0.5}
 else if(p.type==="第二份打折"){
  if(units.length<2)return 0;var d2=p.discount>0&&p.discount<10?p.discount:7;
  for(j=1;j<units.length;j+=2)off+=units[j]*(1-d2/10)}
 else if(p.type==="买一送一"||p.type==="买赠高低价"){
  if(units.length<2)return p.amount&&!items.length?p.amount:0;
  for(k=1;k<units.length;k+=2)off+=units[k]}
 else if(p.type==="买赠自己"){
  var need=p.needQty||2;
  if(units.length<=need)return 0;
  off=units[units.length-1]*Math.floor(units.length/(need+1))}
 else if(p.type==="N件X元"){
  var n=p.needQty||3;
  if(units.length<n||!p.salePrice)return 0;
  var groups=Math.floor(units.length/n),sum=0;
  for(g=0;g<groups*n;g++)sum+=units[g];
  off=Math.max(0,sum-groups*p.salePrice)}
 else if(p.type==="低价换购"||p.type==="换购"){
  if(!p.giftName&&!p.amount)return 0;
  var giftDish=S.dishes.filter(function(x){return x.name===p.giftName})[0];
  off=giftDish?Math.max(0,giftDish.price-(p.salePrice||0)):(p.amount||0)}
 else if(p.type==="买赠指定菜"){
  if(items.length&&!matched.length)return 0;
  var gd=S.dishes.filter(function(x){return x.name===p.giftName})[0];
  off=gd?gd.price:(p.amount||0)}
 else if(mode==="dish"){
  if(items.length&&!matched.length)return 0;
  var qty=matched.reduce(function(a,x){return a+(x.qty||1)},0);
  if(p.salePrice&&matched.length)
   off=matched.reduce(function(a,x){
    return a+Math.max(0,x.price-p.salePrice)*(x.qty||1)},0);
  else off=(p.amount||0)*Math.max(1,items.length?qty:1);
  if(p.stockLimit)off=Math.min(off,(p.amount||0)*Math.max(1,promoStockLeft(p)||1))}
 else if(p.discount>0&&p.discount<10)off=base*(1-p.discount/10);
 else if(p.amount>0)off=p.amount;
 if(p.type==="储值免单")off=Math.min(sub,p.cap||sub);
 if(p.cap&&off>p.cap)off=p.cap;
 /* 预算封顶：本次抵扣不超过剩余额度 */
 if(p.budget>0)off=Math.min(off,Math.max(0,
  Math.round((p.budget-(p.discountTotal||0))*100)/100));
 return Math.round(Math.min(Math.max(0,off),sub)*100)/100}
function mktCheckoutCalc(selId,sub,items,couponAmt,memberSave,deliveryFee,pointsWanted){
 ensureMarketingCfg();
 var m=(typeof co!=="undefined"&&co&&co.memberId)?memberById(co.memberId):null;
 var ctx={items:items,member:m,deliveryFee:deliveryFee||0,table:coMarketTable()};
 var list=[],total=0;
 function tryAdd(p){
  var off=promoSaving(p,sub,ctx);if(off<=0)return false;
  if(couponAmt>0&&(!S.mktRules.stackCoupon||!p.stackCoupon))return false;
  if(memberSave>0&&(!S.mktRules.stackMember||!p.stackMember))return false;
  if((couponAmt>0||pointsWanted>0)&&(!S.mktRules.stackAsset||!p.stackAsset))return false;
  if(list.length&&(!p.stackPromo||S.mktRules.stackDish===false))return false;
  if(couponAmt>0&&S.mktRules.stackGroup===false
   &&co&&co._pendingCoupon&&co._pendingCoupon.platform)return false;
  if(S.mktRules.maxOff)off=Math.min(off,Math.max(0,S.mktRules.maxOff-total));
  /* 活动叠加抵扣不得超过菜品合计，防止全活动叠加把账单打负/预算虚耗 */
  off=Math.min(off,Math.max(0,sub-total));
  if(off<=0)return false;
  list.push({id:p.id,name:p.name,off:Math.round(off*100)/100});
  total+=off;return true}
 var sel=S.promos.filter(function(p){return p.id===selId})[0];
 if(sel)tryAdd(sel);
 if(!sel||sel.stackPromo){
  S.promos.filter(function(p){return p.autoApply&&(!sel||p.id!==sel.id)})
   .forEach(function(p){tryAdd(p)})}
 return{off:Math.round(total*100)/100,list:list,
  name:list.map(function(x){return x.name}).join("+"),
  id:list.length?list[0].id:""}}
function mktIssueCoupon(p,m,source,startTomorrow){
 var n=Math.max(1,p.giftQty||1),last=null;
 for(var i=0;i<n;i++){
  last=issueCouponTo(m,{name:p.name,amount:p.amount||0,
   threshold:p.couponThreshold||0},source||p.type);
  if(p.validDays)last.expireAt=daysFromNow(p.validDays+(startTomorrow?1:0));
  if(startTomorrow)last.startAt=daysFromNow(1);
  last.promoId=p.id}
 p.claimed=(p.claimed||0)+n;
 return last}
function mktAfterCheckout(bill,c){
 try{if(S.mktExtra&&S.mktExtra.accTh>0&&S.mktExtra.accCoupon&&bill.memberPhone){
  var _am=S.members.filter(function(x){return x.phone===bill.memberPhone})[0];
  var _at=S.coupons.filter(function(x){return x.id===S.mktExtra.accCoupon})[0];
  if(_am&&_at){var _tier=Math.floor((_am.totalSpent||0)/S.mktExtra.accTh);
   _am.accGiftTier=_am.accGiftTier||0;
   if(_tier>_am.accGiftTier){_am.accGiftTier=_tier;
    couponIssueLimited(_at,[_am],"累计赠券")}}}}catch(e){}

 ensureMarketingCfg();
 var m=(typeof co!=="undefined"&&co&&co.memberId)?memberById(co.memberId):null;
 if(!m)m=billMemberOf(bill);
 (c.promoList||[]).forEach(function(x){
  var p=S.promos.filter(function(q){return q.id===x.id})[0];if(!p)return;
  p.used=(p.used||0)+1;p.revenue=(p.revenue||0)+c.payable;
  p.discountTotal=Math.round(((p.discountTotal||0)+x.off)*100)/100;
  if(m){if(!m.promoCounts)m.promoCounts={};
   m.promoCounts[p.id]=(m.promoCounts[p.id]||0)+1}
  if(p.todayDate!==localToday()){p.todayDate=localToday();p.todayUsed=0}
  p.todayUsed=(p.todayUsed||0)+1;
  promoStatRecord("promo",p,x.off,c.payable,1);
  log("活动参与",p.name+" 抵扣 "+money(x.off)+" · "+bill.id)});
 if(!m)return;
 S.promos.forEach(function(p){
  if(!promoActiveNow(p,marketTableObj(bill.tableId||bill.label))
   ||!promoAudienceOk(p,m))return;
  var mode=promoMode(p);
  if(mode==="coupon"||p.type==="评价有礼"){
   if(p.type==="累计次数赠券"){
    m.promoCounts=m.promoCounts||{};
    m.promoCounts[p.id]=(m.promoCounts[p.id]||0)+1;
    if(m.promoCounts[p.id]>=(p.needQty||3)){
     m.promoCounts[p.id]=0;mktIssueCoupon(p,m,"累计次数赠券");
     p.used=(p.used||0)+1;promoStatRecord("promo",p,0,0,1);
     log("活动送券",m.name+" 「"+p.name+"」")}}
   else if(p.type==="累计金额赠券"){
    if((m.totalSpent||0)+c.payable>=(p.threshold||0)
     &&!(m.promoDone||{})[p.id]){
     m.promoDone=m.promoDone||{};m.promoDone[p.id]=today();
     mktIssueCoupon(p,m,"累计金额赠券");p.used=(p.used||0)+1;
     promoStatRecord("promo",p,0,0,1);
     log("活动送券",m.name+" 「"+p.name+"」")}}
   else if(c.sub>=(p.threshold||0)){
    mktIssueCoupon(p,m,p.type,p.type==="未来券包");
    p.used=(p.used||0)+1;p.revenue=(p.revenue||0)+c.payable;
    promoStatRecord("promo",p,0,c.payable,1);
    log("活动送券",m.name+" 「"+p.name+"」· "+bill.id)}}
  else if(p.type==="集点"){
   m.stamps=m.stamps||{};m.stamps[p.id]=(m.stamps[p.id]||0)+1;
   grantRecord({kind:"stamps",memberId:m.id,promoId:p.id,amount:1,name:p.name});
   p.used=(p.used||0)+1;promoStatRecord("promo",p,0,0,1);
   memberLedger(m,"集点",0,0,"「"+p.name+"」集点 "
    +m.stamps[p.id]+"/"+(p.needQty||8)+" · "+bill.id);
   if(m.stamps[p.id]>=(p.needQty||8)){
    m.stamps[p.id]=0;mktIssueCoupon(p,m,"集满兑换");
    log("集点兑换",m.name+" 「"+p.name+"」")}}
  else if(p.type==="下单抽抽乐"&&c.sub>=(p.threshold||0)){
   m.lotteryChances=(m.lotteryChances||0)+1;p.used=(p.used||0)+1;
   promoStatRecord("promo",p,0,0,1);
    grantRecord({kind:"lottery",memberId:m.id,promoId:p.id,amount:1,name:p.name});
   memberLedger(m,"抽抽乐",0,0,"「"+p.name+"」得抽奖机会1次 · "+bill.id)}
  if(p.points>0&&(mode==="off"||mode==="dish")
   &&(c.promoList||[]).some(function(x){return x.id===p.id})){
   m.points+=p.points;
   grantRecord({kind:"points",memberId:m.id,amount:p.points,name:p.name});
   memberLedger(m,"活动积分",0,p.points,"「"+p.name+"」赠积分 · "+bill.id)}
 });
}
function promoRuleText(p){var a=[];
 a.push(promoCat(p)+" · "+({off:"结账抵扣",dish:"按菜抵扣",coupon:"送券到账",
  points:"积分/集点",claim:"领券发放",game:"互动领奖",card:"售卖卡",
  sell:"售卖核销",recharge:"储值办理"}[promoMode(p)]||""));
 if(p.threshold)a.push("满"+p.threshold+"元");
 if(p.discount>0&&p.discount<10)a.push(p.discount+"折");
 else if(p.amount)a.push((promoMode(p)==="coupon"||promoMode(p)==="claim"
  ||promoMode(p)==="game"?"券面/赠":"减/赠")+money(p.amount));
 if(p.couponThreshold)a.push("券满"+p.couponThreshold+"可用");
 if(p.salePrice)a.push("售价"+money(p.salePrice));
 if(p.needQty)a.push("达成"+p.needQty+({集点:"点",签到有礼:"天",助力领券:"人助力",
  邀请裂变:"人邀请",老带新:"人",拼团:"人成团",砍价:"人帮砍",
  累计次数赠券:"次消费","N件X元":"件",买赠自己:"份",积分商城:"积分",
  储值助力返现:"人助力",储值免单:"元储值"}[p.type]||""));
 if(p.giftName)a.push("赠品/奖品："+p.giftName);
 if(p.giftQty>1)a.push("发"+p.giftQty+"张");
 if(p.points)a.push("赠"+p.points+"积分");
 if(p.cardUses)a.push("可用"+p.cardUses+"次");
 if(p.validDays&&(promoMode(p)==="card"||promoMode(p)==="sell"
  ||promoMode(p)==="coupon"))a.push("有效期"+p.validDays+"天");
 if(p.code)a.push("口令："+p.code);
 if(p.cap)a.push("最高减"+money(p.cap));
 if(p.perLimit)a.push("每人限"+p.perLimit+"次");
 if(p.stockLimit)a.push("总限量"+p.stockLimit+"（剩"+promoStockLeft(p)+"）");
 if(p.dailyLimit)a.push("每日限量"+p.dailyLimit+"（今日剩"+promoDailyLeft(p)+"）");
 a.push("人群："+(p.audience||"全部顾客")
  +(p.audience==="指定等级"&&p.level?"·"+p.level:"")
  +(p.audience==="指定标签"&&p.tag?"·"+p.tag:"")
  +(p.audience==="RFM人群"&&p.rfm?"·"+p.rfm:""));
 a.push("菜品："+(p.dishNames||p.scope||"全场"));
 a.push("门店："+(p.storeScope||"全部门店"));
 if(p.start||p.end)a.push((p.start||"即日")+" 至 "+(p.end||"长期"));
 if(p.timeFrom&&p.timeTo)a.push(p.timeFrom+"-"+p.timeTo);
 if(p.weekdays)a.push("周"+p.weekdays.split(",").map(function(d){return "日一二三四五六"[+d]}).join("、"));
 a.push("渠道："+(p.channel||"堂食")+(p.channelStrict?"（仅限）":""));
 a.push("叠加："+([p.stackPromo?"可叠活动":null,p.stackCoupon?"可叠券":null,
  p.stackMember?"可叠会员价":null,p.stackAsset?"资产同享":"资产互斥",
  p.stackDish?"菜品同享":"菜品互斥",p.autoApply?"自动生效":null]
  .filter(Boolean).join("/")||"不可叠加"));
 if(p.desc)a.push(p.desc);
 return a.join(" · ")}
function promoRuleShort(p){var a=[promoCat(p)];if(p.threshold)a.push("满"+p.threshold+"元");if(p.discount>0&&p.discount<10)a.push(p.discount+"折");else if(p.amount)a.push("减/赠"+money(p.amount));if(p.timeFrom&&p.timeTo)a.push(p.timeFrom+"-"+p.timeTo);if(p.weekdays)a.push("周"+p.weekdays.split(",").map(function(d){return "日一二三四五六"[+d]}).join("、"));a.push(p.channel||"堂食");return a.join(" · ")}

var PROMO_TEMPLATES=PROMO_DEFS.map(function(d){
 return[d[0],d[3],d[0],d[4],d[5],d[6],d[7]]});
var PLAN_TEMPLATES=[
 ["开业引流方案","开业7天：新客立减+团购套餐+评价有礼，快速拉满人气",
  [["开业新客立减15","新客立减",50,15,0],["开业团购双人餐","团购",0,29,0],["开业评价赠冰粉","评价有礼",0,10,0]]],
 ["节日大促方案","节假日：满减+包间套餐+老带新，宴请订单拉满",
  [["节日满300减50","节日活动",300,50,0],["节日包间套餐立减60","套餐优惠",500,60,0],["节日老带新得券","老带新",100,15,0]]],
 ["淡季填座方案","工作日午市折扣+时段特惠+签到，填平空档时段",
  [["工作日午市8折","时段特惠",0,0,8],["下午茶第二杯半价","第二件半价",0,0,0],["签到7天送凉菜","签到有礼",0,14,0]]],
 ["新客拉新方案","新客券+秒杀+拼团，多渠道拉新进店",
  [["新客立减10","新客立减",50,10,0],["1元秒杀冰粉","秒杀",0,9,0],["3人拼团8折","拼团",0,0,8]]],
 ["老客召回方案","回头券+生日礼+满减，唤醒沉睡会员",
  [["老客回头满100减15","满减",100,15,0],["生日赠冰粉","赠品活动",0,10,0],["会员专享满200减30","满减",200,30,0]]],
 ["外卖冲量方案","外卖满减+套餐优惠+新客立减，冲外卖单量排名",
  [["外卖满35减8","外卖满减",35,8,0],["外卖双人套餐立减20","套餐优惠",88,20,0],["外卖新客立减12","新客立减",30,12,0]]],
 ["直播团购方案","直播专享+团购套餐+秒杀，直播间集中转化",
  [["直播间满150减25","直播专享",150,25,0],["直播团购四人餐","团购",0,60,0],["直播秒杀招牌菜","秒杀",0,30,0]]],
 ["周末爆单方案","周末满减+套餐+抽奖，周末翻台拉满",
  [["周末满200减40","满减",200,40,0],["周末家庭套餐立减40","套餐优惠",238,40,0],["周末满200抽奖","抽奖",200,0,0]]]];
function mktJump(){return '<div class="mem-jump">'
 +[["mktList","活动列表","全部活动启停编辑"],["mktNew","新建活动","类型时间渠道预算"],
    ["mktTpl","活动模板",PROMO_DEFS.length+"种一键创建"],["mktCoupon","优惠券","发券核销库存"],
    ["mktGroup","团购验券","美团抖音核销"],["mktPlan","营销方案","整套方案一键上"],
    ["mktReport","效果复盘","参与核销营收"],["mktRules","活动规则","叠加预算渠道"]]
   .map(function(a){return '<button data-act="mem-scroll" data-t="'+a[0]+'">'+a[1]+"</button>"}).join("")+"</div>"}

/* ---------- 营销启停开关：方案/活动/优惠券统一 已启用绿 / 已关闭灰 ---------- */
function mktSwitchHtml(on,act,id){
 return '<button type="button" class="mkt-sw'+(on?" on":"")+'" data-act="'+act
  +'" data-id="'+esc(id)+'" role="switch" aria-checked="'+(!!on)
  +'" aria-label="'+(on?"已启用，点击关闭":"已关闭，点击启用")+'">'
  +'<span class="mkt-sw-track"><span class="mkt-sw-knob"></span></span>'
  +'<span class="mkt-sw-txt">'+(on?"已启用":"已关闭")+"</span></button>"}
function promoState(p){
 if(!p.on)return{on:false,active:false,label:"已关闭",cls:"b-gray",
  reason:"已关闭，结账不算这个活动"};
 var t=localToday(),n=nowT();
 if(p.start&&t<p.start)return{on:true,active:false,label:"已启用 · 未到开始日期",
  cls:"b-free",reason:p.start+" 开始，到了自动生效"};
 if(p.end&&t>p.end)return{on:true,active:false,label:"已启用 · 已过结束日期",
  cls:"b-free",reason:p.end+" 已结束，改结束日期后自动生效"};
 if(p.weekdays&&p.weekdays.split(",").indexOf(String(new Date().getDay()))<0)
  return{on:true,active:false,label:"已启用 · 今天不适用",cls:"b-free",
   reason:"适用星期：周"+p.weekdays.split(",").map(function(d){
    return "日一二三四五六"[+d]}).join("、")+"，到日子自动生效"};
 if(p.timeFrom&&p.timeTo&&(n<p.timeFrom||n>p.timeTo))
  return{on:true,active:false,label:"已启用 · 不在时段内",cls:"b-free",
   reason:"每天 "+p.timeFrom+"-"+p.timeTo+" 生效，到点自动生效"};
 if(promoStockLeft(p)===0)
  return{on:true,active:false,label:"已启用 · 已领完/售完",cls:"b-free",
   reason:"总限量已用完，加限量后自动生效"};
 if(promoDailyLeft(p)===0)
  return{on:true,active:false,label:"已启用 · 今日已满",cls:"b-free",
   reason:"每日限量已用完，明天自动生效"};
 return{on:true,active:true,label:"已启用 · 进行中",cls:"b-free",
  reason:{off:"正在生效，结账可选抵扣",dish:"正在生效，结账按菜抵扣",
   coupon:"正在生效，结账后自动送券",points:"正在生效，消费集点/积分兑换",
   claim:"正在生效，可发放/领取",game:"正在生效，可登记参与",
   card:"正在生效，可售卖发卡",sell:"正在生效，可售卖核销",
   recharge:"正在生效，办理储值自动赠送"}[promoMode(p)]||"正在生效"}}
function couponTplOn(c){
 ensureMarketingCfg();
 if(c.startAt&&localToday()<c.startAt)return false;
 if(c.expireAt&&localToday()>c.expireAt)return false;
 var tpl=S.coupons.filter(function(x){
  return (c.tplId&&x.id===c.tplId)||x.name===c.name})[0];
 return !tpl||tpl.on!==false}
function planPromos(plan){
 ensureMarketingCfg();
 return S.promos.filter(function(p){
  return p.plan===plan[0]||(p.desc&&p.desc.indexOf(plan[0]+" ·")===0)})}
function planState(plan){
 var list=planPromos(plan);
 var onCount=list.filter(function(p){return p.on}).length;
 var rec=(S.mktPlans||{})[plan[0]];
 var on=list.length?((rec?!rec.on===false:true)&&onCount>0):false;
 if(rec&&rec.on===false)on=false;
 return{list:list,on:on,onCount:onCount,
  activeCount:list.filter(promoActiveNow).length,started:list.length>0}}
function promoActionBtn(p){
 var mode=promoMode(p),label={claim:"发放/领券",game:"登记参与",card:"售卖发卡",
  sell:"售卖",recharge:"办理储值",points:p.type==="积分商城"?"积分兑换":"查看集点",
  coupon:"立即发券"}[mode];
 if(!label)return "";
 return '<button class="btn pri" data-act="promo-action" data-id="'+p.id+'"'
  +(p.on?"":" disabled")+">"+label+"</button>"}

/* 能选不打字：勾选组/下拉，隐藏域存逗号值，原保存代码不用改 */
var _multiSeq=0;
function multiNormItems(opts){return (opts||[]).map(function(o){
 if(Array.isArray(o))return {v:String(o[0]),t:String(o[1]==null?o[0]:o[1]),g:o[2]||""};
 if(o&&typeof o==="object"&&"v" in o)return {v:String(o.v),
  t:String(o.t==null?o.v:o.t),g:o.g||""};
 return {v:String(o),t:String(o),g:""}})}
function multiInferGroups(id,items){
 if(id==="pm-dishes"||id==="pm-gift"||id==="gap-a-dishes"){
  items.forEach(function(it){var d=(S.dishes||[]).filter(function(x){
    return x.name===it.v})[0];
   it.g=d?(d.cat||"其他"):"其他奖品";
   if(d)it.t=d.name+" · "+money(d.price)})}
 else if(id==="g2-my"){items.forEach(function(it){
  var t=(S.tables||[]).filter(function(x){return x.name===it.v})[0];
  it.g=t?(t.area||"未分区域"):""})}
 else if(/family|cit-who/.test(id)){items.forEach(function(it){
  var m=(S.members||[]).filter(function(x){return x.phone===it.v})[0];
  it.g=m?(m.level||"会员"):""})}
 return items}
