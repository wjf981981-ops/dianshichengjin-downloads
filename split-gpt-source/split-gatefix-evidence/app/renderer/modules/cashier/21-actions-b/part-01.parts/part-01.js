/* split-deep2: modules/cashier/21-actions-b.js 第2-737行 (part 1/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 21-actions-b.js：动作分发B(监控~会员)（原 index.html 54548-59165 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分1：监控模块动作（原 switch 内 monitor-* 分支原样搬出） */
function handleMonitorAct(act,el,id){
 switch(act){
 case "monitor-layout":
   window._monitorLayout=parseInt(el.getAttribute("data-v"),10)||4;
   S.settings.monitorLayout=window._monitorLayout;
   save();render();
   toast("宫格数量已保存："+window._monitorLayout+"画面");break;
 case "monitor-fullscreen":{
   var mg=$("#monitorGrid");
   if(mg&&mg.requestFullscreen)mg.requestFullscreen();
   else toast("这台设备不支持全屏");break}
 case "monitor-pick":window._cameraId=id;render();break;
 case "monitor-add":ensureCameras();window._cameraId="";render();
   toast("填摄像头品牌/IP/账号后保存");break;
 case "monitor-save":{ensureCameras();
   var mc=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   if(!mc){mc={id:uid("cam")};S.cameras.push(mc);window._cameraId=mc.id}
   mc.name=$("#mon-name").value.trim()||$("#mon-brand").value+"摄像头";
   mc.brand=$("#mon-brand").value;mc.place=$("#mon-place").value.trim();
   mc.ip=$("#mon-ip").value.trim();mc.account=$("#mon-account").value.trim();
   mc.serial=$("#mon-serial").value.trim();mc.auth=$("#mon-auth").value;
   mc.stream=$("#mon-stream").value.trim();
   mc.playback=$("#mon-playback").value.trim();
   log("监控对接","保存 "+mc.name+" "+mc.brand+" "+mc.ip+" "+mc.auth);
   save();render();toast("摄像头已保存，点测试连接验证");break}
 case "monitor-test":{ensureCameras();
   var tc=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   var tip=($("#mon-ip")||{}).value||(tc?tc.ip:"");
   var tstream=($("#mon-stream")||{}).value||(tc?tc.stream:"");
   window._monitorTest="正在测试连接…";render();
   if(tstream){
    var tv=document.createElement("video");
    var done=false;
    var finish=function(ok,msg){
     if(done)return;done=true;
     window._monitorTest=msg;render();toast(msg)};
    tv.onloadeddata=function(){finish(true,"连接成功：实时画面可播放")};
    tv.onerror=function(){finish(false,
     "连接失败：播放地址打不开，检查授权和 HLS 地址")};
    setTimeout(function(){finish(false,
     "连接超时：检查摄像头授权、网络和播放地址")},8000);
    tv.muted=true;tv.src=tstream;
   }else if(tip){
    fetch("http://"+tip+"/",{mode:"no-cors"})
     .then(function(){
      window._monitorTest="IP "+tip+" 有响应，正式播放还需平台授权的 HLS 地址";
      render();toast(window._monitorTest)})
     .catch(function(){
      window._monitorTest="IP "+tip+" 连不上，检查摄像头开机、网线/WiFi和 IP";
      render();toast(window._monitorTest)});
   }else{
    window._monitorTest="先填 IP 或播放地址再测试";render();
    toast(window._monitorTest)}
   break}
 case "monitor-scan":{
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
    ||typeof BarcodeDetector==="undefined"){
    toast("这台设备不支持扫码，手填序列号绑定");break}
   navigator.mediaDevices.getUserMedia({
    video:{facingMode:"environment"}}).then(function(stream){
    var vd=document.createElement("video");
    vd.srcObject=stream;vd.muted=true;vd.play();
    var det=new BarcodeDetector({formats:["qr_code"]});
    var tries=0;
    var iv=setInterval(function(){
     tries++;
     det.detect(vd).then(function(codes){
      if(codes.length){
       clearInterval(iv);
       stream.getTracks().forEach(function(tr){tr.stop()});
       var val=codes[0].rawValue||"";
       var si=$("#mon-serial");if(si)si.value=val;
       toast("扫码绑定成功，序列号已填入，保存即可")}
      else if(tries>60){
       clearInterval(iv);
       stream.getTracks().forEach(function(tr){tr.stop()});
       toast("没扫到码，对准摄像头二维码重试")}
     }).catch(function(){});
    },500);
    toast("对准摄像头二维码扫码绑定");
   }).catch(function(){toast("没拿到摄像头权限，允许后重试")});
   break}
 case "monitor-live":case "monitor-playback":{
   ensureCameras();
   var mc2=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   var mv=mc2?document.querySelector(
    '[data-cam-video="'+mc2.id+'"]'):null;
   var url=act==="monitor-live"?(mc2&&mc2.stream):(mc2&&mc2.playback);
   if(mv&&url){mv.src=url;mv.controls=true;mv.play();
    toast(act==="monitor-live"?"实时画面播放中":"回放播放中")}
   else toast(act==="monitor-live"
    ?"先完成摄像头授权并填实时画面地址":"先填回放地址");
   break}
 case "monitor-snapshot":{
   ensureCameras();
   var mc3=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   var mv2=mc3?document.querySelector(
    '[data-cam-video="'+mc3.id+'"]'):null;
   if(!mv2||!mv2.videoWidth){toast("实时画面出来后才能抓拍");break}
   try{
    var cv2=document.createElement("canvas");
    cv2.width=mv2.videoWidth;cv2.height=mv2.videoHeight;
    cv2.getContext("2d").drawImage(mv2,0,0);
    var data2=cv2.toDataURL("image/jpeg",0.82);
    S.cameraSnaps.unshift({id:uid("snap"),
     name:mc3.name,time:localToday()+" "+nowT(),data:data2});
    S.cameraSnaps=S.cameraSnaps.slice(0,30);
    var a2=document.createElement("a");
    a2.href=data2;a2.download="监控抓拍-"+nowT().replace(":","")+".jpg";a2.click();
    save();render();toast("抓拍已保存并下载");
   }catch(err){toast("抓拍失败，画面源不允许截图时请在平台里抓拍")}
   break}
 case "monitor-record":{
   ensureCameras();
   var mc4=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   var mv3=mc4?document.querySelector(
    '[data-cam-video="'+mc4.id+'"]'):null;
   if(!mv3||!mv3.captureStream||typeof MediaRecorder==="undefined"){
    toast("实时画面出来后才能录像");break}
   try{
    var rec2=new MediaRecorder(mv3.captureStream()),chunks2=[];
    window._monitorRecorder=rec2;window._monitorRec=mc4.id;
    rec2.ondataavailable=function(ev){
     if(ev.data.size)chunks2.push(ev.data)};
    rec2.onstop=function(){
     window._monitorRec="";window._monitorRecorder=null;
     var blob2=new Blob(chunks2,{type:rec2.mimeType||"video/webm"});
     var a3=document.createElement("a");
     a3.href=URL.createObjectURL(blob2);
     a3.download="监控录像-"+nowT().replace(":","")+".webm";a3.click();
     if(!Array.isArray(S.cameraRecords))S.cameraRecords=[];
     S.cameraRecords.unshift({id:uid("rec"),camera:mc4.name,
      time:localToday()+" "+nowT()});
     S.cameraRecords=S.cameraRecords.slice(0,50);
     save();render();toast("录像已保存并下载")};
    rec2.start();render();toast("正在录像，点停止录像结束");
   }catch(err){toast("录像失败，画面源不允许录制时请用平台录像")}
   break}
 case "monitor-record-stop":
   if(window._monitorRecorder)window._monitorRecorder.stop();
   break;
 case "monitor-intercom":{
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    toast("这台设备不支持对讲");break}
   navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    window._intercomStream=stream;window._intercomOn=true;render();
    toast("对讲已开麦，声音送到摄像头需平台对讲授权");
   }).catch(function(){toast("没拿到麦克风权限，允许后重试")});
   break}
 case "monitor-intercom-stop":
   if(window._intercomStream)
    window._intercomStream.getTracks().forEach(function(tr){tr.stop()});
   window._intercomStream=null;window._intercomOn=false;render();
   toast("对讲已结束");break;
 case "monitor-alarm":{
   ensureCameras();
   var mc5=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   if(!Array.isArray(S.cameraAlarms))S.cameraAlarms=[];
   S.cameraAlarms.unshift({id:uid("alarm"),
    camera:mc5?mc5.name:"监控",type:"手动报警",
    time:localToday()+" "+nowT()});
   S.cameraAlarms=S.cameraAlarms.slice(0,100);
   log("监控报警",mc5?mc5.name:"监控");
   playClickSound("pay");clickVibrate("pay");
   save();render();toast("报警已记录");break}
 case "monitor-page":
   window._monitorPage=Math.max(0,(window._monitorPage||0)
    +parseInt(el.getAttribute("data-d"),10));
   render();break;
 }
}
/* 巨型事件分发拆分：品牌模块动作（原 switch 内 brand- 分支原样搬出） */
function handleBrandAct(act,el,id){
 switch(act){
  case "brand-admin-login":{var has=!!(S.settings&&S.settings.adminPassHash);
     showModal('<h2>管理员登录</h2><p class="muted">'+(has?'输入管理员密码解锁系统品牌设置。':'首次解锁：设置管理员密码，以后改品牌要输这个密码。')+'</p>'
      +'<label class="f"><span>管理员密码</span><input id="brand-admin-pass" type="password"></label>'
      +'<div class="row"><button class="btn pri big" data-act="brand-admin-confirm">解锁</button>'
      +'<button class="btn big" data-act="close">取消</button></div>');break}
  case "brand-admin-confirm":{var pw=($("#brand-admin-pass")||{}).value||"";
     if(pw.length<4){toast("密码至少4位");break}
     var hh=0;for(var ci=0;ci<pw.length;ci++)hh=((hh<<5)-hh+pw.charCodeAt(ci))|0;
     if(!S.settings)S.settings={};
     if(S.settings.adminPassHash&&S.settings.adminPassHash!==hh){toast("管理员密码不对");break}
     S.settings.adminPassHash=hh;_brandUnlocked=true;save();closeModal();render();toast("管理员已解锁");break}
  case "brand-admin-lock":_brandUnlocked=false;render();toast("已锁定");break;
 case "brand-style":applyBrandStyle(el.getAttribute("data-v"));break;
 case "brand-save":{
   var _bname=$("#br-name").value.trim()||S.store.name;
   S.brand=Object.assign({},S.brand||{},{name:_bname,font:$("#br-font").value,nameSize:parseInt(($("#br-name-size")||{}).value,10)||27,nameColor:((S.brand&&S.brand.nameColor)||(($("#br-name-color")||{}).value!=="#b98a45"))?(($("#br-name-color")||{}).value||""):""});
   syncBrandStoreName(_bname);
   applyBrand();save();render();toast("店名和字体已保存，全界面同步");break}
 case "brand-name-reset":{if(!S.brand)S.brand={name:"",font:"serif"};S.brand.nameColor="";S.brand.nameSize=27;S.brand.textTpl="none";S.brand.textAnim="none";applyBrand();save();render();toast("左上角店名已恢复鎏金");break}
 case "brand-logo-clear":S.store.logo="";save();render();toast("店标已去掉");break;
 case "brand-archive-save":{
   var _ba=brandArchiveCreate(($("#ba-note")||{}).value||"");
   brandArchiveUpgradeCheck(true);render();
   toast("已归档「"+(_ba.brandName||"品牌")+"」定制参数 "+_ba.customCount+" 项");break}
 case "brand-archive-check":{
   if(!brandArchiveEnsure().length){toast("先保存一份归档再检测");break}
   var _rep=brandArchiveUpgradeCheck(true);render();
   toast(_rep&&(_rep.high||_rep.mid)
    ?"检测出 "+(_rep.high+_rep.mid)+" 处冲突，新增参数 "+_rep.low+" 项"
    :"无冲突，新增参数 "+(_rep?_rep.low:0)+" 项");break}
 case "brand-archive-apply":{
   var _aa=brandArchiveById(el.getAttribute("data-v"));
   if(!_aa){toast("归档不存在");break}
   if(!confirm("应用「"+(_aa.brandName||"品牌")+"」归档？当前个性参数会被归档覆盖"))break;
   brandArchiveApply(_aa.id);toast("已应用归档");break}
 case "brand-archive-export":{
   var _ae=brandArchiveById(el.getAttribute("data-v"));
   if(!_ae){toast("归档不存在");break}
   download("定制品牌归档-"+(_ae.brandName||"品牌")+"-"+(_ae.appVersion||"")+".json",
    JSON.stringify({type:"dianshichengjin-brand-archive",archive:_ae},null,2),
    "application/json");toast("归档已导出");break}
 case "brand-archive-del":{
   var _ad=brandArchiveById(el.getAttribute("data-v"));
   if(!_ad)break;
   if(!confirm("删除「"+(_ad.brandName||"品牌")+"」归档？"))break;
   S.brandArchives=brandArchiveEnsure().filter(function(a){return a.id!==_ad.id});
   save();render();toast("归档已删除");break}
 }
}
/* 巨型事件分发拆分：语音模块动作（原 switch 内 voice 分支原样搬出） */
function handleVoiceAct(act,el,id,ctx){
 switch(act){
 case "voice":voiceOrder(ctx||"table");break;
 case "voice-fast":voiceOrder("fast");break;
 case "voice-start":voiceStart();break;
 case "voice-close":voiceStop();closeModal();render();break;
 case "voice-example":{var vt=$("#voice-text");vt.value=el.getAttribute("data-t");
   var vh=document.getElementById("voiceHeard");if(vh)vh.textContent=vt.value;
   voiceHandleText(vt.value);break}
 case "voice-text-add":{var vtxt=$("#voice-text").value.trim();
   if(!vtxt){voiceSetStatus("先说话或打字输入菜名，再点识别加入清单",false);break}
   voiceHandleText(vtxt);break}
 case "voice-suggest":voiceHandleText(el.getAttribute("data-t"));break;
 case "voice-clear":voiceDraft=[];voiceBlocked=[];voiceSuggest=[];
   voiceRenderDraft();voiceSetStatus("已清空清单",!!voiceRec);break;
 case "voice-draft-qty":{var vdi=parseInt(el.getAttribute("data-i"),10);
   if(voiceDraft[vdi]){voiceDraft[vdi].qty+=parseInt(el.getAttribute("data-d"),10);
    if(voiceDraft[vdi].qty<=0)voiceDraft.splice(vdi,1)}
   voiceRenderDraft();break}
 case "voice-draft-del":voiceDraft.splice(parseInt(el.getAttribute("data-i"),10),1);
   voiceRenderDraft();break;
 case "voice-confirm":voiceConfirm(false);break;
 case "voice-confirm-send":voiceConfirm(true);break;
 case "voice-type-pick":{
   var vc9=ensureVoiceCfg();vc9.type="meadow";
   vc9.systemVoiceURI="";vc9.systemVoiceName="";vc9.systemVoiceLang="";vc9.lang="zh-CN";
   save();render();speak(voicePreviewText(),true);
   toast("音色："+voiceTypeName(vc9.type));break}
 case "voice-rec-start":startVoiceRecording(el.getAttribute("data-prefix")||"vc");break;
 case "voice-rec-stop":stopVoiceRecording();break;
 case "voice-rec-play":{var vr1=voiceRecordings().filter(function(r){return r.id===id})[0];
   if(vr1){speakStop();playVoiceRecording(vr1,function(){toast("这条录音播放失败")})}break}
 case "voice-rec-active":{var vr2=voiceRecordings().filter(function(r){return r.id===id})[0];
   if(vr2){ensureVoiceCfg().activeRecordingId=vr2.id;vr2.enabled=true;save();
    if(document.getElementById("voicePanel"))aiServiceModal();else render();
    toast("已设为小助手音色："+vr2.name);speakStop();playVoiceRecording(vr2)}break}
 case "voice-rec-del":{var vv=ensureVoiceCfg();
   vv.recordings=voiceRecordings().filter(function(r){return r.id!==id});
   if(vv.activeRecordingId===id)vv.activeRecordingId="";
   save();if(document.getElementById("voicePanel"))aiServiceModal();else render();
   toast("录音已删除");break}
 case "voice-save":{var vc=ensureVoiceCfg();vc.on=$("#vc-on").checked;vc.type="meadow";
   vc.volume=parseFloat($("#vc-vol").value);
   vc.rate=parseFloat($("#vc-rate").value);
   if($("#vc-pitch"))vc.pitch=parseFloat($("#vc-pitch").value)||1;
   ["pay","scan","waiter","call","reserve","stock","print"].forEach(function(k){var el2=$("#vc-ev-"+k);if(el2)vc.events[k]=el2.checked});
   var cc2=voiceCallCfg();
   if($("#vc-callbtn-on"))cc2.showBtnByMode[S.store.mode]=$("#vc-callbtn-on").checked;
   if($("#vc-callqr-on"))cc2.on=$("#vc-callqr-on").checked;
   if($("#vc-print-qr"))cc2.printQr=$("#vc-print-qr").checked;
   if($("#vc-read-customer"))cc2.readCustomer=$("#vc-read-customer").checked;
   if($("#vc-call-phone"))cc2.phone=$("#vc-call-phone").value;
   if($("#vc-call-template"))cc2.template=$("#vc-call-template").value.trim()||cc2.template;
   if($("#vc-table-template"))cc2.templateTable=$("#vc-table-template").value.trim()||cc2.templateTable;
   save();render();toast("语音播报设置已保存");break}
 case "voice-call-preview":{var cc3=voiceCallCfg();
   if($("#vc-read-customer"))cc3.readCustomer=$("#vc-read-customer").checked;
   if($("#vc-call-phone"))cc3.phone=$("#vc-call-phone").value;
   if($("#vc-call-template"))cc3.template=$("#vc-call-template").value.trim()||cc3.template;
   var sample=callSpeakText({num:8,name:"张先生",phone:"13800008888",
    items:"回锅肉 x1、米饭 x2"})||"请8号顾客取餐";
   speak(sample,true);toast("试听："+sample);save();break}
 case "voice-preview":{var vc2=ensureVoiceCfg();
   vc2.type="meadow";
   vc2.volume=parseFloat($("#vc-vol").value);vc2.rate=parseFloat($("#vc-rate").value);
   if($("#vc-pitch"))vc2.pitch=parseFloat($("#vc-pitch").value)||1;
   speak(voicePreviewText(),true);save();break}
 }
}
/* 巨型事件分发拆分：打印模块动作（原 switch 内 print- 分支原样搬出） */
