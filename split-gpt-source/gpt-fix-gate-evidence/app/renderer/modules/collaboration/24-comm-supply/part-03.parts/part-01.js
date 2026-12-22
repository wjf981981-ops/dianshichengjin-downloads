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
