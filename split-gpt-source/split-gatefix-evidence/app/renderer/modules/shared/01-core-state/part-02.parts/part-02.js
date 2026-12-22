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
