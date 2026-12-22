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
