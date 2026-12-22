/* split-deep2: modules/staff/25-supply-security.js 第2109-2444行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */

/* 连锁+单店运营补全：开闭店SOP清单/成本三条线与盈亏平衡/备货par/排班建议/培训考核/督导整改闭环/选址测算/客诉闭环/菜单汰换/例会 */
function __fsc107234(__fsL107232){
__fsL107232.kind=(__fsL107232.o._kind||"开店");__fsL107232.items=(__fsL107232.__up.SOP[__fsL107232.kind]);__fsL107232.done=(__fsL107232.o._done||{});
__fsL107232.h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">'+Object.keys(__fsL107232.__up.SOP).map(function(k){
    return '<button class="btn'+(__fsL107232.kind===k?" pri":"")+'" data-opsact="kind" data-v="'+k+'">'+k+'</button>'}).join("")
   +__fsL107232.__up.inp("ops-sign","签字人")+'<button class="btn pri big" data-opsact="check-save">完成签字存档</button></div>'
   +__fsL107232.items.map(function(it,i){return '<label style="display:flex;gap:10px;align-items:center;min-height:44px;font-size:16px"><input type="checkbox" data-opscheck="'+i+'" '+(__fsL107232.done[i]?"checked":"")+' style="width:24px;height:24px">'+esc(it)+'</label>'}).join("")
   +'<p>已完成 '+__fsL107232.items.filter(function(_,i){return __fsL107232.done[i]}).length+' / '+__fsL107232.items.length+'</p>'
   +__fsL107232.__up.tbl(["日期","类型","完成","签字人",""],__fsL107232.o.checks.map(function(x,i){return __fsL107232.__up.row([esc(x.date),esc(x.kind),x.done+"/"+x.total,esc(x.sign),__fsL107232.__up.del("checks",i)])}).join(""));
}
function __fsc107236(__fsL107232){
__fsL107232.now=(__fsL107232.__up.todayStr());__fsL107232.mon=(__fsL107232.now.slice(0,7));
__fsL107232.mRev=(__fsL107232.__up.rev(__fsL107232.__up.bills().filter(function(b){return String(b.date||b.bizDate||"").slice(0,7)===__fsL107232.mon})));
__fsL107232.tBills=(__fsL107232.__up.bills().filter(function(b){return String(b.date||b.bizDate||"")===__fsL107232.now}));
__fsL107232.tRev=(__fsL107232.__up.rev(__fsL107232.tBills));
__fsL107232.pct=function pct(x){return __fsL107232.mRev>0?(x/__fsL107232.mRev*100).toFixed(1)+"%":"—"};
__fsL107232.sumPct=(__fsL107232.mRev>0?((__fsL107232.c.food+__fsL107232.c.labor+__fsL107232.c.rent)/__fsL107232.mRev*100):0);
__fsL107232.foodPct=(__fsL107232.mRev>0?__fsL107232.c.food/__fsL107232.mRev:0.38);
__fsL107232.beDaily=((__fsL107232.c.rent+__fsL107232.c.labor+__fsL107232.c.otherFixed)>0?((__fsL107232.c.rent+__fsL107232.c.labor+__fsL107232.c.otherFixed)/30/Math.max(0.05,1-__fsL107232.foodPct)):0);
__fsL107232.h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label>月房租<input id="ops-rent" type="number" value="'+__fsL107232.c.rent+'"></label>'
   +'<label>月人工<input id="ops-labor" type="number" value="'+__fsL107232.c.labor+'"></label>'
   +'<label>月食材成本<input id="ops-food" type="number" value="'+__fsL107232.c.food+'"></label>'
   +'<label>月其他固定<input id="ops-fixed" type="number" value="'+__fsL107232.c.otherFixed+'"></label>'
   +'<label>面积㎡<input id="ops-area" type="number" value="'+__fsL107232.c.area+'"></label>'
   +'<label>员工人数<input id="ops-staff" type="number" value="'+__fsL107232.c.staff+'"></label>'
   +'<label>桌数<input id="ops-tables" type="number" value="'+__fsL107232.c.tables+'"></label>'
   +'<label>月目标营业额<input id="ops-target" type="number" value="'+__fsL107232.c.target+'"></label>'
   +'<button class="btn pri big" data-opsact="kpi-save">保存</button></div>'
   +__fsL107232.__up.tbl(["指标","数值","参考线"],[
    __fsL107232.__up.row(["本月营业额",""+__fsL107232.mRev.toFixed(2),""]),
    __fsL107232.__up.row(["今日营业额",""+__fsL107232.tRev.toFixed(2),""]),
    __fsL107232.__up.row(["食材占比",__fsL107232.pct(__fsL107232.c.food),"35%–40%"]),
    __fsL107232.__up.row(["人工占比",__fsL107232.pct(__fsL107232.c.labor),"20%–25%"]),
    __fsL107232.__up.row(["房租占比",__fsL107232.pct(__fsL107232.c.rent),"10%–15%"]),
    __fsL107232.__up.row(["三项合计",__fsL107232.mRev>0?__fsL107232.sumPct.toFixed(1)+"%":"—",__fsL107232.sumPct>75?'<b style="color:red">超75%危险</b>':"≤75%"]),
    __fsL107232.__up.row(["盈亏平衡日营业额",__fsL107232.beDaily?""+__fsL107232.beDaily.toFixed(0):"—","低于此数亏钱"]),
    __fsL107232.__up.row(["今日人效",__fsL107232.c.staff>0?""+(__fsL107232.tRev/__fsL107232.c.staff).toFixed(0)+"/人":"—",""]),
    __fsL107232.__up.row(["月坪效",__fsL107232.c.area>0?""+(__fsL107232.mRev/__fsL107232.c.area).toFixed(0)+"/㎡":"—",""]),
    __fsL107232.__up.row(["今日翻台",__fsL107232.c.tables>0?(__fsL107232.tBills.length/__fsL107232.c.tables).toFixed(2)+"轮":"—",""]),
    __fsL107232.__up.row(["月目标进度",__fsL107232.c.target>0?(__fsL107232.mRev/__fsL107232.c.target*100).toFixed(1)+"%":"—",""])
   ].join(""));
}
function __fsc107238(__fsL107232){
__fsL107232.wd=(new Date().getDay());__fsL107232.same=({});
__fsL107232.__up.bills().forEach(function(b){var d=new Date(b.date||b.bizDate);if(isNaN(d)||d.getDay()!==__fsL107232.wd)return;
   (b.items||[]).forEach(function(it){if(it.status==="returned")return;__fsL107232.same[it.name]=(__fsL107232.same[it.name]||0)+(+it.qty||1)})});
__fsL107232.top=(Object.keys(__fsL107232.same).sort(function(a,b){return __fsL107232.same[b]-__fsL107232.same[a]}).slice(0,15));
__fsL107232.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107232.__up.inp("ops-par-item","备货品")+__fsL107232.__up.inp("ops-par-qty","par量(开餐前备齐)","number")+__fsL107232.__up.inp("ops-par-on","现有量","number")
   +'<button class="btn pri" data-opsact="add" data-k="pars">加备货项</button></div>'
   +__fsL107232.__up.tbl(["备货品","par量","现有","还需备",""],__fsL107232.o.pars.map(function(x,i){
     return __fsL107232.__up.row([esc(x.item),x.par,x.on,'<b>'+Math.max(0,x.par-x.on)+'</b>',__fsL107232.__up.del("pars",i)])}).join(""))
   +'<h3 style="margin:14px 0 8px">同星期历史销量（备货参考）</h3>'
   +__fsL107232.__up.tbl(["菜品","历史同星期总销量"],__fsL107232.top.map(function(n){return __fsL107232.__up.row([esc(n),__fsL107232.same[n]])}).join(""));
}
function __fsc107240(__fsL107232){
__fsL107232.hours=({});
__fsL107232.__up.bills().forEach(function(b){var hh=parseInt(String(b.time||"").slice(0,2),10);if(!isNaN(hh))__fsL107232.hours[hh]=(__fsL107232.hours[hh]||0)+1});
__fsL107232.maxH=(Math.max.apply(null,Object.keys(__fsL107232.hours).map(function(k){return __fsL107232.hours[k]}).concat([1])));
__fsL107232.h+=__fsL107232.__up.tbl(["时段","历史单量","建议在岗(约)"],Object.keys(__fsL107232.hours).sort(function(a,b){return a-b}).map(function(hh){
     return __fsL107232.__up.row([hh+":00",__fsL107232.hours[hh],Math.max(1,Math.round(__fsL107232.hours[hh]/__fsL107232.maxH*6))+"人"])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107232.__up.inp("ops-sh-name","员工")+__fsL107232.__up.inp("ops-sh-when","班次(如周一早班9-15)")
   +'<button class="btn pri" data-opsact="add" data-k="shifts">排班登记</button></div>'
   +'<p style="margin:10px 0 6px">已登记排班 <b>'+__fsL107232.o.shifts.length+'</b> 条 · 涉及员工 <b>'
   +Object.keys(__fsL107232.o.shifts.reduce(function(a,x){a[x.name]=1;return a},{})).length+'</b> 人</p>'
   +__fsL107232.__up.tbl(["员工","班次",""],__fsL107232.o.shifts.map(function(x,i){return __fsL107232.__up.row([esc(x.name),esc(x.when),__fsL107232.__up.del("shifts",i)])}).join(""));
}
function __fsc107242(__fsL107232){
__fsL107232._tr=(__fsL107232.o.trains);__fsL107232._trPass=(__fsL107232._tr.filter(function(x){return x.score>=80}).length);
__fsL107232._trAvg=(__fsL107232._tr.length?(__fsL107232._tr.reduce(function(a,x){return a+(+x.score||0)},0)/__fsL107232._tr.length):0);
__fsL107232.h+='<div class="row" style="gap:18px;flex-wrap:wrap;margin-bottom:10px">'
   +'<span>考核记录 <b>'+__fsL107232._tr.length+'</b> 条</span>'
   +'<span>平均分 <b>'+(__fsL107232._tr.length?__fsL107232._trAvg.toFixed(1):"—")+'</b></span>'
   +'<span>通过 <b>'+__fsL107232._trPass+'</b> 人次</span>'
   +'<span>通过率 <b>'+(__fsL107232._tr.length?Math.round(__fsL107232._trPass/__fsL107232._tr.length*100)+"%":"—")+'</b></span></div>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107232.__up.inp("ops-tr-name","员工")+__fsL107232.__up.inp("ops-tr-item","培训/考核项")+__fsL107232.__up.inp("ops-tr-master","师傅/考官")+__fsL107232.__up.inp("ops-tr-score","分数","number")
   +'<button class="btn pri" data-opsact="add" data-k="trains">登记考核</button></div>'
   +__fsL107232.__up.tbl(["日期","员工","项目","师傅","分数","结果",""],__fsL107232.o.trains.map(function(x,i){
     return __fsL107232.__up.row([esc(x.date),esc(x.name),esc(x.item),esc(x.master),x.score,x.score>=80?'<b style="color:green">通过可上岗</b>':'<b style="color:red">未通过</b>',__fsL107232.__up.del("trains",i)])}).join(""));
}
function __fsc107244(__fsL107232){
__fsL107232.today=(new Date());
__fsL107232.today.setHours(0,0,0,0);
__fsL107232.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107232.__up.inp("ops-re-store","门店/区域")+__fsL107232.__up.inp("ops-re-issue","问题(巡店/神秘顾客)")+__fsL107232.__up.inp("ops-re-by","责任人")+__fsL107232.__up.inp("ops-re-due","整改期限","date")
   +'<button class="btn pri" data-opsact="add" data-k="rectify">登记整改</button></div>'
   +__fsL107232.__up.tbl(["门店/区域","问题","责任人","期限","状态","操作"],__fsL107232.o.rectify.map(function(x,i){
     var over=x.st!=="已复查"&&x.due&&new Date(x.due)<__fsL107232.today;
     return __fsL107232.__up.row([esc(x.store),esc(x.issue),esc(x.by),esc(x.due),
      '<b style="color:'+(over?"red":x.st==="已复查"?"green":"#c47f00")+'">'+esc(x.st)+(over?"·已逾期":"")+'</b>',
      '<button class="btn mini" data-opsact="rectify-next" data-i="'+i+'">推进状态</button>'+__fsL107232.__up.del("rectify",i)])}).join(""));
}
function __fsc107246(__fsL107232){
__fsL107232.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107232.__up.inp("ops-si-name","候选铺位")+__fsL107232.__up.inp("ops-si-rent","月租","number")+__fsL107232.__up.inp("ops-si-area","面积㎡","number")
   +__fsL107232.__up.inp("ops-si-invest","总投资","number")+__fsL107232.__up.inp("ops-si-daily","预估日营业额","number")+__fsL107232.__up.inp("ops-si-foodpct","食材占比%","number")+__fsL107232.__up.inp("ops-si-laborpct","人工占比%","number")
   +'<button class="btn pri" data-opsact="add" data-k="sites">测算登记</button></div>'
   +__fsL107232.__up.tbl(["铺位","月租","房租占比","预估月利润","回本周期",""],__fsL107232.o.sites.map(function(x,i){
     var mRev=x.daily*30,profit=mRev*(1-x.foodpct/100-x.laborpct/100)-x.rent;
     var rentPct=mRev>0?x.rent/mRev*100:0;
     return __fsL107232.__up.row([esc(x.name),""+x.rent,'<b style="color:'+(rentPct>15?"red":"inherit")+'">'+rentPct.toFixed(1)+'%</b>',
      '<b style="color:'+(profit<0?"red":"green")+'">'+profit.toFixed(0)+'</b>',
      profit>0?(x.invest/profit).toFixed(1)+"个月":"不回本",__fsL107232.__up.del("sites",i)])}).join(""));
}
function __fsc107248(__fsL107232){
__fsL107232.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107232.__up.inp("ops-co-guest","客人/桌号")+__fsL107232.__up.inp("ops-co-issue","投诉内容")+__fsL107232.__up.inp("ops-co-handle","处理方式")+__fsL107232.__up.inp("ops-co-comp","补偿金额","number")
   +'<button class="btn pri" data-opsact="add" data-k="complaints">登记客诉</button></div>'
   +__fsL107232.__up.tbl(["时间","客人/桌号","投诉","处理","补偿","状态","操作"],__fsL107232.o.complaints.map(function(x,i){
     return __fsL107232.__up.row([esc(x.date),esc(x.guest),esc(x.issue),esc(x.handle),""+x.comp,esc(x.st),
      '<button class="btn mini" data-opsact="complaint-done" data-i="'+i+'">已解决</button>'+__fsL107232.__up.del("complaints",i)])}).join(""))
   +'<p>客诉补偿合计 '+__fsL107232.o.complaints.reduce(function(a,x){return a+(+x.comp||0)},0).toFixed(2)+'</p>';
}
function __fsc107250(__fsL107232){
__fsL107232.cut=(Date.now()-30*864e5);__fsL107232.stat=({});
__fsL107232.__up.bills().forEach(function(b){var t=new Date(b.date||b.bizDate).getTime();if(isNaN(t)||t<__fsL107232.cut)return;
   (b.items||[]).forEach(function(it){if(it.status==="returned")return;
    var s=__fsL107232.stat[it.name]=__fsL107232.stat[it.name]||{qty:0,amt:0};s.qty+=(+it.qty||1);s.amt+=(+it.qty||1)*(+it.price||0)})});
__fsL107232.names=(Object.keys(__fsL107232.stat).sort(function(a,b){return __fsL107232.stat[b].qty-__fsL107232.stat[a].qty}));
__fsL107232.h+=__fsL107232.__up.tbl(["菜品","近30天销量","销售额","建议"],__fsL107232.names.map(function(n,i){
    var sug=i<Math.ceil(__fsL107232.names.length/3)?"引流/主推":i>=__fsL107232.names.length-Math.ceil(__fsL107232.names.length/3)?'<b style="color:#c47f00">考虑淘汰/改配方</b>':"保留";
    return __fsL107232.__up.row([esc(n),__fsL107232.stat[n].qty,""+__fsL107232.stat[n].amt.toFixed(0),sug])}).join(""));
}
function __fsc107252(__fsL107232){
if(__fsL107232.__up.opsTab==="meeting"){
  __fsL107232._meMon=(__fsL107232.__up.todayStr().slice(0,7));
  __fsL107232._meThis=(__fsL107232.o.meetings.filter(function(x){return String(x.date||"").slice(0,7)===__fsL107232._meMon}).length);
  __fsL107232.h+='<div class="row" style="gap:18px;flex-wrap:wrap;margin-bottom:10px">'
   +'<span>本月例会 <b>'+__fsL107232._meThis+'</b> 次</span>'
   +'<span>累计记录 <b>'+__fsL107232.o.meetings.length+'</b> 条</span>'
   +'<span>最近一次 <b>'+esc((__fsL107232.o.meetings[0]||{}).date||"—")+'</b></span></div>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107232.__up.inp("ops-me-topic","例会主题")+__fsL107232.__up.inp("ops-me-note","决定/待办")+__fsL107232.__up.inp("ops-me-by","负责人")
   +'<button class="btn pri" data-opsact="add" data-k="meetings">登记例会</button></div>'
   +__fsL107232.__up.tbl(["日期","主题","决定/待办","负责人",""],__fsL107232.o.meetings.map(function(x,i){
     return __fsL107232.__up.row([esc(x.date),esc(x.topic),esc(x.note),esc(x.by),__fsL107232.__up.del("meetings",i)])}).join(""));
 }
}
function __fsc107254(__fsL107232){
if(__fsL107232.__up.opsTab==="menu"){var __fso107251=__fsc107250(__fsL107232);if(__fso107251&&(__fso107251.__r||__fso107251.__b||__fso107251.__c))return __fso107251;}else{var __fso107253=__fsc107252(__fsL107232);if(__fso107253&&(__fso107253.__r||__fso107253.__b||__fso107253.__c))return __fso107253;}
}
function __fsc107256(__fsL107232){
if(__fsL107232.__up.opsTab==="complaint"){var __fso107249=__fsc107248(__fsL107232);if(__fso107249&&(__fso107249.__r||__fso107249.__b||__fso107249.__c))return __fso107249;}else{var __fso107255=__fsc107254(__fsL107232);if(__fso107255&&(__fso107255.__r||__fso107255.__b||__fso107255.__c))return __fso107255;}
}
function __fsc107258(__fsL107232){
if(__fsL107232.__up.opsTab==="site"){var __fso107247=__fsc107246(__fsL107232);if(__fso107247&&(__fso107247.__r||__fso107247.__b||__fso107247.__c))return __fso107247;}else{var __fso107257=__fsc107256(__fsL107232);if(__fso107257&&(__fso107257.__r||__fso107257.__b||__fso107257.__c))return __fso107257;}
}
function __fsc107260(__fsL107232){
if(__fsL107232.__up.opsTab==="rectify"){var __fso107245=__fsc107244(__fsL107232);if(__fso107245&&(__fso107245.__r||__fso107245.__b||__fso107245.__c))return __fso107245;}else{var __fso107259=__fsc107258(__fsL107232);if(__fso107259&&(__fso107259.__r||__fso107259.__b||__fso107259.__c))return __fso107259;}
}
function __fsc107262(__fsL107232){
if(__fsL107232.__up.opsTab==="train"){var __fso107243=__fsc107242(__fsL107232);if(__fso107243&&(__fso107243.__r||__fso107243.__b||__fso107243.__c))return __fso107243;}else{var __fso107261=__fsc107260(__fsL107232);if(__fso107261&&(__fso107261.__r||__fso107261.__b||__fso107261.__c))return __fso107261;}
}
function __fsc107264(__fsL107232){
if(__fsL107232.__up.opsTab==="shift"){var __fso107241=__fsc107240(__fsL107232);if(__fso107241&&(__fso107241.__r||__fso107241.__b||__fso107241.__c))return __fso107241;}else{var __fso107263=__fsc107262(__fsL107232);if(__fso107263&&(__fso107263.__r||__fso107263.__b||__fso107263.__c))return __fso107263;}
}
function __fsc107266(__fsL107232){
if(__fsL107232.__up.opsTab==="prep"){var __fso107239=__fsc107238(__fsL107232);if(__fso107239&&(__fso107239.__r||__fso107239.__b||__fso107239.__c))return __fso107239;}else{var __fso107265=__fsc107264(__fsL107232);if(__fso107265&&(__fso107265.__r||__fso107265.__b||__fso107265.__c))return __fso107265;}
}
function __fsc107268(__fsL107232){
if(__fsL107232.__up.opsTab==="kpi"){var __fso107237=__fsc107236(__fsL107232);if(__fso107237&&(__fso107237.__r||__fso107237.__b||__fso107237.__c))return __fso107237;}else{var __fso107267=__fsc107266(__fsL107232);if(__fso107267&&(__fso107267.__r||__fso107267.__b||__fso107267.__c))return __fso107267;}
}
function __fsc107270(__fsL107232){
__fsL107232.o=(__fsL107232.__up.O());__fsL107232.c=(__fsL107232.o.cfg);
__fsL107232.tabs=([["daily","开闭店清单"],["kpi","成本三条线"],["prep","备货备餐"],["shift","排班建议"],["train","培训考核"],["rectify","督导整改"],["site","选址测算"],["complaint","客诉处理"],["menu","菜单汰换"],["meeting","例会记录"]]);
__fsL107232._only=(__fsL107232.only&&__fsL107232.only.length?__fsL107232.only:null);__fsL107232._savedTab=(__fsL107232.__up.opsTab);
if(__fsL107232._only){__fsL107232.tabs=__fsL107232.tabs.filter(function(t){return __fsL107232._only.indexOf(t[0])>=0});if(__fsL107232._only.indexOf(__fsL107232.__up.opsTab)<0)__fsL107232.__up.opsTab=__fsL107232._only[0]}
__fsL107232.h=('<div class="card" id="opsPanel'+(__fsL107232._only?"-"+__fsL107232.__up.opsTab:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(__fsL107232._only?__fsL107232.tabs.map(function(t){return t[1]}).join(" · "):"连锁·单店运营")+'</b></div>'
  +(__fsL107232._only&&__fsL107232.tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+__fsL107232.tabs.map(function(t){
   return '<button class="btn'+(__fsL107232.__up.opsTab===t[0]?" pri":"")+'" data-opsact="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>'));
}
function __fsc107271(__fsL107232){
if(__fsL107232.__up.opsTab==="daily"){var __fso107235=__fsc107234(__fsL107232);if(__fso107235&&(__fso107235.__r||__fso107235.__b||__fso107235.__c))return __fso107235;}else{var __fso107269=__fsc107268(__fsL107232);if(__fso107269&&(__fso107269.__r||__fso107269.__b||__fso107269.__c))return __fso107269;}
__fsL107232._out=(__fsL107232.h+"</div>");
__fsL107232.__up.opsTab=__fsL107232._savedTab;
return {__r:1,v:(__fsL107232._out)};
}
function __fsd107233(Lup,__this,__args,only){var __fsL107232={__up:Lup,__this:__this,__args:__args};__fsL107232.only=only;var __hs=[__fsc107270,__fsc107271];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107232);if(__o&&__o.__r)return __o.v}}
function __fsc107272(__fsL107232){
__fsL107232.O=function O(){if(!S.ops)S.ops={};var o=S.ops;
 o.cfg=o.cfg||{rent:0,labor:0,food:0,otherFixed:0,area:0,staff:0,tables:0,target:0};
 ["checks","pars","shifts","trains","rectify","complaints","meetings","sites"].forEach(function(k){if(!Array.isArray(o[k]))o[k]=[]});
 return o};
__fsL107232.gv=function gv(id){var e=document.getElementById(id);return e?e.value.trim():""};
__fsL107232.gn=function gn(id){return parseFloat(__fsL107232.gv(id))||0};
__fsL107232.row=function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"};
__fsL107232.tbl=function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||__fsL107232.row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"};
__fsL107232.del=function del(k,i){return '<button class="btn mini danger" data-opsact="del" data-k="'+k+'" data-i="'+i+'">删</button>'};
__fsL107232.inp=function inp(id,ph,type,val){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" value="'+esc(val==null?"":val)+'" style="min-height:44px">'};
__fsL107232.bills=function bills(){return (S.bills||[]).filter(function(b){return !b.voided})};
__fsL107232.rev=function rev(list){return list.reduce(function(a,b){return a+(+b.paid||+b.payable||0)},0)};
__fsL107232.todayStr=function todayStr(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
__fsL107232.opsHtml=function opsHtml(only){return __fsd107233(__fsL107232,this,arguments,only)};
}
function __fsc107275(__fsL107232){
__fsL107232.el=(__fsL107232.e.target.closest&&__fsL107232.e.target.closest("[data-opsact]"));
if(!__fsL107232.el)return {__r:1,v:undefined};
__fsL107232.act=(__fsL107232.el.getAttribute("data-opsact"));__fsL107232.o=(__fsL107232.__up.O());__fsL107232.now=(new Date().toLocaleString("zh-CN",{hour12:false}));
if(__fsL107232.act==="tab"){__fsL107232.__up.opsTab=__fsL107232.el.getAttribute("data-v");render();return {__r:1,v:undefined};}
if(__fsL107232.act==="kind"){__fsL107232.o._kind=__fsL107232.el.getAttribute("data-v");__fsL107232.o._done={};save();render();return {__r:1,v:undefined};}
if(__fsL107232.act==="del"){__fsL107232.o[__fsL107232.el.getAttribute("data-k")].splice(+__fsL107232.el.getAttribute("data-i"),1);save();render();return {__r:1,v:undefined};}
if(__fsL107232.act==="check-save"){__fsL107232.kind=(__fsL107232.o._kind||"开店");__fsL107232.items=(__fsL107232.__up.SOP[__fsL107232.kind]);__fsL107232.done=(__fsL107232.o._done||{});
  __fsL107232.n=(__fsL107232.items.filter(function(_,i){return __fsL107232.done[i]}).length);
  if(__fsL107232.n<__fsL107232.items.length&&!confirm(__fsL107232.kind+"清单还有"+(__fsL107232.items.length-__fsL107232.n)+"项没做完，确定存档？"))return {__r:1,v:undefined};
  __fsL107232.o.checks.unshift({date:__fsL107232.__up.todayStr(),kind:__fsL107232.kind,done:__fsL107232.n,total:__fsL107232.items.length,sign:__fsL107232.__up.gv("ops-sign")});
  __fsL107232.o._done={};save();render();toast(__fsL107232.kind+"清单已存档");return {__r:1,v:undefined};}
if(__fsL107232.act==="kpi-save"){__fsL107232.o.cfg={rent:__fsL107232.__up.gn("ops-rent"),labor:__fsL107232.__up.gn("ops-labor"),food:__fsL107232.__up.gn("ops-food"),otherFixed:__fsL107232.__up.gn("ops-fixed"),
  area:__fsL107232.__up.gn("ops-area"),staff:__fsL107232.__up.gn("ops-staff"),tables:__fsL107232.__up.gn("ops-tables"),target:__fsL107232.__up.gn("ops-target")};
  save();render();toast("已保存");return {__r:1,v:undefined};}
if(__fsL107232.act==="rectify-next"){__fsL107232.x=(__fsL107232.o.rectify[+__fsL107232.el.getAttribute("data-i")]);
  __fsL107232.x.st=__fsL107232.x.st==="待整改"?"已整改":__fsL107232.x.st==="已整改"?"已复查":"待整改";save();render();return {__r:1,v:undefined};}
}
function __fsc107276(__fsL107232){
if(__fsL107232.act==="complaint-done"){__fsL107232.o.complaints[+__fsL107232.el.getAttribute("data-i")].st="已解决";save();render();return {__r:1,v:undefined};}
if(__fsL107232.act==="add"){__fsL107232.k=(__fsL107232.el.getAttribute("data-k"));__fsL107232.rec=({date:__fsL107232.now});
  if(__fsL107232.k==="pars")__fsL107232.rec={item:__fsL107232.__up.gv("ops-par-item"),par:__fsL107232.__up.gn("ops-par-qty"),on:__fsL107232.__up.gn("ops-par-on")};
  else if(__fsL107232.k==="shifts")__fsL107232.rec={name:__fsL107232.__up.gv("ops-sh-name"),when:__fsL107232.__up.gv("ops-sh-when")};
  else if(__fsL107232.k==="trains")__fsL107232.rec={date:__fsL107232.__up.todayStr(),name:__fsL107232.__up.gv("ops-tr-name"),item:__fsL107232.__up.gv("ops-tr-item"),master:__fsL107232.__up.gv("ops-tr-master"),score:__fsL107232.__up.gn("ops-tr-score")};
  else if(__fsL107232.k==="rectify")__fsL107232.rec={store:__fsL107232.__up.gv("ops-re-store"),issue:__fsL107232.__up.gv("ops-re-issue"),by:__fsL107232.__up.gv("ops-re-by"),due:__fsL107232.__up.gv("ops-re-due"),st:"待整改"};
  else if(__fsL107232.k==="sites")__fsL107232.rec={name:__fsL107232.__up.gv("ops-si-name"),rent:__fsL107232.__up.gn("ops-si-rent"),area:__fsL107232.__up.gn("ops-si-area"),invest:__fsL107232.__up.gn("ops-si-invest"),daily:__fsL107232.__up.gn("ops-si-daily"),foodpct:__fsL107232.__up.gn("ops-si-foodpct")||38,laborpct:__fsL107232.__up.gn("ops-si-laborpct")||22};
  else if(__fsL107232.k==="complaints")__fsL107232.rec={date:__fsL107232.now,guest:__fsL107232.__up.gv("ops-co-guest"),issue:__fsL107232.__up.gv("ops-co-issue"),handle:__fsL107232.__up.gv("ops-co-handle"),comp:__fsL107232.__up.gn("ops-co-comp"),st:"处理中"};
  else if(__fsL107232.k==="meetings")__fsL107232.rec={date:__fsL107232.__up.todayStr(),topic:__fsL107232.__up.gv("ops-me-topic"),note:__fsL107232.__up.gv("ops-me-note"),by:__fsL107232.__up.gv("ops-me-by")};
  __fsL107232.o[__fsL107232.k].unshift(__fsL107232.rec);save();render();toast("已登记");return {__r:1,v:undefined};}
}
function __fsd107274(Lup,__this,__args,e){var __fsL107232={__up:Lup,__this:__this,__args:__args};__fsL107232.e=e;var __hs=[__fsc107275,__fsc107276];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107232);if(__o&&__o.__r)return __o.v}}
function __fsp107273(__fsL107232){return (function (e){return __fsd107274(__fsL107232,this,arguments,e)})}
function __fsc107279(__fsL107232){
__fsL107232._map=({daily:"smart",kpi:"finance",prep:"stock",shift:"people",train:"people",rectify:"group",site:"group",complaint:"service",menu:"",meeting:"people"});
__fsL107232.v=(document.getElementById("view"));
if(__fsL107232.v)Object.keys(__fsL107232._map).forEach(function(k){
   if(view==="stock"&&k==="prep"&&window.stockCatNow&&stockCatNow()!=="库存管理")return;
   if(__fsL107232._map[k]===view&&!document.getElementById("opsPanel-"+k)){var _rep=__fsL107232.v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",__fsL107232.__up.opsHtml([k]));else __fsL107232.v.insertAdjacentHTML("beforeend",__fsL107232.__up.opsHtml([k]))}});
}
function __fsc107281(__fsL107232){
if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){var __fso107280=__fsc107279(__fsL107232);if(__fso107280&&(__fso107280.__r||__fso107280.__b||__fso107280.__c))return __fso107280;}
if(window._gapPlace)_gapPlace()
}
function __fsc107285(__fsL107232){
__fsL107232.__up._opsRender();
try{var __fso107282=__fsc107281(__fsL107232);if(__fso107282&&(__fso107282.__r||__fso107282.__b||__fso107282.__c))return __fso107282;}catch(__fse107283){__fsL107232.e=__fse107283;var __fso107284=undefined(__fsL107232);if(__fso107284&&(__fso107284.__r||__fso107284.__b||__fso107284.__c))return __fso107284;}
}
function __fsd107278(Lup,__this,__args){var __fsL107232={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc107285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107232);if(__o&&__o.__r)return __o.v}}
function __fsp107277(__fsL107232){return (function (){return __fsd107278(__fsL107232,this,arguments)})}
function __fsc107286(__fsL107232){
__fsL107232.opsTab=("daily");
__fsL107232.SOP=({
 "开店":["晨检健康证","冰箱冷柜温度登记","昨日留样处理","收货验收称重","备货到par量","桌台菜单桌码摆齐","收银备用金清点","打印机钱箱测试","沽清菜品更新","例会分工"],
 "闭店":["未结账桌台清零","现金缴款对账","交班签字","食材封存贴日期标签","报损登记","后厨清洗消毒","水电燃气关闭","明日订货下单","营业数据日结","门窗上锁"],
 "周清":["肉类海鲜盘点","供应商价格核对","菜单销量复盘","排班表发布","设备保养","卫生死角清理"],
 "月清":["全仓盘点","成本三条线核算","员工考核","证件到期检查","菜单汰换","目标复盘"]});
document.addEventListener("change",function(e){
 var cb=e.target.closest&&e.target.closest("[data-opscheck]");if(!cb)return;
 var o=__fsL107232.O();o._done=o._done||{};o._done[cb.getAttribute("data-opscheck")]=cb.checked;save();render()},true);
void((document).addEventListener(("click"),__fsp107273(__fsL107232),(true)));
__fsL107232._opsRender=(render);
void((render = __fsp107277(__fsL107232)));
}
(function (){var __fsL107232={__this:this,__args:arguments};var __hs=[__fsc107272,__fsc107286];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107232);if(__o&&__o.__r)return __o.v}})();


/* 五家对比补全：收钱吧/跃臣/惠管家/富掌柜/天财商龙 */
function __fsc107289(__fsL107287){
__fsL107287.h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label><input id="g3-nfc" type="checkbox" '+(__fsL107287.c.nfcOn?"checked":"")+'> 碰一碰点单（NFC桌贴，需硬件）</label>'
   +'<label>牌号方式<select id="g3-cardmode"><option value="auto"'+(__fsL107287.c.cardMode==="auto"?" selected":"")+'>自动牌号</option><option value="manual"'+(__fsL107287.c.cardMode==="manual"?" selected":"")+'>手输牌号</option></select></label>'
   +'<label>牌号起始<input id="g3-cardstart" type="number" value="'+__fsL107287.c.cardStart+'"></label>'
   +'<button class="btn pri big" data-gap3act="nfc-save">保存</button></div>'
   +'<p>桌贴内容：扫码点餐链接+桌号，碰一碰与扫码同一入口；NFC硬件未接通时扫码照常。</p>';
}
function __fsc107291(__fsL107287){
__fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="g3-rv-plat"><option>美团</option><option>大众点评</option><option>抖音</option><option>饿了么</option><option>店内</option></select>'
   +__fsL107287.__up.inp("g3-rv-star","星级1-5","number")+__fsL107287.__up.inp("g3-rv-text","评价内容")+__fsL107287.__up.inp("g3-rv-reply","回复")
   +'<button class="btn pri" data-gap3act="add" data-k="reviews">登记评价</button></div>'
   +__fsL107287.__up.tbl(["时间","平台","星级","评价","回复",""],__fsL107287.g.reviews.map(function(x,i){
    return __fsL107287.__up.row([esc(x.date),esc(x.plat),'<b style="color:'+(x.star<=2?"red":"inherit")+'">'+x.star+'星</b>',esc(x.text),esc(x.reply||"未回复"),__fsL107287.__up.del("reviews",i)])}).join(""))
   +'<p>差评（≤2星）'+__fsL107287.g.reviews.filter(function(x){return x.star<=2}).length+' 条，未回复 '+__fsL107287.g.reviews.filter(function(x){return !x.reply}).length+' 条。平台未授权 · 手工登记</p>';
}
function __fsc107293(__fsL107287){
__fsL107287.bills=((S.bills||[]).filter(function(b){return !b.voided
   &&(+b.paid||+b.payable||+b.total||+b.amount||0)>0}));
__fsL107287.tot=(__fsL107287.bills.reduce(function(a,b){return a+(+b.paid||+b.payable||+b.total||+b.amount||0)},0));
__fsL107287.avg=(__fsL107287.bills.length?__fsL107287.tot/__fsL107287.bills.length:100);
if(!(__fsL107287.avg>0))__fsL107287.avg=100;
__fsL107287.tiers=([2,3,5,8,10].map(function(m){var amt=Math.max(m*25,Math.round(__fsL107287.avg*m/10)*10);return __fsL107287.__up.row(["充"+amt,"送"+Math.round(amt*0.1),"约"+m+"次消费","客单"+__fsL107287.avg.toFixed(0)+"×"+m])}).join(""));
__fsL107287.h+='<p>按本店客单价 '+__fsL107287.avg.toFixed(2)+'（'+__fsL107287.bills.length+'单）智能推荐储值档位：</p>'
   +__fsL107287.__up.tbl(["储值档位","赠送","覆盖","依据"],__fsL107287.tiers);
}
function __fsc107295(__fsL107287){
if(__fsL107287.__up.tab3==="swap"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107287.__up.inp("g3-sw-combo","套餐名")+__fsL107287.__up.inp("g3-sw-from","原子品")+__fsL107287.__up.inp("g3-sw-to","可换子品")
   +'<select id="g3-sw-mode"><option>可选更换</option><option>强制更换</option></select>'+__fsL107287.__up.inp("g3-sw-diff","差价","number")
   +'<button class="btn pri" data-gap3act="add" data-k="comboSwap">加更换规则</button></div>'
   +__fsL107287.__up.tbl(["套餐","原子品","可换","方式","差价",""],__fsL107287.g.comboSwap.map(function(x,i){
    return __fsL107287.__up.row([esc(x.combo),esc(x.from),esc(x.to),esc(x.mode),""+x.diff,__fsL107287.__up.del("comboSwap",i)])}).join(""));
 }else if(__fsL107287.__up.tab3==="push"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107287.__up.inp("g3-pl-dish","菜品")
   +'<select id="g3-pl-type"><option>主推</option><option>锁定不可退</option><option>限量推</option></select>'+__fsL107287.__up.inp("g3-pl-note","说明")
   +'<button class="btn pri" data-gap3act="add" data-k="pushLock">登记</button></div>'
   +__fsL107287.__up.tbl(["菜品","类型","说明",""],__fsL107287.g.pushLock.map(function(x,i){
    return __fsL107287.__up.row([esc(x.dish),esc(x.type),esc(x.note),__fsL107287.__up.del("pushLock",i)])}).join(""));
 }else if(__fsL107287.__up.tab3==="tag"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107287.__up.inp("g3-tg-name","商品")+__fsL107287.__up.inp("g3-tg-price","价签价","number")+__fsL107287.__up.inp("g3-tg-code","价签编号")
   +'<button class="btn pri" data-gap3act="add" data-k="priceTags">登记价签</button></div>'
   +__fsL107287.__up.tbl(["商品","价签价","编号",""],__fsL107287.g.priceTags.map(function(x,i){
    return __fsL107287.__up.row([esc(x.name),""+x.price,esc(x.code),__fsL107287.__up.del("priceTags",i)])}).join(""))
   +'<p>改价后重新登记同步价签；电子价签硬件未接通时按此表核对纸质价签。</p>';
 }else if(__fsL107287.__up.tab3==="fresh"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107287.__up.inp("g3-fr-name","生鲜商品")
   +'<select id="g3-fr-grade"><option>特级</option><option>一级</option><option>二级</option><option>日清特价</option></select>'
   +__fsL107287.__up.inp("g3-fr-price","等级价/斤","number")+__fsL107287.__up.inp("g3-fr-src","产地/供应商")+__fsL107287.__up.inp("g3-fr-code","溯源码")
   +'<button class="btn pri" data-gap3act="add" data-k="freshGrade">登记分级</button></div>'
   +__fsL107287.__up.tbl(["商品","等级","价/斤","产地/供应商","溯源码",""],__fsL107287.g.freshGrade.map(function(x,i){
    return __fsL107287.__up.row([esc(x.name),esc(x.grade),""+x.price,esc(x.src),esc(x.code),__fsL107287.__up.del("freshGrade",i)])}).join(""));
 }else if(__fsL107287.__up.tab3==="stall"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107287.__up.inp("g3-st-name","档口/商户")+__fsL107287.__up.inp("g3-st-amt","今日营业额","number")+__fsL107287.__up.inp("g3-st-rate","分账比例%","number")
   +'<button class="btn pri" data-gap3act="add" data-k="stalls">登记档口</button></div>'
   +__fsL107287.__up.tbl(["档口","营业额","分账比例","应分账","管理方留存",""],__fsL107287.g.stalls.map(function(x,i){
    var share=x.amt*x.rate/100;return __fsL107287.__up.row([esc(x.name),""+x.amt,x.rate+"%",""+share.toFixed(2),""+(x.amt-share).toFixed(2),__fsL107287.__up.del("stalls",i)])}).join(""))
   +'<p>营业额合计 '+__fsL107287.g.stalls.reduce(function(a,x){return a+x.amt},0).toFixed(2)+'，统一收银后按比例分账。</p>';
 }else if(__fsL107287.__up.tab3==="promo"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107287.__up.inp("g3-pr-name","推广员")+__fsL107287.__up.inp("g3-pr-cust","带来客户数","number")+__fsL107287.__up.inp("g3-pr-amt","带来消费","number")+__fsL107287.__up.inp("g3-pr-rate","佣金%","number")
   +'<button class="btn pri" data-gap3act="add" data-k="promoters">登记推广</button></div>'
   +__fsL107287.__up.tbl(["推广员","客户数","消费","佣金%","应发佣金",""],__fsL107287.g.promoters.map(function(x,i){
    return __fsL107287.__up.row([esc(x.name),x.cust,""+x.amt,x.rate+"%",""+(x.amt*x.rate/100).toFixed(2),__fsL107287.__up.del("promoters",i)])}).join(""));
 }else if(__fsL107287.__up.tab3==="report"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107287.__up.inp("g3-so-stall","档口")+__fsL107287.__up.inp("g3-so-item","报货原料")+__fsL107287.__up.inp("g3-so-qty","数量","number")+__fsL107287.__up.inp("g3-so-cost","成本","number")+__fsL107287.__up.inp("g3-so-sales","档口销售额","number")
   +'<button class="btn pri" data-gap3act="add" data-k="stallOrders">登记报货</button></div>'
   +__fsL107287.__up.tbl(["日期","档口","原料","数量","成本","销售额","毛利率",""],__fsL107287.g.stallOrders.map(function(x,i){
    var m=x.sales?((x.sales-x.cost)/x.sales*100).toFixed(1)+"%":"-";
    return __fsL107287.__up.row([esc(x.date),esc(x.stall),esc(x.item),x.qty,""+x.cost,""+x.sales,m,__fsL107287.__up.del("stallOrders",i)])}).join(""));
 }else if(__fsL107287.__up.tab3==="voucher"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn pri big" data-gap3act="voucher" data-v="kingdee">导出金蝶凭证CSV</button>'
   +'<button class="btn big" data-gap3act="voucher" data-v="yonyou">导出用友凭证CSV</button></div>'
   +'<p>按账单导出日期/摘要/借方/贷方/金额，导入财务软件记账。</p>';
 }else if(__fsL107287.__up.tab3==="banquet"){
  __fsL107287.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107287.__up.inp("g3-bq-name","宴会/主办方")+__fsL107287.__up.inp("g3-bq-tables","桌数","number")+__fsL107287.__up.inp("g3-bq-amt","总金额","number")
   +'<select id="g3-bq-mode"><option>分桌结算</option><option>合并结算</option></select>'
   +'<button class="btn pri" data-gap3act="add" data-k="banquetSplit">登记宴会</button></div>'
   +__fsL107287.__up.tbl(["宴会","桌数","总金额","每桌均摊","结算方式",""],__fsL107287.g.banquetSplit.map(function(x,i){
    return __fsL107287.__up.row([esc(x.name),x.tables,""+x.amt,""+(x.tables?(x.amt/x.tables).toFixed(2):0),esc(x.mode),__fsL107287.__up.del("banquetSplit",i)])}).join(""));
 }
}
function __fsc107297(__fsL107287){
if(__fsL107287.__up.tab3==="stored"){var __fso107294=__fsc107293(__fsL107287);if(__fso107294&&(__fso107294.__r||__fso107294.__b||__fso107294.__c))return __fso107294;}else{var __fso107296=__fsc107295(__fsL107287);if(__fso107296&&(__fso107296.__r||__fso107296.__b||__fso107296.__c))return __fso107296;}
}
function __fsc107299(__fsL107287){
if(__fsL107287.__up.tab3==="review"){var __fso107292=__fsc107291(__fsL107287);if(__fso107292&&(__fso107292.__r||__fso107292.__b||__fso107292.__c))return __fso107292;}else{var __fso107298=__fsc107297(__fsL107287);if(__fso107298&&(__fso107298.__r||__fso107298.__b||__fso107298.__c))return __fso107298;}
}
function __fsc107301(__fsL107287){
__fsL107287.g=(__fsL107287.__up.G3());__fsL107287.c=(__fsL107287.g.cfg);
__fsL107287.tabs=([["nfc","碰一碰·牌号"],["review","评价统一回复"],["stored","储值方案推荐"],["swap","套餐子品更换"],["push","品项推锁"],["tag","电子价签"],["fresh","生鲜分级·溯源"],["stall","多商户美食城"],["promo","推广员裂变"],["report","档口报货·毛利"],["voucher","财务凭证导出"],["banquet","宴会分桌结算"]]);
__fsL107287._only=(__fsL107287.only&&__fsL107287.only.length?__fsL107287.only:null);__fsL107287._savedTab=(__fsL107287.__up.tab3);
if(__fsL107287._only){__fsL107287.tabs=__fsL107287.tabs.filter(function(t){return __fsL107287._only.indexOf(t[0])>=0});if(__fsL107287._only.indexOf(__fsL107287.__up.tab3)<0)__fsL107287.__up.tab3=__fsL107287._only[0]}
__fsL107287.h=('<div class="card" id="gap3Panel'+(__fsL107287._only?"-"+__fsL107287.__up.tab3:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(__fsL107287._only?__fsL107287.tabs.map(function(t){return t[1]}).join(" · "):"五家补全")+'</b></div>'
  +(__fsL107287._only&&__fsL107287.tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+__fsL107287.tabs.map(function(t){
   return '<button class="btn'+(__fsL107287.__up.tab3===t[0]?" pri":"")+'" data-gap3act="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>'));
}
function __fsc107302(__fsL107287){
if(__fsL107287.__up.tab3==="nfc"){var __fso107290=__fsc107289(__fsL107287);if(__fso107290&&(__fso107290.__r||__fso107290.__b||__fso107290.__c))return __fso107290;}else{var __fso107300=__fsc107299(__fsL107287);if(__fso107300&&(__fso107300.__r||__fso107300.__b||__fso107300.__c))return __fso107300;}
__fsL107287._out=(__fsL107287.h+"</div>");
__fsL107287.__up.tab3=__fsL107287._savedTab;
return {__r:1,v:(__fsL107287._out)};
}
function __fsd107288(Lup,__this,__args,only){var __fsL107287={__up:Lup,__this:__this,__args:__args};__fsL107287.only=only;var __hs=[__fsc107301,__fsc107302];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107287);if(__o&&__o.__r)return __o.v}}
function __fsc107303(__fsL107287){
__fsL107287.G3=function G3(){if(!S.gap3)S.gap3={};var g=S.gap3;
 ["reviews","comboSwap","pushLock","priceTags","freshGrade","stalls","promoters","stallOrders","banquetSplit"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.cfg=g.cfg||{nfcOn:false,cardMode:"auto",cardStart:1};return g};
__fsL107287.gv=function gv(id){var e=document.getElementById(id);return e?e.value.trim():""};
__fsL107287.gn=function gn(id){return parseFloat(__fsL107287.gv(id))||0};
__fsL107287.row=function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"};
__fsL107287.tbl=function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||__fsL107287.row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"};
__fsL107287.del=function del(k,i){return '<button class="btn mini danger" data-gap3act="del" data-k="'+k+'" data-i="'+i+'">删</button>'};
__fsL107287.inp=function inp(id,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" style="min-height:44px">'};
__fsL107287.html3=function html3(only){return __fsd107288(__fsL107287,this,arguments,only)};
}
function __fsc107306(__fsL107287){
__fsL107287.el=(__fsL107287.e.target.closest("[data-gap3act]"));
if(!__fsL107287.el)return {__r:1,v:undefined};
__fsL107287.e.stopPropagation();
__fsL107287.act=(__fsL107287.el.getAttribute("data-gap3act"));__fsL107287.g=(__fsL107287.__up.G3());__fsL107287.now=(new Date().toLocaleString("zh-CN",{hour12:false}));__fsL107287.today=(new Date().toISOString().slice(0,10));
if(__fsL107287.act==="tab"){__fsL107287.__up.tab3=__fsL107287.el.getAttribute("data-v");render();return {__r:1,v:undefined};}
if(__fsL107287.act==="del"){__fsL107287.g[__fsL107287.el.getAttribute("data-k")].splice(+__fsL107287.el.getAttribute("data-i"),1);save();render();return {__r:1,v:undefined};}
if(__fsL107287.act==="nfc-save"){__fsL107287.g.cfg.nfcOn=document.getElementById("g3-nfc").checked;__fsL107287.g.cfg.cardMode=__fsL107287.__up.gv("g3-cardmode");__fsL107287.g.cfg.cardStart=Math.max(1,__fsL107287.__up.gn("g3-cardstart"));save();toast("已保存");return {__r:1,v:undefined};}
if(__fsL107287.act==="voucher"){
  __fsL107287.fmt=(__fsL107287.el.getAttribute("data-v"));__fsL107287.lines=([__fsL107287.fmt==="kingdee"?"日期,凭证字,摘要,科目,借方,贷方":"日期,摘要,科目编码,借方金额,贷方金额"]);
  (S.bills||[]).slice(-500).forEach(function(b){
   var d=(b.date||b.time||__fsL107287.today).toString().slice(0,10),amt=(+b.total||+b.amount||0).toFixed(2);
   if(__fsL107287.fmt==="kingdee"){__fsL107287.lines.push(d+",记,营业收入,1001,"+amt+",");__fsL107287.lines.push(d+",记,营业收入,6001,,"+amt)}
   else{__fsL107287.lines.push(d+",营业收入,1001,"+amt+",");__fsL107287.lines.push(d+",营业收入,6001,,"+amt)}});
  __fsL107287.blob=(new Blob(["\ufeff"+__fsL107287.lines.join("\n")],{type:"text/csv"}));
  __fsL107287.a=(document.createElement("a"));__fsL107287.a.href=URL.createObjectURL(__fsL107287.blob);__fsL107287.a.download=(__fsL107287.fmt==="kingdee"?"金蝶凭证":"用友凭证")+".csv";__fsL107287.a.click();
  toast("凭证已导出");return {__r:1,v:undefined};}
}
function __fsc107307(__fsL107287){
if(__fsL107287.act==="add"){__fsL107287.k=(__fsL107287.el.getAttribute("data-k"));__fsL107287.rec=({date:__fsL107287.now});
  if(__fsL107287.k==="reviews")__fsL107287.rec={date:__fsL107287.now,plat:__fsL107287.__up.gv("g3-rv-plat"),star:Math.min(5,Math.max(1,__fsL107287.__up.gn("g3-rv-star")||5)),text:__fsL107287.__up.gv("g3-rv-text"),reply:__fsL107287.__up.gv("g3-rv-reply")};
  else if(__fsL107287.k==="comboSwap")__fsL107287.rec={combo:__fsL107287.__up.gv("g3-sw-combo"),from:__fsL107287.__up.gv("g3-sw-from"),to:__fsL107287.__up.gv("g3-sw-to"),mode:__fsL107287.__up.gv("g3-sw-mode"),diff:__fsL107287.__up.gn("g3-sw-diff")};
  else if(__fsL107287.k==="pushLock")__fsL107287.rec={dish:__fsL107287.__up.gv("g3-pl-dish"),type:__fsL107287.__up.gv("g3-pl-type"),note:__fsL107287.__up.gv("g3-pl-note")};
  else if(__fsL107287.k==="priceTags")__fsL107287.rec={name:__fsL107287.__up.gv("g3-tg-name"),price:__fsL107287.__up.gn("g3-tg-price"),code:__fsL107287.__up.gv("g3-tg-code")};
  else if(__fsL107287.k==="freshGrade")__fsL107287.rec={name:__fsL107287.__up.gv("g3-fr-name"),grade:__fsL107287.__up.gv("g3-fr-grade"),price:__fsL107287.__up.gn("g3-fr-price"),src:__fsL107287.__up.gv("g3-fr-src"),code:__fsL107287.__up.gv("g3-fr-code")};
  else if(__fsL107287.k==="stalls")__fsL107287.rec={name:__fsL107287.__up.gv("g3-st-name"),amt:__fsL107287.__up.gn("g3-st-amt"),rate:Math.min(100,__fsL107287.__up.gn("g3-st-rate"))};
  else if(__fsL107287.k==="promoters")__fsL107287.rec={name:__fsL107287.__up.gv("g3-pr-name"),cust:__fsL107287.__up.gn("g3-pr-cust"),amt:__fsL107287.__up.gn("g3-pr-amt"),rate:Math.min(100,__fsL107287.__up.gn("g3-pr-rate"))};
  else if(__fsL107287.k==="stallOrders")__fsL107287.rec={date:__fsL107287.today,stall:__fsL107287.__up.gv("g3-so-stall"),item:__fsL107287.__up.gv("g3-so-item"),qty:__fsL107287.__up.gn("g3-so-qty"),cost:__fsL107287.__up.gn("g3-so-cost"),sales:__fsL107287.__up.gn("g3-so-sales")};
  else if(__fsL107287.k==="banquetSplit")__fsL107287.rec={name:__fsL107287.__up.gv("g3-bq-name"),tables:__fsL107287.__up.gn("g3-bq-tables"),amt:__fsL107287.__up.gn("g3-bq-amt"),mode:__fsL107287.__up.gv("g3-bq-mode")};
  __fsL107287.g[__fsL107287.k].unshift(__fsL107287.rec);save();render();toast("已登记");return {__r:1,v:undefined};}
}
function __fsd107305(Lup,__this,__args,e){var __fsL107287={__up:Lup,__this:__this,__args:__args};__fsL107287.e=e;var __hs=[__fsc107306,__fsc107307];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107287);if(__o&&__o.__r)return __o.v}}
function __fsp107304(__fsL107287){return (function (e){return __fsd107305(__fsL107287,this,arguments,e)})}
function __fsc107312(__fsL107287){
if(view==="reserve"&&__fsL107287.k==="banquet"&&typeof salesMgrLockedMe==="function"&&salesMgrLockedMe())return {__r:1,v:undefined};
if(view==="reserve"&&__fsL107287.k==="banquet"&&(window._resGroupOpen||"日常预订")!=="宴会管理")return {__r:1,v:undefined};
if(view==="stock"&&({fresh:"库存管理",report:"报表分析"})[__fsL107287.k]
    &&window.stockCatNow&&stockCatNow()!==({fresh:"库存管理",report:"报表分析"})[__fsL107287.k])return {__r:1,v:undefined};
}
function __fsc107313(__fsL107287){
if(__fsL107287.__up._map[__fsL107287.k]===view&&!document.getElementById("gap3Panel-"+__fsL107287.k)){__fsL107287._rep=(__fsL107287.__up.v.querySelector('[id^="repSec-"]'));if(__fsL107287._rep)__fsL107287._rep.insertAdjacentHTML("beforebegin",__fsL107287.__up.__up.html3([__fsL107287.k]));else __fsL107287.__up.v.insertAdjacentHTML("beforeend",__fsL107287.__up.__up.html3([__fsL107287.k]))}
}
function __fsd107311(Lup,__this,__args,k){var __fsL107287={__up:Lup,__this:__this,__args:__args};__fsL107287.k=k;var __hs=[__fsc107312,__fsc107313];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107287);if(__o&&__o.__r)return __o.v}}
function __fsp107310(__fsL107287){return (function (k){return __fsd107311(__fsL107287,this,arguments,k)})}
function __fsc107314(__fsL107287){
void((Object.keys(__fsL107287._map)).forEach(__fsp107310(__fsL107287)));
}
function __fsc107316(__fsL107287){
__fsL107287._map=({nfc:"devices",review:"service",stored:"members",swap:"store",push:"store",tag:"devices",fresh:"stock",stall:"group",promo:"marketing",report:"stock",voucher:"finance",banquet:"reserve"});
__fsL107287.v=(document.getElementById("view"));
if(__fsL107287.v){var __fso107315=__fsc107314(__fsL107287);if(__fso107315&&(__fso107315.__r||__fso107315.__b||__fso107315.__c))return __fso107315;}
}
function __fsc107318(__fsL107287){
if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){var __fso107317=__fsc107316(__fsL107287);if(__fso107317&&(__fso107317.__r||__fso107317.__b||__fso107317.__c))return __fso107317;}
if(window._gapPlace)_gapPlace()
}
function __fsc107322(__fsL107287){
__fsL107287.__up._g3Render();
try{var __fso107319=__fsc107318(__fsL107287);if(__fso107319&&(__fso107319.__r||__fso107319.__b||__fso107319.__c))return __fso107319;}catch(__fse107320){__fsL107287.e=__fse107320;var __fso107321=undefined(__fsL107287);if(__fso107321&&(__fso107321.__r||__fso107321.__b||__fso107321.__c))return __fso107321;}
}
function __fsd107309(Lup,__this,__args){var __fsL107287={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc107322];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107287);if(__o&&__o.__r)return __o.v}}
function __fsp107308(__fsL107287){return (function (){return __fsd107309(__fsL107287,this,arguments)})}
function __fsc107323(__fsL107287){
__fsL107287.tab3=("nfc");
void((document).addEventListener(("click"),__fsp107304(__fsL107287),(true)));
__fsL107287._g3Render=(render);
void((render = __fsp107308(__fsL107287)));
}
(function (){var __fsL107287={__this:this,__args:arguments};var __hs=[__fsc107303,__fsc107323];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107287);if(__o&&__o.__r)return __o.v}})();


render();
refreshUpgradeBtn();
setTimeout(function(){checkUpgrade(function(){})},2500);


/* D P1-1: 已删自定义 wheel 拦截，左栏/主区/弹窗走原生滚动（overscroll-behavior 防串滚） */

/* 左菜单点击不滚动定位：点分类只换右边内容，位置保持不弹（罗夏 2026-12-20） */
(function(){document.addEventListener("click",function(e){
 return;
},true)})();

