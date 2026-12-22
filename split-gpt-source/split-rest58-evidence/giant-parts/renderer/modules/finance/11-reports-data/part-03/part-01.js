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
