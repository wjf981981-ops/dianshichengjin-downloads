/* split-deep2: modules/finance/11-reports-data.js 第1448-2180行 (part 3/6), 须按 loader 顺序加载, 函数体逐字未改 */
function repMemberTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  ensureMemberCfg();
  if(["来源渠道吸粉表","会员卡年费记录表","会员日变动表","会员卡消费监控表","开卡充值业绩表","优惠券订单抵用表"].indexOf(sub)>=0){
   var _ms=S.members;
   var _mb=cur.filter(function(b){return b.memberPhone});
   var _led=allMemberLedger().filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))});
   return memRepExtra(sub,_ms,_mb,_led,cur)}
  var lvF=memRepLevel||"全部";
  var storeF=(typeof memRepStore!=="undefined"&&memRepStore)||"current";
  var stores=S.storeAccounts||[];
  var curStore=stores.filter(function(x){return x.id===S.currentStoreId})[0]||null;
  function storeName(id){var x=stores.filter(function(a){return a.id===id})[0];
   return x?(x.storeName||x.name||id):(id||"本店")}
  function inStoreM(x){
   if(storeF==="all")return true;
   if(storeF==="current")return !x||!x.storeId||x.storeId===S.currentStoreId;
   return x&&x.storeId===storeF}
  var byPhone={},byId={};
  S.members.forEach(function(x){byPhone[x.phone]=x;byId[x.id]=x});
  function inLvM(x){return lvF==="全部"||(x&&x.level===lvF)}
  function passM(x){return inLvM(x)&&inStoreM(x)}
  var ms=S.members.filter(passM);
  var mbills=cur.filter(function(b){return b.memberPhone
   &&(lvF==="全部"&&storeF==="all"||passM(byPhone[b.memberPhone]))});
  var mAmt=mbills.reduce(function(a,b){return a+(b.paid||0)},0);
  var led=allMemberLedger().filter(function(x){
   return repInRange(String(x.time||"").slice(0,10))
    &&(lvF==="全部"&&storeF==="all"||passM(byId[x.memberId]||byPhone[x.phone]))});
  function ledOf(types){return led.filter(function(x){
   return types.indexOf(x.type)>=0})}
  function sumAmt(list){return list.reduce(function(a,x){
   return a+(x.amount||0)},0)}
  function sumPts(list){return list.reduce(function(a,x){
   return a+(x.points||0)},0)}
  var lastBill={},billCnt={},billAmtAll={};
  S.bills.forEach(function(b){
   if(!b.memberPhone||b.voided)return;
   if(!lastBill[b.memberPhone]||b.date>lastBill[b.memberPhone])
    lastBill[b.memberPhone]=b.date;
   billCnt[b.memberPhone]=(billCnt[b.memberPhone]||0)+1;
   billAmtAll[b.memberPhone]=(billAmtAll[b.memberPhone]||0)+(b.paid||0)});
  function lastOf(m){var l=m.lastVisit||"";
   if(lastBill[m.phone]&&lastBill[m.phone]>l)l=lastBill[m.phone];return l}
  function daysSince(ds){if(!ds)return 9999;
   return Math.floor((new Date(localToday()+"T00:00:00")
    -new Date(ds+"T00:00:00"))/86400000)}
  var wake=(S.memberRules&&S.memberRules.wakeDays)||30;
  var balTotal=ms.reduce(function(a,m){return a+(m.balance||0)},0);
  var giftBal=ms.reduce(function(a,m){return a+(m.giftBalance||0)},0);
  var ptsTotal=ms.reduce(function(a,m){return a+(m.points||0)},0);
  var newMs=ms.filter(function(m){
   return m.joinedAt&&repInRange(m.joinedAt)});
  var spendPhones={};
  mbills.forEach(function(b){spendPhones[b.memberPhone]=1});
  var activeN=Object.keys(spendPhones).length;
  if(sub==="会员概览"){
   var sleepN=ms.filter(function(m){
    return daysSince(lastOf(m)||m.joinedAt)>=wake}).length;
   var lostN=ms.filter(function(m){
    return daysSince(lastOf(m)||m.joinedAt)>=90}).length;
   var neverN=ms.filter(function(m){return !billCnt[m.phone]}).length;
   var tableBills=cur.filter(function(b){
    return (b.ctx||"table")==="table"});
   var memTable=mbills.filter(function(b){
    return (b.ctx||"table")==="table"});
   var unusedC=ms.reduce(function(a,m){
    return a+(m.coupons||[]).filter(function(c){return !c.used}).length},0);
   var cardLeft=ms.reduce(function(a,m){
    return a+(m.cards||[]).reduce(function(s,c){
     return s+(c.usesLeft||0)},0)},0);
   var potential=(S.reservations||[]).filter(function(r){
    return r.phone&&!byPhone[r.phone]}).length;
   var rows=[
    ["会员总数",ms.length+" 人"],
    ["期内新增会员",newMs.length+" 人"],
    ["期内活跃会员",activeN+" 人"],
    ["活跃占比",ms.length?(activeN/ms.length*100).toFixed(1)+"%":"—"],
    ["沉睡会员（"+wake+"天未到店）",sleepN+" 人"],
    ["流失预警（90天未到店）",lostN+" 人"],
    ["从未消费会员",neverN+" 人"],
    ["潜在顾客（预订未入会）",potential+" 人"],
    ["会员订单数",mbills.length+" 单"],
    ["会员订单占比",cur.length?(mbills.length/cur.length*100).toFixed(1)+"%":"—"],
    ["会员开台数",memTable.length+" 台"],
    ["会员开台占比",tableBills.length?(memTable.length/tableBills.length*100).toFixed(1)+"%":"—"],
    ["会员实收",money(mAmt)],
    ["会员消费占比",rev?(mAmt/rev*100).toFixed(1)+"%":"—"],
    ["会员客单价",mbills.length?money(mAmt/mbills.length):"—"],
    ["储值余额合计",money(balTotal)],
    ["其中赠送余额",money(giftBal)],
    ["其中本金余额",money(balTotal-giftBal)],
    ["积分合计",ptsTotal+" 分"],
    ["未用优惠券",unusedC+" 张"],
    ["权益卡剩余次数",cardLeft+" 次"]];
   return {cols:["指标","数值"],rows:rows,total:null,
    note:(storeF==="all"?"全部门店为本机已同步会员数据，其他门店实时数据需云端同步。"
      :storeF==="current"?"本店："+(curStore?(curStore.storeName||curStore.name||""):"")
      :"门店："+storeName(storeF)+"（本机已同步数据）")}}
  if(sub==="分门店对比"){
   var rows=stores.map(function(x){
    var sm=S.members.filter(function(m){
     return (m.storeId||S.currentStoreId)===x.id&&inLvM(m)});
    var sNew=sm.filter(function(m){
     return m.joinedAt&&repInRange(m.joinedAt)}).length;
    var sPhones={};sm.forEach(function(m){sPhones[m.phone]=1});
    var sBills=cur.filter(function(b){
     return b.memberPhone&&sPhones[b.memberPhone]});
    var sAmt=sBills.reduce(function(a,b){return a+(b.paid||0)},0);
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",x.groupId?"集团门店":"单店",
     isCur?"本店":"",sm.length,sNew,
     sm.reduce(function(a,m){return a+(m.balance||0)},0),
     sm.reduce(function(a,m){return a+(m.points||0)},0),
     sBills.length,sAmt,
     isCur?"本店真数据":(sm.length?"本机已同步会员":"需云端同步")]});
   if(!rows.length)rows=[[curStore?(curStore.storeName||"本店"):"本店",
    "单店","本店",ms.length,newMs.length,balTotal,ptsTotal,
    mbills.length,mAmt,"本店真数据"]];
   return {cols:["门店","类型","","会员数","期内新增","储值余额",
     "积分合计","会员订单","会员实收","数据"],
    rows:rows,
    total:["合计","","",rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0),
     rows.reduce(function(a,r){return a+r[8]},0),""],
    note:"其他门店未同步 · 需云端同步"}}
  if(sub==="会员入会报表"){
   var span=dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :dataRange;
   var weekly=span>62;
   function bucket(ds){
    if(!weekly)return ds;
    var d=new Date(ds+"T00:00:00");
    d.setDate(d.getDate()-((d.getDay()+6)%7));
    return fmtLocalDate(d)}
   var startDs=dataRangeMode==="custom"?dataFrom:daysAgo(dataRange-1);
   if(span>3650)startDs=newMs.length
    ?newMs.map(function(m){return m.joinedAt}).sort()[0]:localToday();
   var before=ms.filter(function(m){
    return m.joinedAt&&m.joinedAt<startDs}).length;
   var cnt={};
   newMs.forEach(function(m){
    var k=bucket(m.joinedAt);cnt[k]=(cnt[k]||0)+1});
   var keys=[],d0=new Date(bucket(startDs)+"T00:00:00"),
    d1=new Date(localToday()+"T00:00:00"),guard=0;
   while(d0<=d1&&guard<400){keys.push(fmtLocalDate(d0));
    d0.setDate(d0.getDate()+(weekly?7:1));guard++}
   var run=before;
   var rows=keys.map(function(k){run+=cnt[k]||0;
    return [(weekly?k+" 当周":k),cnt[k]||0,run]});
   return {cols:[weekly?"周（周一起）":"日期","新增会员","累计会员"],
    rows:rows,
    total:["合计",newMs.length,before+newMs.length],
    note:"无开卡日期不计入"}}
  if(sub==="新增会员"){
   var rows=newMs.slice().sort(function(a,b){
    return a.joinedAt<b.joinedAt?1:-1}).map(function(x){
    return [x.name,x.phone,x.level,x.joinedAt,x.source||"未填来源",
     storeName(x.storeId||S.currentStoreId),x.balance||0,x.points||0]});
   return {cols:["姓名","手机号","等级","开卡日期","来源","门店",
     "储值余额","积分"],rows:rows,
    total:["合计",rows.length+" 人","","","","",
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0)]}}
  if(sub==="来源渠道"){
   var m={};
   ms.forEach(function(x){
    var k=x.source||"未填来源";
    if(!m[k])m[k]={n:0,newN:0,spent:0,bal:0,amt:0};
    m[k].n++;m[k].spent+=x.totalSpent||0;m[k].bal+=x.balance||0;
    if(x.joinedAt&&repInRange(x.joinedAt))m[k].newN++});
   mbills.forEach(function(b){
    var mem=byPhone[b.memberPhone];
    var k=mem?(mem.source||"未填来源"):"未记录";
    if(!m[k])m[k]={n:0,newN:0,spent:0,bal:0,amt:0};
    m[k].amt+=b.paid||0});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,ms.length?m[k].n/ms.length*100:0,m[k].newN,
     m[k].spent,m[k].bal,m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]});
   return {cols:["来源渠道","会员数","占比","期内新增","累计消费",
     "储值余额","期内会员实收"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),100,
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0)]}}
  if(sub==="开卡排行"){
   var rows=stores.map(function(x){
    var sm=S.members.filter(function(m){
     return (m.storeId||S.currentStoreId)===x.id&&inLvM(m)});
    var sNew=sm.filter(function(m){
     return m.joinedAt&&repInRange(m.joinedAt)}).length;
    return [x.storeName||x.name||"",sNew,sm.length,
     x.id===S.currentStoreId?"本店真数据":"本机已同步"]})
    .sort(function(a,b){return b[1]-a[1]});
   if(!rows.length)rows=[["本店",newMs.length,ms.length,"本店真数据"]];
   rows=rows.map(function(r,i){return [i+1].concat(r)});
   return {cols:["排名","门店","期内开卡","累计会员","数据"],
    rows:rows,
    total:["","合计",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),""],
    note:"其他门店未同步 · 需云端同步"}}
  if(sub==="会员消费排行"){
   var m={};
   mbills.forEach(function(b){
    if(!m[b.memberPhone])m[b.memberPhone]={name:b.memberName||"会员",
     n:0,amt:0,last:""};
    m[b.memberPhone].n++;m[b.memberPhone].amt+=b.paid||0;
    if(b.date>m[b.memberPhone].last)m[b.memberPhone].last=b.date});
   var rows=Object.keys(m).map(function(p){
    var mem=byPhone[p];
    return [m[p].name,p,mem?mem.level:"",m[p].n,m[p].amt,
     m[p].n?m[p].amt/m[p].n:0,mem?mem.balance||0:0,
     mem?mem.points||0:0,m[p].last]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["会员","手机号","等级","订单数","消费金额","客单价",
     "储值余额","积分","最近消费"],rows:rows,
    total:["合计","","",rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[3]},0)
      ?rows.reduce(function(a,r){return a+r[4]},0)
       /rows.reduce(function(a,r){return a+r[3]},0):0,"","",""]}}
  if(sub==="会员画像"){
   var dishTop={};
   S.bills.forEach(function(b){
    if(!b.memberPhone||b.voided)return;
    if(!dishTop[b.memberPhone])dishTop[b.memberPhone]={};
    (b.items||[]).forEach(function(i){
     if(i.status==="returned")return;
     dishTop[b.memberPhone][i.name]
      =(dishTop[b.memberPhone][i.name]||0)+(i.qty||1)})});
   var inCnt={};
   mbills.forEach(function(b){
    inCnt[b.memberPhone]=(inCnt[b.memberPhone]||0)+1});
   var rows=ms.slice().sort(function(a,b){
    return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,200)
    .map(function(m){
     var dm=dishTop[m.phone]||{};
     var top=Object.keys(dm).sort(function(a,b){
      return dm[b]-dm[a]})[0]||"";
     var n=billCnt[m.phone]||0;
     return [m.name,m.phone,m.level,m.source||"未填来源",n,
      inCnt[m.phone]||0,m.totalSpent||billAmtAll[m.phone]||0,
      n?(billAmtAll[m.phone]||0)/n:0,m.balance||0,m.points||0,
      top,storeName(m.storeId||S.currentStoreId),lastOf(m)||"",
      (typeof memSegment==="function"?memSegment(m):"")]});
   return {cols:["会员","手机号","等级","来源渠道","消费次数",
     "期内次数","累计消费","客单价","储值余额","积分","常吃菜",
     "常去门店","最近消费","分群"],rows:rows,total:null,
    note:"按累计消费排序，最多显示200人；常去门店为会员归属门店。"}}
  if(sub==="会员信息报表"){
   var rows=ms.slice().sort(function(a,b){
    return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,500)
    .map(function(m){
     return [m.name,m.phone,m.level,m.cardNo||"",m.cardStatus||"正常",
      m.source||"未填来源",storeName(m.storeId||S.currentStoreId),
      m.joinedAt||"",String(m.birthday||"").slice(-5),
      m.balance||0,m.giftBalance||0,m.points||0,m.totalSpent||0,
      lastOf(m)||"",(m.tags||[]).join("、")]});
   return {cols:["姓名","手机号","等级","会员卡号","卡状态","来源",
     "门店","开卡日期","生日","储值余额","赠送余额","积分",
     "累计消费","最近消费","标签"],rows:rows,
    total:["合计",ms.length+" 人","","","","","","","",
     balTotal,giftBal,ptsTotal,
     ms.reduce(function(a,m){return a+(m.totalSpent||0)},0),"",""],
    note:ms.length>500?"最多显示500人，合计为全部筛选会员。":null}}
  if(sub==="会员交易报表"){
   var sorted=mbills.slice().sort(function(a,b){
    return (b.date+b.time)<(a.date+a.time)?-1:1});
   var ctxName={table:"堂食",fast:"快餐/自提",hold:"挂单"};
   var rows=sorted.slice(0,500).map(function(b){
    var mem=byPhone[b.memberPhone];
    return [b.date,b.time||"",b.id,b.memberName||"",b.memberPhone,
     mem?mem.level:"",b.paid||0,b.method||"",
     ctxName[b.ctx||"table"]||b.ctx||"堂食",
     (b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.discAmt||0),
     b.balUsed||0,b.pointsAmt||0]});
   return {cols:["日期","时间","账单号","会员","手机号","等级",
     "消费金额","支付方式","渠道","优惠抵扣","储值抵扣","积分抵扣"],
    rows:rows,
    total:["合计","","",mbills.length+" 单","","",mAmt,"","",
     mbills.reduce(function(a,b){return a+(b.coupon||0)+(b.promoOff||0)
      +(b.memberPromoOff||0)+(b.discAmt||0)},0),
     mbills.reduce(function(a,b){return a+(b.balUsed||0)},0),
     mbills.reduce(function(a,b){return a+(b.pointsAmt||0)},0)],
    note:mbills.length>500?"最多显示500单，合计为筛选范围全部会员交易。":null}}
  if(sub==="复购分析"){
   var m={},dates={};
   mbills.forEach(function(b){
    m[b.memberPhone]=(m[b.memberPhone]||0)+1;
    if(!dates[b.memberPhone])dates[b.memberPhone]=[];
    if(dates[b.memberPhone].indexOf(b.date)<0)
     dates[b.memberPhone].push(b.date)});
   var phones=Object.keys(m);
   var buckets=[["消费1次",1,1],["消费2次",2,2],["消费3-5次",3,5],
    ["消费6次以上",6,9999]];
   var amtOf={};
   mbills.forEach(function(b){
    amtOf[b.memberPhone]=(amtOf[b.memberPhone]||0)+(b.paid||0)});
   var rows=buckets.map(function(bk){
    var ps=phones.filter(function(p){
     return m[p]>=bk[1]&&m[p]<=bk[2]});
    return [bk[0],ps.length,phones.length?ps.length/phones.length*100:0,
     ps.reduce(function(a,p){return a+(amtOf[p]||0)},0)]});
   var gaps=[];
   phones.forEach(function(p){
    var ds=dates[p].slice().sort();
    for(var i=1;i<ds.length;i++)
     gaps.push(Math.floor((new Date(ds[i]+"T00:00:00")
      -new Date(ds[i-1]+"T00:00:00"))/86400000))});
   var repeatN=phones.filter(function(p){return m[p]>=2}).length;
   return {cols:["复购分层","会员数","占比","消费金额"],rows:rows,
    total:["合计",phones.length,100,mAmt],
    note:"复购率 "+(phones.length?(repeatN/phones.length*100).toFixed(1):0)
     +"% · 人均消费 "+(phones.length?(mbills.length/phones.length).toFixed(1):0)
     +" 次 · 平均到店间隔 "
     +(gaps.length?(gaps.reduce(function(a,g){return a+g},0)/gaps.length).toFixed(1):"—")
     +" 天"}}
  if(sub==="会员储值报表"){
   function row(label,types,sign){
    var l=ledOf(types);
    return [label,l.length,sign*sumAmt(l)]}
   var rows=[
    row("充值",["储值"],1),
    row("充值赠送",["储值赠送"],1),
    row("其他赠送余额",["入会赠送","活动赠余额","开卡礼余额","储值返现"],1),
    row("储值消费",["储值消费"],-1),
    row("储值调整净额",["储值调整"],1),
    row("权益卡退款到余额",["权益卡退款"],1),
    ["期末余额合计",ms.filter(function(m){
      return (m.balance||0)>0}).length,balTotal],
    ["其中赠送余额","",giftBal],
    ["其中本金余额","",balTotal-giftBal]];
   return {cols:["项目","笔数/人数","金额"],rows:rows,total:null,
    note:"本金/赠送分开统计"}}
  if(sub==="积分报表"){
   var inL=led.filter(function(x){return (x.points||0)>0});
   var outL=led.filter(function(x){return (x.points||0)<0});
   function prow(label,types){
    var l=ledOf(types);return [label,l.length,Math.abs(sumPts(l))]}
   var known=["消费积分","活动赠积分","活动积分","开卡礼积分",
    "入会积分","积分兑换","积分兑券","集点兑券","积分抵扣",
    "积分过期","积分调整"];
   var otherOut=outL.filter(function(x){
    return known.indexOf(x.type)<0});
   var rows=[
    ["发放积分合计",inL.length,sumPts(inL)],
    prow("消费得积分",["消费积分"]),
    prow("活动/开卡/入会赠积分",
     ["活动赠积分","活动积分","开卡礼积分","入会积分"]),
    ["消耗积分合计",outL.length,-sumPts(outL)],
    prow("积分兑换",["积分兑换"]),
    prow("积分兑券",["积分兑券","集点兑券"]),
    prow("积分抵扣",["积分抵扣"]),
    prow("积分过期",["积分过期"]),
    ["其他消耗",otherOut.length,-sumPts(otherOut)],
    ["净增积分","",sumPts(inL)+sumPts(outL)],
    ["积分结余合计",ms.filter(function(m){
      return (m.points||0)>0}).length,ptsTotal]];
   return {cols:["项目","笔数/人数","积分"],rows:rows,total:null,
    note:"结余为当前积分合计。"}}
  if(sub==="等级分布"){
   var m={};
   S.members.filter(inStoreM).forEach(function(x){
    if(!m[x.level])m[x.level]={n:0,bal:0,pts:0,spent:0};
    m[x.level].n++;m[x.level].bal+=x.balance||0;
    m[x.level].pts+=x.points||0;m[x.level].spent+=x.totalSpent||0});
   var tot=S.members.filter(inStoreM).length;
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,tot?m[k].n/tot*100:0,m[k].bal,m[k].pts,m[k].spent]});
   return {cols:["会员等级","人数","占比","储值余额","积分合计","累计消费"],
    rows:rows,total:["合计",tot,100,
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0)]}}
  if(sub==="升降级记录"){
   var l=ledOf(["升级","等级降级","等级重算","等级调整"]);
   var rows=l.slice(0,500).map(function(x){
    return [x.time,x.name||"",x.phone||"",x.type,x.note||""]});
   return {cols:["时间","会员","手机号","类型","变化"],rows:rows,
    total:["合计",l.length+" 条","","",""],
    note:l.length>500?"最多显示500条。":null}}
  if(sub==="优惠券报表"){
   var m={};
   (S.coupons||[]).forEach(function(c){
    var k=c.type||"满减券";
    if(!m[k])m[k]={issued:0,used:0,expired:0,unused:0,amt:0}});
   ms.forEach(function(mem){
    (mem.coupons||[]).forEach(function(c){
     var k=c.type||"满减券";
     if(!m[k])m[k]={issued:0,used:0,expired:0,unused:0,amt:0};
     if(c.issuedAt&&repInRange(String(c.issuedAt).slice(0,10)))
      m[k].issued++;
     if(c.used&&c.usedAt
      &&repInRange(String(c.usedAt).slice(0,10))){
      m[k].used++;m[k].amt+=c.amount||0}
     if(!c.used&&c.expireAt&&c.expireAt<localToday())m[k].expired++;
     else if(!c.used)m[k].unused++})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].issued,m[k].used,
     m[k].issued?m[k].used/m[k].issued*100:0,
     m[k].expired,m[k].unused,m[k].amt]})
    .sort(function(a,b){return b[1]-a[1]});
   return {cols:["券类型","期内发放","期内核销","核销率",
     "过期未用","未用可用","核销抵扣金额"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[1]},0)
      ?rows.reduce(function(a,r){return a+r[2]},0)
       /rows.reduce(function(a,r){return a+r[1]},0)*100:0,
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0)]}}
  if(sub==="会员活动效果"){
   var rows=(S.memberPromos||[]).map(function(p){
    var people=ms.filter(function(m){
     return ((m.promoCounts||{})[p.id]||0)>0}).length;
    return [p.name,p.type,p.level||"全部会员",p.on?"已启用":"已关闭",
     p.used||0,people,p.offTotal||0,p.revenue||0]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["活动","类型","适用等级","状态","参与次数",
     "参与会员","抵扣/赠送金额","带动营收"],rows:rows,
    total:["合计","","","",rows.reduce(function(a,r){return a+r[4]},0),
     "",rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0)],
    note:"活动累计数"}}
  if(sub==="权益卡礼品卡"){
   var m={};
   ms.forEach(function(mem){
    (mem.cards||[]).forEach(function(c){
     var k=c.kind||"权益卡";
     if(!m[k])m[k]={n:0,sold:0,soldAmt:0,left:0,usedN:0,
      expired:0,soon:0,off:0};
     m[k].n++;m[k].left+=c.usesLeft||0;
     if(c.totalUses)m[k].usedN+=Math.max(0,c.totalUses-(c.usesLeft||0));
     var bought=c.boughtAt||c.createdAt||"";
     if(bought&&repInRange(String(bought).slice(0,10))){
      m[k].sold++;m[k].soldAmt+=c.price||0}
     if(c.expireAt&&c.expireAt<localToday()&&(c.usesLeft||0)>0)
      m[k].expired++;
     else if(c.expireAt&&daysSince(c.expireAt)>=-30
      &&(c.usesLeft||0)>0)m[k].soon++;
     if(c.status==="冻结"||c.status==="已退款"||c.status==="注销")
      m[k].off++})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].sold,m[k].soldAmt,m[k].usedN,m[k].left,
     m[k].soon,m[k].expired,m[k].off]})
    .sort(function(a,b){return b[1]-a[1]});
   return {cols:["卡种","持卡数","期内售卡","售卡金额","已用次数",
     "剩余次数","30天内到期","已过期未用","冻结/退款/注销"],
    rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),
     rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),
     rows.reduce(function(a,r){return a+r[6]},0),
     rows.reduce(function(a,r){return a+r[7]},0),
     rows.reduce(function(a,r){return a+r[8]},0)]}}
  if(sub==="跨店券结算"){
   var m={};
   (S.members||[]).forEach(function(mem){
    if(lvF!=="全部"&&mem.level!==lvF)return;
    var home=mem.storeId||S.currentStoreId;
    (mem.coupons||[]).forEach(function(c){
     if(!c.used||!c.usedAt
      ||!repInRange(String(c.usedAt).slice(0,10)))return;
     var usedStore=c.usedStoreId||home;
     if(storeF!=="all"&&storeF!=="current"
      &&home!==storeF&&usedStore!==storeF)return;
     var k=home+"|"+usedStore;
     if(!m[k])m[k]={home:home,usedStore:usedStore,n:0,amt:0,
      cross:0,crossAmt:0};
     var amt=c.usedAmt!=null?c.usedAmt:(c.amount||0);
     m[k].n++;m[k].amt+=amt;
     if(usedStore!==home){
      m[k].cross++;m[k].crossAmt+=amt}})});
   var rows=Object.keys(m).sort().map(function(k){
    var x=m[k];
    return [storeName(x.home),storeName(x.usedStore),x.n,x.amt,
     x.cross,x.crossAmt,
     x.cross?"跨店核销，待门店间结算":"本店券本店核销"]});
   var cardLed=ledOf(["权益卡核销"]);
   return {cols:["发券门店（会员归属）","核销门店","核销张数",
     "核销抵扣金额","其中跨店张数","跨店抵扣金额","结算"],rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+r[3]},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),""],
    note:""
     +"期内权益卡核销 "+cardLed.length+" 次，抵扣 "
     +money(Math.abs(sumAmt(cardLed)))
     +" · 门店间结算需云端对账"}}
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
