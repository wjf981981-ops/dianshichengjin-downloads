/* split-deep2: modules/cashier/22-actions-c.js 第770-1281行 (part 2/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：来电等位助手模块动作（原 switch 内分支原样搬出） */
function handleCallWaitAct(act,el,id,ctx,t,e){
 switch(act){
 case "wizard":wizardModal(0);break;
 case "wizard-step":{
   var wzN=$("#wz-name");if(wzN&&wzN.value.trim())S.store.name=wzN.value.trim();
   var wzM=$("#wz-mode"),wzNext=parseInt(el.getAttribute("data-s"),10);
   if(wzM){requestVerMode(wzM.value,true,"推荐设置",false,wzNext)}
   else wizardModal(wzNext);
   save();break}
 case "wizard-done":closeModal();view="biz";render();toast("设置完成");break;
 case "ai-service":aiServiceModal();break;
 case "ai-ask":aiSend(el.getAttribute("data-q"));break;
 case "ai-send":aiSend($("#aiInput").value);break;
 case "assist-voice-type":{
   var av=ensureVoiceCfg();av.type=el.getAttribute("data-v")||"meadow";
   av.systemVoiceURI="";av.systemVoiceName="";av.systemVoiceLang="";av.lang="zh-CN";
   save();
   if(document.getElementById("voicePanel"))aiServiceModal();else render();
   speak(voicePreviewText(),true);
   toast("音色："+voiceTypeName(av.type));break}
 case "assist-name-color":{
   if(!S.theme)S.theme={};S.theme.assistantNameColor=el.getAttribute("data-v");
   save();applyCat();
   var _pv=document.getElementById("assist-name-preview");
   if(_pv)_pv.style.color=assistantNameColor();
   toast("名字颜色已保存");break}
 case "assist-rename-save":{
   var _an=(($("#assist-name-input")||$("#av-name-input")||{}).value||"").trim();
   if(!_an){toast("先填小助手名字");break}
   if(!S.theme)S.theme={};S.theme.assistantName=_an.slice(0,12);
   save();render();
   if(document.getElementById("voicePanel"))aiServiceModal();
   toast("小助手已改名为："+assistantName());break}
 case "assist-voice-preview":{
   var av2=ensureVoiceCfg();
   if($("#av-rate"))av2.rate=parseFloat($("#av-rate").value)||av2.rate;
   if($("#av-pitch"))av2.pitch=parseFloat($("#av-pitch").value)||1;
   if($("#av-vol"))av2.volume=parseFloat($("#av-vol").value);
   save();speak(voicePreviewText(),true);break}
 case "assist-voice-save":{
   var av3=ensureVoiceCfg();
   if($("#av-rate"))av3.rate=parseFloat($("#av-rate").value)||av3.rate;
   if($("#av-pitch"))av3.pitch=parseFloat($("#av-pitch").value)||1;
   if($("#av-vol"))av3.volume=parseFloat($("#av-vol").value);
   if($("#av-on"))aiVoiceReply=$("#av-on").checked;
   if(!aiVoiceReply)speakStop();
   save();aiServiceModal();
   toast("声音已保存："+voiceNowText().replace(/^当前嗓音：/,"")+(aiVoiceReply?"，语音念步骤开":"，语音念步骤关"));
   if(aiVoiceReply)speak(voicePreviewText(),true);break}
 case "ai-voice-input":{
   var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){toast("不支持语音识别");break}
   var rec=new SR();rec.lang="zh-CN";rec.interimResults=false;
   toast("请说话，正在听…");
   rec.onresult=function(e){aiSend(e.results[0][0].transcript)};
   rec.onerror=function(){toast("没听清，再点一次语音提问")};
   try{rec.start()}catch(e){toast("语音识别启动失败，请打字提问")}
   break}
 case "assistant-guide":assistantGuideModal();break;
 case "guide-go":{var gv=el.getAttribute("data-v"),ga=el.getAttribute("data-anchor");
   if(el.getAttribute("data-step")==="report"){
    if(!S.guideDone)S.guideDone={};S.guideDone.report=true}
   if(ga&&ga.indexOf("stk")===0)stockTab=stockTabOf(ga);
   closeModal();view=gv;curTable=null;preOrderCtx=null;save();render();
   if(ga){var gaEl=document.getElementById(ga);
    if(gaEl){expandFoldAncestors(gaEl);gaEl.scrollIntoView({block:"start"})}}
   break}
 case "call-num":{var num=parseInt(el.getAttribute("data-num"),10);
   var cq=S.queue.filter(function(q){return q.num===num})[0];
   S.queue.forEach(function(q){if(q.num===num){q.status="called";q.calledAt=nowT();q.calledSeq=Date.now()}});
   var linked=callPickup(num,queueInfoOf(cq));render();
   toast(linked?"叫号器已叫 "+num+" 号":"已语音叫 "+num+" 号");break}
 case "call-scan-open":callScanModal();break;
 case "call-scan-go":{var cst=($("#callScanText")||{}).value||"";
   if(!handleCallQr(cst,"手动输入"))
    toast("没认出制作单二维码，扫制作单上那个码");break}
 case "call-scan-input-go":{var cit=($("#call-scan-input")||{}).value||"";
   if(!handleCallQr(cit,"扫码枪"))
    toast("没认出制作单二维码，扫制作单上那个码");break}
 case "wait-open":waitOpenModal(true);break;
 case "wait-register":case "wait-print":{
   var wtName=(($("#wt-name")||{}).value||"").trim()||"客人";
   var wtAhead=(S.waitCall||[]).filter(function(q){return q.status==="waiting"}).length;
   var wt={id:uid("wc"),num:S.seq.waitCall++,name:wtName,
    phone:(($("#wt-phone")||{}).value||"").trim(),
    people:parseInt((($("#wt-people")||{}).value),10)||2,
    time:(($("#wt-time")||{}).value||""),note:(($("#wt-note")||{}).value||"").trim(),
    status:"waiting",createdAt:nowT(),alerted:false};
   S.waitCall.push(wt);
   log("等位取号",wt.num+"号 "+wtName+" "+wt.people+"人"+(wt.time?" 预约"+wt.time:""));
   if(act==="wait-register"){render();waitOpenModal(true);
    toast(wt.num+" 号已登记等位，有桌就叫号");break}
   window._waitTicket={title:"等位号码 "+wt.num+"号",
    content:waitTicketText(wt,wtAhead)};
   enqueuePrint(window._waitTicket.title,window._waitTicket.content,
    "前台","",{ticketType:"wait"});
   render();
   showModal("<h2>等位号码 "+wt.num+" 号</h2>"
    +receiptHtml(window._waitTicket.content)
    +'<div class="foot"><button class="btn" data-act="wait-reprint-last">再打一张</button>'
    +'<button class="btn" data-act="wait-open">继续取号</button>'
    +'<button class="btn pri big" data-act="close">关闭</button></div>');
   renderQrs();
   break}
 case "wait-reprint-last":
   if(window._waitTicket)enqueuePrint(window._waitTicket.title,window._waitTicket.content,"前台","",{ticketType:"wait"});
   break;
 case "wait-reprint":{
   var wr=S.waitCall.filter(function(x){return x.id===id})[0];if(!wr)break;
   var wrAhead=(S.waitCall||[]).filter(function(q){
    return q.status==="waiting"&&q.num<wr.num}).length;
   enqueuePrint("等位号码 "+wr.num+"号",waitTicketText(wr,wrAhead),
    "前台","",{ticketType:"wait"});
   break}
 case "wait-add":{
   var wmode=el.getAttribute("data-mode");
   var wtime=wmode==="time"?($("#wc-time").value||""):"";
   if(wmode==="time"&&!wtime){toast("先选择等位时间，或点立即等位");break}
   var wname=($("#wc-name").value||"").trim()||"客人";
   var wq={id:uid("wc"),num:S.seq.waitCall++,name:wname,
    phone:($("#wc-phone").value||"").trim(),
    people:parseInt($("#wc-people").value,10)||2,
    time:wtime,status:"waiting",createdAt:nowT(),alerted:false};
   S.waitCall.push(wq);
   log("等位取号",wq.num+"号 "+wname+" "+wq.people+"人 "+(wtime?"预约"+wtime:"立即等位"));
   render();
   var _wl=document.getElementById("waitListCard");
   if(_wl){_wl.style.display="";try{_wl.scrollIntoView({block:"start"})}catch(e){}}
   toast(wq.num+" 号已等位"+(wtime?"，预约 "+wtime+"，到时提醒":"，有桌就叫号"));break}
 case "wait-call":{var wq2=S.waitCall.filter(function(x){return x.id===id})[0];
   if(wq2){wq2.status="called";wq2.passed=false;wq2.alerted=true;wq2.calledAt=Date.now();
    announce("call","请 "+wq2.num+" 号 "+wq2.name+" 入座");
    log("等位叫号",wq2.num+"号 "+wq2.name);render();
    if(document.getElementById("waitListInModal"))waitOpenModal();
    toast("已叫 "+wq2.num+" 号 "+wq2.name)}break}
 case "wait-seat":{var wq3=S.waitCall.filter(function(x){return x.id===id})[0];
   if(wq3){wq3.status="seated";log("等位入座",wq3.num+"号 "+wq3.name);
    closeModal();view="biz";curTable=null;render();toast(wq3.num+" 号 "+wq3.name+" 已入座，选桌开台")}break}
 case "wait-cancel":{var wq4=S.waitCall.filter(function(x){return x.id===id})[0];
   if(wq4){wq4.status="cancelled";render();
    if(document.getElementById("waitListInModal"))waitOpenModal();
    toast(wq4.num+" 号已取消等位")}break}
 case "wiz-goto":{
   window._wizStep=parseInt(el.getAttribute("data-v"),10)||0;render();
   var wizTargets=["segCard","apCard","netStatusCard","netDevCard",
    "netPlanCard","netStatusCard"];
   revealCardById(wizTargets[window._wizStep]);
   break}
 case "wiz-prev":
   window._wizStep=Math.max(0,(window._wizStep||0)-1);render();break;
 case "wiz-next":
   window._wizStep=Math.min(5,(window._wizStep||0)+1);render();break;
 case "wiz-done":{
   if(!Array.isArray(S.settings.netWizardDone))S.settings.netWizardDone=[];
   var wi=window._wizStep||0;
   S.settings.netWizardDone[wi]=!S.settings.netWizardDone[wi];
   save();render();
   toast(S.settings.netWizardDone[wi]?"第 "+(wi+1)+" 步已完成":"已取消完成");
   break}
 case "wiz-jump":revealCardById(el.getAttribute("data-v"));break;
 case "assistant-animal":{var av=el.getAttribute("data-v");
   S.theme.assistantAnimal=av;applyCat();save();render();
   toast(assistantName()+"已换成"+assistantAnimalName(av));break}
 case "assistant-name-save":case "assistant-name-reset":{
   var aSrc=el.getAttribute("data-v")==="modal"?"modal":"custom";
   var aInp=$("#assistant-name-"+aSrc);
   var aNm=act==="assistant-name-reset"?"小助手":(((aInp&&aInp.value)||"").trim().slice(0,12));
   if(!aNm){toast("先输入助手名字");if(aInp)aInp.focus();break}
   S.theme.assistantName=aNm;applyCat();save();
   if(aSrc==="modal")aiServiceModal();else render();
   toast("助手已改名："+aNm);break}
 case "call-identify":case "call-simulate":{
  ensureReserveCfg();
  var ci2=ensureDevices().callerid;
  if(!ci2.on){toast("来电显示未启用，在预订电话接口里打开");break}
  var cphone=act==="call-simulate"?"":($("#call-phone").value.trim());
  if(act==="call-simulate"){
   var simCust=S.custFiles.filter(function(c){return c.level==="高价值"})[0]||S.custFiles[0];
   cphone=simCust?simCust.phone:"13800002222"}
  if(!cphone){toast("先输入来电号码");break}
  announce("reserve","来电 "+cphone+"，请接预订");
  incomingCallModal(cphone);break}
 case "call-book":case "call-book-input":{
  ensureReserveCfg();
  var cbPhone=act==="call-book-input"?($("#call-phone")?$("#call-phone").value.trim():"")
   :(el.getAttribute("data-phone")||"");
  var cbCust=(id?S.custFiles.filter(function(x){return x.id===id})[0]:null)
   ||(cbPhone?custByPhoneOrName(cbPhone,""):null);
  if(!cbPhone&&cbCust)cbPhone=cbCust.phone;
  if(!cbPhone){toast("先输入来电号码");break}
  var cbMember=(S.members||[]).filter(function(m){return m.phone===cbPhone})[0];
  rvDraftForm=Object.assign({},rvDraftForm||{},{name:cbCust?cbCust.name:cbMember?cbMember.name:"",
   phone:cbPhone,source:"电话",date:resDate,
   sales:cbCust?cbCust.owner:($("#call-owner")?$("#call-owner").value.trim()||"小王":"小王"),
   note:cbCust?(cbCust.pref||""):"",sign:cbCust?(cbCust.company||""):"",fromCall:true});
  closeModal();preOrderCtx=null;view="reserve";render();
  var cbEl=document.getElementById("resNew");
  if(cbEl)cbEl.scrollIntoView({behavior:"smooth",block:"start"});
  var cbFocus=document.getElementById(rvDraftForm.name?"rv-people":"rv-name");
  if(cbFocus)cbFocus.focus();
  toast("来电 "+cbPhone+" 接预订：填时间人数桌台，可预点菜");break}
 case "call-book-cancel":
  if(rvDraftForm)delete rvDraftForm.fromCall;render();
  var ccEl=document.getElementById("resNew");if(ccEl)ccEl.scrollIntoView({block:"start"});
  toast("已取消来电标记");break;
 case "call-iface-save":{
  var ci3=ensureDevices().callerid;
  ci3.on=$("#ci-on").checked;ci3.popup=$("#ci-popup").checked;
  ci3.member=$("#ci-member").checked;ci3.record=$("#ci-record").checked;
  ci3.line=$("#ci-line").value;ci3.iface=$("#ci-iface").value;
  log("预订电话接口",(ci3.on?"启用":"停用")+" "+ci3.line+" "+ci3.iface+" 弹屏"+(ci3.popup?"开":"关"));
  render();toast("电话接口已保存："+(ci3.on?ci3.line+" · "+ci3.iface+" · 来电弹屏"+(ci3.popup?"开":"关"):"已停用"));
  var ciEl=document.getElementById("resCall");if(ciEl)ciEl.scrollIntoView({block:"start"});
  break}
 case "call-miss":{
  ensureReserveCfg();
  var cm=id?S.custFiles.filter(function(x){return x.id===id})[0]:null;
  var cmPhone=cm?cm.phone:(el.getAttribute("data-phone")||"");
  var cmName=cm?cm.name:(cmPhone||"陌生号码");
  S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:cmPhone,
   name:cmName,result:"未接",note:"来电未接，已生成回拨任务",owner:cm?cm.owner:"小王"});
  S.reserveTasks.unshift({id:uid("rt"),title:"回拨"+cmName+" "+cmPhone+" 确认订座需求",
   type:"回访",cust:cm?cm.name:"",due:today(),owner:cm?cm.owner:"小王",priority:"高",done:false});
  closeModal();render();toast("已记录未接来电并生成回拨任务："+cmName);break}
 case "call-add":{
  ensureReserveCfg();
  var caphone=$("#call-phone").value.trim();if(!caphone){toast("填来电号码");break}
  var cacust=custByPhoneOrName(caphone,"");
  var caresult=$("#call-result").value,caowner=$("#call-owner").value.trim()||"店长";
  S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:caphone,
   name:cacust?cacust.name:"陌生号码",result:caresult,
   note:$("#call-note").value.trim(),owner:caowner});
  if(caresult==="未接")
   S.reserveTasks.unshift({id:uid("rt"),title:"回拨"+(cacust?cacust.name:caphone)+" "+caphone,
    type:"回访",cust:cacust?cacust.name:"",due:today(),owner:caowner,priority:"高",done:false});
  if(caresult==="投诉"){
   S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),
    cust:cacust?cacust.name:caphone,phone:caphone,type:"来电投诉",
    detail:$("#call-note").value.trim()||"客人来电投诉",action:"店长回访处理"});
   S.reserveTasks.unshift({id:uid("rt"),title:"处理"+(cacust?cacust.name:caphone)+"来电投诉",
    type:"风控回访",cust:cacust?cacust.name:"",due:today(),owner:"店长",priority:"高",done:false})}
  render();toast("来电记录已保存："+(cacust?cacust.name:caphone)+" "+caresult);break}
 case "smart-speak":speak("智能中心提醒，请查看页面上的建议",true);break;
 }
}
/* 巨型事件分发拆分第二轮：监控网络模块动作（原 switch 内分支原样搬出） */
