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
function __fsc106261(__fsL106260){
__fsL106260.plain=([]);__fsL106260.groups=({});
(__fsL106260.docs||[]).forEach(function(doc){
  var p=doc&&doc.payload;
  if(p&&p.__dscjChunk&&p.of!=null)_syncChunkCache[doc.key]=doc;
  else __fsL106260.plain.push(doc)});
Object.keys(_syncChunkCache).forEach(function(ck){
  var doc=_syncChunkCache[ck],p=doc.payload;
  var gk=p.of+"|"+p.gen;
  if(!__fsL106260.groups[gk])__fsL106260.groups[gk]={of:p.of,total:p.total,parts:{},
   updated_at:0,version:0,device_id:doc.device_id};
  var g=__fsL106260.groups[gk];g.parts[p.i]=p.data;
  if((doc.updated_at||0)>=g.updated_at){
   g.updated_at=doc.updated_at||0;g.device_id=doc.device_id}
  g.version=Math.max(g.version,doc.version||0)});
__fsL106260.byOf=({});
Object.keys(__fsL106260.groups).forEach(function(gk){
  var g=__fsL106260.groups[gk];
  g.complete=Object.keys(g.parts).length>=g.total;
  if(!__fsL106260.byOf[g.of])__fsL106260.byOf[g.of]=[];
  __fsL106260.byOf[g.of].push(g)});
__fsL106260.incompleteNewer=(false);
}
function __fsc106262(__fsL106260){
Object.keys(__fsL106260.byOf).forEach(function(of){
  var gs=__fsL106260.byOf[of].sort(function(a,b){return b.updated_at-a.updated_at});
  var newest=gs[0];
  if(!newest.complete){__fsL106260.incompleteNewer=true;return}
  if(__fsL106260.plain.some(function(doc){return doc.key===of
   &&(doc.updated_at||0)>=newest.updated_at}))return;
  var str="";for(__fsL106260.i=(0);__fsL106260.i<newest.total;__fsL106260.i++)str+=newest.parts[__fsL106260.i]||"";
  try{__fsL106260.plain.push({key:of,version:newest.version,
   updated_at:newest.updated_at,device_id:newest.device_id,
   payload:JSON.parse(str)})}catch(e){__fsL106260.incompleteNewer=true}});
__fsL106260.plain.sort(function(a,b){return (a.updated_at||0)-(b.updated_at||0)});
__fsL106260.plain._chunkIncomplete=__fsL106260.incompleteNewer;
return {__r:1,v:(__fsL106260.plain)};
}
function syncReassembleChunks(docs){var __fsL106260={__this:this,__args:arguments};__fsL106260.docs=docs;var __hs=[__fsc106261,__fsc106262];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106260);if(__o&&__o.__r)return __o.v}}
function __fsc106266(__fsL106263){
if(S[__fsL106263.k]===undefined)return {__r:1,v:undefined};
if(SYNC_BIG_BUCKETS[__fsL106263.k]&&Array.isArray(S[__fsL106263.k])){
   if(__fsL106263.__up.bigTruncated)return {__r:1,v:undefined};
   __fsL106263.n=(SYNC_BIG_BUCKETS[__fsL106263.k]);__fsL106263.buckets=([]);
   for(__fsL106263.b=(0);__fsL106263.b<__fsL106263.n;__fsL106263.b++)__fsL106263.buckets.push([]);
   S[__fsL106263.k].forEach(function(o){if(o&&o.id!=null){
     if(__fsL106263.k==="members"&&__fsL106263.__up.meta._mbase&&__fsL106263.__up.meta._mbase[o.id]){
      o=Object.assign({},o,{_base:__fsL106263.__up.meta._mbase[o.id]})}
     __fsL106263.buckets[syncBucketOf(o.id,__fsL106263.n)].push(o)}});
   __fsL106263.buckets.forEach(function(rows,b){
    var key=__fsL106263.k+"#"+b,payload=JSON.stringify(syncStrip(rows));
    if(syncPushDoc(__fsL106263.__up.docs,__fsL106263.__up.meta,key,payload,__fsL106263.__up.nowS)&&__fsL106263.k==="members")
     _syncPendingMemberRows[key]=JSON.parse(payload)});
   return {__r:1,v:undefined};}
__fsL106263.srcVal=(S[__fsL106263.k]);
}
function __fsc106267(__fsL106263){
if((__fsL106263.k==="holds"||__fsL106263.k==="queue"||__fsL106263.k==="reservations")&&Array.isArray(__fsL106263.srcVal))
   __fsL106263.srcVal=__fsL106263.srcVal.concat(syncTombstones(__fsL106263.k,__fsL106263.__up.meta));
__fsL106263.payload=(JSON.stringify(syncStrip(__fsL106263.srcVal)));
syncPushDoc(__fsL106263.__up.docs,__fsL106263.__up.meta,__fsL106263.k,__fsL106263.payload,__fsL106263.__up.nowS)
}
function __fsd106265(Lup,__this,__args,k){var __fsL106263={__up:Lup,__this:__this,__args:__args};__fsL106263.k=k;var __hs=[__fsc106266,__fsc106267];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106263);if(__o&&__o.__r)return __o.v}}
function __fsp106264(__fsL106263){return (function (k){return __fsd106265(__fsL106263,this,arguments,k)})}
function __fsc106268(__fsL106263){
try{S.kds=buildKdsDoc()}catch(e){}
__fsL106263.meta=(syncMeta());__fsL106263.docs=([]);__fsL106263.nowS=(Math.floor(Date.now()/1000));
try{syncStampRecords(__fsL106263.meta)}catch(e){}
__fsL106263.bigTruncated=(!!(S._bigData&&S._bigData.truncated));
void((SYNC_DOC_KEYS).forEach(__fsp106264(__fsL106263)));
__fsL106263.rep=(syncReportToday());__fsL106263.rp=(JSON.stringify(__fsL106263.rep));__fsL106263.rh=(syncHash(__fsL106263.rp));__fsL106263.rm=(__fsL106263.meta.report_today||{version:0,hash:""});
if(__fsL106263.rm.hash!==__fsL106263.rh){__fsL106263.rm={version:(__fsL106263.rm.version||0)+1,hash:__fsL106263.rh,updated_at:__fsL106263.nowS};__fsL106263.meta.report_today=__fsL106263.rm;
  __fsL106263.docs.push({key:"report_today",version:__fsL106263.rm.version,updated_at:__fsL106263.nowS,payload:__fsL106263.rep})}
_syncPendingMeta=__fsL106263.meta;
return {__r:1,v:(__fsL106263.docs)};
}
function syncCollect(){var __fsL106263={__this:this,__args:arguments};var __hs=[__fsc106268];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106263);if(__o&&__o.__r)return __o.v}}
function __fsc106274(__fsL106269){
__fsL106269.meta=(_syncPendingMeta||syncMeta());
if(!__fsL106269.meta._mbase)__fsL106269.meta._mbase={};
__fsL106269._acc=({});
(__fsL106269.d.accepted||[]).forEach(function(a){__fsL106269._acc[a.key]=1});
Object.keys(_syncPendingMemberRows).forEach(function(bk){
   var parts=__fsL106269.__up.docs.filter(function(doc){
    return doc.key===bk||doc.key.indexOf(bk+"~")===0});
   if(!parts.length||!parts.every(function(doc){return __fsL106269._acc[doc.key]}))return;
   (_syncPendingMemberRows[bk]||[]).forEach(function(m){
    if(m&&m.id!=null)__fsL106269.meta._mbase[m.id]=syncMemberBase(m)});
   delete _syncPendingMemberRows[bk]});
(__fsL106269.d.accepted||[]).forEach(function(a){if(__fsL106269.meta[a.key]){
   __fsL106269.meta[a.key].version=a.version;__fsL106269.meta[a.key].updated_at=a.updated_at}});
__fsL106269.busy=((__fsL106269.d.rejected||[]).filter(function(x){return x.reason==="busy_retry"}));
}
function __fsc106275(__fsL106269){
if(!__fsL106269.busy.length){syncSaveMeta(__fsL106269.meta);_syncPendingMeta=null;_syncRetryN=0}
syncMsg="云同步完成 "+new Date().toLocaleTimeString("zh-CN",{hour12:false})
   +"（上传 "+(__fsL106269.d.accepted||[]).length+" 项"
   +((__fsL106269.d.rejected||[]).length?"，冲突拒绝 "+__fsL106269.d.rejected.length+" 项以云端最新为准":"")+"）";
if((__fsL106269.d.rejected||[]).length)syncPull(true);
if(__fsL106269.busy.length)throw new Error("busy_retry")
}
function __fsd106273(Lup,__this,__args,d){var __fsL106269={__up:Lup,__this:__this,__args:__args};__fsL106269.d=d;var __hs=[__fsc106274,__fsc106275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106269);if(__o&&__o.__r)return __o.v}}
function __fsp106272(__fsL106269){return (function (d){return __fsd106273(__fsL106269,this,arguments,d)})}
function __fsp106271(__fsL106269){return ((cloudReq("/api/sync/push",{relay:true,method:"POST",body:{device_id:cloudDeviceId(),docs:__fsL106269.docs}})).then(__fsp106272(__fsL106269)))}
function __fsp106276(__fsL106269){return (function(){
  /* push 失败不提交 meta, 同批数据保留, 退避重试(5/15/30/60秒), 联网恢复自动补推 */
  syncMsg="云同步失败，自动重试中（本地营业不受影响）";
  _syncRetryN=Math.min(_syncRetryN+1,6);
  if(_syncRetryTimer)clearTimeout(_syncRetryTimer);
  _syncRetryTimer=setTimeout(function(){syncNow()},
   [5000,15000,30000,60000,60000,60000][_syncRetryN-1]||60000)})}
function __fsp106270(__fsL106269){return (__fsp106271(__fsL106269).catch(__fsp106276(__fsL106269)))}
function __fsc106277(__fsL106269){
if(testMode||_syncBusy||!cloudToken()||!window.S)return {__r:1,v:(Promise.resolve())};
__fsL106269.docs=(syncCollect());
if(!__fsL106269.docs.length){if(_syncPendingMeta){syncSaveMeta(_syncPendingMeta);_syncPendingMeta=null}
  return {__r:1,v:(Promise.resolve())};}
_syncBusy=true;
return {__r:1,v:(__fsp106270(__fsL106269).then((function(){_syncBusy=false})))};
}
function syncPush(){var __fsL106269={__this:this,__args:arguments};var __hs=[__fsc106277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106269);if(__o&&__o.__r)return __o.v}}
try{window.addEventListener("online",function(){syncNow()})}catch(e){}
function __fsc106284(__fsL106278){
if(S._bigData&&S._bigData.truncated&&__fsL106278.bm[1]!=="stockLedger")return {__r:1,v:undefined};
__fsL106278.field=(__fsL106278.bm[1]);
if(!Array.isArray(S[__fsL106278.field]))S[__fsL106278.field]=[];
__fsL106278.before=(JSON.stringify(S[__fsL106278.field]));
S[__fsL106278.field]=syncMergeLocal(__fsL106278.field,S[__fsL106278.field],__fsL106278.doc.payload);
if(__fsL106278.field==="members"){if(!__fsL106278.__up.meta._mbase)__fsL106278.__up.meta._mbase={};
     /* 基准=云端已知值(拉到的原值), 不是合并后本机值: 合并值还没上传,
        若拿它当基准, 下次上传被拒再拉取时本机增量会被算成零而丢失;
        不在本桶的会员基准不动, 其未上传增量不被这次拉取吞掉 */
     (__fsL106278.doc.payload||[]).forEach(function(m){if(m&&m.id!=null&&!m._del)__fsL106278.__up.meta._mbase[m.id]=
      syncMemberBase(m)})}
__fsL106278.touched=(JSON.stringify(S[__fsL106278.field])!==__fsL106278.before);
__fsL106278.__up.meta[__fsL106278.doc.key]={version:__fsL106278.doc.version,updated_at:__fsL106278.doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(__fsL106278.doc.payload)))};
if(__fsL106278.touched&&__fsL106278.__up.changed.indexOf(__fsL106278.field)<0)__fsL106278.__up.changed.push(__fsL106278.field);
return {__r:1,v:undefined};
}
function __fsc106286(__fsL106278){
if(__fsL106278.doc.key==="kds_status"){if(__fsL106278.doc.device_id!==cloudDeviceId())kdsApplyStatus(__fsL106278.doc.payload);return {__r:1,v:undefined};}
if(__fsL106278.doc.key==="report_today")return {__r:1,v:undefined};
__fsL106278.bm=(/^(members|bills|memberLedger|stockLedger)#(\d+)$/.exec(__fsL106278.doc.key||""));
if(__fsL106278.bm){var __fso106285=__fsc106284(__fsL106278);if(__fso106285&&(__fso106285.__r||__fso106285.__b||__fso106285.__c))return __fso106285;}
if(SYNC_DOC_KEYS.indexOf(__fsL106278.doc.key)<0)return {__r:1,v:undefined};
__fsL106278.m=(__fsL106278.__up.meta[__fsL106278.doc.key]||{version:0,updated_at:0});
}
function __fsc106287(__fsL106278){
if(["tables","holds","queue","bills","members","memberLedger","coupons","reservations","creditPayments",
      "stockLedger","purchaseOrders","transfers","countSheets","semiJobs","inboundDocs","issueSheets",
      "suppliers","recipes","warehouses","dayCloses","handovers","couponVerifyLog","groupBuyLog",
      "retailExchanges","custFiles","pointsGifts","invoiceRecords","payRecords","waitCall",
      "reserveTasks","rechargePending","transferShortages","memberCardSchemes"].indexOf(__fsL106278.doc.key)>=0
      &&Array.isArray(__fsL106278.doc.payload)){
    __fsL106278.before2=(JSON.stringify(S[__fsL106278.doc.key]||[]));
    S[__fsL106278.doc.key]=syncMergeLocal(__fsL106278.doc.key,S[__fsL106278.doc.key]||[],__fsL106278.doc.payload);
    __fsL106278.__up.meta[__fsL106278.doc.key]={version:__fsL106278.doc.version,updated_at:__fsL106278.doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(S[__fsL106278.doc.key])))};
    if(JSON.stringify(S[__fsL106278.doc.key])!==__fsL106278.before2)__fsL106278.__up.changed.push(__fsL106278.doc.key);
    return {__r:1,v:undefined};}
if(__fsL106278.doc.updated_at>=__fsL106278.m.updated_at&&__fsL106278.doc.device_id!==cloudDeviceId()){
    S[__fsL106278.doc.key]=__fsL106278.doc.payload;
    __fsL106278.__up.meta[__fsL106278.doc.key]={version:__fsL106278.doc.version,updated_at:__fsL106278.doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(__fsL106278.doc.payload)))};
    __fsL106278.__up.changed.push(__fsL106278.doc.key)}
}
function __fsd106283(Lup,__this,__args,doc){var __fsL106278={__up:Lup,__this:__this,__args:__args};__fsL106278.doc=doc;var __hs=[__fsc106286,__fsc106287];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106278);if(__o&&__o.__r)return __o.v}}
function __fsp106282(__fsL106278){return (function (doc){return __fsd106283(__fsL106278,this,arguments,doc)})}
function __fsc106288(__fsL106278){
__fsL106278.meta=(syncMeta());__fsL106278.changed=([]);
__fsL106278._allDocs=(syncReassembleChunks(__fsL106278.d.docs||[]));
if(__fsL106278._allDocs._chunkIncomplete&&!__fsL106278.__up.force)
   setTimeout(function(){syncPull(true)},300);
void((__fsL106278._allDocs).forEach(__fsp106282(__fsL106278)));
syncSaveMeta(__fsL106278.meta);
try{localStorage.setItem("dscj_sync_cursor",String(__fsL106278.d.cursor||__fsL106278.__up.since))}catch(e){}
if(__fsL106278.changed.length){try{ledgerArchiveOverflow("memberLedger","memberLedgerArchive",30000)}catch(e){}
  save();render();toast("已同步云端最新数据："+__fsL106278.changed.join("、"))}
}
function __fsd106281(Lup,__this,__args,d){var __fsL106278={__up:Lup,__this:__this,__args:__args};__fsL106278.d=d;var __hs=[__fsc106288];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106278);if(__o&&__o.__r)return __o.v}}
function __fsp106280(__fsL106278){return (function (d){return __fsd106281(__fsL106278,this,arguments,d)})}
function __fsp106279(__fsL106278){return ((cloudReq("/api/sync/pull?since="+__fsL106278.since,{relay:true})).then(__fsp106280(__fsL106278)))}
function __fsc106289(__fsL106278){
if(testMode||!cloudToken()||!window.S)return {__r:1,v:(Promise.resolve())};
__fsL106278.since=(0);
try{__fsL106278.since=__fsL106278.force?0:(+localStorage.getItem("dscj_sync_cursor")||0)}catch(e){}
return {__r:1,v:(__fsp106279(__fsL106278).catch((function(){})))};
}
function syncPull(force){var __fsL106278={__this:this,__args:arguments};__fsL106278.force=force;var __hs=[__fsc106289];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106278);if(__o&&__o.__r)return __o.v}}
function syncNow(){return syncPush().then(function(){return syncPull(false)})}
setInterval(function(){relayPoll()},8000);
/* 客人扫码办会员：云端申请自动拉回本机建会员（同手机号不重复），赠送按会员卡方案 */
var _joinBusy=false;
function __fsc106297(__fsL106290){
__fsL106290.__up.ids.push(__fsL106290.ap.id);
if((S.members||[]).some(function(m){return m.phone===__fsL106290.ap.phone}))return {__r:1,v:undefined};
ensureMemberCfg();
__fsL106290.sc0=(typeof memSchemeOn==="function"?memSchemeOn():null);
__fsL106290.nm=({id:uid("m"),name:__fsL106290.ap.name||("顾客"+String(__fsL106290.ap.phone).slice(-4)),phone:__fsL106290.ap.phone,
    level:__fsL106290.sc0&&__fsL106290.sc0.level?__fsL106290.sc0.level:memberLevelsSorted()[0].name,
    balance:0,totalSpent:0,points:0,cardNo:newCardNo(),cardStatus:"正常",
    birthday:__fsL106290.ap.birthday||"",
    gender:__fsL106290.ap.gender==="先生"?"男":__fsL106290.ap.gender==="女士"?"女":(__fsL106290.ap.gender||""),
    note:__fsL106290.ap.note||"",
    cardFee:(memberLevelsSorted().filter(function(l){
     return l.name===(__fsL106290.sc0&&__fsL106290.sc0.level?__fsL106290.sc0.level:memberLevelsSorted()[0].name)})[0]||{}).cardFee||0,
    source:"扫码办会员",
    joinedAt:today(),storeId:S.currentStoreId||"",coupon:null,coupons:[],tags:[],cards:[],cardType:"个人卡"});
S.members.unshift(__fsL106290.nm);
__fsL106290.__up.added++;
}
function __fsc106298(__fsL106290){
if(__fsL106290.nm.cardFee>0)try{memberLedger(__fsL106290.nm,"开卡费",__fsL106290.nm.cardFee,0,"扫码办会员")}catch(e){}
try{memApplySchemeGift(__fsL106290.nm,"扫码办会员")}catch(e){}
try{mpApplyOpenGift(__fsL106290.nm)}catch(e){}
__fsL106290.og=(S.promos&&S.promos.filter(function(x){return x.type==="开卡礼"&&promoActiveNow(x)})[0]);
if(__fsL106290.og)try{mktIssueCoupon(__fsL106290.og,__fsL106290.nm,"开卡礼")}catch(e){}
log("扫码办会员",__fsL106290.nm.name+" "+__fsL106290.nm.phone+" "+__fsL106290.nm.cardNo);
try{announce("reserve","新会员 "+__fsL106290.nm.name+" 扫码办会员成功")}catch(e){}
}
function __fsd106296(Lup,__this,__args,ap){var __fsL106290={__up:Lup,__this:__this,__args:__args};__fsL106290.ap=ap;var __hs=[__fsc106297,__fsc106298];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106290);if(__o&&__o.__r)return __o.v}}
function __fsp106295(__fsL106290){return (function (ap){return __fsd106296(__fsL106290,this,arguments,ap)})}
function __fsc106299(__fsL106290){
__fsL106290.apps=(__fsL106290.d.applications||[]);
if(!__fsL106290.apps.length)return {__r:1,v:undefined};
__fsL106290.ids=([]);__fsL106290.added=(0);
void((__fsL106290.apps).forEach(__fsp106295(__fsL106290)));
if(__fsL106290.added){save();render();toast("新会员 "+__fsL106290.added+" 人已自动开通")}
return {__r:1,v:(cloudReq("/api/member/applications/ack",{relay:true,method:"POST",body:{ids:__fsL106290.ids}}))};
}
function __fsd106294(Lup,__this,__args,d){var __fsL106290={__up:Lup,__this:__this,__args:__args};__fsL106290.d=d;var __hs=[__fsc106299];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106290);if(__o&&__o.__r)return __o.v}}
function __fsp106293(__fsL106290){return (function (d){return __fsd106294(__fsL106290,this,arguments,d)})}
function __fsp106292(__fsL106290){return ((cloudReq("/api/member/applications",{relay:true})).then(__fsp106293(__fsL106290)))}
function __fsp106291(__fsL106290){return (__fsp106292(__fsL106290).catch((function(){})))}
function __fsc106300(__fsL106290){
if(testMode||_joinBusy||!cloudToken()||!window.S)return {__r:1,v:undefined};
_joinBusy=true;
void(__fsp106291(__fsL106290).then((function(){_joinBusy=false})));
}
function memberJoinPoll(){var __fsL106290={__this:this,__args:arguments};var __hs=[__fsc106300];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106290);if(__o&&__o.__r)return __o.v}}
setInterval(function(){memberJoinPoll()},15000);
/* 客人小程序预订/排队：云端申请自动拉回本机 */
var _guestReqBusy=false;
function __fsc106308(__fsL106301){
if(S.reservations.some(function(x){return x.guestReqId===__fsL106301.r.id}))return {__r:1,v:undefined};
__fsL106301.dt=(String(__fsL106301.r.at||"").split("T"));
S.reservations.unshift({id:uid("r"),guestReqId:__fsL106301.r.id,
     name:__fsL106301.r.name,phone:__fsL106301.r.phone,date:__fsL106301.dt[0]||localToday(),
     time:(__fsL106301.dt[1]||"18:30").slice(0,5),people:__fsL106301.r.people||2,
     table:"",banquet:"散客",source:"小程序预订",deposit:0,
     depositStatus:"未收",status:"待到店",note:__fsL106301.r.note||"",flow:"待确认"});
__fsL106301.__up.added++;
log("小程序预订",__fsL106301.r.name+" "+__fsL106301.r.phone+" "+(__fsL106301.r.people||2)+"人");
try{announce("reserve","新预订 "+__fsL106301.r.name)}catch(e){}
}
function __fsc106310(__fsL106301){
if(__fsL106301.r.type==="queue"){
    if(S.waitCall.some(function(x){return x.guestReqId===__fsL106301.r.id}))return {__r:1,v:undefined};
    __fsL106301.wt=({id:uid("wc"),guestReqId:__fsL106301.r.id,num:S.seq.waitCall++,
     name:__fsL106301.r.name,phone:__fsL106301.r.phone,people:__fsL106301.r.people||2,time:"",
     note:__fsL106301.r.note||"",status:"waiting",createdAt:nowT(),alerted:false});
    S.waitCall.push(__fsL106301.wt);__fsL106301.__up.added++;
    log("小程序排队",__fsL106301.wt.num+"号 "+__fsL106301.r.name+" "+__fsL106301.wt.people+"人");
    try{announce("reserve","新排队 "+__fsL106301.wt.num+"号 "+__fsL106301.r.name)}catch(e){}}
}
function __fsc106312(__fsL106301){
__fsL106301.__up.ids.push(__fsL106301.r.id);
if(__fsL106301.r.type==="reserve"){var __fso106309=__fsc106308(__fsL106301);if(__fso106309&&(__fso106309.__r||__fso106309.__b||__fso106309.__c))return __fso106309;}else{var __fso106311=__fsc106310(__fsL106301);if(__fso106311&&(__fso106311.__r||__fso106311.__b||__fso106311.__c))return __fso106311;}
}
function __fsd106307(Lup,__this,__args,r){var __fsL106301={__up:Lup,__this:__this,__args:__args};__fsL106301.r=r;var __hs=[__fsc106312];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106301);if(__o&&__o.__r)return __o.v}}
function __fsp106306(__fsL106301){return (function (r){return __fsd106307(__fsL106301,this,arguments,r)})}
function __fsc106313(__fsL106301){
__fsL106301.reqs=(__fsL106301.d.requests||[]);
if(!__fsL106301.reqs.length)return {__r:1,v:undefined};
__fsL106301.ids=([]);__fsL106301.added=(0);
if(!Array.isArray(S.reservations))S.reservations=[];
if(!Array.isArray(S.waitCall))S.waitCall=[];
if(!S.seq)S.seq={};
if(!S.seq.waitCall)S.seq.waitCall=1;
void((__fsL106301.reqs).forEach(__fsp106306(__fsL106301)));
if(__fsL106301.added){save();render();toast("小程序新申请 "+__fsL106301.added+" 条已收到")}
return {__r:1,v:(cloudReq("/api/guest/requests/ack",{relay:true,method:"POST",body:{ids:__fsL106301.ids}}))};
}
function __fsd106305(Lup,__this,__args,d){var __fsL106301={__up:Lup,__this:__this,__args:__args};__fsL106301.d=d;var __hs=[__fsc106313];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106301);if(__o&&__o.__r)return __o.v}}
function __fsp106304(__fsL106301){return (function (d){return __fsd106305(__fsL106301,this,arguments,d)})}
function __fsp106303(__fsL106301){return ((cloudReq("/api/guest/requests",{relay:true})).then(__fsp106304(__fsL106301)))}
function __fsp106302(__fsL106301){return (__fsp106303(__fsL106301).catch((function(){})))}
function __fsc106314(__fsL106301){
if(testMode||_guestReqBusy||!cloudToken()||!window.S)return {__r:1,v:undefined};
_guestReqBusy=true;
void(__fsp106302(__fsL106301).then((function(){_guestReqBusy=false})));
}
function guestReqPoll(){var __fsL106301={__this:this,__args:arguments};var __hs=[__fsc106314];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106301);if(__o&&__o.__r)return __o.v}}
setInterval(function(){guestReqPoll()},15000);
setTimeout(function(){guestReqPoll()},7000);
setTimeout(function(){memberJoinPoll()},6000);
setTimeout(function(){try{rechargeRecoverPending()}catch(e){}
 try{if(typeof memPointsExpireCheck==="function")memPointsExpireCheck(false)}catch(e){}},5000);
setInterval(function(){try{rechargeRecoverPending()}catch(e){}
 try{var _pd=localToday();
  if(window._pointsExpireDay!==_pd){window._pointsExpireDay=_pd;
   if(typeof memPointsExpireCheck==="function")memPointsExpireCheck(false)}}catch(e){}},60000);
