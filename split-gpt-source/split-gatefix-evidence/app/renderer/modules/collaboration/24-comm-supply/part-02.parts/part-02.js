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
