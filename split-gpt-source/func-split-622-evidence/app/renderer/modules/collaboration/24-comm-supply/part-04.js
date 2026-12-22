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
function __fsc103074(__fsL103073){
cxEndCall(true);
__fsL103073.opts=__fsL103073.opts||{};
__fsL103073.isGroup=(!!cxGroup(__fsL103073.target));
__fsL103073.name=(__fsL103073.opts.name||(__fsL103073.isGroup?cxGroup(__fsL103073.target).name:cxPerson(__fsL103073.target).name));
__fsL103073.sub=(__fsL103073.opts.sub||(__fsL103073.isGroup?cxGroup(__fsL103073.target).members.length+" 人群通话"
  :cxPerson(__fsL103073.target).store+" · "+cxPerson(__fsL103073.target).title));
cxCall={target:__fsL103073.target,kind:__fsL103073.kind,urgent:!!__fsL103073.urgent,sec:0,connected:false,muted:false,speaker:true,cam:__fsL103073.kind==="video",stream:null,timer:null,conv:__fsL103073.opts.conv||"",members:__fsL103073.opts.members||[]};
showModal('<div class="cx-call">'
  +(__fsL103073.urgent?'<div class="cx-st bad" style="font-size:14px;padding:6px 16px">紧急呼叫</div>':"")
  +(__fsL103073.kind==="video"?'<div style="margin-top:10px"><video class="self" id="cxCallVideo" autoplay playsinline muted></video>'
     +'<div class="muted" id="cxCallCamNote">正在打开摄像头…</div></div>'
    :cxAva(__fsL103073.isGroup||__fsL103073.target==="multi"?{name:__fsL103073.target==="multi"?"多":"群",color:"#141519"}:cxPerson(__fsL103073.target),"lg"))
  +'<div class="cx-cname">'+esc(__fsL103073.name)+'</div><div class="muted">'+esc(__fsL103073.sub)+"</div>"
  +'<div class="cx-cstat" id="cxCallStat">'+(__fsL103073.urgent?"模拟紧急呼叫（通讯未接通）":"模拟呼叫（通讯未接通）")+"</div>"
  +'<div class="cx-call-btns">'
  +'<button id="cxBtnMute" data-cact="call-mute">'+cxCallIcon("mic")+"静音</button>"
  +'<button id="cxBtnSpeaker" class="on" data-cact="call-speaker">'+cxCallIcon("spk")+"扬声器</button>"
  +(__fsL103073.kind==="video"?'<button id="cxBtnCam" class="on" data-cact="call-cam">'+cxCallIcon("video")+"摄像头</button>":"")
  +'<button class="hang" data-cact="call-hang">'+cxCallIcon("hang")+"挂断</button>"
  +"</div></div>",true);
}
function __fsc103075(__fsL103073){
if(__fsL103073.kind==="video"&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
  navigator.mediaDevices.getUserMedia({video:true,audio:true}).then(function(st){
   if(!cxCall){st.getTracks().forEach(function(t){t.stop()});return}
   cxCall.stream=st;var v=$("#cxCallVideo");if(v)v.srcObject=st;
   var n=$("#cxCallCamNote");if(n)n.textContent="我的画面（模拟通话，未接通）";
  }).catch(function(){var n=$("#cxCallCamNote");
   if(n)n.textContent="摄像头未授权（模拟通话，未接通）"})}
 else if(__fsL103073.kind==="video"){__fsL103073.n2=($("#cxCallCamNote"));
  if(__fsL103073.n2)__fsL103073.n2.textContent="当前设备不支持摄像头（模拟通话，未接通）"}
}
function __fsc103076(__fsL103073){
setTimeout(function(){if(!cxCall)return;cxCall.connected=true;
  var s=$("#cxCallStat");if(s)s.textContent="模拟通话中（通讯未接通）00:00";
  cxCall.timer=setInterval(function(){if(!cxCall)return;cxCall.sec++;
   var s2=$("#cxCallStat");if(s2)s2.textContent="模拟通话中（通讯未接通）"
    +String(Math.floor(cxCall.sec/60)).padStart(2,"0")+":"
    +String(cxCall.sec%60).padStart(2,"0")},1000)},__fsL103073.urgent?900:1600)
}
function cxStartCall(target,kind,urgent,opts){var __fsL103073={__this:this,__args:arguments};__fsL103073.target=target;__fsL103073.kind=kind;__fsL103073.urgent=urgent;__fsL103073.opts=opts;var __hs=[__fsc103074,__fsc103075,__fsc103076];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103073);if(__o&&__o.__r)return __o.v}}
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
function __fsc103078(__fsL103077){
__fsL103077.fi=($("#cxFileImg"));__fsL103077.fv=($("#cxFileVideo"));__fsL103077.fd=($("#cxFileDoc"));__fsL103077.inp=($("#cxInput"));
if(__fsL103077.fi)__fsL103077.fi.addEventListener("change",function(){cxSendFile(__fsL103077.fi.files[0],"img")});
if(__fsL103077.fv)__fsL103077.fv.addEventListener("change",function(){cxSendFile(__fsL103077.fv.files[0],"video")});
if(__fsL103077.fd)__fsL103077.fd.addEventListener("change",function(){cxSendFile(__fsL103077.fd.files[0],"file")});
if(__fsL103077.inp){__fsL103077.inp.addEventListener("keydown",function(e){
   if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();cxSendText()}})}
__fsL103077.q=($("#cxQ"));
if(__fsL103077.q)__fsL103077.q.addEventListener("input",function(){cxQ=__fsL103077.q.value;
  var l=$("#cxConvList");if(l)l.innerHTML=cxConvListHtml()});
__fsL103077.q2=($("#cxQ2"));
if(__fsL103077.q2)__fsL103077.q2.addEventListener("input",function(){cxQ=__fsL103077.q2.value;
  var pos=__fsL103077.q2.selectionStart;render();var nq=$("#cxQ2");
  if(nq){nq.focus();try{nq.setSelectionRange(pos,pos)}catch(e){}}});
__fsL103077.pa=($("#pf-avatar"));
if(__fsL103077.pa)__fsL103077.pa.addEventListener("change",function(){
  cxReadImage(__fsL103077.pa,function(url){cxMe().avatar=url;save();render();toast("头像已更新")})});
__fsL103077.sq=($("#spQ"));
}
function __fsc103079(__fsL103077){
if(__fsL103077.sq)__fsL103077.sq.addEventListener("input",function(){spQ=__fsL103077.sq.value;
  var pos2=__fsL103077.sq.selectionStart;render();var ns=$("#spQ");
  if(ns){ns.focus();try{ns.setSelectionRange(pos2,pos2)}catch(e){}}});
cxScrollMsgs()
}
function cxBindChatInputs(){var __fsL103077={__this:this,__args:arguments};var __hs=[__fsc103078,__fsc103079];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103077);if(__o&&__o.__r)return __o.v}}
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
function __fsc103230(__fsL103080){
cxTab=__fsL103080.v;
render();
return {__b:1};
}
function __fsf103156(__fsL103080){var __fso103231=__fsc103230(__fsL103080);if(__fso103231){if(__fso103231.__r||__fso103231.__c)return __fso103231;if(__fso103231.__b)return {__m:1}}return __fsf103157(__fsL103080);}
function __fsc103232(__fsL103080){
cxConv=__fsL103080.v;
cxTab="chat";
cxMarkRead(__fsL103080.v);
render();
return {__b:1};
}
function __fsf103157(__fsL103080){var __fso103233=__fsc103232(__fsL103080);if(__fso103233){if(__fso103233.__r||__fso103233.__c)return __fso103233;if(__fso103233.__b)return {__m:1}}return __fsf103158(__fsL103080);}
function __fsc103234(__fsL103080){
closeModal();
cxConv="p:"+__fsL103080.v;
cxTab="chat";
cxMarkRead(cxConv);
if(view!=="chat")view="chat";
render();
return {__b:1};
}
function __fsf103158(__fsL103080){var __fso103235=__fsc103234(__fsL103080);if(__fso103235){if(__fso103235.__r||__fso103235.__c)return __fso103235;if(__fso103235.__b)return {__m:1}}return __fsf103159(__fsL103080);}
function __fsc103236(__fsL103080){
cxSendText();
return {__b:1};
}
function __fsf103159(__fsL103080){var __fso103237=__fsc103236(__fsL103080);if(__fso103237){if(__fso103237.__r||__fso103237.__c)return __fso103237;if(__fso103237.__b)return {__m:1}}return __fsf103160(__fsL103080);}
function __fsc103238(__fsL103080){
cxSupportSend(($("#cxSupportInput")||{}).value);
return {__b:1};
}
function __fsf103160(__fsL103080){var __fso103239=__fsc103238(__fsL103080);if(__fso103239){if(__fso103239.__r||__fso103239.__c)return __fso103239;if(__fso103239.__b)return {__m:1}}return __fsf103161(__fsL103080);}
function __fsc103240(__fsL103080){
cxSupportSend(__fsL103080.v);
return {__b:1};
}
function __fsf103161(__fsL103080){var __fso103241=__fsc103240(__fsL103080);if(__fso103241){if(__fso103241.__r||__fso103241.__c)return __fso103241;if(__fso103241.__b)return {__m:1}}return __fsf103162(__fsL103080);}
function __fsc103242(__fsL103080){
cxModalNewGroup();
return {__b:1};
}
function __fsf103162(__fsL103080){var __fso103243=__fsc103242(__fsL103080);if(__fso103243){if(__fso103243.__r||__fso103243.__c)return __fso103243;if(__fso103243.__b)return {__m:1}}return __fsf103163(__fsL103080);}
function __fsc103244(__fsL103080){
{
  __fsL103080.name=(($("#ng-name").value||"").trim());
  __fsL103080.mem=(cxChecked("ng-mem"));
  if(!__fsL103080.name){toast("请填群名称");return {__b:1};}
  if(!__fsL103080.mem.length){toast("至少选一位群成员");return {__b:1};}
  __fsL103080.g=({id:uid("g"),name:__fsL103080.name,kind:"group",members:["me"].concat(__fsL103080.mem),owner:"me",
   admins:[],notice:($("#ng-notice").value||"").trim(),pinned:""});
  __fsL103080.c.groups.push(__fsL103080.g);
  cxPushMsg("g:"+__fsL103080.g.id,{from:"me",kind:"sys",text:"群聊已创建，"+__fsL103080.g.members.length+" 人"});
  save();closeModal();cxConv="g:"+__fsL103080.g.id;cxTab="chat";render();toast("群已建好");return {__b:1};}
}
function __fsf103163(__fsL103080){var __fso103245=__fsc103244(__fsL103080);if(__fso103245){if(__fso103245.__r||__fso103245.__c)return __fso103245;if(__fso103245.__b)return {__m:1}}return __fsf103164(__fsL103080);}
function __fsc103246(__fsL103080){
cxModalBroadcast(false);
return {__b:1};
}
function __fsf103164(__fsL103080){var __fso103247=__fsc103246(__fsL103080);if(__fso103247){if(__fso103247.__r||__fso103247.__c)return __fso103247;if(__fso103247.__b)return {__m:1}}return __fsf103165(__fsL103080);}
function __fsc103248(__fsL103080){
{
  __fsL103080.title=(($("#bc-title").value||"").trim());__fsL103080.text=(($("#bc-text").value||"").trim());
  __fsL103080.kind=($("#bc-kind").value);
  if(!__fsL103080.title||!__fsL103080.text){toast("标题和内容都要填");return {__b:1};}
  __fsL103080.m=(cxPushMsg("g:gall",{from:"me",kind:__fsL103080.kind,title:__fsL103080.title,text:__fsL103080.text,
   at:__fsL103080.kind==="urgent"?__fsL103080.c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id}):[]}));
  __fsL103080.gall=(cxGroup("gall"));if(__fsL103080.gall)__fsL103080.gall.pinned=__fsL103080.m.id;
  if(__fsL103080.kind==="urgent")cxRecordSos("all","gall","紧急通知整个集团","g:gall",__fsL103080.title+"："+__fsL103080.text,
   __fsL103080.c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id}));
  save();closeModal();cxConv="g:gall";cxTab="chat";render();cxScrollMsgs();
  cxSimulate("g:gall",__fsL103080.m);toast(__fsL103080.kind==="urgent"?"紧急通知已记录在本机（通讯未接通，未发到各店）":"集团消息已记录在本机（通讯未接通）");return {__b:1};}
}
function __fsf103165(__fsL103080){var __fso103249=__fsc103248(__fsL103080);if(__fso103249){if(__fso103249.__r||__fso103249.__c)return __fso103249;if(__fso103249.__b)return {__m:1}}return __fsf103166(__fsL103080);}
function __fsc103250(__fsL103080){
cxSosText="";
cxModalSos(__fsL103080.v||"person");
return {__b:1};
}
function __fsf103166(__fsL103080){var __fso103251=__fsc103250(__fsL103080);if(__fso103251){if(__fso103251.__r||__fso103251.__c)return __fso103251;if(__fso103251.__b)return {__m:1}}return __fsf103167(__fsL103080);}
function __fsc103252(__fsL103080){
{__fsL103080.tx=($("#sos-text"));if(__fsL103080.tx)cxSosText=__fsL103080.tx.value;
   cxSosMode=__fsL103080.v;if(__fsL103080.v!=="all")cxSosTarget="";cxModalSos();return {__b:1};}
}
function __fsf103167(__fsL103080){var __fso103253=__fsc103252(__fsL103080);if(__fso103253){if(__fso103253.__r||__fso103253.__c)return __fso103253;if(__fso103253.__b)return {__m:1}}return __fsf103168(__fsL103080);}
function __fsc103254(__fsL103080){
{__fsL103080.tx2=($("#sos-text"));if(__fsL103080.tx2)cxSosText=__fsL103080.tx2.value;
   cxSosTarget=__fsL103080.v;cxModalSos();return {__b:1};}
}
function __fsf103168(__fsL103080){var __fso103255=__fsc103254(__fsL103080);if(__fso103255){if(__fso103255.__r||__fso103255.__c)return __fso103255;if(__fso103255.__b)return {__m:1}}return __fsf103169(__fsL103080);}
function __fsc103256(__fsL103080){
{__fsL103080.tx3=($("#sos-text"));
   if(cxSendSos(cxSosMode,cxSosTarget,__fsL103080.tx3?__fsL103080.tx3.value:""))cxSosText="";return {__b:1};}
}
function __fsf103169(__fsL103080){var __fso103257=__fsc103256(__fsL103080);if(__fso103257){if(__fso103257.__r||__fso103257.__c)return __fso103257;if(__fso103257.__b)return {__m:1}}return __fsf103170(__fsL103080);}
function __fsc103258(__fsL103080){
{closeModal();cxConv=__fsL103080.v;cxTab="chat";view="chat";cxMarkRead(__fsL103080.v);render();return {__b:1};}
}
function __fsf103170(__fsL103080){var __fso103259=__fsc103258(__fsL103080);if(__fso103259){if(__fso103259.__r||__fso103259.__c)return __fso103259;if(__fso103259.__b)return {__m:1}}return __fsf103171(__fsL103080);}
function __fsc103260(__fsL103080){
{__fsL103080.al=(cxSosAlerts().filter(function(x){return x.id===__fsL103080.v})[0]);
   if(__fsL103080.al){__fsL103080.al.dismissed=true;save()}closeModal();render();return {__b:1};}
}
function __fsf103171(__fsL103080){var __fso103261=__fsc103260(__fsL103080);if(__fso103261){if(__fso103261.__r||__fso103261.__c)return __fso103261;if(__fso103261.__b)return {__m:1}}return __fsf103172(__fsL103080);}
function __fsc103262(__fsL103080){
{__fsL103080.al2=(cxSosAlerts().filter(function(x){return x.id===__fsL103080.v})[0]);
   if(__fsL103080.al2)cxSendSos(__fsL103080.al2.mode,__fsL103080.al2.target,__fsL103080.al2.text);return {__b:1};}
}
function __fsf103172(__fsL103080){var __fso103263=__fsc103262(__fsL103080);if(__fso103263){if(__fso103263.__r||__fso103263.__c)return __fso103263;if(__fso103263.__b)return {__m:1}}return __fsf103173(__fsL103080);}
function __fsc103264(__fsL103080){
{
  __fsL103080.isG=(cxConv.indexOf("g:")===0);
  cxSendSos(__fsL103080.isG?(cxConv==="g:gall"?"all":"group"):"person",cxConv.slice(2),"");return {__b:1};}
}
function __fsf103173(__fsL103080){var __fso103265=__fsc103264(__fsL103080);if(__fso103265){if(__fso103265.__r||__fso103265.__c)return __fso103265;if(__fso103265.__b)return {__m:1}}return __fsf103174(__fsL103080);}
function __fsc103266(__fsL103080){
cxSendSos("person",__fsL103080.v,"");
return {__b:1};
}
function __fsf103174(__fsL103080){var __fso103267=__fsc103266(__fsL103080);if(__fso103267){if(__fso103267.__r||__fso103267.__c)return __fso103267;if(__fso103267.__b)return {__m:1}}return __fsf103175(__fsL103080);}
function __fsc103268(__fsL103080){
cxStartCall(cxConv.slice(2),__fsL103080.v,false);
return {__b:1};
}
function __fsf103175(__fsL103080){var __fso103269=__fsc103268(__fsL103080);if(__fso103269){if(__fso103269.__r||__fso103269.__c)return __fso103269;if(__fso103269.__b)return {__m:1}}return __fsf103176(__fsL103080);}
function __fsc103270(__fsL103080){
{cxCallPickSel={};
   __fsL103080._info=(cxConvTitle());
   if(!__fsL103080._info.group&&__fsL103080._info.person)cxCallPickSel[__fsL103080._info.person.id]=true;
   cxModalCallPick(__fsL103080.v);return {__b:1};}
}
function __fsf103176(__fsL103080){var __fso103271=__fsc103270(__fsL103080);if(__fso103271){if(__fso103271.__r||__fso103271.__c)return __fso103271;if(__fso103271.__b)return {__m:1}}return __fsf103177(__fsL103080);}
function __fsc103272(__fsL103080){
cxCallPickSel[__fsL103080.v]=!cxCallPickSel[__fsL103080.v];
cxModalCallPick();
return {__b:1};
}
function __fsf103177(__fsL103080){var __fso103273=__fsc103272(__fsL103080);if(__fso103273){if(__fso103273.__r||__fso103273.__c)return __fso103273;if(__fso103273.__b)return {__m:1}}return __fsf103178(__fsL103080);}
function __fsc103274(__fsL103080){
{__fsL103080._g=(cxConvTitle().group);
   if(__fsL103080._g)__fsL103080._g.members.forEach(function(id){if(id!=="me")cxCallPickSel[id]=true});
   cxModalCallPick();return {__b:1};}
}
function __fsf103178(__fsL103080){var __fso103275=__fsc103274(__fsL103080);if(__fso103275){if(__fso103275.__r||__fso103275.__c)return __fso103275;if(__fso103275.__b)return {__m:1}}return __fsf103179(__fsL103080);}
function __fsc103276(__fsL103080){
cxCallPickSel={};
cxModalCallPick();
return {__b:1};
}
function __fsf103179(__fsL103080){var __fso103277=__fsc103276(__fsL103080);if(__fso103277){if(__fso103277.__r||__fso103277.__c)return __fso103277;if(__fso103277.__b)return {__m:1}}return __fsf103180(__fsL103080);}
function __fsc103278(__fsL103080){
cxStartCall(cxConv.slice(2),cxCallPickKind,false);
return {__b:1};
}
function __fsf103180(__fsL103080){var __fso103279=__fsc103278(__fsL103080);if(__fso103279){if(__fso103279.__r||__fso103279.__c)return __fso103279;if(__fso103279.__b)return {__m:1}}return __fsf103181(__fsL103080);}
function __fsc103280(__fsL103080){
cxStartPickedCall();
return {__b:1};
}
function __fsf103181(__fsL103080){var __fso103281=__fsc103280(__fsL103080);if(__fso103281){if(__fso103281.__r||__fso103281.__c)return __fso103281;if(__fso103281.__b)return {__m:1}}return __fsf103182(__fsL103080);}
function __fsc103282(__fsL103080){
cxStartCall(__fsL103080.v,__fsL103080.el.getAttribute("data-k")||"voice",false);
return {__b:1};
}
function __fsf103182(__fsL103080){var __fso103283=__fsc103282(__fsL103080);if(__fso103283){if(__fso103283.__r||__fso103283.__c)return __fso103283;if(__fso103283.__b)return {__m:1}}return __fsf103183(__fsL103080);}
function __fsc103284(__fsL103080){
cxEndCall(false);
return {__b:1};
}
function __fsf103183(__fsL103080){var __fso103285=__fsc103284(__fsL103080);if(__fso103285){if(__fso103285.__r||__fso103285.__c)return __fso103285;if(__fso103285.__b)return {__m:1}}return __fsf103184(__fsL103080);}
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
function __fsc103364(__fsL103080){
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
function __fsf103222(__fsL103080){var __fso103365=__fsc103364(__fsL103080);if(__fso103365){if(__fso103365.__r||__fso103365.__c)return __fso103365;if(__fso103365.__b)return {__m:1}}return __fsf103223(__fsL103080);}
function __fsc103366(__fsL103080){
{
  __fsL103080.ap2=(__fsL103080.c.approvals.filter(function(x){return x.id===__fsL103080.v})[0]);
  if(__fsL103080.ap2){__fsL103080.ap2.status=__fsL103080.act==="approve-yes"?"已通过":"已拒绝";__fsL103080.ap2.approver="me";
   __fsL103080.ap2.reply=__fsL103080.act==="approve-yes"?"同意，注意交接。":"暂不同意，请调整后重新申请。";
   if(__fsL103080.ap2.personId!=="me")cxPushMsg("p:"+__fsL103080.ap2.personId,{from:"me",kind:"text",
    text:"你的"+__fsL103080.ap2.type+"申请"+__fsL103080.ap2.status+"。"+__fsL103080.ap2.reply});
   save();render();toast("已"+__fsL103080.ap2.status)}return {__b:1};}
}
function __fsf103223(__fsL103080){var __fso103367=__fsc103366(__fsL103080);if(__fso103367){if(__fso103367.__r||__fso103367.__c)return __fso103367;if(__fso103367.__b)return {__m:1}}return __fsf103224(__fsL103080);}
function __fsc103368(__fsL103080){
cxModalShiftAdd();
return {__b:1};
}
function __fsf103224(__fsL103080){var __fso103369=__fsc103368(__fsL103080);if(__fso103369){if(__fso103369.__r||__fso103369.__c)return __fso103369;if(__fso103369.__b)return {__m:1}}return __fsf103225(__fsL103080);}
function __fsc103370(__fsL103080){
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
function __fsf103225(__fsL103080){var __fso103371=__fsc103370(__fsL103080);if(__fso103371){if(__fso103371.__r||__fso103371.__c)return __fso103371;if(__fso103371.__b)return {__m:1}}return __fsf103226(__fsL103080);}
function __fsc103372(__fsL103080){
__fsL103080.c.shifts=__fsL103080.c.shifts.filter(function(s){return s.id!==__fsL103080.v});
save();
render();
toast("已删除该班次");
return {__b:1};
}
function __fsf103226(__fsL103080){var __fso103373=__fsc103372(__fsL103080);if(__fso103373){if(__fso103373.__r||__fso103373.__c)return __fso103373;if(__fso103373.__b)return {__m:1}}return __fsf103227(__fsL103080);}
function __fsc103374(__fsL103080){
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
function __fsf103227(__fsL103080){var __fso103375=__fsc103374(__fsL103080);if(__fso103375){if(__fso103375.__r||__fso103375.__c)return __fso103375;if(__fso103375.__b)return {__m:1}}return __fsf103228(__fsL103080);}
function __fsc103376(__fsL103080){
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
function __fsf103228(__fsL103080){var __fso103377=__fsc103376(__fsL103080);if(__fso103377){if(__fso103377.__r||__fso103377.__c)return __fso103377;if(__fso103377.__b)return {__m:1}}return __fsf103229(__fsL103080);}
function __fsc103378(__fsL103080){
cxMe().avatar="";
save();
render();
toast("已清除头像");
return {__b:1};
}
function __fsf103229(__fsL103080){var __fso103379=__fsc103378(__fsL103080);if(__fso103379){if(__fso103379.__r||__fso103379.__c)return __fso103379;if(__fso103379.__b)return {__m:1}}return {__m:1};}
function __fsc103380(__fsL103080){
cxTab=__fsL103080.v;
render();
return {__b:1};
}
function __fsg103082(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "tab":{__m=1;var __fso103381=__fsc103380(__fsL103080);if(__fso103381){if(__fso103381.__b)break;if(__fso103381.__r||__fso103381.__c)return __fso103381}}case "conv":{__m=2}}if(__m===2)return __fsf103157(__fsL103080);if(__m)return {__m:1};return __fsg103083(__fsL103080);}
function __fsc103382(__fsL103080){
cxConv=__fsL103080.v;
cxTab="chat";
cxMarkRead(__fsL103080.v);
render();
return {__b:1};
}
function __fsg103083(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "conv-go":{__m=1;var __fso103383=__fsc103382(__fsL103080);if(__fso103383){if(__fso103383.__r||__fso103383.__c)return __fso103383;if(__fso103383.__b)return {__m:1}}return __fsf103158(__fsL103080)}}if(__m===2)return __fsf103158(__fsL103080);if(__m)return {__m:1};return __fsg103084(__fsL103080);}
function __fsc103384(__fsL103080){
closeModal();
cxConv="p:"+__fsL103080.v;
cxTab="chat";
cxMarkRead(cxConv);
if(view!=="chat")view="chat";
render();
return {__b:1};
}
function __fsg103084(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "chat-with":{__m=1;var __fso103385=__fsc103384(__fsL103080);if(__fso103385){if(__fso103385.__r||__fso103385.__c)return __fso103385;if(__fso103385.__b)return {__m:1}}return __fsf103159(__fsL103080)}}if(__m===2)return __fsf103159(__fsL103080);if(__m)return {__m:1};return __fsg103085(__fsL103080);}
function __fsc103386(__fsL103080){
cxSendText();
return {__b:1};
}
function __fsg103085(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "send":{__m=1;var __fso103387=__fsc103386(__fsL103080);if(__fso103387){if(__fso103387.__r||__fso103387.__c)return __fso103387;if(__fso103387.__b)return {__m:1}}return __fsf103160(__fsL103080)}}if(__m===2)return __fsf103160(__fsL103080);if(__m)return {__m:1};return __fsg103086(__fsL103080);}
function __fsc103388(__fsL103080){
cxSupportSend(($("#cxSupportInput")||{}).value);
return {__b:1};
}
function __fsg103086(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "support-send":{__m=1;var __fso103389=__fsc103388(__fsL103080);if(__fso103389){if(__fso103389.__r||__fso103389.__c)return __fso103389;if(__fso103389.__b)return {__m:1}}return __fsf103161(__fsL103080)}}if(__m===2)return __fsf103161(__fsL103080);if(__m)return {__m:1};return __fsg103087(__fsL103080);}
function __fsc103390(__fsL103080){
cxSupportSend(__fsL103080.v);
return {__b:1};
}
function __fsg103087(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "support-quick":{__m=1;var __fso103391=__fsc103390(__fsL103080);if(__fso103391){if(__fso103391.__r||__fso103391.__c)return __fso103391;if(__fso103391.__b)return {__m:1}}return __fsf103162(__fsL103080)}}if(__m===2)return __fsf103162(__fsL103080);if(__m)return {__m:1};return __fsg103088(__fsL103080);}
function __fsc103392(__fsL103080){
cxModalNewGroup();
return {__b:1};
}
function __fsg103088(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "new-group":{__m=1;var __fso103393=__fsc103392(__fsL103080);if(__fso103393){if(__fso103393.__r||__fso103393.__c)return __fso103393;if(__fso103393.__b)return {__m:1}}return __fsf103163(__fsL103080)}}if(__m===2)return __fsf103163(__fsL103080);if(__m)return {__m:1};return __fsg103089(__fsL103080);}
function __fsc103394(__fsL103080){
{
  __fsL103080.name=(($("#ng-name").value||"").trim());
  __fsL103080.mem=(cxChecked("ng-mem"));
  if(!__fsL103080.name){toast("请填群名称");return {__b:1};}
  if(!__fsL103080.mem.length){toast("至少选一位群成员");return {__b:1};}
  __fsL103080.g=({id:uid("g"),name:__fsL103080.name,kind:"group",members:["me"].concat(__fsL103080.mem),owner:"me",
   admins:[],notice:($("#ng-notice").value||"").trim(),pinned:""});
  __fsL103080.c.groups.push(__fsL103080.g);
  cxPushMsg("g:"+__fsL103080.g.id,{from:"me",kind:"sys",text:"群聊已创建，"+__fsL103080.g.members.length+" 人"});
  save();closeModal();cxConv="g:"+__fsL103080.g.id;cxTab="chat";render();toast("群已建好");return {__b:1};}
}
function __fsg103089(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "new-group-save":{__m=1;var __fso103395=__fsc103394(__fsL103080);if(__fso103395){if(__fso103395.__r||__fso103395.__c)return __fso103395;if(__fso103395.__b)return {__m:1}}return __fsf103164(__fsL103080)}}if(__m===2)return __fsf103164(__fsL103080);if(__m)return {__m:1};return __fsg103090(__fsL103080);}
function __fsc103396(__fsL103080){
cxModalBroadcast(false);
return {__b:1};
}
function __fsg103090(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "broadcast":{__m=1;var __fso103397=__fsc103396(__fsL103080);if(__fso103397){if(__fso103397.__r||__fso103397.__c)return __fso103397;if(__fso103397.__b)return {__m:1}}return __fsf103165(__fsL103080)}}if(__m===2)return __fsf103165(__fsL103080);if(__m)return {__m:1};return __fsg103091(__fsL103080);}
function __fsc103398(__fsL103080){
{
  __fsL103080.title=(($("#bc-title").value||"").trim());__fsL103080.text=(($("#bc-text").value||"").trim());
  __fsL103080.kind=($("#bc-kind").value);
  if(!__fsL103080.title||!__fsL103080.text){toast("标题和内容都要填");return {__b:1};}
  __fsL103080.m=(cxPushMsg("g:gall",{from:"me",kind:__fsL103080.kind,title:__fsL103080.title,text:__fsL103080.text,
   at:__fsL103080.kind==="urgent"?__fsL103080.c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id}):[]}));
  __fsL103080.gall=(cxGroup("gall"));if(__fsL103080.gall)__fsL103080.gall.pinned=__fsL103080.m.id;
  if(__fsL103080.kind==="urgent")cxRecordSos("all","gall","紧急通知整个集团","g:gall",__fsL103080.title+"："+__fsL103080.text,
   __fsL103080.c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id}));
  save();closeModal();cxConv="g:gall";cxTab="chat";render();cxScrollMsgs();
  cxSimulate("g:gall",__fsL103080.m);toast(__fsL103080.kind==="urgent"?"紧急通知已记录在本机（通讯未接通，未发到各店）":"集团消息已记录在本机（通讯未接通）");return {__b:1};}
}
function __fsg103091(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "broadcast-send":{__m=1;var __fso103399=__fsc103398(__fsL103080);if(__fso103399){if(__fso103399.__r||__fso103399.__c)return __fso103399;if(__fso103399.__b)return {__m:1}}return __fsf103166(__fsL103080)}}if(__m===2)return __fsf103166(__fsL103080);if(__m)return {__m:1};return __fsg103092(__fsL103080);}
function __fsc103400(__fsL103080){
cxSosText="";
cxModalSos(__fsL103080.v||"person");
return {__b:1};
}
function __fsg103092(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos":{__m=1;var __fso103401=__fsc103400(__fsL103080);if(__fso103401){if(__fso103401.__r||__fso103401.__c)return __fso103401;if(__fso103401.__b)return {__m:1}}return __fsf103167(__fsL103080)}}if(__m===2)return __fsf103167(__fsL103080);if(__m)return {__m:1};return __fsg103093(__fsL103080);}
function __fsc103402(__fsL103080){
{__fsL103080.tx=($("#sos-text"));if(__fsL103080.tx)cxSosText=__fsL103080.tx.value;
   cxSosMode=__fsL103080.v;if(__fsL103080.v!=="all")cxSosTarget="";cxModalSos();return {__b:1};}
}
function __fsg103093(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos-mode":{__m=1;var __fso103403=__fsc103402(__fsL103080);if(__fso103403){if(__fso103403.__r||__fso103403.__c)return __fso103403;if(__fso103403.__b)return {__m:1}}return __fsf103168(__fsL103080)}}if(__m===2)return __fsf103168(__fsL103080);if(__m)return {__m:1};return __fsg103094(__fsL103080);}
function __fsc103404(__fsL103080){
{__fsL103080.tx2=($("#sos-text"));if(__fsL103080.tx2)cxSosText=__fsL103080.tx2.value;
   cxSosTarget=__fsL103080.v;cxModalSos();return {__b:1};}
}
function __fsg103094(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos-pick":{__m=1;var __fso103405=__fsc103404(__fsL103080);if(__fso103405){if(__fso103405.__r||__fso103405.__c)return __fso103405;if(__fso103405.__b)return {__m:1}}return __fsf103169(__fsL103080)}}if(__m===2)return __fsf103169(__fsL103080);if(__m)return {__m:1};return __fsg103095(__fsL103080);}
function __fsc103406(__fsL103080){
{__fsL103080.tx3=($("#sos-text"));
   if(cxSendSos(cxSosMode,cxSosTarget,__fsL103080.tx3?__fsL103080.tx3.value:""))cxSosText="";return {__b:1};}
}
function __fsg103095(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos-send":{__m=1;var __fso103407=__fsc103406(__fsL103080);if(__fso103407){if(__fso103407.__r||__fso103407.__c)return __fso103407;if(__fso103407.__b)return {__m:1}}return __fsf103170(__fsL103080)}}if(__m===2)return __fsf103170(__fsL103080);if(__m)return {__m:1};return __fsg103096(__fsL103080);}
function __fsc103408(__fsL103080){
{closeModal();cxConv=__fsL103080.v;cxTab="chat";view="chat";cxMarkRead(__fsL103080.v);render();return {__b:1};}
}
function __fsg103096(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos-goto":{__m=1;var __fso103409=__fsc103408(__fsL103080);if(__fso103409){if(__fso103409.__r||__fso103409.__c)return __fso103409;if(__fso103409.__b)return {__m:1}}return __fsf103171(__fsL103080)}}if(__m===2)return __fsf103171(__fsL103080);if(__m)return {__m:1};return __fsg103097(__fsL103080);}
function __fsc103410(__fsL103080){
{__fsL103080.al=(cxSosAlerts().filter(function(x){return x.id===__fsL103080.v})[0]);
   if(__fsL103080.al){__fsL103080.al.dismissed=true;save()}closeModal();render();return {__b:1};}
}
function __fsg103097(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos-dismiss":{__m=1;var __fso103411=__fsc103410(__fsL103080);if(__fso103411){if(__fso103411.__r||__fso103411.__c)return __fso103411;if(__fso103411.__b)return {__m:1}}return __fsf103172(__fsL103080)}}if(__m===2)return __fsf103172(__fsL103080);if(__m)return {__m:1};return __fsg103098(__fsL103080);}
function __fsc103412(__fsL103080){
{__fsL103080.al2=(cxSosAlerts().filter(function(x){return x.id===__fsL103080.v})[0]);
   if(__fsL103080.al2)cxSendSos(__fsL103080.al2.mode,__fsL103080.al2.target,__fsL103080.al2.text);return {__b:1};}
}
function __fsg103098(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos-again":{__m=1;var __fso103413=__fsc103412(__fsL103080);if(__fso103413){if(__fso103413.__r||__fso103413.__c)return __fso103413;if(__fso103413.__b)return {__m:1}}return __fsf103173(__fsL103080)}}if(__m===2)return __fsf103173(__fsL103080);if(__m)return {__m:1};return __fsg103099(__fsL103080);}
function __fsc103414(__fsL103080){
{
  __fsL103080.isG=(cxConv.indexOf("g:")===0);
  cxSendSos(__fsL103080.isG?(cxConv==="g:gall"?"all":"group"):"person",cxConv.slice(2),"");return {__b:1};}
}
function __fsg103099(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos-conv":{__m=1;var __fso103415=__fsc103414(__fsL103080);if(__fso103415){if(__fso103415.__r||__fso103415.__c)return __fso103415;if(__fso103415.__b)return {__m:1}}return __fsf103174(__fsL103080)}}if(__m===2)return __fsf103174(__fsL103080);if(__m)return {__m:1};return __fsg103100(__fsL103080);}
function __fsc103416(__fsL103080){
cxSendSos("person",__fsL103080.v,"");
return {__b:1};
}
function __fsg103100(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "sos-person":{__m=1;var __fso103417=__fsc103416(__fsL103080);if(__fso103417){if(__fso103417.__r||__fso103417.__c)return __fso103417;if(__fso103417.__b)return {__m:1}}return __fsf103175(__fsL103080)}}if(__m===2)return __fsf103175(__fsL103080);if(__m)return {__m:1};return __fsg103101(__fsL103080);}
function __fsc103418(__fsL103080){
cxStartCall(cxConv.slice(2),__fsL103080.v,false);
return {__b:1};
}
function __fsg103101(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call":{__m=1;var __fso103419=__fsc103418(__fsL103080);if(__fso103419){if(__fso103419.__r||__fso103419.__c)return __fso103419;if(__fso103419.__b)return {__m:1}}return __fsf103176(__fsL103080)}}if(__m===2)return __fsf103176(__fsL103080);if(__m)return {__m:1};return __fsg103102(__fsL103080);}
function __fsc103420(__fsL103080){
{cxCallPickSel={};
   __fsL103080._info=(cxConvTitle());
   if(!__fsL103080._info.group&&__fsL103080._info.person)cxCallPickSel[__fsL103080._info.person.id]=true;
   cxModalCallPick(__fsL103080.v);return {__b:1};}
}
function __fsg103102(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-pick":{__m=1;var __fso103421=__fsc103420(__fsL103080);if(__fso103421){if(__fso103421.__r||__fso103421.__c)return __fso103421;if(__fso103421.__b)return {__m:1}}return __fsf103177(__fsL103080)}}if(__m===2)return __fsf103177(__fsL103080);if(__m)return {__m:1};return __fsg103103(__fsL103080);}
function __fsc103422(__fsL103080){
cxCallPickSel[__fsL103080.v]=!cxCallPickSel[__fsL103080.v];
cxModalCallPick();
return {__b:1};
}
function __fsg103103(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-pick-toggle":{__m=1;var __fso103423=__fsc103422(__fsL103080);if(__fso103423){if(__fso103423.__r||__fso103423.__c)return __fso103423;if(__fso103423.__b)return {__m:1}}return __fsf103178(__fsL103080)}}if(__m===2)return __fsf103178(__fsL103080);if(__m)return {__m:1};return __fsg103104(__fsL103080);}
function __fsc103424(__fsL103080){
{__fsL103080._g=(cxConvTitle().group);
   if(__fsL103080._g)__fsL103080._g.members.forEach(function(id){if(id!=="me")cxCallPickSel[id]=true});
   cxModalCallPick();return {__b:1};}
}
function __fsg103104(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-pick-all":{__m=1;var __fso103425=__fsc103424(__fsL103080);if(__fso103425){if(__fso103425.__r||__fso103425.__c)return __fso103425;if(__fso103425.__b)return {__m:1}}return __fsf103179(__fsL103080)}}if(__m===2)return __fsf103179(__fsL103080);if(__m)return {__m:1};return __fsg103105(__fsL103080);}
function __fsc103426(__fsL103080){
cxCallPickSel={};
cxModalCallPick();
return {__b:1};
}
function __fsg103105(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-pick-clear":{__m=1;var __fso103427=__fsc103426(__fsL103080);if(__fso103427){if(__fso103427.__r||__fso103427.__c)return __fso103427;if(__fso103427.__b)return {__m:1}}return __fsf103180(__fsL103080)}}if(__m===2)return __fsf103180(__fsL103080);if(__m)return {__m:1};return __fsg103106(__fsL103080);}
function __fsc103428(__fsL103080){
cxStartCall(cxConv.slice(2),cxCallPickKind,false);
return {__b:1};
}
function __fsg103106(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-pick-group":{__m=1;var __fso103429=__fsc103428(__fsL103080);if(__fso103429){if(__fso103429.__r||__fso103429.__c)return __fso103429;if(__fso103429.__b)return {__m:1}}return __fsf103181(__fsL103080)}}if(__m===2)return __fsf103181(__fsL103080);if(__m)return {__m:1};return __fsg103107(__fsL103080);}
function __fsc103430(__fsL103080){
cxStartPickedCall();
return {__b:1};
}
function __fsg103107(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-pick-start":{__m=1;var __fso103431=__fsc103430(__fsL103080);if(__fso103431){if(__fso103431.__r||__fso103431.__c)return __fso103431;if(__fso103431.__b)return {__m:1}}return __fsf103182(__fsL103080)}}if(__m===2)return __fsf103182(__fsL103080);if(__m)return {__m:1};return __fsg103108(__fsL103080);}
function __fsc103432(__fsL103080){
cxStartCall(__fsL103080.v,__fsL103080.el.getAttribute("data-k")||"voice",false);
return {__b:1};
}
function __fsg103108(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-person":{__m=1;var __fso103433=__fsc103432(__fsL103080);if(__fso103433){if(__fso103433.__r||__fso103433.__c)return __fso103433;if(__fso103433.__b)return {__m:1}}return __fsf103183(__fsL103080)}}if(__m===2)return __fsf103183(__fsL103080);if(__m)return {__m:1};return __fsg103109(__fsL103080);}
function __fsc103434(__fsL103080){
cxEndCall(false);
return {__b:1};
}
function __fsg103109(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-hang":{__m=1;var __fso103435=__fsc103434(__fsL103080);if(__fso103435){if(__fso103435.__r||__fso103435.__c)return __fso103435;if(__fso103435.__b)return {__m:1}}return __fsf103184(__fsL103080)}}if(__m===2)return __fsf103184(__fsL103080);if(__m)return {__m:1};return __fsg103110(__fsL103080);}
function __fsc103436(__fsL103080){
if(cxCall){cxCall.muted=!cxCall.muted;
   if(cxCall.stream)cxCall.stream.getAudioTracks().forEach(function(t){t.enabled=!cxCall.muted});
   __fsL103080.el.classList.toggle("on",cxCall.muted);
   toast(cxCall.muted?"已静音":"已取消静音")}
return {__b:1};
}
function __fsg103110(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-mute":{__m=1;var __fso103437=__fsc103436(__fsL103080);if(__fso103437){if(__fso103437.__r||__fso103437.__c)return __fso103437;if(__fso103437.__b)return {__m:1}}return __fsf103185(__fsL103080)}}if(__m===2)return __fsf103185(__fsL103080);if(__m)return {__m:1};return __fsg103111(__fsL103080);}
function __fsc103438(__fsL103080){
if(cxCall){cxCall.speaker=!cxCall.speaker;
   __fsL103080.el.classList.toggle("on",cxCall.speaker);
   toast(cxCall.speaker?"扬声器开":"听筒模式")}
return {__b:1};
}
function __fsg103111(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-speaker":{__m=1;var __fso103439=__fsc103438(__fsL103080);if(__fso103439){if(__fso103439.__r||__fso103439.__c)return __fso103439;if(__fso103439.__b)return {__m:1}}return __fsf103186(__fsL103080)}}if(__m===2)return __fsf103186(__fsL103080);if(__m)return {__m:1};return __fsg103112(__fsL103080);}
function __fsc103440(__fsL103080){
if(cxCall){cxCall.cam=!cxCall.cam;
   if(cxCall.stream)cxCall.stream.getVideoTracks().forEach(function(t){t.enabled=cxCall.cam});
   __fsL103080.el.classList.toggle("on",cxCall.cam);
   toast(cxCall.cam?"摄像头开":"摄像头关")}
return {__b:1};
}
function __fsg103112(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "call-cam":{__m=1;var __fso103441=__fsc103440(__fsL103080);if(__fso103441){if(__fso103441.__r||__fso103441.__c)return __fso103441;if(__fso103441.__b)return {__m:1}}return __fsf103187(__fsL103080)}}if(__m===2)return __fsf103187(__fsL103080);if(__m)return {__m:1};return __fsg103113(__fsL103080);}
function __fsc103442(__fsL103080){
cxModalGroupSet(cxConv.slice(2));
return {__b:1};
}
function __fsg103113(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "group-set":{__m=1;var __fso103443=__fsc103442(__fsL103080);if(__fso103443){if(__fso103443.__r||__fso103443.__c)return __fso103443;if(__fso103443.__b)return {__m:1}}return __fsf103188(__fsL103080)}}if(__m===2)return __fsf103188(__fsL103080);if(__m)return {__m:1};return __fsg103114(__fsL103080);}
function __fsc103444(__fsL103080){
cxModalGroupSet(__fsL103080.v);
return {__b:1};
}
function __fsg103114(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "group-set-id":{__m=1;var __fso103445=__fsc103444(__fsL103080);if(__fso103445){if(__fso103445.__r||__fso103445.__c)return __fso103445;if(__fso103445.__b)return {__m:1}}return __fsf103189(__fsL103080)}}if(__m===2)return __fsf103189(__fsL103080);if(__m)return {__m:1};return __fsg103115(__fsL103080);}
function __fsc103446(__fsL103080){
{__fsL103080.g2=(cxGroup(__fsL103080.v));__fsL103080.pid=(__fsL103080.el.getAttribute("data-p"));
  __fsL103080.g2.admins=__fsL103080.g2.admins||[];__fsL103080.i2=(__fsL103080.g2.admins.indexOf(__fsL103080.pid));
  if(__fsL103080.i2>=0)__fsL103080.g2.admins.splice(__fsL103080.i2,1);else __fsL103080.g2.admins.push(__fsL103080.pid);
  save();cxModalGroupSet(__fsL103080.v);
  toast(__fsL103080.i2>=0?"已取消群管理员":"已设为群管理员");return {__b:1};}
}
function __fsg103115(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "gs-admin":{__m=1;var __fso103447=__fsc103446(__fsL103080);if(__fso103447){if(__fso103447.__r||__fso103447.__c)return __fso103447;if(__fso103447.__b)return {__m:1}}return __fsf103190(__fsL103080)}}if(__m===2)return __fsf103190(__fsL103080);if(__m)return {__m:1};return __fsg103116(__fsL103080);}
function __fsc103448(__fsL103080){
{__fsL103080.g3=(cxGroup(__fsL103080.v));__fsL103080.pid3=(__fsL103080.el.getAttribute("data-p"));
  __fsL103080.g3.members=__fsL103080.g3.members.filter(function(id){return id!==__fsL103080.pid3});
  __fsL103080.g3.admins=(__fsL103080.g3.admins||[]).filter(function(id){return id!==__fsL103080.pid3});
  cxPushMsg("g:"+__fsL103080.v,{from:"me",kind:"sys",text:cxPerson(__fsL103080.pid3).name+" 已被移出群聊"});
  save();cxModalGroupSet(__fsL103080.v);toast("已移出");return {__b:1};}
}
function __fsg103116(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "gs-kick":{__m=1;var __fso103449=__fsc103448(__fsL103080);if(__fso103449){if(__fso103449.__r||__fso103449.__c)return __fso103449;if(__fso103449.__b)return {__m:1}}return __fsf103191(__fsL103080)}}if(__m===2)return __fsf103191(__fsL103080);if(__m)return {__m:1};return __fsg103117(__fsL103080);}
function __fsc103450(__fsL103080){
{__fsL103080.g4=(cxGroup(__fsL103080.v));
  __fsL103080.g4.name=($("#gs-name").value||__fsL103080.g4.name).trim()||__fsL103080.g4.name;
  __fsL103080.g4.notice=($("#gs-notice").value||"").trim();
  __fsL103080.add=(cxChecked("gs-mem").filter(function(id){return __fsL103080.g4.members.indexOf(id)<0}));
  __fsL103080.add.forEach(function(id){__fsL103080.g4.members.push(id)});
  if(__fsL103080.add.length)cxPushMsg("g:"+__fsL103080.v,{from:"me",kind:"sys",
   text:__fsL103080.add.map(function(id){return cxPerson(id).name}).join("、")+" 加入群聊"});
  save();closeModal();render();toast("群设置已保存");return {__b:1};}
}
function __fsg103117(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "gs-save":{__m=1;var __fso103451=__fsc103450(__fsL103080);if(__fso103451){if(__fso103451.__r||__fso103451.__c)return __fso103451;if(__fso103451.__b)return {__m:1}}return __fsf103192(__fsL103080)}}if(__m===2)return __fsf103192(__fsL103080);if(__m)return {__m:1};return __fsg103118(__fsL103080);}
function __fsc103452(__fsL103080){
{
  if(__fsL103080.v==="gall"){toast("集团全员群不能解散");return {__b:1};}
  __fsL103080.c.groups=__fsL103080.c.groups.filter(function(g){return g.id!==__fsL103080.v});
  delete __fsL103080.c.msgs["g:"+__fsL103080.v];save();closeModal();
  if(cxConv==="g:"+__fsL103080.v)cxConv="g:gall";
  render();toast("群已解散");return {__b:1};}
}
function __fsg103118(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "gs-dissolve":{__m=1;var __fso103453=__fsc103452(__fsL103080);if(__fso103453){if(__fso103453.__r||__fso103453.__c)return __fso103453;if(__fso103453.__b)return {__m:1}}return __fsf103193(__fsL103080)}}if(__m===2)return __fsf103193(__fsL103080);if(__m)return {__m:1};return __fsg103119(__fsL103080);}
function __fsc103454(__fsL103080){
{__fsL103080.g5=(cxGroup(cxConv.slice(2)));
  if(__fsL103080.g5){__fsL103080.g5.pinned=__fsL103080.v;save();render();toast("已置顶这条消息")}return {__b:1};}
}
function __fsg103119(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "pin-msg":{__m=1;var __fso103455=__fsc103454(__fsL103080);if(__fso103455){if(__fso103455.__r||__fso103455.__c)return __fso103455;if(__fso103455.__b)return {__m:1}}return __fsf103194(__fsL103080)}}if(__m===2)return __fsf103194(__fsL103080);if(__m)return {__m:1};return __fsg103120(__fsL103080);}
function __fsc103456(__fsL103080){
{__fsL103080.g6=(cxGroup(cxConv.slice(2)));
  if(__fsL103080.g6){__fsL103080.g6.pinned="";save();render();toast("已取消置顶")}return {__b:1};}
}
function __fsg103120(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "unpin":{__m=1;var __fso103457=__fsc103456(__fsL103080);if(__fso103457){if(__fso103457.__r||__fso103457.__c)return __fso103457;if(__fso103457.__b)return {__m:1}}return __fsf103195(__fsL103080)}}if(__m===2)return __fsf103195(__fsL103080);if(__m)return {__m:1};return __fsg103121(__fsL103080);}
function __fsc103458(__fsL103080){
cxModalAt();
return {__b:1};
}
function __fsg103121(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "at-picker":{__m=1;var __fso103459=__fsc103458(__fsL103080);if(__fso103459){if(__fso103459.__r||__fso103459.__c)return __fso103459;if(__fso103459.__b)return {__m:1}}return __fsf103196(__fsL103080)}}if(__m===2)return __fsf103196(__fsL103080);if(__m)return {__m:1};return __fsg103122(__fsL103080);}
function __fsc103460(__fsL103080){
{closeModal();__fsL103080.inp=($("#cxInput"));
  if(__fsL103080.inp){__fsL103080.inp.value+="@"+__fsL103080.v+" ";__fsL103080.inp.focus()}return {__b:1};}
}
function __fsg103122(__fsL103080){var __m=0;switch(__fsL103080.__fsdisc103081){case "at-pick":{__m=1;var __fso103461=__fsc103460(__fsL103080);if(__fso103461){if(__fso103461.__r||__fso103461.__c)return __fso103461;if(__fso103461.__b)return {__m:1}}return __fsf103197(__fsL103080)}}if(__m===2)return __fsf103197(__fsL103080);if(__m)return {__m:1};return __fsg103123(__fsL103080);}
function __fsc103462(__fsL103080){
cxModalReadDetail(__fsL103080.v);
return {__b:1};
}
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

