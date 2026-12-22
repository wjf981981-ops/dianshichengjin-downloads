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
