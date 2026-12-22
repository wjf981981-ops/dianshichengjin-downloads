function runCleanup(manual){
 var cu=ensureCleanup();
 if(!cu.enabled&&!manual)return 0;
 var keepDays=Math.max(1,parseInt(cu.keepDays,10)||30);
 var cutoff=new Date(Date.now()-keepDays*86400000);
 var removed=0;
 function cleanArr(arr,onlyIf){
  if(!Array.isArray(arr))return arr;
  var before=arr.length;
  var kept=arr.filter(function(x){
   if(onlyIf&&!onlyIf(x))return true;
   var d=cleanDateOf(x);
   return !d||d>=cutoff});
  removed+=before-kept.length;
  return kept}
 /* 操作日志不删: 过期(超keepDays)与超500的移入归档, 清理设置真生效(审计53) */
 (function(){var _before=(S.logs||[]).length;
  var _expired=(S.logs||[]).filter(function(x){
   var d=cleanDateOf(x);return d&&d<cutoff});
  if(_expired.length){S.logs=S.logs.filter(function(x){
    return _expired.indexOf(x)<0});
   if(!Array.isArray(S.logsArchive))S.logsArchive=[];
   _expired.slice().reverse().forEach(function(x){
    if(!x.id||!S.logsArchive.some(function(y){return y.id===x.id}))
     S.logsArchive.push(x)})}
  archiveOverflow("logs","logsArchive",500);
  removed+=_before-(S.logs||[]).length})();
 S.accountOps=cleanArr(S.accountOps||[]);
 if(S.wechat)S.wechat.pushLog=cleanArr(S.wechat.pushLog||[]);
 S.printQueue=cleanArr(S.printQueue||[],function(j){
  return j.status!=="queued"});
 S.printFaults=cleanArr(S.printFaults||[]);
 S.printRecords=cleanArr(S.printRecords||[]);
 S.callLogs=cleanArr(S.callLogs||[]);
 S.smsQueue=cleanArr(S.smsQueue||[],function(m){
  return m.status==="待发送"||m.status==="pending"});
 S.inviteLogs=cleanArr(S.inviteLogs||[]);
 S.groupBuyLog=cleanArr(S.groupBuyLog||[]);
 S.reclaimLogs=cleanArr(S.reclaimLogs||[]);
 S.cameraAlarms=cleanArr(S.cameraAlarms||[]);
 S.cameraRecords=cleanArr(S.cameraRecords||[]);
 S.cameraSnaps=cleanArr(S.cameraSnaps||[]);
 S.waitCall=cleanArr(S.waitCall||[],function(q){
  return q.status!=="waiting"&&q.status!=="called"});
 S.queue=cleanArr(S.queue||[],function(q){
  return q.status!=="waiting"&&q.status!=="called"&&q.status!=="排队中"});
 S.reservations=cleanArr(S.reservations||[],function(r){
  return r.status!=="待到店"});
 /* 账单 S.bills、会员 S.members、会员流水、日结、库存流水永不清理 */
 try{var _msKeep=sessionStorage.getItem("dscj_merchant_session");sessionStorage.clear();if(_msKeep)sessionStorage.setItem("dscj_merchant_session",_msKeep)}catch(e){}
 if(typeof calcHist!=="undefined")calcHist=[];
 if(typeof shotUrl!=="undefined")shotUrl="";
 if(window.caches&&caches.keys)
  caches.keys().then(function(keys){
   keys.forEach(function(k){caches.delete(k)})}).catch(function(){});
 cu.lastRun=localToday()+" "+nowT();cu.lastCount=removed;
 log("动态清理","清理过期日志缓存临时数据 "+removed+" 条，保留 "+keepDays
  +" 天，账单会员未删");
 save();
 if(manual){render();toast("已清理 "+removed+" 条过期日志缓存临时数据，账单会员没动")}
 return removed}
function checkCleanupSchedule(){
 var cu=ensureCleanup();
 if(cu.enabled&&String(cu.lastRun||"").slice(0,10)!==localToday())
  runCleanup(false)}
function checkBackupMailSchedule(){
 if(backupMailDue())sendBackupMail(false)}
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&langMenuOpen){langMenuOpen=false;renderLangBar()}
 if((e.key==="Enter"||e.key===" ")&&e.target.classList
  &&e.target.classList.contains("fold-head")){
  e.preventDefault();e.target.click()}});
