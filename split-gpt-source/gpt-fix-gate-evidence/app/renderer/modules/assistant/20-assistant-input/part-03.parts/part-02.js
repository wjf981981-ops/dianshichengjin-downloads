function __fsc102012(__fsL102010){
__fsL102010.data=(JSON.parse(JSON.stringify(__fsL102010.src||S)));
__fsL102010.secrets=([]);
(__fsL102010.data.members||[]).forEach(function(m){
  if(m.phone)__fsL102010.secrets.push(String(m.phone));
  if(m.cardNo)__fsL102010.secrets.push(String(m.cardNo))});
delete __fsL102010.data.members;
delete __fsL102010.data.memberLedger;
delete __fsL102010.data.memberLedgerArchive;
(__fsL102010.data.dvrs||[]).forEach(function(d){delete d.pass});
delete __fsL102010.data.custFiles;
delete __fsL102010.data.custTasks;
(__fsL102010.data.dishes||[]).forEach(function(d){
  if(d.member!=null){d.memberPrice=d.member;delete d.member}});
(__fsL102010.data.bills||[]).forEach(__fsL102010.stripMemberFields);
(__fsL102010.data.tables||[]).forEach(function(t){__fsL102010.stripMemberFields(t);delete t.member});
(__fsL102010.data.holds||[]).forEach(__fsL102010.stripMemberFields);
(__fsL102010.data.reservations||[]).forEach(function(r){__fsL102010.stripMemberFields(r);delete r.phone});
(__fsL102010.data.queue||[]).forEach(function(q){__fsL102010.stripMemberFields(q);delete q.phone});
}
function __fsc102013(__fsL102010){
if(__fsL102010.data.smsQueue)__fsL102010.data.smsQueue=[];
__fsL102010.scrubLogs(__fsL102010.data.logs);
__fsL102010.scrubLogs(__fsL102010.data.accountOps);
if(__fsL102010.data.security)__fsL102010.scrubLogs(__fsL102010.data.security.events);
if(__fsL102010.data.wechat)__fsL102010.scrubLogs(__fsL102010.data.wechat.pushLog);
delete __fsL102010.data.couponUseLog;
delete __fsL102010.data.couponVerifyLog;
delete __fsL102010.data.groupBuyLog;
delete __fsL102010.data.comm;
(function scrubDeep(o){
  if(!o||typeof o!=="object")return;
  if(Array.isArray(o)){o.forEach(scrubDeep);return}
  Object.keys(o).forEach(function(k){
   if(/secret|token|passHash|password|managerCode|apiKey|^pass$|pinHash|unlockCode/i.test(k)){delete o[k];return}
   if(/^(phone|memberPhone|cardNo|memberCardNo|taxNo|invoiceEmail)$/.test(k)){delete o[k];return}
   if(typeof o[k]==="string")o[k]=__fsL102010.scrubText(o[k]);else scrubDeep(o[k])})})(__fsL102010.data);
if(__fsL102010.data.backupMail)__fsL102010.data.backupMail.enabled=false;
__fsL102010._srcStore=((__fsL102010.src||S).store);
}
function __fsc102014(__fsL102010){
if(__fsL102010._srcStore&&__fsL102010._srcStore.phone&&__fsL102010.data.store)__fsL102010.data.store.phone=__fsL102010._srcStore.phone;
__fsL102010._srcAccts=({});
((__fsL102010.src||S).storeAccounts||[]).forEach(function(a){if(a.id)__fsL102010._srcAccts[a.id]=a});
(__fsL102010.data.storeAccounts||[]).forEach(function(a){
  delete a.cloudLicense;delete a.cloudLicState;delete a.cloudLicCheckedAt;delete a.license;
  var sa=__fsL102010._srcAccts[a.id];
  if(sa){if(sa.account)a.account=sa.account;
   if(sa.merchantId)a.merchantId=sa.merchantId}});
return {__r:1,v:(__fsL102010.data)};
}
function backupDataNoMembers(src){var __fsL102010={__this:this,__args:arguments};__fsL102010.src=src;var __hs=[__fsc102011,__fsc102012,__fsc102013,__fsc102014];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102010);if(__o&&__o.__r)return __o.v}}
/* JSON 备份含图片: dscj-img:// 外置图读成 dataURL 嵌入 images 表, 换电脑导入回填;
   本机没有的图片记 missingImages, 导出时明确提示, 不假装完整 */
function _collectImgRefs(o,out){
 if(typeof o==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(o);
  if(m)out[m[1]]=1;return out}
 if(Array.isArray(o)){o.forEach(function(x){_collectImgRefs(x,out)});return out}
 if(o&&typeof o==="object")Object.keys(o).forEach(function(k){_collectImgRefs(o[k],out)});
 return out}
function __fsc102016(__fsL102015){
__fsL102015.n=(0);
if(!__fsL102015.data||!__fsL102015.images||typeof __fsL102015.images!=="object")return {__r:1,v:(0)};
}
function __fsc102017(__fsL102015){
(function walk(o){
  if(Array.isArray(o)){for(__fsL102015.i=(0);__fsL102015.i<o.length;__fsL102015.i++){
    if(typeof o[__fsL102015.i]==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(o[__fsL102015.i]);
     if(m&&typeof __fsL102015.images[m[1]]==="string"&&/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(__fsL102015.images[m[1]])){o[__fsL102015.i]=__fsL102015.images[m[1]];__fsL102015.n++}}
    else walk(o[__fsL102015.i])}return}
  if(o&&typeof o==="object")Object.keys(o).forEach(function(k){
   var v=o[k];
   if(typeof v==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(v);
    if(m&&typeof __fsL102015.images[m[1]]==="string"&&/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(__fsL102015.images[m[1]])){o[k]=__fsL102015.images[m[1]];__fsL102015.n++}}
   else walk(v)})})(__fsL102015.data);
return {__r:1,v:(__fsL102015.n)};
}
function _applyBackupImages(data,images){var __fsL102015={__this:this,__args:arguments};__fsL102015.data=data;__fsL102015.images=images;var __hs=[__fsc102016,__fsc102017];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102015);if(__o&&__o.__r)return __o.v}}
/* T800 JSON 备份校验和: SHA-256 覆盖除 checksum 外全部字段(店名/账单/图片都在内),
   篡改或损坏导入时对不上直接拒绝。无密钥校验和防篡改改动与损坏, 不防懂格式的人重算。 */
function backupChecksumOf(payload){
 var c={};Object.keys(payload).forEach(function(k){if(k!=="checksum")c[k]=payload[k]});
 return pwHex(pwSha256(pwUtf8(JSON.stringify(c))))}
function backupChecksumState(parsed){
 if(!parsed||!parsed.backupType)return "none";
 if(!parsed.checksum)return "missing";
 return backupChecksumOf(parsed)===String(parsed.checksum).toLowerCase()?"ok":"bad"}
function backupPayload(type){
 var data=backupDataNoMembers();
 var refs=_collectImgRefs(data,{}),images={},missing=0;
 Object.keys(refs).forEach(function(name){
  var d=null;
  try{if(window.dscjDb&&window.dscjDb.imageData)d=window.dscjDb.imageData(name)}catch(e){}
  if(d)images[name]=d;else missing++});
 window._lastBackupMissingImages=missing;
 var _bp={backupType:type,app:"点石成金",store:S.store.name,version:APP_VERSION,
  exportedAt:new Date().toLocaleString("zh-CN",{hour12:false}),includesMembers:false,
  includesImages:true,imageCount:Object.keys(images).length,missingImages:missing,
  images:images,
  note:BACKUP_NO_MEMBER_NOTE,data:data};
 _bp.checksumAlgo="sha256";_bp.checksum=backupChecksumOf(_bp);
 return _bp}
/* 导入备份：剥掉文件里的会员（旧备份带了也不恢复），本机会员原样保留 */
function __fsc102019(__fsL102018){
return {__r:1,v:(false)};
}
function __fsc102023(__fsL102018){
if(!__fsL102018.o||typeof __fsL102018.o!=="object")return {__r:1,v:undefined};
if(Array.isArray(__fsL102018.o)){__fsL102018.o.forEach(sanitizeImport);return {__r:1,v:undefined};}
}
function __sanImportA(o,k,v){
    if(k==="__proto__"||k==="constructor"||k==="prototype"){delete o[k];return 1}
    if(/^(price|member|qty|cost|balance|points|amount|paid|total|deposit|warn|seats|people)$/.test(k)
      &&typeof v==="string"){o[k]=parseFloat(v)||0;return 1}
    if(k==="status"&&typeof v==="string"
      &&!/^[A-Za-z0-9_\-\u4e00-\u9fa5]+$/.test(v)){o[k]="free";return 1}
    return 0}
function __sanImportB(o,k,v){
    if(k==="shape"&&typeof v==="string")o[k]=v.slice(0,4).replace(/[<>"']/g,"");
    else if(k==="id"&&typeof v==="string")o[k]=v.replace(/[^A-Za-z0-9_\-]/g,"_");
    else if(/color/i.test(k)&&typeof v==="string"&&!/^#[0-9a-fA-F]{3,8}$/.test(v))o[k]="#a97c3f";
    else if(typeof v==="string"&&/^data:image\//i.test(v)&&!/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(v))o[k]=""; /* T682 SVG/非法base64清掉 */
    else if(__sanImportImg(k,v))o[k]=""; /* T682 外链图不保留 */
    else if(typeof v==="object")sanitizeImport(v)}
function __sanImportImg(k,v){
    return /(avatar|logo|qr|image|img|photo|pic|bgImage|serviceQr)$/i.test(k)&&typeof v==="string"&&!!v&&!/^(data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+|dscj-img:\/\/[a-f0-9]{64}\.(png|jpeg|gif|webp))$/i.test(v)}
function __fsc102024(__fsL102018){
Object.keys(__fsL102018.o).forEach(function(k){
    var v=__fsL102018.o[k];
    if(!__sanImportA(__fsL102018.o,k,v))__sanImportB(__fsL102018.o,k,v)})
}
function __fsd102022(Lup,__this,__args,o){var __fsL102018={__up:Lup,__this:__this,__args:__args};__fsL102018.o=o;var __hs=[__fsc102023,__fsc102024];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102018);if(__o&&__o.__r)return __o.v}}
function __fsp102021(__fsL102018){return (function sanitizeImport(o){return __fsd102022(__fsL102018,this,arguments,o)})}
function __fsc102025(__fsL102018){
window._lastImportError="";
__fsL102018._ck=(backupChecksumState(__fsL102018.parsed));
if(__fsL102018._ck==="bad"){window._lastImportError="checksum";
  return {__r:1,v:(false)};}
if(__fsL102018._ck==="missing"&&!__fsL102018.parsed._noChecksumConfirmed){
  window._lastImportError="no_checksum";return {__r:1,v:(false)};}
__fsL102018._fp=(__fsL102018.parsed.checksum?String(__fsL102018.parsed.checksum).toLowerCase()
  :pwHex(pwSha256(pwUtf8(JSON.stringify(__fsL102018.parsed.data||__fsL102018.parsed)))));
__fsL102018._fps=([]);
try{__fsL102018._fps=JSON.parse(localStorage.getItem("dscj_imported_fps")||"[]")}catch(e){}
if(Array.isArray(S._importedBackupFps))__fsL102018._fps=__fsL102018._fps.concat(S._importedBackupFps);
if(__fsL102018._fps.indexOf(__fsL102018._fp)>=0&&!__fsL102018.parsed._dupConfirmed){
  window._lastImportError="duplicate";
  __fsL102018._go=(false);
  try{__fsL102018._go=confirm("这份备份之前已经导入过，再次导入会覆盖导入之后的新数据。仍要再次导入吗？")}catch(e){}
  if(!__fsL102018._go)return {__r:1,v:(false)};}
window._pendingImportFp=__fsL102018._fp;
}
function __fsc102026(__fsL102018){
__fsL102018.data=(__fsL102018.parsed&&__fsL102018.parsed.data&&__fsL102018.parsed.backupType?__fsL102018.parsed.data:__fsL102018.parsed);
}
function __badArr(x){return !!(x&&!Array.isArray(x))}
function __badObj(x){return !!(x&&typeof x!=="object")}
function __importDataBad(d){
return !d||!d.store||typeof d.store!=="object"
  ||!Array.isArray(d.tables)||!Array.isArray(d.dishes)
  ||__badArr(d.bills)||__badObj(d.settings)
  ||__badObj(d.theme)||__badArr(d.storeAccounts)}
function __fsc102027(__fsL102018){
if(__importDataBad(__fsL102018.data)){var __fso102020=__fsc102019(__fsL102018);if(__fso102020&&(__fso102020.__r||__fso102020.__b||__fso102020.__c))return __fso102020;}
}
function __fsc102028(__fsL102018){
try{localStorage.setItem("pcpos_preimport_snapshot",
  JSON.stringify({at:Date.now(),data:S}))}catch(e){}
__fsL102018.keepMembers=(S.members||[]);__fsL102018.keepLedger=(S.memberLedger||[]);__fsL102018.keepLedgerArchive=(S.memberLedgerArchive||[]);__fsL102018.keepCust=(S.custFiles||[]);
__fsL102018.keepSeq=(S.seq?JSON.parse(JSON.stringify(S.seq)):null);
__fsL102018.keepRev=(Math.max(_lastRev||0,(S&&S._rev)||0));
__fsL102018.keepFormal=(!!S.formalBiz);__fsL102018.keepFormalAt=(S.formalBizAt||"");__fsL102018.keepAudit=(Array.isArray(S.dangerAudit)?S.dangerAudit.slice():[]);__fsL102018.keepDangerAuth=(S.dangerAuth?JSON.parse(JSON.stringify(S.dangerAuth)):null);
__fsL102018.keepAuth=({sec:S.sec?JSON.parse(JSON.stringify(S.sec)):null,
  staffRoles:S.staffRoles?JSON.parse(JSON.stringify(S.staffRoles)):null,
  bossAI:S.bossAI?JSON.parse(JSON.stringify(S.bossAI)):null,
  reservePay:S.reservePay?JSON.parse(JSON.stringify(S.reservePay)):null,
  expiryCfg:S.expiryCfg?JSON.parse(JSON.stringify(S.expiryCfg)):null,
  storeAccounts:(S.storeAccounts||[]).map(function(a){return{id:a.id,
   merchantId:a.merchantId,account:a.account,expire:a.expire,status:a.status,
   licRequired:a.licRequired,cloudLicRequired:a.cloudLicRequired,
   license:a.license,cloudLicense:a.cloudLicense,
   disabledModules:a.disabledModules}})});
__fsL102018.keepHashes=({});
(S.storeAccounts||[]).forEach(function(a){
  if(a.passHash)__fsL102018.keepHashes[String(a.merchantId)+"|"+a.account]=a.passHash});
__fsL102018.data=backupDataNoMembers(__fsL102018.data);
}
function __fsc102029(__fsL102018){
__fsL102018._imgApplied=(_applyBackupImages(__fsL102018.data,__fsL102018.parsed&&__fsL102018.parsed.images));
window._lastImportImages=__fsL102018._imgApplied;
window._lastImportReport={membersKept:__fsL102018.keepMembers.length,membersRestored:0,
  ledgerKept:__fsL102018.keepLedger.length,imagesApplied:__fsL102018._imgApplied,
  imagesInBackup:__fsL102018.parsed&&__fsL102018.parsed.images?Object.keys(__fsL102018.parsed.images).length:0,
  missingImages:(__fsL102018.parsed&&__fsL102018.parsed.missingImages)||0,
  dishes:(__fsL102018.data.dishes||[]).length,tables:(__fsL102018.data.tables||[]).length,
  bills:(__fsL102018.data.bills||[]).length,checksum:__fsL102018._ck};
(__fsL102018.data.dishes||[]).forEach(function(d){
  if(d.member==null&&d.memberPrice!=null)d.member=d.memberPrice;
  delete d.memberPrice});
void(__fsp102021(__fsL102018)((__fsL102018.data)));
if(__fsL102018.data.backupMail)__fsL102018.data.backupMail.enabled=false;
if(__fsL102018.data.payCfg)__fsL102018.data.payCfg.enabled=false;
S=repairState(__fsL102018.data);
S.members=__fsL102018.keepMembers;
S.memberLedger=__fsL102018.keepLedger;
S.memberLedgerArchive=__fsL102018.keepLedgerArchive;
S.custFiles=__fsL102018.keepCust;
S.afterFullReset=false;
}
function __fsc102030(__fsL102018){
try{__fsL102018._allFps=([]);try{__fsL102018._allFps=JSON.parse(localStorage.getItem("dscj_imported_fps")||"[]")}catch(e){}
  if(window._pendingImportFp&&__fsL102018._allFps.indexOf(window._pendingImportFp)<0)
   __fsL102018._allFps.push(window._pendingImportFp);
  __fsL102018._allFps=__fsL102018._allFps.slice(-20);
  localStorage.setItem("dscj_imported_fps",JSON.stringify(__fsL102018._allFps));
  S._importedBackupFps=__fsL102018._allFps}catch(e){}
if(__fsL102018.keepFormal){S.formalBiz=true;S.formalBizAt=__fsL102018.keepFormalAt}
S.dangerAudit=__fsL102018.keepAudit;
if(__fsL102018.keepAuth.sec)S.sec=__fsL102018.keepAuth.sec;
if(__fsL102018.keepAuth.staffRoles)S.staffRoles=__fsL102018.keepAuth.staffRoles;
if(__fsL102018.keepAuth.bossAI)S.bossAI=__fsL102018.keepAuth.bossAI;
if(__fsL102018.keepAuth.reservePay)S.reservePay=__fsL102018.keepAuth.reservePay;
if(__fsL102018.keepAuth.expiryCfg)S.expiryCfg=__fsL102018.keepAuth.expiryCfg;
}
function __fsc102031(__fsL102018){
(S.storeAccounts||[]).forEach(function(a){
  var ka=__fsL102018.keepAuth.storeAccounts.filter(function(x){
   return x.id===a.id||String(x.merchantId)===String(a.merchantId)})[0];
  if(ka){a.expire=ka.expire;a.status=ka.status;a.licRequired=ka.licRequired;
   a.cloudLicRequired=ka.cloudLicRequired;a.license=ka.license;
   a.cloudLicense=ka.cloudLicense;a.disabledModules=ka.disabledModules}});
if(__fsL102018.keepDangerAuth)S.dangerAuth=__fsL102018.keepDangerAuth;
(S.storeAccounts||[]).forEach(function(a){
  var kh=__fsL102018.keepHashes[String(a.merchantId)+"|"+a.account];
  if(kh&&!a.passHash)a.passHash=kh});
_raiseSeq(S,__fsL102018.keepSeq);
_seqHighWaterSave();
try{_forceSaveOnce=true;_lastRev=Math.max(__fsL102018.keepRev,S._rev||0)}catch(e){}
if(S.settings){S.settings.serviceQr=safeQr(S.settings.serviceQr);
  S.settings.serviceLink=safeLink(S.settings.serviceLink)}
if(S.theme)S.theme.bgImage=safeQr(S.theme.bgImage);
return {__r:1,v:(true)};
}
function applyImportedBackup(parsed){var __fsL102018={__this:this,__args:arguments};__fsL102018.parsed=parsed;var __hs=[__fsc102025,__fsc102026,__fsc102027,__fsc102028,__fsc102029,__fsc102030,__fsc102031];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102018);if(__o&&__o.__r)return __o.v}}
/* ---------- 数据备份上传客户邮箱：定时发送，会员不备份，管理员开通 ---------- */
function ensureBackupMail(){
 if(!S.backupMail)S.backupMail={enabled:false,email:"",freq:"daily",time:"23:30",
  weekday:1,method:"draft",apiUrl:"",openedBy:"",openedAt:"",
  lastSent:"",lastStatus:""};
 return S.backupMail}
function backupMailPayload(){return backupPayload("email")}
function backupMailFileName(){
 var d=new Date(),pad=function(n){return (n<10?"0":"")+n};
 return S.store.name+"-数据备份-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())
  +"-"+pad(d.getHours())+pad(d.getMinutes())+".json"}
function sendBackupMail(manual){
 var bm=ensureBackupMail();
 if(!bm.enabled){toast("邮箱备份未开通，先点「管理员开通」");return}
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(bm.email||"")){
  toast("先填客户邮箱并保存");return}
 var text=JSON.stringify(backupMailPayload(),null,2),fname=backupMailFileName();
 var subject=S.store.name+" 数据备份 "+localToday();
 function done(status){
  bm.lastSent=localToday()+" "+nowT();bm.lastStatus=status;
  log("邮箱备份",status+" → "+bm.email);save();
  if(view==="system")render();toast(status)}
 if(window.PCPosNative&&typeof window.PCPosNative.sendMail==="function"){
  try{window.PCPosNative.sendMail({to:bm.email,subject:subject,
   filename:fname,content:text});
   done("备份已发送到客户邮箱");return}catch(e){}}
 if(bm.method==="api"&&/^https:\/\//.test(bm.apiUrl||"")){
  toast("正在发送备份到 "+bm.email+"…");
  fetch(bm.apiUrl,{method:"POST",headers:{"Content-Type":"application/json"},
   body:JSON.stringify({to:bm.email,subject:subject,filename:fname,
    contentBase64:btoa(unescape(encodeURIComponent(text)))})})
   .then(function(r){if(!r.ok)throw new Error(r.status);
    done("备份已发送到客户邮箱")})
   .catch(function(){
    download(fname,text,"application/json");
    done("邮件接口发送失败，备份文件已下载到本机")});
  return}
 download(fname,text,"application/json");
 var body=S.store.name+" 数据备份（"+localToday()+"），备份文件 "+fname
  +" 已下载，请添加为附件发送。本备份不含会员数据。";
 setTimeout(function(){var a=document.createElement("a");
  a.href="mailto:"+encodeURIComponent(bm.email)
   +"?subject="+encodeURIComponent(subject)
   +"&body="+encodeURIComponent(body);
  document.body.appendChild(a);a.click();a.remove()},400);
 done(manual?"备份已生成，正在打开客户邮箱发送":"定时备份已生成，正在打开客户邮箱发送")}
function backupMailDue(){
 var bm=ensureBackupMail();
 if(!bm.enabled||!bm.email)return false;
 var now=new Date(),hm=(bm.time||"23:30").split(":");
 var dueAt=new Date(now.getFullYear(),now.getMonth(),now.getDate(),
  parseInt(hm[0],10)||23,parseInt(hm[1],10)||0);
 if(now<dueAt)return false;
 if(bm.freq==="weekly"&&now.getDay()!==(bm.weekday==null?1:bm.weekday))return false;
 if(bm.freq==="monthly"&&now.getDate()!==1)return false;
 return String(bm.lastSent||"").slice(0,10)!==localToday()}
/* ---------- 动态清理无用数据：日志缓存过期临时自动清理，账单会员不删 ---------- */
function ensureCleanup(){
 if(!S.cleanup)S.cleanup={enabled:true,keepDays:30,lastRun:"",lastCount:0};
 return S.cleanup}
function cleanDateOf(x){
 var v=x&&(x.t||x.time||x.date||x.at||x.createdAt||x.ts||x.day);
 if(!v)return null;
 var d=new Date(String(v).replace(/-/g,"/"));
 return isNaN(d.getTime())?null:d}
function __fsc102037(__fsL102036){
__fsL102036.cleanArr=function cleanArr(arr,onlyIf){
  if(!Array.isArray(arr))return arr;
  var before=arr.length;
  var kept=arr.filter(function(x){
   if(onlyIf&&!onlyIf(x))return true;
   var d=cleanDateOf(x);
   return !d||d>=__fsL102036.cutoff});
  __fsL102036.removed+=before-kept.length;
  return kept};
}
function __fsc102038(__fsL102036){
__fsL102036.cu=(ensureCleanup());
if(!__fsL102036.cu.enabled&&!__fsL102036.manual)return {__r:1,v:(0)};
__fsL102036.keepDays=(Math.max(1,parseInt(__fsL102036.cu.keepDays,10)||30));
__fsL102036.cutoff=(new Date(Date.now()-__fsL102036.keepDays*86400000));
__fsL102036.removed=(0);
(function(){var _before=(S.logs||[]).length;
  var _expired=(S.logs||[]).filter(function(x){
   var d=cleanDateOf(x);return d&&d<__fsL102036.cutoff});
  if(_expired.length){S.logs=S.logs.filter(function(x){
    return _expired.indexOf(x)<0});
   if(!Array.isArray(S.logsArchive))S.logsArchive=[];
   _expired.slice().reverse().forEach(function(x){
    if(!x.id||!S.logsArchive.some(function(y){return y.id===x.id}))
     S.logsArchive.push(x)})}
  archiveOverflow("logs","logsArchive",500);
  __fsL102036.removed+=_before-(S.logs||[]).length})();
S.accountOps=__fsL102036.cleanArr(S.accountOps||[]);
}
function __fsc102039(__fsL102036){
if(S.wechat)S.wechat.pushLog=__fsL102036.cleanArr(S.wechat.pushLog||[]);
S.printQueue=__fsL102036.cleanArr(S.printQueue||[],function(j){
  return j.status!=="queued"});
S.printFaults=__fsL102036.cleanArr(S.printFaults||[]);
S.printRecords=__fsL102036.cleanArr(S.printRecords||[]);
S.callLogs=__fsL102036.cleanArr(S.callLogs||[]);
S.smsQueue=__fsL102036.cleanArr(S.smsQueue||[],function(m){
  return m.status==="待发送"||m.status==="pending"});
S.inviteLogs=__fsL102036.cleanArr(S.inviteLogs||[]);
S.groupBuyLog=__fsL102036.cleanArr(S.groupBuyLog||[]);
S.reclaimLogs=__fsL102036.cleanArr(S.reclaimLogs||[]);
S.cameraAlarms=__fsL102036.cleanArr(S.cameraAlarms||[]);
}
function __fsc102040(__fsL102036){
S.cameraRecords=__fsL102036.cleanArr(S.cameraRecords||[]);
S.cameraSnaps=__fsL102036.cleanArr(S.cameraSnaps||[]);
S.waitCall=__fsL102036.cleanArr(S.waitCall||[],function(q){
  return q.status!=="waiting"&&q.status!=="called"});
S.queue=__fsL102036.cleanArr(S.queue||[],function(q){
  return q.status!=="waiting"&&q.status!=="called"&&q.status!=="排队中"});
S.reservations=__fsL102036.cleanArr(S.reservations||[],function(r){
  return r.status!=="待到店"});
try{__fsL102036._msKeep=(sessionStorage.getItem("dscj_merchant_session"));sessionStorage.clear();if(__fsL102036._msKeep)sessionStorage.setItem("dscj_merchant_session",__fsL102036._msKeep)}catch(e){}
if(typeof calcHist!=="undefined")calcHist=[];
if(typeof shotUrl!=="undefined")shotUrl="";
}
function __fsc102041(__fsL102036){
if(window.caches&&caches.keys)
  caches.keys().then(function(keys){
   keys.forEach(function(k){caches.delete(k)})}).catch(function(){});
__fsL102036.cu.lastRun=localToday()+" "+nowT();
__fsL102036.cu.lastCount=__fsL102036.removed;
log("动态清理","清理过期日志缓存临时数据 "+__fsL102036.removed+" 条，保留 "+__fsL102036.keepDays
  +" 天，账单会员未删");
save();
if(__fsL102036.manual){render();toast("已清理 "+__fsL102036.removed+" 条过期日志缓存临时数据，账单会员没动")}
return {__r:1,v:(__fsL102036.removed)};
}
function runCleanup(manual){var __fsL102036={__this:this,__args:arguments};__fsL102036.manual=manual;var __hs=[__fsc102037,__fsc102038,__fsc102039,__fsc102040,__fsc102041];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102036);if(__o&&__o.__r)return __o.v}}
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
