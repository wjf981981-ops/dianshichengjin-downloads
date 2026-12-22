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
