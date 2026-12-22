  if(sub==="RFM分群"){
   var segs=(typeof MEM_SEGMENTS!=="undefined")?MEM_SEGMENTS
    :["重要价值","重要保持","重要发展","一般会员","新客","沉睡会员","流失预警"];
   var amtByPhone={};
   mbills.forEach(function(b){
    amtByPhone[b.memberPhone]=(amtByPhone[b.memberPhone]||0)+(b.paid||0)});
   var rows=segs.map(function(sg){
    var sm=ms.filter(function(m){
     return typeof memSegment==="function"&&memSegment(m)===sg});
    var ds=sm.map(function(m){
     return daysSince(lastOf(m)||m.joinedAt)})
     .filter(function(d){return d<9999});
    return [sg,sm.length,ms.length?sm.length/ms.length*100:0,
     sm.reduce(function(a,m){return a+(m.totalSpent||0)},0),
     sm.reduce(function(a,m){return a+(amtByPhone[m.phone]||0)},0),
     sm.reduce(function(a,m){return a+(m.balance||0)},0),
     ds.length?Math.round(ds.reduce(function(a,d){
      return a+Math.min(d,365)},0)/ds.length):0]});
   return {cols:["分群","人数","占比","累计消费","期内消费",
     "储值余额","平均未到店天数"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),100,
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),""]}}
  if(sub==="标签人群"){
   var m={};
   var amtByPhone2={};
   mbills.forEach(function(b){
    amtByPhone2[b.memberPhone]=(amtByPhone2[b.memberPhone]||0)+(b.paid||0)});
   ms.forEach(function(mem){
    var tags=(typeof memAutoTags==="function")?memAutoTags(mem):(mem.tags||[]);
    tags.forEach(function(t){
     if(!m[t])m[t]={n:0,spent:0,bal:0,amt:0};
     m[t].n++;m[t].spent+=mem.totalSpent||0;
     m[t].bal+=mem.balance||0;m[t].amt+=amtByPhone2[mem.phone]||0})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,ms.length?m[k].n/ms.length*100:0,
     m[k].spent,m[k].bal,m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]});
   return {cols:["标签","人数","占比","累计消费","储值余额",
     "期内消费"],rows:rows,total:null,
    note:"一人多标签 · 不可相加"}}
  if(sub==="生日会员"){
   var mm=localToday().slice(5,7);
   var rows=ms.filter(function(m){
    return String(m.birthday||"").slice(5,7)===mm
     ||String(m.birthday||"").slice(0,2)===mm})
    .sort(function(a,b){
     return String(a.birthday).slice(-5)<String(b.birthday).slice(-5)?-1:1})
    .map(function(m){
     return [m.name,m.phone,m.level,String(m.birthday||"").slice(-5),
      m.balance||0,m.points||0,lastOf(m)||""]});
   return {cols:["会员","手机号","等级","生日","储值余额","积分",
     "最近消费"],rows:rows,
    total:["合计",rows.length+" 人","","",
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),""],
    note:"本月生日会员。"}}
  if(sub==="储值积分流水"){
   var rows=led.slice(0,200).map(function(x){
    return [x.time,x.name||"",x.phone||"",x.type,x.amount||0,
     x.points||0,x.balanceAfter==null?"":x.balanceAfter,x.note||""]});
   return {cols:["时间","会员","手机号","类型","金额","积分变动",
     "余额","备注"],rows:rows,
    total:["合计","","","",sumAmt(led),sumPts(led),"",""],
    note:"最多200条"}}
  return {cols:["项目","数值"],rows:[],total:null}
 return {cols:["项目","数值"],rows:[],total:null}
}
function repStockTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var led=(S.stockLedger||[]).filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))});
  if(sub==="进销存汇总"||sub==="采购入库"||sub==="出库损耗"){
   var m={};
   led.forEach(function(x){
    if(sub==="采购入库"&&!/入库/.test(x.type||""))return;
    if(sub==="出库损耗"&&!/出库|损耗|领用/.test(x.type||""))return;
    var k=x.name||"未命名";
    if(!m[k])m[k]={inn:0,out:0,loss:0,amt:0};
    var q=x.qty||0;
    if(/损耗|报废/.test(x.type||"")&&q<0)m[k].loss+=-q;
    else if(q>0)m[k].inn+=q;
    else if(q<0)m[k].out+=-q;
    m[k].amt+=Math.abs(x.amt||0)});
   var rows=Object.keys(m).map(function(k){
    var inv=S.inventory.filter(function(i){return i.name===k})[0];
    return [k,inv?inv.cat:"",inv?inv.unit:"",m[k].inn,m[k].out,
     m[k].loss,inv?inv.qty:0,inv?inv.cost||0:0,
     inv?(inv.qty||0)*(inv.cost||0):0,m[k].amt]})
    .sort(function(a,b){return b[9]-a[9]});
   return {cols:["原料","分类","单位","入库数量","出库数量","损耗数量",
     "当前库存","成本价","库存金额","流水金额"],rows:rows,
    total:["合计","","",rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),"","",
     rows.reduce(function(a,r){return a+r[8]},0),
     rows.reduce(function(a,r){return a+r[9]},0)]}}

  if(sub==="库存总览")sub="原料库存";
  if(sub==="入库明细"||sub==="出库明细"||sub==="领料明细"||sub==="损耗报废"){
   var re=sub==="入库明细"?/入库/:sub==="领料明细"?/领料|领用/
    :sub==="损耗报废"?/损耗|报废/:/出库|领料|领用|损耗/;
   var rows=led.filter(function(x){return re.test(x.type||"")})
    .map(function(x){return [x.time||"",x.type||"",x.name||"",
     Math.abs(x.qty||0),x.unit||"",Math.abs(x.amt||0),x.warehouse||"",
     x.by||x.operator||"",x.note||""]});
   return {cols:["时间","类型","原料","数量","单位","金额","仓库","经办人","备注"],
    rows:rows,total:["累计","","",rows.reduce(function(a,r){return a+r[3]},0),
     "",rows.reduce(function(a,r){return a+r[5]},0),"","",""]}}
  if(sub==="盘点盈亏"){
   var rows=led.filter(function(x){return /盘点|盘盈|盘亏/.test(x.type||"")})
    .map(function(x){return [x.time||"",x.name||"",x.qty||0,
     Math.abs(x.amt||0),x.type||"",x.note||""]});
   return {cols:["时间","原料","盈亏数量","盈亏金额","类型","备注"],rows:rows,
    total:["累计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),"",""],
    note:rows.length?"":"本期暂无盘点流水，做一次盘点后这里显示盈亏。"}}
  if(sub==="原料消耗排行"){
   var m2={};
   led.filter(function(x){return /出库|领料|领用|消耗/.test(x.type||"")})
    .forEach(function(x){var k=x.name||"未命名";
     if(!m2[k])m2[k]={qty:0,amt:0};
     m2[k].qty+=Math.abs(x.qty||0);m2[k].amt+=Math.abs(x.amt||0)});
   var rows=Object.keys(m2).map(function(k){
     var inv=S.inventory.filter(function(i){return i.name===k})[0];
     return [k,inv?inv.cat||"":"",inv?inv.unit||"":"",m2[k].qty,m2[k].amt]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["原料","分类","单位","消耗数量","消耗金额"],rows:rows,
    total:["累计","","",rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0)]}}
  if(sub==="低库存预警"){
   var rows=S.inventory.filter(function(i){return (i.qty||0)<=(i.warn||0)})
    .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
     i.warn||0,Math.max(0,(i.warn||0)*2-(i.qty||0)),i.supplier||""]})
    .sort(function(a,b){return a[3]-b[3]});
   return {cols:["原料","分类","单位","当前库存","安全库存","建议补货","供应商"],
    rows:rows,total:["累计","","","",rows.length+" 项需补货","",""]}}
  if(sub==="临期批次"){
   var rows=S.inventory.filter(function(i){
     return typeof stockExpireDays==="function"
      &&stockExpireDays(i)<=(S.stockRules?S.stockRules.expireDays:7)})
    .map(function(i){return [i.name,i.cat||"",i.unit||"",i.qty||0,
     i.expire||"",typeof stockExpireDays==="function"?stockExpireDays(i):"",
     (i.qty||0)*(i.cost||0)]})
    .sort(function(a,b){return a[5]-b[5]});
   return {cols:["原料","分类","单位","库存数量","效期","剩余天数","库存金额"],
    rows:rows,total:["累计","","",rows.reduce(function(a,r){return a+r[3]},0),
     "","",rows.reduce(function(a,r){return a+r[6]},0)]}}
  if(sub==="供应商对账"||sub==="采购汇总"){
   var pos=(S.purchaseOrders||[]).filter(function(x){
    return repInRange(String(x.createdAt||x.date||x.time||"").slice(0,10))});
   if(sub==="采购汇总"){
    var rows=pos.map(function(x){return [String(x.createdAt||x.date||x.time||"").slice(0,10),x.no||x.id||"",
      x.supplier||"",x.status||"",x.payStatus||"",
      typeof poReceivedAmount==="function"?poReceivedAmount(x):(x.amount||0)]});
    return {cols:["日期","采购单号","供应商","状态","付款状态","采购金额"],
     rows:rows,total:["累计","","","","",rows.reduce(function(a,r){
       return a+r[5]},0)]}}
   var m3={};
   pos.forEach(function(x){var k=x.supplier||"未记录供应商";
    if(!m3[k])m3[k]={n:0,amt:0,paid:0};
    m3[k].n++;var a=typeof poReceivedAmount==="function"
     ?poReceivedAmount(x):(x.amount||0);
    m3[k].amt+=a;m3[k].paid+=x.payAmt!=null?x.payAmt
     :(x.payStatus==="已付"?a:0)});
   var rows=Object.keys(m3).map(function(k){
     return [k,m3[k].n,m3[k].amt,m3[k].paid,m3[k].amt-m3[k].paid]})
    .sort(function(a,b){return b[2]-a[2]});
   return {cols:["供应商","采购单数","采购金额","已付金额","未付金额"],rows:rows,
    total:["累计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0)]}}
  if(sub==="月结报表"){
   var mc=(S.stockCloses||S.monthCloses||S.stockMonthCloses||[]);
   var rows=mc.map(function(x){return [x.period||x.month||x.date||"",
     x.status||"已月结",x.inAmt||0,x.outAmt||0,x.lossAmt||0,
     x.closing!=null?x.closing:(x.endVal||0)]});
   if(!rows.length){
    var inA=led.filter(function(x){return /入库/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
    var outA=led.filter(function(x){return /出库|领料/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
    var lossA=led.filter(function(x){return /损耗/.test(x.type||"")})
     .reduce(function(a,x){return a+Math.abs(x.amt||0)},0);
    var endV=S.inventory.reduce(function(a,i){
     return a+(i.qty||0)*(i.cost||0)},0);
    rows=[[repRangeLabel(),"本期测算（未月结锁定）",inA,outA,lossA,endV]]}
   return {cols:["月份/期间","状态","入库金额","出库金额","损耗金额","期末库存金额"],
    rows:rows,total:["累计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0)]}}
  if(sub==="原料库存"){
   var rows=S.inventory.map(function(i){
    return [i.name,i.cat||"",i.unit||"",i.warehouse||"",i.qty||0,
     i.warn||0,i.cost||0,(i.qty||0)*(i.cost||0),i.supplier||"",
     i.expire||"",(i.qty||0)<=(i.warn||0)?"需补货":"正常"]})
    .sort(function(a,b){return b[7]-a[7]});
   return {cols:["原料","分类","单位","仓库","库存数量","安全库存",
     "成本价","库存金额","供应商","批次效期","状态"],rows:rows,
    total:["合计","","","","","","",rows.reduce(function(a,r){
      return a+r[7]},0),"","",""]}}
  if(sub==="菜品成本毛利"){
   var ds=repDishAgg(cur);
   var rows=ds.map(function(d){
    return [d.name,d.cat,d.qty,d.rev,d.cost,d.rev-d.cost,
     d.rev?(d.rev-d.cost)/d.rev*100:0]})
    .sort(function(a,b){return b[5]-a[5]});
   return {cols:["菜品","分类","销量","销售额","成本金额","毛利金额","毛利率"],
    rows:rows,total:["合计","",rows.reduce(function(a,r){
      return a+r[2]},0),rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),0]}}
  if(sub==="供应商采购"){
   var m={};
   led.filter(function(x){return /入库/.test(x.type||"")})
    .forEach(function(x){
     var inv=S.inventory.filter(function(i){return i.name===x.name})[0];
     var k=(inv&&inv.supplier)||x.supplier||"未记录供应商";
     if(!m[k])m[k]={n:0,qty:0,amt:0};
     m[k].n++;m[k].qty+=Math.abs(x.qty||0);
     m[k].amt+=Math.abs(x.amt||0)});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].qty,m[k].amt]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["供应商","入库单次","入库数量","采购金额"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0)]}}
  return stkRepExtra(sub,led,cur);
 return {cols:["项目","数值"],rows:[],total:null}
}
