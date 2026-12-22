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
function couponScanStart(ctx){
 couponScanStop();
 var box=$(ctx==="marketing"?"#tg-scan":"#co-coupon-scan");
 if(!box)return;
 box.innerHTML='<div style="margin:10px 0">'
  +'<video id="couponScanVideo" class="scan-video" muted playsinline></video>'
  +'<p class="muted" id="couponScanHint">把券的二维码或条码对准摄像头，扫到自动查券核销。</p>'
  +'<div class="row"><input id="couponScanText" class="grow" '
  +'placeholder="扫码枪扫这里，或粘贴/输入券码" aria-label="券码">'
  +'<button class="btn teal big" data-act="coupon-scan-go" data-ctx="'+ctx+'">验券</button>'
  +'<button class="btn" data-act="coupon-scan-close" data-ctx="'+ctx+'">关闭摄像头</button>'
  +"</div></div>";
 var hint=$("#couponScanHint"),vd=$("#couponScanVideo"),inp=$("#couponScanText");
 function noCam(msg){
  if(hint)hint.textContent=msg;
  if(vd)vd.style.display="none";
  if(inp)inp.focus()}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
  ||typeof BarcodeDetector==="undefined"){
  noCam("这台设备没有可用摄像头扫码（或浏览器不支持）：用扫码枪扫券码，或在下面手动输券码验券。");
  return}
 var formats=["qr_code","code_128","code_39","code_93","ean_13","ean_8",
  "upc_a","upc_e","itf","codabar","data_matrix","aztec","pdf417"];
 function startWith(fmts){
  navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})
  .then(function(stream){
   _couponScanStream=stream;
   if(!document.body.contains(vd)){couponScanStop();return}
   vd.srcObject=stream;vd.play();
   var det;
   try{det=new BarcodeDetector({formats:fmts})}
   catch(e){det=new BarcodeDetector()}
   var tries=0;
   _couponScanIv=setInterval(function(){
    if(!document.body.contains(vd)){couponScanStop();return}
    tries++;
    det.detect(vd).then(function(codes){
     if(codes.length&&codes[0].rawValue){
      var raw=codes[0].rawValue;couponScanStop();
      if(box)box.innerHTML="";
      couponVerify(raw,ctx,"摄像头扫码")}
     else if(tries>150){couponScanStop();
      if(hint)hint.textContent="还没扫到，对准券码再点扫码验券，或用扫码枪/手动输券码。"}
    }).catch(function(){});
   },400);
  }).catch(function(){
   noCam("没拿到摄像头权限：允许摄像头后重试，或用扫码枪扫券码、手动输券码验券。")})}
 if(BarcodeDetector.getSupportedFormats){
  BarcodeDetector.getSupportedFormats().then(function(sup){
   var use=formats.filter(function(f){return sup.indexOf(f)>=0});
   startWith(use.length?use:["qr_code"]);
  }).catch(function(){startWith(["qr_code"])});
 }else startWith(formats)}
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
function vCall(){
 var waiting=S.queue.filter(function(q){return q.status==="waiting"});
 var cur=currentCalled();
 var _fastMode=["快餐","奶茶","咖啡","零售"].indexOf(S.store.mode||"")>=0;
 var h='<div class="row" style="margin-bottom:12px">'
  +(_fastMode?'<button class="btn" data-act="go" data-v="fast">← 返回'+fastLabel()+'</button>'
    :'<button class="btn" data-act="go" data-v="biz">← 返回桌台</button>')
  +'<b style="font-size:16px">等位</b></div>'
  +waitCallHtml()
  +'<div class="card"><h3>扫制作单叫号</h3>'+callScanHtml()+'</div>'
  +'<div class="card" style="text-align:center;padding:28px"><div class="muted">正在叫号</div>'
  +'<div class="callnum">'+(cur?cur.num+" 号":"—")+'</div>'
  +(cur?'<div class="row" style="justify-content:center"><button class="btn teal big" data-act="recall" data-num="'+cur.num+'">重叫</button>'
    +'<button class="btn big" data-act="pass-num" data-num="'+cur.num+'">过号</button>'
    +'<button class="btn pri big" data-act="done-num" data-num="'+cur.num+'">已取餐</button></div>':"")
  +"</div>";
 h+='<div class="card"><h3>待叫号码（'+waiting.length+'）</h3>'
  +(waiting.length?'<div class="row">'+waiting.map(function(q){
     return '<button class="btn big" data-act="call-num" data-num="'+q.num+'">叫 '+q.num+" 号</button>"}).join("")+"</div>"
    :'<div class="muted">暂无待叫号码</div>')+"</div>";
 var passed=S.queue.filter(function(q){return q.status==="passed"});
 if(passed.length)h+='<div class="card"><h3>过号</h3><div class="row">'+passed.map(function(q){
  return '<button class="btn" data-act="call-num" data-num="'+q.num+'">重叫 '+q.num+" 号</button>"}).join("")+"</div></div>";
 return h;
}
