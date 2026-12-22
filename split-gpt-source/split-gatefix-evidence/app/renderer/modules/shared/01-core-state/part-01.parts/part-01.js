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
function clockGuardLoad(){
 var g={maxBizDate:"",tz:"",ackedTz:"",offsetMin:null};
 try{if(typeof S!=="undefined"&&S&&S.clockGuard&&typeof S.clockGuard==="object")
  g=Object.assign(g,S.clockGuard)}catch(e){}
 try{var ls=JSON.parse(localStorage.getItem("dscj_clock_guard")||"null");
  if(ls&&typeof ls==="object"){
   if(ls.maxBizDate&&ls.maxBizDate>g.maxBizDate)g.maxBizDate=ls.maxBizDate;
   if(!g.tz&&ls.tz)g.tz=ls.tz;
   if(!g.ackedTz&&ls.ackedTz)g.ackedTz=ls.ackedTz}}catch(e){}
 try{if(typeof S!=="undefined"&&S&&Array.isArray(S.bills))
  S.bills.forEach(function(b){var d=billBizDate(b);
   if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>g.maxBizDate)g.maxBizDate=d})}catch(e){}
 return g}
function clockGuardPersist(g){
 try{if(typeof S!=="undefined"&&S)S.clockGuard=g}catch(e){}
 try{localStorage.setItem("dscj_clock_guard",JSON.stringify(g))}catch(e){}
 window._clockGuardMax=g.maxBizDate||""}
function clockGuardCheck(){
 var g=clockGuardLoad(),biz=bizToday(),tz=clockGuardTz(),
  off=-new Date().getTimezoneOffset(),changed=false;
 if(!g.maxBizDate||biz>g.maxBizDate){g.maxBizDate=biz;changed=true}
 if(!g.tz&&tz){g.tz=tz;g.offsetMin=off;changed=true}
 if(changed)clockGuardPersist(g);else window._clockGuardMax=g.maxBizDate;
 var rollback=biz<g.maxBizDate;
 var expected="";try{expected=(S&&S.settings&&S.settings.expectedTz)||""}catch(e){}
 var tzChanged=!!(tz&&g.tz&&tz!==g.tz&&tz!==g.ackedTz);
 var tzWrong=!!(expected&&tz&&tz!==expected&&tz!==g.ackedTz);
 var offsetSuspect=!!(tz&&tz!==g.ackedTz&&off!==480
  &&/^zh/i.test((navigator&&navigator.language)||"")&&!expected);
 var issues=[];
 if(rollback)issues.push("系统日期被调回：电脑营业日 "+biz
  +" 早于已记账营业日 "+g.maxBizDate
  +"，新账单按 "+g.maxBizDate+" 记账，不能回溯到过去日期做账。请把电脑日期改回正确日期。");
 if(tzChanged)issues.push("电脑时区变了：原来 "+g.tz+"，现在 "+tz
  +"。营业日按新时区算可能跨日错归，请核对时区设置。");
 if(tzWrong)issues.push("电脑时区 "+tz+" 与店里设定时区 "+expected
  +" 不一致，营业日/备份日期会偏移，请改回设定时区。");
 if(offsetSuspect&&!tzChanged&&!tzWrong)issues.push("电脑时区是 "+tz
  +"（UTC"+(off>=0?"+":"")+(off/60)+"），不是中国时间 UTC+8，营业日可能差一天，请核对时区设置。");
 window._clockGuard={maxBizDate:g.maxBizDate,bizToday:biz,tz:tz,offsetMin:off,
  rollback:rollback,tzChanged:tzChanged,tzWrong:tzWrong,offsetSuspect:offsetSuspect,
  issues:issues};
 try{
  var old=document.getElementById("clock-guard-banner");
  if(!issues.length){if(old)old.remove()}
  else{
   var b=old||document.createElement("div");b.id="clock-guard-banner";
   b.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99998;background:#c93b32;color:#fff;font-weight:800;text-align:center;padding:10px 14px;font-size:16px;line-height:1.6";
   b.innerHTML="⚠ "+issues.map(esc).join("<br>")
    +((tzChanged||tzWrong||offsetSuspect)
     ?' <button class="btn" data-act="clock-guard-ack">时区没错，确认使用 '+esc(tz)+'</button>':"");
   if(!old&&document.body)document.body.appendChild(b);
   var key=issues.join("|");
   if(window._clockGuardLogged!==key){window._clockGuardLogged=key;
    if(typeof log==="function")log("时钟/时区告警",key);
    if(typeof save==="function")save()}}
 }catch(e){}
 return window._clockGuard}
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
function ensureMemberCfg(){
 if(!Array.isArray(S.memberLevels)||!S.memberLevels.length)S.memberLevels=defaultMemberLevels();
 if(!Array.isArray(S.memberPromos))S.memberPromos=defaultMemberPromos();
 if(!S.memberRules)S.memberRules={autoUpgrade:true};
 if(!S.memberRules.priceMode)S.memberRules.priceMode="both";
 if(!S.memberRules.pointsExchange)S.memberRules.pointsExchange=100;
 if(!S.memberRules.pointsExchangeAmt)S.memberRules.pointsExchangeAmt=10;
 var _mr={downgradeMode:"keep",levelValidDays:365,keepDays:30,
  pointsValidDays:0,pointsWarnDays:30,crossStore:true,
  ptsExBalance:true,ptsExCoupon:true,ptsExDish:true,ptsExGift:true,
  ptsExMin:0,ptsExDailyTimes:0,ptsExDailyPoints:0,ptsDishPerYuan:10,
  blacklistBlock:true,wakeDays:30,wakeCouponAmt:15,wakeCouponTh:100};
 Object.keys(_mr).forEach(function(k){
  if(S.memberRules[k]==null)S.memberRules[k]=_mr[k]});
 if(!Array.isArray(S.rechargePacks)||!S.rechargePacks.length)
  S.rechargePacks=[{id:uid("pk"),amt:200,gift:10,points:200,on:true},
   {id:uid("pk"),amt:500,gift:50,points:500,on:true},
   {id:uid("pk"),amt:1000,gift:120,points:1000,on:true},
   {id:uid("pk"),amt:2000,gift:300,points:2000,on:true}];
 if(!Array.isArray(S.memberTags)||!S.memberTags.length)
  S.memberTags=["高价值","常客","新客","沉睡","学生","老人","企业","家庭","生日月","储值会员"];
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
 S.members.forEach(function(m){
  if(m.giftBalance==null||m.giftBalance<0)m.giftBalance=0;
  if(m.giftBalance>m.balance)m.giftBalance=m.balance;
  if(m.totalSpent==null)m.totalSpent=m.points||0;
  if(!m.cardNo)m.cardNo=newCardNo();
  if(!m.cardStatus)m.cardStatus="正常";
  if(m.birthday==null)m.birthday="";
  if(!Array.isArray(m.coupons)){m.coupons=[];
   if(m.coupon)m.coupons.push({id:uid("mc"),name:m.coupon.name,amount:m.coupon.amount,
    threshold:m.coupon.threshold,used:!!m.coupon.used,issuedAt:m.joinedAt||"",source:"入会赠送"})}
  m.coupon=m.coupons.filter(function(c){return !c.used})[0]||m.coupons[0]||null;
   if(!S.memberLevels.some(function(l){return l.name===m.level}))
    m.level=S.memberLevels.slice().sort(function(a,b){return a.threshold-b.threshold})[0].name;
   if(!Array.isArray(m.tags))m.tags=[];
   if(!Array.isArray(m.cards))m.cards=[];
   m.cardType=m.cardType||"个人卡";m.company=m.company||"";
   if(!Array.isArray(m.familyPhones))m.familyPhones=String(m.familyPhones||"").split(/[,，、\s]+/).filter(Boolean);m.blacklist=!!m.blacklist;
   m.blackReason=m.blackReason||"";m.source=m.source||"";
   m.levelSince=m.levelSince||m.joinedAt||"";
   m.levelExpireAt=m.levelExpireAt||"";m.keepLevelUntil=m.keepLevelUntil||"";
   m.gender=m.gender||"";m.note=m.note||"";m.address=m.address||"";
   if(m.growth==null)m.growth=0;
   m.pointsExpireAt=m.pointsExpireAt||"";
   if(!Array.isArray(m.pointsBatches))m.pointsBatches=[]; /* T778 积分批次 */
   if(!m.stamps)m.stamps={};if(!m.promoCounts)m.promoCounts={};
   if(!m.promoProgress)m.promoProgress={};if(!m.promoDone)m.promoDone={}})}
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
function memberLedger(m,type,amount,points,note){ensureMemberCfg();
 if(amount||points)m._balAt=Date.now();
 if(points&&type!=="积分过期")
  pointsBatchReconcile(m,Math.max(0,(+m.points||0)-points));
 /* 积分负债抵扣: 新得积分先抵 pointsDebt, 流水记净得, 欠分不悬空 */
 if(points>0&&(m.pointsDebt||0)>0&&type!=="积分过期"){
  var _debtOff=Math.min(m.pointsDebt,points);
  m.pointsDebt-=_debtOff;
  m.points=Math.max(0,(m.points||0)-_debtOff);
  points-=_debtOff;
  note=(note||"")+" · 欠分抵扣 "+_debtOff
   +(m.pointsDebt>0?" 仍欠 "+m.pointsDebt:"")}
 /* T778 得分建新批次(各自到期日); 扣分 FIFO 扣最早到期批次。
    积分过期流水由 memPointsExpireCheck 先清批次再记, 这里不重复扣。 */
 if(points>0){
  var _vd=S.memberRules&&S.memberRules.pointsValidDays>0
   ?S.memberRules.pointsValidDays:0;
  if(!Array.isArray(m.pointsBatches))m.pointsBatches=[];
  m.pointsBatches.push({id:uid("pb"),pts:points,remain:points,
   earnedAt:localToday(),expireAt:_vd?couponDatePlus(_vd):"",source:type||""});
  pointsBatchSort(m)}
 else if(points<0&&type!=="积分过期")pointsBatchConsume(m,-points);
 if(points)pointsBatchRefreshExpire(m);
 var _entry={id:uid("ml"),time:today()+" "+nowT(),memberId:m.id,
  name:m.name,phone:m.phone,type:type,amount:amount||0,points:points||0,note:note||"",
  storeId:S.currentStoreId,homeStoreId:m.storeId||"",
  balanceAfter:m.balance,pointsAfter:m.points};
 S.memberLedger.unshift(_entry);
 ledgerArchiveOverflow("memberLedger","memberLedgerArchive",30000);
 return _entry}
/* 会员历史归属只认 memberId: 删除后同手机号重开卡是新 id,
   旧账单/流水不串给新会员。无 memberId 的老数据只认
   手机号且日期不早于开卡日, 开卡前同号历史不继承。 */
