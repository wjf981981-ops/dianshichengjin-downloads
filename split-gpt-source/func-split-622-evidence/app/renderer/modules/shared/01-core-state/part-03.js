/* split-deep2: modules/shared/01-core-state.js 第1573-2225行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 保存冲突/回退持久横幅: 给出路(重试/导出本窗口/重新加载/强制覆盖), 不让营业数据只在内存里 */
function showSaveConflictBanner(kind){
 try{var b=document.getElementById("save-conflict-banner");
  if(!b){b=document.createElement("div");b.id="save-conflict-banner";
   b.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99999;background:#8a5a00;color:#fff;font-weight:700;text-align:center;padding:10px;font-size:16px;line-height:1.6";
   document.body.appendChild(b)}
  var msg=kind==="fallback"
   ?"本地数据库保存失败，数据已临时存浏览器存储（重启会自动取较新数据迁回，不会回退）。请检查数据目录后点「重试保存」。"
   :"另一窗口已保存新数据，本窗口还没合并！点「重试保存」会自动合并另一窗口的订单行/账单再保存，不会覆盖丢菜；也可导出本窗口备份、重新加载最新数据（本窗口未保存的会丢）或强制覆盖（另一窗口的会被盖掉）。";
  b.innerHTML=msg+' <button class="btn" data-act="save-conflict-retry">重试保存</button>'
   +' <button class="btn" data-act="save-conflict-export">导出本窗口备份</button>'
   +' <button class="btn" data-act="save-conflict-reload">重新加载最新数据</button>'
   +' <button class="btn danger" data-act="save-conflict-force">强制覆盖保存</button>';
 }catch(e){}}
/* T108 双终端同时加菜: 保存冲突时先把另一窗口最新数据里的桌台订单行(按key)、
   账单/支付记录/会员流水(按id)合并进本窗口再保存, 绝不静默覆盖丢菜;
   合并不了(大数据库存根/解析失败)才拦截横幅让人工处理 */
var _conflictBase=null;
function _snapshotConflictBase(){
 try{
  var base={tables:{},ids:{}};
  (S.tables||[]).forEach(function(t){
   base.tables[t.id]={};(t.order||[]).forEach(function(i){if(i.key)base.tables[t.id][i.key]=1})});
  ["bills","payRecords","memberLedger","holds","reservations"].forEach(function(k){
   base.ids[k]={};(S[k]||[]).forEach(function(x){if(x&&x.id)base.ids[k][x.id]=1})});
  _conflictBase=base}catch(e){}}
try{_snapshotConflictBase()}catch(e){}
function __fsp105583(__fsL105582){return (__fsL105582.latest.tables||[])}
function __fsp105586(__fsL105582){return (__fsL105582.lt.order||[])}
function __fsc105589(__fsL105582){
if(__fsL105582.li.key&&__fsL105582.__up.myKeys[__fsL105582.li.key]){
    __fsL105582.mi=(__fsL105582.__up.myKeys[__fsL105582.li.key]);
    if(__fsL105582.li.status==="returned"&&__fsL105582.mi.status!=="returned"){__fsL105582.mi.status="returned";__fsL105582.__up.__up.merged++}
    else if((+__fsL105582.li.qty||0)>(+__fsL105582.mi.qty||0)&&__fsL105582.li.status!=="returned"&&__fsL105582.mi.status!=="returned"){
     __fsL105582.mi.qty=__fsL105582.li.qty;__fsL105582.__up.__up.merged++}
    return {__r:1,v:undefined};}
}
function __fsc105590(__fsL105582){
if(__fsL105582.li.key&&_conflictBase&&_conflictBase.tables[__fsL105582.__up.lt.id]
     &&_conflictBase.tables[__fsL105582.__up.lt.id][__fsL105582.li.key])return {__r:1,v:undefined};
__fsL105582.__up.mt.order.push(JSON.parse(JSON.stringify(__fsL105582.li)));
__fsL105582.__up.__up.merged++
}
function __fsd105588(Lup,__this,__args,li){var __fsL105582={__up:Lup,__this:__this,__args:__args};__fsL105582.li=li;var __hs=[__fsc105589,__fsc105590];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105582);if(__o&&__o.__r)return __o.v}}
function __fsp105587(__fsL105582){return (function (li){return __fsd105588(__fsL105582,this,arguments,li)})}
function __fsc105591(__fsL105582){
__fsL105582.mt=(__fsL105582.__up.myTables[__fsL105582.lt.id]);
if(!__fsL105582.mt)return {__r:1,v:undefined};
if(__fsL105582.lt.status==="busy"&&__fsL105582.mt.status!=="busy"){
   __fsL105582.mt.status="busy";__fsL105582.mt.people=__fsL105582.lt.people;__fsL105582.mt.deposit=__fsL105582.lt.deposit;
   __fsL105582.mt.openedAt=__fsL105582.lt.openedAt;__fsL105582.mt.openedAtISO=__fsL105582.lt.openedAtISO;__fsL105582.mt.waiter=__fsL105582.lt.waiter;
   __fsL105582.mt.memberId=__fsL105582.lt.memberId||__fsL105582.mt.memberId;__fsL105582.__up.merged++}
if(!Array.isArray(__fsL105582.mt.order))__fsL105582.mt.order=[];
__fsL105582.myKeys=({});
__fsL105582.mt.order.forEach(function(i){if(i.key)__fsL105582.myKeys[i.key]=i});
void(__fsp105586(__fsL105582).forEach(__fsp105587(__fsL105582)));
}
function __fsd105585(Lup,__this,__args,lt){var __fsL105582={__up:Lup,__this:__this,__args:__args};__fsL105582.lt=lt;var __hs=[__fsc105591];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105582);if(__o&&__o.__r)return __o.v}}
function __fsp105584(__fsL105582){return (function (lt){return __fsd105585(__fsL105582,this,arguments,lt)})}
function __fsc105592(__fsL105582){
if(!__fsL105582.latest||typeof __fsL105582.latest!=="object"||!Array.isArray(__fsL105582.latest.tables))return {__r:1,v:(0)};
__fsL105582.merged=(0);
__fsL105582.myTables=({});
(S.tables||[]).forEach(function(t){__fsL105582.myTables[t.id]=t});
void(__fsp105583(__fsL105582).forEach(__fsp105584(__fsL105582)));
}
function __fsc105593(__fsL105582){
["bills","payRecords","memberLedger","holds","reservations"].forEach(function(k){
  if(!Array.isArray(__fsL105582.latest[k]))return;
  if(!Array.isArray(S[k]))S[k]=[];
  var have={};S[k].forEach(function(x){if(x&&x.id)have[x.id]=1});
  __fsL105582.latest[k].forEach(function(x){
   if(x&&x.id&&!have[x.id]
     &&!(_conflictBase&&_conflictBase.ids[k]&&_conflictBase.ids[k][x.id])){
    S[k].push(JSON.parse(JSON.stringify(x)));__fsL105582.merged++}})});
}
function __fsc105594(__fsL105582){
if(__fsL105582.latest.seq&&S.seq)["bill","queue","hold","waitCall"].forEach(function(k){
  if((parseInt(__fsL105582.latest.seq[k],10)||0)>(parseInt(S.seq[k],10)||0))
   S.seq[k]=parseInt(__fsL105582.latest.seq[k],10)});
return {__r:1,v:(__fsL105582.merged)};
}
function _mergeConflictState(latest){var __fsL105582={__this:this,__args:arguments};__fsL105582.latest=latest;var __hs=[__fsc105592,__fsc105593,__fsc105594];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105582);if(__o&&__o.__r)return __o.v}}
function _mergeOnConflict(latest,latestRev){
 try{
  try{_resetSaveCaches()}catch(e){}
  var n=_mergeConflictState(latest);
  _lastRev=latestRev||_lastRev;
  if(_dbMode)_dbRev=latestRev||_dbRev;
  _saveConflict=false;window._saveFailed=false;
  var b=document.getElementById("save-conflict-banner");
  if(b)b.remove();
  try{toast("另一窗口刚保存了新数据，已自动合并"+(n?"（补回 "+n+" 条订单行/账单等）":"")
   +"，没有覆盖丢菜；请核对桌台订单再继续")}catch(e){}
  try{render()}catch(e){}
  return true}catch(e){return false}}
/* T708/T709 增量保存: 字段JSON缓存比对只传变更字段; 大字段(账单/会员/流水
   超2000行或截断缓存)走行级协议只传变更行, 不整字段 stringify/IPC/parse。
   冲突/异常/删字段/大批量变更一律回退整存(合并逻辑不变)。 */
var _fieldJsonCache=null,_rowJsonCache=null;
var _ROW_FIELDS={bills:1,members:1,memberLedger:1};
function _rowMode(f){return !!(_ROW_FIELDS[f]&&Array.isArray(S[f])&&
 (S[f].length>2000||(S._bigData&&S._bigData.truncated)))}
function _buildSaveCaches(){
 _fieldJsonCache={};_rowJsonCache={};
 Object.keys(S).forEach(function(f){
  if(_rowMode(f)){var m=new Map();
   for(var i=0;i<S[f].length;i++){var o=S[f][i];
    if(o&&o.id!=null){try{m.set(String(o.id),JSON.stringify(o))}catch(e){}}}
   _rowJsonCache[f]=m}
  else{try{_fieldJsonCache[f]=JSON.stringify(S[f])}catch(e){}}})}
function _resetSaveCaches(){_fieldJsonCache=null;_rowJsonCache=null}
function __fsc105596(__fsL105595){
if(!window.dscjDb.saveRows)return {__r:1,v:(null)};
__fsL105595.cache=((_rowJsonCache||{})[__fsL105595.f]);
if(!__fsL105595.cache)return {__r:1,v:(null)};
__fsL105595.arr=(S[__fsL105595.f]);__fsL105595.seen=(new Set());__fsL105595.up=([]);__fsL105595.j2=__fsL105595.j2;
for(__fsL105595.a=(0);__fsL105595.a<__fsL105595.arr.length;__fsL105595.a++){__fsL105595.o=(__fsL105595.arr[__fsL105595.a]);
     if(!__fsL105595.o||__fsL105595.o.id==null||__fsL105595.o.id==="")return {__r:1,v:(null)};
     __fsL105595.id=(String(__fsL105595.o.id));
     if(__fsL105595.seen.has(__fsL105595.id))return {__r:1,v:(null)}; /* 重复id整存走去重校验 */
     __fsL105595.seen.add(__fsL105595.id);
     try{__fsL105595.j2=JSON.stringify(__fsL105595.o)}catch(e){return {__r:1,v:(null)};}
     if(__fsL105595.cache.get(__fsL105595.id)!==__fsL105595.j2)__fsL105595.up.push(__fsL105595.j2)}
__fsL105595.del=([]);
__fsL105595.cache.forEach(function(_v,id2){if(!__fsL105595.seen.has(id2))__fsL105595.del.push(id2)});
if(__fsL105595.up.length+__fsL105595.del.length>5000)return {__r:1,v:(null)};
}
function __fsc105597(__fsL105595){
if(__fsL105595.up.length||__fsL105595.del.length){__fsL105595.rows[__fsL105595.f]={upsert:__fsL105595.up,delete:__fsL105595.del};__fsL105595.rowN++;
     __fsL105595.pendingRowCache[__fsL105595.f]={up:__fsL105595.up,del:__fsL105595.del}}
return {__c:1};
}
function __fsc105599(__fsL105595){
__fsL105595.f=(__fsL105595.keys[__fsL105595.i]);
if(_rowMode(__fsL105595.f)){var __fso105598=__fsc105596(__fsL105595);if(!__fso105598)__fso105598=__fsc105597(__fsL105595);if(__fso105598&&(__fso105598.__r||__fso105598.__b||__fso105598.__c))return __fso105598;}
__fsL105595.j=__fsL105595.j;
try{__fsL105595.j=JSON.stringify(S[__fsL105595.f])}catch(e){return {__r:1,v:(null)};}
if(__fsL105595.j===undefined)return {__c:1};
if(_fieldJsonCache[__fsL105595.f]!==__fsL105595.j){__fsL105595.changed[__fsL105595.f]=__fsL105595.j;__fsL105595.n++}
}
function __fsc105601(__fsL105595){
if(!window.dscjDb||!window.dscjDb.saveFields)return {__r:1,v:(null)};
__fsL105595.keys=(Object.keys(S));
if(!_fieldJsonCache){ /* 首次建缓存后整存落基线, 整存成功后缓存保留(见flushSave) */
   _buildSaveCaches();
   return {__r:1,v:(null)};
  }
if(__fsL105595.keys.length<Object.keys(_fieldJsonCache).length+
     Object.keys(_rowJsonCache||{}).length)return {__r:1,v:(null)};
__fsL105595.changed=({});__fsL105595.rows=({});__fsL105595.n=(0);__fsL105595.rowN=(0);__fsL105595.pendingRowCache=({});
for(__fsL105595.i=(0);__fsL105595.i<__fsL105595.keys.length;__fsL105595.i++){var __fso105600=__fsc105599(__fsL105595);if(__fso105600){if(__fso105600.__b)break;if(__fso105600.__c)continue;if(__fso105600.__r)return __fso105600}}
}
function __fsc105602(__fsL105595){
if(S._bigData&&__fsL105595.changed._bigData===undefined){
   try{__fsL105595.changed._bigData=JSON.stringify(S._bigData);__fsL105595.n++}catch(e){}}
if(!__fsL105595.n&&!__fsL105595.rowN)return {__r:1,v:(true)};
if(__fsL105595.n>60)return {__r:1,v:(null)};
__fsL105595.r=(__fsL105595.rowN?window.dscjDb.saveRows(__fsL105595.key,__fsL105595.changed,__fsL105595.rows,_dbRev,_writerId)
            :window.dscjDb.saveFields(__fsL105595.key,__fsL105595.changed,_dbRev,_writerId));
}
function __fsc105603(__fsL105595){
if(__fsL105595.r&&__fsL105595.r.ok){
   Object.keys(__fsL105595.changed).forEach(function(f){_fieldJsonCache[f]=__fsL105595.changed[f]});
   Object.keys(__fsL105595.pendingRowCache).forEach(function(f){
    var cache=_rowJsonCache[f],pd=__fsL105595.pendingRowCache[f];
    pd.up.forEach(function(j3){try{var oo=JSON.parse(j3);cache.set(String(oo.id),j3)}catch(e){}});
    pd.del.forEach(function(id3){cache.delete(id3)})});
   if(__fsL105595.r.rev&&__fsL105595.r.rev>S._rev)S._rev=__fsL105595.r.rev;
   _lastRev=S._rev;_dbRev=__fsL105595.r.rev||S._rev;_saveConflict=false;window._saveFailed=false;_dbFallback=false;
   _snapshotConflictBase();
   if(__fsL105595.r.warnings&&__fsL105595.r.warnings.length)try{toast(__fsL105595.r.warnings[0])}catch(_e){}
   try{localStorage.removeItem("dscj_ls_fallback")}catch(_e){}
   _clearSaveBanners();_seqHighWaterSave();
   return {__r:1,v:(true)};
  }
return {__r:1,v:(null)};
}
function __fsc105606(__fsL105595){
return {__r:1,v:(null)};
}
function __fsc105608(__fsL105595){
try{var __fso105604=__fsc105601(__fsL105595);if(!__fso105604)__fso105604=__fsc105602(__fsL105595);if(!__fso105604)__fso105604=__fsc105603(__fsL105595);if(__fso105604&&(__fso105604.__r||__fso105604.__b||__fso105604.__c))return __fso105604;}catch(__fse105605){__fsL105595.e=__fse105605;var __fso105607=__fsc105606(__fsL105595);if(__fso105607&&(__fso105607.__r||__fso105607.__b||__fso105607.__c))return __fso105607;}
}
function _tryIncrementalSave(key){var __fsL105595={__this:this,__args:arguments};__fsL105595.key=key;var __hs=[__fsc105608];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105595);if(__o&&__o.__r)return __o.v}}
function __fsc105610(__fsL105609){
__fsL105609._latest=(null);
try{__fsL105609._rawLatest=(localStorage.getItem(__fsL105609.key));
     if(__fsL105609._rawLatest){__fsL105609._parsedLatest=(JSON.parse(__fsL105609._rawLatest));
      if(__fsL105609._parsedLatest&&!__fsL105609._parsedLatest.__dscjIdbStub)__fsL105609._latest=__fsL105609._parsedLatest}}catch(e){}
if(__fsL105609._latest&&_mergeOnConflict(__fsL105609._latest,__fsL105609.cur.rev||0)){
     /* 合并成功: 落到下面正常保存, rev 以最新为基数递增 */
    }else{
    _saveConflict=true;window._saveFailed=true;showSaveConflictBanner("conflict");__fsL105609.n0=(Date.now());
    if(__fsL105609.n0-_saveWarnAt>10000){_saveWarnAt=__fsL105609.n0;
     try{toast("另一窗口已保存新数据，本窗口已停止覆盖保存。请刷新本窗口后再操作，避免整库覆盖")}catch(_e){}}
    if(__fsL105609._forceOnce)_forceSaveOnce=true; /* 105: 没落库不消费强制标记, 重试仍强制 */
    return {__r:1,v:(false)};}
}
function __fsc105612(__fsL105609){
__fsL105609.cur=(null);
try{__fsL105609.cur=JSON.parse(localStorage.getItem(__fsL105609.rkey)||"null")}catch(e){}
if(!__fsL105609.cur){__fsL105609.raw=(localStorage.getItem(__fsL105609.key));
    if(__fsL105609.raw){try{__fsL105609.full=(JSON.parse(__fsL105609.raw));__fsL105609.cur={rev:__fsL105609.full._rev||__fsL105609.full.rev||0,writer:__fsL105609.full._writer||__fsL105609.full.writer}}catch(e){}}}
}
function __fsc105613(__fsL105609){
if(__fsL105609.cur&&(__fsL105609.cur.rev||0)!==_lastRev&&__fsL105609.cur.writer!==_writerId){var __fso105611=__fsc105610(__fsL105609);if(__fso105611&&(__fso105611.__r||__fso105611.__b||__fso105611.__c))return __fso105611;}
}
function __fsc105615(__fsL105609){
if(!window._mergeRetryDb){
     __fsL105609._dl2=(null);try{__fsL105609._dl2=window.dscjDb.load(__fsL105609.key)}catch(e){}
     __fsL105609._latest2=(null);
     try{if(__fsL105609._dl2&&__fsL105609._dl2.ok&&__fsL105609._dl2.payload)__fsL105609._latest2=JSON.parse(__fsL105609._dl2.payload)}catch(e){}
     if(__fsL105609._latest2&&_mergeOnConflict(__fsL105609._latest2,__fsL105609._dl2.rev||0)){
      window._mergeRetryDb=true;
      try{return {__r:1,v:(flushSave())};}finally{window._mergeRetryDb=false}}}
_saveConflict=true;
window._saveFailed=true;
showSaveConflictBanner("conflict");
__fsL105609._n0=(Date.now());
if(__fsL105609._n0-_saveWarnAt>10000){_saveWarnAt=__fsL105609._n0;
     try{toast("另一窗口已保存新数据，本窗口已停止覆盖保存。请刷新本窗口后再操作，避免整库覆盖")}catch(_e){}}
if(__fsL105609._forceOnce)_forceSaveOnce=true;
return {__r:1,v:(false)};
}
function __fsc105617(__fsL105609){
__fsL105609._dr=(null);
try{__fsL105609._dr=window.dscjDb.save(__fsL105609.key,__fsL105609.payload,_dbRev,_writerId,__fsL105609._forceOnce)}catch(_de){}
}
function __fsc105618(__fsL105609){
if(__fsL105609._dr&&__fsL105609._dr.ok){_forceSaveOnce=false;try{_buildSaveCaches()}catch(_e){_resetSaveCaches()};if(__fsL105609._dr.rev&&__fsL105609._dr.rev>S._rev)S._rev=__fsL105609._dr.rev;_lastRev=S._rev;_dbRev=__fsL105609._dr.rev||S._rev;_saveConflict=false;window._saveFailed=false;_dbFallback=false;_snapshotConflictBase();
    if(__fsL105609._dr.warnings&&__fsL105609._dr.warnings.length)try{toast(__fsL105609._dr.warnings[0])}catch(_e){}
    if(__fsL105609._dr.imagesRejected)try{toast("有 "+__fsL105609._dr.imagesRejected+" 张图片太大或已损坏，没保存进去，换小一点的真图片再传")}catch(_e){}
    try{localStorage.removeItem("dscj_ls_fallback")}catch(_e){}
    _clearSaveBanners();_seqHighWaterSave();return {__r:1,v:(true)};}
}
function __fsc105619(__fsL105609){
if(__fsL105609._dr&&__fsL105609._dr.conflict){var __fso105616=__fsc105615(__fsL105609);if(__fso105616&&(__fso105616.__r||__fso105616.__b||__fso105616.__c))return __fso105616;}
localStorage.setItem(__fsL105609.key,__fsL105609.payload);
try{localStorage.setItem(__fsL105609.rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
try{localStorage.setItem("dscj_ls_fallback",JSON.stringify({rev:S._rev,at:Date.now()}))}catch(_e){}
_forceSaveOnce=false;
_lastRev=S._rev;
_dbFallback=true;
window._saveFailed=false;
_seqHighWaterSave();
showSaveConflictBanner("fallback");
try{toast("本地数据库保存失败，已临时存浏览器存储，重启会自动取较新数据迁回、不会回退；请检查数据目录")}catch(_e){}
return {__r:1,v:(true)};
}
function __fsc105621(__fsL105609){
__fsL105609._gen=(window._saveGen||0);
__fsL105609._ip=(window.dscjIdb.put(__fsL105609.key,{rev:S._rev,writer:_writerId,updatedAt:S._updatedAt,state:S})
    .then(function(){
      /* 旧保存成功不得清掉新一轮保存的失败标记/横幅(代次守卫) */
      if(__fsL105609._gen===(window._saveGen||0)){window._saveFailed=false;window._idbSaveFailed=false;_forceSaveOnce=false;
        var b=document.getElementById("save-fail-banner");if(b)b.remove()}
      if(window._pendingIdbSave===__fsL105609._ip)window._pendingIdbSave=null})
    .catch(function(){
      if(__fsL105609._gen===(window._saveGen||0)){window._saveFailed=true;
        if(__fsL105609._forceOnce)_forceSaveOnce=true}
      if(window._pendingIdbSave===__fsL105609._ip)window._pendingIdbSave=null}));
window._pendingIdbSave=__fsL105609._ip;
}
function __fsc105622(__fsL105609){
try{if(__fsL105609.payload&&__fsL105609.payload.length<=3500000)localStorage.setItem(__fsL105609.key,__fsL105609.payload);
    else localStorage.setItem(__fsL105609.key,JSON.stringify({__dscjIdbStub:1,rev:S._rev,writer:_writerId}))}catch(_e){
     try{localStorage.setItem(__fsL105609.key,JSON.stringify({__dscjIdbStub:1,rev:S._rev,writer:_writerId}))}catch(_e2){}}
try{localStorage.setItem(__fsL105609.rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
_lastRev=S._rev;
_saveConflict=false;
_snapshotConflictBase();
return {__r:1,v:(true)};
}
function __fsc105624(__fsL105609){
if(!__fsL105609._forceOnce&&!_dbMode){var __fso105614=__fsc105612(__fsL105609);if(!__fso105614)__fso105614=__fsc105613(__fsL105609);if(__fso105614&&(__fso105614.__r||__fso105614.__b||__fso105614.__c))return __fso105614;}
_raiseSeq(S,null);
S._rev=(_lastRev||0)+1;
S._writer=_writerId;
S._updatedAt=Date.now();
if(_dbMode&&!__fsL105609._forceOnce&&_tryIncrementalSave(__fsL105609.key)===true)return {__r:1,v:(true)};
__fsL105609.payload=(null);
}
function __fsc105625(__fsL105609){
if(_dbMode||!(window.__dscjBigSave&&window.dscjIdb))__fsL105609.payload=JSON.stringify(S);
if(__fsL105609.payload&&__fsL105609.payload.length>3500000)window.__dscjBigSave=true;
if(_dbMode){var __fso105620=__fsc105617(__fsL105609);if(!__fso105620)__fso105620=__fsc105618(__fsL105609);if(!__fso105620)__fso105620=__fsc105619(__fsL105609);if(__fso105620&&(__fso105620.__r||__fso105620.__b||__fso105620.__c))return __fso105620;}
}
function __fsc105626(__fsL105609){
if(window.dscjIdb){var __fso105623=__fsc105621(__fsL105609);if(!__fso105623)__fso105623=__fsc105622(__fsL105609);if(__fso105623&&(__fso105623.__r||__fso105623.__b||__fso105623.__c))return __fso105623;}
}
function __fsc105627(__fsL105609){
try{localStorage.setItem(__fsL105609.key,__fsL105609.payload)}
  catch(qe){/* 配额满自救：清损坏隔离副本和旧快照后重试一次，保住当前营业数据 */
   __fsL105609.freed=(false);
   try{for(__fsL105609.i=(localStorage.length-1);__fsL105609.i>=0;__fsL105609.i--){__fsL105609.kk=(localStorage.key(__fsL105609.i));
     if(__fsL105609.kk&&__fsL105609.kk.indexOf("pcpos_corrupt_")===0){localStorage.removeItem(__fsL105609.kk);__fsL105609.freed=true}}
    __fsL105609.snapKey=(testMode?"pcpos_test_snapshots":"pcpos_snapshots");
    __fsL105609.snaps=(JSON.parse(localStorage.getItem(__fsL105609.snapKey)||"[]"));
    if(Array.isArray(__fsL105609.snaps)&&__fsL105609.snaps.length>1){
     localStorage.setItem(__fsL105609.snapKey,JSON.stringify(__fsL105609.snaps.slice(0,1)));__fsL105609.freed=true}
   }catch(_e){}
   if(!__fsL105609.freed)throw qe;
   localStorage.setItem(__fsL105609.key,__fsL105609.payload)}
try{localStorage.setItem(__fsL105609.rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
_forceSaveOnce=false;
_lastRev=S._rev;
_saveConflict=false;
window._saveFailed=false;
_clearSaveBanners();
_seqHighWaterSave();
_snapshotConflictBase();
}
function __fsc105628(__fsL105609){
if(!_dbMode&&__fsL105609.payload&&__fsL105609.payload.length>3500000&&!window._sizeWarned){window._sizeWarned=true;
   try{toast("本机数据已 "+(__fsL105609.payload.length/1048576).toFixed(1)+"MB，接近存储上限，请导出备份并归档旧账单")}catch(_e){}}
return {__r:1,v:(true)};
}
function __fsc105631(__fsL105609){
__fsL105609.n=(Date.now());
window._saveFailed=true;
if(__fsL105609._forceOnce)_forceSaveOnce=true;
try{__fsL105609._sb=(document.getElementById("save-fail-banner"));
    if(!__fsL105609._sb){__fsL105609._sb=document.createElement("div");__fsL105609._sb.id="save-fail-banner";
     __fsL105609._sb.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99999;background:#c93b32;color:#fff;font-weight:900;text-align:center;padding:12px;font-size:18px";
     __fsL105609._sb.innerHTML='本机存储已满，新数据未保存！立即导出备份并归档旧账单，关机重开会丢数据 '
      +'<button class="btn" data-act="save-conflict-retry">重试保存</button>'
      +' <button class="btn" data-act="save-conflict-export">导出本窗口备份</button>';
     document.body.appendChild(__fsL105609._sb)}}catch(_e){}
if(__fsL105609.n-_saveWarnAt>60000){_saveWarnAt=__fsL105609.n;try{toast("本机存储已满，新数据未保存！请立即导出备份并删除快照")}catch(_e){}}
return {__r:1,v:(false)};
}
function __fsc105633(__fsL105609){
if(window._dscjWiped)return {__r:1,v:(false)};
window._saveGen=(window._saveGen||0)+1;
__fsL105609.key=(testMode?"pcpos_test_v1":"pcpos_v1");__fsL105609.rkey=(__fsL105609.key+"_rev");
__fsL105609._forceOnce=(_forceSaveOnce);
try{scrubKdsPinsInState();migrateLegacyPassHashes()}catch(e){}
}
function __fsc105634(__fsL105609){
try{var __fso105629=__fsc105624(__fsL105609);if(!__fso105629)__fso105629=__fsc105625(__fsL105609);if(!__fso105629)__fso105629=__fsc105626(__fsL105609);if(!__fso105629)__fso105629=__fsc105627(__fsL105609);if(!__fso105629)__fso105629=__fsc105628(__fsL105609);if(__fso105629&&(__fso105629.__r||__fso105629.__b||__fso105629.__c))return __fso105629;}catch(__fse105630){__fsL105609.e=__fse105630;var __fso105632=__fsc105631(__fsL105609);if(__fso105632&&(__fso105632.__r||__fso105632.__b||__fso105632.__c))return __fso105632;}
}
function flushSave(){var __fsL105609={__this:this,__args:arguments};var __hs=[__fsc105633,__fsc105634];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105609);if(__o&&__o.__r)return __o.v}}
function save(){clearTimeout(_saveT);_saveT=setTimeout(flushSave,250)}
/* 105: 真落库确认(IDB异步也等完成), 导入/恢复成功提示必须等它, 不假成功 */
function flushSaveDone(){var ok=false;try{ok=flushSave()}catch(e){}
 if(!ok)return Promise.resolve(false);
 /* 审计189: 等 IndexedDB 队列真排空(被合并的旧保存先 resolve 不算落盘),
    退出/升级/导入确认都以此为准 */
 var hadIdb=!!window._pendingIdbSave;
 var p=window._pendingIdbSave||Promise.resolve(true);
 return p.then(function(){
   return window.dscjIdb&&window.dscjIdb.flush?window.dscjIdb.flush(testMode?"pcpos_test_v1":"pcpos_v1"):true}) /* flush契约: 只等主key, 快照慢/失败不挡主数据确认 */
  .then(function(fl){return fl!==false&&!window._saveFailed&&!(hadIdb&&window._idbSaveFailed)})
  .catch(function(){return false})}
if(_dbMigrated){setTimeout(function(){_forceSaveOnce=true;var _wasFallback=_dbFallback;
 if(flushSave()){try{toast(_wasFallback?"已用较新的浏览器存储数据并迁回数据库，没有回退旧数据":"旧数据已迁移到本地数据库，之后自动每日备份")}catch(_e){}}},600)}
function __fsc105639(__fsL105635){
if(!__fsL105635.r||!__fsL105635.r.ok){window._dbUnavailable="数据库打不开";try{__fsL105635._k=((__fsL105635.r&&__fsL105635.r.kind)||"");
   __fsL105635._t=(__fsL105635._k==="readonly"?"数据目录只读，数据库打不开":__fsL105635._k==="diskfull"?"磁盘空间不足，数据库打不开"
    :__fsL105635._k==="locked"?"数据库被其他程序占用":"数据库打不开");
   showModal("<h2>"+__fsL105635._t+"</h2><p>本机数据库现在读不到原营业数据，页面上看到的可能不是原数据，<b>先别营业记账</b>。</p>"
    +"<p>原因："+esc((__fsL105635.r&&__fsL105635.r.error)||"未知")+"</p>"
    +((__fsL105635.r&&__fsL105635.r.configError)?"<p>"+esc(__fsL105635.r.configError)+"</p>":"")
    +"<p>处理：关掉占用数据的其他程序、给数据目录开通写入权限、清理磁盘空间后，重启软件再看。</p>"
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了，先不营业</button></div>')}catch(e){}return {__r:1,v:undefined};}
if(__fsL105635.r.configError){window._dbUnavailable="数据路径配置有问题";try{showModal("<h2>数据路径配置有问题</h2><p>"+esc(__fsL105635.r.configError)+"</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了，先不营业</button></div>')}catch(e){}}
if(__fsL105635.r.recoveredFromBackup){try{showModal("<h2>数据库已自动恢复</h2><p>本机数据库损坏，已自动从最近备份恢复：<b>"
   +esc(__fsL105635.r.recoveredFromBackup)+"</b>。</p><p>备份之后的新营业数据可能缺失，请先核对账单、会员余额和库存再营业。损坏的原库已隔离留证。</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
__fsL105635._mw=(Array.isArray(__fsL105635.r.migrationWarnings)?__fsL105635.r.migrationWarnings
   :(__fsL105635.r.migrationWarnings?[__fsL105635.r.migrationWarnings]:[]));
}
function __fsc105640(__fsL105635){
if(__fsL105635._mw.length){try{showModal("<h2>非法金额已隔离待核对</h2>"
   +"<p>迁移时发现 "+__fsL105635._mw.length
   +" 处非法金额，已隔离待核对，未计入账目。核对原单据后再处理。</p>"
   +__fsL105635._mw.slice(0,20).map(function(w){
     var t=typeof w==="string"?w:(w&&(w.message||w.msg))
      ||[w&&w.table,w&&w.field,
         w&&(w.value!=null?w.value:w.amount)].filter(function(x){
          return x!=null&&x!==""}).join(" · ")
      ||JSON.stringify(w);
     return "<p>"+esc(t)+"</p>"}).join("")
   +(__fsL105635._mw.length>20?"<p>…共 "+__fsL105635._mw.length+" 处</p>":"")
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
  else if(__fsL105635.r.recoveredFromCorrupt){window._dbUnavailable="数据库损坏无可用备份";try{showModal("<h2>数据库损坏且无可用备份</h2><p>本机数据库损坏，备份目录里没有可用备份，现以新数据打开，损坏原库已隔离：<b>"
   +esc(__fsL105635.r.recoveredFromCorrupt)+"</b>。</p><p>请到系统设置 → 数据库 → 恢复备份，或导入备份文件恢复，不要直接营业记账。</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
}
function __fsd105638(Lup,__this,__args,r){var __fsL105635={__up:Lup,__this:__this,__args:__args};__fsL105635.r=r;var __hs=[__fsc105639,__fsc105640];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105635);if(__o&&__o.__r)return __o.v}}
function __fsp105637(__fsL105635){return (function (r){return __fsd105638(__fsL105635,this,arguments,r)})}
function __fsp105636(__fsL105635){return ((window.dscjDb.info()).then(__fsp105637(__fsL105635)))}
function __fsc105641(__fsL105635){
void(__fsp105636(__fsL105635).catch((function(){})));
}
if(window.dscjDb&&window.dscjDb.info)setTimeout(function (){var __fsL105635={__this:this,__args:arguments};var __hs=[__fsc105641];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105635);if(__o&&__o.__r)return __o.v}},900);
setTimeout(function(){try{if(merchantLoggedStore())ipcSessionSync()}catch(e){}},1000);
document.addEventListener("visibilitychange",function(){if(document.hidden)flushSave()});
window.addEventListener("beforeunload",flushSave);
window.addEventListener("pagehide",flushSave);
window.addEventListener("storage",function(e){
 if(!_dbMode&&e.key===(testMode?"pcpos_test_v1":"pcpos_v1")&&e.newValue){
  try{var cur=JSON.parse(e.newValue);
   if(cur&&((cur._rev||cur.rev||0)!==_lastRev)&&(cur._writer||cur.writer)!==_writerId){
    _saveConflict=true;window._saveFailed=true;showSaveConflictBanner("conflict");
    toast("另一窗口改了数据，本窗口保存时会自动合并订单行/账单，不会覆盖丢菜，请核对桌台订单")}}catch(_e){}}});
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){repairAllOrderKeys();
/* 退款中途崩溃/关窗: _voiding/_refunding 是内存标记却随整库落账,
   不清会永久挡退单退款; 幂等键与待确认保留, 重点用同一单号查确认 */
try{(S.bills||[]).forEach(function(b){if(b){delete b._voiding;
 delete b._refunding}})}catch(e){}});
if(S._bigData&&S._bigData.truncated)setTimeout(function(){try{toast("大数据模式：会员"+S._bigData.totals.members+"人/账单"+S._bigData.totals.bills+"单存数据库，搜索分页查，不全装内存")}catch(e){}},1200);
/* safeQr 前移自 02(原靠函数提升) */
function safeQr(v){return (/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(v||"")||/^dscj-img:\/\/[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(v||""))?v:""}
if(!S.reservations)S.reservations=[];S.reservations.forEach(function(r){if(!r.date)r.date=localToday()});if(!S.theme)S.theme={primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",bgOpacity:0.35,bgBlur:0};S.theme.bgImage=safeQr(S.theme.bgImage);if(!S.settings.voice)S.settings.voice={on:true,volume:1,rate:0.95,type:"sweet",lang:"zh-CN",events:{pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true}};
/* 默认配色恢复高级黑金：蓝灰默认/旧橙默认自动切回黑金；补齐单据/会员字段 */
if(!S.theme.userColor20261219){ /* 商家手动选的预设/颜色刷新不被旧默认迁移吃掉 */
if((S.theme.primary==="#f06423"&&S.theme.side==="#102a33")||(S.theme.primary==="#3182f6"&&S.theme.side==="#191f28"&&S.theme.bg==="#f2f4f6"))Object.assign(S.theme,{primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769"});
if(S.theme.primary==="#a97c3f"&&S.theme.bg==="#f4f5f7")Object.assign(S.theme,{bg:"#F5EFE6",border:"#cdbb92"});
if(S.theme.primary==="#a97c3f"&&S.theme.bg==="#e7e2d5")S.theme.bg="#F5EFE6"}/* 系统背景默认米色，旧默认存档跟随 */
if(!S.theme.glassStyle)S.theme.glassStyle="frost";if(S.theme.glassBlur==null)S.theme.glassBlur=18;if(S.theme.glassAlpha==null)S.theme.glassAlpha=58;if(!S.theme.iconShape)S.theme.iconShape="round";if(S.theme.iconScale==null)S.theme.iconScale=100;if(S.theme.glassBtn==null)S.theme.glassBtn=true;if(S.theme.glassIcon==null)S.theme.glassIcon=true;if(!S.theme.perfMode)S.theme.perfMode="auto";if(S.theme.shineFx==null)S.theme.shineFx=true;
/* 灵动岛恢复（一次性）：旧存档里总开关/状态开关/字段被关掉导致桌台没灵动岛，恢复显示；之后商家再关尊重设置 */
if(!S.theme.islandRestored20261219){S.theme.islandRestored20261219=1;
 S.theme.tableScroll=true;S.theme.islandShow={busy:true,free:true,reserved:true};
 if(Array.isArray(S.theme.tableFields))S.theme.tableFields.forEach(function(f){
  if(["member","phone","people","opened","elapsed","reserve"].indexOf(f.k)>=0)f.on=true})}
/* 灵动岛默认全关（一次性）：总开关与开台/空闲/预订全关；之后商家在自定义里打开尊重设置 */
if(!S.theme.islandOff20261219){S.theme.islandOff20261219=1;
 S.theme.tableScroll=false;S.theme.islandShow={busy:false,free:false,reserved:false}}
/* 桌台五色定版（一次性）：空闲白/开台绿/预结黄/结账红/预订蓝；之后商家在自定义里改色尊重设置 */
if(!S.theme.tableColors20261219){S.theme.tableColors20261219=1;
 S.theme.tableBg={free:{mode:"solid",color:"#ffffff"},busy:{mode:"solid",color:"#22c55e"},
  prebill:{mode:"solid",color:"#facc15"},reserved:{mode:"solid",color:"#3b82f6"},
  paid:{mode:"solid",color:"#ef4444"}};
 S.theme.tableNeonColors={busy:"#16a34a",prebill:"#eab308",reserved:"#2563eb",
  paid:"#dc2626",free:"#ffffff"}}
/* 米色一致（一次性）：店名块/今日营业数据/空闲桌台与系统背景同米色；之后商家在自定义里改色尊重设置 */
if(!S.theme.beigeBlocks20261219){S.theme.beigeBlocks20261219=1;
 if(!S.theme.hero)S.theme.hero={};S.theme.hero.bg="#F5EFE6";S.theme.hero.fg="#191b20";
 if(!S.theme.today)S.theme.today={};S.theme.today.bg="#F5EFE6";S.theme.today.fg="#191b20";
 if(!S.theme.tableBg)S.theme.tableBg={};
 if(!S.theme.tableBg.free)S.theme.tableBg.free={};
 S.theme.tableBg.free.mode="solid";S.theme.tableBg.free.color="#F5EFE6";
 if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
 S.theme.tableNeonColors.free="#F5EFE6"}
/* 桌台色定版2（一次性）：空闲米色/占用红/预结浅粉/预订蓝/结账深红，营业与预订桌台同步；之后商家在自定义里改色尊重设置 */
if(!S.theme.tableColors20261219b){S.theme.tableColors20261219b=1;
 if(!S.theme.tableBg)S.theme.tableBg={};
 S.theme.tableBg.free={mode:"solid",color:"#F5EFE6"};
 S.theme.tableBg.busy={mode:"solid",color:"#ef4444"};
 S.theme.tableBg.prebill={mode:"solid",color:"#fbcfe8"};
 S.theme.tableBg.reserved={mode:"solid",color:"#3b82f6"};
 S.theme.tableBg.paid={mode:"solid",color:"#991b1b"};
 S.theme.tableNeonColors={busy:"#dc2626",prebill:"#f9a8d4",reserved:"#2563eb",paid:"#991b1b",free:"#F5EFE6"};
 if(S.theme.reserveTable){var _rt=S.theme.reserveTable;
  if(!_rt.bg)_rt.bg={};
  _rt.bg.free={mode:"solid",color:"#F5EFE6"};_rt.bg.busy={mode:"solid",color:"#ef4444"};
  _rt.bg.prebill={mode:"solid",color:"#fbcfe8"};_rt.bg.reserved={mode:"solid",color:"#3b82f6"};
  _rt.bg.paid={mode:"solid",color:"#991b1b"};
  _rt.neon={busy:"#dc2626",prebill:"#f9a8d4",reserved:"#2563eb",paid:"#991b1b",free:"#F5EFE6"}}}
/* 已结账改绿（一次性）：只改颜色不改彩虹/单色选择，营业与预订同步；之后商家改色尊重设置 */
if(!S.theme.paidGreen20261219){S.theme.paidGreen20261219=1;
 if(!S.theme.tableBg)S.theme.tableBg={};
 if(!S.theme.tableBg.paid)S.theme.tableBg.paid={mode:"solid"};
 S.theme.tableBg.paid.color="#22c55e";
 if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
 S.theme.tableNeonColors.paid="#16a34a";
 if(S.theme.reserveTable){var _rt2=S.theme.reserveTable;
  if(!_rt2.bg)_rt2.bg={};if(!_rt2.bg.paid)_rt2.bg.paid={mode:"solid"};
  _rt2.bg.paid.color="#22c55e";
  if(!_rt2.neon)_rt2.neon={};_rt2.neon.paid="#16a34a"}}
/* 店名框去掉（一次性）：营业页不再显示店名统计框，数据进今日营业数据；之后商家在自定义里可再开 */
if(!S.theme.noHero20261220){S.theme.noHero20261220=1;
 if(!S.theme.hero)S.theme.hero={};S.theme.hero.show=false}
/* 今日营业数据金字（一次性）：默认金色 #c9a86a；之后商家在自定义里改色尊重设置 */
if(!S.theme.todayGold20261219){S.theme.todayGold20261219=1;
 if(!S.theme.today)S.theme.today={};S.theme.today.fg="#c9a86a"}
/* 恢复最初彩虹桌台卡+彩虹边（一次性）：占用/预结/预订/已结账整卡彩虹流光、五状态彩虹边，空闲米色；单色选项保留，之后商家改尊重设置 */
if(!S.theme.rainbowRestore20261219){S.theme.rainbowRestore20261219=1;
 if(!S.theme.tableBg)S.theme.tableBg={};
 S.theme.tableBg.free={mode:"solid",color:"#F5EFE6"};
 S.theme.tableBg.busy={mode:"rainbow",color:"#ffd9c2"};
 S.theme.tableBg.prebill={mode:"rainbow",color:"#f9cfe6"};
 S.theme.tableBg.reserved={mode:"rainbow",color:"#c9defc"};
 S.theme.tableBg.paid={mode:"rainbow",color:"#c8eed6"};
 S.theme.tableBorder={free:"rainbow",busy:"rainbow",prebill:"rainbow",reserved:"rainbow",paid:"rainbow"};
 S.theme.tableNeonColors={busy:"#ff5a1f",prebill:"#e0218a",reserved:"#2f7bff",paid:"#00c853",free:"#22c55e"};
 if(S.theme.reserveTable){var _rt3=S.theme.reserveTable;
  _rt3.bg=JSON.parse(JSON.stringify(S.theme.tableBg));
  _rt3.border=JSON.parse(JSON.stringify(S.theme.tableBorder));
  _rt3.neon=JSON.parse(JSON.stringify(S.theme.tableNeonColors))}}
/* 颜色宽边恢复（一次性）：不是彩虹边，是照片里那种状态色宽边；背景彩虹/单色选择不动，
   彩虹边选项保留在自定义里，之后商家改尊重设置。空闲无宽边，和照片里空闲素卡一样。 */
if(!S.theme.colorWideBorder20261219){S.theme.colorWideBorder20261219=1;
 S.theme.tableBorder={free:"none",busy:"solid",prebill:"solid",reserved:"solid",paid:"solid"};
 if(S.theme.reserveTable)S.theme.reserveTable.border=JSON.parse(JSON.stringify(S.theme.tableBorder))}
/* 米色修复 v2（一次性）：旧默认黑组合→米色；商家自选色（任一处偏离旧默认）不动。
   旧标记位可能已被中间版吃掉，故用新标记；放在所有 20261219 一次性迁移之后执行。 */
if(!S.theme.beigeFix20261219v2){S.theme.beigeFix20261219v2=1;
 var _lc=function(v){return String(v||"").toLowerCase()};
 var _oldDark=["#141519","#191b20","#101014","#0b0b0d","#1d1a13","#2b2c35"];
 var _oldBg=_oldDark.concat(["#f4f5f7","#e7e2d5","#f2f4f6"]);
 var _gold=["#a97c3f","#b98a45","#c9a86a"];
 if(!S.theme.userColor20261219){
  if(_oldBg.indexOf(_lc(S.theme.bg))>=0&&_gold.indexOf(_lc(S.theme.primary))>=0
   &&_oldDark.indexOf(_lc(S.theme.side))>=0){
   S.theme.bg="#F5EFE6";S.theme.border="#cdbb92";S.theme.text="#191b20";S.theme.muted="#7c7769"}
  if(!S.theme.hero)S.theme.hero={};
  if(_oldDark.indexOf(_lc(S.theme.hero.bg))>=0
   &&["#f5eeda","#f5f1e6","#ffffff",""].indexOf(_lc(S.theme.hero.fg))>=0){
   S.theme.hero.bg="#F5EFE6";S.theme.hero.fg="#191b20"}
  if(!S.theme.today)S.theme.today={};
  if(_oldDark.indexOf(_lc(S.theme.today.bg))>=0||_lc(S.theme.today.bg)==="#f5efe6"){
   if(_oldDark.indexOf(_lc(S.theme.today.bg))>=0)S.theme.today.bg="#F5EFE6";
   if(["#c9a86a","#f5eeda","#f5f1e6",""].indexOf(_lc(S.theme.today.fg))>=0)
    S.theme.today.fg="#7a5a24"} /* 深金：米底对比度5.54，浅金#c9a86a只有1.98 */
  var _freeOld=_oldDark.concat(["#ffffff"]);
  if(!S.theme.tableBg)S.theme.tableBg={};
  if(S.theme.tableBg.free&&_freeOld.indexOf(_lc(S.theme.tableBg.free.color))>=0)
   S.theme.tableBg.free={mode:"solid",color:"#F5EFE6"};
  if(!S.theme.tableNeonColors)S.theme.tableNeonColors={};
  if(_freeOld.concat(["#22c55e"]).indexOf(_lc(S.theme.tableNeonColors.free))>=0)
   S.theme.tableNeonColors.free="#F5EFE6";
  if(S.theme.reserveTable&&S.theme.reserveTable.bg){
   var _rf=S.theme.reserveTable.bg.free;
   if(_rf&&_freeOld.indexOf(_lc(_rf.color))>=0)
    S.theme.reserveTable.bg.free={mode:"solid",color:"#F5EFE6"};
   if(S.theme.reserveTable.neon
    &&_freeOld.concat(["#22c55e"]).indexOf(_lc(S.theme.reserveTable.neon.free))>=0)
    S.theme.reserveTable.neon.free="#F5EFE6"}}}
if(!S.theme.accent)S.theme.accent="#b98a45";if(!S.theme.text)S.theme.text="#191b20";if(!S.theme.muted)S.theme.muted="#7c7769";if(S.theme.borderWidth==null)S.theme.borderWidth=1;if(S.theme.btnPad==null)S.theme.btnPad=9;if(!S.theme.uiFont)S.theme.uiFont="songti";
S.store.slogan="";if(S.brand){S.brand.slogan="";S.brand.welcome=""}
S.store.logo=safeQr(S.store.logo);S.store.qr=safeQr(S.store.qr);
S.store.memberLink=S.store.memberLink||"";
S.store.orderLink=S.store.orderLink||"";
if(!S.store.tableQr)S.store.tableQr={template:"blackgold",size:"standard",title:"扫码点餐",
 sub:"",showSlogan:false,showPerk:true,showPhone:false};
if(S.store.joinPoints==null)S.store.joinPoints=100;
if(S.store.joinCoupon==null)S.store.joinCoupon=10;
if(S.store.joinCouponThreshold==null)S.store.joinCouponThreshold=50;
if(S.store.tableQr){
 if(S.store.tableQr.memberOn==null)S.store.tableQr.memberOn=true;
 if(!S.store.tableQr.memberTemplate)S.store.tableQr.memberTemplate=S.store.tableQr.template||"blackgold";
 if(!S.store.tableQr.memberTitle)S.store.tableQr.memberTitle="扫码办会员";
 if(!S.store.tableQr.memberSize)S.store.tableQr.memberSize="standard"}
S.members.forEach(function(m){m.source=m.source||"";m.joinedAt=m.joinedAt||"";if(m.coupon===undefined)m.coupon=null});
ensureMemberCfg();
S.settings.printerBase=S.settings.printerBase||"192.168.1.200";
S.settings.scaleBrand=S.settings.scaleBrand||"顶尖";S.settings.scaleConn=S.settings.scaleConn||"USB";S.settings.scaleUnit=S.settings.scaleUnit||"斤";
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){ensureDevices();});
if(S.settings.scaleAuto===undefined)S.settings.scaleAuto=true;if(S.settings.scaleStable===undefined)S.settings.scaleStable=true;if(S.settings.scaleTare===undefined)S.settings.scaleTare=true;
if(S.store.mode==="正餐")S.store.mode="中餐";
if(S.store.mode==="奶茶小吃")S.store.mode="奶茶";
/* 业态：老数据没记过选没选，视为已选定当前业态（之后改业态要警告+记审计）；
   全新安装 seed 里 modeChosen:false，登录页首次选好才置 true 并记住。 */
if(S.store.modeChosen===undefined)S.store.modeChosen=true;
if(!Array.isArray(S.modeAudit))S.modeAudit=[];
if(!S.settings.bizVersion)S.settings.bizVersion="both";
S.settings.ime=S.settings.ime||"pinyin";
if(S.settings.screenKb===true)S.settings.screenKb="auto";
if(S.settings.screenKb===false)S.settings.screenKb="off";
if(["auto","on","off"].indexOf(S.settings.screenKb)<0)S.settings.screenKb="auto";
/* 工具：记事本 / 常用网址（存在本机数据里，备份导出一并带走） */
if(!Array.isArray(S.toolNotes))S.toolNotes=[
 {id:uid("nt"),title:"交接班记录",body:"日期：\n班次：\n营业额：\n未结账桌台：\n库存提醒：\n设备情况：\n其他事项：",updated:""},
 {id:uid("nt"),title:"采购清单",body:"",updated:""}];
if(!Array.isArray(S.toolLinks))S.toolLinks=[
 {id:uid("lk"),name:"美团外卖商家版",url:"https://waimaie.meituan.com/",note:"接单、改菜单、看评价"},
 {id:uid("lk"),name:"抖音来客",url:"https://life.douyin.com/",note:"团购、核销、门店页"},
 {id:uid("lk"),name:"微信公众平台",url:"https://mp.weixin.qq.com/",note:"公众号、小程序后台"},
 {id:uid("lk"),name:"支付宝商家平台",url:"https://b.alipay.com/",note:"收款码、账单、对账"},
 {id:uid("lk"),name:"百度",url:"https://www.baidu.com/",note:"查资料、搜电话"},
 {id:uid("lk"),name:"中国天气网",url:"https://www.weather.com.cn/",note:"查天气预警"}];
if(!S.settings.weatherCity)S.settings.weatherCity="鞍山";
if(!S.bossAI)S.bossAI={chargeOn:true,price:299,period:"年",trialDays:7,trialStart:"",unlocked:false,unlockCode:""};
/* 平台总账号不在商家系统里：旧的管理员/子管理员登录一律作废，数据清掉。
   这里只有商家账号和客户集团管理账号（集团只管自己旗下门店）。 */
delete S.subAdmins;delete S.admin;
if(!S.groups)S.groups=[];
if(!Array.isArray(S.applications))S.applications=[];
if(!S.storeAccounts)S.storeAccounts=[];
S.storeAccounts.forEach(function(x){if(!x.disabledModules)x.disabledModules=[];x.disabledModules=x.disabledModules.map(function(m){return m==="scale"?"devices":m});x.disableAt=x.disableAt||"";if(!x.mon)x.mon=null});
S.groups.forEach(function(g){if(g.pass===undefined)g.pass="";
 if(!g.sync)g.sync={menu:true,member:true,marketing:true,stock:false}});
if(!S.account||S.account.role!=="group"
 ||!S.groups.some(function(g){return g.id===S.account.groupId}))
 S.account={role:"merchant",groupId:""};
if(!S.currentStoreId&&S.storeAccounts.length)S.currentStoreId=S.storeAccounts[0].id;
S.members.forEach(function(m){if(!m.storeId)m.storeId=S.currentStoreId||""});
if(!S.brand)S.brand={name:"",slogan:"",font:"serif",tone:"elegant",welcome:""};
if(!S.sysBrand)S.sysBrand={name:"点食成金",sub:"收银点餐系统"};
if(S.sysBrand.name==="金"+"掌柜")S.sysBrand.name="点食成金";
if(S.sysBrand.name==="点石"+"成金")S.sysBrand.name="点食成金";
try{(S.supportDesk&&S.supportDesk.msgs||[]).forEach(function(m){
 if(m.name==="点石"+"成金客服")m.name="点食成金客服"})}catch(e){}
try{JSON.stringify(S).length}catch(e){}
if(S.todayCfg&&S.todayCfg.fg==="#c9a86a")S.todayCfg.fg="#7a5a24";
try{var _srcWalk=function(o){if(!o||typeof o!=="object")return;
 if(o.src==="点石"+"成金小程序")o.src="点食成金小程序";
 Object.keys(o).forEach(function(k){_srcWalk(o[k])})};
 _srcWalk(S.miniapp);_srcWalk(S.miniOrder)}catch(e){}
/* ---------- 总部维护联系（登录页「联系总部」） ----------
电话/微信同号 18641257928（罗夏确认），二维码为裁切净化图（只留本体+白边）。
管理员在系统设置→系统品牌里改（品牌锁），商家只读；字段 undefined 才填默认，
管理员主动清空（""）不回填。 */
var HQ_PHONE_DEFAULT="18641257928",HQ_WECHAT_DEFAULT="18641257928";
var HQ_QR_DEFAULT="data:image/png;base64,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";
function ensureHqContact(){
if(!S.sysBrand)S.sysBrand={name:"点食成金",sub:"收银点餐系统"};
var sb=S.sysBrand;
if(sb.hqPhone===undefined)sb.hqPhone=HQ_PHONE_DEFAULT;
if(sb.hqWechat===undefined)sb.hqWechat=HQ_WECHAT_DEFAULT;
if(sb.hqQr===undefined)sb.hqQr=HQ_QR_DEFAULT;
if(sb.maint===undefined)sb.maint="维护电话 "+HQ_PHONE_DEFAULT+" / 微信 "+HQ_WECHAT_DEFAULT;
return sb}
function hqContact(){var sb=ensureHqContact();
return{phone:String(sb.hqPhone||"").trim(),wechat:String(sb.hqWechat||"").trim(),
qr:safeQr(sb.hqQr),maint:String(sb.maint||"").trim()}}
function hqCopy(txt,msg){
function done(){toast(msg||"已复制")}
function fallback(){try{var ta=document.createElement("textarea");
ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";
document.body.appendChild(ta);ta.select();
var ok=document.execCommand("copy");ta.remove();
if(ok)done();else toast("复制没成功，长按号码手动复制")}
catch(e){toast("复制没成功，长按号码手动复制")}}
if(navigator.clipboard&&navigator.clipboard.writeText)
navigator.clipboard.writeText(txt).then(done,fallback);
else fallback()}
function hqContactModal(){
var c=hqContact(),same=c.phone&&c.phone===c.wechat;
var h="<h2>联系总部</h2>";
if(c.phone)h+='<p style="margin:14px 0 2px" class="muted">总部电话'+(same?"（电话 / 微信同号）":"")+"</p>"
+'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">'
+'<a href="tel:'+esc(maskPhone(c.phone))+'" style="font-size:32px;font-weight:900;letter-spacing:1px;color:inherit;text-decoration:none">'+esc(maskPhone(c.phone))+"</a>"
+'<button class="btn pri" data-act="hq-copy" data-v="phone">复制电话</button></div>';
if(c.wechat)h+='<p style="margin:16px 0 2px" class="muted">总部微信'+(same?"（与电话同号）":"")+"</p>"
+'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">'
+'<b style="font-size:32px;font-weight:900;letter-spacing:1px">'+esc(c.wechat)+"</b>"
+'<button class="btn pri" data-act="hq-copy" data-v="wechat">复制微信号</button></div>';
if(c.qr)h+='<div style="text-align:center;margin-top:18px">'
+'<img src="'+esc(c.qr)+'" alt="总部微信二维码" style="width:220px;height:220px;background:#fff;padding:10px;border-radius:14px">'
+'<p class="muted" style="margin:8px 0 0">微信扫码加总部</p></div>';
if(!c.phone&&!c.wechat&&!c.qr)
h+='<p class="muted" style="margin:16px 0">总部联系方式暂未配置，请联系为您开通系统的服务商。</p>';
h+='<div class="foot"><button class="btn big" data-act="close">关闭</button></div>';
showModal(h)}
ensureHqContact();
if(!S.douyin)S.douyin={appId:"",secret:"",account:"",autoPublish:true,publishTime:"11:30",
 template:"{店名} 扫码点餐",autoActivity:true,coupon:20,leads:true};
if(!S.douyinQueue)S.douyinQueue=[];
if(!S.waiterSync)S.waiterSync=[];
ensureTerminals();ensureAccountOps();
if(!S.reservePay)S.reservePay={enabled:true,price:199,period:"年",trialDays:7,
code:"",trialStart:"",unlocked:false};
/* 拆分延迟初始化(原顶层调用,定义在后面模块): */(window.__dscjDeferred=window.__dscjDeferred||[]).push(function(){ensureReserveCfg();});
/* 104/T666: 商户/集团/人员密码强哈希 PBKDF2-HMAC-SHA256+随机盐。
   电脑版走主进程 Node crypto 同步桥(dscjCrypto)算 12 万迭代(百毫秒级);
   浏览器/安卓无桥时纯 JS 兜底 6000 迭代防卡死, 校验按存储迭代数走,
   低迭代哈希登录成功自动升级(pwNeedsUpgrade)。旧 h: 包裹 p2w, 登录升级 p2。 */
var PW_ITER=120000;
function pwIterNow(){return (window.dscjCrypto&&window.dscjCrypto.pbkdf2)?PW_ITER:6000}
function pwDeriveHex(input,saltHex,iter){
 if(window.dscjCrypto&&window.dscjCrypto.pbkdf2){
  var h=window.dscjCrypto.pbkdf2(input,saltHex,iter);
  if(h)return h}
 return pwHex(pwPbkdf2(input,pwUnhex(saltHex),iter))}
var PW_K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function pwUtf8(s){s=String(s);var o=[];for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);
 if(c<128)o.push(c);else if(c<2048){o.push(192|(c>>6),128|(c&63))}
 else if(c>=0xd800&&c<=0xdbff&&i+1<s.length){var c2=s.charCodeAt(++i);var cp=0x10000+((c-0xd800)<<10)+(c2-0xdc00);
  o.push(240|(cp>>18),128|((cp>>12)&63),128|((cp>>6)&63),128|(cp&63))}
 else o.push(224|(c>>12),128|((c>>6)&63),128|(c&63))}return o}
function pwHex(b){return b.map(function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
function pwUnhex(h){var o=[];h=String(h||"");for(var i=0;i+1<h.length;i+=2)o.push(parseInt(h.substr(i,2),16));return o}
function pwSha256(bytes){var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
 var m=bytes.slice(),bitLen=m.length*8;m.push(0x80);while(m.length%64!==56)m.push(0);
 m.push(0,0,0,0,(bitLen>>>24)&255,(bitLen>>>16)&255,(bitLen>>>8)&255,bitLen&255);
 function rr(x,n){return((x>>>n)|(x<<(32-n)))>>>0}
 for(var off=0;off<m.length;off+=64){var w=new Array(64),i;
  for(i=0;i<16;i++)w[i]=((m[off+i*4]<<24)|(m[off+i*4+1]<<16)|(m[off+i*4+2]<<8)|m[off+i*4+3])>>>0;
  for(i=16;i<64;i++){var s0=(rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3))>>>0;
   var s1=(rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10))>>>0;
   w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0}
  var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
  for(i=0;i<64;i++){var S1=(rr(e,6)^rr(e,11)^rr(e,25))>>>0,ch=((e&f)^(~e&g))>>>0;
   var t1=(h+S1+ch+PW_K[i]+w[i])>>>0,S0=(rr(a,2)^rr(a,13)^rr(a,22))>>>0,mj=((a&b)^(a&c)^(b&c))>>>0;
   var t2=(S0+mj)>>>0;h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0}
  H=[(H[0]+a)>>>0,(H[1]+b)>>>0,(H[2]+c)>>>0,(H[3]+d)>>>0,(H[4]+e)>>>0,(H[5]+f)>>>0,(H[6]+g)>>>0,(H[7]+h)>>>0]}
 var out=[];H.forEach(function(x){out.push((x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255)});return out}
function pwHmac(keyBytes,msgBytes){var k=keyBytes.length>64?pwSha256(keyBytes):keyBytes.slice();
 while(k.length<64)k.push(0);
 var ip=k.map(function(x){return x^0x36}),op=k.map(function(x){return x^0x5c});
 return pwSha256(op.concat(pwSha256(ip.concat(msgBytes))))}
function pwPbkdf2(pwd,saltBytes,iter){var pw=pwUtf8(pwd);
 var u=pwHmac(pw,saltBytes.concat([0,0,0,1])),t=u.slice();
 for(var i=1;i<iter;i++){u=pwHmac(pw,u);for(var j=0;j<32;j++)t[j]^=u[j]}return t}
function pwSaltHex(){try{var a=new Uint8Array(16);crypto.getRandomValues(a);
  return pwHex(Array.prototype.slice.call(a))}catch(e){
  var o="";for(var i=0;i<32;i++)o+="0123456789abcdef"[Math.floor(Math.random()*16)];return o}}
function pwLegacyHash(scope,pw){var h=5381,t=scope+":"+pw;
 for(var i=0;i<t.length;i++)h=(((h<<5)+h)+t.charCodeAt(i))>>>0;return "h:"+h.toString(16)}
function pwStrongHash(scope,pw){var salt=pwSaltHex(),it=pwIterNow();
 return "p2$"+it+"$"+salt+"$"+pwDeriveHex(scope+":"+pw,salt,it)}
function pwWrapLegacy(scope,stored){var salt=pwSaltHex(),it=pwIterNow();
 return "p2w$"+it+"$"+salt+"$"+pwDeriveHex(scope+":"+stored,salt,it)}
function pwEq(a,b){if(a.length!==b.length)return false;var d=0;
 for(var i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function pwVerify(scope,pw,stored){stored=String(stored||"");if(!stored)return false;
 var m=/^(p2w?)\$(\d+)\$([0-9a-f]+)\$([0-9a-f]+)$/.exec(stored);
 if(m){var input=m[1]==="p2w"?scope+":"+pwLegacyHash(scope,pw):scope+":"+pw;
  return pwEq(pwDeriveHex(input,m[3],Math.min(600000,parseInt(m[2],10)||6000)),m[4])}
 if(stored.indexOf("h:")===0)return pwEq(pwLegacyHash(scope,pw),stored);
 return false}
function pwIsLegacy(stored){return String(stored||"").indexOf("h:")===0}
function pwNeedsUpgrade(stored){stored=String(stored||"");
 if(pwIsLegacy(stored)||stored.indexOf("p2w$")===0)return true;
 var m=/^p2\$(\d+)\$/.exec(stored);
 return !!(m&&(parseInt(m[1],10)||0)<pwIterNow())} /* T666 低迭代登录自动升级 */
function passHash(pw){return pwStrongHash("pos-group",pw)}
function passVerify(pw,stored){return pwVerify("pos-group",pw,stored)}
/* 旧明文/旧哈希迁移: 集团明文转强哈希, h: 包裹 p2w, 商户默认密码标记保留 */
function migrateLegacyPassHashes(){
 try{(S.groups||[]).forEach(function(g){if(!g.pass)return;
   if(pwIsLegacy(g.pass))g.pass=pwWrapLegacy("pos-group",g.pass);
   else if(g.pass.indexOf("p2")!==0)g.pass=passHash(g.pass)})}catch(e){}
 try{(S.storeAccounts||[]).forEach(function(x){
   if(x.passHash==="h:fc83f5dc")x._defaultPass=1;
   if(pwIsLegacy(x.passHash))x.passHash=pwWrapLegacy("pos-merchant:"+x.merchantId,x.passHash)})}catch(e){}
 try{((S.comm&&S.comm.people)||[]).forEach(function(pp){
   if(pwIsLegacy(pp.passHash))pp.passHash=pwWrapLegacy("pos-person:"+pp.id,pp.passHash)})}catch(e){}}
/* 99: KDS PIN 明文不落库不同步。设PIN时在本机算 PBKDF2 验证器(与主进程 login_key 同算法),
   验证器只存内存并经 IPC 送主进程落 kds_local_employees; S 里只留 kdsPinSet 标记。
   重启后渲染层无验证器, 主进程按 kds_pin_set 保留库里现有验证器。 */
var _kdsPinVerifiers={};
function kdsPinSetFor(person,pin){
 if(!person)return false;
 if(pin&&String(pin).length<4)return false; /* T041 PIN 至少4位 */
 if(pin){var salt=pwSaltHex();
  var ver={salt:salt,key:pwHex(pwPbkdf2(String(pin),pwUnhex(salt),6000))};
  if(person.empNo)_kdsPinVerifiers[String(person.empNo)]=ver;
  if(person.id)_kdsPinVerifiers["id:"+person.id]=ver;
  person.kdsPinSet=1}
 else{if(person.empNo)delete _kdsPinVerifiers[String(person.empNo)];
  if(person.id)delete _kdsPinVerifiers["id:"+person.id];
  person.kdsPinSet=0}
 delete person.kdsPin;return true}
function scrubKdsPinsInState(){
 try{((S.comm&&S.comm.people)||[]).forEach(function(pp){
   if(pp&&pp.kdsPin)kdsPinSetFor(pp,pp.kdsPin)})}catch(e){}}
/* 集团账号密码不内置：首次登录自设，存强哈希；旧明文/旧哈希见 migrateLegacyPassHashes */
