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
