/* split-deep2: modules/collaboration/24-comm-supply.js 第1550-2345行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function cxEnsure(){
 if(S.comm&&S.comm.people&&S.comm.people.length){cxSyncGroups();return S.comm}
 if(S._demoClearedV1||S.afterFullReset||S.formalBiz){
  var _ln="罗夏";try{_ln=loginPersonName()||_ln}catch(e){}
  S.comm={people:[{id:"me",name:_ln,nick:_ln,store:"",dept:"",
    title:currentRoleName(),phone:"",sign:"",avatar:"",color:"#141519",
    online:true,admin:true}],
   groups:[{id:"gall",name:"集团全员群",kind:"all",members:["me"],
    owner:"me",admins:[],notice:"",pinned:""}],
   msgs:{},contactGroups:[],tasks:[],attend:[],approvals:[],shifts:[]};
  return S.comm}
 var people=cxSeedPeople(),all=people.map(function(p){return p.id});
 var stores=cxStores();
 var groups=[{id:"gall",name:"集团全员群",kind:"all",members:all.slice(),owner:"me",admins:["hq1"],
   notice:"集团消息在此发布，各店店长收到后回复已读。",pinned:""}];
 stores.forEach(function(st,si){
  groups.push({id:"gst"+si,name:st+"工作群",kind:"store",
   members:people.filter(function(p){return p.store===st||p.id==="me"}).map(function(p){return p.id}),
   owner:"p"+si+"_0",admins:["me"],notice:"交接班、订货、客诉都在群里留痕。",pinned:""})});
 groups.push({id:"gmgr",name:"店长群",kind:"group",
  members:["me","hq1","hq2"].concat(stores.map(function(s,si){return "p"+si+"_0"})),
  owner:"me",admins:["hq1"],notice:"每日营业数据 22:30 前报到群里。",pinned:""});
 groups.push({id:"gchef",name:"后厨交流群",kind:"group",
  members:["me","hq3"].concat(stores.reduce(function(a,s,si){return a.concat(["p"+si+"_2","p"+si+"_5"])},[])),
  owner:"hq3",admins:["me"],notice:"新菜试做、出品标准、损耗控制。",pinned:""});
 var t0=localToday();
 var msgs={};
 msgs["g:gall"]=[
  {id:uid("m"),from:"hq1",kind:"notice",title:"集团通知",text:"本周五 15:00 集团经营会，各店店长带上周营业数据和下周排班参加，地点总部会议室。收到请回复。",
   t:t0+" 09:02",readBy:all.slice(0,9),at:[]},
  {id:uid("m"),from:"p0_0",kind:"text",text:"总店收到，周五准时到。",t:t0+" 09:05",readBy:["me","hq1"],at:[]},
  {id:uid("m"),from:"p1_0",kind:"text",text:"二店收到，排班表今晚发群里。",t:t0+" 09:07",readBy:["hq1"],at:[]}];
 msgs["g:gmgr"]=[
  {id:uid("m"),from:"hq2",kind:"text",text:"@罗夏 本月各店对账单已发到财务对账里，麻烦确认一下供应商付款排期。",
   t:t0+" 10:12",readBy:["hq1"],at:["me"]},
  {id:uid("m"),from:"p0_0",kind:"text",text:"总店昨日营业额已报，挂账两单今天结清。",t:t0+" 10:20",readBy:[],at:[]}];
 if(stores.length)msgs["p:p0_0"]=[
  {id:uid("m"),from:"p0_0",kind:"text",text:"罗总，今天中午包间全满，晚上还有两桌预订，人手够用。",t:t0+" 11:30",readBy:[],at:[]}];
 msgs["p:hq3"]=[
  {id:uid("m"),from:"hq3",kind:"text",text:"中央厨房明天的配送单排好了，冷链车 6:30 发车，先总店后二店。",t:t0+" 08:40",readBy:["me"],at:[]}];
 S.comm={people:people,groups:groups,msgs:msgs,
  contactGroups:[{id:"cg1",name:"店长组",members:stores.map(function(s,si){return "p"+si+"_0"})},
   {id:"cg2",name:"后厨组",members:stores.reduce(function(a,s,si){return a.concat(["p"+si+"_2","p"+si+"_5"])},[])},
   {id:"cg3",name:"财务与采购",members:["hq2","hq3"]}],
  tasks:[
   {id:uid("tk"),title:"各店上报本周库存盘点",desc:"盘点表拍照发到店长群，损耗超 3% 的单独说明原因。",
    from:"me",to:stores.map(function(s,si){return "p"+si+"_0"}),due:t0+" 22:00",status:"待完成",doneBy:[],t:t0+" 09:10"},
   {id:uid("tk"),title:"二店空调检修",desc:"大厅 2 号空调制冷弱，联系维修并把报价发群里审批。",
    from:"hq1",to:stores.length>1?["p1_0"]:["hq1"],due:t0+" 18:00",status:"待完成",doneBy:[],t:t0+" 09:30"},
   {id:uid("tk"),title:"新菜试吃反馈汇总",desc:"汇总各店对新菜的试吃意见，周五经营会汇报。",
    from:"me",to:["hq1"],due:t0+" 20:00",status:"已完成",doneBy:["hq1"],t:t0+" 08:00"}],
  attend:people.filter(function(p){return p.online&&p.id!=="me"}).slice(0,10).map(function(p,i){
   return {id:uid("at"),personId:p.id,date:t0,in:"0"+(8+(i%2))+":"+(i%2?"32":"05"),out:"",store:p.store}}),
  approvals:[
   {id:uid("ap"),personId:stores.length?"p0_4":"hq2",type:"请假",from:t0,to:t0,days:1,reason:"家里有事，请假一天，已和同事换班。",
    status:"待审批",approver:"",reply:"",t:t0+" 08:15"},
   {id:uid("ap"),personId:stores.length>1?"p1_1":"hq3",type:"加班",from:t0,to:t0,days:0,reason:"周末客流大，申请加班 3 小时。",
    status:"待审批",approver:"",reply:"",t:t0+" 09:44"},
   {id:uid("ap"),personId:stores.length?"p0_3":"hq2",type:"调班",from:t0,to:t0,days:0,reason:"和同事调换晚班。",
    status:"已通过",approver:"me",reply:"同意，注意交接。",t:t0+" 07:50"}],
  shifts:[]};
 stores.forEach(function(st,si){
  [["p"+si+"_0","早班 09:00-17:00"],["p"+si+"_1","晚班 15:00-23:00"],
   ["p"+si+"_2","早班 08:00-16:00"],["p"+si+"_3","晚班 16:00-23:30"],
   ["p"+si+"_4","中班 11:00-20:00"],["p"+si+"_5","早班 08:30-16:30"]].forEach(function(x){
   S.comm.shifts.push({id:uid("sh"),date:t0,store:st,personId:x[0],shift:x[1]})})});
 save();return S.comm}
function cxMe(){var c=cxEnsure();return c.people.filter(function(p){return p.id==="me"})[0]||c.people[0]}
function cxPerson(id){return cxEnsure().people.filter(function(p){return p.id===id})[0]||{id:id,name:"已离职",store:"",title:"",color:"#999",online:false}}
function cxGroup(id){return cxEnsure().groups.filter(function(g){return g.id===id})[0]}
function cxAva(p,cls){p=typeof p==="string"?cxPerson(p):p;
 return '<span class="cx-ava '+(cls||"")+'" style="background:'+(/^#[0-9a-f]{3,8}$/i.test(p.color||"")?p.color:"#a97c3f")+'">'
  +(cxSafeUrl(p.avatar,"img")?'<img src="'+esc(cxSafeUrl(p.avatar,"img"))+'" alt="">':esc((p.name||"?").slice(0,1)))
  +(cls==="lg"?"":'<span class="'+(p.online?"cx-on":"cx-off")+'"></span>')+"</span>"}
function cxTag(p){return '<span class="cx-title-tag">'+esc(p.store||"")+(p.title?" · "+esc(p.title):"")+"</span>"
 +(p.admin?' <span class="cx-title-tag admin">管理员</span>':"")}
function cxConvList(){
 var c=cxEnsure(),list=[];
 c.groups.forEach(function(g){list.push({id:"g:"+g.id,name:g.name,group:g})});
 c.people.forEach(function(p){if(p.id!=="me"&&(c.msgs["p:"+p.id]||[]).length)
  list.push({id:"p:"+p.id,name:p.name,person:p})});
 list.forEach(function(x){var ms=c.msgs[x.id]||[];x.last=ms[ms.length-1];
  x.unread=ms.filter(function(m){return m.from!=="me"&&(m.readBy||[]).indexOf("me")<0}).length;
  x.atMe=ms.some(function(m){return (m.at||[]).indexOf("me")>=0&&(m.readBy||[]).indexOf("me")<0})});
 list.sort(function(a,b){return String(b.last?b.last.t:"").localeCompare(String(a.last?a.last.t:""))});
 return list}
function cxUnreadTotal(){return cxConvList().reduce(function(n,x){return n+x.unread},0)}
function cxLastText(m){if(!m)return "暂无消息";
 if(m.kind==="img")return "[图片]";if(m.kind==="video")return "[视频]";
 if(m.kind==="file")return "[文件] "+(m.name||"");if(m.kind==="voice")return "[语音] "+(m.dur||0)+"秒";
 if(m.kind==="notice")return "[集团消息] "+(m.title||"");
 if(m.kind==="urgent")return "[紧急通知] "+(m.title||"");
 if(m.kind==="task")return "[任务] "+(m.title||"");
 return m.text||""}
function cxMarkRead(conv){var c=cxEnsure();
 (c.msgs[conv]||[]).forEach(function(m){if(m.from!=="me"){m.readBy=m.readBy||[];
  if(m.readBy.indexOf("me")<0)m.readBy.push("me")}});
 save()}
/*auditD-cx*/function cxSafeUrl(u,kind){u=String(u==null?"":u).trim();
 if(["img","video","voice","file"].indexOf(kind)<0)return "";
 if(!u||/[\u0000-\u0020\u007f"'<>\\]/.test(u))return "";
 if(/^https?:\/\/[^\s"'<>]+$/i.test(u))return u;
 if(/^blob:[^\s"'<>]+$/i.test(u))return u;
 if(kind==="img")return /^data:image\/(png|jpe?g|gif|webp|bmp);base64,[A-Za-z0-9+/=]+$/i.test(u)?u:"";
 if(kind==="video")return /^data:video\/[a-z0-9.+-]+(;[^,]*)?;base64,[A-Za-z0-9+/=]+$/i.test(u)?u:"";
 if(kind==="voice")return /^data:audio\/[a-z0-9.+-]+(;[^,]*)?;base64,[A-Za-z0-9+/=]+$/i.test(u)?u:"";
 if(kind==="file"){if(/^data:(text\/html|image\/svg\+xml|application\/xhtml|text\/javascript|application\/javascript)/i.test(u))return "";
  return /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+)?(;[^,]*)?,/i.test(u)?u:""}
 return ""}
function cxPushMsg(conv,msg){var c=cxEnsure();
 msg.id=msg.id||uid("m");msg.t=localToday()+" "+nowT();msg.readBy=msg.readBy||[];msg.at=msg.at||[];
 if(msg.url!==undefined)msg.url=cxSafeUrl(msg.url,msg.kind);
 if(!c.msgs[conv])c.msgs[conv]=[];
 c.msgs[conv].push(msg);save();return msg}
function cxSimulate(conv,msg){
 return; /* 通讯未接通：不伪造已读和自动回复 */}
function cxRefreshMsgs(){var box=$("#cxMsgs");if(!box)return;
 box.innerHTML=cxMsgsHtml(cxConv);box.scrollTop=box.scrollHeight;
 var hd=$("#cxConvList");if(hd)hd.innerHTML=cxConvListHtml()}
function cxTabsHtml(){
 var un=cxUnreadTotal(),c=cxEnsure();
 var pendAp=c.approvals.filter(function(a){return a.status==="待审批"}).length;
 var myTasks=c.tasks.filter(function(t){return t.status==="待完成"
  &&t.to.indexOf("me")>=0&&t.doneBy.indexOf("me")<0}).length;
 var tabs=[["chat","消息",un],["support","在线客服",0],["contacts","联系人",0],["group","集团通讯",0],
  ["tasks","任务",myTasks],["attend","考勤打卡",0],["approve","审批",pendAp],
  ["shift","排班",0],["me","我的资料",0]];
 return '<div class="cx-tabs">'+tabs.map(function(t){
  return '<button class="'+(cxTab===t[0]?"on":"")+'" data-cact="tab" data-v="'+t[0]+'">'
   +t[1]+(t[2]?'<span class="cx-dot">'+t[2]+"</span>":"")+"</button>"}).join("")+"</div>"}
/* 通讯中心：员工自动进本店群+集团群；集团消息弹窗/红点/未读已读/补收 */
function cxSyncGroups(){
 var c=S.comm;if(!c||!c.people)return;
 var changed=false;
 var gall=c.groups.filter(function(g){return g.id==="gall"})[0];
 if(!gall){gall={id:"gall",name:"集团全员群",kind:"all",members:[],
   owner:"me",admins:[],notice:"集团消息在此发布，各店收到后回复已读。",pinned:""};
  c.groups.unshift(gall);changed=true}
 c.people.forEach(function(p){
  if(gall.members.indexOf(p.id)<0){gall.members.push(p.id);changed=true}
  if(p.store&&p.id!=="me"){
   var sg=c.groups.filter(function(g){
    return g.kind==="store"&&g.name===p.store+"工作群"})[0];
   if(!sg){sg={id:uid("g"),name:p.store+"工作群",kind:"store",
     members:["me"],owner:p.id,admins:["me"],
     notice:"交接班、订货、客诉都在群里留痕。",pinned:""};
    c.groups.push(sg);changed=true}
   if(sg.members.indexOf(p.id)<0){sg.members.push(p.id);changed=true}}});
 if(changed)save();
 return c}
function cxGroupUnread(){
 var c=cxEnsure();
 return (c.msgs["g:gall"]||[]).filter(function(m){
  return (m.kind==="notice"||m.kind==="urgent")&&m.from!=="me"
   &&(m.readBy||[]).indexOf("me")<0})}
var cxPopupShown={};
function cxGroupPopupCheck(){
 var un=cxGroupUnread().filter(function(m){return !cxPopupShown[m.id]});
 if(!un.length)return;
 var m=un[un.length-1];
 cxPopupShown[m.id]=1;
 showModal("<h2>"+(m.kind==="urgent"?"紧急通知":"集团消息")+" · "+esc(m.title||"")+"</h2>"
  +'<p class="muted">'+esc(cxPerson(m.from).name)+" · "+esc(m.t)
  +" · 还有 "+un.length+" 条未读集团消息</p>"
  +'<div style="white-space:pre-wrap;line-height:1.7;font-size:16px">'+esc(m.text||"")+"</div>"
  +'<div class="foot"><button class="btn" data-act="cx-popup-later">稍后再看</button>'
  +'<button class="btn pri big" data-act="cx-popup-read" data-id="'+esc(m.id)+'">已读</button>'
  +'<button class="btn teal big" data-act="cx-popup-go">去通讯中心</button></div>',true)}
function cxCatchUp(){
 /* 补收：离线期间的集团消息重新拉取，未读的弹窗提醒 */
 cxSyncGroups();
 var un=cxGroupUnread();
 cxPopupShown={};
 if(un.length)cxGroupPopupCheck();
 return un.length}
function __fsc4194(L){
cxEnsure();
cxSyncGroups();
L.h=('<div class="card" style="border:2px solid #d9930d;margin-bottom:12px">'
  +'<b>未连接</b>'
  +'<span class="muted"> 本机消息 · 通话未接通</span></div>'
  +cxTabsHtml());
if(cxTab==="support")L.h+=cxSupportHtml();
 else if(cxTab==="chat")L.h+=cxChatHtml();
 else if(cxTab==="contacts")L.h+=cxContactsHtml();
 else if(cxTab==="group")L.h+=cxGroupAdminHtml();
 else if(cxTab==="tasks")L.h+=cxTasksHtml();
 else if(cxTab==="attend")L.h+=cxAttendHtml();
 else if(cxTab==="approve")L.h+=cxApproveHtml();
 else if(cxTab==="shift")L.h+=cxShiftHtml();
 else L.h+=cxProfileHtml();
return {__r:1,v:(L.h)}
}
function vChat(){var L={__this:this,__args:arguments};var __hs=[__fsc4194];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 在线客服：商家从通讯中心发起，走云中继真通讯，后台客服接待回复；未云端登录时只存本机。 */
var _supportCursor=0,_supportPulling=false;
function cxSupportPull(){ if(_supportPulling||!cloudToken())return; _supportPulling=true;
 cloudReq("/api/support/messages?since="+_supportCursor,{relay:true}).then(function(d){
  var dsk=cxSupportEnsure(),changed=false;
  (d.messages||[]).forEach(function(m){ _supportCursor=Math.max(_supportCursor,m.seq||0);
   if(m.from==="agent"&&!dsk.msgs.some(function(x){return x.seq===m.seq})){
    dsk.msgs.push({from:"agent",name:m.name||"点食成金客服",text:m.text,t:"",seq:m.seq});changed=true}});
  if(changed){save();render()}
 }).catch(function(){}).then(function(){_supportPulling=false})}
function cxSupportEnsure(){ if(!S.supportDesk)S.supportDesk={msgs:[{from:"agent",name:"点食成金客服",text:"您好，有什么可以帮您？打印机、结账、会员、库存问题都可以问。",t:""}]}; return S.supportDesk; }
function cxSupportHtml(){ var d=cxSupportEnsure();
 var h='<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 6px">在线客服</h3>'
  +'<p class="muted" style="margin:0 0 12px">'+(cloudToken()?"已接通云中继":"未云端登录 · 本机消息")+'</p>'
  +'<div style="min-height:240px;max-height:460px;overflow:auto;border:1px solid var(--line,#ddd);border-radius:12px;padding:12px">'
  +d.msgs.map(function(m){ var mine=m.from==="merchant";
    return '<div style="margin:8px 0;text-align:'+(mine?"right":"left")+'"><span style="display:inline-block;max-width:78%;padding:8px 12px;border-radius:12px;background:'+(mine?"#d9b96f;color:#1a1405":"rgba(127,127,127,.15)")+'"><small>'+esc(m.name)+(m.t?" "+esc(m.t):"")+'</small><br>'+esc(m.text)+'</span></div>';}).join("")
  +'</div>'
  +'<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px">'
  +["打印机打不出单","结账怎么退单","会员储值怎么弄","想开移动端"].map(function(q){
     return '<button class="btn" data-cact="support-quick" data-v="'+q+'">'+q+'</button>';}).join("")
  +'</div>'
  +'<div class="row" style="margin-top:10px;gap:8px"><button class="btn pri" data-act="go" data-v="remote">远程维护</button></div>'
  +'<div class="row" style="margin-top:10px;gap:8px"><input id="cxSupportInput" class="cx-search" style="flex:1" placeholder="输入要问客服的问题">'
  +'<button class="btn pri" data-cact="support-send">发送</button></div></div>';
 return h}
function cxSupportSend(text){ text=(text||"").trim(); if(!text){toast("先输入问题");return}
 var d=cxSupportEnsure(), now=new Date();
 var t=("0"+now.getHours()).slice(-2)+":"+("0"+now.getMinutes()).slice(-2);
 d.msgs.push({from:"merchant",name:(S.store&&S.store.name)||"商家",text:text,t:t});
 save(); render();
 if(!cloudToken()){toast("未云端登录，消息只存本机");return}
 cloudReq("/api/support/messages",{relay:true,method:"POST",body:{text:text,name:(S.store&&S.store.name)||"商家"}})
  .then(function(){toast("已发到总部客服");cxSupportPull()})
  .catch(function(e){toast("发送失败："+String(e&&e.message||e))}); }
function cxConvListHtml(){
 var list=cxConvList();
 if(cxQ)list=list.filter(function(x){return x.name.indexOf(cxQ)>=0
  ||(x.person&&(x.person.title+x.person.store).indexOf(cxQ)>=0)});
 if(!list.length)return '<div class="cx-empty">没有找到会话</div>';
 return list.map(function(x){
  var ava=x.group?'<span class="cx-ava" style="background:var(--ink)">群</span>':cxAva(x.person);
  var sub=x.group?x.group.members.length+" 人 · "+cxLastText(x.last)
   :x.person.store+" · "+x.person.title;
  return '<button class="cx-conv'+(cxConv===x.id?" on":"")+'" data-cact="conv" data-v="'+esc(x.id)+'">'
   +ava+'<span class="cx-cmain"><b>'+esc(x.name)
   +(x.atMe?' <span class="cx-st bad">有人@我</span>':"")+'</b>'
   +'<span class="cx-last">'+esc(sub)+"</span></span>"
   +'<span><span class="cx-time">'+esc(x.last?x.last.t.slice(5):"")+"</span>"
   +(x.unread?'<br><span class="cx-dot">'+x.unread+"</span>":"")+"</span></button>"}).join("")}
function cxChatHtml(){
 if(!cxConv||(cxConv.indexOf("g:")===0&&!cxGroup(cxConv.slice(2))))cxConv="g:gall";
 var h='<div class="cx-wrap"><div class="cx-panel" style="padding:12px">'
  +'<input class="cx-search" id="cxQ" placeholder="搜会话 / 联系人 / 职务" value="'+esc(cxQ)+'">'
  +'<div class="row" style="margin-bottom:8px;flex-wrap:wrap">'
  +'<button class="btn pri" data-cact="new-group">＋ 建群</button>'
  +'<button class="btn" data-cact="broadcast">发布集团消息</button></div>'
  +'<div class="cx-list" id="cxConvList" style="padding:0">'+cxConvListHtml()+"</div></div>";
 h+='<div class="cx-panel cx-chat">'+cxChatPaneHtml()+"</div></div>";
 return h}
function cxConvTitle(){
 if(cxConv.indexOf("g:")===0){var g=cxGroup(cxConv.slice(2));
  return g?{name:g.name,sub:g.members.length+" 人",group:g}:{name:"群聊",sub:""}}
 var p=cxPerson(cxConv.slice(2));
 return {name:p.name,sub:p.store+" · "+p.title+(p.online?" · 在线":" · 离线"),person:p}}
function cxChatPaneHtml(){
 var info=cxConvTitle(),c=cxEnsure(),g=info.group;
 var h='<div class="cx-chat-head">'
  +(g?'<span class="cx-ava" style="background:var(--ink)">群</span>':cxAva(info.person))
  +'<span class="grow"><b>'+esc(info.name)+'</b><br><span class="muted">'+esc(info.sub)+"</span></span>"
  +'<button class="btn" disabled title="未接通">语音通话·未接通</button>'
  +'<button class="btn" disabled title="未接通">视频通话·未接通</button>'
  +'<button class="btn cx-sos" disabled title="未接通">紧急呼叫·未接通</button>'
  +(g?'<button class="btn" data-cact="group-set">群设置</button>'
     :'<button class="btn" data-cact="person-card" data-v="'+esc(info.person.id)+'">资料</button>')
  +"</div>";
 if(g&&g.notice)h+='<div class="cx-pinbar"><b>群公告</b><span class="grow">'+esc(g.notice)+"</span>"
  +'<button class="mini" data-cact="group-set">置顶公告</button></div>';
 if(g&&g.pinned){var pm=(c.msgs[cxConv]||[]).filter(function(m){return m.id===g.pinned})[0];
  if(pm)h+='<div class="cx-pinbar"><b>置顶消息</b><span class="grow">'+esc(cxLastText(pm))+"</span>"
   +'<button class="mini" data-cact="unpin">取消置顶</button></div>'}
 h+='<div class="cx-msgs" id="cxMsgs">'+cxMsgsHtml(cxConv)+"</div>";
 h+='<div class="cx-composer"><div class="cx-tools">'
  +'<label class="btn">图片<input type="file" id="cxFileImg" accept="image/*" style="display:none"></label>'
  +'<label class="btn">视频<input type="file" id="cxFileVideo" accept="video/*" style="display:none"></label>'
  +'<label class="btn">文件<input type="file" id="cxFileDoc" style="display:none"></label>'
  +'<button class="btn" id="cxVoiceBtn" data-cact="voice-msg">点此说话发语音</button>'
  +'<button class="btn" data-cact="speech-text">语音转文字</button>'
  +(g?'<button class="btn" data-cact="at-picker">@人</button>':"")
  +'<button class="btn" data-cact="task-new">发任务</button>'
  +(g&&g.kind==="all"?'<button class="btn" data-cact="broadcast">集团消息</button>':"")
  +'</div><div class="cx-inputrow">'
  +'<textarea id="cxInput" placeholder="打字说话，Enter 发送，Shift+Enter 换行"></textarea>'
  +'<button class="btn pri big" data-cact="send">发送</button></div></div>';
 return h}
function __fsc103070(__fsL103069){
__fsL103069.url=(cxSafeUrl(__fsL103069.m.url||cxMemMedia[__fsL103069.m.id]||"",__fsL103069.m.kind));
if((__fsL103069.m.kind==="img"||__fsL103069.m.kind==="video"||__fsL103069.m.kind==="file")&&!__fsL103069.url)
  return {__r:1,v:('<div class="cx-bubble"><span class="muted">附件不可用（已拦截不安全链接）</span></div>')};
if(__fsL103069.m.kind==="img")return {__r:1,v:('<div class="cx-bubble"><img class="cx-img" src="'+esc(__fsL103069.url)+'" alt="图片消息" data-cact="img-view" data-v="'+esc(__fsL103069.m.id)+'">'
  +(__fsL103069.m.text?'<div style="margin-top:6px">'+esc(__fsL103069.m.text)+"</div>":"")+"</div>")};
if(__fsL103069.m.kind==="video")return {__r:1,v:('<div class="cx-bubble"><video src="'+esc(__fsL103069.url)+'" controls playsinline></video>'
  +(__fsL103069.m.text?'<div style="margin-top:6px">'+esc(__fsL103069.m.text)+"</div>":"")+"</div>")};
}
function __fsc103071(__fsL103069){
if(__fsL103069.m.kind==="file"){__fsL103069.ext=((__fsL103069.m.name||"").split(".").pop().toUpperCase().slice(0,4)||"文件");
  return {__r:1,v:('<div class="cx-bubble"><a class="cx-file" href="'+esc(__fsL103069.url)+'" download="'+esc(__fsL103069.m.name||"文件")+'">'
   +'<span class="cx-fic">'+esc(__fsL103069.ext)+'</span><span><b>'+esc(__fsL103069.m.name||"文件")+"</b><br>"
   +'<span class="muted">'+esc(__fsL103069.m.size||"")+" · 点此下载</span></span></a></div>")};}
if(__fsL103069.m.kind==="voice")return {__r:1,v:('<div class="cx-bubble"><button class="btn" data-cact="voice-play" data-v="'+esc(__fsL103069.m.id)
  +'">▶ 语音 '+(__fsL103069.m.dur||0)+' 秒</button></div>')};
if(__fsL103069.m.kind==="notice"||__fsL103069.m.kind==="urgent")
  return {__r:1,v:('<div class="cx-notice'+(__fsL103069.m.kind==="urgent"?" cx-urgent":"")+'"><h4>'
   +(__fsL103069.m.kind==="urgent"?"紧急通知":"集团消息")+" · "+esc(__fsL103069.m.title||"")+"</h4>"
   +'<div style="white-space:pre-wrap;line-height:1.65">'+esc(__fsL103069.m.text||"")+"</div></div>")};
}
function __fsc103072(__fsL103069){
if(__fsL103069.m.kind==="task")return {__r:1,v:('<div class="cx-notice"><h4>任务 · '+esc(__fsL103069.m.title||"")+"</h4>"
  +'<div style="white-space:pre-wrap;line-height:1.65">'+esc(__fsL103069.m.text||"")+"</div>"
  +(__fsL103069.m.due?'<div class="muted" style="margin-top:5px">截止：'+esc(__fsL103069.m.due)+"</div>":"")+"</div>")};
__fsL103069.txt=(esc(__fsL103069.m.text||"").replace(/@([^\s@]+)/g,'<span class="cx-at">@$1</span>'));
return {__r:1,v:('<div class="cx-bubble">'+__fsL103069.txt+"</div>")};
}
function cxMsgBody(m){var __fsL103069={__this:this,__args:arguments};__fsL103069.m=m;var __hs=[__fsc103070,__fsc103071,__fsc103072];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103069);if(__o&&__o.__r)return __o.v}}
function cxMsgsHtml(conv){
 var c=cxEnsure(),ms=c.msgs[conv]||[];
 if(!ms.length)return '<div class="cx-empty">还没有消息，打个招呼吧</div>';
 var g=conv.indexOf("g:")===0?cxGroup(conv.slice(2)):null;
 var total=g?Math.max(1,g.members.length-1):1;
 return ms.map(function(m){
  if(m.kind==="sys")return '<div class="cx-sys">'+esc(m.text)+"</div>";
  var p=cxPerson(m.from),mine=m.from==="me";
  var readN=(m.readBy||[]).filter(function(id){return id!==m.from}).length;
  var readHtml=mine?'<button class="cx-read" data-cact="read-detail" data-v="'+esc(m.id)+'">'
    +(readN>=total?"全部已读":"已读 "+readN+"/"+total+" · 未读 "+Math.max(0,total-readN))+"</button>"
   :'<span class="cx-read">'+esc(m.t.slice(5))+"</span>";
  var roleTag="";
  if(g){if(g.owner===m.from)roleTag=' <span class="cx-title-tag owner">群主</span>';
   else if((g.admins||[]).indexOf(m.from)>=0)roleTag=' <span class="cx-title-tag admin">群管理员</span>'}
  return '<div class="cx-msg'+(mine?" me":"")+'">'
   +'<button data-cact="person-card" data-v="'+esc(p.id)+'" style="border:0;background:none;padding:0;cursor:pointer">'
   +cxAva(p,"sm")+"</button>"
   +'<div class="cx-mcol"><div class="cx-who"><b>'+esc(p.name)+"</b>"
   +'<span class="cx-title-tag">'+esc(p.store||"")+(p.title?" · "+esc(p.title):"")+"</span>"
   +roleTag+'<span>'+esc(m.t.slice(5))+"</span>"
   +(g?'<button class="mini" data-cact="pin-msg" data-v="'+esc(m.id)+'">置顶</button>':"")
   +"</div>"+cxMsgBody(m)+readHtml+"</div></div>"}).join("")}
function cxPersonCard(p){
 return '<div class="cx-panel cx-person">'+cxAva(p)
  +'<div class="cx-pmain"><b>'+esc(p.name)+"</b>"+(p.nick&&p.nick!==p.name?' <span class="muted">('+esc(p.nick)+")</span>":"")
  +'<div style="margin-top:5px">'+cxTag(p)+"</div>"
  +(p.sign?'<div class="cx-sign">'+esc(p.sign)+"</div>":"")
  +'<div class="cx-sign">'+(p.online?"在线":"离线")+(p.phone?" · "+esc(maskPhone(p.phone)):"")+"</div>"
  +'<div class="cx-pbtns">'
  +(p.id==="me"?'<button class="btn pri" data-cact="tab" data-v="me">编辑我的资料</button>'
   :'<button class="btn pri" data-cact="chat-with" data-v="'+esc(p.id)+'">私聊</button>'
    +'<button class="btn" disabled title="未接通">语音·未接通</button>'
    +'<button class="btn" disabled title="未接通">视频·未接通</button>'
    +'<button class="btn cx-sos" disabled title="未接通">紧急呼叫·未接通</button>')
  +'<button class="btn" data-cact="person-edit" data-v="'+esc(p.id)+'">改头衔资料</button>'
  +"</div></div></div>"}
function cxContactsHtml(){
 var c=cxEnsure();
 var h='<div class="row" style="margin-bottom:6px;flex-wrap:wrap">'
  +'<input id="cxQ2" placeholder="搜姓名 / 门店 / 职务" value="'+esc(cxQ)+'" style="flex:1;min-width:200px">'
  +'<button class="btn pri" data-cact="person-add">＋ 添加成员</button>'
  +'<button class="btn" data-cact="cgroup-new">＋ 新建分组</button>'
  +'<button class="btn" data-cact="new-group">＋ 建群</button></div>';
 var q=cxQ;
 function match(p){return !q||(p.name+p.store+p.title+p.dept).indexOf(q)>=0}
 c.contactGroups.forEach(function(cg){
  var ps=cg.members.map(cxPerson).filter(match);
  h+='<div class="cx-group-h"><b>分组 · '+esc(cg.name)+'</b><span class="muted">'+cg.members.length+' 人</span>'
   +'<span class="grow"></span><button class="btn" data-cact="cgroup-chat" data-v="'+esc(cg.id)+'">群聊这个分组</button>'
   +'<button class="btn" data-cact="cgroup-edit" data-v="'+esc(cg.id)+'">管理分组</button></div>'
   +'<div class="cx-people">'+ps.map(cxPersonCard).join("")+"</div>"});
 var stores=[];c.people.forEach(function(p){if(stores.indexOf(p.store)<0)stores.push(p.store)});
 stores.forEach(function(st){
  var ps=c.people.filter(function(p){return p.store===st&&match(p)});
  if(!ps.length)return;
  h+='<div class="cx-group-h"><b>'+esc(st)+'</b><span class="muted">'+ps.length+' 人 · 在线 '
   +ps.filter(function(p){return p.online}).length+"</span></div>"
   +'<div class="cx-people">'+ps.map(cxPersonCard).join("")+"</div>"});
 return h}
function cxGroupAdminHtml(){
 var c=cxEnsure();
 var h='<div class="cx-kpis">'
  +'<div class="cx-panel cx-kpi"><div class="l">连锁门店</div><div class="v">'+cxStores().length+'</div><div class="s">未连接</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">通讯成员</div><div class="v">'+c.people.length+'</div><div class="s">在线 '+c.people.filter(function(p){return p.online}).length+' 人</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">群聊</div><div class="v">'+c.groups.length+'</div><div class="s">含集团全员群</div></div>'
  +'<div class="cx-panel cx-kpi"><div class="l">未读消息</div><div class="v">'+cxUnreadTotal()+'</div><div class="s">含@我的消息</div></div></div>';
 h+='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-cact="broadcast">发布集团消息</button>'
  +'<button class="btn big" data-cact="task-new">发布集团任务</button>'
  +'<button class="btn big" data-act="cx-catchup">补收集团消息</button>'
  +'<button class="btn big" data-cact="new-group">建群</button>'
  +'<button class="btn big cx-sos" disabled title="未接通">紧急呼叫全员·未接通</button></div>';
 h+='<div class="cx-panel" style="padding:16px;margin-bottom:14px"><h3 style="margin:0 0 10px">全部群聊与管理员</h3>'
  +'<div class="cx-scroll"><table class="cx-table"><tr><th>群名</th><th>人数</th><th>群主</th><th>群管理员</th><th>群公告</th><th>操作</th></tr>'
  +c.groups.map(function(g){
   return "<tr><td><b>"+esc(g.name)+"</b></td><td>"+g.members.length+"</td><td>"
    +esc(cxPerson(g.owner).name)+"</td><td>"
    +((g.admins||[]).map(function(id){return esc(cxPerson(id).name)}).join("、")||"—")
    +'</td><td class="muted">'+esc(g.notice||"—")+'</td><td><span class="row" style="flex-wrap:wrap">'
    +'<button class="btn" data-cact="conv-go" data-v="g:'+esc(g.id)+'">进群</button>'
    +'<button class="btn" data-cact="group-set-id" data-v="'+esc(g.id)+'">设置管理员</button>'
    +"</span></td></tr>"}).join("")+"</table></div></div>";
 h+='<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 6px">通讯管理员</h3>'
  +'<p class="muted" style="margin:0 0 10px">点名字切换管理员</p>'
  +'<div class="row" style="flex-wrap:wrap">'+c.people.map(function(p){
   return '<button class="btn'+(p.admin?" pri":"")+'" data-cact="toggle-admin" data-v="'+esc(p.id)+'">'
    +esc(p.name)+" · "+esc(p.title)+(p.admin?"（管理员）":"")+"</button>"}).join("")+"</div></div>";
 return h}
function cxTasksHtml(){
 var c=cxEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-cact="task-new">＋ 发布任务</button>'
  +'<span class="muted"></span></div>';
 if(!c.tasks.length)return h+'<div class="cx-panel cx-empty">暂无任务</div>';
 return h+'<div class="cx-people" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))">'
  +c.tasks.map(function(t){
   var done=t.doneBy.length,total=t.to.length;
   return '<div class="cx-panel" style="padding:16px"><div class="row"><b style="font-size:16px" class="grow">'
    +esc(t.title)+'</b><span class="cx-st '+(t.status==="已完成"?"done":"wait")+'">'+t.status+"</span></div>"
    +'<p class="muted" style="margin:8px 0">'+esc(t.desc||"")+"</p>"
    +'<div class="muted">发布：'+esc(cxPerson(t.from).name)+" · 截止："+esc(t.due||"—")+"</div>"
    +'<div class="muted" style="margin-top:4px">执行：'
    +t.to.map(function(id){return esc(cxPerson(id).name)
      +(t.doneBy.indexOf(id)>=0?" ✓":"")}).join("、")
    +"（"+done+"/"+total+" 已完成）</div>"
    +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
    +(t.to.indexOf("me")>=0&&t.doneBy.indexOf("me")<0
      ?'<button class="btn pri" data-cact="task-done" data-v="'+esc(t.id)+'">我完成了</button>':"")
    +'<button class="btn" data-cact="task-remind" data-v="'+esc(t.id)+'">催办提醒</button>'
    +'<button class="btn" data-cact="task-del" data-v="'+esc(t.id)+'">删除</button>'
    +"</div></div>"}).join("")+"</div>"}
function cxAttendHtml(){
 var c=cxEnsure(),t0=localToday();
 var mine=c.attend.filter(function(a){return a.personId==="me"&&a.date===t0})[0];
 var todayList=c.attend.filter(function(a){return a.date===t0});
 var h='<div class="cx-wrap" style="grid-template-columns:340px 1fr">'
  +'<div class="cx-panel cx-clock"><div class="muted">'+t0+" · "+esc(cxMe().store)+'</div>'
  +'<div class="cx-now" id="cxClockNow">'+nowT()+'</div>'
  +'<div style="margin:8px 0 16px">'+cxAva(cxMe())+" <b>"+esc(cxMe().name)+"</b> "
  +'<span class="cx-title-tag">'+esc(cxMe().title)+"</span></div>"
  +(mine&&mine.in&&!mine.out
    ?'<div class="muted" style="margin-bottom:12px">上班打卡 '+mine.in+'</div>'
     +'<button class="btn pri big" data-cact="clock-out">下班打卡</button>'
    :mine&&mine.out
     ?'<div class="muted">今日已打卡：上班 '+mine.in+" · 下班 "+mine.out+"</div>"
     :'<button class="btn pri big" data-cact="clock-in">上班打卡</button>')
  +'<p class="muted" style="margin-top:14px">打卡记录同步到集团考勤，店长可查看本店全员。</p></div>';
 h+='<div class="cx-panel" style="padding:16px"><h3 style="margin:0 0 10px">今日考勤（'+todayList.length+' 人已打卡）</h3>'
  +'<div class="cx-scroll"><table class="cx-table"><tr><th>姓名</th><th>门店 · 职务</th><th>上班</th><th>下班</th><th>状态</th></tr>'
  +c.people.map(function(p){
   var a=todayList.filter(function(x){return x.personId===p.id})[0];
   return "<tr><td><b>"+esc(p.name)+'</b></td><td class="muted">'+esc(p.store)+" · "+esc(p.title)
    +"</td><td>"+(a?a.in:"—")+"</td><td>"+(a&&a.out?a.out:"—")+"</td><td>"
    +(a?(a.out?'<span class="cx-st done">已下班</span>':'<span class="cx-st doing">工作中</span>')
       :'<span class="cx-st grey">未打卡</span>')+"</td></tr>"}).join("")
  +"</table></div></div></div>";
 return h}
function cxApproveHtml(){
 var c=cxEnsure();
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-cact="approve-new">＋ 提交申请（请假/加班/调班/报销）</button>'
  +'<span class="muted">提交后自动通知管理员审批，结果回消息。</span></div>';
 if(!c.approvals.length)return h+'<div class="cx-panel cx-empty">暂无审批单</div>';
 return h+'<div class="cx-panel" style="padding:8px 16px"><div class="cx-scroll">'
  +'<table class="cx-table"><tr><th>申请人</th><th>类型</th><th>时间</th><th>事由</th><th>状态</th><th>审批</th></tr>'
  +c.approvals.map(function(a){var p=cxPerson(a.personId);
   return "<tr><td><b>"+esc(p.name)+'</b><br><span class="muted">'+esc(p.store)+" · "+esc(p.title)+"</span></td>"
    +'<td><span class="cx-st doing">'+esc(a.type)+"</span></td>"
    +"<td>"+esc(a.from)+(a.to&&a.to!==a.from?" 至 "+esc(a.to):"")
    +(a.days?"<br>"+a.days+" 天":"")+"</td>"
    +'<td style="max-width:300px">'+esc(a.reason)
    +(a.reply?'<br><span class="muted">批复：'+esc(a.reply)+"</span>":"")+"</td>"
    +"<td>"+(a.status==="待审批"?'<span class="cx-st wait">待审批</span>'
      :a.status==="已通过"?'<span class="cx-st done">已通过</span>'
      :'<span class="cx-st bad">已拒绝</span>')+"</td>"
    +"<td>"+(a.status==="待审批"
      ?'<span class="row" style="flex-wrap:wrap"><button class="btn pri" data-cact="approve-yes" data-v="'+esc(a.id)+'">通过</button>'
       +'<button class="btn" data-cact="approve-no" data-v="'+esc(a.id)+'">拒绝</button></span>'
      :'<span class="muted">'+esc(cxPerson(a.approver).name)+"</span>")+"</td></tr>"}).join("")
  +"</table></div></div>"}
function cxShiftHtml(){
 var c=cxEnsure(),t0=localToday();
 var dates=[];for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()+i);
  dates.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"))}
 var h='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-cact="shift-add">＋ 排班</button>'
  +'<button class="btn big" data-cact="shift-publish">发布排班通知到全员群</button>'
  +'<span class="muted">发布后全员通知</span></div>';
 dates.forEach(function(dt){
  var list=c.shifts.filter(function(s){return s.date===dt});
  h+='<div class="cx-group-h"><b>'+dt+(dt===t0?"（今天）":"")+'</b><span class="muted">'+list.length+' 班</span></div>';
  if(!list.length){h+='<div class="cx-panel cx-empty" style="padding:16px">未排班</div>';return}
  h+='<div class="cx-shift-grid">'+cxStores().map(function(st){
   var ss=list.filter(function(s){return s.store===st});
   if(!ss.length)return "";
   return '<div class="cx-panel" style="padding:14px"><b>'+esc(st)+"</b>"
    +ss.map(function(s){var p=cxPerson(s.personId);
     return '<div class="row" style="margin-top:9px">'+cxAva(p,"sm")
      +'<span class="grow"><b>'+esc(p.name)+'</b> <span class="muted">'+esc(p.title)+"</span><br>"
      +'<span class="cx-st doing">'+esc(s.shift)+"</span></span>"
      +'<button class="mini" data-cact="shift-del" data-v="'+esc(s.id)+'">删</button></div>'}).join("")
    +"</div>"}).join("")+"</div>"});
 return h}
function cxProfileHtml(){
 var me=cxMe();
 return '<div class="cx-panel" style="padding:20px;max-width:760px">'
  +'<div class="row" style="align-items:center;gap:16px;margin-bottom:16px">'
  +cxAva(me,"lg")+'<span><b style="font-size:22px">'+esc(me.name)+"</b><br>"+cxTag(me)
  +'<br><span class="muted">'+esc(me.sign||"")+"</span></span></div>"
  +'<div class="cx-form">'
  +'<label class="f"><span>姓名</span><input id="pf-name" value="'+esc(me.name)+'"></label>'
  +'<label class="f"><span>昵称</span><input id="pf-nick" value="'+esc(me.nick||"")+'"></label>'
  +'<label class="f"><span>头衔 · 门店/部门</span><input id="pf-store" value="'+esc(me.store||"")+'"></label>'
  +'<label class="f"><span>头衔 · 职务</span><input id="pf-title" value="'+esc(me.title||"")+'"></label>'
  +'<label class="f"><span>部门</span><input id="pf-dept" value="'+esc(me.dept||"")+'"></label>'
  +'<label class="f"><span>电话</span><input id="pf-phone" value="'+esc(me.phone||"")+'"></label>'
  +'<label class="f"><span>个性签名（形象资料）</span><input id="pf-sign" value="'+esc(me.sign||"")+'"></label>'
  +'<label class="f"><span>头像底色</span><input type="color" id="pf-color" value="'+esc(me.color||"#a97c3f")+'" style="height:46px;padding:4px"></label>'
  +'</div><div class="row" style="margin-top:16px;flex-wrap:wrap">'
  +'<label class="btn">上传头像图片<input type="file" id="pf-avatar" accept="image/*" style="display:none"></label>'
  +'<button class="btn" data-cact="avatar-clear">清除头像用姓名首字</button>'
  +'<span class="grow"></span><button class="btn pri big" data-cact="profile-save">保存资料</button>'
  +"</div></div>"}
/* ---------- 通讯中心弹窗 ---------- */
function cxPeopleChecks(sel,name){
 var c=cxEnsure();
 var people=c.people.filter(function(p){return p.id!=="me"});
 return multiPickHtml("cx-"+name,"选择成员",
  people.map(function(p){return [p.id,p.name+" · "+p.store+" · "+p.title,p.store||"成员"]}),
  sel||[],'<span style="display:none">'+people.map(function(p){
   return '<input type="checkbox" name="'+name+'" value="'+esc(p.id)+'"'
    +((sel||[]).indexOf(p.id)>=0?" checked":"")+">"}).join("")+"</span>")}
function cxChecked(name){return $$('input[name="'+name+'"]:checked').map(function(x){return x.value})}
function cxModalNewGroup(){
 showModal("<h2>建群</h2>"
  +'<div class="cx-form"><label class="f"><span>群名称</span><input id="ng-name" placeholder="如：新品推广群"></label>'
  +'<label class="f"><span>群公告（置顶）</span><input id="ng-notice" placeholder="群里要遵守的事"></label></div>'
  +'<p class="muted" style="margin:12px 0 6px">选择群成员（可跨店）</p>'+cxPeopleChecks([],"ng-mem")
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="new-group-save">建群并进入</button></div>',true)}

/* ---------- 紧急呼叫：选个人 / 选群 / 呼叫整个集团 + 营业界面提示 ---------- */
var cxSosMode="person",cxSosTarget="",cxSosText="";
function cxSosAlerts(){var c=cxEnsure();
 if(!Array.isArray(c.sosAlerts))c.sosAlerts=[];
 return c.sosAlerts}
function cxSosBannerHtml(){
 try{
  var list=cxSosAlerts().filter(function(a){return !a.dismissed});
  if(!list.length)return "";
  return list.slice(0,3).map(function(a){
   var st=a.ackedBy&&a.ackedBy.length
    ?"本机记录 · 未接通，对方未确认"
    :"本机记录 · 未接通，对方未收到";
   return '<div class="sos-banner" role="alert"><span class="sos-badge">紧急呼叫</span>'
    +'<span class="grow"><b>'+esc(a.targetName)+'</b> '
    +'<span class="sos-txt">'+esc(a.text)+'</span><br>'
    +'<span class="muted">'+esc(a.t)+' 发出 · '+st+'</span></span>'
    +'<button class="btn cx-sos" data-cact="sos-goto" data-v="'+esc(a.conv)+'">去通讯中心看</button>'
    +'<button class="btn" data-cact="sos-again" data-v="'+esc(a.id)+'">再次呼叫</button>'
    +'<button class="btn" data-cact="sos-dismiss" data-v="'+esc(a.id)+'">知道了</button></div>'}).join("")
 }catch(e){return ""}}
var _sosPopped={};
function cxSosPopupCheck(){
 try{
  if(view!=="biz"&&view!=="fast")return;
  var mask=document.getElementById("mask");
  if(mask&&mask.classList.contains("show"))return;
  var a=cxSosAlerts().filter(function(x){return !x.dismissed&&!_sosPopped[x.id]})[0];
  if(!a)return;
  _sosPopped[a.id]=1;
  var st=a.ackedBy&&a.ackedBy.length
   ?"本机记录 · 未接通，对方未确认"
   :"本机记录 · 未接通，对方未收到";
  showModal('<div class="sos-pop" role="alertdialog" aria-label="紧急呼叫">'
   +'<span class="sos-badge">紧急呼叫</span> <b>'+esc(a.targetName)+'</b>'
   +'<span class="sos-txt">'+esc(a.text)+'</span>'
   +'<div class="muted">'+esc(a.t)+' 发出 · '+st+'</div></div>'
   +'<div class="foot"><button class="btn" data-cact="sos-dismiss" data-v="'+esc(a.id)+'">知道了</button>'
   +'<button class="btn" data-cact="sos-again" data-v="'+esc(a.id)+'">再次呼叫</button>'
   +'<button class="btn cx-sos big" data-cact="sos-goto" data-v="'+esc(a.conv)+'">去通讯中心看</button></div>');
 }catch(e){}}
function cxRecordSos(mode,target,targetName,conv,text,at){
 var a={id:uid("sos"),mode:mode,target:target,targetName:targetName,conv:conv,
  text:text,t:nowT(),ackedBy:[],dismissed:false};
 cxSosAlerts().unshift(a);
 cxSosAlerts().splice(20);
 save();/*auditD-comm: 不伪造对方已确认*/
 toast("紧急呼叫已记录在本机（通讯未接通，对方未收到）");
 return a}
function cxModalSos(mode){
 var c=cxEnsure();
 if(mode)cxSosMode=mode;
 if(cxSosMode==="all")cxSosTarget="gall";
 var modes=[["person","呼叫个人"],["group","呼叫群"],["all","呼叫整个集团"]];
 var body="";
 if(cxSosMode==="person"){
  body='<input id="sosQ" placeholder="搜姓名 / 门店 / 职务" style="width:100%;margin-bottom:8px">'
   +'<div style="max-height:320px;overflow:auto" id="sosList">'
   +c.people.filter(function(p){return p.id!=="me"}).map(function(p){
     return '<button class="cx-conv sos-pick sos-row'+(cxSosTarget===p.id?" on":"")
      +'" data-cact="sos-pick" data-v="'+esc(p.id)+'" data-name="'+esc(p.name+p.store+p.title)+'">'
      +cxAva(p)+'<span class="cx-cmain"><b>'+esc(p.name)
      +(p.online?' <span class="cx-st ok">在线</span>':' <span class="cx-st">离线</span>')
      +'</b><span class="cx-last">'+esc(p.store)+" · "+esc(p.title)+"</span></span>"
      +(cxSosTarget===p.id?'<span class="cx-st bad">已选</span>':"")+"</button>"}).join("")
   +"</div>"}
 else if(cxSosMode==="group"){
  body='<div style="max-height:320px;overflow:auto" id="sosList">'
   +c.groups.filter(function(g){return g.kind!=="all"}).map(function(g){
     return '<button class="cx-conv sos-pick'+(cxSosTarget===g.id?" on":"")
      +'" data-cact="sos-pick" data-v="'+esc(g.id)+'">'
      +'<span class="cx-ava" style="background:var(--ink)">群</span>'
      +'<span class="cx-cmain"><b>'+esc(g.name)+'</b><span class="cx-last">'
      +g.members.length+" 人 · 群主 "+esc(cxPerson(g.owner).name)+"</span></span>"
      +(cxSosTarget===g.id?'<span class="cx-st bad">已选</span>':"")+"</button>"}).join("")
   +"</div>"}
 else{
  var stores=cxStores();
  body='<div class="cx-notice cx-urgent"><h4>呼叫整个集团</h4>'
   +'<div>集团全员 '+(c.people.length-1)+' 人，含 '+stores.length+' 家门店：'
   +esc(stores.join("、"))+'。通讯未接通，只在本机记录，不会发到对方。</div></div>'}
 showModal("<h2>紧急呼叫·未接通</h2>"
  +'<div class="sos-modes">'+modes.map(function(m){
    return '<button class="'+(cxSosMode===m[0]?"on":"")+'" data-cact="sos-mode" data-v="'+m[0]+'">'+m[1]+"</button>"}).join("")+"</div>"
  +body
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px;margin-top:12px"><span>呼叫内容</span>'
  +'<textarea id="sos-text" rows="2" placeholder="如：后厨着火了，马上到大厅集合！">'+esc(cxSosText)+"</textarea></label>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn cx-sos big" data-cact="sos-send">记录紧急呼叫（未接通）</button></div>',true);
 var q=$("#sosQ");
 if(q)q.addEventListener("input",function(){
  var v=q.value.trim();
  document.querySelectorAll(".sos-row").forEach(function(r){
   r.style.display=!v||r.getAttribute("data-name").indexOf(v)>=0?"":"none"})})}
function cxSendSos(mode,target,text){
 var c=cxEnsure(),conv,at,targetName,callTarget;
 text=(text||"").trim();
 if(mode==="person"){
  var p=cxPerson(target);if(!target||p.name==="已离职"){toast("先选要呼叫的人");return false}
  conv="p:"+target;at=[target];targetName="紧急呼叫 "+p.name;callTarget=target;
  if(!text)text="紧急呼叫 "+p.name+"，请立即接听并回复！"}
 else if(mode==="group"){
  var g=cxGroup(target);if(!g){toast("先选要呼叫的群");return false}
  conv="g:"+target;at=g.members.filter(function(id){return id!=="me"});
  targetName="紧急呼叫「"+g.name+"」"+g.members.length+"人";callTarget=target;
  if(!text)text="紧急呼叫「"+g.name+"」全体成员，请立即接听并回复！"}
 else{
  var gall=cxGroup("gall");conv="g:gall";callTarget="gall";
  at=c.people.filter(function(p){return p.id!=="me"}).map(function(p){return p.id});
  targetName="紧急呼叫整个集团 "+at.length+"人";
  if(!text)text="紧急呼叫整个集团，所有门店立即接听并回复！"}
 var m=cxPushMsg(conv,{from:"me",kind:"urgent",title:"紧急呼叫",text:text,at:at});
 if(mode==="all"){var gg=cxGroup("gall");if(gg)gg.pinned=m.id;save()}
 cxRecordSos(mode,target,targetName,conv,text,at);
 cxConv=conv;
 try{speak(targetName+"。"+text,true)}catch(e){}
 cxSimulate(conv,m);
 cxStartCall(callTarget,"voice",true);
 return true}
function cxModalBroadcast(urgent){
 showModal("<h2>"+(urgent?"紧急通知":"发布集团消息")+"</h2>"
  +'<p class="muted">发到集团全员群，所有连锁店都能看到，可看已读未读。</p>'
  +'<div class="cx-form"><label class="f"><span>标题</span><input id="bc-title" placeholder="如：五一营业安排"></label>'
  +'<label class="f"><span>类型</span><select id="bc-kind"><option value="notice">集团消息</option>'
  +'<option value="urgent"'+(urgent?" selected":"")+'>紧急通知</option></select></label></div>'
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px;margin-top:12px"><span>内容</span>'
  +'<textarea id="bc-text" rows="4" placeholder="写清楚时间、门店、要做的事"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="broadcast-send">发布到全员群</button></div>',true)}
function cxModalTask(){
 showModal("<h2>发布任务</h2>"
  +'<div class="cx-form"><label class="f"><span>任务标题</span><input id="tk-title" placeholder="如：盘点上报"></label>'
  +'<label class="f"><span>截止时间</span><input id="tk-due" type="datetime-local"></label>'
  +'<label class="f"><span>派给</span><select id="tk-scope"><option value="pick">勾选成员</option>'
  +'<option value="managers">各店店长</option><option value="all">全员</option></select></label></div>'
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px;margin-top:12px"><span>任务说明</span>'
  +'<textarea id="tk-desc" rows="3"></textarea></label>'
  +'<p class="muted" style="margin:12px 0 6px">勾选执行人（派给勾选成员时生效）</p>'
  +cxPeopleChecks([],"tk-mem")
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="task-save">发布任务</button></div>',true)}
function cxModalGroupSet(gid){
 var g=cxGroup(gid);if(!g)return;
 showModal("<h2>群设置 · "+esc(g.name)+"</h2>"
  +'<div class="cx-form"><label class="f"><span>群名称</span><input id="gs-name" value="'+esc(g.name)+'"></label>'
  +'<label class="f"><span>群公告（置顶显示）</span><input id="gs-notice" value="'+esc(g.notice||"")+'"></label></div>'
  +'<h3 style="margin:16px 0 6px">群成员与管理员</h3>'
  +'<p class="muted" style="margin:0 0 8px">群主：'+esc(cxPerson(g.owner).name)
  +'。点「设管理员/取消」切换群管理员，管理员可改公告、管成员。</p>'
  +'<div style="max-height:320px;overflow:auto;border:1px solid var(--border);border-radius:14px;padding:6px">'
  +g.members.map(function(id){var p=cxPerson(id);var isAdmin=(g.admins||[]).indexOf(id)>=0;
   return '<div class="cx-check">'+cxAva(p,"sm")
    +'<span class="grow"><b>'+esc(p.name)+'</b> <span class="muted">'+esc(p.store)+" · "+esc(p.title)+"</span> "
    +(g.owner===id?'<span class="cx-title-tag owner">群主</span>'
      :isAdmin?'<span class="cx-title-tag admin">群管理员</span>':"")+"</span>"
    +(g.owner!==id?'<button class="btn" data-cact="gs-admin" data-v="'+esc(g.id)+'" data-p="'+id+'">'
      +(isAdmin?"取消管理员":"设管理员")+"</button>"
      +'<button class="btn" data-cact="gs-kick" data-v="'+esc(g.id)+'" data-p="'+id+'">移出</button>':"")
    +"</div>"}).join("")+"</div>"
  +'<h3 style="margin:16px 0 6px">拉人进群</h3>'
  +cxPeopleChecks(g.members,"gs-mem")
  +'<div class="foot"><button class="btn danger" data-cact="gs-dissolve" data-v="'+esc(g.id)+'">解散群</button>'
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="gs-save" data-v="'+esc(g.id)+'">保存群设置</button></div>',true)}
function cxModalPerson(p,isNew){
 var stores=cxStores();
 showModal("<h2>"+(isNew?"添加成员":"成员资料 · "+esc(p.name))+"</h2>"
  +'<div class="row" style="gap:14px;margin-bottom:14px">'+cxAva(p,"lg")
  +'<span>'+cxTag(p)+'<br><span class="muted">'+esc(p.sign||"")+"</span></span></div>"
  +'<div class="cx-form">'
  +'<label class="f"><span>姓名</span><input id="pe-name" aria-label="打印机名" value="'+esc(p.name||"")+'"></label>'
  +'<label class="f"><span>昵称</span><input id="pe-nick" value="'+esc(p.nick||"")+'"></label>'
  +'<label class="f"><span>头衔 · 所在门店</span><input id="pe-store" list="pe-stores" value="'+esc(p.store||"")+'">'
  +'<datalist id="pe-stores">'+stores.map(function(s){return '<option value="'+esc(s)+'">'}).join("")+"</datalist></label>"
  +'<label class="f"><span>头衔 · 职务</span><input id="pe-title" list="pe-titles" value="'+esc(p.title||"")+'">'
  +'<datalist id="pe-titles">'+["店长","前厅主管","后厨主管","收银员","服务员","厨师","运营总监","财务主管","采购经理","配送员"]
    .map(function(s){return '<option value="'+s+'">'}).join("")+"</datalist></label>"
  +'<label class="f"><span>部门</span><input id="pe-dept" value="'+esc(p.dept||"")+'"></label>'
  +'<label class="f"><span>手机号（登录号码）</span><input id="pe-phone" type="tel" value="'+esc(p.phone||"")+'"></label>'
  +'<label class="f"><span>联系方式（微信/备用电话）</span><input id="pe-contact" value="'+esc(p.contact||"")+'"></label>'
  +'<label class="f"><span>登录密码</span><input id="pe-pass" type="password" autocomplete="new-password" placeholder="'+(p.passHash?"已设，输新密码改，空=不改":"至少6位")+'"></label>'
  +'<label class="f"><span>最低折扣%（80=最低8折，空=按角色）</span><input id="pe-discmin" type="number" min="1" max="100" value="'+(p.discMin!=null?p.discMin:"")+'"></label>'
  +'<label class="f"><span>折扣金额上限/单（空=按角色）</span><input id="pe-discamt" type="number" min="0" step="0.01" value="'+(p.discAmt!=null?p.discAmt:"")+'"></label>'
  +'<label class="f"><span>抹零上限/单（0=不许抹零，空=按角色）</span><input id="pe-roundamt" type="number" min="0" step="0.01" value="'+(p.roundAmt!=null?p.roundAmt:"")+'"></label>'
  +'<label class="f"><span>个性签名</span><input id="pe-sign" value="'+esc(p.sign||"")+'"></label>'
  +'<label class="f"><span>头像底色</span><input type="color" id="pe-color" value="'+esc(p.color||"#a97c3f")+'" style="height:46px;padding:4px"></label>'
  +'</div><div class="row" style="margin-top:14px;flex-wrap:wrap">'
  +'<label class="btn">上传头像<input type="file" id="pe-avatar" accept="image/*" style="display:none"></label>'
  +'<label class="cx-check"><input type="checkbox" id="pe-admin"'+(p.admin?" checked":"")+"> 通讯管理员</label>"
  +'<label class="cx-check"><input type="checkbox" id="pe-online"'+(p.online?" checked":"")+"> 在线</label>"
  +'</div><div class="foot">'
  +(!isNew&&p.id!=="me"?'<button class="btn danger" data-cact="person-del" data-v="'+esc(p.id)+'">删除成员</button>':"")
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="person-save" data-v="'+(isNew?"":p.id)+'">保存</button></div>',true);
 var av=$("#pe-avatar");
 if(av)av.addEventListener("change",function(){cxReadImage(av,function(url){
  window._cxTmpAvatar=url;toast("头像已选，保存后生效")})})}
function cxModalApproveNew(){
 showModal("<h2>提交申请</h2>"
  +'<div class="cx-form"><label class="f"><span>类型</span><select id="ap-type">'
  +"<option>请假</option><option>加班</option><option>调班</option><option>报销</option></select></label>"
  +'<label class="f"><span>开始日期</span><input type="date" id="ap-from" value="'+localToday()+'"></label>'
  +'<label class="f"><span>结束日期</span><input type="date" id="ap-to" value="'+localToday()+'"></label>'
  +'<label class="f"><span>天数</span><input type="number" id="ap-days" value="1" min="0" step="0.5"></label></div>'
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px;margin-top:12px"><span>事由</span>'
  +'<textarea id="ap-reason" rows="3" placeholder="写清楚原因和交接安排"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="approve-save">提交审批</button></div>',true)}
function cxModalShiftAdd(){
 showModal("<h2>排班</h2>"
  +'<div class="cx-form"><label class="f"><span>日期</span><input type="date" id="sh-date" value="'+localToday()+'"></label>'
  +'<label class="f"><span>门店</span><select id="sh-store">'
  +cxStores().map(function(s){return "<option>"+esc(s)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>班次</span><select id="sh-shift">'
  +["早班 08:00-16:00","早班 09:00-17:00","中班 11:00-20:00","晚班 15:00-23:00","晚班 16:00-23:30","全天班 09:00-21:00","休息"]
   .map(function(s){return "<option>"+s+"</option>"}).join("")+"</select></label></div>"
  +'<p class="muted" style="margin:12px 0 6px">选择员工（可多选）</p>'+cxPeopleChecks([],"sh-mem")
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="shift-save">保存排班</button></div>',true)}
function cxModalCGroup(cg){
 showModal("<h2>"+(cg?"管理分组 · "+esc(cg.name):"新建分组")+"</h2>"
  +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>分组名称</span>'
  +'<input id="cg-name" value="'+esc(cg?cg.name:"")+'" placeholder="如：店长组 / 后厨组 / 配送组"></label>'
  +'<p class="muted" style="margin:12px 0 6px">分组成员</p>'+cxPeopleChecks(cg?cg.members:[],"cg-mem")
  +'<div class="foot">'
  +(cg?'<button class="btn danger" data-cact="cgroup-del" data-v="'+esc(cg.id)+'">删除分组</button>':"")
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cact="cgroup-save" data-v="'+(cg?cg.id:"")+'">保存分组</button></div>',true)}
function cxModalAt(){
 var g=cxGroup(cxConv.slice(2));if(!g)return;
 showModal("<h2>@人</h2><p class=\"muted\">点选要提醒的人，会插入到输入框，对方看到「有人@我」。</p>"
  +'<div style="max-height:340px;overflow:auto">'
  +'<button class="cx-conv" data-cact="at-pick" data-v="所有人"><span class="cx-ava" style="background:#c93b32">全</span>'
  +'<span class="cx-cmain"><b>所有人</b><span class="cx-last">提醒全群</span></span></button>'
  +g.members.filter(function(id){return id!=="me"}).map(function(id){var p=cxPerson(id);
   return '<button class="cx-conv" data-cact="at-pick" data-v="'+esc(p.name)+'" data-p="'+id+'">'
    +cxAva(p)+'<span class="cx-cmain"><b>'+esc(p.name)+'</b><span class="cx-last">'
    +esc(p.store)+" · "+esc(p.title)+"</span></span></button>"}).join("")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>',true)}
function cxModalReadDetail(mid){
 var c=cxEnsure(),ms=c.msgs[cxConv]||[];
 var m=ms.filter(function(x){return x.id===mid})[0];if(!m)return;
 var g=cxConv.indexOf("g:")===0?cxGroup(cxConv.slice(2)):null;
 var members=g?g.members.filter(function(id){return id!==m.from}):[cxConv.slice(2)];
 var read=members.filter(function(id){return (m.readBy||[]).indexOf(id)>=0});
 var unread=members.filter(function(id){return (m.readBy||[]).indexOf(id)<0});
 function rows(ids){return ids.length?ids.map(function(id){var p=cxPerson(id);
   return '<div class="cx-check">'+cxAva(p,"sm")+'<span class="grow"><b>'+esc(p.name)
    +'</b> <span class="muted">'+esc(p.store)+" · "+esc(p.title)+"</span></span></div>"}).join("")
  :'<div class="cx-empty" style="padding:14px">无</div>'}
 showModal("<h2>已读未读</h2>"
  +'<div class="cx-bubble" style="margin-bottom:12px">'+esc(cxLastText(m))+"</div>"
  +"<h3>已读 "+read.length+" 人</h3>"+rows(read)
  +"<h3 style=\"margin-top:14px\">未读 "+unread.length+" 人</h3>"+rows(unread)
  +(unread.length?'<div class="foot"><button class="btn pri" data-cact="read-remind">提醒未读的人</button>'
    +'<button class="btn" data-act="close">关闭</button></div>'
   :'<div class="foot"><button class="btn" data-act="close">关闭</button></div>'),true)}
/* ---------- 通话：语音 / 视频 / 紧急呼叫 ---------- */
function cxCallIcon(k){
 if(k==="video")return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5 21 7v10l-5-3.5"/></svg>';
 if(k==="mic")return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
 if(k==="hang")return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12.5a9 9 0 0 1 14 0l-2.2 2.6a12 12 0 0 0-9.6 0z"/><path d="M4 16.5c2.4 2.6 5.2 4 8 4s5.6-1.4 8-4"/></svg>';
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9.5a3.6 3.6 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/></svg>'}

/* 语音/视频通话选人：群里选成员，单独对话里选人（可加人多人通话） */
var cxCallPickKind="voice",cxCallPickSel={};
