/* split-deep2: modules/staff/25-supply-security.js 第1309-2106行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function secEnsure(){
 if(!S.sec)S.sec={};
 var s=S.sec;
 if(!s.loginFails)s.loginFails={};
 if(!s.events)s.events=[];
 if(!s.role)s.role="集团总经理";
 if(s.autoLockMin===undefined)s.autoLockMin=0;
 if(s.pinHash===undefined)s.pinHash="";
 if(s.pinFails===undefined)s.pinFails=0;
 if(s.pinLockUntil===undefined)s.pinLockUntil=0;
 if(!s.perms){s.perms={};
  SEC_ROLES.forEach(function(r){s.perms[r]={};
   SEC_MODULES.forEach(function(m){
    s.perms[r][m[0]]=r==="集团总经理"||r==="店长"
     ?!(r==="店长"&&(m[0]==="system"||m[0]==="group"))
     :r==="收银"?["biz","fast","bills","members","chat","reserve"].indexOf(m[0])>=0
     :["biz","chat"].indexOf(m[0])>=0})})}
 return s}
function secEvent(kind,detail){
 var s=secEnsure();
 s.events.unshift({t:localToday()+" "+nowT(),kind:kind,detail:detail||""});
 s.events=s.events.slice(0,200);save()}
function secHash(text){
 if(window.crypto&&crypto.subtle&&crypto.subtle.digest){
  return crypto.subtle.digest("SHA-256",new TextEncoder().encode("pos-sec:"+text))
   .then(function(buf){return "s256:"+Array.prototype.map.call(
    new Uint8Array(buf),function(b){return b.toString(16).padStart(2,"0")}).join("")})}
 return Promise.resolve(pwLegacyHash("pos-group",text))}
function secLoginLocked(phone){
 var s=secEnsure(),f=s.loginFails[phone];
 return f&&f.lockUntil&&Date.now()<f.lockUntil?f:null}
function secLoginFail(phone){
 var s=secEnsure();
 var f=s.loginFails[phone]||{n:0,lockUntil:0};
 f.n++;var msg="密码不对（第 "+f.n+" 次）";
 if(f.n>=5){var mins=Math.min(30,5*Math.pow(2,f.n-5));
  f.lockUntil=Date.now()+mins*60000;
  msg="密码错误次数过多，账号已锁定 "+mins+" 分钟";
  secEvent("登录锁定",phone+" 连续失败 "+f.n+" 次，锁定 "+mins+" 分钟")}
 else secEvent("登录失败",phone+" 密码错误第 "+f.n+" 次");
 s.loginFails[phone]=f;save();toast(msg)}
function secLoginOk(phone){
 var s=secEnsure();delete s.loginFails[phone];save();
 secEvent("登录成功",phone)}
function __fsc107008(__fsL107007){
if((testMode||maintActive())&&!_rolePreview)return {__r:1,v:(true)};
__fsL107007.s=(secEnsure());__fsL107007.role=(currentRoleName());
if(__fsL107007.role==="集团总经理")return {__r:1,v:(true)};
if(_rolePreview&&["group","apply","boss"].indexOf(__fsL107007.viewKey)>=0)return {__r:1,v:(false)};
if((__fsL107007.viewKey==="reports"||__fsL107007.viewKey==="finance")
  &&(__fsL107007.role==="服务员"||__fsL107007.role==="收银"||__fsL107007.role==="收银员"))return {__r:1,v:(false)};
if(__fsL107007.viewKey==="security")return {__r:1,v:(__fsL107007.role==="店长")};
}
function __fsc107009(__fsL107007){
if(__fsL107007.viewKey==="remote")__fsL107007.viewKey="service";
if(__fsL107007.viewKey==="home"||__fsL107007.viewKey==="join")return {__r:1,v:(true)};
if(__fsL107007.viewKey==="apply")return {__r:1,v:(!_rolePreview)};
__fsL107007.p=(__fsL107007.s.perms[__fsL107007.role]||{});
return {__r:1,v:(__fsL107007.p[__fsL107007.viewKey]===true)};
}
function secCan(viewKey){var __fsL107007={__this:this,__args:arguments};__fsL107007.viewKey=viewKey;var __hs=[__fsc107008,__fsc107009];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107007);if(__o&&__o.__r)return __o.v}}
var SEC_SENSITIVE={"approve-yes":1,"approve-no":1,"gs-dissolve":1,"person-del":1,
 "task-del":1,"toggle-admin":1,"bill-pay-save":1,"pu-approve":1,"batch-scrap":1,
 "supplier-qual":1,"order-cancel":1};
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-cact],[data-sact]");if(!el)return;
 var act=el.getAttribute("data-cact")||el.getAttribute("data-sact");
 if(!SEC_SENSITIVE[act])return;
 var s=secEnsure(),now=Date.now();
 if(now<secSensBlockUntil){e.stopPropagation();e.preventDefault();
  toast("操作过于频繁，已临时拦截，请稍后再试");return}
 secSensTimes=secSensTimes.filter(function(t){return now-t<10000});
 secSensTimes.push(now);
 if(secSensTimes.length>6){secSensBlockUntil=now+60000;secSensTimes=[];
  secEvent("异常拦截","10 秒内连续敏感操作，已拦截 60 秒");
  e.stopPropagation();e.preventDefault();
  toast("检测到异常频繁操作，已拦截 60 秒");return}
 if(s.role==="服务员"||s.role==="收银"||s.role==="收银员"){
  secEvent("权限拦截",s.role+" 尝试敏感操作 "+act);
  e.stopPropagation();e.preventDefault();
  toast("当前身份「"+s.role+"」无权做这个操作，请店长或总经理处理");return}
 var hour=new Date().getHours();
 if(hour<5)secEvent("异常提醒","凌晨 "+hour+" 点敏感操作 "+act+"（"+s.role+"）");
},true);
window.addEventListener("error",function(e){
 try{secEvent("异常拦截","页面异常："+String(e.message||"").slice(0,120))}catch(x){}});
window.addEventListener("unhandledrejection",function(e){
 try{secEvent("异常拦截","异步异常："+String(e.reason&&e.reason.message||e.reason||"").slice(0,120))}catch(x){}});
function secLockScreen(){
 secLocked=true;
 try{if(window.dscjSession&&dscjSession.lock)dscjSession.lock()}catch(e){}
 var old=$("#secLock");if(old)old.remove();
 var div=document.createElement("div");div.id="secLock";
 div.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(16,17,21,.96);"
  +"display:flex;align-items:center;justify-content:center;padding:20px";
 div.innerHTML='<div class="cx-panel" style="padding:28px;max-width:380px;width:100%;text-align:center">'
  +'<div style="font-size:22px;font-weight:800;margin-bottom:6px">系统已锁定</div>'
  +'<p class="muted">输入锁屏密码解锁。连续输错 5 次将锁定 5 分钟。</p>'
  +'<input type="password" id="secPinInput" placeholder="锁屏密码" '
  +'style="width:100%;text-align:center;font-size:20px;margin:10px 0">'
  +'<div id="secPinMsg" class="muted" style="min-height:22px"></div>'
  +'<button class="btn pri big" id="secUnlockBtn" style="width:100%">解锁</button></div>';
 document.body.appendChild(div);
 var input=$("#secPinInput");input.focus();
 function tryUnlock(){
  var s=secEnsure();
  if(Date.now()<s.pinLockUntil){
   $("#secPinMsg").textContent="已锁定，请 "
    +Math.ceil((s.pinLockUntil-Date.now())/60000)+" 分钟后再试";return}
  secHash(input.value).then(function(h){
   if(h===s.pinHash){s.pinFails=0;save();secLocked=false;div.remove();
    secEvent("解锁","锁屏解锁成功");toast("已解锁");secArmIdle()}
   else{s.pinFails++;
    if(s.pinFails>=5){s.pinLockUntil=Date.now()+5*60000;s.pinFails=0;
     secEvent("登录锁定","锁屏密码连续输错，锁定 5 分钟");
     $("#secPinMsg").textContent="输错次数过多，已锁定 5 分钟"}
    else{$("#secPinMsg").textContent="密码不对（第 "+s.pinFails+" 次）";
     secEvent("登录失败","锁屏密码错误第 "+s.pinFails+" 次")}
    save();input.value="";input.focus()}})}
 $("#secUnlockBtn").addEventListener("click",tryUnlock);
 input.addEventListener("keydown",function(e){if(e.key==="Enter")tryUnlock()})}
function secArmIdle(){
 var s=secEnsure();
 if(secIdleTimer)clearTimeout(secIdleTimer);
 if(!s.autoLockMin||!s.pinHash)return;
 secIdleTimer=setTimeout(function(){
  if(!secLocked){secEvent("自动锁定","无操作 "+s.autoLockMin+" 分钟自动锁屏");
   secLockScreen()}},s.autoLockMin*60000)}
["click","keydown","touchstart"].forEach(function(ev){
 document.addEventListener(ev,function(){if(!secLocked)secArmIdle()},{passive:true})});
function secScore(){
 var s=secEnsure(),items=[];
 items.push(["设置锁屏密码",!!s.pinHash,"防他人趁离岗操作收银台"]);
 items.push(["开启自动锁定",s.autoLockMin>0,"无操作自动锁屏"]);
 items.push(["集团账号已设密码",(S.groups||[]).some(function(g){return g.pass}),
  "输错5次锁定"]);
 items.push(["权限已分级",true,"总经理/店长/收银/服务员分模块授权"]);
 items.push(["有备份快照",secSnapshots().length>0,"数据损坏可一键恢复"]);
 items.push(["加密备份",!!s.lastEncBackup,"AES 加密"]);
 var score=Math.round(items.filter(function(i){return i[1]}).length/items.length*100);
 return {score:score,items:items}}
function secSnapshots(){
 var k=testMode?"pcpos_test_snapshots":"pcpos_snapshots";
 if(_dbMode){try{var r=window.dscjDb.load(k);if(r&&r.ok&&r.payload)return JSON.parse(r.payload)||[]}catch(e){}}
 try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}}
function secSaveSnapshots(list){
 var k=testMode?"pcpos_test_snapshots":"pcpos_snapshots";
 if(_dbMode){try{var r=window.dscjDb.save(k,JSON.stringify(list),0,_writerId,true);if(r&&r.ok)return true}catch(e){}}
 try{localStorage.setItem(k,JSON.stringify(list));return true}
 catch(e){return false}}
function secTabsHtml(){
 var tabs=[["check","安全体检"],["lock","登录锁定"],["perm","权限校验"],
  ["crypto","数据加密与备份"],["events","异常拦截日志"]];
 return '<div class="cx-tabs">'+tabs.map(function(t){
  return '<button class="'+(secTab===t[0]?"on":"")+'" data-seact="tab" data-v="'+t[0]+'">'
   +t[1]+"</button>"}).join("")+"</div>"}
function __fsc4873(L){
secEnsure();
L.h=(secTabsHtml());
if(secTab==="check")L.h+=secCheckHtml();
 else if(secTab==="lock")L.h+=secLockHtml();
 else if(secTab==="perm")L.h+=secPermHtml();
 else if(secTab==="crypto")L.h+=secCryptoHtml();
 else L.h+=secEventsHtml();
return {__r:1,v:(L.h)}
}
function vSecurity(){var L={__this:this,__args:arguments};var __hs=[__fsc4873];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function secCheckHtml(){
 var r=secScore(),s=secEnsure();
 return '<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">安全评分</div><div class="v">'+r.score+' 分</div><div class="s">'
  +(r.score>=80?"防护到位":r.score>=50?"还差几项，逐个补上":"尽快补齐下面项目")+'</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">当前身份</div><div class="v" style="font-size:21px;padding-top:5px">'
  +esc(s.role)+'</div><div class="s">身份切换只在管理员后台</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">异常事件</div><div class="v">'+s.events.length+'</div><div class="s">登录失败/拦截/异常都留痕</div></div></div>'
  +'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>防护项</th><th>状态</th><th>说明</th></tr>'
  +r.items.map(function(i){
   return "<tr><td><b>"+i[0]+"</b></td><td>"
    +(i[1]?'<span class="cx-st done">已开启</span>':'<span class="cx-st bad">未开启</span>')
    +'</td><td class="muted">'+i[2]+"</td></tr>"}).join("")
  +"</table></div></div>"}
function secLockHtml(){
 var s=secEnsure(),isGM=s.role==="集团总经理";
 var locks=Object.keys(s.loginFails).filter(function(k){
  return s.loginFails[k].lockUntil>Date.now()});
 return '<div class="cx-wrap" style="grid-template-columns:1fr 1fr">'
  +'<div class="cx-panel" style="padding:18px"><h3 style="margin:0 0 10px">锁屏密码</h3>'
  +(isGM?"":'<p class="muted">锁屏设置由集团总经理管理，当前身份不能修改。</p></div>'
    +'<div class="cx-panel" style="padding:18px;display:none">')
  +'<p class="muted">'+(s.pinHash?"已设置总经理/锁屏密码，修改或取消前需先输入当前密码。":"还没设置，设置后可手动/自动锁屏。")
  +'密码只存哈希，不存明文。</p>'
  +'<div class="cx-form">'
  +(s.pinHash?'<label class="f"><span>当前密码（验证后才能修改/取消）</span>'
    +'<input type="password" id="sec-pin-cur" autocomplete="current-password"></label>':"")
  +'<label class="f"><span>新锁屏密码（至少 4 位）</span>'
  +'<input type="password" id="sec-pin-new"></label>'
  +'<label class="f"><span>自动锁定</span><select id="sec-autolock">'
  +[[0,"不自动锁定"],[5,"5 分钟无操作"],[15,"15 分钟无操作"],[30,"30 分钟无操作"]]
   .map(function(o){return '<option value="'+o[0]+'"'
    +(s.autoLockMin===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap">'
  +'<button class="btn pri" data-seact="pin-save">保存锁屏设置</button>'
  +(s.pinHash?'<button class="btn" data-seact="lock-now">立即锁屏</button>'
    +'<button class="btn" data-seact="pin-clear">取消锁屏密码</button>':"")
  +"</div></div>"
  +'<div class="cx-panel" style="padding:18px"><h3 style="margin:0 0 10px">登录锁定</h3>'
  +'<p class="muted" style="line-height:1.8">集团账号登录：密码连续输错 5 次锁定 5 分钟，'
  +'再错锁定时间翻倍（最长 30 分钟）。锁屏密码输错 5 次锁定 5 分钟。'
  +'所有失败和锁定都记入异常日志。</p>'
  +(locks.length?locks.map(function(k){
     return '<div class="row" style="margin-bottom:8px"><span class="grow">'+esc(k)
      +' 已锁定</span><span class="cx-st bad">剩 '
      +Math.ceil((s.loginFails[k].lockUntil-Date.now())/60000)+' 分钟</span>'
      +(isGM?'<button class="btn" data-seact="unlock-acct" data-v="'+esc(k)+'">人工解锁</button>':"")+"</div>"}).join("")
   :'<div class="cx-empty" style="padding:16px">当前没有被锁定的账号</div>')
  +"</div></div>"}
function secPermHtml(){
 var s=secEnsure(),isGM=s.role==="集团总经理";
 return '<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<span><b>当前身份：</b></span>'
  +'<span class="cx-st done" style="font-size:14px;padding:6px 14px">'+esc(s.role)+'</span>'
  +'<span class="muted">没权限的模块进不去，敏感操作（审批/付款/删除/解散群）会被拦截。</span></div>'
  +(isGM?"":'<p class="muted">各身份的权限由集团总经理管理。</p>')
  +(isGM?'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>模块</th>'
  +SEC_ROLES.map(function(r){return "<th>"+r+"</th>"}).join("")+"</tr>"
  +SEC_MODULES.map(function(m){
   return "<tr><td><b>"+m[1]+"</b></td>"
    +SEC_ROLES.map(function(r){
      if(r==="集团总经理")return '<td><span class="cx-st done">全部</span></td>';
      var on=s.perms[r][m[0]];
      if(!isGM)return '<td>'+(on?'<span class="cx-st done">可进</span>'
       :'<span class="cx-st bad">禁止</span>')+"</td>";
      return '<td><button class="btn" data-seact="perm-toggle" data-v="'+r+'" data-m="'+m[0]+'">'
       +(on?'<span class="cx-st done">可进</span>':'<span class="cx-st bad">禁止</span>')
       +"</button></td>"}).join("")+"</tr>"}).join("")
  +"</table></div></div>":"")}
function secCryptoHtml(){
 var snaps=secSnapshots(),s=secEnsure();
 return '<div class="cx-wrap" style="grid-template-columns:1fr 1fr">'
  +'<div class="cx-panel" style="padding:18px"><h3 style="margin:0 0 10px">数据加密备份</h3>'
  +'<p class="muted" style="line-height:1.8">导出备份用 AES-256 加密（密码派生密钥），备份不含会员数据，'
  +'没有密码打不开；导入时自动解密并校验完整性，文件被改过会拦截。'
  +(s.lastEncBackup?"<br>上次加密备份："+esc(s.lastEncBackup):"")+'</p>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<button class="btn pri" data-seact="enc-export">加密导出备份</button>'
  +'<label class="btn">导入加密备份<input type="file" id="secEncFile" accept=".json" style="display:none"></label>'
  +"</div></div>"
  +'<div class="cx-panel" style="padding:18px"><h3 style="margin:0 0 10px">备份快照恢复</h3>'
  +'<p class="muted">在本机保留最近 5 份数据快照，误删误改可一键恢复到快照时点。</p>'
  +'<button class="btn pri" data-seact="snap-create" style="margin-bottom:12px">立即创建快照</button>'
  +(snaps.length?snaps.map(function(sn,i){
     return '<div class="row" style="margin-bottom:9px;flex-wrap:wrap"><span class="grow"><b>'
      +esc(sn.t)+'</b> <span class="muted">'+Math.round(sn.data.length/1024)+' KB</span></span>'
      +'<button class="btn" data-seact="snap-restore" data-v="'+i+'">恢复</button>'
      +'<button class="btn" data-seact="snap-del" data-v="'+i+'">删除</button></div>'}).join("")
   :'<div class="cx-empty" style="padding:14px">暂无快照</div>')
  +"</div></div>"}
function secEventsHtml(){
 var s=secEnsure();
 return '<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn" data-seact="events-clear">清空日志</button>'
  +'<span class="muted">登录失败、锁定、权限拦截、异常操作、页面异常都在这里留痕。</span></div>'
  +'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>时间</th><th>类型</th><th>详情</th></tr>'
  +(s.events.length?s.events.map(function(e){
    var cls=e.kind.indexOf("锁定")>=0||e.kind.indexOf("拦截")>=0?"bad"
     :e.kind.indexOf("成功")>=0||e.kind==="解锁"?"done":"wait";
    return "<tr><td>"+esc(e.t)+'</td><td><span class="cx-st '+cls+'">'+esc(e.kind)
     +'</span></td><td class="muted">'+esc(e.detail)+"</td></tr>"}).join("")
   :'<tr><td colspan="3" class="cx-empty">暂无异常事件</td></tr>')
  +"</table></div></div>"}
/* ---------- 总经理密码校验：改/取消锁屏密码前验证 ---------- */
function secPinCheck(pass,ok){
 var s=secEnsure();
 if(Date.now()<s.pinLockUntil){
  toast("密码已锁定，请 "+Math.ceil((s.pinLockUntil-Date.now())/60000)+" 分钟后再试");return}
 secHash(pass||"").then(function(h){
  if(h===s.pinHash){s.pinFails=0;save();ok()}
  else{s.pinFails++;
   if(s.pinFails>=5){s.pinLockUntil=Date.now()+5*60000;s.pinFails=0;
    secEvent("登录锁定","总经理密码连续输错，锁定 5 分钟");
    toast("输错次数过多，已锁定 5 分钟")}
   else{secEvent("登录失败","总经理密码错误第 "+s.pinFails+" 次");
    toast("总经理密码不对（第 "+s.pinFails+" 次）")}
   save()}})}
/* ---------- AES 加密备份 ---------- */
function secKeyFromPass(pass,salt){
 return crypto.subtle.importKey("raw",new TextEncoder().encode(pass),
  "PBKDF2",false,["deriveKey"]).then(function(base){
  return crypto.subtle.deriveKey(
   {name:"PBKDF2",salt:salt,iterations:120000,hash:"SHA-256"},
   base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])})}
function secB64(buf){var bytes=new Uint8Array(buf),bin="";
 bytes.forEach(function(b){bin+=String.fromCharCode(b)});return btoa(bin)}
function secUnb64(str){var bin=atob(str),bytes=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return bytes}
function secEncExport(pass){
 if(!window.crypto||!crypto.subtle){toast("当前浏览器不支持加密，请用普通导出备份");return}
 var salt=crypto.getRandomValues(new Uint8Array(16));
 var iv=crypto.getRandomValues(new Uint8Array(12));
 var plain=JSON.stringify(backupPayload("encrypted"));
 secHash(plain).then(function(checksum){
  return secKeyFromPass(pass,salt).then(function(key){
   return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,
    new TextEncoder().encode(plain))}).then(function(cipher){
   var out={enc:1,app:"点石成金",t:localToday()+" "+nowT(),checksum:checksum,
    salt:secB64(salt),iv:secB64(iv),data:secB64(cipher)};
   download(S.store.name+"-加密备份-不含会员.json",JSON.stringify(out,null,2),
    "application/json");
   var s=secEnsure();s.lastEncBackup=out.t;save();
   secEvent("加密备份","已导出 AES 加密备份");
   closeModal();render();toast("加密备份已导出（不含会员数据），记住密码")})})
 .catch(function(){toast("加密失败，请重试")})}
function secEncImport(file,pass){
 var r=new FileReader();
 r.onload=function(){
  var obj;try{obj=JSON.parse(r.result)}catch(e){toast("备份文件格式不对");return}
  if(!obj.enc){toast("这不是加密备份文件");return}
  secKeyFromPass(pass,secUnb64(obj.salt)).then(function(key){
   return crypto.subtle.decrypt({name:"AES-GCM",iv:secUnb64(obj.iv)},key,
    secUnb64(obj.data))}).then(function(buf){
   var plain=new TextDecoder().decode(buf);
   return secHash(plain).then(function(checksum){
    if(obj.checksum&&checksum!==obj.checksum){
     secEvent("异常拦截","加密备份完整性校验失败，疑似被篡改，已拦截恢复");
     toast("备份文件完整性校验失败，已拦截恢复");return}
    var _ep=JSON.parse(plain);_ep._noChecksumConfirmed=true; /* AES-GCM+外层校验已验完整性 */
    if(!confirm("恢复加密备份？当前数据会被覆盖。\n注意：备份不含会员，会员恢复0人，本机会员原样保留；新电脑会员为空需另行导入。")){
     toast("已取消恢复，本机数据没动");return}
    if(!applyImportedBackup(_ep)){
     toast("备份文件不对，导入失败");return}
    flushSaveDone().then(function(_ok){closeModal();render();
     if(_ok){secEvent("备份恢复","加密备份恢复成功（不含会员，本机会员保留）");
      toast("加密备份恢复成功，会员数据保留本机")}
     else toast("加密备份已解密但未保存成功，按顶部横幅处理后再营业")})})})
  .catch(function(){
   secEvent("异常拦截","加密备份解密失败（密码错误或文件损坏）");
   toast("解密失败：密码不对或文件损坏")})};
 r.readAsText(file)}
function __fsc107038(__fsL107010){
secTab=__fsL107010.v;
render();
return {__b:1};
}
function __fsf107025(__fsL107010){var __fso107039=__fsc107038(__fsL107010);if(__fso107039){if(__fso107039.__r||__fso107039.__c)return __fso107039;if(__fso107039.__b)return {__m:1}}return __fsf107026(__fsL107010);}
function __fsc107040(__fsL107010){
{
  if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能设置锁屏密码");return {__b:1};}
  __fsL107010.pin=(($("#sec-pin-new").value||"").trim());
  __fsL107010.autoMin=(parseInt($("#sec-autolock").value,10)||0);
  if(__fsL107010.pin&&__fsL107010.pin.length<4){toast("锁屏密码至少 4 位");return {__b:1};}
  __fsL107010.applyPin=(function(){
   __fsL107010.s.autoLockMin=__fsL107010.autoMin;
   if(__fsL107010.pin){secHash(__fsL107010.pin).then(function(h){__fsL107010.s.pinHash=h;save();secArmIdle();render();
     secEvent("安全设置","总经理/锁屏密码已设置");toast("锁屏设置已保存")})}
   else{save();secArmIdle();render();toast("自动锁定设置已保存")}});
  if(__fsL107010.s.pinHash)secPinCheck(($("#sec-pin-cur")||{}).value||"",__fsL107010.applyPin);
  else __fsL107010.applyPin();
  return {__b:1};}
}
function __fsf107026(__fsL107010){var __fso107041=__fsc107040(__fsL107010);if(__fso107041){if(__fso107041.__r||__fso107041.__c)return __fso107041;if(__fso107041.__b)return {__m:1}}return __fsf107027(__fsL107010);}
function __fsc107042(__fsL107010){
if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能取消锁屏密码");return {__b:1};}
if(!__fsL107010.s.pinHash)return {__b:1};
secPinCheck(($("#sec-pin-cur")||{}).value||"",function(){
   __fsL107010.s.pinHash="";__fsL107010.s.autoLockMin=0;save();render();
   secEvent("安全设置","总经理/锁屏密码已取消");
   toast("已取消锁屏密码")});
return {__b:1};
}
function __fsf107027(__fsL107010){var __fso107043=__fsc107042(__fsL107010);if(__fso107043){if(__fso107043.__r||__fso107043.__c)return __fso107043;if(__fso107043.__b)return {__m:1}}return __fsf107028(__fsL107010);}
function __fsc107044(__fsL107010){
secLockScreen();
return {__b:1};
}
function __fsf107028(__fsL107010){var __fso107045=__fsc107044(__fsL107010);if(__fso107045){if(__fso107045.__r||__fso107045.__c)return __fso107045;if(__fso107045.__b)return {__m:1}}return __fsf107029(__fsL107010);}
function __fsc107046(__fsL107010){
if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能人工解锁");return {__b:1};}
delete __fsL107010.s.loginFails[__fsL107010.v];
save();
render();
secEvent("人工解锁",__fsL107010.v);
toast("账号已解锁");
return {__b:1};
}
function __fsf107029(__fsL107010){var __fso107047=__fsc107046(__fsL107010);if(__fso107047){if(__fso107047.__r||__fso107047.__c)return __fso107047;if(__fso107047.__b)return {__m:1}}return __fsf107030(__fsL107010);}
function __fsc107048(__fsL107010){
{
  if(__fsL107010.s.role!=="集团总经理"){
   secEvent("权限拦截",__fsL107010.s.role+" 尝试调整权限表");
   toast("只有集团总经理能调整权限");return {__b:1};}
  __fsL107010.m=(__fsL107010.el.getAttribute("data-m"));
  __fsL107010.s.perms[__fsL107010.v][__fsL107010.m]=!__fsL107010.s.perms[__fsL107010.v][__fsL107010.m];save();render();
  toast(__fsL107010.v+" · "+__fsL107010.m+" 已"+(__fsL107010.s.perms[__fsL107010.v][__fsL107010.m]?"允许":"禁止"));return {__b:1};}
}
function __fsf107030(__fsL107010){var __fso107049=__fsc107048(__fsL107010);if(__fso107049){if(__fso107049.__r||__fso107049.__c)return __fso107049;if(__fso107049.__b)return {__m:1}}return __fsf107031(__fsL107010);}
function __fsc107050(__fsL107010){
showModal("<h2>加密导出备份</h2>"
   +'<p class="muted">设置备份密码，恢复时需要输入。密码忘了备份就打不开，请记牢。</p>'
   +'<div class="cx-form"><label class="f"><span>备份密码（至少 6 位）</span>'
   +'<input type="password" id="enc-pass"></label>'
   +'<label class="f"><span>再输一次</span><input type="password" id="enc-pass2"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="enc-export-go">加密导出</button></div>',true);
return {__b:1};
}
function __fsf107031(__fsL107010){var __fso107051=__fsc107050(__fsL107010);if(__fso107051){if(__fso107051.__r||__fso107051.__c)return __fso107051;if(__fso107051.__b)return {__m:1}}return __fsf107032(__fsL107010);}
function __fsc107052(__fsL107010){
{
  __fsL107010.p1=($("#enc-pass").value);__fsL107010.p2=($("#enc-pass2").value);
  if(__fsL107010.p1.length<6){toast("备份密码至少 6 位");return {__b:1};}
  if(__fsL107010.p1!==__fsL107010.p2){toast("两次密码不一致");return {__b:1};}
  secEncExport(__fsL107010.p1);return {__b:1};}
}
function __fsf107032(__fsL107010){var __fso107053=__fsc107052(__fsL107010);if(__fso107053){if(__fso107053.__r||__fso107053.__c)return __fso107053;if(__fso107053.__b)return {__m:1}}return __fsf107033(__fsL107010);}
function __fsc107054(__fsL107010){
{
  __fsL107010.snaps=(secSnapshots());
  __fsL107010.snaps.unshift({t:localToday()+" "+nowT(),data:JSON.stringify(S)});
  __fsL107010.snaps=__fsL107010.snaps.slice(0,5);
  if(secSaveSnapshots(__fsL107010.snaps)){secEvent("备份快照","已创建数据快照");
   render();toast("快照已创建")}
  else toast("本机空间不足，快照创建失败");
  return {__b:1};}
}
function __fsf107033(__fsL107010){var __fso107055=__fsc107054(__fsL107010);if(__fso107055){if(__fso107055.__r||__fso107055.__c)return __fso107055;if(__fso107055.__b)return {__m:1}}return __fsf107034(__fsL107010);}
function __fsc107056(__fsL107010){
{
  __fsL107010.sn=(secSnapshots()[parseInt(__fsL107010.v,10)]);if(!__fsL107010.sn)return {__b:1};
  showModal("<h2>恢复快照</h2><p class=\"muted\">恢复到 "+esc(__fsL107010.sn.t)
   +" 的数据，当前数据会被覆盖。建议先创建一份当前快照。</p>"
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="snap-restore-go" data-v="'+__fsL107010.v+'">确认恢复</button></div>',true);
  return {__b:1};}
}
function __fsf107034(__fsL107010){var __fso107057=__fsc107056(__fsL107010);if(__fso107057){if(__fso107057.__r||__fso107057.__c)return __fso107057;if(__fso107057.__b)return {__m:1}}return __fsf107035(__fsL107010);}
function __fsc107058(__fsL107010){
{
  __fsL107010.sn2=(secSnapshots()[parseInt(__fsL107010.v,10)]);if(!__fsL107010.sn2)return {__b:1};
  try{S=JSON.parse(__fsL107010.sn2.data)}catch(e2){toast("快照损坏，恢复失败");return {__b:1};}
  _forceSaveOnce=true;
  flushSaveDone().then(function(_ok){closeModal();render();
   if(_ok){secEvent("备份恢复","已恢复快照 "+__fsL107010.sn2.t);toast("已恢复到 "+__fsL107010.sn2.t)}
   else toast("快照已载入但未保存成功，按顶部横幅处理后再营业")});
  return {__b:1};}
}
function __fsf107035(__fsL107010){var __fso107059=__fsc107058(__fsL107010);if(__fso107059){if(__fso107059.__r||__fso107059.__c)return __fso107059;if(__fso107059.__b)return {__m:1}}return __fsf107036(__fsL107010);}
function __fsc107060(__fsL107010){
{
  __fsL107010.snaps2=(secSnapshots());__fsL107010.snaps2.splice(parseInt(__fsL107010.v,10),1);
  secSaveSnapshots(__fsL107010.snaps2);render();toast("快照已删除");return {__b:1};}
}
function __fsf107036(__fsL107010){var __fso107061=__fsc107060(__fsL107010);if(__fso107061){if(__fso107061.__r||__fso107061.__c)return __fso107061;if(__fso107061.__b)return {__m:1}}return __fsf107037(__fsL107010);}
function __fsc107062(__fsL107010){
__fsL107010.s.events=[];
save();
render();
toast("日志已清空");
return {__b:1};
}
function __fsf107037(__fsL107010){var __fso107063=__fsc107062(__fsL107010);if(__fso107063){if(__fso107063.__r||__fso107063.__c)return __fso107063;if(__fso107063.__b)return {__m:1}}return {__m:1};}
function __fsc107064(__fsL107010){
secTab=__fsL107010.v;
render();
return {__b:1};
}
function __fsg107012(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "tab":{__m=1;var __fso107065=__fsc107064(__fsL107010);if(__fso107065){if(__fso107065.__r||__fso107065.__c)return __fso107065;if(__fso107065.__b)return {__m:1}}return __fsf107026(__fsL107010)}}if(__m===2)return __fsf107026(__fsL107010);if(__m)return {__m:1};return __fsg107013(__fsL107010);}
function __fsc107066(__fsL107010){
{
  if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能设置锁屏密码");return {__b:1};}
  __fsL107010.pin=(($("#sec-pin-new").value||"").trim());
  __fsL107010.autoMin=(parseInt($("#sec-autolock").value,10)||0);
  if(__fsL107010.pin&&__fsL107010.pin.length<4){toast("锁屏密码至少 4 位");return {__b:1};}
  __fsL107010.applyPin=(function(){
   __fsL107010.s.autoLockMin=__fsL107010.autoMin;
   if(__fsL107010.pin){secHash(__fsL107010.pin).then(function(h){__fsL107010.s.pinHash=h;save();secArmIdle();render();
     secEvent("安全设置","总经理/锁屏密码已设置");toast("锁屏设置已保存")})}
   else{save();secArmIdle();render();toast("自动锁定设置已保存")}});
  if(__fsL107010.s.pinHash)secPinCheck(($("#sec-pin-cur")||{}).value||"",__fsL107010.applyPin);
  else __fsL107010.applyPin();
  return {__b:1};}
}
function __fsg107013(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "pin-save":{__m=1;var __fso107067=__fsc107066(__fsL107010);if(__fso107067){if(__fso107067.__r||__fso107067.__c)return __fso107067;if(__fso107067.__b)return {__m:1}}return __fsf107027(__fsL107010)}}if(__m===2)return __fsf107027(__fsL107010);if(__m)return {__m:1};return __fsg107014(__fsL107010);}
function __fsc107068(__fsL107010){
if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能取消锁屏密码");return {__b:1};}
if(!__fsL107010.s.pinHash)return {__b:1};
secPinCheck(($("#sec-pin-cur")||{}).value||"",function(){
   __fsL107010.s.pinHash="";__fsL107010.s.autoLockMin=0;save();render();
   secEvent("安全设置","总经理/锁屏密码已取消");
   toast("已取消锁屏密码")});
return {__b:1};
}
function __fsg107014(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "pin-clear":{__m=1;var __fso107069=__fsc107068(__fsL107010);if(__fso107069){if(__fso107069.__r||__fso107069.__c)return __fso107069;if(__fso107069.__b)return {__m:1}}return __fsf107028(__fsL107010)}}if(__m===2)return __fsf107028(__fsL107010);if(__m)return {__m:1};return __fsg107015(__fsL107010);}
function __fsc107070(__fsL107010){
secLockScreen();
return {__b:1};
}
function __fsg107015(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "lock-now":{__m=1;var __fso107071=__fsc107070(__fsL107010);if(__fso107071){if(__fso107071.__r||__fso107071.__c)return __fso107071;if(__fso107071.__b)return {__m:1}}return __fsf107029(__fsL107010)}}if(__m===2)return __fsf107029(__fsL107010);if(__m)return {__m:1};return __fsg107016(__fsL107010);}
function __fsc107072(__fsL107010){
if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能人工解锁");return {__b:1};}
delete __fsL107010.s.loginFails[__fsL107010.v];
save();
render();
secEvent("人工解锁",__fsL107010.v);
toast("账号已解锁");
return {__b:1};
}
function __fsg107016(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "unlock-acct":{__m=1;var __fso107073=__fsc107072(__fsL107010);if(__fso107073){if(__fso107073.__r||__fso107073.__c)return __fso107073;if(__fso107073.__b)return {__m:1}}return __fsf107030(__fsL107010)}}if(__m===2)return __fsf107030(__fsL107010);if(__m)return {__m:1};return __fsg107017(__fsL107010);}
function __fsc107074(__fsL107010){
{
  if(__fsL107010.s.role!=="集团总经理"){
   secEvent("权限拦截",__fsL107010.s.role+" 尝试调整权限表");
   toast("只有集团总经理能调整权限");return {__b:1};}
  __fsL107010.m=(__fsL107010.el.getAttribute("data-m"));
  __fsL107010.s.perms[__fsL107010.v][__fsL107010.m]=!__fsL107010.s.perms[__fsL107010.v][__fsL107010.m];save();render();
  toast(__fsL107010.v+" · "+__fsL107010.m+" 已"+(__fsL107010.s.perms[__fsL107010.v][__fsL107010.m]?"允许":"禁止"));return {__b:1};}
}
function __fsg107017(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "perm-toggle":{__m=1;var __fso107075=__fsc107074(__fsL107010);if(__fso107075){if(__fso107075.__r||__fso107075.__c)return __fso107075;if(__fso107075.__b)return {__m:1}}return __fsf107031(__fsL107010)}}if(__m===2)return __fsf107031(__fsL107010);if(__m)return {__m:1};return __fsg107018(__fsL107010);}
function __fsc107076(__fsL107010){
showModal("<h2>加密导出备份</h2>"
   +'<p class="muted">设置备份密码，恢复时需要输入。密码忘了备份就打不开，请记牢。</p>'
   +'<div class="cx-form"><label class="f"><span>备份密码（至少 6 位）</span>'
   +'<input type="password" id="enc-pass"></label>'
   +'<label class="f"><span>再输一次</span><input type="password" id="enc-pass2"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="enc-export-go">加密导出</button></div>',true);
return {__b:1};
}
function __fsg107018(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "enc-export":{__m=1;var __fso107077=__fsc107076(__fsL107010);if(__fso107077){if(__fso107077.__r||__fso107077.__c)return __fso107077;if(__fso107077.__b)return {__m:1}}return __fsf107032(__fsL107010)}}if(__m===2)return __fsf107032(__fsL107010);if(__m)return {__m:1};return __fsg107019(__fsL107010);}
function __fsc107078(__fsL107010){
{
  __fsL107010.p1=($("#enc-pass").value);__fsL107010.p2=($("#enc-pass2").value);
  if(__fsL107010.p1.length<6){toast("备份密码至少 6 位");return {__b:1};}
  if(__fsL107010.p1!==__fsL107010.p2){toast("两次密码不一致");return {__b:1};}
  secEncExport(__fsL107010.p1);return {__b:1};}
}
function __fsg107019(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "enc-export-go":{__m=1;var __fso107079=__fsc107078(__fsL107010);if(__fso107079){if(__fso107079.__r||__fso107079.__c)return __fso107079;if(__fso107079.__b)return {__m:1}}return __fsf107033(__fsL107010)}}if(__m===2)return __fsf107033(__fsL107010);if(__m)return {__m:1};return __fsg107020(__fsL107010);}
function __fsc107080(__fsL107010){
{
  __fsL107010.snaps=(secSnapshots());
  __fsL107010.snaps.unshift({t:localToday()+" "+nowT(),data:JSON.stringify(S)});
  __fsL107010.snaps=__fsL107010.snaps.slice(0,5);
  if(secSaveSnapshots(__fsL107010.snaps)){secEvent("备份快照","已创建数据快照");
   render();toast("快照已创建")}
  else toast("本机空间不足，快照创建失败");
  return {__b:1};}
}
function __fsg107020(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "snap-create":{__m=1;var __fso107081=__fsc107080(__fsL107010);if(__fso107081){if(__fso107081.__r||__fso107081.__c)return __fso107081;if(__fso107081.__b)return {__m:1}}return __fsf107034(__fsL107010)}}if(__m===2)return __fsf107034(__fsL107010);if(__m)return {__m:1};return __fsg107021(__fsL107010);}
function __fsc107082(__fsL107010){
{
  __fsL107010.sn=(secSnapshots()[parseInt(__fsL107010.v,10)]);if(!__fsL107010.sn)return {__b:1};
  showModal("<h2>恢复快照</h2><p class=\"muted\">恢复到 "+esc(__fsL107010.sn.t)
   +" 的数据，当前数据会被覆盖。建议先创建一份当前快照。</p>"
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="snap-restore-go" data-v="'+__fsL107010.v+'">确认恢复</button></div>',true);
  return {__b:1};}
}
function __fsg107021(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "snap-restore":{__m=1;var __fso107083=__fsc107082(__fsL107010);if(__fso107083){if(__fso107083.__r||__fso107083.__c)return __fso107083;if(__fso107083.__b)return {__m:1}}return __fsf107035(__fsL107010)}}if(__m===2)return __fsf107035(__fsL107010);if(__m)return {__m:1};return __fsg107022(__fsL107010);}
function __fsc107084(__fsL107010){
{
  __fsL107010.sn2=(secSnapshots()[parseInt(__fsL107010.v,10)]);if(!__fsL107010.sn2)return {__b:1};
  try{S=JSON.parse(__fsL107010.sn2.data)}catch(e2){toast("快照损坏，恢复失败");return {__b:1};}
  _forceSaveOnce=true;
  flushSaveDone().then(function(_ok){closeModal();render();
   if(_ok){secEvent("备份恢复","已恢复快照 "+__fsL107010.sn2.t);toast("已恢复到 "+__fsL107010.sn2.t)}
   else toast("快照已载入但未保存成功，按顶部横幅处理后再营业")});
  return {__b:1};}
}
function __fsg107022(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "snap-restore-go":{__m=1;var __fso107085=__fsc107084(__fsL107010);if(__fso107085){if(__fso107085.__r||__fso107085.__c)return __fso107085;if(__fso107085.__b)return {__m:1}}return __fsf107036(__fsL107010)}}if(__m===2)return __fsf107036(__fsL107010);if(__m)return {__m:1};return __fsg107023(__fsL107010);}
function __fsc107086(__fsL107010){
{
  __fsL107010.snaps2=(secSnapshots());__fsL107010.snaps2.splice(parseInt(__fsL107010.v,10),1);
  secSaveSnapshots(__fsL107010.snaps2);render();toast("快照已删除");return {__b:1};}
}
function __fsg107023(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "snap-del":{__m=1;var __fso107087=__fsc107086(__fsL107010);if(__fso107087){if(__fso107087.__r||__fso107087.__c)return __fso107087;if(__fso107087.__b)return {__m:1}}return __fsf107037(__fsL107010)}}if(__m===2)return __fsf107037(__fsL107010);if(__m)return {__m:1};return __fsg107024(__fsL107010);}
function __fsc107088(__fsL107010){
__fsL107010.s.events=[];
save();
render();
toast("日志已清空");
return {__b:1};
}
function __fsg107024(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "events-clear":{__m=1;var __fso107089=__fsc107088(__fsL107010);if(__fso107089){if(__fso107089.__b)break;if(__fso107089.__r||__fso107089.__c)return __fso107089}}}if(__m===2)return null;if(__m)return {__m:1};return null;}
function __fsc107091(__fsL107010){
__fsL107010.el=(__fsL107010.e.target.closest("[data-seact]"));
if(!__fsL107010.el)return {__r:1,v:undefined};
__fsL107010.act=(__fsL107010.el.getAttribute("data-seact"));__fsL107010.v=(__fsL107010.el.getAttribute("data-v"));__fsL107010.s=(secEnsure());
if(__fsL107010.act!=="tab"&&__fsL107010.act!=="lock-now"&&__fsL107010.s.role!=="集团总经理"&&__fsL107010.s.role!=="店长"){
  toast("当前职务没有安全防护权限");return {__r:1,v:undefined};}
__fsL107010.__fsdisc107011=(__fsL107010.act);var __fso107090=__fsg107012(__fsL107010);if(__fso107090&&(__fso107090.__r||__fso107090.__c))return __fso107090;
}
document.addEventListener("click",function (e){var __fsL107010={__this:this,__args:arguments};__fsL107010.e=e;var __hs=[__fsc107091];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107010);if(__o&&__o.__r)return __o.v}});
document.addEventListener("change",function(e){
 if(e.target.id==="secEncFile"&&e.target.files[0]){
  var file=e.target.files[0];
  showModal("<h2>导入加密备份</h2>"
   +'<p class="muted">输入导出时设置的备份密码，解密并校验完整性后恢复。</p>'
   +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>备份密码</span>'
   +'<input type="password" id="enc-imp-pass"></label>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" id="encImpGo">解密恢复</button></div>',true);
  $("#encImpGo").addEventListener("click",function(){
   secEncImport(file,$("#enc-imp-pass").value)})}});

try{secEnsure();secArmIdle()}catch(e){}
/* 长页面一键到顶/到底 */
(function(){
 var nav=document.getElementById("scrollNav");if(!nav)return;
 var topBtn=document.getElementById("scrollTopBtn"),
     botBtn=document.getElementById("scrollBottomBtn");
 function maxY(){return Math.max(0,
  document.documentElement.scrollHeight-window.innerHeight)}
 function syncScrollNav(){
  var mask=document.getElementById("mask");
  var modalOpen=!!(mask&&mask.classList.contains("show"));
  nav.classList.toggle("show",maxY()>420&&!modalOpen);
  topBtn.classList.toggle("dim",window.scrollY<=4);
  botBtn.classList.toggle("dim",window.scrollY>=maxY()-4)}
 topBtn.addEventListener("click",function(){
  viewTop();syncScrollNav()});
 botBtn.addEventListener("click",function(){
  window.scrollTo(0,document.documentElement.scrollHeight);syncScrollNav()});
 window.addEventListener("scroll",syncScrollNav,{passive:true});
 window.addEventListener("resize",syncScrollNav);
 setInterval(syncScrollNav,700);syncScrollNav()})();
/* 四家对比补全：茶位/时价/拼桌/订金/巡店/缴款/证件到期/质检/食品安全/供应商评价/换货/计件薪酬/账龄/负债/ABC菜单工程/智能订货/等位预估超时送券/超时提醒/权限额度/区域可售/做法加料沽清/自助餐计时 */
function __fsc107094(__fsL107092){
__fsL107092.h+='<div class="row" style="flex-wrap:wrap;gap:10px;align-items:end">'
   +'<label>茶位费/人<input id="gap-tea" type="number" value="'+__fsL107092.c.teaPrice+'"></label>'
   +'<label><input id="gap-teaon" type="checkbox" '+(__fsL107092.c.teaOn?"checked":"")+'> 开台按人数收茶位费</label>'
   +'<label>调料费/人<input id="gap-seasoning" type="number" value="'+(__fsL107092.c.seasoningPrice==null?10:__fsL107092.c.seasoningPrice)+'"></label>'
   +'<label><input id="gap-seasoningon" type="checkbox" '+(__fsL107092.c.seasoningOn?"checked":"")+'> 开台按人数收调料费（改人数自动同步）</label>'
   +'<label>自助餐价/人<input id="gap-buf" type="number" value="'+__fsL107092.c.buffetPrice+'"></label>'
   +'<label>自助餐限时(分钟)<input id="gap-bufmin" type="number" value="'+__fsL107092.c.buffetMinutes+'"></label>'
   +'<label>超时每30分钟加收<input id="gap-bufover" type="number" value="'+__fsL107092.c.buffetOverPer30+'"></label>'
   +'<button class="btn pri big" data-gapact="cfg-save">保存</button></div>'
   +'<p class="muted">时价菜：在菜品设置把菜名标注「时价」，点菜时按当日价改价；下方登记当日时价。</p>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-mp-name","时价菜名")+__fsL107092.__up.inp("gap-mp-price","今日价","number")+'<button class="btn pri" data-gapact="mp-add">登记时价</button></div>'
   +__fsL107092.__up.tbl(["菜名","今日价","日期",""],(__fsL107092.g.marketPrices||[]).map(function(x,i){return __fsL107092.__up.row([esc(x.name),""+x.price,esc(x.date),__fsL107092.__up.delBtn("marketPrices",i)])}).join(""));
}
function __fsc107096(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-d-name","预订人")+__fsL107092.__up.inp("gap-d-phone","手机号")+__fsL107092.__up.inp("gap-d-amt","订金","number")+__fsL107092.__up.inp("gap-d-date","日期","date")
   +'<select id="gap-d-st"><option>已收</option><option>已抵扣</option><option>已退</option><option>没收</option></select><button class="btn pri" data-gapact="add" data-k="deposits">登记订金</button></div>'
   +__fsL107092.__up.tbl(["预订人","手机号","订金","日期","状态",""],__fsL107092.g.deposits.map(function(x,i){return __fsL107092.__up.row([esc(x.name),esc(maskPhone(x.phone)),""+x.amt,esc(x.date),esc(x.st),__fsL107092.__up.delBtn("deposits",i)])}).join(""))
   +'<p>未抵扣订金合计 '+__fsL107092.g.deposits.filter(function(x){return x.st==="已收"}).reduce(function(a,x){return a+(+x.amt||0)},0).toFixed(2)+'</p>';
}
function __fsc107098(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-p-store","门店")+__fsL107092.__up.inp("gap-p-by","巡店人")+__fsL107092.__up.inp("gap-p-score","评分0-100","number")+__fsL107092.__up.inp("gap-p-note","问题/整改")
   +'<button class="btn pri" data-gapact="add" data-k="patrols">登记巡店</button></div>'
   +__fsL107092.__up.tbl(["日期","门店","巡店人","评分","问题/整改",""],__fsL107092.g.patrols.map(function(x,i){return __fsL107092.__up.row([esc(x.date),esc(x.store),esc(x.by),x.score,esc(x.note),__fsL107092.__up.delBtn("patrols",i)])}).join(""));
}
function __fsc107100(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-ci-by","缴款人")+__fsL107092.__up.inp("gap-ci-amt","缴款金额","number")+__fsL107092.__up.inp("gap-ci-note","班次/备注")
   +'<button class="btn pri" data-gapact="add" data-k="cashins">登记缴款</button></div>'
   +__fsL107092.__up.tbl(["时间","缴款人","金额","备注",""],__fsL107092.g.cashins.map(function(x,i){return __fsL107092.__up.row([esc(x.date),esc(x.by),""+x.amt,esc(x.note),__fsL107092.__up.delBtn("cashins",i)])}).join(""))
   +'<p>缴款合计 '+__fsL107092.g.cashins.reduce(function(a,x){return a+(+x.amt||0)},0).toFixed(2)+'</p>';
}
function __fsc107102(__fsL107092){
__fsL107092.today=(new Date());
__fsL107092.today.setHours(0,0,0,0);
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-ct-name","员工")+ '<select id="gap-ct-type"><option>健康证</option><option>劳动合同</option><option>身份证</option><option>食品经营许可证</option><option>营业执照</option></select>'
   +__fsL107092.__up.inp("gap-ct-exp","到期日","date")+'<button class="btn pri" data-gapact="add" data-k="certs">登记</button></div>'
   +__fsL107092.__up.tbl(["员工/证照","类型","到期日","剩余天数",""],__fsL107092.g.certs.map(function(x,i){
     var d=Math.round((new Date(x.exp)-__fsL107092.today)/864e5);
     return __fsL107092.__up.row([esc(x.name),esc(x.type),esc(x.exp),'<b style="color:'+(d<0?"red":d<=30?"#c47f00":"inherit")+'">'+d+'</b>',__fsL107092.__up.delBtn("certs",i)])}).join(""));
}
function __fsc107104(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="gap-q-type"><option>质检单</option><option>食品留样</option><option>消毒记录</option><option>晨检</option></select>'
   +__fsL107092.__up.inp("gap-q-item","菜品/区域")+__fsL107092.__up.inp("gap-q-by","检查人")+__fsL107092.__up.inp("gap-q-note","结果/问题")+'<button class="btn pri" data-gapact="add" data-k="qc">登记</button></div>'
   +__fsL107092.__up.tbl(["时间","类型","菜品/区域","检查人","结果",""],__fsL107092.g.qc.map(function(x,i){return __fsL107092.__up.row([esc(x.date),esc(x.type),esc(x.item),esc(x.by),esc(x.note),__fsL107092.__up.delBtn("qc",i)])}).join(""));
}
function __fsc107106(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-s-name","供应商")+__fsL107092.__up.inp("gap-s-score","评分0-100","number")+__fsL107092.__up.inp("gap-s-note","评价")
   +'<button class="btn pri" data-gapact="add" data-k="supEval">登记评价</button></div>'
   +__fsL107092.__up.tbl(["供应商","评分","评价","日期",""],__fsL107092.g.supEval.map(function(x,i){return __fsL107092.__up.row([esc(x.name),x.score,esc(x.note),esc(x.date),__fsL107092.__up.delBtn("supEval",i)])}).join(""));
}
function __fsc107108(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-e-old","原菜品/商品")+__fsL107092.__up.inp("gap-e-new","换成")+__fsL107092.__up.inp("gap-e-diff","差价(正补负退)","number")+__fsL107092.__up.inp("gap-e-note","原因")
   +'<button class="btn pri" data-gapact="add" data-k="exchanges">登记换货</button></div>'
   +__fsL107092.__up.tbl(["时间","原商品","换成","差价","原因",""],__fsL107092.g.exchanges.map(function(x,i){return __fsL107092.__up.row([esc(x.date),esc(x.old),esc(x.nw),""+x.diff,esc(x.note),__fsL107092.__up.delBtn("exchanges",i)])}).join(""));
}
function __fsc107110(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-pc-name","员工")+__fsL107092.__up.inp("gap-pc-qty","件数/道数","number")+__fsL107092.__up.inp("gap-pc-rate","每件提成","number")
   +'<button class="btn pri" data-gapact="add" data-k="piece">计算登记</button></div>'
   +__fsL107092.__up.tbl(["员工","件数","每件","应发提成","日期",""],__fsL107092.g.piece.map(function(x,i){return __fsL107092.__up.row([esc(x.name),x.qty,""+x.rate,""+(x.qty*x.rate).toFixed(2),esc(x.date),__fsL107092.__up.delBtn("piece",i)])}).join(""))
   +'<p>提成合计 '+__fsL107092.g.piece.reduce(function(a,x){return a+x.qty*x.rate},0).toFixed(2)+'</p>';
}
function __fsc107112(__fsL107092){
__fsL107092.now=(Date.now());__fsL107092.buckets=([0,0,0,0]);
(S.bills||[]).forEach(function(b){
   var txt=JSON.stringify(b);
   if(txt.indexOf("挂账")<0)return;
   var amt=+(b.total||b.amount||b.payable||0)||0;
   var t=new Date(b.date||b.time||b.createdAt||__fsL107092.now).getTime();
   var d=(__fsL107092.now-t)/864e5;
   __fsL107092.buckets[d<=30?0:d<=60?1:d<=90?2:3]+=amt});
__fsL107092.bal=((S.members||[]).reduce(function(a,m){return a+(+m.balance||0)},0));
}
function __fsc107113(__fsL107092){
__fsL107092.pts=((S.members||[]).reduce(function(a,m){return a+(+m.points||0)},0));
__fsL107092.cpn=((S.coupons||[]).reduce(function(a,x){return a+(+x.stock||0)*(+x.amount||0)},0));
__fsL107092.h+=__fsL107092.__up.tbl(["项目","金额"],__fsL107092.__up.row(["挂账账龄 0-30天",""+__fsL107092.buckets[0].toFixed(2)])+__fsL107092.__up.row(["挂账账龄 31-60天",""+__fsL107092.buckets[1].toFixed(2)])
   +__fsL107092.__up.row(["挂账账龄 61-90天",""+__fsL107092.buckets[2].toFixed(2)])+__fsL107092.__up.row(["挂账账龄 90天以上",""+__fsL107092.buckets[3].toFixed(2)])
   +__fsL107092.__up.row(["储值负债（含赠送）",""+__fsL107092.bal.toFixed(2)])+__fsL107092.__up.row(["积分负债（分）",__fsL107092.pts])+__fsL107092.__up.row(["未发券面值上限",""+__fsL107092.cpn.toFixed(2)]));
}
function __fsc107115(__fsL107092){
__fsL107092.sales=({});
(S.bills||[]).forEach(function(b){(b.items||b.dishes||[]).forEach(function(it){
   var n=it.name||"";if(!n)return;__fsL107092.sales[n]=__fsL107092.sales[n]||{qty:0,amt:0};
   __fsL107092.sales[n].qty+=+it.qty||1;__fsL107092.sales[n].amt+=(+it.price||0)*(+it.qty||1)})});
__fsL107092.arr=(Object.keys(__fsL107092.sales).map(function(n){return{name:n,qty:__fsL107092.sales[n].qty,amt:__fsL107092.sales[n].amt}}).sort(function(a,b){return b.amt-a.amt}));
__fsL107092.tot=(__fsL107092.arr.reduce(function(a,x){return a+x.amt},0)||1);__fsL107092.acc=(0);
__fsL107092.h+=__fsL107092.__up.tbl(["菜品","销量","销售额","占比","ABC"],__fsL107092.arr.slice(0,50).map(function(x){
   __fsL107092.acc+=x.amt;var r=__fsL107092.acc/__fsL107092.tot;return __fsL107092.__up.row([esc(x.name),x.qty,""+x.amt.toFixed(2),(x.amt/__fsL107092.tot*100).toFixed(1)+"%",r<=0.7?"A":r<=0.9?"B":"C"])}).join(""));
}
function __fsc107117(__fsL107092){
__fsL107092.inv=(S.inventory||S.stockItems||[]);
__fsL107092.h+=__fsL107092.__up.tbl(["原料","库存","预警线","建议订货"],__fsL107092.inv.filter(function(x){return (+x.qty||0)<=(+x.warn||0)*2}).map(function(x){
   return __fsL107092.__up.row([esc(x.name),(+x.qty||0)+esc(x.unit||""),x.warn||0,Math.max(0,(+x.warn||0)*3-(+x.qty||0))+esc(x.unit||"")])}).join(""));
}
function __fsc107119(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +'<label>每桌预估等位(分钟)<input id="gap-w-est" type="number" value="'+__fsL107092.c.waitEstPer+'"></label>'
   +'<label>等位超时(分钟)<input id="gap-w-to" type="number" value="'+__fsL107092.c.waitTimeoutMin+'"></label>'
   +'<label>超时送券<input id="gap-w-cpn" value="'+esc(__fsL107092.c.waitTimeoutCoupon)+'" placeholder="券名"></label>'
   +'<label>桌台超时提醒(分钟)<input id="gap-t-to" type="number" value="'+__fsL107092.c.tableTimeoutMin+'"></label>'
   +'<label>菜品超时提醒(分钟)<input id="gap-dish-to" type="number" value="'+__fsL107092.c.dishTimeoutMin+'"></label>'
   +'<button class="btn pri big" data-gapact="wait-save">保存</button></div>'
   +'<p>当前等位 '+(S.queue||[]).length+' 桌，预估约 '+((S.queue||[]).length*__fsL107092.c.waitEstPer)+' 分钟</p>';
}
function __fsc107121(__fsL107092){
if(__fsL107092.__up.gapTab==="limit"){
  __fsL107092.roles=(["店长","收银","服务员","后厨","库管","财务","销售经理"]);
  __fsL107092.h+=__fsL107092.__up.tbl(["角色","最大免除","最低折扣%（80=8折）","折扣金额上限/单","抹零上限/单","赠菜上限","退菜上限"],__fsL107092.roles.map(function(r){
   var L=__fsL107092.g.limits[r]||__fsL107092.g.limits[r==="收银"?"收银员":r==="后厨"?"厨师长":r]||{};
   return __fsL107092.__up.row([r,'<input id="gap-lim-'+r+'-free" type="number" value="'+(L.free||"")+'">',
    '<input id="gap-lim-'+r+'-disc" type="number" placeholder="空=不限" value="'+(L.disc||"")+'">',
    '<input id="gap-lim-'+r+'-discamt" type="number" placeholder="空=不限" value="'+(L.discAmt||"")+'">',
    '<input id="gap-lim-'+r+'-round" type="number" placeholder="0=不许抹零" value="'+(L.round!=null?L.round:"")+'">',
    '<input id="gap-lim-'+r+'-gift" type="number" value="'+(L.gift||"")+'">',
    '<input id="gap-lim-'+r+'-ret" type="number" value="'+(L.ret||"")+'">'])}).join(""))
   +'<button class="btn pri big" data-gapact="limit-save">保存额度</button>';
 }
 else if(__fsL107092.__up.gapTab==="area"){
  __fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap"><label>区域<select id="gap-a-area">'+(S.areas||[]).map(function(a){return "<option>"+esc(a)+"</option>"}).join("")+"</select></label>"
   +pickChecks("gap-a-dishes","可售菜品",(S.dishes||[]).map(function(d){return d.name}),"",true)
   +'<button class="btn pri" data-gapact="area-add">保存区域可售</button></div>'
   +__fsL107092.__up.tbl(["区域","可售菜品"],Object.keys(__fsL107092.g.areaDish).map(function(a){return __fsL107092.__up.row([esc(a),esc(__fsL107092.g.areaDish[a])])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107092.__up.inp("gap-m-name","做法/加料名")
   +'<button class="btn pri" data-gapact="method-add">做法/加料沽清</button></div>'
   +__fsL107092.__up.tbl(["做法/加料","状态",""],__fsL107092.g.methodSoldout.map(function(x,i){return __fsL107092.__up.row([esc(x),"已沽清",__fsL107092.__up.delBtn("methodSoldout",i)])}).join(""));
 }
}
function __fsc107123(__fsL107092){
if(__fsL107092.__up.gapTab==="wait"){var __fso107120=__fsc107119(__fsL107092);if(__fso107120&&(__fso107120.__r||__fso107120.__b||__fso107120.__c))return __fso107120;}else{var __fso107122=__fsc107121(__fsL107092);if(__fso107122&&(__fso107122.__r||__fso107122.__b||__fso107122.__c))return __fso107122;}
}
function __fsc107125(__fsL107092){
if(__fsL107092.__up.gapTab==="reorder"){var __fso107118=__fsc107117(__fsL107092);if(__fso107118&&(__fso107118.__r||__fso107118.__b||__fso107118.__c))return __fso107118;}else{var __fso107124=__fsc107123(__fsL107092);if(__fso107124&&(__fso107124.__r||__fso107124.__b||__fso107124.__c))return __fso107124;}
}
function __fsc107127(__fsL107092){
if(__fsL107092.__up.gapTab==="abc"){var __fso107116=__fsc107115(__fsL107092);if(__fso107116&&(__fso107116.__r||__fso107116.__b||__fso107116.__c))return __fso107116;}else{var __fso107126=__fsc107125(__fsL107092);if(__fso107126&&(__fso107126.__r||__fso107126.__b||__fso107126.__c))return __fso107126;}
}
function __fsc107129(__fsL107092){
if(__fsL107092.__up.gapTab==="fin"){var __fso107114=__fsc107112(__fsL107092);if(!__fso107114)__fso107114=__fsc107113(__fsL107092);if(__fso107114&&(__fso107114.__r||__fso107114.__b||__fso107114.__c))return __fso107114;}else{var __fso107128=__fsc107127(__fsL107092);if(__fso107128&&(__fso107128.__r||__fso107128.__b||__fso107128.__c))return __fso107128;}
}
function __fsc107131(__fsL107092){
if(__fsL107092.__up.gapTab==="piece"){var __fso107111=__fsc107110(__fsL107092);if(__fso107111&&(__fso107111.__r||__fso107111.__b||__fso107111.__c))return __fso107111;}else{var __fso107130=__fsc107129(__fsL107092);if(__fso107130&&(__fso107130.__r||__fso107130.__b||__fso107130.__c))return __fso107130;}
}
function __fsc107133(__fsL107092){
if(__fsL107092.__up.gapTab==="exch"){var __fso107109=__fsc107108(__fsL107092);if(__fso107109&&(__fso107109.__r||__fso107109.__b||__fso107109.__c))return __fso107109;}else{var __fso107132=__fsc107131(__fsL107092);if(__fso107132&&(__fso107132.__r||__fso107132.__b||__fso107132.__c))return __fso107132;}
}
function __fsc107135(__fsL107092){
if(__fsL107092.__up.gapTab==="sup"){var __fso107107=__fsc107106(__fsL107092);if(__fso107107&&(__fso107107.__r||__fso107107.__b||__fso107107.__c))return __fso107107;}else{var __fso107134=__fsc107133(__fsL107092);if(__fso107134&&(__fso107134.__r||__fso107134.__b||__fso107134.__c))return __fso107134;}
}
function __fsc107137(__fsL107092){
if(__fsL107092.__up.gapTab==="qc"){var __fso107105=__fsc107104(__fsL107092);if(__fso107105&&(__fso107105.__r||__fso107105.__b||__fso107105.__c))return __fso107105;}else{var __fso107136=__fsc107135(__fsL107092);if(__fso107136&&(__fso107136.__r||__fso107136.__b||__fso107136.__c))return __fso107136;}
}
function __fsc107139(__fsL107092){
if(__fsL107092.__up.gapTab==="cert"){var __fso107103=__fsc107102(__fsL107092);if(__fso107103&&(__fso107103.__r||__fso107103.__b||__fso107103.__c))return __fso107103;}else{var __fso107138=__fsc107137(__fsL107092);if(__fso107138&&(__fso107138.__r||__fso107138.__b||__fso107138.__c))return __fso107138;}
}
function __fsc107141(__fsL107092){
if(__fsL107092.__up.gapTab==="cashin"){var __fso107101=__fsc107100(__fsL107092);if(__fso107101&&(__fso107101.__r||__fso107101.__b||__fso107101.__c))return __fso107101;}else{var __fso107140=__fsc107139(__fsL107092);if(__fso107140&&(__fso107140.__r||__fso107140.__b||__fso107140.__c))return __fso107140;}
}
function __fsc107143(__fsL107092){
if(__fsL107092.__up.gapTab==="patrol"){var __fso107099=__fsc107098(__fsL107092);if(__fso107099&&(__fso107099.__r||__fso107099.__b||__fso107099.__c))return __fso107099;}else{var __fso107142=__fsc107141(__fsL107092);if(__fso107142&&(__fso107142.__r||__fso107142.__b||__fso107142.__c))return __fso107142;}
}
function __fsc107145(__fsL107092){
if(__fsL107092.__up.gapTab==="deposit"){var __fso107097=__fsc107096(__fsL107092);if(__fso107097&&(__fso107097.__r||__fso107097.__b||__fso107097.__c))return __fso107097;}else{var __fso107144=__fsc107143(__fsL107092);if(__fso107144&&(__fso107144.__r||__fso107144.__b||__fso107144.__c))return __fso107144;}
}
function __fsc107147(__fsL107092){
__fsL107092.g=(__fsL107092.__up.G());__fsL107092.c=(__fsL107092.g.cfg);
__fsL107092.tabs=([["cfg","茶位·调料·时价·自助餐"],["deposit","预订订金"],["patrol","巡店"],["cashin","缴款"],["cert","证件到期"],["qc","质检·食品安全"],["sup","供应商评价"],["exch","换货"],["piece","计件薪酬"],["fin","账龄·负债"],["abc","ABC菜单工程"],["reorder","智能订货"],["wait","等位·超时提醒"],["limit","权限额度"],["area","区域可售·做法沽清"]]);
__fsL107092._only=(__fsL107092.only&&__fsL107092.only.length?__fsL107092.only:null);__fsL107092._savedTab=(__fsL107092.__up.gapTab);
if(__fsL107092._only){__fsL107092.tabs=__fsL107092.tabs.filter(function(t){return __fsL107092._only.indexOf(t[0])>=0});if(__fsL107092._only.indexOf(__fsL107092.__up.gapTab)<0)__fsL107092.__up.gapTab=__fsL107092._only[0]}
__fsL107092.h=('<div class="card" id="gapPanel'+(__fsL107092._only?"-"+__fsL107092.__up.gapTab:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(__fsL107092._only?__fsL107092.tabs.map(function(t){return t[1]}).join(" · "):"经营补全")+'</b></div>'
  +(__fsL107092._only&&__fsL107092.tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+__fsL107092.tabs.map(function(t){
   return '<button class="btn'+(__fsL107092.__up.gapTab===t[0]?" pri":"")+'" data-gapact="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>'));
}
function __fsc107148(__fsL107092){
if(__fsL107092.__up.gapTab==="cfg"){var __fso107095=__fsc107094(__fsL107092);if(__fso107095&&(__fso107095.__r||__fso107095.__b||__fso107095.__c))return __fso107095;}else{var __fso107146=__fsc107145(__fsL107092);if(__fso107146&&(__fso107146.__r||__fso107146.__b||__fso107146.__c))return __fso107146;}
__fsL107092._out=(__fsL107092.h+"</div>");
__fsL107092.__up.gapTab=__fsL107092._savedTab;
return {__r:1,v:(__fsL107092._out)};
}
function __fsd107093(Lup,__this,__args,only){var __fsL107092={__up:Lup,__this:__this,__args:__args};__fsL107092.only=only;var __hs=[__fsc107147,__fsc107148];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}}
function __fsc107149(__fsL107092){
__fsL107092.G=function G(){if(!S.gap)S.gap={};var g=S.gap;
 g.cfg=g.cfg||{teaOn:false,teaPrice:3,seasoningOn:false,seasoningPrice:10,marketPriceNote:"",waitEstPer:8,waitTimeoutMin:30,waitTimeoutCoupon:"",tableTimeoutMin:120,dishTimeoutMin:20,buffetPrice:98,buffetMinutes:120,buffetOverPer30:20};
 ["deposits","patrols","cashins","certs","qc","foodsafe","supEval","exchanges","piece","shareTables","methodSoldout"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.limits=g.limits||{};g.areaDish=g.areaDish||{};return g};
__fsL107092.gv=function gv(id){var e=document.getElementById(id);return e?e.value.trim():""};
__fsL107092.gn=function gn(id){return parseFloat(__fsL107092.gv(id))||0};
__fsL107092.row=function row(cells){return "<tr>"+cells.map(function(c){return "<td>"+c+"</td>"}).join("")+"</tr>"};
__fsL107092.tbl=function tbl(head,rows){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+head.map(function(h){return "<th>"+h+"</th>"}).join("")+"</tr></thead><tbody>"+(rows||__fsL107092.row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"};
__fsL107092.delBtn=function delBtn(k,i){return '<button class="btn mini danger" data-gapact="del" data-k="'+k+'" data-i="'+i+'">删</button>'};
__fsL107092.inp=function inp(id,ph,type,val){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" value="'+esc(val==null?"":val)+'" style="min-height:44px">'};
__fsL107092.gapHtml=function gapHtml(only){return __fsd107093(__fsL107092,this,arguments,only)};
}
function __fsc107152(__fsL107092){
__fsL107092.el=(__fsL107092.e.target.closest("[data-gapact]"));
if(!__fsL107092.el)return {__r:1,v:undefined};
__fsL107092.e.stopPropagation();
__fsL107092.act=(__fsL107092.el.getAttribute("data-gapact"));__fsL107092.g=(__fsL107092.__up.G());__fsL107092.today=(new Date().toISOString().slice(0,10));
if(__fsL107092.act==="tab"){__fsL107092.__up.gapTab=__fsL107092.el.getAttribute("data-v");render();return {__r:1,v:undefined};}
if(__fsL107092.act==="del"){__fsL107092.k=(__fsL107092.el.getAttribute("data-k"));__fsL107092.g[__fsL107092.k].splice(+__fsL107092.el.getAttribute("data-i"),1);save();render();return {__r:1,v:undefined};}
if(__fsL107092.act==="cfg-save"){__fsL107092.g.cfg.teaPrice=__fsL107092.__up.gn("gap-tea");__fsL107092.g.cfg.teaOn=document.getElementById("gap-teaon").checked;
   __fsL107092.g.cfg.seasoningPrice=__fsL107092.__up.gn("gap-seasoning");__fsL107092.g.cfg.seasoningOn=document.getElementById("gap-seasoningon").checked;
  __fsL107092.g.cfg.buffetPrice=__fsL107092.__up.gn("gap-buf");__fsL107092.g.cfg.buffetMinutes=__fsL107092.__up.gn("gap-bufmin");__fsL107092.g.cfg.buffetOverPer30=__fsL107092.__up.gn("gap-bufover");save();toast("已保存");return {__r:1,v:undefined};}
if(__fsL107092.act==="mp-add"){if(!__fsL107092.__up.gv("gap-mp-name"))return {__r:1,v:(toast("填菜名"))};
  __fsL107092.g.marketPrices=__fsL107092.g.marketPrices||[];__fsL107092.g.marketPrices.unshift({name:__fsL107092.__up.gv("gap-mp-name"),price:__fsL107092.__up.gn("gap-mp-price"),date:__fsL107092.today});save();render();return {__r:1,v:undefined};}
if(__fsL107092.act==="wait-save"){__fsL107092.g.cfg.waitEstPer=__fsL107092.__up.gn("gap-w-est");__fsL107092.g.cfg.waitTimeoutMin=__fsL107092.__up.gn("gap-w-to");
  __fsL107092.g.cfg.waitTimeoutCoupon=__fsL107092.__up.gv("gap-w-cpn");__fsL107092.g.cfg.tableTimeoutMin=__fsL107092.__up.gn("gap-t-to");__fsL107092.g.cfg.dishTimeoutMin=__fsL107092.__up.gn("gap-dish-to");save();toast("已保存");render();return {__r:1,v:undefined};}
if(__fsL107092.act==="limit-save"){["店长","收银","服务员","后厨","库管","财务","销售经理"].forEach(function(r){
  var _rv=document.getElementById("gap-lim-"+r+"-round");
  __fsL107092.g.limits[r]={free:__fsL107092.__up.gn("gap-lim-"+r+"-free"),disc:__fsL107092.__up.gn("gap-lim-"+r+"-disc"),
   discAmt:__fsL107092.__up.gn("gap-lim-"+r+"-discamt"),
   round:(_rv&&_rv.value.trim()!=="")?__fsL107092.__up.gn("gap-lim-"+r+"-round"):null,
   gift:__fsL107092.__up.gn("gap-lim-"+r+"-gift"),ret:__fsL107092.__up.gn("gap-lim-"+r+"-ret")}});save();toast("额度已保存，结账折扣/抹零按此拦截");return {__r:1,v:undefined};}
if(__fsL107092.act==="area-add"){if(!__fsL107092.__up.gv("gap-a-area"))return {__r:1,v:(toast("填区域"))};__fsL107092.g.areaDish[__fsL107092.__up.gv("gap-a-area")]=__fsL107092.__up.gv("gap-a-dishes");save();render();return {__r:1,v:undefined};}
}
function __fsc107153(__fsL107092){
if(__fsL107092.act==="method-add"){if(!__fsL107092.__up.gv("gap-m-name"))return {__r:1,v:(toast("填做法/加料"))};__fsL107092.g.methodSoldout.unshift(__fsL107092.__up.gv("gap-m-name"));save();render();return {__r:1,v:undefined};}
}
function __fsc107154(__fsL107092){
if(__fsL107092.act==="add"){__fsL107092.kk=(__fsL107092.el.getAttribute("data-k"));__fsL107092.rec=({date:__fsL107092.today});
  if(__fsL107092.kk==="deposits")__fsL107092.rec={name:__fsL107092.__up.gv("gap-d-name"),phone:__fsL107092.__up.gv("gap-d-phone"),amt:__fsL107092.__up.gn("gap-d-amt"),date:__fsL107092.__up.gv("gap-d-date")||__fsL107092.today,st:__fsL107092.__up.gv("gap-d-st")};
  else if(__fsL107092.kk==="patrols")__fsL107092.rec={date:__fsL107092.today,store:__fsL107092.__up.gv("gap-p-store"),by:__fsL107092.__up.gv("gap-p-by"),score:__fsL107092.__up.gn("gap-p-score"),note:__fsL107092.__up.gv("gap-p-note")};
  else if(__fsL107092.kk==="cashins")__fsL107092.rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),by:__fsL107092.__up.gv("gap-ci-by"),amt:__fsL107092.__up.gn("gap-ci-amt"),note:__fsL107092.__up.gv("gap-ci-note")};
  else if(__fsL107092.kk==="certs")__fsL107092.rec={name:__fsL107092.__up.gv("gap-ct-name"),type:__fsL107092.__up.gv("gap-ct-type"),exp:__fsL107092.__up.gv("gap-ct-exp")};
  else if(__fsL107092.kk==="qc")__fsL107092.rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),type:__fsL107092.__up.gv("gap-q-type"),item:__fsL107092.__up.gv("gap-q-item"),by:__fsL107092.__up.gv("gap-q-by"),note:__fsL107092.__up.gv("gap-q-note")};
  else if(__fsL107092.kk==="supEval")__fsL107092.rec={date:__fsL107092.today,name:__fsL107092.__up.gv("gap-s-name"),score:__fsL107092.__up.gn("gap-s-score"),note:__fsL107092.__up.gv("gap-s-note")};
  else if(__fsL107092.kk==="exchanges")__fsL107092.rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),old:__fsL107092.__up.gv("gap-e-old"),nw:__fsL107092.__up.gv("gap-e-new"),diff:__fsL107092.__up.gn("gap-e-diff"),note:__fsL107092.__up.gv("gap-e-note")};
  else if(__fsL107092.kk==="piece")__fsL107092.rec={date:__fsL107092.today,name:__fsL107092.__up.gv("gap-pc-name"),qty:__fsL107092.__up.gn("gap-pc-qty"),rate:__fsL107092.__up.gn("gap-pc-rate")};
  else if(__fsL107092.kk==="shareTables")__fsL107092.rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),table:__fsL107092.__up.gv("gap-sh-table"),party:__fsL107092.__up.gv("gap-sh-party"),note:__fsL107092.__up.gv("gap-sh-note")};
  __fsL107092.g[__fsL107092.kk].unshift(__fsL107092.rec);save();render();toast("已登记");return {__r:1,v:undefined};}
}
function __fsd107151(Lup,__this,__args,e){var __fsL107092={__up:Lup,__this:__this,__args:__args};__fsL107092.e=e;var __hs=[__fsc107152,__fsc107153,__fsc107154];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}}
function __fsp107150(__fsL107092){return (function (e){return __fsd107151(__fsL107092,this,arguments,e)})}
function __fsc107159(__fsL107092){
if(__fsL107092.k==="exch"&&!(typeof isRetailMode==="function"&&isRetailMode()))return {__r:1,v:undefined};
if(view==="reserve"&&__fsL107092.k==="deposit"&&typeof salesMgrLockedMe==="function"&&salesMgrLockedMe())return {__r:1,v:undefined};
if(view==="reserve"&&__fsL107092.k==="deposit"&&(window._resGroupOpen||"日常预订")!=="客户管理")return {__r:1,v:undefined};
}
function __fsc107160(__fsL107092){
if(view==="stock"&&({qc:"库存管理",sup:"采购管理",reorder:"采购管理"})[__fsL107092.k]
    &&window.stockCatNow&&stockCatNow()!==({qc:"库存管理",sup:"采购管理",reorder:"采购管理"})[__fsL107092.k])return {__r:1,v:undefined};
if(__fsL107092.__up._map[__fsL107092.k]===view&&!document.getElementById("gapPanel-"+__fsL107092.k)){__fsL107092._rep=(__fsL107092.__up.v.querySelector('[id^="repSec-"]'));if(__fsL107092._rep)__fsL107092._rep.insertAdjacentHTML("beforebegin",__fsL107092.__up.__up.gapHtml([__fsL107092.k]));else __fsL107092.__up.v.insertAdjacentHTML("beforeend",__fsL107092.__up.__up.gapHtml([__fsL107092.k]))}
}
function __fsd107158(Lup,__this,__args,k){var __fsL107092={__up:Lup,__this:__this,__args:__args};__fsL107092.k=k;var __hs=[__fsc107159,__fsc107160];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}}
function __fsp107157(__fsL107092){return (function (k){return __fsd107158(__fsL107092,this,arguments,k)})}
function __fsc107161(__fsL107092){
void((Object.keys(__fsL107092._map)).forEach(__fsp107157(__fsL107092)));
}
function __fsc107163(__fsL107092){
__fsL107092._map=({cfg:"store",deposit:"reserve",patrol:"group",cashin:"finance",cert:"store",qc:"stock",sup:"stock",exch:"bills",piece:"people",fin:"finance",abc:"",reorder:"stock",wait:"call",limit:"security",area:"store",share:"biz"});
__fsL107092.v=(document.getElementById("view"));
if(__fsL107092.v){var __fso107162=__fsc107161(__fsL107092);if(__fso107162&&(__fso107162.__r||__fso107162.__b||__fso107162.__c))return __fso107162;}
}
function __fsc107165(__fsL107092){
if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){var __fso107164=__fsc107163(__fsL107092);if(__fso107164&&(__fso107164.__r||__fso107164.__b||__fso107164.__c))return __fso107164;}
if(window._gapPlace)_gapPlace()
}
function __fsc107169(__fsL107092){
__fsL107092.__up._gapRender();
try{var __fso107166=__fsc107165(__fsL107092);if(__fso107166&&(__fso107166.__r||__fso107166.__b||__fso107166.__c))return __fso107166;}catch(__fse107167){__fsL107092.e=__fse107167;var __fso107168=undefined(__fsL107092);if(__fso107168&&(__fso107168.__r||__fso107168.__b||__fso107168.__c))return __fso107168;}
}
function __fsd107156(Lup,__this,__args){var __fsL107092={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc107169];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}}
function __fsp107155(__fsL107092){return (function (){return __fsd107156(__fsL107092,this,arguments)})}
function __fsc107170(__fsL107092){
__fsL107092.gapTab=("cfg");
void((document).addEventListener(("click"),__fsp107150(__fsL107092),(true)));
__fsL107092._gapRender=(render);
void((render = __fsp107155(__fsL107092)));
}
(function (){var __fsL107092={__this:this,__args:arguments};var __hs=[__fsc107149,__fsc107170];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}})();

/* 手册细功能补全+界面优化：银豹/二维火/客如云/奥琦玮/思迅手册对照 */
function __fsc107173(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-m-area","区域(空=全部)")+'<select id="g2-m-per"><option>每桌一份</option><option>每人一份</option></select>'
   +__fsL107171.__up.inp("g2-m-dish","必点菜(多选一用/分隔)")+'<button class="btn pri" data-gap2act="add" data-k="mustOrder">加必点规则</button></div>'
   +__fsL107171.__up.tbl(["区域","方式","必点菜",""],__fsL107171.g.mustOrder.map(function(x,i){return __fsL107171.__up.row([esc(x.area||"全部"),esc(x.per),esc(x.dish),__fsL107171.__up.del("mustOrder",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107171.__up.inp("g2-b-price","餐标/人","number")+__fsL107171.__up.inp("g2-b-dishes","排菜方案")
   +'<button class="btn pri" data-gap2act="add" data-k="banquet">加餐标方案</button></div>'
   +__fsL107171.__up.tbl(["餐标","排菜方案",""],__fsL107171.g.banquet.map(function(x,i){return __fsL107171.__up.row([""+x.price+"/人",esc(x.dishes),__fsL107171.__up.del("banquet",i)])}).join(""));
}
function __fsc107175(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label>人均消费提醒阈值<input id="g2-w-cap" type="number" value="'+__fsL107171.c.perCapitaWarn+'"></label>'
   +'<label>餐位费名称<input id="g2-w-seat" value="'+esc(__fsL107171.c.seatFeeName)+'"></label>'
   +'<label>预约提醒提前(小时)<input id="g2-w-rh" type="number" value="'+__fsL107171.c.reserveRemindH+'"></label>'
   +'<label>逾期保留(分钟)<input id="g2-w-keep" type="number" value="'+__fsL107171.c.reserveKeepMin+'"></label>'
   +'<label>逾期冲突提醒(分钟)<input id="g2-w-conf" type="number" value="'+__fsL107171.c.reserveConflictMin+'"></label>'
   +'<button class="btn pri big" data-gap2act="warn-save">保存</button></div>';
}
function __fsc107177(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-l-table","桌号")+__fsL107171.__up.inp("g2-l-by","锁台员工")
   +'<button class="btn pri" data-gap2act="add" data-k="locks">锁台</button>'
   +'</div>'
   +__fsL107171.__up.tbl(["桌号","锁台员工","时间",""],__fsL107171.g.locks.map(function(x,i){return __fsL107171.__up.row([esc(x.table),esc(x.by),esc(x.date),__fsL107171.__up.del("locks",i)])}).join(""))
}
function __fsc107179(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-c-code","暗号(2-8字)")+__fsL107171.__up.inp("g2-c-dish","解锁菜品")+__fsL107171.__up.inp("g2-c-price","暗号价","number")
   +'<button class="btn pri" data-gap2act="add" data-k="codes">加暗号</button></div>'
   +__fsL107171.__up.tbl(["暗号","菜品","暗号价",""],__fsL107171.g.codes.map(function(x,i){return __fsL107171.__up.row([esc(x.code),esc(x.dish),""+x.price,__fsL107171.__up.del("codes",i)])}).join(""));
}
function __fsc107181(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-s-name","购物卡名")+__fsL107171.__up.inp("g2-s-amt","售卡金额","number")+__fsL107171.__up.inp("g2-s-cat","限定分类")+__fsL107171.__up.inp("g2-s-disc","分类折扣(8=8折)","number")
   +'<button class="btn pri" data-gap2act="add" data-k="shopCards">加购物卡</button></div>'
   +__fsL107171.__up.tbl(["购物卡","金额","限定分类","折扣",""],__fsL107171.g.shopCards.map(function(x,i){return __fsL107171.__up.row([esc(x.name),""+x.amt,esc(x.cat),x.disc+"折",__fsL107171.__up.del("shopCards",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107171.__up.inp("g2-g-name","礼品包名")+__fsL107171.__up.inp("g2-g-items","内容(积分/余额/券/次卡)")
   +'<button class="btn pri" data-gap2act="add" data-k="giftPacks">加礼品包</button></div>'
   +__fsL107171.__up.tbl(["礼品包","内容",""],__fsL107171.g.giftPacks.map(function(x,i){return __fsL107171.__up.row([esc(x.name),esc(x.items),__fsL107171.__up.del("giftPacks",i)])}).join(""));
}
function __fsc107183(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="g2-r-type"><option>退菜原因</option><option>赠菜原因</option><option>反结账原因</option><option>打折原因</option><option>报损原因</option></select>'
   +__fsL107171.__up.inp("g2-r-text","原因短语")+'<button class="btn pri" data-gap2act="add" data-k="reasons">加原因</button></div>'
   +__fsL107171.__up.tbl(["类型","原因",""],__fsL107171.g.reasons.map(function(x,i){return __fsL107171.__up.row([esc(x.type),esc(x.text),__fsL107171.__up.del("reasons",i)])}).join(""));
}
function __fsc107185(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+["正餐","快餐","酒吧","茶饮","火锅","烧烤","烘焙","零售"].map(function(m){
   return '<button class="btn big'+(__fsL107171.c.mode===m?" pri":"")+'" data-gap2act="mode" data-v="'+m+'">'+m+'模式</button>'}).join("")+'</div>'
   +'<p>当前业态：<b>'+esc(__fsL107171.c.mode)+'</b>（切换自动配开关：快餐开快速结账，酒吧开存酒计时，正餐开桌台预结）</p>';
}
function __fsc107187(__fsL107171){
if(__fsL107171.__up.tab2==="round"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+[["none","不处理"],["down1","抹零到元"],["down01","抹零到角"],["round1","四舍五入到元"],["round01","四舍五入到角"]].map(function(m){
   return '<button class="btn big'+(__fsL107171.c.rounding===m[0]?" pri":"")+'" data-gap2act="round" data-v="'+m[0]+'">'+m[1]+'</button>'}).join("")+'</div>';
 }else if(__fsL107171.__up.tab2==="credit"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-cr-phone","手机号")
   +'<button class="btn pri" data-gap2act="credit" data-v="2">就餐+2</button><button class="btn" data-gap2act="credit" data-v="-2">过号-2</button></div>'
   +__fsL107171.__up.tbl(["手机号","信用值","取号限制"],Object.keys(__fsL107171.g.credit).map(function(p){
    return __fsL107171.__up.row([esc(p),__fsL107171.g.credit[p],__fsL107171.g.credit[p]<=0?"只能现场取号":"可远程取号"])}).join(""));
 }else if(__fsL107171.__up.tab2==="split"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107171.__up.inp("g2-td-dish","菜品")+__fsL107171.__up.inp("g2-td-from","原桌")+__fsL107171.__up.inp("g2-td-to","转到桌")
   +'<button class="btn pri" data-gap2act="add" data-k="transferDish">登记转菜</button></div>'
   +__fsL107171.__up.tbl(["菜品","原桌","转到","时间",""],__fsL107171.g.transferDish.map(function(x,i){return __fsL107171.__up.row([esc(x.dish),esc(x.from),esc(x.to),esc(x.date),__fsL107171.__up.del("transferDish",i)])}).join(""));
 }else if(__fsL107171.__up.tab2==="cold"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-co-name","冷柜")+__fsL107171.__up.inp("g2-co-temp","温度℃","number")+__fsL107171.__up.inp("g2-co-by","记录人")
   +'<button class="btn pri" data-gap2act="add" data-k="cold">记温度</button></div>'
   +__fsL107171.__up.tbl(["时间","冷柜","温度","记录人",""],__fsL107171.g.cold.map(function(x,i){
    return __fsL107171.__up.row([esc(x.date),esc(x.name),'<b style="color:'+(x.temp>8?"red":"inherit")+'">'+x.temp+'℃</b>',esc(x.by),__fsL107171.__up.del("cold",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107171.__up.inp("g2-ma-item","腌制原料")+__fsL107171.__up.inp("g2-ma-hours","保质小时","number")
   +'<button class="btn pri" data-gap2act="add" data-k="marinate">记腌制</button></div>'
   +__fsL107171.__up.tbl(["腌制时间","原料","到期",""],__fsL107171.g.marinate.map(function(x,i){return __fsL107171.__up.row([esc(x.date),esc(x.item),esc(x.exp),__fsL107171.__up.del("marinate",i)])}).join(""));
 }else if(__fsL107171.__up.tab2==="fixed"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-fx-dish","固价菜(不可改价可赠送)")
   +'<button class="btn pri" data-gap2act="add" data-k="fixedPrice">加固价菜</button></div>'
   +__fsL107171.__up.tbl(["固价菜",""],__fsL107171.g.fixedPrice.map(function(x,i){return __fsL107171.__up.row([esc(x),__fsL107171.__up.del("fixedPrice",i)])}).join(""));
 }else if(__fsL107171.__up.tab2==="hot"){
  __fsL107171.sales=({});
  (S.bills||[]).forEach(function(b){(b.items||[]).forEach(function(it){__fsL107171.sales[it.name]=(__fsL107171.sales[it.name]||0)+(+it.qty||1)})});
  __fsL107171.arr=(Object.keys(__fsL107171.sales).sort(function(a,b){return __fsL107171.sales[b]-__fsL107171.sales[a]}).slice(0,20));
  __fsL107171.h+=__fsL107171.__up.tbl(["常点菜","销量"],__fsL107171.arr.map(function(n){return __fsL107171.__up.row([esc(n),__fsL107171.sales[n]])}).join(""));
 }else if(__fsL107171.__up.tab2==="mine"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +pickChecks("g2-my","我负责的桌号",(S.tables||[]).map(function(t){return t.name}),__fsL107171.c.myTables,true)
   +'<button class="btn pri big" data-gap2act="mine-save">保存</button></div>';
 }
}
function __fsc107189(__fsL107171){
if(__fsL107171.__up.tab2==="mode"){var __fso107186=__fsc107185(__fsL107171);if(__fso107186&&(__fso107186.__r||__fso107186.__b||__fso107186.__c))return __fso107186;}else{var __fso107188=__fsc107187(__fsL107171);if(__fso107188&&(__fso107188.__r||__fso107188.__b||__fso107188.__c))return __fso107188;}
}
function __fsc107191(__fsL107171){
if(__fsL107171.__up.tab2==="reason"){var __fso107184=__fsc107183(__fsL107171);if(__fso107184&&(__fso107184.__r||__fso107184.__b||__fso107184.__c))return __fso107184;}else{var __fso107190=__fsc107189(__fsL107171);if(__fso107190&&(__fso107190.__r||__fso107190.__b||__fso107190.__c))return __fso107190;}
}
function __fsc107193(__fsL107171){
if(__fsL107171.__up.tab2==="card"){var __fso107182=__fsc107181(__fsL107171);if(__fso107182&&(__fso107182.__r||__fso107182.__b||__fso107182.__c))return __fso107182;}else{var __fso107192=__fsc107191(__fsL107171);if(__fso107192&&(__fso107192.__r||__fso107192.__b||__fso107192.__c))return __fso107192;}
}
function __fsc107195(__fsL107171){
if(__fsL107171.__up.tab2==="code"){var __fso107180=__fsc107179(__fsL107171);if(__fso107180&&(__fso107180.__r||__fso107180.__b||__fso107180.__c))return __fso107180;}else{var __fso107194=__fsc107193(__fsL107171);if(__fso107194&&(__fso107194.__r||__fso107194.__b||__fso107194.__c))return __fso107194;}
}
function __fsc107197(__fsL107171){
if(__fsL107171.__up.tab2==="lock"){var __fso107178=__fsc107177(__fsL107171);if(__fso107178&&(__fso107178.__r||__fso107178.__b||__fso107178.__c))return __fso107178;}else{var __fso107196=__fsc107195(__fsL107171);if(__fso107196&&(__fso107196.__r||__fso107196.__b||__fso107196.__c))return __fso107196;}
}
function __fsc107199(__fsL107171){
if(__fsL107171.__up.tab2==="warn"){var __fso107176=__fsc107175(__fsL107171);if(__fso107176&&(__fso107176.__r||__fso107176.__b||__fso107176.__c))return __fso107176;}else{var __fso107198=__fsc107197(__fsL107171);if(__fso107198&&(__fso107198.__r||__fso107198.__b||__fso107198.__c))return __fso107198;}
}
function __fsc107201(__fsL107171){
__fsL107171.g=(__fsL107171.__up.G2());__fsL107171.c=(__fsL107171.g.cfg);
__fsL107171.tabs=([["must","开台必点·餐标"],["warn","人均提醒·预约参数"],["lock","锁台"],["code","暗号口令"],["card","购物卡·礼品包"],["reason","原因字典"],["mode","业态一键模式"],["round","零头处理"],["credit","排队信用值"],["split","转菜"],["cold","冷柜·腌制台账"],["fixed","固价菜"],["hot","常点菜"]]);
__fsL107171._only=(__fsL107171.only&&__fsL107171.only.length?__fsL107171.only:null);__fsL107171._savedTab=(__fsL107171.__up.tab2);
if(__fsL107171._only){__fsL107171.tabs=__fsL107171.tabs.filter(function(t){return __fsL107171._only.indexOf(t[0])>=0});if(__fsL107171._only.indexOf(__fsL107171.__up.tab2)<0)__fsL107171.__up.tab2=__fsL107171._only[0]}
__fsL107171.h=('<div class="card" id="gap2Panel'+(__fsL107171._only?"-"+__fsL107171.__up.tab2:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(__fsL107171._only?__fsL107171.tabs.map(function(t){return t[1]}).join(" · "):"手册细功能")+'</b></div>'
  +(__fsL107171._only&&__fsL107171.tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+__fsL107171.tabs.map(function(t){
   return '<button class="btn'+(__fsL107171.__up.tab2===t[0]?" pri":"")+'" data-gap2act="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>'));
}
function __fsc107202(__fsL107171){
if(__fsL107171.__up.tab2==="must"){var __fso107174=__fsc107173(__fsL107171);if(__fso107174&&(__fso107174.__r||__fso107174.__b||__fso107174.__c))return __fso107174;}else{var __fso107200=__fsc107199(__fsL107171);if(__fso107200&&(__fso107200.__r||__fso107200.__b||__fso107200.__c))return __fso107200;}
__fsL107171._out=(__fsL107171.h+"</div>");
__fsL107171.__up.tab2=__fsL107171._savedTab;
return {__r:1,v:(__fsL107171._out)};
}
function __fsd107172(Lup,__this,__args,only){var __fsL107171={__up:Lup,__this:__this,__args:__args};__fsL107171.only=only;var __hs=[__fsc107201,__fsc107202];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107171);if(__o&&__o.__r)return __o.v}}
function __fsc107203(__fsL107171){
__fsL107171.G2=function G2(){if(!S.gap2)S.gap2={};var g=S.gap2;
 g.cfg=g.cfg||{perCapitaWarn:150,blindShift:false,rounding:"none",seatFeeName:"餐位费",reserveRemindH:2,reserveKeepMin:30,reserveConflictMin:30,mode:"正餐",myTables:""};
 ["mustOrder","banquet","locks","codes","shopCards","giftPacks","reasons","splitTables","transferDish","cold","marinate","fixedPrice","blindRecords","freezeRecords"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.credit=g.credit||{};return g};
__fsL107171.gv=function gv(id){var e=document.getElementById(id);return e?e.value.trim():""};
__fsL107171.gn=function gn(id){return parseFloat(__fsL107171.gv(id))||0};
__fsL107171.row=function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"};
__fsL107171.tbl=function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||__fsL107171.row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"};
__fsL107171.del=function del(k,i){return '<button class="btn mini danger" data-gap2act="del" data-k="'+k+'" data-i="'+i+'">删</button>'};
__fsL107171.inp=function inp(id,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" style="min-height:44px">'};
__fsL107171.html2=function html2(only){return __fsd107172(__fsL107171,this,arguments,only)};
}
function __fsc107206(__fsL107171){
__fsL107171.rec={area:__fsL107171.__up.gv("g2-m-area"),per:__fsL107171.__up.gv("g2-m-per"),dish:__fsL107171.__up.gv("g2-m-dish")};
}
function __fsc107208(__fsL107171){
__fsL107171.rec={price:__fsL107171.__up.gn("g2-b-price"),dishes:__fsL107171.__up.gv("g2-b-dishes")};
}
function __fsc107210(__fsL107171){
__fsL107171.rec={table:__fsL107171.__up.gv("g2-l-table"),by:__fsL107171.__up.gv("g2-l-by"),date:__fsL107171.now};
}
function __fsc107212(__fsL107171){
if(__fsL107171.k==="codes")__fsL107171.rec={code:__fsL107171.__up.gv("g2-c-code"),dish:__fsL107171.__up.gv("g2-c-dish"),price:__fsL107171.__up.gn("g2-c-price")};
  else if(__fsL107171.k==="shopCards")__fsL107171.rec={name:__fsL107171.__up.gv("g2-s-name"),amt:__fsL107171.__up.gn("g2-s-amt"),cat:__fsL107171.__up.gv("g2-s-cat"),disc:__fsL107171.__up.gn("g2-s-disc")};
  else if(__fsL107171.k==="giftPacks")__fsL107171.rec={name:__fsL107171.__up.gv("g2-g-name"),items:__fsL107171.__up.gv("g2-g-items")};
  else if(__fsL107171.k==="reasons")__fsL107171.rec={type:__fsL107171.__up.gv("g2-r-type"),text:__fsL107171.__up.gv("g2-r-text")};
  else if(__fsL107171.k==="splitTables")__fsL107171.rec={table:__fsL107171.__up.gv("g2-sp-table"),to:__fsL107171.__up.gv("g2-sp-to"),date:__fsL107171.now};
  else if(__fsL107171.k==="transferDish")__fsL107171.rec={dish:__fsL107171.__up.gv("g2-td-dish"),from:__fsL107171.__up.gv("g2-td-from"),to:__fsL107171.__up.gv("g2-td-to"),date:__fsL107171.now};
  else if(__fsL107171.k==="cold")__fsL107171.rec={name:__fsL107171.__up.gv("g2-co-name"),temp:__fsL107171.__up.gn("g2-co-temp"),by:__fsL107171.__up.gv("g2-co-by"),date:__fsL107171.now};
  else if(__fsL107171.k==="marinate"){__fsL107171.exp=(new Date(Date.now()+__fsL107171.__up.gn("g2-ma-hours")*36e5));
   __fsL107171.rec={item:__fsL107171.__up.gv("g2-ma-item"),date:__fsL107171.now,exp:__fsL107171.exp.toLocaleString("zh-CN",{hour12:false})}}
  else if(__fsL107171.k==="fixedPrice"){__fsL107171.g.fixedPrice.unshift(__fsL107171.__up.gv("g2-fx-dish"));save();render();return {__r:1,v:undefined};}
  else if(__fsL107171.k==="freezeRecords"){if(!__fsL107171.__up.gv("g2-f-by"))return {__r:1,v:(toast("填交班人"))};
   __fsL107171.rec={date:__fsL107171.today,by:__fsL107171.__up.gv("g2-f-by"),cash:__fsL107171.__up.gn("g2-f-cash"),scope:__fsL107171.__up.gv("g2-f-scope")||"仅当前收银员"}}
}
function __fsc107214(__fsL107171){
if(__fsL107171.k==="locks"){var __fso107211=__fsc107210(__fsL107171);if(__fso107211&&(__fso107211.__r||__fso107211.__b||__fso107211.__c))return __fso107211;}else{var __fso107213=__fsc107212(__fsL107171);if(__fso107213&&(__fso107213.__r||__fso107213.__b||__fso107213.__c))return __fso107213;}
}
function __fsc107216(__fsL107171){
if(__fsL107171.k==="banquet"){var __fso107209=__fsc107208(__fsL107171);if(__fso107209&&(__fso107209.__r||__fso107209.__b||__fso107209.__c))return __fso107209;}else{var __fso107215=__fsc107214(__fsL107171);if(__fso107215&&(__fso107215.__r||__fso107215.__b||__fso107215.__c))return __fso107215;}
}
function __fsc107218(__fsL107171){
__fsL107171.k=(__fsL107171.el.getAttribute("data-k"));__fsL107171.rec=({date:__fsL107171.now});
if(__fsL107171.k==="mustOrder"){var __fso107207=__fsc107206(__fsL107171);if(__fso107207&&(__fso107207.__r||__fso107207.__b||__fso107207.__c))return __fso107207;}else{var __fso107217=__fsc107216(__fsL107171);if(__fso107217&&(__fso107217.__r||__fso107217.__b||__fso107217.__c))return __fso107217;}
__fsL107171.g[__fsL107171.k].unshift(__fsL107171.rec);
save();
if(__fsL107171.k==="freezeRecords"){__fsL107171._fm=(document.querySelector('[data-gap2act="add"][data-k="freezeRecords"]'));
   if(__fsL107171._fm&&__fsL107171._fm.closest("#mask")){handoverModal();
    toast("冻结账目交班已保存："+__fsL107171.rec.by+" · "+__fsL107171.rec.cash);return {__r:1,v:undefined};}}
render();
toast("已登记");
return {__r:1,v:undefined};
}
function __fsc107220(__fsL107171){
__fsL107171.el=(__fsL107171.e.target.closest("[data-gap2act]"));
if(!__fsL107171.el)return {__r:1,v:undefined};
__fsL107171.e.stopPropagation();
__fsL107171.act=(__fsL107171.el.getAttribute("data-gap2act"));__fsL107171.g=(__fsL107171.__up.G2());__fsL107171.today=(new Date().toISOString().slice(0,10));__fsL107171.now=(new Date().toLocaleString("zh-CN",{hour12:false}));
if(__fsL107171.act==="tab"){__fsL107171.__up.tab2=__fsL107171.el.getAttribute("data-v");render();return {__r:1,v:undefined};}
if(__fsL107171.act==="del"){__fsL107171.g[__fsL107171.el.getAttribute("data-k")].splice(+__fsL107171.el.getAttribute("data-i"),1);save();render();return {__r:1,v:undefined};}
if(__fsL107171.act==="warn-save"){__fsL107171.g.cfg.perCapitaWarn=__fsL107171.__up.gn("g2-w-cap");__fsL107171.g.cfg.seatFeeName=__fsL107171.__up.gv("g2-w-seat");
  __fsL107171.g.cfg.reserveRemindH=Math.min(12,__fsL107171.__up.gn("g2-w-rh"));__fsL107171.g.cfg.reserveKeepMin=Math.min(240,__fsL107171.__up.gn("g2-w-keep"));
  __fsL107171.g.cfg.reserveConflictMin=Math.min(240,__fsL107171.__up.gn("g2-w-conf"));save();toast("已保存");return {__r:1,v:undefined};}
+'</div>'
if(__fsL107171.act==="mode"){__fsL107171.g.cfg.mode=__fsL107171.el.getAttribute("data-v");
  S.settings=S.settings||{};
  if(__fsL107171.g.cfg.mode==="快餐"){S.settings.quickPay=true}
  if(__fsL107171.g.cfg.mode==="酒吧"){S.settings.wineStore=true;S.settings.timed=true}
  if(__fsL107171.g.cfg.mode==="正餐"){S.settings.quickPay=false}
  save();render();toast(__fsL107171.g.cfg.mode+"模式已切换");return {__r:1,v:undefined};}
if(__fsL107171.act==="round"){__fsL107171.g.cfg.rounding=__fsL107171.el.getAttribute("data-v");save();render();toast("零头处理已保存");return {__r:1,v:undefined};}
if(__fsL107171.act==="credit"){__fsL107171.p=(__fsL107171.__up.gv("g2-cr-phone"));if(!__fsL107171.p)return {__r:1,v:(toast("填手机号"))};
  __fsL107171.g.credit[__fsL107171.p]=Math.max(0,(__fsL107171.g.credit[__fsL107171.p]==null?10:__fsL107171.g.credit[__fsL107171.p])+(+__fsL107171.el.getAttribute("data-v")));save();render();return {__r:1,v:undefined};}
}
function __fsc107221(__fsL107171){
if(__fsL107171.act==="mine-save"){__fsL107171.g.cfg.myTables=__fsL107171.__up.gv("g2-my");save();toast("已保存");return {__r:1,v:undefined};}
if(__fsL107171.act==="blind-save"){__fsL107171._bl=(document.getElementById("g2-blind"));
  __fsL107171.g.cfg.blindShift=__fsL107171._bl?__fsL107171._bl.checked:!__fsL107171.g.cfg.blindShift;save();
  toast(__fsL107171.g.cfg.blindShift?"盲交已保存：交班只输现金不显明细":"盲交已保存：已关闭盲交");return {__r:1,v:undefined};}
if(__fsL107171.act==="add"){var __fso107219=__fsc107218(__fsL107171);if(__fso107219&&(__fso107219.__r||__fso107219.__b||__fso107219.__c))return __fso107219;}
}
function __fsd107205(Lup,__this,__args,e){var __fsL107171={__up:Lup,__this:__this,__args:__args};__fsL107171.e=e;var __hs=[__fsc107220,__fsc107221];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107171);if(__o&&__o.__r)return __o.v}}
function __fsp107204(__fsL107171){return (function (e){return __fsd107205(__fsL107171,this,arguments,e)})}
function __fsc107224(__fsL107171){
__fsL107171._map=({must:"store",warn:"reserve",lock:"",code:"marketing",card:"members",reason:"system",mode:"store",round:"system",credit:"call",split:"",cold:"stock",fixed:"store",hot:"",mine:""});
__fsL107171.v=(document.getElementById("view"));
if(__fsL107171.v)Object.keys(__fsL107171._map).forEach(function(k){if(view==="reserve"&&k==="warn"&&(window._resGroupOpen||"日常预订")!=="预订设置")return;
   if(view==="stock"&&k==="cold"&&window.stockCatNow&&stockCatNow()!=="库存管理")return;if(__fsL107171._map[k]===view&&!document.getElementById("gap2Panel-"+k)){var _rep=__fsL107171.v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",__fsL107171.__up.html2([k]));else __fsL107171.v.insertAdjacentHTML("beforeend",__fsL107171.__up.html2([k]))}});
}
function __fsc107226(__fsL107171){
if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){var __fso107225=__fsc107224(__fsL107171);if(__fso107225&&(__fso107225.__r||__fso107225.__b||__fso107225.__c))return __fso107225;}
if(window._gapPlace)_gapPlace()
}
function __fsc107230(__fsL107171){
__fsL107171.__up._g2Render();
try{var __fso107227=__fsc107226(__fsL107171);if(__fso107227&&(__fso107227.__r||__fso107227.__b||__fso107227.__c))return __fso107227;}catch(__fse107228){__fsL107171.e=__fse107228;var __fso107229=undefined(__fsL107171);if(__fso107229&&(__fso107229.__r||__fso107229.__b||__fso107229.__c))return __fso107229;}
}
function __fsd107223(Lup,__this,__args){var __fsL107171={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc107230];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107171);if(__o&&__o.__r)return __o.v}}
function __fsp107222(__fsL107171){return (function (){return __fsd107223(__fsL107171,this,arguments)})}
function __fsc107231(__fsL107171){
__fsL107171.css=(document.createElement("style"));
__fsL107171.css.textContent=
".orderwrap{grid-template-columns:1fr 420px!important;gap:16px}"
+".order-side,.card.cart{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto}"
+".cats{position:sticky;top:0;z-index:5;background:var(--bg,#fff);padding:10px 0}"
+".cats button{min-height:48px;padding:10px 20px;font-size:16px}"
+".dishes{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:12px}"
+".dish{min-height:104px;padding:var(--dish-pad,16px)!important}.dish b{font-size:var(--dish-font,17px)!important}"
+".dish .money,.table-card .money{font-variant-numeric:tabular-nums;font-weight:800}"
+".table-card{padding:16px!important}.table-card .shape{width:48px!important;height:48px!important}"
+"body.bizmode .btn{min-height:50px;font-size:16px}body.bizmode .btn.big{min-height:58px;font-size:18px}"
+".cart-item .mini,.qty button{min-width:44px;min-height:44px}"
+".neon-legend{display:none!important}"
+"#mask .foot{position:sticky;bottom:0;background:inherit;padding:12px 0;z-index:3}"
+"@media(max-width:1100px){.orderwrap{grid-template-columns:1fr!important}.order-side,.card.cart{position:static;max-height:none}}";
document.head.appendChild(__fsL107171.css);
__fsL107171.tab2=("must");
void((document).addEventListener(("click"),__fsp107204(__fsL107171),(true)));
__fsL107171._g2Render=(render);
void((render = __fsp107222(__fsL107171)));
}
(function (){var __fsL107171={__this:this,__args:arguments};var __hs=[__fsc107203,__fsc107231];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107171);if(__o&&__o.__r)return __o.v}})();
