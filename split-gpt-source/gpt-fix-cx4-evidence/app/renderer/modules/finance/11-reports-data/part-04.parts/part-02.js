function __fsc4356(L){
if(L.sub==="工资成本"){
   L._piece=((S.gap&&S.gap.piece)||[]);
   L.rows=([["月人工（成本三条线设置）",L._ops.labor||0],
    ["员工人数（成本三条线设置）",L._ops.staff||0],
    ["人均月人工",L._ops.staff?Math.round((L._ops.labor||0)/L._ops.staff*100)/100:0],
    ["计件薪酬登记合计",L._sum(L._piece,function(x){return (x.qty||0)*(x.rate||0)})],
    ["人工占实收占比",L.rev?(L._ops.labor||0)/L.rev*100:0]]);
   return {__r:1,v:({cols:["科目","数值"],rows:L.rows,total:false,
    note:(L._ops.labor?"":"月人工未填 · 暂无工资成本；")
     +"考勤工资见人员报表"})}}
}
function __fsc4357(L){
if(L.sub==="食材成本率"||L.sub==="毛利分析"||L.sub==="收入构成"){
   L._cm=({});
   L.ds.forEach(function(d){var k=d.cat||"其他";
    if(!L._cm[k])L._cm[k]={qty:0,rev:0,cost:0};
    L._cm[k].qty+=d.qty;L._cm[k].rev+=d.rev;L._cm[k].cost+=d.cost});
   L.rows=(Object.keys(L._cm).map(function(k){var c=L._cm[k];
     return L.sub==="收入构成"?[k,c.qty,c.rev,L.itemRev?c.rev/L.itemRev*100:0]
      :L.sub==="食材成本率"?[k,c.rev,c.cost,c.rev?c.cost/c.rev*100:0]
      :[k,c.qty,c.rev,c.cost,c.rev-c.cost,c.rev?(c.rev-c.cost)/c.rev*100:0]})
    .sort(function(a,b){return (L.sub==="食材成本率"?b[1]:b[2])-(L.sub==="食材成本率"?a[1]:a[2])}));
   if(L.sub==="收入构成")return {__r:1,v:({cols:["菜品分类","销量","销售额","收入占比"],
    rows:L.rows,total:["合计",L._sum(L.rows,function(r){return r[1]}),
     L._sum(L.rows,function(r){return r[2]}),100],
    note:L.rows.length?"":"期内暂无销售数据。"})}
   if(L.sub==="食材成本率")return {__r:1,v:({cols:["菜品分类","销售额","食材成本","食材成本率"],
    rows:L.rows,total:["合计",L.itemRev,L.itemCost,L.itemRev?L.itemCost/L.itemRev*100:0],
    note:"参考线35%–40%"})}
   return {__r:1,v:({cols:["菜品分类","销量","销售额","成本金额","毛利金额","毛利率"],
    rows:L.rows,total:["合计",L._sum(L.rows,function(r){return r[1]}),L.itemRev,L.itemCost,
     L.itemRev-L.itemCost,L.itemRev?(L.itemRev-L.itemCost)/L.itemRev*100:0],
    note:L.rows.length?"":"期内暂无销售数据。"})}}
if(L.sub==="退款汇总"){var __fshs4343=[__fsc4340,__fsc4341],__fso4342=null;for(var __fsi4344=0;__fsi4344<__fshs4343.length;__fsi4344++){__fso4342=__fshs4343[__fsi4344](L);if(__fso4342)break}if(__fso4342){if(__fso4342.__r)return __fso4342;}}
}
function __fsc4358(L){
if(L.sub==="优惠汇总"){var __fshs4348=[__fsc4345,__fsc4346],__fso4347=null;for(var __fsi4349=0;__fsi4349<__fshs4348.length;__fsi4349++){__fso4347=__fshs4348[__fsi4349](L);if(__fso4347)break}if(__fso4347){if(__fso4347.__r)return __fso4347;}}
}
function __fsc4359(L){
if(L.sub==="储值负债"){
   L._bal=(L._sum(S.members||[],function(m){return m.balance||0}));
   L._gift=(L._sum(S.members||[],function(m){return m.giftBalance||0}));
   L._pts=(L._sum(S.members||[],function(m){return m.points||0}));
   L._cpn=(L._sum(S.coupons||[],function(c){return (c.stock||0)*(c.amount||0)}));
   L._dep=(L._sum((S.reservations||[]).filter(function(r){
     return r.depositStatus==="已收"}),function(r){return r.deposit||0}));
   L.rows=([["会员储值余额（含赠送）",L._bal],["其中赠送余额",L._gift],
    ["其中本金余额",Math.max(0,L._bal-L._gift)],
    ["积分余额（分，不折现）",L._pts+" 分"],
    ["预订押金已收未抵扣",L._dep]]);
   return {__r:1,v:({cols:["负债科目","金额"],rows:L.rows,
    total:["负债合计",L._bal+L._dep],
    note:"赠送是余额子集不重复计；未发券不是负债；积分不折现。当前时点余额。"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repFinanceTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4350,__fsc4351,__fsc4352,__fsc4353,__fsc4354,__fsc4355,__fsc4356,__fsc4357,__fsc4358,__fsc4359];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4283(L){
L.ln=function ln(re){return L.logs.filter(function(l){
      return re.test(l.act+" "+l.detail)}).length};
}
function __fsc4284(L){
L.mine=(L.__up.cur.filter(function(b){return b.waiter===L.name}));
L.amt=(L.mine.reduce(function(a,b){return a+(b.paid||0)},0));
L.ppl=(L.mine.reduce(function(a,b){return a+(b.people||0)},0));
L.wineQty=(0);L.wineAmt=(0);L.ret=(0);L.gift=(0);
L.mine.forEach(function(b){(b.items||[]).forEach(function(i){
     var d=dishById(i.dishId)
      ||S.dishes.filter(function(x){return x.name===i.name})[0];
     if(d&&/酒|饮品/.test(d.cat||"")&&i.status!=="returned"){
      L.wineQty+=i.qty;L.wineAmt+=i.price*i.qty}
     if(i.status==="returned")L.ret+=i.qty;
     if(isGiftItem(i))L.gift+=i.qty})});
L.areas=({});
L.mine.forEach(function(b){
     var t=S.tables.filter(function(x){return x.name===b.label})[0];
     if(t)L.areas[t.area]=1});
L.logs=(logsAll().filter(function(l){
     return (l.detail||"").indexOf(L.name)>=0}));
L.term=(ensureTerminals().filter(function(t){
      return t.person===L.name})[0]);
}
function __fsc4285(L){
L.att=((L.__up.c2.attend||[]).filter(function(a){
      return repInRange(a.date)
       &&(L.__up.c2.people||[]).some(function(p){
         return p.id===a.personId&&p.name===L.name})}));
L.hov2=(handoversAll().filter(function(x){
      return repInRange(x.date)&&isFormalHandover(x)
       &&(x.from===L.name||x.to===L.name)}));
return {__r:1,v:([L.name,L.mine.length,L.ppl,L.amt,L.wineQty,L.wineAmt,
     L.mine.length?L.amt/L.mine.length:0,L.ppl?L.amt/L.ppl:0,
     Object.keys(L.areas).join("、")||"—",
     L.ret,L.gift,L.mine.filter(function(b){return !(b.paid>0)}).length,
     L.ln(/反结账/),L.mine.filter(function(b){return b.refunded}).length,
     L.ln(/催菜/),L.ln(/投诉/),
     L.att.length,L.hov2.length,
     L.term?(L.term.status==="offline"?"离线":"在线"):"—",
     L.amt])}
}
function __fsd4282(Lup,__this,__args,name){var L={__up:Lup,__this:__this,__args:__args};L.name=name;var __hs=[__fsc4283,__fsc4284,__fsc4285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4281(L){return (function (name){return __fsd4282(L,this,arguments,name)})}
function __fsp4280(L){return ((Object.keys(L.names)).map(__fsp4281(L)))}
function __fsc4286(L){
L.names=({});
L.cur.forEach(function(b){if(b.waiter)L.names[b.waiter]=1});
ensureTerminals().forEach(function(t){
    if(t.role!=="客人扫码")L.names[t.person]=1});
L.c2=((typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]});
L.rows=(__fsp4280(L).sort((function(a,b){return b[3]-a[3]})));
L.rows=L.rows.map(function(r,i){return [i+1].concat(r.slice(0,19))});
return {__r:1,v:({cols:["排名","服务员","开台桌数","服务人数","点单加菜金额",
     "推销酒水份数","推销酒水金额","客单价","人均","服务区域",
     "退菜份数","赠菜份数","免单数","反结账经手","退款经手",
     "催菜记录","投诉记录","考勤天数","交班次数","终端状态"],
    rows:L.rows,
    total:["合计","",L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0),"","","",
     L.rows.reduce(function(a,r){return a+r[10]},0),
     L.rows.reduce(function(a,r){return a+r[11]},0),
     L.rows.reduce(function(a,r){return a+r[12]},0),
     L.rows.reduce(function(a,r){return a+r[13]},0),
     L.rows.reduce(function(a,r){return a+r[14]},0),
     L.rows.reduce(function(a,r){return a+r[15]},0),
     L.rows.reduce(function(a,r){return a+r[16]},0),"","",""],
    note:"办会员/储值提成、预订接待带位、团购核销发票、错单漏单、好评、排班迟到请假加班、工资提成、培训考核、离职交接：系统暂无经手人记录的项目不编造，有记录后在此汇总；折扣让利见营业报表优惠科目。"})}
}
function __fsc4290(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
if(L.sub==="考勤报表"){
   L.c=((typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]});
   L.att=((L.c.attend||[]).filter(function(a){return repInRange(a.date)}));
   L.rows=((L.c.people||[]).map(function(p){
    var mine=L.att.filter(function(a){return a.personId===p.id});
    var hours=mine.reduce(function(a,x){
     if(x.in&&x.out){
      var i1=x.in.split(":"),o1=x.out.split(":");
      return a+Math.max(0,(+o1[0]*60+ +o1[1]-(+i1[0]*60+ +i1[1]))/60)}
     return a},0);
    return [p.name,p.store||"",p.title||"",mine.length,
     mine.filter(function(x){return x.out}).length,
     Math.round(hours*10)/10]}));
   return {__r:1,v:({cols:["姓名","门店","职务","打卡天数","完整打卡","工时(小时)"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+r[3]},0),L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0)]})}}
}
function __fsc4291(L){
if(L.sub==="服务员综合报表"||L.sub==="服务员排行"){var __fshs4288=[__fsc4286],__fso4287=null;for(var __fsi4289=0;__fsi4289<__fshs4288.length;__fsi4289++){__fso4287=__fshs4288[__fsi4289](L);if(__fso4287)break}if(__fso4287){if(__fso4287.__r)return __fso4287;}}
if(L.sub==="服务员绩效")return {__r:1,v:(L.aggTable(function(b){
   return b.waiter||"未记录"},"服务员"))}
if(L.sub==="收银绩效")return {__r:1,v:(L.aggTable(function(b){
   return b.cashier||"未记录"},"收银员"))}
}
function __fsc4292(L){
if(L.sub==="交班记录"){
   L.hov=(handoversAll().filter(function(x){
    return repInRange(x.date)}));
   L.hovF2=(L.hov.filter(isFormalHandover));
   return {__r:1,v:({cols:["日期","时间","交班人","接班人","订单数","实收金额",
     "现金金额","现金差额"],
    rows:L.hov.map(function(x){return [x.date,x.time||"",x.from||"",
     (x.to||"")+(isFormalHandover(x)?"":"（只保存记录，未交班）"),
     x.orders||0,x.paid||0,x.cashAmt||0,x.diff||0]}),
    total:["合计（正式交班）","","","",L.hovF2.reduce(function(a,x){
      return a+(x.orders||0)},0),L.hovF2.reduce(function(a,x){
      return a+(x.paid||0)},0),L.hovF2.reduce(function(a,x){
      return a+(x.cashAmt||0)},0),L.hovF2.reduce(function(a,x){
      return a+(x.diff||0)},0)]})}}
}
function __fsc4293(L){
if(L.sub==="操作日志")return {__r:1,v:(repBuildTable("biz","操作日志报表"))}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repStaffTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4290,__fsc4291,__fsc4292,__fsc4293];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4278(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
L._rbx=(bizRepExtra(L.sub,L.cur,L.voided,L.rev));
if(L._rbx)return {__r:1,v:(L._rbx)}
L.rs=(resScope(S.reservations,"sales").filter(function(r){return repInRange(r.date)}));
if(L.sub==="预订报表")L.sub="预订明细";
if(L.sub==="预订明细"){
   return {__r:1,v:({cols:["日期","时间","姓名","人数","桌台","状态","押金金额","备注"],
    rows:L.rs.slice().sort(function(a,b){
      return (b.date+b.time)<(a.date+a.time)?-1:1})
     .map(function(r){return [r.date,r.time,r.name,r.people,r.table,
      r.status,r.deposit||0,r.note||""]}),
    total:["合计","",L.rs.length+" 单",L.rs.reduce(function(a,r){
      return a+(r.people||0)},0),"","",L.rs.reduce(function(a,r){
      return a+(r.deposit||0)},0),""]})}}
if(L.sub==="到店率")return {__r:1,v:(repBuildTable("biz","预订到店率"))}
if(L.sub==="等位报表")return {__r:1,v:(repBuildTable("biz","等位"))}
}
function __fsc4279(L){
if(L.sub==="预点菜"){
   L.rows=([]);
   L.rs.forEach(function(r){
    (r.preItems||r.items||[]).forEach(function(i){
     L.rows.push([r.date,r.name,r.table,i.name,i.qty||1,
      (i.price||0)*(i.qty||1)])})});
   return {__r:1,v:({cols:["日期","预订人","桌台","菜品","数量","金额"],rows:L.rows,
    total:["合计","","","",L.rows.reduce(function(a,r){
      return a+(r[4]||0)},0),L.rows.reduce(function(a,r){
      return a+(r[5]||0)},0)],
    note:L.rows.length?"":"期内预订暂无预点菜记录。"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repReserveTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4278,__fsc4279];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4276(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
ensureDelivery();
L.orders=(S.delivery.orders.filter(function(o){
   return repInRange(o.date)}));
L.done=(L.orders.filter(function(o){
   return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0}));
if(L.sub==="外卖汇总"||L.sub==="平台对比"){
   L.m=({});
   L.orders.forEach(function(o){
    var k=dlPlatformName(o.platform);
    if(!L.m[k])L.m[k]={n:0,done:0,amt:0,refund:0,rej:0};
    L.m[k].n++;
    if(L.done.indexOf(o)>=0){L.m[k].done++;L.m[k].amt+=dlOrderTotal(o)}
    L.m[k].refund+=o.refundAmt||0;
    if(o.status==="已拒单")L.m[k].rej++});
   L.tot=(L.done.reduce(function(a,o){return a+dlOrderTotal(o)},0));
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.m[k].done,L.m[k].amt,L.tot?L.m[k].amt/L.tot*100:0,
     L.m[k].done?L.m[k].amt/L.m[k].done:0,L.m[k].refund,L.m[k].rej]})
    .sort(function(a,b){return b[3]-a[3]}));
   return {__r:1,v:({cols:["平台","订单数","有效单","外卖金额","占比","客单价",
     "退款金额","拒单数"],rows:L.rows,
    total:["合计",L.orders.length,L.done.length,L.tot,L.tot?100:0,
     L.done.length?L.tot/L.done.length:0,L.rows.reduce(function(a,r){
      return a+r[6]},0),L.rows.reduce(function(a,r){return a+r[7]},0)]})}}
if(L.sub==="外卖菜品"){
   L.m=({});
   L.done.forEach(function(o){(o.items||[]).forEach(function(i){
    if(!L.m[i.name])L.m[i.name]={qty:0,amt:0};
    L.m[i.name].qty+=i.qty;L.m[i.name].amt+=i.price*i.qty})});
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].qty,L.m[k].amt]}).sort(function(a,b){return b[2]-a[2]}));
   return {__r:1,v:({cols:["菜品","销量","销售额"],rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),
     L.rows.reduce(function(a,r){return a+r[2]},0)]})}}
}
function __fsc4277(L){
if(L.sub==="退款拒单"){
   L.rows=(L.orders.filter(function(o){
     return (o.refundAmt||0)>0||o.status==="已拒单"
      ||o.status==="已取消"})
    .map(function(o){return [o.no||o.id,o.date,
     dlPlatformName(o.platform),o.status,dlOrderTotal(o),
     o.refundAmt||0]}));
   return {__r:1,v:({cols:["单号","日期","平台","状态","订单金额","退款金额"],
    rows:L.rows,total:["合计","","","",L.rows.reduce(function(a,r){
      return a+r[4]},0),L.rows.reduce(function(a,r){return a+r[5]},0)]})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repDeliveryTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4276,__fsc4277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4274(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
ensureMarketingCfg();
if(L.sub==="活动效果"){
   L.rows=((S.promos||[]).map(function(p){
    return [p.name,p.type,p.channel||"",p.on?"进行中":"已停用",
     p.views||0,p.claimed||0,p.used||0,p.revenue||0,
     p.budget||0]})
    .sort(function(a,b){return b[7]-a[7]}));
   return {__r:1,v:({cols:["活动","类型","渠道","状态","曝光","领取","核销/使用",
     "带动营收","预算金额"],rows:L.rows,
    total:["合计","","","",L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),
     L.rows.reduce(function(a,r){return a+r[6]},0),
     L.rows.reduce(function(a,r){return a+r[7]},0),
     L.rows.reduce(function(a,r){return a+r[8]},0)]})}}
}
function __fsc4275(L){
if(L.sub==="优惠券"){
   L.rows=((S.coupons||[]).map(function(c){
    return [c.name,c.type,c.amount||c.value||0,c.issued||0,
     c.used||0,c.stock||0,
     c.issued?(c.used||0)/c.issued*100:0]}));
   return {__r:1,v:({cols:["优惠券","类型","面额金额","发放","已用","库存","核销率"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+r[3]},0),L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),0]})}}
if(L.sub==="团购核销")return {__r:1,v:(repBuildTable("biz","团购核销"))}
if(L.sub==="渠道效果"){
   L.rows=((S.groupChannels||[]).map(function(c){
    return [c.name,c.on?"已开通":"未开通",c.rate||0]}));
   return {__r:1,v:({cols:["团购渠道","状态","佣金率%"],rows:L.rows,total:null,
    note:"渠道核销明细见团购核销报表。"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repMarketingTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4274,__fsc4275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4240(L){
L.gsum=function gsum(l,f){return l.reduce(function(a,x){return a+f(x)},0)};
L.gstate=function gstate(x){return (typeof storeState==="function")?storeState(x):(x.status||"active")};
L.gstateName=function gstateName(x){var v=L.gstate(x);return v==="active"?"营业中":v==="expired"?"已到期":"已停用"};
}
