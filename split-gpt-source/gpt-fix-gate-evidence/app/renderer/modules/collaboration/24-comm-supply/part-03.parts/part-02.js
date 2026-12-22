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
