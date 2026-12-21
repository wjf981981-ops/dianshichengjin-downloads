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
function dishPriceBad(d){return validPrice(d&&d.price)==null
 ||(d&&d.member!=null&&d.member!==0&&validPrice(d.member)==null)}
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
function rechargeRefundByLedger(m,ledgerId,refundAmt,note){
 ensureMemberCfg();
 var all=allMemberLedger();
 var entry=all.filter(function(x){return x.id===ledgerId})[0];
 if(!entry||entry.type!=="储值"||entry.memberId!==m.id)
  return{ok:false,error:"先选原充值流水再退款"};
 var orig=+entry.amount||0;
 var already=+entry.refundedPrincipal||0;
 var R=Math.round((+refundAmt||0)*100)/100;
 if(R<=0)return{ok:false,error:"填退款本金"};
 if(already+R>orig+0.001)
  return{ok:false,error:"累计退款超原笔本金：原充 "+money(orig)
   +" 已退 "+money(already)+" 最多再退 "+money(Math.max(0,orig-already))};
 var pend=entry.pendingId?rechargePendingList().filter(function(p){
  return p.id===entry.pendingId})[0]:null;
 var giftOrig=entry.giftAmt!=null?+entry.giftAmt:(pend?+pend.gift||0:0);
 /* 套餐没明确选「扣回赠送额」时默认按比例扣回: 退100/原充500赠50
    只扣赠送10, 不能把剩余赠送23.86全扣(多扣13.86) */
 var rule=entry.refundRule||(pend&&pend.refundRule)
  ||m.lastPackRefundRule||"proportional";
 var cumR=Math.round((already+R)*100)/100;
 var giftTarget=rule==="keep"?0:rule==="proportional"
  ?Math.round(giftOrig*cumR/orig*100)/100
  :Math.min(giftOrig,cumR);
 var giftClaw=Math.max(0,Math.round(
  (giftTarget-(+entry.giftClawed||0))*100)/100);
 giftClaw=Math.min(giftClaw,Math.max(0,+m.giftBalance||0));
 var balAfter=Math.round(((+m.balance||0)-R-giftClaw)*100)/100;
 if(balAfter<0)return{ok:false,error:"余额不足：退本金 "+money(R)
  +" 赠送扣回 "+money(giftClaw)+" 超当前余额 "+money(m.balance)};
 /* 先算活动奖励回收(不落账), 确认余额够再执行 */
 var ratio=orig>0?cumR/orig:0,grantBal=0,grantPts=0,grantPlan=[];
 (entry.grantLedgerIds||[]).forEach(function(gid){
  var g=all.filter(function(x){return x.id===gid})[0];
  if(!g||g.type==="储值"||g.type==="储值赠送")return;
  var amtTgt=(+g.amount||0)>0?Math.round(g.amount*ratio*100)/100:0;
  var ptsTgt=(+g.points||0)>0?Math.floor(g.points*ratio):0;
  var amtDelta=Math.max(0,Math.round((amtTgt-(+g._recoveredAmt||0))*100)/100);
  var ptsDelta=Math.max(0,ptsTgt-(+g._recoveredPts||0));
  if(amtDelta>0||ptsDelta>0)grantPlan.push(
   {g:g,amt:amtDelta,pts:ptsDelta,amtTgt:amtTgt,ptsTgt:ptsTgt})});
 /* 原笔赠送积分按比例回收 */
 var ptsOrig=+entry.points||0;
 var ptsTarget=Math.floor(ptsOrig*ratio);
 var ptsClaw=Math.max(0,ptsTarget-(+entry._ptsClawed||0));
 /* 执行 */
 m.balance=balAfter;
 m.giftBalance=Math.max(0,Math.round(((+m.giftBalance||0)-giftClaw)*100)/100);
 if(m.giftBalance>m.balance)m.giftBalance=m.balance;
 entry.refundedPrincipal=cumR;
 entry.giftClawed=Math.round(((+entry.giftClawed||0)+giftClaw)*100)/100;
 entry._ptsClawed=(+entry._ptsClawed||0)+ptsClaw;
 memberLedger(m,"储值退款",-Math.round((R+giftClaw)*100)/100,0,
  (note||"储值退款")+" · 原流水 "+entry.id+" 原充 "+money(orig)
  +" 累计已退 "+money(cumR)
  +(giftClaw>0?" 赠送扣回 "+money(giftClaw):"")
  +" · "+money(balAfter+R+giftClaw)+" → "+money(balAfter));
 if(ptsClaw>0){
  var havePts=+m.points||0,takePts=Math.min(havePts,ptsClaw);
  m.points=havePts-takePts;
  if(ptsClaw>takePts)m.pointsDebt=(m.pointsDebt||0)+(ptsClaw-takePts);
  grantPts+=ptsClaw;
  memberLedger(m,"储值赠积分回收",0,-ptsClaw,
   "原流水 "+entry.id+" 退款回收赠送积分")}
 grantPlan.forEach(function(plan){
  var g=plan.g,gm=memberById(g.memberId)||m;
  g._recoveredAmt=plan.amtTgt;g._recoveredPts=plan.ptsTgt;
  if(plan.amt>0){
   var takeBal=Math.min(Math.max(0,+gm.balance||0),plan.amt);
   gm.balance=Math.round(((+gm.balance||0)-takeBal)*100)/100;
   gm.giftBalance=Math.max(0,Math.min(gm.balance,
    Math.round(((+gm.giftBalance||0)-takeBal)*100)/100));
   grantBal=Math.round((grantBal+takeBal)*100)/100;
   memberLedger(gm,"活动奖励回收",-plan.amt,0,
    g.type+" · 原流水 "+entry.id+" 退款回收"
    +(takeBal<plan.amt?"（余额已花掉，少回收 "
      +money(plan.amt-takeBal)+" 记账）":""))}
  if(plan.pts>0){
   var hp=+gm.points||0,tp=Math.min(hp,plan.pts);
   gm.points=hp-tp;
   if(plan.pts>tp)gm.pointsDebt=(gm.pointsDebt||0)+(plan.pts-tp);
   grantPts+=plan.pts;
   memberLedger(gm,"活动奖励回收",0,-plan.pts,
    g.type+" · 原流水 "+entry.id+" 退款回收积分")}});
 var couponRecovered=0;
 if(cumR>=orig-0.001){
  (entry.grantCouponIds||[]).forEach(function(cid){
   var c=(m.coupons||[]).filter(function(x){return x.id===cid})[0];
   if(c&&!c.used){
    m.coupons=m.coupons.filter(function(x){return x.id!==cid});
    couponRecovered++;
    memberLedger(m,"赠券回收",0,0,c.name+" · 原流水 "+entry.id+" 全额退款回收")}
   else if(c&&c.used)
    memberLedger(m,"赠券已用",0,0,c.name+" · 原流水 "+entry.id+" 已使用无法回收，记账")});
  if(couponRecovered)
   m.coupon=m.coupons.filter(function(c){return !c.used})[0]||m.coupons[0]||null}
 flushSave();
 return{ok:true,cash:R,giftClaw:giftClaw,grantBal:grantBal,
  grantPts:grantPts,couponRecovered:couponRecovered,rule:rule,
  balanceAfter:m.balance,giftAfter:m.giftBalance,
  remaining:Math.round((orig-cumR)*100)/100}}
/* 储值退款预览(不落账): 与 rechargeRefundByLedger 同公式算赠送扣回,
   预览余额=实际退后余额, 商家确认前看得到多扣多少 */
function rechargeRefundPreview(m,ledgerId,refundAmt){
 var entry=allMemberLedger().filter(function(x){return x.id===ledgerId})[0];
 if(!entry||entry.type!=="储值"||entry.memberId!==m.id)return null;
 var orig=+entry.amount||0,already=+entry.refundedPrincipal||0;
 var R=Math.round((+refundAmt||0)*100)/100;
 if(R<=0||orig<=0)return null;
 var pend=entry.pendingId?rechargePendingList().filter(function(x){
  return x.id===entry.pendingId})[0]:null;
 var giftOrig=entry.giftAmt!=null?+entry.giftAmt:(pend?+pend.gift||0:0);
 var rule=entry.refundRule||(pend&&pend.refundRule)
  ||m.lastPackRefundRule||"proportional";
 var cumR=Math.round((already+R)*100)/100;
 var giftTarget=rule==="keep"?0:rule==="proportional"
  ?Math.round(giftOrig*cumR/orig*100)/100:Math.min(giftOrig,cumR);
 var giftClaw=Math.min(Math.max(0,Math.round(
  (giftTarget-(+entry.giftClawed||0))*100)/100),
  Math.max(0,+m.giftBalance||0));
 return{cash:R,giftClaw:giftClaw,rule:rule,orig:orig,
  balanceAfter:Math.round(((+m.balance||0)-R-giftClaw)*100)/100,
  over:already+R>orig+0.001}}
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
function couponIssueLimited(tpl,targets,way,issueTpl){
 ensureMemberCfg();ensureMarketingCfg();
 if(!tpl||!tpl.on)return 0;
 var done=0;
 targets.forEach(function(m){
  if(tpl.stock<=0)return;
  var mine=(m.coupons||[]).filter(function(c){return c.tplId===tpl.id}).length;
  if(mine>=(tpl.perLimit||1))return;
  if(m.phone){
   var samePhone=0;
   S.members.forEach(function(x){if(x.phone===m.phone)
    samePhone+=(x.coupons||[]).filter(function(c){return c.tplId===tpl.id}).length});
   if(samePhone>=(tpl.phoneLimit||tpl.perLimit||1))return}
  issueCouponTo(m,issueTpl||tpl,way);
  tpl.stock--;tpl.issued=(tpl.issued||0)+1;done++});
 if(done){
  if(!Array.isArray(S.couponLog))S.couponLog=[];
  S.couponLog.unshift({time:localToday()+" "+nowT(),name:tpl.name,n:done,way:way})}
 save();return done}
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
function promoStatsRollback(b,target,m){
 var stats=b._promoStats;
 if(!Array.isArray(stats)||!stats.length){
  stats=[];
  (b.promoList||[]).forEach(function(x){stats.push({kind:"promo",id:x.id,
   off:x.off||0,revenue:b.payable||0,used:1})});
  if(!stats.length&&b.promoOff>0){
   var _fp=(S.promos||[]).filter(function(p){return p.name===b.promoName})[0];
   if(_fp)stats.push({kind:"promo",id:_fp.id,off:b.promoOff,
    revenue:b.payable||0,used:1})}
  if(b.memberPromoOff>0){
   var _fm=(S.memberPromos||[]).filter(function(p){
    return b.memberPromoId?p.id===b.memberPromoId:p.name===b.memberPromoName})[0];
   if(_fm)stats.push({kind:"mpromo",id:_fm.id,off:b.memberPromoOff,
    revenue:b.payable||0,used:1})}
  b._promoStats=stats}
 stats.forEach(function(st){
  var p=(st.kind==="mpromo"?(S.memberPromos||[]):(S.promos||[]))
   .filter(function(x){return x.id===st.id})[0];
  if(!p)return;
  function cum(total,key){var tgt=Math.round((total||0)*target*100)/100;
   var d=Math.round((tgt-(st[key]||0))*100)/100;st[key]=tgt;return d}
  var offD=cum(st.off,"_rbOff"),revD=cum(st.revenue,"_rbRev");
  if(st.kind==="mpromo")
   p.offTotal=Math.max(0,Math.round(((p.offTotal||0)-offD)*100)/100);
  else p.discountTotal=Math.max(0,
   Math.round(((p.discountTotal||0)-offD)*100)/100);
  p.revenue=Math.max(0,Math.round(((p.revenue||0)-revD)*100)/100);
  if(target>=1&&!st._rbUsed){st._rbUsed=1;
   if(st.used){p.used=Math.max(0,(p.used||0)-st.used);
    if(st.kind==="promo"
     &&p.todayDate===String(b.date||"").slice(0,10)&&p.todayUsed>0)
     p.todayUsed=Math.max(0,p.todayUsed-st.used);
    if(m&&m.promoCounts&&m.promoCounts[p.id]>0)
     m.promoCounts[p.id]=Math.max(0,m.promoCounts[p.id]-st.used);
    if(m&&st.kind==="mpromo"){
     var _pd=m.promoDaily&&m.promoDaily[p.id];
     if(_pd&&_pd.date===String(b.date||"").slice(0,10)&&_pd.n>0)
      _pd.n=Math.max(0,_pd.n-st.used)}}}})}
function issueCouponTo(m,tpl,source){ensureMemberCfg();
 var c={id:uid("mc"),tplId:tpl.id||"",name:tpl.name,type:tpl.type||"满减券",
  amount:tpl.amount||0,threshold:tpl.threshold||0,discountRate:tpl.discountRate||0,
  maxOff:tpl.maxOff||0,dishId:tpl.dishId||"",dishName:tpl.dishName||"",cat:tpl.cat||"",
  channels:tpl.channels||"堂食,外卖,自提",timeFrom:tpl.timeFrom||"",timeTo:tpl.timeTo||"",
  weekdays:tpl.weekdays||"",perOrderLimit:tpl.perOrderLimit||1,
    stackable:tpl.stackable!==false,desc:tpl.desc||"",level:tpl.level||"全部会员",
  refundReturn:tpl.refundReturn!==false,expireRemindDays:tpl.expireRemindDays||3,
  transferable:!!tpl.transferable,price:tpl.price||0,
  storeIds:Array.isArray(tpl.storeIds)?tpl.storeIds.slice()
   :(groupStoreIdsOf(S.currentStoreId).length
     ?groupStoreIdsOf(S.currentStoreId)
     :(S.currentStoreId?[S.currentStoreId]:[])),
  used:false,issuedAt:today(),phone:m.phone||"",
  effectiveAt:couponDatePlus(tpl.delayDays||0),
  expireAt:couponDatePlus((tpl.delayDays||0)+(tpl.days||30)),
  source:source||"发券"};
 m.coupons.unshift(c);m.coupon=c;
 grantRecord({kind:"coupon",memberId:m.id,couponId:c.id,
  name:c.name,amount:c.amount||0});
 memberLedger(m,"发券",0,0,c.name+"（满"+c.threshold+"减"+c.amount+"）· "+c.source);
 return c}
function memberCouponsModal(mid){
 var m=memberById(mid);if(!m)return;
 ensureMemberCfg();ensureMarketingCfg();
 if(!Array.isArray(m.coupons))m.coupons=[];
 m.coupons.forEach(function(c){if(!c.id)c.id=uid("mc")});
 var todayS=localToday();
 function stOf(c){return c.used?"used":(c.expireAt&&c.expireAt<todayS?"expired":"unused")}
 function daysLeft(c){if(!c.expireAt)return null;
  return Math.round((new Date(c.expireAt+"T12:00:00")-new Date(todayS+"T12:00:00"))/86400000)}
 function row(c){
  var st=stOf(c),dl=daysLeft(c);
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
   +'<button class="btn danger" data-act="member-coupon-del" data-id="'+m.id
   +'" data-v="'+c.id+'">删除</button></div>'}
 function sec(title,st){
  var list=m.coupons.filter(function(c){return stOf(c)===st});
  return '<h3 style="margin:16px 0 4px">'+title+'（'+list.length+' 张）</h3>'
   +(list.length?list.map(row).join(""):'<p class="muted">暂无</p>')}
 var tpls=S.coupons.filter(function(c){return c.on});
 var opts=tpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
  +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("");
 var mx=S.mktExtra||{};
 function packOpts(sel){return '<option value="">无</option>'+tpls.map(function(c){
  return '<option value="'+c.id+'"'+(sel===c.id?" selected":"")+'>'+esc(c.name)+"</option>"}).join("")}
 var unused=m.coupons.filter(function(c){return stOf(c)==="unused"}).length;
 showModal("<h2>优惠券 · "+esc(m.name)+"</h2>"
  +'<p class="muted" style="margin-top:0">卡号 '+esc(m.cardNo||"—")+' · 共 '
  +m.coupons.length+' 张 · 未用 '+unused+' 张</p>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end">'
  +'<label class="f grow"><span>发券</span><select id="mc-tpl">'
  +(opts||'<option value="">暂无已启用优惠券（先去营销活动启用）</option>')+'</select></label>'
  +'<label class="f" style="width:90px"><span>张数</span>'
  +'<input id="mc-qty" type="number" min="1" max="99" value="1"></label>'
  +'<button class="btn pri big" data-act="member-coupon-issue" data-id="'+m.id+'">发券</button></div>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:10px">'
  +'<label class="f grow"><span>发券包</span><input id="mc-pack-name" value="'
  +esc(mx.packName||"会员权益包")+'"></label>'
  +'<label class="f grow"><span>包内券1</span><select id="mc-pack1">'+packOpts(mx.packC1)+'</select></label>'
  +'<label class="f grow"><span>包内券2</span><select id="mc-pack2">'+packOpts(mx.packC2)+'</select></label>'
  +'<label class="f grow"><span>包内券3</span><select id="mc-pack3">'+packOpts(mx.packC3)+'</select></label>'
  +'<button class="btn pri big" data-act="member-coupon-pack" data-id="'+m.id+'">发券包</button></div>'
  +sec("未用","unused")+sec("已用","used")+sec("已过期","expired")
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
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
function sendMemberSms(members,content,kind){ensureMemberCfg();
 var n=0;
 members.forEach(function(m){
  var entry=smsEnqueue({time:today()+" "+nowT(),memberId:m.id,
   phone:m.phone||"",name:m.name,
   text:content.replace(/\{姓名\}/g,m.name).replace(/\{店名\}/g,S.store.name)
    .replace(/\{等级\}/g,m.level).replace(/\{积分\}/g,m.points)
    .replace(/\{余额\}/g,money(m.balance)),
   kind:kind||"会员短信"});
  if(m.id)memberLedger(m,"短信",0,0,(kind||"会员短信")+" · "+entry.status
   +(entry.failReason?"（"+entry.failReason+"）":"")
   +" · 扣"+entry.billed+"条");
  if(entry.status==="发送成功"||String(entry.status).indexOf("待发送")===0)n++});
 S.smsQueue=S.smsQueue.slice(0,1000);
 log("会员短信",(kind||"会员短信")+" "+n+" 人");
 return n}

/* 提成人：办卡/储值可选经理等人员，默认当前登录人，小票必打提成人 */
function commissionPeople(){var out=[],seen={};
 function add(n){n=String(n||"").trim();if(n&&!seen[n]){seen[n]=1;out.push(n)}}
 try{add(loginPersonName())}catch(e){}
 try{(cxEnsure().people||[]).forEach(function(x){add(x&&x.name)})}catch(e){}
 (S.staff||S.employees||[]).forEach(function(x){add(x&&x.name)});
 if(!out.length)out.push("经理");return out}
function commissionFieldHtml(id,cur){var people=commissionPeople();
 cur=cur||people[0];
 return '<label class="f"><span>提成人</span><select id="'+id+'" aria-label="提成人">'
  +people.map(function(n){return '<option'+(n===cur?" selected":"")+'>'+esc(n)+"</option>"}).join("")
  +"</select></label>"}
function printMemberTicket(m,title,amt,gift,pts,method,commission){
 commission=commission||m.commissionPerson||loginPersonName()||"经理";
 var lines=[S.store.name,title,"------------------------------",
  "会员："+m.name+"  "+(m.level||""),
  "卡号："+(m.cardNo||"")+(m.phone?"  手机："+maskPhone(m.phone):""),
  "日期："+today()+" "+nowT()];
 if(amt)lines.push((title.indexOf("储值")>=0?"储值金额：":"开卡储值：")+money(amt));
 if(m.cardFee>0&&title.indexOf("储值")<0)lines.push("开卡费："+money(m.cardFee)+(m.cardFeeMethod?"（"+m.cardFeeMethod+"）":""));
 if(gift)lines.push("赠送金额："+money(gift));
 if(pts)lines.push("赠送积分："+pts);
 if(method)lines.push("收款方式："+method);
 lines.push("余额："+money(m.balance||0)+"  积分："+(m.points||0));
 lines.push("提成人："+commission);
 lines.push("操作人："+(loginPersonName()||commission));
 lines.push("------------------------------","谢谢光临，欢迎再来");
 return enqueuePrint(title+" "+m.name,lines.join("\n"),"前台","",
  {auto:true,ticketType:title.indexOf("储值")>=0?"stored":"member"})}
/* 结账短信：会员结账后自动排队发送；通道未接通如实标待发送，不假装收到 */
function checkoutSms(bill){try{
 if(S.settings&&S.settings.smsCheckout===false)return null;
 var phone=bill.memberPhone||"";
 if(!/^1[3-9]\d{9}$/.test(String(phone).replace(/[\s-]/g,"")))return null;
 var m=bill.memberId?memberById(bill.memberId):null;
 var text="【"+S.store.name+"】您本次消费"+money(bill.paid)+"（"+bill.method+"）"
  +(bill.label?"，"+bill.label:"")+"，单号"+bill.id
  +(m?"，余额"+money(m.balance||0)+"，积分"+(m.points||0):"")+"。谢谢光临！";
 var entry=smsEnqueue({time:today()+" "+nowT(),memberId:bill.memberId||"",
  phone:phone,name:bill.memberName||"",text:text,kind:"结账短信",billId:bill.id});
 if(m)memberLedger(m,"短信",0,0,"结账短信 · "+entry.status
  +(entry.failReason?"（"+entry.failReason+"）":""));
 return entry}catch(e){return null}}
function billDbQuery(from,to){try{
 if(!(window.dscjDb&&window.dscjDb.bigPage))return 0;
 var key=testMode?"pcpos_test_v1":"pcpos_v1";
 var fromTs=from?new Date(from+"T00:00:00").getTime():0;
 var toTs=to?new Date(to+"T23:59:59").getTime():Date.now();
 var have={};(S.bills||[]).forEach(function(b){have[b.id]=b});var added=0;
 var _totalAll=0,_fetchedAll=0;
 [false,true].forEach(function(arch){
  var offset=0,total=null,guard=0;
  while(guard++<200){
   var r=window.dscjDb.bigPage(key,"bills",{archive:arch,fromTs:fromTs,toTs:toTs,limit:1000,offset:offset});
   if(!r||!r.ok)break;
   if(total==null){total=(typeof r.total==="number")?r.total:(r.rows||[]).length;_totalAll+=total}
   var rows=r.rows||[];_fetchedAll+=rows.length;
   rows.forEach(function(b){
    if(b&&b.id&&!have[b.id]){S.bills.push(b);have[b.id]=b;added++}});
   offset+=rows.length;
   if(!rows.length||offset>=total)break}});
 window._billDbQueryInfo={total:_totalAll,fetched:_fetchedAll,added:added,from:from||"",to:to||""};
 if(_fetchedAll<_totalAll){try{toast("账单共 "+_totalAll+" 单，只取到 "+_fetchedAll+" 单，还有 "+(_totalAll-_fetchedAll)+" 单没取全，报表/导出会少单，请缩小日期范围再查")}catch(e){}}
 if(added)S.bills.sort(function(a,b){
  return String(b.date||"")+String(b.time||"")<String(a.date||"")+String(a.time||"")?-1:1});
 return added}catch(e){return 0}}
function birthdayInDays(m){if(!m.birthday)return null;
 var p=String(m.birthday).slice(-5).split("-");if(p.length!==2)return null;
 var now=new Date(),y=now.getFullYear();
 var d=new Date(y,parseInt(p[0],10)-1,parseInt(p[1],10));
 var t0=new Date(y,now.getMonth(),now.getDate());
 if(d<t0)d=new Date(y+1,parseInt(p[0],10)-1,parseInt(p[1],10));
 return Math.round((d-t0)/86400000)}
function memberLevelsSorted(){ensureMemberCfg();
 return S.memberLevels.slice().sort(function(a,b){return a.threshold-b.threshold})}
/* 商家已有等级：会员里实际存在的等级（没有会员的等级不在会员查询下拉里出现） */
function existingMemberLevels(){var has={};
 (S.members||[]).forEach(function(m){if(m&&m.level)has[m.level]=1});
 return memberLevelsSorted().filter(function(l){return has[l.name]})}
function levelOf(m){var lv=memberLevelsSorted();
 return lv.filter(function(l){return l.name===(m&&m.level)})[0]||lv[0]}
function nextLevelOf(m){var lv=memberLevelsSorted(),cur=levelOf(m);
 for(var i=0;i<lv.length;i++)if(lv[i].threshold>cur.threshold)return lv[i];return null}
function memberPromoActive(p,table){if(!p.on)return false;
 if(!promoMarketOk(p,table||null))return false;
 var t=localToday();
 if(!S.mktRules||S.mktRules.autoOnline!==false){
  if(p.start&&t<p.start)return false;if(p.end&&t>p.end)return false}
 if(p.channelStrict&&p.channel&&S.mktChannels
  &&S.mktChannels[p.channel]===false)return false;
 if(p.weekdays&&p.weekdays.split(",").indexOf(String(new Date().getDay()))<0)
  return false;
 if(p.cycleType==="monthly"&&p.cycleDay>0
  &&new Date().getDate()!==p.cycleDay)return false;
 if(p.cycleType==="weekly"&&p.cycleDay!=null&&p.cycleDay!==""
  &&new Date().getDay()!==p.cycleDay)return false;
 return true}
function storeRecOf(id){return (S.storeAccounts||[]).filter(function(x){
 return x.id===id})[0]||null}
function groupStoreIdsOf(storeId){var rec=storeRecOf(storeId);
 if(!rec||!rec.groupId)return[];
 return (S.storeAccounts||[]).filter(function(x){
  return x.groupId===rec.groupId}).map(function(x){return x.id})}
function grpStoreOk(item){if(!item)return true;
 if(Array.isArray(item.storeIds)&&item.storeIds.length)
  return item.storeIds.indexOf(S.currentStoreId)>=0;
 if(Array.isArray(item.storeIds)&&!item.storeIds.length)return true;/* 不选门店=全部门店(含本店)，新建活动默认生效 */
 /* 未设适用门店=集团旗下全店；当前店不在任何集团（或与集团无关）不生效。
    本机无集团门店时（单店）本店活动照常生效 */
 var cur=storeRecOf(S.currentStoreId);
 if(cur&&cur.groupId)return true;
 var hasGroupStores=(S.storeAccounts||[]).some(function(x){return x.groupId});
 if(cur&&!cur.groupId&&hasGroupStores)return false;
 return true}
function memberCrossBlocked(m){
 if(!m||!m.storeId||!S.currentStoreId||m.storeId===S.currentStoreId)
  return false;
 if(S.memberRules&&S.memberRules.crossStore===false)return true;
 var home=storeRecOf(m.storeId),cur=storeRecOf(S.currentStoreId);
 if(!home||!cur||!home.groupId||home.groupId!==cur.groupId)return true;
 var g=(S.groups||[]).filter(function(x){return x.id===cur.groupId})[0];
 if(g){
  if(g.sync&&g.sync.member===false)return true;
  var sel=g.syncStores&&g.syncStores.member;
  if(Array.isArray(sel)&&(sel.indexOf(m.storeId)<0
   ||sel.indexOf(S.currentStoreId)<0))return true}
 return false}
function memberPromoAudienceOk(p,m){
 if(!grpStoreOk(p))return false;
 if(!m)return false;
 if(p.level&&p.level!=="全部会员"&&p.level!==m.level)return false;
 if(p.tag&&memAutoTags(m).indexOf(p.tag)<0)return false;
 if(p.rfm&&typeof memSegment==="function"&&memSegment(m)!==p.rfm)return false;
 if(Array.isArray(p.storeIds)&&p.storeIds.length&&p.storeIds.indexOf(S.currentStoreId)<0)return false;if(p.storeScope&&p.storeScope!=="全部"&&p.storeScope!=="全部门店"&&p.storeScope!==S.currentStoreId&&!(Array.isArray(p.storeIds)&&p.storeIds.length))return false;
 if(p.balanceMin>0&&(m.balance||0)<p.balanceMin)return false;
 if(p.cardType&&p.cardType!=="全部"&&(m.cardType||"个人卡")!==p.cardType)return false;
 if(p.segName&&(m.tags||[]).indexOf(p.segName)<0
  &&!(typeof memSegment==="function"&&memSegment(m)===p.segName))return false;
 return true}
function memberPromoFor(m,type,table){ensureMemberCfg();
 return S.memberPromos.filter(function(p){return p.type===type&&memberPromoActive(p,table)
  &&memberPromoAudienceOk(p,m)})[0]}
function mpTimeOk(p){if(!p.timeFrom&&!p.timeTo)return true;
 var hm=nowT().slice(0,5);
 return inTimeWindow(hm,p.timeFrom||"",p.timeTo||"")}
function mpChannelOk(p,ctx){if(!p.channels)return true;
 var ch=ctx==="fast"?"自提":ctx==="delivery"?"外卖":"堂食";
 return p.channels.split(",").indexOf(ch)>=0}
function mpLimitOk(p,m){
 if(p.quota>0&&(p.used||0)>=p.quota)return false;
 if(p.budget>0&&(p.offTotal||0)>=p.budget)return false;
 if(m&&p.perLimit>0&&((m.promoCounts||{})[p.id]||0)>=p.perLimit)return false;
 if(m&&p.dailyLimit>0){var d=(m.promoDaily||{})[p.id];
  if(d&&d.date===localToday()&&d.n>=p.dailyLimit)return false}
 return true}
function mpRecordUse(p,m,off,revenue){if(!p)return;
 promoStatRecord("mpromo",p,off,revenue,1);
 p.used=(p.used||0)+1;
 p.offTotal=Math.round(((p.offTotal||0)+(off||0))*100)/100;
 p.revenue=Math.round(((p.revenue||0)+(revenue||0))*100)/100;
 if(m){if(!m.promoCounts)m.promoCounts={};
  m.promoCounts[p.id]=(m.promoCounts[p.id]||0)+1;
  if(!m.promoDaily)m.promoDaily={};
  var d=m.promoDaily[p.id];
  if(!d||d.date!==localToday())d=m.promoDaily[p.id]={date:localToday(),n:0};
  d.n++}}
function mpLineBase(p,items){
 if(!p.dishId&&!p.cat)return null;
 var line=0;
 (items||[]).forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId);
  if(p.dishId&&i.dishId!==p.dishId)return;
  if(p.cat&&(!d||d.cat!==p.cat))return;
  line+=i.price*i.qty});
 return line}
function mpBirthdayDiff(m){if(!m||!m.birthday)return null;
 var now=new Date(),b=String(m.birthday).slice(-5).split("-");
 if(b.length<2)return null;
 var bd=new Date(now.getFullYear(),parseInt(b[0],10)-1,parseInt(b[1],10));
 var t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 return Math.round((t0-bd)/86400000)}
function mpBirthdayOk(p,m){var diff=mpBirthdayDiff(m);if(diff==null)return false;
 var ahead=p.birthdayAwardAhead||0;
 if(p.birthdayRange==="month"){
  var now=new Date(),b=String(m.birthday).slice(-5).split("-");
  if(now.getMonth()+1!==parseInt(b[0],10)){
   /* 提前发奖跨到上月末 */
   if(!(ahead>0&&diff<0&&diff>=-ahead))return false}
  return true}
 if(p.birthdayRange==="week"){
  var now2=new Date(),bd=new Date(now2.getFullYear(),
   parseInt(String(m.birthday).slice(-5).split("-")[0],10)-1,
   parseInt(String(m.birthday).slice(-5).split("-")[1],10));
  var dow=(bd.getDay()+6)%7;
  var mon=new Date(bd);mon.setDate(bd.getDate()-dow-ahead);
  var sun=new Date(bd);sun.setDate(bd.getDate()+(6-dow));
  var t0=new Date(now2.getFullYear(),now2.getMonth(),now2.getDate());
  return t0>=mon&&t0<=sun}
 return diff>=-(p.birthdayBefore||0)-ahead&&diff<=(p.birthdayAfter||0)}
function mpPointsRate(p){return p?(p.pointsRate>0?p.pointsRate:(p.gift>0?p.gift:2)):1}
function doublePointsPromo(m){var p=memberPromoFor(m,"会员日双倍积分",coMarketTable());
 return p&&mpTimeOk(p)&&mpLimitOk(p,m)?p:null}
function rechargePromo(m){
 var p=memberPromoFor(m,"充值赠送")||memberPromoFor(m,"储值套餐");
 if(!p)return null;
 var hasTier=(p.tiers||[]).some(function(t){return t.amt>0&&t.gift>0});
 return (hasTier||(p.amt>0&&p.gift>0))&&mpLimitOk(p,m)?p:null}
/* 会员活动结账自动抵扣：专享满减/自定义/会员日折扣/权益卡/拉新有礼（新会员首单）/
   生日礼（生日窗口内），等级、日期、星期、时段、渠道、菜品/分类、满额、限次、
   名额、预算、叠加都对上才抵，多个同时符合取抵得最多的一个 */
function memberPromoOffFor(m,sub,items,ctx,otherOff){
 if(!m)return{off:0,promo:null};
 ensureMemberCfg();
 var cands=[];
 S.memberPromos.forEach(function(p){
  if(!memberPromoActive(p,coMarketTable()))return;
  if(!memberPromoAudienceOk(p,m))return;
  if(!mpTimeOk(p)||!mpChannelOk(p,ctx))return;
  if(!mpLimitOk(p,m))return;
  if(p.stackable===false&&(otherOff||0)>0)return;
  if(p.amt>0&&sub<p.amt&&p.type!=="小额储值当餐折扣")return;
  var typeOk=p.type==="会员专享满减"||p.type==="自定义"
   ||p.type==="会员日折扣"||p.type==="权益卡"||p.type==="满折"
   ||p.type==="买2赠1"||p.type==="第二件半价"||p.type==="N件X元"
   ||p.type==="低价换购"||p.type==="储值免单"
   ||p.type==="小额储值当餐折扣"||p.type==="免配送费"
   ||p.type==="首单有礼"&&!S.bills.some(function(b){
      return b.memberPhone===m.phone&&!b.voided})
   ||p.type==="节日有礼"||p.type==="推荐有礼"&&m.joinedAt===today()
     &&!S.bills.some(function(b){return b.memberPhone===m.phone&&!b.voided})
   ||(p.type==="拉新有礼"&&m.joinedAt===today()
     &&!S.bills.some(function(b){return b.memberPhone===m.phone&&!b.voided}))
   ||(p.type==="生日礼"&&mpBirthdayOk(p,m));
  if(!typeOk)return;
  var line=mpLineBase(p,items);
  if(line!=null&&line<=0)return;
  var rewardBase=p.rewardScope?Math.max(0,sub-(otherOff||0)):sub;
  if(p.amt>0&&rewardBase<p.amt)return;
  var base=line!=null?line:rewardBase,off=0;
  var units=[];
  (items||[]).forEach(function(i){
   if(i.status==="returned"||isGiftItem(i))return;
   var d=dishById(i.dishId);
   if(p.dishId&&i.dishId!==p.dishId)return;
   if(p.cat&&(!d||d.cat!==p.cat))return;
   for(var u=0;u<i.qty;u++)units.push(i.price)});
  units.sort(function(a,b){return b-a});
  if(p.type==="买2赠1"){
   var groups=Math.floor(units.length/3);
   for(var g=0;g<groups;g++)
    off+=p.giftPriceMode==="high"?units[g*3]:units[g*3+2]}
  else if(p.type==="第二件半价"){
   for(var g2=1;g2<units.length;g2+=2)off+=units[g2]*0.5}
  else if(p.type==="N件X元"&&p.nQty>0&&p.nPrice>0){
   var ng=Math.floor(units.length/p.nQty);
   for(var g3=0;g3<ng;g3++){
    var sum=0;for(var k=0;k<p.nQty;k++)sum+=units[g3*p.nQty+k];
    off+=Math.max(0,sum-p.nPrice)}}
  else if(p.type==="低价换购"){
   var swap=(items||[]).filter(function(i){
     return i.dishId===p.giftDishId&&i.status!=="returned"})[0];
   if(!swap)return;
   off=Math.max(0,swap.price-(p.swapPrice||0))}
  else if(p.type==="储值免单"){
   var todayRecharge=allMemberLedger().filter(function(x){
     return x.memberId===m.id&&x.type==="储值"
      &&String(x.time).slice(0,10)===localToday()})
    .reduce(function(a,x){return a+(x.amount||0)},0);
   if(todayRecharge<sub*(p.rechargeMultiple||3))return;
   off=sub}
  else if(p.type==="小额储值当餐折扣"){
   var todayRecharge2=allMemberLedger().filter(function(x){
     return x.memberId===m.id&&x.type==="储值"
      &&String(x.time).slice(0,10)===localToday()})
    .reduce(function(a,x){return a+(x.amount||0)},0);
   if(todayRecharge2<(p.amt||0))return;
   off=p.discountRate>0&&p.discountRate<10
    ?Math.round(base*(1-p.discountRate/10)*100)/100:(p.gift||0)}
  else if(p.type==="免配送费"){
   if(ctx!=="delivery")return;
   off=Math.min(p.gift>0?p.gift:1e9,(window.__mpDeliveryFee||0));
   if(off<=0)return}
 else if(p.type==="N件X元")base=(p.nQty||"N")+"件 "+(p.nPrice||"X")+"，结账自动抵扣";
 else if(p.type==="消费有礼"||p.type==="节日有礼"||p.type==="首单有礼"
  ||p.type==="结账推送券包")
  base=({single:"单次满 "+(p.amt||0),every:"每满 "+(p.amt||0),
    accum:"累计满 "+(p.amt||0),count:"消费满 "+(p.condCount||1)+" 次"})[p.condType||"single"]
   +" 赠"+[p.giftPoints>0?p.giftPoints+"积分":"",
     p.giftBalance>0?"余额 "+p.giftBalance:"",
     p.giftGrowth>0?p.giftGrowth+"成长值":"",
     (p.couponName||p.gift>0)?(p.couponQty||1)+"张"
      +(p.couponName?"「"+p.couponName+"」":""+p.gift+"券"):""]
    .filter(Boolean).join("+")+"，结账自动到账";
 else if(p.type==="签到有礼")base="连续签到满 "+(p.signDays||1)+" 天赠"
  +((p.couponName||p.gift>0)?(p.couponName?"「"+p.couponName+"」":""+p.gift+"券"):"礼品");
 else if(p.type==="抽奖活动")base="消费满 "+(p.amt||0)+" 可抽奖，奖项："+(p.prizes||"");
 else if(p.type==="储值有礼")base="储值满 "+(p.amt||0)+" 赠"
  +(p.couponName?"「"+p.couponName+"」":""+p.gift+"券")+"，储值自动到账";
 else if(p.type==="储值助力返现")base="邀请好友储值，双方返现储值额 "
  +(p.cashbackPct||0)+"% 到赠送余额";
 else if(p.type==="充值送会员")base="储值满 "+(p.amt||0)+" 送"
  +(p.giftLevel||"")+"等级"+(p.giftLevelDays?" "+p.giftLevelDays+"天":"");
 else if(p.type==="储值分销")base="推荐会员储值，推荐人得佣金储值额 "
  +(p.commissionPct||0)+"% 到赠送余额";
 else if(p.type==="评价有礼")base="评价后赠"
  +((p.couponName||p.gift>0)?(p.couponName?"「"+p.couponName+"」":""+p.gift+"券"):"礼品");
 else if(p.discountRate>0&&p.discountRate<10)
   off=Math.round(base*(1-p.discountRate/10)*100)/100;
  else off=((p.type==="拉新有礼"||p.type==="推荐有礼")&&p.inviteeGift>0)
   ?p.inviteeGift:(p.gift||0);
  if(line!=null)off=Math.min(off,line);
  if(p.maxOff>0)off=Math.min(off,p.maxOff);
  if(p.budget>0)off=Math.min(off,Math.round((p.budget-(p.offTotal||0))*100)/100);
  off=Math.round(off*100)/100;
  if(off>0)cands.push({off:off,promo:p})});
 cands.sort(function(a,b){return b.off-a.off});
 return cands.length?cands[0]:{off:0,promo:null}}
function mpGrantCombo(p,m,times,source){
 times=Math.max(1,times||1);var granted=0;
 for(var t=0;t<times;t++){
  if(!mpLimitOk(p,m))break;
  var qty=Math.max(1,p.couponQty||1),tpl=null;
  if(p.couponId)tpl=(S.coupons||[]).filter(function(c){return c.id===p.couponId})[0];
  if(tpl)for(var i=0;i<qty;i++){
   var c=issueCouponTo(m,tpl,source||p.name);
   if(p.packGapDays>0&&i>0){c.expireAt=couponDatePlus((tpl.days||30)+p.packGapDays*i)}
   tpl.stock=Math.max(0,(tpl.stock||0)-1);tpl.issued=(tpl.issued||0)+1}
  else if(p.gift>0&&(p.type==="消费有礼"||p.type==="节日有礼"
    ||p.type==="首单有礼"||p.type==="结账推送券包"||p.type==="签到有礼"
    ||p.type==="评价有礼"||p.type==="抽奖活动"))
   for(var j=0;j<qty;j++){
    var c2=issueCouponTo(m,{name:p.name,amount:p.gift,threshold:p.amt||0},
     source||p.name);
    if(p.packGapDays>0&&j>0)c2.expireAt=couponDatePlus(30+p.packGapDays*j)}
  if(p.giftPoints>0){m.points=(m.points||0)+p.giftPoints;
   grantRecord({kind:"points",memberId:m.id,amount:p.giftPoints,name:p.name});
   memberLedger(m,"活动赠积分",0,p.giftPoints,p.name)}
  if(p.giftBalance>0){m.balance+=p.giftBalance;
   m.giftBalance=(m.giftBalance||0)+p.giftBalance;
   grantRecord({kind:"balance",memberId:m.id,amount:p.giftBalance,name:p.name});
   memberLedger(m,"活动赠余额",p.giftBalance,0,p.name)}
  if(p.giftGrowth>0){m.growth=(m.growth||0)+p.giftGrowth;
   grantRecord({kind:"growth",memberId:m.id,amount:p.giftGrowth,name:p.name});
   memberLedger(m,"活动赠成长值",0,0,p.name+" +"+p.giftGrowth+"成长值")}
  mpRecordUse(p,m,(p.giftBalance||0),0);granted++}
 return granted}
function mpCheckoutGrants(m,sub,payable,ctx){
 ensureMemberCfg();ensureMarketingCfg();
 S.memberPromos.forEach(function(p){
  if(["消费有礼","节日有礼","首单有礼","结账推送券包"].indexOf(p.type)<0)return;
  if(!memberPromoActive(p)||!memberPromoAudienceOk(p,m))return;
  if(!mpTimeOk(p)||!mpChannelOk(p,ctx)||!mpLimitOk(p,m))return;
  if(p.type==="首单有礼"&&S.bills.some(function(b){
    return b.memberPhone===m.phone&&!b.voided}))return;
  var base=p.rewardScope?payable:sub,times=0;
  if(!m.promoProgress)m.promoProgress={};
  var prog=m.promoProgress[p.id]||(m.promoProgress[p.id]={amt:0,n:0});
  if(p.condType==="every"&&p.amt>0)times=Math.floor(base/p.amt);
  else if(p.condType==="accum"&&p.amt>0){
   prog.amt+=base;times=Math.floor(prog.amt/p.amt);
   if(times>0)prog.amt-=times*p.amt}
  else if(p.condType==="count"){
   prog.n++;var need=p.condCount||1;
   times=Math.floor(prog.n/need);if(times>0)prog.n-=times*need}
  else times=(p.amt<=0||base>=p.amt)?1:0;
  /* 阶梯返券：多阶梯只返最高档 */
  var tiers=(p.tiers||[]).filter(function(t){return t.amt>0&&t.gift>0&&base>=t.amt})
   .sort(function(a,b){return b.amt-a.amt});
  if(tiers.length&&times>0){
   issueCouponTo(m,{name:p.name,amount:tiers[0].gift,threshold:0},p.name);
   mpRecordUse(p,m,0,payable);times=0}
  if(times>0){var g=mpGrantCombo(p,m,times,p.name);
   if(g){var rec=S.memberPromos.filter(function(x){return x.id===p.id})[0];
    if(rec){rec.revenue=Math.round(((rec.revenue||0)+payable)*100)/100;
     promoStatRecord("mpromo",rec,0,payable,0)}
    log("会员活动",m.name+"「"+p.name+"」赠送已到账")}}})}
function mpSignin(p,m){
 if(!m.signin)m.signin={last:"",streak:0,total:0};
 var t=localToday();
 if(m.signin.last===t)return{ok:false,msg:"今天已签到"};
 var y=new Date();y.setDate(y.getDate()-1);
 var yStr=fmtLocalDate(y);
 m.signin.streak=(m.signin.last===yStr)?m.signin.streak+1:1;
 m.signin.last=t;m.signin.total++;
 memberLedger(m,"签到",0,0,p.name+" 连续"+m.signin.streak+"天");
 var need=p.signDays||1,granted=0;
 if(m.signin.streak%need===0)granted=mpGrantCombo(p,m,1,"签到有礼");
 return{ok:true,streak:m.signin.streak,granted:granted}}
function birthdayPromoNote(m){
 var p=memberPromoFor(m,"生日礼");
 if(!p||!mpBirthdayOk(p,m))return "";
 return p.desc||("生日礼：赠"+(p.giftDishName||"冰粉")+"一份")}
function mpApplyOpenGift(m){ensureMemberCfg();ensureMarketingCfg();
 var p=memberPromoFor(m,"开卡礼");
 if(!p||!mpLimitOk(p,m))return null;
 var qty=Math.max(1,p.couponQty||1),tpl=null;
 if(p.couponId)tpl=(S.coupons||[]).filter(function(c){return c.id===p.couponId})[0];
 if(tpl){for(var i=0;i<qty;i++){issueCouponTo(m,tpl,"开卡礼");
   tpl.stock=Math.max(0,(tpl.stock||0)-1);tpl.issued=(tpl.issued||0)+1}}
 else if(p.gift>0)for(var j=0;j<qty;j++)
  issueCouponTo(m,{name:p.name,amount:p.gift,threshold:p.amt||0},"开卡礼");
 if(p.giftPoints>0){m.points=(m.points||0)+p.giftPoints;
  memberLedger(m,"开卡礼积分",0,p.giftPoints,p.name)}
 if(p.openBalance>0){m.balance+=p.openBalance;
  m.giftBalance=(m.giftBalance||0)+p.openBalance;
  memberLedger(m,"开卡礼余额",p.openBalance,0,p.name)}
 mpRecordUse(p,m,(tpl?0:p.gift*qty)+(p.openBalance||0),0);
 return p}
/* 储值：固定档位 / 自定义，赠送金额按充值活动算，积分按等级倍数算，均可手改 */
var rcMode="fixed",rcMemberId=null;
function rcGiftFor(amt,m){ensureMemberCfg();
 var p=rechargePromo(m),g=0;
 if(p){var tiers=(p.tiers||[]).filter(function(t){return t.amt>0&&t.gift>0&&amt>=t.amt})
   .sort(function(a,b){return b.amt-a.amt});
  if(tiers.length)g=tiers[0].gift;
  else if(p.amt>0)g=Math.floor(amt/p.amt)*p.gift;
  if(p.budget>0)g=Math.min(g,Math.max(0,p.budget-(p.offTotal||0)))}
 (S.rechargePacks||[]).filter(function(pk){return packOk(pk,m)})
  .forEach(function(pk){
   var times=pk.multipleRule>0
    ?Math.min(pk.multipleRule,Math.floor(amt/pk.amt))
    :(pk.autoMatchDown===false?(amt===pk.amt?1:0):Math.floor(amt/pk.amt));
   if(times<=0)return;
   var pg=pk.giftMode==="ratio"
    ?Math.round(amt*(pk.giftRatio||0))/100
    :times*pk.gift;
   g=Math.max(g,pg)});
 return Math.round(g*100)/100}
function packOk(pk,m){if(!pk.on)return false;
 if(!marketBindCheck(["recharge"],[pk.id],null).ok)return false;
 var t=localToday();
 if(pk.start&&t<pk.start)return false;
 if(pk.end&&t>pk.end)return false;
 if(pk.showCycle==="monthly"&&pk.showDay>0&&new Date().getDate()!==pk.showDay)return false;
 if(pk.showCycle==="weekly"&&pk.showDay!=null&&pk.showDay!==""
  &&new Date().getDay()!==pk.showDay)return false;
 if(pk.level&&pk.level!=="全部会员"&&m&&pk.level!==m.level)return false;
 if(!pk.storeUniversal&&pk.storeScope&&pk.storeScope!=="全部"
  &&pk.storeScope!==S.currentStoreId)return false;
 if(m&&pk.perLimit>0&&((m.packCounts||{})[pk.id]||0)>=pk.perLimit)return false;
 if(m&&pk.maxRechargeTimes>0&&(m.rechargeTimes||0)>=pk.maxRechargeTimes)return false;
 if(m&&pk.firstRechargeOnly&&(m.rechargeTimes||0)>0)return false;
 return true}
function rcPackFor(amt,m){ensureMemberCfg();
 var list=(S.rechargePacks||[]).filter(function(pk){
   return packOk(pk,m)&&amt>=pk.amt})
  .sort(function(a,b){return (a.sort||0)-(b.sort||0)||b.amt-a.amt});
 return list.filter(function(pk){return pk.amt===amt})[0]||list[0]||null}
function rcPointsFor(m,amt){var pk=rcPackFor(amt,m);
 if(pk&&pk.pointsMode==="ratio")return Math.floor(amt*(pk.pointsRatio||0));
 if(pk&&pk.amt===amt)return pk.points||0;/* 套餐档:设置页写多少给多少 */
 return Math.floor(amt*((m&&levelOf(m).pointsRate)||1))}/* 自定义:等级倍数 */
function rcAuto(){var a=parseFloat($("#rc-amt").value)||0,m=memberById(rcMemberId);
 $("#rc-gift").value=rcGiftFor(a,m);$("#rc-points").value=rcPointsFor(m,a)}
function rcRefresh(){var m=memberById(rcMemberId);if(!m)return;
 var amt=parseFloat($("#rc-amt").value)||0,
  gift=Math.max(0,parseFloat($("#rc-gift").value)||0),
  pts=Math.max(0,parseInt($("#rc-points").value,10)||0);
 $$("[data-act='rc-mode']").forEach(function(b){
  b.classList.toggle("on",b.getAttribute("data-v")===rcMode)});
 $$(".rc-tier").forEach(function(b){
  b.classList.toggle("on",rcMode==="fixed"&&parseFloat(b.getAttribute("data-v"))===amt)});
 $("#rc-tiers").style.display=rcMode==="fixed"?"":"none";
 $("#rc-custom-f").style.display=rcMode==="custom"?"":"none";
 $("#rc-preview").textContent="实付 "+money(amt)+" · 赠送金额 "+money(gift)
  +" · 到账 "+money(amt+gift)+" · 赠送积分 "+pts+" 分 → 储值后余额 "
  +money(m.balance+amt+gift)+"（赠送余额 "+money((m.giftBalance||0)+gift)
  +"）· 积分 "+(m.points+pts)}
function applyAutoLevel(m){ensureMemberCfg();
 var lv=memberLevelsSorted(),best=lv[0];
 lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
 var cur=levelOf(m);
 if(best.threshold>cur.threshold){
  if(!S.memberRules.autoUpgrade)return "";
  m.level=best.name;m.levelSince=today();
  m.levelExpireAt=S.memberRules.levelValidDays
   ?daysFromNow(S.memberRules.levelValidDays):"";
  m.keepLevelUntil="";
  log("会员升级",m.name+" "+cur.name+" → "+best.name
   +"（累计消费 "+money(m.totalSpent)+"）");
  return best.name}
 if(best.threshold<cur.threshold){
  if(S.memberRules.downgradeMode==="keep")return "";
  if(m.keepLevelUntil&&localToday()<=m.keepLevelUntil)return "";
  if(S.memberRules.downgradeMode==="expire"
   &&(!m.levelExpireAt||localToday()<=m.levelExpireAt))return "";
  m.level=best.name;m.levelSince=today();
  memberLedger(m,"等级降级",0,0,cur.name+" → "+best.name);
  log("会员降级",m.name+" "+cur.name+" → "+best.name);
  return ""}
 return ""}
/* 全部模块（逐模块停用按这张表） */
var ALL_MODULES=[["biz","营业"],["fast","快餐"],["bills","账单查询"],["holds","挂单"],["call","等位"],
 ["delivery","外卖"],["reports","报表"],["marketing","营销活动"],["members","会员"],["stock","库存"],["printers","打印"],["devices","设备"],["reserve","预订"],["smart","智能中心"],["waiter","服务员点餐"],["service","客服"],
 ["store","店面设置"],["miniapp","小程序"],["system","系统设置"],["tools","工具"],["custom","自定义系统"],["monitor","网络监控"],["chat","通讯中心"],["group","集团管理（含供应链）"],["security","安全防护"]];
/* ---------- 终端监控：所有手机点菜终端（服务员手机 + 客人扫码手机） ---------- */
function opClockAgo(min){var d=new Date(Date.now()-min*60000);
 return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
function defaultTerminals(){return [
 {id:uid("tm"),code:"ZD-01",person:"小王",role:"服务员",account:"服务员账号 · 小王",device:"iPhone 13",os:"iOS · 点餐App v2.6.1",area:"一楼大厅",table:"A1",status:"ordering",activity:"A1 点菜中",cartCount:3,cartAmount:126,lastSeenSec:6,loginAt:"10:02",network:"店内WiFi",signal:"强",battery:82,ip:"192.168.1.31",todayOrders:14,todayAmount:1860},
 {id:uid("tm"),code:"ZD-02",person:"小李",role:"服务员",account:"服务员账号 · 小李",device:"华为 nova 12",os:"鸿蒙 · 点餐App v2.6.1",area:"二楼包间",table:"B1包间",status:"ordering",activity:"B1包间 加菜中",cartCount:5,cartAmount:342,lastSeenSec:11,loginAt:"10:05",network:"店内WiFi",signal:"强",battery:67,ip:"192.168.1.32",todayOrders:9,todayAmount:2415},
 {id:uid("tm"),code:"ZD-03",person:"小张",role:"服务员",account:"服务员账号 · 小张",device:"小米 14",os:"安卓 · 点餐App v2.6.0",area:"露台区",table:"C2",status:"idle",activity:"在线空闲",cartCount:0,cartAmount:0,lastSeenSec:24,loginAt:"10:08",network:"5G",signal:"中",battery:54,ip:"192.168.1.33",todayOrders:7,todayAmount:932},
 {id:uid("tm"),code:"ZD-04",person:"小刘",role:"服务员",account:"服务员账号 · 小刘",device:"OPPO Reno 11",os:"安卓 · 点餐App v2.5.8",area:"二楼包间",table:"B3包间",status:"offline",activity:"离线 · B3包间",cartCount:2,cartAmount:88,lastSeenSec:1560,loginAt:"09:47",network:"店内WiFi",signal:"弱",battery:12,ip:"192.168.1.34",todayOrders:6,todayAmount:1104},
 {id:uid("tm"),code:"ZD-05",person:"陈店长",role:"店长",account:"店长账号 · 陈店长",device:"iPhone 15 Pro",os:"iOS · 点餐App v2.6.1",area:"全店",table:"",status:"idle",activity:"在线巡台",cartCount:0,cartAmount:0,lastSeenSec:18,loginAt:"09:30",network:"店内WiFi",signal:"强",battery:91,ip:"192.168.1.30",todayOrders:3,todayAmount:486},
 {id:uid("tm"),code:"ZD-06",person:"A1 桌客人",role:"客人扫码",account:"扫码点餐 · A1",device:"客人手机",os:"微信小程序扫码",area:"一楼大厅",table:"A1",status:"ordering",activity:"扫码加菜中",cartCount:2,cartAmount:46,lastSeenSec:9,loginAt:"11:18",network:"客人流量/WiFi",signal:"—",battery:0,ip:"扫码会话",todayOrders:1,todayAmount:119},
 {id:uid("tm"),code:"ZD-07",person:"B2包间客人",role:"客人扫码",account:"扫码点餐 · B2包间",device:"客人手机",os:"微信小程序扫码",area:"二楼包间",table:"B2包间",status:"ordering",activity:"扫码点菜中",cartCount:6,cartAmount:428,lastSeenSec:14,loginAt:"11:26",network:"客人流量/WiFi",signal:"—",battery:0,ip:"扫码会话",todayOrders:1,todayAmount:0},
 {id:uid("tm"),code:"ZD-08",person:"A5 桌客人",role:"客人扫码",account:"扫码点餐 · A5",device:"客人手机",os:"微信小程序扫码",area:"一楼大厅",table:"A5",status:"idle",activity:"扫码在线",cartCount:0,cartAmount:0,lastSeenSec:47,loginAt:"11:31",network:"客人流量/WiFi",signal:"—",battery:0,ip:"扫码会话",todayOrders:0,todayAmount:0},
 {id:uid("tm"),code:"ZD-09",person:"小赵",role:"服务员",account:"服务员账号 · 小赵",device:"vivo S18",os:"安卓 · 点餐App v2.6.1",area:"一楼大厅",table:"",status:"offline",activity:"离线",cartCount:0,cartAmount:0,lastSeenSec:7200,loginAt:"—",network:"—",signal:"—",battery:0,ip:"—",todayOrders:0,todayAmount:0}]}
function ensureTerminals(){
 if((!Array.isArray(S.terminals)||!S.terminals.length)&&!S._demoClearedV1)S.terminals=defaultTerminals();
 if(!Array.isArray(S.terminals))S.terminals=[];
 S.terminals.forEach(function(x,i){
  x.id=x.id||uid("tm");x.code=x.code||("ZD-"+(i+1<10?"0":"")+(i+1));
  x.person=x.person||"未命名终端";x.role=x.role||"服务员";
  x.status=["ordering","idle","offline"].indexOf(x.status)>=0?x.status:"idle";
  x.cartCount=x.cartCount||0;x.cartAmount=x.cartAmount||0;
  x.lastSeenSec=x.lastSeenSec||0;x.todayOrders=x.todayOrders||0;x.todayAmount=x.todayAmount||0;
  x.battery=x.battery||0;x.activity=String(x.activity||"").split("，")[0];
  if(x.loggedIn===undefined)x.loggedIn=!!(x.loginAt&&x.loginAt!=="—");
  if(!x.lastActiveAt)x.lastActiveAt=x.loggedIn
    ?opClockAgo(Math.round((x.lastSeenSec||0)/60)):"昨天 21:46"});
 return S.terminals}
/* ---------- 账号操作记录：所有人 登录/退出/开台/点菜/退菜/赠菜/结账/改价 ---------- */
var OP_TYPES=["登录","退出","开台","点菜","退菜","赠菜","结账","改价"];
function defaultAccountOps(){
 function r(min,person,role,type,table,amount,detail){
  return{id:uid("op"),time:opClockAgo(min)+":"+("0"+(min*7%60)).slice(-2),
   person:person,role:role,type:type,table:table||"—",amount:amount||0,detail:detail||""}}
 return [
  r(2,"小王","服务员","点菜","A1",126,"手机点菜 3 件"),
  r(3,"A1 桌客人","客人扫码","点菜","A1",46,"扫码加菜 2 件"),
  r(5,"小李","服务员","点菜","B1包间",342,"手机加菜 5 件"),
  r(8,"B2包间客人","客人扫码","点菜","B2包间",428,"扫码点菜 6 件"),
  r(12,"陈店长","店长","改价","—",88,"招牌水煮鱼 85 → 88"),
  r(15,"小王","服务员","赠菜","A1",10,"赠冰粉 x1"),
  r(19,"小李","服务员","退菜","B1包间",14,"退凉拌黄瓜 x1"),
  r(24,"小张","服务员","结账","C1",268,"微信支付结账"),
  r(26,"小刘","服务员","点菜","B3包间",88,"手机点菜 2 件后离线"),
  r(31,"小张","服务员","开台","C2",100,"开台 4 人，押金 100"),
  r(38,"收银台（老板）","老板","结账","A2",356,"支付宝结账"),
  r(44,"A5 桌客人","客人扫码","登录","A5",0,"扫码进入点餐"),
  r(52,"小刘","服务员","登录","—",0,"手机登录点餐App"),
  r(68,"小张","服务员","登录","—",0,"手机登录点餐App"),
  r(74,"小李","服务员","登录","—",0,"手机登录点餐App"),
  r(80,"小王","服务员","登录","—",0,"手机登录点餐App"),
  r(96,"陈店长","店长","登录","—",0,"手机登录点餐App"),
  r(105,"收银台（老板）","老板","登录","—",0,"电脑收银台登录"),
  r(118,"小赵","服务员","退出","—",0,"退出登录")]}
function ensureAccountOps(){
 if((!Array.isArray(S.accountOps)||!S.accountOps.length)&&!S._demoClearedV1)S.accountOps=defaultAccountOps();
 if(!Array.isArray(S.accountOps))S.accountOps=[];
 return S.accountOps}
function opLog(person,role,type,table,amount,detail){
 var _now=new Date();
 ensureAccountOps().unshift({id:uid("op"),ts:_now.getTime(),
  date:_now.getFullYear()+"-"+("0"+(_now.getMonth()+1)).slice(-2)+"-"+("0"+_now.getDate()).slice(-2),
  time:_now.toTimeString().slice(0,8),
  person:person||"收银台（老板）",role:role||"",type:type,
  table:table||"—",amount:amount||0,detail:detail||""});
 S.accountOps=S.accountOps.slice(0,500);
 var _ca={"开台":"开台","点菜":"送单","退菜":"退菜","赠菜":"赠菜",
  "结账":"结账","改价":"改价","登录":"登录"}[type];
 if(_ca&&typeof cloudAudit==="function")
  cloudAudit(_ca,(person||"")+" "+(detail||"")
   +(table&&table!=="—"?" 桌台"+table:"")+(amount?" "+money(amount):""))}
function personLabel(name){
 var no=(typeof empNoByName==="function")?empNoByName(name):"";
 return name+(no?"（工号 "+no+"）":"")}
function opTypeBadge(type){
 var cls={"登录":"b-free","退出":"b-off","开台":"b-res","点菜":"b-busy",
  "退菜":"b-off","赠菜":"b-pending","结账":"b-ok","改价":"b-risk"}[type]||"b-res";
 return '<span class="badge '+cls+'">'+esc(type)+'</span>'}
function accountOpsHtml(){
 var ops=ensureAccountOps();
 var persons=[];ops.forEach(function(o){if(persons.indexOf(o.person)<0)persons.push(o.person)});
 var types=OP_TYPES.slice();
 ops.forEach(function(o){if(types.indexOf(o.type)<0)types.push(o.type)});
 var show=ops.filter(function(o){
  if(opPerson!=="全部"&&o.person!==opPerson)return false;
  if(opType!=="全部"&&o.type!==opType)return false;
  return true});
 var h='<h3 id="accountOps" style="margin:26px 0 8px">账号操作记录</h3>'
  +''
  +'<div class="tabs" style="margin:12px 0 8px">'
  +["全部"].concat(persons).map(function(pn){
     var n=pn==="全部"?ops.length:ops.filter(function(o){return o.person===pn}).length;
     return '<button data-act="op-person" data-v="'+esc(pn)+'" class="'
      +(opPerson===pn?"on":"")+'" aria-pressed="'+(opPerson===pn)+'">'
      +(pn==="全部"?"全部人":esc(pn))+" "+n+'</button>'}).join("")
  +'</div><div class="tabs" style="margin-bottom:8px">'
  +["全部"].concat(types).map(function(tp){
     return '<button data-act="op-type" data-v="'+esc(tp)+'" class="'
      +(opType===tp?"on":"")+'" aria-pressed="'+(opType===tp)+'">'
      +(tp==="全部"?"全部类型":esc(tp))+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin:10px 0"><button class="btn pri" data-act="cloud-audit-load">拉云端日志</button>'
  +(cloudAuditMsg?'<span class="muted">'+esc(cloudAuditMsg)+'</span>':"")+'</div>'
  +(cloudAuditItems?cloudAuditItems.slice(0,50).map(function(o){
     var det=o.detail||"";try{var pd=JSON.parse(det);
      det=typeof pd==="string"?pd:Object.keys(pd).map(function(k){
       return k+":"+pd[k]}).join(" ")}catch(e){}
     return '<div class="op-row"><time>'
      +esc(o.created_at?new Date(o.created_at*1000).toLocaleString("zh-CN",{hour12:false}):"")+'</time>'
      +opTypeBadge(o.action||"")+'<span class="muted grow">'+esc(det)+'</span></div>'}).join("")
    :"")
  +'<p class="muted">共 '+show.length+' 条'
  +(opPerson!=="全部"?" · 只看 "+esc(opPerson):"")
  +(opType!=="全部"?" · 类型 "+esc(opType):"")
  +(show.length>30?"，显示最近 30 条":"")+'</p>';
 if(!show.length)h+='<p class="muted">暂无操作记录</p>';
 else h+=show.slice(0,30).map(function(o){
   return '<div class="op-row"><time>'+esc((o.date?o.date+" ":"")+(o.time||""))+'</time>'
    +'<span class="op-person">'+esc(personLabel(o.person))+'</span>'
    +(o.role?'<span class="badge b-res">'+esc(o.role)+'</span>':"")
    +opTypeBadge(o.type)
    +'<span>桌台 <b>'+esc(o.table||"—")+'</b></span>'
    +'<span class="money">'+(o.amount?money(o.amount):"—")+'</span>'
    +'<span class="muted grow">'+esc(o.detail||"")+'</span></div>'}).join("");
 return h}
function seed(){
 var dishes=[
  ["招牌水煮鱼","招牌菜",88,79],["毛血旺","招牌菜",68,61],["辣子鸡","招牌菜",58,52],["回锅肉","热菜",42,38],
  ["麻婆豆腐","热菜",28,25],["鱼香肉丝","热菜",38,34],["宫保鸡丁","热菜",36,32],["干煸豆角","热菜",26,23],
  ["蒜蓉西兰花","素菜",22,20],["清炒时蔬","素菜",18,16],["凉拌黄瓜","凉菜",14,12],["夫妻肺片","凉菜",38,34],
  ["口水鸡","凉菜",36,32],["番茄蛋汤","汤类",20,18],["酸辣汤","汤类",22,20],["米饭","主食",3,3],
  ["担担面","主食",16,14],["手工水饺","主食",24,21],["冰粉","甜品饮品",10,9],["酸梅汤","甜品饮品",12,10],
  ["可乐","甜品饮品",6,6],["鲜榨橙汁","甜品饮品",18,16]
 ].map(function(d,i){return{id:"d"+i,name:d[0],cat:d[1],price:d[2],member:d[3],cost:Math.round(d[2]*0.35*10)/10,soldout:false,stock:99}});
 dishes.push({id:"dw",name:"现称活鱼（称重）",cat:"招牌菜",price:68,member:61,cost:30,soldout:false,stock:20,weighed:true,unit:"斤"});
 dishes.push({id:"dc1",name:"双人套餐（固定+随机）",cat:"套餐",price:128,member:115,cost:52,soldout:false,stock:99,combo:"固定主菜：招牌水煮鱼；随机配菜抽1道；饮品2选1"});
 dishes.push({id:"dc2",name:"四人家庭套餐",cat:"套餐",price:238,member:214,cost:98,soldout:false,stock:99,combo:"固定4菜1汤+主食4份，可加价换菜"});
 var areas=["一楼大厅","二楼包间","露台区","吧台区"];
 var types=[{name:"散台",shape:"⬜",seats:4,min:0,fee:0},{name:"圆桌",shape:"⭕",seats:8,min:0,fee:0},
  {name:"包间",shape:"🚪",seats:10,min:300,fee:30},{name:"卡座",shape:"🛋️",seats:4,min:0,fee:0},
  {name:"吧台",shape:"🍸",seats:2,min:0,fee:0},{name:"雅间",shape:"🏮",seats:6,min:200,fee:20}];
 var tables=[];
 for(var i=1;i<=8;i++)tables.push(mkTable("A"+i,"一楼大厅",i%3?"散台":"圆桌"));
 for(var j=1;j<=4;j++)tables.push(mkTable("B"+j+"包间","二楼包间","包间"));
 for(var k=1;k<=3;k++)tables.push(mkTable("C"+k,"露台区","卡座"));
 for(var m=1;m<=3;m++)tables.push(mkTable("吧"+m,"吧台区","吧台"));
 function mkTable(n,a,t){var ty=types.filter(function(x){return x.name===t})[0];
  return{id:uid("t"),name:n,area:a,type:t,seats:ty.seats,status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]};}
 tables[0].status="busy";tables[0].people=3;tables[0].waiter="小王";tables[0].openedAt=nowT();tables[0].openedAtISO=new Date().toISOString();tables[0].deposit=100;
 tables[0].order=[item(dishes[0],1,"sent"),item(dishes[4],1,"sent"),item(dishes[15],3,"sent")];
 tables[8].status="reserved";
 function item(d,q,st){return{key:uid("i"),dishId:d.id,name:d.name,price:d.price,qty:q,note:"",status:st||"new"}}
 return{
  store:{name:"川香小馆",phone:"",address:"",mode:"正餐+快餐",modeChosen:false,slogan:"",logo:"",qr:"",memberLink:"",orderLink:"",joinPoints:100,joinCoupon:10,joinCouponThreshold:50,
   tableQr:{template:"blackgold",size:"standard",title:"扫码点餐",sub:"",showSlogan:false,showPerk:true,showPhone:false}},
  areas:areas,types:types,tables:tables,
  cats:["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐"],
  dishes:dishes,bills:[],holds:[],queue:[],fastCart:[],
  members:[{id:uid("m"),name:"张先生",phone:"138****8888",level:"金卡",balance:520,points:1260,totalSpent:3680,cardNo:"100001",cardStatus:"正常",birthday:"12-20",source:"手动添加",joinedAt:"",coupon:null,coupons:[]},
           {id:uid("m"),name:"李女士",phone:"139****6666",level:"银卡",balance:180,points:430,totalSpent:1420,cardNo:"100002",cardStatus:"正常",birthday:"12-18",source:"扫码自助",joinedAt:"",coupon:null,coupons:[]}],
  memberLevels:defaultMemberLevels(),memberPromos:defaultMemberPromos(),memberLedger:[],
  memberRules:{autoUpgrade:true,priceMode:"both",pointsExchange:100,pointsExchangeAmt:10},
  smsAccount:{balance:386,totalRecharged:1000,totalUsed:614},smsQueue:[],smsRecharges:smsSeedRecharges(),
  coupons:[{id:uid("c"),name:"满100减15",amount:15,threshold:100,stock:200,on:false},
           {id:uid("c"),name:"新客立减10",amount:10,threshold:50,stock:500,on:false}],
  promos:[{id:uid("p"),name:"工作日午市8.8折",type:"时段特惠",desc:"周一至周五 11:00-14:00 全场8.8折",scope:"全场",channel:"堂食,扫码点餐",weekdays:"1,2,3,4,5",timeFrom:"11:00",timeTo:"14:00",discount:8.8,budget:3000,on:false},
          {id:uid("p"),name:"生日赠冰粉",type:"赠品活动",desc:"会员生日当天赠冰粉一份",scope:"甜品饮品",channel:"堂食",amount:10,budget:1000,on:false}],
  inventory:[{id:uid("s"),name:"草鱼",qty:18,unit:"条",warn:5},{id:uid("s"),name:"五花肉",qty:12,unit:"斤",warn:5},
   {id:uid("s"),name:"干辣椒",qty:3,unit:"斤",warn:5},{id:uid("s"),name:"豆腐",qty:30,unit:"块",warn:10},
   {id:uid("s"),name:"米饭原料大米",qty:40,unit:"斤",warn:10}],
  printers:[{id:uid("pr"),name:"收银台打印机",kind:"收银",ip:"192.168.1.101",port:9100,on:true},
            {id:uid("pr"),name:"后厨热菜打印机",kind:"后厨",ip:"192.168.1.102",port:9100,on:true},
            {id:uid("pr"),name:"凉菜打印机",kind:"凉菜",ip:"192.168.1.103",port:9100,on:false},
            {id:uid("pr"),name:"标签打印机",kind:"标签",ip:"192.168.1.104",port:9100,on:true}],
  account:{role:"merchant",groupId:""},applications:[],terminals:defaultTerminals(),accountOps:defaultAccountOps(),
 groups:[{id:"g1",name:"川香餐饮集团",contact:"王总",phone:"13800002222",pass:"",status:"active",expire:"2027-12-31",
  sync:{menu:true,member:true,marketing:true,stock:false},
  syncStores:{menu:["st1","st2"],member:["st1","st2"],marketing:["st1","st2"],stock:["st1","st2"]}}],
 storeAccounts:[
  {id:"st1",storeName:"川香小馆（总店）",type:"集团门店",groupId:"g1",phone:"13800002222",status:"active",expire:"2027-12-31",openedAt:""},
  {id:"st2",storeName:"川香小馆（二店）",type:"集团门店",groupId:"g1",phone:"13800003333",status:"active",expire:"2026-12-31",openedAt:""},
  {id:"st3",storeName:"老街面馆",type:"单店",groupId:"",phone:"13700004444",status:"active",expire:"2027-06-30",openedAt:""}],wechat:{miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]},bossAI:{chargeOn:true,price:299,period:"年",trialDays:7,trialStart:"",unlocked:false,unlockCode:""},logs:[],seq:{bill:1001,queue:1,hold:1},reservations:[{id:uid("r"),name:"王先生",phone:"137****2222",date:localToday(),time:"18:30",people:6,table:"B1包间",note:"生日宴",status:"待到店"},{id:uid("r"),name:"赵女士",phone:"136****3333",date:localToday(),time:"19:00",people:4,table:"A3",note:"靠窗",status:"待到店"}],theme:{primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",bgOpacity:0.35,bgBlur:0},
  settings:{screenKb:"auto",tableClickMode:"double",tempDish:true,tempCat:"热菜",tempPrice:0,tableware:true,tablewarePrice:2,
   payWechat:true,payAlipay:true,payCash:true,payCard:true,scaleBrand:"顶尖",scaleConn:"USB",scaleUnit:"斤",scaleAuto:true,scaleStable:true,scaleTare:true,bizVersion:"both",
   dayCloseShow:true,dayCloseMode:"manual",dayCloseTime:"23:30",bizDayCutoff:"00:00",
   serviceLink:"",serviceMeeting:"",serviceQr:"",discountMax:30,printerBase:"192.168.1.200",
   voice:{on:true,volume:1,rate:0.92,pitch:1,type:"meadow",lang:"zh-CN",recordings:[],activeRecordingId:"",
    events:{pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true,print:true}}}
 };
}
/* 测试账号只进测试店：测试数据单独存 pcpos_test_v1，和真实客户店数据完全隔离，不能当后门进真实店 */
var testMode=false;
try{testMode=sessionStorage.getItem("dscj_test_mode")==="1"}catch(e){}
var S;
/* 部分损坏自愈：JSON合法但缺字段/类型错时补默认，不白屏、不丢已有数据 */
function repairState(st){var d=seed();
 for(var k in d){var dv=d[k],v=st[k];
  if(Array.isArray(dv)){if(!Array.isArray(v))st[k]=[];
   else st[k]=v.filter(function(x){return x!==null&&x!==undefined})}
  else if(dv&&typeof dv==="object"){
   if(!v||typeof v!=="object"||Array.isArray(v))st[k]=dv;
   else for(var k2 in dv)if(v[k2]===undefined)v[k2]=dv[k2]}
  else if(v===undefined)st[k]=dv}
 st.tables=st.tables.filter(function(x){return x&&typeof x==="object"});
 st.dishes=st.dishes.filter(function(x){return x&&typeof x==="object"});
 if(!st.storeAccounts.length&&!st._demoClearedV1&&!st.afterFullReset&&!st.formalBiz)st.storeAccounts=d.storeAccounts;
 if(!st.storeAccounts.some(function(x){return x.id===st.currentStoreId}))st.currentStoreId=(st.storeAccounts[0]||{}).id;
 return st}
/* 加载取新: SQLite 与 localStorage 比 rev/_updatedAt, 谁新用谁。
   数据库写失败回退浏览器存储后重启, 绝不读旧库回退丢最新营业数据。 */
function _pickNewerState(dbPayload,dbRev,lsPayload){
 function metaOf(raw){if(!raw)return null;try{var o=JSON.parse(raw);
   if(!o||typeof o!=="object"||o.__dscjIdbStub)return null;
   return{rev:o._rev||o.rev||0,at:o._updatedAt||0}}catch(e){return null}}
 var dm=metaOf(dbPayload),lm=metaOf(lsPayload);
 var dRev=Math.max(dbRev||0,dm?dm.rev:0),lRev=lm?lm.rev:0;
 if(lsPayload&&lm&&(!dbPayload||lRev>dRev||(lRev===dRev&&lm.at>(dm?dm.at:0))))
  return{source:"ls",payload:lsPayload,rev:lRev,dbRev:dRev};
 if(dbPayload)return{source:"db",payload:dbPayload,rev:dRev,dbRev:dRev};
 if(lsPayload&&lm)return{source:"ls",payload:lsPayload,rev:lRev,dbRev:dRev};
 return{source:"none",payload:null,rev:0,dbRev:dRev}}
/* 单号高水位: 恢复旧备份/导入旧备份后 seq 只升不降, 已开出的单号绝不重发 */
function _raiseSeq(st,keep){
 if(!st||typeof st!=="object")return st;
 if(!st.seq||typeof st.seq!=="object")st.seq={};
 var hw={};
 try{if(typeof localStorage!=="undefined")
  hw=JSON.parse(localStorage.getItem("dscj_seq_highwater")||"{}")||{}}catch(e){}
 ["bill","queue","hold","waitCall"].forEach(function(k){
  var v=parseInt(st.seq[k],10)||0;
  if(keep&&(parseInt(keep[k],10)||0)>v)v=parseInt(keep[k],10)||0;
  if((parseInt(hw[k],10)||0)>v)v=parseInt(hw[k],10)||0;
  st.seq[k]=v});
 var maxBill=0;
 (Array.isArray(st.bills)?st.bills:[]).forEach(function(b){
  var m=/(\d+)$/.exec(String((b&&b.id)||""));
  if(m)maxBill=Math.max(maxBill,parseInt(m[1],10)||0)});
 if(st.seq.bill<=maxBill)st.seq.bill=maxBill+1;
 if(!st.seq.bill)st.seq.bill=1001;
 if(!st.seq.queue)st.seq.queue=1;
 if(!st.seq.hold)st.seq.hold=1;
 if(!st.seq.waitCall)st.seq.waitCall=1;
 return st}
function _seqHighWaterSave(){
 try{if(typeof localStorage==="undefined"||!S||!S.seq)return;
  var hw={};try{hw=JSON.parse(localStorage.getItem("dscj_seq_highwater")||"{}")||{}}catch(e){}
  ["bill","queue","hold","waitCall"].forEach(function(k){
   hw[k]=Math.max(parseInt(hw[k],10)||0,parseInt(S.seq[k],10)||0)});
  localStorage.setItem("dscj_seq_highwater",JSON.stringify(hw))}catch(e){}}
var _dbMode=false,_dbMigrated=false,_dbRev=0,_dbFallback=false;
try{var _rawS=null,_dbKey=testMode?"pcpos_test_v1":"pcpos_v1";
 if(window.dscjDb){try{var _dl=window.dscjDb.load(_dbKey);
  if(_dl&&_dl.ok){_dbMode=true;_dbRev=_dl.rev||0;
   var _pick=_pickNewerState(_dl.payload||null,_dl.rev||0,localStorage.getItem(_dbKey));
   _rawS=_pick.payload;_dbRev=_pick.dbRev||0;
   if(_pick.source==="ls"){_dbMigrated=true;_dbFallback=true}}
  else if(_dl&&_dl.corruptFields&&_dl.corruptFields.length){window._dbCorruptFields=_dl.corruptFields;window._dbUnavailable="数据库字段损坏";
   setTimeout(function(){try{toast("数据库字段损坏（"+_dl.corruptFields.join("、")+"），已停止用残缺数据营业，请恢复备份或联系维护")}catch(_e){}},800)}}catch(_de){_dbMode=false}}
 if(!_dbMode&&window.__dscjPreload&&window.__dscjPreload.key===_dbKey){
  if(window.__dscjPreload.state)S=window.__dscjPreload.state;
  else _rawS=window.__dscjPreload.payload}
 if(!_dbMode&&!S&&!_rawS){var _lr=localStorage.getItem(_dbKey);
  try{if(_lr&&JSON.parse(_lr).__dscjIdbStub)_lr=null}catch(_e){}
  _rawS=_lr}
 S=S||(_rawS?JSON.parse(_rawS):seed());if(!S||typeof S!=="object"||Array.isArray(S)||!S.store||typeof S.store!=="object"||!Array.isArray(S.tables)||!Array.isArray(S.dishes))throw new Error("bad state");S=repairState(S);_raiseSeq(S,null)}catch(e){try{if(_rawS)localStorage.setItem("pcpos_corrupt_"+Date.now(),_rawS)}catch(_e){}S=seed();setTimeout(function(){try{toast("本机数据损坏，已隔离备份并用新数据打开，请导入备份恢复")}catch(_e){}},800)}
var _saveT=null;
var _writerId="w"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
var _lastRev=(S&&S._rev)||0,_saveConflict=false,_forceSaveOnce=false;
var _saveWarnAt=0;
function _clearSaveBanners(){
 ["save-conflict-banner","save-fail-banner"].forEach(function(id){
  var b=document.getElementById(id);if(b)b.remove()})}
/* 保存冲突/回退持久横幅: 给出路(重试/导出本窗口/重新加载/强制覆盖), 不让营业数据只在内存里 */
function showSaveConflictBanner(kind){
 try{var b=document.getElementById("save-conflict-banner");
  if(!b){b=document.createElement("div");b.id="save-conflict-banner";
   b.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99999;background:#8a5a00;color:#fff;font-weight:700;text-align:center;padding:10px;font-size:16px;line-height:1.6";
   document.body.appendChild(b)}
  var msg=kind==="fallback"
   ?"本地数据库保存失败，数据已临时存浏览器存储（重启会自动取较新数据迁回，不会回退）。请检查数据目录后点「重试保存」。"
   :"另一窗口已保存新数据，本窗口还没合并！点「重试保存」会自动合并另一窗口的订单行/账单再保存，不会覆盖丢菜；也可导出本窗口备份、重新加载最新数据（本窗口未保存的会丢）或强制覆盖（另一窗口的会被盖掉）。";
  b.innerHTML=msg+' <button class="btn" data-act="save-conflict-retry">重试保存</button>'
   +' <button class="btn" data-act="save-conflict-export">导出本窗口备份</button>'
   +' <button class="btn" data-act="save-conflict-reload">重新加载最新数据</button>'
   +' <button class="btn danger" data-act="save-conflict-force">强制覆盖保存</button>';
 }catch(e){}}
/* T108 双终端同时加菜: 保存冲突时先把另一窗口最新数据里的桌台订单行(按key)、
   账单/支付记录/会员流水(按id)合并进本窗口再保存, 绝不静默覆盖丢菜;
   合并不了(大数据库存根/解析失败)才拦截横幅让人工处理 */
var _conflictBase=null;
function _snapshotConflictBase(){
 try{
  var base={tables:{},ids:{}};
  (S.tables||[]).forEach(function(t){
   base.tables[t.id]={};(t.order||[]).forEach(function(i){if(i.key)base.tables[t.id][i.key]=1})});
  ["bills","payRecords","memberLedger","holds","reservations"].forEach(function(k){
   base.ids[k]={};(S[k]||[]).forEach(function(x){if(x&&x.id)base.ids[k][x.id]=1})});
  _conflictBase=base}catch(e){}}
try{_snapshotConflictBase()}catch(e){}
function _mergeConflictState(latest){
 if(!latest||typeof latest!=="object"||!Array.isArray(latest.tables))return 0;
 var merged=0;
 var myTables={};(S.tables||[]).forEach(function(t){myTables[t.id]=t});
 (latest.tables||[]).forEach(function(lt){
  var mt=myTables[lt.id];if(!mt)return;
  if(lt.status==="busy"&&mt.status!=="busy"){
   mt.status="busy";mt.people=lt.people;mt.deposit=lt.deposit;
   mt.openedAt=lt.openedAt;mt.openedAtISO=lt.openedAtISO;mt.waiter=lt.waiter;
   mt.memberId=lt.memberId||mt.memberId;merged++}
  if(!Array.isArray(mt.order))mt.order=[];
  var myKeys={};mt.order.forEach(function(i){if(i.key)myKeys[i.key]=i});
  (lt.order||[]).forEach(function(li){
   if(li.key&&myKeys[li.key]){
    var mi=myKeys[li.key];
    if(li.status==="returned"&&mi.status!=="returned"){mi.status="returned";merged++}
    else if((+li.qty||0)>(+mi.qty||0)&&li.status!=="returned"&&mi.status!=="returned"){
     mi.qty=li.qty;merged++}
    return}
   if(li.key&&_conflictBase&&_conflictBase.tables[lt.id]
     &&_conflictBase.tables[lt.id][li.key])return; /* 本窗口已删的行不复活 */
   mt.order.push(JSON.parse(JSON.stringify(li)));merged++})});
 ["bills","payRecords","memberLedger","holds","reservations"].forEach(function(k){
  if(!Array.isArray(latest[k]))return;
  if(!Array.isArray(S[k]))S[k]=[];
  var have={};S[k].forEach(function(x){if(x&&x.id)have[x.id]=1});
  latest[k].forEach(function(x){
   if(x&&x.id&&!have[x.id]
     &&!(_conflictBase&&_conflictBase.ids[k]&&_conflictBase.ids[k][x.id])){
    S[k].push(JSON.parse(JSON.stringify(x)));merged++}})});
 if(latest.seq&&S.seq)["bill","queue","hold","waitCall"].forEach(function(k){
  if((parseInt(latest.seq[k],10)||0)>(parseInt(S.seq[k],10)||0))
   S.seq[k]=parseInt(latest.seq[k],10)});
 return merged}
function _mergeOnConflict(latest,latestRev){
 try{
  try{_resetSaveCaches()}catch(e){}
  var n=_mergeConflictState(latest);
  _lastRev=latestRev||_lastRev;
  if(_dbMode)_dbRev=latestRev||_dbRev;
  _saveConflict=false;window._saveFailed=false;
  var b=document.getElementById("save-conflict-banner");
  if(b)b.remove();
  try{toast("另一窗口刚保存了新数据，已自动合并"+(n?"（补回 "+n+" 条订单行/账单等）":"")
   +"，没有覆盖丢菜；请核对桌台订单再继续")}catch(e){}
  try{render()}catch(e){}
  return true}catch(e){return false}}
/* T708/T709 增量保存: 字段JSON缓存比对只传变更字段; 大字段(账单/会员/流水
   超2000行或截断缓存)走行级协议只传变更行, 不整字段 stringify/IPC/parse。
   冲突/异常/删字段/大批量变更一律回退整存(合并逻辑不变)。 */
var _fieldJsonCache=null,_rowJsonCache=null;
var _ROW_FIELDS={bills:1,members:1,memberLedger:1};
function _rowMode(f){return !!(_ROW_FIELDS[f]&&Array.isArray(S[f])&&
 (S[f].length>2000||(S._bigData&&S._bigData.truncated)))}
function _buildSaveCaches(){
 _fieldJsonCache={};_rowJsonCache={};
 Object.keys(S).forEach(function(f){
  if(_rowMode(f)){var m=new Map();
   for(var i=0;i<S[f].length;i++){var o=S[f][i];
    if(o&&o.id!=null){try{m.set(String(o.id),JSON.stringify(o))}catch(e){}}}
   _rowJsonCache[f]=m}
  else{try{_fieldJsonCache[f]=JSON.stringify(S[f])}catch(e){}}})}
function _resetSaveCaches(){_fieldJsonCache=null;_rowJsonCache=null}
function _tryIncrementalSave(key){
 try{
  if(!window.dscjDb||!window.dscjDb.saveFields)return null;
  var keys=Object.keys(S);
  if(!_fieldJsonCache){ /* 首次建缓存后整存落基线, 整存成功后缓存保留(见flushSave) */
   _buildSaveCaches();
   return null;
  }
  if(keys.length<Object.keys(_fieldJsonCache).length+
     Object.keys(_rowJsonCache||{}).length)return null; /* 删字段整存 */
  var changed={},rows={},n=0,rowN=0,pendingRowCache={};
  for(var i=0;i<keys.length;i++){var f=keys[i];
   if(_rowMode(f)){
    if(!window.dscjDb.saveRows)return null; /* 旧主进程无行级协议整存 */
    var cache=(_rowJsonCache||{})[f];
    if(!cache)return null; /* 行缓存未建(刚跨阈值)整存建基线 */
    var arr=S[f],seen=new Set(),up=[],j2;
    for(var a=0;a<arr.length;a++){var o=arr[a];
     if(!o||o.id==null||o.id==="")return null;
     var id=String(o.id);
     if(seen.has(id))return null; /* 重复id整存走去重校验 */
     seen.add(id);
     try{j2=JSON.stringify(o)}catch(e){return null}
     if(cache.get(id)!==j2)up.push(j2)}
    var del=[];
    cache.forEach(function(_v,id2){if(!seen.has(id2))del.push(id2)});
    if(up.length+del.length>5000)return null; /* 大批量变更整存更稳 */
    if(up.length||del.length){rows[f]={upsert:up,delete:del};rowN++;
     pendingRowCache[f]={up:up,del:del}}
    continue;
   }
   var j;
   try{j=JSON.stringify(S[f])}catch(e){return null}
   if(j===undefined)continue;
   if(_fieldJsonCache[f]!==j){changed[f]=j;n++}
  }
  if(S._bigData&&changed._bigData===undefined){
   try{changed._bigData=JSON.stringify(S._bigData);n++}catch(e){}}
  if(!n&&!rowN)return true; /* 无变更不落库 */
  if(n>60)return null; /* 大面积变更整存更稳 */
  var r=rowN?window.dscjDb.saveRows(key,changed,rows,_dbRev,_writerId)
            :window.dscjDb.saveFields(key,changed,_dbRev,_writerId);
  if(r&&r.ok){
   Object.keys(changed).forEach(function(f){_fieldJsonCache[f]=changed[f]});
   Object.keys(pendingRowCache).forEach(function(f){
    var cache=_rowJsonCache[f],pd=pendingRowCache[f];
    pd.up.forEach(function(j3){try{var oo=JSON.parse(j3);cache.set(String(oo.id),j3)}catch(e){}});
    pd.del.forEach(function(id3){cache.delete(id3)})});
   if(r.rev&&r.rev>S._rev)S._rev=r.rev;
   _lastRev=S._rev;_dbRev=r.rev||S._rev;_saveConflict=false;window._saveFailed=false;_dbFallback=false;
   _snapshotConflictBase();
   if(r.warnings&&r.warnings.length)try{toast(r.warnings[0])}catch(_e){}
   try{localStorage.removeItem("dscj_ls_fallback")}catch(_e){}
   _clearSaveBanners();_seqHighWaterSave();
   return true;
  }
  return null; /* 冲突/失败回退整存合并 */
 }catch(e){return null}
}
function flushSave(){if(window._dscjWiped)return false;
 window._saveGen=(window._saveGen||0)+1; /* 保存代次: 旧异步结果不清新标记 */
 var key=testMode?"pcpos_test_v1":"pcpos_v1",rkey=key+"_rev";
 var _forceOnce=_forceSaveOnce;
 /* 105/99/104: 落库前剥 KDS PIN 明文 + 包裹旧密码哈希, 明文/弱哈希不进存储 */
 try{scrubKdsPinsInState();migrateLegacyPassHashes()}catch(e){}
 try{
  if(!_forceOnce&&!_dbMode){var cur=null;
   /* 冲突检查只读小版本号，不再全库解析（账单多时每次保存卡1秒+） */
   try{cur=JSON.parse(localStorage.getItem(rkey)||"null")}catch(e){}
   if(!cur){var raw=localStorage.getItem(key);
    if(raw){try{var full=JSON.parse(raw);cur={rev:full._rev||full.rev||0,writer:full._writer||full.writer}}catch(e){}}}
   if(cur&&(cur.rev||0)!==_lastRev&&cur.writer!==_writerId){
    var _latest=null;
    try{var _rawLatest=localStorage.getItem(key);
     if(_rawLatest){var _parsedLatest=JSON.parse(_rawLatest);
      if(_parsedLatest&&!_parsedLatest.__dscjIdbStub)_latest=_parsedLatest}}catch(e){}
    if(_latest&&_mergeOnConflict(_latest,cur.rev||0)){
     /* 合并成功: 落到下面正常保存, rev 以最新为基数递增 */
    }else{
    _saveConflict=true;window._saveFailed=true;showSaveConflictBanner("conflict");var n0=Date.now();
    if(n0-_saveWarnAt>10000){_saveWarnAt=n0;
     try{toast("另一窗口已保存新数据，本窗口已停止覆盖保存。请刷新本窗口后再操作，避免整库覆盖")}catch(_e){}}
    if(_forceOnce)_forceSaveOnce=true; /* 105: 没落库不消费强制标记, 重试仍强制 */
    return false}}}
  _raiseSeq(S,null);S._rev=(_lastRev||0)+1; /* 105: 强制标记真落库后才清 */S._writer=_writerId;S._updatedAt=Date.now();
  if(_dbMode&&!_forceOnce&&_tryIncrementalSave(key)===true)return true;
  var payload=null;
  if(_dbMode||!(window.__dscjBigSave&&window.dscjIdb))payload=JSON.stringify(S);
  if(payload&&payload.length>3500000)window.__dscjBigSave=true;
  if(_dbMode){
   var _dr=null;try{_dr=window.dscjDb.save(key,payload,_dbRev,_writerId,_forceOnce)}catch(_de){}
   if(_dr&&_dr.ok){_forceSaveOnce=false;try{_buildSaveCaches()}catch(_e){_resetSaveCaches()};if(_dr.rev&&_dr.rev>S._rev)S._rev=_dr.rev;_lastRev=S._rev;_dbRev=_dr.rev||S._rev;_saveConflict=false;window._saveFailed=false;_dbFallback=false;_snapshotConflictBase();
    if(_dr.warnings&&_dr.warnings.length)try{toast(_dr.warnings[0])}catch(_e){}
    if(_dr.imagesRejected)try{toast("有 "+_dr.imagesRejected+" 张图片太大或已损坏，没保存进去，换小一点的真图片再传")}catch(_e){}
    try{localStorage.removeItem("dscj_ls_fallback")}catch(_e){}
    _clearSaveBanners();_seqHighWaterSave();return true}
   if(_dr&&_dr.conflict){
    if(!window._mergeRetryDb){
     var _dl2=null;try{_dl2=window.dscjDb.load(key)}catch(e){}
     var _latest2=null;
     try{if(_dl2&&_dl2.ok&&_dl2.payload)_latest2=JSON.parse(_dl2.payload)}catch(e){}
     if(_latest2&&_mergeOnConflict(_latest2,_dl2.rev||0)){
      window._mergeRetryDb=true;
      try{return flushSave()}finally{window._mergeRetryDb=false}}}
    _saveConflict=true;window._saveFailed=true;showSaveConflictBanner("conflict");var _n0=Date.now();
    if(_n0-_saveWarnAt>10000){_saveWarnAt=_n0;
     try{toast("另一窗口已保存新数据，本窗口已停止覆盖保存。请刷新本窗口后再操作，避免整库覆盖")}catch(_e){}}
    if(_forceOnce)_forceSaveOnce=true;
    return false}
   /* 数据库写失败: 退回localStorage保命并留标记; 保持_dbMode下次保存先重试数据库,
      重启加载取新迁回, 绝不回退旧库 */
   {localStorage.setItem(key,payload);
    try{localStorage.setItem(rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
    try{localStorage.setItem("dscj_ls_fallback",JSON.stringify({rev:S._rev,at:Date.now()}))}catch(_e){}
    _forceSaveOnce=false;_lastRev=S._rev;_dbFallback=true;window._saveFailed=false;_seqHighWaterSave();
    showSaveConflictBanner("fallback");
    try{toast("本地数据库保存失败，已临时存浏览器存储，重启会自动取较新数据迁回、不会回退；请检查数据目录")}catch(_e){}
    return true}}
  if(window.dscjIdb){
   var _gen=window._saveGen||0;
   var _ip=window.dscjIdb.put(key,{rev:S._rev,writer:_writerId,updatedAt:S._updatedAt,state:S})
    .then(function(){
      /* 旧保存成功不得清掉新一轮保存的失败标记/横幅(代次守卫) */
      if(_gen===(window._saveGen||0)){window._saveFailed=false;window._idbSaveFailed=false;_forceSaveOnce=false;
        var b=document.getElementById("save-fail-banner");if(b)b.remove()}
      if(window._pendingIdbSave===_ip)window._pendingIdbSave=null})
    .catch(function(){
      if(_gen===(window._saveGen||0)){window._saveFailed=true;
        if(_forceOnce)_forceSaveOnce=true}
      if(window._pendingIdbSave===_ip)window._pendingIdbSave=null});
   window._pendingIdbSave=_ip;
   try{if(payload&&payload.length<=3500000)localStorage.setItem(key,payload);
    else localStorage.setItem(key,JSON.stringify({__dscjIdbStub:1,rev:S._rev,writer:_writerId}))}catch(_e){
     try{localStorage.setItem(key,JSON.stringify({__dscjIdbStub:1,rev:S._rev,writer:_writerId}))}catch(_e2){}}
   try{localStorage.setItem(rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
   _lastRev=S._rev;_saveConflict=false;_snapshotConflictBase();return true}
  try{localStorage.setItem(key,payload)}
  catch(qe){/* 配额满自救：清损坏隔离副本和旧快照后重试一次，保住当前营业数据 */
   var freed=false;
   try{for(var i=localStorage.length-1;i>=0;i--){var kk=localStorage.key(i);
     if(kk&&kk.indexOf("pcpos_corrupt_")===0){localStorage.removeItem(kk);freed=true}}
    var snapKey=testMode?"pcpos_test_snapshots":"pcpos_snapshots";
    var snaps=JSON.parse(localStorage.getItem(snapKey)||"[]");
    if(Array.isArray(snaps)&&snaps.length>1){
     localStorage.setItem(snapKey,JSON.stringify(snaps.slice(0,1)));freed=true}
   }catch(_e){}
   if(!freed)throw qe;
   localStorage.setItem(key,payload)}
  try{localStorage.setItem(rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
  _forceSaveOnce=false;_lastRev=S._rev;_saveConflict=false;window._saveFailed=false;_clearSaveBanners();_seqHighWaterSave();_snapshotConflictBase();
  if(!_dbMode&&payload&&payload.length>3500000&&!window._sizeWarned){window._sizeWarned=true;
   try{toast("本机数据已 "+(payload.length/1048576).toFixed(1)+"MB，接近存储上限，请导出备份并归档旧账单")}catch(_e){}}
  return true
 }catch(e){var n=Date.now();window._saveFailed=true;
   if(_forceOnce)_forceSaveOnce=true; /* 105: 保存失败保留强制标记 */
   try{var _sb=document.getElementById("save-fail-banner");
    if(!_sb){_sb=document.createElement("div");_sb.id="save-fail-banner";
     _sb.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99999;background:#c93b32;color:#fff;font-weight:900;text-align:center;padding:12px;font-size:18px";
     _sb.innerHTML='本机存储已满，新数据未保存！立即导出备份并归档旧账单，关机重开会丢数据 '
      +'<button class="btn" data-act="save-conflict-retry">重试保存</button>'
      +' <button class="btn" data-act="save-conflict-export">导出本窗口备份</button>';
     document.body.appendChild(_sb)}}catch(_e){}
   if(n-_saveWarnAt>60000){_saveWarnAt=n;try{toast("本机存储已满，新数据未保存！请立即导出备份并删除快照")}catch(_e){}}return false}}
function save(){clearTimeout(_saveT);_saveT=setTimeout(flushSave,250)}
/* 105: 真落库确认(IDB异步也等完成), 导入/恢复成功提示必须等它, 不假成功 */
function flushSaveDone(){var ok=false;try{ok=flushSave()}catch(e){}
 if(!ok)return Promise.resolve(false);
 /* 审计189: 等 IndexedDB 队列真排空(被合并的旧保存先 resolve 不算落盘),
    退出/升级/导入确认都以此为准 */
 var hadIdb=!!window._pendingIdbSave;
 var p=window._pendingIdbSave||Promise.resolve(true);
 return p.then(function(){
   return window.dscjIdb&&window.dscjIdb.flush?window.dscjIdb.flush(testMode?"pcpos_test_v1":"pcpos_v1"):true}) /* flush契约: 只等主key, 快照慢/失败不挡主数据确认 */
  .then(function(fl){return fl!==false&&!window._saveFailed&&!(hadIdb&&window._idbSaveFailed)})
  .catch(function(){return false})}
if(_dbMigrated){setTimeout(function(){_forceSaveOnce=true;var _wasFallback=_dbFallback;
 if(flushSave()){try{toast(_wasFallback?"已用较新的浏览器存储数据并迁回数据库，没有回退旧数据":"旧数据已迁移到本地数据库，之后自动每日备份")}catch(_e){}}},600)}
if(window.dscjDb&&window.dscjDb.info)setTimeout(function(){
 window.dscjDb.info().then(function(r){
  if(!r||!r.ok){window._dbUnavailable="数据库打不开";try{var _k=(r&&r.kind)||"";
   var _t=_k==="readonly"?"数据目录只读，数据库打不开":_k==="diskfull"?"磁盘空间不足，数据库打不开"
    :_k==="locked"?"数据库被其他程序占用":"数据库打不开";
   showModal("<h2>"+_t+"</h2><p>本机数据库现在读不到原营业数据，页面上看到的可能不是原数据，<b>先别营业记账</b>。</p>"
    +"<p>原因："+esc((r&&r.error)||"未知")+"</p>"
    +((r&&r.configError)?"<p>"+esc(r.configError)+"</p>":"")
    +"<p>处理：关掉占用数据的其他程序、给数据目录开通写入权限、清理磁盘空间后，重启软件再看。</p>"
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了，先不营业</button></div>')}catch(e){}return}
  if(r.configError){window._dbUnavailable="数据路径配置有问题";try{showModal("<h2>数据路径配置有问题</h2><p>"+esc(r.configError)+"</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了，先不营业</button></div>')}catch(e){}}
  if(r.recoveredFromBackup){try{showModal("<h2>数据库已自动恢复</h2><p>本机数据库损坏，已自动从最近备份恢复：<b>"
   +esc(r.recoveredFromBackup)+"</b>。</p><p>备份之后的新营业数据可能缺失，请先核对账单、会员余额和库存再营业。损坏的原库已隔离留证。</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
  var _mw=Array.isArray(r.migrationWarnings)?r.migrationWarnings
   :(r.migrationWarnings?[r.migrationWarnings]:[]);
  if(_mw.length){try{showModal("<h2>非法金额已隔离待核对</h2>"
   +"<p>迁移时发现 "+_mw.length
   +" 处非法金额，已隔离待核对，未计入账目。核对原单据后再处理。</p>"
   +_mw.slice(0,20).map(function(w){
     var t=typeof w==="string"?w:(w&&(w.message||w.msg))
      ||[w&&w.table,w&&w.field,
         w&&(w.value!=null?w.value:w.amount)].filter(function(x){
          return x!=null&&x!==""}).join(" · ")
      ||JSON.stringify(w);
     return "<p>"+esc(t)+"</p>"}).join("")
   +(_mw.length>20?"<p>…共 "+_mw.length+" 处</p>":"")
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
  else if(r.recoveredFromCorrupt){window._dbUnavailable="数据库损坏无可用备份";try{showModal("<h2>数据库损坏且无可用备份</h2><p>本机数据库损坏，备份目录里没有可用备份，现以新数据打开，损坏原库已隔离：<b>"
   +esc(r.recoveredFromCorrupt)+"</b>。</p><p>请到系统设置 → 数据库 → 恢复备份，或导入备份文件恢复，不要直接营业记账。</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
 }).catch(function(){})},900);
setTimeout(function(){try{if(merchantLoggedStore())ipcSessionSync()}catch(e){}},1000);
document.addEventListener("visibilitychange",function(){if(document.hidden)flushSave()});
window.addEventListener("beforeunload",flushSave);
window.addEventListener("pagehide",flushSave);
window.addEventListener("storage",function(e){
 if(!_dbMode&&e.key===(testMode?"pcpos_test_v1":"pcpos_v1")&&e.newValue){
  try{var cur=JSON.parse(e.newValue);
   if(cur&&((cur._rev||cur.rev||0)!==_lastRev)&&(cur._writer||cur.writer)!==_writerId){
    _saveConflict=true;window._saveFailed=true;showSaveConflictBanner("conflict");
    toast("另一窗口改了数据，本窗口保存时会自动合并订单行/账单，不会覆盖丢菜，请核对桌台订单")}}catch(_e){}}});
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){repairAllOrderKeys();
/* 退款中途崩溃/关窗: _voiding/_refunding 是内存标记却随整库落账,
   不清会永久挡退单退款; 幂等键与待确认保留, 重点用同一单号查确认 */
try{(S.bills||[]).forEach(function(b){if(b){delete b._voiding;
 delete b._refunding}})}catch(e){}});
if(S._bigData&&S._bigData.truncated)setTimeout(function(){try{toast("大数据模式：会员"+S._bigData.totals.members+"人/账单"+S._bigData.totals.bills+"单存数据库，搜索分页查，不全装内存")}catch(e){}},1200);
/* safeQr 前移自 02(原靠函数提升) */
function safeQr(v){return (/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(v||"")||/^dscj-img:\/\/[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(v||""))?v:""}
if(!S.reservations)S.reservations=[];S.reservations.forEach(function(r){if(!r.date)r.date=localToday()});if(!S.theme)S.theme={primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",bgOpacity:0.35,bgBlur:0};S.theme.bgImage=safeQr(S.theme.bgImage);if(!S.settings.voice)S.settings.voice={on:true,volume:1,rate:0.95,type:"sweet",lang:"zh-CN",events:{pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true}};
/* 默认配色恢复高级黑金：蓝灰默认/旧橙默认自动切回黑金；补齐单据/会员字段 */
if(!S.theme.userColor20261219){ /* 商家手动选的预设/颜色刷新不被旧默认迁移吃掉 */
if((S.theme.primary==="#f06423"&&S.theme.side==="#102a33")||(S.theme.primary==="#3182f6"&&S.theme.side==="#191f28"&&S.theme.bg==="#f2f4f6"))Object.assign(S.theme,{primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769"});
if(S.theme.primary==="#a97c3f"&&S.theme.bg==="#f4f5f7")Object.assign(S.theme,{bg:"#F5EFE6",border:"#cdbb92"});
if(S.theme.primary==="#a97c3f"&&S.theme.bg==="#e7e2d5")S.theme.bg="#F5EFE6"}/* 系统背景默认米色，旧默认存档跟随 */
if(!S.theme.glassStyle)S.theme.glassStyle="frost";if(S.theme.glassBlur==null)S.theme.glassBlur=18;if(S.theme.glassAlpha==null)S.theme.glassAlpha=58;if(!S.theme.iconShape)S.theme.iconShape="round";if(S.theme.iconScale==null)S.theme.iconScale=100;if(S.theme.glassBtn==null)S.theme.glassBtn=true;if(S.theme.glassIcon==null)S.theme.glassIcon=true;if(!S.theme.perfMode)S.theme.perfMode="auto";if(S.theme.shineFx==null)S.theme.shineFx=true;
/* 灵动岛恢复（一次性）：旧存档里总开关/状态开关/字段被关掉导致桌台没灵动岛，恢复显示；之后商家再关尊重设置 */
if(!S.theme.islandRestored20261219){S.theme.islandRestored20261219=1;
 S.theme.tableScroll=true;S.theme.islandShow={busy:true,free:true,reserved:true};
 if(Array.isArray(S.theme.tableFields))S.theme.tableFields.forEach(function(f){
  if(["member","phone","people","opened","elapsed","reserve"].indexOf(f.k)>=0)f.on=true})}
/* 灵动岛默认全关（一次性）：总开关与开台/空闲/预订全关；之后商家在自定义里打开尊重设置 */
if(!S.theme.islandOff20261219){S.theme.islandOff20261219=1;
 S.theme.tableScroll=false;S.theme.islandShow={busy:false,free:false,reserved:false}}
/* 桌台五色定版（一次性）：空闲白/开台绿/预结黄/结账红/预订蓝；之后商家在自定义里改色尊重设置 */
if(!S.theme.tableColors20261219){S.theme.tableColors20261219=1;
 S.theme.tableBg={free:{mode:"solid",color:"#ffffff"},busy:{mode:"solid",color:"#22c55e"},
  prebill:{mode:"solid",color:"#facc15"},reserved:{mode:"solid",color:"#3b82f6"},
  paid:{mode:"solid",color:"#ef4444"}};
 S.theme.tableNeonColors={busy:"#16a34a",prebill:"#eab308",reserved:"#2563eb",
  paid:"#dc2626",free:"#ffffff"}}
/* 米色一致（一次性）：店名块/今日营业数据/空闲桌台与系统背景同米色；之后商家在自定义里改色尊重设置 */
if(!S.theme.beigeBlocks20261219){S.theme.beigeBlocks20261219=1;
 if(!S.theme.hero)S.theme.hero={};S.theme.hero.bg="#F5EFE6";S.theme.hero.fg="#191b20";
 if(!S.theme.today)S.theme.today={};S.theme.today.bg="#F5EFE6";S.theme.today.fg="#191b20";
 if(!S.theme.tableBg)S.theme.tableBg={};
 if(!S.theme.tableBg.free)S.theme.tableBg.free={};
 S.theme.tableBg.free.mode="solid";S.theme.tableBg.free.color="#F5EFE6";
 if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
 S.theme.tableNeonColors.free="#F5EFE6"}
/* 桌台色定版2（一次性）：空闲米色/占用红/预结浅粉/预订蓝/结账深红，营业与预订桌台同步；之后商家在自定义里改色尊重设置 */
if(!S.theme.tableColors20261219b){S.theme.tableColors20261219b=1;
 if(!S.theme.tableBg)S.theme.tableBg={};
 S.theme.tableBg.free={mode:"solid",color:"#F5EFE6"};
 S.theme.tableBg.busy={mode:"solid",color:"#ef4444"};
 S.theme.tableBg.prebill={mode:"solid",color:"#fbcfe8"};
 S.theme.tableBg.reserved={mode:"solid",color:"#3b82f6"};
 S.theme.tableBg.paid={mode:"solid",color:"#991b1b"};
 S.theme.tableNeonColors={busy:"#dc2626",prebill:"#f9a8d4",reserved:"#2563eb",paid:"#991b1b",free:"#F5EFE6"};
 if(S.theme.reserveTable){var _rt=S.theme.reserveTable;
  if(!_rt.bg)_rt.bg={};
  _rt.bg.free={mode:"solid",color:"#F5EFE6"};_rt.bg.busy={mode:"solid",color:"#ef4444"};
  _rt.bg.prebill={mode:"solid",color:"#fbcfe8"};_rt.bg.reserved={mode:"solid",color:"#3b82f6"};
  _rt.bg.paid={mode:"solid",color:"#991b1b"};
  _rt.neon={busy:"#dc2626",prebill:"#f9a8d4",reserved:"#2563eb",paid:"#991b1b",free:"#F5EFE6"}}}
/* 已结账改绿（一次性）：只改颜色不改彩虹/单色选择，营业与预订同步；之后商家改色尊重设置 */
if(!S.theme.paidGreen20261219){S.theme.paidGreen20261219=1;
 if(!S.theme.tableBg)S.theme.tableBg={};
 if(!S.theme.tableBg.paid)S.theme.tableBg.paid={mode:"solid"};
 S.theme.tableBg.paid.color="#22c55e";
 if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
 S.theme.tableNeonColors.paid="#16a34a";
 if(S.theme.reserveTable){var _rt2=S.theme.reserveTable;
  if(!_rt2.bg)_rt2.bg={};if(!_rt2.bg.paid)_rt2.bg.paid={mode:"solid"};
  _rt2.bg.paid.color="#22c55e";
  if(!_rt2.neon)_rt2.neon={};_rt2.neon.paid="#16a34a"}}
/* 店名框去掉（一次性）：营业页不再显示店名统计框，数据进今日营业数据；之后商家在自定义里可再开 */
if(!S.theme.noHero20261220){S.theme.noHero20261220=1;
 if(!S.theme.hero)S.theme.hero={};S.theme.hero.show=false}
/* 今日营业数据金字（一次性）：默认金色 #c9a86a；之后商家在自定义里改色尊重设置 */
if(!S.theme.todayGold20261219){S.theme.todayGold20261219=1;
 if(!S.theme.today)S.theme.today={};S.theme.today.fg="#c9a86a"}
/* 恢复最初彩虹桌台卡+彩虹边（一次性）：占用/预结/预订/已结账整卡彩虹流光、五状态彩虹边，空闲米色；单色选项保留，之后商家改尊重设置 */
if(!S.theme.rainbowRestore20261219){S.theme.rainbowRestore20261219=1;
 if(!S.theme.tableBg)S.theme.tableBg={};
 S.theme.tableBg.free={mode:"solid",color:"#F5EFE6"};
 S.theme.tableBg.busy={mode:"rainbow",color:"#ffd9c2"};
 S.theme.tableBg.prebill={mode:"rainbow",color:"#f9cfe6"};
 S.theme.tableBg.reserved={mode:"rainbow",color:"#c9defc"};
 S.theme.tableBg.paid={mode:"rainbow",color:"#c8eed6"};
 S.theme.tableBorder={free:"rainbow",busy:"rainbow",prebill:"rainbow",reserved:"rainbow",paid:"rainbow"};
 S.theme.tableNeonColors={busy:"#ff5a1f",prebill:"#e0218a",reserved:"#2f7bff",paid:"#00c853",free:"#22c55e"};
 if(S.theme.reserveTable){var _rt3=S.theme.reserveTable;
  _rt3.bg=JSON.parse(JSON.stringify(S.theme.tableBg));
  _rt3.border=JSON.parse(JSON.stringify(S.theme.tableBorder));
  _rt3.neon=JSON.parse(JSON.stringify(S.theme.tableNeonColors))}}
/* 颜色宽边恢复（一次性）：不是彩虹边，是照片里那种状态色宽边；背景彩虹/单色选择不动，
   彩虹边选项保留在自定义里，之后商家改尊重设置。空闲无宽边，和照片里空闲素卡一样。 */
if(!S.theme.colorWideBorder20261219){S.theme.colorWideBorder20261219=1;
 S.theme.tableBorder={free:"none",busy:"solid",prebill:"solid",reserved:"solid",paid:"solid"};
 if(S.theme.reserveTable)S.theme.reserveTable.border=JSON.parse(JSON.stringify(S.theme.tableBorder))}
/* 米色修复 v2（一次性）：旧默认黑组合→米色；商家自选色（任一处偏离旧默认）不动。
   旧标记位可能已被中间版吃掉，故用新标记；放在所有 20261219 一次性迁移之后执行。 */
if(!S.theme.beigeFix20261219v2){S.theme.beigeFix20261219v2=1;
 var _lc=function(v){return String(v||"").toLowerCase()};
 var _oldDark=["#141519","#191b20","#101014","#0b0b0d","#1d1a13","#2b2c35"];
 var _oldBg=_oldDark.concat(["#f4f5f7","#e7e2d5","#f2f4f6"]);
 var _gold=["#a97c3f","#b98a45","#c9a86a"];
 if(!S.theme.userColor20261219){
  if(_oldBg.indexOf(_lc(S.theme.bg))>=0&&_gold.indexOf(_lc(S.theme.primary))>=0
   &&_oldDark.indexOf(_lc(S.theme.side))>=0){
   S.theme.bg="#F5EFE6";S.theme.border="#cdbb92";S.theme.text="#191b20";S.theme.muted="#7c7769"}
  if(!S.theme.hero)S.theme.hero={};
  if(_oldDark.indexOf(_lc(S.theme.hero.bg))>=0
   &&["#f5eeda","#f5f1e6","#ffffff",""].indexOf(_lc(S.theme.hero.fg))>=0){
   S.theme.hero.bg="#F5EFE6";S.theme.hero.fg="#191b20"}
  if(!S.theme.today)S.theme.today={};
  if(_oldDark.indexOf(_lc(S.theme.today.bg))>=0||_lc(S.theme.today.bg)==="#f5efe6"){
   if(_oldDark.indexOf(_lc(S.theme.today.bg))>=0)S.theme.today.bg="#F5EFE6";
   if(["#c9a86a","#f5eeda","#f5f1e6",""].indexOf(_lc(S.theme.today.fg))>=0)
    S.theme.today.fg="#7a5a24"} /* 深金：米底对比度5.54，浅金#c9a86a只有1.98 */
  var _freeOld=_oldDark.concat(["#ffffff"]);
  if(!S.theme.tableBg)S.theme.tableBg={};
  if(S.theme.tableBg.free&&_freeOld.indexOf(_lc(S.theme.tableBg.free.color))>=0)
   S.theme.tableBg.free={mode:"solid",color:"#F5EFE6"};
  if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
  if(_freeOld.concat(["#22c55e"]).indexOf(_lc(S.theme.tableNeonColors.free))>=0)
   S.theme.tableNeonColors.free="#F5EFE6";
  if(S.theme.reserveTable&&S.theme.reserveTable.bg){
   var _rf=S.theme.reserveTable.bg.free;
   if(_rf&&_freeOld.indexOf(_lc(_rf.color))>=0)
    S.theme.reserveTable.bg.free={mode:"solid",color:"#F5EFE6"};
   if(S.theme.reserveTable.neon
    &&_freeOld.concat(["#22c55e"]).indexOf(_lc(S.theme.reserveTable.neon.free))>=0)
    S.theme.reserveTable.neon.free="#F5EFE6"}}}
if(!S.theme.accent)S.theme.accent="#b98a45";if(!S.theme.text)S.theme.text="#191b20";if(!S.theme.muted)S.theme.muted="#7c7769";if(S.theme.borderWidth==null)S.theme.borderWidth=1;if(S.theme.btnPad==null)S.theme.btnPad=9;if(!S.theme.uiFont)S.theme.uiFont="songti";
S.store.slogan="";if(S.brand){S.brand.slogan="";S.brand.welcome=""}
S.store.logo=safeQr(S.store.logo);S.store.qr=safeQr(S.store.qr);
S.store.memberLink=S.store.memberLink||"";
S.store.orderLink=S.store.orderLink||"";
if(!S.store.tableQr)S.store.tableQr={template:"blackgold",size:"standard",title:"扫码点餐",
 sub:"",showSlogan:false,showPerk:true,showPhone:false};
if(S.store.joinPoints==null)S.store.joinPoints=100;
if(S.store.joinCoupon==null)S.store.joinCoupon=10;
if(S.store.joinCouponThreshold==null)S.store.joinCouponThreshold=50;
if(S.store.tableQr){
 if(S.store.tableQr.memberOn==null)S.store.tableQr.memberOn=true;
 if(!S.store.tableQr.memberTemplate)S.store.tableQr.memberTemplate=S.store.tableQr.template||"blackgold";
 if(!S.store.tableQr.memberTitle)S.store.tableQr.memberTitle="扫码办会员";
 if(!S.store.tableQr.memberSize)S.store.tableQr.memberSize="standard"}
S.members.forEach(function(m){m.source=m.source||"";m.joinedAt=m.joinedAt||"";if(m.coupon===undefined)m.coupon=null});
ensureMemberCfg();
S.settings.printerBase=S.settings.printerBase||"192.168.1.200";
S.settings.scaleBrand=S.settings.scaleBrand||"顶尖";S.settings.scaleConn=S.settings.scaleConn||"USB";S.settings.scaleUnit=S.settings.scaleUnit||"斤";
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){ensureDevices();});
if(S.settings.scaleAuto===undefined)S.settings.scaleAuto=true;if(S.settings.scaleStable===undefined)S.settings.scaleStable=true;if(S.settings.scaleTare===undefined)S.settings.scaleTare=true;
if(S.store.mode==="正餐")S.store.mode="中餐";
if(S.store.mode==="奶茶小吃")S.store.mode="奶茶";
/* 业态：老数据没记过选没选，视为已选定当前业态（之后改业态要警告+记审计）；
   全新安装 seed 里 modeChosen:false，登录页首次选好才置 true 并记住。 */
if(S.store.modeChosen===undefined)S.store.modeChosen=true;
if(!Array.isArray(S.modeAudit))S.modeAudit=[];
if(!S.settings.bizVersion)S.settings.bizVersion="both";
S.settings.ime=S.settings.ime||"pinyin";
if(S.settings.screenKb===true)S.settings.screenKb="auto";
if(S.settings.screenKb===false)S.settings.screenKb="off";
if(["auto","on","off"].indexOf(S.settings.screenKb)<0)S.settings.screenKb="auto";
/* 工具：记事本 / 常用网址（存在本机数据里，备份导出一并带走） */
if(!Array.isArray(S.toolNotes))S.toolNotes=[
 {id:uid("nt"),title:"交接班记录",body:"日期：\n班次：\n营业额：\n未结账桌台：\n库存提醒：\n设备情况：\n其他事项：",updated:""},
 {id:uid("nt"),title:"采购清单",body:"",updated:""}];
if(!Array.isArray(S.toolLinks))S.toolLinks=[
 {id:uid("lk"),name:"美团外卖商家版",url:"https://waimaie.meituan.com/",note:"接单、改菜单、看评价"},
 {id:uid("lk"),name:"抖音来客",url:"https://life.douyin.com/",note:"团购、核销、门店页"},
 {id:uid("lk"),name:"微信公众平台",url:"https://mp.weixin.qq.com/",note:"公众号、小程序后台"},
 {id:uid("lk"),name:"支付宝商家平台",url:"https://b.alipay.com/",note:"收款码、账单、对账"},
 {id:uid("lk"),name:"百度",url:"https://www.baidu.com/",note:"查资料、搜电话"},
 {id:uid("lk"),name:"中国天气网",url:"https://www.weather.com.cn/",note:"查天气预警"}];
if(!S.settings.weatherCity)S.settings.weatherCity="鞍山";
if(!S.bossAI)S.bossAI={chargeOn:true,price:299,period:"年",trialDays:7,trialStart:"",unlocked:false,unlockCode:""};
/* 平台总账号不在商家系统里：旧的管理员/子管理员登录一律作废，数据清掉。
   这里只有商家账号和客户集团管理账号（集团只管自己旗下门店）。 */
delete S.subAdmins;delete S.admin;
if(!S.groups)S.groups=[];
if(!Array.isArray(S.applications))S.applications=[];
if(!S.storeAccounts)S.storeAccounts=[];
S.storeAccounts.forEach(function(x){if(!x.disabledModules)x.disabledModules=[];x.disabledModules=x.disabledModules.map(function(m){return m==="scale"?"devices":m});x.disableAt=x.disableAt||"";if(!x.mon)x.mon=null});
S.groups.forEach(function(g){if(g.pass===undefined)g.pass="";
 if(!g.sync)g.sync={menu:true,member:true,marketing:true,stock:false}});
if(!S.account||S.account.role!=="group"
 ||!S.groups.some(function(g){return g.id===S.account.groupId}))
 S.account={role:"merchant",groupId:""};
if(!S.currentStoreId&&S.storeAccounts.length)S.currentStoreId=S.storeAccounts[0].id;
S.members.forEach(function(m){if(!m.storeId)m.storeId=S.currentStoreId||""});
if(!S.brand)S.brand={name:"",slogan:"",font:"serif",tone:"elegant",welcome:""};
if(!S.sysBrand)S.sysBrand={name:"点食成金",sub:"收银点餐系统"};
if(S.sysBrand.name==="金"+"掌柜")S.sysBrand.name="点食成金";
if(S.sysBrand.name==="点石"+"成金")S.sysBrand.name="点食成金";
try{(S.supportDesk&&S.supportDesk.msgs||[]).forEach(function(m){
 if(m.name==="点石"+"成金客服")m.name="点食成金客服"})}catch(e){}
try{JSON.stringify(S).length}catch(e){}
if(S.todayCfg&&S.todayCfg.fg==="#c9a86a")S.todayCfg.fg="#7a5a24";
try{var _srcWalk=function(o){if(!o||typeof o!=="object")return;
 if(o.src==="点石"+"成金小程序")o.src="点食成金小程序";
 Object.keys(o).forEach(function(k){_srcWalk(o[k])})};
 _srcWalk(S.miniapp);_srcWalk(S.miniOrder)}catch(e){}
/* ---------- 总部维护联系（登录页「联系总部」） ----------
电话/微信同号 18641257928（罗夏确认），二维码为裁切净化图（只留本体+白边）。
管理员在系统设置→系统品牌里改（品牌锁），商家只读；字段 undefined 才填默认，
管理员主动清空（""）不回填。 */
var HQ_PHONE_DEFAULT="18641257928",HQ_WECHAT_DEFAULT="18641257928";
var HQ_QR_DEFAULT="data:image/png;base64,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";
function ensureHqContact(){
if(!S.sysBrand)S.sysBrand={name:"点食成金",sub:"收银点餐系统"};
var sb=S.sysBrand;
if(sb.hqPhone===undefined)sb.hqPhone=HQ_PHONE_DEFAULT;
if(sb.hqWechat===undefined)sb.hqWechat=HQ_WECHAT_DEFAULT;
if(sb.hqQr===undefined)sb.hqQr=HQ_QR_DEFAULT;
if(sb.maint===undefined)sb.maint="维护电话 "+HQ_PHONE_DEFAULT+" / 微信 "+HQ_WECHAT_DEFAULT;
return sb}
function hqContact(){var sb=ensureHqContact();
return{phone:String(sb.hqPhone||"").trim(),wechat:String(sb.hqWechat||"").trim(),
qr:safeQr(sb.hqQr),maint:String(sb.maint||"").trim()}}
function hqCopy(txt,msg){
function done(){toast(msg||"已复制")}
function fallback(){try{var ta=document.createElement("textarea");
ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";
document.body.appendChild(ta);ta.select();
var ok=document.execCommand("copy");ta.remove();
if(ok)done();else toast("复制没成功，长按号码手动复制")}
catch(e){toast("复制没成功，长按号码手动复制")}}
if(navigator.clipboard&&navigator.clipboard.writeText)
navigator.clipboard.writeText(txt).then(done,fallback);
else fallback()}
function hqContactModal(){
var c=hqContact(),same=c.phone&&c.phone===c.wechat;
var h="<h2>联系总部</h2>";
if(c.phone)h+='<p style="margin:14px 0 2px" class="muted">总部电话'+(same?"（电话 / 微信同号）":"")+"</p>"
+'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">'
+'<a href="tel:'+esc(maskPhone(c.phone))+'" style="font-size:32px;font-weight:900;letter-spacing:1px;color:inherit;text-decoration:none">'+esc(maskPhone(c.phone))+"</a>"
+'<button class="btn pri" data-act="hq-copy" data-v="phone">复制电话</button></div>';
if(c.wechat)h+='<p style="margin:16px 0 2px" class="muted">总部微信'+(same?"（与电话同号）":"")+"</p>"
+'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">'
+'<b style="font-size:32px;font-weight:900;letter-spacing:1px">'+esc(c.wechat)+"</b>"
+'<button class="btn pri" data-act="hq-copy" data-v="wechat">复制微信号</button></div>';
if(c.qr)h+='<div style="text-align:center;margin-top:18px">'
+'<img src="'+esc(c.qr)+'" alt="总部微信二维码" style="width:220px;height:220px;background:#fff;padding:10px;border-radius:14px">'
+'<p class="muted" style="margin:8px 0 0">微信扫码加总部</p></div>';
if(!c.phone&&!c.wechat&&!c.qr)
h+='<p class="muted" style="margin:16px 0">总部联系方式暂未配置，请联系为您开通系统的服务商。</p>';
h+='<div class="foot"><button class="btn big" data-act="close">关闭</button></div>';
showModal(h)}
ensureHqContact();
if(!S.douyin)S.douyin={appId:"",secret:"",account:"",autoPublish:true,publishTime:"11:30",
 template:"{店名} 扫码点餐",autoActivity:true,coupon:20,leads:true};
if(!S.douyinQueue)S.douyinQueue=[];
if(!S.waiterSync)S.waiterSync=[];
ensureTerminals();ensureAccountOps();
if(!S.reservePay)S.reservePay={enabled:true,price:199,period:"年",trialDays:7,
code:"",trialStart:"",unlocked:false};
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){ensureReserveCfg();});
/* 104/T666: 商户/集团/人员密码强哈希 PBKDF2-HMAC-SHA256+随机盐。
   电脑版走主进程 Node crypto 同步桥(dscjCrypto)算 12 万迭代(百毫秒级);
   浏览器/安卓无桥时纯 JS 兜底 6000 迭代防卡死, 校验按存储迭代数走,
   低迭代哈希登录成功自动升级(pwNeedsUpgrade)。旧 h: 包裹 p2w, 登录升级 p2。 */
var PW_ITER=120000;
function pwIterNow(){return (window.dscjCrypto&&window.dscjCrypto.pbkdf2)?PW_ITER:6000}
function pwDeriveHex(input,saltHex,iter){
 if(window.dscjCrypto&&window.dscjCrypto.pbkdf2){
  var h=window.dscjCrypto.pbkdf2(input,saltHex,iter);
  if(h)return h}
 return pwHex(pwPbkdf2(input,pwUnhex(saltHex),iter))}
var PW_K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function pwUtf8(s){s=String(s);var o=[];for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);
 if(c<128)o.push(c);else if(c<2048){o.push(192|(c>>6),128|(c&63))}
 else if(c>=0xd800&&c<=0xdbff&&i+1<s.length){var c2=s.charCodeAt(++i);var cp=0x10000+((c-0xd800)<<10)+(c2-0xdc00);
  o.push(240|(cp>>18),128|((cp>>12)&63),128|((cp>>6)&63),128|(cp&63))}
 else o.push(224|(c>>12),128|((c>>6)&63),128|(c&63))}return o}
function pwHex(b){return b.map(function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
function pwUnhex(h){var o=[];h=String(h||"");for(var i=0;i+1<h.length;i+=2)o.push(parseInt(h.substr(i,2),16));return o}
function pwSha256(bytes){var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
 var m=bytes.slice(),bitLen=m.length*8;m.push(0x80);while(m.length%64!==56)m.push(0);
 m.push(0,0,0,0,(bitLen>>>24)&255,(bitLen>>>16)&255,(bitLen>>>8)&255,bitLen&255);
 function rr(x,n){return((x>>>n)|(x<<(32-n)))>>>0}
 for(var off=0;off<m.length;off+=64){var w=new Array(64),i;
  for(i=0;i<16;i++)w[i]=((m[off+i*4]<<24)|(m[off+i*4+1]<<16)|(m[off+i*4+2]<<8)|m[off+i*4+3])>>>0;
  for(i=16;i<64;i++){var s0=(rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3))>>>0;
   var s1=(rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10))>>>0;
   w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0}
  var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
  for(i=0;i<64;i++){var S1=(rr(e,6)^rr(e,11)^rr(e,25))>>>0,ch=((e&f)^(~e&g))>>>0;
   var t1=(h+S1+ch+PW_K[i]+w[i])>>>0,S0=(rr(a,2)^rr(a,13)^rr(a,22))>>>0,mj=((a&b)^(a&c)^(b&c))>>>0;
   var t2=(S0+mj)>>>0;h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0}
  H=[(H[0]+a)>>>0,(H[1]+b)>>>0,(H[2]+c)>>>0,(H[3]+d)>>>0,(H[4]+e)>>>0,(H[5]+f)>>>0,(H[6]+g)>>>0,(H[7]+h)>>>0]}
 var out=[];H.forEach(function(x){out.push((x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255)});return out}
function pwHmac(keyBytes,msgBytes){var k=keyBytes.length>64?pwSha256(keyBytes):keyBytes.slice();
 while(k.length<64)k.push(0);
 var ip=k.map(function(x){return x^0x36}),op=k.map(function(x){return x^0x5c});
 return pwSha256(op.concat(pwSha256(ip.concat(msgBytes))))}
function pwPbkdf2(pwd,saltBytes,iter){var pw=pwUtf8(pwd);
 var u=pwHmac(pw,saltBytes.concat([0,0,0,1])),t=u.slice();
 for(var i=1;i<iter;i++){u=pwHmac(pw,u);for(var j=0;j<32;j++)t[j]^=u[j]}return t}
function pwSaltHex(){try{var a=new Uint8Array(16);crypto.getRandomValues(a);
  return pwHex(Array.prototype.slice.call(a))}catch(e){
  var o="";for(var i=0;i<32;i++)o+="0123456789abcdef"[Math.floor(Math.random()*16)];return o}}
function pwLegacyHash(scope,pw){var h=5381,t=scope+":"+pw;
 for(var i=0;i<t.length;i++)h=(((h<<5)+h)+t.charCodeAt(i))>>>0;return "h:"+h.toString(16)}
function pwStrongHash(scope,pw){var salt=pwSaltHex(),it=pwIterNow();
 return "p2$"+it+"$"+salt+"$"+pwDeriveHex(scope+":"+pw,salt,it)}
function pwWrapLegacy(scope,stored){var salt=pwSaltHex(),it=pwIterNow();
 return "p2w$"+it+"$"+salt+"$"+pwDeriveHex(scope+":"+stored,salt,it)}
function pwEq(a,b){if(a.length!==b.length)return false;var d=0;
 for(var i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function pwVerify(scope,pw,stored){stored=String(stored||"");if(!stored)return false;
 var m=/^(p2w?)\$(\d+)\$([0-9a-f]+)\$([0-9a-f]+)$/.exec(stored);
 if(m){var input=m[1]==="p2w"?scope+":"+pwLegacyHash(scope,pw):scope+":"+pw;
  return pwEq(pwDeriveHex(input,m[3],Math.min(600000,parseInt(m[2],10)||6000)),m[4])}
 if(stored.indexOf("h:")===0)return pwEq(pwLegacyHash(scope,pw),stored);
 return false}
function pwIsLegacy(stored){return String(stored||"").indexOf("h:")===0}
function pwNeedsUpgrade(stored){stored=String(stored||"");
 if(pwIsLegacy(stored)||stored.indexOf("p2w$")===0)return true;
 var m=/^p2\$(\d+)\$/.exec(stored);
 return !!(m&&(parseInt(m[1],10)||0)<pwIterNow())} /* T666 低迭代登录自动升级 */
function passHash(pw){return pwStrongHash("pos-group",pw)}
function passVerify(pw,stored){return pwVerify("pos-group",pw,stored)}
/* 旧明文/旧哈希迁移: 集团明文转强哈希, h: 包裹 p2w, 商户默认密码标记保留 */
function migrateLegacyPassHashes(){
 try{(S.groups||[]).forEach(function(g){if(!g.pass)return;
   if(pwIsLegacy(g.pass))g.pass=pwWrapLegacy("pos-group",g.pass);
   else if(g.pass.indexOf("p2")!==0)g.pass=passHash(g.pass)})}catch(e){}
 try{(S.storeAccounts||[]).forEach(function(x){
   if(x.passHash==="h:fc83f5dc")x._defaultPass=1;
   if(pwIsLegacy(x.passHash))x.passHash=pwWrapLegacy("pos-merchant:"+x.merchantId,x.passHash)})}catch(e){}
 try{((S.comm&&S.comm.people)||[]).forEach(function(pp){
   if(pwIsLegacy(pp.passHash))pp.passHash=pwWrapLegacy("pos-person:"+pp.id,pp.passHash)})}catch(e){}}
/* 99: KDS PIN 明文不落库不同步。设PIN时在本机算 PBKDF2 验证器(与主进程 login_key 同算法),
   验证器只存内存并经 IPC 送主进程落 kds_local_employees; S 里只留 kdsPinSet 标记。
   重启后渲染层无验证器, 主进程按 kds_pin_set 保留库里现有验证器。 */
var _kdsPinVerifiers={};
function kdsPinSetFor(person,pin){
 if(!person)return false;
 if(pin&&String(pin).length<4)return false; /* T041 PIN 至少4位 */
 if(pin){var salt=pwSaltHex();
  var ver={salt:salt,key:pwHex(pwPbkdf2(String(pin),pwUnhex(salt),6000))};
  if(person.empNo)_kdsPinVerifiers[String(person.empNo)]=ver;
  if(person.id)_kdsPinVerifiers["id:"+person.id]=ver;
  person.kdsPinSet=1}
 else{if(person.empNo)delete _kdsPinVerifiers[String(person.empNo)];
  if(person.id)delete _kdsPinVerifiers["id:"+person.id];
  person.kdsPinSet=0}
 delete person.kdsPin;return true}
function scrubKdsPinsInState(){
 try{((S.comm&&S.comm.people)||[]).forEach(function(pp){
   if(pp&&pp.kdsPin)kdsPinSetFor(pp,pp.kdsPin)})}catch(e){}}
/* 集团账号密码不内置：首次登录自设，存强哈希；旧明文/旧哈希见 migrateLegacyPassHashes */
