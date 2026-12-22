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
