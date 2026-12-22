/* split-deep2: modules/collaboration/24-comm-supply.js 第774-1549行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc102972(__fsL102971){
if(!canManagePeople()){toast("没有人员管理权限");render();return {__r:1,v:undefined};}
__fsL102971.ppT=(cxEnsure().people.filter(function(x){return x.id===__fsL102971.gTable})[0]);
if(__fsL102971.ppT&&!currentGroup()&&__fsL102971.ppT.store&&__fsL102971.ppT.store!==
   ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
   toast("只能管本店人员");render();return {__r:1,v:undefined};}
}
function __fsc102973(__fsL102971){
if(__fsL102971.ppT){__fsL102971.curT=(Array.isArray(__fsL102971.ppT.waiterTables)?__fsL102971.ppT.waiterTables.slice():[]);
   if(__fsL102971.e.target.checked){if(__fsL102971.curT.indexOf(__fsL102971.e.target.value)<0)__fsL102971.curT.push(__fsL102971.e.target.value)}
   else __fsL102971.curT=__fsL102971.curT.filter(function(x){return x!==__fsL102971.e.target.value});
   __fsL102971.ppT.waiterTables=__fsL102971.curT;
   log("集团人员设置",__fsL102971.ppT.name+" 负责桌台 → "+(__fsL102971.curT.join("、")||"不限"));
   save();render();toast(__fsL102971.ppT.name+" 负责桌台："+(__fsL102971.curT.join("、")||"不限（空=不限）"))}
return {__r:1,v:undefined};
}
function __fsc102975(__fsL102971){
__fsL102971.nv=(limNum(__fsL102971.e.target.value));
if(__fsL102971.nv==null)delete __fsL102971.pp1[__fsL102971.gField];
    else if(__fsL102971.gField==="discMin"&&(__fsL102971.nv<1||__fsL102971.nv>100)){toast("最低折扣填1-100，如80=最低8折");render();return {__r:1,v:undefined};}
    else if(__fsL102971.nv<0){toast("上限不能为负");render();return {__r:1,v:undefined};}
    else __fsL102971.pp1[__fsL102971.gField]=__fsL102971.nv
}
function __fsc102977(__fsL102971){
__fsL102971.en=(__fsL102971.e.target.value.trim());
if(!__fsL102971.en){toast("工号不能为空");render();return {__r:1,v:undefined};}
if(cxEnsure().people.some(function(x){return x.id!==__fsL102971.pp1.id&&String(x.empNo)===__fsL102971.en})){
     toast("工号 "+__fsL102971.en+" 已有人在用，换一个工号");render();return {__r:1,v:undefined};}
__fsL102971.pp1.empNo=__fsL102971.en
}
function __fsc102979(__fsL102971){
if(__fsL102971.gField==="phone"){
    __fsL102971.ph=(__fsL102971.e.target.value.trim());
    if(__fsL102971.ph&&!/^[0-9+\- ]{7,20}$/.test(__fsL102971.ph)){toast("手机号不对，填7-20位号码");render();return {__r:1,v:undefined};}
    if(__fsL102971.ph&&cxEnsure().people.some(function(x){return x.id!==__fsL102971.pp1.id&&x.phone===__fsL102971.ph})){
     toast("这个手机号已经有人员在用，换一个号码");render();return {__r:1,v:undefined};}
    __fsL102971.pp1.phone=__fsL102971.ph}
   else if(__fsL102971.gField==="kdsPin"){
    __fsL102971._pinV=(__fsL102971.e.target.value.trim());
    if(__fsL102971._pinV==="清空")kdsPinSetFor(__fsL102971.pp1,"");
    else if(__fsL102971._pinV&&!kdsPinSetFor(__fsL102971.pp1,__fsL102971._pinV)){toast("KDS划单密码至少4位，没保存");render();return {__r:1,v:undefined};}
    else{render();return {__r:1,v:undefined};}}
   else if(__fsL102971.gField==="waiterAreasText"){
    __fsL102971.pp1.waiterAreas=__fsL102971.e.target.value.split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean)}
   else if(__fsL102971.gField==="waiterTablesText"){
    __fsL102971.pp1.waiterTables=__fsL102971.e.target.value.split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean)}
   else __fsL102971.pp1[__fsL102971.gField]=__fsL102971.e.target.value.trim();
}
function __fsc102981(__fsL102971){
if(__fsL102971.gField==="empNo"){var __fso102978=__fsc102977(__fsL102971);if(__fso102978&&(__fso102978.__r||__fso102978.__b||__fso102978.__c))return __fso102978;}else{var __fso102980=__fsc102979(__fsL102971);if(__fso102980&&(__fso102980.__r||__fso102980.__b||__fso102980.__c))return __fso102980;}
}
function __fsc102983(__fsL102971){
if(["discMin","discAmt","roundAmt"].indexOf(__fsL102971.gField)>=0){var __fso102976=__fsc102975(__fsL102971);if(__fso102976&&(__fso102976.__r||__fso102976.__b||__fso102976.__c))return __fso102976;}else{var __fso102982=__fsc102981(__fsL102971);if(__fso102982&&(__fso102982.__r||__fso102982.__b||__fso102982.__c))return __fso102982;}
log("集团人员设置",__fsL102971.pp1.name+" "+__fsL102971.gField+" → "+(__fsL102971.gField==="kdsPin"?(__fsL102971.pp1.kdsPinSet?"已设":"已清空"):__fsL102971.gField==="waiterAreasText"?(__fsL102971.pp1.waiterAreas.join("、")||"全店"):__fsL102971.gField==="waiterTablesText"?((__fsL102971.pp1.waiterTables||[]).join("、")||"不限"):__fsL102971.pp1[__fsL102971.gField]==null?"不限":__fsL102971.pp1[__fsL102971.gField]));
save();
render();
toast(__fsL102971.pp1.name+" 已更新")
}
function __fsc102985(__fsL102971){
if(!canManagePeople()){toast("没有人员管理权限");render();return {__r:1,v:undefined};}
__fsL102971.pp1=(cxEnsure().people.filter(function(x){return x.id===__fsL102971.ga("data-id")})[0]);
if(__fsL102971.pp1&&!currentGroup()&&__fsL102971.pp1.store&&__fsL102971.pp1.store!==
   ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
   toast("只能管本店人员");render();return {__r:1,v:undefined};}
}
function __fsc102986(__fsL102971){
if(__fsL102971.pp1){var __fso102984=__fsc102983(__fsL102971);if(__fso102984&&(__fso102984.__r||__fso102984.__b||__fso102984.__c))return __fso102984;}
return {__r:1,v:undefined};
}
function __fsc102988(__fsL102971){
__fsL102971._fr=(new FileReader());
__fsL102971._fr.onload=function(){try{
    var cfg=JSON.parse(__fsL102971._fr.result);
    var src=cfg.decor||cfg;
    if(!src||typeof src!=="object")throw new Error("bad");
    readMiniDecor();var d=ensureMiniDecor();
    ["theme","layout","homeStyle","orderStyle","templateId","bannerTitle",
     "bannerSub","notice","tags","showMember","showPromo","hideEmptyCats"]
     .forEach(function(k){if(src[k]!=null)d[k]=src[k]});
    if(src.colors)d.colors=src.colors;
    if(src.style)d.style=decorStyleNorm(src.style);
    if(Array.isArray(src.components))d.components=decorCompNorm(src.components);
    if(Array.isArray(src.pages))d.pages=decorPagesNorm(src.pages);
    if(src.bgImg!=null)d.bgImg=src.bgImg;
    if(Array.isArray(src.carousel)&&src.carousel.length)d.carousel=src.carousel;
    window._decorPageId=null;window._miniPhonePage="home";
    save();render();decorStay();scheduleMiniAutoPublish();
    toast("装修配置已导入套用，自动发布中")}
   catch(err){toast("配置文件不对，导入失败")}};
__fsL102971._fr.readAsText(__fsL102971.e.target.files[0]);
__fsL102971.e.target.value=""
}
function __fsc102992(__fsL102971){
__fsL102971.parsed=(JSON.parse(__fsL102971.__up.r2.result));
__fsL102971.data=(__fsL102971.parsed&&__fsL102971.parsed.data&&__fsL102971.parsed.backupType?__fsL102971.parsed.data:__fsL102971.parsed);
if(!__fsL102971.data||!__fsL102971.data.store||!Array.isArray(__fsL102971.data.tables)||!Array.isArray(__fsL102971.data.dishes))
     throw new Error("bad backup");
window._pendingImport=__fsL102971.parsed;
__fsL102971._needPw=((S.storeAccounts||[]).some(function(a){return a.passHash&&a.passHash!=="server-verified"}));
__fsL102971._ckSt=(backupChecksumState(__fsL102971.parsed));
if(__fsL102971._ckSt==="bad"){toast("备份文件校验失败：文件被改过或已损坏，已拒绝导入，本机数据没动");return {__r:1,v:undefined};}
__fsL102971._imgN=(__fsL102971.parsed.images?Object.keys(__fsL102971.parsed.images).length:0);
}
function __fsc102993(__fsL102971){
showModal("<h2>导入备份恢复全部信息？</h2>"
     +"<p>备份里的店：<b>"+esc(__fsL102971.data.store.name||"未命名")+"</b></p>"
     +'<div style="padding:4px 0 4px 18px;line-height:1.9">'
     +"菜品 "+__fsL102971.data.dishes.length+" 道 · 桌台 "+__fsL102971.data.tables.length+" 桌 · 账单 "+(__fsL102971.data.bills||[]).length+" 单<br>"
     +"门店账号 "+(__fsL102971.data.storeAccounts||[]).length+" 个（商户ID、账号恢复，密码不进备份）<br>"
     +'<span id="backup-no-member-warn" style="color:#c93b32;font-weight:900">会员不支持恢复：JSON备份不含会员名单、手机号、余额、积分和储值流水，导入恢复 0 人；这台电脑现有会员 '+(S.members||[]).length+' 人原样保留，余额积分不动。新电脑导入后会员为空，必须另行导入会员。</span><br>'
     +"图片：备份带 "+__fsL102971._imgN+" 张"+(__fsL102971.parsed.missingImages?"，导出时已有 "+__fsL102971.parsed.missingImages+" 张缺失没带上，导入后这些图会缺":"")+"<br>"
     +(__fsL102971._ckSt==="ok"?"文件校验：完整性校验通过":"文件校验：这是旧备份，没有校验和，无法确认没被改过")+"</div>"
     +'<p class="muted">确认后覆盖这台电脑现在的其他信息（会员除外）。新电脑导入后会员为空，要在会员模块另行导入。备份不含登录密码，导入后沿用本机现有账号密码；新电脑首次导入后首次登录自设密码。再到打印和设备里逐个测试打印机、电子秤、扫码枪。</p>'
     +'<label class="switch"><input type="checkbox" id="backup-import-nomember"> 我知道这份JSON备份不恢复会员（恢复0人），本机会员保留、新电脑需另行导入会员</label>'
     +(__fsL102971._ckSt==="missing"?'<label class="switch"><input type="checkbox" id="backup-import-nock"> 我知道这份旧备份没法校验完整性，仍要导入</label>':"")
     +(__fsL102971._needPw?'<label class="f"><span>验证本机商户登录密码（防未授权覆盖）</span><input id="backup-import-pw" type="password" placeholder="输入本机商户登录密码" autocomplete="current-password"></label>'
      :'<label class="switch"><input type="checkbox" id="backup-import-confirm"> 我确认用这份备份覆盖本机数据</label>')
     +'<div class="foot"><button class="btn" data-act="close">取消</button>'
     +'<button class="btn pri big" data-act="backup-import-do">确认导入恢复</button></div>')
}
function __fsc102996(__fsL102971){
toast("备份文件不对，导入失败，选导出过的备份文件")
}
function __fsc102998(__fsL102971){
try{var __fso102994=__fsc102992(__fsL102971);if(!__fso102994)__fso102994=__fsc102993(__fsL102971);if(__fso102994&&(__fso102994.__r||__fso102994.__b||__fso102994.__c))return __fso102994;}catch(__fse102995){__fsL102971.err=__fse102995;var __fso102997=__fsc102996(__fsL102971);if(__fso102997&&(__fso102997.__r||__fso102997.__b||__fso102997.__c))return __fso102997;}
}
function __fsd102991(Lup,__this,__args){var __fsL102971={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc102998];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102971);if(__o&&__o.__r)return __o.v}}
function __fsp102990(__fsL102971){return (function (){return __fsd102991(__fsL102971,this,arguments)})}
function __fsc102999(__fsL102971){
if(__fsL102971.e.target.files[0].size>200*1024*1024){toast("备份文件超过200MB，已拦截导入");__fsL102971.e.target.value="";return {__r:1,v:undefined};}
__fsL102971.r2=(new FileReader());
void((__fsL102971.r2.onload = __fsp102990(__fsL102971)));
__fsL102971.r2.readAsText(__fsL102971.e.target.files[0]);
__fsL102971.e.target.value=""
}
function __fsc103001(__fsL102971){
if(__fsL102971.e.target.id&&__fsL102971.e.target.id.indexOf("tb-")===0)tbPreviewRefresh();
__fsL102971.ga=(__fsL102971.e.target.getAttribute&&__fsL102971.e.target.getAttribute.bind(__fsL102971.e.target));
__fsL102971.tblLayoutNum=(__fsL102971.ga&&__fsL102971.ga("data-tbl-layout-num"));
if(__fsL102971.tblLayoutNum==="cols"||__fsL102971.tblLayoutNum==="rows"){
  if(!S.theme.tableLayout)S.theme.tableLayout={};
  S.theme.tableLayout[__fsL102971.tblLayoutNum]=Math.max(0,Math.min(20,
   parseInt(__fsL102971.e.target.value,10)||0));
  save();render();toast("桌台卡排列已保存");return {__r:1,v:undefined};}
__fsL102971.resTblLayoutNum=(__fsL102971.ga&&__fsL102971.ga("data-res-tbl-layout-num"));
if(__fsL102971.resTblLayoutNum==="cols"||__fsL102971.resTblLayoutNum==="rows"){
  reserveTableCfg().layout[__fsL102971.resTblLayoutNum]=Math.max(0,Math.min(20,
   parseInt(__fsL102971.e.target.value,10)||0));
  save();render();toast("预订桌台卡排列已保存");return {__r:1,v:undefined};}
}
function __fsc103002(__fsL102971){
__fsL102971.gMeta=(__fsL102971.ga&&__fsL102971.ga("data-grp-meta"));
if(__fsL102971.gMeta){if(!currentGroup()){toast("先登录集团账号");render();return {__r:1,v:undefined};}
  __fsL102971.mx=((S.storeAccounts||[]).filter(function(x){return x.id===__fsL102971.ga("data-id")})[0]);if(!__fsL102971.mx)return {__r:1,v:undefined};
  __fsL102971.mm=(grpMeta(__fsL102971.mx));__fsL102971.mm[__fsL102971.gMeta]=__fsL102971.gMeta==="area"?(+__fsL102971.e.target.value||0):__fsL102971.e.target.value;
  if(__fsL102971.gMeta==="control"){
   if(__fsL102971.mm.control==="强管控")__fsL102971.mm.locks={menu:true,price:true,member:true,activity:true,cashier:true,stock:true};
   else if(__fsL102971.mm.control==="弱管控")__fsL102971.mm.locks={menu:false,price:true,member:false,activity:false,cashier:false,stock:false};
   else __fsL102971.mm.locks={menu:true,price:true,member:true,activity:false,cashier:false,stock:false}}
  log("集团组织",__fsL102971.mx.storeName+" "+__fsL102971.gMeta+" → "+__fsL102971.mm[__fsL102971.gMeta]);save();render();
  toast(__fsL102971.mx.storeName+" 已更新");return {__r:1,v:undefined};}
__fsL102971.gLock=(__fsL102971.ga&&__fsL102971.ga("data-grp-lock"));
}
function __fsc103003(__fsL102971){
if(__fsL102971.gLock){if(!currentGroup()){toast("先登录集团账号");render();return {__r:1,v:undefined};}
  __fsL102971.lx=((S.storeAccounts||[]).filter(function(x){return x.id===__fsL102971.ga("data-id")})[0]);if(!__fsL102971.lx)return {__r:1,v:undefined};
  grpMeta(__fsL102971.lx).locks[__fsL102971.gLock]=__fsL102971.e.target.checked;save();render();
  toast(__fsL102971.lx.storeName+" 锁定已更新");return {__r:1,v:undefined};}
__fsL102971.gToggle=(__fsL102971.ga&&__fsL102971.ga("data-grp-sync-toggle"));
if(__fsL102971.gToggle){__fsL102971.gt0=(currentGroup());
  if(!__fsL102971.gt0){toast("先登录集团账号");render();return {__r:1,v:undefined};}
  if(!__fsL102971.gt0.sync)__fsL102971.gt0.sync={};__fsL102971.gt0.sync[__fsL102971.gToggle]=__fsL102971.e.target.checked;
  log("集团统一设置",grpSyncLabel(__fsL102971.gToggle)+(__fsL102971.e.target.checked?"开启":"关闭")
   +" · 适用 "+grpSyncSel(grpCtx(),__fsL102971.gToggle).length+" 家门店");
  save();render();
  toast(grpSyncLabel(__fsL102971.gToggle)+(__fsL102971.e.target.checked?"已开启":"已关闭"));return {__r:1,v:undefined};}
__fsL102971.gStore=(__fsL102971.ga&&__fsL102971.ga("data-grp-sync-store"));
}
function __fsc103004(__fsL102971){
if(__fsL102971.gStore){__fsL102971.gs1=(currentGroup());
  if(!__fsL102971.gs1){toast("先登录集团账号");render();return {__r:1,v:undefined};}
  if(!__fsL102971.gs1.syncStores)__fsL102971.gs1.syncStores={};
  __fsL102971.cur1=(grpSyncSel(grpCtx(),__fsL102971.gStore));
  if(__fsL102971.e.target.checked){if(__fsL102971.cur1.indexOf(__fsL102971.e.target.value)<0)__fsL102971.cur1.push(__fsL102971.e.target.value)}
  else __fsL102971.cur1=__fsL102971.cur1.filter(function(x){return x!==__fsL102971.e.target.value});
  __fsL102971.gs1.syncStores[__fsL102971.gStore]=__fsL102971.cur1;
  log("集团统一设置勾选门店",grpSyncLabel(__fsL102971.gStore)+" 已勾选 "+__fsL102971.cur1.length+" 家");
  save();render();
  toast(grpSyncLabel(__fsL102971.gStore)+"适用门店已勾选 "+__fsL102971.cur1.length+" 家");return {__r:1,v:undefined};}
__fsL102971.gItem=(__fsL102971.ga&&__fsL102971.ga("data-grp-item-store"));
if(__fsL102971.gItem){__fsL102971.gi1=(currentGroup());
  if(!__fsL102971.gi1){toast("先登录集团账号");render();return {__r:1,v:undefined};}
  __fsL102971.it1=(grpItemByKind(__fsL102971.gItem,__fsL102971.ga("data-id")));if(!__fsL102971.it1)return {__r:1,v:undefined};
  __fsL102971.cur2=(grpItemSel(grpCtx(),__fsL102971.it1));
  if(__fsL102971.e.target.checked){if(__fsL102971.cur2.indexOf(__fsL102971.e.target.value)<0)__fsL102971.cur2.push(__fsL102971.e.target.value)}
  else __fsL102971.cur2=__fsL102971.cur2.filter(function(x){return x!==__fsL102971.e.target.value});
  __fsL102971.it1.storeIds=__fsL102971.cur2;
  log("统一活动勾选门店",grpItemLabel(__fsL102971.gItem,__fsL102971.it1)+" 已勾选 "+__fsL102971.cur2.length+" 家");
  save();render();
  toast(grpItemLabel(__fsL102971.gItem,__fsL102971.it1)+"适用门店已勾选 "+__fsL102971.cur2.length+" 家");return {__r:1,v:undefined};}
__fsL102971.rpEl=(__fsL102971.e.target.getAttribute&&__fsL102971.e.target.getAttribute("data-role-perm"));
}
function __fsc103005(__fsL102971){
if(__fsL102971.rpEl){if(!canManagePeople()){toast("没有人员管理权限");render();return {__r:1,v:undefined};}__fsL102971.rr=(roleById(__fsL102971.rpEl));
  if(__fsL102971.rr){__fsL102971.rr.perms[__fsL102971.e.target.getAttribute("data-k")]=__fsL102971.e.target.checked;
   staffRolesEnsure();save();
   toast(__fsL102971.rr.name+" 权限已更新")}return {__r:1,v:undefined};}
__fsL102971.gRole=(__fsL102971.ga&&__fsL102971.ga("data-grp-person-role"));
if(__fsL102971.gRole){if(!canManagePeople()){toast("没有人员管理权限");render();return {__r:1,v:undefined};}__fsL102971.pp2=(cxEnsure().people.filter(function(x){return x.id===__fsL102971.gRole})[0]);
  if(__fsL102971.pp2){__fsL102971.pp2.roleId=__fsL102971.e.target.value;save();render();
   __fsL102971.br=(roleById(__fsL102971.pp2.roleId));
   toast(__fsL102971.pp2.name+" 已绑角色「"+(__fsL102971.br?__fsL102971.br.name:"按职位")+"」")}return {__r:1,v:undefined};}
__fsL102971.gAdmin=(__fsL102971.ga&&__fsL102971.ga("data-grp-person-admin"));
if(__fsL102971.gAdmin){__fsL102971.ga0=(currentGroup());
  if(!__fsL102971.ga0){toast("先登录集团账号");render();return {__r:1,v:undefined};}
  __fsL102971.pp0=(cxEnsure().people.filter(function(x){return x.id===__fsL102971.gAdmin})[0]);
  if(__fsL102971.pp0&&__fsL102971.pp0.id!=="me"){__fsL102971.pp0.admin=__fsL102971.e.target.checked;
   log("集团人员设置",__fsL102971.pp0.name+(__fsL102971.pp0.admin?" 设为管理员":" 取消管理员"));
   save();render();
   toast(__fsL102971.pp0.name+(__fsL102971.pp0.admin?"已设为管理员":"已取消管理员"))}return {__r:1,v:undefined};}
}
function __fsc103006(__fsL102971){
__fsL102971.rLim=(__fsL102971.ga&&__fsL102971.ga("data-role-limit"));
if(__fsL102971.rLim){if(!canManagePeople()){toast("没有人员管理权限");render();return {__r:1,v:undefined};}
  __fsL102971.rr2=(roleById(__fsL102971.rLim));
  if(__fsL102971.rr2){__fsL102971.rr2.limits=__fsL102971.rr2.limits||{};__fsL102971.lk=(__fsL102971.e.target.getAttribute("data-k"));
   __fsL102971.lv=(limNum(__fsL102971.e.target.value));
   if(__fsL102971.lv==null)delete __fsL102971.rr2.limits[__fsL102971.lk];
   else if(__fsL102971.lk==="discMin"&&(__fsL102971.lv<1||__fsL102971.lv>100)){toast("最低折扣填1-100，如80=最低8折");render();return {__r:1,v:undefined};}
   else if(__fsL102971.lv<0){toast("上限不能为负");render();return {__r:1,v:undefined};}
   else __fsL102971.rr2.limits[__fsL102971.lk]=__fsL102971.lv;
   save();toast(__fsL102971.rr2.name+" 折扣·抹零权限已更新")}return {__r:1,v:undefined};}
__fsL102971.gPass=(__fsL102971.ga&&__fsL102971.ga("data-grp-person-pass"));
}
function __fsc103007(__fsL102971){
if(__fsL102971.gPass){if(!canManagePeople()){toast("没有人员管理权限");render();return {__r:1,v:undefined};}
  __fsL102971.ppw=(cxEnsure().people.filter(function(x){return x.id===__fsL102971.gPass})[0]);
  __fsL102971.newPw=(__fsL102971.e.target.value||"");
  if(__fsL102971.ppw&&__fsL102971.newPw){if(__fsL102971.newPw.length<6){toast("登录密码至少6位");render();return {__r:1,v:undefined};}
   __fsL102971.ppw.passHash=personPassHash(__fsL102971.ppw.id,__fsL102971.newPw);
   log("集团人员设置",__fsL102971.ppw.name+" 登录密码已重设");
   save();render();toast(__fsL102971.ppw.name+" 登录密码已设好")}return {__r:1,v:undefined};}
__fsL102971.gTable=(__fsL102971.ga&&__fsL102971.ga("data-grp-person-table"));
}
function __fsc103008(__fsL102971){
if(__fsL102971.gTable){var __fso102974=__fsc102972(__fsL102971);if(!__fso102974)__fso102974=__fsc102973(__fsL102971);if(__fso102974&&(__fso102974.__r||__fso102974.__b||__fso102974.__c))return __fso102974;}
__fsL102971.gField=(__fsL102971.ga&&__fsL102971.ga("data-grp-person-field"));
}
function __fsc103009(__fsL102971){
if(__fsL102971.gField){var __fso102987=__fsc102985(__fsL102971);if(!__fso102987)__fso102987=__fsc102986(__fsL102971);if(__fso102987&&(__fso102987.__r||__fso102987.__b||__fso102987.__c))return __fso102987;}
if(__fsL102971.e.target.getAttribute&&__fsL102971.e.target.getAttribute("data-member-level")){
  __fsL102971.mlm=(memberById(__fsL102971.e.target.getAttribute("data-member-level")));
  if(__fsL102971.mlm){memberLedger(__fsL102971.mlm,"等级调整",0,0,__fsL102971.mlm.level+" → "+__fsL102971.e.target.value);
   __fsL102971.mlm.level=__fsL102971.e.target.value;save();toast(__fsL102971.mlm.name+" 已改为"+__fsL102971.mlm.level);render()}}
if(__fsL102971.e.target.id==="co-member-coupon"||(__fsL102971.e.target.classList&&__fsL102971.e.target.classList.contains("co-member-coupon-check")))coRecalc();
}
function __fsc103010(__fsL102971){
if(__fsL102971.e.target.id==="tool-ip-printer"){ipSelId=__fsL102971.e.target.value;render()}
__fsL102971.ifm=(__fsL102971.e.target.id&&__fsL102971.e.target.id.match(/^([a-z]+)-iface$/));
if(__fsL102971.ifm&&DEV_IFACES[__fsL102971.ifm[1]]){__fsL102971.snap=(snapForm());
  ensureDevices()[__fsL102971.ifm[1]].iface=__fsL102971.e.target.value;save();render();restoreForm(__fsL102971.snap)}
if(__fsL102971.e.target.id==="qr-type"){__fsL102971.qt=($("#qr-text"));if(__fsL102971.qt)qrGen.text=__fsL102971.qt.value;
  qrGen.type=__fsL102971.e.target.value;qrGen.done="";render()}
if(__fsL102971.e.target.id==="bar-copies"||__fsL102971.e.target.id==="bar-size"){
  barReadInputs();if(barPrintMode)render()}
}
function __fsc103011(__fsL102971){
if(__fsL102971.e.target.id==="bar-type"){__fsL102971.bc=($("#bar-code"));if(__fsL102971.bc)barGen.code=__fsL102971.bc.value;
  barGen.type=__fsL102971.e.target.value;barGen.done="";
  if(barGen.type==="code39"&&/^\d{12,13}$/.test(barGen.code))barGen.code="SKU-001";
  if(barGen.type==="ean13"&&!/^\d+$/.test(barGen.code))barGen.code="690123456789";
  render()}
if(__fsL102971.e.target.id==="sms-tpl"){__fsL102971.tplMap=({
   "活动通知":"{姓名} {店名} 会员活动：双倍积分、充500送50",
   "生日祝福":"{姓名} {店名} 生日券已到账，报手机号使用",
   "储值提醒":"{姓名} {店名} 储值余额{余额}，充500送50",
   "积分提醒":"{姓名} {店名} 积分{积分}，报手机号使用",
   "自定义":""});
  __fsL102971.stx=($("#sms-text"));if(__fsL102971.stx&&__fsL102971.tplMap[__fsL102971.e.target.value]!=null)__fsL102971.stx.value=__fsL102971.tplMap[__fsL102971.e.target.value]}
}
function __fsc103012(__fsL102971){
if(__fsL102971.e.target.id==="stk2-sale-file"&&__fsL102971.e.target.files[0]){
  __fsL102971._sf=(__fsL102971.e.target.files[0]);
  __fsL102971._done=(function(text){
   var ta=document.getElementById("s2-sale-text");
   if(ta)ta.value=text;toast("销售文件已读入，点导入并扣减")});
  if(/\.xlsx$/i.test(__fsL102971._sf.name)&&window.XLSX){
   __fsL102971._sf.arrayBuffer().then(function(buf){
    var wb=XLSX.read(buf,{type:"array"});
    var ws=wb.Sheets[wb.SheetNames[0]];
    var rows=XLSX.utils.sheet_to_csv(ws);__fsL102971._done(rows)})}
  else __fsL102971._sf.text().then(__fsL102971._done);
  __fsL102971.e.target.value="";return {__r:1,v:undefined};}
if(__fsL102971.e.target.id==="stk2-mall-img-file"&&__fsL102971.e.target.files[0]){
  __fsL102971._mf=(__fsL102971.e.target.files[0]);
  if(__fsL102971._mf.size>1024*1024){toast("图片超过1024KB");__fsL102971.e.target.value="";return {__r:1,v:undefined};}
  __fsL102971._mr=(new FileReader());
  __fsL102971._mr.onload=function(){window._stk2MallImg=__fsL102971._mr.result;
   var pv=document.getElementById("s2-mall-img-prev");
   if(pv)pv.innerHTML='<img src="'+__fsL102971._mr.result+'" style="max-width:260px;border-radius:10px">'};
  __fsL102971._mr.readAsDataURL(__fsL102971._mf);__fsL102971.e.target.value="";return {__r:1,v:undefined};}
}
function __fsc103013(__fsL102971){
if(__fsL102971.e.target.id==="mini2-bg-file"&&__fsL102971.e.target.files[0]){
  __fsL102971._bf=(__fsL102971.e.target.files[0]);
  if(__fsL102971._bf.size>1024*1024){toast("背景图超过1024KB");__fsL102971.e.target.value="";return {__r:1,v:undefined};}
  if(!/image\/(jpeg|png)/.test(__fsL102971._bf.type)){toast("背景图要jpg/png");__fsL102971.e.target.value="";return {__r:1,v:undefined};}
  __fsL102971._br=(new FileReader());
  __fsL102971._br.onload=function(){window._mini2Bg=__fsL102971._br.result;
   mini2Ensure();var t=S.mini2.cfg.transfer||(S.mini2.cfg.transfer={});
   t.bgImg=__fsL102971._br.result;save();render();
   var c=document.getElementById("mini2Card");
   if(c)c.scrollIntoView({block:"start"})};
  __fsL102971._br.readAsDataURL(__fsL102971._bf);__fsL102971.e.target.value="";return {__r:1,v:undefined};}
if((__fsL102971.e.target.id==="mini2-img-file"||__fsL102971.e.target.id==="mini2-logo-file")&&__fsL102971.e.target.files[0]){
  __fsL102971._imf=(__fsL102971.e.target.files[0]);__fsL102971._isLogo=(__fsL102971.e.target.id==="mini2-logo-file");
  if(__fsL102971._imf.size>1024*1024){toast("图片超过1024KB");__fsL102971.e.target.value="";return {__r:1,v:undefined};}
  __fsL102971._imr=(new FileReader());
  __fsL102971._imr.onload=function(){
   if(__fsL102971._isLogo){window._mini2Logo=__fsL102971._imr.result;
    mini2Ensure().decor.logo=__fsL102971._imr.result;save();render()}
   else{window._mini2Img=__fsL102971._imr.result;toast("图片已选，点保存设置")}};
  __fsL102971._imr.readAsDataURL(__fsL102971._imf);__fsL102971.e.target.value="";return {__r:1,v:undefined};}
}
function __fsc103014(__fsL102971){
if((__fsL102971.e.target.id==="member-import-file"||__fsL102971.e.target.id==="dish-import-file"
   ||__fsL102971.e.target.id==="stock-import-file"||__fsL102971.e.target.id==="stock-import-file2"||__fsL102971.e.target.id==="member-coupon-file"
   ||__fsL102971.e.target.id==="coupon-phones-file")&&__fsL102971.e.target.files[0]){
  if(__fsL102971.e.target.id==="coupon-phones-file"){
   __fsL102971._ct=(document.getElementById("cimp-tpl"));
   window._couponImpTplId=__fsL102971._ct?__fsL102971._ct.value:"";
   if(!window._couponImpTplId){toast("先选已有优惠券");__fsL102971.e.target.value="";return {__r:1,v:undefined};}}
  impReadFile(__fsL102971.e.target.files[0],
   __fsL102971.e.target.id==="member-import-file"?"member"
   :__fsL102971.e.target.id==="dish-import-file"?"dish"
   :__fsL102971.e.target.id==="member-coupon-file"?"memberCoupon"
   :__fsL102971.e.target.id==="coupon-phones-file"?"couponPhones":"stock");
  __fsL102971.e.target.value=""}
}
function __fsc103015(__fsL102971){
if(__fsL102971.e.target.id==="w-table"){
  waiterTable=__fsL102971.e.target.value;
  waiterName=($("#w-name")||{}).value||waiterName;
  __fsL102971.wt2=(tableById(waiterTable));
  waiterMemberId=__fsL102971.wt2?(__fsL102971.wt2.memberId||""):"";memQ.waiter="";render()}
if(__fsL102971.e.target.getAttribute&&__fsL102971.e.target.getAttribute("data-printer-fault")){
  __fsL102971.fp=(S.printers.filter(function(x){return x.id===__fsL102971.e.target.getAttribute("data-printer-fault")})[0]);
  if(__fsL102971.fp){__fsL102971.fp.fault=__fsL102971.e.target.value;__fsL102971.fp.on=__fsL102971.fp.fault!=="离线";
   log("打印机状态",__fsL102971.fp.name+" → "+__fsL102971.fp.fault);
   if(__fsL102971.fp.fault==="正常"){
    __fsL102971.waiting=(S.printQueue.filter(function(j){return j.status==="failed"&&j.printerId===__fsL102971.fp.id}));
    __fsL102971.waiting.forEach(function(j){processPrintJob(j,false)});
    toast(__fsL102971.fp.name+" 已恢复"+(__fsL102971.waiting.length?"，自动补打 "+__fsL102971.waiting.length+" 单":""))}
   else{announce("print","打印故障，"+__fsL102971.fp.name+__fsL102971.fp.fault+"，请及时处理");
    toast(__fsL102971.fp.name+"："+__fsL102971.fp.fault)}
   render()}}
__fsL102971.sndUp=(__fsL102971.e.target.getAttribute&&__fsL102971.e.target.getAttribute("data-sound-upload"));
}
function __fsc103016(__fsL102971){
if(__fsL102971.sndUp&&__fsL102971.e.target.files[0]){
  __fsL102971.sf=(__fsL102971.e.target.files[0]);
  if(__fsL102971.sf.size>1500000){toast("音频太大了，选 1.5MB 以内的");return {__r:1,v:undefined};}
  __fsL102971.sr=(new FileReader());
  __fsL102971.sr.onload=function(){
   var cfg=clickSoundCfg();
   if(!cfg.custom)cfg.custom={};
   cfg.custom[__fsL102971.sndUp]={name:__fsL102971.sf.name,data:__fsL102971.sr.result};
   save();render();
   toast("音频已上传保存，点试听听一下");
   playClickSound(__fsL102971.sndUp)};
  __fsL102971.sr.readAsDataURL(__fsL102971.sf)}
if(__fsL102971.e.target.id==="lp-avatar"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],256,function(v){
   var pr=loginProfile();if(!pr)return;
   pr.avatar=v;lpPreviewRefresh();renderLoginChip();save();
   toast("头像已设置")})}
if(["lp-font","lp-fx","lp-color","lp-size"].indexOf(__fsL102971.e.target.id)>=0)
  lpPreviewRefresh();
if(__fsL102971.e.target.id==="th-bgimg"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],1280,function(v){S.theme.bgImage=v;S.theme.wallpaper="";applyTheme();render();toast("背景图片已设置并保存")})}
}
function __fsc103017(__fsL102971){
if(__fsL102971.e.target.id==="ba-import"&&__fsL102971.e.target.files[0]){
  __fsL102971._baf=(__fsL102971.e.target.files[0]);__fsL102971._bar=(new FileReader());
  __fsL102971._bar.onload=function(){try{
    var _obj=JSON.parse(String(__fsL102971._bar.result||""));
    var _arch=_obj&&_obj.archive?_obj.archive:_obj;
    if(!_arch||!_arch.params)throw new Error("bad");
    _arch.id=uid("ba");_arch.params=baSanitize(_arch.params);
    _arch.hash=baHash(baStable(_arch.params));
    brandArchiveEnsure().unshift(_arch); /* 归档不限份数 */
    save();render();toast("归档已导入："+(_arch.brandName||"品牌"));
   }catch(_e){toast("导入失败：不是定制品牌归档文件")}};
  __fsL102971._bar.readAsText(__fsL102971._baf)}
if(__fsL102971.e.target.id==="sys-brand-hq-qr"&&__fsL102971.e.target.files[0]){
  if(brandLocked()){toast("已锁定，管理员登录后才能改");return {__r:1,v:undefined};}
  readImageScaled(__fsL102971.e.target.files[0],730,function(v){
   if(!safeQr(v)){toast("这张图读不了，换 PNG/JPG 二维码图再试");return}
   ensureHqContact();S.sysBrand.hqQr=v;save();render();
   toast("总部二维码已更新，请用微信扫一遍确认能加好友")})}
}
function __fsc103018(__fsL102971){
if(__fsL102971.e.target.id==="brand-logo"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],512,function(v){
   S.store.logo=v;save();render();toast("店标已设置")})}
if((__fsL102971.e.target.id==="rp-logo"||__fsL102971.e.target.id==="rp-qr")&&__fsL102971.e.target.files[0]){
  __fsL102971.isLogo=(__fsL102971.e.target.id==="rp-logo");
  readImageScaled(__fsL102971.e.target.files[0],512,function(v){
   if(__fsL102971.isLogo)S.store.logo=v;else S.store.qr=v;
   render();toast(__fsL102971.isLogo?"Logo 已设置":"二维码已设置")})}
if(__fsL102971.e.target.id==="de-img"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],640,function(v){window._deImg=v;
   var pv2=document.getElementById("de-img-preview");
   if(pv2){pv2.src=v;pv2.style.display=""}toast("菜品图片已选")})}
}
function __fsc103019(__fsL102971){
if(__fsL102971.e.target.classList&&__fsL102971.e.target.classList.contains("tp-r-img-file")
  &&__fsL102971.e.target.files[0]){
  __fsL102971.tpRowEl=(__fsL102971.e.target.closest(".tp-row"));
  readImageScaled(__fsL102971.e.target.files[0],640,function(v){
   if(!__fsL102971.tpRowEl)return;
   __fsL102971.tpRowEl.querySelector(".tp-r-img").value=v;
   __fsL102971.tpRowEl.querySelector(".tp-r-img-url").value="";
   var tpPv=__fsL102971.tpRowEl.querySelector(".tp-r-preview");
   if(tpPv){tpPv.src=v;tpPv.style.display=""}
   toast("预设临时菜图片已选")})}
if(__fsL102971.e.target.id==="td-img"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],640,function(v){window._tdImg=v;
   var pv=document.getElementById("td-img-preview");
   if(pv){pv.src=v;pv.style.display=""}toast("临时菜图片已选")})}
if(__fsL102971.e.target.id==="md-logo"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],512,function(v){
   readMiniDecor();ensureMiniDecor().logo=v;save();render();
   scheduleMiniAutoPublish();toast("小程序 店标 已上传，自动发布中")})}
if(__fsL102971.e.target.id==="md-bg"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],900,function(v){
   readMiniDecor();ensureMiniDecor().bgImg=v;save();render();
   decorStay();scheduleMiniAutoPublish();
   toast("首页背景图已上传，自动发布中")})}
}
function __fsc103020(__fsL102971){
if(__fsL102971.e.target.id==="md-page-bg"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],900,function(v){
   readMiniDecor();var pg=decorCurPage(ensureMiniDecor());
   if(pg)pg.bgImg=v;save();render();decorStay();
   scheduleMiniAutoPublish();toast("当前页背景图已上传，自动发布中")})}
if(__fsL102971.e.target.id==="md-popup-img"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],900,function(v){
   readMiniDecor();var d=ensureMiniDecor();
   d.style=decorStyleNorm(d.style);d.style.popup.img=v;
   d.style.popup.on=true;window._miniPopupHide=false;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("弹窗图片已上传，自动发布中")})}
if((__fsL102971.e.target.id==="md-float-img"||__fsL102971.e.target.id==="md-float-img2")&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],600,function(v){
   readMiniDecor();var d=ensureMiniDecor();
   d.style=decorStyleNorm(d.style);d.style.floatBtn.img=v;
   d.style.floatBtn.on=true;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("悬浮按钮图片已上传，自动发布中")})}
if(__fsL102971.e.target.id==="md-comp-img"&&__fsL102971.e.target.files[0]){
  readImageScaled(__fsL102971.e.target.files[0],800,function(v){
   readMiniDecor();var c=decorSelComp();if(c)c.img=v;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("组件图片已上传，自动发布中")})}
}
function __fsc103021(__fsL102971){
if(__fsL102971.e.target.id==="pay-recon-file"&&__fsL102971.e.target.files[0]){
  __fsL102971._prf=(new FileReader());
  __fsL102971._prf.onload=function(){var _r=payReconcileCsv(String(__fsL102971._prf.result||""));
   if(!_r.ok){toast("对账没跑成："+_r.error);return}
   render();toast("平台对账完成：账单 "+_r.total+" 笔，对上 "+_r.matched
    +" 笔，差异 "+_r.diffCount+" 笔"+(_r.diffCount?"，看差异清单":""))};
  __fsL102971._prf.readAsText(__fsL102971.e.target.files[0]);__fsL102971.e.target.value=""}
if(__fsL102971.e.target.id==="decor-import-file"&&__fsL102971.e.target.files[0]){var __fso102989=__fsc102988(__fsL102971);if(__fso102989&&(__fso102989.__r||__fso102989.__b||__fso102989.__c))return __fso102989;}
}
function __fsc103022(__fsL102971){
if(__fsL102971.e.target.id==="decor-qr-file"&&__fsL102971.e.target.files[0]){
  __fsL102971._qf=(__fsL102971.e.target.files[0]);
  if(typeof BarcodeDetector==="undefined"){
   toast("这台电脑不支持识别二维码图片，粘贴链接识别");__fsL102971.e.target.value=""}
  else createImageBitmap(__fsL102971._qf).then(function(bmp){
   return new BarcodeDetector({formats:["qr_code"]}).detect(bmp)})
  .then(function(codes){
   var txt=codes&&codes[0]&&codes[0].rawValue||"";
   if(/^https?:\/\//i.test(txt))decorCopyFromLink(txt.trim());
   else toast("二维码里不是链接，识别不了版式")})
  .catch(function(){toast("二维码识别失败，换清晰图片或粘贴链接")});
  __fsL102971.e.target.value=""}
if(__fsL102971.e.target.id==="bk-slice-price"||__fsL102971.e.target.id==="bk-slice-weight")
  bakerySliceTotal();
if(__fsL102971.e.target.id==="md-theme"){readMiniDecor();
  ensureMiniDecor().theme=__fsL102971.e.target.value;save();render()}
}
function __fsc103023(__fsL102971){
if((__fsL102971.e.target.id==="backup-file"||__fsL102971.e.target.id==="backup-file-login")&&__fsL102971.e.target.files[0]){var __fso103000=__fsc102999(__fsL102971);if(__fso103000&&(__fso103000.__r||__fso103000.__b||__fso103000.__c))return __fso103000;}
if(__fsL102971.e.target.id==="weigh-kg"){__fsL102971.amt=($("#weighAmt"));
  __fsL102971._wv=(Math.max(0,parseFloat(__fsL102971.e.target.value)||0));
  if(__fsL102971.amt)__fsL102971.amt.textContent=money(scaleToJin(__fsL102971._wv)*(parseFloat(__fsL102971.amt.getAttribute("data-price"))||0));
  __fsL102971._sr=($("#scaleRead"));if(__fsL102971._sr)__fsL102971._sr.textContent=__fsL102971._wv.toFixed(scaleUnit()==="克"?0:2)+" "+scaleUnit()}
}
document.addEventListener("change",function (e){var __fsL102971={__this:this,__args:arguments};__fsL102971.e=e;var __hs=[__fsc103001,__fsc103002,__fsc103003,__fsc103004,__fsc103005,__fsc103006,__fsc103007,__fsc103008,__fsc103009,__fsc103010,__fsc103011,__fsc103012,__fsc103013,__fsc103014,__fsc103015,__fsc103016,__fsc103017,__fsc103018,__fsc103019,__fsc103020,__fsc103021,__fsc103022,__fsc103023];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102971);if(__o&&__o.__r)return __o.v}});
var DANGER_ACTS={"bill-void":"退单","bill-reverse":"反结账","bill-refund":"原路退款",
 "clear-table":"清台","fast-clear":"清空快餐购物车","hold-del":"删除挂单",
 "coupon-del":"删除优惠券","promo-del":"删除活动","printer-del":"删除打印机",
 "dish-del":"删除菜品","cat-del":"删除分类","area-del":"删除区域","type-del":"删除桌台类型",
 "role-del":"删除角色"};
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
 var act=el.getAttribute("data-act");
 if(!DANGER_ACTS[act]||el._confirmed)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 window._dangerPending=el;
 showModal("<h2>确认"+DANGER_ACTS[act]+"？</h2>"
  +'<div class="foot"><button class="btn big" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="danger-confirm">确认'+DANGER_ACTS[act]+"</button></div>")},true);
function __fsc103025(__fsL103024){
if(__fsL103024.npKey==="Enter"){__fsL103024.e.preventDefault();__fsL103024.cb2=(document.getElementById("co-confirm-btn"));if(__fsL103024.cb2)__fsL103024.cb2.click();return {__r:1,v:undefined};}
if(/^[0-9.]$/.test(__fsL103024.npKey)){
    __fsL103024.e.preventDefault();__fsL103024.coRec.focus();
     if(!(__fsL103024.npKey==="."&&__fsL103024.coRec.value.indexOf(".")>=0))
      __fsL103024.coRec.value=((__fsL103024.coRec.value==="0"||(typeof co!=="undefined"&&co&&!co._receivedManual))&&__fsL103024.npKey!=="."?"":__fsL103024.coRec.value)+__fsL103024.npKey;
    __fsL103024.coRec.dispatchEvent(new Event("input",{bubbles:true}));return {__r:1,v:undefined};}
if(__fsL103024.npKey==="+"||__fsL103024.npKey==="-"){
    __fsL103024.e.preventDefault();__fsL103024.cur=(parseFloat(__fsL103024.coRec.value)||0);
    __fsL103024.coRec.value=Math.max(0,__fsL103024.cur+(__fsL103024.npKey==="+"?100:-100));
    __fsL103024.coRec.dispatchEvent(new Event("input",{bubbles:true}));return {__r:1,v:undefined};}
}
function __fsc103027(__fsL103024){
if(__fsL103024.npKey==="/"){__fsL103024.e.preventDefault();__fsL103024.ds=($("#dishSearch"));if(__fsL103024.ds){__fsL103024.ds.focus();__fsL103024.ds.select()}return {__r:1,v:undefined};}
__fsL103024.qtyBtns=($$('[data-act="qty"]'));
__fsL103024.lastPlus=(__fsL103024.qtyBtns.filter(function(b){return b.getAttribute("data-d")==="1"}).pop());
__fsL103024.lastMinus=(__fsL103024.qtyBtns.filter(function(b){return b.getAttribute("data-d")==="-1"}).pop());
if(/^[0-9]$/.test(__fsL103024.npKey)){window._npBuf=((window._npBuf||"")+__fsL103024.npKey).slice(-3);
    toast("数量 "+window._npBuf+"，按 * 设为最后一道菜数量，Enter 送单");return {__r:1,v:undefined};}
if(__fsL103024.npKey==="+"&&__fsL103024.lastPlus){__fsL103024.e.preventDefault();window._npBuf="";__fsL103024.lastPlus.click();return {__r:1,v:undefined};}
if(__fsL103024.npKey==="-"&&__fsL103024.lastMinus){__fsL103024.e.preventDefault();window._npBuf="";__fsL103024.lastMinus.click();return {__r:1,v:undefined};}
}
function __fsc103028(__fsL103024){
if(__fsL103024.npKey==="*"&&__fsL103024.lastPlus){__fsL103024.e.preventDefault();
    __fsL103024.want=(parseInt(window._npBuf||"0",10));window._npBuf="";
    if(__fsL103024.want>0){__fsL103024.curQ=(parseInt(__fsL103024.lastPlus.parentElement.querySelector("b").textContent,10)||1);
     __fsL103024.diff=(__fsL103024.want-__fsL103024.curQ);__fsL103024.btn=(__fsL103024.diff>0?__fsL103024.lastPlus:__fsL103024.lastMinus);
     for(__fsL103024.qi=(0);__fsL103024.qi<Math.abs(__fsL103024.diff)&&__fsL103024.qi<99;__fsL103024.qi++)__fsL103024.btn.click();
     toast("最后一道菜数量已设为 "+__fsL103024.want)}return {__r:1,v:undefined};}
if(__fsL103024.npKey==="Enter"){__fsL103024.sb=($('[data-act="send-order"]'));
    if(__fsL103024.sb){__fsL103024.e.preventDefault();window._npBuf="";__fsL103024.sb.click();return {__r:1,v:undefined};}}
}
function __fsc103030(__fsL103024){
__fsL103024.coRec=(document.getElementById("co-received"));
if(__fsL103024.modalOpen&&__fsL103024.coRec){var __fso103026=__fsc103025(__fsL103024);if(__fso103026&&(__fso103026.__r||__fso103026.__b||__fso103026.__c))return __fso103026;}
}
function __fsc103031(__fsL103024){
if(!__fsL103024.typing&&!__fsL103024.modalOpen){var __fso103029=__fsc103027(__fsL103024);if(!__fso103029)__fso103029=__fsc103028(__fsL103024);if(__fso103029&&(__fso103029.__r||__fso103029.__b||__fso103029.__c))return __fso103029;}
}
function __fsc103033(__fsL103024){
__fsL103024.e.preventDefault();
if(__fsL103024.e.repeat||__fsL103024.modalOpen)return {__r:1,v:undefined};
if(storeLocked()){toast(lockedMsg());return {__r:1,v:undefined};}
if(__fsL103024.e.key==="F1"){
   showModal("<h2>快捷键帮助</h2><div style=\"line-height:2;font-size:15px;max-height:62vh;overflow:auto\">"
    +"<b>功能键</b><br>F1 帮助 · F2 桌台 · F3 点餐 · F4 结账 · F5 等位 · F6 预订 · F7 会员 · F8 交班 · F9 计算器 · F10 锁屏<br>"
    +"<b>营业点菜</b><br>Ctrl+O 开台 · Ctrl+Shift+T 转台 · Ctrl+Shift+M 合台 · Ctrl+S 挂单 · Ctrl+N 临时菜<br>"
    +"Ctrl+R 退菜 · Ctrl+G 赠菜 · Ctrl+U 催菜 · Ctrl+J 叫起 · Ctrl+Shift+H 缓上<br>"
    +"Ctrl+Q 改数量 · Ctrl+Shift+J 改价 · Ctrl+Shift+D 单品折扣 · Ctrl+P 打印预结单 · Ctrl+Shift+S 沽清<br>"
    +"<b>结账</b><br>1现金 2微信 3支付宝 4刷卡 5会员余额 6挂账 7免单 · Enter确认收款 · Esc关闭 · 小键盘输实收<br>"
    +"Ctrl+D 整单折扣 · Ctrl+0 抹零 · Ctrl+Shift+F 服务费 · Ctrl+Shift+I 发票 · Ctrl+Shift+V 验券 · Ctrl+K 开钱箱<br>"
    +"<b>账单会员报表</b><br>Ctrl+B 查账单 · Ctrl+Shift+P 补打 · Ctrl+Shift+R 退单 · Ctrl+Shift+X 退单 · Ctrl+Shift+Z 反结账<br>"
    +"Ctrl+Shift+C 储值 · Ctrl+Shift+A 开卡 · Ctrl+E 报表导出<br>"
    +"<b>小键盘点菜</b><br>数字输数量 · *设数量 · +加菜 · -减菜 · Enter送单 · /搜菜 · Ctrl+Enter下单到后厨</div>"
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>',true);
   return {__r:1,v:undefined};}
if(__fsL103024.e.key==="F2"){view="biz";curTable=null;render();return {__r:1,v:undefined};}
if(__fsL103024.e.key==="F3"){
   view="biz";render();
   if(!curTable)toast("先选一张桌台点餐");return {__r:1,v:undefined};}
if(__fsL103024.e.key==="F4"){
   __fsL103024.cob=($('[data-act="checkout"]')||$('[data-act="fast-checkout"]'));
   if(__fsL103024.cob)__fsL103024.cob.click();else toast("先选桌台点菜，再按 F4 结账");return {__r:1,v:undefined};}
if(__fsL103024.e.key==="F8"){handoverModal();return {__r:1,v:undefined};}
if(__fsL103024.e.key==="F9"){view="tools";toolSel="calc";curTable=null;render();return {__r:1,v:undefined};}
}
function __fsc103034(__fsL103024){
if(__fsL103024.e.key==="F10"){
   if(typeof secEnsure==="function"&&secEnsure().pinHash)secLockScreen();
   else toast("先在安全防护里设置锁屏密码，再按 F10 锁屏");return {__r:1,v:undefined};}
__fsL103024.fmap=({F5:"call",F6:"reserve",F7:"members"});
if(__fsL103024.fmap[__fsL103024.e.key]){
   if(bizVersion()==="dine"&&__fsL103024.fmap[__fsL103024.e.key]==="call"){toast("快餐版未开启");return {__r:1,v:undefined};}
   view=__fsL103024.fmap[__fsL103024.e.key];curTable=null;render();return {__r:1,v:undefined};}
}
function __fsc103036(__fsL103024){
__fsL103024.e.preventDefault();
if(__fsL103024.e.repeat)return {__r:1,v:undefined};
if(storeLocked()){toast(lockedMsg());return {__r:1,v:undefined};}
__fsL103024.inCo=(__fsL103024.modalOpen&&document.getElementById("co-received"));
__fsL103024.clickAct=(function(act,last){var bs=$$('[data-act="'+act+'"]');
    if(!bs.length&&["return-dish","gift","item-call","item-slow","item-qty","item-price","item-disc"].indexOf(act)>=0){
     var cartNames=$$('[data-act="cart-toggle"]');
     if(cartNames.length){(last?cartNames[cartNames.length-1]:cartNames[0]).click();
      bs=$$('[data-act="'+act+'"]')}}
    if(!bs.length)return false;(last?bs[bs.length-1]:bs[0]).click();return true});
}
function __fsc103037(__fsL103024){
__fsL103024.focusCo=(function(id,msg){
    if(__fsL103024.inCo){var el=document.getElementById(id);
     if(el){el.focus();if(el.select)el.select();return true}
     toast(msg);return true}
    if(__fsL103024.modalOpen)return false;
    var cob2=$('[data-act="checkout"]')||$('[data-act="fast-checkout"]');
    if(cob2){cob2.click();setTimeout(function(){
      var el2=document.getElementById(id);
      if(el2){el2.focus();if(el2.select)el2.select()}else toast(msg)},120);
     return true}
    toast("先选桌台点菜开结账，再用这个快捷键");return true});
}
function __fsc103038(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="n"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("temp-dish")&&!__fsL103024.clickAct("temp-dish-fast"))
     toast("点菜界面按 Ctrl+N 加临时菜");return {__r:1,v:undefined};}
if(!__fsL103024.sh&&(__fsL103024.ck==="r"||__fsL103024.ck==="g")){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct(__fsL103024.ck==="r"?"return-dish":"gift",true))
     toast(__fsL103024.ck==="r"?"订单里没有可退的菜":"订单里没有可赠的菜");return {__r:1,v:undefined};}
}
function __fsc103039(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="p"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("print-bill"))toast("点菜界面按 Ctrl+P 打印预结单");return {__r:1,v:undefined};}
if(!__fsL103024.sh&&__fsL103024.ck==="s"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("hold-table")&&!__fsL103024.clickAct("fast-hold"))
     toast("点菜界面按 Ctrl+S 挂单");return {__r:1,v:undefined};}
}
function __fsc103040(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="o"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    view="biz";curTable=null;render();
    __fsL103024.free=(S.tables.filter(function(x){return x.status==="free"})[0]);
    if(__fsL103024.free){__fsL103024.card=($('[data-act="table"][data-id="'+__fsL103024.free.id+'"]'));
     if(__fsL103024.card)__fsL103024.card.click();else toast("点一张空闲桌开台")}
    else toast("没有空闲桌台");return {__r:1,v:undefined};}
if(__fsL103024.sh&&(__fsL103024.ck==="t"||__fsL103024.ck==="m")){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("move-table"))
     toast("先进入营业桌点菜，再按 Ctrl+Shift+"+(__fsL103024.ck==="t"?"T 转台":"M 合台（选营业桌并台）"));
    return {__r:1,v:undefined};}
}
function __fsc103041(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="u"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("urge"))toast("点菜界面按 Ctrl+U 催菜");return {__r:1,v:undefined};}
if(!__fsL103024.sh&&__fsL103024.ck==="j"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-call",true))toast("订单里没有可叫起的菜");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="h"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-slow",true))toast("订单里没有可缓上的菜");return {__r:1,v:undefined};}
}
function __fsc103042(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="q"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-qty",true))toast("订单里没有菜可改数量");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="j"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-price",true))toast("订单里没有菜可改价");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="d"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("item-disc",true))toast("订单里没有菜可单品折扣");return {__r:1,v:undefined};}
}
function __fsc103043(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="d"){__fsL103024.focusCo("co-disc","结账界面填折扣（%）");return {__r:1,v:undefined};}
if(!__fsL103024.sh&&__fsL103024.ck==="0"){
    if(__fsL103024.inCo){__fsL103024.rm=(document.getElementById("co-round-mode"));
     if(__fsL103024.rm){__fsL103024.modes=(["biz","none","floorYuan","floorJiao","roundJiao"]);
      __fsL103024.rm.value=__fsL103024.modes[(__fsL103024.modes.indexOf(__fsL103024.rm.value)+1)%__fsL103024.modes.length];
      __fsL103024.rm.dispatchEvent(new Event("change",{bubbles:true}));
      toast("抹零方式："+__fsL103024.rm.options[__fsL103024.rm.selectedIndex].text)}return {__r:1,v:undefined};}
    __fsL103024.focusCo("co-round-mode","结账界面选抹零方式");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="f"){__fsL103024.focusCo("co-service-pct","结账界面填服务费（%）");return {__r:1,v:undefined};}
}
function __fsc103044(__fsL103024){
if(__fsL103024.sh&&__fsL103024.ck==="i"){
    if(__fsL103024.inCo){__fsL103024.iv=(document.getElementById("co-invoice-on"));
     if(__fsL103024.iv){__fsL103024.iv.checked=!__fsL103024.iv.checked;
      __fsL103024.iv.dispatchEvent(new Event("change",{bubbles:true}));
      if(__fsL103024.iv.checked){__fsL103024.it2=(document.getElementById("co-invoice-title"));
       if(__fsL103024.it2)__fsL103024.it2.focus()}
      toast(__fsL103024.iv.checked?"已开具发票，填抬头":"已取消发票")}
     else toast("发票未开启，在结账参数里打开");return {__r:1,v:undefined};}
    __fsL103024.focusCo("co-invoice-title","结账界面开发票");return {__r:1,v:undefined};}
}
function __fsc103045(__fsL103024){
if(__fsL103024.sh&&__fsL103024.ck==="v"){
    if(__fsL103024.inCo){__fsL103024.cp=(document.getElementById("co-coupon"));
     if(__fsL103024.cp&&__fsL103024.cp.value.trim())__fsL103024.clickAct("verify-coupon");
     else if(__fsL103024.cp){__fsL103024.cp.focus();toast("输入券码后再按 Ctrl+Shift+V 验券")}
     else toast("结账界面验券");return {__r:1,v:undefined};}
    if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(!__fsL103024.clickAct("verify-coupon2"))toast("结账界面按 Ctrl+Shift+V 验券");return {__r:1,v:undefined};}
if(!__fsL103024.sh&&__fsL103024.ck==="k"){
    if(__fsL103024.clickAct("drawer-open"))return {__r:1,v:undefined};
    if(typeof openCashDrawer==="function"){openCashDrawer();return {__r:1,v:undefined};}
    toast("钱箱未接通，在设备设置里配置");return {__r:1,v:undefined};}
}
function __fsc103046(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="b"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    view="bills";curTable=null;render();return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="p"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(__fsL103024.clickAct("print-retry")||__fsL103024.clickAct("bill-reprint"))return {__r:1,v:undefined};
    view="printers";curTable=null;render();
    toast("打印记录里点补打");return {__r:1,v:undefined};}
}
function __fsc103047(__fsL103024){
if(__fsL103024.sh&&(__fsL103024.ck==="r"||__fsL103024.ck==="x"||__fsL103024.ck==="z")){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    __fsL103024.act2=(__fsL103024.ck==="z"?"bill-reverse":"bill-void");
    if(__fsL103024.clickAct(__fsL103024.act2))return {__r:1,v:undefined};
    view="bills";curTable=null;render();
    toast(__fsL103024.ck==="z"?"账单里点反结账":"账单里点退单");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="c"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(__fsL103024.clickAct("member-recharge"))return {__r:1,v:undefined};
    view="members";curTable=null;render();
    toast("会员列表里点储值");return {__r:1,v:undefined};}
}
function __fsc103048(__fsL103024){
if(__fsL103024.sh&&__fsL103024.ck==="a"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    __fsL103024.mbn=(document.getElementById("mb-name"));
    if(!__fsL103024.mbn){view="members";curTable=null;render();
     __fsL103024.mbn=document.getElementById("mb-name")}
    if(__fsL103024.mbn){__fsL103024.mbn.scrollIntoView({block:"center"});__fsL103024.mbn.focus();
     toast("填姓名手机号开卡")}
    else toast("会员页开卡");return {__r:1,v:undefined};}
if(__fsL103024.sh&&__fsL103024.ck==="s"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(__fsL103024.clickAct("batch-soldout"))return {__r:1,v:undefined};
    view="store";curTable=null;render();
    toast("菜品设置里批量沽清/恢复");return {__r:1,v:undefined};}
}
function __fsc103049(__fsL103024){
if(!__fsL103024.sh&&__fsL103024.ck==="e"){if(__fsL103024.modalOpen)return {__r:1,v:undefined};
    if(__fsL103024.clickAct("rep-export")||__fsL103024.clickAct("export-csv"))return {__r:1,v:undefined};
    view="reports";curTable=null;render();
    toast("报表里点导出 CSV");return {__r:1,v:undefined};}
}
function __fsc103051(__fsL103024){
__fsL103024.ck=(__fsL103024.e.key.toLowerCase());__fsL103024.sh=(__fsL103024.e.shiftKey);
__fsL103024.known=(__fsL103024.sh?/^[tmhdfvirxczaspj]$/.test(__fsL103024.ck):/^[nrgpsoubkqje0d]$/.test(__fsL103024.ck));
}
function __fsc103065(__fsL103064){
__fsL103064.__fso103050=(__fsc103036(__fsL103064.__fsL103024));
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103037(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103038(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103039(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103040(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103041(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103042(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103043(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103044(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103045(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103046(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103047(__fsL103064.__fsL103024);
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103048(__fsL103064.__fsL103024);
}
function __fsc103066(__fsL103064){
if(!__fsL103064.__fso103050)__fsL103064.__fso103050=__fsc103049(__fsL103064.__fsL103024);
if(__fsL103064.__fso103050&&(__fsL103064.__fso103050.__r||__fsL103064.__fso103050.__b||__fsL103064.__fso103050.__c))return {__r:1,v:(__fsL103064.__fso103050)};
}
function __fsc103068(__fsL103064){
if(__fsL103064.__fsL103024.known){var __fso103067=__fsc103065(__fsL103064);if(!__fso103067)__fso103067=__fsc103066(__fsL103064);if(__fso103067&&(__fso103067.__r||__fso103067.__b||__fso103067.__c))return __fso103067;}
}
function __fsc103052(__fsL103024){var __fsL103064={__this:this,__args:arguments};__fsL103064.__fsL103024=__fsL103024;var __hs=[__fsc103068];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103064);if(__o&&__o.__r)return __o.v}}
function __fsc103054(__fsL103024){
__fsL103024.ae=(document.activeElement);
__fsL103024.inOther=(__fsL103024.ae&&/INPUT|TEXTAREA|SELECT/.test(__fsL103024.ae.tagName)&&__fsL103024.ae.id!=="co-received");
if(__fsL103024.e.key==="Enter"&&!__fsL103024.inOther&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.metaKey){
   __fsL103024.e.preventDefault();__fsL103024.ccb=(document.getElementById("co-confirm-btn"));
   if(__fsL103024.ccb)__fsL103024.ccb.click();return {__r:1,v:undefined};}
__fsL103024.dm=(/^Digit([1-7])$/.exec(__fsL103024.e.code||""));
}
function __fsc103055(__fsL103024){
if(__fsL103024.dm&&!__fsL103024.inOther&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.altKey&&!__fsL103024.e.metaKey){
   __fsL103024.e.preventDefault();
   __fsL103024.payMap=({"1":"现金","2":"微信","3":"支付宝","4":"刷卡","6":"挂账","7":"免单"});
   if(__fsL103024.dm[1]==="5"){
    __fsL103024.ub=(document.getElementById("co-use-balance"));
    if(__fsL103024.ub){__fsL103024.ub.checked=!__fsL103024.ub.checked;
     __fsL103024.ub.dispatchEvent(new Event("change",{bubbles:true}));
     toast(__fsL103024.ub.checked?"已用会员余额抵扣":"已取消会员余额抵扣")}
    return {__r:1,v:undefined};}
   __fsL103024.pb=($$('#co-pays [data-act="pay-method"]').filter(function(b){
     return b.getAttribute("data-p")===__fsL103024.payMap[__fsL103024.dm[1]]})[0]);
   if(__fsL103024.pb)__fsL103024.pb.click();else toast(__fsL103024.payMap[__fsL103024.dm[1]]+"未开启，在结账参数里打开");
   return {__r:1,v:undefined};}
}
function __fsc103057(__fsL103024){
if(__fsL103024.e.isComposing||__fsL103024.e.keyCode===229)return {__r:1,v:undefined};
if(__fsL103024.e.key==="Escape"){closeModal();verClose();kbHide();return {__r:1,v:undefined};}
__fsL103024.typing=(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
__fsL103024.modalOpen=($("#mask")&&$("#mask").classList.contains("show"));
if(__fsL103024.e.key==="/"&&!__fsL103024.typing&&!(view==="tools"&&toolSel==="calc")){__fsL103024.e.preventDefault();__fsL103024.s=($("#dishSearch"));if(__fsL103024.s)__fsL103024.s.focus();return {__r:1,v:undefined};}
}
function __fsc103058(__fsL103024){
if(__fsL103024.e.ctrlKey&&__fsL103024.e.key==="Enter"&&curTable&&!__fsL103024.typing&&!__fsL103024.modalOpen&&!__fsL103024.e.repeat){__fsL103024.b=($('[data-act="send-order"]'));if(__fsL103024.b)__fsL103024.b.click();return {__r:1,v:undefined};}
}
function __fsc103059(__fsL103024){
if(view==="tools"&&toolSel==="calc"&&!__fsL103024.typing&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.metaKey&&!__fsL103024.e.altKey){
  __fsL103024.ck=({"*":"×","/":"÷","-":"−","+":"+","%":"%",".":".","Enter":"=","=":"=","Backspace":"⌫"}[__fsL103024.e.key]);
  if(/^[0-9]$/.test(__fsL103024.e.key))__fsL103024.ck=__fsL103024.e.key;
  if(__fsL103024.ck){__fsL103024.e.preventDefault();calcPress(__fsL103024.ck);return {__r:1,v:undefined};}}
__fsL103024.npCode=(__fsL103024.e.code||"");__fsL103024.npDigit=(/^Numpad[0-9]$/.test(__fsL103024.npCode)?__fsL103024.npCode.slice(6):null);
__fsL103024.npKey=(__fsL103024.npDigit!==null?__fsL103024.npDigit:{"NumpadAdd":"+","NumpadSubtract":"-","NumpadMultiply":"*","NumpadDivide":"/","NumpadDecimal":".","NumpadEnter":"Enter"}[__fsL103024.npCode]);
}
function __fsc103060(__fsL103024){
if(__fsL103024.npKey&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.altKey&&!__fsL103024.e.metaKey){var __fso103032=__fsc103030(__fsL103024);if(!__fso103032)__fso103032=__fsc103031(__fsL103024);if(__fso103032&&(__fso103032.__r||__fso103032.__b||__fso103032.__c))return __fso103032;}
}
function __fsc103061(__fsL103024){
if(/^F([1-9]|10)$/.test(__fsL103024.e.key)&&!__fsL103024.e.ctrlKey&&!__fsL103024.e.altKey&&!__fsL103024.e.metaKey){var __fso103035=__fsc103033(__fsL103024);if(!__fso103035)__fso103035=__fsc103034(__fsL103024);if(__fso103035&&(__fso103035.__r||__fso103035.__b||__fso103035.__c))return __fso103035;}
}
function __fsc103062(__fsL103024){
if(__fsL103024.e.ctrlKey&&!__fsL103024.e.altKey&&!__fsL103024.e.metaKey&&(/^[a-z0-9]$/i.test(__fsL103024.e.key))){var __fso103053=__fsc103051(__fsL103024);if(!__fso103053)__fso103053=__fsc103052(__fsL103024);if(__fso103053&&(__fso103053.__r||__fso103053.__b||__fso103053.__c))return __fso103053;}
}
function __fsc103063(__fsL103024){
if(__fsL103024.modalOpen&&document.getElementById("co-received")){var __fso103056=__fsc103054(__fsL103024);if(!__fso103056)__fso103056=__fsc103055(__fsL103024);if(__fso103056&&(__fso103056.__r||__fso103056.__b||__fso103056.__c))return __fso103056;}
}
document.addEventListener("keydown",function (e){var __fsL103024={__this:this,__args:arguments};__fsL103024.e=e;var __hs=[__fsc103057,__fsc103058,__fsc103059,__fsc103060,__fsc103061,__fsc103062,__fsc103063];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103024);if(__o&&__o.__r)return __o.v}});
/* 帧率检测：跑不动自动降特效，保最低配置不卡顿 */
setTimeout(function(){
 if(document.hidden||!window.requestAnimationFrame)return;
 var frames=0,start=performance.now();
 function probeFps(now){
  frames++;
  if(now-start<1200){requestAnimationFrame(probeFps);return}
  if(frames<30&&S.theme.perfMode!=="full"){
   window._fpsLow=true;applyTheme();
   log("流畅模式","检测到帧率低，已自动关动态毛玻璃降特效");save()}}
 requestAnimationFrame(probeFps)},1800);
window.addEventListener("hashchange",function(){
 if(location.hash==="#join"){view="join";render()}
 else if(location.hash==="#apply"&&view!=="apply"){view="apply";applyDoneId="";render()}});
/* 磁贴拖动移动组合排列：模块磁贴 + 快捷按键磁贴 */
var _dragTile=null,_dragBtn=false;
function dragCard(e){return e.target.closest&&e.target.closest("[data-tile],[data-btile],[data-decor-comp]")}
document.addEventListener("dragstart",function(e){
 if(storeLocked()){e.preventDefault();return}
 var card=dragCard(e);
 if(!card)return;
 _dragBtn=card.hasAttribute("data-btile");
 _dragTile=card.hasAttribute("data-decor-comp")
  ?"decor:"+card.getAttribute("data-decor-comp")
  :_dragBtn?card.getAttribute("data-btile"):card.getAttribute("data-tile");
 card.classList.add("dragging");
 try{e.dataTransfer.effectAllowed="move";
  e.dataTransfer.setData("text/plain",_dragTile)}catch(err){}});
document.addEventListener("dragover",function(e){
 if(!_dragTile)return;
 var card=dragCard(e);
 if(!card)return;
 if(String(_dragTile).indexOf("decor:")===0){
  if(!card.hasAttribute("data-decor-comp"))return}
 else if(card.hasAttribute("data-btile")!==_dragBtn
  ||card.hasAttribute("data-decor-comp"))return;
 e.preventDefault();
  $$("[data-tile],[data-btile],[data-decor-comp]").forEach(function(c){
  var k=c.hasAttribute("data-decor-comp")?"decor:"+c.getAttribute("data-decor-comp")
   :c.hasAttribute("data-btile")?c.getAttribute("data-btile"):c.getAttribute("data-tile");
  c.classList.toggle("drag-over",c===card&&k!==_dragTile)});
 if(String(_dragTile).indexOf("decor:")===0&&view==="miniapp"){
  var _ord=decorCurComps(ensureMiniDecor()).slice();
  var _from=_ord.findIndex(function(c){return c.id===String(_dragTile).slice(6)});
  var _to=_ord.findIndex(function(c){return c.id===card.getAttribute("data-decor-comp")});
  if(_from>=0&&_to>=0&&_from!==_to){
   var _mv2=_ord.splice(_from,1)[0];_ord.splice(_to,0,_mv2);
   window._miniLiveComps=_ord;miniPhoneRefresh()}}});
document.addEventListener("drop",function(e){
 if(!_dragTile)return;
 var card=dragCard(e);
 if(!card)return;
 if(String(_dragTile).indexOf("decor:")===0){
  if(!card.hasAttribute("data-decor-comp"))return;
  e.preventDefault();
  readMiniDecor();
  var dord=decorCurComps(ensureMiniDecor());
  var dfrom=dord.findIndex(function(c){return c.id===String(_dragTile).slice(6)});
  var dto=dord.findIndex(function(c){return c.id===card.getAttribute("data-decor-comp")});
  if(dfrom>=0&&dto>=0&&dfrom!==dto){
   var _mv3=dord.splice(dfrom,1)[0];dord.splice(dto,0,_mv3);save();
   scheduleMiniAutoPublish()}
  window._miniLiveComps=null;_dragTile=null;render();return}
 if(card.hasAttribute("data-btile")!==_dragBtn
  ||card.hasAttribute("data-decor-comp"))return;
 e.preventDefault();
 var target=_dragBtn?card.getAttribute("data-btile"):card.getAttribute("data-tile");
 var layout=_dragBtn?S.buttonLayout:S.moduleLayout;
 if(target!==_dragTile&&layout){
  var ord=layout.order;
  var from=ord.indexOf(_dragTile),to=ord.indexOf(target);
  if(from>=0&&to>=0){ord.splice(from,1);ord.splice(to,0,_dragTile);save()}}
 _dragTile=null;render()});
document.addEventListener("dragend",function(){
 _dragTile=null;window._miniLiveComps=null;
 if(view==="miniapp")miniPhoneRefresh();
 $$("[data-tile],[data-btile],[data-decor-comp]").forEach(function(c){
  c.classList.remove("dragging","drag-over")})});
/* 自动日结定时检查 + 桌台计时动态刷新（动态关了不刷，省电） */
ensureDayClose();
setInterval(checkAutoDayClose,30000);
setInterval(checkBackupMailSchedule,60000);
setTimeout(checkBackupMailSchedule,5000);
setInterval(checkCleanupSchedule,3600000);
setTimeout(checkCleanupSchedule,6000);
setTimeout(checkAutoDayClose,1500);
setInterval(function(){
 if(S.theme.dynFx===false||document.hidden)return;
 if(view!=="biz"||curTable)return;
 $$(".tbl-time[data-opened]").forEach(function(el){
  el.textContent="已用 "+elapsedText(el.getAttribute("data-opened"))})},30000);
/* 预订到提醒时段（提前 2 小时）自动刷新桌台：空闲桌亮起预订提醒，不用手动刷新；
   已开台的桌不带预订灵动岛，来人了就取消 */
var _reserveDueSig=null;
setInterval(function(){
 if(document.hidden)return;
 var sig=resOfDay(localToday()).filter(reserveDue)
  .map(function(r){return r.id}).join(",");
 if(_reserveDueSig===null){_reserveDueSig=sig;return}
 if(sig===_reserveDueSig)return;
 if($("#mask").classList.contains("show"))return;
 _reserveDueSig=sig;
 if(view==="biz"&&!curTable)render()},30000);
/* ================= 通讯中心：连锁店群聊私聊 / 头衔资料 / 分组建群 / 管理员 /
   集团消息 / 任务 / 已读未读 / @人 / 公告置顶 / 文件 / 考勤 / 审批 / 排班 /
   紧急呼叫 / 语音视频通话 ================= */
var cxTab="chat",cxConv="",cxQ="",cxMemMedia={},cxCall=null,cxRec=null;
var CX_COLORS=["#a97c3f","#8a5a2b","#5b7553","#3f5f7a","#7a4a63","#9a4a2f","#4a6b6b","#6b5b95"];
function cxStores(){return (S.storeAccounts||[]).map(function(x){return x.storeName})}
function cxSeedPeople(){
 var gname=(S.groups&&S.groups[0]&&S.groups[0].name)||"餐饮集团";
 var people=[{id:"me",name:"罗夏",nick:"罗夏",store:gname+"总部",dept:"集团总部",title:"集团总经理",
   phone:"",sign:"集团大小事，群里说。",avatar:"",color:"#141519",online:true,admin:true}];
 var roles=[["店长","门店管理"],["前厅主管","前厅"],["后厨主管","后厨"],["收银员","前厅"],["服务员","前厅"],["厨师","后厨"]];
 var names=[["李建国","王小梅","张大厨","刘芳","陈强","赵磊"],["周敏","吴刚","郑师傅","孙丽","钱进","冯雪"],["何勇","褚兰","卫东","蒋欣","沈括","韩梅"]];
 var signs=["把服务做到客人心里","出品稳定是底线","有事直接@我","今日事今日毕","微笑服务每一天","后厨卫生第一"];
 cxStores().forEach(function(st,si){
  roles.forEach(function(r,ri){
   people.push({id:"p"+si+"_"+ri,name:(names[si]&&names[si][ri])||("员工"+(si+1)+"-"+(ri+1)),
    nick:"",store:st,dept:r[1],title:r[0],phone:"13"+(si+8)+"0000"+(1000+si*100+ri*7),
    sign:signs[ri],avatar:"",color:CX_COLORS[(si*3+ri)%CX_COLORS.length],
    online:ri<4,admin:ri===0})})});
 people.push({id:"hq1",name:"王总",nick:"王总",store:gname+"总部",dept:"集团总部",title:"运营总监",
  phone:"13800002222",sign:"盯数据，抓执行。",avatar:"",color:"#8a5a2b",online:true,admin:true});
 people.push({id:"hq2",name:"林财务",nick:"小林",store:gname+"总部",dept:"财务部",title:"财务主管",
  phone:"13900005555",sign:"对账找我，月底别拖。",avatar:"",color:"#3f5f7a",online:true,admin:false});
 people.push({id:"hq3",name:"高采购",nick:"老高",store:gname+"总部",dept:"供应链部",title:"采购经理",
  phone:"13700006666",sign:"中央厨房配送我负责。",avatar:"",color:"#5b7553",online:false,admin:false});
 return people}
