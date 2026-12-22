/* split-deep2: modules/collaboration/24-comm-supply.js 第774-1549行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
document.addEventListener("change",function(e){
 if(e.target.id&&e.target.id.indexOf("tb-")===0)tbPreviewRefresh();
 var ga=e.target.getAttribute&&e.target.getAttribute.bind(e.target);
 var tblLayoutNum=ga&&ga("data-tbl-layout-num");
 if(tblLayoutNum==="cols"||tblLayoutNum==="rows"){
  if(!S.theme.tableLayout)S.theme.tableLayout={};
  S.theme.tableLayout[tblLayoutNum]=Math.max(0,Math.min(20,
   parseInt(e.target.value,10)||0));
  save();render();toast("桌台卡排列已保存");return}
 var resTblLayoutNum=ga&&ga("data-res-tbl-layout-num");
 if(resTblLayoutNum==="cols"||resTblLayoutNum==="rows"){
  reserveTableCfg().layout[resTblLayoutNum]=Math.max(0,Math.min(20,
   parseInt(e.target.value,10)||0));
  save();render();toast("预订桌台卡排列已保存");return}

 var gMeta=ga&&ga("data-grp-meta");
 if(gMeta){if(!currentGroup()){toast("先登录集团账号");render();return}
  var mx=(S.storeAccounts||[]).filter(function(x){return x.id===ga("data-id")})[0];if(!mx)return;
  var mm=grpMeta(mx);mm[gMeta]=gMeta==="area"?(+e.target.value||0):e.target.value;
  if(gMeta==="control"){
   if(mm.control==="强管控")mm.locks={menu:true,price:true,member:true,activity:true,cashier:true,stock:true};
   else if(mm.control==="弱管控")mm.locks={menu:false,price:true,member:false,activity:false,cashier:false,stock:false};
   else mm.locks={menu:true,price:true,member:true,activity:false,cashier:false,stock:false}}
  log("集团组织",mx.storeName+" "+gMeta+" → "+mm[gMeta]);save();render();
  toast(mx.storeName+" 已更新");return}
 var gLock=ga&&ga("data-grp-lock");
 if(gLock){if(!currentGroup()){toast("先登录集团账号");render();return}
  var lx=(S.storeAccounts||[]).filter(function(x){return x.id===ga("data-id")})[0];if(!lx)return;
  grpMeta(lx).locks[gLock]=e.target.checked;save();render();
  toast(lx.storeName+" 锁定已更新");return}
 var gToggle=ga&&ga("data-grp-sync-toggle");
 if(gToggle){var gt0=currentGroup();
  if(!gt0){toast("先登录集团账号");render();return}
  if(!gt0.sync)gt0.sync={};gt0.sync[gToggle]=e.target.checked;
  log("集团统一设置",grpSyncLabel(gToggle)+(e.target.checked?"开启":"关闭")
   +" · 适用 "+grpSyncSel(grpCtx(),gToggle).length+" 家门店");
  save();render();
  toast(grpSyncLabel(gToggle)+(e.target.checked?"已开启":"已关闭"));return}
 var gStore=ga&&ga("data-grp-sync-store");
 if(gStore){var gs1=currentGroup();
  if(!gs1){toast("先登录集团账号");render();return}
  if(!gs1.syncStores)gs1.syncStores={};
  var cur1=grpSyncSel(grpCtx(),gStore);
  if(e.target.checked){if(cur1.indexOf(e.target.value)<0)cur1.push(e.target.value)}
  else cur1=cur1.filter(function(x){return x!==e.target.value});
  gs1.syncStores[gStore]=cur1;
  log("集团统一设置勾选门店",grpSyncLabel(gStore)+" 已勾选 "+cur1.length+" 家");
  save();render();
  toast(grpSyncLabel(gStore)+"适用门店已勾选 "+cur1.length+" 家");return}
 var gItem=ga&&ga("data-grp-item-store");
 if(gItem){var gi1=currentGroup();
  if(!gi1){toast("先登录集团账号");render();return}
  var it1=grpItemByKind(gItem,ga("data-id"));if(!it1)return;
  var cur2=grpItemSel(grpCtx(),it1);
  if(e.target.checked){if(cur2.indexOf(e.target.value)<0)cur2.push(e.target.value)}
  else cur2=cur2.filter(function(x){return x!==e.target.value});
  it1.storeIds=cur2;
  log("统一活动勾选门店",grpItemLabel(gItem,it1)+" 已勾选 "+cur2.length+" 家");
  save();render();
  toast(grpItemLabel(gItem,it1)+"适用门店已勾选 "+cur2.length+" 家");return}
 var rpEl=e.target.getAttribute&&e.target.getAttribute("data-role-perm");
 if(rpEl){if(!canManagePeople()){toast("没有人员管理权限");render();return}var rr=roleById(rpEl);
  if(rr){rr.perms[e.target.getAttribute("data-k")]=e.target.checked;
   staffRolesEnsure();save();
   toast(rr.name+" 权限已更新")}return}
 var gRole=ga&&ga("data-grp-person-role");
 if(gRole){if(!canManagePeople()){toast("没有人员管理权限");render();return}var pp2=cxEnsure().people.filter(function(x){return x.id===gRole})[0];
  if(pp2){pp2.roleId=e.target.value;save();render();
   var br=roleById(pp2.roleId);
   toast(pp2.name+" 已绑角色「"+(br?br.name:"按职位")+"」")}return}
 var gAdmin=ga&&ga("data-grp-person-admin");
 if(gAdmin){var ga0=currentGroup();
  if(!ga0){toast("先登录集团账号");render();return}
  var pp0=cxEnsure().people.filter(function(x){return x.id===gAdmin})[0];
  if(pp0&&pp0.id!=="me"){pp0.admin=e.target.checked;
   log("集团人员设置",pp0.name+(pp0.admin?" 设为管理员":" 取消管理员"));
   save();render();
   toast(pp0.name+(pp0.admin?"已设为管理员":"已取消管理员"))}return}
 var rLim=ga&&ga("data-role-limit");
 if(rLim){if(!canManagePeople()){toast("没有人员管理权限");render();return}
  var rr2=roleById(rLim);
  if(rr2){rr2.limits=rr2.limits||{};var lk=e.target.getAttribute("data-k");
   var lv=limNum(e.target.value);
   if(lv==null)delete rr2.limits[lk];
   else if(lk==="discMin"&&(lv<1||lv>100)){toast("最低折扣填1-100，如80=最低8折");render();return}
   else if(lv<0){toast("上限不能为负");render();return}
   else rr2.limits[lk]=lv;
   save();toast(rr2.name+" 折扣·抹零权限已更新")}return}
 var gPass=ga&&ga("data-grp-person-pass");
 if(gPass){if(!canManagePeople()){toast("没有人员管理权限");render();return}
  var ppw=cxEnsure().people.filter(function(x){return x.id===gPass})[0];
  var newPw=e.target.value||"";
  if(ppw&&newPw){if(newPw.length<6){toast("登录密码至少6位");render();return}
   ppw.passHash=personPassHash(ppw.id,newPw);
   log("集团人员设置",ppw.name+" 登录密码已重设");
   save();render();toast(ppw.name+" 登录密码已设好")}return}
 var gTable=ga&&ga("data-grp-person-table");
 if(gTable){if(!canManagePeople()){toast("没有人员管理权限");render();return}
  var ppT=cxEnsure().people.filter(function(x){return x.id===gTable})[0];
  if(ppT&&!currentGroup()&&ppT.store&&ppT.store!==
   ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
   toast("只能管本店人员");render();return}
  if(ppT){var curT=Array.isArray(ppT.waiterTables)?ppT.waiterTables.slice():[];
   if(e.target.checked){if(curT.indexOf(e.target.value)<0)curT.push(e.target.value)}
   else curT=curT.filter(function(x){return x!==e.target.value});
   ppT.waiterTables=curT;
   log("集团人员设置",ppT.name+" 负责桌台 → "+(curT.join("、")||"不限"));
   save();render();toast(ppT.name+" 负责桌台："+(curT.join("、")||"不限（空=不限）"))}return}
 var gField=ga&&ga("data-grp-person-field");
 if(gField){if(!canManagePeople()){toast("没有人员管理权限");render();return}
  var pp1=cxEnsure().people.filter(function(x){return x.id===ga("data-id")})[0];
  if(pp1&&!currentGroup()&&pp1.store&&pp1.store!==
   ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
   toast("只能管本店人员");render();return}
  if(pp1){
   if(["discMin","discAmt","roundAmt"].indexOf(gField)>=0){
    var nv=limNum(e.target.value);
    if(nv==null)delete pp1[gField];
    else if(gField==="discMin"&&(nv<1||nv>100)){toast("最低折扣填1-100，如80=最低8折");render();return}
    else if(nv<0){toast("上限不能为负");render();return}
    else pp1[gField]=nv}
   else if(gField==="empNo"){
    var en=e.target.value.trim();
    if(!en){toast("工号不能为空");render();return}
    if(cxEnsure().people.some(function(x){return x.id!==pp1.id&&String(x.empNo)===en})){
     toast("工号 "+en+" 已有人在用，换一个工号");render();return}
    pp1.empNo=en}
   else if(gField==="phone"){
    var ph=e.target.value.trim();
    if(ph&&!/^[0-9+\- ]{7,20}$/.test(ph)){toast("手机号不对，填7-20位号码");render();return}
    if(ph&&cxEnsure().people.some(function(x){return x.id!==pp1.id&&x.phone===ph})){
     toast("这个手机号已经有人员在用，换一个号码");render();return}
    pp1.phone=ph}
   else if(gField==="kdsPin"){
    var _pinV=e.target.value.trim();
    if(_pinV==="清空")kdsPinSetFor(pp1,"");
    else if(_pinV&&!kdsPinSetFor(pp1,_pinV)){toast("KDS划单密码至少4位，没保存");render();return}
    else{render();return}}
   else if(gField==="waiterAreasText"){
    pp1.waiterAreas=e.target.value.split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean)}
   else if(gField==="waiterTablesText"){
    pp1.waiterTables=e.target.value.split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean)}
   else pp1[gField]=e.target.value.trim();
   log("集团人员设置",pp1.name+" "+gField+" → "+(gField==="kdsPin"?(pp1.kdsPinSet?"已设":"已清空"):gField==="waiterAreasText"?(pp1.waiterAreas.join("、")||"全店"):gField==="waiterTablesText"?((pp1.waiterTables||[]).join("、")||"不限"):pp1[gField]==null?"不限":pp1[gField]));
   save();render();toast(pp1.name+" 已更新")}return}
 if(e.target.getAttribute&&e.target.getAttribute("data-member-level")){
  var mlm=memberById(e.target.getAttribute("data-member-level"));
  if(mlm){memberLedger(mlm,"等级调整",0,0,mlm.level+" → "+e.target.value);
   mlm.level=e.target.value;save();toast(mlm.name+" 已改为"+mlm.level);render()}}
 if(e.target.id==="co-member-coupon"||(e.target.classList&&e.target.classList.contains("co-member-coupon-check")))coRecalc();
 if(e.target.id==="tool-ip-printer"){ipSelId=e.target.value;render()}
 var ifm=e.target.id&&e.target.id.match(/^([a-z]+)-iface$/);
 if(ifm&&DEV_IFACES[ifm[1]]){var snap=snapForm();
  ensureDevices()[ifm[1]].iface=e.target.value;save();render();restoreForm(snap)}
 if(e.target.id==="qr-type"){var qt=$("#qr-text");if(qt)qrGen.text=qt.value;
  qrGen.type=e.target.value;qrGen.done="";render()}
 if(e.target.id==="bar-copies"||e.target.id==="bar-size"){
  barReadInputs();if(barPrintMode)render()}
 if(e.target.id==="bar-type"){var bc=$("#bar-code");if(bc)barGen.code=bc.value;
  barGen.type=e.target.value;barGen.done="";
  if(barGen.type==="code39"&&/^\d{12,13}$/.test(barGen.code))barGen.code="SKU-001";
  if(barGen.type==="ean13"&&!/^\d+$/.test(barGen.code))barGen.code="690123456789";
  render()}
 if(e.target.id==="sms-tpl"){var tplMap={
   "活动通知":"{姓名} {店名} 会员活动：双倍积分、充500送50",
   "生日祝福":"{姓名} {店名} 生日券已到账，报手机号使用",
   "储值提醒":"{姓名} {店名} 储值余额{余额}，充500送50",
   "积分提醒":"{姓名} {店名} 积分{积分}，报手机号使用",
   "自定义":""};
  var stx=$("#sms-text");if(stx&&tplMap[e.target.value]!=null)stx.value=tplMap[e.target.value]}
 if(e.target.id==="stk2-sale-file"&&e.target.files[0]){
  var _sf=e.target.files[0];
  var _done=function(text){
   var ta=document.getElementById("s2-sale-text");
   if(ta)ta.value=text;toast("销售文件已读入，点导入并扣减")};
  if(/\.xlsx$/i.test(_sf.name)&&window.XLSX){
   _sf.arrayBuffer().then(function(buf){
    var wb=XLSX.read(buf,{type:"array"});
    var ws=wb.Sheets[wb.SheetNames[0]];
    var rows=XLSX.utils.sheet_to_csv(ws);_done(rows)})}
  else _sf.text().then(_done);
  e.target.value="";return}
 if(e.target.id==="stk2-mall-img-file"&&e.target.files[0]){
  var _mf=e.target.files[0];
  if(_mf.size>1024*1024){toast("图片超过1024KB");e.target.value="";return}
  var _mr=new FileReader();
  _mr.onload=function(){window._stk2MallImg=_mr.result;
   var pv=document.getElementById("s2-mall-img-prev");
   if(pv)pv.innerHTML='<img src="'+_mr.result+'" style="max-width:260px;border-radius:10px">'};
  _mr.readAsDataURL(_mf);e.target.value="";return}
 if(e.target.id==="mini2-bg-file"&&e.target.files[0]){
  var _bf=e.target.files[0];
  if(_bf.size>1024*1024){toast("背景图超过1024KB");e.target.value="";return}
  if(!/image\/(jpeg|png)/.test(_bf.type)){toast("背景图要jpg/png");e.target.value="";return}
  var _br=new FileReader();
  _br.onload=function(){window._mini2Bg=_br.result;
   mini2Ensure();var t=S.mini2.cfg.transfer||(S.mini2.cfg.transfer={});
   t.bgImg=_br.result;save();render();
   var c=document.getElementById("mini2Card");
   if(c)c.scrollIntoView({block:"start"})};
  _br.readAsDataURL(_bf);e.target.value="";return}
 if((e.target.id==="mini2-img-file"||e.target.id==="mini2-logo-file")&&e.target.files[0]){
  var _imf=e.target.files[0],_isLogo=e.target.id==="mini2-logo-file";
  if(_imf.size>1024*1024){toast("图片超过1024KB");e.target.value="";return}
  var _imr=new FileReader();
  _imr.onload=function(){
   if(_isLogo){window._mini2Logo=_imr.result;
    mini2Ensure().decor.logo=_imr.result;save();render()}
   else{window._mini2Img=_imr.result;toast("图片已选，点保存设置")}};
  _imr.readAsDataURL(_imf);e.target.value="";return}
 if((e.target.id==="member-import-file"||e.target.id==="dish-import-file"
   ||e.target.id==="stock-import-file"||e.target.id==="stock-import-file2"||e.target.id==="member-coupon-file"
   ||e.target.id==="coupon-phones-file")&&e.target.files[0]){
  if(e.target.id==="coupon-phones-file"){
   var _ct=document.getElementById("cimp-tpl");
   window._couponImpTplId=_ct?_ct.value:"";
   if(!window._couponImpTplId){toast("先选已有优惠券");e.target.value="";return}}
  impReadFile(e.target.files[0],
   e.target.id==="member-import-file"?"member"
   :e.target.id==="dish-import-file"?"dish"
   :e.target.id==="member-coupon-file"?"memberCoupon"
   :e.target.id==="coupon-phones-file"?"couponPhones":"stock");
  e.target.value=""}
 if(e.target.id==="w-table"){
  waiterTable=e.target.value;
  waiterName=($("#w-name")||{}).value||waiterName;
  var wt2=tableById(waiterTable);
  waiterMemberId=wt2?(wt2.memberId||""):"";memQ.waiter="";render()}
 if(e.target.getAttribute&&e.target.getAttribute("data-printer-fault")){
  var fp=S.printers.filter(function(x){return x.id===e.target.getAttribute("data-printer-fault")})[0];
  if(fp){fp.fault=e.target.value;fp.on=fp.fault!=="离线";
   log("打印机状态",fp.name+" → "+fp.fault);
   if(fp.fault==="正常"){
    var waiting=S.printQueue.filter(function(j){return j.status==="failed"&&j.printerId===fp.id});
    waiting.forEach(function(j){processPrintJob(j,false)});
    toast(fp.name+" 已恢复"+(waiting.length?"，自动补打 "+waiting.length+" 单":""))}
   else{announce("print","打印故障，"+fp.name+fp.fault+"，请及时处理");
    toast(fp.name+"："+fp.fault)}
   render()}}
 var sndUp=e.target.getAttribute&&e.target.getAttribute("data-sound-upload");
 if(sndUp&&e.target.files[0]){
  var sf=e.target.files[0];
  if(sf.size>1500000){toast("音频太大了，选 1.5MB 以内的");return}
  var sr=new FileReader();
  sr.onload=function(){
   var cfg=clickSoundCfg();
   if(!cfg.custom)cfg.custom={};
   cfg.custom[sndUp]={name:sf.name,data:sr.result};
   save();render();
   toast("音频已上传保存，点试听听一下");
   playClickSound(sndUp)};
  sr.readAsDataURL(sf)}
 if(e.target.id==="lp-avatar"&&e.target.files[0]){
  readImageScaled(e.target.files[0],256,function(v){
   var pr=loginProfile();if(!pr)return;
   pr.avatar=v;lpPreviewRefresh();renderLoginChip();save();
   toast("头像已设置")})}
 if(["lp-font","lp-fx","lp-color","lp-size"].indexOf(e.target.id)>=0)
  lpPreviewRefresh();
 if(e.target.id==="th-bgimg"&&e.target.files[0]){
  readImageScaled(e.target.files[0],1280,function(v){S.theme.bgImage=v;S.theme.wallpaper="";applyTheme();render();toast("背景图片已设置并保存")})}
 if(e.target.id==="ba-import"&&e.target.files[0]){
  var _baf=e.target.files[0],_bar=new FileReader();
  _bar.onload=function(){try{
    var _obj=JSON.parse(String(_bar.result||""));
    var _arch=_obj&&_obj.archive?_obj.archive:_obj;
    if(!_arch||!_arch.params)throw new Error("bad");
    _arch.id=uid("ba");_arch.params=baSanitize(_arch.params);
    _arch.hash=baHash(baStable(_arch.params));
    brandArchiveEnsure().unshift(_arch); /* 归档不限份数 */
    save();render();toast("归档已导入："+(_arch.brandName||"品牌"));
   }catch(_e){toast("导入失败：不是定制品牌归档文件")}};
  _bar.readAsText(_baf)}
 if(e.target.id==="sys-brand-hq-qr"&&e.target.files[0]){
  if(brandLocked()){toast("已锁定，管理员登录后才能改");return}
  readImageScaled(e.target.files[0],730,function(v){
   if(!safeQr(v)){toast("这张图读不了，换 PNG/JPG 二维码图再试");return}
   ensureHqContact();S.sysBrand.hqQr=v;save();render();
   toast("总部二维码已更新，请用微信扫一遍确认能加好友")})}
 if(e.target.id==="brand-logo"&&e.target.files[0]){
  readImageScaled(e.target.files[0],512,function(v){
   S.store.logo=v;save();render();toast("店标已设置")})}
 if((e.target.id==="rp-logo"||e.target.id==="rp-qr")&&e.target.files[0]){
  var isLogo=e.target.id==="rp-logo";
  readImageScaled(e.target.files[0],512,function(v){
   if(isLogo)S.store.logo=v;else S.store.qr=v;
   render();toast(isLogo?"Logo 已设置":"二维码已设置")})}
 if(e.target.id==="de-img"&&e.target.files[0]){
  readImageScaled(e.target.files[0],640,function(v){window._deImg=v;
   var pv2=document.getElementById("de-img-preview");
   if(pv2){pv2.src=v;pv2.style.display=""}toast("菜品图片已选")})}
 if(e.target.classList&&e.target.classList.contains("tp-r-img-file")
  &&e.target.files[0]){
  var tpRowEl=e.target.closest(".tp-row");
  readImageScaled(e.target.files[0],640,function(v){
   if(!tpRowEl)return;
   tpRowEl.querySelector(".tp-r-img").value=v;
   tpRowEl.querySelector(".tp-r-img-url").value="";
   var tpPv=tpRowEl.querySelector(".tp-r-preview");
   if(tpPv){tpPv.src=v;tpPv.style.display=""}
   toast("预设临时菜图片已选")})}
 if(e.target.id==="td-img"&&e.target.files[0]){
  readImageScaled(e.target.files[0],640,function(v){window._tdImg=v;
   var pv=document.getElementById("td-img-preview");
   if(pv){pv.src=v;pv.style.display=""}toast("临时菜图片已选")})}
 if(e.target.id==="md-logo"&&e.target.files[0]){
  readImageScaled(e.target.files[0],512,function(v){
   readMiniDecor();ensureMiniDecor().logo=v;save();render();
   scheduleMiniAutoPublish();toast("小程序 店标 已上传，自动发布中")})}
 if(e.target.id==="md-bg"&&e.target.files[0]){
  readImageScaled(e.target.files[0],900,function(v){
   readMiniDecor();ensureMiniDecor().bgImg=v;save();render();
   decorStay();scheduleMiniAutoPublish();
   toast("首页背景图已上传，自动发布中")})}
 if(e.target.id==="md-page-bg"&&e.target.files[0]){
  readImageScaled(e.target.files[0],900,function(v){
   readMiniDecor();var pg=decorCurPage(ensureMiniDecor());
   if(pg)pg.bgImg=v;save();render();decorStay();
   scheduleMiniAutoPublish();toast("当前页背景图已上传，自动发布中")})}
 if(e.target.id==="md-popup-img"&&e.target.files[0]){
  readImageScaled(e.target.files[0],900,function(v){
   readMiniDecor();var d=ensureMiniDecor();
   d.style=decorStyleNorm(d.style);d.style.popup.img=v;
   d.style.popup.on=true;window._miniPopupHide=false;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("弹窗图片已上传，自动发布中")})}
 if((e.target.id==="md-float-img"||e.target.id==="md-float-img2")&&e.target.files[0]){
  readImageScaled(e.target.files[0],600,function(v){
   readMiniDecor();var d=ensureMiniDecor();
   d.style=decorStyleNorm(d.style);d.style.floatBtn.img=v;
   d.style.floatBtn.on=true;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("悬浮按钮图片已上传，自动发布中")})}
 if(e.target.id==="md-comp-img"&&e.target.files[0]){
  readImageScaled(e.target.files[0],800,function(v){
   readMiniDecor();var c=decorSelComp();if(c)c.img=v;
   save();render();decorStay();
   scheduleMiniAutoPublish();toast("组件图片已上传，自动发布中")})}
 if(e.target.id==="pay-recon-file"&&e.target.files[0]){
  var _prf=new FileReader();
  _prf.onload=function(){var _r=payReconcileCsv(String(_prf.result||""));
   if(!_r.ok){toast("对账没跑成："+_r.error);return}
   render();toast("平台对账完成：账单 "+_r.total+" 笔，对上 "+_r.matched
    +" 笔，差异 "+_r.diffCount+" 笔"+(_r.diffCount?"，看差异清单":""))};
  _prf.readAsText(e.target.files[0]);e.target.value=""}
 if(e.target.id==="decor-import-file"&&e.target.files[0]){
  var _fr=new FileReader();
  _fr.onload=function(){try{
    var cfg=JSON.parse(_fr.result);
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
  _fr.readAsText(e.target.files[0]);e.target.value=""}
 if(e.target.id==="decor-qr-file"&&e.target.files[0]){
  var _qf=e.target.files[0];
  if(typeof BarcodeDetector==="undefined"){
   toast("这台电脑不支持识别二维码图片，粘贴链接识别");e.target.value=""}
  else createImageBitmap(_qf).then(function(bmp){
   return new BarcodeDetector({formats:["qr_code"]}).detect(bmp)})
  .then(function(codes){
   var txt=codes&&codes[0]&&codes[0].rawValue||"";
   if(/^https?:\/\//i.test(txt))decorCopyFromLink(txt.trim());
   else toast("二维码里不是链接，识别不了版式")})
  .catch(function(){toast("二维码识别失败，换清晰图片或粘贴链接")});
  e.target.value=""}
 if(e.target.id==="bk-slice-price"||e.target.id==="bk-slice-weight")
  bakerySliceTotal();
 if(e.target.id==="md-theme"){readMiniDecor();
  ensureMiniDecor().theme=e.target.value;save();render()}
 if((e.target.id==="backup-file"||e.target.id==="backup-file-login")&&e.target.files[0]){
  if(e.target.files[0].size>200*1024*1024){toast("备份文件超过200MB，已拦截导入");e.target.value="";return}
  var r2=new FileReader();r2.onload=function(){try{
    var parsed=JSON.parse(r2.result);
    var data=parsed&&parsed.data&&parsed.backupType?parsed.data:parsed;
    if(!data||!data.store||!Array.isArray(data.tables)||!Array.isArray(data.dishes))
     throw new Error("bad backup");
    window._pendingImport=parsed;
    var _needPw=(S.storeAccounts||[]).some(function(a){return a.passHash&&a.passHash!=="server-verified"});
    var _ckSt=backupChecksumState(parsed);
    if(_ckSt==="bad"){toast("备份文件校验失败：文件被改过或已损坏，已拒绝导入，本机数据没动");return}
    var _imgN=parsed.images?Object.keys(parsed.images).length:0;
    showModal("<h2>导入备份恢复全部信息？</h2>"
     +"<p>备份里的店：<b>"+esc(data.store.name||"未命名")+"</b></p>"
     +'<div style="padding:4px 0 4px 18px;line-height:1.9">'
     +"菜品 "+data.dishes.length+" 道 · 桌台 "+data.tables.length+" 桌 · 账单 "+(data.bills||[]).length+" 单<br>"
     +"门店账号 "+(data.storeAccounts||[]).length+" 个（商户ID、账号恢复，密码不进备份）<br>"
     +'<span id="backup-no-member-warn" style="color:#c93b32;font-weight:900">会员不支持恢复：JSON备份不含会员名单、手机号、余额、积分和储值流水，导入恢复 0 人；这台电脑现有会员 '+(S.members||[]).length+' 人原样保留，余额积分不动。新电脑导入后会员为空，必须另行导入会员。</span><br>'
     +"图片：备份带 "+_imgN+" 张"+(parsed.missingImages?"，导出时已有 "+parsed.missingImages+" 张缺失没带上，导入后这些图会缺":"")+"<br>"
     +(_ckSt==="ok"?"文件校验：完整性校验通过":"文件校验：这是旧备份，没有校验和，无法确认没被改过")+"</div>"
     +'<p class="muted">确认后覆盖这台电脑现在的其他信息（会员除外）。新电脑导入后会员为空，要在会员模块另行导入。备份不含登录密码，导入后沿用本机现有账号密码；新电脑首次导入后首次登录自设密码。再到打印和设备里逐个测试打印机、电子秤、扫码枪。</p>'
     +'<label class="switch"><input type="checkbox" id="backup-import-nomember"> 我知道这份JSON备份不恢复会员（恢复0人），本机会员保留、新电脑需另行导入会员</label>'
     +(_ckSt==="missing"?'<label class="switch"><input type="checkbox" id="backup-import-nock"> 我知道这份旧备份没法校验完整性，仍要导入</label>':"")
     +(_needPw?'<label class="f"><span>验证本机商户登录密码（防未授权覆盖）</span><input id="backup-import-pw" type="password" placeholder="输入本机商户登录密码" autocomplete="current-password"></label>'
      :'<label class="switch"><input type="checkbox" id="backup-import-confirm"> 我确认用这份备份覆盖本机数据</label>')
     +'<div class="foot"><button class="btn" data-act="close">取消</button>'
     +'<button class="btn pri big" data-act="backup-import-do">确认导入恢复</button></div>')}
   catch(err){toast("备份文件不对，导入失败，选导出过的备份文件")}};
  r2.readAsText(e.target.files[0]);e.target.value=""}
 if(e.target.id==="weigh-kg"){var amt=$("#weighAmt");
  var _wv=Math.max(0,parseFloat(e.target.value)||0);
  if(amt)amt.textContent=money(scaleToJin(_wv)*(parseFloat(amt.getAttribute("data-price"))||0));
  var _sr=$("#scaleRead");if(_sr)_sr.textContent=_wv.toFixed(scaleUnit()==="克"?0:2)+" "+scaleUnit()}
});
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
document.addEventListener("keydown",function(e){
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==="Escape"){closeModal();verClose();kbHide();return}
 var typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
 var modalOpen=$("#mask")&&$("#mask").classList.contains("show");
 if(e.key==="/"&&!typing&&!(view==="tools"&&toolSel==="calc")){e.preventDefault();var s=$("#dishSearch");if(s)s.focus();return}
 if(e.ctrlKey&&e.key==="Enter"&&curTable&&!typing&&!modalOpen&&!e.repeat){var b=$('[data-act="send-order"]');if(b)b.click();return}
 if(view==="tools"&&toolSel==="calc"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  var ck={"*":"×","/":"÷","-":"−","+":"+","%":"%",".":".","Enter":"=","=":"=","Backspace":"⌫"}[e.key];
  if(/^[0-9]$/.test(e.key))ck=e.key;
  if(ck){e.preventDefault();calcPress(ck);return}}
 /* 小键盘：结账输实收算找零；点菜 +加菜 -减菜 *数量 Enter确认 /搜索 */
 var npCode=e.code||"",npDigit=/^Numpad[0-9]$/.test(npCode)?npCode.slice(6):null;
 var npKey=npDigit!==null?npDigit:{"NumpadAdd":"+","NumpadSubtract":"-","NumpadMultiply":"*","NumpadDivide":"/","NumpadDecimal":".","NumpadEnter":"Enter"}[npCode];
 if(npKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  var coRec=document.getElementById("co-received");
  if(modalOpen&&coRec){
   if(npKey==="Enter"){e.preventDefault();var cb2=document.getElementById("co-confirm-btn");if(cb2)cb2.click();return}
   if(/^[0-9.]$/.test(npKey)){
    e.preventDefault();coRec.focus();
     if(!(npKey==="."&&coRec.value.indexOf(".")>=0))
      coRec.value=((coRec.value==="0"||(typeof co!=="undefined"&&co&&!co._receivedManual))&&npKey!=="."?"":coRec.value)+npKey;
    coRec.dispatchEvent(new Event("input",{bubbles:true}));return}
   if(npKey==="+"||npKey==="-"){
    e.preventDefault();var cur=parseFloat(coRec.value)||0;
    coRec.value=Math.max(0,cur+(npKey==="+"?100:-100));
    coRec.dispatchEvent(new Event("input",{bubbles:true}));return}}
  if(!typing&&!modalOpen){
   if(npKey==="/"){e.preventDefault();var ds=$("#dishSearch");if(ds){ds.focus();ds.select()}return}
   var qtyBtns=$$('[data-act="qty"]');
   var lastPlus=qtyBtns.filter(function(b){return b.getAttribute("data-d")==="1"}).pop();
   var lastMinus=qtyBtns.filter(function(b){return b.getAttribute("data-d")==="-1"}).pop();
   if(/^[0-9]$/.test(npKey)){window._npBuf=((window._npBuf||"")+npKey).slice(-3);
    toast("数量 "+window._npBuf+"，按 * 设为最后一道菜数量，Enter 送单");return}
   if(npKey==="+"&&lastPlus){e.preventDefault();window._npBuf="";lastPlus.click();return}
   if(npKey==="-"&&lastMinus){e.preventDefault();window._npBuf="";lastMinus.click();return}
   if(npKey==="*"&&lastPlus){e.preventDefault();
    var want=parseInt(window._npBuf||"0",10);window._npBuf="";
    if(want>0){var curQ=parseInt(lastPlus.parentElement.querySelector("b").textContent,10)||1;
     var diff=want-curQ,btn=diff>0?lastPlus:lastMinus;
     for(var qi=0;qi<Math.abs(diff)&&qi<99;qi++)btn.click();
     toast("最后一道菜数量已设为 "+want)}return}
   if(npKey==="Enter"){var sb=$('[data-act="send-order"]');
    if(sb){e.preventDefault();window._npBuf="";sb.click();return}}}}
 /* 快捷键同行全套：F1帮助 F2桌台 F3点餐 F4结账 F5等位 F6预订 F7会员 F8交班 F9计算器 F10锁屏 */
 if(/^F([1-9]|10)$/.test(e.key)&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  e.preventDefault();if(e.repeat||modalOpen)return;
  if(storeLocked()){toast(lockedMsg());return}
  if(e.key==="F1"){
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
   return}
  if(e.key==="F2"){view="biz";curTable=null;render();return}
  if(e.key==="F3"){
   view="biz";render();
   if(!curTable)toast("先选一张桌台点餐");return}
  if(e.key==="F4"){
   var cob=$('[data-act="checkout"]')||$('[data-act="fast-checkout"]');
   if(cob)cob.click();else toast("先选桌台点菜，再按 F4 结账");return}
  if(e.key==="F8"){handoverModal();return}
  if(e.key==="F9"){view="tools";toolSel="calc";curTable=null;render();return}
  if(e.key==="F10"){
   if(typeof secEnsure==="function"&&secEnsure().pinHash)secLockScreen();
   else toast("先在安全防护里设置锁屏密码，再按 F10 锁屏");return}
  var fmap={F5:"call",F6:"reserve",F7:"members"};
  if(fmap[e.key]){
   if(bizVersion()==="dine"&&fmap[e.key]==="call"){toast("快餐版未开启");return}
   view=fmap[e.key];curTable=null;render();return}}
 /* Ctrl组合全场景 */
 if(e.ctrlKey&&!e.altKey&&!e.metaKey&&(/^[a-z0-9]$/i.test(e.key))){
  var ck=e.key.toLowerCase(),sh=e.shiftKey;
  var known=sh?/^[tmhdfvirxczaspj]$/.test(ck):/^[nrgpsoubkqje0d]$/.test(ck);
  if(known){
   e.preventDefault();if(e.repeat)return;
   if(storeLocked()){toast(lockedMsg());return}
   var inCo=modalOpen&&document.getElementById("co-received");
   var clickAct=function(act,last){var bs=$$('[data-act="'+act+'"]');
    if(!bs.length&&["return-dish","gift","item-call","item-slow","item-qty","item-price","item-disc"].indexOf(act)>=0){
     var cartNames=$$('[data-act="cart-toggle"]');
     if(cartNames.length){(last?cartNames[cartNames.length-1]:cartNames[0]).click();
      bs=$$('[data-act="'+act+'"]')}}
    if(!bs.length)return false;(last?bs[bs.length-1]:bs[0]).click();return true};
   var focusCo=function(id,msg){
    if(inCo){var el=document.getElementById(id);
     if(el){el.focus();if(el.select)el.select();return true}
     toast(msg);return true}
    if(modalOpen)return false;
    var cob2=$('[data-act="checkout"]')||$('[data-act="fast-checkout"]');
    if(cob2){cob2.click();setTimeout(function(){
      var el2=document.getElementById(id);
      if(el2){el2.focus();if(el2.select)el2.select()}else toast(msg)},120);
     return true}
    toast("先选桌台点菜开结账，再用这个快捷键");return true};
   if(!sh&&ck==="n"){if(modalOpen)return;
    if(!clickAct("temp-dish")&&!clickAct("temp-dish-fast"))
     toast("点菜界面按 Ctrl+N 加临时菜");return}
   if(!sh&&(ck==="r"||ck==="g")){if(modalOpen)return;
    if(!clickAct(ck==="r"?"return-dish":"gift",true))
     toast(ck==="r"?"订单里没有可退的菜":"订单里没有可赠的菜");return}
   if(!sh&&ck==="p"){if(modalOpen)return;
    if(!clickAct("print-bill"))toast("点菜界面按 Ctrl+P 打印预结单");return}
   if(!sh&&ck==="s"){if(modalOpen)return;
    if(!clickAct("hold-table")&&!clickAct("fast-hold"))
     toast("点菜界面按 Ctrl+S 挂单");return}
   if(!sh&&ck==="o"){if(modalOpen)return;
    view="biz";curTable=null;render();
    var free=S.tables.filter(function(x){return x.status==="free"})[0];
    if(free){var card=$('[data-act="table"][data-id="'+free.id+'"]');
     if(card)card.click();else toast("点一张空闲桌开台")}
    else toast("没有空闲桌台");return}
   if(sh&&(ck==="t"||ck==="m")){if(modalOpen)return;
    if(!clickAct("move-table"))
     toast("先进入营业桌点菜，再按 Ctrl+Shift+"+(ck==="t"?"T 转台":"M 合台（选营业桌并台）"));
    return}
   if(!sh&&ck==="u"){if(modalOpen)return;
    if(!clickAct("urge"))toast("点菜界面按 Ctrl+U 催菜");return}
   if(!sh&&ck==="j"){if(modalOpen)return;
    if(!clickAct("item-call",true))toast("订单里没有可叫起的菜");return}
   if(sh&&ck==="h"){if(modalOpen)return;
    if(!clickAct("item-slow",true))toast("订单里没有可缓上的菜");return}
   if(!sh&&ck==="q"){if(modalOpen)return;
    if(!clickAct("item-qty",true))toast("订单里没有菜可改数量");return}
   if(sh&&ck==="j"){if(modalOpen)return;
    if(!clickAct("item-price",true))toast("订单里没有菜可改价");return}
   if(sh&&ck==="d"){if(modalOpen)return;
    if(!clickAct("item-disc",true))toast("订单里没有菜可单品折扣");return}
   if(!sh&&ck==="d"){focusCo("co-disc","结账界面填折扣（%）");return}
   if(!sh&&ck==="0"){
    if(inCo){var rm=document.getElementById("co-round-mode");
     if(rm){var modes=["biz","none","floorYuan","floorJiao","roundJiao"];
      rm.value=modes[(modes.indexOf(rm.value)+1)%modes.length];
      rm.dispatchEvent(new Event("change",{bubbles:true}));
      toast("抹零方式："+rm.options[rm.selectedIndex].text)}return}
    focusCo("co-round-mode","结账界面选抹零方式");return}
   if(sh&&ck==="f"){focusCo("co-service-pct","结账界面填服务费（%）");return}
   if(sh&&ck==="i"){
    if(inCo){var iv=document.getElementById("co-invoice-on");
     if(iv){iv.checked=!iv.checked;
      iv.dispatchEvent(new Event("change",{bubbles:true}));
      if(iv.checked){var it2=document.getElementById("co-invoice-title");
       if(it2)it2.focus()}
      toast(iv.checked?"已开具发票，填抬头":"已取消发票")}
     else toast("发票未开启，在结账参数里打开");return}
    focusCo("co-invoice-title","结账界面开发票");return}
   if(sh&&ck==="v"){
    if(inCo){var cp=document.getElementById("co-coupon");
     if(cp&&cp.value.trim())clickAct("verify-coupon");
     else if(cp){cp.focus();toast("输入券码后再按 Ctrl+Shift+V 验券")}
     else toast("结账界面验券");return}
    if(modalOpen)return;
    if(!clickAct("verify-coupon2"))toast("结账界面按 Ctrl+Shift+V 验券");return}
   if(!sh&&ck==="k"){
    if(clickAct("drawer-open"))return;
    if(typeof openCashDrawer==="function"){openCashDrawer();return}
    toast("钱箱未接通，在设备设置里配置");return}
   if(!sh&&ck==="b"){if(modalOpen)return;
    view="bills";curTable=null;render();return}
   if(sh&&ck==="p"){if(modalOpen)return;
    if(clickAct("print-retry")||clickAct("bill-reprint"))return;
    view="printers";curTable=null;render();
    toast("打印记录里点补打");return}
   if(sh&&(ck==="r"||ck==="x"||ck==="z")){if(modalOpen)return;
    var act2=ck==="z"?"bill-reverse":"bill-void";
    if(clickAct(act2))return;
    view="bills";curTable=null;render();
    toast(ck==="z"?"账单里点反结账":"账单里点退单");return}
   if(sh&&ck==="c"){if(modalOpen)return;
    if(clickAct("member-recharge"))return;
    view="members";curTable=null;render();
    toast("会员列表里点储值");return}
   if(sh&&ck==="a"){if(modalOpen)return;
    var mbn=document.getElementById("mb-name");
    if(!mbn){view="members";curTable=null;render();
     mbn=document.getElementById("mb-name")}
    if(mbn){mbn.scrollIntoView({block:"center"});mbn.focus();
     toast("填姓名手机号开卡")}
    else toast("会员页开卡");return}
   if(sh&&ck==="s"){if(modalOpen)return;
    if(clickAct("batch-soldout"))return;
    view="store";curTable=null;render();
    toast("菜品设置里批量沽清/恢复");return}
   if(!sh&&ck==="e"){if(modalOpen)return;
    if(clickAct("rep-export")||clickAct("export-csv"))return;
    view="reports";curTable=null;render();
    toast("报表里点导出 CSV");return}
  }}
 /* 结账界面：主键盘1现金2微信3支付宝4刷卡5会员余额6挂账7免单，Enter确认，Esc关闭(上)，小键盘输实收 */
 if(modalOpen&&document.getElementById("co-received")){
  var ae=document.activeElement;
  var inOther=ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&ae.id!=="co-received";
  if(e.key==="Enter"&&!inOther&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();var ccb=document.getElementById("co-confirm-btn");
   if(ccb)ccb.click();return}
  var dm=/^Digit([1-7])$/.exec(e.code||"");
  if(dm&&!inOther&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   e.preventDefault();
   var payMap={"1":"现金","2":"微信","3":"支付宝","4":"刷卡","6":"挂账","7":"免单"};
   if(dm[1]==="5"){
    var ub=document.getElementById("co-use-balance");
    if(ub){ub.checked=!ub.checked;
     ub.dispatchEvent(new Event("change",{bubbles:true}));
     toast(ub.checked?"已用会员余额抵扣":"已取消会员余额抵扣")}
    return}
   var pb=$$('#co-pays [data-act="pay-method"]').filter(function(b){
     return b.getAttribute("data-p")===payMap[dm[1]]})[0];
   if(pb)pb.click();else toast(payMap[dm[1]]+"未开启，在结账参数里打开");
   return}}
});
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
