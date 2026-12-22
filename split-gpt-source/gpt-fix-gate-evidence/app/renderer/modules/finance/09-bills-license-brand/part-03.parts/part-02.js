function rmDiagListHtml(){if(!RM.diagList)return "";
 if(!RM.diagList.length)return '<p class="muted">还没有发过诊断包</p>';
 return RM.diagList.map(function(d){
  return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)">'
   +"<span><b>"+esc(d.diag_no)+"</b> "+esc(new Date(d.created_at*1000).toLocaleString("zh-CN",{hour12:false}))+"</span>"
   +'<button class="btn" data-ract="diag-del" data-id="'+esc(d.id)+'">删除</button></div>'}).join("")}
function rmRemainText(){var s=Math.max(0,Math.round((RM.expiresAt-Date.now())/1000));
 return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2)}
function rmDiagPreview(){
 if(!cloudToken()){toast("先云端登录");return}
 var note=(document.getElementById("rmNote")||{}).value||"";
 var sel=document.getElementById("rmDisplaySel");if(sel)RM.diagDisplayId=sel.value;
 toast("正在截取整个桌面…");
 rmCaptureDesktop().then(function(f){RM.diagShot=f;rmDiagShowPreview(note,f)})
 .catch(function(e){
  if(String(e&&e.message)==="unsupported"){RM.diagShot=null;rmDiagShowPreview(note,null)}
  else toast("截图失败："+(e&&e.message||e))})}
function rmDiagShowPreview(note,f){
 var p=rmPayload(note);
 var rows=[["版本",p.app_version+(p.shell_version?" / 壳 "+p.shell_version:"")],
  ["平台",p.platform],["当前页面",p.view],
  ["桌台/菜品/账单/会员计数",p.modules.tables+"/"+p.modules.dishes+"/"+p.modules.bills+"/"+p.modules.members],
  ["打印机",p.modules.printers+" 台，在线 "+p.modules.printers_on],
  ["错误记录",p.errors.length+" 条（已脱敏）"],
  ["截图",f?("整桌面 "+f.w+"×"+f.h):"此设备不支持整屏截图，不附图"]];
 showModal("<h2>确认发送诊断包</h2>"
  +(f?'<img src="'+f.img+'" style="width:100%;border-radius:12px;border:1px solid var(--line)">'
      +'<p><b>截图包含整个桌面</b>，请先关掉不想给客服看的窗口。</p>'
     :'<p>此设备只能发送诊断包（不附桌面截图）。</p>')
  +rows.map(function(r){return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span class="muted">'+esc(r[0])+"</span><b>"+esc(String(r[1]))+"</b></div>"}).join("")
  +'<p class="muted">不含会员资料、密码、密钥。</p>'
  +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
  +'<button class="btn" data-ract="diag-retake">重新截图</button>'
  +'<button class="btn pri big" data-ract="diag-send">允许发送</button></div>',true);
 window._rmDiagNote=note}
function rmDiagSend(){
 var note=window._rmDiagNote||"";
 cloudReq("/api/diag/packages",{remote:true,method:"POST",
  body:{payload:rmPayload(note),screenshot:RM.diagShot?RM.diagShot.img:null,
   screenshot_note:RM.diagShot?"":"unsupported",device_id:cloudDeviceId()}})
 .then(function(d){RM.diagNo=d.diag_no;RM.diagShot=null;closeModal();
  rmLog("诊断包已发送 "+d.diag_no);toast("已发送，编号 "+d.diag_no);rmDiagLoad();render()})
 .catch(function(e){toast("发送失败："+e.message)})}
function rmDiagLoad(){if(!cloudToken())return;
 cloudReq("/api/diag/packages",{remote:true}).then(function(d){
  RM.diagList=d.packages||[];var el=document.getElementById("rmDiagList");
  if(el)el.innerHTML=rmDiagListHtml()}).catch(function(){})}
function rmShareConfirm(){
 if(!cloudToken()){toast("先云端登录");return}
 if(!rmCanShare()){toast("共享需老板账号授权，请找老板");return}
 if(Date.now()<RM.lockUntil){toast("紧急停止锁定中，稍后再开");return}
 RM.minutes=parseInt((document.getElementById("rmMinutes")||{}).value,10)||10;
 RM.intervalMs=parseInt((document.getElementById("rmInterval")||{}).value,10)||2500;
 RM.batchAllow=!!(document.getElementById("rmBatchAllow")||{}).checked;
 var sel=document.getElementById("rmDisplaySel");if(sel)RM.diagDisplayId=sel.value;
 showModal("<h2>开始共享桌面</h2><p>客服能看到<b>整个桌面</b>。共享中顶部常驻停止按钮。</p>"
  +'<p class="muted">观看和操作分开授权：开始共享只给看，操作要再单独点「允许客服操作」。</p>'
  +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
  +'<button class="btn pri big" data-ract="share-go">确认共享</button></div>')}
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
function __fsc103643(__fsL103642){
if(__fsL103642.on&&!RM.session){toast("先开始共享");return {__r:1,v:undefined};}
if(__fsL103642.on&&!rmIsPC()){toast("此设备不能被操作");return {__r:1,v:undefined};}
if(__fsL103642.on&&!rmCanShare()){toast("操作授权需老板账号");return {__r:1,v:undefined};}
__fsL103642.go=(function(){
  cloudReq("/api/remote/sessions/"+RM.session.id+"/control-allow",{remote:true,method:"POST",
   body:{allow:!!__fsL103642.on}}).then(function(){
   RM.control=!!__fsL103642.on;rmLog(__fsL103642.on?"已允许客服操作":"已停止客服操作（保留观看）");
   if(__fsL103642.on){RM.fail=0;if(RM.ctlTimer)clearInterval(RM.ctlTimer);
    RM.ctlTimer=setInterval(rmCtlPoll,350);rmCtlPoll()}
   else if(RM.ctlTimer&&!RM.batchAllow){clearInterval(RM.ctlTimer);RM.ctlTimer=null}
   rmTopBar();render()}).catch(function(e){toast("操作授权失败："+e.message)})});
}
function __fsc103644(__fsL103642){
if(__fsL103642.on){
  showModal("<h2>允许客服操作</h2><p>客服能移动鼠标、点击和输入文字。"
   +"请勿在共享时打开支付、密码页面。随时可点顶部「停止操作」或「紧急停止」（Ctrl+Alt+End）。</p>"
   +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
   +'<button class="btn pri big" data-ract="control-go">确认允许</button></div>');
  window._rmControlGo=function(){closeModal();
   dscjRemote.controlStart().then(__fsL103642.go).catch(function(e){toast("控制启动失败："+(e&&e.message||e))})};
 }else{
  if(window.dscjRemote&&dscjRemote.controlStop)dscjRemote.controlStop().catch(function(){});
  __fsL103642.go()}
}
function rmControlSet(on){var __fsL103642={__this:this,__args:arguments};__fsL103642.on=on;var __hs=[__fsc103643,__fsc103644];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103642);if(__o&&__o.__r)return __o.v}}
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
function __fsc103646(__fsL103645){
if(__fsL103645.c.type==="batch"){rmExecBatch(__fsL103645.c);return {__r:1,v:undefined};}
if(!RM.control||!window.dscjRemote)return {__r:1,v:undefined};
__fsL103645.pt=(rmNormToPx(__fsL103645.c.x||0,__fsL103645.c.y||0));
__fsL103645.cmd=({type:__fsL103645.c.type,px:__fsL103645.pt.px,py:__fsL103645.pt.py,dy:__fsL103645.c.dy||0});
if(__fsL103645.c.type==="key"){__fsL103645.cmd.vk=rmVk(__fsL103645.c.key||"");
  __fsL103645.cmd.mods=(__fsL103645.c.mods||[]).map(rmVk).filter(Boolean);
  if(!__fsL103645.cmd.vk)return {__r:1,v:undefined};}
}
function __fsc103647(__fsL103645){
if(__fsL103645.c.type==="text"){__fsL103645.cmd.text=String(__fsL103645.c.text||"").slice(0,500);if(!__fsL103645.cmd.text)return {__r:1,v:undefined};}
if(["move","click","dblclick","rclick","mclick","wheel","key","text"].indexOf(__fsL103645.c.type)<0)return {__r:1,v:undefined};
dscjRemote.controlSend(__fsL103645.cmd).catch(function(){});
if(__fsL103645.c.type!=="move")rmLog("客服操作："+__fsL103645.c.type+(__fsL103645.c.type==="text"?"（"+__fsL103645.cmd.text.length+" 字）":
   __fsL103645.c.type==="key"?" "+(__fsL103645.c.mods||[]).concat([__fsL103645.c.key]).join("+"):""))
}
function rmExecCmd(c){var __fsL103645={__this:this,__args:arguments};__fsL103645.c=c;var __hs=[__fsc103646,__fsc103647];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103645);if(__o&&__o.__r)return __o.v}}
function __fsc103649(__fsL103648){
__fsL103648.action=(__fsL103648.c.action);__fsL103648.params=(__fsL103648.c.params||{});__fsL103648.ok=(true);__fsL103648.msg=("已执行");
}
function __fsc103650(__fsL103648){
try{
  if(__fsL103648.action==="clear-cache"){
   if(window.caches)caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k)})});
  }else if(__fsL103648.action==="check-upgrade"||__fsL103648.action==="push-upgrade"){
   if(typeof checkUpgrade==="function")checkUpgrade(function(){});else{__fsL103648.ok=false;__fsL103648.msg="升级检查不可用"}
  }else if(__fsL103648.action==="restart-app"){__fsL103648.msg="即将重启软件";
   (async function(){try{await flushSaveDone()}catch(e){}
    setTimeout(function(){location.reload()},300)})();
  }else if(__fsL103648.action==="set-appearance"){
   __fsL103648.allow=({primary:1,accent:1,radius:1,fontsize:1});
   Object.keys(__fsL103648.params).forEach(function(k){if(__fsL103648.allow[k])S.theme[k]=__fsL103648.params[k]});
   save();applyTheme();render();
  }else{__fsL103648.ok=false;__fsL103648.msg="不支持的指令"}
 }catch(e){__fsL103648.ok=false;__fsL103648.msg=String(e&&e.message||e).slice(0,120)}
rmLog("客服下发修复："+__fsL103648.action+" "+(__fsL103648.ok?"成功":"失败"));
toast("客服下发了修复："+__fsL103648.action);
}
function __fsc103651(__fsL103648){
if(RM.session)cloudReq("/api/remote/sessions/"+RM.session.id+"/batch-ack",
  {remote:true,method:"POST",body:{seq:__fsL103648.c.seq,batch_id:__fsL103648.c.batch_id||"",ok:__fsL103648.ok,msg:__fsL103648.msg}}).catch(function(){})
}
function rmExecBatch(c){var __fsL103648={__this:this,__args:arguments};__fsL103648.c=c;var __hs=[__fsc103649,__fsc103650,__fsc103651];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103648);if(__o&&__o.__r)return __o.v}}
function __fsc103653(__fsL103652){
rmDiagPreview();
}
function __fsc103655(__fsL103652){
rmDiagSend();
}
function __fsc103657(__fsL103652){
closeModal();
rmDiagPreview()
}
function __fsc103659(__fsL103652){
closeModal();
}
function __fsc103661(__fsL103652){
if(__fsL103652.act==="diag-copy"){try{navigator.clipboard.writeText(RM.diagNo)}catch(e2){}toast("编号 "+RM.diagNo)}
 else if(__fsL103652.act==="diag-del"){__fsL103652.id=(__fsL103652.el.getAttribute("data-id"));
  cloudReq("/api/diag/packages/"+__fsL103652.id+"/delete",{remote:true,method:"POST",body:{}})
  .then(function(){toast("已删除");rmDiagLoad()}).catch(function(e2){toast("删除失败："+e2.message)})}
 else if(__fsL103652.act==="share-start")rmShareConfirm();
 else if(__fsL103652.act==="share-go")rmShareStart();
 else if(__fsL103652.act==="share-stop")rmStop("merchant");
 else if(__fsL103652.act==="emergency")rmEmergency();
 else if(__fsL103652.act==="control-on")rmControlSet(true);
 else if(__fsL103652.act==="control-go"){if(window._rmControlGo)window._rmControlGo()}
 else if(__fsL103652.act==="control-off")rmControlSet(false);
}
function __fsc103663(__fsL103652){
if(__fsL103652.act==="diag-cancel"){var __fso103660=__fsc103659(__fsL103652);if(__fso103660&&(__fso103660.__r||__fso103660.__b||__fso103660.__c))return __fso103660;}else{var __fso103662=__fsc103661(__fsL103652);if(__fso103662&&(__fso103662.__r||__fso103662.__b||__fso103662.__c))return __fso103662;}
}
function __fsc103665(__fsL103652){
if(__fsL103652.act==="diag-retake"){var __fso103658=__fsc103657(__fsL103652);if(__fso103658&&(__fso103658.__r||__fso103658.__b||__fso103658.__c))return __fso103658;}else{var __fso103664=__fsc103663(__fsL103652);if(__fso103664&&(__fso103664.__r||__fso103664.__b||__fso103664.__c))return __fso103664;}
}
function __fsc103667(__fsL103652){
if(__fsL103652.act==="diag-send"){var __fso103656=__fsc103655(__fsL103652);if(__fso103656&&(__fso103656.__r||__fso103656.__b||__fso103656.__c))return __fso103656;}else{var __fso103666=__fsc103665(__fsL103652);if(__fso103666&&(__fso103666.__r||__fso103666.__b||__fso103666.__c))return __fso103666;}
}
function __fsc103669(__fsL103652){
__fsL103652.el=(__fsL103652.e.target.closest&&__fsL103652.e.target.closest("[data-ract]"));
if(!__fsL103652.el)return {__r:1,v:undefined};
__fsL103652.act=(__fsL103652.el.getAttribute("data-ract"));
if(__fsL103652.act==="diag-preview"){var __fso103654=__fsc103653(__fsL103652);if(__fso103654&&(__fso103654.__r||__fso103654.__b||__fso103654.__c))return __fso103654;}else{var __fso103668=__fsc103667(__fsL103652);if(__fso103668&&(__fso103668.__r||__fso103668.__b||__fso103668.__c))return __fso103668;}
}
document.addEventListener("click",function (e){var __fsL103652={__this:this,__args:arguments};__fsL103652.e=e;var __hs=[__fsc103669];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103652);if(__o&&__o.__r)return __o.v}});
document.addEventListener("keydown",function(e){
 if(e.ctrlKey&&e.altKey&&(e.key==="End"||e.code==="End")){e.preventDefault();rmEmergency()}});
if(window.dscjRemote&&dscjRemote.onEmergency)dscjRemote.onEmergency(function(){rmEmergency()});
window.addEventListener("beforeunload",function(){
 if(RM.session&&navigator.sendBeacon){/* 关软件即停：尽力通知，服务端心跳超时兜底 */}});

