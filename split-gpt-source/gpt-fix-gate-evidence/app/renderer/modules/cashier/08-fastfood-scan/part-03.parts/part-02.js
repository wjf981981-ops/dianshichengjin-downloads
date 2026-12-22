function couponLookup(parsed,ctx,source){var __fsL102328={__this:this,__args:arguments};__fsL102328.parsed=parsed;__fsL102328.ctx=ctx;__fsL102328.source=source;var __hs=[__fsc102329,__fsc102335,__fsc102336,__fsc102337,__fsc102338,__fsc102339];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102328);if(__o&&__o.__r)return __o.v}}
function couponResultHtml(r,ctx){
 var cls=r.ok&&r.status==="已核销"?"ok":r.pending?"pending":"fail";
 var badge=r.status==="已核销"?"b-free":r.pending?"b-pending":"b-off";
 var h='<div class="coupon-result '+cls+'"><div class="row">'
  +"<b>"+esc(r.platform)+" · "+esc(r.name||"券")+"</b>"
  +'<span class="grow"></span><span class="badge '+badge+'">'+esc(r.status)+"</span></div>"
  +'<div class="muted" style="margin-top:4px">券码 '+esc(r.code)
  +(r.amount>0?" · 金额 "+money(r.amount):"")
  +(r.threshold?" · 满 "+money(r.threshold)+" 可用":"")
  +" · "+esc(r.source)+"</div>"
  +'<div style="margin-top:4px">'+esc(r.reason)+"</div>";
 if(r.pending)
  h+='<div class="row" style="margin-top:10px">'
   +'<input id="coupon-pending-amt" type="number" min="0" step="0.01" '
   +'placeholder="券面抵扣金额（元）" style="width:200px" aria-label="券面抵扣金额"'
   +(r.amount>0?' value="'+r.amount+'"':"")+'>'
   +(r.unverified?'<label class="switch"><input type="checkbox" id="coupon-manual-ok"> 已在平台后台核对券码无误</label>':"")
   +'<button class="btn teal big" data-act="coupon-confirm" data-ctx="'+ctx
   +'">确认核销</button></div>';
 if(r.platform!=="自有券")
  h+='<div class="muted" style="margin-top:6px;font-size:13px">平台券还没接'
   +esc(r.platform)+'接口，金额按券面确认、记录保存在本机，平台后台核销状态以平台为准。</div>';
 return h+"</div>"}
function couponShowResult(r,ctx){
 var el=$(ctx==="marketing"?"#tg-result":"#co-coupon-result");
 if(el)el.innerHTML=couponResultHtml(r,ctx);
 var inp=$("#coupon-pending-amt");if(inp)inp.focus()}
function couponRecord(r){
 ensureMarketingCfg();
 S.couponVerifyLog.unshift({id:uid("cv"),platform:r.platform,name:r.name,
  code:r.code,amount:r.amount||0,status:r.status,reason:r.reason,
  unverified:!!r.unverified,
  source:r.source,date:localToday(),time:nowT()});
 S.couponVerifyLog=S.couponVerifyLog.slice(0,500)}
function couponFillInputs(r,ctx){
 var codeEl=$(ctx==="marketing"?"#tg-code":"#co-coupon");
 if(codeEl)codeEl.value=r.code;
 var sel=$(ctx==="marketing"?"#tg-platform":"#co-coupon-platform");
 if(sel&&r.platform){
  for(var i=0;i<sel.options.length;i++)
   if(sel.options[i].value===r.platform||sel.options[i].text===r.platform)
    sel.selectedIndex=i}}
function couponRedeem(r,ctx){
 ensureMarketingCfg();
 var _rc=r.memberCoupon?couponMarketCheck(r.memberCoupon,ctx==="checkout"?coMarketTable():null)
  :r.couponTpl?couponMarketCheck(r.couponTpl,ctx==="checkout"?coMarketTable():null):null;
 if(_rc&&!_rc.ok){r.ok=false;r.status="核销失败";
  r.reason="不在可用市别时段："+_rc.reason+"，不能核销";
  couponRecord(r);couponShowResult(r,ctx);
  toast("核销失败："+r.reason);return false}
  if(r.memberCoupon&&r.memberCoupon.used){
   r.ok=false;r.status="核销失败";r.reason="这张会员券已核销，不能重复核销";
   couponRecord(r);couponShowResult(r,ctx);
   toast("核销失败："+r.reason);return false}
  r.status="已核销";
 r.reason=ctx==="checkout"
  ?"核销成功，已抵扣结账金额 "+money(r.amount)
  :"核销成功，抵扣 "+money(r.amount);
 var _mkNow=marketForTable(ctx==="checkout"?coMarketTable():null,nowT());
 S.groupBuyLog.unshift({id:uid("gb"),platform:r.platform,name:r.name,
  code:r.code,amount:r.amount,status:"已核销",source:r.source,
  marketId:_mkNow?_mkNow.id:"",marketName:_mkNow?_mkNow.name:"其他时段",
  unverified:!!r.unverified,
  date:localToday(),time:nowT()});
 S.groupBuyLog=S.groupBuyLog.slice(0,500);
 couponRecord(r);
  if(r.memberCoupon){r.memberCoupon.used=true;
   r.memberCoupon.usedAt=localToday()+" "+nowT();
   r.memberCoupon.usedStoreId=S.currentStoreId||"";
   r.memberCoupon.usedAmt=r.amount||0;
   r.memberCoupon.usedBillId=r.memberCoupon.usedBillId||""}
 if(r.couponTpl)r.couponTpl.used=(r.couponTpl.used||0)+1;
 log("团购核销",r.platform+" "+r.name+" "+r.code+" 抵扣 "+money(r.amount)
  +"（"+r.source+"）");
 if(typeof flushSave==="function")flushSave();else save();
 couponFillInputs(r,ctx);
 if(ctx==="checkout"){
  var amtEl=$("#co-coupon-amt");
  if(amtEl){amtEl.value=r.amount;_coCouponAutoAmt=r.amount}
  coRecalc();couponShowResult(r,ctx)}
 else{render();couponShowResult(r,ctx);
  if(typeof revealId==="function")revealId("mktGroup")}
 toast("验券核销成功，抵扣 "+money(r.amount)+"（"+r.platform+"）")}
function couponVerify(raw,ctx,source){
 couponScanStop();
 var parsed=couponParse(raw);
 var r=couponLookup(parsed,ctx,source);
 couponFillInputs(r,ctx);
 if(r.pending){_couponPending={r:r,ctx:ctx};couponShowResult(r,ctx);
  toast("扫到券码，填券面金额确认核销");return r}
 _couponPending=null;
 if(!r.ok){
  couponRecord(r);
  if(typeof flushSave==="function")flushSave();else save();
  log("验券失败",r.platform+" "+r.code+" "+r.reason);
  if(ctx==="marketing"){render();couponFillInputs(r,ctx);couponShowResult(r,ctx);
   if(typeof revealId==="function")revealId("mktGroup")}
  else couponShowResult(r,ctx);
  toast("核销失败："+r.reason);return r}
 if(ctx==="checkout"&&typeof co!=="undefined"&&co){
  co._pendingCoupon=r;r.status="待结账核销";
  r.reason="查券通过，确认收款成功后自动核销，取消结账券不作废";
  var _ae=$("#co-coupon-amt");
  if(_ae){_ae.value=r.amount;_coCouponAutoAmt=r.amount}
  couponShowResult(r,ctx);coRecalc();
  toast("查券通过，抵扣 "+money(r.amount)+"，确认收款后核销");return r}
 couponRedeem(r,ctx);return r}
function couponVerifyFromInput(ctx,source){
 var el=$(ctx==="marketing"?"#tg-code":"#co-coupon");
 return couponVerify(el?el.value:"",ctx,source||"手动输入")}
function couponGunReady(ctx){
 couponScanStop();
 var el=$(ctx==="marketing"?"#tg-code":"#co-coupon");
 var box=$(ctx==="marketing"?"#tg-scan":"#co-coupon-scan");
 if(box)box.innerHTML='<div class="coupon-result pending">扫码枪已就绪：'
  +"光标已放进券码框，对准客人的券码扫，扫完自动查券核销，不用再点按钮。</div>";
 if(el){el.focus();el.select()}}
function __fsc102341(__fsL102340){
__fsL102340.noCam=function noCam(msg){
  if(__fsL102340.hint)__fsL102340.hint.textContent=msg;
  if(__fsL102340.vd)__fsL102340.vd.style.display="none";
  if(__fsL102340.inp)__fsL102340.inp.focus()};
}
function __fsc102342(__fsL102340){
__fsL102340.startWith=function startWith(fmts){
  navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})
  .then(function(stream){
   _couponScanStream=stream;
   if(!document.body.contains(__fsL102340.vd)){couponScanStop();return}
   __fsL102340.vd.srcObject=stream;__fsL102340.vd.play();
   var det;
   try{det=new BarcodeDetector({formats:fmts})}
   catch(e){det=new BarcodeDetector()}
   var tries=0;
   _couponScanIv=setInterval(function(){
    if(!document.body.contains(__fsL102340.vd)){couponScanStop();return}
    tries++;
    det.detect(__fsL102340.vd).then(function(codes){
     if(codes.length&&codes[0].rawValue){
      var raw=codes[0].rawValue;couponScanStop();
      if(__fsL102340.box)__fsL102340.box.innerHTML="";
      couponVerify(raw,__fsL102340.ctx,"摄像头扫码")}
     else if(tries>150){couponScanStop();
      if(__fsL102340.hint)__fsL102340.hint.textContent="还没扫到，对准券码再点扫码验券，或用扫码枪/手动输券码。"}
    }).catch(function(){});
   },400);
  }).catch(function(){
   __fsL102340.noCam("没拿到摄像头权限：允许摄像头后重试，或用扫码枪扫券码、手动输券码验券。")})};
}
function __fsc102343(__fsL102340){
couponScanStop();
__fsL102340.box=($(__fsL102340.ctx==="marketing"?"#tg-scan":"#co-coupon-scan"));
if(!__fsL102340.box)return {__r:1,v:undefined};
__fsL102340.box.innerHTML='<div style="margin:10px 0">'
  +'<video id="couponScanVideo" class="scan-video" muted playsinline></video>'
  +'<p class="muted" id="couponScanHint">把券的二维码或条码对准摄像头，扫到自动查券核销。</p>'
  +'<div class="row"><input id="couponScanText" class="grow" '
  +'placeholder="扫码枪扫这里，或粘贴/输入券码" aria-label="券码">'
  +'<button class="btn teal big" data-act="coupon-scan-go" data-ctx="'+__fsL102340.ctx+'">验券</button>'
  +'<button class="btn" data-act="coupon-scan-close" data-ctx="'+__fsL102340.ctx+'">关闭摄像头</button>'
  +"</div></div>";
__fsL102340.hint=($("#couponScanHint"));__fsL102340.vd=($("#couponScanVideo"));__fsL102340.inp=($("#couponScanText"));
if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
  ||typeof BarcodeDetector==="undefined"){
  __fsL102340.noCam("这台设备没有可用摄像头扫码（或浏览器不支持）：用扫码枪扫券码，或在下面手动输券码验券。");
  return {__r:1,v:undefined};}
__fsL102340.formats=(["qr_code","code_128","code_39","code_93","ean_13","ean_8",
  "upc_a","upc_e","itf","codabar","data_matrix","aztec","pdf417"]);
if(BarcodeDetector.getSupportedFormats){
  BarcodeDetector.getSupportedFormats().then(function(sup){
   var use=__fsL102340.formats.filter(function(f){return sup.indexOf(f)>=0});
   __fsL102340.startWith(use.length?use:["qr_code"]);
  }).catch(function(){__fsL102340.startWith(["qr_code"])});
 }else __fsL102340.startWith(__fsL102340.formats)
}
function couponScanStart(ctx){var __fsL102340={__this:this,__args:arguments};__fsL102340.ctx=ctx;var __hs=[__fsc102341,__fsc102342,__fsc102343];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102340);if(__o&&__o.__r)return __o.v}}
document.addEventListener("keydown",function(e){
 if(e.key!=="Enter")return;
 var id=e.target&&e.target.id;
 if(id==="tg-code"){e.preventDefault();couponVerifyFromInput("marketing","扫码枪/回车")}
 else if(id==="co-coupon"){e.preventDefault();couponVerifyFromInput("checkout","扫码枪/回车")}
 else if(id==="couponScanText"){
  e.preventDefault();
  var btn=document.querySelector('[data-act="coupon-scan-go"]');
  couponVerify(e.target.value,btn?btn.getAttribute("data-ctx"):"marketing","扫码枪/回车")}
 else if(id==="coupon-pending-amt"){
  e.preventDefault();
  var cb=document.querySelector('[data-act="coupon-confirm"]');
  if(cb)cb.click()}
});
/* 快餐叫号：正在叫号/待叫号码就在快餐界面点，叫号器链接状态一眼可见 */
function currentCalled(){
 var called=S.queue.filter(function(q){return q.status==="called"});
 called.sort(function(a,b){return (a.calledSeq||0)-(b.calledSeq||0)});
 return called[called.length-1]}
var _fastCallOpen=false;
function fastCallBtnOn(mode){var m=mode||S.store.mode,v=voiceCallCfg().showBtnByMode[m];
 return v===undefined?(m==="快餐"||m==="奶茶"||m==="咖啡"):!!v}
function showFastCallBtn(){return fastCallBtnOn()}
function setFastCallBtn(on){voiceCallCfg().showBtnByMode[S.store.mode]=!!on;
 if(!on)_fastCallOpen=false;save();toast(S.store.mode+(on?"叫号按钮已显示":"叫号按钮已隐藏"))}
function fastCallBtnHtml(){
 if(!showFastCallBtn())return "";
 var cur=currentCalled();
 var waiting=S.queue.filter(function(q){return q.status==="waiting"});
 var lab=cur?"叫号 · "+cur.num+" 号":waiting.length?"叫号 · 待叫 "+waiting.length:"叫号";
 return '<button class="btn big" data-act="fast-call-open" style="background:#16a34a;color:#fff;border-color:#15803d;font-size:18px;font-weight:800;padding:12px 26px">'+lab+'</button>'}
function fastCallDrawerHtml(){
 if(!_fastCallOpen||!showFastCallBtn())return "";
 return '<div data-act="fast-call-close" style="position:fixed;inset:0;background:rgba(20,18,12,.45);z-index:900"></div>'
  +'<div style="position:fixed;top:0;right:0;bottom:0;width:min(430px,94vw);z-index:901;background:var(--bg,#f5efe6);box-shadow:-8px 0 28px rgba(0,0,0,.25);padding:16px;overflow-y:auto">'
  +'<div class="row" style="align-items:center;margin-bottom:12px"><b style="font-size:18px">'+fastLabel()+'叫号</b><span class="grow"></span>'
  +'<button class="btn" data-act="fast-call-close">关闭 ✕</button></div>'
  +fastCallHtml()
  +'</div>'}
function fastCallHtml(){
 var cl=ensureDevices().caller;
 var waiting=S.queue.filter(function(q){return q.status==="waiting"});
 var passed=S.queue.filter(function(q){return q.status==="passed"});
 var cur=currentCalled();
 var nxt=waiting[0];
 var h='<div style="padding:14px 16px;border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff;border-radius:14px">'
  +'<div class="row" style="align-items:center"><b style="font-size:18px">叫号</b>'
  +(cl.on&&callerVerified()
     ?'<span class="badge b-free">叫号器已链接 · '+esc(cl.conn)+'</span>'
     :cl.on?'<span class="badge b-busy">已保存叫号器设置 · 系统语音</span>'
           :'<span class="badge b-busy">叫号器未链接 · 系统语音</span>')
  +'</div>'
  +'<div style="text-align:center;padding:10px 0 4px"><div class="muted">正在叫号</div>'
  +'<div style="font-size:56px;font-weight:800;line-height:1.15">'+(cur?cur.num+" 号":"—")+'</div>'
  +(cur&&cur.name?'<div style="font-size:16px;font-weight:700">'+esc(cur.name)+'</div>':"")
  +'</div>'
  +'<div class="row" style="align-items:center;margin-top:6px;flex-wrap:nowrap"><span class="muted" style="white-space:nowrap">下一号</span>'
  +'<b style="font-size:20px;white-space:nowrap">'+(nxt?nxt.num+" 号"+(nxt.name?" · "+esc(nxt.name):""):"—")+'</b>'
  +'<span class="grow"></span>'
  +(nxt?'<button class="btn pri big" data-mact="call-next" style="white-space:nowrap;flex:none">叫下一个</button>':'<span class="muted">暂无待叫号码</span>')
  +'</div>'
  +'<div class="row" style="margin-top:10px;flex-wrap:nowrap">'
  +(cur
    ?'<button class="btn teal big grow" data-act="recall" data-num="'+cur.num+'" style="flex:1 1 0;min-width:0">重叫</button>'
     +'<button class="btn big grow" data-act="pass-num" data-num="'+cur.num+'" style="flex:1 1 0;min-width:0">过号</button>'
     +'<button class="btn pri big grow" data-act="done-num" data-num="'+cur.num+'" style="flex:1 1 0;min-width:0">已取餐</button>'
    :'<button class="btn big grow" disabled style="flex:1 1 0;min-width:0">重叫</button>'
     +'<button class="btn big grow" disabled style="flex:1 1 0;min-width:0">过号</button>'
     +'<button class="btn big grow" disabled style="flex:1 1 0;min-width:0">已取餐</button>')
  +'</div>';
 if(waiting.length>1)h+='<div class="row" style="margin-top:10px"><span class="muted">待叫</span>'
  +waiting.slice(1).map(function(q){
    return '<button class="btn" data-act="call-num" data-num="'+q.num
     +'">叫 '+q.num+" 号"+(q.name?" · "+esc(q.name):"")+"</button>"}).join("")+"</div>";
 if(passed.length)h+='<div class="row" style="margin-top:10px"><span class="muted">过号</span>'
  +passed.map(function(q){
    return '<button class="btn" data-act="call-num" data-num="'+q.num
     +'">重叫 '+q.num+" 号"+(q.name?" · "+esc(q.name):"")+"</button>"}).join("")+"</div>";
 h+='<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700;padding:6px 2px">设置</summary>'
  +'<div class="row" style="margin-top:8px"><button class="btn" data-act="go-caller">叫号器设置</button></div>'
  +callScanHtml()
  +'</details>';
 return h+"</div>"}
function __fsc1610(L){
L.waiting=(S.queue.filter(function(q){return q.status==="waiting"}));
L.cur=(currentCalled());
L._fastMode=(["快餐","奶茶","咖啡","零售"].indexOf(S.store.mode||"")>=0);
L.h=('<div class="row" style="margin-bottom:12px">'
  +(L._fastMode?'<button class="btn" data-act="go" data-v="fast">← 返回'+fastLabel()+'</button>'
    :'<button class="btn" data-act="go" data-v="biz">← 返回桌台</button>')
  +'<b style="font-size:16px">等位</b></div>'
  +waitCallHtml()
  +'<div class="card"><h3>扫制作单叫号</h3>'+callScanHtml()+'</div>'
  +'<div class="card" style="text-align:center;padding:28px"><div class="muted">正在叫号</div>'
  +'<div class="callnum">'+(L.cur?L.cur.num+" 号":"—")+'</div>'
  +(L.cur?'<div class="row" style="justify-content:center"><button class="btn teal big" data-act="recall" data-num="'+L.cur.num+'">重叫</button>'
    +'<button class="btn big" data-act="pass-num" data-num="'+L.cur.num+'">过号</button>'
    +'<button class="btn pri big" data-act="done-num" data-num="'+L.cur.num+'">已取餐</button></div>':"")
  +"</div>");
L.h+='<div class="card"><h3>待叫号码（'+L.waiting.length+'）</h3>'
  +(L.waiting.length?'<div class="row">'+L.waiting.map(function(q){
     return '<button class="btn big" data-act="call-num" data-num="'+q.num+'">叫 '+q.num+" 号</button>"}).join("")+"</div>"
    :'<div class="muted">暂无待叫号码</div>')+"</div>";
L.passed=(S.queue.filter(function(q){return q.status==="passed"}));
if(L.passed.length)L.h+='<div class="card"><h3>过号</h3><div class="row">'+L.passed.map(function(q){
  return '<button class="btn" data-act="call-num" data-num="'+q.num+'">重叫 '+q.num+" 号</button>"}).join("")+"</div></div>";
return {__r:1,v:(L.h)}
}
function vCall(){var L={__this:this,__args:arguments};var __hs=[__fsc1610];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
