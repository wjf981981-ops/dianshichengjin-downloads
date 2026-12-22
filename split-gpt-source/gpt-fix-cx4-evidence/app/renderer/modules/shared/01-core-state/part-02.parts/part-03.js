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
function __fsc105572(__fsL105569){
__fsL105569.x.id=__fsL105569.x.id||uid("tm");
__fsL105569.x.code=__fsL105569.x.code||("ZD-"+(__fsL105569.i+1<10?"0":"")+(__fsL105569.i+1));
__fsL105569.x.person=__fsL105569.x.person||"未命名终端";
__fsL105569.x.role=__fsL105569.x.role||"服务员";
__fsL105569.x.status=["ordering","idle","offline"].indexOf(__fsL105569.x.status)>=0?__fsL105569.x.status:"idle";
__fsL105569.x.cartCount=__fsL105569.x.cartCount||0;
__fsL105569.x.cartAmount=__fsL105569.x.cartAmount||0;
__fsL105569.x.lastSeenSec=__fsL105569.x.lastSeenSec||0;
__fsL105569.x.todayOrders=__fsL105569.x.todayOrders||0;
__fsL105569.x.todayAmount=__fsL105569.x.todayAmount||0;
__fsL105569.x.battery=__fsL105569.x.battery||0;
__fsL105569.x.activity=String(__fsL105569.x.activity||"").split("，")[0];
}
function __fsc105573(__fsL105569){
if(__fsL105569.x.loggedIn===undefined)__fsL105569.x.loggedIn=!!(__fsL105569.x.loginAt&&__fsL105569.x.loginAt!=="—");
if(!__fsL105569.x.lastActiveAt)__fsL105569.x.lastActiveAt=__fsL105569.x.loggedIn
    ?opClockAgo(Math.round((__fsL105569.x.lastSeenSec||0)/60)):"昨天 21:46"
}
function __fsd105571(Lup,__this,__args,x,i){var __fsL105569={__up:Lup,__this:__this,__args:__args};__fsL105569.x=x;__fsL105569.i=i;var __hs=[__fsc105572,__fsc105573];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105569);if(__o&&__o.__r)return __o.v}}
function __fsp105570(__fsL105569){return (function (x,i){return __fsd105571(__fsL105569,this,arguments,x,i)})}
function __fsc105574(__fsL105569){
if((!Array.isArray(S.terminals)||!S.terminals.length)&&!S._demoClearedV1)S.terminals=defaultTerminals();
if(!Array.isArray(S.terminals))S.terminals=[];
void((S.terminals).forEach(__fsp105570(__fsL105569)));
return {__r:1,v:(S.terminals)};
}
function ensureTerminals(){var __fsL105569={__this:this,__args:arguments};var __hs=[__fsc105574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105569);if(__o&&__o.__r)return __o.v}}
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
function __fsc4548(L){
L.d=(seed());
for(L.k in L.d){L.dv=(L.d[L.k]);L.v=(L.st[L.k]);
  if(Array.isArray(L.dv)){if(!Array.isArray(L.v))L.st[L.k]=[];
   else L.st[L.k]=L.v.filter(function(x){return x!==null&&x!==undefined})}
  else if(L.dv&&typeof L.dv==="object"){
   if(!L.v||typeof L.v!=="object"||Array.isArray(L.v))L.st[L.k]=L.dv;
   else for(L.k2 in L.dv)if(L.v[L.k2]===undefined)L.v[L.k2]=L.dv[L.k2]}
  else if(L.v===undefined)L.st[L.k]=L.dv}
}
function __fsc4549(L){
L.st.tables=L.st.tables.filter(function(x){return x&&typeof x==="object"});
L.st.dishes=L.st.dishes.filter(function(x){return x&&typeof x==="object"});
if(!L.st.storeAccounts.length&&!L.st._demoClearedV1&&!L.st.afterFullReset&&!L.st.formalBiz)L.st.storeAccounts=L.d.storeAccounts;
if(!L.st.storeAccounts.some(function(x){return x.id===L.st.currentStoreId}))L.st.currentStoreId=(L.st.storeAccounts[0]||{}).id;
return {__r:1,v:(L.st)}
}
function repairState(st){var L={__this:this,__args:arguments};L.st=st;var __hs=[__fsc4548,__fsc4549];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 加载取新: SQLite 与 localStorage 比 rev/_updatedAt, 谁新用谁。
   数据库写失败回退浏览器存储后重启, 绝不读旧库回退丢最新营业数据。 */
function __fsc105576(__fsL105575){
__fsL105575.metaOf=function metaOf(raw){if(!raw)return null;try{var o=JSON.parse(raw);
   if(!o||typeof o!=="object"||o.__dscjIdbStub)return null;
   return{rev:o._rev||o.rev||0,at:o._updatedAt||0}}catch(e){return null}};
}
function __fsc105577(__fsL105575){
__fsL105575.dm=(__fsL105575.metaOf(__fsL105575.dbPayload));__fsL105575.lm=(__fsL105575.metaOf(__fsL105575.lsPayload));
__fsL105575.dRev=(Math.max(__fsL105575.dbRev||0,__fsL105575.dm?__fsL105575.dm.rev:0));__fsL105575.lRev=(__fsL105575.lm?__fsL105575.lm.rev:0);
if(__fsL105575.lsPayload&&__fsL105575.lm&&(!__fsL105575.dbPayload||__fsL105575.lRev>__fsL105575.dRev||(__fsL105575.lRev===__fsL105575.dRev&&__fsL105575.lm.at>(__fsL105575.dm?__fsL105575.dm.at:0))))
  return {__r:1,v:({source:"ls",payload:__fsL105575.lsPayload,rev:__fsL105575.lRev,dbRev:__fsL105575.dRev})};
if(__fsL105575.dbPayload)return {__r:1,v:({source:"db",payload:__fsL105575.dbPayload,rev:__fsL105575.dRev,dbRev:__fsL105575.dRev})};
if(__fsL105575.lsPayload&&__fsL105575.lm)return {__r:1,v:({source:"ls",payload:__fsL105575.lsPayload,rev:__fsL105575.lRev,dbRev:__fsL105575.dRev})};
return {__r:1,v:({source:"none",payload:null,rev:0,dbRev:__fsL105575.dRev})};
}
function _pickNewerState(dbPayload,dbRev,lsPayload){var __fsL105575={__this:this,__args:arguments};__fsL105575.dbPayload=dbPayload;__fsL105575.dbRev=dbRev;__fsL105575.lsPayload=lsPayload;var __hs=[__fsc105576,__fsc105577];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105575);if(__o&&__o.__r)return __o.v}}
/* 单号高水位: 恢复旧备份/导入旧备份后 seq 只升不降, 已开出的单号绝不重发 */
function __fsc105579(__fsL105578){
if(!__fsL105578.st||typeof __fsL105578.st!=="object")return {__r:1,v:(__fsL105578.st)};
if(!__fsL105578.st.seq||typeof __fsL105578.st.seq!=="object")__fsL105578.st.seq={};
__fsL105578.hw=({});
try{if(typeof localStorage!=="undefined")
  __fsL105578.hw=JSON.parse(localStorage.getItem("dscj_seq_highwater")||"{}")||{}}catch(e){}
}
function __fsc105580(__fsL105578){
["bill","queue","hold","waitCall"].forEach(function(k){
  var v=parseInt(__fsL105578.st.seq[k],10)||0;
  if(__fsL105578.keep&&(parseInt(__fsL105578.keep[k],10)||0)>v)v=parseInt(__fsL105578.keep[k],10)||0;
  if((parseInt(__fsL105578.hw[k],10)||0)>v)v=parseInt(__fsL105578.hw[k],10)||0;
  __fsL105578.st.seq[k]=v});
__fsL105578.maxBill=(0);
(Array.isArray(__fsL105578.st.bills)?__fsL105578.st.bills:[]).forEach(function(b){
  var m=/(\d+)$/.exec(String((b&&b.id)||""));
  if(m)__fsL105578.maxBill=Math.max(__fsL105578.maxBill,parseInt(m[1],10)||0)});
}
function __fsc105581(__fsL105578){
if(__fsL105578.st.seq.bill<=__fsL105578.maxBill)__fsL105578.st.seq.bill=__fsL105578.maxBill+1;
if(!__fsL105578.st.seq.bill)__fsL105578.st.seq.bill=1001;
if(!__fsL105578.st.seq.queue)__fsL105578.st.seq.queue=1;
if(!__fsL105578.st.seq.hold)__fsL105578.st.seq.hold=1;
if(!__fsL105578.st.seq.waitCall)__fsL105578.st.seq.waitCall=1;
return {__r:1,v:(__fsL105578.st)};
}
function _raiseSeq(st,keep){var __fsL105578={__this:this,__args:arguments};__fsL105578.st=st;__fsL105578.keep=keep;var __hs=[__fsc105579,__fsc105580,__fsc105581];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105578);if(__o&&__o.__r)return __o.v}}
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
