/* split-deep2: modules/marketing/12-marketing.js 第2-800行 (part 1/2), 须按 loader 顺序加载, 函数体逐字未改 */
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
function __fsc103976(__fsL103975){
__fsL103975.a=([__fsL103975.c.name||"",__fsL103975.c.type||"优惠券"]);
if(__fsL103975.c.discountRate>0&&__fsL103975.c.discountRate<10)__fsL103975.a.push(__fsL103975.c.discountRate+"折"
  +(__fsL103975.c.maxOff?"，最高抵"+money(__fsL103975.c.maxOff):""));
 else __fsL103975.a.push((__fsL103975.c.threshold?"满"+__fsL103975.c.threshold+"减":"无门槛减")+(__fsL103975.c.amount||0));
__fsL103975.a.push("有效期"+(__fsL103975.c.days||30)+"天","每人限领"+(__fsL103975.c.perLimit||1)+"张",
  "同手机号限领"+(__fsL103975.c.phoneLimit||__fsL103975.c.perLimit||1)+"张",
  "每单限用"+(__fsL103975.c.perOrderLimit||1)+"张");
if(__fsL103975.c.dishName)__fsL103975.a.push("限"+__fsL103975.c.dishName);
if(__fsL103975.c.cat)__fsL103975.a.push("限"+__fsL103975.c.cat+"分类");
}
function __fsc103977(__fsL103975){
if(__fsL103975.c.channels)__fsL103975.a.push("渠道："+__fsL103975.c.channels);
if(__fsL103975.c.timeFrom||__fsL103975.c.timeTo)__fsL103975.a.push((__fsL103975.c.timeFrom||"00:00")+"-"+(__fsL103975.c.timeTo||"23:59"));
if(__fsL103975.c.weekdays)__fsL103975.a.push("周"+__fsL103975.c.weekdays.split(",")
  .map(function(d){return "日一二三四五六"[+d]}).join("、"));
if(__fsL103975.c.delayDays)__fsL103975.a.push("领取后"+__fsL103975.c.delayDays+"天生效");
if(__fsL103975.c.price)__fsL103975.a.push("售价"+money(__fsL103975.c.price));
if(__fsL103975.c.grabStart)__fsL103975.a.push(String(__fsL103975.c.grabStart).replace("T"," ")+"开抢"
  +(__fsL103975.c.grabDailyLimit?"，每日限"+__fsL103975.c.grabDailyLimit+"张":""));
__fsL103975.a.push(__fsL103975.c.stackable===false?"不可与其他优惠叠加":"可与其他优惠叠加");
if(__fsL103975.c.transferable)__fsL103975.a.push("可转赠");
__fsL103975.a.push("门店："+storeNamesOf(__fsL103975.c.storeIds));
if(__fsL103975.c.desc)__fsL103975.a.push(__fsL103975.c.desc);
return {__r:1,v:(__fsL103975.a.join(" · "))};
}
function couponRuleText(c){var __fsL103975={__this:this,__args:arguments};__fsL103975.c=c;var __hs=[__fsc103976,__fsc103977];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103975);if(__o&&__o.__r)return __o.v}}
function __fsc103979(__fsL103978){
__fsL103978.a=([(__fsL103978.pk.name||"储值套餐"),
  "充 "+(__fsL103978.pk.amt||0)+" 送 "+(__fsL103978.pk.gift||0)
  +"，到账 "+((__fsL103978.pk.amt||0)+(__fsL103978.pk.gift||0))]);
if(__fsL103978.pk.points)__fsL103978.a.push("赠积分"+__fsL103978.pk.points);
if(__fsL103978.pk.giftMode==="ratio"&&__fsL103978.pk.giftRatio)__fsL103978.a.push("按"+__fsL103978.pk.giftRatio+"%赠送");
if(__fsL103978.pk.level&&__fsL103978.pk.level!=="全部会员")__fsL103978.a.push("限"+__fsL103978.pk.level);
__fsL103978.a.push("门店："+(__fsL103978.pk.storeScope&&__fsL103978.pk.storeScope!=="全部"
  ?storeNamesOf([__fsL103978.pk.storeScope]):"全部门店")
  +(__fsL103978.pk.storeUniversal===false?"（仅本店）":"（门店通用）"));
if(__fsL103978.pk.perLimit)__fsL103978.a.push("每人限购"+__fsL103978.pk.perLimit+"次");
}
function __fsc103980(__fsL103978){
if(__fsL103978.pk.firstRechargeOnly)__fsL103978.a.push("仅首次充值");
if(__fsL103978.pk.start||__fsL103978.pk.end)__fsL103978.a.push((__fsL103978.pk.start||"即日起")+" 至 "+(__fsL103978.pk.end||"长期"));
if(__fsL103978.pk.tag)__fsL103978.a.push(__fsL103978.pk.tag);
return {__r:1,v:((S.store&&S.store.name?S.store.name+"\n":"")+__fsL103978.a.join(" · "))};
}
function packCopyText(pk){var __fsL103978={__this:this,__args:arguments};__fsL103978.pk=pk;var __hs=[__fsc103979,__fsc103980];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103978);if(__o&&__o.__r)return __o.v}}

var MKT_CHANNELS=["堂食","扫码点餐","微信小程序","美团外卖","饿了么","抖音团购","小红书","公众号","朋友圈","直播间"];
function daysFromNow(n){var d=new Date();d.setDate(d.getDate()+n);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function __fsc103984(__fsL103981){
__fsL103981.p.type=__fsL103981.p.type||"满减";
__fsL103981.p.scope=__fsL103981.p.scope||"全场";
__fsL103981.p.channel=__fsL103981.p.channel||"堂食,扫码点餐";
__fsL103981.p.start=__fsL103981.p.start||"";
__fsL103981.p.end=__fsL103981.p.end||"";
__fsL103981.p.timeFrom=__fsL103981.p.timeFrom||"";
__fsL103981.p.timeTo=__fsL103981.p.timeTo||"";
__fsL103981.p.weekdays=__fsL103981.p.weekdays||"";
__fsL103981.p.threshold=__fsL103981.p.threshold||0;
__fsL103981.p.amount=__fsL103981.p.amount||0;
__fsL103981.p.discount=__fsL103981.p.discount||0;
__fsL103981.p.cap=__fsL103981.p.cap||0;
}
function __fsc103985(__fsL103981){
__fsL103981.p.budget=__fsL103981.p.budget||0;
__fsL103981.p.perLimit=__fsL103981.p.perLimit||0;
__fsL103981.p.used=__fsL103981.p.used||0;
__fsL103981.p.claimed=__fsL103981.p.claimed||0;
__fsL103981.p.views=__fsL103981.p.views||0;
__fsL103981.p.revenue=__fsL103981.p.revenue||0;
__fsL103981.p.audience=__fsL103981.p.audience||"全部顾客";
__fsL103981.p.level=__fsL103981.p.level||"";
__fsL103981.p.tag=__fsL103981.p.tag||"";
__fsL103981.p.rfm=__fsL103981.p.rfm||"";
__fsL103981.p.dishNames=__fsL103981.p.dishNames||"";
__fsL103981.p.storeScope=__fsL103981.p.storeScope||"全部门店";
}
function __fsc103986(__fsL103981){
__fsL103981.p.code=__fsL103981.p.code||"";
__fsL103981.p.needQty=__fsL103981.p.needQty||0;
__fsL103981.p.giftName=__fsL103981.p.giftName||"";
__fsL103981.p.giftQty=__fsL103981.p.giftQty||1;
__fsL103981.p.points=__fsL103981.p.points||0;
__fsL103981.p.salePrice=__fsL103981.p.salePrice||0;
__fsL103981.p.cardUses=__fsL103981.p.cardUses||0;
__fsL103981.p.validDays=__fsL103981.p.validDays||30;
__fsL103981.p.couponThreshold=__fsL103981.p.couponThreshold||0;
__fsL103981.p.stockLimit=__fsL103981.p.stockLimit||0;
__fsL103981.p.dailyLimit=__fsL103981.p.dailyLimit||0;
__fsL103981.p.discountTotal=__fsL103981.p.discountTotal||0;
}
function __fsc103987(__fsL103981){
__fsL103981.p.sold=__fsL103981.p.sold||0;
__fsL103981.p.progress=__fsL103981.p.progress||0;
__fsL103981.p.todayUsed=__fsL103981.p.todayUsed||0;
__fsL103981.p.todayDate=__fsL103981.p.todayDate||"";
if(__fsL103981.p.stackPromo==null)__fsL103981.p.stackPromo=false;
if(__fsL103981.p.stackCoupon==null)__fsL103981.p.stackCoupon=true;
if(__fsL103981.p.stackMember==null)__fsL103981.p.stackMember=true;
if(__fsL103981.p.stackAsset==null)__fsL103981.p.stackAsset=true;
if(__fsL103981.p.stackDish==null)__fsL103981.p.stackDish=true;
if(__fsL103981.p.autoApply==null)__fsL103981.p.autoApply=false;
if(__fsL103981.p.channelStrict==null)__fsL103981.p.channelStrict=false;
if(__fsL103981.p.on==null)__fsL103981.p.on=true
}
function __fsd103983(Lup,__this,__args,p){var __fsL103981={__up:Lup,__this:__this,__args:__args};__fsL103981.p=p;var __hs=[__fsc103984,__fsc103985,__fsc103986,__fsc103987];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103981);if(__o&&__o.__r)return __o.v}}
function __fsp103982(__fsL103981){return (function (p){return __fsd103983(__fsL103981,this,arguments,p)})}
function __fsc103990(__fsL103981){
__fsL103981.c.type=__fsL103981.c.type||"满减券";
__fsL103981.c.days=__fsL103981.c.days||30;
__fsL103981.c.issued=__fsL103981.c.issued||0;
__fsL103981.c.used=__fsL103981.c.used||0;
__fsL103981.c.perLimit=__fsL103981.c.perLimit||1;
__fsL103981.c.scope=__fsL103981.c.scope||"全场";
if(__fsL103981.c.on==null)__fsL103981.c.on=true;
__fsL103981.c.stock=__fsL103981.c.stock||0;
__fsL103981.c.channels=__fsL103981.c.channels||"堂食,外卖,自提";
__fsL103981.c.perOrderLimit=__fsL103981.c.perOrderLimit||1;
if(__fsL103981.c.stackable==null)__fsL103981.c.stackable=true;
if(__fsL103981.c.refundReturn==null)__fsL103981.c.refundReturn=true;
}
function __fsc103991(__fsL103981){
__fsL103981.c.expireRemindDays=__fsL103981.c.expireRemindDays||3;
__fsL103981.c.phoneLimit=__fsL103981.c.phoneLimit||__fsL103981.c.perLimit||1
}
function __fsd103989(Lup,__this,__args,c){var __fsL103981={__up:Lup,__this:__this,__args:__args};__fsL103981.c=c;var __hs=[__fsc103990,__fsc103991];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103981);if(__o&&__o.__r)return __o.v}}
function __fsp103988(__fsL103981){return (function (c){return __fsd103989(__fsL103981,this,arguments,c)})}
function __fsc103992(__fsL103981){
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
}
function __fsc103993(__fsL103981){
if(typeof MKT_CHANNELS!=="undefined")MKT_CHANNELS.forEach(function(c){if(S.mktChannels[c]==null)S.mktChannels[c]=true});
if(!S.groupChannels)S.groupChannels=[{name:"美团团购",on:true,rate:8},{name:"抖音团购",on:true,rate:5},
  {name:"大众点评",on:true,rate:8},{name:"快手团购",on:false,rate:5},{name:"小红书团购",on:false,rate:5},{name:"微信小程序",on:true,rate:0}];
void((S.promos).forEach(__fsp103982(__fsL103981)));
void((S.coupons).forEach(__fsp103988(__fsL103981)));
if(!S._mktSeeded){S._mktSeeded=1;
  __fsL103981.seedP=([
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
   ["直播间专享满150减25","直播专享","直播间下单满150减25，限直播时段","全场","直播间,抖音团购",150,25,0,3000,false,""]]);
  __fsL103981.seedP.forEach(function(a){S.promos.push({id:uid("p"),name:a[0],type:a[1],desc:a[2],scope:a[3],
   channel:a[4],threshold:a[5],amount:a[6],discount:a[7],budget:a[8],on:a[9],weekdays:a[10],
   start:daysFromNow(0),end:daysFromNow(90),timeFrom:"",timeTo:"",cap:0,perLimit:1,
   used:0,claimed:0,views:0,revenue:0})});
  __fsL103981.seedC=([
   ["满200减30","满减券",200,30,200,30],["满300减50","满减券",300,50,100,30],
   ["生日专享券","生日券",100,20,300,15],["饮品兑换券","兑换券",0,12,200,30],
   ["外卖满35减8券","外卖券",35,8,500,15],["老客回头券","满减券",100,15,300,30],
   ["9折折扣券","折扣券",0,0,150,30],["包间专享券","满减券",500,80,50,60]]);
  __fsL103981.seedC.forEach(function(a){S.coupons.push({id:uid("c"),name:a[0],type:a[1],threshold:a[2],
   amount:a[3],stock:a[4],days:a[5],issued:0,used:0,perLimit:1,scope:"全场",on:false})});
 }
}
function __fsc103994(__fsL103981){
if(!S._seedPromoOffV1){S._seedPromoOffV1=1;
  __fsL103981._seedNames=(["工作日午市8.8折","生日赠冰粉","周末满200减40","新客立减10元","饮品第二杯半价","周三招牌菜特价","双人套餐立减30","抖音双人团购餐","外卖满35减8","评价有礼赠冰粉","老带新双方得券","开卡送满50减10券","消费满100送满100减15券","集满8点送凉菜","会员日8.8折","生日当天满100减20","一键领满100减15券","储值套餐充1000送120","500积分兑满50减10券","圈人发满100减15券","每满100减15","买招牌菜赠凉菜","凉菜3件50元","学生证8.5折","老人专享8.8折","企业团餐满500减60","消费满100抽奖","签到7天送凉菜","10次卡售价399","礼品卡面额200","限时领满150减30券"]);
  (S.promos||[]).forEach(function(x){if(__fsL103981._seedNames.indexOf(x.name)>=0
    &&!(x.used||x.claimed||x.revenue))x.on=false});
  (S.coupons||[]).forEach(function(x){if(!(x.issued||x.used)
    &&["满100减15","新客立减10","满200减30","满300减50","生日专享券","饮品兑换券","外卖满35减8券","老客回头券","9折折扣券","包间专享券"].indexOf(x.name)>=0)x.on=false});
  (S.memberPromos||[]).forEach(function(x){if(["会员日双倍积分","充值赠送","会员生日礼","积分兑换日"].indexOf(x.name)>=0)x.on=false})}
}
function __fsc103995(__fsL103981){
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
