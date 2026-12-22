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
