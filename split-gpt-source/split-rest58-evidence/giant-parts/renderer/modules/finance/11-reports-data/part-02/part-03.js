  if(sub==="押金签单挂账"){
   var rows=cur.filter(function(b){
     return (b.deposit||0)>0||b.sign||/签单|挂账/.test(b.method||"")})
    .map(function(b){return [b.id,b.date,b.label,b.deposit||0,
     b.sign||"",b.method,b.paid||0]});
   var busyDep=S.tables.filter(function(t){return (t.deposit||0)>0})
    .map(function(t){return ["未结押金","",t.name,t.deposit,"","",""]});
   rows=rows.concat(busyDep);
   return {cols:["单号","日期","桌台","押金金额","签单单位","结账方式","实收金额"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+(r[3]||0)},0),"","",rows.reduce(function(a,r){
      return a+(typeof r[6]==="number"?r[6]:0)},0)]}}
  if(sub==="抹零"){
   var rb=cur.filter(function(b){return (b.roundOff||0)!==0});
   return {cols:["单号","日期","桌台","原价金额","抹零金额","实收金额","收银员"],
    rows:rb.map(function(b){return [b.id,b.date,b.label,b.subtotal||0,
     b.roundOff||0,b.paid||0,b.cashier||""]}),
    total:["合计","","",rb.reduce(function(a,b){
      return a+(b.subtotal||0)},0),rb.reduce(function(a,b){
      return a+(b.roundOff||0)},0),rb.reduce(function(a,b){
      return a+(b.paid||0)},0),""]}}
  if(sub==="服务费餐具费"){
   var rows=cur.filter(function(b){
     return (b.serviceFee||0)>0||(b.tablewareFee||0)>0
      ||(b.items||[]).some(function(i){
        return i.tableware||i.name==="餐具"})})
    .map(function(b){
     var ware=(b.tablewareFee||0)+(b.items||[])
      .filter(function(i){return i.tableware||i.name==="餐具"})
      .reduce(function(a,i){return a+i.price*i.qty},0);
     return [b.id,b.date,b.label,b.people||0,b.serviceFee||0,ware,
      (b.serviceFee||0)+ware]});
   return {cols:["单号","日期","桌台","人数","服务费","餐具费","费用合计"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+(r[3]||0)},0),rows.reduce(function(a,r){
      return a+(r[4]||0)},0),rows.reduce(function(a,r){
      return a+(r[5]||0)},0),rows.reduce(function(a,r){
      return a+(r[6]||0)},0)]}}
  if(sub==="未结账单"){
   var rows=S.tables.filter(function(t){
     return t.status==="busy"&&!t.link})
    .map(function(t){return [t.name,t.area,t.people||0,t.openedAt||"",
     (t.order||[]).length,orderTotal(t.order),t.deposit||0,t.waiter||""]});
   var holds=S.holds.map(function(hd,hi){return [hd.label||("挂单 "+(hi+1)+(hd.time?" "+hd.time:"")),
     hd.fast?"快餐":"堂食",0,hd.time||"", (hd.items||[]).length,
     orderTotal(hd.items||[]),hd.deposit||0,""]});
   rows=rows.concat(holds);
   return {cols:["桌台/挂单","区域","人数","开台时间","菜品数","待结金额","押金金额","服务员"],
    rows:rows,total:["合计","",rows.reduce(function(a,r){
      return a+(r[2]||0)},0),"","",rows.reduce(function(a,r){
      return a+(r[5]||0)},0),rows.reduce(function(a,r){
      return a+(r[6]||0)},0),""]}}
  if(sub==="取消单"){
   return {cols:["单号","日期","时间","桌台","取消金额","支付方式","会员"],
    rows:voided.map(function(b){return [b.id,b.date,b.time,b.label,
     b.paid||0,b.method,b.memberName||"散客"]}),
    total:["合计","","","",voided.reduce(function(a,b){
      return a+(b.paid||0)},0),"",""],
    note:"退单共 "+voided.length+" 单。"}}
  if(sub==="异常审计"){
   var _ret=0,_retAmt=0,_gift=0,_giftAmt=0;
   cur.concat(voided).forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"){_ret+=i.qty;_retAmt+=i.price*i.qty}
    if(isGiftItem(i)){_gift+=i.qty;_giftAmt+=i.price*i.qty}})});
   var _disc=cur.reduce(function(a,b){return a+(b.discountAmt||0)
     +(b.couponAmt||0)+(b.promoAmt||0)+(b.pointsAmt||0)+(b.roundAmt||0)},0);
   var _free=cur.filter(function(b){return b.method==="免单"});
   var _logN=function(re){return logsAll().filter(function(l){
     return re.test((l.act||"")+(l.detail||""))}).length};
   var _rows=[["退菜",_ret+" 份",_retAmt,"账单菜品状态"],
    ["赠菜",_gift+" 份",_giftAmt,"账单菜品状态"],
    ["折扣/券/活动/积分/抹零让利",cur.length+" 单",_disc,"结账让利合计"],
    ["免单",_free.length+" 单",_free.reduce(function(a,b){
      return a+(b.payable||b.total||0)},0),"免单账单"],
    ["退单",voided.length+" 单",voided.reduce(function(a,b){
      return a+(b.paid||0)},0),"已作废账单"],
    ["反结账",_logN(/反结账/)+" 次",0,"操作日志"],
    ["改价",_logN(/改价/)+" 次",0,"操作日志"],
    ["真支付退款",cur.filter(function(b){return b.refunded}).length+" 单",
     cur.filter(function(b){return b.refunded}).reduce(function(a,b){
      return a+(b.paid||0)},0),"原路退款账单"]];
   return {cols:["异常项目","数量","金额","口径"],rows:_rows,
    total:["合计","",_rows.reduce(function(a,r){return a+(r[2]||0)},0),""],
    note:"防跑冒滴漏：退菜、赠菜、让利、免单、退单、反结账、改价、退款集中看，金额为账单口径。"}}
  if(sub==="操作日志报表"){
   var logs=logsAll();
   return {cols:["时间","操作","详情"],
    rows:logs.map(function(l){return [l.t,l.act,l.detail]}),
    total:null,note:"全部操作日志（含归档），含反结账、退单、改价等。"}}
  if(sub==="桌台区域"){
   var areaOf={};S.tables.forEach(function(t){areaOf[t.name]=t.area});
   return aggTable(function(b){
    return areaOf[b.label]||(b.ctx==="fast"?"快餐/自提":"其他")},"区域")}
  if(sub==="桌台翻台"){
   var span=dataRangeMode==="custom"
    ?Math.max(1,Math.round((new Date(dataTo)-new Date(dataFrom))/86400000)+1)
    :Math.min(dataRange,3650);
   var tm=repAgg(tag(cur.filter(function(b){
     return (b.ctx||"table")==="table"}),function(b){return b.label}),
    function(b){return b._k});
   var rows=S.tables.map(function(t){
    var x=tm[t.name]||{n:0,amt:0};
    var mine=cur.filter(function(b){return b.label===t.name
     &&(b.ctx||"table")==="table"});
    var ppl=mine.reduce(function(a,b){return a+(b.people||0)},0);
    var gross=decRound(mine.reduce(function(a,b){
      return a+billGross(b)},0),2);
    return [t.name,t.area,t.seats||0,x.n,gross,decRound(x.amt,2),
     span?x.n/span:0,ppl,x.n?decRound(x.amt/x.n,2):0]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["桌台","区域","座位数","订单数","营业额（原价）","实收",
     "翻台率(次/天)","就餐人数","桌均实收"],rows:rows,
    total:["合计","",S.tables.reduce(function(a,t){
      return a+(t.seats||0)},0),rows.reduce(function(a,r){
      return a+r[3]},0),decRound(rows.reduce(function(a,r){
      return a+r[4]},0),2),decRound(rows.reduce(function(a,r){
      return a+r[5]},0),2),
     S.tables.length&&span?rows.reduce(function(a,r){
      return a+r[3]},0)/(S.tables.length*span):0,
     rows.reduce(function(a,r){return a+r[7]},0),0],
    note:"营业额=账单原价（菜品+费用），实收=实际收款，两列分开不混口径。"}}
  if(sub==="档口出品"){
   var ds=repDishAgg(cur),m={};
   ds.forEach(function(d){
    if(!m[d.station])m[d.station]={n:0,qty:0,rev:0};
    m[d.station].n++;m[d.station].qty+=d.qty;m[d.station].rev+=d.rev});
   var tot=ds.reduce(function(a,d){return a+d.rev},0);
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].qty,m[k].rev,tot?m[k].rev/tot*100:0]})
    .sort(function(a,b){return b[3]-a[3]});
   return {cols:["档口","菜品种数","出品份数","销售额","占比"],rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     tot,100]}}
  if(sub==="口味做法"){
   var m={};
   cur.forEach(function(b){(b.items||[]).forEach(function(i){
    if(i.status==="returned"||isGiftItem(i))return;
    var note=(i.note||"").trim()||"无备注";
    note.split(/[，,、;；\/]/).forEach(function(part){
     part=part.trim();if(!part)return;
     if(!m[part])m[part]={n:0,qty:0,rev:0};
     m[part].n++;m[part].qty+=i.qty;m[part].rev+=i.price*i.qty})})});
   var rows=Object.keys(m).map(function(k){
    return [k,m[k].n,m[k].qty,m[k].rev]})
    .sort(function(a,b){return b[2]-a[2]});
   return {cols:["口味/做法备注","出现单次","份数","关联销售额"],rows:rows,
    total:null}}
  if(sub==="套餐"||sub==="称重"||sub==="临时菜"){
   var ds=repDishAgg(cur).filter(function(d){
    return sub==="套餐"?d.combo:sub==="称重"?d.weighed:d.temp});
   var rows=ds.map(function(d){
    return [d.name,d.cat,d.qty,sub==="称重"?d.weight:d.rev,
     d.rev,d.cost,d.rev? (d.rev-d.cost)/d.rev*100:0]})
    .sort(function(a,b){return b[4]-a[4]});
   return {cols:["菜品","分类","销量",sub==="称重"?"重量(斤)":"销售额",
     "销售额","成本金额","毛利率"],rows:rows,
    total:["合计","",rows.reduce(function(a,r){return a+r[2]},0),
     rows.reduce(function(a,r){return a+(typeof r[3]==="number"?r[3]:0)},0),
     rows.reduce(function(a,r){return a+r[4]},0),
     rows.reduce(function(a,r){return a+r[5]},0),0]}}
  if(sub==="沽清"){
   var ds=repDishAgg(cur),sold={};
   ds.forEach(function(d){sold[d.name]=d});
   var rows=S.dishes.filter(function(d){return d.soldout})
    .map(function(d){var x=sold[d.name];
     return [d.name,d.cat,d.price,x?x.qty:0,x?x.rev:0,"已沽清"]});
   return {cols:["菜品","分类","售价","期内销量","期内销售额","状态"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+r[3]},0),rows.reduce(function(a,r){return a+r[4]},0),""]}}
  if(sub==="等位"){
   var wq=(S.waitCall||[]);
   return {cols:["号码","姓名","人数","预约时间","状态","取号时间"],
    rows:wq.map(function(q){return [q.num,q.name,q.people,q.time||"立即",
     q.status==="waiting"?"等待中":q.status==="called"?"已叫号"
      :q.status==="seated"?"已入座":"已取消",q.createdAt||""]}),
    total:["合计","",wq.reduce(function(a,q){return a+(q.people||0)},0),
     "","",""],
    note:"等待中 "+wq.filter(function(q){
      return q.status==="waiting"}).length+" 组，已叫号 "
     +wq.filter(function(q){return q.status==="called"}).length+" 组。"}}
  if(sub==="预订到店率"){
   var rs=resScope(S.reservations,"sales").filter(function(r){return repInRange(r.date)});
   var m={};
   rs.forEach(function(r){
    var k=r.date;if(!m[k])m[k]={n:0,done:0,cancel:0,people:0};
    m[k].n++;m[k].people+=r.people||0;
    if(r.status==="已到店")m[k].done++;
    if(r.status==="已取消")m[k].cancel++});
   var rows=Object.keys(m).sort().reverse().map(function(k){
    var x=m[k];return [k,x.n,x.done,x.cancel,x.people,
     x.n?x.done/x.n*100:0]});
   var tn=rs.length,td=rs.filter(function(r){
     return r.status==="已到店"}).length;
   return {cols:["日期","预订数","已到店","已取消","预订人数","到店率"],
    rows:rows,total:["合计",tn,td,rs.filter(function(r){
      return r.status==="已取消"}).length,
     rs.reduce(function(a,r){return a+(r.people||0)},0),
     tn?td/tn*100:0]}}
  if(sub==="ABC菜单工程"||sub==="常点菜"||sub==="菜单汰换"){
   var dsx=repDishAgg(cur);
   var totX=dsx.reduce(function(a,d){return a+d.rev},0);
   if(sub==="常点菜"){
    var hot=dsx.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev}).slice(0,20);
    return {cols:["排名","菜品","分类","销量","销售额","占比"],
     rows:hot.map(function(d,i){return [i+1,d.name,d.cat,d.qty,d.rev,totX?d.rev/totX*100:0]}),
     total:["合计","","",hot.reduce(function(a,d){return a+d.qty},0),
      hot.reduce(function(a,d){return a+d.rev},0),
      totX?hot.reduce(function(a,d){return a+d.rev},0)/totX*100:0],
     note:"按所选日期范围销量前20。"}}
   if(sub==="ABC菜单工程"){
    var abc=dsx.slice().sort(function(a,b){return b.rev-a.rev}),accX=0;
    return {cols:["菜品","分类","销量","销售额","占比","累计占比","ABC","毛利率","建议"],
     rows:abc.map(function(d){var beforeX=totX?accX/totX*100:100;accX+=d.rev;
      var cum=totX?accX/totX*100:0;
      var lv=beforeX<70?"A":beforeX<90?"B":"C";
      return [d.name,d.cat,d.qty,d.rev,totX?d.rev/totX*100:0,cum,lv,
       d.rev?(d.rev-d.cost)/d.rev*100:0,
       lv==="A"?"主推":lv==="B"?"保留":"观察/汰换"]}),
     total:["合计","",abc.reduce(function(a,d){return a+d.qty},0),totX,totX?100:0,"","","",""],
     note:"按销售额累计占比分级：累计前70%为A、70%–90%为B、其余为C。"}}
   var soldX={};dsx.forEach(function(d){soldX[d.name]=d});
   var allX=(S.dishes||[]).map(function(d){
     return soldX[d.name]||{name:d.name,cat:d.cat||"其他",qty:0,rev:0,cost:0}});
   dsx.forEach(function(d){if(!allX.some(function(x){return x.name===d.name}))allX.push(d)});
   allX.sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
   var thirdX=Math.max(1,Math.ceil(allX.length/3));
   return {cols:["菜品","分类","销量","销售额","毛利率","建议"],
    rows:allX.map(function(d,i){
     return [d.name,d.cat,d.qty,d.rev,d.rev?(d.rev-d.cost)/d.rev*100:0,
      !d.qty?"零销量·考虑淘汰/改配方":
      i<thirdX?"引流/主推":
      i>=allX.length-thirdX?"考虑淘汰/改配方":"保留"]}),
    total:["合计","",allX.reduce(function(a,d){return a+d.qty},0),totX,"",""],
    note:"按所选日期范围销量排行，含零销量菜品；查近30天请选近30天。"}}
  if(sub==="菜品排行"||sub==="分类销售"||sub==="滞销菜品"){
   var ds=repDishAgg(cur);
   if(sub==="分类销售"){
    var m={};ds.forEach(function(d){
     if(!m[d.cat])m[d.cat]={qty:0,rev:0,cost:0};
     m[d.cat].qty+=d.qty;m[d.cat].rev+=d.rev;m[d.cat].cost+=d.cost});
    var tot=ds.reduce(function(a,d){return a+d.rev},0);
    var rows=Object.keys(m).map(function(k){
     return [k,m[k].qty,m[k].rev,tot?m[k].rev/tot*100:0,m[k].cost,
      m[k].rev?(m[k].rev-m[k].cost)/m[k].rev*100:0]})
     .sort(function(a,b){return b[2]-a[2]});
    return {cols:["分类","销量","销售额","占比","成本金额","毛利率"],
     rows:rows,total:["合计",rows.reduce(function(a,r){
       return a+r[1]},0),tot,tot?100:0,rows.reduce(function(a,r){
       return a+r[4]},0),tot?(tot-rows.reduce(function(a,r){return a+r[4]},0))/tot*100:0]}}
   var soldNames={};ds.forEach(function(d){soldNames[d.name]=1});
   var list=sub==="滞销菜品"
    ?ds.slice().sort(function(a,b){return a.qty-b.qty||a.rev-b.rev})
    :ds.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
   var tot2=ds.reduce(function(a,d){return a+d.rev},0);
   var rows=list.map(function(d,i){
    return [i+1,d.name,d.cat,d.qty,d.rev,tot2?d.rev/tot2*100:0,
     d.cost,d.rev?(d.rev-d.cost)/d.rev*100:0]});
   return {cols:["排名","菜品","分类","销量","销售额","占比","成本金额","毛利率"],
    rows:rows,total:["合计","","",rows.reduce(function(a,r){
      return a+r[3]},0),tot2,tot2?100:0,rows.reduce(function(a,r){
      return a+r[6]},0),tot2?(tot2-rows.reduce(function(a,r){return a+r[6]},0))/tot2*100:0],
    note:sub==="滞销菜品"?"零销量 "
     +S.dishes.filter(function(d){return !soldNames[d.name]}).length
     +" 道："+S.dishes.filter(function(d){return !soldNames[d.name]})
      .slice(0,12).map(function(d){return d.name}).join("、"):""}}
  if(sub==="渠道占比"){
   ensureDelivery();
   var dl=S.delivery.orders.filter(function(o){
    return repInRange(o.date)
     &&["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0});
   var dine=cur.filter(function(b){return (b.ctx||"table")!=="fast"});
   var fast=cur.filter(function(b){return b.ctx==="fast"});
   var rows=[["堂食",dine.length,dine.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["快餐/自提",fast.length,fast.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["外卖",dl.length,dl.reduce(function(a,o){
      return a+dlOrderTotal(o)},0)]];
   var tot=rows.reduce(function(a,r){return a+r[2]},0);
   rows=rows.map(function(r){
    return [r[0],r[1],r[2],tot?r[2]/tot*100:0,r[1]?r[2]/r[1]:0]});
   return {cols:["渠道","订单数","金额","占比","客单价"],rows:rows,
    total:["合计",rows.reduce(function(a,r){return a+r[1]},0),tot,tot?100:0,(function(){var n=rows.reduce(function(a,r){return a+r[1]},0);return n?tot/n:0})()],
    note:"外卖与账单分开合计"}}
 return {cols:["项目","数值"],rows:[],total:null}
}
