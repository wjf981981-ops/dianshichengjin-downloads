/* split-deep2: modules/staff/02-login-cloud-kds.js 第953-1746行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function syncBucketOf(id,n){var h=0x811c9dc5,str=String(id||"");
 for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}
 h^=h>>>16;h=Math.imul(h,0x45d9f3b)>>>0;h^=h>>>16;return (h>>>0)%n}
/* 记录级合并(客户端): 桌台菜品/账单/挂单等按记录并集, 并发加菜不丢、结账不复活 */
function syncRecHash(o){var c={};Object.keys(o||{}).forEach(function(k){
  if(k==="_u"||k==="_dq")return;c[k]=o[k]});return syncHash(JSON.stringify(c))}
function syncStampRecords(meta){
 var nowMs=Date.now(),st=meta._rec||(meta._rec={tables:{},holds:{},queue:{},reservations:{}});
 (S.tables||[]).forEach(function(t){if(!t||t.id==null)return;
  var prev=st.tables[t.id]||{items:{}},curItems={};
  (t.order||[]).forEach(function(it){if(!it||it.key==null)return;
   var h=syncRecHash(it),pi=prev.items[it.key];
   if(!pi||pi.h!==h){it._dq=pi?(+it.qty||0)-(+pi.qty||0):0;it._u=nowMs}
   else it._dq=0;
   curItems[it.key]={h:h,qty:+it.qty||0}});
  if(!t._gone)t._gone={};
  Object.keys(prev.items).forEach(function(k){
   if(!curItems[k]&&!t._gone[k])t._gone[k]=nowMs});
  var th=syncRecHash(Object.assign({},t,{order:undefined}));
  if(prev.h!==th)t._u=nowMs;
  st.tables[t.id]={h:th,items:curItems}});
 [["holds",S.holds],["queue",S.queue],["reservations",S.reservations]].forEach(function(pair){
  var name=pair[0],arr=pair[1]||[],prev=st[name]||{},cur={};
  arr.forEach(function(r){if(!r||r.id==null)return;var h=syncRecHash(r);
   if(!prev[r.id]||prev[r.id].h!==h)r._u=nowMs;cur[r.id]={h:h}});
  Object.keys(prev).forEach(function(id){
   if(!cur[id]&&!prev[id].del)cur[id]={h:"",del:nowMs};
   else if(!cur[id])cur[id]=prev[id]});
  st[name]=cur});
 meta._rec=st}
function syncTombstones(name,meta){
 var st=(meta._rec||{})[name]||{},out=[];
 Object.keys(st).forEach(function(id){if(st[id].del)out.push({id:id,_del:1,_u:st[id].del})});
 return out}

/* 会员基准快照: 除余额四字段外带券已用集合与权益卡次数,
   云同步合并券/卡时才能三方判断, 不被整对象覆盖吞掉核销 */
function syncMemberBase(m){var b={balance:+m.balance||0,giftBalance:+m.giftBalance||0,
  points:+m.points||0,totalSpent:+m.totalSpent||0,usedCouponIds:[],cards:{}};
 (m.coupons||[]).forEach(function(c){if(c&&c.id!=null&&c.used)b.usedCouponIds.push(String(c.id))});
 (m.cards||[]).forEach(function(c){if(c&&c.id!=null)b.cards[String(c.id)]={
  usesLeft:(typeof c.usesLeft==="number"?c.usesLeft:null),
  cycleKey:c.cycleKey||"",
  dailyDate:(c.dailyUsed&&c.dailyUsed.date)||"",
  dailyN:(c.dailyUsed&&+c.dailyUsed.n)||0}});
 return b}
/* 同一张会员券出现在多张有效账单 = 重复核销: 最早一单正常,
   后面的账单标记异常(不删账单不改金额, 留给老板核对) */
function flagDupCouponBills(bills){
 if(!Array.isArray(bills))return 0;
 var byCoupon={},flagged=0;
 bills.forEach(function(b){if(!b||b.voided||b.refunded)return;
  var ids=(b.memberCouponIds&&b.memberCouponIds.length)?b.memberCouponIds
   :(b.memberCouponId?[{id:b.memberCouponId}]:[]);
  ids.forEach(function(x){var cid=(x&&x.id)||x;
   if(!cid||(x&&x.isCard)||String(cid).indexOf("card:")===0)return;
   (byCoupon[cid]=byCoupon[cid]||[]).push(b)})});
 Object.keys(byCoupon).forEach(function(cid){
  var list=byCoupon[cid].slice().sort(function(a,b){
   var ka=String(a.date||"")+" "+String(a.time||""),kb=String(b.date||"")+" "+String(b.time||"");
   return ka<kb?-1:ka>kb?1:(+a._u||0)-(+b._u||0)});
  var seen={};list=list.filter(function(b){
   if(seen[b.id])return false;seen[b.id]=1;return true});
  list.slice(1).forEach(function(b){
   if(!b.couponDup){b.couponDup=true;flagged++}
   /* T436 重复核销自动退单: 后单作废不计营业额, 优惠额记应追回, 留审计 */
   b.voided=true;b.voidReason="同一优惠券重复核销自动退单（券 "+cid+"）";
   b.couponRefundDue=Math.round((+(b.couponAmt||b.coupon||b.discountAmt)||0)*100)/100;
   b.couponAnomaly="同一优惠券重复核销已自动退单（券 "+cid+"，首单 "+list[0].id
    +"，应追回优惠 "+b.couponRefundDue+" 元）"})});
 return flagged}
function markCardOverUseBill(cardId){
 try{var list=(window.S&&S.bills||[]).filter(function(b){
   return b&&!b.voided&&!b.refunded&&(b.memberCouponIds||[]).some(function(x){
    return x&&(x.cardId===cardId||x.id==="card:"+cardId)})});
  list.sort(function(a,b){return String(a.date||"")+String(a.time||"")
   <String(b.date||"")+String(b.time||"")?-1:1});
  var last=list[list.length-1];
  if(last){last.cardOverUse=true;
   /* T437 超额补偿: 超额单记应补偿次数/金额, 异常单不计权益核销 */
   last.cardCompensationDue=1;
   last.couponAnomaly="权益卡次数超额核销（卡 "+cardId+"），已记应补偿1次，请向顾客补次数或退款"}}catch(e){}}
/* 云同步会员合并: 优惠券逐张三方合并(已用优先, 退款退券不被覆盖),
   权益卡 usesLeft/dailyUsed 按基准增量合并, 超扣钳0并标记异常 */
function mergeMemberCouponsCards(mergedM,ex,r,base){
 function clone(o){return JSON.parse(JSON.stringify(o))}
 var cMap={},cOrder=[];
 [ex.coupons||[],r.coupons||[]].forEach(function(arr,side){
  arr.forEach(function(c){if(!c)return;
   var k=c.id!=null?String(c.id):"__noid_"+side+"_"+cOrder.length;
   if(!cMap[k]){cMap[k]={};cOrder.push(k)}
   cMap[k][side===0?"local":"remote"]=c})});
 mergedM.coupons=cOrder.map(function(k){
  var pair=cMap[k],lc=pair.local,rc=pair.remote;
  if(!lc)return clone(rc);if(!rc)return clone(lc);
  var baseUsed=(base&&Array.isArray(base.usedCouponIds))
   ?base.usedCouponIds.indexOf(k)>=0:null,pick=null;
  if(baseUsed!==null){
   var lCh=!!lc.used!==baseUsed,rCh=!!rc.used!==baseUsed;
   if(lCh&&!rCh)pick=lc;else if(rCh&&!lCh)pick=rc;
   else if(!lCh&&!rCh)pick=rc}
  if(!pick){
   if(lc.used&&rc.used){
    pick=String(lc.usedAt||"")<=String(rc.usedAt||"")?lc:rc;
    var out=clone(pick);
    if(lc.usedBillId&&rc.usedBillId&&lc.usedBillId!==rc.usedBillId){
     out.dupUse=true;
     out.dupAnomaly="同一优惠券两台同时核销（"+lc.usedBillId+" / "+rc.usedBillId+"）"}
    return out}
   pick=lc.used?lc:rc}
  return clone(pick)});
 var kMap={},kOrder=[];
 [ex.cards||[],r.cards||[]].forEach(function(arr,side){
  arr.forEach(function(c){if(!c)return;
   var k=c.id!=null?String(c.id):"__noid_"+side+"_"+kOrder.length;
   if(!kMap[k]){kMap[k]={};kOrder.push(k)}
   kMap[k][side===0?"local":"remote"]=c})});
 mergedM.cards=kOrder.map(function(k){
  var pair=kMap[k],lc=pair.local,rc=pair.remote;
  if(!lc)return clone(rc);if(!rc)return clone(lc);
  var out=clone(rc),bc=(base&&base.cards)?base.cards[k]:null;
  if(typeof lc.usesLeft==="number"&&typeof rc.usesLeft==="number"){
   if(bc&&typeof bc.usesLeft==="number"
      &&lc.cycleKey!==rc.cycleKey&&bc.cycleKey){
    /* 一边已跨周期重置一边没重置: 以重置边为准, 不做增量叠加 */
    if(lc.cycleKey!==bc.cycleKey&&rc.cycleKey===bc.cycleKey){
     out.usesLeft=lc.usesLeft;out.cycleKey=lc.cycleKey}
    else if(rc.cycleKey!==bc.cycleKey&&lc.cycleKey===bc.cycleKey){
     out.usesLeft=rc.usesLeft;out.cycleKey=rc.cycleKey}
    else out.usesLeft=Math.min(lc.usesLeft,rc.usesLeft)}
   else if(bc&&typeof bc.usesLeft==="number"){
    if(lc.usesLeft===rc.usesLeft&&lc.usesLeft>bc.usesLeft)
     out.usesLeft=lc.usesLeft; /* 两边同值增加=同一次重置/续卡, 不叠加 */
    else{var mergedUses=rc.usesLeft+(lc.usesLeft-bc.usesLeft);
     if(mergedUses<0){out.usesLeft=0;out._overUsed=true;
      out._overAnomaly="权益卡次数超额核销（合并后应为 "+mergedUses+" 次，已钳制为0）";
      markCardOverUseBill(k)}
     else out.usesLeft=mergedUses}}
   else out.usesLeft=Math.min(lc.usesLeft,rc.usesLeft)}
  var ld=lc.dailyUsed,rd=rc.dailyUsed;
  if(ld&&rd){
   if(ld.date===rd.date){
    var bn=(bc&&bc.dailyDate===ld.date)?bc.dailyN:null;
    out.dailyUsed={date:ld.date,n:bn===null
     ?Math.max(+ld.n||0,+rd.n||0)
     :Math.max(0,(+rd.n||0)+((+ld.n||0)-bn))}}
   else out.dailyUsed=clone(String(ld.date||"")>String(rd.date||"")?ld:rd)}
  else if(ld&&!rd)out.dailyUsed=clone(ld);
  return out});
 return mergedM}

function syncMergeLocal(key,localArr,inArr){
 if(!Array.isArray(inArr))return localArr;
 var map={},order=[],noId=[];
 (localArr||[]).forEach(function(r){if(r&&r.id!=null){map[r.id]=r;order.push(r.id)}
  else if(r)noId.push(r)});
 inArr.forEach(function(r){if(!r)return;
  if(r.id==null){noId.push(r);return}
  var ex=map[r.id];
  if(!ex){if(!r._del){map[r.id]=r;order.push(r.id)}return}
  if(r._del){if((+r._u||0)>=(+ex._u||0)){delete map[r.id];
    order=order.filter(function(x){return x!==r.id})}return}
  /* members 两边改成一样也可能是两笔独立操作(各用1次卡/各扣余额),
     不能当已同步跳过, 必须走增量合并 */
  if(JSON.stringify(ex)===JSON.stringify(r)&&key!=="members")return;
  if(key==="tables"){
   var gone=Object.assign({},ex._gone||{});
   Object.keys(r._gone||{}).forEach(function(k){gone[k]=Math.max(gone[k]||0,r._gone[k])});
   var items={},iorder=[];
   (ex.order||[]).concat(r.order||[]).forEach(function(it){
    if(!it||it.key==null)return;
    if(!items[it.key]){items[it.key]=it;iorder.push(it.key)}
    else if((+it._u||0)>=(+items[it.key]._u||0)){
     var keepQty=items[it.key].qty;items[it.key]=it;
     if(typeof it._dq==="number"&&it._dq!==0&&(+it._u||0)>(+ex._u||0))
      items[it.key].qty=Math.max(0,(+keepQty||0)+it._dq)}});
   var merged=Object.assign({},ex,r);merged._gone=gone;
   merged.order=iorder.map(function(k){return items[k]})
    .filter(function(it){return !(gone[it.key]&&(+it._u||0)<=gone[it.key])});
   if(merged.order.some(function(i){return i.status!=="returned"}))merged.status="busy";
   else if(!merged.order.length&&(+r._u||0)>=(+ex._u||0)){merged.status=r.status;
    if(r.status!=="busy"){merged.openedAt=r.openedAt||"";merged.openedAtISO=r.openedAtISO||""}}
   merged.people=Math.max(+ex.people||0,+r.people||0);
   merged._u=Math.max(+ex._u||0,+r._u||0);
   map[r.id]=merged;return}
  if(key==="creditPayments"){
   /* 还款流水并集: 同 idemKey 是同一笔重试只留一条, 不同 idemKey 两笔都留,
      超还由 creditNormalizeBills 封顶 creditPaid 并标记 creditOverpaid */
   var _win=(+r._u||0)>=(+ex._u||0)?r:ex;map[r.id]=_win;return}
  if(key==="bills"){
   /* 已还金额只增不减: 旧版本账单不能把 creditPaid 覆盖回去 */
   var _bw=(+r._u||0)>=(+ex._u||0)?Object.assign({},r):Object.assign({},ex);
   var _cp=Math.max(+ex.creditPaid||0,+r.creditPaid||0);
   if(_cp>0){_bw.creditPaid=_cp;
    if((_bw.creditAmt||0)>0&&_cp>=_bw.creditAmt-0.001)_bw.creditSettled=true}
   if((r.refunded||r.voided)&&!(ex.refunded||ex.voided))_bw=Object.assign({},r,{creditPaid:_cp});
   if((ex.refunded||ex.voided)&&!(r.refunded||r.voided))_bw=Object.assign({},ex,{creditPaid:_cp});
   map[r.id]=_bw;return}
  if((r.refunded||r.voided)&&!(ex.refunded||ex.voided)){map[r.id]=r;return}
  if((ex.refunded||ex.voided)&&!(r.refunded||r.voided))return;
  if(key==="members"){
   var mergedM=Object.assign({},ex,r),base=null;
   try{base=(syncMeta()._mbase||{})[r.id]}catch(e){}
   if(!base&&(r._base||ex._base))base=r._base||ex._base;
   if(base){
    ["balance","giftBalance","points","totalSpent"].forEach(function(f){
     if(typeof base[f]==="number"&&typeof ex[f]==="number"&&typeof r[f]==="number"){
      var _raw=Math.round((r[f]+(ex[f]-base[f]))*100)/100;
      /* 两笔都扣: 增量叠加不丢一笔; 合并为负=透支, 钳0并标记待核,
         不能静默吞掉超扣部分(余额100两笔各扣80 -> 0 + 透支60标记) */
      if(_raw<0&&f!=="totalSpent"){mergedM._overdraft=mergedM._overdraft||{};
       mergedM._overdraft[f]=-_raw;
       mergedM._overdraftAnomaly="会员"+({balance:"余额",giftBalance:"赠送余额",
        points:"积分"}[f]||f)+"多机并发超扣 "+(-_raw)+"，已钳制为0，请核对账单"}
      mergedM[f]=Math.max(0,_raw)}})}
   else if((+ex._balAt||0)>(+r._balAt||0)){
    /* 无基线(新设备首拉/清缓存): 本机余额变动更新则保留本机,
       不让云端旧值覆盖本机刚充的储值; 云端更新时仍以云端为准 */
    ["balance","giftBalance","points","totalSpent"].forEach(function(f){
     if(typeof ex[f]==="number")mergedM[f]=ex[f]})}
    if((mergedM.giftBalance||0)>mergedM.balance)
     mergedM.giftBalance=mergedM.balance;
    mergeMemberCouponsCards(mergedM,ex,r,base);
    delete mergedM._base;
   mergedM._balAt=Math.max(+ex._balAt||0,+r._balAt||0);
   mergedM._u=Math.max(+ex._u||0,+r._u||0);map[r.id]=mergedM;return}
  if((+r._u||0)>=(+ex._u||0))map[r.id]=r});
 var out=order.map(function(id){return map[id]}).filter(Boolean);
 if(key==="creditPayments"){var _seenIk={};
  out=out.filter(function(r){if(!r.idemKey)return true;
   if(_seenIk[r.idemKey])return false;_seenIk[r.idemKey]=1;return true})}
 if(key==="bills"){var seenCk={};
  out.slice().sort(function(a,b){return (+a._u||0)-(+b._u||0)}).forEach(function(b){
   if(!b.checkoutKey||b.voided)return;
   if(b.split&&String(b.checkoutKey).indexOf("|split|")<0)return;
   if(seenCk[b.checkoutKey]){b.voided=true;b.dupCheckout=true}
    else seenCk[b.checkoutKey]=b.id});
   flagDupCouponBills(out)}
  var _seenJson={};out.forEach(function(r){_seenJson[JSON.stringify(r)]=1});
  noId.forEach(function(r){var j=JSON.stringify(r);
   if(!_seenJson[j]){_seenJson[j]=1;out.push(r)}});
  return out}
var _syncPendingMeta=null,_syncRetryN=0,_syncRetryTimer=null;
/* 超1.4MB分片: payload字符串切1MB片, key=原key~序号,
   payload={__dscjChunk,of,i,total,gen,data}; gen=整包哈希+长度防新旧代混拼。
   旧版客户端不认~key自动忽略, 新版拉取拼回原doc再走原合并。 */
var SYNC_CHUNK_MAX=1000000,_syncChunkCache={},_syncPendingMemberRows={};
function syncPushDoc(docs,meta,key,payload,nowS){
 var h=syncHash(payload),m=meta[key]||{version:0,hash:"",updated_at:0};
 if(m.hash===h)return false;
 m={version:(m.version||0)+1,hash:h,updated_at:nowS};meta[key]=m;
 if(payload.length<=1400000){
  docs.push({key:key,version:m.version,updated_at:nowS,
   payload:JSON.parse(payload)});return true}
 var total=Math.ceil(payload.length/SYNC_CHUNK_MAX),gen=h+"-"+payload.length;
 for(var i=0;i<total;i++){
  var data=payload.slice(i*SYNC_CHUNK_MAX,(i+1)*SYNC_CHUNK_MAX);
  var ck=key+"~"+i,ch=syncHash(data),cm=meta[ck]||{version:0,hash:"",updated_at:0};
  if(cm.hash!==ch||cm.gen!==gen){
   cm={version:(cm.version||0)+1,hash:ch,updated_at:nowS,gen:gen};meta[ck]=cm;
   docs.push({key:ck,version:cm.version,updated_at:nowS,
    payload:{__dscjChunk:1,of:key,i:i,total:total,gen:gen,data:data}})}}
 return true}
function syncReassembleChunks(docs){
 var plain=[],groups={};
 (docs||[]).forEach(function(doc){
  var p=doc&&doc.payload;
  if(p&&p.__dscjChunk&&p.of!=null)_syncChunkCache[doc.key]=doc;
  else plain.push(doc)});
 Object.keys(_syncChunkCache).forEach(function(ck){
  var doc=_syncChunkCache[ck],p=doc.payload;
  var gk=p.of+"|"+p.gen;
  if(!groups[gk])groups[gk]={of:p.of,total:p.total,parts:{},
   updated_at:0,version:0,device_id:doc.device_id};
  var g=groups[gk];g.parts[p.i]=p.data;
  if((doc.updated_at||0)>=g.updated_at){
   g.updated_at=doc.updated_at||0;g.device_id=doc.device_id}
  g.version=Math.max(g.version,doc.version||0)});
 var byOf={};
 Object.keys(groups).forEach(function(gk){
  var g=groups[gk];
  g.complete=Object.keys(g.parts).length>=g.total;
  if(!byOf[g.of])byOf[g.of]=[];
  byOf[g.of].push(g)});
 var incompleteNewer=false;
 Object.keys(byOf).forEach(function(of){
  var gs=byOf[of].sort(function(a,b){return b.updated_at-a.updated_at});
  var newest=gs[0];
  if(!newest.complete){incompleteNewer=true;return}
  if(plain.some(function(doc){return doc.key===of
   &&(doc.updated_at||0)>=newest.updated_at}))return;
  var str="";for(var i=0;i<newest.total;i++)str+=newest.parts[i]||"";
  try{plain.push({key:of,version:newest.version,
   updated_at:newest.updated_at,device_id:newest.device_id,
   payload:JSON.parse(str)})}catch(e){incompleteNewer=true}});
 plain.sort(function(a,b){return (a.updated_at||0)-(b.updated_at||0)});
 plain._chunkIncomplete=incompleteNewer;
 return plain}
function syncCollect(){
 try{S.kds=buildKdsDoc()}catch(e){}
 var meta=syncMeta(),docs=[],nowS=Math.floor(Date.now()/1000);
 try{syncStampRecords(meta)}catch(e){}
 var bigTruncated=!!(S._bigData&&S._bigData.truncated);
 SYNC_DOC_KEYS.forEach(function(k){if(S[k]===undefined)return;
  /* 大字段分桶增量同步: 只推变化桶, 整字段超限不再整包跳过;
     大数据截断缓存不推(云端/数据库全量为准, 防部分覆盖全量) */
  if(SYNC_BIG_BUCKETS[k]&&Array.isArray(S[k])){
   if(bigTruncated)return;
   var n=SYNC_BIG_BUCKETS[k],buckets=[];
   for(var b=0;b<n;b++)buckets.push([]);
   S[k].forEach(function(o){if(o&&o.id!=null){
     if(k==="members"&&meta._mbase&&meta._mbase[o.id]){
      o=Object.assign({},o,{_base:meta._mbase[o.id]})}
     buckets[syncBucketOf(o.id,n)].push(o)}});
   buckets.forEach(function(rows,b){
    var key=k+"#"+b,payload=JSON.stringify(syncStrip(rows));
    if(syncPushDoc(docs,meta,key,payload,nowS)&&k==="members")
     _syncPendingMemberRows[key]=JSON.parse(payload)});
   return}
  var srcVal=S[k];
  if((k==="holds"||k==="queue"||k==="reservations")&&Array.isArray(srcVal))
   srcVal=srcVal.concat(syncTombstones(k,meta));
  var payload=JSON.stringify(syncStrip(srcVal));
  syncPushDoc(docs,meta,k,payload,nowS)});
 var rep=syncReportToday(),rp=JSON.stringify(rep),rh=syncHash(rp),rm=meta.report_today||{version:0,hash:""};
 if(rm.hash!==rh){rm={version:(rm.version||0)+1,hash:rh,updated_at:nowS};meta.report_today=rm;
  docs.push({key:"report_today",version:rm.version,updated_at:nowS,payload:rep})}
 _syncPendingMeta=meta;return docs}
