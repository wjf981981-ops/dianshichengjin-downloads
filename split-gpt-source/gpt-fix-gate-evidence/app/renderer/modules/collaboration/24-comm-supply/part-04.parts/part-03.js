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
