function __fsc107535(__fsL107532){
__fsL107532.lang=(calLang());__fsL107532.md=(__fsL107532.dateStr.slice(5));
if(__fsL107532.lang==="ko"){
  __fsL107532.ks=({"01-01":"신정","03-01":"삼일절","05-05":"어린이날","06-06":"현충일",
   "08-15":"광복절","10-03":"개천절","10-09":"한글날","12-25":"크리스마스"});
  __fsL107532.k=(lunarOf(__fsL107532.dateStr,"dangi"));
  if(__fsL107532.k&&!__fsL107532.k.leap){
   __fsL107532.kf=({"1-1":"설날","1-15":"정월대보름","4-8":"석가탄신일","5-5":"단오","8-15":"추석"});
   if(__fsL107532.kf[__fsL107532.k.month+"-"+__fsL107532.k.day])return {__r:1,v:(__fsL107532.kf[__fsL107532.k.month+"-"+__fsL107532.k.day])};
   if(isLunarEve(__fsL107532.dateStr,"dangi"))return {__r:1,v:("설 전날")};}
  return {__r:1,v:(__fsL107532.ks[__fsL107532.md]||"")};}
if(__fsL107532.lang==="ja"){var __fso107534=__fsc107533(__fsL107532);if(__fso107534&&(__fso107534.__r||__fso107534.__b||__fso107534.__c))return __fso107534;}
}
function __fsc107536(__fsL107532){
if(__fsL107532.lang==="en"){
  __fsL107532.es=({"01-01":"New Year's Day","02-14":"Valentine's Day","03-17":"St. Patrick's Day",
   "07-04":"Independence Day","10-31":"Halloween","12-24":"Christmas Eve",
   "12-25":"Christmas Day","12-31":"New Year's Eve"});
  if(__fsL107532.es[__fsL107532.md])return {__r:1,v:(__fsL107532.es[__fsL107532.md])};
  __fsL107532.em=(__fsL107532.dateStr.slice(5,7));
  if(__fsL107532.em==="05"&&nthWeekday(__fsL107532.dateStr,2,0))return {__r:1,v:("Mother's Day")};
  if(__fsL107532.em==="06"&&nthWeekday(__fsL107532.dateStr,3,0))return {__r:1,v:("Father's Day")};
  if(__fsL107532.em==="11"&&nthWeekday(__fsL107532.dateStr,4,4))return {__r:1,v:("Thanksgiving")};
  return {__r:1,v:("")};}
__fsL107532.l=(lunarOf(__fsL107532.dateStr));
}
function __fsc107537(__fsL107532){
if(__fsL107532.lang==="tw"){
  __fsL107532.ts=({"01-01":"元旦","02-28":"和平紀念日","04-04":"兒童節","05-01":"勞動節",
   "10-10":"國慶日","12-25":"行憲紀念日"});
  if(__fsL107532.l&&!__fsL107532.l.leap){
   __fsL107532.tf=({"1-1":"春節","1-15":"元宵節","5-5":"端午節","7-7":"七夕",
    "8-15":"中秋節","9-9":"重陽節","12-8":"臘八節"});
   if(__fsL107532.tf[__fsL107532.l.month+"-"+__fsL107532.l.day])return {__r:1,v:(__fsL107532.tf[__fsL107532.l.month+"-"+__fsL107532.l.day])};
   if(isLunarEve(__fsL107532.dateStr))return {__r:1,v:("除夕")};}
  return {__r:1,v:(__fsL107532.ts[__fsL107532.md]||"")};}
__fsL107532.solar=({"01-01":"元旦","02-14":"情人节","03-08":"妇女节","05-01":"劳动节",
  "06-01":"儿童节","10-01":"国庆节","12-25":"圣诞节"});
if(__fsL107532.l&&!__fsL107532.l.leap){
  __fsL107532.lf=({"1-1":"春节","1-15":"元宵节","2-2":"龙抬头","5-5":"端午节","7-7":"七夕",
   "8-15":"中秋节","9-9":"重阳节","12-8":"腊八节","12-23":"小年"});
  __fsL107532.kk=(__fsL107532.l.month+"-"+__fsL107532.l.day);
  if(__fsL107532.lf[__fsL107532.kk])return {__r:1,v:(__fsL107532.lf[__fsL107532.kk])};
  if(isLunarEve(__fsL107532.dateStr))return {__r:1,v:("除夕")};}
return {__r:1,v:(__fsL107532.solar[__fsL107532.md]||"")};
}
function festivalOf(dateStr){var __fsL107532={__this:this,__args:arguments};__fsL107532.dateStr=dateStr;var __hs=[__fsc107535,__fsc107536,__fsc107537];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107532);if(__o&&__o.__r)return __o.v}}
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
function __fsc107539(__fsL107538){
__fsL107538.ds=function ds(yy,mm,dd){return yy+"-"+String(mm).padStart(2,"0")+"-"+String(dd).padStart(2,"0")};
__fsL107538.offsetDate=function offsetDate(base,n){var d=new Date(base+"T12:00:00");d.setDate(d.getDate()+n);
  return __fsL107538.ds(d.getFullYear(),d.getMonth()+1,d.getDate())};
}
function __fsc107540(__fsL107538){
__fsL107538.y=(parseInt(resMonth.slice(0,4),10));__fsL107538.m=(parseInt(resMonth.slice(5,7),10));
__fsL107538.first=(new Date(__fsL107538.y,__fsL107538.m-1,1));__fsL107538.startDow=((__fsL107538.first.getDay()+6)%7);
__fsL107538.days=(new Date(__fsL107538.y,__fsL107538.m,0).getDate());__fsL107538.prevDays=(new Date(__fsL107538.y,__fsL107538.m-1,0).getDate());
__fsL107538.todayS=(localToday());
__fsL107538.cells=([]);
for(__fsL107538.i=(__fsL107538.startDow-1);__fsL107538.i>=0;__fsL107538.i--){__fsL107538.pm=(__fsL107538.m===1?12:__fsL107538.m-1);__fsL107538.py=(__fsL107538.m===1?__fsL107538.y-1:__fsL107538.y);
  __fsL107538.cells.push({d:__fsL107538.prevDays-__fsL107538.i,date:__fsL107538.ds(__fsL107538.py,__fsL107538.pm,__fsL107538.prevDays-__fsL107538.i),other:true})}
for(__fsL107538.d=(1);__fsL107538.d<=__fsL107538.days;__fsL107538.d++)__fsL107538.cells.push({d:__fsL107538.d,date:__fsL107538.ds(__fsL107538.y,__fsL107538.m,__fsL107538.d),other:false});
while(__fsL107538.cells.length%7){__fsL107538.nm=(__fsL107538.m===12?1:__fsL107538.m+1);__fsL107538.ny=(__fsL107538.m===12?__fsL107538.y+1:__fsL107538.y);
  __fsL107538.nd=(__fsL107538.cells.length-__fsL107538.startDow-__fsL107538.days+1);
  __fsL107538.cells.push({d:__fsL107538.nd,date:__fsL107538.ds(__fsL107538.ny,__fsL107538.nm,__fsL107538.nd),other:true})}
__fsL107538.periods=(resPeriods());
__fsL107538.curPeriod=(__fsL107538.periods.filter(function(pr){return pr.id===window._resPeriod})[0]||null);
__fsL107538.h=('<div class="card"><div class="cal-head"><b>'+__fsL107538.y+"年"+__fsL107538.m+'月 预订日历</b>'
  +'<span class="muted" data-no-i18n>'+esc(lunarFull(resDate))+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="cal-prev">‹ 上月</button>'
  +'<button class="btn" data-act="cal-today">回到今天</button>'
  +'<button class="btn" data-act="cal-next">下月 ›</button></div>'
  /* 快捷日期条：今/明/后+一周，不用翻月历 */
  +'<div class="cal-quick">'
  +[0,1,2,3,4,5,6,7].map(function(n){
    var date=__fsL107538.offsetDate(__fsL107538.todayS,n),list=resOfDay(date);
    var booked={};list.forEach(function(r){if(r.table)booked[r.table]=1});
    var label=n===0?"今天":n===1?"明天":n===2?"后天"
     :"周"+"日一二三四五六"[new Date(date+"T12:00:00").getDay()];
    return '<button class="'+(date===(window._calQuickDate||__fsL107538.todayS)?"on":"")+'" data-act="cal-quick" data-date="'+date+'">'
     +'<b>'+label+" "+date.slice(5)+'</b>'
     +'<span data-no-i18n>'+esc(lunarLabel(date))+(festivalOf(date)?" · "+esc(festivalOf(date)):"")+'</span>'
     +'<span>'+(list.length?list.length+"单 · "+Object.keys(booked).length+"桌 · "
       +list.reduce(function(s,r){return s+(+r.people||0)},0)+"人":"暂无预订")+'</span></button>'}).join("")
  +'</div>'
  +'<div class="cal-grid">'
  +["一","二","三","四","五","六","日"].map(function(w){
     return '<div class="cal-wd">周'+w+"</div>"}).join("")
  +__fsL107538.cells.map(function(c){
     var list=resOfDay(c.date);
     var booked={};list.forEach(function(r){booked[r.table]=1});
     var nBooked=Object.keys(booked).length;
     var anniv=resScope(S.custFiles,"owner").filter(function(x){
       return x.anniversary===c.date.slice(5)}).length;
     var dow=new Date(c.date+"T12:00:00").getDay();
     var fest=festivalOf(c.date);
     return '<button class="cal-day'+(c.other?" other":"")
      +((dow===0||dow===6)?" weekend":"")
      +(c.date===__fsL107538.todayS?" is-today":"")+(c.date===resDate?" sel":"")
      +'" data-act="cal-day" data-date="'+c.date+'" aria-label="'+c.date
      +(list.length?" 预订"+list.length+"单":"")+'">'
      +'<span class="cd-num">'+c.d+(c.date===__fsL107538.todayS?" 今天":"")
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
  +__fsL107538.periods.map(function(pr){
    var st=resPeriodStats(resDate,pr);
    return '<button class="'+(__fsL107538.curPeriod&&pr.id===__fsL107538.curPeriod.id?"on":"")
     +'" data-act="cal-period" data-v="'+esc(pr.id)+'">'
     +'<b>'+esc(pr.name)+" "+esc(pr.start)+"-"+esc(pr.end)+'</b>'
     +'<span>'+st.orders+"单 · "+st.tables+"桌 · "+st.people+"人"
     +(st.banquets?" · 宴会"+st.banquets:"")+'</span>'
     +'<span>空闲 '+st.free+" 桌</span></button>"}).join("")
  +'</div>');
}
function __fsc107541(__fsL107538){
if(__fsL107538.curPeriod){
  __fsL107538.slots=(resSlots(__fsL107538.curPeriod));__fsL107538.half=(Math.ceil(__fsL107538.slots.length/2));
  __fsL107538.dayAll=(resOfDay(resDate));
  function slotBtn(t){
   var at=__fsL107538.dayAll.filter(function(r){return String(r.time).slice(0,5)===t});
   var bk={};at.forEach(function(r){if(r.table)bk[r.table]=1});
   var nB=Object.keys(bk).length,full=S.tables.length&&nB>=S.tables.length;
   var on=window._resSlot===t&&window._resSlotDate===resDate;
   return '<button class="'+(on?"on ":"")+(full?"full":"")
    +'" data-act="cal-slot" data-v="'+t+'"><b>'+t+'</b>'
    +'<span>'+(full?"已满":at.length?at.length+"单 · "+nB+"桌 · 空"+(S.tables.length-nB)
      :"空闲 "+S.tables.length+" 桌")+'</span></button>'}
  __fsL107538.h+='<div class="cal-slot-head">第一档</div><div class="cal-slots">'
   +__fsL107538.slots.slice(0,__fsL107538.half).map(slotBtn).join("")+'</div>'
   +'<div class="cal-slot-head">第二档</div><div class="cal-slots">'
   +__fsL107538.slots.slice(__fsL107538.half).map(slotBtn).join("")+'</div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn pri big" data-act="cal-new-at">'
   +esc(resDate.slice(5))+" "+esc(__fsL107538.curPeriod.name)
   +(window._resSlot&&window._resSlotDate===resDate?" "+esc(window._resSlot):"")
   +' 新增预订</button></div>'}
__fsL107538.h+="</div>";
__fsL107538.dayList=(resOfDay(resDate));
__fsL107538.now=(new Date());__fsL107538.nowMin=(__fsL107538.now.getHours()*60+__fsL107538.now.getMinutes());
__fsL107538.h+='<div class="card"><h3>'+esc(resDate)+(resDate===__fsL107538.todayS?"（今天）":"")
  +' <span data-no-i18n>'+esc(lunarFull(resDate))
  +(festivalOf(resDate)?" · "+esc(festivalOf(resDate)):"")+'</span>'
  +' 提醒</h3>';
if(__fsL107538.dayList.length)__fsL107538.h+=__fsL107538.dayList.map(function(r){
   var parts=r.time.split(":"),mins=parseInt(parts[0],10)*60+parseInt(parts[1],10);
   var soon=resDate===__fsL107538.todayS&&mins>=__fsL107538.nowMin&&mins-__fsL107538.nowMin<=120;
   var past=resDate===__fsL107538.todayS&&mins<__fsL107538.nowMin;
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
 else __fsL107538.h+='<p class="muted">暂无预订</p>';
__fsL107538.annivs=(resScope(S.custFiles,"owner").filter(function(x){return x.anniversary===resDate.slice(5)}));
if(__fsL107538.annivs.length)__fsL107538.h+=__fsL107538.annivs.map(function(x){
   return '<div class="remind-item"><span class="remind-time">🎂</span><span><b>'
    +esc(x.name)+'</b> 纪念日/生日</span></div>'}).join("");
return {__r:1,v:(__fsL107538.h+"</div>")};
}
function reserveCalendar(){var __fsL107538={__this:this,__args:arguments};var __hs=[__fsc107539,__fsc107540,__fsc107541];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107538);if(__o&&__o.__r)return __o.v}}

/* 预订系统单独桌台设置：和自定义桌台卡一样全，改完只影响预订桌台 */
function __fsc107543(__fsL107542){
__fsL107542.colorF=function colorF(id,label,val){return '<label class="f" style="margin:0;min-width:110px"><span>'
  +label+'</span><input type="color" id="'+id+'" value="'+val+'" aria-label="'+label+'"></label>'};
__fsL107542.rangeF=function rangeF(id,label,min,max,val,unit){return '<label class="f" style="margin:0;min-width:170px"><span>'
  +label+' <b id="'+id+'-v">'+val+unit+'</b></span><input type="range" id="'+id
  +'" aria-label="'+label+'" min="'+min+'" max="'+max+'" value="'+val+'"></label>'};
}
function __fsp107570(__fsL107542){return ('<div class="card res-sec" id="resTableCfg"><h3>桌台设置</h3>'
  +'<div class="neon-preview">'
  +[["busy","A1","占用中","b-busy"],["prebill","A2","已打预结单","b-prebill"],
    ["reserved","A3","已预订","b-res"],["paid","A4","已结账","b-paid"],
    ["free","A5","空闲","b-free"]]
   .map(function(o){return '<button type="button" class="res-table st-'+o[0]+'">'
    +tableStatusEmoji(o[0])+'<b>'+o[1]+'</b> <span class="badge '+o[3]+'">'+o[2]+'</span>'
    +'<div class="rt-sub">6人桌</div><div class="rt-detail">'
    +(o[0]==="reserved"?"12:00 孙先生 6人<br>押金 200.00 已收":o[0]==="busy"?"3人<br>128.00":"")
    +'</div></button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">文字与大小</h3>'
  +'<div class="row" style="align-items:flex-end">'
  +__fsL107542.rangeF("res-tbl-font","文字大小",12,26,__fsL107542.c.fontSize,"px")
  +__fsL107542.colorF("res-tbl-text","文字颜色",__fsL107542.c.textColor)
  +'<label class="switch"><input type="checkbox" id="res-tbl-text-auto"'
  +(__fsL107542.c.textAuto?" checked":"")+'> 文字颜色自动（蓝底白字）</label></div>'
  +'<div class="row" style="align-items:center;margin-top:14px"><b>桌台卡长度</b>'
  +'<span class="muted">宽和高分别调，拖动实时预览</span><span class="grow"></span>'
  +'<button class="btn" data-act="res-tbl-size-reset">恢复自动大小</button></div>'
  +[["cardW","长度（宽）",__fsL107542.c.layout.cardW||220,120,360],
    ["cardH","高度",__fsL107542.c.layout.cardH||200,80,320]].map(function(r){
   return '<div class="row" style="align-items:center;margin-top:10px"><b>'+r[1]+'</b>'
    +'<input type="range" min="'+r[3]+'" max="'+r[4]+'" step="2" value="'+r[2]
    +'" data-res-tbl-size="'+r[0]+'" aria-label="'+r[1]+'" style="flex:1;min-width:140px">'
    +'<input type="number" min="'+r[3]+'" max="'+r[4]+'" step="2" value="'+r[2]
    +'" data-res-tbl-size-num="'+r[0]+'" aria-label="'+r[1]+'数字" style="width:90px"><span>px</span></div>'}).join("")
  +'<div style="margin-top:12px;overflow-x:auto"><button type="button" class="res-table st-reserved res-tbl-size-demo" style="width:'
  +(__fsL107542.c.layout.cardW||220)+'px;min-height:'+(__fsL107542.c.layout.cardH||200)+'px;box-sizing:border-box">'
  +'<b>A6</b> <span class="badge b-free">空闲</span> <span class="badge b-res">已预订</span>'
  +'<div class="rt-sub">8人桌</div><div class="rt-detail">12:00 孙先生 6人<br>押金 200.00 已收</div></button></div>'
  +'<h3 style="margin-top:20px">桌台卡排列</h3>'
  +'<div class="row" style="align-items:center"><b>排列方向</b>'
  +[["row","横排"],["col","纵排"]].map(function(o){
    return '<button class="btn'+(__fsL107542.c.layout.dir===o[0]?" pri":"")
     +'" data-act="res-tbl-layout" data-k="dir" data-v="'+o[0]+'" aria-pressed="'
     +(__fsL107542.c.layout.dir===o[0])+'">'+o[1]+(__fsL107542.c.layout.dir===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;margin-top:10px"><b>横排每行数量</b>'
  +'<input type="number" min="0" max="20" step="1" inputmode="numeric" data-res-tbl-layout-num="cols" value="'
  +(__fsL107542.c.layout.cols||"")+'" placeholder="自动" aria-label="横排每行数量" style="width:110px"><span>个</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b>纵排每列数量</b>'
  +'<input type="number" min="0" max="20" step="1" inputmode="numeric" data-res-tbl-layout-num="rows" value="'
  +(__fsL107542.c.layout.rows||"")+'" placeholder="自动" aria-label="纵排每列数量" style="width:110px"><span>个</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b>卡片大小</b>'
  +[["s","小"],["m","中"],["l","大"],["xl","特大"]].map(function(o){
    return '<button class="btn'+(__fsL107542.c.layout.size===o[0]?" pri":"")
     +'" data-act="res-tbl-layout" data-k="size" data-v="'+o[0]+'" aria-pressed="'
     +(__fsL107542.c.layout.size===o[0])+'">'+o[1]+(__fsL107542.c.layout.size===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">桌台整个霓虹</h3>'
  +'<label class="switch"><input type="checkbox" id="res-table-neon"'
  +(__fsL107542.c.neonOn?" checked":"")+'> 桌台整个霓虹发光（边框发光呼吸）</label>'
  +'<div class="row" style="align-items:flex-end;margin-top:10px">'
  +__fsL107542.ST.map(function(st){return __fsL107542.colorF("res-neon-"+st[0],st[1]+"颜色",__fsL107542.c.neon[st[0]])}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">桌台卡背景（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">彩虹是整卡流光，单色是纯单色平铺，无是素卡。选单色颜色会自动切到单色。</p>'
  +'<div class="row" style="margin:10px 0"><button class="btn" data-act="res-tbl-bg-all" data-v="rainbow">全部彩虹</button>'
  +'<button class="btn" data-act="res-tbl-bg-all" data-v="solid">全部单色</button>'
  +'<button class="btn" data-act="res-tbl-border-all" data-v="rainbow">全部彩虹边</button>'
  +'<button class="btn" data-act="res-tbl-border-all" data-v="solid">全部颜色边</button></div>'
  +__fsL107542.ST.map(function(st){var cfg=__fsL107542.c.bg[st[0]];
   return '<div class="tblbg-row"><b>'+st[1]+'</b>'
    +[["rainbow","彩虹"],["solid","单色"],["none","无"]].map(function(o){
      return '<button class="btn'+(cfg.mode===o[0]?" pri":"")
       +'" data-act="res-tbl-bg-mode" data-k="'+st[0]+'" data-v="'+o[0]
       +'" aria-pressed="'+(cfg.mode===o[0])+'">'+o[1]
       +(cfg.mode===o[0]?" · 已选":"")+'</button>'}).join("")
    +'<label class="muted">单色颜色 <input type="color" id="res-tblbg-'+st[0]
    +'" value="'+cfg.color+'" aria-label="'+st[1]+'单色颜色"></label></div>'}).join("")
  +'<h3 style="margin-top:20px">桌台边框（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">颜色边是状态色宽边一圈（开台橙红、预结粉、预订蓝、结账绿），彩虹边是七彩流光宽边一圈，无是不显示边框；彩虹/单色背景都能带颜色边或彩虹边。</p>'
  +__fsL107542.ST.map(function(st){var bm=__fsL107542.c.border[st[0]];
   return '<div class="tblbg-row"><b>'+st[1]+'</b>'
    +[["rainbow","彩虹边"],["solid","颜色边"],["none","无边"]].map(function(o){
      return '<button class="btn'+(bm===o[0]?" pri":"")
       +'" data-act="res-tbl-border-mode" data-k="'+st[0]+'" data-v="'+o[0]
       +'" aria-pressed="'+(bm===o[0])+'">'+o[1]
       +(bm===o[0]?" · 已选":"")+'</button>'}).join("")+'</div>'}).join("")
  +'<h3 style="margin-top:20px">灵动岛</h3>'
  +'<label class="switch"><input type="checkbox" id="res-island-on"'
  +(__fsL107542.c.island.on?" checked":"")+'> 预订桌台灵动岛总开关</label>'
  +'<div class="row" style="margin-top:6px">'
  +[["busy","占用中显示灵动岛"],["free","空闲显示灵动岛"],
    ["reserved","已预订显示灵动岛（预订信息滚动）"]].map(function(o){
    return '<label class="switch"><input type="checkbox" id="res-island-'+o[0]+'"'
     +(__fsL107542.c.island[o[0]]?" checked":"")+'> '+o[1]+'</label>'}).join("")
  +'</div><label class="f" style="max-width:320px"><span>滚动速度（越小越快） <b id="res-island-speed-v">')}
function __fsp107571(__fsL107542){return (S.theme.tableScrollSpeed||12)}
function __fsp107569(__fsL107542){return ((__fsp107570(__fsL107542) + __fsp107571(__fsL107542)))}
function __fsp107568(__fsL107542){return ((__fsp107569(__fsL107542) + ('</b></span><input type="range" id="res-island-speed" aria-label="滚动速度" min="4" max="30" step="1" value="')))}
function __fsp107572(__fsL107542){return (S.theme.tableScrollSpeed||12)}
function __fsp107567(__fsL107542){return ((__fsp107568(__fsL107542) + __fsp107572(__fsL107542)))}
function __fsp107566(__fsL107542){return ((__fsp107567(__fsL107542) + ('"></label>')))}
function __fsp107565(__fsL107542){return ((__fsp107566(__fsL107542) + ('<h3 style="margin-top:20px">灵动岛颜色模式</h3><div class="isl-modes">')))}
function __fsp107564(__fsL107542){return ((__fsp107565(__fsL107542) + (ISLAND_MODES.map(function(m){
    var col=m[0]==="custom"?__fsL107542.c.island.colors:m[2];
    var cap=m[0]==="rainbow"
     ?'background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff);color:#fff'
     :m[0]==="aurora"
     ?'background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff);color:#fff'
     :'background:linear-gradient(180deg,'+col.bg1+','+col.bg2+');color:'+col.text
      +';box-shadow:0 0 12px '+col.glow;
    return '<button class="isl-mode'+(__fsL107542.c.island.mode===m[0]?" on":"")
     +'" data-act="res-island-mode" data-v="'+m[0]+'" aria-pressed="'
     +(__fsL107542.c.island.mode===m[0])+'"><span class="isl-cap" style="'+cap
     +'"><i style="background:'+col.dot+';box-shadow:0 0 8px '+col.dot
     +'"></i>12:00 孙先生 · A6桌</span><b>'+m[1]
     +(__fsL107542.c.island.mode===m[0]?" · 已选":"")+'</b></button>'}).join(""))))}
function __fsp107563(__fsL107542){return ((__fsp107564(__fsL107542) + ('</div><div class="row" style="align-items:flex-end;margin-top:14px">')))}
function __fsp107562(__fsL107542){return ((__fsp107563(__fsL107542) + (__fsL107542.colorF("res-isl-bg1","灵动岛背景上色",__fsL107542.c.island.colors.bg1))))}
function __fsp107561(__fsL107542){return ((__fsp107562(__fsL107542) + (__fsL107542.colorF("res-isl-bg2","灵动岛背景下色",__fsL107542.c.island.colors.bg2))))}
function __fsp107560(__fsL107542){return ((__fsp107561(__fsL107542) + (__fsL107542.colorF("res-isl-text","灵动岛文字颜色",__fsL107542.c.island.colors.text))))}
function __fsp107559(__fsL107542){return ((__fsp107560(__fsL107542) + (__fsL107542.colorF("res-isl-dot","灵动岛圆点颜色",__fsL107542.c.island.colors.dot))))}
function __fsp107558(__fsL107542){return ((__fsp107559(__fsL107542) + (__fsL107542.colorF("res-isl-glow","灵动岛发光颜色",__fsL107542.c.island.colors.glow))))}
function __fsp107557(__fsL107542){return ((__fsp107558(__fsL107542) + ('</div><p class="muted">改任意一个颜色，自动切到「自定义颜色」。</p>')))}
function __fsp107556(__fsL107542){return ((__fsp107557(__fsL107542) + ('<h3 style="margin-top:20px">桌台动态表情</h3>')))}
function __fsp107573(__fsL107542){return (TABLE_EMOJI_ROWS.map(function(row){
    var key=row[0],label=row[1],cur=(__fsL107542.th.tableEmoji||{})[key]||"";
    return '<div class="tbl-emoji-row"><div class="tbl-emoji-head"><b>'+label+'</b>'
     +'<input id="emoji-table-'+key+'" value="'+esc(cur==="none"?"":cur)
     +'" placeholder="自己输入表情" aria-label="'+label+'"></div>'
     +'<div class="emoji-grid tbl-emoji-grid">'
     +row[2].map(function(e){
       return '<button data-act="emoji-table-pick" data-st="'+key+'" data-v="'+e
        +'" class="'+(cur===e?"on":"")+'" aria-label="'+label+" "+e
        +'"><span class="emo">'+e+"</span></button>"}).join("")
     +(key==="scroll"
       ?'<button data-act="emoji-table-pick" data-st="scroll" data-v="" class="tbl-emoji-txt'
        +(cur===""?" on":"")+'">跟随营业中</button>':"")
     +'<button data-act="emoji-table-pick" data-st="'+key+'" data-v="none" class="tbl-emoji-txt'
     +(cur==="none"?" on":"")+'" aria-label="去掉'+label+'">无</button>'
     +"</div></div>"}).join(""))}
function __fsp107555(__fsL107542){return ((__fsp107556(__fsL107542) + __fsp107573(__fsL107542)))}
function __fsp107554(__fsL107542){return ((__fsp107555(__fsL107542) + ('<h3 style="margin-top:20px">桌台显示信息</h3>')))}
function __fsp107553(__fsL107542){return ((__fsp107554(__fsL107542) + ('<div class="row"><label class="switch"><input type="checkbox" id="res-tbl-graphic"')))}
function __fsp107552(__fsL107542){return ((__fsp107553(__fsL107542) + (__fsL107542.c.showGraphic?" checked":"")))}
function __fsp107551(__fsL107542){return ((__fsp107552(__fsL107542) + ('> 显示桌台图形</label>')))}
function __fsp107550(__fsL107542){return ((__fsp107551(__fsL107542) + ('<label class="switch"><input type="checkbox" id="res-tbl-seats"')))}
function __fsp107549(__fsL107542){return ((__fsp107550(__fsL107542) + (__fsL107542.c.showSeats?" checked":"")))}
function __fsp107548(__fsL107542){return ((__fsp107549(__fsL107542) + ('> 显示座位数</label></div>')))}
function __fsp107547(__fsL107542){return ((__fsp107548(__fsL107542) + (reserveTableFieldsCfg().map(function(f){
    return '<div class="tbl-field-row">'
     +'<button class="btn" data-act="res-tbl-field-up" data-k="'+f.k+'" aria-label="上移'+esc(f.label)+'">↑</button>'
     +'<button class="btn" data-act="res-tbl-field-down" data-k="'+f.k+'" aria-label="下移'+esc(f.label)+'">↓</button>'
     +'<label class="switch" style="padding:0"><input type="checkbox" data-res-tbl-field-on="'+f.k+'"'
     +(f.on?" checked":"")+' aria-label="显示'+esc(f.label)+'"></label>'
     +'<input type="text" data-res-tbl-field-label="'+f.k+'" value="'+esc(f.label)+'" aria-label="字段名称">'
     +'</div>'}).join(""))))}
function __fsp107546(__fsL107542){return ((__fsp107547(__fsL107542) + ('<div class="row" style="margin-top:16px">')))}
function __fsp107545(__fsL107542){return ((__fsp107546(__fsL107542) + ('<button class="btn" data-act="res-tbl-sync-custom">同步自定义桌台设置</button>')))}
function __fsp107544(__fsL107542){return ((__fsp107545(__fsL107542) + ('<button class="btn" data-act="res-tbl-reset">恢复默认</button></div>')))}
function __fsc107574(__fsL107542){
__fsL107542.c=(reserveTableCfg());__fsL107542.th=(S.theme);
__fsL107542.ST=([["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]);
__fsL107542.h=((__fsp107544(__fsL107542) + ('</div>')));
return {__r:1,v:(__fsL107542.h)};
}
function reserveTableSettingsHtml(){var __fsL107542={__this:this,__args:arguments};var __hs=[__fsc107543,__fsc107574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107542);if(__o&&__o.__r)return __o.v}}
