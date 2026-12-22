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
