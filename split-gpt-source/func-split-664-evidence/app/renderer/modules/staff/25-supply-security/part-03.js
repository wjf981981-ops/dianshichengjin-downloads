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
function secCan(viewKey){
 if((testMode||maintActive())&&!_rolePreview)return true;
 var s=secEnsure(),role=currentRoleName();
 if(role==="集团总经理")return true;
 if(_rolePreview&&["group","apply","boss"].indexOf(viewKey)>=0)return false;
 if((viewKey==="reports"||viewKey==="finance")
  &&(role==="服务员"||role==="收银"||role==="收银员"))return false;
 if(viewKey==="security")return role==="店长";
 if(viewKey==="remote")viewKey="service";
 if(viewKey==="home"||viewKey==="join")return true;
 if(viewKey==="apply")return !_rolePreview;
 var p=s.perms[role]||{};
 return p[viewKey]===true}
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
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-seact]");if(!el)return;
 var act=el.getAttribute("data-seact"),v=el.getAttribute("data-v"),s=secEnsure();
 if(act!=="tab"&&act!=="lock-now"&&s.role!=="集团总经理"&&s.role!=="店长"){
  toast("当前职务没有安全防护权限");return}
 switch(act){
 case "tab":secTab=v;render();break;
 case "pin-save":{
  if(s.role!=="集团总经理"){toast("只有集团总经理能设置锁屏密码");break}
  var pin=($("#sec-pin-new").value||"").trim();
  var autoMin=parseInt($("#sec-autolock").value,10)||0;
  if(pin&&pin.length<4){toast("锁屏密码至少 4 位");break}
  var applyPin=function(){
   s.autoLockMin=autoMin;
   if(pin){secHash(pin).then(function(h){s.pinHash=h;save();secArmIdle();render();
     secEvent("安全设置","总经理/锁屏密码已设置");toast("锁屏设置已保存")})}
   else{save();secArmIdle();render();toast("自动锁定设置已保存")}};
  if(s.pinHash)secPinCheck(($("#sec-pin-cur")||{}).value||"",applyPin);
  else applyPin();
  break}
 case "pin-clear":
  if(s.role!=="集团总经理"){toast("只有集团总经理能取消锁屏密码");break}
  if(!s.pinHash)break;
  secPinCheck(($("#sec-pin-cur")||{}).value||"",function(){
   s.pinHash="";s.autoLockMin=0;save();render();
   secEvent("安全设置","总经理/锁屏密码已取消");
   toast("已取消锁屏密码")});
  break;
 case "lock-now":secLockScreen();break;
 case "unlock-acct":
  if(s.role!=="集团总经理"){toast("只有集团总经理能人工解锁");break}
  delete s.loginFails[v];save();render();
  secEvent("人工解锁",v);toast("账号已解锁");break;
 case "perm-toggle":{
  if(s.role!=="集团总经理"){
   secEvent("权限拦截",s.role+" 尝试调整权限表");
   toast("只有集团总经理能调整权限");break}
  var m=el.getAttribute("data-m");
  s.perms[v][m]=!s.perms[v][m];save();render();
  toast(v+" · "+m+" 已"+(s.perms[v][m]?"允许":"禁止"));break}
 case "enc-export":
  showModal("<h2>加密导出备份</h2>"
   +'<p class="muted">设置备份密码，恢复时需要输入。密码忘了备份就打不开，请记牢。</p>'
   +'<div class="cx-form"><label class="f"><span>备份密码（至少 6 位）</span>'
   +'<input type="password" id="enc-pass"></label>'
   +'<label class="f"><span>再输一次</span><input type="password" id="enc-pass2"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="enc-export-go">加密导出</button></div>',true);
  break;
 case "enc-export-go":{
  var p1=$("#enc-pass").value,p2=$("#enc-pass2").value;
  if(p1.length<6){toast("备份密码至少 6 位");break}
  if(p1!==p2){toast("两次密码不一致");break}
  secEncExport(p1);break}
 case "snap-create":{
  var snaps=secSnapshots();
  snaps.unshift({t:localToday()+" "+nowT(),data:JSON.stringify(S)});
  snaps=snaps.slice(0,5);
  if(secSaveSnapshots(snaps)){secEvent("备份快照","已创建数据快照");
   render();toast("快照已创建")}
  else toast("本机空间不足，快照创建失败");
  break}
 case "snap-restore":{
  var sn=secSnapshots()[parseInt(v,10)];if(!sn)break;
  showModal("<h2>恢复快照</h2><p class=\"muted\">恢复到 "+esc(sn.t)
   +" 的数据，当前数据会被覆盖。建议先创建一份当前快照。</p>"
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="snap-restore-go" data-v="'+v+'">确认恢复</button></div>',true);
  break}
 case "snap-restore-go":{
  var sn2=secSnapshots()[parseInt(v,10)];if(!sn2)break;
  try{S=JSON.parse(sn2.data)}catch(e2){toast("快照损坏，恢复失败");break}
  _forceSaveOnce=true;
  flushSaveDone().then(function(_ok){closeModal();render();
   if(_ok){secEvent("备份恢复","已恢复快照 "+sn2.t);toast("已恢复到 "+sn2.t)}
   else toast("快照已载入但未保存成功，按顶部横幅处理后再营业")});
  break}
 case "snap-del":{
  var snaps2=secSnapshots();snaps2.splice(parseInt(v,10),1);
  secSaveSnapshots(snaps2);render();toast("快照已删除");break}
 case "events-clear":s.events=[];save();render();toast("日志已清空");break;
 }});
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
(function(){
function G(){if(!S.gap)S.gap={};var g=S.gap;
 g.cfg=g.cfg||{teaOn:false,teaPrice:3,seasoningOn:false,seasoningPrice:10,marketPriceNote:"",waitEstPer:8,waitTimeoutMin:30,waitTimeoutCoupon:"",tableTimeoutMin:120,dishTimeoutMin:20,buffetPrice:98,buffetMinutes:120,buffetOverPer30:20};
 ["deposits","patrols","cashins","certs","qc","foodsafe","supEval","exchanges","piece","shareTables","methodSoldout"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.limits=g.limits||{};g.areaDish=g.areaDish||{};return g}
var gapTab="cfg";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(cells){return "<tr>"+cells.map(function(c){return "<td>"+c+"</td>"}).join("")+"</tr>"}
function tbl(head,rows){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+head.map(function(h){return "<th>"+h+"</th>"}).join("")+"</tr></thead><tbody>"+(rows||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function delBtn(k,i){return '<button class="btn mini danger" data-gapact="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type,val){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" value="'+esc(val==null?"":val)+'" style="min-height:44px">'}
function gapHtml(only){
 var g=G(),c=g.cfg;
 var tabs=[["cfg","茶位·调料·时价·自助餐"],["deposit","预订订金"],["patrol","巡店"],["cashin","缴款"],["cert","证件到期"],["qc","质检·食品安全"],["sup","供应商评价"],["exch","换货"],["piece","计件薪酬"],["fin","账龄·负债"],["abc","ABC菜单工程"],["reorder","智能订货"],["wait","等位·超时提醒"],["limit","权限额度"],["area","区域可售·做法沽清"]];
 var _only=only&&only.length?only:null,_savedTab=gapTab;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(gapTab)<0)gapTab=_only[0]}var h='<div class="card" id="gapPanel'+(_only?"-"+gapTab:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"经营补全")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(gapTab===t[0]?" pri":"")+'" data-gapact="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(gapTab==="cfg"){
  h+='<div class="row" style="flex-wrap:wrap;gap:10px;align-items:end">'
   +'<label>茶位费/人<input id="gap-tea" type="number" value="'+c.teaPrice+'"></label>'
   +'<label><input id="gap-teaon" type="checkbox" '+(c.teaOn?"checked":"")+'> 开台按人数收茶位费</label>'
   +'<label>调料费/人<input id="gap-seasoning" type="number" value="'+(c.seasoningPrice==null?10:c.seasoningPrice)+'"></label>'
   +'<label><input id="gap-seasoningon" type="checkbox" '+(c.seasoningOn?"checked":"")+'> 开台按人数收调料费（改人数自动同步）</label>'
   +'<label>自助餐价/人<input id="gap-buf" type="number" value="'+c.buffetPrice+'"></label>'
   +'<label>自助餐限时(分钟)<input id="gap-bufmin" type="number" value="'+c.buffetMinutes+'"></label>'
   +'<label>超时每30分钟加收<input id="gap-bufover" type="number" value="'+c.buffetOverPer30+'"></label>'
   +'<button class="btn pri big" data-gapact="cfg-save">保存</button></div>'
   +'<p class="muted">时价菜：在菜品设置把菜名标注「时价」，点菜时按当日价改价；下方登记当日时价。</p>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-mp-name","时价菜名")+inp("gap-mp-price","今日价","number")+'<button class="btn pri" data-gapact="mp-add">登记时价</button></div>'
   +tbl(["菜名","今日价","日期",""],(g.marketPrices||[]).map(function(x,i){return row([esc(x.name),""+x.price,esc(x.date),delBtn("marketPrices",i)])}).join(""));
 }
 else if(gapTab==="deposit"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-d-name","预订人")+inp("gap-d-phone","手机号")+inp("gap-d-amt","订金","number")+inp("gap-d-date","日期","date")
   +'<select id="gap-d-st"><option>已收</option><option>已抵扣</option><option>已退</option><option>没收</option></select><button class="btn pri" data-gapact="add" data-k="deposits">登记订金</button></div>'
   +tbl(["预订人","手机号","订金","日期","状态",""],g.deposits.map(function(x,i){return row([esc(x.name),esc(maskPhone(x.phone)),""+x.amt,esc(x.date),esc(x.st),delBtn("deposits",i)])}).join(""))
   +'<p>未抵扣订金合计 '+g.deposits.filter(function(x){return x.st==="已收"}).reduce(function(a,x){return a+(+x.amt||0)},0).toFixed(2)+'</p>';
 }
 else if(gapTab==="patrol"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-p-store","门店")+inp("gap-p-by","巡店人")+inp("gap-p-score","评分0-100","number")+inp("gap-p-note","问题/整改")
   +'<button class="btn pri" data-gapact="add" data-k="patrols">登记巡店</button></div>'
   +tbl(["日期","门店","巡店人","评分","问题/整改",""],g.patrols.map(function(x,i){return row([esc(x.date),esc(x.store),esc(x.by),x.score,esc(x.note),delBtn("patrols",i)])}).join(""));
 }
 else if(gapTab==="cashin"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-ci-by","缴款人")+inp("gap-ci-amt","缴款金额","number")+inp("gap-ci-note","班次/备注")
   +'<button class="btn pri" data-gapact="add" data-k="cashins">登记缴款</button></div>'
   +tbl(["时间","缴款人","金额","备注",""],g.cashins.map(function(x,i){return row([esc(x.date),esc(x.by),""+x.amt,esc(x.note),delBtn("cashins",i)])}).join(""))
   +'<p>缴款合计 '+g.cashins.reduce(function(a,x){return a+(+x.amt||0)},0).toFixed(2)+'</p>';
 }
 else if(gapTab==="cert"){
  var today=new Date();today.setHours(0,0,0,0);
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-ct-name","员工")+ '<select id="gap-ct-type"><option>健康证</option><option>劳动合同</option><option>身份证</option><option>食品经营许可证</option><option>营业执照</option></select>'
   +inp("gap-ct-exp","到期日","date")+'<button class="btn pri" data-gapact="add" data-k="certs">登记</button></div>'
   +tbl(["员工/证照","类型","到期日","剩余天数",""],g.certs.map(function(x,i){
     var d=Math.round((new Date(x.exp)-today)/864e5);
     return row([esc(x.name),esc(x.type),esc(x.exp),'<b style="color:'+(d<0?"red":d<=30?"#c47f00":"inherit")+'">'+d+'</b>',delBtn("certs",i)])}).join(""));
 }
 else if(gapTab==="qc"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="gap-q-type"><option>质检单</option><option>食品留样</option><option>消毒记录</option><option>晨检</option></select>'
   +inp("gap-q-item","菜品/区域")+inp("gap-q-by","检查人")+inp("gap-q-note","结果/问题")+'<button class="btn pri" data-gapact="add" data-k="qc">登记</button></div>'
   +tbl(["时间","类型","菜品/区域","检查人","结果",""],g.qc.map(function(x,i){return row([esc(x.date),esc(x.type),esc(x.item),esc(x.by),esc(x.note),delBtn("qc",i)])}).join(""));
 }
 else if(gapTab==="sup"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-s-name","供应商")+inp("gap-s-score","评分0-100","number")+inp("gap-s-note","评价")
   +'<button class="btn pri" data-gapact="add" data-k="supEval">登记评价</button></div>'
   +tbl(["供应商","评分","评价","日期",""],g.supEval.map(function(x,i){return row([esc(x.name),x.score,esc(x.note),esc(x.date),delBtn("supEval",i)])}).join(""));
 }
 else if(gapTab==="exch"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-e-old","原菜品/商品")+inp("gap-e-new","换成")+inp("gap-e-diff","差价(正补负退)","number")+inp("gap-e-note","原因")
   +'<button class="btn pri" data-gapact="add" data-k="exchanges">登记换货</button></div>'
   +tbl(["时间","原商品","换成","差价","原因",""],g.exchanges.map(function(x,i){return row([esc(x.date),esc(x.old),esc(x.nw),""+x.diff,esc(x.note),delBtn("exchanges",i)])}).join(""));
 }
 else if(gapTab==="piece"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("gap-pc-name","员工")+inp("gap-pc-qty","件数/道数","number")+inp("gap-pc-rate","每件提成","number")
   +'<button class="btn pri" data-gapact="add" data-k="piece">计算登记</button></div>'
   +tbl(["员工","件数","每件","应发提成","日期",""],g.piece.map(function(x,i){return row([esc(x.name),x.qty,""+x.rate,""+(x.qty*x.rate).toFixed(2),esc(x.date),delBtn("piece",i)])}).join(""))
   +'<p>提成合计 '+g.piece.reduce(function(a,x){return a+x.qty*x.rate},0).toFixed(2)+'</p>';
 }
 else if(gapTab==="fin"){
  var now=Date.now(),buckets=[0,0,0,0];
  (S.bills||[]).forEach(function(b){
   var txt=JSON.stringify(b);
   if(txt.indexOf("挂账")<0)return;
   var amt=+(b.total||b.amount||b.payable||0)||0;
   var t=new Date(b.date||b.time||b.createdAt||now).getTime();
   var d=(now-t)/864e5;
   buckets[d<=30?0:d<=60?1:d<=90?2:3]+=amt});
  var bal=(S.members||[]).reduce(function(a,m){return a+(+m.balance||0)},0);
  var pts=(S.members||[]).reduce(function(a,m){return a+(+m.points||0)},0);
  var cpn=(S.coupons||[]).reduce(function(a,x){return a+(+x.stock||0)*(+x.amount||0)},0);
  h+=tbl(["项目","金额"],row(["挂账账龄 0-30天",""+buckets[0].toFixed(2)])+row(["挂账账龄 31-60天",""+buckets[1].toFixed(2)])
   +row(["挂账账龄 61-90天",""+buckets[2].toFixed(2)])+row(["挂账账龄 90天以上",""+buckets[3].toFixed(2)])
   +row(["储值负债（含赠送）",""+bal.toFixed(2)])+row(["积分负债（分）",pts])+row(["未发券面值上限",""+cpn.toFixed(2)]));
 }
 else if(gapTab==="abc"){
  var sales={};
  (S.bills||[]).forEach(function(b){(b.items||b.dishes||[]).forEach(function(it){
   var n=it.name||"";if(!n)return;sales[n]=sales[n]||{qty:0,amt:0};
   sales[n].qty+=+it.qty||1;sales[n].amt+=(+it.price||0)*(+it.qty||1)})});
  var arr=Object.keys(sales).map(function(n){return{name:n,qty:sales[n].qty,amt:sales[n].amt}}).sort(function(a,b){return b.amt-a.amt});
  var tot=arr.reduce(function(a,x){return a+x.amt},0)||1,acc=0;
  h+=tbl(["菜品","销量","销售额","占比","ABC"],arr.slice(0,50).map(function(x){
   acc+=x.amt;var r=acc/tot;return row([esc(x.name),x.qty,""+x.amt.toFixed(2),(x.amt/tot*100).toFixed(1)+"%",r<=0.7?"A":r<=0.9?"B":"C"])}).join(""));
 }
 else if(gapTab==="reorder"){
  var inv=S.inventory||S.stockItems||[];
  h+=tbl(["原料","库存","预警线","建议订货"],inv.filter(function(x){return (+x.qty||0)<=(+x.warn||0)*2}).map(function(x){
   return row([esc(x.name),(+x.qty||0)+esc(x.unit||""),x.warn||0,Math.max(0,(+x.warn||0)*3-(+x.qty||0))+esc(x.unit||"")])}).join(""));
 }
 else if(gapTab==="wait"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +'<label>每桌预估等位(分钟)<input id="gap-w-est" type="number" value="'+c.waitEstPer+'"></label>'
   +'<label>等位超时(分钟)<input id="gap-w-to" type="number" value="'+c.waitTimeoutMin+'"></label>'
   +'<label>超时送券<input id="gap-w-cpn" value="'+esc(c.waitTimeoutCoupon)+'" placeholder="券名"></label>'
   +'<label>桌台超时提醒(分钟)<input id="gap-t-to" type="number" value="'+c.tableTimeoutMin+'"></label>'
   +'<label>菜品超时提醒(分钟)<input id="gap-dish-to" type="number" value="'+c.dishTimeoutMin+'"></label>'
   +'<button class="btn pri big" data-gapact="wait-save">保存</button></div>'
   +'<p>当前等位 '+(S.queue||[]).length+' 桌，预估约 '+((S.queue||[]).length*c.waitEstPer)+' 分钟</p>';
 }
 else if(gapTab==="limit"){
  var roles=["店长","收银","服务员","后厨","库管","财务","销售经理"];
  h+=tbl(["角色","最大免除","最低折扣%（80=8折）","折扣金额上限/单","抹零上限/单","赠菜上限","退菜上限"],roles.map(function(r){
   var L=g.limits[r]||g.limits[r==="收银"?"收银员":r==="后厨"?"厨师长":r]||{};
   return row([r,'<input id="gap-lim-'+r+'-free" type="number" value="'+(L.free||"")+'">',
    '<input id="gap-lim-'+r+'-disc" type="number" placeholder="空=不限" value="'+(L.disc||"")+'">',
    '<input id="gap-lim-'+r+'-discamt" type="number" placeholder="空=不限" value="'+(L.discAmt||"")+'">',
    '<input id="gap-lim-'+r+'-round" type="number" placeholder="0=不许抹零" value="'+(L.round!=null?L.round:"")+'">',
    '<input id="gap-lim-'+r+'-gift" type="number" value="'+(L.gift||"")+'">',
    '<input id="gap-lim-'+r+'-ret" type="number" value="'+(L.ret||"")+'">'])}).join(""))
   +'<button class="btn pri big" data-gapact="limit-save">保存额度</button>';
 }
 else if(gapTab==="area"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><label>区域<select id="gap-a-area">'+(S.areas||[]).map(function(a){return "<option>"+esc(a)+"</option>"}).join("")+"</select></label>"
   +pickChecks("gap-a-dishes","可售菜品",(S.dishes||[]).map(function(d){return d.name}),"",true)
   +'<button class="btn pri" data-gapact="area-add">保存区域可售</button></div>'
   +tbl(["区域","可售菜品"],Object.keys(g.areaDish).map(function(a){return row([esc(a),esc(g.areaDish[a])])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("gap-m-name","做法/加料名")
   +'<button class="btn pri" data-gapact="method-add">做法/加料沽清</button></div>'
   +tbl(["做法/加料","状态",""],g.methodSoldout.map(function(x,i){return row([esc(x),"已沽清",delBtn("methodSoldout",i)])}).join(""));
 }
 var _out=h+"</div>";gapTab=_savedTab;return _out;
}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-gapact]");if(!el)return;
 e.stopPropagation();var act=el.getAttribute("data-gapact"),g=G(),today=new Date().toISOString().slice(0,10);
 if(act==="tab"){gapTab=el.getAttribute("data-v");render();return}
 if(act==="del"){var k=el.getAttribute("data-k");g[k].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="cfg-save"){g.cfg.teaPrice=gn("gap-tea");g.cfg.teaOn=document.getElementById("gap-teaon").checked;
   g.cfg.seasoningPrice=gn("gap-seasoning");g.cfg.seasoningOn=document.getElementById("gap-seasoningon").checked;
  g.cfg.buffetPrice=gn("gap-buf");g.cfg.buffetMinutes=gn("gap-bufmin");g.cfg.buffetOverPer30=gn("gap-bufover");save();toast("已保存");return}
 if(act==="mp-add"){if(!gv("gap-mp-name"))return toast("填菜名");
  g.marketPrices=g.marketPrices||[];g.marketPrices.unshift({name:gv("gap-mp-name"),price:gn("gap-mp-price"),date:today});save();render();return}
 if(act==="wait-save"){g.cfg.waitEstPer=gn("gap-w-est");g.cfg.waitTimeoutMin=gn("gap-w-to");
  g.cfg.waitTimeoutCoupon=gv("gap-w-cpn");g.cfg.tableTimeoutMin=gn("gap-t-to");g.cfg.dishTimeoutMin=gn("gap-dish-to");save();toast("已保存");render();return}
 if(act==="limit-save"){["店长","收银","服务员","后厨","库管","财务","销售经理"].forEach(function(r){
  var _rv=document.getElementById("gap-lim-"+r+"-round");
  g.limits[r]={free:gn("gap-lim-"+r+"-free"),disc:gn("gap-lim-"+r+"-disc"),
   discAmt:gn("gap-lim-"+r+"-discamt"),
   round:(_rv&&_rv.value.trim()!=="")?gn("gap-lim-"+r+"-round"):null,
   gift:gn("gap-lim-"+r+"-gift"),ret:gn("gap-lim-"+r+"-ret")}});save();toast("额度已保存，结账折扣/抹零按此拦截");return}
 if(act==="area-add"){if(!gv("gap-a-area"))return toast("填区域");g.areaDish[gv("gap-a-area")]=gv("gap-a-dishes");save();render();return}
 if(act==="method-add"){if(!gv("gap-m-name"))return toast("填做法/加料");g.methodSoldout.unshift(gv("gap-m-name"));save();render();return}
 if(act==="add"){var kk=el.getAttribute("data-k"),rec={date:today};
  if(kk==="deposits")rec={name:gv("gap-d-name"),phone:gv("gap-d-phone"),amt:gn("gap-d-amt"),date:gv("gap-d-date")||today,st:gv("gap-d-st")};
  else if(kk==="patrols")rec={date:today,store:gv("gap-p-store"),by:gv("gap-p-by"),score:gn("gap-p-score"),note:gv("gap-p-note")};
  else if(kk==="cashins")rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),by:gv("gap-ci-by"),amt:gn("gap-ci-amt"),note:gv("gap-ci-note")};
  else if(kk==="certs")rec={name:gv("gap-ct-name"),type:gv("gap-ct-type"),exp:gv("gap-ct-exp")};
  else if(kk==="qc")rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),type:gv("gap-q-type"),item:gv("gap-q-item"),by:gv("gap-q-by"),note:gv("gap-q-note")};
  else if(kk==="supEval")rec={date:today,name:gv("gap-s-name"),score:gn("gap-s-score"),note:gv("gap-s-note")};
  else if(kk==="exchanges")rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),old:gv("gap-e-old"),nw:gv("gap-e-new"),diff:gn("gap-e-diff"),note:gv("gap-e-note")};
  else if(kk==="piece")rec={date:today,name:gv("gap-pc-name"),qty:gn("gap-pc-qty"),rate:gn("gap-pc-rate")};
  else if(kk==="shareTables")rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),table:gv("gap-sh-table"),party:gv("gap-sh-party"),note:gv("gap-sh-note")};
  g[kk].unshift(rec);save();render();toast("已登记");return}
},true);
var _gapRender=render;
render=function(){_gapRender();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={cfg:"store",deposit:"reserve",patrol:"group",cashin:"finance",cert:"store",qc:"stock",sup:"stock",exch:"bills",piece:"people",fin:"finance",abc:"",reorder:"stock",wait:"call",limit:"security",area:"store",share:"biz"};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){if(k==="exch"&&!(typeof isRetailMode==="function"&&isRetailMode()))return;if(view==="reserve"&&k==="deposit"&&typeof salesMgrLockedMe==="function"&&salesMgrLockedMe())return;if(view==="reserve"&&k==="deposit"&&(window._resGroupOpen||"日常预订")!=="客户管理")return;
   if(view==="stock"&&({qc:"库存管理",sup:"采购管理",reorder:"采购管理"})[k]
    &&window.stockCatNow&&stockCatNow()!==({qc:"库存管理",sup:"采购管理",reorder:"采购管理"})[k])return;if(_map[k]===view&&!document.getElementById("gapPanel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",gapHtml([k]));else v.insertAdjacentHTML("beforeend",gapHtml([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();

/* 手册细功能补全+界面优化：银豹/二维火/客如云/奥琦玮/思迅手册对照 */
(function(){
var css=document.createElement("style");css.textContent=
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
document.head.appendChild(css);
function G2(){if(!S.gap2)S.gap2={};var g=S.gap2;
 g.cfg=g.cfg||{perCapitaWarn:150,blindShift:false,rounding:"none",seatFeeName:"餐位费",reserveRemindH:2,reserveKeepMin:30,reserveConflictMin:30,mode:"正餐",myTables:""};
 ["mustOrder","banquet","locks","codes","shopCards","giftPacks","reasons","splitTables","transferDish","cold","marinate","fixedPrice","blindRecords","freezeRecords"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.credit=g.credit||{};return g}
var tab2="must";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"}
function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function del(k,i){return '<button class="btn mini danger" data-gap2act="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" style="min-height:44px">'}
function html2(only){
 var g=G2(),c=g.cfg;
 var tabs=[["must","开台必点·餐标"],["warn","人均提醒·预约参数"],["lock","锁台"],["code","暗号口令"],["card","购物卡·礼品包"],["reason","原因字典"],["mode","业态一键模式"],["round","零头处理"],["credit","排队信用值"],["split","转菜"],["cold","冷柜·腌制台账"],["fixed","固价菜"],["hot","常点菜"]];
 var _only=only&&only.length?only:null,_savedTab=tab2;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(tab2)<0)tab2=_only[0]}var h='<div class="card" id="gap2Panel'+(_only?"-"+tab2:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"手册细功能")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(tab2===t[0]?" pri":"")+'" data-gap2act="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(tab2==="must"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-m-area","区域(空=全部)")+'<select id="g2-m-per"><option>每桌一份</option><option>每人一份</option></select>'
   +inp("g2-m-dish","必点菜(多选一用/分隔)")+'<button class="btn pri" data-gap2act="add" data-k="mustOrder">加必点规则</button></div>'
   +tbl(["区域","方式","必点菜",""],g.mustOrder.map(function(x,i){return row([esc(x.area||"全部"),esc(x.per),esc(x.dish),del("mustOrder",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-b-price","餐标/人","number")+inp("g2-b-dishes","排菜方案")
   +'<button class="btn pri" data-gap2act="add" data-k="banquet">加餐标方案</button></div>'
   +tbl(["餐标","排菜方案",""],g.banquet.map(function(x,i){return row([""+x.price+"/人",esc(x.dishes),del("banquet",i)])}).join(""));
 }else if(tab2==="warn"){
  h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label>人均消费提醒阈值<input id="g2-w-cap" type="number" value="'+c.perCapitaWarn+'"></label>'
   +'<label>餐位费名称<input id="g2-w-seat" value="'+esc(c.seatFeeName)+'"></label>'
   +'<label>预约提醒提前(小时)<input id="g2-w-rh" type="number" value="'+c.reserveRemindH+'"></label>'
   +'<label>逾期保留(分钟)<input id="g2-w-keep" type="number" value="'+c.reserveKeepMin+'"></label>'
   +'<label>逾期冲突提醒(分钟)<input id="g2-w-conf" type="number" value="'+c.reserveConflictMin+'"></label>'
   +'<button class="btn pri big" data-gap2act="warn-save">保存</button></div>';
 }else if(tab2==="lock"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-l-table","桌号")+inp("g2-l-by","锁台员工")
   +'<button class="btn pri" data-gap2act="add" data-k="locks">锁台</button>'
   +'</div>'
   +tbl(["桌号","锁台员工","时间",""],g.locks.map(function(x,i){return row([esc(x.table),esc(x.by),esc(x.date),del("locks",i)])}).join(""))
 }else if(tab2==="code"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-c-code","暗号(2-8字)")+inp("g2-c-dish","解锁菜品")+inp("g2-c-price","暗号价","number")
   +'<button class="btn pri" data-gap2act="add" data-k="codes">加暗号</button></div>'
   +tbl(["暗号","菜品","暗号价",""],g.codes.map(function(x,i){return row([esc(x.code),esc(x.dish),""+x.price,del("codes",i)])}).join(""));
 }else if(tab2==="card"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-s-name","购物卡名")+inp("g2-s-amt","售卡金额","number")+inp("g2-s-cat","限定分类")+inp("g2-s-disc","分类折扣(8=8折)","number")
   +'<button class="btn pri" data-gap2act="add" data-k="shopCards">加购物卡</button></div>'
   +tbl(["购物卡","金额","限定分类","折扣",""],g.shopCards.map(function(x,i){return row([esc(x.name),""+x.amt,esc(x.cat),x.disc+"折",del("shopCards",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-g-name","礼品包名")+inp("g2-g-items","内容(积分/余额/券/次卡)")
   +'<button class="btn pri" data-gap2act="add" data-k="giftPacks">加礼品包</button></div>'
   +tbl(["礼品包","内容",""],g.giftPacks.map(function(x,i){return row([esc(x.name),esc(x.items),del("giftPacks",i)])}).join(""));
 }else if(tab2==="reason"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="g2-r-type"><option>退菜原因</option><option>赠菜原因</option><option>反结账原因</option><option>打折原因</option><option>报损原因</option></select>'
   +inp("g2-r-text","原因短语")+'<button class="btn pri" data-gap2act="add" data-k="reasons">加原因</button></div>'
   +tbl(["类型","原因",""],g.reasons.map(function(x,i){return row([esc(x.type),esc(x.text),del("reasons",i)])}).join(""));
 }else if(tab2==="mode"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+["正餐","快餐","酒吧","茶饮","火锅","烧烤","烘焙","零售"].map(function(m){
   return '<button class="btn big'+(c.mode===m?" pri":"")+'" data-gap2act="mode" data-v="'+m+'">'+m+'模式</button>'}).join("")+'</div>'
   +'<p>当前业态：<b>'+esc(c.mode)+'</b>（切换自动配开关：快餐开快速结账，酒吧开存酒计时，正餐开桌台预结）</p>';
 }else if(tab2==="round"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+[["none","不处理"],["down1","抹零到元"],["down01","抹零到角"],["round1","四舍五入到元"],["round01","四舍五入到角"]].map(function(m){
   return '<button class="btn big'+(c.rounding===m[0]?" pri":"")+'" data-gap2act="round" data-v="'+m[0]+'">'+m[1]+'</button>'}).join("")+'</div>';
 }else if(tab2==="credit"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-cr-phone","手机号")
   +'<button class="btn pri" data-gap2act="credit" data-v="2">就餐+2</button><button class="btn" data-gap2act="credit" data-v="-2">过号-2</button></div>'
   +tbl(["手机号","信用值","取号限制"],Object.keys(g.credit).map(function(p){
    return row([esc(p),g.credit[p],g.credit[p]<=0?"只能现场取号":"可远程取号"])}).join(""));
 }else if(tab2==="split"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-td-dish","菜品")+inp("g2-td-from","原桌")+inp("g2-td-to","转到桌")
   +'<button class="btn pri" data-gap2act="add" data-k="transferDish">登记转菜</button></div>'
   +tbl(["菜品","原桌","转到","时间",""],g.transferDish.map(function(x,i){return row([esc(x.dish),esc(x.from),esc(x.to),esc(x.date),del("transferDish",i)])}).join(""));
 }else if(tab2==="cold"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-co-name","冷柜")+inp("g2-co-temp","温度℃","number")+inp("g2-co-by","记录人")
   +'<button class="btn pri" data-gap2act="add" data-k="cold">记温度</button></div>'
   +tbl(["时间","冷柜","温度","记录人",""],g.cold.map(function(x,i){
    return row([esc(x.date),esc(x.name),'<b style="color:'+(x.temp>8?"red":"inherit")+'">'+x.temp+'℃</b>',esc(x.by),del("cold",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-ma-item","腌制原料")+inp("g2-ma-hours","保质小时","number")
   +'<button class="btn pri" data-gap2act="add" data-k="marinate">记腌制</button></div>'
   +tbl(["腌制时间","原料","到期",""],g.marinate.map(function(x,i){return row([esc(x.date),esc(x.item),esc(x.exp),del("marinate",i)])}).join(""));
 }else if(tab2==="fixed"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-fx-dish","固价菜(不可改价可赠送)")
   +'<button class="btn pri" data-gap2act="add" data-k="fixedPrice">加固价菜</button></div>'
   +tbl(["固价菜",""],g.fixedPrice.map(function(x,i){return row([esc(x),del("fixedPrice",i)])}).join(""));
 }else if(tab2==="hot"){
  var sales={};
  (S.bills||[]).forEach(function(b){(b.items||[]).forEach(function(it){sales[it.name]=(sales[it.name]||0)+(+it.qty||1)})});
  var arr=Object.keys(sales).sort(function(a,b){return sales[b]-sales[a]}).slice(0,20);
  h+=tbl(["常点菜","销量"],arr.map(function(n){return row([esc(n),sales[n]])}).join(""));
 }else if(tab2==="mine"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +pickChecks("g2-my","我负责的桌号",(S.tables||[]).map(function(t){return t.name}),c.myTables,true)
   +'<button class="btn pri big" data-gap2act="mine-save">保存</button></div>';
 }
 var _out=h+"</div>";tab2=_savedTab;return _out;
}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-gap2act]");if(!el)return;
 e.stopPropagation();var act=el.getAttribute("data-gap2act"),g=G2(),today=new Date().toISOString().slice(0,10),now=new Date().toLocaleString("zh-CN",{hour12:false});
 if(act==="tab"){tab2=el.getAttribute("data-v");render();return}
 if(act==="del"){g[el.getAttribute("data-k")].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="warn-save"){g.cfg.perCapitaWarn=gn("g2-w-cap");g.cfg.seatFeeName=gv("g2-w-seat");
  g.cfg.reserveRemindH=Math.min(12,gn("g2-w-rh"));g.cfg.reserveKeepMin=Math.min(240,gn("g2-w-keep"));
  g.cfg.reserveConflictMin=Math.min(240,gn("g2-w-conf"));save();toast("已保存");return}
   +'</div>'
 if(act==="mode"){g.cfg.mode=el.getAttribute("data-v");
  S.settings=S.settings||{};
  if(g.cfg.mode==="快餐"){S.settings.quickPay=true}
  if(g.cfg.mode==="酒吧"){S.settings.wineStore=true;S.settings.timed=true}
  if(g.cfg.mode==="正餐"){S.settings.quickPay=false}
  save();render();toast(g.cfg.mode+"模式已切换");return}
 if(act==="round"){g.cfg.rounding=el.getAttribute("data-v");save();render();toast("零头处理已保存");return}
 if(act==="credit"){var p=gv("g2-cr-phone");if(!p)return toast("填手机号");
  g.credit[p]=Math.max(0,(g.credit[p]==null?10:g.credit[p])+(+el.getAttribute("data-v")));save();render();return}
 if(act==="mine-save"){g.cfg.myTables=gv("g2-my");save();toast("已保存");return}
 if(act==="blind-save"){var _bl=document.getElementById("g2-blind");
  g.cfg.blindShift=_bl?_bl.checked:!g.cfg.blindShift;save();
  toast(g.cfg.blindShift?"盲交已保存：交班只输现金不显明细":"盲交已保存：已关闭盲交");return}
 if(act==="add"){var k=el.getAttribute("data-k"),rec={date:now};
  if(k==="mustOrder")rec={area:gv("g2-m-area"),per:gv("g2-m-per"),dish:gv("g2-m-dish")};
  else if(k==="banquet")rec={price:gn("g2-b-price"),dishes:gv("g2-b-dishes")};
  else if(k==="locks")rec={table:gv("g2-l-table"),by:gv("g2-l-by"),date:now};
  else if(k==="codes")rec={code:gv("g2-c-code"),dish:gv("g2-c-dish"),price:gn("g2-c-price")};
  else if(k==="shopCards")rec={name:gv("g2-s-name"),amt:gn("g2-s-amt"),cat:gv("g2-s-cat"),disc:gn("g2-s-disc")};
  else if(k==="giftPacks")rec={name:gv("g2-g-name"),items:gv("g2-g-items")};
  else if(k==="reasons")rec={type:gv("g2-r-type"),text:gv("g2-r-text")};
  else if(k==="splitTables")rec={table:gv("g2-sp-table"),to:gv("g2-sp-to"),date:now};
  else if(k==="transferDish")rec={dish:gv("g2-td-dish"),from:gv("g2-td-from"),to:gv("g2-td-to"),date:now};
  else if(k==="cold")rec={name:gv("g2-co-name"),temp:gn("g2-co-temp"),by:gv("g2-co-by"),date:now};
  else if(k==="marinate"){var exp=new Date(Date.now()+gn("g2-ma-hours")*36e5);
   rec={item:gv("g2-ma-item"),date:now,exp:exp.toLocaleString("zh-CN",{hour12:false})}}
  else if(k==="fixedPrice"){g.fixedPrice.unshift(gv("g2-fx-dish"));save();render();return}
  else if(k==="freezeRecords"){if(!gv("g2-f-by"))return toast("填交班人");
   rec={date:today,by:gv("g2-f-by"),cash:gn("g2-f-cash"),scope:gv("g2-f-scope")||"仅当前收银员"}}
  g[k].unshift(rec);save();
  if(k==="freezeRecords"){var _fm=document.querySelector('[data-gap2act="add"][data-k="freezeRecords"]');
   if(_fm&&_fm.closest("#mask")){handoverModal();
    toast("冻结账目交班已保存："+rec.by+" · "+rec.cash);return}}
  render();toast("已登记");return}
},true);
var _g2Render=render;
render=function(){_g2Render();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={must:"store",warn:"reserve",lock:"",code:"marketing",card:"members",reason:"system",mode:"store",round:"system",credit:"call",split:"",cold:"stock",fixed:"store",hot:"",mine:""};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){if(view==="reserve"&&k==="warn"&&(window._resGroupOpen||"日常预订")!=="预订设置")return;
   if(view==="stock"&&k==="cold"&&window.stockCatNow&&stockCatNow()!=="库存管理")return;if(_map[k]===view&&!document.getElementById("gap2Panel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",html2([k]));else v.insertAdjacentHTML("beforeend",html2([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();
