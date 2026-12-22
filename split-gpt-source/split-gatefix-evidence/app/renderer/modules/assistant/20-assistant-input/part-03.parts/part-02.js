function backupDataNoMembers(src){
 var data=JSON.parse(JSON.stringify(src||S));
 var secrets=[];
 (data.members||[]).forEach(function(m){
  if(m.phone)secrets.push(String(m.phone));
  if(m.cardNo)secrets.push(String(m.cardNo))});
 delete data.members;delete data.memberLedger;delete data.memberLedgerArchive;
 (data.dvrs||[]).forEach(function(d){delete d.pass});
 delete data.custFiles;delete data.custTasks;
 (data.dishes||[]).forEach(function(d){
  if(d.member!=null){d.memberPrice=d.member;delete d.member}});
 function stripMemberFields(o){
  if(!o||typeof o!=="object")return;
  ["memberId","memberName","memberPhone","memberCardNo","cardNo"]
   .forEach(function(k){delete o[k]})}
 (data.bills||[]).forEach(stripMemberFields);
 (data.tables||[]).forEach(function(t){stripMemberFields(t);delete t.member});
 (data.holds||[]).forEach(stripMemberFields);
 (data.reservations||[]).forEach(function(r){stripMemberFields(r);delete r.phone});
 (data.queue||[]).forEach(function(q){stripMemberFields(q);delete q.phone});
 if(data.smsQueue)data.smsQueue=[];
 function scrubText(v){
  if(typeof v!=="string")return v;
  var out=v.replace(/1[3-9]\d{9}/g,"***").replace(/HY\d{6,}/gi,"***")
   .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi,"$1***")
   .replace(/\bsecret[-_\w]*/gi,"***").replace(/\b[0-9a-f]{40,}\b/gi,"***");
  secrets.forEach(function(s){if(s.length>=4)out=out.split(s).join("***")});
  return out}
 function scrubLogs(arr){
  if(!Array.isArray(arr))return;
  arr.forEach(function(x){
   if(!x||typeof x!=="object")return;
   ["act","detail","text","note","desc"].forEach(function(k){
    if(x[k])x[k]=scrubText(x[k])})})}
 scrubLogs(data.logs);scrubLogs(data.accountOps);
 if(data.security)scrubLogs(data.security.events);
 if(data.wechat)scrubLogs(data.wechat.pushLog);
 delete data.couponUseLog;delete data.couponVerifyLog;delete data.groupBuyLog;delete data.comm;
 (function scrubDeep(o){
  if(!o||typeof o!=="object")return;
  if(Array.isArray(o)){o.forEach(scrubDeep);return}
  Object.keys(o).forEach(function(k){
   if(/secret|token|passHash|password|managerCode|apiKey|^pass$|pinHash|unlockCode/i.test(k)){delete o[k];return}
   if(/^(phone|memberPhone|cardNo|memberCardNo|taxNo|invoiceEmail)$/.test(k)){delete o[k];return}
   if(typeof o[k]==="string")o[k]=scrubText(o[k]);else scrubDeep(o[k])})})(data);
 if(data.backupMail)data.backupMail.enabled=false;
 var _srcStore=(src||S).store;
 if(_srcStore&&_srcStore.phone&&data.store)data.store.phone=_srcStore.phone;
 var _srcAccts={};
 ((src||S).storeAccounts||[]).forEach(function(a){if(a.id)_srcAccts[a.id]=a});
 (data.storeAccounts||[]).forEach(function(a){
  delete a.cloudLicense;delete a.cloudLicState;delete a.cloudLicCheckedAt;delete a.license;
  var sa=_srcAccts[a.id];
  if(sa){if(sa.account)a.account=sa.account;
   if(sa.merchantId)a.merchantId=sa.merchantId}});
 return data}
/* JSON 备份含图片: dscj-img:// 外置图读成 dataURL 嵌入 images 表, 换电脑导入回填;
   本机没有的图片记 missingImages, 导出时明确提示, 不假装完整 */
function _collectImgRefs(o,out){
 if(typeof o==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(o);
  if(m)out[m[1]]=1;return out}
 if(Array.isArray(o)){o.forEach(function(x){_collectImgRefs(x,out)});return out}
 if(o&&typeof o==="object")Object.keys(o).forEach(function(k){_collectImgRefs(o[k],out)});
 return out}
function _applyBackupImages(data,images){
 var n=0;if(!data||!images||typeof images!=="object")return 0;
 (function walk(o){
  if(Array.isArray(o)){for(var i=0;i<o.length;i++){
    if(typeof o[i]==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(o[i]);
     if(m&&typeof images[m[1]]==="string"&&/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(images[m[1]])){o[i]=images[m[1]];n++}}
    else walk(o[i])}return}
  if(o&&typeof o==="object")Object.keys(o).forEach(function(k){
   var v=o[k];
   if(typeof v==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(v);
    if(m&&typeof images[m[1]]==="string"&&/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(images[m[1]])){o[k]=images[m[1]];n++}}
   else walk(v)})})(data);
 return n}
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
function applyImportedBackup(parsed){
 window._lastImportError="";
 var _ck=backupChecksumState(parsed);
 if(_ck==="bad"){window._lastImportError="checksum";
  return false} /* T800 校验和对不上: 篡改/损坏, 拒绝导入, 本机数据不动 */
 if(_ck==="missing"&&!parsed._noChecksumConfirmed){
  window._lastImportError="no_checksum";return false} /* 旧备份无校验和须商家确认风险 */
 /* T685 重复导入识别: 同一份备份(checksum/内容指纹)导过再导先明确提示确认,
    不静默覆盖导入后产生的新数据; 指纹存 localStorage+S 双份 */
 var _fp=parsed.checksum?String(parsed.checksum).toLowerCase()
  :pwHex(pwSha256(pwUtf8(JSON.stringify(parsed.data||parsed))));
 var _fps=[];try{_fps=JSON.parse(localStorage.getItem("dscj_imported_fps")||"[]")}catch(e){}
 if(Array.isArray(S._importedBackupFps))_fps=_fps.concat(S._importedBackupFps);
 if(_fps.indexOf(_fp)>=0&&!parsed._dupConfirmed){
  window._lastImportError="duplicate";
  var _go=false;
  try{_go=confirm("这份备份之前已经导入过，再次导入会覆盖导入之后的新数据。仍要再次导入吗？")}catch(e){}
  if(!_go)return false}
 window._pendingImportFp=_fp;
 var data=parsed&&parsed.data&&parsed.backupType?parsed.data:parsed;
 if(!data||!data.store||typeof data.store!=="object"
  ||!Array.isArray(data.tables)||!Array.isArray(data.dishes)
  ||(data.bills&&!Array.isArray(data.bills))
  ||(data.settings&&typeof data.settings!=="object")
  ||(data.theme&&typeof data.theme!=="object")
  ||(data.storeAccounts&&!Array.isArray(data.storeAccounts)))
  return false;
 try{localStorage.setItem("pcpos_preimport_snapshot",
  JSON.stringify({at:Date.now(),data:S}))}catch(e){}
 var keepMembers=S.members||[],keepLedger=S.memberLedger||[],
  keepLedgerArchive=S.memberLedgerArchive||[],
  keepCust=S.custFiles||[];
 var keepSeq=S.seq?JSON.parse(JSON.stringify(S.seq)):null;
 var keepRev=Math.max(_lastRev||0,(S&&S._rev)||0);
 var keepFormal=!!S.formalBiz,keepFormalAt=S.formalBizAt||"",
  keepAudit=Array.isArray(S.dangerAudit)?S.dangerAudit.slice():[],
  keepDangerAuth=S.dangerAuth?JSON.parse(JSON.stringify(S.dangerAuth)):null;
 var keepAuth={sec:S.sec?JSON.parse(JSON.stringify(S.sec)):null,
  staffRoles:S.staffRoles?JSON.parse(JSON.stringify(S.staffRoles)):null,
  bossAI:S.bossAI?JSON.parse(JSON.stringify(S.bossAI)):null,
  reservePay:S.reservePay?JSON.parse(JSON.stringify(S.reservePay)):null,
  expiryCfg:S.expiryCfg?JSON.parse(JSON.stringify(S.expiryCfg)):null,
  storeAccounts:(S.storeAccounts||[]).map(function(a){return{id:a.id,
   merchantId:a.merchantId,account:a.account,expire:a.expire,status:a.status,
   licRequired:a.licRequired,cloudLicRequired:a.cloudLicRequired,
   license:a.license,cloudLicense:a.cloudLicense,
   disabledModules:a.disabledModules}})};
 var keepHashes={};
 (S.storeAccounts||[]).forEach(function(a){
  if(a.passHash)keepHashes[String(a.merchantId)+"|"+a.account]=a.passHash});
 data=backupDataNoMembers(data);
 /* 备份里带的图片回填 dataURL(落库时自动外置); 没带图的旧备份保留 dscj-img 引用,
    本机图片目录里有的照常显示, 导入不清本地图片 */
 var _imgApplied=_applyBackupImages(data,parsed&&parsed.images);
 window._lastImportImages=_imgApplied;
 /* T803 恢复对账说明: 会员按规则不进备份, 明确报本机保留数与图片缺失数 */
 window._lastImportReport={membersKept:keepMembers.length,membersRestored:0,
  ledgerKept:keepLedger.length,imagesApplied:_imgApplied,
  imagesInBackup:parsed&&parsed.images?Object.keys(parsed.images).length:0,
  missingImages:(parsed&&parsed.missingImages)||0,
  dishes:(data.dishes||[]).length,tables:(data.tables||[]).length,
  bills:(data.bills||[]).length,checksum:_ck};
 (data.dishes||[]).forEach(function(d){
  if(d.member==null&&d.memberPrice!=null)d.member=d.memberPrice;
  delete d.memberPrice});
 (function sanitizeImport(o){
   if(!o||typeof o!=="object")return;
   if(Array.isArray(o)){o.forEach(sanitizeImport);return}
   Object.keys(o).forEach(function(k){
    if(k==="__proto__"||k==="constructor"||k==="prototype"){delete o[k];return}
    var v=o[k];
    if(/^(price|member|qty|cost|balance|points|amount|paid|total|deposit|warn|seats|people)$/.test(k)
      &&typeof v==="string")o[k]=parseFloat(v)||0;
    else if(k==="status"&&typeof v==="string"
      &&!/^[A-Za-z0-9_\-\u4e00-\u9fa5]+$/.test(v))o[k]="free";
    else if(k==="shape"&&typeof v==="string")o[k]=v.slice(0,4).replace(/[<>"']/g,"");
    else if(k==="id"&&typeof v==="string")o[k]=v.replace(/[^A-Za-z0-9_\-]/g,"_");
    else if(/color/i.test(k)&&typeof v==="string"&&!/^#[0-9a-fA-F]{3,8}$/.test(v))o[k]="#a97c3f";
    else if(typeof v==="string"&&/^data:image\//i.test(v)&&!/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(v))o[k]=""; /* T682 SVG/非法base64清掉 */
    else if(/(avatar|logo|qr|image|img|photo|pic|bgImage|serviceQr)$/i.test(k)&&typeof v==="string"&&v&&!/^(data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+|dscj-img:\/\/[a-f0-9]{64}\.(png|jpeg|gif|webp))$/i.test(v))o[k]=""; /* T682 外链图不保留 */
    else if(typeof v==="object")sanitizeImport(v)})})(data);
 if(data.backupMail)data.backupMail.enabled=false;
 if(data.payCfg)data.payCfg.enabled=false;
 S=repairState(data);
 S.members=keepMembers;S.memberLedger=keepLedger;
 S.memberLedgerArchive=keepLedgerArchive;S.custFiles=keepCust;
 /* 导入旧备份不能带回恢复按钮、不能去掉正式标记、不能改本机审计和认证锁定 */
 S.afterFullReset=false;
 try{var _allFps=[];try{_allFps=JSON.parse(localStorage.getItem("dscj_imported_fps")||"[]")}catch(e){}
  if(window._pendingImportFp&&_allFps.indexOf(window._pendingImportFp)<0)
   _allFps.push(window._pendingImportFp);
  _allFps=_allFps.slice(-20);
  localStorage.setItem("dscj_imported_fps",JSON.stringify(_allFps));
  S._importedBackupFps=_allFps}catch(e){}
 if(keepFormal){S.formalBiz=true;S.formalBizAt=keepFormalAt}
 S.dangerAudit=keepAudit;
 if(keepAuth.sec)S.sec=keepAuth.sec;
 if(keepAuth.staffRoles)S.staffRoles=keepAuth.staffRoles;
 if(keepAuth.bossAI)S.bossAI=keepAuth.bossAI;
 if(keepAuth.reservePay)S.reservePay=keepAuth.reservePay;
 if(keepAuth.expiryCfg)S.expiryCfg=keepAuth.expiryCfg;
 (S.storeAccounts||[]).forEach(function(a){
  var ka=keepAuth.storeAccounts.filter(function(x){
   return x.id===a.id||String(x.merchantId)===String(a.merchantId)})[0];
  if(ka){a.expire=ka.expire;a.status=ka.status;a.licRequired=ka.licRequired;
   a.cloudLicRequired=ka.cloudLicRequired;a.license=ka.license;
   a.cloudLicense=ka.cloudLicense;a.disabledModules=ka.disabledModules}});
 if(keepDangerAuth)S.dangerAuth=keepDangerAuth;
 (S.storeAccounts||[]).forEach(function(a){
  var kh=keepHashes[String(a.merchantId)+"|"+a.account];
  if(kh&&!a.passHash)a.passHash=kh});
 _raiseSeq(S,keepSeq);_seqHighWaterSave();
 /* rev 只升不降 + force 落库: 导入旧备份重启不回退, 单号不重复 */
 try{_forceSaveOnce=true;_lastRev=Math.max(keepRev,S._rev||0)}catch(e){}
 if(S.settings){S.settings.serviceQr=safeQr(S.settings.serviceQr);
  S.settings.serviceLink=safeLink(S.settings.serviceLink)}
 if(S.theme)S.theme.bgImage=safeQr(S.theme.bgImage);
 return true}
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
