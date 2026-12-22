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
