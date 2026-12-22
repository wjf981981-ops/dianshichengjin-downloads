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
function _mergeConflictState(latest){
 if(!latest||typeof latest!=="object"||!Array.isArray(latest.tables))return 0;
 var merged=0;
 var myTables={};(S.tables||[]).forEach(function(t){myTables[t.id]=t});
 (latest.tables||[]).forEach(function(lt){
  var mt=myTables[lt.id];if(!mt)return;
  if(lt.status==="busy"&&mt.status!=="busy"){
   mt.status="busy";mt.people=lt.people;mt.deposit=lt.deposit;
   mt.openedAt=lt.openedAt;mt.openedAtISO=lt.openedAtISO;mt.waiter=lt.waiter;
   mt.memberId=lt.memberId||mt.memberId;merged++}
  if(!Array.isArray(mt.order))mt.order=[];
  var myKeys={};mt.order.forEach(function(i){if(i.key)myKeys[i.key]=i});
  (lt.order||[]).forEach(function(li){
   if(li.key&&myKeys[li.key]){
    var mi=myKeys[li.key];
    if(li.status==="returned"&&mi.status!=="returned"){mi.status="returned";merged++}
    else if((+li.qty||0)>(+mi.qty||0)&&li.status!=="returned"&&mi.status!=="returned"){
     mi.qty=li.qty;merged++}
    return}
   if(li.key&&_conflictBase&&_conflictBase.tables[lt.id]
     &&_conflictBase.tables[lt.id][li.key])return; /* 本窗口已删的行不复活 */
   mt.order.push(JSON.parse(JSON.stringify(li)));merged++})});
 ["bills","payRecords","memberLedger","holds","reservations"].forEach(function(k){
  if(!Array.isArray(latest[k]))return;
  if(!Array.isArray(S[k]))S[k]=[];
  var have={};S[k].forEach(function(x){if(x&&x.id)have[x.id]=1});
  latest[k].forEach(function(x){
   if(x&&x.id&&!have[x.id]
     &&!(_conflictBase&&_conflictBase.ids[k]&&_conflictBase.ids[k][x.id])){
    S[k].push(JSON.parse(JSON.stringify(x)));merged++}})});
 if(latest.seq&&S.seq)["bill","queue","hold","waitCall"].forEach(function(k){
  if((parseInt(latest.seq[k],10)||0)>(parseInt(S.seq[k],10)||0))
   S.seq[k]=parseInt(latest.seq[k],10)});
 return merged}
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
function _tryIncrementalSave(key){
 try{
  if(!window.dscjDb||!window.dscjDb.saveFields)return null;
  var keys=Object.keys(S);
  if(!_fieldJsonCache){ /* 首次建缓存后整存落基线, 整存成功后缓存保留(见flushSave) */
   _buildSaveCaches();
   return null;
  }
  if(keys.length<Object.keys(_fieldJsonCache).length+
     Object.keys(_rowJsonCache||{}).length)return null; /* 删字段整存 */
  var changed={},rows={},n=0,rowN=0,pendingRowCache={};
  for(var i=0;i<keys.length;i++){var f=keys[i];
   if(_rowMode(f)){
    if(!window.dscjDb.saveRows)return null; /* 旧主进程无行级协议整存 */
    var cache=(_rowJsonCache||{})[f];
    if(!cache)return null; /* 行缓存未建(刚跨阈值)整存建基线 */
    var arr=S[f],seen=new Set(),up=[],j2;
    for(var a=0;a<arr.length;a++){var o=arr[a];
     if(!o||o.id==null||o.id==="")return null;
     var id=String(o.id);
     if(seen.has(id))return null; /* 重复id整存走去重校验 */
     seen.add(id);
     try{j2=JSON.stringify(o)}catch(e){return null}
     if(cache.get(id)!==j2)up.push(j2)}
    var del=[];
    cache.forEach(function(_v,id2){if(!seen.has(id2))del.push(id2)});
    if(up.length+del.length>5000)return null; /* 大批量变更整存更稳 */
    if(up.length||del.length){rows[f]={upsert:up,delete:del};rowN++;
     pendingRowCache[f]={up:up,del:del}}
    continue;
   }
   var j;
   try{j=JSON.stringify(S[f])}catch(e){return null}
   if(j===undefined)continue;
   if(_fieldJsonCache[f]!==j){changed[f]=j;n++}
  }
  if(S._bigData&&changed._bigData===undefined){
   try{changed._bigData=JSON.stringify(S._bigData);n++}catch(e){}}
  if(!n&&!rowN)return true; /* 无变更不落库 */
  if(n>60)return null; /* 大面积变更整存更稳 */
  var r=rowN?window.dscjDb.saveRows(key,changed,rows,_dbRev,_writerId)
            :window.dscjDb.saveFields(key,changed,_dbRev,_writerId);
  if(r&&r.ok){
   Object.keys(changed).forEach(function(f){_fieldJsonCache[f]=changed[f]});
   Object.keys(pendingRowCache).forEach(function(f){
    var cache=_rowJsonCache[f],pd=pendingRowCache[f];
    pd.up.forEach(function(j3){try{var oo=JSON.parse(j3);cache.set(String(oo.id),j3)}catch(e){}});
    pd.del.forEach(function(id3){cache.delete(id3)})});
   if(r.rev&&r.rev>S._rev)S._rev=r.rev;
   _lastRev=S._rev;_dbRev=r.rev||S._rev;_saveConflict=false;window._saveFailed=false;_dbFallback=false;
   _snapshotConflictBase();
   if(r.warnings&&r.warnings.length)try{toast(r.warnings[0])}catch(_e){}
   try{localStorage.removeItem("dscj_ls_fallback")}catch(_e){}
   _clearSaveBanners();_seqHighWaterSave();
   return true;
  }
  return null; /* 冲突/失败回退整存合并 */
 }catch(e){return null}
}
function flushSave(){if(window._dscjWiped)return false;
 window._saveGen=(window._saveGen||0)+1; /* 保存代次: 旧异步结果不清新标记 */
 var key=testMode?"pcpos_test_v1":"pcpos_v1",rkey=key+"_rev";
 var _forceOnce=_forceSaveOnce;
 /* 105/99/104: 落库前剥 KDS PIN 明文 + 包裹旧密码哈希, 明文/弱哈希不进存储 */
 try{scrubKdsPinsInState();migrateLegacyPassHashes()}catch(e){}
 try{
  if(!_forceOnce&&!_dbMode){var cur=null;
   /* 冲突检查只读小版本号，不再全库解析（账单多时每次保存卡1秒+） */
   try{cur=JSON.parse(localStorage.getItem(rkey)||"null")}catch(e){}
   if(!cur){var raw=localStorage.getItem(key);
    if(raw){try{var full=JSON.parse(raw);cur={rev:full._rev||full.rev||0,writer:full._writer||full.writer}}catch(e){}}}
   if(cur&&(cur.rev||0)!==_lastRev&&cur.writer!==_writerId){
    var _latest=null;
    try{var _rawLatest=localStorage.getItem(key);
     if(_rawLatest){var _parsedLatest=JSON.parse(_rawLatest);
      if(_parsedLatest&&!_parsedLatest.__dscjIdbStub)_latest=_parsedLatest}}catch(e){}
    if(_latest&&_mergeOnConflict(_latest,cur.rev||0)){
     /* 合并成功: 落到下面正常保存, rev 以最新为基数递增 */
    }else{
    _saveConflict=true;window._saveFailed=true;showSaveConflictBanner("conflict");var n0=Date.now();
    if(n0-_saveWarnAt>10000){_saveWarnAt=n0;
     try{toast("另一窗口已保存新数据，本窗口已停止覆盖保存。请刷新本窗口后再操作，避免整库覆盖")}catch(_e){}}
    if(_forceOnce)_forceSaveOnce=true; /* 105: 没落库不消费强制标记, 重试仍强制 */
    return false}}}
  _raiseSeq(S,null);S._rev=(_lastRev||0)+1; /* 105: 强制标记真落库后才清 */S._writer=_writerId;S._updatedAt=Date.now();
  if(_dbMode&&!_forceOnce&&_tryIncrementalSave(key)===true)return true;
  var payload=null;
  if(_dbMode||!(window.__dscjBigSave&&window.dscjIdb))payload=JSON.stringify(S);
  if(payload&&payload.length>3500000)window.__dscjBigSave=true;
  if(_dbMode){
   var _dr=null;try{_dr=window.dscjDb.save(key,payload,_dbRev,_writerId,_forceOnce)}catch(_de){}
   if(_dr&&_dr.ok){_forceSaveOnce=false;try{_buildSaveCaches()}catch(_e){_resetSaveCaches()};if(_dr.rev&&_dr.rev>S._rev)S._rev=_dr.rev;_lastRev=S._rev;_dbRev=_dr.rev||S._rev;_saveConflict=false;window._saveFailed=false;_dbFallback=false;_snapshotConflictBase();
    if(_dr.warnings&&_dr.warnings.length)try{toast(_dr.warnings[0])}catch(_e){}
    if(_dr.imagesRejected)try{toast("有 "+_dr.imagesRejected+" 张图片太大或已损坏，没保存进去，换小一点的真图片再传")}catch(_e){}
    try{localStorage.removeItem("dscj_ls_fallback")}catch(_e){}
    _clearSaveBanners();_seqHighWaterSave();return true}
   if(_dr&&_dr.conflict){
    if(!window._mergeRetryDb){
     var _dl2=null;try{_dl2=window.dscjDb.load(key)}catch(e){}
     var _latest2=null;
     try{if(_dl2&&_dl2.ok&&_dl2.payload)_latest2=JSON.parse(_dl2.payload)}catch(e){}
     if(_latest2&&_mergeOnConflict(_latest2,_dl2.rev||0)){
      window._mergeRetryDb=true;
      try{return flushSave()}finally{window._mergeRetryDb=false}}}
    _saveConflict=true;window._saveFailed=true;showSaveConflictBanner("conflict");var _n0=Date.now();
    if(_n0-_saveWarnAt>10000){_saveWarnAt=_n0;
     try{toast("另一窗口已保存新数据，本窗口已停止覆盖保存。请刷新本窗口后再操作，避免整库覆盖")}catch(_e){}}
    if(_forceOnce)_forceSaveOnce=true;
    return false}
   /* 数据库写失败: 退回localStorage保命并留标记; 保持_dbMode下次保存先重试数据库,
      重启加载取新迁回, 绝不回退旧库 */
   {localStorage.setItem(key,payload);
    try{localStorage.setItem(rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
    try{localStorage.setItem("dscj_ls_fallback",JSON.stringify({rev:S._rev,at:Date.now()}))}catch(_e){}
    _forceSaveOnce=false;_lastRev=S._rev;_dbFallback=true;window._saveFailed=false;_seqHighWaterSave();
    showSaveConflictBanner("fallback");
    try{toast("本地数据库保存失败，已临时存浏览器存储，重启会自动取较新数据迁回、不会回退；请检查数据目录")}catch(_e){}
    return true}}
  if(window.dscjIdb){
   var _gen=window._saveGen||0;
   var _ip=window.dscjIdb.put(key,{rev:S._rev,writer:_writerId,updatedAt:S._updatedAt,state:S})
    .then(function(){
      /* 旧保存成功不得清掉新一轮保存的失败标记/横幅(代次守卫) */
      if(_gen===(window._saveGen||0)){window._saveFailed=false;window._idbSaveFailed=false;_forceSaveOnce=false;
        var b=document.getElementById("save-fail-banner");if(b)b.remove()}
      if(window._pendingIdbSave===_ip)window._pendingIdbSave=null})
    .catch(function(){
      if(_gen===(window._saveGen||0)){window._saveFailed=true;
        if(_forceOnce)_forceSaveOnce=true}
      if(window._pendingIdbSave===_ip)window._pendingIdbSave=null});
   window._pendingIdbSave=_ip;
   try{if(payload&&payload.length<=3500000)localStorage.setItem(key,payload);
    else localStorage.setItem(key,JSON.stringify({__dscjIdbStub:1,rev:S._rev,writer:_writerId}))}catch(_e){
     try{localStorage.setItem(key,JSON.stringify({__dscjIdbStub:1,rev:S._rev,writer:_writerId}))}catch(_e2){}}
   try{localStorage.setItem(rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
   _lastRev=S._rev;_saveConflict=false;_snapshotConflictBase();return true}
  try{localStorage.setItem(key,payload)}
  catch(qe){/* 配额满自救：清损坏隔离副本和旧快照后重试一次，保住当前营业数据 */
   var freed=false;
   try{for(var i=localStorage.length-1;i>=0;i--){var kk=localStorage.key(i);
     if(kk&&kk.indexOf("pcpos_corrupt_")===0){localStorage.removeItem(kk);freed=true}}
    var snapKey=testMode?"pcpos_test_snapshots":"pcpos_snapshots";
    var snaps=JSON.parse(localStorage.getItem(snapKey)||"[]");
    if(Array.isArray(snaps)&&snaps.length>1){
     localStorage.setItem(snapKey,JSON.stringify(snaps.slice(0,1)));freed=true}
   }catch(_e){}
   if(!freed)throw qe;
   localStorage.setItem(key,payload)}
  try{localStorage.setItem(rkey,JSON.stringify({rev:S._rev,writer:_writerId}))}catch(_e){}
  _forceSaveOnce=false;_lastRev=S._rev;_saveConflict=false;window._saveFailed=false;_clearSaveBanners();_seqHighWaterSave();_snapshotConflictBase();
  if(!_dbMode&&payload&&payload.length>3500000&&!window._sizeWarned){window._sizeWarned=true;
   try{toast("本机数据已 "+(payload.length/1048576).toFixed(1)+"MB，接近存储上限，请导出备份并归档旧账单")}catch(_e){}}
  return true
 }catch(e){var n=Date.now();window._saveFailed=true;
   if(_forceOnce)_forceSaveOnce=true; /* 105: 保存失败保留强制标记 */
   try{var _sb=document.getElementById("save-fail-banner");
    if(!_sb){_sb=document.createElement("div");_sb.id="save-fail-banner";
     _sb.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99999;background:#c93b32;color:#fff;font-weight:900;text-align:center;padding:12px;font-size:18px";
     _sb.innerHTML='本机存储已满，新数据未保存！立即导出备份并归档旧账单，关机重开会丢数据 '
      +'<button class="btn" data-act="save-conflict-retry">重试保存</button>'
      +' <button class="btn" data-act="save-conflict-export">导出本窗口备份</button>';
     document.body.appendChild(_sb)}}catch(_e){}
   if(n-_saveWarnAt>60000){_saveWarnAt=n;try{toast("本机存储已满，新数据未保存！请立即导出备份并删除快照")}catch(_e){}}return false}}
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
if(window.dscjDb&&window.dscjDb.info)setTimeout(function(){
 window.dscjDb.info().then(function(r){
  if(!r||!r.ok){window._dbUnavailable="数据库打不开";try{var _k=(r&&r.kind)||"";
   var _t=_k==="readonly"?"数据目录只读，数据库打不开":_k==="diskfull"?"磁盘空间不足，数据库打不开"
    :_k==="locked"?"数据库被其他程序占用":"数据库打不开";
   showModal("<h2>"+_t+"</h2><p>本机数据库现在读不到原营业数据，页面上看到的可能不是原数据，<b>先别营业记账</b>。</p>"
    +"<p>原因："+esc((r&&r.error)||"未知")+"</p>"
    +((r&&r.configError)?"<p>"+esc(r.configError)+"</p>":"")
    +"<p>处理：关掉占用数据的其他程序、给数据目录开通写入权限、清理磁盘空间后，重启软件再看。</p>"
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了，先不营业</button></div>')}catch(e){}return}
  if(r.configError){window._dbUnavailable="数据路径配置有问题";try{showModal("<h2>数据路径配置有问题</h2><p>"+esc(r.configError)+"</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了，先不营业</button></div>')}catch(e){}}
  if(r.recoveredFromBackup){try{showModal("<h2>数据库已自动恢复</h2><p>本机数据库损坏，已自动从最近备份恢复：<b>"
   +esc(r.recoveredFromBackup)+"</b>。</p><p>备份之后的新营业数据可能缺失，请先核对账单、会员余额和库存再营业。损坏的原库已隔离留证。</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
  var _mw=Array.isArray(r.migrationWarnings)?r.migrationWarnings
   :(r.migrationWarnings?[r.migrationWarnings]:[]);
  if(_mw.length){try{showModal("<h2>非法金额已隔离待核对</h2>"
   +"<p>迁移时发现 "+_mw.length
   +" 处非法金额，已隔离待核对，未计入账目。核对原单据后再处理。</p>"
   +_mw.slice(0,20).map(function(w){
     var t=typeof w==="string"?w:(w&&(w.message||w.msg))
      ||[w&&w.table,w&&w.field,
         w&&(w.value!=null?w.value:w.amount)].filter(function(x){
          return x!=null&&x!==""}).join(" · ")
      ||JSON.stringify(w);
     return "<p>"+esc(t)+"</p>"}).join("")
   +(_mw.length>20?"<p>…共 "+_mw.length+" 处</p>":"")
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
  else if(r.recoveredFromCorrupt){window._dbUnavailable="数据库损坏无可用备份";try{showModal("<h2>数据库损坏且无可用备份</h2><p>本机数据库损坏，备份目录里没有可用备份，现以新数据打开，损坏原库已隔离：<b>"
   +esc(r.recoveredFromCorrupt)+"</b>。</p><p>请到系统设置 → 数据库 → 恢复备份，或导入备份文件恢复，不要直接营业记账。</p>"
   +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}catch(e){}}
 }).catch(function(){})},900);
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
