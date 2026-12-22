function __fsc107046(__fsL107010){
if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能人工解锁");return {__b:1};}
delete __fsL107010.s.loginFails[__fsL107010.v];
save();
render();
secEvent("人工解锁",__fsL107010.v);
toast("账号已解锁");
return {__b:1};
}
function __fsf107029(__fsL107010){var __fso107047=__fsc107046(__fsL107010);if(__fso107047){if(__fso107047.__r||__fso107047.__c)return __fso107047;if(__fso107047.__b)return {__m:1}}return __fsf107030(__fsL107010);}
function __fsc107048(__fsL107010){
{
  if(__fsL107010.s.role!=="集团总经理"){
   secEvent("权限拦截",__fsL107010.s.role+" 尝试调整权限表");
   toast("只有集团总经理能调整权限");return {__b:1};}
  __fsL107010.m=(__fsL107010.el.getAttribute("data-m"));
  __fsL107010.s.perms[__fsL107010.v][__fsL107010.m]=!__fsL107010.s.perms[__fsL107010.v][__fsL107010.m];save();render();
  toast(__fsL107010.v+" · "+__fsL107010.m+" 已"+(__fsL107010.s.perms[__fsL107010.v][__fsL107010.m]?"允许":"禁止"));return {__b:1};}
}
function __fsf107030(__fsL107010){var __fso107049=__fsc107048(__fsL107010);if(__fso107049){if(__fso107049.__r||__fso107049.__c)return __fso107049;if(__fso107049.__b)return {__m:1}}return __fsf107031(__fsL107010);}
function __fsc107050(__fsL107010){
showModal("<h2>加密导出备份</h2>"
   +'<p class="muted">设置备份密码，恢复时需要输入。密码忘了备份就打不开，请记牢。</p>'
   +'<div class="cx-form"><label class="f"><span>备份密码（至少 6 位）</span>'
   +'<input type="password" id="enc-pass"></label>'
   +'<label class="f"><span>再输一次</span><input type="password" id="enc-pass2"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="enc-export-go">加密导出</button></div>',true);
return {__b:1};
}
function __fsf107031(__fsL107010){var __fso107051=__fsc107050(__fsL107010);if(__fso107051){if(__fso107051.__r||__fso107051.__c)return __fso107051;if(__fso107051.__b)return {__m:1}}return __fsf107032(__fsL107010);}
function __fsc107052(__fsL107010){
{
  __fsL107010.p1=($("#enc-pass").value);__fsL107010.p2=($("#enc-pass2").value);
  if(__fsL107010.p1.length<6){toast("备份密码至少 6 位");return {__b:1};}
  if(__fsL107010.p1!==__fsL107010.p2){toast("两次密码不一致");return {__b:1};}
  secEncExport(__fsL107010.p1);return {__b:1};}
}
function __fsf107032(__fsL107010){var __fso107053=__fsc107052(__fsL107010);if(__fso107053){if(__fso107053.__r||__fso107053.__c)return __fso107053;if(__fso107053.__b)return {__m:1}}return __fsf107033(__fsL107010);}
function __fsc107054(__fsL107010){
{
  __fsL107010.snaps=(secSnapshots());
  __fsL107010.snaps.unshift({t:localToday()+" "+nowT(),data:JSON.stringify(S)});
  __fsL107010.snaps=__fsL107010.snaps.slice(0,5);
  if(secSaveSnapshots(__fsL107010.snaps)){secEvent("备份快照","已创建数据快照");
   render();toast("快照已创建")}
  else toast("本机空间不足，快照创建失败");
  return {__b:1};}
}
function __fsf107033(__fsL107010){var __fso107055=__fsc107054(__fsL107010);if(__fso107055){if(__fso107055.__r||__fso107055.__c)return __fso107055;if(__fso107055.__b)return {__m:1}}return __fsf107034(__fsL107010);}
function __fsc107056(__fsL107010){
{
  __fsL107010.sn=(secSnapshots()[parseInt(__fsL107010.v,10)]);if(!__fsL107010.sn)return {__b:1};
  showModal("<h2>恢复快照</h2><p class=\"muted\">恢复到 "+esc(__fsL107010.sn.t)
   +" 的数据，当前数据会被覆盖。建议先创建一份当前快照。</p>"
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="snap-restore-go" data-v="'+__fsL107010.v+'">确认恢复</button></div>',true);
  return {__b:1};}
}
function __fsf107034(__fsL107010){var __fso107057=__fsc107056(__fsL107010);if(__fso107057){if(__fso107057.__r||__fso107057.__c)return __fso107057;if(__fso107057.__b)return {__m:1}}return __fsf107035(__fsL107010);}
function __fsc107058(__fsL107010){
{
  __fsL107010.sn2=(secSnapshots()[parseInt(__fsL107010.v,10)]);if(!__fsL107010.sn2)return {__b:1};
  try{S=JSON.parse(__fsL107010.sn2.data)}catch(e2){toast("快照损坏，恢复失败");return {__b:1};}
  _forceSaveOnce=true;
  flushSaveDone().then(function(_ok){closeModal();render();
   if(_ok){secEvent("备份恢复","已恢复快照 "+__fsL107010.sn2.t);toast("已恢复到 "+__fsL107010.sn2.t)}
   else toast("快照已载入但未保存成功，按顶部横幅处理后再营业")});
  return {__b:1};}
}
function __fsf107035(__fsL107010){var __fso107059=__fsc107058(__fsL107010);if(__fso107059){if(__fso107059.__r||__fso107059.__c)return __fso107059;if(__fso107059.__b)return {__m:1}}return __fsf107036(__fsL107010);}
function __fsc107060(__fsL107010){
{
  __fsL107010.snaps2=(secSnapshots());__fsL107010.snaps2.splice(parseInt(__fsL107010.v,10),1);
  secSaveSnapshots(__fsL107010.snaps2);render();toast("快照已删除");return {__b:1};}
}
function __fsf107036(__fsL107010){var __fso107061=__fsc107060(__fsL107010);if(__fso107061){if(__fso107061.__r||__fso107061.__c)return __fso107061;if(__fso107061.__b)return {__m:1}}return __fsf107037(__fsL107010);}
function __fsc107062(__fsL107010){
__fsL107010.s.events=[];
save();
render();
toast("日志已清空");
return {__b:1};
}
function __fsf107037(__fsL107010){var __fso107063=__fsc107062(__fsL107010);if(__fso107063){if(__fso107063.__r||__fso107063.__c)return __fso107063;if(__fso107063.__b)return {__m:1}}return {__m:1};}
function __fsc107064(__fsL107010){
secTab=__fsL107010.v;
render();
return {__b:1};
}
function __fsg107012(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "tab":{__m=1;var __fso107065=__fsc107064(__fsL107010);if(__fso107065){if(__fso107065.__r||__fso107065.__c)return __fso107065;if(__fso107065.__b)return {__m:1}}return __fsf107026(__fsL107010)}}if(__m===2)return __fsf107026(__fsL107010);if(__m)return {__m:1};return __fsg107013(__fsL107010);}
function __fsc107066(__fsL107010){
{
  if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能设置锁屏密码");return {__b:1};}
  __fsL107010.pin=(($("#sec-pin-new").value||"").trim());
  __fsL107010.autoMin=(parseInt($("#sec-autolock").value,10)||0);
  if(__fsL107010.pin&&__fsL107010.pin.length<4){toast("锁屏密码至少 4 位");return {__b:1};}
  __fsL107010.applyPin=(function(){
   __fsL107010.s.autoLockMin=__fsL107010.autoMin;
   if(__fsL107010.pin){secHash(__fsL107010.pin).then(function(h){__fsL107010.s.pinHash=h;save();secArmIdle();render();
     secEvent("安全设置","总经理/锁屏密码已设置");toast("锁屏设置已保存")})}
   else{save();secArmIdle();render();toast("自动锁定设置已保存")}});
  if(__fsL107010.s.pinHash)secPinCheck(($("#sec-pin-cur")||{}).value||"",__fsL107010.applyPin);
  else __fsL107010.applyPin();
  return {__b:1};}
}
function __fsg107013(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "pin-save":{__m=1;var __fso107067=__fsc107066(__fsL107010);if(__fso107067){if(__fso107067.__r||__fso107067.__c)return __fso107067;if(__fso107067.__b)return {__m:1}}return __fsf107027(__fsL107010)}}if(__m===2)return __fsf107027(__fsL107010);if(__m)return {__m:1};return __fsg107014(__fsL107010);}
function __fsc107068(__fsL107010){
if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能取消锁屏密码");return {__b:1};}
if(!__fsL107010.s.pinHash)return {__b:1};
secPinCheck(($("#sec-pin-cur")||{}).value||"",function(){
   __fsL107010.s.pinHash="";__fsL107010.s.autoLockMin=0;save();render();
   secEvent("安全设置","总经理/锁屏密码已取消");
   toast("已取消锁屏密码")});
return {__b:1};
}
function __fsg107014(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "pin-clear":{__m=1;var __fso107069=__fsc107068(__fsL107010);if(__fso107069){if(__fso107069.__r||__fso107069.__c)return __fso107069;if(__fso107069.__b)return {__m:1}}return __fsf107028(__fsL107010)}}if(__m===2)return __fsf107028(__fsL107010);if(__m)return {__m:1};return __fsg107015(__fsL107010);}
function __fsc107070(__fsL107010){
secLockScreen();
return {__b:1};
}
function __fsg107015(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "lock-now":{__m=1;var __fso107071=__fsc107070(__fsL107010);if(__fso107071){if(__fso107071.__r||__fso107071.__c)return __fso107071;if(__fso107071.__b)return {__m:1}}return __fsf107029(__fsL107010)}}if(__m===2)return __fsf107029(__fsL107010);if(__m)return {__m:1};return __fsg107016(__fsL107010);}
function __fsc107072(__fsL107010){
if(__fsL107010.s.role!=="集团总经理"){toast("只有集团总经理能人工解锁");return {__b:1};}
delete __fsL107010.s.loginFails[__fsL107010.v];
save();
render();
secEvent("人工解锁",__fsL107010.v);
toast("账号已解锁");
return {__b:1};
}
function __fsg107016(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "unlock-acct":{__m=1;var __fso107073=__fsc107072(__fsL107010);if(__fso107073){if(__fso107073.__r||__fso107073.__c)return __fso107073;if(__fso107073.__b)return {__m:1}}return __fsf107030(__fsL107010)}}if(__m===2)return __fsf107030(__fsL107010);if(__m)return {__m:1};return __fsg107017(__fsL107010);}
function __fsc107074(__fsL107010){
{
  if(__fsL107010.s.role!=="集团总经理"){
   secEvent("权限拦截",__fsL107010.s.role+" 尝试调整权限表");
   toast("只有集团总经理能调整权限");return {__b:1};}
  __fsL107010.m=(__fsL107010.el.getAttribute("data-m"));
  __fsL107010.s.perms[__fsL107010.v][__fsL107010.m]=!__fsL107010.s.perms[__fsL107010.v][__fsL107010.m];save();render();
  toast(__fsL107010.v+" · "+__fsL107010.m+" 已"+(__fsL107010.s.perms[__fsL107010.v][__fsL107010.m]?"允许":"禁止"));return {__b:1};}
}
function __fsg107017(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "perm-toggle":{__m=1;var __fso107075=__fsc107074(__fsL107010);if(__fso107075){if(__fso107075.__r||__fso107075.__c)return __fso107075;if(__fso107075.__b)return {__m:1}}return __fsf107031(__fsL107010)}}if(__m===2)return __fsf107031(__fsL107010);if(__m)return {__m:1};return __fsg107018(__fsL107010);}
function __fsc107076(__fsL107010){
showModal("<h2>加密导出备份</h2>"
   +'<p class="muted">设置备份密码，恢复时需要输入。密码忘了备份就打不开，请记牢。</p>'
   +'<div class="cx-form"><label class="f"><span>备份密码（至少 6 位）</span>'
   +'<input type="password" id="enc-pass"></label>'
   +'<label class="f"><span>再输一次</span><input type="password" id="enc-pass2"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="enc-export-go">加密导出</button></div>',true);
return {__b:1};
}
function __fsg107018(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "enc-export":{__m=1;var __fso107077=__fsc107076(__fsL107010);if(__fso107077){if(__fso107077.__r||__fso107077.__c)return __fso107077;if(__fso107077.__b)return {__m:1}}return __fsf107032(__fsL107010)}}if(__m===2)return __fsf107032(__fsL107010);if(__m)return {__m:1};return __fsg107019(__fsL107010);}
function __fsc107078(__fsL107010){
{
  __fsL107010.p1=($("#enc-pass").value);__fsL107010.p2=($("#enc-pass2").value);
  if(__fsL107010.p1.length<6){toast("备份密码至少 6 位");return {__b:1};}
  if(__fsL107010.p1!==__fsL107010.p2){toast("两次密码不一致");return {__b:1};}
  secEncExport(__fsL107010.p1);return {__b:1};}
}
function __fsg107019(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "enc-export-go":{__m=1;var __fso107079=__fsc107078(__fsL107010);if(__fso107079){if(__fso107079.__r||__fso107079.__c)return __fso107079;if(__fso107079.__b)return {__m:1}}return __fsf107033(__fsL107010)}}if(__m===2)return __fsf107033(__fsL107010);if(__m)return {__m:1};return __fsg107020(__fsL107010);}
function __fsc107080(__fsL107010){
{
  __fsL107010.snaps=(secSnapshots());
  __fsL107010.snaps.unshift({t:localToday()+" "+nowT(),data:JSON.stringify(S)});
  __fsL107010.snaps=__fsL107010.snaps.slice(0,5);
  if(secSaveSnapshots(__fsL107010.snaps)){secEvent("备份快照","已创建数据快照");
   render();toast("快照已创建")}
  else toast("本机空间不足，快照创建失败");
  return {__b:1};}
}
function __fsg107020(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "snap-create":{__m=1;var __fso107081=__fsc107080(__fsL107010);if(__fso107081){if(__fso107081.__r||__fso107081.__c)return __fso107081;if(__fso107081.__b)return {__m:1}}return __fsf107034(__fsL107010)}}if(__m===2)return __fsf107034(__fsL107010);if(__m)return {__m:1};return __fsg107021(__fsL107010);}
function __fsc107082(__fsL107010){
{
  __fsL107010.sn=(secSnapshots()[parseInt(__fsL107010.v,10)]);if(!__fsL107010.sn)return {__b:1};
  showModal("<h2>恢复快照</h2><p class=\"muted\">恢复到 "+esc(__fsL107010.sn.t)
   +" 的数据，当前数据会被覆盖。建议先创建一份当前快照。</p>"
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-seact="snap-restore-go" data-v="'+__fsL107010.v+'">确认恢复</button></div>',true);
  return {__b:1};}
}
function __fsg107021(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "snap-restore":{__m=1;var __fso107083=__fsc107082(__fsL107010);if(__fso107083){if(__fso107083.__r||__fso107083.__c)return __fso107083;if(__fso107083.__b)return {__m:1}}return __fsf107035(__fsL107010)}}if(__m===2)return __fsf107035(__fsL107010);if(__m)return {__m:1};return __fsg107022(__fsL107010);}
function __fsc107084(__fsL107010){
{
  __fsL107010.sn2=(secSnapshots()[parseInt(__fsL107010.v,10)]);if(!__fsL107010.sn2)return {__b:1};
  try{S=JSON.parse(__fsL107010.sn2.data)}catch(e2){toast("快照损坏，恢复失败");return {__b:1};}
  _forceSaveOnce=true;
  flushSaveDone().then(function(_ok){closeModal();render();
   if(_ok){secEvent("备份恢复","已恢复快照 "+__fsL107010.sn2.t);toast("已恢复到 "+__fsL107010.sn2.t)}
   else toast("快照已载入但未保存成功，按顶部横幅处理后再营业")});
  return {__b:1};}
}
function __fsg107022(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "snap-restore-go":{__m=1;var __fso107085=__fsc107084(__fsL107010);if(__fso107085){if(__fso107085.__r||__fso107085.__c)return __fso107085;if(__fso107085.__b)return {__m:1}}return __fsf107036(__fsL107010)}}if(__m===2)return __fsf107036(__fsL107010);if(__m)return {__m:1};return __fsg107023(__fsL107010);}
function __fsc107086(__fsL107010){
{
  __fsL107010.snaps2=(secSnapshots());__fsL107010.snaps2.splice(parseInt(__fsL107010.v,10),1);
  secSaveSnapshots(__fsL107010.snaps2);render();toast("快照已删除");return {__b:1};}
}
function __fsg107023(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "snap-del":{__m=1;var __fso107087=__fsc107086(__fsL107010);if(__fso107087){if(__fso107087.__r||__fso107087.__c)return __fso107087;if(__fso107087.__b)return {__m:1}}return __fsf107037(__fsL107010)}}if(__m===2)return __fsf107037(__fsL107010);if(__m)return {__m:1};return __fsg107024(__fsL107010);}
function __fsc107088(__fsL107010){
__fsL107010.s.events=[];
save();
render();
toast("日志已清空");
return {__b:1};
}
function __fsg107024(__fsL107010){var __m=0;switch(__fsL107010.__fsdisc107011){case "events-clear":{__m=1;var __fso107089=__fsc107088(__fsL107010);if(__fso107089){if(__fso107089.__b)break;if(__fso107089.__r||__fso107089.__c)return __fso107089}}}if(__m===2)return null;if(__m)return {__m:1};return null;}
function __fsc107091(__fsL107010){
__fsL107010.el=(__fsL107010.e.target.closest("[data-seact]"));
if(!__fsL107010.el)return {__r:1,v:undefined};
__fsL107010.act=(__fsL107010.el.getAttribute("data-seact"));__fsL107010.v=(__fsL107010.el.getAttribute("data-v"));__fsL107010.s=(secEnsure());
if(__fsL107010.act!=="tab"&&__fsL107010.act!=="lock-now"&&__fsL107010.s.role!=="集团总经理"&&__fsL107010.s.role!=="店长"){
  toast("当前职务没有安全防护权限");return {__r:1,v:undefined};}
__fsL107010.__fsdisc107011=(__fsL107010.act);var __fso107090=__fsg107012(__fsL107010);if(__fso107090&&(__fso107090.__r||__fso107090.__c))return __fso107090;
}
document.addEventListener("click",function (e){var __fsL107010={__this:this,__args:arguments};__fsL107010.e=e;var __hs=[__fsc107091];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107010);if(__o&&__o.__r)return __o.v}});
document.addEventListener("change",function(e){
 if(e.target.id==="secEncFile"&&e.target.files[0]){
  var file=e.target.files[0];
  showModal("<h2>导入加密备份</h2>"
   +'<p class="muted">输入导出时设置的备份密码，解密并校验完整性后恢复。</p>'
   +'<label class="f" style="display:flex;flex-direction:column;gap:6px"><span>备份密码</span>'
   +'<input type="password" id="enc-imp-pass"></label>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" id="encImpGo">解密恢复</button></div>',true);
  $("#encImpGo").addEventListener("click",function(){
   secEncImport(file,$("#enc-imp-pass").value)})}});

try{secEnsure();secArmIdle()}catch(e){}
/* 长页面一键到顶/到底 */
(function(){
 var nav=document.getElementById("scrollNav");if(!nav)return;
 var topBtn=document.getElementById("scrollTopBtn"),
     botBtn=document.getElementById("scrollBottomBtn");
 function maxY(){return Math.max(0,
  document.documentElement.scrollHeight-window.innerHeight)}
 function syncScrollNav(){
  var mask=document.getElementById("mask");
  var modalOpen=!!(mask&&mask.classList.contains("show"));
  nav.classList.toggle("show",maxY()>420&&!modalOpen);
  topBtn.classList.toggle("dim",window.scrollY<=4);
  botBtn.classList.toggle("dim",window.scrollY>=maxY()-4)}
 topBtn.addEventListener("click",function(){
  viewTop();syncScrollNav()});
 botBtn.addEventListener("click",function(){
  window.scrollTo(0,document.documentElement.scrollHeight);syncScrollNav()});
 window.addEventListener("scroll",syncScrollNav,{passive:true});
 window.addEventListener("resize",syncScrollNav);
 setInterval(syncScrollNav,700);syncScrollNav()})();
/* 四家对比补全：茶位/时价/拼桌/订金/巡店/缴款/证件到期/质检/食品安全/供应商评价/换货/计件薪酬/账龄/负债/ABC菜单工程/智能订货/等位预估超时送券/超时提醒/权限额度/区域可售/做法加料沽清/自助餐计时 */
function __fsc107094(__fsL107092){
__fsL107092.h+='<div class="row" style="flex-wrap:wrap;gap:10px;align-items:end">'
   +'<label>茶位费/人<input id="gap-tea" type="number" value="'+__fsL107092.c.teaPrice+'"></label>'
   +'<label><input id="gap-teaon" type="checkbox" '+(__fsL107092.c.teaOn?"checked":"")+'> 开台按人数收茶位费</label>'
   +'<label>调料费/人<input id="gap-seasoning" type="number" value="'+(__fsL107092.c.seasoningPrice==null?10:__fsL107092.c.seasoningPrice)+'"></label>'
   +'<label><input id="gap-seasoningon" type="checkbox" '+(__fsL107092.c.seasoningOn?"checked":"")+'> 开台按人数收调料费（改人数自动同步）</label>'
   +'<label>自助餐价/人<input id="gap-buf" type="number" value="'+__fsL107092.c.buffetPrice+'"></label>'
   +'<label>自助餐限时(分钟)<input id="gap-bufmin" type="number" value="'+__fsL107092.c.buffetMinutes+'"></label>'
   +'<label>超时每30分钟加收<input id="gap-bufover" type="number" value="'+__fsL107092.c.buffetOverPer30+'"></label>'
   +'<button class="btn pri big" data-gapact="cfg-save">保存</button></div>'
   +'<p class="muted">时价菜：在菜品设置把菜名标注「时价」，点菜时按当日价改价；下方登记当日时价。</p>'
   +'<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-mp-name","时价菜名")+__fsL107092.__up.inp("gap-mp-price","今日价","number")+'<button class="btn pri" data-gapact="mp-add">登记时价</button></div>'
   +__fsL107092.__up.tbl(["菜名","今日价","日期",""],(__fsL107092.g.marketPrices||[]).map(function(x,i){return __fsL107092.__up.row([esc(x.name),""+x.price,esc(x.date),__fsL107092.__up.delBtn("marketPrices",i)])}).join(""));
}
function __fsc107096(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-d-name","预订人")+__fsL107092.__up.inp("gap-d-phone","手机号")+__fsL107092.__up.inp("gap-d-amt","订金","number")+__fsL107092.__up.inp("gap-d-date","日期","date")
   +'<select id="gap-d-st"><option>已收</option><option>已抵扣</option><option>已退</option><option>没收</option></select><button class="btn pri" data-gapact="add" data-k="deposits">登记订金</button></div>'
   +__fsL107092.__up.tbl(["预订人","手机号","订金","日期","状态",""],__fsL107092.g.deposits.map(function(x,i){return __fsL107092.__up.row([esc(x.name),esc(maskPhone(x.phone)),""+x.amt,esc(x.date),esc(x.st),__fsL107092.__up.delBtn("deposits",i)])}).join(""))
   +'<p>未抵扣订金合计 '+__fsL107092.g.deposits.filter(function(x){return x.st==="已收"}).reduce(function(a,x){return a+(+x.amt||0)},0).toFixed(2)+'</p>';
}
function __fsc107098(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-p-store","门店")+__fsL107092.__up.inp("gap-p-by","巡店人")+__fsL107092.__up.inp("gap-p-score","评分0-100","number")+__fsL107092.__up.inp("gap-p-note","问题/整改")
   +'<button class="btn pri" data-gapact="add" data-k="patrols">登记巡店</button></div>'
   +__fsL107092.__up.tbl(["日期","门店","巡店人","评分","问题/整改",""],__fsL107092.g.patrols.map(function(x,i){return __fsL107092.__up.row([esc(x.date),esc(x.store),esc(x.by),x.score,esc(x.note),__fsL107092.__up.delBtn("patrols",i)])}).join(""));
}
function __fsc107100(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-ci-by","缴款人")+__fsL107092.__up.inp("gap-ci-amt","缴款金额","number")+__fsL107092.__up.inp("gap-ci-note","班次/备注")
   +'<button class="btn pri" data-gapact="add" data-k="cashins">登记缴款</button></div>'
   +__fsL107092.__up.tbl(["时间","缴款人","金额","备注",""],__fsL107092.g.cashins.map(function(x,i){return __fsL107092.__up.row([esc(x.date),esc(x.by),""+x.amt,esc(x.note),__fsL107092.__up.delBtn("cashins",i)])}).join(""))
   +'<p>缴款合计 '+__fsL107092.g.cashins.reduce(function(a,x){return a+(+x.amt||0)},0).toFixed(2)+'</p>';
}
function __fsc107102(__fsL107092){
__fsL107092.today=(new Date());
__fsL107092.today.setHours(0,0,0,0);
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-ct-name","员工")+ '<select id="gap-ct-type"><option>健康证</option><option>劳动合同</option><option>身份证</option><option>食品经营许可证</option><option>营业执照</option></select>'
   +__fsL107092.__up.inp("gap-ct-exp","到期日","date")+'<button class="btn pri" data-gapact="add" data-k="certs">登记</button></div>'
   +__fsL107092.__up.tbl(["员工/证照","类型","到期日","剩余天数",""],__fsL107092.g.certs.map(function(x,i){
     var d=Math.round((new Date(x.exp)-__fsL107092.today)/864e5);
     return __fsL107092.__up.row([esc(x.name),esc(x.type),esc(x.exp),'<b style="color:'+(d<0?"red":d<=30?"#c47f00":"inherit")+'">'+d+'</b>',__fsL107092.__up.delBtn("certs",i)])}).join(""));
}
function __fsc107104(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="gap-q-type"><option>质检单</option><option>食品留样</option><option>消毒记录</option><option>晨检</option></select>'
   +__fsL107092.__up.inp("gap-q-item","菜品/区域")+__fsL107092.__up.inp("gap-q-by","检查人")+__fsL107092.__up.inp("gap-q-note","结果/问题")+'<button class="btn pri" data-gapact="add" data-k="qc">登记</button></div>'
   +__fsL107092.__up.tbl(["时间","类型","菜品/区域","检查人","结果",""],__fsL107092.g.qc.map(function(x,i){return __fsL107092.__up.row([esc(x.date),esc(x.type),esc(x.item),esc(x.by),esc(x.note),__fsL107092.__up.delBtn("qc",i)])}).join(""));
}
function __fsc107106(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-s-name","供应商")+__fsL107092.__up.inp("gap-s-score","评分0-100","number")+__fsL107092.__up.inp("gap-s-note","评价")
   +'<button class="btn pri" data-gapact="add" data-k="supEval">登记评价</button></div>'
   +__fsL107092.__up.tbl(["供应商","评分","评价","日期",""],__fsL107092.g.supEval.map(function(x,i){return __fsL107092.__up.row([esc(x.name),x.score,esc(x.note),esc(x.date),__fsL107092.__up.delBtn("supEval",i)])}).join(""));
}
function __fsc107108(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-e-old","原菜品/商品")+__fsL107092.__up.inp("gap-e-new","换成")+__fsL107092.__up.inp("gap-e-diff","差价(正补负退)","number")+__fsL107092.__up.inp("gap-e-note","原因")
   +'<button class="btn pri" data-gapact="add" data-k="exchanges">登记换货</button></div>'
   +__fsL107092.__up.tbl(["时间","原商品","换成","差价","原因",""],__fsL107092.g.exchanges.map(function(x,i){return __fsL107092.__up.row([esc(x.date),esc(x.old),esc(x.nw),""+x.diff,esc(x.note),__fsL107092.__up.delBtn("exchanges",i)])}).join(""));
}
function __fsc107110(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107092.__up.inp("gap-pc-name","员工")+__fsL107092.__up.inp("gap-pc-qty","件数/道数","number")+__fsL107092.__up.inp("gap-pc-rate","每件提成","number")
   +'<button class="btn pri" data-gapact="add" data-k="piece">计算登记</button></div>'
   +__fsL107092.__up.tbl(["员工","件数","每件","应发提成","日期",""],__fsL107092.g.piece.map(function(x,i){return __fsL107092.__up.row([esc(x.name),x.qty,""+x.rate,""+(x.qty*x.rate).toFixed(2),esc(x.date),__fsL107092.__up.delBtn("piece",i)])}).join(""))
   +'<p>提成合计 '+__fsL107092.g.piece.reduce(function(a,x){return a+x.qty*x.rate},0).toFixed(2)+'</p>';
}
function __fsc107112(__fsL107092){
__fsL107092.now=(Date.now());__fsL107092.buckets=([0,0,0,0]);
(S.bills||[]).forEach(function(b){
   var txt=JSON.stringify(b);
   if(txt.indexOf("挂账")<0)return;
   var amt=+(b.total||b.amount||b.payable||0)||0;
   var t=new Date(b.date||b.time||b.createdAt||__fsL107092.now).getTime();
   var d=(__fsL107092.now-t)/864e5;
   __fsL107092.buckets[d<=30?0:d<=60?1:d<=90?2:3]+=amt});
__fsL107092.bal=((S.members||[]).reduce(function(a,m){return a+(+m.balance||0)},0));
}
function __fsc107113(__fsL107092){
__fsL107092.pts=((S.members||[]).reduce(function(a,m){return a+(+m.points||0)},0));
__fsL107092.cpn=((S.coupons||[]).reduce(function(a,x){return a+(+x.stock||0)*(+x.amount||0)},0));
__fsL107092.h+=__fsL107092.__up.tbl(["项目","金额"],__fsL107092.__up.row(["挂账账龄 0-30天",""+__fsL107092.buckets[0].toFixed(2)])+__fsL107092.__up.row(["挂账账龄 31-60天",""+__fsL107092.buckets[1].toFixed(2)])
   +__fsL107092.__up.row(["挂账账龄 61-90天",""+__fsL107092.buckets[2].toFixed(2)])+__fsL107092.__up.row(["挂账账龄 90天以上",""+__fsL107092.buckets[3].toFixed(2)])
   +__fsL107092.__up.row(["储值负债（含赠送）",""+__fsL107092.bal.toFixed(2)])+__fsL107092.__up.row(["积分负债（分）",__fsL107092.pts])+__fsL107092.__up.row(["未发券面值上限",""+__fsL107092.cpn.toFixed(2)]));
}
function __fsc107115(__fsL107092){
__fsL107092.sales=({});
(S.bills||[]).forEach(function(b){(b.items||b.dishes||[]).forEach(function(it){
   var n=it.name||"";if(!n)return;__fsL107092.sales[n]=__fsL107092.sales[n]||{qty:0,amt:0};
   __fsL107092.sales[n].qty+=+it.qty||1;__fsL107092.sales[n].amt+=(+it.price||0)*(+it.qty||1)})});
__fsL107092.arr=(Object.keys(__fsL107092.sales).map(function(n){return{name:n,qty:__fsL107092.sales[n].qty,amt:__fsL107092.sales[n].amt}}).sort(function(a,b){return b.amt-a.amt}));
__fsL107092.tot=(__fsL107092.arr.reduce(function(a,x){return a+x.amt},0)||1);__fsL107092.acc=(0);
__fsL107092.h+=__fsL107092.__up.tbl(["菜品","销量","销售额","占比","ABC"],__fsL107092.arr.slice(0,50).map(function(x){
   __fsL107092.acc+=x.amt;var r=__fsL107092.acc/__fsL107092.tot;return __fsL107092.__up.row([esc(x.name),x.qty,""+x.amt.toFixed(2),(x.amt/__fsL107092.tot*100).toFixed(1)+"%",r<=0.7?"A":r<=0.9?"B":"C"])}).join(""));
}
function __fsc107117(__fsL107092){
__fsL107092.inv=(S.inventory||S.stockItems||[]);
__fsL107092.h+=__fsL107092.__up.tbl(["原料","库存","预警线","建议订货"],__fsL107092.inv.filter(function(x){return (+x.qty||0)<=(+x.warn||0)*2}).map(function(x){
   return __fsL107092.__up.row([esc(x.name),(+x.qty||0)+esc(x.unit||""),x.warn||0,Math.max(0,(+x.warn||0)*3-(+x.qty||0))+esc(x.unit||"")])}).join(""));
}
function __fsc107119(__fsL107092){
__fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +'<label>每桌预估等位(分钟)<input id="gap-w-est" type="number" value="'+__fsL107092.c.waitEstPer+'"></label>'
   +'<label>等位超时(分钟)<input id="gap-w-to" type="number" value="'+__fsL107092.c.waitTimeoutMin+'"></label>'
   +'<label>超时送券<input id="gap-w-cpn" value="'+esc(__fsL107092.c.waitTimeoutCoupon)+'" placeholder="券名"></label>'
   +'<label>桌台超时提醒(分钟)<input id="gap-t-to" type="number" value="'+__fsL107092.c.tableTimeoutMin+'"></label>'
   +'<label>菜品超时提醒(分钟)<input id="gap-dish-to" type="number" value="'+__fsL107092.c.dishTimeoutMin+'"></label>'
   +'<button class="btn pri big" data-gapact="wait-save">保存</button></div>'
   +'<p>当前等位 '+(S.queue||[]).length+' 桌，预估约 '+((S.queue||[]).length*__fsL107092.c.waitEstPer)+' 分钟</p>';
}
function __fsc107121(__fsL107092){
if(__fsL107092.__up.gapTab==="limit"){
  __fsL107092.roles=(["店长","收银","服务员","后厨","库管","财务","销售经理"]);
  __fsL107092.h+=__fsL107092.__up.tbl(["角色","最大免除","最低折扣%（80=8折）","折扣金额上限/单","抹零上限/单","赠菜上限","退菜上限"],__fsL107092.roles.map(function(r){
   var L=__fsL107092.g.limits[r]||__fsL107092.g.limits[r==="收银"?"收银员":r==="后厨"?"厨师长":r]||{};
   return __fsL107092.__up.row([r,'<input id="gap-lim-'+r+'-free" type="number" value="'+(L.free||"")+'">',
    '<input id="gap-lim-'+r+'-disc" type="number" placeholder="空=不限" value="'+(L.disc||"")+'">',
    '<input id="gap-lim-'+r+'-discamt" type="number" placeholder="空=不限" value="'+(L.discAmt||"")+'">',
    '<input id="gap-lim-'+r+'-round" type="number" placeholder="0=不许抹零" value="'+(L.round!=null?L.round:"")+'">',
    '<input id="gap-lim-'+r+'-gift" type="number" value="'+(L.gift||"")+'">',
    '<input id="gap-lim-'+r+'-ret" type="number" value="'+(L.ret||"")+'">'])}).join(""))
   +'<button class="btn pri big" data-gapact="limit-save">保存额度</button>';
 }
 else if(__fsL107092.__up.gapTab==="area"){
  __fsL107092.h+='<div class="row" style="gap:8px;flex-wrap:wrap"><label>区域<select id="gap-a-area">'+(S.areas||[]).map(function(a){return "<option>"+esc(a)+"</option>"}).join("")+"</select></label>"
   +pickChecks("gap-a-dishes","可售菜品",(S.dishes||[]).map(function(d){return d.name}),"",true)
   +'<button class="btn pri" data-gapact="area-add">保存区域可售</button></div>'
   +__fsL107092.__up.tbl(["区域","可售菜品"],Object.keys(__fsL107092.g.areaDish).map(function(a){return __fsL107092.__up.row([esc(a),esc(__fsL107092.g.areaDish[a])])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107092.__up.inp("gap-m-name","做法/加料名")
   +'<button class="btn pri" data-gapact="method-add">做法/加料沽清</button></div>'
   +__fsL107092.__up.tbl(["做法/加料","状态",""],__fsL107092.g.methodSoldout.map(function(x,i){return __fsL107092.__up.row([esc(x),"已沽清",__fsL107092.__up.delBtn("methodSoldout",i)])}).join(""));
 }
}
function __fsc107123(__fsL107092){
if(__fsL107092.__up.gapTab==="wait"){var __fso107120=__fsc107119(__fsL107092);if(__fso107120&&(__fso107120.__r||__fso107120.__b||__fso107120.__c))return __fso107120;}else{var __fso107122=__fsc107121(__fsL107092);if(__fso107122&&(__fso107122.__r||__fso107122.__b||__fso107122.__c))return __fso107122;}
}
