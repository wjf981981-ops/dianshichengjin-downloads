function __fsg103123(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "read-detail":{__m=1;var __fso103463=__fsc103462(__fsL103080);if(__fso103463){if(__fso103463.__r||__fso103463.__c)return __fso103463;if(__fso103463.__b)return {__m:1}}return __fsf103198(__fsL103080)}}if(__m===2)return __fsf103198(__fsL103080);if(__m)return {__m:1};return __fsg103124(__fsL103080);}
function __fsc103464(__fsL103080){
{closeModal();
  __fsL103080.m2=(cxPushMsg(cxConv,{from:"me",kind:"text",text:"提醒：上面的消息还没看的请尽快看并回复。"}));
  render();cxScrollMsgs();cxSimulate(cxConv,__fsL103080.m2);toast("已提醒");return {__b:1};}
}
function __fsg103124(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "read-remind":{__m=1;var __fso103465=__fsc103464(__fsL103080);if(__fso103465){if(__fso103465.__r||__fso103465.__c)return __fso103465;if(__fso103465.__b)return {__m:1}}return __fsf103199(__fsL103080)}}if(__m===2)return __fsf103199(__fsL103080);if(__m)return {__m:1};return __fsg103125(__fsL103080);}
function __fsc103466(__fsL103080){
{__fsL103080.ms=(__fsL103080.c.msgs[cxConv]||[]);
  __fsL103080.mm2=(__fsL103080.ms.filter(function(x){return x.id===__fsL103080.v})[0]);
  __fsL103080._iu=(__fsL103080.mm2?cxSafeUrl(__fsL103080.mm2.url||cxMemMedia[__fsL103080.mm2.id]||"","img"):"");
  if(__fsL103080._iu)showModal('<img src="'+esc(__fsL103080._iu)+'" style="max-width:100%;border-radius:14px" alt="图片">'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);return {__b:1};}
}
function __fsg103125(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "img-view":{__m=1;var __fso103467=__fsc103466(__fsL103080);if(__fso103467){if(__fso103467.__r||__fso103467.__c)return __fso103467;if(__fso103467.__b)return {__m:1}}return __fsf103200(__fsL103080)}}if(__m===2)return __fsf103200(__fsL103080);if(__m)return {__m:1};return __fsg103126(__fsL103080);}
function __fsc103468(__fsL103080){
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
function __fsg103126(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "voice-msg":{__m=1;var __fso103469=__fsc103468(__fsL103080);if(__fso103469){if(__fso103469.__r||__fso103469.__c)return __fso103469;if(__fso103469.__b)return {__m:1}}return __fsf103201(__fsL103080)}}if(__m===2)return __fsf103201(__fsL103080);if(__m)return {__m:1};return __fsg103127(__fsL103080);}
function __fsc103470(__fsL103080){
{__fsL103080.ms2=(__fsL103080.c.msgs[cxConv]||[]);
  __fsL103080.mv=(__fsL103080.ms2.filter(function(x){return x.id===__fsL103080.v})[0]);
  __fsL103080._vu=(__fsL103080.mv?cxSafeUrl(__fsL103080.mv.url||cxMemMedia[__fsL103080.mv.id]||"","voice"):"");
  if(__fsL103080._vu){__fsL103080.au=(new Audio(__fsL103080._vu));
   (__fsL103080.au.play()||Promise.resolve()).catch(function(){toast("语音播放失败")})}return {__b:1};}
}
function __fsg103127(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "voice-play":{__m=1;var __fso103471=__fsc103470(__fsL103080);if(__fso103471){if(__fso103471.__r||__fso103471.__c)return __fso103471;if(__fso103471.__b)return {__m:1}}return __fsf103202(__fsL103080)}}if(__m===2)return __fsf103202(__fsL103080);if(__m)return {__m:1};return __fsg103128(__fsL103080);}
function __fsc103472(__fsL103080){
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
function __fsg103128(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "speech-text":{__m=1;var __fso103473=__fsc103472(__fsL103080);if(__fso103473){if(__fso103473.__r||__fso103473.__c)return __fso103473;if(__fso103473.__b)return {__m:1}}return __fsf103203(__fsL103080)}}if(__m===2)return __fsf103203(__fsL103080);if(__m)return {__m:1};return __fsg103129(__fsL103080);}
function __fsc103474(__fsL103080){
cxModalTask();
return {__b:1};
}
function __fsg103129(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "task-new":{__m=1;var __fso103475=__fsc103474(__fsL103080);if(__fso103475){if(__fso103475.__r||__fso103475.__c)return __fso103475;if(__fso103475.__b)return {__m:1}}return __fsf103204(__fsL103080)}}if(__m===2)return __fsf103204(__fsL103080);if(__m)return {__m:1};return __fsg103130(__fsL103080);}
function __fsc103476(__fsL103080){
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
function __fsg103130(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "task-save":{__m=1;var __fso103477=__fsc103476(__fsL103080);if(__fso103477){if(__fso103477.__r||__fso103477.__c)return __fso103477;if(__fso103477.__b)return {__m:1}}return __fsf103205(__fsL103080)}}if(__m===2)return __fsf103205(__fsL103080);if(__m)return {__m:1};return __fsg103131(__fsL103080);}
function __fsc103478(__fsL103080){
{__fsL103080.t3=(__fsL103080.c.tasks.filter(function(x){return x.id===__fsL103080.v})[0]);
  if(__fsL103080.t3&&__fsL103080.t3.doneBy.indexOf("me")<0){__fsL103080.t3.doneBy.push("me");
   if(__fsL103080.t3.doneBy.length>=__fsL103080.t3.to.length)__fsL103080.t3.status="已完成";
   cxPushMsg("g:gall",{from:"me",kind:"sys",text:"任务「"+__fsL103080.t3.title+"」我已完成"});
   save();render();toast("已回执完成")}return {__b:1};}
}
function __fsg103131(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "task-done":{__m=1;var __fso103479=__fsc103478(__fsL103080);if(__fso103479){if(__fso103479.__r||__fso103479.__c)return __fso103479;if(__fso103479.__b)return {__m:1}}return __fsf103206(__fsL103080)}}if(__m===2)return __fsf103206(__fsL103080);if(__m)return {__m:1};return __fsg103132(__fsL103080);}
function __fsc103480(__fsL103080){
{__fsL103080.t4=(__fsL103080.c.tasks.filter(function(x){return x.id===__fsL103080.v})[0]);
  if(__fsL103080.t4){__fsL103080.rm=(cxPushMsg("g:gall",{from:"me",kind:"text",
    text:"催办：任务「"+__fsL103080.t4.title+"」还没完成的请尽快处理，截止 "+(__fsL103080.t4.due||"尽快")+"。",
    at:__fsL103080.t4.to.filter(function(id){return __fsL103080.t4.doneBy.indexOf(id)<0})}));
   save();toast("已催办");cxSimulate("g:gall",__fsL103080.rm)}return {__b:1};}
}
function __fsg103132(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "task-remind":{__m=1;var __fso103481=__fsc103480(__fsL103080);if(__fso103481){if(__fso103481.__r||__fso103481.__c)return __fso103481;if(__fso103481.__b)return {__m:1}}return __fsf103207(__fsL103080)}}if(__m===2)return __fsf103207(__fsL103080);if(__m)return {__m:1};return __fsg103133(__fsL103080);}
function __fsc103482(__fsL103080){
__fsL103080.c.tasks=__fsL103080.c.tasks.filter(function(x){return x.id!==__fsL103080.v});
save();
render();
toast("任务已删除");
return {__b:1};
}
function __fsg103133(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "task-del":{__m=1;var __fso103483=__fsc103482(__fsL103080);if(__fso103483){if(__fso103483.__r||__fso103483.__c)return __fso103483;if(__fso103483.__b)return {__m:1}}return __fsf103208(__fsL103080)}}if(__m===2)return __fsf103208(__fsL103080);if(__m)return {__m:1};return __fsg103134(__fsL103080);}
function __fsc103484(__fsL103080){
{__fsL103080.p2=(cxPerson(__fsL103080.v));
  if(__fsL103080.p2.id==="me"){toast("自己的管理员不能取消");return {__b:1};}
  __fsL103080.p2.admin=!__fsL103080.p2.admin;save();render();
  toast(__fsL103080.p2.admin?"已设为通讯管理员":"已取消管理员");return {__b:1};}
}
function __fsg103134(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "toggle-admin":{__m=1;var __fso103485=__fsc103484(__fsL103080);if(__fso103485){if(__fso103485.__r||__fso103485.__c)return __fso103485;if(__fso103485.__b)return {__m:1}}return __fsf103209(__fsL103080)}}if(__m===2)return __fsf103209(__fsL103080);if(__m)return {__m:1};return __fsg103135(__fsL103080);}
function __fsc103486(__fsL103080){
window._cxTmpAvatar="";
cxModalPerson({name:"",store:cxStores()[0]||"",title:"服务员",color:"#a97c3f",online:true},true);
return {__b:1};
}
function __fsg103135(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "person-add":{__m=1;var __fso103487=__fsc103486(__fsL103080);if(__fso103487){if(__fso103487.__r||__fso103487.__c)return __fso103487;if(__fso103487.__b)return {__m:1}}return __fsf103210(__fsL103080)}}if(__m===2)return __fsf103210(__fsL103080);if(__m)return {__m:1};return __fsg103136(__fsL103080);}
function __fsc103488(__fsL103080){
window._cxTmpAvatar="";
cxModalPerson(cxPerson(__fsL103080.v),false);
return {__b:1};
}
function __fsg103136(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "person-edit":{__m=1;var __fso103489=__fsc103488(__fsL103080);if(__fso103489){if(__fso103489.__r||__fso103489.__c)return __fso103489;if(__fso103489.__b)return {__m:1}}return __fsf103211(__fsL103080)}}if(__m===2)return __fsf103211(__fsL103080);if(__m)return {__m:1};return __fsg103137(__fsL103080);}
function __fsc103490(__fsL103080){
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
function __fsg103137(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "person-card":{__m=1;var __fso103491=__fsc103490(__fsL103080);if(__fso103491){if(__fso103491.__r||__fso103491.__c)return __fso103491;if(__fso103491.__b)return {__m:1}}return __fsf103212(__fsL103080)}}if(__m===2)return __fsf103212(__fsL103080);if(__m)return {__m:1};return __fsg103138(__fsL103080);}
function __fsc103492(__fsL103080){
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
function __fsc103493(__fsL103080){
__fsL103080.p4.contact=(($("#pe-contact")||{}).value||"").trim();
__fsL103080.pePass=(($("#pe-pass")||{}).value||"");
if(__fsL103080.pePass&&__fsL103080.pePass.length<6){toast("登录密码至少6位");return {__b:1};}
if(__fsL103080.pePass)__fsL103080.p4.passHash=personPassHash(__fsL103080.p4.id,__fsL103080.pePass);
[["discMin","#pe-discmin"],["discAmt","#pe-discamt"],["roundAmt","#pe-roundamt"]]
   .forEach(function(f){var v2=limNum(($(f[1])||{}).value);
    if(v2==null)delete __fsL103080.p4[f[0]];else __fsL103080.p4[f[0]]=v2});
if(__fsL103080.p4.discMin!=null&&(__fsL103080.p4.discMin<1||__fsL103080.p4.discMin>100)){toast("最低折扣填1-100，如80=最低8折");return {__b:1};}
}
function __fsc103494(__fsL103080){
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
function __fsg103138(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "person-save":{__m=1;var __fso103495=__fsc103492(__fsL103080);if(!__fso103495)__fso103495=__fsc103493(__fsL103080);if(!__fso103495)__fso103495=__fsc103494(__fsL103080);if(__fso103495){if(__fso103495.__r||__fso103495.__c)return __fso103495;if(__fso103495.__b)return {__m:1}}return __fsf103213(__fsL103080)}}if(__m===2)return __fsf103213(__fsL103080);if(__m)return {__m:1};return __fsg103139(__fsL103080);}
function __fsc103496(__fsL103080){
{
  __fsL103080.c.people=__fsL103080.c.people.filter(function(p){return p.id!==__fsL103080.v});
  __fsL103080.c.groups.forEach(function(g){g.members=g.members.filter(function(id){return id!==__fsL103080.v});
   g.admins=(g.admins||[]).filter(function(id){return id!==__fsL103080.v})});
  __fsL103080.c.contactGroups.forEach(function(cg){
   cg.members=cg.members.filter(function(id){return id!==__fsL103080.v})});
  save();closeModal();render();toast("成员已删除");return {__b:1};}
}
function __fsg103139(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "person-del":{__m=1;var __fso103497=__fsc103496(__fsL103080);if(__fso103497){if(__fso103497.__r||__fso103497.__c)return __fso103497;if(__fso103497.__b)return {__m:1}}return __fsf103214(__fsL103080)}}if(__m===2)return __fsf103214(__fsL103080);if(__m)return {__m:1};return __fsg103140(__fsL103080);}
function __fsc103498(__fsL103080){
cxModalCGroup(null);
return {__b:1};
}
function __fsg103140(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "cgroup-new":{__m=1;var __fso103499=__fsc103498(__fsL103080);if(__fso103499){if(__fso103499.__r||__fso103499.__c)return __fso103499;if(__fso103499.__b)return {__m:1}}return __fsf103215(__fsL103080)}}if(__m===2)return __fsf103215(__fsL103080);if(__m)return {__m:1};return __fsg103141(__fsL103080);}
function __fsc103500(__fsL103080){
cxModalCGroup(__fsL103080.c.contactGroups.filter(function(x){return x.id===__fsL103080.v})[0]);
return {__b:1};
}
function __fsg103141(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "cgroup-edit":{__m=1;var __fso103501=__fsc103500(__fsL103080);if(__fso103501){if(__fso103501.__r||__fso103501.__c)return __fso103501;if(__fso103501.__b)return {__m:1}}return __fsf103216(__fsL103080)}}if(__m===2)return __fsf103216(__fsL103080);if(__m)return {__m:1};return __fsg103142(__fsL103080);}
function __fsc103502(__fsL103080){
{
  __fsL103080.cgName=(($("#cg-name").value||"").trim());
  if(!__fsL103080.cgName){toast("请填分组名称");return {__b:1};}
  __fsL103080.cgMem=(cxChecked("cg-mem"));
  if(__fsL103080.v){__fsL103080.cg=(__fsL103080.c.contactGroups.filter(function(x){return x.id===__fsL103080.v})[0]);
   __fsL103080.cg.name=__fsL103080.cgName;__fsL103080.cg.members=__fsL103080.cgMem}
  else __fsL103080.c.contactGroups.push({id:uid("cg"),name:__fsL103080.cgName,members:__fsL103080.cgMem});
  save();closeModal();render();toast("分组已保存");return {__b:1};}
}
function __fsg103142(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "cgroup-save":{__m=1;var __fso103503=__fsc103502(__fsL103080);if(__fso103503){if(__fso103503.__r||__fso103503.__c)return __fso103503;if(__fso103503.__b)return {__m:1}}return __fsf103217(__fsL103080)}}if(__m===2)return __fsf103217(__fsL103080);if(__m)return {__m:1};return __fsg103143(__fsL103080);}
function __fsc103504(__fsL103080){
__fsL103080.c.contactGroups=__fsL103080.c.contactGroups.filter(function(x){return x.id!==__fsL103080.v});
save();
closeModal();
render();
toast("分组已删除");
return {__b:1};
}
function __fsg103143(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "cgroup-del":{__m=1;var __fso103505=__fsc103504(__fsL103080);if(__fso103505){if(__fso103505.__r||__fso103505.__c)return __fso103505;if(__fso103505.__b)return {__m:1}}return __fsf103218(__fsL103080)}}if(__m===2)return __fsf103218(__fsL103080);if(__m)return {__m:1};return __fsg103144(__fsL103080);}
function __fsc103506(__fsL103080){
{__fsL103080.cg2=(__fsL103080.c.contactGroups.filter(function(x){return x.id===__fsL103080.v})[0]);
  if(!__fsL103080.cg2||!__fsL103080.cg2.members.length){toast("分组里还没有人");return {__b:1};}
  __fsL103080.exist=(__fsL103080.c.groups.filter(function(g){return g.name===__fsL103080.cg2.name+"群"})[0]);
  if(!__fsL103080.exist){__fsL103080.exist={id:uid("g"),name:__fsL103080.cg2.name+"群",kind:"group",
    members:["me"].concat(__fsL103080.cg2.members),owner:"me",admins:[],notice:"",pinned:""};
   __fsL103080.c.groups.push(__fsL103080.exist);save()}
  cxConv="g:"+__fsL103080.exist.id;cxTab="chat";render();return {__b:1};}
}
function __fsg103144(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "cgroup-chat":{__m=1;var __fso103507=__fsc103506(__fsL103080);if(__fso103507){if(__fso103507.__r||__fso103507.__c)return __fso103507;if(__fso103507.__b)return {__m:1}}return __fsf103219(__fsL103080)}}if(__m===2)return __fsf103219(__fsL103080);if(__m)return {__m:1};return __fsg103145(__fsL103080);}
function __fsc103508(__fsL103080){
{
  __fsL103080.c.attend.push({id:uid("at"),personId:"me",date:localToday(),in:nowT(),out:"",store:cxMe().store});
  cxPushMsg("g:gall",{from:"me",kind:"sys",
   text:cxMe().name+" 上班打卡 "+nowT()});
  save();render();toast("上班打卡成功 "+nowT());return {__b:1};}
}
function __fsg103145(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "clock-in":{__m=1;var __fso103509=__fsc103508(__fsL103080);if(__fso103509){if(__fso103509.__r||__fso103509.__c)return __fso103509;if(__fso103509.__b)return {__m:1}}return __fsf103220(__fsL103080)}}if(__m===2)return __fsf103220(__fsL103080);if(__m)return {__m:1};return __fsg103146(__fsL103080);}
function __fsc103510(__fsL103080){
{
  __fsL103080.a2=(__fsL103080.c.attend.filter(function(x){return x.personId==="me"&&x.date===localToday()})[0]);
  if(__fsL103080.a2)__fsL103080.a2.out=nowT();save();render();toast("下班打卡成功 "+nowT());return {__b:1};}
}
function __fsg103146(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "clock-out":{__m=1;var __fso103511=__fsc103510(__fsL103080);if(__fso103511){if(__fso103511.__r||__fso103511.__c)return __fso103511;if(__fso103511.__b)return {__m:1}}return __fsf103221(__fsL103080)}}if(__m===2)return __fsf103221(__fsL103080);if(__m)return {__m:1};return __fsg103147(__fsL103080);}
function __fsc103512(__fsL103080){
cxModalApproveNew();
return {__b:1};
}
function __fsg103147(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "approve-new":{__m=1;var __fso103513=__fsc103512(__fsL103080);if(__fso103513){if(__fso103513.__r||__fso103513.__c)return __fso103513;if(__fso103513.__b)return {__m:1}}return __fsf103222(__fsL103080)}}if(__m===2)return __fsf103222(__fsL103080);if(__m)return {__m:1};return __fsg103148(__fsL103080);}
function __fsc103514(__fsL103080){
{
  __fsL103080.reason=(($("#ap-reason").value||"").trim());
  if(!__fsL103080.reason){toast("请填事由");return {__b:1};}
  __fsL103080.ap=({id:uid("ap"),personId:"me",type:$("#ap-type").value,
   from:$("#ap-from").value,to:$("#ap-to").value,
   days:parseFloat($("#ap-days").value)||0,reason:__fsL103080.reason,
   status:"待审批",approver:"",reply:"",t:localToday()+" "+nowT()});
  __fsL103080.c.approvals.unshift(__fsL103080.ap);
  cxPushMsg("g:gmgr",{from:"me",kind:"text",
   text:"提交"+__fsL103080.ap.type+"申请："+__fsL103080.ap.from+" 至 "+__fsL103080.ap.to+"，"+__fsL103080.reason+"。请管理员审批。",
   at:__fsL103080.c.people.filter(function(p){return p.admin&&p.id!=="me"}).map(function(p){return p.id})});
  save();closeModal();render();toast("申请已提交，等待审批");return {__b:1};}
}
function __fsg103148(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "approve-save":{__m=1;var __fso103515=__fsc103514(__fsL103080);if(__fso103515){if(__fso103515.__b)break;if(__fso103515.__r||__fso103515.__c)return __fso103515}}case "approve-yes":{__m=2}}if(__m===2)return __fsf103223(__fsL103080);if(__m)return {__m:1};return __fsg103149(__fsL103080);}
function __fsc103516(__fsL103080){
{
  __fsL103080.ap2=(__fsL103080.c.approvals.filter(function(x){return x.id===__fsL103080.v})[0]);
  if(__fsL103080.ap2){__fsL103080.ap2.status=__fsL103080.act==="approve-yes"?"已通过":"已拒绝";__fsL103080.ap2.approver="me";
   __fsL103080.ap2.reply=__fsL103080.act==="approve-yes"?"同意，注意交接。":"暂不同意，请调整后重新申请。";
   if(__fsL103080.ap2.personId!=="me")cxPushMsg("p:"+__fsL103080.ap2.personId,{from:"me",kind:"text",
    text:"你的"+__fsL103080.ap2.type+"申请"+__fsL103080.ap2.status+"。"+__fsL103080.ap2.reply});
   save();render();toast("已"+__fsL103080.ap2.status)}return {__b:1};}
}
function __fsg103149(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "approve-no":{__m=1;var __fso103517=__fsc103516(__fsL103080);if(__fso103517){if(__fso103517.__r||__fso103517.__c)return __fso103517;if(__fso103517.__b)return {__m:1}}return __fsf103224(__fsL103080)}}if(__m===2)return __fsf103224(__fsL103080);if(__m)return {__m:1};return __fsg103150(__fsL103080);}
function __fsc103518(__fsL103080){
cxModalShiftAdd();
return {__b:1};
}
function __fsg103150(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "shift-add":{__m=1;var __fso103519=__fsc103518(__fsL103080);if(__fso103519){if(__fso103519.__r||__fso103519.__c)return __fso103519;if(__fso103519.__b)return {__m:1}}return __fsf103225(__fsL103080)}}if(__m===2)return __fsf103225(__fsL103080);if(__m)return {__m:1};return __fsg103151(__fsL103080);}
function __fsc103520(__fsL103080){
{
  __fsL103080.mem2=(cxChecked("sh-mem"));
  if(!__fsL103080.mem2.length){toast("请选择员工");return {__b:1};}
  __fsL103080.dt=($("#sh-date").value);__fsL103080.st=($("#sh-store").value);__fsL103080.sh=($("#sh-shift").value);
  __fsL103080.mem2.forEach(function(id){
   __fsL103080.c.shifts=__fsL103080.c.shifts.filter(function(s){
    return !(s.date===__fsL103080.dt&&s.personId===id)});
   __fsL103080.c.shifts.push({id:uid("sh"),date:__fsL103080.dt,store:__fsL103080.st,personId:id,shift:__fsL103080.sh})});
  save();closeModal();render();toast("排班已保存");return {__b:1};}
}
function __fsg103151(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "shift-save":{__m=1;var __fso103521=__fsc103520(__fsL103080);if(__fso103521){if(__fso103521.__r||__fso103521.__c)return __fso103521;if(__fso103521.__b)return {__m:1}}return __fsf103226(__fsL103080)}}if(__m===2)return __fsf103226(__fsL103080);if(__m)return {__m:1};return __fsg103152(__fsL103080);}
function __fsc103522(__fsL103080){
__fsL103080.c.shifts=__fsL103080.c.shifts.filter(function(s){return s.id!==__fsL103080.v});
save();
render();
toast("已删除该班次");
return {__b:1};
}
function __fsg103152(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "shift-del":{__m=1;var __fso103523=__fsc103522(__fsL103080);if(__fso103523){if(__fso103523.__r||__fso103523.__c)return __fso103523;if(__fso103523.__b)return {__m:1}}return __fsf103227(__fsL103080)}}if(__m===2)return __fsf103227(__fsL103080);if(__m)return {__m:1};return __fsg103153(__fsL103080);}
function __fsc103524(__fsL103080){
{
  __fsL103080.t0=(localToday());
  __fsL103080.lines=(cxStores().map(function(st){
   var ss=__fsL103080.c.shifts.filter(function(s){return s.date===__fsL103080.t0&&s.store===st});
   return st+"："+(ss.length?ss.map(function(s){
    return cxPerson(s.personId).name+" "+s.shift}).join("；"):"未排班")}).join("\n"));
  __fsL103080.sm=(cxPushMsg("g:gall",{from:"me",kind:"notice",title:"今日排班通知 "+__fsL103080.t0,
   text:__fsL103080.lines,at:__fsL103080.c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id})}));
  save();cxConv="g:gall";cxTab="chat";render();cxScrollMsgs();
  cxSimulate("g:gall",__fsL103080.sm);toast("排班通知已发布到全员群");return {__b:1};}
}
function __fsg103153(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "shift-publish":{__m=1;var __fso103525=__fsc103524(__fsL103080);if(__fso103525){if(__fso103525.__r||__fso103525.__c)return __fso103525;if(__fso103525.__b)return {__m:1}}return __fsf103228(__fsL103080)}}if(__m===2)return __fsf103228(__fsL103080);if(__m)return {__m:1};return __fsg103154(__fsL103080);}
function __fsc103526(__fsL103080){
{__fsL103080.me=(cxMe());
  __fsL103080.me.name=($("#pf-name").value||__fsL103080.me.name).trim()||__fsL103080.me.name;
  __fsL103080.me.nick=($("#pf-nick").value||"").trim();
  __fsL103080.me.store=($("#pf-store").value||"").trim();
  __fsL103080.me.title=($("#pf-title").value||"").trim();
  __fsL103080.me.dept=($("#pf-dept").value||"").trim();
  __fsL103080.me.phone=($("#pf-phone").value||"").trim();
  __fsL103080.me.sign=($("#pf-sign").value||"").trim();
  __fsL103080.me.color=$("#pf-color").value;
  save();render();toast("资料已保存");return {__b:1};}
}
function __fsg103154(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "profile-save":{__m=1;var __fso103527=__fsc103526(__fsL103080);if(__fso103527){if(__fso103527.__r||__fso103527.__c)return __fso103527;if(__fso103527.__b)return {__m:1}}return __fsf103229(__fsL103080)}}if(__m===2)return __fsf103229(__fsL103080);if(__m)return {__m:1};return __fsg103155(__fsL103080);}
function __fsc103528(__fsL103080){
cxMe().avatar="";
save();
render();
toast("已清除头像");
return {__b:1};
}
function __fsg103155(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "avatar-clear":{__m=1;var __fso103529=__fsc103528(__fsL103080);if(__fso103529){if(__fso103529.__b)break;if(__fso103529.__r||__fso103529.__c)return __fso103529}}}if(__m===2)return null;if(__m)return {__m:1};return null;}
function __fsc103531(__fsL103080){
__fsL103080.el=(__fsL103080.e.target.closest("[data-cact]"));
if(!__fsL103080.el)return {__r:1,v:undefined};
__fsL103080.act=(__fsL103080.el.getAttribute("data-cact"));__fsL103080.v=(__fsL103080.el.getAttribute("data-v"));__fsL103080.c=(cxEnsure());
__fsL103080.__fsdisc103081=(__fsL103080.act);var __fso103530=__fsg103082(__fsL103080);if(__fso103530&&(__fso103530.__r||__fso103530.__c))return __fso103530;
}
document.addEventListener("click",function (e){var __fsL103080={__this:this,__args:arguments};__fsL103080.e=e;var __hs=[__fsc103531];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103080);if(__o&&__o.__r)return __o.v}});

