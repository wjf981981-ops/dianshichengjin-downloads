function lunarFull(dateStr){
 var lang=calLang();
 if(lang==="en")return"";
 if(lang==="ja"){
  var era="";
  try{era=new Intl.DateTimeFormat("ja-JP-u-ca-japanese",{era:"long",year:"numeric"})
   .format(new Date(dateStr+"T12:00:00")).replace("/","年").replace(/年$/,"")+"年"}catch(e){}
  return (era?era+"・":"")+rokuyoOf(dateStr)}
 if(lang==="ko"){var k=lunarOf(dateStr,"dangi");if(!k)return"";
  return "음력 "+(k.leap?"윤":"")+k.month+"월 "+k.day+"일"}
 var l=lunarOf(dateStr);if(!l)return"";
 if(lang==="tw")return "農曆"+(l.leap?"閏":"")+LUNAR_MONTH_TW[l.month-1]+(LUNAR_DAY[l.day]||"");
 return "农历"+(l.leap?"闰":"")+LUNAR_MONTH[l.month-1]+(LUNAR_DAY[l.day]||"")}
function nthWeekday(dateStr,n,dow){ /* 当月第n个星期dow(0=日) */
 var d=new Date(dateStr+"T12:00:00");
 return d.getDay()===dow&&Math.ceil(d.getDate()/7)===n}
function lastWeekday(dateStr,dow){
 var d=new Date(dateStr+"T12:00:00");
 var nx=new Date(d);nx.setDate(d.getDate()+7);
 return d.getDay()===dow&&nx.getMonth()!==d.getMonth()}
function isLunarEve(dateStr,cal){
 var l=lunarOf(dateStr,cal);
 if(!l||l.month!==12||(l.day!==29&&l.day!==30))return false;
 var nx=new Date(dateStr+"T12:00:00");nx.setDate(nx.getDate()+1);
 var nl=lunarOf(nx.getFullYear()+"-"+String(nx.getMonth()+1).padStart(2,"0")
  +"-"+String(nx.getDate()).padStart(2,"0"),cal);
 return !!(nl&&nl.month===1&&nl.day===1)}
function festivalOf(dateStr){
 var lang=calLang(),md=dateStr.slice(5);
 if(lang==="ko"){
  var ks={"01-01":"신정","03-01":"삼일절","05-05":"어린이날","06-06":"현충일",
   "08-15":"광복절","10-03":"개천절","10-09":"한글날","12-25":"크리스마스"};
  var k=lunarOf(dateStr,"dangi");
  if(k&&!k.leap){
   var kf={"1-1":"설날","1-15":"정월대보름","4-8":"석가탄신일","5-5":"단오","8-15":"추석"};
   if(kf[k.month+"-"+k.day])return kf[k.month+"-"+k.day];
   if(isLunarEve(dateStr,"dangi"))return "설 전날"}
  return ks[md]||""}
 if(lang==="ja"){
  var js={"01-01":"元日","02-11":"建国記念の日","02-23":"天皇誕生日","04-29":"昭和の日",
   "05-03":"憲法記念日","05-04":"みどりの日","05-05":"こどもの日","08-11":"山の日",
   "11-03":"文化の日","11-23":"勤労感謝の日","12-31":"大晦日"};
  if(js[md])return js[md];
  var mm=dateStr.slice(5,7);
  if(mm==="01"&&nthWeekday(dateStr,2,1))return "成人の日";
  if(mm==="07"&&nthWeekday(dateStr,3,1))return "海の日";
  if(mm==="09"&&nthWeekday(dateStr,3,1))return "敬老の日";
  if(mm==="10"&&nthWeekday(dateStr,2,1))return "スポーツの日";
  var eq={"2024":["03-20","09-22"],"2025":["03-20","09-23"],"2026":["03-20","09-23"],
   "2027":["03-21","09-23"],"2028":["03-20","09-22"],"2029":["03-20","09-23"],
   "2030":["03-20","09-23"]}[dateStr.slice(0,4)]||["03-20","09-23"];
  if(md===eq[0])return "春分の日";
  if(md===eq[1])return "秋分の日";
  return ""}
 if(lang==="en"){
  var es={"01-01":"New Year's Day","02-14":"Valentine's Day","03-17":"St. Patrick's Day",
   "07-04":"Independence Day","10-31":"Halloween","12-24":"Christmas Eve",
   "12-25":"Christmas Day","12-31":"New Year's Eve"};
  if(es[md])return es[md];
  var em=dateStr.slice(5,7);
  if(em==="05"&&nthWeekday(dateStr,2,0))return "Mother's Day";
  if(em==="06"&&nthWeekday(dateStr,3,0))return "Father's Day";
  if(em==="11"&&nthWeekday(dateStr,4,4))return "Thanksgiving";
  return ""}
 var l=lunarOf(dateStr);
 if(lang==="tw"){
  var ts={"01-01":"元旦","02-28":"和平紀念日","04-04":"兒童節","05-01":"勞動節",
   "10-10":"國慶日","12-25":"行憲紀念日"};
  if(l&&!l.leap){
   var tf={"1-1":"春節","1-15":"元宵節","5-5":"端午節","7-7":"七夕",
    "8-15":"中秋節","9-9":"重陽節","12-8":"臘八節"};
   if(tf[l.month+"-"+l.day])return tf[l.month+"-"+l.day];
   if(isLunarEve(dateStr))return "除夕"}
  return ts[md]||""}
 var solar={"01-01":"元旦","02-14":"情人节","03-08":"妇女节","05-01":"劳动节",
  "06-01":"儿童节","10-01":"国庆节","12-25":"圣诞节"};
 if(l&&!l.leap){
  var lf={"1-1":"春节","1-15":"元宵节","2-2":"龙抬头","5-5":"端午节","7-7":"七夕",
   "8-15":"中秋节","9-9":"重阳节","12-8":"腊八节","12-23":"小年"};
  var kk=l.month+"-"+l.day;
  if(lf[kk])return lf[kk];
  if(isLunarEve(dateStr))return "除夕"}
 return solar[md]||""}
/* 市别：商家市别设置优先，早餐/上午茶/下午茶/夜宵没设的自动补齐，全都有 */
var RES_PERIOD_PRESETS=[
 {id:"res-breakfast",name:"早餐",start:"06:00",end:"10:00"},
 {id:"res-morningtea",name:"上午茶",start:"10:00",end:"11:30"},
 {id:"res-lunch",name:"午餐",start:"11:30",end:"14:00"},
 {id:"res-afternoontea",name:"下午茶",start:"14:00",end:"17:00"},
 {id:"res-dinner",name:"晚餐",start:"17:00",end:"21:00"},
 {id:"res-night",name:"夜宵",start:"21:00",end:"02:00"}];
function resPeriods(){
 var mine=[];
 try{mine=marketList().filter(function(m){return m.on!==false})
  .map(function(m){return{id:m.id,name:m.name,start:m.start,end:m.end}})}catch(e){}
 var names=mine.map(function(m){return m.name});
 var alias={"午市":"午餐","晚市":"晚餐","夜市":"夜宵","早市":"早餐"};
 RES_PERIOD_PRESETS.forEach(function(pr){
  var covered=names.indexOf(pr.name)>=0||Object.keys(alias).some(function(a){
   return alias[a]===pr.name&&names.indexOf(a)>=0});
  if(!covered)mine.push(pr)});
 function mins(t){var a=String(t).split(":");var v=(+a[0])*60+(+a[1]||0);
  return v<360?v+1440:v}
 return mine.sort(function(a,b){return mins(a.start)-mins(b.start)})}
function resInPeriod(r,pr){
 var t=String(r.time||"").slice(0,5);if(!t)return false;
 return pr.start<=pr.end?(t>=pr.start&&t<pr.end):(t>=pr.start||t<pr.end)}
function resPeriodStats(date,pr){
 var list=resOfDay(date).filter(function(r){return resInPeriod(r,pr)});
 var booked={};list.forEach(function(r){if(r.table)booked[r.table]=1});
 var nB=Object.keys(booked).length;
 return{list:list,orders:list.length,tables:nB,
  people:list.reduce(function(s,r){return s+(+r.people||0)},0),
  free:Math.max(0,S.tables.length-nB),
  banquets:list.filter(function(r){return r.banquet&&r.banquet!=="散客"}).length}}
function resSlots(pr){
 function mins(t){var a=String(t).split(":");return(+a[0])*60+(+a[1]||0)}
 var a=mins(pr.start),b=mins(pr.end);if(b<=a)b+=1440;
 var out=[];
 for(var v=a;v<b;v+=30){
  var hh=Math.floor(v/60)%24,mm=v%60;
  out.push(String(hh).padStart(2,"0")+":"+String(mm).padStart(2,"0"))}
 return out}
function reserveCalendar(){
 var y=parseInt(resMonth.slice(0,4),10),m=parseInt(resMonth.slice(5,7),10);
 var first=new Date(y,m-1,1),startDow=(first.getDay()+6)%7;
 var days=new Date(y,m,0).getDate(),prevDays=new Date(y,m-1,0).getDate();
 var todayS=localToday();
 function ds(yy,mm,dd){return yy+"-"+String(mm).padStart(2,"0")+"-"+String(dd).padStart(2,"0")}
 function offsetDate(base,n){var d=new Date(base+"T12:00:00");d.setDate(d.getDate()+n);
  return ds(d.getFullYear(),d.getMonth()+1,d.getDate())}
 var cells=[];
 for(var i=startDow-1;i>=0;i--){var pm=m===1?12:m-1,py=m===1?y-1:y;
  cells.push({d:prevDays-i,date:ds(py,pm,prevDays-i),other:true})}
 for(var d=1;d<=days;d++)cells.push({d:d,date:ds(y,m,d),other:false});
 while(cells.length%7){var nm=m===12?1:m+1,ny=m===12?y+1:y;
  var nd=cells.length-startDow-days+1;
  cells.push({d:nd,date:ds(ny,nm,nd),other:true})}
 var periods=resPeriods();
 /* 没点市别不默认选中变色（老公2026-12-21）：点了才黑金 */
 var curPeriod=periods.filter(function(pr){return pr.id===window._resPeriod})[0]||null;
 var h='<div class="card"><div class="cal-head"><b>'+y+"年"+m+'月 预订日历</b>'
  +'<span class="muted" data-no-i18n>'+esc(lunarFull(resDate))+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="cal-prev">‹ 上月</button>'
  +'<button class="btn" data-act="cal-today">回到今天</button>'
  +'<button class="btn" data-act="cal-next">下月 ›</button></div>'
  /* 快捷日期条：今/明/后+一周，不用翻月历 */
  +'<div class="cal-quick">'
  +[0,1,2,3,4,5,6,7].map(function(n){
    var date=offsetDate(todayS,n),list=resOfDay(date);
    var booked={};list.forEach(function(r){if(r.table)booked[r.table]=1});
    var label=n===0?"今天":n===1?"明天":n===2?"后天"
     :"周"+"日一二三四五六"[new Date(date+"T12:00:00").getDay()];
    return '<button class="'+(date===(window._calQuickDate||todayS)?"on":"")+'" data-act="cal-quick" data-date="'+date+'">'
     +'<b>'+label+" "+date.slice(5)+'</b>'
     +'<span data-no-i18n>'+esc(lunarLabel(date))+(festivalOf(date)?" · "+esc(festivalOf(date)):"")+'</span>'
     +'<span>'+(list.length?list.length+"单 · "+Object.keys(booked).length+"桌 · "
       +list.reduce(function(s,r){return s+(+r.people||0)},0)+"人":"暂无预订")+'</span></button>'}).join("")
  +'</div>'
  +'<div class="cal-grid">'
  +["一","二","三","四","五","六","日"].map(function(w){
     return '<div class="cal-wd">周'+w+"</div>"}).join("")
  +cells.map(function(c){
     var list=resOfDay(c.date);
     var booked={};list.forEach(function(r){booked[r.table]=1});
     var nBooked=Object.keys(booked).length;
     var anniv=resScope(S.custFiles,"owner").filter(function(x){
       return x.anniversary===c.date.slice(5)}).length;
     var dow=new Date(c.date+"T12:00:00").getDay();
     var fest=festivalOf(c.date);
     return '<button class="cal-day'+(c.other?" other":"")
      +((dow===0||dow===6)?" weekend":"")
      +(c.date===todayS?" is-today":"")+(c.date===resDate?" sel":"")
      +'" data-act="cal-day" data-date="'+c.date+'" aria-label="'+c.date
      +(list.length?" 预订"+list.length+"单":"")+'">'
      +'<span class="cd-num">'+c.d+(c.date===todayS?" 今天":"")
      +(list.length?'<span class="cd-dot"></span>':"")+"</span>"
      +'<span class="cd-lunar" data-no-i18n>'+esc(lunarLabel(c.date))+'</span>'
      +(fest?'<span class="cd-fest" data-no-i18n>'+esc(fest)+'</span>':"")
      +(list.length?'<span class="cd-tag">预订 '+list.length+" 单 · "+nBooked+" 桌</span>"
        +'<span class="cd-free">空闲 '+(S.tables.length-nBooked)+" 桌</span>"
        :'<span class="cd-free">暂无预订</span>')
      +(anniv?'<span class="cd-remind">纪念日 '+anniv+" 位</span>":"")
      +"</button>"}).join("")
  +"</div>"
  /* 市别一排：每市别单数/桌数/人数/空桌，一眼看满没满 */
  +'<div class="cal-periods">'
  +periods.map(function(pr){
    var st=resPeriodStats(resDate,pr);
    return '<button class="'+(curPeriod&&pr.id===curPeriod.id?"on":"")
     +'" data-act="cal-period" data-v="'+esc(pr.id)+'">'
     +'<b>'+esc(pr.name)+" "+esc(pr.start)+"-"+esc(pr.end)+'</b>'
     +'<span>'+st.orders+"单 · "+st.tables+"桌 · "+st.people+"人"
     +(st.banquets?" · 宴会"+st.banquets:"")+'</span>'
     +'<span>空闲 '+st.free+" 桌</span></button>"}).join("")
  +'</div>';
 if(curPeriod){
  var slots=resSlots(curPeriod),half=Math.ceil(slots.length/2);
  var dayAll=resOfDay(resDate);
  function slotBtn(t){
   var at=dayAll.filter(function(r){return String(r.time).slice(0,5)===t});
   var bk={};at.forEach(function(r){if(r.table)bk[r.table]=1});
   var nB=Object.keys(bk).length,full=S.tables.length&&nB>=S.tables.length;
   var on=window._resSlot===t&&window._resSlotDate===resDate;
   return '<button class="'+(on?"on ":"")+(full?"full":"")
    +'" data-act="cal-slot" data-v="'+t+'"><b>'+t+'</b>'
    +'<span>'+(full?"已满":at.length?at.length+"单 · "+nB+"桌 · 空"+(S.tables.length-nB)
      :"空闲 "+S.tables.length+" 桌")+'</span></button>'}
  h+='<div class="cal-slot-head">第一档</div><div class="cal-slots">'
   +slots.slice(0,half).map(slotBtn).join("")+'</div>'
   +'<div class="cal-slot-head">第二档</div><div class="cal-slots">'
   +slots.slice(half).map(slotBtn).join("")+'</div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri big" data-act="cal-new-at">'
   +esc(resDate.slice(5))+" "+esc(curPeriod.name)
   +(window._resSlot&&window._resSlotDate===resDate?" "+esc(window._resSlot):"")
   +' 新增预订</button></div>'}
 h+="</div>";
 var dayList=resOfDay(resDate);
 var now=new Date(),nowMin=now.getHours()*60+now.getMinutes();
 h+='<div class="card"><h3>'+esc(resDate)+(resDate===todayS?"（今天）":"")
  +' <span data-no-i18n>'+esc(lunarFull(resDate))
  +(festivalOf(resDate)?" · "+esc(festivalOf(resDate)):"")+'</span>'
  +' 提醒</h3>';
 if(dayList.length)h+=dayList.map(function(r){
   var parts=r.time.split(":"),mins=parseInt(parts[0],10)*60+parseInt(parts[1],10);
   var soon=resDate===todayS&&mins>=nowMin&&mins-nowMin<=120;
   var past=resDate===todayS&&mins<nowMin;
   return '<div class="remind-item"><span class="remind-time">'+esc(r.time)+"</span>"
     +"<span><b>"+esc(r.name)+"</b> "+r.people+"人 · "+esc(r.table)
     +(r.note?" · "+esc(r.note):"")
     +(r.preOrder?"<br>预点菜 "+esc(r.preOrder)+" · "+money(r.preAmount):"")
     +"<br><span class=\"muted\">"
    +(soon?"2小时内到店"
      :past?"已过预订时间，确认客人是否还来":"防撞单")
    +'</span></span><span class="grow"></span>'
     +'<button class="mini" data-act="reserve-preorder" data-id="'+r.id+'">预点菜</button>'
     +'<button class="mini" data-act="reserve-sms" data-id="'+r.id+'">发确认短信</button>'
     +'<button class="mini" data-act="reserve-arrive" data-id="'+r.id+'">到店接待</button></div>'}).join("");
 else h+='<p class="muted">暂无预订</p>';
 var annivs=resScope(S.custFiles,"owner").filter(function(x){return x.anniversary===resDate.slice(5)});
 if(annivs.length)h+=annivs.map(function(x){
   return '<div class="remind-item"><span class="remind-time">🎂</span><span><b>'
    +esc(x.name)+'</b> 纪念日/生日</span></div>'}).join("");
 return h+"</div>"}

/* 预订系统单独桌台设置：和自定义桌台卡一样全，改完只影响预订桌台 */
