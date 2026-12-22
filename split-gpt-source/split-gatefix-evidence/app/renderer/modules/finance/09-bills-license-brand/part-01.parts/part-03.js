function cloudLicStateText(state){
 return{"cloud-none":"未绑定云授权 · 已锁定",
  "cloud-invalid":"云授权租约无效 · 已锁定",
  "cloud-device-mismatch":"本机与绑定机器不一致 · 已锁定",
  "cloud-expired":"云授权已到期 · 已锁定",
  "cloud-offline":"断网太久，需联网复核云授权 · 已锁定",
  "cloud-not_found":"云端没有本店授权 · 已锁定",
  "cloud-device_limit":"绑定机器已满，换电脑先解绑旧机器 · 已锁定",
  "cloud-fingerprint_mismatch":"检测到系统被拷到另一台机器 · 已锁定",
  "cloud-account_mismatch":"云端账号与本店授权不匹配 · 已锁定",
  "cloud-revoked":"云授权已被服务商停用 · 已锁定",
  "cloud-disabled":"云授权已被服务商停用 · 已锁定",
  "cloud-device_revoked":"本机已被解绑 · 已锁定"}[state]||"云授权异常 · 已锁定"}
var _cloudLicChecking=false;
function cloudLicCheck(x,manual){
 x=x||merchantLoggedStore()||currentStore();
 if(!x||isTestStore(x)||_cloudLicChecking)return Promise.resolve(false);
 if(!manual&&!x.cloudLicRequired&&!x.cloudLicense)return Promise.resolve(false);
 if(!cloudToken()){
  if(manual)toast("先云端登录：系统设置里填云端账号手机号和密码登录，再点云授权绑定");
  return Promise.resolve(false)}
 _cloudLicChecking=true;
 if(manual)toast("正在联网核对云授权…");
 return machineInfo().then(function(m){
  return cloudReq("/api/license/check",{relay:true,method:"POST",body:{
   merchant_id:String(x.merchantId),device_id:cloudDeviceId(),
   fingerprint:m.fingerprint,device_name:m.deviceName||"",
   platform:m.platform||"",app_version:APP_VERSION}})})
 .then(function(d){
  _cloudLicChecking=false;
  if(d&&d.server_time)licClockSyncServer(d.server_time*1000);
  if(d&&d.ok&&d.lease){
   var v=cloudLeaseVerify(d.lease,x.merchantId);
   if(!v.ok){if(manual)toast(v.reason);return false}
   x.cloudLicense=d.lease;x.cloudLicRequired=true;x.licRequired=true;
   x.cloudLicState=null;x.cloudLicCheckedAt=Date.now();
   x.expire=fmtLocalDate(new Date(v.payload.exp*1000));
   x.autoDisabledFor="";x.remindLoggedFor="";
   if(x.status==="disabled"&&!x.disableAt)x.status="active";
   log("云授权绑定",x.storeName+" 商户号 "+x.merchantId+" 机器 "
    +(_machineInfo?_machineInfo.short:"")+" 到期 "+x.expire
    +" 已绑 "+v.payload.devices_used+"/"+v.payload.max_devices+" 台");
   save();render();
   if(manual)toast("云授权已绑定本机 · 到期 "+x.expire
    +" · 断网可用到 "+fmtLocalDate(new Date(v.payload.offline_until*1000)));
   return true}
  var state=(d&&d.state)||"unknown";
  if(x.cloudLicRequired||x.cloudLicense){
   x.cloudLicState={state:state,at:Date.now()};x.cloudLicCheckedAt=Date.now();
   log("云授权复核拒绝",x.storeName+" "+cloudLicStateText("cloud-"+state));
   save();render()}
  if(manual)toast(state==="not_found"
   ?"云端还没有本店授权，请联系服务商按商户号 "+x.merchantId+" 开通"
   :cloudLicStateText("cloud-"+state).replace(" · 已锁定",""));
  return false})
 .catch(function(err){
  _cloudLicChecking=false;
  if(manual)toast(err&&err.message==="unauthorized"
   ?"云端登录已过期，重新云端登录后再绑定"
   :err&&err.message==="license_signing_not_configured"
   ?"云端授权还没配置完成，请联系服务商"
   :"联网失败，云授权没核对上，检查网络后再试");
  return false})}
function cloudLicUnbindSelf(x){
 x=x||merchantLoggedStore()||currentStore();
 if(!x||!cloudToken()){toast("先云端登录再解绑");return}
 if(!confirm("解绑本机后这台电脑将不能再用，名额腾给新电脑。确定解绑？"))return;
 machineInfo().then(function(m){
  return cloudReq("/api/license/unbind-self",{relay:true,method:"POST",body:{
   merchant_id:String(x.merchantId),device_id:cloudDeviceId(),
   fingerprint:m.fingerprint}})})
 .then(function(d){
  if(d&&d.unbound){x.cloudLicense="";x.cloudLicState={state:"device_revoked",at:Date.now()};
   log("云授权解绑本机",x.storeName+" 商户号 "+x.merchantId);save();render();
   toast("本机已解绑，新电脑云端登录后点云授权绑定")}
  else toast("云端没有本机绑定记录")})
 .catch(function(){toast("联网失败，解绑没完成，检查网络后再试")})}
function cloudLicRow(){
 var x=merchantLoggedStore()||currentStore();
 if(!x||isTestStore(x))return"";
 var info=cloudLicInfo(x),pl=info&&info.payload;
 var line=info?(info.state==="active"
   ?"云授权：已绑定本机 · 到期 "+info.exp
    +(pl?" · 已绑 "+pl.devices_used+"/"+pl.max_devices+" 台"
     +" · 断网可用到 "+fmtLocalDate(new Date(pl.offline_until*1000)):"")
   :"云授权："+cloudLicStateText(info.state))
  :"云授权：未开通（开通后绑本机，拷到别台用不了）";
 return '<p class="muted" style="margin-top:10px">'+esc(line)
  +(_machineInfo?' · 本机机器码 '+esc(_machineInfo.short)
    +(_machineInfo.source!=="hardware"?"（弱指纹）":""):"")+'</p>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<button class="btn pri big" data-act="cloud-lic-check">云授权绑定 / 联网复核</button>'
  +(x.cloudLicense?'<button class="btn big" data-act="cloud-lic-unbind">解绑本机（换电脑）</button>':"")
  +'</div>'}
/* 开机/联网/每6小时自动复核：只查已开通云授权的店，不打扰旧店 */
setTimeout(function(){
 machineInfo().then(function(){
  var x=merchantLoggedStore();
  if(x&&(x.cloudLicRequired||x.cloudLicense)){
   render();
   if(cloudToken()&&(!x.cloudLicCheckedAt
     ||Date.now()-x.cloudLicCheckedAt>6*3600000))cloudLicCheck(x,false)}})
},1500);
setInterval(function(){
 var x=merchantLoggedStore();
 if(x&&(x.cloudLicRequired||x.cloudLicense)&&cloudToken()
  &&(!x.cloudLicCheckedAt||Date.now()-x.cloudLicCheckedAt>6*3600000))
  cloudLicCheck(x,false)},3600000);
try{window.addEventListener("online",function(){
 var x=merchantLoggedStore();
 if(x&&(x.cloudLicRequired||x.cloudLicense)&&cloudToken())cloudLicCheck(x,false)})}catch(e){}
/* 防改日期：有效时间只进不退 */
var _licMaxSeen=0,_licBaseEff=0,_licBasePerf=0,_licClockInit=false;
function licClockLoad(){
 if(_licClockInit)return;_licClockInit=true;
 var m=0;
 try{if(S&&S.licClock&&+S.licClock.max>m)m=+S.licClock.max}catch(e){}
 try{var v=+localStorage.getItem("dscj_lic_clock");if(v>m)m=v}catch(e){}
 try{(S.bills||[]).forEach(function(b){
   var d=billBizDate(b);
   if(/^\d{4}-\d{2}-\d{2}$/.test(d)){
    var t=new Date(d+"T12:00:00").getTime();if(t>m)m=t}})}catch(e){}
 _licMaxSeen=m}
function licClockSave(eff){
 _licMaxSeen=eff;
 try{if(S){if(!S.licClock)S.licClock={};S.licClock.max=eff}}catch(e){}
 try{localStorage.setItem("dscj_lic_clock",String(eff))}catch(e){}}
function licNow(){
 licClockLoad();
 var sys=Date.now(),eff=Math.max(sys,_licMaxSeen);
 if(_licBaseEff){
  var mono=_licBaseEff+(performance.now()-_licBasePerf);
  if(mono>eff)eff=mono}
 else{_licBaseEff=eff;_licBasePerf=performance.now()}
 if(eff>_licMaxSeen+60000)licClockSave(eff);
 return eff}
function licToday(){return fmtLocalDate(new Date(licNow()))}
function licClockSyncServer(serverMs){ /* 云端时间可信：校正电脑日期（改表/日期不准都以服务器为准） */
 if(!serverMs||Math.abs(serverMs-Date.now())<60000&&_licMaxSeen<=serverMs+60000){
  if(serverMs>licNow())licClockSave(serverMs);return}
 licClockLoad();_licBaseEff=serverMs;_licBasePerf=performance.now();
 licClockSave(serverMs)}
function licDateTampered(){licClockLoad();
 return _licMaxSeen>Date.now()+2*86400000}
function licAddDays(dateStr,days){
 var d=new Date(dateStr+"T00:00:00");d.setDate(d.getDate()+days);
 return fmtLocalDate(d)}
function licInfo(x){
 if(!x||isTestStore(x))return{state:"test"};
 var _ci=cloudLicInfo(x);if(_ci)return _ci;
 if(x.license){
  var v=licVerify(x.license,x.merchantId);
  if(!v.ok)return{state:"invalid",reason:v.reason,exp:""};
  var stop=licAddDays(v.exp,1+v.grace);
  return{state:licToday()>=stop?"expired":"active",exp:v.exp,
   grace:v.grace,stop:stop,payload:v.payload}}
 if(x.licRequired)return{state:"none",exp:""};
 return{state:"legacy",exp:x.expire||""}}
function licLocked(x){var i=licInfo(x);
 return i.state!=="active"&&i.state!=="legacy"&&i.state!=="test"}
