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
/* 巨型事件分发拆分：数据库模块动作（原 switch 内 db- 分支原样搬出） */
function handleDbAct(act,el,id){
 switch(act){
 case "db-backup-now":{
   if(!(window.dscjDb&&window.dscjDb.backupNow)){toast("当前版本没有本地数据库，电脑版程序才能立即备份");break}
   if(!flushSave()){toast("备份失败：数据未保存成功，先处理保存再备份");break}
   toast("正在备份数据库…");
   window.dscjDb.backupNow((S.settings&&S.settings.dbRetentionDays)||30).then(function(r){
    if(r&&r.ok){toast("备份完成："+(r.file||""));dbInfoFill()}
    else toast("备份失败："+((r&&r.error)||"未知原因"))})
   .catch(function(e){toast("备份失败："+String(e&&e.message||e))});
   break}
 case "db-restore-list":{
   if(!(window.dscjDb&&window.dscjDb.info&&window.dscjDb.restoreBackup)){
    toast("当前版本没有本地数据库恢复，电脑版程序才能从备份恢复");break}
   window.dscjDb.info().then(function(r){
    var list=(r&&r.backups)||[];
    if(!list.length){toast("备份目录里还没有备份，先点立即备份");return}
    showModal("<h2>恢复备份</h2><p>选一份备份恢复整库（含会员和图片）。恢复前当前数据会自动另存一份「恢复前」备份留后路。恢复后软件重新加载，请核对账单会员再营业。</p>"
     +list.slice().reverse().map(function(n){
       return '<div class="row" style="justify-content:space-between;padding:8px 0">'
        +"<b>"+esc(n)+"</b>"
        +'<button class="btn danger" data-act="db-restore-do" data-id="'+esc(n)+'">恢复这份</button></div>'}).join("")
     +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true)})
   .catch(function(e){toast("读取备份列表失败："+String(e&&e.message||e))});
   break}
 case "db-restore-do":{
   var _bkName=id||el.getAttribute("data-id")||"";
   if(!_bkName)break;
   if(!confirm("用「"+_bkName+"」恢复整库？当前数据会被覆盖（恢复前会自动另存一份留后路），单号不会重复发放。"))break;
   if(!flushSave()){toast("恢复已取消：当前数据未保存成功，先处理保存");break}
   _seqHighWaterSave();
   toast("正在恢复备份…");
   window.dscjDb.restoreBackup(_bkName).then(function(r){
    if(r&&r.ok){
     try{var _k=testMode?"pcpos_test_v1":"pcpos_v1";
      localStorage.removeItem(_k);localStorage.removeItem(_k+"_rev");
      localStorage.removeItem("dscj_ls_fallback")}catch(e){}
     toast("备份恢复完成，正在重新加载核对数据");
     setTimeout(function(){location.reload()},600)}
    else toast("恢复失败："+((r&&r.error)||"未知原因")+"，当前数据未动")})
   .catch(function(e){toast("恢复失败："+String(e&&e.message||e))});
   break}
 case "db-open-folder":{
   if(window.dscjDb&&window.dscjDb.openFolder){
    window.dscjDb.openFolder().then(function(r){
     if(!(r&&r.ok))toast("打开文件夹失败："+((r&&r.error)||"未知原因"))})
    .catch(function(e){toast("打开文件夹失败："+String(e&&e.message||e))})}
   else toast("当前版本打不开数据文件夹，电脑版程序可以");
   break}
 case "db-retention-save":{
   var dv=parseInt(($("#db-retention")||{}).value,10);
   if(!(dv>=1&&dv<=365)){toast("保留天数填1到365");break}
   S.settings.dbRetentionDays=dv;save();toast("备份保留 "+dv+" 天，已保存");
   if(window.dscjDb&&window.dscjDb.setRetention)
    window.dscjDb.setRetention(dv).then(function(){dbInfoFill()}).catch(function(){});
   break}
 case "db-base-save":{var _d=ensureDianbao();
   _d.base={type:$("#db-base-type").value,ssid:$("#db-base-ssid").value.trim(),
    ip:$("#db-base-ip").value.trim(),port:parseInt($("#db-base-port").value,10)||8899,
    channel:$("#db-base-channel").value,com:$("#db-base-com").value,
    baud:$("#db-base-baud").value,power:$("#db-base-power").value};
   log("点菜宝基站","保存基站设置 "+_d.base.type+" "+(_d.base.ip||_d.base.com));
   save();render();toast("基站设置已保存");break}
 case "db-base-test":{var _b=ensureDianbao().base;
   if(_b.type==="rf433"||_b.type==="bt"){
    window._dbBaseMsg="串口/蓝牙基站在本地版里测，网页版测不了硬件串口；频道 "+_b.channel+"、"+_b.com+"、波特率 "+_b.baud+" 已保存";
    render();toast(window._dbBaseMsg);break}
   if(!_b.ip){toast("先填基站 IP");break}
   window._dbBaseMsg="正在测基站 "+_b.ip+":"+_b.port+" …";render();
   (function(ip,port){
    var done=false;
    var timer=setTimeout(function(){if(done)return;done=true;
     window._dbBaseMsg="基站 "+ip+":"+port+" 没连上，检查基站通电、网线和 IP；网页版会被浏览器拦局域网，本地版再测一次";
     if(view==="tools"&&toolSel==="dianbao")render()},3500);
    fetch("http://"+ip+":"+port+"/",{mode:"no-cors"}).then(function(){
     if(done)return;done=true;clearTimeout(timer);
     window._dbBaseMsg="基站 "+ip+":"+port+" 能连通";
     if(view==="tools"&&toolSel==="dianbao")render();
     toast(window._dbBaseMsg)}).catch(function(){
     if(done)return;done=true;clearTimeout(timer);
     window._dbBaseMsg="基站 "+ip+":"+port+" 没连上，检查基站通电、网线和 IP；网页版会被浏览器拦局域网，本地版再测一次";
     if(view==="tools"&&toolSel==="dianbao")render()});
   })(_b.ip,_b.port);
   break}
 case "db-brand-pick":dbBrandSel=el.getAttribute("data-v")||"self";render();break;
 case "db-brand-save":{var _d2=ensureDianbao();
   _d2.brands[dbBrandSel]={storeId:$("#db-brand-store").value.trim(),
    appId:$("#db-brand-app").value.trim(),key:$("#db-brand-key").value.trim(),
    server:$("#db-brand-server").value.trim()};
   var _bn=(DB_BRANDS.filter(function(x){return x[0]===dbBrandSel})[0]||[])[1]||dbBrandSel;
   log("点菜宝对接",_bn+" 配置已保存");
   save();render();toast(_bn+" 对接配置已保存");break}
 case "db-frame-build":{
   var _proto=$("#db-proto").value;
   if(_proto==="tcp"||_proto==="http"){
    window._dbFrame=dbOrderJson("A1",[{dish:"回锅肉",qty:1}],"小王");
    window._dbFrameMsg=_proto==="http"
     ?"HTTP 报文：POST /api/order，Content-Type application/json"
     :"TCP JSON 报文，发到基站 IP 和端口即可";
   }else{
    var _fr=dbBuildFrame(parseInt($("#db-devnum").value,10)||1,
     $("#db-cmd").value,$("#db-data").value,$("#db-chk").value);
    window._dbFrame=dbBytesHex(_fr);
    window._dbFrameMsg="已生成 "+dbCmdName($("#db-cmd").value)+" 帧，发给基站串口/网口";
   }
   render();break}
 case "db-json-build":
   window._dbFrame=dbOrderJson("A1",[{dish:"回锅肉",qty:1},{dish:"米饭",qty:2}],"小王");
   window._dbFrameMsg="点菜 JSON：桌号、服务员、菜品数量，TCP 和 HTTP 都用这个格式";
   render();break;
 case "db-frame-parse":{
   var _txt=($("#db-frame")||{}).value||"";
   window._dbFrame=_txt;
   if(_txt.trim().charAt(0)==="{"){
    try{var _j=JSON.parse(_txt);
     window._dbFrameMsg="JSON 报文：命令 "+(_j.cmd||"")+"，桌号 "+(_j.table||"")
      +"，菜品 "+((_j.items||[]).map(function(i){return i.dish+" x"+i.qty}).join("、")||"无");
    }catch(e){window._dbFrameMsg="JSON 格式不对，检查括号和引号"}
   }else{
    var _r=dbParseFrame(_txt,$("#db-chk").value);
    window._dbFrameMsg=_r.dev!==undefined
     ?("设备 "+_r.dev+" 号，命令 "+_r.cmd+" "+_r.cmdName+"，数据 "+(_r.data||"无")+"，"+_r.msg)
     :_r.msg;
   }
   render();break}
 case "db-dev-add":{var _d3=ensureDianbao();
   var _no=($("#db-dev-no").value||"").trim()||((_d3.devices.length+1)+"号机");
   _d3.devices.push({id:uid("db"),no:_no,brand:$("#db-dev-brand").value,
    waiter:$("#db-dev-waiter").value.trim()});
   log("点菜宝","添加 "+_no);save();render();toast("点菜宝 "+_no+" 已添加");break}
 case "db-dev-del":{var _d4=ensureDianbao();
   _d4.devices=_d4.devices.filter(function(x){return x.id!==id});
   save();render();toast("点菜宝已删除");break}
 }
}
/* 巨型事件分发拆分：盘点模块动作（原 switch 内 cnt- 分支原样搬出） */
function handleCntAct(act,el,id){
 switch(act){
 case "cnt-quick":{ensureStockCfg();
   var cntDraft=(S.countSheets||[]).filter(function(x){
    return cntStatus(x)==="草稿"||cntStatus(x)==="待审核"})[0];
   if(cntDraft){cntActiveId=cntDraft.id;stockTab="count";render();
    revealId("cntEntry");
    toast("接着盘没盘完的 "+cntDraft.no);break}
   var cntQ=cntCreateSheet({level:"全部原料",
    counter:loginPersonName()||"",blind:false,audit:false});
   cntActiveId=cntQ.id;cntShowNew=false;cntRecountOnly=false;
   log("一键盘点",cntQ.no+" "+cntQ.items.length+" 项");
   save();stockTab="count";render();revealId("cntEntry");
   toast("盘点单 "+cntQ.no+" 已建，"+cntQ.items.length
    +" 项，逐项填实盘数，没差异的点未盘按账面");break}
 case "cnt-new-toggle":cntShowNew=!cntShowNew;render();
   if(cntShowNew)revealId("cntNew");break;
 case "cnt-create":{ensureStockCfg();
   var cntSheet=cntCreateSheet({level:$("#cnt-level").value,
    c1:$("#cnt-c1").value,c2:$("#cnt-c2").value,c3:$("#cnt-c3").value,
    counter:$("#cnt-counter").value.trim(),
    blind:$("#cnt-blind").checked,audit:$("#cnt-audit").checked});
   cntActiveId=cntSheet.id;cntShowNew=false;cntRecountOnly=false;
   log("新建盘点单",cntSheet.no+" "+cntSheet.scopeLabel+" "
    +cntSheet.items.length+" 项"+(cntSheet.blind?" 盲盘":"")
    +(cntSheet.audit?" 要审核":""));
   save();stockTab="count";render();revealId("cntEntry");
   toast("盘点单 "+cntSheet.no+" 已建，"+cntSheet.items.length
    +" 项，填实盘数就行");break}
 case "cnt-open":{var cntOpen=cntSheetById(id);
   if(cntOpen){cntActiveId=id;cntRecountOnly=false;stockTab="count";
    render();revealId("cntEntry")}break}
 case "cnt-fill-book":{var cntSh=cntActiveSheet();if(!cntSh)break;
   var cntFilled=0;
   cntItems(cntSh).forEach(function(x){
    if(x.actual==null){x.actual=x.book;cntFilled++}});
   cntSh.updatedAt=localToday()+" "+nowT();
   save();render();
   toast(cntFilled?"未盘 "+cntFilled+" 项已按账面填好":"没有未盘的了");break}
 case "cnt-save-draft":{var cntSh2=cntActiveSheet();if(!cntSh2)break;
   cntSh2.updatedAt=localToday()+" "+nowT();save();
   toast("草稿已保存，关掉页面回来能接着盘");break}
 case "cnt-submit":{if(stockLockedBlock())break;var cntSh3=cntActiveSheet();if(!cntSh3)break;
   var cntO=cntSummary(cntSh3);
   if(cntO.uncounted>0){
    toast("还有 "+cntO.uncounted+" 项没盘，盘完或点「未盘按账面」再提交");break}
   if(cntSh3.audit&&cntStatus(cntSh3)==="草稿"){
    cntSh3.status="待审核";
    cntSh3.submittedAt=localToday()+" "+nowT();
    log("盘点提交审核",cntSh3.no+" 差异 "+cntO.diffN+" 项");
    save();render();
    toast("已提交审核，库存还没动，审核确认后才调整");break}
   cntApplySheet(cntSh3);cntActiveId="";cntRecountOnly=false;
   save();render();
   toast(cntO.diffN?"盘点确认：差异 "+cntO.diffN+" 项已调整库存，净差异 "
     +money(cntO.diffVal):"盘点确认：账实相符，没有差异");break}
 case "cnt-approve":{if(stockLockedBlock())break;var cntSh4=cntActiveSheet();if(!cntSh4)break;
   var cntO4=cntSummary(cntSh4);
   if(cntO4.uncounted>0){toast("还有未盘项，不能审核确认");break}
   cntApplySheet(cntSh4);cntActiveId="";cntRecountOnly=false;
   save();render();
   toast("审核确认，库存已按盘点单 "+cntSh4.no+" 调整");break}
 case "cnt-back-draft":{var cntSh5=cntActiveSheet();if(!cntSh5)break;
   cntSh5.status="草稿";save();render();toast("已退回草稿，接着盘");break}
 case "cnt-void":{var cntSh6=cntSheetById(id);if(!cntSh6)break;
   if(cntStatus(cntSh6)==="已确认"){toast("已确认的盘点单不能作废");break}
   cntSh6.status="已作废";if(cntActiveId===id)cntActiveId="";
   log("作废盘点单",cntSh6.no);save();render();
   toast("盘点单 "+cntSh6.no+" 已作废，库存没动");break}
 case "cnt-del":{var cntSh7=cntSheetById(id);if(!cntSh7)break;
   if(cntStatus(cntSh7)==="已确认"||cntStatus(cntSh7)==="待审核"){
    toast("这张单不能删");break}
   S.countSheets=S.countSheets.filter(function(x){return x.id!==id});
   if(cntActiveId===id)cntActiveId="";
   save();render();toast("盘点单已删除");break}
 case "cnt-recount-toggle":cntRecountOnly=!cntRecountOnly;render();
   revealId("cntEntry");break;
 case "cnt-recount-apply":{var cntSh8=cntActiveSheet();if(!cntSh8)break;
   var cntReN=0;
   cntItems(cntSh8).forEach(function(x,idx){
    var reEl=document.getElementById("cnt-re-"+idx);
    if(!reEl||reEl.value.trim()==="")return;
    var reV=parseFloat(reEl.value);
    if(isNaN(reV))return;
    x.recount=reV;x.actual=reV;cntReN++});
   cntRecountOnly=false;save();render();revealId("cntEntry");
   toast(cntReN?"复盘数已应用 "+cntReN+" 项":"没填复盘数");break}
 case "cnt-export":{var cntSh9=cntSheetById(id)||cntActiveSheet();
   if(!cntSh9){toast("没有盘点单");break}
   impDownloadXlsx(cntExportRows(cntSh9),"盘点单-"+cntSh9.no+".xlsx","盘点单");
   toast("盘点单 "+cntSh9.no+" 已导出");break}
 case "cnt-print":{var cntShA=cntSheetById(id)||cntActiveSheet();
   if(!cntShA){toast("没有盘点单");break}
   var cntOA=cntSummary(cntShA);
   var cntLines=[(S.store&&S.store.name?S.store.name+" · ":"")+"盘点单 "+cntShA.no,
    cntStatus(cntShA)+" · 范围 "+cntScopeLabel(cntShA)
     +" · 盘点人 "+(cntShA.counter||"未填"),
    "应盘 "+cntOA.scope+" · 已盘 "+cntOA.counted+" · 未盘 "+cntOA.uncounted
     +" · 盘盈 "+cntOA.gainN+"项 "+money(cntOA.gainVal)
     +" · 盘亏 "+cntOA.lossN+"项 "+money(cntOA.lossVal)
     +" · 净差异 "+money(cntOA.diffVal),
    "------------------------------","原料 | 账面 | 实盘 | 差异 | 原因"];
   cntItems(cntShA).forEach(function(x){
    var d=cntDiff(x);
    cntLines.push(x.name+" | "+x.book+x.unit+" | "
     +(x.actual==null?"未盘":x.actual+x.unit)+" | "
     +(d==null?"未盘":d===0?"无差异":(d>0?"盘盈 +":"盘亏 ")+d+x.unit
       +" "+money(r2(d*(x.cost||0))))
     +" | "+(x.reason||"")+(x.note?" "+x.note:""))});
   enqueuePrint("盘点单 "+cntShA.no,cntLines.join("\n"),"前台","");
   toast("盘点单已送打印");break}
 case "cnt-cycle-save":ensureStockCfg();
   S.stockRules.countCycle=$("#cnt-cycle").value;
   log("盘点周期",S.stockRules.countCycle);save();render();
   toast("盘点周期已保存："+S.stockRules.countCycle);break;
 case "cnt-rec-search":cntRecQ=$("#cnt-rec-q").value.trim();
   cntRecStatus=$("#cnt-rec-status").value;render();break;
 case "cnt-scan":case "count-scan":{ensureStockCfg();
   var cntShB=cntActiveSheet();
   if(!cntShB){toast("先新建盘点单再扫码定位");break}
   var scanQ=$("#cnt-scan").value.trim();
   if(!scanQ){toast("扫条码或输原料名");break}
   var cntIdx=-1;
   cntItems(cntShB).forEach(function(x,idx){
    if(cntIdx>=0)return;
    var inv=invById(x.invId);
    if((inv&&inv.barcode&&inv.barcode===scanQ)||x.name===scanQ)cntIdx=idx});
   if(cntIdx<0)cntItems(cntShB).forEach(function(x,idx){
    if(cntIdx<0&&x.name.indexOf(scanQ)>=0)cntIdx=idx});
   if(cntIdx<0){toast("这张盘点单里没找到："+scanQ);break}
   if(cntRecountOnly){cntRecountOnly=false;render()}
   setTimeout(function(){
    var cntEl=document.getElementById("cnt-in-"+cntIdx);
    if(cntEl){cntEl.scrollIntoView({block:"center"});
     cntEl.focus();cntEl.select()}},60);
   toast("已定位："+cntItems(cntShB)[cntIdx].name+"，填实盘数");break}
 }
}
/* 巨型事件分发拆分：库存原料模块动作（原 switch 内 stk- 分支原样搬出） */
function handleStkAct(act,el,id){
 switch(act){
 case "stk-sbi-open":sbiOpen(false);break;
 case "stk-sbi-draft":sbiSaveDraft(false);break;
 case "stk-sbi-new":{sbiSyncHead();
   if(sbi&&sbiFilled().length)sbiSaveDraft(true);
   sbi=sbiBlank();sbiOpen(true);toast("已新建入库单 "+sbi.no);break}
 case "stk-sbi-post":sbiPost();break;
 case "stk-sbi-submit":{sbiSyncHead();
   if(!sbiFilled().length){toast("先填至少一种原料数量");break}
   if(sbi.type==="采购入库"&&!sbi.supplier){toast("选供应商再提交审核");break}
   var _sd=sbiSaveDraft(true);_sd.status="待审核";save();closeModal();
   stockTab="buy";view="stock";render();
   setTimeout(function(){var de=document.getElementById("doc-"+_sd.id);
    if(de)de.scrollIntoView({block:"center"})},80);
   toast("入库单 "+_sd.no+" 已提交审核，审核通过才加库存");break}
 case "stk-sbi-edit":{var _edoc=(S.inboundDocs||[]).filter(function(d){
    return d.id===id})[0];
   if(!_edoc)break;
   if(stockDocLocked(_edoc)){toast("会计期已结账锁定，不能改单据；先反月结");break}
   if(_edoc.status!=="待审核"){toast("已审核的单先反审核才能编辑");break}
   sbiLoadDoc(_edoc);sbi.editId=_edoc.id;sbiOpen(true);break}
 case "stk-sbi-edit-save":{sbiSyncHead();
   if(!sbi||!sbi.editId)break;
   if(!sbiFilled().length){toast("先填至少一种原料数量");break}
   if(sbi.type==="采购入库"&&!sbi.supplier){toast("选供应商再保存");break}
   var _esd=sbiSaveDraft(true);_esd.status="待审核";save();closeModal();
   sbi=null;stockTab="buy";view="stock";render();
   setTimeout(function(){var de=document.getElementById("doc-"+_esd.id);
    if(de)de.scrollIntoView({block:"center"})},80);
   toast("入库单 "+_esd.no+" 已保存，仍是待审核，库存没变");break}
 case "stk-sbi-approve":{var _ad=(S.inboundDocs||[]).filter(function(d){
    return d.id===id&&d.status==="待审核"})[0];
   if(!_ad){toast("这单不在待审核");break}
   if(stockDocLocked(_ad)){toast("会计期已结账锁定，不能改单据；先反月结");break}
   sbiLoadDoc(_ad);sbiPost();break}
 case "stk-sbi-reverse":{var _vd=(S.inboundDocs||[]).filter(function(d){
    return d.id===id&&d.status==="已过账"})[0];
   if(!_vd){toast("这单不是已审核状态");break}
   if(stockDocLocked(_vd)){toast("会计期已结账锁定，不能改单据；先反月结");break}
   (_vd.lines||[]).forEach(function(x){var i=invById(x.invId)||invByName(x.name);
    if(i){invConsume(i,x.stockQty||x.qty);
     stockLedgerAdd("入库反审核",i,-(x.stockQty||x.qty),
      _vd.no+" 反审核扣回",-(x.amount||0),{no:_vd.no,docId:_vd.id})}});
   if(_vd.sourcePoId){var _rpo=poById(_vd.sourcePoId);
    if(_rpo){(_vd.lines||[]).forEach(function(x){
      var _it=(_rpo.items||[]).filter(function(y){return y.name===x.name})[0];
      if(_it)_it.receivedQty=Math.max(0,r3((_it.receivedQty||0)-(x.stockQty||x.qty)))});
     if(Array.isArray(_rpo.acceptances))
      _rpo.acceptances=_rpo.acceptances.filter(function(a){return a.docNo!==_vd.no});
     var _anyIn=_rpo.items.some(function(y){return (y.receivedQty||0)>0});
     _rpo.status=_anyIn?"部分到货":"待到货";
     if(!_anyIn)delete _rpo.receivedAt}}
   _vd.status="待审核";_vd.reversedAt=localToday()+" "+nowT();
   log("入库反审核",_vd.no+" 库存已扣回，回待审核");
   save();render();toast("已反审核 "+_vd.no+"，库存扣回，回到待审核");break}
 case "stk-scan-go":stockTab="list";render();
   setTimeout(function(){var e=$("#stk-scan");if(e)e.focus()},60);break;
 case "stk-scan-in":{ensureStockCfg();
   var scanQ2=(($("#stk-scan")||{}).value||"").trim();
   if(!scanQ2){toast("先扫条码或输原料名");break}
   var scanInv=S.inventory.filter(function(i){
     return i.barcode&&i.barcode===scanQ2})[0]
    ||invByName(scanQ2)
    ||S.inventory.filter(function(i){
      return i.name.indexOf(scanQ2)>=0})[0];
   if(!scanInv){
    toast("没这个原料，填好资料新增，条码已带上");
    var addBtn=document.createElement("button");
    addBtn.setAttribute("data-act","stock-add-open");
    document.body.appendChild(addBtn);addBtn.click();addBtn.remove();
    var bc=$("#st-barcode");if(bc)bc.value=scanQ2;
    var nm=$("#st-name");if(nm&&!/^\d+$/.test(scanQ2))nm.value=scanQ2;
    break}
   var inBtn=document.createElement("button");
   inBtn.setAttribute("data-act","stock-move");
   inBtn.setAttribute("data-kind","in");
   inBtn.setAttribute("data-id",scanInv.id);
   document.body.appendChild(inBtn);inBtn.click();inBtn.remove();
   setTimeout(function(){var q=$("#sm-qty");
    if(q){q.focus();q.select()}},60);
   break}
 case "stk-period-save":{ensureStockCfg();
   if(S.stockPeriod.closed){toast("已结账锁定，先反月结再改会计期");break}
   var _pn=$("#per-name").value.trim(),_ps=$("#per-start").value,_pe=$("#per-end").value;
   if(!_pn||!_ps||!_pe||_pe<_ps){toast("会计期名称和起止日期填对");break}
   S.stockPeriod={name:_pn,start:_ps,end:_pe,closed:false};
   save();render();toast("会计期已保存："+_pn+" "+_ps+" 至 "+_pe);break}
 case "stk-period-close":{ensureStockCfg();
   if(S.stockPeriod.closed){toast("已经月结锁定");break}
   if(localToday()<S.stockPeriod.end){
    toast("未到会计期末（"+S.stockPeriod.end+"），不能提前月结锁定");break}
   var _cm=S.stockPeriod.start.slice(0,7);
   var _cc=stockCloseCalc(_cm);
   var _cd=Object.assign({id:uid("yj"),no:"YJ"+_cm.replace("-",""),
    time:localToday()+" "+nowT(),period:S.stockPeriod.name,
    start:S.stockPeriod.start,end:S.stockPeriod.end},_cc);
   S.stockCloses=(S.stockCloses||[]).filter(function(c){return c.month!==_cm});
   S.stockCloses.unshift(_cd);S.stockPeriod.closed=true;
   log("月结",_cd.no+" "+S.stockPeriod.name+" 期末库存值 "+money(_cd.closing));
   save();render();toast("已月结，会计期 "+S.stockPeriod.name+" 锁定，单据不能改");break}
 case "stk-period-reopen":{ensureStockCfg();
   S.stockPeriod.closed=false;
   S.stockCloses=(S.stockCloses||[]).filter(function(c){
    return !(c.period===S.stockPeriod.name&&c.start===S.stockPeriod.start)});
   log("反月结",S.stockPeriod.name);
   save();render();toast("已反月结，会计期解锁");break}
 case "stk-dept-add":{ensureStockCfg();
   var _dn=$("#stk-dept-new").value.trim();
   if(!_dn){toast("填部门名");break}
   if(S.stockDepts.indexOf(_dn)>=0){toast("已有这个部门");break}
   S.stockDepts.push(_dn);save();render();toast("部门已新增："+_dn);break}
 case "stk-dept-save":{ensureStockCfg();
   var _di=+id,_dinput=document.querySelector('.stk-dept-name[data-i="'+_di+'"]');
   var _dn2=_dinput?_dinput.value.trim():"";
   if(!_dn2){toast("部门名不能为空");break}
   if(S.stockDepts.some(function(d,i){return d===_dn2&&i!==_di})){
    toast("已有这个部门");break}
   S.stockDepts[_di]=_dn2;save();render();toast("部门已保存："+_dn2);break}
 case "stk-dept-del":{ensureStockCfg();
   var _dd=S.stockDepts[+id];S.stockDepts.splice(+id,1);
   save();render();toast("部门已删除："+_dd);break}
 case "stk-cat-pick":{var _lv=el.getAttribute("data-lv"),_cv2=el.getAttribute("data-v");
   if(!window._catSel)window._catSel={};
   if(_lv==="一级分类"){window._catSel.c1=_cv2;window._catSel.c2="";window._catSel.c3=""}
   else if(_lv==="二级分类"){window._catSel.c2=_cv2;window._catSel.c3=""}
   else window._catSel.c3=_cv2;
   render();break}
 case "stk-cat-add":{ensureStockCfg();
   var _lv2=el.getAttribute("data-lv");
   var _nv=($("#stk-cat-new-"+_lv2)||{}).value;
   _nv=(_nv||"").trim();if(!_nv){toast("填类别名");break}
   var _t=stockCatTreeFull(),_cs2=window._catSel||{};
   if(_lv2==="一级分类"){
    if(_t[_nv]){toast("已有这个类别");break}
    _t[_nv]={"其他":["其他"]};window._catSel={c1:_nv,c2:"其他",c3:"其他"}}
   else if(_lv2==="二级分类"){
    if(_t[_cs2.c1][_nv]){toast("已有这个类别");break}
    _t[_cs2.c1][_nv]=["其他"];_cs2.c2=_nv;_cs2.c3="其他"}
   else{
    if(_t[_cs2.c1][_cs2.c2].indexOf(_nv)>=0){toast("已有这个类别");break}
    _t[_cs2.c1][_cs2.c2].push(_nv);_cs2.c3=_nv}
   save();render();toast("原料类别已新增："+_nv);break}
 case "stk-cat-rename":{ensureStockCfg();
   var _lv3=el.getAttribute("data-lv");
   var _rv=($("#stk-cat-ren-"+_lv3)||{}).value;
   _rv=(_rv||"").trim();if(!_rv){toast("类别名不能为空");break}
   var _t2=stockCatTreeFull(),_cs3=window._catSel||{};
   if(_lv3==="一级分类"){
    if(_rv!==_cs3.c1&&_t2[_rv]){toast("已有这个类别");break}
    var _nt={};Object.keys(_t2).forEach(function(k){
     _nt[k===_cs3.c1?_rv:k]=_t2[k]});_nt._full=1;S.stockCatTree=_nt;
    S.inventory.forEach(function(i){if(i.cat1===_cs3.c1)i.cat1=_rv});
    _cs3.c1=_rv}
   else if(_lv3==="二级分类"){
    if(_rv!==_cs3.c2&&_t2[_cs3.c1][_rv]){toast("已有这个类别");break}
    var _nt2={};Object.keys(_t2[_cs3.c1]).forEach(function(k){
     _nt2[k===_cs3.c2?_rv:k]=_t2[_cs3.c1][k]});
    _t2[_cs3.c1]=_nt2;
    S.inventory.forEach(function(i){
     if(i.cat1===_cs3.c1&&i.cat2===_cs3.c2){i.cat2=_rv;i.cat=_rv}});
    _cs3.c2=_rv}
   else{
    var _arr=_t2[_cs3.c1][_cs3.c2],_ix=_arr.indexOf(_cs3.c3);
    if(_rv!==_cs3.c3&&_arr.indexOf(_rv)>=0){toast("已有这个类别");break}
    if(_ix>=0)_arr[_ix]=_rv;
    S.inventory.forEach(function(i){
     if(i.cat1===_cs3.c1&&i.cat2===_cs3.c2&&i.cat3===_cs3.c3)i.cat3=_rv});
    _cs3.c3=_rv}
   save();render();toast("原料类别已改名："+_rv);break}
 case "stk-cat-del":{ensureStockCfg();
   var _lv4=el.getAttribute("data-lv"),_t3=stockCatTreeFull(),_cs4=window._catSel||{};
   var _used=S.inventory.some(function(i){
    return _lv4==="一级分类"?i.cat1===_cs4.c1
     :_lv4==="二级分类"?(i.cat1===_cs4.c1&&i.cat2===_cs4.c2)
     :(i.cat1===_cs4.c1&&i.cat2===_cs4.c2&&i.cat3===_cs4.c3)});
   if(_used){toast("有原料在用这个类别，不能删");break}
   if(_lv4==="一级分类"){delete _t3[_cs4.c1];window._catSel={}}
   else if(_lv4==="二级分类"){delete _t3[_cs4.c1][_cs4.c2];_cs4.c2="";_cs4.c3=""}
   else{var _a3=_t3[_cs4.c1][_cs4.c2];
    _a3.splice(_a3.indexOf(_cs4.c3),1);_cs4.c3=""}
   save();render();toast("原料类别已删除");break}
 case "stk-cat-up":case "stk-cat-down":{ensureStockCfg();
   var _lv5=el.getAttribute("data-lv"),_mv=el.getAttribute("data-v"),
    _dir=act==="stk-cat-up"?-1:1,_t4=stockCatTreeFull(),_cs5=window._catSel||{};
   function moveKeys(obj,key){
    var ks=Object.keys(obj).filter(function(k){return k!=="_full"});
    var ix=ks.indexOf(key),jx=ix+_dir;
    if(ix<0||jx<0||jx>=ks.length)return obj;
    var tmp=ks[ix];ks[ix]=ks[jx];ks[jx]=tmp;
    var out={};ks.forEach(function(k){out[k]=obj[k]});
    if(obj._full)out._full=1;return out}
   if(_lv5==="一级分类")S.stockCatTree=moveKeys(_t4,_mv);
   else if(_lv5==="二级分类")_t4[_cs5.c1]=moveKeys(_t4[_cs5.c1],_mv);
   else{var _a4=_t4[_cs5.c1][_cs5.c2],_ix4=_a4.indexOf(_mv),_jx4=_ix4+_dir;
    if(_ix4>=0&&_jx4>=0&&_jx4<_a4.length){
     var _tmp4=_a4[_ix4];_a4[_ix4]=_a4[_jx4];_a4[_jx4]=_tmp4}}
   save();render();break}
 case "stk-item-enable":{ensureStockCfg();
   var _ei=invById(id);if(!_ei)break;
   _ei.enabled=_ei.enabled===false?true:false;
   save();render();
   toast(_ei.name+(_ei.enabled?" 已启用":" 已停用，入库和成本卡选不到，历史单据保留"));break}
 case "stk-acct-save":{ensureStockCfg();
   S.stockRules.costMode=$("#acct-cost").value;
   S.stockRules.allowNegative=$("#acct-neg").checked;
   save();render();toast("核算设置已保存：计价方法 "+S.stockRules.costMode);break}
 case "stk-export-xlsx":{ensureStockCfg();
   var _erows=[["原料","一级分类","二级分类","三级分类小类","规格","单位","仓库","数量","成本价","供应商","批次效期","安全库存","条码","启用状态"]];
   S.inventory.forEach(function(i){invCatMigrate(i);
    _erows.push([i.name,i.cat1||"",i.cat2||"",i.cat3||"",i.spec||"",i.unit||"",
     i.warehouse||"",i.qty||0,i.cost||0,i.supplier||"",i.expire||"",
     i.warn||0,i.barcode||"",i.enabled===false?"停用":"启用"])});
   impDownloadXlsx(_erows,"原料导出.xlsx");
   toast("原料已导出 Excel，共 "+S.inventory.length+" 种");break}
 }
}
/* 巨型事件分发拆分：库存模块动作（原 switch 内 stock- 分支原样搬出） */
function handleStockAct(act,el,id){
 switch(act){
 case "stock-filter":stockQ=$("#stk-q").value.trim();stockStatus=$("#stk-status").value;render();break;
 case "stock-cat":stockCat=id;stockCat2="全部";stockCat3="全部";render();break;
 case "stock-cat-filter":
   stockCat=$("#stk-cat1").value;stockCat2=$("#stk-cat2").value;
   stockCat3=$("#stk-cat3").value;render();break;
 case "stock-move":{ensureStockCfg();
   var sm=S.inventory.filter(function(i){return i.id===id})[0];
   var kind=el.getAttribute("data-kind");
   var titles={in:"入库",out:"出库",loss:"登记损耗"};
   showModal("<h2>"+titles[kind]+" · "+esc(sm.name)+"</h2>"
    +"<p class='muted'>当前库存 "+sm.qty+" "+esc(sm.unit)+" · 预警线 "+sm.warn
    +" · 成本 "+money(sm.cost||0)+"/"+esc(sm.unit)+"</p>"
    +'<label class="f"><span>'+titles[kind]+"数量（"+esc(sm.unit)+'）</span>'
    +'<input id="sm-qty" type="number" step="0.1" value="'+(kind==="in"?10:1)+'" min="0"></label>'
    +(kind==="in"?'<label class="f"><span>入库类型</span><select id="sm-intype">'
      +"<option>采购入库</option><option>后厨退料</option><option>调拨退回</option><option>其他入库</option></select></label>"
      +'<label class="f"><span>供应商</span><select id="sm-sup">'
      +S.suppliers.map(function(s){return '<option'+(sm.supplier===s.name?" selected":"")+">"+esc(s.name)+"</option>"}).join("")
      +'</select></label><label class="f"><span>进货单价（元/'+esc(sm.unit)+'）</span>'
      +'<input id="sm-price" type="number" step="0.1" value="'+(sm.cost||0)+'"></label>'
      +'<label class="f"><span>到期日期</span><input id="sm-expire" type="date" value="'+esc(sm.expire||daysFromNow(30))+'"></label>':"")
    +(sm.buyUnit&&sm.buyUnit!==sm.unit&&sm.buyRate>1
      ?'<label class="f"><span>按哪个单位填数量</span><select id="sm-unitmode">'
       +'<option value="stock">库存单位（'+esc(sm.unit)+'）</option>'
       +'<option value="buy">采购单位（'+esc(sm.buyUnit)+"，1"
       +esc(sm.buyUnit)+"="+sm.buyRate+esc(sm.unit)+"）</option></select></label>":"")
    +(kind==="out"?'<label class="f"><span>出库用途</span><select id="sm-note">'
      +"<option>后厨领用</option><option>宴会备料</option><option>员工餐</option><option>调拨其他门店</option></select></label>"
      +'<label class="f"><span>领用人 / 调拨到哪家店</span><input id="sm-who" placeholder="领用人姓名，或调拨的目标门店"></label>':"")
    +(kind==="loss"?'<label class="f"><span>损耗原因</span><select id="sm-note">'
      +"<option>变质过期</option><option>操作损耗</option><option>称重误差</option><option>盘点差异</option><option>破损洒漏</option></select></label>"
      +(S.stockRules.lossApproveAmt>0
        ?'<label class="switch"><input type="checkbox" id="sm-approved"> 损耗金额超过 '
         +money(S.stockRules.lossApproveAmt)+' 时老板已审批</label>':""):"")
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="stock-move-do" data-kind="'+kind+'" data-id="'+id+'">确认'+titles[kind]+"</button></div>");break}
 case "stock-move-do":{ensureStockCfg();if(stockLockedBlock())break;
   var smd=invById(id);
   var mkind=el.getAttribute("data-kind");
   var mq=parseFloat($("#sm-qty").value)||0;
   if(mq<=0){toast("填数量");break}
   var umEl=$("#sm-unitmode");
   if(umEl&&umEl.value==="buy")mq=r2(mq*(smd.buyRate||1));
   if(mkind==="in"){
    var smExp=$("#sm-expire").value||smd.expire;
    if(smExp&&smExp<localToday()){
     toast(smd.name+"已过期不能入库");break}
    smd.supplier=$("#sm-sup").value;
    var mp=parseFloat($("#sm-price").value)||0;
    var oldCost=smd.cost||0;
    invAdd(smd,mq,mp,smExp);
    /* T261 流水金额按实际入库金额（量x进价），不按入库后加权成本 */
    stockLedgerAdd("入库",smd,mq,(($("#sm-intype")||{}).value||"采购入库")
     +" · 供应商 "+smd.supplier
     +" 单价 "+money(mp)+" · 成本价 "+money(oldCost)
     +" → "+money(smd.cost||0)+"（"+S.stockRules.costMode+"）",
     r2(mq*(mp>0?mp:oldCost)));
    log("库存入库",smd.name+" +"+mq+smd.unit)}
   else{if(!S.stockRules.allowNegative&&mq>smd.qty){
     toast("库存只有 "+smd.qty+smd.unit+"，库存不足");break}
    if(mkind==="loss"&&S.stockRules.lossApproveAmt>0
     &&mq*(smd.cost||0)>S.stockRules.lossApproveAmt
     &&!($("#sm-approved")||{}).checked){
     toast("这笔损耗 "+money(mq*(smd.cost||0))
      +" 超过审批线，老板审批后勾上再确认");break}
    invConsume(smd,mq);
    if(mkind==="loss"){smd.loss=r2((smd.loss||0)+mq);
     stockLedgerAdd("损耗",smd,-mq,$("#sm-note").value);
     log("库存损耗",smd.name+" "+mq+smd.unit
      +"（"+$("#sm-note").value+"）")}
    else{var who=($("#sm-who")||{}).value||"";
     stockLedgerAdd("出库",smd,-mq,$("#sm-note").value
      +(who.trim()?" · "+who.trim():""));
     log("库存出库",smd.name+" -"+mq+smd.unit)}}
   save();closeModal();render();
   toast(smd.name+" 库存已更新：剩 "+smd.qty+smd.unit);
   if(smd.qty<=smd.warn&&S.stockRules.warnVoice)
    announce("stock","库存预警，"+smd.name+" 只剩 "+smd.qty+smd.unit);
   break}
 case "stock-loss":{var sl=S.inventory.filter(function(i){return i.id===id})[0];
   showModal("<h2>登记损耗 · "+esc(sl.name)+"</h2><p class='muted'>当前库存 "+sl.qty+" "+esc(sl.unit)+"</p>"
    +'<label class="f"><span>损耗数量（'+esc(sl.unit)+'）</span><input id="loss-qty" type="number" value="1" min="0"></label>'
    +'<label class="f"><span>原因</span><select id="loss-reason"><option>变质过期</option><option>操作损耗</option><option>称重误差</option><option>盘点差异</option></select></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="stock-loss-do" data-id="'+id+'">确认登记</button></div>');break}
 case "stock-loss-do":{ensureStockCfg();if(stockLockedBlock())break;var sl2=S.inventory.filter(function(i){return i.id===id})[0];
   var lq=parseFloat($("#loss-qty").value)||0;
   if(lq<=0){toast("填损耗数量");break}
   lq=Math.min(lq,sl2.qty);invConsume(sl2,lq);
   sl2.loss=r2((sl2.loss||0)+lq);
   stockLedgerAdd("损耗",sl2,-lq,$("#loss-reason").value);
   log("库存损耗",sl2.name+" "+lq+sl2.unit+"（"+$("#loss-reason").value+"）");
   save();closeModal();render();toast("损耗已登记");break}
 case "stock-edit":{ensureStockCfg();
   var se=S.inventory.filter(function(i){return i.id===id})[0];
   showModal("<h2>编辑原料 · "+esc(se.name)+"</h2>"
    +'<div class="mp-form">'
    +'<label class="f"><span>原料名</span><input id="se-name" value="'+esc(se.name)+'"></label>'
    +cat3FieldsHtml("se",se)
    +'<label class="f"><span>库存数量</span><input id="se-qty" type="number" step="0.1" value="'+se.qty+'"></label>'
    +'<label class="f"><span>单位</span><input id="se-unit" value="'+esc(se.unit)+'"></label>'
    +'<label class="f"><span>预警线</span><input id="se-warn" type="number" step="0.1" value="'+se.warn+'"></label>'
    +'<label class="f"><span>成本价</span><input id="se-cost" type="number" step="0.1" value="'+(se.cost||0)+'"></label>'
    +'<label class="f"><span>供应商</span><select id="se-sup"><option value="">未设置</option>'
    +S.suppliers.map(function(s){return '<option'+(se.supplier===s.name?" selected":"")+">"+esc(s.name)+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>到期日期</span><input id="se-expire" type="date" value="'+esc(se.expire||"")+'"></label>'
    +'<label class="f"><span>存放位置</span><input id="se-loc" value="'+esc(se.location||"")+'"></label>'
    +'<label class="f"><span>条码</span><input id="se-barcode" value="'+esc(se.barcode||"")+'"></label>'
    +'<label class="f"><span>所在仓库</span><select id="se-warehouse">'
    +S.warehouses.map(function(w){
      return "<option"+(se.warehouse===w?" selected":"")+">"+esc(w)+"</option>"}).join("")
    +"</select></label>"
    +'<label class="f"><span>采购单位</span><input id="se-buyunit" value="'+esc(se.buyUnit||se.unit)+'"></label>'
    +'<label class="f"><span>换算（1采购单位=几库存单位）</span><input id="se-buyrate" type="number" step="0.01" value="'+(se.buyRate||1)+'"></label>'
    +'<label class="f"><span>保质期（天）</span><input id="se-shelf" type="number" value="'+(se.shelfDays||0)+'"></label>'
    +'<label class="f"><span>库存上限（0=不提醒）</span><input id="se-max" type="number" step="0.1" value="'+(se.maxQty||0)+'"></label>'
    +"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="stock-edit-do" data-id="'+id+'">保存</button></div>',true);
   cat3Bind("se");break}
 case "stock-edit-do":{ensureStockCfg();
   var sed=invById(id);if(!sed)break;
   var newName=$("#se-name").value.trim()||sed.name;
   if(newName!==sed.name){
    if(invByName(newName)){toast("已有原料 "+newName);break}
    S.recipes.forEach(function(r){r.items.forEach(function(x){
     if(x.name===sed.name)x.name=newName})});
    S.dishes.forEach(function(d){
     if(d.costCard&&d.costCard.items)d.costCard.items.forEach(
      function(x){if(x.name===sed.name)x.name=newName})});
    S.purchaseOrders.forEach(function(p){p.items.forEach(function(x){
     if(x.name===sed.name)x.name=newName})});
    S.inventory.forEach(function(i){
     if(i.semiRecipe)i.semiRecipe.items.forEach(function(x){
      if(x.invId===sed.id)x.name=newName})});
    sed.name=newName}
   var seCats=cat3Read("se");
   sed.cat=seCats.cat;sed.cat1=seCats.cat1;
   sed.cat2=seCats.cat2;sed.cat3=seCats.cat3;
   sed.unit=$("#se-unit").value.trim()||sed.unit;
   sed.warn=Math.max(0,parseFloat($("#se-warn").value)||0);
   sed.supplier=$("#se-sup").value;sed.expire=$("#se-expire").value;
   sed.location=$("#se-loc").value.trim();
   sed.barcode=$("#se-barcode").value.trim();
   sed.warehouse=$("#se-warehouse").value;
   sed.buyUnit=$("#se-buyunit").value.trim()||sed.unit;
   sed.buyRate=Math.max(0.01,parseFloat($("#se-buyrate").value)||1);
   sed.shelfDays=Math.max(0,parseInt($("#se-shelf").value,10)||0);
   sed.maxQty=Math.max(0,parseFloat($("#se-max").value)||0);
   var newCost=Math.max(0,parseFloat($("#se-cost").value)||0);
   if(newCost!==(sed.cost||0)){
    (sed.batches||[]).forEach(function(bt){bt.price=newCost});
    sed.cost=newCost}
   var newQty=Math.max(0,parseFloat($("#se-qty").value)||0);
   var qDiff=r2(newQty-sed.qty);
   if(qDiff>0){invAdd(sed,qDiff,newCost,sed.expire);
    stockLedgerAdd("盘点调整",sed,qDiff,"编辑原料改数量")}
   else if(qDiff<0){invConsume(sed,-qDiff);
    stockLedgerAdd("盘点调整",sed,qDiff,"编辑原料改数量")}
   invSync(sed);
   log("编辑原料",sed.name);save();closeModal();render();
   toast("原料已保存："+sed.name);break}
 case "stock-del":{ensureStockCfg();
   var sd=invById(id);if(!sd)break;
   var usedN=S.dishes.filter(function(d){
     return costCardOf(d).items.some(function(x){
      return x.invId===sd.id})}).length;
   if(!confirm("删除原料「"+sd.name+"」？当前库存 "+sd.qty+sd.unit
     +"、库存值 "+money(sd.qty*(sd.cost||0))
     +(usedN?"，"+usedN+" 道菜成本卡会标红未绑定":"")+"。删了不能恢复。"))break;
   S.inventory=S.inventory.filter(function(i){return i.id!==id});
   log("删除原料",sd.name);save();render();
   toast("已删除原料 "+sd.name
    +(usedN?"，"+usedN+" 道菜成本卡里标红未绑定，去重新绑定":""));break}
 case "stock-add":{ensureStockCfg();
   var sn=$("#st-name").value.trim();
   if(!sn){toast("填原料名");break}
   if(invByName(sn)){toast("已有这个原料，在卡片上点入库");break}
   var stCats=cat3Read("st");
   var newItem={id:uid("s"),name:sn,cat:stCats.cat,cat1:stCats.cat1,
    cat2:stCats.cat2,cat3:stCats.cat3,
    qty:0,spec:($("#st-spec")||{}).value?$("#st-spec").value.trim():"",
    unit:$("#st-unit").value.trim()||"份",
    buyUnit:$("#st-buyunit").value.trim()
     ||$("#st-unit").value.trim()||"份",
    buyRate:Math.max(0.01,parseFloat($("#st-buyrate").value)||1),
    warn:Math.max(0,parseFloat($("#st-warn").value)||0),
    maxQty:Math.max(0,parseFloat($("#st-max").value)||0),
    cost:Math.max(0,parseFloat($("#st-cost").value)||0),
    barcode:$("#st-barcode").value.trim(),
    shelfDays:parseInt($("#st-shelf").value,10)||0,
    supplier:$("#st-sup").value,expire:$("#st-expire").value,
    location:$("#st-loc").value.trim(),warehouse:$("#st-warehouse").value,loss:0,batches:[]};
   var addQty=Math.max(0,parseFloat($("#st-qty").value)||0);
   if(addQty>0&&newItem.expire&&newItem.expire<localToday()){
    toast(sn+"已过期不能入库");break}
   S.inventory.unshift(newItem);
   if(addQty>0)invAdd(newItem,addQty,newItem.cost,newItem.expire);
   stockLedgerAdd("新增原料",newItem,addQty,"手工新增");
   log("新增原料",sn);save();closeModal();if(stockTab!=="set")stockTab="list";render();
   toast("原料已新增："+sn);break}
 case "stock-close-undo":{ensureStockCfg();
   var undoDoc=(S.stockCloses||[]).filter(function(c){
    return c.id===id})[0];
   S.stockCloses=(S.stockCloses||[]).filter(function(c){
    return c.id!==id});
   if(undoDoc)log("反月结",undoDoc.no+" "+undoDoc.month);
   save();stockTab="settle";render();
   toast("已反月结，改完重新生成月结单");break}
   case "stock-tab":{var _sv=el.getAttribute("data-v")||"list";
   if(_sv.indexOf("crep:")===0){window._stkRepSet="chain";repSubByCat.stock=_sv.slice(5);stockTab="report"}
   else if(_sv.indexOf("rep:")===0){window._stkRepSet="main";repSubByCat.stock=_sv.slice(4);stockTab="report"}
   else stockTab=_sv}
   if(view!=="stock")view="stock";render();break;
 case "stock-add-open":stockAddModal();break;
 case "stock-batches":stockBatchesModal(id);break;
 case "stock-close-do":{ensureStockCfg();
   var closeMonth=stockCloseTarget().month;
   var closeCalc=stockCloseCalc(closeMonth);
   var closeDoc=Object.assign({id:uid("yj"),
    no:"YJ"+closeMonth.replace("-",""),
    time:localToday()+" "+nowT()},closeCalc);
   S.stockCloses=S.stockCloses.filter(function(c){
    return c.month!==closeMonth});
   S.stockCloses.unshift(closeDoc);
   log("月结",closeDoc.no+" 期末库存值 "+money(closeDoc.closing)
    +" 成本结转 "+money(closeDoc.cogs));
   save();stockTab="settle";render();
   toast("月结单 "+closeDoc.no+(closeDoc.provisional
     ?" 暂估已生成（未到月底，可重算，不作下月期初）：期末库存值 "
     :" 已生成：期末库存值 ")
    +money(closeDoc.closing)+"，成本结转 "+money(closeDoc.cogs));break}
 case "stock-close-export":{ensureStockCfg();
   if(!S.stockCloses.length){toast("先生成月结单");break}
   var ycsv="月结单号,月份,状态,生成时间,期初库存值,入库金额,成本结转,损耗退货,盘点调整,期末库存值\n"
    +S.stockCloses.map(function(c){
      return[c.no,c.month,c.provisional?"暂估":"已月结",c.time,c.opening,c.inAmt,c.cogs,
       c.lossAmt,c.adjAmt,c.closing].map(function(v){
        return csvCell(v)
       }).join(",")}).join("\n");
   impDownloadXlsxFromCsv(ycsv,"库存月结单-"+today()+".xlsx");
   toast("月结单已导出");break}
 case "stock-rules-save":{ensureStockCfg();
   Object.assign(S.stockRules,{allowNegative:$("#sr-neg").checked,
    warnVoice:$("#sr-voice").checked,autoSoldout:$("#sr-soldout").checked,
    expireDays:parseInt($("#sr-expire").value,10)||3,
    costMode:$("#sr-cost").value,countCycle:$("#sr-cycle").value,
    approveAmt:parseFloat($("#sr-approve").value)||0,
    lossApproveAmt:parseFloat($("#sr-lossapprove").value)||0});
   log("库存设置","自动扣减"+(S.stockRules.autoDeduct?"开":"关"));
   save();render();toast("库存设置已保存");break}
 case "stock-report-export":{ensureStockCfg();var sr=window._stkReport;
   if(!sr){toast("先打开库存报表再导出");break}
   var srows=[["库存报表 · 进销存",sr.label],
    ["采购入库金额",Math.round(sr.inAmt*100)/100],
    ["出库成本",Math.round(sr.outAmt*100)/100],
    ["售出扣减成本",Math.round(sr.deductAmt*100)/100],
    ["损耗金额",Math.round(sr.lossAmt*100)/100],
    ["采购退货金额",Math.round(sr.retAmt*100)/100],
    ["菜品销售额",Math.round(sr.dishRev*100)/100],
    ["菜品食材成本",Math.round(sr.dishCost*100)/100],
    ["菜品毛利",Math.round((sr.dishRev-sr.dishCost)*100)/100],
    ["原料","分类","单位","期初","入库","出库/扣减","损耗/退货","盘点调整","期末","期末金额"]];
   S.inventory.forEach(function(i){
    var m=sr.moves[i.name]||{inn:0,out:0,loss:0,adj:0};
    var open=Math.round((i.qty-m.inn+m.out+m.loss-m.adj)*100)/100;
    srows.push([i.name,i.cat,i.unit,open,Math.round(m.inn*100)/100,
     Math.round(m.out*100)/100,Math.round(m.loss*100)/100,
     Math.round(m.adj*100)/100,i.qty,Math.round(i.qty*(i.cost||0)*100)/100])});
   csvDownload("进销存报表-"+today()+".csv",srows);
   toast("进销存报表已导出（"+sr.label+"）");break}
 case "stock-report-print":{ensureStockCfg();var sr2=window._stkReport;
   if(!sr2){toast("先打开库存报表再打印");break}
   var slines=["库存报表 "+sr2.label+" "+today(),"------------------------------",
    "库存总值 "+money(sr2.totalVal),
    "采购入库 "+money(sr2.inAmt)+" · 出库成本 "+money(sr2.outAmt),
    "售出扣减成本 "+money(sr2.deductAmt)+" · 损耗 "+money(sr2.lossAmt),
    "菜品销售额 "+money(sr2.dishRev)+" · 食材成本 "+money(sr2.dishCost),
    "菜品毛利 "+money(sr2.dishRev-sr2.dishCost)
     +"（毛利率 "+(sr2.dishRev?((sr2.dishRev-sr2.dishCost)/sr2.dishRev*100).toFixed(1):0)+"%）",
    "------------------------------","进销存汇总"];
   S.inventory.forEach(function(i){
    var m=sr2.moves[i.name]||{inn:0,out:0,loss:0,adj:0};
    slines.push(i.name+" 期末 "+i.qty+i.unit+" · 入 "+Math.round(m.inn*100)/100
     +" · 出 "+Math.round(m.out*100)/100+" · 值 "+money(i.qty*(i.cost||0)))});
   enqueuePrint("库存报表",slines.join("\n"),"前台","");
   toast("库存报表已送打印");break}
 case "stock-export":{ensureStockCfg();
   var sRows=[["原料","一级分类","二级分类","三级分类小类","单位","仓库","数量","成本价","供应商","批次效期","安全库存","库位","条码","库存上限","采购单位","采购换算","保质期天数"]];
   S.inventory.forEach(function(i){
    invCatMigrate(i);
    var bs=(i.batches||[]).filter(function(b){return b.qty>0});
    if(!bs.length)sRows.push([i.name,i.cat1,i.cat2,i.cat3,i.unit,
     i.warehouse||"",i.qty,i.cost||0,i.supplier||"",i.expire||"",
     i.warn||0,i.location||"",i.barcode||"",i.maxQty||0,
     i.buyUnit||"",i.buyRate||1,i.shelfDays||0]);
    else bs.forEach(function(b){sRows.push([i.name,i.cat1,i.cat2,i.cat3,
     i.unit,b.wh||i.warehouse||"",b.qty,b.price||0,i.supplier||"",
     b.expire||"",i.warn||0,i.location||"",i.barcode||"",
     i.maxQty||0,i.buyUnit||"",i.buyRate||1,i.shelfDays||0])})});
   impDownloadXlsx(sRows,S.store.name+"-当前库存-"+today()+".xlsx","当前库存");
   toast("当前库存已导出（按批次，可改完再导入）");break}
 case "stock-template":case "stock-template-xlsx":{
   var stkTplRows=[["原料*","一级分类","二级分类","三级分类小类","单位","仓库","数量","成本价","供应商","批次效期","安全库存","库位","条码","库存上限","采购单位","采购换算","保质期天数"],
    ["提示：带*为必填，原料必填；分类按一级/二级/三级填（如 食材/肉类/猪肉）；同名多行按多批次；本行不用删，导入自动跳过"],
    ["鸭血","食材","冻品","速冻面点","盒","冷冻仓",10,6,"蔬菜配送中心","2027-01-31",3,"冷冻柜","","","","",30],
    ["五花肉","食材","肉类","猪肉","斤","冷藏仓",12,14,"鑫源肉类批发","2026-12-25",5,"冷藏柜","","","","",3]];
   if(act==="stock-template-xlsx")impDownloadXlsx(stkTplRows,"库存导入模板.xlsx");
   else csvDownload("库存导入模板.csv",stkTplRows);
   toast("库存导入模板已下载，红色带*的是必填");break}
 }
}
/* 巨型事件分发拆分：采购模块动作（原 switch 内 po- 分支原样搬出） */
function handlePoAct(act,el,id){
 switch(act){
 case "po-gen":{ensureStockCfg();
   /* 自动订货建议：按近14天日均用量算建议量，扣掉已下单未到货的量，
      已有在途单覆盖的原料不再重复下单 */
   var pendingQty={};
   S.purchaseOrders.forEach(function(p){
    if(p.status!=="待到货"&&p.status!=="部分到货"
     &&p.status!=="申请待审批")return;
    (p.items||[]).forEach(function(x){
     var left=Math.max(0,x.qty-(x.receivedQty||0));
     pendingQty[x.name]=(pendingQty[x.name]||0)+left})});
   var lowItems=S.inventory.filter(function(i){
    return i.qty<=i.warn&&invSuggest(i)>(pendingQty[i.name]||0)});
   if(!lowItems.length){
    toast(S.inventory.some(function(i){return i.qty<=i.warn})
     ?"低库存原料已有在途采购单覆盖，不用重复下单"
     :"没有低库存原料，不用补货");break}
   var bySup={};
   lowItems.forEach(function(i){var sup=i.supplier||"未设置供应商";
    if(!bySup[sup])bySup[sup]=[];
    bySup[sup].push({name:i.name,
     qty:Math.max(1,invSuggest(i)-(pendingQty[i.name]||0)),
     unit:i.unit,price:i.cost||0})});
   var poN=0;
   var poNeedApprove=0;
   Object.keys(bySup).forEach(function(sup){
    var genAmt=bySup[sup].reduce(function(t,x){return t+x.qty*x.price},0);
    var genApprove=S.stockRules.approveAmt>0&&genAmt>S.stockRules.approveAmt;
    if(genApprove)poNeedApprove++;
    S.purchaseOrders.unshift({id:uid("po"),
     no:"CG"+localToday().replace(/-/g,"")+String(S.purchaseOrders.length+1).padStart(2,"0"),
     supplier:sup,status:genApprove?"申请待审批":"待到货",payStatus:"未付",createdAt:localToday()+" "+nowT(),items:bySup[sup]});poN++});
   log("生成补货单",lowItems.length+" 项原料 "+poN+" 张单");
   save();stockTab="buy";render();toast("已按供应商生成 "+poN+" 张补货单，共 "+lowItems.length+" 项原料"
    +(poNeedApprove?"，其中 "+poNeedApprove+" 张超审批线待批准":""));break}
 case "po-add":{ensureStockCfg();
   var poi=S.inventory.filter(function(i){return i.id===$("#po-item").value})[0];
   var poq=parseFloat($("#po-qty").value)||0;
   if(!poi||poq<=0){toast("选原料并填采购数量");break}
   S.purchaseOrders.unshift({id:uid("po"),
    no:"CG"+localToday().replace(/-/g,"")+String(S.purchaseOrders.length+1).padStart(2,"0"),
    supplier:$("#po-sup").value,status:"待到货",createdAt:localToday()+" "+nowT(),
    items:[{name:poi.name,qty:poq,unit:poi.unit,price:poi.cost||0}]});
   render();toast("采购单已下："+poi.name+" "+poq+poi.unit);break}
 case "po-receive":{ensureStockCfg();
   var por=S.purchaseOrders.filter(function(p){return p.id===id})[0];
   if(!por||por.status!=="待到货")break;
   por.items.forEach(function(x){
    var inv=S.inventory.filter(function(i){return i.name===x.name})[0];
    if(inv&&x.qty>0){invAdd(inv,x.qty,Math.max(0,x.price||0),inv.expire);
     stockLedgerAdd("采购入库",inv,x.qty,por.no+" · "+por.supplier,
      r2(x.qty*Math.max(0,x.price||0)))}});
   por.status="已到货";por.receivedAt=localToday()+" "+nowT();
   log("采购到货入库",por.no+" "+por.supplier);
   render();toast("采购单 "+por.no+" 已到货入库，库存已更新");break}
 case "po-edit":{ensureStockCfg();var poe=poById(id);if(!poe)break;
   if(["待到货","申请待审批"].indexOf(poe.status)<0){
    toast("采购单 "+poe.no+" 已"+poe.status+"，不能改量改价；到货后走退货");break}
   poModal({editId:poe.id,items:poe.items,supplier:poe.supplier,
    arrive:poe.arriveDate,docName:poe.docName});break}
 case "po-edit-save":{ensureStockCfg();var poes=poById(id);if(!poes)break;
   if(["待到货","申请待审批"].indexOf(poes.status)<0){
    toast("采购单 "+poes.no+" 已"+poes.status+"，不能修改");break}
   var poeItems=[];
   $$("#poRows .po-item").forEach(function(row){
    var nm=row.querySelector(".po-name").value.replace(/（剩.*）$/,"");
    var q=parseFloat(row.querySelector(".po-qty").value)||0;
    var p=parseFloat(row.querySelector(".po-price").value)||0;
    var inv=invByName(nm);
    if(inv&&q>0)poeItems.push({name:nm,qty:q,unit:inv.unit,price:p})});
   if(!poeItems.length){toast("填采购数量");break}
   poes.items=poeItems;poes.supplier=$("#po-sup2").value;
   poes.docName=($("#po-docname")||{}).value||poes.docName||"采购单";
   poes.arriveDate=($("#po-arrive")||{}).value||poes.arriveDate||"";
   var poeTotal=poeItems.reduce(function(t,x){
    return t+x.qty*x.price},0);
   poes.status=S.stockRules.approveAmt>0
    &&poeTotal>S.stockRules.approveAmt?"申请待审批":"待到货";
   log("修改采购单",poes.no+" "+poes.supplier+" "+money(poeTotal));
   save();closeModal();stockTab="buy";render();
   toast("采购单 "+poes.no+" 已修改，金额 "+money(poeTotal)
    +(poes.status==="申请待审批"?"，超审批线待批准":""));break}
 case "po-del":{var _delpo=poById(id);if(!_delpo)break;
   /* T329 已到货/已付款单是应付对账单据，删单库存流水还在账就断 */
   var _poProtected=["已到货","部分到货"].indexOf(_delpo.status)>=0
    ||(_delpo.payAmt||0)>0
    ||["已付","部分已付"].indexOf(_delpo.payStatus)>=0
    ||(_delpo.acceptances||[]).length>0
    ||(_delpo.payments||[]).length>0
    ||(_delpo.items||[]).some(function(x){
      return (x.receivedQty||0)>0});
   if(_poProtected){
    toast("采购单 "+_delpo.no+" 已到货/已付款，不能删除；"
     +"要冲账走采购退货，付款走供应商退款");break}
   if(["申请待审批","待到货","已驳回","已取消"]
     .indexOf(_delpo.status)>=0)poRestoreReq(_delpo);
   S.purchaseOrders=S.purchaseOrders.filter(function(p){return p.id!==id});
   save();render();toast("采购单已删除");break}
 case "po-open":poModal();break;
 case "po-compare-order":poModal({name:el.getAttribute("data-name"),
   supplier:el.getAttribute("data-supplier"),
   price:parseFloat(el.getAttribute("data-price"))||0});break;
 case "po-row-add":
   $("#poRows").insertAdjacentHTML("beforeend",poRowHtml({}));
   poRefresh();break;
 case "po-row-del":{var prow=el.closest(".po-item");
   if(prow)prow.remove();
   if(!$$("#poRows .po-item").length)
    $("#poRows").insertAdjacentHTML("beforeend",poRowHtml({}));
   poRefresh();break}
 case "po-save":{ensureStockCfg();
   var poItems=[];
   $$("#poRows .po-item").forEach(function(row){
    var nm=row.querySelector(".po-name").value.replace(/（剩.*）$/,"");
    var q=parseFloat(row.querySelector(".po-qty").value)||0;
    var p=parseFloat(row.querySelector(".po-price").value)||0;
    var inv=invByName(nm);
    if(inv&&q>0)poItems.push({name:nm,qty:q,unit:inv.unit,price:p})});
   if(!poItems.length){toast("填采购数量");break}
   var poTotal=poItems.reduce(function(t,x){
    return t+x.qty*x.price},0);
   var needApprove=S.stockRules.approveAmt>0
    &&poTotal>S.stockRules.approveAmt;
   S.purchaseOrders.unshift({id:uid("po"),
    no:"CG"+localToday().replace(/-/g,"")
     +String(S.purchaseOrders.length+1).padStart(2,"0"),
    supplier:$("#po-sup2").value,
    docName:($("#po-docname")||{}).value||"采购单",
    arriveDate:($("#po-arrive")||{}).value||"",
    reqId:($("#po-req-pick")||{}).value||"",
    status:needApprove?"申请待审批":"待到货",payStatus:"未付",
    createdAt:localToday()+" "+nowT(),items:poItems});
   stk2Ensure();var _rq=S.stk2.reqs.filter(function(r){
    return r.id===(($("#po-req-pick")||{}).value||"")})[0];
   if(_rq)_rq.status="已转采购";
   log("新建采购",$("#po-sup2").value+" "+poItems.length+" 项");
   save();closeModal();stockTab="po-hist";render();
   toast(needApprove?"采购金额 "+money(poTotal)
     +" 超过审批线，已提交审批，批准后才能到货入库"
     :"采购单已下："+poItems.length+" 项原料");break}
 case "po-receive-open":poReceiveModal(id);break;
 case "po-receive-do":{ensureStockCfg();if(stockLockedBlock())break;
   var por2=poById(id);if(!por2)break;
   if(poInboundBlock(por2)){toast(poInboundBlock(por2));break}
   var porBy=(($("#por-by")||{}).value||"").trim();
   if(!porBy){toast("填验收人，谁验收填谁");break}
   var porWh=($("#por-wh")||{}).value||"后厨仓";
   var gotN=0,rejN=0,capNotes=[],accItems=[];
   por2.items.forEach(function(x,idx){
    var q=parseFloat(($("#por-qty-"+idx)||{}).value)||0;
    var rej=parseFloat(($("#por-rej-"+idx)||{}).value)||0;
    var p=parseFloat(($("#por-price-"+idx)||{}).value)||0;
    if(q<0)q=0;if(rej<0)rej=0;
    var left=r2(x.qty-(x.receivedQty||0));
    if(q>left){capNotes.push(x.name+" 合格 "+q+" 超订货剩余 "
     +Math.max(0,left)+"，已封顶按 "+Math.max(0,left)+" 入库");
     q=Math.max(0,left)}
    var rejLeft=Math.max(0,r2(left-q));
    if(rej>rejLeft){capNotes.push(x.name+" 拒收 "+rej
     +" 超剩余 "+rejLeft+"，已封顶按 "+rejLeft+" 拒收");
     rej=rejLeft}
    if(rej>0){x.rejectedQty=r2((x.rejectedQty||0)+rej);rejN++}
    if(q>0){
     var inv=invByName(x.name);if(!inv)return;
     x.price=p>0?p:x.price;
     x.receivedQty=r2((x.receivedQty||0)+q);
     invAdd(inv,q,x.price,
      inv.shelfDays?daysFromNow(inv.shelfDays):inv.expire,porWh);
     inv.supplier=por2.supplier;
     stockLedgerAdd("采购入库",inv,q,por2.no+" · "+por2.supplier
      +" 单价 "+money(x.price)+" · 验收 "+porBy
      +(rej>0?" · 拒收 "+rej+esc(x.unit||""):""),
      r2(q*x.price),{by:porBy,wh:porWh});
     gotN++}
    if(q>0||rej>0)accItems.push({name:x.name,ok:r2(q),rej:r2(rej),
     price:x.price||0})});
   if(!gotN&&!rejN){toast("填合格或拒收数量");break}
   if(!Array.isArray(por2.acceptances))por2.acceptances=[];
   por2.acceptances.unshift({at:localToday()+" "+nowT(),by:porBy,
    wh:porWh,items:accItems});
   var allIn=por2.items.every(function(x){
    return (x.receivedQty||0)>=x.qty});
   var allClosed=por2.items.every(function(x){
    return (x.receivedQty||0)+(x.rejectedQty||0)>=x.qty});
   var anyIn=por2.items.some(function(x){return (x.receivedQty||0)>0});
   /* 拒收默认等补送：合格没收满保持部分到货可继续验收；
      勾了不再补送才关闭剩余（有入库=已到货、全拒收=已拒收） */
   var porClose=($("#por-close")||{}).checked;
   por2.status=allIn?"已到货"
    :(porClose&&allClosed)?(anyIn?"已到货":"已拒收")
    :(anyIn||rejN)?"部分到货":"待到货";
   por2.receivedAt=localToday()+" "+nowT();
   if(!por2.payStatus)por2.payStatus="未付";
   log("采购入库验收",por2.no+" "+por2.supplier+" "+por2.status
    +" 验收人 "+porBy+" 入 "+porWh
    +(rejN?" 拒收 "+rejN+" 项":""));
   save();closeModal();stockTab="buy";render();
   toast("采购单 "+por2.no+" "+por2.status+"，验收人 "+porBy
    +(rejN?"，拒收 "+rejN+" 项不入库":"")
    +(capNotes.length?"；"+capNotes.join("；"):""));break}
 case "po-return-open":poReturnModal(id);break;
 case "po-return-do":{ensureStockCfg();if(stockLockedBlock())break;
   var prt=poById(id);if(!prt)break;
   var retAmt=0,retN=0,retNotes=[];
   prt.items.forEach(function(x,idx){
    var q=parseFloat(($("#prt-qty-"+idx)||{}).value)||0;
    if(q<=0)return;
    var inv=invByName(x.name);if(!inv)return;
    /* 选了验收批次按该批原价冲应付，退量不超过该批剩余 */
    var unitPrice=x.price||0,batchItem=null,batchAt="";
    var batchSel=($("#prt-batch-"+idx)||{}).value||"";
    if(batchSel){
     var bp=batchSel.split(":"),bAcc=(prt.acceptances||[])[+bp[0]];
     var bIt=bAcc&&(bAcc.items||[])[+bp[1]];
     if(!bIt||bIt.name!==x.name){
      retNotes.push(x.name+" 批次不对，未退");return}
     var bRemain=poReturnBatches(prt,x).filter(function(b){
      return b.ai===+bp[0]&&b.ii===+bp[1]})[0];
     var bLeft=bRemain?bRemain.remain:0;
     if(q>bLeft){retNotes.push(x.name+" 退 "+q+" 超该批剩余 "
      +bLeft+"，已封顶");q=bLeft}
     unitPrice=bIt.price||0;batchItem=bIt;batchAt=bAcc.at||""}
    q=Math.min(q,inv.qty,x.receivedQty!=null?x.receivedQty:x.qty);
    if(q<=0)return;
    q=r2(q);
    var retCost=invConsume(inv,q);
    if(batchItem)batchItem.ret=r2((batchItem.ret||0)+q);
    x.returnedQty=r2((x.returnedQty||0)+q);
    x.receivedQty=r2((x.receivedQty!=null?x.receivedQty:x.qty)-q);
    retAmt+=q*unitPrice;retN++;
    stockLedgerAdd("采购退货",inv,-q,prt.no+" · "+prt.supplier
     +(batchItem?" · 退 "+batchAt+" 批次 单价 "+money(unitPrice):"")
     +" · "+$("#prt-note").value,-r2(q*unitPrice),
     {costAmt:r2(retCost)})});
   if(!retN){toast(retNotes.length?retNotes.join("；"):"填退货数量");break}
   prt.returnAmt=r2((prt.returnAmt||0)+retAmt);
   /* 已付款超过退货后应付：生成供应商退款/抵扣记录，对账平 */
   var dueAfter=poReceivedAmount(prt);
   var paidBefore=prt.payAmt!=null?prt.payAmt
    :(prt.payStatus==="已付"?dueAfter+retAmt:0);
   if(prt.payAmt==null&&paidBefore>0)prt.payAmt=r2(paidBefore);
   var overPaid=r2(Math.max(0,paidBefore-dueAfter));
   prt.refundDue=overPaid;
   var newRefund=0;
   if(overPaid>0){
    if(!Array.isArray(prt.supplierRefunds))prt.supplierRefunds=[];
    var refundedAlready=prt.supplierRefunds.reduce(function(t,x){
     return t+(x.amt||0)},0);
    newRefund=r2(Math.max(0,overPaid-refundedAlready));
    if(newRefund>0)prt.supplierRefunds.unshift({id:uid("srf"),
     at:localToday()+" "+nowT(),amt:newRefund,
     returnAmt:r2(retAmt),status:"待供应商退款/抵扣",
     by:loginPersonName()||""})}
   prt.payStatus=paidBefore>=dueAfter&&dueAfter>0?"已付"
    :paidBefore>0&&dueAfter>0?"部分已付"
    :dueAfter<=0&&paidBefore>0?"已付":"未付";
   log("采购退货",prt.no+" 退 "+money(retAmt)
    +(newRefund>0?"，待供应商退款 "+money(newRefund):""));
   save();closeModal();stockTab="buy";render();
   toast("采购退货已登记，退 "+money(retAmt)
    +(overPaid>0?"，已付超应付，待供应商退款/抵扣 "+money(overPaid):"")
    +(retNotes.length?"；"+retNotes.join("；"):""));break}
 case "po-cancel":{var poc=poById(id);
   if(!poc){toast("采购单不存在");break}
   if(poc.status==="待到货"||poc.status==="申请待审批"){poc.status="已取消";
    var _crq=poRestoreReq(poc);
    log("取消采购单",poc.no
     +(_crq?"，申购单 "+_crq.no+" 恢复待采购":""));save();render();
    toast("采购单 "+poc.no+" 已取消"
     +(_crq?"，申购单已恢复待采购":""));break}
   /* T310 部分到货: 关闭剩余(剩余记closedQty不记拒收, 已入库/应付不变) */
   if(poc.status==="部分到货"){
    var _closed=[],_anyIn=false;
    (poc.items||[]).forEach(function(x){
     if((x.receivedQty||0)>0)_anyIn=true;
     var _left=r2(Math.max(0,(x.qty||0)-(x.receivedQty||0)
      -(x.rejectedQty||0)-(x.closedQty||0)));
     if(_left>0){x.closedQty=r2((x.closedQty||0)+_left);
      _closed.push(x.name+" "+_left+(x.unit||""))}});
    poc.closedAt=localToday()+" "+nowT();
    poc.status=_anyIn?"已到货":"已拒收";
    var _dueC=poReceivedAmount(poc);
    if(!(_dueC>0)&&!((poc.payAmt||0)>0))poc.payStatus="未付";
    log("关闭采购剩余",poc.no+" 关闭剩余 "+(_closed.join("、")||"无")
     +"，状态 "+poc.status+"，应付按实收 "+money(_dueC));
    save();render();
    toast(poc.no+" 已关闭剩余"+(_closed.length?"（"+_closed.join("、")
     +"不再补送）":"")+"，"+poc.status+"，应付按实收 "+money(_dueC));break}
   toast(poc.no+" 状态是「"+poc.status+"」，不能取消"
    +(poc.status==="已到货"?"；要冲账走采购退货":""));break}
 case "po-pay":{var pop=poById(id);if(!pop)break;
   var popAmt=poReceivedAmount(pop);
   var popPaid=pop.payAmt!=null?pop.payAmt
    :(pop.payStatus==="已付"?popAmt:0);
   showModal("<h2>供应商付款 · "+esc(pop.no)+"</h2>"
    +'<p class="muted">'+esc(pop.supplier)+" · 应付 "+money(popAmt)
    +" · 已付 "+money(popPaid)+" · 还欠 "+money(Math.max(0,popAmt-popPaid))
    +((pop.refundDue||0)>0?" · 待供应商退款/抵扣 "+money(pop.refundDue):"")
    +"</p>"
    +((pop.supplierRefunds||[]).length?pop.supplierRefunds.map(function(x){
      return '<p class="muted">供应商退款记录 '+esc(x.at||"")+" "
       +money(x.amt||0)+" · "+esc(x.status||"")+"</p>"}).join(""):"")
    +'<label class="f"><span>这次付多少（元）</span>'
    +'<input id="pop-amt" type="number" step="0.01" min="0" value="'
    +Math.max(0,r2(popAmt-popPaid))+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +((pop.refundDue||0)>0?'<button class="btn" data-act="po-refund-settle" data-id="'+pop.id+'">供应商已退款/已抵扣</button>':"")
    +'<button class="btn pri big" data-act="po-pay-do" data-id="'+pop.id+'">确认付款</button></div>');
   break}
 case "po-pay-do":{var pop2=poById(id);if(!pop2){toast("采购单不存在");break}
   var popAmt2=poReceivedAmount(pop2);
   /* T319 零应付(未到货/全拒收/已退完)付款是假成功: 拦截不改payStatus */
   if(!(popAmt2>0)){toast(pop2.no+" 还没到货或没有应付（应付 "+money(popAmt2)
     +"），不能付款");break}
   var popPaid2=pop2.payAmt!=null?pop2.payAmt
    :(pop2.payStatus==="已付"?popAmt2:0);
   var popAdd=Math.min(Math.max(0,parseFloat(($("#pop-amt")||{}).value)||0),
    Math.max(0,popAmt2-popPaid2));
   if(!(popAdd>0)){toast(popPaid2>=popAmt2
     ?pop2.no+" 已付清，应付 "+money(popAmt2)+" 已付 "+money(popPaid2)+"，不用再付"
     :"填这次付多少（大于0）");break}
   pop2.payAmt=r2(popPaid2+popAdd);
   pop2.payStatus=popAmt2>0&&pop2.payAmt>=popAmt2?"已付"
    :pop2.payAmt>0?"部分已付":"未付";
   if(!Array.isArray(pop2.payments))pop2.payments=[];
   if(popAdd>0)pop2.payments.unshift({at:localToday()+" "+nowT(),
    amt:r2(popAdd),by:loginPersonName()||""});
   pop2.refundDue=r2(Math.max(0,pop2.payAmt-popAmt2));
   log("采购付款",pop2.no+" 付 "+money(popAdd)+" "+pop2.payStatus);
   save();closeModal();stockTab="buy";render();
   toast(pop2.no+" "+pop2.payStatus+"，已付 "+money(pop2.payAmt)
    +" / 应付 "+money(popAmt2));break}
 case "po-refund-settle":{var prs=poById(id);if(!prs)break;
   var prsDue=poReceivedAmount(prs);
   var prsPaid=prs.payAmt!=null?prs.payAmt
    :(prs.payStatus==="已付"?prsDue:0);
   var prsOver=r2(Math.max(0,prsPaid-prsDue));
   if(prsOver<=0){toast("没有待供应商退款");break}
   prs.payAmt=r2(prsPaid-prsOver);prs.refundDue=0;
   prs.payStatus=prsDue>0&&prs.payAmt>=prsDue?"已付":prs.payAmt>0&&prsDue>0?"部分已付":"未付";
   (prs.supplierRefunds||[]).forEach(function(x){
    if(x.status==="待供应商退款/抵扣")x.status="已退款/已抵扣"});
   if(!Array.isArray(prs.payments))prs.payments=[];
   prs.payments.unshift({at:localToday()+" "+nowT(),amt:-prsOver,
    by:loginPersonName()||"",note:"供应商退款/抵扣"});
   log("供应商退款",prs.no+" 退回/抵扣 "+money(prsOver));
   save();closeModal();stockTab="buy";render();
   toast(prs.no+" 供应商已退款/抵扣 "+money(prsOver)
    +"，已付 "+money(prs.payAmt)+" / 应付 "+money(prsDue));break}
 case "po-approve":{var poa=poById(id);
   if(poa&&poa.status==="申请待审批"){poa.status="待到货";
    log("采购审批",poa.no+" 已批准");save();render();
    toast(poa.no+" 已批准，可以到货入库")}break}
 case "po-reject":{var porj=poById(id);
   if(porj&&porj.status==="申请待审批"){porj.status="已驳回";
    var _rrq=poRestoreReq(porj);
    log("采购审批",porj.no+" 已驳回"
     +(_rrq?"，申购单 "+_rrq.no+" 恢复待采购":""));save();render();
    toast(porj.no+" 已驳回"
     +(_rrq?"，申购单已恢复待采购，可重新转采购":""))}break}
 }
}
/* 巨型事件分发拆分：集团模块动作（原 switch 内 grp- 分支原样搬出） */
function handleGrpAct(act,el,id){
 switch(act){
 case "grp-sync-stores":{
   var gs0=currentGroup();if(!gs0){toast("先登录集团账号");break}
   var gkey=el.getAttribute("data-v"),gall=el.getAttribute("data-t")==="all";
   if(!gs0.syncStores)gs0.syncStores={};
   gs0.syncStores[gkey]=gall?groupStores(gs0).map(function(x){return x.id}):[];
   log("集团统一设置勾选门店",grpSyncLabel(gkey)+" 已勾选 "+gs0.syncStores[gkey].length+" 家");
   save();render();
   toast(grpSyncLabel(gkey)+(gall?"已全选门店":"已清空门店"));break}
 case "grp-item-stores":{
   var gi0=currentGroup();if(!gi0){toast("先登录集团账号");break}
   var gkind=el.getAttribute("data-t"),giall=el.getAttribute("data-v")==="all";
   var gitem=grpItemByKind(gkind,id);if(!gitem)break;
   gitem.storeIds=giall?groupStores(gi0).map(function(x){return x.id}):[];
   log("统一活动勾选门店",grpItemLabel(gkind,gitem)+" 已勾选 "+gitem.storeIds.length+" 家");
   save();render();
   toast(grpItemLabel(gkind,gitem)+(giall?"已全选门店":"已清空门店"));break}
 case "grp-person-add":{
   if(!canManagePeople()){toast("没有人员管理权限");break}
   var gpname=$("#grp-p-name").value.trim();if(!gpname){toast("填人员姓名");break}
   var comm0=cxEnsure();
   var gpPhone=$("#grp-p-phone").value.trim();
   if(gpPhone&&!/^[0-9+\- ]{7,20}$/.test(gpPhone)){toast("手机号不对，填7-20位号码");break}
   if(gpPhone&&comm0.people.some(function(x){return x.phone===gpPhone})){
    toast("这个手机号已经有人员在用，换一个号码");break}
   empNoEnsure(comm0.people);
   var gpEmpNo=(($("#grp-p-empno")||{}).value||"").trim()||nextEmpNo(comm0.people);
   if(comm0.people.some(function(x){return String(x.empNo)===gpEmpNo})){
    toast("工号 "+gpEmpNo+" 已有人在用，换一个工号");break}
   var gpPass=($("#grp-p-pass")||{}).value||"";
   if(gpPass&&gpPass.length<6){toast("登录密码至少6位");break}
   var np={id:uid("p"),name:gpname,empNo:gpEmpNo,nick:"",
    store:currentGroup()?$("#grp-p-store").value
     :((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name),
    dept:$("#grp-p-dept").value,title:$("#grp-p-title").value,
    phone:gpPhone,contact:($("#grp-p-contact")||{}).value.trim(),sign:"",avatar:"",
    roleId:($("#grp-p-role")||{}).value||"",
    color:CX_COLORS[comm0.people.length%CX_COLORS.length],online:false,admin:false};
   if(gpPass)np.passHash=personPassHash(np.id,gpPass);
   [["discMin","#grp-p-discmin"],["discAmt","#grp-p-discamt"],["roundAmt","#grp-p-roundamt"]]
    .forEach(function(f){var v=limNum(($(f[1])||{}).value);if(v!=null)np[f[0]]=v});
   if(np.discMin!=null&&(np.discMin<1||np.discMin>100)){toast("最低折扣填1-100，如80=最低8折");break}
   if((np.discAmt!=null&&np.discAmt<0)||(np.roundAmt!=null&&np.roundAmt<0)){toast("折扣/抹零上限不能为负");break}
   np.waiterTables=(($("#grp-p-waitertables")||{}).value||"").split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean);
   comm0.people.push(np);
   cxSyncGroups();
   log("集团人员设置","添加 "+np.name+" · "+np.store+" · "+np.title);
   save();render();toast("已添加人员："+np.name+"（工号 "+np.empNo+" · "+np.store+" · "+np.title+"）");break}
 case "grp-people-search":{
   grpPeopleQ=(($("#grp-people-q")||{}).value||"").trim();render();
   var _pq=grpPeopleQ.toLowerCase();
   var _pn=(cxEnsure().people||[]).filter(function(p){return !_pq
    ||(p.name+p.empNo+(p.phone||"")).toLowerCase().indexOf(_pq)>=0}).length;
   toast(grpPeopleQ?"搜「"+grpPeopleQ+"」找到 "+_pn+" 人":"已显示全部 "+_pn+" 人");
   break}
 case "grp-person-del":{
   if(!canManagePeople()){toast("没有人员管理权限");break}
   if(id==="me")break;
   var comm1=cxEnsure();
   var dp=comm1.people.filter(function(x){return x.id===id})[0];
   if(dp&&!currentGroup()&&dp.store&&dp.store!==
    ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
    toast("只能管本店人员");break}
   comm1.people=comm1.people.filter(function(x){return x.id!==id});
   comm1.groups.forEach(function(gr){
    gr.members=gr.members.filter(function(m){return m!==id});
    gr.admins=(gr.admins||[]).filter(function(m){return m!==id})});
   (comm1.contactGroups||[]).forEach(function(cg){
    cg.members=cg.members.filter(function(m){return m!==id})});
   log("集团人员设置","离职移除 "+(dp?dp.name:id));
   save();render();toast("已移除人员："+(dp?dp.name:""));break}
 case "grp-person-disable":{
   if(!canManagePeople()){toast("没有人员管理权限");break}
   if(id==="me")break;
   var _dp=cxEnsure().people.filter(function(x){return x.id===id})[0];
   if(!_dp)break;
   if(!currentGroup()&&_dp.store&&_dp.store!==
    ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
    toast("只能管本店人员");break}
   _dp.disabled=_dp.disabled?0:1;_dp.online=false;
   log("集团人员设置",(_dp.disabled?"停用账号 ":"启用账号 ")+_dp.name);
   save();try{kdsLanPush()}catch(e){}render();
   toast(_dp.disabled?("已停用 "+_dp.name+"，账号保留、不能登录、已登录设备下线"):("已启用 "+_dp.name));break}
 case "grp-region-add":{var go1=currentGroup();if(!go1){toast("先登录集团账号");break}
   var rn1=($("#grp-region-new")||{}).value.trim();if(!rn1){toast("填区域名称");break}
   if(grpOps().regions.indexOf(rn1)>=0){toast("已有这个区域");break}
   grpOps().regions.push(rn1);log("集团组织","添加区域 "+rn1);save();render();toast("已添加区域："+rn1);break}
 case "grp-region-del":{if(!currentGroup()){toast("先登录集团账号");break}
   var rd=el.getAttribute("data-v");if(rd==="总部直管"){toast("总部直管不能删");break}
   grpOps().regions=grpOps().regions.filter(function(x){return x!==rd});
   Object.keys(grpOps().storeMeta).forEach(function(k){if(grpOps().storeMeta[k].region===rd)grpOps().storeMeta[k].region="总部直管"});
   save();render();toast("已删除区域："+rd);break}
 case "grp-brand-add":{if(!currentGroup()){toast("先登录集团账号");break}
   var bn1=($("#grp-brand-new")||{}).value.trim();if(!bn1){toast("填品牌名称");break}
   if(grpOps().brands.indexOf(bn1)>=0){toast("已有这个品牌");break}
   grpOps().brands.push(bn1);log("集团组织","添加品牌 "+bn1);save();render();toast("已添加品牌："+bn1);break}
 case "grp-brand-del":{if(!currentGroup()){toast("先登录集团账号");break}
   var bd=el.getAttribute("data-v");grpOps().brands=grpOps().brands.filter(function(x){return x!==bd});
   save();render();toast("已删除品牌："+bd);break}
 case "grp-publish-create":{var gp9=currentGroup();if(!gp9){toast("先登录集团账号");break}
   var pname=($("#grp-pub-name")||{}).value.trim();if(!pname){toast("填下发名称");break}
   var tids=[].filter.call(document.querySelectorAll("[data-grp-pub-store]"),function(b){return b.checked}).map(function(b){return b.value});
   if(!tids.length){toast("勾选目标门店");break}
   var pat=($("#grp-pub-at")||{}).value||"";var future=pat&&new Date(pat)>new Date();
   var kind=$("#grp-pub-kind").value;
   var job={id:uid("pub"),kind:kind,name:pname,mode:$("#grp-pub-mode").value,
    at:pat?pat.replace("T"," "):"",status:future?"待生效":"已下发",
    createdAt:new Date().toLocaleString("zh-CN",{hour12:false}),
    payload:grpPubSnapshot(kind),before:null,appliedAt:"",
    targets:groupStores(gp9).filter(function(x){return tids.indexOf(x.id)>=0}).map(function(x){
     return{id:x.id,name:x.storeName,
      state:future?"待生效":(x.id===S.currentStoreId?"待应用":"待门店同步（无回执）")}})};
   var nPub=0,curT=job.targets.filter(function(t){return t.id===S.currentStoreId})[0];
   if(!future&&curT){nPub=grpPubApply(job);curT.state="已生效（本机）"}
   grpOps().publish.unshift(job);
   log("集团下发",job.kind+" "+job.name+" → "+tids.length+" 家，本机变更 "+nPub+" 类数据");
   save();render();
   toast(future?"已登记，到时在本机生效；其他门店待同步"
    :"已下发：本机已应用（变更 "+nPub+" 类），其他门店待同步（云同步未接通）");break}
 case "grp-publish-retry":{if(!currentGroup()){toast("先登录集团账号");break}
   var pj=grpOps().publish.filter(function(x){return x.id===id})[0];if(!pj)break;
   if(pj.status==="已取消"){toast("已取消的下发不能重新下发，请新建");break}
   if(!pj.payload){toast("旧记录无内容，未应用，请新建下发");break}
   if(pj.at&&new Date(pj.at.replace(" ","T"))>new Date()){
    toast("未到生效时间（"+pj.at+"），到时自动生效");break}
   var cur2=(pj.targets||[]).filter(function(t){return t.id===S.currentStoreId})[0];
   if(cur2&&cur2.state.indexOf("已生效")<0){grpPubApply(pj);cur2.state="已生效（本机）"}
   pj.status="已下发";save();render();toast("已重新下发："+pj.name);break}
 case "grp-publish-cancel":{if(!currentGroup()){toast("先登录集团账号");break}
   var pc=grpOps().publish.filter(function(x){return x.id===id})[0];if(!pc)break;
   if(pc.status==="已取消")break;
   var skipped=pc.appliedAt?grpPubRollback(pc):[];
   pc.status="已取消";
   (pc.targets||[]).forEach(function(t){
    t.state=t.id===S.currentStoreId?(pc.appliedAt?"已回滚（本机）":"已取消")
     :"已取消（未同步）"});
   log("集团下发","取消 "+pc.name+(skipped.length?"，本地已改未回滚："+skipped.join("、"):""));
   save();render();
   toast("已取消下发："+pc.name+(skipped.length
    ?"；"+skipped.join("、")+" 下发后本地改过，未硬覆盖":""));break}
 case "grp-alert-save":{if(!currentGroup()){toast("先登录集团账号");break}
   var al=grpOps().alert;al.returnRate=+($("#grp-al-ret")||{}).value||0;al.giftRate=+($("#grp-al-gift")||{}).value||0;
   al.voidCount=+($("#grp-al-void")||{}).value||0;al.expireDays=+($("#grp-al-exp")||{}).value||0;
   save();render();toast("预警阈值已保存");break}
 case "grp-inspect-create":{var gi9=currentGroup();if(!gi9){toast("先登录集团账号");break}
   var iname=($("#grp-ins-name")||{}).value.trim();if(!iname){toast("填巡检名称");break}
   var ist=groupStores(gi9).filter(function(x){return x.id===($("#grp-ins-store")||{}).value})[0];
   if(!ist){toast("选巡检门店");break}
   var iitems=[].filter.call(document.querySelectorAll("[data-grp-ins-item]"),function(b){return b.checked}).map(function(b){return b.value});
   if(!iitems.length){toast("勾选巡检项");break}
   grpOps().inspect.unshift({id:uid("ins"),storeId:ist.id,storeName:ist.storeName,name:iname,
    items:iitems,due:($("#grp-ins-due")||{}).value||"",status:"待巡检",note:"",
    createdAt:new Date().toLocaleString("zh-CN",{hour12:false})});
   log("集团巡检",ist.storeName+" "+iname);save();render();toast("已派发巡检："+ist.storeName);break}
 case "grp-inspect-rectify":{if(!currentGroup()){toast("先登录集团账号");break}
   var ir=grpOps().inspect.filter(function(x){return x.id===id})[0];if(!ir)break;
   ir.note=(($("#grp-ins-note-"+id)||{}).value||"").trim();ir.status="待整改";
   save();render();toast("整改说明已提交");break}
 case "grp-inspect-done":{if(!currentGroup()){toast("先登录集团账号");break}
   var idn=grpOps().inspect.filter(function(x){return x.id===id})[0];if(!idn)break;
   idn.status="已完成";log("集团巡检",idn.storeName+" "+idn.name+" 验收完成");
   save();render();toast("巡检已验收完成");break}
 case "grp-settle-save":{if(!currentGroup()){toast("先登录集团账号");break}
   var vals={brandRate:+($("#grp-set-brand")||{}).value,
    supplyRate:+($("#grp-set-supply")||{}).value,
    profitRate:+($("#grp-set-profit")||{}).value,
    approveAmt:+($("#grp-set-approve")||{}).value};
   var bad=Object.keys(vals).filter(function(k){return isNaN(vals[k])})[0];
   if(bad){toast("分账规则填数字");break}
   var over=["brandRate","supplyRate","profitRate"].filter(function(k){
    return vals[k]<0||vals[k]>100})[0];
   if(over){toast("比例只能填 0–100");break}
   if(vals.brandRate+vals.supplyRate+vals.profitRate>100){
    toast("三项比例合计不能超过 100%");break}
   if(vals.approveAmt<0){toast("审批线不能为负");break}
   Object.assign(grpOps().settle,vals);save();render();toast("分账规则已保存");break}
 case "grp-settle-gen":{var gs9=currentGroup();if(!gs9){toast("先登录集团账号");break}
   var mon=today().slice(0,7),se2=grpOps().settle;
   var cross=grpCrossClear(mon),madeN=0,recalcN=0,pendN=0,paidSkip=0;
   groupStores(gs9).forEach(function(x){
    var rev=grpSettleRev(mon,x.id);
    if(rev===null){pendN++;return}
    var exist=grpOps().settlements.filter(function(y){
     return y.month===mon&&y.storeId===x.id&&y.status!=="已作废"})[0];
    if(exist&&exist.status==="已付款"){paidSkip++;return}
    var brand=Math.round(rev*se2.brandRate)/100,
     supply=Math.round(rev*se2.supplyRate)/100,
     profit=Math.round(rev*se2.profitRate)/100;
    var cc=cross[x.id]||{principalIn:0,principalOut:0,couponIn:0,couponOut:0,giftBear:0};
    var crossIn=Math.round((cc.principalIn+cc.couponIn)*100)/100,
     crossOut=Math.round((cc.principalOut+cc.couponOut)*100)/100,
     crossNet=Math.round((crossIn-crossOut)*100)/100;
    var total=Math.round((brand+supply+profit+crossNet)*100)/100;
    var fields={rev:rev,brand:brand,supply:supply,profit:profit,
     crossIn:crossIn,crossOut:crossOut,crossNet:crossNet,
     giftBear:cc.giftBear||0,total:total,
     status:total>se2.approveAmt?"待审批":"待付款"};
    if(exist){Object.assign(exist,fields);
     exist.recalcAt=new Date().toLocaleString("zh-CN",{hour12:false});recalcN++}
    else{grpOps().settlements.unshift(Object.assign(
     {id:uid("set"),month:mon,storeId:x.id,storeName:x.storeName},fields));madeN++}});
   log("集团结算","生成 "+mon+" 结算单 新建"+madeN+" 重算"+recalcN+" 待同步"+pendN);
   save();render();
   toast("本月结算单：新建 "+madeN+"，重算 "+recalcN
    +(pendN?"，"+pendN+" 家待同步（本机无账单，未生成）":"")
    +(paidSkip?"，已付款 "+paidSkip+" 张不重算":""));break}
 case "grp-settle-void":{if(!currentGroup()){toast("先登录集团账号");break}
   var sv=grpOps().settlements.filter(function(x){return x.id===id})[0];if(!sv)break;
   if(sv.status!=="待审批"&&sv.status!=="待付款"){
    toast("只有待审批/待付款的结算单能作废");break}
   sv.status="已作废";log("集团结算",sv.storeName+" "+sv.month+" 结算单作废");
   save();render();toast("结算单已作废，可重新生成");break}
 case "grp-settle-approve":{if(!currentGroup()){toast("先登录集团账号");break}
   var sa=grpOps().settlements.filter(function(x){return x.id===id})[0];if(!sa)break;
   if(sa.status!=="待审批"){toast("只有待审批的结算单能审批（当前 "+sa.status+"）");break}
   sa.status="待付款";save();render();toast("结算单已审批");break}
 case "grp-settle-pay":{if(!currentGroup()){toast("先登录集团账号");break}
   var sp=grpOps().settlements.filter(function(x){return x.id===id})[0];if(!sp)break;
   if(sp.status!=="待付款"){toast("只有待付款的结算单能记已付（当前 "+sp.status+"）");break}
   sp.status="已付款";log("集团结算",sp.storeName+" "+sp.month+" 已记付款");
   save();render();toast("已记付款");break}
 case "grp-report-export":{var gr=window._grpReport;
   if(!gr){toast("先打开集团报表再导出");break}
   var grows=[["集团报表",today()],
    ["本店与上期对比","订单","营业额","客单价","上期营业额","涨跌%"]];
   gr.cmpRows.forEach(function(r){
    var ch=r[2].rev?((r[1].rev-r[2].rev)/r[2].rev*100):(r[1].rev?100:0);
    grows.push([r[0],r[1].n,Math.round(r[1].rev*100)/100,
     Math.round(r[1].avg*100)/100,Math.round(r[2].rev*100)/100,ch.toFixed(1)])});
   grows.push(["门店对比","状态","到期","今日营收","近7天营收","近30天营收"]);
   gr.stores.forEach(function(x){
    grows.push([x.name,x.state==="active"?"营业中":x.state==="expired"?"已到期":"已停用",
     x.expire||"",x.cur?Math.round(gr.today.rev*100)/100:"",
     x.cur?Math.round(gr.week.rev*100)/100:"",
     x.cur?Math.round(gr.month.rev*100)/100:""])});
   impDownloadXlsx(grows,"集团报表-"+today()+".xlsx","集团报表");
   toast("集团报表已导出（只含统计）");break}
 case "grp-report-print":{var gr2=window._grpReport;
   if(!gr2){toast("先打开集团报表再打印");break}
   var glines=["集团报表 "+today(),"------------------------------"];
   gr2.cmpRows.forEach(function(r){
    var ch=r[2].rev?((r[1].rev-r[2].rev)/r[2].rev*100):(r[1].rev?100:0);
    glines.push(r[0]+" "+money(r[1].rev)+" · "+r[1].n+" 单 · 客单 "
     +money(r[1].avg)+" · 较"+r[3]+" "+(ch>=0?"涨 ":"跌 ")
     +Math.abs(ch).toFixed(1)+"%")});
   glines.push("------------------------------","门店对比");
   gr2.stores.forEach(function(x){
    glines.push(x.name+" "+(x.state==="active"?"营业中":x.state==="expired"?"已到期":"已停用")
     +(x.cur?" · 今日 "+money(gr2.today.rev)+" · 近30天 "+money(gr2.month.rev):""))});
   enqueuePrint("集团报表",glines.join("\n"),"前台","");
   toast("集团报表已送打印");break}
 }
}
/* 巨型事件分发拆分：外卖模块动作（原 switch 内 dl- 分支原样搬出） */
function handleDlAct(act,el,id){
 switch(act){
 case "dl-open":{var k=el.getAttribute("data-v");
     var url=k==="pc"?"https://gitee.com/wang-jianming981/diancan-updates/releases"
      :k==="android"?(window._dlAndroid||"https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/android/version.json")
      :"https://gitee.com/wang-jianming981/diancan-updates/tree/master/updates/android";
     if(window.dscjTools&&dscjTools.openExternal)dscjTools.openExternal(url);else window.open(url,"_blank");break}
 case "dl-bind-save":{ensureDelivery();var dlc=S.delivery.platforms[id];
   var sid=($("#dl-shopid-"+id)||{}).value.trim();
   if(!sid){toast("填门店ID再保存绑定");break}
   dlc.shopId=sid;dlc.shopName=($("#dl-shopname-"+id)||{}).value.trim();
   dlc.autoAccept=!!($("#dl-auto-"+id)||{}).checked;dlc.bound=true;
   log("外卖绑定",dlPlatformName(id)+" 门店ID "+sid);
   render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+"绑定已保存（本机记录，平台授权未接通，订单不自动同步）");break}
 case "dl-unbind":{ensureDelivery();var dlu=S.delivery.platforms[id];
   dlu.bound=false;dlu.shopId="";dlu.shopName="";dlu.autoAccept=false;
   log("外卖解绑",dlPlatformName(id));
   render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+"已解绑");break}
 case "dl-self-open":{ensureDelivery();var sdo=S.delivery.self;
   sdo.on=!sdo.on;save();render();revealId("dlSelf");
   toast(sdo.on?"自营外卖开始营业":"自营外卖已打烊");break}
 case "dl-platform-open":{ensureDelivery();var dlo=S.delivery.platforms[id];
   dlo.open=!dlo.open;render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+(dlo.open?"开始营业":"已打烊"));break}
 case "dl-tab":dlTab=id;render();revealId("dlOrders");break;
 case "dl-cat":dlCat=(dlCat===id?"":id);render();revealId("dlDishes");break;
 case "dl-range":dlRepRange=id;render();revealId("dlReport");break;
 case "dl-order-open":dlCart=[];dlOrderModal();break;
 case "dl-cart-add":{var dld=dishById(($("#dl-o-dish")||{}).value);
   if(!dld){toast("先选菜品");break}
   var dlq=Math.max(1,parseInt(($("#dl-o-qty")||{}).value,10)||1);
   var dlp=dld.deliveryPrice!=null?dld.deliveryPrice:dld.price;
   var exist=dlCart.filter(function(i){return i.name===dld.name})[0];
   if(exist)exist.qty+=dlq;
   else dlCart.push({name:dld.name,price:dlp,qty:dlq});
   dlOrderModal();break}
 case "dl-cart-del":dlCart.splice(parseInt(id,10),1);dlOrderModal();break;
 case "dl-order-save":{ensureDelivery();
   if(!dlCart.length){toast("先加菜再保存订单");break}
   var dlPlat=($("#dl-o-platform")||{}).value||"meituan";
   var dlGoods=dlCart.reduce(function(s,i){return s+i.price*i.qty},0);
   var _sd=S.delivery.self||{};
   if(dlPlat==="self"){
    if(!_sd.on){toast("自营外卖未开启，先在自营外卖设置里开启");break}
    if(_sd.minAmt>0&&dlGoods<_sd.minAmt){
     toast("自营外卖起送价 "+money(_sd.minAmt)+"，还差 "
      +money(_sd.minAmt-dlGoods));break}
    var _hm=nowT().slice(0,5),_hrs=String(_sd.hours||"").split("-");
    if(_hrs.length===2&&_hrs[0]&&_hrs[1]
     &&!inTimeWindow(_hm,_hrs[0].trim(),_hrs[1].trim())){
     toast("不在自营外卖营业时段 "+_sd.hours);break}
    var _feeEl=$("#dl-o-fee");
    if(_feeEl)_feeEl.value=(_sd.freeAmt>0&&dlGoods>=_sd.freeAmt)
     ?0:Math.max(0,_sd.fee||0)}
   var dlOrder={id:uid("dl"),no:"WM"+String(S.delivery.seq++).padStart(4,"0"),
    platform:dlPlat,
    customer:($("#dl-o-customer")||{}).value.trim(),
    phone:($("#dl-o-phone")||{}).value.trim(),
    address:($("#dl-o-address")||{}).value.trim(),
    items:dlCart.slice(),goodsAmt:r2(dlGoods),
    deliveryFee:Math.max(0,parseFloat(($("#dl-o-fee")||{}).value)||0),
    note:($("#dl-o-note")||{}).value.trim(),
    status:(dlPlat!=="self"&&S.delivery.platforms[dlPlat]&&S.delivery.platforms[dlPlat].autoAccept)?"制作中":"待接单",
    date:localToday(),time:nowT(),source:"手工录单",
    rider:"",riderPhone:"",rejectReason:"",refundAmt:0,refundReason:""};
   S.delivery.orders.unshift(dlOrder);dlCart=[];
   dlTab=dlOrder.status;
   log("外卖录单",dlOrder.no+" "+dlPlatformName(dlPlat)+" "+money(dlOrderTotal(dlOrder)));
   closeModal();render();flushSave();revealId("dlOrders");
   toast("外卖单 "+dlOrder.no+" 已保存，"+dlOrder.status);break}
 case "dl-accept":{var dla=dlFindOrder(id);if(!dla)break;
   if(dla.status!=="待接单"){toast("这单已是"+dla.status+"，不能重复接单");break}
   dla.status="制作中";log("外卖接单",dla.no);
   var _dp=(S.delivery&&S.delivery.printer)||{};
   if(_dp.auto!==false)enqueuePrint("外卖单 "+dla.no,
    deliveryTicketText(dla),"前台","",
    {ticketType:"delivery",printerId:_dp.printerId||"",
     copies:_dp.copies||1});
   render();flushSave();revealId("dlOrders");
   toast(dla.no+" 已接单，开始制作");break}
 case "dl-ready":{var dlr=dlFindOrder(id);if(!dlr)break;
   if(dlr.status!=="制作中"){toast("这单已是"+dlr.status+"，不能重复操作");break}
   dlr.status="待取餐";log("外卖待取餐",dlr.no);
   render();flushSave();revealId("dlOrders");
   toast(dlr.no+" 制作完成，待骑手取餐");break}
 case "dl-delivered":{var dldv=dlFindOrder(id);if(!dldv)break;
   if(dldv.status!=="配送中"){
    toast("这单已是"+dldv.status+"，不能重复操作");break}
   dldv.status="已送达";log("外卖送达",dldv.no);
   render();flushSave();revealId("dlOrders");
   toast(dldv.no+" 已送达");break}
 case "dl-reject":{var dlrj=dlFindOrder(id);if(!dlrj)break;
   showModal("<h2>拒单 · "+esc(dlrj.no)+"</h2>"
    +'<label class="f"><span>拒单原因</span><select id="dl-reject-reason" aria-label="拒单原因">'
    +"<option>菜品售罄</option><option>后厨忙不过来</option><option>超出配送范围</option>"
    +"<option>客人联系不上</option><option>其他</option></select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-reject-save" data-id="'+id
    +'">确认拒单</button></div>',true);break}
 case "dl-reject-save":{var dlrs=dlFindOrder(id);if(!dlrs)break;
   if(dlrs.status!=="待接单"){toast("这单已是"+dlrs.status+"，不能拒单");break}
   dlrs.status="已拒单";
   dlrs.rejectReason=($("#dl-reject-reason")||{}).value||"";
   log("外卖拒单",dlrs.no+" "+dlrs.rejectReason);
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlrs.no+" 已拒单");break}
 case "dl-pickup":{var dlpk=dlFindOrder(id);if(!dlpk)break;
   showModal("<h2>骑手取餐 · "+esc(dlpk.no)+"</h2>"
    +'<div class="mp-form">'
    +'<label class="f"><span>骑手姓名</span><input id="dl-rider" aria-label="骑手姓名" placeholder="骑手姓名"></label>'
    +'<label class="f"><span>骑手手机号</span><input id="dl-rider-phone" aria-label="骑手手机号" placeholder="骑手手机号"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-pickup-save" data-id="'+id
    +'">确认取餐 · 配送中</button></div>',true);break}
 case "dl-pickup-save":{var dlps=dlFindOrder(id);if(!dlps)break;
   if(dlps.status!=="待取餐"){toast("这单已是"+dlps.status+"，不能取餐");break}
   dlps.rider=($("#dl-rider")||{}).value.trim();
   dlps.riderPhone=($("#dl-rider-phone")||{}).value.trim();
   dlps.status="配送中";
   log("外卖取餐",dlps.no+" 骑手 "+(dlps.rider||"未填"));
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlps.no+" 骑手已取餐，配送中");break}
 case "dl-refund":{var dlrf=dlFindOrder(id);if(!dlrf)break;
   var dlLeft=r2(dlOrderTotal(dlrf)-(dlrf.refundAmt||0));
   showModal("<h2>外卖退款 · "+esc(dlrf.no)+"</h2>"
    +'<p class="muted">订单总额 '+money(dlOrderTotal(dlrf))
    +" · 已退款 "+money(dlrf.refundAmt||0)+" · 还可退 "+money(dlLeft)
    +"。平台订单的退款要在美团/饿了么商家后台操作，这里记录退款结果。</p>"
    +'<div class="mp-form">'
    +'<label class="f"><span>退款金额（元）</span><input id="dl-refund-amt" type="number" step="0.01" min="0" aria-label="退款金额" value="'+dlLeft+'"></label>'
    +'<label class="f"><span>退款原因</span><select id="dl-refund-reason" aria-label="退款原因">'
    +"<option>客人取消</option><option>菜品问题</option><option>配送超时</option>"
    +"<option>少送漏送</option><option>其他</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-refund-save" data-id="'+id
    +'">确认退款</button></div>',true);break}
 case "dl-refund-save":{var dlfs=dlFindOrder(id);if(!dlfs)break;
   if(dlfs.status==="已拒单"||dlfs.status==="已退款"){toast("这单已是"+dlfs.status+"，不能再退款");break}
   var dlAmt=parseFloat(($("#dl-refund-amt")||{}).value)||0;
   var dlMax=r2(dlOrderTotal(dlfs)-(dlfs.refundAmt||0));
   if(dlAmt<=0){toast("填退款金额");break}
   if(dlAmt>dlMax){toast("退款不能超过还可退的 "+money(dlMax));break}
   dlfs.refundAmt=r2((dlfs.refundAmt||0)+dlAmt);
   dlfs.refundReason=($("#dl-refund-reason")||{}).value||"";
   if(dlfs.refundAmt>=dlOrderTotal(dlfs))dlfs.status="已退款";
   log("外卖退款",dlfs.no+" "+money(dlAmt)+" "+dlfs.refundReason);
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlfs.no+" 已退款 "+money(dlAmt));break}
 case "dl-print":{var dlpr=dlFindOrder(id);if(!dlpr)break;
   var _dp2=(S.delivery&&S.delivery.printer)||{};
   enqueuePrint("外卖单 "+dlpr.no,deliveryTicketText(dlpr),
    "前台","",{ticketType:"delivery",printerId:_dp2.printerId||"",
     copies:_dp2.copies||1});
   toast("外卖单 "+dlpr.no+" 已送打印");break}
 case "dl-dish-toggle":{var dldt=dishById(id);if(!dldt)break;
   dldt.deliveryOn=dldt.deliveryOn===false?true:false;
   log("外卖上下架",dldt.name+(dldt.deliveryOn?" 上架":" 下架"));
   render();flushSave();revealId("dlDishes");
   toast(dldt.name+(dldt.deliveryOn?" 外卖已上架":" 外卖已下架"));break}
 case "dl-dish-price":{var dldp=dishById(id);if(!dldp)break;
   var dlNew=parseFloat(($("#dl-price-"+id)||{}).value);
   if(validPrice(dlNew)==null){toast("外卖价填 0 到 "+PRICE_MAX+" 之间的数");break}
   dldp.deliveryPrice=r2(dlNew);
   log("外卖价",dldp.name+" "+money(dldp.deliveryPrice));
   render();flushSave();revealId("dlDishes");
   toast(dldp.name+" 外卖价已保存 "+money(dldp.deliveryPrice));break}
 case "dl-dish-bind":{var dldb=dishById(id);if(!dldb)break;
   dldb.deliveryMap={meituan:(($("#dl-map-mt-"+id)||{}).value||"").trim(),
    eleme:(($("#dl-map-el-"+id)||{}).value||"").trim(),
    jd:(($("#dl-map-jd-"+id)||{}).value||"").trim()};
   log("外卖绑定菜品",dldb.name+" 美团:"+dldb.deliveryMap.meituan+" 饿了么:"+dldb.deliveryMap.eleme+" 京东:"+dldb.deliveryMap.jd);
   render();flushSave();revealId("dlDishes");
   toast(dldb.name+" 已绑定外卖菜品");break}
 case "dl-printer-save":{ensureDelivery();
   S.delivery.printer={printerId:(($("#dl-printer")||{}).value||""),
    copies:Math.max(1,Math.min(5,parseInt(($("#dl-printer-copies")||{}).value,10)||1)),
    auto:!!($("#dl-printer-auto")||{}).checked,
    autoRange:(($("#dl-auto-range")||{}).value||"").trim(),
    autoMax:parseInt(($("#dl-auto-max")||{}).value,10)||0,
    autoRejectMin:parseInt(($("#dl-auto-reject")||{}).value,10)||0,
    printAheadMin:parseInt(($("#dl-print-ahead")||{}).value,10)||0,
    voiceNew:!!($("#dl-voice-new")||{}).checked,
    soldoutSync:!!($("#dl-soldout-sync")||{}).checked,
    urgeMin:parseInt(($("#dl-urge-min")||{}).value,10)||0};
   log("外卖打印机",JSON.stringify(S.delivery.printer));
   render();flushSave();revealId("dlPrinter");
   toast("外卖打印机已保存");break}
 case "dl-bind-add":{ensureDelivery();
   var bn=(($("#dl-bind-name")||{}).value||"").trim();
   if(!bn){toast("填外卖菜品名");break}
   if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
   S.delivery.dishBinds.push({platform:($("#dl-bind-platform")||{}).value||"美团",
    name:bn,dishId:($("#dl-bind-dish")||{}).value||""});
   log("外卖绑定前台",bn);
   render();flushSave();revealId("dlBind");
   toast("已绑定");break}
 case "dl-bind-del":{ensureDelivery();
   if(Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds.splice(parseInt(id,10),1);
   render();flushSave();revealId("dlBind");toast("已解绑");break}
 case "dl-bind-auto":{ensureDelivery();
   if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
   var added=0;
   ["美团","饿了么","京东"].forEach(function(pf){S.dishes.forEach(function(d){
    if(d.deliveryOn===false)return;
    if(!S.delivery.dishBinds.some(function(b){return b.platform===pf&&b.name===d.name})){
     S.delivery.dishBinds.push({platform:pf,name:d.name,dishId:d.id});added++}})});
   log("外卖同名自动绑定",added+" 条");
   render();flushSave();revealId("dlBind");
   toast("已按同名自动绑定 "+added+" 条");break}
 case "dl-fail-bind":{revealId("dlBind");
   var bn2=$("#dl-bind-name");if(bn2){bn2.value=id;bn2.focus()}break}
 case "dl-price-copy":
   S.dishes.forEach(function(d){d.deliveryPrice=d.price});
   log("外卖价","全部按堂食价");
   render();flushSave();revealId("dlDishes");
   toast("外卖价已全部按堂食价保存");break;
 case "dl-report-export":{var dlrep=dlReportData();
   var dlrows=[["外卖报表",dlRepRange],["接单数",dlrep.done.length],
    ["外卖额",Math.round(dlrep.amt*100)/100],
    ["客单价",Math.round(dlrep.avg*100)/100],
    ["退款",Math.round(dlrep.refund*100)/100],
    ["拒单",dlrep.rejected],
    ["平台","接单","外卖额","退款","拒单"]];
   dlrep.byPlatform.forEach(function(p){
    dlrows.push([p.name,p.n,Math.round(p.amt*100)/100,
     Math.round(p.refund*100)/100,p.rejected])});
   dlrows.push(["外卖菜品销量","销量","销售额"]);
   dlrep.top.forEach(function(d){
    dlrows.push([d.name,d.qty,Math.round(d.amt*100)/100])});
   impDownloadXlsx(dlrows,"外卖报表-"+today()+".xlsx","外卖报表");
   toast("外卖报表已导出（只含统计）");break}
 case "dl-report-print":{var dlrep2=dlReportData();
   var dlplines=["外卖报表 "+today(),"------------------------------",
    "接单 "+dlrep2.done.length+" 单 · 外卖额 "+money(dlrep2.amt)
     +" · 客单 "+money(dlrep2.avg),
    "退款 "+money(dlrep2.refund)+" · 拒单 "+dlrep2.rejected+" 单"];
   dlrep2.byPlatform.forEach(function(p){
    dlplines.push(p.name+" "+p.n+" 单 "+money(p.amt))});
   enqueuePrint("外卖报表",dlplines.join("\n"),"前台","");
   toast("外卖报表已送打印");break}
 }
}
/* 巨型事件分发拆分：预订模块动作（原 switch 内 reserve 分支原样搬出） */
function handleReserveAct(act,el,id){
 switch(act){
 case "reserve-info":{var rit=S.reservations.filter(function(x){return x.id===id})[0];
   if(rit)reservedInfoModal(S.tables.filter(function(x){return x.name===rit.table})[0]||null,rit);
   break}
 case "reserve-register":{var rgn=el.getAttribute("data-name")||"";
   closeModal();view="reserve";curTable=null;
   rvDraftForm=Object.assign({},rvDraftForm||{},{table:rgn,date:localToday()});
   render();
   var rgEl=document.getElementById("resNew");
   if(rgEl)rgEl.scrollIntoView({block:"start"});
   toast("已选 "+rgn+"，填客人信息，可预点菜，再点添加预订");break}
 case "reserve":{var rt=tableById(id);rt.status=rt.status==="reserved"?"free":"reserved";rt.paidAt="";rt.prebillAt="";rt.prebillSig="";
   closeModal();render();toast(rt.name+(rt.status==="reserved"?" 已设为预订":" 已取消预订"));break}
 case "reserve-form-cancel":rvDraftForm=null;rvDraftPre=[];render();toast("已取消，表单清空");break;
 case "reserve-add-sms":window._rvSms=1;/* fallthrough */
 case "reserve-add":{ensureReserveCfg();
  var rn=$("#rv-name").value.trim();if(!rn){toast("填客人姓名");break}
  var rphone=$("#rv-phone").value.trim(),rtime=$("#rv-time").value,rtab=$("#rv-table").value;
  var rdate=($("#rv-date")&&$("#rv-date").value)||resDate;
  var rpeople=parseInt($("#rv-people").value,10)||2;
  var rdeposit=parseFloat($("#rv-deposit").value)||0;
  var rdepStatus=$("#rv-deposit-status").value;
  var rbanquet=$("#rv-banquet").value,rsales=$("#rv-sales").value.trim()||"小王";
  var dup=resClash(rdate,rtime,rtab,rbanquet)
   ||S.reservations.filter(function(x){return x.status==="待到店"&&x.date===rdate
    &&x.time===rtime&&rphone&&x.phone===rphone})[0];
  if(dup){toast("防撞单："+dup.name+" 已订 "+rdate+" "+dup.time+" "+dup.table
   +"（"+resMealPeriod(dup.time)+"占用"+resDurationMin(dup)
   +"分钟），时段重叠，请换时间或桌台");break}
  var existCust=custByPhoneOrName(rphone,rn);
  if(existCust&&custRiskLabel(existCust)[0]==="黑名单"&&!(rdeposit>0&&rdepStatus==="已收")){
   toast("风控拦截："+rn+" 是黑名单客户（爽约 "+existCust.noShow+" 次，信用 "+existCust.credit
    +" 分），必须先收押金并选「已收」才能订座");break}
  var newRes={id:uid("r"),name:rn,phone:rphone,date:rdate,time:rtime,people:rpeople,
   table:rtab,banquet:rbanquet,source:$("#rv-source").value,sales:rsales,
   deposit:rdeposit,depositStatus:rdeposit>0?rdepStatus:"未收",
   preOrder:preOrderText(rvDraftPre),
   preAmount:Math.round(orderTotal(rvDraftPre)*100)/100,
   preItems:JSON.parse(JSON.stringify(rvDraftPre)),
   estAmount:parseFloat($("#rv-est").value)||rpeople*85,
   signUnit:$("#rv-sign").value.trim(),
   signStatus:$("#rv-sign").value.trim()?"待结":"",
   durationMin:resDurationMin({banquet:rbanquet}),
   gender:($("#rv-gender")||{}).value||"",unit:($("#rv-unit")||{}).value||"",
   dept:($("#rv-dept")||{}).value||"",title:($("#rv-title")||{}).value||"",
   custLevel:($("#rv-custlevel")||{}).value||"普通",
   menuType:($("#rv-menutype")||{}).value||"普通用餐",
   tableCount:parseInt(($("#rv-tablecount")||{}).value,10)||1,
   checkStatus:"未核餐",guestArrived:false,
   note:$("#rv-note").value.trim(),status:"待到店"};
  if(newRes.tableCount>1&&newRes.table){var mainTb=tableByName(newRes.table);
   var extra=S.tables.filter(function(x){return x.name!==newRes.table&&x.status==="free"
    &&(!mainTb||x.area===mainTb.area)
    &&!S.reservations.some(function(o){return o.date===newRes.date&&o.status==="待到店"&&resTablesOf(o).indexOf(x.name)>=0})})
    .slice(0,newRes.tableCount-1).map(function(x){return x.name});
   newRes.tables=[newRes.table].concat(extra);
   if(extra.length<newRes.tableCount-1)setTimeout(function(){toast("摆台桌数不足：只排到 "+newRes.tables.length+" 桌，其余请调桌补排")},600)}
  newRes.depositMethod=($("#rv-deposit-method")||{}).value||"现金";
  newRes.depositTradeNo=(($("#rv-deposit-trade")||{}).value||"").trim();
  S.reservations.push(newRes);
  if(newRes.deposit>0&&newRes.depositStatus==="已收")
   depositLedgerAdd("收押金",newRes.deposit,newRes.depositMethod,
    newRes.depositTradeNo,"已收",
    {resId:newRes.id,name:rn,table:rtab},"预订押金");
  resTablesOf(newRes).forEach(function(tn){var xt=tableByName(tn);
   if(xt&&xt.status==="free"&&newRes.date===localToday())xt.status="reserved"});
  var rt2=S.tables.filter(function(x){return x.name===rtab})[0];
  if(rt2&&rt2.status==="free"&&rdate===localToday())rt2.status="reserved";
  if(existCust){existCust.owner=existCust.owner||rsales;
   if(rphone&&!existCust.phone)existCust.phone=rphone;
   if(newRes.gender)existCust.gender=newRes.gender;
   if(newRes.unit)existCust.company=newRes.unit;
   if(newRes.dept)existCust.dept=newRes.dept;
   if(newRes.title)existCust.title=newRes.title;
   if(newRes.custLevel)existCust.level=newRes.custLevel}
  else S.custFiles.unshift({id:uid("cf"),name:rn,phone:rphone,company:newRes.signUnit,
   title:"",level:rbanquet==="散客"?"普通":"重要",tags:rbanquet,anniversary:"",
   taboo:"",pref:rtab,owner:rsales,lastVisit:"",credit:90,noShow:0,cancelCount:0,
   visitCount:0,totalSpent:0,risk:"正常",source:newRes.source,lastFollow:""});
  if(S.reserveCfg.autoTask&&rbanquet!=="散客")
   S.reserveTasks.unshift({id:uid("rt"),title:"确认"+rn+rbanquet+"菜单布置押金（"+rdate+" "+rtab+"）",
    type:"确认菜单",cust:rn,due:rdate,owner:rsales,priority:"高",done:false});
  if((S.reserveCfg.autoSms||window._rvSms)&&rphone)
   smsEnqueue({time:today()+" "+nowT(),phone:rphone,name:rn,
    text:rn+"您好，您预订的 "+rdate+" "+rtime+" "+rpeople+"人 "+rtab+"（"+rbanquet+"）已确认"
     +(rdeposit>0?"，押金 "+money(rdeposit)+" "+newRes.depositStatus:"")
     +(newRes.preOrder?"，预点菜："+newRes.preOrder:"")+"，恭候光临。",
    kind:"预订确认",status:"已加入发送队列"});
  log("新增预订",rn+" "+rdate+" "+rtime+" "+rtab+" "+rbanquet+" 销售"+rsales);
  if(rvDraftForm&&rvDraftForm.fromCall)
   S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:rphone,name:rn,
    result:"已订座",note:"来电接预订 "+rdate+" "+rtime+" "+rtab
     +(newRes.preOrder?"，预点菜 "+newRes.preOrder:""),owner:rsales});
  rvDraftPre=[];rvDraftForm=null;var _smsFlag=window._rvSms;window._rvSms=0;
  resDate=rdate;resMonth=rdate.slice(0,7);resStatusF="全部";
  render();toast("预订已添加："+rdate+" "+rtime+" "+rtab+" "+rbanquet
   +(newRes.preOrder?"，预点菜 "+newRes.preOrder:"")
   +(_smsFlag?"；短信未真接通，已加入发送队列":""));break}
 case "reserve-trial":S.reservePay.trialStart=today();render();
  toast("预订系统免费试用已开通 "+S.reservePay.trialDays+" 天");break;
 case "reserve-pay":{
  var rp2=S.reservePay;
  showModal('<h2>预订系统付费解锁</h2><p class="muted">'+rp2.price+"/"+esc(rp2.period)
  +'，扫码付款后输入解锁码开通。</p>'
  +(safeQr(S.store.qr)?'<div class="qr-box"><img src="'+esc(safeQr(S.store.qr))+'" alt="收款码" style="width:180px"></div>'
  :'<p class="muted">收款码未配置</p>')
  +'<label class="f"><span>解锁码</span><input id="rp-code" aria-label="预订解锁码" placeholder="解锁码"></label>'
  +'<div class="row" style="margin-top:14px;justify-content:flex-end">'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri" data-act="reserve-unlock">确认解锁</button></div>');
  break}
 case "reserve-unlock":
  if(S.reservePay.code&&($("#rp-code").value||"").trim()===S.reservePay.code){
   S.reservePay.unlocked=true;closeModal();render();toast("预订系统已解锁")}
  else toast(S.reservePay.code?"解锁码不对":"未开通");break;
 case "reserve-sms":{
  var rs=S.reservations.filter(function(x){return x.id===id})[0];if(!rs)break;
  smsEnqueue({time:today()+" "+nowT(),phone:rs.phone||"未留电话",name:rs.name,
   text:rs.name+"您好，您预订的 "+rs.date+" "+rs.time+" "+rs.people+"人 "+rs.table
    +"（"+(rs.banquet||"散客")+"）已确认"
    +(rs.deposit>0?"，押金 "+money(rs.deposit)+" "+rs.depositStatus:"")
    +(rs.preOrder?"，预点菜："+rs.preOrder:"")+"，恭候光临。",
   kind:"预订确认",status:"已加入发送队列"});
  render();toast("短信未真接通，已加入发送队列（不会真发出去）");break}
 case "reserve-dupcheck":{
  ensureReserveCfg();var dups=[];
  var _pend=S.reservations.filter(function(x){return x.status==="待到店"});
  for(var _i=0;_i<_pend.length;_i++)for(var _j=_i+1;_j<_pend.length;_j++){
   var _a=_pend[_i],_b=_pend[_j];
   if(resOverlap(_a,_b))dups.push(_a.name+" "+_a.date+" "+_a.time+" "+_a.table
    +" 与 "+_b.name+" "+_b.time);
   else if(_a.date===_b.date&&_a.time===_b.time&&_a.phone&&_a.phone===_b.phone)
    dups.push(_a.name+" "+_a.date+" "+_a.time+" 同客人重复")}
  toast(dups.length?"查重发现撞单："+dups.join("；"):"查重完成，无撞单");break}
 case "reserve-deposit":{
  ensureReserveCfg();
  var rd=S.reservations.filter(function(x){return x.id===id})[0];if(!rd)break;
  if(rd.depositStatus==="已收"){toast(rd.name+" 押金已收过，不能重复收");break}
  if(!rd.deposit)rd.deposit=(rd.banquet&&rd.banquet!=="散客")
   ?S.reserveCfg.banquetDeposit:S.reserveCfg.depositPerTable;
  showModal("<h2>收押金 · "+esc(rd.name)+"</h2>"
   +'<label class="f"><span>押金金额（元）</span>'
   +'<input id="rd-amt" type="number" min="0" step="0.01" value="'
   +(rd.deposit||0)+'"></label>'
   +'<label class="f"><span>收款方式</span><select id="rd-method">'
   +["现金","微信","支付宝","刷卡"].map(function(m){
     return "<option>"+m+"</option>"}).join("")+"</select></label>"
   +'<label class="f"><span>交易号</span>'
   +'<input id="rd-trade" placeholder="交易号"></label>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="reserve-deposit-do" data-id="'
   +esc(rd.id)+'">确认收押金</button></div>');
  break}
 case "reserve-deposit-do":{
  ensureReserveCfg();
  var rd2=S.reservations.filter(function(x){return x.id===id})[0];
  if(!rd2)break;
  if(rd2.depositStatus==="已收"){toast(rd2.name+" 押金已收过，不能重复收");break}
  var rdAmt=Math.round((parseFloat(($("#rd-amt")||{}).value)||0)*100)/100;
  if(!(rdAmt>0)){toast("填押金金额");break}
  rd2.deposit=rdAmt;rd2.depositStatus="已收";
  rd2.depositMethod=($("#rd-method")||{}).value||"现金";
  rd2.depositTradeNo=(($("#rd-trade")||{}).value||"").trim();
  depositLedgerAdd("收押金",rdAmt,rd2.depositMethod,
   rd2.depositTradeNo,"已收",
   {resId:rd2.id,name:rd2.name,table:rd2.table},"预订押金");
  log("收预订押金",rd2.name+" "+rd2.table+" "+money(rdAmt)
   +" "+rd2.depositMethod);
  save();closeModal();render();
  toast(rd2.name+" 押金已收 "+money(rdAmt)+"（"+rd2.depositMethod
   +"），到店自动抵扣");break}
 case "reserve-preorder":case "reserve-preorder-save":
  closeModal();openPreOrder(id);break;
 case "reserve-preorder-draft":{
  captureRvForm();preOrderCtx={draft:true};catF="全部";dishQ="";dishLimit=48;
  render();viewTop();break}
 case "reserve-invite":{
  ensureReserveCfg();
  var ri=S.reservations.filter(function(x){return x.id===id})[0];if(!ri)break;
  lastInvite={cust:ri.name,event:ri.banquet||"散客",date:ri.date,time:ri.time,
   table:ri.table,by:ri.sales||"店长"};
  S.inviteLogs.unshift({id:uid("iv"),cust:ri.name,event:lastInvite.event,date:ri.date,
   time:ri.time,table:ri.table,template:lastInvite.event,status:"已生成",by:lastInvite.by});
  render();
  var ivEl=document.getElementById("resInvite");
  if(ivEl)ivEl.scrollIntoView({block:"start"});
  toast(ri.name+" 邀请函已生成，在邀请函区预览复制");break}
 case "reserve-cfg-save":{
  ensureReserveCfg();var rcfg=S.reserveCfg;
  rcfg.depositPerTable=parseFloat($("#rc-deposit").value)||0;
  rcfg.banquetDeposit=parseFloat($("#rc-banquet-deposit").value)||0;
  rcfg.noShowLimit=parseInt($("#rc-noshow").value,10)||2;
  rcfg.creditMin=parseInt($("#rc-credit").value,10)||60;
  rcfg.cancelFreeHours=parseInt($("#rc-cancel-hours").value,10)||4;
  rcfg.commissionRate=parseFloat($("#rc-commission").value)||0;
  rcfg.autoSms=$("#rc-auto-sms").checked;
  rcfg.autoTask=$("#rc-auto-task").checked;
  rcfg.idlePush=$("#rc-idle-push").checked;
  render();toast("预订设置已保存");break}
 case "reserve-export":{
  ensureReserveCfg();
  var rcsv="日期,时间,客人,电话,人数,桌台,宴会,来源,销售,押金,押金状态,预点菜,预点金额,预估消费,签单单位,签单状态,状态,备注\n"
   +S.reservations.map(function(r){
     return [r.date,r.time,r.name,r.phone,r.people,r.table,r.banquet,r.source,r.sales,
      r.deposit,r.depositStatus,r.preOrder,r.preAmount,r.estAmount,r.signUnit,
      r.signStatus,r.status,r.note].map(csvCell).join(",")}).join("\n")
   +"\n\n客户,电话,公司,等级,标签,累计消费,到店次数,信用分,爽约,取消,风控,归属,最近到店\n"
   +S.custFiles.map(function(c){
     return [c.name,c.phone,c.company,c.level,c.tags,c.totalSpent,c.visitCount,c.credit,
      c.noShow,c.cancelCount,custRiskLabel(c)[0],c.owner,c.lastVisit].map(csvCell).join(",")}).join("\n")
   +"\n\n销售,订台单数,订台额,到店营收,押金已收,爽约,名下客户,目标,完成率,预估提成\n"
   +salesStaffList().map(function(n){var x=salesStats(n);
     return [x.name,x.total,x.bookAmt,x.arrivedAmt,x.deposit,x.noshow,x.custs,
      x.target,x.rate+"%",x.commission].map(csvCell).join(",")}).join("\n");
  impDownloadXlsxFromCsv(rcsv,"预订客情报表-"+today()+".xlsx");
  toast("预订客情报表已导出");break}
 case "reserve-pick":{var pn=el.getAttribute("data-name"),pst=el.getAttribute("data-st");
   var ptb=S.tables.filter(function(x){return x.name===pn})[0]||null;
   if(pst==="reserved"){
    var prr=id?S.reservations.filter(function(x){return x.id===id})[0]:null;
    reservedInfoModal(ptb,prr);
    break}
   if(pst==="busy"&&ptb){
    var _items=(ptb.order||[]).filter(function(i){return i.status!=="returned"});
    showModal("<h2>"+esc(pn)+' <span class="badge b-busy">占用中</span></h2>'
     +'<div class="info-grid">'
     +'<div><span>人数</span><b>'+(ptb.people||0)+'人</b></div>'
     +'<div><span>服务员</span><b>'+esc(ptb.waiter||"—")+'</b></div>'
     +'<div><span>开台时间</span><b>'+esc(ptb.openedAt||"—")+'</b></div>'
     +'<div><span>当前金额</span><b>'+money(orderTotal(ptb.order||[]))+'</b></div></div>'
     +'<h3 style="margin:14px 0 8px">本桌订单（'+_items.length+' 项）</h3>'
     +(_items.length?_items.map(function(i){
        return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
         +'<span class="grow"><b>'+esc(i.name)+'</b> × '+i.qty
         +(i.note?'<br><span class="muted">'+esc(i.note)+'</span>':"")+'</span>'
         +'<span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")
       :'<p class="muted">还没点菜。</p>')
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn pri big" data-act="reserve-busy-go" data-id="'+ptb.id+'">去这桌点菜 / 结账</button></div>');
    break}
   rvDraftForm=Object.assign({},rvDraftForm||{},{table:pn,date:resDate});
   window._resGroupOpen="日常预订";window._resSel="resNew";render();
   setTimeout(function(){var nb2=document.getElementById("resNew");
    if(nb2)nb2.scrollIntoView({block:"start"});
    var nm=document.getElementById("rv-name");if(nm)nm.focus()},60);
   toast("已选 "+pn+"，填客人信息，可预点菜，再点添加预订");break}
 case "reserve-busy-go":{closeModal();curTable=id;sentViewTable=null;view="biz";render();break}
 case "reserve-arrive":{
  closeModal();ensureReserveCfg();
  var rr=S.reservations.filter(function(x){return x.id===id})[0];if(!rr)break;
  if(rr.status!=="待到店"){toast("这条预订已是"+rr.status+"，不能重复到店");break}
  if(rr.date!==localToday()){toast("这条预订是 "+rr.date+"，不是今天，不能提前开台");break}
  var atab=S.tables.filter(function(x){return x.name===rr.table})[0];
  if(!atab||atab.status==="busy"){
   var _free=S.tables.filter(function(x){return x.status!=="busy"&&!x.link});
   if(!_free.length){toast("没有空桌，先指定桌台再核销");break}
   showModal("<h2>指定桌台核销 · "+esc(rr.name)+"</h2><p class=\"muted\">订单金额 "+money(rr.preAmount||rr.estAmount||0)+"，选桌台后到店核销开台。</p>"
    +'<div class="grid-tables" style="max-height:50vh;overflow:auto">'
    +_free.map(function(x){return '<button class="table-card free" data-act="reserve-assign-arrive" data-id="'+rr.id+'" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+"</b><div class=\"muted\">"+esc(x.area||"")+" · 空闲</div></button>"}).join("")
    +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>');break}
  rr.status="已核销";rr.verifiedAt=today()+" "+nowT();rr.guestArrived=true;rr.guestArrivedAt=rr.verifiedAt;if(rr.checkStatus!=="已确认")rr.checkStatus="已确认";
  var opened=false;
  if(atab&&atab.status!=="busy"){
   atab.status="busy";atab.resId=rr.id;atab.people=rr.people;atab.waiter=rr.sales||"小王";
   atab.openedAt=nowT();atab.openedAtISO=new Date().toISOString();
   if(rr.depositStatus==="已收"){atab.deposit=rr.deposit;
    atab.depositMethod=rr.depositMethod||"现金";
    atab.depositTradeNo=rr.depositTradeNo||"";
    atab.depositResId=rr.id;rr.depositStatus="抵扣";
    depositLedgerAdd("押金转桌",rr.deposit,atab.depositMethod,
     atab.depositTradeNo,"待抵扣",
     {resId:rr.id,tableId:atab.id,name:rr.name,table:atab.name},
     "到店押金转桌待抵扣")}
    ensurePreItems(rr).forEach(function(i){
     if(i.status==="returned")return;
     atab.order.push({key:uid("i"),dishId:i.dishId||"",name:i.name,price:i.price,
      qty:i.qty,note:(i.note?i.note+" · ":"")+"预点菜",
      status:isGiftItem(i)?"gift":"new",weight:i.weight||0})});
   syncPerPersonFees(atab);opened=true}
  var acust=custByPhoneOrName(rr.phone,rr.name);
  if(acust){acust.lastVisit=today();acust.visitCount=(acust.visitCount||0)+1;
   acust.totalSpent=(acust.totalSpent||0)+(rr.estAmount||0);
   acust.credit=Math.min(100,(acust.credit||90)+2)}
  announce("reserve","预订客人 "+rr.name+" 已到店，请接待到 "+rr.table);
  render();toast(rr.name+" 已到店"+(opened?"，已自动开台 "+rr.table
   +(rr.preOrder?" 并带入预点菜":"")+(atab&&atab.deposit?"，押金抵扣 "+money(atab.deposit):"")
   :"，已播报"));break}
 case "reserve-assign-arrive":{
  var _rr=S.reservations.filter(function(x){return x.id===id})[0];
  if(_rr){_rr.table=el.getAttribute("data-name");
   document.querySelectorAll('[data-act="reserve-arrive"]');save();
   var _b=document.createElement("button");_b.setAttribute("data-act","reserve-arrive");_b.setAttribute("data-id",id);
   closeModal();document.body.appendChild(_b);_b.click();_b.remove()}break}
 case "reserve-cancel":case "reserve-noshow":{
  closeModal();ensureReserveCfg();
  var rc=S.reservations.filter(function(x){return x.id===id})[0];if(!rc)break;
  if(rc.status!=="待到店"){toast("这条预订已是"+rc.status+"，不能重复处理");break}
  var isNo=act==="reserve-noshow";
  rc.status=isNo?"爽约":"已取消";if(!isNo){rc.cancelReason="未到店当天撤销";rc.cancelledAt=today()+" "+nowT()}
  var ccust=custByPhoneOrName(rc.phone,rc.name);
  if(ccust){
   if(isNo){ccust.noShow=(ccust.noShow||0)+1;
    ccust.credit=Math.max(0,(ccust.credit||90)-15);
    if(ccust.noShow>=S.reserveCfg.noShowLimit
     ||ccust.credit<S.reserveCfg.creditMin)ccust.risk="黑名单"}
   else{ccust.cancelCount=(ccust.cancelCount||0)+1;
    ccust.credit=Math.max(0,(ccust.credit||90)-5)}}
  S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:rc.name,phone:rc.phone,
   type:isNo?"爽约":"取消预订",
   detail:rc.date+" "+rc.time+" "+rc.table+" "+rc.people+"人"
    +(ccust?"，信用分现 "+ccust.credit:""),
   action:isNo?"下次订座先收押金，已生成回访任务":"押金按取消规则处理"});
  if(isNo)S.reserveTasks.unshift({id:uid("rt"),
   title:"回访爽约客户"+rc.name+"，下次订座先收押金",type:"风控回访",
   cust:rc.name,due:today(),owner:rc.sales||"店长",priority:"高",done:false});
  var ctab=S.tables.filter(function(x){return x.name===rc.table})[0];
  if(ctab&&ctab.status==="reserved"&&rc.date===localToday()
   &&!S.reservations.some(function(x){
     return x.status==="待到店"&&x.date===localToday()&&x.table===rc.table}))
   ctab.status="free";
  render();toast(rc.name+(isNo?" 已记爽约，信用分已扣":" 预订已取消"));break}
 case "reserve-del":
  S.reservations=S.reservations.filter(function(x){return x.id!==id});
  render();toast("预订记录已删除");break;
 }
}
/* 巨型事件分发拆分：预订客情模块动作（原 switch 内 res- 分支原样搬出） */
function handleResAct(act,el,id){
 switch(act){
 case "res-tbl-bg-all":{var rbgAllV=el.getAttribute("data-v");
   ["free","busy","prebill","reserved","paid"].forEach(function(k){
    reserveTableCfg().bg[k].mode=rbgAllV});
   applyTheme();save();render();
   toast(rbgAllV==="rainbow"?"预订桌台背景已全部彩虹":"预订桌台背景已全部单色");break}
 case "res-tbl-border-all":{var rbdAllV=el.getAttribute("data-v");
   ["free","busy","prebill","reserved","paid"].forEach(function(k){
    reserveTableCfg().border[k]=rbdAllV});
   applyTheme();save();render();
   toast(rbdAllV==="rainbow"?"预订桌台边框已全部彩虹边":"预订桌台边框已全部颜色边");break}
 case "res-tbl-bg-mode":{var rbgK=el.getAttribute("data-k"),rbgV=el.getAttribute("data-v");
   reserveTableCfg().bg[rbgK].mode=rbgV;applyTheme();save();render();
   toast("预订桌台背景已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[rbgK]||rbgK)
    +" · "+({rainbow:"彩虹",solid:"单色",none:"无"}[rbgV]||rbgV));break}
 case "res-tbl-border-mode":{var rbdK=el.getAttribute("data-k"),rbdV=el.getAttribute("data-v");
   reserveTableCfg().border[rbdK]=rbdV;applyTheme();save();render();
   toast("预订桌台边框已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[rbdK]||rbdK)
    +" · "+({rainbow:"彩虹边",solid:"颜色边",none:"无边"}[rbdV]||rbdV));break}
 case "res-tbl-layout":{var rlk=el.getAttribute("data-k");
   reserveTableCfg().layout[rlk]=el.getAttribute("data-v");
   save();render();toast("预订桌台卡排列已保存");break}
 case "res-tbl-size-reset":{var rlc=reserveTableCfg().layout;
   rlc.cardW=0;rlc.cardH=0;save();render();toast("预订桌台卡已恢复自动大小");break}
 case "res-island-mode":{reserveTableCfg().island.mode=el.getAttribute("data-v");
   applyTheme();save();render();toast("预订灵动岛颜色模式已切换并保存");break}
 case "res-tbl-field-up":case "res-tbl-field-down":{
   var rcfgF=reserveTableFieldsCfg(),ridxF=-1;
   rcfgF.forEach(function(f,i){if(f.k===el.getAttribute("data-k"))ridxF=i});
   var rtoF=ridxF+(act==="res-tbl-field-up"?-1:1);
   if(ridxF>=0&&rtoF>=0&&rtoF<rcfgF.length){
    var rtmpF=rcfgF[ridxF];rcfgF[ridxF]=rcfgF[rtoF];rcfgF[rtoF]=rtmpF;
    save();render()}break}
 case "res-tbl-sync-custom":{delete S.theme.reserveTable;
   reserveTableCfg();applyTheme();save();render();
   toast("预订桌台设置已同步自定义桌台设置");break}
 case "res-tbl-reset":{S.theme.reserveTable={
    bg:JSON.parse(JSON.stringify(TABLE_BG_DEF)),
    border:Object.assign({},TABLE_BORDER_DEF),
    neon:Object.assign({},TABLE_NEON_DEF),neonOn:true,fontSize:17,
    textAuto:true,textColor:"#ffffff",
    layout:{dir:"row",cols:0,rows:0,size:"m",cardW:0,cardH:0},
    showGraphic:true,showSeats:true,
    island:{on:false,free:false,reserved:false,busy:false,speed:12,
     mode:"classic",colors:islandCustomColors()}};
   applyTheme();save();render();toast("预订桌台设置已恢复默认");break}
 case "res-groupby":window._resGroupBy=el.getAttribute("data-v");render();break;
 case "res-check":{ensureReserveCfg();
   var _rc=S.reservations.filter(function(x){return x.id===id})[0];if(!_rc)break;
   _rc.checkStatus="已确认";_rc.checkTime=today()+" "+nowT();
   log("核餐",_rc.name+" "+_rc.date+" "+_rc.time+" "+_rc.table);
   closeModal();render();toast(_rc.name+" 核餐：已确认");break}
 case "res-guest-arrive":{ensureReserveCfg();
   var _ga=S.reservations.filter(function(x){return x.id===id})[0];if(!_ga)break;
   _ga.guestArrived=true;_ga.guestArrivedAt=today()+" "+nowT();
   if(_ga.checkStatus!=="已确认"){_ga.checkStatus="已确认";_ga.checkTime=_ga.guestArrivedAt}
   announce("reserve","预订客人 "+_ga.name+" 已到店，请接待到 "+_ga.table);
   log("客到",_ga.name+" "+_ga.table);closeModal();render();
   toast(_ga.name+" 客已到，看板变紫色，点到店开台入座");break}
 case "res-detail":{ensureReserveCfg();
   var _rd=S.reservations.filter(function(x){return x.id===id})[0];if(!_rd)break;
   reservedInfoModal(S.tables.filter(function(x){return x.name===_rd.table})[0]||null,_rd);break}
 case "res-custfile":closeModal();window._resGroupOpen="客户管理";
   window._resSel="resCust";view="reserve";render();break;
 case "res-history":{ensureReserveCfg();
   var _rh=S.reservations.filter(function(x){return x.id===id})[0];if(!_rh)break;
   var _hist=S.reservations.filter(function(x){
     return (_rh.phone&&x.phone===_rh.phone)||x.name===_rh.name})
    .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1});
   showModal("<h2>历史订单 · "+esc(_rh.name)+"</h2>"
    +(_hist.length?_hist.map(function(x){
      return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
       +"<span class=\"grow\"><b>"+esc(x.date)+" "+esc(x.time)+"</b> "+esc(x.table)
       +" "+x.people+"人 "+esc(x.banquet||"")+"<br><span class=\"muted\">"
       +esc(x.status)+" · 预估 "+money(x.estAmount||0)+" · 接单 "+esc(x.sales||"")
       +(x.preOrder?" · 预点菜 "+esc(x.preOrder):"")+"</span></span></div>"}).join("")
     :'<p class="muted">暂无历史订单</p>')
    +'<div class="foot"><button class="btn" data-act="res-detail" data-id="'+_rh.id+'">返回详情</button>'
    +'<button class="btn pri" data-act="close">关闭</button></div>',true);break}
 case "res-edit-time":{var _et=S.reservations.filter(function(x){return x.id===id})[0];if(!_et)break;
   showModal("<h2>修改订单时间 · "+esc(_et.name)+"</h2>"
    +'<label class="f"><span>日期</span><input id="ret-date" type="date" value="'+esc(_et.date)+'"></label>'
    +'<label class="f"><span>时间</span><input id="ret-time" type="time" value="'+esc(_et.time)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="res-detail" data-id="'+_et.id+'">取消</button>'
    +'<button class="btn pri big" data-act="res-edit-time-save" data-id="'+_et.id+'">保存</button></div>');break}
 case "res-edit-time-save":{var _es=S.reservations.filter(function(x){return x.id===id})[0];if(!_es)break;
   var _nd=$("#ret-date").value,_nt=$("#ret-time").value;
   var _clash=S.reservations.filter(function(x){return x.id!==_es.id&&x.status==="待到店"
     &&x.date===_nd&&x.table===_es.table&&x.time===_nt})[0];
   if(_clash){toast("防撞单："+_clash.name+" 已订这个时间这桌");break}
   _es.date=_nd;_es.time=_nt;_es.checkStatus="未核餐";_es.guestArrived=false;
   log("修改预订时间",_es.name+" "+_nd+" "+_nt);closeModal();render();
   toast(_es.name+" 已改到 "+_nd+" "+_nt+"，需重新核餐");break}
 case "res-move-table":{var _mt=S.reservations.filter(function(x){return x.id===id})[0];if(!_mt)break;
   var _freeT=S.tables.filter(function(x){return x.status!=="busy"&&!x.link
     &&!S.reservations.some(function(y){return y.id!==_mt.id&&y.status==="待到店"
       &&y.date===_mt.date&&y.table===x.name&&y.time===_mt.time})});
   showModal("<h2>调桌 · "+esc(_mt.name)+"（现 "+esc(_mt.table)+"）</h2>"
    +'<div class="grid-tables" style="max-height:50vh;overflow:auto">'
    +_freeT.map(function(x){return '<button class="table-card free" data-act="res-move-save" data-id="'
      +_mt.id+'" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+'</b><div class="muted">'
      +esc(x.area||"")+" · "+(x.seats||"")+"人桌</div></button>"}).join("")
    +'</div><div class="foot"><button class="btn" data-act="res-detail" data-id="'+_mt.id+'">取消</button></div>',true);break}
 case "res-move-save":{var _ms=S.reservations.filter(function(x){return x.id===id})[0];if(!_ms)break;
   var _old=_ms.table;_ms.table=el.getAttribute("data-name");
   var _ot=S.tables.filter(function(x){return x.name===_old})[0];
   if(_ot&&_ot.status==="reserved"&&!S.reservations.some(function(y){
     return y.status==="待到店"&&y.date===localToday()&&y.table===_old}))_ot.status="free";
   var _nt2=S.tables.filter(function(x){return x.name===_ms.table})[0];
   if(_nt2&&_nt2.status==="free"&&_ms.date===localToday())_nt2.status="reserved";
   log("预订调桌",_ms.name+" "+_old+"→"+_ms.table);closeModal();render();
   toast(_ms.name+" 已调桌 "+_old+" → "+_ms.table);break}
 case "res-group":{var rg=el.getAttribute("data-v");
   window._resGroupOpen=rg;
   var _rgFirst={日常预订:"resMap",客户管理:"resRemind",押金签单:"resMoney",销售管理:"resSalesMgr",任务中心:"resTask",
    宴会管理:"resBanquetBook",通知触达:"resInvite",预订报表:"resReport",
    设置:"resCfg",预订设置:"resCfg"}[rg];
   if(_rgFirst)window._resSel=_rgFirst;
   render();
   if(typeof reserveAccess==="function"&&!reserveAccess())
    toast(rg+"：预订是收费模块，先免费试用或付费解锁");
   break}
 case "res-jump":{var _rv=el.getAttribute("data-v");
   if(typeof reserveAccess==="function"&&!reserveAccess()&&_rv!=="resCal"&&_rv!=="resMap"){
    toast("预订是收费模块，先试用或解锁");break}
   window._resSel=_rv;render();
   var _rt=document.getElementById(_rv);
   if(_rt)_rt.scrollIntoView({block:"start"});else viewTop();break}
 case "res-status":resStatusF=el.getAttribute("data-v");render();break;
 case "res-alldates":resAllDates=!resAllDates;render();break;
 case "res-rep-range":
  resRep.range=el.getAttribute("data-v");render();
  var rrEl=document.getElementById("resReport");if(rrEl)rrEl.scrollIntoView({block:"start"});
  break;
 case "res-rep-query":{
  resRep.from=$("#rr-from").value;resRep.to=$("#rr-to").value;
  resRep.status=$("#rr-status").value;resRep.banquet=$("#rr-banquet").value;
  resRep.source=$("#rr-source").value;resRep.sales=$("#rr-sales").value;
  if(resRep.from&&resRep.to)resRep.range="custom";
  render();var rqEl=document.getElementById("resReport");
  if(rqEl)rqEl.scrollIntoView({block:"start"});
  toast("预订报表已查询："+resRepData().list.length+" 单");break}
 case "res-rep-reset":
  resRep={range:"month",from:"",to:"",status:"全部",banquet:"全部",source:"全部",sales:"全部"};
  render();var rsEl=document.getElementById("resReport");
  if(rsEl)rsEl.scrollIntoView({block:"start"});toast("预订报表已重置为本月");break;
 case "res-rep-export":{
  var rd1=resRepData();
  impDownloadXlsxFromCsv(resRepSummaryCsv(rd1),"预订报表-"+rd1.bounds.label+"-"+today()+".xlsx");
  toast("预订报表已导出："+rd1.list.length+" 单");break}
 case "res-rep-detail-export":{
  var rd2=resRepData();
  impDownloadXlsxFromCsv(resRepDetailCsv(rd2.list),"预订明细-"+rd2.bounds.label+"-"+today()+".xlsx");
  toast("预订明细已导出："+rd2.list.length+" 单");break}
 case "res-rep-print":{
  var rd3=resRepData(),rtxt=resRepPrintText(rd3);
  var rj=enqueuePrint("预订报表",rtxt,"前台","");
  showModal("<h2>预订报表</h2>"+receiptHtml(rtxt)
   +'<p class="muted" style="text-align:center">打印：'+esc(rj.printerName)+"</p>"
   +'<div class="foot"><button class="btn pri" data-act="close">好的</button></div>',true);
  break}
 case "res-deep-dup":{ensureReserveCfg();
   var rdC=resConflicts();
   render();var rde=document.getElementById("resConflict");
   if(rde)rde.scrollIntoView({block:"start"});
   toast(rdC.length?("查重发现 "+rdC.length+" 处："+rdC[0].type+" "+rdC[0].text)
    :"查重完成，无撞单/重复/重叠");break}
 case "res-auto-assign":{ensureReserveCfg();
   var raSales=salesManagers();if(!raSales.length){toast("先在人员里配销售经理");break}
   var raLoad={};raSales.forEach(function(n){
    raLoad[n]=S.custFiles.filter(function(c){return c.owner===n}).length});
   var raN=0,raSeen={};
   S.custFiles.forEach(function(c){
    var dupPhone=c.phone&&c.phone.indexOf("*")<0&&raSeen[c.phone];
    if(dupPhone){c.owner=raSeen[c.phone].owner;raN++;return}
    if(c.phone)raSeen[c.phone]=c;
    if(!c.owner||raSales.indexOf(c.owner)<0){
     var pick=raSales.slice().sort(function(a,b){return raLoad[a]-raLoad[b]})[0];
     c.owner=pick;raLoad[pick]++;raN++}});
   S.reservations.forEach(function(r){
    if(r.status!=="待到店")return;
    var rc=custByPhoneOrName(r.phone,r.name);
    if(rc&&rc.owner&&r.sales!==rc.owner){r.sales=rc.owner;raN++}});
   log("自动分配销售","调整 "+raN+" 处，客户不重叠");
   save();render();toast("自动分配完成，调整 "+raN+" 处，销售客户不重叠");break}
 case "res-flow-gen":{ensureReserveCfg();
   var rfN=0;
   S.reservations.filter(function(r){
    return r.status==="待到店"&&r.banquet&&r.banquet!=="散客"}).forEach(function(r){
    if(!r.flow)r.flow="待确认";
    RES_FLOW.slice(0,5).forEach(function(stage,idx){
     var title=r.name+" "+r.banquet+" "+stage;
     if(!S.reserveTasks.some(function(t){return t.title===title})){
      S.reserveTasks.unshift({id:uid("rt"),title:title,type:"宴会流程",
       cust:r.name,due:addDaysStr(r.date,idx-4),owner:r.sales,
       priority:idx<2?"高":"普通",done:false});rfN++}})});
   save();render();toast("宴会任务流已生成 "+rfN+" 条");break}
 case "res-flow-next":{ensureReserveCfg();
   var rfn=S.reservations.filter(function(x){return x.id===id})[0];
   if(rfn){var fi=RES_FLOW.indexOf(rfn.flow||"待确认");
    rfn.flow=RES_FLOW[Math.min(RES_FLOW.length-1,fi+1)];
    log("宴会流程",rfn.name+" "+rfn.banquet+" → "+rfn.flow);
    save();render();toast(rfn.name+" 宴会流程："+rfn.flow)}break}
 case "res-idle-invite-all":{ensureReserveCfg();
   var riSlots=idleSlots(today());
   var riIdle=riSlots.reduce(function(n,s){return n+s.idleRooms.length},0);
   var riCust=S.custFiles.filter(function(c){
    return custValueTier(c)[0].indexOf("S级")===0
     ||custValueTier(c)[0].indexOf("A级")===0});
   riCust.forEach(function(c){
    smsEnqueue({time:today()+" "+nowT(),phone:c.phone,name:c.name,
     text:c.name+"您好，"+S.store.name+"今日还有包间空档，"
      +"按您偏好"+(c.pref||"")+"为您留位，欢迎订座。",
     kind:"闲钟邀约"});
    S.inviteLogs.unshift({id:uid("iv"),cust:c.name,event:"闲钟邀约",
     date:today(),time:nowT(),table:"",template:"闲钟",status:"已发送",by:c.owner})});
   save();render();
   toast("闲置包间 "+riIdle+" 间，已邀约 "+riCust.length+" 位高价值客户");break}
 case "res-far-task":{ensureReserveCfg();
   var rft=S.reservations.filter(function(x){return x.id===id})[0];
   if(rft){S.reserveTasks.unshift({id:uid("rt"),
     title:"远期宴会跟进 "+rft.name+" "+rft.banquet+" "+rft.date,
     type:"远期宴会",cust:rft.name,due:addDaysStr(rft.date,-14),
     owner:rft.sales,priority:"高",done:false});
    save();render();toast("远期宴会跟进任务已生成，提前14天提醒")}break}
 case "res-reclaim2":{ensureReserveCfg();
   var rrFrom=($("#res-leaver")||{}).value||"",rrTo=($("#res-receiver")||{}).value||"";
   if(!rrFrom||!rrTo||rrFrom===rrTo){toast("离职和接收不能是同一人");break}
   var rrC=0,rrR=0,rrT=0;
   S.custFiles.forEach(function(c){if(c.owner===rrFrom){c.owner=rrTo;rrC++}});
   S.reservations.forEach(function(r){
    if(r.sales===rrFrom&&r.status==="待到店"){r.sales=rrTo;rrR++}});
   S.reserveTasks.forEach(function(t){
    if(t.owner===rrFrom&&!t.done){t.owner=rrTo;rrT++}});
   S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),
    leaver:rrFrom,receiver:rrTo,count:rrC,
    detail:"客户"+rrC+"位 · 待到店预订"+rrR+"单 · 任务"+rrT+"条"});
   log("离职回收",rrFrom+" → "+rrTo);
   save();render();toast("回收完成：客户"+rrC+"、预订"+rrR+"、任务"+rrT+" → "+rrTo);break}
 case "res-wait-add":{ensureReserveCfg();
   if(!Array.isArray(S.resWaitlist))S.resWaitlist=[];
   var wlName=(($("#wl-name")||{}).value||"").trim();
   if(!wlName){toast("填候补客人姓名");break}
   S.resWaitlist.push({id:uid("wl"),name:wlName,
    phone:(($("#wl-phone")||{}).value||"").trim(),
    date:($("#wl-date")||{}).value||today(),
    time:($("#wl-time")||{}).value||"18:30",
    people:parseInt(($("#wl-people")||{}).value,10)||2});
   save();render();toast(wlName+" 已加入候补第 "+S.resWaitlist.length+" 位");break}
 case "res-wait-del":
   S.resWaitlist=(S.resWaitlist||[]).filter(function(w){return w.id!==id});
   save();render();toast("候补已删除");break;
 case "res-wait-promote":{ensureReserveCfg();
   var wp=(S.resWaitlist||[]).filter(function(w){return w.id===id})[0];
   if(!wp)break;
   var wpFree=function(t){return !resClash(wp.date,wp.time,t.name,"散客")};
   var wpTable=S.tables.filter(function(t){
    return wpFree(t)&&(t.seats||4)>=wp.people})[0]
    ||S.tables.filter(function(t){return wpFree(t)})[0];
   if(!wpTable){toast("当天没有空桌，继续候补");break}
   S.reservations.unshift({id:uid("r"),name:wp.name,phone:wp.phone,
    date:wp.date,time:wp.time,people:wp.people,table:wpTable.name,
    banquet:"散客",source:"候补转预订",sales:salesMgrCurrent(),
    deposit:0,depositStatus:"未收",preOrder:"",preAmount:0,
    estAmount:wp.people*85,signUnit:"",signStatus:"",status:"待到店",
    note:"候补转预订，自动分桌 "+wpTable.name,flow:"待确认"});
   S.resWaitlist=S.resWaitlist.filter(function(w){return w.id!==id});
   log("候补转预订",wp.name+" → "+wpTable.name);
   save();render();toast(wp.name+" 已转预订，自动分桌 "+wpTable.name);break}
 case "res-reschedule":{ensureReserveCfg();
   var rsc=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rsc)break;
   showModal("<h2>改期 · "+esc(rsc.name)+"</h2>"
    +'<div class="cols"><label class="f"><span>新日期</span>'
    +'<input id="rsc-date" type="date" value="'+esc(rsc.date)+'"></label>'
    +'<label class="f"><span>新时间</span><input id="rsc-time" type="time" value="'
    +esc(rsc.time)+'"></label>'
    +'<label class="f"><span>桌台</span><select id="rsc-table">'
    +S.tables.map(function(t){
      return '<option'+(t.name===rsc.table?" selected":"")+">"+esc(t.name)+"</option>"}).join("")
    +'</select></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="res-reschedule-do" data-id="'+id+'">确认改期</button></div>');break}
 case "res-reschedule-do":{ensureReserveCfg();
   var rsd=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rsd)break;
   var nd=($("#rsc-date")||{}).value||rsd.date;
   var nt=($("#rsc-time")||{}).value||rsd.time;
   var ntab=($("#rsc-table")||{}).value||rsd.table;
   var clash=resClash(nd,nt,ntab,rsd.banquet,id);
   if(clash){toast("改期撞单："+nd+" "+ntab+" 已有 "+clash.name+" "
     +clash.time+"（占用"+resDurationMin(clash)+"分钟），换时间或桌台");break}
   log("预订改期",rsd.name+" "+rsd.date+" "+rsd.time+" → "+nd+" "+nt+" "+ntab);
   rsd.date=nd;rsd.time=nt;rsd.table=ntab;rsd.flow="待确认";
   smsEnqueue({time:today()+" "+nowT(),phone:rsd.phone,name:rsd.name,
    text:rsd.name+"您好，您的预订已改到 "+nd+" "+nt+" "+ntab+"，恭候光临。",
    kind:"改期通知"});
   closeModal();save();render();toast("已改期到 "+nd+" "+nt+" "+ntab+"，短信已发");break}
 case "res-deposit-refund":{ensureReserveCfg();
   var rdr=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rdr||!rdr.deposit)break;
   if(rdr.depositStatus==="已退"){toast("定金已退过，不能重复退");break}
   if(rdr.depositStatus==="抵扣"){toast("定金已抵扣消费，不能再退");break}
   if(rdr.depositStatus!=="已收"){toast("定金还没收，不能退");break}
   showModal("<h2>退押金 · "+esc(rdr.name)+"</h2>"
    +'<p class="muted">押金 '+money(rdr.deposit)
    +(rdr.depositMethod?" · 原收款 "+esc(rdr.depositMethod):"")
    +(rdr.depositTradeNo?" · 交易号 "+esc(rdr.depositTradeNo):"")+"</p>"
    +'<label class="f"><span>退款方式</span><select id="rdr-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(rdr.depositMethod||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="rdr-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="res-deposit-refund-do" data-id="'
    +esc(rdr.id)+'">确认已退押金</button></div>');
   break}
 case "res-deposit-refund-do":{ensureReserveCfg();
   var rdr2=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rdr2||!rdr2.deposit)break;
   if(rdr2.depositStatus!=="已收"){toast("定金状态已变，不能重复退");break}
   var rdrMethod=($("#rdr-method")||{}).value||"现金";
   var rdrTrade=(($("#rdr-trade")||{}).value||"").trim();
   var rdrOrig=rdrMethod===(rdr2.depositMethod||"")
    &&rdrTrade&&rdr2.depositTradeNo&&rdrTrade===rdr2.depositTradeNo;
   log("退定金",rdr2.name+" "+money(rdr2.deposit)+" "+rdrMethod);
   rdr2.depositStatus="已退";rdr2.depositRefundMethod=rdrMethod;
   rdr2.depositRefundTradeNo=rdrTrade;
   depositLedgerAdd("退押金",rdr2.deposit,rdrMethod,rdrTrade,"已退",
    {resId:rdr2.id,name:rdr2.name,table:rdr2.table},"预订押金退款");
   smsEnqueue({time:today()+" "+nowT(),phone:rdr2.phone,name:rdr2.name,
    text:rdr2.name+"您好，您的预订定金 "+money(rdr2.deposit)
     +(rdrOrig?" 已原路退回。":rdrMethod==="现金"
       ?" 已现金退还。":" 已通过"+rdrMethod+"退回。"),
    kind:"定金退款"});
   save();closeModal();render();
   toast(rdr2.name+" 定金 "+money(rdr2.deposit)+" 已退（"
    +rdrMethod+"）");break}
 case "res-contract":{ensureReserveCfg();
   var rct=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rct)break;
   showModal("<h2>宴会合同 · "+esc(rct.name)+"</h2>"
    +'<pre style="white-space:pre-wrap;line-height:1.8;font-size:15px">'
    +esc(resContractText(rct))+"</pre>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="res-contract-dl" data-id="'+id+'">下载合同</button></div>',true);break}
 case "res-contract-dl":{ensureReserveCfg();
   var rcd=S.reservations.filter(function(x){return x.id===id})[0];
   if(rcd)download(rcd.name+"-宴会合同.txt",resContractText(rcd),"text/plain");
   toast("宴会合同已下载");break}
 }
}
/* 巨型事件分发拆分：桌台模块动作（原 switch 内 table 分支原样搬出） */
function handleTableAct(act,el,id,ctx,t,e){
 switch(act){
 case "table-people":{var _tp=tableById(id);if(_tp)tablePeopleModal(_tp);break}
 case "table-people-step":{var _tpi=$("#tp-people");
   if(_tpi)_tpi.value=Math.max(1,(parseInt(_tpi.value,10)||1)+parseInt(el.getAttribute("data-v"),10));break}
 case "table-people-do":{var _tp2=tableById(id);if(!_tp2)break;
   var _np=setTablePeople(_tp2,($("#tp-people")||{}).value);
   closeModal();render();toast(tableLabel(_tp2)+" 已改 "+_np+" 人，调料/餐具已同步");break}
 case "table":{var tb=tableById(id);
   if(!tb)break;
   if(pickMode){var pmode=pickMode;pickMode="";tablePickAction(pmode,tb);break}
   if(mergeMode){
    var si=mergeSel.indexOf(id);
    if(si>=0)mergeSel.splice(si,1);
    else if(tb.link||linkMembers(tb).length)toast(tb.name+" 已联台，先解除联台再选");
    else if(mergeMode==="merge"&&tb.status!=="busy")toast("并台选营业中的桌");
    else if(mergeMode==="link"&&tb.status==="reserved")toast("已预订的桌不能联台");
    else mergeSel.push(id);
    selTableId=id;expandedTableId="";render();break}
   /* 点一次横向展开变宽显示更多信息/按钮，再点一次进入（原样）；
      桌台设置选了单击进入则点一次直接进；键盘回车直接进 */
   var nowMs=Date.now();
   if(e.detail===0||tableClickMode()==="single"||expandedTableId===id||lastTableClick.id===id){
    enterTable(tb);break}
   lastTableClick={id:id,at:nowMs};selTableId=id;expandedTableId=id;
   document.querySelectorAll(".table-card.picked").forEach(function(x){
    x.classList.remove("picked");x.classList.remove("expanded");x.classList.remove("expand-left");x.setAttribute("aria-pressed","false");
    var ob=x.querySelector(".tbl-picked-badge");if(ob)ob.remove()});
   el.classList.add("picked");el.classList.add("expanded");el.setAttribute("aria-pressed","true");
   el.classList.remove("expand-left");
   var _gr=el.parentElement?el.parentElement.getBoundingClientRect():null;
   if(_gr&&el.getBoundingClientRect().right>_gr.right+2)el.classList.add("expand-left");
   if(!el.querySelector(".tbl-picked-badge")){
    var pb=document.createElement("span");pb.className="tbl-picked-badge";
    pb.textContent="✓ 已选";el.appendChild(pb)}
   var selLbl=document.getElementById("selTableName");
   if(selLbl){selLbl.style.display="";selLbl.className="badge b-res";
    selLbl.textContent="已选 "+tb.name}
   break}
 case "table-click-mode":{var tcm=el.getAttribute("data-m")==="single"?"single":"double";
   if(!S.settings)S.settings={};S.settings.tableClickMode=tcm;lastTableClick={id:"",at:0};
   save();render();toast(tcm==="single"?"桌台卡：单击进入":"桌台卡：双击进入");break}
 case "table-enter":{var tet=tableById(id);if(tet)enterTable(tet);break}
 case "table-mode":{var mm=el.getAttribute("data-m");
   mergeMode=mergeMode===mm?"":mm;mergeSel=[];pickMode="";
   var seedTb=mergeMode&&selTableId?tableById(selTableId):null;
   if(seedTb&&!seedTb.link&&!linkMembers(seedTb).length
    &&(mergeMode!=="merge"||seedTb.status==="busy")
    &&(mergeMode!=="link"||seedTb.status!=="reserved"))mergeSel=[seedTb.id];
   render();break}
 case "table-mode-cancel":mergeMode="";mergeSel=[];render();break;
 case "table-pick":{var pm=el.getAttribute("data-m");
   mergeMode="";mergeSel=[];
   var selTb=selTableId?tableById(selTableId):null;
   if(selTb&&pickMode!==pm){pickMode="";tablePickAction(pm,selTb)}
   else{pickMode=pickMode===pm?"":pm;render()}
   break}
 case "table-pick-cancel":pickMode="";render();break;
 case "table-split-do":{var spt=tableById(id);
   var toT=tableById(window._splitTo);
   var idxs=[].slice.call(document.querySelectorAll(".split-item:checked"))
    .map(function(x){return +x.getAttribute("data-i")}).sort(function(a,b){return b-a});
   if(!spt||!toT){toast("桌台不对");break}
   if(!idxs.length){toast("先勾选要拆走的菜");break}
   if(idxs.length>=(spt.order||[]).length){toast("不能把菜全拆走，留至少一道");break}
   var movedSplit=idxs.map(function(i){return spt.order[i]}).filter(Boolean);
   var splitTotalAmt=orderTotal(spt.order||[]),splitMovedAmt=orderTotal(movedSplit);
   var splitDepositTotal=+spt.deposit||0,splitDepositMove=0;
   var depModeEl=document.getElementById("split-deposit-mode");
   var depMode=depModeEl?depModeEl.value:"ratio";
   if(splitDepositTotal>0){
    if(depMode==="move")splitDepositMove=splitDepositTotal;
    else if(depMode==="manual"){
     var depAmtEl=document.getElementById("split-deposit-amt");
     splitDepositMove=Math.max(0,Math.min(splitDepositTotal,parseFloat(depAmtEl&&depAmtEl.value)||0))}
    else if(depMode!=="stay"&&splitTotalAmt>0)
     splitDepositMove=splitDepositTotal*splitMovedAmt/splitTotalAmt;
    splitDepositMove=Math.round(splitDepositMove*100)/100}
   var splitPeopleEl=document.getElementById("split-people");
   var splitPeople=Math.max(1,parseInt(splitPeopleEl&&splitPeopleEl.value,10)||1);
   if((spt.people||0)>1)splitPeople=Math.min(splitPeople,spt.people-1);
   var splitMemberEl=document.getElementById("split-member-copy");
   toT.order=toT.order||[];
   idxs.forEach(function(i){toT.order.push(spt.order.splice(i,1)[0])});repairOrderKeys(toT.order);
   toT.status="busy";toT.people=splitPeople;toT.openAt=toT.openAt||nowT();
   if((spt.people||0)>splitPeople)spt.people-=splitPeople;
   spt.deposit=Math.round((splitDepositTotal-splitDepositMove)*100)/100;
   toT.deposit=Math.round(((+toT.deposit||0)+splitDepositMove)*100)/100;
   if(splitDepositMove>0)depositTransferLedger(spt,toT,splitDepositMove,"拆台押金转桌");
   toT.memberId=(splitMemberEl&&splitMemberEl.checked&&spt.memberId)?spt.memberId:"";
   log("拆台",tableLabel(spt)+" → "+toT.name+" "+idxs.length+"道 新桌"+splitPeople+"人 押金转"+money(splitDepositMove)+(toT.memberId?" 会员复制":""));
   save();closeModal();render();
   toast("已拆台："+idxs.length+"道菜移到 "+toT.name);break}
 case "table-checkout":{selTableId=id;var ct0=tableById(id);
   var cm0=ct0&&ct0.link?tableById(ct0.link):ct0;
   if(!cm0||cm0.status!=="busy"){toast("这桌不在营业中");break}
   checkoutModal(cm0.order,"table",tableLabel(cm0),cm0.deposit,cm0.id);break}
 case "table-clear-do":{var cdt=tableById(id);
   if(cdt){
    if(cdt.order.filter(function(i){return i.status==="sent"}).length&&orderTotal(cdt.order)>0){
     closeModal();toast("本桌有未结账菜品，先结账或退菜");break}
    resCompleteForTable(cdt,null);
    var _cdtDep=depositRefundOnClear(cdt,"清台退押金");
    releaseLinks(cdt);cdt.status="free";cdt.order=[];cdt.people=0;cdt.deposit=0;
    cdt.memberId="";cdt.memberOwners=[];cdt.paidAt="";cdt.prebillAt="";cdt.prebillSig="";
    cdt.openedAt="";cdt.openedAtISO="";cdt.waiter="";
    log("清台",cdt.name);save()}
   if(cdt&&selTableId===cdt.id)selTableId="";
   closeModal();render();toast((cdt?cdt.name+" ":"")+"已清台"
    +(typeof _cdtDep!=="undefined"&&_cdtDep?"，退押金 "+money(_cdtDep):""));break}
 case "table-mode-ok":{
   var sel=mergeSel.map(tableById).filter(Boolean);
   if(sel.length<2){toast("至少选 2 桌");break}
   var mainT=sel[0],restT=sel.slice(1),modeNow=mergeMode;
   mergeMode="";mergeSel=[];
   if(modeNow==="merge"){
    if(!mergeInto(mainT,restT)){render();break}
    log("并台",restT.map(function(x){return x.name}).join("、")+" 并入 "+mainT.name);
    render();toast("已并台："+restT.map(function(x){return x.name}).join("、")+" 并入 "+mainT.name)}
   else if(mainT.status==="busy"){
    applyLink(mainT,restT,false);
    log("联台",tableLabel(mainT));
    render();toast("已联台："+tableLabel(mainT))}
   else{
    pendingLink={main:mainT.id,members:restT.map(function(x){return x.id})};
    render();openTableModal(mainT)}
   break}
 case "table-wait":{if(!t)break;
   var _wAll=(t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)});
   var wis=_wAll.filter(function(i){return !cartServed(i)});
   var _wServed=_wAll.length-wis.length;
   if(!wis.length){toast(_wServed?"勾选的都已上菜，不能等叫":"本桌还没有菜");break}
   var allWait=wis.every(function(i){return i.waitCall});
   var _wSent=wis.filter(function(i){return cartSentLike(i)});
   wis.forEach(function(i){i.waitCall=!allWait;if(i.waitCall){i.called=false;i.slow=false}});
   if(_wSent.length){var wtc=ensureTicketCfg(allWait?"urge":"waitcall");
    if(wtc.enabled&&wtc.autoPrint)
     printStationTickets(t,_wSent,allWait?"urge":"waitcall",allWait?"叫起单":"等叫单")}
   toast((allWait?("已取消全单等叫 "+wis.length+" 道"+(_wSent.length?"，已下单 "+_wSent.length+" 道已打叫起单":""))
    :("全单等叫 "+wis.length+" 道（"+cartMixText(wis)+"）"
     +(_wSent.length?"，已下单的已打等叫单通知后厨":"，送单后厨先别做")))
    +(_wServed?"；已上菜 "+_wServed+" 道不能等叫、已跳过":""));
   log(allWait?"取消等叫":"等叫",t.name);save();render();break}
 case "table-batch":{var tbCfg2=tbReadCfg(),tbGen=tbGenNames(tbCfg2);
   if(tbGen.error){toast(tbGen.error);tbPreviewRefresh();break}
   var tbTy=S.types.filter(function(x){return x.name===$("#tb-type").value})[0];
   tbGen.names.forEach(function(nm){
    var nt={id:uid("t"),name:nm,area:$("#tb-area").value,type:$("#tb-type").value,
     seats:tbTy?tbTy.seats:4,status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]};
    S.tables.push(nt);
    if(tqPicked!==null)tqPicked[nt.id]=true});
   S.settings.tableNumRule=tbCfg2;
   log("批量建桌","编号规则生成 "+tbGen.names.length+" 桌："+tbGen.names.join("、"));
   save();render();
   toast("已生成 "+tbGen.names.length+" 桌："+tbGen.names[0]
    +(tbGen.names.length>1?" … "+tbGen.names[tbGen.names.length-1]:"")
    +"，营业界面和桌码已同步");break}
 case "table-add":tableEditModal(null);break;
 case "table-create":{var cn=$("#te-name").value.trim();
   if(!cn){toast("填桌号");break}
   if(S.tables.some(function(x){return x.name===cn})){toast("桌号 "+cn+" 已存在");break}
   var ct={id:uid("t"),name:cn,area:$("#te-area").value,type:$("#te-type").value,
    seats:Math.max(1,parseInt($("#te-seats").value,10)||4),
    status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]};
   S.tables.push(ct);
   if(tqPicked!==null)tqPicked[ct.id]=true;
   save();closeModal();render();
   toast("已新增桌台 "+cn+"，营业界面和桌码已同步");break}
 case "table-edit":tableEditModal(tableById(id));break;
 case "table-save":{var tt=tableById(id);if(!tt)break;
   var tn2=$("#te-name").value.trim();if(!tn2){toast("填桌号");break}
   if(S.tables.some(function(x){return x.id!==id&&x.name===tn2})){toast("桌号 "+tn2+" 已存在");break}
   var oldName=tt.name;
   tt.name=tn2;tt.area=$("#te-area").value;tt.type=$("#te-type").value;
   tt.seats=Math.max(1,parseInt($("#te-seats").value,10)||tt.seats);
   if(oldName!==tn2)S.reservations.forEach(function(r){if(r.table===oldName)r.table=tn2});
   save();closeModal();render();
   toast(oldName!==tn2
    ?"桌号已改："+oldName+" → "+tn2+"，营业界面、预订、桌码已同步，旧桌贴重新打印"
    :"桌台已保存");break}
 case "table-del":{var td=tableById(id);if(!td)break;
   if(td.status==="busy"){toast(td.name+" 营业中，先结账清台再删除");break}
   showModal("<h2>删除桌台 · "+esc(td.name)+"</h2><p class='muted'></p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="table-del-do" data-id="'+td.id+'">删除</button></div>');break}
 case "table-del-do":{var td2=tableById(id);
   S.tables=S.tables.filter(function(x){return x.id!==id});
   if(curTable===id)curTable=null;
   closeModal();render();toast("桌台已删除"+(td2?"："+td2.name:""));break}
 }
}
/* 巨型事件分发拆分：会员价活动模块动作（原 switch 内 mp- 分支原样搬出） */
function handleMpAct(act,el,id){
 switch(act){
 case "mp-focus":{mpEditId="";mpDraft=null;render();mpJumpForm();break}
 case "mp-edit":{ensureMemberCfg();mpEditId=id;mpDraft=null;render();mpJumpForm();break}
 case "mp-edit-cancel":{mpEditId="";mpDraft=null;render();revealId("memberPromos");break}
 case "mp-copy":{ensureMemberCfg();
  var mc=S.memberPromos.filter(function(p){return p.id===id})[0];if(!mc)break;
  var md=JSON.parse(JSON.stringify(mc));delete md.id;
  md.name=cloneCopyName(S.memberPromos,mc.name);md.on=false;
  md.used=0;md.offTotal=0;md.revenue=0;
  mpEditId="";mpDraft=md;render();mpJumpForm();
  toast("已复制整条设置：改名、时间、门店后点保存，保存前不会生效");break}
 case "mp-copy-text":{ensureMemberCfg();
  var mt=S.memberPromos.filter(function(p){return p.id===id})[0];if(!mt)break;
  copyTextAll(mpCopyText(mt),"活动内容已复制");break}
 case "mp-add":{ensureMemberCfg();var mpn=$("#mp-name").value.trim();
   if(!mpn){toast("填活动名");$("#mp-name").focus();break}
   var mpType=$("#mp-type").value,
       mpAmt=parseFloat($("#mp-amt").value)||0,
       mpGift=parseFloat($("#mp-gift").value)||0;
   if($("#mp-start").value&&$("#mp-end").value&&$("#mp-end").value<$("#mp-start").value){
    toast("结束日期不能早于开始日期");break}
   var mpDisc=parseFloat(($("#mp-disc")||{}).value)||0,
       mpCouponId=($("#mp-coupon")||{}).value||"",
       mpTiers=[1,2,3].map(function(n){return{
         amt:parseFloat((document.getElementById("mp-tier"+n+"-amt")||{}).value)||0,
         gift:parseFloat((document.getElementById("mp-tier"+n+"-gift")||{}).value)||0}})
        .filter(function(t){return t.amt>0&&t.gift>0});
   if(["会员专享满减","发券活动","充值赠送","储值套餐","积分兑换日","拉新有礼","会员日折扣","券包","权益卡","开卡礼","沉睡唤醒","圈人发券","消费有礼","节日有礼","首单有礼","结账推送券包","签到有礼","评价有礼","储值有礼"].indexOf(mpType)>=0
    &&mpGift<=0&&mpDisc<=0&&!mpCouponId&&!mpTiers.length
    &&!(parseFloat(($("#mp-giftpts")||{}).value)>0)
    &&!(parseFloat(($("#mp-giftbal")||{}).value)>0)
    &&!(parseFloat(($("#mp-openbal")||{}).value)>0)){
    toast("填赠送/抵扣金额或折扣率，不然活动没法生效");$("#mp-gift").focus();break}
   if(["积分兑换日"].indexOf(mpType)>=0&&mpAmt<=0){
    toast("填满额/充值额");$("#mp-amt").focus();break}
   var mpNum=function(i){return parseFloat((document.getElementById(i)||{}).value)||0};
   var mpVal=function(i){return (document.getElementById(i)||{}).value||""};
   var mpDish=dishById(mpVal("mp-dish")),mpGiftDish=dishById(mpVal("mp-giftdish"));
   var mpCoupon=(S.coupons||[]).filter(function(c){return c.id===mpCouponId})[0];
   var mpData={name:mpn,type:mpType,level:$("#mp-level").value,
    start:$("#mp-start").value,end:$("#mp-end").value,
    weekdays:($("#mp-wd")||{}).value?$("#mp-wd").value.trim():"",
    tag:($("#mp-tag")||{}).value?$("#mp-tag").value.trim():"",
    rfm:($("#mp-rfm")||{}).value||"",
    amt:mpAmt,gift:mpGift,desc:($("#mp-desc").value||"").trim(),
    discountRate:mpDisc,maxOff:mpNum("mp-maxoff"),
    dishId:mpVal("mp-dish"),dishName:mpDish?mpDish.name:"",
    cat:mpVal("mp-dishcat"),channels:mpVal("mp-channels"),
    timeFrom:mpVal("mp-tfrom"),timeTo:mpVal("mp-tto"),
    perLimit:mpNum("mp-perlimit"),dailyLimit:mpNum("mp-dailylimit"),
    quota:mpNum("mp-quota"),budget:mpNum("mp-budget"),
    stackable:mpVal("mp-stack")!=="0",
    pointsRate:mpNum("mp-ptsrate"),giftPoints:mpNum("mp-giftpts"),
    couponId:mpCouponId,couponName:mpCoupon?mpCoupon.name:"",
    couponQty:Math.max(1,mpNum("mp-couponqty")||1),tiers:mpTiers,
    birthdayBefore:mpNum("mp-bbefore"),birthdayAfter:mpNum("mp-bafter"),
    giftDishId:mpVal("mp-giftdish"),giftDishName:mpGiftDish?mpGiftDish.name:"",
    wakeDays:mpNum("mp-wakedays"),inviterGift:mpNum("mp-inviter"),
    inviteeGift:mpNum("mp-invitee"),openBalance:mpNum("mp-openbal"),
    cycleType:mpVal("mp-cycle"),
    cycleDay:mpVal("mp-cycleday")===""?null:parseInt(mpVal("mp-cycleday"),10),
    condType:mpVal("mp-cond")||"single",condCount:mpNum("mp-condcount"),
    giftBalance:mpNum("mp-giftbal"),giftGrowth:mpNum("mp-giftgrowth"),
    birthdayRange:mpVal("mp-brange")||"day",
    birthdayAwardAhead:mpNum("mp-baward"),signDays:mpNum("mp-signdays"),
    giftPriceMode:mpVal("mp-giftmode")||"low",
    nQty:mpNum("mp-nqty"),nPrice:mpNum("mp-nprice"),
    swapPrice:mpNum("mp-swapprice"),rechargeMultiple:mpNum("mp-rcmult"),
    storeScope:mpVal("mp-store")||"全部",balanceMin:mpNum("mp-balmin"),
    rewardScope:mpVal("mp-rewardscope"),cardType:mpVal("mp-cardtype")||"全部",
    segName:mpVal("mp-seg").trim(),packGapDays:mpNum("mp-packgap"),
    prizes:mpVal("mp-prizes").trim(),
    giftLevel:mpVal("mp-giftlevel"),giftLevelDays:mpNum("mp-giftleveldays"),
    cashbackPct:mpNum("mp-cashback"),commissionPct:mpNum("mp-commission")};
   mpData.on=!$("#mp-on")||$("#mp-on").checked;
   var mpOld=S.memberPromos.filter(function(p){return p.id===mpEditId})[0];
   if(mpOld&&mpOld.storeIds)mpData.storeIds=mpOld.storeIds.slice();
   else if(!mpOld&&mpDraft&&mpDraft.storeIds)mpData.storeIds=mpDraft.storeIds.slice();
   if(!mpOld&&S.memberPromos.some(function(p){return p.name===mpn})){
    toast("已有同名会员活动，换个名字再保存");$("#mp-name").focus();break}
   if(mpOld){Object.assign(mpOld,mpData);
    log("会员活动","编辑 "+mpn);mpEditId="";mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已保存"+(mpData.on?"并启用":"（已关闭）")+"："+mpn)}
   else{S.memberPromos.unshift(Object.assign({id:uid("mp"),used:0,offTotal:0,revenue:0},mpData));
    log("会员活动","新建 "+mpn);mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已新建"+(mpData.on?"并启用":"（已关闭）")+"："+mpn)}
   break}
 case "mp-toggle":{ensureMemberCfg();
   var mp=S.memberPromos.filter(function(p){return p.id===id})[0];
   mp.on=!mp.on;var mpInModal=!!document.getElementById("rcp-name");
   render();flushSave();
   if(mpInModal){var mpb3=document.createElement("button");
    mpb3.setAttribute("data-act","rc-promos-open");mpb3.style.display="none";
    document.body.appendChild(mpb3);mpb3.click();mpb3.remove()}
   else revealId("memberPromos");
   toast(mp.name+(mp.on?" 已启用":" 已停用"));break}
 case "mp-del":{ensureMemberCfg();
   var mpd=S.memberPromos.filter(function(p){return p.id===id})[0];
   S.memberPromos=S.memberPromos.filter(function(p){return p.id!==id});
   if(mpEditId===id)mpEditId="";
   render();flushSave();revealId("memberPromos");
   toast("已删除会员活动 "+(mpd?mpd.name:""));break}
 case "mp-issue":{ensureMemberCfg();ensureMarketingCfg();
   var mpi=S.memberPromos.filter(function(p){return p.id===id})[0];
   if(!mpi.on){toast("活动已关闭，先启用再发");break}
   if(mpi.type==="签到有礼"||mpi.type==="抽奖活动"){
    showModal("<h2>"+esc(mpi.name)+"</h2>"
     +'<label class="f"><span>会员</span><select id="mp-act-member">'
     +S.members.map(function(m){return '<option value="'+m.id+'">'
       +esc(m.name)+" "+esc(maskPhone(m.phone||""))+"</option>"}).join("")
     +"</select></label>"
     +(mpi.type==="抽奖活动"
       ?'<label class="f"><span>本次消费金额</span><input id="mp-draw-amt" type="number" min="0"></label>'
       :"")
     +'<div class="foot"><button class="btn" data-act="close">取消</button>'
     +'<button class="btn pri big" data-act="'
     +(mpi.type==="签到有礼"?"mp-signin-do":"mp-draw-do")
     +'" data-id="'+mpi.id+'">'
     +(mpi.type==="签到有礼"?"签到":"大转盘抽奖")+"</button></div>");
    break}
   var targets=S.members.filter(function(m){
    return memberPromoAudienceOk(mpi,m)&&!m.blacklist&&m.cardStatus!=="注销"
     &&(mpi.type!=="沉睡唤醒"
      ||memDaysSince(memBillStats(m).last||m.joinedAt)>=(mpi.wakeDays||S.memberRules.wakeDays||30))});
   if(!targets.length){toast("这个等级还没有会员");break}
   if(["发券活动","券包","开卡礼","沉睡唤醒","圈人发券","评价有礼"].indexOf(mpi.type)>=0){
    if(!mpi.gift&&!mpi.couponId&&!mpi.giftPoints&&!mpi.openBalance){
     toast("未填抵扣金额");break}
    var sentN=0;
    targets.forEach(function(m){
     if(!mpLimitOk(mpi,m))return;
     var qty=Math.max(1,mpi.couponQty||1),tpl=null;
     if(mpi.couponId)tpl=(S.coupons||[]).filter(function(c){
       return c.id===mpi.couponId})[0];
     if(tpl)for(var i=0;i<qty;i++){
       var c=issueCouponTo(m,tpl,"会员活动");
       if(mpi.packGapDays>0&&i>0)
        c.expireAt=couponDatePlus((tpl.days||30)+mpi.packGapDays*i);
       tpl.stock=Math.max(0,(tpl.stock||0)-1);tpl.issued=(tpl.issued||0)+1}
     else if(mpi.gift>0)for(var j=0;j<qty;j++){
       var c2=issueCouponTo(m,{name:mpi.name,amount:mpi.gift,
        threshold:mpi.amt||0},"会员活动");
       if(mpi.packGapDays>0&&j>0)
        c2.expireAt=couponDatePlus(30+mpi.packGapDays*j)}
     if(mpi.type==="开卡礼"){
      if(mpi.giftPoints>0){m.points=(m.points||0)+mpi.giftPoints;
       memberLedger(m,"开卡礼积分",0,mpi.giftPoints,mpi.name)}
      if(mpi.openBalance>0){m.balance+=mpi.openBalance;
       m.giftBalance=(m.giftBalance||0)+mpi.openBalance;
       memberLedger(m,"开卡礼余额",mpi.openBalance,0,mpi.name)}}
     mpRecordUse(mpi,m,mpi.openBalance||0,0);sentN++});
    render();flushSave();revealId("memberPromos");
    toast("已给 "+sentN+" 位"+mpi.level+"发券，结账选会员即可抵扣")}
   else{var sent=sendMemberSms(targets,
     "{姓名} {店名}「"+mpi.name+"」："+(mpi.desc||"报手机号"),mpi.name);
    render();toast(sent?"活动短信已进入发送队列 "+sent+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录")}
   break}
 case "mp-signin-do":{ensureMemberCfg();ensureMarketingCfg();
   var sp=S.memberPromos.filter(function(p){return p.id===id})[0];
   var sm=memberById(($("#mp-act-member")||{}).value);
   if(!sp||!sm)break;
   var sr=mpSignin(sp,sm);
   closeModal();render();flushSave();revealId("memberPromos");
   toast(sr.ok?sm.name+" 签到成功，连续 "+sr.streak+" 天"
     +(sr.granted?"，奖励已到账":""):sr.msg);break}
 case "mp-draw-do":{ensureMemberCfg();ensureMarketingCfg();
   var dp=S.memberPromos.filter(function(p){return p.id===id})[0];
   var dm=memberById(($("#mp-act-member")||{}).value);
   var damt=parseFloat(($("#mp-draw-amt")||{}).value)||0;
   if(!dp||!dm)break;
   if(dp.amt>0&&damt<dp.amt){toast("消费满 "+dp.amt+" 才能抽奖");break}
   if(!mpLimitOk(dp,dm)){toast("已达活动限次/名额/预算");break}
   var prizes=(dp.prizes||"").split(/[,，、]/).map(function(x){
     return x.trim()}).filter(Boolean).slice(0,8);
   if(!prizes.length){toast("先在活动设置里填抽奖奖项");break}
   var prize=prizes[Math.floor(Math.random()*prizes.length)];
   issueCouponTo(dm,{name:dp.name+"·"+prize,amount:dp.gift||0,threshold:0},
    "抽奖活动");
   mpRecordUse(dp,dm,0,damt);
   closeModal();render();flushSave();revealId("memberPromos");
   toast(dm.name+" 抽中："+prize);break}
 case "mp-group-add":{var gn=($("#mpg-new-name").value||"").trim();
   var gr=parseFloat($("#mpg-new-rate").value)||0;
   if(!gn){toast("填分组名字");break}
   if(!(gr>0&&gr<10)){toast("折扣填 0 到 10 之间，如 8");break}
   if(mpGroups().some(function(g){return g.name===gn})){toast("已有同名分组");break}
   var ng={id:uid("mpg"),name:gn,rate:gr,dishIds:S.dishes.map(function(d){return d.id})};window._mpEditGroup=ng.id;mpGroups().push(ng);window._mpPreviewGroup=ng.id;
   log("会员价分组","新建 "+gn+" "+gr+"折");save();render();revealId("memberPrice");
   toast("已新建分组："+gn+" "+gr+"折");break}
 case "mp-group-save":{var gg=mpGroups().filter(function(g){return g.id===id})[0];if(!gg)break;
   var gn2=($("#mpg-name-"+id).value||"").trim(),gr2=parseFloat($("#mpg-rate-"+id).value)||0;
   if(!gn2){toast("填分组名字");break}
   if(!(gr2>0&&gr2<10)){toast("折扣填 0 到 10 之间，如 8");break}
   gg.name=gn2;gg.rate=gr2;window._mpPreviewGroup=id;
   log("会员价分组","改 "+gn2+" "+gr2+"折");save();render();revealId("memberPrice");
   toast("分组已保存："+gn2+" "+gr2+"折");break}
 case "mp-group-del":{var gd=mpGroups().filter(function(g){return g.id===id})[0];if(!gd)break;
   var cnt=S.members.filter(function(m){return m.mpGroupId===id}).length;
   if(!confirm("删除分组「"+gd.name+"」？"+(cnt?cnt+" 个会员将改为不分组，结账用逐道会员价。":"")))break;
   S.memberRules.priceGroups=mpGroups().filter(function(g){return g.id!==id});
   S.members.forEach(function(m){if(m.mpGroupId===id)m.mpGroupId=""});
   if(window._mpPreviewGroup===id)window._mpPreviewGroup="";
   log("会员价分组","删除 "+gd.name);save();render();revealId("memberPrice");
   toast("分组已删除："+gd.name);break}
 case "mp-group-dishes":{window._mpEditGroup=id;window._mpPreviewGroup=id;render();revealId("memberPrice");break}
 case "mp-group-copy":{var gc=mpGroups().filter(function(g){return g.id===id})[0];if(!gc)break;
   var cn=gc.name+"副本",ci=2;while(mpGroups().some(function(g){return g.name===cn})){cn=gc.name+"副本"+ci;ci++}
   var nc={id:uid("mpg"),name:cn,rate:gc.rate,
    dishIds:Array.isArray(gc.dishIds)?gc.dishIds.slice():S.dishes.map(function(d){return d.id})};
   mpGroups().push(nc);window._mpEditGroup=nc.id;window._mpPreviewGroup=nc.id;
   log("会员价分组","复制 "+gc.name+" → "+cn);save();render();revealId("memberPrice");
   toast("已复制分组："+cn+"，改名字折扣勾选再保存");break}
 case "mp-group-preview":{window._mpPreviewGroup=id;render();revealId("memberPrice");break}
 }
}
/* 巨型事件分发拆分：账单模块动作（原 switch 内 bill- 分支原样搬出） */
function handleBillAct(act,el,id){
 switch(act){
 case "bill-filter":billF={from:$("#bf-from").value,to:$("#bf-to").value,table:$("#bf-table").value.trim(),pay:$("#bf-pay").value,shift:($("#bf-shift")||{}).value||"全部班次"};billLimit=50;billDbQuery(billF.from,billF.to);render();break;
  case "bill-range":{var _bd=parseInt(el.getAttribute("data-v"),10)||0;var _bt=new Date();var _bf=new Date(Date.now()-(_bd-1)*864e5);var _fmt=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};billF.from=_fmt(_bf);billF.to=_fmt(_bt);billF.shift="全部班次";billLimit=50;billDbQuery(billF.from,billF.to);render();break}
 case "bill-more":billLimit+=50;render();break;
 case "bill-all":billF={from:"",to:"",table:"",pay:"全部",shift:"全部班次"};billLimit=50;billDbQuery("","");render();break;
 case "bill-detail":billDetail(S.bills.filter(function(b){return b.id===id})[0]);break;
 case "bill-invoice":invoiceModal(S.bills.filter(function(b){return b.id===id})[0]);break;
 case "bill-invoice-issue":{var _ib=S.bills.filter(function(b){return b.id===id})[0];
   var _ir=invoiceIssue(_ib,{title:($("#inv-m-title")||{}).value,
    taxNo:($("#inv-m-tax")||{}).value,email:($("#inv-m-email")||{}).value});
   toast(_ir.msg);if(_ir.ok){save();closeModal();render()}break}
 case "bill-invoice-red":{var _rb=S.bills.filter(function(b){return b.id===id})[0];
   var _rr=invoiceRed(_rb,null,(($("#inv-red-reason")||{}).value||"").trim()||"手动红冲");
   toast(_rr.msg);if(_rr.ok){save();closeModal();render()}break}
 case "bill-reprint":{var _bp=S.bills.filter(function(b){return b.id===id})[0];
   if(_bp){_bp.reprintCount=(_bp.reprintCount||0)+1;_bp.reprintAt=localToday()+" "+nowT();
    log("补打账单",_bp.id+" "+_bp.label+" 第"+_bp.reprintCount+"次 "+_bp.reprintAt);save();
    var _rt="【补打 第"+_bp.reprintCount+"次 "+_bp.reprintAt+"】\n"+receiptText(_bp);
    _printNowText=_rt;
    ensurePrintRecords();
    var _orig=(S.printRecords||[]).filter(function(r){
      return r.kind==="前台"&&(r.title||"").indexOf(_bp.id)>=0})[0];
    window._reprintPrinterId=_orig?_orig.printerId:"";
    showModal("<h2>补打预览 · "+_bp.id+"</h2>"+receiptHtml(_rt)
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn teal big" data-act="print-now">打印补打单</button></div>');renderQrs()}
   break}
 case "bill-return-dish":{var b=S.bills.filter(function(x){return x.id===id})[0];
   if(!b){toast("账单不存在");break}
   if(isDayLocked(billBizDate(b))&&!isBossRole()){toast(billBizDate(b)+" 已日结锁定，退菜改账要老板权限");break}
   if(b.voided||b.refunded){toast("这单已退单，不能再退菜");break}
   var _idx=parseInt(el.getAttribute("data-idx"),10),bi=(b.items||[])[_idx];
   if(!bi){toast("这道菜不存在");break}
   if(bi.status==="returned"){toast("这道菜已经退过了，不能重复退");break}
   if(isGiftItem(bi)){toast("赠菜不能退菜退款");break}
   applyBillVoid(b,[{idx:_idx,qty:bi.qty}],function(){billDetail(b)});
   break}
 case "bill-void":billVoidModal(S.bills.filter(function(x){return x.id===id})[0]);break;
 case "bill-void-part":{var bp=S.bills.filter(function(x){return x.id===id})[0];
   if(!bp){toast("账单不存在");break}
   var sel=billVoidSel(bp);
   if(!sel.length){toast("先勾选要退的菜品");break}
   applyBillVoid(bp,sel);break}
 case "bill-void-all":{var ba=S.bills.filter(function(x){return x.id===id})[0];
   if(!ba){toast("账单不存在");break}
   applyBillVoid(ba,null);break}
 case "bill-refund":{var b3=S.bills.filter(function(x){return x.id===id})[0];
   if(!b3)break;
   if(isDayLocked(billBizDate(b3))&&!isBossRole()){toast(billBizDate(b3)+" 已日结锁定，退款改账要老板权限");break}
   if(b3.refunded||b3.voided||b3._refunding||b3._voiding){
    toast("这单已经退款/退单，不能重复退款");break}
   var _rfCalc=billVoidRefundCalc(b3,null);
   var _rfAmt=_rfCalc.refund,_rfChannel=_rfCalc.refundChannel;
   if(!refundSupGate(b3,Math.round((_rfAmt+(_rfCalc.creditCut||0))*100)/100,
     function(){var _rb=document.createElement("button");
      _rb.setAttribute("data-act","bill-refund");_rb.setAttribute("data-id",id);
      _rb.style.display="none";document.body.appendChild(_rb);_rb.click();
      if(_rb.parentNode)_rb.parentNode.removeChild(_rb)}))break;
   b3._refunding=true;
   if(!b3._pendingRefundKey)b3._pendingRefundKey=b3.id+"-R"+Date.now().toString(36)
    +Math.random().toString(36).slice(2,7);
   flushSave(); /* 幂等键先真落账, 崩溃重试同一键不重复退 */
   toast("正在真支付原路退款 "+money(_rfChannel)
    +(_rfCalc.refundBal>0?"，退会员余额 "+money(_rfCalc.refundBal):"")
    +(_rfCalc.refundDeposit>0?"，退押金 "+money(_rfCalc.refundDeposit):"")
    +"…");
   (_rfChannel>0?refundBillReal(b3,_rfChannel,"整单退款",
     b3._pendingRefundKey):Promise.resolve()).then(function(){
    b3._refunding=false;b3._refundPending=false;b3._refundSupAuthed=false;
    delete b3._pendingRefundKey;
    b3.refunded=true;b3.voided=true;couponReturnOnRefund(b3);
    b3.refundAmt=Math.round(((b3.refundAmt||0)+_rfAmt)*100)/100;
    b3.voidedAmt=Math.round(((b3.voidedAmt||0)+_rfAmt)*100)/100;
    if(!Array.isArray(b3.refundPays))b3.refundPays=[];
    if(Array.isArray(b3.comboPays)&&b3.comboPays.length&&_rfChannel>0){
     var _cs3=b3.comboPays.reduce(function(a,cp){
      return a+(cp.amount||0)},0),_cd3=0;
     b3.comboPays.forEach(function(cp,ci){
      var _a3=ci===b3.comboPays.length-1
       ?Math.round((_rfChannel-_cd3)*100)/100
       :(_cs3>0?Math.round(_rfChannel*(cp.amount||0)/_cs3*100)/100:0);
      _cd3=Math.round((_cd3+_a3)*100)/100;
      if(_a3>0)b3.refundPays.push({method:cp.method,amount:_a3})})}
    else if(_rfChannel>0)
     b3.refundPays.push({method:b3.method||"现金",amount:_rfChannel});
    if(_rfCalc.refundBal>0)
     b3.refundPays.push({method:"会员余额",amount:_rfCalc.refundBal});
    if(_rfCalc.refundDeposit>0){
     b3.refundPays.push({method:"押金",amount:_rfCalc.refundDeposit});
     b3._rbDep=Math.round(((b3._rbDep||0)
      +_rfCalc.refundDeposit)*100)/100;
     depositLedgerAdd("退押金",_rfCalc.refundDeposit,
      b3.depositMethod||"现金",b3.depositTradeNo||"","已退",
      {billId:b3.id,tableId:b3.tableId||"",table:b3.label||""},
      "整单退款退押金抵扣部分")}
    if(_rfCalc.refundPrepaid>0){
     b3.refundPays.push({method:"预付抵扣",
      amount:_rfCalc.refundPrepaid});
     b3._rbPrepaid=Math.round(((b3._rbPrepaid||0)
      +_rfCalc.refundPrepaid)*100)/100;
     var _pa3=b3.prepaidAcctId?prepaidAcctById(b3.prepaidAcctId):null;
     if(_pa3){_pa3.balance=Math.round(
       ((+_pa3.balance||0)+_rfCalc.refundPrepaid)*100)/100;
      prepaidLedgerAdd("退款退预付",_pa3,_rfCalc.refundPrepaid,
       "预付抵扣","","已退",b3.id,"整单退款退回预付款账户")}
     else b3.prepaidRestorePending=Math.round(
      ((b3.prepaidRestorePending||0)+_rfCalc.refundPrepaid)*100)/100}
    b3.paid=0;b3.subtotal=0;b3._u=Date.now();
    invoiceRed(b3,null,"整单退款红冲");
    billStockRestore(b3,null,"退款回库");billMemberRollback(b3,1,"整单退款");
    save();billDetail(b3);
    toast("已原路退款 "+money(_rfChannel)+" 到客人账户"
     +(_rfCalc.refundBal>0?"，退会员余额 "+money(_rfCalc.refundBal):""))})
    .catch(function(e){b3._refunding=false;b3._refundSupAuthed=false;
     if(e&&e.pending){b3._refundPending=true;save();
      toast("退款待确认，没退单："+(e.message||e)
       +"。稍后再点退款用同一退款单号查确认，不要现金另退")}
     else toast("退款失败："+(e.message||e))});
   break}
 case "bill-reverse-code":{
   var _selPhone=(($("#bra-phone")||{}).value)||"";
    var _rr=smsCodeSend("reverse:"+id,billReverseAuthPhone(_selPhone),"反结账授权验证码");
    if(_rr.ok||_rr.pending)log("反结账验证码发送",id+" "+maskPhone(billReverseAuthPhone(_selPhone)));
   toast(_rr.msg);break}
 case "bill-reverse-auth-do":{var bra=S.bills.filter(function(x){return x.id===id})[0];
   if(!bra)break;
   var _mgr=(($("#bra-mgr")||{}).value||"").trim();
   var _code2=(($("#bra-code")||{}).value||"").trim();
   var _mgrSet=(S.checkoutCfg||{}).managerCode||"";
   if(_code2){var _ck2=smsCodeCheck("reverse:"+id,_code2);
    if(!_ck2.ok){toast(_ck2.msg);break}}
   else if(_mgrSet){
    if(_mgr!==_mgrSet){toast("店长授权码不对，或发短信验证码授权");break}}
   else if(!isBossRole()){
    toast("还没设店长授权码，也没用验证码，不能反结账。先在结账参数设店长授权码");break}
   bra._reverseAuthed=true;
   log("反结账授权",bra.id+" "+(_code2?("短信验证码 "+maskPhone((($("#bra-phone")||{}).value)||"")):"店长授权码"));
   closeModal();
   var _rb=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb){_rb=document.createElement("button");_rb.setAttribute("data-act","bill-reverse");
    _rb.setAttribute("data-id",id);_rb.style.display="none";document.body.appendChild(_rb)}
   _rb.click();
   break}
 case "bill-reverse-reason-pick":{var _ta=$("#brr-reason");if(_ta)_ta.value=el.getAttribute("data-r");break}
 case "bill-reverse-reason-do":{var brb=S.bills.filter(function(x){return x.id===id})[0];
   if(!brb)break;
   var _reason=(($("#brr-reason")||{}).value||"").trim();
   if(!_reason){toast("先写反结账原因");break}
   brb._reverseReason=_reason;closeModal();
   var _rb2=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb2){_rb2=document.createElement("button");_rb2.setAttribute("data-act","bill-reverse");
    _rb2.setAttribute("data-id",id);_rb2.style.display="none";document.body.appendChild(_rb2)}
   _rb2.click();
   break}
 case "bill-reverse-table-pick":{var brp=S.bills.filter(function(x){return x.id===id})[0];
   if(!brp)break;
   brp._reverseTableId=el.getAttribute("data-t");closeModal();
   var _rb3=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb3){_rb3=document.createElement("button");_rb3.setAttribute("data-act","bill-reverse");
    _rb3.setAttribute("data-id",id);_rb3.style.display="none";document.body.appendChild(_rb3)}
   _rb3.click();
   break}
 case "bill-reverse":{var b3=S.bills.filter(function(x){return x.id===id})[0];
   if(!b3)break;
   if(!b3._reverseReason){billReverseReasonModal(b3);break}
   if(!b3._reverseAuthed){billReverseAuthModal(b3);break}
   if(b3.refunded||b3.voided){toast("已退款/退单账单不能反结账");break}
   if(b3.payTradeNo){toast("真支付账单不能直接反结账，先退款原路退回再处理");break}
   if(invoiceNetForBill(b3.id)>0.005){toast("这单已开票，先在账单里红冲发票再反结账");break}
   if(isDayLocked(billBizDate(b3))&&!isBossRole()){toast(billBizDate(b3)+" 已日结锁定，反结账改账要老板权限");break}
   /* 堂食单回桌台(free/paid 都可恢复), 只有快餐单回快餐购物车;
      原桌被新单占用时明确选桌, 不 silently 转快餐丢桌台关联 */
   var _isFast=b3.ctx==="fast",target=null;
   if(!_isFast){
    var _orig=(b3._reverseTableId?S.tables.filter(function(x){return x.id===b3._reverseTableId})[0]:null)
     ||(b3.tableId?S.tables.filter(function(x){return x.id===b3.tableId})[0]:null)
     ||S.tables.filter(function(x){return x.name===b3.label})[0];
    if(_orig&&(_orig.status==="free"||_orig.status==="paid"
     ||(_orig.status==="busy"&&!(_orig.order||[]).length)))target=_orig;
    else{billReversePickTableModal(b3);break}}
   else if(S.fastCart.length){toast("快餐购物车有未结订单，先处理再反结账");break}
   b3._reverseAuthed=false;delete b3._reverseTableId;
   if(target){target.status="busy";target.order=b3.items.filter(function(i){return i.status!=="returned"});
    target._reverseCount=(b3.reverseCount||0)+1;
    target.people=b3.people||2;target.memberId=b3.memberId||(billMemberOf(b3)?billMemberOf(b3).id:"");target.memberOwners=Array.isArray(b3.memberOwners)?b3.memberOwners:[];target.deposit=b3.split?(b3.depositUsed||0):(b3.deposit||0);target.openedAt=nowT();target.openedAtISO=new Date().toISOString();target.paidAt="";target.autoClearAt=0;target.prebillAt="";target.prebillSig="";curTable=target.id;view="biz"}
   else{S.fastCart=b3.items.filter(function(i){return i.status!=="returned"});S._fastReverseCount=(b3.reverseCount||0)+1;view="fast"}
   couponReturnOnRefund(b3);
   billStockRestore(b3,null,"反结账回库");billMemberRollback(b3,1,"反结账");
   (target?target.order:S.fastCart).forEach(function(i){delete i._stkMoves});
   if(b3.depositRefund>0)depositLedgerAdd("收押金",b3.depositRefund,
    b3.depositMethod||"现金",b3.depositTradeNo||"","已收",
    {billId:b3.id,tableId:target?target.id:(b3.tableId||""),table:target?target.name:(b3.label||"")},
    "反结账收回退押金");
   if(b3.depositUsed>0)depositLedgerAdd("押金转桌",b3.depositUsed,
    b3.depositMethod||"现金",b3.depositTradeNo||"","待抵扣",
    {billId:b3.id,tableId:target?target.id:(b3.tableId||""),table:target?target.name:(b3.label||"")},
    "反结账押金恢复待抵扣");
   if(target){target.depositMethod=b3.depositMethod||target.depositMethod||"现金";
    target.depositTradeNo=b3.depositTradeNo||target.depositTradeNo||""}
   S.bills.splice(S.bills.indexOf(b3),1);log("反结账",b3.id+" "+b3.label+(target&&target.name!==b3.label?" 恢复到 "+target.name:"")+" 原因："+(b3._reverseReason||""));
   render();toast(target?("已反结账，订单恢复到 "+target.name+"，可重新结账"):"已反结账，订单恢复，可重新结账");break}
 }
}
/* 巨型事件分发拆分：支付模块动作（原 switch 内 pay- 分支原样搬出） */
function handlePayAct(act,el,id){
 switch(act){
 case "pay-method":co.method=el.getAttribute("data-p");
   $$("#co-pays .btn").forEach(function(b){b.classList.toggle("pri",b===el)});
    coPayNoteUpdate();coRecalc();break;
 case "pay-add":{var pn=el.getAttribute("data-name");
   if(payListEnsure().some(function(x){return x.name===pn})){toast("已有「"+pn+"」，在上面启用就行");break}
   S.settings.payList.push({name:pn,on:true});payListSyncFlags();save();render();
   toast("已新增支付方式："+pn+"，结账页能选了");break}
 case "pay-add-custom":{var cn=(($("#pay-custom-name")||{}).value||"").trim();
   if(!cn){toast("先填支付方式名称");break}
   if(payListEnsure().some(function(x){return x.name===cn})){toast("已有「"+cn+"」");break}
   S.settings.payList.push({name:cn,on:true});payListSyncFlags();save();render();
   toast("已新增支付方式："+cn+"，结账页能选了");break}
 case "pay-up":case "pay-down":{var pi=parseInt(el.getAttribute("data-i"),10),
   pj=act==="pay-up"?pi-1:pi+1,L9=payListEnsure();
   if(pj<0||pj>=L9.length)break;
   var tmp9=L9[pi];L9[pi]=L9[pj];L9[pj]=tmp9;save();render();break}
 case "pay-edit":{var ei=parseInt(el.getAttribute("data-i"),10),ex=payListEnsure()[ei];
   if(!ex)break;
   showModal('<h2>编辑支付方式</h2><label class="f"><span>名称</span>'
    +'<input id="pay-edit-name" value="'+esc(ex.name)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn red" data-act="pay-del" data-i="'+ei+'">删除</button>'
    +'<button class="btn pri big" data-act="pay-edit-save" data-i="'+ei+'">保存</button></div>');
   break}
 case "pay-edit-save":{var si=parseInt(el.getAttribute("data-i"),10),
   sn=(($("#pay-edit-name")||{}).value||"").trim(),sx=payListEnsure()[si];
   if(!sx||!sn){toast("名称不能为空");break}
   if(payListEnsure().some(function(x,j){return j!==si&&x.name===sn})){toast("已有「"+sn+"」");break}
   sx.name=sn;payListSyncFlags();save();closeModal();render();
   toast("支付方式已改名为："+sn);break}
 case "pay-del":{var di=parseInt(el.getAttribute("data-i"),10),dx=payListEnsure()[di];
   if(!dx)break;S.settings.payList.splice(di,1);payListSyncFlags();save();closeModal();render();
   toast("已删除支付方式："+dx.name);break}
 case "pay-save":payListSyncFlags();
   S.settings.tableware=$("#sys-tableware").checked;
    S.settings.tablewarePrice=parseFloat($("#sys-tableware-price").value)||0;
    render();toast("支付设置已保存"+(S.settings.tableware?"，餐具 "+money(S.settings.tablewarePrice)+"/人":""));break;
 case "pay-gateway-save":{if(!payAdminOk()){toast("支付设置仅老板/店长可改");break}var pg=ensurePayCfg();
   var _pgCand=payCfgCandidate({enabled:$("#pg-enabled").checked,
    mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value,
    rate:$("#pg-rate").value.trim()||"3.8"});
   var _pgVal=payCfgValidate(_pgCand);
   if(!_pgVal.ok){toast(_pgVal.msg+"，正式配置没改");break}
   var _pgOld=(pg.enabled?"开通":"关闭")+" "+pg.mode+" 商户号 "
    +(pg.mchId||"未填")+" 接口 "+(pg.apiUrl||"未填")+" 签名 "+pg.signType;
   pg.enabled=_pgCand.enabled;pg.mode=_pgCand.mode;pg.apiUrl=_pgCand.apiUrl;
   pg.mchId=_pgCand.mchId;pg.secret=_pgCand.secret;
   pg.signType=_pgCand.signType;pg.rate=_pgCand.rate;
   log("真支付设置",_pgOld+" → "+(pg.enabled?"开通":"关闭")+" "+pg.mode
    +" 商户号 "+(pg.mchId||"未填")+" 接口 "+(pg.apiUrl||"未填")
    +" 签名 "+pg.signType+($("#pg-secret").value.trim()?" 密钥已更新":"")
    +(_pgVal.warn?"（"+_pgVal.warn+"）":""));
   save();render();
   toast(pg.enabled?(payReady()?"真支付已开通，结账扫付款码到账才结账"
     :"真支付还没配全："+(pg.mode==="cloud"?"云端模式要先云端登录":"填接口地址和商户号"))
    :"真支付已关闭，微信/支付宝按线下已收款记账");break}
 case "pay-recon-run":{var _prt=(($("#pay-recon-text")||{}).value||"").trim();
   if(!_prt){toast("先导入平台账单 CSV，或把账单内容粘贴到框里再对账");break}
   var _prr=payReconcileCsv(_prt);
   if(!_prr.ok){toast("对账没跑成："+_prr.error);break}
   render();toast("平台对账完成：账单 "+_prr.total+" 笔，对上 "+_prr.matched
    +" 笔，差异 "+_prr.diffCount+" 笔"+(_prr.diffCount?"，看下方差异清单":""));break}
 case "pay-gateway-test":{if(!payAdminOk()){toast("支付设置仅老板/店长可改");break}var pgm=$("#pg-msg");
   /* 测试只用候选配置, 不改正式收款主体(旧逻辑直接改 pg2,
      没保存也换了商户号/密钥且无审计日志) */
   var pg2=payCfgCandidate({enabled:true,mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value});
   var _pgVal2=payCfgValidate(pg2);
   if(!_pgVal2.ok){if(pgm)pgm.textContent=_pgVal2.msg;toast(_pgVal2.msg);break}
   if(pgm)pgm.textContent="正在测试接口…";
   payReq("/query",{mchId:pg2.mchId,outTradeNo:"TEST"+Date.now(),tradeNo:""},pg2)
   .then(function(d){var msg="接口能连通，返回 status="+(d.status||d.tradeStatus||"（无）")
      +"。保存设置并打开开通后即可真收款。";
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)})
   .catch(function(e){var msg="接口测试没通："+(e.message||e);
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)});
   break}
 case "pay-auth-submit":{var ac=$("#co-auth-code");
   payCreate(ac?ac.value.trim():"");break}
 case "pay-qr-create":payCreate("");break;
 case "pay-query-now":
   if(co&&co._payOrder){co._payOrder.deadline=Date.now()+60000;
    payPanelStatus("正在查询付款状态…");payPoll(true)}
   else payPanelStatus("还没下单，先扫客人付款码或生成收款码",true);
   break;
 case "prepaid-acct-add":{
   var ppName=(($("#pp-name")||{}).value||"").trim();
   var ppPhone=(($("#pp-phone")||{}).value||"").trim();
   var ppAmt=Math.round((parseFloat(($("#pp-amount")||{}).value)||0)*100)/100;
   var ppMethod=($("#pp-method")||{}).value||"现金";
   var ppTrade=(($("#pp-trade")||{}).value||"").trim();
   if(!ppName){toast("填客户姓名");break}
   if(!(ppAmt>0)){toast("填预付金额");break}
   var ppAcct=prepaidAccounts().filter(function(a){
    return ppPhone&&a.phone===ppPhone&&(!a.status||a.status==="正常")})[0];
   if(!ppAcct){ppAcct={id:uid("ppa"),name:ppName,phone:ppPhone,
     balance:0,status:"正常",memberId:"",createdAt:today()+" "+nowT()};
    prepaidAccounts().unshift(ppAcct)}
   ppAcct.name=ppName;ppAcct.method=ppMethod;ppAcct.tradeNo=ppTrade;
   ppAcct.balance=Math.round(((+ppAcct.balance||0)+ppAmt)*100)/100;
   prepaidLedgerAdd("收预付",ppAcct,ppAmt,ppMethod,ppTrade,"已收","",
    "预付款收款");
   log("收预付款",ppName+" "+money(ppAmt)+" "+ppMethod);
   save();render();
   toast(ppName+" 预付款已收 "+money(ppAmt)+"，余额 "+money(ppAcct.balance));
   break}
 case "prepaid-acct-refund":{
   var prAcct=prepaidAcctById(id);if(!prAcct)break;
   showModal("<h2>退预付 · "+esc(prAcct.name)+"</h2>"
    +'<p class="muted">余额 '+money(prAcct.balance||0)
    +(prAcct.method?" · 原收款 "+esc(prAcct.method):"")
    +(prAcct.tradeNo?" · 交易号 "+esc(prAcct.tradeNo):"")+"</p>"
    +'<label class="f"><span>退款金额（元）</span>'
    +'<input id="pp-refund-amt" type="number" min="0" step="0.01" value="'
    +(prAcct.balance||0)+'"></label>'
    +'<label class="f"><span>退款方式</span><select id="pp-refund-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(prAcct.method||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="pp-refund-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="prepaid-acct-refund-do" data-id="'
    +esc(prAcct.id)+'">确认退预付</button></div>');
   break}
 case "prepaid-acct-refund-do":{
   var prA=prepaidAcctById(id);if(!prA)break;
   var prAmt=Math.round((parseFloat(($("#pp-refund-amt")||{}).value)||0)*100)/100;
   var prMethod=($("#pp-refund-method")||{}).value||"现金";
   var prTrade=(($("#pp-refund-trade")||{}).value||"").trim();
   if(!(prAmt>0)){toast("填退款金额");break}
   if(prAmt>(+prA.balance||0)+0.005){
    toast("退款超过预付余额 "+money(prA.balance||0));break}
   prA.balance=Math.round(((+prA.balance||0)-prAmt)*100)/100;
   prepaidLedgerAdd("退预付",prA,prAmt,prMethod,prTrade,"已退","",
    "预付款退款");
   log("退预付款",prA.name+" "+money(prAmt)+" "+prMethod);
   save();closeModal();render();
   toast(prA.name+" 已退预付 "+money(prAmt)
    +"（"+prMethod+"），余额 "+money(prA.balance));
   break}
 case "pay-panel-cancel":payPanelCancel();break;
 }
}
/* 巨型事件分发拆分：会员模块动作（原 switch 内 member- 分支原样搬出） */
function handleMemberAct(act,el,id){
 switch(act){
 case "member-search":memSearchQ=$("#mem-search").value;memPage=1;
   memLevelF=$("#mem-level-f").value;memCardF=$("#mem-card-f").value;render();
   var ml=document.getElementById("memberList");
   if(ml)ml.scrollIntoView({block:"start"});break;
 case "member-search-clear":memSearchQ="";memLevelF="全部等级";memCardF="全部状态";memPage=1;render();break;
 case "member-page":memPage+=(el.getAttribute("data-v")==="next"?1:-1);render();
   var ml2=document.getElementById("memberList");
   if(ml2)ml2.scrollIntoView({block:"start"});break;
 case "member-add":{ensureMemberCfg();var goRecharge=el.getAttribute("data-v")==="recharge";
   var mn=$("#mb-name").value.trim();
   if(!mn){toast("填姓名");break}
   var mph=$("#mb-phone").value.trim().replace(/[\s\-]/g,"");
   if(mph&&!/^1[3-9]\d{9}$/.test(mph)){toast("手机号不对（要 11 位手机号）");break}
   var cardIn=$("#mb-card").value.trim();
   if(cardIn&&S.members.some(function(m){return m.cardNo===cardIn})){
    toast("这个卡号已被使用");break}
   var dupPhone=mph?S.members.filter(function(m){return m.phone===mph})[0]:null;
   if(dupPhone){toast("手机号已有会员，不能同号再开卡，去会员查询找他");break}
   var nm2={id:uid("m"),name:mn,phone:mph,level:$("#mb-level").value,
    balance:0,points:0,totalSpent:0,
    cardNo:cardIn||newCardNo(),cardStatus:"正常",
    birthday:$("#mb-birthday").value||"",gender:($("#mb-gender")||{}).value||"",cardFee:Math.max(0,parseFloat((($("#mb-cardfee")||{}).value))||0),cardFeeMethod:(($("#mb-paymethod")||{}).value)||"微信",note:(($("#mb-note")||{}).value||"").trim(),
    source:($("#mb-channel")||{}).value||"手动添加",joinedAt:today(),
    storeId:S.currentStoreId||"",coupon:null,coupons:[],
    cardType:($("#mb-cardtype")||{}).value||"个人卡",
    company:(($("#mb-company")||{}).value||"").trim(),
    familyPhones:(($("#mb-family")||{}).value||"").split(/[,，、\s]+/)
     .filter(function(x){return /^1\d{10}$/.test(x)}),
    tags:(($("#mb-tags")||{}).value||"").split(/[,，、]/)
     .map(function(x){return x.trim()}).filter(Boolean),
    invitedByPhone:(($("#mb-inviter")||{}).value||"").trim(),
     commissionPerson:(($("#mb-commission")||{}).value||"").trim()||loginPersonName()||"经理",
     openedBy:loginPersonName()||"",
    address:(($("#mb-address")||{}).value||"").trim(),
     mpGroupId:(($("#mb-mpgroup")||{}).value)||"",cards:[],blacklist:false};
   S.members.unshift(nm2);
   var openAmt=parseFloat(($("#mb-balance")||{}).value)||0;
   if(openAmt>0){var og=rcGiftFor(openAmt,nm2),op=rcPointsFor(nm2,openAmt);
    nm2.balance=Math.round((openAmt+og)*100)/100;
    nm2.giftBalance=og;nm2.points+=op;
    memberLedger(nm2,"储值",openAmt,0,"开卡储值");
    if(og||op)memberLedger(nm2,"储值赠送",og,op,"开卡储值赠送")}
   var addGift=memApplySchemeGift(nm2,"手动开卡");
   mpApplyOpenGift(nm2);
   var openGift2=(S.promos||[]).filter(function(p){
    return p.type==="开卡礼"&&promoActiveNow(p)})[0];
   if(openGift2)mktIssueCoupon(openGift2,nm2,"开卡礼");
   memberLedger(nm2,"开卡",openAmt,0,"提成人 "+nm2.commissionPerson);
   if(nm2.cardFee>0)memberLedger(nm2,"开卡费",nm2.cardFee,0,(nm2.cardFeeMethod||"")+" 提成人 "+nm2.commissionPerson);
    log("开卡",nm2.name+" "+nm2.cardNo+" "+nm2.level+(nm2.cardFee>0?" 开卡费 "+money(nm2.cardFee)+"（"+(nm2.cardFeeMethod||"")+"）":"")+" 提成人 "+nm2.commissionPerson);
    printMemberTicket(nm2,"会员开卡单",openAmt,nm2.giftBalance||0,nm2.points||0,"",nm2.commissionPerson);
   var bindT=(view==="biz"&&curTable)?tableById(curTable):null;
   if(bindT)bindT.memberId=nm2.id;
   if(goRecharge){if(typeof coJoinReturn!=="undefined")coJoinReturn=null;
    closeModal();
    window._rcInlineMemberId=nm2.id;rcMemberId=nm2.id;rcMode="fixed";
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel.members="日常办理";
    view="members";curTable=null;render();
    var _rchEl=document.getElementById("memberRecharge");
    if(_rchEl){_rchEl.style.display="";_rchEl.scrollIntoView({block:"start"})}
    try{rcRefresh()}catch(e){}
    toast("会员已开卡："+nm2.name+" · 卡号 "+nm2.cardNo+"，在储值界面充值");break}
   if(typeof coJoinReturn!=="undefined"&&coJoinReturn){
    coJoinRestore(nm2.id);
    toast("会员已开卡："+nm2.name+" · "+nm2.level+" · 卡号 "+nm2.cardNo
     +" · 已选本单会员");break}
   render();
   showModal("<h2>办会员成功</h2>"
    +'<p style="font-size:17px"><b>'+esc(nm2.name)+'</b> · '+esc(nm2.level)
    +' · 卡号 '+esc(nm2.cardNo)+(bindT?" · 已绑定 "+esc(bindT.name):"")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">完成</button>'
    +'<button class="btn pri big" data-act="member-recharge" data-id="'+nm2.id+'">去储值</button></div>');
   toast("会员已开卡："+nm2.name+" · "+nm2.level+" · 卡号 "+nm2.cardNo
    +(bindT?" · 已绑定 "+bindT.name:""));break}
 case "member-detail":memDetailTx="全部";showMemberDetail(id);break;
 case "member-detail-save":{var mds=memberById(id);if(!mds)break;
   var _mdPhone=$("#md-phone").value.trim().replace(/[\s\-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
   if(_mdPhone&&!/^1[3-9]\d{9}$/.test(_mdPhone)){toast("手机号不对（要 11 位手机号）");break}
   if(_mdPhone&&S.members.some(function(m){return m.id!==mds.id&&m.phone===_mdPhone})){
    toast("这个手机号已有其他会员，不能同号");break}
   mds.name=$("#md-name").value.trim()||mds.name;
   mds.phone=_mdPhone;
   if($("#md-gender"))mds.gender=$("#md-gender").value;
   if($("#md-birthday").value)mds.birthday=$("#md-birthday").value;
   mds.level=$("#md-level").value;
   if($("#md-mpgroup"))mds.mpGroupId=$("#md-mpgroup").value;
   if($("#md-tags"))mds.tags=$("#md-tags").value.split(/[,，、]/)
    .map(function(x){return x.trim()}).filter(Boolean);
   if($("#md-cardtype"))mds.cardType=$("#md-cardtype").value;
   if($("#md-company"))mds.company=$("#md-company").value.trim();
   if($("#md-family"))mds.familyPhones=$("#md-family").value.split(/[,，、\s]+/)
    .filter(function(x){return /^1\d{10}$/.test(x)});
   if($("#md-black-reason"))mds.blackReason=$("#md-black-reason").value.trim();
   if($("#md-address"))mds.address=$("#md-address").value.trim();
   if($("#md-note"))mds.note=$("#md-note").value.trim();
   closeModal();render();toast("会员资料已保存");break}
 case "member-blacklist":{var mbk=memberById(id);if(!mbk)break;
   mbk.blacklist=el.getAttribute("data-v")==="1";
   if(mbk.blacklist&&$("#md-black-reason"))
    mbk.blackReason=$("#md-black-reason").value.trim();
   memberLedger(mbk,"黑名单",0,0,mbk.blacklist
    ?"加入黑名单"+(mbk.blackReason?"："+mbk.blackReason:""):"移出黑名单");
   log("会员黑名单",mbk.name+(mbk.blacklist?" 加入":" 移出"));
   closeModal();render();
   toast(mbk.name+(mbk.blacklist?" 已加入黑名单，结账拦截":" 已移出黑名单"));break}
 case "member-del":{var mdel=memberById(id);if(!mdel)break;
   var _delBlock=memberDeleteBlock(mdel);
   if(_delBlock){showModal("<h2>不能删除会员 "+esc(mdel.name)+"</h2><p>"+esc(_delBlock)
    +"。清完再删。</p>"
    +'<div class="foot"><button class="btn" data-act="close">知道了</button></div>');break}
   showModal("<h2>删除会员 "+esc(mdel.name)+"？</h2><p>积分 "+mdel.points
    +" 将一并删除，不能恢复。历史账单流水保留备查，同手机号重开卡不会继承。</p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger" data-act="member-del-do" data-id="'+id+'">确认删除</button></div>');break}
 case "member-del-do":{var mdd=memberById(id);
   var _delBlock2=memberDeleteBlock(mdd);
   if(_delBlock2){toast(_delBlock2);break}
   S.members=S.members.filter(function(m){return m.id!==id});
   try{if(window.dscjDb&&window.dscjDb.bigDeleteMember)window.dscjDb.bigDeleteMember(testMode?"pcpos_test_v1":"pcpos_v1",id)}catch(e){}
   log("删除会员",mdd?mdd.name+" "+mdd.phone:"");
   closeModal();render();toast("会员已删除");break}
 case "member-card":{ensureMemberCfg();var mc2=memberById(id);if(!mc2)break;
   showModal("<h2>会员卡 · "+esc(mc2.name)+"</h2>"
    +'<div class="member-card"><div class="mc-store">'+esc(S.store.name)+" · "+esc(mc2.level)+"会员</div>"
    +'<div class="mc-num">'+esc(mc2.cardNo)+"</div>"
    +'<div style="color:rgba(245,241,230,.75)">'+esc(mc2.name)+" · "+esc(mc2.phone||"未绑定手机号")
    +" · "+esc(mc2.cardStatus)+"</div>"
    +'<div class="mc-row"><div><div class="mc-v">'+money(mc2.balance-(mc2.giftBalance||0))+'</div><div class="mc-l">储值余额</div></div>'
    +'<div><div class="mc-v">'+money(mc2.giftBalance||0)+'</div><div class="mc-l">赠送余额</div></div>'
    +'<div><div class="mc-v">'+mc2.points+'</div><div class="mc-l">积分</div></div>'
    +'<div><div class="mc-v">'+money(memberSpentBills(mc2))+'</div><div class="mc-l">累计消费</div></div></div>'
    +'<div style="margin-top:20px;background:#fff;border-radius:16px;padding:12px;width:fit-content">'
    +'<div data-qr="MEMBER:'+esc(mc2.cardNo)+'" data-size="132"></div></div>'
    +'<div class="muted" style="color:rgba(245,241,230,.6);margin-top:10px"></div></div>'
    +'<div class="row" style="margin-top:18px;flex-wrap:wrap">'
    +'<button class="btn" data-act="member-card-bind" data-id="'+id+'">'
    +(mc2.phone?"更换绑定手机号":"绑定手机号")+"</button>"
    +'<button class="btn" data-act="member-card-replace" data-id="'+id+'" data-v="same">补办实体卡</button>'
    +(mc2.cardStatus!=="挂失"&&mc2.cardStatus!=="注销"
      ?'<button class="btn" data-act="member-card-status" data-id="'+id+'" data-s="挂失">挂失</button>':"")
    +(mc2.cardStatus==="挂失"
      ?'<button class="btn pri" data-act="member-card-status" data-id="'+id+'" data-s="正常">解除挂失</button>':"")
    +'<button class="btn" data-act="member-card-replace" data-id="'+id+'" data-v="new">卡遗损补办</button>'
    +'<span class="row" style="gap:6px"><input id="mc-new-cardno" placeholder="指定新卡号（实体卡预印号）" aria-label="指定新卡号" style="width:190px">'
    +'<button class="btn" data-act="member-card-manual" data-id="'+id+'">按指定卡号补办</button></span>'
    +(mc2.cardStatus!=="冻结"&&mc2.cardStatus!=="注销"
      ?'<button class="btn" data-act="member-card-status" data-id="'+id+'" data-s="冻结">冻结</button>':"")
    +(mc2.cardStatus==="冻结"
      ?'<button class="btn pri" data-act="member-card-status" data-id="'+id+'" data-s="正常">解冻</button>':"")
    +(mc2.cardStatus!=="注销"
      ?'<button class="btn danger" data-act="member-card-status" data-id="'+id+'" data-s="注销">注销</button>'
      :'<button class="btn pri" data-act="member-card-status" data-id="'+id+'" data-s="正常">恢复会员卡</button>')
    +'<button class="btn" data-act="member-balance-adjust" data-id="'+id+'">调整储值金额</button>'
    +'<button class="btn" data-act="member-pass" data-id="'+id+'">会员密码</button>'
    +'<button class="btn teal" data-act="print-now">打印会员卡</button></div>'
    +''
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   renderQrs();break}
 case "member-pass":{var mpw=memberById(id);if(!mpw)break;
   showModal("<h2>会员密码 · "+esc(mpw.name)+"</h2>"
    +'<p class="muted">'+(mpw.payPassHash?"已设会员密码。改密码：输原密码，或发短信验证码到绑定手机号验证。"
      :"还没设会员密码。设6位数字密码，可用短信验证码验证本人。")
    +(mpw.phone?" 绑定手机 "+esc(maskPhone(mpw.phone)):" 未绑定手机号，先绑手机号才能收验证码")+"</p>"
    +(mpw.payPassHash?'<label class="f"><span>原密码</span><input id="mpw-old" type="password" inputmode="numeric" autocomplete="off"></label>':"")
    +'<div class="row"><input id="mpw-code" class="grow" inputmode="numeric" placeholder="短信验证码" aria-label="短信验证码">'
    +'<button class="btn" data-act="member-pass-code" data-id="'+id+'">发送验证码</button></div>'
    +'<label class="f"><span>新密码（6位数字）</span><input id="mpw-new" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>'
    +'<label class="f"><span>再输一次新密码</span><input id="mpw-new2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-pass-do" data-id="'+id+'">保存会员密码</button></div>');
   break}
 case "member-pass-code":{var mpc=memberById(id);if(!mpc)break;
   var _r=smsCodeSend("memberpass:"+id,mpc.phone,"修改会员密码验证码");
   toast(_r.msg);break}
 case "member-pass-do":{var mpd=memberById(id);if(!mpd)break;
   var _new=($ ("#mpw-new")||{}).value||"",_new2=($("#mpw-new2")||{}).value||"";
   if(!/^\d{6}$/.test(_new)){toast("新密码要6位数字");break}
   if(_new!==_new2){toast("两次新密码不一样");break}
   var _code=(($("#mpw-code")||{}).value||"").trim();
   var _old=(($("#mpw-old")||{}).value||"").trim();
   if(_code){var _ck=smsCodeCheck("memberpass:"+id,_code);
    if(!_ck.ok){toast(_ck.msg);break}}
   else if(mpd.payPassHash){
    if(!passVerify("member:"+id+":"+_old,mpd.payPassHash)){
     toast("原密码不对，或发短信验证码验证");break}}
   mpd.payPassHash=passHash("member:"+id+":"+_new);
   memberLedger(mpd,"会员密码",0,0,_code?"短信验证码验证后修改会员密码":"修改会员密码");
   log("修改会员密码",mpd.name+" "+mpd.cardNo);
   save();closeModal();render();toast(mpd.name+" 会员密码已保存");break}
 case "member-card-status":{var mcs=memberById(id);
   mcs.cardStatus=el.getAttribute("data-s");
   memberLedger(mcs,"会员卡",0,0,"卡状态改为"+mcs.cardStatus);
   closeModal();render();
   toast(mcs.cardStatus==="正常"?mcs.name+" 会员卡已恢复正常"
    :mcs.name+" 会员卡已"+mcs.cardStatus);break}
 case "member-card-bind":{var mcb=memberById(id);if(!mcb)break;
   showModal("<h2>绑定手机号 · "+esc(mcb.name)+"</h2>"
    +'<p class="muted">卡号 '+esc(mcb.cardNo)
    +(mcb.phone?" · 当前绑定 "+esc(maskPhone(mcb.phone)):" · 未绑定手机号")
    +'。一个手机号只能绑定一张会员卡。</p>'
    +'<label class="f"><span style="color:#d92d20;font-weight:700">手机号 *</span>'
    +'<input id="mcb-phone" placeholder="11 位手机号" value="'+esc(mcb.phone||"")+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-card-bind-do" data-id="'+id+'">确认绑定</button></div>');
   break}
 case "member-card-bind-do":{var mbd=memberById(id);if(!mbd)break;
   var newPhone=($("#mcb-phone").value||"").trim().replace(/[\s\-]/g,"")
    .replace(/^\+?86(?=1\d{10}$)/,"");
   if(!/^1[3-9]\d{9}$/.test(newPhone)){toast("手机号不对（要 11 位手机号）");break}
   if(S.members.some(function(m){return m.id!==mbd.id&&m.phone===newPhone})){
    toast("这个手机号已有其他会员卡，不能重复绑定");break}
   var oldPhone=mbd.phone||"";mbd.phone=newPhone;
   memberLedger(mbd,"会员卡",0,0,(oldPhone?"更换绑定手机号 "+oldPhone+" → ":"绑定手机号 ")+newPhone);
   log("会员卡绑定手机号",mbd.name+" "+mbd.cardNo+" "+newPhone);
   closeModal();render();toast(mbd.name+" 已绑定手机号 "+newPhone);break}
 case "member-card-manual":{var mcm=memberById(id);if(!mcm)break;
   var _newNo=(($("#mc-new-cardno")||{}).value||"").trim();
   if(!_newNo){toast("先填指定新卡号，或点「卡遗损补办」自动换号");break}
   if(!/^[A-Za-z0-9-]{4,20}$/.test(_newNo)){toast("新卡号要4-20位字母/数字/连字符");break}
   if(_newNo===String(mcm.cardNo||"")){toast("这就是当前卡号，不用补办");break}
   var _dupNo=S.members.filter(function(m){return m.id!==mcm.id
     &&String(m.cardNo||"").toLowerCase()===_newNo.toLowerCase()})[0];
   if(_dupNo){toast("卡号 "+_newNo+" 已被会员「"+_dupNo.name+"」占用，换一个卡号");break}
   var _oldNo2=mcm.cardNo;mcm.cardNo=_newNo;mcm.cardStatus="正常";
   memberLedger(mcm,"会员卡",0,0,"卡遗损补办（指定卡号）"+_oldNo2+" → "+_newNo+"（旧卡作废）");
   log("卡遗损补办",mcm.name+" "+_oldNo2+" → "+_newNo+"（指定卡号）");
   save();closeModal();render();
   toast("已按指定卡号补办，新卡号 "+_newNo+"，旧卡作废");break}
 case "member-card-replace":
 case "member-card-reissue":{var mcr=memberById(id);if(!mcr)break;
   var sameNo=el.getAttribute("data-v")==="same";
   var oldNo=mcr.cardNo;
   if(!sameNo)mcr.cardNo=newCardNo();
   mcr.cardStatus="正常";
   memberLedger(mcr,"会员卡",0,0,sameNo
    ?"补办实体卡（卡号不变 "+mcr.cardNo+"）"
    :"卡遗损补办 "+oldNo+" → "+mcr.cardNo+"（旧卡作废）");
   log(sameNo?"补办实体卡":"卡遗损补办",mcr.name+" "+oldNo+" → "+mcr.cardNo);
   closeModal();render();
   toast(sameNo?"已补办实体卡，卡号不变 "+mcr.cardNo
    :"已遗损补办，新卡号 "+mcr.cardNo+"，旧卡作废");break}
 case "member-recharge":{ensureMemberCfg();
   var mm=memberById(id);if(!mm){toast("先办会员，办完才能储值");joinMemberModal();break}
   var rp2=rechargePromo(mm);rcMode="fixed";rcMemberId=id;
   window._rcToken=uid("rct");window._rcTokenUsed="";
   showModal("<h2>储值充值</h2>"
    +'<input id="rc-member-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="rc-member-list">'+rcPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(mm.name)+'</span><span>储值余额</span><b>'+money(mm.balance-(mm.giftBalance||0))+"</b>"
    +"<span>赠送余额 "+money(mm.giftBalance||0)+" · 积分 "+mm.points
    +" · "+esc(mm.level)+" · 卡号 "+esc(mm.cardNo)+"</span></div>"
    +(rp2?'<p class="muted">进行中活动「'+esc(rp2.name)+"」：充 "+rp2.amt+" 送 "+rp2.gift
      +"，赠送金额和积分已自动算好，可改。</p>"
      :'<p class="muted">暂无进行中的充值活动，赠送金额和赠送积分可手动填。</p>')
    +'<div class="ba-seg"><button class="on" data-act="rc-mode" data-v="fixed">固定储值</button>'
    +'<button data-act="rc-mode" data-v="custom">自定义储值</button></div>'
    +'<div class="rc-tiers" id="rc-tiers">'+(function(){
     var _rcAmts=Array.from(new Set((S.rechargePacks||[])
      .filter(function(pk){return packOk(pk,mm)}).map(function(pk){return pk.amt})))
      .sort(function(a,b){return a-b});
     window._rcFirstAmt=_rcAmts.length?_rcAmts[0]:500;
     if(!_rcAmts.length)return '<p class="muted">暂无可用储值套餐，用自定义储值</p>';
     return _rcAmts.map(function(v){
      var g=rcGiftFor(v,mm),pt=rcPointsFor(mm,v);
      return '<button class="rc-tier" data-act="rc-tier" data-v="'+v+'"><b>充 '+v+"</b>"
       +"<span>赠送金额 "+g+" · 赠送积分 "+pt+" 分<br>到账 "+(v+g)+"</span></button>"}).join("")})()+"</div>"
    +'<label class="f" id="rc-custom-f" style="display:none"><span>自定义储值金额（元）</span>'
    +'<input id="rc-amt" type="number" min="0" step="0.01" placeholder="填实收储值金额，如 500" value="'+(window._rcFirstAmt||500)+'"></label>'
    +'<div class="cols"><label class="f"><span>赠送金额（元）</span>'
    +'<input id="rc-gift" type="number" min="0" step="0.01" placeholder="赠送金额，可改" value="'+rcGiftFor(window._rcFirstAmt||500,mm)+'"></label>'
    +'<label class="f"><span>赠送积分</span>'
    +'<input id="rc-points" type="number" min="0" step="1" placeholder="赠送积分，可改" value="'+rcPointsFor(mm,window._rcFirstAmt||500)+'"></label>'
    +'<label class="f"><span>收款方式（微信/支付宝扫码）</span><select id="rc-method">'
    +payMethodOptionsHtml()+'</select></label></div>'
    +'<label class="f"><span>助力/推荐人手机号（没有可不填）</span><input id="rc-inviter" placeholder="填推荐人手机号"></label>'
     +commissionFieldHtml("rc-commission",mm.commissionPerson)
    +'<div class="ba-preview" id="rc-preview"></div>'
    +'<p class="muted" id="rc-pay-note"></p>'
    +'<label class="f"><span>微信/支付宝扫码：扫客人付款码（不扫则出示收款码给客人扫）</span>'
    +'<input id="rc-auth" inputmode="numeric" '
    +'placeholder="扫客人微信/支付宝付款码" aria-label="储值付款码"></label>'
    +'<div id="rc-pay-qr" style="text-align:center;margin-top:8px"></div>'
    +'<p id="rc-pay-status" style="font-weight:800"></p>'
    +'<div class="foot"><button class="btn" data-act="member-balance-adjust" data-id="'+id+'">调整储值金额</button>'
    +'<button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-recharge-do" data-id="'+id+'">确认储值</button></div>',true,"mem-pick-modal");
   var rmq=$("#rc-member-q");if(rmq)rmq.addEventListener("input",function(){
    $("#rc-member-list").innerHTML=rcPickHtml(rmq.value)});
   $("#rc-amt").addEventListener("input",function(){rcMode="custom";rcAuto();rcRefresh()});
   ["#rc-gift","#rc-points"].forEach(function(sel){
    $(sel).addEventListener("input",rcRefresh)});
   var rcNote=function(){var el=$("#rc-pay-note");if(!el)return;
    var m=$("#rc-method").value;
    el.innerHTML=isOnlinePayMethod(m)
     ?(payReady()?"微信/支付宝扫码：确认储值后扫客人付款码或出示收款码，<b>到账才入余额</b>。"
       :"微信/支付宝扫码：确认后按<b>线下已收款</b>入账。")
     :""};
   $("#rc-method").addEventListener("change",rcNote);rcNote();
   rcRefresh();break}
 case "member-recharge-do":{ensureMemberCfg();var mm2=memberById(id);if(!mm2){toast("先办会员，办完才能储值");break}
   if(window._rcToken&&window._rcTokenUsed===window._rcToken){
    toast("这笔储值已提交，不要重复点");break}
   if(mm2._recharging){toast("储值处理中，不要重复点");break}
   var _pendExist=rechargePendingList().filter(function(p){
    return p.memberId===mm2.id
     &&["待支付","待查单","已支付未入账"].indexOf(p.status)>=0})[0];
   if(_pendExist){toast("该会员有储值单待查单（"+_pendExist.outTradeNo
     +"），先补单查清，不要新单号重复收款");
    rechargeRecoverPending();break}
   var ramt=parseFloat($("#rc-amt").value)||0;
   if(ramt<=0){toast("填储值金额");break}
   var gift=Math.min(Math.max(0,parseFloat($("#rc-gift").value)||0),
     Math.max(0,rcGiftFor(ramt,mm2)||0)),
    rpts=Math.min(Math.max(0,parseInt($("#rc-points").value,10)||0),
     Math.max(0,rcPointsFor(mm2,ramt)||0)),rp3=rechargePromo(mm2),
    rcMethod=$("#rc-method").value,rcModeSnap=rcMode,
     rcCommission=(($("#rc-commission")||{}).value||"").trim()||mm2.commissionPerson||loginPersonName()||"经理",
     rcInviterPhone=(($("#rc-inviter")||{}).value||"").trim()
      ||mm2.invitedByPhone||"";
   if(window._rcToken)window._rcTokenUsed=window._rcToken;
   mm2._recharging=true;
   var online=isOnlinePayMethod(rcMethod)&&payReady();
   var rcPending={id:uid("rcp"),memberId:mm2.id,memberName:mm2.name,
    outTradeNo:online?("DSCJ"+Date.now().toString(36).toUpperCase()
     +Math.random().toString(36).slice(2,8).toUpperCase()):"",
    ramt:ramt,gift:gift,rpts:rpts,method:rcMethod,modeSnap:rcModeSnap,
    commission:rcCommission,inviterPhone:rcInviterPhone,
    promoId:rp3?rp3.id:"",status:online?"待支付":"已支付未入账",
    createdAt:Date.now()};
   rechargePendingList().unshift(rcPending);
   flushSave();
   var applyRecharge=function(info){
    mm2._recharging=false;
    if(info&&info.amountMismatch){
     rcPending.status="金额异常待核对";flushSave();
     toast("渠道到账金额与储值金额不一致，已冻结待核对，不要重复收款");return}
    var tradeNo=info?(info.tradeNo||""):"";
    if(rcPending.status!=="已入账"){
     rcPending.status="已支付未入账";rcPending.tradeNo=tradeNo;flushSave();
     rechargeApplyPending(rcPending,tradeNo)}
    printMemberTicket(mm2,"会员储值单",ramt,gift,rpts,rcMethod,rcCommission);
    log("会员储值",mm2.name+" 提成人 "+rcCommission+" +"+ramt+(gift?" 赠"+gift:"")+(rpts?" 积分+"+rpts:""));
    window._rcInlineMemberId=null;
    closeModal();render();flushSave();
    toast("储值成功 "+money(ramt)+(gift?"，赠送 "+money(gift):"")
     +(rpts?"，积分 +"+rpts:"")+"，余额 "+money(mm2.balance))};
   if(online){
    var rcStatus=function(msg){var el=$("#rc-pay-status");
     if(el)el.textContent=msg};
    payCollect(ramt,rcMethod,"会员储值 "+mm2.name,
     ($("#rc-auth").value||"").trim(),
     function(d,code){var box=$("#rc-pay-qr");if(!box)return;
      box.innerHTML=(d.codeUrl||d.qrCode)
       ?'<div data-qr="'+esc(d.codeUrl||d.qrCode)+'" data-size="200" '
        +'style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
        +'<p class="muted">客人扫码付款，到账自动入余额</p>'
       :'<img src="'+esc(d.qrImageUrl)+'" alt="储值收款二维码" style="width:200px;border-radius:12px">';
      renderQrs()},
     rcStatus,
     {outTradeNo:rcPending.outTradeNo,
      pending:{memberId:mm2.id,kind:"recharge"}})
    .then(function(info){applyRecharge(info)})
    .catch(function(e){mm2._recharging=false;
     if(e&&e.code==="pay_timeout"){
      rcPending.status="待查单";flushSave();
      rcStatus("储值待查单：单号 "+rcPending.outTradeNo
       +"，先查原单不要重复收款");
      toast("储值待查单，不要重复收款，系统会自动按原单号补单")}
     else if(e&&e.code==="pay_failed"){
      rcPending.status="支付失败";flushSave();
      if(window._rcToken)window._rcTokenUsed="";
      rcStatus("储值收款失败："+(e.message||e));
      toast("储值没收款成功，余额没变："+(e.message||e))}
     else{
      rcPending.status="待查单";flushSave();
      rcStatus("储值结果不确定，已冻结原单号待查单");
      toast("储值结果不确定，不要重复收款，系统会自动补单")}});
   }else applyRecharge(null);
   break}
 case "member-recharge-pick":{ensureMemberCfg();
   if(!S.members.length){toast("先办会员，办完才能储值");joinMemberModal();break}
   var rpb=document.createElement("button");
   rpb.setAttribute("data-act","member-recharge");
   rpb.setAttribute("data-id",S.members[0].id);
   rpb.style.display="none";document.body.appendChild(rpb);
   rpb.click();rpb.remove();break}
 case "member-balance-pick":{ensureMemberCfg();
   if(!S.members.length){toast("先在会员页开卡");break}
   var bpb=document.createElement("button");
   bpb.setAttribute("data-act","member-balance-adjust");
   bpb.setAttribute("data-id",S.members[0].id);
   bpb.style.display="none";document.body.appendChild(bpb);
   bpb.click();bpb.remove();break}
 case "member-balance-adjust":{ensureMemberCfg();
   var mba=memberById(id);if(!mba)break;
   baMode="delta";baMemberId=id;
   showModal("<h2>储值调整</h2>"
    +'<input id="ba-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="ba-pick-list">'+baPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(mba.name)+' · 当前储值余额</span><b>'+money(mba.balance)+"</b>"
    +"<span>"+esc(mba.level)+" · "+esc(maskPhone(mba.phone))+" · 卡号 "+esc(mba.cardNo||"")+"</span></div>"
    +'<div class="ba-seg"><button class="on" data-act="ba-mode" data-v="delta">按增减调整</button>'
    +'<button data-act="ba-mode" data-v="target">直接改成</button></div>'
    +'<label class="f" id="ba-delta-f"><span>增减金额（元，正数增加、负数扣减/退款）</span>'
    +'<input id="ba-amt" type="number" step="0.01" placeholder="如 100 或 -50"></label>'
    +'<label class="f" id="ba-target-f" style="display:none"><span>调整后余额（元）</span>'
    +'<input id="ba-target" type="number" step="0.01" min="0" value="'+mba.balance+'"></label>'
    +'<div class="ba-quick">'+[50,100,500,-50,-100].map(function(v){
      return '<button class="btn" data-act="ba-quick" data-v="'+v+'">'
       +(v>0?"+":"")+v+"</button>"}).join("")
    +'<button class="btn" data-act="ba-zero">清零</button></div>'
    +'<label class="f"><span>调整原因（必填，记入流水）</span>'
    +'<input id="ba-note" placeholder="如 录入错误更正 / 储值退款"></label>'
    +'<label class="f"><span>储值退款选原充值流水（退款必填，按原笔规则核销）</span>'
    +'<select id="ba-refund-ledger">'+baRefundOptionsHtml(mba)+'</select></label>'
    +'<div class="ba-quick">'+["录入错误更正","储值退款","赠送补偿","活动补发"].map(function(r){
      return '<button class="btn" data-act="ba-reason" data-v="'+r+'">'+r+"</button>"}).join("")+"</div>"
    +'<div class="ba-preview" id="ba-preview">调整后余额 '+money(mba.balance)+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-balance-adjust-do" data-id="'+id+'">确认调整</button></div>',true,"mem-pick-modal");
   var baq=$("#ba-q");if(baq)baq.addEventListener("input",function(){
    $("#ba-pick-list").innerHTML=baPickHtml(baq.value)});
   ["#ba-amt","#ba-target"].forEach(function(sel){
    var inp=$(sel);if(inp)inp.addEventListener("input",baRefresh)});
   var _barl=$("#ba-refund-ledger");
   if(_barl)_barl.addEventListener("change",baRefresh);
   break}
 case "member-balance-adjust-do":{ensureMemberCfg();var mbd=memberById(id);if(!mbd)break;
   var bamt=baDelta(mbd);
   if(bamt===null||!bamt){toast("填调整金额");break}
   var baNote=$("#ba-note").value.trim();
   if(!baNote){toast("填调整原因");break}
   var baBefore=mbd.balance,baAfter=baRound(baBefore+bamt),baGiftClaw=0;
   if(bamt<0&&baNote.indexOf("退款")>=0){
    if(baMode==="target"){toast("储值退款用按增减调整，填退本金负数并选原充值流水");break}
    var _rl=(($("#ba-refund-ledger")||{}).value||"");
    if(!_rl){toast("储值退款先选原充值流水，按原笔规则核销");break}
    var _rr=rechargeRefundByLedger(mbd,_rl,-bamt,baNote);
    if(!_rr.ok){toast(_rr.error);break}
    log("储值退款",mbd.name+" "+mbd.phone+" 退本金 "+money(_rr.cash)
     +" 赠送扣回 "+money(_rr.giftClaw)
     +(_rr.grantBal?" 活动奖励回收 "+money(_rr.grantBal):"")
     +"（"+money(baBefore)+" → "+money(mbd.balance)+"）"+baNote);
    closeModal();render();
    toast(mbd.name+" 已退本金 "+money(_rr.cash)
     +(_rr.giftClaw?"，赠送扣回 "+money(_rr.giftClaw):"")
     +"，余额 "+money(mbd.balance));break}
   if(baAfter<0){toast("余额不足，不能扣这么多");break}
   mbd.balance=baAfter;
   if((mbd.giftBalance||0)>mbd.balance)mbd.giftBalance=mbd.balance;
   memberLedger(mbd,"储值调整",baRound(baAfter-baBefore),0,baNote
    +(baGiftClaw>0?" · 退本金 "+money(-bamt)+" 赠送扣回 "+money(baGiftClaw):"")
    +" · "+money(baBefore)+" → "+money(baAfter));
   log("储值调整",mbd.name+" "+mbd.phone+" "+(bamt>0?"+":"")+bamt
    +"（"+money(baBefore)+" → "+money(baAfter)+"）"+baNote);
   closeModal();render();
   toast(mbd.name+" 储值已调整为 "+money(mbd.balance));break}
 case "member-points":{ensureMemberCfg();ensureMarketingCfg();var mm3=memberById(id);if(!mm3)break;
   if(mm3.blacklist||mm3.cardStatus==="注销"||mm3.cardStatus==="冻结"){toast("该会员状态异常，不能兑换");break}
   var exPromo=memberPromoFor(mm3,"积分兑换日");
   var ex=exPromo&&exPromo.amt>0?exPromo.amt:S.memberRules.pointsExchange;
   var exAmt=exPromo&&exPromo.gift>0?exPromo.gift:S.memberRules.pointsExchangeAmt;
   var mr=S.memberRules;
   var types=[];
   if(mr.ptsExBalance!==false)types.push(["balance","兑余额（"+ex+"分="+money(exAmt)+"）"]);
   if(mr.ptsExCoupon!==false)types.push(["coupon","兑优惠券"]);
   if(mr.ptsExDish!==false)types.push(["dish","兑菜品（发兑换券）"]);
   if(mr.ptsExGift!==false)types.push(["gift","兑礼品（可积分+现金）"]);
   if(!types.length){toast("积分兑换都关了，先在积分规则里开启");break}
   var cats={};(S.dishes||[]).filter(function(d){return d.on!==false}).forEach(function(d){
    (cats[d.cat||"其他"]=cats[d.cat||"其他"]||[]).push(d)});
   showModal("<h2>积分兑换 · "+esc(mm3.name)+"</h2>"
    +"<p>当前积分 <b>"+mm3.points+"</b> · 余额 "+money(mm3.balance||0)
    +(mr.ptsExMin?" · 门槛 "+mr.ptsExMin+" 分":"")
    +(mr.ptsExDailyTimes?" · 每日限 "+mr.ptsExDailyTimes+" 次":"")
    +(mr.ptsExDailyPoints?" · 每日限 "+mr.ptsExDailyPoints+" 分":"")+"</p>"
    +'<label class="f"><span>兑换方式</span><select id="px-type" onchange="pxSync()">'
    +types.map(function(t){return '<option value="'+t[0]+'">'+t[1]+"</option>"}).join("")
    +"</select></label>"
    +'<label class="f"><span>数量</span><input id="px-qty" type="number" min="1" value="1"></label>'
    +'<label class="f" id="px-row-coupon"><span>优惠券</span><select id="px-coupon">'
    +((S.coupons||[]).filter(function(c){return c.on}).map(function(c){
      return '<option value="'+c.id+'">'+esc(c.name)+"（库存 "+(c.stock||0)+"）</option>"}).join("")
     ||'<option value="">暂无启用优惠券</option>')
    +"</select></label>"
    +'<label class="f" id="px-row-dish"><span>菜品（按分类）</span><select id="px-dish">'
    +Object.keys(cats).map(function(cat){
      return '<optgroup label="'+esc(cat)+'">'+cats[cat].map(function(d){
       return '<option value="'+d.id+'">'+esc(d.name)+" "+money(d.price)
        +" · "+Math.ceil((d.price||0)*(mr.ptsDishPerYuan||10))+"分</option>"}).join("")+"</optgroup>"}).join("")
    +"</select></label>"
    +'<label class="f" id="px-row-gift"><span>礼品</span><select id="px-gift">'
    +(S.pointsGifts||[]).filter(function(g){return g.on}).map(function(g){
      return '<option value="'+g.id+'">'+esc(g.name)+" · "+g.points+"分"
       +(g.cash?" + "+money(g.cash):"")+"（库存 "+(g.stock||0)
       +(g.perLimit?" · 每人限"+g.perLimit:"")+"）</option>"}).join("")
    +"</select></label>"
    +'<label class="f" id="px-row-pay"><span>加现金收款方式</span><select id="px-pay">'
    +"<option>微信</option><option>支付宝</option><option>现金</option><option>刷卡</option></select>"
    +'<label style="display:flex;gap:8px;align-items:center;margin-top:8px">'
    +'<input type="checkbox" id="px-cash-confirm" style="width:20px;height:20px">'
    +'已收现金补差（礼品加现金时必勾）</label></label>'
    +'<label class="f"><span>备注</span><input id="px-note" placeholder=""></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-points-do" data-id="'+id+'">确认兑换</button></div>');
   pxSync();
   break}
 case "member-points-do":{ensureMemberCfg();ensureMarketingCfg();var mm3=memberById(id);if(!mm3)break;
   var mr=S.memberRules,pxType=($("#px-type")||{}).value||"balance";
   var qty=Math.max(1,parseInt(($("#px-qty")||{}).value,10)||1);
   var note=(($("#px-note")||{}).value||"").trim();
   var todayStr=localToday();
   var todayLed=allMemberLedger().filter(function(x){
    return x.memberId===mm3.id&&String(x.time||"").slice(0,10)===todayStr
     &&["积分兑换","积分兑券","积分兑菜","积分兑礼"].indexOf(x.type)>=0});
   if(mr.ptsExDailyTimes>0&&todayLed.length>=mr.ptsExDailyTimes){
    toast("今日兑换已达 "+mr.ptsExDailyTimes+" 次上限");break}
   var cost=0,label="",cashDue=0;
   var exPromo=memberPromoFor(mm3,"积分兑换日");
   var ex=exPromo&&exPromo.amt>0?exPromo.amt:mr.pointsExchange;
   var exAmt=exPromo&&exPromo.gift>0?exPromo.gift:mr.pointsExchangeAmt;
   var tpl=null,dish=null,gift=null;
   if(pxType==="balance"){
    if(!(ex>0)||!(exAmt>=0)){toast("积分兑换规则没设对，先在会员规则里设置");break}
    cost=ex*qty;label=qty+" 份余额 "+money(exAmt*qty)}
   else if(pxType==="coupon"){
    tpl=(S.coupons||[]).filter(function(c){return c.id===$("#px-coupon").value})[0];
    if(!tpl){toast("选优惠券");break}
    cost=(tpl.pointsCost>0?tpl.pointsCost:ex)*qty;label=qty+" 张「"+tpl.name+"」"}
   else if(pxType==="dish"){
    dish=(S.dishes||[]).filter(function(d){return d.id===$("#px-dish").value})[0];
    if(!dish){toast("选菜品");break}
    cost=Math.ceil((dish.price||0)*(mr.ptsDishPerYuan||10))*qty;
    label=qty+" 份「"+dish.name+"」兑换券"}
   else if(pxType==="gift"){
    gift=(S.pointsGifts||[]).filter(function(g){return g.id===$("#px-gift").value})[0];
    if(!gift){toast("选礼品");break}
    if((gift.stock||0)<qty){toast("礼品库存不足（剩 "+(gift.stock||0)+"）");break}
    var had=((mm3.pointsGiftCounts||{})[gift.id]||0);
    if(gift.perLimit>0&&had+qty>gift.perLimit){
     toast("每人限兑 "+gift.perLimit+"，已兑 "+had);break}
    cost=(gift.points||0)*qty;cashDue=Math.round((gift.cash||0)*qty*100)/100;
    label=qty+" 份礼品「"+gift.name+"」"+(cashDue?" + 现金 "+money(cashDue):"")}
   if(mr.ptsExMin>0&&cost<mr.ptsExMin){toast("未达兑换门槛 "+mr.ptsExMin+" 分");break}
   var todayPts=-todayLed.reduce(function(a,x){return a+(x.points||0)},0);
   if(mr.ptsExDailyPoints>0&&todayPts+cost>mr.ptsExDailyPoints){
    toast("今日兑换积分将超上限 "+mr.ptsExDailyPoints+" 分（已用 "+todayPts+"）");break}
   if((mm3.points||0)<cost){
    toast("积分不足，还差 "+(cost-(mm3.points||0))+" 分（当前 "+mm3.points+" 分）");break}
   if(cashDue>0&&!(($("#px-cash-confirm")||{}).checked)){
    toast("礼品加现金 "+money(cashDue)+"，先收款并勾选已收现金补差");break}
   if(pxType==="coupon"){
    if(couponIssueHeadroom(tpl,mm3)<qty){
     toast("券库存不足或超限领（可兑 "+couponIssueHeadroom(tpl,mm3)
      +" 张），未发券未扣积分");break}
    var _couponIdsBefore={},_ledgerIdsBefore={};
    (mm3.coupons||[]).forEach(function(c){_couponIdsBefore[c.id]=1});
    (S.memberLedger||[]).forEach(function(x){_ledgerIdsBefore[x.id]=1});
    var issued=0;for(var qi=0;qi<qty;qi++)issued+=couponIssueLimited(tpl,[mm3],"积分兑券");
    if(issued<qty){
     /* 事务回滚: 已发券/流水/库存全部撤回, 不免费得券 */
     mm3.coupons=(mm3.coupons||[]).filter(function(c){return _couponIdsBefore[c.id]});
     mm3.coupon=mm3.coupons.filter(function(c){return !c.used})[0]||mm3.coupons[0]||null;
     S.memberLedger=(S.memberLedger||[]).filter(function(x){return _ledgerIdsBefore[x.id]});
     tpl.stock=(tpl.stock||0)+issued;tpl.issued=Math.max(0,(tpl.issued||0)-issued);
     toast("券库存/限领不足，未发券未扣积分");break}}
   mm3.points-=cost;
   if(pxType==="balance"){
    mm3.balance=r2((mm3.balance||0)+exAmt*qty);
    memberLedger(mm3,"积分兑换",exAmt*qty,-cost,
     (exPromo?"「"+exPromo.name+"」":"")+cost+"积分兑换"+money(exAmt*qty)+"余额"
     +(note?" · "+note:""));
    if(exPromo)exPromo.used=(exPromo.used||0)+qty}
   else if(pxType==="coupon"){
    memberLedger(mm3,"积分兑券",0,-cost,label+(note?" · "+note:""))}
   else if(pxType==="dish"){
    for(var di=0;di<qty;di++)issueCouponTo(mm3,{name:dish.name+"兑换券",
     type:"兑换券",amount:dish.price||0,threshold:0,dishId:dish.id,
     dishName:dish.name,days:30},"积分兑菜");
    memberLedger(mm3,"积分兑菜",0,-cost,label+(note?" · "+note:""))}
   else if(pxType==="gift"){
    gift.stock-=qty;
    if(!mm3.pointsGiftCounts)mm3.pointsGiftCounts={};
    mm3.pointsGiftCounts[gift.id]=((mm3.pointsGiftCounts[gift.id]||0)+qty);
    memberLedger(mm3,"积分兑礼",0,-cost,label
     +(cashDue?" · "+($("#px-pay")||{}).value+"收款":"")+(note?" · "+note:""));
    log("积分兑礼",mm3.name+" "+label+(cashDue?" "+($("#px-pay")||{}).value:""))}
   save();closeModal();render();
   toast(mm3.name+" 已用 "+cost+" 积分兑换 "+label);break}
 case "member-points-adjust":{var mpa=memberById(id);
   showModal("<h2>积分增减 · "+esc(mpa.name)+"</h2><p>当前积分 "+mpa.points+"</p>"
    +'<label class="f"><span>增减积分</span><input id="pa-pts" type="number" value="100"></label>'
    +'<label class="f"><span>原因</span><input id="pa-note" placeholder=""></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="member-points-adjust-do" data-id="'+id+'">确认</button></div>');break}
 case "member-points-adjust-do":{var mpd2=memberById(id);
   var ppts=parseInt($("#pa-pts").value,10)||0;
   if(!ppts){toast("填积分");break}
   if(mpd2.points+ppts<0){toast("积分不足");break}
   mpd2.points+=ppts;
   memberLedger(mpd2,"积分调整",0,ppts,$("#pa-note").value.trim());
   closeModal();render();toast("积分已调整为 "+mpd2.points);break}
 case "member-coupons":memberCouponsModal(id);break;
 case "member-coupon-del":{var mdm=memberById(id);
   var mdc=mdm&&(mdm.coupons||[]).filter(function(c){return c.id===el.getAttribute("data-v")})[0];
   if(!mdc){toast("这张券不在了");break}
   showModal("<h2>删除优惠券</h2><p>确认删除「"+esc(mdc.name)+"」？删了不能恢复。</p>"
    +'<div class="foot"><button class="btn" data-act="member-coupons" data-id="'+id+'">取消</button>'
    +'<button class="btn danger big" data-act="member-coupon-del-do" data-id="'+id
    +'" data-v="'+mdc.id+'">确认删除</button></div>');break}
 case "member-coupon-del-do":{var ddm=memberById(id);
   if(ddm){var before=(ddm.coupons||[]).length;
    ddm.coupons=(ddm.coupons||[]).filter(function(c){return c.id!==el.getAttribute("data-v")});
    ddm.coupon=ddm.coupons.filter(function(c){return !c.used})[0]||ddm.coupons[0]||null;
    if(ddm.coupons.length<before){log("删除优惠券",ddm.name);save()}}
   render();memberCouponsModal(id);toast("已删除");break}
 case "member-coupon-issue":{var mim=memberById(id);
   var mit=S.coupons.filter(function(c){return c.id===(($("#mc-tpl")||{}).value||"")})[0];
   var miq=Math.max(1,Math.min(99,parseInt(($("#mc-qty")||{}).value,10)||1));
   if(!mim||!mit){toast("先选优惠券");break}
   var mid2=0;for(var mqi=0;mqi<miq;mqi++)mid2+=couponIssueLimited(mit,[mim],"单独发券");
   render();memberCouponsModal(id);
   toast(mid2?("已发 "+mid2+" 张："+mit.name):"没发出去：超每人限领或库存不足");break}
 case "member-coupon-pack":{var mpm=memberById(id);
   if(!S.mktExtra)S.mktExtra={};
   S.mktExtra.packName=(($("#mc-pack-name")||{}).value||"").trim()||"会员权益包";
   var mpids=[($("#mc-pack1")||{}).value,($("#mc-pack2")||{}).value,($("#mc-pack3")||{}).value].filter(Boolean);
   S.mktExtra.packC1=mpids[0]||"";S.mktExtra.packC2=mpids[1]||"";S.mktExtra.packC3=mpids[2]||"";
   var mpt=mpids.map(function(x){return S.coupons.filter(function(c){return c.id===x})[0]}).filter(Boolean);
   if(!mpm||!mpt.length){toast("选包内券");break}
   var mpn=0;mpt.forEach(function(t){mpn+=couponIssueLimited(t,[mpm],S.mktExtra.packName)});
   log("券包发放",S.mktExtra.packName+" "+mpm.name+" "+mpn+"张");
   render();memberCouponsModal(id);
   toast(mpn?(S.mktExtra.packName+" 已发 "+mpn+" 张"):"没发出去：超每人限领或库存不足");break}
 case "member-coupon-one":{var mco=memberById(id);
   var mcoTpls=S.coupons.filter(function(c){return c.on});
   showModal("<h2>发优惠券 · "+esc(mco.name)+"</h2>"
    +(mcoTpls.length?'<label class="f"><span>选择优惠券</span><select id="co1-tpl">'
      +mcoTpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
       +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("")+"</select></label>"
      :'<p class="muted">暂无已启用的优惠券（已关闭的模板不能发，先去营销活动启用）</p>')
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(mcoTpls.length?'<button class="btn pri" data-act="member-coupon-one-do" data-id="'+id+'">发给这位会员</button>':"")
    +"</div>");break}
 case "member-coupon-one-do":{var mcod=memberById(id);
   var tpl=S.coupons.filter(function(c){return c.id===(($("#co1-tpl")||{}).value||"")})[0];
   if(!mcod||!tpl){toast("先选会员和优惠券");break}
   if(!tpl.on){toast("这张券模板已关闭，不能发，先启用再发");break}
   if(!couponIssueLimited(tpl,[mcod],"单独发券")){
    toast("没发出去：超每人限领或模板库存不足");break}
   closeModal();render();toast("已给 "+mcod.name+" 发券："+tpl.name);break}
 case "member-batch-coupon":{ensureMemberCfg();
   var bcTpls=S.coupons.filter(function(c){return c.on});
   showModal("<h2>批量发券</h2>"
    +(bcTpls.length?'<label class="f"><span>选择优惠券</span><select id="bc-tpl">'
      +bcTpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
       +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("")+"</select></label>"
      +'<label class="f"><span>发给谁</span><select id="bc-target"><option>全部会员</option>'
      +memberLevelsSorted().map(function(l){return "<option>"+esc(l.name)+"</option>"}).join("")
      +"</select></label>"
      :'<p class="muted">暂无已启用的优惠券（已关闭的模板不能发，先去营销活动启用）</p>')
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(bcTpls.length?'<button class="btn pri big" data-act="member-batch-coupon-do">确认发券</button>':"")
    +"</div>");break}
 case "member-batch-coupon-do":{var btpl=S.coupons.filter(function(c){
    return c.id===$("#bc-tpl").value})[0];
   if(!btpl||!btpl.on){toast("这张券模板已关闭，不能发，先启用再发");break}
   var btargets=applicableMembers($("#bc-target").value);
   var bDone=couponIssueLimited(btpl,btargets,"批量发券");
   log("批量发券",btpl.name+" "+bDone+"人");
   closeModal();render();toast(bDone?"已给 "+bDone+" 位会员发券："+btpl.name
    +(bDone<btargets.length?"，其余超每人限领或库存不足":"")
    :"没发出去：都超每人限领或库存不足");break}
 case "member-price-save":{var pn3=0,pchg=[];
   window._mpChanged={};
   S.dishes.forEach(function(d){var inp=$("#mprice-"+d.id);
    if(inp){var nv=Math.max(0,parseFloat(inp.value)||0);
     if(nv!==d.member){pchg.push(d.name+" "+money(d.member)+"→"+money(nv));
      window._mpChanged[d.id]=1}
     d.member=nv;pn3++}});
   window._mpMsg=pchg.length
    ?"已保存：改了 "+pchg.length+" 道（"+pchg.slice(0,12).join("、")
     +(pchg.length>12?" 等":"")+"），红字行就是改过的。"
    :"已保存：这次没有改动，会员价和原来一样。";
   log("会员价设置","改 "+pchg.length+" 道");save();render();
   revealId("memberPrice");toast(window._mpMsg);break}
 case "member-price-batch":{var cat=$("#mp-cat").value;
   var rate=(parseFloat($("#mp-rate").value)||10)/10, bn=0,bchg=[];
   window._mpChanged={};
   S.dishes.forEach(function(d){if(cat==="全部"||d.cat===cat){
    var nv=Math.round(d.price*rate*10)/10;bn++;
    if(nv!==d.member){bchg.push(d.name+" "+money(d.member)+"→"+money(nv));
     window._mpChanged[d.id]=1}
    d.member=nv}});
   window._mpMsg=!bn
    ?"没生成："+cat+" 分类里没有菜。"
    :bchg.length
     ?"已生成并保存："+cat+" 共 "+bn+" 道，按 "+(rate*10)+" 折改了 "
      +bchg.length+" 道（"+bchg.slice(0,12).join("、")
      +(bchg.length>12?" 等":"")+"），红字行就是改过的。"
     :"已生成："+cat+" 共 "+bn+" 道按 "+(rate*10)
      +" 折算完和原来一样，没有变化。";
   log("会员价批量生成",window._mpMsg);save();render();
   revealId("memberPrice");toast(window._mpMsg);break}
 case "member-sms-one":{var mso=memberById(id);
   showModal("<h2>发短信 · "+esc(mso.name)+"</h2><p class='muted'>"+esc(maskPhone(mso.phone))
    +" · "+esc(mso.level)+" · 积分 "+mso.points+" · 余额 "+money(mso.balance)+"</p>"
    +'<label class="f"><span>短信内容（{姓名} {店名} {积分} {余额} 自动替换）</span>'
    +'<textarea id="sms-one-text" rows="3">{姓名} {店名} 会员活动，积分{积分}，余额{余额}</textarea></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="member-sms-one-do" data-id="'+id+'">发送短信</button></div>');break}
 case "member-sms-one-do":{var msod=memberById(id);
   var sn=sendMemberSms([msod],$("#sms-one-text").value.trim(),"会员短信");
   closeModal();render();
   toast(sn?"短信已进入发送队列（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "member-sms-send":{ensureMemberCfg();
   var target=$("#sms-target").value,targets2;
   if(target==="本月生日会员"){
    var mmth=localToday().slice(5,7);
    targets2=S.members.filter(function(m){
     return m.birthday&&String(m.birthday).slice(-5).slice(0,2)===mmth})}
   else targets2=applicableMembers(target);
   var _seenPh={};targets2.forEach(function(m){_seenPh[String(m.phone||"")]=1});
   _smsExtraPhones.forEach(function(ph){if(!_seenPh[ph])targets2.push(
    {id:"",name:"",phone:ph,level:"",points:0,balance:0})});
   if(!targets2.length){toast("发送对象里没有会员，也没有添加手机号");break}
   var sn2=sendMemberSms(targets2,$("#sms-text").value.trim(),$("#sms-tpl").value);
   if(sn2)_smsExtraPhones=[];
   render();toast(sn2?"短信已进入发送队列 "+sn2+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "member-import-template":{
   var irows=impTplRows();
   download("会员导入模板.csv","\ufeff"+irows.map(function(r){
    return r.map(impCsvCell).join(",")}).join("\n")+"\n","text/csv");
   toast("CSV 导入模板已下载，照格式填好再导入");break}
 case "member-report-export":{var rd4=memberReportData();
   var mrows=[["会员报表",rd4.label],["会员人数",rd4.ms.length],
    ["新增会员",rd4.newN],["升级人数",rd4.upgradeN],
    ["储值余额",Math.round(rd4.balTotal*100)/100],
    ["其中赠送余额",Math.round(rd4.giftBal*100)/100],
    ["充值笔数",rd4.rechargeN],["充值金额",Math.round(rd4.rechargeAmt*100)/100],
    ["赠送金额",Math.round(rd4.giftAmt*100)/100],
    ["储值消费",Math.round(rd4.balSpend*100)/100],
    ["会员消费金额",Math.round(rd4.spendAmt*100)/100],
    ["会员消费单数",rd4.bills.length],
    ["积分发放",rd4.ptsIn],["积分消耗",rd4.ptsOut],["积分余额",rd4.ptsTotal],
    ["开卡费笔数",rd4.cardFeeN],["开卡费金额",Math.round(rd4.cardFeeAmt*100)/100],
    [],["等级分布","人数","占比%","累计消费","人均消费","储值余额","开卡费"]];
   rd4.levels.forEach(function(l){mrows.push([l.name,l.n,
    Math.round(l.pct*10)/10,Math.round(l.spent*100)/100,
    Math.round(l.avg*100)/100,Math.round(l.bal*100)/100,Math.round((l.cardFee||0)*100)/100])});
   mrows.push(["合计",rd4.levels.reduce(function(a,l){return a+l.n},0),100,
    Math.round(rd4.levels.reduce(function(a,l){return a+l.spent},0)*100)/100,"",
    Math.round(rd4.levels.reduce(function(a,l){return a+l.bal},0)*100)/100]);
   impDownloadXlsx(mrows,"会员报表-"+today()+".xlsx","会员报表");
   toast("会员报表已导出Excel");break}
 case "member-report-print":{var rd3=memberReportData();
   var lines=["会员报表 "+rd3.label+(rd3.level!=="全部"?" · "+rd3.level:"")+" "+today(),
    "------------------------------",
    "会员人数 "+rd3.ms.length+" 人 · 新增 "+rd3.newN+" · 升级 "+rd3.upgradeN,
    "储值余额 "+money(rd3.balTotal)+"（赠送 "+money(rd3.giftBal)+"）",
    "充值 "+rd3.rechargeN+" 笔 "+money(rd3.rechargeAmt)+" · 赠送 "+money(rd3.giftAmt),
    "储值消费 "+money(rd3.balSpend),
    "会员消费 "+money(rd3.spendAmt)+" · "+rd3.bills.length+" 单 · 客单 "
     +(rd3.bills.length?money(rd3.spendAmt/rd3.bills.length):"—"),
    "积分发放 "+rd3.ptsIn+" · 消耗 "+rd3.ptsOut+" · 余额 "+rd3.ptsTotal+" 分",
    "开卡费 "+rd3.cardFeeN+" 笔 · "+money(rd3.cardFeeAmt),
    "------------------------------","等级分布"];
   rd3.levels.forEach(function(l){
    lines.push(l.name+" "+l.n+" 人 · 累计 "+money(l.spent)+" · 余额 "+money(l.bal)+" · 开卡费 "+money(l.cardFee||0))});
   lines.push("------------------------------",
    "本月生日 "+rd3.birthMonth.length+" 人 · 未来30天 "+rd3.in30.length+" 人",
    "30天未到店 "+rd3.churn30+" 人 · 60天 "+rd3.churn60+" 人 · 90天 "+rd3.churn90+" 人");
   enqueuePrint("会员报表",lines.join("\n"),"前台","");
   toast("会员报表已送打印");break}
 case "member-rule-save":{ensureMemberCfg();
   S.memberRules.crossStore=!!($("#mr-cross")||{}).checked;
   S.memberRules.blacklistBlock=!!($("#mr-black-block")||{}).checked;
   render();toast("跨店/黑名单设置已保存");break}
 case "member-import-template-xlsx":
   impDownloadXlsx(impTplRows(),"会员导入模板.xlsx");
   toast("Excel 导入模板已下载，照格式填好再导入");break;
 }
}
