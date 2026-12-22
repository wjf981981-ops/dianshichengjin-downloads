/* split-deep2: modules/tables/10-home-reserve-delivery.js 第742-1541行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc107576(__fsL107575){
__fsL107575.stOf=function stOf(t){return (__fsL107575.isToday&&t.status==="busy")?"busy"
  :__fsL107575.pending[t.name]?"reserved":"free"};
}
function __fsc107586(__fsL107575){
if(__fsL107575.__up.st==="busy"){
       if(__fsL107575.k==="people")return {__r:1,v:(__fsL107575.__up.t.people?__fsL107575.__up.t.people+"人":"")};
       if(__fsL107575.k==="amount")return {__r:1,v:(money(orderTotal(__fsL107575.__up.t.order||[])))};
       return {__r:1,v:("")};}
if(__fsL107575.__up.st!=="reserved"||!__fsL107575.__up.r||!__fsL107575.__up._ownRes)return {__r:1,v:("")};
__fsL107575.defLb=((RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===__fsL107575.k})[0]||[])[1]);
__fsL107575.lb=(__fsL107575.__up._flds.filter(function(f){return f.k===__fsL107575.k})[0]);
__fsL107575.pre=(__fsL107575.lb&&__fsL107575.lb.label!==__fsL107575.defLb?esc(__fsL107575.lb.label)+" ":"");
}
function __fsc107587(__fsL107575){
switch(__fsL107575.k){
       case "time":return {__r:1,v:(__fsL107575.pre+esc(__fsL107575.__up.r.time))};
       case "name":return {__r:1,v:(__fsL107575.pre+esc(__fsL107575.__up.r.name))};
       case "people":return {__r:1,v:(__fsL107575.pre+__fsL107575.__up.r.people+"人")};
       case "amount":return {__r:1,v:(__fsL107575.__up.r.preAmount?__fsL107575.pre+money(__fsL107575.__up.r.preAmount):"")};
       case "banquet":return {__r:1,v:(__fsL107575.pre+esc(__fsL107575.__up.r.banquet||"散客"))};
       case "sales":return {__r:1,v:(__fsL107575.pre+"销售 "+esc(__fsL107575.__up.r.sales||"小王"))};
       case "deposit":return {__r:1,v:(__fsL107575.__up.r.deposit?__fsL107575.pre+"押金 "+money(__fsL107575.__up.r.deposit)+" "+esc(__fsL107575.__up.r.depositStatus||""):"")};
       case "note":return {__r:1,v:(__fsL107575.__up.r.note?__fsL107575.pre+esc(__fsL107575.__up.r.note):"")};
       default:return {__r:1,v:("")};}
}
function __fsd107585(Lup,__this,__args,k){var __fsL107575={__up:Lup,__this:__this,__args:__args};__fsL107575.k=k;var __hs=[__fsc107586,__fsc107587];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107575);if(__o&&__o.__r)return __o.v}}
function __fsc107588(__fsL107575){
__fsL107575._fv=function _fv(k){return __fsd107585(__fsL107575,this,arguments,k)};
}
function __fsc107589(__fsL107575){
__fsL107575.st=(__fsL107575.__up.__up.stOf(__fsL107575.t));__fsL107575.r=(__fsL107575.__up.__up.pending[__fsL107575.t.name]);
__fsL107575._ownRes=(__fsL107575.r&&(!salesMgrLockedMe()||__fsL107575.r.sales===salesMgrLockedMe()));
__fsL107575.badge=(__fsL107575.st==="busy"?'<span class="badge b-busy">占用中</span>'
      :__fsL107575.st==="reserved"?'<span class="badge b-free">空闲</span> '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>'
       +(__fsL107575.r&&__fsL107575._ownRes?'<span class="badge '+(__fsL107575.r.guestArrived?"b-ok":__fsL107575.r.checkStatus==="已确认"?"b-ok":"b-busy")+'">'
        +(__fsL107575.r.guestArrived?"客已到":__fsL107575.r.checkStatus==="已确认"?"已核餐":"未核餐")+'</span>':"")
      :'<span class="badge b-free">空闲</span>');
__fsL107575._flds=(reserveTableFieldsCfg().filter(function(f){return f.on}));
__fsL107575._lines=(__fsL107575._flds.map(function(f){return __fsL107575._fv(f.k)}).filter(Boolean));
__fsL107575.detail=(__fsL107575._lines.join("<br>"));
__fsL107575._islInfo=(__fsL107575.st==="busy"?((__fsL107575.t.people?__fsL107575.t.people+"人 · ":"")+money(orderTotal(__fsL107575.t.order||[])))
      :__fsL107575.st==="reserved"&&__fsL107575.r&&__fsL107575._ownRes?__fsL107575._lines.join(" · ")
      :__fsL107575.st==="reserved"?"空闲 · 已预订":"空闲");
return {__r:1,v:('<button class="res-table st-'+__fsL107575.st+'"'
       +(__fsL107575.__up.__up.rtc.layout.cardH?' style="min-height:'+__fsL107575.__up.__up.rtc.layout.cardH+'px"':"")
       +' data-act="reserve-pick" data-name="'+esc(__fsL107575.t.name)
       +'" data-st="'+__fsL107575.st+'" data-id="'+(__fsL107575._ownRes?__fsL107575.r.id:"")+'" aria-label="'+esc(__fsL107575.t.name)+" "
       +(__fsL107575.st==="busy"?"占用中":__fsL107575.st==="reserved"?"空闲，已预订，点开看预订信息和预点菜品":"空闲，点开订这桌")+'">'
       +(__fsL107575.__up.__up.rtc.showGraphic?tableGraphic(__fsL107575.t,__fsL107575.st):"")+tableStatusEmoji(__fsL107575.st)+"<b>"+esc(__fsL107575.t.name)+"</b> "+__fsL107575.badge
       +(__fsL107575.__up.__up.rtc.showSeats?'<div class="rt-sub">'+__fsL107575.t.seats+'人桌</div>':"")
       +(__fsL107575.detail?'<div class="rt-detail">'+__fsL107575.detail+"</div>":"")
       +reserveIslandHtml(__fsL107575._islInfo,__fsL107575.st,__fsL107575.detail)
       +(__fsL107575.st==="reserved"?'<span class="rt-pre">点开看信息 · 预点菜 ›</span>'
         :__fsL107575.st==="free"?'<span class="rt-pre">点这桌订座 ›</span>':"")
       +"</button>")};
}
function __fsd107584(Lup,__this,__args,t){var __fsL107575={__up:Lup,__this:__this,__args:__args};__fsL107575.t=t;var __hs=[__fsc107588,__fsc107589];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107575);if(__o&&__o.__r)return __o.v}}
function __fsp107583(__fsL107575){return (function (t){return __fsd107584(__fsL107575,this,arguments,t)})}
function __fsp107582(__fsL107575){return ((__fsL107575.list).map(__fsp107583(__fsL107575)))}
function __fsp107581(__fsL107575){return (__fsp107582(__fsL107575).join(("")))}
function __fsp107580(__fsL107575){return ((('<div class="res-area">'+esc(__fsL107575.area)+'</div><div class="res-grid" style="'+__fsL107575._rgrid+'">') + __fsp107581(__fsL107575)))}
function __fsp107579(__fsL107575){return ((__fsp107580(__fsL107575) + ("</div>")))}
function __fsc107590(__fsL107575){
__fsL107575.list=(S.tables.filter(function(t){if(t.area!==__fsL107575.area)return false;
   if(!__fsL107575.__up._fdQ)return true;var _r=__fsL107575.__up.pending[t.name];
   return t.name.indexOf(__fsL107575.__up._fdQ)>=0||(_r&&((_r.name||"").indexOf(__fsL107575.__up._fdQ)>=0||(_r.phone||"").indexOf(__fsL107575.__up._fdQ)>=0))}));
if(!__fsL107575.list.length)return {__r:1,v:undefined};
__fsL107575._rmin=({s:128,m:158,l:198,xl:240}[__fsL107575.__up.rtc.layout.size]||158);
__fsL107575._rgrid=(tblArrangeStyle(__fsL107575.__up.rtc.layout,__fsL107575._rmin));
void((__fsL107575.__up.h += __fsp107579(__fsL107575)));
}
function __fsd107578(Lup,__this,__args,area){var __fsL107575={__up:Lup,__this:__this,__args:__args};__fsL107575.area=area;var __hs=[__fsc107590];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107575);if(__o&&__o.__r)return __o.v}}
function __fsp107577(__fsL107575){return (function (area){return __fsd107578(__fsL107575,this,arguments,area)})}
function __fsc107591(__fsL107575){
__fsL107575.isToday=(resDate===localToday());
__fsL107575.pending=({});
S.reservations.filter(function(r){return r.status==="待到店"&&r.date===resDate})
  .forEach(function(r){if(!__fsL107575.pending[r.table])__fsL107575.pending[r.table]=r});
__fsL107575.cnt=({free:0,reserved:0,busy:0});
S.tables.forEach(function(t){__fsL107575.cnt[__fsL107575.stOf(t)]++});
__fsL107575.rtc=(reserveTableCfg());
__fsL107575._fdToday=(S.reservations.filter(function(r){return r.date===localToday()}));
__fsL107575._fdPend=(__fsL107575._fdToday.filter(function(r){return r.status==="待到店"}));
__fsL107575._fdArr=(__fsL107575._fdToday.filter(function(r){return r.status==="已到店"||r.status==="已核销"||r.status==="已完成"}));
__fsL107575._fdQ=(String(window._fdQ||"").trim());
__fsL107575.h=('<div class="card"><h3>前台迎宾 <span class="muted" style="font-size:14px">'+esc(resDate)+(__fsL107575.isToday?"（今天）":"")+'</span></h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 10px;font-size:15px">'
  +'<span>今日待到店 <b>'+__fsL107575._fdPend.length+' 单</b></span>'
  +'<span>已到店 <b>'+__fsL107575._fdArr.length+' 单</b></span>'
  +'<span>未核餐 <b style="color:#c62828">'+__fsL107575._fdPend.filter(function(r){return r.checkStatus!=="已确认"}).length+' 单</b></span>'
  +'<input id="fd-q" placeholder="搜姓名 / 电话 / 桌号" value="'+esc(__fsL107575._fdQ)+'" oninput="fdSearch(this.value)" aria-label="搜姓名电话桌号" style="flex:1 1 180px;min-width:0;font-size:16px;padding:9px 12px">'
  +(__fsL107575._fdQ?'<button class="btn" data-act="fd-clear">清空</button>':"")
  +'<button class="btn pri" data-act="fd-new">＋ 新增预定</button>'
  +'<button class="btn" data-act="wait-open">等位取号（'+waitCount()+' 组）</button></div>'
  +'<div class="res-legend">'
  +'<span><i style="background:var(--rtblbg-free,#F5EFE6);box-shadow:inset 0 0 0 1px #cdbb92"></i>空闲 '+__fsL107575.cnt.free+' 桌</span>'
  +'<span><i style="background:var(--rtblbg-reserved,#3b82f6)"></i>已预订 '+__fsL107575.cnt.reserved+' 桌</span>'
  +'<span><i style="background:var(--rtblbg-busy,#ef4444)"></i>占用中 '+__fsL107575.cnt.busy+' 桌</span>'
  +"</div>");
__fsL107575.areas=(S.areas.slice());
S.tables.forEach(function(t){if(__fsL107575.areas.indexOf(t.area)<0)__fsL107575.areas.push(t.area)});
void((__fsL107575.areas).forEach(__fsp107577(__fsL107575)));
return {__r:1,v:(__fsL107575.h+"</div>")};
}
function reserveTableMap(){var __fsL107575={__this:this,__args:arguments};var __hs=[__fsc107576,__fsc107591];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107575);if(__o&&__o.__r)return __o.v}}
var resStatusF="全部",resAllDates=false,lastInvite=null;
function resDateOffset(n){var d=new Date();d.setDate(d.getDate()+n);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function __fsc107595(__fsL107592){
if(!__fsL107592.r.date)__fsL107592.r.date=localToday();
if(!__fsL107592.r.status)__fsL107592.r.status="待到店";
if(__fsL107592.r.status==="待到店"&&__fsL107592.r.date<localToday()){__fsL107592.r.status="已取消";__fsL107592.r.cancelReason="未到店当天自动撤销";__fsL107592.r.cancelledAt=__fsL107592.r.date}
if(__fsL107592.r.preItems&&__fsL107592.r.preItems.length&&!__fsL107592.r.preAmount)__fsL107592.r.preAmount=Math.round(orderTotal(__fsL107592.r.preItems)*100)/100;
__fsL107592.r.source=__fsL107592.r.source||"电话";
__fsL107592.r.sales=__fsL107592.r.sales||"小王";
__fsL107592.r.banquet=__fsL107592.r.banquet||"散客";
if(__fsL107592.r.deposit==null)__fsL107592.r.deposit=0;
__fsL107592.r.depositStatus=__fsL107592.r.depositStatus||(__fsL107592.r.deposit>0?"已收":"未收");
}
function __fsc107596(__fsL107592){
__fsL107592.r.preOrder=__fsL107592.r.preOrder||"";
if(__fsL107592.r.preAmount==null)__fsL107592.r.preAmount=0;
if(__fsL107592.r.estAmount==null)__fsL107592.r.estAmount=(__fsL107592.r.people||2)*85;
__fsL107592.r.signUnit=__fsL107592.r.signUnit||"";
__fsL107592.r.signStatus=__fsL107592.r.signStatus||(__fsL107592.r.signUnit?"待结":"");
__fsL107592.r.note=__fsL107592.r.note||"";
__fsL107592.r.phone=__fsL107592.r.phone||"";
__fsL107592.r.gender=__fsL107592.r.gender||"";
__fsL107592.r.unit=__fsL107592.r.unit||__fsL107592.r.signUnit||"";
__fsL107592.r.dept=__fsL107592.r.dept||"";
}
function __fsc107597(__fsL107592){
__fsL107592.r.title=__fsL107592.r.title||"";
__fsL107592.r.custLevel=__fsL107592.r.custLevel||"";
__fsL107592.r.menuType=__fsL107592.r.menuType||"普通用餐";
if(__fsL107592.r.tableCount==null)__fsL107592.r.tableCount=1;
__fsL107592.r.checkStatus=__fsL107592.r.checkStatus||"未核餐";
__fsL107592.r.checkTime=__fsL107592.r.checkTime||"";
__fsL107592.r.guestArrived=!!__fsL107592.r.guestArrived;
__fsL107592.r.guestArrivedAt=__fsL107592.r.guestArrivedAt||""
}
function __fsd107594(Lup,__this,__args,r){var __fsL107592={__up:Lup,__this:__this,__args:__args};__fsL107592.r=r;var __hs=[__fsc107595,__fsc107596,__fsc107597];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107592);if(__o&&__o.__r)return __o.v}}
function __fsp107593(__fsL107592){return (function (r){return __fsd107594(__fsL107592,this,arguments,r)})}
function __fsc107600(__fsL107592){
__fsL107592.c.company=__fsL107592.c.company||"";
__fsL107592.c.title=__fsL107592.c.title||"";
__fsL107592.c.tags=__fsL107592.c.tags||"";
__fsL107592.c.level=__fsL107592.c.level||"普通";
__fsL107592.c.owner=__fsL107592.c.owner||"店长";
__fsL107592.c.source=__fsL107592.c.source||"到店";
if(__fsL107592.c.credit==null)__fsL107592.c.credit=__fsL107592.c.level==="高价值"?95:90;
if(__fsL107592.c.noShow==null)__fsL107592.c.noShow=0;
if(__fsL107592.c.cancelCount==null)__fsL107592.c.cancelCount=0;
if(__fsL107592.c.visitCount==null)__fsL107592.c.visitCount=__fsL107592.c.level==="高价值"?12:3;
if(__fsL107592.c.totalSpent==null)__fsL107592.c.totalSpent=__fsL107592.c.level==="高价值"?8600:1200;
__fsL107592.c.risk=__fsL107592.c.risk||"正常";
}
function __fsc107601(__fsL107592){
__fsL107592.c.lastFollow=__fsL107592.c.lastFollow||"";
__fsL107592.c.gender=__fsL107592.c.gender||"";
__fsL107592.c.dept=__fsL107592.c.dept||""
}
function __fsd107599(Lup,__this,__args,c){var __fsL107592={__up:Lup,__this:__this,__args:__args};__fsL107592.c=c;var __hs=[__fsc107600,__fsc107601];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107592);if(__o&&__o.__r)return __o.v}}
function __fsp107598(__fsL107592){return (function (c){return __fsd107599(__fsL107592,this,arguments,c)})}
function __fsc107602(__fsL107592){
if(!S.reservePay)S.reservePay={enabled:true,price:199,period:"年",trialDays:7,code:"",trialStart:"",unlocked:false};
if(!Array.isArray(S.custFiles))S.custFiles=[];
if(!Array.isArray(S.smsQueue))S.smsQueue=[];
if(!Array.isArray(S.reserveTasks))S.reserveTasks=[];
if(!Array.isArray(S.callLogs))S.callLogs=[];
if(!Array.isArray(S.inviteLogs))S.inviteLogs=[];
if(!Array.isArray(S.reclaimLogs))S.reclaimLogs=[];
if(!Array.isArray(S.riskLogs))S.riskLogs=[];
if((!Array.isArray(S.salesTargets)||!S.salesTargets.length)&&!S._demoClearedV1)
  S.salesTargets=[{name:"小王",target:30000},{name:"小李",target:25000},{name:"小张",target:20000}];
if(!Array.isArray(S.salesTargets))S.salesTargets=[];
}
function __fsc107603(__fsL107592){
if(!S.reserveCfg)S.reserveCfg={depositPerTable:200,banquetDeposit:500,noShowLimit:2,
  cancelFreeHours:4,creditMin:60,commissionRate:2,autoSms:true,autoTask:true,idlePush:true};
if(!Array.isArray(S.reservations))S.reservations=[];
void((S.reservations).forEach(__fsp107593(__fsL107592)));
void((S.custFiles).forEach(__fsp107598(__fsL107592)));
S.reserveTasks.forEach(function(t){
  t.type=t.type||"回访";t.cust=t.cust||"";t.priority=t.priority||"普通";
  t.owner=t.owner||"店长";t.due=t.due||today()});
if(S.reserveV2Seeded)return {__r:1,v:undefined};
S.reserveV2Seeded=true;
if(!S.custFiles.length)S.custFiles=[
  {id:"cf1",name:"王总",phone:"13800002222",tags:"高价值,包间常客",level:"高价值",
   anniversary:"12-20",taboo:"不吃辣",pref:"靠窗包间,茅台",owner:"小王",lastVisit:resDateOffset(-6),
   company:"川香集团",title:"总经理",credit:96,noShow:0,cancelCount:0,visitCount:21,totalSpent:18600,risk:"正常",source:"销售邀约"},
  {id:"cf2",name:"李女士",phone:"139****6666",tags:"生日客,甜品",level:"重要",
   anniversary:"12-18",taboo:"海鲜过敏",pref:"安静卡座",owner:"小李",lastVisit:resDateOffset(-3),
   company:"",title:"",credit:92,noShow:0,cancelCount:1,visitCount:8,totalSpent:4200,risk:"正常",source:"微信"},
  {id:"cf3",name:"张先生",phone:"13700004444",tags:"商务宴请",level:"普通",
   anniversary:"",taboo:"",pref:"圆桌",owner:"小王",lastVisit:resDateOffset(-20),
   company:"老街商贸",title:"经理",credit:88,noShow:0,cancelCount:0,visitCount:4,totalSpent:2600,risk:"正常",source:"电话"}];
__fsL107592.extraCust=([
  ["陈经理","13500001111","商务宴请,签单","高价值","","不吃香菜","包间,先上凉菜","小李",-1,"恒达地产","项目经理",95,0,0,18,12680,"正常","电话"],
  ["刘总","13600002222","生日宴,包间常客","高价值","","","大包间,生日布置","小王",-8,"刘记商贸","老板",94,0,1,15,14200,"正常","微信"],
  ["周女士","13700003333","婚宴,订婚宴","重要","","不吃辣","布置鲜花,试菜","小李",-4,"","",90,0,0,3,1800,"正常","销售邀约"],
  ["吴总","13800004444","公司聚餐,签单","高价值","","","包间,整箱酒水","小王",-12,"吴氏餐饮","老板",93,0,0,11,9800,"正常","销售邀约"],
  ["何女士","13900005555","散客,小程序","普通","","","靠窗","小张",-2,"","",89,0,0,5,1500,"正常","小程序"],
  ["郑先生","13100006666","多次爽约","普通","","","散台","小张",-15,"","",42,2,3,1,260,"黑名单","电话"],
  ["孙先生","13200007777","满月酒,家庭宴","重要","","","圆桌,宝宝椅","小张",-9,"","",91,0,0,6,3300,"正常","美团"]]);
__fsL107592.extraCust.forEach(function(a){
  if(S.custFiles.some(function(c){return c.name===a[0]}))return;
  S.custFiles.push({id:uid("cf"),name:a[0],phone:a[1],tags:a[2],level:a[3],anniversary:a[4],
   taboo:a[5],pref:a[6],owner:a[7],lastVisit:resDateOffset(a[8]),company:a[9],title:a[10],
   credit:a[11],noShow:a[12],cancelCount:a[13],visitCount:a[14],totalSpent:a[15],risk:a[16],source:a[17],lastFollow:""})});
__fsL107592.demoRes=([
  ["陈经理","13500001111",0,"11:30",8,"A5","商务宴请","电话","小李",300,"已收","招牌水煮鱼×1、毛血旺×1、凉拌黄瓜×2",196,980,"恒达地产","待到店","先上凉菜"],
  ["刘总","13600002222",0,"18:00",10,"B2包间","生日宴","微信","小王",500,"已收","四人家庭套餐×2、冰粉×10",556,1680,"","待到店","生日布置"],
  ["何女士","13900005555",1,"11:00",3,"C1","散客","小程序","小张",0,"未收","",0,255,"","待到店","靠窗"],
  ["周女士","13700003333",1,"18:30",12,"B3包间","订婚宴","销售邀约","小李",1000,"已收","招牌水煮鱼×2、辣子鸡×2、鲜榨橙汁×3",370,2680,"","待到店","试菜+布置鲜花"],
  ["孙先生","13200007777",2,"12:00",6,"A6","满月酒","美团","小张",200,"已收","手工水饺×3、番茄蛋汤×1",92,760,"","待到店","宝宝椅"],
  ["吴总","13800004444",5,"18:30",10,"B4包间","公司聚餐","销售邀约","小王",800,"已收","四人家庭套餐×2、毛血旺×1",544,2280,"吴氏餐饮","待到店","整箱酒水"],
  ["王总","13800002222",-1,"18:30",6,"B1包间","商务宴请","销售邀约","小王",500,"抵扣","招牌水煮鱼×1、夫妻肺片×1",126,1280,"川香集团","已到店",""],
  ["李女士","139****6666",-3,"19:00",4,"A2","生日宴","微信","小李",0,"未收","冰粉×4",40,520,"","已到店",""],
  ["郑先生","13100006666",-2,"18:00",4,"A4","散客","电话","小张",0,"未收","",0,340,"","爽约","未接电话"],
  ["郑先生","13100006666",-6,"12:00",6,"A7","散客","电话","小张",0,"未收","",0,510,"","已取消","临时取消"]]);
}
function __fsc107604(__fsL107592){
__fsL107592.demoRes.forEach(function(a){
  var date=resDateOffset(a[2]);
  if(S.reservations.some(function(r){return r.date===date&&r.time===a[3]&&r.table===a[5]}))return;
  S.reservations.push({id:uid("r"),name:a[0],phone:a[1],date:date,time:a[3],people:a[4],
   table:a[5],banquet:a[6],source:a[7],sales:a[8],deposit:a[9],depositStatus:a[10],
   preOrder:a[11],preAmount:a[12],estAmount:a[13],signUnit:a[14],
   signStatus:a[14]?(a[15]==="已到店"?"待结":"待结"):"",status:a[15],note:a[16]})});
if(!S.reserveTasks.length)S.reserveTasks=[
  {id:uid("rt"),title:"回访王总确认包间菜单",type:"确认菜单",cust:"王总",due:today(),owner:"小王",priority:"高",done:false},
  {id:uid("rt"),title:"李女士生日布置提醒",type:"生日布置",cust:"李女士",due:today(),owner:"小李",priority:"普通",done:false}];
__fsL107592.extraTasks=([
  ["确认周女士订婚宴试菜菜单和鲜花布置","确认菜单","周女士",1,"小李","高"],
  ["晚市闲钟包间邀约高价值老客","闲钟邀约","刘总",0,"小王","高"],
  ["郑先生爽约后回访，下次订座先收押金","风控回访","郑先生",0,"小张","高"],
  ["吴总公司聚餐确认酒水和签单额度","确认菜单","吴总",4,"小王","普通"],
  ["陈经理签单对账提醒","签单对账","陈经理",2,"小李","普通"]]);
__fsL107592.extraTasks.forEach(function(a){
  if(S.reserveTasks.some(function(t){return t.title===a[0]}))return;
  S.reserveTasks.push({id:uid("rt"),title:a[0],type:a[1],cust:a[2],due:resDateOffset(a[3]),
   owner:a[4],priority:a[5],done:false})});
if(!S.callLogs.length)S.callLogs=[
  {id:uid("cl"),time:today()+" 10:12",phone:"13500001111",name:"陈经理",result:"已订座",note:"订今日午市A5商务宴请，签单恒达地产",owner:"小李"},
  {id:uid("cl"),time:today()+" 09:48",phone:"13600002222",name:"刘总",result:"已订座",note:"晚市B2生日宴，确认生日布置",owner:"小王"},
  {id:uid("cl"),time:resDateOffset(-1)+" 16:20",phone:"13700003333",name:"周女士",result:"咨询包间",note:"咨询订婚宴包间和试菜，已约明日",owner:"小李"},
  {id:uid("cl"),time:resDateOffset(-1)+" 15:05",phone:"13100006666",name:"郑先生",result:"未接",note:"爽约后未接，已转风控回访任务",owner:"小张"},
  {id:uid("cl"),time:resDateOffset(-2)+" 11:30",phone:"13900005555",name:"何女士",result:"咨询包间",note:"问靠窗位，引导小程序订座",owner:"小张"}];
if(!S.inviteLogs.length)S.inviteLogs=[
  {id:uid("iv"),cust:"刘总",event:"生日宴",date:resDateOffset(0),time:"18:00",table:"B2包间",template:"生日宴",status:"已发送",by:"小王"},
  {id:uid("iv"),cust:"周女士",event:"订婚宴",date:resDateOffset(1),time:"18:30",table:"B3包间",template:"婚宴",status:"已生成",by:"小李"},
  {id:uid("iv"),cust:"孙先生",event:"满月酒",date:resDateOffset(2),time:"12:00",table:"A6",template:"满月酒",status:"已发送",by:"小张"}];
if(!S.riskLogs.length)S.riskLogs=[
  {id:uid("rk"),time:resDateOffset(-2)+" 18:40",cust:"郑先生",phone:"13100006666",type:"爽约",detail:"订A4未到店且未接电话，信用分扣15",action:"加入黑名单，下次订座先收押金"},
  {id:uid("rk"),time:resDateOffset(-6)+" 11:20",cust:"郑先生",phone:"13100006666",type:"临近取消",detail:"开餐前1小时取消6人桌",action:"标记关注"},
  {id:uid("rk"),time:today()+" 09:30",cust:"陈经理",phone:"13500001111",type:"签单提醒",detail:"恒达地产签单待对账",action:"已生成签单对账任务"}];
if(!S.reclaimLogs.length)S.reclaimLogs=[
  {id:uid("rc"),time:resDateOffset(-30)+" 10:00",leaver:"前员工小赵",receiver:"小王",count:6,detail:"客户6位 · 待到店预订0单 · 任务2条"}];
}
function ensureReserveCfg(){var __fsL107592={__this:this,__args:arguments};var __hs=[__fsc107602,__fsc107603,__fsc107604];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107592);if(__o&&__o.__r)return __o.v}}
function custByPhoneOrName(phone,name){
 return S.custFiles.filter(function(c){
  return (phone&&c.phone===phone)||(name&&c.name===name)})[0]}
function custRiskLabel(c){
 if(!c)return["正常","b-ok"];
 if(c.risk==="黑名单"||c.credit<S.reserveCfg.creditMin||c.noShow>=S.reserveCfg.noShowLimit)
  return["黑名单","b-black"];
 if(c.risk==="关注"||c.noShow>0||c.cancelCount>=2||c.credit<75)return["关注","b-risk"];
 return["正常","b-ok"]}
function resRiskBadge(r){
 var c=custByPhoneOrName(r.phone,r.name),lab=custRiskLabel(c);
 return lab[0]==="正常"?"":' <span class="badge '+lab[1]+'">'+lab[0]+"</span>"}
function salesStaffList(){
 var names={};
 S.salesTargets.forEach(function(x){names[x.name]=1});
 S.reservations.forEach(function(r){if(r.sales)names[r.sales]=1});
 S.custFiles.forEach(function(c){if(c.owner)names[c.owner]=1});
 return Object.keys(names)}
function salesStats(name){
 var list=S.reservations.filter(function(r){return r.sales===name});
 var pending=list.filter(function(r){return r.status==="待到店"});
 var arrived=list.filter(function(r){return r.status==="已到店"||r.status==="已核销"||r.status==="已完成"});
 var noshow=list.filter(function(r){return r.status==="爽约"});
 var sum=function(a,f){return a.reduce(function(s,r){return s+(f(r)||0)},0)};
 var target=(S.salesTargets.filter(function(x){return x.name===name})[0]||{}).target||0;
 var bookAmt=sum(pending.concat(arrived),function(r){return r.estAmount});
 return{name:name,total:list.length,pending:pending.length,arrived:arrived.length,
  noshow:noshow.length,bookAmt:bookAmt,
  arrivedAmt:sum(arrived,function(r){return r.estAmount}),
  deposit:sum(list,function(r){return r.depositStatus==="已收"||r.depositStatus==="抵扣"?r.deposit:0}),
  custs:S.custFiles.filter(function(c){return c.owner===name}).length,
  tasksDone:S.reserveTasks.filter(function(t){return t.owner===name&&t.done}).length,
  tasksAll:S.reserveTasks.filter(function(t){return t.owner===name}).length,
  target:target,rate:target?Math.round(bookAmt/target*100):0,
  commission:Math.round(sum(arrived,function(r){return r.estAmount})*S.reserveCfg.commissionRate)/100}}
