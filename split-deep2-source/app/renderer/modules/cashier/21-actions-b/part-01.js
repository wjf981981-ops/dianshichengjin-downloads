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
function handlePrintAct(act,el,id,t){
 switch(act){
 case "print-query":{if(!t)break;var qj=enqueuePrint("查询单 "+tableLabel(t),guestTicketText(t,"query"),"前台",t.area||"",{ticketType:"query"});toast(qj&&qj.printerName&&qj.printerName!=="无打印机"?"查询单已送打印机（"+qj.printerName+"）":"查询单没找到本区域打印机，已进补打队列，不串打其他楼层");break}
  case "print-bill":case "print-guest":case "print-consume":{
   if(t)syncPerPersonFees(t);
   var gtype=act==="print-guest"?"guest"
    :act==="print-consume"?"consume":"prebill";
   var gtitle=ticketLabel(gtype).split("/")[0];
   showModal("<h2>"+gtitle+"</h2>"
    +receiptHtml(guestTicketText(t,gtype),gtype)
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn teal" data-act="print-guest-do" data-v="'
    +gtype+'">打印'+gtitle+"</button></div>");renderQrs();break}
 case "print-guest-do":{var gtype2=el.getAttribute("data-v")||"prebill";
   enqueuePrint(ticketLabel(gtype2).split("/")[0]+" "+(t?tableLabel(t):""),
    guestTicketText(t,gtype2),"前台",t?t.area:"",{ticketType:gtype2});
   if(gtype2==="prebill"&&t){t.prebillAt=nowT();t.prebillSig=orderSig(t.order)}
   closeModal();render();
   toast((t?tableLabel(t)+" ":"")+ticketLabel(gtype2).split("/")[0]
    +"已送打印机"+(gtype2==="prebill"?"，桌台变色提醒结账":""));break}
 case "print-now":{
   /* 用单据原始文本重打，不取预览 DOM textContent（会把店名/页脚/二维码说明粘连重复） */
   enqueuePrint("结账单重打",_printNowText||"","前台",t?t.area:"",
    {ticketType:"bill",reprint:true,keepKind:true,
     printerId:window._reprintPrinterId||undefined});break}
 case "print-retry":{var pj=S.printQueue.filter(function(j){return j.id===id})[0];
   if(pj&&pj.status==="done"){toast("这单已打印成功，不重复打");break}
   if(pj){closeModal();processPrintJob(pj,true);render()}break}
 case "print-cancel":{var cj=S.printQueue.filter(function(j){return j.id===id})[0];
   if(cj){cj.cancelled=true;cj.status="cancelled"}
   S.printQueue=S.printQueue.filter(function(j){return j.id!==id});
   if(cj){var crec=printRecordOf(cj);crec.status="已取消";crec.updatedAt=printRecTime()}
   log("取消打印任务",cj?cj.title:id);save();render();toast("打印任务已取消，记录已标已取消");break}
 case "print-queue-go":closeModal();view="printers";render();break;
 case "print-rec-filter":printRecF=el.getAttribute("data-v")||"全部";render();
   var prc=document.getElementById("printRecordsCard");
   if(prc)prc.scrollIntoView({block:"start"});break;
 case "print-rec-view":{ensurePrintRecords();
   var vr=S.printRecords.filter(function(r){return r.id===id})[0];if(!vr)break;
   showModal("<h2>"+esc(vr.title)+" "+printRecBadge(vr.status)+"</h2>"
    +'<p class="muted">'+esc(vr.createdAt||"")+" · "+esc(vr.printerName||"")
    +((vr.kind||vr.area)?" · "+esc([vr.kind,vr.area].filter(Boolean).join(" · ")):"")
    +(vr.retries?" · 重试 "+vr.retries+" 次":"")
    +(vr.lastError?" · "+esc(vr.lastError):"")+"</p>"
    +receiptHtml(vr.content||"（这条是旧故障回填的记录，没有保存单据内容）")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn teal big" data-act="print-rec-reprint" data-id="'+vr.id+'">重打这一单</button></div>',true);
   break}
 case "print-rec-reprint":{ensurePrintRecords();
   var rr2=S.printRecords.filter(function(r){return r.id===id})[0];if(!rr2)break;
   closeModal();
   var _rc=rr2.content||rr2.title;
   if(_rc.indexOf("【补打")<0)_rc="【补打 "+printRecTime()+"】\n"+_rc;
   var _rj2=enqueuePrint(rr2.title+"（补打）",_rc,rr2.kind||"前台",rr2.area||"",
    {printerId:rr2.printerId||undefined,cat:rr2.cat||undefined,
     ticketType:rr2.ticketType||undefined,copies:rr2.copies||1,
     drawer:rr2.drawer,keepKind:true,reprint:true});
   log("补打",rr2.title+" → "+(_rj2?_rj2.printerName:"")
    +(rr2.cat?" · 档口 "+rr2.cat:""));
   toast("补打已送打印机（"+(_rj2?_rj2.printerName:"无打印机")+"）"
    +(rr2.cat?"，档口 "+rr2.cat:""));
   if(view==="printers")render();break}
 case "print-rec-del":ensurePrintRecords();
   S.printRecords=S.printRecords.filter(function(r){return r.id!==id});
   save();render();toast("打印记录已删除");break;
 case "print-rec-clear":ensurePrintRecords();
   S.printRecords=S.printRecords.filter(function(r){return r.status==="失败待补打"});
   save();render();toast("打印记录已清空，失败待补打的保留");break;
 case "print-rec-export":{ensurePrintRecords();
   var csv="时间,单据,类型,区域,打印机,状态,重试次数,故障,完成时间\n"
    +S.printRecords.map(function(r){
      return [r.createdAt,r.title,r.kind,r.area,r.printerName,r.status,
       r.retries||0,r.lastError||"",r.doneAt||""].map(function(x){
        return csvCell(x)}).join(",")}).join("\n");
   impDownloadXlsxFromCsv(csv,"打印记录-"+today()+".xlsx");
   toast("打印记录已导出 "+S.printRecords.length+" 条");break}
 case "print-fault-modal-close":{
   window._pfDismiss=(S.printQueue||[]).filter(function(j){
    return j.status==="failed"||j.status==="queued"}).length;
   stopPrintFaultVoice();closeModal();renderNav();break}
 case "print-alert-close":{
   window._pfDismiss=(S.printQueue||[]).filter(function(j){
    return j.status==="failed"||j.status==="queued"}).length;
   stopPrintFaultVoice();
   renderNav();break}
 case "print-fault-alert-save":{
   if(!S.settings)S.settings={};
   S.settings.printFaultAlert=!!($("#pf-alert-on")||{}).checked;
   if(S.settings.printFaultAlert)window._pfDismiss=null;
   else stopPrintFaultVoice();
   save();render();toast(S.settings.printFaultAlert
    ?"打印故障提示已打开":"打印故障提示已关闭");break}
 case "print-agent-save":{var pc=ensurePrintCfg();
   pc.agentUrl=$("#pa-url").value.trim().replace(/\/+$/,"");
   pc.agentToken=$("#pa-token").value.trim();
   log("打印通道","打印助手 "+pc.agentUrl);save();render();
   toast("打印通道已保存，网口打印机走打印助手 "+pc.agentUrl);break}
 case "print-agent-test":{var pc2=ensurePrintCfg();
   pc2.agentUrl=$("#pa-url").value.trim().replace(/\/+$/,"");
   pc2.agentToken=$("#pa-token").value.trim();save();
   var pam=$("#pa-msg");if(pam)pam.textContent="正在连接打印助手…";
   (function(url,token){
    var ctrl=window.AbortController?new AbortController():null;
    var timer=setTimeout(function(){if(ctrl)ctrl.abort()},4000);
    var hd={};if(token)hd["X-Print-Token"]=token;
    fetch(url+"/ping",{headers:hd,signal:ctrl?ctrl.signal:undefined})
    .then(function(r){clearTimeout(timer);
     var msg=r.ok?"打印助手已连通（"+url+"），网口打印机可以真打印"
      :"打印助手有响应但返回 HTTP "+r.status+"，检查助手版本";
     var el3=$("#pa-msg");if(el3)el3.textContent=msg;toast(msg)})
    .catch(function(){clearTimeout(timer);
     var msg="打印没成功，单子已留着，检查打印机后补打"
      +"或把打印机改成 USB直连 / Windows驱动";
     var el3=$("#pa-msg");if(el3)el3.textContent=msg;toast(msg)});
   })(pc2.agentUrl,pc2.agentToken);
   break}
 case "print-agent-token-copy":{
   printAgentTokenFetch().then(function(tok){
    if(!tok){toast("没读到令牌：令牌只在电脑版里有，网页版没有");return}
    var el=document.getElementById("ps-agent-token");if(el)el.value=tok;
    hqCopy(tok,"打印助手令牌已复制")});break}
 case "print-agent-token-refresh":{
   window._printAgentToken="";window._printAgentTokenAsked=0;
   printAgentTokenFetch().then(function(tok){
    var el=document.getElementById("ps-agent-token");
    if(el)el.value=tok||"电脑版才有令牌（网页版没有）";
    var cp=document.getElementById("ps-agent-token-copy");
    if(cp)cp.disabled=!tok;
    toast(tok?"打印助手令牌已读取":"没读到令牌：令牌只在电脑版里有")});break}
 case "print-settings-save":{
   var ps9=ensurePrintSettings();
   ps9.defaultFront=$("#ps-default-front").value;
   ps9.defaultKitchen=$("#ps-default-kitchen").value;
   ps9.backupFront=$("#ps-backup-front").value;
   ps9.backupKitchen=$("#ps-backup-kitchen").value;
   ps9.retrySec=Math.max(5,parseInt($("#ps-retry-sec").value,10)||30);
   ps9.maxRetries=Math.max(0,parseInt($("#ps-max-retries").value,10)||0);
   ps9.recordKeep=Math.max(50,parseInt($("#ps-record-keep").value,10)||300);
   ps9.printDelaySec=Math.max(0,parseInt($("#ps-delay").value,10)||0);
   ps9.heartbeatSec=Math.max(10,parseInt($("#ps-heartbeat").value,10)||60);
   ps9.labelW=Math.max(20,parseInt($("#ps-label-w").value,10)||40);
   ps9.labelH=Math.max(15,parseInt($("#ps-label-h").value,10)||30);
   ps9.autoRetry=$("#ps-auto-retry").checked;
   ps9.failover=$("#ps-failover").checked;
   ps9.faultVoice=$("#ps-fault-voice").checked;
   ps9.faultModal=$("#ps-fault-modal").checked;
   ps9.splitKitchen=$("#ps-split-kitchen").checked;
   ps9.autoReconnect=$("#ps-auto-reconnect").checked;
   ps9.mobilePrint=$("#ps-mobile").checked;
   ps9.cloudPrintUrl=$("#ps-cloud-url").value.trim();
   ps9.cloudPrintToken=$("#ps-cloud-token").value.trim();
   log("打印设置","保存打印设置 重试"+ps9.retrySec+"秒/"+ps9.maxRetries+"次");
   save();render();toast("打印设置已保存");break}
 }
}
/* 巨型事件分发拆分：桌码模块动作（原 switch 内 tq- 分支原样搬出） */
function handleTqAct(act,el,id){
 switch(act){
 case "tq-jump":{
   var tj=document.getElementById("tqSection");
   if(tj)tj.scrollIntoView({block:"start",behavior:"smooth"});
   else{view="miniapp";render();setTimeout(function(){var tj3=document.getElementById("tqSection");if(tj3)tj3.scrollIntoView({block:"start",behavior:"smooth"})},80)}break}
 case "tq-jump-close":closeModal();
   if(view!=="miniapp"){view="miniapp";render()}
   setTimeout(function(){var tj2=document.getElementById("tqSection");
    if(tj2)tj2.scrollIntoView({block:"start",behavior:"smooth"})},80);break;
 case "tq-save":tqReadInputs();tqRerender();
   toast(tableQrBase()?"桌码设置已保存":"已保存，未填点餐链接");break;
 case "tq-verify":{
   cloudVerifyCode=String(($("#tq-verify-code")||{}).value||"").trim();
   if(typeof tqReadInputs==="function")tqReadInputs();
   if(!cloudVerifyCode){cloudVerifyOk=null;cloudVerifyMsg="先填桌码";
    tqRerender();toast("先填桌码");break}
   if(!cloudToken()){cloudVerifyOk=false;cloudVerifyMsg="先云端登录再验桌码";
    tqRerender();toast("先云端登录再验桌码");break}
   cloudVerifyOk=null;cloudVerifyMsg="正在验桌码…";tqRerender();
   cloudReq("/api/table-qr/verify",{relay:true,method:"POST",body:{code:cloudVerifyCode}})
   .then(function(d){
    if(d.ok){cloudVerifyOk=true;cloudVerifyMsg="桌码有效 ✓";tqRerender();
     toast("桌码有效")}
    else{cloudVerifyOk=false;
     cloudVerifyMsg="⚠ 假桌码报警：这张桌码不是本店的，不要用它点餐收款！";
     tqRerender();toast("⚠ 假桌码报警，不要用这张桌码点餐收款")}})
   .catch(function(){cloudVerifyOk=false;
    cloudVerifyMsg="云端连接失败，验不了桌码";tqRerender();
    toast("云端连接失败，验不了桌码")});
   break}
 case "tq-template":tqReadInputs();S.store.tableQr.template=id;tqRerender();
   toast("已换成「"+tqTpl()[1]+"」模板");break;
 case "tq-size":tqReadInputs();S.store.tableQr.size=id;tqRerender();break;
 case "tq-toggle":tqReadInputs();var tqk=el.getAttribute("data-k");
   S.store.tableQr[tqk]=!S.store.tableQr[tqk];tqRerender();break;
 case "tq-area":tqReadInputs();tqArea=el.getAttribute("data-a");tqRerender();break;
 case "tq-pick":tqReadInputs();tqMaterialize();tqPicked[id]=!tqPicked[id];tqRerender();break;
 case "tq-pick-all":tqReadInputs();
   if(tqArea==="全部")tqPicked=null;
   else{tqMaterialize();S.tables.forEach(function(x){if(x.area===tqArea)tqPicked[x.id]=true})}
   tqRerender();break;
 case "tq-pick-none":tqReadInputs();
   if(tqArea==="全部")tqPicked={};
   else{tqMaterialize();S.tables.forEach(function(x){if(x.area===tqArea)tqPicked[x.id]=false})}
   tqRerender();break;
 case "tq-generate":{tqReadInputs();var tqSel=tqSelected();
   if(!tqSel.length){toast("先选要生成桌码的桌台");break}
   tqGenerated=true;render();
   var tqSheet=document.getElementById("tqSheet");
   if(tqSheet)tqSheet.scrollIntoView({behavior:"smooth",block:"start"});
   log("批量生成桌码",tqSel.length+" 桌 · "+tqTpl()[1]);save();
   toast("已批量生成 "+tqSel.length+" 张桌码（"+tqTpl()[1]+"）"
    +(tableQrBase()?"":"，记得填扫码点餐链接再打印"));break}
 case "tq-print":tqReadInputs();tqGenerated=true;tqPrintMode=true;render();viewTop();break;
 case "tq-print-back":tqPrintMode=false;render();
   var tqBack=document.getElementById("tqSheet")||document.getElementById("tqSection");
   if(tqBack)tqBack.scrollIntoView({block:"start"});break;
 case "tq-export":{tqReadInputs();var tqRows=[["桌号","区域","桌型","人数","模板","桌码链接"]];
   tqSelected().forEach(function(x){tqRows.push([x.name,x.area,x.type,x.seats,tqTpl()[1],tableQrUrl(x)])});
   csvDownload(S.store.name+"-桌码清单.csv",tqRows);
   toast("桌码清单已导出");break}
 case "tq-member-toggle":{var tmc=S.store.tableQr;
   tmc.memberOn=!tmc.memberOn;render();
   toast(tmc.memberOn?"会员码已启用":"会员码已关闭");break}
 case "tq-member-template":S.store.tableQr.memberTemplate=id;render();break;
 case "tq-member-save":{var tms=S.store.tableQr;
   tms.memberTitle=(($("#tq-member-title")||{}).value||"").trim()||"扫码办会员";
   tms.memberSize=($("#tq-member-size")||{}).value||"standard";
   render();toast("会员码设置已保存");break}
 case "tq-member-download":tqMemberDownload();break;
 case "tq-member-print":{var tmp2=document.getElementById("tqMemberCard");
   if(tmp2){expandFoldAncestors(tmp2);tmp2.scrollIntoView({block:"center"});
    setTimeout(function(){window.print()},80)}break}
 }
}
/* 巨型事件分发拆分：快餐模块动作（原 switch 内 fast- 分支原样搬出） */
function handleFastAct(act,el,id){
 switch(act){
 case "fast-cat":{var _fv=el.getAttribute("data-c");fastCat=(fastCat===_fv?"":_fv);dishLimit=48;render();break}
 case "fast-search":fastQ=$("#fastSearch").value.trim();dishLimit=48;render();break;
 case "fast-checkout":checkoutModal(S.fastCart,"fast",fastLabel(),0);break;
 case "fast-pay":{
   if(!S.fastCart.length){toast("先点菜");break}
   var fpM=el.getAttribute("data-p");
   var fpOk=(fpM==="微信扫码"&&S.settings.payWechat!==false)
    ||(fpM==="支付宝"&&S.settings.payAlipay!==false)
    ||(fpM==="现金"&&S.settings.payCash!==false)
    ||(fpM==="刷卡"&&S.settings.payCard!==false);
   if(!fpOk){toast("这种支付方式已关闭");break}
   checkoutModal(S.fastCart,"fast",fastLabel(),0);co.method=fpM;coRecalc();
   $$("#co-pays .btn").forEach(function(b){b.classList.toggle("pri",b.getAttribute("data-p")===co.method)});
   toast("快捷支付："+co.method+"，确认收款出取餐号");break}
 case "fast-hold":
   if(!isRetailMode()&&(S.uiLang==="ko"||S.uiLang==="ja")&&ensureHabits().prepay){toast("先付费：请先结账，不能挂单");break}
   if(!S.fastCart.length){toast("订单是空的");break}
   S.holds.unshift({id:uid("h"),label:fastLabel()+"挂单 "+(S.seq.hold++),time:nowT(),items:S.fastCart,fast:true});
   S.fastCart=[];view="holds";render();toast(fastLabel()+"已挂单");break;
 case "fast-clear":S.fastCart=[];render();break;
 case "fast-cat-seed":{var _added=0;
   var _missing=FAST_CATS.filter(function(c){return S.cats.indexOf(c)<0});
   _added=_missing.length;
   S.cats=FAST_CATS.concat(S.cats.filter(function(c){return FAST_CATS.indexOf(c)<0}));
   if(!Array.isArray(S.comboCats))S.comboCats=["套餐"];
   if(S.comboCats.indexOf("人气套餐")<0)S.comboCats.push("人气套餐");
   if(_added&&typeof fastCat!=="undefined")
    fastCat="";
   save();render();toast(_added?("已套用快餐分类，新增 "+_added+" 个，原有分类没动"):"快餐分类已经齐了");break}
 case "fast-type":S.fastOrderType=el.dataset.t;save();render();break;
 case "fast-note":showModal("<h2>整单备注</h2>"+'<label class="f"><span>备注</span><input id="fast-note-in" value="'+esc(S.fastNote||"")+'" placeholder="少冰 / 打包分开装"></label><div class="row"><button class="btn grow" data-act="close">取消</button><button class="btn pri big grow" data-act="fast-note-save">保存备注</button></div>');break;
 case "fast-note-save":S.fastNote=($("#fast-note-in")||{}).value||"";save();closeModal();render();break;
 case "fast-quick-card":cardQueryId="";cardQueryMsg="";
   showModal("<h2>会员查卡</h2>"+memberCardQueryHtml()
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
   {var _cq=$("#cardq-input");if(_cq)_cq.focus()}break;
 case "fast-quick-coupon":ensureMarketingCfg();
   showModal("<h2>优惠券验券</h2>"
    +'<div class="row"><select id="tg-platform" aria-label="团购平台">'
    +(S.groupChannels||[]).filter(function(g){return g.on}).map(function(g){
      return "<option>"+esc(g.name)+"</option>"}).join("")
    +"<option>自有券</option></select>"
    +'<input id="tg-code" placeholder="券码：扫码枪扫这里或手动输" class="grow">'
    +'<input id="tg-amt" type="number" placeholder="抵扣金额" style="width:160px"></div>'
    +'<div class="row" style="margin-top:10px"><button class="btn teal big grow" data-act="verify-coupon2">验券核销</button>'
    +'<button class="btn teal big grow" data-act="coupon-scan-cam" data-ctx="marketing">扫码验券</button>'
    +'<button class="btn big grow" data-act="coupon-scan-gun" data-ctx="marketing">扫码枪验券</button></div>'
    +'<div id="tg-result" style="margin-top:10px"></div><div id="tg-scan"></div>'
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
   {var _tc=$("#tg-code");if(_tc)_tc.focus()}break;
 case "fast-call-open":_fastCallOpen=showFastCallBtn();render();break;
 case "fast-call-close":_fastCallOpen=false;render();break;
 }
}
/* 巨型事件分发拆分：菜品模块动作（原 switch 内 dish- 分支原样搬出） */
function handleDishAct(act,el,id){
 switch(act){
 case "dish-font-open":{
   if(!S.theme)S.theme={};
   var _df=parseInt(S.theme.dishFont,10)||17;
   var _dp=Math.min(32,Math.max(6,parseInt(S.theme.dishPad,10)||16));
   showModal('<h3 style="margin-top:0">菜单卡调节</h3>'
    +'<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap">'
    +'<div style="flex:1;min-width:240px">'
    +'<div class="row" style="align-items:center"><b>字号</b>'
    +'<input type="range" id="dish-font-range" min="12" max="28" step="1" value="'+_df+'" aria-label="菜单卡字号" style="flex:1;min-width:140px">'
    +'<input type="number" id="dish-font-num" min="12" max="28" step="1" value="'+_df+'" aria-label="菜单卡字号数字" style="width:80px"><span>px</span></div>'
    +'<div class="row" style="margin-top:14px"><button class="btn" data-act="font-size-step" data-v="-1">A− 减小</button>'
    +'<button class="btn" data-act="font-size-step" data-v="1">A＋ 加大</button></div>'
    +'<div class="row" style="align-items:center;margin-top:20px"><b>框内间距</b>'
    +'<input type="range" id="dish-pad-range" min="6" max="32" step="1" value="'+_dp+'" aria-label="菜单卡框内间距" style="flex:1;min-width:140px">'
    +'<input type="number" id="dish-pad-num" min="6" max="32" step="1" value="'+_dp+'" aria-label="菜单卡框内间距数字" style="width:80px"><span>px</span></div>'
    +'<div class="row" style="margin-top:14px"><button class="btn" data-act="dish-pad-step" data-v="-1">间距−</button>'
    +'<button class="btn" data-act="dish-pad-step" data-v="1">间距＋</button>'
    +'<button class="btn" data-act="dish-font-reset">恢复默认</button></div></div>'
    +'<div style="flex:none"><button type="button" class="dish" style="width:220px;cursor:default">'
    +'<b class="dish-name">锅包肉<span class="tag">招牌</span></b>'
    +'<span class="dish-meta">38.00 · 会员 34.00</span></button></div></div>'
    +'<div class="foot"><button class="btn pri big" data-act="close">完成</button></div>');
   break}
 case "dish-font-reset":{
   if(!S.theme)S.theme={};S.theme.dishFont=17;S.theme.dishPad=16;applyTheme();save();
   var _r=document.getElementById("dish-font-range"),_n=document.getElementById("dish-font-num");
   if(_r)_r.value=17;if(_n)_n.value=17;
   var _rp=document.getElementById("dish-pad-range"),_np=document.getElementById("dish-pad-num");
   if(_rp)_rp.value=16;if(_np)_np.value=16;toast("菜单卡字号 17 · 框内间距 16");break}
 case "dish-pad-step":{
   if(!S.theme)S.theme={};
   var _ps=Math.min(32,Math.max(6,(parseInt(S.theme.dishPad,10)||16)+(parseInt(el.getAttribute("data-v"),10)||0)));
   S.theme.dishPad=_ps;applyTheme();save();
   var _r3=document.getElementById("dish-pad-range"),_n3=document.getElementById("dish-pad-num");
   if(_r3)_r3.value=_ps;if(_n3)_n3.value=_ps;
   toast("菜单卡框内间距 "+_ps);break}
 case "dish-more":dishLimit+=48;render();break;
 case "dish-export":{var dRows=[["菜名","分类","价格","会员价","小份价","中份价","大份价","口味","做法","状态","单位","成本价","档口","条码"]];
   S.dishes.forEach(function(d){dRows.push([d.name,d.cat,d.price,d.member,
    d.specSmall||0,d.specMid||0,d.specLarge||0,d.taste||"",d.method||"",
    d.soldout?"沽清":"在售",d.unit||"份",d.cost||0,d.station||"",d.barcode||""])});
   csvDownload(S.store.name+"-菜品导出-"+today()+".csv",dRows);
   toast("菜品已导出 "+S.dishes.length+" 道");break}
 case "dish-template":
   csvDownload("菜品导入模板.csv",[["菜名","分类","价格","会员价","小份价","中份价","大份价","口味","做法","状态","单位","成本价","档口","条码"],
    ["招牌水煮鱼","招牌菜",88,79,0,0,0,"麻辣","水煮","在售","份",30,"热菜",""],
    ["清炒时蔬","素菜",18,16,12,18,24,"清淡","炒","在售","份",6,"热菜",""]]);
   toast("菜品导入模板已下载，照格式填好再导入");break;
 case "dish-add":dishEditModal(null);break;
 case "dish-edit":dishEditModal(dishById(id));break;
 case "dish-save":{var dn=$("#de-name").value.trim();if(!dn){toast("填菜名");break}
   if(dn.length>40){toast("菜名太长（"+dn.length+"字），最多40字，改短再保存");$("#de-name").focus();break}
   var _pf=[["#de-price","价格"],["#de-member","会员价"],["#de-cost","成本价"],
    ["#de-activity","活动价"],["#de-group","团购价"],["#de-spec-s","小份价"],
    ["#de-spec-m","中份价"],["#de-spec-l","大份价"],["#de-addon","加料费"],
    ["#de-pack","打包费"],["#de-weighed-member","称重会员价"]];
   var _badPf=null;
   for(var _pi=0;_pi<_pf.length;_pi++){var _pel=$(_pf[_pi][0]);
    if(_pel&&_pel.value.trim()!==""&&validPrice(_pel.value)==null){
     _badPf=[_pel,_pf[_pi][1]];break}}
   if(!_badPf)$$(".de-market-price").forEach(function(inp){
    if(!_badPf&&inp.value.trim()!==""&&validPrice(inp.value)==null)
     _badPf=[inp,"市别价"]});
   if(!_badPf){var _taxEl=$("#de-tax"),_taxV=parseFloat(_taxEl&&_taxEl.value);
    if(_taxEl&&_taxEl.value.trim()!==""&&(!isFinite(_taxV)||_taxV<0||_taxV>100))
     _badPf=[_taxEl,"税率（0-100）"]}
   if(_badPf){toast(_badPf[1]+"填 0 到 "+PRICE_MAX+" 之间的数");
    _badPf[0].focus();break}
   var comboType=$("#de-combo-type").value,comboTxt=$("#de-combo").value.trim();
   var comboSideMode=$("#de-combo-side-mode")?$("#de-combo-side-mode").value:"random";
   var comboFixed=$("#de-combo-fixed")?$("#de-combo-fixed").value.split(",").map(function(x){return x.trim()}).filter(Boolean):[];
   var comboItems=$("#de-combo-items")?$("#de-combo-items").value.split(",").map(function(x){return x.trim()}).filter(Boolean):[];
   var _bcIn=$("#de-barcode").value.trim();
   if(_bcIn){var _bcDup=S.dishes.filter(function(x){return x.id!==id&&x.barcode
     &&String(x.barcode).trim().toLowerCase()===_bcIn.toLowerCase()})[0];
    if(_bcDup){toast("条码 "+_bcIn+" 已被「"+_bcDup.name+"」占用，换个条码再保存");
     $("#de-barcode").focus();break}}
   var data={name:dn,cat:$("#de-cat").value,price:(validPrice($("#de-price").value)||0)||0,
    member:((validPrice($("#de-member").value)||0)>0?(validPrice($("#de-member").value)||0):((validPrice($("#de-price").value)||0)||0)),cost:(validPrice($("#de-cost").value)||0)||0,weighed:$("#de-weighed").checked,
    combo:comboTxt||comboType,comboType:comboType,comboSideMode:comboSideMode,comboFixed:comboFixed,comboItems:comboItems,
    taste:$("#de-taste").value.trim(),method:$("#de-method").value.trim(),
    activityPrice:(validPrice($("#de-activity").value)||0)||0,
    activityStart:$("#de-act-start").value,activityEnd:$("#de-act-end").value,
    groupPrice:(validPrice($("#de-group").value)||0)||0,
    specSmall:(validPrice($("#de-spec-s").value)||0)||0,
    specMid:(validPrice($("#de-spec-m").value)||0)||0,
    specLarge:(validPrice($("#de-spec-l").value)||0)||0,
    addonFee:(validPrice($("#de-addon").value)||0)||0,
    packFee:(validPrice($("#de-pack").value)||0)||0,
    marketPrices:(function(){var mp={};
     $$(".de-market-price").forEach(function(inp){
      mp[inp.getAttribute("data-mkid")]=validPrice(inp.value)||0});
     return mp})(),
    lunchPrice:0,dinnerPrice:0,nightPrice:0,
    weighedMember:(validPrice($("#de-weighed-member").value)||0)||0,
    minWeight:parseFloat($("#de-min-weight").value)||0,
    unit:$("#de-unit").value.trim()||"份",
    minQty:Math.max(1,parseInt($("#de-min-qty").value,10)||1),
    maxQty:Math.max(0,parseInt($("#de-max-qty").value,10)||0),
    taxRate:parseFloat($("#de-tax").value)||0,
    station:$("#de-station").value.trim(),
    barcode:$("#de-barcode").value.trim(),weighCodeMode:$("#de-weigh-mode").value,nearOff:parseFloat($("#de-near-off").value)||0,
    discountable:$("#de-discountable").checked,
    couponable:$("#de-couponable").checked,
    pointsable:$("#de-pointsable").checked,
    serviceable:$("#de-serviceable").checked,
    simpleDeduct:$("#de-simple-deduct")?$("#de-simple-deduct").checked:undefined,
    img:window._deImg||$("#de-img-url").value.trim()};
   data.lunchPrice=data.marketPrices.lunch||0;
   data.dinnerPrice=data.marketPrices.dinner||0;
   data.nightPrice=data.marketPrices.night||0;
   if(id){var oldDish=dishById(id),oldPrice=oldDish?oldDish.price:0,
     oldName=oldDish?oldDish.name:"";
    if(oldDish&&oldDish.costCard)data.cost=costCardCalc(oldDish).total;
    Object.assign(oldDish,data);
    if(oldName&&oldName!==data.name){
     (S.recipes||[]).forEach(function(r){if(r.dish===oldName)r.dish=data.name});
     (S.coupons||[]).forEach(function(c){if(c.dishId===id)c.dishName=data.name});
     (S.promos||[]).forEach(function(p){if(p.dishId===id)p.dishName=data.name;
      if(p.giftDishId===id)p.giftDishName=data.name});
     (S.memberPromos||[]).forEach(function(p){if(p.dishId===id)p.dishName=data.name;
      if(p.giftDishId===id)p.giftDishName=data.name})}
    if(oldPrice!==data.price)opLog("收银台（老板）","老板","改价","—",data.price,
     data.name+" "+money(oldPrice)+" → "+money(data.price))}
   else S.dishes.push(Object.assign({id:uid("d"),soldout:false,stock:99},data));
   closeModal();render();toast(data.img&&!safeQr(data.img)?"菜品已保存；注意：外链图片不会在点菜页显示（已显示占位提示），请上传图片文件":"菜品已保存");break}
 case "dish-up":case "dish-down":{var _di=S.dishes.findIndex(function(x){return x.id===id});
   if(_di<0)break;var _dd0=S.dishes[_di],_dir=act==="dish-up"?-1:1,_dj=-1;
   for(var _dk=_di+_dir;_dk>=0&&_dk<S.dishes.length;_dk+=_dir){
    if(S.dishes[_dk].cat===_dd0.cat){_dj=_dk;break}}
   if(_dj<0){toast("「"+_dd0.name+"」已是本分类"+(_dir<0?"第一":"最后一")+"道，不能再"+(_dir<0?"上":"下")+"移");break}
   var _dswap=S.dishes[_di];S.dishes[_di]=S.dishes[_dj];S.dishes[_dj]=_dswap;
   save();render();toast("菜品顺序已调整：「"+_dd0.name+"」已"+(_dir<0?"上移":"下移")+"，点菜页按此顺序显示");break}
 case "dish-soldout":{var dd=dishById(id);dd.soldout=!dd.soldout;render();if(dd.soldout)announce("stock",dd.name+" 已沽清，请及时补货");break}
 case "dish-del":{var _dd=S.dishes.filter(function(d){return d.id===id})[0];
   if(_dd){if(!Array.isArray(S.dishTrash))S.dishTrash=[];
    S.dishTrash.push(_dd)}
   S.dishes=S.dishes.filter(function(d){return d.id!==id});
   save();render();toast("菜品已删除，可在品项恢复管理恢复");break}
 case "dish-hover-preset":{var dhP=DISH_HOVER_PRESETS.filter(function(o){
    return o[0]===el.getAttribute("data-v")})[0];
   if(dhP){S.theme.dishHover={on:true,preset:dhP[0],colors:dhP[2].slice()};
    applyTheme();save();render();toast("菜品卡边框已切换："+dhP[1])}break}
 case "dish-hover-reset":
   S.theme.dishHover={on:true,preset:"rainbow",colors:DISH_HOVER_DEF.slice()};
   applyTheme();save();render();toast("菜品卡边框已恢复彩虹");break;
 }
}
