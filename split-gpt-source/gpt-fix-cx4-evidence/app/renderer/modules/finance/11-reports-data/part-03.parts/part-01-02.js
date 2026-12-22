function __fsc421(L){
if(L.sub==="会员消费排行"){
   L.m=({});
   L.mbills.forEach(function(b){
    if(!L.m[b.memberPhone])L.m[b.memberPhone]={name:b.memberName||"会员",
     n:0,amt:0,last:""};
    L.m[b.memberPhone].n++;L.m[b.memberPhone].amt+=b.paid||0;
    if(b.date>L.m[b.memberPhone].last)L.m[b.memberPhone].last=b.date});
   L.rows=(Object.keys(L.m).map(function(p){
    var mem=L.byPhone[p];
    return [L.m[p].name,p,mem?mem.level:"",L.m[p].n,L.m[p].amt,
     L.m[p].n?L.m[p].amt/L.m[p].n:0,mem?mem.balance||0:0,
     mem?mem.points||0:0,L.m[p].last]})
    .sort(function(a,b){return b[4]-a[4]}));
   return {__r:1,v:({cols:["会员","手机号","等级","订单数","消费金额","客单价",
     "储值余额","积分","最近消费"],rows:L.rows,
    total:["合计","","",L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0)
      ?L.rows.reduce(function(a,r){return a+r[4]},0)
       /L.rows.reduce(function(a,r){return a+r[3]},0):0,"","",""]})}}
if(L.sub==="会员画像"){var __fshs359=[__fsc357],__fso358=null;for(var __fsi360=0;__fsi360<__fshs359.length;__fsi360++){__fso358=__fshs359[__fsi360](L);if(__fso358)break}if(__fso358){if(__fso358.__r)return __fso358;}}
}
function __fsc422(L){
if(L.sub==="会员信息报表"){var __fshs365=[__fsc363],__fso364=null;for(var __fsi366=0;__fsi366<__fshs365.length;__fsi366++){__fso364=__fshs365[__fsi366](L);if(__fso364)break}if(__fso364){if(__fso364.__r)return __fso364;}}
if(L.sub==="会员交易报表"){var __fshs380=[__fsc378],__fso379=null;for(var __fsi381=0;__fsi381<__fshs380.length;__fsi381++){__fso379=__fshs380[__fsi381](L);if(__fso379)break}if(__fso379){if(__fso379.__r)return __fso379;}}
}
function __fsc423(L){
if(L.sub==="复购分析"){
   L.m=({});L.dates=({});
   L.mbills.forEach(function(b){
    L.m[b.memberPhone]=(L.m[b.memberPhone]||0)+1;
    if(!L.dates[b.memberPhone])L.dates[b.memberPhone]=[];
    if(L.dates[b.memberPhone].indexOf(b.date)<0)
     L.dates[b.memberPhone].push(b.date)});
   L.phones=(Object.keys(L.m));
   L.buckets=([["消费1次",1,1],["消费2次",2,2],["消费3-5次",3,5],
    ["消费6次以上",6,9999]]);
   L.amtOf=({});
   L.mbills.forEach(function(b){
    L.amtOf[b.memberPhone]=(L.amtOf[b.memberPhone]||0)+(b.paid||0)});
   L.rows=(L.buckets.map(function(bk){
    var ps=L.phones.filter(function(p){
     return L.m[p]>=bk[1]&&L.m[p]<=bk[2]});
    return [bk[0],ps.length,L.phones.length?ps.length/L.phones.length*100:0,
     ps.reduce(function(a,p){return a+(L.amtOf[p]||0)},0)]}));
   L.gaps=([]);
   L.phones.forEach(function(p){
    var ds=L.dates[p].slice().sort();
    for(L.i=(1);L.i<ds.length;L.i++)
     L.gaps.push(Math.floor((new Date(ds[L.i]+"T00:00:00")
      -new Date(ds[L.i-1]+"T00:00:00"))/86400000))});
   L.repeatN=(L.phones.filter(function(p){return L.m[p]>=2}).length);
   return {__r:1,v:({cols:["复购分层","会员数","占比","消费金额"],rows:L.rows,
    total:["合计",L.phones.length,100,L.mAmt],
    note:"复购率 "+(L.phones.length?(L.repeatN/L.phones.length*100).toFixed(1):0)
     +"% · 人均消费 "+(L.phones.length?(L.mbills.length/L.phones.length).toFixed(1):0)
     +" 次 · 平均到店间隔 "
     +(L.gaps.length?(L.gaps.reduce(function(a,g){return a+g},0)/L.gaps.length).toFixed(1):"—")
     +" 天"})}}
if(L.sub==="会员储值报表"){
   function row(label,types,sign){
    var l=L.ledOf(types);
    return [label,l.length,sign*L.sumAmt(l)]}
   L.rows=([
    row("充值",["储值"],1),
    row("充值赠送",["储值赠送"],1),
    row("其他赠送余额",["入会赠送","活动赠余额","开卡礼余额","储值返现"],1),
    row("储值消费",["储值消费"],-1),
    row("储值调整净额",["储值调整"],1),
    row("权益卡退款到余额",["权益卡退款"],1),
    ["期末余额合计",L.ms.filter(function(m){
      return (m.balance||0)>0}).length,L.balTotal],
    ["其中赠送余额","",L.giftBal],
    ["其中本金余额","",L.balTotal-L.giftBal]]);
   return {__r:1,v:({cols:["项目","笔数/人数","金额"],rows:L.rows,total:null,
    note:"本金/赠送分开统计"})}}
}
function __fsc424(L){
if(L.sub==="积分报表"){
   L.inL=(L.led.filter(function(x){return (x.points||0)>0}));
   L.outL=(L.led.filter(function(x){return (x.points||0)<0}));
   function prow(label,types){
    var l=L.ledOf(types);return [label,l.length,Math.abs(L.sumPts(l))]}
   L.known=(["消费积分","活动赠积分","活动积分","开卡礼积分",
    "入会积分","积分兑换","积分兑券","集点兑券","积分抵扣",
    "积分过期","积分调整"]);
   L.otherOut=(L.outL.filter(function(x){
    return L.known.indexOf(x.type)<0}));
   L.rows=([
    ["发放积分合计",L.inL.length,L.sumPts(L.inL)],
    prow("消费得积分",["消费积分"]),
    prow("活动/开卡/入会赠积分",
     ["活动赠积分","活动积分","开卡礼积分","入会积分"]),
    ["消耗积分合计",L.outL.length,-L.sumPts(L.outL)],
    prow("积分兑换",["积分兑换"]),
    prow("积分兑券",["积分兑券","集点兑券"]),
    prow("积分抵扣",["积分抵扣"]),
    prow("积分过期",["积分过期"]),
    ["其他消耗",L.otherOut.length,-L.sumPts(L.otherOut)],
    ["净增积分","",L.sumPts(L.inL)+L.sumPts(L.outL)],
    ["积分结余合计",L.ms.filter(function(m){
      return (m.points||0)>0}).length,L.ptsTotal]]);
   return {__r:1,v:({cols:["项目","笔数/人数","积分"],rows:L.rows,total:null,
    note:"结余为当前积分合计。"})}}
if(L.sub==="等级分布"){
   L.m=({});
   S.members.filter(L.inStoreM).forEach(function(x){
    if(!L.m[x.level])L.m[x.level]={n:0,bal:0,pts:0,spent:0};
    L.m[x.level].n++;L.m[x.level].bal+=x.balance||0;
    L.m[x.level].pts+=x.points||0;L.m[x.level].spent+=x.totalSpent||0});
   L.tot=(S.members.filter(L.inStoreM).length);
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.tot?L.m[k].n/L.tot*100:0,L.m[k].bal,L.m[k].pts,L.m[k].spent]}));
   return {__r:1,v:({cols:["会员等级","人数","占比","储值余额","积分合计","累计消费"],
    rows:L.rows,total:["合计",L.tot,100,
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0)]})}}
}
function __fsc425(L){
if(L.sub==="升降级记录"){
   L.l=(L.ledOf(["升级","等级降级","等级重算","等级调整"]));
   L.rows=(L.l.slice(0,500).map(function(x){
    return [x.time,x.name||"",x.phone||"",x.type,x.note||""]}));
   return {__r:1,v:({cols:["时间","会员","手机号","类型","变化"],rows:L.rows,
    total:["合计",L.l.length+" 条","","",""],
    note:L.l.length>500?"最多显示500条。":null})}}
if(L.sub==="优惠券报表"){var __fshs389=[__fsc387],__fso388=null;for(var __fsi390=0;__fsi390<__fshs389.length;__fsi390++){__fso388=__fshs389[__fsi390](L);if(__fso388)break}if(__fso388){if(__fso388.__r)return __fso388;}}
}
function __fsc426(L){
if(L.sub==="会员活动效果"){
   L.rows=((S.memberPromos||[]).map(function(p){
    var people=L.ms.filter(function(m){
     return ((m.promoCounts||{})[p.id]||0)>0}).length;
    return [p.name,p.type,p.level||"全部会员",p.on?"已启用":"已关闭",
     p.used||0,people,p.offTotal||0,p.revenue||0]})
    .sort(function(a,b){return b[4]-a[4]}));
   return {__r:1,v:({cols:["活动","类型","适用等级","状态","参与次数",
     "参与会员","抵扣/赠送金额","带动营收"],rows:L.rows,
    total:["合计","","","",L.rows.reduce(function(a,r){return a+r[4]},0),
     "",L.rows.reduce(function(a,r){return a+r[6]},0),
     L.rows.reduce(function(a,r){return a+r[7]},0)],
    note:"活动累计数"})}}
}
function __fsc427(L){
if(L.sub==="权益卡礼品卡"){var __fshs401=[__fsc399],__fso400=null;for(var __fsi402=0;__fsi402<__fshs401.length;__fsi402++){__fso400=__fshs401[__fsi402](L);if(__fso400)break}if(__fso400){if(__fso400.__r)return __fso400;}}
if(L.sub==="跨店券结算"){var __fshs410=[__fsc408],__fso409=null;for(var __fsi411=0;__fsi411<__fshs410.length;__fsi411++){__fso409=__fshs410[__fsi411](L);if(__fso409)break}if(__fso409){if(__fso409.__r)return __fso409;}}
}
function __fsc428(L){
if(L.sub==="RFM分群"){
   L.segs=((typeof MEM_SEGMENTS!=="undefined")?MEM_SEGMENTS
    :["重要价值","重要保持","重要发展","一般会员","新客","沉睡会员","流失预警"]);
   L.amtByPhone=({});
   L.mbills.forEach(function(b){
    L.amtByPhone[b.memberPhone]=(L.amtByPhone[b.memberPhone]||0)+(b.paid||0)});
   L.rows=(L.segs.map(function(sg){
    var sm=L.ms.filter(function(m){
     return typeof memSegment==="function"&&memSegment(m)===sg});
    var ds=sm.map(function(m){
     return L.daysSince(L.lastOf(m)||m.joinedAt)})
     .filter(function(d){return d<9999});
    return [sg,sm.length,L.ms.length?sm.length/L.ms.length*100:0,
     sm.reduce(function(a,m){return a+(m.totalSpent||0)},0),
     sm.reduce(function(a,m){return a+(L.amtByPhone[m.phone]||0)},0),
     sm.reduce(function(a,m){return a+(m.balance||0)},0),
     ds.length?Math.round(ds.reduce(function(a,d){
      return a+Math.min(d,365)},0)/ds.length):0]}));
   return {__r:1,v:({cols:["分群","人数","占比","累计消费","期内消费",
     "储值余额","平均未到店天数"],rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),100,
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),""]})}}
}
function __fsc429(L){
if(L.sub==="标签人群"){
   L.m=({});
   L.amtByPhone2=({});
   L.mbills.forEach(function(b){
    L.amtByPhone2[b.memberPhone]=(L.amtByPhone2[b.memberPhone]||0)+(b.paid||0)});
   L.ms.forEach(function(mem){
    var tags=(typeof memAutoTags==="function")?memAutoTags(mem):(mem.tags||[]);
    tags.forEach(function(t){
     if(!L.m[t])L.m[t]={n:0,spent:0,bal:0,amt:0};
     L.m[t].n++;L.m[t].spent+=mem.totalSpent||0;
     L.m[t].bal+=mem.balance||0;L.m[t].amt+=L.amtByPhone2[mem.phone]||0})});
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.ms.length?L.m[k].n/L.ms.length*100:0,
     L.m[k].spent,L.m[k].bal,L.m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]}));
   return {__r:1,v:({cols:["标签","人数","占比","累计消费","储值余额",
     "期内消费"],rows:L.rows,total:null,
    note:"一人多标签 · 不可相加"})}}
}
function __fsc430(L){
if(L.sub==="生日会员"){
   L.mm=(localToday().slice(5,7));
   L.rows=(L.ms.filter(function(m){
    return String(m.birthday||"").slice(5,7)===L.mm
     ||String(m.birthday||"").slice(0,2)===L.mm})
    .sort(function(a,b){
     return String(a.birthday).slice(-5)<String(b.birthday).slice(-5)?-1:1})
    .map(function(m){
     return [m.name,m.phone,m.level,String(m.birthday||"").slice(-5),
      m.balance||0,m.points||0,L.lastOf(m)||""]}));
   return {__r:1,v:({cols:["会员","手机号","等级","生日","储值余额","积分",
     "最近消费"],rows:L.rows,
    total:["合计",L.rows.length+" 人","","",
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),""],
    note:"本月生日会员。"})}}
}
function __fsc431(L){
if(L.sub==="储值积分流水"){
   L.rows=(L.led.slice(0,200).map(function(x){
    return [x.time,x.name||"",x.phone||"",x.type,x.amount||0,
     x.points||0,x.balanceAfter==null?"":x.balanceAfter,x.note||""]}));
   return {__r:1,v:({cols:["时间","会员","手机号","类型","金额","积分变动",
     "余额","备注"],rows:L.rows,
    total:["合计","","","",L.sumAmt(L.led),L.sumPts(L.led),"",""],
    note:"最多200条"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repMemberTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc353,__fsc354,__fsc412,__fsc413,__fsc414,__fsc415,__fsc416,__fsc417,__fsc418,__fsc419,__fsc420,__fsc421,__fsc422,__fsc423,__fsc424,__fsc425,__fsc426,__fsc427,__fsc428,__fsc429,__fsc430,__fsc431];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc319(L){
if(L.__up.sub==="采购入库"&&!/入库/.test(L.x.type||""))return {__r:1,v:undefined}
if(L.__up.sub==="出库损耗"&&!/出库|损耗|领用/.test(L.x.type||""))return {__r:1,v:undefined}
L.k=(L.x.name||"未命名");
if(!L.__up.m[L.k])L.__up.m[L.k]={inn:0,out:0,loss:0,amt:0};
L.q=(L.x.qty||0);
}
function __fsc320(L){
if(/损耗|报废/.test(L.x.type||"")&&L.q<0)L.__up.m[L.k].loss+=-L.q;
    else if(L.q>0)L.__up.m[L.k].inn+=L.q;
    else if(L.q<0)L.__up.m[L.k].out+=-L.q;
L.__up.m[L.k].amt+=Math.abs(L.x.amt||0)
}
function __fsd318(Lup,__this,__args,x){var L={__up:Lup,__this:__this,__args:__args};L.x=x;var __hs=[__fsc319,__fsc320];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp317(L){return (function (x){return __fsd318(L,this,arguments,x)})}
function __fsc321(L){
L.m=({});
void((L.led).forEach(__fsp317(L)));
L.rows=(Object.keys(L.m).map(function(k){
    var inv=S.inventory.filter(function(i){return i.name===k})[0];
    return [k,inv?inv.cat:"",inv?inv.unit:"",L.m[k].inn,L.m[k].out,
     L.m[k].loss,inv?inv.qty:0,inv?inv.cost||0:0,
     inv?(inv.qty||0)*(inv.cost||0):0,L.m[k].amt]})
    .sort(function(a,b){return b[9]-a[9]}));
return {__r:1,v:({cols:["原料","分类","单位","入库数量","出库数量","损耗数量",
     "当前库存","成本价","库存金额","流水金额"],rows:L.rows,
    total:["合计","","",L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),"","",
     L.rows.reduce(function(a,r){return a+r[8]},0),
     L.rows.reduce(function(a,r){return a+r[9]},0)]})}
}
function __fsc325(L){
L.re=(L.sub==="入库明细"?/入库/:L.sub==="领料明细"?/领料|领用/
    :L.sub==="损耗报废"?/损耗|报废/:/出库|领料|领用|损耗/);
L.rows=(L.led.filter(function(x){return L.re.test(x.type||"")})
    .map(function(x){return [x.time||"",x.type||"",x.name||"",
     Math.abs(x.qty||0),x.unit||"",Math.abs(x.amt||0),x.warehouse||"",
     x.by||x.operator||"",x.note||""]}));
return {__r:1,v:({cols:["时间","类型","原料","数量","单位","金额","仓库","经办人","备注"],
    rows:L.rows,total:["累计","","",L.rows.reduce(function(a,r){return a+r[3]},0),
     "",L.rows.reduce(function(a,r){return a+r[5]},0),"","",""]})}
}
function __fsc329(L){
L.pos=((S.purchaseOrders||[]).filter(function(x){
    return repInRange(String(x.createdAt||x.date||x.time||"").slice(0,10))}));
}
function __fsc330(L){
if(L.sub==="采购汇总"){
    L.rows=(L.pos.map(function(x){return [String(x.createdAt||x.date||x.time||"").slice(0,10),x.no||x.id||"",
      x.supplier||"",x.status||"",x.payStatus||"",
      typeof poReceivedAmount==="function"?poReceivedAmount(x):(x.amount||0)]}));
    return {__r:1,v:({cols:["日期","采购单号","供应商","状态","付款状态","采购金额"],
     rows:L.rows,total:["累计","","","","",L.rows.reduce(function(a,r){
       return a+r[5]},0)]})}}
L.m3=({});
}
function __fsc331(L){
L.pos.forEach(function(x){var k=x.supplier||"未记录供应商";
    if(!L.m3[k])L.m3[k]={n:0,amt:0,paid:0};
    L.m3[k].n++;var a=typeof poReceivedAmount==="function"
     ?poReceivedAmount(x):(x.amount||0);
    L.m3[k].amt+=a;L.m3[k].paid+=x.payAmt!=null?x.payAmt
     :(x.payStatus==="已付"?a:0)});
L.rows=(Object.keys(L.m3).map(function(k){
     return [k,L.m3[k].n,L.m3[k].amt,L.m3[k].paid,L.m3[k].amt-L.m3[k].paid]})
    .sort(function(a,b){return b[2]-a[2]}));
return {__r:1,v:({cols:["供应商","采购单数","采购金额","已付金额","未付金额"],rows:L.rows,
    total:["累计",L.rows.reduce(function(a,r){return a+r[1]},0),
     L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0)]})}
}
function __fsc335(L){
L.mc=(S.stockCloses||S.monthCloses||S.stockMonthCloses||[]);
L.rows=(L.mc.map(function(x){return [x.period||x.month||x.date||"",
     x.status||"已月结",x.inAmt||0,x.outAmt||0,x.lossAmt||0,
     x.closing!=null?x.closing:(x.endVal||0)]}));
}
function __fsc336(L){
if(!L.rows.length){
    L.inA=(L.led.filter(function(x){return /入库/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0));
    L.outA=(L.led.filter(function(x){return /出库|领料/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0));
    L.lossA=(L.led.filter(function(x){return /损耗/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0));
    L.endV=(S.inventory.reduce(function(a,i){
     return a+(i.qty||0)*(i.cost||0)},0));
    L.rows=[[repRangeLabel(),"本期测算（未月结锁定）",L.inA,L.outA,L.lossA,L.endV]]}
return {__r:1,v:({cols:["月份/期间","状态","入库金额","出库金额","损耗金额","期末库存金额"],
    rows:L.rows,total:["累计","",L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0)]})}
}
function __fsc340(L){
L.rows=(S.inventory.map(function(i){
    return [i.name,i.cat||"",i.unit||"",i.warehouse||"",i.qty||0,
     i.warn||0,i.cost||0,(i.qty||0)*(i.cost||0),i.supplier||"",
     i.expire||"",(i.qty||0)<=(i.warn||0)?"需补货":"正常"]})
    .sort(function(a,b){return b[7]-a[7]}));
return {__r:1,v:({cols:["原料","分类","单位","仓库","库存数量","安全库存",
     "成本价","库存金额","供应商","批次效期","状态"],rows:L.rows,
    total:["合计","","","","","","",L.rows.reduce(function(a,r){
      return a+r[7]},0),"","",""]})}
}
function __fsc344(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
L.led=((S.stockLedger||[]).filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))}));
if(L.sub==="进销存汇总"||L.sub==="采购入库"||L.sub==="出库损耗"){var __fshs323=[__fsc321],__fso322=null;for(var __fsi324=0;__fsi324<__fshs323.length;__fsi324++){__fso322=__fshs323[__fsi324](L);if(__fso322)break}if(__fso322){if(__fso322.__r)return __fso322;}}
if(L.sub==="库存总览")L.sub="原料库存";
}
function __fsc345(L){
if(L.sub==="入库明细"||L.sub==="出库明细"||L.sub==="领料明细"||L.sub==="损耗报废"){var __fshs327=[__fsc325],__fso326=null;for(var __fsi328=0;__fsi328<__fshs327.length;__fsi328++){__fso326=__fshs327[__fsi328](L);if(__fso326)break}if(__fso326){if(__fso326.__r)return __fso326;}}
}
function __fsc346(L){
if(L.sub==="盘点盈亏"){
   L.rows=(L.led.filter(function(x){return /盘点|盘盈|盘亏/.test(x.type||"")})
    .map(function(x){return [x.time||"",x.name||"",x.qty||0,
     Math.abs(x.amt||0),x.type||"",x.note||""]}));
   return {__r:1,v:({cols:["时间","原料","盈亏数量","盈亏金额","类型","备注"],rows:L.rows,
    total:["累计","",L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0),"",""],
    note:L.rows.length?"":"本期暂无盘点流水，做一次盘点后这里显示盈亏。"})}}
}
function __fsc347(L){
if(L.sub==="原料消耗排行"){
   L.m2=({});
   L.led.filter(function(x){return /出库|领料|领用|消耗/.test(x.type||"")})
    .forEach(function(x){var k=x.name||"未命名";
     if(!L.m2[k])L.m2[k]={qty:0,amt:0};
     L.m2[k].qty+=Math.abs(x.qty||0);L.m2[k].amt+=Math.abs(x.amt||0)});
   L.rows=(Object.keys(L.m2).map(function(k){
     var inv=S.inventory.filter(function(i){return i.name===k})[0];
     return [k,inv?inv.cat||"":"",inv?inv.unit||"":"",L.m2[k].qty,L.m2[k].amt]})
    .sort(function(a,b){return b[4]-a[4]}));
   return {__r:1,v:({cols:["原料","分类","单位","消耗数量","消耗金额"],rows:L.rows,
    total:["累计","","",L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0)]})}}
}
function __fsc348(L){
if(L.sub==="低库存预警"){
   L.rows=(S.inventory.filter(function(i){return (i.qty||0)<=(i.warn||0)})
    .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
     i.warn||0,Math.max(0,(i.warn||0)*2-(i.qty||0)),i.supplier||""]})
    .sort(function(a,b){return a[3]-b[3]}));
   return {__r:1,v:({cols:["原料","分类","单位","当前库存","安全库存","建议补货","供应商"],
    rows:L.rows,total:["累计","","","",L.rows.length+" 项需补货","",""]})}}
}
function __fsc349(L){
if(L.sub==="临期批次"){
   L.rows=(S.inventory.filter(function(i){
     return typeof stockExpireDays==="function"
      &&stockExpireDays(i)<=(S.stockRules?S.stockRules.expireDays:7)})
    .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
     i.expire||"",typeof stockExpireDays==="function"?stockExpireDays(i):"",
     (i.qty||0)*(i.cost||0)]})
    .sort(function(a,b){return a[5]-b[5]}));
   return {__r:1,v:({cols:["原料","分类","单位","库存数量","效期","剩余天数","库存金额"],
    rows:L.rows,total:["累计","","",L.rows.reduce(function(a,r){return a+r[3]},0),
     "","",L.rows.reduce(function(a,r){return a+r[6]},0)]})}}
}
function __fsc350(L){
if(L.sub==="供应商对账"||L.sub==="采购汇总"){var __fshs333=[__fsc329,__fsc330,__fsc331],__fso332=null;for(var __fsi334=0;__fsi334<__fshs333.length;__fsi334++){__fso332=__fshs333[__fsi334](L);if(__fso332)break}if(__fso332){if(__fso332.__r)return __fso332;}}
if(L.sub==="月结报表"){var __fshs338=[__fsc335,__fsc336],__fso337=null;for(var __fsi339=0;__fsi339<__fshs338.length;__fsi339++){__fso337=__fshs338[__fsi339](L);if(__fso337)break}if(__fso337){if(__fso337.__r)return __fso337;}}
}
function __fsc351(L){
if(L.sub==="原料库存"){var __fshs342=[__fsc340],__fso341=null;for(var __fsi343=0;__fsi343<__fshs342.length;__fsi343++){__fso341=__fshs342[__fsi343](L);if(__fso341)break}if(__fso341){if(__fso341.__r)return __fso341;}}
if(L.sub==="菜品成本毛利"){
   L.ds=(repDishAgg(L.cur));
   L.rows=(L.ds.map(function(d){
    return [d.name,d.cat,d.qty,d.rev,d.cost,d.rev-d.cost,
     d.rev?(d.rev-d.cost)/d.rev*100:0]})
    .sort(function(a,b){return b[5]-a[5]}));
   return {__r:1,v:({cols:["菜品","分类","销量","销售额","成本金额","毛利金额","毛利率"],
    rows:L.rows,total:["合计","",L.rows.reduce(function(a,r){
      return a+r[2]},0),L.rows.reduce(function(a,r){return a+r[3]},0),
     L.rows.reduce(function(a,r){return a+r[4]},0),
     L.rows.reduce(function(a,r){return a+r[5]},0),0]})}}
}
function __fsc352(L){
if(L.sub==="供应商采购"){
   L.m=({});
   L.led.filter(function(x){return /入库/.test(x.type||"")})
    .forEach(function(x){
     var inv=S.inventory.filter(function(i){return i.name===x.name})[0];
     var k=(inv&&inv.supplier)||x.supplier||"未记录供应商";
     if(!L.m[k])L.m[k]={n:0,qty:0,amt:0};
     L.m[k].n++;L.m[k].qty+=Math.abs(x.qty||0);
     L.m[k].amt+=Math.abs(x.amt||0)});
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.m[k].qty,L.m[k].amt]})
    .sort(function(a,b){return b[3]-a[3]}));
   return {__r:1,v:({cols:["供应商","入库单次","入库数量","采购金额"],rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),
     L.rows.reduce(function(a,r){return a+r[2]},0),
     L.rows.reduce(function(a,r){return a+r[3]},0)]})}}
return {__r:1,v:(stkRepExtra(L.sub,L.led,L.cur))}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repStockTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc344,__fsc345,__fsc346,__fsc347,__fsc348,__fsc349,__fsc350,__fsc351,__fsc352];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
