/* split-deep2: modules/shared/01-core-state.js 第2-787行 (part 1/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 01-core-state.js：核心工具/状态/保存/模块表（原 index.html 5053-7187 行，拆分时逐字搬移，勿改顺序） */
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
/* 内容区是唯一滚动容器：回顶/保位都作用在#view，整页不再滚 */
function viewEl(){return document.getElementById("view")}
function viewTop(){var v=viewEl();if(v)v.scrollTop=0;window.scrollTo(0,0)}
(function(){var v=viewEl();if(!v)return;
 function syncViewH(){var de=document.documentElement;
  de.style.setProperty("--viewH",v.clientHeight+"px");
  var fs=parseFloat(getComputedStyle(de).getPropertyValue("--font-scale"))||1;
  var r=v.getBoundingClientRect(),cs=getComputedStyle(v);
  de.style.setProperty("--railLeft",
   ((r.left+(parseFloat(cs.paddingLeft)||0))/fs)+"px");
  de.style.setProperty("--railTop",
   ((r.top+(parseFloat(cs.paddingTop)||0))/fs)+"px")}
 syncViewH();
 if(window.ResizeObserver){var _ro=new ResizeObserver(syncViewH);
  _ro.observe(v);var _tp=document.getElementById("top");if(_tp)_ro.observe(_tp)}
 window.addEventListener("resize",syncViewH)})();
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var escJs=function(s){return String(s==null?"":s).replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/\r/g,"\\r").replace(/\n/g,"\\n").replace(/[&<>"`]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","`":"&#96;"}[c]})};
/* T555 金额统一十进制半入(按分): 先toPrecision(15)去二进制浮点尾差再移位进位,
   money/validPrice/r2/结账应收同口径, 负数按绝对值半入(远离0) */
function decRound(n,dec){dec=dec==null?2:dec;var v=+n;if(!isFinite(v))return 0;
 var sg=v<0?-1:1,a=Math.abs(v);
 return sg*Number(Math.round(Number(a.toPrecision(15)+"e"+dec))+"e-"+dec)}
var money=function(n){var dec=2;
 try{if(typeof S!=="undefined"&&S&&S.priceCfg&&S.priceCfg.decimals!==undefined)
  dec=Math.max(0,Math.min(2,parseInt(S.priceCfg.decimals,10)||0))}catch(e){}
 var v=+n;if(!isFinite(v))v=0;return ""+decRound(v,dec).toFixed(dec)};
var PRICE_MAX=999999.99; /* 单菜价格上限 */
function validPrice(v){var n=parseFloat(v);
 return isFinite(n)&&n>=0&&n<=PRICE_MAX?decRound(n,2):null}
/* split-gpt: dishPriceBad 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
var uid=function(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,9)};
var nowT=function(){var d=new Date();return d.toTimeString().slice(0,5)};
var fmtLocalDate=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
var localToday=function(){return fmtLocalDate(new Date())};
function bizDayCutoff(){try{var v=S&&S.settings&&S.settings.bizDayCutoff;return /^([01]\d|2[0-3]):[0-5]\d$/.test(v||"")?v:"00:00"}catch(e){return "00:00"}}
function bizDateOf(d){d=d?new Date(d):new Date();var cut=bizDayCutoff().split(":");
 var mins=d.getHours()*60+d.getMinutes(),cm=(+cut[0])*60+(+cut[1]);
 if(cm&&mins<cm)d.setDate(d.getDate()-1);return fmtLocalDate(d)}
function bizToday(){return bizDateOf(new Date())}
/* 营业日分钟序: 以日切为0点, 跨午夜时刻排在深夜之后(23:50交班<次日00:10, 日切04:00) */
function bizMinOf(hm){var m=/^(\d{1,2}):(\d{2})/.exec(hm||"");if(!m)return -1;
 var cut=bizDayCutoff().split(":"),cm=(+cut[0])*60+(+cut[1]);
 return ((+m[1])*60+(+m[2])-cm+1440)%1440}
/* 记录是否在交班之后: 有完整时间戳用时间戳, 旧记录用营业日分钟序 */
function afterHandover(rec,last){if(!last)return true;
 if(last.ts&&rec&&rec._u)return rec._u>last.ts;
 return bizMinOf(rec&&rec.time)>bizMinOf(last.time)}
function billBizDate(b){return b?(b.bizDate||b.date||""):""}
/* T749/T723/T750 时钟与时区守卫(单调营业日):
   - 营业日高水位 maxBizDate 只进不退(存 S.clockGuard + localStorage 双份,
     导入旧备份/清状态也压不回去; 首次以已有账单最晚营业日为底)。
     系统时间调回过去时 today() 仍返回高水位日, 新账单无法回溯到过去日期
     做账, 并弹横幅+记日志告警; 时间改回正常后自动恢复。
   - 时区变化/与设定时区不一致/中文系统偏移不是UTC+8: 横幅提示核对,
     老板确认后记 ackedTz 不再重复吵; 账单另存 ts+tzOffset 可追溯归属。 */
function clockGuardTz(){try{return (Intl.DateTimeFormat().resolvedOptions()||{}).timeZone||""}catch(e){return ""}}
function __fsc105374(__fsL105373){
__fsL105373.g=({maxBizDate:"",tz:"",ackedTz:"",offsetMin:null});
try{if(typeof S!=="undefined"&&S&&S.clockGuard&&typeof S.clockGuard==="object")
  __fsL105373.g=Object.assign(__fsL105373.g,S.clockGuard)}catch(e){}
}
function __fsc105375(__fsL105373){
try{__fsL105373.ls=(JSON.parse(localStorage.getItem("dscj_clock_guard")||"null"));
  if(__fsL105373.ls&&typeof __fsL105373.ls==="object"){
   if(__fsL105373.ls.maxBizDate&&__fsL105373.ls.maxBizDate>__fsL105373.g.maxBizDate)__fsL105373.g.maxBizDate=__fsL105373.ls.maxBizDate;
   if(!__fsL105373.g.tz&&__fsL105373.ls.tz)__fsL105373.g.tz=__fsL105373.ls.tz;
   if(!__fsL105373.g.ackedTz&&__fsL105373.ls.ackedTz)__fsL105373.g.ackedTz=__fsL105373.ls.ackedTz}}catch(e){}
}
function __fsc105376(__fsL105373){
try{if(typeof S!=="undefined"&&S&&Array.isArray(S.bills))
  S.bills.forEach(function(b){var d=billBizDate(b);
   if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>__fsL105373.g.maxBizDate)__fsL105373.g.maxBizDate=d})}catch(e){}
return {__r:1,v:(__fsL105373.g)};
}
function clockGuardLoad(){var __fsL105373={__this:this,__args:arguments};var __hs=[__fsc105374,__fsc105375,__fsc105376];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105373);if(__o&&__o.__r)return __o.v}}
function clockGuardPersist(g){
 try{if(typeof S!=="undefined"&&S)S.clockGuard=g}catch(e){}
 try{localStorage.setItem("dscj_clock_guard",JSON.stringify(g))}catch(e){}
 window._clockGuardMax=g.maxBizDate||""}
function __fsc105378(__fsL105377){
__fsL105377.g=(clockGuardLoad());__fsL105377.biz=(bizToday());__fsL105377.tz=(clockGuardTz());__fsL105377.off=(-new Date().getTimezoneOffset());__fsL105377.changed=(false);
if(!__fsL105377.g.maxBizDate||__fsL105377.biz>__fsL105377.g.maxBizDate){__fsL105377.g.maxBizDate=__fsL105377.biz;__fsL105377.changed=true}
if(!__fsL105377.g.tz&&__fsL105377.tz){__fsL105377.g.tz=__fsL105377.tz;__fsL105377.g.offsetMin=__fsL105377.off;__fsL105377.changed=true}
if(__fsL105377.changed)clockGuardPersist(__fsL105377.g);else window._clockGuardMax=__fsL105377.g.maxBizDate;
__fsL105377.rollback=(__fsL105377.biz<__fsL105377.g.maxBizDate);
__fsL105377.expected=("");
try{__fsL105377.expected=(S&&S.settings&&S.settings.expectedTz)||""}catch(e){}
__fsL105377.tzChanged=(!!(__fsL105377.tz&&__fsL105377.g.tz&&__fsL105377.tz!==__fsL105377.g.tz&&__fsL105377.tz!==__fsL105377.g.ackedTz));
}
function __fsc105379(__fsL105377){
__fsL105377.tzWrong=(!!(__fsL105377.expected&&__fsL105377.tz&&__fsL105377.tz!==__fsL105377.expected&&__fsL105377.tz!==__fsL105377.g.ackedTz));
__fsL105377.offsetSuspect=(!!(__fsL105377.tz&&__fsL105377.tz!==__fsL105377.g.ackedTz&&__fsL105377.off!==480
  &&/^zh/i.test((navigator&&navigator.language)||"")&&!__fsL105377.expected));
__fsL105377.issues=([]);
if(__fsL105377.rollback)__fsL105377.issues.push("系统日期被调回：电脑营业日 "+__fsL105377.biz
  +" 早于已记账营业日 "+__fsL105377.g.maxBizDate
  +"，新账单按 "+__fsL105377.g.maxBizDate+" 记账，不能回溯到过去日期做账。请把电脑日期改回正确日期。");
if(__fsL105377.tzChanged)__fsL105377.issues.push("电脑时区变了：原来 "+__fsL105377.g.tz+"，现在 "+__fsL105377.tz
  +"。营业日按新时区算可能跨日错归，请核对时区设置。");
if(__fsL105377.tzWrong)__fsL105377.issues.push("电脑时区 "+__fsL105377.tz+" 与店里设定时区 "+__fsL105377.expected
  +" 不一致，营业日/备份日期会偏移，请改回设定时区。");
}
function __fsc105380(__fsL105377){
if(__fsL105377.offsetSuspect&&!__fsL105377.tzChanged&&!__fsL105377.tzWrong)__fsL105377.issues.push("电脑时区是 "+__fsL105377.tz
  +"（UTC"+(__fsL105377.off>=0?"+":"")+(__fsL105377.off/60)+"），不是中国时间 UTC+8，营业日可能差一天，请核对时区设置。");
window._clockGuard={maxBizDate:__fsL105377.g.maxBizDate,bizToday:__fsL105377.biz,tz:__fsL105377.tz,offsetMin:__fsL105377.off,
  rollback:__fsL105377.rollback,tzChanged:__fsL105377.tzChanged,tzWrong:__fsL105377.tzWrong,offsetSuspect:__fsL105377.offsetSuspect,
  issues:__fsL105377.issues};
}
function __fsc105381(__fsL105377){
try{
  __fsL105377.old=(document.getElementById("clock-guard-banner"));
  if(!__fsL105377.issues.length){if(__fsL105377.old)__fsL105377.old.remove()}
  else{
   __fsL105377.b=(__fsL105377.old||document.createElement("div"));__fsL105377.b.id="clock-guard-banner";
   __fsL105377.b.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99998;background:#c93b32;color:#fff;font-weight:800;text-align:center;padding:10px 14px;font-size:16px;line-height:1.6";
   __fsL105377.b.innerHTML="⚠ "+__fsL105377.issues.map(esc).join("<br>")
    +((__fsL105377.tzChanged||__fsL105377.tzWrong||__fsL105377.offsetSuspect)
     ?' <button class="btn" data-act="clock-guard-ack">时区没错，确认使用 '+esc(__fsL105377.tz)+'</button>':"");
   if(!__fsL105377.old&&document.body)document.body.appendChild(__fsL105377.b);
   __fsL105377.key=(__fsL105377.issues.join("|"));
   if(window._clockGuardLogged!==__fsL105377.key){window._clockGuardLogged=__fsL105377.key;
    if(typeof log==="function")log("时钟/时区告警",__fsL105377.key);
    if(typeof save==="function")save()}}
 }catch(e){}
return {__r:1,v:(window._clockGuard)};
}
function clockGuardCheck(){var __fsL105377={__this:this,__args:arguments};var __hs=[__fsc105378,__fsc105379,__fsc105380,__fsc105381];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105377);if(__o&&__o.__r)return __o.v}}
function clockGuardAckTz(){
 var g=clockGuardLoad(),tz=clockGuardTz();
 g.tz=tz;g.ackedTz=tz;g.offsetMin=-new Date().getTimezoneOffset();
 try{if(S&&S.settings)S.settings.expectedTz=tz}catch(e){}
 clockGuardPersist(g);
 if(typeof log==="function")log("时区确认","老板确认使用时区 "+tz);
 if(typeof save==="function")save();
 return clockGuardCheck()}
var today=function(){var b=bizToday();
 if(window._clockGuardMax===undefined){try{clockGuardPersist(clockGuardLoad())}catch(e){window._clockGuardMax=""}}
 var m=window._clockGuardMax||"";return m>b?m:b};
try{setTimeout(function(){clockGuardCheck()},800);
 setInterval(function(){clockGuardCheck()},60000)}catch(e){}
var inTimeWindow=function(hm,from,to){if(!from&&!to)return true;if(from&&to){return from<=to?(hm>=from&&hm<to):(hm>=from||hm<to)}return from?hm>=from:hm<to};

/* 会员等级默认：门槛=累计消费（元），折扣=结账折扣百分数（95=9.5折），积分倍数 */
function defaultMemberLevels(){return[
 {id:"lv1",name:"普通",threshold:0,discount:100,pointsRate:1,perk:"会员价 · 消费积分 · 新会员券"},
 {id:"lv2",name:"银卡",threshold:1000,discount:95,pointsRate:1.2,perk:"9.5折 · 1.2倍积分 · 生日赠冰粉"},
 {id:"lv3",name:"金卡",threshold:3000,discount:90,pointsRate:1.5,perk:"9折 · 1.5倍积分 · 生日礼 · 优先订包间"},
 {id:"lv4",name:"钻石",threshold:8000,discount:85,pointsRate:2,perk:"8.5折 · 双倍积分 · 专属客服 · 包间优先"}]}
/* 会员活动默认模板：amt=满额/充值额，gift=赠送/抵扣金额 */
function defaultMemberPromos(){return[
 {id:uid("mp"),name:"会员日双倍积分",type:"会员日双倍积分",level:"全部会员",start:"",end:"",amt:0,gift:0,
  desc:"活动开启期间会员消费积分翻倍，结账自动计算",on:false},
 {id:uid("mp"),name:"充值赠送",type:"充值赠送",level:"全部会员",start:"",end:"",amt:500,gift:50,
  desc:"充500送50，充1000送100，充值时自动到账余额",on:false},
 {id:uid("mp"),name:"会员生日礼",type:"生日礼",level:"全部会员",start:"",end:"",amt:0,gift:0,
  desc:"会员生日当天到店赠冰粉一份，银卡以上再赠长寿面",on:false},
 {id:uid("mp"),name:"老会员回头券",type:"发券活动",level:"全部会员",start:"",end:"",amt:100,gift:15,
  desc:"给会员发满100减15回头券，点「发给适用会员」直接到账",on:false},
 {id:uid("mp"),name:"金卡专享满减",type:"会员专享满减",level:"金卡",start:"",end:"",amt:200,gift:30,
  desc:"金卡会员满200减30，结账选会员自动抵扣",on:false},
 {id:uid("mp"),name:"积分兑换日",type:"积分兑换日",level:"全部会员",start:"",end:"",amt:100,gift:10,
  desc:"100积分兑换10元余额，在会员列表点「积分兑换」",on:false}]}
function newCardNo(){/* 六位纯数字100001起顺序递增(老公2026-12-21定) */
 var max=100000,used={};
 (S.members||[]).forEach(function(m){var c=String(m.cardNo||"");used[c]=1;
  if(/^\d{6}$/.test(c)){var v=parseInt(c,10);if(v>max)max=v}});
 var n=String(max+1);
 while(used[n])n=String(parseInt(n,10)+1);
 return n}
function normalizeCardNos(){/* 已有HY卡号按顺序重排六位数字100001起不重复;商家手填别动 */
 if(!Array.isArray(S.members))return;
 var used={},next=100001;
 S.members.forEach(function(m){var c=String(m.cardNo||"");
  if(c&&!/^HY\d+$/.test(c))used[c]=1});
 S.members.forEach(function(m){var c=String(m.cardNo||"");
  if(!/^HY\d+$/.test(c))return;
  while(used[String(next)])next++;
  m.cardNo=String(next);used[m.cardNo]=1;next++})}
function pxSync(){var t=($("#px-type")||{}).value;
 [["coupon","px-row-coupon"],["dish","px-row-dish"],["gift","px-row-gift"],["gift","px-row-pay"]]
 .forEach(function(r){var el=document.getElementById(r[1]);
  if(el)el.style.display=(t===r[0]?"":"none")})}
function __fsc105385(__fsL105382){
if(__fsL105382.m.giftBalance==null||__fsL105382.m.giftBalance<0)__fsL105382.m.giftBalance=0;
if(__fsL105382.m.giftBalance>__fsL105382.m.balance)__fsL105382.m.giftBalance=__fsL105382.m.balance;
if(__fsL105382.m.totalSpent==null)__fsL105382.m.totalSpent=__fsL105382.m.points||0;
if(!__fsL105382.m.cardNo)__fsL105382.m.cardNo=newCardNo();
if(!__fsL105382.m.cardStatus)__fsL105382.m.cardStatus="正常";
if(__fsL105382.m.birthday==null)__fsL105382.m.birthday="";
if(!Array.isArray(__fsL105382.m.coupons)){__fsL105382.m.coupons=[];
   if(__fsL105382.m.coupon)__fsL105382.m.coupons.push({id:uid("mc"),name:__fsL105382.m.coupon.name,amount:__fsL105382.m.coupon.amount,
    threshold:__fsL105382.m.coupon.threshold,used:!!__fsL105382.m.coupon.used,issuedAt:__fsL105382.m.joinedAt||"",source:"入会赠送"})}
}
function __fsc105386(__fsL105382){
__fsL105382.m.coupon=__fsL105382.m.coupons.filter(function(c){return !c.used})[0]||__fsL105382.m.coupons[0]||null;
if(!S.memberLevels.some(function(l){return l.name===__fsL105382.m.level}))
    __fsL105382.m.level=S.memberLevels.slice().sort(function(a,b){return a.threshold-b.threshold})[0].name;
if(!Array.isArray(__fsL105382.m.tags))__fsL105382.m.tags=[];
if(!Array.isArray(__fsL105382.m.cards))__fsL105382.m.cards=[];
__fsL105382.m.cardType=__fsL105382.m.cardType||"个人卡";
__fsL105382.m.company=__fsL105382.m.company||"";
if(!Array.isArray(__fsL105382.m.familyPhones))__fsL105382.m.familyPhones=String(__fsL105382.m.familyPhones||"").split(/[,，、\s]+/).filter(Boolean);
__fsL105382.m.blacklist=!!__fsL105382.m.blacklist;
__fsL105382.m.blackReason=__fsL105382.m.blackReason||"";
__fsL105382.m.source=__fsL105382.m.source||"";
}
function __fsc105387(__fsL105382){
__fsL105382.m.levelSince=__fsL105382.m.levelSince||__fsL105382.m.joinedAt||"";
__fsL105382.m.levelExpireAt=__fsL105382.m.levelExpireAt||"";
__fsL105382.m.keepLevelUntil=__fsL105382.m.keepLevelUntil||"";
__fsL105382.m.gender=__fsL105382.m.gender||"";
__fsL105382.m.note=__fsL105382.m.note||"";
__fsL105382.m.address=__fsL105382.m.address||"";
if(__fsL105382.m.growth==null)__fsL105382.m.growth=0;
__fsL105382.m.pointsExpireAt=__fsL105382.m.pointsExpireAt||"";
if(!Array.isArray(__fsL105382.m.pointsBatches))__fsL105382.m.pointsBatches=[];
if(!__fsL105382.m.stamps)__fsL105382.m.stamps={};
if(!__fsL105382.m.promoCounts)__fsL105382.m.promoCounts={};
}
function __fsc105388(__fsL105382){
if(!__fsL105382.m.promoProgress)__fsL105382.m.promoProgress={};
if(!__fsL105382.m.promoDone)__fsL105382.m.promoDone={}
}
function __fsd105384(Lup,__this,__args,m){var __fsL105382={__up:Lup,__this:__this,__args:__args};__fsL105382.m=m;var __hs=[__fsc105385,__fsc105386,__fsc105387,__fsc105388];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105382);if(__o&&__o.__r)return __o.v}}
function __fsp105383(__fsL105382){return (function (m){return __fsd105384(__fsL105382,this,arguments,m)})}
function __fsc105389(__fsL105382){
if(!Array.isArray(S.memberLevels)||!S.memberLevels.length)S.memberLevels=defaultMemberLevels();
if(!Array.isArray(S.memberPromos))S.memberPromos=defaultMemberPromos();
if(!S.memberRules)S.memberRules={autoUpgrade:true};
if(!S.memberRules.priceMode)S.memberRules.priceMode="both";
if(!S.memberRules.pointsExchange)S.memberRules.pointsExchange=100;
if(!S.memberRules.pointsExchangeAmt)S.memberRules.pointsExchangeAmt=10;
__fsL105382._mr=({downgradeMode:"keep",levelValidDays:365,keepDays:30,
  pointsValidDays:0,pointsWarnDays:30,crossStore:true,
  ptsExBalance:true,ptsExCoupon:true,ptsExDish:true,ptsExGift:true,
  ptsExMin:0,ptsExDailyTimes:0,ptsExDailyPoints:0,ptsDishPerYuan:10,
  blacklistBlock:true,wakeDays:30,wakeCouponAmt:15,wakeCouponTh:100});
Object.keys(__fsL105382._mr).forEach(function(k){
  if(S.memberRules[k]==null)S.memberRules[k]=__fsL105382._mr[k]});
if(!Array.isArray(S.rechargePacks)||!S.rechargePacks.length)
  S.rechargePacks=[{id:uid("pk"),amt:200,gift:10,points:200,on:true},
   {id:uid("pk"),amt:500,gift:50,points:500,on:true},
   {id:uid("pk"),amt:1000,gift:120,points:1000,on:true},
   {id:uid("pk"),amt:2000,gift:300,points:2000,on:true}];
if(!Array.isArray(S.memberTags)||!S.memberTags.length)
  S.memberTags=["高价值","常客","新客","沉睡","学生","老人","企业","家庭","生日月","储值会员"];
}
function __fsc105390(__fsL105382){
if(!Array.isArray(S.memberCardSchemes)||!S.memberCardSchemes.length)
  S.memberCardSchemes=[{id:uid("sc"),name:"免费入会方案",
   level:S.memberLevels.slice().sort(function(a,b){return a.threshold-b.threshold})[0].name,
   price:0,giftCoupon:(S.store&&S.store.joinCoupon)||10,
   giftThreshold:(S.store&&S.store.joinCouponThreshold)||50,
   giftPoints:(S.store&&S.store.joinPoints)||100,giftBalance:0,on:true}];
if(!Array.isArray(S.memberLedger))S.memberLedger=[];
if(!Array.isArray(S.memberLedgerArchive))S.memberLedgerArchive=[];
if(!Array.isArray(S.pointsGifts))S.pointsGifts=[
  {id:uid("pg"),name:"酸梅汤",points:200,cash:0,stock:50,perLimit:2,on:true},
  {id:uid("pg"),name:"凉菜拼盘",points:500,cash:5,stock:20,perLimit:1,on:true}];
if(!Array.isArray(S.smsQueue))S.smsQueue=[];
normalizeCardNos();
void((S.members).forEach(__fsp105383(__fsL105382)));
}
function ensureMemberCfg(){var __fsL105382={__this:this,__args:arguments};var __hs=[__fsc105389,__fsc105390];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105382);if(__o&&__o.__r)return __o.v}}
/* 流水超限归档不删: 内存留最新30000条(与db大数据上限一致),
   更旧的整批移入 memberLedgerArchive 持久保存, 对账/举证可查全量。
   db层 big_ledger 同样只增不删(见db.js indexBig)。 */
function ledgerArchiveOverflow(arrKey,archKey,cap){
 var arr=S[arrKey];if(!Array.isArray(arr)||arr.length<=cap)return;
 var over=arr.splice(cap);
 if(!Array.isArray(S[archKey]))S[archKey]=[];
 var seen={};S[archKey].forEach(function(x){if(x&&x.id!=null)seen[x.id]=1});
 over.reverse().forEach(function(x){
  if(x&&x.id!=null&&seen[x.id])return;
  if(x&&x.id!=null)seen[x.id]=1;S[archKey].push(x)})}
/* 会员流水全量(主表+归档, 按id去重): 报表/详情/对账读全量,
   只读主表会在超30000条后漏掉归档历史。 */
function allMemberLedger(){
 var seen={},out=[];
 (S.memberLedger||[]).concat(S.memberLedgerArchive||[]).forEach(function(x){
  if(!x)return;
  if(x.id!=null){if(seen[x.id])return;seen[x.id]=1}
  out.push(x)});
 return out}
/* 历史保留归档不删(审计新51-53): 主表留最新, 超限整批移归档,
   报表/恢复读 主表+归档 全量。归档按时间正序追加。 */
function archiveOverflow(arrKey,archKey,cap){
 var arr=S[arrKey];if(!Array.isArray(arr)||arr.length<=cap)return 0;
 var over=arr.splice(cap);
 if(!Array.isArray(S[archKey]))S[archKey]=[];
 var seen={};S[archKey].forEach(function(x){if(x&&x.id!=null)seen[x.id]=1});
 var moved=0;
 over.reverse().forEach(function(x){
  if(x&&x.id!=null&&seen[x.id])return;
  if(x&&x.id!=null)seen[x.id]=1;S[archKey].push(x);moved++});
 return moved}
function archiveAll(arrKey,archKey){
 /* 主表新->旧 + 归档(正序)倒过来 = 全量新->旧 */
 return (S[arrKey]||[]).concat((S[archKey]||[]).slice().reverse())}
function handoversAll(){return archiveAll("handovers","handoversArchive")}
function logsAll(){return archiveAll("logs","logsArchive")}
function payRecordsAll(){return archiveAll("payRecords","payRecordsArchive")}
/* T778 积分批次: 每批 {id,pts,remain,earnedAt,expireAt,source};
   消费 FIFO 先扣最早到期批次, 过期只清到期批次, 不再单到期日全量清零。
   约定: 调用方先改 m.points 再记流水(pointsAfter=m.points), 故流水入口
   用 m.points-points 还原变动前余额与批次对账; 无批次的老积分合成
   「历史积分」批次(到期日沿用旧 pointsExpireAt), 不丢不重。 */
function pointsBatchSum(m){return (m.pointsBatches||[]).reduce(function(a,b){
 return a+(+b.remain||0)},0)}
function pointsBatchSort(m){(m.pointsBatches||[]).sort(function(a,b){
 var ea=a.expireAt||"9999-12-31",eb=b.expireAt||"9999-12-31";
 if(ea!==eb)return ea<eb?-1:1;
 return String(a.earnedAt||"")<String(b.earnedAt||"")?-1:1})}
function pointsBatchConsume(m,n){ /* FIFO 扣 n 分, 返回实扣 */
 pointsBatchSort(m);var left=n,taken=0;
 (m.pointsBatches||[]).forEach(function(b){
  if(left<=0||!(+b.remain>0))return;
  var t=Math.min(+b.remain,left);b.remain-=t;left-=t;taken+=t});
 m.pointsBatches=(m.pointsBatches||[]).filter(function(b){return +b.remain>0});
 return taken}
function pointsBatchReconcile(m,target){ /* 批次合计对齐 target(变动前余额) */
 if(!Array.isArray(m.pointsBatches))m.pointsBatches=[];
 m.pointsBatches=m.pointsBatches.filter(function(b){
  return b&&typeof b==="object"&&+b.remain>0});
 var sum=pointsBatchSum(m);
 if(target>sum)m.pointsBatches.unshift({id:uid("pb"),pts:target-sum,
  remain:target-sum,earnedAt:"",expireAt:m.pointsExpireAt||"",source:"历史积分"});
 else if(sum>target)pointsBatchConsume(m,sum-target);
 pointsBatchSort(m)}
function pointsBatchRefreshExpire(m){ /* pointsExpireAt=最早到期批次(显示兼容) */
 var ex=(m.pointsBatches||[]).filter(function(b){return +b.remain>0&&b.expireAt})
  .map(function(b){return b.expireAt}).sort();
 m.pointsExpireAt=ex[0]||""}
function __fsc105392(__fsL105391){
ensureMemberCfg();
if(__fsL105391.amount||__fsL105391.points)__fsL105391.m._balAt=Date.now();
if(__fsL105391.points&&__fsL105391.type!=="积分过期")
  pointsBatchReconcile(__fsL105391.m,Math.max(0,(+__fsL105391.m.points||0)-__fsL105391.points));
if(__fsL105391.points>0&&(__fsL105391.m.pointsDebt||0)>0&&__fsL105391.type!=="积分过期"){
  __fsL105391._debtOff=(Math.min(__fsL105391.m.pointsDebt,__fsL105391.points));
  __fsL105391.m.pointsDebt-=__fsL105391._debtOff;
  __fsL105391.m.points=Math.max(0,(__fsL105391.m.points||0)-__fsL105391._debtOff);
  __fsL105391.points-=__fsL105391._debtOff;
  __fsL105391.note=(__fsL105391.note||"")+" · 欠分抵扣 "+__fsL105391._debtOff
   +(__fsL105391.m.pointsDebt>0?" 仍欠 "+__fsL105391.m.pointsDebt:"")}
}
function __fsc105393(__fsL105391){
if(__fsL105391.points>0){
  __fsL105391._vd=(S.memberRules&&S.memberRules.pointsValidDays>0
   ?S.memberRules.pointsValidDays:0);
  if(!Array.isArray(__fsL105391.m.pointsBatches))__fsL105391.m.pointsBatches=[];
  __fsL105391.m.pointsBatches.push({id:uid("pb"),pts:__fsL105391.points,remain:__fsL105391.points,
   earnedAt:localToday(),expireAt:__fsL105391._vd?couponDatePlus(__fsL105391._vd):"",source:__fsL105391.type||""});
  pointsBatchSort(__fsL105391.m)}
 else if(__fsL105391.points<0&&__fsL105391.type!=="积分过期")pointsBatchConsume(__fsL105391.m,-__fsL105391.points);
if(__fsL105391.points)pointsBatchRefreshExpire(__fsL105391.m);
__fsL105391._entry=({id:uid("ml"),time:today()+" "+nowT(),memberId:__fsL105391.m.id,
  name:__fsL105391.m.name,phone:__fsL105391.m.phone,type:__fsL105391.type,amount:__fsL105391.amount||0,points:__fsL105391.points||0,note:__fsL105391.note||"",
  storeId:S.currentStoreId,homeStoreId:__fsL105391.m.storeId||"",
  balanceAfter:__fsL105391.m.balance,pointsAfter:__fsL105391.m.points});
S.memberLedger.unshift(__fsL105391._entry);
ledgerArchiveOverflow("memberLedger","memberLedgerArchive",30000);
return {__r:1,v:(__fsL105391._entry)};
}
function memberLedger(m,type,amount,points,note){var __fsL105391={__this:this,__args:arguments};__fsL105391.m=m;__fsL105391.type=type;__fsL105391.amount=amount;__fsL105391.points=points;__fsL105391.note=note;var __hs=[__fsc105392,__fsc105393];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105391);if(__o&&__o.__r)return __o.v}}
/* 会员历史归属只认 memberId: 删除后同手机号重开卡是新 id,
   旧账单/流水不串给新会员。无 memberId 的老数据只认
   手机号且日期不早于开卡日, 开卡前同号历史不继承。 */
function memberOwnsLedger(m,x){
 if(!m||!x)return false;
 if(x.memberId)return x.memberId===m.id;
 if(!x.phone||x.phone!==m.phone)return false;
 var d=String(x.time||"").slice(0,10),j=String(m.joinedAt||"").slice(0,10);
 return !j||!d||d>=j}
function memberOwnsBill(m,b){
 if(!m||!b)return false;
 if(b.memberId)return b.memberId===m.id;
 if(!b.memberPhone||b.memberPhone!==m.phone)return false;
 var d=String(b.date||"").slice(0,10),j=String(m.joinedAt||"").slice(0,10);
 return !j||!d||d>=j}
/* 会员累计消费以账单为准（种子 totalSpent 与账单脱节，不再拿来显示） */
function memberSpentBills(m){
 if(!m)return 0;
 return Math.round((S.bills||[]).filter(function(b){
  return memberOwnsBill(m,b)&&!b.voided})
  .reduce(function(a,b){return a+(b.paid||0)},0)*100)/100}
function memberDeleteBlock(m){
 if(!m)return "会员不存在";
 var owed=(S.bills||[]).filter(function(b){return memberOwnsBill(m,b)&&!b.voided})
  .reduce(function(a,b){return a+(typeof creditOwedOf==="function"?creditOwedOf(b):0)},0);
 if((+m.balance||0)>0.005)return "余额 "+money(m.balance)+" 未清，先退余额再删除";
 if((+m.pointsDebt||0)>0)return "欠积分 "+m.pointsDebt+" 未清，不能删除";
 if(owed>0.005)return "挂账欠款 "+money(owed)+" 未还清，不能删除";
 return ""}
/* 储值套餐退款: 退现金本金 R, 赠送余额按套餐规则扣回。
   余额总扣减 = R + 赠送扣回, 流水记总扣减, 账实一致;
   只减 R 并把 giftBalance 清零会把赠送变成本金继续花。 */
function rechargeRefundCalc(m,refundAmt){
 var balance=+m.balance||0,gift=Math.min(balance,Math.max(0,+m.giftBalance||0));
 var principal=Math.round((balance-gift)*100)/100;
 var R=Math.max(0,Math.round((+refundAmt||0)*100)/100);
 var rule=m.lastPackRefundRule||"proportional",claw=0;
 if(rule==="deduct")claw=Math.min(gift,R);
 else if(rule==="proportional"&&principal>0)
  claw=Math.round(gift*Math.min(1,R/principal)*100)/100;
 claw=Math.min(gift,Math.round(claw*100)/100);
 return{cash:R,giftClaw:claw,principalBefore:principal,
  balanceAfter:Math.round((balance-R-claw)*100)/100,
  giftAfter:Math.round((gift-claw)*100)/100,rule:rule}}
/* 兑券前先算可发张数(库存/每人限领/同手机号限领三者最小),
   不够整单不发, 不出现发1张扣0分免费得券 */
/* 储值退款按原笔核销: 必须选原充值流水, 按原笔套餐规则扣赠送,
   累计已退本金不得超原笔本金, 活动奖励(赠余额/赠积分/赠券/返现佣金)
   按累计退款比例关联回收。多次充值不套最近套餐规则。 */
function rechargeLedgerEntries(m){
 return allMemberLedger()
  .filter(function(x){return x&&x.type==="储值"&&x.memberId===m.id
   &&(+x.amount||0)>0})}
function __fsc105395(__fsL105394){
ensureMemberCfg();
__fsL105394.all=(allMemberLedger());
__fsL105394.entry=(__fsL105394.all.filter(function(x){return x.id===__fsL105394.ledgerId})[0]);
if(!__fsL105394.entry||__fsL105394.entry.type!=="储值"||__fsL105394.entry.memberId!==__fsL105394.m.id)
  return {__r:1,v:({ok:false,error:"先选原充值流水再退款"})};
__fsL105394.orig=(+__fsL105394.entry.amount||0);
__fsL105394.already=(+__fsL105394.entry.refundedPrincipal||0);
__fsL105394.R=(Math.round((+__fsL105394.refundAmt||0)*100)/100);
if(__fsL105394.R<=0)return {__r:1,v:({ok:false,error:"填退款本金"})};
if(__fsL105394.already+__fsL105394.R>__fsL105394.orig+0.001)
  return {__r:1,v:({ok:false,error:"累计退款超原笔本金：原充 "+money(__fsL105394.orig)
   +" 已退 "+money(__fsL105394.already)+" 最多再退 "+money(Math.max(0,__fsL105394.orig-__fsL105394.already))})};
__fsL105394.pend=(__fsL105394.entry.pendingId?rechargePendingList().filter(function(p){
  return p.id===__fsL105394.entry.pendingId})[0]:null);
__fsL105394.giftOrig=(__fsL105394.entry.giftAmt!=null?+__fsL105394.entry.giftAmt:(__fsL105394.pend?+__fsL105394.pend.gift||0:0));
}
function __fsc105396(__fsL105394){
__fsL105394.rule=(__fsL105394.entry.refundRule||(__fsL105394.pend&&__fsL105394.pend.refundRule)
  ||__fsL105394.m.lastPackRefundRule||"proportional");
__fsL105394.cumR=(Math.round((__fsL105394.already+__fsL105394.R)*100)/100);
__fsL105394.giftTarget=(__fsL105394.rule==="keep"?0:__fsL105394.rule==="proportional"
  ?Math.round(__fsL105394.giftOrig*__fsL105394.cumR/__fsL105394.orig*100)/100
  :Math.min(__fsL105394.giftOrig,__fsL105394.cumR));
__fsL105394.giftClaw=(Math.max(0,Math.round(
  (__fsL105394.giftTarget-(+__fsL105394.entry.giftClawed||0))*100)/100));
__fsL105394.giftClaw=Math.min(__fsL105394.giftClaw,Math.max(0,+__fsL105394.m.giftBalance||0));
__fsL105394.balAfter=(Math.round(((+__fsL105394.m.balance||0)-__fsL105394.R-__fsL105394.giftClaw)*100)/100);
if(__fsL105394.balAfter<0)return {__r:1,v:({ok:false,error:"余额不足：退本金 "+money(__fsL105394.R)
  +" 赠送扣回 "+money(__fsL105394.giftClaw)+" 超当前余额 "+money(__fsL105394.m.balance)})};
__fsL105394.ratio=(__fsL105394.orig>0?__fsL105394.cumR/__fsL105394.orig:0);__fsL105394.grantBal=(0);__fsL105394.grantPts=(0);__fsL105394.grantPlan=([]);
}
function __fsc105397(__fsL105394){
(__fsL105394.entry.grantLedgerIds||[]).forEach(function(gid){
  var g=__fsL105394.all.filter(function(x){return x.id===gid})[0];
  if(!g||g.type==="储值"||g.type==="储值赠送")return;
  var amtTgt=(+g.amount||0)>0?Math.round(g.amount*__fsL105394.ratio*100)/100:0;
  var ptsTgt=(+g.points||0)>0?Math.floor(g.points*__fsL105394.ratio):0;
  var amtDelta=Math.max(0,Math.round((amtTgt-(+g._recoveredAmt||0))*100)/100);
  var ptsDelta=Math.max(0,ptsTgt-(+g._recoveredPts||0));
  if(amtDelta>0||ptsDelta>0)__fsL105394.grantPlan.push(
   {g:g,amt:amtDelta,pts:ptsDelta,amtTgt:amtTgt,ptsTgt:ptsTgt})});
__fsL105394.ptsOrig=(+__fsL105394.entry.points||0);
__fsL105394.ptsTarget=(Math.floor(__fsL105394.ptsOrig*__fsL105394.ratio));
__fsL105394.ptsClaw=(Math.max(0,__fsL105394.ptsTarget-(+__fsL105394.entry._ptsClawed||0)));
__fsL105394.m.balance=__fsL105394.balAfter;
}
function __fsc105398(__fsL105394){
__fsL105394.m.giftBalance=Math.max(0,Math.round(((+__fsL105394.m.giftBalance||0)-__fsL105394.giftClaw)*100)/100);
if(__fsL105394.m.giftBalance>__fsL105394.m.balance)__fsL105394.m.giftBalance=__fsL105394.m.balance;
__fsL105394.entry.refundedPrincipal=__fsL105394.cumR;
__fsL105394.entry.giftClawed=Math.round(((+__fsL105394.entry.giftClawed||0)+__fsL105394.giftClaw)*100)/100;
__fsL105394.entry._ptsClawed=(+__fsL105394.entry._ptsClawed||0)+__fsL105394.ptsClaw;
memberLedger(__fsL105394.m,"储值退款",-Math.round((__fsL105394.R+__fsL105394.giftClaw)*100)/100,0,
  (__fsL105394.note||"储值退款")+" · 原流水 "+__fsL105394.entry.id+" 原充 "+money(__fsL105394.orig)
  +" 累计已退 "+money(__fsL105394.cumR)
  +(__fsL105394.giftClaw>0?" 赠送扣回 "+money(__fsL105394.giftClaw):"")
  +" · "+money(__fsL105394.balAfter+__fsL105394.R+__fsL105394.giftClaw)+" → "+money(__fsL105394.balAfter));
if(__fsL105394.ptsClaw>0){
  __fsL105394.havePts=(+__fsL105394.m.points||0);__fsL105394.takePts=(Math.min(__fsL105394.havePts,__fsL105394.ptsClaw));
  __fsL105394.m.points=__fsL105394.havePts-__fsL105394.takePts;
  if(__fsL105394.ptsClaw>__fsL105394.takePts)__fsL105394.m.pointsDebt=(__fsL105394.m.pointsDebt||0)+(__fsL105394.ptsClaw-__fsL105394.takePts);
  __fsL105394.grantPts+=__fsL105394.ptsClaw;
  memberLedger(__fsL105394.m,"储值赠积分回收",0,-__fsL105394.ptsClaw,
   "原流水 "+__fsL105394.entry.id+" 退款回收赠送积分")}
}
function __fsc105399(__fsL105394){
__fsL105394.grantPlan.forEach(function(plan){
  var g=plan.g,gm=memberById(g.memberId)||__fsL105394.m;
  g._recoveredAmt=plan.amtTgt;g._recoveredPts=plan.ptsTgt;
  if(plan.amt>0){
   var takeBal=Math.min(Math.max(0,+gm.balance||0),plan.amt);
   gm.balance=Math.round(((+gm.balance||0)-takeBal)*100)/100;
   gm.giftBalance=Math.max(0,Math.min(gm.balance,
    Math.round(((+gm.giftBalance||0)-takeBal)*100)/100));
   __fsL105394.grantBal=Math.round((__fsL105394.grantBal+takeBal)*100)/100;
   memberLedger(gm,"活动奖励回收",-plan.amt,0,
    g.type+" · 原流水 "+__fsL105394.entry.id+" 退款回收"
    +(takeBal<plan.amt?"（余额已花掉，少回收 "
      +money(plan.amt-takeBal)+" 记账）":""))}
  if(plan.pts>0){
   var hp=+gm.points||0,tp=Math.min(hp,plan.pts);
   gm.points=hp-tp;
   if(plan.pts>tp)gm.pointsDebt=(gm.pointsDebt||0)+(plan.pts-tp);
   __fsL105394.grantPts+=plan.pts;
   memberLedger(gm,"活动奖励回收",0,-plan.pts,
    g.type+" · 原流水 "+__fsL105394.entry.id+" 退款回收积分")}});
__fsL105394.couponRecovered=(0);
}
function __fsc105400(__fsL105394){
if(__fsL105394.cumR>=__fsL105394.orig-0.001){
  (__fsL105394.entry.grantCouponIds||[]).forEach(function(cid){
   var c=(__fsL105394.m.coupons||[]).filter(function(x){return x.id===cid})[0];
   if(c&&!c.used){
    __fsL105394.m.coupons=__fsL105394.m.coupons.filter(function(x){return x.id!==cid});
    __fsL105394.couponRecovered++;
    memberLedger(__fsL105394.m,"赠券回收",0,0,c.name+" · 原流水 "+__fsL105394.entry.id+" 全额退款回收")}
   else if(c&&c.used)
    memberLedger(__fsL105394.m,"赠券已用",0,0,c.name+" · 原流水 "+__fsL105394.entry.id+" 已使用无法回收，记账")});
  if(__fsL105394.couponRecovered)
   __fsL105394.m.coupon=__fsL105394.m.coupons.filter(function(c){return !c.used})[0]||__fsL105394.m.coupons[0]||null}
flushSave();
return {__r:1,v:({ok:true,cash:__fsL105394.R,giftClaw:__fsL105394.giftClaw,grantBal:__fsL105394.grantBal,
  grantPts:__fsL105394.grantPts,couponRecovered:__fsL105394.couponRecovered,rule:__fsL105394.rule,
  balanceAfter:__fsL105394.m.balance,giftAfter:__fsL105394.m.giftBalance,
  remaining:Math.round((__fsL105394.orig-__fsL105394.cumR)*100)/100})};
}
function rechargeRefundByLedger(m,ledgerId,refundAmt,note){var __fsL105394={__this:this,__args:arguments};__fsL105394.m=m;__fsL105394.ledgerId=ledgerId;__fsL105394.refundAmt=refundAmt;__fsL105394.note=note;var __hs=[__fsc105395,__fsc105396,__fsc105397,__fsc105398,__fsc105399,__fsc105400];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105394);if(__o&&__o.__r)return __o.v}}
/* 储值退款预览(不落账): 与 rechargeRefundByLedger 同公式算赠送扣回,
   预览余额=实际退后余额, 商家确认前看得到多扣多少 */
function __fsc105402(__fsL105401){
__fsL105401.entry=(allMemberLedger().filter(function(x){return x.id===__fsL105401.ledgerId})[0]);
if(!__fsL105401.entry||__fsL105401.entry.type!=="储值"||__fsL105401.entry.memberId!==__fsL105401.m.id)return {__r:1,v:(null)};
__fsL105401.orig=(+__fsL105401.entry.amount||0);__fsL105401.already=(+__fsL105401.entry.refundedPrincipal||0);
__fsL105401.R=(Math.round((+__fsL105401.refundAmt||0)*100)/100);
if(__fsL105401.R<=0||__fsL105401.orig<=0)return {__r:1,v:(null)};
__fsL105401.pend=(__fsL105401.entry.pendingId?rechargePendingList().filter(function(x){
  return x.id===__fsL105401.entry.pendingId})[0]:null);
__fsL105401.giftOrig=(__fsL105401.entry.giftAmt!=null?+__fsL105401.entry.giftAmt:(__fsL105401.pend?+__fsL105401.pend.gift||0:0));
}
function __fsc105403(__fsL105401){
__fsL105401.rule=(__fsL105401.entry.refundRule||(__fsL105401.pend&&__fsL105401.pend.refundRule)
  ||__fsL105401.m.lastPackRefundRule||"proportional");
__fsL105401.cumR=(Math.round((__fsL105401.already+__fsL105401.R)*100)/100);
__fsL105401.giftTarget=(__fsL105401.rule==="keep"?0:__fsL105401.rule==="proportional"
  ?Math.round(__fsL105401.giftOrig*__fsL105401.cumR/__fsL105401.orig*100)/100:Math.min(__fsL105401.giftOrig,__fsL105401.cumR));
__fsL105401.giftClaw=(Math.min(Math.max(0,Math.round(
  (__fsL105401.giftTarget-(+__fsL105401.entry.giftClawed||0))*100)/100),
  Math.max(0,+__fsL105401.m.giftBalance||0)));
return {__r:1,v:({cash:__fsL105401.R,giftClaw:__fsL105401.giftClaw,rule:__fsL105401.rule,orig:__fsL105401.orig,
  balanceAfter:Math.round(((+__fsL105401.m.balance||0)-__fsL105401.R-__fsL105401.giftClaw)*100)/100,
  over:__fsL105401.already+__fsL105401.R>__fsL105401.orig+0.001})};
}
function rechargeRefundPreview(m,ledgerId,refundAmt){var __fsL105401={__this:this,__args:arguments};__fsL105401.m=m;__fsL105401.ledgerId=ledgerId;__fsL105401.refundAmt=refundAmt;var __hs=[__fsc105402,__fsc105403];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105401);if(__o&&__o.__r)return __o.v}}
function baRefundOptionsHtml(m){
 var rows=rechargeLedgerEntries(m).filter(function(x){
  return (+x.amount||0)-(+x.refundedPrincipal||0)>0.001});
 if(!rows.length)return '<option value="">暂无可退原充值流水</option>';
 return '<option value="">选原充值流水（退款必填）</option>'
  +rows.map(function(x){
   var left=Math.round(((+x.amount||0)-(+x.refundedPrincipal||0))*100)/100;
   return '<option value="'+x.id+'">'+x.time+" 充 "+money(x.amount)
    +(x.giftAmt?" 赠 "+money(x.giftAmt):"")
    +" 已退 "+money(x.refundedPrincipal||0)+" 可退 "+money(left)
    +"</option>"}).join("")}
function couponIssueHeadroom(tpl,m){
 if(!tpl||!tpl.on||!m)return 0;
 var mine=(m.coupons||[]).filter(function(c){return c.tplId===tpl.id}).length;
 var room=Math.min(tpl.stock||0,(tpl.perLimit||1)-mine);
 if(m.phone){
  var samePhone=0;
  S.members.forEach(function(x){if(x.phone===m.phone)
   samePhone+=(x.coupons||[]).filter(function(c){return c.tplId===tpl.id}).length});
  room=Math.min(room,(tpl.phoneLimit||tpl.perLimit||1)-samePhone)}
 return Math.max(0,room)}
function __fsc105405(__fsL105404){
ensureMemberCfg();
ensureMarketingCfg();
if(!__fsL105404.tpl||!__fsL105404.tpl.on)return {__r:1,v:(0)};
__fsL105404.done=(0);
}
function __fsc105406(__fsL105404){
__fsL105404.targets.forEach(function(m){
  if(__fsL105404.tpl.stock<=0)return;
  var mine=(m.coupons||[]).filter(function(c){return c.tplId===__fsL105404.tpl.id}).length;
  if(mine>=(__fsL105404.tpl.perLimit||1))return;
  if(m.phone){
   var samePhone=0;
   S.members.forEach(function(x){if(x.phone===m.phone)
    samePhone+=(x.coupons||[]).filter(function(c){return c.tplId===__fsL105404.tpl.id}).length});
   if(samePhone>=(__fsL105404.tpl.phoneLimit||__fsL105404.tpl.perLimit||1))return}
  issueCouponTo(m,__fsL105404.issueTpl||__fsL105404.tpl,__fsL105404.way);
  __fsL105404.tpl.stock--;__fsL105404.tpl.issued=(__fsL105404.tpl.issued||0)+1;__fsL105404.done++});
}
function __fsc105407(__fsL105404){
if(__fsL105404.done){
  if(!Array.isArray(S.couponLog))S.couponLog=[];
  S.couponLog.unshift({time:localToday()+" "+nowT(),name:__fsL105404.tpl.name,n:__fsL105404.done,way:__fsL105404.way})}
save();
return {__r:1,v:(__fsL105404.done)};
}
function couponIssueLimited(tpl,targets,way,issueTpl){var __fsL105404={__this:this,__args:arguments};__fsL105404.tpl=tpl;__fsL105404.targets=targets;__fsL105404.way=way;__fsL105404.issueTpl=issueTpl;var __hs=[__fsc105405,__fsc105406,__fsc105407];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105404);if(__o&&__o.__r)return __o.v}}
function couponDatePlus(n){var d=new Date();d.setDate(d.getDate()+(n||0));
 return fmtLocalDate(d)}
/* 结账赠送记录：赠券/赠积分/赠余额/集点/抽奖都记到账单 grants，
   反结/退单按累计比例回收，不让赠送白拿。 */
var _grantCtx=null;
function grantRecord(g){
 if(_grantCtx&&_grantCtx.bill){
  if(!Array.isArray(_grantCtx.bill.grants))_grantCtx.bill.grants=[];
  _grantCtx.bill.grants.push(g)}}
/* 活动统计快照记到账单，退款/反结按累计比例回滚 used/让利/营收/预算占用 */
function promoStatRecord(kind,p,off,revenue,usedN){
 if(!_grantCtx||!_grantCtx.bill||!p)return;
 if(!Array.isArray(_grantCtx.bill._promoStats))_grantCtx.bill._promoStats=[];
 _grantCtx.bill._promoStats.push({kind:kind,id:p.id,name:p.name||"",
  off:Math.round((off||0)*100)/100,
  revenue:Math.round((revenue||0)*100)/100,
  used:usedN==null?1:usedN})}
function __fsc105409(__fsL105408){
__fsL105408.stats=[];
(__fsL105408.b.promoList||[]).forEach(function(x){__fsL105408.stats.push({kind:"promo",id:x.id,
   off:x.off||0,revenue:__fsL105408.b.payable||0,used:1})});
if(!__fsL105408.stats.length&&__fsL105408.b.promoOff>0){
   __fsL105408._fp=((S.promos||[]).filter(function(p){return p.name===__fsL105408.b.promoName})[0]);
   if(__fsL105408._fp)__fsL105408.stats.push({kind:"promo",id:__fsL105408._fp.id,off:__fsL105408.b.promoOff,
    revenue:__fsL105408.b.payable||0,used:1})}
if(__fsL105408.b.memberPromoOff>0){
   __fsL105408._fm=((S.memberPromos||[]).filter(function(p){
    return __fsL105408.b.memberPromoId?p.id===__fsL105408.b.memberPromoId:p.name===__fsL105408.b.memberPromoName})[0]);
   if(__fsL105408._fm)__fsL105408.stats.push({kind:"mpromo",id:__fsL105408._fm.id,off:__fsL105408.b.memberPromoOff,
    revenue:__fsL105408.b.payable||0,used:1})}
__fsL105408.b._promoStats=__fsL105408.stats
}
function __fsc105413(__fsL105408){
__fsL105408.cum=function cum(total,key){var tgt=Math.round((total||0)*__fsL105408.__up.target*100)/100;
   var d=Math.round((tgt-(__fsL105408.st[key]||0))*100)/100;__fsL105408.st[key]=tgt;return d};
}
function __fsc105414(__fsL105408){
__fsL105408.p.used=Math.max(0,(__fsL105408.p.used||0)-__fsL105408.st.used);
if(__fsL105408.st.kind==="promo"
     &&__fsL105408.p.todayDate===String(__fsL105408.__up.b.date||"").slice(0,10)&&__fsL105408.p.todayUsed>0)
     __fsL105408.p.todayUsed=Math.max(0,__fsL105408.p.todayUsed-__fsL105408.st.used);
if(__fsL105408.__up.m&&__fsL105408.__up.m.promoCounts&&__fsL105408.__up.m.promoCounts[__fsL105408.p.id]>0)
     __fsL105408.__up.m.promoCounts[__fsL105408.p.id]=Math.max(0,__fsL105408.__up.m.promoCounts[__fsL105408.p.id]-__fsL105408.st.used);
}
function __fsc105415(__fsL105408){
if(__fsL105408.__up.m&&__fsL105408.st.kind==="mpromo"){
     __fsL105408._pd=(__fsL105408.__up.m.promoDaily&&__fsL105408.__up.m.promoDaily[__fsL105408.p.id]);
     if(__fsL105408._pd&&__fsL105408._pd.date===String(__fsL105408.__up.b.date||"").slice(0,10)&&__fsL105408._pd.n>0)
      __fsL105408._pd.n=Math.max(0,__fsL105408._pd.n-__fsL105408.st.used)}
}
function __fsc105417(__fsL105408){
__fsL105408.st._rbUsed=1;
if(__fsL105408.st.used){var __fso105416=__fsc105414(__fsL105408);if(!__fso105416)__fso105416=__fsc105415(__fsL105408);if(__fso105416&&(__fso105416.__r||__fso105416.__b||__fso105416.__c))return __fso105416;}
}
function __fsc105419(__fsL105408){
__fsL105408.p=((__fsL105408.st.kind==="mpromo"?(S.memberPromos||[]):(S.promos||[]))
   .filter(function(x){return x.id===__fsL105408.st.id})[0]);
if(!__fsL105408.p)return {__r:1,v:undefined};
__fsL105408.offD=(__fsL105408.cum(__fsL105408.st.off,"_rbOff"));__fsL105408.revD=(__fsL105408.cum(__fsL105408.st.revenue,"_rbRev"));
if(__fsL105408.st.kind==="mpromo")
   __fsL105408.p.offTotal=Math.max(0,Math.round(((__fsL105408.p.offTotal||0)-__fsL105408.offD)*100)/100);
  else __fsL105408.p.discountTotal=Math.max(0,
   Math.round(((__fsL105408.p.discountTotal||0)-__fsL105408.offD)*100)/100);
__fsL105408.p.revenue=Math.max(0,Math.round(((__fsL105408.p.revenue||0)-__fsL105408.revD)*100)/100);
}
function __fsc105420(__fsL105408){
if(__fsL105408.__up.target>=1&&!__fsL105408.st._rbUsed){var __fso105418=__fsc105417(__fsL105408);if(__fso105418&&(__fso105418.__r||__fso105418.__b||__fso105418.__c))return __fso105418;}
}
function __fsd105412(Lup,__this,__args,st){var __fsL105408={__up:Lup,__this:__this,__args:__args};__fsL105408.st=st;var __hs=[__fsc105413,__fsc105419,__fsc105420];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105408);if(__o&&__o.__r)return __o.v}}
function __fsp105411(__fsL105408){return (function (st){return __fsd105412(__fsL105408,this,arguments,st)})}
function __fsc105421(__fsL105408){
__fsL105408.stats=(__fsL105408.b._promoStats);
if(!Array.isArray(__fsL105408.stats)||!__fsL105408.stats.length){var __fso105410=__fsc105409(__fsL105408);if(__fso105410&&(__fso105410.__r||__fso105410.__b||__fso105410.__c))return __fso105410;}
void((__fsL105408.stats).forEach(__fsp105411(__fsL105408)));
}
function promoStatsRollback(b,target,m){var __fsL105408={__this:this,__args:arguments};__fsL105408.b=b;__fsL105408.target=target;__fsL105408.m=m;var __hs=[__fsc105421];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105408);if(__o&&__o.__r)return __o.v}}
function __fsp105423(__fsL105422){return (__fsL105422.tpl.id||"")}
function __fsp105424(__fsL105422){return (__fsL105422.tpl.type||"满减券")}
function __fsp105425(__fsL105422){return (__fsL105422.tpl.amount||0)}
function __fsp105426(__fsL105422){return (__fsL105422.tpl.threshold||0)}
function __fsp105427(__fsL105422){return (__fsL105422.tpl.discountRate||0)}
function __fsp105428(__fsL105422){return (__fsL105422.tpl.maxOff||0)}
function __fsp105429(__fsL105422){return (__fsL105422.tpl.dishId||"")}
function __fsp105430(__fsL105422){return (__fsL105422.tpl.dishName||"")}
function __fsp105431(__fsL105422){return (__fsL105422.tpl.cat||"")}
function __fsp105432(__fsL105422){return (__fsL105422.tpl.channels||"堂食,外卖,自提")}
function __fsp105433(__fsL105422){return (__fsL105422.tpl.timeFrom||"")}
function __fsp105434(__fsL105422){return (__fsL105422.tpl.timeTo||"")}
function __fsp105435(__fsL105422){return (__fsL105422.tpl.weekdays||"")}
function __fsp105436(__fsL105422){return (__fsL105422.tpl.perOrderLimit||1)}
function __fsp105437(__fsL105422){return (__fsL105422.tpl.desc||"")}
function __fsp105438(__fsL105422){return (__fsL105422.tpl.level||"全部会员")}
function __fsp105439(__fsL105422){return (__fsL105422.tpl.expireRemindDays||3)}
function __fsp105440(__fsL105422){return (__fsL105422.tpl.price||0)}
function __fsp105441(__fsL105422){return (__fsL105422.m.phone||"")}
function __fsp105442(__fsL105422){return (couponDatePlus(__fsL105422.tpl.delayDays||0))}
function __fsp105443(__fsL105422){return (couponDatePlus((__fsL105422.tpl.delayDays||0)+(__fsL105422.tpl.days||30)))}
function __fsp105444(__fsL105422){return (__fsL105422.source||"发券")}
function __fsc105445(__fsL105422){
ensureMemberCfg();
__fsL105422.c=(({id:(uid("mc")),tplId:__fsp105423(__fsL105422),name:(__fsL105422.tpl.name),type:__fsp105424(__fsL105422),amount:__fsp105425(__fsL105422),threshold:__fsp105426(__fsL105422),discountRate:__fsp105427(__fsL105422),maxOff:__fsp105428(__fsL105422),dishId:__fsp105429(__fsL105422),dishName:__fsp105430(__fsL105422),cat:__fsp105431(__fsL105422),channels:__fsp105432(__fsL105422),timeFrom:__fsp105433(__fsL105422),timeTo:__fsp105434(__fsL105422),weekdays:__fsp105435(__fsL105422),perOrderLimit:__fsp105436(__fsL105422),stackable:(__fsL105422.tpl.stackable!==false),desc:__fsp105437(__fsL105422),level:__fsp105438(__fsL105422),refundReturn:(__fsL105422.tpl.refundReturn!==false),expireRemindDays:__fsp105439(__fsL105422),transferable:(!!__fsL105422.tpl.transferable),price:__fsp105440(__fsL105422),storeIds:(Array.isArray(__fsL105422.tpl.storeIds)?__fsL105422.tpl.storeIds.slice()
   :(groupStoreIdsOf(S.currentStoreId).length
     ?groupStoreIdsOf(S.currentStoreId)
     :(S.currentStoreId?[S.currentStoreId]:[]))),used:(false),issuedAt:(today()),phone:__fsp105441(__fsL105422),effectiveAt:__fsp105442(__fsL105422),expireAt:__fsp105443(__fsL105422),source:__fsp105444(__fsL105422)}));
__fsL105422.m.coupons.unshift(__fsL105422.c);
__fsL105422.m.coupon=__fsL105422.c;
grantRecord({kind:"coupon",memberId:__fsL105422.m.id,couponId:__fsL105422.c.id,
  name:__fsL105422.c.name,amount:__fsL105422.c.amount||0});
memberLedger(__fsL105422.m,"发券",0,0,__fsL105422.c.name+"（满"+__fsL105422.c.threshold+"减"+__fsL105422.c.amount+"）· "+__fsL105422.c.source);
return {__r:1,v:(__fsL105422.c)};
}
function issueCouponTo(m,tpl,source){var __fsL105422={__this:this,__args:arguments};__fsL105422.m=m;__fsL105422.tpl=tpl;__fsL105422.source=source;var __hs=[__fsc105445];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105422);if(__o&&__o.__r)return __o.v}}
function __fsc105447(__fsL105446){
__fsL105446.stOf=function stOf(c){return c.used?"used":(c.expireAt&&c.expireAt<__fsL105446.todayS?"expired":"unused")};
__fsL105446.daysLeft=function daysLeft(c){if(!c.expireAt)return null;
  return Math.round((new Date(c.expireAt+"T12:00:00")-new Date(__fsL105446.todayS+"T12:00:00"))/86400000)};
__fsL105446.row=function row(c){
  var st=__fsL105446.stOf(c),dl=__fsL105446.daysLeft(c);
  var amt=c.discountRate?c.discountRate+"折":("减"+money(c.amount||0));
  return '<div class="row" style="align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)">'
   +'<div class="grow"><b>'+esc(c.name||"优惠券")+'</b> <span class="badge '
   +(st==="unused"?"b-free":st==="used"?"b-res":"b-busy")+'">'
   +(st==="unused"?"未用":st==="used"?"已用":"已过期")+'</span>'
   +'<div class="muted" style="margin-top:4px">'+esc(c.type||"满减券")+' · 满'+money(c.threshold||0)+amt
   +' · 领取 '+esc(String(c.issuedAt||"—").slice(0,10))
   +(c.used?' · 使用 '+esc(String(c.usedAt||"—").slice(0,16)):"")
   +' · 到期 '+esc(c.expireAt||"—")
   +(st==="unused"&&dl!=null?' · 还剩 '+dl+' 天':"")
   +(c.source?' · '+esc(c.source):"")+'</div></div>'
   +'<button class="btn danger" data-act="member-coupon-del" data-id="'+__fsL105446.m.id
   +'" data-v="'+c.id+'">删除</button></div>'};
__fsL105446.sec=function sec(title,st){
  var list=__fsL105446.m.coupons.filter(function(c){return __fsL105446.stOf(c)===st});
  return '<h3 style="margin:16px 0 4px">'+title+'（'+list.length+' 张）</h3>'
   +(list.length?list.map(__fsL105446.row).join(""):'<p class="muted">暂无</p>')};
__fsL105446.packOpts=function packOpts(sel){return '<option value="">无</option>'+__fsL105446.tpls.map(function(c){
  return '<option value="'+c.id+'"'+(sel===c.id?" selected":"")+'>'+esc(c.name)+"</option>"}).join("")};
}
function __fsc105448(__fsL105446){
__fsL105446.m=(memberById(__fsL105446.mid));
if(!__fsL105446.m)return {__r:1,v:undefined};
ensureMemberCfg();
ensureMarketingCfg();
if(!Array.isArray(__fsL105446.m.coupons))__fsL105446.m.coupons=[];
__fsL105446.m.coupons.forEach(function(c){if(!c.id)c.id=uid("mc")});
__fsL105446.todayS=(localToday());
__fsL105446.tpls=(S.coupons.filter(function(c){return c.on}));
__fsL105446.opts=(__fsL105446.tpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
  +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join(""));
__fsL105446.mx=(S.mktExtra||{});
__fsL105446.unused=(__fsL105446.m.coupons.filter(function(c){return __fsL105446.stOf(c)==="unused"}).length);
showModal("<h2>优惠券 · "+esc(__fsL105446.m.name)+"</h2>"
  +'<p class="muted" style="margin-top:0">卡号 '+esc(__fsL105446.m.cardNo||"—")+' · 共 '
  +__fsL105446.m.coupons.length+' 张 · 未用 '+__fsL105446.unused+' 张</p>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end">'
  +'<label class="f grow"><span>发券</span><select id="mc-tpl">'
  +(__fsL105446.opts||'<option value="">暂无已启用优惠券（先去营销活动启用）</option>')+'</select></label>'
  +'<label class="f" style="width:90px"><span>张数</span>'
  +'<input id="mc-qty" type="number" min="1" max="99" value="1"></label>'
  +'<button class="btn pri big" data-act="member-coupon-issue" data-id="'+__fsL105446.m.id+'">发券</button></div>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:10px">'
  +'<label class="f grow"><span>发券包</span><input id="mc-pack-name" value="'
  +esc(__fsL105446.mx.packName||"会员权益包")+'"></label>'
  +'<label class="f grow"><span>包内券1</span><select id="mc-pack1">'+__fsL105446.packOpts(__fsL105446.mx.packC1)+'</select></label>'
  +'<label class="f grow"><span>包内券2</span><select id="mc-pack2">'+__fsL105446.packOpts(__fsL105446.mx.packC2)+'</select></label>'
  +'<label class="f grow"><span>包内券3</span><select id="mc-pack3">'+__fsL105446.packOpts(__fsL105446.mx.packC3)+'</select></label>'
  +'<button class="btn pri big" data-act="member-coupon-pack" data-id="'+__fsL105446.m.id+'">发券包</button></div>'
  +__fsL105446.sec("未用","unused")+__fsL105446.sec("已用","used")+__fsL105446.sec("已过期","expired")
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)
}
function memberCouponsModal(mid){var __fsL105446={__this:this,__args:arguments};__fsL105446.mid=mid;var __hs=[__fsc105447,__fsc105448];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105446);if(__o&&__o.__r)return __o.v}}
function applicableMembers(levelName){ensureMemberCfg();
 if(!levelName||levelName==="全部会员")return S.members.slice();
 return S.members.filter(function(m){return m.level===levelName})}
/* 店面短信账户：余额条数 / 充值记录 / 发送记录（系统设置 → 短信充值） */
var SMS_PACKS=[[100,10],[500,45],[1000,80],[5000,350]];
function smsSeedRecharges(){return[
 {id:uid("sr"),time:new Date(Date.now()-864e5*3).toISOString().slice(0,10)+" 10:24",
  count:500,amount:45,pay:"微信",status:"充值成功",balanceAfter:886},
 {id:uid("sr"),time:new Date(Date.now()-864e5*26).toISOString().slice(0,10)+" 15:08",
  count:500,amount:45,pay:"支付宝",status:"充值成功",balanceAfter:500}]}
function ensureSmsAccount(){
 if(!Array.isArray(S.smsQueue))S.smsQueue=[];
 if(!S.smsAccount){S.smsAccount={balance:386,totalRecharged:1000,totalUsed:614};
  if(!Array.isArray(S.smsRecharges))S.smsRecharges=smsSeedRecharges()}
 if(!Array.isArray(S.smsRecharges))S.smsRecharges=[];
 ["balance","totalRecharged","totalUsed"].forEach(function(k){
  S.smsAccount[k]=Math.max(0,parseInt(S.smsAccount[k],10)||0)});
 return S.smsAccount}
function smsSegments(text){
 var len=String(text||"").length;
 return Math.max(1,Math.ceil(len/70))}
function smsEnqueue(entry){ensureSmsAccount();
 entry.id=entry.id||uid("sms");
 entry.segments=smsSegments(entry.text);
 var phoneOk=/^1[3-9]\d{9}$/.test(String(entry.phone||"").replace(/[\s-]/g,""));
 if(!phoneOk){entry.status="发送失败";entry.failReason="手机号不对";
  entry.billed=0}
 else if(S.smsAccount.balance>=entry.segments){
  entry.billed=0;
  entry.status="待发送（短信未接通）";entry.failReason="短信通道未接通"}
 else{entry.status="发送失败";entry.failReason="短信余额不足";
  entry.billed=0}
 entry.balanceAfter=S.smsAccount.balance;
 S.smsQueue.unshift(entry);S.smsQueue=S.smsQueue.slice(0,1000);return entry}
/* 短信验证码：6位，5分钟有效，60秒重发间隔，错5次作废。短信通道未接通时如实报，不假装已发送 */
var _smsCodes={};
function smsCodeSend(key,phone,label){
 phone=String(phone||"").replace(/[\s-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
 if(!/^1[3-9]\d{9}$/.test(phone))return{ok:false,msg:"手机号不对，先绑定11位手机号"};
 var cur=_smsCodes[key];
 if(cur&&Date.now()-cur.sentAt<60000)
  return{ok:false,msg:"验证码刚发过，"+Math.ceil((60000-(Date.now()-cur.sentAt))/1000)+"秒后再发"};
 var code=String(Math.floor(100000+Math.random()*900000));
 _smsCodes[key]={hash:passHash("smscode:"+key+":"+code),phone:phone,
  exp:Date.now()+5*60000,sentAt:Date.now(),tries:0};
 var entry=smsEnqueue({time:today()+" "+nowT(),phone:phone,name:"",
  text:"【"+S.store.name+"】"+(label||"验证码")+"："+code+"，5分钟内有效，请勿告诉他人。",
  kind:"短信验证码"});
 save();
 if(entry.status.indexOf("未接通")>=0)
  return{ok:false,pending:true,msg:"短信通道未接通，验证码发不出去。通道接通后可用；现在请用原密码/店长授权码"};
 if(entry.status.indexOf("失败")>=0)
  return{ok:false,msg:"验证码发送失败："+(entry.failReason||entry.status)};
 return{ok:true,msg:"验证码已发到 "+maskPhone(phone)+"，5分钟内有效"}}
function smsCodeCheck(key,code){
 var cur=_smsCodes[key];
 if(!cur)return{ok:false,msg:"先点发送验证码"};
 if(Date.now()>cur.exp){delete _smsCodes[key];return{ok:false,msg:"验证码已过期，重新发送"}}
 cur.tries++;
 if(cur.tries>5){delete _smsCodes[key];return{ok:false,msg:"验证码错太多次已作废，重新发送"}}
 if(!passVerify("smscode:"+key+":"+String(code||"").trim(),cur.hash))
  return{ok:false,msg:"验证码不对"};
 delete _smsCodes[key];return{ok:true}}
function smsTextMask(x){
 return /验证码/.test(x.kind||"")?"验证码短信（内容已隐藏）":(x.text||"")}
function smsCardHtml(){var a=ensureSmsAccount();
 var h='<div class="card" id="smsCard" style="border:1px solid var(--primary)"><h3>短信</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">剩余短信</div><div class="v">'+a.balance+' 条</div></div>'
  +'<div><div class="l">累计充值</div><div class="v">'+a.totalRecharged+' 条</div></div>'
  +'<div><div class="l">累计发送</div><div class="v">'+a.totalUsed+' 条</div></div>'
  +'<div><div class="l">发送记录</div><div class="v">'+S.smsQueue.length+' 条</div></div></div>'
  +'<label class="row" style="gap:8px;margin:10px 0"><input type="checkbox" data-act="sms-checkout-toggle" '+(S.settings.smsCheckout!==false?"checked":"")+'>结账后自动发消费短信给会员</label>'
  +(a.balance<100?'<p style="color:#c93b32;font-weight:700">剩余短信不足 100 条：真支付未接通，选套餐提交申请、线下付款后由总部开通加额度。</p>':"")
  +'<p class="muted">真支付未接通：选套餐提交申请，线下付款后由总部开通加额度，不会自动到账。</p>'
  +'<h3 style="margin-top:22px">申请开通短信套餐</h3>'
  +'<p class="muted">真支付未接通：点套餐只是提交申请，不加额度；线下付款后由总部开通加额度。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:12px">'
  +[[500,40],[1000,80],[3000,240],[10000,800]].map(function(pk){
     return '<button class="btn big" data-act="sms-open" data-v="'+pk[0]+'" data-price="'+pk[1]+'">'
      +pk[0]+' 条 · '+pk[1]+'<br><small>提交申请</small></button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:22px">短信发送记录（'+S.smsQueue.length+'）</h3>'
  +(S.smsQueue.length?S.smsQueue.slice(0,30).map(function(x){
     return '<div style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<b>'+esc(x.name||x.phone||"")+'</b> <span>'+esc(maskPhone(x.phone||""))+'</span> '
      +'<span class="badge b-res">'+esc(x.kind||"短信")+'</span>'
      +'<div class="muted">'+esc(x.time||"")+" · "+esc(x.status||"")+'</div>'
      +'<div style="margin-top:3px">'+esc(smsTextMask(x))+"</div></div>"}).join("")
    :'<p class="muted">暂无发送记录，会员短信和预订短信发送后记在这里。</p>')
  +"</div>";
 return h}
function smsRechargeModal(count,amount){var a=ensureSmsAccount();
 showModal("<h2>短信充值</h2>"
  +'<div class="info-grid">'
  +'<div><div class="l">充值条数</div><div class="v">'+count+' 条</div></div>'
  +'<div><div class="l">应付金额</div><div class="v">'+money(amount)+'</div></div>'
  +'<div><div class="l">当前剩余</div><div class="v">'+a.balance+' 条</div></div>'
  +'<div><div class="l">总部开通后剩余</div><div class="v">'+(a.balance+count)+' 条</div></div></div>'
  +'<p class="muted">真支付未接通：提交申请不加额度，线下付款后由总部开通。</p>'
   +'<label class="f"><span>线下付款方式</span><select id="sms-pay-method" aria-label="短信线下付款方式">'
  +'<option>微信</option><option>支付宝</option></select></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="sms-recharge-do" data-count="'+count
  +'" data-amount="'+amount+'">提交申请</button></div>')}
var _smsExtraPhones=[];
