function rmShareStart(){
 closeModal();
 /* 先截一帧确认能采集，再建会话，避免建了会话没画面 */
 rmCaptureDesktop().then(function(f){
  return cloudReq("/api/remote/sessions",{remote:true,method:"POST",
   body:{mode:"frames",minutes:RM.minutes,control:false,batch_allowed:RM.batchAllow,
    display_id:RM.diagDisplayId,device_id:cloudDeviceId(),
    store_name:(S.store&&S.store.name)||"",platform:rmPayload("").platform,
    app_version:APP_VERSION}}).then(function(d){
   RM.session={id:d.session_id,diag_no:d.diag_no,nonce:d.control_nonce||""};
   RM.expiresAt=d.expires_at*1000;RM.startedAt=Date.now();RM.seq=0;RM.lastCtlSeq=0;
   RM.bytes=0;RM.fail=0;RM.control=false;
   rmLog("开始共享 "+d.diag_no+"（"+RM.minutes+" 分钟）");
   rmTopBar();rmSendFrame(f);
   if(RM.batchAllow)RM.ctlTimer=setInterval(rmCtlPoll,800);
   RM.frameTimer=setInterval(rmFrameTick,RM.intervalMs);
   RM.hbTimer=setInterval(rmHeartbeat,10000);
   RM.tickTimer=setInterval(rmTick,1000);
   render()})})
 .catch(function(e){var m=String(e&&e.message||e);
   var why=m==="unsupported"?"此设备只能发送诊断包，不能共享桌面"
    :/401|unauthorized|token/i.test(m)?"云端登录已过期，请重新云端登录后再共享"
    :/403|forbidden|role/i.test(m)?"当前账号无共享权限，需老板/门店账号"
    :/没拿到屏幕|capture|display/i.test(m)?"桌面捕获失败："+m+"（检查屏幕权限后重试）"
    :/fetch|network|timeout|HTTP 5/i.test(m)?"连不上远程服务器（国外网络慢）："+m+"，稍后再试"
    :"共享失败："+m;
   rmLog(why);toast(why)})}
function rmFrameTick(){if(!RM.session||RM.frameBusy)return;
 RM.frameBusy=true;
 rmCaptureDesktop().then(rmSendFrame)
 .catch(function(){RM.fail++;if(RM.fail>=3)rmStop("capture_fail")})
 .then(function(){RM.frameBusy=false})}
function rmSendFrame(f){if(!RM.session)return Promise.resolve();
 RM.seq++;RM.bytes+=Math.round(f.img.length*0.75);
 return cloudReq("/api/remote/sessions/"+RM.session.id+"/frame",{remote:true,method:"POST",
  body:{seq:RM.seq,img:f.img,w:f.w,h:f.h,ts:Date.now()}})
 .then(function(){RM.fail=0})
 .catch(function(e){RM.fail++;
  if(/expired|not_active|session/.test(String(e.message)))rmStopLocal("timeout");
  else if(RM.fail>=3)rmStop("disconnect")})}
function rmHeartbeat(){if(!RM.session)return;
 cloudReq("/api/remote/sessions/"+RM.session.id+"/heartbeat",{remote:true,method:"POST",body:{}})
 .then(function(d){if(d&&d.expires_at)RM.expiresAt=d.expires_at*1000;
  if(d&&d.stopped)rmStopLocal("admin")})
 .catch(function(){RM.fail++;if(RM.fail>=3)rmStop("disconnect")})}
function rmTick(){var el=document.getElementById("rmRemain");if(el)el.textContent=rmRemainText();
 var tb=document.getElementById("rmTopRemain");if(tb)tb.textContent=rmRemainText();
}
function rmTopBar(){
 var old=document.getElementById("rmTopBar");if(old)old.remove();
 if(!RM.session)return;
 var d=document.createElement("div");d.id="rmTopBar";
 d.style.cssText="position:fixed;top:0;left:0;right:0;z-index:2147483000;background:#141519;color:#f5ead2;"
  +"display:flex;gap:10px;align-items:center;justify-content:center;padding:8px 12px;"
  +"font-weight:700;box-shadow:0 2px 14px rgba(0,0,0,.4);flex-wrap:wrap";
 d.innerHTML="<span>正在共享桌面"
  +(RM.control?" · 客服可操作":" · 仅观看")+"</span>"
  +(RM.control?"<button data-ract='control-off' style='background:#d9b96f;border:0;border-radius:8px;padding:8px 16px;font-weight:800;cursor:pointer'>停止操作</button>":"")
  +"<button data-ract='share-stop' style='background:#d9b96f;border:0;border-radius:8px;padding:8px 16px;font-weight:800;cursor:pointer'>停止</button>"
  +"<button data-ract='emergency' style='background:#c0392b;color:#fff;border:0;border-radius:8px;padding:8px 18px;font-weight:900;cursor:pointer'>紧急停止</button>";
 document.body.appendChild(d)}
function rmStopLocal(reason){
 [RM.frameTimer,RM.hbTimer,RM.ctlTimer,RM.tickTimer].forEach(function(t){if(t)clearInterval(t)});
 RM.frameTimer=RM.hbTimer=RM.ctlTimer=RM.tickTimer=null;
 if(window.dscjRemote&&dscjRemote.controlStop)dscjRemote.controlStop().catch(function(){});
 var was=RM.session;RM.session=null;RM.control=false;
 var tb=document.getElementById("rmTopBar");if(tb)tb.remove();
 if(was)rmLog("共享已停止（"+reason+"）");
 if(view==="remote")render();
 return was}
function rmStop(reason){
 var was=RM.session;if(!was){rmStopLocal(reason);return}
 cloudReq("/api/remote/sessions/"+was.id+"/stop",{remote:true,method:"POST",
  body:{reason:reason||"merchant"}}).catch(function(){});
 rmStopLocal(reason||"merchant");toast("共享已停止")}
function rmEmergency(){
 RM.lockUntil=Date.now()+60000;
 rmStop("emergency");toast("已紧急停止，60 秒内不能重开")}
function rmControlSet(on){
 if(on&&!RM.session){toast("先开始共享");return}
 if(on&&!rmIsPC()){toast("此设备不能被操作");return}
 if(on&&!rmCanShare()){toast("操作授权需老板账号");return}
 var go=function(){
  cloudReq("/api/remote/sessions/"+RM.session.id+"/control-allow",{remote:true,method:"POST",
   body:{allow:!!on}}).then(function(){
   RM.control=!!on;rmLog(on?"已允许客服操作":"已停止客服操作（保留观看）");
   if(on){RM.fail=0;if(RM.ctlTimer)clearInterval(RM.ctlTimer);
    RM.ctlTimer=setInterval(rmCtlPoll,350);rmCtlPoll()}
   else if(RM.ctlTimer&&!RM.batchAllow){clearInterval(RM.ctlTimer);RM.ctlTimer=null}
   rmTopBar();render()}).catch(function(e){toast("操作授权失败："+e.message)})};
 if(on){
  showModal("<h2>允许客服操作</h2><p>客服能移动鼠标、点击和输入文字。"
   +"请勿在共享时打开支付、密码页面。随时可点顶部「停止操作」或「紧急停止」（Ctrl+Alt+End）。</p>"
   +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
   +'<button class="btn pri big" data-ract="control-go">确认允许</button></div>');
  window._rmControlGo=function(){closeModal();
   dscjRemote.controlStart().then(go).catch(function(e){toast("控制启动失败："+(e&&e.message||e))})};
 }else{
  if(window.dscjRemote&&dscjRemote.controlStop)dscjRemote.controlStop().catch(function(){});
  go()}}
var RM_VK={Enter:13,Escape:27,Esc:27,Tab:9,Backspace:8,Delete:46,Insert:45,Home:36,End:35,
 PageUp:33,PageDown:34,ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,
 " ":32,Space:32,Control:17,Alt:18,Shift:16,Meta:91,Win:91,CapsLock:20};
for(var _rmi=1;_rmi<=12;_rmi++)RM_VK["F"+_rmi]=111+_rmi;
function rmVk(key){if(RM_VK[key])return RM_VK[key];
 if(/^[a-zA-Z0-9]$/.test(key))return key.toUpperCase().charCodeAt(0);
 var p={";":186,"=":187,",":188,"-":189,".":190,"/":191,"`":192,"[":219,"\\":220,"]":221,"'":222};
 return p[key]||0}
function rmNormToPx(x,y,display){var d=display||RM.display||{bounds:{x:0,y:0,width:screen.width,height:screen.height},scaleFactor:1};
 var b=d.bounds,sf=d.scaleFactor||1;
 return{px:Math.round((b.x+Math.min(1,Math.max(0,x))*b.width)*sf),
        py:Math.round((b.y+Math.min(1,Math.max(0,y))*b.height)*sf)}}
function rmCtlPoll(){if(!RM.session||(!RM.control&&!RM.batchAllow))return;
 cloudReq("/api/remote/sessions/"+RM.session.id+"/control?since="+RM.lastCtlSeq,{remote:true})
 .then(function(d){RM.fail=0;
  (d.commands||[]).forEach(function(c){
   if(c.seq<=RM.lastCtlSeq)return;RM.lastCtlSeq=c.seq;rmExecCmd(c)})})
 .catch(function(){RM.fail++;
  if(RM.fail>=3&&RM.control){rmLog("连接中断，已自动停止操作");
   RM.control=false;if(RM.ctlTimer)clearInterval(RM.ctlTimer);RM.ctlTimer=null;
   if(window.dscjRemote)dscjRemote.controlStop().catch(function(){});
   rmTopBar();if(view==="remote")render();toast("连接中断，已自动停止操作")}})}
function rmExecCmd(c){
 if(c.type==="batch"){rmExecBatch(c);return}
 if(!RM.control||!window.dscjRemote)return;
 var pt=rmNormToPx(c.x||0,c.y||0);
 var cmd={type:c.type,px:pt.px,py:pt.py,dy:c.dy||0};
 if(c.type==="key"){cmd.vk=rmVk(c.key||"");
  cmd.mods=(c.mods||[]).map(rmVk).filter(Boolean);
  if(!cmd.vk)return}
 if(c.type==="text"){cmd.text=String(c.text||"").slice(0,500);if(!cmd.text)return}
 if(["move","click","dblclick","rclick","mclick","wheel","key","text"].indexOf(c.type)<0)return;
 dscjRemote.controlSend(cmd).catch(function(){});
 if(c.type!=="move")rmLog("客服操作："+c.type+(c.type==="text"?"（"+cmd.text.length+" 字）":
   c.type==="key"?" "+(c.mods||[]).concat([c.key]).join("+"):""))}
function rmExecBatch(c){ /* 白名单修复指令，逐家回执 */
 var action=c.action,params=c.params||{},ok=true,msg="已执行";
 try{
  if(action==="clear-cache"){
   if(window.caches)caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k)})});
  }else if(action==="check-upgrade"||action==="push-upgrade"){
   if(typeof checkUpgrade==="function")checkUpgrade(function(){});else{ok=false;msg="升级检查不可用"}
  }else if(action==="restart-app"){msg="即将重启软件";
   (async function(){try{await flushSaveDone()}catch(e){}
    setTimeout(function(){location.reload()},300)})();
  }else if(action==="set-appearance"){
   var allow={primary:1,accent:1,radius:1,fontsize:1};
   Object.keys(params).forEach(function(k){if(allow[k])S.theme[k]=params[k]});
   save();applyTheme();render();
  }else{ok=false;msg="不支持的指令"}
 }catch(e){ok=false;msg=String(e&&e.message||e).slice(0,120)}
 rmLog("客服下发修复："+action+" "+(ok?"成功":"失败"));
 toast("客服下发了修复："+action);
 if(RM.session)cloudReq("/api/remote/sessions/"+RM.session.id+"/batch-ack",
  {remote:true,method:"POST",body:{seq:c.seq,batch_id:c.batch_id||"",ok:ok,msg:msg}}).catch(function(){})}
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-ract]");if(!el)return;
 var act=el.getAttribute("data-ract");
 if(act==="diag-preview")rmDiagPreview();
 else if(act==="diag-send")rmDiagSend();
 else if(act==="diag-retake"){closeModal();rmDiagPreview()}
 else if(act==="diag-cancel")closeModal();
 else if(act==="diag-copy"){try{navigator.clipboard.writeText(RM.diagNo)}catch(e2){}toast("编号 "+RM.diagNo)}
 else if(act==="diag-del"){var id=el.getAttribute("data-id");
  cloudReq("/api/diag/packages/"+id+"/delete",{remote:true,method:"POST",body:{}})
  .then(function(){toast("已删除");rmDiagLoad()}).catch(function(e2){toast("删除失败："+e2.message)})}
 else if(act==="share-start")rmShareConfirm();
 else if(act==="share-go")rmShareStart();
 else if(act==="share-stop")rmStop("merchant");
 else if(act==="emergency")rmEmergency();
 else if(act==="control-on")rmControlSet(true);
 else if(act==="control-go"){if(window._rmControlGo)window._rmControlGo()}
 else if(act==="control-off")rmControlSet(false);
});
document.addEventListener("keydown",function(e){
 if(e.ctrlKey&&e.altKey&&(e.key==="End"||e.code==="End")){e.preventDefault();rmEmergency()}});
if(window.dscjRemote&&dscjRemote.onEmergency)dscjRemote.onEmergency(function(){rmEmergency()});
window.addEventListener("beforeunload",function(){
 if(RM.session&&navigator.sendBeacon){/* 关软件即停：尽力通知，服务端心跳超时兜底 */}});

