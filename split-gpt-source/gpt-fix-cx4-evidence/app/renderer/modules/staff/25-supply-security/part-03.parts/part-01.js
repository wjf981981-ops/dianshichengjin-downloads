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
