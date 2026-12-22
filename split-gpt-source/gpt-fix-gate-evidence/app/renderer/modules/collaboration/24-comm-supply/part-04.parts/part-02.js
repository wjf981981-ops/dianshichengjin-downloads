function __fsc103286(__fsL103080){
if(cxCall){cxCall.muted=!cxCall.muted;
   if(cxCall.stream)cxCall.stream.getAudioTracks().forEach(function(t){t.enabled=!cxCall.muted});
   __fsL103080.el.classList.toggle("on",cxCall.muted);
   toast(cxCall.muted?"已静音":"已取消静音")}
return {__b:1};
}
function __fsf103184(__fsL103080){var __fso103287=__fsc103286(__fsL103080);if(__fso103287){if(__fso103287.__r||__fso103287.__c)return __fso103287;if(__fso103287.__b)return {__m:1}}return __fsf103185(__fsL103080);}
function __fsc103288(__fsL103080){
if(cxCall){cxCall.speaker=!cxCall.speaker;
   __fsL103080.el.classList.toggle("on",cxCall.speaker);
   toast(cxCall.speaker?"扬声器开":"听筒模式")}
return {__b:1};
}
function __fsf103185(__fsL103080){var __fso103289=__fsc103288(__fsL103080);if(__fso103289){if(__fso103289.__r||__fso103289.__c)return __fso103289;if(__fso103289.__b)return {__m:1}}return __fsf103186(__fsL103080);}
function __fsc103290(__fsL103080){
if(cxCall){cxCall.cam=!cxCall.cam;
   if(cxCall.stream)cxCall.stream.getVideoTracks().forEach(function(t){t.enabled=cxCall.cam});
   __fsL103080.el.classList.toggle("on",cxCall.cam);
   toast(cxCall.cam?"摄像头开":"摄像头关")}
return {__b:1};
}
function __fsf103186(__fsL103080){var __fso103291=__fsc103290(__fsL103080);if(__fso103291){if(__fso103291.__r||__fso103291.__c)return __fso103291;if(__fso103291.__b)return {__m:1}}return __fsf103187(__fsL103080);}
function __fsc103292(__fsL103080){
cxModalGroupSet(cxConv.slice(2));
return {__b:1};
}
function __fsf103187(__fsL103080){var __fso103293=__fsc103292(__fsL103080);if(__fso103293){if(__fso103293.__r||__fso103293.__c)return __fso103293;if(__fso103293.__b)return {__m:1}}return __fsf103188(__fsL103080);}
function __fsc103294(__fsL103080){
cxModalGroupSet(__fsL103080.v);
return {__b:1};
}
function __fsf103188(__fsL103080){var __fso103295=__fsc103294(__fsL103080);if(__fso103295){if(__fso103295.__r||__fso103295.__c)return __fso103295;if(__fso103295.__b)return {__m:1}}return __fsf103189(__fsL103080);}
function __fsc103296(__fsL103080){
{__fsL103080.g2=(cxGroup(__fsL103080.v));__fsL103080.pid=(__fsL103080.el.getAttribute("data-p"));
  __fsL103080.g2.admins=__fsL103080.g2.admins||[];__fsL103080.i2=(__fsL103080.g2.admins.indexOf(__fsL103080.pid));
  if(__fsL103080.i2>=0)__fsL103080.g2.admins.splice(__fsL103080.i2,1);else __fsL103080.g2.admins.push(__fsL103080.pid);
  save();cxModalGroupSet(__fsL103080.v);
  toast(__fsL103080.i2>=0?"已取消群管理员":"已设为群管理员");return {__b:1};}
}
function __fsf103189(__fsL103080){var __fso103297=__fsc103296(__fsL103080);if(__fso103297){if(__fso103297.__r||__fso103297.__c)return __fso103297;if(__fso103297.__b)return {__m:1}}return __fsf103190(__fsL103080);}
function __fsc103298(__fsL103080){
{__fsL103080.g3=(cxGroup(__fsL103080.v));__fsL103080.pid3=(__fsL103080.el.getAttribute("data-p"));
  __fsL103080.g3.members=__fsL103080.g3.members.filter(function(id){return id!==__fsL103080.pid3});
  __fsL103080.g3.admins=(__fsL103080.g3.admins||[]).filter(function(id){return id!==__fsL103080.pid3});
  cxPushMsg("g:"+__fsL103080.v,{from:"me",kind:"sys",text:cxPerson(__fsL103080.pid3).name+" 已被移出群聊"});
  save();cxModalGroupSet(__fsL103080.v);toast("已移出");return {__b:1};}
}
function __fsf103190(__fsL103080){var __fso103299=__fsc103298(__fsL103080);if(__fso103299){if(__fso103299.__r||__fso103299.__c)return __fso103299;if(__fso103299.__b)return {__m:1}}return __fsf103191(__fsL103080);}
function __fsc103300(__fsL103080){
{__fsL103080.g4=(cxGroup(__fsL103080.v));
  __fsL103080.g4.name=($("#gs-name").value||__fsL103080.g4.name).trim()||__fsL103080.g4.name;
  __fsL103080.g4.notice=($("#gs-notice").value||"").trim();
  __fsL103080.add=(cxChecked("gs-mem").filter(function(id){return __fsL103080.g4.members.indexOf(id)<0}));
  __fsL103080.add.forEach(function(id){__fsL103080.g4.members.push(id)});
  if(__fsL103080.add.length)cxPushMsg("g:"+__fsL103080.v,{from:"me",kind:"sys",
   text:__fsL103080.add.map(function(id){return cxPerson(id).name}).join("、")+" 加入群聊"});
  save();closeModal();render();toast("群设置已保存");return {__b:1};}
}
function __fsf103191(__fsL103080){var __fso103301=__fsc103300(__fsL103080);if(__fso103301){if(__fso103301.__r||__fso103301.__c)return __fso103301;if(__fso103301.__b)return {__m:1}}return __fsf103192(__fsL103080);}
function __fsc103302(__fsL103080){
{
  if(__fsL103080.v==="gall"){toast("集团全员群不能解散");return {__b:1};}
  __fsL103080.c.groups=__fsL103080.c.groups.filter(function(g){return g.id!==__fsL103080.v});
  delete __fsL103080.c.msgs["g:"+__fsL103080.v];save();closeModal();
  if(cxConv==="g:"+__fsL103080.v)cxConv="g:gall";
  render();toast("群已解散");return {__b:1};}
}
function __fsf103192(__fsL103080){var __fso103303=__fsc103302(__fsL103080);if(__fso103303){if(__fso103303.__r||__fso103303.__c)return __fso103303;if(__fso103303.__b)return {__m:1}}return __fsf103193(__fsL103080);}
function __fsc103304(__fsL103080){
{__fsL103080.g5=(cxGroup(cxConv.slice(2)));
  if(__fsL103080.g5){__fsL103080.g5.pinned=__fsL103080.v;save();render();toast("已置顶这条消息")}return {__b:1};}
}
function __fsf103193(__fsL103080){var __fso103305=__fsc103304(__fsL103080);if(__fso103305){if(__fso103305.__r||__fso103305.__c)return __fso103305;if(__fso103305.__b)return {__m:1}}return __fsf103194(__fsL103080);}
function __fsc103306(__fsL103080){
{__fsL103080.g6=(cxGroup(cxConv.slice(2)));
  if(__fsL103080.g6){__fsL103080.g6.pinned="";save();render();toast("已取消置顶")}return {__b:1};}
}
function __fsf103194(__fsL103080){var __fso103307=__fsc103306(__fsL103080);if(__fso103307){if(__fso103307.__r||__fso103307.__c)return __fso103307;if(__fso103307.__b)return {__m:1}}return __fsf103195(__fsL103080);}
function __fsc103308(__fsL103080){
cxModalAt();
return {__b:1};
}
function __fsf103195(__fsL103080){var __fso103309=__fsc103308(__fsL103080);if(__fso103309){if(__fso103309.__r||__fso103309.__c)return __fso103309;if(__fso103309.__b)return {__m:1}}return __fsf103196(__fsL103080);}
function __fsc103310(__fsL103080){
{closeModal();__fsL103080.inp=($("#cxInput"));
  if(__fsL103080.inp){__fsL103080.inp.value+="@"+__fsL103080.v+" ";__fsL103080.inp.focus()}return {__b:1};}
}
function __fsf103196(__fsL103080){var __fso103311=__fsc103310(__fsL103080);if(__fso103311){if(__fso103311.__r||__fso103311.__c)return __fso103311;if(__fso103311.__b)return {__m:1}}return __fsf103197(__fsL103080);}
function __fsc103312(__fsL103080){
cxModalReadDetail(__fsL103080.v);
return {__b:1};
}
function __fsf103197(__fsL103080){var __fso103313=__fsc103312(__fsL103080);if(__fso103313){if(__fso103313.__r||__fso103313.__c)return __fso103313;if(__fso103313.__b)return {__m:1}}return __fsf103198(__fsL103080);}
function __fsc103314(__fsL103080){
{closeModal();
  __fsL103080.m2=(cxPushMsg(cxConv,{from:"me",kind:"text",text:"提醒：上面的消息还没看的请尽快看并回复。"}));
  render();cxScrollMsgs();cxSimulate(cxConv,__fsL103080.m2);toast("已提醒");return {__b:1};}
}
function __fsf103198(__fsL103080){var __fso103315=__fsc103314(__fsL103080);if(__fso103315){if(__fso103315.__r||__fso103315.__c)return __fso103315;if(__fso103315.__b)return {__m:1}}return __fsf103199(__fsL103080);}
function __fsc103316(__fsL103080){
{__fsL103080.ms=(__fsL103080.c.msgs[cxConv]||[]);
  __fsL103080.mm2=(__fsL103080.ms.filter(function(x){return x.id===__fsL103080.v})[0]);
  __fsL103080._iu=(__fsL103080.mm2?cxSafeUrl(__fsL103080.mm2.url||cxMemMedia[__fsL103080.mm2.id]||"","img"):"");
  if(__fsL103080._iu)showModal('<img src="'+esc(__fsL103080._iu)+'" style="max-width:100%;border-radius:14px" alt="图片">'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);return {__b:1};}
}
function __fsf103199(__fsL103080){var __fso103317=__fsc103316(__fsL103080);if(__fso103317){if(__fso103317.__r||__fso103317.__c)return __fso103317;if(__fso103317.__b)return {__m:1}}return __fsf103200(__fsL103080);}
function __fsc103318(__fsL103080){
{
  if(cxRec){cxRec.stop();return {__b:1};}
  if(!navigator.mediaDevices||!window.MediaRecorder){
   toast("当前设备不支持录音，请用语音转文字");return {__b:1};}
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
   cxRec.start();__fsL103080.el.innerHTML='<span class="cx-rec">● 录音中，点此结束发送</span>';
  }).catch(function(){toast("麦克风未授权，无法录语音")});
  return {__b:1};}
}
function __fsf103200(__fsL103080){var __fso103319=__fsc103318(__fsL103080);if(__fso103319){if(__fso103319.__r||__fso103319.__c)return __fso103319;if(__fso103319.__b)return {__m:1}}return __fsf103201(__fsL103080);}
function __fsc103320(__fsL103080){
{__fsL103080.ms2=(__fsL103080.c.msgs[cxConv]||[]);
  __fsL103080.mv=(__fsL103080.ms2.filter(function(x){return x.id===__fsL103080.v})[0]);
  __fsL103080._vu=(__fsL103080.mv?cxSafeUrl(__fsL103080.mv.url||cxMemMedia[__fsL103080.mv.id]||"","voice"):"");
  if(__fsL103080._vu){__fsL103080.au=(new Audio(__fsL103080._vu));
   (__fsL103080.au.play()||Promise.resolve()).catch(function(){toast("语音播放失败")})}return {__b:1};}
}
function __fsf103201(__fsL103080){var __fso103321=__fsc103320(__fsL103080);if(__fso103321){if(__fso103321.__r||__fso103321.__c)return __fso103321;if(__fso103321.__b)return {__m:1}}return __fsf103202(__fsL103080);}
function __fsc103322(__fsL103080){
{
  __fsL103080.SR=(window.SpeechRecognition||window.webkitSpeechRecognition);
  if(!__fsL103080.SR){toast("当前浏览器不支持语音转文字，请打字");return {__b:1};}
  __fsL103080.rec=(new __fsL103080.SR());__fsL103080.rec.lang="zh-CN";__fsL103080.rec.interimResults=false;
  toast("请说话…");
  __fsL103080.rec.onresult=function(ev){var inp2=$("#cxInput");
   if(inp2)inp2.value+=ev.results[0][0].transcript};
  __fsL103080.rec.onerror=function(){toast("没听清，请再说一次")};
  __fsL103080.rec.start();return {__b:1};}
}
function __fsf103202(__fsL103080){var __fso103323=__fsc103322(__fsL103080);if(__fso103323){if(__fso103323.__r||__fso103323.__c)return __fso103323;if(__fso103323.__b)return {__m:1}}return __fsf103203(__fsL103080);}
function __fsc103324(__fsL103080){
cxModalTask();
return {__b:1};
}
function __fsf103203(__fsL103080){var __fso103325=__fsc103324(__fsL103080);if(__fso103325){if(__fso103325.__r||__fso103325.__c)return __fso103325;if(__fso103325.__b)return {__m:1}}return __fsf103204(__fsL103080);}
function __fsc103326(__fsL103080){
{
  __fsL103080.title2=(($("#tk-title").value||"").trim());
  if(!__fsL103080.title2){toast("请填任务标题");return {__b:1};}
  __fsL103080.scope=($("#tk-scope").value);__fsL103080.to=([]);
  if(__fsL103080.scope==="all")__fsL103080.to=__fsL103080.c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id});
  else if(__fsL103080.scope==="managers")__fsL103080.to=__fsL103080.c.people.filter(function(p){return p.title==="店长"}).map(function(p){return p.id});
  else __fsL103080.to=cxChecked("tk-mem");
  if(!__fsL103080.to.length){toast("请选择执行人");return {__b:1};}
  __fsL103080.due=(($("#tk-due").value||"").replace("T"," "));
  __fsL103080.task=({id:uid("tk"),title:__fsL103080.title2,desc:($("#tk-desc").value||"").trim(),
   from:"me",to:__fsL103080.to,due:__fsL103080.due,status:"待完成",doneBy:[],t:localToday()+" "+nowT()});
  __fsL103080.c.tasks.unshift(__fsL103080.task);
  __fsL103080.tm=(cxPushMsg("g:gall",{from:"me",kind:"task",title:__fsL103080.title2,
   text:__fsL103080.task.desc||__fsL103080.title2,due:__fsL103080.due,at:__fsL103080.to}));
  save();closeModal();cxTab="tasks";render();cxSimulate("g:gall",__fsL103080.tm);
  toast("任务已发布");return {__b:1};}
}
function __fsf103204(__fsL103080){var __fso103327=__fsc103326(__fsL103080);if(__fso103327){if(__fso103327.__r||__fso103327.__c)return __fso103327;if(__fso103327.__b)return {__m:1}}return __fsf103205(__fsL103080);}
function __fsc103328(__fsL103080){
{__fsL103080.t3=(__fsL103080.c.tasks.filter(function(x){return x.id===__fsL103080.v})[0]);
  if(__fsL103080.t3&&__fsL103080.t3.doneBy.indexOf("me")<0){__fsL103080.t3.doneBy.push("me");
   if(__fsL103080.t3.doneBy.length>=__fsL103080.t3.to.length)__fsL103080.t3.status="已完成";
   cxPushMsg("g:gall",{from:"me",kind:"sys",text:"任务「"+__fsL103080.t3.title+"」我已完成"});
   save();render();toast("已回执完成")}return {__b:1};}
}
function __fsf103205(__fsL103080){var __fso103329=__fsc103328(__fsL103080);if(__fso103329){if(__fso103329.__r||__fso103329.__c)return __fso103329;if(__fso103329.__b)return {__m:1}}return __fsf103206(__fsL103080);}
function __fsc103330(__fsL103080){
{__fsL103080.t4=(__fsL103080.c.tasks.filter(function(x){return x.id===__fsL103080.v})[0]);
  if(__fsL103080.t4){__fsL103080.rm=(cxPushMsg("g:gall",{from:"me",kind:"text",
    text:"催办：任务「"+__fsL103080.t4.title+"」还没完成的请尽快处理，截止 "+(__fsL103080.t4.due||"尽快")+"。",
    at:__fsL103080.t4.to.filter(function(id){return __fsL103080.t4.doneBy.indexOf(id)<0})}));
   save();toast("已催办");cxSimulate("g:gall",__fsL103080.rm)}return {__b:1};}
}
function __fsf103206(__fsL103080){var __fso103331=__fsc103330(__fsL103080);if(__fso103331){if(__fso103331.__r||__fso103331.__c)return __fso103331;if(__fso103331.__b)return {__m:1}}return __fsf103207(__fsL103080);}
function __fsc103332(__fsL103080){
__fsL103080.c.tasks=__fsL103080.c.tasks.filter(function(x){return x.id!==__fsL103080.v});
save();
render();
toast("任务已删除");
return {__b:1};
}
function __fsf103207(__fsL103080){var __fso103333=__fsc103332(__fsL103080);if(__fso103333){if(__fso103333.__r||__fso103333.__c)return __fso103333;if(__fso103333.__b)return {__m:1}}return __fsf103208(__fsL103080);}
function __fsc103334(__fsL103080){
{__fsL103080.p2=(cxPerson(__fsL103080.v));
  if(__fsL103080.p2.id==="me"){toast("自己的管理员不能取消");return {__b:1};}
  __fsL103080.p2.admin=!__fsL103080.p2.admin;save();render();
  toast(__fsL103080.p2.admin?"已设为通讯管理员":"已取消管理员");return {__b:1};}
}
function __fsf103208(__fsL103080){var __fso103335=__fsc103334(__fsL103080);if(__fso103335){if(__fso103335.__r||__fso103335.__c)return __fso103335;if(__fso103335.__b)return {__m:1}}return __fsf103209(__fsL103080);}
function __fsc103336(__fsL103080){
window._cxTmpAvatar="";
cxModalPerson({name:"",store:cxStores()[0]||"",title:"服务员",color:"#a97c3f",online:true},true);
return {__b:1};
}
function __fsf103209(__fsL103080){var __fso103337=__fsc103336(__fsL103080);if(__fso103337){if(__fso103337.__r||__fso103337.__c)return __fso103337;if(__fso103337.__b)return {__m:1}}return __fsf103210(__fsL103080);}
function __fsc103338(__fsL103080){
window._cxTmpAvatar="";
cxModalPerson(cxPerson(__fsL103080.v),false);
return {__b:1};
}
function __fsf103210(__fsL103080){var __fso103339=__fsc103338(__fsL103080);if(__fso103339){if(__fso103339.__r||__fso103339.__c)return __fso103339;if(__fso103339.__b)return {__m:1}}return __fsf103211(__fsL103080);}
function __fsc103340(__fsL103080){
{__fsL103080.p3=(cxPerson(__fsL103080.v));
  showModal("<h2>成员资料</h2>"
   +'<div class="row" style="gap:16px;align-items:center">'+cxAva(__fsL103080.p3,"lg")
   +'<span><b style="font-size:21px">'+esc(__fsL103080.p3.name)+"</b>"
   +(__fsL103080.p3.nick&&__fsL103080.p3.nick!==__fsL103080.p3.name?' <span class="muted">'+esc(__fsL103080.p3.nick)+"</span>":"")
   +"<br>"+cxTag(__fsL103080.p3)+'<br><span class="muted">'+esc(__fsL103080.p3.sign||"")+"</span>"
   +'<br><span class="muted">'+(__fsL103080.p3.online?"在线":"离线")
   +(__fsL103080.p3.phone?" · "+esc(maskPhone(__fsL103080.p3.phone)):"")+"</span></span></div>"
   +'<div class="foot" style="flex-wrap:wrap">'
   +(__fsL103080.p3.id!=="me"?'<button class="btn pri" data-cact="chat-with" data-v="'+esc(__fsL103080.p3.id)+'">私聊</button>'
     +'<button class="btn" disabled title="未接通">语音通话·未接通</button>'
     +'<button class="btn" disabled title="未接通">视频通话·未接通</button>'
     +'<button class="btn cx-sos" disabled title="未接通">紧急呼叫·未接通</button>':"")
   +'<button class="btn" data-cact="person-edit" data-v="'+esc(__fsL103080.p3.id)+'">改头衔资料</button>'
   +'<button class="btn" data-act="close">关闭</button></div>',true);return {__b:1};}
}
function __fsf103211(__fsL103080){var __fso103341=__fsc103340(__fsL103080);if(__fso103341){if(__fso103341.__r||__fso103341.__c)return __fso103341;if(__fso103341.__b)return {__m:1}}return __fsf103212(__fsL103080);}
function __fsc103342(__fsL103080){
__fsL103080.name3=(($("#pe-name").value||"").trim());
if(!__fsL103080.name3){toast("请填姓名");return {__b:1};}
__fsL103080.p4=(__fsL103080.v?cxPerson(__fsL103080.v):{id:uid("p"),avatar:""});
__fsL103080.p4.name=__fsL103080.name3;
__fsL103080.p4.nick=($("#pe-nick").value||"").trim();
__fsL103080.p4.store=($("#pe-store").value||"").trim();
__fsL103080.p4.title=($("#pe-title").value||"").trim();
__fsL103080.p4.dept=($("#pe-dept").value||"").trim();
__fsL103080.p4.phone=($("#pe-phone").value||"").trim();
if(__fsL103080.p4.phone&&!/^[0-9+\- ]{7,20}$/.test(__fsL103080.p4.phone)){toast("手机号不对，填7-20位号码");return {__b:1};}
if(__fsL103080.p4.phone&&__fsL103080.c.people.some(function(x){return x.id!==__fsL103080.p4.id&&x.phone===__fsL103080.p4.phone})){
   toast("这个手机号已经有人员在用，换一个号码");return {__b:1};}
}
function __fsc103343(__fsL103080){
__fsL103080.p4.contact=(($("#pe-contact")||{}).value||"").trim();
__fsL103080.pePass=(($("#pe-pass")||{}).value||"");
if(__fsL103080.pePass&&__fsL103080.pePass.length<6){toast("登录密码至少6位");return {__b:1};}
if(__fsL103080.pePass)__fsL103080.p4.passHash=personPassHash(__fsL103080.p4.id,__fsL103080.pePass);
[["discMin","#pe-discmin"],["discAmt","#pe-discamt"],["roundAmt","#pe-roundamt"]]
   .forEach(function(f){var v2=limNum(($(f[1])||{}).value);
    if(v2==null)delete __fsL103080.p4[f[0]];else __fsL103080.p4[f[0]]=v2});
if(__fsL103080.p4.discMin!=null&&(__fsL103080.p4.discMin<1||__fsL103080.p4.discMin>100)){toast("最低折扣填1-100，如80=最低8折");return {__b:1};}
}
function __fsc103344(__fsL103080){
if((__fsL103080.p4.discAmt!=null&&__fsL103080.p4.discAmt<0)||(__fsL103080.p4.roundAmt!=null&&__fsL103080.p4.roundAmt<0)){toast("折扣/抹零上限不能为负");return {__b:1};}
__fsL103080.p4.sign=($("#pe-sign").value||"").trim();
__fsL103080.p4.color=$("#pe-color").value;
__fsL103080.p4.admin=$("#pe-admin").checked;
__fsL103080.p4.online=$("#pe-online").checked;
if(window._cxTmpAvatar)__fsL103080.p4.avatar=window._cxTmpAvatar;
if(!__fsL103080.v){__fsL103080.c.people.push(__fsL103080.p4);
   __fsL103080.gall2=(cxGroup("gall"));
   if(__fsL103080.gall2&&__fsL103080.gall2.members.indexOf(__fsL103080.p4.id)<0)__fsL103080.gall2.members.push(__fsL103080.p4.id)}
save();
closeModal();
render();
toast("成员资料已保存");
return {__b:1};
}
function __fsf103212(__fsL103080){var __fso103345=__fsc103342(__fsL103080);if(!__fso103345)__fso103345=__fsc103343(__fsL103080);if(!__fso103345)__fso103345=__fsc103344(__fsL103080);if(__fso103345){if(__fso103345.__r||__fso103345.__c)return __fso103345;if(__fso103345.__b)return {__m:1}}return __fsf103213(__fsL103080);}
function __fsc103346(__fsL103080){
{
  __fsL103080.c.people=__fsL103080.c.people.filter(function(p){return p.id!==__fsL103080.v});
  __fsL103080.c.groups.forEach(function(g){g.members=g.members.filter(function(id){return id!==__fsL103080.v});
   g.admins=(g.admins||[]).filter(function(id){return id!==__fsL103080.v})});
  __fsL103080.c.contactGroups.forEach(function(cg){
   cg.members=cg.members.filter(function(id){return id!==__fsL103080.v})});
  save();closeModal();render();toast("成员已删除");return {__b:1};}
}
function __fsf103213(__fsL103080){var __fso103347=__fsc103346(__fsL103080);if(__fso103347){if(__fso103347.__r||__fso103347.__c)return __fso103347;if(__fso103347.__b)return {__m:1}}return __fsf103214(__fsL103080);}
function __fsc103348(__fsL103080){
cxModalCGroup(null);
return {__b:1};
}
function __fsf103214(__fsL103080){var __fso103349=__fsc103348(__fsL103080);if(__fso103349){if(__fso103349.__r||__fso103349.__c)return __fso103349;if(__fso103349.__b)return {__m:1}}return __fsf103215(__fsL103080);}
function __fsc103350(__fsL103080){
cxModalCGroup(__fsL103080.c.contactGroups.filter(function(x){return x.id===__fsL103080.v})[0]);
return {__b:1};
}
function __fsf103215(__fsL103080){var __fso103351=__fsc103350(__fsL103080);if(__fso103351){if(__fso103351.__r||__fso103351.__c)return __fso103351;if(__fso103351.__b)return {__m:1}}return __fsf103216(__fsL103080);}
function __fsc103352(__fsL103080){
{
  __fsL103080.cgName=(($("#cg-name").value||"").trim());
  if(!__fsL103080.cgName){toast("请填分组名称");return {__b:1};}
  __fsL103080.cgMem=(cxChecked("cg-mem"));
  if(__fsL103080.v){__fsL103080.cg=(__fsL103080.c.contactGroups.filter(function(x){return x.id===__fsL103080.v})[0]);
   __fsL103080.cg.name=__fsL103080.cgName;__fsL103080.cg.members=__fsL103080.cgMem}
  else __fsL103080.c.contactGroups.push({id:uid("cg"),name:__fsL103080.cgName,members:__fsL103080.cgMem});
  save();closeModal();render();toast("分组已保存");return {__b:1};}
}
function __fsf103216(__fsL103080){var __fso103353=__fsc103352(__fsL103080);if(__fso103353){if(__fso103353.__r||__fso103353.__c)return __fso103353;if(__fso103353.__b)return {__m:1}}return __fsf103217(__fsL103080);}
function __fsc103354(__fsL103080){
__fsL103080.c.contactGroups=__fsL103080.c.contactGroups.filter(function(x){return x.id!==__fsL103080.v});
save();
closeModal();
render();
toast("分组已删除");
return {__b:1};
}
function __fsf103217(__fsL103080){var __fso103355=__fsc103354(__fsL103080);if(__fso103355){if(__fso103355.__r||__fso103355.__c)return __fso103355;if(__fso103355.__b)return {__m:1}}return __fsf103218(__fsL103080);}
function __fsc103356(__fsL103080){
{__fsL103080.cg2=(__fsL103080.c.contactGroups.filter(function(x){return x.id===__fsL103080.v})[0]);
  if(!__fsL103080.cg2||!__fsL103080.cg2.members.length){toast("分组里还没有人");return {__b:1};}
  __fsL103080.exist=(__fsL103080.c.groups.filter(function(g){return g.name===__fsL103080.cg2.name+"群"})[0]);
  if(!__fsL103080.exist){__fsL103080.exist={id:uid("g"),name:__fsL103080.cg2.name+"群",kind:"group",
    members:["me"].concat(__fsL103080.cg2.members),owner:"me",admins:[],notice:"",pinned:""};
   __fsL103080.c.groups.push(__fsL103080.exist);save()}
  cxConv="g:"+__fsL103080.exist.id;cxTab="chat";render();return {__b:1};}
}
function __fsf103218(__fsL103080){var __fso103357=__fsc103356(__fsL103080);if(__fso103357){if(__fso103357.__r||__fso103357.__c)return __fso103357;if(__fso103357.__b)return {__m:1}}return __fsf103219(__fsL103080);}
function __fsc103358(__fsL103080){
{
  __fsL103080.c.attend.push({id:uid("at"),personId:"me",date:localToday(),in:nowT(),out:"",store:cxMe().store});
  cxPushMsg("g:gall",{from:"me",kind:"sys",
   text:cxMe().name+" 上班打卡 "+nowT()});
  save();render();toast("上班打卡成功 "+nowT());return {__b:1};}
}
function __fsf103219(__fsL103080){var __fso103359=__fsc103358(__fsL103080);if(__fso103359){if(__fso103359.__r||__fso103359.__c)return __fso103359;if(__fso103359.__b)return {__m:1}}return __fsf103220(__fsL103080);}
function __fsc103360(__fsL103080){
{
  __fsL103080.a2=(__fsL103080.c.attend.filter(function(x){return x.personId==="me"&&x.date===localToday()})[0]);
  if(__fsL103080.a2)__fsL103080.a2.out=nowT();save();render();toast("下班打卡成功 "+nowT());return {__b:1};}
}
function __fsf103220(__fsL103080){var __fso103361=__fsc103360(__fsL103080);if(__fso103361){if(__fso103361.__r||__fso103361.__c)return __fso103361;if(__fso103361.__b)return {__m:1}}return __fsf103221(__fsL103080);}
function __fsc103362(__fsL103080){
cxModalApproveNew();
return {__b:1};
}
function __fsf103221(__fsL103080){var __fso103363=__fsc103362(__fsL103080);if(__fso103363){if(__fso103363.__r||__fso103363.__c)return __fso103363;if(__fso103363.__b)return {__m:1}}return __fsf103222(__fsL103080);}
