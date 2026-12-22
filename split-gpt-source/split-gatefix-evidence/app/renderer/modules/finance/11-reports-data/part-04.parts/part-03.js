function repGroupTable(sub,R){
 var cur=R.cur,voided=R.voided,prev=R.prev,yoy=R.yoy,rev=R.rev,tag=R.tag,aggTable=R.aggTable;
  var stores=S.storeAccounts||[];
  var gc=(typeof grpCtx==="function")?grpCtx():{g:null,own:stores};
  var own=(gc.own&&gc.own.length)?gc.own:stores;
  var curStore=stores.filter(function(x){return x.id===S.currentStoreId})[0]||null;
  var curName=curStore?(curStore.storeName||curStore.name||"本店"):(S.store.name||"本店");
  var gnote="本机当前门店「"+curName+"」为真数据；其他门店账单不在本机，集团云端汇总未接通，不编造其他门店数字。";
  function gsum(l,f){return l.reduce(function(a,x){return a+f(x)},0)}
  function gstate(x){return (typeof storeState==="function")?storeState(x):(x.status||"active")}
  function gstateName(x){var v=gstate(x);return v==="active"?"营业中":v==="expired"?"已到期":"已停用"}
  var people=gsum(cur,function(b){return b.people||0});
  var ds=repDishAgg(cur);
  var dishRev=gsum(ds,function(d){return d.rev}),dishCost=gsum(ds,function(d){return d.cost});
  if(sub==="门店对比"){
   var rows=own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",x.merchantId||"",x.groupId?"集团门店":"单店",
     gstateName(x),x.expire||"",isCur?rev:"—",isCur?cur.length:"—",
     isCur?(cur.length?rev/cur.length:0):"—",isCur?people:"—"]});
   return {cols:["门店","商户ID","类型","状态","到期日","本期营业额","本期订单","客单价","就餐人数"],
    rows:rows,total:["合计",own.length+" 家","","","",rev,cur.length,
     cur.length?rev/cur.length:0,people],note:gnote}}
  if(sub==="集团汇总"){
   var rows=[["旗下门店",own.length+" 家"],["营业中门店",
     own.filter(function(x){return gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",rev],["本店本期订单",cur.length],
    ["本店客单价",cur.length?rev/cur.length:0],["本店就餐人数",people],
    ["本店人均",people?rev/people:0],
    ["集团会员（本机）",(S.members||[]).length+" 人"],
    ["储值余额（本机）",gsum(S.members||[],function(m){return m.balance||0})],
    ["积分（本机）",gsum(S.members||[],function(m){return m.points||0})],
    ["统一菜单菜品",(S.dishes||[]).length+" 道"],
    ["库存原料",(S.inventory||[]).length+" 种"],
    ["进行中活动",(S.promos||[]).filter(function(x){return x.on}).length+" 个"]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="门店排行"){
   var rows=own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",gstateName(x),isCur?cur.length:"—",
     isCur?rev:"—",isCur?(cur.length?rev/cur.length:0):"—",
     isCur?100:"—"]}).sort(function(a,b){
      return (typeof b[3]==="number"?b[3]:-1)-(typeof a[3]==="number"?a[3]:-1)});
   rows=rows.map(function(r,i){return [i+1].concat(r)});
   return {cols:["排名","门店","状态","订单数","营业额","客单价","营收占比"],
    rows:rows,total:["合计",own.length+" 家","",cur.length,rev,
     cur.length?rev/cur.length:0,rev?100:0],note:gnote}}
  if(sub==="门店营业趋势"){
   var t=aggTable(function(b){return billBizDate(b)},"日期");
   t.rows.sort(function(a,b){return a[0]<b[0]?1:-1});
   t.note=gnote;return t}
  if(sub==="同比环比"){
   function met(l){var r=gsum(l,function(b){return b.paid||0});
    return [r,l.length,l.length?r/l.length:0,
     gsum(l,function(b){return b.people||0})]}
   var cm=met(cur),pm=met(prev),ym=met(yoy);
   var names=["营业额","订单数","客单价","就餐人数"];
   var rows=names.map(function(n,i){
    return [n,cm[i],pm[i],pm[i]?(cm[i]-pm[i])/pm[i]*100:0,
     ym[i],ym[i]?(cm[i]-ym[i])/ym[i]*100:0]});
   return {cols:["指标","本期","上期","环比","去年同期","同比"],
    rows:rows,total:null,note:gnote}}
  if(sub==="区域业态汇总"){
   var m={};
   own.forEach(function(x){
    var k=(x.city||x.area||"未填区域")+" · "+(x.mode||x.type||"未填业态");
    if(!m[k])m[k]={n:0,on:0,cur:false};
    m[k].n++;if(gstate(x)==="active")m[k].on++;
    if(x.id===S.currentStoreId)m[k].cur=true});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].on,m[k].cur?rev:"—",m[k].cur?cur.length:"—"]});
   return {cols:["区域 · 业态","门店数","营业中","本期营业额","本期订单"],
    rows:rows,total:["合计",own.length,
     own.filter(function(x){return gstate(x)==="active"}).length,rev,cur.length],
    note:"门店未填城市/业态时归入未填；"+gnote}}
  if(sub==="渠道汇总")return repBuildTable("biz","渠道占比");
  if(sub==="支付汇总"){
   /* 同财务支付汇总口径:挂账还款按还款方式计入本期(伪账单),上期/同比仍账单口径 */
   var _gcur=tag(cur,function(b){return b.method});
   (S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    if(dataPayF&&r.method!==dataPayF)return;
    if(dataCtxF){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
     if(((_ob&&_ob.ctx)||"table")!==dataCtxF)return}
    _gcur.push({paid:r.amount||0,_k:r.method||"其他"})});
   var _gt=repAggRows(_gcur,tag(prev,function(b){return b.method}),
    tag(yoy,function(b){return b.method}),"支付方式");
   _gt.note="挂账还款已按还款方式计入本期实收，与财务支付汇总同口径；上期/去年同期为账单口径。"+gnote;
   return _gt}
  if(sub==="菜品销售汇总")return repBuildTable("biz","菜品排行");
  if(sub==="分类毛利汇总")return repBuildTable("biz","分类销售");
  if(sub==="档口出品汇总")return repBuildTable("biz","档口出品");
  if(sub==="会员汇总"){
   var mb=cur.filter(function(b){return b.memberPhone});
   var lv={};(S.members||[]).forEach(function(x){
    lv[x.level||"未分级"]=(lv[x.level||"未分级"]||0)+1});
   var rows=[["集团会员总数",(S.members||[]).length],
    ["本期会员订单",mb.length],
    ["本期会员营收",gsum(mb,function(b){return b.paid||0})],
    ["会员营收占比",rev?gsum(mb,function(b){return b.paid||0})/rev*100:0],
    ["储值余额合计",gsum(S.members||[],function(x){return x.balance||0})],
    ["赠送余额合计",gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分合计",gsum(S.members||[],function(x){return x.points||0})]]
    .concat(Object.keys(lv).map(function(k){return ["等级 · "+k,lv[k]+" 人"]}));
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="储值积分负债"){
   var led=allMemberLedger().filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))});
   var rows=[["储值余额（含赠送）",gsum(S.members||[],function(x){return x.balance||0})],
    ["其中赠送余额",gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分余额（分）",gsum(S.members||[],function(x){return x.points||0})],
    ["本期充值",gsum(led.filter(function(x){return x.type==="储值"||x.type==="开卡费"}),
      function(x){return x.amount||0})],
    ["本期余额抵扣",gsum(cur,function(b){return b.balUsed||0})],
    ["本期积分抵扣",gsum(cur,function(b){return b.pointsAmt||0})],
    ["本期券抵扣",gsum(cur,function(b){return b.coupon||0})]];
   return {cols:["负债/核销科目","金额"],rows:rows,
    total:["储值负债合计（含赠送）",rows[0][1]],note:"赠送是余额子集不重复计。"+gnote}}
  if(sub==="优惠券汇总"){
   var rows=(S.coupons||[]).map(function(x){
    return [x.name,x.type||"",x.amount||x.value||0,x.issued||0,x.used||0,
     x.stock||0,x.issued?(x.used||0)/x.issued*100:0,
     (typeof grpItemSel==="function"&&gc.g)?grpItemSel(gc,x).length+" 家":"—"]});
   return {cols:["优惠券","类型","面额金额","发放","已用","库存","核销率","适用门店"],
    rows:rows,total:["合计","","",gsum(rows,function(r){return r[3]}),
     gsum(rows,function(r){return r[4]}),gsum(rows,function(r){return r[5]}),0,""],
    note:gnote}}
  if(sub==="营销活动汇总"){
   var rows=(S.promos||[]).map(function(x){
    return [x.name,x.type||"",x.channel||"",x.on?"进行中":"已停用",
     x.used||0,x.revenue||0,x.budget||0,
     (typeof grpItemSel==="function"&&gc.g)?grpItemSel(gc,x).length+" 家":"—"]})
    .sort(function(a,b){return b[5]-a[5]});
   return {cols:["活动","类型","渠道","状态","核销/使用","带动营收","预算金额","适用门店"],
    rows:rows,total:["合计","","","",gsum(rows,function(r){return r[4]}),
     gsum(rows,function(r){return r[5]}),gsum(rows,function(r){return r[6]}),""],
    note:gnote}}
  if(sub==="库存汇总"){
   var inv=S.inventory||[];
   var rows=inv.map(function(x){
    return [x.name,x.cat||x.category||"",x.qty||0,x.unit||"",x.warn||0,
     (x.qty||0)*(x.cost||0),(x.qty||0)<=(x.warn||0)?"低库存":"正常"]})
    .sort(function(a,b){return b[5]-a[5]});
   return {cols:["原料","分类","现存数量","单位","预警线","库存金额","状态"],
    rows:rows,total:["合计",inv.length+" 种","","","",
     gsum(rows,function(r){return r[5]}),
     inv.filter(function(x){return (x.qty||0)<=(x.warn||0)}).length+" 项低库存"],
    note:gnote}}
  if(sub==="采购供应链汇总"){
   var po=S.purchaseOrders||[];
   var so=(S.supply&&S.supply.orders)||[];
   var rows=[["采购单总数",po.length],
    ["待到货采购",po.filter(function(x){return x.status==="待到货"}).length],
    ["供应商数",(S.suppliers||[]).length],
    ["供应链订单",so.length],
    ["供应链在途",so.filter(function(x){
      return x.status!=="已签收"&&x.status!=="已取消"}).length],
    ["库存总值",gsum(S.inventory||[],function(x){
      return (x.qty||0)*(x.cost||0)})],
    ["低库存原料",(S.inventory||[]).filter(function(x){
      return (x.qty||0)<=(x.warn||0)}).length]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="人员考勤汇总"){
   var cc=(typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]};
   var hq=(gc.g?gc.g.name:"集团")+"总部";
   var ppl=(cc.people||[]).filter(function(x){
    return x.store===hq||own.some(function(o){
      return (o.storeName||o.name)===x.store})});
   var att=(cc.attend||[]).filter(function(a){return repInRange(a.date)});
   var byStore={};
   ppl.forEach(function(x){
    var k=x.store||"未分门店";
    if(!byStore[k])byStore[k]={n:0,admin:0,on:0,att:0};
    byStore[k].n++;if(x.admin)byStore[k].admin++;
    if(x.online)byStore[k].on++;
    byStore[k].att+=att.filter(function(a){
      return a.personId===x.id}).length});
   var rows=Object.keys(byStore).map(function(k){
    return [k,byStore[k].n,byStore[k].admin,byStore[k].on,byStore[k].att]});
   return {cols:["门店/总部","人数","管理员","在线","本期打卡天数"],
    rows:rows,total:["合计",ppl.length,
     gsum(rows,function(r){return r[2]}),gsum(rows,function(r){return r[3]}),
     gsum(rows,function(r){return r[4]})],note:gnote}}
  if(sub==="预订等位汇总"){
   var rs=(S.reservations||[]).filter(function(r){return repInRange(r.date)});
   var wq=S.waitCall||[];
   var rows=[["本期预订",rs.length],
    ["已到店",rs.filter(function(r){return r.status==="已到店"}).length],
    ["已取消",rs.filter(function(r){return r.status==="已取消"}).length],
    ["预订人数",gsum(rs,function(r){return r.people||0})],
    ["到店率",rs.length?rs.filter(function(r){
      return r.status==="已到店"}).length/rs.length*100:0],
    ["等位等待中",wq.filter(function(q){return q.status==="waiting"}).length],
    ["等位已叫号",wq.filter(function(q){return q.status==="called"}).length],
    ["等位已入座",wq.filter(function(q){return q.status==="seated"}).length]];
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="外卖汇总")return repBuildTable("delivery","外卖汇总");
  if(sub==="财务汇总"){
   var led2=(S.stockLedger||[]).filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))});
   var loss=gsum(led2.filter(function(x){return x.type==="损耗"}),
    function(x){return Math.abs(x.amt||0)});
   var rows=[["菜品原价销售额",dishRev],["食材成本",dishCost],
    ["毛利（原价−成本）",dishRev-dishCost],
    ["毛利率",dishRev?(dishRev-dishCost)/dishRev*100:0],
    ["优惠等差额（实收−原价）",rev-dishRev],["实收营业额",rev],
    ["库存损耗",loss],["利润测算（实收−成本−损耗）",rev-dishCost-loss],
    ["现金收款",gsum(cur.filter(function(b){return b.method==="现金"}),
      function(b){return b.paid||0})],
    ["线上/刷卡收款",gsum(cur.filter(function(b){
      return /微信|支付宝|云闪付|刷卡|组合/.test(b.method||"")}),
      function(b){return b.paid||0})],
    ["挂账应收（未结清）",gsum(cur,function(b){return creditOwedOf(b)})],
    ["挂账还款（期内）",gsum((S.creditPayments||[]).filter(function(r){
      return repInRange(r.bizDate||r.date)}),function(r){return r.amount||0})],
    ["退款金额",gsum(cur.filter(function(b){return b.refunded}),
      function(b){return b.paid||0})]];
   return {cols:["科目","金额"],rows:rows,total:null,
    note:"利润测算未含房租人工水电；"+gnote}}
  if(sub==="异常审计汇总")return repBuildTable("biz","异常审计");
  if(sub==="门店状态到期"){
   var rows=own.map(function(x){
    var left="—";
    if(x.expire){left=Math.round(
      (new Date(x.expire+"T12:00:00")-new Date(today()+"T12:00:00"))/86400000)}
    return [x.storeName||x.name||"",gstateName(x),x.expire||"",left,
     x.phone||""]}).sort(function(a,b){
      return (typeof a[3]==="number"?a[3]:99999)
       -(typeof b[3]==="number"?b[3]:99999)});
   return {cols:["门店","状态","到期日","剩余天数","账号手机"],rows:rows,
    total:["合计",own.length+" 家","",
     rows.filter(function(r){return typeof r[3]==="number"&&r[3]<=30}).length
      +" 家30天内到期",""],note:gnote}}
  if(sub==="统一设置覆盖"){
   var defs=(typeof GRP_SYNC_DEFS!=="undefined")?GRP_SYNC_DEFS:[];
   var rows=defs.map(function(d){
    var sel=(typeof grpSyncSel==="function"&&gc.g)?grpSyncSel(gc,d[0]):[];
    return [d[1],(gc.sy&&gc.sy[d[0]])?"已开启":"未开启",
     sel.length,own.length,own.length?sel.length/own.length*100:0,
     own.filter(function(x){return sel.indexOf(x.id)>=0})
      .map(function(x){return x.storeName||x.name}).join("、")]});
   return {cols:["统一设置","状态","已勾门店","旗下门店","覆盖率","适用门店"],
    rows:rows,total:null,note:gnote}}
  if(sub==="菜谱菜单覆盖"){
   var cats={};(S.dishes||[]).forEach(function(d){
    cats[d.cat||"其他"]=(cats[d.cat||"其他"]||0)+1});
   var rows=[["统一菜单菜品",(S.dishes||[]).length],
    ["菜单分类",Object.keys(cats).length],
    ["已沽清",(S.dishes||[]).filter(function(d){return d.soldout}).length],
    ["集团菜谱",(S.recipes||[]).length],
    ["菜谱原料项",gsum(S.recipes||[],function(r){
      return (r.items||[]).length})]]
    .concat(Object.keys(cats).map(function(k){
      return ["分类 · "+k,cats[k]+" 道"]}));
   return {cols:["指标","数值"],rows:rows,total:null,note:gnote}}
  if(sub==="集团经营诊断"){
   var low=(S.inventory||[]).filter(function(x){
    return (x.qty||0)<=(x.warn||0)});
   var rows=[["旗下门店",own.length+" 家，营业中 "
      +own.filter(function(x){return gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",rev],["本店客单价",cur.length?rev/cur.length:0],
    ["本店毛利率",dishRev?(dishRev-dishCost)/dishRev*100:0],
    ["会员营收占比",rev?gsum(cur.filter(function(b){return b.memberPhone}),
      function(b){return b.paid||0})/rev*100:0],
    ["低库存预警",low.length+" 项"
      +(low.length?"："+low.slice(0,5).map(function(x){return x.name}).join("、"):"")],
    ["已沽清菜品",(S.dishes||[]).filter(function(d){
      return d.soldout}).length+" 道"],
    ["30天内到期门店",own.filter(function(x){
      return x.expire&&Math.round((new Date(x.expire+"T12:00:00")
       -new Date(today()+"T12:00:00"))/86400000)<=30}).length+" 家"],
    ["待到货采购",(S.purchaseOrders||[]).filter(function(x){
      return x.status==="待到货"}).length+" 单"]];
   return {cols:["诊断指标","数值"],rows:rows,total:null,note:gnote}}
 return {cols:["项目","数值"],rows:[],total:null}
}
