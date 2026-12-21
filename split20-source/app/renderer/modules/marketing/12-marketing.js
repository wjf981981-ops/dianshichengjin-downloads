/* 点食成金主脚本模块 12-marketing.js：营销活动/优惠券团购（原 index.html 31427-32979 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 营销活动全套：活动/模板/方案/优惠券/团购/复盘/规则 ---------- */
var promoEditId="";
/* 活动目录：[类型,分类,生效方式,模板名,满额门槛,减免/赠送金额,折扣,说明,默认参数]
   生效方式 off=结账直接抵扣 dish=按菜品份数抵扣 coupon=结账后/发放送券 points=积分/集点
   claim=领券发放 game=助力/抽奖/签到/口令 card=售卖卡 sell=售卖券/预售 recharge=储值办理 */
var PROMO_DEFS=[
["开卡礼","拉新获客","claim","开卡送满50减10券",0,10,0,"新会员开卡自动发券并赠积分",{th2:50,points:100,audience:"新客"}],
["进店有礼","拉新获客","off","进店满80减8",80,8,0,"到店消费满额立减，扫码/堂食可用",{}],
["一键领券","拉新获客","claim","一键领满100减15券",0,15,0,"顾客一键领取，领后结账选券抵扣",{th2:100,stock:500}],
["免费领取","拉新获客","claim","免费领饮品券",0,12,0,"免费领取兑换券，到店核销",{gift:"酸梅汤",stock:200}],
["口令领券","拉新获客","game","口令领满100减20券",0,20,0,"输入口令领券，口令可发朋友圈/直播间",{th2:100,code:"好吃"}],
["限时领券","拉新获客","claim","限时领满150减30券",0,30,0,"限时限量领券，库存动态扣减，领完自动停",{th2:150,stock:100,daily:30}],
["助力领券","拉新获客","game","3人助力领满100减25券",0,25,0,"好友助力满人数后发券",{th2:100,need:3}],
["邀请裂变","拉新获客","game","邀1人双方得满100减15券",0,15,0,"老客邀请新客，双方各得券",{th2:100,need:1}],
["老带新","拉新获客","game","老带新双方得券",0,15,0,"老客带新客到店，双方各得满100减15券",{th2:100,need:1}],
["砍价","拉新获客","game","砍价满200最高减60",200,60,0,"好友帮砍，砍多少结账减多少（上限内）",{need:5,cap:60}],
["拼团","拉新获客","off","3人拼团8折",0,0,8,"拼团成功全单折扣，结账选活动抵扣",{need:3}],
["预售","拉新获客","sell","预售双人餐98元",0,30,0,"预售套餐先收款，到店核销抵扣",{price:98,valid:60}],
["新客立减","拉新获客","off","新客首单满50减10",50,10,0,"新客/新会员首单立减",{audience:"新客"}],
["储值有礼","会员资产","recharge","充500送50",500,50,0,"储值满额赠送余额，办理储值时自动到账",{}],
["储值套餐","会员资产","recharge","储值套餐充1000送120",1000,120,0,"固定储值套餐，赠余额+积分",{points:1000}],
["储值助力返现","会员资产","game","储值助力返现30",500,30,0,"好友助力后储值返现到余额",{need:3}],
["储值免单","会员资产","off","储值500本单免单",0,0,0,"会员储值后本单免单（最高减免内）",{need:500,cap:200,audience:"会员"}],
["小额储值折扣","会员资产","off","小额储值会员9折",0,0,9,"有储值余额的会员结账折扣",{audience:"储值会员"}],
["次卡","会员资产","card","10次卡售价399",0,50,0,"次卡售卖后记入会员卡包，结账逐次核销",{price:399,uses:10,valid:180}],
["月卡","会员资产","card","月卡售价99",0,20,0,"月卡有效期内结账抵扣/折扣",{price:99,uses:30,valid:30}],
["季卡","会员资产","card","季卡售价259",0,25,0,"季卡有效期内结账抵扣/折扣",{price:259,uses:90,valid:90}],
["年卡","会员资产","card","年卡售价899",0,30,0,"年卡有效期内结账抵扣/折扣",{price:899,uses:365,valid:365}],
["权益卡","会员资产","card","权益卡月卡9折",0,0,9,"权益卡：有效期内结账折扣，可月/季/年",{price:99,uses:30,valid:30}],
["礼品卡","会员资产","sell","礼品卡面额200",0,200,0,"礼品卡售卖生成卡号，充值到会员余额使用",{price:188,valid:365}],
["券包","会员资产","sell","券包9.9元得3张券",0,15,0,"券包售卖后多张券进会员账户",{price:9.9,giftQty:3,th2:100,valid:30}],
["未来券包","会员资产","coupon","未来券包次日生效",100,20,0,"消费后发券包，次日起可用，拉回头客",{giftQty:2,th2:100,valid:30}],
["结账推券包","会员资产","coupon","结账满100推券包",100,15,0,"结账后自动给会员推券包",{giftQty:2,th2:100,valid:30}],
["售卖团购券","会员资产","sell","团购券售价79抵100",0,100,0,"自有团购券售卖，到店结账核销抵扣",{price:79,th2:0,valid:90}],
["积分商城","会员资产","points","500积分兑满50减10券",0,10,0,"积分兑换券/菜品，兑换后进会员账户",{need:500,th2:50,valid:30}],
["集点","会员资产","points","集满8点送凉菜",0,14,0,"消费集点，集满自动发兑换券",{need:8,gift:"凉菜拼盘"}],
["会员日","会员资产","off","会员日8.8折",0,0,8.8,"会员日结账折扣，可设星期",{audience:"会员",weekdays:"3"}],
["生日礼","会员资产","off","生日当天满100减20",100,20,0,"生日会员当天结账抵扣并赠礼",{audience:"生日会员",gift:"冰粉"}],
["圈人发券","会员资产","claim","圈人发满100减15券",0,15,0,"按等级/标签/RFM人群精准发券",{th2:100}],
["消费送券","消费返券","coupon","消费满100送满100减15券",100,15,0,"结账满额自动送下次券",{th2:100,valid:30}],
["累计次数赠券","消费返券","coupon","累计消费3次赠券",0,20,0,"会员累计消费满次数自动赠券",{need:3,th2:100,valid:30}],
["累计金额赠券","消费返券","coupon","累计消费满1000赠券",1000,50,0,"会员累计消费满金额自动赠券",{th2:200,valid:30}],
["签到有礼","消费返券","game","签到7天送凉菜",0,14,0,"连续签到满天数发兑换券",{need:7,gift:"凉菜拼盘"}],
["评价有礼","消费返券","coupon","评价晒图赠冰粉券",0,10,0,"评价后发兑换券，下次结账抵扣",{gift:"冰粉",valid:30}],
["抽奖","消费返券","game","消费满100抽奖",100,20,0,"满额抽奖，奖品为券/菜品/积分",{gift:"满100减20券,满50减10券,冰粉,50积分,谢谢参与"}],
["摇奖","消费返券","game","摇奖赢满100减20券",0,20,0,"摇一摇抽奖，中奖券进会员账户",{gift:"满100减20券,满50减10券,酸梅汤,谢谢参与"}],
["下单抽抽乐","消费返券","game","下单抽抽乐",0,15,0,"结账后抽奖机会，中奖自动发券",{gift:"满100减15券,满50减8券,冰粉,谢谢参与"}],
["满减","价格促销","off","满200减40",200,40,0,"堂食满额立减",{}],
["每满减","价格促销","off","每满100减15",100,15,0,"每满一个门槛减一次，可叠加多次",{cap:75}],
["满折","价格促销","off","满300打8.5折",300,0,8.5,"满额整单折扣",{}],
["折扣","价格促销","off","全场8.8折",0,0,8.8,"活动期间全场折扣",{}],
["特价","价格促销","dish","招牌菜特价立减20",0,20,0,"指定菜品/分类特价，按份数减",{scope:"招牌菜"}],
["会员价","价格促销","off","会员专享9折",0,0,9,"会员结账折扣（与菜品会员价二选一时关叠加）",{audience:"会员"}],
["储值会员价","价格促销","off","储值会员8.8折",0,0,8.8,"有储值余额会员专享折扣",{audience:"储值会员"}],
["限时特惠","价格促销","off","限时满150减30",150,30,0,"限日期限时段满减",{}],
["限时秒杀","价格促销","dish","限时秒杀招牌菜立减30",0,30,0,"限时限量秒杀价，按份数减，售完自动停",{scope:"招牌菜",stock:50,daily:20}],
["秒杀","价格促销","dish","1元秒杀冰粉",0,9,0,"秒杀指定菜品，限量抢购",{scope:"甜品饮品",stock:50,price:1}],
["时段特惠","价格促销","off","午市11-14点8折",0,0,8,"指定时段折扣，到点自动生效",{timeFrom:"11:00",timeTo:"14:00"}],
["第二份半价","价格促销","dish","饮品第二杯半价",0,0,0,"指定范围第二份半价，按低价份计算",{scope:"甜品饮品"}],
["第二份打折","价格促销","dish","第二份7折",0,0,7,"指定范围第二份按折扣价",{scope:"甜品饮品"}],
["买一送一","价格促销","dish","饮品买一送一",0,0,0,"指定范围买一送一，送低价份",{scope:"甜品饮品"}],
["买赠指定菜","价格促销","dish","买招牌菜赠凉菜",0,14,0,"买指定菜赠指定菜，结账减赠菜价",{scope:"招牌菜",gift:"凉拌黄瓜"}],
["买赠自己","价格促销","dish","买2份赠1份同款",0,0,0,"买满份数赠同款一份",{need:2}],
["买赠高低价","价格促销","dish","买高价赠低价",0,0,0,"范围内买高价菜，低价菜免费",{need:2}],
["N件X元","价格促销","dish","3件50元",0,0,0,"指定范围满N件一口价X元",{need:3,price:50,scope:"凉菜"}],
["低价换购","价格促销","dish","满100加9.9换购凉菜",100,0,0,"满额低价换购指定菜，结账减差价",{price:9.9,gift:"凉拌黄瓜"}],
["套餐优惠","价格促销","off","双人套餐立减30",128,30,0,"套餐活动价立减",{scope:"套餐"}],
["团购","价格促销","off","团购双人餐立减29",0,29,0,"团购套餐到店核销抵扣",{scope:"套餐"}],
["免配送费","价格促销","off","满50免配送费",50,8,0,"外卖满额免配送费（上限内）",{scope:"外卖"}],
["赠品活动","价格促销","off","满150赠冰粉",150,10,0,"满额赠菜，结账减赠品价并提醒出品",{gift:"冰粉"}],
["学生专享","人群场景","off","学生证8.5折",0,0,8.5,"学生凭学生证结账折扣",{audience:"学生"}],
["老人专享","人群场景","off","老人专享8.8折",0,0,8.8,"老人凭老年证结账折扣",{audience:"老人"}],
["企业团餐","人群场景","off","企业团餐满500减60",500,60,0,"企业团餐/包间宴请满减",{audience:"企业"}],
["节日活动","人群场景","off","节日满300减50",300,50,0,"节假日宴请满减",{}],
["周年庆","人群场景","off","周年庆全场8.8折",0,0,8.8,"店庆折扣+抽奖",{}],
["开业活动","人群场景","off","开业满100减20",100,20,0,"开业引流满减",{}],
["清仓特惠","人群场景","dish","清仓菜品立减15",0,15,0,"临期/清仓菜品特价，按份数减",{stock:100}],
["外卖满减","人群场景","off","外卖满35减8",35,8,0,"外卖平台满减",{scope:"外卖"}],
["直播专享","人群场景","off","直播间满150减25",150,25,0,"直播间下单专享满减",{channel:"直播间,抖音团购"}],
["自定义","自定义","off","自定义活动",100,10,0,"自定义规则：满额/折扣/赠品自由组合",{}]];
var PROMO_TYPES=PROMO_DEFS.map(function(d){return d[0]});
var PROMO_CATS=["拉新获客","会员资产","消费返券","价格促销","人群场景","自定义"];
var PROMO_ALIAS={"特价菜":"特价","第二件半价":"第二份半价","换购":"低价换购","套餐":"套餐优惠"};
function promoDef(type){type=(typeof PROMO_ALIAS!=="undefined"&&PROMO_ALIAS[type])||type;
 return PROMO_DEFS.filter(function(d){return d[0]===type})[0]||PROMO_DEFS[PROMO_DEFS.length-1]}
function promoCat(p){return promoDef(p.type)[1]}
function promoMode(p){return promoDef(p.type)[2]}
var PROMO_AUDIENCES=["全部顾客","会员","非会员","新客","老客","储值会员","生日会员","学生","老人","企业","沉睡会员","指定等级","指定标签","RFM人群"];
var promoDraft=null,mktFilterCat="全部",mktFilterStatus=null;
var couponDraft=null,mpDraft=null;
var _copyLock={};
function copyLockHit(k){var n=Date.now();
 if(_copyLock[k]&&n-_copyLock[k]<1000)return true;_copyLock[k]=n;return false}
function cloneCopyName(list,name,fallback){
 var base=String(name||fallback||"未命名").replace(/（副本\d*）$/,"");
 var taken={};(list||[]).forEach(function(x){if(x&&x.name)taken[x.name]=1});
 var n=base+"（副本）",i=2;
 while(taken[n])n=base+"（副本"+(i++)+"）";
 return n}
function copyTextAll(txt,msg){
 function done(){toast(msg||"内容已复制，可粘贴发送")}
 function manual(){showModal("<h2>复制内容</h2>"
  +'<label class="f"><span>长按/右键全选复制</span>'
  +'<textarea id="copy-manual" rows="6">'+esc(txt)+"</textarea></label>"
  +'<div class="foot"><button class="btn pri big" data-act="close">关闭</button></div>');
  var t=$("#copy-manual");if(t){t.focus();t.select()}}
 function fallback(){try{var ta=document.createElement("textarea");
  ta.value=txt;ta.style.cssText="position:fixed;opacity:0";
  document.body.appendChild(ta);ta.select();
  var ok=document.execCommand&&document.execCommand("copy");
  ta.remove();if(ok)done();else manual()}catch(e){manual()}}
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(txt).then(done,fallback);
 else fallback()}
function storeNamesOf(ids){if(!Array.isArray(ids)||!ids.length)return "全部门店";
 return ids.map(function(i){var x=(S.storeAccounts||[])
  .filter(function(a){return a.id===i})[0];
  return x?(x.storeName||x.name||i):i}).join("、")}
function promoCopyText(p){var c=JSON.parse(JSON.stringify(p));
 c.used=0;c.claimed=0;c.todayUsed=0;c.todayDate="";
 return (S.store&&S.store.name?S.store.name+"\n":"")+p.name+"\n"+promoRuleText(c)}
function mpCopyText(p){return (S.store&&S.store.name?S.store.name+"\n":"")
 +p.name+(p.type?"（"+p.type+"）":"")+"\n"+mpRuleText(p)
 +"\n适用会员："+(p.level||"全部会员")
 +"\n适用门店："+(p.storeScope&&p.storeScope!=="全部"
  ?storeNamesOf([p.storeScope]):storeNamesOf(p.storeIds))
 +((p.start||p.end)?"\n时间："+(p.start||"即日起")+" 至 "+(p.end||"长期"):"")
 +(p.desc?"\n"+p.desc:"")}
function couponRuleText(c){var a=[c.name||"",c.type||"优惠券"];
 if(c.discountRate>0&&c.discountRate<10)a.push(c.discountRate+"折"
  +(c.maxOff?"，最高抵"+money(c.maxOff):""));
 else a.push((c.threshold?"满"+c.threshold+"减":"无门槛减")+(c.amount||0));
 a.push("有效期"+(c.days||30)+"天","每人限领"+(c.perLimit||1)+"张",
  "同手机号限领"+(c.phoneLimit||c.perLimit||1)+"张",
  "每单限用"+(c.perOrderLimit||1)+"张");
 if(c.dishName)a.push("限"+c.dishName);if(c.cat)a.push("限"+c.cat+"分类");
 if(c.channels)a.push("渠道："+c.channels);
 if(c.timeFrom||c.timeTo)a.push((c.timeFrom||"00:00")+"-"+(c.timeTo||"23:59"));
 if(c.weekdays)a.push("周"+c.weekdays.split(",")
  .map(function(d){return "日一二三四五六"[+d]}).join("、"));
 if(c.delayDays)a.push("领取后"+c.delayDays+"天生效");
 if(c.price)a.push("售价"+money(c.price));
 if(c.grabStart)a.push(String(c.grabStart).replace("T"," ")+"开抢"
  +(c.grabDailyLimit?"，每日限"+c.grabDailyLimit+"张":""));
 a.push(c.stackable===false?"不可与其他优惠叠加":"可与其他优惠叠加");
 if(c.transferable)a.push("可转赠");
 a.push("门店："+storeNamesOf(c.storeIds));
 if(c.desc)a.push(c.desc);
 return a.join(" · ")}
function packCopyText(pk){var a=[(pk.name||"储值套餐"),
  "充 "+(pk.amt||0)+" 送 "+(pk.gift||0)
  +"，到账 "+((pk.amt||0)+(pk.gift||0))];
 if(pk.points)a.push("赠积分"+pk.points);
 if(pk.giftMode==="ratio"&&pk.giftRatio)a.push("按"+pk.giftRatio+"%赠送");
 if(pk.level&&pk.level!=="全部会员")a.push("限"+pk.level);
 a.push("门店："+(pk.storeScope&&pk.storeScope!=="全部"
  ?storeNamesOf([pk.storeScope]):"全部门店")
  +(pk.storeUniversal===false?"（仅本店）":"（门店通用）"));
 if(pk.perLimit)a.push("每人限购"+pk.perLimit+"次");
 if(pk.firstRechargeOnly)a.push("仅首次充值");
 if(pk.start||pk.end)a.push((pk.start||"即日起")+" 至 "+(pk.end||"长期"));
 if(pk.tag)a.push(pk.tag);
 return (S.store&&S.store.name?S.store.name+"\n":"")+a.join(" · ")}

var MKT_CHANNELS=["堂食","扫码点餐","微信小程序","美团外卖","饿了么","抖音团购","小红书","公众号","朋友圈","直播间"];
function daysFromNow(n){var d=new Date();d.setDate(d.getDate()+n);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function ensureMarketingCfg(){
 if(!Array.isArray(S.promos))S.promos=[];
 if(!Array.isArray(S.coupons))S.coupons=[];
 if(!Array.isArray(S.couponLog))S.couponLog=[];
 if(!Array.isArray(S.groupBuyLog))S.groupBuyLog=[];
 if(!Array.isArray(S.couponVerifyLog))S.couponVerifyLog=[];
 if(!S.mktPlans||typeof S.mktPlans!=="object")S.mktPlans={};
 if(!S.mktRules)S.mktRules={stackMember:true,stackCoupon:true,stackGroup:true,stackAsset:true,stackDish:true,maxOff:0,budgetWarn:true,autoOnline:true,remindDays:3};
 if(S.mktRules.stackAsset==null)S.mktRules.stackAsset=true;
 if(S.mktRules.stackDish==null)S.mktRules.stackDish=true;
 if(!S.mktChannels)S.mktChannels={};
 if(typeof MKT_CHANNELS!=="undefined")MKT_CHANNELS.forEach(function(c){if(S.mktChannels[c]==null)S.mktChannels[c]=true});
 if(!S.groupChannels)S.groupChannels=[{name:"美团团购",on:true,rate:8},{name:"抖音团购",on:true,rate:5},
  {name:"大众点评",on:true,rate:8},{name:"快手团购",on:false,rate:5},{name:"小红书团购",on:false,rate:5},{name:"微信小程序",on:true,rate:0}];
 S.promos.forEach(function(p){
  p.type=p.type||"满减";p.scope=p.scope||"全场";p.channel=p.channel||"堂食,扫码点餐";
  p.start=p.start||"";p.end=p.end||"";p.timeFrom=p.timeFrom||"";p.timeTo=p.timeTo||"";
  p.weekdays=p.weekdays||"";p.threshold=p.threshold||0;p.amount=p.amount||0;
  p.discount=p.discount||0;p.cap=p.cap||0;p.budget=p.budget||0;p.perLimit=p.perLimit||0;
  p.used=p.used||0;p.claimed=p.claimed||0;p.views=p.views||0;p.revenue=p.revenue||0;
  p.audience=p.audience||"全部顾客";p.level=p.level||"";p.tag=p.tag||"";p.rfm=p.rfm||"";
  p.dishNames=p.dishNames||"";p.storeScope=p.storeScope||"全部门店";p.code=p.code||"";
  p.needQty=p.needQty||0;p.giftName=p.giftName||"";p.giftQty=p.giftQty||1;
  p.points=p.points||0;p.salePrice=p.salePrice||0;p.cardUses=p.cardUses||0;
  p.validDays=p.validDays||30;p.couponThreshold=p.couponThreshold||0;
  p.stockLimit=p.stockLimit||0;p.dailyLimit=p.dailyLimit||0;
  p.discountTotal=p.discountTotal||0;p.sold=p.sold||0;p.progress=p.progress||0;
  p.todayUsed=p.todayUsed||0;p.todayDate=p.todayDate||"";
  if(p.stackPromo==null)p.stackPromo=false;
  if(p.stackCoupon==null)p.stackCoupon=true;
  if(p.stackMember==null)p.stackMember=true;
  if(p.stackAsset==null)p.stackAsset=true;
  if(p.stackDish==null)p.stackDish=true;
  if(p.autoApply==null)p.autoApply=false;
  if(p.channelStrict==null)p.channelStrict=false;
  if(p.on==null)p.on=true});
 S.coupons.forEach(function(c){
  c.type=c.type||"满减券";c.days=c.days||30;c.issued=c.issued||0;c.used=c.used||0;
  c.perLimit=c.perLimit||1;c.scope=c.scope||"全场";if(c.on==null)c.on=true;c.stock=c.stock||0;
  c.channels=c.channels||"堂食,外卖,自提";c.perOrderLimit=c.perOrderLimit||1;
  if(c.stackable==null)c.stackable=true;if(c.refundReturn==null)c.refundReturn=true;
  c.expireRemindDays=c.expireRemindDays||3;c.phoneLimit=c.phoneLimit||c.perLimit||1});
 if(!S._mktSeeded){S._mktSeeded=1;
  var seedP=[
   ["周末满200减40","满减","周六周日堂食满200减40，可与会员价同享","全场","堂食,扫码点餐",200,40,0,3000,false,"6,0"],
   ["新客立减10元","新客立减","首次到店扫码点餐满50立减10","全场","扫码点餐,微信小程序",50,10,0,2000,false,""],
   ["饮品第二杯半价","第二件半价","甜品饮品第二杯半价，下午茶时段","甜品饮品","堂食,扫码点餐",0,0,0,1000,false,""],
   ["周三招牌菜特价","特价菜","每周三招牌水煮鱼特价68元","招牌菜","堂食,扫码点餐,公众号",0,20,0,1500,false,"3"],
   ["双人套餐立减30","套餐优惠","双人套餐原价128活动价98","套餐","堂食,扫码点餐,美团外卖",128,30,0,2000,false,""],
   ["抖音双人团购餐","团购","抖音团购双人餐99元，到店验券核销","套餐","抖音团购",0,29,0,5000,false,""],
   ["外卖满35减8","外卖满减","美团/饿了么外卖满35减8","全场","美团外卖,饿了么",35,8,0,3000,false,""],
   ["评价有礼赠冰粉","评价有礼","大众点评/小红书晒图评价赠冰粉一份","甜品饮品","堂食,小红书",0,10,0,800,false,""],
   ["老带新双方得券","老带新","老客带新客到店，双方各得满100减15券","全场","堂食,微信小程序,朋友圈",100,15,0,2000,false,""],
   ["节假日满300减50","节日活动","节假日包间宴请满300减50，提前预订","全场","堂食,公众号,朋友圈",300,50,0,5000,false,""],
   ["1元秒杀冰粉","秒杀","每天11:30小程序秒杀1元冰粉，限量50份","甜品饮品","微信小程序,直播间",0,9,0,500,false,""],
   ["三人拼团8折","拼团","3人拼团成功全单8折","全场","微信小程序,朋友圈",0,0,8,2000,false,""],
   ["签到7天送凉菜","签到有礼","小程序连续签到7天送凉菜一份","凉菜","微信小程序",0,14,0,600,false,""],
   ["直播间专享满150减25","直播专享","直播间下单满150减25，限直播时段","全场","直播间,抖音团购",150,25,0,3000,false,""]];
  seedP.forEach(function(a){S.promos.push({id:uid("p"),name:a[0],type:a[1],desc:a[2],scope:a[3],
   channel:a[4],threshold:a[5],amount:a[6],discount:a[7],budget:a[8],on:a[9],weekdays:a[10],
   start:daysFromNow(0),end:daysFromNow(90),timeFrom:"",timeTo:"",cap:0,perLimit:1,
   used:0,claimed:0,views:0,revenue:0})});
  var seedC=[
   ["满200减30","满减券",200,30,200,30],["满300减50","满减券",300,50,100,30],
   ["生日专享券","生日券",100,20,300,15],["饮品兑换券","兑换券",0,12,200,30],
   ["外卖满35减8券","外卖券",35,8,500,15],["老客回头券","满减券",100,15,300,30],
   ["9折折扣券","折扣券",0,0,150,30],["包间专享券","满减券",500,80,50,60]];
  seedC.forEach(function(a){S.coupons.push({id:uid("c"),name:a[0],type:a[1],threshold:a[2],
   amount:a[3],stock:a[4],days:a[5],issued:0,used:0,perLimit:1,scope:"全场",on:false})});
 }
 if(!S._seedPromoOffV1){S._seedPromoOffV1=1;
  var _seedNames=["工作日午市8.8折","生日赠冰粉","周末满200减40","新客立减10元","饮品第二杯半价","周三招牌菜特价","双人套餐立减30","抖音双人团购餐","外卖满35减8","评价有礼赠冰粉","老带新双方得券","开卡送满50减10券","消费满100送满100减15券","集满8点送凉菜","会员日8.8折","生日当天满100减20","一键领满100减15券","储值套餐充1000送120","500积分兑满50减10券","圈人发满100减15券","每满100减15","买招牌菜赠凉菜","凉菜3件50元","学生证8.5折","老人专享8.8折","企业团餐满500减60","消费满100抽奖","签到7天送凉菜","10次卡售价399","礼品卡面额200","限时领满150减30券"];
  (S.promos||[]).forEach(function(x){if(_seedNames.indexOf(x.name)>=0
    &&!(x.used||x.claimed||x.revenue))x.on=false});
  (S.coupons||[]).forEach(function(x){if(!(x.issued||x.used)
    &&["满100减15","新客立减10","满200减30","满300减50","生日专享券","饮品兑换券","外卖满35减8券","老客回头券","9折折扣券","包间专享券"].indexOf(x.name)>=0)x.on=false});
  (S.memberPromos||[]).forEach(function(x){if(["会员日双倍积分","充值赠送","会员生日礼","积分兑换日"].indexOf(x.name)>=0)x.on=false})}
 if(!S._mktSeeded2&&typeof PROMO_DEFS!=="undefined"&&typeof promoFromDef==="function"){S._mktSeeded2=1;
  [["开卡礼","开卡送满50减10券"],["消费送券","消费满100送满100减15券"],
   ["集点","集满8点送凉菜"],["会员日","会员日8.8折"],["生日礼","生日当天满100减20"],
   ["一键领券","一键领满100减15券"],["储值套餐","储值套餐充1000送120"],
   ["积分商城","500积分兑满50减10券"],["圈人发券","圈人发满100减15券"],
   ["每满减","每满100减15"],["买赠指定菜","买招牌菜赠凉菜"],
   ["N件X元","凉菜3件50元"],["学生专享","学生证8.5折"],
   ["老人专享","老人专享8.8折"],["企业团餐","企业团餐满500减60"],
   ["抽奖","消费满100抽奖"],["签到有礼","签到7天送凉菜"],
   ["次卡","10次卡售价399"],["礼品卡","礼品卡面额200"],
   ["限时领券","限时领满150减30券"]].forEach(function(a){
   if(S.promos.some(function(p){return p.name===a[1]}))return;
   var np=promoFromDef(promoDef(a[0]));np.name=a[1];np.on=false;S.promos.push(np)})}

}
function promoFromDef(d){
 var x=d[8]||{};
 return{id:uid("p"),name:d[3],type:d[0],desc:d[7],scope:x.scope||"全场",
  channel:x.channel||"堂食,扫码点餐,微信小程序",threshold:d[4]||0,amount:d[5]||0,
  discount:d[6]||0,cap:x.cap||0,budget:2000,perLimit:1,on:true,
  weekdays:x.weekdays||"",start:daysFromNow(0),end:daysFromNow(90),
  timeFrom:x.timeFrom||"",timeTo:x.timeTo||"",used:0,claimed:0,views:0,revenue:0,
  audience:x.audience||"全部顾客",level:"",tag:"",rfm:"",dishNames:x.dishNames||"",
  storeScope:"全部门店",code:x.code||"",needQty:x.need||0,giftName:x.gift||"",
  giftQty:x.giftQty||1,points:x.points||0,salePrice:x.price||0,
  cardUses:x.uses||0,validDays:x.valid||30,couponThreshold:x.th2||0,
  stockLimit:x.stock||0,dailyLimit:x.daily||0,discountTotal:0,sold:0,progress:0,
  todayUsed:0,todayDate:"",stackPromo:false,stackCoupon:true,stackMember:true,
  stackAsset:true,stackDish:true,autoApply:false,channelStrict:false}}
function promoStockLeft(p){
 if(p.stockLimit)return Math.max(0,p.stockLimit-(p.used||0)-(p.claimed||0));
 return null}
function promoDailyLeft(p){
 if(!p.dailyLimit)return null;
 var used=p.todayDate===localToday()?(p.todayUsed||0):0;
 return Math.max(0,p.dailyLimit-used)}
function promoActiveNow(p,table){ensureMarketingCfg();if(!p.on)return false;
 if(!promoMarketOk(p,table||null))return false;
 var t=localToday();
 if(p.start&&t<p.start)return false;if(p.end&&t>p.end)return false;
 if(p.weekdays){var wd=String(new Date().getDay());
  if(p.weekdays.split(",").indexOf(wd)<0)return false}
 if(p.timeFrom||p.timeTo){if(!inTimeWindow(nowT().slice(0,5),p.timeFrom||"",p.timeTo||""))return false}
 var sl=promoStockLeft(p);if(sl!==null&&sl<=0)return false;
 var dl=promoDailyLeft(p);if(dl!==null&&dl<=0)return false;
 return true}
function promoAudienceOk(p,m){
 if(!grpStoreOk(p))return false;
 var a=p.audience||"全部顾客";
 if(a==="全部顾客"||a==="学生"||a==="老人"||a==="企业")return true;
 if(a==="非会员")return !m;
 if(!m)return false;
 if(m.blacklist||m.cardStatus==="注销")return false;
 if(a==="会员")return true;
 if(a==="储值会员")return (m.balance||0)>0;
 if(a==="生日会员")return !!m.birthday&&String(m.birthday).slice(-5)===localToday().slice(5);
 if(a==="新客")return m.joinedAt===today()
  ||!S.bills.some(function(b){return b.memberPhone===m.phone&&!b.voided});
 if(a==="老客")return S.bills.some(function(b){return b.memberPhone===m.phone&&!b.voided});
 if(a==="沉睡会员"){var last=m.lastVisit||m.joinedAt||"";
  if(!last)return true;
  return (new Date(localToday())-new Date(last))/86400000>=((S.memberRules||{}).wakeDays||30)}
 if(a==="指定等级")return !p.level||m.level===p.level;
 if(a==="指定标签")return !p.tag||(m.tags||[]).indexOf(p.tag)>=0;
 if(a==="RFM人群")return !p.rfm||(typeof memSegment==="function"&&memSegment(m)===p.rfm);
 return true}
function promoMatchItems(p,items){
 items=(items||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)});
 var names=(p.dishNames||"").split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
 if(names.length)return items.filter(function(i){return names.indexOf(i.name)>=0});
 if(p.scope&&p.scope!=="全场"&&p.scope!=="酒水除外"&&p.scope!=="包间"&&p.scope!=="外卖")
  return items.filter(function(i){var d=dishById(i.dishId);return d&&d.cat===p.scope});
 if(p.scope==="酒水除外")return items.filter(function(i){
  var d=dishById(i.dishId);return !d||d.cat!=="甜品饮品"});
 return items}
function promoUnits(items){
 var u=[];items.forEach(function(i){for(var k=0;k<(i.qty||1);k++)u.push(i.price)});
 return u.sort(function(a,b){return b-a})}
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
function multiSummaryHtml(items,sel){
 if(!sel.length)return '<span class="multi-none">未选</span>';
 var labelOf=function(v){var it=items.filter(function(x){return x.v===v})[0];
  return it?it.t.split(" · ")[0]:v};
 var shown=sel.slice(0,8);
 return shown.map(function(v){return '<span class="multi-chip">'+esc(labelOf(v))
   +'<button type="button" data-v="'+esc(v)+'" title="去掉" '
   +'onclick="multiPickRemove(this)">×</button></span>'}).join("")
  +(sel.length>shown.length?'<span class="multi-none">等 '+sel.length+' 项</span>':"")}
function multiPickHtml(id,label,items,sel,hiddenHtml,wide,disabled,extraHtml){
 items=multiNormItems(items);sel=(sel||[]).map(String);
 sel.forEach(function(v){if(!items.some(function(x){return x.v===v}))
  items.push({v:v,t:v,g:"其他"})});
 if(!window._multiPick)window._multiPick={};
 window._multiPick[id]={label:label||"选择",items:items};
 return '<div class="f'+(wide?" wide":"")+' multi-field" data-multi-wrap="'+id+'">'
  +(label?'<span>'+esc(label)+'</span>':"")+(hiddenHtml||"")
  +'<div class="multi-row"><button type="button" class="btn multi-open" '
  +'onclick="openMultiPick(\''+escJs(id)+'\')"'+(disabled?" disabled":"")
  +'>选择（已选 <b data-multi-count>'+sel.length+'</b>）</button>'
  +'<div class="multi-summary" data-multi-summary>'
  +multiSummaryHtml(items,sel)+"</div></div>"+(extraHtml||"")+"</div>"}
function pickChecks(id,label,opts,cur,wide){
 var curList=String(cur==null?"":cur).split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
 var items=multiInferGroups(id,multiNormItems(opts));
 return multiPickHtml(id,label,items,curList,
  '<input type="hidden" id="'+id+'" value="'+esc(curList.join(","))+'">',wide)}
function multiWrapSel(wrap,id){
 var hid=document.getElementById(id);
 if(hid&&hid.type==="hidden")return String(hid.value||"")
  .split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
 if(!wrap)return [];
 return [].slice.call(wrap.querySelectorAll('input[type="checkbox"]:checked'))
  .map(function(c){return c.value})}
function multiSyncWrap(wrap,id,sel){
 var cfg=(window._multiPick||{})[id]||{items:[]};
 var hid=document.getElementById(id);
 if(hid&&hid.type==="hidden")hid.value=sel.join(",");
 if(wrap){wrap.querySelectorAll('input[type="checkbox"]').forEach(function(c){
   c.checked=sel.indexOf(c.value)>=0;
   c.dispatchEvent(new Event("change",{bubbles:true}))});
  var sum=wrap.querySelector("[data-multi-summary]");
  if(sum)sum.innerHTML=multiSummaryHtml(cfg.items,sel);
  var cnt=wrap.querySelector("[data-multi-count]");
  if(cnt)cnt.textContent=sel.length;
  wrap.querySelectorAll(".mk-dish-item").forEach(function(row){
   var c=row.querySelector(".mk-b-dish");
   row.style.display=c&&c.checked?"":"none"})}
 if(id==="tb-skip-custom"&&typeof tbPreviewRefresh==="function")tbPreviewRefresh()}
function multiPickRemove(btn){
 var wrap=btn.closest("[data-multi-wrap]");if(!wrap)return;
 var id=wrap.getAttribute("data-multi-wrap");
 var sel=multiWrapSel(wrap,id).filter(function(v){return v!==btn.getAttribute("data-v")});
 multiSyncWrap(wrap,id,sel)}
function multiPickGroups(cfg){var out=[];
 cfg.items.forEach(function(it){var g=it.g||"";
  if(g&&out.indexOf(g)<0)out.push(g)});return out}
function multiPickVisible(){
 var st=window._multiPickState,cfg=window._multiPick[st.id],q=st.q.trim().toLowerCase();
 return cfg.items.filter(function(it){
  if(q)return (it.t+" "+it.v+" "+(it.g||"")).toLowerCase().indexOf(q)>=0;
  if(st.group==="全部")return true;
  return (it.g||"")===st.group})}
function openMultiPick(id){
 var cfg=(window._multiPick||{})[id];if(!cfg)return;
 var wrap=document.querySelector('[data-multi-wrap="'+id+'"]');
 var groups=multiPickGroups(cfg);
 var sel={};multiWrapSel(wrap,id).forEach(function(v){sel[v]=1});
 window._multiPickState={id:id,q:"",sel:sel,
  group:groups.length?"":"全部"};
 var mask=document.createElement("div");mask.className="multi-mask";
 mask.id="multiPickMask";
 mask.innerHTML='<div class="multi-box" role="dialog" aria-label="'+esc(cfg.label)+'">'
  +"<h2>"+esc(cfg.label)+"</h2>"
  +'<div class="multi-tools"><input type="search" id="multiPickQ" '
  +'placeholder="搜名字" aria-label="搜名字" oninput="multiPickSearch(this.value)">'
  +'<button type="button" class="btn" onclick="multiPickAll(true)">整组全选</button>'
  +'<button type="button" class="btn" onclick="multiPickAll(false)">取消整组</button></div>'
  +'<div class="multi-cats" id="multiPickCats"></div>'
  +'<div class="multi-list" id="multiPickList"></div>'
  +'<div class="multi-foot"><span class="grow" id="multiPickCount"></span>'
  +'<button type="button" class="btn" onclick="multiPickClear()">清空</button>'
  +'<button type="button" class="btn" onclick="multiPickClose()">取消</button>'
  +'<button type="button" class="btn pri big" onclick="multiPickConfirm()">确定</button>'
  +"</div></div>";
 mask.addEventListener("click",function(e){if(e.target===mask)multiPickClose()});
 document.body.appendChild(mask);
 multiPickRender();
 var q=document.getElementById("multiPickQ");if(q)q.focus()}
function multiPickRender(){
 var st=window._multiPickState;if(!st)return;
 var cfg=window._multiPick[st.id],groups=multiPickGroups(cfg);
 var cats=document.getElementById("multiPickCats");
 if(cats){cats.innerHTML=groups.length
  ?groups.map(function(g){
    var n=cfg.items.filter(function(x){return (x.g||"")===g}).length;
    return '<button type="button" class="multi-cat'
     +(!st.q&&st.group===g?" on":"")+'" data-g="'+esc(g)
     +'" onclick="multiPickGroup(this.dataset.g)">'+esc(g)
     +"（"+n+"）"+(!st.q&&st.group===g?" ▾":" ▸")+"</button>"}).join(""):"";
  cats.style.display=groups.length?"":"none"}
 var rows=multiPickVisible(),list=document.getElementById("multiPickList");
 if(list)list.innerHTML=rows.length?rows.map(function(it){
   return '<label class="multi-item"><input type="checkbox" value="'
    +esc(it.v)+'"'+(st.sel[it.v]?" checked":"")
    +' onchange="multiPickToggle(this)"><span class="grow">'+esc(it.t)
    +"</span>"+(it.g&&st.q?'<span class="muted">'+esc(it.g)+"</span>":"")
    +"</label>"}).join("")
  :'<p class="muted" style="padding:14px">'+(st.q?"没有符合的":"点分类展开选")+'</p>';
 var cnt=document.getElementById("multiPickCount");
 if(cnt)cnt.textContent="已选 "+Object.keys(st.sel).length+" 项"}
function multiPickSearch(v){window._multiPickState.q=v;multiPickRender()}
function multiPickGroup(g){var st=window._multiPickState;
 st.group=(st.group===g?"":g);st.q="";var q=document.getElementById("multiPickQ");
 if(q)q.value="";multiPickRender()}
function multiPickMax(){var st=window._multiPickState;
 var m=/最多选(\d+)个/.exec(window._multiPick[st.id].label||"");
 return m?parseInt(m[1],10):0}
function multiPickToggle(el){var st=window._multiPickState;
 if(el.checked){var max=multiPickMax();
  if(max&&Object.keys(st.sel).length>=max){el.checked=false;
   toast("最多选 "+max+" 个");return}
  st.sel[el.value]=1}
 else delete st.sel[el.value];
 var cnt=document.getElementById("multiPickCount");
 if(cnt)cnt.textContent="已选 "+Object.keys(st.sel).length+" 项"}
function multiPickAll(on){var st=window._multiPickState,max=multiPickMax();
 multiPickVisible().forEach(function(it){
  if(on){if(!max||Object.keys(st.sel).length<max)st.sel[it.v]=1}
  else delete st.sel[it.v]});multiPickRender()}
function multiPickClear(){window._multiPickState.sel={};multiPickRender()}
function multiPickClose(){var m=document.getElementById("multiPickMask");
 if(m)m.remove();window._multiPickState=null}
function multiPickConfirm(){var st=window._multiPickState;if(!st)return;
 var cfg=window._multiPick[st.id];
 var sel=cfg.items.filter(function(it){return st.sel[it.v]})
  .map(function(it){return it.v});
 Object.keys(st.sel).forEach(function(v){
  if(sel.indexOf(v)<0)sel.push(v)});
 var wrap=document.querySelector('[data-multi-wrap="'+st.id+'"]');
 multiSyncWrap(wrap,st.id,sel);multiPickClose()}
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&document.getElementById("multiPickMask")){
  e.stopPropagation();multiPickClose()}},true);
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
 /* 活动列表 */
 h+='<div class="card" id="mktList" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">活动列表</h3>'
  +'<span class="badge b-free">已启用 '+S.promos.filter(function(p){return p.on}).length+' 个 · 进行中 '+onPromos.length+' 个</span>'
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
  +'<div class="promo-grid" style="margin-top:16px">'
  +(function(){var shown=S.promos.filter(function(p){
     if(mktFilterCat!=="全部"&&promoCat(p)!==mktFilterCat)return false;
     if(mktFilterStatus==="已启用"&&!p.on)return false;
     if(mktFilterStatus==="已关闭"&&p.on)return false;
     if(mktFilterStatus==="进行中"&&!promoActiveNow(p))return false;
     return true});
    if(!shown.length)return '<p class="muted">这个分类下暂无活动，点下面活动模板一键创建。</p>';
    return shown.map(function(p){var active=promoActiveNow(p),pst=promoState(p);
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
     +"</div></div>"}).join("")})()
  +"</div></div>";
 /* 新建/编辑活动 */
 var ep=S.promos.filter(function(p){return p.id===promoEditId})[0]
  ||promoDraft||{};
 h+='<div class="card" id="mktNew" style="scroll-margin-top:175px"><h3>'
  +(promoEditId?"编辑活动 · "+esc(ep.name||"")
    :promoDraft?"复制活动 · 改好保存":"新建活动")+"</h3>"
  +promoFormHtml(ep)
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="promo-add">'
  +(promoEditId?"保存活动修改":promoDraft?"保存复制的活动":"新建并启用活动")+"</button>"
  +((promoEditId||promoDraft)?'<button class="btn big" data-act="promo-new-reset">取消</button>':"")
  +'</div></div>';
 /* 活动模板 */
 h+='<div class="card" id="mktTpl" style="scroll-margin-top:175px"><h3>活动模板 · '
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
 /* 优惠券 */
 h+='<div class="card" id="mktCoupon" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">优惠券</h3>'
  +'<span class="badge b-free">已启用 '+S.coupons.filter(function(c){return c.on}).length+' 种</span>'
  +'<span class="badge b-gray">已关闭 '+S.coupons.filter(function(c){return !c.on}).length+' 种</span>'
  +'<span class="badge">库存 '+couponStock+' 张</span>'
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
  +'<label class="f"><span>发行库存（张）</span><input id="cp-stock" type="number" placeholder="如 200" value="'+((couponDraft||{}).stock!=null?(couponDraft||{}).stock:"")+'"></label>'
  +'<label class="f"><span>有效期（天）</span><input id="cp-days" type="number" placeholder="如 30" value="'+((couponDraft||{}).days!=null?(couponDraft||{}).days:"")+'"></label>'
  +'<label class="f"><span>每人限领（张）</span><input id="cp-limit" type="number" placeholder="如 1" value="'+((couponDraft||{}).perLimit!=null?(couponDraft||{}).perLimit:"")+'"></label>'
  +'<label class="f"><span>折扣率（折，折扣券填）</span><input id="cp-rate" type="number" step="0.1" value="'+((couponDraft||{}).discountRate||0)+'"></label>'
  +'<label class="f"><span>最高抵扣（元，0不限）</span><input id="cp-maxoff" type="number" value="'+((couponDraft||{}).maxOff||0)+'"></label>'
  +'<label class="f"><span>适用菜品（菜品券选）</span><select id="cp-dish"><option value="">不限菜品</option>'
  +S.dishes.map(function(d){return '<option value="'+d.id+'"'
    +((couponDraft||{}).dishId===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>适用分类</span><select id="cp-cat"><option value="">全部分类</option>'
  +Array.from(new Set(S.dishes.map(function(d){return d.cat}).filter(Boolean)))
    .map(function(x){return "<option"+((couponDraft||{}).cat===x?" selected":"")
     +">"+esc(x)+"</option>"}).join("")+"</select></label>"
  +multiPickHtml("cp-chan-pick","适用渠道",["堂食","外卖","自提"],
    ((couponDraft||{}).channels?(couponDraft||{}).channels.split(",")
     :["堂食","外卖","自提"]),'<span style="display:none">'
    +["堂食","外卖","自提"].map(function(x){
      return '<input type="checkbox" class="cp-chan" value="'+x+'"'
       +(!(couponDraft||{}).channels
         ||(couponDraft||{}).channels.split(",").indexOf(x)>=0?" checked":"")
       +'>'}).join("")
    +"</span>")
  +'<label class="f"><span>可用时段起</span><input id="cp-tfrom" type="time" value="'+esc((couponDraft||{}).timeFrom||"")+'"></label>'
  +'<label class="f"><span>可用时段止</span><input id="cp-tto" type="time" value="'+esc((couponDraft||{}).timeTo||"")+'"></label>'
  +multiPickHtml("cp-wd-pick","可用星期",
    [["1","周一"],["2","周二"],["3","周三"],["4","周四"],["5","周五"],["6","周六"],["0","周日"]],
    ((couponDraft||{}).weekdays?(couponDraft||{}).weekdays.split(",")
     :["1","2","3","4","5","6","0"]),'<span style="display:none">'
    +[["1"],["2"],["3"],["4"],["5"],["6"],["0"]].map(function(x){
      return '<input type="checkbox" class="cp-wd" value="'+x[0]+'"'
       +(!(couponDraft||{}).weekdays
         ||(couponDraft||{}).weekdays.split(",").indexOf(x[0])>=0?" checked":"")
       +'>'}).join("")
    +"</span>",true)
  +'<label class="f"><span>每单限用（张）</span><input id="cp-perorder" type="number" value="'+((couponDraft||{}).perOrderLimit||0)+'"></label>'
  +'<label class="f"><span>领取后几天生效</span><input id="cp-delay" type="number" value="'+((couponDraft||{}).delayDays||0)+'"></label>'
  +'<label class="f"><span>过期前提醒（天）</span><input id="cp-remind" type="number" value="'+((couponDraft||{}).expireRemindDays||0)+'"></label>'
  +'<label class="f"><span>同手机号限领（张）</span><input id="cp-phonelimit" type="number" value="'+((couponDraft||{}).phoneLimit||0)+'"></label>'
  +'<label class="f"><span>售价（元，付费买券填）</span><input id="cp-price" type="number" value="'+((couponDraft||{}).price||0)+'"></label>'
  +'<label class="f"><span>限时抢券开抢时间</span><input id="cp-grab" type="datetime-local" value="'+esc((couponDraft||{}).grabStart||"")+'"></label>'
  +'<label class="f"><span>抢券每日限量（0不限）</span><input id="cp-grablimit" type="number" value="'+((couponDraft||{}).grabDailyLimit||0)+'"></label>'
  +'<label class="f wide"><span>使用说明</span><input id="cp-desc" placeholder="" value="'+esc((couponDraft||{}).desc||"")+'"></label>'
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="cp-stack"'+((couponDraft||{}).stackable===false?"":" checked")+'> 可与其他优惠叠加</label>'
  +'<label class="switch"><input type="checkbox" id="cp-refund"'+((couponDraft||{}).refundReturn===false?"":" checked")+'> 退款退券</label>'
  +'<label class="switch"><input type="checkbox" id="cp-transfer"'+((couponDraft||{}).transferable?" checked":"")+'> 可转赠</label>'
  +'<label class="switch"><input type="checkbox" id="cp-on"'+((couponDraft||{}).on?" checked":"")+'> 新建后立即启用</label></div>'
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="coupon-add">'
  +(couponDraft?(couponDraft._editId?"保存修改":"保存复制的优惠券"):"新建优惠券")+'</button>'
  +(couponDraft?'<button class="btn big" data-act="coupon-copy-cancel">'
    +(couponDraft._editId?"取消编辑":"取消复制")+'</button>':"")+'</div>'
  +'<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--line)">'
  +'<h3 style="margin:0 0 6px;font-size:18px">会员优惠券导入</h3>'
  +'<p class="muted">按手机号或会员卡号把券发到会员账户（二选一填一项即可）；找不到会员的行跳过并列出，重复导入默认跳过（预览里可改照样发）。同手机号多个会员时发给先查到的那个；手机号和卡号都填时必须对应同一会员。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px"><b>选已有优惠券发名单</b>'
  +'<select id="cimp-tpl" aria-label="选已有优惠券">'
  +(S.coupons.length?S.coupons.map(function(c){
     return '<option value="'+c.id+'">'+esc(c.type)+" · "+esc(c.name)
      +"（库存 "+(c.stock||0)+(c.on?"":" · 已关闭")+"）</option>"}).join("")
    :'<option value="">暂无优惠券，先新建</option>')
  +'</select>'
  +'<button class="btn" data-act="coupon-phones-template">下载名单模板 CSV</button>'
  +'<button class="btn teal" data-act="coupon-phones-template-xlsx">下载名单模板 Excel</button>'
  +'<label class="btn pri big">导入手机号/卡号名单（Excel/CSV）'
  +'<input type="file" id="coupon-phones-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px"><b>逐行填券信息导入</b>'
  +'<span class="muted">手机号或会员卡号二选一必填，并填优惠券名称；类型/面额/门槛/有效期至/张数选填，券名与已有券相同且不填面额时按已有券规则发。</span>'
  +'<button class="btn" data-act="coupon-import-template">下载模板 CSV</button>'
  +'<button class="btn teal" data-act="coupon-import-template-xlsx">下载模板 Excel</button>'
  +'<label class="btn pri big">导入会员优惠券（Excel/CSV）'
  +'<input type="file" id="member-coupon-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
  +'</div></div>';

 /* 券包/权益包/积分集点兑券/买券/抢券/团购/膨胀/群发/核销记录 */
 if(!S.mktExtra)S.mktExtra={};
 var mx=S.mktExtra;
 var tplOpts=function(sel){return S.coupons.filter(function(c){return c.on}).map(function(c){
  return '<option value="'+c.id+'"'+(sel===c.id?" selected":"")+'>'+esc(c.type)+" · "+esc(c.name)+"</option>"}).join("")};
 var memOpts=function(){return S.members.map(function(m){
  return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))+"（积分"+(m.points||0)+"）</option>"}).join("")};
 h+='<div class="card" id="mktCouponOps"><h3>券包 · 会员权益包</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>券包名</span><input id="pack-name" value="'+esc(mx.packName||"会员权益包")+'"></label>'
  +'<label class="f"><span>包内券1</span><select id="pack-c1">'+tplOpts(mx.packC1)+"</select></label>"
  +'<label class="f"><span>包内券2</span><select id="pack-c2"><option value="">无</option>'+tplOpts(mx.packC2)+"</select></label>"
  +'<label class="f"><span>包内券3</span><select id="pack-c3"><option value="">无</option>'+tplOpts(mx.packC3)+"</select></label>"
  +'<label class="f"><span>发给会员</span><select id="pack-member"><option value="all">全部会员</option>'+memOpts()+"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-pack-issue">整包发放</button></div>'
  +'<h3 style="margin-top:22px">积分兑券 · 集点兑券 · 付费买券 · 限时抢券</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>会员</span><select id="ex-member">'+memOpts()+"</select></label>"
  +'<label class="f"><span>兑换券</span><select id="ex-coupon">'+tplOpts(mx.exCoupon)+"</select></label>"
  +'<label class="f"><span>所需积分</span><input id="ex-points" type="number" value="'+(mx.exPoints||500)+'"></label>'
  +'<label class="f"><span>所需集点</span><input id="ex-stamps" type="number" value="'+(mx.exStamps||8)+'"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">'
  +'<button class="btn" data-act="coupon-points-exchange">积分兑券</button>'
  +'<button class="btn" data-act="coupon-stamp-exchange">集点兑券</button>'
  +'<button class="btn" data-act="coupon-buy">付费买券</button>'
  +'<button class="btn" data-act="coupon-grab">限时抢券</button></div>'
  +'<h3 style="margin-top:22px">团购活动</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>团购券</span><select id="gb-coupon">'+tplOpts(mx.gbCoupon)+"</select></label>"
  +'<label class="f"><span>售价（实收）</span><input id="gb-price" type="number" value="'+(mx.gbPrice||79)+'"></label>'
  +'<label class="f"><span>面额（抵扣）</span><input id="gb-face" type="number" value="'+(mx.gbFace||100)+'"></label>'
  +'<label class="f"><span>购买会员</span><select id="gb-member">'+memOpts()+"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="groupbuy-sell">售卖团购券</button>'
  +'<span class="badge">累计实收 '+money(mx.gbRevenue||0)+'</span>'
  +'<span class="badge">累计优惠 '+money(mx.gbOff||0)+'</span>'
  +'<span class="badge">已售 '+(mx.gbSold||0)+' 张</span></div>'
  +'<h3 style="margin-top:22px">膨胀大礼包</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>基础券</span><select id="inflate-coupon">'+tplOpts(mx.inflateCoupon)+"</select></label>"
  +'<label class="f"><span>每助力1人膨胀（元）</span><input id="inflate-step" type="number" value="'+(mx.inflateStep||5)+'"></label>'
  +'<label class="f"><span>最高膨胀到（元）</span><input id="inflate-max" type="number" value="'+(mx.inflateMax||50)+'"></label>'
  +'<label class="f"><span>领取会员</span><select id="inflate-member">'+memOpts()+"</select></label>"
  +'<label class="f"><span>已助力人数</span><input id="inflate-helpers" type="number" value="0"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-inflate">按助力发膨胀券</button></div>'
  +'<h3 style="margin-top:22px">群发礼品</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>礼品券</span><select id="gift-coupon">'+tplOpts(mx.giftCoupon)+"</select></label>"
  +'<label class="f"><span>群发人群</span><select id="gift-audience"><option value="all">全部会员</option>'
  +memberLevelsSorted().map(function(l){return '<option value="level:'+esc(l.name)+'">'+esc(l.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-gift-blast">群发礼品券</button></div>'
  +'<h3 style="margin-top:22px">限时领券 · 累计赠券 · 低价换购 · 自动加菜</h3>'
  +'<div class="mp-form">'
  +pickChecks("mx-claim-wd","限时领券星期",weekdayOpts(),mx.claimWd||"2",true)
  +'<label class="f"><span>限时领券每日限量</span><input id="mx-claim-limit" type="number" value="'+(mx.claimLimit||90)+'"></label>'
  +'<label class="f"><span>累计消费满（元）赠券</span><input id="mx-acc-th" type="number" value="'+(mx.accTh||1000)+'"></label>'
  +'<label class="f"><span>累计赠券</span><select id="mx-acc-coupon">'+tplOpts(mx.accCoupon)+"</select></label>"
  +'<label class="f"><span>低价换购菜品</span><select id="mx-swap-dish"><option value="">未设置</option>'
  +S.dishes.map(function(d){return '<option value="'+d.id+'"'+(mx.swapDish===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>换购价（元）</span><input id="mx-swap-price" type="number" value="'+(mx.swapPrice||9.9)+'"></label>'
  +'<label class="f"><span>满额可换购（元）</span><input id="mx-swap-th" type="number" value="'+(mx.swapTh||100)+'"></label>'
  +'<label class="f"><span>自动加菜</span><select id="mx-auto-dish"><option value="">未设置</option>'
  +S.dishes.map(function(d){return '<option value="'+d.id+'"'+(mx.autoDish===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>自动加菜方式</span><select id="mx-auto-mode">'
  +["按人数","按桌台"].map(function(x){return '<option'+(mx.autoMode===x?" selected":"")+">"+x+"</option>"}).join("")+"</select></label>"
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="mx-auto-reducible"'+(mx.autoReducible?" checked":"")+'> 自动加菜可减</label>'
  +'<label class="switch"><input type="checkbox" id="mx-best-coupon"'+(mx.bestCoupon!==false?" checked":"")+'> 支付自动最优核销优惠券</label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="mkt-extra-save">保存</button></div>'
  +'<h3 style="margin-top:22px">平台商家券核销</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +["美团","大众点评","抖音","快手","微信","支付宝","小红书","视频号"].map(function(x){
    return '<span class="badge b-gray">'+x+'商家券 · 未授权</span>'}).join("")
  +"</div></div>";
 /* 核销记录/过期提醒/转赠 */
 var useLog=S.couponUseLog||[];
 var expiring=[];
 S.members.forEach(function(m){(m.coupons||[]).forEach(function(c){
  if(c.used||!c.expireAt)return;
  var days=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
  if(days>=0&&days<=(c.expireRemindDays||3))
   expiring.push({m:m,c:c,days:days})})});
 h+='<div class="card" id="mktCouponLog"><div class="row"><h3 style="margin:0">优惠券核销记录</h3>'
  +'<span class="grow"></span><button class="btn" data-act="coupon-log-export">导出核销记录 CSV</button></div>'
  +(useLog.length?useLog.slice(0,30).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
      +'<div class="mp-meta"><span class="badge">'+esc(x.type||"")+"</span>"
      +'<span class="badge">'+esc(x.member)+" "+esc(maskPhone(x.phone||""))+"</span>"
      +'<span class="badge">抵 '+money(x.amount)+"</span>"
      +'<span class="badge">'+esc(x.billId||"")+"</span>"
      +'<span class="badge">'+esc(x.time)+"</span></div></div></div>"}).join("")
    :'<p class="muted">暂无核销记录</p>')
  +'<h3 style="margin-top:22px">过期提醒</h3>'
  +(expiring.length?expiring.map(function(x){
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
 if(!S.mktExtra)S.mktExtra={};
 var wx=S.mktExtra;
 h+='<div class="card" id="mktWecom"><div class="row"><h3 style="margin:0">企微运营</h3>'
  +'<span class="badge b-gray">企业微信未授权</span></div>'
  +'<div class="mp-form" style="margin-top:12px">'
  +'<label class="f"><span>企业ID</span><input id="wecom-corp" value="'+esc(wx.wecomCorp||"")+'"></label>'
  +'<label class="f"><span>应用ID</span><input id="wecom-agent" value="'+esc(wx.wecomAgent||"")+'"></label>'
  +'<label class="f"><span>客户群名称</span><input id="wecom-group" value="'+esc(wx.wecomGroup||"")+'"></label>'
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="wecom-welcome"'+(wx.wecomWelcome?" checked":"")+'> 入群欢迎语</label>'
  +'<label class="switch"><input type="checkbox" id="wecom-tag"'+(wx.wecomTag?" checked":"")+'> 消费自动打标签</label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="wecom-save">保存企微设置</button></div>'
  +'<h3 style="margin-top:22px">短信营销</h3>'
  +'<div class="mp-form">'
  +'<label class="f wide"><span>短信内容</span><input id="smsm-text" value="'+esc(wx.smsText||"")+'" placeholder=""></label>'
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
 /* 团购验券 */
 var _vlog=(S.couponVerifyLog||[]).slice();
 S.groupBuyLog.forEach(function(g){
  if(!_vlog.some(function(v){return v.code===g.code&&v.date===g.date}))
   _vlog.push({platform:g.platform,name:g.name||"",code:g.code,amount:g.amount,
    status:"已核销",unverified:!!g.unverified,source:g.source||"",date:g.date,time:g.time})});
 h+='<div class="card" id="mktGroup" style="scroll-margin-top:175px"><h3>团购验券</h3>'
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
  +(_vlog.length?_vlog.slice(0,12).map(function(g){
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
 /* 营销方案 */
 h+='<div class="card" id="mktPlan" style="scroll-margin-top:175px">'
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
 /* 效果复盘 */
 var maxUsed=Math.max(1,Math.max.apply(null,S.promos.map(function(p){return p.used||0}).concat([1])));
 var issuedAll=S.coupons.reduce(function(n,c){return n+c.issued},0);
 var usedAll=S.coupons.reduce(function(n,c){return n+c.used},0);
 h+='<div class="card" id="mktReport" style="scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0">活动效果复盘</h3><span class="grow"></span>'
  +'<button class="btn" data-act="mkt-export">导出活动报表 Excel</button></div>'
  +'<div class="kpi" style="margin-top:14px">'
  +'<div class="card"><div class="l">活动参与总次数</div><div class="v">'+usedTotal+'</div></div>'
  +'<div class="card"><div class="l">活动带动营收</div><div class="v">'+money(S.promos.reduce(function(n,p){return n+(p.revenue||0)},0))+'</div></div>'
  +'<div class="card"><div class="l">优惠券发放 / 核销</div><div class="v">'+issuedAll+" / "+usedAll+'</div>'
  +'<div class="s">核销率 '+(issuedAll?Math.round(usedAll/issuedAll*100):0)+'%</div></div>'
  +'<div class="card"><div class="l">团购累计核销</div><div class="v">'+S.groupBuyLog.length+' 单</div>'
  +'<div class="s">抵扣合计 '+money(S.groupBuyLog.reduce(function(n,g){return n+g.amount},0))+"</div></div></div>"
  +S.promos.slice().sort(function(a,b){return (b.used||0)-(a.used||0)}).slice(0,10).map(function(p){
    return '<div class="bar-row"><div class="bl">'+esc(p.name)+'</div>'
     +'<div class="bar" style="width:'+Math.max(3,Math.round((p.used||0)/maxUsed*420))+'px"></div>'
     +"<b>"+(p.used||0)+" 次</b><span class=\"muted\">营收 "+money(p.revenue||0)
     +" · 让利 "+money(p.discountTotal||0)+"</span></div>"}).join("")
  +'<h4 style="margin:20px 0 8px">全部活动效果</h4>'
  +'<div style="overflow-x:auto"><table><tr><th>活动</th><th>分类/类型</th><th>状态</th>'
  +'<th>参与</th><th>领取/发放</th><th>售卖</th><th>转化率</th><th>让利</th>'
  +'<th>带动营收</th><th>预算</th><th>剩余限量</th></tr>'
  +S.promos.map(function(p){var pst3=promoState(p);
    return "<tr><td><b>"+esc(p.name)+"</b></td><td>"+esc(promoCat(p))+" · "
     +esc(p.type)+"</td><td>"+pst3.label+"</td><td>"+(p.used||0)+"</td><td>"
     +(p.claimed||0)+"</td><td>"+(p.sold||0)+"</td><td>"
     +(p.claimed?Math.round((p.used||0)/p.claimed*100)+"%":"—")+"</td>"
     +'<td class="money">'+money(p.discountTotal||0)+"</td>"
     +'<td class="money">'+money(p.revenue||0)+"</td><td>"
     +(p.budget?money(p.budget):"不限")+"</td><td>"
     +(promoStockLeft(p)===null?"不限":promoStockLeft(p))+"</td></tr>"}).join("")
  +"</table></div></div>";
 /* 规则设置 */
 var r=S.mktRules;
 h+='<div class="card" id="mktRules" style="scroll-margin-top:175px"><h3>活动规则与渠道设置</h3>'
  +'<div class="cols"><div>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-member"'+(r.stackMember?" checked":"")+'> 活动可与会员价/等级折扣叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-coupon"'+(r.stackCoupon?" checked":"")+'> 活动可与优惠券叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-group"'+(r.stackGroup?" checked":"")+'> 活动可与团购券叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-asset"'+(r.stackAsset?" checked":"")+'> 活动与资产活动同享（券/积分/储值），关=互斥</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-dish"'+(r.stackDish?" checked":"")+'> 活动与菜品活动同享，关=互斥</label>'
  +'<label class="switch"><input type="checkbox" id="mr-budget-warn"'+(r.budgetWarn?" checked":"")+'> 预算用完提醒</label>'
  +'<label class="switch"><input type="checkbox" id="mr-auto"'+(r.autoOnline?" checked":"")+'> 按日期上下线</label>'
  +'<label class="f" style="margin-top:10px"><span>单笔活动最高减免（元）</span>'
  +'<input id="mr-maxoff" type="number" value="'+(r.maxOff||0)+'"></label>'
  +'<label class="f"><span>活动到期提醒（天）</span>'
  +'<input id="mr-remind" type="number" value="'+(r.remindDays||3)+'"></label></div>'
  +"<div>"+multiPickHtml("mr-chan-pick","投放渠道开关",MKT_CHANNELS,
    MKT_CHANNELS.filter(function(c){return S.mktChannels[c]}),
    '<span style="display:none">'+MKT_CHANNELS.map(function(c){
      return '<input type="checkbox" class="mr-chan" data-c="'+c+'" value="'+c+'"'
       +(S.mktChannels[c]?" checked":"")+">"}).join("")+"</span>")
  +"</div></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="mkt-rules-save">保存活动规则</button>'
  +'</div></div>';
 return h;
}
