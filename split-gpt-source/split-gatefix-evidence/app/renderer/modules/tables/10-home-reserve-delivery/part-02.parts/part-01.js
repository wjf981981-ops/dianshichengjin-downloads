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
