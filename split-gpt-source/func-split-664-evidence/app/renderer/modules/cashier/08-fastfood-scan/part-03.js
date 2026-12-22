/* split-deep2: modules/cashier/08-fastfood-scan.js 第1585-2105行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
function callQrPayload(o){
 var parts=[["q",o.num],["bill",o.billId],["table",o.table],
  ["name",o.name],["tail",phoneTail(o.phone)||o.tail],
  ["people",o.people],
  ["items",String(o.items||"").replace(/\n/g,"、").slice(0,120)]];
 return "DSCJ1|CALL|"+parts.filter(function(kv){
   return kv[1]!==undefined&&kv[1]!==null&&kv[1]!==""})
  .map(function(kv){return kv[0]+"="+encodeURIComponent(kv[1])}).join("|")}
function parseCallQr(text){
 var t=String(text||"").trim();
 var idx=t.indexOf("DSCJ1|CALL|");
 if(idx<0)return null;
 var o={};
 t.slice(idx+11).split("|").forEach(function(seg){
  var eq=seg.indexOf("=");if(eq<0)return;
  try{o[seg.slice(0,eq)]=decodeURIComponent(seg.slice(eq+1))}
  catch(e){o[seg.slice(0,eq)]=seg.slice(eq+1)}});
 return{num:o.q?parseInt(o.q,10):"",billId:o.bill||"",table:o.table||"",
  name:o.name||"",tail:o.tail||"",people:o.people||"",items:o.items||""}}
function queueInfoOf(q){
 if(!q)return{};
 var b=q.billId?(S.bills||[]).filter(function(x){return x.id===q.billId})[0]:null;
 return{num:q.num,billId:q.billId||"",name:q.name||(b&&b.memberName)||"",
  phone:q.phone||(b&&b.memberPhone)||"",
  items:q.items||(b?b.items.filter(function(i){return i.status!=="returned"})
   .map(function(i){return i.name+" x"+i.qty}).join("、"):"")}}
function handleCallQr(text,src){
 var info=parseCallQr(text);
 if(!info)return false;
 if(!voiceCallCfg().on){toast("扫码自动叫号已关，在系统设置→语音播报里打开");return true}
 var q=null;
 if(info.billId)q=S.queue.filter(function(x){return x.billId===info.billId})[0];
 if(!q&&info.num)q=S.queue.filter(function(x){return x.num===info.num})[0];
 if(q){
  var again=q.status==="called";
  q.status="called";q.calledAt=nowT();q.calledSeq=Date.now();
  if(!q.name&&info.name)q.name=info.name;
  if(!q.items&&info.items)q.items=info.items;
  var full=queueInfoOf(q);
  Object.keys(info).forEach(function(k){if(!full[k])full[k]=info[k]});
  var linked=callPickup(q.num,full);
  log("扫码叫号",(src||"扫码")+" 制作单二维码 "+q.num+"号"
   +(full.name?" "+full.name:"")+(again?"（重叫）":""));
  save();closeModal();render();
  toast((again?"已重叫 ":"已自动叫号 ")+q.num+" 号"
   +(full.name?" · "+full.name:"")
   +(linked?" · 叫号器":" · 语音播报"));
  return true}
 if(info.table){
  var t=(S.tables||[]).filter(function(x){return x.name===info.table})[0];
  var m=t&&t.memberId&&typeof memberById==="function"?memberById(t.memberId):null;
  var tinfo={table:info.table,name:info.name||(m&&m.name)||"",
   phone:(m&&m.phone)||"",tail:info.tail,
   people:info.people||(t&&t.people)||"",items:info.items};
  var txt=callSpeakText(tinfo)||(info.table+"桌菜已做好");
  if(!callerSpeakText(txt))announce("call",txt);
  log("扫码叫号",(src||"扫码")+" 后厨单二维码 "+info.table+"桌"
   +(tinfo.name?" "+tinfo.name:""));
  save();closeModal();render();
  toast("已自动叫号 "+info.table+"桌"+(tinfo.name?" · "+tinfo.name:""));
  return true}
 if(info.num){
  callPickup(info.num,info);
  log("扫码叫号",(src||"扫码")+" 制作单二维码 "+info.num+"号（队列里已不在，照样叫）");
  save();closeModal();render();
  toast("已自动叫号 "+info.num+" 号"+(info.name?" · "+info.name:""));
  return true}
 toast("这个二维码里没有号码或桌台");
 return true}
/* 扫码枪键盘模式：快速输入以回车结束，认出制作单二维码就自动叫号 */
var _scanBuf="",_scanAt=0;
document.addEventListener("keydown",function(e){
 var now=Date.now();
 if(now-_scanAt>150)_scanBuf="";
 _scanAt=now;
 if(e.key==="Enter"){
  var t=_scanBuf;_scanBuf="";
  if(t.indexOf("DSCJ1|CALL|")>=0){
   e.preventDefault();e.stopPropagation();
   handleCallQr(t,"扫码枪")}
  else if(t.length>=8&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""))
   &&typeof scanRoute==="function"){
   e.preventDefault();e.stopPropagation();scanRoute(t,"扫码枪")}
  return}
 if(e.key&&e.key.length===1)_scanBuf=(_scanBuf+e.key).slice(-400);
},true);
var _callScanStream=null,_callScanIv=null;
function callScanStop(){
 if(_callScanIv){clearInterval(_callScanIv);_callScanIv=null}
 if(_callScanStream){
  _callScanStream.getTracks().forEach(function(tr){tr.stop()});
  _callScanStream=null}}
function callScanModal(){
 showModal("<h2>扫制作单二维码叫号</h2>"
  +'<video id="callScanVideo" class="scan-video" muted playsinline></video>'
  +'<p class="muted" id="callScanHint">把制作单上的二维码对准摄像头，扫到自动叫号；'
  +'扫码枪直接扫也可以，不用点输入框。</p>'
  +'<div class="row"><input id="callScanText" class="grow" placeholder="扫码枪扫这里，或粘贴二维码内容" aria-label="二维码内容">'
  +'<button class="btn pri big" data-act="call-scan-go">叫号</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
 var hint=$("#callScanHint"),vd=$("#callScanVideo");
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
  ||typeof BarcodeDetector==="undefined"){
  if(hint)hint.textContent="这台设备没有可用摄像头扫码：用扫码枪扫制作单二维码，或把二维码内容粘贴到下面点叫号。";
  if(vd)vd.style.display="none";
  var inp=$("#callScanText");if(inp)inp.focus();
  return}
 navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})
 .then(function(stream){
  _callScanStream=stream;
  if(!document.body.contains(vd)){callScanStop();return}
  vd.srcObject=stream;vd.play();
  var det=new BarcodeDetector({formats:["qr_code"]}),tries=0;
  _callScanIv=setInterval(function(){
   tries++;
   det.detect(vd).then(function(codes){
    if(codes.length&&handleCallQr(codes[0].rawValue||"","摄像头")){
     callScanStop()}
    else if(tries>120){callScanStop();
     if(hint)hint.textContent="还没扫到，对准制作单二维码再试，或用扫码枪扫。"}
   }).catch(function(){});
  },400);
 }).catch(function(){
  if(hint)hint.textContent="没拿到摄像头权限：允许后重试，或用扫码枪扫制作单二维码。";
  if(vd)vd.style.display="none"})}
function callScanHtml(){
 return '<div class="row" style="margin-top:10px">'
  +'<button class="btn teal big" data-act="call-scan-open">📷 扫制作单叫号</button>'
  +'<input id="call-scan-input" class="grow" placeholder="扫码枪扫制作单二维码" aria-label="扫码叫号输入">'
  +'<button class="btn" data-act="call-scan-input-go">叫号</button></div>'}

/* ---------- 验券扫码：摄像头扫二维码/条码、扫码枪扫入、手动输券码 ----------
   美团/大众/抖音/自有券统一查券：已核销/已关闭/未满门槛如实报失败原因；
   平台券未接平台接口时金额按券面/商家确认，记录里标注，不假装平台已确认。 */
var _couponScanStream=null,_couponScanIv=null,_couponPending=null,_coCouponAutoAmt=null;
function couponScanStop(){
 if(_couponScanIv){clearInterval(_couponScanIv);_couponScanIv=null}
 if(_couponScanStream){
  _couponScanStream.getTracks().forEach(function(tr){tr.stop()});
  _couponScanStream=null}}
function couponPlatformDetect(text){
 var t=String(text||"").toLowerCase();
 if(t.indexOf("meituan")>=0||t.indexOf("美团")>=0)return "美团团购";
 if(t.indexOf("dianping")>=0||t.indexOf("大众点评")>=0||t.indexOf("大众")>=0)return "大众点评";
 if(t.indexOf("douyin")>=0||t.indexOf("抖音")>=0)return "抖音团购";
 if(t.indexOf("kuaishou")>=0||t.indexOf("快手")>=0)return "快手团购";
 if(t.indexOf("xiaohongshu")>=0||t.indexOf("小红书")>=0)return "小红书团购";
 return ""}
function couponParse(raw){
 var text=String(raw||"").trim();
 var out={code:"",platform:couponPlatformDetect(text),name:"",amount:0,raw:text};
 if(!text)return out;
 function kv(seg){var o={};String(seg).split(/[|&;]/).forEach(function(x){
   var i=x.indexOf("=");if(i<0)return;
   try{o[x.slice(0,i).trim()]=decodeURIComponent(x.slice(i+1).trim())}
   catch(e){o[x.slice(0,i).trim()]=x.slice(i+1).trim()}});return o}
 function pick(o){out.code=out.code||o.code||o.coupon||o.voucher||o.ticket||o.no||o.id||"";
  out.name=out.name||o.name||o.title||"";
  out.amount=out.amount||parseFloat(o.amount||o.amt||o.price||o.value)||0;
  if(o.platform)out.platform=couponPlatformDetect(o.platform)||o.platform}
 var idx=text.indexOf("DSCJ1|COUPON|");
 if(idx>=0)pick(kv(text.slice(idx+13)));
 if(!out.code&&text.charAt(0)==="{"){
  try{pick(JSON.parse(text))}catch(e){}}
 if(!out.code&&/^https?:\/\//i.test(text)){
  try{var u=new URL(text),o={};
   u.searchParams.forEach(function(v,k){o[k]=v});pick(o);
   if(!out.code){var seg=u.pathname.split("/").filter(Boolean);
    out.code=seg.length?seg[seg.length-1]:""}}
  catch(e){}}
 if(!out.code&&text.indexOf("=")>=0)pick(kv(text));
 if(!out.code)out.code=text.replace(/\s+/g,"");
 out.code=String(out.code).trim().replace(/^["'，,。]+|["'，,。]+$/g,"");
 if(!out.amount){
  var m=text.match(/(?:抵扣|金额|面额|¥|￥)\s*(\d+(?:\.\d+)?)/);
  if(m&&text!==out.code)out.amount=parseFloat(m[1])||0}
 return out}
function couponSelectedPlatform(ctx){
 var el=$(ctx==="marketing"?"#tg-platform":"#co-coupon-platform");
 return el?el.value:""}
function couponManualAmt(ctx,source){
 if(ctx==="marketing")return parseFloat(($("#tg-amt")||{}).value)||0;
 var v=parseFloat(($("#co-coupon-amt")||{}).value)||0;
 if(source==="摄像头扫码"&&_coCouponAutoAmt!==null&&v===_coCouponAutoAmt)return 0;
 return v}
function couponLookup(parsed,ctx,source){
 ensureMarketingCfg();
 var r={ok:false,pending:false,code:parsed.code||"",name:parsed.name||"",
  platform:parsed.platform||couponSelectedPlatform(ctx)||"团购验券",
  amount:0,threshold:0,status:"",reason:"",source:source||"手动输入",
  memberCoupon:null,couponTpl:null};
 function fail(reason){r.status="核销失败";r.reason=reason;return r}
 if(r.code.length<4)return fail("券码太短或没扫清，重新扫一次或手动输完整券码");
 var _norm=function(x){return String(x||"").toUpperCase().replace(/[\s-]/g,"")};
 var dup=S.groupBuyLog.filter(function(g){return _norm(g.code)===_norm(r.code)})[0]
  ||(S.couponVerifyLog||[]).filter(function(g){
    return g.status==="已核销"&&_norm(g.code)===_norm(r.code)})[0];
 if(dup)return fail("这张券已核销（"+dup.date+" "+dup.time+"，"+(dup.platform||"团购")
  +"抵扣 "+money(dup.amount)+"），不能重复用");
 var own=null,tpl=null;
 (S.members||[]).forEach(function(m){
  (m.coupons||[]).concat(m.coupon?[m.coupon]:[]).forEach(function(c){
   if(c&&c.id===r.code)own={c:c,m:m}})});
 tpl=S.coupons.filter(function(c){return c.id===r.code||c.name===r.code})[0]||null;
 if(own||tpl){
  r.platform="自有券";
  var c0=own?own.c:tpl;
  r.name=r.name||c0.name;r.amount=c0.amount||0;r.threshold=c0.threshold||0;
  r.memberCoupon=own?own.c:null;r.couponTpl=tpl
   ||S.coupons.filter(function(c){
     return (own.c.tplId&&c.id===own.c.tplId)||c.name===own.c.name})[0]||null;
  if(own&&own.c.used)return fail("这张自有券已使用，不能重复核销");
  if(r.couponTpl&&r.couponTpl.on===false)
   return fail("这张券已关闭（营销活动里关的），打开后才能核销");
  if(tpl&&!own&&tpl.stock<=0&&tpl.issued>0)
   return fail("这张券库存已发完，不能再核销");
 }else if(r.platform==="自有券"){
  return fail("自有券里没查到这张券，检查券码是不是输错了");
 }else r.unverified=true;/* 外部平台券:接口未接通,不能自动查真伪 */
 var _mkTable=ctx==="checkout"?coMarketTable():null;
 var _mkChk=null;
 if(own||tpl)_mkChk=couponMarketCheck(own?own.c:tpl,_mkTable);
 else if(r.name){var _gb=(S.promos||[]).concat(S.coupons||[])
   .filter(function(x){return x.name===r.name})[0];
  if(_gb)_mkChk=marketBindCheck(["promos","coupons","groupBuys"],[_gb.id],_mkTable)}
 if(_mkChk&&!_mkChk.ok)
  return fail("不在可用市别时段："+_mkChk.reason+"，不能核销");
 if(ctx==="checkout"&&co&&r.threshold){
  var sub=orderTotal(coItems());
  if(sub<r.threshold)return fail("未满使用门槛：满 "+money(r.threshold)
   +" 可用，本单 "+money(sub)+"，还差 "+money(r.threshold-sub))}
 if(!r.amount)r.amount=parsed.amount||couponManualAmt(ctx,source)||0;
 if(!r.name)r.name=r.platform==="自有券"?"自有优惠券":r.platform+"团购券";
 if(r.unverified){
  r.pending=true;r.status="待人工确认";
  r.reason="平台接口未接通，这张券没法自动查真伪。先在平台后台核对券码和金额，核对无误再勾选确认核销";
  return r}
 if(!(r.amount>0)){
  r.pending=true;r.status="待确认金额";
  r.reason="已扫到券码，填这张券的券面抵扣金额，点确认核销";
  return r}
 r.ok=true;r.status="可核销";r.reason="查券通过";
 return r}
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
