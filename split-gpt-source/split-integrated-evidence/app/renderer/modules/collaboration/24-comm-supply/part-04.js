/* split-deep2: modules/collaboration/24-comm-supply.js 第2346-2821行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
function cxCallPickList(){
 var c=cxEnsure(),info=cxConvTitle(),first=[],rest=[];
 if(info.group){
  first=info.group.members.filter(function(id){return id!=="me"}).map(cxPerson);
  var inG={};info.group.members.forEach(function(id){inG[id]=1});
  rest=c.people.filter(function(p){return p.id!=="me"&&!inG[p.id]});
  return {firstLabel:"本群成员（"+esc(info.group.name)+"）",first:first,
   restLabel:"其他联系人",rest:rest,group:info.group}}
 var cur=info.person;
 rest=c.people.filter(function(p){return p.id!=="me"&&(!cur||p.id!==cur.id)});
 return {firstLabel:"当前对话",first:cur?[cur]:[],restLabel:"再加人（多人通话）",rest:rest,group:null}}
function cxModalCallPick(kind){
 if(kind)cxCallPickKind=kind;
 var L=cxCallPickList();
 var selN=Object.keys(cxCallPickSel).filter(function(k){return cxCallPickSel[k]}).length;
 function row(p){
  var on=!!cxCallPickSel[p.id];
  return '<button class="cx-conv sos-pick call-row'+(on?" on":"")
   +'" data-cact="call-pick-toggle" data-v="'+esc(p.id)+'" data-name="'+esc(p.name+p.store+p.title)+'">'
   +cxAva(p)+'<span class="cx-cmain"><b>'+esc(p.name)
   +(p.online?' <span class="cx-st ok">在线</span>':' <span class="cx-st">离线</span>')
   +'</b><span class="cx-last">'+esc(p.store)+" · "+esc(p.title)+"</span></span>"
   +'<span class="cx-st'+(on?" bad":"")+'">'+(on?"已选":"选他")+"</span></button>"}
 showModal("<h2>"+(cxCallPickKind==="video"?"视频通话":"语音通话")+" · 选择通话的人（未接通）</h2>"
  +'<p class="muted" style="margin:0 0 10px">'
  +(L.group?"在群里点选要通话的成员，可多选；不选人也可以直接全群通话。"
           :"单独对话里点选要通话的人，可再加人一起多人通话。")+"</p>"
  +'<input id="callQ" placeholder="搜姓名 / 门店 / 职务" style="width:100%;margin-bottom:8px">'
  +(L.group?'<div class="row" style="margin-bottom:8px"><button class="btn" data-cact="call-pick-all">全选本群成员</button>'
    +'<button class="btn" data-cact="call-pick-clear">清空选择</button>'
    +'<span class="muted">已选 '+selN+" 人</span></div>"
   :'<div class="row" style="margin-bottom:8px"><button class="btn" data-cact="call-pick-clear">清空选择</button>'
    +'<span class="muted">已选 '+selN+" 人</span></div>")
  +'<div style="max-height:360px;overflow:auto">'
  +'<div class="cx-group-h"><b>'+L.firstLabel+"</b></div>"+L.first.map(row).join("")
  +(L.rest.length?'<div class="cx-group-h"><b>'+L.restLabel+"</b></div>"+L.rest.map(row).join(""):"")
  +"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +(L.group?'<button class="btn" data-cact="call-pick-group">全群'+(cxCallPickKind==="video"?"视频":"语音")+"通话</button>":"")
  +'<button class="btn pri big" data-cact="call-pick-start">模拟'
  +(cxCallPickKind==="video"?"视频":"语音")+"通话（未接通）"+(selN?"（"+selN+"人）":"")+"</button></div>",true);
 var q=$("#callQ");
 if(q)q.addEventListener("input",function(){
  var v=q.value.trim();
  document.querySelectorAll(".call-row").forEach(function(r){
   r.style.display=!v||r.getAttribute("data-name").indexOf(v)>=0?"":"none"})})}
function cxStartPickedCall(){
 var ids=Object.keys(cxCallPickSel).filter(function(k){return cxCallPickSel[k]});
 if(!ids.length){toast("先点选要通话的人");return}
 var kind=cxCallPickKind;cxCallPickSel={};
 if(ids.length===1){cxStartCall(ids[0],kind,false);return}
 var names=ids.map(function(id){return cxPerson(id).name});
 cxStartCall("multi",kind,false,{
  name:names.slice(0,2).join("、")+(names.length>2?" 等"+names.length+"人":""),
  sub:names.join("、"),conv:cxConv,members:ids})}
function cxStartCall(target,kind,urgent,opts){
 cxEndCall(true);opts=opts||{};
 var isGroup=!!cxGroup(target);
 var name=opts.name||(isGroup?cxGroup(target).name:cxPerson(target).name);
 var sub=opts.sub||(isGroup?cxGroup(target).members.length+" 人群通话"
  :cxPerson(target).store+" · "+cxPerson(target).title);
 cxCall={target:target,kind:kind,urgent:!!urgent,sec:0,connected:false,muted:false,speaker:true,cam:kind==="video",stream:null,timer:null,conv:opts.conv||"",members:opts.members||[]};
 showModal('<div class="cx-call">'
  +(urgent?'<div class="cx-st bad" style="font-size:14px;padding:6px 16px">紧急呼叫</div>':"")
  +(kind==="video"?'<div style="margin-top:10px"><video class="self" id="cxCallVideo" autoplay playsinline muted></video>'
     +'<div class="muted" id="cxCallCamNote">正在打开摄像头…</div></div>'
    :cxAva(isGroup||target==="multi"?{name:target==="multi"?"多":"群",color:"#141519"}:cxPerson(target),"lg"))
  +'<div class="cx-cname">'+esc(name)+'</div><div class="muted">'+esc(sub)+"</div>"
  +'<div class="cx-cstat" id="cxCallStat">'+(urgent?"模拟紧急呼叫（通讯未接通）":"模拟呼叫（通讯未接通）")+"</div>"
  +'<div class="cx-call-btns">'
  +'<button id="cxBtnMute" data-cact="call-mute">'+cxCallIcon("mic")+"静音</button>"
  +'<button id="cxBtnSpeaker" class="on" data-cact="call-speaker">'+cxCallIcon("spk")+"扬声器</button>"
  +(kind==="video"?'<button id="cxBtnCam" class="on" data-cact="call-cam">'+cxCallIcon("video")+"摄像头</button>":"")
  +'<button class="hang" data-cact="call-hang">'+cxCallIcon("hang")+"挂断</button>"
  +"</div></div>",true);
 if(kind==="video"&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
  navigator.mediaDevices.getUserMedia({video:true,audio:true}).then(function(st){
   if(!cxCall){st.getTracks().forEach(function(t){t.stop()});return}
   cxCall.stream=st;var v=$("#cxCallVideo");if(v)v.srcObject=st;
   var n=$("#cxCallCamNote");if(n)n.textContent="我的画面（模拟通话，未接通）";
  }).catch(function(){var n=$("#cxCallCamNote");
   if(n)n.textContent="摄像头未授权（模拟通话，未接通）"})}
 else if(kind==="video"){var n2=$("#cxCallCamNote");
  if(n2)n2.textContent="当前设备不支持摄像头（模拟通话，未接通）"}
 setTimeout(function(){if(!cxCall)return;cxCall.connected=true;
  var s=$("#cxCallStat");if(s)s.textContent="模拟通话中（通讯未接通）00:00";
  cxCall.timer=setInterval(function(){if(!cxCall)return;cxCall.sec++;
   var s2=$("#cxCallStat");if(s2)s2.textContent="模拟通话中（通讯未接通）"
    +String(Math.floor(cxCall.sec/60)).padStart(2,"0")+":"
    +String(cxCall.sec%60).padStart(2,"0")},1000)},urgent?900:1600)}
function cxEndCall(silent){
 if(cxCall){if(cxCall.timer)clearInterval(cxCall.timer);
  if(cxCall.stream)cxCall.stream.getTracks().forEach(function(t){t.stop()});
  var dur=cxCall.sec,kind=cxCall.kind,target=cxCall.target,urgent=cxCall.urgent,callConv=cxCall.conv;
  cxCall=null;
  if(!silent){closeModal();
   var conv=callConv||(cxGroup(target)?"g:"+target:"p:"+target);
   cxPushMsg(conv,{from:"me",kind:"sys",
    text:(urgent?"紧急呼叫（模拟·未接通）":kind==="video"?"视频通话（模拟·未接通）":"语音通话（模拟·未接通）")
     +(dur?" · 通话时长 "+Math.floor(dur/60)+"分"+(dur%60)+"秒":" · 已取消")});
   if(view==="chat"&&cxTab==="chat")render();
   toast("模拟通话结束（通讯未接通）")}}
 else if(!silent)closeModal()}
/* ---------- 文件 / 图片 / 语音 ---------- */
function cxReadImage(input,cb){
 var f=input.files&&input.files[0];if(!f)return;
 var r=new FileReader();r.onload=function(){
  var img=new Image();img.onload=function(){
   var max=900,sc=Math.min(1,max/Math.max(img.width,img.height));
   var cv=document.createElement("canvas");
   cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);
   cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
   cb(cv.toDataURL("image/jpeg",0.82))};
  img.onerror=function(){cb(r.result)};img.src=r.result};
 r.readAsDataURL(f)}
function cxSendFile(file,kind){
 if(!file)return;
 var size=file.size>1048576?(file.size/1048576).toFixed(1)+" MB":Math.max(1,Math.round(file.size/1024))+" KB";
 function done(url,store){
  var m=cxPushMsg(cxConv,{from:"me",kind:kind,url:store?url:"",name:file.name,size:size,text:""});
  if(!store)cxMemMedia[m.id]=cxSafeUrl(url,kind);
  render();cxScrollMsgs();cxSimulate(cxConv,m);
  toast((kind==="img"?"图片":kind==="video"?"视频":"文件")+"已保存在本机（通讯未接通，未发到对方）")}
 if(kind==="img"){cxReadImage({files:[file]},function(url){done(url,true)});return}
 var r=new FileReader();r.onload=function(){done(r.result,file.size<2500000)};
 r.readAsDataURL(file)}
function cxScrollMsgs(){setTimeout(function(){var b=$("#cxMsgs");
 if(b)b.scrollTop=b.scrollHeight},30)}
function cxBindChatInputs(){
 var fi=$("#cxFileImg"),fv=$("#cxFileVideo"),fd=$("#cxFileDoc"),inp=$("#cxInput");
 if(fi)fi.addEventListener("change",function(){cxSendFile(fi.files[0],"img")});
 if(fv)fv.addEventListener("change",function(){cxSendFile(fv.files[0],"video")});
 if(fd)fd.addEventListener("change",function(){cxSendFile(fd.files[0],"file")});
 if(inp){inp.addEventListener("keydown",function(e){
   if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();cxSendText()}})}
 var q=$("#cxQ");if(q)q.addEventListener("input",function(){cxQ=q.value;
  var l=$("#cxConvList");if(l)l.innerHTML=cxConvListHtml()});
 var q2=$("#cxQ2");if(q2)q2.addEventListener("input",function(){cxQ=q2.value;
  var pos=q2.selectionStart;render();var nq=$("#cxQ2");
  if(nq){nq.focus();try{nq.setSelectionRange(pos,pos)}catch(e){}}});
 var pa=$("#pf-avatar");if(pa)pa.addEventListener("change",function(){
  cxReadImage(pa,function(url){cxMe().avatar=url;save();render();toast("头像已更新")})});
 var sq=$("#spQ");if(sq)sq.addEventListener("input",function(){spQ=sq.value;
  var pos2=sq.selectionStart;render();var ns=$("#spQ");
  if(ns){ns.focus();try{ns.setSelectionRange(pos2,pos2)}catch(e){}}});
 cxScrollMsgs()}
setInterval(function(){var el=$("#cxClockNow");
 if(el)el.textContent=nowT()},1000);
function cxSendText(){
 var inp=$("#cxInput");if(!inp)return;
 var text=inp.value.trim();if(!text){toast("先打字再发送");return}
 var at=[];
 var g=cxConv.indexOf("g:")===0?cxGroup(cxConv.slice(2)):null;
 if(g){g.members.forEach(function(id){var p=cxPerson(id);
   if(text.indexOf("@"+p.name)>=0)at.push(id)});
  if(text.indexOf("@所有人")>=0)at=g.members.filter(function(id){return id!=="me"})}
 var m=cxPushMsg(cxConv,{from:"me",kind:"text",text:text,at:at});
 inp.value="";render();cxScrollMsgs();cxSimulate(cxConv,m)}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-cact]");if(!el)return;
 var act=el.getAttribute("data-cact"),v=el.getAttribute("data-v"),c=cxEnsure();
 switch(act){
 case "tab":cxTab=v;render();break;
 case "conv":case "conv-go":cxConv=v;cxTab="chat";cxMarkRead(v);render();break;
 case "chat-with":closeModal();cxConv="p:"+v;cxTab="chat";cxMarkRead(cxConv);
  if(view!=="chat")view="chat";render();break;
 case "send":cxSendText();break;  case "support-send":cxSupportSend(($("#cxSupportInput")||{}).value);break;  case "support-quick":cxSupportSend(v);break;
 case "new-group":cxModalNewGroup();break;
 case "new-group-save":{
  var name=($("#ng-name").value||"").trim();
  var mem=cxChecked("ng-mem");
  if(!name){toast("请填群名称");break}
  if(!mem.length){toast("至少选一位群成员");break}
  var g={id:uid("g"),name:name,kind:"group",members:["me"].concat(mem),owner:"me",
   admins:[],notice:($("#ng-notice").value||"").trim(),pinned:""};
  c.groups.push(g);
  cxPushMsg("g:"+g.id,{from:"me",kind:"sys",text:"群聊已创建，"+g.members.length+" 人"});
  save();closeModal();cxConv="g:"+g.id;cxTab="chat";render();toast("群已建好");break}
 case "broadcast":cxModalBroadcast(false);break;
 case "broadcast-send":{
  var title=($("#bc-title").value||"").trim(),text=($("#bc-text").value||"").trim();
  var kind=$("#bc-kind").value;
  if(!title||!text){toast("标题和内容都要填");break}
  var m=cxPushMsg("g:gall",{from:"me",kind:kind,title:title,text:text,
   at:kind==="urgent"?c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id}):[]});
  var gall=cxGroup("gall");if(gall)gall.pinned=m.id;
  if(kind==="urgent")cxRecordSos("all","gall","紧急通知整个集团","g:gall",title+"："+text,
   c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id}));
  save();closeModal();cxConv="g:gall";cxTab="chat";render();cxScrollMsgs();
  cxSimulate("g:gall",m);toast(kind==="urgent"?"紧急通知已记录在本机（通讯未接通，未发到各店）":"集团消息已记录在本机（通讯未接通）");break}
 case "sos":cxSosText="";cxModalSos(v||"person");break;
 case "sos-mode":{var tx=$("#sos-text");if(tx)cxSosText=tx.value;
   cxSosMode=v;if(v!=="all")cxSosTarget="";cxModalSos();break}
 case "sos-pick":{var tx2=$("#sos-text");if(tx2)cxSosText=tx2.value;
   cxSosTarget=v;cxModalSos();break}
 case "sos-send":{var tx3=$("#sos-text");
   if(cxSendSos(cxSosMode,cxSosTarget,tx3?tx3.value:""))cxSosText="";break}
 case "sos-goto":{closeModal();cxConv=v;cxTab="chat";view="chat";cxMarkRead(v);render();break}
 case "sos-dismiss":{var al=cxSosAlerts().filter(function(x){return x.id===v})[0];
   if(al){al.dismissed=true;save()}closeModal();render();break}
 case "sos-again":{var al2=cxSosAlerts().filter(function(x){return x.id===v})[0];
   if(al2)cxSendSos(al2.mode,al2.target,al2.text);break}
 case "sos-conv":{
  var isG=cxConv.indexOf("g:")===0;
  cxSendSos(isG?(cxConv==="g:gall"?"all":"group"):"person",cxConv.slice(2),"");break}
 case "sos-person":cxSendSos("person",v,"");break;
 case "call":cxStartCall(cxConv.slice(2),v,false);break;
 case "call-pick":{cxCallPickSel={};
   var _info=cxConvTitle();
   if(!_info.group&&_info.person)cxCallPickSel[_info.person.id]=true;
   cxModalCallPick(v);break}
 case "call-pick-toggle":cxCallPickSel[v]=!cxCallPickSel[v];cxModalCallPick();break;
 case "call-pick-all":{var _g=cxConvTitle().group;
   if(_g)_g.members.forEach(function(id){if(id!=="me")cxCallPickSel[id]=true});
   cxModalCallPick();break}
 case "call-pick-clear":cxCallPickSel={};cxModalCallPick();break;
 case "call-pick-group":cxStartCall(cxConv.slice(2),cxCallPickKind,false);break;
 case "call-pick-start":cxStartPickedCall();break;
 case "call-person":cxStartCall(v,el.getAttribute("data-k")||"voice",false);break;
 case "call-hang":cxEndCall(false);break;
 case "call-mute":if(cxCall){cxCall.muted=!cxCall.muted;
   if(cxCall.stream)cxCall.stream.getAudioTracks().forEach(function(t){t.enabled=!cxCall.muted});
   el.classList.toggle("on",cxCall.muted);
   toast(cxCall.muted?"已静音":"已取消静音")}break;
 case "call-speaker":if(cxCall){cxCall.speaker=!cxCall.speaker;
   el.classList.toggle("on",cxCall.speaker);
   toast(cxCall.speaker?"扬声器开":"听筒模式")}break;
 case "call-cam":if(cxCall){cxCall.cam=!cxCall.cam;
   if(cxCall.stream)cxCall.stream.getVideoTracks().forEach(function(t){t.enabled=cxCall.cam});
   el.classList.toggle("on",cxCall.cam);
   toast(cxCall.cam?"摄像头开":"摄像头关")}break;
 case "group-set":cxModalGroupSet(cxConv.slice(2));break;
 case "group-set-id":cxModalGroupSet(v);break;
 case "gs-admin":{var g2=cxGroup(v),pid=el.getAttribute("data-p");
  g2.admins=g2.admins||[];var i2=g2.admins.indexOf(pid);
  if(i2>=0)g2.admins.splice(i2,1);else g2.admins.push(pid);
  save();cxModalGroupSet(v);
  toast(i2>=0?"已取消群管理员":"已设为群管理员");break}
 case "gs-kick":{var g3=cxGroup(v),pid3=el.getAttribute("data-p");
  g3.members=g3.members.filter(function(id){return id!==pid3});
  g3.admins=(g3.admins||[]).filter(function(id){return id!==pid3});
  cxPushMsg("g:"+v,{from:"me",kind:"sys",text:cxPerson(pid3).name+" 已被移出群聊"});
  save();cxModalGroupSet(v);toast("已移出");break}
 case "gs-save":{var g4=cxGroup(v);
  g4.name=($("#gs-name").value||g4.name).trim()||g4.name;
  g4.notice=($("#gs-notice").value||"").trim();
  var add=cxChecked("gs-mem").filter(function(id){return g4.members.indexOf(id)<0});
  add.forEach(function(id){g4.members.push(id)});
  if(add.length)cxPushMsg("g:"+v,{from:"me",kind:"sys",
   text:add.map(function(id){return cxPerson(id).name}).join("、")+" 加入群聊"});
  save();closeModal();render();toast("群设置已保存");break}
 case "gs-dissolve":{
  if(v==="gall"){toast("集团全员群不能解散");break}
  c.groups=c.groups.filter(function(g){return g.id!==v});
  delete c.msgs["g:"+v];save();closeModal();
  if(cxConv==="g:"+v)cxConv="g:gall";
  render();toast("群已解散");break}
 case "pin-msg":{var g5=cxGroup(cxConv.slice(2));
  if(g5){g5.pinned=v;save();render();toast("已置顶这条消息")}break}
 case "unpin":{var g6=cxGroup(cxConv.slice(2));
  if(g6){g6.pinned="";save();render();toast("已取消置顶")}break}
 case "at-picker":cxModalAt();break;
 case "at-pick":{closeModal();var inp=$("#cxInput");
  if(inp){inp.value+="@"+v+" ";inp.focus()}break}
 case "read-detail":cxModalReadDetail(v);break;
 case "read-remind":{closeModal();
  var m2=cxPushMsg(cxConv,{from:"me",kind:"text",text:"提醒：上面的消息还没看的请尽快看并回复。"});
  render();cxScrollMsgs();cxSimulate(cxConv,m2);toast("已提醒");break}
 case "img-view":{var ms=c.msgs[cxConv]||[];
  var mm2=ms.filter(function(x){return x.id===v})[0];
  var _iu=mm2?cxSafeUrl(mm2.url||cxMemMedia[mm2.id]||"","img"):"";
  if(_iu)showModal('<img src="'+esc(_iu)+'" style="max-width:100%;border-radius:14px" alt="图片">'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);break}
 case "voice-msg":{
  if(cxRec){cxRec.stop();break}
  if(!navigator.mediaDevices||!window.MediaRecorder){
   toast("当前设备不支持录音，请用语音转文字");break}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
   var chunks=[],start=Date.now();
   cxRec=new MediaRecorder(st);
   cxRec.ondataavailable=function(ev){chunks.push(ev.data)};
   cxRec.onstop=function(){st.getTracks().forEach(function(t){t.stop()});
    var dur=Math.max(1,Math.round((Date.now()-start)/1000));
    var blob=new Blob(chunks,{type:cxRec.mimeType||"audio/webm"});
    var r=new FileReader();r.onload=function(){
     var m3=cxPushMsg(cxConv,{from:"me",kind:"voice",
      url:blob.size<2000000?r.result:"",dur:dur});
     if(blob.size>=2000000)cxMemMedia[m3.id]=cxSafeUrl(r.result,"voice");
     cxRec=null;render();cxScrollMsgs();cxSimulate(cxConv,m3);toast("语音已保存在本机（通讯未接通，未发到对方）")};
    r.readAsDataURL(blob)};
   cxRec.start();el.innerHTML='<span class="cx-rec">● 录音中，点此结束发送</span>';
  }).catch(function(){toast("麦克风未授权，无法录语音")});
  break}
 case "voice-play":{var ms2=c.msgs[cxConv]||[];
  var mv=ms2.filter(function(x){return x.id===v})[0];
  var _vu=mv?cxSafeUrl(mv.url||cxMemMedia[mv.id]||"","voice"):"";
  if(_vu){var au=new Audio(_vu);
   (au.play()||Promise.resolve()).catch(function(){toast("语音播放失败")})}break}
 case "speech-text":{
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast("当前浏览器不支持语音转文字，请打字");break}
  var rec=new SR();rec.lang="zh-CN";rec.interimResults=false;
  toast("请说话…");
  rec.onresult=function(ev){var inp2=$("#cxInput");
   if(inp2)inp2.value+=ev.results[0][0].transcript};
  rec.onerror=function(){toast("没听清，请再说一次")};
  rec.start();break}
 case "task-new":cxModalTask();break;
 case "task-save":{
  var title2=($("#tk-title").value||"").trim();
  if(!title2){toast("请填任务标题");break}
  var scope=$("#tk-scope").value,to=[];
  if(scope==="all")to=c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id});
  else if(scope==="managers")to=c.people.filter(function(p){return p.title==="店长"}).map(function(p){return p.id});
  else to=cxChecked("tk-mem");
  if(!to.length){toast("请选择执行人");break}
  var due=($("#tk-due").value||"").replace("T"," ");
  var task={id:uid("tk"),title:title2,desc:($("#tk-desc").value||"").trim(),
   from:"me",to:to,due:due,status:"待完成",doneBy:[],t:localToday()+" "+nowT()};
  c.tasks.unshift(task);
  var tm=cxPushMsg("g:gall",{from:"me",kind:"task",title:title2,
   text:task.desc||title2,due:due,at:to});
  save();closeModal();cxTab="tasks";render();cxSimulate("g:gall",tm);
  toast("任务已发布");break}
 case "task-done":{var t3=c.tasks.filter(function(x){return x.id===v})[0];
  if(t3&&t3.doneBy.indexOf("me")<0){t3.doneBy.push("me");
   if(t3.doneBy.length>=t3.to.length)t3.status="已完成";
   cxPushMsg("g:gall",{from:"me",kind:"sys",text:"任务「"+t3.title+"」我已完成"});
   save();render();toast("已回执完成")}break}
 case "task-remind":{var t4=c.tasks.filter(function(x){return x.id===v})[0];
  if(t4){var rm=cxPushMsg("g:gall",{from:"me",kind:"text",
    text:"催办：任务「"+t4.title+"」还没完成的请尽快处理，截止 "+(t4.due||"尽快")+"。",
    at:t4.to.filter(function(id){return t4.doneBy.indexOf(id)<0})});
   save();toast("已催办");cxSimulate("g:gall",rm)}break}
 case "task-del":c.tasks=c.tasks.filter(function(x){return x.id!==v});
  save();render();toast("任务已删除");break;
 case "toggle-admin":{var p2=cxPerson(v);
  if(p2.id==="me"){toast("自己的管理员不能取消");break}
  p2.admin=!p2.admin;save();render();
  toast(p2.admin?"已设为通讯管理员":"已取消管理员");break}
 case "person-add":window._cxTmpAvatar="";
  cxModalPerson({name:"",store:cxStores()[0]||"",title:"服务员",color:"#a97c3f",online:true},true);break;
 case "person-edit":window._cxTmpAvatar="";cxModalPerson(cxPerson(v),false);break;
 case "person-card":{var p3=cxPerson(v);
  showModal("<h2>成员资料</h2>"
   +'<div class="row" style="gap:16px;align-items:center">'+cxAva(p3,"lg")
   +'<span><b style="font-size:21px">'+esc(p3.name)+"</b>"
   +(p3.nick&&p3.nick!==p3.name?' <span class="muted">'+esc(p3.nick)+"</span>":"")
   +"<br>"+cxTag(p3)+'<br><span class="muted">'+esc(p3.sign||"")+"</span>"
   +'<br><span class="muted">'+(p3.online?"在线":"离线")
   +(p3.phone?" · "+esc(maskPhone(p3.phone)):"")+"</span></span></div>"
   +'<div class="foot" style="flex-wrap:wrap">'
   +(p3.id!=="me"?'<button class="btn pri" data-cact="chat-with" data-v="'+esc(p3.id)+'">私聊</button>'
     +'<button class="btn" disabled title="未接通">语音通话·未接通</button>'
     +'<button class="btn" disabled title="未接通">视频通话·未接通</button>'
     +'<button class="btn cx-sos" disabled title="未接通">紧急呼叫·未接通</button>':"")
   +'<button class="btn" data-cact="person-edit" data-v="'+esc(p3.id)+'">改头衔资料</button>'
   +'<button class="btn" data-act="close">关闭</button></div>',true);break}
 case "person-save":{
  var name3=($("#pe-name").value||"").trim();
  if(!name3){toast("请填姓名");break}
  var p4=v?cxPerson(v):{id:uid("p"),avatar:""};
  p4.name=name3;p4.nick=($("#pe-nick").value||"").trim();
  p4.store=($("#pe-store").value||"").trim();
  p4.title=($("#pe-title").value||"").trim();
  p4.dept=($("#pe-dept").value||"").trim();
  p4.phone=($("#pe-phone").value||"").trim();
  if(p4.phone&&!/^[0-9+\- ]{7,20}$/.test(p4.phone)){toast("手机号不对，填7-20位号码");break}
  if(p4.phone&&c.people.some(function(x){return x.id!==p4.id&&x.phone===p4.phone})){
   toast("这个手机号已经有人员在用，换一个号码");break}
  p4.contact=(($("#pe-contact")||{}).value||"").trim();
  var pePass=(($("#pe-pass")||{}).value||"");
  if(pePass&&pePass.length<6){toast("登录密码至少6位");break}
  if(pePass)p4.passHash=personPassHash(p4.id,pePass);
  [["discMin","#pe-discmin"],["discAmt","#pe-discamt"],["roundAmt","#pe-roundamt"]]
   .forEach(function(f){var v2=limNum(($(f[1])||{}).value);
    if(v2==null)delete p4[f[0]];else p4[f[0]]=v2});
  if(p4.discMin!=null&&(p4.discMin<1||p4.discMin>100)){toast("最低折扣填1-100，如80=最低8折");break}
  if((p4.discAmt!=null&&p4.discAmt<0)||(p4.roundAmt!=null&&p4.roundAmt<0)){toast("折扣/抹零上限不能为负");break}
  p4.sign=($("#pe-sign").value||"").trim();
  p4.color=$("#pe-color").value;p4.admin=$("#pe-admin").checked;
  p4.online=$("#pe-online").checked;
  if(window._cxTmpAvatar)p4.avatar=window._cxTmpAvatar;
  if(!v){c.people.push(p4);
   var gall2=cxGroup("gall");
   if(gall2&&gall2.members.indexOf(p4.id)<0)gall2.members.push(p4.id)}
  save();closeModal();render();toast("成员资料已保存");break}
 case "person-del":{
  c.people=c.people.filter(function(p){return p.id!==v});
  c.groups.forEach(function(g){g.members=g.members.filter(function(id){return id!==v});
   g.admins=(g.admins||[]).filter(function(id){return id!==v})});
  c.contactGroups.forEach(function(cg){
   cg.members=cg.members.filter(function(id){return id!==v})});
  save();closeModal();render();toast("成员已删除");break}
 case "cgroup-new":cxModalCGroup(null);break;
 case "cgroup-edit":cxModalCGroup(c.contactGroups.filter(function(x){return x.id===v})[0]);break;
 case "cgroup-save":{
  var cgName=($("#cg-name").value||"").trim();
  if(!cgName){toast("请填分组名称");break}
  var cgMem=cxChecked("cg-mem");
  if(v){var cg=c.contactGroups.filter(function(x){return x.id===v})[0];
   cg.name=cgName;cg.members=cgMem}
  else c.contactGroups.push({id:uid("cg"),name:cgName,members:cgMem});
  save();closeModal();render();toast("分组已保存");break}
 case "cgroup-del":
  c.contactGroups=c.contactGroups.filter(function(x){return x.id!==v});
  save();closeModal();render();toast("分组已删除");break;
 case "cgroup-chat":{var cg2=c.contactGroups.filter(function(x){return x.id===v})[0];
  if(!cg2||!cg2.members.length){toast("分组里还没有人");break}
  var exist=c.groups.filter(function(g){return g.name===cg2.name+"群"})[0];
  if(!exist){exist={id:uid("g"),name:cg2.name+"群",kind:"group",
    members:["me"].concat(cg2.members),owner:"me",admins:[],notice:"",pinned:""};
   c.groups.push(exist);save()}
  cxConv="g:"+exist.id;cxTab="chat";render();break}
 case "clock-in":{
  c.attend.push({id:uid("at"),personId:"me",date:localToday(),in:nowT(),out:"",store:cxMe().store});
  cxPushMsg("g:gall",{from:"me",kind:"sys",
   text:cxMe().name+" 上班打卡 "+nowT()});
  save();render();toast("上班打卡成功 "+nowT());break}
 case "clock-out":{
  var a2=c.attend.filter(function(x){return x.personId==="me"&&x.date===localToday()})[0];
  if(a2)a2.out=nowT();save();render();toast("下班打卡成功 "+nowT());break}
 case "approve-new":cxModalApproveNew();break;
 case "approve-save":{
  var reason=($("#ap-reason").value||"").trim();
  if(!reason){toast("请填事由");break}
  var ap={id:uid("ap"),personId:"me",type:$("#ap-type").value,
   from:$("#ap-from").value,to:$("#ap-to").value,
   days:parseFloat($("#ap-days").value)||0,reason:reason,
   status:"待审批",approver:"",reply:"",t:localToday()+" "+nowT()};
  c.approvals.unshift(ap);
  cxPushMsg("g:gmgr",{from:"me",kind:"text",
   text:"提交"+ap.type+"申请："+ap.from+" 至 "+ap.to+"，"+reason+"。请管理员审批。",
   at:c.people.filter(function(p){return p.admin&&p.id!=="me"}).map(function(p){return p.id})});
  save();closeModal();render();toast("申请已提交，等待审批");break}
 case "approve-yes":case "approve-no":{
  var ap2=c.approvals.filter(function(x){return x.id===v})[0];
  if(ap2){ap2.status=act==="approve-yes"?"已通过":"已拒绝";ap2.approver="me";
   ap2.reply=act==="approve-yes"?"同意，注意交接。":"暂不同意，请调整后重新申请。";
   if(ap2.personId!=="me")cxPushMsg("p:"+ap2.personId,{from:"me",kind:"text",
    text:"你的"+ap2.type+"申请"+ap2.status+"。"+ap2.reply});
   save();render();toast("已"+ap2.status)}break}
 case "shift-add":cxModalShiftAdd();break;
 case "shift-save":{
  var mem2=cxChecked("sh-mem");
  if(!mem2.length){toast("请选择员工");break}
  var dt=$("#sh-date").value,st=$("#sh-store").value,sh=$("#sh-shift").value;
  mem2.forEach(function(id){
   c.shifts=c.shifts.filter(function(s){
    return !(s.date===dt&&s.personId===id)});
   c.shifts.push({id:uid("sh"),date:dt,store:st,personId:id,shift:sh})});
  save();closeModal();render();toast("排班已保存");break}
 case "shift-del":c.shifts=c.shifts.filter(function(s){return s.id!==v});
  save();render();toast("已删除该班次");break;
 case "shift-publish":{
  var t0=localToday();
  var lines=cxStores().map(function(st){
   var ss=c.shifts.filter(function(s){return s.date===t0&&s.store===st});
   return st+"："+(ss.length?ss.map(function(s){
    return cxPerson(s.personId).name+" "+s.shift}).join("；"):"未排班")}).join("\n");
  var sm=cxPushMsg("g:gall",{from:"me",kind:"notice",title:"今日排班通知 "+t0,
   text:lines,at:c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id})});
  save();cxConv="g:gall";cxTab="chat";render();cxScrollMsgs();
  cxSimulate("g:gall",sm);toast("排班通知已发布到全员群");break}
 case "profile-save":{var me=cxMe();
  me.name=($("#pf-name").value||me.name).trim()||me.name;
  me.nick=($("#pf-nick").value||"").trim();
  me.store=($("#pf-store").value||"").trim();
  me.title=($("#pf-title").value||"").trim();
  me.dept=($("#pf-dept").value||"").trim();
  me.phone=($("#pf-phone").value||"").trim();
  me.sign=($("#pf-sign").value||"").trim();
  me.color=$("#pf-color").value;
  save();render();toast("资料已保存");break}
 case "avatar-clear":cxMe().avatar="";save();render();toast("已清除头像");break;
 }});

