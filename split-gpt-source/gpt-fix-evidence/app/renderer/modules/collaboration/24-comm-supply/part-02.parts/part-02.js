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
