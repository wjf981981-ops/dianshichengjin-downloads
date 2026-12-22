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
