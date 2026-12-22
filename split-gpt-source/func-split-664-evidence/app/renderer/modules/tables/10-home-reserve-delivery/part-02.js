/* split-deep2: modules/tables/10-home-reserve-delivery.js 第742-1541行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function reserveTableMap(){
 var isToday=resDate===localToday();
 var pending={};
 S.reservations.filter(function(r){return r.status==="待到店"&&r.date===resDate})
  .forEach(function(r){if(!pending[r.table])pending[r.table]=r});
 function stOf(t){return (isToday&&t.status==="busy")?"busy"
  :pending[t.name]?"reserved":"free"}
 var cnt={free:0,reserved:0,busy:0};
 S.tables.forEach(function(t){cnt[stOf(t)]++});
 var rtc=reserveTableCfg();
 var _fdToday=S.reservations.filter(function(r){return r.date===localToday()});
 var _fdPend=_fdToday.filter(function(r){return r.status==="待到店"});
 var _fdArr=_fdToday.filter(function(r){return r.status==="已到店"||r.status==="已核销"||r.status==="已完成"});
 var _fdQ=String(window._fdQ||"").trim();
 var h='<div class="card"><h3>前台迎宾 <span class="muted" style="font-size:14px">'+esc(resDate)+(isToday?"（今天）":"")+'</span></h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 10px;font-size:15px">'
  +'<span>今日待到店 <b>'+_fdPend.length+' 单</b></span>'
  +'<span>已到店 <b>'+_fdArr.length+' 单</b></span>'
  +'<span>未核餐 <b style="color:#c62828">'+_fdPend.filter(function(r){return r.checkStatus!=="已确认"}).length+' 单</b></span>'
  +'<input id="fd-q" placeholder="搜姓名 / 电话 / 桌号" value="'+esc(_fdQ)+'" oninput="fdSearch(this.value)" aria-label="搜姓名电话桌号" style="flex:1 1 180px;min-width:0;font-size:16px;padding:9px 12px">'
  +(_fdQ?'<button class="btn" data-act="fd-clear">清空</button>':"")
  +'<button class="btn pri" data-act="fd-new">＋ 新增预定</button>'
  +'<button class="btn" data-act="wait-open">等位取号（'+waitCount()+' 组）</button></div>'
  +'<div class="res-legend">'
  +'<span><i style="background:var(--rtblbg-free,#F5EFE6);box-shadow:inset 0 0 0 1px #cdbb92"></i>空闲 '+cnt.free+' 桌</span>'
  +'<span><i style="background:var(--rtblbg-reserved,#3b82f6)"></i>已预订 '+cnt.reserved+' 桌</span>'
  +'<span><i style="background:var(--rtblbg-busy,#ef4444)"></i>占用中 '+cnt.busy+' 桌</span>'
  +"</div>";
 var areas=S.areas.slice();
 S.tables.forEach(function(t){if(areas.indexOf(t.area)<0)areas.push(t.area)});
 areas.forEach(function(area){
  var list=S.tables.filter(function(t){if(t.area!==area)return false;
   if(!_fdQ)return true;var _r=pending[t.name];
   return t.name.indexOf(_fdQ)>=0||(_r&&((_r.name||"").indexOf(_fdQ)>=0||(_r.phone||"").indexOf(_fdQ)>=0))});
  if(!list.length)return;
  var _rmin={s:128,m:158,l:198,xl:240}[rtc.layout.size]||158;
  var _rgrid=tblArrangeStyle(rtc.layout,_rmin);
  h+='<div class="res-area">'+esc(area)+'</div><div class="res-grid" style="'+_rgrid+'">'
   +list.map(function(t){
     var st=stOf(t),r=pending[t.name];
     var _ownRes=r&&(!salesMgrLockedMe()||r.sales===salesMgrLockedMe());
     var badge=st==="busy"?'<span class="badge b-busy">占用中</span>'
      :st==="reserved"?'<span class="badge b-free">空闲</span> '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>'
       +(r&&_ownRes?'<span class="badge '+(r.guestArrived?"b-ok":r.checkStatus==="已确认"?"b-ok":"b-busy")+'">'
        +(r.guestArrived?"客已到":r.checkStatus==="已确认"?"已核餐":"未核餐")+'</span>':"")
      :'<span class="badge b-free">空闲</span>';
     var _flds=reserveTableFieldsCfg().filter(function(f){return f.on});
     function _fv(k){
      if(st==="busy"){
       if(k==="people")return t.people?t.people+"人":"";
       if(k==="amount")return money(orderTotal(t.order||[]));
       return ""}
      if(st!=="reserved"||!r||!_ownRes)return "";
      var defLb=(RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===k})[0]||[])[1];
      var lb=_flds.filter(function(f){return f.k===k})[0];
      var pre=lb&&lb.label!==defLb?esc(lb.label)+" ":"";
      switch(k){
       case "time":return pre+esc(r.time);
       case "name":return pre+esc(r.name);
       case "people":return pre+r.people+"人";
       case "amount":return r.preAmount?pre+money(r.preAmount):"";
       case "banquet":return pre+esc(r.banquet||"散客");
       case "sales":return pre+"销售 "+esc(r.sales||"小王");
       case "deposit":return r.deposit?pre+"押金 "+money(r.deposit)+" "+esc(r.depositStatus||""):"";
       case "note":return r.note?pre+esc(r.note):"";
       default:return ""}}
     var _lines=_flds.map(function(f){return _fv(f.k)}).filter(Boolean);
     var detail=_lines.join("<br>");
     var _islInfo=st==="busy"?((t.people?t.people+"人 · ":"")+money(orderTotal(t.order||[])))
      :st==="reserved"&&r&&_ownRes?_lines.join(" · ")
      :st==="reserved"?"空闲 · 已预订":"空闲";
      return '<button class="res-table st-'+st+'"'
       +(rtc.layout.cardH?' style="min-height:'+rtc.layout.cardH+'px"':"")
       +' data-act="reserve-pick" data-name="'+esc(t.name)
       +'" data-st="'+st+'" data-id="'+(_ownRes?r.id:"")+'" aria-label="'+esc(t.name)+" "
       +(st==="busy"?"占用中":st==="reserved"?"空闲，已预订，点开看预订信息和预点菜品":"空闲，点开订这桌")+'">'
       +(rtc.showGraphic?tableGraphic(t,st):"")+tableStatusEmoji(st)+"<b>"+esc(t.name)+"</b> "+badge
       +(rtc.showSeats?'<div class="rt-sub">'+t.seats+'人桌</div>':"")
       +(detail?'<div class="rt-detail">'+detail+"</div>":"")
       +reserveIslandHtml(_islInfo,st,detail)
       +(st==="reserved"?'<span class="rt-pre">点开看信息 · 预点菜 ›</span>'
         :st==="free"?'<span class="rt-pre">点这桌订座 ›</span>':"")
       +"</button>"}).join("")
   +"</div>"});
 return h+"</div>"}
var resStatusF="全部",resAllDates=false,lastInvite=null;
function resDateOffset(n){var d=new Date();d.setDate(d.getDate()+n);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function ensureReserveCfg(){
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
 if(!S.reserveCfg)S.reserveCfg={depositPerTable:200,banquetDeposit:500,noShowLimit:2,
  cancelFreeHours:4,creditMin:60,commissionRate:2,autoSms:true,autoTask:true,idlePush:true};
 if(!Array.isArray(S.reservations))S.reservations=[];
 S.reservations.forEach(function(r){
  if(!r.date)r.date=localToday();if(!r.status)r.status="待到店";
  if(r.status==="待到店"&&r.date<localToday()){r.status="已取消";r.cancelReason="未到店当天自动撤销";r.cancelledAt=r.date}
  if(r.preItems&&r.preItems.length&&!r.preAmount)r.preAmount=Math.round(orderTotal(r.preItems)*100)/100;
  r.source=r.source||"电话";r.sales=r.sales||"小王";r.banquet=r.banquet||"散客";
  if(r.deposit==null)r.deposit=0;
  r.depositStatus=r.depositStatus||(r.deposit>0?"已收":"未收");
  r.preOrder=r.preOrder||"";if(r.preAmount==null)r.preAmount=0;
  if(r.estAmount==null)r.estAmount=(r.people||2)*85;
  r.signUnit=r.signUnit||"";r.signStatus=r.signStatus||(r.signUnit?"待结":"");
  r.note=r.note||"";r.phone=r.phone||"";r.gender=r.gender||"";r.unit=r.unit||r.signUnit||"";r.dept=r.dept||"";r.title=r.title||"";r.custLevel=r.custLevel||"";r.menuType=r.menuType||"普通用餐";if(r.tableCount==null)r.tableCount=1;r.checkStatus=r.checkStatus||"未核餐";r.checkTime=r.checkTime||"";r.guestArrived=!!r.guestArrived;r.guestArrivedAt=r.guestArrivedAt||""});
 S.custFiles.forEach(function(c){
  c.company=c.company||"";c.title=c.title||"";c.tags=c.tags||"";
  c.level=c.level||"普通";c.owner=c.owner||"店长";c.source=c.source||"到店";
  if(c.credit==null)c.credit=c.level==="高价值"?95:90;
  if(c.noShow==null)c.noShow=0;if(c.cancelCount==null)c.cancelCount=0;
  if(c.visitCount==null)c.visitCount=c.level==="高价值"?12:3;
  if(c.totalSpent==null)c.totalSpent=c.level==="高价值"?8600:1200;
  c.risk=c.risk||"正常";c.lastFollow=c.lastFollow||"";c.gender=c.gender||"";c.dept=c.dept||""});
 S.reserveTasks.forEach(function(t){
  t.type=t.type||"回访";t.cust=t.cust||"";t.priority=t.priority||"普通";
  t.owner=t.owner||"店长";t.due=t.due||today()});
 if(S.reserveV2Seeded)return;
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
 var extraCust=[
  ["陈经理","13500001111","商务宴请,签单","高价值","","不吃香菜","包间,先上凉菜","小李",-1,"恒达地产","项目经理",95,0,0,18,12680,"正常","电话"],
  ["刘总","13600002222","生日宴,包间常客","高价值","","","大包间,生日布置","小王",-8,"刘记商贸","老板",94,0,1,15,14200,"正常","微信"],
  ["周女士","13700003333","婚宴,订婚宴","重要","","不吃辣","布置鲜花,试菜","小李",-4,"","",90,0,0,3,1800,"正常","销售邀约"],
  ["吴总","13800004444","公司聚餐,签单","高价值","","","包间,整箱酒水","小王",-12,"吴氏餐饮","老板",93,0,0,11,9800,"正常","销售邀约"],
  ["何女士","13900005555","散客,小程序","普通","","","靠窗","小张",-2,"","",89,0,0,5,1500,"正常","小程序"],
  ["郑先生","13100006666","多次爽约","普通","","","散台","小张",-15,"","",42,2,3,1,260,"黑名单","电话"],
  ["孙先生","13200007777","满月酒,家庭宴","重要","","","圆桌,宝宝椅","小张",-9,"","",91,0,0,6,3300,"正常","美团"]];
 extraCust.forEach(function(a){
  if(S.custFiles.some(function(c){return c.name===a[0]}))return;
  S.custFiles.push({id:uid("cf"),name:a[0],phone:a[1],tags:a[2],level:a[3],anniversary:a[4],
   taboo:a[5],pref:a[6],owner:a[7],lastVisit:resDateOffset(a[8]),company:a[9],title:a[10],
   credit:a[11],noShow:a[12],cancelCount:a[13],visitCount:a[14],totalSpent:a[15],risk:a[16],source:a[17],lastFollow:""})});
 var demoRes=[
  ["陈经理","13500001111",0,"11:30",8,"A5","商务宴请","电话","小李",300,"已收","招牌水煮鱼×1、毛血旺×1、凉拌黄瓜×2",196,980,"恒达地产","待到店","先上凉菜"],
  ["刘总","13600002222",0,"18:00",10,"B2包间","生日宴","微信","小王",500,"已收","四人家庭套餐×2、冰粉×10",556,1680,"","待到店","生日布置"],
  ["何女士","13900005555",1,"11:00",3,"C1","散客","小程序","小张",0,"未收","",0,255,"","待到店","靠窗"],
  ["周女士","13700003333",1,"18:30",12,"B3包间","订婚宴","销售邀约","小李",1000,"已收","招牌水煮鱼×2、辣子鸡×2、鲜榨橙汁×3",370,2680,"","待到店","试菜+布置鲜花"],
  ["孙先生","13200007777",2,"12:00",6,"A6","满月酒","美团","小张",200,"已收","手工水饺×3、番茄蛋汤×1",92,760,"","待到店","宝宝椅"],
  ["吴总","13800004444",5,"18:30",10,"B4包间","公司聚餐","销售邀约","小王",800,"已收","四人家庭套餐×2、毛血旺×1",544,2280,"吴氏餐饮","待到店","整箱酒水"],
  ["王总","13800002222",-1,"18:30",6,"B1包间","商务宴请","销售邀约","小王",500,"抵扣","招牌水煮鱼×1、夫妻肺片×1",126,1280,"川香集团","已到店",""],
  ["李女士","139****6666",-3,"19:00",4,"A2","生日宴","微信","小李",0,"未收","冰粉×4",40,520,"","已到店",""],
  ["郑先生","13100006666",-2,"18:00",4,"A4","散客","电话","小张",0,"未收","",0,340,"","爽约","未接电话"],
  ["郑先生","13100006666",-6,"12:00",6,"A7","散客","电话","小张",0,"未收","",0,510,"","已取消","临时取消"]];
 demoRes.forEach(function(a){
  var date=resDateOffset(a[2]);
  if(S.reservations.some(function(r){return r.date===date&&r.time===a[3]&&r.table===a[5]}))return;
  S.reservations.push({id:uid("r"),name:a[0],phone:a[1],date:date,time:a[3],people:a[4],
   table:a[5],banquet:a[6],source:a[7],sales:a[8],deposit:a[9],depositStatus:a[10],
   preOrder:a[11],preAmount:a[12],estAmount:a[13],signUnit:a[14],
   signStatus:a[14]?(a[15]==="已到店"?"待结":"待结"):"",status:a[15],note:a[16]})});
 if(!S.reserveTasks.length)S.reserveTasks=[
  {id:uid("rt"),title:"回访王总确认包间菜单",type:"确认菜单",cust:"王总",due:today(),owner:"小王",priority:"高",done:false},
  {id:uid("rt"),title:"李女士生日布置提醒",type:"生日布置",cust:"李女士",due:today(),owner:"小李",priority:"普通",done:false}];
 var extraTasks=[
  ["确认周女士订婚宴试菜菜单和鲜花布置","确认菜单","周女士",1,"小李","高"],
  ["晚市闲钟包间邀约高价值老客","闲钟邀约","刘总",0,"小王","高"],
  ["郑先生爽约后回访，下次订座先收押金","风控回访","郑先生",0,"小张","高"],
  ["吴总公司聚餐确认酒水和签单额度","确认菜单","吴总",4,"小王","普通"],
  ["陈经理签单对账提醒","签单对账","陈经理",2,"小李","普通"]];
 extraTasks.forEach(function(a){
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
function idleSlots(date){
 var slots=[["午市","11:30",11,14],["晚市","18:30",17,21],["夜宵","21:30",21,24]];
 return slots.map(function(sl){
  var booked={};
  S.reservations.filter(function(r){
   if(r.status!=="待到店"||r.date!==date)return false;
   var hh=parseInt(String(r.time).slice(0,2),10);
   return hh>=sl[2]&&hh<sl[3]}).forEach(function(r){booked[r.table]=r});
  var rooms=S.tables.filter(function(t){return t.type==="包间"||t.type==="雅间"});
  var idleRooms=rooms.filter(function(t){return !booked[t.name]});
  var idleAll=S.tables.filter(function(t){return !booked[t.name]});
  return{name:sl[0],time:sl[1],booked:Object.keys(booked).length,
   idleRooms:idleRooms,idleAll:idleAll,roomsTotal:rooms.length}})}
function inviteTextOf(iv){
 var head={"生日宴":"生日宴邀请函","婚宴":"婚宴邀请函","订婚宴":"订婚宴邀请函",
  "商务宴请":"商务宴请邀请函","满月酒":"满月酒邀请函","寿宴":"寿宴邀请函",
  "公司聚餐":"聚餐邀请函"}[iv.event]||"宴请邀请函";
 return{title:head,body:"尊敬的"+iv.cust+"：\n诚邀您莅临"+(S.store.name||"本店")+iv.event+"。\n"
  +"时间："+iv.date+" "+iv.time+"\n地点："+(S.store.name||"本店")+" "+iv.table
  +(S.store.address?"\n地址："+S.store.address:"")
  +"\n恭候光临，提前祝您用餐愉快！\n订座联系："+(iv.by||"店长")
  +(S.store.phone?" "+S.store.phone:"")}}
/* ---------- 预订报表系统：范围/筛选/汇总/对比/分组/明细/导出/打印 ---------- */
var resRep={range:"month",from:"",to:"",status:"全部",banquet:"全部",source:"全部",sales:"全部"};
function fmtD(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function addDaysStr(ds,n){var p=String(ds).split("-");
 return fmtD(new Date(parseInt(p[0],10),parseInt(p[1],10)-1,parseInt(p[2],10)+n))}
function resRepBounds(){
 var t=localToday(),y=t.slice(0,4),m=parseInt(t.slice(5,7),10);
 function monthBounds(yy,mm){var last=new Date(yy,mm,0).getDate();
  return{from:yy+"-"+String(mm).padStart(2,"0")+"-01",
   to:yy+"-"+String(mm).padStart(2,"0")+"-"+String(last).padStart(2,"0")}}
 var b;
 if(resRep.range==="today")b={from:t,to:t,label:"今日"};
 else if(resRep.range==="next7")b={from:t,to:addDaysStr(t,6),label:"未来7天"};
 else if(resRep.range==="next30")b={from:t,to:addDaysStr(t,29),label:"未来30天"};
 else if(resRep.range==="lastmonth"){b=monthBounds(m===1?parseInt(y,10)-1:parseInt(y,10),m===1?12:m-1);b.label="上月"}
 else if(resRep.range==="year")b={from:y+"-01-01",to:y+"-12-31",label:"今年"};
 else if(resRep.range==="all")b={from:"0000-01-01",to:"9999-12-31",label:"全部"};
 else if(resRep.range==="custom"&&resRep.from&&resRep.to)
  b={from:resRep.from<=resRep.to?resRep.from:resRep.to,
     to:resRep.from<=resRep.to?resRep.to:resRep.from,label:"自定义"};
 else{b=monthBounds(parseInt(y,10),m);b.label="本月"}
 return b}
function resRepFilter(list){
 return list.filter(function(r){
  return (resRep.status==="全部"||r.status===resRep.status)
   &&(resRep.banquet==="全部"||(r.banquet||"散客")===resRep.banquet)
   &&(resRep.source==="全部"||(r.source||"电话")===resRep.source)
   &&(resRep.sales==="全部"||(r.sales||"小王")===resRep.sales)})}
function resRepList(from,to){
 return resRepFilter(S.reservations.filter(function(r){return r.date>=from&&r.date<=to}))
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})}
function resRepGroup(list,keyFn){
 var map={};
 list.forEach(function(r){var k=keyFn(r)||"—";
  if(!map[k])map[k]={name:k,n:0,people:0,est:0,arrived:0,pending:0,cancel:0,noshow:0,
   deposit:0,preN:0,preAmt:0,signDue:0};
  var g=map[k];g.n++;g.people+=r.people||0;
  if(r.status==="待到店"){g.pending++;g.est+=r.estAmount||0}
  else if(r.status==="已到店"){g.arrived++;g.est+=r.estAmount||0}
  else if(r.status==="已取消")g.cancel++;
  else if(r.status==="爽约")g.noshow++;
  if(r.depositStatus==="已收")g.deposit+=r.deposit||0;
  if(r.preOrder){g.preN++;g.preAmt+=r.preAmount||0}
  if(r.signUnit&&r.signStatus==="待结")g.signDue+=r.estAmount||0});
 return Object.keys(map).map(function(k){return map[k]})
  .sort(function(a,b){return b.est-a.est||b.n-a.n})}
function resRepStats(list){
 var st={n:list.length,people:0,pending:0,arrived:0,cancel:0,noshow:0,
  est:0,estPending:0,estArrived:0,depositHeld:0,depositDue:0,depositDueN:0,
  depositOffset:0,signDue:0,signDueN:0,preN:0,preAmt:0,roomN:0,roomPeople:0};
 var roomNames={};S.tables.forEach(function(t){
  if(t.type==="包间"||t.type==="雅间"||String(t.name).indexOf("包间")>=0)roomNames[t.name]=1});
 list.forEach(function(r){
  st.people+=r.people||0;
  if(r.status==="待到店"){st.pending++;st.estPending+=r.estAmount||0;st.est+=r.estAmount||0}
  else if(r.status==="已到店"){st.arrived++;st.estArrived+=r.estAmount||0;st.est+=r.estAmount||0}
  else if(r.status==="已取消")st.cancel++;
  else if(r.status==="爽约")st.noshow++;
  if(r.depositStatus==="已收")st.depositHeld+=r.deposit||0;
  if(r.depositStatus==="抵扣")st.depositOffset+=r.deposit||0;
  if(r.status==="待到店"&&r.deposit>0&&r.depositStatus!=="已收"){
   st.depositDue+=r.deposit;st.depositDueN++}
  if(r.signUnit&&r.signStatus==="待结"){st.signDue+=r.estAmount||0;st.signDueN++}
  if(r.preOrder){st.preN++;st.preAmt+=r.preAmount||0}
  if(roomNames[r.table]){st.roomN++;st.roomPeople+=r.people||0}});
 st.valid=st.pending+st.arrived;
 st.settled=st.arrived+st.cancel+st.noshow;
 st.arriveRate=st.settled?Math.round(st.arrived/st.settled*100):0;
 st.noshowRate=st.settled?Math.round(st.noshow/st.settled*100):0;
 st.cancelRate=st.settled?Math.round(st.cancel/st.settled*100):0;
 st.preRate=st.valid?Math.round(st.preN/st.valid*100):0;
 st.avgPeople=st.n?Math.round(st.people/st.n*10)/10:0;
 st.avgEst=st.valid?Math.round(st.est/st.valid):0;
 return st}
function resRepData(){
 ensureReserveCfg();
 var b=resRepBounds(),list=resRepList(b.from,b.to),st=resRepStats(list);
 var prev=null,prevBounds=null;
 if(resRep.range!=="all"){
  var days=Math.round((new Date(b.to)-new Date(b.from))/86400000)+1;
  prevBounds={from:addDaysStr(b.from,-days),to:addDaysStr(b.from,-1)};
  prev=resRepStats(resRepList(prevBounds.from,prevBounds.to))}
 var areaOf={};S.tables.forEach(function(t){areaOf[t.name]=t.area||"—"});
 function slotOf(r){var m=marketForTable(marketTableObj(r.table),String(r.time||""));
  return m?(m.name+" "+m.start+"-"+m.end):"其他时段"}
 var dishMap={};
 list.forEach(function(r){
  var items=Array.isArray(r.preItems)?r.preItems:parsePreOrderText(r.preOrder);
  items.forEach(function(i){if(i.status==="returned")return;
   var nm=i.name.replace(/（[\d.]+斤）$/,"");
   if(!dishMap[nm])dishMap[nm]={name:nm,qty:0,amt:0,orders:{}};
   dishMap[nm].qty+=i.qty;
   if(!isGiftItem(i))dishMap[nm].amt+=i.price*i.qty;
   dishMap[nm].orders[r.id]=1})});
 var dishes=Object.keys(dishMap).map(function(k){var d=dishMap[k];
   d.orderN=Object.keys(d.orders).length;return d})
  .sort(function(a,b2){return b2.qty-a.qty||b2.amt-a.amt});
 var calls=(S.callLogs||[]).filter(function(x){
   var d=String(x.time||"").slice(0,10);return d>=b.from&&d<=b.to});
 var callMap={};calls.forEach(function(x){callMap[x.result]=(callMap[x.result]||0)+1});
 var tasks=(S.reserveTasks||[]).filter(function(x){return x.due>=b.from&&x.due<=b.to});
 var todayS=localToday();
 return{bounds:b,list:list,st:st,prev:prev,prevBounds:prevBounds,
  daily:resRepGroup(list,function(r){return r.date})
   .sort(function(a,b2){return a.name<b2.name?-1:1}),
  slots:resRepGroup(list,slotOf),
  banquets:resRepGroup(list,function(r){return r.banquet||"散客"}),
  sources:resRepGroup(list,function(r){return r.source||"电话"}),
  sales:resRepGroup(list,function(r){return r.sales||"小王"}),
  tables:resRepGroup(list,function(r){return r.table}),
  areas:resRepGroup(list,function(r){return areaOf[r.table]||"—"}),
  guests:resRepGroup(list,function(r){return r.name}),
  dishes:dishes,calls:calls,callMap:callMap,
  callBooked:callMap["已订座"]||0,
  tasks:tasks,taskDone:tasks.filter(function(x){return x.done}).length,
  taskOverdue:(S.reserveTasks||[]).filter(function(x){return !x.done&&x.due<todayS}).length,
  custTotal:S.custFiles.length,
  custBlack:S.custFiles.filter(function(c){return custRiskLabel(c)[0]==="黑名单"}).length,
  custWatch:S.custFiles.filter(function(c){return custRiskLabel(c)[0]==="关注"}).length,
  custHigh:S.custFiles.filter(function(c){return c.level==="高价值"}).length,
  custBirthday:S.custFiles.filter(function(c){
   return c.anniversary&&c.anniversary.slice(0,2)===todayS.slice(5,7)}).length}}
function resRepPct(cur,prev){
 if(prev==null)return"";
 if(!prev)return cur?"（上一期 0）":"";
 var p=Math.round((cur-prev)/prev*100);
 return"（较上一期 "+(p>0?"+":"")+p+"%）"}
function resRepGroupTable(title,rows,extraHead,extraFn){
 if(!rows.length)return'<div class="card"><h3>'+title+'</h3><p class="muted">暂无数据</p></div>';
 return'<div class="card"><h3>'+title+"</h3><table><tr><th>项目</th><th>单数</th><th>人数</th>"
  +"<th>预估消费</th><th>到店</th><th>待到店</th><th>取消/爽约</th>"
  +(extraHead?"<th>"+extraHead+"</th>":"")+"</tr>"
  +rows.slice(0,15).map(function(g){
    return"<tr><td><b>"+esc(g.name)+"</b></td><td>"+g.n+"</td><td>"+g.people+"</td><td>"
     +money(g.est)+"</td><td>"+g.arrived+"</td><td>"+g.pending+"</td><td>"
     +g.cancel+" / "+g.noshow+"</td>"
     +(extraFn?"<td>"+extraFn(g)+"</td>":"")+"</tr>"}).join("")
  +"</table>"+(rows.length>15?'<p class="muted">只显示前 15 项，共 '+rows.length+" 项，导出报表看全部</p>":"")
  +"</div>"}
function reserveReportHtml(){
 return '<div class="res-sec" id="resReport">'
  +'<div class="row" style="gap:8px;margin-bottom:12px">'
  +'<button class="btn" data-act="res-rep-export">导出预订报表 Excel</button>'
  +'<button class="btn" data-act="res-rep-detail-export">导出预订明细 Excel</button></div>'
  +repSectionHtml("reserve","预订报表",
   ["订金管理","客户经理统计","预订报表","预订类型报表",
    "客户统计类型","预点菜配菜表",
    "到店率","等位报表"])
  +resDeepParts().channel+"</div>"}
function resRepCsvCell(v){var t=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}
function resRepDetailCsv(list){
 return"日期,时间,客人,电话,人数,桌台,宴会,来源,销售,押金,押金状态,预点菜,预点金额,预估消费,签单单位,签单状态,状态,备注\n"
  +list.map(function(r){
    return[r.date,r.time,r.name,r.phone,r.people,r.table,r.banquet,r.source,r.sales,
     r.deposit,r.depositStatus,r.preOrder,r.preAmount,r.estAmount,r.signUnit,
     r.signStatus,r.status,r.note].map(resRepCsvCell).join(",")}).join("\n")}
function resRepSummaryCsv(d){
 var st=d.st,b=d.bounds;
 function groupCsv(title,rows){
  return"\n\n"+title+",单数,人数,预估消费,到店,待到店,取消,爽约,押金已收,预点菜单数,预点金额,签单待结\n"
   +rows.map(function(g){return[g.name,g.n,g.people,g.est,g.arrived,g.pending,
     g.cancel,g.noshow,g.deposit,g.preN,g.preAmt,g.signDue].map(resRepCsvCell).join(",")}).join("\n")}
 return"预订报表,"+b.label+","+(resRep.range==="all"?"全部日期":b.from+" 至 "+b.to)+"\n"
  +"项目,数值\n"
  +[["预订单数",st.n],["预订人数",st.people],["待到店",st.pending],["已到店",st.arrived],
    ["取消",st.cancel],["爽约",st.noshow],["到店率",st.arriveRate+"%"],
    ["爽约率",st.noshowRate+"%"],["预估消费",st.est],["待到店预估",st.estPending],
    ["已到店预估",st.estArrived],["预点菜单数",st.preN],["预点菜金额",st.preAmt],
    ["预点菜覆盖率",st.preRate+"%"],["押金已收",st.depositHeld],
    ["押金待收",st.depositDue],["押金已抵扣",st.depositOffset],
    ["签单待结",st.signDue],["包间单数",st.roomN],["平均每单预估",st.avgEst],
    ["来电数",d.calls.length],["来电已订座",d.callBooked]]
   .map(function(x){return x.map(resRepCsvCell).join(",")}).join("\n")
  +groupCsv("每日预订",d.daily)+groupCsv("时段分布",d.slots)
  +groupCsv("宴会类型",d.banquets)+groupCsv("来源渠道",d.sources)
  +groupCsv("订台销售",d.sales)+groupCsv("桌台排行",d.tables)
  +groupCsv("区域分布",d.areas)+groupCsv("客人排行",d.guests)
  +"\n\n预点菜菜品,份数,预订单数,金额\n"
  +d.dishes.map(function(x){return[x.name,x.qty,x.orderN,x.amt].map(resRepCsvCell).join(",")}).join("\n")
  +"\n\n预订明细\n"+resRepDetailCsv(d.list)}
function resRepPrintText(d){
 var st=d.st,b=d.bounds;
 function top(title,rows){return title+"\n"+(rows.slice(0,8).map(function(g){
   return g.name+" "+g.n+"单 "+g.people+"人 预估"+money(g.est)}).join("\n")||"暂无")}
 return"预订报表 "+b.label+"\n"
  +(resRep.range==="all"?"全部日期":b.from+" 至 "+b.to)+"\n------------------------------\n"
  +"预订 "+st.n+"单 "+st.people+"人 预估"+money(st.est)+"\n"
  +"待到店 "+st.pending+"单 已到店 "+st.arrived+"单 到店率"+st.arriveRate+"%\n"
  +"取消 "+st.cancel+"单 爽约 "+st.noshow+"单 爽约率"+st.noshowRate+"%\n"
  +"预点菜 "+st.preN+"单 "+money(st.preAmt)+" 覆盖率"+st.preRate+"%\n"
  +"押金已收"+money(st.depositHeld)+" 待收"+money(st.depositDue)
  +" 已抵扣"+money(st.depositOffset)+"\n"
  +"签单待结"+money(st.signDue)+" 包间"+st.roomN+"单\n"
  +"来电 "+d.calls.length+"通 已订座"+d.callBooked+"通\n"
  +"------------------------------\n"
  +top("宴会类型",d.banquets)+"\n"+top("来源渠道",d.sources)+"\n"
  +top("订台销售",d.sales)+"\n"+top("桌台排行",d.tables)+"\n"
  +"预点菜菜品\n"+(d.dishes.slice(0,8).map(function(x){
    return x.name+" x"+x.qty+" "+money(x.amt)}).join("\n")||"暂无")
  +"\n打印时间 "+today()+" "+nowT()}
/* ---------- 外卖：美团/饿了么绑定、接单、制作取餐、骑手、退款、菜品上下架、报表 ----------
   平台授权在美团/饿了么商家后台完成；未授权时平台订单不会自动同步，这里如实标注，
   可手工录单走完整流程。绑定信息只保存在本机。 */
var dlTab="待接单",dlCat="",dlRepRange="today",dlCart=[];
var DL_PLATFORMS=[["meituan","美团外卖"],["eleme","饿了么"],["jd","京东外卖"]];
var DL_STATUS=["待接单","制作中","待取餐","配送中","已送达","已拒单","已退款"];
function ensureDelivery(){
 if(!S.delivery||typeof S.delivery!=="object")S.delivery={};
 if(!S.delivery.platforms)S.delivery.platforms={};
 DL_PLATFORMS.forEach(function(p){
  if(!S.delivery.platforms[p[0]])
   S.delivery.platforms[p[0]]={bound:false,shopId:"",shopName:"",
    open:true,autoAccept:false}});
 if(!S.delivery.self)S.delivery.self={on:false};
 if(!Array.isArray(S.delivery.orders))S.delivery.orders=[];
 if(!S.delivery.seq)S.delivery.seq=1;
 return S.delivery}
function dlPlatformName(k){
 var p=DL_PLATFORMS.filter(function(x){return x[0]===k})[0];
 return p?p[1]:k}
function dlOrderTotal(o){
 var goods=o.goodsAmt!=null?o.goodsAmt
  :(o.items||[]).reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0);
 return r2(goods+(o.packFee||0)+(o.deliveryFee||0))}
function dlRangeFrom(){
 if(dlRepRange==="today")return localToday();
 if(dlRepRange==="7")return daysAgo(6);
 if(dlRepRange==="30")return daysAgo(29);
 return "0000-01-01"}
function dlReportData(){
 ensureDelivery();
 var from=dlRangeFrom();
 var orders=S.delivery.orders.filter(function(o){return o.date>=from});
 var done=orders.filter(function(o){
  return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0});
 var amt=done.reduce(function(s,o){return s+dlOrderTotal(o)},0);
 var refund=orders.reduce(function(s,o){return s+(o.refundAmt||0)},0);
 var dishMap={};
 done.forEach(function(o){(o.items||[]).forEach(function(i){
  if(!dishMap[i.name])dishMap[i.name]={name:i.name,qty:0,amt:0};
  dishMap[i.name].qty+=i.qty;dishMap[i.name].amt+=i.price*i.qty})});
 return{from:from,orders:orders,done:done,amt:amt,refund:refund,
  rejected:orders.filter(function(o){return o.status==="已拒单"}).length,
  refunded:orders.filter(function(o){return (o.refundAmt||0)>0}).length,
  avg:done.length?amt/done.length:0,
  byPlatform:DL_PLATFORMS.map(function(p){
   var po=done.filter(function(o){return o.platform===p[0]});
   return{name:p[1],n:po.length,
    amt:po.reduce(function(s,o){return s+dlOrderTotal(o)},0),
    refund:orders.filter(function(o){return o.platform===p[0]})
     .reduce(function(s,o){return s+(o.refundAmt||0)},0),
    rejected:orders.filter(function(o){
     return o.platform===p[0]&&o.status==="已拒单"}).length}}),
  top:Object.keys(dishMap).map(function(k){return dishMap[k]})
   .sort(function(a,b){return b.qty-a.qty}).slice(0,10)}}
function dlOrderCard(o){
 var acts="";
 if(o.status==="待接单")
  acts='<button class="btn pri big" data-act="dl-accept" data-id="'+o.id+'">接单</button>'
   +'<button class="btn red" data-act="dl-reject" data-id="'+o.id+'">拒单</button>';
 else if(o.status==="制作中")
  acts='<button class="btn pri big" data-act="dl-ready" data-id="'+o.id+'">制作完成 · 待取餐</button>';
 else if(o.status==="待取餐")
  acts='<button class="btn pri big" data-act="dl-pickup" data-id="'+o.id+'">骑手已取餐</button>';
 else if(o.status==="配送中")
  acts='<button class="btn pri big" data-act="dl-delivered" data-id="'+o.id+'">已送达</button>';
 if(["已拒单","已退款"].indexOf(o.status)<0)
  acts+='<button class="btn" data-act="dl-refund" data-id="'+o.id+'">退款</button>';
 acts+='<button class="btn" data-act="dl-print" data-id="'+o.id+'">打印外卖单</button>';
 return '<div class="card" style="margin-bottom:14px">'
  +'<div class="row"><b style="font-size:18px">'+esc(dlPlatformName(o.platform))
  +" · "+esc(o.no)+'</b><span class="badge '
  +(o.status==="待接单"?"b-busy":o.status==="已送达"?"b-free"
   :o.status==="已拒单"||o.status==="已退款"?"b-off":"b-res")+'">'
  +o.status+'</span><span class="muted">'+esc(o.date)+" "+esc(o.time)
  +" · "+esc(o.source||"手工录单")+'</span><span class="grow"></span>'
  +'<b class="money" style="font-size:20px">'+money(dlOrderTotal(o))+"</b></div>"
  +'<p style="margin:10px 0 4px"><b>'+esc(o.customer||"客人")+"</b> "
  +esc(maskPhone(o.phone||""))+"<br>"+esc(o.address||"")+"</p>"
  +'<p class="muted" style="margin:4px 0">'
  +(o.items||[]).map(function(i){
    return esc(i.name)+" ×"+i.qty+" "+money(i.price*i.qty)}).join(" · ")
  +" · 配送费 "+money(o.deliveryFee||0)
  +(o.note?" · 备注 "+esc(o.note):"")+"</p>"
  +(o.rider?'<p style="margin:4px 0">骑手 '+esc(o.rider)+" "+esc(o.riderPhone||"")+"</p>":"")
  +(o.rejectReason?'<p class="muted" style="margin:4px 0">拒单原因 '+esc(o.rejectReason)+"</p>":"")
  +((o.refundAmt||0)>0?'<p style="margin:4px 0;color:#c93b32">已退款 '
    +money(o.refundAmt)+(o.refundReason?" · "+esc(o.refundReason):"")+"</p>":"")
  +'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">'+acts+"</div></div>"}
function selfDeliveryHtml(){ensureDelivery();
 var sd=S.delivery.self||{};
 function sel(id,label,opts,val){
  return '<label class="f"><span>'+label+'</span><select id="'+id+'">'
   +opts.map(function(o){return '<option'+(val===o?" selected":"")+">"+o+"</option>"}).join("")
   +"</select></label>"}
 function num(id,label,val){
  return '<label class="f"><span>'+label+'</span><input id="'+id
   +'" type="number" value="'+(val==null?"":val)+'"></label>'}
 function txt(id,label,val,ph){
  return '<label class="f"><span>'+label+'</span><input id="'+id+'" value="'
   +esc(val||"")+'" placeholder="'+(ph||"")+'"></label>'}
 function sw(id,label,on){
  return '<label class="switch"><input type="checkbox" id="'+id+'"'
   +(on?" checked":"")+"> "+label+"</label>"}
 var week=sd.weekDays||["一","二","三","四","五","六","日"];
 return '<div class="card" id="dlSelf"><div class="row dl-plat-head"><h3 style="margin:0;font-size:19px">自营外卖</h3>'
  +'<span class="badge '+(sd.on?"b-free":"b-gray")+'">'+(sd.on?"营业中":"已打烊")+"</span>"
  +'<button class="btn dl-open-btn" data-act="dl-self-open">'+(sd.on?"打烊":"开始营业")+'</button></div>'
  +'<p class="muted">接单渠道/聚合配送未绑定</p>'
  +'<div class="mp-form" style="margin-top:12px">'
  +sel("sd-channel","接单渠道",["微信小程序","抖音","支付宝","公众号"],sd.channel||"微信小程序")
  +sel("sd-provider","配送服务商",["顺丰同城","闪送","达达","美团配送","蜂鸟","UU跑腿"],sd.provider||"顺丰同城")
  +sel("sd-mode","配送方式",["自配送","聚合配送"],sd.mode||"自配送")
  +sel("sd-range-type","配送范围",["半径","区域"],sd.rangeType||"半径")
  +num("sd-range","配送半径（公里）",sd.rangeKm||5)
  +txt("sd-area","配送区域",sd.area,"如 铁东区/铁西区")
  +sel("sd-fee-type","配送费方式",["固定","阶梯"],sd.feeType||"固定")
  +num("sd-fee","配送费（元）",sd.fee||5)
  +txt("sd-fee-tier","阶梯配送费",sd.feeTier,"如 3公里5元/5公里8元")
  +num("sd-min","起送价（元）",sd.minAmt||20)
  +num("sd-free","满额免配送费（元，0不免）",sd.freeAmt||0)
  +num("sd-pack","餐盒费（元/单）",sd.packFee||0)
  +txt("sd-hours","接单时段",sd.hours||"09:00-22:00")
  +num("sd-eta","预计送达（分钟）",sd.etaMin||40)
  +txt("sd-notice","门店公告",sd.notice,"如 今日满30免配送费")
  +txt("sd-seq-prefix","流水号/取单号前缀",sd.seqPrefix||"WM")
  +num("sd-reject-min","超时自动拒单（分钟，0关）",sd.rejectMin||0)
  +num("sd-ahead-min","提前出单提醒（分钟）",sd.aheadMin||0)
  +sel("sd-print","打印设置",["接单自动打印","手动打印","不打印"],sd.printMode||"接单自动打印")
  +"</div>"
  +'<div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><b>接单星期</b>'
  +["一","二","三","四","五","六","日"].map(function(d){
     return '<label class="switch"><input type="checkbox" class="sd-week" value="'+d+'"'
      +(week.indexOf(d)>=0?" checked":"")+"> 周"+d+"</label>"}).join("")+"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +sw("sd-on","营业开关（开启自营外卖）",sd.on)
  +sw("sd-pickup","到店自取",sd.pickup!==false)
  +sw("sd-preorder","预订单",sd.preorder)
  +sw("sd-auto","自动接单",sd.autoAccept)
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="self-delivery-save">保存配送设置</button></div></div>'}
function __fsc4883(L){
ensureDelivery();
L.D=(S.delivery);
L.counts=({});
DL_STATUS.forEach(function(s){
  L.counts[s]=L.D.orders.filter(function(o){return o.status===s}).length});
L.todayOrders=(L.D.orders.filter(function(o){return o.date===localToday()}));
L.todayAmt=(L.todayOrders.filter(function(o){
   return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0})
  .reduce(function(s,o){return s+dlOrderTotal(o)},0));
L.anyBound=(DL_PLATFORMS.some(function(p){return L.D.platforms[p[0]].bound}));
L._dlPlat=(window._dlPlat||"all");
L.h=('<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">外卖</div><div class="hero-stats">'
  +'<div><div class="v gold">'+L.counts["待接单"]+'</div><div class="l">待接单</div></div>'
  +'<div><div class="v">'+L.counts["制作中"]+'</div><div class="l">制作中</div></div>'
  +'<div><div class="v">'+L.counts["待取餐"]+'</div><div class="l">待取餐</div></div>'
  +'<div><div class="v">'+L.counts["配送中"]+'</div><div class="l">配送中</div></div>'
  +'<div><div class="v">'+money(L.todayAmt)+'</div><div class="l">今日外卖额</div></div>'
  +'<div><div class="v" style="font-size:17px">'
  +DL_PLATFORMS.map(function(p){var c=L.D.platforms[p[0]];
    return p[1].replace("外卖","")+(c.bound?"已绑定":"未绑定")}).join(" · ")
  +" · 自营"+((L.D.self||{}).on?"营业中":"已打烊")
  +'</div><div class="l">平台接单状态</div></div>'
  +"</div></div>");
L.h+='<div class="card"><h3 style="margin:0 0 12px;font-size:19px">平台选择</h3><label class="f" style="max-width:320px"><span>平台</span>'
  +'<select id="dl-plat-sel" aria-label="平台选择">'
  +[["all","全部"],["meituan","美团"],["eleme","饿了么"],["jd","京东"],["self","自营"]]
   .map(function(p){return '<option value="'+p[0]+'"'
     +(L._dlPlat===p[0]?" selected":"")+">"+p[1]+"</option>"}).join("")
  +"</select></label></div>";
L.h+='<div class="cols dl-plat-cards">'
  +DL_PLATFORMS.filter(function(p){return L._dlPlat==="all"||L._dlPlat===p[0]}).map(function(p){
   var c=L.D.platforms[p[0]];
   return '<div class="card dl-plat-card" id="dlPlat-'+p[0]+'"><div class="row dl-plat-head">'
    +'<h3 style="margin:0;font-size:19px">'+p[1]+"</h3>"
    +'<span class="badge '+(c.bound?"b-free":"b-off")+'">'
    +(c.bound?"已绑定（本机记录）":"未绑定")+'</span>'
    +'<span class="badge '+(c.open?"b-free":"b-off")+'">'
    +(c.open?"营业中":"已打烊")+'</span>'
    +'<button class="btn dl-open-btn" data-act="dl-platform-open" data-id="'+p[0]+'">'
    +(c.open?"打烊":"开始营业")+"</button></div>"
    +'<div class="mp-form" style="margin-top:12px">'
    +'<label class="f"><span>门店ID</span><input id="dl-shopid-'+p[0]
    +'" aria-label="'+p[1]+'门店ID" value="'+esc(c.shopId)
    +'" placeholder="平台商家后台的门店ID"></label>'
    +'<label class="f"><span>门店名称</span><input id="dl-shopname-'+p[0]
    +'" aria-label="'+p[1]+'门店名称" value="'+esc(c.shopName)
    +'" placeholder="平台上的店名"></label></div>'
    +'<label class="row" style="gap:8px;margin:8px 0">'
    +'<input type="checkbox" id="dl-auto-'+p[0]+'"'+(c.autoAccept?" checked":"")
    +'> 自动接单（授权同步后生效）</label>'
    +'<div class="row" style="gap:8px">'
    +'<button class="btn pri" data-act="dl-bind-save" data-id="'+p[0]+'">保存绑定</button>'
    +(c.bound?'<button class="btn" data-act="dl-unbind" data-id="'+p[0]+'">解绑</button>':"")
    +"</div>"
    +'<p class="muted">平台授权未接通 · 订单不自动同步</p>'+"</div>"}).join("")
  +((L._dlPlat==="all"||L._dlPlat==="self")
   ?'<div class="card dl-plat-card" id="dlPlat-self"><div class="row dl-plat-head">'
    +'<h3 style="margin:0;font-size:19px">自营外卖</h3>'
    +'<span class="badge '+((L.D.self||{}).on?"b-free":"b-off")+'">'
    +((L.D.self||{}).on?"营业中":"已打烊")+'</span>'
    +'<button class="btn dl-open-btn" data-act="dl-self-open">'
    +((L.D.self||{}).on?"打烊":"开始营业")+"</button></div>"
    +'<p class="muted">接单渠道/聚合配送未绑定</p></div>'
   :"")
  +"</div>";
L.h+='<div class="card" id="dlOrders"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖订单</h3><span class="grow"></span>'
  +'<button class="btn pri big" data-act="dl-order-open">＋ 手工录单</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap">'
  +DL_STATUS.concat(["全部"]).map(function(s){
    var n=s==="全部"?L.D.orders.length:L.counts[s];
    return '<button class="chip'+(dlTab===s?" on":"")
     +'" data-act="dl-tab" data-id="'+s+'">'+s+"（"+n+"）</button>"}).join("")
  +"</div>"
  +(function(){
    var list=L.D.orders.filter(function(o){
     return (dlTab==="全部"||o.status===dlTab)
      &&(L._dlPlat==="all"||o.platform===L._dlPlat)});
    return list.length?list.map(dlOrderCard).join("")
     :'<p class="muted">暂无'+dlTab+'订单</p>'})()
  +"</div>";
L.cats=((S.cats||[]).slice());
L.dishes=(S.dishes.filter(function(d){
  return dlCat&&d.cat===dlCat}));
}
function __fsc4884(L){
L.h+=(function(){var dp=(S.delivery&&S.delivery.printer)||{};
   return '<div class="card" id="dlPrinter"><h3 style="margin:0 0 12px;font-size:19px">外卖打印机</h3>'
    +'<div class="row" style="gap:10px;align-items:flex-end;flex-wrap:wrap">'
    +'<label class="f"><span>外卖单打印机</span><select id="dl-printer" aria-label="外卖单打印机">'
    +'<option value="">跟随默认打印机</option>'
    +(S.printers||[]).map(function(p){return '<option value="'+p.id+'"'
      +(dp.printerId===p.id?" selected":"")+'>'+esc(p.name)+'</option>'}).join("")
    +'</select></label>'
    +'<label class="f"><span>打印份数</span><input id="dl-printer-copies" type="number" min="1" max="5" value="'+(dp.copies||1)+'" style="width:80px"></label>'
    +'<label class="switch"><input type="checkbox" id="dl-printer-auto"'+(dp.auto!==false?" checked":"")+'> 接单自动打印</label>'
    +pickSelect("dl-auto-range","自动接单时段",[["","全天"],["06:00-22:00","06:00-22:00"],["09:00-22:00","09:00-22:00"],["10:00-21:00","10:00-21:00"],["10:30-14:00","午市 10:30-14:00"],["17:00-21:00","晚市 17:00-21:00"],["17:00-02:00","夜市 17:00-02:00"]],dp.autoRange||"")
    +'<label class="f"><span>自动接单单量上限</span><input id="dl-auto-max" type="number" min="0" value="'+(dp.autoMax||0)+'" style="width:80px"></label>'
    +'<label class="f"><span>超时自动拒单（分钟）</span><input id="dl-auto-reject" type="number" min="0" value="'+(dp.autoRejectMin||0)+'" style="width:80px"></label>'
    +'<label class="row" style="gap:8px"><input type="checkbox" id="dl-voice-new"'
    +(dp.voiceNew?" checked":"")+'> 新单语音播报</label>'
    +'<label class="row" style="gap:8px"><input type="checkbox" id="dl-soldout-sync"'
    +(dp.soldoutSync?" checked":"")+'> 沽清同步外卖</label>'
    +'<label class="f"><span>催单提醒（分钟）</span><input id="dl-urge-min" type="number" min="0" value="'+(dp.urgeMin||0)+'" style="width:80px"></label>'
    +'<label class="f"><span>提前出单（分钟）</span><input id="dl-print-ahead" type="number" min="0" value="'+(dp.printAheadMin||0)+'" style="width:80px"></label>'
    +'<button class="btn pri" data-act="dl-printer-save">保存</button>'
    +'</div></div>'})();
L.h+=(function(){var binds=(S.delivery&&S.delivery.dishBinds)||[];
   return '<div class="card" id="dlBind"><h3 style="margin:0 0 12px;font-size:19px">外卖菜品绑定前台</h3>'
    +'<div class="row" style="gap:10px;align-items:flex-end;flex-wrap:wrap;max-width:100%">'
    +'<label class="f" style="flex:1 1 110px;min-width:100px;max-width:160px;box-sizing:border-box"><span>平台</span><select id="dl-bind-platform" style="width:100%;box-sizing:border-box" aria-label="平台">'
    +'<option value="美团">美团</option><option value="饿了么">饿了么</option><option value="京东">京东外卖</option></select></label>'
    +'<label class="f" style="flex:2 1 170px;min-width:150px;max-width:280px;box-sizing:border-box"><span>外卖菜品名</span><input id="dl-bind-name" aria-label="外卖菜品名" placeholder="平台上的菜名" style="width:100%;box-sizing:border-box"></label>'
    +'<label class="f" style="flex:2 1 180px;min-width:160px;max-width:300px;box-sizing:border-box"><span>绑定前台菜品</span><select id="dl-bind-dish" aria-label="绑定前台菜品" style="width:100%;box-sizing:border-box">'
    +S.dishes.map(function(d){return '<option value="'+d.id+'">'+esc(d.name)+'</option>'}).join("")
    +'</select></label>'
    +'<button class="btn pri" data-act="dl-bind-add" style="height:48px;flex:0 0 auto;white-space:nowrap;margin-bottom:14px">绑定</button>'
    +'<button class="btn" data-act="dl-bind-auto" style="height:48px;flex:0 0 auto;white-space:nowrap;margin-bottom:14px">一键按同名自动绑定</button></div>'
    +(binds.length?binds.map(function(b,i){var d=dishById(b.dishId);
       return '<div class="mp-row"><div class="mp-main"><b>'+esc(b.platform)+' · '+esc(b.name)
        +'</b><div class="muted">绑定前台：'+esc(d?d.name:"已删菜品")+'</div></div>'
        +'<button class="btn" data-act="dl-bind-del" data-id="'+i+'">解绑</button></div>'}).join("")
      :'<p class="muted">暂无绑定</p>')
    +'</div>'})();
}
function __fsc4885(L){
L.h+=(function(){var binds=(S.delivery&&S.delivery.dishBinds)||[];
   var names={};binds.forEach(function(b){names[b.name]=1});
   S.dishes.forEach(function(d){names[d.name]=1});
   var fails={};
   (S.delivery.orders||[]).forEach(function(o){(o.items||[]).forEach(function(i){
    if(!names[i.name])fails[i.name]=(fails[i.name]||0)+i.qty})});
   var fk=Object.keys(fails);
   return '<div class="card" id="dlFail"><h3 style="margin:0 0 12px;font-size:19px">接单匹配失败明细</h3>'
    +(fk.length?fk.map(function(n){return '<div class="mp-row"><div class="mp-main"><b>'
       +esc(n)+'</b><div class="muted">卖了 '+fails[n]+' 份 · 未绑前台菜品</div></div>'
       +'<button class="btn" data-act="dl-fail-bind" data-id="'+esc(n)+'">去绑定</button></div>'}).join("")
      :'<p class="muted">没有匹配失败的菜品。</p>')
    +'</div>'})();
L.h+='<div class="card" id="dlDishes"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖菜品上下架 · 外卖价</h3>'
  +'<span class="muted">上架 '
  +S.dishes.filter(function(d){return d.deliveryOn!==false}).length
  +" / "+S.dishes.length+' 道</span><span class="grow"></span>'
  +'<button class="btn" data-act="dl-price-copy">外卖价全部按堂食价</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap"><b>先选分类</b>'
  +L.cats.map(function(cat){
    return '<button class="chip'+(dlCat===cat?" on":"")
     +'" data-act="dl-cat" data-id="'+esc(cat)+'">'+esc(cat)+(dlCat===cat?" ▾":" ▸")+"</button>"}).join("")
  +"</div>"
  +L.dishes.map(function(d){
    var on=d.deliveryOn!==false;
    var dp=d.deliveryPrice!=null?d.deliveryPrice:d.price;
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.name)+"</b> "
     +'<span class="badge '+(on?"b-free":"b-off")+'">'
     +(on?"外卖上架中":"外卖已下架")+'</span>'
     +'<div class="muted">'+esc(d.cat)+" · 堂食价 "+money(d.price)
     +" · 外卖价 "+money(dp)+"</div></div>"
     +'<input id="dl-price-'+d.id+'" type="number" step="0.5" min="0" '
     +'aria-label="'+esc(d.name)+'外卖价" value="'+dp+'" style="width:100px">'
     +'<button class="btn" data-act="dl-dish-price" data-id="'+d.id+'">保存外卖价</button>'
     +'<input id="dl-map-mt-'+d.id+'" aria-label="'+esc(d.name)+'美团菜品名" placeholder="美团菜品名/ID" value="'+esc((d.deliveryMap||{}).meituan||"")+'" style="width:140px">'
     +'<input id="dl-map-el-'+d.id+'" aria-label="'+esc(d.name)+'饿了么菜品名" placeholder="饿了么菜品名/ID" value="'+esc((d.deliveryMap||{}).eleme||"")+'" style="width:140px">'
     +'<input id="dl-map-jd-'+d.id+'" aria-label="'+esc(d.name)+'京东外卖菜品名" placeholder="京东外卖菜品名/ID" value="'+esc((d.deliveryMap||{}).jd||"")+'" style="width:140px">'
     +'<button class="btn" data-act="dl-dish-bind" data-id="'+d.id+'">绑定</button>'
     +'<button class="btn '+(on?"":"pri")+'" data-act="dl-dish-toggle" data-id="'
     +d.id+'">'+(on?"下架":"上架")+"</button></div>"}).join("")
  +"</div>";
L.rep=(dlReportData());
L.repLabel=({today:"今日","7":"近7天","30":"近30天",all:"全部"}[dlRepRange]);
}
function __fsc4886(L){
L.h+='<div class="card" id="dlReport"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖报表</h3>'
  +'<span class="muted">'+L.repLabel+'</span><span class="grow"></span>'
  +'<button class="btn" data-act="dl-report-export">导出报表 Excel</button>'
  +'<button class="btn" data-act="dl-report-print">打印外卖报表</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap">'
  +[["today","今日"],["7","近7天"],["30","近30天"],["all","全部"]]
   .map(function(r){
    return '<button class="chip'+(dlRepRange===r[0]?" on":"")
     +'" data-act="dl-range" data-id="'+r[0]+'">'+r[1]+"</button>"}).join("")
  +"</div>"
  +'<div class="kpi">'
  +[["接单数",L.rep.done.length+" 单","共录入 "+L.rep.orders.length+" 单"],
    ["外卖额",money(L.rep.amt),"客单价 "+money(L.rep.avg)],
    ["退款",money(L.rep.refund),L.rep.refunded+" 单退款"],
    ["拒单",L.rep.rejected+" 单",""],
    ["净额",money(L.rep.amt-L.rep.refund),"外卖额减退款"]]
   .map(function(x){
    return '<div class="card"><div class="l">'+x[0]+'</div><div class="v">'
     +x[1]+'</div><div class="s">'+x[2]+"</div></div>"}).join("")
  +"</div>"
  +'<table style="margin-top:14px"><tr><th>平台</th><th>接单</th><th>外卖额</th><th>退款</th><th>拒单</th></tr>'
  +L.rep.byPlatform.filter(function(p){return L._dlPlat==="all"||p.name.indexOf({meituan:"美团",eleme:"饿了么",jd:"京东"}[L._dlPlat]||"\u0000")===0}).map(function(p){
    return "<tr><td><b>"+p.name+"</b></td><td>"+p.n
     +' 单</td><td class="money">'+money(p.amt)
     +'</td><td class="money">'+money(p.refund)+"</td><td>"
     +p.rejected+" 单</td></tr>"}).join("")
  +"</table>"
  +(L.rep.top.length?'<h3 style="margin-top:20px">外卖菜品销量</h3>'
   +'<table><tr><th>菜品</th><th>销量</th><th>销售额</th></tr>'
   +L.rep.top.map(function(d,i){
     return "<tr><td><b>"+(i+1)+". "+esc(d.name)+"</b></td><td>"+d.qty
      +' 份</td><td class="money">'+money(d.amt)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">'+L.repLabel+"暂无外卖销量</p>")
  +"</div>";
return {__r:1,v:(L.h+((L._dlPlat==="all"||L._dlPlat==="self")?selfDeliveryHtml():""))}
}
function vDelivery(){var L={__this:this,__args:arguments};var __hs=[__fsc4883,__fsc4884,__fsc4885,__fsc4886];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
