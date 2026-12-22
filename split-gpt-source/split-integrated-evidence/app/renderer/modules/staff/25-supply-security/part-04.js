/* split-deep2: modules/staff/25-supply-security.js 第2109-2444行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */

/* 连锁+单店运营补全：开闭店SOP清单/成本三条线与盈亏平衡/备货par/排班建议/培训考核/督导整改闭环/选址测算/客诉闭环/菜单汰换/例会 */
(function(){
function O(){if(!S.ops)S.ops={};var o=S.ops;
 o.cfg=o.cfg||{rent:0,labor:0,food:0,otherFixed:0,area:0,staff:0,tables:0,target:0};
 ["checks","pars","shifts","trains","rectify","complaints","meetings","sites"].forEach(function(k){if(!Array.isArray(o[k]))o[k]=[]});
 return o}
var opsTab="daily";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"}
function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function del(k,i){return '<button class="btn mini danger" data-opsact="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type,val){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" value="'+esc(val==null?"":val)+'" style="min-height:44px">'}
function bills(){return (S.bills||[]).filter(function(b){return !b.voided})}
function rev(list){return list.reduce(function(a,b){return a+(+b.paid||+b.payable||0)},0)}
function todayStr(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
var SOP={
 "开店":["晨检健康证","冰箱冷柜温度登记","昨日留样处理","收货验收称重","备货到par量","桌台菜单桌码摆齐","收银备用金清点","打印机钱箱测试","沽清菜品更新","例会分工"],
 "闭店":["未结账桌台清零","现金缴款对账","交班签字","食材封存贴日期标签","报损登记","后厨清洗消毒","水电燃气关闭","明日订货下单","营业数据日结","门窗上锁"],
 "周清":["肉类海鲜盘点","供应商价格核对","菜单销量复盘","排班表发布","设备保养","卫生死角清理"],
 "月清":["全仓盘点","成本三条线核算","员工考核","证件到期检查","菜单汰换","目标复盘"]};
function opsHtml(only){
 var o=O(),c=o.cfg;
 var tabs=[["daily","开闭店清单"],["kpi","成本三条线"],["prep","备货备餐"],["shift","排班建议"],["train","培训考核"],["rectify","督导整改"],["site","选址测算"],["complaint","客诉处理"],["menu","菜单汰换"],["meeting","例会记录"]];
 var _only=only&&only.length?only:null,_savedTab=opsTab;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(opsTab)<0)opsTab=_only[0]}var h='<div class="card" id="opsPanel'+(_only?"-"+opsTab:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"连锁·单店运营")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(opsTab===t[0]?" pri":"")+'" data-opsact="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(opsTab==="daily"){
  var kind=o._kind||"开店",items=SOP[kind],done=o._done||{};
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">'+Object.keys(SOP).map(function(k){
    return '<button class="btn'+(kind===k?" pri":"")+'" data-opsact="kind" data-v="'+k+'">'+k+'</button>'}).join("")
   +inp("ops-sign","签字人")+'<button class="btn pri big" data-opsact="check-save">完成签字存档</button></div>'
   +items.map(function(it,i){return '<label style="display:flex;gap:10px;align-items:center;min-height:44px;font-size:16px"><input type="checkbox" data-opscheck="'+i+'" '+(done[i]?"checked":"")+' style="width:24px;height:24px">'+esc(it)+'</label>'}).join("")
   +'<p>已完成 '+items.filter(function(_,i){return done[i]}).length+' / '+items.length+'</p>'
   +tbl(["日期","类型","完成","签字人",""],o.checks.map(function(x,i){return row([esc(x.date),esc(x.kind),x.done+"/"+x.total,esc(x.sign),del("checks",i)])}).join(""));
 }else if(opsTab==="kpi"){
  var now=todayStr(),mon=now.slice(0,7);
  var mRev=rev(bills().filter(function(b){return String(b.date||b.bizDate||"").slice(0,7)===mon}));
  var tBills=bills().filter(function(b){return String(b.date||b.bizDate||"")===now});
  var tRev=rev(tBills);
  function pct(x){return mRev>0?(x/mRev*100).toFixed(1)+"%":"—"}
  var sumPct=mRev>0?((c.food+c.labor+c.rent)/mRev*100):0;
  var foodPct=mRev>0?c.food/mRev:0.38;
  var beDaily=(c.rent+c.labor+c.otherFixed)>0?((c.rent+c.labor+c.otherFixed)/30/Math.max(0.05,1-foodPct)):0;
  h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label>月房租<input id="ops-rent" type="number" value="'+c.rent+'"></label>'
   +'<label>月人工<input id="ops-labor" type="number" value="'+c.labor+'"></label>'
   +'<label>月食材成本<input id="ops-food" type="number" value="'+c.food+'"></label>'
   +'<label>月其他固定<input id="ops-fixed" type="number" value="'+c.otherFixed+'"></label>'
   +'<label>面积㎡<input id="ops-area" type="number" value="'+c.area+'"></label>'
   +'<label>员工人数<input id="ops-staff" type="number" value="'+c.staff+'"></label>'
   +'<label>桌数<input id="ops-tables" type="number" value="'+c.tables+'"></label>'
   +'<label>月目标营业额<input id="ops-target" type="number" value="'+c.target+'"></label>'
   +'<button class="btn pri big" data-opsact="kpi-save">保存</button></div>'
   +tbl(["指标","数值","参考线"],[
    row(["本月营业额",""+mRev.toFixed(2),""]),
    row(["今日营业额",""+tRev.toFixed(2),""]),
    row(["食材占比",pct(c.food),"35%–40%"]),
    row(["人工占比",pct(c.labor),"20%–25%"]),
    row(["房租占比",pct(c.rent),"10%–15%"]),
    row(["三项合计",mRev>0?sumPct.toFixed(1)+"%":"—",sumPct>75?'<b style="color:red">超75%危险</b>':"≤75%"]),
    row(["盈亏平衡日营业额",beDaily?""+beDaily.toFixed(0):"—","低于此数亏钱"]),
    row(["今日人效",c.staff>0?""+(tRev/c.staff).toFixed(0)+"/人":"—",""]),
    row(["月坪效",c.area>0?""+(mRev/c.area).toFixed(0)+"/㎡":"—",""]),
    row(["今日翻台",c.tables>0?(tBills.length/c.tables).toFixed(2)+"轮":"—",""]),
    row(["月目标进度",c.target>0?(mRev/c.target*100).toFixed(1)+"%":"—",""])
   ].join(""));
 }else if(opsTab==="prep"){
  var wd=new Date().getDay(),same={};
  bills().forEach(function(b){var d=new Date(b.date||b.bizDate);if(isNaN(d)||d.getDay()!==wd)return;
   (b.items||[]).forEach(function(it){if(it.status==="returned")return;same[it.name]=(same[it.name]||0)+(+it.qty||1)})});
  var top=Object.keys(same).sort(function(a,b){return same[b]-same[a]}).slice(0,15);
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-par-item","备货品")+inp("ops-par-qty","par量(开餐前备齐)","number")+inp("ops-par-on","现有量","number")
   +'<button class="btn pri" data-opsact="add" data-k="pars">加备货项</button></div>'
   +tbl(["备货品","par量","现有","还需备",""],o.pars.map(function(x,i){
     return row([esc(x.item),x.par,x.on,'<b>'+Math.max(0,x.par-x.on)+'</b>',del("pars",i)])}).join(""))
   +'<h3 style="margin:14px 0 8px">同星期历史销量（备货参考）</h3>'
   +tbl(["菜品","历史同星期总销量"],top.map(function(n){return row([esc(n),same[n]])}).join(""));
 }else if(opsTab==="shift"){
  var hours={};bills().forEach(function(b){var hh=parseInt(String(b.time||"").slice(0,2),10);if(!isNaN(hh))hours[hh]=(hours[hh]||0)+1});
  var maxH=Math.max.apply(null,Object.keys(hours).map(function(k){return hours[k]}).concat([1]));
  h+=tbl(["时段","历史单量","建议在岗(约)"],Object.keys(hours).sort(function(a,b){return a-b}).map(function(hh){
     return row([hh+":00",hours[hh],Math.max(1,Math.round(hours[hh]/maxH*6))+"人"])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("ops-sh-name","员工")+inp("ops-sh-when","班次(如周一早班9-15)")
   +'<button class="btn pri" data-opsact="add" data-k="shifts">排班登记</button></div>'
   +'<p style="margin:10px 0 6px">已登记排班 <b>'+o.shifts.length+'</b> 条 · 涉及员工 <b>'
   +Object.keys(o.shifts.reduce(function(a,x){a[x.name]=1;return a},{})).length+'</b> 人</p>'
   +tbl(["员工","班次",""],o.shifts.map(function(x,i){return row([esc(x.name),esc(x.when),del("shifts",i)])}).join(""));
 }else if(opsTab==="train"){
  var _tr=o.trains,_trPass=_tr.filter(function(x){return x.score>=80}).length;
  var _trAvg=_tr.length?(_tr.reduce(function(a,x){return a+(+x.score||0)},0)/_tr.length):0;
  h+='<div class="row" style="gap:18px;flex-wrap:wrap;margin-bottom:10px">'
   +'<span>考核记录 <b>'+_tr.length+'</b> 条</span>'
   +'<span>平均分 <b>'+(_tr.length?_trAvg.toFixed(1):"—")+'</b></span>'
   +'<span>通过 <b>'+_trPass+'</b> 人次</span>'
   +'<span>通过率 <b>'+(_tr.length?Math.round(_trPass/_tr.length*100)+"%":"—")+'</b></span></div>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-tr-name","员工")+inp("ops-tr-item","培训/考核项")+inp("ops-tr-master","师傅/考官")+inp("ops-tr-score","分数","number")
   +'<button class="btn pri" data-opsact="add" data-k="trains">登记考核</button></div>'
   +tbl(["日期","员工","项目","师傅","分数","结果",""],o.trains.map(function(x,i){
     return row([esc(x.date),esc(x.name),esc(x.item),esc(x.master),x.score,x.score>=80?'<b style="color:green">通过可上岗</b>':'<b style="color:red">未通过</b>',del("trains",i)])}).join(""));
 }else if(opsTab==="rectify"){
  var today=new Date();today.setHours(0,0,0,0);
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-re-store","门店/区域")+inp("ops-re-issue","问题(巡店/神秘顾客)")+inp("ops-re-by","责任人")+inp("ops-re-due","整改期限","date")
   +'<button class="btn pri" data-opsact="add" data-k="rectify">登记整改</button></div>'
   +tbl(["门店/区域","问题","责任人","期限","状态","操作"],o.rectify.map(function(x,i){
     var over=x.st!=="已复查"&&x.due&&new Date(x.due)<today;
     return row([esc(x.store),esc(x.issue),esc(x.by),esc(x.due),
      '<b style="color:'+(over?"red":x.st==="已复查"?"green":"#c47f00")+'">'+esc(x.st)+(over?"·已逾期":"")+'</b>',
      '<button class="btn mini" data-opsact="rectify-next" data-i="'+i+'">推进状态</button>'+del("rectify",i)])}).join(""));
 }else if(opsTab==="site"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-si-name","候选铺位")+inp("ops-si-rent","月租","number")+inp("ops-si-area","面积㎡","number")
   +inp("ops-si-invest","总投资","number")+inp("ops-si-daily","预估日营业额","number")+inp("ops-si-foodpct","食材占比%","number")+inp("ops-si-laborpct","人工占比%","number")
   +'<button class="btn pri" data-opsact="add" data-k="sites">测算登记</button></div>'
   +tbl(["铺位","月租","房租占比","预估月利润","回本周期",""],o.sites.map(function(x,i){
     var mRev=x.daily*30,profit=mRev*(1-x.foodpct/100-x.laborpct/100)-x.rent;
     var rentPct=mRev>0?x.rent/mRev*100:0;
     return row([esc(x.name),""+x.rent,'<b style="color:'+(rentPct>15?"red":"inherit")+'">'+rentPct.toFixed(1)+'%</b>',
      '<b style="color:'+(profit<0?"red":"green")+'">'+profit.toFixed(0)+'</b>',
      profit>0?(x.invest/profit).toFixed(1)+"个月":"不回本",del("sites",i)])}).join(""));
 }else if(opsTab==="complaint"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-co-guest","客人/桌号")+inp("ops-co-issue","投诉内容")+inp("ops-co-handle","处理方式")+inp("ops-co-comp","补偿金额","number")
   +'<button class="btn pri" data-opsact="add" data-k="complaints">登记客诉</button></div>'
   +tbl(["时间","客人/桌号","投诉","处理","补偿","状态","操作"],o.complaints.map(function(x,i){
     return row([esc(x.date),esc(x.guest),esc(x.issue),esc(x.handle),""+x.comp,esc(x.st),
      '<button class="btn mini" data-opsact="complaint-done" data-i="'+i+'">已解决</button>'+del("complaints",i)])}).join(""))
   +'<p>客诉补偿合计 '+o.complaints.reduce(function(a,x){return a+(+x.comp||0)},0).toFixed(2)+'</p>';
 }else if(opsTab==="menu"){
  var cut=Date.now()-30*864e5,stat={};
  bills().forEach(function(b){var t=new Date(b.date||b.bizDate).getTime();if(isNaN(t)||t<cut)return;
   (b.items||[]).forEach(function(it){if(it.status==="returned")return;
    var s=stat[it.name]=stat[it.name]||{qty:0,amt:0};s.qty+=(+it.qty||1);s.amt+=(+it.qty||1)*(+it.price||0)})});
  var names=Object.keys(stat).sort(function(a,b){return stat[b].qty-stat[a].qty});
  h+=tbl(["菜品","近30天销量","销售额","建议"],names.map(function(n,i){
    var sug=i<Math.ceil(names.length/3)?"引流/主推":i>=names.length-Math.ceil(names.length/3)?'<b style="color:#c47f00">考虑淘汰/改配方</b>':"保留";
    return row([esc(n),stat[n].qty,""+stat[n].amt.toFixed(0),sug])}).join(""));
 }else if(opsTab==="meeting"){
  var _meMon=todayStr().slice(0,7);
  var _meThis=o.meetings.filter(function(x){return String(x.date||"").slice(0,7)===_meMon}).length;
  h+='<div class="row" style="gap:18px;flex-wrap:wrap;margin-bottom:10px">'
   +'<span>本月例会 <b>'+_meThis+'</b> 次</span>'
   +'<span>累计记录 <b>'+o.meetings.length+'</b> 条</span>'
   +'<span>最近一次 <b>'+esc((o.meetings[0]||{}).date||"—")+'</b></span></div>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("ops-me-topic","例会主题")+inp("ops-me-note","决定/待办")+inp("ops-me-by","负责人")
   +'<button class="btn pri" data-opsact="add" data-k="meetings">登记例会</button></div>'
   +tbl(["日期","主题","决定/待办","负责人",""],o.meetings.map(function(x,i){
     return row([esc(x.date),esc(x.topic),esc(x.note),esc(x.by),del("meetings",i)])}).join(""));
 }
 var _out=h+"</div>";opsTab=_savedTab;return _out;}
document.addEventListener("change",function(e){
 var cb=e.target.closest&&e.target.closest("[data-opscheck]");if(!cb)return;
 var o=O();o._done=o._done||{};o._done[cb.getAttribute("data-opscheck")]=cb.checked;save();render()},true);
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-opsact]");if(!el)return;
 var act=el.getAttribute("data-opsact"),o=O(),now=new Date().toLocaleString("zh-CN",{hour12:false});
 if(act==="tab"){opsTab=el.getAttribute("data-v");render();return}
 if(act==="kind"){o._kind=el.getAttribute("data-v");o._done={};save();render();return}
 if(act==="del"){o[el.getAttribute("data-k")].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="check-save"){var kind=o._kind||"开店",items=SOP[kind],done=o._done||{};
  var n=items.filter(function(_,i){return done[i]}).length;
  if(n<items.length&&!confirm(kind+"清单还有"+(items.length-n)+"项没做完，确定存档？"))return;
  o.checks.unshift({date:todayStr(),kind:kind,done:n,total:items.length,sign:gv("ops-sign")});
  o._done={};save();render();toast(kind+"清单已存档");return}
 if(act==="kpi-save"){o.cfg={rent:gn("ops-rent"),labor:gn("ops-labor"),food:gn("ops-food"),otherFixed:gn("ops-fixed"),
  area:gn("ops-area"),staff:gn("ops-staff"),tables:gn("ops-tables"),target:gn("ops-target")};
  save();render();toast("已保存");return}
 if(act==="rectify-next"){var x=o.rectify[+el.getAttribute("data-i")];
  x.st=x.st==="待整改"?"已整改":x.st==="已整改"?"已复查":"待整改";save();render();return}
 if(act==="complaint-done"){o.complaints[+el.getAttribute("data-i")].st="已解决";save();render();return}
 if(act==="add"){var k=el.getAttribute("data-k"),rec={date:now};
  if(k==="pars")rec={item:gv("ops-par-item"),par:gn("ops-par-qty"),on:gn("ops-par-on")};
  else if(k==="shifts")rec={name:gv("ops-sh-name"),when:gv("ops-sh-when")};
  else if(k==="trains")rec={date:todayStr(),name:gv("ops-tr-name"),item:gv("ops-tr-item"),master:gv("ops-tr-master"),score:gn("ops-tr-score")};
  else if(k==="rectify")rec={store:gv("ops-re-store"),issue:gv("ops-re-issue"),by:gv("ops-re-by"),due:gv("ops-re-due"),st:"待整改"};
  else if(k==="sites")rec={name:gv("ops-si-name"),rent:gn("ops-si-rent"),area:gn("ops-si-area"),invest:gn("ops-si-invest"),daily:gn("ops-si-daily"),foodpct:gn("ops-si-foodpct")||38,laborpct:gn("ops-si-laborpct")||22};
  else if(k==="complaints")rec={date:now,guest:gv("ops-co-guest"),issue:gv("ops-co-issue"),handle:gv("ops-co-handle"),comp:gn("ops-co-comp"),st:"处理中"};
  else if(k==="meetings")rec={date:todayStr(),topic:gv("ops-me-topic"),note:gv("ops-me-note"),by:gv("ops-me-by")};
  o[k].unshift(rec);save();render();toast("已登记");return}
},true);
var _opsRender=render;
render=function(){_opsRender();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={daily:"smart",kpi:"finance",prep:"stock",shift:"people",train:"people",rectify:"group",site:"group",complaint:"service",menu:"",meeting:"people"};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){
   if(view==="stock"&&k==="prep"&&window.stockCatNow&&stockCatNow()!=="库存管理")return;
   if(_map[k]===view&&!document.getElementById("opsPanel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",opsHtml([k]));else v.insertAdjacentHTML("beforeend",opsHtml([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();


/* 五家对比补全：收钱吧/跃臣/惠管家/富掌柜/天财商龙 */
(function(){
function G3(){if(!S.gap3)S.gap3={};var g=S.gap3;
 ["reviews","comboSwap","pushLock","priceTags","freshGrade","stalls","promoters","stallOrders","banquetSplit"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.cfg=g.cfg||{nfcOn:false,cardMode:"auto",cardStart:1};return g}
var tab3="nfc";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"}
function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function del(k,i){return '<button class="btn mini danger" data-gap3act="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" style="min-height:44px">'}
function html3(only){
 var g=G3(),c=g.cfg;
 var tabs=[["nfc","碰一碰·牌号"],["review","评价统一回复"],["stored","储值方案推荐"],["swap","套餐子品更换"],["push","品项推锁"],["tag","电子价签"],["fresh","生鲜分级·溯源"],["stall","多商户美食城"],["promo","推广员裂变"],["report","档口报货·毛利"],["voucher","财务凭证导出"],["banquet","宴会分桌结算"]];
 var _only=only&&only.length?only:null,_savedTab=tab3;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(tab3)<0)tab3=_only[0]}var h='<div class="card" id="gap3Panel'+(_only?"-"+tab3:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"五家补全")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(tab3===t[0]?" pri":"")+'" data-gap3act="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(tab3==="nfc"){
  h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label><input id="g3-nfc" type="checkbox" '+(c.nfcOn?"checked":"")+'> 碰一碰点单（NFC桌贴，需硬件）</label>'
   +'<label>牌号方式<select id="g3-cardmode"><option value="auto"'+(c.cardMode==="auto"?" selected":"")+'>自动牌号</option><option value="manual"'+(c.cardMode==="manual"?" selected":"")+'>手输牌号</option></select></label>'
   +'<label>牌号起始<input id="g3-cardstart" type="number" value="'+c.cardStart+'"></label>'
   +'<button class="btn pri big" data-gap3act="nfc-save">保存</button></div>'
   +'<p>桌贴内容：扫码点餐链接+桌号，碰一碰与扫码同一入口；NFC硬件未接通时扫码照常。</p>';
 }else if(tab3==="review"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="g3-rv-plat"><option>美团</option><option>大众点评</option><option>抖音</option><option>饿了么</option><option>店内</option></select>'
   +inp("g3-rv-star","星级1-5","number")+inp("g3-rv-text","评价内容")+inp("g3-rv-reply","回复")
   +'<button class="btn pri" data-gap3act="add" data-k="reviews">登记评价</button></div>'
   +tbl(["时间","平台","星级","评价","回复",""],g.reviews.map(function(x,i){
    return row([esc(x.date),esc(x.plat),'<b style="color:'+(x.star<=2?"red":"inherit")+'">'+x.star+'星</b>',esc(x.text),esc(x.reply||"未回复"),del("reviews",i)])}).join(""))
   +'<p>差评（≤2星）'+g.reviews.filter(function(x){return x.star<=2}).length+' 条，未回复 '+g.reviews.filter(function(x){return !x.reply}).length+' 条。平台未授权 · 手工登记</p>';
 }else if(tab3==="stored"){
  var bills=(S.bills||[]).filter(function(b){return !b.voided
   &&(+b.paid||+b.payable||+b.total||+b.amount||0)>0});
  var tot=bills.reduce(function(a,b){return a+(+b.paid||+b.payable||+b.total||+b.amount||0)},0);
  var avg=bills.length?tot/bills.length:100;
  if(!(avg>0))avg=100;
  var tiers=[2,3,5,8,10].map(function(m){var amt=Math.max(m*25,Math.round(avg*m/10)*10);return row(["充"+amt,"送"+Math.round(amt*0.1),"约"+m+"次消费","客单"+avg.toFixed(0)+"×"+m])}).join("");
  h+='<p>按本店客单价 '+avg.toFixed(2)+'（'+bills.length+'单）智能推荐储值档位：</p>'
   +tbl(["储值档位","赠送","覆盖","依据"],tiers);
 }else if(tab3==="swap"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-sw-combo","套餐名")+inp("g3-sw-from","原子品")+inp("g3-sw-to","可换子品")
   +'<select id="g3-sw-mode"><option>可选更换</option><option>强制更换</option></select>'+inp("g3-sw-diff","差价","number")
   +'<button class="btn pri" data-gap3act="add" data-k="comboSwap">加更换规则</button></div>'
   +tbl(["套餐","原子品","可换","方式","差价",""],g.comboSwap.map(function(x,i){
    return row([esc(x.combo),esc(x.from),esc(x.to),esc(x.mode),""+x.diff,del("comboSwap",i)])}).join(""));
 }else if(tab3==="push"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-pl-dish","菜品")
   +'<select id="g3-pl-type"><option>主推</option><option>锁定不可退</option><option>限量推</option></select>'+inp("g3-pl-note","说明")
   +'<button class="btn pri" data-gap3act="add" data-k="pushLock">登记</button></div>'
   +tbl(["菜品","类型","说明",""],g.pushLock.map(function(x,i){
    return row([esc(x.dish),esc(x.type),esc(x.note),del("pushLock",i)])}).join(""));
 }else if(tab3==="tag"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-tg-name","商品")+inp("g3-tg-price","价签价","number")+inp("g3-tg-code","价签编号")
   +'<button class="btn pri" data-gap3act="add" data-k="priceTags">登记价签</button></div>'
   +tbl(["商品","价签价","编号",""],g.priceTags.map(function(x,i){
    return row([esc(x.name),""+x.price,esc(x.code),del("priceTags",i)])}).join(""))
   +'<p>改价后重新登记同步价签；电子价签硬件未接通时按此表核对纸质价签。</p>';
 }else if(tab3==="fresh"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-fr-name","生鲜商品")
   +'<select id="g3-fr-grade"><option>特级</option><option>一级</option><option>二级</option><option>日清特价</option></select>'
   +inp("g3-fr-price","等级价/斤","number")+inp("g3-fr-src","产地/供应商")+inp("g3-fr-code","溯源码")
   +'<button class="btn pri" data-gap3act="add" data-k="freshGrade">登记分级</button></div>'
   +tbl(["商品","等级","价/斤","产地/供应商","溯源码",""],g.freshGrade.map(function(x,i){
    return row([esc(x.name),esc(x.grade),""+x.price,esc(x.src),esc(x.code),del("freshGrade",i)])}).join(""));
 }else if(tab3==="stall"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-st-name","档口/商户")+inp("g3-st-amt","今日营业额","number")+inp("g3-st-rate","分账比例%","number")
   +'<button class="btn pri" data-gap3act="add" data-k="stalls">登记档口</button></div>'
   +tbl(["档口","营业额","分账比例","应分账","管理方留存",""],g.stalls.map(function(x,i){
    var share=x.amt*x.rate/100;return row([esc(x.name),""+x.amt,x.rate+"%",""+share.toFixed(2),""+(x.amt-share).toFixed(2),del("stalls",i)])}).join(""))
   +'<p>营业额合计 '+g.stalls.reduce(function(a,x){return a+x.amt},0).toFixed(2)+'，统一收银后按比例分账。</p>';
 }else if(tab3==="promo"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-pr-name","推广员")+inp("g3-pr-cust","带来客户数","number")+inp("g3-pr-amt","带来消费","number")+inp("g3-pr-rate","佣金%","number")
   +'<button class="btn pri" data-gap3act="add" data-k="promoters">登记推广</button></div>'
   +tbl(["推广员","客户数","消费","佣金%","应发佣金",""],g.promoters.map(function(x,i){
    return row([esc(x.name),x.cust,""+x.amt,x.rate+"%",""+(x.amt*x.rate/100).toFixed(2),del("promoters",i)])}).join(""));
 }else if(tab3==="report"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-so-stall","档口")+inp("g3-so-item","报货原料")+inp("g3-so-qty","数量","number")+inp("g3-so-cost","成本","number")+inp("g3-so-sales","档口销售额","number")
   +'<button class="btn pri" data-gap3act="add" data-k="stallOrders">登记报货</button></div>'
   +tbl(["日期","档口","原料","数量","成本","销售额","毛利率",""],g.stallOrders.map(function(x,i){
    var m=x.sales?((x.sales-x.cost)/x.sales*100).toFixed(1)+"%":"-";
    return row([esc(x.date),esc(x.stall),esc(x.item),x.qty,""+x.cost,""+x.sales,m,del("stallOrders",i)])}).join(""));
 }else if(tab3==="voucher"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'
   +'<button class="btn pri big" data-gap3act="voucher" data-v="kingdee">导出金蝶凭证CSV</button>'
   +'<button class="btn big" data-gap3act="voucher" data-v="yonyou">导出用友凭证CSV</button></div>'
   +'<p>按账单导出日期/摘要/借方/贷方/金额，导入财务软件记账。</p>';
 }else if(tab3==="banquet"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g3-bq-name","宴会/主办方")+inp("g3-bq-tables","桌数","number")+inp("g3-bq-amt","总金额","number")
   +'<select id="g3-bq-mode"><option>分桌结算</option><option>合并结算</option></select>'
   +'<button class="btn pri" data-gap3act="add" data-k="banquetSplit">登记宴会</button></div>'
   +tbl(["宴会","桌数","总金额","每桌均摊","结算方式",""],g.banquetSplit.map(function(x,i){
    return row([esc(x.name),x.tables,""+x.amt,""+(x.tables?(x.amt/x.tables).toFixed(2):0),esc(x.mode),del("banquetSplit",i)])}).join(""));
 }
 var _out=h+"</div>";tab3=_savedTab;return _out;
}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-gap3act]");if(!el)return;
 e.stopPropagation();var act=el.getAttribute("data-gap3act"),g=G3(),now=new Date().toLocaleString("zh-CN",{hour12:false}),today=new Date().toISOString().slice(0,10);
 if(act==="tab"){tab3=el.getAttribute("data-v");render();return}
 if(act==="del"){g[el.getAttribute("data-k")].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="nfc-save"){g.cfg.nfcOn=document.getElementById("g3-nfc").checked;g.cfg.cardMode=gv("g3-cardmode");g.cfg.cardStart=Math.max(1,gn("g3-cardstart"));save();toast("已保存");return}
 if(act==="voucher"){
  var fmt=el.getAttribute("data-v"),lines=[fmt==="kingdee"?"日期,凭证字,摘要,科目,借方,贷方":"日期,摘要,科目编码,借方金额,贷方金额"];
  (S.bills||[]).slice(-500).forEach(function(b){
   var d=(b.date||b.time||today).toString().slice(0,10),amt=(+b.total||+b.amount||0).toFixed(2);
   if(fmt==="kingdee"){lines.push(d+",记,营业收入,1001,"+amt+",");lines.push(d+",记,营业收入,6001,,"+amt)}
   else{lines.push(d+",营业收入,1001,"+amt+",");lines.push(d+",营业收入,6001,,"+amt)}});
  var blob=new Blob(["\ufeff"+lines.join("\n")],{type:"text/csv"});
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=(fmt==="kingdee"?"金蝶凭证":"用友凭证")+".csv";a.click();
  toast("凭证已导出");return}
 if(act==="add"){var k=el.getAttribute("data-k"),rec={date:now};
  if(k==="reviews")rec={date:now,plat:gv("g3-rv-plat"),star:Math.min(5,Math.max(1,gn("g3-rv-star")||5)),text:gv("g3-rv-text"),reply:gv("g3-rv-reply")};
  else if(k==="comboSwap")rec={combo:gv("g3-sw-combo"),from:gv("g3-sw-from"),to:gv("g3-sw-to"),mode:gv("g3-sw-mode"),diff:gn("g3-sw-diff")};
  else if(k==="pushLock")rec={dish:gv("g3-pl-dish"),type:gv("g3-pl-type"),note:gv("g3-pl-note")};
  else if(k==="priceTags")rec={name:gv("g3-tg-name"),price:gn("g3-tg-price"),code:gv("g3-tg-code")};
  else if(k==="freshGrade")rec={name:gv("g3-fr-name"),grade:gv("g3-fr-grade"),price:gn("g3-fr-price"),src:gv("g3-fr-src"),code:gv("g3-fr-code")};
  else if(k==="stalls")rec={name:gv("g3-st-name"),amt:gn("g3-st-amt"),rate:Math.min(100,gn("g3-st-rate"))};
  else if(k==="promoters")rec={name:gv("g3-pr-name"),cust:gn("g3-pr-cust"),amt:gn("g3-pr-amt"),rate:Math.min(100,gn("g3-pr-rate"))};
  else if(k==="stallOrders")rec={date:today,stall:gv("g3-so-stall"),item:gv("g3-so-item"),qty:gn("g3-so-qty"),cost:gn("g3-so-cost"),sales:gn("g3-so-sales")};
  else if(k==="banquetSplit")rec={name:gv("g3-bq-name"),tables:gn("g3-bq-tables"),amt:gn("g3-bq-amt"),mode:gv("g3-bq-mode")};
  g[k].unshift(rec);save();render();toast("已登记");return}
},true);
var _g3Render=render;
render=function(){_g3Render();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={nfc:"devices",review:"service",stored:"members",swap:"store",push:"store",tag:"devices",fresh:"stock",stall:"group",promo:"marketing",report:"stock",voucher:"finance",banquet:"reserve"};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){if(view==="reserve"&&k==="banquet"&&typeof salesMgrLockedMe==="function"&&salesMgrLockedMe())return;if(view==="reserve"&&k==="banquet"&&(window._resGroupOpen||"日常预订")!=="宴会管理")return;
   if(view==="stock"&&({fresh:"库存管理",report:"报表分析"})[k]
    &&window.stockCatNow&&stockCatNow()!==({fresh:"库存管理",report:"报表分析"})[k])return;if(_map[k]===view&&!document.getElementById("gap3Panel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",html3([k]));else v.insertAdjacentHTML("beforeend",html3([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();


render();
refreshUpgradeBtn();
setTimeout(function(){checkUpgrade(function(){})},2500);


/* D P1-1: 已删自定义 wheel 拦截，左栏/主区/弹窗走原生滚动（overscroll-behavior 防串滚） */

/* 左菜单点击不滚动定位：点分类只换右边内容，位置保持不弹（罗夏 2026-12-20） */
(function(){document.addEventListener("click",function(e){
 return;
},true)})();

