function __fsc4826(L){
S.toolNotes=S.toolNotes.filter(function(n){return n.id!==L.id});
noteSelId=S.toolNotes.length?S.toolNotes[0].id:"";
closeModal();
flushSave();
render();
toast("记事已删除");
return null
}
function __fsh4825(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4826];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4828(L){
L.ln=((($("#link-name")||{}).value||"").trim());L.lu=((($("#link-url")||{}).value||"").trim());L.lnote=((($("#link-note")||{}).value||"").trim());
if(!L.ln){toast("填网址名称");$("#link-name").focus();return null}
if(!L.lu){toast("填网址");$("#link-url").focus();return null}
if(!/^https?:\/\//i.test(L.lu))L.lu="https://"+L.lu;
S.toolLinks.push({id:uid("lk"),name:L.ln,url:L.lu,note:L.lnote});
flushSave();
render();
toast("常用网址已添加："+L.ln);
return null
}
function __fsh4827(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4828];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4830(L){
L.lk=(S.toolLinks.filter(function(x){return x.id===L.id})[0]);
if(L.lk)toolCopy(L.lk.url,"网址已复制："+L.lk.url);
return null
}
function __fsh4829(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4830];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4832(L){
L.lk2=(S.toolLinks.filter(function(x){return x.id===L.id})[0]);
S.toolLinks=S.toolLinks.filter(function(x){return x.id!==L.id});
flushSave();
render();
toast("已删除"+(L.lk2?"："+L.lk2.name:""));
return null
}
function __fsh4831(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4832];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4834(L){
diskInfo=null;
diskErr=false;
ensureDiskInfo(true);
render();
toast("正在重新读取存储剩余容量");
return null
}
function __fsh4833(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4834];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4836(L){
toolCopy("【系统信息】"+(S.store.name||"")+"\n"
    +sysInfoRows().map(function(r){return r[0]+"："+r[1]}).join("\n"),
    "系统信息已复制，粘贴发给客服");
return null
}
function __fsh4835(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4836];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4838(L){
calcHist=[];
shotUrl="";
try{L.__up._msKeep=(sessionStorage.getItem("dscj_merchant_session"));sessionStorage.clear();if(L.__up._msKeep)sessionStorage.setItem("dscj_merchant_session",L.__up._msKeep)}catch(e){}
L.doneCache=(function(msg){
    cacheInfo=msg;log("清理缓存",msg);flushSave();
    if(view==="tools"&&toolSel==="cache")render();
    toast("缓存已清理，营业数据没动")});
if(window.caches&&caches.keys){
    caches.keys().then(function(keys){
     return Promise.all(keys.map(function(k){return caches.delete(k)}))
      .then(function(){L.doneCache(keys.length
        ?"已清 "+keys.length+" 个浏览器缓存"
        :"浏览器缓存本来就是空的，已清临时记录")})})
    .catch(function(){L.doneCache("已清临时记录（计算器/截图预览）")});
   }else L.doneCache("已清临时记录（计算器/截图预览）");
return null
}
function __fsh4837(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4838];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4840(L){
logKind=L.el.getAttribute("data-v")||"all";
render();
return null
}
function __fsh4839(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4840];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4842(L){
L.lrows=(logRows());
if(!L.lrows.length){toast("这个分类下没有日志可导出");return null}
L.kindName=({all:"全部日志",sys:"系统日志",ops:"账号操作记录",print:"打印故障"}[logKind]);
if(L.act==="tool-log-csv"){
    L.__up.csv=("时间,分类,人员/设备,操作,详情\n"+L.lrows.map(function(r){
     return [r.t,r.kind,r.who,r.act,r.detail].map(function(v){
      return csvCell(v)}).join(",")}).join("\n"));
    impDownloadXlsxFromCsv(L.__up.csv,(S.store.name||"点食成金")+"-"+L.kindName+"-"+today()+".xlsx");
    toast("日志已导出 Excel，共 "+L.lrows.length+" 条")}
   else{
    L.__up.txt=((S.store.name||"")+" "+L.kindName+"（导出于 "
     +new Date().toLocaleString("zh-CN",{hour12:false})+"，共 "+L.lrows.length+" 条）\n"
     +L.lrows.map(function(r){
        return r.t+" ["+r.kind+"] "+(r.who?r.who+" ":"")+r.act
         +(r.detail?" · "+r.detail:"")}).join("\n"));
    if(L.act==="tool-log-copy")toolCopy(L.__up.txt,"日志已复制，共 "+L.lrows.length+" 条");
    else{download((S.store.name||"点食成金")+"-"+L.kindName+"-"+today()+".txt",
      L.__up.txt,"text/plain;charset=utf-8");
     toast("日志已导出 txt，共 "+L.lrows.length+" 条")}}
return null
}
function __fsh4841(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4842];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4844(L){
wxQuery(($("#wx-city")||{}).value);
return null
}
function __fsh4843(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4844];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleToolAct=Object.create(null);
__T_handleToolAct["tool-open"]=function(Lup,act,el,id){return __fsh4760(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-back"]=function(Lup,act,el,id){return __fsh4762(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot"]=function(Lup,act,el,id){return __fsh4764(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot-region"]=function(Lup,act,el,id){return __fsh4766(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot-del"]=function(Lup,act,el,id){return __fsh4768(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot-folder"]=function(Lup,act,el,id){return __fsh4770(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot-copy"]=function(Lup,act,el,id){return __fsh4772(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-remote-copy"]=function(Lup,act,el,id){return __fsh4774(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-ip-pick"]=function(Lup,act,el,id){return __fsh4776(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-ip-save"]=function(Lup,act,el,id){return __fsh4778(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-open-url"]=function(Lup,act,el,id){return __fsh4781(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-net-run"]=function(Lup,act,el,id){return __fsh4783(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-net-custom"]=function(Lup,act,el,id){return __fsh4785(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-net-copy"]=function(Lup,act,el,id){return __fsh4787(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-qr-preset"]=function(Lup,act,el,id){return __fsh4789(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-qr-make"]=function(Lup,act,el,id){return __fsh4791(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-qr-copy"]=function(Lup,act,el,id){return __fsh4793(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-qr-download"]=function(Lup,act,el,id){return __fsh4795(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-make"]=function(Lup,act,el,id){return __fsh4797(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-print"]=function(Lup,act,el,id){return __fsh4799(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-print-back"]=function(Lup,act,el,id){return __fsh4801(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-print-send"]=function(Lup,act,el,id){return __fsh4803(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-download"]=function(Lup,act,el,id){return __fsh4805(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-new"]=function(Lup,act,el,id){return __fsh4807(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-note-open"]=function(Lup,act,el,id){return __fsh4809(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-save"]=function(Lup,act,el,id){return __fsh4811(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-print"]=function(Lup,act,el,id){return __fsh4813(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-print-back"]=function(Lup,act,el,id){return __fsh4815(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-print-send"]=function(Lup,act,el,id){return __fsh4817(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-copy"]=function(Lup,act,el,id){return __fsh4819(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-export"]=function(Lup,act,el,id){return __fsh4821(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-del"]=function(Lup,act,el,id){return __fsh4823(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-note-del-do"]=function(Lup,act,el,id){return __fsh4825(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-link-add"]=function(Lup,act,el,id){return __fsh4827(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-link-copy"]=function(Lup,act,el,id){return __fsh4829(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-link-del"]=function(Lup,act,el,id){return __fsh4831(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-disk-refresh"]=function(Lup,act,el,id){return __fsh4833(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-sys-copy"]=function(Lup,act,el,id){return __fsh4835(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-cache-clear"]=function(Lup,act,el,id){return __fsh4837(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-log-kind"]=function(Lup,act,el,id){return __fsh4839(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-log-copy"]=function(Lup,act,el,id){return __fsh4841(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-wx-query"]=function(Lup,act,el,id){return __fsh4843(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-log-txt"]=__T_handleToolAct["tool-log-copy"];__T_handleToolAct["tool-log-csv"]=__T_handleToolAct["tool-log-copy"];
function handleToolAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleToolAct,L.act)?__T_handleToolAct[L.act]:__T_handleToolAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-act]");if(!el)return;
 var act=el.getAttribute("data-act");
 if(/^(reserve|res)-/.test(act)
  &&["reserve-trial","reserve-pay","reserve-unlock","res-group","res-jump","res-alldates","res-rep-query","res-rep-range","res-rep-reset"].indexOf(act)<0
  &&typeof reserveAccess==="function"&&!reserveAccess()){
  e.stopPropagation();e.preventDefault();
  toast("预订是收费模块，先试用或解锁");return}
 if(_rolePreview&&/^(pay-|backup-|brand-|cloud-backup|db-backup|db-restore|save-conflict-force|app-quit-force|gap-save-pay)/.test(act)){
  e.stopPropagation();e.preventDefault();
  toast("职务预览中不能改支付/备份/品牌设置，退出预览后操作");return}
 var key=permActKey(act);
 if(!key)return;
 if(!permCan(key)){
  e.stopPropagation();e.preventDefault();
  toast("当前职务「"+currentRoleName()+"」没有这个权限，请店长在人员角色里勾选");
  try{secEvent("权限拦截",currentRoleName()+" 尝试 "+act)}catch(x){}}},true);
function salesManagers(){
 var names={};
 try{cxEnsure().people.forEach(function(p){
  var r=personRole(p);
  if(r&&r.name==="销售经理")names[p.name]=1;
  if(p.title==="销售经理")names[p.name]=1})}catch(e){}
 salesStaffList().forEach(function(n){names[n]=1});
 return Object.keys(names)}
function canManagePeople(){return !!currentGroup()||permCan("op_people")}
function staffRolesHtml(){
 var canP=canManagePeople();
 var roles=staffRolesEnsure();
 var h='<div class="card" id="staffRoles"><div class="row"><h3 style="margin:0">角色设置（职务默认权限，可再改）</h3><span class="grow"></span>'+bulkBtn("role")+'</div>'
  +'<p class="muted">'
  +"勾选即保存；"
  +"当前登录职务：<b>"+esc(currentRoleName())+"</b></p>"
  +'<div class="row"><input id="role-new-name" placeholder="自定义角色名，如 迎宾" '
  +'aria-label="自定义角色名"><button class="btn pri" data-act="role-add"'+(canP?"":" disabled")+'>＋ 新建自定义角色</button></div>';
 roles.forEach(function(r){
  h+='<div style="padding:16px 0;border-bottom:1px solid var(--line)">'
   +'<div class="row"><b style="font-size:17px">'+esc(r.name)+"</b>"
   +(r.builtin?'<span class="badge">职务默认</span>':'<span class="badge b-free">自定义</span>')
   +'<span class="muted">绑此角色 '
   +cxEnsure().people.filter(function(p){
      var pr=personRole(p);return pr&&pr.id===r.id}).length+" 人</span>"
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="role-use" data-id="'+r.id+'"'+(canP?"":" disabled")+'>以此职务登录预览</button>'
   +(r.builtin?"":'<button class="mini red" data-act="role-del" data-id="'+r.id+'"'+(canP?"":" disabled")+'>删除角色</button>')
   +"</div>"
   +'<p class="muted" style="margin:10px 0 4px"><b>模块可见</b></p><div class="row" style="flex-wrap:wrap">'
   +PERM_MODULES.map(function(m){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-role-perm="'
      +r.id+'" data-k="mod_'+m[0]+'"'+(r.perms["mod_"+m[0]]?" checked":"")+(canP?"":" disabled")+"> "+m[1]+"</label>"}).join("")
   +'</div><p class="muted" style="margin:10px 0 4px"><b>操作权限</b></p><div class="row" style="flex-wrap:wrap">'
   +PERM_OPS.map(function(o){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-role-perm="'
      +r.id+'" data-k="op_'+o[0]+'"'+(r.perms["op_"+o[0]]?" checked":"")+(canP?"":" disabled")+"> "+o[1]+"</label>"}).join("")
   +'</div><p class="muted" style="margin:10px 0 4px"><b>折扣 · 抹零 · 赠菜 · 退菜 · 免单权限大小</b>（空=不限）</p>'
   +'<div class="row" style="flex-wrap:wrap">'
   +'<label class="muted">最低折扣% <input type="number" min="1" max="100" step="1" style="width:90px" data-role-limit="'+r.id+'" data-k="discMin" value="'+(((r.limits||{}).discMin)!=null?(r.limits||{}).discMin:"")+'" placeholder="80=8折" aria-label="'+esc(r.name)+' 最低折扣"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">折扣金额上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="discAmt" value="'+(((r.limits||{}).discAmt)!=null?(r.limits||{}).discAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 折扣金额上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">抹零上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="roundAmt" value="'+(((r.limits||{}).roundAmt)!=null?(r.limits||{}).roundAmt:"")+'" placeholder="0=不许抹零" aria-label="'+esc(r.name)+' 抹零上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">赠菜上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="giftAmt" value="'+(((r.limits||{}).giftAmt)!=null?(r.limits||{}).giftAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 赠菜上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">退菜上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="retAmt" value="'+(((r.limits||{}).retAmt)!=null?(r.limits||{}).retAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 退菜上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">免单上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="freeAmt" value="'+(((r.limits||{}).freeAmt)!=null?(r.limits||{}).freeAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 免单上限"'+(canP?"":" disabled")+'></label>'
   +"</div></div>"});
 return h+"</div>"}
/* 人员工号:自动生成001/002…,可手动改,不能重复;旧人员自动补号 */
function empNoFmt(n){return n<1000?("00"+n).slice(-3):String(n)}
function empNoEnsure(people){
 if(!Array.isArray(people))return people;
 var used={},max=0;
 people.forEach(function(p){
  var v=String(p.empNo||"").trim();
  if(v&&!used[v]){used[v]=1;p.empNo=v;
   var n=parseInt(v.replace(/\D/g,""),10);if(n>max)max=n}
  else p.empNo=""});
 people.forEach(function(p){
  if(!p.empNo){do{max++}while(used[empNoFmt(max)]);
   p.empNo=empNoFmt(max);used[p.empNo]=1}});
 return people}
function nextEmpNo(people){
 empNoEnsure(people);
 var used={},max=0;
 (people||[]).forEach(function(p){used[p.empNo]=1;
  var n=parseInt(String(p.empNo).replace(/\D/g,""),10);if(n>max)max=n});
 do{max++}while(used[empNoFmt(max)]);
 return empNoFmt(max)}
function empNoByName(name){
 try{var p=cxEnsure().people.filter(function(x){return x.name===name})[0];
  return p&&p.empNo?p.empNo:""}catch(_e){return""}}
var grpPeopleQ="";
function __fsc105927(__fsL105926){
__fsL105926.opts=function opts(list,cur){
  var all=list.indexOf(cur)>=0?list:[cur].concat(list);
  return all.map(function(o){return '<option value="'+esc(o)+'"'
   +(o===cur?" selected":"")+">"+esc(o)+"</option>"}).join("")};
}
function __fsp105938(__fsL105926){return ('<div style="padding:14px 0;border-bottom:1px solid var(--line)">'
     +'<div class="row"><b style="font-size:16.5px">'+esc(__fsL105926.p.name)+'</b>'
     +'<span class="badge">工号 '+esc(__fsL105926.p.empNo||"")+'</span>'
     +(__fsL105926.p.admin?'<span class="badge b-free">管理员</span>':"")
     +(__fsL105926.p.disabled?'<span class="badge b-risk">已停用</span>':"")
     +'<span class="badge '+(__fsL105926.p.online?"b-free":"b-off")+'">'
     +(__fsL105926.p.online?"在线":"离线")+'</span>'
     +'<span class="muted">'+esc(__fsL105926.p.phone||"未留号码")+(__fsL105926.p.contact?" · "+esc(__fsL105926.p.contact):"")+'</span>'
     +'<span class="badge '+(__fsL105926.p.passHash?"b-free":"b-off")+'">'+(__fsL105926.p.passHash?"已设密码":"未设密码")+'</span><span class="grow"></span>'
     +(__fsL105926.p.id!=="me"?'<button class="btn" data-act="grp-person-disable" data-id="'+__fsL105926.p.id+'"'
       +(__fsL105926.__up.canPpl?"":" disabled")+'>'+(__fsL105926.p.disabled?"启用账号":"停用账号")+'</button>'
       +'<button class="btn" data-act="grp-person-del" data-id="'+__fsL105926.p.id+'"'
       +(__fsL105926.__up.canPpl?"":" disabled")+'>离职移除</button>':"")+"</div>"
     +'<div class="row" style="margin-top:10px">'
     +'<label class="muted">门店 <select data-grp-person-field="store" data-id="'+__fsL105926.p.id
     +'" aria-label="'+esc(__fsL105926.p.name)+' 所属门店"'+(__fsL105926.__up.canPpl?"":" disabled")+">"
     +__fsL105926.__up.opts(__fsL105926.__up.storeOpts,__fsL105926.p.store||__fsL105926.__up.hq)+"</select></label>"
     +'<label class="muted">部门 <select data-grp-person-field="dept" data-id="'+__fsL105926.p.id
     +'" aria-label="'+esc(__fsL105926.p.name)+' 部门"'+(__fsL105926.__up.canPpl?"":" disabled")+">"
     +__fsL105926.__up.opts(__fsL105926.__up.depts,__fsL105926.p.dept||"前厅")+"</select></label>"
     +'<label class="muted">职位 <select data-grp-person-field="title" data-id="'+__fsL105926.p.id
     +'" aria-label="'+esc(__fsL105926.p.name)+' 职位"'+(__fsL105926.__up.canPpl?"":" disabled")+">"
     +__fsL105926.__up.opts(__fsL105926.__up.titles,__fsL105926.p.title||"服务员")+"</select></label>"
     +'<label class="muted">绑定角色 <select data-grp-person-role="'+__fsL105926.p.id
     +'" aria-label="'+esc(__fsL105926.p.name)+' 绑定角色"'+((__fsL105926.__up.c.logged||canManagePeople())?"":" disabled")+'>'
     +'<option value="">按职位</option>'
     +staffRolesEnsure().map(function(r){
       return '<option value="'+r.id+'"'
        +((__fsL105926.p.roleId===r.id)?" selected":"")+">"+esc(r.name)+"</option>"}).join("")
     +"</select></label>"
     +'<label class="switch" style="padding:0"><input type="checkbox" data-grp-person-admin="'
     +__fsL105926.p.id+'" aria-label="'+esc(__fsL105926.p.name)+' 管理员"'+(__fsL105926.p.admin?" checked":"")
     +(__fsL105926.__up.c.logged&&__fsL105926.p.id!=="me"?"":" disabled")+'> 管理员</label>'
     +'</div><div class="row" style="margin-top:10px;flex-wrap:wrap">'
     +'<label class="muted">工号 <input data-grp-person-field="empNo" data-id="'+__fsL105926.p.id+'" value="'+esc(__fsL105926.p.empNo||"")+'" aria-label="'+esc(__fsL105926.p.name)+' 工号" style="width:90px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">手机号 <input type="tel" data-grp-person-field="phone" data-id="'+__fsL105926.p.id+'" value="'+esc(__fsL105926.p.phone||"")+'" placeholder="登录号码" aria-label="'+esc(__fsL105926.p.name)+' 手机号" style="width:150px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">联系方式 <input data-grp-person-field="contact" data-id="'+__fsL105926.p.id+'" value="'+esc(__fsL105926.p.contact||"")+'" placeholder="微信/备用电话" aria-label="'+esc(__fsL105926.p.name)+' 联系方式" style="width:170px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">登录密码 <input type="password" data-grp-person-pass="'+__fsL105926.p.id+'" placeholder="'+(__fsL105926.p.passHash?"输新密码改，空=不改":"设密码，至少6位")+'" aria-label="'+esc(__fsL105926.p.name)+' 登录密码" style="width:180px" autocomplete="new-password"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">KDS划单密码 <input type="password" data-grp-person-field="kdsPin" data-id="'+__fsL105926.p.id+'" value="" placeholder="'+(__fsL105926.p.kdsPinSet?"已设，输新密码改（至少4位），输清空取消":"设密码才能登录KDS（至少4位）")+'" aria-label="'+esc(__fsL105926.p.name)+' KDS划单密码" style="width:190px" autocomplete="new-password"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">负责区域 <input data-grp-person-field="waiterAreasText" data-id="'+__fsL105926.p.id+'" value="'+esc((__fsL105926.p.waiterAreas||[]).join("、"))+'" placeholder="空=全店，如 A区、B区" aria-label="'+esc(__fsL105926.p.name)+' 负责区域" style="width:170px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">负责桌台 <input data-grp-person-field="waiterTablesText" data-id="'+__fsL105926.p.id+'" value="'+esc((__fsL105926.p.waiterTables||[]).join("、"))+'" placeholder="空=不限，如 A1、A2" aria-label="'+esc(__fsL105926.p.name)+' 负责桌台" style="width:190px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">最低折扣% <input type="number" min="1" max="100" data-grp-person-field="discMin" data-id="'+__fsL105926.p.id+'" value="'+(__fsL105926.p.discMin!=null?__fsL105926.p.discMin:"")+'" placeholder="80=8折，空=按角色" aria-label="'+esc(__fsL105926.p.name)+' 最低折扣" style="width:130px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">折扣上限/单 <input type="number" min="0" step="0.01" data-grp-person-field="discAmt" data-id="'+__fsL105926.p.id+'" value="'+(__fsL105926.p.discAmt!=null?__fsL105926.p.discAmt:"")+'" placeholder="空=按角色" aria-label="'+esc(__fsL105926.p.name)+' 折扣金额上限" style="width:120px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">抹零上限/单 <input type="number" min="0" step="0.01" data-grp-person-field="roundAmt" data-id="'+__fsL105926.p.id+'" value="'+(__fsL105926.p.roundAmt!=null?__fsL105926.p.roundAmt:"")+'" placeholder="0=不许抹零" aria-label="'+esc(__fsL105926.p.name)+' 抹零上限" style="width:120px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'</div><details style="margin-top:8px"><summary class="muted" style="cursor:pointer">选负责桌台（勾选多选，空=不限）')}
function __fsp105939(__fsL105926){return ((__fsL105926.p.waiterTables||[]).length?"："+esc((__fsL105926.p.waiterTables||[]).join("、")):"")}
function __fsp105937(__fsL105926){return ((__fsp105938(__fsL105926) + __fsp105939(__fsL105926)))}
function __fsp105936(__fsL105926){return ((__fsp105937(__fsL105926) + ('</summary>')))}
function __fsp105935(__fsL105926){return ((__fsp105936(__fsL105926) + ('<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">')))}
function __fsp105940(__fsL105926){return ((S.tables||[]).length?(S.tables||[]).map(function(tb){
        return '<label class="switch" style="padding:4px 8px"><input type="checkbox" data-grp-person-table="'+__fsL105926.p.id+'" value="'+esc(tb.name)+'" aria-label="'+esc(__fsL105926.p.name)+' 负责桌台 '+esc(tb.name)+'"'+(((__fsL105926.p.waiterTables||[]).indexOf(tb.name)>=0)?" checked":"")+(__fsL105926.__up.canPpl?"":" disabled")+'> '+esc(tb.name)+'</label>'}).join("")
       :'<span class="muted">暂无桌台，先在桌台设置里建桌，或在上面输入桌号</span>')}
function __fsp105934(__fsL105926){return ((__fsp105935(__fsL105926) + __fsp105940(__fsL105926)))}
function __fsc105941(__fsL105926){
return {__r:1,v:((__fsp105934(__fsL105926) + ("</div></details></div>")))};
}
function __fsd105933(Lup,__this,__args,p){var __fsL105926={__up:Lup,__this:__this,__args:__args};__fsL105926.p=p;var __hs=[__fsc105941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105926);if(__o&&__o.__r)return __o.v}}
function __fsp105932(__fsL105926){return (function (p){return __fsd105933(__fsL105926,this,arguments,p)})}
function __fsp105931(__fsL105926){return ((__fsL105926.people).map(__fsp105932(__fsL105926)))}
function __fsp105930(__fsL105926){return (__fsp105931(__fsL105926).join(("")))}
function __fsp105929(__fsL105926){return ((('<div class="card"><div class="row"><h3 style="margin:0">人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）</h3><span class="grow"></span>'
  +'<input id="grp-people-q" placeholder="搜姓名 / 工号 / 手机号" aria-label="搜人员" value="'+esc(grpPeopleQ)+'" style="width:200px">'
  +'<button class="btn" data-act="grp-people-search">搜索</button>'
  +'<button class="btn" data-act="go" data-v="security">安全防护</button>'
  +bulkBtn("people")+'</div>'
  +(__fsL105926.people.length?"":'<p class="muted">没找到人员，换个姓名或工号搜</p>')) + __fsp105930(__fsL105926)))}
function __fsp105928(__fsL105926){return ((__fsp105929(__fsL105926) + ('<div class="row" style="margin-top:14px"><button class="btn big" data-act="go" data-v="chat">通讯中心（群聊 / 考勤 / 审批 / 排班）</button></div></div>')))}
function __fsc105942(__fsL105926){
__fsL105926.comm=(cxEnsure());
__fsL105926._curRec=((S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]);
__fsL105926._curName=(__fsL105926._curRec?(__fsL105926._curRec.storeName||"本店"):(S.store.name||"本店"));
__fsL105926.own=(__fsL105926.c.own.length?__fsL105926.c.own:[{storeName:__fsL105926._curName}]);
__fsL105926.hq=(__fsL105926.c.g?__fsL105926.c.g.name+"总部":__fsL105926._curName);
empNoEnsure(__fsL105926.comm.people);
__fsL105926.canPpl=(__fsL105926.c.logged||canManagePeople());
__fsL105926.people=(__fsL105926.comm.people.filter(function(p){return __fsL105926.c.logged
  ?(p.store===__fsL105926.hq||!p.store||__fsL105926.own.some(function(x){return x.storeName===p.store}))
  :(p.store===__fsL105926._curName||!p.store||p.id==="me")}));
__fsL105926._pq=(grpPeopleQ.trim());
}
function __fsc105943(__fsL105926){
if(__fsL105926._pq)__fsL105926.people=__fsL105926.people.filter(function(p){
  return p.name.indexOf(__fsL105926._pq)>=0||String(p.empNo||"").indexOf(__fsL105926._pq)>=0
   ||String(p.phone||"").indexOf(__fsL105926._pq)>=0});
__fsL105926.storeOpts=(__fsL105926.c.logged?[__fsL105926.hq].concat(__fsL105926.own.map(function(x){return x.storeName})
   .filter(function(x){return x!==__fsL105926.hq})):[__fsL105926._curName]);
__fsL105926.titles=(["运营总监","店长","收银","服务员","后厨","库管","财务","销售经理","前厅主管","后厨主管","厨师","采购经理","财务主管"]);
__fsL105926.depts=(["集团总部","门店管理","前厅","后厨","财务部","供应链部"]);
__fsL105926.adminN=(__fsL105926.people.filter(function(p){return p.admin}).length);
__fsL105926.h=('<div class="kpi">'
  +'<div class="card"><div class="l">集团人员</div><div class="v">'+__fsL105926.people.length
  +' 人</div><div class="s">'+(__fsL105926.c.g?"总部 + ":"本店 ")+__fsL105926.own.length+' 家门店</div></div>'
  +'<div class="card"><div class="l">管理员</div><div class="v">'+__fsL105926.adminN+' 人</div></div>'
  +'<div class="card"><div class="l">在线</div><div class="v">'
  +__fsL105926.people.filter(function(p){return p.online}).length+' 人</div></div></div>');
__fsL105926.h+='<div class="card"><h3>添加人员</h3><div class="row">'
  +'<input id="grp-p-name" placeholder="姓名" aria-label="人员姓名" style="width:150px">'
  +'<input id="grp-p-empno" placeholder="工号" aria-label="人员工号" value="'
  +nextEmpNo(__fsL105926.comm.people)+'" style="width:90px">'
  +'<select id="grp-p-store" aria-label="所属门店">'+__fsL105926.opts(__fsL105926.storeOpts,__fsL105926.c.logged?__fsL105926.hq:__fsL105926._curName)+"</select>"
  +'<select id="grp-p-dept" aria-label="部门">'+__fsL105926.opts(__fsL105926.depts,"前厅")+"</select>"
  +'<select id="grp-p-title" aria-label="职位">'+__fsL105926.opts(__fsL105926.titles,"服务员")+"</select>"
  +'<select id="grp-p-role" aria-label="绑定角色">'
  +staffRolesEnsure().map(function(r){
    return '<option value="'+r.id+'"'+(r.name==="服务员"?" selected":"")+'>角色：'+esc(r.name)+"</option>"}).join("")+"</select>"
  +'<input id="grp-p-phone" type="tel" placeholder="手机号（登录号码）" aria-label="人员手机号" style="width:170px">'
  +'<input id="grp-p-contact" placeholder="联系方式（微信/备用电话）" aria-label="人员联系方式" style="width:190px">'
  +'<input id="grp-p-pass" type="password" placeholder="登录密码（至少6位）" aria-label="人员登录密码" style="width:170px" autocomplete="new-password">'
  +'<input id="grp-p-discmin" type="number" min="1" max="100" placeholder="最低折扣% 80=8折" aria-label="最低折扣" style="width:150px">'
  +'<input id="grp-p-discamt" type="number" min="0" step="0.01" placeholder="折扣上限/单" aria-label="折扣金额上限" style="width:140px">'
  +'<input id="grp-p-roundamt" type="number" min="0" step="0.01" placeholder="抹零上限/单" aria-label="抹零上限" style="width:140px">'
  +'<input id="grp-p-waitertables" placeholder="负责桌台 空=不限，如 A1、A2" aria-label="负责桌台" style="width:210px">'
  +'<button class="btn pri big" data-act="grp-person-add"'+(__fsL105926.canPpl?"":" disabled")
  +'>＋ 添加人员</button></div>'
  +(__fsL105926.canPpl?"":'<p class="muted">当前职务没有人员管理权限，请老板在角色权限里勾选</p>')+"</div>";
void((__fsL105926.h += __fsp105928(__fsL105926)));
__fsL105926.h+=staffRolesHtml();
return {__r:1,v:(__fsL105926.h)};
}
function grpPeopleHtml(c,st){var __fsL105926={__this:this,__args:arguments};__fsL105926.c=c;__fsL105926.st=st;var __hs=[__fsc105927,__fsc105942,__fsc105943];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105926);if(__o&&__o.__r)return __o.v}}
/* 集团组织/下发/巡检/结算：借鉴奥琦玮组织中心、客如云三层管控、哗啦啦集团菜谱发布 */
function grpOps(){if(!S.groupOps||typeof S.groupOps!=="object")S.groupOps={};
 var o=S.groupOps;
 if(!Array.isArray(o.regions))o.regions=["总部直管"];
 if(!Array.isArray(o.brands))o.brands=[];
 if(!o.storeMeta||typeof o.storeMeta!=="object")o.storeMeta={};
 if(!Array.isArray(o.publish))o.publish=[];
 if(!Array.isArray(o.inspect))o.inspect=[];
 if(!o.alert)o.alert={returnRate:3,giftRate:2,voidCount:3,expireDays:30};
 if(!o.settle)o.settle={brandRate:3,supplyRate:0,profitRate:0,approveAmt:5000};
 if(!Array.isArray(o.settlements))o.settlements=[];
 return o}
function __fsc105945(__fsL105944){
S._grpLockDefaultFix=1;
Object.keys(__fsL105944.o.storeMeta).forEach(function(k){var m=__fsL105944.o.storeMeta[k];
   if(m&&m.control!=="强管控"&&m.locks&&m.locks.menu&&m.locks.price&&m.locks.member
    &&!m.locks.activity&&!m.locks.cashier&&!m.locks.stock)
    m.locks={menu:false,price:false,member:false,activity:false,cashier:false,stock:false}});
}
